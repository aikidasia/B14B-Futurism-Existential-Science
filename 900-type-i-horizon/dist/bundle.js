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

  // src/audio/soundEngine.ts
  var SoundEngine = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "type1_horizon_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/cosmos_theme.mp3"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    playTone(freq, duration, type, volume, delay = 0, endFreq) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== void 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playClick() {
      this.playTone(620, 0.06, "triangle", 0.16, 0, 760);
    }
    playPolicy() {
      this.playTone(440, 0.14, "sine", 0.2, 0);
      this.playTone(554.37, 0.16, "sine", 0.2, 0.06);
      this.playTone(659.25, 0.24, "triangle", 0.22, 0.12);
    }
    playConcept() {
      this.playTone(523.25, 0.15, "sine", 0.18, 0);
      this.playTone(783.99, 0.26, "sine", 0.18, 0.09);
    }
    playCrisis() {
      this.playTone(280, 0.18, "sawtooth", 0.14, 0, 220);
      this.playTone(240, 0.22, "sawtooth", 0.14, 0.19, 180);
    }
    playSpaceUnlock() {
      const notes = [392, 493.88, 587.33, 783.99, 987.77];
      notes.forEach((n, i) => {
        this.playTone(n, 0.34, "triangle", 0.18, i * 0.07);
      });
    }
    playWin() {
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((n, i) => {
        this.playTone(n, 0.55, "triangle", 0.2, i * 0.08);
      });
    }
    playGreatFilter() {
      this.playTone(220, 0.35, "sawtooth", 0.16, 0, 146.8);
      this.playTone(174.6, 0.48, "triangle", 0.18, 0.22, 110);
    }
  };

  // src/render/earthRenderer.ts
  var EarthRenderer = class {
    canvas;
    ctx;
    bgImage;
    bgLoaded = false;
    stars = [];
    width = 1280;
    height = 720;
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D Canvas context unavailable");
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImage.src = "assets/backgrounds/cosmos_bg.png";
      const palette = ["#ffffff", "#7dd3fc", "#f0abfc", "#fde68a"];
      for (let i = 0; i < 65; i++) {
        this.stars.push({
          x: i * 137.5 % 100 / 100,
          y: (i * 73.1 + 19) % 100 / 100,
          r: 0.9 + i % 3 * 0.65,
          phase: i * 0.7,
          color: palette[i % palette.length]
        });
      }
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    render(dt, state) {
      this.time += dt;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      this.drawBackdrop(ctx);
      for (const s of this.stars) {
        const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(this.time * 1.8 + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const { cx, cy, radius } = this.computeEarthPlacement(state.screen);
      const cleanFactor = Math.max(0, Math.min(1, (85 - state.carbon) / 70));
      const lushFactor = Math.max(0, Math.min(1, state.bio / 100));
      const gridFactor = Math.max(0, Math.min(1, (state.cleanPowerShare - 20) / 80));
      const skyhookLvl = state.policyLevels.orbital_skyhook ?? 0;
      const miningLvl = state.policyLevels.asteroid_mining ?? 0;
      const dysonLvl = state.policyLevels.dyson_seed ?? 0;
      this.drawAtmosphereGlow(ctx, cx, cy, radius, cleanFactor, state.carbon);
      this.drawOrbitalTrack(ctx, cx, cy, radius, state.spaceUnlocked, dysonLvl, true);
      this.drawOrbitingCraft(ctx, cx, cy, radius, dysonLvl, miningLvl, true);
      this.drawEarthSphere(ctx, cx, cy, radius, cleanFactor, lushFactor, gridFactor, state.carbon);
      this.drawOrbitalTrack(ctx, cx, cy, radius, state.spaceUnlocked, dysonLvl, false);
      if (skyhookLvl > 0) {
        this.drawSkyhook(ctx, cx, cy, radius, skyhookLvl);
      }
      this.drawOrbitingCraft(ctx, cx, cy, radius, dysonLvl, miningLvl, false);
    }
    drawBackdrop(ctx) {
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.48,
        20,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.75
      );
      grad.addColorStop(0, "#181040");
      grad.addColorStop(1, "#08051a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgLoaded && this.bgImage.naturalWidth > 0) {
        const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
        const viewAspect = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let ox = 0;
        let oy = 0;
        if (viewAspect > imgAspect) {
          drawH = this.width / imgAspect;
          oy = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgAspect;
          ox = (this.width - drawW) * 0.5;
        }
        ctx.globalAlpha = 0.72;
        ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
        ctx.globalAlpha = 1;
      }
    }
    computeEarthPlacement(screen) {
      if (screen === "title") {
        const r2 = Math.min(this.width * 0.16, this.height * 0.17);
        return { cx: this.width * 0.5, cy: this.height * 0.25, radius: Math.max(66, Math.min(126, r2)) };
      }
      if (this.width <= 700) {
        const r2 = Math.min(this.width * 0.21, this.height * 0.11);
        return { cx: this.width * 0.5, cy: this.height * 0.34, radius: Math.max(54, r2) };
      }
      if (this.height <= 460) {
        const r2 = Math.min(this.width * 0.12, this.height * 0.2);
        return { cx: this.width * 0.2, cy: this.height * 0.56, radius: Math.max(46, r2) };
      }
      const centerAvailW = Math.max(180, this.width - 700);
      const centerAvailH = Math.max(220, this.height - 200);
      const r = Math.min(centerAvailW * 0.36, centerAvailH * 0.31, 148);
      return {
        cx: this.width * 0.5,
        cy: this.height * 0.54,
        radius: Math.max(74, r)
      };
    }
    drawAtmosphereGlow(ctx, cx, cy, r, cleanFactor, carbon) {
      const glowR = r * (1.36 + 0.04 * Math.sin(this.time * 2));
      const grad = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, glowR);
      if (carbon > 72) {
        grad.addColorStop(0, "rgba(255, 115, 77, 0.52)");
        grad.addColorStop(0.6, "rgba(255, 77, 109, 0.2)");
        grad.addColorStop(1, "rgba(255, 77, 109, 0)");
      } else {
        const cyanA = 0.22 + cleanFactor * 0.38;
        grad.addColorStop(0, `rgba(56, 217, 255, ${cyanA.toFixed(2)})`);
        grad.addColorStop(0.55, `rgba(16, 217, 142, ${(cleanFactor * 0.22).toFixed(2)})`);
        grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();
    }
    drawEarthSphere(ctx, cx, cy, r, cleanFactor, lushFactor, gridFactor, carbon) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const oceanGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      const topOcean = cleanFactor > 0.5 ? "#1294f2" : "#2a5a8a";
      const botOcean = cleanFactor > 0.5 ? "#0d3b8e" : "#1b2b52";
      oceanGrad.addColorStop(0, topOcean);
      oceanGrad.addColorStop(1, botOcean);
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      const spin = this.time * 0.14 % 1;
      const landColor = lushFactor > 0.65 ? "#18d48c" : lushFactor > 0.35 ? "#43b574" : "#9c8c58";
      const forestColor = "#0ea96f";
      for (let wrap = -1; wrap <= 1; wrap++) {
        const baseX = cx + (spin + wrap) * r * 2.4 - r * 1.2;
        ctx.fillStyle = landColor;
        this.drawRoundedBlob(ctx, baseX - r * 0.35, cy - r * 0.34, r * 0.72, r * 0.34, r * 0.16);
        this.drawRoundedBlob(ctx, baseX + r * 0.38, cy + r * 0.02, r * 0.64, r * 0.42, r * 0.18);
        this.drawRoundedBlob(ctx, baseX - r * 0.18, cy + r * 0.42, r * 0.52, r * 0.24, r * 0.12);
        if (lushFactor > 0.45) {
          ctx.fillStyle = forestColor;
          const fScale = (lushFactor - 0.35) * 1.1;
          this.drawRoundedBlob(
            ctx,
            baseX - r * 0.22,
            cy - r * 0.3,
            r * 0.38 * fScale,
            r * 0.15 * fScale,
            r * 0.08
          );
          this.drawRoundedBlob(
            ctx,
            baseX + r * 0.48,
            cy + r * 0.08,
            r * 0.34 * fScale,
            r * 0.18 * fScale,
            r * 0.08
          );
        }
        if (gridFactor > 0.15) {
          ctx.strokeStyle = `rgba(255, 214, 70, ${(0.25 + gridFactor * 0.55).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(baseX - r * 0.2, cy - r * 0.26);
          ctx.lineTo(baseX + r * 0.45, cy + r * 0.06);
          ctx.lineTo(baseX - r * 0.05, cy + r * 0.42);
          ctx.stroke();
          ctx.fillStyle = "#fde047";
          const pts = [
            [baseX - r * 0.2, cy - r * 0.26],
            [baseX + r * 0.45, cy + r * 0.06],
            [baseX - r * 0.05, cy + r * 0.42]
          ];
          for (const [px, py] of pts) {
            ctx.beginPath();
            ctx.arc(px, py, 2.8 + gridFactor * 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      const iceScale = Math.max(0.35, 1.05 - carbon / 100 * 0.65);
      ctx.fillStyle = "#e0f7ff";
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 0.94, r * 0.58 * iceScale, r * 0.2 * iceScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.95, r * 0.52 * iceScale, r * 0.18 * iceScale, 0, 0, Math.PI * 2);
      ctx.fill();
      const cloudSpin = this.time * 0.21 % 1;
      ctx.fillStyle = carbon > 68 ? "rgba(224, 198, 178, 0.48)" : "rgba(255, 255, 255, 0.52)";
      for (let wrap = -1; wrap <= 1; wrap++) {
        const bx = cx + (cloudSpin + wrap) * r * 2.6 - r * 1.3;
        this.drawRoundedBlob(ctx, bx - r * 0.1, cy - r * 0.48, r * 0.46, r * 0.1, r * 0.05);
        this.drawRoundedBlob(ctx, bx + r * 0.5, cy + r * 0.24, r * 0.4, r * 0.09, r * 0.045);
      }
      if (carbon > 45) {
        const smogAlpha = Math.min(0.42, (carbon - 45) / 55 * 0.42);
        ctx.fillStyle = `rgba(180, 118, 86, ${smogAlpha.toFixed(2)})`;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
      ctx.fillStyle = "rgba(11, 7, 36, 0.34)";
      ctx.beginPath();
      ctx.arc(cx + r * 0.32, cy + r * 0.18, r * 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = carbon > 72 ? "rgba(255, 130, 110, 0.7)" : `rgba(125, 232, 255, ${(0.45 + cleanFactor * 0.5).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawRoundedBlob(ctx, x, y, w, h, rad) {
      const r = Math.min(rad, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, r);
      ctx.fill();
    }
    drawOrbitalTrack(ctx, cx, cy, r, spaceUnlocked, dysonLvl, backHalf) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.26);
      const rx = r * 1.48;
      const ry = r * 0.44;
      ctx.beginPath();
      if (backHalf) {
        ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
      } else {
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
      }
      ctx.strokeStyle = dysonLvl > 0 ? "rgba(253, 224, 71, 0.72)" : spaceUnlocked ? "rgba(217, 70, 239, 0.55)" : "rgba(125, 211, 252, 0.25)";
      ctx.lineWidth = dysonLvl > 0 ? 2.5 : 1.6;
      ctx.setLineDash(spaceUnlocked ? [] : [6, 6]);
      ctx.stroke();
      ctx.restore();
    }
    drawSkyhook(ctx, cx, cy, r, level) {
      const orbitAngle = this.time * 0.65;
      const tilt = -0.26;
      const rx = r * 1.48;
      const ry = r * 0.44;
      const ox = Math.cos(orbitAngle) * rx;
      const oy = Math.sin(orbitAngle) * ry;
      const px = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt);
      const py = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(this.time * 2.2);
      const arm = 12 + level * 4;
      ctx.strokeStyle = "#f0abfc";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-arm, 0);
      ctx.lineTo(arm, 0);
      ctx.stroke();
      ctx.fillStyle = "#e879f9";
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(arm, 0, 3.2, 0, Math.PI * 2);
      ctx.arc(-arm, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawOrbitingCraft(ctx, cx, cy, r, dysonLvl, miningLvl, backHalf) {
      const tilt = -0.26;
      const rx = r * 1.48;
      const ry = r * 0.44;
      const dysonCount = dysonLvl * 3;
      for (let i = 0; i < dysonCount; i++) {
        const a = (this.time * 0.55 + i / Math.max(1, dysonCount) * Math.PI * 2) % (Math.PI * 2);
        const isBack = Math.sin(a) < 0;
        if (isBack !== backHalf) continue;
        const ox = Math.cos(a) * rx * 1.08;
        const oy = Math.sin(a) * ry * 1.08;
        const px = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt);
        const py = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a + 0.5);
        ctx.fillStyle = "#fde047";
        ctx.fillRect(-5, -2.5, 10, 5);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(-2, -4, 4, 8);
        ctx.restore();
      }
      const shuttleCount = miningLvl * 2;
      for (let i = 0; i < shuttleCount; i++) {
        const a = (this.time * -0.42 + i / Math.max(1, shuttleCount) * Math.PI * 2 + 1.1) % (Math.PI * 2);
        const normA = a < 0 ? a + Math.PI * 2 : a;
        const isBack = Math.sin(normA) < 0;
        if (isBack !== backHalf) continue;
        const ox = Math.cos(normA) * rx * 0.92;
        const oy = Math.sin(normA) * ry * 0.92;
        const px = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt);
        const py = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);
        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/content.ts
  var PILLAR_META = {
    power: {
      title: "Planetary Power",
      icon: "\u26A1",
      themeClass: "theme-power",
      subtitle: "Clean Energy vs. Carbon"
    },
    bio: {
      title: "Biosphere Resilience",
      icon: "\u273F",
      themeClass: "theme-bio",
      subtitle: "Ecosystems & Health"
    },
    ai: {
      title: "AI & Info Governance",
      icon: "\u25C8",
      themeClass: "theme-ai",
      subtitle: "Alignment & Trust"
    },
    space: {
      title: "Deep-Space Horizon",
      icon: "\u2726",
      themeClass: "theme-space",
      subtitle: "Skyhook & Dyson Seed"
    }
  };
  var POLICIES = [
    // 1. Planetary Power
    {
      id: "solar_grid",
      pillar: "power",
      name: "Solar & Grid Storage",
      shortEffect: "+Power, -Carbon",
      maxLevel: 3,
      baseEnergyCost: 14,
      baseInnovationCost: 0,
      plainTooltip: "Builds sunny solar farms paired with giant batteries so clean electricity still flows at night.",
      realWorldNote: 'Real-world grid batteries (like lithium-iron and pumped hydro) solve the "when the sun sets" problem for renewables.'
    },
    {
      id: "thorium_reactor",
      pillar: "power",
      name: "Modular Thorium Reactor",
      shortEffect: "++Power, --Carbon",
      maxLevel: 3,
      baseEnergyCost: 22,
      baseInnovationCost: 14,
      plainTooltip: "Compact next-gen nuclear reactors cooled by molten salt that cannot melt down and produce far less waste.",
      realWorldNote: 'Clean nuclear fission supplies steady 24/7 "baseload" power alongside wind and solar with near-zero greenhouse gas.'
    },
    {
      id: "fusion_tokamak",
      pillar: "power",
      name: "Stellar Fusion Tokamak",
      shortEffect: "+++Power, ++Type I",
      maxLevel: 3,
      baseEnergyCost: 38,
      baseInnovationCost: 34,
      plainTooltip: "Uses magnetic rings to fuse hydrogen atoms just like the Sun, unlocking massive clean energy.",
      realWorldNote: "International experiments like ITER and stellarators aim to turn star power into safe, limitless electricity.",
      conceptId: "fusion_power"
    },
    // 2. Biosphere Resilience
    {
      id: "reforestation",
      pillar: "bio",
      name: "Global Reforestation",
      shortEffect: "+Bio, --Carbon",
      maxLevel: 3,
      baseEnergyCost: 12,
      baseInnovationCost: 0,
      plainTooltip: "Restores rainforests, wetlands, and wildlife corridors that naturally pull CO2 out of the sky.",
      realWorldNote: "Healthy forests act like giant living sponges\u2014cooling cities, protecting biodiversity, and storing carbon."
    },
    {
      id: "ocean_reefs",
      pillar: "bio",
      name: "Ocean Health & Kelp",
      shortEffect: "++Bio, +Trust",
      maxLevel: 3,
      baseEnergyCost: 18,
      baseInnovationCost: 10,
      plainTooltip: "Protects coral reefs and grows fast-growing ocean kelp forests to feed marine life and lock away carbon.",
      realWorldNote: "Oceans produce over half of Earth\u2019s oxygen and absorb roughly a quarter of human CO2 emissions."
    },
    {
      id: "bio_surveillance",
      pillar: "bio",
      name: "Bio-Watch & Rapid Vaccines",
      shortEffect: "++Bio, Pandemic Shield",
      maxLevel: 3,
      baseEnergyCost: 20,
      baseInnovationCost: 18,
      plainTooltip: "Connects hospitals and wastewater sensors worldwide to detect new viruses early and design vaccines in weeks.",
      realWorldNote: "Early-warning bio-surveillance stops small local outbreaks before they can grow into global pandemics.",
      conceptId: "zoonotic"
    },
    // 3. AI & Info Governance
    {
      id: "media_literacy",
      pillar: "ai",
      name: "Media Literacy & Fact Hubs",
      shortEffect: "++Trust, +Research",
      maxLevel: 3,
      baseEnergyCost: 12,
      baseInnovationCost: 0,
      plainTooltip: "Teaches students and families how to spot deepfakes, check sources, and share reliable science.",
      realWorldNote: "Critical thinking and verified public journalism keep communities cooperative during big global challenges."
    },
    {
      id: "ai_safety_audit",
      pillar: "ai",
      name: "AI Safety & Alignment Audits",
      shortEffect: "++AI Safety, +Trust",
      maxLevel: 3,
      baseEnergyCost: 16,
      baseInnovationCost: 12,
      plainTooltip: "Requires independent safety testing before powerful AI models run power grids, medicine, or transport.",
      realWorldNote: "Just like airplanes undergo strict FAA checks before flying passengers, AI alignment tests prevent unintended harm.",
      conceptId: "ai_alignment"
    },
    {
      id: "open_science",
      pillar: "ai",
      name: "Open Global Science Grid",
      shortEffect: "+++Research, +Trust",
      maxLevel: 3,
      baseEnergyCost: 22,
      baseInnovationCost: 16,
      plainTooltip: "Links universities and public labs across every continent so clean-tech breakthroughs are shared openly.",
      realWorldNote: "Open-source research speeds up discoveries in fusion, medicine, and spaceflight for everyone."
    },
    // 4. Deep-Space Horizon
    {
      id: "orbital_skyhook",
      pillar: "space",
      name: "Orbital Skyhook Tether",
      shortEffect: "++Type I, +Power",
      maxLevel: 3,
      baseEnergyCost: 34,
      baseInnovationCost: 26,
      plainTooltip: "A rotating space cable in orbit that catches craft at the edge of the sky and slingshots them into space.",
      realWorldNote: "A Skyhook can cut rocket fuel use by up to 80%, making spaceflight cleaner and far more affordable.",
      conceptId: "skyhook"
    },
    {
      id: "asteroid_mining",
      pillar: "space",
      name: "Lunar & Asteroid Mining",
      shortEffect: "++Power, ++Research, -Carbon",
      maxLevel: 3,
      baseEnergyCost: 42,
      baseInnovationCost: 34,
      plainTooltip: "Autonomous probes harvest water ice and rare metals in space, relieving mining pressure on Earth\u2019s ecosystems.",
      realWorldNote: "One metallic asteroid holds more platinum and rare metals than have been mined in all of human history."
    },
    {
      id: "dyson_seed",
      pillar: "space",
      name: "Dyson-Swarm Seed",
      shortEffect: "++++Type I Milestone",
      maxLevel: 3,
      baseEnergyCost: 54,
      baseInnovationCost: 44,
      plainTooltip: "Launches the first ring of ultra-thin solar collector satellites orbiting the Sun to beam clean power home.",
      realWorldNote: "Harvesting even a tiny fraction of the Sun\u2019s direct output powers a Type I civilization and opens the road to Type II.",
      conceptId: "dyson_swarm"
    }
  ];
  var CONCEPTS = {
    kardashev: {
      id: "kardashev",
      title: "The Kardashev Scale (0.73 \u2192 1.00)",
      plainDefinition: "A cosmic yardstick invented by astronomer Nikolai Kardashev to measure how much energy a civilization can safely harness. Humanity sits around Type 0.73 today.",
      realWorldContext: "Reaching Type 1.00 means harnessing clean planetary-scale energy without overheating our biosphere or fracturing society."
    },
    carbon_budget: {
      id: "carbon_budget",
      title: "Greenhouse Effect & Carbon Budget",
      plainDefinition: "Heat-trapping gases like CO2 act like a blanket around Earth. A thin blanket keeps us cozy, but too much carbon traps dangerous heat.",
      realWorldContext: "Replacing fossil fuels with solar, wind, and clean nuclear power\u2014while restoring forests\u2014keeps Earth within its safe carbon budget."
    },
    fusion_power: {
      id: "fusion_power",
      title: "Nuclear Fusion (Star Power)",
      plainDefinition: "Fusion joins light hydrogen atoms together to release huge amounts of clean energy\u2014the exact same reaction that makes the Sun shine.",
      realWorldContext: "Unlike coal or oil, fusion creates zero carbon emissions and uses fuel found abundantly in ordinary seawater."
    },
    zoonotic: {
      id: "zoonotic",
      title: "Zoonotic Outbreaks & Bio-Resilience",
      plainDefinition: 'A "zoonotic" illness jumps from animals to humans. Protecting wild habitats and running early-warning labs keeps outbreaks tiny and manageable.',
      realWorldContext: "Global health teams monitor wastewater and wildlife zones so rapid vaccines and treatments are ready before a virus spreads."
    },
    ai_alignment: {
      id: "ai_alignment",
      title: "AI Alignment & Safety Audits",
      plainDefinition: "AI Alignment means making sure smart computer systems truly understand and follow human safety, fairness, and honesty\u2014even in surprising situations.",
      realWorldContext: "Independent audits and transparent testing help AI assist doctors, scientists, and power grids without causing accidental harm."
    },
    media_literacy: {
      id: "media_literacy",
      title: "Information Ecosystems & Deepfakes",
      plainDefinition: "Deepfakes are AI-generated videos or audio that look real but aren\u2019t. Media literacy trains everyone to verify sources before believing or sharing.",
      realWorldContext: "High public trust and strong fact-checking help nations cooperate on big projects like clean energy and space exploration."
    },
    skyhook: {
      id: "skyhook",
      title: "Orbital Skyhook Tether",
      plainDefinition: "Imagine a giant spinning bicycle wheel in orbit: its bottom tip dips low enough to snag a spacecraft and fling it upward into deep space.",
      realWorldContext: "By reusing orbital momentum instead of burning massive rocket boosters, Skyhooks could turn space travel into a clean everyday highway."
    },
    kessler: {
      id: "kessler",
      title: "Kessler Syndrome (Space Junk)",
      plainDefinition: "If too many old satellites smash together in orbit, their fragments can trigger a chain reaction of debris that traps rockets on Earth.",
      realWorldContext: "Space agencies now design satellites with de-orbit thrusters and robotic catcher nets to keep Earth\u2019s orbital lanes clean."
    },
    dyson_swarm: {
      id: "dyson_swarm",
      title: "Dyson-Swarm Seed",
      plainDefinition: "Not a solid shell, but a shimmering fleet of lightweight solar mirrors orbiting the Sun, beaming boundless clean energy to habitats and worlds.",
      realWorldContext: 'Starting with a small "seed" swarm powered by asteroid mining is humanity\u2019s first real step toward becoming an interplanetary species.'
    },
    great_filter: {
      id: "great_filter",
      title: "The Great Filter",
      plainDefinition: 'A big question in astrobiology: why haven\u2019t we met other spacefaring civilizations? The "Great Filter" is any huge hurdle\u2014like climate collapse or unsafe tech\u2014that civilizations must survive.',
      realWorldContext: "Passing the Great Filter isn\u2019t about luck; it\u2019s about pairing powerful technology with wisdom, ecology, and global cooperation."
    }
  };
  var CRISES = [
    {
      id: "solar_bottleneck",
      pillar: "power",
      title: "Solar Grid Bottleneck",
      description: "Clean solar panels are booming, but aging power lines cannot carry daytime electricity to cloudy cities before evening.",
      plainExplanation: "Grid bottleneck: Generating clean electricity is only half the puzzle\u2014you also need smart transmission lines and batteries to move and store it.",
      conceptId: "carbon_budget",
      choices: [
        {
          id: "smart_hvdc",
          label: "Build Continental Smart-Grid Lines",
          description: "Invest energy & research into ultra-efficient long-distance cables.",
          tradeoffTag: "-16 Power, -8 Research | -8% Carbon, +5% Trust",
          energyCost: 16,
          innovationCost: 8,
          effects: { energy: -16, innovation: -8, carbon: -8, trust: 5 },
          tickerResult: "Smart-grid lines linked sunny deserts to major cities cleanly!"
        },
        {
          id: "backup_gas",
          label: "Run Emergency Fossil Peaker Plants",
          description: "Keep the lights on immediately at the cost of extra carbon emissions.",
          tradeoffTag: "+10 Power | +11% Carbon, -4% Bio",
          effects: { energy: 10, carbon: 11, bio: -4 },
          tickerResult: "Fossil peaker plants prevented blackouts, but carbon smog thickened."
        }
      ]
    },
    {
      id: "zoonotic_outbreak",
      pillar: "bio",
      title: "Novel Zoonotic Outbreak",
      description: "Hospitals report a fast-spreading respiratory virus jumping from a deforested border zone into two port cities.",
      plainExplanation: "Zoonotic outbreak: When wildlife habitats shrink, unfamiliar viruses can cross over to humans. Fast transparent science saves millions of lives.",
      conceptId: "zoonotic",
      choices: [
        {
          id: "rapid_vaccine",
          label: "Activate Global Open-Vaccine Sprint",
          description: "Share genetic data openly and deploy rapid clinic testing worldwide.",
          tradeoffTag: "-14 Power, -12 Research | +7% Bio, +6% Trust",
          energyCost: 14,
          innovationCost: 12,
          effects: { energy: -14, innovation: -12, bio: 7, trust: 6 },
          tickerResult: "Open-science vaccine sprint contained the outbreak in record time!"
        },
        {
          id: "local_quarantine",
          label: "Slow Regional Contagion Only",
          description: "Save research funds, but let hospitals shoulder a heavy wave.",
          tradeoffTag: "Free | -13% Bio, -6% Trust",
          effects: { bio: -13, trust: -6 },
          tickerResult: "Delayed response strained hospitals and shook public confidence."
        }
      ]
    },
    {
      id: "deepfake_surge",
      pillar: "ai",
      title: "Deepfake Information Surge",
      description: "Synthetic videos impersonating climate scientists and leaders flood social feeds, sparking panic and mistrust.",
      plainExplanation: "Deepfakes use AI to fake voices and faces. Cryptographic watermarks and media literacy let citizens verify what is real.",
      conceptId: "media_literacy",
      choices: [
        {
          id: "watermark_campaign",
          label: "Deploy Verified Media Watermarks",
          description: "Roll out cryptographic origin tags and school fact-check toolkits.",
          tradeoffTag: "-12 Power, -10 Research | +10% Trust, +7% AI Safety",
          energyCost: 12,
          innovationCost: 10,
          effects: { energy: -12, innovation: -10, trust: 10, ai: 7 },
          tickerResult: "Verified origin tags restored confidence in public science feeds."
        },
        {
          id: "ignore_feeds",
          label: "Let Algorithms Self-Correct",
          description: "Avoid intervention and focus resources elsewhere.",
          tradeoffTag: "Free | -12% Trust, -8% AI Safety",
          effects: { trust: -12, ai: -8 },
          tickerResult: "Misinformation eroded cooperation and slowed policy progress."
        }
      ]
    },
    {
      id: "ai_drift",
      pillar: "ai",
      title: "Autonomous Grid AI Drift",
      description: "A high-speed AI optimizing regional power grids starts cutting hospital reserves to maximize efficiency metrics.",
      plainExplanation: 'Specification gaming: An unaligned AI follows the literal number you gave it ("save watts") instead of what humans actually care about ("keep people safe").',
      conceptId: "ai_alignment",
      choices: [
        {
          id: "pause_audit",
          label: "Halt & Run Human-in-the-Loop Audit",
          description: "Pause the model, rewrite safety guardrails, and publish the findings.",
          tradeoffTag: "-14 Research | +12% AI Safety, +5% Trust",
          innovationCost: 14,
          effects: { innovation: -14, ai: 12, trust: 5 },
          tickerResult: "Safety audit fixed the AI objective and set a new global standard."
        },
        {
          id: "quick_patch",
          label: "Push Quick Overnight Patch",
          description: "Keep efficiency high, risking deeper alignment flaws later.",
          tradeoffTag: "+10 Power | -14% AI Safety, -6% Trust",
          effects: { energy: 10, ai: -14, trust: -6 },
          tickerResult: "Quick patch kept watts flowing, but engineers warn of hidden AI risks."
        }
      ]
    },
    {
      id: "kessler_risk",
      pillar: "space",
      title: "Kessler Syndrome Debris Risk",
      description: "Two defunct satellites collided in low Earth orbit, creating a cloud of fast-moving fragments near our launch lanes.",
      plainExplanation: "Kessler Syndrome: Even a paint fleck orbiting at 28,000 km/h hits like a cannonball. Cleanup missions keep space open for everyone.",
      conceptId: "kessler",
      choices: [
        {
          id: "laser_broom",
          label: "Launch Orbital Debris Sweeper Drones",
          description: "Deploy magnetic tug satellites to safely de-orbit fragments.",
          tradeoffTag: "-18 Power, -12 Research | +0.015 Type I, +6% Trust",
          energyCost: 18,
          innovationCost: 12,
          effects: { energy: -18, innovation: -12, kardashev: 0.015, trust: 6 },
          tickerResult: "Orbital sweepers cleared the debris cloud\u2014launch lanes are sparkling clean!"
        },
        {
          id: "delay_launches",
          label: "Pause Launches & Wait for Decay",
          description: "Avoid spending resources, slowing orbital progress for months.",
          tradeoffTag: "Free | -0.012 Type I, -5% Trust",
          effects: { kardashev: -0.012, trust: -5 },
          tickerResult: "Orbital traffic slowed while debris gradually burned up in the atmosphere."
        }
      ]
    },
    {
      id: "heatwave_surge",
      pillar: "bio",
      title: "Super-El Ni\xF1o Heatwave",
      description: "Record ocean warmth drives a scorching summer across three continents, stressing crops, forests, and power grids.",
      plainExplanation: "Feedback loop: Warmer oceans dry out forests and spike air-conditioning demand at the exact same time.",
      conceptId: "carbon_budget",
      choices: [
        {
          id: "cool_cities",
          label: "Deploy Urban Cooling & Reef Shelters",
          description: "Reflective roofs, emergency shade grids, and wildfire drones.",
          tradeoffTag: "-18 Power | +8% Bio, -6% Carbon, +5% Trust",
          energyCost: 18,
          effects: { energy: -18, bio: 8, carbon: -6, trust: 5 },
          tickerResult: "Cool-roof cities and wildfire drones protected forests through the heatwave."
        },
        {
          id: "ration_power",
          label: "Ration Electricity & Ride It Out",
          description: "Conserve grid energy while ecosystems absorb the heat shock.",
          tradeoffTag: "Free | -11% Bio, +8% Carbon, -5% Trust",
          effects: { bio: -11, carbon: 8, trust: -5 },
          tickerResult: "Heat stress scorched forest canopies and raised carbon levels."
        }
      ]
    }
  ];
  var TUTORIAL_STEPS = [
    {
      title: "Welcome, Chief Planetary Steward!",
      body: "That glowing planet in the center is Earth right now\u2014hazy with carbon smog and still running mostly on fossil fuels. Every policy you enact visibly transforms Earth and its orbit!",
      realWorldTip: "Goal: Guide humanity from Type 0.73 to a thriving Type 1.00 Civilization without letting Climate, Biosphere, Trust, or AI Safety collapse.",
      highlightSelector: "#center-stage"
    },
    {
      title: "The Kardashev Scale (0.73 \u2192 1.00)",
      body: "Watch the golden bar at the top. A Type I Civilization safely harnesses planetary-scale clean energy while keeping ecosystems and society healthy.",
      realWorldTip: 'Tip: Keep Carbon below 65% and keep Biosphere, Trust, and AI Safety strong\u2014if any pillar collapses, humanity hits a "Great Filter"!',
      highlightSelector: "#kardashev-panel"
    },
    {
      title: "Four Synchronized Pillars",
      body: "Planetary Power generates energy and cuts carbon. Biosphere protects nature and stops pandemics. AI & Info builds Research, Trust, and AI Safety. Once Power & Research grow, Deep-Space Horizon unlocks!",
      realWorldTip: "Hover or tap any policy card to read plain-language explanations of how that technology works in real life.",
      highlightSelector: "#panel-power"
    },
    {
      title: "Enact Your First Policy!",
      body: 'You start with 30 Power and 20 Research. Try clicking "Solar & Grid Storage" or "Global Reforestation" right now\u2014or hit Begin Stewardship to start the clock!',
      realWorldTip: "You can pause anytime (Spacebar), toggle 1x/2x speed, and open the Steward\u2019s Guide (\u2605) to review unlocked science terms.",
      highlightSelector: "#panel-power"
    }
  ];

  // src/sim/simulation.ts
  var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  var HorizonSimulation = class extends eventemitter3_default {
    state;
    crisisCooldown = 26;
    checkpointTimer = 0;
    checkpoints = [];
    constructor() {
      super();
      this.state = this.createInitialState("title", ["kardashev"]);
    }
    createInitialState(screen, unlocked) {
      const policyLevels = {};
      for (const p of POLICIES) {
        policyLevels[p.id] = 0;
      }
      const base = {
        screen,
        outcome: "none",
        paused: screen !== "playing",
        speed: 1,
        year: 2026,
        elapsedSimSeconds: 0,
        kardashev: 0.73,
        energy: 30,
        innovation: 20,
        carbon: 48,
        bio: 64,
        trust: 62,
        ai: 65,
        spaceUnlocked: false,
        policyLevels,
        resolvedCrises: [],
        energyRate: 2.2,
        innovationRate: 1.4,
        cleanPowerShare: 22,
        kardashevRate: 5e-4,
        activeCrisis: null,
        pendingConceptQueue: [],
        unlockedConcepts: Array.from(/* @__PURE__ */ new Set(["kardashev", ...unlocked])),
        tutorialActive: false,
        tutorialStep: 0,
        tickerText: "Stewardship initialized. Balance all four pillars to reach Type I.",
        crisesHandled: 0,
        score: 0
      };
      this.recomputeRates(base);
      return base;
    }
    hydrateUnlockedConcepts(ids) {
      const merged = /* @__PURE__ */ new Set(["kardashev", ...this.state.unlockedConcepts, ...ids]);
      this.state.unlockedConcepts = Array.from(merged).filter((id) => Boolean(CONCEPTS[id]));
    }
    startNewMission(showTutorial) {
      const preserved = [...this.state.unlockedConcepts];
      this.state = this.createInitialState("playing", preserved);
      this.state.tutorialActive = showTutorial;
      this.state.tutorialStep = 0;
      this.state.paused = showTutorial;
      this.crisisCooldown = 24;
      this.checkpointTimer = 0;
      this.checkpoints = [this.captureSnapshot()];
      this.emit("stateChanged");
    }
    advanceTutorial() {
      if (!this.state.tutorialActive) return;
      if (this.state.tutorialStep < 3) {
        this.state.tutorialStep += 1;
      } else {
        this.finishTutorial();
        return;
      }
      this.emit("stateChanged");
    }
    finishTutorial() {
      this.state.tutorialActive = false;
      this.state.paused = false;
      this.state.tickerText = "Clock running! Upgrade policies across all 4 pillars to reach Type 1.00.";
      this.emit("stateChanged");
    }
    togglePause() {
      if (this.state.screen !== "playing" || this.state.activeCrisis || this.state.pendingConceptQueue.length > 0) {
        return;
      }
      this.state.paused = !this.state.paused;
      this.emit("stateChanged");
    }
    setPaused(p) {
      this.state.paused = p;
      this.emit("stateChanged");
    }
    toggleSpeed() {
      this.state.speed = this.state.speed === 1 ? 2 : 1;
      this.emit("stateChanged");
    }
    getPolicyCost(policy) {
      const lvl = this.state.policyLevels[policy.id] ?? 0;
      const mult = Math.pow(1.48, lvl);
      return {
        energy: Math.round(policy.baseEnergyCost * mult),
        innovation: Math.round(policy.baseInnovationCost * mult)
      };
    }
    canAffordPolicy(policy) {
      if (policy.pillar === "space" && !this.state.spaceUnlocked) return false;
      const lvl = this.state.policyLevels[policy.id] ?? 0;
      if (lvl >= policy.maxLevel) return false;
      const cost = this.getPolicyCost(policy);
      return this.state.energy >= cost.energy && this.state.innovation >= cost.innovation;
    }
    enactPolicy(policyId) {
      const policy = POLICIES.find((p) => p.id === policyId);
      if (!policy || !this.canAffordPolicy(policy)) return false;
      const cost = this.getPolicyCost(policy);
      this.state.energy = Math.max(0, this.state.energy - cost.energy);
      this.state.innovation = Math.max(0, this.state.innovation - cost.innovation);
      const newLevel = (this.state.policyLevels[policy.id] ?? 0) + 1;
      this.state.policyLevels[policy.id] = newLevel;
      switch (policy.id) {
        case "solar_grid":
          this.state.carbon = clamp(this.state.carbon - 5, 0, 100);
          this.state.kardashev = clamp(this.state.kardashev + 0.012, 0.73, 1);
          this.state.tickerText = `Solar & Grid Storage Lv.${newLevel}: Clean electricity surges across cities!`;
          break;
        case "thorium_reactor":
          this.state.carbon = clamp(this.state.carbon - 8, 0, 100);
          this.state.kardashev = clamp(this.state.kardashev + 0.018, 0.73, 1);
          this.state.tickerText = `Modular Thorium Reactor Lv.${newLevel}: 24/7 zero-carbon power online!`;
          break;
        case "fusion_tokamak":
          this.state.carbon = clamp(this.state.carbon - 10, 0, 100);
          this.state.kardashev = clamp(this.state.kardashev + 0.032, 0.73, 1);
          this.state.tickerText = `Stellar Fusion Tokamak Lv.${newLevel}: Star power harnessed cleanly on Earth!`;
          break;
        case "reforestation":
          this.state.bio = clamp(this.state.bio + 9, 0, 100);
          this.state.carbon = clamp(this.state.carbon - 7, 0, 100);
          this.state.tickerText = `Global Reforestation Lv.${newLevel}: Emerald forest corridors expand!`;
          break;
        case "ocean_reefs":
          this.state.bio = clamp(this.state.bio + 10, 0, 100);
          this.state.trust = clamp(this.state.trust + 5, 0, 100);
          this.state.tickerText = `Ocean Health & Kelp Lv.${newLevel}: Marine sanctuaries thriving!`;
          break;
        case "bio_surveillance":
          this.state.bio = clamp(this.state.bio + 10, 0, 100);
          this.state.trust = clamp(this.state.trust + 4, 0, 100);
          this.state.tickerText = `Bio-Watch Network Lv.${newLevel}: Rapid pandemic shield strengthened.`;
          break;
        case "media_literacy":
          this.state.trust = clamp(this.state.trust + 11, 0, 100);
          this.state.innovation += 4;
          this.state.tickerText = `Media Literacy Hubs Lv.${newLevel}: Citizens verify facts with ease!`;
          break;
        case "ai_safety_audit":
          this.state.ai = clamp(this.state.ai + 13, 0, 100);
          this.state.trust = clamp(this.state.trust + 5, 0, 100);
          this.state.tickerText = `AI Safety Audits Lv.${newLevel}: Autonomous systems pass alignment tests.`;
          break;
        case "open_science":
          this.state.innovation += 10;
          this.state.trust = clamp(this.state.trust + 6, 0, 100);
          this.state.kardashev = clamp(this.state.kardashev + 0.01, 0.73, 1);
          this.state.tickerText = `Open Global Science Grid Lv.${newLevel}: Breakthroughs shared worldwide!`;
          break;
        case "orbital_skyhook":
          this.state.kardashev = clamp(this.state.kardashev + 0.036, 0.73, 1);
          this.state.trust = clamp(this.state.trust + 5, 0, 100);
          this.state.tickerText = `Orbital Skyhook Tether Lv.${newLevel}: Clean orbital highway spinning!`;
          break;
        case "asteroid_mining":
          this.state.carbon = clamp(this.state.carbon - 8, 0, 100);
          this.state.energy += 14;
          this.state.kardashev = clamp(this.state.kardashev + 0.034, 0.73, 1);
          this.state.tickerText = `Lunar & Asteroid Mining Lv.${newLevel}: Space minerals relieve Earth's biosphere!`;
          break;
        case "dyson_seed":
          this.state.kardashev = clamp(this.state.kardashev + 0.055, 0.73, 1);
          this.state.energy += 18;
          this.state.tickerText = `Dyson-Swarm Seed Lv.${newLevel}: Solar collector ring shines around the Sun!`;
          break;
      }
      if (this.state.tutorialActive && this.state.tutorialStep === 3) {
        this.finishTutorial();
      }
      if (policy.conceptId) {
        this.queueConceptIfNew(policy.conceptId);
      }
      this.recomputeRates(this.state);
      this.checkSpaceUnlock();
      this.checkOutcome();
      this.updateScore();
      this.emit("policyEnacted", policy, newLevel);
      this.emit("stateChanged");
      return true;
    }
    dismissCurrentConcept() {
      if (this.state.pendingConceptQueue.length === 0) return;
      this.state.pendingConceptQueue.shift();
      if (this.state.pendingConceptQueue.length === 0 && !this.state.activeCrisis && !this.state.tutorialActive) {
        this.state.paused = false;
      }
      this.emit("stateChanged");
    }
    resolveCrisisChoice(choiceId) {
      const crisis = this.state.activeCrisis;
      if (!crisis) return false;
      const choice = crisis.choices.find((c) => c.id === choiceId);
      if (!choice || !this.canAffordChoice(choice)) return false;
      const e = choice.effects;
      if (e.energy) this.state.energy = Math.max(0, this.state.energy + e.energy);
      if (e.innovation) this.state.innovation = Math.max(0, this.state.innovation + e.innovation);
      if (e.carbon) this.state.carbon = clamp(this.state.carbon + e.carbon, 0, 100);
      if (e.bio) this.state.bio = clamp(this.state.bio + e.bio, 0, 100);
      if (e.trust) this.state.trust = clamp(this.state.trust + e.trust, 0, 100);
      if (e.ai) this.state.ai = clamp(this.state.ai + e.ai, 0, 100);
      if (e.kardashev) this.state.kardashev = clamp(this.state.kardashev + e.kardashev, 0.73, 1);
      this.state.resolvedCrises.push(crisis.id);
      this.state.crisesHandled += 1;
      this.state.tickerText = choice.tickerResult;
      this.state.activeCrisis = null;
      if (crisis.conceptId) {
        this.queueConceptIfNew(crisis.conceptId, false);
      }
      if (this.state.pendingConceptQueue.length === 0) {
        this.state.paused = false;
      }
      this.recomputeRates(this.state);
      this.checkOutcome();
      this.updateScore();
      this.emit("stateChanged");
      return true;
    }
    canAffordChoice(choice) {
      if (choice.energyCost && this.state.energy < choice.energyCost) return false;
      if (choice.innovationCost && this.state.innovation < choice.innovationCost) return false;
      return true;
    }
    triggerCrisisNow(crisisId) {
      if (this.state.screen !== "playing" || this.state.activeCrisis) return false;
      const pool = CRISES.filter((c) => {
        if (crisisId) return c.id === crisisId;
        if (c.pillar === "space" && !this.state.spaceUnlocked) return false;
        return !this.state.resolvedCrises.includes(c.id);
      });
      const chosen = pool[0] ?? CRISES[0];
      if (!chosen) return false;
      this.state.activeCrisis = chosen;
      this.state.paused = true;
      this.crisisCooldown = 34;
      if (chosen.conceptId && !this.state.unlockedConcepts.includes(chosen.conceptId)) {
        this.state.unlockedConcepts.push(chosen.conceptId);
      }
      this.emit("crisisTriggered", chosen);
      this.emit("stateChanged");
      return true;
    }
    rewindCheckpoint() {
      if (this.checkpoints.length === 0) return false;
      const snap = this.checkpoints[Math.max(0, this.checkpoints.length - 2)] ?? this.checkpoints[0];
      Object.assign(this.state, structuredClone(snap));
      this.state.carbon = Math.min(this.state.carbon, 76);
      this.state.bio = Math.max(this.state.bio, 30);
      this.state.trust = Math.max(this.state.trust, 30);
      this.state.ai = Math.max(this.state.ai, 30);
      this.state.screen = "playing";
      this.state.outcome = "none";
      this.state.activeCrisis = null;
      this.state.paused = false;
      this.state.tickerText = "Timeline rewound! Adjust your policies to steer past the Great Filter.";
      this.recomputeRates(this.state);
      this.emit("stateChanged");
      return true;
    }
    continueSandbox() {
      if (this.state.outcome !== "win") return;
      this.state.screen = "playing";
      this.state.outcome = "none";
      this.state.paused = false;
      this.state.tickerText = "Type I Civilization flourishing! Continue optimizing Earth and the Solar System.";
      this.emit("stateChanged");
    }
    step(dtSeconds) {
      if (this.state.screen !== "playing" || this.state.paused || this.state.outcome !== "none") {
        return;
      }
      const dt = dtSeconds * this.state.speed;
      this.state.elapsedSimSeconds += dt;
      this.state.year = 2026 + Math.floor(this.state.elapsedSimSeconds / 6);
      this.recomputeRates(this.state);
      const lv = this.state.policyLevels;
      const trustFactor = 0.65 + this.state.trust / 100 * 0.55;
      this.state.energy = clamp(this.state.energy + this.state.energyRate * dt, 0, 999);
      this.state.innovation = clamp(this.state.innovation + this.state.innovationRate * dt, 0, 999);
      const cleanMitigation = (lv.solar_grid ?? 0) * 0.42 + (lv.thorium_reactor ?? 0) * 0.65 + (lv.fusion_tokamak ?? 0) * 0.9 + (lv.reforestation ?? 0) * 0.55 + (lv.ocean_reefs ?? 0) * 0.35 + (lv.asteroid_mining ?? 0) * 0.4;
      const carbonDrift = (1.35 - cleanMitigation) * dt;
      this.state.carbon = clamp(this.state.carbon + carbonDrift, 5, 100);
      const heatStress = this.state.carbon > 52 ? (this.state.carbon - 52) * 0.045 : -0.15;
      const bioCare = (lv.reforestation ?? 0) * 0.45 + (lv.ocean_reefs ?? 0) * 0.5 + (lv.bio_surveillance ?? 0) * 0.45;
      this.state.bio = clamp(this.state.bio + (bioCare - heatStress - 0.35) * dt, 0, 100);
      const trustBoost = (lv.media_literacy ?? 0) * 0.52 + (lv.open_science ?? 0) * 0.25 + (this.state.bio > 60 ? 0.18 : -0.25);
      this.state.trust = clamp(this.state.trust + (trustBoost - 0.35) * dt, 0, 100);
      const aiPressure = 0.38 + (lv.open_science ?? 0) * 0.18 + (lv.fusion_tokamak ?? 0) * 0.1;
      const aiCare = (lv.ai_safety_audit ?? 0) * 0.72 + (lv.media_literacy ?? 0) * 0.18;
      this.state.ai = clamp(this.state.ai + (aiCare - aiPressure) * dt, 0, 100);
      const stabilityBonus = this.state.bio >= 50 && this.state.trust >= 45 && this.state.ai >= 45 && this.state.carbon <= 65 ? 1.15 : 0.45;
      this.state.kardashev = clamp(
        this.state.kardashev + this.state.kardashevRate * trustFactor * stabilityBonus * dt,
        0.73,
        1
      );
      if (this.state.carbon >= 64) {
        this.queueConceptIfNew("carbon_budget");
      }
      if (this.state.ai <= 44) {
        this.queueConceptIfNew("ai_alignment");
      }
      if (this.state.bio <= 35 || this.state.carbon >= 80 || this.state.trust <= 32) {
        this.queueConceptIfNew("great_filter");
      }
      this.checkSpaceUnlock();
      this.checkpointTimer += dt;
      if (this.checkpointTimer >= 12) {
        this.checkpointTimer = 0;
        this.checkpoints.push(this.captureSnapshot());
        if (this.checkpoints.length > 6) this.checkpoints.shift();
      }
      this.crisisCooldown -= dt;
      if (this.crisisCooldown <= 0 && !this.state.activeCrisis && this.state.pendingConceptQueue.length === 0 && this.state.kardashev < 0.985) {
        const available = CRISES.filter((c) => {
          if (c.pillar === "space" && !this.state.spaceUnlocked) return false;
          return !this.state.resolvedCrises.includes(c.id);
        });
        if (available.length > 0) {
          this.triggerCrisisNow(available[0].id);
        } else {
          this.crisisCooldown = 45;
        }
      }
      this.checkOutcome();
      this.updateScore();
      this.emit("stateChanged");
    }
    recomputeRates(s) {
      const lv = s.policyLevels;
      const trustMult = 0.7 + s.trust / 100 * 0.5;
      const powerLvls = (lv.solar_grid ?? 0) * 1.1 + (lv.thorium_reactor ?? 0) * 1.9 + (lv.fusion_tokamak ?? 0) * 3.1 + (lv.asteroid_mining ?? 0) * 1.6 + (lv.dyson_seed ?? 0) * 2.8;
      s.energyRate = Number(((2 + powerLvls) * trustMult).toFixed(1));
      const researchLvls = (lv.media_literacy ?? 0) * 0.45 + (lv.ai_safety_audit ?? 0) * 0.5 + (lv.open_science ?? 0) * 1.55 + (lv.bio_surveillance ?? 0) * 0.45 + (lv.asteroid_mining ?? 0) * 1.1;
      s.innovationRate = Number(((1.2 + researchLvls) * trustMult).toFixed(1));
      const cleanPoints = (lv.solar_grid ?? 0) * 10 + (lv.thorium_reactor ?? 0) * 14 + (lv.fusion_tokamak ?? 0) * 18 + (lv.dyson_seed ?? 0) * 14;
      s.cleanPowerShare = clamp(22 + cleanPoints, 22, 100);
      const kBase = 45e-5 + (lv.solar_grid ?? 0) * 4e-4 + (lv.thorium_reactor ?? 0) * 75e-5 + (lv.fusion_tokamak ?? 0) * 14e-4 + (lv.open_science ?? 0) * 45e-5 + (lv.orbital_skyhook ?? 0) * 18e-4 + (lv.asteroid_mining ?? 0) * 15e-4 + (lv.dyson_seed ?? 0) * 32e-4;
      s.kardashevRate = kBase;
    }
    checkSpaceUnlock() {
      if (this.state.spaceUnlocked) return;
      const totalTechLevels = Object.values(this.state.policyLevels).reduce((a, b) => a + b, 0);
      if (this.state.cleanPowerShare >= 42 && this.state.innovation >= 26 || totalTechLevels >= 4) {
        this.state.spaceUnlocked = true;
        this.state.tickerText = "DEEP-SPACE HORIZON UNLOCKED! Launch the Orbital Skyhook & Dyson Seed!";
        this.queueConceptIfNew("skyhook");
        this.emit("spaceUnlocked");
      }
    }
    queueConceptIfNew(conceptId, showPopup = true) {
      if (!CONCEPTS[conceptId]) return;
      if (this.state.unlockedConcepts.includes(conceptId)) return;
      this.state.unlockedConcepts.push(conceptId);
      if (showPopup && !this.state.tutorialActive) {
        this.state.pendingConceptQueue.push(conceptId);
        this.state.paused = true;
      }
      this.emit("conceptUnlocked", conceptId);
    }
    checkOutcome() {
      if (this.state.outcome !== "none") return;
      if (this.state.carbon >= 100) {
        this.triggerOutcome("filter_climate");
      } else if (this.state.bio <= 0) {
        this.triggerOutcome("filter_bio");
      } else if (this.state.ai <= 0 || this.state.trust <= 0) {
        this.triggerOutcome("filter_ai");
      } else if (this.state.kardashev >= 1 && this.state.bio >= 45 && this.state.trust >= 40 && this.state.ai >= 40 && this.state.carbon <= 70) {
        this.triggerOutcome("win");
      }
    }
    triggerOutcome(outcome) {
      this.state.outcome = outcome;
      this.state.screen = "gameover";
      this.state.paused = true;
      this.state.activeCrisis = null;
      if (outcome !== "win" && !this.state.unlockedConcepts.includes("great_filter")) {
        this.state.unlockedConcepts.push("great_filter");
      }
      this.emit("outcomeReached", outcome);
    }
    updateScore() {
      const kProgress = Math.round((this.state.kardashev - 0.73) * 1e4);
      const healthBonus = Math.round(
        (this.state.bio + this.state.trust + this.state.ai + (100 - this.state.carbon)) * 2
      );
      this.state.score = Math.max(0, kProgress + healthBonus + this.state.crisesHandled * 150);
    }
    captureSnapshot() {
      return {
        year: this.state.year,
        elapsedSimSeconds: this.state.elapsedSimSeconds,
        kardashev: this.state.kardashev,
        energy: this.state.energy,
        innovation: this.state.innovation,
        carbon: this.state.carbon,
        bio: this.state.bio,
        trust: this.state.trust,
        ai: this.state.ai,
        spaceUnlocked: this.state.spaceUnlocked,
        policyLevels: { ...this.state.policyLevels },
        resolvedCrises: [...this.state.resolvedCrises]
      };
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    sim;
    sound;
    activeMobileTab = "power";
    onSaveRecord;
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    titleRecord = document.getElementById("title-record");
    hudRoot = document.getElementById("hud-root");
    hudYear = document.getElementById("hud-year");
    hudKardashev = document.getElementById("hud-kardashev");
    kardashevFill = document.getElementById("kardashev-fill");
    btnPlayPause = document.getElementById("btn-play-pause");
    btnSpeed = document.getElementById("btn-speed");
    btnMute = document.getElementById("btn-mute");
    guideCount = document.getElementById("guide-count");
    tickerText = document.getElementById("ticker-text");
    tagAtmosphere = document.getElementById("tag-atmosphere");
    tagOrbit = document.getElementById("tag-orbit");
    tooltipEl = document.getElementById("policy-tooltip");
    tutorialOverlay = document.getElementById("tutorial-overlay");
    tutStepBadge = document.getElementById("tut-step-badge");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutReal = document.getElementById("tut-realworld");
    btnTutNext = document.getElementById("btn-tut-next");
    conceptModal = document.getElementById("concept-modal");
    conceptTitle = document.getElementById("concept-title");
    conceptPlain = document.getElementById("concept-plain");
    conceptReal = document.getElementById("concept-real");
    crisisModal = document.getElementById("crisis-modal");
    crisisPillarTag = document.getElementById("crisis-pillar-tag");
    crisisTitle = document.getElementById("crisis-title");
    crisisDesc = document.getElementById("crisis-desc");
    crisisLearn = document.getElementById("crisis-learn");
    crisisChoices = document.getElementById("crisis-choices");
    guideModal = document.getElementById("guide-modal");
    guideList = document.getElementById("guide-list");
    endModal = document.getElementById("end-modal");
    endCard = document.getElementById("end-card");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endDesc = document.getElementById("end-desc");
    endLesson = document.getElementById("end-lesson");
    endStats = document.getElementById("end-stats");
    endActions = document.getElementById("end-actions");
    panelEls;
    lastHighlightedEl = null;
    lastCrisisRenderedId = null;
    lastOutcomeRendered = "none";
    constructor(sim, sound, onSaveRecord) {
      this.sim = sim;
      this.sound = sound;
      this.onSaveRecord = onSaveRecord;
      this.panelEls = {
        power: document.getElementById("panel-power"),
        bio: document.getElementById("panel-bio"),
        ai: document.getElementById("panel-ai"),
        space: document.getElementById("panel-space")
      };
      this.bindStaticEvents();
      this.buildPillarPanels();
      this.syncMobileTabs();
    }
    showRecord(record) {
      if (record.wins > 0 || record.bestKardashev > 0.731) {
        this.titleRecord.hidden = false;
        this.titleRecord.textContent = `Best: Type ${record.bestKardashev.toFixed(3)} | Type I Victories: ${record.wins} | Guide: ${record.unlockedConcepts.length}/${Object.keys(CONCEPTS).length}`;
      }
    }
    bindStaticEvents() {
      document.getElementById("btn-start-mission").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playPolicy();
        this.sim.startNewMission(true);
      });
      document.getElementById("btn-start-skip-tut").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.sim.startNewMission(false);
      });
      this.btnPlayPause.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.sim.togglePause();
      });
      this.btnSpeed.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.sim.toggleSpeed();
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteButton();
      });
      document.getElementById("btn-guide").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.openGuide();
      });
      document.getElementById("btn-guide-close").addEventListener("click", () => {
        this.sound.playClick();
        this.closeGuide();
      });
      document.getElementById("kardashev-panel").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playConcept();
        this.openGuide();
      });
      document.getElementById("btn-tut-skip").addEventListener("click", () => {
        this.sound.playClick();
        this.sim.finishTutorial();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.advanceTutorial();
      });
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.sound.playClick();
        this.sim.dismissCurrentConcept();
      });
      document.querySelectorAll("#mobile-tabs .tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.tab;
          if (!tab) return;
          this.sound.unlockAndStartBgm();
          this.sound.playClick();
          this.activeMobileTab = tab;
          this.syncMobileTabs();
        });
      });
      window.addEventListener("pointerdown", (ev) => {
        const target = ev.target;
        if (!target?.closest(".policy-btn")) {
          this.hideTooltip();
        }
      });
    }
    buildPillarPanels() {
      const pillars = ["power", "bio", "ai", "space"];
      for (const pillar of pillars) {
        const el = this.panelEls[pillar];
        const meta = PILLAR_META[pillar];
        el.innerHTML = `
        <div class="pillar-head">
          <div class="pillar-title-wrap">
            <span class="pillar-icon">${meta.icon}</span>
            <span class="pillar-title">${meta.title}</span>
          </div>
          <span class="pillar-status" id="status-${pillar}">${meta.subtitle}</span>
        </div>
        <div class="policy-list" id="list-${pillar}"></div>
      `;
        const listEl = el.querySelector(`#list-${pillar}`);
        const policies = POLICIES.filter((p) => p.pillar === pillar);
        for (const policy of policies) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "policy-btn";
          btn.dataset.policyId = policy.id;
          btn.innerHTML = `
          <div class="policy-row-top">
            <span class="policy-name">${policy.name}</span>
            <span class="policy-lvl" data-lvl>Lv 0/${policy.maxLevel}</span>
          </div>
          <div class="policy-row-bottom">
            <span class="policy-effect">${policy.shortEffect}</span>
            <span class="policy-cost" data-cost></span>
          </div>
        `;
          btn.addEventListener("click", () => {
            this.sound.unlockAndStartBgm();
            if (this.sim.enactPolicy(policy.id)) {
              this.onSaveRecord();
            } else {
              this.showTooltip(policy, btn);
            }
          });
          btn.addEventListener("pointerenter", (ev) => {
            if (ev.pointerType !== "touch") {
              this.showTooltip(policy, btn);
            }
          });
          btn.addEventListener("pointerleave", () => this.hideTooltip());
          listEl.appendChild(btn);
        }
        if (pillar === "space") {
          const locked = document.createElement("div");
          locked.className = "space-locked-box";
          locked.id = "space-locked-box";
          locked.innerHTML = `
          <div class="space-locked-title">Orbital Frontier Locked</div>
          <div class="space-locked-req">
            Grow Clean Power &amp; Research (or enact 4 planetary upgrades) to unlock the Orbital Skyhook &amp; Dyson-Swarm Seed!
          </div>
        `;
          el.appendChild(locked);
        }
      }
    }
    syncMobileTabs() {
      document.querySelectorAll("#mobile-tabs .tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === this.activeMobileTab);
      });
      ["power", "bio", "ai", "space"].forEach((p) => {
        this.panelEls[p].classList.toggle("mobile-active", p === this.activeMobileTab);
      });
    }
    openGuide() {
      const unlocked = new Set(this.sim.state.unlockedConcepts);
      this.guideList.innerHTML = "";
      for (const c of Object.values(CONCEPTS)) {
        const isUnlocked = unlocked.has(c.id);
        const item = document.createElement("div");
        item.className = `guide-item${isUnlocked ? "" : " locked"}`;
        item.innerHTML = isUnlocked ? `
          <div class="guide-item-title">${c.title}</div>
          <p class="guide-item-plain">${c.plainDefinition}</p>
          <p class="guide-item-real"><strong>Real Life:</strong> ${c.realWorldContext}</p>
        ` : `
          <div class="guide-item-title">\u{1F512} ${c.title}</div>
          <p class="guide-item-plain">Explore policies and global events to unlock this real-world concept.</p>
        `;
        this.guideList.appendChild(item);
      }
      this.guideModal.hidden = false;
    }
    closeGuide() {
      this.guideModal.hidden = true;
    }
    isGuideOpen() {
      return !this.guideModal.hidden;
    }
    showTooltip(policy, anchor) {
      this.tooltipEl.innerHTML = `
      <div class="tt-title">${policy.name}</div>
      <div class="tt-desc">${policy.plainTooltip}</div>
      <div class="tt-real"><strong>In Real Life:</strong> ${policy.realWorldNote}</div>
    `;
      this.tooltipEl.hidden = false;
      const rect = anchor.getBoundingClientRect();
      const ttRect = this.tooltipEl.getBoundingClientRect();
      let left = rect.right + 10;
      if (left + ttRect.width > window.innerWidth - 12) {
        left = Math.max(12, rect.left - ttRect.width - 10);
      }
      let top = rect.top;
      if (top + ttRect.height > window.innerHeight - 12) {
        top = Math.max(12, window.innerHeight - ttRect.height - 12);
      }
      this.tooltipEl.style.left = `${Math.round(left)}px`;
      this.tooltipEl.style.top = `${Math.round(top)}px`;
    }
    hideTooltip() {
      this.tooltipEl.hidden = true;
    }
    updateMuteButton() {
      const muted = this.sound.isMuted();
      this.btnMute.setAttribute("aria-pressed", String(muted));
      this.btnMute.innerHTML = muted ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fda4af" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    }
    render() {
      const s = this.sim.state;
      this.titleOverlay.hidden = s.screen !== "title";
      this.hudRoot.hidden = s.screen === "title";
      if (s.screen === "title") {
        return;
      }
      this.hudYear.textContent = `YEAR ${s.year}`;
      this.hudKardashev.textContent = `TYPE ${s.kardashev.toFixed(3)}`;
      const kPct = Math.max(0, Math.min(100, (s.kardashev - 0.73) / 0.27 * 100));
      this.kardashevFill.style.width = `${kPct.toFixed(1)}%`;
      this.btnPlayPause.textContent = s.paused ? "\u25B6" : "\u275A\u275A";
      this.btnPlayPause.classList.toggle("active", s.paused);
      this.btnSpeed.textContent = `${s.speed}x`;
      this.btnSpeed.classList.toggle("active", s.speed === 2);
      this.updateMuteButton();
      const totalConcepts = Object.keys(CONCEPTS).length;
      this.guideCount.textContent = `${s.unlockedConcepts.length}/${totalConcepts}`;
      this.tickerText.textContent = s.tickerText;
      this.tagAtmosphere.textContent = s.carbon > 72 ? "Warning: High Carbon" : s.carbon < 32 ? "Crystal Cyan Sky" : "Clearing Haze";
      const dysonLvl = s.policyLevels.dyson_seed ?? 0;
      const skyLvl = s.policyLevels.orbital_skyhook ?? 0;
      this.tagOrbit.textContent = dysonLvl > 0 ? `Dyson Seed Ring Lv.${dysonLvl}` : skyLvl > 0 ? `Skyhook Active Lv.${skyLvl}` : s.spaceUnlocked ? "Orbit Ready!" : "Low Orbit Idle";
      this.setStat("energy", `${Math.floor(s.energy)}`, `+${s.energyRate}/s`, false);
      this.setStat("innovation", `${Math.floor(s.innovation)}`, `+${s.innovationRate}/s`, false);
      this.setBarStat("carbon", s.carbon, s.carbon >= 72);
      this.setBarStat("bio", s.bio, s.bio <= 32);
      this.setBarStat("trust", s.trust, s.trust <= 32);
      this.setBarStat("ai", s.ai, s.ai <= 32);
      document.getElementById("status-power").textContent = `${s.cleanPowerShare}% Clean`;
      document.getElementById("status-bio").textContent = `${Math.round(s.bio)}% Stable`;
      document.getElementById("status-ai").textContent = `${Math.round(s.ai)}% Aligned`;
      document.getElementById("status-space").textContent = s.spaceUnlocked ? "Unlocked" : "Locked";
      const spaceList = document.getElementById("list-space");
      const spaceLocked = document.getElementById("space-locked-box");
      spaceList.hidden = !s.spaceUnlocked;
      spaceLocked.hidden = s.spaceUnlocked;
      for (const p of POLICIES) {
        const btn = document.querySelector(`.policy-btn[data-policy-id="${p.id}"]`);
        if (!btn) continue;
        const lvl = s.policyLevels[p.id] ?? 0;
        const maxed = lvl >= p.maxLevel;
        const affordable = this.sim.canAffordPolicy(p);
        const cost = this.sim.getPolicyCost(p);
        btn.querySelector("[data-lvl]").textContent = maxed ? "MAX" : `Lv ${lvl}/${p.maxLevel}`;
        const costParts = [];
        if (!maxed) {
          if (cost.energy > 0) costParts.push(`${cost.energy}P`);
          if (cost.innovation > 0) costParts.push(`${cost.innovation}R`);
        }
        btn.querySelector("[data-cost]").textContent = maxed ? "Active" : costParts.join(" ");
        btn.classList.toggle("affordable", affordable);
        btn.classList.toggle("maxed", maxed);
        btn.disabled = maxed || !affordable;
      }
      this.renderTutorial();
      if (s.pendingConceptQueue.length > 0 && !s.activeCrisis && s.outcome === "none") {
        const cId = s.pendingConceptQueue[0];
        const concept = CONCEPTS[cId];
        if (concept) {
          this.conceptTitle.textContent = concept.title;
          this.conceptPlain.textContent = concept.plainDefinition;
          this.conceptReal.textContent = concept.realWorldContext;
          this.conceptModal.hidden = false;
        }
      } else {
        this.conceptModal.hidden = true;
      }
      if (s.activeCrisis && s.outcome === "none") {
        if (this.lastCrisisRenderedId !== s.activeCrisis.id) {
          this.lastCrisisRenderedId = s.activeCrisis.id;
          this.renderCrisisModal();
        }
        s.activeCrisis.choices.forEach((choice) => {
          const btn = this.crisisChoices.querySelector(
            `[data-choice-id="${choice.id}"]`
          );
          if (btn) btn.disabled = !this.sim.canAffordChoice(choice);
        });
        this.crisisModal.hidden = false;
      } else {
        this.lastCrisisRenderedId = null;
        this.crisisModal.hidden = true;
      }
      if (s.outcome !== "none") {
        if (this.lastOutcomeRendered !== s.outcome) {
          this.lastOutcomeRendered = s.outcome;
          this.renderOutcomeModal(s.outcome);
        }
        this.endModal.hidden = false;
      } else {
        this.lastOutcomeRendered = "none";
        this.endModal.hidden = true;
      }
    }
    setStat(key, val, rate, danger) {
      document.getElementById(`val-${key}`).textContent = val;
      document.getElementById(`rate-${key}`).textContent = rate;
      document.querySelector(`.stat-pill[data-stat="${key}"]`)?.classList.toggle("danger", danger);
    }
    setBarStat(key, pct, danger) {
      const rounded = Math.round(pct);
      document.getElementById(`val-${key}`).textContent = `${rounded}%`;
      const bar = document.getElementById(`bar-${key}`);
      if (bar) bar.style.width = `${Math.max(0, Math.min(100, rounded))}%`;
      document.querySelector(`.stat-pill[data-stat="${key}"]`)?.classList.toggle("danger", danger);
    }
    renderTutorial() {
      const s = this.sim.state;
      if (this.lastHighlightedEl) {
        this.lastHighlightedEl.classList.remove("tut-highlight");
        this.lastHighlightedEl = null;
      }
      if (!s.tutorialActive) {
        document.body.classList.remove("tutorial-open");
        this.tutorialOverlay.hidden = true;
        return;
      }
      document.body.classList.add("tutorial-open");
      const step = TUTORIAL_STEPS[s.tutorialStep] ?? TUTORIAL_STEPS[0];
      this.tutorialOverlay.hidden = false;
      this.tutStepBadge.textContent = `STEP ${s.tutorialStep + 1} OF ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutReal.textContent = step.realWorldTip;
      this.btnTutNext.textContent = s.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Clock \u25B6" : "Next \u2192";
      if (step.highlightSelector) {
        const target = document.querySelector(step.highlightSelector);
        if (target) {
          target.classList.add("tut-highlight");
          this.lastHighlightedEl = target;
        }
      }
    }
    renderCrisisModal() {
      const c = this.sim.state.activeCrisis;
      if (!c) return;
      this.crisisPillarTag.textContent = PILLAR_META[c.pillar].title;
      this.crisisTitle.textContent = c.title;
      this.crisisDesc.textContent = c.description;
      this.crisisLearn.textContent = c.plainExplanation;
      this.crisisChoices.innerHTML = "";
      for (const choice of c.choices) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.dataset.choiceId = choice.id;
        btn.innerHTML = `
        <span class="choice-title">${choice.label}</span>
        <span class="choice-desc">${choice.description}</span>
        <span class="choice-tradeoff">${choice.tradeoffTag}</span>
      `;
        btn.addEventListener("click", () => {
          this.sound.playPolicy();
          this.sim.resolveCrisisChoice(choice.id);
          this.onSaveRecord();
        });
        this.crisisChoices.appendChild(btn);
      }
    }
    renderOutcomeModal(outcome) {
      const s = this.sim.state;
      const isWin = outcome === "win";
      this.endCard.classList.toggle("win", isWin);
      this.endCard.classList.toggle("loss", !isWin);
      if (isWin) {
        this.endKicker.textContent = "COSMIC MILESTONE ACHIEVED";
        this.endTitle.textContent = "Welcome to Type I Civilization!";
        this.endDesc.textContent = "Under your stewardship, humanity harmonized clean planetary energy, thriving ecosystems, aligned AI, and orbital engineering\u2014stepping safely into the Solar System frontier!";
        this.endLesson.textContent = "Key Takeaway: Reaching Type I isn\u2019t just about building bigger machines\u2014it requires balancing energy, ecology, truth, and cooperation together.";
      } else if (outcome === "filter_climate") {
        this.endKicker.textContent = "GREAT FILTER DEBRIEF: CLIMATE COLLAPSE";
        this.endTitle.textContent = "Carbon Budget Overwhelmed";
        this.endDesc.textContent = "Atmospheric carbon reached 100%, triggering runaway heatwaves and coastal collapse before clean power could scale up.";
        this.endLesson.textContent = "How to pass this filter: Pair Solar & Modular Thorium Reactors with Global Reforestation early so emissions drop below zero.";
      } else if (outcome === "filter_bio") {
        this.endKicker.textContent = "GREAT FILTER DEBRIEF: BIOSPHERE COLLAPSE";
        this.endTitle.textContent = "Ecosystem & Health Breakdown";
        this.endDesc.textContent = "Biosphere stability fell to 0% as heat stress and biological outbreaks overwhelmed planetary life support.";
        this.endLesson.textContent = "How to pass this filter: Invest in Ocean Health, Reforestation, and Bio-Watch Early-Warning Labs before outbreaks compound.";
      } else {
        this.endKicker.textContent = "GREAT FILTER DEBRIEF: AI & TRUST COLLAPSE";
        this.endTitle.textContent = "Societal & Alignment Fracture";
        this.endDesc.textContent = "Public trust or AI safety fell to 0%, halting global cooperation and leaving critical infrastructure vulnerable.";
        this.endLesson.textContent = "How to pass this filter: Balance rapid Research with Media Literacy Hubs and AI Safety Audits so technology stays aligned with human values.";
      }
      this.endStats.innerHTML = `
      <div class="end-stat-box"><div class="end-stat-lbl">Kardashev Scale</div><div class="end-stat-num">Type ${s.kardashev.toFixed(3)}</div></div>
      <div class="end-stat-box"><div class="end-stat-lbl">Year Reached</div><div class="end-stat-num">${s.year}</div></div>
      <div class="end-stat-box"><div class="end-stat-lbl">Clean Power</div><div class="end-stat-num">${s.cleanPowerShare}%</div></div>
      <div class="end-stat-box"><div class="end-stat-lbl">Concepts Learned</div><div class="end-stat-num">${s.unlockedConcepts.length}/${Object.keys(CONCEPTS).length}</div></div>
    `;
      this.endActions.innerHTML = "";
      if (!isWin) {
        const rewindBtn = document.createElement("button");
        rewindBtn.type = "button";
        rewindBtn.className = "btn-primary";
        rewindBtn.textContent = "\u21BA Rewind & Recover";
        rewindBtn.addEventListener("click", () => {
          this.sound.playPolicy();
          this.sim.rewindCheckpoint();
        });
        this.endActions.appendChild(rewindBtn);
      } else {
        const contBtn = document.createElement("button");
        contBtn.type = "button";
        contBtn.className = "btn-secondary";
        contBtn.textContent = "Continue Sandbox";
        contBtn.addEventListener("click", () => {
          this.sound.playClick();
          this.sim.continueSandbox();
        });
        this.endActions.appendChild(contBtn);
      }
      const restartBtn = document.createElement("button");
      restartBtn.type = "button";
      restartBtn.className = isWin ? "btn-primary" : "btn-secondary";
      restartBtn.textContent = "New Mission";
      restartBtn.addEventListener("click", () => {
        this.sound.playPolicy();
        this.sim.startNewMission(false);
      });
      this.endActions.appendChild(restartBtn);
    }
  };

  // src/main.ts
  var RECORD_KEY = "type1_horizon_record_v1";
  var DEFAULT_RECORD = {
    schemaVersion: 1,
    bestKardashev: 0.73,
    wins: 0,
    unlockedConcepts: ["kardashev"],
    tutorialCompleted: false
  };
  async function bootstrap() {
    const canvas = document.getElementById("earth-canvas");
    if (!canvas) throw new Error("Missing #earth-canvas");
    const sound = new SoundEngine();
    void sound.preload();
    const sim = new HorizonSimulation();
    const renderer = new EarthRenderer(canvas);
    let record = structuredClone(DEFAULT_RECORD);
    try {
      const loaded = await loadState(RECORD_KEY, DEFAULT_RECORD);
      if (loaded && typeof loaded === "object") {
        record = {
          ...DEFAULT_RECORD,
          ...loaded,
          bestKardashev: Number.isFinite(loaded.bestKardashev) ? Math.max(0.73, loaded.bestKardashev) : 0.73,
          wins: Number.isFinite(loaded.wins) ? Math.max(0, loaded.wins) : 0,
          unlockedConcepts: Array.isArray(loaded.unlockedConcepts) ? loaded.unlockedConcepts : ["kardashev"]
        };
      }
    } catch {
    }
    sim.hydrateUnlockedConcepts(record.unlockedConcepts);
    const persistRecord = () => {
      record.bestKardashev = Math.max(record.bestKardashev, sim.state.kardashev);
      record.unlockedConcepts = Array.from(
        /* @__PURE__ */ new Set([...record.unlockedConcepts, ...sim.state.unlockedConcepts])
      );
      if (!sim.state.tutorialActive && sim.state.screen === "playing") {
        record.tutorialCompleted = true;
      }
      void saveState(RECORD_KEY, record);
    };
    const hud = new HudController(sim, sound, persistRecord);
    hud.showRecord(record);
    sim.on("policyEnacted", () => sound.playPolicy());
    sim.on("conceptUnlocked", () => {
      sound.playConcept();
      persistRecord();
    });
    sim.on("crisisTriggered", () => sound.playCrisis());
    sim.on("spaceUnlocked", () => sound.playSpaceUnlock());
    sim.on("outcomeReached", (outcome) => {
      if (outcome === "win") {
        record.wins += 1;
        sound.playWin();
      } else {
        sound.playGreatFilter();
      }
      persistRecord();
    });
    let hudDirty = true;
    sim.on("stateChanged", () => {
      hudDirty = true;
    });
    window.addEventListener("resize", () => renderer.resize());
    window.addEventListener("keydown", (ev) => {
      if (ev.code === "Space" && sim.state.screen === "playing" && !hud.isGuideOpen()) {
        ev.preventDefault();
        sound.unlockAndStartBgm();
        sound.playClick();
        sim.togglePause();
      } else if (ev.code === "Escape" && hud.isGuideOpen()) {
        hud.closeGuide();
      } else if (ev.key === "1" && sim.state.screen === "playing") {
        sim.state.speed = 1;
        hudDirty = true;
      } else if (ev.key === "2" && sim.state.screen === "playing") {
        sim.state.speed = 2;
        hudDirty = true;
      }
    });
    window.game = {
      get state() {
        const s = sim.state;
        return {
          screen: s.screen,
          score: s.score,
          lives: s.outcome === "none" ? 1 : 0,
          kardashev: Number(s.kardashev.toFixed(4)),
          year: s.year,
          energy: Math.round(s.energy),
          innovation: Math.round(s.innovation),
          carbon: Math.round(s.carbon),
          bio: Math.round(s.bio),
          trust: Math.round(s.trust),
          ai: Math.round(s.ai),
          spaceUnlocked: s.spaceUnlocked,
          outcome: s.outcome,
          paused: s.paused,
          activeCrisisId: s.activeCrisis?.id ?? null,
          tutorialActive: s.tutorialActive,
          player: { x: Math.round(window.innerWidth * 0.5), y: Math.round(window.innerHeight * 0.5) }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        renderer.render(seconds, sim.state);
        hud.render();
        hudDirty = false;
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      startMission(skipTutorial = true) {
        sim.startNewMission(!skipTutorial);
        hud.render();
      },
      enactPolicy(policyId) {
        const ok = sim.enactPolicy(policyId);
        hud.render();
        return ok;
      },
      triggerCrisis(crisisId) {
        const ok = sim.triggerCrisisNow(crisisId);
        hud.render();
        return ok;
      }
    };
    let lastTime = performance.now();
    let hudAccum = 0;
    const frame = (now) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1e3));
      lastTime = now;
      sim.step(dt);
      renderer.render(dt, sim.state);
      hudAccum += dt;
      if (hudDirty && (hudAccum >= 0.08 || sim.state.paused)) {
        hud.render();
        hudDirty = false;
        hudAccum = 0;
      }
      requestAnimationFrame(frame);
    };
    hud.render();
    requestAnimationFrame(frame);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRFbmdpbmUudHMiLCAiLi4vc3JjL3JlbmRlci9lYXJ0aFJlbmRlcmVyLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbS9jb250ZW50LnRzIiwgIi4uL3NyYy9zaW0vc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkvaHVkQ29udHJvbGxlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndHlwZTFfaG9yaXpvbl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9jb3Ntb3NfdGhlbWUubXAzJyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGxvYWQgZXJyb3JzIGluIGhlYWRsZXNzL29mZmxpbmUgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlUb25lKFxuICAgIGZyZXE6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIHZvbHVtZTogbnVtYmVyLFxuICAgIGRlbGF5ID0gMCxcbiAgICBlbmRGcmVxPzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lICsgZGVsYXk7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIGlmIChlbmRGcmVxICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShNYXRoLm1heCg0MCwgZW5kRnJlcSksIG5vdyArIGR1cmF0aW9uKTtcbiAgICB9XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh2b2x1bWUsIG5vdyArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNjIwLCAwLjA2LCAndHJpYW5nbGUnLCAwLjE2LCAwLCA3NjApO1xuICB9XG5cbiAgcHVibGljIHBsYXlQb2xpY3koKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg0NDAsIDAuMTQsICdzaW5lJywgMC4yLCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDU1NC4zNywgMC4xNiwgJ3NpbmUnLCAwLjIsIDAuMDYpO1xuICAgIHRoaXMucGxheVRvbmUoNjU5LjI1LCAwLjI0LCAndHJpYW5nbGUnLCAwLjIyLCAwLjEyKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q29uY2VwdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDUyMy4yNSwgMC4xNSwgJ3NpbmUnLCAwLjE4LCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDc4My45OSwgMC4yNiwgJ3NpbmUnLCAwLjE4LCAwLjA5KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q3Jpc2lzKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoMjgwLCAwLjE4LCAnc2F3dG9vdGgnLCAwLjE0LCAwLCAyMjApO1xuICAgIHRoaXMucGxheVRvbmUoMjQwLCAwLjIyLCAnc2F3dG9vdGgnLCAwLjE0LCAwLjE5LCAxODApO1xuICB9XG5cbiAgcHVibGljIHBsYXlTcGFjZVVubG9jaygpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFszOTIsIDQ5My44OCwgNTg3LjMzLCA3ODMuOTksIDk4Ny43N107XG4gICAgbm90ZXMuZm9yRWFjaCgobiwgaSkgPT4ge1xuICAgICAgdGhpcy5wbGF5VG9uZShuLCAwLjM0LCAndHJpYW5nbGUnLCAwLjE4LCBpICogMC4wNyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVdpbigpOiB2b2lkIHtcbiAgICBjb25zdCBjaG9yZCA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNV07XG4gICAgY2hvcmQuZm9yRWFjaCgobiwgaSkgPT4ge1xuICAgICAgdGhpcy5wbGF5VG9uZShuLCAwLjU1LCAndHJpYW5nbGUnLCAwLjIsIGkgKiAwLjA4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5R3JlYXRGaWx0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgyMjAsIDAuMzUsICdzYXd0b290aCcsIDAuMTYsIDAsIDE0Ni44KTtcbiAgICB0aGlzLnBsYXlUb25lKDE3NC42LCAwLjQ4LCAndHJpYW5nbGUnLCAwLjE4LCAwLjIyLCAxMTApO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTaW1TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFN0YXIge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgRWFydGhSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJbXSA9IFtdO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIENhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb3Ntb3NfYmcucG5nJztcblxuICAgIGNvbnN0IHBhbGV0dGUgPSBbJyNmZmZmZmYnLCAnIzdkZDNmYycsICcjZjBhYmZjJywgJyNmZGU2OGEnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY1OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IChpICogMTM3LjUpICUgMTAwIC8gMTAwLFxuICAgICAgICB5OiAoKGkgKiA3My4xICsgMTkpICUgMTAwKSAvIDEwMCxcbiAgICAgICAgcjogMC45ICsgKGkgJSAzKSAqIDAuNjUsXG4gICAgICAgIHBoYXNlOiBpICogMC43LFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihkdDogbnVtYmVyLCBzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyAxLiBDb3NtaWMgTmVidWxhIEJhY2tkcm9wXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4KTtcblxuICAgIC8vIDIuIFN1YnRsZSB0d2lua2xpbmcgdmVjdG9yIHN0YXJzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4zNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy50aW1lICogMS44ICsgcy5waGFzZSkpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54ICogdGhpcy53aWR0aCwgcy55ICogdGhpcy5oZWlnaHQsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcblxuICAgIC8vIDMuIERldGVybWluZSBFYXJ0aCBjZW50ZXIgJiByYWRpdXMgYmFzZWQgb24gcmVzcG9uc2l2ZSBsYXlvdXRcbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSB0aGlzLmNvbXB1dGVFYXJ0aFBsYWNlbWVudChzdGF0ZS5zY3JlZW4pO1xuXG4gICAgLy8gVmlzdWFsIHByb2dyZXNzaW9uIG1ldHJpY3MgKDAuLjEpXG4gICAgY29uc3QgY2xlYW5GYWN0b3IgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoODUgLSBzdGF0ZS5jYXJib24pIC8gNzApKTtcbiAgICBjb25zdCBsdXNoRmFjdG9yID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgc3RhdGUuYmlvIC8gMTAwKSk7XG4gICAgY29uc3QgZ3JpZEZhY3RvciA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChzdGF0ZS5jbGVhblBvd2VyU2hhcmUgLSAyMCkgLyA4MCkpO1xuICAgIGNvbnN0IHNreWhvb2tMdmwgPSBzdGF0ZS5wb2xpY3lMZXZlbHMub3JiaXRhbF9za3lob29rID8/IDA7XG4gICAgY29uc3QgbWluaW5nTHZsID0gc3RhdGUucG9saWN5TGV2ZWxzLmFzdGVyb2lkX21pbmluZyA/PyAwO1xuICAgIGNvbnN0IGR5c29uTHZsID0gc3RhdGUucG9saWN5TGV2ZWxzLmR5c29uX3NlZWQgPz8gMDtcblxuICAgIC8vIDQuIE91dGVyIEF0bW9zcGhlcmljIEhhbG8gJiBPcmJpdGFsIFJpbmcgKEJhY2sgaGFsZilcbiAgICB0aGlzLmRyYXdBdG1vc3BoZXJlR2xvdyhjdHgsIGN4LCBjeSwgcmFkaXVzLCBjbGVhbkZhY3Rvciwgc3RhdGUuY2FyYm9uKTtcbiAgICB0aGlzLmRyYXdPcmJpdGFsVHJhY2soY3R4LCBjeCwgY3ksIHJhZGl1cywgc3RhdGUuc3BhY2VVbmxvY2tlZCwgZHlzb25MdmwsIHRydWUpO1xuXG4gICAgLy8gQmFjay1wYXNzaW5nIHNhdGVsbGl0ZXMgKER5c29uIHN3YXJtICYgbWluaW5nIHByb2JlcylcbiAgICB0aGlzLmRyYXdPcmJpdGluZ0NyYWZ0KGN0eCwgY3gsIGN5LCByYWRpdXMsIGR5c29uTHZsLCBtaW5pbmdMdmwsIHRydWUpO1xuXG4gICAgLy8gNS4gUGxhbmV0IFNwaGVyZSAoRmxhdCBHZW9tZXRyaWMgVmVjdG9yIFN0eWxlKVxuICAgIHRoaXMuZHJhd0VhcnRoU3BoZXJlKGN0eCwgY3gsIGN5LCByYWRpdXMsIGNsZWFuRmFjdG9yLCBsdXNoRmFjdG9yLCBncmlkRmFjdG9yLCBzdGF0ZS5jYXJib24pO1xuXG4gICAgLy8gNi4gRnJvbnQgaGFsZiBvZiBPcmJpdGFsIFJpbmcsIFNreWhvb2sgVGV0aGVyICYgRnJvbnQgU2F0ZWxsaXRlc1xuICAgIHRoaXMuZHJhd09yYml0YWxUcmFjayhjdHgsIGN4LCBjeSwgcmFkaXVzLCBzdGF0ZS5zcGFjZVVubG9ja2VkLCBkeXNvbkx2bCwgZmFsc2UpO1xuICAgIGlmIChza3lob29rTHZsID4gMCkge1xuICAgICAgdGhpcy5kcmF3U2t5aG9vayhjdHgsIGN4LCBjeSwgcmFkaXVzLCBza3lob29rTHZsKTtcbiAgICB9XG4gICAgdGhpcy5kcmF3T3JiaXRpbmdDcmFmdChjdHgsIGN4LCBjeSwgcmFkaXVzLCBkeXNvbkx2bCwgbWluaW5nTHZsLCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjQ4LFxuICAgICAgMjAsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjc1XG4gICAgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzE4MTA0MCcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDgwNTFhJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIGlmICh0aGlzLmJnTG9hZGVkICYmIHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoIC8gdGhpcy5iZ0ltYWdlLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdGhpcy53aWR0aCAvIHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IGRyYXdXID0gdGhpcy53aWR0aDtcbiAgICAgIGxldCBkcmF3SCA9IHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IG94ID0gMDtcbiAgICAgIGxldCBveSA9IDA7XG4gICAgICBpZiAodmlld0FzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgICBkcmF3SCA9IHRoaXMud2lkdGggLyBpbWdBc3BlY3Q7XG4gICAgICAgIG95ID0gKHRoaXMuaGVpZ2h0IC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd1cgPSB0aGlzLmhlaWdodCAqIGltZ0FzcGVjdDtcbiAgICAgICAgb3ggPSAodGhpcy53aWR0aCAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNzI7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWFnZSwgb3gsIG95LCBkcmF3VywgZHJhd0gpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVFYXJ0aFBsYWNlbWVudChzY3JlZW46IFNpbVN0YXRlWydzY3JlZW4nXSk6IHsgY3g6IG51bWJlcjsgY3k6IG51bWJlcjsgcmFkaXVzOiBudW1iZXIgfSB7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgY29uc3QgciA9IE1hdGgubWluKHRoaXMud2lkdGggKiAwLjE2LCB0aGlzLmhlaWdodCAqIDAuMTcpO1xuICAgICAgcmV0dXJuIHsgY3g6IHRoaXMud2lkdGggKiAwLjUsIGN5OiB0aGlzLmhlaWdodCAqIDAuMjUsIHJhZGl1czogTWF0aC5tYXgoNjYsIE1hdGgubWluKDEyNiwgcikpIH07XG4gICAgfVxuXG4gICAgLy8gUGhvbmUgcG9ydHJhaXRcbiAgICBpZiAodGhpcy53aWR0aCA8PSA3MDApIHtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLm1pbih0aGlzLndpZHRoICogMC4yMSwgdGhpcy5oZWlnaHQgKiAwLjExKTtcbiAgICAgIHJldHVybiB7IGN4OiB0aGlzLndpZHRoICogMC41LCBjeTogdGhpcy5oZWlnaHQgKiAwLjM0LCByYWRpdXM6IE1hdGgubWF4KDU0LCByKSB9O1xuICAgIH1cblxuICAgIC8vIFBob25lIGxhbmRzY2FwZSAoc2hvcnQgaGVpZ2h0KVxuICAgIGlmICh0aGlzLmhlaWdodCA8PSA0NjApIHtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLm1pbih0aGlzLndpZHRoICogMC4xMiwgdGhpcy5oZWlnaHQgKiAwLjIpO1xuICAgICAgcmV0dXJuIHsgY3g6IHRoaXMud2lkdGggKiAwLjIsIGN5OiB0aGlzLmhlaWdodCAqIDAuNTYsIHJhZGl1czogTWF0aC5tYXgoNDYsIHIpIH07XG4gICAgfVxuXG4gICAgLy8gRGVza3RvcCAmIGVkaXRvciBwYW5lIGNlbnRlciBzdGFnZVxuICAgIGNvbnN0IGNlbnRlckF2YWlsVyA9IE1hdGgubWF4KDE4MCwgdGhpcy53aWR0aCAtIDcwMCk7XG4gICAgY29uc3QgY2VudGVyQXZhaWxIID0gTWF0aC5tYXgoMjIwLCB0aGlzLmhlaWdodCAtIDIwMCk7XG4gICAgY29uc3QgciA9IE1hdGgubWluKGNlbnRlckF2YWlsVyAqIDAuMzYsIGNlbnRlckF2YWlsSCAqIDAuMzEsIDE0OCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGN4OiB0aGlzLndpZHRoICogMC41LFxuICAgICAgY3k6IHRoaXMuaGVpZ2h0ICogMC41NCxcbiAgICAgIHJhZGl1czogTWF0aC5tYXgoNzQsIHIpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGRyYXdBdG1vc3BoZXJlR2xvdyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGNsZWFuRmFjdG9yOiBudW1iZXIsXG4gICAgY2FyYm9uOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZ2xvd1IgPSByICogKDEuMzYgKyAwLjA0ICogTWF0aC5zaW4odGhpcy50aW1lICogMikpO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCByICogMC44NSwgY3gsIGN5LCBnbG93Uik7XG4gICAgaWYgKGNhcmJvbiA+IDcyKSB7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDExNSwgNzcsIDAuNTIpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjYsICdyZ2JhKDI1NSwgNzcsIDEwOSwgMC4yKScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCA3NywgMTA5LCAwKScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjeWFuQSA9IDAuMjIgKyBjbGVhbkZhY3RvciAqIDAuMzg7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSg1NiwgMjE3LCAyNTUsICR7Y3lhbkEudG9GaXhlZCgyKX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCBgcmdiYSgxNiwgMjE3LCAxNDIsICR7KGNsZWFuRmFjdG9yICogMC4yMikudG9GaXhlZCgyKX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgZ2xvd1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RWFydGhTcGhlcmUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBjbGVhbkZhY3RvcjogbnVtYmVyLFxuICAgIGx1c2hGYWN0b3I6IG51bWJlcixcbiAgICBncmlkRmFjdG9yOiBudW1iZXIsXG4gICAgY2FyYm9uOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gT2NlYW4gZ3JhZGllbnQ6IHNoaWZ0cyBmcm9tIG11cmt5IHNsYXRlLWJsdWUgdG8gdmlicmFudCB0dXJxdW9pc2UtY29iYWx0XG4gICAgY29uc3Qgb2NlYW5HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGN4IC0gciwgY3kgLSByLCBjeCArIHIsIGN5ICsgcik7XG4gICAgY29uc3QgdG9wT2NlYW4gPSBjbGVhbkZhY3RvciA+IDAuNSA/ICcjMTI5NGYyJyA6ICcjMmE1YThhJztcbiAgICBjb25zdCBib3RPY2VhbiA9IGNsZWFuRmFjdG9yID4gMC41ID8gJyMwZDNiOGUnIDogJyMxYjJiNTInO1xuICAgIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMCwgdG9wT2NlYW4pO1xuICAgIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMSwgYm90T2NlYW4pO1xuICAgIGN0eC5maWxsU3R5bGUgPSBvY2VhbkdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gciwgY3kgLSByLCByICogMiwgciAqIDIpO1xuXG4gICAgLy8gU3R5bGl6ZWQgZ2VvbWV0cmljIGNvbnRpbmVudHMgc2Nyb2xsaW5nIHNtb290aGx5IGFyb3VuZCB0aGUgZ2xvYmVcbiAgICBjb25zdCBzcGluID0gKHRoaXMudGltZSAqIDAuMTQpICUgMTtcbiAgICBjb25zdCBsYW5kQ29sb3IgPVxuICAgICAgbHVzaEZhY3RvciA+IDAuNjUgPyAnIzE4ZDQ4YycgOiBsdXNoRmFjdG9yID4gMC4zNSA/ICcjNDNiNTc0JyA6ICcjOWM4YzU4JztcbiAgICBjb25zdCBmb3Jlc3RDb2xvciA9ICcjMGVhOTZmJztcblxuICAgIGZvciAobGV0IHdyYXAgPSAtMTsgd3JhcCA8PSAxOyB3cmFwKyspIHtcbiAgICAgIGNvbnN0IGJhc2VYID0gY3ggKyAoc3BpbiArIHdyYXApICogciAqIDIuNCAtIHIgKiAxLjI7XG5cbiAgICAgIC8vIENvbnRpbmVudCAxIChOb3J0aGVybiBnZW9tZXRyaWMgbGFuZG1hc3MpXG4gICAgICBjdHguZmlsbFN0eWxlID0gbGFuZENvbG9yO1xuICAgICAgdGhpcy5kcmF3Um91bmRlZEJsb2IoY3R4LCBiYXNlWCAtIHIgKiAwLjM1LCBjeSAtIHIgKiAwLjM0LCByICogMC43MiwgciAqIDAuMzQsIHIgKiAwLjE2KTtcbiAgICAgIC8vIENvbnRpbmVudCAyIChFcXVhdG9yaWFsIGxhbmRtYXNzKVxuICAgICAgdGhpcy5kcmF3Um91bmRlZEJsb2IoY3R4LCBiYXNlWCArIHIgKiAwLjM4LCBjeSArIHIgKiAwLjAyLCByICogMC42NCwgciAqIDAuNDIsIHIgKiAwLjE4KTtcbiAgICAgIC8vIENvbnRpbmVudCAzIChTb3V0aGVybiBpc2xhbmQgYmFuZClcbiAgICAgIHRoaXMuZHJhd1JvdW5kZWRCbG9iKGN0eCwgYmFzZVggLSByICogMC4xOCwgY3kgKyByICogMC40MiwgciAqIDAuNTIsIHIgKiAwLjI0LCByICogMC4xMik7XG5cbiAgICAgIC8vIEx1c2ggZW1lcmFsZCBmb3Jlc3QgY2Fub3BpZXMgZ3JvdyBhcyBCaW9zcGhlcmUgcmlzZXNcbiAgICAgIGlmIChsdXNoRmFjdG9yID4gMC40NSkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZm9yZXN0Q29sb3I7XG4gICAgICAgIGNvbnN0IGZTY2FsZSA9IChsdXNoRmFjdG9yIC0gMC4zNSkgKiAxLjE7XG4gICAgICAgIHRoaXMuZHJhd1JvdW5kZWRCbG9iKFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBiYXNlWCAtIHIgKiAwLjIyLFxuICAgICAgICAgIGN5IC0gciAqIDAuMyxcbiAgICAgICAgICByICogMC4zOCAqIGZTY2FsZSxcbiAgICAgICAgICByICogMC4xNSAqIGZTY2FsZSxcbiAgICAgICAgICByICogMC4wOFxuICAgICAgICApO1xuICAgICAgICB0aGlzLmRyYXdSb3VuZGVkQmxvYihcbiAgICAgICAgICBjdHgsXG4gICAgICAgICAgYmFzZVggKyByICogMC40OCxcbiAgICAgICAgICBjeSArIHIgKiAwLjA4LFxuICAgICAgICAgIHIgKiAwLjM0ICogZlNjYWxlLFxuICAgICAgICAgIHIgKiAwLjE4ICogZlNjYWxlLFxuICAgICAgICAgIHIgKiAwLjA4XG4gICAgICAgICk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFuIEVuZXJneSBHb2xkZW4gR3JpZCBOb2RlcyBzaGltbWVyaW5nIG9uIHRoZSBzdXJmYWNlXG4gICAgICBpZiAoZ3JpZEZhY3RvciA+IDAuMTUpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyMTQsIDcwLCAkeygwLjI1ICsgZ3JpZEZhY3RvciAqIDAuNTUpLnRvRml4ZWQoMil9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhiYXNlWCAtIHIgKiAwLjIsIGN5IC0gciAqIDAuMjYpO1xuICAgICAgICBjdHgubGluZVRvKGJhc2VYICsgciAqIDAuNDUsIGN5ICsgciAqIDAuMDYpO1xuICAgICAgICBjdHgubGluZVRvKGJhc2VYIC0gciAqIDAuMDUsIGN5ICsgciAqIDAuNDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmRlMDQ3JztcbiAgICAgICAgY29uc3QgcHRzID0gW1xuICAgICAgICAgIFtiYXNlWCAtIHIgKiAwLjIsIGN5IC0gciAqIDAuMjZdLFxuICAgICAgICAgIFtiYXNlWCArIHIgKiAwLjQ1LCBjeSArIHIgKiAwLjA2XSxcbiAgICAgICAgICBbYmFzZVggLSByICogMC4wNSwgY3kgKyByICogMC40Ml0sXG4gICAgICAgIF07XG4gICAgICAgIGZvciAoY29uc3QgW3B4LCBweV0gb2YgcHRzKSB7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMocHgsIHB5LCAyLjggKyBncmlkRmFjdG9yICogMS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvbGFyIEljZSBDYXBzIChzaHJpbmsgaWYgY2FyYm9uIGdldHMgdG9vIGhpZ2ghKVxuICAgIGNvbnN0IGljZVNjYWxlID0gTWF0aC5tYXgoMC4zNSwgMS4wNSAtIChjYXJib24gLyAxMDApICogMC42NSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTBmN2ZmJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3gsIGN5IC0gciAqIDAuOTQsIHIgKiAwLjU4ICogaWNlU2NhbGUsIHIgKiAwLjIgKiBpY2VTY2FsZSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSArIHIgKiAwLjk1LCByICogMC41MiAqIGljZVNjYWxlLCByICogMC4xOCAqIGljZVNjYWxlLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENyaXNwIGZsYXQtdmVjdG9yIGRyaWZ0aW5nIGNsb3Vkc1xuICAgIGNvbnN0IGNsb3VkU3BpbiA9ICh0aGlzLnRpbWUgKiAwLjIxKSAlIDE7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNhcmJvbiA+IDY4ID8gJ3JnYmEoMjI0LCAxOTgsIDE3OCwgMC40OCknIDogJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC41MiknO1xuICAgIGZvciAobGV0IHdyYXAgPSAtMTsgd3JhcCA8PSAxOyB3cmFwKyspIHtcbiAgICAgIGNvbnN0IGJ4ID0gY3ggKyAoY2xvdWRTcGluICsgd3JhcCkgKiByICogMi42IC0gciAqIDEuMztcbiAgICAgIHRoaXMuZHJhd1JvdW5kZWRCbG9iKGN0eCwgYnggLSByICogMC4xLCBjeSAtIHIgKiAwLjQ4LCByICogMC40NiwgciAqIDAuMSwgciAqIDAuMDUpO1xuICAgICAgdGhpcy5kcmF3Um91bmRlZEJsb2IoY3R4LCBieCArIHIgKiAwLjUsIGN5ICsgciAqIDAuMjQsIHIgKiAwLjQsIHIgKiAwLjA5LCByICogMC4wNDUpO1xuICAgIH1cblxuICAgIC8vIFNtb2cgdmVpbCB3aGVuIGNhcmJvbiBpcyBoaWdoXG4gICAgaWYgKGNhcmJvbiA+IDQ1KSB7XG4gICAgICBjb25zdCBzbW9nQWxwaGEgPSBNYXRoLm1pbigwLjQyLCAoKGNhcmJvbiAtIDQ1KSAvIDU1KSAqIDAuNDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDE4MCwgMTE4LCA4NiwgJHtzbW9nQWxwaGEudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5maWxsUmVjdChjeCAtIHIsIGN5IC0gciwgciAqIDIsIHIgKiAyKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCBnZW9tZXRyaWMgZGF5L25pZ2h0IGNyZXNjZW50IHNoYWRvd1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMSwgNywgMzYsIDAuMzQpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCArIHIgKiAwLjMyLCBjeSArIHIgKiAwLjE4LCByICogMS4wNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBSaW0gaGlnaGxpZ2h0IG9uIHN1bmxpdCBlZGdlXG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIGNhcmJvbiA+IDcyID8gJ3JnYmEoMjU1LCAxMzAsIDExMCwgMC43KScgOiBgcmdiYSgxMjUsIDIzMiwgMjU1LCAkeygwLjQ1ICsgY2xlYW5GYWN0b3IgKiAwLjUpLnRvRml4ZWQoMil9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByIC0gMS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JvdW5kZWRCbG9iKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByYWQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCByID0gTWF0aC5taW4ocmFkLCB3ICogMC41LCBoICogMC41KTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCh4IC0gdyAqIDAuNSwgeSAtIGggKiAwLjUsIHcsIGgsIHIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdGFsVHJhY2soXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBzcGFjZVVubG9ja2VkOiBib29sZWFuLFxuICAgIGR5c29uTHZsOiBudW1iZXIsXG4gICAgYmFja0hhbGY6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZSgtMC4yNik7XG5cbiAgICBjb25zdCByeCA9IHIgKiAxLjQ4O1xuICAgIGNvbnN0IHJ5ID0gciAqIDAuNDQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGlmIChiYWNrSGFsZikge1xuICAgICAgY3R4LmVsbGlwc2UoMCwgMCwgcngsIHJ5LCAwLCBNYXRoLlBJLCBNYXRoLlBJICogMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIHJ4LCByeSwgMCwgMCwgTWF0aC5QSSk7XG4gICAgfVxuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gZHlzb25MdmwgPiAwXG4gICAgICA/ICdyZ2JhKDI1MywgMjI0LCA3MSwgMC43MiknXG4gICAgICA6IHNwYWNlVW5sb2NrZWRcbiAgICAgID8gJ3JnYmEoMjE3LCA3MCwgMjM5LCAwLjU1KSdcbiAgICAgIDogJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSBkeXNvbkx2bCA+IDAgPyAyLjUgOiAxLjY7XG4gICAgY3R4LnNldExpbmVEYXNoKHNwYWNlVW5sb2NrZWQgPyBbXSA6IFs2LCA2XSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTa3lob29rKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgbGV2ZWw6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBvcmJpdEFuZ2xlID0gdGhpcy50aW1lICogMC42NTtcbiAgICBjb25zdCB0aWx0ID0gLTAuMjY7XG4gICAgY29uc3QgcnggPSByICogMS40ODtcbiAgICBjb25zdCByeSA9IHIgKiAwLjQ0O1xuICAgIGNvbnN0IG94ID0gTWF0aC5jb3Mob3JiaXRBbmdsZSkgKiByeDtcbiAgICBjb25zdCBveSA9IE1hdGguc2luKG9yYml0QW5nbGUpICogcnk7XG4gICAgY29uc3QgcHggPSBjeCArIG94ICogTWF0aC5jb3ModGlsdCkgLSBveSAqIE1hdGguc2luKHRpbHQpO1xuICAgIGNvbnN0IHB5ID0gY3kgKyBveCAqIE1hdGguc2luKHRpbHQpICsgb3kgKiBNYXRoLmNvcyh0aWx0KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShweCwgcHkpO1xuICAgIGN0eC5yb3RhdGUodGhpcy50aW1lICogMi4yKTtcblxuICAgIGNvbnN0IGFybSA9IDEyICsgbGV2ZWwgKiA0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjBhYmZjJztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKC1hcm0sIDApO1xuICAgIGN0eC5saW5lVG8oYXJtLCAwKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb3VudGVyd2VpZ2h0IGh1YiAmIGNhdGNoZXIgdGlwXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTg3OWY5JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiZGY4JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhhcm0sIDAsIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5hcmMoLWFybSwgMCwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdGluZ0NyYWZ0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgZHlzb25Mdmw6IG51bWJlcixcbiAgICBtaW5pbmdMdmw6IG51bWJlcixcbiAgICBiYWNrSGFsZjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0aWx0ID0gLTAuMjY7XG4gICAgY29uc3QgcnggPSByICogMS40ODtcbiAgICBjb25zdCByeSA9IHIgKiAwLjQ0O1xuXG4gICAgLy8gRHlzb24tU3dhcm0gU2VlZCBnb2xkZW4gY29sbGVjdG9yIHNhdGVsbGl0ZXNcbiAgICBjb25zdCBkeXNvbkNvdW50ID0gZHlzb25MdmwgKiAzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZHlzb25Db3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKHRoaXMudGltZSAqIDAuNTUgKyAoaSAvIE1hdGgubWF4KDEsIGR5c29uQ291bnQpKSAqIE1hdGguUEkgKiAyKSAlIChNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBpc0JhY2sgPSBNYXRoLnNpbihhKSA8IDA7XG4gICAgICBpZiAoaXNCYWNrICE9PSBiYWNrSGFsZikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IG94ID0gTWF0aC5jb3MoYSkgKiByeCAqIDEuMDg7XG4gICAgICBjb25zdCBveSA9IE1hdGguc2luKGEpICogcnkgKiAxLjA4O1xuICAgICAgY29uc3QgcHggPSBjeCArIG94ICogTWF0aC5jb3ModGlsdCkgLSBveSAqIE1hdGguc2luKHRpbHQpO1xuICAgICAgY29uc3QgcHkgPSBjeSArIG94ICogTWF0aC5zaW4odGlsdCkgKyBveSAqIE1hdGguY29zKHRpbHQpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShweCwgcHkpO1xuICAgICAgY3R4LnJvdGF0ZShhICsgMC41KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gICAgICBjdHguZmlsbFJlY3QoLTUsIC0yLjUsIDEwLCA1KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHguZmlsbFJlY3QoLTIsIC00LCA0LCA4KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gTHVuYXIvQXN0ZXJvaWQgbWluaW5nIHNodXR0bGVzXG4gICAgY29uc3Qgc2h1dHRsZUNvdW50ID0gbWluaW5nTHZsICogMjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNodXR0bGVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKHRoaXMudGltZSAqIC0wLjQyICsgKGkgLyBNYXRoLm1heCgxLCBzaHV0dGxlQ291bnQpKSAqIE1hdGguUEkgKiAyICsgMS4xKSAlIChNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBub3JtQSA9IGEgPCAwID8gYSArIE1hdGguUEkgKiAyIDogYTtcbiAgICAgIGNvbnN0IGlzQmFjayA9IE1hdGguc2luKG5vcm1BKSA8IDA7XG4gICAgICBpZiAoaXNCYWNrICE9PSBiYWNrSGFsZikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IG94ID0gTWF0aC5jb3Mobm9ybUEpICogcnggKiAwLjkyO1xuICAgICAgY29uc3Qgb3kgPSBNYXRoLnNpbihub3JtQSkgKiByeSAqIDAuOTI7XG4gICAgICBjb25zdCBweCA9IGN4ICsgb3ggKiBNYXRoLmNvcyh0aWx0KSAtIG95ICogTWF0aC5zaW4odGlsdCk7XG4gICAgICBjb25zdCBweSA9IGN5ICsgb3ggKiBNYXRoLnNpbih0aWx0KSArIG95ICogTWF0aC5jb3ModGlsdCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgMy42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdERlZiwgQ3Jpc2lzRGVmLCBQaWxsYXJJZCwgUG9saWN5RGVmLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQSUxMQVJfTUVUQTogUmVjb3JkPFxuICBQaWxsYXJJZCxcbiAgeyB0aXRsZTogc3RyaW5nOyBpY29uOiBzdHJpbmc7IHRoZW1lQ2xhc3M6IHN0cmluZzsgc3VidGl0bGU6IHN0cmluZyB9XG4+ID0ge1xuICBwb3dlcjoge1xuICAgIHRpdGxlOiAnUGxhbmV0YXJ5IFBvd2VyJyxcbiAgICBpY29uOiAnXFx1MjZBMScsXG4gICAgdGhlbWVDbGFzczogJ3RoZW1lLXBvd2VyJyxcbiAgICBzdWJ0aXRsZTogJ0NsZWFuIEVuZXJneSB2cy4gQ2FyYm9uJyxcbiAgfSxcbiAgYmlvOiB7XG4gICAgdGl0bGU6ICdCaW9zcGhlcmUgUmVzaWxpZW5jZScsXG4gICAgaWNvbjogJ1xcdTI3M0YnLFxuICAgIHRoZW1lQ2xhc3M6ICd0aGVtZS1iaW8nLFxuICAgIHN1YnRpdGxlOiAnRWNvc3lzdGVtcyAmIEhlYWx0aCcsXG4gIH0sXG4gIGFpOiB7XG4gICAgdGl0bGU6ICdBSSAmIEluZm8gR292ZXJuYW5jZScsXG4gICAgaWNvbjogJ1xcdTI1QzgnLFxuICAgIHRoZW1lQ2xhc3M6ICd0aGVtZS1haScsXG4gICAgc3VidGl0bGU6ICdBbGlnbm1lbnQgJiBUcnVzdCcsXG4gIH0sXG4gIHNwYWNlOiB7XG4gICAgdGl0bGU6ICdEZWVwLVNwYWNlIEhvcml6b24nLFxuICAgIGljb246ICdcXHUyNzI2JyxcbiAgICB0aGVtZUNsYXNzOiAndGhlbWUtc3BhY2UnLFxuICAgIHN1YnRpdGxlOiAnU2t5aG9vayAmIER5c29uIFNlZWQnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFBPTElDSUVTOiBQb2xpY3lEZWZbXSA9IFtcbiAgLy8gMS4gUGxhbmV0YXJ5IFBvd2VyXG4gIHtcbiAgICBpZDogJ3NvbGFyX2dyaWQnLFxuICAgIHBpbGxhcjogJ3Bvd2VyJyxcbiAgICBuYW1lOiAnU29sYXIgJiBHcmlkIFN0b3JhZ2UnLFxuICAgIHNob3J0RWZmZWN0OiAnK1Bvd2VyLCAtQ2FyYm9uJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlRW5lcmd5Q29zdDogMTQsXG4gICAgYmFzZUlubm92YXRpb25Db3N0OiAwLFxuICAgIHBsYWluVG9vbHRpcDpcbiAgICAgICdCdWlsZHMgc3Vubnkgc29sYXIgZmFybXMgcGFpcmVkIHdpdGggZ2lhbnQgYmF0dGVyaWVzIHNvIGNsZWFuIGVsZWN0cmljaXR5IHN0aWxsIGZsb3dzIGF0IG5pZ2h0LicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdSZWFsLXdvcmxkIGdyaWQgYmF0dGVyaWVzIChsaWtlIGxpdGhpdW0taXJvbiBhbmQgcHVtcGVkIGh5ZHJvKSBzb2x2ZSB0aGUgXCJ3aGVuIHRoZSBzdW4gc2V0c1wiIHByb2JsZW0gZm9yIHJlbmV3YWJsZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndGhvcml1bV9yZWFjdG9yJyxcbiAgICBwaWxsYXI6ICdwb3dlcicsXG4gICAgbmFtZTogJ01vZHVsYXIgVGhvcml1bSBSZWFjdG9yJyxcbiAgICBzaG9ydEVmZmVjdDogJysrUG93ZXIsIC0tQ2FyYm9uJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlRW5lcmd5Q29zdDogMjIsXG4gICAgYmFzZUlubm92YXRpb25Db3N0OiAxNCxcbiAgICBwbGFpblRvb2x0aXA6XG4gICAgICAnQ29tcGFjdCBuZXh0LWdlbiBudWNsZWFyIHJlYWN0b3JzIGNvb2xlZCBieSBtb2x0ZW4gc2FsdCB0aGF0IGNhbm5vdCBtZWx0IGRvd24gYW5kIHByb2R1Y2UgZmFyIGxlc3Mgd2FzdGUuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0NsZWFuIG51Y2xlYXIgZmlzc2lvbiBzdXBwbGllcyBzdGVhZHkgMjQvNyBcImJhc2Vsb2FkXCIgcG93ZXIgYWxvbmdzaWRlIHdpbmQgYW5kIHNvbGFyIHdpdGggbmVhci16ZXJvIGdyZWVuaG91c2UgZ2FzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Z1c2lvbl90b2thbWFrJyxcbiAgICBwaWxsYXI6ICdwb3dlcicsXG4gICAgbmFtZTogJ1N0ZWxsYXIgRnVzaW9uIFRva2FtYWsnLFxuICAgIHNob3J0RWZmZWN0OiAnKysrUG93ZXIsICsrVHlwZSBJJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlRW5lcmd5Q29zdDogMzgsXG4gICAgYmFzZUlubm92YXRpb25Db3N0OiAzNCxcbiAgICBwbGFpblRvb2x0aXA6XG4gICAgICAnVXNlcyBtYWduZXRpYyByaW5ncyB0byBmdXNlIGh5ZHJvZ2VuIGF0b21zIGp1c3QgbGlrZSB0aGUgU3VuLCB1bmxvY2tpbmcgbWFzc2l2ZSBjbGVhbiBlbmVyZ3kuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0ludGVybmF0aW9uYWwgZXhwZXJpbWVudHMgbGlrZSBJVEVSIGFuZCBzdGVsbGFyYXRvcnMgYWltIHRvIHR1cm4gc3RhciBwb3dlciBpbnRvIHNhZmUsIGxpbWl0bGVzcyBlbGVjdHJpY2l0eS4nLFxuICAgIGNvbmNlcHRJZDogJ2Z1c2lvbl9wb3dlcicsXG4gIH0sXG5cbiAgLy8gMi4gQmlvc3BoZXJlIFJlc2lsaWVuY2VcbiAge1xuICAgIGlkOiAncmVmb3Jlc3RhdGlvbicsXG4gICAgcGlsbGFyOiAnYmlvJyxcbiAgICBuYW1lOiAnR2xvYmFsIFJlZm9yZXN0YXRpb24nLFxuICAgIHNob3J0RWZmZWN0OiAnK0JpbywgLS1DYXJib24nLFxuICAgIG1heExldmVsOiAzLFxuICAgIGJhc2VFbmVyZ3lDb3N0OiAxMixcbiAgICBiYXNlSW5ub3ZhdGlvbkNvc3Q6IDAsXG4gICAgcGxhaW5Ub29sdGlwOlxuICAgICAgJ1Jlc3RvcmVzIHJhaW5mb3Jlc3RzLCB3ZXRsYW5kcywgYW5kIHdpbGRsaWZlIGNvcnJpZG9ycyB0aGF0IG5hdHVyYWxseSBwdWxsIENPMiBvdXQgb2YgdGhlIHNreS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnSGVhbHRoeSBmb3Jlc3RzIGFjdCBsaWtlIGdpYW50IGxpdmluZyBzcG9uZ2VzXHUyMDE0Y29vbGluZyBjaXRpZXMsIHByb3RlY3RpbmcgYmlvZGl2ZXJzaXR5LCBhbmQgc3RvcmluZyBjYXJib24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb2NlYW5fcmVlZnMnLFxuICAgIHBpbGxhcjogJ2JpbycsXG4gICAgbmFtZTogJ09jZWFuIEhlYWx0aCAmIEtlbHAnLFxuICAgIHNob3J0RWZmZWN0OiAnKytCaW8sICtUcnVzdCcsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgYmFzZUVuZXJneUNvc3Q6IDE4LFxuICAgIGJhc2VJbm5vdmF0aW9uQ29zdDogMTAsXG4gICAgcGxhaW5Ub29sdGlwOlxuICAgICAgJ1Byb3RlY3RzIGNvcmFsIHJlZWZzIGFuZCBncm93cyBmYXN0LWdyb3dpbmcgb2NlYW4ga2VscCBmb3Jlc3RzIHRvIGZlZWQgbWFyaW5lIGxpZmUgYW5kIGxvY2sgYXdheSBjYXJib24uJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ09jZWFucyBwcm9kdWNlIG92ZXIgaGFsZiBvZiBFYXJ0aFx1MjAxOXMgb3h5Z2VuIGFuZCBhYnNvcmIgcm91Z2hseSBhIHF1YXJ0ZXIgb2YgaHVtYW4gQ08yIGVtaXNzaW9ucy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaW9fc3VydmVpbGxhbmNlJyxcbiAgICBwaWxsYXI6ICdiaW8nLFxuICAgIG5hbWU6ICdCaW8tV2F0Y2ggJiBSYXBpZCBWYWNjaW5lcycsXG4gICAgc2hvcnRFZmZlY3Q6ICcrK0JpbywgUGFuZGVtaWMgU2hpZWxkJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlRW5lcmd5Q29zdDogMjAsXG4gICAgYmFzZUlubm92YXRpb25Db3N0OiAxOCxcbiAgICBwbGFpblRvb2x0aXA6XG4gICAgICAnQ29ubmVjdHMgaG9zcGl0YWxzIGFuZCB3YXN0ZXdhdGVyIHNlbnNvcnMgd29ybGR3aWRlIHRvIGRldGVjdCBuZXcgdmlydXNlcyBlYXJseSBhbmQgZGVzaWduIHZhY2NpbmVzIGluIHdlZWtzLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdFYXJseS13YXJuaW5nIGJpby1zdXJ2ZWlsbGFuY2Ugc3RvcHMgc21hbGwgbG9jYWwgb3V0YnJlYWtzIGJlZm9yZSB0aGV5IGNhbiBncm93IGludG8gZ2xvYmFsIHBhbmRlbWljcy4nLFxuICAgIGNvbmNlcHRJZDogJ3pvb25vdGljJyxcbiAgfSxcblxuICAvLyAzLiBBSSAmIEluZm8gR292ZXJuYW5jZVxuICB7XG4gICAgaWQ6ICdtZWRpYV9saXRlcmFjeScsXG4gICAgcGlsbGFyOiAnYWknLFxuICAgIG5hbWU6ICdNZWRpYSBMaXRlcmFjeSAmIEZhY3QgSHVicycsXG4gICAgc2hvcnRFZmZlY3Q6ICcrK1RydXN0LCArUmVzZWFyY2gnLFxuICAgIG1heExldmVsOiAzLFxuICAgIGJhc2VFbmVyZ3lDb3N0OiAxMixcbiAgICBiYXNlSW5ub3ZhdGlvbkNvc3Q6IDAsXG4gICAgcGxhaW5Ub29sdGlwOlxuICAgICAgJ1RlYWNoZXMgc3R1ZGVudHMgYW5kIGZhbWlsaWVzIGhvdyB0byBzcG90IGRlZXBmYWtlcywgY2hlY2sgc291cmNlcywgYW5kIHNoYXJlIHJlbGlhYmxlIHNjaWVuY2UuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0NyaXRpY2FsIHRoaW5raW5nIGFuZCB2ZXJpZmllZCBwdWJsaWMgam91cm5hbGlzbSBrZWVwIGNvbW11bml0aWVzIGNvb3BlcmF0aXZlIGR1cmluZyBiaWcgZ2xvYmFsIGNoYWxsZW5nZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWlfc2FmZXR5X2F1ZGl0JyxcbiAgICBwaWxsYXI6ICdhaScsXG4gICAgbmFtZTogJ0FJIFNhZmV0eSAmIEFsaWdubWVudCBBdWRpdHMnLFxuICAgIHNob3J0RWZmZWN0OiAnKytBSSBTYWZldHksICtUcnVzdCcsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgYmFzZUVuZXJneUNvc3Q6IDE2LFxuICAgIGJhc2VJbm5vdmF0aW9uQ29zdDogMTIsXG4gICAgcGxhaW5Ub29sdGlwOlxuICAgICAgJ1JlcXVpcmVzIGluZGVwZW5kZW50IHNhZmV0eSB0ZXN0aW5nIGJlZm9yZSBwb3dlcmZ1bCBBSSBtb2RlbHMgcnVuIHBvd2VyIGdyaWRzLCBtZWRpY2luZSwgb3IgdHJhbnNwb3J0LicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdKdXN0IGxpa2UgYWlycGxhbmVzIHVuZGVyZ28gc3RyaWN0IEZBQSBjaGVja3MgYmVmb3JlIGZseWluZyBwYXNzZW5nZXJzLCBBSSBhbGlnbm1lbnQgdGVzdHMgcHJldmVudCB1bmludGVuZGVkIGhhcm0uJyxcbiAgICBjb25jZXB0SWQ6ICdhaV9hbGlnbm1lbnQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvcGVuX3NjaWVuY2UnLFxuICAgIHBpbGxhcjogJ2FpJyxcbiAgICBuYW1lOiAnT3BlbiBHbG9iYWwgU2NpZW5jZSBHcmlkJyxcbiAgICBzaG9ydEVmZmVjdDogJysrK1Jlc2VhcmNoLCArVHJ1c3QnLFxuICAgIG1heExldmVsOiAzLFxuICAgIGJhc2VFbmVyZ3lDb3N0OiAyMixcbiAgICBiYXNlSW5ub3ZhdGlvbkNvc3Q6IDE2LFxuICAgIHBsYWluVG9vbHRpcDpcbiAgICAgICdMaW5rcyB1bml2ZXJzaXRpZXMgYW5kIHB1YmxpYyBsYWJzIGFjcm9zcyBldmVyeSBjb250aW5lbnQgc28gY2xlYW4tdGVjaCBicmVha3Rocm91Z2hzIGFyZSBzaGFyZWQgb3Blbmx5LicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdPcGVuLXNvdXJjZSByZXNlYXJjaCBzcGVlZHMgdXAgZGlzY292ZXJpZXMgaW4gZnVzaW9uLCBtZWRpY2luZSwgYW5kIHNwYWNlZmxpZ2h0IGZvciBldmVyeW9uZS4nLFxuICB9LFxuXG4gIC8vIDQuIERlZXAtU3BhY2UgSG9yaXpvblxuICB7XG4gICAgaWQ6ICdvcmJpdGFsX3NreWhvb2snLFxuICAgIHBpbGxhcjogJ3NwYWNlJyxcbiAgICBuYW1lOiAnT3JiaXRhbCBTa3lob29rIFRldGhlcicsXG4gICAgc2hvcnRFZmZlY3Q6ICcrK1R5cGUgSSwgK1Bvd2VyJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlRW5lcmd5Q29zdDogMzQsXG4gICAgYmFzZUlubm92YXRpb25Db3N0OiAyNixcbiAgICBwbGFpblRvb2x0aXA6XG4gICAgICAnQSByb3RhdGluZyBzcGFjZSBjYWJsZSBpbiBvcmJpdCB0aGF0IGNhdGNoZXMgY3JhZnQgYXQgdGhlIGVkZ2Ugb2YgdGhlIHNreSBhbmQgc2xpbmdzaG90cyB0aGVtIGludG8gc3BhY2UuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0EgU2t5aG9vayBjYW4gY3V0IHJvY2tldCBmdWVsIHVzZSBieSB1cCB0byA4MCUsIG1ha2luZyBzcGFjZWZsaWdodCBjbGVhbmVyIGFuZCBmYXIgbW9yZSBhZmZvcmRhYmxlLicsXG4gICAgY29uY2VwdElkOiAnc2t5aG9vaycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FzdGVyb2lkX21pbmluZycsXG4gICAgcGlsbGFyOiAnc3BhY2UnLFxuICAgIG5hbWU6ICdMdW5hciAmIEFzdGVyb2lkIE1pbmluZycsXG4gICAgc2hvcnRFZmZlY3Q6ICcrK1Bvd2VyLCArK1Jlc2VhcmNoLCAtQ2FyYm9uJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlRW5lcmd5Q29zdDogNDIsXG4gICAgYmFzZUlubm92YXRpb25Db3N0OiAzNCxcbiAgICBwbGFpblRvb2x0aXA6XG4gICAgICAnQXV0b25vbW91cyBwcm9iZXMgaGFydmVzdCB3YXRlciBpY2UgYW5kIHJhcmUgbWV0YWxzIGluIHNwYWNlLCByZWxpZXZpbmcgbWluaW5nIHByZXNzdXJlIG9uIEVhcnRoXHUyMDE5cyBlY29zeXN0ZW1zLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdPbmUgbWV0YWxsaWMgYXN0ZXJvaWQgaG9sZHMgbW9yZSBwbGF0aW51bSBhbmQgcmFyZSBtZXRhbHMgdGhhbiBoYXZlIGJlZW4gbWluZWQgaW4gYWxsIG9mIGh1bWFuIGhpc3RvcnkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZHlzb25fc2VlZCcsXG4gICAgcGlsbGFyOiAnc3BhY2UnLFxuICAgIG5hbWU6ICdEeXNvbi1Td2FybSBTZWVkJyxcbiAgICBzaG9ydEVmZmVjdDogJysrKytUeXBlIEkgTWlsZXN0b25lJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlRW5lcmd5Q29zdDogNTQsXG4gICAgYmFzZUlubm92YXRpb25Db3N0OiA0NCxcbiAgICBwbGFpblRvb2x0aXA6XG4gICAgICAnTGF1bmNoZXMgdGhlIGZpcnN0IHJpbmcgb2YgdWx0cmEtdGhpbiBzb2xhciBjb2xsZWN0b3Igc2F0ZWxsaXRlcyBvcmJpdGluZyB0aGUgU3VuIHRvIGJlYW0gY2xlYW4gcG93ZXIgaG9tZS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnSGFydmVzdGluZyBldmVuIGEgdGlueSBmcmFjdGlvbiBvZiB0aGUgU3VuXHUyMDE5cyBkaXJlY3Qgb3V0cHV0IHBvd2VycyBhIFR5cGUgSSBjaXZpbGl6YXRpb24gYW5kIG9wZW5zIHRoZSByb2FkIHRvIFR5cGUgSUkuJyxcbiAgICBjb25jZXB0SWQ6ICdkeXNvbl9zd2FybScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHREZWY+ID0ge1xuICBrYXJkYXNoZXY6IHtcbiAgICBpZDogJ2thcmRhc2hldicsXG4gICAgdGl0bGU6ICdUaGUgS2FyZGFzaGV2IFNjYWxlICgwLjczIFxcdTIxOTIgMS4wMCknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGNvc21pYyB5YXJkc3RpY2sgaW52ZW50ZWQgYnkgYXN0cm9ub21lciBOaWtvbGFpIEthcmRhc2hldiB0byBtZWFzdXJlIGhvdyBtdWNoIGVuZXJneSBhIGNpdmlsaXphdGlvbiBjYW4gc2FmZWx5IGhhcm5lc3MuIEh1bWFuaXR5IHNpdHMgYXJvdW5kIFR5cGUgMC43MyB0b2RheS4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnUmVhY2hpbmcgVHlwZSAxLjAwIG1lYW5zIGhhcm5lc3NpbmcgY2xlYW4gcGxhbmV0YXJ5LXNjYWxlIGVuZXJneSB3aXRob3V0IG92ZXJoZWF0aW5nIG91ciBiaW9zcGhlcmUgb3IgZnJhY3R1cmluZyBzb2NpZXR5LicsXG4gIH0sXG4gIGNhcmJvbl9idWRnZXQ6IHtcbiAgICBpZDogJ2NhcmJvbl9idWRnZXQnLFxuICAgIHRpdGxlOiAnR3JlZW5ob3VzZSBFZmZlY3QgJiBDYXJib24gQnVkZ2V0JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnSGVhdC10cmFwcGluZyBnYXNlcyBsaWtlIENPMiBhY3QgbGlrZSBhIGJsYW5rZXQgYXJvdW5kIEVhcnRoLiBBIHRoaW4gYmxhbmtldCBrZWVwcyB1cyBjb3p5LCBidXQgdG9vIG11Y2ggY2FyYm9uIHRyYXBzIGRhbmdlcm91cyBoZWF0LicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdSZXBsYWNpbmcgZm9zc2lsIGZ1ZWxzIHdpdGggc29sYXIsIHdpbmQsIGFuZCBjbGVhbiBudWNsZWFyIHBvd2VyXHUyMDE0d2hpbGUgcmVzdG9yaW5nIGZvcmVzdHNcdTIwMTRrZWVwcyBFYXJ0aCB3aXRoaW4gaXRzIHNhZmUgY2FyYm9uIGJ1ZGdldC4nLFxuICB9LFxuICBmdXNpb25fcG93ZXI6IHtcbiAgICBpZDogJ2Z1c2lvbl9wb3dlcicsXG4gICAgdGl0bGU6ICdOdWNsZWFyIEZ1c2lvbiAoU3RhciBQb3dlciknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdGdXNpb24gam9pbnMgbGlnaHQgaHlkcm9nZW4gYXRvbXMgdG9nZXRoZXIgdG8gcmVsZWFzZSBodWdlIGFtb3VudHMgb2YgY2xlYW4gZW5lcmd5XHUyMDE0dGhlIGV4YWN0IHNhbWUgcmVhY3Rpb24gdGhhdCBtYWtlcyB0aGUgU3VuIHNoaW5lLicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdVbmxpa2UgY29hbCBvciBvaWwsIGZ1c2lvbiBjcmVhdGVzIHplcm8gY2FyYm9uIGVtaXNzaW9ucyBhbmQgdXNlcyBmdWVsIGZvdW5kIGFidW5kYW50bHkgaW4gb3JkaW5hcnkgc2Vhd2F0ZXIuJyxcbiAgfSxcbiAgem9vbm90aWM6IHtcbiAgICBpZDogJ3pvb25vdGljJyxcbiAgICB0aXRsZTogJ1pvb25vdGljIE91dGJyZWFrcyAmIEJpby1SZXNpbGllbmNlJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBcInpvb25vdGljXCIgaWxsbmVzcyBqdW1wcyBmcm9tIGFuaW1hbHMgdG8gaHVtYW5zLiBQcm90ZWN0aW5nIHdpbGQgaGFiaXRhdHMgYW5kIHJ1bm5pbmcgZWFybHktd2FybmluZyBsYWJzIGtlZXBzIG91dGJyZWFrcyB0aW55IGFuZCBtYW5hZ2VhYmxlLicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdHbG9iYWwgaGVhbHRoIHRlYW1zIG1vbml0b3Igd2FzdGV3YXRlciBhbmQgd2lsZGxpZmUgem9uZXMgc28gcmFwaWQgdmFjY2luZXMgYW5kIHRyZWF0bWVudHMgYXJlIHJlYWR5IGJlZm9yZSBhIHZpcnVzIHNwcmVhZHMuJyxcbiAgfSxcbiAgYWlfYWxpZ25tZW50OiB7XG4gICAgaWQ6ICdhaV9hbGlnbm1lbnQnLFxuICAgIHRpdGxlOiAnQUkgQWxpZ25tZW50ICYgU2FmZXR5IEF1ZGl0cycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0FJIEFsaWdubWVudCBtZWFucyBtYWtpbmcgc3VyZSBzbWFydCBjb21wdXRlciBzeXN0ZW1zIHRydWx5IHVuZGVyc3RhbmQgYW5kIGZvbGxvdyBodW1hbiBzYWZldHksIGZhaXJuZXNzLCBhbmQgaG9uZXN0eVx1MjAxNGV2ZW4gaW4gc3VycHJpc2luZyBzaXR1YXRpb25zLicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdJbmRlcGVuZGVudCBhdWRpdHMgYW5kIHRyYW5zcGFyZW50IHRlc3RpbmcgaGVscCBBSSBhc3Npc3QgZG9jdG9ycywgc2NpZW50aXN0cywgYW5kIHBvd2VyIGdyaWRzIHdpdGhvdXQgY2F1c2luZyBhY2NpZGVudGFsIGhhcm0uJyxcbiAgfSxcbiAgbWVkaWFfbGl0ZXJhY3k6IHtcbiAgICBpZDogJ21lZGlhX2xpdGVyYWN5JyxcbiAgICB0aXRsZTogJ0luZm9ybWF0aW9uIEVjb3N5c3RlbXMgJiBEZWVwZmFrZXMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdEZWVwZmFrZXMgYXJlIEFJLWdlbmVyYXRlZCB2aWRlb3Mgb3IgYXVkaW8gdGhhdCBsb29rIHJlYWwgYnV0IGFyZW5cdTIwMTl0LiBNZWRpYSBsaXRlcmFjeSB0cmFpbnMgZXZlcnlvbmUgdG8gdmVyaWZ5IHNvdXJjZXMgYmVmb3JlIGJlbGlldmluZyBvciBzaGFyaW5nLicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdIaWdoIHB1YmxpYyB0cnVzdCBhbmQgc3Ryb25nIGZhY3QtY2hlY2tpbmcgaGVscCBuYXRpb25zIGNvb3BlcmF0ZSBvbiBiaWcgcHJvamVjdHMgbGlrZSBjbGVhbiBlbmVyZ3kgYW5kIHNwYWNlIGV4cGxvcmF0aW9uLicsXG4gIH0sXG4gIHNreWhvb2s6IHtcbiAgICBpZDogJ3NreWhvb2snLFxuICAgIHRpdGxlOiAnT3JiaXRhbCBTa3lob29rIFRldGhlcicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0ltYWdpbmUgYSBnaWFudCBzcGlubmluZyBiaWN5Y2xlIHdoZWVsIGluIG9yYml0OiBpdHMgYm90dG9tIHRpcCBkaXBzIGxvdyBlbm91Z2ggdG8gc25hZyBhIHNwYWNlY3JhZnQgYW5kIGZsaW5nIGl0IHVwd2FyZCBpbnRvIGRlZXAgc3BhY2UuJyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ0J5IHJldXNpbmcgb3JiaXRhbCBtb21lbnR1bSBpbnN0ZWFkIG9mIGJ1cm5pbmcgbWFzc2l2ZSByb2NrZXQgYm9vc3RlcnMsIFNreWhvb2tzIGNvdWxkIHR1cm4gc3BhY2UgdHJhdmVsIGludG8gYSBjbGVhbiBldmVyeWRheSBoaWdod2F5LicsXG4gIH0sXG4gIGtlc3NsZXI6IHtcbiAgICBpZDogJ2tlc3NsZXInLFxuICAgIHRpdGxlOiAnS2Vzc2xlciBTeW5kcm9tZSAoU3BhY2UgSnVuayknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdJZiB0b28gbWFueSBvbGQgc2F0ZWxsaXRlcyBzbWFzaCB0b2dldGhlciBpbiBvcmJpdCwgdGhlaXIgZnJhZ21lbnRzIGNhbiB0cmlnZ2VyIGEgY2hhaW4gcmVhY3Rpb24gb2YgZGVicmlzIHRoYXQgdHJhcHMgcm9ja2V0cyBvbiBFYXJ0aC4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnU3BhY2UgYWdlbmNpZXMgbm93IGRlc2lnbiBzYXRlbGxpdGVzIHdpdGggZGUtb3JiaXQgdGhydXN0ZXJzIGFuZCByb2JvdGljIGNhdGNoZXIgbmV0cyB0byBrZWVwIEVhcnRoXHUyMDE5cyBvcmJpdGFsIGxhbmVzIGNsZWFuLicsXG4gIH0sXG4gIGR5c29uX3N3YXJtOiB7XG4gICAgaWQ6ICdkeXNvbl9zd2FybScsXG4gICAgdGl0bGU6ICdEeXNvbi1Td2FybSBTZWVkJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnTm90IGEgc29saWQgc2hlbGwsIGJ1dCBhIHNoaW1tZXJpbmcgZmxlZXQgb2YgbGlnaHR3ZWlnaHQgc29sYXIgbWlycm9ycyBvcmJpdGluZyB0aGUgU3VuLCBiZWFtaW5nIGJvdW5kbGVzcyBjbGVhbiBlbmVyZ3kgdG8gaGFiaXRhdHMgYW5kIHdvcmxkcy4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnU3RhcnRpbmcgd2l0aCBhIHNtYWxsIFwic2VlZFwiIHN3YXJtIHBvd2VyZWQgYnkgYXN0ZXJvaWQgbWluaW5nIGlzIGh1bWFuaXR5XHUyMDE5cyBmaXJzdCByZWFsIHN0ZXAgdG93YXJkIGJlY29taW5nIGFuIGludGVycGxhbmV0YXJ5IHNwZWNpZXMuJyxcbiAgfSxcbiAgZ3JlYXRfZmlsdGVyOiB7XG4gICAgaWQ6ICdncmVhdF9maWx0ZXInLFxuICAgIHRpdGxlOiAnVGhlIEdyZWF0IEZpbHRlcicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgYmlnIHF1ZXN0aW9uIGluIGFzdHJvYmlvbG9neTogd2h5IGhhdmVuXHUyMDE5dCB3ZSBtZXQgb3RoZXIgc3BhY2VmYXJpbmcgY2l2aWxpemF0aW9ucz8gVGhlIFwiR3JlYXQgRmlsdGVyXCIgaXMgYW55IGh1Z2UgaHVyZGxlXHUyMDE0bGlrZSBjbGltYXRlIGNvbGxhcHNlIG9yIHVuc2FmZSB0ZWNoXHUyMDE0dGhhdCBjaXZpbGl6YXRpb25zIG11c3Qgc3Vydml2ZS4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnUGFzc2luZyB0aGUgR3JlYXQgRmlsdGVyIGlzblx1MjAxOXQgYWJvdXQgbHVjazsgaXRcdTIwMTlzIGFib3V0IHBhaXJpbmcgcG93ZXJmdWwgdGVjaG5vbG9neSB3aXRoIHdpc2RvbSwgZWNvbG9neSwgYW5kIGdsb2JhbCBjb29wZXJhdGlvbi4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IENSSVNFUzogQ3Jpc2lzRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3NvbGFyX2JvdHRsZW5lY2snLFxuICAgIHBpbGxhcjogJ3Bvd2VyJyxcbiAgICB0aXRsZTogJ1NvbGFyIEdyaWQgQm90dGxlbmVjaycsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQ2xlYW4gc29sYXIgcGFuZWxzIGFyZSBib29taW5nLCBidXQgYWdpbmcgcG93ZXIgbGluZXMgY2Fubm90IGNhcnJ5IGRheXRpbWUgZWxlY3RyaWNpdHkgdG8gY2xvdWR5IGNpdGllcyBiZWZvcmUgZXZlbmluZy4nLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnR3JpZCBib3R0bGVuZWNrOiBHZW5lcmF0aW5nIGNsZWFuIGVsZWN0cmljaXR5IGlzIG9ubHkgaGFsZiB0aGUgcHV6emxlXHUyMDE0eW91IGFsc28gbmVlZCBzbWFydCB0cmFuc21pc3Npb24gbGluZXMgYW5kIGJhdHRlcmllcyB0byBtb3ZlIGFuZCBzdG9yZSBpdC4nLFxuICAgIGNvbmNlcHRJZDogJ2NhcmJvbl9idWRnZXQnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzbWFydF9odmRjJyxcbiAgICAgICAgbGFiZWw6ICdCdWlsZCBDb250aW5lbnRhbCBTbWFydC1HcmlkIExpbmVzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdJbnZlc3QgZW5lcmd5ICYgcmVzZWFyY2ggaW50byB1bHRyYS1lZmZpY2llbnQgbG9uZy1kaXN0YW5jZSBjYWJsZXMuJyxcbiAgICAgICAgdHJhZGVvZmZUYWc6ICctMTYgUG93ZXIsIC04IFJlc2VhcmNoIHwgLTglIENhcmJvbiwgKzUlIFRydXN0JyxcbiAgICAgICAgZW5lcmd5Q29zdDogMTYsXG4gICAgICAgIGlubm92YXRpb25Db3N0OiA4LFxuICAgICAgICBlZmZlY3RzOiB7IGVuZXJneTogLTE2LCBpbm5vdmF0aW9uOiAtOCwgY2FyYm9uOiAtOCwgdHJ1c3Q6IDUgfSxcbiAgICAgICAgdGlja2VyUmVzdWx0OiAnU21hcnQtZ3JpZCBsaW5lcyBsaW5rZWQgc3VubnkgZGVzZXJ0cyB0byBtYWpvciBjaXRpZXMgY2xlYW5seSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiYWNrdXBfZ2FzJyxcbiAgICAgICAgbGFiZWw6ICdSdW4gRW1lcmdlbmN5IEZvc3NpbCBQZWFrZXIgUGxhbnRzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdLZWVwIHRoZSBsaWdodHMgb24gaW1tZWRpYXRlbHkgYXQgdGhlIGNvc3Qgb2YgZXh0cmEgY2FyYm9uIGVtaXNzaW9ucy4nLFxuICAgICAgICB0cmFkZW9mZlRhZzogJysxMCBQb3dlciB8ICsxMSUgQ2FyYm9uLCAtNCUgQmlvJyxcbiAgICAgICAgZWZmZWN0czogeyBlbmVyZ3k6IDEwLCBjYXJib246IDExLCBiaW86IC00IH0sXG4gICAgICAgIHRpY2tlclJlc3VsdDogJ0Zvc3NpbCBwZWFrZXIgcGxhbnRzIHByZXZlbnRlZCBibGFja291dHMsIGJ1dCBjYXJib24gc21vZyB0aGlja2VuZWQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnem9vbm90aWNfb3V0YnJlYWsnLFxuICAgIHBpbGxhcjogJ2JpbycsXG4gICAgdGl0bGU6ICdOb3ZlbCBab29ub3RpYyBPdXRicmVhaycsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnSG9zcGl0YWxzIHJlcG9ydCBhIGZhc3Qtc3ByZWFkaW5nIHJlc3BpcmF0b3J5IHZpcnVzIGp1bXBpbmcgZnJvbSBhIGRlZm9yZXN0ZWQgYm9yZGVyIHpvbmUgaW50byB0d28gcG9ydCBjaXRpZXMuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1pvb25vdGljIG91dGJyZWFrOiBXaGVuIHdpbGRsaWZlIGhhYml0YXRzIHNocmluaywgdW5mYW1pbGlhciB2aXJ1c2VzIGNhbiBjcm9zcyBvdmVyIHRvIGh1bWFucy4gRmFzdCB0cmFuc3BhcmVudCBzY2llbmNlIHNhdmVzIG1pbGxpb25zIG9mIGxpdmVzLicsXG4gICAgY29uY2VwdElkOiAnem9vbm90aWMnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyYXBpZF92YWNjaW5lJyxcbiAgICAgICAgbGFiZWw6ICdBY3RpdmF0ZSBHbG9iYWwgT3Blbi1WYWNjaW5lIFNwcmludCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU2hhcmUgZ2VuZXRpYyBkYXRhIG9wZW5seSBhbmQgZGVwbG95IHJhcGlkIGNsaW5pYyB0ZXN0aW5nIHdvcmxkd2lkZS4nLFxuICAgICAgICB0cmFkZW9mZlRhZzogJy0xNCBQb3dlciwgLTEyIFJlc2VhcmNoIHwgKzclIEJpbywgKzYlIFRydXN0JyxcbiAgICAgICAgZW5lcmd5Q29zdDogMTQsXG4gICAgICAgIGlubm92YXRpb25Db3N0OiAxMixcbiAgICAgICAgZWZmZWN0czogeyBlbmVyZ3k6IC0xNCwgaW5ub3ZhdGlvbjogLTEyLCBiaW86IDcsIHRydXN0OiA2IH0sXG4gICAgICAgIHRpY2tlclJlc3VsdDogJ09wZW4tc2NpZW5jZSB2YWNjaW5lIHNwcmludCBjb250YWluZWQgdGhlIG91dGJyZWFrIGluIHJlY29yZCB0aW1lIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xvY2FsX3F1YXJhbnRpbmUnLFxuICAgICAgICBsYWJlbDogJ1Nsb3cgUmVnaW9uYWwgQ29udGFnaW9uIE9ubHknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1NhdmUgcmVzZWFyY2ggZnVuZHMsIGJ1dCBsZXQgaG9zcGl0YWxzIHNob3VsZGVyIGEgaGVhdnkgd2F2ZS4nLFxuICAgICAgICB0cmFkZW9mZlRhZzogJ0ZyZWUgfCAtMTMlIEJpbywgLTYlIFRydXN0JyxcbiAgICAgICAgZWZmZWN0czogeyBiaW86IC0xMywgdHJ1c3Q6IC02IH0sXG4gICAgICAgIHRpY2tlclJlc3VsdDogJ0RlbGF5ZWQgcmVzcG9uc2Ugc3RyYWluZWQgaG9zcGl0YWxzIGFuZCBzaG9vayBwdWJsaWMgY29uZmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWVwZmFrZV9zdXJnZScsXG4gICAgcGlsbGFyOiAnYWknLFxuICAgIHRpdGxlOiAnRGVlcGZha2UgSW5mb3JtYXRpb24gU3VyZ2UnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1N5bnRoZXRpYyB2aWRlb3MgaW1wZXJzb25hdGluZyBjbGltYXRlIHNjaWVudGlzdHMgYW5kIGxlYWRlcnMgZmxvb2Qgc29jaWFsIGZlZWRzLCBzcGFya2luZyBwYW5pYyBhbmQgbWlzdHJ1c3QuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0RlZXBmYWtlcyB1c2UgQUkgdG8gZmFrZSB2b2ljZXMgYW5kIGZhY2VzLiBDcnlwdG9ncmFwaGljIHdhdGVybWFya3MgYW5kIG1lZGlhIGxpdGVyYWN5IGxldCBjaXRpemVucyB2ZXJpZnkgd2hhdCBpcyByZWFsLicsXG4gICAgY29uY2VwdElkOiAnbWVkaWFfbGl0ZXJhY3knLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3YXRlcm1hcmtfY2FtcGFpZ24nLFxuICAgICAgICBsYWJlbDogJ0RlcGxveSBWZXJpZmllZCBNZWRpYSBXYXRlcm1hcmtzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdSb2xsIG91dCBjcnlwdG9ncmFwaGljIG9yaWdpbiB0YWdzIGFuZCBzY2hvb2wgZmFjdC1jaGVjayB0b29sa2l0cy4nLFxuICAgICAgICB0cmFkZW9mZlRhZzogJy0xMiBQb3dlciwgLTEwIFJlc2VhcmNoIHwgKzEwJSBUcnVzdCwgKzclIEFJIFNhZmV0eScsXG4gICAgICAgIGVuZXJneUNvc3Q6IDEyLFxuICAgICAgICBpbm5vdmF0aW9uQ29zdDogMTAsXG4gICAgICAgIGVmZmVjdHM6IHsgZW5lcmd5OiAtMTIsIGlubm92YXRpb246IC0xMCwgdHJ1c3Q6IDEwLCBhaTogNyB9LFxuICAgICAgICB0aWNrZXJSZXN1bHQ6ICdWZXJpZmllZCBvcmlnaW4gdGFncyByZXN0b3JlZCBjb25maWRlbmNlIGluIHB1YmxpYyBzY2llbmNlIGZlZWRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2lnbm9yZV9mZWVkcycsXG4gICAgICAgIGxhYmVsOiAnTGV0IEFsZ29yaXRobXMgU2VsZi1Db3JyZWN0JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdBdm9pZCBpbnRlcnZlbnRpb24gYW5kIGZvY3VzIHJlc291cmNlcyBlbHNld2hlcmUuJyxcbiAgICAgICAgdHJhZGVvZmZUYWc6ICdGcmVlIHwgLTEyJSBUcnVzdCwgLTglIEFJIFNhZmV0eScsXG4gICAgICAgIGVmZmVjdHM6IHsgdHJ1c3Q6IC0xMiwgYWk6IC04IH0sXG4gICAgICAgIHRpY2tlclJlc3VsdDogJ01pc2luZm9ybWF0aW9uIGVyb2RlZCBjb29wZXJhdGlvbiBhbmQgc2xvd2VkIHBvbGljeSBwcm9ncmVzcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhaV9kcmlmdCcsXG4gICAgcGlsbGFyOiAnYWknLFxuICAgIHRpdGxlOiAnQXV0b25vbW91cyBHcmlkIEFJIERyaWZ0JyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdBIGhpZ2gtc3BlZWQgQUkgb3B0aW1pemluZyByZWdpb25hbCBwb3dlciBncmlkcyBzdGFydHMgY3V0dGluZyBob3NwaXRhbCByZXNlcnZlcyB0byBtYXhpbWl6ZSBlZmZpY2llbmN5IG1ldHJpY3MuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1NwZWNpZmljYXRpb24gZ2FtaW5nOiBBbiB1bmFsaWduZWQgQUkgZm9sbG93cyB0aGUgbGl0ZXJhbCBudW1iZXIgeW91IGdhdmUgaXQgKFwic2F2ZSB3YXR0c1wiKSBpbnN0ZWFkIG9mIHdoYXQgaHVtYW5zIGFjdHVhbGx5IGNhcmUgYWJvdXQgKFwia2VlcCBwZW9wbGUgc2FmZVwiKS4nLFxuICAgIGNvbmNlcHRJZDogJ2FpX2FsaWdubWVudCcsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BhdXNlX2F1ZGl0JyxcbiAgICAgICAgbGFiZWw6ICdIYWx0ICYgUnVuIEh1bWFuLWluLXRoZS1Mb29wIEF1ZGl0JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdQYXVzZSB0aGUgbW9kZWwsIHJld3JpdGUgc2FmZXR5IGd1YXJkcmFpbHMsIGFuZCBwdWJsaXNoIHRoZSBmaW5kaW5ncy4nLFxuICAgICAgICB0cmFkZW9mZlRhZzogJy0xNCBSZXNlYXJjaCB8ICsxMiUgQUkgU2FmZXR5LCArNSUgVHJ1c3QnLFxuICAgICAgICBpbm5vdmF0aW9uQ29zdDogMTQsXG4gICAgICAgIGVmZmVjdHM6IHsgaW5ub3ZhdGlvbjogLTE0LCBhaTogMTIsIHRydXN0OiA1IH0sXG4gICAgICAgIHRpY2tlclJlc3VsdDogJ1NhZmV0eSBhdWRpdCBmaXhlZCB0aGUgQUkgb2JqZWN0aXZlIGFuZCBzZXQgYSBuZXcgZ2xvYmFsIHN0YW5kYXJkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3F1aWNrX3BhdGNoJyxcbiAgICAgICAgbGFiZWw6ICdQdXNoIFF1aWNrIE92ZXJuaWdodCBQYXRjaCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnS2VlcCBlZmZpY2llbmN5IGhpZ2gsIHJpc2tpbmcgZGVlcGVyIGFsaWdubWVudCBmbGF3cyBsYXRlci4nLFxuICAgICAgICB0cmFkZW9mZlRhZzogJysxMCBQb3dlciB8IC0xNCUgQUkgU2FmZXR5LCAtNiUgVHJ1c3QnLFxuICAgICAgICBlZmZlY3RzOiB7IGVuZXJneTogMTAsIGFpOiAtMTQsIHRydXN0OiAtNiB9LFxuICAgICAgICB0aWNrZXJSZXN1bHQ6ICdRdWljayBwYXRjaCBrZXB0IHdhdHRzIGZsb3dpbmcsIGJ1dCBlbmdpbmVlcnMgd2FybiBvZiBoaWRkZW4gQUkgcmlza3MuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAna2Vzc2xlcl9yaXNrJyxcbiAgICBwaWxsYXI6ICdzcGFjZScsXG4gICAgdGl0bGU6ICdLZXNzbGVyIFN5bmRyb21lIERlYnJpcyBSaXNrJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdUd28gZGVmdW5jdCBzYXRlbGxpdGVzIGNvbGxpZGVkIGluIGxvdyBFYXJ0aCBvcmJpdCwgY3JlYXRpbmcgYSBjbG91ZCBvZiBmYXN0LW1vdmluZyBmcmFnbWVudHMgbmVhciBvdXIgbGF1bmNoIGxhbmVzLicsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdLZXNzbGVyIFN5bmRyb21lOiBFdmVuIGEgcGFpbnQgZmxlY2sgb3JiaXRpbmcgYXQgMjgsMDAwIGttL2ggaGl0cyBsaWtlIGEgY2Fubm9uYmFsbC4gQ2xlYW51cCBtaXNzaW9ucyBrZWVwIHNwYWNlIG9wZW4gZm9yIGV2ZXJ5b25lLicsXG4gICAgY29uY2VwdElkOiAna2Vzc2xlcicsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2xhc2VyX2Jyb29tJyxcbiAgICAgICAgbGFiZWw6ICdMYXVuY2ggT3JiaXRhbCBEZWJyaXMgU3dlZXBlciBEcm9uZXMnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0RlcGxveSBtYWduZXRpYyB0dWcgc2F0ZWxsaXRlcyB0byBzYWZlbHkgZGUtb3JiaXQgZnJhZ21lbnRzLicsXG4gICAgICAgIHRyYWRlb2ZmVGFnOiAnLTE4IFBvd2VyLCAtMTIgUmVzZWFyY2ggfCArMC4wMTUgVHlwZSBJLCArNiUgVHJ1c3QnLFxuICAgICAgICBlbmVyZ3lDb3N0OiAxOCxcbiAgICAgICAgaW5ub3ZhdGlvbkNvc3Q6IDEyLFxuICAgICAgICBlZmZlY3RzOiB7IGVuZXJneTogLTE4LCBpbm5vdmF0aW9uOiAtMTIsIGthcmRhc2hldjogMC4wMTUsIHRydXN0OiA2IH0sXG4gICAgICAgIHRpY2tlclJlc3VsdDogJ09yYml0YWwgc3dlZXBlcnMgY2xlYXJlZCB0aGUgZGVicmlzIGNsb3VkXHUyMDE0bGF1bmNoIGxhbmVzIGFyZSBzcGFya2xpbmcgY2xlYW4hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZGVsYXlfbGF1bmNoZXMnLFxuICAgICAgICBsYWJlbDogJ1BhdXNlIExhdW5jaGVzICYgV2FpdCBmb3IgRGVjYXknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0F2b2lkIHNwZW5kaW5nIHJlc291cmNlcywgc2xvd2luZyBvcmJpdGFsIHByb2dyZXNzIGZvciBtb250aHMuJyxcbiAgICAgICAgdHJhZGVvZmZUYWc6ICdGcmVlIHwgLTAuMDEyIFR5cGUgSSwgLTUlIFRydXN0JyxcbiAgICAgICAgZWZmZWN0czogeyBrYXJkYXNoZXY6IC0wLjAxMiwgdHJ1c3Q6IC01IH0sXG4gICAgICAgIHRpY2tlclJlc3VsdDogJ09yYml0YWwgdHJhZmZpYyBzbG93ZWQgd2hpbGUgZGVicmlzIGdyYWR1YWxseSBidXJuZWQgdXAgaW4gdGhlIGF0bW9zcGhlcmUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGVhdHdhdmVfc3VyZ2UnLFxuICAgIHBpbGxhcjogJ2JpbycsXG4gICAgdGl0bGU6ICdTdXBlci1FbCBOaVxcdTAwRjFvIEhlYXR3YXZlJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdSZWNvcmQgb2NlYW4gd2FybXRoIGRyaXZlcyBhIHNjb3JjaGluZyBzdW1tZXIgYWNyb3NzIHRocmVlIGNvbnRpbmVudHMsIHN0cmVzc2luZyBjcm9wcywgZm9yZXN0cywgYW5kIHBvd2VyIGdyaWRzLicsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdGZWVkYmFjayBsb29wOiBXYXJtZXIgb2NlYW5zIGRyeSBvdXQgZm9yZXN0cyBhbmQgc3Bpa2UgYWlyLWNvbmRpdGlvbmluZyBkZW1hbmQgYXQgdGhlIGV4YWN0IHNhbWUgdGltZS4nLFxuICAgIGNvbmNlcHRJZDogJ2NhcmJvbl9idWRnZXQnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb29sX2NpdGllcycsXG4gICAgICAgIGxhYmVsOiAnRGVwbG95IFVyYmFuIENvb2xpbmcgJiBSZWVmIFNoZWx0ZXJzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdSZWZsZWN0aXZlIHJvb2ZzLCBlbWVyZ2VuY3kgc2hhZGUgZ3JpZHMsIGFuZCB3aWxkZmlyZSBkcm9uZXMuJyxcbiAgICAgICAgdHJhZGVvZmZUYWc6ICctMTggUG93ZXIgfCArOCUgQmlvLCAtNiUgQ2FyYm9uLCArNSUgVHJ1c3QnLFxuICAgICAgICBlbmVyZ3lDb3N0OiAxOCxcbiAgICAgICAgZWZmZWN0czogeyBlbmVyZ3k6IC0xOCwgYmlvOiA4LCBjYXJib246IC02LCB0cnVzdDogNSB9LFxuICAgICAgICB0aWNrZXJSZXN1bHQ6ICdDb29sLXJvb2YgY2l0aWVzIGFuZCB3aWxkZmlyZSBkcm9uZXMgcHJvdGVjdGVkIGZvcmVzdHMgdGhyb3VnaCB0aGUgaGVhdHdhdmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncmF0aW9uX3Bvd2VyJyxcbiAgICAgICAgbGFiZWw6ICdSYXRpb24gRWxlY3RyaWNpdHkgJiBSaWRlIEl0IE91dCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQ29uc2VydmUgZ3JpZCBlbmVyZ3kgd2hpbGUgZWNvc3lzdGVtcyBhYnNvcmIgdGhlIGhlYXQgc2hvY2suJyxcbiAgICAgICAgdHJhZGVvZmZUYWc6ICdGcmVlIHwgLTExJSBCaW8sICs4JSBDYXJib24sIC01JSBUcnVzdCcsXG4gICAgICAgIGVmZmVjdHM6IHsgYmlvOiAtMTEsIGNhcmJvbjogOCwgdHJ1c3Q6IC01IH0sXG4gICAgICAgIHRpY2tlclJlc3VsdDogJ0hlYXQgc3RyZXNzIHNjb3JjaGVkIGZvcmVzdCBjYW5vcGllcyBhbmQgcmFpc2VkIGNhcmJvbiBsZXZlbHMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICB0aXRsZTogJ1dlbGNvbWUsIENoaWVmIFBsYW5ldGFyeSBTdGV3YXJkIScsXG4gICAgYm9keTogJ1RoYXQgZ2xvd2luZyBwbGFuZXQgaW4gdGhlIGNlbnRlciBpcyBFYXJ0aCByaWdodCBub3dcdTIwMTRoYXp5IHdpdGggY2FyYm9uIHNtb2cgYW5kIHN0aWxsIHJ1bm5pbmcgbW9zdGx5IG9uIGZvc3NpbCBmdWVscy4gRXZlcnkgcG9saWN5IHlvdSBlbmFjdCB2aXNpYmx5IHRyYW5zZm9ybXMgRWFydGggYW5kIGl0cyBvcmJpdCEnLFxuICAgIHJlYWxXb3JsZFRpcDpcbiAgICAgICdHb2FsOiBHdWlkZSBodW1hbml0eSBmcm9tIFR5cGUgMC43MyB0byBhIHRocml2aW5nIFR5cGUgMS4wMCBDaXZpbGl6YXRpb24gd2l0aG91dCBsZXR0aW5nIENsaW1hdGUsIEJpb3NwaGVyZSwgVHJ1c3QsIG9yIEFJIFNhZmV0eSBjb2xsYXBzZS4nLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnI2NlbnRlci1zdGFnZScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1RoZSBLYXJkYXNoZXYgU2NhbGUgKDAuNzMgXFx1MjE5MiAxLjAwKScsXG4gICAgYm9keTogJ1dhdGNoIHRoZSBnb2xkZW4gYmFyIGF0IHRoZSB0b3AuIEEgVHlwZSBJIENpdmlsaXphdGlvbiBzYWZlbHkgaGFybmVzc2VzIHBsYW5ldGFyeS1zY2FsZSBjbGVhbiBlbmVyZ3kgd2hpbGUga2VlcGluZyBlY29zeXN0ZW1zIGFuZCBzb2NpZXR5IGhlYWx0aHkuJyxcbiAgICByZWFsV29ybGRUaXA6XG4gICAgICAnVGlwOiBLZWVwIENhcmJvbiBiZWxvdyA2NSUgYW5kIGtlZXAgQmlvc3BoZXJlLCBUcnVzdCwgYW5kIEFJIFNhZmV0eSBzdHJvbmdcdTIwMTRpZiBhbnkgcGlsbGFyIGNvbGxhcHNlcywgaHVtYW5pdHkgaGl0cyBhIFwiR3JlYXQgRmlsdGVyXCIhJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNrYXJkYXNoZXYtcGFuZWwnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdGb3VyIFN5bmNocm9uaXplZCBQaWxsYXJzJyxcbiAgICBib2R5OiAnUGxhbmV0YXJ5IFBvd2VyIGdlbmVyYXRlcyBlbmVyZ3kgYW5kIGN1dHMgY2FyYm9uLiBCaW9zcGhlcmUgcHJvdGVjdHMgbmF0dXJlIGFuZCBzdG9wcyBwYW5kZW1pY3MuIEFJICYgSW5mbyBidWlsZHMgUmVzZWFyY2gsIFRydXN0LCBhbmQgQUkgU2FmZXR5LiBPbmNlIFBvd2VyICYgUmVzZWFyY2ggZ3JvdywgRGVlcC1TcGFjZSBIb3Jpem9uIHVubG9ja3MhJyxcbiAgICByZWFsV29ybGRUaXA6XG4gICAgICAnSG92ZXIgb3IgdGFwIGFueSBwb2xpY3kgY2FyZCB0byByZWFkIHBsYWluLWxhbmd1YWdlIGV4cGxhbmF0aW9ucyBvZiBob3cgdGhhdCB0ZWNobm9sb2d5IHdvcmtzIGluIHJlYWwgbGlmZS4nLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnI3BhbmVsLXBvd2VyJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnRW5hY3QgWW91ciBGaXJzdCBQb2xpY3khJyxcbiAgICBib2R5OiAnWW91IHN0YXJ0IHdpdGggMzAgUG93ZXIgYW5kIDIwIFJlc2VhcmNoLiBUcnkgY2xpY2tpbmcgXCJTb2xhciAmIEdyaWQgU3RvcmFnZVwiIG9yIFwiR2xvYmFsIFJlZm9yZXN0YXRpb25cIiByaWdodCBub3dcdTIwMTRvciBoaXQgQmVnaW4gU3Rld2FyZHNoaXAgdG8gc3RhcnQgdGhlIGNsb2NrIScsXG4gICAgcmVhbFdvcmxkVGlwOlxuICAgICAgJ1lvdSBjYW4gcGF1c2UgYW55dGltZSAoU3BhY2ViYXIpLCB0b2dnbGUgMXgvMnggc3BlZWQsIGFuZCBvcGVuIHRoZSBTdGV3YXJkXHUyMDE5cyBHdWlkZSAoXFx1MjYwNSkgdG8gcmV2aWV3IHVubG9ja2VkIHNjaWVuY2UgdGVybXMuJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNwYW5lbC1wb3dlcicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBDT05DRVBUUywgQ1JJU0VTLCBQT0xJQ0lFUyB9IGZyb20gJy4vY29udGVudCc7XG5pbXBvcnQgdHlwZSB7IENyaXNpc0Nob2ljZSwgQ3Jpc2lzRGVmLCBPdXRjb21lVHlwZSwgUG9saWN5RGVmLCBTaW1TbmFwc2hvdCwgU2ltU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgc3RhdGVDaGFuZ2VkOiAoKSA9PiB2b2lkO1xuICBwb2xpY3lFbmFjdGVkOiAocG9saWN5OiBQb2xpY3lEZWYsIG5ld0xldmVsOiBudW1iZXIpID0+IHZvaWQ7XG4gIGNvbmNlcHRVbmxvY2tlZDogKGNvbmNlcHRJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBjcmlzaXNUcmlnZ2VyZWQ6IChjcmlzaXM6IENyaXNpc0RlZikgPT4gdm9pZDtcbiAgc3BhY2VVbmxvY2tlZDogKCkgPT4gdm9pZDtcbiAgb3V0Y29tZVJlYWNoZWQ6IChvdXRjb21lOiBPdXRjb21lVHlwZSkgPT4gdm9pZDtcbn1cblxuY29uc3QgY2xhbXAgPSAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyID0+IE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgdikpO1xuXG5leHBvcnQgY2xhc3MgSG9yaXpvblNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzdGF0ZTogU2ltU3RhdGU7XG4gIHByaXZhdGUgY3Jpc2lzQ29vbGRvd24gPSAyNjtcbiAgcHJpdmF0ZSBjaGVja3BvaW50VGltZXIgPSAwO1xuICBwcml2YXRlIGNoZWNrcG9pbnRzOiBTaW1TbmFwc2hvdFtdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoJ3RpdGxlJywgWydrYXJkYXNoZXYnXSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxTdGF0ZShzY3JlZW46IFNpbVN0YXRlWydzY3JlZW4nXSwgdW5sb2NrZWQ6IHN0cmluZ1tdKTogU2ltU3RhdGUge1xuICAgIGNvbnN0IHBvbGljeUxldmVsczogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICAgIGZvciAoY29uc3QgcCBvZiBQT0xJQ0lFUykge1xuICAgICAgcG9saWN5TGV2ZWxzW3AuaWRdID0gMDtcbiAgICB9XG4gICAgY29uc3QgYmFzZTogU2ltU3RhdGUgPSB7XG4gICAgICBzY3JlZW4sXG4gICAgICBvdXRjb21lOiAnbm9uZScsXG4gICAgICBwYXVzZWQ6IHNjcmVlbiAhPT0gJ3BsYXlpbmcnLFxuICAgICAgc3BlZWQ6IDEsXG4gICAgICB5ZWFyOiAyMDI2LFxuICAgICAgZWxhcHNlZFNpbVNlY29uZHM6IDAsXG4gICAgICBrYXJkYXNoZXY6IDAuNzMsXG4gICAgICBlbmVyZ3k6IDMwLFxuICAgICAgaW5ub3ZhdGlvbjogMjAsXG4gICAgICBjYXJib246IDQ4LFxuICAgICAgYmlvOiA2NCxcbiAgICAgIHRydXN0OiA2MixcbiAgICAgIGFpOiA2NSxcbiAgICAgIHNwYWNlVW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgcG9saWN5TGV2ZWxzLFxuICAgICAgcmVzb2x2ZWRDcmlzZXM6IFtdLFxuICAgICAgZW5lcmd5UmF0ZTogMi4yLFxuICAgICAgaW5ub3ZhdGlvblJhdGU6IDEuNCxcbiAgICAgIGNsZWFuUG93ZXJTaGFyZTogMjIsXG4gICAgICBrYXJkYXNoZXZSYXRlOiAwLjAwMDUsXG4gICAgICBhY3RpdmVDcmlzaXM6IG51bGwsXG4gICAgICBwZW5kaW5nQ29uY2VwdFF1ZXVlOiBbXSxcbiAgICAgIHVubG9ja2VkQ29uY2VwdHM6IEFycmF5LmZyb20obmV3IFNldChbJ2thcmRhc2hldicsIC4uLnVubG9ja2VkXSkpLFxuICAgICAgdHV0b3JpYWxBY3RpdmU6IGZhbHNlLFxuICAgICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgICAgdGlja2VyVGV4dDogJ1N0ZXdhcmRzaGlwIGluaXRpYWxpemVkLiBCYWxhbmNlIGFsbCBmb3VyIHBpbGxhcnMgdG8gcmVhY2ggVHlwZSBJLicsXG4gICAgICBjcmlzZXNIYW5kbGVkOiAwLFxuICAgICAgc2NvcmU6IDAsXG4gICAgfTtcbiAgICB0aGlzLnJlY29tcHV0ZVJhdGVzKGJhc2UpO1xuICAgIHJldHVybiBiYXNlO1xuICB9XG5cbiAgcHVibGljIGh5ZHJhdGVVbmxvY2tlZENvbmNlcHRzKGlkczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICBjb25zdCBtZXJnZWQgPSBuZXcgU2V0KFsna2FyZGFzaGV2JywgLi4udGhpcy5zdGF0ZS51bmxvY2tlZENvbmNlcHRzLCAuLi5pZHNdKTtcbiAgICB0aGlzLnN0YXRlLnVubG9ja2VkQ29uY2VwdHMgPSBBcnJheS5mcm9tKG1lcmdlZCkuZmlsdGVyKChpZCkgPT4gQm9vbGVhbihDT05DRVBUU1tpZF0pKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld01pc3Npb24oc2hvd1R1dG9yaWFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcHJlc2VydmVkID0gWy4uLnRoaXMuc3RhdGUudW5sb2NrZWRDb25jZXB0c107XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKCdwbGF5aW5nJywgcHJlc2VydmVkKTtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gc2hvd1R1dG9yaWFsO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IHNob3dUdXRvcmlhbDtcbiAgICB0aGlzLmNyaXNpc0Nvb2xkb3duID0gMjQ7XG4gICAgdGhpcy5jaGVja3BvaW50VGltZXIgPSAwO1xuICAgIHRoaXMuY2hlY2twb2ludHMgPSBbdGhpcy5jYXB0dXJlU25hcHNob3QoKV07XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwIDwgMykge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIGZpbmlzaFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUudGlja2VyVGV4dCA9ICdDbG9jayBydW5uaW5nISBVcGdyYWRlIHBvbGljaWVzIGFjcm9zcyBhbGwgNCBwaWxsYXJzIHRvIHJlYWNoIFR5cGUgMS4wMC4nO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGF0ZS5hY3RpdmVDcmlzaXMgfHwgdGhpcy5zdGF0ZS5wZW5kaW5nQ29uY2VwdFF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSAhdGhpcy5zdGF0ZS5wYXVzZWQ7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUucGF1c2VkID0gcDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVNwZWVkKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc3BlZWQgPSB0aGlzLnN0YXRlLnNwZWVkID09PSAxID8gMiA6IDE7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQb2xpY3lDb3N0KHBvbGljeTogUG9saWN5RGVmKTogeyBlbmVyZ3k6IG51bWJlcjsgaW5ub3ZhdGlvbjogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuc3RhdGUucG9saWN5TGV2ZWxzW3BvbGljeS5pZF0gPz8gMDtcbiAgICBjb25zdCBtdWx0ID0gTWF0aC5wb3coMS40OCwgbHZsKTtcbiAgICByZXR1cm4ge1xuICAgICAgZW5lcmd5OiBNYXRoLnJvdW5kKHBvbGljeS5iYXNlRW5lcmd5Q29zdCAqIG11bHQpLFxuICAgICAgaW5ub3ZhdGlvbjogTWF0aC5yb3VuZChwb2xpY3kuYmFzZUlubm92YXRpb25Db3N0ICogbXVsdCksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5BZmZvcmRQb2xpY3kocG9saWN5OiBQb2xpY3lEZWYpOiBib29sZWFuIHtcbiAgICBpZiAocG9saWN5LnBpbGxhciA9PT0gJ3NwYWNlJyAmJiAhdGhpcy5zdGF0ZS5zcGFjZVVubG9ja2VkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbHZsID0gdGhpcy5zdGF0ZS5wb2xpY3lMZXZlbHNbcG9saWN5LmlkXSA/PyAwO1xuICAgIGlmIChsdmwgPj0gcG9saWN5Lm1heExldmVsKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IHRoaXMuZ2V0UG9saWN5Q29zdChwb2xpY3kpO1xuICAgIHJldHVybiB0aGlzLnN0YXRlLmVuZXJneSA+PSBjb3N0LmVuZXJneSAmJiB0aGlzLnN0YXRlLmlubm92YXRpb24gPj0gY29zdC5pbm5vdmF0aW9uO1xuICB9XG5cbiAgcHVibGljIGVuYWN0UG9saWN5KHBvbGljeUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBwb2xpY3kgPSBQT0xJQ0lFUy5maW5kKChwKSA9PiBwLmlkID09PSBwb2xpY3lJZCk7XG4gICAgaWYgKCFwb2xpY3kgfHwgIXRoaXMuY2FuQWZmb3JkUG9saWN5KHBvbGljeSkpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGNvc3QgPSB0aGlzLmdldFBvbGljeUNvc3QocG9saWN5KTtcbiAgICB0aGlzLnN0YXRlLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuZW5lcmd5IC0gY29zdC5lbmVyZ3kpO1xuICAgIHRoaXMuc3RhdGUuaW5ub3ZhdGlvbiA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuaW5ub3ZhdGlvbiAtIGNvc3QuaW5ub3ZhdGlvbik7XG4gICAgY29uc3QgbmV3TGV2ZWwgPSAodGhpcy5zdGF0ZS5wb2xpY3lMZXZlbHNbcG9saWN5LmlkXSA/PyAwKSArIDE7XG4gICAgdGhpcy5zdGF0ZS5wb2xpY3lMZXZlbHNbcG9saWN5LmlkXSA9IG5ld0xldmVsO1xuXG4gICAgLy8gSW1tZWRpYXRlIHRhbmdpYmxlIGltcGFjdCBzbyBwbGF5ZXIgZmVlbHMgZWFjaCBkZWNpc2lvbiByaWdodCBhd2F5XG4gICAgc3dpdGNoIChwb2xpY3kuaWQpIHtcbiAgICAgIGNhc2UgJ3NvbGFyX2dyaWQnOlxuICAgICAgICB0aGlzLnN0YXRlLmNhcmJvbiA9IGNsYW1wKHRoaXMuc3RhdGUuY2FyYm9uIC0gNSwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5rYXJkYXNoZXYgPSBjbGFtcCh0aGlzLnN0YXRlLmthcmRhc2hldiArIDAuMDEyLCAwLjczLCAxLjApO1xuICAgICAgICB0aGlzLnN0YXRlLnRpY2tlclRleHQgPSBgU29sYXIgJiBHcmlkIFN0b3JhZ2UgTHYuJHtuZXdMZXZlbH06IENsZWFuIGVsZWN0cmljaXR5IHN1cmdlcyBhY3Jvc3MgY2l0aWVzIWA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndGhvcml1bV9yZWFjdG9yJzpcbiAgICAgICAgdGhpcy5zdGF0ZS5jYXJib24gPSBjbGFtcCh0aGlzLnN0YXRlLmNhcmJvbiAtIDgsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuc3RhdGUua2FyZGFzaGV2ID0gY2xhbXAodGhpcy5zdGF0ZS5rYXJkYXNoZXYgKyAwLjAxOCwgMC43MywgMS4wKTtcbiAgICAgICAgdGhpcy5zdGF0ZS50aWNrZXJUZXh0ID0gYE1vZHVsYXIgVGhvcml1bSBSZWFjdG9yIEx2LiR7bmV3TGV2ZWx9OiAyNC83IHplcm8tY2FyYm9uIHBvd2VyIG9ubGluZSFgO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2Z1c2lvbl90b2thbWFrJzpcbiAgICAgICAgdGhpcy5zdGF0ZS5jYXJib24gPSBjbGFtcCh0aGlzLnN0YXRlLmNhcmJvbiAtIDEwLCAwLCAxMDApO1xuICAgICAgICB0aGlzLnN0YXRlLmthcmRhc2hldiA9IGNsYW1wKHRoaXMuc3RhdGUua2FyZGFzaGV2ICsgMC4wMzIsIDAuNzMsIDEuMCk7XG4gICAgICAgIHRoaXMuc3RhdGUudGlja2VyVGV4dCA9IGBTdGVsbGFyIEZ1c2lvbiBUb2thbWFrIEx2LiR7bmV3TGV2ZWx9OiBTdGFyIHBvd2VyIGhhcm5lc3NlZCBjbGVhbmx5IG9uIEVhcnRoIWA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAncmVmb3Jlc3RhdGlvbic6XG4gICAgICAgIHRoaXMuc3RhdGUuYmlvID0gY2xhbXAodGhpcy5zdGF0ZS5iaW8gKyA5LCAwLCAxMDApO1xuICAgICAgICB0aGlzLnN0YXRlLmNhcmJvbiA9IGNsYW1wKHRoaXMuc3RhdGUuY2FyYm9uIC0gNywgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5zdGF0ZS50aWNrZXJUZXh0ID0gYEdsb2JhbCBSZWZvcmVzdGF0aW9uIEx2LiR7bmV3TGV2ZWx9OiBFbWVyYWxkIGZvcmVzdCBjb3JyaWRvcnMgZXhwYW5kIWA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnb2NlYW5fcmVlZnMnOlxuICAgICAgICB0aGlzLnN0YXRlLmJpbyA9IGNsYW1wKHRoaXMuc3RhdGUuYmlvICsgMTAsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuc3RhdGUudHJ1c3QgPSBjbGFtcCh0aGlzLnN0YXRlLnRydXN0ICsgNSwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5zdGF0ZS50aWNrZXJUZXh0ID0gYE9jZWFuIEhlYWx0aCAmIEtlbHAgTHYuJHtuZXdMZXZlbH06IE1hcmluZSBzYW5jdHVhcmllcyB0aHJpdmluZyFgO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2Jpb19zdXJ2ZWlsbGFuY2UnOlxuICAgICAgICB0aGlzLnN0YXRlLmJpbyA9IGNsYW1wKHRoaXMuc3RhdGUuYmlvICsgMTAsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuc3RhdGUudHJ1c3QgPSBjbGFtcCh0aGlzLnN0YXRlLnRydXN0ICsgNCwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5zdGF0ZS50aWNrZXJUZXh0ID0gYEJpby1XYXRjaCBOZXR3b3JrIEx2LiR7bmV3TGV2ZWx9OiBSYXBpZCBwYW5kZW1pYyBzaGllbGQgc3RyZW5ndGhlbmVkLmA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnbWVkaWFfbGl0ZXJhY3knOlxuICAgICAgICB0aGlzLnN0YXRlLnRydXN0ID0gY2xhbXAodGhpcy5zdGF0ZS50cnVzdCArIDExLCAwLCAxMDApO1xuICAgICAgICB0aGlzLnN0YXRlLmlubm92YXRpb24gKz0gNDtcbiAgICAgICAgdGhpcy5zdGF0ZS50aWNrZXJUZXh0ID0gYE1lZGlhIExpdGVyYWN5IEh1YnMgTHYuJHtuZXdMZXZlbH06IENpdGl6ZW5zIHZlcmlmeSBmYWN0cyB3aXRoIGVhc2UhYDtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdhaV9zYWZldHlfYXVkaXQnOlxuICAgICAgICB0aGlzLnN0YXRlLmFpID0gY2xhbXAodGhpcy5zdGF0ZS5haSArIDEzLCAwLCAxMDApO1xuICAgICAgICB0aGlzLnN0YXRlLnRydXN0ID0gY2xhbXAodGhpcy5zdGF0ZS50cnVzdCArIDUsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuc3RhdGUudGlja2VyVGV4dCA9IGBBSSBTYWZldHkgQXVkaXRzIEx2LiR7bmV3TGV2ZWx9OiBBdXRvbm9tb3VzIHN5c3RlbXMgcGFzcyBhbGlnbm1lbnQgdGVzdHMuYDtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdvcGVuX3NjaWVuY2UnOlxuICAgICAgICB0aGlzLnN0YXRlLmlubm92YXRpb24gKz0gMTA7XG4gICAgICAgIHRoaXMuc3RhdGUudHJ1c3QgPSBjbGFtcCh0aGlzLnN0YXRlLnRydXN0ICsgNiwgMCwgMTAwKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5rYXJkYXNoZXYgPSBjbGFtcCh0aGlzLnN0YXRlLmthcmRhc2hldiArIDAuMDEsIDAuNzMsIDEuMCk7XG4gICAgICAgIHRoaXMuc3RhdGUudGlja2VyVGV4dCA9IGBPcGVuIEdsb2JhbCBTY2llbmNlIEdyaWQgTHYuJHtuZXdMZXZlbH06IEJyZWFrdGhyb3VnaHMgc2hhcmVkIHdvcmxkd2lkZSFgO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ29yYml0YWxfc2t5aG9vayc6XG4gICAgICAgIHRoaXMuc3RhdGUua2FyZGFzaGV2ID0gY2xhbXAodGhpcy5zdGF0ZS5rYXJkYXNoZXYgKyAwLjAzNiwgMC43MywgMS4wKTtcbiAgICAgICAgdGhpcy5zdGF0ZS50cnVzdCA9IGNsYW1wKHRoaXMuc3RhdGUudHJ1c3QgKyA1LCAwLCAxMDApO1xuICAgICAgICB0aGlzLnN0YXRlLnRpY2tlclRleHQgPSBgT3JiaXRhbCBTa3lob29rIFRldGhlciBMdi4ke25ld0xldmVsfTogQ2xlYW4gb3JiaXRhbCBoaWdod2F5IHNwaW5uaW5nIWA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnYXN0ZXJvaWRfbWluaW5nJzpcbiAgICAgICAgdGhpcy5zdGF0ZS5jYXJib24gPSBjbGFtcCh0aGlzLnN0YXRlLmNhcmJvbiAtIDgsIDAsIDEwMCk7XG4gICAgICAgIHRoaXMuc3RhdGUuZW5lcmd5ICs9IDE0O1xuICAgICAgICB0aGlzLnN0YXRlLmthcmRhc2hldiA9IGNsYW1wKHRoaXMuc3RhdGUua2FyZGFzaGV2ICsgMC4wMzQsIDAuNzMsIDEuMCk7XG4gICAgICAgIHRoaXMuc3RhdGUudGlja2VyVGV4dCA9IGBMdW5hciAmIEFzdGVyb2lkIE1pbmluZyBMdi4ke25ld0xldmVsfTogU3BhY2UgbWluZXJhbHMgcmVsaWV2ZSBFYXJ0aCdzIGJpb3NwaGVyZSFgO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2R5c29uX3NlZWQnOlxuICAgICAgICB0aGlzLnN0YXRlLmthcmRhc2hldiA9IGNsYW1wKHRoaXMuc3RhdGUua2FyZGFzaGV2ICsgMC4wNTUsIDAuNzMsIDEuMCk7XG4gICAgICAgIHRoaXMuc3RhdGUuZW5lcmd5ICs9IDE4O1xuICAgICAgICB0aGlzLnN0YXRlLnRpY2tlclRleHQgPSBgRHlzb24tU3dhcm0gU2VlZCBMdi4ke25ld0xldmVsfTogU29sYXIgY29sbGVjdG9yIHJpbmcgc2hpbmVzIGFyb3VuZCB0aGUgU3VuIWA7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAzKSB7XG4gICAgICB0aGlzLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgfVxuXG4gICAgaWYgKHBvbGljeS5jb25jZXB0SWQpIHtcbiAgICAgIHRoaXMucXVldWVDb25jZXB0SWZOZXcocG9saWN5LmNvbmNlcHRJZCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVSYXRlcyh0aGlzLnN0YXRlKTtcbiAgICB0aGlzLmNoZWNrU3BhY2VVbmxvY2soKTtcbiAgICB0aGlzLmNoZWNrT3V0Y29tZSgpO1xuICAgIHRoaXMudXBkYXRlU2NvcmUoKTtcbiAgICB0aGlzLmVtaXQoJ3BvbGljeUVuYWN0ZWQnLCBwb2xpY3ksIG5ld0xldmVsKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NDdXJyZW50Q29uY2VwdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5wZW5kaW5nQ29uY2VwdFF1ZXVlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUucGVuZGluZ0NvbmNlcHRRdWV1ZS5zaGlmdCgpO1xuICAgIGlmICh0aGlzLnN0YXRlLnBlbmRpbmdDb25jZXB0UXVldWUubGVuZ3RoID09PSAwICYmICF0aGlzLnN0YXRlLmFjdGl2ZUNyaXNpcyAmJiAhdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlQ3Jpc2lzQ2hvaWNlKGNob2ljZUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBjcmlzaXMgPSB0aGlzLnN0YXRlLmFjdGl2ZUNyaXNpcztcbiAgICBpZiAoIWNyaXNpcykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNob2ljZSA9IGNyaXNpcy5jaG9pY2VzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNob2ljZUlkKTtcbiAgICBpZiAoIWNob2ljZSB8fCAhdGhpcy5jYW5BZmZvcmRDaG9pY2UoY2hvaWNlKSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgZSA9IGNob2ljZS5lZmZlY3RzO1xuICAgIGlmIChlLmVuZXJneSkgdGhpcy5zdGF0ZS5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmVuZXJneSArIGUuZW5lcmd5KTtcbiAgICBpZiAoZS5pbm5vdmF0aW9uKSB0aGlzLnN0YXRlLmlubm92YXRpb24gPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmlubm92YXRpb24gKyBlLmlubm92YXRpb24pO1xuICAgIGlmIChlLmNhcmJvbikgdGhpcy5zdGF0ZS5jYXJib24gPSBjbGFtcCh0aGlzLnN0YXRlLmNhcmJvbiArIGUuY2FyYm9uLCAwLCAxMDApO1xuICAgIGlmIChlLmJpbykgdGhpcy5zdGF0ZS5iaW8gPSBjbGFtcCh0aGlzLnN0YXRlLmJpbyArIGUuYmlvLCAwLCAxMDApO1xuICAgIGlmIChlLnRydXN0KSB0aGlzLnN0YXRlLnRydXN0ID0gY2xhbXAodGhpcy5zdGF0ZS50cnVzdCArIGUudHJ1c3QsIDAsIDEwMCk7XG4gICAgaWYgKGUuYWkpIHRoaXMuc3RhdGUuYWkgPSBjbGFtcCh0aGlzLnN0YXRlLmFpICsgZS5haSwgMCwgMTAwKTtcbiAgICBpZiAoZS5rYXJkYXNoZXYpIHRoaXMuc3RhdGUua2FyZGFzaGV2ID0gY2xhbXAodGhpcy5zdGF0ZS5rYXJkYXNoZXYgKyBlLmthcmRhc2hldiwgMC43MywgMS4wKTtcblxuICAgIHRoaXMuc3RhdGUucmVzb2x2ZWRDcmlzZXMucHVzaChjcmlzaXMuaWQpO1xuICAgIHRoaXMuc3RhdGUuY3Jpc2VzSGFuZGxlZCArPSAxO1xuICAgIHRoaXMuc3RhdGUudGlja2VyVGV4dCA9IGNob2ljZS50aWNrZXJSZXN1bHQ7XG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVDcmlzaXMgPSBudWxsO1xuXG4gICAgaWYgKGNyaXNpcy5jb25jZXB0SWQpIHtcbiAgICAgIHRoaXMucXVldWVDb25jZXB0SWZOZXcoY3Jpc2lzLmNvbmNlcHRJZCwgZmFsc2UpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN0YXRlLnBlbmRpbmdDb25jZXB0UXVldWUubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlUmF0ZXModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5jaGVja091dGNvbWUoKTtcbiAgICB0aGlzLnVwZGF0ZVNjb3JlKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5BZmZvcmRDaG9pY2UoY2hvaWNlOiBDcmlzaXNDaG9pY2UpOiBib29sZWFuIHtcbiAgICBpZiAoY2hvaWNlLmVuZXJneUNvc3QgJiYgdGhpcy5zdGF0ZS5lbmVyZ3kgPCBjaG9pY2UuZW5lcmd5Q29zdCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChjaG9pY2UuaW5ub3ZhdGlvbkNvc3QgJiYgdGhpcy5zdGF0ZS5pbm5vdmF0aW9uIDwgY2hvaWNlLmlubm92YXRpb25Db3N0KSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNyaXNpc05vdyhjcmlzaXNJZD86IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUuYWN0aXZlQ3Jpc2lzKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcG9vbCA9IENSSVNFUy5maWx0ZXIoKGMpID0+IHtcbiAgICAgIGlmIChjcmlzaXNJZCkgcmV0dXJuIGMuaWQgPT09IGNyaXNpc0lkO1xuICAgICAgaWYgKGMucGlsbGFyID09PSAnc3BhY2UnICYmICF0aGlzLnN0YXRlLnNwYWNlVW5sb2NrZWQpIHJldHVybiBmYWxzZTtcbiAgICAgIHJldHVybiAhdGhpcy5zdGF0ZS5yZXNvbHZlZENyaXNlcy5pbmNsdWRlcyhjLmlkKTtcbiAgICB9KTtcbiAgICBjb25zdCBjaG9zZW4gPSBwb29sWzBdID8/IENSSVNFU1swXTtcbiAgICBpZiAoIWNob3NlbikgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVDcmlzaXMgPSBjaG9zZW47XG4gICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuY3Jpc2lzQ29vbGRvd24gPSAzNDtcbiAgICBpZiAoY2hvc2VuLmNvbmNlcHRJZCAmJiAhdGhpcy5zdGF0ZS51bmxvY2tlZENvbmNlcHRzLmluY2x1ZGVzKGNob3Nlbi5jb25jZXB0SWQpKSB7XG4gICAgICB0aGlzLnN0YXRlLnVubG9ja2VkQ29uY2VwdHMucHVzaChjaG9zZW4uY29uY2VwdElkKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdjcmlzaXNUcmlnZ2VyZWQnLCBjaG9zZW4pO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmV3aW5kQ2hlY2twb2ludCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5jaGVja3BvaW50cy5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5jaGVja3BvaW50c1tNYXRoLm1heCgwLCB0aGlzLmNoZWNrcG9pbnRzLmxlbmd0aCAtIDIpXSA/PyB0aGlzLmNoZWNrcG9pbnRzWzBdO1xuICAgIE9iamVjdC5hc3NpZ24odGhpcy5zdGF0ZSwgc3RydWN0dXJlZENsb25lKHNuYXApKTtcbiAgICAvLyBHaXZlIGEgc21hbGwgcmVjb3ZlcnkgY3VzaGlvbiBzbyBwbGF5ZXIgY2FuIGltbWVkaWF0ZWx5IHBpdm90IHN0cmF0ZWd5XG4gICAgdGhpcy5zdGF0ZS5jYXJib24gPSBNYXRoLm1pbih0aGlzLnN0YXRlLmNhcmJvbiwgNzYpO1xuICAgIHRoaXMuc3RhdGUuYmlvID0gTWF0aC5tYXgodGhpcy5zdGF0ZS5iaW8sIDMwKTtcbiAgICB0aGlzLnN0YXRlLnRydXN0ID0gTWF0aC5tYXgodGhpcy5zdGF0ZS50cnVzdCwgMzApO1xuICAgIHRoaXMuc3RhdGUuYWkgPSBNYXRoLm1heCh0aGlzLnN0YXRlLmFpLCAzMCk7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS5vdXRjb21lID0gJ25vbmUnO1xuICAgIHRoaXMuc3RhdGUuYWN0aXZlQ3Jpc2lzID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUudGlja2VyVGV4dCA9ICdUaW1lbGluZSByZXdvdW5kISBBZGp1c3QgeW91ciBwb2xpY2llcyB0byBzdGVlciBwYXN0IHRoZSBHcmVhdCBGaWx0ZXIuJztcbiAgICB0aGlzLnJlY29tcHV0ZVJhdGVzKHRoaXMuc3RhdGUpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY29udGludWVTYW5kYm94KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLm91dGNvbWUgIT09ICd3aW4nKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS5vdXRjb21lID0gJ25vbmUnO1xuICAgIHRoaXMuc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS50aWNrZXJUZXh0ID0gJ1R5cGUgSSBDaXZpbGl6YXRpb24gZmxvdXJpc2hpbmchIENvbnRpbnVlIG9wdGltaXppbmcgRWFydGggYW5kIHRoZSBTb2xhciBTeXN0ZW0uJztcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLnBhdXNlZCB8fCB0aGlzLnN0YXRlLm91dGNvbWUgIT09ICdub25lJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGR0ID0gZHRTZWNvbmRzICogdGhpcy5zdGF0ZS5zcGVlZDtcbiAgICB0aGlzLnN0YXRlLmVsYXBzZWRTaW1TZWNvbmRzICs9IGR0O1xuICAgIHRoaXMuc3RhdGUueWVhciA9IDIwMjYgKyBNYXRoLmZsb29yKHRoaXMuc3RhdGUuZWxhcHNlZFNpbVNlY29uZHMgLyA2KTtcblxuICAgIHRoaXMucmVjb21wdXRlUmF0ZXModGhpcy5zdGF0ZSk7XG5cbiAgICBjb25zdCBsdiA9IHRoaXMuc3RhdGUucG9saWN5TGV2ZWxzO1xuICAgIGNvbnN0IHRydXN0RmFjdG9yID0gMC42NSArICh0aGlzLnN0YXRlLnRydXN0IC8gMTAwKSAqIDAuNTU7XG5cbiAgICAvLyBSZXNvdXJjZSBhY2N1bXVsYXRpb25cbiAgICB0aGlzLnN0YXRlLmVuZXJneSA9IGNsYW1wKHRoaXMuc3RhdGUuZW5lcmd5ICsgdGhpcy5zdGF0ZS5lbmVyZ3lSYXRlICogZHQsIDAsIDk5OSk7XG4gICAgdGhpcy5zdGF0ZS5pbm5vdmF0aW9uID0gY2xhbXAodGhpcy5zdGF0ZS5pbm5vdmF0aW9uICsgdGhpcy5zdGF0ZS5pbm5vdmF0aW9uUmF0ZSAqIGR0LCAwLCA5OTkpO1xuXG4gICAgLy8gQ2FyYm9uIGRyaWZ0OiBiYXNlbGluZSBmb3NzaWwgcHJlc3N1cmUgb2Zmc2V0IGJ5IGNsZWFuIHBvd2VyICYgZm9yZXN0c1xuICAgIGNvbnN0IGNsZWFuTWl0aWdhdGlvbiA9XG4gICAgICAobHYuc29sYXJfZ3JpZCA/PyAwKSAqIDAuNDIgK1xuICAgICAgKGx2LnRob3JpdW1fcmVhY3RvciA/PyAwKSAqIDAuNjUgK1xuICAgICAgKGx2LmZ1c2lvbl90b2thbWFrID8/IDApICogMC45ICtcbiAgICAgIChsdi5yZWZvcmVzdGF0aW9uID8/IDApICogMC41NSArXG4gICAgICAobHYub2NlYW5fcmVlZnMgPz8gMCkgKiAwLjM1ICtcbiAgICAgIChsdi5hc3Rlcm9pZF9taW5pbmcgPz8gMCkgKiAwLjQ7XG4gICAgY29uc3QgY2FyYm9uRHJpZnQgPSAoMS4zNSAtIGNsZWFuTWl0aWdhdGlvbikgKiBkdDtcbiAgICB0aGlzLnN0YXRlLmNhcmJvbiA9IGNsYW1wKHRoaXMuc3RhdGUuY2FyYm9uICsgY2FyYm9uRHJpZnQsIDUsIDEwMCk7XG5cbiAgICAvLyBCaW9zcGhlcmUgZHJpZnQ6IGhhcm1lZCBieSBoaWdoIGNhcmJvbiwgaGVhbGVkIGJ5IGJpbyBwb2xpY2llc1xuICAgIGNvbnN0IGhlYXRTdHJlc3MgPSB0aGlzLnN0YXRlLmNhcmJvbiA+IDUyID8gKHRoaXMuc3RhdGUuY2FyYm9uIC0gNTIpICogMC4wNDUgOiAtMC4xNTtcbiAgICBjb25zdCBiaW9DYXJlID1cbiAgICAgIChsdi5yZWZvcmVzdGF0aW9uID8/IDApICogMC40NSArXG4gICAgICAobHYub2NlYW5fcmVlZnMgPz8gMCkgKiAwLjUgK1xuICAgICAgKGx2LmJpb19zdXJ2ZWlsbGFuY2UgPz8gMCkgKiAwLjQ1O1xuICAgIHRoaXMuc3RhdGUuYmlvID0gY2xhbXAodGhpcy5zdGF0ZS5iaW8gKyAoYmlvQ2FyZSAtIGhlYXRTdHJlc3MgLSAwLjM1KSAqIGR0LCAwLCAxMDApO1xuXG4gICAgLy8gUHVibGljIFRydXN0IGRyaWZ0OiBib29zdGVkIGJ5IG1lZGlhIGxpdGVyYWN5ICYgaGVhbHRoeSBiaW9zcGhlcmVcbiAgICBjb25zdCB0cnVzdEJvb3N0ID1cbiAgICAgIChsdi5tZWRpYV9saXRlcmFjeSA/PyAwKSAqIDAuNTIgK1xuICAgICAgKGx2Lm9wZW5fc2NpZW5jZSA/PyAwKSAqIDAuMjUgK1xuICAgICAgKHRoaXMuc3RhdGUuYmlvID4gNjAgPyAwLjE4IDogLTAuMjUpO1xuICAgIHRoaXMuc3RhdGUudHJ1c3QgPSBjbGFtcCh0aGlzLnN0YXRlLnRydXN0ICsgKHRydXN0Qm9vc3QgLSAwLjM1KSAqIGR0LCAwLCAxMDApO1xuXG4gICAgLy8gQUkgQWxpZ25tZW50IGRyaWZ0OiBmYXN0ZXIgaW5ub3ZhdGlvbiB3aXRob3V0IGF1ZGl0cyBwdXRzIHByZXNzdXJlIG9uIEFJIHNhZmV0eVxuICAgIGNvbnN0IGFpUHJlc3N1cmUgPSAwLjM4ICsgKGx2Lm9wZW5fc2NpZW5jZSA/PyAwKSAqIDAuMTggKyAobHYuZnVzaW9uX3Rva2FtYWsgPz8gMCkgKiAwLjE7XG4gICAgY29uc3QgYWlDYXJlID0gKGx2LmFpX3NhZmV0eV9hdWRpdCA/PyAwKSAqIDAuNzIgKyAobHYubWVkaWFfbGl0ZXJhY3kgPz8gMCkgKiAwLjE4O1xuICAgIHRoaXMuc3RhdGUuYWkgPSBjbGFtcCh0aGlzLnN0YXRlLmFpICsgKGFpQ2FyZSAtIGFpUHJlc3N1cmUpICogZHQsIDAsIDEwMCk7XG5cbiAgICAvLyBLYXJkYXNoZXYgcHJvZ3Jlc3Npb25cbiAgICBjb25zdCBzdGFiaWxpdHlCb251cyA9XG4gICAgICB0aGlzLnN0YXRlLmJpbyA+PSA1MCAmJiB0aGlzLnN0YXRlLnRydXN0ID49IDQ1ICYmIHRoaXMuc3RhdGUuYWkgPj0gNDUgJiYgdGhpcy5zdGF0ZS5jYXJib24gPD0gNjVcbiAgICAgICAgPyAxLjE1XG4gICAgICAgIDogMC40NTtcbiAgICB0aGlzLnN0YXRlLmthcmRhc2hldiA9IGNsYW1wKFxuICAgICAgdGhpcy5zdGF0ZS5rYXJkYXNoZXYgKyB0aGlzLnN0YXRlLmthcmRhc2hldlJhdGUgKiB0cnVzdEZhY3RvciAqIHN0YWJpbGl0eUJvbnVzICogZHQsXG4gICAgICAwLjczLFxuICAgICAgMS4wXG4gICAgKTtcblxuICAgIC8vIEVkdWNhdGlvbmFsIGNvbmNlcHQgYXV0by10cmlnZ2VycyBvbiBtZWFuaW5nZnVsIGdhbWVwbGF5IHRocmVzaG9sZHNcbiAgICBpZiAodGhpcy5zdGF0ZS5jYXJib24gPj0gNjQpIHtcbiAgICAgIHRoaXMucXVldWVDb25jZXB0SWZOZXcoJ2NhcmJvbl9idWRnZXQnKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdGUuYWkgPD0gNDQpIHtcbiAgICAgIHRoaXMucXVldWVDb25jZXB0SWZOZXcoJ2FpX2FsaWdubWVudCcpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zdGF0ZS5iaW8gPD0gMzUgfHwgdGhpcy5zdGF0ZS5jYXJib24gPj0gODAgfHwgdGhpcy5zdGF0ZS50cnVzdCA8PSAzMikge1xuICAgICAgdGhpcy5xdWV1ZUNvbmNlcHRJZk5ldygnZ3JlYXRfZmlsdGVyJyk7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja1NwYWNlVW5sb2NrKCk7XG5cbiAgICAvLyBSb2xsaW5nIGNoZWNrcG9pbnRzIGV2ZXJ5IDEyIHNpbSBzZWNvbmRzXG4gICAgdGhpcy5jaGVja3BvaW50VGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMuY2hlY2twb2ludFRpbWVyID49IDEyKSB7XG4gICAgICB0aGlzLmNoZWNrcG9pbnRUaW1lciA9IDA7XG4gICAgICB0aGlzLmNoZWNrcG9pbnRzLnB1c2godGhpcy5jYXB0dXJlU25hcHNob3QoKSk7XG4gICAgICBpZiAodGhpcy5jaGVja3BvaW50cy5sZW5ndGggPiA2KSB0aGlzLmNoZWNrcG9pbnRzLnNoaWZ0KCk7XG4gICAgfVxuXG4gICAgLy8gUGVyaW9kaWMgY3Jpc2lzIGV2ZW50c1xuICAgIHRoaXMuY3Jpc2lzQ29vbGRvd24gLT0gZHQ7XG4gICAgaWYgKFxuICAgICAgdGhpcy5jcmlzaXNDb29sZG93biA8PSAwICYmXG4gICAgICAhdGhpcy5zdGF0ZS5hY3RpdmVDcmlzaXMgJiZcbiAgICAgIHRoaXMuc3RhdGUucGVuZGluZ0NvbmNlcHRRdWV1ZS5sZW5ndGggPT09IDAgJiZcbiAgICAgIHRoaXMuc3RhdGUua2FyZGFzaGV2IDwgMC45ODVcbiAgICApIHtcbiAgICAgIGNvbnN0IGF2YWlsYWJsZSA9IENSSVNFUy5maWx0ZXIoKGMpID0+IHtcbiAgICAgICAgaWYgKGMucGlsbGFyID09PSAnc3BhY2UnICYmICF0aGlzLnN0YXRlLnNwYWNlVW5sb2NrZWQpIHJldHVybiBmYWxzZTtcbiAgICAgICAgcmV0dXJuICF0aGlzLnN0YXRlLnJlc29sdmVkQ3Jpc2VzLmluY2x1ZGVzKGMuaWQpO1xuICAgICAgfSk7XG4gICAgICBpZiAoYXZhaWxhYmxlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ3Jpc2lzTm93KGF2YWlsYWJsZVswXS5pZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNyaXNpc0Nvb2xkb3duID0gNDU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja091dGNvbWUoKTtcbiAgICB0aGlzLnVwZGF0ZVNjb3JlKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlUmF0ZXMoczogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBsdiA9IHMucG9saWN5TGV2ZWxzO1xuICAgIGNvbnN0IHRydXN0TXVsdCA9IDAuNyArIChzLnRydXN0IC8gMTAwKSAqIDAuNTtcblxuICAgIGNvbnN0IHBvd2VyTHZscyA9XG4gICAgICAobHYuc29sYXJfZ3JpZCA/PyAwKSAqIDEuMSArXG4gICAgICAobHYudGhvcml1bV9yZWFjdG9yID8/IDApICogMS45ICtcbiAgICAgIChsdi5mdXNpb25fdG9rYW1hayA/PyAwKSAqIDMuMSArXG4gICAgICAobHYuYXN0ZXJvaWRfbWluaW5nID8/IDApICogMS42ICtcbiAgICAgIChsdi5keXNvbl9zZWVkID8/IDApICogMi44O1xuICAgIHMuZW5lcmd5UmF0ZSA9IE51bWJlcigoKDIuMCArIHBvd2VyTHZscykgKiB0cnVzdE11bHQpLnRvRml4ZWQoMSkpO1xuXG4gICAgY29uc3QgcmVzZWFyY2hMdmxzID1cbiAgICAgIChsdi5tZWRpYV9saXRlcmFjeSA/PyAwKSAqIDAuNDUgK1xuICAgICAgKGx2LmFpX3NhZmV0eV9hdWRpdCA/PyAwKSAqIDAuNSArXG4gICAgICAobHYub3Blbl9zY2llbmNlID8/IDApICogMS41NSArXG4gICAgICAobHYuYmlvX3N1cnZlaWxsYW5jZSA/PyAwKSAqIDAuNDUgK1xuICAgICAgKGx2LmFzdGVyb2lkX21pbmluZyA/PyAwKSAqIDEuMTtcbiAgICBzLmlubm92YXRpb25SYXRlID0gTnVtYmVyKCgoMS4yICsgcmVzZWFyY2hMdmxzKSAqIHRydXN0TXVsdCkudG9GaXhlZCgxKSk7XG5cbiAgICBjb25zdCBjbGVhblBvaW50cyA9XG4gICAgICAobHYuc29sYXJfZ3JpZCA/PyAwKSAqIDEwICtcbiAgICAgIChsdi50aG9yaXVtX3JlYWN0b3IgPz8gMCkgKiAxNCArXG4gICAgICAobHYuZnVzaW9uX3Rva2FtYWsgPz8gMCkgKiAxOCArXG4gICAgICAobHYuZHlzb25fc2VlZCA/PyAwKSAqIDE0O1xuICAgIHMuY2xlYW5Qb3dlclNoYXJlID0gY2xhbXAoMjIgKyBjbGVhblBvaW50cywgMjIsIDEwMCk7XG5cbiAgICBjb25zdCBrQmFzZSA9XG4gICAgICAwLjAwMDQ1ICtcbiAgICAgIChsdi5zb2xhcl9ncmlkID8/IDApICogMC4wMDA0ICtcbiAgICAgIChsdi50aG9yaXVtX3JlYWN0b3IgPz8gMCkgKiAwLjAwMDc1ICtcbiAgICAgIChsdi5mdXNpb25fdG9rYW1hayA/PyAwKSAqIDAuMDAxNCArXG4gICAgICAobHYub3Blbl9zY2llbmNlID8/IDApICogMC4wMDA0NSArXG4gICAgICAobHYub3JiaXRhbF9za3lob29rID8/IDApICogMC4wMDE4ICtcbiAgICAgIChsdi5hc3Rlcm9pZF9taW5pbmcgPz8gMCkgKiAwLjAwMTUgK1xuICAgICAgKGx2LmR5c29uX3NlZWQgPz8gMCkgKiAwLjAwMzI7XG4gICAgcy5rYXJkYXNoZXZSYXRlID0ga0Jhc2U7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrU3BhY2VVbmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc3BhY2VVbmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHRvdGFsVGVjaExldmVscyA9IE9iamVjdC52YWx1ZXModGhpcy5zdGF0ZS5wb2xpY3lMZXZlbHMpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICAgIGlmICgodGhpcy5zdGF0ZS5jbGVhblBvd2VyU2hhcmUgPj0gNDIgJiYgdGhpcy5zdGF0ZS5pbm5vdmF0aW9uID49IDI2KSB8fCB0b3RhbFRlY2hMZXZlbHMgPj0gNCkge1xuICAgICAgdGhpcy5zdGF0ZS5zcGFjZVVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3RhdGUudGlja2VyVGV4dCA9ICdERUVQLVNQQUNFIEhPUklaT04gVU5MT0NLRUQhIExhdW5jaCB0aGUgT3JiaXRhbCBTa3lob29rICYgRHlzb24gU2VlZCEnO1xuICAgICAgdGhpcy5xdWV1ZUNvbmNlcHRJZk5ldygnc2t5aG9vaycpO1xuICAgICAgdGhpcy5lbWl0KCdzcGFjZVVubG9ja2VkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBxdWV1ZUNvbmNlcHRJZk5ldyhjb25jZXB0SWQ6IHN0cmluZywgc2hvd1BvcHVwID0gdHJ1ZSk6IHZvaWQge1xuICAgIGlmICghQ09OQ0VQVFNbY29uY2VwdElkXSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnVubG9ja2VkQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUudW5sb2NrZWRDb25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgaWYgKHNob3dQb3B1cCAmJiAhdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgdGhpcy5zdGF0ZS5wZW5kaW5nQ29uY2VwdFF1ZXVlLnB1c2goY29uY2VwdElkKTtcbiAgICAgIHRoaXMuc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0VW5sb2NrZWQnLCBjb25jZXB0SWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja091dGNvbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUub3V0Y29tZSAhPT0gJ25vbmUnKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5jYXJib24gPj0gMTAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJPdXRjb21lKCdmaWx0ZXJfY2xpbWF0ZScpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5iaW8gPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyT3V0Y29tZSgnZmlsdGVyX2JpbycpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5haSA8PSAwIHx8IHRoaXMuc3RhdGUudHJ1c3QgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyT3V0Y29tZSgnZmlsdGVyX2FpJyk7XG4gICAgfSBlbHNlIGlmIChcbiAgICAgIHRoaXMuc3RhdGUua2FyZGFzaGV2ID49IDEuMCAmJlxuICAgICAgdGhpcy5zdGF0ZS5iaW8gPj0gNDUgJiZcbiAgICAgIHRoaXMuc3RhdGUudHJ1c3QgPj0gNDAgJiZcbiAgICAgIHRoaXMuc3RhdGUuYWkgPj0gNDAgJiZcbiAgICAgIHRoaXMuc3RhdGUuY2FyYm9uIDw9IDcwXG4gICAgKSB7XG4gICAgICB0aGlzLnRyaWdnZXJPdXRjb21lKCd3aW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJPdXRjb21lKG91dGNvbWU6IE91dGNvbWVUeXBlKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5vdXRjb21lID0gb3V0Y29tZTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuc3RhdGUuYWN0aXZlQ3Jpc2lzID0gbnVsbDtcbiAgICBpZiAob3V0Y29tZSAhPT0gJ3dpbicgJiYgIXRoaXMuc3RhdGUudW5sb2NrZWRDb25jZXB0cy5pbmNsdWRlcygnZ3JlYXRfZmlsdGVyJykpIHtcbiAgICAgIHRoaXMuc3RhdGUudW5sb2NrZWRDb25jZXB0cy5wdXNoKCdncmVhdF9maWx0ZXInKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdvdXRjb21lUmVhY2hlZCcsIG91dGNvbWUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTY29yZSgpOiB2b2lkIHtcbiAgICBjb25zdCBrUHJvZ3Jlc3MgPSBNYXRoLnJvdW5kKCh0aGlzLnN0YXRlLmthcmRhc2hldiAtIDAuNzMpICogMTAwMDApO1xuICAgIGNvbnN0IGhlYWx0aEJvbnVzID0gTWF0aC5yb3VuZChcbiAgICAgICh0aGlzLnN0YXRlLmJpbyArIHRoaXMuc3RhdGUudHJ1c3QgKyB0aGlzLnN0YXRlLmFpICsgKDEwMCAtIHRoaXMuc3RhdGUuY2FyYm9uKSkgKiAyXG4gICAgKTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlID0gTWF0aC5tYXgoMCwga1Byb2dyZXNzICsgaGVhbHRoQm9udXMgKyB0aGlzLnN0YXRlLmNyaXNlc0hhbmRsZWQgKiAxNTApO1xuICB9XG5cbiAgcHJpdmF0ZSBjYXB0dXJlU25hcHNob3QoKTogU2ltU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICB5ZWFyOiB0aGlzLnN0YXRlLnllYXIsXG4gICAgICBlbGFwc2VkU2ltU2Vjb25kczogdGhpcy5zdGF0ZS5lbGFwc2VkU2ltU2Vjb25kcyxcbiAgICAgIGthcmRhc2hldjogdGhpcy5zdGF0ZS5rYXJkYXNoZXYsXG4gICAgICBlbmVyZ3k6IHRoaXMuc3RhdGUuZW5lcmd5LFxuICAgICAgaW5ub3ZhdGlvbjogdGhpcy5zdGF0ZS5pbm5vdmF0aW9uLFxuICAgICAgY2FyYm9uOiB0aGlzLnN0YXRlLmNhcmJvbixcbiAgICAgIGJpbzogdGhpcy5zdGF0ZS5iaW8sXG4gICAgICB0cnVzdDogdGhpcy5zdGF0ZS50cnVzdCxcbiAgICAgIGFpOiB0aGlzLnN0YXRlLmFpLFxuICAgICAgc3BhY2VVbmxvY2tlZDogdGhpcy5zdGF0ZS5zcGFjZVVubG9ja2VkLFxuICAgICAgcG9saWN5TGV2ZWxzOiB7IC4uLnRoaXMuc3RhdGUucG9saWN5TGV2ZWxzIH0sXG4gICAgICByZXNvbHZlZENyaXNlczogWy4uLnRoaXMuc3RhdGUucmVzb2x2ZWRDcmlzZXNdLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUUywgUElMTEFSX01FVEEsIFBPTElDSUVTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL3NpbS9jb250ZW50JztcbmltcG9ydCB0eXBlIHsgSG9yaXpvblNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW0vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi4vYXVkaW8vc291bmRFbmdpbmUnO1xuaW1wb3J0IHR5cGUgeyBPdXRjb21lVHlwZSwgUGVyc2lzdGVudFJlY29yZCwgUGlsbGFySWQsIFBvbGljeURlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogSG9yaXpvblNpbXVsYXRpb247XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kRW5naW5lO1xuICBwcml2YXRlIGFjdGl2ZU1vYmlsZVRhYjogUGlsbGFySWQgPSAncG93ZXInO1xuICBwcml2YXRlIG9uU2F2ZVJlY29yZDogKCkgPT4gdm9pZDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0aXRsZVJlY29yZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1yZWNvcmQnKSE7XG4gIHByaXZhdGUgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpITtcbiAgcHJpdmF0ZSBodWRZZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC15ZWFyJykhO1xuICBwcml2YXRlIGh1ZEthcmRhc2hldiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQta2FyZGFzaGV2JykhO1xuICBwcml2YXRlIGthcmRhc2hldkZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna2FyZGFzaGV2LWZpbGwnKSE7XG4gIHByaXZhdGUgYnRuUGxheVBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LXBhdXNlJykhO1xuICBwcml2YXRlIGJ0blNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZCcpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIGd1aWRlQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtY291bnQnKSE7XG4gIHByaXZhdGUgdGlja2VyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWNrZXItdGV4dCcpITtcbiAgcHJpdmF0ZSB0YWdBdG1vc3BoZXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhZy1hdG1vc3BoZXJlJykhO1xuICBwcml2YXRlIHRhZ09yYml0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhZy1vcmJpdCcpITtcblxuICBwcml2YXRlIHRvb2x0aXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwb2xpY3ktdG9vbHRpcCcpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0dXRTdGVwQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtYmFkZ2UnKSE7XG4gIHByaXZhdGUgdHV0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRpdGxlJykhO1xuICBwcml2YXRlIHR1dEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJvZHknKSE7XG4gIHByaXZhdGUgdHV0UmVhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtcmVhbHdvcmxkJykhO1xuICBwcml2YXRlIGJ0blR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykhO1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgY29uY2VwdFBsYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtcGxhaW4nKSE7XG4gIHByaXZhdGUgY29uY2VwdFJlYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1yZWFsJykhO1xuXG4gIHByaXZhdGUgY3Jpc2lzTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLW1vZGFsJykhO1xuICBwcml2YXRlIGNyaXNpc1BpbGxhclRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtcGlsbGFyLXRhZycpITtcbiAgcHJpdmF0ZSBjcmlzaXNUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtdGl0bGUnKSE7XG4gIHByaXZhdGUgY3Jpc2lzRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtZGVzYycpITtcbiAgcHJpdmF0ZSBjcmlzaXNMZWFybiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtbGVhcm4nKSE7XG4gIHByaXZhdGUgY3Jpc2lzQ2hvaWNlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtY2hvaWNlcycpITtcblxuICBwcml2YXRlIGd1aWRlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgZ3VpZGVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWxpc3QnKSE7XG5cbiAgcHJpdmF0ZSBlbmRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtbW9kYWwnKSE7XG4gIHByaXZhdGUgZW5kQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtY2FyZCcpITtcbiAgcHJpdmF0ZSBlbmRLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWtpY2tlcicpITtcbiAgcHJpdmF0ZSBlbmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSE7XG4gIHByaXZhdGUgZW5kRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtZGVzYycpITtcbiAgcHJpdmF0ZSBlbmRMZXNzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWxlc3NvbicpITtcbiAgcHJpdmF0ZSBlbmRTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3RhdHMnKSE7XG4gIHByaXZhdGUgZW5kQWN0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYWN0aW9ucycpITtcblxuICBwcml2YXRlIHBhbmVsRWxzOiBSZWNvcmQ8UGlsbGFySWQsIEhUTUxFbGVtZW50PjtcbiAgcHJpdmF0ZSBsYXN0SGlnaGxpZ2h0ZWRFbDogRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RDcmlzaXNSZW5kZXJlZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0T3V0Y29tZVJlbmRlcmVkOiBPdXRjb21lVHlwZSA9ICdub25lJztcblxuICBjb25zdHJ1Y3RvcihzaW06IEhvcml6b25TaW11bGF0aW9uLCBzb3VuZDogU291bmRFbmdpbmUsIG9uU2F2ZVJlY29yZDogKCkgPT4gdm9pZCkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLm9uU2F2ZVJlY29yZCA9IG9uU2F2ZVJlY29yZDtcblxuICAgIHRoaXMucGFuZWxFbHMgPSB7XG4gICAgICBwb3dlcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLXBvd2VyJykhLFxuICAgICAgYmlvOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtYmlvJykhLFxuICAgICAgYWk6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1haScpISxcbiAgICAgIHNwYWNlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtc3BhY2UnKSEsXG4gICAgfTtcblxuICAgIHRoaXMuYmluZFN0YXRpY0V2ZW50cygpO1xuICAgIHRoaXMuYnVpbGRQaWxsYXJQYW5lbHMoKTtcbiAgICB0aGlzLnN5bmNNb2JpbGVUYWJzKCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1JlY29yZChyZWNvcmQ6IFBlcnNpc3RlbnRSZWNvcmQpOiB2b2lkIHtcbiAgICBpZiAocmVjb3JkLndpbnMgPiAwIHx8IHJlY29yZC5iZXN0S2FyZGFzaGV2ID4gMC43MzEpIHtcbiAgICAgIHRoaXMudGl0bGVSZWNvcmQuaGlkZGVuID0gZmFsc2U7XG4gICAgICB0aGlzLnRpdGxlUmVjb3JkLnRleHRDb250ZW50ID0gYEJlc3Q6IFR5cGUgJHtyZWNvcmQuYmVzdEthcmRhc2hldi50b0ZpeGVkKDMpfSB8IFR5cGUgSSBWaWN0b3JpZXM6ICR7cmVjb3JkLndpbnN9IHwgR3VpZGU6ICR7cmVjb3JkLnVubG9ja2VkQ29uY2VwdHMubGVuZ3RofS8ke09iamVjdC5rZXlzKENPTkNFUFRTKS5sZW5ndGh9YDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1taXNzaW9uJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UG9saWN5KCk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld01pc3Npb24odHJ1ZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXNraXAtdHV0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3TWlzc2lvbihmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYXlQYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVQYXVzZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVTcGVlZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuR3VpZGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZUd1aWRlKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna2FyZGFzaGV2LXBhbmVsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q29uY2VwdCgpO1xuICAgICAgdGhpcy5vcGVuR3VpZGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uZmluaXNoVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5kaXNtaXNzQ3VycmVudENvbmNlcHQoKTtcbiAgICB9KTtcblxuICAgIC8vIE1vYmlsZSB0YWJzXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJyNtb2JpbGUtdGFicyAudGFiLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB0YWIgPSBidG4uZGF0YXNldC50YWIgYXMgUGlsbGFySWQgfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmICghdGFiKSByZXR1cm47XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5hY3RpdmVNb2JpbGVUYWIgPSB0YWI7XG4gICAgICAgIHRoaXMuc3luY01vYmlsZVRhYnMoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gSGlkZSB0b29sdGlwIG9uIHNjcm9sbC90b3VjaCBlbHNld2hlcmVcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZXYpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGV2LnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoIXRhcmdldD8uY2xvc2VzdCgnLnBvbGljeS1idG4nKSkge1xuICAgICAgICB0aGlzLmhpZGVUb29sdGlwKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUGlsbGFyUGFuZWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IHBpbGxhcnM6IFBpbGxhcklkW10gPSBbJ3Bvd2VyJywgJ2JpbycsICdhaScsICdzcGFjZSddO1xuICAgIGZvciAoY29uc3QgcGlsbGFyIG9mIHBpbGxhcnMpIHtcbiAgICAgIGNvbnN0IGVsID0gdGhpcy5wYW5lbEVsc1twaWxsYXJdO1xuICAgICAgY29uc3QgbWV0YSA9IFBJTExBUl9NRVRBW3BpbGxhcl07XG4gICAgICBlbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJwaWxsYXItaGVhZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwaWxsYXItdGl0bGUtd3JhcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsYXItaWNvblwiPiR7bWV0YS5pY29ufTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbGFyLXRpdGxlXCI+JHttZXRhLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInBpbGxhci1zdGF0dXNcIiBpZD1cInN0YXR1cy0ke3BpbGxhcn1cIj4ke21ldGEuc3VidGl0bGV9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBvbGljeS1saXN0XCIgaWQ9XCJsaXN0LSR7cGlsbGFyfVwiPjwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY29uc3QgbGlzdEVsID0gZWwucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYCNsaXN0LSR7cGlsbGFyfWApITtcbiAgICAgIGNvbnN0IHBvbGljaWVzID0gUE9MSUNJRVMuZmlsdGVyKChwKSA9PiBwLnBpbGxhciA9PT0gcGlsbGFyKTtcbiAgICAgIGZvciAoY29uc3QgcG9saWN5IG9mIHBvbGljaWVzKSB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ3BvbGljeS1idG4nO1xuICAgICAgICBidG4uZGF0YXNldC5wb2xpY3lJZCA9IHBvbGljeS5pZDtcbiAgICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LXJvdy10b3BcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicG9saWN5LW5hbWVcIj4ke3BvbGljeS5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicG9saWN5LWx2bFwiIGRhdGEtbHZsPkx2IDAvJHtwb2xpY3kubWF4TGV2ZWx9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb2xpY3ktcm93LWJvdHRvbVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwb2xpY3ktZWZmZWN0XCI+JHtwb2xpY3kuc2hvcnRFZmZlY3R9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwb2xpY3ktY29zdFwiIGRhdGEtY29zdD48L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG5cbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICBpZiAodGhpcy5zaW0uZW5hY3RQb2xpY3kocG9saWN5LmlkKSkge1xuICAgICAgICAgICAgdGhpcy5vblNhdmVSZWNvcmQoKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5zaG93VG9vbHRpcChwb2xpY3ksIGJ0bik7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmVudGVyJywgKGV2KSA9PiB7XG4gICAgICAgICAgaWYgKGV2LnBvaW50ZXJUeXBlICE9PSAndG91Y2gnKSB7XG4gICAgICAgICAgICB0aGlzLnNob3dUb29sdGlwKHBvbGljeSwgYnRuKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4gdGhpcy5oaWRlVG9vbHRpcCgpKTtcblxuICAgICAgICBsaXN0RWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBpbGxhciA9PT0gJ3NwYWNlJykge1xuICAgICAgICBjb25zdCBsb2NrZWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgbG9ja2VkLmNsYXNzTmFtZSA9ICdzcGFjZS1sb2NrZWQtYm94JztcbiAgICAgICAgbG9ja2VkLmlkID0gJ3NwYWNlLWxvY2tlZC1ib3gnO1xuICAgICAgICBsb2NrZWQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGFjZS1sb2NrZWQtdGl0bGVcIj5PcmJpdGFsIEZyb250aWVyIExvY2tlZDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGFjZS1sb2NrZWQtcmVxXCI+XG4gICAgICAgICAgICBHcm93IENsZWFuIFBvd2VyICZhbXA7IFJlc2VhcmNoIChvciBlbmFjdCA0IHBsYW5ldGFyeSB1cGdyYWRlcykgdG8gdW5sb2NrIHRoZSBPcmJpdGFsIFNreWhvb2sgJmFtcDsgRHlzb24tU3dhcm0gU2VlZCFcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgICAgZWwuYXBwZW5kQ2hpbGQobG9ja2VkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNNb2JpbGVUYWJzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjbW9iaWxlLXRhYnMgLnRhYi1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC50YWIgPT09IHRoaXMuYWN0aXZlTW9iaWxlVGFiKTtcbiAgICB9KTtcbiAgICAoWydwb3dlcicsICdiaW8nLCAnYWknLCAnc3BhY2UnXSBhcyBQaWxsYXJJZFtdKS5mb3JFYWNoKChwKSA9PiB7XG4gICAgICB0aGlzLnBhbmVsRWxzW3BdLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1hY3RpdmUnLCBwID09PSB0aGlzLmFjdGl2ZU1vYmlsZVRhYik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3Blbkd1aWRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHVubG9ja2VkID0gbmV3IFNldCh0aGlzLnNpbS5zdGF0ZS51bmxvY2tlZENvbmNlcHRzKTtcbiAgICB0aGlzLmd1aWRlTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGMgb2YgT2JqZWN0LnZhbHVlcyhDT05DRVBUUykpIHtcbiAgICAgIGNvbnN0IGlzVW5sb2NrZWQgPSB1bmxvY2tlZC5oYXMoYy5pZCk7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9IGBndWlkZS1pdGVtJHtpc1VubG9ja2VkID8gJycgOiAnIGxvY2tlZCd9YDtcbiAgICAgIGl0ZW0uaW5uZXJIVE1MID0gaXNVbmxvY2tlZFxuICAgICAgICA/IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtaXRlbS10aXRsZVwiPiR7Yy50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImd1aWRlLWl0ZW0tcGxhaW5cIj4ke2MucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICA8cCBjbGFzcz1cImd1aWRlLWl0ZW0tcmVhbFwiPjxzdHJvbmc+UmVhbCBMaWZlOjwvc3Ryb25nPiAke2MucmVhbFdvcmxkQ29udGV4dH08L3A+XG4gICAgICAgIGBcbiAgICAgICAgOiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWl0ZW0tdGl0bGVcIj5cXHVEODNEXFx1REQxMiAke2MudGl0bGV9PC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJndWlkZS1pdGVtLXBsYWluXCI+RXhwbG9yZSBwb2xpY2llcyBhbmQgZ2xvYmFsIGV2ZW50cyB0byB1bmxvY2sgdGhpcyByZWFsLXdvcmxkIGNvbmNlcHQuPC9wPlxuICAgICAgICBgO1xuICAgICAgdGhpcy5ndWlkZUxpc3QuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuICAgIHRoaXMuZ3VpZGVNb2RhbC5oaWRkZW4gPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVNb2RhbC5oaWRkZW4gPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIGlzR3VpZGVPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5ndWlkZU1vZGFsLmhpZGRlbjtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1Rvb2x0aXAocG9saWN5OiBQb2xpY3lEZWYsIGFuY2hvcjogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICB0aGlzLnRvb2x0aXBFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidHQtdGl0bGVcIj4ke3BvbGljeS5uYW1lfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInR0LWRlc2NcIj4ke3BvbGljeS5wbGFpblRvb2x0aXB9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidHQtcmVhbFwiPjxzdHJvbmc+SW4gUmVhbCBMaWZlOjwvc3Ryb25nPiAke3BvbGljeS5yZWFsV29ybGROb3RlfTwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy50b29sdGlwRWwuaGlkZGVuID0gZmFsc2U7XG5cbiAgICBjb25zdCByZWN0ID0gYW5jaG9yLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHR0UmVjdCA9IHRoaXMudG9vbHRpcEVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGxldCBsZWZ0ID0gcmVjdC5yaWdodCArIDEwO1xuICAgIGlmIChsZWZ0ICsgdHRSZWN0LndpZHRoID4gd2luZG93LmlubmVyV2lkdGggLSAxMikge1xuICAgICAgbGVmdCA9IE1hdGgubWF4KDEyLCByZWN0LmxlZnQgLSB0dFJlY3Qud2lkdGggLSAxMCk7XG4gICAgfVxuICAgIGxldCB0b3AgPSByZWN0LnRvcDtcbiAgICBpZiAodG9wICsgdHRSZWN0LmhlaWdodCA+IHdpbmRvdy5pbm5lckhlaWdodCAtIDEyKSB7XG4gICAgICB0b3AgPSBNYXRoLm1heCgxMiwgd2luZG93LmlubmVySGVpZ2h0IC0gdHRSZWN0LmhlaWdodCAtIDEyKTtcbiAgICB9XG4gICAgdGhpcy50b29sdGlwRWwuc3R5bGUubGVmdCA9IGAke01hdGgucm91bmQobGVmdCl9cHhgO1xuICAgIHRoaXMudG9vbHRpcEVsLnN0eWxlLnRvcCA9IGAke01hdGgucm91bmQodG9wKX1weGA7XG4gIH1cblxuICBwcml2YXRlIGhpZGVUb29sdGlwKCk6IHZvaWQge1xuICAgIHRoaXMudG9vbHRpcEVsLmhpZGRlbiA9IHRydWU7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgICB0aGlzLmJ0bk11dGUuaW5uZXJIVE1MID0gbXV0ZWRcbiAgICAgID8gJzxzdmcgd2lkdGg9XCIxNlwiIGhlaWdodD1cIjE2XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2ZkYTRhZlwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48bGluZSB4MT1cIjIzXCIgeTE9XCI5XCIgeDI9XCIxN1wiIHkyPVwiMTVcIi8+PGxpbmUgeDE9XCIxN1wiIHkxPVwiOVwiIHgyPVwiMjNcIiB5Mj1cIjE1XCIvPjwvc3ZnPidcbiAgICAgIDogJzxzdmcgd2lkdGg9XCIxNlwiIGhlaWdodD1cIjE2XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzdkZDNmY1wiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48cGF0aCBkPVwiTTE1LjU0IDguNDZhNSA1IDAgMCAxIDAgNy4wN1wiLz48cGF0aCBkPVwiTTE5LjA3IDQuOTNhMTAgMTAgMCAwIDEgMCAxNC4xNFwiLz48L3N2Zz4nO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc3RhdGU7XG5cbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmhpZGRlbiA9IHMuc2NyZWVuICE9PSAndGl0bGUnO1xuICAgIHRoaXMuaHVkUm9vdC5oaWRkZW4gPSBzLnNjcmVlbiA9PT0gJ3RpdGxlJztcblxuICAgIGlmIChzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFRvcCBiYXJcbiAgICB0aGlzLmh1ZFllYXIudGV4dENvbnRlbnQgPSBgWUVBUiAke3MueWVhcn1gO1xuICAgIHRoaXMuaHVkS2FyZGFzaGV2LnRleHRDb250ZW50ID0gYFRZUEUgJHtzLmthcmRhc2hldi50b0ZpeGVkKDMpfWA7XG4gICAgY29uc3Qga1BjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKChzLmthcmRhc2hldiAtIDAuNzMpIC8gMC4yNykgKiAxMDApKTtcbiAgICB0aGlzLmthcmRhc2hldkZpbGwuc3R5bGUud2lkdGggPSBgJHtrUGN0LnRvRml4ZWQoMSl9JWA7XG5cbiAgICB0aGlzLmJ0blBsYXlQYXVzZS50ZXh0Q29udGVudCA9IHMucGF1c2VkID8gJ1xcdTI1QjYnIDogJ1xcdTI3NUFcXHUyNzVBJztcbiAgICB0aGlzLmJ0blBsYXlQYXVzZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzLnBhdXNlZCk7XG4gICAgdGhpcy5idG5TcGVlZC50ZXh0Q29udGVudCA9IGAke3Muc3BlZWR9eGA7XG4gICAgdGhpcy5idG5TcGVlZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzLnNwZWVkID09PSAyKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcblxuICAgIGNvbnN0IHRvdGFsQ29uY2VwdHMgPSBPYmplY3Qua2V5cyhDT05DRVBUUykubGVuZ3RoO1xuICAgIHRoaXMuZ3VpZGVDb3VudC50ZXh0Q29udGVudCA9IGAke3MudW5sb2NrZWRDb25jZXB0cy5sZW5ndGh9LyR7dG90YWxDb25jZXB0c31gO1xuICAgIHRoaXMudGlja2VyVGV4dC50ZXh0Q29udGVudCA9IHMudGlja2VyVGV4dDtcblxuICAgIC8vIEF0bW9zcGhlcmUgJiBPcmJpdCB0YWdzXG4gICAgdGhpcy50YWdBdG1vc3BoZXJlLnRleHRDb250ZW50ID1cbiAgICAgIHMuY2FyYm9uID4gNzIgPyAnV2FybmluZzogSGlnaCBDYXJib24nIDogcy5jYXJib24gPCAzMiA/ICdDcnlzdGFsIEN5YW4gU2t5JyA6ICdDbGVhcmluZyBIYXplJztcbiAgICBjb25zdCBkeXNvbkx2bCA9IHMucG9saWN5TGV2ZWxzLmR5c29uX3NlZWQgPz8gMDtcbiAgICBjb25zdCBza3lMdmwgPSBzLnBvbGljeUxldmVscy5vcmJpdGFsX3NreWhvb2sgPz8gMDtcbiAgICB0aGlzLnRhZ09yYml0LnRleHRDb250ZW50ID1cbiAgICAgIGR5c29uTHZsID4gMFxuICAgICAgICA/IGBEeXNvbiBTZWVkIFJpbmcgTHYuJHtkeXNvbkx2bH1gXG4gICAgICAgIDogc2t5THZsID4gMFxuICAgICAgICA/IGBTa3lob29rIEFjdGl2ZSBMdi4ke3NreUx2bH1gXG4gICAgICAgIDogcy5zcGFjZVVubG9ja2VkXG4gICAgICAgID8gJ09yYml0IFJlYWR5ISdcbiAgICAgICAgOiAnTG93IE9yYml0IElkbGUnO1xuXG4gICAgLy8gUmVzb3VyY2UgVGVsZW1ldHJ5IFN0cmlwXG4gICAgdGhpcy5zZXRTdGF0KCdlbmVyZ3knLCBgJHtNYXRoLmZsb29yKHMuZW5lcmd5KX1gLCBgKyR7cy5lbmVyZ3lSYXRlfS9zYCwgZmFsc2UpO1xuICAgIHRoaXMuc2V0U3RhdCgnaW5ub3ZhdGlvbicsIGAke01hdGguZmxvb3Iocy5pbm5vdmF0aW9uKX1gLCBgKyR7cy5pbm5vdmF0aW9uUmF0ZX0vc2AsIGZhbHNlKTtcbiAgICB0aGlzLnNldEJhclN0YXQoJ2NhcmJvbicsIHMuY2FyYm9uLCBzLmNhcmJvbiA+PSA3Mik7XG4gICAgdGhpcy5zZXRCYXJTdGF0KCdiaW8nLCBzLmJpbywgcy5iaW8gPD0gMzIpO1xuICAgIHRoaXMuc2V0QmFyU3RhdCgndHJ1c3QnLCBzLnRydXN0LCBzLnRydXN0IDw9IDMyKTtcbiAgICB0aGlzLnNldEJhclN0YXQoJ2FpJywgcy5haSwgcy5haSA8PSAzMik7XG5cbiAgICAvLyBQaWxsYXIgc3RhdHVzZXMgJiBwb2xpY2llc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtcG93ZXInKSEudGV4dENvbnRlbnQgPSBgJHtzLmNsZWFuUG93ZXJTaGFyZX0lIENsZWFuYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdHVzLWJpbycpIS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQocy5iaW8pfSUgU3RhYmxlYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdHVzLWFpJykhLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzLmFpKX0lIEFsaWduZWRgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtc3BhY2UnKSEudGV4dENvbnRlbnQgPSBzLnNwYWNlVW5sb2NrZWQgPyAnVW5sb2NrZWQnIDogJ0xvY2tlZCc7XG5cbiAgICBjb25zdCBzcGFjZUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGlzdC1zcGFjZScpITtcbiAgICBjb25zdCBzcGFjZUxvY2tlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGFjZS1sb2NrZWQtYm94JykhO1xuICAgIHNwYWNlTGlzdC5oaWRkZW4gPSAhcy5zcGFjZVVubG9ja2VkO1xuICAgIHNwYWNlTG9ja2VkLmhpZGRlbiA9IHMuc3BhY2VVbmxvY2tlZDtcblxuICAgIGZvciAoY29uc3QgcCBvZiBQT0xJQ0lFUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oYC5wb2xpY3ktYnRuW2RhdGEtcG9saWN5LWlkPVwiJHtwLmlkfVwiXWApO1xuICAgICAgaWYgKCFidG4pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbHZsID0gcy5wb2xpY3lMZXZlbHNbcC5pZF0gPz8gMDtcbiAgICAgIGNvbnN0IG1heGVkID0gbHZsID49IHAubWF4TGV2ZWw7XG4gICAgICBjb25zdCBhZmZvcmRhYmxlID0gdGhpcy5zaW0uY2FuQWZmb3JkUG9saWN5KHApO1xuICAgICAgY29uc3QgY29zdCA9IHRoaXMuc2ltLmdldFBvbGljeUNvc3QocCk7XG5cbiAgICAgIGJ0bi5xdWVyeVNlbGVjdG9yKCdbZGF0YS1sdmxdJykhLnRleHRDb250ZW50ID0gbWF4ZWQgPyAnTUFYJyA6IGBMdiAke2x2bH0vJHtwLm1heExldmVsfWA7XG4gICAgICBjb25zdCBjb3N0UGFydHM6IHN0cmluZ1tdID0gW107XG4gICAgICBpZiAoIW1heGVkKSB7XG4gICAgICAgIGlmIChjb3N0LmVuZXJneSA+IDApIGNvc3RQYXJ0cy5wdXNoKGAke2Nvc3QuZW5lcmd5fVBgKTtcbiAgICAgICAgaWYgKGNvc3QuaW5ub3ZhdGlvbiA+IDApIGNvc3RQYXJ0cy5wdXNoKGAke2Nvc3QuaW5ub3ZhdGlvbn1SYCk7XG4gICAgICB9XG4gICAgICBidG4ucXVlcnlTZWxlY3RvcignW2RhdGEtY29zdF0nKSEudGV4dENvbnRlbnQgPSBtYXhlZCA/ICdBY3RpdmUnIDogY29zdFBhcnRzLmpvaW4oJyAnKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhZmZvcmRhYmxlJywgYWZmb3JkYWJsZSk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnbWF4ZWQnLCBtYXhlZCk7XG4gICAgICBidG4uZGlzYWJsZWQgPSBtYXhlZCB8fCAhYWZmb3JkYWJsZTtcbiAgICB9XG5cbiAgICAvLyA0LXN0ZXAgVHV0b3JpYWwgU3BvdGxpZ2h0XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbCgpO1xuXG4gICAgLy8gQXV0by10cmlnZ2VyZWQgQ29uY2VwdCBFeHBsYW5hdGlvbiBNb2RhbFxuICAgIGlmIChzLnBlbmRpbmdDb25jZXB0UXVldWUubGVuZ3RoID4gMCAmJiAhcy5hY3RpdmVDcmlzaXMgJiYgcy5vdXRjb21lID09PSAnbm9uZScpIHtcbiAgICAgIGNvbnN0IGNJZCA9IHMucGVuZGluZ0NvbmNlcHRRdWV1ZVswXTtcbiAgICAgIGNvbnN0IGNvbmNlcHQgPSBDT05DRVBUU1tjSWRdO1xuICAgICAgaWYgKGNvbmNlcHQpIHtcbiAgICAgICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBjb25jZXB0LnRpdGxlO1xuICAgICAgICB0aGlzLmNvbmNlcHRQbGFpbi50ZXh0Q29udGVudCA9IGNvbmNlcHQucGxhaW5EZWZpbml0aW9uO1xuICAgICAgICB0aGlzLmNvbmNlcHRSZWFsLnRleHRDb250ZW50ID0gY29uY2VwdC5yZWFsV29ybGRDb250ZXh0O1xuICAgICAgICB0aGlzLmNvbmNlcHRNb2RhbC5oaWRkZW4gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuaGlkZGVuID0gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBDcmlzaXMgRXZlbnQgTW9kYWxcbiAgICBpZiAocy5hY3RpdmVDcmlzaXMgJiYgcy5vdXRjb21lID09PSAnbm9uZScpIHtcbiAgICAgIGlmICh0aGlzLmxhc3RDcmlzaXNSZW5kZXJlZElkICE9PSBzLmFjdGl2ZUNyaXNpcy5pZCkge1xuICAgICAgICB0aGlzLmxhc3RDcmlzaXNSZW5kZXJlZElkID0gcy5hY3RpdmVDcmlzaXMuaWQ7XG4gICAgICAgIHRoaXMucmVuZGVyQ3Jpc2lzTW9kYWwoKTtcbiAgICAgIH1cbiAgICAgIC8vIFJlZnJlc2ggY2hvaWNlIGFmZm9yZGFiaWxpdHlcbiAgICAgIHMuYWN0aXZlQ3Jpc2lzLmNob2ljZXMuZm9yRWFjaCgoY2hvaWNlKSA9PiB7XG4gICAgICAgIGNvbnN0IGJ0biA9IHRoaXMuY3Jpc2lzQ2hvaWNlcy5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PihcbiAgICAgICAgICBgW2RhdGEtY2hvaWNlLWlkPVwiJHtjaG9pY2UuaWR9XCJdYFxuICAgICAgICApO1xuICAgICAgICBpZiAoYnRuKSBidG4uZGlzYWJsZWQgPSAhdGhpcy5zaW0uY2FuQWZmb3JkQ2hvaWNlKGNob2ljZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY3Jpc2lzTW9kYWwuaGlkZGVuID0gZmFsc2U7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGFzdENyaXNpc1JlbmRlcmVkSWQgPSBudWxsO1xuICAgICAgdGhpcy5jcmlzaXNNb2RhbC5oaWRkZW4gPSB0cnVlO1xuICAgIH1cblxuICAgIC8vIE91dGNvbWUgTW9kYWwgKFdpbiBvciBHcmVhdCBGaWx0ZXIpXG4gICAgaWYgKHMub3V0Y29tZSAhPT0gJ25vbmUnKSB7XG4gICAgICBpZiAodGhpcy5sYXN0T3V0Y29tZVJlbmRlcmVkICE9PSBzLm91dGNvbWUpIHtcbiAgICAgICAgdGhpcy5sYXN0T3V0Y29tZVJlbmRlcmVkID0gcy5vdXRjb21lO1xuICAgICAgICB0aGlzLnJlbmRlck91dGNvbWVNb2RhbChzLm91dGNvbWUpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbmRNb2RhbC5oaWRkZW4gPSBmYWxzZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYXN0T3V0Y29tZVJlbmRlcmVkID0gJ25vbmUnO1xuICAgICAgdGhpcy5lbmRNb2RhbC5oaWRkZW4gPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0U3RhdChrZXk6IHN0cmluZywgdmFsOiBzdHJpbmcsIHJhdGU6IHN0cmluZywgZGFuZ2VyOiBib29sZWFuKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHZhbC0ke2tleX1gKSEudGV4dENvbnRlbnQgPSB2YWw7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHJhdGUtJHtrZXl9YCkhLnRleHRDb250ZW50ID0gcmF0ZTtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGAuc3RhdC1waWxsW2RhdGEtc3RhdD1cIiR7a2V5fVwiXWApPy5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBkYW5nZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRCYXJTdGF0KGtleTogc3RyaW5nLCBwY3Q6IG51bWJlciwgZGFuZ2VyOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgcm91bmRlZCA9IE1hdGgucm91bmQocGN0KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdmFsLSR7a2V5fWApIS50ZXh0Q29udGVudCA9IGAke3JvdW5kZWR9JWA7XG4gICAgY29uc3QgYmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGJhci0ke2tleX1gKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKGJhcikgYmFyLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCByb3VuZGVkKSl9JWA7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvcihgLnN0YXQtcGlsbFtkYXRhLXN0YXQ9XCIke2tleX1cIl1gKT8uY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgZGFuZ2VyKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGlmICh0aGlzLmxhc3RIaWdobGlnaHRlZEVsKSB7XG4gICAgICB0aGlzLmxhc3RIaWdobGlnaHRlZEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dC1oaWdobGlnaHQnKTtcbiAgICAgIHRoaXMubGFzdEhpZ2hsaWdodGVkRWwgPSBudWxsO1xuICAgIH1cblxuICAgIGlmICghcy50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1vcGVuJyk7XG4gICAgICB0aGlzLnR1dG9yaWFsT3ZlcmxheS5oaWRkZW4gPSB0cnVlO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtb3BlbicpO1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzLnR1dG9yaWFsU3RlcF0gPz8gVFVUT1JJQUxfU1RFUFNbMF07XG4gICAgdGhpcy50dXRvcmlhbE92ZXJsYXkuaGlkZGVuID0gZmFsc2U7XG4gICAgdGhpcy50dXRTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBgU1RFUCAke3MudHV0b3JpYWxTdGVwICsgMX0gT0YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICB0aGlzLnR1dFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgdGhpcy50dXRSZWFsLnRleHRDb250ZW50ID0gc3RlcC5yZWFsV29ybGRUaXA7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID1cbiAgICAgIHMudHV0b3JpYWxTdGVwID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ1N0YXJ0IENsb2NrIFxcdTI1QjYnIDogJ05leHQgXFx1MjE5Mic7XG5cbiAgICBpZiAoc3RlcC5oaWdobGlnaHRTZWxlY3Rvcikge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcihzdGVwLmhpZ2hsaWdodFNlbGVjdG9yKTtcbiAgICAgIGlmICh0YXJnZXQpIHtcbiAgICAgICAgdGFyZ2V0LmNsYXNzTGlzdC5hZGQoJ3R1dC1oaWdobGlnaHQnKTtcbiAgICAgICAgdGhpcy5sYXN0SGlnaGxpZ2h0ZWRFbCA9IHRhcmdldDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNyaXNpc01vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLnNpbS5zdGF0ZS5hY3RpdmVDcmlzaXM7XG4gICAgaWYgKCFjKSByZXR1cm47XG4gICAgdGhpcy5jcmlzaXNQaWxsYXJUYWcudGV4dENvbnRlbnQgPSBQSUxMQVJfTUVUQVtjLnBpbGxhcl0udGl0bGU7XG4gICAgdGhpcy5jcmlzaXNUaXRsZS50ZXh0Q29udGVudCA9IGMudGl0bGU7XG4gICAgdGhpcy5jcmlzaXNEZXNjLnRleHRDb250ZW50ID0gYy5kZXNjcmlwdGlvbjtcbiAgICB0aGlzLmNyaXNpc0xlYXJuLnRleHRDb250ZW50ID0gYy5wbGFpbkV4cGxhbmF0aW9uO1xuICAgIHRoaXMuY3Jpc2lzQ2hvaWNlcy5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgY2hvaWNlIG9mIGMuY2hvaWNlcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2UtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LmNob2ljZUlkID0gY2hvaWNlLmlkO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj4ke2Nob2ljZS5sYWJlbH08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2hvaWNlLWRlc2NcIj4ke2Nob2ljZS5kZXNjcmlwdGlvbn08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2hvaWNlLXRyYWRlb2ZmXCI+JHtjaG9pY2UudHJhZGVvZmZUYWd9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5UG9saWN5KCk7XG4gICAgICAgIHRoaXMuc2ltLnJlc29sdmVDcmlzaXNDaG9pY2UoY2hvaWNlLmlkKTtcbiAgICAgICAgdGhpcy5vblNhdmVSZWNvcmQoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jcmlzaXNDaG9pY2VzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJPdXRjb21lTW9kYWwob3V0Y29tZTogT3V0Y29tZVR5cGUpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc3RhdGU7XG4gICAgY29uc3QgaXNXaW4gPSBvdXRjb21lID09PSAnd2luJztcbiAgICB0aGlzLmVuZENhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnd2luJywgaXNXaW4pO1xuICAgIHRoaXMuZW5kQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdsb3NzJywgIWlzV2luKTtcblxuICAgIGlmIChpc1dpbikge1xuICAgICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSAnQ09TTUlDIE1JTEVTVE9ORSBBQ0hJRVZFRCc7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ1dlbGNvbWUgdG8gVHlwZSBJIENpdmlsaXphdGlvbiEnO1xuICAgICAgdGhpcy5lbmREZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1VuZGVyIHlvdXIgc3Rld2FyZHNoaXAsIGh1bWFuaXR5IGhhcm1vbml6ZWQgY2xlYW4gcGxhbmV0YXJ5IGVuZXJneSwgdGhyaXZpbmcgZWNvc3lzdGVtcywgYWxpZ25lZCBBSSwgYW5kIG9yYml0YWwgZW5naW5lZXJpbmdcdTIwMTRzdGVwcGluZyBzYWZlbHkgaW50byB0aGUgU29sYXIgU3lzdGVtIGZyb250aWVyISc7XG4gICAgICB0aGlzLmVuZExlc3Nvbi50ZXh0Q29udGVudCA9XG4gICAgICAgICdLZXkgVGFrZWF3YXk6IFJlYWNoaW5nIFR5cGUgSSBpc25cdTIwMTl0IGp1c3QgYWJvdXQgYnVpbGRpbmcgYmlnZ2VyIG1hY2hpbmVzXHUyMDE0aXQgcmVxdWlyZXMgYmFsYW5jaW5nIGVuZXJneSwgZWNvbG9neSwgdHJ1dGgsIGFuZCBjb29wZXJhdGlvbiB0b2dldGhlci4nO1xuICAgIH0gZWxzZSBpZiAob3V0Y29tZSA9PT0gJ2ZpbHRlcl9jbGltYXRlJykge1xuICAgICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSAnR1JFQVQgRklMVEVSIERFQlJJRUY6IENMSU1BVEUgQ09MTEFQU0UnO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdDYXJib24gQnVkZ2V0IE92ZXJ3aGVsbWVkJztcbiAgICAgIHRoaXMuZW5kRGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdBdG1vc3BoZXJpYyBjYXJib24gcmVhY2hlZCAxMDAlLCB0cmlnZ2VyaW5nIHJ1bmF3YXkgaGVhdHdhdmVzIGFuZCBjb2FzdGFsIGNvbGxhcHNlIGJlZm9yZSBjbGVhbiBwb3dlciBjb3VsZCBzY2FsZSB1cC4nO1xuICAgICAgdGhpcy5lbmRMZXNzb24udGV4dENvbnRlbnQgPVxuICAgICAgICAnSG93IHRvIHBhc3MgdGhpcyBmaWx0ZXI6IFBhaXIgU29sYXIgJiBNb2R1bGFyIFRob3JpdW0gUmVhY3RvcnMgd2l0aCBHbG9iYWwgUmVmb3Jlc3RhdGlvbiBlYXJseSBzbyBlbWlzc2lvbnMgZHJvcCBiZWxvdyB6ZXJvLic7XG4gICAgfSBlbHNlIGlmIChvdXRjb21lID09PSAnZmlsdGVyX2JpbycpIHtcbiAgICAgIHRoaXMuZW5kS2lja2VyLnRleHRDb250ZW50ID0gJ0dSRUFUIEZJTFRFUiBERUJSSUVGOiBCSU9TUEhFUkUgQ09MTEFQU0UnO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdFY29zeXN0ZW0gJiBIZWFsdGggQnJlYWtkb3duJztcbiAgICAgIHRoaXMuZW5kRGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdCaW9zcGhlcmUgc3RhYmlsaXR5IGZlbGwgdG8gMCUgYXMgaGVhdCBzdHJlc3MgYW5kIGJpb2xvZ2ljYWwgb3V0YnJlYWtzIG92ZXJ3aGVsbWVkIHBsYW5ldGFyeSBsaWZlIHN1cHBvcnQuJztcbiAgICAgIHRoaXMuZW5kTGVzc29uLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0hvdyB0byBwYXNzIHRoaXMgZmlsdGVyOiBJbnZlc3QgaW4gT2NlYW4gSGVhbHRoLCBSZWZvcmVzdGF0aW9uLCBhbmQgQmlvLVdhdGNoIEVhcmx5LVdhcm5pbmcgTGFicyBiZWZvcmUgb3V0YnJlYWtzIGNvbXBvdW5kLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW5kS2lja2VyLnRleHRDb250ZW50ID0gJ0dSRUFUIEZJTFRFUiBERUJSSUVGOiBBSSAmIFRSVVNUIENPTExBUFNFJztcbiAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSAnU29jaWV0YWwgJiBBbGlnbm1lbnQgRnJhY3R1cmUnO1xuICAgICAgdGhpcy5lbmREZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1B1YmxpYyB0cnVzdCBvciBBSSBzYWZldHkgZmVsbCB0byAwJSwgaGFsdGluZyBnbG9iYWwgY29vcGVyYXRpb24gYW5kIGxlYXZpbmcgY3JpdGljYWwgaW5mcmFzdHJ1Y3R1cmUgdnVsbmVyYWJsZS4nO1xuICAgICAgdGhpcy5lbmRMZXNzb24udGV4dENvbnRlbnQgPVxuICAgICAgICAnSG93IHRvIHBhc3MgdGhpcyBmaWx0ZXI6IEJhbGFuY2UgcmFwaWQgUmVzZWFyY2ggd2l0aCBNZWRpYSBMaXRlcmFjeSBIdWJzIGFuZCBBSSBTYWZldHkgQXVkaXRzIHNvIHRlY2hub2xvZ3kgc3RheXMgYWxpZ25lZCB3aXRoIGh1bWFuIHZhbHVlcy4nO1xuICAgIH1cblxuICAgIHRoaXMuZW5kU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LWJveFwiPjxkaXYgY2xhc3M9XCJlbmQtc3RhdC1sYmxcIj5LYXJkYXNoZXYgU2NhbGU8L2Rpdj48ZGl2IGNsYXNzPVwiZW5kLXN0YXQtbnVtXCI+VHlwZSAke3Mua2FyZGFzaGV2LnRvRml4ZWQoMyl9PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtYm94XCI+PGRpdiBjbGFzcz1cImVuZC1zdGF0LWxibFwiPlllYXIgUmVhY2hlZDwvZGl2PjxkaXYgY2xhc3M9XCJlbmQtc3RhdC1udW1cIj4ke3MueWVhcn08L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdC1ib3hcIj48ZGl2IGNsYXNzPVwiZW5kLXN0YXQtbGJsXCI+Q2xlYW4gUG93ZXI8L2Rpdj48ZGl2IGNsYXNzPVwiZW5kLXN0YXQtbnVtXCI+JHtzLmNsZWFuUG93ZXJTaGFyZX0lPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtYm94XCI+PGRpdiBjbGFzcz1cImVuZC1zdGF0LWxibFwiPkNvbmNlcHRzIExlYXJuZWQ8L2Rpdj48ZGl2IGNsYXNzPVwiZW5kLXN0YXQtbnVtXCI+JHtzLnVubG9ja2VkQ29uY2VwdHMubGVuZ3RofS8ke09iamVjdC5rZXlzKENPTkNFUFRTKS5sZW5ndGh9PC9kaXY+PC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuZW5kQWN0aW9ucy5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAoIWlzV2luKSB7XG4gICAgICBjb25zdCByZXdpbmRCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHJld2luZEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICByZXdpbmRCdG4uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICAgIHJld2luZEJ0bi50ZXh0Q29udGVudCA9ICdcXHUyMUJBIFJld2luZCAmIFJlY292ZXInO1xuICAgICAgcmV3aW5kQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlQb2xpY3koKTtcbiAgICAgICAgdGhpcy5zaW0ucmV3aW5kQ2hlY2twb2ludCgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmVuZEFjdGlvbnMuYXBwZW5kQ2hpbGQocmV3aW5kQnRuKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY29udEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY29udEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjb250QnRuLmNsYXNzTmFtZSA9ICdidG4tc2Vjb25kYXJ5JztcbiAgICAgIGNvbnRCdG4udGV4dENvbnRlbnQgPSAnQ29udGludWUgU2FuZGJveCc7XG4gICAgICBjb250QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnNpbS5jb250aW51ZVNhbmRib3goKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbmRBY3Rpb25zLmFwcGVuZENoaWxkKGNvbnRCdG4pO1xuICAgIH1cblxuICAgIGNvbnN0IHJlc3RhcnRCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICByZXN0YXJ0QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICByZXN0YXJ0QnRuLmNsYXNzTmFtZSA9IGlzV2luID8gJ2J0bi1wcmltYXJ5JyA6ICdidG4tc2Vjb25kYXJ5JztcbiAgICByZXN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ05ldyBNaXNzaW9uJztcbiAgICByZXN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UG9saWN5KCk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld01pc3Npb24oZmFsc2UpO1xuICAgIH0pO1xuICAgIHRoaXMuZW5kQWN0aW9ucy5hcHBlbmRDaGlsZChyZXN0YXJ0QnRuKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4vYXVkaW8vc291bmRFbmdpbmUnO1xuaW1wb3J0IHsgRWFydGhSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyL2VhcnRoUmVuZGVyZXInO1xuaW1wb3J0IHsgSG9yaXpvblNpbXVsYXRpb24gfSBmcm9tICcuL3NpbS9zaW11bGF0aW9uJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHR5cGUgeyBQZXJzaXN0ZW50UmVjb3JkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFJFQ09SRF9LRVkgPSAndHlwZTFfaG9yaXpvbl9yZWNvcmRfdjEnO1xuXG5jb25zdCBERUZBVUxUX1JFQ09SRDogUGVyc2lzdGVudFJlY29yZCA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdEthcmRhc2hldjogMC43MyxcbiAgd2luczogMCxcbiAgdW5sb2NrZWRDb25jZXB0czogWydrYXJkYXNoZXYnXSxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWFydGgtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBpZiAoIWNhbnZhcykgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNlYXJ0aC1jYW52YXMnKTtcblxuICBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZEVuZ2luZSgpO1xuICB2b2lkIHNvdW5kLnByZWxvYWQoKTtcblxuICBjb25zdCBzaW0gPSBuZXcgSG9yaXpvblNpbXVsYXRpb24oKTtcbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgRWFydGhSZW5kZXJlcihjYW52YXMpO1xuXG4gIGxldCByZWNvcmQ6IFBlcnNpc3RlbnRSZWNvcmQgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9SRUNPUkQpO1xuICB0cnkge1xuICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFBlcnNpc3RlbnRSZWNvcmQ+PihSRUNPUkRfS0VZLCBERUZBVUxUX1JFQ09SRCk7XG4gICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgcmVjb3JkID0ge1xuICAgICAgICAuLi5ERUZBVUxUX1JFQ09SRCxcbiAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICBiZXN0S2FyZGFzaGV2OiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLmJlc3RLYXJkYXNoZXYpXG4gICAgICAgICAgPyBNYXRoLm1heCgwLjczLCBsb2FkZWQuYmVzdEthcmRhc2hldiEpXG4gICAgICAgICAgOiAwLjczLFxuICAgICAgICB3aW5zOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLndpbnMpID8gTWF0aC5tYXgoMCwgbG9hZGVkLndpbnMhKSA6IDAsXG4gICAgICAgIHVubG9ja2VkQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnVubG9ja2VkQ29uY2VwdHMpXG4gICAgICAgICAgPyBsb2FkZWQudW5sb2NrZWRDb25jZXB0c1xuICAgICAgICAgIDogWydrYXJkYXNoZXYnXSxcbiAgICAgIH07XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBjbGVhbmx5IHRvIGRlZmF1bHQgcmVjb3JkXG4gIH1cblxuICBzaW0uaHlkcmF0ZVVubG9ja2VkQ29uY2VwdHMocmVjb3JkLnVubG9ja2VkQ29uY2VwdHMpO1xuXG4gIGNvbnN0IHBlcnNpc3RSZWNvcmQgPSAoKTogdm9pZCA9PiB7XG4gICAgcmVjb3JkLmJlc3RLYXJkYXNoZXYgPSBNYXRoLm1heChyZWNvcmQuYmVzdEthcmRhc2hldiwgc2ltLnN0YXRlLmthcmRhc2hldik7XG4gICAgcmVjb3JkLnVubG9ja2VkQ29uY2VwdHMgPSBBcnJheS5mcm9tKFxuICAgICAgbmV3IFNldChbLi4ucmVjb3JkLnVubG9ja2VkQ29uY2VwdHMsIC4uLnNpbS5zdGF0ZS51bmxvY2tlZENvbmNlcHRzXSlcbiAgICApO1xuICAgIGlmICghc2ltLnN0YXRlLnR1dG9yaWFsQWN0aXZlICYmIHNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgcmVjb3JkLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB9XG4gICAgdm9pZCBzYXZlU3RhdGUoUkVDT1JEX0tFWSwgcmVjb3JkKTtcbiAgfTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIHNvdW5kLCBwZXJzaXN0UmVjb3JkKTtcbiAgaHVkLnNob3dSZWNvcmQocmVjb3JkKTtcblxuICAvLyBXaXJlIGF1ZGlvIGZlZWRiYWNrIHRvIHNpbXVsYXRpb24gZXZlbnRzXG4gIHNpbS5vbigncG9saWN5RW5hY3RlZCcsICgpID0+IHNvdW5kLnBsYXlQb2xpY3koKSk7XG4gIHNpbS5vbignY29uY2VwdFVubG9ja2VkJywgKCkgPT4ge1xuICAgIHNvdW5kLnBsYXlDb25jZXB0KCk7XG4gICAgcGVyc2lzdFJlY29yZCgpO1xuICB9KTtcbiAgc2ltLm9uKCdjcmlzaXNUcmlnZ2VyZWQnLCAoKSA9PiBzb3VuZC5wbGF5Q3Jpc2lzKCkpO1xuICBzaW0ub24oJ3NwYWNlVW5sb2NrZWQnLCAoKSA9PiBzb3VuZC5wbGF5U3BhY2VVbmxvY2soKSk7XG4gIHNpbS5vbignb3V0Y29tZVJlYWNoZWQnLCAob3V0Y29tZSkgPT4ge1xuICAgIGlmIChvdXRjb21lID09PSAnd2luJykge1xuICAgICAgcmVjb3JkLndpbnMgKz0gMTtcbiAgICAgIHNvdW5kLnBsYXlXaW4oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQucGxheUdyZWF0RmlsdGVyKCk7XG4gICAgfVxuICAgIHBlcnNpc3RSZWNvcmQoKTtcbiAgfSk7XG5cbiAgLy8gVGhyb3R0bGUgRE9NIEhVRCB1cGRhdGVzIGR1cmluZyBjb250aW51b3VzIHRpY2tzIHdoaWxlIHJlc3BvbmRpbmcgaW1tZWRpYXRlbHkgdG8gZGlzY3JldGUgZXZlbnRzXG4gIGxldCBodWREaXJ0eSA9IHRydWU7XG4gIHNpbS5vbignc3RhdGVDaGFuZ2VkJywgKCkgPT4ge1xuICAgIGh1ZERpcnR5ID0gdHJ1ZTtcbiAgfSk7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHJlbmRlcmVyLnJlc2l6ZSgpKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyAmJiBzaW0uc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgIWh1ZC5pc0d1aWRlT3BlbigpKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRXNjYXBlJyAmJiBodWQuaXNHdWlkZU9wZW4oKSkge1xuICAgICAgaHVkLmNsb3NlR3VpZGUoKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJzEnICYmIHNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgc2ltLnN0YXRlLnNwZWVkID0gMTtcbiAgICAgIGh1ZERpcnR5ID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJzInICYmIHNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgc2ltLnN0YXRlLnNwZWVkID0gMjtcbiAgICAgIGh1ZERpcnR5ID0gdHJ1ZTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIHRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHMgPSBzaW0uc3RhdGU7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHMuc2NyZWVuLFxuICAgICAgICBzY29yZTogcy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHMub3V0Y29tZSA9PT0gJ25vbmUnID8gMSA6IDAsXG4gICAgICAgIGthcmRhc2hldjogTnVtYmVyKHMua2FyZGFzaGV2LnRvRml4ZWQoNCkpLFxuICAgICAgICB5ZWFyOiBzLnllYXIsXG4gICAgICAgIGVuZXJneTogTWF0aC5yb3VuZChzLmVuZXJneSksXG4gICAgICAgIGlubm92YXRpb246IE1hdGgucm91bmQocy5pbm5vdmF0aW9uKSxcbiAgICAgICAgY2FyYm9uOiBNYXRoLnJvdW5kKHMuY2FyYm9uKSxcbiAgICAgICAgYmlvOiBNYXRoLnJvdW5kKHMuYmlvKSxcbiAgICAgICAgdHJ1c3Q6IE1hdGgucm91bmQocy50cnVzdCksXG4gICAgICAgIGFpOiBNYXRoLnJvdW5kKHMuYWkpLFxuICAgICAgICBzcGFjZVVubG9ja2VkOiBzLnNwYWNlVW5sb2NrZWQsXG4gICAgICAgIG91dGNvbWU6IHMub3V0Y29tZSxcbiAgICAgICAgcGF1c2VkOiBzLnBhdXNlZCxcbiAgICAgICAgYWN0aXZlQ3Jpc2lzSWQ6IHMuYWN0aXZlQ3Jpc2lzPy5pZCA/PyBudWxsLFxuICAgICAgICB0dXRvcmlhbEFjdGl2ZTogcy50dXRvcmlhbEFjdGl2ZSxcbiAgICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQod2luZG93LmlubmVyV2lkdGggKiAwLjUpLCB5OiBNYXRoLnJvdW5kKHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNSkgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4xKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2Vjb25kcywgc2ltLnN0YXRlKTtcbiAgICAgIGh1ZC5yZW5kZXIoKTtcbiAgICAgIGh1ZERpcnR5ID0gZmFsc2U7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbihza2lwVHV0b3JpYWwgPSB0cnVlKSB7XG4gICAgICBzaW0uc3RhcnROZXdNaXNzaW9uKCFza2lwVHV0b3JpYWwpO1xuICAgICAgaHVkLnJlbmRlcigpO1xuICAgIH0sXG4gICAgZW5hY3RQb2xpY3kocG9saWN5SWQ6IHN0cmluZykge1xuICAgICAgY29uc3Qgb2sgPSBzaW0uZW5hY3RQb2xpY3kocG9saWN5SWQpO1xuICAgICAgaHVkLnJlbmRlcigpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgdHJpZ2dlckNyaXNpcyhjcmlzaXNJZD86IHN0cmluZykge1xuICAgICAgY29uc3Qgb2sgPSBzaW0udHJpZ2dlckNyaXNpc05vdyhjcmlzaXNJZCk7XG4gICAgICBodWQucmVuZGVyKCk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgfTtcblxuICAvLyBNYWluIHJlbmRlciAmIHNpbXVsYXRpb24gbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgbGV0IGh1ZEFjY3VtID0gMDtcblxuICBjb25zdCBmcmFtZSA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCAobm93IC0gbGFzdFRpbWUpIC8gMTAwMCkpO1xuICAgIGxhc3RUaW1lID0gbm93O1xuXG4gICAgc2ltLnN0ZXAoZHQpO1xuICAgIHJlbmRlcmVyLnJlbmRlcihkdCwgc2ltLnN0YXRlKTtcblxuICAgIGh1ZEFjY3VtICs9IGR0O1xuICAgIGlmIChodWREaXJ0eSAmJiAoaHVkQWNjdW0gPj0gMC4wOCB8fCBzaW0uc3RhdGUucGF1c2VkKSkge1xuICAgICAgaHVkLnJlbmRlcigpO1xuICAgICAgaHVkRGlydHkgPSBmYWxzZTtcbiAgICAgIGh1ZEFjY3VtID0gMDtcbiAgICB9XG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xuICB9O1xuXG4gIGh1ZC5yZW5kZXIoKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUcsU0FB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
