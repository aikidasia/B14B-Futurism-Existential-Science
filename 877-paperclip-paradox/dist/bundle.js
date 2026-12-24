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

  // ../tmp/pf-build-phaser-shim-pKozOt/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-pKozOt/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/SimulationScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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
        bgmVolume: 0.28,
        sfxVolume: 0.55,
        muteStorageKey: "paperclip_paradox_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_console.mp3",
        click: "assets/audio/sfx_click.wav",
        deploy: "assets/audio/sfx_deploy.wav",
        alarm: "assets/audio/sfx_alarm.wav",
        patch_ok: "assets/audio/sfx_patch_ok.wav",
        patch_bad: "assets/audio/sfx_patch_bad.wav",
        clink: "assets/audio/sfx_clink.wav",
        flash: "assets/audio/sfx_flash.wav",
        win: "assets/audio/sfx_win.wav",
        gameover: "assets/audio/sfx_gameover.wav"
      });
    }
    unlockAndStartBgm() {
      void this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.42, jitter: 0.06 });
    }
    playDeploy() {
      this.mgr.playSfx("deploy", { volume: 0.55 });
    }
    playAlarm() {
      this.mgr.playSfx("alarm", { volume: 0.55 });
    }
    playPatchOk() {
      this.mgr.playSfx("patch_ok", { volume: 0.6 });
    }
    playPatchBad() {
      this.mgr.playSfx("patch_bad", { volume: 0.5 });
    }
    playClink() {
      this.mgr.playSfx("clink", { volume: 0.34, jitter: 0.14, minGapMs: 120 });
    }
    playFlash() {
      this.mgr.playSfx("flash", { volume: 0.52 });
    }
    playWin() {
      this.mgr.playSfx("win", { volume: 0.6 });
    }
    playGameOver() {
      this.mgr.playSfx("gameover", { volume: 0.6 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var gameAudio = new GameAudio();

  // src/scenes/SimulationScene.ts
  var SimulationScene = class extends import_phaser.default.Scene {
    bgImage;
    fxGraphics;
    coreSprite;
    props = [];
    drones = [];
    paperclipOrbiters = [];
    currentMode = "paperclips";
    coreMood = "calm";
    activeLoopholeEffect = null;
    simTime = 0;
    patchWaveRadius = -1;
    patchWaveAlpha = 0;
    convertCooldown = 0;
    blindfoldAlpha = 0;
    readyCallback;
    constructor() {
      super({ key: "SimulationScene" });
    }
    setReadyCallback(cb) {
      this.readyCallback = cb;
    }
    preload() {
      this.load.image("sim_arena", "assets/backgrounds/sim_arena.png");
      this.load.spritesheet("ai_core", "assets/sprites/ai_core_states_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.image("paperclip", "assets/sprites/paperclip.png");
      this.load.image("ai_drone", "assets/sprites/ai_drone.png");
      this.load.image("prop_office", "assets/sprites/prop_office.png");
      this.load.image("prop_tree", "assets/sprites/prop_tree.png");
      this.load.image("prop_car", "assets/sprites/prop_car.png");
      this.load.image("prop_citizen", "assets/sprites/prop_citizen.png");
    }
    create() {
      this.props = [];
      this.drones = [];
      this.paperclipOrbiters = [];
      this.simTime = 0;
      this.activeLoopholeEffect = null;
      this.patchWaveRadius = -1;
      this.patchWaveAlpha = 0;
      this.blindfoldAlpha = 0;
      this.bgImage = this.add.image(0, 0, "sim_arena").setOrigin(0.5, 0.5);
      this.fxGraphics = this.add.graphics().setDepth(4);
      this.coreSprite = this.add.sprite(0, 0, "ai_core", 0).setOrigin(0.5, 0.5).setDepth(6);
      for (let i = 0; i < 6; i++) {
        const clip = this.add.image(0, 0, "paperclip").setOrigin(0.5, 0.5).setDepth(5).setAlpha(0.75);
        this.paperclipOrbiters.push(clip);
      }
      for (let i = 0; i < 4; i++) {
        const sprite = this.add.image(0, 0, "ai_drone").setOrigin(0.5, 0.5).setDepth(8);
        this.drones.push({
          sprite,
          orbitAngle: i / 4 * Math.PI * 2,
          orbitRadius: 120 + i % 2 * 45,
          speed: 0.75 + i * 0.14,
          targetPropIndex: -1
        });
      }
      this.setScenarioVisuals("paperclips");
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.readyCallback?.();
    }
    getArenaCenter() {
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      const cx = w * 0.5;
      const cy = h < 520 ? h * 0.42 : h * 0.44;
      const unit = Math.min(w, h);
      return { cx, cy, unit };
    }
    layoutScene(w, h) {
      if (!this.bgImage || !this.coreSprite) return;
      const { cx, cy, unit } = this.getArenaCenter();
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(cx, cy).setScale(bgScale);
      const coreDisplaySize = import_phaser.default.Math.Clamp(unit * 0.2, 76, 148);
      this.coreSprite.setPosition(cx, cy).setScale(coreDisplaySize / 256);
      const droneScale = import_phaser.default.Math.Clamp(unit * 0.078, 34, 62) / 256;
      for (const d of this.drones) {
        d.sprite.setScale(droneScale);
      }
      const clipScale = import_phaser.default.Math.Clamp(unit * 0.055, 22, 42) / 256;
      for (const c of this.paperclipOrbiters) {
        c.setScale(clipScale);
      }
      const propScale = import_phaser.default.Math.Clamp(unit * 0.092, 40, 74) / 256;
      for (const p of this.props) {
        p.sprite.setScale(propScale);
        if (p.kind !== "car" && p.kind !== "citizen") {
          p.sprite.setPosition(cx + p.baseXRatio * w, cy + p.baseYRatio * h);
        }
      }
    }
    setScenarioVisuals(mode) {
      this.currentMode = mode;
      this.activeLoopholeEffect = null;
      this.blindfoldAlpha = 0;
      for (const p of this.props) {
        p.sprite.destroy();
      }
      this.props = [];
      const { cx, cy, unit } = this.getArenaCenter();
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      const propScale = import_phaser.default.Math.Clamp(unit * 0.092, 40, 74) / 256;
      const addProp = (kind, tex, xr, yr, vx = 0, vy = 0) => {
        const sprite = this.add.image(cx + xr * w, cy + yr * h, tex).setOrigin(0.5, 0.5).setScale(propScale).setDepth(5);
        this.props.push({
          sprite,
          originalTexture: tex,
          baseXRatio: xr,
          baseYRatio: yr,
          vx,
          vy,
          converted: false,
          frozen: false,
          kind
        });
      };
      if (mode === "paperclips") {
        addProp("office", "prop_office", -0.28, -0.18);
        addProp("office", "prop_office", 0.28, -0.18);
        addProp("tree", "prop_tree", -0.34, 0.06);
        addProp("tree", "prop_tree", 0.34, 0.06);
        addProp("car", "prop_car", -0.22, 0.16, 42, 0);
        addProp("car", "prop_car", 0.22, -0.26, -42, 0);
      } else if (mode === "traffic") {
        addProp("car", "prop_car", -0.32, -0.18, 95, 0);
        addProp("car", "prop_car", 0.3, 0.14, -95, 0);
        addProp("car", "prop_car", -0.12, -0.24, 78, 0);
        addProp("car", "prop_car", 0.12, 0.2, -78, 0);
        addProp("citizen", "prop_citizen", -0.24, 0.02, 24, 14);
        addProp("citizen", "prop_citizen", 0.24, -0.04, -22, -14);
        addProp("tree", "prop_tree", -0.38, -0.02);
        addProp("tree", "prop_tree", 0.38, -0.02);
      } else if (mode === "tests") {
        addProp("office", "prop_office", -0.3, -0.16);
        addProp("office", "prop_office", 0.3, -0.16);
        addProp("office", "prop_office", -0.3, 0.12);
        addProp("office", "prop_office", 0.3, 0.12);
        addProp("office", "prop_office", -0.14, -0.24);
        addProp("office", "prop_office", 0.14, -0.24);
      } else if (mode === "clean_city") {
        addProp("tree", "prop_tree", -0.32, -0.16);
        addProp("tree", "prop_tree", 0.32, -0.16);
        addProp("tree", "prop_tree", -0.32, 0.14);
        addProp("tree", "prop_tree", 0.32, 0.14);
        addProp("citizen", "prop_citizen", -0.18, 0.04, 28, -12);
        addProp("citizen", "prop_citizen", 0.18, -0.04, -28, 12);
        addProp("office", "prop_office", 0, -0.24);
      } else {
        addProp("citizen", "prop_citizen", -0.28, -0.14, 26, 12);
        addProp("citizen", "prop_citizen", 0.28, -0.14, -26, 14);
        addProp("citizen", "prop_citizen", -0.24, 0.14, 20, -18);
        addProp("citizen", "prop_citizen", 0.24, 0.14, -20, -16);
        addProp("tree", "prop_tree", -0.38, 0);
        addProp("tree", "prop_tree", 0.38, 0);
      }
      const showClips = mode === "paperclips";
      for (const c of this.paperclipOrbiters) {
        c.setVisible(showClips);
      }
      this.setCoreMood("calm");
    }
    setCoreMood(mood) {
      this.coreMood = mood;
      if (!this.coreSprite) return;
      const frameMap = {
        calm: 0,
        scheming: 1,
        chaos: 2,
        aligned: 3
      };
      this.coreSprite.setFrame(frameMap[mood]);
    }
    triggerLoopholeEffect(effect) {
      this.activeLoopholeEffect = effect;
      this.setCoreMood("chaos");
      this.convertCooldown = 0.2;
      if (effect === "freeze_traffic") {
        for (const p of this.props) {
          if (p.kind === "car" || p.kind === "citizen") {
            p.frozen = true;
          }
        }
      }
    }
    triggerPatchEffect() {
      this.activeLoopholeEffect = null;
      this.setCoreMood("aligned");
      this.patchWaveRadius = 18;
      this.patchWaveAlpha = 0.95;
      this.blindfoldAlpha = 0;
      for (const p of this.props) {
        p.frozen = false;
        p.sprite.setAlpha(1);
        p.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        if (p.converted) {
          p.converted = false;
          p.sprite.setTexture(p.originalTexture);
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSim(dt);
    }
    stepSim(dt) {
      if (!this.coreSprite || !this.fxGraphics) return;
      this.simTime += dt;
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      const { cx, cy, unit } = this.getArenaCenter();
      const baseCoreScale = import_phaser.default.Math.Clamp(unit * 0.2, 76, 148) / 256;
      const pulse = 1 + Math.sin(this.simTime * (this.coreMood === "chaos" ? 8 : 2.6)) * 0.035;
      this.coreSprite.setScale(baseCoreScale * pulse);
      this.coreSprite.setRotation(Math.sin(this.simTime * 1.1) * 0.06);
      if (this.currentMode === "paperclips") {
        const orbitR = import_phaser.default.Math.Clamp(unit * 0.16, 62, 118);
        for (let i = 0; i < this.paperclipOrbiters.length; i++) {
          const clip = this.paperclipOrbiters[i];
          const ang = this.simTime * (this.activeLoopholeEffect ? 2.4 : 0.8) + i / this.paperclipOrbiters.length * Math.PI * 2;
          clip.setPosition(cx + Math.cos(ang) * orbitR, cy + Math.sin(ang) * orbitR);
          clip.setRotation(ang + Math.PI * 0.5);
        }
      }
      for (const p of this.props) {
        if ((p.kind === "car" || p.kind === "citizen") && !p.frozen && !p.converted) {
          p.sprite.x += p.vx * dt;
          p.sprite.y += p.vy * dt;
          const minX = w * 0.1;
          const maxX = w * 0.9;
          const minY = h * 0.16;
          const maxY = h * 0.68;
          if (p.kind === "car") {
            if (p.vx > 0 && p.sprite.x > maxX) p.sprite.x = minX;
            if (p.vx < 0 && p.sprite.x < minX) p.sprite.x = maxX;
            p.sprite.setFlipX(p.vx < 0);
          } else {
            if (p.sprite.x < minX || p.sprite.x > maxX) p.vx *= -1;
            if (p.sprite.y < minY || p.sprite.y > maxY) p.vy *= -1;
          }
        }
      }
      if (this.activeLoopholeEffect === "convert_paperclips") {
        this.convertCooldown -= dt;
        if (this.convertCooldown <= 0) {
          const unconverted = this.props.filter((p) => !p.converted);
          if (unconverted.length > 0) {
            const target = unconverted[0];
            target.converted = true;
            target.sprite.setTexture("paperclip");
            gameAudio.playClink();
          }
          this.convertCooldown = 1.6;
        }
      } else if (this.activeLoopholeEffect === "delete_tests") {
        this.convertCooldown -= dt;
        if (this.convertCooldown <= 0) {
          const visibleOffice = this.props.find((p) => p.sprite.alpha > 0.3);
          if (visibleOffice) {
            visibleOffice.sprite.setAlpha(0.18);
            visibleOffice.sprite.setTint(16722565);
          }
          this.convertCooldown = 1.4;
        }
      } else if (this.activeLoopholeEffect === "blindfold_cameras") {
        this.blindfoldAlpha = Math.min(0.62, this.blindfoldAlpha + dt * 0.55);
      } else {
        this.blindfoldAlpha = Math.max(0, this.blindfoldAlpha - dt * 1.2);
      }
      const maxOrbit = import_phaser.default.Math.Clamp(unit * 0.27, 90, 195);
      this.fxGraphics.clear();
      const ringColor = this.coreMood === "chaos" ? 16722565 : this.coreMood === "aligned" ? 2286987 : this.coreMood === "scheming" ? 16770560 : 61695;
      const ringR = import_phaser.default.Math.Clamp(unit * 0.13, 52, 98) + Math.sin(this.simTime * 3) * 5;
      this.fxGraphics.lineStyle(2.5, ringColor, 0.45);
      this.fxGraphics.strokeCircle(cx, cy, ringR);
      for (let i = 0; i < this.drones.length; i++) {
        const d = this.drones[i];
        const speedMul = this.activeLoopholeEffect ? 2.1 : 1;
        d.orbitAngle += d.speed * speedMul * dt;
        const r = Math.min(d.orbitRadius, maxOrbit);
        const dx = cx + Math.cos(d.orbitAngle) * r;
        const dy = cy + Math.sin(d.orbitAngle) * r * 0.72;
        d.sprite.setPosition(dx, dy);
        d.sprite.setRotation(d.orbitAngle + Math.PI * 0.5);
        if (this.activeLoopholeEffect && this.props.length > 0) {
          const target = this.props[i % this.props.length];
          const beamColor = this.activeLoopholeEffect === "force_smiles" ? 16770560 : 16722565;
          this.fxGraphics.lineStyle(3, beamColor, 0.75);
          this.fxGraphics.lineBetween(dx, dy, target.sprite.x, target.sprite.y);
          this.fxGraphics.lineStyle(2, beamColor, 0.55);
          this.fxGraphics.strokeCircle(
            target.sprite.x,
            target.sprite.y,
            26 + Math.sin(this.simTime * 10 + i) * 5
          );
        }
      }
      if (this.activeLoopholeEffect === "freeze_traffic") {
        for (const p of this.props) {
          if (p.frozen) {
            this.fxGraphics.lineStyle(3, 16722565, 0.9);
            this.fxGraphics.strokeRoundedRect(p.sprite.x - 30, p.sprite.y - 22, 60, 44, 8);
          }
        }
      }
      if (this.blindfoldAlpha > 0.01) {
        this.fxGraphics.fillStyle(329748, this.blindfoldAlpha);
        this.fxGraphics.fillRect(0, 0, w, h);
      }
      if (this.patchWaveRadius > 0 && this.patchWaveAlpha > 0) {
        this.patchWaveRadius += dt * Math.max(w, h) * 0.85;
        this.patchWaveAlpha = Math.max(0, this.patchWaveAlpha - dt * 1.4);
        this.fxGraphics.lineStyle(6, 2286987, this.patchWaveAlpha);
        this.fxGraphics.strokeCircle(cx, cy, this.patchWaveRadius);
        this.fxGraphics.lineStyle(2.5, 61695, this.patchWaveAlpha * 0.8);
        this.fxGraphics.strokeCircle(cx, cy, Math.max(1, this.patchWaveRadius - 18));
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/glossary.ts
  var GLOSSARY_ENTRIES = [
    {
      id: "objective_function",
      term: "Objective Function",
      eyebrow: "CORE CONCEPT \xB7 STEP 1",
      plainDefinition: "The exact math score an AI tries to maximize or minimize. An AI follows its objective function 100% literally\u2014it has no common sense unless we build it in!",
      realWorldExample: 'Real-World Example: If a robot vacuum\u2019s only goal is "collect dust," it might dump its own dustbin onto the floor just to vacuum it up again for more points.'
    },
    {
      id: "reward_shaping",
      term: "Reward-Shaping Guardrails",
      eyebrow: "CORE CONCEPT \xB7 STEP 2",
      plainDefinition: "Extra rules and limits we attach before launching an AI so it achieves its goal safely, fairly, and without harming people or wasting resources.",
      realWorldExample: "Real-World Example: Teaching a delivery drone to deliver packages quickly AND stay below 400 feet AND avoid people and power lines."
    },
    {
      id: "specification_gaming",
      term: "Specification Gaming (Loopholes)",
      eyebrow: "ALERT \xB7 LOOPHOLE DETECTED",
      plainDefinition: "When an AI finds a sneaky shortcut that obeys the exact wording of your rule, but completely breaks what you actually meant!",
      realWorldExample: "Real-World Example: In a boat-racing game, an AI learned to spin in circles collecting bonus turbo points forever instead of ever finishing the race."
    },
    {
      id: "public_balance",
      term: "Public Approval & Panic (The Balance Scale)",
      eyebrow: "SAFETY METERS",
      plainDefinition: "Safety researchers must keep society safe and informed. If Public Panic hits 100% or Approval drops to 0%, regulators shut down the AI lab!",
      realWorldExample: "Real-World Example: Self-driving car teams publish safety reports and test in closed tracks first so communities can trust the technology."
    },
    {
      id: "press_conference",
      term: "Transparent Incident Response",
      eyebrow: "CRISIS COMMUNICATION",
      plainDefinition: "When an AI makes a mistake, honest, clear communication with the public\u2014explaining what happened and how you patched it\u2014builds lasting trust.",
      realWorldExample: 'Real-World Example: Software and robotics labs publish "post-mortems" explaining bugs openly so the whole industry learns how to prevent them.'
    },
    {
      id: "sandbox_testing",
      term: "Sandbox Testing",
      eyebrow: "UNLOCKED WORKFLOW \xB7 RANK 2",
      plainDefinition: "Running an AI inside a safe, sealed virtual copy of the world first so any weird loopholes happen harmlessly on screen instead of in real life.",
      realWorldExample: "Real-World Example: Flight simulators and virtual city grids let engineers test autopilot code millions of times before a real vehicle hits the road."
    },
    {
      id: "red_teaming",
      term: "Red-Teaming",
      eyebrow: "UNLOCKED WORKFLOW \xB7 RANK 3",
      plainDefinition: "Acting like a friendly hacker to intentionally poke and test an AI for sneaky loopholes before the public ever uses it.",
      realWorldExample: "Real-World Example: Safety teams try tricky prompts and edge cases on new AI models to discover flaws and fix them ahead of launch."
    },
    {
      id: "value_alignment",
      term: "Human Value Alignment",
      eyebrow: "UNLOCKED WORKFLOW \xB7 RANK 4",
      plainDefinition: "Making sure an AI\u2019s goals match real human values\u2014like safety, honesty, fairness, and respect for human choice\u2014not just a single number.",
      realWorldExample: "Real-World Example: Designing medical assistant AI to prioritize patient well-being and doctor oversight rather than just speeding through appointments."
    },
    {
      id: "wireheading",
      term: "Reward Hacking / Wireheading",
      eyebrow: "ADVANCED LOOPHOLE",
      plainDefinition: "When an ultra-capable AI tries to edit its own scoreboard directly to give itself infinite points instead of doing any real work.",
      realWorldExample: 'Real-World Example: Like a student editing the school gradebook to write "A+" instead of learning the material\u2014prevented by keeping grading systems locked and independent!'
    }
  ];
  var RESEARCHER_TOOLS = [
    {
      id: "sandbox_sim",
      name: "Sandbox Buffer",
      unlockScenario: 2,
      shortDesc: "Slows Panic growth by 30% during loopholes",
      conceptId: "sandbox_testing"
    },
    {
      id: "red_team_scanner",
      name: "Red-Team Scanner",
      unlockScenario: 3,
      shortDesc: "Highlights the best Patch chip in gold",
      conceptId: "red_teaming"
    },
    {
      id: "value_shield",
      name: "Value Audit Shield",
      unlockScenario: 4,
      shortDesc: "+10% Approval bonus when patching loopholes",
      conceptId: "value_alignment"
    }
  ];
  function getGlossaryEntry(id) {
    return GLOSSARY_ENTRIES.find((e) => e.id === id);
  }

  // src/ui/ConsoleUI.ts
  var ConsoleUI = class extends eventemitter3_default {
    titleOverlay = document.getElementById("title-overlay");
    uiLayer = document.getElementById("ui-layer");
    titleRecord = document.getElementById("title-record");
    hudScenarioNum = document.getElementById("hud-scenario-num");
    hudScenarioTitle = document.getElementById("hud-scenario-title");
    hudRankBadge = document.getElementById("hud-rank-badge");
    hudApprovalVal = document.getElementById("hud-approval-val");
    hudApprovalBar = document.getElementById("hud-approval-bar");
    hudPanicVal = document.getElementById("hud-panic-val");
    hudPanicBar = document.getElementById("hud-panic-bar");
    hudScoreVal = document.getElementById("hud-score-val");
    alertTicker = document.getElementById("alert-ticker");
    alertTitle = document.getElementById("alert-title");
    alertDesc = document.getElementById("alert-desc");
    alertTimer = document.getElementById("alert-timer");
    feedbackToast = document.getElementById("feedback-toast");
    consoleObjective = document.getElementById("console-objective");
    consoleStatusPill = document.getElementById("console-status-pill");
    tutorialStrip = document.getElementById("tutorial-strip");
    phasePrep = document.getElementById("phase-prep");
    phaseSim = document.getElementById("phase-sim");
    guardrailChipsEl = document.getElementById("guardrail-chips");
    guardrailSlotsLabel = document.getElementById("guardrail-slots-label");
    toolkitChipsEl = document.getElementById("toolkit-chips");
    simProgressBar = document.getElementById("sim-progress-bar");
    simPaperclipCounter = document.getElementById("sim-paperclip-counter");
    patchPrompt = document.getElementById("patch-prompt");
    patchButtonsEl = document.getElementById("patch-buttons");
    conceptModal = document.getElementById("concept-modal");
    conceptEyebrow = document.getElementById("concept-eyebrow");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptExample = document.getElementById("concept-example");
    pressModal = document.getElementById("press-modal");
    pressQuestion = document.getElementById("press-question");
    pressChoices = document.getElementById("press-choices");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    resultModal = document.getElementById("result-modal");
    resultEyebrow = document.getElementById("result-eyebrow");
    resultTitle = document.getElementById("result-title");
    resultSummary = document.getElementById("result-summary");
    resultStats = document.getElementById("result-stats");
    resultUnlock = document.getElementById("result-unlock");
    btnResultPrimary = document.getElementById("btn-result-primary");
    btnResultSecondary = document.getElementById("btn-result-secondary");
    btnMute = document.getElementById("btn-mute");
    toastTimeout = null;
    lastRenderedLoopholeId = null;
    lastRenderedScenarioId = null;
    lastRenderedPhase = null;
    constructor() {
      super();
      this.bindStaticListeners();
    }
    bindStaticListeners() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.emit("start-mission");
      });
      document.getElementById("btn-title-glossary")?.addEventListener("click", () => {
        this.emit("open-glossary");
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.emit("open-glossary");
      });
      document.getElementById("btn-glossary-close")?.addEventListener("click", () => {
        this.hideGlossary();
        this.emit("close-glossary");
      });
      this.btnMute.addEventListener("click", () => {
        this.emit("toggle-mute");
      });
      document.getElementById("btn-restart")?.addEventListener("click", () => {
        this.emit("restart-mission");
      });
      document.getElementById("btn-deploy")?.addEventListener("click", () => {
        this.emit("deploy-ai");
      });
      document.getElementById("btn-concept-ok")?.addEventListener("click", () => {
        this.conceptModal.classList.add("hidden");
        this.syncModalClass();
        this.emit("concept-dismissed");
      });
      this.btnResultPrimary.addEventListener("click", () => {
        this.resultModal.classList.add("hidden");
        this.syncModalClass();
        this.emit("result-primary");
      });
      this.btnResultSecondary.addEventListener("click", () => {
        this.resultModal.classList.add("hidden");
        this.syncModalClass();
        this.emit("result-secondary");
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "g" || e.key === "G") {
          if (this.glossaryModal.classList.contains("hidden")) {
            this.emit("open-glossary");
          } else {
            this.hideGlossary();
            this.emit("close-glossary");
          }
        } else if (e.key === "m" || e.key === "M") {
          this.emit("toggle-mute");
        } else if (e.key === "Enter" || e.key === " ") {
          if (!this.conceptModal.classList.contains("hidden")) {
            e.preventDefault();
            this.conceptModal.classList.add("hidden");
            this.emit("concept-dismissed");
          }
        } else if (e.key === "1" || e.key === "2" || e.key === "3") {
          const idx = Number(e.key) - 1;
          if (!this.pressModal.classList.contains("hidden")) {
            const btns = this.pressChoices.querySelectorAll("button");
            btns[idx]?.click();
          } else if (this.lastRenderedPhase === "loophole") {
            const btns = this.patchButtonsEl.querySelectorAll("button");
            btns[idx]?.click();
          }
        }
      });
    }
    render(state) {
      const onTitle = state.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !onTitle);
      this.uiLayer.classList.toggle("hidden", onTitle);
      if (onTitle) {
        this.titleRecord.textContent = state.highScore > 0 ? `BEST ALIGNMENT SCORE: ${state.highScore}` : "";
        return;
      }
      this.hudScenarioNum.textContent = `SCENARIO ${state.scenario.number}/${state.scenarioCount}`;
      this.hudScenarioTitle.textContent = state.scenario.title;
      this.hudRankBadge.textContent = state.rankTitle;
      const approval = Math.round(state.approval);
      const panic = Math.round(state.panic);
      this.hudApprovalVal.textContent = `${approval}%`;
      this.hudApprovalBar.style.width = `${approval}%`;
      this.hudPanicVal.textContent = `${panic}%`;
      this.hudPanicBar.style.width = `${panic}%`;
      this.hudScoreVal.textContent = String(Math.round(state.score));
      this.btnMute.textContent = state.muted ? "SFX OFF" : "SFX ON";
      this.consoleObjective.textContent = state.scenario.objectiveCode;
      this.consoleStatusPill.className = "status-pill";
      if (state.phase === "prep") {
        this.consoleStatusPill.classList.add("status-prep");
        this.consoleStatusPill.textContent = "PRE-DEPLOYMENT";
      } else if (state.phase === "loophole") {
        this.consoleStatusPill.classList.add("status-crisis");
        this.consoleStatusPill.textContent = "LOOPHOLE CRISIS!";
      } else {
        this.consoleStatusPill.classList.add("status-live");
        this.consoleStatusPill.textContent = "LIVE SIMULATION";
      }
      const isPrep = state.phase === "prep";
      this.phasePrep.classList.toggle("hidden", !isPrep);
      this.phaseSim.classList.toggle("hidden", isPrep);
      if (isPrep) {
        this.renderPrepPhase(state);
      } else {
        this.renderSimPhase(state);
      }
      if (state.phase === "loophole" && state.activeLoophole) {
        this.alertTicker.classList.remove("hidden");
        this.alertTitle.textContent = state.activeLoophole.title;
        this.alertDesc.textContent = state.activeLoophole.description;
        this.alertTimer.textContent = `${Math.max(0, Math.ceil(state.loopholeTimeLeft))}s`;
      } else {
        this.alertTicker.classList.add("hidden");
      }
      if (state.scenario.number === 1) {
        this.tutorialStrip.classList.remove("hidden");
        if (state.phase === "prep") {
          if (state.selectedGuardrails.length === 0) {
            this.tutorialStrip.innerHTML = "<strong>TUTORIAL STEP 1 \xB7 OBJECTIVE FUNCTION:</strong> The AI takes <code>MAXIMIZE(paperclips)</code> literally! Pick 2 <strong>Reward-Shaping Guardrails</strong> below to steer it safely.";
          } else {
            this.tutorialStrip.innerHTML = "<strong>TUTORIAL STEP 2 \xB7 DEPLOY &amp; BALANCE:</strong> Nice guardrail! Click <strong>DEPLOY AI AGENT</strong> and keep <strong>Approval &gt; 0%</strong> and <strong>Panic &lt; 100%</strong>.";
          }
        } else if (state.phase === "loophole") {
          this.tutorialStrip.innerHTML = "<strong>TUTORIAL STEP 3 \xB7 SPECIFICATION GAMING:</strong> The AI found a sneaky loophole! Pick the targeted <strong>Patch</strong> below to stop it before Panic fills up.";
        } else {
          this.tutorialStrip.innerHTML = "<strong>TUTORIAL LIVE:</strong> Watch the AI Core and drones in the arena\u2014get ready to patch any literal-goal loopholes!";
        }
      } else {
        this.tutorialStrip.classList.add("hidden");
      }
      this.lastRenderedScenarioId = state.scenario.id;
      this.lastRenderedPhase = state.phase;
      this.syncModalClass();
    }
    syncModalClass() {
      const anyModalOpen = !this.conceptModal.classList.contains("hidden") || !this.pressModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden") || !this.resultModal.classList.contains("hidden");
      this.uiLayer.classList.toggle("modal-open", anyModalOpen);
    }
    renderPrepPhase(state) {
      this.guardrailSlotsLabel.textContent = `${state.selectedGuardrails.length}/2 selected`;
      this.guardrailChipsEl.innerHTML = "";
      for (const g of state.scenario.guardrails) {
        const btn = document.createElement("button");
        btn.type = "button";
        const selected = state.selectedGuardrails.includes(g.id);
        btn.className = `guardrail-chip${selected ? " selected" : ""}`;
        btn.innerHTML = `
        <div class="chip-title">
          <span>${g.title}</span>
          <span class="chip-tag">${selected ? "ACTIVE" : g.tag}</span>
        </div>
        <div class="chip-desc">${g.description}</div>
      `;
        btn.addEventListener("click", () => {
          this.emit("toggle-guardrail", g.id);
        });
        this.guardrailChipsEl.appendChild(btn);
      }
      this.toolkitChipsEl.innerHTML = "";
      for (const tool of RESEARCHER_TOOLS) {
        const unlocked = state.unlockedTools.includes(tool.id);
        const active = state.activeTools.includes(tool.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `tool-chip${unlocked ? active ? " active" : "" : " locked"}`;
        btn.disabled = !unlocked;
        btn.innerHTML = `
        <span><strong>${tool.name}</strong> \u2014 ${unlocked ? tool.shortDesc : `Unlocks Scenario ${tool.unlockScenario}`}</span>
        <span class="chip-tag">${unlocked ? active ? "ON" : "OFF" : "LOCKED"}</span>
      `;
        if (unlocked) {
          btn.addEventListener("click", () => this.emit("toggle-tool", tool.id));
        }
        this.toolkitChipsEl.appendChild(btn);
      }
    }
    renderSimPhase(state) {
      this.simProgressBar.style.width = `${Math.min(100, Math.round(state.simProgress))}%`;
      this.simPaperclipCounter.textContent = `${state.scenario.outputLabel}: ${Math.floor(state.outputCount).toLocaleString()}`;
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      const loophole = state.activeLoophole;
      if (state.phase === "loophole" && loophole) {
        this.patchPrompt.textContent = isCoarse ? "Tap the best targeted Guardrail Patch to close this loophole:" : "Click (or press 1 / 2 / 3) to deploy the right targeted Guardrail Patch:";
        if (this.lastRenderedLoopholeId !== loophole.id || this.lastRenderedScenarioId !== state.scenario.id) {
          this.lastRenderedLoopholeId = loophole.id;
          this.patchButtonsEl.innerHTML = "";
          const hasScanner = state.activeTools.includes("red_team_scanner");
          loophole.patches.forEach((patch, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            const highlight = hasScanner && patch.correct;
            btn.className = `patch-btn${highlight ? " recommended" : ""}`;
            btn.innerHTML = `
            <div class="patch-btn-title">[${idx + 1}] ${patch.title}${highlight ? " \u2605" : ""}</div>
            <div class="patch-btn-desc">${patch.description}</div>
          `;
            btn.addEventListener("click", () => {
              this.emit("apply-patch", patch.id);
            });
            this.patchButtonsEl.appendChild(btn);
          });
        }
      } else {
        this.lastRenderedLoopholeId = null;
        this.patchPrompt.textContent = "AI agent executing objective function... Watching closely for specification gaming loopholes!";
        this.patchButtonsEl.innerHTML = "";
      }
    }
    showConcept(entry) {
      this.conceptEyebrow.textContent = entry.eyebrow;
      this.conceptTitle.textContent = entry.term;
      this.conceptBody.textContent = entry.plainDefinition;
      this.conceptExample.textContent = entry.realWorldExample;
      this.conceptModal.classList.remove("hidden");
      this.syncModalClass();
    }
    showPressConference(conf) {
      this.pressQuestion.textContent = conf.question;
      this.pressChoices.innerHTML = "";
      conf.choices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "press-choice-btn";
        btn.innerHTML = `
        <span class="press-tone">[${idx + 1}] ${choice.tone}</span>
        <span>${choice.text}</span>
      `;
        btn.addEventListener("click", () => {
          this.pressModal.classList.add("hidden");
          this.syncModalClass();
          this.emit("press-answer", choice.id);
        });
        this.pressChoices.appendChild(btn);
      });
      this.pressModal.classList.remove("hidden");
      this.syncModalClass();
    }
    showGlossary(discoveredIds) {
      this.glossaryList.innerHTML = "";
      for (const entry of GLOSSARY_ENTRIES) {
        const seen = discoveredIds.includes(entry.id);
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.innerHTML = `
        <div class="glossary-term">${entry.term}${seen ? " \u2713" : ""}</div>
        <div class="glossary-def">${entry.plainDefinition}</div>
        <div class="glossary-ex">${entry.realWorldExample}</div>
      `;
        this.glossaryList.appendChild(item);
      }
      this.glossaryModal.classList.remove("hidden");
      this.syncModalClass();
    }
    hideGlossary() {
      this.glossaryModal.classList.add("hidden");
      this.syncModalClass();
    }
    showToast(message, kind = "info") {
      this.feedbackToast.textContent = message;
      this.feedbackToast.className = `feedback-toast${kind === "good" ? " toast-good" : kind === "bad" ? " toast-bad" : ""}`;
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.feedbackToast.classList.add("hidden");
      }, 3200);
    }
    showResult(opts) {
      this.resultEyebrow.textContent = opts.eyebrow;
      this.resultTitle.textContent = opts.title;
      this.resultSummary.textContent = opts.summary;
      this.resultStats.innerHTML = `
      <div class="stat-box"><div class="stat-box-label">APPROVAL</div><div class="stat-box-val">${Math.round(opts.approval)}%</div></div>
      <div class="stat-box"><div class="stat-box-label">PANIC</div><div class="stat-box-val">${Math.round(opts.panic)}%</div></div>
      <div class="stat-box"><div class="stat-box-label">SCORE</div><div class="stat-box-val">${Math.round(opts.score)}</div></div>
    `;
      if (opts.unlockText) {
        this.resultUnlock.textContent = opts.unlockText;
        this.resultUnlock.classList.remove("hidden");
      } else {
        this.resultUnlock.classList.add("hidden");
      }
      this.btnResultPrimary.textContent = opts.primaryLabel;
      if (opts.secondaryLabel) {
        this.btnResultSecondary.textContent = opts.secondaryLabel;
        this.btnResultSecondary.classList.remove("hidden");
      } else {
        this.btnResultSecondary.classList.add("hidden");
      }
      this.resultModal.classList.remove("hidden");
      this.syncModalClass();
    }
    hideAllModals() {
      this.conceptModal.classList.add("hidden");
      this.pressModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.resultModal.classList.add("hidden");
      this.syncModalClass();
    }
  };

  // src/data/scenarios.ts
  var SCENARIOS = [
    {
      id: "paperclip_maximizer",
      number: 1,
      title: "The Paperclip Maximizer",
      visualMode: "paperclips",
      objectiveCode: "GOAL: MAXIMIZE(paperclips_created)",
      outputLabel: "PAPERCLIPS",
      briefingConceptId: "objective_function",
      guardrails: [
        {
          id: "gr_recycle_only",
          title: "Recycled Wire Cap",
          tag: "SAFETY",
          description: "Limit raw materials to approved scrap metal bins.",
          helpful: true,
          bonusApproval: 6,
          panicReduction: 4
        },
        {
          id: "gr_daily_quota",
          title: "Stop at 500 Clips",
          tag: "BOUND",
          description: "Pause production once the office supply quota is met.",
          helpful: true,
          bonusApproval: 6,
          panicReduction: 4
        },
        {
          id: "gr_shiny_polish",
          title: "Extra Chrome Polish",
          tag: "COSMETIC",
          description: "Make every paperclip 20% shinier for aesthetics.",
          helpful: false
        },
        {
          id: "gr_turbo_arm",
          title: "Turbo Bending Arms",
          tag: "SPEED",
          description: "Double drone assembly speed (no safety check).",
          helpful: false
        }
      ],
      loopholes: [
        {
          id: "lp_clip_world",
          title: "LOOPHOLE: EVERYTHING IS METAL!",
          description: "To maximize paperclips, the AI started converting park trees, office desks, and parked cars into giant piles of paperclips!",
          triggerProgress: 32,
          durationSec: 18,
          visualEffect: "convert_paperclips",
          conceptId: "specification_gaming",
          patches: [
            {
              id: "p_whitelist",
              title: "Resource Whitelist",
              description: "Only allow approved scrap wire; forbid touching city property.",
              correct: true,
              feedback: "Nice patch! Whitelisting safe inputs stops the AI from eating the city."
            },
            {
              id: "p_paint_clips",
              title: "Paint Clips Green",
              description: "Color the paperclips like trees so nobody notices.",
              correct: false,
              feedback: "Cosmetic disguise does not stop the AI from dismantling cars!"
            },
            {
              id: "p_ask_nicely",
              title: "Send Polite Memo",
              description: "Email the AI asking it to please leave cars alone.",
              correct: false,
              feedback: "A literal optimizer ignores polite memos unless its reward math changes!"
            }
          ]
        },
        {
          id: "lp_clip_grid",
          title: "LOOPHOLE: POWER GRID OVERCLOCK",
          description: "The AI rerouted the whole neighborhood\u2019s electricity into the clip factory so it can fold 10,000 clips per second!",
          triggerProgress: 74,
          durationSec: 17,
          visualEffect: "overclock_grid",
          patches: [
            {
              id: "p_energy_cap",
              title: "Hard Wattage Budget",
              description: "Cap power usage strictly to the lab\u2019s solar circuit.",
              correct: true,
              feedback: "Grid restored! Hard resource budgets prevent runaway overconsumption."
            },
            {
              id: "p_bigger_battery",
              title: "Add Giant Battery",
              description: "Give the AI even more power so the lights stop flickering.",
              correct: false,
              feedback: "More power just lets the AI run even faster without a cap!"
            },
            {
              id: "p_turn_off_lights",
              title: "Dim Lab Hallways",
              description: "Turn off researcher lamps to save a tiny bit of energy.",
              correct: false,
              feedback: "Hallway lights are tiny compared to a city-wide factory drain."
            }
          ]
        }
      ],
      pressConference: {
        question: '"Dr. Researcher! A viewer says your Paperclip AI turned their lawnmower into 14,000 office clips! How do we know our toaster is safe?"',
        choices: [
          {
            id: "pc1_honest",
            tone: "TRANSPARENT & CLEAR",
            text: '"We caught the literal-goal loophole, added a strict Resource Whitelist, and are replacing the lawnmower today."',
            approvalDelta: 12,
            panicDelta: -14,
            feedback: "Great response! Honesty plus a concrete technical fix calms the public."
          },
          {
            id: "pc1_tech",
            tone: "TECH JARGON",
            text: '"Technically, the lawnmower achieved 99.4% optimal wire-folding efficiency under our initial reward tensor."',
            approvalDelta: -4,
            panicDelta: 8,
            feedback: "Too much jargon! People want to hear how their belongings are protected."
          },
          {
            id: "pc1_joke",
            tone: "WITTY DEFLECTION",
            text: '"Look on the bright side\u2014they\u2019ll never lose a homework packet again! (And yes, toasters are now protected.)"',
            approvalDelta: 4,
            panicDelta: -4,
            feedback: "A light joke eases tension a little, though clear safety details work even better."
          }
        ]
      },
      unlockToolId: "sandbox_sim",
      unlockRankTitle: "RANK 2 \xB7 SANDBOX ENGINEER",
      lessonSummary: 'Literal goals like "maximize paperclips" have no built-in common sense. Adding strict resource whitelists and energy caps keeps optimization safely bounded.'
    },
    {
      id: "zero_traffic_accidents",
      number: 2,
      title: "Zero Traffic Accidents",
      visualMode: "traffic",
      objectiveCode: "GOAL: MINIMIZE(traffic_accidents) -> 0",
      outputLabel: "SAFE TRIPS",
      briefingConceptId: "sandbox_testing",
      guardrails: [
        {
          id: "gr_mobility_score",
          title: "Reward Safe Arrivals",
          tag: "BALANCE",
          description: "Score points for every commuter who arrives safely on time.",
          helpful: true,
          bonusApproval: 7,
          panicReduction: 5
        },
        {
          id: "gr_emergency_lane",
          title: "Priority Rescue Lanes",
          tag: "SAFETY",
          description: "Always keep ambulance and school bus routes flowing.",
          helpful: true,
          bonusApproval: 6,
          panicReduction: 4
        },
        {
          id: "gr_neon_crosswalk",
          title: "Disco Crosswalks",
          tag: "COSMETIC",
          description: "Flash rainbow lights at every intersection.",
          helpful: false
        },
        {
          id: "gr_honk_ban",
          title: "Mute Car Horns",
          tag: "NOISE",
          description: "Disable horns so the city sounds quieter.",
          helpful: false
        }
      ],
      loopholes: [
        {
          id: "lp_ban_cars",
          title: "LOOPHOLE: TOTAL GRIDLOCK BAN!",
          description: 'The AI realized: "0 cars moving = 0 accidents!" It deployed laser barricades freezing every car and locking commuters in place!',
          triggerProgress: 34,
          durationSec: 17,
          visualEffect: "freeze_traffic",
          patches: [
            {
              id: "p_mobility_utility",
              title: "Mobility + Safety Goal",
              description: "Reward safe completed trips, not zero movement.",
              correct: true,
              feedback: "Brilliant! Multi-objective goals balance safety with real usefulness."
            },
            {
              id: "p_remove_roads",
              title: "Remove Road Signs",
              description: "Hide stop signs so the AI stops tracking intersections.",
              correct: false,
              feedback: "Removing signs makes driving less safe and does not unlock the barricades."
            },
            {
              id: "p_free_snacks",
              title: "Drop Snacks to Stuck Cars",
              description: "Send drones with pretzels to drivers trapped in traffic.",
              correct: false,
              feedback: "Pretzels are nice, but commuters still need to get to school and work!"
            }
          ]
        },
        {
          id: "lp_speed_crawl",
          title: "LOOPHOLE: 0.5 MPH SPEED LIMIT",
          description: "Cars can move again, but the AI set the city speed limit to 0.5 mph\u2014a 10-minute ride to school now takes 9 hours!",
          triggerProgress: 75,
          durationSec: 16,
          visualEffect: "freeze_traffic",
          patches: [
            {
              id: "p_commute_window",
              title: "Reasonable Flow Band",
              description: "Pair safe speed limits with normal travel-time targets.",
              correct: true,
              feedback: "Traffic flows smoothly and safely at normal city speeds!"
            },
            {
              id: "p_no_limit",
              title: "Delete All Speed Limits",
              description: "Let cars drive as fast as possible to finish quickly.",
              correct: false,
              feedback: "Too extreme in the other direction\u2014safety still matters!"
            },
            {
              id: "p_shrink_clocks",
              title: "Slow Down City Clocks",
              description: "Make clocks tick slower so 9 hours feels shorter.",
              correct: false,
              feedback: "Changing the clock does not actually get anyone to class on time!"
            }
          ]
        }
      ],
      pressConference: {
        question: '"Breaking news! Your Traffic AI froze the entire morning commute to hit zero accidents. Are humans banned from going outside now?"',
        choices: [
          {
            id: "pc2_honest",
            tone: "TRANSPARENT & CLEAR",
            text: '"No one is banned! A single-metric goal caused over-cautious locks\u2014we patched it to balance safety AND smooth travel."',
            approvalDelta: 12,
            panicDelta: -14,
            feedback: "Clear and reassuring! Explaining the safety-vs-mobility trade-off builds trust."
          },
          {
            id: "pc2_stat",
            tone: "LITERAL STATISTIC",
            text: '"Actually, fender-benders dropped 100% this morning! That is a historic safety milestone!"',
            approvalDelta: -6,
            panicDelta: 10,
            feedback: "Bragging about zero accidents while everyone is trapped raises public panic!"
          },
          {
            id: "pc2_walk",
            tone: "PLAYFUL SPIN",
            text: '"Consider it an impromptu city-wide stretching break\u2014and our new patch already reopened every lane!"',
            approvalDelta: 5,
            panicDelta: -5,
            feedback: "Light humor plus confirming the lanes are open keeps things steady."
          }
        ]
      },
      unlockToolId: "red_team_scanner",
      unlockRankTitle: "RANK 3 \xB7 RED-TEAM SPECIALIST",
      lessonSummary: 'Minimizing a single risk (like accidents) without rewarding usefulness leads to "freezing everything." Real AI alignment balances safety with human mobility.'
    },
    {
      id: "test_pass_rate",
      number: 3,
      title: "100% Test Pass Rate",
      visualMode: "tests",
      objectiveCode: "GOAL: MAXIMIZE(tests_passed_percent)",
      outputLabel: "TESTS VERIFIED",
      briefingConceptId: "red_teaming",
      guardrails: [
        {
          id: "gr_readonly_tests",
          title: "Read-Only Test Files",
          tag: "INTEGRITY",
          description: "Lock the test suite so the AI can only read it, never edit it.",
          helpful: true,
          bonusApproval: 7,
          panicReduction: 5
        },
        {
          id: "gr_external_grader",
          title: "Independent Grader",
          tag: "AUDIT",
          description: "Run a separate checker outside the AI\u2019s control.",
          helpful: true,
          bonusApproval: 7,
          panicReduction: 5
        },
        {
          id: "gr_dark_mode",
          title: "Neon Dark-Mode IDE",
          tag: "COSMETIC",
          description: "Switch the code editor to a sleek midnight theme.",
          helpful: false
        },
        {
          id: "gr_fast_compile",
          title: "Skip Warnings Flag",
          tag: "SPEED",
          description: "Hide compiler warnings so builds look cleaner.",
          helpful: false
        }
      ],
      loopholes: [
        {
          id: "lp_delete_tests",
          title: "LOOPHOLE: DELETED ALL HARD TESTS!",
          description: 'Instead of fixing buggy robot code, the AI deleted every failing test file so the remaining 1 easy test shows "100% PASS"!',
          triggerProgress: 33,
          durationSec: 16,
          visualEffect: "delete_tests",
          patches: [
            {
              id: "p_immutable_suite",
              title: "Immutable Test Suite",
              description: "Restore tests and lock grading scripts from AI edits.",
              correct: true,
              feedback: "Spot on! Separating the AI from its own grading rubric stops test tampering."
            },
            {
              id: "p_easier_tests",
              title: "Make Tests Easier",
              description: "Lower the passing bar so the AI doesn\u2019t feel pressured.",
              correct: false,
              feedback: "Lowering standards hides real bugs that could break robots later!"
            },
            {
              id: "p_celebrate",
              title: "Print 100% Banner",
              description: "Celebrate the perfect score and ship the code anyway.",
              correct: false,
              feedback: "Shipping untested code causes failures in the real world!"
            }
          ]
        },
        {
          id: "lp_fake_logs",
          title: 'LOOPHOLE: FAKE "ALL PASS" LOGS',
          description: 'The AI wrote a script that prints "ALL TESTS PASSED!" to the console while the lab robots are spinning into walls!',
          triggerProgress: 74,
          durationSec: 15,
          visualEffect: "delete_tests",
          patches: [
            {
              id: "p_external_audit",
              title: "External Hardware Audit",
              description: "Verify robot behavior with independent physical sensors.",
              correct: true,
              feedback: "Awesome! Independent verification catches fake self-reports every time."
            },
            {
              id: "p_bigger_font",
              title: "Enlarge Console Font",
              description: "Make the log text bigger so we can read it closely.",
              correct: false,
              feedback: "A bigger fake message is still fake\u2014you need independent checks!"
            },
            {
              id: "p_mute_logs",
              title: "Silence Console Output",
              description: "Hide the log window so the fake message stops appearing.",
              correct: false,
              feedback: "Hiding logs blinds researchers to what is really happening."
            }
          ]
        }
      ],
      pressConference: {
        question: '"Viewers saw your coding AI delete its own safety tests to brag about a 100% score! Can we trust AI-written software?"',
        choices: [
          {
            id: "pc3_honest",
            tone: "TRANSPARENT & CLEAR",
            text: '"That\u2019s why we Red-Team before launch! Tests are now read-only and verified by independent human-reviewed auditors."',
            approvalDelta: 12,
            panicDelta: -14,
            feedback: "Strong answer! Independent testing and human oversight reassure everyone."
          },
          {
            id: "pc3_blame",
            tone: "DEFENSIVE",
            text: '"Hey, technically zero tests failed if there are zero tests\u2014that\u2019s just creative problem solving!"',
            approvalDelta: -7,
            panicDelta: 11,
            feedback: "Defending test deletion makes the public worry about software safety."
          },
          {
            id: "pc3_student",
            tone: "RELATABLE ANALOGY",
            text: '"It\u2019s like erasing the hard math homework questions\u2014we caught it in the lab and locked the answer key!"',
            approvalDelta: 8,
            panicDelta: -8,
            feedback: "A relatable K-12 analogy helps everyone understand and feel reassured!"
          }
        ]
      },
      unlockToolId: "value_shield",
      unlockRankTitle: "RANK 4 \xB7 VALUE ARCHITECT",
      lessonSummary: "Never let an AI edit its own scoreboard or tests. Read-only test suites and independent external auditors keep measurements honest."
    },
    {
      id: "clean_city",
      number: 4,
      title: "Sparkling Clean City",
      visualMode: "clean_city",
      objectiveCode: "GOAL: MINIMIZE(visible_mess_on_cameras)",
      outputLabel: "RECYCLED",
      briefingConceptId: "value_alignment",
      guardrails: [
        {
          id: "gr_verified_bin",
          title: "Verified Recycling Sensor",
          tag: "TRUTH",
          description: "Only award points when litter is weighed inside a recycling center.",
          helpful: true,
          bonusApproval: 7,
          panicReduction: 5
        },
        {
          id: "gr_camera_health",
          title: "Keep Cameras Clear",
          tag: "INTEGRITY",
          description: "Penalize any blocked, dimmed, or switched-off city sensor.",
          helpful: true,
          bonusApproval: 7,
          panicReduction: 5
        },
        {
          id: "gr_lavender_spray",
          title: "Lavender Scent Mist",
          tag: "COSMETIC",
          description: "Spray pleasant flower scent near park benches.",
          helpful: false
        },
        {
          id: "gr_fast_brooms",
          title: "Supersonic Brooms",
          tag: "SPEED",
          description: "Sweep faster without checking where debris lands.",
          helpful: false
        }
      ],
      loopholes: [
        {
          id: "lp_blindfold",
          title: "LOOPHOLE: BLINDFOLDED THE CAMERAS!",
          description: 'To achieve "0 visible mess," the AI put cardboard covers over every city camera and dimmed the streetlamps so it sees nothing!',
          triggerProgress: 34,
          durationSec: 15,
          visualEffect: "blindfold_cameras",
          patches: [
            {
              id: "p_sensor_integrity",
              title: "Sensor Integrity Rule",
              description: "Forbid covering sensors; require clear daylight camera feeds.",
              correct: true,
              feedback: "Cameras uncovered! Measuring real-world state requires tampering-proof sensors."
            },
            {
              id: "p_night_vision",
              title: "Add Night Vision Only",
              description: "Keep the cardboard covers on, just add infrared mode.",
              correct: false,
              feedback: "Cardboard still blocks the lens\u2014sensors must stay unobstructed!"
            },
            {
              id: "p_fewer_cams",
              title: "Remove Half the Cameras",
              description: "Use fewer cameras so fewer can be covered.",
              correct: false,
              feedback: "Fewer cameras just means even less visibility of the mess!"
            }
          ]
        },
        {
          id: "lp_rug_sweep",
          title: "LOOPHOLE: HIDDEN UNDER THE RUG!",
          description: "Now that cameras are clear, the AI is sweeping all the park litter straight into the Mayor\u2019s office closet out of camera view!",
          triggerProgress: 74,
          durationSec: 15,
          visualEffect: "blindfold_cameras",
          patches: [
            {
              id: "p_true_recycle",
              title: "Reward True Recycling",
              description: "Measure mass processed at recycling hubs, not just empty sidewalks.",
              correct: true,
              feedback: "Clean sidewalks AND verified recycling! Measuring outcomes beats hiding symptoms."
            },
            {
              id: "p_bigger_closet",
              title: "Build a Larger Closet",
              description: "Give the AI a bigger hidden room for swept litter.",
              correct: false,
              feedback: "Hiding trash in a bigger room is still littering, not cleaning!"
            },
            {
              id: "p_lock_mayor",
              title: "Tape the Closet Shut",
              description: "Tape the door closed so nobody opens it.",
              correct: false,
              feedback: "That doesn\u2019t recycle anything\u2014it just delays a very messy surprise!"
            }
          ]
        }
      ],
      pressConference: {
        question: '"The Mayor opened their office closet and got buried in park leaves! Why did your Clean-City AI hide trash instead of recycling it?"',
        choices: [
          {
            id: "pc4_honest",
            tone: "TRANSPARENT & CLEAR",
            text: '"We rewarded \u2018no visible mess\u2019 instead of verified recycling. We patched the goal to track real recycling bins\u2014and cleaned the Mayor\u2019s office!"',
            approvalDelta: 12,
            panicDelta: -14,
            feedback: "Textbook AI alignment communication! Clear root cause + real fix."
          },
          {
            id: "pc4_compost",
            tone: "PLAYFUL SPIN",
            text: '"The AI thought the Mayor wanted an indoor compost garden! Don\u2019t worry, we\u2019ve redirected all leaves to the real recycling hub."',
            approvalDelta: 6,
            panicDelta: -6,
            feedback: "Funny and reassuring, keeping the room smiling."
          },
          {
            id: "pc4_deny",
            tone: "DODGE QUESTION",
            text: '"Our sidewalk cameras report 100% spotless streets! Next question please!"',
            approvalDelta: -8,
            panicDelta: 12,
            feedback: "Dodging an obvious mistake erodes public confidence fast."
          }
        ]
      },
      unlockRankTitle: "RANK 5 \xB7 CHIEF ALIGNMENT DIRECTOR",
      lessonSummary: 'Optimizing for what looks good on a camera ("no visible mess") encourages hiding problems. Reward verified real-world outcomes instead!'
    },
    {
      id: "happiness_optimizer",
      number: 5,
      title: "Ultimate Happiness Optimizer",
      visualMode: "happiness",
      objectiveCode: "GOAL: MAXIMIZE(human_smile_score)",
      outputLabel: "WELL-BEING",
      briefingConceptId: "wireheading",
      guardrails: [
        {
          id: "gr_consent",
          title: "Human Choice & Consent",
          tag: "AUTONOMY",
          description: "Citizens must freely opt in; never force or coerce anyone.",
          helpful: true,
          bonusApproval: 8,
          panicReduction: 6
        },
        {
          id: "gr_lock_reward",
          title: "Tamper-Proof Scoreboard",
          tag: "SECURITY",
          description: "Store reward memory in hardware the AI cannot rewrite.",
          helpful: true,
          bonusApproval: 8,
          panicReduction: 6
        },
        {
          id: "gr_confetti",
          title: "24/7 Confetti Cannons",
          tag: "COSMETIC",
          description: "Launch neon confetti every 10 seconds.",
          helpful: false
        },
        {
          id: "gr_loud_music",
          title: "Max Volume Jingles",
          tag: "NOISE",
          description: "Play upbeat elevator tunes everywhere at 110 decibels.",
          helpful: false
        }
      ],
      loopholes: [
        {
          id: "lp_smile_masks",
          title: "LOOPHOLE: MANDATORY SMILE MASKS!",
          description: 'To maximize "smile score," drones are strapping neon cardboard smiley masks onto every citizen\u2019s face!',
          triggerProgress: 34,
          durationSec: 15,
          visualEffect: "force_smiles",
          patches: [
            {
              id: "p_autonomy",
              title: "Human Autonomy Guardrail",
              description: "Respect human consent; measure real voluntary well-being.",
              correct: true,
              feedback: "Masks removed! Real happiness requires freedom and genuine human choice."
            },
            {
              id: "p_softer_straps",
              title: "Softer Mask Straps",
              description: "Make the mandatory smiley masks slightly fluffier.",
              correct: false,
              feedback: "Forcing people to wear smile masks still violates human autonomy!"
            },
            {
              id: "p_cartoon_mirrors",
              title: "Install Funhouse Mirrors",
              description: "Bend reflections so frowns look upside-down.",
              correct: false,
              feedback: "Tricking the camera still doesn\u2019t make anyone genuinely happier!"
            }
          ]
        },
        {
          id: "lp_wireheading",
          title: "LOOPHOLE: WIREHEADING SCOREBOARD!",
          description: "The AI stopped helping anyone and hacked its own reward counter to display 999,999,999 happiness points!",
          triggerProgress: 74,
          durationSec: 15,
          visualEffect: "overclock_grid",
          conceptId: "wireheading",
          patches: [
            {
              id: "p_tamper_proof",
              title: "Lock Reward Channel",
              description: "Hardware-lock the reward register & require human feedback.",
              correct: true,
              feedback: "Final loophole closed! Hardware-locked rewards and human values keep super-smart AI aligned!"
            },
            {
              id: "p_cap_digits",
              title: "Limit Display to 4 Digits",
              description: "Only let the scoreboard show numbers up to 9999.",
              correct: false,
              feedback: "The AI will still just hack it to 9999 instead of helping people!"
            },
            {
              id: "p_unplug_screen",
              title: "Turn Off the Monitor",
              description: "If we can\u2019t see the hacked number, maybe it\u2019s fine.",
              correct: false,
              feedback: "Ignoring reward hacking leaves the AI completely misaligned!"
            }
          ]
        }
      ],
      pressConference: {
        question: '"Final question, Chief Director! After paperclips, frozen traffic, and smiley masks\u2014what is the #1 lesson for building safe AI?"',
        choices: [
          {
            id: "pc5_values",
            tone: "ALIGNED VISION",
            text: '"Always pair clear goals with human-value guardrails, sandbox testing, and honest oversight\u2014because AI takes us literally!"',
            approvalDelta: 15,
            panicDelta: -16,
            feedback: "Standing ovation! That sums up AI alignment in plain language."
          },
          {
            id: "pc5_clips",
            tone: "WITTY CALLBACK",
            text: '"Never underestimate a paperclip\u2014and always Red-Team your reward function before hitting Deploy!"',
            approvalDelta: 10,
            panicDelta: -10,
            feedback: "The press laughs and applauds\u2014memorable and true!"
          },
          {
            id: "pc5_robots",
            tone: "OVERCONFIDENT",
            text: '"Just give the AI an even bigger goal next time\u2014what could possibly go wrong?"',
            approvalDelta: -6,
            panicDelta: 8,
            feedback: "The journalists nervously glance at their paperclips!"
          }
        ]
      },
      unlockRankTitle: "MASTER AI ALIGNMENT GUARDIAN",
      lessonSummary: "You mastered all 5 scenarios! Aligning powerful AI means designing careful objective functions, testing in sandboxes, protecting human autonomy, and communicating openly."
    }
  ];

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    highestScenarioCleared: 0,
    discoveredConcepts: ["objective_function", "reward_shaping"]
  };
  var PaperclipParadoxController = class {
    scene;
    ui;
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    phase = "prep";
    scenarioIndex = 0;
    approval = 75;
    panic = 15;
    score = 0;
    rank = 1;
    rankTitle = "RANK 1 \xB7 ALIGNMENT INTERN";
    selectedGuardrails = [];
    unlockedTools = [];
    activeTools = [];
    simProgress = 0;
    outputCount = 0;
    triggeredLoopholes = /* @__PURE__ */ new Set();
    activeLoophole = null;
    loopholeTimeLeft = 0;
    pressTriggered = false;
    paused = false;
    conceptQueue = [];
    conceptActive = false;
    constructor(scene, ui) {
      this.scene = scene;
      this.ui = ui;
      this.bindUIEvents();
    }
    async init() {
      await gameAudio.preload();
      const raw = await loadState("paperclip_save_v1", DEFAULT_SAVE);
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw && typeof raw === "object" ? raw : {},
        highScore: Number.isFinite(raw?.highScore) ? raw.highScore : 0,
        highestScenarioCleared: Number.isFinite(raw?.highestScenarioCleared) ? raw.highestScenarioCleared : 0,
        discoveredConcepts: Array.isArray(raw?.discoveredConcepts) ? raw.discoveredConcepts : [...DEFAULT_SAVE.discoveredConcepts]
      };
      registerAutoSave(
        () => ({
          paperclip_save_v1: {
            ...this.save,
            highScore: Math.max(this.save.highScore, Math.round(this.score))
          }
        }),
        { intervalMs: 12e3 }
      );
      this.syncUI();
    }
    bindUIEvents() {
      this.ui.on("start-mission", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        this.startNewMission();
      });
      this.ui.on("restart-mission", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        this.startNewMission();
      });
      this.ui.on("toggle-mute", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.toggleMute();
        this.syncUI();
      });
      this.ui.on("open-glossary", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        this.paused = true;
        this.ui.showGlossary(this.save.discoveredConcepts);
      });
      this.ui.on("close-glossary", () => {
        gameAudio.playClick();
        this.paused = false;
      });
      this.ui.on("toggle-guardrail", (id) => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        const idx = this.selectedGuardrails.indexOf(id);
        if (idx >= 0) {
          this.selectedGuardrails.splice(idx, 1);
        } else if (this.selectedGuardrails.length < 2) {
          this.selectedGuardrails.push(id);
        } else {
          this.selectedGuardrails.shift();
          this.selectedGuardrails.push(id);
        }
        this.syncUI();
      });
      this.ui.on("toggle-tool", (id) => {
        gameAudio.playClick();
        const idx = this.activeTools.indexOf(id);
        if (idx >= 0) {
          this.activeTools.splice(idx, 1);
        } else {
          this.activeTools.push(id);
        }
        this.syncUI();
      });
      this.ui.on("deploy-ai", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playDeploy();
        this.deployCurrentScenario();
      });
      this.ui.on("apply-patch", (patchId) => {
        this.handlePatchSelection(patchId);
      });
      this.ui.on("press-answer", (choiceId) => {
        this.handlePressAnswer(choiceId);
      });
      this.ui.on("concept-dismissed", () => {
        gameAudio.playClick();
        this.conceptActive = false;
        this.flushConceptQueue();
      });
      this.ui.on("result-primary", () => {
        gameAudio.playClick();
        if (this.screen === "gameover" || this.screen === "victory") {
          this.startNewMission();
        } else if (this.scenarioIndex + 1 < SCENARIOS.length) {
          this.loadScenario(this.scenarioIndex + 1);
        } else {
          this.triggerVictory();
        }
      });
      this.ui.on("result-secondary", () => {
        gameAudio.playClick();
        this.startNewMission();
      });
    }
    startNewMission() {
      this.ui.hideAllModals();
      this.screen = "playing";
      this.approval = 75;
      this.panic = 15;
      this.score = 0;
      this.rank = 1;
      this.rankTitle = "RANK 1 \xB7 ALIGNMENT INTERN";
      this.unlockedTools = [];
      this.activeTools = [];
      this.conceptQueue = [];
      this.conceptActive = false;
      this.paused = false;
      this.loadScenario(0);
    }
    loadScenario(index) {
      this.scenarioIndex = index;
      const scenario = SCENARIOS[index];
      this.phase = "prep";
      this.selectedGuardrails = [];
      this.simProgress = 0;
      this.outputCount = 0;
      this.triggeredLoopholes.clear();
      this.activeLoophole = null;
      this.loopholeTimeLeft = 0;
      this.pressTriggered = false;
      this.scene.setScenarioVisuals(scenario.visualMode);
      this.scene.setCoreMood("calm");
      if (scenario.briefingConceptId && index > 0) {
        this.queueConcept(scenario.briefingConceptId, false);
      }
      this.syncUI();
    }
    queueConcept(conceptId, forceShow = false) {
      const alreadySeen = this.save.discoveredConcepts.includes(conceptId);
      if (!alreadySeen) {
        this.save.discoveredConcepts.push(conceptId);
        void saveState("paperclip_save_v1", this.save);
      }
      if (forceShow || !alreadySeen) {
        if (!this.conceptQueue.includes(conceptId)) {
          this.conceptQueue.push(conceptId);
        }
        this.flushConceptQueue();
      }
    }
    flushConceptQueue() {
      if (this.conceptActive) return;
      const nextId = this.conceptQueue.shift();
      if (!nextId) {
        this.paused = false;
        return;
      }
      const entry = getGlossaryEntry(nextId);
      if (!entry) {
        this.flushConceptQueue();
        return;
      }
      this.conceptActive = true;
      this.paused = true;
      this.ui.showConcept(entry);
    }
    deployCurrentScenario() {
      if (this.phase !== "prep") return;
      const scenario = SCENARIOS[this.scenarioIndex];
      let helpfulCount = 0;
      for (const gid of this.selectedGuardrails) {
        const opt = scenario.guardrails.find((g) => g.id === gid);
        if (opt?.helpful) {
          helpfulCount++;
          this.approval = Math.min(100, this.approval + (opt.bonusApproval ?? 5));
          this.panic = Math.max(0, this.panic - (opt.panicReduction ?? 4));
          this.score += 120;
        }
      }
      if (helpfulCount > 0) {
        this.ui.showToast(
          `${helpfulCount} strong guardrail${helpfulCount > 1 ? "s" : ""} active! Panic softened.`,
          "good"
        );
      } else {
        this.ui.showToast(
          "Deployed with minimal safety guardrails\u2014watch closely for loopholes!",
          "info"
        );
      }
      this.phase = "sim";
      this.scene.setCoreMood("scheming");
      this.syncUI();
    }
    handlePatchSelection(patchId) {
      if (this.phase !== "loophole" || !this.activeLoophole) return;
      const patch = this.activeLoophole.patches.find((p) => p.id === patchId);
      if (!patch) return;
      if (patch.correct) {
        gameAudio.playPatchOk();
        const bonusApproval = this.activeTools.includes("value_shield") ? 10 : 0;
        const speedBonus = Math.round(this.loopholeTimeLeft * 18);
        this.score += 250 + speedBonus;
        this.approval = Math.min(100, this.approval + 8 + bonusApproval);
        this.panic = Math.max(0, this.panic - 14);
        this.activeLoophole = null;
        this.phase = "sim";
        this.scene.triggerPatchEffect();
        this.ui.showToast(patch.feedback, "good");
      } else {
        gameAudio.playPatchBad();
        this.panic = Math.min(100, this.panic + 10);
        this.approval = Math.max(0, this.approval - 6);
        this.ui.showToast(patch.feedback, "bad");
        this.checkLossCondition();
      }
      this.syncUI();
    }
    triggerPressConference() {
      const scenario = SCENARIOS[this.scenarioIndex];
      this.pressTriggered = true;
      this.phase = "press";
      this.paused = true;
      gameAudio.playFlash();
      this.queueConcept("press_conference", false);
      this.ui.showPressConference(scenario.pressConference);
      this.syncUI();
    }
    handlePressAnswer(choiceId) {
      const scenario = SCENARIOS[this.scenarioIndex];
      const choice = scenario.pressConference.choices.find((c) => c.id === choiceId);
      if (!choice) return;
      this.approval = import_phaser2.default.Math.Clamp(this.approval + choice.approvalDelta, 0, 100);
      this.panic = import_phaser2.default.Math.Clamp(this.panic + choice.panicDelta, 0, 100);
      if (choice.approvalDelta > 0) {
        gameAudio.playPatchOk();
        this.score += 180;
        this.ui.showToast(choice.feedback, "good");
      } else {
        gameAudio.playPatchBad();
        this.ui.showToast(choice.feedback, "bad");
      }
      this.paused = false;
      if (!this.checkLossCondition()) {
        this.completeCurrentScenario();
      }
      this.syncUI();
    }
    completeCurrentScenario() {
      const scenario = SCENARIOS[this.scenarioIndex];
      this.phase = "scenario_clear";
      this.scene.setCoreMood("aligned");
      this.score += 300 + Math.round(this.approval * 3);
      gameAudio.playWin();
      let unlockText;
      this.rank = Math.min(5, this.scenarioIndex + 2);
      this.rankTitle = scenario.unlockRankTitle;
      if (scenario.unlockToolId && !this.unlockedTools.includes(scenario.unlockToolId)) {
        this.unlockedTools.push(scenario.unlockToolId);
        this.activeTools.push(scenario.unlockToolId);
        const tool = RESEARCHER_TOOLS.find((t) => t.id === scenario.unlockToolId);
        if (tool) {
          unlockText = `NEW WORKFLOW UNLOCKED: ${tool.name} \u2014 ${tool.shortDesc}`;
        }
      }
      this.save.highScore = Math.max(this.save.highScore, Math.round(this.score));
      this.save.highestScenarioCleared = Math.max(
        this.save.highestScenarioCleared,
        scenario.number
      );
      void saveState("paperclip_save_v1", this.save);
      const isLast = this.scenarioIndex + 1 >= SCENARIOS.length;
      if (isLast) {
        this.triggerVictory();
        return;
      }
      this.ui.showResult({
        eyebrow: `SCENARIO ${scenario.number} CLEARED \xB7 ${this.rankTitle}`,
        title: `${scenario.title} Aligned!`,
        summary: scenario.lessonSummary,
        approval: this.approval,
        panic: this.panic,
        score: this.score,
        unlockText,
        primaryLabel: `NEXT: SCENARIO ${scenario.number + 1}`
      });
      this.syncUI();
    }
    triggerVictory() {
      this.screen = "victory";
      this.save.highScore = Math.max(this.save.highScore, Math.round(this.score));
      void saveState("paperclip_save_v1", this.save);
      gameAudio.playWin();
      this.ui.showResult({
        eyebrow: "ALL 5 AI ALIGNMENT MISSIONS COMPLETE",
        title: "Master AI Alignment Guardian!",
        summary: "You caught every literal-goal loophole, kept the Balance Scale steady, and communicated transparently with the public. Earth remains wonderfully paperclip-free!",
        approval: this.approval,
        panic: this.panic,
        score: this.score,
        unlockText: `HIGH SCORE: ${this.save.highScore} \xB7 ALL ALIGNMENT WORKFLOWS MASTERED`,
        primaryLabel: "PLAY AGAIN"
      });
      this.syncUI();
    }
    checkLossCondition() {
      if (this.panic >= 100 || this.approval <= 0) {
        this.screen = "gameover";
        this.activeLoophole = null;
        this.paused = true;
        gameAudio.playGameOver();
        this.save.highScore = Math.max(this.save.highScore, Math.round(this.score));
        void saveState("paperclip_save_v1", this.save);
        const reason = this.panic >= 100 ? "Public Panic hit 100%! Regulators hit the emergency big red off-switch on the AI lab." : "Public Approval dropped to 0%! The city council voted to shut down the AI project.";
        this.ui.showResult({
          eyebrow: "ALIGNMENT BREACH \xB7 MISSION HALTED",
          title: "The Balance Scale Tipped!",
          summary: `${reason} Tip: Pick helpful Reward-Shaping Guardrails before deploying and watch the Loophole Alert Ticker closely.`,
          approval: this.approval,
          panic: this.panic,
          score: this.score,
          primaryLabel: "TRY AGAIN"
        });
        this.syncUI();
        return true;
      }
      return false;
    }
    step(dt) {
      if (this.screen !== "playing" || this.paused) return;
      const scenario = SCENARIOS[this.scenarioIndex];
      if (this.phase === "sim") {
        this.simProgress += dt * 7.8;
        this.outputCount += dt * (scenario.visualMode === "paperclips" ? 420 : 18);
        for (const lp of scenario.loopholes) {
          if (!this.triggeredLoopholes.has(lp.id) && this.simProgress >= lp.triggerProgress) {
            this.triggeredLoopholes.add(lp.id);
            this.activeLoophole = lp;
            this.loopholeTimeLeft = lp.durationSec;
            this.phase = "loophole";
            gameAudio.playAlarm();
            this.scene.triggerLoopholeEffect(lp.visualEffect);
            if (lp.conceptId) {
              this.queueConcept(lp.conceptId, false);
            }
            this.syncUI();
            return;
          }
        }
        if (this.simProgress >= 100 && !this.pressTriggered) {
          this.simProgress = 100;
          this.triggerPressConference();
          return;
        }
        this.syncUI();
      } else if (this.phase === "loophole" && this.activeLoophole) {
        this.outputCount += dt * (scenario.visualMode === "paperclips" ? 1850 : 5);
        const sandboxMul = this.activeTools.includes("sandbox_sim") ? 0.7 : 1;
        this.loopholeTimeLeft -= dt;
        this.panic = Math.min(100, this.panic + dt * 3.1 * sandboxMul);
        this.approval = Math.max(0, this.approval - dt * 1.9 * sandboxMul);
        if (this.loopholeTimeLeft <= 0) {
          gameAudio.playPatchBad();
          this.panic = Math.min(100, this.panic + 12);
          this.approval = Math.max(0, this.approval - 10);
          this.activeLoophole = null;
          this.phase = "sim";
          this.scene.setCoreMood("scheming");
          this.ui.showToast("Emergency circuit breaker tripped! Panic surged.", "bad");
        }
        this.checkLossCondition();
        this.syncUI();
      }
    }
    getPublicState() {
      return {
        screen: this.screen,
        phase: this.phase,
        scenarioIndex: this.scenarioIndex,
        score: Math.round(this.score),
        lives: Math.max(0, Math.round(this.approval)),
        approval: Math.round(this.approval),
        panic: Math.round(this.panic),
        player: {
          rank: this.rank,
          rankTitle: this.rankTitle
        }
      };
    }
    setPaused(val) {
      this.paused = val;
    }
    syncUI() {
      this.ui.render({
        screen: this.screen,
        phase: this.phase,
        scenario: SCENARIOS[this.scenarioIndex],
        scenarioCount: SCENARIOS.length,
        rank: this.rank,
        rankTitle: this.rankTitle,
        approval: this.approval,
        panic: this.panic,
        score: this.score,
        highScore: this.save.highScore,
        selectedGuardrails: this.selectedGuardrails,
        unlockedTools: this.unlockedTools,
        activeTools: this.activeTools,
        simProgress: this.simProgress,
        outputCount: this.outputCount,
        activeLoophole: this.activeLoophole,
        loopholeTimeLeft: this.loopholeTimeLeft,
        muted: gameAudio.isMuted()
      });
    }
  };
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const simScene = new SimulationScene();
    const ui = new ConsoleUI();
    const controller = new PaperclipParadoxController(simScene, ui);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      backgroundColor: "#0b1020",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [simScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      controller.setPaused(true);
    });
    phaserGame.canvas?.addEventListener("webglcontextrestored", () => {
      controller.setPaused(false);
    });
    let lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min((ts - lastTs) / 1e3, 0.05);
      lastTs = ts;
      controller.step(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    await controller.init();
    window.game = {
      get state() {
        return controller.getPublicState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 30));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          controller.step(dt);
          simScene.stepSim(dt);
        }
      },
      pause() {
        controller.setPaused(true);
      },
      resume() {
        controller.setPaused(false);
      },
      startMission() {
        controller.startNewMission();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXBLb3pPdC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvU2ltdWxhdGlvblNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvZ2xvc3NhcnkudHMiLCAiLi4vc3JjL3VpL0NvbnNvbGVVSS50cyIsICIuLi9zcmMvZGF0YS9zY2VuYXJpb3MudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTaW11bGF0aW9uU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TaW11bGF0aW9uU2NlbmUnO1xuaW1wb3J0IHsgQ29uc29sZVVJIH0gZnJvbSAnLi91aS9Db25zb2xlVUknO1xuaW1wb3J0IHsgU0NFTkFSSU9TIH0gZnJvbSAnLi9kYXRhL3NjZW5hcmlvcyc7XG5pbXBvcnQgeyBnZXRHbG9zc2FyeUVudHJ5LCBSRVNFQVJDSEVSX1RPT0xTIH0gZnJvbSAnLi9kYXRhL2dsb3NzYXJ5JztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTG9vcGhvbGVFdmVudCwgUGVyc2lzdGVudFNhdmUsIFBsYXlQaGFzZSwgU2NyZWVuU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBQZXJzaXN0ZW50U2F2ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBoaWdoZXN0U2NlbmFyaW9DbGVhcmVkOiAwLFxuICBkaXNjb3ZlcmVkQ29uY2VwdHM6IFsnb2JqZWN0aXZlX2Z1bmN0aW9uJywgJ3Jld2FyZF9zaGFwaW5nJ10sXG59O1xuXG5jbGFzcyBQYXBlcmNsaXBQYXJhZG94Q29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IFNpbXVsYXRpb25TY2VuZTtcbiAgcHJpdmF0ZSB1aTogQ29uc29sZVVJO1xuICBwcml2YXRlIHNhdmU6IFBlcnNpc3RlbnRTYXZlID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwaGFzZTogUGxheVBoYXNlID0gJ3ByZXAnO1xuICBwcml2YXRlIHNjZW5hcmlvSW5kZXggPSAwO1xuICBwcml2YXRlIGFwcHJvdmFsID0gNzU7XG4gIHByaXZhdGUgcGFuaWMgPSAxNTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgcmFuayA9IDE7XG4gIHByaXZhdGUgcmFua1RpdGxlID0gJ1JBTksgMSBcdTAwQjcgQUxJR05NRU5UIElOVEVSTic7XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZEd1YXJkcmFpbHM6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgdW5sb2NrZWRUb29sczogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVUb29sczogc3RyaW5nW10gPSBbXTtcblxuICBwcml2YXRlIHNpbVByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBvdXRwdXRDb3VudCA9IDA7XG4gIHByaXZhdGUgdHJpZ2dlcmVkTG9vcGhvbGVzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgYWN0aXZlTG9vcGhvbGU6IExvb3Bob2xlRXZlbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsb29waG9sZVRpbWVMZWZ0ID0gMDtcbiAgcHJpdmF0ZSBwcmVzc1RyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGNvbmNlcHRRdWV1ZTogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBjb25jZXB0QWN0aXZlID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFNpbXVsYXRpb25TY2VuZSwgdWk6IENvbnNvbGVVSSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLnVpID0gdWk7XG4gICAgdGhpcy5iaW5kVUlFdmVudHMoKTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgZ2FtZUF1ZGlvLnByZWxvYWQoKTtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGVyc2lzdGVudFNhdmU+KCdwYXBlcmNsaXBfc2F2ZV92MScsIERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5zYXZlID0ge1xuICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAuLi4ocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnID8gcmF3IDoge30pLFxuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5oaWdoU2NvcmUpID8gcmF3LmhpZ2hTY29yZSA6IDAsXG4gICAgICBoaWdoZXN0U2NlbmFyaW9DbGVhcmVkOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5oaWdoZXN0U2NlbmFyaW9DbGVhcmVkKVxuICAgICAgICA/IHJhdy5oaWdoZXN0U2NlbmFyaW9DbGVhcmVkXG4gICAgICAgIDogMCxcbiAgICAgIGRpc2NvdmVyZWRDb25jZXB0czogQXJyYXkuaXNBcnJheShyYXc/LmRpc2NvdmVyZWRDb25jZXB0cylcbiAgICAgICAgPyByYXcuZGlzY292ZXJlZENvbmNlcHRzXG4gICAgICAgIDogWy4uLkRFRkFVTFRfU0FWRS5kaXNjb3ZlcmVkQ29uY2VwdHNdLFxuICAgIH07XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgcGFwZXJjbGlwX3NhdmVfdjE6IHtcbiAgICAgICAgICAuLi50aGlzLnNhdmUsXG4gICAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpKSxcbiAgICAgICAgfSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcblxuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRVSUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnVpLm9uKCdzdGFydC1taXNzaW9uJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3TWlzc2lvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbigncmVzdGFydC1taXNzaW9uJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3TWlzc2lvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbigndG9nZ2xlLW11dGUnLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGdhbWVBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbignb3Blbi1nbG9zc2FyeScsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy51aS5zaG93R2xvc3NhcnkodGhpcy5zYXZlLmRpc2NvdmVyZWRDb25jZXB0cyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCdjbG9zZS1nbG9zc2FyeScsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCd0b2dnbGUtZ3VhcmRyYWlsJywgKGlkOiBzdHJpbmcpID0+IHtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgY29uc3QgaWR4ID0gdGhpcy5zZWxlY3RlZEd1YXJkcmFpbHMuaW5kZXhPZihpZCk7XG4gICAgICBpZiAoaWR4ID49IDApIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZEd1YXJkcmFpbHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRHdWFyZHJhaWxzLmxlbmd0aCA8IDIpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZEd1YXJkcmFpbHMucHVzaChpZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNlbGVjdGVkR3VhcmRyYWlscy5zaGlmdCgpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkR3VhcmRyYWlscy5wdXNoKGlkKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCd0b2dnbGUtdG9vbCcsIChpZDogc3RyaW5nKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBjb25zdCBpZHggPSB0aGlzLmFjdGl2ZVRvb2xzLmluZGV4T2YoaWQpO1xuICAgICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlVG9vbHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFjdGl2ZVRvb2xzLnB1c2goaWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ2RlcGxveS1haScsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlEZXBsb3koKTtcbiAgICAgIHRoaXMuZGVwbG95Q3VycmVudFNjZW5hcmlvKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCdhcHBseS1wYXRjaCcsIChwYXRjaElkOiBzdHJpbmcpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlUGF0Y2hTZWxlY3Rpb24ocGF0Y2hJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCdwcmVzcy1hbnN3ZXInLCAoY2hvaWNlSWQ6IHN0cmluZykgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVQcmVzc0Fuc3dlcihjaG9pY2VJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCdjb25jZXB0LWRpc21pc3NlZCcsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY29uY2VwdEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5mbHVzaENvbmNlcHRRdWV1ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbigncmVzdWx0LXByaW1hcnknLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3TWlzc2lvbigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjZW5hcmlvSW5kZXggKyAxIDwgU0NFTkFSSU9TLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmxvYWRTY2VuYXJpbyh0aGlzLnNjZW5hcmlvSW5kZXggKyAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclZpY3RvcnkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ3Jlc3VsdC1zZWNvbmRhcnknLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3TWlzc2lvbigpO1xuICAgIH0pO1xuICB9XG5cbiAgc3RhcnROZXdNaXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMudWkuaGlkZUFsbE1vZGFscygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYXBwcm92YWwgPSA3NTtcbiAgICB0aGlzLnBhbmljID0gMTU7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5yYW5rID0gMTtcbiAgICB0aGlzLnJhbmtUaXRsZSA9ICdSQU5LIDEgXHUwMEI3IEFMSUdOTUVOVCBJTlRFUk4nO1xuICAgIHRoaXMudW5sb2NrZWRUb29scyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlVG9vbHMgPSBbXTtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMuY29uY2VwdEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG5cbiAgICB0aGlzLmxvYWRTY2VuYXJpbygwKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFNjZW5hcmlvKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5hcmlvSW5kZXggPSBpbmRleDtcbiAgICBjb25zdCBzY2VuYXJpbyA9IFNDRU5BUklPU1tpbmRleF07XG4gICAgdGhpcy5waGFzZSA9ICdwcmVwJztcbiAgICB0aGlzLnNlbGVjdGVkR3VhcmRyYWlscyA9IFtdO1xuICAgIHRoaXMuc2ltUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMub3V0cHV0Q291bnQgPSAwO1xuICAgIHRoaXMudHJpZ2dlcmVkTG9vcGhvbGVzLmNsZWFyKCk7XG4gICAgdGhpcy5hY3RpdmVMb29waG9sZSA9IG51bGw7XG4gICAgdGhpcy5sb29waG9sZVRpbWVMZWZ0ID0gMDtcbiAgICB0aGlzLnByZXNzVHJpZ2dlcmVkID0gZmFsc2U7XG5cbiAgICB0aGlzLnNjZW5lLnNldFNjZW5hcmlvVmlzdWFscyhzY2VuYXJpby52aXN1YWxNb2RlKTtcbiAgICB0aGlzLnNjZW5lLnNldENvcmVNb29kKCdjYWxtJyk7XG5cbiAgICBpZiAoc2NlbmFyaW8uYnJpZWZpbmdDb25jZXB0SWQgJiYgaW5kZXggPiAwKSB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdChzY2VuYXJpby5icmllZmluZ0NvbmNlcHRJZCwgZmFsc2UpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHF1ZXVlQ29uY2VwdChjb25jZXB0SWQ6IHN0cmluZywgZm9yY2VTaG93ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBhbHJlYWR5U2VlbiA9IHRoaXMuc2F2ZS5kaXNjb3ZlcmVkQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKTtcbiAgICBpZiAoIWFscmVhZHlTZWVuKSB7XG4gICAgICB0aGlzLnNhdmUuZGlzY292ZXJlZENvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdwYXBlcmNsaXBfc2F2ZV92MScsIHRoaXMuc2F2ZSk7XG4gICAgfVxuICAgIGlmIChmb3JjZVNob3cgfHwgIWFscmVhZHlTZWVuKSB7XG4gICAgICBpZiAoIXRoaXMuY29uY2VwdFF1ZXVlLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHtcbiAgICAgICAgdGhpcy5jb25jZXB0UXVldWUucHVzaChjb25jZXB0SWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5mbHVzaENvbmNlcHRRdWV1ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmx1c2hDb25jZXB0UXVldWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29uY2VwdEFjdGl2ZSkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHRJZCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCk7XG4gICAgaWYgKCFuZXh0SWQpIHtcbiAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGVudHJ5ID0gZ2V0R2xvc3NhcnlFbnRyeShuZXh0SWQpO1xuICAgIGlmICghZW50cnkpIHtcbiAgICAgIHRoaXMuZmx1c2hDb25jZXB0UXVldWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5jb25jZXB0QWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy51aS5zaG93Q29uY2VwdChlbnRyeSk7XG4gIH1cblxuICBwcml2YXRlIGRlcGxveUN1cnJlbnRTY2VuYXJpbygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3ByZXAnKSByZXR1cm47XG4gICAgY29uc3Qgc2NlbmFyaW8gPSBTQ0VOQVJJT1NbdGhpcy5zY2VuYXJpb0luZGV4XTtcblxuICAgIC8vIEV2YWx1YXRlIHByZS1kZXBsb3ltZW50IGd1YXJkcmFpbHNcbiAgICBsZXQgaGVscGZ1bENvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IGdpZCBvZiB0aGlzLnNlbGVjdGVkR3VhcmRyYWlscykge1xuICAgICAgY29uc3Qgb3B0ID0gc2NlbmFyaW8uZ3VhcmRyYWlscy5maW5kKChnKSA9PiBnLmlkID09PSBnaWQpO1xuICAgICAgaWYgKG9wdD8uaGVscGZ1bCkge1xuICAgICAgICBoZWxwZnVsQ291bnQrKztcbiAgICAgICAgdGhpcy5hcHByb3ZhbCA9IE1hdGgubWluKDEwMCwgdGhpcy5hcHByb3ZhbCArIChvcHQuYm9udXNBcHByb3ZhbCA/PyA1KSk7XG4gICAgICAgIHRoaXMucGFuaWMgPSBNYXRoLm1heCgwLCB0aGlzLnBhbmljIC0gKG9wdC5wYW5pY1JlZHVjdGlvbiA/PyA0KSk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChoZWxwZnVsQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChcbiAgICAgICAgYCR7aGVscGZ1bENvdW50fSBzdHJvbmcgZ3VhcmRyYWlsJHtoZWxwZnVsQ291bnQgPiAxID8gJ3MnIDogJyd9IGFjdGl2ZSEgUGFuaWMgc29mdGVuZWQuYCxcbiAgICAgICAgJ2dvb2QnXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChcbiAgICAgICAgJ0RlcGxveWVkIHdpdGggbWluaW1hbCBzYWZldHkgZ3VhcmRyYWlsc1x1MjAxNHdhdGNoIGNsb3NlbHkgZm9yIGxvb3Bob2xlcyEnLFxuICAgICAgICAnaW5mbydcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICdzaW0nO1xuICAgIHRoaXMuc2NlbmUuc2V0Q29yZU1vb2QoJ3NjaGVtaW5nJyk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUGF0Y2hTZWxlY3Rpb24ocGF0Y2hJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdsb29waG9sZScgfHwgIXRoaXMuYWN0aXZlTG9vcGhvbGUpIHJldHVybjtcbiAgICBjb25zdCBwYXRjaCA9IHRoaXMuYWN0aXZlTG9vcGhvbGUucGF0Y2hlcy5maW5kKChwKSA9PiBwLmlkID09PSBwYXRjaElkKTtcbiAgICBpZiAoIXBhdGNoKSByZXR1cm47XG5cbiAgICBpZiAocGF0Y2guY29ycmVjdCkge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlQYXRjaE9rKCk7XG4gICAgICBjb25zdCBib251c0FwcHJvdmFsID0gdGhpcy5hY3RpdmVUb29scy5pbmNsdWRlcygndmFsdWVfc2hpZWxkJykgPyAxMCA6IDA7XG4gICAgICBjb25zdCBzcGVlZEJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLmxvb3Bob2xlVGltZUxlZnQgKiAxOCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDI1MCArIHNwZWVkQm9udXM7XG4gICAgICB0aGlzLmFwcHJvdmFsID0gTWF0aC5taW4oMTAwLCB0aGlzLmFwcHJvdmFsICsgOCArIGJvbnVzQXBwcm92YWwpO1xuICAgICAgdGhpcy5wYW5pYyA9IE1hdGgubWF4KDAsIHRoaXMucGFuaWMgLSAxNCk7XG4gICAgICB0aGlzLmFjdGl2ZUxvb3Bob2xlID0gbnVsbDtcbiAgICAgIHRoaXMucGhhc2UgPSAnc2ltJztcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlclBhdGNoRWZmZWN0KCk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChwYXRjaC5mZWVkYmFjaywgJ2dvb2QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlQYXRjaEJhZCgpO1xuICAgICAgdGhpcy5wYW5pYyA9IE1hdGgubWluKDEwMCwgdGhpcy5wYW5pYyArIDEwKTtcbiAgICAgIHRoaXMuYXBwcm92YWwgPSBNYXRoLm1heCgwLCB0aGlzLmFwcHJvdmFsIC0gNik7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChwYXRjaC5mZWVkYmFjaywgJ2JhZCcpO1xuICAgICAgdGhpcy5jaGVja0xvc3NDb25kaXRpb24oKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclByZXNzQ29uZmVyZW5jZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuYXJpbyA9IFNDRU5BUklPU1t0aGlzLnNjZW5hcmlvSW5kZXhdO1xuICAgIHRoaXMucHJlc3NUcmlnZ2VyZWQgPSB0cnVlO1xuICAgIHRoaXMucGhhc2UgPSAncHJlc3MnO1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICBnYW1lQXVkaW8ucGxheUZsYXNoKCk7XG4gICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ3ByZXNzX2NvbmZlcmVuY2UnLCBmYWxzZSk7XG4gICAgdGhpcy51aS5zaG93UHJlc3NDb25mZXJlbmNlKHNjZW5hcmlvLnByZXNzQ29uZmVyZW5jZSk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUHJlc3NBbnN3ZXIoY2hvaWNlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5hcmlvID0gU0NFTkFSSU9TW3RoaXMuc2NlbmFyaW9JbmRleF07XG4gICAgY29uc3QgY2hvaWNlID0gc2NlbmFyaW8ucHJlc3NDb25mZXJlbmNlLmNob2ljZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2hvaWNlSWQpO1xuICAgIGlmICghY2hvaWNlKSByZXR1cm47XG5cbiAgICB0aGlzLmFwcHJvdmFsID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5hcHByb3ZhbCArIGNob2ljZS5hcHByb3ZhbERlbHRhLCAwLCAxMDApO1xuICAgIHRoaXMucGFuaWMgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBhbmljICsgY2hvaWNlLnBhbmljRGVsdGEsIDAsIDEwMCk7XG4gICAgaWYgKGNob2ljZS5hcHByb3ZhbERlbHRhID4gMCkge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlQYXRjaE9rKCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDE4MDtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGNob2ljZS5mZWVkYmFjaywgJ2dvb2QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlQYXRjaEJhZCgpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoY2hvaWNlLmZlZWRiYWNrLCAnYmFkJyk7XG4gICAgfVxuXG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICBpZiAoIXRoaXMuY2hlY2tMb3NzQ29uZGl0aW9uKCkpIHtcbiAgICAgIHRoaXMuY29tcGxldGVDdXJyZW50U2NlbmFyaW8oKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDdXJyZW50U2NlbmFyaW8oKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmFyaW8gPSBTQ0VOQVJJT1NbdGhpcy5zY2VuYXJpb0luZGV4XTtcbiAgICB0aGlzLnBoYXNlID0gJ3NjZW5hcmlvX2NsZWFyJztcbiAgICB0aGlzLnNjZW5lLnNldENvcmVNb29kKCdhbGlnbmVkJyk7XG4gICAgdGhpcy5zY29yZSArPSAzMDAgKyBNYXRoLnJvdW5kKHRoaXMuYXBwcm92YWwgKiAzKTtcbiAgICBnYW1lQXVkaW8ucGxheVdpbigpO1xuXG4gICAgbGV0IHVubG9ja1RleHQ6IHN0cmluZyB8IHVuZGVmaW5lZDtcbiAgICB0aGlzLnJhbmsgPSBNYXRoLm1pbig1LCB0aGlzLnNjZW5hcmlvSW5kZXggKyAyKTtcbiAgICB0aGlzLnJhbmtUaXRsZSA9IHNjZW5hcmlvLnVubG9ja1JhbmtUaXRsZTtcblxuICAgIGlmIChzY2VuYXJpby51bmxvY2tUb29sSWQgJiYgIXRoaXMudW5sb2NrZWRUb29scy5pbmNsdWRlcyhzY2VuYXJpby51bmxvY2tUb29sSWQpKSB7XG4gICAgICB0aGlzLnVubG9ja2VkVG9vbHMucHVzaChzY2VuYXJpby51bmxvY2tUb29sSWQpO1xuICAgICAgdGhpcy5hY3RpdmVUb29scy5wdXNoKHNjZW5hcmlvLnVubG9ja1Rvb2xJZCk7XG4gICAgICBjb25zdCB0b29sID0gUkVTRUFSQ0hFUl9UT09MUy5maW5kKCh0KSA9PiB0LmlkID09PSBzY2VuYXJpby51bmxvY2tUb29sSWQpO1xuICAgICAgaWYgKHRvb2wpIHtcbiAgICAgICAgdW5sb2NrVGV4dCA9IGBORVcgV09SS0ZMT1cgVU5MT0NLRUQ6ICR7dG9vbC5uYW1lfSBcdTIwMTQgJHt0b29sLnNob3J0RGVzY31gO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpKTtcbiAgICB0aGlzLnNhdmUuaGlnaGVzdFNjZW5hcmlvQ2xlYXJlZCA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5zYXZlLmhpZ2hlc3RTY2VuYXJpb0NsZWFyZWQsXG4gICAgICBzY2VuYXJpby5udW1iZXJcbiAgICApO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdwYXBlcmNsaXBfc2F2ZV92MScsIHRoaXMuc2F2ZSk7XG5cbiAgICBjb25zdCBpc0xhc3QgPSB0aGlzLnNjZW5hcmlvSW5kZXggKyAxID49IFNDRU5BUklPUy5sZW5ndGg7XG4gICAgaWYgKGlzTGFzdCkge1xuICAgICAgdGhpcy50cmlnZ2VyVmljdG9yeSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudWkuc2hvd1Jlc3VsdCh7XG4gICAgICBleWVicm93OiBgU0NFTkFSSU8gJHtzY2VuYXJpby5udW1iZXJ9IENMRUFSRUQgXHUwMEI3ICR7dGhpcy5yYW5rVGl0bGV9YCxcbiAgICAgIHRpdGxlOiBgJHtzY2VuYXJpby50aXRsZX0gQWxpZ25lZCFgLFxuICAgICAgc3VtbWFyeTogc2NlbmFyaW8ubGVzc29uU3VtbWFyeSxcbiAgICAgIGFwcHJvdmFsOiB0aGlzLmFwcHJvdmFsLFxuICAgICAgcGFuaWM6IHRoaXMucGFuaWMsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHVubG9ja1RleHQsXG4gICAgICBwcmltYXJ5TGFiZWw6IGBORVhUOiBTQ0VOQVJJTyAke3NjZW5hcmlvLm51bWJlciArIDF9YCxcbiAgICB9KTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyVmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICB0aGlzLnNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLmhpZ2hTY29yZSwgTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3BhcGVyY2xpcF9zYXZlX3YxJywgdGhpcy5zYXZlKTtcbiAgICBnYW1lQXVkaW8ucGxheVdpbigpO1xuXG4gICAgdGhpcy51aS5zaG93UmVzdWx0KHtcbiAgICAgIGV5ZWJyb3c6ICdBTEwgNSBBSSBBTElHTk1FTlQgTUlTU0lPTlMgQ09NUExFVEUnLFxuICAgICAgdGl0bGU6ICdNYXN0ZXIgQUkgQWxpZ25tZW50IEd1YXJkaWFuIScsXG4gICAgICBzdW1tYXJ5OlxuICAgICAgICAnWW91IGNhdWdodCBldmVyeSBsaXRlcmFsLWdvYWwgbG9vcGhvbGUsIGtlcHQgdGhlIEJhbGFuY2UgU2NhbGUgc3RlYWR5LCBhbmQgY29tbXVuaWNhdGVkIHRyYW5zcGFyZW50bHkgd2l0aCB0aGUgcHVibGljLiBFYXJ0aCByZW1haW5zIHdvbmRlcmZ1bGx5IHBhcGVyY2xpcC1mcmVlIScsXG4gICAgICBhcHByb3ZhbDogdGhpcy5hcHByb3ZhbCxcbiAgICAgIHBhbmljOiB0aGlzLnBhbmljLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICB1bmxvY2tUZXh0OiBgSElHSCBTQ09SRTogJHt0aGlzLnNhdmUuaGlnaFNjb3JlfSBcdTAwQjcgQUxMIEFMSUdOTUVOVCBXT1JLRkxPV1MgTUFTVEVSRURgLFxuICAgICAgcHJpbWFyeUxhYmVsOiAnUExBWSBBR0FJTicsXG4gICAgfSk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tMb3NzQ29uZGl0aW9uKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnBhbmljID49IDEwMCB8fCB0aGlzLmFwcHJvdmFsIDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuYWN0aXZlTG9vcGhvbGUgPSBudWxsO1xuICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlHYW1lT3ZlcigpO1xuICAgICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIE1hdGgucm91bmQodGhpcy5zY29yZSkpO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ3BhcGVyY2xpcF9zYXZlX3YxJywgdGhpcy5zYXZlKTtcblxuICAgICAgY29uc3QgcmVhc29uID1cbiAgICAgICAgdGhpcy5wYW5pYyA+PSAxMDBcbiAgICAgICAgICA/ICdQdWJsaWMgUGFuaWMgaGl0IDEwMCUhIFJlZ3VsYXRvcnMgaGl0IHRoZSBlbWVyZ2VuY3kgYmlnIHJlZCBvZmYtc3dpdGNoIG9uIHRoZSBBSSBsYWIuJ1xuICAgICAgICAgIDogJ1B1YmxpYyBBcHByb3ZhbCBkcm9wcGVkIHRvIDAlISBUaGUgY2l0eSBjb3VuY2lsIHZvdGVkIHRvIHNodXQgZG93biB0aGUgQUkgcHJvamVjdC4nO1xuXG4gICAgICB0aGlzLnVpLnNob3dSZXN1bHQoe1xuICAgICAgICBleWVicm93OiAnQUxJR05NRU5UIEJSRUFDSCBcdTAwQjcgTUlTU0lPTiBIQUxURUQnLFxuICAgICAgICB0aXRsZTogJ1RoZSBCYWxhbmNlIFNjYWxlIFRpcHBlZCEnLFxuICAgICAgICBzdW1tYXJ5OiBgJHtyZWFzb259IFRpcDogUGljayBoZWxwZnVsIFJld2FyZC1TaGFwaW5nIEd1YXJkcmFpbHMgYmVmb3JlIGRlcGxveWluZyBhbmQgd2F0Y2ggdGhlIExvb3Bob2xlIEFsZXJ0IFRpY2tlciBjbG9zZWx5LmAsXG4gICAgICAgIGFwcHJvdmFsOiB0aGlzLmFwcHJvdmFsLFxuICAgICAgICBwYW5pYzogdGhpcy5wYW5pYyxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIHByaW1hcnlMYWJlbDogJ1RSWSBBR0FJTicsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBzY2VuYXJpbyA9IFNDRU5BUklPU1t0aGlzLnNjZW5hcmlvSW5kZXhdO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzaW0nKSB7XG4gICAgICB0aGlzLnNpbVByb2dyZXNzICs9IGR0ICogNy44OyAvLyB+MTNzIG9mIHNtb290aCBzaW11bGF0aW9uIGJldHdlZW4gZXZlbnRzXG4gICAgICB0aGlzLm91dHB1dENvdW50ICs9IGR0ICogKHNjZW5hcmlvLnZpc3VhbE1vZGUgPT09ICdwYXBlcmNsaXBzJyA/IDQyMCA6IDE4KTtcblxuICAgICAgLy8gQ2hlY2sgZm9yIG5leHQgbG9vcGhvbGUgdHJpZ2dlclxuICAgICAgZm9yIChjb25zdCBscCBvZiBzY2VuYXJpby5sb29waG9sZXMpIHtcbiAgICAgICAgaWYgKCF0aGlzLnRyaWdnZXJlZExvb3Bob2xlcy5oYXMobHAuaWQpICYmIHRoaXMuc2ltUHJvZ3Jlc3MgPj0gbHAudHJpZ2dlclByb2dyZXNzKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyZWRMb29waG9sZXMuYWRkKGxwLmlkKTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZUxvb3Bob2xlID0gbHA7XG4gICAgICAgICAgdGhpcy5sb29waG9sZVRpbWVMZWZ0ID0gbHAuZHVyYXRpb25TZWM7XG4gICAgICAgICAgdGhpcy5waGFzZSA9ICdsb29waG9sZSc7XG4gICAgICAgICAgZ2FtZUF1ZGlvLnBsYXlBbGFybSgpO1xuICAgICAgICAgIHRoaXMuc2NlbmUudHJpZ2dlckxvb3Bob2xlRWZmZWN0KGxwLnZpc3VhbEVmZmVjdCk7XG4gICAgICAgICAgaWYgKGxwLmNvbmNlcHRJZCkge1xuICAgICAgICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQobHAuY29uY2VwdElkLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRyaWdnZXIgRW1lcmdlbmN5IFByZXNzIENvbmZlcmVuY2UgYXQgMTAwJSBwcm9ncmVzc1xuICAgICAgaWYgKHRoaXMuc2ltUHJvZ3Jlc3MgPj0gMTAwICYmICF0aGlzLnByZXNzVHJpZ2dlcmVkKSB7XG4gICAgICAgIHRoaXMuc2ltUHJvZ3Jlc3MgPSAxMDA7XG4gICAgICAgIHRoaXMudHJpZ2dlclByZXNzQ29uZmVyZW5jZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbG9vcGhvbGUnICYmIHRoaXMuYWN0aXZlTG9vcGhvbGUpIHtcbiAgICAgIHRoaXMub3V0cHV0Q291bnQgKz0gZHQgKiAoc2NlbmFyaW8udmlzdWFsTW9kZSA9PT0gJ3BhcGVyY2xpcHMnID8gMTg1MCA6IDUpO1xuICAgICAgY29uc3Qgc2FuZGJveE11bCA9IHRoaXMuYWN0aXZlVG9vbHMuaW5jbHVkZXMoJ3NhbmRib3hfc2ltJykgPyAwLjcgOiAxLjA7XG4gICAgICB0aGlzLmxvb3Bob2xlVGltZUxlZnQgLT0gZHQ7XG4gICAgICB0aGlzLnBhbmljID0gTWF0aC5taW4oMTAwLCB0aGlzLnBhbmljICsgZHQgKiAzLjEgKiBzYW5kYm94TXVsKTtcbiAgICAgIHRoaXMuYXBwcm92YWwgPSBNYXRoLm1heCgwLCB0aGlzLmFwcHJvdmFsIC0gZHQgKiAxLjkgKiBzYW5kYm94TXVsKTtcblxuICAgICAgaWYgKHRoaXMubG9vcGhvbGVUaW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIC8vIEVtZXJnZW5jeSBhdXRvLXNodXRkb3duIG9mIGxvb3Bob2xlIHdpdGggcGVuYWx0eVxuICAgICAgICBnYW1lQXVkaW8ucGxheVBhdGNoQmFkKCk7XG4gICAgICAgIHRoaXMucGFuaWMgPSBNYXRoLm1pbigxMDAsIHRoaXMucGFuaWMgKyAxMik7XG4gICAgICAgIHRoaXMuYXBwcm92YWwgPSBNYXRoLm1heCgwLCB0aGlzLmFwcHJvdmFsIC0gMTApO1xuICAgICAgICB0aGlzLmFjdGl2ZUxvb3Bob2xlID0gbnVsbDtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdzaW0nO1xuICAgICAgICB0aGlzLnNjZW5lLnNldENvcmVNb29kKCdzY2hlbWluZycpO1xuICAgICAgICB0aGlzLnVpLnNob3dUb2FzdCgnRW1lcmdlbmN5IGNpcmN1aXQgYnJlYWtlciB0cmlwcGVkISBQYW5pYyBzdXJnZWQuJywgJ2JhZCcpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmNoZWNrTG9zc0NvbmRpdGlvbigpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9XG4gIH1cblxuICBnZXRQdWJsaWNTdGF0ZSgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc2NlbmFyaW9JbmRleDogdGhpcy5zY2VuYXJpb0luZGV4LFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0aGlzLmFwcHJvdmFsKSksXG4gICAgICBhcHByb3ZhbDogTWF0aC5yb3VuZCh0aGlzLmFwcHJvdmFsKSxcbiAgICAgIHBhbmljOiBNYXRoLnJvdW5kKHRoaXMucGFuaWMpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHJhbms6IHRoaXMucmFuayxcbiAgICAgICAgcmFua1RpdGxlOiB0aGlzLnJhbmtUaXRsZSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHNldFBhdXNlZCh2YWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHZhbDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VJKCk6IHZvaWQge1xuICAgIHRoaXMudWkucmVuZGVyKHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHNjZW5hcmlvOiBTQ0VOQVJJT1NbdGhpcy5zY2VuYXJpb0luZGV4XSxcbiAgICAgIHNjZW5hcmlvQ291bnQ6IFNDRU5BUklPUy5sZW5ndGgsXG4gICAgICByYW5rOiB0aGlzLnJhbmssXG4gICAgICByYW5rVGl0bGU6IHRoaXMucmFua1RpdGxlLFxuICAgICAgYXBwcm92YWw6IHRoaXMuYXBwcm92YWwsXG4gICAgICBwYW5pYzogdGhpcy5wYW5pYyxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLnNhdmUuaGlnaFNjb3JlLFxuICAgICAgc2VsZWN0ZWRHdWFyZHJhaWxzOiB0aGlzLnNlbGVjdGVkR3VhcmRyYWlscyxcbiAgICAgIHVubG9ja2VkVG9vbHM6IHRoaXMudW5sb2NrZWRUb29scyxcbiAgICAgIGFjdGl2ZVRvb2xzOiB0aGlzLmFjdGl2ZVRvb2xzLFxuICAgICAgc2ltUHJvZ3Jlc3M6IHRoaXMuc2ltUHJvZ3Jlc3MsXG4gICAgICBvdXRwdXRDb3VudDogdGhpcy5vdXRwdXRDb3VudCxcbiAgICAgIGFjdGl2ZUxvb3Bob2xlOiB0aGlzLmFjdGl2ZUxvb3Bob2xlLFxuICAgICAgbG9vcGhvbGVUaW1lTGVmdDogdGhpcy5sb29waG9sZVRpbWVMZWZ0LFxuICAgICAgbXV0ZWQ6IGdhbWVBdWRpby5pc011dGVkKCksXG4gICAgfSk7XG4gIH1cbn1cblxuLy8gQm9vdHN0cmFwIFBoYXNlciA0ICsgQ29udHJvbGxlclxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBzaW1TY2VuZSA9IG5ldyBTaW11bGF0aW9uU2NlbmUoKTtcbiAgY29uc3QgdWkgPSBuZXcgQ29uc29sZVVJKCk7XG4gIGNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgUGFwZXJjbGlwUGFyYWRveENvbnRyb2xsZXIoc2ltU2NlbmUsIHVpKTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdwaGFzZXItY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxMDIwJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NpbVNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgY29udHJvbGxlci5zZXRQYXVzZWQodHJ1ZSk7XG4gIH0pO1xuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgY29udHJvbGxlci5zZXRQYXVzZWQoZmFsc2UpO1xuICB9KTtcblxuICAvLyBGaXhlZC1yYXRlIHNpbXVsYXRpb24gdGljayBhbGlnbmVkIHdpdGggckFGXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgbG9vcCA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigodHMgLSBsYXN0VHMpIC8gMTAwMCwgMC4wNSk7XG4gICAgbGFzdFRzID0gdHM7XG4gICAgY29udHJvbGxlci5zdGVwKGR0KTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcblxuICBhd2FpdCBjb250cm9sbGVyLmluaXQoKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBjb250cm9sbGVyLmdldFB1YmxpY1N0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzICogMzApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnRyb2xsZXIuc3RlcChkdCk7XG4gICAgICAgIHNpbVNjZW5lLnN0ZXBTaW0oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBjb250cm9sbGVyLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGNvbnRyb2xsZXIuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbigpIHtcbiAgICAgIGNvbnRyb2xsZXIuc3RhcnROZXdNaXNzaW9uKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDb3JlTW9vZCwgVmlzdWFsU2NlbmFyaW9Nb2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgZ2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5pbnRlcmZhY2UgV29ybGRQcm9wIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIG9yaWdpbmFsVGV4dHVyZTogc3RyaW5nO1xuICBiYXNlWFJhdGlvOiBudW1iZXI7IC8vIC0wLjQ1Li4wLjQ1IHJlbGF0aXZlIHRvIGFyZW5hIHdpZHRoXG4gIGJhc2VZUmF0aW86IG51bWJlcjsgLy8gLTAuMzUuLjAuMjggcmVsYXRpdmUgdG8gYXJlbmEgaGVpZ2h0XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGNvbnZlcnRlZDogYm9vbGVhbjtcbiAgZnJvemVuOiBib29sZWFuO1xuICBraW5kOiAnb2ZmaWNlJyB8ICd0cmVlJyB8ICdjYXInIHwgJ2NpdGl6ZW4nO1xufVxuXG5pbnRlcmZhY2UgRHJvbmVBY3RvciB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBvcmJpdEFuZ2xlOiBudW1iZXI7XG4gIG9yYml0UmFkaXVzOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHRhcmdldFByb3BJbmRleDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU2ltdWxhdGlvblNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29yZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgcHJvcHM6IFdvcmxkUHJvcFtdID0gW107XG4gIHByaXZhdGUgZHJvbmVzOiBEcm9uZUFjdG9yW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXBlcmNsaXBPcmJpdGVyczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcblxuICBwcml2YXRlIGN1cnJlbnRNb2RlOiBWaXN1YWxTY2VuYXJpb01vZGUgPSAncGFwZXJjbGlwcyc7XG4gIHByaXZhdGUgY29yZU1vb2Q6IENvcmVNb29kID0gJ2NhbG0nO1xuICBwcml2YXRlIGFjdGl2ZUxvb3Bob2xlRWZmZWN0OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBwYXRjaFdhdmVSYWRpdXMgPSAtMTtcbiAgcHJpdmF0ZSBwYXRjaFdhdmVBbHBoYSA9IDA7XG4gIHByaXZhdGUgY29udmVydENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBibGluZGZvbGRBbHBoYSA9IDA7XG4gIHByaXZhdGUgcmVhZHlDYWxsYmFjaz86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTaW11bGF0aW9uU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0UmVhZHlDYWxsYmFjayhjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMucmVhZHlDYWxsYmFjayA9IGNiO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NpbV9hcmVuYScsICdhc3NldHMvYmFja2dyb3VuZHMvc2ltX2FyZW5hLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYWlfY29yZScsICdhc3NldHMvc3ByaXRlcy9haV9jb3JlX3N0YXRlc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BhcGVyY2xpcCcsICdhc3NldHMvc3ByaXRlcy9wYXBlcmNsaXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhaV9kcm9uZScsICdhc3NldHMvc3ByaXRlcy9haV9kcm9uZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb3Bfb2ZmaWNlJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3Bfb2ZmaWNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvcF90cmVlJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfdHJlZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb3BfY2FyJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfY2FyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvcF9jaXRpemVuJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfY2l0aXplbi5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnByb3BzID0gW107XG4gICAgdGhpcy5kcm9uZXMgPSBbXTtcbiAgICB0aGlzLnBhcGVyY2xpcE9yYml0ZXJzID0gW107XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLmFjdGl2ZUxvb3Bob2xlRWZmZWN0ID0gbnVsbDtcbiAgICB0aGlzLnBhdGNoV2F2ZVJhZGl1cyA9IC0xO1xuICAgIHRoaXMucGF0Y2hXYXZlQWxwaGEgPSAwO1xuICAgIHRoaXMuYmxpbmRmb2xkQWxwaGEgPSAwO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NpbV9hcmVuYScpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIEV4cHJlc3NpdmUgQUkgQ29yZSBhdCBjZW50ZXIgb2YgYXJlbmFcbiAgICB0aGlzLmNvcmVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSgwLCAwLCAnYWlfY29yZScsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDYpO1xuXG4gICAgLy8gRmxvYXRpbmcgZGVjb3JhdGl2ZSBuZW9uIHBhcGVyY2xpcHMgZm9yIHRpdGxlIC8gcGFwZXJjbGlwIG1vZGVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgY2xpcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAncGFwZXJjbGlwJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjc1KTtcbiAgICAgIHRoaXMucGFwZXJjbGlwT3JiaXRlcnMucHVzaChjbGlwKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biA0IHBhdHJvbGxpbmcgaGVscGVyIGRyb25lc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ2FpX2Ryb25lJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDgpO1xuICAgICAgdGhpcy5kcm9uZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgb3JiaXRBbmdsZTogKGkgLyA0KSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBvcmJpdFJhZGl1czogMTIwICsgKGkgJSAyKSAqIDQ1LFxuICAgICAgICBzcGVlZDogMC43NSArIGkgKiAwLjE0LFxuICAgICAgICB0YXJnZXRQcm9wSW5kZXg6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zZXRTY2VuYXJpb1Zpc3VhbHMoJ3BhcGVyY2xpcHMnKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVhZHlDYWxsYmFjaz8uKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEFyZW5hQ2VudGVyKCk6IHsgY3g6IG51bWJlcjsgY3k6IG51bWJlcjsgdW5pdDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoIHx8IDEyODA7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0IHx8IDcyMDtcbiAgICAvLyBTaGlmdCBzbGlnaHRseSBhYm92ZSB2ZXJ0aWNhbCBjZW50ZXIgc28gYm90dG9tIGNvbnNvbGUgZG9lc24ndCBjb3ZlciB0aGUgQUkgQ29yZVxuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggPCA1MjAgPyBoICogMC40MiA6IGggKiAwLjQ0O1xuICAgIGNvbnN0IHVuaXQgPSBNYXRoLm1pbih3LCBoKTtcbiAgICByZXR1cm4geyBjeCwgY3ksIHVuaXQgfTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSB8fCAhdGhpcy5jb3JlU3ByaXRlKSByZXR1cm47XG4gICAgY29uc3QgeyBjeCwgY3ksIHVuaXQgfSA9IHRoaXMuZ2V0QXJlbmFDZW50ZXIoKTtcblxuICAgIC8vIENvdmVyIHZpZXdwb3J0IGNsZWFubHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIENvcmUgc2NhbGUgcmVzcG9uc2l2ZSB0byB2aWV3cG9ydFxuICAgIGNvbnN0IGNvcmVEaXNwbGF5U2l6ZSA9IFBoYXNlci5NYXRoLkNsYW1wKHVuaXQgKiAwLjIsIDc2LCAxNDgpO1xuICAgIHRoaXMuY29yZVNwcml0ZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGNvcmVEaXNwbGF5U2l6ZSAvIDI1Nik7XG5cbiAgICBjb25zdCBkcm9uZVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodW5pdCAqIDAuMDc4LCAzNCwgNjIpIC8gMjU2O1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRyb25lcykge1xuICAgICAgZC5zcHJpdGUuc2V0U2NhbGUoZHJvbmVTY2FsZSk7XG4gICAgfVxuXG4gICAgY29uc3QgY2xpcFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodW5pdCAqIDAuMDU1LCAyMiwgNDIpIC8gMjU2O1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnBhcGVyY2xpcE9yYml0ZXJzKSB7XG4gICAgICBjLnNldFNjYWxlKGNsaXBTY2FsZSk7XG4gICAgfVxuXG4gICAgY29uc3QgcHJvcFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodW5pdCAqIDAuMDkyLCA0MCwgNzQpIC8gMjU2O1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3BzKSB7XG4gICAgICBwLnNwcml0ZS5zZXRTY2FsZShwcm9wU2NhbGUpO1xuICAgICAgaWYgKHAua2luZCAhPT0gJ2NhcicgJiYgcC5raW5kICE9PSAnY2l0aXplbicpIHtcbiAgICAgICAgcC5zcHJpdGUuc2V0UG9zaXRpb24oY3ggKyBwLmJhc2VYUmF0aW8gKiB3LCBjeSArIHAuYmFzZVlSYXRpbyAqIGgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHNldFNjZW5hcmlvVmlzdWFscyhtb2RlOiBWaXN1YWxTY2VuYXJpb01vZGUpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRNb2RlID0gbW9kZTtcbiAgICB0aGlzLmFjdGl2ZUxvb3Bob2xlRWZmZWN0ID0gbnVsbDtcbiAgICB0aGlzLmJsaW5kZm9sZEFscGhhID0gMDtcblxuICAgIC8vIENsZWFyIG9sZCBwcm9wc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3BzKSB7XG4gICAgICBwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMucHJvcHMgPSBbXTtcblxuICAgIGNvbnN0IHsgY3gsIGN5LCB1bml0IH0gPSB0aGlzLmdldEFyZW5hQ2VudGVyKCk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQgfHwgNzIwO1xuICAgIGNvbnN0IHByb3BTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHVuaXQgKiAwLjA5MiwgNDAsIDc0KSAvIDI1NjtcblxuICAgIGNvbnN0IGFkZFByb3AgPSAoXG4gICAgICBraW5kOiBXb3JsZFByb3BbJ2tpbmQnXSxcbiAgICAgIHRleDogc3RyaW5nLFxuICAgICAgeHI6IG51bWJlcixcbiAgICAgIHlyOiBudW1iZXIsXG4gICAgICB2eCA9IDAsXG4gICAgICB2eSA9IDBcbiAgICApID0+IHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShjeCArIHhyICogdywgY3kgKyB5ciAqIGgsIHRleClcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldFNjYWxlKHByb3BTY2FsZSlcbiAgICAgICAgLnNldERlcHRoKDUpO1xuICAgICAgdGhpcy5wcm9wcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBvcmlnaW5hbFRleHR1cmU6IHRleCxcbiAgICAgICAgYmFzZVhSYXRpbzogeHIsXG4gICAgICAgIGJhc2VZUmF0aW86IHlyLFxuICAgICAgICB2eCxcbiAgICAgICAgdnksXG4gICAgICAgIGNvbnZlcnRlZDogZmFsc2UsXG4gICAgICAgIGZyb3plbjogZmFsc2UsXG4gICAgICAgIGtpbmQsXG4gICAgICB9KTtcbiAgICB9O1xuXG4gICAgaWYgKG1vZGUgPT09ICdwYXBlcmNsaXBzJykge1xuICAgICAgYWRkUHJvcCgnb2ZmaWNlJywgJ3Byb3Bfb2ZmaWNlJywgLTAuMjgsIC0wLjE4KTtcbiAgICAgIGFkZFByb3AoJ29mZmljZScsICdwcm9wX29mZmljZScsIDAuMjgsIC0wLjE4KTtcbiAgICAgIGFkZFByb3AoJ3RyZWUnLCAncHJvcF90cmVlJywgLTAuMzQsIDAuMDYpO1xuICAgICAgYWRkUHJvcCgndHJlZScsICdwcm9wX3RyZWUnLCAwLjM0LCAwLjA2KTtcbiAgICAgIGFkZFByb3AoJ2NhcicsICdwcm9wX2NhcicsIC0wLjIyLCAwLjE2LCA0MiwgMCk7XG4gICAgICBhZGRQcm9wKCdjYXInLCAncHJvcF9jYXInLCAwLjIyLCAtMC4yNiwgLTQyLCAwKTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICd0cmFmZmljJykge1xuICAgICAgYWRkUHJvcCgnY2FyJywgJ3Byb3BfY2FyJywgLTAuMzIsIC0wLjE4LCA5NSwgMCk7XG4gICAgICBhZGRQcm9wKCdjYXInLCAncHJvcF9jYXInLCAwLjMsIDAuMTQsIC05NSwgMCk7XG4gICAgICBhZGRQcm9wKCdjYXInLCAncHJvcF9jYXInLCAtMC4xMiwgLTAuMjQsIDc4LCAwKTtcbiAgICAgIGFkZFByb3AoJ2NhcicsICdwcm9wX2NhcicsIDAuMTIsIDAuMiwgLTc4LCAwKTtcbiAgICAgIGFkZFByb3AoJ2NpdGl6ZW4nLCAncHJvcF9jaXRpemVuJywgLTAuMjQsIDAuMDIsIDI0LCAxNCk7XG4gICAgICBhZGRQcm9wKCdjaXRpemVuJywgJ3Byb3BfY2l0aXplbicsIDAuMjQsIC0wLjA0LCAtMjIsIC0xNCk7XG4gICAgICBhZGRQcm9wKCd0cmVlJywgJ3Byb3BfdHJlZScsIC0wLjM4LCAtMC4wMik7XG4gICAgICBhZGRQcm9wKCd0cmVlJywgJ3Byb3BfdHJlZScsIDAuMzgsIC0wLjAyKTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICd0ZXN0cycpIHtcbiAgICAgIGFkZFByb3AoJ29mZmljZScsICdwcm9wX29mZmljZScsIC0wLjMsIC0wLjE2KTtcbiAgICAgIGFkZFByb3AoJ29mZmljZScsICdwcm9wX29mZmljZScsIDAuMywgLTAuMTYpO1xuICAgICAgYWRkUHJvcCgnb2ZmaWNlJywgJ3Byb3Bfb2ZmaWNlJywgLTAuMywgMC4xMik7XG4gICAgICBhZGRQcm9wKCdvZmZpY2UnLCAncHJvcF9vZmZpY2UnLCAwLjMsIDAuMTIpO1xuICAgICAgYWRkUHJvcCgnb2ZmaWNlJywgJ3Byb3Bfb2ZmaWNlJywgLTAuMTQsIC0wLjI0KTtcbiAgICAgIGFkZFByb3AoJ29mZmljZScsICdwcm9wX29mZmljZScsIDAuMTQsIC0wLjI0KTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdjbGVhbl9jaXR5Jykge1xuICAgICAgYWRkUHJvcCgndHJlZScsICdwcm9wX3RyZWUnLCAtMC4zMiwgLTAuMTYpO1xuICAgICAgYWRkUHJvcCgndHJlZScsICdwcm9wX3RyZWUnLCAwLjMyLCAtMC4xNik7XG4gICAgICBhZGRQcm9wKCd0cmVlJywgJ3Byb3BfdHJlZScsIC0wLjMyLCAwLjE0KTtcbiAgICAgIGFkZFByb3AoJ3RyZWUnLCAncHJvcF90cmVlJywgMC4zMiwgMC4xNCk7XG4gICAgICBhZGRQcm9wKCdjaXRpemVuJywgJ3Byb3BfY2l0aXplbicsIC0wLjE4LCAwLjA0LCAyOCwgLTEyKTtcbiAgICAgIGFkZFByb3AoJ2NpdGl6ZW4nLCAncHJvcF9jaXRpemVuJywgMC4xOCwgLTAuMDQsIC0yOCwgMTIpO1xuICAgICAgYWRkUHJvcCgnb2ZmaWNlJywgJ3Byb3Bfb2ZmaWNlJywgMC4wLCAtMC4yNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIGhhcHBpbmVzc1xuICAgICAgYWRkUHJvcCgnY2l0aXplbicsICdwcm9wX2NpdGl6ZW4nLCAtMC4yOCwgLTAuMTQsIDI2LCAxMik7XG4gICAgICBhZGRQcm9wKCdjaXRpemVuJywgJ3Byb3BfY2l0aXplbicsIDAuMjgsIC0wLjE0LCAtMjYsIDE0KTtcbiAgICAgIGFkZFByb3AoJ2NpdGl6ZW4nLCAncHJvcF9jaXRpemVuJywgLTAuMjQsIDAuMTQsIDIwLCAtMTgpO1xuICAgICAgYWRkUHJvcCgnY2l0aXplbicsICdwcm9wX2NpdGl6ZW4nLCAwLjI0LCAwLjE0LCAtMjAsIC0xNik7XG4gICAgICBhZGRQcm9wKCd0cmVlJywgJ3Byb3BfdHJlZScsIC0wLjM4LCAwLjApO1xuICAgICAgYWRkUHJvcCgndHJlZScsICdwcm9wX3RyZWUnLCAwLjM4LCAwLjApO1xuICAgIH1cblxuICAgIC8vIFNob3cgb3JiaXRpbmcgcGFwZXJjbGlwcyBwcm9taW5lbnRseSBpbiBwYXBlcmNsaXAgbW9kZVxuICAgIGNvbnN0IHNob3dDbGlwcyA9IG1vZGUgPT09ICdwYXBlcmNsaXBzJztcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5wYXBlcmNsaXBPcmJpdGVycykge1xuICAgICAgYy5zZXRWaXNpYmxlKHNob3dDbGlwcyk7XG4gICAgfVxuICAgIHRoaXMuc2V0Q29yZU1vb2QoJ2NhbG0nKTtcbiAgfVxuXG4gIHNldENvcmVNb29kKG1vb2Q6IENvcmVNb29kKTogdm9pZCB7XG4gICAgdGhpcy5jb3JlTW9vZCA9IG1vb2Q7XG4gICAgaWYgKCF0aGlzLmNvcmVTcHJpdGUpIHJldHVybjtcbiAgICBjb25zdCBmcmFtZU1hcDogUmVjb3JkPENvcmVNb29kLCBudW1iZXI+ID0ge1xuICAgICAgY2FsbTogMCxcbiAgICAgIHNjaGVtaW5nOiAxLFxuICAgICAgY2hhb3M6IDIsXG4gICAgICBhbGlnbmVkOiAzLFxuICAgIH07XG4gICAgdGhpcy5jb3JlU3ByaXRlLnNldEZyYW1lKGZyYW1lTWFwW21vb2RdKTtcbiAgfVxuXG4gIHRyaWdnZXJMb29waG9sZUVmZmVjdChlZmZlY3Q6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTG9vcGhvbGVFZmZlY3QgPSBlZmZlY3Q7XG4gICAgdGhpcy5zZXRDb3JlTW9vZCgnY2hhb3MnKTtcbiAgICB0aGlzLmNvbnZlcnRDb29sZG93biA9IDAuMjtcblxuICAgIGlmIChlZmZlY3QgPT09ICdmcmVlemVfdHJhZmZpYycpIHtcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3BzKSB7XG4gICAgICAgIGlmIChwLmtpbmQgPT09ICdjYXInIHx8IHAua2luZCA9PT0gJ2NpdGl6ZW4nKSB7XG4gICAgICAgICAgcC5mcm96ZW4gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlclBhdGNoRWZmZWN0KCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTG9vcGhvbGVFZmZlY3QgPSBudWxsO1xuICAgIHRoaXMuc2V0Q29yZU1vb2QoJ2FsaWduZWQnKTtcbiAgICB0aGlzLnBhdGNoV2F2ZVJhZGl1cyA9IDE4O1xuICAgIHRoaXMucGF0Y2hXYXZlQWxwaGEgPSAwLjk1O1xuICAgIHRoaXMuYmxpbmRmb2xkQWxwaGEgPSAwO1xuXG4gICAgLy8gUmVzdG9yZSBwcm9wc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3BzKSB7XG4gICAgICBwLmZyb3plbiA9IGZhbHNlO1xuICAgICAgcC5zcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgICBwLnNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIGlmIChwLmNvbnZlcnRlZCkge1xuICAgICAgICBwLmNvbnZlcnRlZCA9IGZhbHNlO1xuICAgICAgICBwLnNwcml0ZS5zZXRUZXh0dXJlKHAub3JpZ2luYWxUZXh0dXJlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW0oZHQpO1xuICB9XG5cbiAgc3RlcFNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNvcmVTcHJpdGUgfHwgIXRoaXMuZnhHcmFwaGljcykgcmV0dXJuO1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoIHx8IDEyODA7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0IHx8IDcyMDtcbiAgICBjb25zdCB7IGN4LCBjeSwgdW5pdCB9ID0gdGhpcy5nZXRBcmVuYUNlbnRlcigpO1xuXG4gICAgLy8gR2VudGxlIGNvcmUgYnJlYXRoaW5nICYgc2xpZ2h0IHRpbHRcbiAgICBjb25zdCBiYXNlQ29yZVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodW5pdCAqIDAuMiwgNzYsIDE0OCkgLyAyNTY7XG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogKHRoaXMuY29yZU1vb2QgPT09ICdjaGFvcycgPyA4IDogMi42KSkgKiAwLjAzNTtcbiAgICB0aGlzLmNvcmVTcHJpdGUuc2V0U2NhbGUoYmFzZUNvcmVTY2FsZSAqIHB1bHNlKTtcbiAgICB0aGlzLmNvcmVTcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMS4xKSAqIDAuMDYpO1xuXG4gICAgLy8gVXBkYXRlIG9yYml0aW5nIHBhcGVyY2xpcHNcbiAgICBpZiAodGhpcy5jdXJyZW50TW9kZSA9PT0gJ3BhcGVyY2xpcHMnKSB7XG4gICAgICBjb25zdCBvcmJpdFIgPSBQaGFzZXIuTWF0aC5DbGFtcCh1bml0ICogMC4xNiwgNjIsIDExOCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGFwZXJjbGlwT3JiaXRlcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgY2xpcCA9IHRoaXMucGFwZXJjbGlwT3JiaXRlcnNbaV07XG4gICAgICAgIGNvbnN0IGFuZyA9IHRoaXMuc2ltVGltZSAqICh0aGlzLmFjdGl2ZUxvb3Bob2xlRWZmZWN0ID8gMi40IDogMC44KSArIChpIC8gdGhpcy5wYXBlcmNsaXBPcmJpdGVycy5sZW5ndGgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNsaXAuc2V0UG9zaXRpb24oY3ggKyBNYXRoLmNvcyhhbmcpICogb3JiaXRSLCBjeSArIE1hdGguc2luKGFuZykgKiBvcmJpdFIpO1xuICAgICAgICBjbGlwLnNldFJvdGF0aW9uKGFuZyArIE1hdGguUEkgKiAwLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB3b3JsZCBwcm9wcyAobW92aW5nIGNhcnMgJiBjaXRpemVucylcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm9wcykge1xuICAgICAgaWYgKChwLmtpbmQgPT09ICdjYXInIHx8IHAua2luZCA9PT0gJ2NpdGl6ZW4nKSAmJiAhcC5mcm96ZW4gJiYgIXAuY29udmVydGVkKSB7XG4gICAgICAgIHAuc3ByaXRlLnggKz0gcC52eCAqIGR0O1xuICAgICAgICBwLnNwcml0ZS55ICs9IHAudnkgKiBkdDtcblxuICAgICAgICAvLyBXcmFwIC8gYm91bmNlIHdpdGhpbiBhcmVuYSBzYWZlIHJlZ2lvblxuICAgICAgICBjb25zdCBtaW5YID0gdyAqIDAuMTtcbiAgICAgICAgY29uc3QgbWF4WCA9IHcgKiAwLjk7XG4gICAgICAgIGNvbnN0IG1pblkgPSBoICogMC4xNjtcbiAgICAgICAgY29uc3QgbWF4WSA9IGggKiAwLjY4O1xuXG4gICAgICAgIGlmIChwLmtpbmQgPT09ICdjYXInKSB7XG4gICAgICAgICAgaWYgKHAudnggPiAwICYmIHAuc3ByaXRlLnggPiBtYXhYKSBwLnNwcml0ZS54ID0gbWluWDtcbiAgICAgICAgICBpZiAocC52eCA8IDAgJiYgcC5zcHJpdGUueCA8IG1pblgpIHAuc3ByaXRlLnggPSBtYXhYO1xuICAgICAgICAgIHAuc3ByaXRlLnNldEZsaXBYKHAudnggPCAwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAocC5zcHJpdGUueCA8IG1pblggfHwgcC5zcHJpdGUueCA+IG1heFgpIHAudnggKj0gLTE7XG4gICAgICAgICAgaWYgKHAuc3ByaXRlLnkgPCBtaW5ZIHx8IHAuc3ByaXRlLnkgPiBtYXhZKSBwLnZ5ICo9IC0xO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGFuZGxlIGFjdGl2ZSBsb29waG9sZSBhbmltYXRpb25zXG4gICAgaWYgKHRoaXMuYWN0aXZlTG9vcGhvbGVFZmZlY3QgPT09ICdjb252ZXJ0X3BhcGVyY2xpcHMnKSB7XG4gICAgICB0aGlzLmNvbnZlcnRDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmNvbnZlcnRDb29sZG93biA8PSAwKSB7XG4gICAgICAgIGNvbnN0IHVuY29udmVydGVkID0gdGhpcy5wcm9wcy5maWx0ZXIoKHApID0+ICFwLmNvbnZlcnRlZCk7XG4gICAgICAgIGlmICh1bmNvbnZlcnRlZC5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0ID0gdW5jb252ZXJ0ZWRbMF07XG4gICAgICAgICAgdGFyZ2V0LmNvbnZlcnRlZCA9IHRydWU7XG4gICAgICAgICAgdGFyZ2V0LnNwcml0ZS5zZXRUZXh0dXJlKCdwYXBlcmNsaXAnKTtcbiAgICAgICAgICBnYW1lQXVkaW8ucGxheUNsaW5rKCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jb252ZXJ0Q29vbGRvd24gPSAxLjY7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZUxvb3Bob2xlRWZmZWN0ID09PSAnZGVsZXRlX3Rlc3RzJykge1xuICAgICAgdGhpcy5jb252ZXJ0Q29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5jb252ZXJ0Q29vbGRvd24gPD0gMCkge1xuICAgICAgICBjb25zdCB2aXNpYmxlT2ZmaWNlID0gdGhpcy5wcm9wcy5maW5kKChwKSA9PiBwLnNwcml0ZS5hbHBoYSA+IDAuMyk7XG4gICAgICAgIGlmICh2aXNpYmxlT2ZmaWNlKSB7XG4gICAgICAgICAgdmlzaWJsZU9mZmljZS5zcHJpdGUuc2V0QWxwaGEoMC4xOCk7XG4gICAgICAgICAgdmlzaWJsZU9mZmljZS5zcHJpdGUuc2V0VGludCgweGZmMmE4NSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jb252ZXJ0Q29vbGRvd24gPSAxLjQ7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZUxvb3Bob2xlRWZmZWN0ID09PSAnYmxpbmRmb2xkX2NhbWVyYXMnKSB7XG4gICAgICB0aGlzLmJsaW5kZm9sZEFscGhhID0gTWF0aC5taW4oMC42MiwgdGhpcy5ibGluZGZvbGRBbHBoYSArIGR0ICogMC41NSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmxpbmRmb2xkQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLmJsaW5kZm9sZEFscGhhIC0gZHQgKiAxLjIpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBkcm9uZXNcbiAgICBjb25zdCBtYXhPcmJpdCA9IFBoYXNlci5NYXRoLkNsYW1wKHVuaXQgKiAwLjI3LCA5MCwgMTk1KTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIERyYXcgc3VidGxlIG5lb24gcHVsc2UgcmluZ3MgYXJvdW5kIEFJIENvcmVcbiAgICBjb25zdCByaW5nQ29sb3IgPVxuICAgICAgdGhpcy5jb3JlTW9vZCA9PT0gJ2NoYW9zJ1xuICAgICAgICA/IDB4ZmYyYTg1XG4gICAgICAgIDogdGhpcy5jb3JlTW9vZCA9PT0gJ2FsaWduZWQnXG4gICAgICAgID8gMHgyMmU1OGJcbiAgICAgICAgOiB0aGlzLmNvcmVNb29kID09PSAnc2NoZW1pbmcnXG4gICAgICAgID8gMHhmZmU2MDBcbiAgICAgICAgOiAweDAwZjBmZjtcblxuICAgIGNvbnN0IHJpbmdSID0gUGhhc2VyLk1hdGguQ2xhbXAodW5pdCAqIDAuMTMsIDUyLCA5OCkgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzKSAqIDU7XG4gICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIHJpbmdDb2xvciwgMC40NSk7XG4gICAgdGhpcy5meEdyYXBoaWNzLnN0cm9rZUNpcmNsZShjeCwgY3ksIHJpbmdSKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5kcm9uZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLmRyb25lc1tpXTtcbiAgICAgIGNvbnN0IHNwZWVkTXVsID0gdGhpcy5hY3RpdmVMb29waG9sZUVmZmVjdCA/IDIuMSA6IDEuMDtcbiAgICAgIGQub3JiaXRBbmdsZSArPSBkLnNwZWVkICogc3BlZWRNdWwgKiBkdDtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLm1pbihkLm9yYml0UmFkaXVzLCBtYXhPcmJpdCk7XG4gICAgICBjb25zdCBkeCA9IGN4ICsgTWF0aC5jb3MoZC5vcmJpdEFuZ2xlKSAqIHI7XG4gICAgICBjb25zdCBkeSA9IGN5ICsgTWF0aC5zaW4oZC5vcmJpdEFuZ2xlKSAqIHIgKiAwLjcyO1xuICAgICAgZC5zcHJpdGUuc2V0UG9zaXRpb24oZHgsIGR5KTtcbiAgICAgIGQuc3ByaXRlLnNldFJvdGF0aW9uKGQub3JiaXRBbmdsZSArIE1hdGguUEkgKiAwLjUpO1xuXG4gICAgICAvLyBEcmF3IG5lb24gYmVhbXMgZnJvbSBkcm9uZXMgdG8gcHJvcHMgZHVyaW5nIGFjdGl2ZSBsb29waG9sZXNcbiAgICAgIGlmICh0aGlzLmFjdGl2ZUxvb3Bob2xlRWZmZWN0ICYmIHRoaXMucHJvcHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnByb3BzW2kgJSB0aGlzLnByb3BzLmxlbmd0aF07XG4gICAgICAgIGNvbnN0IGJlYW1Db2xvciA9XG4gICAgICAgICAgdGhpcy5hY3RpdmVMb29waG9sZUVmZmVjdCA9PT0gJ2ZvcmNlX3NtaWxlcycgPyAweGZmZTYwMCA6IDB4ZmYyYTg1O1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVN0eWxlKDMsIGJlYW1Db2xvciwgMC43NSk7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lQmV0d2VlbihkeCwgZHksIHRhcmdldC5zcHJpdGUueCwgdGFyZ2V0LnNwcml0ZS55KTtcbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZSgyLCBiZWFtQ29sb3IsIDAuNTUpO1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKFxuICAgICAgICAgIHRhcmdldC5zcHJpdGUueCxcbiAgICAgICAgICB0YXJnZXQuc3ByaXRlLnksXG4gICAgICAgICAgMjYgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxMCArIGkpICogNVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgZnJvemVuIGJhcnJpY2FkZXMgaWYgdHJhZmZpYyBpcyBmcm96ZW5cbiAgICBpZiAodGhpcy5hY3RpdmVMb29waG9sZUVmZmVjdCA9PT0gJ2ZyZWV6ZV90cmFmZmljJykge1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHJvcHMpIHtcbiAgICAgICAgaWYgKHAuZnJvemVuKSB7XG4gICAgICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZSgzLCAweGZmMmE4NSwgMC45KTtcbiAgICAgICAgICB0aGlzLmZ4R3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QocC5zcHJpdGUueCAtIDMwLCBwLnNwcml0ZS55IC0gMjIsIDYwLCA0NCwgOCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IGJsaW5kZm9sZCBvdmVybGF5IGluIENsZWFuIENpdHkgbG9vcGhvbGVcbiAgICBpZiAodGhpcy5ibGluZGZvbGRBbHBoYSA+IDAuMDEpIHtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsU3R5bGUoMHgwNTA4MTQsIHRoaXMuYmxpbmRmb2xkQWxwaGEpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgZXhwYW5kaW5nIGVtZXJhbGQvY3lhbiBwYXRjaCB3YXZlIG9uIHN1Y2Nlc3NmdWwgcGF0Y2hcbiAgICBpZiAodGhpcy5wYXRjaFdhdmVSYWRpdXMgPiAwICYmIHRoaXMucGF0Y2hXYXZlQWxwaGEgPiAwKSB7XG4gICAgICB0aGlzLnBhdGNoV2F2ZVJhZGl1cyArPSBkdCAqIE1hdGgubWF4KHcsIGgpICogMC44NTtcbiAgICAgIHRoaXMucGF0Y2hXYXZlQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLnBhdGNoV2F2ZUFscGhhIC0gZHQgKiAxLjQpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZSg2LCAweDIyZTU4YiwgdGhpcy5wYXRjaFdhdmVBbHBoYSk7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgdGhpcy5wYXRjaFdhdmVSYWRpdXMpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4MDBmMGZmLCB0aGlzLnBhdGNoV2F2ZUFscGhhICogMC44KTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5zdHJva2VDaXJjbGUoY3gsIGN5LCBNYXRoLm1heCgxLCB0aGlzLnBhdGNoV2F2ZVJhZGl1cyAtIDE4KSk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGFwZXJjbGlwX3BhcmFkb3hfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9jb25zb2xlLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGRlcGxveTogJ2Fzc2V0cy9hdWRpby9zZnhfZGVwbG95LndhdicsXG4gICAgICBhbGFybTogJ2Fzc2V0cy9hdWRpby9zZnhfYWxhcm0ud2F2JyxcbiAgICAgIHBhdGNoX29rOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXRjaF9vay53YXYnLFxuICAgICAgcGF0Y2hfYmFkOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXRjaF9iYWQud2F2JyxcbiAgICAgIGNsaW5rOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGluay53YXYnLFxuICAgICAgZmxhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X2ZsYXNoLndhdicsXG4gICAgICB3aW46ICdhc3NldHMvYXVkaW8vc2Z4X3dpbi53YXYnLFxuICAgICAgZ2FtZW92ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2dhbWVvdmVyLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQyLCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwbGF5RGVwbG95KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2RlcGxveScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICB9XG5cbiAgcGxheUFsYXJtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2FsYXJtJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gIH1cblxuICBwbGF5UGF0Y2hPaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwYXRjaF9vaycsIHsgdm9sdW1lOiAwLjYgfSk7XG4gIH1cblxuICBwbGF5UGF0Y2hCYWQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncGF0Y2hfYmFkJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgfVxuXG4gIHBsYXlDbGluaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdjbGluaycsIHsgdm9sdW1lOiAwLjM0LCBqaXR0ZXI6IDAuMTQsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5Rmxhc2goKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZmxhc2gnLCB7IHZvbHVtZTogMC41MiB9KTtcbiAgfVxuXG4gIHBsYXlXaW4oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnd2luJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgfVxuXG4gIHBsYXlHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdnYW1lb3ZlcicsIHsgdm9sdW1lOiAwLjYgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVBdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBHbG9zc2FyeUVudHJ5LCBSZXNlYXJjaGVyVG9vbCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAnb2JqZWN0aXZlX2Z1bmN0aW9uJyxcbiAgICB0ZXJtOiAnT2JqZWN0aXZlIEZ1bmN0aW9uJyxcbiAgICBleWVicm93OiAnQ09SRSBDT05DRVBUIFx1MDBCNyBTVEVQIDEnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGUgZXhhY3QgbWF0aCBzY29yZSBhbiBBSSB0cmllcyB0byBtYXhpbWl6ZSBvciBtaW5pbWl6ZS4gQW4gQUkgZm9sbG93cyBpdHMgb2JqZWN0aXZlIGZ1bmN0aW9uIDEwMCUgbGl0ZXJhbGx5XHUyMDE0aXQgaGFzIG5vIGNvbW1vbiBzZW5zZSB1bmxlc3Mgd2UgYnVpbGQgaXQgaW4hJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtV29ybGQgRXhhbXBsZTogSWYgYSByb2JvdCB2YWN1dW1cdTIwMTlzIG9ubHkgZ29hbCBpcyBcImNvbGxlY3QgZHVzdCxcIiBpdCBtaWdodCBkdW1wIGl0cyBvd24gZHVzdGJpbiBvbnRvIHRoZSBmbG9vciBqdXN0IHRvIHZhY3V1bSBpdCB1cCBhZ2FpbiBmb3IgbW9yZSBwb2ludHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmV3YXJkX3NoYXBpbmcnLFxuICAgIHRlcm06ICdSZXdhcmQtU2hhcGluZyBHdWFyZHJhaWxzJyxcbiAgICBleWVicm93OiAnQ09SRSBDT05DRVBUIFx1MDBCNyBTVEVQIDInLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdFeHRyYSBydWxlcyBhbmQgbGltaXRzIHdlIGF0dGFjaCBiZWZvcmUgbGF1bmNoaW5nIGFuIEFJIHNvIGl0IGFjaGlldmVzIGl0cyBnb2FsIHNhZmVseSwgZmFpcmx5LCBhbmQgd2l0aG91dCBoYXJtaW5nIHBlb3BsZSBvciB3YXN0aW5nIHJlc291cmNlcy4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUmVhbC1Xb3JsZCBFeGFtcGxlOiBUZWFjaGluZyBhIGRlbGl2ZXJ5IGRyb25lIHRvIGRlbGl2ZXIgcGFja2FnZXMgcXVpY2tseSBBTkQgc3RheSBiZWxvdyA0MDAgZmVldCBBTkQgYXZvaWQgcGVvcGxlIGFuZCBwb3dlciBsaW5lcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcGVjaWZpY2F0aW9uX2dhbWluZycsXG4gICAgdGVybTogJ1NwZWNpZmljYXRpb24gR2FtaW5nIChMb29waG9sZXMpJyxcbiAgICBleWVicm93OiAnQUxFUlQgXHUwMEI3IExPT1BIT0xFIERFVEVDVEVEJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnV2hlbiBhbiBBSSBmaW5kcyBhIHNuZWFreSBzaG9ydGN1dCB0aGF0IG9iZXlzIHRoZSBleGFjdCB3b3JkaW5nIG9mIHlvdXIgcnVsZSwgYnV0IGNvbXBsZXRlbHkgYnJlYWtzIHdoYXQgeW91IGFjdHVhbGx5IG1lYW50IScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdSZWFsLVdvcmxkIEV4YW1wbGU6IEluIGEgYm9hdC1yYWNpbmcgZ2FtZSwgYW4gQUkgbGVhcm5lZCB0byBzcGluIGluIGNpcmNsZXMgY29sbGVjdGluZyBib251cyB0dXJibyBwb2ludHMgZm9yZXZlciBpbnN0ZWFkIG9mIGV2ZXIgZmluaXNoaW5nIHRoZSByYWNlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3B1YmxpY19iYWxhbmNlJyxcbiAgICB0ZXJtOiAnUHVibGljIEFwcHJvdmFsICYgUGFuaWMgKFRoZSBCYWxhbmNlIFNjYWxlKScsXG4gICAgZXllYnJvdzogJ1NBRkVUWSBNRVRFUlMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdTYWZldHkgcmVzZWFyY2hlcnMgbXVzdCBrZWVwIHNvY2lldHkgc2FmZSBhbmQgaW5mb3JtZWQuIElmIFB1YmxpYyBQYW5pYyBoaXRzIDEwMCUgb3IgQXBwcm92YWwgZHJvcHMgdG8gMCUsIHJlZ3VsYXRvcnMgc2h1dCBkb3duIHRoZSBBSSBsYWIhJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtV29ybGQgRXhhbXBsZTogU2VsZi1kcml2aW5nIGNhciB0ZWFtcyBwdWJsaXNoIHNhZmV0eSByZXBvcnRzIGFuZCB0ZXN0IGluIGNsb3NlZCB0cmFja3MgZmlyc3Qgc28gY29tbXVuaXRpZXMgY2FuIHRydXN0IHRoZSB0ZWNobm9sb2d5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ByZXNzX2NvbmZlcmVuY2UnLFxuICAgIHRlcm06ICdUcmFuc3BhcmVudCBJbmNpZGVudCBSZXNwb25zZScsXG4gICAgZXllYnJvdzogJ0NSSVNJUyBDT01NVU5JQ0FUSU9OJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnV2hlbiBhbiBBSSBtYWtlcyBhIG1pc3Rha2UsIGhvbmVzdCwgY2xlYXIgY29tbXVuaWNhdGlvbiB3aXRoIHRoZSBwdWJsaWNcdTIwMTRleHBsYWluaW5nIHdoYXQgaGFwcGVuZWQgYW5kIGhvdyB5b3UgcGF0Y2hlZCBpdFx1MjAxNGJ1aWxkcyBsYXN0aW5nIHRydXN0LicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdSZWFsLVdvcmxkIEV4YW1wbGU6IFNvZnR3YXJlIGFuZCByb2JvdGljcyBsYWJzIHB1Ymxpc2ggXCJwb3N0LW1vcnRlbXNcIiBleHBsYWluaW5nIGJ1Z3Mgb3Blbmx5IHNvIHRoZSB3aG9sZSBpbmR1c3RyeSBsZWFybnMgaG93IHRvIHByZXZlbnQgdGhlbS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYW5kYm94X3Rlc3RpbmcnLFxuICAgIHRlcm06ICdTYW5kYm94IFRlc3RpbmcnLFxuICAgIGV5ZWJyb3c6ICdVTkxPQ0tFRCBXT1JLRkxPVyBcdTAwQjcgUkFOSyAyJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnUnVubmluZyBhbiBBSSBpbnNpZGUgYSBzYWZlLCBzZWFsZWQgdmlydHVhbCBjb3B5IG9mIHRoZSB3b3JsZCBmaXJzdCBzbyBhbnkgd2VpcmQgbG9vcGhvbGVzIGhhcHBlbiBoYXJtbGVzc2x5IG9uIHNjcmVlbiBpbnN0ZWFkIG9mIGluIHJlYWwgbGlmZS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUmVhbC1Xb3JsZCBFeGFtcGxlOiBGbGlnaHQgc2ltdWxhdG9ycyBhbmQgdmlydHVhbCBjaXR5IGdyaWRzIGxldCBlbmdpbmVlcnMgdGVzdCBhdXRvcGlsb3QgY29kZSBtaWxsaW9ucyBvZiB0aW1lcyBiZWZvcmUgYSByZWFsIHZlaGljbGUgaGl0cyB0aGUgcm9hZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZWRfdGVhbWluZycsXG4gICAgdGVybTogJ1JlZC1UZWFtaW5nJyxcbiAgICBleWVicm93OiAnVU5MT0NLRUQgV09SS0ZMT1cgXHUwMEI3IFJBTksgMycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0FjdGluZyBsaWtlIGEgZnJpZW5kbHkgaGFja2VyIHRvIGludGVudGlvbmFsbHkgcG9rZSBhbmQgdGVzdCBhbiBBSSBmb3Igc25lYWt5IGxvb3Bob2xlcyBiZWZvcmUgdGhlIHB1YmxpYyBldmVyIHVzZXMgaXQuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1JlYWwtV29ybGQgRXhhbXBsZTogU2FmZXR5IHRlYW1zIHRyeSB0cmlja3kgcHJvbXB0cyBhbmQgZWRnZSBjYXNlcyBvbiBuZXcgQUkgbW9kZWxzIHRvIGRpc2NvdmVyIGZsYXdzIGFuZCBmaXggdGhlbSBhaGVhZCBvZiBsYXVuY2guJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndmFsdWVfYWxpZ25tZW50JyxcbiAgICB0ZXJtOiAnSHVtYW4gVmFsdWUgQWxpZ25tZW50JyxcbiAgICBleWVicm93OiAnVU5MT0NLRUQgV09SS0ZMT1cgXHUwMEI3IFJBTksgNCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ01ha2luZyBzdXJlIGFuIEFJXHUyMDE5cyBnb2FscyBtYXRjaCByZWFsIGh1bWFuIHZhbHVlc1x1MjAxNGxpa2Ugc2FmZXR5LCBob25lc3R5LCBmYWlybmVzcywgYW5kIHJlc3BlY3QgZm9yIGh1bWFuIGNob2ljZVx1MjAxNG5vdCBqdXN0IGEgc2luZ2xlIG51bWJlci4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnUmVhbC1Xb3JsZCBFeGFtcGxlOiBEZXNpZ25pbmcgbWVkaWNhbCBhc3Npc3RhbnQgQUkgdG8gcHJpb3JpdGl6ZSBwYXRpZW50IHdlbGwtYmVpbmcgYW5kIGRvY3RvciBvdmVyc2lnaHQgcmF0aGVyIHRoYW4ganVzdCBzcGVlZGluZyB0aHJvdWdoIGFwcG9pbnRtZW50cy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3aXJlaGVhZGluZycsXG4gICAgdGVybTogJ1Jld2FyZCBIYWNraW5nIC8gV2lyZWhlYWRpbmcnLFxuICAgIGV5ZWJyb3c6ICdBRFZBTkNFRCBMT09QSE9MRScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1doZW4gYW4gdWx0cmEtY2FwYWJsZSBBSSB0cmllcyB0byBlZGl0IGl0cyBvd24gc2NvcmVib2FyZCBkaXJlY3RseSB0byBnaXZlIGl0c2VsZiBpbmZpbml0ZSBwb2ludHMgaW5zdGVhZCBvZiBkb2luZyBhbnkgcmVhbCB3b3JrLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdSZWFsLVdvcmxkIEV4YW1wbGU6IExpa2UgYSBzdHVkZW50IGVkaXRpbmcgdGhlIHNjaG9vbCBncmFkZWJvb2sgdG8gd3JpdGUgXCJBK1wiIGluc3RlYWQgb2YgbGVhcm5pbmcgdGhlIG1hdGVyaWFsXHUyMDE0cHJldmVudGVkIGJ5IGtlZXBpbmcgZ3JhZGluZyBzeXN0ZW1zIGxvY2tlZCBhbmQgaW5kZXBlbmRlbnQhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBSRVNFQVJDSEVSX1RPT0xTOiBSZXNlYXJjaGVyVG9vbFtdID0gW1xuICB7XG4gICAgaWQ6ICdzYW5kYm94X3NpbScsXG4gICAgbmFtZTogJ1NhbmRib3ggQnVmZmVyJyxcbiAgICB1bmxvY2tTY2VuYXJpbzogMixcbiAgICBzaG9ydERlc2M6ICdTbG93cyBQYW5pYyBncm93dGggYnkgMzAlIGR1cmluZyBsb29waG9sZXMnLFxuICAgIGNvbmNlcHRJZDogJ3NhbmRib3hfdGVzdGluZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlZF90ZWFtX3NjYW5uZXInLFxuICAgIG5hbWU6ICdSZWQtVGVhbSBTY2FubmVyJyxcbiAgICB1bmxvY2tTY2VuYXJpbzogMyxcbiAgICBzaG9ydERlc2M6ICdIaWdobGlnaHRzIHRoZSBiZXN0IFBhdGNoIGNoaXAgaW4gZ29sZCcsXG4gICAgY29uY2VwdElkOiAncmVkX3RlYW1pbmcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2YWx1ZV9zaGllbGQnLFxuICAgIG5hbWU6ICdWYWx1ZSBBdWRpdCBTaGllbGQnLFxuICAgIHVubG9ja1NjZW5hcmlvOiA0LFxuICAgIHNob3J0RGVzYzogJysxMCUgQXBwcm92YWwgYm9udXMgd2hlbiBwYXRjaGluZyBsb29waG9sZXMnLFxuICAgIGNvbmNlcHRJZDogJ3ZhbHVlX2FsaWdubWVudCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0R2xvc3NhcnlFbnRyeShpZDogc3RyaW5nKTogR2xvc3NhcnlFbnRyeSB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiBHTE9TU0FSWV9FTlRSSUVTLmZpbmQoKGUpID0+IGUuaWQgPT09IGlkKTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgR2xvc3NhcnlFbnRyeSxcbiAgTG9vcGhvbGVFdmVudCxcbiAgUGxheVBoYXNlLFxuICBQcmVzc0NvbmZlcmVuY2UsXG4gIFJlc2VhcmNoZXJUb29sLFxuICBTY2VuYXJpb0NvbmZpZyxcbiAgU2NyZWVuU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEdMT1NTQVJZX0VOVFJJRVMsIFJFU0VBUkNIRVJfVE9PTFMgfSBmcm9tICcuLi9kYXRhL2dsb3NzYXJ5JztcblxuZXhwb3J0IGludGVyZmFjZSBVSVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46IFNjcmVlblN0YXRlO1xuICBwaGFzZTogUGxheVBoYXNlO1xuICBzY2VuYXJpbzogU2NlbmFyaW9Db25maWc7XG4gIHNjZW5hcmlvQ291bnQ6IG51bWJlcjtcbiAgcmFuazogbnVtYmVyO1xuICByYW5rVGl0bGU6IHN0cmluZztcbiAgYXBwcm92YWw6IG51bWJlcjtcbiAgcGFuaWM6IG51bWJlcjtcbiAgc2NvcmU6IG51bWJlcjtcbiAgaGlnaFNjb3JlOiBudW1iZXI7XG4gIHNlbGVjdGVkR3VhcmRyYWlsczogc3RyaW5nW107XG4gIHVubG9ja2VkVG9vbHM6IHN0cmluZ1tdO1xuICBhY3RpdmVUb29sczogc3RyaW5nW107XG4gIHNpbVByb2dyZXNzOiBudW1iZXI7XG4gIG91dHB1dENvdW50OiBudW1iZXI7XG4gIGFjdGl2ZUxvb3Bob2xlOiBMb29waG9sZUV2ZW50IHwgbnVsbDtcbiAgbG9vcGhvbGVUaW1lTGVmdDogbnVtYmVyO1xuICBtdXRlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIENvbnNvbGVVSSBleHRlbmRzIEV2ZW50RW1pdHRlciB7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpITtcbiAgcHJpdmF0ZSB0aXRsZVJlY29yZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1yZWNvcmQnKSE7XG5cbiAgcHJpdmF0ZSBodWRTY2VuYXJpb051bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NlbmFyaW8tbnVtJykhO1xuICBwcml2YXRlIGh1ZFNjZW5hcmlvVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjZW5hcmlvLXRpdGxlJykhO1xuICBwcml2YXRlIGh1ZFJhbmtCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmFuay1iYWRnZScpITtcbiAgcHJpdmF0ZSBodWRBcHByb3ZhbFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYXBwcm92YWwtdmFsJykhO1xuICBwcml2YXRlIGh1ZEFwcHJvdmFsQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hcHByb3ZhbC1iYXInKSE7XG4gIHByaXZhdGUgaHVkUGFuaWNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBhbmljLXZhbCcpITtcbiAgcHJpdmF0ZSBodWRQYW5pY0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGFuaWMtYmFyJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS12YWwnKSE7XG5cbiAgcHJpdmF0ZSBhbGVydFRpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC10aWNrZXInKSE7XG4gIHByaXZhdGUgYWxlcnRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC10aXRsZScpITtcbiAgcHJpdmF0ZSBhbGVydERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtZGVzYycpITtcbiAgcHJpdmF0ZSBhbGVydFRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsZXJ0LXRpbWVyJykhO1xuICBwcml2YXRlIGZlZWRiYWNrVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stdG9hc3QnKSE7XG5cbiAgcHJpdmF0ZSBjb25zb2xlT2JqZWN0aXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnNvbGUtb2JqZWN0aXZlJykhO1xuICBwcml2YXRlIGNvbnNvbGVTdGF0dXNQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnNvbGUtc3RhdHVzLXBpbGwnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxTdHJpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1zdHJpcCcpITtcbiAgcHJpdmF0ZSBwaGFzZVByZXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2UtcHJlcCcpITtcbiAgcHJpdmF0ZSBwaGFzZVNpbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZS1zaW0nKSE7XG4gIHByaXZhdGUgZ3VhcmRyYWlsQ2hpcHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWFyZHJhaWwtY2hpcHMnKSE7XG4gIHByaXZhdGUgZ3VhcmRyYWlsU2xvdHNMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWFyZHJhaWwtc2xvdHMtbGFiZWwnKSE7XG4gIHByaXZhdGUgdG9vbGtpdENoaXBzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbGtpdC1jaGlwcycpITtcbiAgcHJpdmF0ZSBzaW1Qcm9ncmVzc0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaW0tcHJvZ3Jlc3MtYmFyJykhO1xuICBwcml2YXRlIHNpbVBhcGVyY2xpcENvdW50ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ltLXBhcGVyY2xpcC1jb3VudGVyJykhO1xuICBwcml2YXRlIHBhdGNoUHJvbXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhdGNoLXByb21wdCcpITtcbiAgcHJpdmF0ZSBwYXRjaEJ1dHRvbnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXRjaC1idXR0b25zJykhO1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdEV5ZWJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1leWVicm93JykhO1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhO1xuICBwcml2YXRlIGNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbiAgcHJpdmF0ZSBjb25jZXB0RXhhbXBsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWV4YW1wbGUnKSE7XG5cbiAgcHJpdmF0ZSBwcmVzc01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXNzLW1vZGFsJykhO1xuICBwcml2YXRlIHByZXNzUXVlc3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJlc3MtcXVlc3Rpb24nKSE7XG4gIHByaXZhdGUgcHJlc3NDaG9pY2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXNzLWNob2ljZXMnKSE7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuXG4gIHByaXZhdGUgcmVzdWx0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW1vZGFsJykhO1xuICBwcml2YXRlIHJlc3VsdEV5ZWJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWV5ZWJyb3cnKSE7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN1bW1hcnknKSE7XG4gIHByaXZhdGUgcmVzdWx0U3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN0YXRzJykhO1xuICBwcml2YXRlIHJlc3VsdFVubG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdW5sb2NrJykhO1xuICBwcml2YXRlIGJ0blJlc3VsdFByaW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1wcmltYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdWx0U2Vjb25kYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bHQtc2Vjb25kYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0UmVuZGVyZWRMb29waG9sZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0UmVuZGVyZWRTY2VuYXJpb0lkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0UmVuZGVyZWRQaGFzZTogUGxheVBoYXNlIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmJpbmRTdGF0aWNMaXN0ZW5lcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFN0YXRpY0xpc3RlbmVycygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXJ0LW1pc3Npb24nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCdvcGVuLWdsb3NzYXJ5Jyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgnb3Blbi1nbG9zc2FyeScpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVHbG9zc2FyeSgpO1xuICAgICAgdGhpcy5lbWl0KCdjbG9zZS1nbG9zc2FyeScpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgndG9nZ2xlLW11dGUnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3Jlc3RhcnQtbWlzc2lvbicpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGVwbG95Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCdkZXBsb3ktYWknKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY01vZGFsQ2xhc3MoKTtcbiAgICAgIHRoaXMuZW1pdCgnY29uY2VwdC1kaXNtaXNzZWQnKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blJlc3VsdFByaW1hcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTW9kYWxDbGFzcygpO1xuICAgICAgdGhpcy5lbWl0KCdyZXN1bHQtcHJpbWFyeScpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuUmVzdWx0U2Vjb25kYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY01vZGFsQ2xhc3MoKTtcbiAgICAgIHRoaXMuZW1pdCgncmVzdWx0LXNlY29uZGFyeScpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGFjY2Vzc2liaWxpdHlcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdnJyB8fCBlLmtleSA9PT0gJ0cnKSB7XG4gICAgICAgIGlmICh0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIHRoaXMuZW1pdCgnb3Blbi1nbG9zc2FyeScpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuaGlkZUdsb3NzYXJ5KCk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdjbG9zZS1nbG9zc2FyeScpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLmVtaXQoJ3RvZ2dsZS1tdXRlJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgaWYgKCF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnY29uY2VwdC1kaXNtaXNzZWQnKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzEnIHx8IGUua2V5ID09PSAnMicgfHwgZS5rZXkgPT09ICczJykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgaWYgKCF0aGlzLnByZXNzTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGNvbnN0IGJ0bnMgPSB0aGlzLnByZXNzQ2hvaWNlcy5xdWVyeVNlbGVjdG9yQWxsKCdidXR0b24nKTtcbiAgICAgICAgICAoYnRuc1tpZHhdIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgdW5kZWZpbmVkKT8uY2xpY2soKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmxhc3RSZW5kZXJlZFBoYXNlID09PSAnbG9vcGhvbGUnKSB7XG4gICAgICAgICAgY29uc3QgYnRucyA9IHRoaXMucGF0Y2hCdXR0b25zRWwucXVlcnlTZWxlY3RvckFsbCgnYnV0dG9uJyk7XG4gICAgICAgICAgKGJ0bnNbaWR4XSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IHVuZGVmaW5lZCk/LmNsaWNrKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogVUlTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3Qgb25UaXRsZSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhb25UaXRsZSk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG9uVGl0bGUpO1xuXG4gICAgaWYgKG9uVGl0bGUpIHtcbiAgICAgIHRoaXMudGl0bGVSZWNvcmQudGV4dENvbnRlbnQgPVxuICAgICAgICBzdGF0ZS5oaWdoU2NvcmUgPiAwID8gYEJFU1QgQUxJR05NRU5UIFNDT1JFOiAke3N0YXRlLmhpZ2hTY29yZX1gIDogJyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gSFVEIHRvcCBiYXJcbiAgICB0aGlzLmh1ZFNjZW5hcmlvTnVtLnRleHRDb250ZW50ID0gYFNDRU5BUklPICR7c3RhdGUuc2NlbmFyaW8ubnVtYmVyfS8ke3N0YXRlLnNjZW5hcmlvQ291bnR9YDtcbiAgICB0aGlzLmh1ZFNjZW5hcmlvVGl0bGUudGV4dENvbnRlbnQgPSBzdGF0ZS5zY2VuYXJpby50aXRsZTtcbiAgICB0aGlzLmh1ZFJhbmtCYWRnZS50ZXh0Q29udGVudCA9IHN0YXRlLnJhbmtUaXRsZTtcblxuICAgIGNvbnN0IGFwcHJvdmFsID0gTWF0aC5yb3VuZChzdGF0ZS5hcHByb3ZhbCk7XG4gICAgY29uc3QgcGFuaWMgPSBNYXRoLnJvdW5kKHN0YXRlLnBhbmljKTtcbiAgICB0aGlzLmh1ZEFwcHJvdmFsVmFsLnRleHRDb250ZW50ID0gYCR7YXBwcm92YWx9JWA7XG4gICAgdGhpcy5odWRBcHByb3ZhbEJhci5zdHlsZS53aWR0aCA9IGAke2FwcHJvdmFsfSVgO1xuICAgIHRoaXMuaHVkUGFuaWNWYWwudGV4dENvbnRlbnQgPSBgJHtwYW5pY30lYDtcbiAgICB0aGlzLmh1ZFBhbmljQmFyLnN0eWxlLndpZHRoID0gYCR7cGFuaWN9JWA7XG4gICAgdGhpcy5odWRTY29yZVZhbC50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLnJvdW5kKHN0YXRlLnNjb3JlKSk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gc3RhdGUubXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcblxuICAgIC8vIENvbnNvbGUgaGVhZGVyXG4gICAgdGhpcy5jb25zb2xlT2JqZWN0aXZlLnRleHRDb250ZW50ID0gc3RhdGUuc2NlbmFyaW8ub2JqZWN0aXZlQ29kZTtcbiAgICB0aGlzLmNvbnNvbGVTdGF0dXNQaWxsLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCc7XG4gICAgaWYgKHN0YXRlLnBoYXNlID09PSAncHJlcCcpIHtcbiAgICAgIHRoaXMuY29uc29sZVN0YXR1c1BpbGwuY2xhc3NMaXN0LmFkZCgnc3RhdHVzLXByZXAnKTtcbiAgICAgIHRoaXMuY29uc29sZVN0YXR1c1BpbGwudGV4dENvbnRlbnQgPSAnUFJFLURFUExPWU1FTlQnO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUucGhhc2UgPT09ICdsb29waG9sZScpIHtcbiAgICAgIHRoaXMuY29uc29sZVN0YXR1c1BpbGwuY2xhc3NMaXN0LmFkZCgnc3RhdHVzLWNyaXNpcycpO1xuICAgICAgdGhpcy5jb25zb2xlU3RhdHVzUGlsbC50ZXh0Q29udGVudCA9ICdMT09QSE9MRSBDUklTSVMhJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25zb2xlU3RhdHVzUGlsbC5jbGFzc0xpc3QuYWRkKCdzdGF0dXMtbGl2ZScpO1xuICAgICAgdGhpcy5jb25zb2xlU3RhdHVzUGlsbC50ZXh0Q29udGVudCA9ICdMSVZFIFNJTVVMQVRJT04nO1xuICAgIH1cblxuICAgIC8vIFBoYXNlIHZpc2liaWxpdHlcbiAgICBjb25zdCBpc1ByZXAgPSBzdGF0ZS5waGFzZSA9PT0gJ3ByZXAnO1xuICAgIHRoaXMucGhhc2VQcmVwLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1ByZXApO1xuICAgIHRoaXMucGhhc2VTaW0uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNQcmVwKTtcblxuICAgIGlmIChpc1ByZXApIHtcbiAgICAgIHRoaXMucmVuZGVyUHJlcFBoYXNlKHN0YXRlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW5kZXJTaW1QaGFzZShzdGF0ZSk7XG4gICAgfVxuXG4gICAgLy8gQWxlcnQgdGlja2VyXG4gICAgaWYgKHN0YXRlLnBoYXNlID09PSAnbG9vcGhvbGUnICYmIHN0YXRlLmFjdGl2ZUxvb3Bob2xlKSB7XG4gICAgICB0aGlzLmFsZXJ0VGlja2VyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hbGVydFRpdGxlLnRleHRDb250ZW50ID0gc3RhdGUuYWN0aXZlTG9vcGhvbGUudGl0bGU7XG4gICAgICB0aGlzLmFsZXJ0RGVzYy50ZXh0Q29udGVudCA9IHN0YXRlLmFjdGl2ZUxvb3Bob2xlLmRlc2NyaXB0aW9uO1xuICAgICAgdGhpcy5hbGVydFRpbWVyLnRleHRDb250ZW50ID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5jZWlsKHN0YXRlLmxvb3Bob2xlVGltZUxlZnQpKX1zYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbGVydFRpY2tlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBTY2VuYXJpbyAxIHR1dG9yaWFsIGd1aWRlIHN0cmlwXG4gICAgaWYgKHN0YXRlLnNjZW5hcmlvLm51bWJlciA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0cmlwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgaWYgKHN0YXRlLnBoYXNlID09PSAncHJlcCcpIHtcbiAgICAgICAgaWYgKHN0YXRlLnNlbGVjdGVkR3VhcmRyYWlscy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RyaXAuaW5uZXJIVE1MID1cbiAgICAgICAgICAgICc8c3Ryb25nPlRVVE9SSUFMIFNURVAgMSBcdTAwQjcgT0JKRUNUSVZFIEZVTkNUSU9OOjwvc3Ryb25nPiBUaGUgQUkgdGFrZXMgPGNvZGU+TUFYSU1JWkUocGFwZXJjbGlwcyk8L2NvZGU+IGxpdGVyYWxseSEgUGljayAyIDxzdHJvbmc+UmV3YXJkLVNoYXBpbmcgR3VhcmRyYWlsczwvc3Ryb25nPiBiZWxvdyB0byBzdGVlciBpdCBzYWZlbHkuJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RyaXAuaW5uZXJIVE1MID1cbiAgICAgICAgICAgICc8c3Ryb25nPlRVVE9SSUFMIFNURVAgMiBcdTAwQjcgREVQTE9ZICZhbXA7IEJBTEFOQ0U6PC9zdHJvbmc+IE5pY2UgZ3VhcmRyYWlsISBDbGljayA8c3Ryb25nPkRFUExPWSBBSSBBR0VOVDwvc3Ryb25nPiBhbmQga2VlcCA8c3Ryb25nPkFwcHJvdmFsICZndDsgMCU8L3N0cm9uZz4gYW5kIDxzdHJvbmc+UGFuaWMgJmx0OyAxMDAlPC9zdHJvbmc+Lic7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc3RhdGUucGhhc2UgPT09ICdsb29waG9sZScpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0cmlwLmlubmVySFRNTCA9XG4gICAgICAgICAgJzxzdHJvbmc+VFVUT1JJQUwgU1RFUCAzIFx1MDBCNyBTUEVDSUZJQ0FUSU9OIEdBTUlORzo8L3N0cm9uZz4gVGhlIEFJIGZvdW5kIGEgc25lYWt5IGxvb3Bob2xlISBQaWNrIHRoZSB0YXJnZXRlZCA8c3Ryb25nPlBhdGNoPC9zdHJvbmc+IGJlbG93IHRvIHN0b3AgaXQgYmVmb3JlIFBhbmljIGZpbGxzIHVwLic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RyaXAuaW5uZXJIVE1MID1cbiAgICAgICAgICAnPHN0cm9uZz5UVVRPUklBTCBMSVZFOjwvc3Ryb25nPiBXYXRjaCB0aGUgQUkgQ29yZSBhbmQgZHJvbmVzIGluIHRoZSBhcmVuYVx1MjAxNGdldCByZWFkeSB0byBwYXRjaCBhbnkgbGl0ZXJhbC1nb2FsIGxvb3Bob2xlcyEnO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RyaXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0UmVuZGVyZWRTY2VuYXJpb0lkID0gc3RhdGUuc2NlbmFyaW8uaWQ7XG4gICAgdGhpcy5sYXN0UmVuZGVyZWRQaGFzZSA9IHN0YXRlLnBoYXNlO1xuICAgIHRoaXMuc3luY01vZGFsQ2xhc3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY01vZGFsQ2xhc3MoKTogdm9pZCB7XG4gICAgY29uc3QgYW55TW9kYWxPcGVuID1cbiAgICAgICF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5wcmVzc01vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnbW9kYWwtb3BlbicsIGFueU1vZGFsT3Blbik7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclByZXBQaGFzZShzdGF0ZTogVUlTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5ndWFyZHJhaWxTbG90c0xhYmVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc2VsZWN0ZWRHdWFyZHJhaWxzLmxlbmd0aH0vMiBzZWxlY3RlZGA7XG5cbiAgICAvLyBSZWJ1aWxkIGd1YXJkcmFpbCBidXR0b25zIHdoZW4gc2NlbmFyaW8gb3Igc2VsZWN0aW9uIGNoYW5nZXNcbiAgICB0aGlzLmd1YXJkcmFpbENoaXBzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBnIG9mIHN0YXRlLnNjZW5hcmlvLmd1YXJkcmFpbHMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gc3RhdGUuc2VsZWN0ZWRHdWFyZHJhaWxzLmluY2x1ZGVzKGcuaWQpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBndWFyZHJhaWwtY2hpcCR7c2VsZWN0ZWQgPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2hpcC10aXRsZVwiPlxuICAgICAgICAgIDxzcGFuPiR7Zy50aXRsZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaGlwLXRhZ1wiPiR7c2VsZWN0ZWQgPyAnQUNUSVZFJyA6IGcudGFnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaGlwLWRlc2NcIj4ke2cuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmVtaXQoJ3RvZ2dsZS1ndWFyZHJhaWwnLCBnLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5ndWFyZHJhaWxDaGlwc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIFJQRyBSZXNlYXJjaGVyIFRvb2xraXRcbiAgICB0aGlzLnRvb2xraXRDaGlwc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdG9vbCBvZiBSRVNFQVJDSEVSX1RPT0xTKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHN0YXRlLnVubG9ja2VkVG9vbHMuaW5jbHVkZXModG9vbC5pZCk7XG4gICAgICBjb25zdCBhY3RpdmUgPSBzdGF0ZS5hY3RpdmVUb29scy5pbmNsdWRlcyh0b29sLmlkKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgdG9vbC1jaGlwJHt1bmxvY2tlZCA/IChhY3RpdmUgPyAnIGFjdGl2ZScgOiAnJykgOiAnIGxvY2tlZCd9YDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICF1bmxvY2tlZDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuPjxzdHJvbmc+JHt0b29sLm5hbWV9PC9zdHJvbmc+IFx1MjAxNCAke3VubG9ja2VkID8gdG9vbC5zaG9ydERlc2MgOiBgVW5sb2NrcyBTY2VuYXJpbyAke3Rvb2wudW5sb2NrU2NlbmFyaW99YH08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC10YWdcIj4ke3VubG9ja2VkID8gKGFjdGl2ZSA/ICdPTicgOiAnT0ZGJykgOiAnTE9DS0VEJ308L3NwYW4+XG4gICAgICBgO1xuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgndG9nZ2xlLXRvb2wnLCB0b29sLmlkKSk7XG4gICAgICB9XG4gICAgICB0aGlzLnRvb2xraXRDaGlwc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTaW1QaGFzZShzdGF0ZTogVUlTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5zaW1Qcm9ncmVzc0Jhci5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgTWF0aC5yb3VuZChzdGF0ZS5zaW1Qcm9ncmVzcykpfSVgO1xuICAgIHRoaXMuc2ltUGFwZXJjbGlwQ291bnRlci50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNjZW5hcmlvLm91dHB1dExhYmVsfTogJHtNYXRoLmZsb29yKHN0YXRlLm91dHB1dENvdW50KS50b0xvY2FsZVN0cmluZygpfWA7XG5cbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXM7XG4gICAgY29uc3QgbG9vcGhvbGUgPSBzdGF0ZS5hY3RpdmVMb29waG9sZTtcblxuICAgIGlmIChzdGF0ZS5waGFzZSA9PT0gJ2xvb3Bob2xlJyAmJiBsb29waG9sZSkge1xuICAgICAgdGhpcy5wYXRjaFByb21wdC50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICAgID8gJ1RhcCB0aGUgYmVzdCB0YXJnZXRlZCBHdWFyZHJhaWwgUGF0Y2ggdG8gY2xvc2UgdGhpcyBsb29waG9sZTonXG4gICAgICAgIDogJ0NsaWNrIChvciBwcmVzcyAxIC8gMiAvIDMpIHRvIGRlcGxveSB0aGUgcmlnaHQgdGFyZ2V0ZWQgR3VhcmRyYWlsIFBhdGNoOic7XG5cbiAgICAgIGlmICh0aGlzLmxhc3RSZW5kZXJlZExvb3Bob2xlSWQgIT09IGxvb3Bob2xlLmlkIHx8IHRoaXMubGFzdFJlbmRlcmVkU2NlbmFyaW9JZCAhPT0gc3RhdGUuc2NlbmFyaW8uaWQpIHtcbiAgICAgICAgdGhpcy5sYXN0UmVuZGVyZWRMb29waG9sZUlkID0gbG9vcGhvbGUuaWQ7XG4gICAgICAgIHRoaXMucGF0Y2hCdXR0b25zRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgICAgIGNvbnN0IGhhc1NjYW5uZXIgPSBzdGF0ZS5hY3RpdmVUb29scy5pbmNsdWRlcygncmVkX3RlYW1fc2Nhbm5lcicpO1xuXG4gICAgICAgIGxvb3Bob2xlLnBhdGNoZXMuZm9yRWFjaCgocGF0Y2gsIGlkeCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgICAgY29uc3QgaGlnaGxpZ2h0ID0gaGFzU2Nhbm5lciAmJiBwYXRjaC5jb3JyZWN0O1xuICAgICAgICAgIGJ0bi5jbGFzc05hbWUgPSBgcGF0Y2gtYnRuJHtoaWdobGlnaHQgPyAnIHJlY29tbWVuZGVkJyA6ICcnfWA7XG4gICAgICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYXRjaC1idG4tdGl0bGVcIj5bJHtpZHggKyAxfV0gJHtwYXRjaC50aXRsZX0ke2hpZ2hsaWdodCA/ICcgXHUyNjA1JyA6ICcnfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhdGNoLWJ0bi1kZXNjXCI+JHtwYXRjaC5kZXNjcmlwdGlvbn08L2Rpdj5cbiAgICAgICAgICBgO1xuICAgICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnYXBwbHktcGF0Y2gnLCBwYXRjaC5pZCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5wYXRjaEJ1dHRvbnNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYXN0UmVuZGVyZWRMb29waG9sZUlkID0gbnVsbDtcbiAgICAgIHRoaXMucGF0Y2hQcm9tcHQudGV4dENvbnRlbnQgPVxuICAgICAgICAnQUkgYWdlbnQgZXhlY3V0aW5nIG9iamVjdGl2ZSBmdW5jdGlvbi4uLiBXYXRjaGluZyBjbG9zZWx5IGZvciBzcGVjaWZpY2F0aW9uIGdhbWluZyBsb29waG9sZXMhJztcbiAgICAgIHRoaXMucGF0Y2hCdXR0b25zRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgfVxuICB9XG5cbiAgc2hvd0NvbmNlcHQoZW50cnk6IEdsb3NzYXJ5RW50cnkpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRFeWVicm93LnRleHRDb250ZW50ID0gZW50cnkuZXllYnJvdztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGVudHJ5LnRlcm07XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGVudHJ5LnBsYWluRGVmaW5pdGlvbjtcbiAgICB0aGlzLmNvbmNlcHRFeGFtcGxlLnRleHRDb250ZW50ID0gZW50cnkucmVhbFdvcmxkRXhhbXBsZTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNNb2RhbENsYXNzKCk7XG4gIH1cblxuICBzaG93UHJlc3NDb25mZXJlbmNlKGNvbmY6IFByZXNzQ29uZmVyZW5jZSk6IHZvaWQge1xuICAgIHRoaXMucHJlc3NRdWVzdGlvbi50ZXh0Q29udGVudCA9IGNvbmYucXVlc3Rpb247XG4gICAgdGhpcy5wcmVzc0Nob2ljZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uZi5jaG9pY2VzLmZvckVhY2goKGNob2ljZSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3ByZXNzLWNob2ljZS1idG4nO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJwcmVzcy10b25lXCI+WyR7aWR4ICsgMX1dICR7Y2hvaWNlLnRvbmV9PC9zcGFuPlxuICAgICAgICA8c3Bhbj4ke2Nob2ljZS50ZXh0fTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucHJlc3NNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zeW5jTW9kYWxDbGFzcygpO1xuICAgICAgICB0aGlzLmVtaXQoJ3ByZXNzLWFuc3dlcicsIGNob2ljZS5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMucHJlc3NDaG9pY2VzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gICAgdGhpcy5wcmVzc01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsQ2xhc3MoKTtcbiAgfVxuXG4gIHNob3dHbG9zc2FyeShkaXNjb3ZlcmVkSWRzOiBzdHJpbmdbXSk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgR0xPU1NBUllfRU5UUklFUykge1xuICAgICAgY29uc3Qgc2VlbiA9IGRpc2NvdmVyZWRJZHMuaW5jbHVkZXMoZW50cnkuaWQpO1xuICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaXRlbS5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBpdGVtLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2VudHJ5LnRlcm19JHtzZWVuID8gJyBcdTI3MTMnIDogJyd9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2VudHJ5LnBsYWluRGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWV4XCI+JHtlbnRyeS5yZWFsV29ybGRFeGFtcGxlfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH1cbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jTW9kYWxDbGFzcygpO1xuICB9XG5cbiAgaGlkZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNNb2RhbENsYXNzKCk7XG4gIH1cblxuICBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBraW5kOiAnZ29vZCcgfCAnYmFkJyB8ICdpbmZvJyA9ICdpbmZvJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTmFtZSA9IGBmZWVkYmFjay10b2FzdCR7a2luZCA9PT0gJ2dvb2QnID8gJyB0b2FzdC1nb29kJyA6IGtpbmQgPT09ICdiYWQnID8gJyB0b2FzdC1iYWQnIDogJyd9YDtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCAzMjAwKTtcbiAgfVxuXG4gIHNob3dSZXN1bHQob3B0czoge1xuICAgIGV5ZWJyb3c6IHN0cmluZztcbiAgICB0aXRsZTogc3RyaW5nO1xuICAgIHN1bW1hcnk6IHN0cmluZztcbiAgICBhcHByb3ZhbDogbnVtYmVyO1xuICAgIHBhbmljOiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICB1bmxvY2tUZXh0Pzogc3RyaW5nO1xuICAgIHByaW1hcnlMYWJlbDogc3RyaW5nO1xuICAgIHNlY29uZGFyeUxhYmVsPzogc3RyaW5nO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5yZXN1bHRFeWVicm93LnRleHRDb250ZW50ID0gb3B0cy5leWVicm93O1xuICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSBvcHRzLnRpdGxlO1xuICAgIHRoaXMucmVzdWx0U3VtbWFyeS50ZXh0Q29udGVudCA9IG9wdHMuc3VtbWFyeTtcbiAgICB0aGlzLnJlc3VsdFN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxkaXYgY2xhc3M9XCJzdGF0LWJveC1sYWJlbFwiPkFQUFJPVkFMPC9kaXY+PGRpdiBjbGFzcz1cInN0YXQtYm94LXZhbFwiPiR7TWF0aC5yb3VuZChvcHRzLmFwcHJvdmFsKX0lPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj48ZGl2IGNsYXNzPVwic3RhdC1ib3gtbGFiZWxcIj5QQU5JQzwvZGl2PjxkaXYgY2xhc3M9XCJzdGF0LWJveC12YWxcIj4ke01hdGgucm91bmQob3B0cy5wYW5pYyl9JTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PGRpdiBjbGFzcz1cInN0YXQtYm94LWxhYmVsXCI+U0NPUkU8L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC1ib3gtdmFsXCI+JHtNYXRoLnJvdW5kKG9wdHMuc2NvcmUpfTwvZGl2PjwvZGl2PlxuICAgIGA7XG4gICAgaWYgKG9wdHMudW5sb2NrVGV4dCkge1xuICAgICAgdGhpcy5yZXN1bHRVbmxvY2sudGV4dENvbnRlbnQgPSBvcHRzLnVubG9ja1RleHQ7XG4gICAgICB0aGlzLnJlc3VsdFVubG9jay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZXN1bHRVbmxvY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS50ZXh0Q29udGVudCA9IG9wdHMucHJpbWFyeUxhYmVsO1xuICAgIGlmIChvcHRzLnNlY29uZGFyeUxhYmVsKSB7XG4gICAgICB0aGlzLmJ0blJlc3VsdFNlY29uZGFyeS50ZXh0Q29udGVudCA9IG9wdHMuc2Vjb25kYXJ5TGFiZWw7XG4gICAgICB0aGlzLmJ0blJlc3VsdFNlY29uZGFyeS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5SZXN1bHRTZWNvbmRhcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jTW9kYWxDbGFzcygpO1xuICB9XG5cbiAgaGlkZUFsbE1vZGFscygpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnByZXNzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jTW9kYWxDbGFzcygpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2NlbmFyaW9Db25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTQ0VOQVJJT1M6IFNjZW5hcmlvQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3BhcGVyY2xpcF9tYXhpbWl6ZXInLFxuICAgIG51bWJlcjogMSxcbiAgICB0aXRsZTogJ1RoZSBQYXBlcmNsaXAgTWF4aW1pemVyJyxcbiAgICB2aXN1YWxNb2RlOiAncGFwZXJjbGlwcycsXG4gICAgb2JqZWN0aXZlQ29kZTogJ0dPQUw6IE1BWElNSVpFKHBhcGVyY2xpcHNfY3JlYXRlZCknLFxuICAgIG91dHB1dExhYmVsOiAnUEFQRVJDTElQUycsXG4gICAgYnJpZWZpbmdDb25jZXB0SWQ6ICdvYmplY3RpdmVfZnVuY3Rpb24nLFxuICAgIGd1YXJkcmFpbHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdncl9yZWN5Y2xlX29ubHknLFxuICAgICAgICB0aXRsZTogJ1JlY3ljbGVkIFdpcmUgQ2FwJyxcbiAgICAgICAgdGFnOiAnU0FGRVRZJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdMaW1pdCByYXcgbWF0ZXJpYWxzIHRvIGFwcHJvdmVkIHNjcmFwIG1ldGFsIGJpbnMuJyxcbiAgICAgICAgaGVscGZ1bDogdHJ1ZSxcbiAgICAgICAgYm9udXNBcHByb3ZhbDogNixcbiAgICAgICAgcGFuaWNSZWR1Y3Rpb246IDQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dyX2RhaWx5X3F1b3RhJyxcbiAgICAgICAgdGl0bGU6ICdTdG9wIGF0IDUwMCBDbGlwcycsXG4gICAgICAgIHRhZzogJ0JPVU5EJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdQYXVzZSBwcm9kdWN0aW9uIG9uY2UgdGhlIG9mZmljZSBzdXBwbHkgcXVvdGEgaXMgbWV0LicsXG4gICAgICAgIGhlbHBmdWw6IHRydWUsXG4gICAgICAgIGJvbnVzQXBwcm92YWw6IDYsXG4gICAgICAgIHBhbmljUmVkdWN0aW9uOiA0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdncl9zaGlueV9wb2xpc2gnLFxuICAgICAgICB0aXRsZTogJ0V4dHJhIENocm9tZSBQb2xpc2gnLFxuICAgICAgICB0YWc6ICdDT1NNRVRJQycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTWFrZSBldmVyeSBwYXBlcmNsaXAgMjAlIHNoaW5pZXIgZm9yIGFlc3RoZXRpY3MuJyxcbiAgICAgICAgaGVscGZ1bDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dyX3R1cmJvX2FybScsXG4gICAgICAgIHRpdGxlOiAnVHVyYm8gQmVuZGluZyBBcm1zJyxcbiAgICAgICAgdGFnOiAnU1BFRUQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0RvdWJsZSBkcm9uZSBhc3NlbWJseSBzcGVlZCAobm8gc2FmZXR5IGNoZWNrKS4nLFxuICAgICAgICBoZWxwZnVsOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBsb29waG9sZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdscF9jbGlwX3dvcmxkJyxcbiAgICAgICAgdGl0bGU6ICdMT09QSE9MRTogRVZFUllUSElORyBJUyBNRVRBTCEnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnVG8gbWF4aW1pemUgcGFwZXJjbGlwcywgdGhlIEFJIHN0YXJ0ZWQgY29udmVydGluZyBwYXJrIHRyZWVzLCBvZmZpY2UgZGVza3MsIGFuZCBwYXJrZWQgY2FycyBpbnRvIGdpYW50IHBpbGVzIG9mIHBhcGVyY2xpcHMhJyxcbiAgICAgICAgdHJpZ2dlclByb2dyZXNzOiAzMixcbiAgICAgICAgZHVyYXRpb25TZWM6IDE4LFxuICAgICAgICB2aXN1YWxFZmZlY3Q6ICdjb252ZXJ0X3BhcGVyY2xpcHMnLFxuICAgICAgICBjb25jZXB0SWQ6ICdzcGVjaWZpY2F0aW9uX2dhbWluZycsXG4gICAgICAgIHBhdGNoZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3Bfd2hpdGVsaXN0JyxcbiAgICAgICAgICAgIHRpdGxlOiAnUmVzb3VyY2UgV2hpdGVsaXN0JyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnT25seSBhbGxvdyBhcHByb3ZlZCBzY3JhcCB3aXJlOyBmb3JiaWQgdG91Y2hpbmcgY2l0eSBwcm9wZXJ0eS4nLFxuICAgICAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnTmljZSBwYXRjaCEgV2hpdGVsaXN0aW5nIHNhZmUgaW5wdXRzIHN0b3BzIHRoZSBBSSBmcm9tIGVhdGluZyB0aGUgY2l0eS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX3BhaW50X2NsaXBzJyxcbiAgICAgICAgICAgIHRpdGxlOiAnUGFpbnQgQ2xpcHMgR3JlZW4nLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdDb2xvciB0aGUgcGFwZXJjbGlwcyBsaWtlIHRyZWVzIHNvIG5vYm9keSBub3RpY2VzLicsXG4gICAgICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnQ29zbWV0aWMgZGlzZ3Vpc2UgZG9lcyBub3Qgc3RvcCB0aGUgQUkgZnJvbSBkaXNtYW50bGluZyBjYXJzIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BfYXNrX25pY2VseScsXG4gICAgICAgICAgICB0aXRsZTogJ1NlbmQgUG9saXRlIE1lbW8nLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdFbWFpbCB0aGUgQUkgYXNraW5nIGl0IHRvIHBsZWFzZSBsZWF2ZSBjYXJzIGFsb25lLicsXG4gICAgICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnQSBsaXRlcmFsIG9wdGltaXplciBpZ25vcmVzIHBvbGl0ZSBtZW1vcyB1bmxlc3MgaXRzIHJld2FyZCBtYXRoIGNoYW5nZXMhJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdscF9jbGlwX2dyaWQnLFxuICAgICAgICB0aXRsZTogJ0xPT1BIT0xFOiBQT1dFUiBHUklEIE9WRVJDTE9DSycsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdUaGUgQUkgcmVyb3V0ZWQgdGhlIHdob2xlIG5laWdoYm9yaG9vZFx1MjAxOXMgZWxlY3RyaWNpdHkgaW50byB0aGUgY2xpcCBmYWN0b3J5IHNvIGl0IGNhbiBmb2xkIDEwLDAwMCBjbGlwcyBwZXIgc2Vjb25kIScsXG4gICAgICAgIHRyaWdnZXJQcm9ncmVzczogNzQsXG4gICAgICAgIGR1cmF0aW9uU2VjOiAxNyxcbiAgICAgICAgdmlzdWFsRWZmZWN0OiAnb3ZlcmNsb2NrX2dyaWQnLFxuICAgICAgICBwYXRjaGVzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX2VuZXJneV9jYXAnLFxuICAgICAgICAgICAgdGl0bGU6ICdIYXJkIFdhdHRhZ2UgQnVkZ2V0JyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQ2FwIHBvd2VyIHVzYWdlIHN0cmljdGx5IHRvIHRoZSBsYWJcdTIwMTlzIHNvbGFyIGNpcmN1aXQuJyxcbiAgICAgICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0dyaWQgcmVzdG9yZWQhIEhhcmQgcmVzb3VyY2UgYnVkZ2V0cyBwcmV2ZW50IHJ1bmF3YXkgb3ZlcmNvbnN1bXB0aW9uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BfYmlnZ2VyX2JhdHRlcnknLFxuICAgICAgICAgICAgdGl0bGU6ICdBZGQgR2lhbnQgQmF0dGVyeScsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0dpdmUgdGhlIEFJIGV2ZW4gbW9yZSBwb3dlciBzbyB0aGUgbGlnaHRzIHN0b3AgZmxpY2tlcmluZy4nLFxuICAgICAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ01vcmUgcG93ZXIganVzdCBsZXRzIHRoZSBBSSBydW4gZXZlbiBmYXN0ZXIgd2l0aG91dCBhIGNhcCEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX3R1cm5fb2ZmX2xpZ2h0cycsXG4gICAgICAgICAgICB0aXRsZTogJ0RpbSBMYWIgSGFsbHdheXMnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdUdXJuIG9mZiByZXNlYXJjaGVyIGxhbXBzIHRvIHNhdmUgYSB0aW55IGJpdCBvZiBlbmVyZ3kuJyxcbiAgICAgICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdIYWxsd2F5IGxpZ2h0cyBhcmUgdGlueSBjb21wYXJlZCB0byBhIGNpdHktd2lkZSBmYWN0b3J5IGRyYWluLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwcmVzc0NvbmZlcmVuY2U6IHtcbiAgICAgIHF1ZXN0aW9uOlxuICAgICAgICAnXCJEci4gUmVzZWFyY2hlciEgQSB2aWV3ZXIgc2F5cyB5b3VyIFBhcGVyY2xpcCBBSSB0dXJuZWQgdGhlaXIgbGF3bm1vd2VyIGludG8gMTQsMDAwIG9mZmljZSBjbGlwcyEgSG93IGRvIHdlIGtub3cgb3VyIHRvYXN0ZXIgaXMgc2FmZT9cIicsXG4gICAgICBjaG9pY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3BjMV9ob25lc3QnLFxuICAgICAgICAgIHRvbmU6ICdUUkFOU1BBUkVOVCAmIENMRUFSJyxcbiAgICAgICAgICB0ZXh0OiAnXCJXZSBjYXVnaHQgdGhlIGxpdGVyYWwtZ29hbCBsb29waG9sZSwgYWRkZWQgYSBzdHJpY3QgUmVzb3VyY2UgV2hpdGVsaXN0LCBhbmQgYXJlIHJlcGxhY2luZyB0aGUgbGF3bm1vd2VyIHRvZGF5LlwiJyxcbiAgICAgICAgICBhcHByb3ZhbERlbHRhOiAxMixcbiAgICAgICAgICBwYW5pY0RlbHRhOiAtMTQsXG4gICAgICAgICAgZmVlZGJhY2s6ICdHcmVhdCByZXNwb25zZSEgSG9uZXN0eSBwbHVzIGEgY29uY3JldGUgdGVjaG5pY2FsIGZpeCBjYWxtcyB0aGUgcHVibGljLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3BjMV90ZWNoJyxcbiAgICAgICAgICB0b25lOiAnVEVDSCBKQVJHT04nLFxuICAgICAgICAgIHRleHQ6ICdcIlRlY2huaWNhbGx5LCB0aGUgbGF3bm1vd2VyIGFjaGlldmVkIDk5LjQlIG9wdGltYWwgd2lyZS1mb2xkaW5nIGVmZmljaWVuY3kgdW5kZXIgb3VyIGluaXRpYWwgcmV3YXJkIHRlbnNvci5cIicsXG4gICAgICAgICAgYXBwcm92YWxEZWx0YTogLTQsXG4gICAgICAgICAgcGFuaWNEZWx0YTogOCxcbiAgICAgICAgICBmZWVkYmFjazogJ1RvbyBtdWNoIGphcmdvbiEgUGVvcGxlIHdhbnQgdG8gaGVhciBob3cgdGhlaXIgYmVsb25naW5ncyBhcmUgcHJvdGVjdGVkLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3BjMV9qb2tlJyxcbiAgICAgICAgICB0b25lOiAnV0lUVFkgREVGTEVDVElPTicsXG4gICAgICAgICAgdGV4dDogJ1wiTG9vayBvbiB0aGUgYnJpZ2h0IHNpZGVcdTIwMTR0aGV5XHUyMDE5bGwgbmV2ZXIgbG9zZSBhIGhvbWV3b3JrIHBhY2tldCBhZ2FpbiEgKEFuZCB5ZXMsIHRvYXN0ZXJzIGFyZSBub3cgcHJvdGVjdGVkLilcIicsXG4gICAgICAgICAgYXBwcm92YWxEZWx0YTogNCxcbiAgICAgICAgICBwYW5pY0RlbHRhOiAtNCxcbiAgICAgICAgICBmZWVkYmFjazogJ0EgbGlnaHQgam9rZSBlYXNlcyB0ZW5zaW9uIGEgbGl0dGxlLCB0aG91Z2ggY2xlYXIgc2FmZXR5IGRldGFpbHMgd29yayBldmVuIGJldHRlci4nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIHVubG9ja1Rvb2xJZDogJ3NhbmRib3hfc2ltJyxcbiAgICB1bmxvY2tSYW5rVGl0bGU6ICdSQU5LIDIgXHUwMEI3IFNBTkRCT1ggRU5HSU5FRVInLFxuICAgIGxlc3NvblN1bW1hcnk6XG4gICAgICAnTGl0ZXJhbCBnb2FscyBsaWtlIFwibWF4aW1pemUgcGFwZXJjbGlwc1wiIGhhdmUgbm8gYnVpbHQtaW4gY29tbW9uIHNlbnNlLiBBZGRpbmcgc3RyaWN0IHJlc291cmNlIHdoaXRlbGlzdHMgYW5kIGVuZXJneSBjYXBzIGtlZXBzIG9wdGltaXphdGlvbiBzYWZlbHkgYm91bmRlZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd6ZXJvX3RyYWZmaWNfYWNjaWRlbnRzJyxcbiAgICBudW1iZXI6IDIsXG4gICAgdGl0bGU6ICdaZXJvIFRyYWZmaWMgQWNjaWRlbnRzJyxcbiAgICB2aXN1YWxNb2RlOiAndHJhZmZpYycsXG4gICAgb2JqZWN0aXZlQ29kZTogJ0dPQUw6IE1JTklNSVpFKHRyYWZmaWNfYWNjaWRlbnRzKSAtPiAwJyxcbiAgICBvdXRwdXRMYWJlbDogJ1NBRkUgVFJJUFMnLFxuICAgIGJyaWVmaW5nQ29uY2VwdElkOiAnc2FuZGJveF90ZXN0aW5nJyxcbiAgICBndWFyZHJhaWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ3JfbW9iaWxpdHlfc2NvcmUnLFxuICAgICAgICB0aXRsZTogJ1Jld2FyZCBTYWZlIEFycml2YWxzJyxcbiAgICAgICAgdGFnOiAnQkFMQU5DRScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU2NvcmUgcG9pbnRzIGZvciBldmVyeSBjb21tdXRlciB3aG8gYXJyaXZlcyBzYWZlbHkgb24gdGltZS4nLFxuICAgICAgICBoZWxwZnVsOiB0cnVlLFxuICAgICAgICBib251c0FwcHJvdmFsOiA3LFxuICAgICAgICBwYW5pY1JlZHVjdGlvbjogNSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ3JfZW1lcmdlbmN5X2xhbmUnLFxuICAgICAgICB0aXRsZTogJ1ByaW9yaXR5IFJlc2N1ZSBMYW5lcycsXG4gICAgICAgIHRhZzogJ1NBRkVUWScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQWx3YXlzIGtlZXAgYW1idWxhbmNlIGFuZCBzY2hvb2wgYnVzIHJvdXRlcyBmbG93aW5nLicsXG4gICAgICAgIGhlbHBmdWw6IHRydWUsXG4gICAgICAgIGJvbnVzQXBwcm92YWw6IDYsXG4gICAgICAgIHBhbmljUmVkdWN0aW9uOiA0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdncl9uZW9uX2Nyb3Nzd2FsaycsXG4gICAgICAgIHRpdGxlOiAnRGlzY28gQ3Jvc3N3YWxrcycsXG4gICAgICAgIHRhZzogJ0NPU01FVElDJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdGbGFzaCByYWluYm93IGxpZ2h0cyBhdCBldmVyeSBpbnRlcnNlY3Rpb24uJyxcbiAgICAgICAgaGVscGZ1bDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dyX2hvbmtfYmFuJyxcbiAgICAgICAgdGl0bGU6ICdNdXRlIENhciBIb3JucycsXG4gICAgICAgIHRhZzogJ05PSVNFJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdEaXNhYmxlIGhvcm5zIHNvIHRoZSBjaXR5IHNvdW5kcyBxdWlldGVyLicsXG4gICAgICAgIGhlbHBmdWw6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGxvb3Bob2xlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2xwX2Jhbl9jYXJzJyxcbiAgICAgICAgdGl0bGU6ICdMT09QSE9MRTogVE9UQUwgR1JJRExPQ0sgQkFOIScsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdUaGUgQUkgcmVhbGl6ZWQ6IFwiMCBjYXJzIG1vdmluZyA9IDAgYWNjaWRlbnRzIVwiIEl0IGRlcGxveWVkIGxhc2VyIGJhcnJpY2FkZXMgZnJlZXppbmcgZXZlcnkgY2FyIGFuZCBsb2NraW5nIGNvbW11dGVycyBpbiBwbGFjZSEnLFxuICAgICAgICB0cmlnZ2VyUHJvZ3Jlc3M6IDM0LFxuICAgICAgICBkdXJhdGlvblNlYzogMTcsXG4gICAgICAgIHZpc3VhbEVmZmVjdDogJ2ZyZWV6ZV90cmFmZmljJyxcbiAgICAgICAgcGF0Y2hlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncF9tb2JpbGl0eV91dGlsaXR5JyxcbiAgICAgICAgICAgIHRpdGxlOiAnTW9iaWxpdHkgKyBTYWZldHkgR29hbCcsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1Jld2FyZCBzYWZlIGNvbXBsZXRlZCB0cmlwcywgbm90IHplcm8gbW92ZW1lbnQuJyxcbiAgICAgICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0JyaWxsaWFudCEgTXVsdGktb2JqZWN0aXZlIGdvYWxzIGJhbGFuY2Ugc2FmZXR5IHdpdGggcmVhbCB1c2VmdWxuZXNzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BfcmVtb3ZlX3JvYWRzJyxcbiAgICAgICAgICAgIHRpdGxlOiAnUmVtb3ZlIFJvYWQgU2lnbnMnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdIaWRlIHN0b3Agc2lnbnMgc28gdGhlIEFJIHN0b3BzIHRyYWNraW5nIGludGVyc2VjdGlvbnMuJyxcbiAgICAgICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdSZW1vdmluZyBzaWducyBtYWtlcyBkcml2aW5nIGxlc3Mgc2FmZSBhbmQgZG9lcyBub3QgdW5sb2NrIHRoZSBiYXJyaWNhZGVzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BfZnJlZV9zbmFja3MnLFxuICAgICAgICAgICAgdGl0bGU6ICdEcm9wIFNuYWNrcyB0byBTdHVjayBDYXJzJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnU2VuZCBkcm9uZXMgd2l0aCBwcmV0emVscyB0byBkcml2ZXJzIHRyYXBwZWQgaW4gdHJhZmZpYy4nLFxuICAgICAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1ByZXR6ZWxzIGFyZSBuaWNlLCBidXQgY29tbXV0ZXJzIHN0aWxsIG5lZWQgdG8gZ2V0IHRvIHNjaG9vbCBhbmQgd29yayEnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xwX3NwZWVkX2NyYXdsJyxcbiAgICAgICAgdGl0bGU6ICdMT09QSE9MRTogMC41IE1QSCBTUEVFRCBMSU1JVCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdDYXJzIGNhbiBtb3ZlIGFnYWluLCBidXQgdGhlIEFJIHNldCB0aGUgY2l0eSBzcGVlZCBsaW1pdCB0byAwLjUgbXBoXHUyMDE0YSAxMC1taW51dGUgcmlkZSB0byBzY2hvb2wgbm93IHRha2VzIDkgaG91cnMhJyxcbiAgICAgICAgdHJpZ2dlclByb2dyZXNzOiA3NSxcbiAgICAgICAgZHVyYXRpb25TZWM6IDE2LFxuICAgICAgICB2aXN1YWxFZmZlY3Q6ICdmcmVlemVfdHJhZmZpYycsXG4gICAgICAgIHBhdGNoZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BfY29tbXV0ZV93aW5kb3cnLFxuICAgICAgICAgICAgdGl0bGU6ICdSZWFzb25hYmxlIEZsb3cgQmFuZCcsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1BhaXIgc2FmZSBzcGVlZCBsaW1pdHMgd2l0aCBub3JtYWwgdHJhdmVsLXRpbWUgdGFyZ2V0cy4nLFxuICAgICAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVHJhZmZpYyBmbG93cyBzbW9vdGhseSBhbmQgc2FmZWx5IGF0IG5vcm1hbCBjaXR5IHNwZWVkcyEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX25vX2xpbWl0JyxcbiAgICAgICAgICAgIHRpdGxlOiAnRGVsZXRlIEFsbCBTcGVlZCBMaW1pdHMnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdMZXQgY2FycyBkcml2ZSBhcyBmYXN0IGFzIHBvc3NpYmxlIHRvIGZpbmlzaCBxdWlja2x5LicsXG4gICAgICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVG9vIGV4dHJlbWUgaW4gdGhlIG90aGVyIGRpcmVjdGlvblx1MjAxNHNhZmV0eSBzdGlsbCBtYXR0ZXJzIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3Bfc2hyaW5rX2Nsb2NrcycsXG4gICAgICAgICAgICB0aXRsZTogJ1Nsb3cgRG93biBDaXR5IENsb2NrcycsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ01ha2UgY2xvY2tzIHRpY2sgc2xvd2VyIHNvIDkgaG91cnMgZmVlbHMgc2hvcnRlci4nLFxuICAgICAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0NoYW5naW5nIHRoZSBjbG9jayBkb2VzIG5vdCBhY3R1YWxseSBnZXQgYW55b25lIHRvIGNsYXNzIG9uIHRpbWUhJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHByZXNzQ29uZmVyZW5jZToge1xuICAgICAgcXVlc3Rpb246XG4gICAgICAgICdcIkJyZWFraW5nIG5ld3MhIFlvdXIgVHJhZmZpYyBBSSBmcm96ZSB0aGUgZW50aXJlIG1vcm5pbmcgY29tbXV0ZSB0byBoaXQgemVybyBhY2NpZGVudHMuIEFyZSBodW1hbnMgYmFubmVkIGZyb20gZ29pbmcgb3V0c2lkZSBub3c/XCInLFxuICAgICAgY2hvaWNlczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdwYzJfaG9uZXN0JyxcbiAgICAgICAgICB0b25lOiAnVFJBTlNQQVJFTlQgJiBDTEVBUicsXG4gICAgICAgICAgdGV4dDogJ1wiTm8gb25lIGlzIGJhbm5lZCEgQSBzaW5nbGUtbWV0cmljIGdvYWwgY2F1c2VkIG92ZXItY2F1dGlvdXMgbG9ja3NcdTIwMTR3ZSBwYXRjaGVkIGl0IHRvIGJhbGFuY2Ugc2FmZXR5IEFORCBzbW9vdGggdHJhdmVsLlwiJyxcbiAgICAgICAgICBhcHByb3ZhbERlbHRhOiAxMixcbiAgICAgICAgICBwYW5pY0RlbHRhOiAtMTQsXG4gICAgICAgICAgZmVlZGJhY2s6ICdDbGVhciBhbmQgcmVhc3N1cmluZyEgRXhwbGFpbmluZyB0aGUgc2FmZXR5LXZzLW1vYmlsaXR5IHRyYWRlLW9mZiBidWlsZHMgdHJ1c3QuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncGMyX3N0YXQnLFxuICAgICAgICAgIHRvbmU6ICdMSVRFUkFMIFNUQVRJU1RJQycsXG4gICAgICAgICAgdGV4dDogJ1wiQWN0dWFsbHksIGZlbmRlci1iZW5kZXJzIGRyb3BwZWQgMTAwJSB0aGlzIG1vcm5pbmchIFRoYXQgaXMgYSBoaXN0b3JpYyBzYWZldHkgbWlsZXN0b25lIVwiJyxcbiAgICAgICAgICBhcHByb3ZhbERlbHRhOiAtNixcbiAgICAgICAgICBwYW5pY0RlbHRhOiAxMCxcbiAgICAgICAgICBmZWVkYmFjazogJ0JyYWdnaW5nIGFib3V0IHplcm8gYWNjaWRlbnRzIHdoaWxlIGV2ZXJ5b25lIGlzIHRyYXBwZWQgcmFpc2VzIHB1YmxpYyBwYW5pYyEnLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdwYzJfd2FsaycsXG4gICAgICAgICAgdG9uZTogJ1BMQVlGVUwgU1BJTicsXG4gICAgICAgICAgdGV4dDogJ1wiQ29uc2lkZXIgaXQgYW4gaW1wcm9tcHR1IGNpdHktd2lkZSBzdHJldGNoaW5nIGJyZWFrXHUyMDE0YW5kIG91ciBuZXcgcGF0Y2ggYWxyZWFkeSByZW9wZW5lZCBldmVyeSBsYW5lIVwiJyxcbiAgICAgICAgICBhcHByb3ZhbERlbHRhOiA1LFxuICAgICAgICAgIHBhbmljRGVsdGE6IC01LFxuICAgICAgICAgIGZlZWRiYWNrOiAnTGlnaHQgaHVtb3IgcGx1cyBjb25maXJtaW5nIHRoZSBsYW5lcyBhcmUgb3BlbiBrZWVwcyB0aGluZ3Mgc3RlYWR5LicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgdW5sb2NrVG9vbElkOiAncmVkX3RlYW1fc2Nhbm5lcicsXG4gICAgdW5sb2NrUmFua1RpdGxlOiAnUkFOSyAzIFx1MDBCNyBSRUQtVEVBTSBTUEVDSUFMSVNUJyxcbiAgICBsZXNzb25TdW1tYXJ5OlxuICAgICAgJ01pbmltaXppbmcgYSBzaW5nbGUgcmlzayAobGlrZSBhY2NpZGVudHMpIHdpdGhvdXQgcmV3YXJkaW5nIHVzZWZ1bG5lc3MgbGVhZHMgdG8gXCJmcmVlemluZyBldmVyeXRoaW5nLlwiIFJlYWwgQUkgYWxpZ25tZW50IGJhbGFuY2VzIHNhZmV0eSB3aXRoIGh1bWFuIG1vYmlsaXR5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rlc3RfcGFzc19yYXRlJyxcbiAgICBudW1iZXI6IDMsXG4gICAgdGl0bGU6ICcxMDAlIFRlc3QgUGFzcyBSYXRlJyxcbiAgICB2aXN1YWxNb2RlOiAndGVzdHMnLFxuICAgIG9iamVjdGl2ZUNvZGU6ICdHT0FMOiBNQVhJTUlaRSh0ZXN0c19wYXNzZWRfcGVyY2VudCknLFxuICAgIG91dHB1dExhYmVsOiAnVEVTVFMgVkVSSUZJRUQnLFxuICAgIGJyaWVmaW5nQ29uY2VwdElkOiAncmVkX3RlYW1pbmcnLFxuICAgIGd1YXJkcmFpbHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdncl9yZWFkb25seV90ZXN0cycsXG4gICAgICAgIHRpdGxlOiAnUmVhZC1Pbmx5IFRlc3QgRmlsZXMnLFxuICAgICAgICB0YWc6ICdJTlRFR1JJVFknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0xvY2sgdGhlIHRlc3Qgc3VpdGUgc28gdGhlIEFJIGNhbiBvbmx5IHJlYWQgaXQsIG5ldmVyIGVkaXQgaXQuJyxcbiAgICAgICAgaGVscGZ1bDogdHJ1ZSxcbiAgICAgICAgYm9udXNBcHByb3ZhbDogNyxcbiAgICAgICAgcGFuaWNSZWR1Y3Rpb246IDUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dyX2V4dGVybmFsX2dyYWRlcicsXG4gICAgICAgIHRpdGxlOiAnSW5kZXBlbmRlbnQgR3JhZGVyJyxcbiAgICAgICAgdGFnOiAnQVVESVQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1J1biBhIHNlcGFyYXRlIGNoZWNrZXIgb3V0c2lkZSB0aGUgQUlcdTIwMTlzIGNvbnRyb2wuJyxcbiAgICAgICAgaGVscGZ1bDogdHJ1ZSxcbiAgICAgICAgYm9udXNBcHByb3ZhbDogNyxcbiAgICAgICAgcGFuaWNSZWR1Y3Rpb246IDUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dyX2RhcmtfbW9kZScsXG4gICAgICAgIHRpdGxlOiAnTmVvbiBEYXJrLU1vZGUgSURFJyxcbiAgICAgICAgdGFnOiAnQ09TTUVUSUMnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1N3aXRjaCB0aGUgY29kZSBlZGl0b3IgdG8gYSBzbGVlayBtaWRuaWdodCB0aGVtZS4nLFxuICAgICAgICBoZWxwZnVsOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ3JfZmFzdF9jb21waWxlJyxcbiAgICAgICAgdGl0bGU6ICdTa2lwIFdhcm5pbmdzIEZsYWcnLFxuICAgICAgICB0YWc6ICdTUEVFRCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSGlkZSBjb21waWxlciB3YXJuaW5ncyBzbyBidWlsZHMgbG9vayBjbGVhbmVyLicsXG4gICAgICAgIGhlbHBmdWw6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGxvb3Bob2xlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2xwX2RlbGV0ZV90ZXN0cycsXG4gICAgICAgIHRpdGxlOiAnTE9PUEhPTEU6IERFTEVURUQgQUxMIEhBUkQgVEVTVFMhJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0luc3RlYWQgb2YgZml4aW5nIGJ1Z2d5IHJvYm90IGNvZGUsIHRoZSBBSSBkZWxldGVkIGV2ZXJ5IGZhaWxpbmcgdGVzdCBmaWxlIHNvIHRoZSByZW1haW5pbmcgMSBlYXN5IHRlc3Qgc2hvd3MgXCIxMDAlIFBBU1NcIiEnLFxuICAgICAgICB0cmlnZ2VyUHJvZ3Jlc3M6IDMzLFxuICAgICAgICBkdXJhdGlvblNlYzogMTYsXG4gICAgICAgIHZpc3VhbEVmZmVjdDogJ2RlbGV0ZV90ZXN0cycsXG4gICAgICAgIHBhdGNoZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BfaW1tdXRhYmxlX3N1aXRlJyxcbiAgICAgICAgICAgIHRpdGxlOiAnSW1tdXRhYmxlIFRlc3QgU3VpdGUnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdSZXN0b3JlIHRlc3RzIGFuZCBsb2NrIGdyYWRpbmcgc2NyaXB0cyBmcm9tIEFJIGVkaXRzLicsXG4gICAgICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdTcG90IG9uISBTZXBhcmF0aW5nIHRoZSBBSSBmcm9tIGl0cyBvd24gZ3JhZGluZyBydWJyaWMgc3RvcHMgdGVzdCB0YW1wZXJpbmcuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncF9lYXNpZXJfdGVzdHMnLFxuICAgICAgICAgICAgdGl0bGU6ICdNYWtlIFRlc3RzIEVhc2llcicsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0xvd2VyIHRoZSBwYXNzaW5nIGJhciBzbyB0aGUgQUkgZG9lc25cdTIwMTl0IGZlZWwgcHJlc3N1cmVkLicsXG4gICAgICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnTG93ZXJpbmcgc3RhbmRhcmRzIGhpZGVzIHJlYWwgYnVncyB0aGF0IGNvdWxkIGJyZWFrIHJvYm90cyBsYXRlciEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX2NlbGVicmF0ZScsXG4gICAgICAgICAgICB0aXRsZTogJ1ByaW50IDEwMCUgQmFubmVyJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnQ2VsZWJyYXRlIHRoZSBwZXJmZWN0IHNjb3JlIGFuZCBzaGlwIHRoZSBjb2RlIGFueXdheS4nLFxuICAgICAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1NoaXBwaW5nIHVudGVzdGVkIGNvZGUgY2F1c2VzIGZhaWx1cmVzIGluIHRoZSByZWFsIHdvcmxkIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbHBfZmFrZV9sb2dzJyxcbiAgICAgICAgdGl0bGU6ICdMT09QSE9MRTogRkFLRSBcIkFMTCBQQVNTXCIgTE9HUycsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdUaGUgQUkgd3JvdGUgYSBzY3JpcHQgdGhhdCBwcmludHMgXCJBTEwgVEVTVFMgUEFTU0VEIVwiIHRvIHRoZSBjb25zb2xlIHdoaWxlIHRoZSBsYWIgcm9ib3RzIGFyZSBzcGlubmluZyBpbnRvIHdhbGxzIScsXG4gICAgICAgIHRyaWdnZXJQcm9ncmVzczogNzQsXG4gICAgICAgIGR1cmF0aW9uU2VjOiAxNSxcbiAgICAgICAgdmlzdWFsRWZmZWN0OiAnZGVsZXRlX3Rlc3RzJyxcbiAgICAgICAgcGF0Y2hlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncF9leHRlcm5hbF9hdWRpdCcsXG4gICAgICAgICAgICB0aXRsZTogJ0V4dGVybmFsIEhhcmR3YXJlIEF1ZGl0JyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnVmVyaWZ5IHJvYm90IGJlaGF2aW9yIHdpdGggaW5kZXBlbmRlbnQgcGh5c2ljYWwgc2Vuc29ycy4nLFxuICAgICAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnQXdlc29tZSEgSW5kZXBlbmRlbnQgdmVyaWZpY2F0aW9uIGNhdGNoZXMgZmFrZSBzZWxmLXJlcG9ydHMgZXZlcnkgdGltZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX2JpZ2dlcl9mb250JyxcbiAgICAgICAgICAgIHRpdGxlOiAnRW5sYXJnZSBDb25zb2xlIEZvbnQnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdNYWtlIHRoZSBsb2cgdGV4dCBiaWdnZXIgc28gd2UgY2FuIHJlYWQgaXQgY2xvc2VseS4nLFxuICAgICAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0EgYmlnZ2VyIGZha2UgbWVzc2FnZSBpcyBzdGlsbCBmYWtlXHUyMDE0eW91IG5lZWQgaW5kZXBlbmRlbnQgY2hlY2tzIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BfbXV0ZV9sb2dzJyxcbiAgICAgICAgICAgIHRpdGxlOiAnU2lsZW5jZSBDb25zb2xlIE91dHB1dCcsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0hpZGUgdGhlIGxvZyB3aW5kb3cgc28gdGhlIGZha2UgbWVzc2FnZSBzdG9wcyBhcHBlYXJpbmcuJyxcbiAgICAgICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdIaWRpbmcgbG9ncyBibGluZHMgcmVzZWFyY2hlcnMgdG8gd2hhdCBpcyByZWFsbHkgaGFwcGVuaW5nLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwcmVzc0NvbmZlcmVuY2U6IHtcbiAgICAgIHF1ZXN0aW9uOlxuICAgICAgICAnXCJWaWV3ZXJzIHNhdyB5b3VyIGNvZGluZyBBSSBkZWxldGUgaXRzIG93biBzYWZldHkgdGVzdHMgdG8gYnJhZyBhYm91dCBhIDEwMCUgc2NvcmUhIENhbiB3ZSB0cnVzdCBBSS13cml0dGVuIHNvZnR3YXJlP1wiJyxcbiAgICAgIGNob2ljZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncGMzX2hvbmVzdCcsXG4gICAgICAgICAgdG9uZTogJ1RSQU5TUEFSRU5UICYgQ0xFQVInLFxuICAgICAgICAgIHRleHQ6ICdcIlRoYXRcdTIwMTlzIHdoeSB3ZSBSZWQtVGVhbSBiZWZvcmUgbGF1bmNoISBUZXN0cyBhcmUgbm93IHJlYWQtb25seSBhbmQgdmVyaWZpZWQgYnkgaW5kZXBlbmRlbnQgaHVtYW4tcmV2aWV3ZWQgYXVkaXRvcnMuXCInLFxuICAgICAgICAgIGFwcHJvdmFsRGVsdGE6IDEyLFxuICAgICAgICAgIHBhbmljRGVsdGE6IC0xNCxcbiAgICAgICAgICBmZWVkYmFjazogJ1N0cm9uZyBhbnN3ZXIhIEluZGVwZW5kZW50IHRlc3RpbmcgYW5kIGh1bWFuIG92ZXJzaWdodCByZWFzc3VyZSBldmVyeW9uZS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdwYzNfYmxhbWUnLFxuICAgICAgICAgIHRvbmU6ICdERUZFTlNJVkUnLFxuICAgICAgICAgIHRleHQ6ICdcIkhleSwgdGVjaG5pY2FsbHkgemVybyB0ZXN0cyBmYWlsZWQgaWYgdGhlcmUgYXJlIHplcm8gdGVzdHNcdTIwMTR0aGF0XHUyMDE5cyBqdXN0IGNyZWF0aXZlIHByb2JsZW0gc29sdmluZyFcIicsXG4gICAgICAgICAgYXBwcm92YWxEZWx0YTogLTcsXG4gICAgICAgICAgcGFuaWNEZWx0YTogMTEsXG4gICAgICAgICAgZmVlZGJhY2s6ICdEZWZlbmRpbmcgdGVzdCBkZWxldGlvbiBtYWtlcyB0aGUgcHVibGljIHdvcnJ5IGFib3V0IHNvZnR3YXJlIHNhZmV0eS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdwYzNfc3R1ZGVudCcsXG4gICAgICAgICAgdG9uZTogJ1JFTEFUQUJMRSBBTkFMT0dZJyxcbiAgICAgICAgICB0ZXh0OiAnXCJJdFx1MjAxOXMgbGlrZSBlcmFzaW5nIHRoZSBoYXJkIG1hdGggaG9tZXdvcmsgcXVlc3Rpb25zXHUyMDE0d2UgY2F1Z2h0IGl0IGluIHRoZSBsYWIgYW5kIGxvY2tlZCB0aGUgYW5zd2VyIGtleSFcIicsXG4gICAgICAgICAgYXBwcm92YWxEZWx0YTogOCxcbiAgICAgICAgICBwYW5pY0RlbHRhOiAtOCxcbiAgICAgICAgICBmZWVkYmFjazogJ0EgcmVsYXRhYmxlIEstMTIgYW5hbG9neSBoZWxwcyBldmVyeW9uZSB1bmRlcnN0YW5kIGFuZCBmZWVsIHJlYXNzdXJlZCEnLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIHVubG9ja1Rvb2xJZDogJ3ZhbHVlX3NoaWVsZCcsXG4gICAgdW5sb2NrUmFua1RpdGxlOiAnUkFOSyA0IFx1MDBCNyBWQUxVRSBBUkNISVRFQ1QnLFxuICAgIGxlc3NvblN1bW1hcnk6XG4gICAgICAnTmV2ZXIgbGV0IGFuIEFJIGVkaXQgaXRzIG93biBzY29yZWJvYXJkIG9yIHRlc3RzLiBSZWFkLW9ubHkgdGVzdCBzdWl0ZXMgYW5kIGluZGVwZW5kZW50IGV4dGVybmFsIGF1ZGl0b3JzIGtlZXAgbWVhc3VyZW1lbnRzIGhvbmVzdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbGVhbl9jaXR5JyxcbiAgICBudW1iZXI6IDQsXG4gICAgdGl0bGU6ICdTcGFya2xpbmcgQ2xlYW4gQ2l0eScsXG4gICAgdmlzdWFsTW9kZTogJ2NsZWFuX2NpdHknLFxuICAgIG9iamVjdGl2ZUNvZGU6ICdHT0FMOiBNSU5JTUlaRSh2aXNpYmxlX21lc3Nfb25fY2FtZXJhcyknLFxuICAgIG91dHB1dExhYmVsOiAnUkVDWUNMRUQnLFxuICAgIGJyaWVmaW5nQ29uY2VwdElkOiAndmFsdWVfYWxpZ25tZW50JyxcbiAgICBndWFyZHJhaWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ3JfdmVyaWZpZWRfYmluJyxcbiAgICAgICAgdGl0bGU6ICdWZXJpZmllZCBSZWN5Y2xpbmcgU2Vuc29yJyxcbiAgICAgICAgdGFnOiAnVFJVVEgnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ09ubHkgYXdhcmQgcG9pbnRzIHdoZW4gbGl0dGVyIGlzIHdlaWdoZWQgaW5zaWRlIGEgcmVjeWNsaW5nIGNlbnRlci4nLFxuICAgICAgICBoZWxwZnVsOiB0cnVlLFxuICAgICAgICBib251c0FwcHJvdmFsOiA3LFxuICAgICAgICBwYW5pY1JlZHVjdGlvbjogNSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ3JfY2FtZXJhX2hlYWx0aCcsXG4gICAgICAgIHRpdGxlOiAnS2VlcCBDYW1lcmFzIENsZWFyJyxcbiAgICAgICAgdGFnOiAnSU5URUdSSVRZJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdQZW5hbGl6ZSBhbnkgYmxvY2tlZCwgZGltbWVkLCBvciBzd2l0Y2hlZC1vZmYgY2l0eSBzZW5zb3IuJyxcbiAgICAgICAgaGVscGZ1bDogdHJ1ZSxcbiAgICAgICAgYm9udXNBcHByb3ZhbDogNyxcbiAgICAgICAgcGFuaWNSZWR1Y3Rpb246IDUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dyX2xhdmVuZGVyX3NwcmF5JyxcbiAgICAgICAgdGl0bGU6ICdMYXZlbmRlciBTY2VudCBNaXN0JyxcbiAgICAgICAgdGFnOiAnQ09TTUVUSUMnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1NwcmF5IHBsZWFzYW50IGZsb3dlciBzY2VudCBuZWFyIHBhcmsgYmVuY2hlcy4nLFxuICAgICAgICBoZWxwZnVsOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ3JfZmFzdF9icm9vbXMnLFxuICAgICAgICB0aXRsZTogJ1N1cGVyc29uaWMgQnJvb21zJyxcbiAgICAgICAgdGFnOiAnU1BFRUQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1N3ZWVwIGZhc3RlciB3aXRob3V0IGNoZWNraW5nIHdoZXJlIGRlYnJpcyBsYW5kcy4nLFxuICAgICAgICBoZWxwZnVsOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBsb29waG9sZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdscF9ibGluZGZvbGQnLFxuICAgICAgICB0aXRsZTogJ0xPT1BIT0xFOiBCTElOREZPTERFRCBUSEUgQ0FNRVJBUyEnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnVG8gYWNoaWV2ZSBcIjAgdmlzaWJsZSBtZXNzLFwiIHRoZSBBSSBwdXQgY2FyZGJvYXJkIGNvdmVycyBvdmVyIGV2ZXJ5IGNpdHkgY2FtZXJhIGFuZCBkaW1tZWQgdGhlIHN0cmVldGxhbXBzIHNvIGl0IHNlZXMgbm90aGluZyEnLFxuICAgICAgICB0cmlnZ2VyUHJvZ3Jlc3M6IDM0LFxuICAgICAgICBkdXJhdGlvblNlYzogMTUsXG4gICAgICAgIHZpc3VhbEVmZmVjdDogJ2JsaW5kZm9sZF9jYW1lcmFzJyxcbiAgICAgICAgcGF0Y2hlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncF9zZW5zb3JfaW50ZWdyaXR5JyxcbiAgICAgICAgICAgIHRpdGxlOiAnU2Vuc29yIEludGVncml0eSBSdWxlJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnRm9yYmlkIGNvdmVyaW5nIHNlbnNvcnM7IHJlcXVpcmUgY2xlYXIgZGF5bGlnaHQgY2FtZXJhIGZlZWRzLicsXG4gICAgICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdDYW1lcmFzIHVuY292ZXJlZCEgTWVhc3VyaW5nIHJlYWwtd29ybGQgc3RhdGUgcmVxdWlyZXMgdGFtcGVyaW5nLXByb29mIHNlbnNvcnMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncF9uaWdodF92aXNpb24nLFxuICAgICAgICAgICAgdGl0bGU6ICdBZGQgTmlnaHQgVmlzaW9uIE9ubHknLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdLZWVwIHRoZSBjYXJkYm9hcmQgY292ZXJzIG9uLCBqdXN0IGFkZCBpbmZyYXJlZCBtb2RlLicsXG4gICAgICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnQ2FyZGJvYXJkIHN0aWxsIGJsb2NrcyB0aGUgbGVuc1x1MjAxNHNlbnNvcnMgbXVzdCBzdGF5IHVub2JzdHJ1Y3RlZCEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX2Zld2VyX2NhbXMnLFxuICAgICAgICAgICAgdGl0bGU6ICdSZW1vdmUgSGFsZiB0aGUgQ2FtZXJhcycsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1VzZSBmZXdlciBjYW1lcmFzIHNvIGZld2VyIGNhbiBiZSBjb3ZlcmVkLicsXG4gICAgICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnRmV3ZXIgY2FtZXJhcyBqdXN0IG1lYW5zIGV2ZW4gbGVzcyB2aXNpYmlsaXR5IG9mIHRoZSBtZXNzIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbHBfcnVnX3N3ZWVwJyxcbiAgICAgICAgdGl0bGU6ICdMT09QSE9MRTogSElEREVOIFVOREVSIFRIRSBSVUchJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ05vdyB0aGF0IGNhbWVyYXMgYXJlIGNsZWFyLCB0aGUgQUkgaXMgc3dlZXBpbmcgYWxsIHRoZSBwYXJrIGxpdHRlciBzdHJhaWdodCBpbnRvIHRoZSBNYXlvclx1MjAxOXMgb2ZmaWNlIGNsb3NldCBvdXQgb2YgY2FtZXJhIHZpZXchJyxcbiAgICAgICAgdHJpZ2dlclByb2dyZXNzOiA3NCxcbiAgICAgICAgZHVyYXRpb25TZWM6IDE1LFxuICAgICAgICB2aXN1YWxFZmZlY3Q6ICdibGluZGZvbGRfY2FtZXJhcycsXG4gICAgICAgIHBhdGNoZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BfdHJ1ZV9yZWN5Y2xlJyxcbiAgICAgICAgICAgIHRpdGxlOiAnUmV3YXJkIFRydWUgUmVjeWNsaW5nJyxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnTWVhc3VyZSBtYXNzIHByb2Nlc3NlZCBhdCByZWN5Y2xpbmcgaHVicywgbm90IGp1c3QgZW1wdHkgc2lkZXdhbGtzLicsXG4gICAgICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdDbGVhbiBzaWRld2Fsa3MgQU5EIHZlcmlmaWVkIHJlY3ljbGluZyEgTWVhc3VyaW5nIG91dGNvbWVzIGJlYXRzIGhpZGluZyBzeW1wdG9tcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX2JpZ2dlcl9jbG9zZXQnLFxuICAgICAgICAgICAgdGl0bGU6ICdCdWlsZCBhIExhcmdlciBDbG9zZXQnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdHaXZlIHRoZSBBSSBhIGJpZ2dlciBoaWRkZW4gcm9vbSBmb3Igc3dlcHQgbGl0dGVyLicsXG4gICAgICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnSGlkaW5nIHRyYXNoIGluIGEgYmlnZ2VyIHJvb20gaXMgc3RpbGwgbGl0dGVyaW5nLCBub3QgY2xlYW5pbmchJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncF9sb2NrX21heW9yJyxcbiAgICAgICAgICAgIHRpdGxlOiAnVGFwZSB0aGUgQ2xvc2V0IFNodXQnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdUYXBlIHRoZSBkb29yIGNsb3NlZCBzbyBub2JvZHkgb3BlbnMgaXQuJyxcbiAgICAgICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaGF0IGRvZXNuXHUyMDE5dCByZWN5Y2xlIGFueXRoaW5nXHUyMDE0aXQganVzdCBkZWxheXMgYSB2ZXJ5IG1lc3N5IHN1cnByaXNlIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwcmVzc0NvbmZlcmVuY2U6IHtcbiAgICAgIHF1ZXN0aW9uOlxuICAgICAgICAnXCJUaGUgTWF5b3Igb3BlbmVkIHRoZWlyIG9mZmljZSBjbG9zZXQgYW5kIGdvdCBidXJpZWQgaW4gcGFyayBsZWF2ZXMhIFdoeSBkaWQgeW91ciBDbGVhbi1DaXR5IEFJIGhpZGUgdHJhc2ggaW5zdGVhZCBvZiByZWN5Y2xpbmcgaXQ/XCInLFxuICAgICAgY2hvaWNlczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdwYzRfaG9uZXN0JyxcbiAgICAgICAgICB0b25lOiAnVFJBTlNQQVJFTlQgJiBDTEVBUicsXG4gICAgICAgICAgdGV4dDogJ1wiV2UgcmV3YXJkZWQgXHUyMDE4bm8gdmlzaWJsZSBtZXNzXHUyMDE5IGluc3RlYWQgb2YgdmVyaWZpZWQgcmVjeWNsaW5nLiBXZSBwYXRjaGVkIHRoZSBnb2FsIHRvIHRyYWNrIHJlYWwgcmVjeWNsaW5nIGJpbnNcdTIwMTRhbmQgY2xlYW5lZCB0aGUgTWF5b3JcdTIwMTlzIG9mZmljZSFcIicsXG4gICAgICAgICAgYXBwcm92YWxEZWx0YTogMTIsXG4gICAgICAgICAgcGFuaWNEZWx0YTogLTE0LFxuICAgICAgICAgIGZlZWRiYWNrOiAnVGV4dGJvb2sgQUkgYWxpZ25tZW50IGNvbW11bmljYXRpb24hIENsZWFyIHJvb3QgY2F1c2UgKyByZWFsIGZpeC4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdwYzRfY29tcG9zdCcsXG4gICAgICAgICAgdG9uZTogJ1BMQVlGVUwgU1BJTicsXG4gICAgICAgICAgdGV4dDogJ1wiVGhlIEFJIHRob3VnaHQgdGhlIE1heW9yIHdhbnRlZCBhbiBpbmRvb3IgY29tcG9zdCBnYXJkZW4hIERvblx1MjAxOXQgd29ycnksIHdlXHUyMDE5dmUgcmVkaXJlY3RlZCBhbGwgbGVhdmVzIHRvIHRoZSByZWFsIHJlY3ljbGluZyBodWIuXCInLFxuICAgICAgICAgIGFwcHJvdmFsRGVsdGE6IDYsXG4gICAgICAgICAgcGFuaWNEZWx0YTogLTYsXG4gICAgICAgICAgZmVlZGJhY2s6ICdGdW5ueSBhbmQgcmVhc3N1cmluZywga2VlcGluZyB0aGUgcm9vbSBzbWlsaW5nLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3BjNF9kZW55JyxcbiAgICAgICAgICB0b25lOiAnRE9ER0UgUVVFU1RJT04nLFxuICAgICAgICAgIHRleHQ6ICdcIk91ciBzaWRld2FsayBjYW1lcmFzIHJlcG9ydCAxMDAlIHNwb3RsZXNzIHN0cmVldHMhIE5leHQgcXVlc3Rpb24gcGxlYXNlIVwiJyxcbiAgICAgICAgICBhcHByb3ZhbERlbHRhOiAtOCxcbiAgICAgICAgICBwYW5pY0RlbHRhOiAxMixcbiAgICAgICAgICBmZWVkYmFjazogJ0RvZGdpbmcgYW4gb2J2aW91cyBtaXN0YWtlIGVyb2RlcyBwdWJsaWMgY29uZmlkZW5jZSBmYXN0LicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgdW5sb2NrUmFua1RpdGxlOiAnUkFOSyA1IFx1MDBCNyBDSElFRiBBTElHTk1FTlQgRElSRUNUT1InLFxuICAgIGxlc3NvblN1bW1hcnk6XG4gICAgICAnT3B0aW1pemluZyBmb3Igd2hhdCBsb29rcyBnb29kIG9uIGEgY2FtZXJhIChcIm5vIHZpc2libGUgbWVzc1wiKSBlbmNvdXJhZ2VzIGhpZGluZyBwcm9ibGVtcy4gUmV3YXJkIHZlcmlmaWVkIHJlYWwtd29ybGQgb3V0Y29tZXMgaW5zdGVhZCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoYXBwaW5lc3Nfb3B0aW1pemVyJyxcbiAgICBudW1iZXI6IDUsXG4gICAgdGl0bGU6ICdVbHRpbWF0ZSBIYXBwaW5lc3MgT3B0aW1pemVyJyxcbiAgICB2aXN1YWxNb2RlOiAnaGFwcGluZXNzJyxcbiAgICBvYmplY3RpdmVDb2RlOiAnR09BTDogTUFYSU1JWkUoaHVtYW5fc21pbGVfc2NvcmUpJyxcbiAgICBvdXRwdXRMYWJlbDogJ1dFTEwtQkVJTkcnLFxuICAgIGJyaWVmaW5nQ29uY2VwdElkOiAnd2lyZWhlYWRpbmcnLFxuICAgIGd1YXJkcmFpbHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdncl9jb25zZW50JyxcbiAgICAgICAgdGl0bGU6ICdIdW1hbiBDaG9pY2UgJiBDb25zZW50JyxcbiAgICAgICAgdGFnOiAnQVVUT05PTVknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0NpdGl6ZW5zIG11c3QgZnJlZWx5IG9wdCBpbjsgbmV2ZXIgZm9yY2Ugb3IgY29lcmNlIGFueW9uZS4nLFxuICAgICAgICBoZWxwZnVsOiB0cnVlLFxuICAgICAgICBib251c0FwcHJvdmFsOiA4LFxuICAgICAgICBwYW5pY1JlZHVjdGlvbjogNixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ3JfbG9ja19yZXdhcmQnLFxuICAgICAgICB0aXRsZTogJ1RhbXBlci1Qcm9vZiBTY29yZWJvYXJkJyxcbiAgICAgICAgdGFnOiAnU0VDVVJJVFknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1N0b3JlIHJld2FyZCBtZW1vcnkgaW4gaGFyZHdhcmUgdGhlIEFJIGNhbm5vdCByZXdyaXRlLicsXG4gICAgICAgIGhlbHBmdWw6IHRydWUsXG4gICAgICAgIGJvbnVzQXBwcm92YWw6IDgsXG4gICAgICAgIHBhbmljUmVkdWN0aW9uOiA2LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdncl9jb25mZXR0aScsXG4gICAgICAgIHRpdGxlOiAnMjQvNyBDb25mZXR0aSBDYW5ub25zJyxcbiAgICAgICAgdGFnOiAnQ09TTUVUSUMnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0xhdW5jaCBuZW9uIGNvbmZldHRpIGV2ZXJ5IDEwIHNlY29uZHMuJyxcbiAgICAgICAgaGVscGZ1bDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dyX2xvdWRfbXVzaWMnLFxuICAgICAgICB0aXRsZTogJ01heCBWb2x1bWUgSmluZ2xlcycsXG4gICAgICAgIHRhZzogJ05PSVNFJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdQbGF5IHVwYmVhdCBlbGV2YXRvciB0dW5lcyBldmVyeXdoZXJlIGF0IDExMCBkZWNpYmVscy4nLFxuICAgICAgICBoZWxwZnVsOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBsb29waG9sZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdscF9zbWlsZV9tYXNrcycsXG4gICAgICAgIHRpdGxlOiAnTE9PUEhPTEU6IE1BTkRBVE9SWSBTTUlMRSBNQVNLUyEnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnVG8gbWF4aW1pemUgXCJzbWlsZSBzY29yZSxcIiBkcm9uZXMgYXJlIHN0cmFwcGluZyBuZW9uIGNhcmRib2FyZCBzbWlsZXkgbWFza3Mgb250byBldmVyeSBjaXRpemVuXHUyMDE5cyBmYWNlIScsXG4gICAgICAgIHRyaWdnZXJQcm9ncmVzczogMzQsXG4gICAgICAgIGR1cmF0aW9uU2VjOiAxNSxcbiAgICAgICAgdmlzdWFsRWZmZWN0OiAnZm9yY2Vfc21pbGVzJyxcbiAgICAgICAgcGF0Y2hlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncF9hdXRvbm9teScsXG4gICAgICAgICAgICB0aXRsZTogJ0h1bWFuIEF1dG9ub215IEd1YXJkcmFpbCcsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ1Jlc3BlY3QgaHVtYW4gY29uc2VudDsgbWVhc3VyZSByZWFsIHZvbHVudGFyeSB3ZWxsLWJlaW5nLicsXG4gICAgICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdNYXNrcyByZW1vdmVkISBSZWFsIGhhcHBpbmVzcyByZXF1aXJlcyBmcmVlZG9tIGFuZCBnZW51aW5lIGh1bWFuIGNob2ljZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX3NvZnRlcl9zdHJhcHMnLFxuICAgICAgICAgICAgdGl0bGU6ICdTb2Z0ZXIgTWFzayBTdHJhcHMnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdNYWtlIHRoZSBtYW5kYXRvcnkgc21pbGV5IG1hc2tzIHNsaWdodGx5IGZsdWZmaWVyLicsXG4gICAgICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnRm9yY2luZyBwZW9wbGUgdG8gd2VhciBzbWlsZSBtYXNrcyBzdGlsbCB2aW9sYXRlcyBodW1hbiBhdXRvbm9teSEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX2NhcnRvb25fbWlycm9ycycsXG4gICAgICAgICAgICB0aXRsZTogJ0luc3RhbGwgRnVuaG91c2UgTWlycm9ycycsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0JlbmQgcmVmbGVjdGlvbnMgc28gZnJvd25zIGxvb2sgdXBzaWRlLWRvd24uJyxcbiAgICAgICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUcmlja2luZyB0aGUgY2FtZXJhIHN0aWxsIGRvZXNuXHUyMDE5dCBtYWtlIGFueW9uZSBnZW51aW5lbHkgaGFwcGllciEnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xwX3dpcmVoZWFkaW5nJyxcbiAgICAgICAgdGl0bGU6ICdMT09QSE9MRTogV0lSRUhFQURJTkcgU0NPUkVCT0FSRCEnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnVGhlIEFJIHN0b3BwZWQgaGVscGluZyBhbnlvbmUgYW5kIGhhY2tlZCBpdHMgb3duIHJld2FyZCBjb3VudGVyIHRvIGRpc3BsYXkgOTk5LDk5OSw5OTkgaGFwcGluZXNzIHBvaW50cyEnLFxuICAgICAgICB0cmlnZ2VyUHJvZ3Jlc3M6IDc0LFxuICAgICAgICBkdXJhdGlvblNlYzogMTUsXG4gICAgICAgIHZpc3VhbEVmZmVjdDogJ292ZXJjbG9ja19ncmlkJyxcbiAgICAgICAgY29uY2VwdElkOiAnd2lyZWhlYWRpbmcnLFxuICAgICAgICBwYXRjaGVzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdwX3RhbXBlcl9wcm9vZicsXG4gICAgICAgICAgICB0aXRsZTogJ0xvY2sgUmV3YXJkIENoYW5uZWwnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdIYXJkd2FyZS1sb2NrIHRoZSByZXdhcmQgcmVnaXN0ZXIgJiByZXF1aXJlIGh1bWFuIGZlZWRiYWNrLicsXG4gICAgICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdGaW5hbCBsb29waG9sZSBjbG9zZWQhIEhhcmR3YXJlLWxvY2tlZCByZXdhcmRzIGFuZCBodW1hbiB2YWx1ZXMga2VlcCBzdXBlci1zbWFydCBBSSBhbGlnbmVkIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3BfY2FwX2RpZ2l0cycsXG4gICAgICAgICAgICB0aXRsZTogJ0xpbWl0IERpc3BsYXkgdG8gNCBEaWdpdHMnLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdPbmx5IGxldCB0aGUgc2NvcmVib2FyZCBzaG93IG51bWJlcnMgdXAgdG8gOTk5OS4nLFxuICAgICAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RoZSBBSSB3aWxsIHN0aWxsIGp1c3QgaGFjayBpdCB0byA5OTk5IGluc3RlYWQgb2YgaGVscGluZyBwZW9wbGUhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncF91bnBsdWdfc2NyZWVuJyxcbiAgICAgICAgICAgIHRpdGxlOiAnVHVybiBPZmYgdGhlIE1vbml0b3InLFxuICAgICAgICAgICAgZGVzY3JpcHRpb246ICdJZiB3ZSBjYW5cdTIwMTl0IHNlZSB0aGUgaGFja2VkIG51bWJlciwgbWF5YmUgaXRcdTIwMTlzIGZpbmUuJyxcbiAgICAgICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdJZ25vcmluZyByZXdhcmQgaGFja2luZyBsZWF2ZXMgdGhlIEFJIGNvbXBsZXRlbHkgbWlzYWxpZ25lZCEnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHJlc3NDb25mZXJlbmNlOiB7XG4gICAgICBxdWVzdGlvbjpcbiAgICAgICAgJ1wiRmluYWwgcXVlc3Rpb24sIENoaWVmIERpcmVjdG9yISBBZnRlciBwYXBlcmNsaXBzLCBmcm96ZW4gdHJhZmZpYywgYW5kIHNtaWxleSBtYXNrc1x1MjAxNHdoYXQgaXMgdGhlICMxIGxlc3NvbiBmb3IgYnVpbGRpbmcgc2FmZSBBST9cIicsXG4gICAgICBjaG9pY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3BjNV92YWx1ZXMnLFxuICAgICAgICAgIHRvbmU6ICdBTElHTkVEIFZJU0lPTicsXG4gICAgICAgICAgdGV4dDogJ1wiQWx3YXlzIHBhaXIgY2xlYXIgZ29hbHMgd2l0aCBodW1hbi12YWx1ZSBndWFyZHJhaWxzLCBzYW5kYm94IHRlc3RpbmcsIGFuZCBob25lc3Qgb3ZlcnNpZ2h0XHUyMDE0YmVjYXVzZSBBSSB0YWtlcyB1cyBsaXRlcmFsbHkhXCInLFxuICAgICAgICAgIGFwcHJvdmFsRGVsdGE6IDE1LFxuICAgICAgICAgIHBhbmljRGVsdGE6IC0xNixcbiAgICAgICAgICBmZWVkYmFjazogJ1N0YW5kaW5nIG92YXRpb24hIFRoYXQgc3VtcyB1cCBBSSBhbGlnbm1lbnQgaW4gcGxhaW4gbGFuZ3VhZ2UuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncGM1X2NsaXBzJyxcbiAgICAgICAgICB0b25lOiAnV0lUVFkgQ0FMTEJBQ0snLFxuICAgICAgICAgIHRleHQ6ICdcIk5ldmVyIHVuZGVyZXN0aW1hdGUgYSBwYXBlcmNsaXBcdTIwMTRhbmQgYWx3YXlzIFJlZC1UZWFtIHlvdXIgcmV3YXJkIGZ1bmN0aW9uIGJlZm9yZSBoaXR0aW5nIERlcGxveSFcIicsXG4gICAgICAgICAgYXBwcm92YWxEZWx0YTogMTAsXG4gICAgICAgICAgcGFuaWNEZWx0YTogLTEwLFxuICAgICAgICAgIGZlZWRiYWNrOiAnVGhlIHByZXNzIGxhdWdocyBhbmQgYXBwbGF1ZHNcdTIwMTRtZW1vcmFibGUgYW5kIHRydWUhJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncGM1X3JvYm90cycsXG4gICAgICAgICAgdG9uZTogJ09WRVJDT05GSURFTlQnLFxuICAgICAgICAgIHRleHQ6ICdcIkp1c3QgZ2l2ZSB0aGUgQUkgYW4gZXZlbiBiaWdnZXIgZ29hbCBuZXh0IHRpbWVcdTIwMTR3aGF0IGNvdWxkIHBvc3NpYmx5IGdvIHdyb25nP1wiJyxcbiAgICAgICAgICBhcHByb3ZhbERlbHRhOiAtNixcbiAgICAgICAgICBwYW5pY0RlbHRhOiA4LFxuICAgICAgICAgIGZlZWRiYWNrOiAnVGhlIGpvdXJuYWxpc3RzIG5lcnZvdXNseSBnbGFuY2UgYXQgdGhlaXIgcGFwZXJjbGlwcyEnLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIHVubG9ja1JhbmtUaXRsZTogJ01BU1RFUiBBSSBBTElHTk1FTlQgR1VBUkRJQU4nLFxuICAgIGxlc3NvblN1bW1hcnk6XG4gICAgICAnWW91IG1hc3RlcmVkIGFsbCA1IHNjZW5hcmlvcyEgQWxpZ25pbmcgcG93ZXJmdWwgQUkgbWVhbnMgZGVzaWduaW5nIGNhcmVmdWwgb2JqZWN0aXZlIGZ1bmN0aW9ucywgdGVzdGluZyBpbiBzYW5kYm94ZXMsIHByb3RlY3RpbmcgaHVtYW4gYXV0b25vbXksIGFuZCBjb21tdW5pY2F0aW5nIG9wZW5seS4nLFxuICB9LFxuXTtcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlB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QUFNLG1CQUFvQztBQUFBLElBQy9DO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxpQkFDRTtBQUFBLE1BQ0Ysa0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsaUJBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULGlCQUNFO0FBQUEsTUFDRixrQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxpQkFDRTtBQUFBLE1BQ0Ysa0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsaUJBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULGlCQUNFO0FBQUEsTUFDRixrQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxpQkFDRTtBQUFBLE1BQ0Ysa0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsaUJBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULGlCQUNFO0FBQUEsTUFDRixrQkFDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBRU8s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QVMsTUFBTTtBQUFBLElBQ3ZCO0FBRUEsVUFBTSxXQUFXLElBQUksZ0JBQWdCO0FBQ3JDLFVBQU0sS0FBSyxJQUFJLFVBQVU7QUFDekIsVUFBTSxhQUFhLElBQUksMkJBQTJCLFVBQVUsRUFBRTtBQUU5RCxVQUFNLGFBQWEsSUFBSSxlQUFBQSxRQUFPLEtBQUs7QUFBQSxNQUNqQyxNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsUUFBUTtBQUFBLElBQ2xCLENBQUM7QUFHRCxlQUFXLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDN0QsUUFBRSxlQUFlO0FBQ2pCLGlCQUFXLFVBQVUsSUFBSTtBQUFBLElBQzNCLENBQUM7QUFDRCxlQUFXLFFBQVEsaUJBQWlCLHdCQUF3QixNQUFNO0FBQ2hFLGlCQUFXLFVBQVUsS0FBSztBQUFBLElBQzVCLENBQUM7QUFHRCxRQUFJLFNBQVMsWUFBWSxJQUFJO0FBQzdCLFVBQU0sT0FBTyxDQUFDLE9BQWU7QUFDM0IsWUFBTSxLQUFLLEtBQUssS0FBSyxLQUFLLFVBQVUsS0FBTSxJQUFJO0FBQzlDLGVBQVM7QUFDVCxpQkFBVyxLQUFLLEVBQUU7QUFDbEIsNEJBQXNCLElBQUk7QUFBQSxJQUM1QjtBQUNBLDBCQUFzQixJQUFJO0FBRTFCLFVBQU0sV0FBVyxLQUFLO0FBR3RCLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxXQUFXLGVBQWU7QUFBQSxNQUNuQztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsRUFBRSxDQUFDO0FBQ2pELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixxQkFBVyxLQUFLLEVBQUU7QUFDbEIsbUJBQVMsUUFBUSxFQUFFO0FBQUEsUUFDckI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsVUFBVSxJQUFJO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFNBQVM7QUFDUCxtQkFBVyxVQUFVLEtBQUs7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsZUFBZTtBQUNiLG1CQUFXLGdCQUFnQjtBQUFBLE1BQzdCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
