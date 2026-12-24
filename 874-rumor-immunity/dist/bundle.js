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

  // ../tmp/pf-build-phaser-shim-UwLXsc/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-UwLXsc/phaser-global-shim.cjs"(exports, module) {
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
        const loaded2 = [];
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
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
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
        return { loaded: loaded2, failed };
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
  var audio = createAudio({
    bgmVolume: 0.36,
    sfxVolume: 0.62,
    muteStorageKey: "rumor_immunity_muted",
    defaultSfxMinGapMs: 55
  });
  var loaded = false;
  var bgmStarted = false;
  async function initAudio() {
    if (loaded) return;
    loaded = true;
    await audio.load({
      bgm: "assets/audio/bgm_network.mp3",
      prebunk: "assets/audio/sfx_prebunk.wav",
      ripple: "assets/audio/sfx_ripple_block.wav",
      factcheck: "assets/audio/sfx_factcheck.wav",
      infect: "assets/audio/sfx_infect.wav",
      alert: "assets/audio/sfx_hoax_alert.wav",
      click: "assets/audio/sfx_click.wav",
      win: "assets/audio/sfx_wave_win.wav",
      loss: "assets/audio/sfx_wave_loss.wav"
    });
  }
  function unlockAndStartBgm() {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }
  function playSfx(key, jitter = 0.04) {
    audio.playSfx(key, { jitter });
  }
  function toggleMute() {
    return audio.toggleMute();
  }
  function isMuted() {
    return audio.isMuted();
  }

  // src/scenes/NetworkScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/education.ts
  var TACTICS = {
    emotion: {
      id: "emotion",
      name: "Emotional Manipulation",
      shortName: "Outrage",
      shieldName: "Emotion Check",
      colorHex: "#fbbf24",
      colorNum: 16498468,
      badgeChar: "!",
      sampleHeadlines: [
        "SHOCKING: Town bans all recess?! Share before deleted!",
        "YOU WON\u2019T BELIEVE what they put in school lunches!",
        "OUTRAGEOUS new rule \u2014 tell everyone right now!"
      ]
    },
    dilemma: {
      id: "dilemma",
      name: "False Dilemma",
      shortName: "Either/Or",
      shieldName: "Spot Dilemma",
      colorHex: "#e879f9",
      colorNum: 15235577,
      badgeChar: "\u21C4",
      sampleHeadlines: [
        "Either ban all smartphones or lose all privacy forever!",
        "Pick a side: cancel sports OR cancel art class!",
        "Only two choices left \u2014 share if you care!"
      ]
    },
    expert: {
      id: "expert",
      name: "Fake Experts",
      shortName: "Fake Expert",
      shieldName: "Verify Expert",
      colorHex: "#fb7185",
      colorNum: 16478597,
      badgeChar: "\u2605",
      sampleHeadlines: [
        "Famous actor says drinking salt water cures colds!",
        'Mystery "Institute" claims homework shrinks brains!',
        "Self-proclaimed genius warns Wi-Fi stops plants growing!"
      ]
    }
  };
  var TOOL_COSTS = {
    prebunk: 15,
    factcheck: 30,
    broadcast: 40
  };
  var CONCEPTS = {
    prebunking: {
      id: "prebunking",
      kicker: "Core Strategy \u2022 Psychological Vaccine",
      title: "What is Prebunking?",
      body: "Just like a medical vaccine shows your immune system a harmless blueprint of a germ, <strong>prebunking</strong> teaches people to recognize misleading tricks <em>before</em> a viral hoax arrives. Shielded nodes cost only <strong>15 Energy</strong>, deploy instantly, and block matching hoaxes with a calming blue ripple!",
      realLifeTip: '<strong>Real-Life Tip:</strong> Before hitting "Share" on a wild post, pause for 5 seconds and ask: "What trick is this post using to get my click?"'
    },
    r0: {
      id: "r0",
      kicker: "Epidemiology Metric \u2022 Live Spread Rate",
      title: "Understanding R0 (Spread Rate)",
      body: '<strong>R0</strong> ("R-naught") measures how many other people one person spreads a rumor to on average. If <strong>R0 is above 1.0</strong>, the hoax grows rapidly\u2014especially across bright <strong>Close Friend</strong> links. Drive <strong>R0 below 1.0</strong> and the rumor naturally dies out!',
      realLifeTip: "<strong>Real-Life Tip:</strong> You don\u2019t have to convince everyone on the internet\u2014when enough people refuse to reshare, a rumor runs out of fuel."
    },
    emotion: {
      id: "emotion",
      kicker: "Manipulation Tactic #1 \u2022 Emotion Check",
      title: "Emotional Manipulation",
      body: 'Hoaxes often use <strong>anger, fear, or shock</strong> ("SHARE BEFORE DELETED!") because strong feelings make people reshare up to 6\xD7 faster without checking facts. Deploy the <strong>Emotion Check</strong> shield on bright Hub nodes before the countdown reaches zero.',
      realLifeTip: "<strong>Real-Life Tip:</strong> If a headline makes your heart race or makes you instantly furious, that\u2019s a huge clue to stop and check the source first."
    },
    factcheck: {
      id: "factcheck",
      kicker: "Reactive Tool \u2022 Compare Strategies",
      title: "Post-Hoc Fact-Checking",
      body: "Once a node is already infected (coral-red), a Prebunk Shield won\u2019t help\u2014you must use <strong>Fact-Check</strong>. Notice how Fact-Checking costs <strong>30 Energy</strong> (twice as much!) and takes nearly <strong>3 seconds</strong> to verify while the rumor can still spread. Stopping rumors <em>early</em> with Prebunking is much faster!",
      realLifeTip: "<strong>Real-Life Tip:</strong> Correcting a rumor after your friends already shared it is hard work\u2014warning friends about common scams ahead of time works much better."
    },
    dilemma: {
      id: "dilemma",
      kicker: "Manipulation Tactic #2 \u2022 New Hoax Type",
      title: 'False Dilemmas ("Either/Or" Traps)',
      body: 'A <strong>False Dilemma</strong> pretends there are only two extreme choices ("Either ban all screens OR fail school!") when sensible middle-ground options exist. Match purple False Dilemma hoaxes with the <strong>Spot Dilemma</strong> prebunk shield!',
      realLifeTip: '<strong>Real-Life Tip:</strong> Whenever a post says "You\u2019re either with us or against us," ask: "What third or fourth option are they leaving out?"'
    },
    lateral_reading: {
      id: "lateral_reading",
      kicker: "Real-World Skill Unlocked \u2022 Wave 2",
      title: "Lateral Reading Radar",
      body: "Professional fact-checkers don\u2019t just stare at one website\u2014they open a new tab to see what trusted sources say about it. That\u2019s <strong>Lateral Reading</strong>! Your network radar now highlights the <strong>next hoax\u2019s entry node</strong> early so you can shield it in time.",
      realLifeTip: '<strong>Real-Life Tip:</strong> Open a new browser tab and search the website or claim\u2019s name plus the word "fact check" or "reviews".'
    },
    expert: {
      id: "expert",
      kicker: "Manipulation Tactic #3 \u2022 New Hoax Type",
      title: "Fake Experts",
      body: "<strong>Fake Experts</strong> use fancy-sounding titles, lab coats, or celebrities speaking outside their real field to make a hoax look trustworthy. Use the <strong>Verify Expert</strong> shield to inoculate nodes against crimson Fake Expert hoaxes!",
      realLifeTip: '<strong>Real-Life Tip:</strong> Check if the quoted "expert" actually has credentials in that specific topic\u2014and whether independent scientists agree.'
    },
    source_verification: {
      id: "source_verification",
      kicker: "Real-World Skill Unlocked \u2022 Wave 3",
      title: "Source Verification & Herd Immunity",
      body: "Teaching people how to verify sources creates a ripple effect! Now, whenever a <strong>Prebunk Shield blocks a hoax</strong>, that node shares its tip with <strong>1 unprotected close friend</strong>, automatically shielding them too.",
      realLifeTip: '<strong>Real-Life Tip:</strong> Politely sharing a quick "Here\u2019s how I spotted this was fake" tip with a friend helps protect their whole friend group.'
    },
    broadcast: {
      id: "broadcast",
      kicker: "Real-World Skill Unlocked \u2022 Wave 4",
      title: "Community Broadcast",
      body: "In a multi-tactic viral storm, schools and community hubs can run media-literacy campaigns together. Select <strong>Broadcast (40 \u26A1)</strong> and tap any node to place a universal calming blue shield on that node <em>and</em> up to 3 of its closest friends!",
      realLifeTip: "<strong>Real-Life Tip:</strong> Talking about media literacy in classrooms, clubs, and family dinners builds community-wide rumor immunity."
    }
  };
  var WAVES = [
    {
      waveNumber: 1,
      title: "The Outrage Chain",
      subtitle: "Learn Prebunking vs. Fact-Checking against Emotional Manipulation",
      nodeCount: 15,
      hubCount: 2,
      durationSeconds: 48,
      initialHoaxDelay: 12,
      hoaxInterval: 17,
      totalHoaxBursts: 2,
      allowedTactics: ["emotion"],
      unlockedTools: ["prebunk_emotion", "factcheck"],
      hasLateralReading: false,
      hasSourceVerification: false,
      maxInfectedFailRatio: 0.62,
      maxInfectedWinRatio: 0.4,
      startingEnergy: 65,
      energyPerSecond: 3.6,
      introConcepts: []
      // Wave 1 uses the interactive tutorial + triggers concepts organically
    },
    {
      waveNumber: 2,
      title: "The Either/Or Trap",
      subtitle: "False Dilemmas arrive \u2014 Lateral Reading Radar unlocked!",
      nodeCount: 18,
      hubCount: 3,
      durationSeconds: 56,
      initialHoaxDelay: 11,
      hoaxInterval: 15,
      totalHoaxBursts: 3,
      allowedTactics: ["emotion", "dilemma"],
      unlockedTools: ["prebunk_emotion", "prebunk_dilemma", "factcheck"],
      hasLateralReading: true,
      hasSourceVerification: false,
      maxInfectedFailRatio: 0.6,
      maxInfectedWinRatio: 0.38,
      startingEnergy: 70,
      energyPerSecond: 4.1,
      introConcepts: ["dilemma", "lateral_reading"]
    },
    {
      waveNumber: 3,
      title: "The Phony Doctor",
      subtitle: "Fake Experts join the mix \u2014 Source Verification ripple unlocked!",
      nodeCount: 21,
      hubCount: 3,
      durationSeconds: 62,
      initialHoaxDelay: 11,
      hoaxInterval: 14,
      totalHoaxBursts: 4,
      allowedTactics: ["emotion", "dilemma", "expert"],
      unlockedTools: ["prebunk_emotion", "prebunk_dilemma", "prebunk_expert", "factcheck"],
      hasLateralReading: true,
      hasSourceVerification: true,
      maxInfectedFailRatio: 0.6,
      maxInfectedWinRatio: 0.35,
      startingEnergy: 75,
      energyPerSecond: 4.5,
      introConcepts: ["expert", "source_verification"]
    },
    {
      waveNumber: 4,
      title: "Viral Storm",
      subtitle: "All tactics at once \u2014 Community Broadcast unlocked!",
      nodeCount: 24,
      hubCount: 4,
      durationSeconds: 68,
      initialHoaxDelay: 10,
      hoaxInterval: 13,
      totalHoaxBursts: 5,
      allowedTactics: ["emotion", "dilemma", "expert"],
      unlockedTools: ["prebunk_emotion", "prebunk_dilemma", "prebunk_expert", "factcheck", "broadcast"],
      hasLateralReading: true,
      hasSourceVerification: true,
      maxInfectedFailRatio: 0.6,
      maxInfectedWinRatio: 0.35,
      startingEnergy: 85,
      energyPerSecond: 5,
      introConcepts: ["broadcast"]
    }
  ];

  // src/scenes/NetworkScene.ts
  var NetworkScene = class extends import_phaser.default.Scene {
    sim;
    onHudSync;
    bgImage;
    edgeGfx;
    fxGfx;
    nodeVisuals = [];
    calloutPool = [];
    hoveredNodeId = -1;
    nodeBaseScale = 0.14;
    hudSyncAccum = 0;
    resizeBound = false;
    constructor() {
      super({ key: "NetworkScene" });
    }
    bindSimulation(sim, onHudSync) {
      this.sim = sim;
      this.onHudSync = onHudSync;
    }
    preload() {
      this.load.image("network_bg", "assets/backgrounds/network_bg.png");
      this.load.spritesheet("node_states", "assets/sprites/node_states_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.bgImage = this.add.image(0, 0, "network_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.edgeGfx = this.add.graphics().setDepth(2);
      this.fxGfx = this.add.graphics().setDepth(6);
      this.rebuildNodeVisuals();
      this.layoutViewport(this.scale.width, this.scale.height);
      this.input.on("pointerdown", (pointer) => {
        unlockAndStartBgm();
        if (!this.sim || this.sim.screen !== "playing" || this.sim.paused) return;
        const hitId = this.findNearestNode(pointer.x, pointer.y);
        if (hitId >= 0) {
          this.sim.deployToolOnNode(hitId);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.sim || this.sim.screen !== "playing") {
          this.hoveredNodeId = -1;
          return;
        }
        this.hoveredNodeId = this.findNearestNode(pointer.x, pointer.y);
        this.input.setDefaultCursor(this.hoveredNodeId >= 0 ? "pointer" : "default");
      });
      const handleResize = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", handleResize);
      this.resizeBound = true;
      const handleGraphRebuilt = () => {
        this.rebuildNodeVisuals();
        this.layoutViewport(this.scale.width, this.scale.height);
      };
      const handleTutorialChanged = () => {
        requestAnimationFrame(() => {
          if (this.scene.isActive()) {
            this.layoutViewport(this.scale.width, this.scale.height);
          }
        });
      };
      this.sim.on("graphRebuilt", handleGraphRebuilt);
      this.sim.on("tutorialChanged", handleTutorialChanged);
      this.events.once("shutdown", () => {
        if (this.resizeBound) {
          this.scale.off("resize", handleResize);
          this.resizeBound = false;
        }
        this.sim.off("graphRebuilt", handleGraphRebuilt);
        this.sim.off("tutorialChanged", handleTutorialChanged);
        this.nodeVisuals = [];
        this.calloutPool = [];
      });
    }
    rebuildNodeVisuals() {
      for (const v of this.nodeVisuals) {
        v.sprite.destroy();
        v.label.destroy();
        v.tacticBadge.destroy();
      }
      this.nodeVisuals = [];
      if (!this.sim) return;
      for (const node of this.sim.nodes) {
        const sprite = this.add.sprite(node.x, node.y, "node_states", 0).setDepth(4);
        const label = this.add.text(node.x, node.y + 32, node.isHub ? `${node.label} \u2605` : node.label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "12px",
          color: node.isHub ? "#bae6fd" : "#cbd5e1",
          stroke: "#040b18",
          strokeThickness: 3
        }).setOrigin(0.5, 0).setDepth(5);
        const tacticBadge = this.add.text(node.x + 18, node.y - 18, "", {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "13px",
          color: "#ffffff",
          backgroundColor: "#0c182e",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5, 0.5).setDepth(7).setVisible(false);
        this.nodeVisuals.push({ sprite, label, tacticBadge });
      }
    }
    layoutViewport(width, height) {
      if (!this.bgImage || !this.sim) return;
      this.bgImage.setPosition(width / 2, height / 2);
      const scaleX = width / Math.max(1, this.bgImage.width);
      const scaleY = height / Math.max(1, this.bgImage.height);
      this.bgImage.setScale(Math.max(scaleX, scaleY));
      const isNarrow = width < 680;
      const isShort = height < 460;
      const topEl = document.getElementById("hud-top-stack");
      const bottomEl = document.getElementById("hud-bottom");
      const measuredTop = topEl ? Math.ceil(topEl.getBoundingClientRect().height) : 0;
      const measuredBottom = bottomEl ? Math.ceil(bottomEl.getBoundingClientRect().height) : 0;
      const topSafe = Math.max(isShort ? 84 : isNarrow ? 150 : 128, measuredTop + 18);
      const bottomSafe = Math.max(isShort ? 68 : 88, measuredBottom + 16);
      const sideSafe = isNarrow ? 30 : 60;
      const playW = Math.max(140, width - sideSafe * 2);
      const playH = Math.max(120, height - topSafe - bottomSafe);
      this.sim.layoutToRect(sideSafe, topSafe, playW, playH);
      const minDim = Math.min(playW, playH);
      const desiredPx = import_phaser.default.Math.Clamp(minDim * 0.115, 42, 68);
      this.nodeBaseScale = desiredPx / 512;
      for (let i = 0; i < this.nodeVisuals.length; i++) {
        const node = this.sim.nodes[i];
        const vis = this.nodeVisuals[i];
        if (!node || !vis) continue;
        const hubBoost = node.isHub ? 1.18 : 1;
        vis.sprite.setPosition(node.x, node.y).setScale(this.nodeBaseScale * hubBoost);
        const r = 512 * this.nodeBaseScale * hubBoost * 0.42;
        vis.label.setPosition(node.x, node.y + r + 3);
        vis.tacticBadge.setPosition(node.x + r * 0.72, node.y - r * 0.72);
      }
    }
    findNearestNode(px, py) {
      let bestId = -1;
      let bestDist = 42;
      for (const node of this.sim.nodes) {
        const d = Math.hypot(px - node.x, py - node.y);
        const radius = node.isHub ? 46 : 38;
        if (d <= radius && d < bestDist) {
          bestDist = d;
          bestId = node.id;
        }
      }
      return bestId;
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = delta / 1e3;
      this.sim.step(dt);
      this.renderGraph(_time / 1e3);
      this.hudSyncAccum += dt;
      if (this.hudSyncAccum >= 0.12) {
        this.hudSyncAccum = 0;
        this.onHudSync?.();
      }
    }
    renderGraph(nowSec) {
      this.edgeGfx.clear();
      this.fxGfx.clear();
      for (const edge of this.sim.edges) {
        const a = this.sim.nodes[edge.a];
        const b = this.sim.nodes[edge.b];
        if (!a || !b) continue;
        const isClose = edge.closeness === "close";
        const baseColor = isClose ? 3718648 : 4674921;
        const baseAlpha = isClose ? 0.52 : 0.28;
        const width = isClose ? 3.2 : 1.6;
        if (isClose) {
          this.edgeGfx.lineStyle(7, 959977, 0.14 + edge.activity * 0.22);
          this.edgeGfx.lineBetween(a.x, a.y, b.x, b.y);
        }
        const activeColor = edge.activity > 0.1 ? 8246268 : baseColor;
        this.edgeGfx.lineStyle(width + edge.activity * 1.4, activeColor, Math.min(0.95, baseAlpha + edge.activity * 0.4));
        this.edgeGfx.lineBetween(a.x, a.y, b.x, b.y);
      }
      for (let i = 0; i < this.sim.nodes.length; i++) {
        const node = this.sim.nodes[i];
        const vis = this.nodeVisuals[i];
        if (!vis) continue;
        const frame = node.status === "prebunked" ? 1 : node.status === "infected" ? 2 : node.status === "factchecked" ? 3 : 0;
        vis.sprite.setFrame(frame);
        const hubBoost = node.isHub ? 1.18 : 1;
        const pulse = node.pulseTimer > 0 ? 1 + Math.sin(node.pulseTimer * Math.PI * 3) * 0.12 : 1;
        const hoverBoost = this.hoveredNodeId === node.id ? 1.09 : 1;
        vis.sprite.setPosition(node.x, node.y).setScale(this.nodeBaseScale * hubBoost * pulse * hoverBoost);
        const r = 512 * this.nodeBaseScale * hubBoost * 0.42;
        if (node.isHub) {
          const glowAlpha = 0.28 + 0.12 * Math.sin(nowSec * 3 + node.id);
          this.fxGfx.lineStyle(2, 8246268, glowAlpha);
          this.fxGfx.strokeCircle(node.x, node.y, r + 6);
        }
        if (node.status === "prebunked") {
          const shieldPulse = 0.22 + 0.1 * Math.sin(nowSec * 2.6 + node.id);
          this.fxGfx.fillStyle(959977, shieldPulse * 0.45);
          this.fxGfx.fillCircle(node.x, node.y, r + 4);
          this.fxGfx.lineStyle(2.2, 3718648, 0.72);
          this.fxGfx.strokeCircle(node.x, node.y, r + 3);
        }
        if ((node.status === "prebunked" || node.status === "infected") && node.tactic) {
          const info = TACTICS[node.tactic];
          vis.tacticBadge.setVisible(true);
          vis.tacticBadge.setText(info.badgeChar);
          vis.tacticBadge.setColor(info.colorHex);
          vis.tacticBadge.setPosition(node.x + r * 0.72, node.y - r * 0.72);
        } else {
          vis.tacticBadge.setVisible(false);
        }
        if (node.status === "infected" && node.factCheckProgress > 0) {
          this.fxGfx.lineStyle(4, 3462041, 0.95);
          this.fxGfx.beginPath();
          this.fxGfx.arc(
            node.x,
            node.y,
            r + 8,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * Math.min(1, node.factCheckProgress),
            false
          );
          this.fxGfx.strokePath();
        }
        if (this.hoveredNodeId === node.id && this.sim.screen === "playing") {
          this.fxGfx.lineStyle(2.5, 14742270, 0.9);
          this.fxGfx.strokeCircle(node.x, node.y, r + 10);
        }
        if (this.sim.tutorialStep === 1 && node.id === this.sim.tutorialTargetHubId) {
          const tPulse = nowSec * 1.4 % 1;
          this.fxGfx.lineStyle(3.5, 8246268, (1 - tPulse) * 0.95);
          this.fxGfx.strokeCircle(node.x, node.y, r + 8 + tPulse * 26);
        }
      }
      if (this.sim.screen === "playing" && this.sim.waveConfig.hasLateralReading && this.sim.scheduledHoax) {
        const target = this.sim.nodes[this.sim.scheduledHoax.targetNodeId];
        if (target) {
          const info = TACTICS[this.sim.scheduledHoax.tactic];
          const pulse = 0.5 + 0.5 * Math.sin(nowSec * 6);
          this.fxGfx.lineStyle(3, info.colorNum, 0.45 + pulse * 0.45);
          this.fxGfx.strokeCircle(target.x, target.y, 34 + pulse * 8);
        }
      }
      for (const p of this.sim.packets) {
        const from = this.sim.nodes[p.fromId];
        const to = this.sim.nodes[p.toId];
        if (!from || !to) continue;
        const x = import_phaser.default.Math.Linear(from.x, to.x, p.progress);
        const y = import_phaser.default.Math.Linear(from.y, to.y, p.progress);
        const color = TACTICS[p.tactic].colorNum;
        this.fxGfx.fillStyle(color, 0.28);
        this.fxGfx.fillCircle(x, y, 13);
        this.fxGfx.fillStyle(color, 0.92);
        this.fxGfx.fillCircle(x, y, 6.5);
        this.fxGfx.fillStyle(16777215, 0.9);
        this.fxGfx.fillCircle(x, y, 2.8);
      }
      for (const rip of this.sim.ripples) {
        const t = Math.min(1, rip.age / rip.duration);
        const easeOut = 1 - Math.pow(1 - t, 3);
        const radius = 14 + easeOut * rip.maxRadius;
        const alpha = (1 - t) * (rip.kind === "block" || rip.kind === "broadcast" ? 0.85 : 0.65);
        this.fxGfx.lineStyle(rip.kind === "block" ? 4 : 3, rip.color, alpha);
        this.fxGfx.strokeCircle(rip.x, rip.y, radius);
        if (rip.kind === "block" || rip.kind === "broadcast") {
          const r2 = Math.max(8, radius * 0.68);
          this.fxGfx.lineStyle(2.5, 12248829, alpha * 0.72);
          this.fxGfx.strokeCircle(rip.x, rip.y, r2);
          this.fxGfx.fillStyle(3718648, alpha * 0.14);
          this.fxGfx.fillCircle(rip.x, rip.y, r2);
        }
      }
      while (this.calloutPool.length < this.sim.callouts.length) {
        const txt = this.add.text(0, 0, "", {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "13px",
          color: "#ffffff",
          stroke: "#040b18",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setDepth(9);
        this.calloutPool.push(txt);
      }
      for (let i = 0; i < this.calloutPool.length; i++) {
        const txt = this.calloutPool[i];
        const c = this.sim.callouts[i];
        if (!c) {
          txt.setVisible(false);
          continue;
        }
        const alpha = 1 - Math.pow(c.age / c.duration, 2);
        txt.setVisible(true).setPosition(c.x, c.y).setText(c.text).setColor(c.color).setAlpha(alpha);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/network.ts
  var NODE_NAMES = [
    "Ava",
    "Leo",
    "Maya",
    "Sam",
    "Zoe",
    "Noah",
    "Chloe",
    "Eli",
    "Priya",
    "Owen",
    "Nora",
    "Liam",
    "Hana",
    "Ezra",
    "Tessa",
    "Milo",
    "Ruby",
    "Kai",
    "Sora",
    "Jude",
    "Amara",
    "Theo",
    "Lina",
    "Caleb",
    "Kira",
    "Mateo"
  ];
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var NetworkSimulation = class extends eventemitter3_default {
    screen = "title";
    waveIndex = 0;
    // 0..WAVES.length-1
    waveConfig = WAVES[0];
    paused = false;
    score = 0;
    lives = 3;
    nodes = [];
    edges = [];
    packets = [];
    ripples = [];
    callouts = [];
    energy = 65;
    maxEnergy = 120;
    selectedTool = "prebunk_emotion";
    waveElapsed = 0;
    r0 = 0;
    scheduledHoax = null;
    hoaxesLaunched = 0;
    /** Interactive onboarding tutorial step on Wave 1 (0 = inactive, 1..3 = active) */
    tutorialStep = 0;
    tutorialTargetHubId = -1;
    seenConcepts = /* @__PURE__ */ new Set();
    stats = this.createEmptyStats();
    nextPacketId = 1;
    nextRippleId = 1;
    nextCalloutId = 1;
    rng = mulberry32(1337);
    ambientTimer = 0;
    constructor() {
      super();
      this.buildGraph(WAVES[0], 101);
    }
    createEmptyStats() {
      return {
        prebunksDeployed: 0,
        prebunkBlocks: 0,
        prebunkEnergySpent: 0,
        factChecksStarted: 0,
        factChecksCompleted: 0,
        factCheckEnergySpent: 0,
        peakInfectedRatio: 0,
        finalR0: 0,
        totalInfections: 0,
        broadcastsUsed: 0
      };
    }
    startWave(waveNumber) {
      const idx = Math.max(0, Math.min(WAVES.length - 1, waveNumber - 1));
      this.waveIndex = idx;
      this.waveConfig = WAVES[idx];
      this.screen = "playing";
      this.paused = false;
      this.waveElapsed = 0;
      this.hoaxesLaunched = 0;
      this.energy = this.waveConfig.startingEnergy;
      this.selectedTool = this.waveConfig.unlockedTools[0];
      this.packets = [];
      this.ripples = [];
      this.callouts = [];
      this.stats = this.createEmptyStats();
      this.buildGraph(this.waveConfig, 100 + waveNumber * 73);
      this.scheduleNextHoax(this.waveConfig.initialHoaxDelay);
      this.recomputeR0();
      if (waveNumber === 1) {
        this.tutorialStep = 1;
        const firstHub = this.nodes.find((n) => n.isHub);
        this.tutorialTargetHubId = firstHub ? firstHub.id : 0;
        this.emit("tutorialChanged", this.tutorialStep);
      } else {
        this.tutorialStep = 0;
        this.tutorialTargetHubId = -1;
        this.emit("tutorialChanged", 0);
        for (const c of this.waveConfig.introConcepts) {
          this.triggerConceptOnce(c);
        }
      }
      this.emit("stateChanged");
    }
    triggerConceptOnce(conceptId) {
      if (this.seenConcepts.has(conceptId)) return;
      this.seenConcepts.add(conceptId);
      this.emit("concept", conceptId);
    }
    buildGraph(cfg, seed) {
      this.rng = mulberry32(seed);
      this.nodes = [];
      this.edges = [];
      const count = cfg.nodeCount;
      const hubs = cfg.hubCount;
      const placed = [];
      for (let h = 0; h < hubs; h++) {
        const frac = hubs === 1 ? 0.5 : (h + 0.5) / hubs;
        const nx = 0.22 + frac * 0.56 + (this.rng() - 0.5) * 0.06;
        const ny = 0.36 + (h % 2 === 0 ? -0.08 : 0.1) + (this.rng() - 0.5) * 0.08;
        placed.push({ nx, ny, isHub: true });
      }
      const minDist = count > 20 ? 0.125 : 0.145;
      for (let i = hubs; i < count; i++) {
        let bestX = 0.5;
        let bestY = 0.5;
        let bestMinD = -1;
        for (let attempt = 0; attempt < 55; attempt++) {
          const cx = 0.08 + this.rng() * 0.84;
          const cy = 0.12 + this.rng() * 0.76;
          let dMin = 999;
          for (const p of placed) {
            const dx = (cx - p.nx) * 1.35;
            const dy = cy - p.ny;
            const d = Math.hypot(dx, dy);
            if (d < dMin) dMin = d;
          }
          if (dMin >= minDist) {
            bestX = cx;
            bestY = cy;
            bestMinD = dMin;
            break;
          }
          if (dMin > bestMinD) {
            bestMinD = dMin;
            bestX = cx;
            bestY = cy;
          }
        }
        placed.push({ nx: bestX, ny: bestY, isHub: false });
      }
      for (let iter = 0; iter < 8; iter++) {
        for (let i = 0; i < placed.length; i++) {
          let fx = 0;
          let fy = 0;
          for (let j = 0; j < placed.length; j++) {
            if (i === j) continue;
            const dx = placed[i].nx - placed[j].nx;
            const dy = placed[i].ny - placed[j].ny;
            const dist = Math.hypot(dx * 1.3, dy) + 1e-3;
            if (dist < 0.17) {
              const push = (0.17 - dist) * 0.22;
              fx += dx / dist * push;
              fy += dy / dist * push;
            }
          }
          placed[i].nx = Math.max(0.07, Math.min(0.93, placed[i].nx + fx));
          placed[i].ny = Math.max(0.11, Math.min(0.89, placed[i].ny + fy));
        }
      }
      for (let i = 0; i < placed.length; i++) {
        this.nodes.push({
          id: i,
          label: NODE_NAMES[i % NODE_NAMES.length],
          nx: placed[i].nx,
          ny: placed[i].ny,
          x: 0,
          y: 0,
          isHub: placed[i].isHub,
          degree: 0,
          status: "susceptible",
          tactic: null,
          factCheckImmunityTimer: 0,
          factCheckProgress: 0,
          spreadTimer: 0,
          pulseTimer: 0,
          blocksCount: 0
        });
      }
      const edgeSet = /* @__PURE__ */ new Set();
      const addEdge = (a, b, closeness) => {
        if (a === b) return;
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        const key = `${lo}-${hi}`;
        if (edgeSet.has(key)) return;
        edgeSet.add(key);
        this.edges.push({
          id: this.edges.length,
          a: lo,
          b: hi,
          closeness,
          activity: 0
        });
        this.nodes[lo].degree++;
        this.nodes[hi].degree++;
      };
      for (let i = hubs; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        let nearestHub = 0;
        let nearestHubDist = Infinity;
        for (let h = 0; h < hubs; h++) {
          const d = Math.hypot(n.nx - this.nodes[h].nx, n.ny - this.nodes[h].ny);
          if (d < nearestHubDist) {
            nearestHubDist = d;
            nearestHub = h;
          }
        }
        addEdge(i, nearestHub, nearestHubDist < 0.28 ? "close" : "casual");
        const peers = this.nodes.filter((other) => other.id !== i && other.id !== nearestHub).map((other) => ({
          id: other.id,
          d: Math.hypot(n.nx - other.nx, n.ny - other.ny)
        })).sort((u, v) => u.d - v.d);
        if (peers[0]) {
          addEdge(i, peers[0].id, peers[0].d < 0.22 ? "close" : "casual");
        }
        if (peers[1] && peers[1].d < 0.29 && this.rng() < 0.55) {
          addEdge(i, peers[1].id, "casual");
        }
      }
      for (let h = 0; h < hubs - 1; h++) {
        addEdge(h, h + 1, "casual");
      }
      this.emit("graphRebuilt");
    }
    layoutToRect(left, top, width, height) {
      for (const node of this.nodes) {
        node.x = left + node.nx * width;
        node.y = top + node.ny * height;
      }
    }
    scheduleNextHoax(delaySeconds) {
      if (this.hoaxesLaunched >= this.waveConfig.totalHoaxBursts) {
        this.scheduledHoax = null;
        return;
      }
      const tactics = this.waveConfig.allowedTactics;
      const tactic = tactics[(this.hoaxesLaunched + tactics.length - 1) % tactics.length];
      const headlines = TACTICS[tactic].sampleHeadlines;
      const headline = headlines[this.hoaxesLaunched % headlines.length];
      const candidates = this.nodes.filter((n) => n.status === "susceptible");
      const pool = candidates.length > 0 ? candidates : this.nodes;
      let target;
      if (this.hoaxesLaunched === 0 && this.waveConfig.waveNumber === 1) {
        const hubNeighbors = this.getNeighbors(this.tutorialTargetHubId).filter((nb) => !nb.node.isHub);
        target = hubNeighbors.length > 0 ? hubNeighbors[0].node : pool[0];
      } else {
        target = pool[Math.floor(this.rng() * pool.length)];
      }
      this.scheduledHoax = {
        timeRemaining: delaySeconds,
        tactic,
        targetNodeId: target.id,
        headline
      };
    }
    getNeighbors(nodeId) {
      const out = [];
      for (const edge of this.edges) {
        if (edge.a === nodeId) {
          out.push({ node: this.nodes[edge.b], edge });
        } else if (edge.b === nodeId) {
          out.push({ node: this.nodes[edge.a], edge });
        }
      }
      return out;
    }
    setTool(tool) {
      if (!this.waveConfig.unlockedTools.includes(tool)) return;
      this.selectedTool = tool;
      this.emit("sfx", "click");
      this.emit("stateChanged");
    }
    getToolCost(tool) {
      if (tool === "factcheck") return TOOL_COSTS.factcheck;
      if (tool === "broadcast") return TOOL_COSTS.broadcast;
      return TOOL_COSTS.prebunk;
    }
    deployToolOnNode(nodeId) {
      if (this.screen !== "playing" || this.paused) return false;
      const node = this.nodes[nodeId];
      if (!node) return false;
      if (this.selectedTool.startsWith("prebunk_")) {
        const tactic = this.selectedTool.replace("prebunk_", "");
        if (node.status === "infected") {
          this.spawnCallout(node.x, node.y - 24, "Already infected! Use Fact-Check", "#fb7185");
          this.triggerConceptOnce("factcheck");
          return false;
        }
        if (node.status === "prebunked" && node.tactic === tactic) {
          this.spawnCallout(node.x, node.y - 24, "Already shielded!", "#7dd3fc");
          return false;
        }
        if (this.energy < TOOL_COSTS.prebunk) {
          this.spawnCallout(node.x, node.y - 24, "Need 15 \u26A1 Energy", "#fbbf24");
          return false;
        }
        this.energy -= TOOL_COSTS.prebunk;
        node.status = "prebunked";
        node.tactic = tactic;
        node.pulseTimer = 0.55;
        this.stats.prebunksDeployed++;
        this.stats.prebunkEnergySpent += TOOL_COSTS.prebunk;
        this.score += 15;
        this.spawnRipple(node.x, node.y, node.id, 3718648, 66, 0.75, "deploy");
        this.spawnCallout(node.x, node.y - 26, `${TACTICS[tactic].shieldName} Shield!`, "#7dd3fc");
        this.emit("sfx", "prebunk");
        if (this.tutorialStep === 1) {
          this.tutorialStep = 2;
          this.emit("tutorialChanged", this.tutorialStep);
        } else if (this.tutorialStep === 2 && this.stats.prebunksDeployed >= 3) {
          this.tutorialStep = 3;
          this.emit("tutorialChanged", this.tutorialStep);
        }
        this.recomputeR0();
        this.emit("stateChanged");
        return true;
      }
      if (this.selectedTool === "factcheck") {
        if (node.status !== "infected") {
          this.spawnCallout(node.x, node.y - 24, "Use on red infected nodes", "#6ee7b7");
          return false;
        }
        if (node.factCheckProgress > 0) {
          this.spawnCallout(node.x, node.y - 24, "Verifying...", "#6ee7b7");
          return false;
        }
        if (this.energy < TOOL_COSTS.factcheck) {
          this.spawnCallout(node.x, node.y - 24, "Need 30 \u26A1 Energy", "#fbbf24");
          return false;
        }
        this.energy -= TOOL_COSTS.factcheck;
        node.factCheckProgress = 0.01;
        this.stats.factChecksStarted++;
        this.stats.factCheckEnergySpent += TOOL_COSTS.factcheck;
        this.spawnCallout(node.x, node.y - 26, "Fact-Checking (2.8s)...", "#6ee7b7");
        this.emit("sfx", "factcheck");
        this.triggerConceptOnce("factcheck");
        this.emit("stateChanged");
        return true;
      }
      if (this.selectedTool === "broadcast") {
        if (this.energy < TOOL_COSTS.broadcast) {
          this.spawnCallout(node.x, node.y - 24, "Need 40 \u26A1 Energy", "#fbbf24");
          return false;
        }
        this.energy -= TOOL_COSTS.broadcast;
        this.stats.broadcastsUsed++;
        this.stats.prebunkEnergySpent += TOOL_COSTS.broadcast;
        const upcomingTactic = this.scheduledHoax?.tactic ?? "emotion";
        const targets = [];
        if (node.status !== "infected") targets.push(node);
        const neighbors = this.getNeighbors(node.id).sort((a, b) => (a.edge.closeness === "close" ? -1 : 1) - (b.edge.closeness === "close" ? -1 : 1));
        for (const nb of neighbors) {
          if (targets.length >= 4) break;
          if (nb.node.status === "susceptible" || nb.node.status === "factchecked") {
            targets.push(nb.node);
          }
        }
        for (const t of targets) {
          t.status = "prebunked";
          t.tactic = upcomingTactic;
          t.pulseTimer = 0.7;
          this.stats.prebunksDeployed++;
        }
        this.score += 35;
        this.spawnRipple(node.x, node.y, node.id, 3718648, 150, 1.15, "broadcast");
        this.spawnCallout(node.x, node.y - 28, `Community Shield \xD7${targets.length}!`, "#7dd3fc");
        this.emit("sfx", "ripple");
        this.recomputeR0();
        this.emit("stateChanged");
        return true;
      }
      return false;
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.1);
      if (this.screen === "title") {
        this.ambientTimer += clampedDt;
        if (this.ambientTimer >= 1.6 && this.nodes.length > 0) {
          this.ambientTimer = 0;
          const pick = this.nodes[Math.floor(Math.random() * this.nodes.length)];
          this.spawnRipple(pick.x, pick.y, pick.id, 3718648, 56, 1.1, "block");
        }
        this.updateEffects(clampedDt);
        return;
      }
      if (this.screen !== "playing" || this.paused) {
        this.updateEffects(clampedDt * 0.5);
        return;
      }
      this.waveElapsed += clampedDt;
      this.energy = Math.min(this.maxEnergy, this.energy + this.waveConfig.energyPerSecond * clampedDt);
      if (this.scheduledHoax) {
        this.scheduledHoax.timeRemaining -= clampedDt;
        if (this.scheduledHoax.timeRemaining <= 0) {
          this.launchScheduledHoax();
        }
      }
      for (const node of this.nodes) {
        if (node.pulseTimer > 0) node.pulseTimer = Math.max(0, node.pulseTimer - clampedDt);
        if (node.status === "factchecked" && node.factCheckImmunityTimer > 0) {
          node.factCheckImmunityTimer -= clampedDt;
          if (node.factCheckImmunityTimer <= 0) {
            node.status = "susceptible";
            node.tactic = null;
          }
        }
        if (node.status === "infected") {
          if (node.factCheckProgress > 0) {
            node.factCheckProgress += clampedDt / 2.8;
            if (node.factCheckProgress >= 1) {
              node.factCheckProgress = 0;
              node.status = "factchecked";
              node.tactic = null;
              node.factCheckImmunityTimer = 14;
              node.pulseTimer = 0.6;
              this.stats.factChecksCompleted++;
              this.score += 20;
              this.spawnRipple(node.x, node.y, node.id, 3462041, 64, 0.8, "factcheck");
              this.spawnCallout(node.x, node.y - 24, "Fact-Checked \u2713", "#6ee7b7");
              this.emit("sfx", "factcheck");
              continue;
            }
          }
          node.spreadTimer -= clampedDt;
          if (node.spreadTimer <= 0) {
            node.spreadTimer = node.factCheckProgress > 0 ? 4.4 : 2.9;
            this.emitRumorFromNode(node);
          }
        }
      }
      for (const edge of this.edges) {
        if (edge.activity > 0) {
          edge.activity = Math.max(0, edge.activity - clampedDt * 1.4);
        }
      }
      for (let i = this.packets.length - 1; i >= 0; i--) {
        const p = this.packets[i];
        p.progress += p.speed * clampedDt;
        const edge = this.edges[p.edgeId];
        if (edge) edge.activity = Math.max(edge.activity, 0.75);
        if (p.progress >= 1) {
          this.packets.splice(i, 1);
          this.resolvePacketArrival(p);
        }
      }
      this.updateEffects(clampedDt);
      this.recomputeR0();
      const infectedRatio = this.getInfectedRatio();
      if (infectedRatio > this.stats.peakInfectedRatio) {
        this.stats.peakInfectedRatio = infectedRatio;
      }
      if (infectedRatio >= this.waveConfig.maxInfectedFailRatio) {
        this.finishWave(false, "The viral hoax overwhelmed over 60% of the network!");
        return;
      }
      const activeInfections = this.getInfectedCount();
      if (this.hoaxesLaunched >= this.waveConfig.totalHoaxBursts && !this.scheduledHoax && activeInfections === 0 && this.packets.length === 0) {
        this.score += 120;
        this.finishWave(true, "Every viral hoax was stopped cold \u2014 R0 dropped to 0.0!");
        return;
      }
      if (this.waveElapsed >= this.waveConfig.durationSeconds) {
        const won = infectedRatio <= this.waveConfig.maxInfectedWinRatio && this.r0 < 1.05;
        if (won) {
          this.score += 100;
          this.finishWave(
            true,
            `Great work! You kept infections low (${Math.round(infectedRatio * 100)}%) and pushed R0 to ${this.r0.toFixed(1)}.`
          );
        } else {
          this.finishWave(
            false,
            `R0 stayed at ${this.r0.toFixed(1)} with ${Math.round(infectedRatio * 100)}% infected. Try prebunking bright Hub nodes earlier!`
          );
        }
      }
    }
    launchScheduledHoax() {
      if (!this.scheduledHoax) return;
      const hoax = this.scheduledHoax;
      this.hoaxesLaunched++;
      this.emit("sfx", "alert");
      const target = this.nodes[hoax.targetNodeId];
      if (target) {
        if (target.status === "prebunked" && target.tactic === hoax.tactic) {
          this.handlePrebunkBlock(target, hoax.tactic);
        } else {
          this.infectNode(target, hoax.tactic, true);
        }
      }
      if (this.hoaxesLaunched === 1) {
        this.triggerConceptOnce("r0");
      }
      if (this.hoaxesLaunched < this.waveConfig.totalHoaxBursts) {
        this.scheduleNextHoax(this.waveConfig.hoaxInterval);
      } else {
        this.scheduledHoax = null;
      }
      this.emit("stateChanged");
    }
    emitRumorFromNode(source) {
      const tactic = source.tactic ?? "emotion";
      const neighbors = this.getNeighbors(source.id).filter(
        (nb) => nb.node.status !== "infected"
      );
      if (neighbors.length === 0) return;
      neighbors.sort((a, b) => (a.edge.closeness === "close" ? -1 : 1) - (b.edge.closeness === "close" ? -1 : 1));
      const maxSends = source.isHub ? 2 : 1;
      let sent = 0;
      for (const nb of neighbors) {
        if (sent >= maxSends) break;
        const alreadyInFlight = this.packets.some(
          (p) => p.fromId === source.id && p.toId === nb.node.id
        );
        if (alreadyInFlight) continue;
        const speed = nb.edge.closeness === "close" ? 0.62 : 0.28;
        this.packets.push({
          id: this.nextPacketId++,
          fromId: source.id,
          toId: nb.node.id,
          edgeId: nb.edge.id,
          tactic,
          progress: 0,
          speed
        });
        sent++;
      }
    }
    resolvePacketArrival(packet) {
      const target = this.nodes[packet.toId];
      if (!target || target.status === "infected") return;
      if (target.status === "prebunked" && target.tactic === packet.tactic) {
        this.handlePrebunkBlock(target, packet.tactic);
        return;
      }
      if (target.status === "prebunked" && target.tactic !== packet.tactic) {
        if (this.rng() < 0.45) {
          this.spawnRipple(target.x, target.y, target.id, 3718648, 54, 0.7, "block");
          this.spawnCallout(target.x, target.y - 24, "Resisted (wrong shield)", "#93c5fd");
          return;
        }
        this.spawnCallout(target.x, target.y - 24, `Need ${TACTICS[packet.tactic].shieldName}!`, "#fbbf24");
        this.infectNode(target, packet.tactic, false);
        return;
      }
      if (target.status === "factchecked") {
        this.spawnRipple(target.x, target.y, target.id, 3462041, 48, 0.65, "factcheck");
        return;
      }
      this.infectNode(target, packet.tactic, false);
    }
    handlePrebunkBlock(node, tactic) {
      node.blocksCount++;
      node.pulseTimer = 0.65;
      this.stats.prebunkBlocks++;
      this.energy = Math.min(this.maxEnergy, this.energy + 6);
      this.score += 30;
      this.spawnRipple(node.x, node.y, node.id, 3718648, 96, 1.05, "block");
      this.spawnCallout(node.x, node.y - 26, "Prebunk Blocked! +6 \u26A1", "#7dd3fc");
      this.emit("sfx", "ripple");
      if (this.tutorialStep > 0 && this.tutorialStep < 3) {
        this.tutorialStep = 3;
        this.emit("tutorialChanged", this.tutorialStep);
      }
      if (this.waveConfig.hasSourceVerification) {
        const friend = this.getNeighbors(node.id).find(
          (nb) => nb.node.status === "susceptible"
        );
        if (friend) {
          friend.node.status = "prebunked";
          friend.node.tactic = tactic;
          friend.node.pulseTimer = 0.55;
          this.spawnRipple(friend.node.x, friend.node.y, friend.node.id, 8246268, 58, 0.75, "deploy");
          this.spawnCallout(friend.node.x, friend.node.y - 24, "Friend Tip Shield!", "#bae6fd");
        }
      }
    }
    infectNode(node, tactic, isPatientZero) {
      node.status = "infected";
      node.tactic = tactic;
      node.factCheckProgress = 0;
      node.spreadTimer = isPatientZero ? 1.5 : 2.3;
      node.pulseTimer = 0.5;
      this.stats.totalInfections++;
      this.spawnRipple(node.x, node.y, node.id, TACTICS[tactic].colorNum, 58, 0.65, "infect");
      this.spawnCallout(
        node.x,
        node.y - 24,
        isPatientZero ? `Hoax Landed: ${TACTICS[tactic].shortName}!` : "Reshared!",
        TACTICS[tactic].colorHex
      );
      this.emit("sfx", "infect");
      if (this.stats.totalInfections === 1 && this.waveConfig.waveNumber === 1) {
        this.triggerConceptOnce("factcheck");
      }
    }
    recomputeR0() {
      const infected = this.nodes.filter((n) => n.status === "infected");
      if (infected.length === 0) {
        const susceptibleRatio = this.nodes.filter((n) => n.status === "susceptible").length / Math.max(1, this.nodes.length);
        this.r0 = this.hoaxesLaunched === 0 ? Number((susceptibleRatio * 2.4).toFixed(2)) : 0;
        return;
      }
      let totalExpectedSecondary = 0;
      for (const inf of infected) {
        const neighbors = this.getNeighbors(inf.id);
        let nodeR = 0;
        for (const nb of neighbors) {
          if (nb.node.status === "susceptible") {
            nodeR += nb.edge.closeness === "close" ? 1.15 : 0.55;
          } else if (nb.node.status === "prebunked" && nb.node.tactic !== inf.tactic) {
            nodeR += 0.25;
          }
        }
        if (inf.factCheckProgress > 0) nodeR *= 0.55;
        totalExpectedSecondary += nodeR;
      }
      this.r0 = Number((totalExpectedSecondary / infected.length).toFixed(2));
    }
    finishWave(won, reason) {
      this.stats.finalR0 = this.r0;
      this.paused = true;
      this.tutorialStep = 0;
      this.emit("tutorialChanged", 0);
      if (won) {
        this.screen = "summary";
        this.emit("sfx", "win");
      } else {
        this.lives = Math.max(0, this.lives - 1);
        this.screen = this.lives > 0 ? "summary" : "gameover";
        this.emit("sfx", "loss");
      }
      this.emit("waveEnd", won, reason);
      this.emit("stateChanged");
    }
    updateEffects(dt) {
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].age += dt;
        if (this.ripples[i].age >= this.ripples[i].duration) {
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        this.callouts[i].age += dt;
        this.callouts[i].y -= dt * 22;
        if (this.callouts[i].age >= this.callouts[i].duration) {
          this.callouts.splice(i, 1);
        }
      }
    }
    spawnRipple(x, y, nodeId, color, maxRadius, duration, kind) {
      if (this.ripples.length > 28) this.ripples.shift();
      this.ripples.push({
        id: this.nextRippleId++,
        x,
        y,
        nodeId,
        color,
        age: 0,
        duration,
        maxRadius,
        kind
      });
    }
    spawnCallout(x, y, text, color) {
      if (this.callouts.length > 10) this.callouts.shift();
      this.callouts.push({
        id: this.nextCalloutId++,
        x,
        y,
        text,
        color,
        age: 0,
        duration: 1.45
      });
    }
    getInfectedCount() {
      return this.nodes.filter((n) => n.status === "infected").length;
    }
    getInfectedRatio() {
      return this.getInfectedCount() / Math.max(1, this.nodes.length);
    }
    getPrebunkedCount() {
      return this.nodes.filter((n) => n.status === "prebunked").length;
    }
  };

  // src/ui/overlay.ts
  var TOOL_CATALOG = [
    {
      tool: "prebunk_emotion",
      label: "Emotion Check",
      cost: TOOL_COSTS.prebunk,
      dotColor: TACTICS.emotion.colorHex,
      keyHint: "1"
    },
    {
      tool: "prebunk_dilemma",
      label: "Spot Dilemma",
      cost: TOOL_COSTS.prebunk,
      dotColor: TACTICS.dilemma.colorHex,
      keyHint: "2"
    },
    {
      tool: "prebunk_expert",
      label: "Verify Expert",
      cost: TOOL_COSTS.prebunk,
      dotColor: TACTICS.expert.colorHex,
      keyHint: "3"
    },
    {
      tool: "factcheck",
      label: "Fact-Check",
      cost: TOOL_COSTS.factcheck,
      dotColor: "#34d399",
      keyHint: "4",
      isFactCheck: true
    },
    {
      tool: "broadcast",
      label: "Broadcast",
      cost: TOOL_COSTS.broadcast,
      dotColor: "#38bdf8",
      keyHint: "5"
    }
  ];
  var OverlayUI = class {
    sim;
    conceptQueue = [];
    modalOpen = false;
    lastWaveWon = false;
    titleOverlay = document.getElementById("title-overlay");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    toolDock = document.getElementById("tool-dock");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepTag = document.getElementById("tutorial-step-tag");
    tutorialText = document.getElementById("tutorial-text");
    btnTutorialNext = document.getElementById("btn-tutorial-next");
    hudWave = document.getElementById("hud-wave");
    hudWaveTimer = document.getElementById("hud-wave-timer");
    pillR0 = document.getElementById("pill-r0");
    hudR0 = document.getElementById("hud-r0");
    hudR0Desc = document.getElementById("hud-r0-desc");
    hudHoaxTimer = document.getElementById("hud-hoax-timer");
    hudHoaxType = document.getElementById("hud-hoax-type");
    hudInfected = document.getElementById("hud-infected");
    hudInfectedBar = document.getElementById("hud-infected-bar");
    hudEnergy = document.getElementById("hud-energy");
    hudScore = document.getElementById("hud-score");
    btnStart = document.getElementById("btn-start-game");
    btnMute = document.getElementById("btn-mute");
    btnGlossary = document.getElementById("btn-glossary");
    titleControlHint = document.getElementById("title-control-hint");
    conceptModal = document.getElementById("concept-modal");
    conceptKicker = document.getElementById("concept-kicker");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptTip = document.getElementById("concept-tip");
    btnConceptOk = document.getElementById("btn-concept-ok");
    summaryModal = document.getElementById("summary-modal");
    summaryKicker = document.getElementById("summary-kicker");
    summaryTitle = document.getElementById("summary-title");
    summaryBody = document.getElementById("summary-body");
    sumPrebunks = document.getElementById("sum-prebunks");
    sumBlocks = document.getElementById("sum-blocks");
    sumPrebunkCost = document.getElementById("sum-prebunk-cost");
    sumFactchecks = document.getElementById("sum-factchecks");
    sumR0 = document.getElementById("sum-r0");
    sumFactCost = document.getElementById("sum-fact-cost");
    summaryTakeaway = document.getElementById("summary-takeaway");
    btnSummaryRetry = document.getElementById("btn-summary-retry");
    btnSummaryNext = document.getElementById("btn-summary-next");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    toolButtons = /* @__PURE__ */ new Map();
    constructor(sim) {
      this.sim = sim;
      this.bindEvents();
      this.updatePointerCopy();
      this.updateMuteLabel();
      this.populateGlossary();
    }
    updatePointerCopy() {
      const coarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.titleControlHint.textContent = coarse ? "Tap any glowing node to deploy calming blue shields or fact-checks" : "Click nodes to deploy shields \u2022 Press 1\u20135 to switch tools";
    }
    bindEvents() {
      const startAction = () => {
        unlockAndStartBgm();
        playSfx("click");
        this.titleOverlay.classList.add("hidden");
        this.hudTop.classList.remove("hidden");
        this.hudBottom.classList.remove("hidden");
        this.sim.lives = 3;
        this.sim.score = 0;
        this.sim.startWave(1);
        this.rebuildToolDock();
        this.sync();
      };
      this.btnStart.addEventListener("click", startAction);
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          startAction();
          return;
        }
        if (this.sim.screen === "playing" && !this.modalOpen) {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < TOOL_CATALOG.length) {
            const tool = TOOL_CATALOG[idx].tool;
            if (this.sim.waveConfig.unlockedTools.includes(tool)) {
              this.sim.setTool(tool);
              this.syncToolDockState();
            }
          }
        }
      });
      this.btnMute.addEventListener("click", () => {
        unlockAndStartBgm();
        toggleMute();
        this.updateMuteLabel();
        playSfx("click");
      });
      this.btnGlossary.addEventListener("click", () => {
        playSfx("click");
        this.openGlossary();
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        playSfx("click");
        this.glossaryModal.classList.add("hidden");
        this.modalOpen = false;
        if (this.sim.screen === "playing" && this.conceptQueue.length === 0) {
          this.sim.paused = false;
        }
      });
      this.btnConceptOk.addEventListener("click", () => {
        playSfx("click");
        this.closeCurrentConcept();
      });
      this.btnTutorialNext.addEventListener("click", () => {
        playSfx("click");
        this.sim.tutorialStep = 0;
        this.updateTutorialBanner(0);
      });
      this.btnSummaryRetry.addEventListener("click", () => {
        playSfx("click");
        this.summaryModal.classList.add("hidden");
        this.modalOpen = false;
        if (this.sim.lives <= 0) this.sim.lives = 3;
        this.sim.startWave(this.sim.waveConfig.waveNumber);
        this.rebuildToolDock();
        this.sync();
      });
      this.btnSummaryNext.addEventListener("click", () => {
        playSfx("click");
        this.summaryModal.classList.add("hidden");
        this.modalOpen = false;
        const nextWave = this.lastWaveWon && this.sim.waveConfig.waveNumber < WAVES.length ? this.sim.waveConfig.waveNumber + 1 : 1;
        if (nextWave === 1) {
          this.sim.lives = 3;
          this.sim.score = 0;
        }
        this.sim.startWave(nextWave);
        this.rebuildToolDock();
        this.sync();
      });
      this.sim.on("concept", (id) => {
        this.enqueueConcept(id);
      });
      this.sim.on("tutorialChanged", (step) => {
        this.updateTutorialBanner(step);
      });
      this.sim.on("waveEnd", (won, reason) => {
        this.showWaveSummary(won, reason);
      });
      this.sim.on("stateChanged", () => {
        this.sync();
      });
    }
    updateMuteLabel() {
      this.btnMute.textContent = isMuted() ? "Muted" : "Audio";
    }
    rebuildToolDock() {
      this.toolDock.innerHTML = "";
      this.toolButtons.clear();
      for (const item of TOOL_CATALOG) {
        if (!this.sim.waveConfig.unlockedTools.includes(item.tool)) continue;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `tool-btn${item.isFactCheck ? " factcheck-btn" : ""}`;
        btn.innerHTML = `
        <span class="tool-key">${item.keyHint}</span>
        <span class="tool-top">
          <span class="tool-dot" style="background:${item.dotColor}; box-shadow: 0 0 8px ${item.dotColor};"></span>
          <span>${item.label}</span>
        </span>
        <span class="tool-meta">${item.cost} \u26A1 ${item.isFactCheck ? "\u2022 Slow Cure" : item.tool === "broadcast" ? "\u2022 Group Shield" : "\u2022 Instant Shield"}</span>
      `;
        btn.addEventListener("click", () => {
          unlockAndStartBgm();
          this.sim.setTool(item.tool);
          this.syncToolDockState();
        });
        this.toolDock.appendChild(btn);
        this.toolButtons.set(item.tool, btn);
      }
      this.syncToolDockState();
    }
    syncToolDockState() {
      for (const [tool, btn] of this.toolButtons.entries()) {
        const isSelected = this.sim.selectedTool === tool;
        btn.classList.toggle("active", isSelected);
        const cost = this.sim.getToolCost(tool);
        btn.disabled = this.sim.energy < cost;
      }
    }
    enqueueConcept(conceptId) {
      if (!CONCEPTS[conceptId]) return;
      this.conceptQueue.push(conceptId);
      if (!this.modalOpen && this.sim.screen === "playing") {
        this.showNextConcept();
      }
    }
    showNextConcept() {
      const id = this.conceptQueue.shift();
      if (!id) {
        this.conceptModal.classList.add("hidden");
        this.modalOpen = false;
        if (this.sim.screen === "playing") {
          this.sim.paused = false;
        }
        return;
      }
      const entry = CONCEPTS[id];
      if (!entry) return;
      this.modalOpen = true;
      this.sim.paused = true;
      this.conceptKicker.textContent = entry.kicker;
      this.conceptTitle.textContent = entry.title;
      this.conceptBody.innerHTML = entry.body;
      this.conceptTip.innerHTML = entry.realLifeTip;
      this.conceptModal.classList.remove("hidden");
    }
    closeCurrentConcept() {
      if (this.conceptQueue.length > 0) {
        this.showNextConcept();
      } else {
        this.conceptModal.classList.add("hidden");
        this.modalOpen = false;
        if (this.sim.screen === "playing") {
          this.sim.paused = false;
        }
      }
    }
    dismissAllModals() {
      this.conceptQueue = [];
      this.conceptModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.modalOpen = false;
      if (this.sim.screen === "playing") {
        this.sim.paused = false;
      }
    }
    updateTutorialBanner(step) {
      if (step <= 0 || this.sim.screen !== "playing") {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      this.btnTutorialNext.classList.add("hidden");
      if (step === 1) {
        this.tutorialStepTag.textContent = "Interactive Tutorial \u2022 Step 1 of 3";
        this.tutorialText.innerHTML = "Tap the pulsing <strong>Hub node</strong> (bright outer ring) to place a calming blue <strong>Emotion Check Shield</strong> before the hoax arrives!";
      } else if (step === 2) {
        this.tutorialStepTag.textContent = "Interactive Tutorial \u2022 Step 2 of 3";
        this.tutorialText.innerHTML = "Awesome! Bright cyan lines are <strong>Close Friends</strong> (rumors spread 2\xD7 faster!). Shield <strong>2 more nodes</strong> before the countdown hits zero.";
      } else if (step === 3) {
        this.tutorialStepTag.textContent = "Interactive Tutorial \u2022 Step 3 of 3";
        this.tutorialText.innerHTML = "Watch the <strong>blue ripples</strong> block the hoax! If any node turns coral-red, switch to <strong>Fact-Check</strong> to cure it\u2014and drive <strong>R0 below 1.0</strong>!";
        this.btnTutorialNext.classList.remove("hidden");
        this.btnTutorialNext.textContent = "Got It";
      }
    }
    showWaveSummary(won, reason) {
      this.lastWaveWon = won;
      this.modalOpen = true;
      this.conceptQueue = [];
      this.conceptModal.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      const cfg = this.sim.waveConfig;
      const isFinalWin = won && cfg.waveNumber >= WAVES.length;
      this.summaryKicker.textContent = won ? isFinalWin ? "Campaign Victory!" : `Wave ${cfg.waveNumber} Complete` : "Hoax Went Viral";
      this.summaryTitle.textContent = won ? isFinalWin ? "Network Immunity Achieved!" : `${cfg.title} Contained!` : "Try Prebunking Earlier!";
      this.summaryBody.textContent = reason;
      const st = this.sim.stats;
      this.sumPrebunks.textContent = String(st.prebunksDeployed);
      this.sumBlocks.textContent = String(st.prebunkBlocks);
      this.sumPrebunkCost.textContent = `${st.prebunkEnergySpent} \u26A1`;
      this.sumFactchecks.textContent = String(st.factChecksCompleted);
      this.sumR0.textContent = st.finalR0.toFixed(2);
      this.sumFactCost.textContent = `${st.factCheckEnergySpent} \u26A1`;
      if (st.prebunkBlocks >= st.factChecksCompleted && st.prebunkBlocks > 0) {
        this.summaryTakeaway.innerHTML = "<strong>Science Takeaway:</strong> Your proactive <strong>Prebunk Shields</strong> stopped hoaxes for half the energy and zero delay\u2014proving why teaching media literacy before a hoax spreads beats chasing rumors afterward!";
      } else {
        this.summaryTakeaway.innerHTML = "<strong>Strategy Tip:</strong> Reactive Fact-Checking costs 30 \u26A1 and takes nearly 3 seconds. Next round, place <strong>15 \u26A1 Prebunk Shields</strong> on bright Hub nodes during the countdown to watch blue ripples stop the rumor cold!";
      }
      this.btnSummaryNext.textContent = won ? isFinalWin ? "Play Again" : `Start Wave ${cfg.waveNumber + 1}` : "Restart Campaign";
      this.btnSummaryNext.classList.toggle("hidden", !won && this.sim.lives > 0);
      this.btnSummaryRetry.textContent = won ? "Replay Wave" : "Retry Wave";
      this.summaryModal.classList.remove("hidden");
    }
    openGlossary() {
      this.modalOpen = true;
      this.sim.paused = true;
      this.glossaryModal.classList.remove("hidden");
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of Object.values(CONCEPTS)) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `
        <h4>${entry.title}</h4>
        <p>${entry.body}</p>
      `;
        this.glossaryList.appendChild(div);
      }
    }
    sync() {
      if (this.sim.screen === "title") return;
      const cfg = this.sim.waveConfig;
      const remaining = Math.max(0, Math.ceil(cfg.durationSeconds - this.sim.waveElapsed));
      this.hudWave.textContent = `Wave ${cfg.waveNumber}/${WAVES.length}`;
      this.hudWaveTimer.textContent = `${cfg.title} \u2022 ${remaining}s`;
      this.hudR0.textContent = this.sim.r0.toFixed(1);
      this.pillR0.classList.remove("r0-safe", "r0-warn", "r0-danger");
      if (this.sim.r0 < 1) {
        this.pillR0.classList.add("r0-safe");
        this.hudR0Desc.textContent = "Below 1.0: dying out!";
      } else if (this.sim.r0 < 1.6) {
        this.pillR0.classList.add("r0-warn");
        this.hudR0Desc.textContent = "Above 1.0: spreading!";
      } else {
        this.pillR0.classList.add("r0-danger");
        this.hudR0Desc.textContent = "High spread \u2014 shield hubs!";
      }
      if (this.sim.scheduledHoax) {
        const t = Math.max(0, Math.ceil(this.sim.scheduledHoax.timeRemaining));
        const tacticInfo = TACTICS[this.sim.scheduledHoax.tactic];
        this.hudHoaxTimer.textContent = `In ${t}s`;
        this.hudHoaxTimer.style.color = tacticInfo.colorHex;
        this.hudHoaxType.textContent = tacticInfo.name;
      } else {
        this.hudHoaxTimer.textContent = "Final Clear";
        this.hudHoaxTimer.style.color = "#34d399";
        this.hudHoaxType.textContent = "No more hoaxes";
      }
      const infPct = Math.round(this.sim.getInfectedRatio() * 100);
      this.hudInfected.textContent = `${infPct}%`;
      this.hudInfectedBar.style.width = `${Math.min(100, infPct)}%`;
      this.hudInfectedBar.style.background = infPct >= 45 ? "#fb7185" : infPct >= 25 ? "#fbbf24" : "#38bdf8";
      this.hudEnergy.textContent = `${Math.floor(this.sim.energy)} \u26A1`;
      this.hudScore.textContent = `Score: ${this.sim.score}`;
      this.syncToolDockState();
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    void initAudio();
    const sim = new NetworkSimulation();
    sim.on("sfx", (key) => playSfx(key));
    const overlay = new OverlayUI(sim);
    const scene = new NetworkScene();
    scene.bindSimulation(sim, () => overlay.sync());
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#070d1a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    };
    const game = new import_phaser2.default.Game(config);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        const hub = sim.nodes[0];
        return {
          screen: sim.screen,
          score: sim.score,
          lives: sim.lives,
          wave: sim.waveConfig.waveNumber,
          r0: sim.r0,
          infectedCount: sim.getInfectedCount(),
          infectedRatio: Number(sim.getInfectedRatio().toFixed(3)),
          prebunkedCount: sim.getPrebunkedCount(),
          energy: Math.floor(sim.energy),
          selectedTool: sim.selectedTool,
          paused: sim.paused,
          tutorialStep: sim.tutorialStep,
          player: { x: hub ? Math.round(hub.x) : 0, y: hub ? Math.round(hub.y) : 0 }
        };
      },
      sim(seconds) {
        const stepSize = 1 / 30;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(stepSize, remaining);
          sim.step(dt);
          remaining -= dt;
        }
        overlay.sync();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startWave(waveNumber) {
        sim.startWave(waveNumber);
        overlay.rebuildToolDock();
        overlay.sync();
      },
      dismissModals() {
        overlay.dismissAllModals();
        overlay.sync();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVV3TFhzYy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvTmV0d29ya1NjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2VkdWNhdGlvbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW0vbmV0d29yay50cyIsICIuLi9zcmMvdWkvb3ZlcmxheS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgaW5pdEF1ZGlvLCBwbGF5U2Z4IH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBOZXR3b3JrU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9OZXR3b3JrU2NlbmUnO1xuaW1wb3J0IHsgTmV0d29ya1NpbXVsYXRpb24gfSBmcm9tICcuL3NpbS9uZXR3b3JrJztcbmltcG9ydCB7IE92ZXJsYXlVSSB9IGZyb20gJy4vdWkvb3ZlcmxheSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGdyYWNlZnVsbHkgaWYgRm9udCBMb2FkaW5nIEFQSSBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgdm9pZCBpbml0QXVkaW8oKTtcblxuICBjb25zdCBzaW0gPSBuZXcgTmV0d29ya1NpbXVsYXRpb24oKTtcbiAgc2ltLm9uKCdzZngnLCAoa2V5KSA9PiBwbGF5U2Z4KGtleSkpO1xuXG4gIGNvbnN0IG92ZXJsYXkgPSBuZXcgT3ZlcmxheVVJKHNpbSk7XG4gIGNvbnN0IHNjZW5lID0gbmV3IE5ldHdvcmtTY2VuZSgpO1xuICBzY2VuZS5iaW5kU2ltdWxhdGlvbihzaW0sICgpID0+IG92ZXJsYXkuc3luYygpKTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzBkMWEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBodWIgPSBzaW0ubm9kZXNbMF07XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzaW0uc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzaW0ubGl2ZXMsXG4gICAgICAgIHdhdmU6IHNpbS53YXZlQ29uZmlnLndhdmVOdW1iZXIsXG4gICAgICAgIHIwOiBzaW0ucjAsXG4gICAgICAgIGluZmVjdGVkQ291bnQ6IHNpbS5nZXRJbmZlY3RlZENvdW50KCksXG4gICAgICAgIGluZmVjdGVkUmF0aW86IE51bWJlcihzaW0uZ2V0SW5mZWN0ZWRSYXRpbygpLnRvRml4ZWQoMykpLFxuICAgICAgICBwcmVidW5rZWRDb3VudDogc2ltLmdldFByZWJ1bmtlZENvdW50KCksXG4gICAgICAgIGVuZXJneTogTWF0aC5mbG9vcihzaW0uZW5lcmd5KSxcbiAgICAgICAgc2VsZWN0ZWRUb29sOiBzaW0uc2VsZWN0ZWRUb29sLFxuICAgICAgICBwYXVzZWQ6IHNpbS5wYXVzZWQsXG4gICAgICAgIHR1dG9yaWFsU3RlcDogc2ltLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgcGxheWVyOiB7IHg6IGh1YiA/IE1hdGgucm91bmQoaHViLngpIDogMCwgeTogaHViID8gTWF0aC5yb3VuZChodWIueSkgOiAwIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcFNpemUgPSAxIC8gMzA7XG4gICAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXBTaXplLCByZW1haW5pbmcpO1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICAgIH1cbiAgICAgIG92ZXJsYXkuc3luYygpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0V2F2ZSh3YXZlTnVtYmVyOiBudW1iZXIpIHtcbiAgICAgIHNpbS5zdGFydFdhdmUod2F2ZU51bWJlcik7XG4gICAgICBvdmVybGF5LnJlYnVpbGRUb29sRG9jaygpO1xuICAgICAgb3ZlcmxheS5zeW5jKCk7XG4gICAgfSxcbiAgICBkaXNtaXNzTW9kYWxzKCkge1xuICAgICAgb3ZlcmxheS5kaXNtaXNzQWxsTW9kYWxzKCk7XG4gICAgICBvdmVybGF5LnN5bmMoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gIGJnbVZvbHVtZTogMC4zNixcbiAgc2Z4Vm9sdW1lOiAwLjYyLFxuICBtdXRlU3RvcmFnZUtleTogJ3J1bW9yX2ltbXVuaXR5X211dGVkJyxcbiAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbn0pO1xuXG5sZXQgbG9hZGVkID0gZmFsc2U7XG5sZXQgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaW5pdEF1ZGlvKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAobG9hZGVkKSByZXR1cm47XG4gIGxvYWRlZCA9IHRydWU7XG4gIGF3YWl0IGF1ZGlvLmxvYWQoe1xuICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbmV0d29yay5tcDMnLFxuICAgIHByZWJ1bms6ICdhc3NldHMvYXVkaW8vc2Z4X3ByZWJ1bmsud2F2JyxcbiAgICByaXBwbGU6ICdhc3NldHMvYXVkaW8vc2Z4X3JpcHBsZV9ibG9jay53YXYnLFxuICAgIGZhY3RjaGVjazogJ2Fzc2V0cy9hdWRpby9zZnhfZmFjdGNoZWNrLndhdicsXG4gICAgaW5mZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9pbmZlY3Qud2F2JyxcbiAgICBhbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfaG9heF9hbGVydC53YXYnLFxuICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgIHdpbjogJ2Fzc2V0cy9hdWRpby9zZnhfd2F2ZV93aW4ud2F2JyxcbiAgICBsb3NzOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXZlX2xvc3Mud2F2JyxcbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghYmdtU3RhcnRlZCkge1xuICAgIGJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDkwMCB9KTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheVNmeChcbiAga2V5OiAncHJlYnVuaycgfCAncmlwcGxlJyB8ICdmYWN0Y2hlY2snIHwgJ2luZmVjdCcgfCAnYWxlcnQnIHwgJ2NsaWNrJyB8ICd3aW4nIHwgJ2xvc3MnLFxuICBqaXR0ZXIgPSAwLjA0LFxuKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXlTZngoa2V5LCB7IGppdHRlciB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gIHJldHVybiBhdWRpby50b2dnbGVNdXRlKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc011dGVkKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gYXVkaW8uaXNNdXRlZCgpO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFRBQ1RJQ1MgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQgeyB1bmxvY2tBbmRTdGFydEJnbSB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IE5ldHdvcmtTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltL25ldHdvcmsnO1xuXG5pbnRlcmZhY2UgTm9kZVZpc3VhbCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0YWN0aWNCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmV4cG9ydCBjbGFzcyBOZXR3b3JrU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IE5ldHdvcmtTaW11bGF0aW9uO1xuICBwcml2YXRlIG9uSHVkU3luYz86ICgpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGVkZ2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbm9kZVZpc3VhbHM6IE5vZGVWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRQb29sOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBob3ZlcmVkTm9kZUlkID0gLTE7XG4gIHByaXZhdGUgbm9kZUJhc2VTY2FsZSA9IDAuMTQ7XG4gIHByaXZhdGUgaHVkU3luY0FjY3VtID0gMDtcbiAgcHJpdmF0ZSByZXNpemVCb3VuZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTmV0d29ya1NjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU2ltdWxhdGlvbihzaW06IE5ldHdvcmtTaW11bGF0aW9uLCBvbkh1ZFN5bmM6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLm9uSHVkU3luYyA9IG9uSHVkU3luYztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmV0d29ya19iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbmV0d29ya19iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ25vZGVfc3RhdGVzJywgJ2Fzc2V0cy9zcHJpdGVzL25vZGVfc3RhdGVzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbmV0d29ya19iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5lZGdlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIHRoaXMucmVidWlsZE5vZGVWaXN1YWxzKCk7XG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBQb2ludGVyIGludGVyYWN0aW9uOiBnZW5lcm91cyB0YXAgcmFkaXVzIGZvciBwaG9uZSAmIGRlc2t0b3BcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICghdGhpcy5zaW0gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ucGF1c2VkKSByZXR1cm47XG4gICAgICBjb25zdCBoaXRJZCA9IHRoaXMuZmluZE5lYXJlc3ROb2RlKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmIChoaXRJZCA+PSAwKSB7XG4gICAgICAgIHRoaXMuc2ltLmRlcGxveVRvb2xPbk5vZGUoaGl0SWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5zaW0gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkTm9kZUlkID0gLTE7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuaG92ZXJlZE5vZGVJZCA9IHRoaXMuZmluZE5lYXJlc3ROb2RlKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuaW5wdXQuc2V0RGVmYXVsdEN1cnNvcih0aGlzLmhvdmVyZWROb2RlSWQgPj0gMCA/ICdwb2ludGVyJyA6ICdkZWZhdWx0Jyk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBoYW5kbGVSZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0Vmlld3BvcnQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuICAgIHRoaXMucmVzaXplQm91bmQgPSB0cnVlO1xuXG4gICAgLy8gQWx3YXlzIHJlYnVpbGQgYW5kIGxheSBvdXQgbm9kZSB2aXN1YWxzIHdoZW5ldmVyIHRoZSBncmFwaCBpcyByZWdlbmVyYXRlZFxuICAgIGNvbnN0IGhhbmRsZUdyYXBoUmVidWlsdCA9ICgpID0+IHtcbiAgICAgIHRoaXMucmVidWlsZE5vZGVWaXN1YWxzKCk7XG4gICAgICB0aGlzLmxheW91dFZpZXdwb3J0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIGNvbnN0IGhhbmRsZVR1dG9yaWFsQ2hhbmdlZCA9ICgpID0+IHtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgICAgICB0aGlzLmxheW91dFZpZXdwb3J0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfTtcbiAgICB0aGlzLnNpbS5vbignZ3JhcGhSZWJ1aWx0JywgaGFuZGxlR3JhcGhSZWJ1aWx0KTtcbiAgICB0aGlzLnNpbS5vbigndHV0b3JpYWxDaGFuZ2VkJywgaGFuZGxlVHV0b3JpYWxDaGFuZ2VkKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIGhhbmRsZVJlc2l6ZSk7XG4gICAgICAgIHRoaXMucmVzaXplQm91bmQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2ltLm9mZignZ3JhcGhSZWJ1aWx0JywgaGFuZGxlR3JhcGhSZWJ1aWx0KTtcbiAgICAgIHRoaXMuc2ltLm9mZigndHV0b3JpYWxDaGFuZ2VkJywgaGFuZGxlVHV0b3JpYWxDaGFuZ2VkKTtcbiAgICAgIHRoaXMubm9kZVZpc3VhbHMgPSBbXTtcbiAgICAgIHRoaXMuY2FsbG91dFBvb2wgPSBbXTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZE5vZGVWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLm5vZGVWaXN1YWxzKSB7XG4gICAgICB2LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICB2LmxhYmVsLmRlc3Ryb3koKTtcbiAgICAgIHYudGFjdGljQmFkZ2UuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLm5vZGVWaXN1YWxzID0gW107XG5cbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5zaW0ubm9kZXMpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZShub2RlLngsIG5vZGUueSwgJ25vZGVfc3RhdGVzJywgMCkuc2V0RGVwdGgoNCk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KG5vZGUueCwgbm9kZS55ICsgMzIsIG5vZGUuaXNIdWIgPyBgJHtub2RlLmxhYmVsfSBcdTI2MDVgIDogbm9kZS5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiBub2RlLmlzSHViID8gJyNiYWU2ZmQnIDogJyNjYmQ1ZTEnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNDBiMTgnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgICAgY29uc3QgdGFjdGljQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChub2RlLnggKyAxOCwgbm9kZS55IC0gMTgsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGMxODJlJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDEgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDcpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgdGhpcy5ub2RlVmlzdWFscy5wdXNoKHsgc3ByaXRlLCBsYWJlbCwgdGFjdGljQmFkZ2UgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxheW91dFZpZXdwb3J0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UgfHwgIXRoaXMuc2ltKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHkgb24gYW55IGFzcGVjdCByYXRpbyAocG9ydHJhaXQgb3IgbGFuZHNjYXBlKVxuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGhlaWdodCAvIDIpO1xuICAgIGNvbnN0IHNjYWxlWCA9IHdpZHRoIC8gTWF0aC5tYXgoMSwgdGhpcy5iZ0ltYWdlLndpZHRoKTtcbiAgICBjb25zdCBzY2FsZVkgPSBoZWlnaHQgLyBNYXRoLm1heCgxLCB0aGlzLmJnSW1hZ2UuaGVpZ2h0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpKTtcblxuICAgIC8vIER5bmFtaWNhbGx5IGNsZWFyIHRoZSBhY3R1YWwgdG9wIEhVRCArIHR1dG9yaWFsIHN0YWNrIGFuZCBib3R0b20gdG9vbCBkb2NrXG4gICAgY29uc3QgaXNOYXJyb3cgPSB3aWR0aCA8IDY4MDtcbiAgICBjb25zdCBpc1Nob3J0ID0gaGVpZ2h0IDwgNDYwO1xuICAgIGNvbnN0IHRvcEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3Atc3RhY2snKTtcbiAgICBjb25zdCBib3R0b21FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJyk7XG4gICAgY29uc3QgbWVhc3VyZWRUb3AgPSB0b3BFbCA/IE1hdGguY2VpbCh0b3BFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS5oZWlnaHQpIDogMDtcbiAgICBjb25zdCBtZWFzdXJlZEJvdHRvbSA9IGJvdHRvbUVsID8gTWF0aC5jZWlsKGJvdHRvbUVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLmhlaWdodCkgOiAwO1xuXG4gICAgY29uc3QgdG9wU2FmZSA9IE1hdGgubWF4KGlzU2hvcnQgPyA4NCA6IGlzTmFycm93ID8gMTUwIDogMTI4LCBtZWFzdXJlZFRvcCArIDE4KTtcbiAgICBjb25zdCBib3R0b21TYWZlID0gTWF0aC5tYXgoaXNTaG9ydCA/IDY4IDogODgsIG1lYXN1cmVkQm90dG9tICsgMTYpO1xuICAgIGNvbnN0IHNpZGVTYWZlID0gaXNOYXJyb3cgPyAzMCA6IDYwO1xuXG4gICAgY29uc3QgcGxheVcgPSBNYXRoLm1heCgxNDAsIHdpZHRoIC0gc2lkZVNhZmUgKiAyKTtcbiAgICBjb25zdCBwbGF5SCA9IE1hdGgubWF4KDEyMCwgaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIHRoaXMuc2ltLmxheW91dFRvUmVjdChzaWRlU2FmZSwgdG9wU2FmZSwgcGxheVcsIHBsYXlIKTtcblxuICAgIC8vIFNjYWxlIG5vZGUgc3ByaXRlcyByZXNwb25zaXZlbHkgKGxhcmdlciBvbiBkZXNrdG9wLCBjb21mb3J0YWJsZSBvbiBwaG9uZXMpXG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4ocGxheVcsIHBsYXlIKTtcbiAgICBjb25zdCBkZXNpcmVkUHggPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gKiAwLjExNSwgNDIsIDY4KTtcbiAgICB0aGlzLm5vZGVCYXNlU2NhbGUgPSBkZXNpcmVkUHggLyA1MTI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubm9kZVZpc3VhbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLnNpbS5ub2Rlc1tpXTtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMubm9kZVZpc3VhbHNbaV07XG4gICAgICBpZiAoIW5vZGUgfHwgIXZpcykgY29udGludWU7XG4gICAgICBjb25zdCBodWJCb29zdCA9IG5vZGUuaXNIdWIgPyAxLjE4IDogMS4wO1xuICAgICAgdmlzLnNwcml0ZS5zZXRQb3NpdGlvbihub2RlLngsIG5vZGUueSkuc2V0U2NhbGUodGhpcy5ub2RlQmFzZVNjYWxlICogaHViQm9vc3QpO1xuICAgICAgY29uc3QgciA9ICg1MTIgKiB0aGlzLm5vZGVCYXNlU2NhbGUgKiBodWJCb29zdCkgKiAwLjQyO1xuICAgICAgdmlzLmxhYmVsLnNldFBvc2l0aW9uKG5vZGUueCwgbm9kZS55ICsgciArIDMpO1xuICAgICAgdmlzLnRhY3RpY0JhZGdlLnNldFBvc2l0aW9uKG5vZGUueCArIHIgKiAwLjcyLCBub2RlLnkgLSByICogMC43Mik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdE5vZGUocHg6IG51bWJlciwgcHk6IG51bWJlcik6IG51bWJlciB7XG4gICAgbGV0IGJlc3RJZCA9IC0xO1xuICAgIGxldCBiZXN0RGlzdCA9IDQyOyAvLyBnZW5lcm91cyB0b3VjaC1mcmllbmRseSBoaXQgcmFkaXVzXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuc2ltLm5vZGVzKSB7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChweCAtIG5vZGUueCwgcHkgLSBub2RlLnkpO1xuICAgICAgY29uc3QgcmFkaXVzID0gbm9kZS5pc0h1YiA/IDQ2IDogMzg7XG4gICAgICBpZiAoZCA8PSByYWRpdXMgJiYgZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdElkID0gbm9kZS5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3RJZDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBkdCA9IGRlbHRhIC8gMTAwMDtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIHRoaXMucmVuZGVyR3JhcGgoX3RpbWUgLyAxMDAwKTtcblxuICAgIHRoaXMuaHVkU3luY0FjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLmh1ZFN5bmNBY2N1bSA+PSAwLjEyKSB7XG4gICAgICB0aGlzLmh1ZFN5bmNBY2N1bSA9IDA7XG4gICAgICB0aGlzLm9uSHVkU3luYz8uKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHcmFwaChub3dTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWRnZUdmeC5jbGVhcigpO1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcblxuICAgIC8vIDEuIERyYXcgbmV0d29yayBlZGdlcyAoQ2xvc2UgRnJpZW5kcyBnbG93IGJyaWdodGVyICYgdGhpY2tlciEpXG4gICAgZm9yIChjb25zdCBlZGdlIG9mIHRoaXMuc2ltLmVkZ2VzKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5zaW0ubm9kZXNbZWRnZS5hXTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLnNpbS5ub2Rlc1tlZGdlLmJdO1xuICAgICAgaWYgKCFhIHx8ICFiKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgaXNDbG9zZSA9IGVkZ2UuY2xvc2VuZXNzID09PSAnY2xvc2UnO1xuICAgICAgY29uc3QgYmFzZUNvbG9yID0gaXNDbG9zZSA/IDB4MzhiZGY4IDogMHg0NzU1Njk7XG4gICAgICBjb25zdCBiYXNlQWxwaGEgPSBpc0Nsb3NlID8gMC41MiA6IDAuMjg7XG4gICAgICBjb25zdCB3aWR0aCA9IGlzQ2xvc2UgPyAzLjIgOiAxLjY7XG5cbiAgICAgIC8vIFNvZnQgb3V0ZXIgZ2xvdyBmb3IgY2xvc2UtZnJpZW5kIGxpbmtzXG4gICAgICBpZiAoaXNDbG9zZSkge1xuICAgICAgICB0aGlzLmVkZ2VHZngubGluZVN0eWxlKDcsIDB4MGVhNWU5LCAwLjE0ICsgZWRnZS5hY3Rpdml0eSAqIDAuMjIpO1xuICAgICAgICB0aGlzLmVkZ2VHZngubGluZUJldHdlZW4oYS54LCBhLnksIGIueCwgYi55KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYWN0aXZlQ29sb3IgPSBlZGdlLmFjdGl2aXR5ID4gMC4xID8gMHg3ZGQzZmMgOiBiYXNlQ29sb3I7XG4gICAgICB0aGlzLmVkZ2VHZngubGluZVN0eWxlKHdpZHRoICsgZWRnZS5hY3Rpdml0eSAqIDEuNCwgYWN0aXZlQ29sb3IsIE1hdGgubWluKDAuOTUsIGJhc2VBbHBoYSArIGVkZ2UuYWN0aXZpdHkgKiAwLjQpKTtcbiAgICAgIHRoaXMuZWRnZUdmeC5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgIH1cblxuICAgIC8vIDIuIFVwZGF0ZSBub2RlIHNwcml0ZXMgJiBkcmF3IHN0YXR1cyByaW5ncyAvIGh1YiBjcm93bnMgLyBob3ZlciAvIHR1dG9yaWFsIHB1bHNlXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNpbS5ub2Rlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuc2ltLm5vZGVzW2ldO1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFsc1tpXTtcbiAgICAgIGlmICghdmlzKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgZnJhbWUgPVxuICAgICAgICBub2RlLnN0YXR1cyA9PT0gJ3ByZWJ1bmtlZCdcbiAgICAgICAgICA/IDFcbiAgICAgICAgICA6IG5vZGUuc3RhdHVzID09PSAnaW5mZWN0ZWQnXG4gICAgICAgICAgPyAyXG4gICAgICAgICAgOiBub2RlLnN0YXR1cyA9PT0gJ2ZhY3RjaGVja2VkJ1xuICAgICAgICAgID8gM1xuICAgICAgICAgIDogMDtcbiAgICAgIHZpcy5zcHJpdGUuc2V0RnJhbWUoZnJhbWUpO1xuXG4gICAgICBjb25zdCBodWJCb29zdCA9IG5vZGUuaXNIdWIgPyAxLjE4IDogMS4wO1xuICAgICAgY29uc3QgcHVsc2UgPSBub2RlLnB1bHNlVGltZXIgPiAwID8gMSArIE1hdGguc2luKG5vZGUucHVsc2VUaW1lciAqIE1hdGguUEkgKiAzKSAqIDAuMTIgOiAxO1xuICAgICAgY29uc3QgaG92ZXJCb29zdCA9IHRoaXMuaG92ZXJlZE5vZGVJZCA9PT0gbm9kZS5pZCA/IDEuMDkgOiAxLjA7XG4gICAgICB2aXMuc3ByaXRlLnNldFBvc2l0aW9uKG5vZGUueCwgbm9kZS55KS5zZXRTY2FsZSh0aGlzLm5vZGVCYXNlU2NhbGUgKiBodWJCb29zdCAqIHB1bHNlICogaG92ZXJCb29zdCk7XG5cbiAgICAgIGNvbnN0IHIgPSA1MTIgKiB0aGlzLm5vZGVCYXNlU2NhbGUgKiBodWJCb29zdCAqIDAuNDI7XG5cbiAgICAgIC8vIFN1YnRsZSBIdWIgY3Jvd24gcmluZyBzbyBwbGF5ZXJzIGltbWVkaWF0ZWx5IHJlY29nbml6ZSBoaWdoLWltcGFjdCBIdWIgbm9kZXNcbiAgICAgIGlmIChub2RlLmlzSHViKSB7XG4gICAgICAgIGNvbnN0IGdsb3dBbHBoYSA9IDAuMjggKyAwLjEyICogTWF0aC5zaW4obm93U2VjICogMyArIG5vZGUuaWQpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCAweDdkZDNmYywgZ2xvd0FscGhhKTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUobm9kZS54LCBub2RlLnksIHIgKyA2KTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2FsbWluZyBibHVlIGFtYmllbnQgc2hpZWxkIGhhbG8gb24gcHJlYnVua2VkIG5vZGVzXG4gICAgICBpZiAobm9kZS5zdGF0dXMgPT09ICdwcmVidW5rZWQnKSB7XG4gICAgICAgIGNvbnN0IHNoaWVsZFB1bHNlID0gMC4yMiArIDAuMSAqIE1hdGguc2luKG5vd1NlYyAqIDIuNiArIG5vZGUuaWQpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweDBlYTVlOSwgc2hpZWxkUHVsc2UgKiAwLjQ1KTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKG5vZGUueCwgbm9kZS55LCByICsgNCk7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIuMiwgMHgzOGJkZjgsIDAuNzIpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShub2RlLngsIG5vZGUueSwgciArIDMpO1xuICAgICAgfVxuXG4gICAgICAvLyBUYWN0aWMgYmFkZ2UgcGlwIG9uIHByZWJ1bmtlZCBvciBpbmZlY3RlZCBub2Rlc1xuICAgICAgaWYgKChub2RlLnN0YXR1cyA9PT0gJ3ByZWJ1bmtlZCcgfHwgbm9kZS5zdGF0dXMgPT09ICdpbmZlY3RlZCcpICYmIG5vZGUudGFjdGljKSB7XG4gICAgICAgIGNvbnN0IGluZm8gPSBUQUNUSUNTW25vZGUudGFjdGljXTtcbiAgICAgICAgdmlzLnRhY3RpY0JhZGdlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHZpcy50YWN0aWNCYWRnZS5zZXRUZXh0KGluZm8uYmFkZ2VDaGFyKTtcbiAgICAgICAgdmlzLnRhY3RpY0JhZGdlLnNldENvbG9yKGluZm8uY29sb3JIZXgpO1xuICAgICAgICB2aXMudGFjdGljQmFkZ2Uuc2V0UG9zaXRpb24obm9kZS54ICsgciAqIDAuNzIsIG5vZGUueSAtIHIgKiAwLjcyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy50YWN0aWNCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cblxuICAgICAgLy8gRmFjdC1jaGVjayByYWRpYWwgdmVyaWZpY2F0aW9uIHByb2dyZXNzIGFyY1xuICAgICAgaWYgKG5vZGUuc3RhdHVzID09PSAnaW5mZWN0ZWQnICYmIG5vZGUuZmFjdENoZWNrUHJvZ3Jlc3MgPiAwKSB7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDQsIDB4MzRkMzk5LCAwLjk1KTtcbiAgICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5hcmMoXG4gICAgICAgICAgbm9kZS54LFxuICAgICAgICAgIG5vZGUueSxcbiAgICAgICAgICByICsgOCxcbiAgICAgICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBNYXRoLm1pbigxLCBub2RlLmZhY3RDaGVja1Byb2dyZXNzKSxcbiAgICAgICAgICBmYWxzZSxcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEhvdmVyIGhpZ2hsaWdodCByaW5nXG4gICAgICBpZiAodGhpcy5ob3ZlcmVkTm9kZUlkID09PSBub2RlLmlkICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIuNSwgMHhlMGYyZmUsIDAuOSk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKG5vZGUueCwgbm9kZS55LCByICsgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJbnRlcmFjdGl2ZSBUdXRvcmlhbCBTdGVwIDEgc3BvdGxpZ2h0IHJpbmcgb24gcmVjb21tZW5kZWQgSHViXG4gICAgICBpZiAodGhpcy5zaW0udHV0b3JpYWxTdGVwID09PSAxICYmIG5vZGUuaWQgPT09IHRoaXMuc2ltLnR1dG9yaWFsVGFyZ2V0SHViSWQpIHtcbiAgICAgICAgY29uc3QgdFB1bHNlID0gKG5vd1NlYyAqIDEuNCkgJSAxO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgzLjUsIDB4N2RkM2ZjLCAoMSAtIHRQdWxzZSkgKiAwLjk1KTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUobm9kZS54LCBub2RlLnksIHIgKyA4ICsgdFB1bHNlICogMjYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFdhdmUgMisgTGF0ZXJhbCBSZWFkaW5nIFJhZGFyOiBoaWdobGlnaHQgbmV4dCBpbmNvbWluZyBob2F4IHRhcmdldCBub2RlIVxuICAgIGlmIChcbiAgICAgIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICB0aGlzLnNpbS53YXZlQ29uZmlnLmhhc0xhdGVyYWxSZWFkaW5nICYmXG4gICAgICB0aGlzLnNpbS5zY2hlZHVsZWRIb2F4XG4gICAgKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnNpbS5ub2Rlc1t0aGlzLnNpbS5zY2hlZHVsZWRIb2F4LnRhcmdldE5vZGVJZF07XG4gICAgICBpZiAodGFyZ2V0KSB7XG4gICAgICAgIGNvbnN0IGluZm8gPSBUQUNUSUNTW3RoaXMuc2ltLnNjaGVkdWxlZEhvYXgudGFjdGljXTtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihub3dTZWMgKiA2KTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgaW5mby5jb2xvck51bSwgMC40NSArIHB1bHNlICogMC40NSk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHRhcmdldC54LCB0YXJnZXQueSwgMzQgKyBwdWxzZSAqIDgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEFuaW1hdGVkIFJ1bW9yIFBhY2tldHMgdHJhdmVsaW5nIGFsb25nIGVkZ2VzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc2ltLnBhY2tldHMpIHtcbiAgICAgIGNvbnN0IGZyb20gPSB0aGlzLnNpbS5ub2Rlc1twLmZyb21JZF07XG4gICAgICBjb25zdCB0byA9IHRoaXMuc2ltLm5vZGVzW3AudG9JZF07XG4gICAgICBpZiAoIWZyb20gfHwgIXRvKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoZnJvbS54LCB0by54LCBwLnByb2dyZXNzKTtcbiAgICAgIGNvbnN0IHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoZnJvbS55LCB0by55LCBwLnByb2dyZXNzKTtcbiAgICAgIGNvbnN0IGNvbG9yID0gVEFDVElDU1twLnRhY3RpY10uY29sb3JOdW07XG5cbiAgICAgIC8vIEdsb3dpbmcgb3V0ZXIgYXVyYSArIGJyaWdodCBjb3JlXG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShjb2xvciwgMC4yOCk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoeCwgeSwgMTMpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoY29sb3IsIDAuOTIpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHgsIHksIDYuNSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZSh4LCB5LCAyLjgpO1xuICAgIH1cblxuICAgIC8vIDUuIEdlbnRsZSBDYWxtaW5nIEJsdWUgUmlwcGxlcyAoYW5kIG90aGVyIGZlZWRiYWNrIHJpcHBsZXMpXG4gICAgZm9yIChjb25zdCByaXAgb2YgdGhpcy5zaW0ucmlwcGxlcykge1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHJpcC5hZ2UgLyByaXAuZHVyYXRpb24pO1xuICAgICAgY29uc3QgZWFzZU91dCA9IDEgLSBNYXRoLnBvdygxIC0gdCwgMyk7XG4gICAgICBjb25zdCByYWRpdXMgPSAxNCArIGVhc2VPdXQgKiByaXAubWF4UmFkaXVzO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHQpICogKHJpcC5raW5kID09PSAnYmxvY2snIHx8IHJpcC5raW5kID09PSAnYnJvYWRjYXN0JyA/IDAuODUgOiAwLjY1KTtcblxuICAgICAgLy8gT3V0ZXIgY2FsbWluZyByaW5nXG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZShyaXAua2luZCA9PT0gJ2Jsb2NrJyA/IDQgOiAzLCByaXAuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHJpcC54LCByaXAueSwgcmFkaXVzKTtcblxuICAgICAgLy8gU2Vjb25kYXJ5IHRyYWlsaW5nIGNvbmNlbnRyaWMgYmx1ZSByaXBwbGUgZm9yIHByZWJ1bmsgYmxvY2tzICYgYnJvYWRjYXN0cyFcbiAgICAgIGlmIChyaXAua2luZCA9PT0gJ2Jsb2NrJyB8fCByaXAua2luZCA9PT0gJ2Jyb2FkY2FzdCcpIHtcbiAgICAgICAgY29uc3QgcjIgPSBNYXRoLm1heCg4LCByYWRpdXMgKiAwLjY4KTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMi41LCAweGJhZTZmZCwgYWxwaGEgKiAwLjcyKTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUocmlwLngsIHJpcC55LCByMik7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4MzhiZGY4LCBhbHBoYSAqIDAuMTQpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocmlwLngsIHJpcC55LCByMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gRmxvYXRpbmcgbWljcm8tY2FsbG91dHNcbiAgICB3aGlsZSAodGhpcy5jYWxsb3V0UG9vbC5sZW5ndGggPCB0aGlzLnNpbS5jYWxsb3V0cy5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDQwYjE4JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg5KTtcbiAgICAgIHRoaXMuY2FsbG91dFBvb2wucHVzaCh0eHQpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY2FsbG91dFBvb2wubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuY2FsbG91dFBvb2xbaV07XG4gICAgICBjb25zdCBjID0gdGhpcy5zaW0uY2FsbG91dHNbaV07XG4gICAgICBpZiAoIWMpIHtcbiAgICAgICAgdHh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIE1hdGgucG93KGMuYWdlIC8gYy5kdXJhdGlvbiwgMik7XG4gICAgICB0eHQuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihjLngsIGMueSkuc2V0VGV4dChjLnRleHQpLnNldENvbG9yKGMuY29sb3IpLnNldEFscGhhKGFscGhhKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0RW50cnksIFRhY3RpY0luZm8sIFRhY3RpY1R5cGUsIFdhdmVDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUQUNUSUNTOiBSZWNvcmQ8VGFjdGljVHlwZSwgVGFjdGljSW5mbz4gPSB7XG4gIGVtb3Rpb246IHtcbiAgICBpZDogJ2Vtb3Rpb24nLFxuICAgIG5hbWU6ICdFbW90aW9uYWwgTWFuaXB1bGF0aW9uJyxcbiAgICBzaG9ydE5hbWU6ICdPdXRyYWdlJyxcbiAgICBzaGllbGROYW1lOiAnRW1vdGlvbiBDaGVjaycsXG4gICAgY29sb3JIZXg6ICcjZmJiZjI0JyxcbiAgICBjb2xvck51bTogMHhmYmJmMjQsXG4gICAgYmFkZ2VDaGFyOiAnIScsXG4gICAgc2FtcGxlSGVhZGxpbmVzOiBbXG4gICAgICAnU0hPQ0tJTkc6IFRvd24gYmFucyBhbGwgcmVjZXNzPyEgU2hhcmUgYmVmb3JlIGRlbGV0ZWQhJyxcbiAgICAgICdZT1UgV09OXHUyMDE5VCBCRUxJRVZFIHdoYXQgdGhleSBwdXQgaW4gc2Nob29sIGx1bmNoZXMhJyxcbiAgICAgICdPVVRSQUdFT1VTIG5ldyBydWxlIFx1MjAxNCB0ZWxsIGV2ZXJ5b25lIHJpZ2h0IG5vdyEnLFxuICAgIF0sXG4gIH0sXG4gIGRpbGVtbWE6IHtcbiAgICBpZDogJ2RpbGVtbWEnLFxuICAgIG5hbWU6ICdGYWxzZSBEaWxlbW1hJyxcbiAgICBzaG9ydE5hbWU6ICdFaXRoZXIvT3InLFxuICAgIHNoaWVsZE5hbWU6ICdTcG90IERpbGVtbWEnLFxuICAgIGNvbG9ySGV4OiAnI2U4NzlmOScsXG4gICAgY29sb3JOdW06IDB4ZTg3OWY5LFxuICAgIGJhZGdlQ2hhcjogJ1x1MjFDNCcsXG4gICAgc2FtcGxlSGVhZGxpbmVzOiBbXG4gICAgICAnRWl0aGVyIGJhbiBhbGwgc21hcnRwaG9uZXMgb3IgbG9zZSBhbGwgcHJpdmFjeSBmb3JldmVyIScsXG4gICAgICAnUGljayBhIHNpZGU6IGNhbmNlbCBzcG9ydHMgT1IgY2FuY2VsIGFydCBjbGFzcyEnLFxuICAgICAgJ09ubHkgdHdvIGNob2ljZXMgbGVmdCBcdTIwMTQgc2hhcmUgaWYgeW91IGNhcmUhJyxcbiAgICBdLFxuICB9LFxuICBleHBlcnQ6IHtcbiAgICBpZDogJ2V4cGVydCcsXG4gICAgbmFtZTogJ0Zha2UgRXhwZXJ0cycsXG4gICAgc2hvcnROYW1lOiAnRmFrZSBFeHBlcnQnLFxuICAgIHNoaWVsZE5hbWU6ICdWZXJpZnkgRXhwZXJ0JyxcbiAgICBjb2xvckhleDogJyNmYjcxODUnLFxuICAgIGNvbG9yTnVtOiAweGZiNzE4NSxcbiAgICBiYWRnZUNoYXI6ICdcdTI2MDUnLFxuICAgIHNhbXBsZUhlYWRsaW5lczogW1xuICAgICAgJ0ZhbW91cyBhY3RvciBzYXlzIGRyaW5raW5nIHNhbHQgd2F0ZXIgY3VyZXMgY29sZHMhJyxcbiAgICAgICdNeXN0ZXJ5IFwiSW5zdGl0dXRlXCIgY2xhaW1zIGhvbWV3b3JrIHNocmlua3MgYnJhaW5zIScsXG4gICAgICAnU2VsZi1wcm9jbGFpbWVkIGdlbml1cyB3YXJucyBXaS1GaSBzdG9wcyBwbGFudHMgZ3Jvd2luZyEnLFxuICAgIF0sXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVE9PTF9DT1NUUyA9IHtcbiAgcHJlYnVuazogMTUsXG4gIGZhY3RjaGVjazogMzAsXG4gIGJyb2FkY2FzdDogNDAsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRFbnRyeT4gPSB7XG4gIHByZWJ1bmtpbmc6IHtcbiAgICBpZDogJ3ByZWJ1bmtpbmcnLFxuICAgIGtpY2tlcjogJ0NvcmUgU3RyYXRlZ3kgXHUyMDIyIFBzeWNob2xvZ2ljYWwgVmFjY2luZScsXG4gICAgdGl0bGU6ICdXaGF0IGlzIFByZWJ1bmtpbmc/JyxcbiAgICBib2R5OiAnSnVzdCBsaWtlIGEgbWVkaWNhbCB2YWNjaW5lIHNob3dzIHlvdXIgaW1tdW5lIHN5c3RlbSBhIGhhcm1sZXNzIGJsdWVwcmludCBvZiBhIGdlcm0sIDxzdHJvbmc+cHJlYnVua2luZzwvc3Ryb25nPiB0ZWFjaGVzIHBlb3BsZSB0byByZWNvZ25pemUgbWlzbGVhZGluZyB0cmlja3MgPGVtPmJlZm9yZTwvZW0+IGEgdmlyYWwgaG9heCBhcnJpdmVzLiBTaGllbGRlZCBub2RlcyBjb3N0IG9ubHkgPHN0cm9uZz4xNSBFbmVyZ3k8L3N0cm9uZz4sIGRlcGxveSBpbnN0YW50bHksIGFuZCBibG9jayBtYXRjaGluZyBob2F4ZXMgd2l0aCBhIGNhbG1pbmcgYmx1ZSByaXBwbGUhJyxcbiAgICByZWFsTGlmZVRpcDogJzxzdHJvbmc+UmVhbC1MaWZlIFRpcDo8L3N0cm9uZz4gQmVmb3JlIGhpdHRpbmcgXCJTaGFyZVwiIG9uIGEgd2lsZCBwb3N0LCBwYXVzZSBmb3IgNSBzZWNvbmRzIGFuZCBhc2s6IFwiV2hhdCB0cmljayBpcyB0aGlzIHBvc3QgdXNpbmcgdG8gZ2V0IG15IGNsaWNrP1wiJyxcbiAgfSxcbiAgcjA6IHtcbiAgICBpZDogJ3IwJyxcbiAgICBraWNrZXI6ICdFcGlkZW1pb2xvZ3kgTWV0cmljIFx1MjAyMiBMaXZlIFNwcmVhZCBSYXRlJyxcbiAgICB0aXRsZTogJ1VuZGVyc3RhbmRpbmcgUjAgKFNwcmVhZCBSYXRlKScsXG4gICAgYm9keTogJzxzdHJvbmc+UjA8L3N0cm9uZz4gKFwiUi1uYXVnaHRcIikgbWVhc3VyZXMgaG93IG1hbnkgb3RoZXIgcGVvcGxlIG9uZSBwZXJzb24gc3ByZWFkcyBhIHJ1bW9yIHRvIG9uIGF2ZXJhZ2UuIElmIDxzdHJvbmc+UjAgaXMgYWJvdmUgMS4wPC9zdHJvbmc+LCB0aGUgaG9heCBncm93cyByYXBpZGx5XHUyMDE0ZXNwZWNpYWxseSBhY3Jvc3MgYnJpZ2h0IDxzdHJvbmc+Q2xvc2UgRnJpZW5kPC9zdHJvbmc+IGxpbmtzLiBEcml2ZSA8c3Ryb25nPlIwIGJlbG93IDEuMDwvc3Ryb25nPiBhbmQgdGhlIHJ1bW9yIG5hdHVyYWxseSBkaWVzIG91dCEnLFxuICAgIHJlYWxMaWZlVGlwOiAnPHN0cm9uZz5SZWFsLUxpZmUgVGlwOjwvc3Ryb25nPiBZb3UgZG9uXHUyMDE5dCBoYXZlIHRvIGNvbnZpbmNlIGV2ZXJ5b25lIG9uIHRoZSBpbnRlcm5ldFx1MjAxNHdoZW4gZW5vdWdoIHBlb3BsZSByZWZ1c2UgdG8gcmVzaGFyZSwgYSBydW1vciBydW5zIG91dCBvZiBmdWVsLicsXG4gIH0sXG4gIGVtb3Rpb246IHtcbiAgICBpZDogJ2Vtb3Rpb24nLFxuICAgIGtpY2tlcjogJ01hbmlwdWxhdGlvbiBUYWN0aWMgIzEgXHUyMDIyIEVtb3Rpb24gQ2hlY2snLFxuICAgIHRpdGxlOiAnRW1vdGlvbmFsIE1hbmlwdWxhdGlvbicsXG4gICAgYm9keTogJ0hvYXhlcyBvZnRlbiB1c2UgPHN0cm9uZz5hbmdlciwgZmVhciwgb3Igc2hvY2s8L3N0cm9uZz4gKFwiU0hBUkUgQkVGT1JFIERFTEVURUQhXCIpIGJlY2F1c2Ugc3Ryb25nIGZlZWxpbmdzIG1ha2UgcGVvcGxlIHJlc2hhcmUgdXAgdG8gNlx1MDBENyBmYXN0ZXIgd2l0aG91dCBjaGVja2luZyBmYWN0cy4gRGVwbG95IHRoZSA8c3Ryb25nPkVtb3Rpb24gQ2hlY2s8L3N0cm9uZz4gc2hpZWxkIG9uIGJyaWdodCBIdWIgbm9kZXMgYmVmb3JlIHRoZSBjb3VudGRvd24gcmVhY2hlcyB6ZXJvLicsXG4gICAgcmVhbExpZmVUaXA6ICc8c3Ryb25nPlJlYWwtTGlmZSBUaXA6PC9zdHJvbmc+IElmIGEgaGVhZGxpbmUgbWFrZXMgeW91ciBoZWFydCByYWNlIG9yIG1ha2VzIHlvdSBpbnN0YW50bHkgZnVyaW91cywgdGhhdFx1MjAxOXMgYSBodWdlIGNsdWUgdG8gc3RvcCBhbmQgY2hlY2sgdGhlIHNvdXJjZSBmaXJzdC4nLFxuICB9LFxuICBmYWN0Y2hlY2s6IHtcbiAgICBpZDogJ2ZhY3RjaGVjaycsXG4gICAga2lja2VyOiAnUmVhY3RpdmUgVG9vbCBcdTIwMjIgQ29tcGFyZSBTdHJhdGVnaWVzJyxcbiAgICB0aXRsZTogJ1Bvc3QtSG9jIEZhY3QtQ2hlY2tpbmcnLFxuICAgIGJvZHk6ICdPbmNlIGEgbm9kZSBpcyBhbHJlYWR5IGluZmVjdGVkIChjb3JhbC1yZWQpLCBhIFByZWJ1bmsgU2hpZWxkIHdvblx1MjAxOXQgaGVscFx1MjAxNHlvdSBtdXN0IHVzZSA8c3Ryb25nPkZhY3QtQ2hlY2s8L3N0cm9uZz4uIE5vdGljZSBob3cgRmFjdC1DaGVja2luZyBjb3N0cyA8c3Ryb25nPjMwIEVuZXJneTwvc3Ryb25nPiAodHdpY2UgYXMgbXVjaCEpIGFuZCB0YWtlcyBuZWFybHkgPHN0cm9uZz4zIHNlY29uZHM8L3N0cm9uZz4gdG8gdmVyaWZ5IHdoaWxlIHRoZSBydW1vciBjYW4gc3RpbGwgc3ByZWFkLiBTdG9wcGluZyBydW1vcnMgPGVtPmVhcmx5PC9lbT4gd2l0aCBQcmVidW5raW5nIGlzIG11Y2ggZmFzdGVyIScsXG4gICAgcmVhbExpZmVUaXA6ICc8c3Ryb25nPlJlYWwtTGlmZSBUaXA6PC9zdHJvbmc+IENvcnJlY3RpbmcgYSBydW1vciBhZnRlciB5b3VyIGZyaWVuZHMgYWxyZWFkeSBzaGFyZWQgaXQgaXMgaGFyZCB3b3JrXHUyMDE0d2FybmluZyBmcmllbmRzIGFib3V0IGNvbW1vbiBzY2FtcyBhaGVhZCBvZiB0aW1lIHdvcmtzIG11Y2ggYmV0dGVyLicsXG4gIH0sXG4gIGRpbGVtbWE6IHtcbiAgICBpZDogJ2RpbGVtbWEnLFxuICAgIGtpY2tlcjogJ01hbmlwdWxhdGlvbiBUYWN0aWMgIzIgXHUyMDIyIE5ldyBIb2F4IFR5cGUnLFxuICAgIHRpdGxlOiAnRmFsc2UgRGlsZW1tYXMgKFwiRWl0aGVyL09yXCIgVHJhcHMpJyxcbiAgICBib2R5OiAnQSA8c3Ryb25nPkZhbHNlIERpbGVtbWE8L3N0cm9uZz4gcHJldGVuZHMgdGhlcmUgYXJlIG9ubHkgdHdvIGV4dHJlbWUgY2hvaWNlcyAoXCJFaXRoZXIgYmFuIGFsbCBzY3JlZW5zIE9SIGZhaWwgc2Nob29sIVwiKSB3aGVuIHNlbnNpYmxlIG1pZGRsZS1ncm91bmQgb3B0aW9ucyBleGlzdC4gTWF0Y2ggcHVycGxlIEZhbHNlIERpbGVtbWEgaG9heGVzIHdpdGggdGhlIDxzdHJvbmc+U3BvdCBEaWxlbW1hPC9zdHJvbmc+IHByZWJ1bmsgc2hpZWxkIScsXG4gICAgcmVhbExpZmVUaXA6ICc8c3Ryb25nPlJlYWwtTGlmZSBUaXA6PC9zdHJvbmc+IFdoZW5ldmVyIGEgcG9zdCBzYXlzIFwiWW91XHUyMDE5cmUgZWl0aGVyIHdpdGggdXMgb3IgYWdhaW5zdCB1cyxcIiBhc2s6IFwiV2hhdCB0aGlyZCBvciBmb3VydGggb3B0aW9uIGFyZSB0aGV5IGxlYXZpbmcgb3V0P1wiJyxcbiAgfSxcbiAgbGF0ZXJhbF9yZWFkaW5nOiB7XG4gICAgaWQ6ICdsYXRlcmFsX3JlYWRpbmcnLFxuICAgIGtpY2tlcjogJ1JlYWwtV29ybGQgU2tpbGwgVW5sb2NrZWQgXHUyMDIyIFdhdmUgMicsXG4gICAgdGl0bGU6ICdMYXRlcmFsIFJlYWRpbmcgUmFkYXInLFxuICAgIGJvZHk6ICdQcm9mZXNzaW9uYWwgZmFjdC1jaGVja2VycyBkb25cdTIwMTl0IGp1c3Qgc3RhcmUgYXQgb25lIHdlYnNpdGVcdTIwMTR0aGV5IG9wZW4gYSBuZXcgdGFiIHRvIHNlZSB3aGF0IHRydXN0ZWQgc291cmNlcyBzYXkgYWJvdXQgaXQuIFRoYXRcdTIwMTlzIDxzdHJvbmc+TGF0ZXJhbCBSZWFkaW5nPC9zdHJvbmc+ISBZb3VyIG5ldHdvcmsgcmFkYXIgbm93IGhpZ2hsaWdodHMgdGhlIDxzdHJvbmc+bmV4dCBob2F4XHUyMDE5cyBlbnRyeSBub2RlPC9zdHJvbmc+IGVhcmx5IHNvIHlvdSBjYW4gc2hpZWxkIGl0IGluIHRpbWUuJyxcbiAgICByZWFsTGlmZVRpcDogJzxzdHJvbmc+UmVhbC1MaWZlIFRpcDo8L3N0cm9uZz4gT3BlbiBhIG5ldyBicm93c2VyIHRhYiBhbmQgc2VhcmNoIHRoZSB3ZWJzaXRlIG9yIGNsYWltXHUyMDE5cyBuYW1lIHBsdXMgdGhlIHdvcmQgXCJmYWN0IGNoZWNrXCIgb3IgXCJyZXZpZXdzXCIuJyxcbiAgfSxcbiAgZXhwZXJ0OiB7XG4gICAgaWQ6ICdleHBlcnQnLFxuICAgIGtpY2tlcjogJ01hbmlwdWxhdGlvbiBUYWN0aWMgIzMgXHUyMDIyIE5ldyBIb2F4IFR5cGUnLFxuICAgIHRpdGxlOiAnRmFrZSBFeHBlcnRzJyxcbiAgICBib2R5OiAnPHN0cm9uZz5GYWtlIEV4cGVydHM8L3N0cm9uZz4gdXNlIGZhbmN5LXNvdW5kaW5nIHRpdGxlcywgbGFiIGNvYXRzLCBvciBjZWxlYnJpdGllcyBzcGVha2luZyBvdXRzaWRlIHRoZWlyIHJlYWwgZmllbGQgdG8gbWFrZSBhIGhvYXggbG9vayB0cnVzdHdvcnRoeS4gVXNlIHRoZSA8c3Ryb25nPlZlcmlmeSBFeHBlcnQ8L3N0cm9uZz4gc2hpZWxkIHRvIGlub2N1bGF0ZSBub2RlcyBhZ2FpbnN0IGNyaW1zb24gRmFrZSBFeHBlcnQgaG9heGVzIScsXG4gICAgcmVhbExpZmVUaXA6ICc8c3Ryb25nPlJlYWwtTGlmZSBUaXA6PC9zdHJvbmc+IENoZWNrIGlmIHRoZSBxdW90ZWQgXCJleHBlcnRcIiBhY3R1YWxseSBoYXMgY3JlZGVudGlhbHMgaW4gdGhhdCBzcGVjaWZpYyB0b3BpY1x1MjAxNGFuZCB3aGV0aGVyIGluZGVwZW5kZW50IHNjaWVudGlzdHMgYWdyZWUuJyxcbiAgfSxcbiAgc291cmNlX3ZlcmlmaWNhdGlvbjoge1xuICAgIGlkOiAnc291cmNlX3ZlcmlmaWNhdGlvbicsXG4gICAga2lja2VyOiAnUmVhbC1Xb3JsZCBTa2lsbCBVbmxvY2tlZCBcdTIwMjIgV2F2ZSAzJyxcbiAgICB0aXRsZTogJ1NvdXJjZSBWZXJpZmljYXRpb24gJiBIZXJkIEltbXVuaXR5JyxcbiAgICBib2R5OiAnVGVhY2hpbmcgcGVvcGxlIGhvdyB0byB2ZXJpZnkgc291cmNlcyBjcmVhdGVzIGEgcmlwcGxlIGVmZmVjdCEgTm93LCB3aGVuZXZlciBhIDxzdHJvbmc+UHJlYnVuayBTaGllbGQgYmxvY2tzIGEgaG9heDwvc3Ryb25nPiwgdGhhdCBub2RlIHNoYXJlcyBpdHMgdGlwIHdpdGggPHN0cm9uZz4xIHVucHJvdGVjdGVkIGNsb3NlIGZyaWVuZDwvc3Ryb25nPiwgYXV0b21hdGljYWxseSBzaGllbGRpbmcgdGhlbSB0b28uJyxcbiAgICByZWFsTGlmZVRpcDogJzxzdHJvbmc+UmVhbC1MaWZlIFRpcDo8L3N0cm9uZz4gUG9saXRlbHkgc2hhcmluZyBhIHF1aWNrIFwiSGVyZVx1MjAxOXMgaG93IEkgc3BvdHRlZCB0aGlzIHdhcyBmYWtlXCIgdGlwIHdpdGggYSBmcmllbmQgaGVscHMgcHJvdGVjdCB0aGVpciB3aG9sZSBmcmllbmQgZ3JvdXAuJyxcbiAgfSxcbiAgYnJvYWRjYXN0OiB7XG4gICAgaWQ6ICdicm9hZGNhc3QnLFxuICAgIGtpY2tlcjogJ1JlYWwtV29ybGQgU2tpbGwgVW5sb2NrZWQgXHUyMDIyIFdhdmUgNCcsXG4gICAgdGl0bGU6ICdDb21tdW5pdHkgQnJvYWRjYXN0JyxcbiAgICBib2R5OiAnSW4gYSBtdWx0aS10YWN0aWMgdmlyYWwgc3Rvcm0sIHNjaG9vbHMgYW5kIGNvbW11bml0eSBodWJzIGNhbiBydW4gbWVkaWEtbGl0ZXJhY3kgY2FtcGFpZ25zIHRvZ2V0aGVyLiBTZWxlY3QgPHN0cm9uZz5Ccm9hZGNhc3QgKDQwIFx1MjZBMSk8L3N0cm9uZz4gYW5kIHRhcCBhbnkgbm9kZSB0byBwbGFjZSBhIHVuaXZlcnNhbCBjYWxtaW5nIGJsdWUgc2hpZWxkIG9uIHRoYXQgbm9kZSA8ZW0+YW5kPC9lbT4gdXAgdG8gMyBvZiBpdHMgY2xvc2VzdCBmcmllbmRzIScsXG4gICAgcmVhbExpZmVUaXA6ICc8c3Ryb25nPlJlYWwtTGlmZSBUaXA6PC9zdHJvbmc+IFRhbGtpbmcgYWJvdXQgbWVkaWEgbGl0ZXJhY3kgaW4gY2xhc3Nyb29tcywgY2x1YnMsIGFuZCBmYW1pbHkgZGlubmVycyBidWlsZHMgY29tbXVuaXR5LXdpZGUgcnVtb3IgaW1tdW5pdHkuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBXQVZFUzogV2F2ZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgd2F2ZU51bWJlcjogMSxcbiAgICB0aXRsZTogJ1RoZSBPdXRyYWdlIENoYWluJyxcbiAgICBzdWJ0aXRsZTogJ0xlYXJuIFByZWJ1bmtpbmcgdnMuIEZhY3QtQ2hlY2tpbmcgYWdhaW5zdCBFbW90aW9uYWwgTWFuaXB1bGF0aW9uJyxcbiAgICBub2RlQ291bnQ6IDE1LFxuICAgIGh1YkNvdW50OiAyLFxuICAgIGR1cmF0aW9uU2Vjb25kczogNDgsXG4gICAgaW5pdGlhbEhvYXhEZWxheTogMTIsXG4gICAgaG9heEludGVydmFsOiAxNyxcbiAgICB0b3RhbEhvYXhCdXJzdHM6IDIsXG4gICAgYWxsb3dlZFRhY3RpY3M6IFsnZW1vdGlvbiddLFxuICAgIHVubG9ja2VkVG9vbHM6IFsncHJlYnVua19lbW90aW9uJywgJ2ZhY3RjaGVjayddLFxuICAgIGhhc0xhdGVyYWxSZWFkaW5nOiBmYWxzZSxcbiAgICBoYXNTb3VyY2VWZXJpZmljYXRpb246IGZhbHNlLFxuICAgIG1heEluZmVjdGVkRmFpbFJhdGlvOiAwLjYyLFxuICAgIG1heEluZmVjdGVkV2luUmF0aW86IDAuNCxcbiAgICBzdGFydGluZ0VuZXJneTogNjUsXG4gICAgZW5lcmd5UGVyU2Vjb25kOiAzLjYsXG4gICAgaW50cm9Db25jZXB0czogW10sIC8vIFdhdmUgMSB1c2VzIHRoZSBpbnRlcmFjdGl2ZSB0dXRvcmlhbCArIHRyaWdnZXJzIGNvbmNlcHRzIG9yZ2FuaWNhbGx5XG4gIH0sXG4gIHtcbiAgICB3YXZlTnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnVGhlIEVpdGhlci9PciBUcmFwJyxcbiAgICBzdWJ0aXRsZTogJ0ZhbHNlIERpbGVtbWFzIGFycml2ZSBcdTIwMTQgTGF0ZXJhbCBSZWFkaW5nIFJhZGFyIHVubG9ja2VkIScsXG4gICAgbm9kZUNvdW50OiAxOCxcbiAgICBodWJDb3VudDogMyxcbiAgICBkdXJhdGlvblNlY29uZHM6IDU2LFxuICAgIGluaXRpYWxIb2F4RGVsYXk6IDExLFxuICAgIGhvYXhJbnRlcnZhbDogMTUsXG4gICAgdG90YWxIb2F4QnVyc3RzOiAzLFxuICAgIGFsbG93ZWRUYWN0aWNzOiBbJ2Vtb3Rpb24nLCAnZGlsZW1tYSddLFxuICAgIHVubG9ja2VkVG9vbHM6IFsncHJlYnVua19lbW90aW9uJywgJ3ByZWJ1bmtfZGlsZW1tYScsICdmYWN0Y2hlY2snXSxcbiAgICBoYXNMYXRlcmFsUmVhZGluZzogdHJ1ZSxcbiAgICBoYXNTb3VyY2VWZXJpZmljYXRpb246IGZhbHNlLFxuICAgIG1heEluZmVjdGVkRmFpbFJhdGlvOiAwLjYsXG4gICAgbWF4SW5mZWN0ZWRXaW5SYXRpbzogMC4zOCxcbiAgICBzdGFydGluZ0VuZXJneTogNzAsXG4gICAgZW5lcmd5UGVyU2Vjb25kOiA0LjEsXG4gICAgaW50cm9Db25jZXB0czogWydkaWxlbW1hJywgJ2xhdGVyYWxfcmVhZGluZyddLFxuICB9LFxuICB7XG4gICAgd2F2ZU51bWJlcjogMyxcbiAgICB0aXRsZTogJ1RoZSBQaG9ueSBEb2N0b3InLFxuICAgIHN1YnRpdGxlOiAnRmFrZSBFeHBlcnRzIGpvaW4gdGhlIG1peCBcdTIwMTQgU291cmNlIFZlcmlmaWNhdGlvbiByaXBwbGUgdW5sb2NrZWQhJyxcbiAgICBub2RlQ291bnQ6IDIxLFxuICAgIGh1YkNvdW50OiAzLFxuICAgIGR1cmF0aW9uU2Vjb25kczogNjIsXG4gICAgaW5pdGlhbEhvYXhEZWxheTogMTEsXG4gICAgaG9heEludGVydmFsOiAxNCxcbiAgICB0b3RhbEhvYXhCdXJzdHM6IDQsXG4gICAgYWxsb3dlZFRhY3RpY3M6IFsnZW1vdGlvbicsICdkaWxlbW1hJywgJ2V4cGVydCddLFxuICAgIHVubG9ja2VkVG9vbHM6IFsncHJlYnVua19lbW90aW9uJywgJ3ByZWJ1bmtfZGlsZW1tYScsICdwcmVidW5rX2V4cGVydCcsICdmYWN0Y2hlY2snXSxcbiAgICBoYXNMYXRlcmFsUmVhZGluZzogdHJ1ZSxcbiAgICBoYXNTb3VyY2VWZXJpZmljYXRpb246IHRydWUsXG4gICAgbWF4SW5mZWN0ZWRGYWlsUmF0aW86IDAuNixcbiAgICBtYXhJbmZlY3RlZFdpblJhdGlvOiAwLjM1LFxuICAgIHN0YXJ0aW5nRW5lcmd5OiA3NSxcbiAgICBlbmVyZ3lQZXJTZWNvbmQ6IDQuNSxcbiAgICBpbnRyb0NvbmNlcHRzOiBbJ2V4cGVydCcsICdzb3VyY2VfdmVyaWZpY2F0aW9uJ10sXG4gIH0sXG4gIHtcbiAgICB3YXZlTnVtYmVyOiA0LFxuICAgIHRpdGxlOiAnVmlyYWwgU3Rvcm0nLFxuICAgIHN1YnRpdGxlOiAnQWxsIHRhY3RpY3MgYXQgb25jZSBcdTIwMTQgQ29tbXVuaXR5IEJyb2FkY2FzdCB1bmxvY2tlZCEnLFxuICAgIG5vZGVDb3VudDogMjQsXG4gICAgaHViQ291bnQ6IDQsXG4gICAgZHVyYXRpb25TZWNvbmRzOiA2OCxcbiAgICBpbml0aWFsSG9heERlbGF5OiAxMCxcbiAgICBob2F4SW50ZXJ2YWw6IDEzLFxuICAgIHRvdGFsSG9heEJ1cnN0czogNSxcbiAgICBhbGxvd2VkVGFjdGljczogWydlbW90aW9uJywgJ2RpbGVtbWEnLCAnZXhwZXJ0J10sXG4gICAgdW5sb2NrZWRUb29sczogWydwcmVidW5rX2Vtb3Rpb24nLCAncHJlYnVua19kaWxlbW1hJywgJ3ByZWJ1bmtfZXhwZXJ0JywgJ2ZhY3RjaGVjaycsICdicm9hZGNhc3QnXSxcbiAgICBoYXNMYXRlcmFsUmVhZGluZzogdHJ1ZSxcbiAgICBoYXNTb3VyY2VWZXJpZmljYXRpb246IHRydWUsXG4gICAgbWF4SW5mZWN0ZWRGYWlsUmF0aW86IDAuNixcbiAgICBtYXhJbmZlY3RlZFdpblJhdGlvOiAwLjM1LFxuICAgIHN0YXJ0aW5nRW5lcmd5OiA4NSxcbiAgICBlbmVyZ3lQZXJTZWNvbmQ6IDUuMCxcbiAgICBpbnRyb0NvbmNlcHRzOiBbJ2Jyb2FkY2FzdCddLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgVEFDVElDUywgVE9PTF9DT1NUUywgV0FWRVMgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQge1xuICBGbG9hdGluZ0NhbGxvdXQsXG4gIE5ldHdvcmtFZGdlLFxuICBOZXR3b3JrTm9kZSxcbiAgUmlwcGxlRWZmZWN0LFxuICBSdW1vclBhY2tldCxcbiAgU2NoZWR1bGVkSG9heCxcbiAgU2NyZWVuU3RhdGUsXG4gIFRhY3RpY1R5cGUsXG4gIFRvb2xUeXBlLFxuICBXYXZlQ29uZmlnLFxuICBXYXZlU3RhdHMsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgTk9ERV9OQU1FUyA9IFtcbiAgJ0F2YScsICdMZW8nLCAnTWF5YScsICdTYW0nLCAnWm9lJywgJ05vYWgnLCAnQ2hsb2UnLCAnRWxpJyxcbiAgJ1ByaXlhJywgJ093ZW4nLCAnTm9yYScsICdMaWFtJywgJ0hhbmEnLCAnRXpyYScsICdUZXNzYScsICdNaWxvJyxcbiAgJ1J1YnknLCAnS2FpJywgJ1NvcmEnLCAnSnVkZScsICdBbWFyYScsICdUaGVvJywgJ0xpbmEnLCAnQ2FsZWInLFxuICAnS2lyYScsICdNYXRlbycsXG5dO1xuXG5mdW5jdGlvbiBtdWxiZXJyeTMyKHNlZWQ6IG51bWJlcik6ICgpID0+IG51bWJlciB7XG4gIGxldCBhID0gc2VlZCA+Pj4gMDtcbiAgcmV0dXJuICgpID0+IHtcbiAgICBhIHw9IDA7XG4gICAgYSA9IChhICsgMHg2ZDJiNzlmNSkgfCAwO1xuICAgIGxldCB0ID0gTWF0aC5pbXVsKGEgXiAoYSA+Pj4gMTUpLCAxIHwgYSk7XG4gICAgdCA9ICh0ICsgTWF0aC5pbXVsKHQgXiAodCA+Pj4gNyksIDYxIHwgdCkpIF4gdDtcbiAgICByZXR1cm4gKCh0IF4gKHQgPj4+IDE0KSkgPj4+IDApIC8gNDI5NDk2NzI5NjtcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBOZXR3b3JrU2ltRXZlbnRzIHtcbiAgZ3JhcGhSZWJ1aWx0OiAoKSA9PiB2b2lkO1xuICBjb25jZXB0OiAoY29uY2VwdElkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHNmeDogKGtleTogJ3ByZWJ1bmsnIHwgJ3JpcHBsZScgfCAnZmFjdGNoZWNrJyB8ICdpbmZlY3QnIHwgJ2FsZXJ0JyB8ICdjbGljaycgfCAnd2luJyB8ICdsb3NzJykgPT4gdm9pZDtcbiAgd2F2ZUVuZDogKHdvbjogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHR1dG9yaWFsQ2hhbmdlZDogKHN0ZXA6IG51bWJlcikgPT4gdm9pZDtcbiAgc3RhdGVDaGFuZ2VkOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTmV0d29ya1NpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8TmV0d29ya1NpbUV2ZW50cz4ge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyB3YXZlSW5kZXggPSAwOyAvLyAwLi5XQVZFUy5sZW5ndGgtMVxuICBwdWJsaWMgd2F2ZUNvbmZpZzogV2F2ZUNvbmZpZyA9IFdBVkVTWzBdO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBsaXZlcyA9IDM7XG5cbiAgcHVibGljIG5vZGVzOiBOZXR3b3JrTm9kZVtdID0gW107XG4gIHB1YmxpYyBlZGdlczogTmV0d29ya0VkZ2VbXSA9IFtdO1xuICBwdWJsaWMgcGFja2V0czogUnVtb3JQYWNrZXRbXSA9IFtdO1xuICBwdWJsaWMgcmlwcGxlczogUmlwcGxlRWZmZWN0W10gPSBbXTtcbiAgcHVibGljIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuXG4gIHB1YmxpYyBlbmVyZ3kgPSA2NTtcbiAgcHVibGljIG1heEVuZXJneSA9IDEyMDtcbiAgcHVibGljIHNlbGVjdGVkVG9vbDogVG9vbFR5cGUgPSAncHJlYnVua19lbW90aW9uJztcblxuICBwdWJsaWMgd2F2ZUVsYXBzZWQgPSAwO1xuICBwdWJsaWMgcjAgPSAwO1xuICBwdWJsaWMgc2NoZWR1bGVkSG9heDogU2NoZWR1bGVkSG9heCB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgaG9heGVzTGF1bmNoZWQgPSAwO1xuXG4gIC8qKiBJbnRlcmFjdGl2ZSBvbmJvYXJkaW5nIHR1dG9yaWFsIHN0ZXAgb24gV2F2ZSAxICgwID0gaW5hY3RpdmUsIDEuLjMgPSBhY3RpdmUpICovXG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwdWJsaWMgdHV0b3JpYWxUYXJnZXRIdWJJZCA9IC0xO1xuXG4gIHB1YmxpYyBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHVibGljIHN0YXRzOiBXYXZlU3RhdHMgPSB0aGlzLmNyZWF0ZUVtcHR5U3RhdHMoKTtcblxuICBwcml2YXRlIG5leHRQYWNrZXRJZCA9IDE7XG4gIHByaXZhdGUgbmV4dFJpcHBsZUlkID0gMTtcbiAgcHJpdmF0ZSBuZXh0Q2FsbG91dElkID0gMTtcbiAgcHJpdmF0ZSBybmcgPSBtdWxiZXJyeTMyKDEzMzcpO1xuICBwcml2YXRlIGFtYmllbnRUaW1lciA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmJ1aWxkR3JhcGgoV0FWRVNbMF0sIDEwMSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVtcHR5U3RhdHMoKTogV2F2ZVN0YXRzIHtcbiAgICByZXR1cm4ge1xuICAgICAgcHJlYnVua3NEZXBsb3llZDogMCxcbiAgICAgIHByZWJ1bmtCbG9ja3M6IDAsXG4gICAgICBwcmVidW5rRW5lcmd5U3BlbnQ6IDAsXG4gICAgICBmYWN0Q2hlY2tzU3RhcnRlZDogMCxcbiAgICAgIGZhY3RDaGVja3NDb21wbGV0ZWQ6IDAsXG4gICAgICBmYWN0Q2hlY2tFbmVyZ3lTcGVudDogMCxcbiAgICAgIHBlYWtJbmZlY3RlZFJhdGlvOiAwLFxuICAgICAgZmluYWxSMDogMCxcbiAgICAgIHRvdGFsSW5mZWN0aW9uczogMCxcbiAgICAgIGJyb2FkY2FzdHNVc2VkOiAwLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RhcnRXYXZlKHdhdmVOdW1iZXI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFdBVkVTLmxlbmd0aCAtIDEsIHdhdmVOdW1iZXIgLSAxKSk7XG4gICAgdGhpcy53YXZlSW5kZXggPSBpZHg7XG4gICAgdGhpcy53YXZlQ29uZmlnID0gV0FWRVNbaWR4XTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMud2F2ZUVsYXBzZWQgPSAwO1xuICAgIHRoaXMuaG9heGVzTGF1bmNoZWQgPSAwO1xuICAgIHRoaXMuZW5lcmd5ID0gdGhpcy53YXZlQ29uZmlnLnN0YXJ0aW5nRW5lcmd5O1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gdGhpcy53YXZlQ29uZmlnLnVubG9ja2VkVG9vbHNbMF07XG4gICAgdGhpcy5wYWNrZXRzID0gW107XG4gICAgdGhpcy5yaXBwbGVzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMuc3RhdHMgPSB0aGlzLmNyZWF0ZUVtcHR5U3RhdHMoKTtcblxuICAgIHRoaXMuYnVpbGRHcmFwaCh0aGlzLndhdmVDb25maWcsIDEwMCArIHdhdmVOdW1iZXIgKiA3Myk7XG4gICAgdGhpcy5zY2hlZHVsZU5leHRIb2F4KHRoaXMud2F2ZUNvbmZpZy5pbml0aWFsSG9heERlbGF5KTtcbiAgICB0aGlzLnJlY29tcHV0ZVIwKCk7XG5cbiAgICBpZiAod2F2ZU51bWJlciA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgICAgY29uc3QgZmlyc3RIdWIgPSB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uaXNIdWIpO1xuICAgICAgdGhpcy50dXRvcmlhbFRhcmdldEh1YklkID0gZmlyc3RIdWIgPyBmaXJzdEh1Yi5pZCA6IDA7XG4gICAgICB0aGlzLmVtaXQoJ3R1dG9yaWFsQ2hhbmdlZCcsIHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy50dXRvcmlhbFRhcmdldEh1YklkID0gLTE7XG4gICAgICB0aGlzLmVtaXQoJ3R1dG9yaWFsQ2hhbmdlZCcsIDApO1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMud2F2ZUNvbmZpZy5pbnRyb0NvbmNlcHRzKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKGMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNvbmNlcHRPbmNlKGNvbmNlcHRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0JywgY29uY2VwdElkKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHcmFwaChjZmc6IFdhdmVDb25maWcsIHNlZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucm5nID0gbXVsYmVycnkzMihzZWVkKTtcbiAgICB0aGlzLm5vZGVzID0gW107XG4gICAgdGhpcy5lZGdlcyA9IFtdO1xuXG4gICAgY29uc3QgY291bnQgPSBjZmcubm9kZUNvdW50O1xuICAgIGNvbnN0IGh1YnMgPSBjZmcuaHViQ291bnQ7XG5cbiAgICAvLyBQbGFjZSBodWJzIGV2ZW5seSBhY3Jvc3MgdGhlIG1pZGRsZSB6b25lIHNvIHRoZXkgYXJlIHZpc3VhbGx5IHByb21pbmVudFxuICAgIGNvbnN0IHBsYWNlZDogeyBueDogbnVtYmVyOyBueTogbnVtYmVyOyBpc0h1YjogYm9vbGVhbiB9W10gPSBbXTtcbiAgICBmb3IgKGxldCBoID0gMDsgaCA8IGh1YnM7IGgrKykge1xuICAgICAgY29uc3QgZnJhYyA9IGh1YnMgPT09IDEgPyAwLjUgOiAoaCArIDAuNSkgLyBodWJzO1xuICAgICAgY29uc3QgbnggPSAwLjIyICsgZnJhYyAqIDAuNTYgKyAodGhpcy5ybmcoKSAtIDAuNSkgKiAwLjA2O1xuICAgICAgY29uc3QgbnkgPSAwLjM2ICsgKGggJSAyID09PSAwID8gLTAuMDggOiAwLjEpICsgKHRoaXMucm5nKCkgLSAwLjUpICogMC4wODtcbiAgICAgIHBsYWNlZC5wdXNoKHsgbngsIG55LCBpc0h1YjogdHJ1ZSB9KTtcbiAgICB9XG5cbiAgICAvLyBQbGFjZSByZW1haW5pbmcgY29tbXVuaXR5IG5vZGVzIHdpdGggbWluaW11bSBzZXBhcmF0aW9uIHNvIG5vbmUgb3ZlcmxhcFxuICAgIGNvbnN0IG1pbkRpc3QgPSBjb3VudCA+IDIwID8gMC4xMjUgOiAwLjE0NTtcbiAgICBmb3IgKGxldCBpID0gaHViczsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGxldCBiZXN0WCA9IDAuNTtcbiAgICAgIGxldCBiZXN0WSA9IDAuNTtcbiAgICAgIGxldCBiZXN0TWluRCA9IC0xO1xuICAgICAgZm9yIChsZXQgYXR0ZW1wdCA9IDA7IGF0dGVtcHQgPCA1NTsgYXR0ZW1wdCsrKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gMC4wOCArIHRoaXMucm5nKCkgKiAwLjg0O1xuICAgICAgICBjb25zdCBjeSA9IDAuMTIgKyB0aGlzLnJuZygpICogMC43NjtcbiAgICAgICAgbGV0IGRNaW4gPSA5OTk7XG4gICAgICAgIGZvciAoY29uc3QgcCBvZiBwbGFjZWQpIHtcbiAgICAgICAgICBjb25zdCBkeCA9IChjeCAtIHAubngpICogMS4zNTtcbiAgICAgICAgICBjb25zdCBkeSA9IGN5IC0gcC5ueTtcbiAgICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICAgIGlmIChkIDwgZE1pbikgZE1pbiA9IGQ7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGRNaW4gPj0gbWluRGlzdCkge1xuICAgICAgICAgIGJlc3RYID0gY3g7XG4gICAgICAgICAgYmVzdFkgPSBjeTtcbiAgICAgICAgICBiZXN0TWluRCA9IGRNaW47XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGRNaW4gPiBiZXN0TWluRCkge1xuICAgICAgICAgIGJlc3RNaW5EID0gZE1pbjtcbiAgICAgICAgICBiZXN0WCA9IGN4O1xuICAgICAgICAgIGJlc3RZID0gY3k7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHBsYWNlZC5wdXNoKHsgbng6IGJlc3RYLCBueTogYmVzdFksIGlzSHViOiBmYWxzZSB9KTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgOC1zdGVwIHJlcHVsc2lvbiByZWxheGF0aW9uIGZvciBjbGVhbiBvcmdhbmljIHNwYWNpbmdcbiAgICBmb3IgKGxldCBpdGVyID0gMDsgaXRlciA8IDg7IGl0ZXIrKykge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwbGFjZWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgbGV0IGZ4ID0gMDtcbiAgICAgICAgbGV0IGZ5ID0gMDtcbiAgICAgICAgZm9yIChsZXQgaiA9IDA7IGogPCBwbGFjZWQubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICBpZiAoaSA9PT0gaikgY29udGludWU7XG4gICAgICAgICAgY29uc3QgZHggPSBwbGFjZWRbaV0ubnggLSBwbGFjZWRbal0ubng7XG4gICAgICAgICAgY29uc3QgZHkgPSBwbGFjZWRbaV0ubnkgLSBwbGFjZWRbal0ubnk7XG4gICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHggKiAxLjMsIGR5KSArIDAuMDAxO1xuICAgICAgICAgIGlmIChkaXN0IDwgMC4xNykge1xuICAgICAgICAgICAgY29uc3QgcHVzaCA9ICgwLjE3IC0gZGlzdCkgKiAwLjIyO1xuICAgICAgICAgICAgZnggKz0gKGR4IC8gZGlzdCkgKiBwdXNoO1xuICAgICAgICAgICAgZnkgKz0gKGR5IC8gZGlzdCkgKiBwdXNoO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBwbGFjZWRbaV0ubnggPSBNYXRoLm1heCgwLjA3LCBNYXRoLm1pbigwLjkzLCBwbGFjZWRbaV0ubnggKyBmeCkpO1xuICAgICAgICBwbGFjZWRbaV0ubnkgPSBNYXRoLm1heCgwLjExLCBNYXRoLm1pbigwLjg5LCBwbGFjZWRbaV0ubnkgKyBmeSkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGxhY2VkLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLm5vZGVzLnB1c2goe1xuICAgICAgICBpZDogaSxcbiAgICAgICAgbGFiZWw6IE5PREVfTkFNRVNbaSAlIE5PREVfTkFNRVMubGVuZ3RoXSxcbiAgICAgICAgbng6IHBsYWNlZFtpXS5ueCxcbiAgICAgICAgbnk6IHBsYWNlZFtpXS5ueSxcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgaXNIdWI6IHBsYWNlZFtpXS5pc0h1YixcbiAgICAgICAgZGVncmVlOiAwLFxuICAgICAgICBzdGF0dXM6ICdzdXNjZXB0aWJsZScsXG4gICAgICAgIHRhY3RpYzogbnVsbCxcbiAgICAgICAgZmFjdENoZWNrSW1tdW5pdHlUaW1lcjogMCxcbiAgICAgICAgZmFjdENoZWNrUHJvZ3Jlc3M6IDAsXG4gICAgICAgIHNwcmVhZFRpbWVyOiAwLFxuICAgICAgICBwdWxzZVRpbWVyOiAwLFxuICAgICAgICBibG9ja3NDb3VudDogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGVkZ2VTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBjb25zdCBhZGRFZGdlID0gKGE6IG51bWJlciwgYjogbnVtYmVyLCBjbG9zZW5lc3M6ICdjbG9zZScgfCAnY2FzdWFsJykgPT4ge1xuICAgICAgaWYgKGEgPT09IGIpIHJldHVybjtcbiAgICAgIGNvbnN0IGxvID0gTWF0aC5taW4oYSwgYik7XG4gICAgICBjb25zdCBoaSA9IE1hdGgubWF4KGEsIGIpO1xuICAgICAgY29uc3Qga2V5ID0gYCR7bG99LSR7aGl9YDtcbiAgICAgIGlmIChlZGdlU2V0LmhhcyhrZXkpKSByZXR1cm47XG4gICAgICBlZGdlU2V0LmFkZChrZXkpO1xuICAgICAgdGhpcy5lZGdlcy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMuZWRnZXMubGVuZ3RoLFxuICAgICAgICBhOiBsbyxcbiAgICAgICAgYjogaGksXG4gICAgICAgIGNsb3NlbmVzcyxcbiAgICAgICAgYWN0aXZpdHk6IDAsXG4gICAgICB9KTtcbiAgICAgIHRoaXMubm9kZXNbbG9dLmRlZ3JlZSsrO1xuICAgICAgdGhpcy5ub2Rlc1toaV0uZGVncmVlKys7XG4gICAgfTtcblxuICAgIC8vIENvbm5lY3QgZWFjaCBub24taHViIG5vZGUgdG8gaXRzIG5lYXJlc3QgaHViIChjbG9zZSBmcmllbmQpICsgbmVhcmVzdCBuZWlnaGJvclxuICAgIGZvciAobGV0IGkgPSBodWJzOyBpIDwgdGhpcy5ub2Rlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbiA9IHRoaXMubm9kZXNbaV07XG4gICAgICAvLyBOZWFyZXN0IGh1YlxuICAgICAgbGV0IG5lYXJlc3RIdWIgPSAwO1xuICAgICAgbGV0IG5lYXJlc3RIdWJEaXN0ID0gSW5maW5pdHk7XG4gICAgICBmb3IgKGxldCBoID0gMDsgaCA8IGh1YnM7IGgrKykge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChuLm54IC0gdGhpcy5ub2Rlc1toXS5ueCwgbi5ueSAtIHRoaXMubm9kZXNbaF0ubnkpO1xuICAgICAgICBpZiAoZCA8IG5lYXJlc3RIdWJEaXN0KSB7XG4gICAgICAgICAgbmVhcmVzdEh1YkRpc3QgPSBkO1xuICAgICAgICAgIG5lYXJlc3RIdWIgPSBoO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBhZGRFZGdlKGksIG5lYXJlc3RIdWIsIG5lYXJlc3RIdWJEaXN0IDwgMC4yOCA/ICdjbG9zZScgOiAnY2FzdWFsJyk7XG5cbiAgICAgIC8vIDEtMiBuZWFyZXN0IHBlZXJzXG4gICAgICBjb25zdCBwZWVycyA9IHRoaXMubm9kZXNcbiAgICAgICAgLmZpbHRlcigob3RoZXIpID0+IG90aGVyLmlkICE9PSBpICYmIG90aGVyLmlkICE9PSBuZWFyZXN0SHViKVxuICAgICAgICAubWFwKChvdGhlcikgPT4gKHtcbiAgICAgICAgICBpZDogb3RoZXIuaWQsXG4gICAgICAgICAgZDogTWF0aC5oeXBvdChuLm54IC0gb3RoZXIubngsIG4ubnkgLSBvdGhlci5ueSksXG4gICAgICAgIH0pKVxuICAgICAgICAuc29ydCgodSwgdikgPT4gdS5kIC0gdi5kKTtcblxuICAgICAgaWYgKHBlZXJzWzBdKSB7XG4gICAgICAgIGFkZEVkZ2UoaSwgcGVlcnNbMF0uaWQsIHBlZXJzWzBdLmQgPCAwLjIyID8gJ2Nsb3NlJyA6ICdjYXN1YWwnKTtcbiAgICAgIH1cbiAgICAgIGlmIChwZWVyc1sxXSAmJiBwZWVyc1sxXS5kIDwgMC4yOSAmJiB0aGlzLnJuZygpIDwgMC41NSkge1xuICAgICAgICBhZGRFZGdlKGksIHBlZXJzWzFdLmlkLCAnY2FzdWFsJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29ubmVjdCBodWJzIHRvIGVhY2ggb3RoZXIgd2l0aCBjYXN1YWwgYnJpZGdlIGxpbmtzIHNvIHJ1bW9ycyBjYW4ganVtcCBjb21tdW5pdGllc1xuICAgIGZvciAobGV0IGggPSAwOyBoIDwgaHVicyAtIDE7IGgrKykge1xuICAgICAgYWRkRWRnZShoLCBoICsgMSwgJ2Nhc3VhbCcpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnZ3JhcGhSZWJ1aWx0Jyk7XG4gIH1cblxuICBwdWJsaWMgbGF5b3V0VG9SZWN0KGxlZnQ6IG51bWJlciwgdG9wOiBudW1iZXIsIHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIG5vZGUueCA9IGxlZnQgKyBub2RlLm54ICogd2lkdGg7XG4gICAgICBub2RlLnkgPSB0b3AgKyBub2RlLm55ICogaGVpZ2h0O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2NoZWR1bGVOZXh0SG9heChkZWxheVNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmhvYXhlc0xhdW5jaGVkID49IHRoaXMud2F2ZUNvbmZpZy50b3RhbEhvYXhCdXJzdHMpIHtcbiAgICAgIHRoaXMuc2NoZWR1bGVkSG9heCA9IG51bGw7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHRhY3RpY3MgPSB0aGlzLndhdmVDb25maWcuYWxsb3dlZFRhY3RpY3M7XG4gICAgLy8gUm90YXRlIHRocm91Z2ggYWxsb3dlZCB0YWN0aWNzIGNsZWFubHkgc28gcGxheWVycyBleHBlcmllbmNlIGVhY2ggbmV3IHRhY3RpYyByaWdodCBhd2F5XG4gICAgY29uc3QgdGFjdGljID0gdGFjdGljc1sodGhpcy5ob2F4ZXNMYXVuY2hlZCArIHRhY3RpY3MubGVuZ3RoIC0gMSkgJSB0YWN0aWNzLmxlbmd0aF07XG4gICAgY29uc3QgaGVhZGxpbmVzID0gVEFDVElDU1t0YWN0aWNdLnNhbXBsZUhlYWRsaW5lcztcbiAgICBjb25zdCBoZWFkbGluZSA9IGhlYWRsaW5lc1t0aGlzLmhvYXhlc0xhdW5jaGVkICUgaGVhZGxpbmVzLmxlbmd0aF07XG5cbiAgICAvLyBQaWNrIGEgc3VzY2VwdGlibGUgbm9kZSAocHJlZmVycmluZyBhIG5vbi1odWIgb24gdGhlIGZpcnN0IGJ1cnN0IHNvIGh1YnMgY2FuIGJsb2NrIGl0LCBvciBhbiB1bnNoaWVsZGVkIGh1YiBsYXRlcilcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gdGhpcy5ub2Rlcy5maWx0ZXIoKG4pID0+IG4uc3RhdHVzID09PSAnc3VzY2VwdGlibGUnKTtcbiAgICBjb25zdCBwb29sID0gY2FuZGlkYXRlcy5sZW5ndGggPiAwID8gY2FuZGlkYXRlcyA6IHRoaXMubm9kZXM7XG4gICAgbGV0IHRhcmdldDogTmV0d29ya05vZGU7XG4gICAgaWYgKHRoaXMuaG9heGVzTGF1bmNoZWQgPT09IDAgJiYgdGhpcy53YXZlQ29uZmlnLndhdmVOdW1iZXIgPT09IDEpIHtcbiAgICAgIC8vIE9uIFdhdmUgMSwgYWltIHRoZSBmaXJzdCBob2F4IGF0IGEgbmVpZ2hib3Igb2YgdGhlIHR1dG9yaWFsIGh1YiBzbyBwbGF5ZXJzIHNlZSB0aGUgcnVtb3IgaGl0IHRoZWlyIHNoaWVsZGVkIGh1YiFcbiAgICAgIGNvbnN0IGh1Yk5laWdoYm9ycyA9IHRoaXMuZ2V0TmVpZ2hib3JzKHRoaXMudHV0b3JpYWxUYXJnZXRIdWJJZCkuZmlsdGVyKChuYikgPT4gIW5iLm5vZGUuaXNIdWIpO1xuICAgICAgdGFyZ2V0ID0gaHViTmVpZ2hib3JzLmxlbmd0aCA+IDAgPyBodWJOZWlnaGJvcnNbMF0ubm9kZSA6IHBvb2xbMF07XG4gICAgfSBlbHNlIHtcbiAgICAgIHRhcmdldCA9IHBvb2xbTWF0aC5mbG9vcih0aGlzLnJuZygpICogcG9vbC5sZW5ndGgpXTtcbiAgICB9XG5cbiAgICB0aGlzLnNjaGVkdWxlZEhvYXggPSB7XG4gICAgICB0aW1lUmVtYWluaW5nOiBkZWxheVNlY29uZHMsXG4gICAgICB0YWN0aWMsXG4gICAgICB0YXJnZXROb2RlSWQ6IHRhcmdldC5pZCxcbiAgICAgIGhlYWRsaW5lLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0TmVpZ2hib3JzKG5vZGVJZDogbnVtYmVyKTogeyBub2RlOiBOZXR3b3JrTm9kZTsgZWRnZTogTmV0d29ya0VkZ2UgfVtdIHtcbiAgICBjb25zdCBvdXQ6IHsgbm9kZTogTmV0d29ya05vZGU7IGVkZ2U6IE5ldHdvcmtFZGdlIH1bXSA9IFtdO1xuICAgIGZvciAoY29uc3QgZWRnZSBvZiB0aGlzLmVkZ2VzKSB7XG4gICAgICBpZiAoZWRnZS5hID09PSBub2RlSWQpIHtcbiAgICAgICAgb3V0LnB1c2goeyBub2RlOiB0aGlzLm5vZGVzW2VkZ2UuYl0sIGVkZ2UgfSk7XG4gICAgICB9IGVsc2UgaWYgKGVkZ2UuYiA9PT0gbm9kZUlkKSB7XG4gICAgICAgIG91dC5wdXNoKHsgbm9kZTogdGhpcy5ub2Rlc1tlZGdlLmFdLCBlZGdlIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gb3V0O1xuICB9XG5cbiAgcHVibGljIHNldFRvb2wodG9vbDogVG9vbFR5cGUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMud2F2ZUNvbmZpZy51bmxvY2tlZFRvb2xzLmluY2x1ZGVzKHRvb2wpKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZFRvb2wgPSB0b29sO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUb29sQ29zdCh0b29sOiBUb29sVHlwZSk6IG51bWJlciB7XG4gICAgaWYgKHRvb2wgPT09ICdmYWN0Y2hlY2snKSByZXR1cm4gVE9PTF9DT1NUUy5mYWN0Y2hlY2s7XG4gICAgaWYgKHRvb2wgPT09ICdicm9hZGNhc3QnKSByZXR1cm4gVE9PTF9DT1NUUy5icm9hZGNhc3Q7XG4gICAgcmV0dXJuIFRPT0xfQ09TVFMucHJlYnVuaztcbiAgfVxuXG4gIHB1YmxpYyBkZXBsb3lUb29sT25Ob2RlKG5vZGVJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBub2RlID0gdGhpcy5ub2Rlc1tub2RlSWRdO1xuICAgIGlmICghbm9kZSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gU21hcnQgYXNzaXN0OiBpZiB0aGUgcGxheWVyIGNsaWNrcyBhbiBhbHJlYWR5LWluZmVjdGVkIG5vZGUgd2hpbGUgaG9sZGluZyBhIHByZWJ1bmsgdG9vbCxcbiAgICAvLyBnZW50bHkgZXhwbGFpbiB0aGF0IEZhY3QtQ2hlY2sgaXMgbmVlZGVkIGZvciBhbHJlYWR5LWluZmVjdGVkIG5vZGVzIVxuICAgIGlmICh0aGlzLnNlbGVjdGVkVG9vbC5zdGFydHNXaXRoKCdwcmVidW5rXycpKSB7XG4gICAgICBjb25zdCB0YWN0aWMgPSB0aGlzLnNlbGVjdGVkVG9vbC5yZXBsYWNlKCdwcmVidW5rXycsICcnKSBhcyBUYWN0aWNUeXBlO1xuICAgICAgaWYgKG5vZGUuc3RhdHVzID09PSAnaW5mZWN0ZWQnKSB7XG4gICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KG5vZGUueCwgbm9kZS55IC0gMjQsICdBbHJlYWR5IGluZmVjdGVkISBVc2UgRmFjdC1DaGVjaycsICcjZmI3MTg1Jyk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdmYWN0Y2hlY2snKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgaWYgKG5vZGUuc3RhdHVzID09PSAncHJlYnVua2VkJyAmJiBub2RlLnRhY3RpYyA9PT0gdGFjdGljKSB7XG4gICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KG5vZGUueCwgbm9kZS55IC0gMjQsICdBbHJlYWR5IHNoaWVsZGVkIScsICcjN2RkM2ZjJyk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmVuZXJneSA8IFRPT0xfQ09TVFMucHJlYnVuaykge1xuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dChub2RlLngsIG5vZGUueSAtIDI0LCAnTmVlZCAxNSBcdTI2QTEgRW5lcmd5JywgJyNmYmJmMjQnKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmVuZXJneSAtPSBUT09MX0NPU1RTLnByZWJ1bms7XG4gICAgICBub2RlLnN0YXR1cyA9ICdwcmVidW5rZWQnO1xuICAgICAgbm9kZS50YWN0aWMgPSB0YWN0aWM7XG4gICAgICBub2RlLnB1bHNlVGltZXIgPSAwLjU1O1xuICAgICAgdGhpcy5zdGF0cy5wcmVidW5rc0RlcGxveWVkKys7XG4gICAgICB0aGlzLnN0YXRzLnByZWJ1bmtFbmVyZ3lTcGVudCArPSBUT09MX0NPU1RTLnByZWJ1bms7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1O1xuXG4gICAgICB0aGlzLnNwYXduUmlwcGxlKG5vZGUueCwgbm9kZS55LCBub2RlLmlkLCAweDM4YmRmOCwgNjYsIDAuNzUsICdkZXBsb3knKTtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KG5vZGUueCwgbm9kZS55IC0gMjYsIGAke1RBQ1RJQ1NbdGFjdGljXS5zaGllbGROYW1lfSBTaGllbGQhYCwgJyM3ZGQzZmMnKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3ByZWJ1bmsnKTtcblxuICAgICAgLy8gQWR2YW5jZSBXYXZlIDEgaW50ZXJhY3RpdmUgdHV0b3JpYWxcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICAgIHRoaXMuZW1pdCgndHV0b3JpYWxDaGFuZ2VkJywgdGhpcy50dXRvcmlhbFN0ZXApO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiB0aGlzLnN0YXRzLnByZWJ1bmtzRGVwbG95ZWQgPj0gMykge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICAgIHRoaXMuZW1pdCgndHV0b3JpYWxDaGFuZ2VkJywgdGhpcy50dXRvcmlhbFN0ZXApO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnJlY29tcHV0ZVIwKCk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRUb29sID09PSAnZmFjdGNoZWNrJykge1xuICAgICAgaWYgKG5vZGUuc3RhdHVzICE9PSAnaW5mZWN0ZWQnKSB7XG4gICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KG5vZGUueCwgbm9kZS55IC0gMjQsICdVc2Ugb24gcmVkIGluZmVjdGVkIG5vZGVzJywgJyM2ZWU3YjcnKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgaWYgKG5vZGUuZmFjdENoZWNrUHJvZ3Jlc3MgPiAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KG5vZGUueCwgbm9kZS55IC0gMjQsICdWZXJpZnlpbmcuLi4nLCAnIzZlZTdiNycpO1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5lbmVyZ3kgPCBUT09MX0NPU1RTLmZhY3RjaGVjaykge1xuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dChub2RlLngsIG5vZGUueSAtIDI0LCAnTmVlZCAzMCBcdTI2QTEgRW5lcmd5JywgJyNmYmJmMjQnKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmVuZXJneSAtPSBUT09MX0NPU1RTLmZhY3RjaGVjaztcbiAgICAgIG5vZGUuZmFjdENoZWNrUHJvZ3Jlc3MgPSAwLjAxO1xuICAgICAgdGhpcy5zdGF0cy5mYWN0Q2hlY2tzU3RhcnRlZCsrO1xuICAgICAgdGhpcy5zdGF0cy5mYWN0Q2hlY2tFbmVyZ3lTcGVudCArPSBUT09MX0NPU1RTLmZhY3RjaGVjaztcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KG5vZGUueCwgbm9kZS55IC0gMjYsICdGYWN0LUNoZWNraW5nICgyLjhzKS4uLicsICcjNmVlN2I3Jyk7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdmYWN0Y2hlY2snKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdmYWN0Y2hlY2snKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZFRvb2wgPT09ICdicm9hZGNhc3QnKSB7XG4gICAgICBpZiAodGhpcy5lbmVyZ3kgPCBUT09MX0NPU1RTLmJyb2FkY2FzdCkge1xuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dChub2RlLngsIG5vZGUueSAtIDI0LCAnTmVlZCA0MCBcdTI2QTEgRW5lcmd5JywgJyNmYmJmMjQnKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgdGhpcy5lbmVyZ3kgLT0gVE9PTF9DT1NUUy5icm9hZGNhc3Q7XG4gICAgICB0aGlzLnN0YXRzLmJyb2FkY2FzdHNVc2VkKys7XG4gICAgICB0aGlzLnN0YXRzLnByZWJ1bmtFbmVyZ3lTcGVudCArPSBUT09MX0NPU1RTLmJyb2FkY2FzdDtcblxuICAgICAgY29uc3QgdXBjb21pbmdUYWN0aWM6IFRhY3RpY1R5cGUgPSB0aGlzLnNjaGVkdWxlZEhvYXg/LnRhY3RpYyA/PyAnZW1vdGlvbic7XG4gICAgICBjb25zdCB0YXJnZXRzOiBOZXR3b3JrTm9kZVtdID0gW107XG4gICAgICBpZiAobm9kZS5zdGF0dXMgIT09ICdpbmZlY3RlZCcpIHRhcmdldHMucHVzaChub2RlKTtcblxuICAgICAgY29uc3QgbmVpZ2hib3JzID0gdGhpcy5nZXROZWlnaGJvcnMobm9kZS5pZClcbiAgICAgICAgLnNvcnQoKGEsIGIpID0+IChhLmVkZ2UuY2xvc2VuZXNzID09PSAnY2xvc2UnID8gLTEgOiAxKSAtIChiLmVkZ2UuY2xvc2VuZXNzID09PSAnY2xvc2UnID8gLTEgOiAxKSk7XG4gICAgICBmb3IgKGNvbnN0IG5iIG9mIG5laWdoYm9ycykge1xuICAgICAgICBpZiAodGFyZ2V0cy5sZW5ndGggPj0gNCkgYnJlYWs7XG4gICAgICAgIGlmIChuYi5ub2RlLnN0YXR1cyA9PT0gJ3N1c2NlcHRpYmxlJyB8fCBuYi5ub2RlLnN0YXR1cyA9PT0gJ2ZhY3RjaGVja2VkJykge1xuICAgICAgICAgIHRhcmdldHMucHVzaChuYi5ub2RlKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IHQgb2YgdGFyZ2V0cykge1xuICAgICAgICB0LnN0YXR1cyA9ICdwcmVidW5rZWQnO1xuICAgICAgICB0LnRhY3RpYyA9IHVwY29taW5nVGFjdGljO1xuICAgICAgICB0LnB1bHNlVGltZXIgPSAwLjc7XG4gICAgICAgIHRoaXMuc3RhdHMucHJlYnVua3NEZXBsb3llZCsrO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNjb3JlICs9IDM1O1xuICAgICAgdGhpcy5zcGF3blJpcHBsZShub2RlLngsIG5vZGUueSwgbm9kZS5pZCwgMHgzOGJkZjgsIDE1MCwgMS4xNSwgJ2Jyb2FkY2FzdCcpO1xuICAgICAgdGhpcy5zcGF3bkNhbGxvdXQobm9kZS54LCBub2RlLnkgLSAyOCwgYENvbW11bml0eSBTaGllbGQgXHUwMEQ3JHt0YXJnZXRzLmxlbmd0aH0hYCwgJyM3ZGQzZmMnKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3JpcHBsZScpO1xuICAgICAgdGhpcy5yZWNvbXB1dGVSMCgpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4xKTtcblxuICAgIC8vIFN1YnRsZSBpZGxlIGFtYmllbnQgcmlwcGxlcyBvbiB0aXRsZSBzY3JlZW4gc28gdGhlIG5ldHdvcmsgZmVlbHMgYWxpdmVcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYW1iaWVudFRpbWVyICs9IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLmFtYmllbnRUaW1lciA+PSAxLjYgJiYgdGhpcy5ub2Rlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIHRoaXMuYW1iaWVudFRpbWVyID0gMDtcbiAgICAgICAgY29uc3QgcGljayA9IHRoaXMubm9kZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogdGhpcy5ub2Rlcy5sZW5ndGgpXTtcbiAgICAgICAgdGhpcy5zcGF3blJpcHBsZShwaWNrLngsIHBpY2sueSwgcGljay5pZCwgMHgzOGJkZjgsIDU2LCAxLjEsICdibG9jaycpO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVFZmZlY3RzKGNsYW1wZWREdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMudXBkYXRlRWZmZWN0cyhjbGFtcGVkRHQgKiAwLjUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMud2F2ZUVsYXBzZWQgKz0gY2xhbXBlZER0O1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4odGhpcy5tYXhFbmVyZ3ksIHRoaXMuZW5lcmd5ICsgdGhpcy53YXZlQ29uZmlnLmVuZXJneVBlclNlY29uZCAqIGNsYW1wZWREdCk7XG5cbiAgICAvLyBVcGRhdGUgaW5jb21pbmcgaG9heCBjb3VudGRvd25cbiAgICBpZiAodGhpcy5zY2hlZHVsZWRIb2F4KSB7XG4gICAgICB0aGlzLnNjaGVkdWxlZEhvYXgudGltZVJlbWFpbmluZyAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5zY2hlZHVsZWRIb2F4LnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmxhdW5jaFNjaGVkdWxlZEhvYXgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgbm9kZXMgKGZhY3QtY2hlY2tpbmcgcHJvZ3Jlc3MsIHNwcmVhZCB0aW1lcnMsIGltbXVuaXR5IHRpbWVycylcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKG5vZGUucHVsc2VUaW1lciA+IDApIG5vZGUucHVsc2VUaW1lciA9IE1hdGgubWF4KDAsIG5vZGUucHVsc2VUaW1lciAtIGNsYW1wZWREdCk7XG5cbiAgICAgIGlmIChub2RlLnN0YXR1cyA9PT0gJ2ZhY3RjaGVja2VkJyAmJiBub2RlLmZhY3RDaGVja0ltbXVuaXR5VGltZXIgPiAwKSB7XG4gICAgICAgIG5vZGUuZmFjdENoZWNrSW1tdW5pdHlUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChub2RlLmZhY3RDaGVja0ltbXVuaXR5VGltZXIgPD0gMCkge1xuICAgICAgICAgIG5vZGUuc3RhdHVzID0gJ3N1c2NlcHRpYmxlJztcbiAgICAgICAgICBub2RlLnRhY3RpYyA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKG5vZGUuc3RhdHVzID09PSAnaW5mZWN0ZWQnKSB7XG4gICAgICAgIC8vIEhhbmRsZSBvbmdvaW5nIHNsb3cgZmFjdC1jaGVjayB2ZXJpZmljYXRpb24gKHRha2VzIH4yLjhzKVxuICAgICAgICBpZiAobm9kZS5mYWN0Q2hlY2tQcm9ncmVzcyA+IDApIHtcbiAgICAgICAgICBub2RlLmZhY3RDaGVja1Byb2dyZXNzICs9IGNsYW1wZWREdCAvIDIuODtcbiAgICAgICAgICBpZiAobm9kZS5mYWN0Q2hlY2tQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgICBub2RlLmZhY3RDaGVja1Byb2dyZXNzID0gMDtcbiAgICAgICAgICAgIG5vZGUuc3RhdHVzID0gJ2ZhY3RjaGVja2VkJztcbiAgICAgICAgICAgIG5vZGUudGFjdGljID0gbnVsbDtcbiAgICAgICAgICAgIG5vZGUuZmFjdENoZWNrSW1tdW5pdHlUaW1lciA9IDE0O1xuICAgICAgICAgICAgbm9kZS5wdWxzZVRpbWVyID0gMC42O1xuICAgICAgICAgICAgdGhpcy5zdGF0cy5mYWN0Q2hlY2tzQ29tcGxldGVkKys7XG4gICAgICAgICAgICB0aGlzLnNjb3JlICs9IDIwO1xuICAgICAgICAgICAgdGhpcy5zcGF3blJpcHBsZShub2RlLngsIG5vZGUueSwgbm9kZS5pZCwgMHgzNGQzOTksIDY0LCAwLjgsICdmYWN0Y2hlY2snKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KG5vZGUueCwgbm9kZS55IC0gMjQsICdGYWN0LUNoZWNrZWQgXHUyNzEzJywgJyM2ZWU3YjcnKTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2ZhY3RjaGVjaycpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gSW5mZWN0ZWQgbm9kZXMgdHJhbnNtaXQgcnVtb3JzIGFsb25nIGVkZ2VzIFx1MjAxNCBjbG9zZXIgZnJpZW5kcyByZWNlaXZlIHJ1bW9ycyBtdWNoIGZhc3RlciFcbiAgICAgICAgbm9kZS5zcHJlYWRUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChub2RlLnNwcmVhZFRpbWVyIDw9IDApIHtcbiAgICAgICAgICBub2RlLnNwcmVhZFRpbWVyID0gbm9kZS5mYWN0Q2hlY2tQcm9ncmVzcyA+IDAgPyA0LjQgOiAyLjk7XG4gICAgICAgICAgdGhpcy5lbWl0UnVtb3JGcm9tTm9kZShub2RlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBlZGdlIGFjdGl2aXR5IGZhZGVcbiAgICBmb3IgKGNvbnN0IGVkZ2Ugb2YgdGhpcy5lZGdlcykge1xuICAgICAgaWYgKGVkZ2UuYWN0aXZpdHkgPiAwKSB7XG4gICAgICAgIGVkZ2UuYWN0aXZpdHkgPSBNYXRoLm1heCgwLCBlZGdlLmFjdGl2aXR5IC0gY2xhbXBlZER0ICogMS40KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNb3ZlIHJ1bW9yIHBhY2tldHMgYWxvbmcgZWRnZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYWNrZXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYWNrZXRzW2ldO1xuICAgICAgcC5wcm9ncmVzcyArPSBwLnNwZWVkICogY2xhbXBlZER0O1xuICAgICAgY29uc3QgZWRnZSA9IHRoaXMuZWRnZXNbcC5lZGdlSWRdO1xuICAgICAgaWYgKGVkZ2UpIGVkZ2UuYWN0aXZpdHkgPSBNYXRoLm1heChlZGdlLmFjdGl2aXR5LCAwLjc1KTtcblxuICAgICAgaWYgKHAucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLnBhY2tldHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB0aGlzLnJlc29sdmVQYWNrZXRBcnJpdmFsKHApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudXBkYXRlRWZmZWN0cyhjbGFtcGVkRHQpO1xuICAgIHRoaXMucmVjb21wdXRlUjAoKTtcblxuICAgIC8vIENoZWNrIHBlYWsgaW5mZWN0ZWQgJiBmYWlsL3dpbiBjb25kaXRpb25zXG4gICAgY29uc3QgaW5mZWN0ZWRSYXRpbyA9IHRoaXMuZ2V0SW5mZWN0ZWRSYXRpbygpO1xuICAgIGlmIChpbmZlY3RlZFJhdGlvID4gdGhpcy5zdGF0cy5wZWFrSW5mZWN0ZWRSYXRpbykge1xuICAgICAgdGhpcy5zdGF0cy5wZWFrSW5mZWN0ZWRSYXRpbyA9IGluZmVjdGVkUmF0aW87XG4gICAgfVxuXG4gICAgaWYgKGluZmVjdGVkUmF0aW8gPj0gdGhpcy53YXZlQ29uZmlnLm1heEluZmVjdGVkRmFpbFJhdGlvKSB7XG4gICAgICB0aGlzLmZpbmlzaFdhdmUoZmFsc2UsICdUaGUgdmlyYWwgaG9heCBvdmVyd2hlbG1lZCBvdmVyIDYwJSBvZiB0aGUgbmV0d29yayEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBFYXJseSB2aWN0b3J5IGlmIGFsbCBob2F4IGJ1cnN0cyBoYXZlIGFycml2ZWQgYW5kIHplcm8gaW5mZWN0aW9ucyBvciBwYWNrZXRzIHJlbWFpblxuICAgIGNvbnN0IGFjdGl2ZUluZmVjdGlvbnMgPSB0aGlzLmdldEluZmVjdGVkQ291bnQoKTtcbiAgICBpZiAoXG4gICAgICB0aGlzLmhvYXhlc0xhdW5jaGVkID49IHRoaXMud2F2ZUNvbmZpZy50b3RhbEhvYXhCdXJzdHMgJiZcbiAgICAgICF0aGlzLnNjaGVkdWxlZEhvYXggJiZcbiAgICAgIGFjdGl2ZUluZmVjdGlvbnMgPT09IDAgJiZcbiAgICAgIHRoaXMucGFja2V0cy5sZW5ndGggPT09IDBcbiAgICApIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgICAgdGhpcy5maW5pc2hXYXZlKHRydWUsICdFdmVyeSB2aXJhbCBob2F4IHdhcyBzdG9wcGVkIGNvbGQgXHUyMDE0IFIwIGRyb3BwZWQgdG8gMC4wIScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLndhdmVFbGFwc2VkID49IHRoaXMud2F2ZUNvbmZpZy5kdXJhdGlvblNlY29uZHMpIHtcbiAgICAgIGNvbnN0IHdvbiA9IGluZmVjdGVkUmF0aW8gPD0gdGhpcy53YXZlQ29uZmlnLm1heEluZmVjdGVkV2luUmF0aW8gJiYgdGhpcy5yMCA8IDEuMDU7XG4gICAgICBpZiAod29uKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgICAgICB0aGlzLmZpbmlzaFdhdmUoXG4gICAgICAgICAgdHJ1ZSxcbiAgICAgICAgICBgR3JlYXQgd29yayEgWW91IGtlcHQgaW5mZWN0aW9ucyBsb3cgKCR7TWF0aC5yb3VuZChpbmZlY3RlZFJhdGlvICogMTAwKX0lKSBhbmQgcHVzaGVkIFIwIHRvICR7dGhpcy5yMC50b0ZpeGVkKDEpfS5gLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5maW5pc2hXYXZlKFxuICAgICAgICAgIGZhbHNlLFxuICAgICAgICAgIGBSMCBzdGF5ZWQgYXQgJHt0aGlzLnIwLnRvRml4ZWQoMSl9IHdpdGggJHtNYXRoLnJvdW5kKGluZmVjdGVkUmF0aW8gKiAxMDApfSUgaW5mZWN0ZWQuIFRyeSBwcmVidW5raW5nIGJyaWdodCBIdWIgbm9kZXMgZWFybGllciFgLFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF1bmNoU2NoZWR1bGVkSG9heCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NoZWR1bGVkSG9heCkgcmV0dXJuO1xuICAgIGNvbnN0IGhvYXggPSB0aGlzLnNjaGVkdWxlZEhvYXg7XG4gICAgdGhpcy5ob2F4ZXNMYXVuY2hlZCsrO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsZXJ0Jyk7XG5cbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLm5vZGVzW2hvYXgudGFyZ2V0Tm9kZUlkXTtcbiAgICBpZiAodGFyZ2V0KSB7XG4gICAgICBpZiAodGFyZ2V0LnN0YXR1cyA9PT0gJ3ByZWJ1bmtlZCcgJiYgdGFyZ2V0LnRhY3RpYyA9PT0gaG9heC50YWN0aWMpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVQcmVidW5rQmxvY2sodGFyZ2V0LCBob2F4LnRhY3RpYyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmluZmVjdE5vZGUodGFyZ2V0LCBob2F4LnRhY3RpYywgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVHJpZ2dlciBSMCBleHBsYW5hdGlvbiBvbiBmaXJzdCByZWFsIG91dGJyZWFrXG4gICAgaWYgKHRoaXMuaG9heGVzTGF1bmNoZWQgPT09IDEpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdyMCcpO1xuICAgIH1cblxuICAgIC8vIFNjaGVkdWxlIG5leHQgaG9heCBidXJzdCBpZiByZW1haW5pbmdcbiAgICBpZiAodGhpcy5ob2F4ZXNMYXVuY2hlZCA8IHRoaXMud2F2ZUNvbmZpZy50b3RhbEhvYXhCdXJzdHMpIHtcbiAgICAgIHRoaXMuc2NoZWR1bGVOZXh0SG9heCh0aGlzLndhdmVDb25maWcuaG9heEludGVydmFsKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY2hlZHVsZWRIb2F4ID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFJ1bW9yRnJvbU5vZGUoc291cmNlOiBOZXR3b3JrTm9kZSk6IHZvaWQge1xuICAgIGNvbnN0IHRhY3RpYyA9IHNvdXJjZS50YWN0aWMgPz8gJ2Vtb3Rpb24nO1xuICAgIGNvbnN0IG5laWdoYm9ycyA9IHRoaXMuZ2V0TmVpZ2hib3JzKHNvdXJjZS5pZCkuZmlsdGVyKFxuICAgICAgKG5iKSA9PiBuYi5ub2RlLnN0YXR1cyAhPT0gJ2luZmVjdGVkJyxcbiAgICApO1xuICAgIGlmIChuZWlnaGJvcnMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICAvLyBTb3J0IHNvIGNsb3Nlc3QgZnJpZW5kcyBhcmUgcHJpb3JpdGl6ZWQgZmlyc3QhXG4gICAgbmVpZ2hib3JzLnNvcnQoKGEsIGIpID0+IChhLmVkZ2UuY2xvc2VuZXNzID09PSAnY2xvc2UnID8gLTEgOiAxKSAtIChiLmVkZ2UuY2xvc2VuZXNzID09PSAnY2xvc2UnID8gLTEgOiAxKSk7XG4gICAgY29uc3QgbWF4U2VuZHMgPSBzb3VyY2UuaXNIdWIgPyAyIDogMTtcbiAgICBsZXQgc2VudCA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IG5iIG9mIG5laWdoYm9ycykge1xuICAgICAgaWYgKHNlbnQgPj0gbWF4U2VuZHMpIGJyZWFrO1xuICAgICAgLy8gQXZvaWQgZHVwbGljYXRlIHBhY2tldHMgYWxyZWFkeSBpbiBmbGlnaHQgb24gdGhlIHNhbWUgZWRnZVxuICAgICAgY29uc3QgYWxyZWFkeUluRmxpZ2h0ID0gdGhpcy5wYWNrZXRzLnNvbWUoXG4gICAgICAgIChwKSA9PiBwLmZyb21JZCA9PT0gc291cmNlLmlkICYmIHAudG9JZCA9PT0gbmIubm9kZS5pZCxcbiAgICAgICk7XG4gICAgICBpZiAoYWxyZWFkeUluRmxpZ2h0KSBjb250aW51ZTtcblxuICAgICAgLy8gQ2xvc2UgZnJpZW5kcyB0cmFuc21pdCAyLjJ4IGZhc3RlciB0aGFuIGNhc3VhbCBjb25uZWN0aW9uc1xuICAgICAgY29uc3Qgc3BlZWQgPSBuYi5lZGdlLmNsb3NlbmVzcyA9PT0gJ2Nsb3NlJyA/IDAuNjIgOiAwLjI4O1xuICAgICAgdGhpcy5wYWNrZXRzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0UGFja2V0SWQrKyxcbiAgICAgICAgZnJvbUlkOiBzb3VyY2UuaWQsXG4gICAgICAgIHRvSWQ6IG5iLm5vZGUuaWQsXG4gICAgICAgIGVkZ2VJZDogbmIuZWRnZS5pZCxcbiAgICAgICAgdGFjdGljLFxuICAgICAgICBwcm9ncmVzczogMCxcbiAgICAgICAgc3BlZWQsXG4gICAgICB9KTtcbiAgICAgIHNlbnQrKztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVQYWNrZXRBcnJpdmFsKHBhY2tldDogUnVtb3JQYWNrZXQpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLm5vZGVzW3BhY2tldC50b0lkXTtcbiAgICBpZiAoIXRhcmdldCB8fCB0YXJnZXQuc3RhdHVzID09PSAnaW5mZWN0ZWQnKSByZXR1cm47XG5cbiAgICAvLyAxLiBNYXRjaGluZyBQcmVidW5rIFNoaWVsZCAtPiBDYWxtaW5nIEJsdWUgUmlwcGxlIEJsb2NrIVxuICAgIGlmICh0YXJnZXQuc3RhdHVzID09PSAncHJlYnVua2VkJyAmJiB0YXJnZXQudGFjdGljID09PSBwYWNrZXQudGFjdGljKSB7XG4gICAgICB0aGlzLmhhbmRsZVByZWJ1bmtCbG9jayh0YXJnZXQsIHBhY2tldC50YWN0aWMpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIE1pc21hdGNoZWQgUHJlYnVuayBTaGllbGQgLT4gUGFydGlhbCByZXNpc3RhbmNlICg1MCUgY2hhbmNlIHRvIHJlc2lzdClcbiAgICBpZiAodGFyZ2V0LnN0YXR1cyA9PT0gJ3ByZWJ1bmtlZCcgJiYgdGFyZ2V0LnRhY3RpYyAhPT0gcGFja2V0LnRhY3RpYykge1xuICAgICAgaWYgKHRoaXMucm5nKCkgPCAwLjQ1KSB7XG4gICAgICAgIHRoaXMuc3Bhd25SaXBwbGUodGFyZ2V0LngsIHRhcmdldC55LCB0YXJnZXQuaWQsIDB4MzhiZGY4LCA1NCwgMC43LCAnYmxvY2snKTtcbiAgICAgICAgdGhpcy5zcGF3bkNhbGxvdXQodGFyZ2V0LngsIHRhcmdldC55IC0gMjQsICdSZXNpc3RlZCAod3Jvbmcgc2hpZWxkKScsICcjOTNjNWZkJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHRhcmdldC54LCB0YXJnZXQueSAtIDI0LCBgTmVlZCAke1RBQ1RJQ1NbcGFja2V0LnRhY3RpY10uc2hpZWxkTmFtZX0hYCwgJyNmYmJmMjQnKTtcbiAgICAgIHRoaXMuaW5mZWN0Tm9kZSh0YXJnZXQsIHBhY2tldC50YWN0aWMsIGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAzLiBSZWNlbnRseSBGYWN0LUNoZWNrZWQgLT4gdGVtcG9yYXJ5IGltbXVuaXR5IGJsb2NrcyBpdCBzb2Z0bHlcbiAgICBpZiAodGFyZ2V0LnN0YXR1cyA9PT0gJ2ZhY3RjaGVja2VkJykge1xuICAgICAgdGhpcy5zcGF3blJpcHBsZSh0YXJnZXQueCwgdGFyZ2V0LnksIHRhcmdldC5pZCwgMHgzNGQzOTksIDQ4LCAwLjY1LCAnZmFjdGNoZWNrJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gNC4gU3VzY2VwdGlibGUgLT4gZ2V0cyBpbmZlY3RlZCFcbiAgICB0aGlzLmluZmVjdE5vZGUodGFyZ2V0LCBwYWNrZXQudGFjdGljLCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVByZWJ1bmtCbG9jayhub2RlOiBOZXR3b3JrTm9kZSwgdGFjdGljOiBUYWN0aWNUeXBlKTogdm9pZCB7XG4gICAgbm9kZS5ibG9ja3NDb3VudCsrO1xuICAgIG5vZGUucHVsc2VUaW1lciA9IDAuNjU7XG4gICAgdGhpcy5zdGF0cy5wcmVidW5rQmxvY2tzKys7XG4gICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbih0aGlzLm1heEVuZXJneSwgdGhpcy5lbmVyZ3kgKyA2KTtcbiAgICB0aGlzLnNjb3JlICs9IDMwO1xuXG4gICAgLy8gR2VudGxlIGNhbG1pbmcgYmx1ZSByaXBwbGUgZWZmZWN0IVxuICAgIHRoaXMuc3Bhd25SaXBwbGUobm9kZS54LCBub2RlLnksIG5vZGUuaWQsIDB4MzhiZGY4LCA5NiwgMS4wNSwgJ2Jsb2NrJyk7XG4gICAgdGhpcy5zcGF3bkNhbGxvdXQobm9kZS54LCBub2RlLnkgLSAyNiwgJ1ByZWJ1bmsgQmxvY2tlZCEgKzYgXHUyNkExJywgJyM3ZGQzZmMnKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdyaXBwbGUnKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA+IDAgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPCAzKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICB0aGlzLmVtaXQoJ3R1dG9yaWFsQ2hhbmdlZCcsIHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB9XG5cbiAgICAvLyBXYXZlIDMrIFNvdXJjZSBWZXJpZmljYXRpb246IGJsb2NraW5nIGEgaG9heCBzaGFyZXMgYSBtaW5pLXNoaWVsZCB3aXRoIDEgdW5wcm90ZWN0ZWQgY2xvc2UgZnJpZW5kIVxuICAgIGlmICh0aGlzLndhdmVDb25maWcuaGFzU291cmNlVmVyaWZpY2F0aW9uKSB7XG4gICAgICBjb25zdCBmcmllbmQgPSB0aGlzLmdldE5laWdoYm9ycyhub2RlLmlkKS5maW5kKFxuICAgICAgICAobmIpID0+IG5iLm5vZGUuc3RhdHVzID09PSAnc3VzY2VwdGlibGUnLFxuICAgICAgKTtcbiAgICAgIGlmIChmcmllbmQpIHtcbiAgICAgICAgZnJpZW5kLm5vZGUuc3RhdHVzID0gJ3ByZWJ1bmtlZCc7XG4gICAgICAgIGZyaWVuZC5ub2RlLnRhY3RpYyA9IHRhY3RpYztcbiAgICAgICAgZnJpZW5kLm5vZGUucHVsc2VUaW1lciA9IDAuNTU7XG4gICAgICAgIHRoaXMuc3Bhd25SaXBwbGUoZnJpZW5kLm5vZGUueCwgZnJpZW5kLm5vZGUueSwgZnJpZW5kLm5vZGUuaWQsIDB4N2RkM2ZjLCA1OCwgMC43NSwgJ2RlcGxveScpO1xuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dChmcmllbmQubm9kZS54LCBmcmllbmQubm9kZS55IC0gMjQsICdGcmllbmQgVGlwIFNoaWVsZCEnLCAnI2JhZTZmZCcpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5mZWN0Tm9kZShub2RlOiBOZXR3b3JrTm9kZSwgdGFjdGljOiBUYWN0aWNUeXBlLCBpc1BhdGllbnRaZXJvOiBib29sZWFuKTogdm9pZCB7XG4gICAgbm9kZS5zdGF0dXMgPSAnaW5mZWN0ZWQnO1xuICAgIG5vZGUudGFjdGljID0gdGFjdGljO1xuICAgIG5vZGUuZmFjdENoZWNrUHJvZ3Jlc3MgPSAwO1xuICAgIG5vZGUuc3ByZWFkVGltZXIgPSBpc1BhdGllbnRaZXJvID8gMS41IDogMi4zO1xuICAgIG5vZGUucHVsc2VUaW1lciA9IDAuNTtcbiAgICB0aGlzLnN0YXRzLnRvdGFsSW5mZWN0aW9ucysrO1xuXG4gICAgdGhpcy5zcGF3blJpcHBsZShub2RlLngsIG5vZGUueSwgbm9kZS5pZCwgVEFDVElDU1t0YWN0aWNdLmNvbG9yTnVtLCA1OCwgMC42NSwgJ2luZmVjdCcpO1xuICAgIHRoaXMuc3Bhd25DYWxsb3V0KFxuICAgICAgbm9kZS54LFxuICAgICAgbm9kZS55IC0gMjQsXG4gICAgICBpc1BhdGllbnRaZXJvID8gYEhvYXggTGFuZGVkOiAke1RBQ1RJQ1NbdGFjdGljXS5zaG9ydE5hbWV9IWAgOiAnUmVzaGFyZWQhJyxcbiAgICAgIFRBQ1RJQ1NbdGFjdGljXS5jb2xvckhleCxcbiAgICApO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2luZmVjdCcpO1xuXG4gICAgLy8gVGVhY2ggRmFjdC1DaGVja2luZyBhcyBzb29uIGFzIHRoZSBmaXJzdCBub2RlIGlzIGluZmVjdGVkIGluIFdhdmUgMVxuICAgIGlmICh0aGlzLnN0YXRzLnRvdGFsSW5mZWN0aW9ucyA9PT0gMSAmJiB0aGlzLndhdmVDb25maWcud2F2ZU51bWJlciA9PT0gMSkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2ZhY3RjaGVjaycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlUjAoKTogdm9pZCB7XG4gICAgY29uc3QgaW5mZWN0ZWQgPSB0aGlzLm5vZGVzLmZpbHRlcigobikgPT4gbi5zdGF0dXMgPT09ICdpbmZlY3RlZCcpO1xuICAgIGlmIChpbmZlY3RlZC5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFNob3cgcG90ZW50aWFsIFIwIGJhc2VkIG9uIHVuc2hpZWxkZWQgbmV0d29yayB2dWxuZXJhYmlsaXR5IGJlZm9yZS9iZXR3ZWVuIG91dGJyZWFrc1xuICAgICAgY29uc3Qgc3VzY2VwdGlibGVSYXRpbyA9XG4gICAgICAgIHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiBuLnN0YXR1cyA9PT0gJ3N1c2NlcHRpYmxlJykubGVuZ3RoIC8gTWF0aC5tYXgoMSwgdGhpcy5ub2Rlcy5sZW5ndGgpO1xuICAgICAgdGhpcy5yMCA9IHRoaXMuaG9heGVzTGF1bmNoZWQgPT09IDAgPyBOdW1iZXIoKHN1c2NlcHRpYmxlUmF0aW8gKiAyLjQpLnRvRml4ZWQoMikpIDogMDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBsZXQgdG90YWxFeHBlY3RlZFNlY29uZGFyeSA9IDA7XG4gICAgZm9yIChjb25zdCBpbmYgb2YgaW5mZWN0ZWQpIHtcbiAgICAgIGNvbnN0IG5laWdoYm9ycyA9IHRoaXMuZ2V0TmVpZ2hib3JzKGluZi5pZCk7XG4gICAgICBsZXQgbm9kZVIgPSAwO1xuICAgICAgZm9yIChjb25zdCBuYiBvZiBuZWlnaGJvcnMpIHtcbiAgICAgICAgaWYgKG5iLm5vZGUuc3RhdHVzID09PSAnc3VzY2VwdGlibGUnKSB7XG4gICAgICAgICAgbm9kZVIgKz0gbmIuZWRnZS5jbG9zZW5lc3MgPT09ICdjbG9zZScgPyAxLjE1IDogMC41NTtcbiAgICAgICAgfSBlbHNlIGlmIChuYi5ub2RlLnN0YXR1cyA9PT0gJ3ByZWJ1bmtlZCcgJiYgbmIubm9kZS50YWN0aWMgIT09IGluZi50YWN0aWMpIHtcbiAgICAgICAgICBub2RlUiArPSAwLjI1O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICAvLyBJZiBhY3RpdmVseSBiZWluZyBmYWN0LWNoZWNrZWQsIGl0cyBlZmZlY3RpdmUgc3ByZWFkIGRyb3BzXG4gICAgICBpZiAoaW5mLmZhY3RDaGVja1Byb2dyZXNzID4gMCkgbm9kZVIgKj0gMC41NTtcbiAgICAgIHRvdGFsRXhwZWN0ZWRTZWNvbmRhcnkgKz0gbm9kZVI7XG4gICAgfVxuXG4gICAgdGhpcy5yMCA9IE51bWJlcigodG90YWxFeHBlY3RlZFNlY29uZGFyeSAvIGluZmVjdGVkLmxlbmd0aCkudG9GaXhlZCgyKSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFdhdmUod29uOiBib29sZWFuLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHMuZmluYWxSMCA9IHRoaXMucjA7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLmVtaXQoJ3R1dG9yaWFsQ2hhbmdlZCcsIDApO1xuXG4gICAgaWYgKHdvbikge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnc3VtbWFyeSc7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICd3aW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gdGhpcy5saXZlcyA+IDAgPyAnc3VtbWFyeScgOiAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnbG9zcycpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3dhdmVFbmQnLCB3b24sIHJlYXNvbik7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5yaXBwbGVzW2ldLmFnZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLnJpcHBsZXNbaV0uYWdlID49IHRoaXMucmlwcGxlc1tpXS5kdXJhdGlvbikge1xuICAgICAgICB0aGlzLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5jYWxsb3V0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5jYWxsb3V0c1tpXS5hZ2UgKz0gZHQ7XG4gICAgICB0aGlzLmNhbGxvdXRzW2ldLnkgLT0gZHQgKiAyMjtcbiAgICAgIGlmICh0aGlzLmNhbGxvdXRzW2ldLmFnZSA+PSB0aGlzLmNhbGxvdXRzW2ldLmR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SaXBwbGUoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBub2RlSWQ6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIG1heFJhZGl1czogbnVtYmVyLFxuICAgIGR1cmF0aW9uOiBudW1iZXIsXG4gICAga2luZDogUmlwcGxlRWZmZWN0WydraW5kJ10sXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJpcHBsZXMubGVuZ3RoID4gMjgpIHRoaXMucmlwcGxlcy5zaGlmdCgpO1xuICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRSaXBwbGVJZCsrLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICBub2RlSWQsXG4gICAgICBjb2xvcixcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uLFxuICAgICAgbWF4UmFkaXVzLFxuICAgICAga2luZCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DYWxsb3V0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jYWxsb3V0cy5sZW5ndGggPiAxMCkgdGhpcy5jYWxsb3V0cy5zaGlmdCgpO1xuICAgIHRoaXMuY2FsbG91dHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0Q2FsbG91dElkKyssXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uOiAxLjQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldEluZmVjdGVkQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5ub2Rlcy5maWx0ZXIoKG4pID0+IG4uc3RhdHVzID09PSAnaW5mZWN0ZWQnKS5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgZ2V0SW5mZWN0ZWRSYXRpbygpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmdldEluZmVjdGVkQ291bnQoKSAvIE1hdGgubWF4KDEsIHRoaXMubm9kZXMubGVuZ3RoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQcmVidW5rZWRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLm5vZGVzLmZpbHRlcigobikgPT4gbi5zdGF0dXMgPT09ICdwcmVidW5rZWQnKS5sZW5ndGg7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUUywgVEFDVElDUywgVE9PTF9DT1NUUywgV0FWRVMgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBpc011dGVkLCBwbGF5U2Z4LCB0b2dnbGVNdXRlLCB1bmxvY2tBbmRTdGFydEJnbSB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IE5ldHdvcmtTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltL25ldHdvcmsnO1xuaW1wb3J0IHsgVG9vbFR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBUb29sTWV0YSB7XG4gIHRvb2w6IFRvb2xUeXBlO1xuICBsYWJlbDogc3RyaW5nO1xuICBjb3N0OiBudW1iZXI7XG4gIGRvdENvbG9yOiBzdHJpbmc7XG4gIGtleUhpbnQ6IHN0cmluZztcbiAgaXNGYWN0Q2hlY2s/OiBib29sZWFuO1xufVxuXG5jb25zdCBUT09MX0NBVEFMT0c6IFRvb2xNZXRhW10gPSBbXG4gIHtcbiAgICB0b29sOiAncHJlYnVua19lbW90aW9uJyxcbiAgICBsYWJlbDogJ0Vtb3Rpb24gQ2hlY2snLFxuICAgIGNvc3Q6IFRPT0xfQ09TVFMucHJlYnVuayxcbiAgICBkb3RDb2xvcjogVEFDVElDUy5lbW90aW9uLmNvbG9ySGV4LFxuICAgIGtleUhpbnQ6ICcxJyxcbiAgfSxcbiAge1xuICAgIHRvb2w6ICdwcmVidW5rX2RpbGVtbWEnLFxuICAgIGxhYmVsOiAnU3BvdCBEaWxlbW1hJyxcbiAgICBjb3N0OiBUT09MX0NPU1RTLnByZWJ1bmssXG4gICAgZG90Q29sb3I6IFRBQ1RJQ1MuZGlsZW1tYS5jb2xvckhleCxcbiAgICBrZXlIaW50OiAnMicsXG4gIH0sXG4gIHtcbiAgICB0b29sOiAncHJlYnVua19leHBlcnQnLFxuICAgIGxhYmVsOiAnVmVyaWZ5IEV4cGVydCcsXG4gICAgY29zdDogVE9PTF9DT1NUUy5wcmVidW5rLFxuICAgIGRvdENvbG9yOiBUQUNUSUNTLmV4cGVydC5jb2xvckhleCxcbiAgICBrZXlIaW50OiAnMycsXG4gIH0sXG4gIHtcbiAgICB0b29sOiAnZmFjdGNoZWNrJyxcbiAgICBsYWJlbDogJ0ZhY3QtQ2hlY2snLFxuICAgIGNvc3Q6IFRPT0xfQ09TVFMuZmFjdGNoZWNrLFxuICAgIGRvdENvbG9yOiAnIzM0ZDM5OScsXG4gICAga2V5SGludDogJzQnLFxuICAgIGlzRmFjdENoZWNrOiB0cnVlLFxuICB9LFxuICB7XG4gICAgdG9vbDogJ2Jyb2FkY2FzdCcsXG4gICAgbGFiZWw6ICdCcm9hZGNhc3QnLFxuICAgIGNvc3Q6IFRPT0xfQ09TVFMuYnJvYWRjYXN0LFxuICAgIGRvdENvbG9yOiAnIzM4YmRmOCcsXG4gICAga2V5SGludDogJzUnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlVSSB7XG4gIHByaXZhdGUgc2ltOiBOZXR3b3JrU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBjb25jZXB0UXVldWU6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFdhdmVXb24gPSBmYWxzZTtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIHRvb2xEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtZG9jaycpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXN0ZXAtdGFnJykhO1xuICBwcml2YXRlIHR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXh0JykhO1xuICBwcml2YXRlIGJ0blR1dG9yaWFsTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtbmV4dCcpITtcblxuICBwcml2YXRlIGh1ZFdhdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdhdmUnKSE7XG4gIHByaXZhdGUgaHVkV2F2ZVRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13YXZlLXRpbWVyJykhO1xuICBwcml2YXRlIHBpbGxSMCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWxsLXIwJykhO1xuICBwcml2YXRlIGh1ZFIwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yMCcpITtcbiAgcHJpdmF0ZSBodWRSMERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXIwLWRlc2MnKSE7XG4gIHByaXZhdGUgaHVkSG9heFRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ob2F4LXRpbWVyJykhO1xuICBwcml2YXRlIGh1ZEhvYXhUeXBlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ob2F4LXR5cGUnKSE7XG4gIHByaXZhdGUgaHVkSW5mZWN0ZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWluZmVjdGVkJykhO1xuICBwcml2YXRlIGh1ZEluZmVjdGVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1pbmZlY3RlZC1iYXInKSE7XG4gIHByaXZhdGUgaHVkRW5lcmd5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lbmVyZ3knKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSE7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9sLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0S2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQta2lja2VyJykhO1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhO1xuICBwcml2YXRlIGNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGlwJykhO1xuICBwcml2YXRlIGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpITtcblxuICBwcml2YXRlIHN1bW1hcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIHN1bW1hcnlLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1raWNrZXInKSE7XG4gIHByaXZhdGUgc3VtbWFyeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGl0bGUnKSE7XG4gIHByaXZhdGUgc3VtbWFyeUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1ib2R5JykhO1xuICBwcml2YXRlIHN1bVByZWJ1bmtzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1wcmVidW5rcycpITtcbiAgcHJpdmF0ZSBzdW1CbG9ja3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWJsb2NrcycpITtcbiAgcHJpdmF0ZSBzdW1QcmVidW5rQ29zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tcHJlYnVuay1jb3N0JykhO1xuICBwcml2YXRlIHN1bUZhY3RjaGVja3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWZhY3RjaGVja3MnKSE7XG4gIHByaXZhdGUgc3VtUjAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXIwJykhO1xuICBwcml2YXRlIHN1bUZhY3RDb3N0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1mYWN0LWNvc3QnKSE7XG4gIHByaXZhdGUgc3VtbWFyeVRha2Vhd2F5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGFrZWF3YXknKSE7XG4gIHByaXZhdGUgYnRuU3VtbWFyeVJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LXJldHJ5JykhO1xuICBwcml2YXRlIGJ0blN1bW1hcnlOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LW5leHQnKSE7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykhO1xuXG4gIHByaXZhdGUgdG9vbEJ1dHRvbnMgPSBuZXcgTWFwPFRvb2xUeXBlLCBIVE1MQnV0dG9uRWxlbWVudD4oKTtcblxuICBjb25zdHJ1Y3RvcihzaW06IE5ldHdvcmtTaW11bGF0aW9uKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVQb2ludGVyQ29weSgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGNvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLnRpdGxlQ29udHJvbEhpbnQudGV4dENvbnRlbnQgPSBjb2Fyc2VcbiAgICAgID8gJ1RhcCBhbnkgZ2xvd2luZyBub2RlIHRvIGRlcGxveSBjYWxtaW5nIGJsdWUgc2hpZWxkcyBvciBmYWN0LWNoZWNrcydcbiAgICAgIDogJ0NsaWNrIG5vZGVzIHRvIGRlcGxveSBzaGllbGRzIFx1MjAyMiBQcmVzcyAxXHUyMDEzNSB0byBzd2l0Y2ggdG9vbHMnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5saXZlcyA9IDM7XG4gICAgICB0aGlzLnNpbS5zY29yZSA9IDA7XG4gICAgICB0aGlzLnNpbS5zdGFydFdhdmUoMSk7XG4gICAgICB0aGlzLnJlYnVpbGRUb29sRG9jaygpO1xuICAgICAgdGhpcy5zeW5jKCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEFjdGlvbik7XG5cbiAgICAvLyBBbGxvdyBFbnRlci9TcGFjZSBvbiB0aXRsZSBzY3JlZW4gdG8gc3RhcnQgY2xlYW5seVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc3RhcnRBY3Rpb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm1vZGFsT3Blbikge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgaWYgKGlkeCA+PSAwICYmIGlkeCA8IFRPT0xfQ0FUQUxPRy5sZW5ndGgpIHtcbiAgICAgICAgICBjb25zdCB0b29sID0gVE9PTF9DQVRBTE9HW2lkeF0udG9vbDtcbiAgICAgICAgICBpZiAodGhpcy5zaW0ud2F2ZUNvbmZpZy51bmxvY2tlZFRvb2xzLmluY2x1ZGVzKHRvb2wpKSB7XG4gICAgICAgICAgICB0aGlzLnNpbS5zZXRUb29sKHRvb2wpO1xuICAgICAgICAgICAgdGhpcy5zeW5jVG9vbERvY2tTdGF0ZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZUN1cnJlbnRDb25jZXB0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dG9yaWFsTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy51cGRhdGVUdXRvcmlhbEJhbm5lcigwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3VtbWFyeVJldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3VtbWFyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbE9wZW4gPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLnNpbS5saXZlcyA8PSAwKSB0aGlzLnNpbS5saXZlcyA9IDM7XG4gICAgICB0aGlzLnNpbS5zdGFydFdhdmUodGhpcy5zaW0ud2F2ZUNvbmZpZy53YXZlTnVtYmVyKTtcbiAgICAgIHRoaXMucmVidWlsZFRvb2xEb2NrKCk7XG4gICAgICB0aGlzLnN5bmMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3VtbWFyeU5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgICAgY29uc3QgbmV4dFdhdmUgPVxuICAgICAgICB0aGlzLmxhc3RXYXZlV29uICYmIHRoaXMuc2ltLndhdmVDb25maWcud2F2ZU51bWJlciA8IFdBVkVTLmxlbmd0aFxuICAgICAgICAgID8gdGhpcy5zaW0ud2F2ZUNvbmZpZy53YXZlTnVtYmVyICsgMVxuICAgICAgICAgIDogMTtcbiAgICAgIGlmIChuZXh0V2F2ZSA9PT0gMSkge1xuICAgICAgICB0aGlzLnNpbS5saXZlcyA9IDM7XG4gICAgICAgIHRoaXMuc2ltLnNjb3JlID0gMDtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2ltLnN0YXJ0V2F2ZShuZXh0V2F2ZSk7XG4gICAgICB0aGlzLnJlYnVpbGRUb29sRG9jaygpO1xuICAgICAgdGhpcy5zeW5jKCk7XG4gICAgfSk7XG5cbiAgICAvLyBMaXN0ZW4gdG8gc2ltdWxhdGlvbiBldmVudHNcbiAgICB0aGlzLnNpbS5vbignY29uY2VwdCcsIChpZCkgPT4ge1xuICAgICAgdGhpcy5lbnF1ZXVlQ29uY2VwdChpZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbigndHV0b3JpYWxDaGFuZ2VkJywgKHN0ZXApID0+IHtcbiAgICAgIHRoaXMudXBkYXRlVHV0b3JpYWxCYW5uZXIoc3RlcCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignd2F2ZUVuZCcsICh3b24sIHJlYXNvbikgPT4ge1xuICAgICAgdGhpcy5zaG93V2F2ZVN1bW1hcnkod29uLCByZWFzb24pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gaXNNdXRlZCgpID8gJ011dGVkJyA6ICdBdWRpbyc7XG4gIH1cblxuICBwdWJsaWMgcmVidWlsZFRvb2xEb2NrKCk6IHZvaWQge1xuICAgIHRoaXMudG9vbERvY2suaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy50b29sQnV0dG9ucy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBpdGVtIG9mIFRPT0xfQ0FUQUxPRykge1xuICAgICAgaWYgKCF0aGlzLnNpbS53YXZlQ29uZmlnLnVubG9ja2VkVG9vbHMuaW5jbHVkZXMoaXRlbS50b29sKSkgY29udGludWU7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHRvb2wtYnRuJHtpdGVtLmlzRmFjdENoZWNrID8gJyBmYWN0Y2hlY2stYnRuJyA6ICcnfWA7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cInRvb2wta2V5XCI+JHtpdGVtLmtleUhpbnR9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInRvb2wtdG9wXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLWRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke2l0ZW0uZG90Q29sb3J9OyBib3gtc2hhZG93OiAwIDAgOHB4ICR7aXRlbS5kb3RDb2xvcn07XCI+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuPiR7aXRlbS5sYWJlbH08L3NwYW4+XG4gICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLW1ldGFcIj4ke2l0ZW0uY29zdH0gXHUyNkExICR7aXRlbS5pc0ZhY3RDaGVjayA/ICdcdTIwMjIgU2xvdyBDdXJlJyA6IGl0ZW0udG9vbCA9PT0gJ2Jyb2FkY2FzdCcgPyAnXHUyMDIyIEdyb3VwIFNoaWVsZCcgOiAnXHUyMDIyIEluc3RhbnQgU2hpZWxkJ308L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNpbS5zZXRUb29sKGl0ZW0udG9vbCk7XG4gICAgICAgIHRoaXMuc3luY1Rvb2xEb2NrU3RhdGUoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy50b29sRG9jay5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy50b29sQnV0dG9ucy5zZXQoaXRlbS50b29sLCBidG4pO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1Rvb2xEb2NrU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1Rvb2xEb2NrU3RhdGUoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBbdG9vbCwgYnRuXSBvZiB0aGlzLnRvb2xCdXR0b25zLmVudHJpZXMoKSkge1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2ltLnNlbGVjdGVkVG9vbCA9PT0gdG9vbDtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpc1NlbGVjdGVkKTtcbiAgICAgIGNvbnN0IGNvc3QgPSB0aGlzLnNpbS5nZXRUb29sQ29zdCh0b29sKTtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IHRoaXMuc2ltLmVuZXJneSA8IGNvc3Q7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnF1ZXVlQ29uY2VwdChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghQ09OQ0VQVFNbY29uY2VwdElkXSkgcmV0dXJuO1xuICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goY29uY2VwdElkKTtcbiAgICBpZiAoIXRoaXMubW9kYWxPcGVuICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNob3dOZXh0Q29uY2VwdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd05leHRDb25jZXB0KCk6IHZvaWQge1xuICAgIGNvbnN0IGlkID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKTtcbiAgICBpZiAoIWlkKSB7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbaWRdO1xuICAgIGlmICghZW50cnkpIHJldHVybjtcblxuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLnNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuY29uY2VwdEtpY2tlci50ZXh0Q29udGVudCA9IGVudHJ5LmtpY2tlcjtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGVudHJ5LnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkuaW5uZXJIVE1MID0gZW50cnkuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRUaXAuaW5uZXJIVE1MID0gZW50cnkucmVhbExpZmVUaXA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlQ3VycmVudENvbmNlcHQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29uY2VwdFF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc2hvd05leHRDb25jZXB0KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbE9wZW4gPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc0FsbE1vZGFscygpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdXRvcmlhbEJhbm5lcihzdGVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoc3RlcCA8PSAwIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYnRuVHV0b3JpYWxOZXh0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwVGFnLnRleHRDb250ZW50ID0gJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MjAyMiBTdGVwIDEgb2YgMyc7XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dC5pbm5lckhUTUwgPVxuICAgICAgICAnVGFwIHRoZSBwdWxzaW5nIDxzdHJvbmc+SHViIG5vZGU8L3N0cm9uZz4gKGJyaWdodCBvdXRlciByaW5nKSB0byBwbGFjZSBhIGNhbG1pbmcgYmx1ZSA8c3Ryb25nPkVtb3Rpb24gQ2hlY2sgU2hpZWxkPC9zdHJvbmc+IGJlZm9yZSB0aGUgaG9heCBhcnJpdmVzISc7XG4gICAgfSBlbHNlIGlmIChzdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcFRhZy50ZXh0Q29udGVudCA9ICdJbnRlcmFjdGl2ZSBUdXRvcmlhbCBcdTIwMjIgU3RlcCAyIG9mIDMnO1xuICAgICAgdGhpcy50dXRvcmlhbFRleHQuaW5uZXJIVE1MID1cbiAgICAgICAgJ0F3ZXNvbWUhIEJyaWdodCBjeWFuIGxpbmVzIGFyZSA8c3Ryb25nPkNsb3NlIEZyaWVuZHM8L3N0cm9uZz4gKHJ1bW9ycyBzcHJlYWQgMlx1MDBENyBmYXN0ZXIhKS4gU2hpZWxkIDxzdHJvbmc+MiBtb3JlIG5vZGVzPC9zdHJvbmc+IGJlZm9yZSB0aGUgY291bnRkb3duIGhpdHMgemVyby4nO1xuICAgIH0gZWxzZSBpZiAoc3RlcCA9PT0gMykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBUYWcudGV4dENvbnRlbnQgPSAnSW50ZXJhY3RpdmUgVHV0b3JpYWwgXHUyMDIyIFN0ZXAgMyBvZiAzJztcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9XG4gICAgICAgICdXYXRjaCB0aGUgPHN0cm9uZz5ibHVlIHJpcHBsZXM8L3N0cm9uZz4gYmxvY2sgdGhlIGhvYXghIElmIGFueSBub2RlIHR1cm5zIGNvcmFsLXJlZCwgc3dpdGNoIHRvIDxzdHJvbmc+RmFjdC1DaGVjazwvc3Ryb25nPiB0byBjdXJlIGl0XHUyMDE0YW5kIGRyaXZlIDxzdHJvbmc+UjAgYmVsb3cgMS4wPC9zdHJvbmc+ISc7XG4gICAgICB0aGlzLmJ0blR1dG9yaWFsTmV4dC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuVHV0b3JpYWxOZXh0LnRleHRDb250ZW50ID0gJ0dvdCBJdCc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93V2F2ZVN1bW1hcnkod29uOiBib29sZWFuLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMubGFzdFdhdmVXb24gPSB3b247XG4gICAgdGhpcy5tb2RhbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMuY29uY2VwdFF1ZXVlID0gW107XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IGNmZyA9IHRoaXMuc2ltLndhdmVDb25maWc7XG4gICAgY29uc3QgaXNGaW5hbFdpbiA9IHdvbiAmJiBjZmcud2F2ZU51bWJlciA+PSBXQVZFUy5sZW5ndGg7XG5cbiAgICB0aGlzLnN1bW1hcnlLaWNrZXIudGV4dENvbnRlbnQgPSB3b25cbiAgICAgID8gaXNGaW5hbFdpblxuICAgICAgICA/ICdDYW1wYWlnbiBWaWN0b3J5ISdcbiAgICAgICAgOiBgV2F2ZSAke2NmZy53YXZlTnVtYmVyfSBDb21wbGV0ZWBcbiAgICAgIDogJ0hvYXggV2VudCBWaXJhbCc7XG4gICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSB3b25cbiAgICAgID8gaXNGaW5hbFdpblxuICAgICAgICA/ICdOZXR3b3JrIEltbXVuaXR5IEFjaGlldmVkISdcbiAgICAgICAgOiBgJHtjZmcudGl0bGV9IENvbnRhaW5lZCFgXG4gICAgICA6ICdUcnkgUHJlYnVua2luZyBFYXJsaWVyISc7XG4gICAgdGhpcy5zdW1tYXJ5Qm9keS50ZXh0Q29udGVudCA9IHJlYXNvbjtcblxuICAgIGNvbnN0IHN0ID0gdGhpcy5zaW0uc3RhdHM7XG4gICAgdGhpcy5zdW1QcmVidW5rcy50ZXh0Q29udGVudCA9IFN0cmluZyhzdC5wcmVidW5rc0RlcGxveWVkKTtcbiAgICB0aGlzLnN1bUJsb2Nrcy50ZXh0Q29udGVudCA9IFN0cmluZyhzdC5wcmVidW5rQmxvY2tzKTtcbiAgICB0aGlzLnN1bVByZWJ1bmtDb3N0LnRleHRDb250ZW50ID0gYCR7c3QucHJlYnVua0VuZXJneVNwZW50fSBcdTI2QTFgO1xuICAgIHRoaXMuc3VtRmFjdGNoZWNrcy50ZXh0Q29udGVudCA9IFN0cmluZyhzdC5mYWN0Q2hlY2tzQ29tcGxldGVkKTtcbiAgICB0aGlzLnN1bVIwLnRleHRDb250ZW50ID0gc3QuZmluYWxSMC50b0ZpeGVkKDIpO1xuICAgIHRoaXMuc3VtRmFjdENvc3QudGV4dENvbnRlbnQgPSBgJHtzdC5mYWN0Q2hlY2tFbmVyZ3lTcGVudH0gXHUyNkExYDtcblxuICAgIGlmIChzdC5wcmVidW5rQmxvY2tzID49IHN0LmZhY3RDaGVja3NDb21wbGV0ZWQgJiYgc3QucHJlYnVua0Jsb2NrcyA+IDApIHtcbiAgICAgIHRoaXMuc3VtbWFyeVRha2Vhd2F5LmlubmVySFRNTCA9XG4gICAgICAgICc8c3Ryb25nPlNjaWVuY2UgVGFrZWF3YXk6PC9zdHJvbmc+IFlvdXIgcHJvYWN0aXZlIDxzdHJvbmc+UHJlYnVuayBTaGllbGRzPC9zdHJvbmc+IHN0b3BwZWQgaG9heGVzIGZvciBoYWxmIHRoZSBlbmVyZ3kgYW5kIHplcm8gZGVsYXlcdTIwMTRwcm92aW5nIHdoeSB0ZWFjaGluZyBtZWRpYSBsaXRlcmFjeSBiZWZvcmUgYSBob2F4IHNwcmVhZHMgYmVhdHMgY2hhc2luZyBydW1vcnMgYWZ0ZXJ3YXJkISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3VtbWFyeVRha2Vhd2F5LmlubmVySFRNTCA9XG4gICAgICAgICc8c3Ryb25nPlN0cmF0ZWd5IFRpcDo8L3N0cm9uZz4gUmVhY3RpdmUgRmFjdC1DaGVja2luZyBjb3N0cyAzMCBcdTI2QTEgYW5kIHRha2VzIG5lYXJseSAzIHNlY29uZHMuIE5leHQgcm91bmQsIHBsYWNlIDxzdHJvbmc+MTUgXHUyNkExIFByZWJ1bmsgU2hpZWxkczwvc3Ryb25nPiBvbiBicmlnaHQgSHViIG5vZGVzIGR1cmluZyB0aGUgY291bnRkb3duIHRvIHdhdGNoIGJsdWUgcmlwcGxlcyBzdG9wIHRoZSBydW1vciBjb2xkISc7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdW1tYXJ5TmV4dC50ZXh0Q29udGVudCA9IHdvblxuICAgICAgPyBpc0ZpbmFsV2luXG4gICAgICAgID8gJ1BsYXkgQWdhaW4nXG4gICAgICAgIDogYFN0YXJ0IFdhdmUgJHtjZmcud2F2ZU51bWJlciArIDF9YFxuICAgICAgOiAnUmVzdGFydCBDYW1wYWlnbic7XG4gICAgdGhpcy5idG5TdW1tYXJ5TmV4dC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhd29uICYmIHRoaXMuc2ltLmxpdmVzID4gMCk7XG4gICAgdGhpcy5idG5TdW1tYXJ5UmV0cnkudGV4dENvbnRlbnQgPSB3b24gPyAnUmVwbGF5IFdhdmUnIDogJ1JldHJ5IFdhdmUnO1xuXG4gICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5zaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBPYmplY3QudmFsdWVzKENPTkNFUFRTKSkge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGg0PiR7ZW50cnkudGl0bGV9PC9oND5cbiAgICAgICAgPHA+JHtlbnRyeS5ib2R5fTwvcD5cbiAgICAgIGA7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzeW5jKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHJldHVybjtcblxuICAgIGNvbnN0IGNmZyA9IHRoaXMuc2ltLndhdmVDb25maWc7XG4gICAgY29uc3QgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKGNmZy5kdXJhdGlvblNlY29uZHMgLSB0aGlzLnNpbS53YXZlRWxhcHNlZCkpO1xuICAgIHRoaXMuaHVkV2F2ZS50ZXh0Q29udGVudCA9IGBXYXZlICR7Y2ZnLndhdmVOdW1iZXJ9LyR7V0FWRVMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRXYXZlVGltZXIudGV4dENvbnRlbnQgPSBgJHtjZmcudGl0bGV9IFx1MjAyMiAke3JlbWFpbmluZ31zYDtcblxuICAgIC8vIExpdmUgUjAgcmVhZG91dCB3aXRoIHBsYWluLWxhbmd1YWdlIG1lYW5pbmdcbiAgICB0aGlzLmh1ZFIwLnRleHRDb250ZW50ID0gdGhpcy5zaW0ucjAudG9GaXhlZCgxKTtcbiAgICB0aGlzLnBpbGxSMC5jbGFzc0xpc3QucmVtb3ZlKCdyMC1zYWZlJywgJ3IwLXdhcm4nLCAncjAtZGFuZ2VyJyk7XG4gICAgaWYgKHRoaXMuc2ltLnIwIDwgMS4wKSB7XG4gICAgICB0aGlzLnBpbGxSMC5jbGFzc0xpc3QuYWRkKCdyMC1zYWZlJyk7XG4gICAgICB0aGlzLmh1ZFIwRGVzYy50ZXh0Q29udGVudCA9ICdCZWxvdyAxLjA6IGR5aW5nIG91dCEnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW0ucjAgPCAxLjYpIHtcbiAgICAgIHRoaXMucGlsbFIwLmNsYXNzTGlzdC5hZGQoJ3IwLXdhcm4nKTtcbiAgICAgIHRoaXMuaHVkUjBEZXNjLnRleHRDb250ZW50ID0gJ0Fib3ZlIDEuMDogc3ByZWFkaW5nISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGlsbFIwLmNsYXNzTGlzdC5hZGQoJ3IwLWRhbmdlcicpO1xuICAgICAgdGhpcy5odWRSMERlc2MudGV4dENvbnRlbnQgPSAnSGlnaCBzcHJlYWQgXHUyMDE0IHNoaWVsZCBodWJzISc7XG4gICAgfVxuXG4gICAgLy8gSW5jb21pbmcgSG9heCBjb3VudGRvd25cbiAgICBpZiAodGhpcy5zaW0uc2NoZWR1bGVkSG9heCkge1xuICAgICAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnNpbS5zY2hlZHVsZWRIb2F4LnRpbWVSZW1haW5pbmcpKTtcbiAgICAgIGNvbnN0IHRhY3RpY0luZm8gPSBUQUNUSUNTW3RoaXMuc2ltLnNjaGVkdWxlZEhvYXgudGFjdGljXTtcbiAgICAgIHRoaXMuaHVkSG9heFRpbWVyLnRleHRDb250ZW50ID0gYEluICR7dH1zYDtcbiAgICAgIHRoaXMuaHVkSG9heFRpbWVyLnN0eWxlLmNvbG9yID0gdGFjdGljSW5mby5jb2xvckhleDtcbiAgICAgIHRoaXMuaHVkSG9heFR5cGUudGV4dENvbnRlbnQgPSB0YWN0aWNJbmZvLm5hbWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkSG9heFRpbWVyLnRleHRDb250ZW50ID0gJ0ZpbmFsIENsZWFyJztcbiAgICAgIHRoaXMuaHVkSG9heFRpbWVyLnN0eWxlLmNvbG9yID0gJyMzNGQzOTknO1xuICAgICAgdGhpcy5odWRIb2F4VHlwZS50ZXh0Q29udGVudCA9ICdObyBtb3JlIGhvYXhlcyc7XG4gICAgfVxuXG4gICAgLy8gSW5mZWN0aW9uICVcbiAgICBjb25zdCBpbmZQY3QgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLmdldEluZmVjdGVkUmF0aW8oKSAqIDEwMCk7XG4gICAgdGhpcy5odWRJbmZlY3RlZC50ZXh0Q29udGVudCA9IGAke2luZlBjdH0lYDtcbiAgICB0aGlzLmh1ZEluZmVjdGVkQmFyLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCBpbmZQY3QpfSVgO1xuICAgIHRoaXMuaHVkSW5mZWN0ZWRCYXIuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICBpbmZQY3QgPj0gNDUgPyAnI2ZiNzE4NScgOiBpbmZQY3QgPj0gMjUgPyAnI2ZiYmYyNCcgOiAnIzM4YmRmOCc7XG5cbiAgICAvLyBFbmVyZ3kgJiBTY29yZVxuICAgIHRoaXMuaHVkRW5lcmd5LnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcih0aGlzLnNpbS5lbmVyZ3kpfSBcdTI2QTFgO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgU2NvcmU6ICR7dGhpcy5zaW0uc2NvcmV9YDtcblxuICAgIHRoaXMuc3luY1Rvb2xEb2NrU3RhdGUoKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUcsU0FBUSxRQUFRLEdBQUcsSUFBSSxVQUFVLFFBQVE7QUFBQSxpQkFDM0QsQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFFLEdBQUksU0FBUSxRQUFRLEdBQUcsRUFBRSxLQUFLLFFBQVE7QUFBQSxZQUNoRSxTQUFRLFFBQVEsR0FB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ZjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLFNBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUN2RCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixjQUFNLE1BQU0sSUFBSSxNQUFNLENBQUM7QUFDdkIsZUFBTztBQUFBLFVBQ0wsUUFBUSxJQUFJO0FBQUEsVUFDWixPQUFPLElBQUk7QUFBQSxVQUNYLE9BQU8sSUFBSTtBQUFBLFVBQ1gsTUFBTSxJQUFJLFdBQVc7QUFBQSxVQUNyQixJQUFJLElBQUk7QUFBQSxVQUNSLGVBQWUsSUFBSSxpQkFBaUI7QUFBQSxVQUNwQyxlQUFlLE9BQU8sSUFBSSxpQkFBaUIsRUFBRSxRQUFRLENBQUMsQ0FBQztBQUFBLFVBQ3ZELGdCQUFnQixJQUFJLGtCQUFrQjtBQUFBLFVBQ3RDLFFBQVEsS0FBSyxNQUFNLElBQUksTUFBTTtBQUFBLFVBQzdCLGNBQWMsSUFBSTtBQUFBLFVBQ2xCLFFBQVEsSUFBSTtBQUFBLFVBQ1osY0FBYyxJQUFJO0FBQUEsVUFDbEIsUUFBUSxFQUFFLEdBQUcsTUFBTSxLQUFLLE1BQU0sSUFBSSxDQUFDLElBQUksR0FBRyxHQUFHLE1BQU0sS0FBSyxNQUFNLElBQUksQ0FBQyxJQUFJLEVBQUU7QUFBQSxRQUMzRTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxXQUFXLElBQUk7QUFDckIsWUFBSSxZQUFZLEtBQUssSUFBSSxHQUFHLE9BQU87QUFDbkMsZUFBTyxZQUFZLEdBQUc7QUFDcEIsZ0JBQU0sS0FBSyxLQUFLLElBQUksVUFBVSxTQUFTO0FBQ3ZDLGNBQUksS0FBSyxFQUFFO0FBQ1gsdUJBQWE7QUFBQSxRQUNmO0FBQ0EsZ0JBQVEsS0FBSztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLFNBQVM7QUFBQSxNQUNmO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsVUFBVSxZQUFvQjtBQUM1QixZQUFJLFVBQVUsVUFBVTtBQUN4QixnQkFBUSxnQkFBZ0I7QUFDeEIsZ0JBQVEsS0FBSztBQUFBLE1BQ2Y7QUFBQSxNQUNBLGdCQUFnQjtBQUNkLGdCQUFRLGlCQUFpQjtBQUN6QixnQkFBUSxLQUFLO0FBQUEsTUFDZjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJsb2FkZWQiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
