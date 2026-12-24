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

  // ../tmp/pf-build-phaser-shim-71ymWx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-71ymWx/phaser-global-shim.cjs"(exports, module) {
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
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "every_chairs_table_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_contemplative.mp3",
        chair_switch: "assets/audio/sfx_chair_switch.wav",
        slider_tick: "assets/audio/sfx_slider_tick.wav",
        ledger_update: "assets/audio/sfx_ledger_update.wav",
        popup: "assets/audio/sfx_popup.wav",
        treaty_signed: "assets/audio/sfx_treaty_signed.wav",
        warning: "assets/audio/sfx_warning.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(name) {
      this.audio.unlock();
      const minGap = name === "slider_tick" ? 75 : 50;
      this.audio.playSfx(name, { minGapMs: minGap, jitter: 0.04 });
    }
    toggleMute() {
      this.audio.unlock();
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

  // src/scenes/TableScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/scenario.ts
  var BASE_WATER_POOL = 100;
  var CIVIC_BUDGET_MAX = 100;
  var DIGNITY_GOAL_PCT = 75;
  var TRUST_GOAL_PCT = 75;
  var STAKEHOLDER_ORDER = ["farmer", "steward", "neighbor"];
  var STAKEHOLDERS = {
    farmer: {
      id: "farmer",
      name: "Elena Morales",
      role: "Lead Farmer",
      shortRole: "Farmer",
      color: "#e68a3e",
      colorHex: 15108670,
      portraitUrl: "assets/sprites/portrait_farmer.png",
      portraitKey: "portrait_farmer",
      quote: "If our orchard roots dry out this month, three family farms lose their harvest\u2014and the town loses its local food.",
      minWaterNeed: 40,
      collapseThreshold: 30,
      livelihoodLabel: "Crop & Family Livelihood",
      fearSummary: "Losing a whole year of crops and farm jobs during the dry heat.",
      careSummary: "Feeding local families while keeping the soil alive for next season.",
      tableAngleRad: -Math.PI * 0.78,
      decisions: [
        {
          id: "farmer_irrigation",
          prompt: "Step 1 \u2014 Morning Water Limits: Your canals are half-empty. How do you water today?",
          choices: [
            {
              id: "drip_triage",
              title: "Dawn Drip Triage",
              description: "Water roots before sunrise so less water evaporates in the midday sun.",
              impactLabel: "+15 Empathy \u2022 Reveals water-saving timing",
              empathyBonus: 15,
              trustBonus: 6,
              feedback: "Smart! Dawn drip irrigation saves water from evaporating\u2014a key piece for a valley-wide schedule."
            },
            {
              id: "midday_flood",
              title: "Full Midday Flood",
              description: "Open the main gates at noon to soak every field quickly, even though heat steals water.",
              impactLabel: "+10 Empathy \u2022 Shows why urgent fear causes waste",
              empathyBonus: 10,
              trustBonus: 2,
              feedback: "When people feel panicked about losing crops, rushing feels safer\u2014even when evaporation wastes precious water."
            }
          ]
        },
        {
          id: "farmer_neighbors",
          prompt: "Step 2 \u2014 Neighborly Cooperation: A sudden heatwave hits your seedlings. What do you ask?",
          choices: [
            {
              id: "share_forecast",
              title: "Share Crop Schedule & Ask for Help",
              description: "Show neighbors your exact peak week and promise to release river flow right after.",
              impactLabel: "+15 Empathy \u2022 +8 Trust \u2022 Unlocks Rotating Schedule",
              empathyBonus: 15,
              trustBonus: 8,
              feedback: "Transparency builds trust! Neighbors see you only need peak water for two critical weeks."
            },
            {
              id: "quiet_pump",
              title: "Pump Extra Quietly",
              description: "Draw extra water before anyone notices to protect your family first.",
              impactLabel: "+10 Empathy \u2022 Shows how secrecy hurts community trust",
              empathyBonus: 10,
              trustBonus: 0,
              feedback: "You felt the pressure every farmer faces\u2014but secret pumping leaves downstream wells dry and breaks trust."
            }
          ]
        }
      ],
      unlockedPolicyId: "rotating_schedule",
      insightTitle: "Insight Unlocked: Rotating Irrigation Schedule",
      insightSummary: "Watering crops at dawn in staggered shifts cuts evaporation and stretches the valley water supply by +12 Water Units!",
      signedQuote: "Our crops are saved, and knowing our neighbors have our back makes every harvest stronger."
    },
    steward: {
      id: "steward",
      name: "Marcus Okafor",
      role: "River Steward",
      shortRole: "Steward",
      color: "#4ea882",
      colorHex: 5154946,
      portraitUrl: "assets/sprites/portrait_steward.png",
      portraitKey: "portrait_steward",
      quote: "The Willow Marsh is not just scenery\u2014it shelters spawning fish and acts like a natural sponge that cleans our drinking water.",
      minWaterNeed: 35,
      collapseThreshold: 26,
      livelihoodLabel: "Marsh & Fish Ecosystem",
      fearSummary: "Warm shallow pools collapsing the trout run and drying up natural reeds.",
      careSummary: "Keeping the river alive so wildlife and clean groundwater survive together.",
      tableAngleRad: -Math.PI * 0.22,
      decisions: [
        {
          id: "steward_pools",
          prompt: "Step 1 \u2014 Shrinking River: River levels drop fast. Where do you focus your crew?",
          choices: [
            {
              id: "spawning_pools",
              title: "Shield Deep Spawning Pools",
              description: "Shade the deepest bends so young fish survive until cool autumn rains return.",
              impactLabel: "+15 Empathy \u2022 Protects ecological tipping point",
              empathyBonus: 15,
              trustBonus: 6,
              feedback: "Protecting the deepest pools keeps the ecosystem alive even during a tough drought year."
            },
            {
              id: "spread_thin",
              title: "Spread Water Across Every Channel",
              description: "Try to keep every side creek wet, even if each channel becomes very shallow.",
              impactLabel: "+10 Empathy \u2022 Shows how ecosystems have minimum thresholds",
              empathyBonus: 10,
              trustBonus: 3,
              feedback: "Too shallow means the water warms up too fast. Ecosystems need a minimum steady depth to stay healthy."
            }
          ]
        },
        {
          id: "steward_reeds",
          prompt: 'Step 2 \u2014 Connecting Nature & People: Farmers worry marsh water is "wasted." How do you respond?',
          choices: [
            {
              id: "filter_reeds",
              title: "Build a Marsh Recharge Basin",
              description: "Restore natural reed beds that catch runoff, filter silt, and refill village wells.",
              impactLabel: "+15 Empathy \u2022 +8 Trust \u2022 Unlocks Recharge Basin",
              empathyBonus: 15,
              trustBonus: 8,
              feedback: "Everyone wins! Healthy wetlands slowly release clean, cool water back into downstream wells."
            },
            {
              id: "fence_marsh",
              title: "Close Off the Marsh Reserve",
              description: "Post strict keep-out signs and demand fixed water without explaining the science.",
              impactLabel: "+10 Empathy \u2022 Shows why isolation creates conflict",
              empathyBonus: 10,
              trustBonus: 1,
              feedback: "Protecting nature matters\u2014and sharing how wetlands help people turns rivals into allies."
            }
          ]
        }
      ],
      unlockedPolicyId: "marsh_recharge",
      insightTitle: "Insight Unlocked: Marshland Recharge Basin",
      insightSummary: "Restoring natural wetland sponges captures runoff and returns +10 clean Water Units to the valley!",
      signedQuote: "The trout pools are cool, the reeds are thriving, and the whole valley now sees the river as a shared home."
    },
    neighbor: {
      id: "neighbor",
      name: "Priya Deshmukh",
      role: "Downstream Neighbor",
      shortRole: "Village",
      color: "#5b9bd5",
      colorHex: 6003669,
      portraitUrl: "assets/sprites/portrait_neighbor.png",
      portraitKey: "portrait_neighbor",
      quote: "Families downstream need clean taps for cooking and school\u2014yet if the farms fail, our whole valley hurts together.",
      minWaterNeed: 35,
      collapseThreshold: 26,
      livelihoodLabel: "Household Wells & Trust",
      fearSummary: "Village wells running dry for elders, schools, and young families.",
      careSummary: "Protecting every home while building fair agreements neighbors can count on.",
      tableAngleRad: Math.PI * 0.5,
      decisions: [
        {
          id: "neighbor_wells",
          prompt: "Step 1 \u2014 Village Well Pressure: Town storage tanks are low. What rule do you propose?",
          choices: [
            {
              id: "tiered_conservation",
              title: "Protect Drinking First, Pause Lawns",
              description: "Guarantee full drinking & cooking water for every home while pausing lawn sprinklers.",
              impactLabel: "+15 Empathy \u2022 Protects basic human dignity",
              empathyBonus: 15,
              trustBonus: 7,
              feedback: "Fair and practical! Everyone keeps what they need for health, and the village saves surplus water."
            },
            {
              id: "strict_shutoff",
              title: "Cut Every Tap by Half",
              description: "Apply the exact same cut to every building, including the school and clinic.",
              impactLabel: "+10 Empathy \u2022 Shows equal cuts are not always fair",
              empathyBonus: 10,
              trustBonus: 2,
              feedback: "Equal cuts sound simple, but clinics and families with elders need a safe minimum baseline."
            }
          ]
        },
        {
          id: "neighbor_surplus",
          prompt: "Step 2 \u2014 Surplus Sharing Offer: Your village saved extra tank water. Elena\u2019s crops need emergency water today.",
          choices: [
            {
              id: "surplus_compact",
              title: "Share Surplus for Future Cooperation",
              description: "Lend saved village water now in exchange for guaranteed off-peak river flow & a shared drought fund.",
              impactLabel: "+15 Empathy \u2022 +10 Trust \u2022 Unlocks Surplus Compact",
              empathyBonus: 15,
              trustBonus: 10,
              feedback: "That is Win-Win diplomacy! Helping a neighbor in crisis creates lasting security for the whole valley."
            },
            {
              id: "hold_surplus",
              title: "Lock Tanks for Village Only",
              description: "Keep every extra drop inside town limits just in case the drought lasts longer.",
              impactLabel: "+10 Empathy \u2022 Shows how fear blocks cooperation",
              empathyBonus: 10,
              trustBonus: 1,
              feedback: "Protecting your village is understandable\u2014yet when neighbors help each other, everyone\u2019s safety net grows."
            }
          ]
        }
      ],
      unlockedPolicyId: "surplus_compact",
      insightTitle: "Insight Unlocked: Surplus-Sharing Compact",
      insightSummary: "Neighbors share surplus stored water during peak farm weeks in exchange for future cooperation (+10 WU & +12 Trust)!",
      signedQuote: "Every family tap is safe, and our children just watched neighbors solve a hard problem with kindness."
    }
  };
  var COMPACT_POLICIES = [
    {
      id: "rotating_schedule",
      title: "Rotating Irrigation Schedule",
      sourceChair: "farmer",
      civicCost: 30,
      waterBonus: 12,
      trustBonus: 4,
      dignityBonus: { farmer: 6 },
      plainSummary: "Farms water at dawn in timed shifts so heat does not steal water.",
      realWorldNote: "Real irrigation districts use timed schedules to save 15\u201325% of water."
    },
    {
      id: "marsh_recharge",
      title: "Marshland Recharge Basin",
      sourceChair: "steward",
      civicCost: 30,
      waterBonus: 10,
      trustBonus: 5,
      dignityBonus: { steward: 7, neighbor: 4 },
      plainSummary: "Restored reeds filter runoff and refill underground wells naturally.",
      realWorldNote: "Cities around the world use wetlands as living water filters and flood buffers."
    },
    {
      id: "surplus_compact",
      title: "Surplus-Sharing Compact",
      sourceChair: "neighbor",
      civicCost: 35,
      waterBonus: 10,
      trustBonus: 12,
      dignityBonus: { farmer: 5, neighbor: 6 },
      plainSummary: "Neighbors lend surplus water in emergencies for future shared support.",
      realWorldNote: "Mutual-aid water compacts help rural communities survive droughts together."
    },
    {
      id: "open_water_ledger",
      title: "Open Valley Water Ledger",
      sourceChair: "table",
      civicCost: 25,
      waterBonus: 6,
      trustBonus: 10,
      dignityBonus: { farmer: 3, steward: 3, neighbor: 3 },
      plainSummary: "Public river gauges let everyone see real water levels\u2014no guessing or secrecy.",
      realWorldNote: "Transparent community data reduces rumors and builds lasting public trust."
    }
  ];
  var EXPLANATIONS = {
    perspective_shift: {
      id: "perspective_shift",
      badge: "New Concept \u2022 Empathy Tool",
      title: "Perspective-Shifting",
      body: "Perspective-shifting means stepping into someone else\u2019s chair before judging their choices. When water is scarce, farmers, wildlife stewards, and families all feel real fear and care deeply about what they protect.",
      realWorldExample: "In real town-hall meetings, mediators ask groups to summarize each other\u2019s needs before voting on a plan."
    },
    resource_constraints: {
      id: "resource_constraints",
      badge: "New System \u2022 Resource Ledger",
      title: "Resource Constraints & Trade-Offs",
      body: "A Resource Ledger tracks what is limited (like Water Units) and what is at stake. Every choice has a trade-off\u2014solving one problem quickly can accidentally create pressure somewhere else.",
      realWorldExample: "Families and city councils use ledgers and budgets to balance needs when there is not enough of a resource for everything at once."
    },
    zero_sum_vs_win_win: {
      id: "zero_sum_vs_win_win",
      badge: "New Concept \u2022 Diplomacy",
      title: "Zero-Sum vs. Win-Win Design",
      body: "Right now Suncrest Valley has 100 Water Units, but the three chairs need 110 Water Units combined! In a Zero-Sum split, one person can only gain if someone else loses. In a Win-Win Design, we change the system using smart cooperation so everyone\u2019s dignity is protected.",
      realWorldExample: "Instead of fighting over one small pie, communities use conservation schedules, wetland storage, and surplus sharing to make the pie go further."
    },
    cooperative_compact: {
      id: "cooperative_compact",
      badge: "New Tool \u2022 Cooperative Compact",
      title: "Building a Cooperative Compact",
      body: "A Cooperative Compact is a written promise between neighbors. Each policy uses Civic Effort (time, teamwork, and planning) to unlock extra effective water and raise Community Trust.",
      realWorldExample: "River basin compacts are real agreements signed by towns, farms, and conservation groups to share rivers fairly during droughts."
    }
  };
  var GLOSSARY = [
    {
      term: "Stakeholder",
      definition: "Any person or group affected by a decision\u2014such as farmers, wildlife protectors, and downstream families."
    },
    {
      term: "Perspective-Shifting",
      definition: "Stepping into another person\u2019s shoes to understand their fears, responsibilities, and limits before designing a solution."
    },
    {
      term: "Water Allocation",
      definition: "Deciding how many Water Units (WU) go to each group from a shared river or reservoir."
    },
    {
      term: "Resource Ledger",
      definition: "A clear scorecard showing available supplies, minimum needs, and how healthy each part of the community is."
    },
    {
      term: "Zero-Sum",
      definition: "A situation where every gain for one side equals a loss for another\u2014like splitting a fixed pie with nothing added."
    },
    {
      term: "Win-Win Institutional Design",
      definition: "Changing the rules, timing, or shared tools (like dawn watering or wetland basins) so every side meets its needs with dignity."
    },
    {
      term: "Dignity Threshold",
      definition: "The minimum level of health and security (75% here) needed so no family, farm, or ecosystem collapses."
    },
    {
      term: "Cooperative Compact",
      definition: "A shared community agreement where neighbors help each other today in exchange for fair support in the future."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      step: 0,
      tag: "Interactive Tutorial \u2022 1 of 4",
      text: "Welcome to Suncrest Valley! A summer drought left only 100 Water Units for three groups who need 110 combined. Your role: step into every chair to find a Win-Win plan.",
      cta: "Next: Meet the Chairs"
    },
    {
      step: 1,
      tag: "Interactive Tutorial \u2022 2 of 4",
      text: 'Look at the glowing golden Diplomacy Table. Three chairs sit around the valley map: Lead Farmer, River Steward, and Downstream Neighbor. Tap Chair 1 (Elena, Lead Farmer) or press "Step Into Chair 1" below!',
      cta: "Step Into Chair 1"
    },
    {
      step: 2,
      tag: "Interactive Tutorial \u2022 3 of 4",
      text: "Inside each chair, read the Resource Ledger to see their minimum Water Units and what is at stake. Make both decisions to uncover a Win-Win insight!",
      cta: "Got It"
    },
    {
      step: 3,
      tag: "Interactive Tutorial \u2022 4 of 4",
      text: "Once you experience all 3 chairs, the center Treaty Table unlocks! Combine your insights and balance the Water Allocation sliders so every stakeholder reaches 75%+ Dignity.",
      cta: "Begin Exploring"
    }
  ];

  // src/scenes/TableScene.ts
  var TableScene = class extends import_phaser.default.Scene {
    gameState;
    bgImage;
    starGraphics;
    orbitGraphics;
    threadGraphics;
    tableContainer;
    tableSprite;
    tableGlow;
    waterGraphics;
    tableBadge;
    tableBadgeText;
    chairs = {};
    waterDrops = [];
    starMotes = [];
    elapsed = 0;
    tableCenterX = 640;
    tableCenterY = 360;
    tableDisplaySize = 320;
    onStateChangedBound;
    onResizeBound;
    constructor() {
      super({ key: "TableScene" });
    }
    init(data) {
      this.gameState = data.gameState;
      this.chairs = {};
      this.waterDrops = [];
      this.starMotes = [];
      this.elapsed = 0;
    }
    preload() {
      this.load.image("nebula_bg", "assets/backgrounds/golden_nebula_bg.png");
      this.load.image("treaty_table", "assets/sprites/treaty_table.png");
      this.load.image("chair_token", "assets/sprites/chair_token.png");
      this.load.image("portrait_farmer", "assets/sprites/portrait_farmer.png");
      this.load.image("portrait_steward", "assets/sprites/portrait_steward.png");
      this.load.image("portrait_neighbor", "assets/sprites/portrait_neighbor.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgImage = this.add.image(w / 2, h / 2, "nebula_bg").setDepth(0);
      this.starGraphics = this.add.graphics().setDepth(1);
      this.orbitGraphics = this.add.graphics().setDepth(2);
      this.threadGraphics = this.add.graphics().setDepth(3);
      for (let i = 0; i < 42; i++) {
        this.starMotes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1 + Math.random() * 2.1,
          alpha: 0.25 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 1.1
        });
      }
      this.tableContainer = this.add.container(w / 2, h / 2).setDepth(4);
      this.tableGlow = this.add.graphics();
      this.tableSprite = this.add.image(0, 0, "treaty_table");
      this.waterGraphics = this.add.graphics();
      this.tableContainer.add([this.tableGlow, this.tableSprite, this.waterGraphics]);
      this.tableSprite.setInteractive({ useHandCursor: true });
      this.tableSprite.on("pointerdown", () => {
        if (this.gameState.screen !== "playing") return;
        if (this.gameState.isChairUnlocked("table")) {
          this.gameState.selectChair("table");
        } else {
          const next = this.gameState.getNextRecommendedChair();
          if (next !== "table") {
            this.gameState.selectChair(next);
          }
        }
      });
      this.tableBadge = this.add.container(0, 0).setDepth(8);
      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(1446180, 0.9);
      badgeBg.lineStyle(1.5, 16038232, 0.75);
      badgeBg.fillRoundedRect(-78, -16, 156, 32, 16);
      badgeBg.strokeRoundedRect(-78, -16, 156, 32, 16);
      this.tableBadgeText = this.add.text(0, 0, "Treaty Table", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#ffe09e"
      }).setOrigin(0.5);
      this.tableBadge.add([badgeBg, this.tableBadgeText]);
      for (let i = 0; i < 26; i++) {
        this.waterDrops.push({
          t: Math.random(),
          speed: 0.14 + Math.random() * 0.1,
          offset: (Math.random() - 0.5) * 10,
          size: 2.2 + Math.random() * 2.2
        });
      }
      for (const id of STAKEHOLDER_ORDER) {
        this.createChairNode(id);
      }
      this.onResizeBound = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.onStateChangedBound = () => {
        this.layoutScene(this.scale.width, this.scale.height);
        this.refreshVisualState();
      };
      this.gameState.on("change", this.onStateChangedBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.onStateChangedBound) {
          this.gameState.off("change", this.onStateChangedBound);
        }
      });
      this.layoutScene(w, h);
      this.refreshVisualState();
    }
    createChairNode(id) {
      const cfg = STAKEHOLDERS[id];
      const container = this.add.container(0, 0).setDepth(6);
      const auraRing = this.add.graphics();
      const chairSprite = this.add.image(0, 0, "chair_token");
      chairSprite.setRotation(cfg.tableAngleRad + Math.PI / 2);
      const portraitRing = this.add.graphics();
      const portrait = this.add.image(0, 0, cfg.portraitKey);
      const labelBg = this.add.graphics();
      const labelText = this.add.text(0, 0, cfg.shortRole, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#fbf4e4"
      }).setOrigin(0.5);
      const statusBadge = this.add.text(0, 0, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "12px",
        color: "#ffe09e"
      }).setOrigin(0.5);
      container.add([
        auraRing,
        chairSprite,
        portraitRing,
        portrait,
        labelBg,
        labelText,
        statusBadge
      ]);
      const hitRadius = 64;
      container.setInteractive(
        new import_phaser.default.Geom.Circle(0, 0, hitRadius),
        import_phaser.default.Geom.Circle.Contains
      );
      if (container.input) {
        container.input.cursor = "pointer";
      }
      container.on("pointerdown", () => {
        if (this.gameState.screen !== "playing") return;
        this.gameState.selectChair(id);
      });
      this.chairs[id] = {
        id,
        container,
        chairSprite,
        auraRing,
        portraitRing,
        portrait,
        labelBg,
        labelText,
        statusBadge,
        baseX: 0,
        baseY: 0
      };
    }
    layoutScene(w, h) {
      if (!this.bgImage || !this.tableContainer) return;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const isPortrait = w < 780 && h > w;
      const panelOpen = this.gameState.screen === "playing" && this.gameState.activeChair !== null;
      if (isPortrait) {
        this.tableCenterX = w * 0.5;
        this.tableCenterY = panelOpen ? h * 0.28 : h * 0.45;
        this.tableDisplaySize = Math.min(w * 0.54, h * (panelOpen ? 0.25 : 0.34));
      } else if (panelOpen) {
        const panelWidth = Math.min(440, w * 0.46);
        const availW = Math.max(280, w - panelWidth - 24);
        this.tableCenterX = availW * 0.52;
        this.tableCenterY = h * 0.51;
        this.tableDisplaySize = Math.min(availW * 0.56, h * 0.5);
      } else {
        this.tableCenterX = w * 0.5;
        this.tableCenterY = h * 0.46;
        this.tableDisplaySize = Math.min(w * 0.37, h * 0.5);
      }
      this.tableDisplaySize = Math.max(145, Math.min(350, this.tableDisplaySize));
      const tableScale = this.tableDisplaySize / 512;
      this.tableContainer.setPosition(this.tableCenterX, this.tableCenterY);
      this.tableSprite.setScale(tableScale);
      const badgeY = this.tableCenterY - this.tableDisplaySize * 0.56;
      const badgeScale = Math.max(0.76, Math.min(1, this.tableDisplaySize / 280));
      this.tableBadge.setPosition(this.tableCenterX, badgeY).setScale(badgeScale);
      const orbitR = this.tableDisplaySize * 0.72;
      const chairScale = this.tableDisplaySize * 0.29 / 256;
      const portraitScale = this.tableDisplaySize * 0.21 / 512;
      for (const id of STAKEHOLDER_ORDER) {
        const node = this.chairs[id];
        if (!node) continue;
        const cfg = STAKEHOLDERS[id];
        const cx = this.tableCenterX + Math.cos(cfg.tableAngleRad) * orbitR;
        const cy = this.tableCenterY + Math.sin(cfg.tableAngleRad) * orbitR;
        node.baseX = cx;
        node.baseY = cy;
        node.container.setPosition(cx, cy);
        node.chairSprite.setScale(chairScale);
        const pOff = this.tableDisplaySize * 0.02;
        node.portrait.setPosition(0, -pOff).setScale(portraitScale);
        const labelY = this.tableDisplaySize * 0.175;
        node.labelText.setPosition(0, labelY);
        node.labelBg.clear();
        const padW = Math.max(66, node.labelText.width + 18);
        node.labelBg.fillStyle(1446180, 0.9);
        node.labelBg.lineStyle(1.2, cfg.colorHex, 0.85);
        node.labelBg.fillRoundedRect(-padW / 2, labelY - 11, padW, 22, 11);
        node.labelBg.strokeRoundedRect(-padW / 2, labelY - 11, padW, 22, 11);
        node.statusBadge.setPosition(0, -this.tableDisplaySize * 0.17);
      }
    }
    refreshVisualState() {
      const unlockedTable = this.gameState.isChairUnlocked("table");
      if (this.gameState.treatySigned) {
        this.tableBadgeText.setText("Compact Signed \u2605");
      } else if (unlockedTable) {
        this.tableBadgeText.setText("Open Treaty Table");
      } else {
        const done = this.gameState.completedChairs.size;
        this.tableBadgeText.setText(`Valley Map (${done}/3 Chairs)`);
      }
      const recommended = this.gameState.getNextRecommendedChair();
      for (const id of STAKEHOLDER_ORDER) {
        const node = this.chairs[id];
        if (!node) continue;
        const done = this.gameState.completedChairs.has(id);
        const unlocked = this.gameState.isChairUnlocked(id);
        const isActive = this.gameState.activeChair === id;
        node.container.setAlpha(unlocked ? 1 : 0.52);
        if (done) {
          node.statusBadge.setText("\u2713 Heard");
          node.statusBadge.setColor("#8be6ae");
        } else if (isActive) {
          node.statusBadge.setText("\u25CF Seated");
          node.statusBadge.setColor("#ffe09e");
        } else if (recommended === id) {
          node.statusBadge.setText("Tap Chair");
          node.statusBadge.setColor("#f4b958");
        } else {
          node.statusBadge.setText("Locked");
          node.statusBadge.setColor("#a79bb0");
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      if (!this.gameState.isPaused()) {
        this.elapsed += dt;
      }
      const w = this.scale.width;
      const h = this.scale.height;
      const metrics = this.gameState.computeMetrics();
      this.starGraphics.clear();
      for (const s of this.starMotes) {
        const tw = 0.45 + 0.55 * Math.sin(this.elapsed * s.speed + s.phase);
        this.starGraphics.fillStyle(16769182, s.alpha * tw);
        this.starGraphics.fillCircle(s.x * w, s.y * h, s.r);
      }
      this.orbitGraphics.clear();
      const outerR = this.tableDisplaySize * 0.72;
      this.orbitGraphics.lineStyle(1.2, 16038232, 0.22);
      this.orbitGraphics.strokeCircle(this.tableCenterX, this.tableCenterY, outerR);
      this.orbitGraphics.lineStyle(1, 16038232, 0.14);
      this.orbitGraphics.strokeCircle(
        this.tableCenterX,
        this.tableCenterY,
        this.tableDisplaySize * 0.92
      );
      const beaconAngle = this.elapsed * 0.25;
      this.orbitGraphics.fillStyle(16769182, 0.65);
      this.orbitGraphics.fillCircle(
        this.tableCenterX + Math.cos(beaconAngle) * outerR,
        this.tableCenterY + Math.sin(beaconAngle) * outerR,
        3.2
      );
      this.threadGraphics.clear();
      for (const id of STAKEHOLDER_ORDER) {
        const node = this.chairs[id];
        if (!node) continue;
        const done = this.gameState.completedChairs.has(id);
        const isActive = this.gameState.activeChair === id;
        const cfg = STAKEHOLDERS[id];
        if (done || isActive) {
          const pulse = 0.45 + 0.25 * Math.sin(this.elapsed * 3);
          this.threadGraphics.lineStyle(isActive ? 3.2 : 2.2, cfg.colorHex, pulse);
          this.threadGraphics.lineBetween(
            this.tableCenterX,
            this.tableCenterY,
            node.baseX,
            node.baseY
          );
        }
      }
      if (this.gameState.completedChairs.size === 3) {
        const f = this.chairs.farmer;
        const s = this.chairs.steward;
        const n = this.chairs.neighbor;
        if (f && s && n) {
          const triAlpha = this.gameState.treatySigned ? 0.75 : 0.25 + 0.18 * Math.sin(this.elapsed * 2.4);
          this.threadGraphics.lineStyle(2, 16038232, triAlpha);
          this.threadGraphics.strokeTriangle(
            f.baseX,
            f.baseY,
            s.baseX,
            s.baseY,
            n.baseX,
            n.baseY
          );
        }
      }
      this.tableGlow.clear();
      const tableR = this.tableDisplaySize * 0.51;
      const glowAlpha = 0.16 + metrics.harmonyRatio * 0.22 + 0.06 * Math.sin(this.elapsed * 2.2);
      this.tableGlow.fillStyle(16038232, glowAlpha);
      this.tableGlow.fillCircle(0, 0, tableR + 12);
      this.waterGraphics.clear();
      const dioramaR = this.tableDisplaySize * 0.24;
      const activeCount = Math.max(8, Math.round(this.waterDrops.length * (0.35 + metrics.harmonyRatio * 0.65)));
      const waterColor = metrics.harmonyRatio >= 0.75 ? 7135487 : 5941462;
      for (let i = 0; i < activeCount; i++) {
        const drop = this.waterDrops[i];
        drop.t = (drop.t + dt * drop.speed) % 1;
        const y = (drop.t - 0.5) * dioramaR * 1.75;
        const x = Math.sin(drop.t * Math.PI * 2.1 - 0.5) * dioramaR * 0.34 + drop.offset * 0.35;
        const fade = Math.sin(drop.t * Math.PI);
        this.waterGraphics.fillStyle(waterColor, fade * 0.8);
        this.waterGraphics.fillCircle(x, y, drop.size * (this.tableDisplaySize / 320));
      }
      const recommended = this.gameState.getNextRecommendedChair();
      for (const id of STAKEHOLDER_ORDER) {
        const node = this.chairs[id];
        if (!node) continue;
        const cfg = STAKEHOLDERS[id];
        const isActive = this.gameState.activeChair === id;
        const isRec = recommended === id && this.gameState.screen === "playing";
        const done = this.gameState.completedChairs.has(id);
        const bob = Math.sin(this.elapsed * 2 + cfg.tableAngleRad) * 2.5;
        node.container.setPosition(node.baseX, node.baseY + bob);
        const ringR = this.tableDisplaySize * 0.16;
        node.auraRing.clear();
        if (isActive || isRec) {
          const pulse = 1 + 0.1 * Math.sin(this.elapsed * 4.2);
          node.auraRing.lineStyle(isActive ? 3.2 : 2.4, isActive ? 16769182 : cfg.colorHex, 0.85);
          node.auraRing.strokeCircle(0, 0, ringR * pulse);
        } else if (done) {
          node.auraRing.lineStyle(2, 6669962, 0.65);
          node.auraRing.strokeCircle(0, 0, ringR);
        }
        node.portraitRing.clear();
        const pr = this.tableDisplaySize * 0.105;
        node.portraitRing.fillStyle(1708842, 0.88);
        node.portraitRing.fillCircle(0, -this.tableDisplaySize * 0.02, pr);
        node.portraitRing.lineStyle(2, cfg.colorHex, 0.92);
        node.portraitRing.strokeCircle(0, -this.tableDisplaySize * 0.02, pr);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/state.ts
  var GameState = class extends eventemitter3_default {
    screen = "title";
    phase = "tutorial";
    tutorialStep = 0;
    tutorialActive = true;
    activeChair = null;
    completedChairs = /* @__PURE__ */ new Set();
    decisionsMade = {};
    lastFeedbackByChair = {};
    unlockedPolicies = /* @__PURE__ */ new Set(["open_water_ledger"]);
    activePolicies = /* @__PURE__ */ new Set();
    allocations = {
      farmer: 36,
      steward: 32,
      neighbor: 32
    };
    empathyScore = 0;
    baseTrust = 54;
    treatySigned = false;
    treatyTab = "ledger";
    seenExplanations = /* @__PURE__ */ new Set();
    activeExplanation = null;
    glossaryOpen = false;
    bestEmpathyScore = 0;
    treatiesSignedCount = 0;
    simTime = 0;
    paused = false;
    constructor() {
      super();
      void this.hydrate();
    }
    async hydrate() {
      const saved = await loadState("suncrest_progress_v1", {
        bestEmpathyScore: 0,
        treatiesSigned: 0
      });
      this.bestEmpathyScore = saved.bestEmpathyScore ?? 0;
      this.treatiesSignedCount = saved.treatiesSigned ?? 0;
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.phase = "tutorial";
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.activeChair = null;
      this.emit("sfx", "chair_switch");
      this.emitChange();
    }
    restart() {
      this.screen = "playing";
      this.phase = "tutorial";
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.activeChair = null;
      this.completedChairs.clear();
      this.decisionsMade = {};
      this.lastFeedbackByChair = {};
      this.unlockedPolicies = /* @__PURE__ */ new Set(["open_water_ledger"]);
      this.activePolicies.clear();
      this.allocations = { farmer: 36, steward: 32, neighbor: 32 };
      this.empathyScore = 0;
      this.baseTrust = 54;
      this.treatySigned = false;
      this.treatyTab = "ledger";
      this.activeExplanation = null;
      this.glossaryOpen = false;
      this.emit("sfx", "chair_switch");
      this.emit("chairFocused", null);
      this.emitChange();
    }
    advanceTutorial() {
      if (!this.tutorialActive) return;
      if (this.tutorialStep === 0) {
        this.tutorialStep = 1;
        this.emit("sfx", "popup");
        this.emitChange();
        return;
      }
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.selectChair("farmer");
        return;
      }
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.emit("sfx", "popup");
        this.emitChange();
        return;
      }
      this.completeTutorial();
    }
    completeTutorial() {
      this.tutorialActive = false;
      if (this.phase === "tutorial") {
        this.phase = this.completedChairs.size === 3 ? "treaty" : "perspective";
      }
      this.emit("sfx", "ledger_update");
      this.emitChange();
    }
    reopenTutorial() {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.emit("sfx", "popup");
      this.emitChange();
    }
    getNextRecommendedChair() {
      for (const id of STAKEHOLDER_ORDER) {
        if (!this.completedChairs.has(id)) return id;
      }
      return "table";
    }
    isChairUnlocked(target) {
      if (target === "table") {
        return this.completedChairs.size === STAKEHOLDER_ORDER.length;
      }
      const idx = STAKEHOLDER_ORDER.indexOf(target);
      if (idx <= 0) return true;
      const prev = STAKEHOLDER_ORDER[idx - 1];
      return this.completedChairs.has(prev) || this.completedChairs.has(target);
    }
    selectChair(target) {
      if (this.screen !== "playing") return;
      if (target !== null && !this.isChairUnlocked(target)) {
        this.emit("sfx", "warning");
        return;
      }
      this.activeChair = target;
      if (target === "farmer" && this.tutorialActive && this.tutorialStep < 2) {
        this.tutorialStep = 2;
      }
      if (target === "table") {
        this.phase = this.treatySigned ? "signed" : "treaty";
        this.tutorialActive = false;
        this.triggerExplanation("zero_sum_vs_win_win");
      } else if (target !== null) {
        if (!this.tutorialActive) {
          this.phase = "perspective";
        }
        this.triggerExplanation("perspective_shift");
      }
      this.emit("sfx", "chair_switch");
      this.emit("chairFocused", target);
      this.emitChange();
    }
    makeDecision(chairId, decisionId, choiceId) {
      if (this.decisionsMade[decisionId]) return;
      const cfg = STAKEHOLDERS[chairId];
      const dec = cfg.decisions.find((d) => d.id === decisionId);
      if (!dec) return;
      const choice = dec.choices.find((c) => c.id === choiceId);
      if (!choice) return;
      this.decisionsMade[decisionId] = choiceId;
      this.empathyScore += choice.empathyBonus;
      this.baseTrust = Math.min(100, this.baseTrust + choice.trustBonus);
      this.lastFeedbackByChair[chairId] = choice.feedback;
      this.triggerExplanation("resource_constraints");
      const allDone = cfg.decisions.every((d) => Boolean(this.decisionsMade[d.id]));
      if (allDone && !this.completedChairs.has(chairId)) {
        this.completedChairs.add(chairId);
        this.unlockedPolicies.add(cfg.unlockedPolicyId);
        this.empathyScore += 20;
        if (this.tutorialActive && this.tutorialStep === 2) {
          this.tutorialStep = 3;
        }
      }
      this.emit("sfx", "ledger_update");
      this.emitChange();
    }
    setTreatyTab(tab) {
      this.treatyTab = tab;
      if (tab === "compact") {
        this.triggerExplanation("cooperative_compact");
      }
      this.emit("sfx", "slider_tick");
      this.emitChange();
    }
    setAllocation(id, rawValue) {
      const metrics = this.computeMetrics();
      const clamped = Math.max(15, Math.min(60, Math.round(rawValue)));
      const otherTotal = STAKEHOLDER_ORDER.filter((k) => k !== id).reduce(
        (sum, k) => sum + this.allocations[k],
        0
      );
      const maxForThis = Math.max(15, metrics.effectiveWaterPool - otherTotal);
      const finalVal = Math.min(clamped, maxForThis);
      if (finalVal === this.allocations[id]) {
        if (clamped > maxForThis) {
          this.emit("sfx", "warning");
        }
        return;
      }
      this.allocations[id] = finalVal;
      this.emit("sfx", "slider_tick");
      this.emitChange();
    }
    togglePolicy(policyId) {
      if (!this.unlockedPolicies.has(policyId)) {
        this.emit("sfx", "warning");
        return;
      }
      const policy = COMPACT_POLICIES.find((p) => p.id === policyId);
      if (!policy) return;
      this.triggerExplanation("cooperative_compact");
      if (this.activePolicies.has(policyId)) {
        this.activePolicies.delete(policyId);
        this.rebalanceAllocationsToPool();
        this.emit("sfx", "slider_tick");
      } else {
        const currentUsed = this.getCivicBudgetUsed();
        if (currentUsed + policy.civicCost > CIVIC_BUDGET_MAX) {
          this.emit("sfx", "warning");
          return;
        }
        this.activePolicies.add(policyId);
        this.emit("sfx", "ledger_update");
      }
      this.emitChange();
    }
    rebalanceAllocationsToPool() {
      const pool = this.getEffectiveWaterPool();
      let total = this.allocations.farmer + this.allocations.steward + this.allocations.neighbor;
      while (total > pool) {
        let reduced = false;
        for (const id of STAKEHOLDER_ORDER) {
          if (total > pool && this.allocations[id] > 15) {
            this.allocations[id] -= 1;
            total -= 1;
            reduced = true;
          }
        }
        if (!reduced) break;
      }
    }
    signTreaty() {
      const m = this.computeMetrics();
      if (!m.canSignTreaty) {
        this.emit("sfx", "warning");
        return false;
      }
      this.treatySigned = true;
      this.phase = "signed";
      this.screen = "gameover";
      this.empathyScore += 50;
      this.treatiesSignedCount += 1;
      if (this.empathyScore > this.bestEmpathyScore) {
        this.bestEmpathyScore = this.empathyScore;
      }
      void saveState("suncrest_progress_v1", {
        bestEmpathyScore: this.bestEmpathyScore,
        treatiesSigned: this.treatiesSignedCount
      });
      this.emit("sfx", "treaty_signed");
      this.emitChange();
      return true;
    }
    triggerExplanation(topicId) {
      if (this.seenExplanations.has(topicId)) return;
      const topic = EXPLANATIONS[topicId];
      if (!topic) return;
      this.seenExplanations.add(topicId);
      this.activeExplanation = topic;
      this.emit("sfx", "popup");
    }
    dismissExplanation() {
      if (!this.activeExplanation) return;
      this.activeExplanation = null;
      this.emit("sfx", "slider_tick");
      this.emitChange();
    }
    setGlossaryOpen(open) {
      this.glossaryOpen = open;
      this.emit("sfx", open ? "popup" : "slider_tick");
      this.emitChange();
    }
    getCivicBudgetUsed() {
      let used = 0;
      for (const p of COMPACT_POLICIES) {
        if (this.activePolicies.has(p.id)) used += p.civicCost;
      }
      return used;
    }
    getEffectiveWaterPool() {
      let bonus = 0;
      for (const p of COMPACT_POLICIES) {
        if (this.activePolicies.has(p.id)) bonus += p.waterBonus;
      }
      return BASE_WATER_POOL + bonus;
    }
    computeMetrics() {
      const effectiveWaterPool = this.getEffectiveWaterPool();
      const allocatedWater = this.allocations.farmer + this.allocations.steward + this.allocations.neighbor;
      const remainingWater = Math.max(0, effectiveWaterPool - allocatedWater);
      const civicBudgetUsed = this.getCivicBudgetUsed();
      let policyTrustBonus = 0;
      const dignityBonuses = {
        farmer: 0,
        steward: 0,
        neighbor: 0
      };
      for (const p of COMPACT_POLICIES) {
        if (this.activePolicies.has(p.id)) {
          policyTrustBonus += p.trustBonus;
          for (const id of STAKEHOLDER_ORDER) {
            dignityBonuses[id] += p.dignityBonus[id] ?? 0;
          }
        }
      }
      const stakeholders = {};
      let sumDignity = 0;
      let allThriving = true;
      for (const id of STAKEHOLDER_ORDER) {
        const cfg = STAKEHOLDERS[id];
        const alloc = this.allocations[id];
        const waterRatio = alloc / cfg.minWaterNeed;
        const baseDignity = Math.round(waterRatio * 76 + dignityBonuses[id]);
        const dignityPct = Math.max(15, Math.min(100, baseDignity));
        const status = dignityPct >= DIGNITY_GOAL_PCT ? "thriving" : dignityPct >= 60 ? "struggling" : "at_risk";
        if (status !== "thriving") allThriving = false;
        sumDignity += dignityPct;
        stakeholders[id] = {
          id,
          waterAllocated: alloc,
          dignityPct,
          status
        };
      }
      const balancePenalty = allThriving ? 0 : -4;
      const communityTrust = Math.max(
        20,
        Math.min(100, Math.round(this.baseTrust + policyTrustBonus + balancePenalty))
      );
      const canSignTreaty = this.completedChairs.size === 3 && allThriving && communityTrust >= TRUST_GOAL_PCT && allocatedWater <= effectiveWaterPool && civicBudgetUsed <= CIVIC_BUDGET_MAX;
      const harmonyRatio = Math.max(
        0,
        Math.min(1, sumDignity / 300 * 0.75 + communityTrust / 100 * 0.25)
      );
      return {
        baseWaterPool: BASE_WATER_POOL,
        effectiveWaterPool,
        allocatedWater,
        remainingWater,
        civicBudgetMax: CIVIC_BUDGET_MAX,
        civicBudgetUsed,
        communityTrust,
        stakeholders,
        allThriving,
        canSignTreaty,
        harmonyRatio
      };
    }
    getSnapshot() {
      const metrics = this.computeMetrics();
      return {
        screen: this.screen,
        phase: this.phase,
        score: this.empathyScore,
        lives: 3,
        player: {
          activeChair: this.activeChair,
          completedChairs: Array.from(this.completedChairs),
          tutorialStep: this.tutorialStep,
          empathyScore: this.empathyScore
        },
        metrics,
        treatySigned: this.treatySigned
      };
    }
    sim(seconds) {
      if (this.paused) return;
      this.simTime += Math.max(0, seconds);
    }
    getSimTime() {
      return this.simTime;
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    isPaused() {
      return this.paused;
    }
    emitChange() {
      this.emit("change", this.getSnapshot());
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    root;
    state;
    sound;
    isCoarsePointer;
    constructor(root, state, sound) {
      this.root = root;
      this.state = state;
      this.sound = sound;
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.state.on("change", () => this.render());
      this.render();
    }
    render() {
      const snap = this.state.getSnapshot();
      if (snap.screen === "title") {
        const hint = this.isCoarsePointer ? "Tap chairs & sliders to explore every perspective" : "Click chairs around the table (or press 1, 2, 3) to shift perspectives";
        this.root.innerHTML = `
        <div id="title-overlay">
          <div class="title-card interactive">
            <div class="title-eyebrow">Suncrest Valley \u2022 Water Rights Empathy Lab</div>
            <h1>Every Chair's Table</h1>
            <p class="title-subtitle">
              A summer drought has shrunk the valley river. Step sequentially into each neighbor's chair,
              feel their real resource limits, and design a Win-Win Water Compact that protects everyone's dignity.
            </p>
            <div class="title-portraits">
              <div class="title-portrait-chip">
                <img src="assets/sprites/portrait_farmer.png" alt="Lead Farmer" />
                <span>Lead Farmer</span>
              </div>
              <div class="title-portrait-chip">
                <img src="assets/sprites/portrait_steward.png" alt="River Steward" />
                <span>River Steward</span>
              </div>
              <div class="title-portrait-chip">
                <img src="assets/sprites/portrait_neighbor.png" alt="Downstream Neighbor" />
                <span>Village</span>
              </div>
            </div>
            <button id="btn-start" class="btn btn-primary title-cta" type="button">
              Begin Journey
            </button>
            <div class="title-hint">${hint}</div>
          </div>
        </div>
      `;
        const startBtn = this.root.querySelector("#btn-start");
        startBtn?.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          this.state.startGame();
        });
        return;
      }
      const m = snap.metrics;
      const doneCount = this.state.completedChairs.size;
      const objectiveText = this.state.treatySigned ? "Compact Signed!" : doneCount < 3 ? `Chairs Heard: ${doneCount} / 3` : "Draft Win-Win Compact";
      const muteLabel = this.sound.isMuted() ? "Sound: Off" : "Sound: On";
      this.root.innerHTML = `
      <div id="top-hud">
        <div class="hud-group">
          <div class="hud-pill interactive">
            <span class="hud-label">Goal</span>
            <span class="hud-value">${objectiveText}</span>
          </div>
          <div class="hud-pill interactive">
            <span class="hud-label">Empathy</span>
            <span class="hud-value">${snap.score}</span>
          </div>
          <div class="hud-pill interactive">
            <span class="hud-label">Trust</span>
            <span class="hud-value">${m.communityTrust}%</span>
          </div>
        </div>
        <div class="hud-group">
          <button id="btn-glossary" class="btn btn-pill interactive" type="button">Terms</button>
          <button id="btn-tutorial" class="btn btn-pill interactive" type="button">Guide</button>
          <button id="btn-mute" class="btn btn-pill interactive" type="button">${muteLabel}</button>
        </div>
      </div>

      <div id="hud-body">
        ${this.renderSidePanel()}
      </div>

      <div id="bottom-bar">
        ${this.renderTutorialBanner()}
        ${this.renderQuickChairBar()}
      </div>

      ${this.renderExplanationModal()}
      ${this.renderGlossaryModal()}
      ${this.renderSignedModal()}
    `;
      this.bindEvents();
    }
    renderSidePanel() {
      const active = this.state.activeChair;
      if (!active || this.state.treatySigned) return "";
      if (active === "table") {
        return this.renderTreatyPanel();
      }
      return this.renderStakeholderPanel(active);
    }
    renderStakeholderPanel(id) {
      const cfg = STAKEHOLDERS[id];
      const done = this.state.completedChairs.has(id);
      const feedback = this.state.lastFeedbackByChair[id];
      const m = this.state.computeMetrics().stakeholders[id];
      const decisionsHtml = cfg.decisions.map((dec) => {
        const chosenId = this.state.decisionsMade[dec.id];
        const choicesHtml = dec.choices.map((ch) => {
          const isSel = chosenId === ch.id;
          const disabledAttr = chosenId ? "disabled" : "";
          return `
              <button
                class="choice-card ${isSel ? "selected" : ""}"
                data-decision="${dec.id}"
                data-choice="${ch.id}"
                data-chair="${id}"
                ${disabledAttr}
                type="button"
              >
                <span class="choice-title">${isSel ? "\u2713 " : ""}${ch.title}</span>
                <span class="choice-desc">${ch.description}</span>
                <span class="choice-impact">${ch.impactLabel}</span>
              </button>
            `;
        }).join("");
        return `
          <div class="decision-section">
            <div class="decision-prompt">${dec.prompt}</div>
            ${choicesHtml}
          </div>
        `;
      }).join("");
      const nextTarget = this.state.getNextRecommendedChair();
      const nextBtnLabel = nextTarget === "table" ? "Go to Treaty Table \u2192" : `Next Chair: ${STAKEHOLDERS[nextTarget].role} \u2192`;
      return `
      <aside id="side-panel" class="interactive" aria-label="${cfg.name} Perspective">
        <div class="panel-header">
          <img class="panel-portrait" src="${cfg.portraitUrl}" alt="${cfg.name}" style="border-color:${cfg.color};" />
          <div class="panel-title-wrap">
            <span class="panel-role-tag" style="color:${cfg.color};">${cfg.role}</span>
            <h2>${cfg.name}</h2>
          </div>
          <button id="btn-close-panel" class="btn btn-pill" type="button" aria-label="Close panel">\u2715</button>
        </div>

        <p class="panel-quote">\u201C${cfg.quote}\u201D</p>

        <div class="ledger-box">
          <div class="ledger-title">
            <span>Personal Resource Ledger</span>
            <span>${cfg.livelihoodLabel}</span>
          </div>
          <div class="ledger-stats">
            <div class="stat-tile">
              <div class="stat-tile-label">Water Needed to Thrive</div>
              <div class="stat-tile-val">${cfg.minWaterNeed} Water Units</div>
            </div>
            <div class="stat-tile">
              <div class="stat-tile-label">Current Share</div>
              <div class="stat-tile-val">${m.waterAllocated} WU (${m.dignityPct}%)</div>
            </div>
          </div>
          <div style="font-size:12.5px; color:var(--muted); line-height:1.4;">
            <strong style="color:var(--cream);">At Stake:</strong> ${cfg.fearSummary}
          </div>
        </div>

        ${decisionsHtml}

        ${feedback ? `<div class="real-world-box"><strong>Reflection:</strong> ${feedback}</div>` : ""}

        ${done ? `
          <div class="insight-banner">
            <strong>\u2605 ${cfg.insightTitle}</strong>
            <p>${cfg.insightSummary}</p>
          </div>
          <button id="btn-next-chair" class="btn btn-primary" data-next="${nextTarget}" type="button">
            ${nextBtnLabel}
          </button>
        ` : ""}
      </aside>
    `;
    }
    renderTreatyPanel() {
      const m = this.state.computeMetrics();
      const tab = this.state.treatyTab;
      const allocRows = STAKEHOLDER_ORDER.map((id) => {
        const cfg = STAKEHOLDERS[id];
        const sm = m.stakeholders[id];
        const statusClass = sm.status === "thriving" ? "status-ok" : sm.status === "struggling" ? "status-warn" : "status-danger";
        const statusLabel = sm.status === "thriving" ? "Thriving" : sm.status === "struggling" ? "Struggling" : "At Risk";
        const barColor = sm.status === "thriving" ? "var(--ok)" : sm.status === "struggling" ? "var(--warn)" : "var(--danger)";
        return `
        <div class="alloc-row">
          <div class="alloc-top">
            <span class="alloc-name">
              <span class="dot" style="background:${cfg.color};"></span>
              ${cfg.role}
            </span>
            <span class="status-tag ${statusClass}">${statusLabel} \u2022 ${sm.dignityPct}%</span>
          </div>
          <div class="meter-track" title="Dignity Threshold is 75%">
            <div class="meter-fill" style="width:${sm.dignityPct}%; background:${barColor};"></div>
            <div class="meter-threshold"></div>
          </div>
          <div class="slider-controls">
            <button class="step-btn" data-alloc-step="${id}" data-delta="-2" type="button" aria-label="Decrease ${cfg.role} water">\u2212</button>
            <input
              type="range"
              min="15"
              max="60"
              value="${sm.waterAllocated}"
              data-alloc-slider="${id}"
              aria-label="${cfg.role} water allocation"
            />
            <button class="step-btn" data-alloc-step="${id}" data-delta="2" type="button" aria-label="Increase ${cfg.role} water">+</button>
            <span style="min-width:52px; text-align:right; font-size:13px; color:var(--gold-bright); font-weight:700;">
              ${sm.waterAllocated} WU
            </span>
          </div>
        </div>
      `;
      }).join("");
      const policyCards = COMPACT_POLICIES.map((p) => {
        const unlocked = this.state.unlockedPolicies.has(p.id);
        const active = this.state.activePolicies.has(p.id);
        const overBudget = !active && m.civicBudgetUsed + p.civicCost > m.civicBudgetMax;
        return `
        <button
          class="policy-card ${active ? "active" : ""} ${!unlocked || overBudget ? "locked" : ""}"
          data-policy="${p.id}"
          type="button"
        >
          <div class="policy-head">
            <span>${active ? "\u2713 " : "+ "}${p.title}</span>
            <span style="font-size:12px; color:var(--muted);">${p.civicCost} Civic</span>
          </div>
          <div class="choice-desc">${p.plainSummary}</div>
          <div class="policy-meta">
            +${p.waterBonus} Effective WU \u2022 +${p.trustBonus}% Trust
            ${overBudget ? " \u2022 (Needs free Civic Effort)" : ""}
          </div>
        </button>
      `;
      }).join("");
      let signHint = "All 3 chairs are thriving and Community Trust is strong \u2014 ready to sign!";
      if (!m.allThriving) {
        signHint = `Goal: Raise every chair's Dignity meter to ${DIGNITY_GOAL_PCT}%+. Activate Compact ideas to expand the Water Pool!`;
      } else if (m.communityTrust < TRUST_GOAL_PCT) {
        signHint = `Goal: Raise Community Trust to ${TRUST_GOAL_PCT}%+ by adding a Cooperative Compact policy.`;
      }
      return `
      <aside id="side-panel" class="interactive" aria-label="Diplomacy Treaty Table">
        <div class="panel-header">
          <div class="panel-title-wrap">
            <span class="panel-role-tag">Diplomacy Treaty Table</span>
            <h2>Suncrest Water Compact</h2>
          </div>
          <button id="btn-close-panel" class="btn btn-pill" type="button" aria-label="Close panel">\u2715</button>
        </div>

        <div class="pool-summary">
          <span>Water Pool: <strong style="color:var(--gold-bright);">${m.allocatedWater} / ${m.effectiveWaterPool} WU</strong></span>
          <span>Free: <strong style="color:#8be6ae;">${m.remainingWater} WU</strong></span>
          <span>Civic Effort: <strong style="color:var(--gold-bright);">${m.civicBudgetUsed}/${m.civicBudgetMax}</strong></span>
        </div>

        <div class="tab-row">
          <button class="tab-btn ${tab === "ledger" ? "active" : ""}" data-tab="ledger" type="button">
            1. Water Allocation
          </button>
          <button class="tab-btn ${tab === "compact" ? "active" : ""}" data-tab="compact" type="button">
            2. Compact Ideas (${this.state.activePolicies.size})
          </button>
        </div>

        ${tab === "ledger" ? `<div style="display:flex; flex-direction:column; gap:8px;">${allocRows}</div>` : `<div style="display:flex; flex-direction:column; gap:8px;">${policyCards}</div>`}

        <div style="font-size:12.5px; color:var(--muted); line-height:1.4;">
          ${signHint}
        </div>

        <button
          id="btn-sign-treaty"
          class="btn btn-primary"
          type="button"
          ${m.canSignTreaty ? "" : "disabled"}
        >
          Sign Community Compact
        </button>
      </aside>
    `;
    }
    renderTutorialBanner() {
      if (!this.state.tutorialActive || this.state.treatySigned) {
        return "<div></div>";
      }
      const step = TUTORIAL_STEPS[this.state.tutorialStep] ?? TUTORIAL_STEPS[0];
      return `
      <div class="tutorial-banner interactive">
        <div class="tutorial-step-tag">${step.tag}</div>
        <p class="tutorial-text">${step.text}</p>
        <div class="tutorial-actions">
          <button id="btn-tut-skip" class="btn btn-pill" type="button">Skip Guide</button>
          <button id="btn-tut-next" class="btn btn-primary btn-pill" type="button">${step.cta}</button>
        </div>
      </div>
    `;
    }
    renderQuickChairBar() {
      if (this.state.treatySigned) return "";
      const chips = STAKEHOLDER_ORDER.map((id, idx) => {
        const cfg = STAKEHOLDERS[id];
        const done = this.state.completedChairs.has(id);
        const active = this.state.activeChair === id;
        const unlocked = this.state.isChairUnlocked(id);
        return `
        <button
          class="chair-chip interactive ${active ? "active" : ""} ${done ? "done" : ""}"
          data-quick-chair="${id}"
          type="button"
          ${unlocked ? "" : 'disabled style="opacity:0.45;"'}
        >
          <span class="dot" style="background:${cfg.color};"></span>
          ${idx + 1}. ${cfg.shortRole} ${done ? "\u2713" : ""}
        </button>
      `;
      }).join("");
      const tableUnlocked = this.state.isChairUnlocked("table");
      const tableActive = this.state.activeChair === "table";
      return `
      <div class="chair-quick-bar">
        ${chips}
        <button
          class="chair-chip interactive ${tableActive ? "active" : ""}"
          data-quick-chair="table"
          type="button"
          ${tableUnlocked ? "" : 'disabled style="opacity:0.45;"'}
        >
          \u2605 Treaty Table
        </button>
      </div>
    `;
    }
    renderExplanationModal() {
      const exp = this.state.activeExplanation;
      if (!exp) return "";
      return `
      <div class="modal-backdrop">
        <div class="modal-card interactive" role="dialog" aria-modal="true">
          <span class="modal-badge">${exp.badge}</span>
          <h2>${exp.title}</h2>
          <p>${exp.body}</p>
          <div class="real-world-box">
            <strong>Real-World Connection:</strong> ${exp.realWorldExample}
          </div>
          <button id="btn-dismiss-exp" class="btn btn-primary" type="button">Got It</button>
        </div>
      </div>
    `;
    }
    renderGlossaryModal() {
      if (!this.state.glossaryOpen) return "";
      const items = GLOSSARY.map(
        (g) => `
      <div class="glossary-item">
        <div class="glossary-term">${g.term}</div>
        <div class="glossary-def">${g.definition}</div>
      </div>
    `
      ).join("");
      return `
      <div class="modal-backdrop">
        <div class="modal-card interactive" role="dialog" aria-modal="true">
          <span class="modal-badge">Plain-Language Dictionary</span>
          <h2>Empathy &amp; Diplomacy Terms</h2>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${items}
          </div>
          <button id="btn-close-glossary" class="btn btn-primary" type="button">Close Terms</button>
        </div>
      </div>
    `;
    }
    renderSignedModal() {
      if (!this.state.treatySigned) return "";
      const m = this.state.computeMetrics();
      const quotes = STAKEHOLDER_ORDER.map((id) => {
        const cfg = STAKEHOLDERS[id];
        const sm = m.stakeholders[id];
        return `
        <div style="display:flex; gap:10px; align-items:center; background:rgba(255,255,255,0.04); padding:9px 11px; border-radius:12px;">
          <img src="${cfg.portraitUrl}" alt="${cfg.name}" style="width:46px; height:46px; border-radius:50%; border:2px solid ${cfg.color}; object-fit:cover; flex-shrink:0;" />
          <div style="font-size:13px; line-height:1.38;">
            <strong style="color:${cfg.color};">${cfg.name} (${sm.dignityPct}% Dignity \u2022 ${sm.waterAllocated} WU)</strong>
            <div style="color:var(--cream);">\u201C${cfg.signedQuote}\u201D</div>
          </div>
        </div>
      `;
      }).join("");
      return `
      <div class="modal-backdrop">
        <div class="modal-card interactive" role="dialog" aria-modal="true">
          <span class="modal-badge">Win-Win Agreement Ratified \u2605</span>
          <h2>Suncrest Valley Water Compact</h2>
          <p>
            By stepping into every chair first, you turned a 100-unit drought conflict into a
            <strong>${m.effectiveWaterPool}-unit cooperative system</strong> with
            <strong>${m.communityTrust}% Community Trust</strong> and an Empathy Score of
            <strong>${this.state.empathyScore}</strong>!
          </p>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${quotes}
          </div>
          <div class="real-world-box">
            <strong>Real-World Takeaway:</strong> In real towns, schools, and watersheds, lasting peace rarely comes from forcing one side to lose. Listening to every constraint reveals shared designs where neighbors help each other thrive.
          </div>
          <button id="btn-play-again" class="btn btn-primary" type="button">
            Play Again / Try Another Design
          </button>
        </div>
      </div>
    `;
    }
    bindEvents() {
      const unlock = () => this.sound.unlockAndStartBgm();
      this.root.querySelector("#btn-glossary")?.addEventListener("click", () => {
        unlock();
        this.state.setGlossaryOpen(true);
      });
      this.root.querySelector("#btn-close-glossary")?.addEventListener("click", () => {
        this.state.setGlossaryOpen(false);
      });
      this.root.querySelector("#btn-tutorial")?.addEventListener("click", () => {
        unlock();
        this.state.reopenTutorial();
      });
      this.root.querySelector("#btn-mute")?.addEventListener("click", () => {
        this.sound.toggleMute();
        this.render();
      });
      this.root.querySelector("#btn-tut-next")?.addEventListener("click", () => {
        unlock();
        this.state.advanceTutorial();
      });
      this.root.querySelector("#btn-tut-skip")?.addEventListener("click", () => {
        unlock();
        this.state.completeTutorial();
      });
      this.root.querySelector("#btn-close-panel")?.addEventListener("click", () => {
        this.state.selectChair(null);
      });
      this.root.querySelector("#btn-dismiss-exp")?.addEventListener("click", () => {
        this.state.dismissExplanation();
      });
      this.root.querySelector("#btn-play-again")?.addEventListener("click", () => {
        unlock();
        this.state.restart();
      });
      const nextBtn = this.root.querySelector("#btn-next-chair");
      nextBtn?.addEventListener("click", () => {
        unlock();
        const target = nextBtn.dataset.next;
        if (target) this.state.selectChair(target);
      });
      this.root.querySelectorAll("[data-quick-chair]").forEach((btn) => {
        btn.addEventListener("click", () => {
          unlock();
          const target = btn.dataset.quickChair;
          this.state.selectChair(target);
        });
      });
      this.root.querySelectorAll("[data-decision]").forEach((btn) => {
        btn.addEventListener("click", () => {
          unlock();
          const chair = btn.dataset.chair;
          const dec = btn.dataset.decision;
          const choice = btn.dataset.choice;
          this.state.makeDecision(chair, dec, choice);
        });
      });
      this.root.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.tab;
          this.state.setTreatyTab(tab);
        });
      });
      this.root.querySelectorAll("[data-alloc-slider]").forEach((input) => {
        input.addEventListener("input", () => {
          const id = input.dataset.allocSlider;
          this.state.setAllocation(id, Number(input.value));
        });
      });
      this.root.querySelectorAll("[data-alloc-step]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.allocStep;
          const delta = Number(btn.dataset.delta ?? 0);
          this.state.setAllocation(id, this.state.allocations[id] + delta);
        });
      });
      this.root.querySelectorAll("[data-policy]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.policy;
          this.state.togglePolicy(id);
        });
      });
      this.root.querySelector("#btn-sign-treaty")?.addEventListener("click", () => {
        unlock();
        this.state.signTreaty();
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
    const gameState = new GameState();
    const sound = new SoundController();
    void sound.preload();
    gameState.on("sfx", (name) => {
      sound.playSfx(name);
    });
    const uiRoot = document.getElementById("ui-root");
    if (uiRoot) {
      new HudController(uiRoot, gameState, sound);
    }
    const tableScene = new TableScene();
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#120e1e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [tableScene]
    });
    phaserGame.scene.start("TableScene", { gameState });
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          gameState.pause();
        });
        canvas.addEventListener("webglcontextrestored", () => {
          gameState.resume();
        });
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "m" || e.key === "M") {
        sound.toggleMute();
        return;
      }
      if (gameState.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        sound.unlockAndStartBgm();
        gameState.startGame();
        return;
      }
      if (gameState.screen !== "playing") return;
      if (gameState.activeExplanation && (e.key === "Enter" || e.key === " " || e.key === "Escape")) {
        gameState.dismissExplanation();
        return;
      }
      if (gameState.glossaryOpen && e.key === "Escape") {
        gameState.setGlossaryOpen(false);
        return;
      }
      if (e.key === "1") gameState.selectChair("farmer");
      else if (e.key === "2") gameState.selectChair("steward");
      else if (e.key === "3") gameState.selectChair("neighbor");
      else if (e.key === "t" || e.key === "T") gameState.selectChair("table");
      else if (e.key === "g" || e.key === "G") gameState.setGlossaryOpen(!gameState.glossaryOpen);
    });
    let lastGamepadPress = 0;
    function pollGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      const now = performance.now();
      if (pad && now - lastGamepadPress > 280) {
        if (pad.buttons[0]?.pressed) {
          lastGamepadPress = now;
          sound.unlockAndStartBgm();
          if (gameState.screen === "title") {
            gameState.startGame();
          } else if (gameState.activeExplanation) {
            gameState.dismissExplanation();
          } else if (gameState.tutorialActive) {
            gameState.advanceTutorial();
          }
        } else if (pad.buttons[5]?.pressed && gameState.screen === "playing") {
          lastGamepadPress = now;
          const next = gameState.getNextRecommendedChair();
          gameState.selectChair(next);
        }
      }
      requestAnimationFrame(pollGamepad);
    }
    requestAnimationFrame(pollGamepad);
    const handle = {
      get state() {
        return gameState.getSnapshot();
      },
      sim(seconds) {
        gameState.sim(seconds);
      },
      pause() {
        gameState.pause();
      },
      resume() {
        gameState.resume();
      },
      startGame() {
        gameState.startGame();
      },
      selectChair(chair) {
        gameState.selectChair(chair);
      },
      completeTutorial() {
        gameState.completeTutorial();
      },
      setAllocation(id, value) {
        gameState.setAllocation(id, value);
      },
      togglePolicy(policyId) {
        gameState.togglePolicy(policyId);
      },
      signTreaty() {
        return gameState.signTreaty();
      },
      restart() {
        gameState.restart();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTcxeW1XeC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGFibGVTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9zY2VuYXJpby50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zdGF0ZS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBUYWJsZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVGFibGVTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU3RhdGUgfSBmcm9tICcuL3N0YXRlJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgU3Rha2Vob2xkZXJJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQ29udGludWUgd2l0aCBmYWxsYmFjayBmb250cyBpZiBmb250IGxvYWRpbmcgZmFpbHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBnYW1lU3RhdGUgPSBuZXcgR2FtZVN0YXRlKCk7XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICB2b2lkIHNvdW5kLnByZWxvYWQoKTtcblxuICBnYW1lU3RhdGUub24oJ3NmeCcsIChuYW1lKSA9PiB7XG4gICAgc291bmQucGxheVNmeChuYW1lKTtcbiAgfSk7XG5cbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcbiAgaWYgKHVpUm9vdCkge1xuICAgIG5ldyBIdWRDb250cm9sbGVyKHVpUm9vdCwgZ2FtZVN0YXRlLCBzb3VuZCk7XG4gIH1cblxuICBjb25zdCB0YWJsZVNjZW5lID0gbmV3IFRhYmxlU2NlbmUoKTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxMjBlMWUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICAgIH0sXG4gICAgc2NlbmU6IFt0YWJsZVNjZW5lXSxcbiAgfSk7XG5cbiAgcGhhc2VyR2FtZS5zY2VuZS5zdGFydCgnVGFibGVTY2VuZScsIHsgZ2FtZVN0YXRlIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZ2FtZVN0YXRlLnBhdXNlKCk7XG4gICAgICB9KTtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgZ2FtZVN0YXRlLnJlc3VtZSgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZ2FtZVN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBnYW1lU3RhdGUuc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChnYW1lU3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoZ2FtZVN0YXRlLmFjdGl2ZUV4cGxhbmF0aW9uICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRXNjYXBlJykpIHtcbiAgICAgIGdhbWVTdGF0ZS5kaXNtaXNzRXhwbGFuYXRpb24oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGdhbWVTdGF0ZS5nbG9zc2FyeU9wZW4gJiYgZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICBnYW1lU3RhdGUuc2V0R2xvc3NhcnlPcGVuKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGUua2V5ID09PSAnMScpIGdhbWVTdGF0ZS5zZWxlY3RDaGFpcignZmFybWVyJyk7XG4gICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgZ2FtZVN0YXRlLnNlbGVjdENoYWlyKCdzdGV3YXJkJyk7XG4gICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgZ2FtZVN0YXRlLnNlbGVjdENoYWlyKCduZWlnaGJvcicpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAndCcgfHwgZS5rZXkgPT09ICdUJykgZ2FtZVN0YXRlLnNlbGVjdENoYWlyKCd0YWJsZScpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnZycgfHwgZS5rZXkgPT09ICdHJykgZ2FtZVN0YXRlLnNldEdsb3NzYXJ5T3BlbighZ2FtZVN0YXRlLmdsb3NzYXJ5T3Blbik7XG4gIH0pO1xuXG4gIC8vIEhhcmR3YXJlIGdhbWVwYWQgcG9sbGluZyAoQSB0byBjb25maXJtL3N0YXJ0LCBMQi9SQiB0byBjeWNsZSBjaGFpcnMpXG4gIGxldCBsYXN0R2FtZXBhZFByZXNzID0gMDtcbiAgZnVuY3Rpb24gcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChwYWQgJiYgbm93IC0gbGFzdEdhbWVwYWRQcmVzcyA+IDI4MCkge1xuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICAgIGxhc3RHYW1lcGFkUHJlc3MgPSBub3c7XG4gICAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGlmIChnYW1lU3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgZ2FtZVN0YXRlLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKGdhbWVTdGF0ZS5hY3RpdmVFeHBsYW5hdGlvbikge1xuICAgICAgICAgIGdhbWVTdGF0ZS5kaXNtaXNzRXhwbGFuYXRpb24oKTtcbiAgICAgICAgfSBlbHNlIGlmIChnYW1lU3RhdGUudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgICAgICBnYW1lU3RhdGUuYWR2YW5jZVR1dG9yaWFsKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbNV0/LnByZXNzZWQgJiYgZ2FtZVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGxhc3RHYW1lcGFkUHJlc3MgPSBub3c7XG4gICAgICAgIGNvbnN0IG5leHQgPSBnYW1lU3RhdGUuZ2V0TmV4dFJlY29tbWVuZGVkQ2hhaXIoKTtcbiAgICAgICAgZ2FtZVN0YXRlLnNlbGVjdENoYWlyKG5leHQpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUocG9sbEdhbWVwYWQpO1xuICB9XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShwb2xsR2FtZXBhZCk7XG5cbiAgLy8gUmVnaXN0ZXIgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGdhbWVTdGF0ZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgZ2FtZVN0YXRlLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZVN0YXRlLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lU3RhdGUucmVzdW1lKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBnYW1lU3RhdGUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBzZWxlY3RDaGFpcihjaGFpcjogU3Rha2Vob2xkZXJJZCB8ICd0YWJsZScpIHtcbiAgICAgIGdhbWVTdGF0ZS5zZWxlY3RDaGFpcihjaGFpcik7XG4gICAgfSxcbiAgICBjb21wbGV0ZVR1dG9yaWFsKCkge1xuICAgICAgZ2FtZVN0YXRlLmNvbXBsZXRlVHV0b3JpYWwoKTtcbiAgICB9LFxuICAgIHNldEFsbG9jYXRpb24oaWQ6IFN0YWtlaG9sZGVySWQsIHZhbHVlOiBudW1iZXIpIHtcbiAgICAgIGdhbWVTdGF0ZS5zZXRBbGxvY2F0aW9uKGlkLCB2YWx1ZSk7XG4gICAgfSxcbiAgICB0b2dnbGVQb2xpY3kocG9saWN5SWQ6IHN0cmluZykge1xuICAgICAgZ2FtZVN0YXRlLnRvZ2dsZVBvbGljeShwb2xpY3lJZCk7XG4gICAgfSxcbiAgICBzaWduVHJlYXR5KCkge1xuICAgICAgcmV0dXJuIGdhbWVTdGF0ZS5zaWduVHJlYXR5KCk7XG4gICAgfSxcbiAgICByZXN0YXJ0KCkge1xuICAgICAgZ2FtZVN0YXRlLnJlc3RhcnQoKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NoYWlyX3N3aXRjaCdcbiAgfCAnc2xpZGVyX3RpY2snXG4gIHwgJ2xlZGdlcl91cGRhdGUnXG4gIHwgJ3BvcHVwJ1xuICB8ICd0cmVhdHlfc2lnbmVkJ1xuICB8ICd3YXJuaW5nJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZXZlcnlfY2hhaXJzX3RhYmxlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY29udGVtcGxhdGl2ZS5tcDMnLFxuICAgICAgY2hhaXJfc3dpdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGFpcl9zd2l0Y2gud2F2JyxcbiAgICAgIHNsaWRlcl90aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbGlkZXJfdGljay53YXYnLFxuICAgICAgbGVkZ2VyX3VwZGF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfbGVkZ2VyX3VwZGF0ZS53YXYnLFxuICAgICAgcG9wdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcHVwLndhdicsXG4gICAgICB0cmVhdHlfc2lnbmVkOiAnYXNzZXRzL2F1ZGlvL3NmeF90cmVhdHlfc2lnbmVkLndhdicsXG4gICAgICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuaW5nLndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KG5hbWU6IFNmeE5hbWUpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG1pbkdhcCA9IG5hbWUgPT09ICdzbGlkZXJfdGljaycgPyA3NSA6IDUwO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChuYW1lLCB7IG1pbkdhcE1zOiBtaW5HYXAsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTVEFLRUhPTERFUl9PUkRFUiwgU1RBS0VIT0xERVJTIH0gZnJvbSAnLi4vZGF0YS9zY2VuYXJpbyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTdGF0ZSB9IGZyb20gJy4uL3N0YXRlJztcbmltcG9ydCB0eXBlIHsgU3Rha2Vob2xkZXJJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIENoYWlyTm9kZSB7XG4gIGlkOiBTdGFrZWhvbGRlcklkO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGNoYWlyU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGF1cmFSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHBvcnRyYWl0UmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwb3J0cmFpdDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN0YXR1c0JhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdhdGVyRHJvcCB7XG4gIHQ6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgb2Zmc2V0OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFN0YXJNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRhYmxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGdhbWVTdGF0ZSE6IEdhbWVTdGF0ZTtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvcmJpdEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRocmVhZEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRhYmxlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0YWJsZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0YWJsZUdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2F0ZXJHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0YWJsZUJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0YWJsZUJhZGdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgY2hhaXJzOiBQYXJ0aWFsPFJlY29yZDxTdGFrZWhvbGRlcklkLCBDaGFpck5vZGU+PiA9IHt9O1xuICBwcml2YXRlIHdhdGVyRHJvcHM6IFdhdGVyRHJvcFtdID0gW107XG4gIHByaXZhdGUgc3Rhck1vdGVzOiBTdGFyTW90ZVtdID0gW107XG5cbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSB0YWJsZUNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgdGFibGVDZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIHRhYmxlRGlzcGxheVNpemUgPSAzMjA7XG4gIHByaXZhdGUgb25TdGF0ZUNoYW5nZWRCb3VuZD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RhYmxlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YTogeyBnYW1lU3RhdGU6IEdhbWVTdGF0ZSB9KTogdm9pZCB7XG4gICAgdGhpcy5nYW1lU3RhdGUgPSBkYXRhLmdhbWVTdGF0ZTtcbiAgICB0aGlzLmNoYWlycyA9IHt9O1xuICAgIHRoaXMud2F0ZXJEcm9wcyA9IFtdO1xuICAgIHRoaXMuc3Rhck1vdGVzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmVidWxhX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9nb2xkZW5fbmVidWxhX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJlYXR5X3RhYmxlJywgJ2Fzc2V0cy9zcHJpdGVzL3RyZWF0eV90YWJsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NoYWlyX3Rva2VuJywgJ2Fzc2V0cy9zcHJpdGVzL2NoYWlyX3Rva2VuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncG9ydHJhaXRfZmFybWVyJywgJ2Fzc2V0cy9zcHJpdGVzL3BvcnRyYWl0X2Zhcm1lci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BvcnRyYWl0X3N0ZXdhcmQnLCAnYXNzZXRzL3Nwcml0ZXMvcG9ydHJhaXRfc3Rld2FyZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BvcnRyYWl0X25laWdoYm9yJywgJ2Fzc2V0cy9zcHJpdGVzL3BvcnRyYWl0X25laWdoYm9yLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyAxLiBHb2xkZW4tbmVidWxhIGJhY2tkcm9wXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UodyAvIDIsIGggLyAyLCAnbmVidWxhX2JnJykuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBBbWJpZW50IHN0YXJkdXN0IG1vdGVzICYgc3VidGxlIHJvdGF0aW5nIGFzdHJvbGFiZSByaW5nc1xuICAgIHRoaXMuc3RhckdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLm9yYml0R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMudGhyZWFkR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJNb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcjogMSArIE1hdGgucmFuZG9tKCkgKiAyLjEsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAwLjUgKyBNYXRoLnJhbmRvbSgpICogMS4xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQ2VudHJhbCBEaXBsb21hY3kgVHJlYXR5IFRhYmxlIGNvbnRhaW5lclxuICAgIHRoaXMudGFibGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIodyAvIDIsIGggLyAyKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLnRhYmxlR2xvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50YWJsZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0cmVhdHlfdGFibGUnKTtcbiAgICB0aGlzLndhdGVyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGFibGVDb250YWluZXIuYWRkKFt0aGlzLnRhYmxlR2xvdywgdGhpcy50YWJsZVNwcml0ZSwgdGhpcy53YXRlckdyYXBoaWNzXSk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBoaXQgYXJlYSBvbiB0aGUgY2VudHJhbCB0YWJsZSBmb3IgVHJlYXR5IEJ1aWxkZXJcbiAgICB0aGlzLnRhYmxlU3ByaXRlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnRhYmxlU3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmdhbWVTdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuZ2FtZVN0YXRlLmlzQ2hhaXJVbmxvY2tlZCgndGFibGUnKSkge1xuICAgICAgICB0aGlzLmdhbWVTdGF0ZS5zZWxlY3RDaGFpcigndGFibGUnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IG5leHQgPSB0aGlzLmdhbWVTdGF0ZS5nZXROZXh0UmVjb21tZW5kZWRDaGFpcigpO1xuICAgICAgICBpZiAobmV4dCAhPT0gJ3RhYmxlJykge1xuICAgICAgICAgIHRoaXMuZ2FtZVN0YXRlLnNlbGVjdENoYWlyKG5leHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBDZW50ZXIgdGFibGUgc3RhdHVzIHBpbGxcbiAgICB0aGlzLnRhYmxlQmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOCk7XG4gICAgY29uc3QgYmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmFkZ2VCZy5maWxsU3R5bGUoMHgxNjExMjQsIDAuOSk7XG4gICAgYmFkZ2VCZy5saW5lU3R5bGUoMS41LCAweGY0Yjk1OCwgMC43NSk7XG4gICAgYmFkZ2VCZy5maWxsUm91bmRlZFJlY3QoLTc4LCAtMTYsIDE1NiwgMzIsIDE2KTtcbiAgICBiYWRnZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC03OCwgLTE2LCAxNTYsIDMyLCAxNik7XG4gICAgdGhpcy50YWJsZUJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVHJlYXR5IFRhYmxlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTA5ZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGFibGVCYWRnZS5hZGQoW2JhZGdlQmcsIHRoaXMudGFibGVCYWRnZVRleHRdKTtcblxuICAgIC8vIEluaXRpYWxpemUgYW5pbWF0ZWQgcml2ZXIgZHJvcHMgaW5zaWRlIHRoZSBtaW5pYXR1cmUgZGlvcmFtYVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjY7IGkrKykge1xuICAgICAgdGhpcy53YXRlckRyb3BzLnB1c2goe1xuICAgICAgICB0OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICBzcGVlZDogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjEsXG4gICAgICAgIG9mZnNldDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA0LiBUaHJlZSBzdGFrZWhvbGRlciBjaGFpcnMgYXJvdW5kIHRoZSBjaXJjdWxhciB0YWJsZVxuICAgIGZvciAoY29uc3QgaWQgb2YgU1RBS0VIT0xERVJfT1JERVIpIHtcbiAgICAgIHRoaXMuY3JlYXRlQ2hhaXJOb2RlKGlkKTtcbiAgICB9XG5cbiAgICAvLyBCaW5kIHJlc3BvbnNpdmUgbGF5b3V0ICYgc3RhdGUgdXBkYXRlc1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLm9uU3RhdGVDaGFuZ2VkQm91bmQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICAgIHRoaXMucmVmcmVzaFZpc3VhbFN0YXRlKCk7XG4gICAgfTtcbiAgICB0aGlzLmdhbWVTdGF0ZS5vbignY2hhbmdlJywgdGhpcy5vblN0YXRlQ2hhbmdlZEJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLm9uU3RhdGVDaGFuZ2VkQm91bmQpIHtcbiAgICAgICAgdGhpcy5nYW1lU3RhdGUub2ZmKCdjaGFuZ2UnLCB0aGlzLm9uU3RhdGVDaGFuZ2VkQm91bmQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh3LCBoKTtcbiAgICB0aGlzLnJlZnJlc2hWaXN1YWxTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDaGFpck5vZGUoaWQ6IFN0YWtlaG9sZGVySWQpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSBTVEFLRUhPTERFUlNbaWRdO1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2KTtcblxuICAgIGNvbnN0IGF1cmFSaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBjaGFpclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjaGFpcl90b2tlbicpO1xuICAgIC8vIFJvdGF0ZSBjaGFpciBzbyBiYWNrcmVzdCBmYWNlcyBvdXR3YXJkIGZyb20gdGhlIHRhYmxlIGNlbnRlclxuICAgIGNoYWlyU3ByaXRlLnNldFJvdGF0aW9uKGNmZy50YWJsZUFuZ2xlUmFkICsgTWF0aC5QSSAvIDIpO1xuXG4gICAgY29uc3QgcG9ydHJhaXRSaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBwb3J0cmFpdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGNmZy5wb3J0cmFpdEtleSk7XG5cbiAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgY2ZnLnNob3J0Um9sZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiZjRlNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHVzQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmUwOWUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW1xuICAgICAgYXVyYVJpbmcsXG4gICAgICBjaGFpclNwcml0ZSxcbiAgICAgIHBvcnRyYWl0UmluZyxcbiAgICAgIHBvcnRyYWl0LFxuICAgICAgbGFiZWxCZyxcbiAgICAgIGxhYmVsVGV4dCxcbiAgICAgIHN0YXR1c0JhZGdlLFxuICAgIF0pO1xuXG4gICAgY29uc3QgaGl0UmFkaXVzID0gNjQ7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLkNpcmNsZSgwLCAwLCBoaXRSYWRpdXMpLFxuICAgICAgUGhhc2VyLkdlb20uQ2lyY2xlLkNvbnRhaW5zXG4gICAgKTtcbiAgICBpZiAoY29udGFpbmVyLmlucHV0KSB7XG4gICAgICBjb250YWluZXIuaW5wdXQuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIH1cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmdhbWVTdGF0ZS5zZWxlY3RDaGFpcihpZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNoYWlyc1tpZF0gPSB7XG4gICAgICBpZCxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGNoYWlyU3ByaXRlLFxuICAgICAgYXVyYVJpbmcsXG4gICAgICBwb3J0cmFpdFJpbmcsXG4gICAgICBwb3J0cmFpdCxcbiAgICAgIGxhYmVsQmcsXG4gICAgICBsYWJlbFRleHQsXG4gICAgICBzdGF0dXNCYWRnZSxcbiAgICAgIGJhc2VYOiAwLFxuICAgICAgYmFzZVk6IDAsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlIHx8ICF0aGlzLnRhYmxlQ29udGFpbmVyKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHkgd2l0aG91dCBkaXN0b3J0aW9uXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdyA8IDc4MCAmJiBoID4gdztcbiAgICBjb25zdCBwYW5lbE9wZW4gPVxuICAgICAgdGhpcy5nYW1lU3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5nYW1lU3RhdGUuYWN0aXZlQ2hhaXIgIT09IG51bGw7XG5cbiAgICBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgdGhpcy50YWJsZUNlbnRlclggPSB3ICogMC41O1xuICAgICAgdGhpcy50YWJsZUNlbnRlclkgPSBwYW5lbE9wZW4gPyBoICogMC4yOCA6IGggKiAwLjQ1O1xuICAgICAgdGhpcy50YWJsZURpc3BsYXlTaXplID0gTWF0aC5taW4odyAqIDAuNTQsIGggKiAocGFuZWxPcGVuID8gMC4yNSA6IDAuMzQpKTtcbiAgICB9IGVsc2UgaWYgKHBhbmVsT3Blbikge1xuICAgICAgLy8gU2hpZnQgdGFibGUgZ3JhY2VmdWxseSBpbnRvIHRoZSBsZWZ0IG9wZW4gYXJlbmEgYmVzaWRlIHRoZSBkb2NrZWQgZHJhd2VyXG4gICAgICBjb25zdCBwYW5lbFdpZHRoID0gTWF0aC5taW4oNDQwLCB3ICogMC40Nik7XG4gICAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyODAsIHcgLSBwYW5lbFdpZHRoIC0gMjQpO1xuICAgICAgdGhpcy50YWJsZUNlbnRlclggPSBhdmFpbFcgKiAwLjUyO1xuICAgICAgdGhpcy50YWJsZUNlbnRlclkgPSBoICogMC41MTtcbiAgICAgIHRoaXMudGFibGVEaXNwbGF5U2l6ZSA9IE1hdGgubWluKGF2YWlsVyAqIDAuNTYsIGggKiAwLjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRhYmxlQ2VudGVyWCA9IHcgKiAwLjU7XG4gICAgICB0aGlzLnRhYmxlQ2VudGVyWSA9IGggKiAwLjQ2O1xuICAgICAgdGhpcy50YWJsZURpc3BsYXlTaXplID0gTWF0aC5taW4odyAqIDAuMzcsIGggKiAwLjUpO1xuICAgIH1cblxuICAgIHRoaXMudGFibGVEaXNwbGF5U2l6ZSA9IE1hdGgubWF4KDE0NSwgTWF0aC5taW4oMzUwLCB0aGlzLnRhYmxlRGlzcGxheVNpemUpKTtcbiAgICBjb25zdCB0YWJsZVNjYWxlID0gdGhpcy50YWJsZURpc3BsYXlTaXplIC8gNTEyO1xuXG4gICAgdGhpcy50YWJsZUNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnRhYmxlQ2VudGVyWCwgdGhpcy50YWJsZUNlbnRlclkpO1xuICAgIHRoaXMudGFibGVTcHJpdGUuc2V0U2NhbGUodGFibGVTY2FsZSk7XG5cbiAgICAvLyBQbGFjZSBjZW50ZXIgYmFkZ2UgY2xlYW5seSBhdCB0aGUgb3BlbiB0b3AgcmltIGJldHdlZW4gRmFybWVyIGFuZCBTdGV3YXJkIGNoYWlyc1xuICAgIGNvbnN0IGJhZGdlWSA9IHRoaXMudGFibGVDZW50ZXJZIC0gdGhpcy50YWJsZURpc3BsYXlTaXplICogMC41NjtcbiAgICBjb25zdCBiYWRnZVNjYWxlID0gTWF0aC5tYXgoMC43NiwgTWF0aC5taW4oMSwgdGhpcy50YWJsZURpc3BsYXlTaXplIC8gMjgwKSk7XG4gICAgdGhpcy50YWJsZUJhZGdlLnNldFBvc2l0aW9uKHRoaXMudGFibGVDZW50ZXJYLCBiYWRnZVkpLnNldFNjYWxlKGJhZGdlU2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gdGhlIDMgY2hhaXJzIHJhZGlhbGx5IGFyb3VuZCB0aGUgdGFibGVcbiAgICBjb25zdCBvcmJpdFIgPSB0aGlzLnRhYmxlRGlzcGxheVNpemUgKiAwLjcyO1xuICAgIGNvbnN0IGNoYWlyU2NhbGUgPSAodGhpcy50YWJsZURpc3BsYXlTaXplICogMC4yOSkgLyAyNTY7XG4gICAgY29uc3QgcG9ydHJhaXRTY2FsZSA9ICh0aGlzLnRhYmxlRGlzcGxheVNpemUgKiAwLjIxKSAvIDUxMjtcblxuICAgIGZvciAoY29uc3QgaWQgb2YgU1RBS0VIT0xERVJfT1JERVIpIHtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLmNoYWlyc1tpZF07XG4gICAgICBpZiAoIW5vZGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY2ZnID0gU1RBS0VIT0xERVJTW2lkXTtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy50YWJsZUNlbnRlclggKyBNYXRoLmNvcyhjZmcudGFibGVBbmdsZVJhZCkgKiBvcmJpdFI7XG4gICAgICBjb25zdCBjeSA9IHRoaXMudGFibGVDZW50ZXJZICsgTWF0aC5zaW4oY2ZnLnRhYmxlQW5nbGVSYWQpICogb3JiaXRSO1xuICAgICAgbm9kZS5iYXNlWCA9IGN4O1xuICAgICAgbm9kZS5iYXNlWSA9IGN5O1xuICAgICAgbm9kZS5jb250YWluZXIuc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgICAgIG5vZGUuY2hhaXJTcHJpdGUuc2V0U2NhbGUoY2hhaXJTY2FsZSk7XG5cbiAgICAgIC8vIFBvc2l0aW9uIG1pbmltYWxpc3QgcG9ydHJhaXQgc2xpZ2h0bHkgb3V0d2FyZCBmcm9tIGNoYWlyIHNlYXRcbiAgICAgIGNvbnN0IHBPZmYgPSB0aGlzLnRhYmxlRGlzcGxheVNpemUgKiAwLjAyO1xuICAgICAgbm9kZS5wb3J0cmFpdC5zZXRQb3NpdGlvbigwLCAtcE9mZikuc2V0U2NhbGUocG9ydHJhaXRTY2FsZSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsWSA9IHRoaXMudGFibGVEaXNwbGF5U2l6ZSAqIDAuMTc1O1xuICAgICAgbm9kZS5sYWJlbFRleHQuc2V0UG9zaXRpb24oMCwgbGFiZWxZKTtcbiAgICAgIG5vZGUubGFiZWxCZy5jbGVhcigpO1xuICAgICAgY29uc3QgcGFkVyA9IE1hdGgubWF4KDY2LCBub2RlLmxhYmVsVGV4dC53aWR0aCArIDE4KTtcbiAgICAgIG5vZGUubGFiZWxCZy5maWxsU3R5bGUoMHgxNjExMjQsIDAuOSk7XG4gICAgICBub2RlLmxhYmVsQmcubGluZVN0eWxlKDEuMiwgY2ZnLmNvbG9ySGV4LCAwLjg1KTtcbiAgICAgIG5vZGUubGFiZWxCZy5maWxsUm91bmRlZFJlY3QoLXBhZFcgLyAyLCBsYWJlbFkgLSAxMSwgcGFkVywgMjIsIDExKTtcbiAgICAgIG5vZGUubGFiZWxCZy5zdHJva2VSb3VuZGVkUmVjdCgtcGFkVyAvIDIsIGxhYmVsWSAtIDExLCBwYWRXLCAyMiwgMTEpO1xuXG4gICAgICBub2RlLnN0YXR1c0JhZGdlLnNldFBvc2l0aW9uKDAsIC10aGlzLnRhYmxlRGlzcGxheVNpemUgKiAwLjE3KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hWaXN1YWxTdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tlZFRhYmxlID0gdGhpcy5nYW1lU3RhdGUuaXNDaGFpclVubG9ja2VkKCd0YWJsZScpO1xuICAgIGlmICh0aGlzLmdhbWVTdGF0ZS50cmVhdHlTaWduZWQpIHtcbiAgICAgIHRoaXMudGFibGVCYWRnZVRleHQuc2V0VGV4dCgnQ29tcGFjdCBTaWduZWQgXHUyNjA1Jyk7XG4gICAgfSBlbHNlIGlmICh1bmxvY2tlZFRhYmxlKSB7XG4gICAgICB0aGlzLnRhYmxlQmFkZ2VUZXh0LnNldFRleHQoJ09wZW4gVHJlYXR5IFRhYmxlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLmdhbWVTdGF0ZS5jb21wbGV0ZWRDaGFpcnMuc2l6ZTtcbiAgICAgIHRoaXMudGFibGVCYWRnZVRleHQuc2V0VGV4dChgVmFsbGV5IE1hcCAoJHtkb25lfS8zIENoYWlycylgKTtcbiAgICB9XG5cbiAgICBjb25zdCByZWNvbW1lbmRlZCA9IHRoaXMuZ2FtZVN0YXRlLmdldE5leHRSZWNvbW1lbmRlZENoYWlyKCk7XG4gICAgZm9yIChjb25zdCBpZCBvZiBTVEFLRUhPTERFUl9PUkRFUikge1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuY2hhaXJzW2lkXTtcbiAgICAgIGlmICghbm9kZSkgY29udGludWU7XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5nYW1lU3RhdGUuY29tcGxldGVkQ2hhaXJzLmhhcyhpZCk7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuZ2FtZVN0YXRlLmlzQ2hhaXJVbmxvY2tlZChpZCk7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9IHRoaXMuZ2FtZVN0YXRlLmFjdGl2ZUNoYWlyID09PSBpZDtcblxuICAgICAgbm9kZS5jb250YWluZXIuc2V0QWxwaGEodW5sb2NrZWQgPyAxIDogMC41Mik7XG4gICAgICBpZiAoZG9uZSkge1xuICAgICAgICBub2RlLnN0YXR1c0JhZGdlLnNldFRleHQoJ1x1MjcxMyBIZWFyZCcpO1xuICAgICAgICBub2RlLnN0YXR1c0JhZGdlLnNldENvbG9yKCcjOGJlNmFlJyk7XG4gICAgICB9IGVsc2UgaWYgKGlzQWN0aXZlKSB7XG4gICAgICAgIG5vZGUuc3RhdHVzQmFkZ2Uuc2V0VGV4dCgnXHUyNUNGIFNlYXRlZCcpO1xuICAgICAgICBub2RlLnN0YXR1c0JhZGdlLnNldENvbG9yKCcjZmZlMDllJyk7XG4gICAgICB9IGVsc2UgaWYgKHJlY29tbWVuZGVkID09PSBpZCkge1xuICAgICAgICBub2RlLnN0YXR1c0JhZGdlLnNldFRleHQoJ1RhcCBDaGFpcicpO1xuICAgICAgICBub2RlLnN0YXR1c0JhZGdlLnNldENvbG9yKCcjZjRiOTU4Jyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBub2RlLnN0YXR1c0JhZGdlLnNldFRleHQoJ0xvY2tlZCcpO1xuICAgICAgICBub2RlLnN0YXR1c0JhZGdlLnNldENvbG9yKCcjYTc5YmIwJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIGlmICghdGhpcy5nYW1lU3RhdGUuaXNQYXVzZWQoKSkge1xuICAgICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIH1cblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBtZXRyaWNzID0gdGhpcy5nYW1lU3RhdGUuY29tcHV0ZU1ldHJpY3MoKTtcblxuICAgIC8vIDEuIFR3aW5rbGluZyBnb2xkZW4tbmVidWxhIHN0YXJkdXN0XG4gICAgdGhpcy5zdGFyR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFyTW90ZXMpIHtcbiAgICAgIGNvbnN0IHR3ID0gMC40NSArIDAuNTUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiBzLnNwZWVkICsgcy5waGFzZSk7XG4gICAgICB0aGlzLnN0YXJHcmFwaGljcy5maWxsU3R5bGUoMHhmZmUwOWUsIHMuYWxwaGEgKiB0dyk7XG4gICAgICB0aGlzLnN0YXJHcmFwaGljcy5maWxsQ2lyY2xlKHMueCAqIHcsIHMueSAqIGgsIHMucik7XG4gICAgfVxuXG4gICAgLy8gMi4gUm90YXRpbmcgZ29sZGVuIGFzdHJvbGFiZSByaW5ncyBhcm91bmQgdGhlIHRhYmxlXG4gICAgdGhpcy5vcmJpdEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgY29uc3Qgb3V0ZXJSID0gdGhpcy50YWJsZURpc3BsYXlTaXplICogMC43MjtcbiAgICB0aGlzLm9yYml0R3JhcGhpY3MubGluZVN0eWxlKDEuMiwgMHhmNGI5NTgsIDAuMjIpO1xuICAgIHRoaXMub3JiaXRHcmFwaGljcy5zdHJva2VDaXJjbGUodGhpcy50YWJsZUNlbnRlclgsIHRoaXMudGFibGVDZW50ZXJZLCBvdXRlclIpO1xuICAgIHRoaXMub3JiaXRHcmFwaGljcy5saW5lU3R5bGUoMSwgMHhmNGI5NTgsIDAuMTQpO1xuICAgIHRoaXMub3JiaXRHcmFwaGljcy5zdHJva2VDaXJjbGUoXG4gICAgICB0aGlzLnRhYmxlQ2VudGVyWCxcbiAgICAgIHRoaXMudGFibGVDZW50ZXJZLFxuICAgICAgdGhpcy50YWJsZURpc3BsYXlTaXplICogMC45MlxuICAgICk7XG5cbiAgICAvLyBTdWJ0bGUgb3JiaXRpbmcgZ29sZGVuIGJlYWNvbiBkb3RcbiAgICBjb25zdCBiZWFjb25BbmdsZSA9IHRoaXMuZWxhcHNlZCAqIDAuMjU7XG4gICAgdGhpcy5vcmJpdEdyYXBoaWNzLmZpbGxTdHlsZSgweGZmZTA5ZSwgMC42NSk7XG4gICAgdGhpcy5vcmJpdEdyYXBoaWNzLmZpbGxDaXJjbGUoXG4gICAgICB0aGlzLnRhYmxlQ2VudGVyWCArIE1hdGguY29zKGJlYWNvbkFuZ2xlKSAqIG91dGVyUixcbiAgICAgIHRoaXMudGFibGVDZW50ZXJZICsgTWF0aC5zaW4oYmVhY29uQW5nbGUpICogb3V0ZXJSLFxuICAgICAgMy4yXG4gICAgKTtcblxuICAgIC8vIDMuIEdsb3dpbmcgZW1wYXRoeSB0aHJlYWRzIGNvbm5lY3RpbmcgdmlzaXRlZCBjaGFpcnMgdG8gdGhlIGNlbnRlciB0YWJsZSAmIGVhY2ggb3RoZXJcbiAgICB0aGlzLnRocmVhZEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBpZCBvZiBTVEFLRUhPTERFUl9PUkRFUikge1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuY2hhaXJzW2lkXTtcbiAgICAgIGlmICghbm9kZSkgY29udGludWU7XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5nYW1lU3RhdGUuY29tcGxldGVkQ2hhaXJzLmhhcyhpZCk7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9IHRoaXMuZ2FtZVN0YXRlLmFjdGl2ZUNoYWlyID09PSBpZDtcbiAgICAgIGNvbnN0IGNmZyA9IFNUQUtFSE9MREVSU1tpZF07XG4gICAgICBpZiAoZG9uZSB8fCBpc0FjdGl2ZSkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNDUgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4wKTtcbiAgICAgICAgdGhpcy50aHJlYWRHcmFwaGljcy5saW5lU3R5bGUoaXNBY3RpdmUgPyAzLjIgOiAyLjIsIGNmZy5jb2xvckhleCwgcHVsc2UpO1xuICAgICAgICB0aGlzLnRocmVhZEdyYXBoaWNzLmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIHRoaXMudGFibGVDZW50ZXJYLFxuICAgICAgICAgIHRoaXMudGFibGVDZW50ZXJZLFxuICAgICAgICAgIG5vZGUuYmFzZVgsXG4gICAgICAgICAgbm9kZS5iYXNlWVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIElmIGFsbCAzIGNoYWlycyBhcmUgaGVhcmQsIGRyYXcgdGhlIGdvbGRlbiB1bml0eSB0cmlhbmdsZSFcbiAgICBpZiAodGhpcy5nYW1lU3RhdGUuY29tcGxldGVkQ2hhaXJzLnNpemUgPT09IDMpIHtcbiAgICAgIGNvbnN0IGYgPSB0aGlzLmNoYWlycy5mYXJtZXI7XG4gICAgICBjb25zdCBzID0gdGhpcy5jaGFpcnMuc3Rld2FyZDtcbiAgICAgIGNvbnN0IG4gPSB0aGlzLmNoYWlycy5uZWlnaGJvcjtcbiAgICAgIGlmIChmICYmIHMgJiYgbikge1xuICAgICAgICBjb25zdCB0cmlBbHBoYSA9IHRoaXMuZ2FtZVN0YXRlLnRyZWF0eVNpZ25lZFxuICAgICAgICAgID8gMC43NVxuICAgICAgICAgIDogMC4yNSArIDAuMTggKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjQpO1xuICAgICAgICB0aGlzLnRocmVhZEdyYXBoaWNzLmxpbmVTdHlsZSgyLCAweGY0Yjk1OCwgdHJpQWxwaGEpO1xuICAgICAgICB0aGlzLnRocmVhZEdyYXBoaWNzLnN0cm9rZVRyaWFuZ2xlKFxuICAgICAgICAgIGYuYmFzZVgsXG4gICAgICAgICAgZi5iYXNlWSxcbiAgICAgICAgICBzLmJhc2VYLFxuICAgICAgICAgIHMuYmFzZVksXG4gICAgICAgICAgbi5iYXNlWCxcbiAgICAgICAgICBuLmJhc2VZXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gVGFibGUgZ29sZGVuIGdsb3cgJiBhbmltYXRlZCB3YXRlciBmbG93IGluc2lkZSBtaW5pYXR1cmUgdmFsbGV5IGRpb3JhbWFcbiAgICB0aGlzLnRhYmxlR2xvdy5jbGVhcigpO1xuICAgIGNvbnN0IHRhYmxlUiA9IHRoaXMudGFibGVEaXNwbGF5U2l6ZSAqIDAuNTE7XG4gICAgY29uc3QgZ2xvd0FscGhhID1cbiAgICAgIDAuMTYgKyBtZXRyaWNzLmhhcm1vbnlSYXRpbyAqIDAuMjIgKyAwLjA2ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4yKTtcbiAgICB0aGlzLnRhYmxlR2xvdy5maWxsU3R5bGUoMHhmNGI5NTgsIGdsb3dBbHBoYSk7XG4gICAgdGhpcy50YWJsZUdsb3cuZmlsbENpcmNsZSgwLCAwLCB0YWJsZVIgKyAxMik7XG5cbiAgICAvLyBBbmltYXRlZCByaXZlciBkcm9wbGV0cyBmbG93aW5nIHRocm91Z2ggdGhlIGNlbnRyYWwgdmFsbGV5IGRpb3JhbWFcbiAgICB0aGlzLndhdGVyR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCBkaW9yYW1hUiA9IHRoaXMudGFibGVEaXNwbGF5U2l6ZSAqIDAuMjQ7XG4gICAgY29uc3QgYWN0aXZlQ291bnQgPSBNYXRoLm1heCg4LCBNYXRoLnJvdW5kKHRoaXMud2F0ZXJEcm9wcy5sZW5ndGggKiAoMC4zNSArIG1ldHJpY3MuaGFybW9ueVJhdGlvICogMC42NSkpKTtcbiAgICBjb25zdCB3YXRlckNvbG9yID0gbWV0cmljcy5oYXJtb255UmF0aW8gPj0gMC43NSA/IDB4NmNlMGZmIDogMHg1YWE4ZDY7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFjdGl2ZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGRyb3AgPSB0aGlzLndhdGVyRHJvcHNbaV07XG4gICAgICBkcm9wLnQgPSAoZHJvcC50ICsgZHQgKiBkcm9wLnNwZWVkKSAlIDE7XG4gICAgICAvLyBTLWN1cnZlIG1hdGNoaW5nIHRoZSB3aW5kaW5nIHJpdmVyIG9uIHRyZWF0eV90YWJsZS5wbmdcbiAgICAgIGNvbnN0IHkgPSAoZHJvcC50IC0gMC41KSAqIGRpb3JhbWFSICogMS43NTtcbiAgICAgIGNvbnN0IHggPSBNYXRoLnNpbihkcm9wLnQgKiBNYXRoLlBJICogMi4xIC0gMC41KSAqIGRpb3JhbWFSICogMC4zNCArIGRyb3Aub2Zmc2V0ICogMC4zNTtcbiAgICAgIGNvbnN0IGZhZGUgPSBNYXRoLnNpbihkcm9wLnQgKiBNYXRoLlBJKTtcbiAgICAgIHRoaXMud2F0ZXJHcmFwaGljcy5maWxsU3R5bGUod2F0ZXJDb2xvciwgZmFkZSAqIDAuOCk7XG4gICAgICB0aGlzLndhdGVyR3JhcGhpY3MuZmlsbENpcmNsZSh4LCB5LCBkcm9wLnNpemUgKiAodGhpcy50YWJsZURpc3BsYXlTaXplIC8gMzIwKSk7XG4gICAgfVxuXG4gICAgLy8gNS4gQW5pbWF0ZSBjaGFpciBhdXJhIHJpbmdzICYgZ2VudGxlIGhvdmVyIGZsb2F0XG4gICAgY29uc3QgcmVjb21tZW5kZWQgPSB0aGlzLmdhbWVTdGF0ZS5nZXROZXh0UmVjb21tZW5kZWRDaGFpcigpO1xuICAgIGZvciAoY29uc3QgaWQgb2YgU1RBS0VIT0xERVJfT1JERVIpIHtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLmNoYWlyc1tpZF07XG4gICAgICBpZiAoIW5vZGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY2ZnID0gU1RBS0VIT0xERVJTW2lkXTtcbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gdGhpcy5nYW1lU3RhdGUuYWN0aXZlQ2hhaXIgPT09IGlkO1xuICAgICAgY29uc3QgaXNSZWMgPSByZWNvbW1lbmRlZCA9PT0gaWQgJiYgdGhpcy5nYW1lU3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5nYW1lU3RhdGUuY29tcGxldGVkQ2hhaXJzLmhhcyhpZCk7XG5cbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMCArIGNmZy50YWJsZUFuZ2xlUmFkKSAqIDIuNTtcbiAgICAgIG5vZGUuY29udGFpbmVyLnNldFBvc2l0aW9uKG5vZGUuYmFzZVgsIG5vZGUuYmFzZVkgKyBib2IpO1xuXG4gICAgICBjb25zdCByaW5nUiA9IHRoaXMudGFibGVEaXNwbGF5U2l6ZSAqIDAuMTY7XG4gICAgICBub2RlLmF1cmFSaW5nLmNsZWFyKCk7XG4gICAgICBpZiAoaXNBY3RpdmUgfHwgaXNSZWMpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAxICsgMC4xICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC4yKTtcbiAgICAgICAgbm9kZS5hdXJhUmluZy5saW5lU3R5bGUoaXNBY3RpdmUgPyAzLjIgOiAyLjQsIGlzQWN0aXZlID8gMHhmZmUwOWUgOiBjZmcuY29sb3JIZXgsIDAuODUpO1xuICAgICAgICBub2RlLmF1cmFSaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCByaW5nUiAqIHB1bHNlKTtcbiAgICAgIH0gZWxzZSBpZiAoZG9uZSkge1xuICAgICAgICBub2RlLmF1cmFSaW5nLmxpbmVTdHlsZSgyLCAweDY1YzY4YSwgMC42NSk7XG4gICAgICAgIG5vZGUuYXVyYVJpbmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIHJpbmdSKTtcbiAgICAgIH1cblxuICAgICAgLy8gU29mdCBtZWRhbGxpb24gZnJhbWUgYmVoaW5kIHBvcnRyYWl0XG4gICAgICBub2RlLnBvcnRyYWl0UmluZy5jbGVhcigpO1xuICAgICAgY29uc3QgcHIgPSB0aGlzLnRhYmxlRGlzcGxheVNpemUgKiAwLjEwNTtcbiAgICAgIG5vZGUucG9ydHJhaXRSaW5nLmZpbGxTdHlsZSgweDFhMTMyYSwgMC44OCk7XG4gICAgICBub2RlLnBvcnRyYWl0UmluZy5maWxsQ2lyY2xlKDAsIC10aGlzLnRhYmxlRGlzcGxheVNpemUgKiAwLjAyLCBwcik7XG4gICAgICBub2RlLnBvcnRyYWl0UmluZy5saW5lU3R5bGUoMiwgY2ZnLmNvbG9ySGV4LCAwLjkyKTtcbiAgICAgIG5vZGUucG9ydHJhaXRSaW5nLnN0cm9rZUNpcmNsZSgwLCAtdGhpcy50YWJsZURpc3BsYXlTaXplICogMC4wMiwgcHIpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ29tcGFjdFBvbGljeSxcbiAgRXhwbGFuYXRpb25Ub3BpYyxcbiAgR2xvc3NhcnlFbnRyeSxcbiAgU3Rha2Vob2xkZXJDb25maWcsXG4gIFN0YWtlaG9sZGVySWQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJBU0VfV0FURVJfUE9PTCA9IDEwMDtcbmV4cG9ydCBjb25zdCBDSVZJQ19CVURHRVRfTUFYID0gMTAwO1xuZXhwb3J0IGNvbnN0IERJR05JVFlfR09BTF9QQ1QgPSA3NTtcbmV4cG9ydCBjb25zdCBUUlVTVF9HT0FMX1BDVCA9IDc1O1xuXG5leHBvcnQgY29uc3QgU1RBS0VIT0xERVJfT1JERVI6IFN0YWtlaG9sZGVySWRbXSA9IFsnZmFybWVyJywgJ3N0ZXdhcmQnLCAnbmVpZ2hib3InXTtcblxuZXhwb3J0IGNvbnN0IFNUQUtFSE9MREVSUzogUmVjb3JkPFN0YWtlaG9sZGVySWQsIFN0YWtlaG9sZGVyQ29uZmlnPiA9IHtcbiAgZmFybWVyOiB7XG4gICAgaWQ6ICdmYXJtZXInLFxuICAgIG5hbWU6ICdFbGVuYSBNb3JhbGVzJyxcbiAgICByb2xlOiAnTGVhZCBGYXJtZXInLFxuICAgIHNob3J0Um9sZTogJ0Zhcm1lcicsXG4gICAgY29sb3I6ICcjZTY4YTNlJyxcbiAgICBjb2xvckhleDogMHhlNjhhM2UsXG4gICAgcG9ydHJhaXRVcmw6ICdhc3NldHMvc3ByaXRlcy9wb3J0cmFpdF9mYXJtZXIucG5nJyxcbiAgICBwb3J0cmFpdEtleTogJ3BvcnRyYWl0X2Zhcm1lcicsXG4gICAgcXVvdGU6XG4gICAgICAnSWYgb3VyIG9yY2hhcmQgcm9vdHMgZHJ5IG91dCB0aGlzIG1vbnRoLCB0aHJlZSBmYW1pbHkgZmFybXMgbG9zZSB0aGVpciBoYXJ2ZXN0XHUyMDE0YW5kIHRoZSB0b3duIGxvc2VzIGl0cyBsb2NhbCBmb29kLicsXG4gICAgbWluV2F0ZXJOZWVkOiA0MCxcbiAgICBjb2xsYXBzZVRocmVzaG9sZDogMzAsXG4gICAgbGl2ZWxpaG9vZExhYmVsOiAnQ3JvcCAmIEZhbWlseSBMaXZlbGlob29kJyxcbiAgICBmZWFyU3VtbWFyeTogJ0xvc2luZyBhIHdob2xlIHllYXIgb2YgY3JvcHMgYW5kIGZhcm0gam9icyBkdXJpbmcgdGhlIGRyeSBoZWF0LicsXG4gICAgY2FyZVN1bW1hcnk6ICdGZWVkaW5nIGxvY2FsIGZhbWlsaWVzIHdoaWxlIGtlZXBpbmcgdGhlIHNvaWwgYWxpdmUgZm9yIG5leHQgc2Vhc29uLicsXG4gICAgdGFibGVBbmdsZVJhZDogLU1hdGguUEkgKiAwLjc4LFxuICAgIGRlY2lzaW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Zhcm1lcl9pcnJpZ2F0aW9uJyxcbiAgICAgICAgcHJvbXB0OiAnU3RlcCAxIFx1MjAxNCBNb3JuaW5nIFdhdGVyIExpbWl0czogWW91ciBjYW5hbHMgYXJlIGhhbGYtZW1wdHkuIEhvdyBkbyB5b3Ugd2F0ZXIgdG9kYXk/JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZHJpcF90cmlhZ2UnLFxuICAgICAgICAgICAgdGl0bGU6ICdEYXduIERyaXAgVHJpYWdlJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgICAnV2F0ZXIgcm9vdHMgYmVmb3JlIHN1bnJpc2Ugc28gbGVzcyB3YXRlciBldmFwb3JhdGVzIGluIHRoZSBtaWRkYXkgc3VuLicsXG4gICAgICAgICAgICBpbXBhY3RMYWJlbDogJysxNSBFbXBhdGh5IFx1MjAyMiBSZXZlYWxzIHdhdGVyLXNhdmluZyB0aW1pbmcnLFxuICAgICAgICAgICAgZW1wYXRoeUJvbnVzOiAxNSxcbiAgICAgICAgICAgIHRydXN0Qm9udXM6IDYsXG4gICAgICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAgICAgJ1NtYXJ0ISBEYXduIGRyaXAgaXJyaWdhdGlvbiBzYXZlcyB3YXRlciBmcm9tIGV2YXBvcmF0aW5nXHUyMDE0YSBrZXkgcGllY2UgZm9yIGEgdmFsbGV5LXdpZGUgc2NoZWR1bGUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbWlkZGF5X2Zsb29kJyxcbiAgICAgICAgICAgIHRpdGxlOiAnRnVsbCBNaWRkYXkgRmxvb2QnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAgICdPcGVuIHRoZSBtYWluIGdhdGVzIGF0IG5vb24gdG8gc29hayBldmVyeSBmaWVsZCBxdWlja2x5LCBldmVuIHRob3VnaCBoZWF0IHN0ZWFscyB3YXRlci4nLFxuICAgICAgICAgICAgaW1wYWN0TGFiZWw6ICcrMTAgRW1wYXRoeSBcdTIwMjIgU2hvd3Mgd2h5IHVyZ2VudCBmZWFyIGNhdXNlcyB3YXN0ZScsXG4gICAgICAgICAgICBlbXBhdGh5Qm9udXM6IDEwLFxuICAgICAgICAgICAgdHJ1c3RCb251czogMixcbiAgICAgICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICAgICAnV2hlbiBwZW9wbGUgZmVlbCBwYW5pY2tlZCBhYm91dCBsb3NpbmcgY3JvcHMsIHJ1c2hpbmcgZmVlbHMgc2FmZXJcdTIwMTRldmVuIHdoZW4gZXZhcG9yYXRpb24gd2FzdGVzIHByZWNpb3VzIHdhdGVyLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmFybWVyX25laWdoYm9ycycsXG4gICAgICAgIHByb21wdDpcbiAgICAgICAgICAnU3RlcCAyIFx1MjAxNCBOZWlnaGJvcmx5IENvb3BlcmF0aW9uOiBBIHN1ZGRlbiBoZWF0d2F2ZSBoaXRzIHlvdXIgc2VlZGxpbmdzLiBXaGF0IGRvIHlvdSBhc2s/JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnc2hhcmVfZm9yZWNhc3QnLFxuICAgICAgICAgICAgdGl0bGU6ICdTaGFyZSBDcm9wIFNjaGVkdWxlICYgQXNrIGZvciBIZWxwJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgICAnU2hvdyBuZWlnaGJvcnMgeW91ciBleGFjdCBwZWFrIHdlZWsgYW5kIHByb21pc2UgdG8gcmVsZWFzZSByaXZlciBmbG93IHJpZ2h0IGFmdGVyLicsXG4gICAgICAgICAgICBpbXBhY3RMYWJlbDogJysxNSBFbXBhdGh5IFx1MjAyMiArOCBUcnVzdCBcdTIwMjIgVW5sb2NrcyBSb3RhdGluZyBTY2hlZHVsZScsXG4gICAgICAgICAgICBlbXBhdGh5Qm9udXM6IDE1LFxuICAgICAgICAgICAgdHJ1c3RCb251czogOCxcbiAgICAgICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICAgICAnVHJhbnNwYXJlbmN5IGJ1aWxkcyB0cnVzdCEgTmVpZ2hib3JzIHNlZSB5b3Ugb25seSBuZWVkIHBlYWsgd2F0ZXIgZm9yIHR3byBjcml0aWNhbCB3ZWVrcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdxdWlldF9wdW1wJyxcbiAgICAgICAgICAgIHRpdGxlOiAnUHVtcCBFeHRyYSBRdWlldGx5JyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgICAnRHJhdyBleHRyYSB3YXRlciBiZWZvcmUgYW55b25lIG5vdGljZXMgdG8gcHJvdGVjdCB5b3VyIGZhbWlseSBmaXJzdC4nLFxuICAgICAgICAgICAgaW1wYWN0TGFiZWw6ICcrMTAgRW1wYXRoeSBcdTIwMjIgU2hvd3MgaG93IHNlY3JlY3kgaHVydHMgY29tbXVuaXR5IHRydXN0JyxcbiAgICAgICAgICAgIGVtcGF0aHlCb251czogMTAsXG4gICAgICAgICAgICB0cnVzdEJvbnVzOiAwLFxuICAgICAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgICAgICdZb3UgZmVsdCB0aGUgcHJlc3N1cmUgZXZlcnkgZmFybWVyIGZhY2VzXHUyMDE0YnV0IHNlY3JldCBwdW1waW5nIGxlYXZlcyBkb3duc3RyZWFtIHdlbGxzIGRyeSBhbmQgYnJlYWtzIHRydXN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB1bmxvY2tlZFBvbGljeUlkOiAncm90YXRpbmdfc2NoZWR1bGUnLFxuICAgIGluc2lnaHRUaXRsZTogJ0luc2lnaHQgVW5sb2NrZWQ6IFJvdGF0aW5nIElycmlnYXRpb24gU2NoZWR1bGUnLFxuICAgIGluc2lnaHRTdW1tYXJ5OlxuICAgICAgJ1dhdGVyaW5nIGNyb3BzIGF0IGRhd24gaW4gc3RhZ2dlcmVkIHNoaWZ0cyBjdXRzIGV2YXBvcmF0aW9uIGFuZCBzdHJldGNoZXMgdGhlIHZhbGxleSB3YXRlciBzdXBwbHkgYnkgKzEyIFdhdGVyIFVuaXRzIScsXG4gICAgc2lnbmVkUXVvdGU6XG4gICAgICAnT3VyIGNyb3BzIGFyZSBzYXZlZCwgYW5kIGtub3dpbmcgb3VyIG5laWdoYm9ycyBoYXZlIG91ciBiYWNrIG1ha2VzIGV2ZXJ5IGhhcnZlc3Qgc3Ryb25nZXIuJyxcbiAgfSxcbiAgc3Rld2FyZDoge1xuICAgIGlkOiAnc3Rld2FyZCcsXG4gICAgbmFtZTogJ01hcmN1cyBPa2Fmb3InLFxuICAgIHJvbGU6ICdSaXZlciBTdGV3YXJkJyxcbiAgICBzaG9ydFJvbGU6ICdTdGV3YXJkJyxcbiAgICBjb2xvcjogJyM0ZWE4ODInLFxuICAgIGNvbG9ySGV4OiAweDRlYTg4MixcbiAgICBwb3J0cmFpdFVybDogJ2Fzc2V0cy9zcHJpdGVzL3BvcnRyYWl0X3N0ZXdhcmQucG5nJyxcbiAgICBwb3J0cmFpdEtleTogJ3BvcnRyYWl0X3N0ZXdhcmQnLFxuICAgIHF1b3RlOlxuICAgICAgJ1RoZSBXaWxsb3cgTWFyc2ggaXMgbm90IGp1c3Qgc2NlbmVyeVx1MjAxNGl0IHNoZWx0ZXJzIHNwYXduaW5nIGZpc2ggYW5kIGFjdHMgbGlrZSBhIG5hdHVyYWwgc3BvbmdlIHRoYXQgY2xlYW5zIG91ciBkcmlua2luZyB3YXRlci4nLFxuICAgIG1pbldhdGVyTmVlZDogMzUsXG4gICAgY29sbGFwc2VUaHJlc2hvbGQ6IDI2LFxuICAgIGxpdmVsaWhvb2RMYWJlbDogJ01hcnNoICYgRmlzaCBFY29zeXN0ZW0nLFxuICAgIGZlYXJTdW1tYXJ5OiAnV2FybSBzaGFsbG93IHBvb2xzIGNvbGxhcHNpbmcgdGhlIHRyb3V0IHJ1biBhbmQgZHJ5aW5nIHVwIG5hdHVyYWwgcmVlZHMuJyxcbiAgICBjYXJlU3VtbWFyeTogJ0tlZXBpbmcgdGhlIHJpdmVyIGFsaXZlIHNvIHdpbGRsaWZlIGFuZCBjbGVhbiBncm91bmR3YXRlciBzdXJ2aXZlIHRvZ2V0aGVyLicsXG4gICAgdGFibGVBbmdsZVJhZDogLU1hdGguUEkgKiAwLjIyLFxuICAgIGRlY2lzaW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3N0ZXdhcmRfcG9vbHMnLFxuICAgICAgICBwcm9tcHQ6ICdTdGVwIDEgXHUyMDE0IFNocmlua2luZyBSaXZlcjogUml2ZXIgbGV2ZWxzIGRyb3AgZmFzdC4gV2hlcmUgZG8geW91IGZvY3VzIHlvdXIgY3Jldz8nLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzcGF3bmluZ19wb29scycsXG4gICAgICAgICAgICB0aXRsZTogJ1NoaWVsZCBEZWVwIFNwYXduaW5nIFBvb2xzJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgICAnU2hhZGUgdGhlIGRlZXBlc3QgYmVuZHMgc28geW91bmcgZmlzaCBzdXJ2aXZlIHVudGlsIGNvb2wgYXV0dW1uIHJhaW5zIHJldHVybi4nLFxuICAgICAgICAgICAgaW1wYWN0TGFiZWw6ICcrMTUgRW1wYXRoeSBcdTIwMjIgUHJvdGVjdHMgZWNvbG9naWNhbCB0aXBwaW5nIHBvaW50JyxcbiAgICAgICAgICAgIGVtcGF0aHlCb251czogMTUsXG4gICAgICAgICAgICB0cnVzdEJvbnVzOiA2LFxuICAgICAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgICAgICdQcm90ZWN0aW5nIHRoZSBkZWVwZXN0IHBvb2xzIGtlZXBzIHRoZSBlY29zeXN0ZW0gYWxpdmUgZXZlbiBkdXJpbmcgYSB0b3VnaCBkcm91Z2h0IHllYXIuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnc3ByZWFkX3RoaW4nLFxuICAgICAgICAgICAgdGl0bGU6ICdTcHJlYWQgV2F0ZXIgQWNyb3NzIEV2ZXJ5IENoYW5uZWwnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAgICdUcnkgdG8ga2VlcCBldmVyeSBzaWRlIGNyZWVrIHdldCwgZXZlbiBpZiBlYWNoIGNoYW5uZWwgYmVjb21lcyB2ZXJ5IHNoYWxsb3cuJyxcbiAgICAgICAgICAgIGltcGFjdExhYmVsOiAnKzEwIEVtcGF0aHkgXHUyMDIyIFNob3dzIGhvdyBlY29zeXN0ZW1zIGhhdmUgbWluaW11bSB0aHJlc2hvbGRzJyxcbiAgICAgICAgICAgIGVtcGF0aHlCb251czogMTAsXG4gICAgICAgICAgICB0cnVzdEJvbnVzOiAzLFxuICAgICAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgICAgICdUb28gc2hhbGxvdyBtZWFucyB0aGUgd2F0ZXIgd2FybXMgdXAgdG9vIGZhc3QuIEVjb3N5c3RlbXMgbmVlZCBhIG1pbmltdW0gc3RlYWR5IGRlcHRoIHRvIHN0YXkgaGVhbHRoeS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3N0ZXdhcmRfcmVlZHMnLFxuICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgJ1N0ZXAgMiBcdTIwMTQgQ29ubmVjdGluZyBOYXR1cmUgJiBQZW9wbGU6IEZhcm1lcnMgd29ycnkgbWFyc2ggd2F0ZXIgaXMgXCJ3YXN0ZWQuXCIgSG93IGRvIHlvdSByZXNwb25kPycsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2ZpbHRlcl9yZWVkcycsXG4gICAgICAgICAgICB0aXRsZTogJ0J1aWxkIGEgTWFyc2ggUmVjaGFyZ2UgQmFzaW4nLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgICAgICdSZXN0b3JlIG5hdHVyYWwgcmVlZCBiZWRzIHRoYXQgY2F0Y2ggcnVub2ZmLCBmaWx0ZXIgc2lsdCwgYW5kIHJlZmlsbCB2aWxsYWdlIHdlbGxzLicsXG4gICAgICAgICAgICBpbXBhY3RMYWJlbDogJysxNSBFbXBhdGh5IFx1MjAyMiArOCBUcnVzdCBcdTIwMjIgVW5sb2NrcyBSZWNoYXJnZSBCYXNpbicsXG4gICAgICAgICAgICBlbXBhdGh5Qm9udXM6IDE1LFxuICAgICAgICAgICAgdHJ1c3RCb251czogOCxcbiAgICAgICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICAgICAnRXZlcnlvbmUgd2lucyEgSGVhbHRoeSB3ZXRsYW5kcyBzbG93bHkgcmVsZWFzZSBjbGVhbiwgY29vbCB3YXRlciBiYWNrIGludG8gZG93bnN0cmVhbSB3ZWxscy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdmZW5jZV9tYXJzaCcsXG4gICAgICAgICAgICB0aXRsZTogJ0Nsb3NlIE9mZiB0aGUgTWFyc2ggUmVzZXJ2ZScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICAgJ1Bvc3Qgc3RyaWN0IGtlZXAtb3V0IHNpZ25zIGFuZCBkZW1hbmQgZml4ZWQgd2F0ZXIgd2l0aG91dCBleHBsYWluaW5nIHRoZSBzY2llbmNlLicsXG4gICAgICAgICAgICBpbXBhY3RMYWJlbDogJysxMCBFbXBhdGh5IFx1MjAyMiBTaG93cyB3aHkgaXNvbGF0aW9uIGNyZWF0ZXMgY29uZmxpY3QnLFxuICAgICAgICAgICAgZW1wYXRoeUJvbnVzOiAxMCxcbiAgICAgICAgICAgIHRydXN0Qm9udXM6IDEsXG4gICAgICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAgICAgJ1Byb3RlY3RpbmcgbmF0dXJlIG1hdHRlcnNcdTIwMTRhbmQgc2hhcmluZyBob3cgd2V0bGFuZHMgaGVscCBwZW9wbGUgdHVybnMgcml2YWxzIGludG8gYWxsaWVzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB1bmxvY2tlZFBvbGljeUlkOiAnbWFyc2hfcmVjaGFyZ2UnLFxuICAgIGluc2lnaHRUaXRsZTogJ0luc2lnaHQgVW5sb2NrZWQ6IE1hcnNobGFuZCBSZWNoYXJnZSBCYXNpbicsXG4gICAgaW5zaWdodFN1bW1hcnk6XG4gICAgICAnUmVzdG9yaW5nIG5hdHVyYWwgd2V0bGFuZCBzcG9uZ2VzIGNhcHR1cmVzIHJ1bm9mZiBhbmQgcmV0dXJucyArMTAgY2xlYW4gV2F0ZXIgVW5pdHMgdG8gdGhlIHZhbGxleSEnLFxuICAgIHNpZ25lZFF1b3RlOlxuICAgICAgJ1RoZSB0cm91dCBwb29scyBhcmUgY29vbCwgdGhlIHJlZWRzIGFyZSB0aHJpdmluZywgYW5kIHRoZSB3aG9sZSB2YWxsZXkgbm93IHNlZXMgdGhlIHJpdmVyIGFzIGEgc2hhcmVkIGhvbWUuJyxcbiAgfSxcbiAgbmVpZ2hib3I6IHtcbiAgICBpZDogJ25laWdoYm9yJyxcbiAgICBuYW1lOiAnUHJpeWEgRGVzaG11a2gnLFxuICAgIHJvbGU6ICdEb3duc3RyZWFtIE5laWdoYm9yJyxcbiAgICBzaG9ydFJvbGU6ICdWaWxsYWdlJyxcbiAgICBjb2xvcjogJyM1YjliZDUnLFxuICAgIGNvbG9ySGV4OiAweDViOWJkNSxcbiAgICBwb3J0cmFpdFVybDogJ2Fzc2V0cy9zcHJpdGVzL3BvcnRyYWl0X25laWdoYm9yLnBuZycsXG4gICAgcG9ydHJhaXRLZXk6ICdwb3J0cmFpdF9uZWlnaGJvcicsXG4gICAgcXVvdGU6XG4gICAgICAnRmFtaWxpZXMgZG93bnN0cmVhbSBuZWVkIGNsZWFuIHRhcHMgZm9yIGNvb2tpbmcgYW5kIHNjaG9vbFx1MjAxNHlldCBpZiB0aGUgZmFybXMgZmFpbCwgb3VyIHdob2xlIHZhbGxleSBodXJ0cyB0b2dldGhlci4nLFxuICAgIG1pbldhdGVyTmVlZDogMzUsXG4gICAgY29sbGFwc2VUaHJlc2hvbGQ6IDI2LFxuICAgIGxpdmVsaWhvb2RMYWJlbDogJ0hvdXNlaG9sZCBXZWxscyAmIFRydXN0JyxcbiAgICBmZWFyU3VtbWFyeTogJ1ZpbGxhZ2Ugd2VsbHMgcnVubmluZyBkcnkgZm9yIGVsZGVycywgc2Nob29scywgYW5kIHlvdW5nIGZhbWlsaWVzLicsXG4gICAgY2FyZVN1bW1hcnk6ICdQcm90ZWN0aW5nIGV2ZXJ5IGhvbWUgd2hpbGUgYnVpbGRpbmcgZmFpciBhZ3JlZW1lbnRzIG5laWdoYm9ycyBjYW4gY291bnQgb24uJyxcbiAgICB0YWJsZUFuZ2xlUmFkOiBNYXRoLlBJICogMC41LFxuICAgIGRlY2lzaW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ25laWdoYm9yX3dlbGxzJyxcbiAgICAgICAgcHJvbXB0OiAnU3RlcCAxIFx1MjAxNCBWaWxsYWdlIFdlbGwgUHJlc3N1cmU6IFRvd24gc3RvcmFnZSB0YW5rcyBhcmUgbG93LiBXaGF0IHJ1bGUgZG8geW91IHByb3Bvc2U/JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndGllcmVkX2NvbnNlcnZhdGlvbicsXG4gICAgICAgICAgICB0aXRsZTogJ1Byb3RlY3QgRHJpbmtpbmcgRmlyc3QsIFBhdXNlIExhd25zJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgICAnR3VhcmFudGVlIGZ1bGwgZHJpbmtpbmcgJiBjb29raW5nIHdhdGVyIGZvciBldmVyeSBob21lIHdoaWxlIHBhdXNpbmcgbGF3biBzcHJpbmtsZXJzLicsXG4gICAgICAgICAgICBpbXBhY3RMYWJlbDogJysxNSBFbXBhdGh5IFx1MjAyMiBQcm90ZWN0cyBiYXNpYyBodW1hbiBkaWduaXR5JyxcbiAgICAgICAgICAgIGVtcGF0aHlCb251czogMTUsXG4gICAgICAgICAgICB0cnVzdEJvbnVzOiA3LFxuICAgICAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgICAgICdGYWlyIGFuZCBwcmFjdGljYWwhIEV2ZXJ5b25lIGtlZXBzIHdoYXQgdGhleSBuZWVkIGZvciBoZWFsdGgsIGFuZCB0aGUgdmlsbGFnZSBzYXZlcyBzdXJwbHVzIHdhdGVyLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3N0cmljdF9zaHV0b2ZmJyxcbiAgICAgICAgICAgIHRpdGxlOiAnQ3V0IEV2ZXJ5IFRhcCBieSBIYWxmJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICAgICAnQXBwbHkgdGhlIGV4YWN0IHNhbWUgY3V0IHRvIGV2ZXJ5IGJ1aWxkaW5nLCBpbmNsdWRpbmcgdGhlIHNjaG9vbCBhbmQgY2xpbmljLicsXG4gICAgICAgICAgICBpbXBhY3RMYWJlbDogJysxMCBFbXBhdGh5IFx1MjAyMiBTaG93cyBlcXVhbCBjdXRzIGFyZSBub3QgYWx3YXlzIGZhaXInLFxuICAgICAgICAgICAgZW1wYXRoeUJvbnVzOiAxMCxcbiAgICAgICAgICAgIHRydXN0Qm9udXM6IDIsXG4gICAgICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAgICAgJ0VxdWFsIGN1dHMgc291bmQgc2ltcGxlLCBidXQgY2xpbmljcyBhbmQgZmFtaWxpZXMgd2l0aCBlbGRlcnMgbmVlZCBhIHNhZmUgbWluaW11bSBiYXNlbGluZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ25laWdoYm9yX3N1cnBsdXMnLFxuICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgJ1N0ZXAgMiBcdTIwMTQgU3VycGx1cyBTaGFyaW5nIE9mZmVyOiBZb3VyIHZpbGxhZ2Ugc2F2ZWQgZXh0cmEgdGFuayB3YXRlci4gRWxlbmFcdTIwMTlzIGNyb3BzIG5lZWQgZW1lcmdlbmN5IHdhdGVyIHRvZGF5LicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3N1cnBsdXNfY29tcGFjdCcsXG4gICAgICAgICAgICB0aXRsZTogJ1NoYXJlIFN1cnBsdXMgZm9yIEZ1dHVyZSBDb29wZXJhdGlvbicsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICAgJ0xlbmQgc2F2ZWQgdmlsbGFnZSB3YXRlciBub3cgaW4gZXhjaGFuZ2UgZm9yIGd1YXJhbnRlZWQgb2ZmLXBlYWsgcml2ZXIgZmxvdyAmIGEgc2hhcmVkIGRyb3VnaHQgZnVuZC4nLFxuICAgICAgICAgICAgaW1wYWN0TGFiZWw6ICcrMTUgRW1wYXRoeSBcdTIwMjIgKzEwIFRydXN0IFx1MjAyMiBVbmxvY2tzIFN1cnBsdXMgQ29tcGFjdCcsXG4gICAgICAgICAgICBlbXBhdGh5Qm9udXM6IDE1LFxuICAgICAgICAgICAgdHJ1c3RCb251czogMTAsXG4gICAgICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAgICAgJ1RoYXQgaXMgV2luLVdpbiBkaXBsb21hY3khIEhlbHBpbmcgYSBuZWlnaGJvciBpbiBjcmlzaXMgY3JlYXRlcyBsYXN0aW5nIHNlY3VyaXR5IGZvciB0aGUgd2hvbGUgdmFsbGV5LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2hvbGRfc3VycGx1cycsXG4gICAgICAgICAgICB0aXRsZTogJ0xvY2sgVGFua3MgZm9yIFZpbGxhZ2UgT25seScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAgICAgJ0tlZXAgZXZlcnkgZXh0cmEgZHJvcCBpbnNpZGUgdG93biBsaW1pdHMganVzdCBpbiBjYXNlIHRoZSBkcm91Z2h0IGxhc3RzIGxvbmdlci4nLFxuICAgICAgICAgICAgaW1wYWN0TGFiZWw6ICcrMTAgRW1wYXRoeSBcdTIwMjIgU2hvd3MgaG93IGZlYXIgYmxvY2tzIGNvb3BlcmF0aW9uJyxcbiAgICAgICAgICAgIGVtcGF0aHlCb251czogMTAsXG4gICAgICAgICAgICB0cnVzdEJvbnVzOiAxLFxuICAgICAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgICAgICdQcm90ZWN0aW5nIHlvdXIgdmlsbGFnZSBpcyB1bmRlcnN0YW5kYWJsZVx1MjAxNHlldCB3aGVuIG5laWdoYm9ycyBoZWxwIGVhY2ggb3RoZXIsIGV2ZXJ5b25lXHUyMDE5cyBzYWZldHkgbmV0IGdyb3dzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB1bmxvY2tlZFBvbGljeUlkOiAnc3VycGx1c19jb21wYWN0JyxcbiAgICBpbnNpZ2h0VGl0bGU6ICdJbnNpZ2h0IFVubG9ja2VkOiBTdXJwbHVzLVNoYXJpbmcgQ29tcGFjdCcsXG4gICAgaW5zaWdodFN1bW1hcnk6XG4gICAgICAnTmVpZ2hib3JzIHNoYXJlIHN1cnBsdXMgc3RvcmVkIHdhdGVyIGR1cmluZyBwZWFrIGZhcm0gd2Vla3MgaW4gZXhjaGFuZ2UgZm9yIGZ1dHVyZSBjb29wZXJhdGlvbiAoKzEwIFdVICYgKzEyIFRydXN0KSEnLFxuICAgIHNpZ25lZFF1b3RlOlxuICAgICAgJ0V2ZXJ5IGZhbWlseSB0YXAgaXMgc2FmZSwgYW5kIG91ciBjaGlsZHJlbiBqdXN0IHdhdGNoZWQgbmVpZ2hib3JzIHNvbHZlIGEgaGFyZCBwcm9ibGVtIHdpdGgga2luZG5lc3MuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDT01QQUNUX1BPTElDSUVTOiBDb21wYWN0UG9saWN5W10gPSBbXG4gIHtcbiAgICBpZDogJ3JvdGF0aW5nX3NjaGVkdWxlJyxcbiAgICB0aXRsZTogJ1JvdGF0aW5nIElycmlnYXRpb24gU2NoZWR1bGUnLFxuICAgIHNvdXJjZUNoYWlyOiAnZmFybWVyJyxcbiAgICBjaXZpY0Nvc3Q6IDMwLFxuICAgIHdhdGVyQm9udXM6IDEyLFxuICAgIHRydXN0Qm9udXM6IDQsXG4gICAgZGlnbml0eUJvbnVzOiB7IGZhcm1lcjogNiB9LFxuICAgIHBsYWluU3VtbWFyeTogJ0Zhcm1zIHdhdGVyIGF0IGRhd24gaW4gdGltZWQgc2hpZnRzIHNvIGhlYXQgZG9lcyBub3Qgc3RlYWwgd2F0ZXIuJyxcbiAgICByZWFsV29ybGROb3RlOiAnUmVhbCBpcnJpZ2F0aW9uIGRpc3RyaWN0cyB1c2UgdGltZWQgc2NoZWR1bGVzIHRvIHNhdmUgMTVcdTIwMTMyNSUgb2Ygd2F0ZXIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFyc2hfcmVjaGFyZ2UnLFxuICAgIHRpdGxlOiAnTWFyc2hsYW5kIFJlY2hhcmdlIEJhc2luJyxcbiAgICBzb3VyY2VDaGFpcjogJ3N0ZXdhcmQnLFxuICAgIGNpdmljQ29zdDogMzAsXG4gICAgd2F0ZXJCb251czogMTAsXG4gICAgdHJ1c3RCb251czogNSxcbiAgICBkaWduaXR5Qm9udXM6IHsgc3Rld2FyZDogNywgbmVpZ2hib3I6IDQgfSxcbiAgICBwbGFpblN1bW1hcnk6ICdSZXN0b3JlZCByZWVkcyBmaWx0ZXIgcnVub2ZmIGFuZCByZWZpbGwgdW5kZXJncm91bmQgd2VsbHMgbmF0dXJhbGx5LicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ0NpdGllcyBhcm91bmQgdGhlIHdvcmxkIHVzZSB3ZXRsYW5kcyBhcyBsaXZpbmcgd2F0ZXIgZmlsdGVycyBhbmQgZmxvb2QgYnVmZmVycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXJwbHVzX2NvbXBhY3QnLFxuICAgIHRpdGxlOiAnU3VycGx1cy1TaGFyaW5nIENvbXBhY3QnLFxuICAgIHNvdXJjZUNoYWlyOiAnbmVpZ2hib3InLFxuICAgIGNpdmljQ29zdDogMzUsXG4gICAgd2F0ZXJCb251czogMTAsXG4gICAgdHJ1c3RCb251czogMTIsXG4gICAgZGlnbml0eUJvbnVzOiB7IGZhcm1lcjogNSwgbmVpZ2hib3I6IDYgfSxcbiAgICBwbGFpblN1bW1hcnk6ICdOZWlnaGJvcnMgbGVuZCBzdXJwbHVzIHdhdGVyIGluIGVtZXJnZW5jaWVzIGZvciBmdXR1cmUgc2hhcmVkIHN1cHBvcnQuJyxcbiAgICByZWFsV29ybGROb3RlOiAnTXV0dWFsLWFpZCB3YXRlciBjb21wYWN0cyBoZWxwIHJ1cmFsIGNvbW11bml0aWVzIHN1cnZpdmUgZHJvdWdodHMgdG9nZXRoZXIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3Blbl93YXRlcl9sZWRnZXInLFxuICAgIHRpdGxlOiAnT3BlbiBWYWxsZXkgV2F0ZXIgTGVkZ2VyJyxcbiAgICBzb3VyY2VDaGFpcjogJ3RhYmxlJyxcbiAgICBjaXZpY0Nvc3Q6IDI1LFxuICAgIHdhdGVyQm9udXM6IDYsXG4gICAgdHJ1c3RCb251czogMTAsXG4gICAgZGlnbml0eUJvbnVzOiB7IGZhcm1lcjogMywgc3Rld2FyZDogMywgbmVpZ2hib3I6IDMgfSxcbiAgICBwbGFpblN1bW1hcnk6ICdQdWJsaWMgcml2ZXIgZ2F1Z2VzIGxldCBldmVyeW9uZSBzZWUgcmVhbCB3YXRlciBsZXZlbHNcdTIwMTRubyBndWVzc2luZyBvciBzZWNyZWN5LicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1RyYW5zcGFyZW50IGNvbW11bml0eSBkYXRhIHJlZHVjZXMgcnVtb3JzIGFuZCBidWlsZHMgbGFzdGluZyBwdWJsaWMgdHJ1c3QuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFWFBMQU5BVElPTlM6IFJlY29yZDxzdHJpbmcsIEV4cGxhbmF0aW9uVG9waWM+ID0ge1xuICBwZXJzcGVjdGl2ZV9zaGlmdDoge1xuICAgIGlkOiAncGVyc3BlY3RpdmVfc2hpZnQnLFxuICAgIGJhZGdlOiAnTmV3IENvbmNlcHQgXHUyMDIyIEVtcGF0aHkgVG9vbCcsXG4gICAgdGl0bGU6ICdQZXJzcGVjdGl2ZS1TaGlmdGluZycsXG4gICAgYm9keTogJ1BlcnNwZWN0aXZlLXNoaWZ0aW5nIG1lYW5zIHN0ZXBwaW5nIGludG8gc29tZW9uZSBlbHNlXHUyMDE5cyBjaGFpciBiZWZvcmUganVkZ2luZyB0aGVpciBjaG9pY2VzLiBXaGVuIHdhdGVyIGlzIHNjYXJjZSwgZmFybWVycywgd2lsZGxpZmUgc3Rld2FyZHMsIGFuZCBmYW1pbGllcyBhbGwgZmVlbCByZWFsIGZlYXIgYW5kIGNhcmUgZGVlcGx5IGFib3V0IHdoYXQgdGhleSBwcm90ZWN0LicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdJbiByZWFsIHRvd24taGFsbCBtZWV0aW5ncywgbWVkaWF0b3JzIGFzayBncm91cHMgdG8gc3VtbWFyaXplIGVhY2ggb3RoZXJcdTIwMTlzIG5lZWRzIGJlZm9yZSB2b3Rpbmcgb24gYSBwbGFuLicsXG4gIH0sXG4gIHJlc291cmNlX2NvbnN0cmFpbnRzOiB7XG4gICAgaWQ6ICdyZXNvdXJjZV9jb25zdHJhaW50cycsXG4gICAgYmFkZ2U6ICdOZXcgU3lzdGVtIFx1MjAyMiBSZXNvdXJjZSBMZWRnZXInLFxuICAgIHRpdGxlOiAnUmVzb3VyY2UgQ29uc3RyYWludHMgJiBUcmFkZS1PZmZzJyxcbiAgICBib2R5OiAnQSBSZXNvdXJjZSBMZWRnZXIgdHJhY2tzIHdoYXQgaXMgbGltaXRlZCAobGlrZSBXYXRlciBVbml0cykgYW5kIHdoYXQgaXMgYXQgc3Rha2UuIEV2ZXJ5IGNob2ljZSBoYXMgYSB0cmFkZS1vZmZcdTIwMTRzb2x2aW5nIG9uZSBwcm9ibGVtIHF1aWNrbHkgY2FuIGFjY2lkZW50YWxseSBjcmVhdGUgcHJlc3N1cmUgc29tZXdoZXJlIGVsc2UuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ0ZhbWlsaWVzIGFuZCBjaXR5IGNvdW5jaWxzIHVzZSBsZWRnZXJzIGFuZCBidWRnZXRzIHRvIGJhbGFuY2UgbmVlZHMgd2hlbiB0aGVyZSBpcyBub3QgZW5vdWdoIG9mIGEgcmVzb3VyY2UgZm9yIGV2ZXJ5dGhpbmcgYXQgb25jZS4nLFxuICB9LFxuICB6ZXJvX3N1bV92c193aW5fd2luOiB7XG4gICAgaWQ6ICd6ZXJvX3N1bV92c193aW5fd2luJyxcbiAgICBiYWRnZTogJ05ldyBDb25jZXB0IFx1MjAyMiBEaXBsb21hY3knLFxuICAgIHRpdGxlOiAnWmVyby1TdW0gdnMuIFdpbi1XaW4gRGVzaWduJyxcbiAgICBib2R5OiAnUmlnaHQgbm93IFN1bmNyZXN0IFZhbGxleSBoYXMgMTAwIFdhdGVyIFVuaXRzLCBidXQgdGhlIHRocmVlIGNoYWlycyBuZWVkIDExMCBXYXRlciBVbml0cyBjb21iaW5lZCEgSW4gYSBaZXJvLVN1bSBzcGxpdCwgb25lIHBlcnNvbiBjYW4gb25seSBnYWluIGlmIHNvbWVvbmUgZWxzZSBsb3Nlcy4gSW4gYSBXaW4tV2luIERlc2lnbiwgd2UgY2hhbmdlIHRoZSBzeXN0ZW0gdXNpbmcgc21hcnQgY29vcGVyYXRpb24gc28gZXZlcnlvbmVcdTIwMTlzIGRpZ25pdHkgaXMgcHJvdGVjdGVkLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdJbnN0ZWFkIG9mIGZpZ2h0aW5nIG92ZXIgb25lIHNtYWxsIHBpZSwgY29tbXVuaXRpZXMgdXNlIGNvbnNlcnZhdGlvbiBzY2hlZHVsZXMsIHdldGxhbmQgc3RvcmFnZSwgYW5kIHN1cnBsdXMgc2hhcmluZyB0byBtYWtlIHRoZSBwaWUgZ28gZnVydGhlci4nLFxuICB9LFxuICBjb29wZXJhdGl2ZV9jb21wYWN0OiB7XG4gICAgaWQ6ICdjb29wZXJhdGl2ZV9jb21wYWN0JyxcbiAgICBiYWRnZTogJ05ldyBUb29sIFx1MjAyMiBDb29wZXJhdGl2ZSBDb21wYWN0JyxcbiAgICB0aXRsZTogJ0J1aWxkaW5nIGEgQ29vcGVyYXRpdmUgQ29tcGFjdCcsXG4gICAgYm9keTogJ0EgQ29vcGVyYXRpdmUgQ29tcGFjdCBpcyBhIHdyaXR0ZW4gcHJvbWlzZSBiZXR3ZWVuIG5laWdoYm9ycy4gRWFjaCBwb2xpY3kgdXNlcyBDaXZpYyBFZmZvcnQgKHRpbWUsIHRlYW13b3JrLCBhbmQgcGxhbm5pbmcpIHRvIHVubG9jayBleHRyYSBlZmZlY3RpdmUgd2F0ZXIgYW5kIHJhaXNlIENvbW11bml0eSBUcnVzdC4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUml2ZXIgYmFzaW4gY29tcGFjdHMgYXJlIHJlYWwgYWdyZWVtZW50cyBzaWduZWQgYnkgdG93bnMsIGZhcm1zLCBhbmQgY29uc2VydmF0aW9uIGdyb3VwcyB0byBzaGFyZSByaXZlcnMgZmFpcmx5IGR1cmluZyBkcm91Z2h0cy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnU3Rha2Vob2xkZXInLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQW55IHBlcnNvbiBvciBncm91cCBhZmZlY3RlZCBieSBhIGRlY2lzaW9uXHUyMDE0c3VjaCBhcyBmYXJtZXJzLCB3aWxkbGlmZSBwcm90ZWN0b3JzLCBhbmQgZG93bnN0cmVhbSBmYW1pbGllcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1BlcnNwZWN0aXZlLVNoaWZ0aW5nJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1N0ZXBwaW5nIGludG8gYW5vdGhlciBwZXJzb25cdTIwMTlzIHNob2VzIHRvIHVuZGVyc3RhbmQgdGhlaXIgZmVhcnMsIHJlc3BvbnNpYmlsaXRpZXMsIGFuZCBsaW1pdHMgYmVmb3JlIGRlc2lnbmluZyBhIHNvbHV0aW9uLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnV2F0ZXIgQWxsb2NhdGlvbicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdEZWNpZGluZyBob3cgbWFueSBXYXRlciBVbml0cyAoV1UpIGdvIHRvIGVhY2ggZ3JvdXAgZnJvbSBhIHNoYXJlZCByaXZlciBvciByZXNlcnZvaXIuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdSZXNvdXJjZSBMZWRnZXInLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBjbGVhciBzY29yZWNhcmQgc2hvd2luZyBhdmFpbGFibGUgc3VwcGxpZXMsIG1pbmltdW0gbmVlZHMsIGFuZCBob3cgaGVhbHRoeSBlYWNoIHBhcnQgb2YgdGhlIGNvbW11bml0eSBpcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1plcm8tU3VtJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0Egc2l0dWF0aW9uIHdoZXJlIGV2ZXJ5IGdhaW4gZm9yIG9uZSBzaWRlIGVxdWFscyBhIGxvc3MgZm9yIGFub3RoZXJcdTIwMTRsaWtlIHNwbGl0dGluZyBhIGZpeGVkIHBpZSB3aXRoIG5vdGhpbmcgYWRkZWQuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdXaW4tV2luIEluc3RpdHV0aW9uYWwgRGVzaWduJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0NoYW5naW5nIHRoZSBydWxlcywgdGltaW5nLCBvciBzaGFyZWQgdG9vbHMgKGxpa2UgZGF3biB3YXRlcmluZyBvciB3ZXRsYW5kIGJhc2lucykgc28gZXZlcnkgc2lkZSBtZWV0cyBpdHMgbmVlZHMgd2l0aCBkaWduaXR5LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRGlnbml0eSBUaHJlc2hvbGQnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIG1pbmltdW0gbGV2ZWwgb2YgaGVhbHRoIGFuZCBzZWN1cml0eSAoNzUlIGhlcmUpIG5lZWRlZCBzbyBubyBmYW1pbHksIGZhcm0sIG9yIGVjb3N5c3RlbSBjb2xsYXBzZXMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDb29wZXJhdGl2ZSBDb21wYWN0JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0Egc2hhcmVkIGNvbW11bml0eSBhZ3JlZW1lbnQgd2hlcmUgbmVpZ2hib3JzIGhlbHAgZWFjaCBvdGhlciB0b2RheSBpbiBleGNoYW5nZSBmb3IgZmFpciBzdXBwb3J0IGluIHRoZSBmdXR1cmUuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUyA9IFtcbiAge1xuICAgIHN0ZXA6IDAsXG4gICAgdGFnOiAnSW50ZXJhY3RpdmUgVHV0b3JpYWwgXHUyMDIyIDEgb2YgNCcsXG4gICAgdGV4dDogJ1dlbGNvbWUgdG8gU3VuY3Jlc3QgVmFsbGV5ISBBIHN1bW1lciBkcm91Z2h0IGxlZnQgb25seSAxMDAgV2F0ZXIgVW5pdHMgZm9yIHRocmVlIGdyb3VwcyB3aG8gbmVlZCAxMTAgY29tYmluZWQuIFlvdXIgcm9sZTogc3RlcCBpbnRvIGV2ZXJ5IGNoYWlyIHRvIGZpbmQgYSBXaW4tV2luIHBsYW4uJyxcbiAgICBjdGE6ICdOZXh0OiBNZWV0IHRoZSBDaGFpcnMnLFxuICB9LFxuICB7XG4gICAgc3RlcDogMSxcbiAgICB0YWc6ICdJbnRlcmFjdGl2ZSBUdXRvcmlhbCBcdTIwMjIgMiBvZiA0JyxcbiAgICB0ZXh0OiAnTG9vayBhdCB0aGUgZ2xvd2luZyBnb2xkZW4gRGlwbG9tYWN5IFRhYmxlLiBUaHJlZSBjaGFpcnMgc2l0IGFyb3VuZCB0aGUgdmFsbGV5IG1hcDogTGVhZCBGYXJtZXIsIFJpdmVyIFN0ZXdhcmQsIGFuZCBEb3duc3RyZWFtIE5laWdoYm9yLiBUYXAgQ2hhaXIgMSAoRWxlbmEsIExlYWQgRmFybWVyKSBvciBwcmVzcyBcIlN0ZXAgSW50byBDaGFpciAxXCIgYmVsb3chJyxcbiAgICBjdGE6ICdTdGVwIEludG8gQ2hhaXIgMScsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAyLFxuICAgIHRhZzogJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MjAyMiAzIG9mIDQnLFxuICAgIHRleHQ6ICdJbnNpZGUgZWFjaCBjaGFpciwgcmVhZCB0aGUgUmVzb3VyY2UgTGVkZ2VyIHRvIHNlZSB0aGVpciBtaW5pbXVtIFdhdGVyIFVuaXRzIGFuZCB3aGF0IGlzIGF0IHN0YWtlLiBNYWtlIGJvdGggZGVjaXNpb25zIHRvIHVuY292ZXIgYSBXaW4tV2luIGluc2lnaHQhJyxcbiAgICBjdGE6ICdHb3QgSXQnLFxuICB9LFxuICB7XG4gICAgc3RlcDogMyxcbiAgICB0YWc6ICdJbnRlcmFjdGl2ZSBUdXRvcmlhbCBcdTIwMjIgNCBvZiA0JyxcbiAgICB0ZXh0OiAnT25jZSB5b3UgZXhwZXJpZW5jZSBhbGwgMyBjaGFpcnMsIHRoZSBjZW50ZXIgVHJlYXR5IFRhYmxlIHVubG9ja3MhIENvbWJpbmUgeW91ciBpbnNpZ2h0cyBhbmQgYmFsYW5jZSB0aGUgV2F0ZXIgQWxsb2NhdGlvbiBzbGlkZXJzIHNvIGV2ZXJ5IHN0YWtlaG9sZGVyIHJlYWNoZXMgNzUlKyBEaWduaXR5LicsXG4gICAgY3RhOiAnQmVnaW4gRXhwbG9yaW5nJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBCQVNFX1dBVEVSX1BPT0wsXG4gIENJVklDX0JVREdFVF9NQVgsXG4gIENPTVBBQ1RfUE9MSUNJRVMsXG4gIERJR05JVFlfR09BTF9QQ1QsXG4gIEVYUExBTkFUSU9OUyxcbiAgU1RBS0VIT0xERVJfT1JERVIsXG4gIFNUQUtFSE9MREVSUyxcbiAgVFJVU1RfR09BTF9QQ1QsXG59IGZyb20gJy4vZGF0YS9zY2VuYXJpbyc7XG5pbXBvcnQgdHlwZSB7XG4gIEV4cGxhbmF0aW9uVG9waWMsXG4gIEdhbWVQaGFzZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFN0YWtlaG9sZGVySWQsXG4gIFN0YWtlaG9sZGVyTWV0cmljcyxcbiAgVmFsbGV5TWV0cmljcyxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgYmVzdEVtcGF0aHlTY29yZTogbnVtYmVyO1xuICB0cmVhdGllc1NpZ25lZDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFN0YXRlRXZlbnRzIHtcbiAgY2hhbmdlOiAoc25hcHNob3Q6IEdhbWVTdGF0ZVNuYXBzaG90KSA9PiB2b2lkO1xuICBzZng6IChuYW1lOiAnY2hhaXJfc3dpdGNoJyB8ICdzbGlkZXJfdGljaycgfCAnbGVkZ2VyX3VwZGF0ZScgfCAncG9wdXAnIHwgJ3RyZWF0eV9zaWduZWQnIHwgJ3dhcm5pbmcnKSA9PiB2b2lkO1xuICBjaGFpckZvY3VzZWQ6IChjaGFpcjogU3Rha2Vob2xkZXJJZCB8ICd0YWJsZScgfCBudWxsKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVN0YXRlIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFN0YXRlRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgcGhhc2U6IEdhbWVQaGFzZSA9ICd0dXRvcmlhbCc7XG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwdWJsaWMgdHV0b3JpYWxBY3RpdmUgPSB0cnVlO1xuICBwdWJsaWMgYWN0aXZlQ2hhaXI6IFN0YWtlaG9sZGVySWQgfCAndGFibGUnIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBjb21wbGV0ZWRDaGFpcnMgPSBuZXcgU2V0PFN0YWtlaG9sZGVySWQ+KCk7XG4gIHB1YmxpYyBkZWNpc2lvbnNNYWRlOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge307XG4gIHB1YmxpYyBsYXN0RmVlZGJhY2tCeUNoYWlyOiBQYXJ0aWFsPFJlY29yZDxTdGFrZWhvbGRlcklkLCBzdHJpbmc+PiA9IHt9O1xuICBwdWJsaWMgdW5sb2NrZWRQb2xpY2llcyA9IG5ldyBTZXQ8c3RyaW5nPihbJ29wZW5fd2F0ZXJfbGVkZ2VyJ10pO1xuICBwdWJsaWMgYWN0aXZlUG9saWNpZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHVibGljIGFsbG9jYXRpb25zOiBSZWNvcmQ8U3Rha2Vob2xkZXJJZCwgbnVtYmVyPiA9IHtcbiAgICBmYXJtZXI6IDM2LFxuICAgIHN0ZXdhcmQ6IDMyLFxuICAgIG5laWdoYm9yOiAzMixcbiAgfTtcbiAgcHVibGljIGVtcGF0aHlTY29yZSA9IDA7XG4gIHB1YmxpYyBiYXNlVHJ1c3QgPSA1NDtcbiAgcHVibGljIHRyZWF0eVNpZ25lZCA9IGZhbHNlO1xuICBwdWJsaWMgdHJlYXR5VGFiOiAnbGVkZ2VyJyB8ICdjb21wYWN0JyA9ICdsZWRnZXInO1xuXG4gIHB1YmxpYyBzZWVuRXhwbGFuYXRpb25zID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHB1YmxpYyBhY3RpdmVFeHBsYW5hdGlvbjogRXhwbGFuYXRpb25Ub3BpYyB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gIHB1YmxpYyBiZXN0RW1wYXRoeVNjb3JlID0gMDtcbiAgcHVibGljIHRyZWF0aWVzU2lnbmVkQ291bnQgPSAwO1xuXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3M+KCdzdW5jcmVzdF9wcm9ncmVzc192MScsIHtcbiAgICAgIGJlc3RFbXBhdGh5U2NvcmU6IDAsXG4gICAgICB0cmVhdGllc1NpZ25lZDogMCxcbiAgICB9KTtcbiAgICB0aGlzLmJlc3RFbXBhdGh5U2NvcmUgPSBzYXZlZC5iZXN0RW1wYXRoeVNjb3JlID8/IDA7XG4gICAgdGhpcy50cmVhdGllc1NpZ25lZENvdW50ID0gc2F2ZWQudHJlYXRpZXNTaWduZWQgPz8gMDtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBoYXNlID0gJ3R1dG9yaWFsJztcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5hY3RpdmVDaGFpciA9IG51bGw7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2hhaXJfc3dpdGNoJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBoYXNlID0gJ3R1dG9yaWFsJztcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5hY3RpdmVDaGFpciA9IG51bGw7XG4gICAgdGhpcy5jb21wbGV0ZWRDaGFpcnMuY2xlYXIoKTtcbiAgICB0aGlzLmRlY2lzaW9uc01hZGUgPSB7fTtcbiAgICB0aGlzLmxhc3RGZWVkYmFja0J5Q2hhaXIgPSB7fTtcbiAgICB0aGlzLnVubG9ja2VkUG9saWNpZXMgPSBuZXcgU2V0PHN0cmluZz4oWydvcGVuX3dhdGVyX2xlZGdlciddKTtcbiAgICB0aGlzLmFjdGl2ZVBvbGljaWVzLmNsZWFyKCk7XG4gICAgdGhpcy5hbGxvY2F0aW9ucyA9IHsgZmFybWVyOiAzNiwgc3Rld2FyZDogMzIsIG5laWdoYm9yOiAzMiB9O1xuICAgIHRoaXMuZW1wYXRoeVNjb3JlID0gMDtcbiAgICB0aGlzLmJhc2VUcnVzdCA9IDU0O1xuICAgIHRoaXMudHJlYXR5U2lnbmVkID0gZmFsc2U7XG4gICAgdGhpcy50cmVhdHlUYWIgPSAnbGVkZ2VyJztcbiAgICB0aGlzLmFjdGl2ZUV4cGxhbmF0aW9uID0gbnVsbDtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NoYWlyX3N3aXRjaCcpO1xuICAgIHRoaXMuZW1pdCgnY2hhaXJGb2N1c2VkJywgbnVsbCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50dXRvcmlhbEFjdGl2ZSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAncG9wdXAnKTtcbiAgICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgIHRoaXMuc2VsZWN0Q2hhaXIoJ2Zhcm1lcicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3BvcHVwJyk7XG4gICAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gIH1cblxuICBwdWJsaWMgY29tcGxldGVUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIHRoaXMucGhhc2UgPSB0aGlzLmNvbXBsZXRlZENoYWlycy5zaXplID09PSAzID8gJ3RyZWF0eScgOiAncGVyc3BlY3RpdmUnO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdsZWRnZXJfdXBkYXRlJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVvcGVuVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3BvcHVwJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0TmV4dFJlY29tbWVuZGVkQ2hhaXIoKTogU3Rha2Vob2xkZXJJZCB8ICd0YWJsZScge1xuICAgIGZvciAoY29uc3QgaWQgb2YgU1RBS0VIT0xERVJfT1JERVIpIHtcbiAgICAgIGlmICghdGhpcy5jb21wbGV0ZWRDaGFpcnMuaGFzKGlkKSkgcmV0dXJuIGlkO1xuICAgIH1cbiAgICByZXR1cm4gJ3RhYmxlJztcbiAgfVxuXG4gIHB1YmxpYyBpc0NoYWlyVW5sb2NrZWQodGFyZ2V0OiBTdGFrZWhvbGRlcklkIHwgJ3RhYmxlJyk6IGJvb2xlYW4ge1xuICAgIGlmICh0YXJnZXQgPT09ICd0YWJsZScpIHtcbiAgICAgIHJldHVybiB0aGlzLmNvbXBsZXRlZENoYWlycy5zaXplID09PSBTVEFLRUhPTERFUl9PUkRFUi5sZW5ndGg7XG4gICAgfVxuICAgIGNvbnN0IGlkeCA9IFNUQUtFSE9MREVSX09SREVSLmluZGV4T2YodGFyZ2V0KTtcbiAgICBpZiAoaWR4IDw9IDApIHJldHVybiB0cnVlO1xuICAgIGNvbnN0IHByZXYgPSBTVEFLRUhPTERFUl9PUkRFUltpZHggLSAxXTtcbiAgICByZXR1cm4gdGhpcy5jb21wbGV0ZWRDaGFpcnMuaGFzKHByZXYpIHx8IHRoaXMuY29tcGxldGVkQ2hhaXJzLmhhcyh0YXJnZXQpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdENoYWlyKHRhcmdldDogU3Rha2Vob2xkZXJJZCB8ICd0YWJsZScgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGFyZ2V0ICE9PSBudWxsICYmICF0aGlzLmlzQ2hhaXJVbmxvY2tlZCh0YXJnZXQpKSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICd3YXJuaW5nJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hY3RpdmVDaGFpciA9IHRhcmdldDtcbiAgICBpZiAodGFyZ2V0ID09PSAnZmFybWVyJyAmJiB0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMudHV0b3JpYWxTdGVwIDwgMikge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIH1cblxuICAgIGlmICh0YXJnZXQgPT09ICd0YWJsZScpIHtcbiAgICAgIHRoaXMucGhhc2UgPSB0aGlzLnRyZWF0eVNpZ25lZCA/ICdzaWduZWQnIDogJ3RyZWF0eSc7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnRyaWdnZXJFeHBsYW5hdGlvbignemVyb19zdW1fdnNfd2luX3dpbicpO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0ICE9PSBudWxsKSB7XG4gICAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdwZXJzcGVjdGl2ZSc7XG4gICAgICB9XG4gICAgICB0aGlzLnRyaWdnZXJFeHBsYW5hdGlvbigncGVyc3BlY3RpdmVfc2hpZnQnKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjaGFpcl9zd2l0Y2gnKTtcbiAgICB0aGlzLmVtaXQoJ2NoYWlyRm9jdXNlZCcsIHRhcmdldCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgbWFrZURlY2lzaW9uKGNoYWlySWQ6IFN0YWtlaG9sZGVySWQsIGRlY2lzaW9uSWQ6IHN0cmluZywgY2hvaWNlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRlY2lzaW9uc01hZGVbZGVjaXNpb25JZF0pIHJldHVybjtcbiAgICBjb25zdCBjZmcgPSBTVEFLRUhPTERFUlNbY2hhaXJJZF07XG4gICAgY29uc3QgZGVjID0gY2ZnLmRlY2lzaW9ucy5maW5kKChkKSA9PiBkLmlkID09PSBkZWNpc2lvbklkKTtcbiAgICBpZiAoIWRlYykgcmV0dXJuO1xuICAgIGNvbnN0IGNob2ljZSA9IGRlYy5jaG9pY2VzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNob2ljZUlkKTtcbiAgICBpZiAoIWNob2ljZSkgcmV0dXJuO1xuXG4gICAgdGhpcy5kZWNpc2lvbnNNYWRlW2RlY2lzaW9uSWRdID0gY2hvaWNlSWQ7XG4gICAgdGhpcy5lbXBhdGh5U2NvcmUgKz0gY2hvaWNlLmVtcGF0aHlCb251cztcbiAgICB0aGlzLmJhc2VUcnVzdCA9IE1hdGgubWluKDEwMCwgdGhpcy5iYXNlVHJ1c3QgKyBjaG9pY2UudHJ1c3RCb251cyk7XG4gICAgdGhpcy5sYXN0RmVlZGJhY2tCeUNoYWlyW2NoYWlySWRdID0gY2hvaWNlLmZlZWRiYWNrO1xuXG4gICAgLy8gVHJpZ2dlciByZXNvdXJjZSBjb25zdHJhaW50cyBleHBsYW5hdGlvbiBhZnRlciB0aGUgdmVyeSBmaXJzdCBkZWNpc2lvblxuICAgIHRoaXMudHJpZ2dlckV4cGxhbmF0aW9uKCdyZXNvdXJjZV9jb25zdHJhaW50cycpO1xuXG4gICAgLy8gQ2hlY2sgaWYgYm90aCBkZWNpc2lvbnMgZm9yIHRoaXMgY2hhaXIgYXJlIGNvbXBsZXRlXG4gICAgY29uc3QgYWxsRG9uZSA9IGNmZy5kZWNpc2lvbnMuZXZlcnkoKGQpID0+IEJvb2xlYW4odGhpcy5kZWNpc2lvbnNNYWRlW2QuaWRdKSk7XG4gICAgaWYgKGFsbERvbmUgJiYgIXRoaXMuY29tcGxldGVkQ2hhaXJzLmhhcyhjaGFpcklkKSkge1xuICAgICAgdGhpcy5jb21wbGV0ZWRDaGFpcnMuYWRkKGNoYWlySWQpO1xuICAgICAgdGhpcy51bmxvY2tlZFBvbGljaWVzLmFkZChjZmcudW5sb2NrZWRQb2xpY3lJZCk7XG4gICAgICB0aGlzLmVtcGF0aHlTY29yZSArPSAyMDtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdsZWRnZXJfdXBkYXRlJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VHJlYXR5VGFiKHRhYjogJ2xlZGdlcicgfCAnY29tcGFjdCcpOiB2b2lkIHtcbiAgICB0aGlzLnRyZWF0eVRhYiA9IHRhYjtcbiAgICBpZiAodGFiID09PSAnY29tcGFjdCcpIHtcbiAgICAgIHRoaXMudHJpZ2dlckV4cGxhbmF0aW9uKCdjb29wZXJhdGl2ZV9jb21wYWN0Jyk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NsaWRlcl90aWNrJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0QWxsb2NhdGlvbihpZDogU3Rha2Vob2xkZXJJZCwgcmF3VmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG1ldHJpY3MgPSB0aGlzLmNvbXB1dGVNZXRyaWNzKCk7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDE1LCBNYXRoLm1pbig2MCwgTWF0aC5yb3VuZChyYXdWYWx1ZSkpKTtcbiAgICBjb25zdCBvdGhlclRvdGFsID0gU1RBS0VIT0xERVJfT1JERVIuZmlsdGVyKChrKSA9PiBrICE9PSBpZCkucmVkdWNlKFxuICAgICAgKHN1bSwgaykgPT4gc3VtICsgdGhpcy5hbGxvY2F0aW9uc1trXSxcbiAgICAgIDBcbiAgICApO1xuICAgIGNvbnN0IG1heEZvclRoaXMgPSBNYXRoLm1heCgxNSwgbWV0cmljcy5lZmZlY3RpdmVXYXRlclBvb2wgLSBvdGhlclRvdGFsKTtcbiAgICBjb25zdCBmaW5hbFZhbCA9IE1hdGgubWluKGNsYW1wZWQsIG1heEZvclRoaXMpO1xuICAgIGlmIChmaW5hbFZhbCA9PT0gdGhpcy5hbGxvY2F0aW9uc1tpZF0pIHtcbiAgICAgIGlmIChjbGFtcGVkID4gbWF4Rm9yVGhpcykge1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICd3YXJuaW5nJyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYWxsb2NhdGlvbnNbaWRdID0gZmluYWxWYWw7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2xpZGVyX3RpY2snKTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVQb2xpY3kocG9saWN5SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZFBvbGljaWVzLmhhcyhwb2xpY3lJZCkpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3dhcm5pbmcnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcG9saWN5ID0gQ09NUEFDVF9QT0xJQ0lFUy5maW5kKChwKSA9PiBwLmlkID09PSBwb2xpY3lJZCk7XG4gICAgaWYgKCFwb2xpY3kpIHJldHVybjtcblxuICAgIHRoaXMudHJpZ2dlckV4cGxhbmF0aW9uKCdjb29wZXJhdGl2ZV9jb21wYWN0Jyk7XG5cbiAgICBpZiAodGhpcy5hY3RpdmVQb2xpY2llcy5oYXMocG9saWN5SWQpKSB7XG4gICAgICB0aGlzLmFjdGl2ZVBvbGljaWVzLmRlbGV0ZShwb2xpY3lJZCk7XG4gICAgICAvLyBUcmltIGFsbG9jYXRpb25zIGdlbnRseSBpZiBlZmZlY3RpdmUgcG9vbCBkcm9wcGVkIGJlbG93IGN1cnJlbnQgc3VtXG4gICAgICB0aGlzLnJlYmFsYW5jZUFsbG9jYXRpb25zVG9Qb29sKCk7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdzbGlkZXJfdGljaycpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjdXJyZW50VXNlZCA9IHRoaXMuZ2V0Q2l2aWNCdWRnZXRVc2VkKCk7XG4gICAgICBpZiAoY3VycmVudFVzZWQgKyBwb2xpY3kuY2l2aWNDb3N0ID4gQ0lWSUNfQlVER0VUX01BWCkge1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICd3YXJuaW5nJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuYWN0aXZlUG9saWNpZXMuYWRkKHBvbGljeUlkKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2xlZGdlcl91cGRhdGUnKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlYmFsYW5jZUFsbG9jYXRpb25zVG9Qb29sKCk6IHZvaWQge1xuICAgIGNvbnN0IHBvb2wgPSB0aGlzLmdldEVmZmVjdGl2ZVdhdGVyUG9vbCgpO1xuICAgIGxldCB0b3RhbCA9XG4gICAgICB0aGlzLmFsbG9jYXRpb25zLmZhcm1lciArIHRoaXMuYWxsb2NhdGlvbnMuc3Rld2FyZCArIHRoaXMuYWxsb2NhdGlvbnMubmVpZ2hib3I7XG4gICAgd2hpbGUgKHRvdGFsID4gcG9vbCkge1xuICAgICAgbGV0IHJlZHVjZWQgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3QgaWQgb2YgU1RBS0VIT0xERVJfT1JERVIpIHtcbiAgICAgICAgaWYgKHRvdGFsID4gcG9vbCAmJiB0aGlzLmFsbG9jYXRpb25zW2lkXSA+IDE1KSB7XG4gICAgICAgICAgdGhpcy5hbGxvY2F0aW9uc1tpZF0gLT0gMTtcbiAgICAgICAgICB0b3RhbCAtPSAxO1xuICAgICAgICAgIHJlZHVjZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIXJlZHVjZWQpIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaWduVHJlYXR5KCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG0gPSB0aGlzLmNvbXB1dGVNZXRyaWNzKCk7XG4gICAgaWYgKCFtLmNhblNpZ25UcmVhdHkpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3dhcm5pbmcnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy50cmVhdHlTaWduZWQgPSB0cnVlO1xuICAgIHRoaXMucGhhc2UgPSAnc2lnbmVkJztcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5lbXBhdGh5U2NvcmUgKz0gNTA7XG4gICAgdGhpcy50cmVhdGllc1NpZ25lZENvdW50ICs9IDE7XG4gICAgaWYgKHRoaXMuZW1wYXRoeVNjb3JlID4gdGhpcy5iZXN0RW1wYXRoeVNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RFbXBhdGh5U2NvcmUgPSB0aGlzLmVtcGF0aHlTY29yZTtcbiAgICB9XG4gICAgdm9pZCBzYXZlU3RhdGU8U2F2ZWRQcm9ncmVzcz4oJ3N1bmNyZXN0X3Byb2dyZXNzX3YxJywge1xuICAgICAgYmVzdEVtcGF0aHlTY29yZTogdGhpcy5iZXN0RW1wYXRoeVNjb3JlLFxuICAgICAgdHJlYXRpZXNTaWduZWQ6IHRoaXMudHJlYXRpZXNTaWduZWRDb3VudCxcbiAgICB9KTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICd0cmVhdHlfc2lnbmVkJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckV4cGxhbmF0aW9uKHRvcGljSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5FeHBsYW5hdGlvbnMuaGFzKHRvcGljSWQpKSByZXR1cm47XG4gICAgY29uc3QgdG9waWMgPSBFWFBMQU5BVElPTlNbdG9waWNJZF07XG4gICAgaWYgKCF0b3BpYykgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkV4cGxhbmF0aW9ucy5hZGQodG9waWNJZCk7XG4gICAgdGhpcy5hY3RpdmVFeHBsYW5hdGlvbiA9IHRvcGljO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3BvcHVwJyk7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc0V4cGxhbmF0aW9uKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVFeHBsYW5hdGlvbikgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlRXhwbGFuYXRpb24gPSBudWxsO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NsaWRlcl90aWNrJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0R2xvc3NhcnlPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IG9wZW47XG4gICAgdGhpcy5lbWl0KCdzZngnLCBvcGVuID8gJ3BvcHVwJyA6ICdzbGlkZXJfdGljaycpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIGdldENpdmljQnVkZ2V0VXNlZCgpOiBudW1iZXIge1xuICAgIGxldCB1c2VkID0gMDtcbiAgICBmb3IgKGNvbnN0IHAgb2YgQ09NUEFDVF9QT0xJQ0lFUykge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlUG9saWNpZXMuaGFzKHAuaWQpKSB1c2VkICs9IHAuY2l2aWNDb3N0O1xuICAgIH1cbiAgICByZXR1cm4gdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRFZmZlY3RpdmVXYXRlclBvb2woKTogbnVtYmVyIHtcbiAgICBsZXQgYm9udXMgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiBDT01QQUNUX1BPTElDSUVTKSB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVQb2xpY2llcy5oYXMocC5pZCkpIGJvbnVzICs9IHAud2F0ZXJCb251cztcbiAgICB9XG4gICAgcmV0dXJuIEJBU0VfV0FURVJfUE9PTCArIGJvbnVzO1xuICB9XG5cbiAgcHVibGljIGNvbXB1dGVNZXRyaWNzKCk6IFZhbGxleU1ldHJpY3Mge1xuICAgIGNvbnN0IGVmZmVjdGl2ZVdhdGVyUG9vbCA9IHRoaXMuZ2V0RWZmZWN0aXZlV2F0ZXJQb29sKCk7XG4gICAgY29uc3QgYWxsb2NhdGVkV2F0ZXIgPVxuICAgICAgdGhpcy5hbGxvY2F0aW9ucy5mYXJtZXIgKyB0aGlzLmFsbG9jYXRpb25zLnN0ZXdhcmQgKyB0aGlzLmFsbG9jYXRpb25zLm5laWdoYm9yO1xuICAgIGNvbnN0IHJlbWFpbmluZ1dhdGVyID0gTWF0aC5tYXgoMCwgZWZmZWN0aXZlV2F0ZXJQb29sIC0gYWxsb2NhdGVkV2F0ZXIpO1xuICAgIGNvbnN0IGNpdmljQnVkZ2V0VXNlZCA9IHRoaXMuZ2V0Q2l2aWNCdWRnZXRVc2VkKCk7XG5cbiAgICBsZXQgcG9saWN5VHJ1c3RCb251cyA9IDA7XG4gICAgY29uc3QgZGlnbml0eUJvbnVzZXM6IFJlY29yZDxTdGFrZWhvbGRlcklkLCBudW1iZXI+ID0ge1xuICAgICAgZmFybWVyOiAwLFxuICAgICAgc3Rld2FyZDogMCxcbiAgICAgIG5laWdoYm9yOiAwLFxuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgQ09NUEFDVF9QT0xJQ0lFUykge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlUG9saWNpZXMuaGFzKHAuaWQpKSB7XG4gICAgICAgIHBvbGljeVRydXN0Qm9udXMgKz0gcC50cnVzdEJvbnVzO1xuICAgICAgICBmb3IgKGNvbnN0IGlkIG9mIFNUQUtFSE9MREVSX09SREVSKSB7XG4gICAgICAgICAgZGlnbml0eUJvbnVzZXNbaWRdICs9IHAuZGlnbml0eUJvbnVzW2lkXSA/PyAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgc3Rha2Vob2xkZXJzID0ge30gYXMgUmVjb3JkPFN0YWtlaG9sZGVySWQsIFN0YWtlaG9sZGVyTWV0cmljcz47XG4gICAgbGV0IHN1bURpZ25pdHkgPSAwO1xuICAgIGxldCBhbGxUaHJpdmluZyA9IHRydWU7XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIFNUQUtFSE9MREVSX09SREVSKSB7XG4gICAgICBjb25zdCBjZmcgPSBTVEFLRUhPTERFUlNbaWRdO1xuICAgICAgY29uc3QgYWxsb2MgPSB0aGlzLmFsbG9jYXRpb25zW2lkXTtcbiAgICAgIC8vIFJhdGlvIGFyb3VuZCBtaW5XYXRlck5lZWQ6IG1lZXRpbmcgbWluV2F0ZXJOZWVkIGdpdmVzIDc2JSBiYXNlIGRpZ25pdHlcbiAgICAgIGNvbnN0IHdhdGVyUmF0aW8gPSBhbGxvYyAvIGNmZy5taW5XYXRlck5lZWQ7XG4gICAgICBjb25zdCBiYXNlRGlnbml0eSA9IE1hdGgucm91bmQod2F0ZXJSYXRpbyAqIDc2ICsgZGlnbml0eUJvbnVzZXNbaWRdKTtcbiAgICAgIGNvbnN0IGRpZ25pdHlQY3QgPSBNYXRoLm1heCgxNSwgTWF0aC5taW4oMTAwLCBiYXNlRGlnbml0eSkpO1xuICAgICAgY29uc3Qgc3RhdHVzOiBTdGFrZWhvbGRlck1ldHJpY3NbJ3N0YXR1cyddID1cbiAgICAgICAgZGlnbml0eVBjdCA+PSBESUdOSVRZX0dPQUxfUENUXG4gICAgICAgICAgPyAndGhyaXZpbmcnXG4gICAgICAgICAgOiBkaWduaXR5UGN0ID49IDYwXG4gICAgICAgICAgPyAnc3RydWdnbGluZydcbiAgICAgICAgICA6ICdhdF9yaXNrJztcbiAgICAgIGlmIChzdGF0dXMgIT09ICd0aHJpdmluZycpIGFsbFRocml2aW5nID0gZmFsc2U7XG4gICAgICBzdW1EaWduaXR5ICs9IGRpZ25pdHlQY3Q7XG4gICAgICBzdGFrZWhvbGRlcnNbaWRdID0ge1xuICAgICAgICBpZCxcbiAgICAgICAgd2F0ZXJBbGxvY2F0ZWQ6IGFsbG9jLFxuICAgICAgICBkaWduaXR5UGN0LFxuICAgICAgICBzdGF0dXMsXG4gICAgICB9O1xuICAgIH1cblxuICAgIGNvbnN0IGJhbGFuY2VQZW5hbHR5ID0gYWxsVGhyaXZpbmcgPyAwIDogLTQ7XG4gICAgY29uc3QgY29tbXVuaXR5VHJ1c3QgPSBNYXRoLm1heChcbiAgICAgIDIwLFxuICAgICAgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHRoaXMuYmFzZVRydXN0ICsgcG9saWN5VHJ1c3RCb251cyArIGJhbGFuY2VQZW5hbHR5KSlcbiAgICApO1xuXG4gICAgY29uc3QgY2FuU2lnblRyZWF0eSA9XG4gICAgICB0aGlzLmNvbXBsZXRlZENoYWlycy5zaXplID09PSAzICYmXG4gICAgICBhbGxUaHJpdmluZyAmJlxuICAgICAgY29tbXVuaXR5VHJ1c3QgPj0gVFJVU1RfR09BTF9QQ1QgJiZcbiAgICAgIGFsbG9jYXRlZFdhdGVyIDw9IGVmZmVjdGl2ZVdhdGVyUG9vbCAmJlxuICAgICAgY2l2aWNCdWRnZXRVc2VkIDw9IENJVklDX0JVREdFVF9NQVg7XG5cbiAgICBjb25zdCBoYXJtb255UmF0aW8gPSBNYXRoLm1heChcbiAgICAgIDAsXG4gICAgICBNYXRoLm1pbigxLCAoc3VtRGlnbml0eSAvIDMwMCkgKiAwLjc1ICsgKGNvbW11bml0eVRydXN0IC8gMTAwKSAqIDAuMjUpXG4gICAgKTtcblxuICAgIHJldHVybiB7XG4gICAgICBiYXNlV2F0ZXJQb29sOiBCQVNFX1dBVEVSX1BPT0wsXG4gICAgICBlZmZlY3RpdmVXYXRlclBvb2wsXG4gICAgICBhbGxvY2F0ZWRXYXRlcixcbiAgICAgIHJlbWFpbmluZ1dhdGVyLFxuICAgICAgY2l2aWNCdWRnZXRNYXg6IENJVklDX0JVREdFVF9NQVgsXG4gICAgICBjaXZpY0J1ZGdldFVzZWQsXG4gICAgICBjb21tdW5pdHlUcnVzdCxcbiAgICAgIHN0YWtlaG9sZGVycyxcbiAgICAgIGFsbFRocml2aW5nLFxuICAgICAgY2FuU2lnblRyZWF0eSxcbiAgICAgIGhhcm1vbnlSYXRpbyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBtZXRyaWNzID0gdGhpcy5jb21wdXRlTWV0cmljcygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzY29yZTogdGhpcy5lbXBhdGh5U2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBhY3RpdmVDaGFpcjogdGhpcy5hY3RpdmVDaGFpcixcbiAgICAgICAgY29tcGxldGVkQ2hhaXJzOiBBcnJheS5mcm9tKHRoaXMuY29tcGxldGVkQ2hhaXJzKSxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgZW1wYXRoeVNjb3JlOiB0aGlzLmVtcGF0aHlTY29yZSxcbiAgICAgIH0sXG4gICAgICBtZXRyaWNzLFxuICAgICAgdHJlYXR5U2lnbmVkOiB0aGlzLnRyZWF0eVNpZ25lZCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLnNpbVRpbWUgKz0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2ltVGltZSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnNpbVRpbWU7XG4gIH1cblxuICBwdWJsaWMgcGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc3VtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGlzUGF1c2VkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnBhdXNlZDtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdENoYW5nZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIENPTVBBQ1RfUE9MSUNJRVMsXG4gIERJR05JVFlfR09BTF9QQ1QsXG4gIEdMT1NTQVJZLFxuICBTVEFLRUhPTERFUl9PUkRFUixcbiAgU1RBS0VIT0xERVJTLFxuICBUUlVTVF9HT0FMX1BDVCxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4uL2RhdGEvc2NlbmFyaW8nO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGUgfSBmcm9tICcuLi9zdGF0ZSc7XG5pbXBvcnQgdHlwZSB7IFN0YWtlaG9sZGVySWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0ZTogR2FtZVN0YXRlO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyOiBib29sZWFuO1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50LCBzdGF0ZTogR2FtZVN0YXRlLCBzb3VuZDogU291bmRDb250cm9sbGVyKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLnN0YXRlID0gc3RhdGU7XG4gICAgdGhpcy5zb3VuZCA9IHNvdW5kO1xuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG5cbiAgICB0aGlzLnN0YXRlLm9uKCdjaGFuZ2UnLCAoKSA9PiB0aGlzLnJlbmRlcigpKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zdGF0ZS5nZXRTbmFwc2hvdCgpO1xuXG4gICAgLy8gVGl0bGUgc2NyZWVuIG92ZXJsYXlcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGhpbnQgPSB0aGlzLmlzQ29hcnNlUG9pbnRlclxuICAgICAgICA/ICdUYXAgY2hhaXJzICYgc2xpZGVycyB0byBleHBsb3JlIGV2ZXJ5IHBlcnNwZWN0aXZlJ1xuICAgICAgICA6ICdDbGljayBjaGFpcnMgYXJvdW5kIHRoZSB0YWJsZSAob3IgcHJlc3MgMSwgMiwgMykgdG8gc2hpZnQgcGVyc3BlY3RpdmVzJztcblxuICAgICAgdGhpcy5yb290LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBpZD1cInRpdGxlLW92ZXJsYXlcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZCBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWV5ZWJyb3dcIj5TdW5jcmVzdCBWYWxsZXkgXHUyMDIyIFdhdGVyIFJpZ2h0cyBFbXBhdGh5IExhYjwvZGl2PlxuICAgICAgICAgICAgPGgxPkV2ZXJ5IENoYWlyJ3MgVGFibGU8L2gxPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJ0aXRsZVwiPlxuICAgICAgICAgICAgICBBIHN1bW1lciBkcm91Z2h0IGhhcyBzaHJ1bmsgdGhlIHZhbGxleSByaXZlci4gU3RlcCBzZXF1ZW50aWFsbHkgaW50byBlYWNoIG5laWdoYm9yJ3MgY2hhaXIsXG4gICAgICAgICAgICAgIGZlZWwgdGhlaXIgcmVhbCByZXNvdXJjZSBsaW1pdHMsIGFuZCBkZXNpZ24gYSBXaW4tV2luIFdhdGVyIENvbXBhY3QgdGhhdCBwcm90ZWN0cyBldmVyeW9uZSdzIGRpZ25pdHkuXG4gICAgICAgICAgICA8L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcG9ydHJhaXRzXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1wb3J0cmFpdC1jaGlwXCI+XG4gICAgICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9wb3J0cmFpdF9mYXJtZXIucG5nXCIgYWx0PVwiTGVhZCBGYXJtZXJcIiAvPlxuICAgICAgICAgICAgICAgIDxzcGFuPkxlYWQgRmFybWVyPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBvcnRyYWl0LWNoaXBcIj5cbiAgICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3BvcnRyYWl0X3N0ZXdhcmQucG5nXCIgYWx0PVwiUml2ZXIgU3Rld2FyZFwiIC8+XG4gICAgICAgICAgICAgICAgPHNwYW4+Uml2ZXIgU3Rld2FyZDwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1wb3J0cmFpdC1jaGlwXCI+XG4gICAgICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9wb3J0cmFpdF9uZWlnaGJvci5wbmdcIiBhbHQ9XCJEb3duc3RyZWFtIE5laWdoYm9yXCIgLz5cbiAgICAgICAgICAgICAgICA8c3Bhbj5WaWxsYWdlPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1zdGFydFwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5IHRpdGxlLWN0YVwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgICAgQmVnaW4gSm91cm5leVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtaGludFwiPiR7aGludH08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2J0bi1zdGFydCcpO1xuICAgICAgc3RhcnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3RhdGUuc3RhcnRHYW1lKCk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQbGF5aW5nIG9yIFNpZ25lZCBVSVxuICAgIGNvbnN0IG0gPSBzbmFwLm1ldHJpY3M7XG4gICAgY29uc3QgZG9uZUNvdW50ID0gdGhpcy5zdGF0ZS5jb21wbGV0ZWRDaGFpcnMuc2l6ZTtcbiAgICBjb25zdCBvYmplY3RpdmVUZXh0ID1cbiAgICAgIHRoaXMuc3RhdGUudHJlYXR5U2lnbmVkXG4gICAgICAgID8gJ0NvbXBhY3QgU2lnbmVkISdcbiAgICAgICAgOiBkb25lQ291bnQgPCAzXG4gICAgICAgID8gYENoYWlycyBIZWFyZDogJHtkb25lQ291bnR9IC8gM2BcbiAgICAgICAgOiAnRHJhZnQgV2luLVdpbiBDb21wYWN0JztcblxuICAgIGNvbnN0IG11dGVMYWJlbCA9IHRoaXMuc291bmQuaXNNdXRlZCgpID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG5cbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBpZD1cInRvcC1odWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbCBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtbGFiZWxcIj5Hb2FsPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtdmFsdWVcIj4ke29iamVjdGl2ZVRleHR9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbCBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtbGFiZWxcIj5FbXBhdGh5PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtdmFsdWVcIj4ke3NuYXAuc2NvcmV9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbCBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtbGFiZWxcIj5UcnVzdDwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXZhbHVlXCI+JHttLmNvbW11bml0eVRydXN0fSU8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWdyb3VwXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1nbG9zc2FyeVwiIGNsYXNzPVwiYnRuIGJ0bi1waWxsIGludGVyYWN0aXZlXCIgdHlwZT1cImJ1dHRvblwiPlRlcm1zPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi10dXRvcmlhbFwiIGNsYXNzPVwiYnRuIGJ0bi1waWxsIGludGVyYWN0aXZlXCIgdHlwZT1cImJ1dHRvblwiPkd1aWRlPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1tdXRlXCIgY2xhc3M9XCJidG4gYnRuLXBpbGwgaW50ZXJhY3RpdmVcIiB0eXBlPVwiYnV0dG9uXCI+JHttdXRlTGFiZWx9PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgaWQ9XCJodWQtYm9keVwiPlxuICAgICAgICAke3RoaXMucmVuZGVyU2lkZVBhbmVsKCl9XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdiBpZD1cImJvdHRvbS1iYXJcIj5cbiAgICAgICAgJHt0aGlzLnJlbmRlclR1dG9yaWFsQmFubmVyKCl9XG4gICAgICAgICR7dGhpcy5yZW5kZXJRdWlja0NoYWlyQmFyKCl9XG4gICAgICA8L2Rpdj5cblxuICAgICAgJHt0aGlzLnJlbmRlckV4cGxhbmF0aW9uTW9kYWwoKX1cbiAgICAgICR7dGhpcy5yZW5kZXJHbG9zc2FyeU1vZGFsKCl9XG4gICAgICAke3RoaXMucmVuZGVyU2lnbmVkTW9kYWwoKX1cbiAgICBgO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNpZGVQYW5lbCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc3RhdGUuYWN0aXZlQ2hhaXI7XG4gICAgaWYgKCFhY3RpdmUgfHwgdGhpcy5zdGF0ZS50cmVhdHlTaWduZWQpIHJldHVybiAnJztcblxuICAgIGlmIChhY3RpdmUgPT09ICd0YWJsZScpIHtcbiAgICAgIHJldHVybiB0aGlzLnJlbmRlclRyZWF0eVBhbmVsKCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLnJlbmRlclN0YWtlaG9sZGVyUGFuZWwoYWN0aXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3Rha2Vob2xkZXJQYW5lbChpZDogU3Rha2Vob2xkZXJJZCk6IHN0cmluZyB7XG4gICAgY29uc3QgY2ZnID0gU1RBS0VIT0xERVJTW2lkXTtcbiAgICBjb25zdCBkb25lID0gdGhpcy5zdGF0ZS5jb21wbGV0ZWRDaGFpcnMuaGFzKGlkKTtcbiAgICBjb25zdCBmZWVkYmFjayA9IHRoaXMuc3RhdGUubGFzdEZlZWRiYWNrQnlDaGFpcltpZF07XG4gICAgY29uc3QgbSA9IHRoaXMuc3RhdGUuY29tcHV0ZU1ldHJpY3MoKS5zdGFrZWhvbGRlcnNbaWRdO1xuXG4gICAgY29uc3QgZGVjaXNpb25zSHRtbCA9IGNmZy5kZWNpc2lvbnNcbiAgICAgIC5tYXAoKGRlYykgPT4ge1xuICAgICAgICBjb25zdCBjaG9zZW5JZCA9IHRoaXMuc3RhdGUuZGVjaXNpb25zTWFkZVtkZWMuaWRdO1xuICAgICAgICBjb25zdCBjaG9pY2VzSHRtbCA9IGRlYy5jaG9pY2VzXG4gICAgICAgICAgLm1hcCgoY2gpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGlzU2VsID0gY2hvc2VuSWQgPT09IGNoLmlkO1xuICAgICAgICAgICAgY29uc3QgZGlzYWJsZWRBdHRyID0gY2hvc2VuSWQgPyAnZGlzYWJsZWQnIDogJyc7XG4gICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgY2xhc3M9XCJjaG9pY2UtY2FyZCAke2lzU2VsID8gJ3NlbGVjdGVkJyA6ICcnfVwiXG4gICAgICAgICAgICAgICAgZGF0YS1kZWNpc2lvbj1cIiR7ZGVjLmlkfVwiXG4gICAgICAgICAgICAgICAgZGF0YS1jaG9pY2U9XCIke2NoLmlkfVwiXG4gICAgICAgICAgICAgICAgZGF0YS1jaGFpcj1cIiR7aWR9XCJcbiAgICAgICAgICAgICAgICAke2Rpc2FibGVkQXR0cn1cbiAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2hvaWNlLXRpdGxlXCI+JHtpc1NlbCA/ICdcdTI3MTMgJyA6ICcnfSR7Y2gudGl0bGV9PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2hvaWNlLWRlc2NcIj4ke2NoLmRlc2NyaXB0aW9ufTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS1pbXBhY3RcIj4ke2NoLmltcGFjdExhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICBgO1xuICAgICAgICAgIH0pXG4gICAgICAgICAgLmpvaW4oJycpO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkZWNpc2lvbi1zZWN0aW9uXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVjaXNpb24tcHJvbXB0XCI+JHtkZWMucHJvbXB0fTwvZGl2PlxuICAgICAgICAgICAgJHtjaG9pY2VzSHRtbH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBuZXh0VGFyZ2V0ID0gdGhpcy5zdGF0ZS5nZXROZXh0UmVjb21tZW5kZWRDaGFpcigpO1xuICAgIGNvbnN0IG5leHRCdG5MYWJlbCA9XG4gICAgICBuZXh0VGFyZ2V0ID09PSAndGFibGUnXG4gICAgICAgID8gJ0dvIHRvIFRyZWF0eSBUYWJsZSBcdTIxOTInXG4gICAgICAgIDogYE5leHQgQ2hhaXI6ICR7U1RBS0VIT0xERVJTW25leHRUYXJnZXRdLnJvbGV9IFx1MjE5MmA7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGFzaWRlIGlkPVwic2lkZS1wYW5lbFwiIGNsYXNzPVwiaW50ZXJhY3RpdmVcIiBhcmlhLWxhYmVsPVwiJHtjZmcubmFtZX0gUGVyc3BlY3RpdmVcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWhlYWRlclwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJwYW5lbC1wb3J0cmFpdFwiIHNyYz1cIiR7Y2ZnLnBvcnRyYWl0VXJsfVwiIGFsdD1cIiR7Y2ZnLm5hbWV9XCIgc3R5bGU9XCJib3JkZXItY29sb3I6JHtjZmcuY29sb3J9O1wiIC8+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLXRpdGxlLXdyYXBcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGFuZWwtcm9sZS10YWdcIiBzdHlsZT1cImNvbG9yOiR7Y2ZnLmNvbG9yfTtcIj4ke2NmZy5yb2xlfTwvc3Bhbj5cbiAgICAgICAgICAgIDxoMj4ke2NmZy5uYW1lfTwvaDI+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jbG9zZS1wYW5lbFwiIGNsYXNzPVwiYnRuIGJ0bi1waWxsXCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJDbG9zZSBwYW5lbFwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8cCBjbGFzcz1cInBhbmVsLXF1b3RlXCI+XHUyMDFDJHtjZmcucXVvdGV9XHUyMDFEPC9wPlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZWRnZXItYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci10aXRsZVwiPlxuICAgICAgICAgICAgPHNwYW4+UGVyc29uYWwgUmVzb3VyY2UgTGVkZ2VyPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+JHtjZmcubGl2ZWxpaG9vZExhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGVkZ2VyLXN0YXRzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC10aWxlXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGFiZWxcIj5XYXRlciBOZWVkZWQgdG8gVGhyaXZlPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtdmFsXCI+JHtjZmcubWluV2F0ZXJOZWVkfSBXYXRlciBVbml0czwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC10aWxlXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtbGFiZWxcIj5DdXJyZW50IFNoYXJlPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGUtdmFsXCI+JHttLndhdGVyQWxsb2NhdGVkfSBXVSAoJHttLmRpZ25pdHlQY3R9JSk8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTIuNXB4OyBjb2xvcjp2YXIoLS1tdXRlZCk7IGxpbmUtaGVpZ2h0OjEuNDtcIj5cbiAgICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJjb2xvcjp2YXIoLS1jcmVhbSk7XCI+QXQgU3Rha2U6PC9zdHJvbmc+ICR7Y2ZnLmZlYXJTdW1tYXJ5fVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICAke2RlY2lzaW9uc0h0bWx9XG5cbiAgICAgICAgJHtcbiAgICAgICAgICBmZWVkYmFja1xuICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cInJlYWwtd29ybGQtYm94XCI+PHN0cm9uZz5SZWZsZWN0aW9uOjwvc3Ryb25nPiAke2ZlZWRiYWNrfTwvZGl2PmBcbiAgICAgICAgICAgIDogJydcbiAgICAgICAgfVxuXG4gICAgICAgICR7XG4gICAgICAgICAgZG9uZVxuICAgICAgICAgICAgPyBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImluc2lnaHQtYmFubmVyXCI+XG4gICAgICAgICAgICA8c3Ryb25nPlx1MjYwNSAke2NmZy5pbnNpZ2h0VGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgICA8cD4ke2NmZy5pbnNpZ2h0U3VtbWFyeX08L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1uZXh0LWNoYWlyXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBkYXRhLW5leHQ9XCIke25leHRUYXJnZXR9XCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICAgJHtuZXh0QnRuTGFiZWx9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIGBcbiAgICAgICAgICAgIDogJydcbiAgICAgICAgfVxuICAgICAgPC9hc2lkZT5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUcmVhdHlQYW5lbCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IG0gPSB0aGlzLnN0YXRlLmNvbXB1dGVNZXRyaWNzKCk7XG4gICAgY29uc3QgdGFiID0gdGhpcy5zdGF0ZS50cmVhdHlUYWI7XG5cbiAgICBjb25zdCBhbGxvY1Jvd3MgPSBTVEFLRUhPTERFUl9PUkRFUi5tYXAoKGlkKSA9PiB7XG4gICAgICBjb25zdCBjZmcgPSBTVEFLRUhPTERFUlNbaWRdO1xuICAgICAgY29uc3Qgc20gPSBtLnN0YWtlaG9sZGVyc1tpZF07XG4gICAgICBjb25zdCBzdGF0dXNDbGFzcyA9XG4gICAgICAgIHNtLnN0YXR1cyA9PT0gJ3Rocml2aW5nJ1xuICAgICAgICAgID8gJ3N0YXR1cy1vaydcbiAgICAgICAgICA6IHNtLnN0YXR1cyA9PT0gJ3N0cnVnZ2xpbmcnXG4gICAgICAgICAgPyAnc3RhdHVzLXdhcm4nXG4gICAgICAgICAgOiAnc3RhdHVzLWRhbmdlcic7XG4gICAgICBjb25zdCBzdGF0dXNMYWJlbCA9XG4gICAgICAgIHNtLnN0YXR1cyA9PT0gJ3Rocml2aW5nJ1xuICAgICAgICAgID8gJ1Rocml2aW5nJ1xuICAgICAgICAgIDogc20uc3RhdHVzID09PSAnc3RydWdnbGluZydcbiAgICAgICAgICA/ICdTdHJ1Z2dsaW5nJ1xuICAgICAgICAgIDogJ0F0IFJpc2snO1xuICAgICAgY29uc3QgYmFyQ29sb3IgPVxuICAgICAgICBzbS5zdGF0dXMgPT09ICd0aHJpdmluZydcbiAgICAgICAgICA/ICd2YXIoLS1vayknXG4gICAgICAgICAgOiBzbS5zdGF0dXMgPT09ICdzdHJ1Z2dsaW5nJ1xuICAgICAgICAgID8gJ3ZhcigtLXdhcm4pJ1xuICAgICAgICAgIDogJ3ZhcigtLWRhbmdlciknO1xuXG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiYWxsb2Mtcm93XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImFsbG9jLXRvcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJhbGxvYy1uYW1lXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y2ZnLmNvbG9yfTtcIj48L3NwYW4+XG4gICAgICAgICAgICAgICR7Y2ZnLnJvbGV9XG4gICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXR1cy10YWcgJHtzdGF0dXNDbGFzc31cIj4ke3N0YXR1c0xhYmVsfSBcdTIwMjIgJHtzbS5kaWduaXR5UGN0fSU8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXRyYWNrXCIgdGl0bGU9XCJEaWduaXR5IFRocmVzaG9sZCBpcyA3NSVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3NtLmRpZ25pdHlQY3R9JTsgYmFja2dyb3VuZDoke2JhckNvbG9yfTtcIj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci10aHJlc2hvbGRcIj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWNvbnRyb2xzXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3RlcC1idG5cIiBkYXRhLWFsbG9jLXN0ZXA9XCIke2lkfVwiIGRhdGEtZGVsdGE9XCItMlwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiRGVjcmVhc2UgJHtjZmcucm9sZX0gd2F0ZXJcIj5cdTIyMTI8L2J1dHRvbj5cbiAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICB0eXBlPVwicmFuZ2VcIlxuICAgICAgICAgICAgICBtaW49XCIxNVwiXG4gICAgICAgICAgICAgIG1heD1cIjYwXCJcbiAgICAgICAgICAgICAgdmFsdWU9XCIke3NtLndhdGVyQWxsb2NhdGVkfVwiXG4gICAgICAgICAgICAgIGRhdGEtYWxsb2Mtc2xpZGVyPVwiJHtpZH1cIlxuICAgICAgICAgICAgICBhcmlhLWxhYmVsPVwiJHtjZmcucm9sZX0gd2F0ZXIgYWxsb2NhdGlvblwiXG4gICAgICAgICAgICAvPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN0ZXAtYnRuXCIgZGF0YS1hbGxvYy1zdGVwPVwiJHtpZH1cIiBkYXRhLWRlbHRhPVwiMlwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiSW5jcmVhc2UgJHtjZmcucm9sZX0gd2F0ZXJcIj4rPC9idXR0b24+XG4gICAgICAgICAgICA8c3BhbiBzdHlsZT1cIm1pbi13aWR0aDo1MnB4OyB0ZXh0LWFsaWduOnJpZ2h0OyBmb250LXNpemU6MTNweDsgY29sb3I6dmFyKC0tZ29sZC1icmlnaHQpOyBmb250LXdlaWdodDo3MDA7XCI+XG4gICAgICAgICAgICAgICR7c20ud2F0ZXJBbGxvY2F0ZWR9IFdVXG4gICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIGNvbnN0IHBvbGljeUNhcmRzID0gQ09NUEFDVF9QT0xJQ0lFUy5tYXAoKHApID0+IHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zdGF0ZS51bmxvY2tlZFBvbGljaWVzLmhhcyhwLmlkKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc3RhdGUuYWN0aXZlUG9saWNpZXMuaGFzKHAuaWQpO1xuICAgICAgY29uc3Qgb3ZlckJ1ZGdldCA9XG4gICAgICAgICFhY3RpdmUgJiYgbS5jaXZpY0J1ZGdldFVzZWQgKyBwLmNpdmljQ29zdCA+IG0uY2l2aWNCdWRnZXRNYXg7XG5cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxidXR0b25cbiAgICAgICAgICBjbGFzcz1cInBvbGljeS1jYXJkICR7YWN0aXZlID8gJ2FjdGl2ZScgOiAnJ30gJHshdW5sb2NrZWQgfHwgb3ZlckJ1ZGdldCA/ICdsb2NrZWQnIDogJyd9XCJcbiAgICAgICAgICBkYXRhLXBvbGljeT1cIiR7cC5pZH1cIlxuICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICA+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBvbGljeS1oZWFkXCI+XG4gICAgICAgICAgICA8c3Bhbj4ke2FjdGl2ZSA/ICdcdTI3MTMgJyA6ICcrICd9JHtwLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEycHg7IGNvbG9yOnZhcigtLW11dGVkKTtcIj4ke3AuY2l2aWNDb3N0fSBDaXZpYzwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWRlc2NcIj4ke3AucGxhaW5TdW1tYXJ5fTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb2xpY3ktbWV0YVwiPlxuICAgICAgICAgICAgKyR7cC53YXRlckJvbnVzfSBFZmZlY3RpdmUgV1UgXHUyMDIyICske3AudHJ1c3RCb251c30lIFRydXN0XG4gICAgICAgICAgICAke292ZXJCdWRnZXQgPyAnIFx1MjAyMiAoTmVlZHMgZnJlZSBDaXZpYyBFZmZvcnQpJyA6ICcnfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICBsZXQgc2lnbkhpbnQgPSAnQWxsIDMgY2hhaXJzIGFyZSB0aHJpdmluZyBhbmQgQ29tbXVuaXR5IFRydXN0IGlzIHN0cm9uZyBcdTIwMTQgcmVhZHkgdG8gc2lnbiEnO1xuICAgIGlmICghbS5hbGxUaHJpdmluZykge1xuICAgICAgc2lnbkhpbnQgPSBgR29hbDogUmFpc2UgZXZlcnkgY2hhaXIncyBEaWduaXR5IG1ldGVyIHRvICR7RElHTklUWV9HT0FMX1BDVH0lKy4gQWN0aXZhdGUgQ29tcGFjdCBpZGVhcyB0byBleHBhbmQgdGhlIFdhdGVyIFBvb2whYDtcbiAgICB9IGVsc2UgaWYgKG0uY29tbXVuaXR5VHJ1c3QgPCBUUlVTVF9HT0FMX1BDVCkge1xuICAgICAgc2lnbkhpbnQgPSBgR29hbDogUmFpc2UgQ29tbXVuaXR5IFRydXN0IHRvICR7VFJVU1RfR09BTF9QQ1R9JSsgYnkgYWRkaW5nIGEgQ29vcGVyYXRpdmUgQ29tcGFjdCBwb2xpY3kuYDtcbiAgICB9XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGFzaWRlIGlkPVwic2lkZS1wYW5lbFwiIGNsYXNzPVwiaW50ZXJhY3RpdmVcIiBhcmlhLWxhYmVsPVwiRGlwbG9tYWN5IFRyZWF0eSBUYWJsZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtaGVhZGVyXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLXRpdGxlLXdyYXBcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGFuZWwtcm9sZS10YWdcIj5EaXBsb21hY3kgVHJlYXR5IFRhYmxlPC9zcGFuPlxuICAgICAgICAgICAgPGgyPlN1bmNyZXN0IFdhdGVyIENvbXBhY3Q8L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tY2xvc2UtcGFuZWxcIiBjbGFzcz1cImJ0biBidG4tcGlsbFwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiQ2xvc2UgcGFuZWxcIj5cdTI3MTU8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBvb2wtc3VtbWFyeVwiPlxuICAgICAgICAgIDxzcGFuPldhdGVyIFBvb2w6IDxzdHJvbmcgc3R5bGU9XCJjb2xvcjp2YXIoLS1nb2xkLWJyaWdodCk7XCI+JHttLmFsbG9jYXRlZFdhdGVyfSAvICR7bS5lZmZlY3RpdmVXYXRlclBvb2x9IFdVPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuPkZyZWU6IDxzdHJvbmcgc3R5bGU9XCJjb2xvcjojOGJlNmFlO1wiPiR7bS5yZW1haW5pbmdXYXRlcn0gV1U8L3N0cm9uZz48L3NwYW4+XG4gICAgICAgICAgPHNwYW4+Q2l2aWMgRWZmb3J0OiA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tZ29sZC1icmlnaHQpO1wiPiR7bS5jaXZpY0J1ZGdldFVzZWR9LyR7bS5jaXZpY0J1ZGdldE1heH08L3N0cm9uZz48L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0YWItcm93XCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInRhYi1idG4gJHt0YWIgPT09ICdsZWRnZXInID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLXRhYj1cImxlZGdlclwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgIDEuIFdhdGVyIEFsbG9jYXRpb25cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGFiLWJ0biAke3RhYiA9PT0gJ2NvbXBhY3QnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLXRhYj1cImNvbXBhY3RcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICAyLiBDb21wYWN0IElkZWFzICgke3RoaXMuc3RhdGUuYWN0aXZlUG9saWNpZXMuc2l6ZX0pXG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgICR7XG4gICAgICAgICAgdGFiID09PSAnbGVkZ2VyJ1xuICAgICAgICAgICAgPyBgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZmxleC1kaXJlY3Rpb246Y29sdW1uOyBnYXA6OHB4O1wiPiR7YWxsb2NSb3dzfTwvZGl2PmBcbiAgICAgICAgICAgIDogYDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGZsZXgtZGlyZWN0aW9uOmNvbHVtbjsgZ2FwOjhweDtcIj4ke3BvbGljeUNhcmRzfTwvZGl2PmBcbiAgICAgICAgfVxuXG4gICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTIuNXB4OyBjb2xvcjp2YXIoLS1tdXRlZCk7IGxpbmUtaGVpZ2h0OjEuNDtcIj5cbiAgICAgICAgICAke3NpZ25IaW50fVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgaWQ9XCJidG4tc2lnbi10cmVhdHlcIlxuICAgICAgICAgIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCJcbiAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAke20uY2FuU2lnblRyZWF0eSA/ICcnIDogJ2Rpc2FibGVkJ31cbiAgICAgICAgPlxuICAgICAgICAgIFNpZ24gQ29tbXVuaXR5IENvbXBhY3RcbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2FzaWRlPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsQmFubmVyKCk6IHN0cmluZyB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlIHx8IHRoaXMuc3RhdGUudHJlYXR5U2lnbmVkKSB7XG4gICAgICByZXR1cm4gJzxkaXY+PC9kaXY+JztcbiAgICB9XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMuc3RhdGUudHV0b3JpYWxTdGVwXSA/PyBUVVRPUklBTF9TVEVQU1swXTtcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cInR1dG9yaWFsLWJhbm5lciBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtc3RlcC10YWdcIj4ke3N0ZXAudGFnfTwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cInR1dG9yaWFsLXRleHRcIj4ke3N0ZXAudGV4dH08L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi10dXQtc2tpcFwiIGNsYXNzPVwiYnRuIGJ0bi1waWxsXCIgdHlwZT1cImJ1dHRvblwiPlNraXAgR3VpZGU8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXR1dC1uZXh0XCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnkgYnRuLXBpbGxcIiB0eXBlPVwiYnV0dG9uXCI+JHtzdGVwLmN0YX08L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJRdWlja0NoYWlyQmFyKCk6IHN0cmluZyB7XG4gICAgaWYgKHRoaXMuc3RhdGUudHJlYXR5U2lnbmVkKSByZXR1cm4gJyc7XG4gICAgY29uc3QgY2hpcHMgPSBTVEFLRUhPTERFUl9PUkRFUi5tYXAoKGlkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNmZyA9IFNUQUtFSE9MREVSU1tpZF07XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5zdGF0ZS5jb21wbGV0ZWRDaGFpcnMuaGFzKGlkKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc3RhdGUuYWN0aXZlQ2hhaXIgPT09IGlkO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnN0YXRlLmlzQ2hhaXJVbmxvY2tlZChpZCk7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgY2xhc3M9XCJjaGFpci1jaGlwIGludGVyYWN0aXZlICR7YWN0aXZlID8gJ2FjdGl2ZScgOiAnJ30gJHtkb25lID8gJ2RvbmUnIDogJyd9XCJcbiAgICAgICAgICBkYXRhLXF1aWNrLWNoYWlyPVwiJHtpZH1cIlxuICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICR7dW5sb2NrZWQgPyAnJyA6ICdkaXNhYmxlZCBzdHlsZT1cIm9wYWNpdHk6MC40NTtcIid9XG4gICAgICAgID5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke2NmZy5jb2xvcn07XCI+PC9zcGFuPlxuICAgICAgICAgICR7aWR4ICsgMX0uICR7Y2ZnLnNob3J0Um9sZX0gJHtkb25lID8gJ1x1MjcxMycgOiAnJ31cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3QgdGFibGVVbmxvY2tlZCA9IHRoaXMuc3RhdGUuaXNDaGFpclVubG9ja2VkKCd0YWJsZScpO1xuICAgIGNvbnN0IHRhYmxlQWN0aXZlID0gdGhpcy5zdGF0ZS5hY3RpdmVDaGFpciA9PT0gJ3RhYmxlJztcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiY2hhaXItcXVpY2stYmFyXCI+XG4gICAgICAgICR7Y2hpcHN9XG4gICAgICAgIDxidXR0b25cbiAgICAgICAgICBjbGFzcz1cImNoYWlyLWNoaXAgaW50ZXJhY3RpdmUgJHt0YWJsZUFjdGl2ZSA/ICdhY3RpdmUnIDogJyd9XCJcbiAgICAgICAgICBkYXRhLXF1aWNrLWNoYWlyPVwidGFibGVcIlxuICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICR7dGFibGVVbmxvY2tlZCA/ICcnIDogJ2Rpc2FibGVkIHN0eWxlPVwib3BhY2l0eTowLjQ1O1wiJ31cbiAgICAgICAgPlxuICAgICAgICAgIFx1MjYwNSBUcmVhdHkgVGFibGVcbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFeHBsYW5hdGlvbk1vZGFsKCk6IHN0cmluZyB7XG4gICAgY29uc3QgZXhwID0gdGhpcy5zdGF0ZS5hY3RpdmVFeHBsYW5hdGlvbjtcbiAgICBpZiAoIWV4cCkgcmV0dXJuICcnO1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmQgaW50ZXJhY3RpdmVcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1tb2RhbD1cInRydWVcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+JHtleHAuYmFkZ2V9PC9zcGFuPlxuICAgICAgICAgIDxoMj4ke2V4cC50aXRsZX08L2gyPlxuICAgICAgICAgIDxwPiR7ZXhwLmJvZHl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWFsLXdvcmxkLWJveFwiPlxuICAgICAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIENvbm5lY3Rpb246PC9zdHJvbmc+ICR7ZXhwLnJlYWxXb3JsZEV4YW1wbGV9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1kaXNtaXNzLWV4cFwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkdvdCBJdDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdsb3NzYXJ5TW9kYWwoKTogc3RyaW5nIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUuZ2xvc3NhcnlPcGVuKSByZXR1cm4gJyc7XG4gICAgY29uc3QgaXRlbXMgPSBHTE9TU0FSWS5tYXAoXG4gICAgICAoZykgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2cudGVybX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Zy5kZWZpbml0aW9ufTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYFxuICAgICkuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGludGVyYWN0aXZlXCIgcm9sZT1cImRpYWxvZ1wiIGFyaWEtbW9kYWw9XCJ0cnVlXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC1iYWRnZVwiPlBsYWluLUxhbmd1YWdlIERpY3Rpb25hcnk8L3NwYW4+XG4gICAgICAgICAgPGgyPkVtcGF0aHkgJmFtcDsgRGlwbG9tYWN5IFRlcm1zPC9oMj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBmbGV4LWRpcmVjdGlvbjpjb2x1bW47IGdhcDoxMHB4O1wiPlxuICAgICAgICAgICAgJHtpdGVtc31cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNsb3NlLWdsb3NzYXJ5XCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+Q2xvc2UgVGVybXM8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTaWduZWRNb2RhbCgpOiBzdHJpbmcge1xuICAgIGlmICghdGhpcy5zdGF0ZS50cmVhdHlTaWduZWQpIHJldHVybiAnJztcbiAgICBjb25zdCBtID0gdGhpcy5zdGF0ZS5jb21wdXRlTWV0cmljcygpO1xuICAgIGNvbnN0IHF1b3RlcyA9IFNUQUtFSE9MREVSX09SREVSLm1hcCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IGNmZyA9IFNUQUtFSE9MREVSU1tpZF07XG4gICAgICBjb25zdCBzbSA9IG0uc3Rha2Vob2xkZXJzW2lkXTtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGdhcDoxMHB4OyBhbGlnbi1pdGVtczpjZW50ZXI7IGJhY2tncm91bmQ6cmdiYSgyNTUsMjU1LDI1NSwwLjA0KTsgcGFkZGluZzo5cHggMTFweDsgYm9yZGVyLXJhZGl1czoxMnB4O1wiPlxuICAgICAgICAgIDxpbWcgc3JjPVwiJHtjZmcucG9ydHJhaXRVcmx9XCIgYWx0PVwiJHtjZmcubmFtZX1cIiBzdHlsZT1cIndpZHRoOjQ2cHg7IGhlaWdodDo0NnB4OyBib3JkZXItcmFkaXVzOjUwJTsgYm9yZGVyOjJweCBzb2xpZCAke2NmZy5jb2xvcn07IG9iamVjdC1maXQ6Y292ZXI7IGZsZXgtc2hyaW5rOjA7XCIgLz5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEzcHg7IGxpbmUtaGVpZ2h0OjEuMzg7XCI+XG4gICAgICAgICAgICA8c3Ryb25nIHN0eWxlPVwiY29sb3I6JHtjZmcuY29sb3J9O1wiPiR7Y2ZnLm5hbWV9ICgke3NtLmRpZ25pdHlQY3R9JSBEaWduaXR5IFx1MjAyMiAke3NtLndhdGVyQWxsb2NhdGVkfSBXVSk8L3N0cm9uZz5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJjb2xvcjp2YXIoLS1jcmVhbSk7XCI+XHUyMDFDJHtjZmcuc2lnbmVkUXVvdGV9XHUyMDFEPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmQgaW50ZXJhY3RpdmVcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1tb2RhbD1cInRydWVcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+V2luLVdpbiBBZ3JlZW1lbnQgUmF0aWZpZWQgXHUyNjA1PC9zcGFuPlxuICAgICAgICAgIDxoMj5TdW5jcmVzdCBWYWxsZXkgV2F0ZXIgQ29tcGFjdDwvaDI+XG4gICAgICAgICAgPHA+XG4gICAgICAgICAgICBCeSBzdGVwcGluZyBpbnRvIGV2ZXJ5IGNoYWlyIGZpcnN0LCB5b3UgdHVybmVkIGEgMTAwLXVuaXQgZHJvdWdodCBjb25mbGljdCBpbnRvIGFcbiAgICAgICAgICAgIDxzdHJvbmc+JHttLmVmZmVjdGl2ZVdhdGVyUG9vbH0tdW5pdCBjb29wZXJhdGl2ZSBzeXN0ZW08L3N0cm9uZz4gd2l0aFxuICAgICAgICAgICAgPHN0cm9uZz4ke20uY29tbXVuaXR5VHJ1c3R9JSBDb21tdW5pdHkgVHJ1c3Q8L3N0cm9uZz4gYW5kIGFuIEVtcGF0aHkgU2NvcmUgb2ZcbiAgICAgICAgICAgIDxzdHJvbmc+JHt0aGlzLnN0YXRlLmVtcGF0aHlTY29yZX08L3N0cm9uZz4hXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGZsZXgtZGlyZWN0aW9uOmNvbHVtbjsgZ2FwOjhweDtcIj5cbiAgICAgICAgICAgICR7cXVvdGVzfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWFsLXdvcmxkLWJveFwiPlxuICAgICAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIFRha2Vhd2F5Ojwvc3Ryb25nPiBJbiByZWFsIHRvd25zLCBzY2hvb2xzLCBhbmQgd2F0ZXJzaGVkcywgbGFzdGluZyBwZWFjZSByYXJlbHkgY29tZXMgZnJvbSBmb3JjaW5nIG9uZSBzaWRlIHRvIGxvc2UuIExpc3RlbmluZyB0byBldmVyeSBjb25zdHJhaW50IHJldmVhbHMgc2hhcmVkIGRlc2lnbnMgd2hlcmUgbmVpZ2hib3JzIGhlbHAgZWFjaCBvdGhlciB0aHJpdmUuXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1wbGF5LWFnYWluXCIgY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICBQbGF5IEFnYWluIC8gVHJ5IEFub3RoZXIgRGVzaWduXG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2sgPSAoKSA9PiB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5zdGF0ZS5zZXRHbG9zc2FyeU9wZW4odHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tY2xvc2UtZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXRlLnNldEdsb3NzYXJ5T3BlbihmYWxzZSk7XG4gICAgfSk7XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tdHV0b3JpYWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIHRoaXMuc3RhdGUucmVvcGVuVHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1tdXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXR1dC1uZXh0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICB0aGlzLnN0YXRlLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXR1dC1za2lwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICB0aGlzLnN0YXRlLmNvbXBsZXRlVHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1jbG9zZS1wYW5lbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhdGUuc2VsZWN0Q2hhaXIobnVsbCk7XG4gICAgfSk7XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tZGlzbWlzcy1leHAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXRlLmRpc21pc3NFeHBsYW5hdGlvbigpO1xuICAgIH0pO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXBsYXktYWdhaW4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIHRoaXMuc3RhdGUucmVzdGFydCgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgbmV4dEJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2J0bi1uZXh0LWNoYWlyJyk7XG4gICAgbmV4dEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIGNvbnN0IHRhcmdldCA9IG5leHRCdG4uZGF0YXNldC5uZXh0IGFzIFN0YWtlaG9sZGVySWQgfCAndGFibGUnIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKHRhcmdldCkgdGhpcy5zdGF0ZS5zZWxlY3RDaGFpcih0YXJnZXQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1xdWljay1jaGFpcl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdW5sb2NrKCk7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IGJ0bi5kYXRhc2V0LnF1aWNrQ2hhaXIgYXMgU3Rha2Vob2xkZXJJZCB8ICd0YWJsZSc7XG4gICAgICAgIHRoaXMuc3RhdGUuc2VsZWN0Q2hhaXIodGFyZ2V0KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1kZWNpc2lvbl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdW5sb2NrKCk7XG4gICAgICAgIGNvbnN0IGNoYWlyID0gYnRuLmRhdGFzZXQuY2hhaXIgYXMgU3Rha2Vob2xkZXJJZDtcbiAgICAgICAgY29uc3QgZGVjID0gYnRuLmRhdGFzZXQuZGVjaXNpb24hO1xuICAgICAgICBjb25zdCBjaG9pY2UgPSBidG4uZGF0YXNldC5jaG9pY2UhO1xuICAgICAgICB0aGlzLnN0YXRlLm1ha2VEZWNpc2lvbihjaGFpciwgZGVjLCBjaG9pY2UpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXRhYl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdGFiID0gYnRuLmRhdGFzZXQudGFiIGFzICdsZWRnZXInIHwgJ2NvbXBhY3QnO1xuICAgICAgICB0aGlzLnN0YXRlLnNldFRyZWF0eVRhYih0YWIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MSW5wdXRFbGVtZW50PignW2RhdGEtYWxsb2Mtc2xpZGVyXScpLmZvckVhY2goKGlucHV0KSA9PiB7XG4gICAgICBpbnB1dC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBpbnB1dC5kYXRhc2V0LmFsbG9jU2xpZGVyIGFzIFN0YWtlaG9sZGVySWQ7XG4gICAgICAgIHRoaXMuc3RhdGUuc2V0QWxsb2NhdGlvbihpZCwgTnVtYmVyKGlucHV0LnZhbHVlKSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtYWxsb2Mtc3RlcF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5hbGxvY1N0ZXAgYXMgU3Rha2Vob2xkZXJJZDtcbiAgICAgICAgY29uc3QgZGVsdGEgPSBOdW1iZXIoYnRuLmRhdGFzZXQuZGVsdGEgPz8gMCk7XG4gICAgICAgIHRoaXMuc3RhdGUuc2V0QWxsb2NhdGlvbihpZCwgdGhpcy5zdGF0ZS5hbGxvY2F0aW9uc1tpZF0gKyBkZWx0YSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtcG9saWN5XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LnBvbGljeSE7XG4gICAgICAgIHRoaXMuc3RhdGUudG9nZ2xlUG9saWN5KGlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc2lnbi10cmVhdHknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIHRoaXMuc3RhdGUuc2lnblRyZWF0eSgpO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxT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QUFBQSxJQUNuQztBQUNBLDBCQUFzQixXQUFXO0FBR2pDLFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixlQUFPLFVBQVUsWUFBWTtBQUFBLE1BQy9CO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGtCQUFVLElBQUksT0FBTztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxRQUFRO0FBQ04sa0JBQVUsTUFBTTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asa0JBQVUsT0FBTztBQUFBLE1BQ25CO0FBQUEsTUFDQSxZQUFZO0FBQ1Ysa0JBQVUsVUFBVTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxZQUFZLE9BQWdDO0FBQzFDLGtCQUFVLFlBQVksS0FBSztBQUFBLE1BQzdCO0FBQUEsTUFDQSxtQkFBbUI7QUFDakIsa0JBQVUsaUJBQWlCO0FBQUEsTUFDN0I7QUFBQSxNQUNBLGNBQWMsSUFBbUIsT0FBZTtBQUM5QyxrQkFBVSxjQUFjLElBQUksS0FBSztBQUFBLE1BQ25DO0FBQUEsTUFDQSxhQUFhLFVBQWtCO0FBQzdCLGtCQUFVLGFBQWEsUUFBUTtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxhQUFhO0FBQ1gsZUFBTyxVQUFVLFdBQVc7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsVUFBVTtBQUNSLGtCQUFVLFFBQVE7QUFBQSxNQUNwQjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
