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

  // ../tmp/pf-build-phaser-shim-ie8UhO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ie8UhO/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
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

  // src/audio.ts
  var BlueprintAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        defaultSfxMinGapMs: 65,
        muteStorageKey: "green_basin_muted"
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_blueprint.mp3",
        click: "assets/audio/sfx_click.wav",
        scrape: "assets/audio/sfx_scrape.wav",
        hiss: "assets/audio/sfx_hiss.wav",
        alert: "assets/audio/sfx_alert.wav",
        dispatch: "assets/audio/sfx_dispatch.wav",
        complete: "assets/audio/sfx_complete.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.05, minGapMs: 45 });
    }
    playDispatch() {
      this.audio.playSfx("dispatch", { volume: 0.6, jitter: 0.06, minGapMs: 90 });
    }
    playScrub() {
      this.audio.playSfx("scrape", { volume: 0.45, jitter: 0.12, minGapMs: 320 });
      this.audio.playSfx("hiss", { volume: 0.36, rate: 1.05, jitter: 0.1, minGapMs: 420 });
    }
    playAlert() {
      this.audio.playSfx("alert", { volume: 0.72, minGapMs: 450 });
    }
    playComplete() {
      this.audio.playSfx("complete", { volume: 0.75, minGapMs: 400 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted) {
        this.unlockAndStartBgm();
        this.playClick();
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/BlueprintScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BlueprintScene = class extends import_phaser.default.Scene {
    sim;
    cb;
    gridGfx;
    topoGfx;
    hydroGfx;
    fxGfx;
    beaconGfx;
    hydroSprite;
    solarSprite;
    ecoSprite;
    dredgerSprites = /* @__PURE__ */ new Map();
    mapLabels = [];
    crisisLabels = /* @__PURE__ */ new Map();
    sparks = [];
    mistPuffs = [];
    // Computed map layout rect inside viewport (clears top HUD & bottom controls)
    mapX = 0;
    mapY = 0;
    mapW = 960;
    mapH = 540;
    basinCx = 480;
    basinCy = 270;
    basinRx = 260;
    basinRy = 155;
    resizeHandler;
    constructor() {
      super({ key: "BlueprintScene" });
    }
    bind(sim, cb) {
      this.sim = sim;
      this.cb = cb;
    }
    preload() {
      this.load.image("dredger", "assets/sprites/dredger.png");
      this.load.image("hydro_intake", "assets/sprites/hydro_intake.png");
      this.load.image("solar_substation", "assets/sprites/solar_substation.png");
      this.load.image("eco_station", "assets/sprites/eco_station.png");
    }
    create() {
      this.cameras.main.setBackgroundColor("#061529");
      this.dredgerSprites.clear();
      this.crisisLabels.clear();
      this.mapLabels = [];
      this.sparks = [];
      this.mistPuffs = [];
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2 + i % 3 * 0.4;
        const r = 0.15 + i * 0.23 % 0.65;
        this.mistPuffs.push({
          nx: Math.cos(a) * r,
          ny: Math.sin(a) * r * 0.72,
          phase: i * 0.37 % 1,
          speed: 0.18 + i % 4 * 0.04,
          radius: 10 + i % 5 * 4
        });
      }
      this.gridGfx = this.add.graphics().setDepth(1);
      this.topoGfx = this.add.graphics().setDepth(2);
      this.hydroGfx = this.add.graphics().setDepth(3);
      this.fxGfx = this.add.graphics().setDepth(12);
      this.beaconGfx = this.add.graphics().setDepth(18);
      this.hydroSprite = this.add.image(0, 0, "hydro_intake").setDepth(8).setOrigin(0.5, 0.5);
      this.solarSprite = this.add.image(0, 0, "solar_substation").setDepth(8).setOrigin(0.5, 0.5);
      this.ecoSprite = this.add.image(0, 0, "eco_station").setDepth(8).setOrigin(0.5, 0.5);
      const labelStyle = {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#7dd3fc",
        backgroundColor: "rgba(6, 21, 41, 0.72)",
        padding: { x: 5, y: 2 }
      };
      this.mapLabels = [
        this.add.text(0, 0, "SEA-LEVEL INTAKE CANAL", labelStyle).setDepth(14).setOrigin(0.5, 0),
        this.add.text(0, 0, "HVDC SOLAR ARRAY", labelStyle).setDepth(14).setOrigin(0.5, 0),
        this.add.text(0, 0, "ECO BUFFER SANCTUARY", labelStyle).setDepth(14).setOrigin(0.5, 0),
        this.add.text(0, 0, "-133m DEPRESSION BASIN", {
          ...labelStyle,
          color: "#bae6fd",
          fontSize: "12px"
        }).setDepth(14).setOrigin(0.5, 0.5)
      ];
      this.input.on("pointerdown", (pointer) => {
        this.cb?.onFirstPointer();
        if (!this.sim || this.sim.screen !== "playing") return;
        this.handleMapClick(pointer.x, pointer.y);
      });
      this.updateLayout();
      this.resizeHandler = () => this.updateLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
      });
    }
    spawnScrubBurst(nx, ny) {
      const pos = this.basinToScreen(nx, ny);
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 55;
        this.sparks.push({
          x: pos.x + (Math.random() - 0.5) * 10,
          y: pos.y + (Math.random() - 0.5) * 10,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color: i % 3 === 0 ? 16498468 : 14742270,
          size: i % 3 === 0 ? 2.6 : 2.1
        });
      }
    }
    updateLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compactPhone = w <= 860 && h <= 460;
      const topReserve = compactPhone ? 58 : w <= 960 ? 116 : 86;
      const bottomReserve = compactPhone ? 54 : w <= 960 ? 124 : 104;
      const sidePad = compactPhone ? 12 : 24;
      this.mapX = sidePad;
      this.mapY = topReserve;
      this.mapW = Math.max(300, w - sidePad * 2);
      this.mapH = Math.max(180, h - topReserve - bottomReserve);
      this.basinCx = this.mapX + this.mapW * 0.52;
      this.basinCy = this.mapY + this.mapH * 0.52;
      this.basinRx = Math.min(this.mapW * 0.31, this.mapH * 0.62);
      this.basinRy = Math.min(this.mapH * 0.38, this.basinRx * 0.62);
      const spriteScale = Math.max(0.22, Math.min(0.42, this.mapH / 1280));
      this.hydroSprite.setPosition(this.mapX + this.mapW * 0.14, this.basinCy).setScale(spriteScale);
      this.solarSprite.setPosition(this.mapX + this.mapW * 0.82, this.mapY + this.mapH * 0.28).setScale(spriteScale * 1.05);
      this.ecoSprite.setPosition(this.mapX + this.mapW * 0.8, this.mapY + this.mapH * 0.76).setScale(spriteScale * 0.92);
      const labelOffset = 128 * spriteScale + 6;
      if (this.mapLabels.length >= 4) {
        this.mapLabels[0].setPosition(this.hydroSprite.x, this.hydroSprite.y + labelOffset);
        this.mapLabels[1].setPosition(this.solarSprite.x, this.solarSprite.y + labelOffset);
        this.mapLabels[2].setPosition(this.ecoSprite.x, this.ecoSprite.y + labelOffset * 0.85);
        this.mapLabels[3].setPosition(this.basinCx, this.basinCy - this.basinRy - 14);
        const depthStr = this.sim ? `-${this.sim.scenario.basinDepthMeters}m ${this.sim.scenario.name.toUpperCase()}` : "-133m DEPRESSION BASIN";
        this.mapLabels[3].setText(depthStr);
      }
      this.drawStaticBlueprintGrid();
    }
    basinToScreen(nx, ny) {
      return {
        x: this.basinCx + nx * this.basinRx,
        y: this.basinCy + ny * this.basinRy
      };
    }
    handleMapClick(px, py) {
      for (const c of this.sim.activeCrises) {
        const cx = this.mapX + c.x * this.mapW;
        const cy = this.mapY + c.y * this.mapH;
        if (Math.hypot(px - cx, py - cy) <= 44) {
          this.cb.onSelectCrisis(c);
          return;
        }
      }
      let closest = null;
      let bestDist = Infinity;
      for (const p of this.sim.saltPatches) {
        const pos = this.basinToScreen(p.nx, p.ny);
        const hitR = Math.max(30, p.radius * this.basinRx + 16);
        const d = Math.hypot(px - pos.x, py - pos.y);
        if (d <= hitR && d < bestDist) {
          bestDist = d;
          closest = p;
        }
      }
      if (closest) {
        this.cb.onSelectSaltPatch(closest);
      }
    }
    drawStaticBlueprintGrid() {
      const g = this.gridGfx;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const minorStep = 32;
      g.lineStyle(1, 1985402, 0.24);
      for (let x = 0; x <= w; x += minorStep) {
        g.lineBetween(x, 0, x, h);
      }
      for (let y = 0; y <= h; y += minorStep) {
        g.lineBetween(0, y, w, y);
      }
      const majorStep = 128;
      g.lineStyle(1, 3718648, 0.22);
      for (let x = 0; x <= w; x += majorStep) {
        g.lineBetween(x, 0, x, h);
      }
      for (let y = 0; y <= h; y += majorStep) {
        g.lineBetween(0, y, w, y);
      }
      g.lineStyle(1.5, 3718648, 0.35);
      g.strokeRect(this.mapX, this.mapY, this.mapW, this.mapH);
      const crX = this.mapX + 34;
      const crY = this.mapY + 34;
      g.lineStyle(1.2, 8246268, 0.55);
      g.strokeCircle(crX, crY, 16);
      g.lineBetween(crX, crY - 21, crX, crY + 21);
      g.lineBetween(crX - 21, crY, crX + 21, crY);
      g.fillStyle(3718648, 0.85);
      g.fillTriangle(crX, crY - 20, crX - 4, crY - 6, crX + 4, crY - 6);
      const sbX = this.mapX + 18;
      const sbY = this.mapY + this.mapH - 18;
      g.lineStyle(1.5, 8246268, 0.65);
      g.lineBetween(sbX, sbY, sbX + 96, sbY);
      g.lineBetween(sbX, sbY - 5, sbX, sbY + 2);
      g.lineBetween(sbX + 48, sbY - 4, sbX + 48, sbY + 2);
      g.lineBetween(sbX + 96, sbY - 5, sbX + 96, sbY + 2);
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(delta / 1e3, 0.1);
      this.sim.step(dt);
      if (this.mapLabels[3]) {
        this.mapLabels[3].setText(
          `-${this.sim.scenario.basinDepthMeters}m ${this.sim.scenario.name.toUpperCase()}`
        );
      }
      this.drawTopographyAndHydrology(dt);
      this.syncAndDrawDredgers();
      this.drawEffectsAndSparks(dt);
      this.drawCrisisBeacons();
    }
    drawTopographyAndHydrology(dt) {
      const t = this.sim.elapsedSec;
      const topo = this.topoGfx;
      const hydro = this.hydroGfx;
      topo.clear();
      hydro.clear();
      const cx = this.basinCx;
      const cy = this.basinCy;
      const rx = this.basinRx;
      const ry = this.basinRy;
      const rings = [
        { scale: 1.32, fill: 795712, stroke: 3718648, alpha: 0.26 },
        { scale: 1.18, fill: 928330, stroke: 3718648, alpha: 0.34 },
        { scale: 1.04, fill: 1061206, stroke: 8246268, alpha: 0.45 },
        { scale: 0.88, fill: 796743, stroke: 3718648, alpha: 0.38 },
        { scale: 0.68, fill: 598074, stroke: 3718648, alpha: 0.32 },
        { scale: 0.44, fill: 465199, stroke: 3718648, alpha: 0.28 }
      ];
      for (const r of rings) {
        topo.fillStyle(r.fill, 0.72);
        topo.lineStyle(1.2, r.stroke, r.alpha);
        this.strokeOrganicEllipse(topo, cx, cy, rx * r.scale, ry * r.scale, true);
      }
      const ecoNorm = this.sim.params.ecoBuffer / 100;
      if (ecoNorm > 0.05) {
        const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
        topo.lineStyle(2.5 + ecoNorm * 4, 3462041, (0.18 + ecoNorm * 0.32) * pulse);
        this.strokeOrganicEllipse(topo, cx, cy, rx * 1.11, ry * 1.11, false);
      }
      const canalY = cy;
      const canalH = Math.max(18, ry * 0.17);
      const canalStartX = this.mapX;
      const canalEndX = cx - rx * 0.82;
      hydro.fillStyle(736102, 0.92);
      hydro.fillRect(canalStartX, canalY - canalH / 2, canalEndX - canalStartX, canalH);
      hydro.lineStyle(2, 3718648, 0.85);
      hydro.lineBetween(canalStartX, canalY - canalH / 2, canalEndX, canalY - canalH / 2);
      hydro.lineBetween(canalStartX, canalY + canalH / 2, canalEndX, canalY + canalH / 2);
      const flowSpeed = 35 + this.sim.params.intakeFlow * 1.25;
      const chevronSpacing = 34;
      const offset = t * flowSpeed % chevronSpacing;
      hydro.lineStyle(2, 8246268, 0.8);
      for (let x = canalStartX + offset; x < canalEndX - 10; x += chevronSpacing) {
        hydro.beginPath();
        hydro.moveTo(x - 6, canalY - canalH * 0.28);
        hydro.lineTo(x + 4, canalY);
        hydro.lineTo(x - 6, canalY + canalH * 0.28);
        hydro.strokePath();
      }
      const fillScale = 0.45 + this.sim.metrics.basinFill * 0.54;
      hydro.fillStyle(165063, 0.44);
      hydro.lineStyle(2, 3003583, 0.82);
      this.strokeOrganicEllipse(hydro, cx, cy, rx * fillScale, ry * fillScale, true);
      hydro.fillStyle(223649, 0.42);
      this.strokeOrganicEllipse(hydro, cx, cy, rx * fillScale * 0.72, ry * fillScale * 0.72, true);
      const ripplePhase = t * 0.45 % 1;
      hydro.lineStyle(1.2, 6809849, (1 - ripplePhase) * 0.42);
      this.strokeOrganicEllipse(
        hydro,
        cx,
        cy,
        rx * (0.2 + ripplePhase * fillScale * 0.75),
        ry * (0.2 + ripplePhase * fillScale * 0.75),
        false
      );
      const solarNorm = this.sim.params.solarGrid / 100;
      const sx = this.solarSprite.x;
      const sy = this.solarSprite.y;
      const hx = this.hydroSprite.x;
      const hy = this.hydroSprite.y;
      const topRightX = this.mapX + this.mapW;
      const topRightY = this.mapY + this.mapH * 0.12;
      const midRightY = this.mapY + this.mapH * 0.48;
      const lines = [
        { x1: hx, y1: hy - 22, x2: sx, y2: sy },
        { x1: sx, y1: sy, x2: topRightX, y2: topRightY },
        { x1: sx, y1: sy, x2: topRightX, y2: midRightY }
      ];
      for (const ln of lines) {
        hydro.lineStyle(1.8, 16498468, 0.25 + solarNorm * 0.55);
        hydro.lineBetween(ln.x1, ln.y1, ln.x2, ln.y2);
        const pulseCount = Math.max(1, Math.round(1 + solarNorm * 3));
        for (let i = 0; i < pulseCount; i++) {
          const p = (t * (0.35 + solarNorm * 0.45) + i / pulseCount) % 1;
          const px = import_phaser.default.Math.Linear(ln.x1, ln.x2, p);
          const py = import_phaser.default.Math.Linear(ln.y1, ln.y2, p);
          hydro.fillStyle(16639626, 0.85);
          hydro.fillCircle(px, py, 2.5 + solarNorm * 1.5);
        }
      }
      for (const patch of this.sim.saltPatches) {
        const pos = this.basinToScreen(patch.nx, patch.ny);
        const pr = Math.max(10, patch.radius * rx);
        const alpha = 0.42 + patch.thickness * 0.52;
        if (patch.thickness > 0.7) {
          hydro.lineStyle(1.8, 16498468, 0.65);
          hydro.strokeCircle(pos.x, pos.y, pr + 4);
        }
        hydro.fillStyle(14742270, alpha);
        hydro.lineStyle(1.5, 16777215, 0.85);
        hydro.beginPath();
        const verts = 7;
        for (let i = 0; i <= verts; i++) {
          const a = i / verts * Math.PI * 2 + patch.id * 0.7;
          const jag = 0.76 + 0.34 * Math.sin(i * 2.5 + patch.id);
          const vx = pos.x + Math.cos(a) * pr * jag;
          const vy = pos.y + Math.sin(a) * pr * 0.74 * jag;
          if (i === 0) hydro.moveTo(vx, vy);
          else hydro.lineTo(vx, vy);
        }
        hydro.closePath();
        hydro.fillPath();
        hydro.strokePath();
        hydro.fillStyle(16777215, alpha * 0.7);
        hydro.fillCircle(pos.x, pos.y, pr * 0.34);
      }
      for (const m of this.mistPuffs) {
        m.phase = (m.phase + dt * m.speed * this.sim.metrics.evaporationRate) % 1;
        const base = this.basinToScreen(m.nx, m.ny);
        const liftY = base.y - m.phase * 26;
        const a = Math.sin(m.phase * Math.PI) * 0.16 * this.sim.metrics.evaporationRate;
        hydro.fillStyle(12248829, a);
        hydro.fillCircle(base.x, liftY, m.radius * (0.7 + m.phase * 0.6));
      }
    }
    strokeOrganicEllipse(g, cx, cy, rx, ry, fill) {
      const steps = 40;
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = i / steps * Math.PI * 2;
        const wobble = 1 + 0.045 * Math.sin(a * 3 + 0.6) + 0.025 * Math.cos(a * 5 - 0.4);
        const x = cx + Math.cos(a) * rx * wobble;
        const y = cy + Math.sin(a) * ry * wobble;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath();
      if (fill) g.fillPath();
      g.strokePath();
    }
    syncAndDrawDredgers() {
      const activeIds = /* @__PURE__ */ new Set();
      const dredgerScale = Math.max(0.16, Math.min(0.28, this.mapH / 2e3));
      for (const d of this.sim.dredgers) {
        activeIds.add(d.id);
        let sp = this.dredgerSprites.get(d.id);
        if (!sp) {
          sp = this.add.image(0, 0, "dredger").setDepth(10).setOrigin(0.5, 0.5);
          this.dredgerSprites.set(d.id, sp);
        }
        const pos = this.basinToScreen(d.nx, d.ny);
        sp.setPosition(pos.x, pos.y);
        sp.setRotation(d.angle);
        sp.setScale(dredgerScale);
        if (d.targetPatchId !== null) {
          const target = this.sim.saltPatches.find((p) => p.id === d.targetPatchId);
          if (target) {
            const tpos = this.basinToScreen(target.nx, target.ny);
            this.fxGfx.lineStyle(1.2, 3718648, d.manualTargetId ? 0.65 : 0.25);
            this.fxGfx.lineBetween(pos.x, pos.y, tpos.x, tpos.y);
          }
        }
        if (d.scrubbing) {
          const bowX = pos.x + Math.cos(d.angle) * (110 * dredgerScale);
          const bowY = pos.y + Math.sin(d.angle) * (110 * dredgerScale);
          this.fxGfx.lineStyle(2, 16498468, 0.85);
          this.fxGfx.strokeCircle(bowX, bowY, 7 + Math.sin(this.sim.elapsedSec * 24) * 2.5);
        }
      }
      for (const [id, sp] of this.dredgerSprites.entries()) {
        if (!activeIds.has(id)) {
          sp.destroy();
          this.dredgerSprites.delete(id);
        }
      }
    }
    drawEffectsAndSparks(dt) {
      const g = this.fxGfx;
      g.clear();
      const dredgerScale = Math.max(0.16, Math.min(0.28, this.mapH / 2e3));
      for (const d of this.sim.dredgers) {
        const pos = this.basinToScreen(d.nx, d.ny);
        if (d.targetPatchId !== null) {
          const target = this.sim.saltPatches.find((p) => p.id === d.targetPatchId);
          if (target) {
            const tpos = this.basinToScreen(target.nx, target.ny);
            g.lineStyle(1.3, d.manualTargetId ? 16498468 : 3718648, d.manualTargetId ? 0.72 : 0.28);
            g.lineBetween(pos.x, pos.y, tpos.x, tpos.y);
          }
        }
        if (d.scrubbing) {
          const bowX = pos.x + Math.cos(d.angle) * (108 * dredgerScale);
          const bowY = pos.y + Math.sin(d.angle) * (108 * dredgerScale);
          g.lineStyle(2, 16498468, 0.88);
          g.strokeCircle(bowX, bowY, 6 + Math.sin(this.sim.elapsedSec * 28) * 2.5);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const a = Math.max(0, s.life / s.maxLife);
        g.fillStyle(s.color, a);
        g.fillCircle(s.x, s.y, s.size);
      }
    }
    drawCrisisBeacons() {
      const g = this.beaconGfx;
      g.clear();
      const activeUids = /* @__PURE__ */ new Set();
      const t = this.sim.elapsedSec;
      for (const c of this.sim.activeCrises) {
        activeUids.add(c.uid);
        const x = this.mapX + c.x * this.mapW;
        const y = this.mapY + c.y * this.mapH;
        const pulse1 = t * 1.4 % 1;
        const pulse2 = (t * 1.4 + 0.5) % 1;
        g.lineStyle(2.5, 15680580, (1 - pulse1) * 0.9);
        g.strokeCircle(x, y, 16 + pulse1 * 34);
        g.lineStyle(2, 16281969, (1 - pulse2) * 0.75);
        g.strokeCircle(x, y, 16 + pulse2 * 34);
        const flash = 0.78 + 0.22 * Math.sin(t * 10);
        g.fillStyle(14427686, flash);
        g.lineStyle(2.5, 16698058, 1);
        g.fillCircle(x, y, 18);
        g.strokeCircle(x, y, 18);
        g.fillStyle(16777215, 1);
        g.fillRect(x - 2, y - 9, 4, 11);
        g.fillCircle(x, y + 7, 2.3);
        const ratio = Math.max(0, c.timeRemaining / c.maxTime);
        g.lineStyle(3, 16498468, 0.95);
        g.beginPath();
        g.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio, false);
        g.strokePath();
        let lbl = this.crisisLabels.get(c.uid);
        if (!lbl) {
          lbl = this.add.text(x, y + 28, `ALERT: ${c.template.zoneLabel}`, {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: "12px",
            fontStyle: "bold",
            color: "#fef2f2",
            backgroundColor: "rgba(185, 28, 28, 0.92)",
            padding: { x: 6, y: 3 }
          }).setDepth(19).setOrigin(0.5, 0);
          this.crisisLabels.set(c.uid, lbl);
        }
        lbl.setPosition(x, y + 28);
      }
      for (const [uid, lbl] of this.crisisLabels.entries()) {
        if (!activeUids.has(uid)) {
          lbl.destroy();
          this.crisisLabels.delete(uid);
        }
      }
    }
  };

  // src/data.ts
  var SCENARIOS = {
    qattara: {
      id: "qattara",
      name: "Qattara Hydro-Basin",
      shortTag: "-133m DEPRESSION",
      description: "Channel seawater 80 km inland into a below-sea-level desert depression for nonstop hydro-evaporation power, paired with coastal solar lines.",
      basinDepthMeters: 133,
      canalLengthKm: 80,
      hydroPotentialMW: 2600,
      solarPotentialMW: 1450,
      evapSaltRate: 1,
      ecoSensitivity: 0.95,
      baseCapExFactor: 1,
      targets: {
        minEnergyMW: 2400,
        minEcoHealth: 65,
        minSaltControl: 65,
        maxCostPerMWh: 65
      },
      initialParams: {
        intakeFlow: 55,
        solarGrid: 45,
        dredgerCount: 2,
        ecoBuffer: 50
      },
      realWorldNote: "Real engineers studied flooding the Qattara Depression for over a century. Evaporation keeps water flowing forever, but left-behind salt would turn the lake hyper-saline within decades unless actively managed."
    },
    solar_canal: {
      id: "solar_canal",
      name: "Sahara HVDC Solar Canal",
      shortTag: "TRANSCONTINENTAL",
      description: "Pair a shallower desert evaporation canal with massive high-voltage DC solar arrays exporting clean power across continents.",
      basinDepthMeters: 78,
      canalLengthKm: 120,
      hydroPotentialMW: 1650,
      solarPotentialMW: 2800,
      evapSaltRate: 1.18,
      ecoSensitivity: 1.15,
      baseCapExFactor: 1.12,
      targets: {
        minEnergyMW: 2650,
        minEcoHealth: 68,
        minSaltControl: 65,
        maxCostPerMWh: 72
      },
      initialParams: {
        intakeFlow: 45,
        solarGrid: 65,
        dredgerCount: 2,
        ecoBuffer: 55
      },
      realWorldNote: "Transcontinental HVDC solar grids can power millions of homes, yet huge upfront transmission costs and fragile desert oasis ecosystems make careful feasibility auditing essential."
    }
  };
  var GLOSSARY = {
    hydro_evaporation: {
      id: "hydro_evaporation",
      title: "Hydro-Evaporation Power",
      tag: "ENERGY SYSTEM",
      plainDefinition: "When seawater flows downhill into a deep desert basin below sea level, gravity spins hydro turbines to make electricity. The blazing desert sun evaporates the water into the sky, keeping the basin low so fresh seawater can keep rushing in!",
      everydayAnalogy: "Think of a sink with the faucet running while a giant hairdryer evaporates the water just as fast\u2014the water wheel under the faucet can spin day and night."
    },
    hvdc_solar: {
      id: "hvdc_solar",
      title: "HVDC Solar Transmission",
      tag: "POWER GRID",
      plainDefinition: "HVDC stands for High-Voltage Direct Current. Normal power lines lose lots of electricity as heat over long distances, but HVDC super-highways carry desert solar power thousands of miles with minimal loss.",
      everydayAnalogy: "Like an express bullet train for electricity\u2014it costs more to build the track, but delivers power far away much more efficiently."
    },
    salt_crust: {
      id: "salt_crust",
      title: "Evaporation Salt Crust",
      tag: "MAINTENANCE HAZARD",
      plainDefinition: "When salty ocean water evaporates in the desert sun, only pure water turns into vapor. All the salt stays behind and hardens into thick white crusts that shrink the basin and choke intake channels.",
      everydayAnalogy: "Leave a bowl of salty soup in the sun: once the water dries up, a crusty white ring of salt stays stuck to the bowl."
    },
    dredger: {
      id: "dredger",
      title: "Desalination Dredger",
      tag: "FIELD FLEET",
      plainDefinition: "A heavy-duty floating work barge with spinning metal scrubbers and high-pressure water jets. It grinds up hardened salt crusts and pumps concentrated brine to safe mineral-harvesting ponds.",
      everydayAnalogy: "Think of an industrial street-sweeper boat that scrapes salt off the lakebed so the power plant keeps running smoothly."
    },
    eco_disruption: {
      id: "eco_disruption",
      title: "Ecological Impact & Buffers",
      tag: "ENVIRONMENT",
      plainDefinition: "Flooding a desert changes local humidity, groundwater saltiness, and habitats for desert wildlife and nearby towns. Funding Eco Buffer Zones creates filtered wetlands and safe wildlife corridors.",
      everydayAnalogy: "Like planting a green park and rain garden around a new highway so nature and neighborhoods stay healthy."
    },
    cost_mwh: {
      id: "cost_mwh",
      title: "Cost-per-MWh & White Elephants",
      tag: "ECONOMICS",
      plainDefinition: 'Engineers divide a megaproject\u2019s total building and maintenance cost by the Megawatt-hours (MWh) of electricity it produces. If it costs too much for too little power, it becomes a "White Elephant"\u2014an impressive-looking project that loses money.',
      everydayAnalogy: "A Megawatt-hour powers roughly 300 homes for an hour. Checking Cost-per-MWh is like comparing the price-per-ounce tag at the grocery store!"
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "Welcome, Feasibility Engineer!",
      body: "Your mission is to run a 10-year engineering audit on a planetary megaproject. Can we flood a below-sea-level desert basin for clean power\u2014without ruining the ecosystem, choking on salt, or blowing the budget?",
      tip: 'Goal: Meet all 4 target gauges by Year 10 to earn a "Viable Civil Triumph" rating instead of a "White Elephant".'
    },
    {
      title: "Balance the 4 Feasibility Gauges",
      body: "Watch the top telemetry bar: Energy Output (MW), Eco Health (%), Salt Control (%), and Cost-per-MWh ($). Every engineering choice is a trade-off\u2014more power often means more salt or higher cost!",
      tip: 'Click any gauge or "?" icon anytime to open a plain-language explanation of how that real-world system works.'
    },
    {
      title: "Tune Your Blueprint Controls",
      body: "Use the bottom sliders during the audit to adjust Intake Canal Flow, HVDC Solar Grid capacity, active Desalination Dredgers, and Eco Buffer Zones as conditions change.",
      tip: "Start balanced, then fine-tune! Too much canal flow spikes salt buildup; too many idle dredgers raise Cost-per-MWh."
    },
    {
      title: "Direct Dredgers & Handle Crises",
      body: "White salt crusts will grow inside the basin\u2014click or tap any salt crust to send your nearest Desalination Dredger to scrub it! When a flashing RED warning marker appears, click it quickly to resolve protests or budget shortfalls.",
      tip: "Ready to begin? You can pause (II) or speed up (2x) the simulation anytime from the top-right bar."
    }
  ];
  var CRISIS_TEMPLATES = [
    {
      id: "wetland_protest",
      title: "Environmental Protest at Rim Oasis",
      zoneLabel: "SOUTH ECO-CORRIDOR",
      zonePos: { x: 0.56, y: 0.77 },
      description: "Local conservation groups and farmers are protesting rising saltwater seepage near the desert oasis wetlands.",
      realWorldContext: "Real megaprojects often stall when nearby communities are left out. Transparent mitigation funding builds trust and protects habitats.",
      conceptId: "eco_disruption",
      choices: [
        {
          label: "Fund Bio-Filter Wetland Barrier",
          impactText: "Eco Health +14% \u2022 Cost +$5/MWh",
          ecoDelta: 14,
          costDelta: 5
        },
        {
          label: "Throttle Intake Canal & Reroute",
          impactText: "Eco Health +8% \u2022 Intake Flow -10%",
          ecoDelta: 8,
          intakeAdjust: -10
        },
        {
          label: "Hold Hearing Later (Minimal Action)",
          impactText: "Eco Health -9% \u2022 Cost -$2/MWh",
          ecoDelta: -9,
          costDelta: -2
        }
      ]
    },
    {
      id: "budget_shortfall",
      title: "HVDC Converter Budget Shortfall",
      zoneLabel: "NORTH SOLAR SUBSTATION",
      zonePos: { x: 0.66, y: 0.25 },
      description: "Copper and power-electronics prices spiked 22%, creating a mid-project financing gap on the HVDC solar transmission line.",
      realWorldContext: 'Cost overruns are the #1 reason megaprojects turn into "White Elephants." Engineers must trim waste without cutting safety.',
      conceptId: "cost_mwh",
      choices: [
        {
          label: "Value-Engineer Modular Transformers",
          impactText: "Cost -$7/MWh \u2022 Energy -110 MW (temp)",
          costDelta: -7,
          energyDelta: -110
        },
        {
          label: "Issue Green Infrastructure Bond",
          impactText: "Cost +$3/MWh \u2022 Eco Health +6%",
          costDelta: 3,
          ecoDelta: 6
        },
        {
          label: "Cut Maintenance Reserve",
          impactText: "Cost -$6/MWh \u2022 Salt Control -10%",
          costDelta: -6,
          saltDelta: -10
        }
      ]
    },
    {
      id: "salt_choke",
      title: "Brine Crust Surge at Turbine Outfall",
      zoneLabel: "WEST BASIN SHELF",
      zonePos: { x: 0.36, y: 0.49 },
      description: "A heatwave doubled evaporation speed, forming a dense salt shoal right below the hydro-turbine outfall!",
      realWorldContext: "In arid basins like the Dead Sea or Qattara, summer heatwaves accelerate evaporation and crystallize salt rapidly near shallow rims.",
      conceptId: "salt_crust",
      choices: [
        {
          label: "Deploy Emergency Dredger Overdrive",
          impactText: "Salt Control +15% \u2022 Cost +$4/MWh",
          saltDelta: 15,
          costDelta: 4
        },
        {
          label: "Flush Outfall with High-Pressure Jet",
          impactText: "Salt Control +9% \u2022 Eco Health -4%",
          saltDelta: 9,
          ecoDelta: -4
        },
        {
          label: "Reduce Turbine Flow Temporarily",
          impactText: "Salt Control +6% \u2022 Intake Flow -10%",
          saltDelta: 6,
          intakeAdjust: -10
        }
      ]
    },
    {
      id: "canal_silt",
      title: "Coastal Silt Buildup in Intake Canal",
      zoneLabel: "INTAKE SLUICE GATES",
      zonePos: { x: 0.16, y: 0.48 },
      description: "Mediterranean coastal currents are washing heavy sand and silt into the intake sluice gates, slowing turbine flow.",
      realWorldContext: "Coastal canals require sediment traps and regular dredging, just like the Suez and Panama Canals.",
      conceptId: "hydro_evaporation",
      choices: [
        {
          label: "Install Automated Sediment Traps",
          impactText: "Energy +130 MW \u2022 Cost +$4/MWh",
          energyDelta: 130,
          costDelta: 4
        },
        {
          label: "Divert Dredger Crew to Clear Gates",
          impactText: "Energy +90 MW \u2022 Salt Control -6%",
          energyDelta: 90,
          saltDelta: -6
        },
        {
          label: "Run Turbines at Reduced Head",
          impactText: "Energy -140 MW \u2022 Cost -$2/MWh",
          energyDelta: -140,
          costDelta: -2
        }
      ]
    },
    {
      id: "grid_protest",
      title: "Migratory Bird Corridor Dispute",
      zoneLabel: "EAST SOLAR CORRIDOR",
      zonePos: { x: 0.78, y: 0.56 },
      description: "Ornithologists flagged that high-voltage towers cross a seasonal migratory bird flyway.",
      realWorldContext: "Adding bird-safe diverters and burying short cable segments is a standard real-world engineering fix for clean-energy corridors.",
      conceptId: "hvdc_solar",
      choices: [
        {
          label: "Add High-Visibility Bird Diverters",
          impactText: "Eco Health +11% \u2022 Cost +$3/MWh",
          ecoDelta: 11,
          costDelta: 3
        },
        {
          label: "Expand Eco Buffer Sanctuary",
          impactText: "Eco Health +14% \u2022 Eco Buffer +10%",
          ecoDelta: 14,
          ecoBufferAdjust: 10
        },
        {
          label: "Keep Original Tower Routing",
          impactText: "Eco Health -10% \u2022 Cost -$1/MWh",
          ecoDelta: -10,
          costDelta: -1
        }
      ]
    }
  ];

  // src/simulation.ts
  var AUDIT_DURATION_YEARS = 10;
  var YEARS_PER_SECOND = 1 / 6.5;
  var BlueprintSimulation = class {
    screen = "title";
    scenario = SCENARIOS.qattara;
    params = { ...SCENARIOS.qattara.initialParams };
    metrics = {
      energyMW: 0,
      hydroMW: 0,
      solarMW: 0,
      ecoHealth: 88,
      saltControl: 94,
      costPerMWh: 54,
      basinFill: 0.28,
      evaporationRate: 0.35,
      totalGWh: 0
    };
    auditYear = 0;
    paused = false;
    speed = 1;
    elapsedSec = 0;
    saltPatches = [];
    dredgers = [];
    activeCrises = [];
    nextPatchId = 1;
    nextCrisisUid = 1;
    saltSpawnTimer = 2.4;
    crisisSpawnTimer = 11;
    crisisDeckIndex = 0;
    // Permanent/temporary offsets from crisis choices
    ecoBonus = 0;
    costBonus = 0;
    energyBonus = 0;
    saltBonus = 0;
    // Running cumulative sums for final feasibility audit report
    sampleCount = 0;
    sumEnergy = 0;
    sumEco = 0;
    sumSalt = 0;
    sumCost = 0;
    crisesResolved = 0;
    saltPatchesCleared = 0;
    // Educational auto-explanations shown this session
    explainedConcepts = /* @__PURE__ */ new Set();
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.setupPreviewState();
    }
    setupPreviewState() {
      this.scenario = SCENARIOS.qattara;
      this.params = { ...this.scenario.initialParams };
      this.saltPatches = [
        { id: this.nextPatchId++, nx: -0.22, ny: 0.12, radius: 0.085, thickness: 0.55, targetedById: null },
        { id: this.nextPatchId++, nx: 0.28, ny: -0.15, radius: 0.095, thickness: 0.62, targetedById: null }
      ];
      this.syncDredgerFleet();
    }
    startScenario(id) {
      this.scenario = SCENARIOS[id];
      this.params = { ...this.scenario.initialParams };
      this.screen = "playing";
      this.auditYear = 0;
      this.paused = false;
      this.speed = 1;
      this.elapsedSec = 0;
      this.ecoBonus = 0;
      this.costBonus = 0;
      this.energyBonus = 0;
      this.saltBonus = 0;
      this.sampleCount = 0;
      this.sumEnergy = 0;
      this.sumEco = 0;
      this.sumSalt = 0;
      this.sumCost = 0;
      this.crisesResolved = 0;
      this.saltPatchesCleared = 0;
      this.saltPatches = [];
      this.dredgers = [];
      this.activeCrises = [];
      this.saltSpawnTimer = 2.8;
      this.crisisSpawnTimer = 11.5;
      this.crisisDeckIndex = id === "qattara" ? 0 : 1;
      this.metrics = {
        energyMW: 1950,
        hydroMW: 1200,
        solarMW: 750,
        ecoHealth: 86,
        saltControl: 92,
        costPerMWh: 56,
        basinFill: 0.34,
        evaporationRate: 0.42,
        totalGWh: 0
      };
      this.spawnSaltPatch(-0.18, 0.14, 0.075, 0.48);
      this.spawnSaltPatch(0.24, -0.1, 0.08, 0.52);
      this.syncDredgerFleet();
      this.recomputeMetrics(0.016);
    }
    setParam(key, value) {
      this.params[key] = value;
      if (key === "dredgerCount") {
        this.syncDredgerFleet();
        this.maybeTriggerConcept("dredger");
      } else if (key === "solarGrid") {
        this.maybeTriggerConcept("hvdc_solar");
      } else if (key === "ecoBuffer") {
        this.maybeTriggerConcept("eco_disruption");
      } else if (key === "intakeFlow") {
        this.maybeTriggerConcept("hydro_evaporation");
      }
    }
    maybeTriggerConcept(id) {
      if (this.screen !== "playing") return;
      if (this.explainedConcepts.has(id)) return;
      this.explainedConcepts.add(id);
      this.callbacks.onConceptTriggered(id);
    }
    syncDredgerFleet() {
      const desired = Math.max(1, Math.min(4, Math.round(this.params.dredgerCount)));
      while (this.dredgers.length < desired) {
        const idx = this.dredgers.length;
        const angle = idx / 4 * Math.PI * 2 + 0.4;
        this.dredgers.push({
          id: idx + 1,
          nx: Math.cos(angle) * 0.35,
          ny: Math.sin(angle) * 0.25,
          angle: 0,
          targetPatchId: null,
          manualTargetId: null,
          scrubbing: false,
          scrubTimer: 0
        });
      }
      while (this.dredgers.length > desired) {
        const removed = this.dredgers.pop();
        if (removed) {
          for (const p of this.saltPatches) {
            if (p.targetedById === removed.id) p.targetedById = null;
          }
        }
      }
    }
    dispatchDredgerToPatch(patchId) {
      const patch = this.saltPatches.find((p) => p.id === patchId);
      if (!patch || this.dredgers.length === 0) return false;
      let best = null;
      let bestDist = Infinity;
      for (const d of this.dredgers) {
        const dist = Math.hypot(d.nx - patch.nx, d.ny - patch.ny) + (d.manualTargetId ? 0.35 : 0);
        if (dist < bestDist) {
          bestDist = dist;
          best = d;
        }
      }
      if (!best) return false;
      best.manualTargetId = patch.id;
      best.targetPatchId = patch.id;
      patch.targetedById = best.id;
      this.maybeTriggerConcept("dredger");
      this.callbacks.onStatusToast(
        `DREDGER #${best.id} DISPATCHED`,
        "Mechanical rotary scrubbers moving to clear salt crust."
      );
      return true;
    }
    spawnSaltPatch(nx, ny, radius, thickness) {
      let px = nx;
      let py = ny;
      if (px === void 0 || py === void 0) {
        const a = this.nextPatchId * 2.39996 % (Math.PI * 2);
        const r = 0.22 + this.nextPatchId * 0.37 % 0.56;
        px = Math.cos(a) * r;
        py = Math.sin(a) * r * 0.72;
      }
      const patch = {
        id: this.nextPatchId++,
        nx: Math.max(-0.78, Math.min(0.78, px)),
        ny: Math.max(-0.56, Math.min(0.56, py)),
        radius: radius ?? 0.068,
        thickness: thickness ?? 0.42,
        targetedById: null
      };
      this.saltPatches.push(patch);
      return patch;
    }
    triggerNextCrisis() {
      if (this.activeCrises.length >= 2) return null;
      const tpl = CRISIS_TEMPLATES[this.crisisDeckIndex % CRISIS_TEMPLATES.length];
      this.crisisDeckIndex++;
      const crisis = {
        uid: this.nextCrisisUid++,
        template: tpl,
        timeRemaining: 18,
        maxTime: 18,
        x: tpl.zonePos.x,
        y: tpl.zonePos.y
      };
      this.activeCrises.push(crisis);
      this.callbacks.onCrisisSpawned(crisis);
      this.callbacks.onStatusToast(
        `ALERT: ${tpl.zoneLabel}`,
        `${tpl.title} \u2014 Click the flashing red beacon!`
      );
      return crisis;
    }
    resolveCrisis(uid, choiceIndex) {
      const idx = this.activeCrises.findIndex((c) => c.uid === uid);
      if (idx === -1) return false;
      const crisis = this.activeCrises[idx];
      const choice = crisis.template.choices[choiceIndex] ?? crisis.template.choices[0];
      if (choice.ecoDelta) this.ecoBonus += choice.ecoDelta;
      if (choice.costDelta) this.costBonus += choice.costDelta;
      if (choice.energyDelta) this.energyBonus += choice.energyDelta;
      if (choice.saltDelta) {
        this.saltBonus += choice.saltDelta;
        if (choice.saltDelta > 0 && this.saltPatches.length > 0) {
          const sorted = [...this.saltPatches].sort((a, b) => b.thickness - a.thickness);
          sorted[0].thickness = Math.max(0.05, sorted[0].thickness - 0.45);
        }
      }
      if (choice.intakeAdjust) {
        this.params.intakeFlow = Math.max(10, Math.min(100, this.params.intakeFlow + choice.intakeAdjust));
      }
      if (choice.ecoBufferAdjust) {
        this.params.ecoBuffer = Math.max(0, Math.min(100, this.params.ecoBuffer + choice.ecoBufferAdjust));
      }
      this.activeCrises.splice(idx, 1);
      this.crisesResolved++;
      this.callbacks.onStatusToast("CRISIS MITIGATED", `${choice.label} (${choice.impactText})`);
      return true;
    }
    step(rawDt) {
      const dt = Math.min(rawDt, 0.1);
      this.elapsedSec += dt;
      if (this.screen === "title") {
        this.updateDredgers(dt * 0.6, false);
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      const simDt = dt * this.speed;
      this.auditYear = Math.min(AUDIT_DURATION_YEARS, this.auditYear + simDt * YEARS_PER_SECOND);
      if (this.auditYear >= 0.45) this.maybeTriggerConcept("hydro_evaporation");
      if (this.auditYear >= 2.2 && this.saltPatches.length >= 3) this.maybeTriggerConcept("salt_crust");
      if (this.auditYear >= 4.2) this.maybeTriggerConcept("cost_mwh");
      this.energyBonus *= Math.pow(0.95, simDt);
      this.saltBonus *= Math.pow(0.94, simDt);
      this.updateSaltCrusts(simDt);
      this.updateDredgers(simDt, true);
      this.updateCrises(simDt);
      this.recomputeMetrics(simDt);
      this.sampleCount++;
      this.sumEnergy += this.metrics.energyMW;
      this.sumEco += this.metrics.ecoHealth;
      this.sumSalt += this.metrics.saltControl;
      this.sumCost += this.metrics.costPerMWh;
      if (this.auditYear >= AUDIT_DURATION_YEARS) {
        this.finishAudit();
      }
    }
    updateSaltCrusts(dt) {
      const flowNorm = this.params.intakeFlow / 100;
      const evapFactor = (0.4 + flowNorm * 0.95) * this.scenario.evapSaltRate;
      for (const p of this.saltPatches) {
        p.thickness = Math.min(1, p.thickness + dt * 0.024 * evapFactor);
        p.radius = Math.min(0.18, p.radius + dt * 28e-4 * evapFactor);
      }
      this.saltSpawnTimer -= dt * evapFactor;
      if (this.saltSpawnTimer <= 0 && this.saltPatches.length < 9) {
        this.spawnSaltPatch();
        this.saltSpawnTimer = Math.max(2.6, 5.4 - flowNorm * 2.1);
      }
    }
    updateDredgers(dt, allowAudio) {
      for (const d of this.dredgers) {
        let target;
        if (d.manualTargetId !== null) {
          target = this.saltPatches.find((p) => p.id === d.manualTargetId);
          if (!target) d.manualTargetId = null;
        }
        if (!target && d.targetPatchId !== null) {
          target = this.saltPatches.find((p) => p.id === d.targetPatchId);
          if (!target) d.targetPatchId = null;
        }
        if (!target && this.saltPatches.length > 0) {
          let best = null;
          let bestScore = Infinity;
          for (const p of this.saltPatches) {
            const dist = Math.hypot(p.nx - d.nx, p.ny - d.ny);
            const takenPenalty = p.targetedById && p.targetedById !== d.id ? 0.65 : 0;
            const score = dist + takenPenalty - p.thickness * 0.25;
            if (score < bestScore) {
              bestScore = score;
              best = p;
            }
          }
          if (best) {
            target = best;
            d.targetPatchId = best.id;
            best.targetedById = d.id;
          }
        }
        if (target) {
          const dx = target.nx - d.nx;
          const dy = target.ny - d.ny;
          const dist = Math.hypot(dx, dy);
          const desiredAngle = Math.atan2(dy, dx);
          let diff = desiredAngle - d.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          d.angle += diff * Math.min(1, dt * 6.5);
          const speed = 0.28;
          if (dist > 0.065) {
            d.scrubbing = false;
            d.nx += dx / dist * speed * dt;
            d.ny += dy / dist * speed * dt;
          } else {
            d.scrubbing = true;
            d.scrubTimer += dt;
            const scrubRate = 0.29;
            target.thickness -= dt * scrubRate;
            target.radius = Math.max(0.03, target.radius - dt * 0.022);
            if (allowAudio && d.scrubTimer >= 0.36) {
              d.scrubTimer = 0;
              this.callbacks.onDredgerScrub(d, target);
            }
            if (target.thickness <= 0.04) {
              const idx = this.saltPatches.findIndex((p) => p.id === target.id);
              if (idx !== -1) {
                const cleared = this.saltPatches[idx];
                this.saltPatches.splice(idx, 1);
                this.saltPatchesCleared++;
                if (allowAudio) this.callbacks.onSaltCleared(cleared);
              }
              d.targetPatchId = null;
              d.manualTargetId = null;
              d.scrubbing = false;
            }
          }
        } else {
          d.scrubbing = false;
          const orbitAngle = this.elapsedSec * 0.35 + d.id * 1.57;
          const tx = Math.cos(orbitAngle) * 0.36;
          const ty = Math.sin(orbitAngle) * 0.24;
          const dx = tx - d.nx;
          const dy = ty - d.ny;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.02) {
            d.angle = Math.atan2(dy, dx);
            d.nx += dx / dist * 0.12 * dt;
            d.ny += dy / dist * 0.12 * dt;
          }
        }
      }
    }
    updateCrises(dt) {
      for (let i = this.activeCrises.length - 1; i >= 0; i--) {
        const c = this.activeCrises[i];
        c.timeRemaining -= dt;
        if (c.timeRemaining <= 0) {
          this.ecoBonus -= 9;
          this.costBonus += 5;
          this.activeCrises.splice(i, 1);
          this.callbacks.onCrisisExpired(c);
          this.callbacks.onStatusToast(
            "UNRESOLVED CRISIS PENALTY",
            `${c.template.title} escalated! Eco -9%, Cost +$5/MWh.`
          );
        }
      }
      const ecoShield = 1 - this.params.ecoBuffer / 100 * 0.35;
      this.crisisSpawnTimer -= dt * (0.85 + (1 - this.metrics.ecoHealth / 100) * 0.5) * ecoShield;
      if (this.crisisSpawnTimer <= 0 && this.auditYear < 9.1) {
        this.triggerNextCrisis();
        this.crisisSpawnTimer = 14.5 + this.params.ecoBuffer / 100 * 5;
      }
    }
    recomputeMetrics(dt) {
      const flow = this.params.intakeFlow / 100;
      const solar = this.params.solarGrid / 100;
      const dredgers = this.params.dredgerCount;
      const ecoBuf = this.params.ecoBuffer / 100;
      const targetFill = Math.max(0.18, Math.min(0.95, 0.24 + flow * 0.68));
      this.metrics.basinFill += (targetFill - this.metrics.basinFill) * Math.min(1, dt * 0.7);
      this.metrics.evaporationRate = 0.25 + this.metrics.basinFill * 0.75;
      let saltLoad = 0;
      for (const p of this.saltPatches) {
        saltLoad += p.thickness * (p.radius / 0.08) * 9.5;
      }
      const targetSaltControl = Math.max(
        5,
        Math.min(100, 100 - saltLoad + this.saltBonus)
      );
      this.metrics.saltControl += (targetSaltControl - this.metrics.saltControl) * Math.min(1, dt * 2.5);
      const saltEfficiency = 0.62 + 0.38 * (this.metrics.saltControl / 100);
      const hydroMW = this.scenario.hydroPotentialMW * (0.2 + flow * 0.85) * saltEfficiency;
      const solarMW = this.scenario.solarPotentialMW * solar;
      const targetEnergy = Math.max(300, hydroMW + solarMW + this.energyBonus);
      this.metrics.hydroMW += (hydroMW - this.metrics.hydroMW) * Math.min(1, dt * 3);
      this.metrics.solarMW += (solarMW - this.metrics.solarMW) * Math.min(1, dt * 3);
      this.metrics.energyMW += (targetEnergy - this.metrics.energyMW) * Math.min(1, dt * 3);
      this.metrics.totalGWh += this.metrics.energyMW * dt * YEARS_PER_SECOND * 8.76;
      const flowStress = Math.max(0, (flow - 0.35) * 46) * this.scenario.ecoSensitivity;
      const saltStress = Math.max(0, (72 - this.metrics.saltControl) * 0.42);
      const solarFootprint = solar * 10 * this.scenario.ecoSensitivity;
      const bufferMitigation = ecoBuf * 42;
      const crisisDrag = this.activeCrises.length * 6;
      const targetEco = Math.max(
        5,
        Math.min(100, 74 - flowStress - saltStress - solarFootprint + bufferMitigation + this.ecoBonus - crisisDrag)
      );
      this.metrics.ecoHealth += (targetEco - this.metrics.ecoHealth) * Math.min(1, dt * 1.8);
      const baseAnnualizedCost = 52e3 * this.scenario.baseCapExFactor;
      const canalCost = flow * 24e3;
      const solarCapEx = solar * 68e3 * this.scenario.baseCapExFactor;
      const dredgerOpEx = dredgers * 12500;
      const ecoOpEx = ecoBuf * 21e3;
      const totalCostUnits = baseAnnualizedCost + canalCost + solarCapEx + dredgerOpEx + ecoOpEx;
      const rawCostPerMWh = totalCostUnits / Math.max(600, this.metrics.energyMW);
      const targetCost = Math.max(24, Math.min(145, rawCostPerMWh + this.costBonus));
      this.metrics.costPerMWh += (targetCost - this.metrics.costPerMWh) * Math.min(1, dt * 2.2);
    }
    finishAudit() {
      this.screen = "gameover";
      this.paused = true;
      const n = Math.max(1, this.sampleCount);
      const avgEnergyMW = Math.round(this.sumEnergy / n);
      const avgEcoHealth = Math.round(this.sumEco / n);
      const avgSaltControl = Math.round(this.sumSalt / n);
      const avgCostPerMWh = Math.round(this.sumCost / n);
      const t = this.scenario.targets;
      const passedEnergy = avgEnergyMW >= t.minEnergyMW;
      const passedEco = avgEcoHealth >= t.minEcoHealth;
      const passedSalt = avgSaltControl >= t.minSaltControl;
      const passedCost = avgCostPerMWh <= t.maxCostPerMWh;
      const sEnergy = Math.min(25, Math.max(0, avgEnergyMW / t.minEnergyMW * 23));
      const sEco = Math.min(25, Math.max(0, avgEcoHealth / t.minEcoHealth * 23));
      const sSalt = Math.min(25, Math.max(0, avgSaltControl / t.minSaltControl * 23));
      const sCost = Math.min(25, Math.max(0, t.maxCostPerMWh / Math.max(20, avgCostPerMWh) * 23));
      const passBonus = (passedEnergy ? 2 : 0) + (passedEco ? 2 : 0) + (passedSalt ? 2 : 0) + (passedCost ? 2 : 0);
      const score = Math.min(100, Math.round(sEnergy + sEco + sSalt + sCost + passBonus));
      const passCount = [passedEnergy, passedEco, passedSalt, passedCost].filter(Boolean).length;
      let verdict;
      let verdictClass;
      let summary;
      if (passCount === 4 && score >= 82) {
        verdict = "VIABLE CIVIL TRIUMPH";
        verdictClass = "verdict-triumph";
        summary = `Outstanding engineering audit! Your ${this.scenario.name} blueprint hit all 4 feasibility benchmarks, delivering abundant clean power while protecting desert ecology and keeping salt and costs under control.`;
      } else if (passCount >= 3 || score >= 68) {
        verdict = "CONDITIONAL APPROVAL";
        verdictClass = "verdict-conditional";
        summary = `Promising blueprint with room to optimize. You cleared ${passCount} of 4 targets\u2014re-balance your sliders and active dredger dispatch to turn this into a full Civil Triumph.`;
      } else {
        verdict = "WHITE ELEPHANT";
        verdictClass = "verdict-elephant";
        summary = `Feasibility audit failed (${passCount}/4 targets met). High costs, salt buildup, or ecological harm make this blueprint a "White Elephant"\u2014a flashy megaproject that drains resources instead of helping communities.`;
      }
      const report = {
        scenarioId: this.scenario.id,
        scenarioName: this.scenario.name,
        score,
        verdict,
        verdictClass,
        summary,
        takeaway: this.scenario.realWorldNote,
        avgEnergyMW,
        avgEcoHealth,
        avgSaltControl,
        avgCostPerMWh,
        passedEnergy,
        passedEco,
        passedSalt,
        passedCost,
        crisesResolved: this.crisesResolved,
        saltPatchesCleared: this.saltPatchesCleared
      };
      this.callbacks.onAuditComplete(report);
    }
  };

  // src/ui.ts
  var DEFAULT_SAVE = {
    bestScore: 0,
    bestByScenario: {},
    tutorialCompleted: false,
    autoExplain: true
  };
  var BlueprintUI = class {
    sim;
    audio;
    selectedScenario = "qattara";
    saveData = { ...DEFAULT_SAVE };
    tutorialIndex = 0;
    activeCrisisModalUid = null;
    pausedByModal = false;
    // DOM refs
    uiRoot = document.getElementById("ui-root");
    titleOverlay = document.getElementById("title-overlay");
    scenarioGrid = document.getElementById("scenario-grid");
    titleBestBadge = document.getElementById("title-best-badge");
    chkTutorial = document.getElementById("chk-tutorial");
    hudScenarioName = document.getElementById("hud-scenario-name");
    hudYearText = document.getElementById("hud-year-text");
    hudBasinFill = document.getElementById("hud-basin-fill");
    hudYearBar = document.getElementById("hud-year-bar");
    valEnergy = document.getElementById("val-energy");
    tgtEnergy = document.getElementById("tgt-energy");
    barEnergy = document.getElementById("bar-energy");
    valEco = document.getElementById("val-eco");
    tgtEco = document.getElementById("tgt-eco");
    barEco = document.getElementById("bar-eco");
    valSalt = document.getElementById("val-salt");
    tgtSalt = document.getElementById("tgt-salt");
    barSalt = document.getElementById("bar-salt");
    valCost = document.getElementById("val-cost");
    tgtCost = document.getElementById("tgt-cost");
    barCost = document.getElementById("bar-cost");
    sliderIntake = document.getElementById("slider-intake");
    sliderSolar = document.getElementById("slider-solar");
    sliderDredgers = document.getElementById("slider-dredgers");
    sliderEco = document.getElementById("slider-eco");
    lblIntake = document.getElementById("lbl-intake");
    lblSolar = document.getElementById("lbl-solar");
    lblDredgers = document.getElementById("lbl-dredgers");
    lblEco = document.getElementById("lbl-eco");
    btnPause = document.getElementById("btn-pause");
    btnSpeed1 = document.getElementById("btn-speed-1");
    btnSpeed2 = document.getElementById("btn-speed-2");
    btnMute = document.getElementById("btn-mute");
    deckToggleBtn = document.getElementById("deck-toggle-btn");
    controlDeck = document.getElementById("control-deck");
    statusHeadline = document.getElementById("status-headline");
    statusTip = document.getElementById("status-tip");
    // Modals
    tutorialModal = document.getElementById("tutorial-modal");
    conceptModal = document.getElementById("concept-modal");
    crisisModal = document.getElementById("crisis-modal");
    glossaryModal = document.getElementById("glossary-modal");
    reportModal = document.getElementById("report-modal");
    chkAutoTips = document.getElementById("chk-auto-tips");
    isTouchDevice = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.renderScenarioCards();
      this.renderGlossaryItems();
      this.bindEvents();
      this.updateDeviceCopy();
      this.hydrateSave();
    }
    async hydrateSave() {
      const loaded = await loadState("green_basin_save_v1", DEFAULT_SAVE);
      this.saveData = {
        ...DEFAULT_SAVE,
        ...loaded,
        bestScore: Number.isFinite(loaded?.bestScore) ? loaded.bestScore : 0,
        bestByScenario: loaded?.bestByScenario && typeof loaded.bestByScenario === "object" ? loaded.bestByScenario : {}
      };
      this.chkTutorial.checked = !this.saveData.tutorialCompleted;
      this.chkAutoTips.checked = this.saveData.autoExplain;
      this.updateBestBadge();
      registerAutoSave(() => ({ green_basin_save_v1: this.saveData }), {
        intervalMs: 15e3,
        key: "green_basin_save_v1"
      });
    }
    updateBestBadge() {
      if (this.saveData.bestScore > 0) {
        this.titleBestBadge.textContent = `BEST AUDIT: ${this.saveData.bestScore}/100`;
      } else {
        this.titleBestBadge.textContent = "NEW FEASIBILITY AUDIT";
      }
    }
    updateDeviceCopy() {
      if (this.isTouchDevice) {
        this.statusTip.textContent = "Tap salt crusts to dispatch a Dredger. Tap flashing red beacons to resolve crises.";
      }
    }
    renderScenarioCards() {
      this.scenarioGrid.innerHTML = "";
      for (const id of Object.keys(SCENARIOS)) {
        const sc = SCENARIOS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `scenario-card ${id === this.selectedScenario ? "selected" : ""}`;
        btn.dataset.scenario = id;
        btn.innerHTML = `
        <div class="scenario-title">
          <span>${sc.name}</span>
          <span class="scenario-tag">${sc.shortTag}</span>
        </div>
        <div class="scenario-desc">${sc.description}</div>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.selectedScenario = id;
          this.renderScenarioCards();
        });
        this.scenarioGrid.appendChild(btn);
      }
    }
    renderGlossaryItems() {
      const list = document.getElementById("glossary-list");
      list.innerHTML = "";
      for (const c of Object.values(GLOSSARY)) {
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.innerHTML = `
        <div class="glossary-term">${c.title}</div>
        <div class="glossary-def">${c.plainDefinition}</div>
        <div style="margin-top:5px; font-size:12.5px; color:#99f6e4;"><strong>Everyday Example:</strong> ${c.everydayAnalogy}</div>
      `;
        list.appendChild(item);
      }
    }
    bindEvents() {
      document.getElementById("btn-start-audit").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startAudit(this.selectedScenario, !this.chkTutorial.checked);
      });
      document.getElementById("btn-title-glossary").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openGlossary();
      });
      document.querySelectorAll(".metric-box[data-concept]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.playClick();
          const cid = el.dataset.concept;
          if (cid && GLOSSARY[cid]) this.openConceptModal(cid, true);
        });
      });
      this.sliderIntake.addEventListener("input", () => {
        const val = Number(this.sliderIntake.value);
        this.sim.setParam("intakeFlow", val);
        this.lblIntake.textContent = `${val}%`;
      });
      this.sliderSolar.addEventListener("input", () => {
        const val = Number(this.sliderSolar.value);
        this.sim.setParam("solarGrid", val);
        this.lblSolar.textContent = `${val}%`;
      });
      this.sliderDredgers.addEventListener("input", () => {
        const val = Number(this.sliderDredgers.value);
        this.sim.setParam("dredgerCount", val);
        this.lblDredgers.textContent = `${val} ${val === 1 ? "Unit" : "Units"}`;
        this.audio.playClick();
      });
      this.sliderEco.addEventListener("input", () => {
        const val = Number(this.sliderEco.value);
        this.sim.setParam("ecoBuffer", val);
        this.lblEco.textContent = `${val}%`;
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.paused = !this.sim.paused;
        this.syncSpeedButtons();
      });
      this.btnSpeed1.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.paused = false;
        this.sim.speed = 1;
        this.syncSpeedButtons();
      });
      this.btnSpeed2.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.paused = false;
        this.sim.speed = 2;
        this.syncSpeedButtons();
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.audio.playClick();
        this.openGlossary();
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.audio.playClick();
        this.closeGlossary();
      });
      document.getElementById("btn-glossary-done").addEventListener("click", () => {
        this.audio.playClick();
        this.closeGlossary();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "MUTE" : "SFX";
      });
      this.deckToggleBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.controlDeck.classList.toggle("mobile-collapsed");
      });
      document.getElementById("btn-tut-skip").addEventListener("click", () => {
        this.audio.playClick();
        this.closeTutorial();
      });
      document.getElementById("btn-tut-prev").addEventListener("click", () => {
        this.audio.playClick();
        if (this.tutorialIndex > 0) {
          this.tutorialIndex--;
          this.renderTutorialStep();
        }
      });
      document.getElementById("btn-tut-next").addEventListener("click", () => {
        this.audio.playClick();
        if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
          this.tutorialIndex++;
          this.renderTutorialStep();
        } else {
          this.closeTutorial();
        }
      });
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.audio.playClick();
        this.saveData.autoExplain = this.chkAutoTips.checked;
        void saveState("green_basin_save_v1", this.saveData);
        this.conceptModal.classList.add("hidden");
        this.resumeFromModal();
      });
      document.getElementById("btn-report-replay").addEventListener("click", () => {
        this.audio.playClick();
        this.reportModal.classList.add("hidden");
        this.startAudit(this.selectedScenario, true);
      });
      document.getElementById("btn-report-menu").addEventListener("click", () => {
        this.audio.playClick();
        this.reportModal.classList.add("hidden");
        this.uiRoot.classList.add("hidden");
        this.titleOverlay.classList.remove("hidden");
        this.sim.screen = "title";
        this.updateBestBadge();
      });
    }
    startAudit(scenarioId, skipTutorial) {
      this.selectedScenario = scenarioId;
      this.sim.startScenario(scenarioId);
      this.titleOverlay.classList.add("hidden");
      this.reportModal.classList.add("hidden");
      this.crisisModal.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      const sc = this.sim.scenario;
      this.hudScenarioName.textContent = sc.name.toUpperCase();
      this.tgtEnergy.textContent = `\u2265${sc.targets.minEnergyMW}`;
      this.tgtEco.textContent = `\u2265${sc.targets.minEcoHealth}%`;
      this.tgtSalt.textContent = `\u2265${sc.targets.minSaltControl}%`;
      this.tgtCost.textContent = `\u2264$${sc.targets.maxCostPerMWh}`;
      this.syncSlidersFromSim();
      this.syncSpeedButtons();
      this.refreshHud();
      if (!skipTutorial) {
        this.openTutorial();
      }
    }
    syncSlidersFromSim() {
      const p = this.sim.params;
      this.sliderIntake.value = String(p.intakeFlow);
      this.lblIntake.textContent = `${p.intakeFlow}%`;
      this.sliderSolar.value = String(p.solarGrid);
      this.lblSolar.textContent = `${p.solarGrid}%`;
      this.sliderDredgers.value = String(p.dredgerCount);
      this.lblDredgers.textContent = `${p.dredgerCount} ${p.dredgerCount === 1 ? "Unit" : "Units"}`;
      this.sliderEco.value = String(p.ecoBuffer);
      this.lblEco.textContent = `${p.ecoBuffer}%`;
    }
    syncSpeedButtons() {
      this.btnPause.classList.toggle("active-speed", this.sim.paused);
      this.btnPause.textContent = this.sim.paused ? "\u25B6" : "II";
      this.btnSpeed1.classList.toggle("active-speed", !this.sim.paused && this.sim.speed === 1);
      this.btnSpeed2.classList.toggle("active-speed", !this.sim.paused && this.sim.speed === 2);
    }
    pauseForModal() {
      if (this.sim.screen === "playing" && !this.sim.paused) {
        this.sim.paused = true;
        this.pausedByModal = true;
        this.syncSpeedButtons();
      }
    }
    resumeFromModal() {
      if (this.pausedByModal && this.sim.screen === "playing") {
        this.sim.paused = false;
        this.pausedByModal = false;
        this.syncSpeedButtons();
      }
    }
    openTutorial() {
      this.tutorialIndex = 0;
      this.pauseForModal();
      this.renderTutorialStep();
      this.tutorialModal.classList.remove("hidden");
    }
    closeTutorial() {
      this.tutorialModal.classList.add("hidden");
      this.saveData.tutorialCompleted = true;
      void saveState("green_basin_save_v1", this.saveData);
      this.resumeFromModal();
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      document.getElementById("tut-step-label").textContent = `ENGINEERING BRIEFING // STEP ${this.tutorialIndex + 1} OF ${TUTORIAL_STEPS.length}`;
      document.getElementById("tut-title").textContent = step.title;
      document.getElementById("tut-body").textContent = step.body;
      document.getElementById("tut-tip").textContent = step.tip;
      const prevBtn = document.getElementById("btn-tut-prev");
      const nextBtn = document.getElementById("btn-tut-next");
      prevBtn.style.visibility = this.tutorialIndex === 0 ? "hidden" : "visible";
      nextBtn.textContent = this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? "BEGIN AUDIT" : "NEXT";
      const dots = document.getElementById("tut-dots");
      dots.innerHTML = "";
      for (let i = 0; i < TUTORIAL_STEPS.length; i++) {
        const dot = document.createElement("div");
        dot.className = `step-dot ${i === this.tutorialIndex ? "active" : ""}`;
        dots.appendChild(dot);
      }
    }
    openConceptModal(id, manual = false) {
      if (!manual && !this.saveData.autoExplain) return;
      if (!this.tutorialModal.classList.contains("hidden")) return;
      if (!this.crisisModal.classList.contains("hidden")) return;
      const c = GLOSSARY[id];
      if (!c) return;
      this.pauseForModal();
      document.getElementById("concept-tag").textContent = c.tag;
      document.getElementById("concept-title").textContent = c.title;
      document.getElementById("concept-body").textContent = c.plainDefinition;
      document.getElementById("concept-analogy").innerHTML = `<strong>Everyday Analogy:</strong> ${c.everydayAnalogy}`;
      this.chkAutoTips.checked = this.saveData.autoExplain;
      this.conceptModal.classList.remove("hidden");
    }
    openCrisisModal(crisis) {
      this.activeCrisisModalUid = crisis.uid;
      this.pauseForModal();
      document.getElementById("crisis-zone-label").textContent = crisis.template.zoneLabel;
      document.getElementById("crisis-title").textContent = crisis.template.title;
      document.getElementById("crisis-desc").textContent = crisis.template.description;
      document.getElementById("crisis-context").innerHTML = `<strong>Real-World Engineering:</strong> ${crisis.template.realWorldContext}`;
      const choicesEl = document.getElementById("crisis-choices");
      choicesEl.innerHTML = "";
      crisis.template.choices.forEach((ch, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "crisis-choice-btn";
        btn.innerHTML = `
        <span class="choice-title">${ch.label}</span>
        <span class="choice-impact">${ch.impactText}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.playClick();
          this.chooseCrisisOption(idx);
        });
        choicesEl.appendChild(btn);
      });
      this.crisisModal.classList.remove("hidden");
    }
    chooseCrisisOption(choiceIndex) {
      if (this.activeCrisisModalUid === null) return;
      this.sim.resolveCrisis(this.activeCrisisModalUid, choiceIndex);
      this.activeCrisisModalUid = null;
      this.crisisModal.classList.add("hidden");
      this.syncSlidersFromSim();
      this.resumeFromModal();
    }
    openGlossary() {
      this.pauseForModal();
      this.glossaryModal.classList.remove("hidden");
    }
    closeGlossary() {
      this.glossaryModal.classList.add("hidden");
      this.resumeFromModal();
    }
    setStatusToast(headline, detail) {
      this.statusHeadline.textContent = headline;
      this.statusTip.textContent = detail;
    }
    showAuditReport(report) {
      this.audio.playComplete();
      this.crisisModal.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      if (report.score > this.saveData.bestScore) {
        this.saveData.bestScore = report.score;
      }
      const prevSc = this.saveData.bestByScenario[report.scenarioId] ?? 0;
      if (report.score > prevSc) {
        this.saveData.bestByScenario[report.scenarioId] = report.score;
      }
      void saveState("green_basin_save_v1", this.saveData);
      document.getElementById("report-scenario-tag").textContent = report.scenarioName.toUpperCase();
      const banner = document.getElementById("report-verdict-banner");
      banner.className = `verdict-banner ${report.verdictClass}`;
      document.getElementById("report-verdict-label").textContent = report.verdict;
      document.getElementById("report-score").textContent = `${report.score}/100`;
      document.getElementById("report-summary").textContent = report.summary;
      document.getElementById("report-takeaway").innerHTML = `<strong>Real-World Context:</strong> ${report.takeaway}`;
      const t = SCENARIOS[report.scenarioId].targets;
      const grid = document.getElementById("report-grid");
      grid.innerHTML = `
      <div class="report-metric">
        <div class="report-metric-top"><span>ENERGY OUTPUT</span><span class="${report.passedEnergy ? "badge-pass" : "badge-fail"}">${report.passedEnergy ? "PASS" : "BELOW"}</span></div>
        <div class="report-metric-val">${report.avgEnergyMW.toLocaleString()} MW <span style="font-size:11px;color:#7dd3fc;">(Target \u2265${t.minEnergyMW})</span></div>
      </div>
      <div class="report-metric">
        <div class="report-metric-top"><span>ECO HEALTH</span><span class="${report.passedEco ? "badge-pass" : "badge-fail"}">${report.passedEco ? "PASS" : "BELOW"}</span></div>
        <div class="report-metric-val">${report.avgEcoHealth}% <span style="font-size:11px;color:#7dd3fc;">(Target \u2265${t.minEcoHealth}%)</span></div>
      </div>
      <div class="report-metric">
        <div class="report-metric-top"><span>SALT CONTROL</span><span class="${report.passedSalt ? "badge-pass" : "badge-fail"}">${report.passedSalt ? "PASS" : "BELOW"}</span></div>
        <div class="report-metric-val">${report.avgSaltControl}% <span style="font-size:11px;color:#7dd3fc;">(Target \u2265${t.minSaltControl}%)</span></div>
      </div>
      <div class="report-metric">
        <div class="report-metric-top"><span>COST / MWh</span><span class="${report.passedCost ? "badge-pass" : "badge-fail"}">${report.passedCost ? "PASS" : "OVER"}</span></div>
        <div class="report-metric-val">$${report.avgCostPerMWh}/MWh <span style="font-size:11px;color:#7dd3fc;">(Target \u2264$${t.maxCostPerMWh})</span></div>
      </div>
    `;
      this.reportModal.classList.remove("hidden");
    }
    refreshHud() {
      if (this.sim.screen !== "playing") return;
      const m = this.sim.metrics;
      const t = this.sim.scenario.targets;
      this.hudYearText.textContent = `YR ${this.sim.auditYear.toFixed(1)} / 10`;
      this.hudBasinFill.textContent = `${Math.round(m.basinFill * 100)}% FULL`;
      this.hudYearBar.style.width = `${Math.min(100, this.sim.auditYear / 10 * 100)}%`;
      const eMW = Math.round(m.energyMW);
      this.valEnergy.textContent = `${eMW.toLocaleString()} MW`;
      const ePct = Math.min(100, eMW / (t.minEnergyMW * 1.25) * 100);
      this.barEnergy.style.width = `${ePct}%`;
      this.barEnergy.style.backgroundColor = eMW >= t.minEnergyMW ? "#34d399" : eMW >= t.minEnergyMW * 0.8 ? "#fbbf24" : "#f87171";
      const eco = Math.round(m.ecoHealth);
      this.valEco.textContent = `${eco}%`;
      this.barEco.style.width = `${eco}%`;
      this.barEco.style.backgroundColor = eco >= t.minEcoHealth ? "#34d399" : eco >= 48 ? "#fbbf24" : "#f87171";
      const salt = Math.round(m.saltControl);
      this.valSalt.textContent = `${salt}%`;
      this.barSalt.style.width = `${salt}%`;
      this.barSalt.style.backgroundColor = salt >= t.minSaltControl ? "#38bdf8" : salt >= 48 ? "#fbbf24" : "#f87171";
      const cost = Math.round(m.costPerMWh);
      this.valCost.textContent = `$${cost}`;
      const costGoodPct = Math.max(8, Math.min(100, (1 - (cost - 25) / 100) * 100));
      this.barCost.style.width = `${costGoodPct}%`;
      this.barCost.style.backgroundColor = cost <= t.maxCostPerMWh ? "#34d399" : cost <= t.maxCostPerMWh + 15 ? "#fbbf24" : "#f87171";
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
    const audio = new BlueprintAudio();
    void audio.preload();
    let ui = null;
    const scene = new BlueprintScene();
    const sim = new BlueprintSimulation({
      onConceptTriggered: (conceptId) => {
        ui?.openConceptModal(conceptId, false);
      },
      onCrisisSpawned: () => {
        audio.playAlert();
      },
      onCrisisExpired: () => {
        audio.playAlert();
      },
      onDredgerScrub: (dredger) => {
        scene.spawnScrubBurst(dredger.nx, dredger.ny);
        audio.playScrub();
      },
      onSaltCleared: (patch) => {
        scene.spawnScrubBurst(patch.nx, patch.ny);
        audio.playClick();
      },
      onAuditComplete: (report) => {
        ui?.showAuditReport(report);
      },
      onStatusToast: (headline, detail) => {
        ui?.setStatusToast(headline, detail);
      }
    });
    ui = new BlueprintUI(sim, audio);
    scene.bind(sim, {
      onFirstPointer: () => {
        audio.unlockAndStartBgm();
      },
      onSelectSaltPatch: (patch) => {
        if (sim.dispatchDredgerToPatch(patch.id)) {
          audio.playDispatch();
        }
      },
      onSelectCrisis: (crisis) => {
        audio.playClick();
        ui?.openCrisisModal(crisis);
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#061529",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    let lastHudSync = 0;
    function hudLoop(ts) {
      if (ts - lastHudSync >= 66) {
        lastHudSync = ts;
        ui?.refreshHud();
      }
      requestAnimationFrame(hudLoop);
    }
    requestAnimationFrame(hudLoop);
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        sim.paused = !sim.paused;
      } else if (e.key === "1") {
        sim.paused = false;
        sim.speed = 1;
      } else if (e.key === "2") {
        sim.paused = false;
        sim.speed = 2;
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
      }
    });
    window.game = {
      get state() {
        const leadDredger = sim.dredgers[0];
        return {
          screen: sim.screen,
          score: Math.round(sim.metrics.energyMW),
          lives: Math.round(sim.metrics.ecoHealth),
          player: {
            x: leadDredger ? Math.round(leadDredger.nx * 100) : 0,
            y: leadDredger ? Math.round(leadDredger.ny * 100) : 0
          },
          auditYear: Number(sim.auditYear.toFixed(2)),
          metrics: { ...sim.metrics },
          params: { ...sim.params },
          saltCount: sim.saltPatches.length,
          activeCrisisCount: sim.activeCrises.length,
          paused: sim.paused,
          speed: sim.speed
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        ui?.refreshHud();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startAudit(scenarioId = "qattara", skipTutorial = true) {
        ui?.startAudit(scenarioId, skipTutorial);
      },
      skipTutorial() {
        ui?.closeTutorial();
      },
      triggerCrisis() {
        sim.triggerNextCrisis();
      },
      resolveCrisis(choiceIndex = 0) {
        if (sim.activeCrises.length > 0) {
          sim.resolveCrisis(sim.activeCrises[0].uid, choiceIndex);
          ui?.syncSlidersFromSim();
          ui?.refreshHud();
        }
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWllOFVoTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9CbHVlcHJpbnRTY2VuZS50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQmx1ZXByaW50QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEJsdWVwcmludFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQmx1ZXByaW50U2NlbmUnO1xuaW1wb3J0IHsgQmx1ZXByaW50U2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTY2VuYXJpb0lkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBCbHVlcHJpbnRVSSB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIGJ1bmRsZWQgYmx1ZXByaW50IGZvbnRzIGFyZSBsb2FkZWQgYmVmb3JlIFBoYXNlciBkcmF3cyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250cyBpZiBicm93c2VyIHJlamVjdHMgZm9udCBwcm9taXNlXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQmx1ZXByaW50QXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgbGV0IHVpOiBCbHVlcHJpbnRVSSB8IG51bGwgPSBudWxsO1xuICBjb25zdCBzY2VuZSA9IG5ldyBCbHVlcHJpbnRTY2VuZSgpO1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBCbHVlcHJpbnRTaW11bGF0aW9uKHtcbiAgICBvbkNvbmNlcHRUcmlnZ2VyZWQ6IChjb25jZXB0SWQpID0+IHtcbiAgICAgIHVpPy5vcGVuQ29uY2VwdE1vZGFsKGNvbmNlcHRJZCwgZmFsc2UpO1xuICAgIH0sXG4gICAgb25DcmlzaXNTcGF3bmVkOiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5QWxlcnQoKTtcbiAgICB9LFxuICAgIG9uQ3Jpc2lzRXhwaXJlZDogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUFsZXJ0KCk7XG4gICAgfSxcbiAgICBvbkRyZWRnZXJTY3J1YjogKGRyZWRnZXIpID0+IHtcbiAgICAgIHNjZW5lLnNwYXduU2NydWJCdXJzdChkcmVkZ2VyLm54LCBkcmVkZ2VyLm55KTtcbiAgICAgIGF1ZGlvLnBsYXlTY3J1YigpO1xuICAgIH0sXG4gICAgb25TYWx0Q2xlYXJlZDogKHBhdGNoKSA9PiB7XG4gICAgICBzY2VuZS5zcGF3blNjcnViQnVyc3QocGF0Y2gubngsIHBhdGNoLm55KTtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgIH0sXG4gICAgb25BdWRpdENvbXBsZXRlOiAocmVwb3J0KSA9PiB7XG4gICAgICB1aT8uc2hvd0F1ZGl0UmVwb3J0KHJlcG9ydCk7XG4gICAgfSxcbiAgICBvblN0YXR1c1RvYXN0OiAoaGVhZGxpbmUsIGRldGFpbCkgPT4ge1xuICAgICAgdWk/LnNldFN0YXR1c1RvYXN0KGhlYWRsaW5lLCBkZXRhaWwpO1xuICAgIH0sXG4gIH0pO1xuXG4gIHVpID0gbmV3IEJsdWVwcmludFVJKHNpbSwgYXVkaW8pO1xuXG4gIHNjZW5lLmJpbmQoc2ltLCB7XG4gICAgb25GaXJzdFBvaW50ZXI6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfSxcbiAgICBvblNlbGVjdFNhbHRQYXRjaDogKHBhdGNoKSA9PiB7XG4gICAgICBpZiAoc2ltLmRpc3BhdGNoRHJlZGdlclRvUGF0Y2gocGF0Y2guaWQpKSB7XG4gICAgICAgIGF1ZGlvLnBsYXlEaXNwYXRjaCgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25TZWxlY3RDcmlzaXM6IChjcmlzaXMpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdWk/Lm9wZW5DcmlzaXNNb2RhbChjcmlzaXMpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MTUyOScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFJlZnJlc2ggRE9NIHRlbGVtZXRyeSBIVUQgYXQgfjE1SHogc21vb3RobHkgd2l0aG91dCB0aHJhc2hpbmcgbGF5b3V0XG4gIGxldCBsYXN0SHVkU3luYyA9IDA7XG4gIGZ1bmN0aW9uIGh1ZExvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0cyAtIGxhc3RIdWRTeW5jID49IDY2KSB7XG4gICAgICBsYXN0SHVkU3luYyA9IHRzO1xuICAgICAgdWk/LnJlZnJlc2hIdWQoKTtcbiAgICB9XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGh1ZExvb3ApO1xuICB9XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShodWRMb29wKTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKFNwYWNlID0gcGF1c2UvcmVzdW1lLCAxLzIgPSBzcGVlZCwgRyA9IGdsb3NzYXJ5LCBNID0gbXV0ZSlcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0ucGF1c2VkID0gIXNpbS5wYXVzZWQ7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzEnKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICBzaW0uc3BlZWQgPSAxO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJykge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgc2ltLnNwZWVkID0gMjtcbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyB0ZXN0aW5nICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBsZWFkRHJlZGdlciA9IHNpbS5kcmVkZ2Vyc1swXTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IE1hdGgucm91bmQoc2ltLm1ldHJpY3MuZW5lcmd5TVcpLFxuICAgICAgICBsaXZlczogTWF0aC5yb3VuZChzaW0ubWV0cmljcy5lY29IZWFsdGgpLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBsZWFkRHJlZGdlciA/IE1hdGgucm91bmQobGVhZERyZWRnZXIubnggKiAxMDApIDogMCxcbiAgICAgICAgICB5OiBsZWFkRHJlZGdlciA/IE1hdGgucm91bmQobGVhZERyZWRnZXIubnkgKiAxMDApIDogMCxcbiAgICAgICAgfSxcbiAgICAgICAgYXVkaXRZZWFyOiBOdW1iZXIoc2ltLmF1ZGl0WWVhci50b0ZpeGVkKDIpKSxcbiAgICAgICAgbWV0cmljczogeyAuLi5zaW0ubWV0cmljcyB9LFxuICAgICAgICBwYXJhbXM6IHsgLi4uc2ltLnBhcmFtcyB9LFxuICAgICAgICBzYWx0Q291bnQ6IHNpbS5zYWx0UGF0Y2hlcy5sZW5ndGgsXG4gICAgICAgIGFjdGl2ZUNyaXNpc0NvdW50OiBzaW0uYWN0aXZlQ3Jpc2VzLmxlbmd0aCxcbiAgICAgICAgcGF1c2VkOiBzaW0ucGF1c2VkLFxuICAgICAgICBzcGVlZDogc2ltLnNwZWVkLFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHVpPy5yZWZyZXNoSHVkKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRBdWRpdChzY2VuYXJpb0lkOiBTY2VuYXJpb0lkID0gJ3FhdHRhcmEnLCBza2lwVHV0b3JpYWwgPSB0cnVlKSB7XG4gICAgICB1aT8uc3RhcnRBdWRpdChzY2VuYXJpb0lkLCBza2lwVHV0b3JpYWwpO1xuICAgIH0sXG4gICAgc2tpcFR1dG9yaWFsKCkge1xuICAgICAgdWk/LmNsb3NlVHV0b3JpYWwoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJDcmlzaXMoKSB7XG4gICAgICBzaW0udHJpZ2dlck5leHRDcmlzaXMoKTtcbiAgICB9LFxuICAgIHJlc29sdmVDcmlzaXMoY2hvaWNlSW5kZXggPSAwKSB7XG4gICAgICBpZiAoc2ltLmFjdGl2ZUNyaXNlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIHNpbS5yZXNvbHZlQ3Jpc2lzKHNpbS5hY3RpdmVDcmlzZXNbMF0udWlkLCBjaG9pY2VJbmRleCk7XG4gICAgICAgIHVpPy5zeW5jU2xpZGVyc0Zyb21TaW0oKTtcbiAgICAgICAgdWk/LnJlZnJlc2hIdWQoKTtcbiAgICAgIH1cbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEJsdWVwcmludEF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZ3JlZW5fYmFzaW5fbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2JsdWVwcmludC5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBzY3JhcGU6ICdhc3NldHMvYXVkaW8vc2Z4X3NjcmFwZS53YXYnLFxuICAgICAgaGlzczogJ2Fzc2V0cy9hdWRpby9zZnhfaGlzcy53YXYnLFxuICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsXG4gICAgICBkaXNwYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfZGlzcGF0Y2gud2F2JyxcbiAgICAgIGNvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb21wbGV0ZS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1LCBtaW5HYXBNczogNDUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheURpc3BhdGNoKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZGlzcGF0Y2gnLCB7IHZvbHVtZTogMC42LCBqaXR0ZXI6IDAuMDYsIG1pbkdhcE1zOiA5MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2NydWIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzY3JhcGUnLCB7IHZvbHVtZTogMC40NSwgaml0dGVyOiAwLjEyLCBtaW5HYXBNczogMzIwIH0pO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaGlzcycsIHsgdm9sdW1lOiAwLjM2LCByYXRlOiAxLjA1LCBqaXR0ZXI6IDAuMSwgbWluR2FwTXM6IDQyMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QWxlcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdhbGVydCcsIHsgdm9sdW1lOiAwLjcyLCBtaW5HYXBNczogNDUwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuNzUsIG1pbkdhcE1zOiA0MDAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQmx1ZXByaW50U2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgQWN0aXZlQ3Jpc2lzLCBTYWx0UGF0Y2ggfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBNaXN0UHVmZiB7XG4gIG54OiBudW1iZXI7XG4gIG55OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25TZWxlY3RTYWx0UGF0Y2g6IChwYXRjaDogU2FsdFBhdGNoKSA9PiB2b2lkO1xuICBvblNlbGVjdENyaXNpczogKGNyaXNpczogQWN0aXZlQ3Jpc2lzKSA9PiB2b2lkO1xuICBvbkZpcnN0UG9pbnRlcjogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEJsdWVwcmludFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBCbHVlcHJpbnRTaW11bGF0aW9uO1xuICBwcml2YXRlIGNiITogU2NlbmVDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBncmlkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRvcG9HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHlkcm9HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmVhY29uR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgaHlkcm9TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc29sYXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZWNvU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRyZWRnZXJTcHJpdGVzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcblxuICBwcml2YXRlIG1hcExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGNyaXNpc0xhYmVscyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4oKTtcblxuICBwcml2YXRlIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgbWlzdFB1ZmZzOiBNaXN0UHVmZltdID0gW107XG5cbiAgLy8gQ29tcHV0ZWQgbWFwIGxheW91dCByZWN0IGluc2lkZSB2aWV3cG9ydCAoY2xlYXJzIHRvcCBIVUQgJiBib3R0b20gY29udHJvbHMpXG4gIHByaXZhdGUgbWFwWCA9IDA7XG4gIHByaXZhdGUgbWFwWSA9IDA7XG4gIHByaXZhdGUgbWFwVyA9IDk2MDtcbiAgcHJpdmF0ZSBtYXBIID0gNTQwO1xuICBwcml2YXRlIGJhc2luQ3ggPSA0ODA7XG4gIHByaXZhdGUgYmFzaW5DeSA9IDI3MDtcbiAgcHJpdmF0ZSBiYXNpblJ4ID0gMjYwO1xuICBwcml2YXRlIGJhc2luUnkgPSAxNTU7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0JsdWVwcmludFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kKHNpbTogQmx1ZXByaW50U2ltdWxhdGlvbiwgY2I6IFNjZW5lQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5jYiA9IGNiO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkcmVkZ2VyJywgJ2Fzc2V0cy9zcHJpdGVzL2RyZWRnZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoeWRyb19pbnRha2UnLCAnYXNzZXRzL3Nwcml0ZXMvaHlkcm9faW50YWtlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc29sYXJfc3Vic3RhdGlvbicsICdhc3NldHMvc3ByaXRlcy9zb2xhcl9zdWJzdGF0aW9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZWNvX3N0YXRpb24nLCAnYXNzZXRzL3Nwcml0ZXMvZWNvX3N0YXRpb24ucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzA2MTUyOScpO1xuICAgIHRoaXMuZHJlZGdlclNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmNyaXNpc0xhYmVscy5jbGVhcigpO1xuICAgIHRoaXMubWFwTGFiZWxzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcblxuICAgIC8vIFNlZWQgZ2VudGxlIGV2YXBvcmF0aW9uIG1pc3QgcHVmZnNcbiAgICB0aGlzLm1pc3RQdWZmcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gMTgpICogTWF0aC5QSSAqIDIgKyAoaSAlIDMpICogMC40O1xuICAgICAgY29uc3QgciA9IDAuMTUgKyAoKGkgKiAwLjIzKSAlIDAuNjUpO1xuICAgICAgdGhpcy5taXN0UHVmZnMucHVzaCh7XG4gICAgICAgIG54OiBNYXRoLmNvcyhhKSAqIHIsXG4gICAgICAgIG55OiBNYXRoLnNpbihhKSAqIHIgKiAwLjcyLFxuICAgICAgICBwaGFzZTogKGkgKiAwLjM3KSAlIDEsXG4gICAgICAgIHNwZWVkOiAwLjE4ICsgKGkgJSA0KSAqIDAuMDQsXG4gICAgICAgIHJhZGl1czogMTAgKyAoaSAlIDUpICogNCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEdyYXBoaWNzIGxheWVycyBiYWNrLXRvLWZyb250XG4gICAgdGhpcy5ncmlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLnRvcG9HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuaHlkcm9HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmJlYWNvbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gQ29yZSBpbmZyYXN0cnVjdHVyZSByYXN0ZXIgc3ByaXRlc1xuICAgIHRoaXMuaHlkcm9TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaHlkcm9faW50YWtlJykuc2V0RGVwdGgoOCkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnNvbGFyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NvbGFyX3N1YnN0YXRpb24nKS5zZXREZXB0aCg4KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuZWNvU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Vjb19zdGF0aW9uJykuc2V0RGVwdGgoOCkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIFRvcG9ncmFwaGljIGJsdWVwcmludCBtYXAgbGFiZWxzXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDYsIDIxLCA0MSwgMC43MiknLFxuICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgfTtcbiAgICB0aGlzLm1hcExhYmVscyA9IFtcbiAgICAgIHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NFQS1MRVZFTCBJTlRBS0UgQ0FOQUwnLCBsYWJlbFN0eWxlKS5zZXREZXB0aCgxNCkuc2V0T3JpZ2luKDAuNSwgMCksXG4gICAgICB0aGlzLmFkZC50ZXh0KDAsIDAsICdIVkRDIFNPTEFSIEFSUkFZJywgbGFiZWxTdHlsZSkuc2V0RGVwdGgoMTQpLnNldE9yaWdpbigwLjUsIDApLFxuICAgICAgdGhpcy5hZGQudGV4dCgwLCAwLCAnRUNPIEJVRkZFUiBTQU5DVFVBUlknLCBsYWJlbFN0eWxlKS5zZXREZXB0aCgxNCkuc2V0T3JpZ2luKDAuNSwgMCksXG4gICAgICB0aGlzLmFkZC50ZXh0KDAsIDAsICctMTMzbSBERVBSRVNTSU9OIEJBU0lOJywge1xuICAgICAgICAuLi5sYWJlbFN0eWxlLFxuICAgICAgICBjb2xvcjogJyNiYWU2ZmQnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgfSkuc2V0RGVwdGgoMTQpLnNldE9yaWdpbigwLjUsIDAuNSksXG4gICAgXTtcblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gb24gbWFwIChjbGljayBzYWx0IGNydXN0cyBvciBjcmlzaXMgYmVhY29ucylcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5jYj8ub25GaXJzdFBvaW50ZXIoKTtcbiAgICAgIGlmICghdGhpcy5zaW0gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuaGFuZGxlTWFwQ2xpY2socG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51cGRhdGVMYXlvdXQoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLnVwZGF0ZUxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3blNjcnViQnVyc3Qobng6IG51bWJlciwgbnk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuYmFzaW5Ub1NjcmVlbihueCwgbnkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgOTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMjUgKyBNYXRoLnJhbmRvbSgpICogNTU7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogcG9zLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgeTogcG9zLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgbWF4TGlmZTogMC42LFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyAweGZiYmYyNCA6IDB4ZTBmMmZlLFxuICAgICAgICBzaXplOiBpICUgMyA9PT0gMCA/IDIuNiA6IDIuMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IGNvbXBhY3RQaG9uZSA9IHcgPD0gODYwICYmIGggPD0gNDYwO1xuICAgIGNvbnN0IHRvcFJlc2VydmUgPSBjb21wYWN0UGhvbmUgPyA1OCA6IHcgPD0gOTYwID8gMTE2IDogODY7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IGNvbXBhY3RQaG9uZSA/IDU0IDogdyA8PSA5NjAgPyAxMjQgOiAxMDQ7XG4gICAgY29uc3Qgc2lkZVBhZCA9IGNvbXBhY3RQaG9uZSA/IDEyIDogMjQ7XG5cbiAgICB0aGlzLm1hcFggPSBzaWRlUGFkO1xuICAgIHRoaXMubWFwWSA9IHRvcFJlc2VydmU7XG4gICAgdGhpcy5tYXBXID0gTWF0aC5tYXgoMzAwLCB3IC0gc2lkZVBhZCAqIDIpO1xuICAgIHRoaXMubWFwSCA9IE1hdGgubWF4KDE4MCwgaCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcblxuICAgIHRoaXMuYmFzaW5DeCA9IHRoaXMubWFwWCArIHRoaXMubWFwVyAqIDAuNTI7XG4gICAgdGhpcy5iYXNpbkN5ID0gdGhpcy5tYXBZICsgdGhpcy5tYXBIICogMC41MjtcbiAgICB0aGlzLmJhc2luUnggPSBNYXRoLm1pbih0aGlzLm1hcFcgKiAwLjMxLCB0aGlzLm1hcEggKiAwLjYyKTtcbiAgICB0aGlzLmJhc2luUnkgPSBNYXRoLm1pbih0aGlzLm1hcEggKiAwLjM4LCB0aGlzLmJhc2luUnggKiAwLjYyKTtcblxuICAgIC8vIFBvc2l0aW9uIGluZnJhc3RydWN0dXJlIHNwcml0ZXNcbiAgICBjb25zdCBzcHJpdGVTY2FsZSA9IE1hdGgubWF4KDAuMjIsIE1hdGgubWluKDAuNDIsIHRoaXMubWFwSCAvIDEyODApKTtcbiAgICB0aGlzLmh5ZHJvU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5tYXBYICsgdGhpcy5tYXBXICogMC4xNCwgdGhpcy5iYXNpbkN5KVxuICAgICAgLnNldFNjYWxlKHNwcml0ZVNjYWxlKTtcbiAgICB0aGlzLnNvbGFyU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5tYXBYICsgdGhpcy5tYXBXICogMC44MiwgdGhpcy5tYXBZICsgdGhpcy5tYXBIICogMC4yOClcbiAgICAgIC5zZXRTY2FsZShzcHJpdGVTY2FsZSAqIDEuMDUpO1xuICAgIHRoaXMuZWNvU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5tYXBYICsgdGhpcy5tYXBXICogMC44MCwgdGhpcy5tYXBZICsgdGhpcy5tYXBIICogMC43NilcbiAgICAgIC5zZXRTY2FsZShzcHJpdGVTY2FsZSAqIDAuOTIpO1xuXG4gICAgLy8gUG9zaXRpb24gYmx1ZXByaW50IG1hcCBsYWJlbHMgY2xlYW5seSB1bmRlciBlYWNoIGZhY2lsaXR5XG4gICAgY29uc3QgbGFiZWxPZmZzZXQgPSAxMjggKiBzcHJpdGVTY2FsZSArIDY7XG4gICAgaWYgKHRoaXMubWFwTGFiZWxzLmxlbmd0aCA+PSA0KSB7XG4gICAgICB0aGlzLm1hcExhYmVsc1swXS5zZXRQb3NpdGlvbih0aGlzLmh5ZHJvU3ByaXRlLngsIHRoaXMuaHlkcm9TcHJpdGUueSArIGxhYmVsT2Zmc2V0KTtcbiAgICAgIHRoaXMubWFwTGFiZWxzWzFdLnNldFBvc2l0aW9uKHRoaXMuc29sYXJTcHJpdGUueCwgdGhpcy5zb2xhclNwcml0ZS55ICsgbGFiZWxPZmZzZXQpO1xuICAgICAgdGhpcy5tYXBMYWJlbHNbMl0uc2V0UG9zaXRpb24odGhpcy5lY29TcHJpdGUueCwgdGhpcy5lY29TcHJpdGUueSArIGxhYmVsT2Zmc2V0ICogMC44NSk7XG4gICAgICB0aGlzLm1hcExhYmVsc1szXS5zZXRQb3NpdGlvbih0aGlzLmJhc2luQ3gsIHRoaXMuYmFzaW5DeSAtIHRoaXMuYmFzaW5SeSAtIDE0KTtcbiAgICAgIGNvbnN0IGRlcHRoU3RyID0gdGhpcy5zaW1cbiAgICAgICAgPyBgLSR7dGhpcy5zaW0uc2NlbmFyaW8uYmFzaW5EZXB0aE1ldGVyc31tICR7dGhpcy5zaW0uc2NlbmFyaW8ubmFtZS50b1VwcGVyQ2FzZSgpfWBcbiAgICAgICAgOiAnLTEzM20gREVQUkVTU0lPTiBCQVNJTic7XG4gICAgICB0aGlzLm1hcExhYmVsc1szXS5zZXRUZXh0KGRlcHRoU3RyKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdTdGF0aWNCbHVlcHJpbnRHcmlkKCk7XG4gIH1cblxuICBwcml2YXRlIGJhc2luVG9TY3JlZW4obng6IG51bWJlciwgbnk6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuYmFzaW5DeCArIG54ICogdGhpcy5iYXNpblJ4LFxuICAgICAgeTogdGhpcy5iYXNpbkN5ICsgbnkgKiB0aGlzLmJhc2luUnksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTWFwQ2xpY2socHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIDEuIENoZWNrIGZsYXNoaW5nIHJlZCBjcmlzaXMgYmVhY29ucyBmaXJzdCAoaGlnaCBwcmlvcml0eSwgZ2VuZXJvdXMgNDJweCBoaXQgcmFkaXVzKVxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnNpbS5hY3RpdmVDcmlzZXMpIHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5tYXBYICsgYy54ICogdGhpcy5tYXBXO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLm1hcFkgKyBjLnkgKiB0aGlzLm1hcEg7XG4gICAgICBpZiAoTWF0aC5oeXBvdChweCAtIGN4LCBweSAtIGN5KSA8PSA0NCkge1xuICAgICAgICB0aGlzLmNiLm9uU2VsZWN0Q3Jpc2lzKGMpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hlY2sgc2FsdCBjcnVzdCBwYXRjaGVzIGluc2lkZSB0aGUgYmFzaW5cbiAgICBsZXQgY2xvc2VzdDogU2FsdFBhdGNoIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc2ltLnNhbHRQYXRjaGVzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmJhc2luVG9TY3JlZW4ocC5ueCwgcC5ueSk7XG4gICAgICBjb25zdCBoaXRSID0gTWF0aC5tYXgoMzAsIHAucmFkaXVzICogdGhpcy5iYXNpblJ4ICsgMTYpO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QocHggLSBwb3MueCwgcHkgLSBwb3MueSk7XG4gICAgICBpZiAoZCA8PSBoaXRSICYmIGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGNsb3Nlc3QgPSBwO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoY2xvc2VzdCkge1xuICAgICAgdGhpcy5jYi5vblNlbGVjdFNhbHRQYXRjaChjbG9zZXN0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGF0aWNCbHVlcHJpbnRHcmlkKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdyaWRHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIFN1YnRsZSBtaW5vciBncmlkXG4gICAgY29uc3QgbWlub3JTdGVwID0gMzI7XG4gICAgZy5saW5lU3R5bGUoMSwgMHgxZTRiN2EsIDAuMjQpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gbWlub3JTdGVwKSB7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgsIDAsIHgsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8PSBoOyB5ICs9IG1pbm9yU3RlcCkge1xuICAgICAgZy5saW5lQmV0d2VlbigwLCB5LCB3LCB5KTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCBtYWpvciBibHVlcHJpbnQgZ3JpZFxuICAgIGNvbnN0IG1ham9yU3RlcCA9IDEyODtcbiAgICBnLmxpbmVTdHlsZSgxLCAweDM4YmRmOCwgMC4yMik7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSBtYWpvclN0ZXApIHtcbiAgICAgIGcubGluZUJldHdlZW4oeCwgMCwgeCwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IGg7IHkgKz0gbWFqb3JTdGVwKSB7XG4gICAgICBnLmxpbmVCZXR3ZWVuKDAsIHksIHcsIHkpO1xuICAgIH1cblxuICAgIC8vIE91dGVyIGJsdWVwcmludCBkcmFmdGluZyBib3JkZXIgd2l0aCBjb3JuZXIgcmVnaXN0cmF0aW9uIHRpY2tzXG4gICAgZy5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC4zNSk7XG4gICAgZy5zdHJva2VSZWN0KHRoaXMubWFwWCwgdGhpcy5tYXBZLCB0aGlzLm1hcFcsIHRoaXMubWFwSCk7XG5cbiAgICAvLyBDb21wYXNzIHJvc2UgaW4gdG9wLWxlZnQgb2YgZHJhZnRpbmcgZnJhbWVcbiAgICBjb25zdCBjclggPSB0aGlzLm1hcFggKyAzNDtcbiAgICBjb25zdCBjclkgPSB0aGlzLm1hcFkgKyAzNDtcbiAgICBnLmxpbmVTdHlsZSgxLjIsIDB4N2RkM2ZjLCAwLjU1KTtcbiAgICBnLnN0cm9rZUNpcmNsZShjclgsIGNyWSwgMTYpO1xuICAgIGcubGluZUJldHdlZW4oY3JYLCBjclkgLSAyMSwgY3JYLCBjclkgKyAyMSk7XG4gICAgZy5saW5lQmV0d2VlbihjclggLSAyMSwgY3JZLCBjclggKyAyMSwgY3JZKTtcbiAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMC44NSk7XG4gICAgZy5maWxsVHJpYW5nbGUoY3JYLCBjclkgLSAyMCwgY3JYIC0gNCwgY3JZIC0gNiwgY3JYICsgNCwgY3JZIC0gNik7XG5cbiAgICAvLyBCbHVlcHJpbnQgc2NhbGUgYmFyIGluIGJvdHRvbS1sZWZ0IG9mIGRyYWZ0aW5nIGZyYW1lXG4gICAgY29uc3Qgc2JYID0gdGhpcy5tYXBYICsgMTg7XG4gICAgY29uc3Qgc2JZID0gdGhpcy5tYXBZICsgdGhpcy5tYXBIIC0gMTg7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDdkZDNmYywgMC42NSk7XG4gICAgZy5saW5lQmV0d2VlbihzYlgsIHNiWSwgc2JYICsgOTYsIHNiWSk7XG4gICAgZy5saW5lQmV0d2VlbihzYlgsIHNiWSAtIDUsIHNiWCwgc2JZICsgMik7XG4gICAgZy5saW5lQmV0d2VlbihzYlggKyA0OCwgc2JZIC0gNCwgc2JYICsgNDgsIHNiWSArIDIpO1xuICAgIGcubGluZUJldHdlZW4oc2JYICsgOTYsIHNiWSAtIDUsIHNiWCArIDk2LCBzYlkgKyAyKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIC8vIEtlZXAgYmFzaW4gZGVwdGggbGFiZWwgc3luY2VkIGlmIHNjZW5hcmlvIGNoYW5nZWRcbiAgICBpZiAodGhpcy5tYXBMYWJlbHNbM10pIHtcbiAgICAgIHRoaXMubWFwTGFiZWxzWzNdLnNldFRleHQoXG4gICAgICAgIGAtJHt0aGlzLnNpbS5zY2VuYXJpby5iYXNpbkRlcHRoTWV0ZXJzfW0gJHt0aGlzLnNpbS5zY2VuYXJpby5uYW1lLnRvVXBwZXJDYXNlKCl9YFxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdUb3BvZ3JhcGh5QW5kSHlkcm9sb2d5KGR0KTtcbiAgICB0aGlzLnN5bmNBbmREcmF3RHJlZGdlcnMoKTtcbiAgICB0aGlzLmRyYXdFZmZlY3RzQW5kU3BhcmtzKGR0KTtcbiAgICB0aGlzLmRyYXdDcmlzaXNCZWFjb25zKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUb3BvZ3JhcGh5QW5kSHlkcm9sb2d5KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5zaW0uZWxhcHNlZFNlYztcbiAgICBjb25zdCB0b3BvID0gdGhpcy50b3BvR2Z4O1xuICAgIGNvbnN0IGh5ZHJvID0gdGhpcy5oeWRyb0dmeDtcbiAgICB0b3BvLmNsZWFyKCk7XG4gICAgaHlkcm8uY2xlYXIoKTtcblxuICAgIGNvbnN0IGN4ID0gdGhpcy5iYXNpbkN4O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5iYXNpbkN5O1xuICAgIGNvbnN0IHJ4ID0gdGhpcy5iYXNpblJ4O1xuICAgIGNvbnN0IHJ5ID0gdGhpcy5iYXNpblJ5O1xuXG4gICAgLy8gMS4gQ29uY2VudHJpYyB0b3BvZ3JhcGhpYyBlbGV2YXRpb24gY29udG91ciByaW5ncyAoZGVzZXJ0IHBsYXRlYXUgLT4gZGVlcCBkZXByZXNzaW9uKVxuICAgIGNvbnN0IHJpbmdzID0gW1xuICAgICAgeyBzY2FsZTogMS4zMiwgZmlsbDogMHgwYzI0NDAsIHN0cm9rZTogMHgzOGJkZjgsIGFscGhhOiAwLjI2IH0sXG4gICAgICB7IHNjYWxlOiAxLjE4LCBmaWxsOiAweDBlMmE0YSwgc3Ryb2tlOiAweDM4YmRmOCwgYWxwaGE6IDAuMzQgfSxcbiAgICAgIHsgc2NhbGU6IDEuMDQsIGZpbGw6IDB4MTAzMTU2LCBzdHJva2U6IDB4N2RkM2ZjLCBhbHBoYTogMC40NSB9LFxuICAgICAgeyBzY2FsZTogMC44OCwgZmlsbDogMHgwYzI4NDcsIHN0cm9rZTogMHgzOGJkZjgsIGFscGhhOiAwLjM4IH0sXG4gICAgICB7IHNjYWxlOiAwLjY4LCBmaWxsOiAweDA5MjAzYSwgc3Ryb2tlOiAweDM4YmRmOCwgYWxwaGE6IDAuMzIgfSxcbiAgICAgIHsgc2NhbGU6IDAuNDQsIGZpbGw6IDB4MDcxOTJmLCBzdHJva2U6IDB4MzhiZGY4LCBhbHBoYTogMC4yOCB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgcmluZ3MpIHtcbiAgICAgIHRvcG8uZmlsbFN0eWxlKHIuZmlsbCwgMC43Mik7XG4gICAgICB0b3BvLmxpbmVTdHlsZSgxLjIsIHIuc3Ryb2tlLCByLmFscGhhKTtcbiAgICAgIHRoaXMuc3Ryb2tlT3JnYW5pY0VsbGlwc2UodG9wbywgY3gsIGN5LCByeCAqIHIuc2NhbGUsIHJ5ICogci5zY2FsZSwgdHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gMi4gRWNvIEJ1ZmZlciBab25lIGVtZXJhbGQgaGFsbyBhcm91bmQgYmFzaW4gcmltIChzY2FsZXMgd2l0aCBlY29CdWZmZXIgc2xpZGVyKVxuICAgIGNvbnN0IGVjb05vcm0gPSB0aGlzLnNpbS5wYXJhbXMuZWNvQnVmZmVyIC8gMTAwO1xuICAgIGlmIChlY29Ob3JtID4gMC4wNSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjc1ICsgMC4yNSAqIE1hdGguc2luKHQgKiAyLjIpO1xuICAgICAgdG9wby5saW5lU3R5bGUoMi41ICsgZWNvTm9ybSAqIDQsIDB4MzRkMzk5LCAoMC4xOCArIGVjb05vcm0gKiAwLjMyKSAqIHB1bHNlKTtcbiAgICAgIHRoaXMuc3Ryb2tlT3JnYW5pY0VsbGlwc2UodG9wbywgY3gsIGN5LCByeCAqIDEuMTEsIHJ5ICogMS4xMSwgZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDMuIFNlYS1MZXZlbCBJbnRha2UgQ2FuYWwgY2hhbm5lbCBmcm9tIGxlZnQgZWRnZSAtPiBIeWRybyBJbnRha2UgLT4gQmFzaW5cbiAgICBjb25zdCBjYW5hbFkgPSBjeTtcbiAgICBjb25zdCBjYW5hbEggPSBNYXRoLm1heCgxOCwgcnkgKiAwLjE3KTtcbiAgICBjb25zdCBjYW5hbFN0YXJ0WCA9IHRoaXMubWFwWDtcbiAgICBjb25zdCBjYW5hbEVuZFggPSBjeCAtIHJ4ICogMC44MjtcblxuICAgIGh5ZHJvLmZpbGxTdHlsZSgweDBiM2I2NiwgMC45Mik7XG4gICAgaHlkcm8uZmlsbFJlY3QoY2FuYWxTdGFydFgsIGNhbmFsWSAtIGNhbmFsSCAvIDIsIGNhbmFsRW5kWCAtIGNhbmFsU3RhcnRYLCBjYW5hbEgpO1xuICAgIGh5ZHJvLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC44NSk7XG4gICAgaHlkcm8ubGluZUJldHdlZW4oY2FuYWxTdGFydFgsIGNhbmFsWSAtIGNhbmFsSCAvIDIsIGNhbmFsRW5kWCwgY2FuYWxZIC0gY2FuYWxIIC8gMik7XG4gICAgaHlkcm8ubGluZUJldHdlZW4oY2FuYWxTdGFydFgsIGNhbmFsWSArIGNhbmFsSCAvIDIsIGNhbmFsRW5kWCwgY2FuYWxZICsgY2FuYWxIIC8gMik7XG5cbiAgICAvLyBBbmltYXRlZCBmbG93aW5nIHdhdGVyIGNoZXZyb25zIGluc2lkZSB0aGUgaW50YWtlIGNhbmFsXG4gICAgY29uc3QgZmxvd1NwZWVkID0gMzUgKyB0aGlzLnNpbS5wYXJhbXMuaW50YWtlRmxvdyAqIDEuMjU7XG4gICAgY29uc3QgY2hldnJvblNwYWNpbmcgPSAzNDtcbiAgICBjb25zdCBvZmZzZXQgPSAodCAqIGZsb3dTcGVlZCkgJSBjaGV2cm9uU3BhY2luZztcbiAgICBoeWRyby5saW5lU3R5bGUoMiwgMHg3ZGQzZmMsIDAuOCk7XG4gICAgZm9yIChsZXQgeCA9IGNhbmFsU3RhcnRYICsgb2Zmc2V0OyB4IDwgY2FuYWxFbmRYIC0gMTA7IHggKz0gY2hldnJvblNwYWNpbmcpIHtcbiAgICAgIGh5ZHJvLmJlZ2luUGF0aCgpO1xuICAgICAgaHlkcm8ubW92ZVRvKHggLSA2LCBjYW5hbFkgLSBjYW5hbEggKiAwLjI4KTtcbiAgICAgIGh5ZHJvLmxpbmVUbyh4ICsgNCwgY2FuYWxZKTtcbiAgICAgIGh5ZHJvLmxpbmVUbyh4IC0gNiwgY2FuYWxZICsgY2FuYWxIICogMC4yOCk7XG4gICAgICBoeWRyby5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gNC4gRmxvb2RlZCBCYXNpbiBIeWRyb2xvZ3kgV2F0ZXIgRmlsbCAoZXhwYW5kcyB3aXRoIGJhc2luRmlsbClcbiAgICBjb25zdCBmaWxsU2NhbGUgPSAwLjQ1ICsgdGhpcy5zaW0ubWV0cmljcy5iYXNpbkZpbGwgKiAwLjU0O1xuICAgIGh5ZHJvLmZpbGxTdHlsZSgweDAyODRjNywgMC40NCk7XG4gICAgaHlkcm8ubGluZVN0eWxlKDIsIDB4MmRkNGJmLCAwLjgyKTtcbiAgICB0aGlzLnN0cm9rZU9yZ2FuaWNFbGxpcHNlKGh5ZHJvLCBjeCwgY3ksIHJ4ICogZmlsbFNjYWxlLCByeSAqIGZpbGxTY2FsZSwgdHJ1ZSk7XG5cbiAgICAvLyBJbm5lciBkZWVwIGh5ZHJvIGNvcmVcbiAgICBoeWRyby5maWxsU3R5bGUoMHgwMzY5YTEsIDAuNDIpO1xuICAgIHRoaXMuc3Ryb2tlT3JnYW5pY0VsbGlwc2UoaHlkcm8sIGN4LCBjeSwgcnggKiBmaWxsU2NhbGUgKiAwLjcyLCByeSAqIGZpbGxTY2FsZSAqIDAuNzIsIHRydWUpO1xuXG4gICAgLy8gTGl2ZSB3YXRlciByaXBwbGUgY29udG91ciByaW5ncyBwdWxzaW5nIG91dHdhcmRcbiAgICBjb25zdCByaXBwbGVQaGFzZSA9ICh0ICogMC40NSkgJSAxO1xuICAgIGh5ZHJvLmxpbmVTdHlsZSgxLjIsIDB4NjdlOGY5LCAoMSAtIHJpcHBsZVBoYXNlKSAqIDAuNDIpO1xuICAgIHRoaXMuc3Ryb2tlT3JnYW5pY0VsbGlwc2UoXG4gICAgICBoeWRybyxcbiAgICAgIGN4LFxuICAgICAgY3ksXG4gICAgICByeCAqICgwLjIgKyByaXBwbGVQaGFzZSAqIGZpbGxTY2FsZSAqIDAuNzUpLFxuICAgICAgcnkgKiAoMC4yICsgcmlwcGxlUGhhc2UgKiBmaWxsU2NhbGUgKiAwLjc1KSxcbiAgICAgIGZhbHNlXG4gICAgKTtcblxuICAgIC8vIDUuIFRyYW5zY29udGluZW50YWwgSFZEQyBUcmFuc21pc3Npb24gTGluZXMgKFNvbGFyIFN1YnN0YXRpb24gLT4gR3JpZCBDb3JyaWRvcnMgJiBIeWRybyBEYW0pXG4gICAgY29uc3Qgc29sYXJOb3JtID0gdGhpcy5zaW0ucGFyYW1zLnNvbGFyR3JpZCAvIDEwMDtcbiAgICBjb25zdCBzeCA9IHRoaXMuc29sYXJTcHJpdGUueDtcbiAgICBjb25zdCBzeSA9IHRoaXMuc29sYXJTcHJpdGUueTtcbiAgICBjb25zdCBoeCA9IHRoaXMuaHlkcm9TcHJpdGUueDtcbiAgICBjb25zdCBoeSA9IHRoaXMuaHlkcm9TcHJpdGUueTtcbiAgICBjb25zdCB0b3BSaWdodFggPSB0aGlzLm1hcFggKyB0aGlzLm1hcFc7XG4gICAgY29uc3QgdG9wUmlnaHRZID0gdGhpcy5tYXBZICsgdGhpcy5tYXBIICogMC4xMjtcbiAgICBjb25zdCBtaWRSaWdodFkgPSB0aGlzLm1hcFkgKyB0aGlzLm1hcEggKiAwLjQ4O1xuXG4gICAgY29uc3QgbGluZXMgPSBbXG4gICAgICB7IHgxOiBoeCwgeTE6IGh5IC0gMjIsIHgyOiBzeCwgeTI6IHN5IH0sXG4gICAgICB7IHgxOiBzeCwgeTE6IHN5LCB4MjogdG9wUmlnaHRYLCB5MjogdG9wUmlnaHRZIH0sXG4gICAgICB7IHgxOiBzeCwgeTE6IHN5LCB4MjogdG9wUmlnaHRYLCB5MjogbWlkUmlnaHRZIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGxuIG9mIGxpbmVzKSB7XG4gICAgICBoeWRyby5saW5lU3R5bGUoMS44LCAweGZiYmYyNCwgMC4yNSArIHNvbGFyTm9ybSAqIDAuNTUpO1xuICAgICAgaHlkcm8ubGluZUJldHdlZW4obG4ueDEsIGxuLnkxLCBsbi54MiwgbG4ueTIpO1xuXG4gICAgICAvLyBBbmltYXRlZCBnb2xkZW4gSFZEQyBlbmVyZ3kgcHVsc2VzXG4gICAgICBjb25zdCBwdWxzZUNvdW50ID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZCgxICsgc29sYXJOb3JtICogMykpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdWxzZUNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgcCA9ICh0ICogKDAuMzUgKyBzb2xhck5vcm0gKiAwLjQ1KSArIGkgLyBwdWxzZUNvdW50KSAlIDE7XG4gICAgICAgIGNvbnN0IHB4ID0gUGhhc2VyLk1hdGguTGluZWFyKGxuLngxLCBsbi54MiwgcCk7XG4gICAgICAgIGNvbnN0IHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKGxuLnkxLCBsbi55MiwgcCk7XG4gICAgICAgIGh5ZHJvLmZpbGxTdHlsZSgweGZkZTY4YSwgMC44NSk7XG4gICAgICAgIGh5ZHJvLmZpbGxDaXJjbGUocHgsIHB5LCAyLjUgKyBzb2xhck5vcm0gKiAxLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIFNhbHQgQ3J1c3QgUGF0Y2hlcyBpbnNpZGUgdGhlIGJhc2luIChjbGlja2FibGUgY3J5c3RhbGxpbmUgcG9seWdvbnMpXG4gICAgZm9yIChjb25zdCBwYXRjaCBvZiB0aGlzLnNpbS5zYWx0UGF0Y2hlcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5iYXNpblRvU2NyZWVuKHBhdGNoLm54LCBwYXRjaC5ueSk7XG4gICAgICBjb25zdCBwciA9IE1hdGgubWF4KDEwLCBwYXRjaC5yYWRpdXMgKiByeCk7XG4gICAgICBjb25zdCBhbHBoYSA9IDAuNDIgKyBwYXRjaC50aGlja25lc3MgKiAwLjUyO1xuXG4gICAgICAvLyBTdWJ0bGUgd2FybmluZyBvdXRsaW5lIGlmIHRoaWNrXG4gICAgICBpZiAocGF0Y2gudGhpY2tuZXNzID4gMC43KSB7XG4gICAgICAgIGh5ZHJvLmxpbmVTdHlsZSgxLjgsIDB4ZmJiZjI0LCAwLjY1KTtcbiAgICAgICAgaHlkcm8uc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcHIgKyA0KTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3J5c3RhbGxpbmUgc2FsdCBjcnVzdCBwb2x5Z29uXG4gICAgICBoeWRyby5maWxsU3R5bGUoMHhlMGYyZmUsIGFscGhhKTtcbiAgICAgIGh5ZHJvLmxpbmVTdHlsZSgxLjUsIDB4ZmZmZmZmLCAwLjg1KTtcbiAgICAgIGh5ZHJvLmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3QgdmVydHMgPSA3O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gdmVydHM7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgLyB2ZXJ0cykgKiBNYXRoLlBJICogMiArIHBhdGNoLmlkICogMC43O1xuICAgICAgICBjb25zdCBqYWcgPSAwLjc2ICsgMC4zNCAqIE1hdGguc2luKGkgKiAyLjUgKyBwYXRjaC5pZCk7XG4gICAgICAgIGNvbnN0IHZ4ID0gcG9zLnggKyBNYXRoLmNvcyhhKSAqIHByICogamFnO1xuICAgICAgICBjb25zdCB2eSA9IHBvcy55ICsgTWF0aC5zaW4oYSkgKiBwciAqIDAuNzQgKiBqYWc7XG4gICAgICAgIGlmIChpID09PSAwKSBoeWRyby5tb3ZlVG8odngsIHZ5KTtcbiAgICAgICAgZWxzZSBoeWRyby5saW5lVG8odngsIHZ5KTtcbiAgICAgIH1cbiAgICAgIGh5ZHJvLmNsb3NlUGF0aCgpO1xuICAgICAgaHlkcm8uZmlsbFBhdGgoKTtcbiAgICAgIGh5ZHJvLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gSW5uZXIgYnJpZ2h0IGNyeXN0YWwgY29yZVxuICAgICAgaHlkcm8uZmlsbFN0eWxlKDB4ZmZmZmZmLCBhbHBoYSAqIDAuNyk7XG4gICAgICBoeWRyby5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcHIgKiAwLjM0KTtcbiAgICB9XG5cbiAgICAvLyA3LiBHZW50bGUgcmlzaW5nIGV2YXBvcmF0aW9uIG1pc3QgcHVmZnNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5taXN0UHVmZnMpIHtcbiAgICAgIG0ucGhhc2UgPSAobS5waGFzZSArIGR0ICogbS5zcGVlZCAqIHRoaXMuc2ltLm1ldHJpY3MuZXZhcG9yYXRpb25SYXRlKSAlIDE7XG4gICAgICBjb25zdCBiYXNlID0gdGhpcy5iYXNpblRvU2NyZWVuKG0ubngsIG0ubnkpO1xuICAgICAgY29uc3QgbGlmdFkgPSBiYXNlLnkgLSBtLnBoYXNlICogMjY7XG4gICAgICBjb25zdCBhID0gTWF0aC5zaW4obS5waGFzZSAqIE1hdGguUEkpICogMC4xNiAqIHRoaXMuc2ltLm1ldHJpY3MuZXZhcG9yYXRpb25SYXRlO1xuICAgICAgaHlkcm8uZmlsbFN0eWxlKDB4YmFlNmZkLCBhKTtcbiAgICAgIGh5ZHJvLmZpbGxDaXJjbGUoYmFzZS54LCBsaWZ0WSwgbS5yYWRpdXMgKiAoMC43ICsgbS5waGFzZSAqIDAuNikpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlT3JnYW5pY0VsbGlwc2UoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByeDogbnVtYmVyLFxuICAgIHJ5OiBudW1iZXIsXG4gICAgZmlsbDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IDQwO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gc3RlcHMpICogTWF0aC5QSSAqIDI7XG4gICAgICAvLyBTdWJ0bGUgdG9wb2dyYXBoaWMgY29udG91ciB1bmR1bGF0aW9uXG4gICAgICBjb25zdCB3b2JibGUgPSAxICsgMC4wNDUgKiBNYXRoLnNpbihhICogMyArIDAuNikgKyAwLjAyNSAqIE1hdGguY29zKGEgKiA1IC0gMC40KTtcbiAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKGEpICogcnggKiB3b2JibGU7XG4gICAgICBjb25zdCB5ID0gY3kgKyBNYXRoLnNpbihhKSAqIHJ5ICogd29iYmxlO1xuICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBnLmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBpZiAoZmlsbCkgZy5maWxsUGF0aCgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQW5kRHJhd0RyZWRnZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGNvbnN0IGRyZWRnZXJTY2FsZSA9IE1hdGgubWF4KDAuMTYsIE1hdGgubWluKDAuMjgsIHRoaXMubWFwSCAvIDIwMDApKTtcblxuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLnNpbS5kcmVkZ2Vycykge1xuICAgICAgYWN0aXZlSWRzLmFkZChkLmlkKTtcbiAgICAgIGxldCBzcCA9IHRoaXMuZHJlZGdlclNwcml0ZXMuZ2V0KGQuaWQpO1xuICAgICAgaWYgKCFzcCkge1xuICAgICAgICBzcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkcmVkZ2VyJykuc2V0RGVwdGgoMTApLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICAgIHRoaXMuZHJlZGdlclNwcml0ZXMuc2V0KGQuaWQsIHNwKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuYmFzaW5Ub1NjcmVlbihkLm54LCBkLm55KTtcbiAgICAgIHNwLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICBzcC5zZXRSb3RhdGlvbihkLmFuZ2xlKTtcbiAgICAgIHNwLnNldFNjYWxlKGRyZWRnZXJTY2FsZSk7XG5cbiAgICAgIC8vIERyYXcgd2FrZSAmIHRhcmdldCBsaW5lIG9uIGZ4R2Z4XG4gICAgICBpZiAoZC50YXJnZXRQYXRjaElkICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuc2ltLnNhbHRQYXRjaGVzLmZpbmQoKHApID0+IHAuaWQgPT09IGQudGFyZ2V0UGF0Y2hJZCk7XG4gICAgICAgIGlmICh0YXJnZXQpIHtcbiAgICAgICAgICBjb25zdCB0cG9zID0gdGhpcy5iYXNpblRvU2NyZWVuKHRhcmdldC5ueCwgdGFyZ2V0Lm55KTtcbiAgICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgxLjIsIDB4MzhiZGY4LCBkLm1hbnVhbFRhcmdldElkID8gMC42NSA6IDAuMjUpO1xuICAgICAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4ocG9zLngsIHBvcy55LCB0cG9zLngsIHRwb3MueSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQWN0aXZlIHNjcnViYmluZyByaW5nIGdsb3cgYXQgYm93XG4gICAgICBpZiAoZC5zY3J1YmJpbmcpIHtcbiAgICAgICAgY29uc3QgYm93WCA9IHBvcy54ICsgTWF0aC5jb3MoZC5hbmdsZSkgKiAoMTEwICogZHJlZGdlclNjYWxlKTtcbiAgICAgICAgY29uc3QgYm93WSA9IHBvcy55ICsgTWF0aC5zaW4oZC5hbmdsZSkgKiAoMTEwICogZHJlZGdlclNjYWxlKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMiwgMHhmYmJmMjQsIDAuODUpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShib3dYLCBib3dZLCA3ICsgTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZFNlYyAqIDI0KSAqIDIuNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVtb3ZlIHJldGlyZWQgZHJlZGdlciBzcHJpdGVzXG4gICAgZm9yIChjb25zdCBbaWQsIHNwXSBvZiB0aGlzLmRyZWRnZXJTcHJpdGVzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICBzcC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZHJlZGdlclNwcml0ZXMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdFZmZlY3RzQW5kU3BhcmtzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBSZWRyYXcgZHJlZGdlciBsaW5lcyAmIGJvdyBhcmNzIGNsZWFubHkgYWZ0ZXIgY2xlYXJcbiAgICBjb25zdCBkcmVkZ2VyU2NhbGUgPSBNYXRoLm1heCgwLjE2LCBNYXRoLm1pbigwLjI4LCB0aGlzLm1hcEggLyAyMDAwKSk7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuc2ltLmRyZWRnZXJzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmJhc2luVG9TY3JlZW4oZC5ueCwgZC5ueSk7XG4gICAgICBpZiAoZC50YXJnZXRQYXRjaElkICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuc2ltLnNhbHRQYXRjaGVzLmZpbmQoKHApID0+IHAuaWQgPT09IGQudGFyZ2V0UGF0Y2hJZCk7XG4gICAgICAgIGlmICh0YXJnZXQpIHtcbiAgICAgICAgICBjb25zdCB0cG9zID0gdGhpcy5iYXNpblRvU2NyZWVuKHRhcmdldC5ueCwgdGFyZ2V0Lm55KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLjMsIGQubWFudWFsVGFyZ2V0SWQgPyAweGZiYmYyNCA6IDB4MzhiZGY4LCBkLm1hbnVhbFRhcmdldElkID8gMC43MiA6IDAuMjgpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4ocG9zLngsIHBvcy55LCB0cG9zLngsIHRwb3MueSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChkLnNjcnViYmluZykge1xuICAgICAgICBjb25zdCBib3dYID0gcG9zLnggKyBNYXRoLmNvcyhkLmFuZ2xlKSAqICgxMDggKiBkcmVkZ2VyU2NhbGUpO1xuICAgICAgICBjb25zdCBib3dZID0gcG9zLnkgKyBNYXRoLnNpbihkLmFuZ2xlKSAqICgxMDggKiBkcmVkZ2VyU2NhbGUpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGZiYmYyNCwgMC44OCk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKGJvd1gsIGJvd1ksIDYgKyBNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkU2VjICogMjgpICogMi41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgJiByZW5kZXIgc2NydWJiaW5nIHNwYXJrcy9zcHJheVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy5saWZlIC09IGR0O1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgZy5maWxsU3R5bGUocy5jb2xvciwgYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocy54LCBzLnksIHMuc2l6ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q3Jpc2lzQmVhY29ucygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iZWFjb25HZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgYWN0aXZlVWlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGNvbnN0IHQgPSB0aGlzLnNpbS5lbGFwc2VkU2VjO1xuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuc2ltLmFjdGl2ZUNyaXNlcykge1xuICAgICAgYWN0aXZlVWlkcy5hZGQoYy51aWQpO1xuICAgICAgY29uc3QgeCA9IHRoaXMubWFwWCArIGMueCAqIHRoaXMubWFwVztcbiAgICAgIGNvbnN0IHkgPSB0aGlzLm1hcFkgKyBjLnkgKiB0aGlzLm1hcEg7XG5cbiAgICAgIC8vIFB1bHNpbmcgcmFkYXIgcmluZ3NcbiAgICAgIGNvbnN0IHB1bHNlMSA9ICh0ICogMS40KSAlIDE7XG4gICAgICBjb25zdCBwdWxzZTIgPSAodCAqIDEuNCArIDAuNSkgJSAxO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGVmNDQ0NCwgKDEgLSBwdWxzZTEpICogMC45KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHgsIHksIDE2ICsgcHVsc2UxICogMzQpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmODcxNzEsICgxIC0gcHVsc2UyKSAqIDAuNzUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoeCwgeSwgMTYgKyBwdWxzZTIgKiAzNCk7XG5cbiAgICAgIC8vIFNvbGlkIGZsYXNoaW5nIHJlZCB3YXJuaW5nIGJhZGdlXG4gICAgICBjb25zdCBmbGFzaCA9IDAuNzggKyAwLjIyICogTWF0aC5zaW4odCAqIDEwKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZGMyNjI2LCBmbGFzaCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmVjYWNhLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSh4LCB5LCAxOCk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh4LCB5LCAxOCk7XG5cbiAgICAgIC8vIEV4Y2xhbWF0aW9uIG1hcmsgaW5zaWRlIGJlYWNvblxuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsUmVjdCh4IC0gMiwgeSAtIDksIDQsIDExKTtcbiAgICAgIGcuZmlsbENpcmNsZSh4LCB5ICsgNywgMi4zKTtcblxuICAgICAgLy8gQ291bnRkb3duIHJpbmdcbiAgICAgIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgYy50aW1lUmVtYWluaW5nIC8gYy5tYXhUaW1lKTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmJiZjI0LCAwLjk1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyh4LCB5LCAyMywgLU1hdGguUEkgLyAyLCAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHJhdGlvLCBmYWxzZSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gTGFiZWwgcGlsbCBiZWxvdyBiZWFjb25cbiAgICAgIGxldCBsYmwgPSB0aGlzLmNyaXNpc0xhYmVscy5nZXQoYy51aWQpO1xuICAgICAgaWYgKCFsYmwpIHtcbiAgICAgICAgbGJsID0gdGhpcy5hZGQudGV4dCh4LCB5ICsgMjgsIGBBTEVSVDogJHtjLnRlbXBsYXRlLnpvbmVMYWJlbH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmVmMmYyJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDE4NSwgMjgsIDI4LCAwLjkyKScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAzIH0sXG4gICAgICAgIH0pLnNldERlcHRoKDE5KS5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICAgICAgdGhpcy5jcmlzaXNMYWJlbHMuc2V0KGMudWlkLCBsYmwpO1xuICAgICAgfVxuICAgICAgbGJsLnNldFBvc2l0aW9uKHgsIHkgKyAyOCk7XG4gICAgfVxuXG4gICAgLy8gQ2xlYW51cCByZXNvbHZlZCBjcmlzaXMgbGFiZWxzXG4gICAgZm9yIChjb25zdCBbdWlkLCBsYmxdIG9mIHRoaXMuY3Jpc2lzTGFiZWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVVaWRzLmhhcyh1aWQpKSB7XG4gICAgICAgIGxibC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY3Jpc2lzTGFiZWxzLmRlbGV0ZSh1aWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIENvbmNlcHRJZCxcbiAgQ3Jpc2lzVGVtcGxhdGUsXG4gIEdsb3NzYXJ5Q29uY2VwdCxcbiAgU2NlbmFyaW9Db25maWcsXG4gIFNjZW5hcmlvSWQsXG4gIFR1dG9yaWFsU3RlcCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTQ0VOQVJJT1M6IFJlY29yZDxTY2VuYXJpb0lkLCBTY2VuYXJpb0NvbmZpZz4gPSB7XG4gIHFhdHRhcmE6IHtcbiAgICBpZDogJ3FhdHRhcmEnLFxuICAgIG5hbWU6ICdRYXR0YXJhIEh5ZHJvLUJhc2luJyxcbiAgICBzaG9ydFRhZzogJy0xMzNtIERFUFJFU1NJT04nLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0NoYW5uZWwgc2Vhd2F0ZXIgODAga20gaW5sYW5kIGludG8gYSBiZWxvdy1zZWEtbGV2ZWwgZGVzZXJ0IGRlcHJlc3Npb24gZm9yIG5vbnN0b3AgaHlkcm8tZXZhcG9yYXRpb24gcG93ZXIsIHBhaXJlZCB3aXRoIGNvYXN0YWwgc29sYXIgbGluZXMuJyxcbiAgICBiYXNpbkRlcHRoTWV0ZXJzOiAxMzMsXG4gICAgY2FuYWxMZW5ndGhLbTogODAsXG4gICAgaHlkcm9Qb3RlbnRpYWxNVzogMjYwMCxcbiAgICBzb2xhclBvdGVudGlhbE1XOiAxNDUwLFxuICAgIGV2YXBTYWx0UmF0ZTogMS4wLFxuICAgIGVjb1NlbnNpdGl2aXR5OiAwLjk1LFxuICAgIGJhc2VDYXBFeEZhY3RvcjogMS4wLFxuICAgIHRhcmdldHM6IHtcbiAgICAgIG1pbkVuZXJneU1XOiAyNDAwLFxuICAgICAgbWluRWNvSGVhbHRoOiA2NSxcbiAgICAgIG1pblNhbHRDb250cm9sOiA2NSxcbiAgICAgIG1heENvc3RQZXJNV2g6IDY1LFxuICAgIH0sXG4gICAgaW5pdGlhbFBhcmFtczoge1xuICAgICAgaW50YWtlRmxvdzogNTUsXG4gICAgICBzb2xhckdyaWQ6IDQ1LFxuICAgICAgZHJlZGdlckNvdW50OiAyLFxuICAgICAgZWNvQnVmZmVyOiA1MCxcbiAgICB9LFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnUmVhbCBlbmdpbmVlcnMgc3R1ZGllZCBmbG9vZGluZyB0aGUgUWF0dGFyYSBEZXByZXNzaW9uIGZvciBvdmVyIGEgY2VudHVyeS4gRXZhcG9yYXRpb24ga2VlcHMgd2F0ZXIgZmxvd2luZyBmb3JldmVyLCBidXQgbGVmdC1iZWhpbmQgc2FsdCB3b3VsZCB0dXJuIHRoZSBsYWtlIGh5cGVyLXNhbGluZSB3aXRoaW4gZGVjYWRlcyB1bmxlc3MgYWN0aXZlbHkgbWFuYWdlZC4nLFxuICB9LFxuICBzb2xhcl9jYW5hbDoge1xuICAgIGlkOiAnc29sYXJfY2FuYWwnLFxuICAgIG5hbWU6ICdTYWhhcmEgSFZEQyBTb2xhciBDYW5hbCcsXG4gICAgc2hvcnRUYWc6ICdUUkFOU0NPTlRJTkVOVEFMJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdQYWlyIGEgc2hhbGxvd2VyIGRlc2VydCBldmFwb3JhdGlvbiBjYW5hbCB3aXRoIG1hc3NpdmUgaGlnaC12b2x0YWdlIERDIHNvbGFyIGFycmF5cyBleHBvcnRpbmcgY2xlYW4gcG93ZXIgYWNyb3NzIGNvbnRpbmVudHMuJyxcbiAgICBiYXNpbkRlcHRoTWV0ZXJzOiA3OCxcbiAgICBjYW5hbExlbmd0aEttOiAxMjAsXG4gICAgaHlkcm9Qb3RlbnRpYWxNVzogMTY1MCxcbiAgICBzb2xhclBvdGVudGlhbE1XOiAyODAwLFxuICAgIGV2YXBTYWx0UmF0ZTogMS4xOCxcbiAgICBlY29TZW5zaXRpdml0eTogMS4xNSxcbiAgICBiYXNlQ2FwRXhGYWN0b3I6IDEuMTIsXG4gICAgdGFyZ2V0czoge1xuICAgICAgbWluRW5lcmd5TVc6IDI2NTAsXG4gICAgICBtaW5FY29IZWFsdGg6IDY4LFxuICAgICAgbWluU2FsdENvbnRyb2w6IDY1LFxuICAgICAgbWF4Q29zdFBlck1XaDogNzIsXG4gICAgfSxcbiAgICBpbml0aWFsUGFyYW1zOiB7XG4gICAgICBpbnRha2VGbG93OiA0NSxcbiAgICAgIHNvbGFyR3JpZDogNjUsXG4gICAgICBkcmVkZ2VyQ291bnQ6IDIsXG4gICAgICBlY29CdWZmZXI6IDU1LFxuICAgIH0sXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdUcmFuc2NvbnRpbmVudGFsIEhWREMgc29sYXIgZ3JpZHMgY2FuIHBvd2VyIG1pbGxpb25zIG9mIGhvbWVzLCB5ZXQgaHVnZSB1cGZyb250IHRyYW5zbWlzc2lvbiBjb3N0cyBhbmQgZnJhZ2lsZSBkZXNlcnQgb2FzaXMgZWNvc3lzdGVtcyBtYWtlIGNhcmVmdWwgZmVhc2liaWxpdHkgYXVkaXRpbmcgZXNzZW50aWFsLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUlk6IFJlY29yZDxDb25jZXB0SWQsIEdsb3NzYXJ5Q29uY2VwdD4gPSB7XG4gIGh5ZHJvX2V2YXBvcmF0aW9uOiB7XG4gICAgaWQ6ICdoeWRyb19ldmFwb3JhdGlvbicsXG4gICAgdGl0bGU6ICdIeWRyby1FdmFwb3JhdGlvbiBQb3dlcicsXG4gICAgdGFnOiAnRU5FUkdZIFNZU1RFTScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1doZW4gc2Vhd2F0ZXIgZmxvd3MgZG93bmhpbGwgaW50byBhIGRlZXAgZGVzZXJ0IGJhc2luIGJlbG93IHNlYSBsZXZlbCwgZ3Jhdml0eSBzcGlucyBoeWRybyB0dXJiaW5lcyB0byBtYWtlIGVsZWN0cmljaXR5LiBUaGUgYmxhemluZyBkZXNlcnQgc3VuIGV2YXBvcmF0ZXMgdGhlIHdhdGVyIGludG8gdGhlIHNreSwga2VlcGluZyB0aGUgYmFzaW4gbG93IHNvIGZyZXNoIHNlYXdhdGVyIGNhbiBrZWVwIHJ1c2hpbmcgaW4hJyxcbiAgICBldmVyeWRheUFuYWxvZ3k6XG4gICAgICAnVGhpbmsgb2YgYSBzaW5rIHdpdGggdGhlIGZhdWNldCBydW5uaW5nIHdoaWxlIGEgZ2lhbnQgaGFpcmRyeWVyIGV2YXBvcmF0ZXMgdGhlIHdhdGVyIGp1c3QgYXMgZmFzdFx1MjAxNHRoZSB3YXRlciB3aGVlbCB1bmRlciB0aGUgZmF1Y2V0IGNhbiBzcGluIGRheSBhbmQgbmlnaHQuJyxcbiAgfSxcbiAgaHZkY19zb2xhcjoge1xuICAgIGlkOiAnaHZkY19zb2xhcicsXG4gICAgdGl0bGU6ICdIVkRDIFNvbGFyIFRyYW5zbWlzc2lvbicsXG4gICAgdGFnOiAnUE9XRVIgR1JJRCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0hWREMgc3RhbmRzIGZvciBIaWdoLVZvbHRhZ2UgRGlyZWN0IEN1cnJlbnQuIE5vcm1hbCBwb3dlciBsaW5lcyBsb3NlIGxvdHMgb2YgZWxlY3RyaWNpdHkgYXMgaGVhdCBvdmVyIGxvbmcgZGlzdGFuY2VzLCBidXQgSFZEQyBzdXBlci1oaWdod2F5cyBjYXJyeSBkZXNlcnQgc29sYXIgcG93ZXIgdGhvdXNhbmRzIG9mIG1pbGVzIHdpdGggbWluaW1hbCBsb3NzLicsXG4gICAgZXZlcnlkYXlBbmFsb2d5OlxuICAgICAgJ0xpa2UgYW4gZXhwcmVzcyBidWxsZXQgdHJhaW4gZm9yIGVsZWN0cmljaXR5XHUyMDE0aXQgY29zdHMgbW9yZSB0byBidWlsZCB0aGUgdHJhY2ssIGJ1dCBkZWxpdmVycyBwb3dlciBmYXIgYXdheSBtdWNoIG1vcmUgZWZmaWNpZW50bHkuJyxcbiAgfSxcbiAgc2FsdF9jcnVzdDoge1xuICAgIGlkOiAnc2FsdF9jcnVzdCcsXG4gICAgdGl0bGU6ICdFdmFwb3JhdGlvbiBTYWx0IENydXN0JyxcbiAgICB0YWc6ICdNQUlOVEVOQU5DRSBIQVpBUkQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIHNhbHR5IG9jZWFuIHdhdGVyIGV2YXBvcmF0ZXMgaW4gdGhlIGRlc2VydCBzdW4sIG9ubHkgcHVyZSB3YXRlciB0dXJucyBpbnRvIHZhcG9yLiBBbGwgdGhlIHNhbHQgc3RheXMgYmVoaW5kIGFuZCBoYXJkZW5zIGludG8gdGhpY2sgd2hpdGUgY3J1c3RzIHRoYXQgc2hyaW5rIHRoZSBiYXNpbiBhbmQgY2hva2UgaW50YWtlIGNoYW5uZWxzLicsXG4gICAgZXZlcnlkYXlBbmFsb2d5OlxuICAgICAgJ0xlYXZlIGEgYm93bCBvZiBzYWx0eSBzb3VwIGluIHRoZSBzdW46IG9uY2UgdGhlIHdhdGVyIGRyaWVzIHVwLCBhIGNydXN0eSB3aGl0ZSByaW5nIG9mIHNhbHQgc3RheXMgc3R1Y2sgdG8gdGhlIGJvd2wuJyxcbiAgfSxcbiAgZHJlZGdlcjoge1xuICAgIGlkOiAnZHJlZGdlcicsXG4gICAgdGl0bGU6ICdEZXNhbGluYXRpb24gRHJlZGdlcicsXG4gICAgdGFnOiAnRklFTEQgRkxFRVQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGhlYXZ5LWR1dHkgZmxvYXRpbmcgd29yayBiYXJnZSB3aXRoIHNwaW5uaW5nIG1ldGFsIHNjcnViYmVycyBhbmQgaGlnaC1wcmVzc3VyZSB3YXRlciBqZXRzLiBJdCBncmluZHMgdXAgaGFyZGVuZWQgc2FsdCBjcnVzdHMgYW5kIHB1bXBzIGNvbmNlbnRyYXRlZCBicmluZSB0byBzYWZlIG1pbmVyYWwtaGFydmVzdGluZyBwb25kcy4nLFxuICAgIGV2ZXJ5ZGF5QW5hbG9neTpcbiAgICAgICdUaGluayBvZiBhbiBpbmR1c3RyaWFsIHN0cmVldC1zd2VlcGVyIGJvYXQgdGhhdCBzY3JhcGVzIHNhbHQgb2ZmIHRoZSBsYWtlYmVkIHNvIHRoZSBwb3dlciBwbGFudCBrZWVwcyBydW5uaW5nIHNtb290aGx5LicsXG4gIH0sXG4gIGVjb19kaXNydXB0aW9uOiB7XG4gICAgaWQ6ICdlY29fZGlzcnVwdGlvbicsXG4gICAgdGl0bGU6ICdFY29sb2dpY2FsIEltcGFjdCAmIEJ1ZmZlcnMnLFxuICAgIHRhZzogJ0VOVklST05NRU5UJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRmxvb2RpbmcgYSBkZXNlcnQgY2hhbmdlcyBsb2NhbCBodW1pZGl0eSwgZ3JvdW5kd2F0ZXIgc2FsdGluZXNzLCBhbmQgaGFiaXRhdHMgZm9yIGRlc2VydCB3aWxkbGlmZSBhbmQgbmVhcmJ5IHRvd25zLiBGdW5kaW5nIEVjbyBCdWZmZXIgWm9uZXMgY3JlYXRlcyBmaWx0ZXJlZCB3ZXRsYW5kcyBhbmQgc2FmZSB3aWxkbGlmZSBjb3JyaWRvcnMuJyxcbiAgICBldmVyeWRheUFuYWxvZ3k6XG4gICAgICAnTGlrZSBwbGFudGluZyBhIGdyZWVuIHBhcmsgYW5kIHJhaW4gZ2FyZGVuIGFyb3VuZCBhIG5ldyBoaWdod2F5IHNvIG5hdHVyZSBhbmQgbmVpZ2hib3Job29kcyBzdGF5IGhlYWx0aHkuJyxcbiAgfSxcbiAgY29zdF9td2g6IHtcbiAgICBpZDogJ2Nvc3RfbXdoJyxcbiAgICB0aXRsZTogJ0Nvc3QtcGVyLU1XaCAmIFdoaXRlIEVsZXBoYW50cycsXG4gICAgdGFnOiAnRUNPTk9NSUNTJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRW5naW5lZXJzIGRpdmlkZSBhIG1lZ2Fwcm9qZWN0XHUyMDE5cyB0b3RhbCBidWlsZGluZyBhbmQgbWFpbnRlbmFuY2UgY29zdCBieSB0aGUgTWVnYXdhdHQtaG91cnMgKE1XaCkgb2YgZWxlY3RyaWNpdHkgaXQgcHJvZHVjZXMuIElmIGl0IGNvc3RzIHRvbyBtdWNoIGZvciB0b28gbGl0dGxlIHBvd2VyLCBpdCBiZWNvbWVzIGEgXCJXaGl0ZSBFbGVwaGFudFwiXHUyMDE0YW4gaW1wcmVzc2l2ZS1sb29raW5nIHByb2plY3QgdGhhdCBsb3NlcyBtb25leS4nLFxuICAgIGV2ZXJ5ZGF5QW5hbG9neTpcbiAgICAgICdBIE1lZ2F3YXR0LWhvdXIgcG93ZXJzIHJvdWdobHkgMzAwIGhvbWVzIGZvciBhbiBob3VyLiBDaGVja2luZyBDb3N0LXBlci1NV2ggaXMgbGlrZSBjb21wYXJpbmcgdGhlIHByaWNlLXBlci1vdW5jZSB0YWcgYXQgdGhlIGdyb2Nlcnkgc3RvcmUhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICB0aXRsZTogJ1dlbGNvbWUsIEZlYXNpYmlsaXR5IEVuZ2luZWVyIScsXG4gICAgYm9keTogJ1lvdXIgbWlzc2lvbiBpcyB0byBydW4gYSAxMC15ZWFyIGVuZ2luZWVyaW5nIGF1ZGl0IG9uIGEgcGxhbmV0YXJ5IG1lZ2Fwcm9qZWN0LiBDYW4gd2UgZmxvb2QgYSBiZWxvdy1zZWEtbGV2ZWwgZGVzZXJ0IGJhc2luIGZvciBjbGVhbiBwb3dlclx1MjAxNHdpdGhvdXQgcnVpbmluZyB0aGUgZWNvc3lzdGVtLCBjaG9raW5nIG9uIHNhbHQsIG9yIGJsb3dpbmcgdGhlIGJ1ZGdldD8nLFxuICAgIHRpcDogJ0dvYWw6IE1lZXQgYWxsIDQgdGFyZ2V0IGdhdWdlcyBieSBZZWFyIDEwIHRvIGVhcm4gYSBcIlZpYWJsZSBDaXZpbCBUcml1bXBoXCIgcmF0aW5nIGluc3RlYWQgb2YgYSBcIldoaXRlIEVsZXBoYW50XCIuJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnQmFsYW5jZSB0aGUgNCBGZWFzaWJpbGl0eSBHYXVnZXMnLFxuICAgIGJvZHk6ICdXYXRjaCB0aGUgdG9wIHRlbGVtZXRyeSBiYXI6IEVuZXJneSBPdXRwdXQgKE1XKSwgRWNvIEhlYWx0aCAoJSksIFNhbHQgQ29udHJvbCAoJSksIGFuZCBDb3N0LXBlci1NV2ggKCQpLiBFdmVyeSBlbmdpbmVlcmluZyBjaG9pY2UgaXMgYSB0cmFkZS1vZmZcdTIwMTRtb3JlIHBvd2VyIG9mdGVuIG1lYW5zIG1vcmUgc2FsdCBvciBoaWdoZXIgY29zdCEnLFxuICAgIHRpcDogJ0NsaWNrIGFueSBnYXVnZSBvciBcIj9cIiBpY29uIGFueXRpbWUgdG8gb3BlbiBhIHBsYWluLWxhbmd1YWdlIGV4cGxhbmF0aW9uIG9mIGhvdyB0aGF0IHJlYWwtd29ybGQgc3lzdGVtIHdvcmtzLicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1R1bmUgWW91ciBCbHVlcHJpbnQgQ29udHJvbHMnLFxuICAgIGJvZHk6ICdVc2UgdGhlIGJvdHRvbSBzbGlkZXJzIGR1cmluZyB0aGUgYXVkaXQgdG8gYWRqdXN0IEludGFrZSBDYW5hbCBGbG93LCBIVkRDIFNvbGFyIEdyaWQgY2FwYWNpdHksIGFjdGl2ZSBEZXNhbGluYXRpb24gRHJlZGdlcnMsIGFuZCBFY28gQnVmZmVyIFpvbmVzIGFzIGNvbmRpdGlvbnMgY2hhbmdlLicsXG4gICAgdGlwOiAnU3RhcnQgYmFsYW5jZWQsIHRoZW4gZmluZS10dW5lISBUb28gbXVjaCBjYW5hbCBmbG93IHNwaWtlcyBzYWx0IGJ1aWxkdXA7IHRvbyBtYW55IGlkbGUgZHJlZGdlcnMgcmFpc2UgQ29zdC1wZXItTVdoLicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ0RpcmVjdCBEcmVkZ2VycyAmIEhhbmRsZSBDcmlzZXMnLFxuICAgIGJvZHk6ICdXaGl0ZSBzYWx0IGNydXN0cyB3aWxsIGdyb3cgaW5zaWRlIHRoZSBiYXNpblx1MjAxNGNsaWNrIG9yIHRhcCBhbnkgc2FsdCBjcnVzdCB0byBzZW5kIHlvdXIgbmVhcmVzdCBEZXNhbGluYXRpb24gRHJlZGdlciB0byBzY3J1YiBpdCEgV2hlbiBhIGZsYXNoaW5nIFJFRCB3YXJuaW5nIG1hcmtlciBhcHBlYXJzLCBjbGljayBpdCBxdWlja2x5IHRvIHJlc29sdmUgcHJvdGVzdHMgb3IgYnVkZ2V0IHNob3J0ZmFsbHMuJyxcbiAgICB0aXA6ICdSZWFkeSB0byBiZWdpbj8gWW91IGNhbiBwYXVzZSAoSUkpIG9yIHNwZWVkIHVwICgyeCkgdGhlIHNpbXVsYXRpb24gYW55dGltZSBmcm9tIHRoZSB0b3AtcmlnaHQgYmFyLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ1JJU0lTX1RFTVBMQVRFUzogQ3Jpc2lzVGVtcGxhdGVbXSA9IFtcbiAge1xuICAgIGlkOiAnd2V0bGFuZF9wcm90ZXN0JyxcbiAgICB0aXRsZTogJ0Vudmlyb25tZW50YWwgUHJvdGVzdCBhdCBSaW0gT2FzaXMnLFxuICAgIHpvbmVMYWJlbDogJ1NPVVRIIEVDTy1DT1JSSURPUicsXG4gICAgem9uZVBvczogeyB4OiAwLjU2LCB5OiAwLjc3IH0sXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnTG9jYWwgY29uc2VydmF0aW9uIGdyb3VwcyBhbmQgZmFybWVycyBhcmUgcHJvdGVzdGluZyByaXNpbmcgc2FsdHdhdGVyIHNlZXBhZ2UgbmVhciB0aGUgZGVzZXJ0IG9hc2lzIHdldGxhbmRzLicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdSZWFsIG1lZ2Fwcm9qZWN0cyBvZnRlbiBzdGFsbCB3aGVuIG5lYXJieSBjb21tdW5pdGllcyBhcmUgbGVmdCBvdXQuIFRyYW5zcGFyZW50IG1pdGlnYXRpb24gZnVuZGluZyBidWlsZHMgdHJ1c3QgYW5kIHByb3RlY3RzIGhhYml0YXRzLicsXG4gICAgY29uY2VwdElkOiAnZWNvX2Rpc3J1cHRpb24nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdGdW5kIEJpby1GaWx0ZXIgV2V0bGFuZCBCYXJyaWVyJyxcbiAgICAgICAgaW1wYWN0VGV4dDogJ0VjbyBIZWFsdGggKzE0JSBcdTIwMjIgQ29zdCArJDUvTVdoJyxcbiAgICAgICAgZWNvRGVsdGE6IDE0LFxuICAgICAgICBjb3N0RGVsdGE6IDUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ1Rocm90dGxlIEludGFrZSBDYW5hbCAmIFJlcm91dGUnLFxuICAgICAgICBpbXBhY3RUZXh0OiAnRWNvIEhlYWx0aCArOCUgXHUyMDIyIEludGFrZSBGbG93IC0xMCUnLFxuICAgICAgICBlY29EZWx0YTogOCxcbiAgICAgICAgaW50YWtlQWRqdXN0OiAtMTAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ0hvbGQgSGVhcmluZyBMYXRlciAoTWluaW1hbCBBY3Rpb24pJyxcbiAgICAgICAgaW1wYWN0VGV4dDogJ0VjbyBIZWFsdGggLTklIFx1MjAyMiBDb3N0IC0kMi9NV2gnLFxuICAgICAgICBlY29EZWx0YTogLTksXG4gICAgICAgIGNvc3REZWx0YTogLTIsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2J1ZGdldF9zaG9ydGZhbGwnLFxuICAgIHRpdGxlOiAnSFZEQyBDb252ZXJ0ZXIgQnVkZ2V0IFNob3J0ZmFsbCcsXG4gICAgem9uZUxhYmVsOiAnTk9SVEggU09MQVIgU1VCU1RBVElPTicsXG4gICAgem9uZVBvczogeyB4OiAwLjY2LCB5OiAwLjI1IH0sXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQ29wcGVyIGFuZCBwb3dlci1lbGVjdHJvbmljcyBwcmljZXMgc3Bpa2VkIDIyJSwgY3JlYXRpbmcgYSBtaWQtcHJvamVjdCBmaW5hbmNpbmcgZ2FwIG9uIHRoZSBIVkRDIHNvbGFyIHRyYW5zbWlzc2lvbiBsaW5lLicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdDb3N0IG92ZXJydW5zIGFyZSB0aGUgIzEgcmVhc29uIG1lZ2Fwcm9qZWN0cyB0dXJuIGludG8gXCJXaGl0ZSBFbGVwaGFudHMuXCIgRW5naW5lZXJzIG11c3QgdHJpbSB3YXN0ZSB3aXRob3V0IGN1dHRpbmcgc2FmZXR5LicsXG4gICAgY29uY2VwdElkOiAnY29zdF9td2gnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdWYWx1ZS1FbmdpbmVlciBNb2R1bGFyIFRyYW5zZm9ybWVycycsXG4gICAgICAgIGltcGFjdFRleHQ6ICdDb3N0IC0kNy9NV2ggXHUyMDIyIEVuZXJneSAtMTEwIE1XICh0ZW1wKScsXG4gICAgICAgIGNvc3REZWx0YTogLTcsXG4gICAgICAgIGVuZXJneURlbHRhOiAtMTEwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdJc3N1ZSBHcmVlbiBJbmZyYXN0cnVjdHVyZSBCb25kJyxcbiAgICAgICAgaW1wYWN0VGV4dDogJ0Nvc3QgKyQzL01XaCBcdTIwMjIgRWNvIEhlYWx0aCArNiUnLFxuICAgICAgICBjb3N0RGVsdGE6IDMsXG4gICAgICAgIGVjb0RlbHRhOiA2LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdDdXQgTWFpbnRlbmFuY2UgUmVzZXJ2ZScsXG4gICAgICAgIGltcGFjdFRleHQ6ICdDb3N0IC0kNi9NV2ggXHUyMDIyIFNhbHQgQ29udHJvbCAtMTAlJyxcbiAgICAgICAgY29zdERlbHRhOiAtNixcbiAgICAgICAgc2FsdERlbHRhOiAtMTAsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhbHRfY2hva2UnLFxuICAgIHRpdGxlOiAnQnJpbmUgQ3J1c3QgU3VyZ2UgYXQgVHVyYmluZSBPdXRmYWxsJyxcbiAgICB6b25lTGFiZWw6ICdXRVNUIEJBU0lOIFNIRUxGJyxcbiAgICB6b25lUG9zOiB7IHg6IDAuMzYsIHk6IDAuNDkgfSxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdBIGhlYXR3YXZlIGRvdWJsZWQgZXZhcG9yYXRpb24gc3BlZWQsIGZvcm1pbmcgYSBkZW5zZSBzYWx0IHNob2FsIHJpZ2h0IGJlbG93IHRoZSBoeWRyby10dXJiaW5lIG91dGZhbGwhJyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ0luIGFyaWQgYmFzaW5zIGxpa2UgdGhlIERlYWQgU2VhIG9yIFFhdHRhcmEsIHN1bW1lciBoZWF0d2F2ZXMgYWNjZWxlcmF0ZSBldmFwb3JhdGlvbiBhbmQgY3J5c3RhbGxpemUgc2FsdCByYXBpZGx5IG5lYXIgc2hhbGxvdyByaW1zLicsXG4gICAgY29uY2VwdElkOiAnc2FsdF9jcnVzdCcsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ0RlcGxveSBFbWVyZ2VuY3kgRHJlZGdlciBPdmVyZHJpdmUnLFxuICAgICAgICBpbXBhY3RUZXh0OiAnU2FsdCBDb250cm9sICsxNSUgXHUyMDIyIENvc3QgKyQ0L01XaCcsXG4gICAgICAgIHNhbHREZWx0YTogMTUsXG4gICAgICAgIGNvc3REZWx0YTogNCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnRmx1c2ggT3V0ZmFsbCB3aXRoIEhpZ2gtUHJlc3N1cmUgSmV0JyxcbiAgICAgICAgaW1wYWN0VGV4dDogJ1NhbHQgQ29udHJvbCArOSUgXHUyMDIyIEVjbyBIZWFsdGggLTQlJyxcbiAgICAgICAgc2FsdERlbHRhOiA5LFxuICAgICAgICBlY29EZWx0YTogLTQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ1JlZHVjZSBUdXJiaW5lIEZsb3cgVGVtcG9yYXJpbHknLFxuICAgICAgICBpbXBhY3RUZXh0OiAnU2FsdCBDb250cm9sICs2JSBcdTIwMjIgSW50YWtlIEZsb3cgLTEwJScsXG4gICAgICAgIHNhbHREZWx0YTogNixcbiAgICAgICAgaW50YWtlQWRqdXN0OiAtMTAsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhbmFsX3NpbHQnLFxuICAgIHRpdGxlOiAnQ29hc3RhbCBTaWx0IEJ1aWxkdXAgaW4gSW50YWtlIENhbmFsJyxcbiAgICB6b25lTGFiZWw6ICdJTlRBS0UgU0xVSUNFIEdBVEVTJyxcbiAgICB6b25lUG9zOiB7IHg6IDAuMTYsIHk6IDAuNDggfSxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdNZWRpdGVycmFuZWFuIGNvYXN0YWwgY3VycmVudHMgYXJlIHdhc2hpbmcgaGVhdnkgc2FuZCBhbmQgc2lsdCBpbnRvIHRoZSBpbnRha2Ugc2x1aWNlIGdhdGVzLCBzbG93aW5nIHR1cmJpbmUgZmxvdy4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnQ29hc3RhbCBjYW5hbHMgcmVxdWlyZSBzZWRpbWVudCB0cmFwcyBhbmQgcmVndWxhciBkcmVkZ2luZywganVzdCBsaWtlIHRoZSBTdWV6IGFuZCBQYW5hbWEgQ2FuYWxzLicsXG4gICAgY29uY2VwdElkOiAnaHlkcm9fZXZhcG9yYXRpb24nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdJbnN0YWxsIEF1dG9tYXRlZCBTZWRpbWVudCBUcmFwcycsXG4gICAgICAgIGltcGFjdFRleHQ6ICdFbmVyZ3kgKzEzMCBNVyBcdTIwMjIgQ29zdCArJDQvTVdoJyxcbiAgICAgICAgZW5lcmd5RGVsdGE6IDEzMCxcbiAgICAgICAgY29zdERlbHRhOiA0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdEaXZlcnQgRHJlZGdlciBDcmV3IHRvIENsZWFyIEdhdGVzJyxcbiAgICAgICAgaW1wYWN0VGV4dDogJ0VuZXJneSArOTAgTVcgXHUyMDIyIFNhbHQgQ29udHJvbCAtNiUnLFxuICAgICAgICBlbmVyZ3lEZWx0YTogOTAsXG4gICAgICAgIHNhbHREZWx0YTogLTYsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ1J1biBUdXJiaW5lcyBhdCBSZWR1Y2VkIEhlYWQnLFxuICAgICAgICBpbXBhY3RUZXh0OiAnRW5lcmd5IC0xNDAgTVcgXHUyMDIyIENvc3QgLSQyL01XaCcsXG4gICAgICAgIGVuZXJneURlbHRhOiAtMTQwLFxuICAgICAgICBjb3N0RGVsdGE6IC0yLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdncmlkX3Byb3Rlc3QnLFxuICAgIHRpdGxlOiAnTWlncmF0b3J5IEJpcmQgQ29ycmlkb3IgRGlzcHV0ZScsXG4gICAgem9uZUxhYmVsOiAnRUFTVCBTT0xBUiBDT1JSSURPUicsXG4gICAgem9uZVBvczogeyB4OiAwLjc4LCB5OiAwLjU2IH0sXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnT3JuaXRob2xvZ2lzdHMgZmxhZ2dlZCB0aGF0IGhpZ2gtdm9sdGFnZSB0b3dlcnMgY3Jvc3MgYSBzZWFzb25hbCBtaWdyYXRvcnkgYmlyZCBmbHl3YXkuJyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ0FkZGluZyBiaXJkLXNhZmUgZGl2ZXJ0ZXJzIGFuZCBidXJ5aW5nIHNob3J0IGNhYmxlIHNlZ21lbnRzIGlzIGEgc3RhbmRhcmQgcmVhbC13b3JsZCBlbmdpbmVlcmluZyBmaXggZm9yIGNsZWFuLWVuZXJneSBjb3JyaWRvcnMuJyxcbiAgICBjb25jZXB0SWQ6ICdodmRjX3NvbGFyJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQWRkIEhpZ2gtVmlzaWJpbGl0eSBCaXJkIERpdmVydGVycycsXG4gICAgICAgIGltcGFjdFRleHQ6ICdFY28gSGVhbHRoICsxMSUgXHUyMDIyIENvc3QgKyQzL01XaCcsXG4gICAgICAgIGVjb0RlbHRhOiAxMSxcbiAgICAgICAgY29zdERlbHRhOiAzLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdFeHBhbmQgRWNvIEJ1ZmZlciBTYW5jdHVhcnknLFxuICAgICAgICBpbXBhY3RUZXh0OiAnRWNvIEhlYWx0aCArMTQlIFx1MjAyMiBFY28gQnVmZmVyICsxMCUnLFxuICAgICAgICBlY29EZWx0YTogMTQsXG4gICAgICAgIGVjb0J1ZmZlckFkanVzdDogMTAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ0tlZXAgT3JpZ2luYWwgVG93ZXIgUm91dGluZycsXG4gICAgICAgIGltcGFjdFRleHQ6ICdFY28gSGVhbHRoIC0xMCUgXHUyMDIyIENvc3QgLSQxL01XaCcsXG4gICAgICAgIGVjb0RlbHRhOiAtMTAsXG4gICAgICAgIGNvc3REZWx0YTogLTEsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IENSSVNJU19URU1QTEFURVMsIFNDRU5BUklPUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQge1xuICBBY3RpdmVDcmlzaXMsXG4gIEF1ZGl0UmVwb3J0LFxuICBDb25jZXB0SWQsXG4gIERyZWRnZXJVbml0LFxuICBFbmdpbmVlcmluZ1BhcmFtcyxcbiAgR2FtZVNjcmVlbixcbiAgTWV0cmljc1N0YXRlLFxuICBTYWx0UGF0Y2gsXG4gIFNjZW5hcmlvQ29uZmlnLFxuICBTY2VuYXJpb0lkLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkNvbmNlcHRUcmlnZ2VyZWQ6IChjb25jZXB0SWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgb25DcmlzaXNTcGF3bmVkOiAoY3Jpc2lzOiBBY3RpdmVDcmlzaXMpID0+IHZvaWQ7XG4gIG9uQ3Jpc2lzRXhwaXJlZDogKGNyaXNpczogQWN0aXZlQ3Jpc2lzKSA9PiB2b2lkO1xuICBvbkRyZWRnZXJTY3J1YjogKGRyZWRnZXI6IERyZWRnZXJVbml0LCBwYXRjaDogU2FsdFBhdGNoKSA9PiB2b2lkO1xuICBvblNhbHRDbGVhcmVkOiAocGF0Y2g6IFNhbHRQYXRjaCkgPT4gdm9pZDtcbiAgb25BdWRpdENvbXBsZXRlOiAocmVwb3J0OiBBdWRpdFJlcG9ydCkgPT4gdm9pZDtcbiAgb25TdGF0dXNUb2FzdDogKGhlYWRsaW5lOiBzdHJpbmcsIGRldGFpbDogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5jb25zdCBBVURJVF9EVVJBVElPTl9ZRUFSUyA9IDEwO1xuY29uc3QgWUVBUlNfUEVSX1NFQ09ORCA9IDEgLyA2LjU7IC8vIH42NSBzZWNvbmRzIGZvciBhIGZ1bGwgMTAteWVhciBhdWRpdCBhdCAxeFxuXG5leHBvcnQgY2xhc3MgQmx1ZXByaW50U2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgc2NlbmFyaW86IFNjZW5hcmlvQ29uZmlnID0gU0NFTkFSSU9TLnFhdHRhcmE7XG4gIHB1YmxpYyBwYXJhbXM6IEVuZ2luZWVyaW5nUGFyYW1zID0geyAuLi5TQ0VOQVJJT1MucWF0dGFyYS5pbml0aWFsUGFyYW1zIH07XG4gIHB1YmxpYyBtZXRyaWNzOiBNZXRyaWNzU3RhdGUgPSB7XG4gICAgZW5lcmd5TVc6IDAsXG4gICAgaHlkcm9NVzogMCxcbiAgICBzb2xhck1XOiAwLFxuICAgIGVjb0hlYWx0aDogODgsXG4gICAgc2FsdENvbnRyb2w6IDk0LFxuICAgIGNvc3RQZXJNV2g6IDU0LFxuICAgIGJhc2luRmlsbDogMC4yOCxcbiAgICBldmFwb3JhdGlvblJhdGU6IDAuMzUsXG4gICAgdG90YWxHV2g6IDAsXG4gIH07XG5cbiAgcHVibGljIGF1ZGl0WWVhciA9IDA7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIHNwZWVkID0gMTtcbiAgcHVibGljIGVsYXBzZWRTZWMgPSAwO1xuXG4gIHB1YmxpYyBzYWx0UGF0Y2hlczogU2FsdFBhdGNoW10gPSBbXTtcbiAgcHVibGljIGRyZWRnZXJzOiBEcmVkZ2VyVW5pdFtdID0gW107XG4gIHB1YmxpYyBhY3RpdmVDcmlzZXM6IEFjdGl2ZUNyaXNpc1tdID0gW107XG5cbiAgcHJpdmF0ZSBuZXh0UGF0Y2hJZCA9IDE7XG4gIHByaXZhdGUgbmV4dENyaXNpc1VpZCA9IDE7XG4gIHByaXZhdGUgc2FsdFNwYXduVGltZXIgPSAyLjQ7XG4gIHByaXZhdGUgY3Jpc2lzU3Bhd25UaW1lciA9IDExLjA7XG4gIHByaXZhdGUgY3Jpc2lzRGVja0luZGV4ID0gMDtcblxuICAvLyBQZXJtYW5lbnQvdGVtcG9yYXJ5IG9mZnNldHMgZnJvbSBjcmlzaXMgY2hvaWNlc1xuICBwcml2YXRlIGVjb0JvbnVzID0gMDtcbiAgcHJpdmF0ZSBjb3N0Qm9udXMgPSAwO1xuICBwcml2YXRlIGVuZXJneUJvbnVzID0gMDtcbiAgcHJpdmF0ZSBzYWx0Qm9udXMgPSAwO1xuXG4gIC8vIFJ1bm5pbmcgY3VtdWxhdGl2ZSBzdW1zIGZvciBmaW5hbCBmZWFzaWJpbGl0eSBhdWRpdCByZXBvcnRcbiAgcHJpdmF0ZSBzYW1wbGVDb3VudCA9IDA7XG4gIHByaXZhdGUgc3VtRW5lcmd5ID0gMDtcbiAgcHJpdmF0ZSBzdW1FY28gPSAwO1xuICBwcml2YXRlIHN1bVNhbHQgPSAwO1xuICBwcml2YXRlIHN1bUNvc3QgPSAwO1xuICBwdWJsaWMgY3Jpc2VzUmVzb2x2ZWQgPSAwO1xuICBwdWJsaWMgc2FsdFBhdGNoZXNDbGVhcmVkID0gMDtcblxuICAvLyBFZHVjYXRpb25hbCBhdXRvLWV4cGxhbmF0aW9ucyBzaG93biB0aGlzIHNlc3Npb25cbiAgcHJpdmF0ZSBleHBsYWluZWRDb25jZXB0cyA9IG5ldyBTZXQ8Q29uY2VwdElkPigpO1xuICBwcml2YXRlIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5zZXR1cFByZXZpZXdTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFByZXZpZXdTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5hcmlvID0gU0NFTkFSSU9TLnFhdHRhcmE7XG4gICAgdGhpcy5wYXJhbXMgPSB7IC4uLnRoaXMuc2NlbmFyaW8uaW5pdGlhbFBhcmFtcyB9O1xuICAgIHRoaXMuc2FsdFBhdGNoZXMgPSBbXG4gICAgICB7IGlkOiB0aGlzLm5leHRQYXRjaElkKyssIG54OiAtMC4yMiwgbnk6IDAuMTIsIHJhZGl1czogMC4wODUsIHRoaWNrbmVzczogMC41NSwgdGFyZ2V0ZWRCeUlkOiBudWxsIH0sXG4gICAgICB7IGlkOiB0aGlzLm5leHRQYXRjaElkKyssIG54OiAwLjI4LCBueTogLTAuMTUsIHJhZGl1czogMC4wOTUsIHRoaWNrbmVzczogMC42MiwgdGFyZ2V0ZWRCeUlkOiBudWxsIH0sXG4gICAgXTtcbiAgICB0aGlzLnN5bmNEcmVkZ2VyRmxlZXQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNjZW5hcmlvKGlkOiBTY2VuYXJpb0lkKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuYXJpbyA9IFNDRU5BUklPU1tpZF07XG4gICAgdGhpcy5wYXJhbXMgPSB7IC4uLnRoaXMuc2NlbmFyaW8uaW5pdGlhbFBhcmFtcyB9O1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYXVkaXRZZWFyID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3BlZWQgPSAxO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG5cbiAgICB0aGlzLmVjb0JvbnVzID0gMDtcbiAgICB0aGlzLmNvc3RCb251cyA9IDA7XG4gICAgdGhpcy5lbmVyZ3lCb251cyA9IDA7XG4gICAgdGhpcy5zYWx0Qm9udXMgPSAwO1xuXG4gICAgdGhpcy5zYW1wbGVDb3VudCA9IDA7XG4gICAgdGhpcy5zdW1FbmVyZ3kgPSAwO1xuICAgIHRoaXMuc3VtRWNvID0gMDtcbiAgICB0aGlzLnN1bVNhbHQgPSAwO1xuICAgIHRoaXMuc3VtQ29zdCA9IDA7XG4gICAgdGhpcy5jcmlzZXNSZXNvbHZlZCA9IDA7XG4gICAgdGhpcy5zYWx0UGF0Y2hlc0NsZWFyZWQgPSAwO1xuXG4gICAgdGhpcy5zYWx0UGF0Y2hlcyA9IFtdO1xuICAgIHRoaXMuZHJlZGdlcnMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUNyaXNlcyA9IFtdO1xuICAgIHRoaXMuc2FsdFNwYXduVGltZXIgPSAyLjg7XG4gICAgdGhpcy5jcmlzaXNTcGF3blRpbWVyID0gMTEuNTtcbiAgICB0aGlzLmNyaXNpc0RlY2tJbmRleCA9IGlkID09PSAncWF0dGFyYScgPyAwIDogMTtcblxuICAgIHRoaXMubWV0cmljcyA9IHtcbiAgICAgIGVuZXJneU1XOiAxOTUwLFxuICAgICAgaHlkcm9NVzogMTIwMCxcbiAgICAgIHNvbGFyTVc6IDc1MCxcbiAgICAgIGVjb0hlYWx0aDogODYsXG4gICAgICBzYWx0Q29udHJvbDogOTIsXG4gICAgICBjb3N0UGVyTVdoOiA1NixcbiAgICAgIGJhc2luRmlsbDogMC4zNCxcbiAgICAgIGV2YXBvcmF0aW9uUmF0ZTogMC40MixcbiAgICAgIHRvdGFsR1doOiAwLFxuICAgIH07XG5cbiAgICAvLyBTZWVkIHR3byBzdGFydGVyIHNhbHQgcGF0Y2hlcyBzbyB0aGUgcGxheWVyIHNlZXMgZHJlZGdlcnMgd29ya2luZyByaWdodCBhd2F5XG4gICAgdGhpcy5zcGF3blNhbHRQYXRjaCgtMC4xOCwgMC4xNCwgMC4wNzUsIDAuNDgpO1xuICAgIHRoaXMuc3Bhd25TYWx0UGF0Y2goMC4yNCwgLTAuMSwgMC4wOCwgMC41Mik7XG4gICAgdGhpcy5zeW5jRHJlZGdlckZsZWV0KCk7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKDAuMDE2KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXJhbTxLIGV4dGVuZHMga2V5b2YgRW5naW5lZXJpbmdQYXJhbXM+KGtleTogSywgdmFsdWU6IEVuZ2luZWVyaW5nUGFyYW1zW0tdKTogdm9pZCB7XG4gICAgdGhpcy5wYXJhbXNba2V5XSA9IHZhbHVlO1xuICAgIGlmIChrZXkgPT09ICdkcmVkZ2VyQ291bnQnKSB7XG4gICAgICB0aGlzLnN5bmNEcmVkZ2VyRmxlZXQoKTtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnZHJlZGdlcicpO1xuICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnc29sYXJHcmlkJykge1xuICAgICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdodmRjX3NvbGFyJyk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdlY29CdWZmZXInKSB7XG4gICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2Vjb19kaXNydXB0aW9uJyk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdpbnRha2VGbG93Jykge1xuICAgICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdoeWRyb19ldmFwb3JhdGlvbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBtYXliZVRyaWdnZXJDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmV4cGxhaW5lZENvbmNlcHRzLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLmV4cGxhaW5lZENvbmNlcHRzLmFkZChpZCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Db25jZXB0VHJpZ2dlcmVkKGlkKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jRHJlZGdlckZsZWV0KCk6IHZvaWQge1xuICAgIGNvbnN0IGRlc2lyZWQgPSBNYXRoLm1heCgxLCBNYXRoLm1pbig0LCBNYXRoLnJvdW5kKHRoaXMucGFyYW1zLmRyZWRnZXJDb3VudCkpKTtcbiAgICB3aGlsZSAodGhpcy5kcmVkZ2Vycy5sZW5ndGggPCBkZXNpcmVkKSB7XG4gICAgICBjb25zdCBpZHggPSB0aGlzLmRyZWRnZXJzLmxlbmd0aDtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKGlkeCAvIDQpICogTWF0aC5QSSAqIDIgKyAwLjQ7XG4gICAgICB0aGlzLmRyZWRnZXJzLnB1c2goe1xuICAgICAgICBpZDogaWR4ICsgMSxcbiAgICAgICAgbng6IE1hdGguY29zKGFuZ2xlKSAqIDAuMzUsXG4gICAgICAgIG55OiBNYXRoLnNpbihhbmdsZSkgKiAwLjI1LFxuICAgICAgICBhbmdsZTogMCxcbiAgICAgICAgdGFyZ2V0UGF0Y2hJZDogbnVsbCxcbiAgICAgICAgbWFudWFsVGFyZ2V0SWQ6IG51bGwsXG4gICAgICAgIHNjcnViYmluZzogZmFsc2UsXG4gICAgICAgIHNjcnViVGltZXI6IDAsXG4gICAgICB9KTtcbiAgICB9XG4gICAgd2hpbGUgKHRoaXMuZHJlZGdlcnMubGVuZ3RoID4gZGVzaXJlZCkge1xuICAgICAgY29uc3QgcmVtb3ZlZCA9IHRoaXMuZHJlZGdlcnMucG9wKCk7XG4gICAgICBpZiAocmVtb3ZlZCkge1xuICAgICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zYWx0UGF0Y2hlcykge1xuICAgICAgICAgIGlmIChwLnRhcmdldGVkQnlJZCA9PT0gcmVtb3ZlZC5pZCkgcC50YXJnZXRlZEJ5SWQgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpc3BhdGNoRHJlZGdlclRvUGF0Y2gocGF0Y2hJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcGF0Y2ggPSB0aGlzLnNhbHRQYXRjaGVzLmZpbmQoKHApID0+IHAuaWQgPT09IHBhdGNoSWQpO1xuICAgIGlmICghcGF0Y2ggfHwgdGhpcy5kcmVkZ2Vycy5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcblxuICAgIC8vIFBpY2sgY2xvc2VzdCBhdmFpbGFibGUgZHJlZGdlciAob3IgY2xvc2VzdCBvdmVyYWxsKVxuICAgIGxldCBiZXN0OiBEcmVkZ2VyVW5pdCB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRyZWRnZXJzKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkLm54IC0gcGF0Y2gubngsIGQubnkgLSBwYXRjaC5ueSkgKyAoZC5tYW51YWxUYXJnZXRJZCA/IDAuMzUgOiAwKTtcbiAgICAgIGlmIChkaXN0IDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkaXN0O1xuICAgICAgICBiZXN0ID0gZDtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFiZXN0KSByZXR1cm4gZmFsc2U7XG5cbiAgICBiZXN0Lm1hbnVhbFRhcmdldElkID0gcGF0Y2guaWQ7XG4gICAgYmVzdC50YXJnZXRQYXRjaElkID0gcGF0Y2guaWQ7XG4gICAgcGF0Y2gudGFyZ2V0ZWRCeUlkID0gYmVzdC5pZDtcbiAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2RyZWRnZXInKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXR1c1RvYXN0KFxuICAgICAgYERSRURHRVIgIyR7YmVzdC5pZH0gRElTUEFUQ0hFRGAsXG4gICAgICAnTWVjaGFuaWNhbCByb3Rhcnkgc2NydWJiZXJzIG1vdmluZyB0byBjbGVhciBzYWx0IGNydXN0LidcbiAgICApO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNwYXduU2FsdFBhdGNoKG54PzogbnVtYmVyLCBueT86IG51bWJlciwgcmFkaXVzPzogbnVtYmVyLCB0aGlja25lc3M/OiBudW1iZXIpOiBTYWx0UGF0Y2gge1xuICAgIGxldCBweCA9IG54O1xuICAgIGxldCBweSA9IG55O1xuICAgIGlmIChweCA9PT0gdW5kZWZpbmVkIHx8IHB5ID09PSB1bmRlZmluZWQpIHtcbiAgICAgIC8vIERldGVybWluaXN0aWMtaXNoIG9yZ2FuaWMgcGxhY2VtZW50IGluc2lkZSBlbGxpcHNlXG4gICAgICBjb25zdCBhID0gKCh0aGlzLm5leHRQYXRjaElkICogMi4zOTk5NikgJSAoTWF0aC5QSSAqIDIpKTtcbiAgICAgIGNvbnN0IHIgPSAwLjIyICsgKCh0aGlzLm5leHRQYXRjaElkICogMC4zNykgJSAwLjU2KTtcbiAgICAgIHB4ID0gTWF0aC5jb3MoYSkgKiByO1xuICAgICAgcHkgPSBNYXRoLnNpbihhKSAqIHIgKiAwLjcyO1xuICAgIH1cbiAgICBjb25zdCBwYXRjaDogU2FsdFBhdGNoID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dFBhdGNoSWQrKyxcbiAgICAgIG54OiBNYXRoLm1heCgtMC43OCwgTWF0aC5taW4oMC43OCwgcHgpKSxcbiAgICAgIG55OiBNYXRoLm1heCgtMC41NiwgTWF0aC5taW4oMC41NiwgcHkpKSxcbiAgICAgIHJhZGl1czogcmFkaXVzID8/IDAuMDY4LFxuICAgICAgdGhpY2tuZXNzOiB0aGlja25lc3MgPz8gMC40MixcbiAgICAgIHRhcmdldGVkQnlJZDogbnVsbCxcbiAgICB9O1xuICAgIHRoaXMuc2FsdFBhdGNoZXMucHVzaChwYXRjaCk7XG4gICAgcmV0dXJuIHBhdGNoO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJOZXh0Q3Jpc2lzKCk6IEFjdGl2ZUNyaXNpcyB8IG51bGwge1xuICAgIGlmICh0aGlzLmFjdGl2ZUNyaXNlcy5sZW5ndGggPj0gMikgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgdHBsID0gQ1JJU0lTX1RFTVBMQVRFU1t0aGlzLmNyaXNpc0RlY2tJbmRleCAlIENSSVNJU19URU1QTEFURVMubGVuZ3RoXTtcbiAgICB0aGlzLmNyaXNpc0RlY2tJbmRleCsrO1xuICAgIGNvbnN0IGNyaXNpczogQWN0aXZlQ3Jpc2lzID0ge1xuICAgICAgdWlkOiB0aGlzLm5leHRDcmlzaXNVaWQrKyxcbiAgICAgIHRlbXBsYXRlOiB0cGwsXG4gICAgICB0aW1lUmVtYWluaW5nOiAxOCxcbiAgICAgIG1heFRpbWU6IDE4LFxuICAgICAgeDogdHBsLnpvbmVQb3MueCxcbiAgICAgIHk6IHRwbC56b25lUG9zLnksXG4gICAgfTtcbiAgICB0aGlzLmFjdGl2ZUNyaXNlcy5wdXNoKGNyaXNpcyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25DcmlzaXNTcGF3bmVkKGNyaXNpcyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0dXNUb2FzdChcbiAgICAgIGBBTEVSVDogJHt0cGwuem9uZUxhYmVsfWAsXG4gICAgICBgJHt0cGwudGl0bGV9IFx1MjAxNCBDbGljayB0aGUgZmxhc2hpbmcgcmVkIGJlYWNvbiFgXG4gICAgKTtcbiAgICByZXR1cm4gY3Jpc2lzO1xuICB9XG5cbiAgcHVibGljIHJlc29sdmVDcmlzaXModWlkOiBudW1iZXIsIGNob2ljZUluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLmFjdGl2ZUNyaXNlcy5maW5kSW5kZXgoKGMpID0+IGMudWlkID09PSB1aWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY3Jpc2lzID0gdGhpcy5hY3RpdmVDcmlzZXNbaWR4XTtcbiAgICBjb25zdCBjaG9pY2UgPSBjcmlzaXMudGVtcGxhdGUuY2hvaWNlc1tjaG9pY2VJbmRleF0gPz8gY3Jpc2lzLnRlbXBsYXRlLmNob2ljZXNbMF07XG5cbiAgICBpZiAoY2hvaWNlLmVjb0RlbHRhKSB0aGlzLmVjb0JvbnVzICs9IGNob2ljZS5lY29EZWx0YTtcbiAgICBpZiAoY2hvaWNlLmNvc3REZWx0YSkgdGhpcy5jb3N0Qm9udXMgKz0gY2hvaWNlLmNvc3REZWx0YTtcbiAgICBpZiAoY2hvaWNlLmVuZXJneURlbHRhKSB0aGlzLmVuZXJneUJvbnVzICs9IGNob2ljZS5lbmVyZ3lEZWx0YTtcbiAgICBpZiAoY2hvaWNlLnNhbHREZWx0YSkge1xuICAgICAgdGhpcy5zYWx0Qm9udXMgKz0gY2hvaWNlLnNhbHREZWx0YTtcbiAgICAgIGlmIChjaG9pY2Uuc2FsdERlbHRhID4gMCAmJiB0aGlzLnNhbHRQYXRjaGVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgLy8gRW1lcmdlbmN5IGZsdXNoIHJlZHVjZXMgdGhpY2tlc3Qgc2FsdCBwYXRjaFxuICAgICAgICBjb25zdCBzb3J0ZWQgPSBbLi4udGhpcy5zYWx0UGF0Y2hlc10uc29ydCgoYSwgYikgPT4gYi50aGlja25lc3MgLSBhLnRoaWNrbmVzcyk7XG4gICAgICAgIHNvcnRlZFswXS50aGlja25lc3MgPSBNYXRoLm1heCgwLjA1LCBzb3J0ZWRbMF0udGhpY2tuZXNzIC0gMC40NSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChjaG9pY2UuaW50YWtlQWRqdXN0KSB7XG4gICAgICB0aGlzLnBhcmFtcy5pbnRha2VGbG93ID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDEwMCwgdGhpcy5wYXJhbXMuaW50YWtlRmxvdyArIGNob2ljZS5pbnRha2VBZGp1c3QpKTtcbiAgICB9XG4gICAgaWYgKGNob2ljZS5lY29CdWZmZXJBZGp1c3QpIHtcbiAgICAgIHRoaXMucGFyYW1zLmVjb0J1ZmZlciA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy5wYXJhbXMuZWNvQnVmZmVyICsgY2hvaWNlLmVjb0J1ZmZlckFkanVzdCkpO1xuICAgIH1cblxuICAgIHRoaXMuYWN0aXZlQ3Jpc2VzLnNwbGljZShpZHgsIDEpO1xuICAgIHRoaXMuY3Jpc2VzUmVzb2x2ZWQrKztcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXR1c1RvYXN0KCdDUklTSVMgTUlUSUdBVEVEJywgYCR7Y2hvaWNlLmxhYmVsfSAoJHtjaG9pY2UuaW1wYWN0VGV4dH0pYCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3RlcChyYXdEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihyYXdEdCwgMC4xKTtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBsaXZpbmcgcHJldmlldyBhbmltYXRpb24gb24gdGl0bGUgc2NyZWVuXG4gICAgICB0aGlzLnVwZGF0ZURyZWRnZXJzKGR0ICogMC42LCBmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIGNvbnN0IHNpbUR0ID0gZHQgKiB0aGlzLnNwZWVkO1xuXG4gICAgLy8gQWR2YW5jZSBhdWRpdCB0aW1lbGluZVxuICAgIHRoaXMuYXVkaXRZZWFyID0gTWF0aC5taW4oQVVESVRfRFVSQVRJT05fWUVBUlMsIHRoaXMuYXVkaXRZZWFyICsgc2ltRHQgKiBZRUFSU19QRVJfU0VDT05EKTtcblxuICAgIC8vIEZpcnN0LXRpbWUgZWR1Y2F0aW9uYWwgcG9wdXBzIHNwYWNlZCBuYXR1cmFsbHlcbiAgICBpZiAodGhpcy5hdWRpdFllYXIgPj0gMC40NSkgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdoeWRyb19ldmFwb3JhdGlvbicpO1xuICAgIGlmICh0aGlzLmF1ZGl0WWVhciA+PSAyLjIgJiYgdGhpcy5zYWx0UGF0Y2hlcy5sZW5ndGggPj0gMykgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdzYWx0X2NydXN0Jyk7XG4gICAgaWYgKHRoaXMuYXVkaXRZZWFyID49IDQuMikgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdjb3N0X213aCcpO1xuXG4gICAgLy8gRGVjYXkgdGVtcG9yYXJ5IGNyaXNpcyBib251c2VzIHNsb3dseSBzbyBwbGF5ZXIgY2hvaWNlcyBzdGF5IG1lYW5pbmdmdWwgYnV0IGR5bmFtaWNcbiAgICB0aGlzLmVuZXJneUJvbnVzICo9IE1hdGgucG93KDAuOTUsIHNpbUR0KTtcbiAgICB0aGlzLnNhbHRCb251cyAqPSBNYXRoLnBvdygwLjk0LCBzaW1EdCk7XG5cbiAgICAvLyBVcGRhdGUgc2FsdCBzcGF3bmluZyAmIGdyb3d0aFxuICAgIHRoaXMudXBkYXRlU2FsdENydXN0cyhzaW1EdCk7XG5cbiAgICAvLyBVcGRhdGUgZGVzYWxpbmF0aW9uIGRyZWRnZXJzXG4gICAgdGhpcy51cGRhdGVEcmVkZ2VycyhzaW1EdCwgdHJ1ZSk7XG5cbiAgICAvLyBVcGRhdGUgY3Jpc2lzIHRpbWVyc1xuICAgIHRoaXMudXBkYXRlQ3Jpc2VzKHNpbUR0KTtcblxuICAgIC8vIENvbXB1dGUgbGl2ZSA0IGVuZ2luZWVyaW5nIG1ldHJpY3NcbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3Moc2ltRHQpO1xuXG4gICAgLy8gQWNjdW11bGF0ZSBhdWRpdCBzYW1wbGVzXG4gICAgdGhpcy5zYW1wbGVDb3VudCsrO1xuICAgIHRoaXMuc3VtRW5lcmd5ICs9IHRoaXMubWV0cmljcy5lbmVyZ3lNVztcbiAgICB0aGlzLnN1bUVjbyArPSB0aGlzLm1ldHJpY3MuZWNvSGVhbHRoO1xuICAgIHRoaXMuc3VtU2FsdCArPSB0aGlzLm1ldHJpY3Muc2FsdENvbnRyb2w7XG4gICAgdGhpcy5zdW1Db3N0ICs9IHRoaXMubWV0cmljcy5jb3N0UGVyTVdoO1xuXG4gICAgaWYgKHRoaXMuYXVkaXRZZWFyID49IEFVRElUX0RVUkFUSU9OX1lFQVJTKSB7XG4gICAgICB0aGlzLmZpbmlzaEF1ZGl0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTYWx0Q3J1c3RzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmbG93Tm9ybSA9IHRoaXMucGFyYW1zLmludGFrZUZsb3cgLyAxMDA7XG4gICAgY29uc3QgZXZhcEZhY3RvciA9ICgwLjQgKyBmbG93Tm9ybSAqIDAuOTUpICogdGhpcy5zY2VuYXJpby5ldmFwU2FsdFJhdGU7XG5cbiAgICAvLyBFeGlzdGluZyBzYWx0IGNydXN0cyBzbG93bHkgdGhpY2tlbiBhbmQgd2lkZW5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zYWx0UGF0Y2hlcykge1xuICAgICAgcC50aGlja25lc3MgPSBNYXRoLm1pbigxLjAsIHAudGhpY2tuZXNzICsgZHQgKiAwLjAyNCAqIGV2YXBGYWN0b3IpO1xuICAgICAgcC5yYWRpdXMgPSBNYXRoLm1pbigwLjE4LCBwLnJhZGl1cyArIGR0ICogMC4wMDI4ICogZXZhcEZhY3Rvcik7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gbmV3IGNydXN0cyBwZXJpb2RpY2FsbHlcbiAgICB0aGlzLnNhbHRTcGF3blRpbWVyIC09IGR0ICogZXZhcEZhY3RvcjtcbiAgICBpZiAodGhpcy5zYWx0U3Bhd25UaW1lciA8PSAwICYmIHRoaXMuc2FsdFBhdGNoZXMubGVuZ3RoIDwgOSkge1xuICAgICAgdGhpcy5zcGF3blNhbHRQYXRjaCgpO1xuICAgICAgdGhpcy5zYWx0U3Bhd25UaW1lciA9IE1hdGgubWF4KDIuNiwgNS40IC0gZmxvd05vcm0gKiAyLjEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRHJlZGdlcnMoZHQ6IG51bWJlciwgYWxsb3dBdWRpbzogYm9vbGVhbik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRyZWRnZXJzKSB7XG4gICAgICAvLyBSZXNvbHZlIHRhcmdldCBwYXRjaFxuICAgICAgbGV0IHRhcmdldDogU2FsdFBhdGNoIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKGQubWFudWFsVGFyZ2V0SWQgIT09IG51bGwpIHtcbiAgICAgICAgdGFyZ2V0ID0gdGhpcy5zYWx0UGF0Y2hlcy5maW5kKChwKSA9PiBwLmlkID09PSBkLm1hbnVhbFRhcmdldElkKTtcbiAgICAgICAgaWYgKCF0YXJnZXQpIGQubWFudWFsVGFyZ2V0SWQgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKCF0YXJnZXQgJiYgZC50YXJnZXRQYXRjaElkICE9PSBudWxsKSB7XG4gICAgICAgIHRhcmdldCA9IHRoaXMuc2FsdFBhdGNoZXMuZmluZCgocCkgPT4gcC5pZCA9PT0gZC50YXJnZXRQYXRjaElkKTtcbiAgICAgICAgaWYgKCF0YXJnZXQpIGQudGFyZ2V0UGF0Y2hJZCA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoIXRhcmdldCAmJiB0aGlzLnNhbHRQYXRjaGVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgLy8gQXV0by1waWNrIG5lYXJlc3QgdW50YXJnZXRlZCBwYXRjaCAob3IgdGhpY2tlc3QgcGF0Y2gpXG4gICAgICAgIGxldCBiZXN0OiBTYWx0UGF0Y2ggfCBudWxsID0gbnVsbDtcbiAgICAgICAgbGV0IGJlc3RTY29yZSA9IEluZmluaXR5O1xuICAgICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zYWx0UGF0Y2hlcykge1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHAubnggLSBkLm54LCBwLm55IC0gZC5ueSk7XG4gICAgICAgICAgY29uc3QgdGFrZW5QZW5hbHR5ID0gcC50YXJnZXRlZEJ5SWQgJiYgcC50YXJnZXRlZEJ5SWQgIT09IGQuaWQgPyAwLjY1IDogMDtcbiAgICAgICAgICBjb25zdCBzY29yZSA9IGRpc3QgKyB0YWtlblBlbmFsdHkgLSBwLnRoaWNrbmVzcyAqIDAuMjU7XG4gICAgICAgICAgaWYgKHNjb3JlIDwgYmVzdFNjb3JlKSB7XG4gICAgICAgICAgICBiZXN0U2NvcmUgPSBzY29yZTtcbiAgICAgICAgICAgIGJlc3QgPSBwO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoYmVzdCkge1xuICAgICAgICAgIHRhcmdldCA9IGJlc3Q7XG4gICAgICAgICAgZC50YXJnZXRQYXRjaElkID0gYmVzdC5pZDtcbiAgICAgICAgICBiZXN0LnRhcmdldGVkQnlJZCA9IGQuaWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICBjb25zdCBkeCA9IHRhcmdldC5ueCAtIGQubng7XG4gICAgICAgIGNvbnN0IGR5ID0gdGFyZ2V0Lm55IC0gZC5ueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3QgZGVzaXJlZEFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuXG4gICAgICAgIC8vIFNtb290aCBoZWFkaW5nIHR1cm5cbiAgICAgICAgbGV0IGRpZmYgPSBkZXNpcmVkQW5nbGUgLSBkLmFuZ2xlO1xuICAgICAgICB3aGlsZSAoZGlmZiA+IE1hdGguUEkpIGRpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgICAgIHdoaWxlIChkaWZmIDwgLU1hdGguUEkpIGRpZmYgKz0gTWF0aC5QSSAqIDI7XG4gICAgICAgIGQuYW5nbGUgKz0gZGlmZiAqIE1hdGgubWluKDEsIGR0ICogNi41KTtcblxuICAgICAgICBjb25zdCBzcGVlZCA9IDAuMjg7XG4gICAgICAgIGlmIChkaXN0ID4gMC4wNjUpIHtcbiAgICAgICAgICBkLnNjcnViYmluZyA9IGZhbHNlO1xuICAgICAgICAgIGQubnggKz0gKGR4IC8gZGlzdCkgKiBzcGVlZCAqIGR0O1xuICAgICAgICAgIGQubnkgKz0gKGR5IC8gZGlzdCkgKiBzcGVlZCAqIGR0O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEFjdGl2ZWx5IHNjcnViYmluZyBzYWx0IGNydXN0IVxuICAgICAgICAgIGQuc2NydWJiaW5nID0gdHJ1ZTtcbiAgICAgICAgICBkLnNjcnViVGltZXIgKz0gZHQ7XG4gICAgICAgICAgY29uc3Qgc2NydWJSYXRlID0gMC4yOTtcbiAgICAgICAgICB0YXJnZXQudGhpY2tuZXNzIC09IGR0ICogc2NydWJSYXRlO1xuICAgICAgICAgIHRhcmdldC5yYWRpdXMgPSBNYXRoLm1heCgwLjAzLCB0YXJnZXQucmFkaXVzIC0gZHQgKiAwLjAyMik7XG5cbiAgICAgICAgICBpZiAoYWxsb3dBdWRpbyAmJiBkLnNjcnViVGltZXIgPj0gMC4zNikge1xuICAgICAgICAgICAgZC5zY3J1YlRpbWVyID0gMDtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRHJlZGdlclNjcnViKGQsIHRhcmdldCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHRhcmdldC50aGlja25lc3MgPD0gMC4wNCkge1xuICAgICAgICAgICAgY29uc3QgaWR4ID0gdGhpcy5zYWx0UGF0Y2hlcy5maW5kSW5kZXgoKHApID0+IHAuaWQgPT09IHRhcmdldCEuaWQpO1xuICAgICAgICAgICAgaWYgKGlkeCAhPT0gLTEpIHtcbiAgICAgICAgICAgICAgY29uc3QgY2xlYXJlZCA9IHRoaXMuc2FsdFBhdGNoZXNbaWR4XTtcbiAgICAgICAgICAgICAgdGhpcy5zYWx0UGF0Y2hlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICAgICAgICAgICAgdGhpcy5zYWx0UGF0Y2hlc0NsZWFyZWQrKztcbiAgICAgICAgICAgICAgaWYgKGFsbG93QXVkaW8pIHRoaXMuY2FsbGJhY2tzLm9uU2FsdENsZWFyZWQoY2xlYXJlZCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBkLnRhcmdldFBhdGNoSWQgPSBudWxsO1xuICAgICAgICAgICAgZC5tYW51YWxUYXJnZXRJZCA9IG51bGw7XG4gICAgICAgICAgICBkLnNjcnViYmluZyA9IGZhbHNlO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gR2VudGxlIHBhdHJvbCBvcmJpdCB3aGVuIGJhc2luIGlzIGNsZWFuXG4gICAgICAgIGQuc2NydWJiaW5nID0gZmFsc2U7XG4gICAgICAgIGNvbnN0IG9yYml0QW5nbGUgPSB0aGlzLmVsYXBzZWRTZWMgKiAwLjM1ICsgZC5pZCAqIDEuNTc7XG4gICAgICAgIGNvbnN0IHR4ID0gTWF0aC5jb3Mob3JiaXRBbmdsZSkgKiAwLjM2O1xuICAgICAgICBjb25zdCB0eSA9IE1hdGguc2luKG9yYml0QW5nbGUpICogMC4yNDtcbiAgICAgICAgY29uc3QgZHggPSB0eCAtIGQubng7XG4gICAgICAgIGNvbnN0IGR5ID0gdHkgLSBkLm55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBpZiAoZGlzdCA+IDAuMDIpIHtcbiAgICAgICAgICBkLmFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgICAgIGQubnggKz0gKGR4IC8gZGlzdCkgKiAwLjEyICogZHQ7XG4gICAgICAgICAgZC5ueSArPSAoZHkgLyBkaXN0KSAqIDAuMTIgKiBkdDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3Jpc2VzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBEZWNyZW1lbnQgYWN0aXZlIGNyaXNpcyBjb3VudGRvd25zXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYWN0aXZlQ3Jpc2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5hY3RpdmVDcmlzZXNbaV07XG4gICAgICBjLnRpbWVSZW1haW5pbmcgLT0gZHQ7XG4gICAgICBpZiAoYy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgLy8gVW5yZXNvbHZlZCBjcmlzaXMgaHVydHMgZWNvICYgY29zdFxuICAgICAgICB0aGlzLmVjb0JvbnVzIC09IDk7XG4gICAgICAgIHRoaXMuY29zdEJvbnVzICs9IDU7XG4gICAgICAgIHRoaXMuYWN0aXZlQ3Jpc2VzLnNwbGljZShpLCAxKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25DcmlzaXNFeHBpcmVkKGMpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXR1c1RvYXN0KFxuICAgICAgICAgICdVTlJFU09MVkVEIENSSVNJUyBQRU5BTFRZJyxcbiAgICAgICAgICBgJHtjLnRlbXBsYXRlLnRpdGxlfSBlc2NhbGF0ZWQhIEVjbyAtOSUsIENvc3QgKyQ1L01XaC5gXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gbmV3IGNyaXNlcyBiYXNlZCBvbiBlY28gYnVmZmVyICYgYXVkaXQgcHJvZ3Jlc3Npb25cbiAgICBjb25zdCBlY29TaGllbGQgPSAxIC0gKHRoaXMucGFyYW1zLmVjb0J1ZmZlciAvIDEwMCkgKiAwLjM1O1xuICAgIHRoaXMuY3Jpc2lzU3Bhd25UaW1lciAtPSBkdCAqICgwLjg1ICsgKDEgLSB0aGlzLm1ldHJpY3MuZWNvSGVhbHRoIC8gMTAwKSAqIDAuNSkgKiBlY29TaGllbGQ7XG4gICAgaWYgKHRoaXMuY3Jpc2lzU3Bhd25UaW1lciA8PSAwICYmIHRoaXMuYXVkaXRZZWFyIDwgOS4xKSB7XG4gICAgICB0aGlzLnRyaWdnZXJOZXh0Q3Jpc2lzKCk7XG4gICAgICB0aGlzLmNyaXNpc1NwYXduVGltZXIgPSAxNC41ICsgKHRoaXMucGFyYW1zLmVjb0J1ZmZlciAvIDEwMCkgKiA1LjA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVNZXRyaWNzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmbG93ID0gdGhpcy5wYXJhbXMuaW50YWtlRmxvdyAvIDEwMDtcbiAgICBjb25zdCBzb2xhciA9IHRoaXMucGFyYW1zLnNvbGFyR3JpZCAvIDEwMDtcbiAgICBjb25zdCBkcmVkZ2VycyA9IHRoaXMucGFyYW1zLmRyZWRnZXJDb3VudDtcbiAgICBjb25zdCBlY29CdWYgPSB0aGlzLnBhcmFtcy5lY29CdWZmZXIgLyAxMDA7XG5cbiAgICAvLyAxLiBCYXNpbiBGaWxsICYgRXZhcG9yYXRpb25cbiAgICBjb25zdCB0YXJnZXRGaWxsID0gTWF0aC5tYXgoMC4xOCwgTWF0aC5taW4oMC45NSwgMC4yNCArIGZsb3cgKiAwLjY4KSk7XG4gICAgdGhpcy5tZXRyaWNzLmJhc2luRmlsbCArPSAodGFyZ2V0RmlsbCAtIHRoaXMubWV0cmljcy5iYXNpbkZpbGwpICogTWF0aC5taW4oMSwgZHQgKiAwLjcpO1xuICAgIHRoaXMubWV0cmljcy5ldmFwb3JhdGlvblJhdGUgPSAwLjI1ICsgdGhpcy5tZXRyaWNzLmJhc2luRmlsbCAqIDAuNzU7XG5cbiAgICAvLyAyLiBTYWx0IENvbnRyb2wgKDEwMCA9IHByaXN0aW5lLCBwZW5hbGl6ZWQgYnkgdG90YWwgc2FsdCBjcnVzdCB2b2x1bWUpXG4gICAgbGV0IHNhbHRMb2FkID0gMDtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zYWx0UGF0Y2hlcykge1xuICAgICAgc2FsdExvYWQgKz0gcC50aGlja25lc3MgKiAocC5yYWRpdXMgLyAwLjA4KSAqIDkuNTtcbiAgICB9XG4gICAgY29uc3QgdGFyZ2V0U2FsdENvbnRyb2wgPSBNYXRoLm1heChcbiAgICAgIDUsXG4gICAgICBNYXRoLm1pbigxMDAsIDEwMCAtIHNhbHRMb2FkICsgdGhpcy5zYWx0Qm9udXMpXG4gICAgKTtcbiAgICB0aGlzLm1ldHJpY3Muc2FsdENvbnRyb2wgKz0gKHRhcmdldFNhbHRDb250cm9sIC0gdGhpcy5tZXRyaWNzLnNhbHRDb250cm9sKSAqIE1hdGgubWluKDEsIGR0ICogMi41KTtcblxuICAgIC8vIDMuIEVuZXJneSBPdXRwdXQgKE1XKTogSHlkcm8tRXZhcG9yYXRpb24gKyBIVkRDIFNvbGFyLCBwZW5hbGl6ZWQgaWYgc2FsdCBjbG9ncyBiYXNpblxuICAgIGNvbnN0IHNhbHRFZmZpY2llbmN5ID0gMC42MiArIDAuMzggKiAodGhpcy5tZXRyaWNzLnNhbHRDb250cm9sIC8gMTAwKTtcbiAgICBjb25zdCBoeWRyb01XID0gdGhpcy5zY2VuYXJpby5oeWRyb1BvdGVudGlhbE1XICogKDAuMiArIGZsb3cgKiAwLjg1KSAqIHNhbHRFZmZpY2llbmN5O1xuICAgIGNvbnN0IHNvbGFyTVcgPSB0aGlzLnNjZW5hcmlvLnNvbGFyUG90ZW50aWFsTVcgKiBzb2xhcjtcbiAgICBjb25zdCB0YXJnZXRFbmVyZ3kgPSBNYXRoLm1heCgzMDAsIGh5ZHJvTVcgKyBzb2xhck1XICsgdGhpcy5lbmVyZ3lCb251cyk7XG5cbiAgICB0aGlzLm1ldHJpY3MuaHlkcm9NVyArPSAoaHlkcm9NVyAtIHRoaXMubWV0cmljcy5oeWRyb01XKSAqIE1hdGgubWluKDEsIGR0ICogMy4wKTtcbiAgICB0aGlzLm1ldHJpY3Muc29sYXJNVyArPSAoc29sYXJNVyAtIHRoaXMubWV0cmljcy5zb2xhck1XKSAqIE1hdGgubWluKDEsIGR0ICogMy4wKTtcbiAgICB0aGlzLm1ldHJpY3MuZW5lcmd5TVcgKz0gKHRhcmdldEVuZXJneSAtIHRoaXMubWV0cmljcy5lbmVyZ3lNVykgKiBNYXRoLm1pbigxLCBkdCAqIDMuMCk7XG4gICAgdGhpcy5tZXRyaWNzLnRvdGFsR1doICs9ICh0aGlzLm1ldHJpY3MuZW5lcmd5TVcgKiBkdCAqIFlFQVJTX1BFUl9TRUNPTkQgKiA4Ljc2KTtcblxuICAgIC8vIDQuIEVjb2xvZ2ljYWwgSGVhbHRoICgwLi4xMDApXG4gICAgY29uc3QgZmxvd1N0cmVzcyA9IE1hdGgubWF4KDAsIChmbG93IC0gMC4zNSkgKiA0NikgKiB0aGlzLnNjZW5hcmlvLmVjb1NlbnNpdGl2aXR5O1xuICAgIGNvbnN0IHNhbHRTdHJlc3MgPSBNYXRoLm1heCgwLCAoNzIgLSB0aGlzLm1ldHJpY3Muc2FsdENvbnRyb2wpICogMC40Mik7XG4gICAgY29uc3Qgc29sYXJGb290cHJpbnQgPSBzb2xhciAqIDEwICogdGhpcy5zY2VuYXJpby5lY29TZW5zaXRpdml0eTtcbiAgICBjb25zdCBidWZmZXJNaXRpZ2F0aW9uID0gZWNvQnVmICogNDI7XG4gICAgY29uc3QgY3Jpc2lzRHJhZyA9IHRoaXMuYWN0aXZlQ3Jpc2VzLmxlbmd0aCAqIDY7XG4gICAgY29uc3QgdGFyZ2V0RWNvID0gTWF0aC5tYXgoXG4gICAgICA1LFxuICAgICAgTWF0aC5taW4oMTAwLCA3NCAtIGZsb3dTdHJlc3MgLSBzYWx0U3RyZXNzIC0gc29sYXJGb290cHJpbnQgKyBidWZmZXJNaXRpZ2F0aW9uICsgdGhpcy5lY29Cb251cyAtIGNyaXNpc0RyYWcpXG4gICAgKTtcbiAgICB0aGlzLm1ldHJpY3MuZWNvSGVhbHRoICs9ICh0YXJnZXRFY28gLSB0aGlzLm1ldHJpY3MuZWNvSGVhbHRoKSAqIE1hdGgubWluKDEsIGR0ICogMS44KTtcblxuICAgIC8vIDUuIENvc3QtcGVyLU1XaCAoJC9NV2gpOiBGaXhlZCBDYXBFeCArIE9wRXggZGl2aWRlZCBieSBNVyBvdXRwdXRcbiAgICBjb25zdCBiYXNlQW5udWFsaXplZENvc3QgPSA1MjAwMCAqIHRoaXMuc2NlbmFyaW8uYmFzZUNhcEV4RmFjdG9yO1xuICAgIGNvbnN0IGNhbmFsQ29zdCA9IGZsb3cgKiAyNDAwMDtcbiAgICBjb25zdCBzb2xhckNhcEV4ID0gc29sYXIgKiA2ODAwMCAqIHRoaXMuc2NlbmFyaW8uYmFzZUNhcEV4RmFjdG9yO1xuICAgIGNvbnN0IGRyZWRnZXJPcEV4ID0gZHJlZGdlcnMgKiAxMjUwMDtcbiAgICBjb25zdCBlY29PcEV4ID0gZWNvQnVmICogMjEwMDA7XG4gICAgY29uc3QgdG90YWxDb3N0VW5pdHMgPSBiYXNlQW5udWFsaXplZENvc3QgKyBjYW5hbENvc3QgKyBzb2xhckNhcEV4ICsgZHJlZGdlck9wRXggKyBlY29PcEV4O1xuICAgIGNvbnN0IHJhd0Nvc3RQZXJNV2ggPSB0b3RhbENvc3RVbml0cyAvIE1hdGgubWF4KDYwMCwgdGhpcy5tZXRyaWNzLmVuZXJneU1XKTtcbiAgICBjb25zdCB0YXJnZXRDb3N0ID0gTWF0aC5tYXgoMjQsIE1hdGgubWluKDE0NSwgcmF3Q29zdFBlck1XaCArIHRoaXMuY29zdEJvbnVzKSk7XG4gICAgdGhpcy5tZXRyaWNzLmNvc3RQZXJNV2ggKz0gKHRhcmdldENvc3QgLSB0aGlzLm1ldHJpY3MuY29zdFBlck1XaCkgKiBNYXRoLm1pbigxLCBkdCAqIDIuMik7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaEF1ZGl0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgY29uc3QgbiA9IE1hdGgubWF4KDEsIHRoaXMuc2FtcGxlQ291bnQpO1xuICAgIGNvbnN0IGF2Z0VuZXJneU1XID0gTWF0aC5yb3VuZCh0aGlzLnN1bUVuZXJneSAvIG4pO1xuICAgIGNvbnN0IGF2Z0Vjb0hlYWx0aCA9IE1hdGgucm91bmQodGhpcy5zdW1FY28gLyBuKTtcbiAgICBjb25zdCBhdmdTYWx0Q29udHJvbCA9IE1hdGgucm91bmQodGhpcy5zdW1TYWx0IC8gbik7XG4gICAgY29uc3QgYXZnQ29zdFBlck1XaCA9IE1hdGgucm91bmQodGhpcy5zdW1Db3N0IC8gbik7XG5cbiAgICBjb25zdCB0ID0gdGhpcy5zY2VuYXJpby50YXJnZXRzO1xuICAgIGNvbnN0IHBhc3NlZEVuZXJneSA9IGF2Z0VuZXJneU1XID49IHQubWluRW5lcmd5TVc7XG4gICAgY29uc3QgcGFzc2VkRWNvID0gYXZnRWNvSGVhbHRoID49IHQubWluRWNvSGVhbHRoO1xuICAgIGNvbnN0IHBhc3NlZFNhbHQgPSBhdmdTYWx0Q29udHJvbCA+PSB0Lm1pblNhbHRDb250cm9sO1xuICAgIGNvbnN0IHBhc3NlZENvc3QgPSBhdmdDb3N0UGVyTVdoIDw9IHQubWF4Q29zdFBlck1XaDtcblxuICAgIC8vIFNjb3JlIG91dCBvZiAxMDAgKDI1IHB0cyBwZXIgbWV0cmljKVxuICAgIGNvbnN0IHNFbmVyZ3kgPSBNYXRoLm1pbigyNSwgTWF0aC5tYXgoMCwgKGF2Z0VuZXJneU1XIC8gdC5taW5FbmVyZ3lNVykgKiAyMykpO1xuICAgIGNvbnN0IHNFY28gPSBNYXRoLm1pbigyNSwgTWF0aC5tYXgoMCwgKGF2Z0Vjb0hlYWx0aCAvIHQubWluRWNvSGVhbHRoKSAqIDIzKSk7XG4gICAgY29uc3Qgc1NhbHQgPSBNYXRoLm1pbigyNSwgTWF0aC5tYXgoMCwgKGF2Z1NhbHRDb250cm9sIC8gdC5taW5TYWx0Q29udHJvbCkgKiAyMykpO1xuICAgIGNvbnN0IHNDb3N0ID0gTWF0aC5taW4oMjUsIE1hdGgubWF4KDAsICh0Lm1heENvc3RQZXJNV2ggLyBNYXRoLm1heCgyMCwgYXZnQ29zdFBlck1XaCkpICogMjMpKTtcbiAgICBjb25zdCBwYXNzQm9udXMgPSAocGFzc2VkRW5lcmd5ID8gMiA6IDApICsgKHBhc3NlZEVjbyA/IDIgOiAwKSArIChwYXNzZWRTYWx0ID8gMiA6IDApICsgKHBhc3NlZENvc3QgPyAyIDogMCk7XG4gICAgY29uc3Qgc2NvcmUgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc0VuZXJneSArIHNFY28gKyBzU2FsdCArIHNDb3N0ICsgcGFzc0JvbnVzKSk7XG5cbiAgICBjb25zdCBwYXNzQ291bnQgPSBbcGFzc2VkRW5lcmd5LCBwYXNzZWRFY28sIHBhc3NlZFNhbHQsIHBhc3NlZENvc3RdLmZpbHRlcihCb29sZWFuKS5sZW5ndGg7XG5cbiAgICBsZXQgdmVyZGljdDogQXVkaXRSZXBvcnRbJ3ZlcmRpY3QnXTtcbiAgICBsZXQgdmVyZGljdENsYXNzOiBBdWRpdFJlcG9ydFsndmVyZGljdENsYXNzJ107XG4gICAgbGV0IHN1bW1hcnk6IHN0cmluZztcblxuICAgIGlmIChwYXNzQ291bnQgPT09IDQgJiYgc2NvcmUgPj0gODIpIHtcbiAgICAgIHZlcmRpY3QgPSAnVklBQkxFIENJVklMIFRSSVVNUEgnO1xuICAgICAgdmVyZGljdENsYXNzID0gJ3ZlcmRpY3QtdHJpdW1waCc7XG4gICAgICBzdW1tYXJ5ID0gYE91dHN0YW5kaW5nIGVuZ2luZWVyaW5nIGF1ZGl0ISBZb3VyICR7dGhpcy5zY2VuYXJpby5uYW1lfSBibHVlcHJpbnQgaGl0IGFsbCA0IGZlYXNpYmlsaXR5IGJlbmNobWFya3MsIGRlbGl2ZXJpbmcgYWJ1bmRhbnQgY2xlYW4gcG93ZXIgd2hpbGUgcHJvdGVjdGluZyBkZXNlcnQgZWNvbG9neSBhbmQga2VlcGluZyBzYWx0IGFuZCBjb3N0cyB1bmRlciBjb250cm9sLmA7XG4gICAgfSBlbHNlIGlmIChwYXNzQ291bnQgPj0gMyB8fCBzY29yZSA+PSA2OCkge1xuICAgICAgdmVyZGljdCA9ICdDT05ESVRJT05BTCBBUFBST1ZBTCc7XG4gICAgICB2ZXJkaWN0Q2xhc3MgPSAndmVyZGljdC1jb25kaXRpb25hbCc7XG4gICAgICBzdW1tYXJ5ID0gYFByb21pc2luZyBibHVlcHJpbnQgd2l0aCByb29tIHRvIG9wdGltaXplLiBZb3UgY2xlYXJlZCAke3Bhc3NDb3VudH0gb2YgNCB0YXJnZXRzXHUyMDE0cmUtYmFsYW5jZSB5b3VyIHNsaWRlcnMgYW5kIGFjdGl2ZSBkcmVkZ2VyIGRpc3BhdGNoIHRvIHR1cm4gdGhpcyBpbnRvIGEgZnVsbCBDaXZpbCBUcml1bXBoLmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHZlcmRpY3QgPSAnV0hJVEUgRUxFUEhBTlQnO1xuICAgICAgdmVyZGljdENsYXNzID0gJ3ZlcmRpY3QtZWxlcGhhbnQnO1xuICAgICAgc3VtbWFyeSA9IGBGZWFzaWJpbGl0eSBhdWRpdCBmYWlsZWQgKCR7cGFzc0NvdW50fS80IHRhcmdldHMgbWV0KS4gSGlnaCBjb3N0cywgc2FsdCBidWlsZHVwLCBvciBlY29sb2dpY2FsIGhhcm0gbWFrZSB0aGlzIGJsdWVwcmludCBhIFwiV2hpdGUgRWxlcGhhbnRcIlx1MjAxNGEgZmxhc2h5IG1lZ2Fwcm9qZWN0IHRoYXQgZHJhaW5zIHJlc291cmNlcyBpbnN0ZWFkIG9mIGhlbHBpbmcgY29tbXVuaXRpZXMuYDtcbiAgICB9XG5cbiAgICBjb25zdCByZXBvcnQ6IEF1ZGl0UmVwb3J0ID0ge1xuICAgICAgc2NlbmFyaW9JZDogdGhpcy5zY2VuYXJpby5pZCxcbiAgICAgIHNjZW5hcmlvTmFtZTogdGhpcy5zY2VuYXJpby5uYW1lLFxuICAgICAgc2NvcmUsXG4gICAgICB2ZXJkaWN0LFxuICAgICAgdmVyZGljdENsYXNzLFxuICAgICAgc3VtbWFyeSxcbiAgICAgIHRha2Vhd2F5OiB0aGlzLnNjZW5hcmlvLnJlYWxXb3JsZE5vdGUsXG4gICAgICBhdmdFbmVyZ3lNVyxcbiAgICAgIGF2Z0Vjb0hlYWx0aCxcbiAgICAgIGF2Z1NhbHRDb250cm9sLFxuICAgICAgYXZnQ29zdFBlck1XaCxcbiAgICAgIHBhc3NlZEVuZXJneSxcbiAgICAgIHBhc3NlZEVjbyxcbiAgICAgIHBhc3NlZFNhbHQsXG4gICAgICBwYXNzZWRDb3N0LFxuICAgICAgY3Jpc2VzUmVzb2x2ZWQ6IHRoaXMuY3Jpc2VzUmVzb2x2ZWQsXG4gICAgICBzYWx0UGF0Y2hlc0NsZWFyZWQ6IHRoaXMuc2FsdFBhdGNoZXNDbGVhcmVkLFxuICAgIH07XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vbkF1ZGl0Q29tcGxldGUocmVwb3J0KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBCbHVlcHJpbnRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgR0xPU1NBUlksIFNDRU5BUklPUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgQmx1ZXByaW50U2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQge1xuICBBY3RpdmVDcmlzaXMsXG4gIEF1ZGl0UmVwb3J0LFxuICBDb25jZXB0SWQsXG4gIFNhdmVSZWNvcmQsXG4gIFNjZW5hcmlvSWQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVSZWNvcmQgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdEJ5U2NlbmFyaW86IHt9LFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG4gIGF1dG9FeHBsYWluOiB0cnVlLFxufTtcblxuZXhwb3J0IGNsYXNzIEJsdWVwcmludFVJIHtcbiAgcHJpdmF0ZSBzaW06IEJsdWVwcmludFNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IEJsdWVwcmludEF1ZGlvO1xuICBwcml2YXRlIHNlbGVjdGVkU2NlbmFyaW86IFNjZW5hcmlvSWQgPSAncWF0dGFyYSc7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVSZWNvcmQgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxJbmRleCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlQ3Jpc2lzTW9kYWxVaWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHNjZW5hcmlvR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2VuYXJpby1ncmlkJykhO1xuICBwcml2YXRlIHRpdGxlQmVzdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QtYmFkZ2UnKSE7XG4gIHByaXZhdGUgY2hrVHV0b3JpYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hrLXR1dG9yaWFsJykgYXMgSFRNTElucHV0RWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFNjZW5hcmlvTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NlbmFyaW8tbmFtZScpITtcbiAgcHJpdmF0ZSBodWRZZWFyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQteWVhci10ZXh0JykhO1xuICBwcml2YXRlIGh1ZEJhc2luRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmFzaW4tZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRZZWFyQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC15ZWFyLWJhcicpITtcblxuICBwcml2YXRlIHZhbEVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZW5lcmd5JykhO1xuICBwcml2YXRlIHRndEVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0Z3QtZW5lcmd5JykhO1xuICBwcml2YXRlIGJhckVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZW5lcmd5JykhO1xuXG4gIHByaXZhdGUgdmFsRWNvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1lY28nKSE7XG4gIHByaXZhdGUgdGd0RWNvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RndC1lY28nKSE7XG4gIHByaXZhdGUgYmFyRWNvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1lY28nKSE7XG5cbiAgcHJpdmF0ZSB2YWxTYWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zYWx0JykhO1xuICBwcml2YXRlIHRndFNhbHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGd0LXNhbHQnKSE7XG4gIHByaXZhdGUgYmFyU2FsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItc2FsdCcpITtcblxuICBwcml2YXRlIHZhbENvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWNvc3QnKSE7XG4gIHByaXZhdGUgdGd0Q29zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0Z3QtY29zdCcpITtcbiAgcHJpdmF0ZSBiYXJDb3N0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1jb3N0JykhO1xuXG4gIHByaXZhdGUgc2xpZGVySW50YWtlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1pbnRha2UnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclNvbGFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1zb2xhcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyRHJlZGdlcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWRyZWRnZXJzJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJFY28gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWVjbycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYmxJbnRha2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLWludGFrZScpITtcbiAgcHJpdmF0ZSBsYmxTb2xhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtc29sYXInKSE7XG4gIHByaXZhdGUgbGJsRHJlZGdlcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLWRyZWRnZXJzJykhO1xuICBwcml2YXRlIGxibEVjbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtZWNvJykhO1xuXG4gIHByaXZhdGUgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykhO1xuICBwcml2YXRlIGJ0blNwZWVkMSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtMScpITtcbiAgcHJpdmF0ZSBidG5TcGVlZDIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTInKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBkZWNrVG9nZ2xlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlY2stdG9nZ2xlLWJ0bicpITtcbiAgcHJpdmF0ZSBjb250cm9sRGVjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWRlY2snKSE7XG5cbiAgcHJpdmF0ZSBzdGF0dXNIZWFkbGluZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtaGVhZGxpbmUnKSE7XG4gIHByaXZhdGUgc3RhdHVzVGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy10aXAnKSE7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgdHV0b3JpYWxNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjcmlzaXNNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSByZXBvcnRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY2hrQXV0b1RpcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hrLWF1dG8tdGlwcycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogQmx1ZXByaW50U2ltdWxhdGlvbiwgYXVkaW86IEJsdWVwcmludEF1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5yZW5kZXJTY2VuYXJpb0NhcmRzKCk7XG4gICAgdGhpcy5yZW5kZXJHbG9zc2FyeUl0ZW1zKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VDb3B5KCk7XG4gICAgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZVJlY29yZD4oJ2dyZWVuX2Jhc2luX3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAuLi5sb2FkZWQsXG4gICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmJlc3RTY29yZSkgPyBsb2FkZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgIGJlc3RCeVNjZW5hcmlvOiBsb2FkZWQ/LmJlc3RCeVNjZW5hcmlvICYmIHR5cGVvZiBsb2FkZWQuYmVzdEJ5U2NlbmFyaW8gPT09ICdvYmplY3QnID8gbG9hZGVkLmJlc3RCeVNjZW5hcmlvIDoge30sXG4gICAgfTtcbiAgICB0aGlzLmNoa1R1dG9yaWFsLmNoZWNrZWQgPSAhdGhpcy5zYXZlRGF0YS50dXRvcmlhbENvbXBsZXRlZDtcbiAgICB0aGlzLmNoa0F1dG9UaXBzLmNoZWNrZWQgPSB0aGlzLnNhdmVEYXRhLmF1dG9FeHBsYWluO1xuICAgIHRoaXMudXBkYXRlQmVzdEJhZGdlKCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IGdyZWVuX2Jhc2luX3NhdmVfdjE6IHRoaXMuc2F2ZURhdGEgfSksIHtcbiAgICAgIGludGVydmFsTXM6IDE1MDAwLFxuICAgICAga2V5OiAnZ3JlZW5fYmFzaW5fc2F2ZV92MScsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJlc3RCYWRnZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdEJhZGdlLnRleHRDb250ZW50ID0gYEJFU1QgQVVESVQ6ICR7dGhpcy5zYXZlRGF0YS5iZXN0U2NvcmV9LzEwMGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0QmFkZ2UudGV4dENvbnRlbnQgPSAnTkVXIEZFQVNJQklMSVRZIEFVRElUJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZUNvcHkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNUb3VjaERldmljZSkge1xuICAgICAgdGhpcy5zdGF0dXNUaXAudGV4dENvbnRlbnQgPVxuICAgICAgICAnVGFwIHNhbHQgY3J1c3RzIHRvIGRpc3BhdGNoIGEgRHJlZGdlci4gVGFwIGZsYXNoaW5nIHJlZCBiZWFjb25zIHRvIHJlc29sdmUgY3Jpc2VzLic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTY2VuYXJpb0NhcmRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmFyaW9HcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaWQgb2YgT2JqZWN0LmtleXMoU0NFTkFSSU9TKSBhcyBTY2VuYXJpb0lkW10pIHtcbiAgICAgIGNvbnN0IHNjID0gU0NFTkFSSU9TW2lkXTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgc2NlbmFyaW8tY2FyZCAke2lkID09PSB0aGlzLnNlbGVjdGVkU2NlbmFyaW8gPyAnc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIGJ0bi5kYXRhc2V0LnNjZW5hcmlvID0gaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2NlbmFyaW8tdGl0bGVcIj5cbiAgICAgICAgICA8c3Bhbj4ke3NjLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2NlbmFyaW8tdGFnXCI+JHtzYy5zaG9ydFRhZ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2NlbmFyaW8tZGVzY1wiPiR7c2MuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTY2VuYXJpbyA9IGlkO1xuICAgICAgICB0aGlzLnJlbmRlclNjZW5hcmlvQ2FyZHMoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zY2VuYXJpb0dyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdsb3NzYXJ5SXRlbXMoKTogdm9pZCB7XG4gICAgY29uc3QgbGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICAgIGxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIE9iamVjdC52YWx1ZXMoR0xPU1NBUlkpKSB7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7Yy50aXRsZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Yy5wbGFpbkRlZmluaXRpb259PC9kaXY+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjVweDsgZm9udC1zaXplOjEyLjVweDsgY29sb3I6Izk5ZjZlNDtcIj48c3Ryb25nPkV2ZXJ5ZGF5IEV4YW1wbGU6PC9zdHJvbmc+ICR7Yy5ldmVyeWRheUFuYWxvZ3l9PC9kaXY+XG4gICAgICBgO1xuICAgICAgbGlzdC5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgc2NyZWVuIENUQVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtYXVkaXQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydEF1ZGl0KHRoaXMuc2VsZWN0ZWRTY2VuYXJpbywgIXRoaXMuY2hrVHV0b3JpYWwuY2hlY2tlZCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG5cbiAgICAvLyBNZXRyaWMgYm94ZXMgb3BlbiB0aGVpciBwbGFpbi1sYW5ndWFnZSBjb25jZXB0IGd1aWRlXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5tZXRyaWMtYm94W2RhdGEtY29uY2VwdF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIGNvbnN0IGNpZCA9IGVsLmRhdGFzZXQuY29uY2VwdCBhcyBDb25jZXB0SWQ7XG4gICAgICAgIGlmIChjaWQgJiYgR0xPU1NBUllbY2lkXSkgdGhpcy5vcGVuQ29uY2VwdE1vZGFsKGNpZCwgdHJ1ZSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIEVuZ2luZWVyaW5nIHBhcmFtZXRlciBzbGlkZXJzXG4gICAgdGhpcy5zbGlkZXJJbnRha2UuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIodGhpcy5zbGlkZXJJbnRha2UudmFsdWUpO1xuICAgICAgdGhpcy5zaW0uc2V0UGFyYW0oJ2ludGFrZUZsb3cnLCB2YWwpO1xuICAgICAgdGhpcy5sYmxJbnRha2UudGV4dENvbnRlbnQgPSBgJHt2YWx9JWA7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJTb2xhci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLnNsaWRlclNvbGFyLnZhbHVlKTtcbiAgICAgIHRoaXMuc2ltLnNldFBhcmFtKCdzb2xhckdyaWQnLCB2YWwpO1xuICAgICAgdGhpcy5sYmxTb2xhci50ZXh0Q29udGVudCA9IGAke3ZhbH0lYDtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckRyZWRnZXJzLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gTnVtYmVyKHRoaXMuc2xpZGVyRHJlZGdlcnMudmFsdWUpO1xuICAgICAgdGhpcy5zaW0uc2V0UGFyYW0oJ2RyZWRnZXJDb3VudCcsIHZhbCk7XG4gICAgICB0aGlzLmxibERyZWRnZXJzLnRleHRDb250ZW50ID0gYCR7dmFsfSAke3ZhbCA9PT0gMSA/ICdVbml0JyA6ICdVbml0cyd9YDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJFY28uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIodGhpcy5zbGlkZXJFY28udmFsdWUpO1xuICAgICAgdGhpcy5zaW0uc2V0UGFyYW0oJ2Vjb0J1ZmZlcicsIHZhbCk7XG4gICAgICB0aGlzLmxibEVjby50ZXh0Q29udGVudCA9IGAke3ZhbH0lYDtcbiAgICB9KTtcblxuICAgIC8vIFNwZWVkICYgUGF1c2UgYnV0dG9uc1xuICAgIHRoaXMuYnRuUGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gIXRoaXMuc2ltLnBhdXNlZDtcbiAgICAgIHRoaXMuc3luY1NwZWVkQnV0dG9ucygpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU3BlZWQxLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zaW0uc3BlZWQgPSAxO1xuICAgICAgdGhpcy5zeW5jU3BlZWRCdXR0b25zKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5TcGVlZDIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB0aGlzLnNpbS5zcGVlZCA9IDI7XG4gICAgICB0aGlzLnN5bmNTcGVlZEJ1dHRvbnMoKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb3NzYXJ5ICYgTXV0ZVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VHbG9zc2FyeSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktZG9uZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICAgIH0pO1xuXG4gICAgLy8gTW9iaWxlIGxhbmRzY2FwZSBjb2xsYXBzaWJsZSBjb250cm9sIGRlY2tcbiAgICB0aGlzLmRlY2tUb2dnbGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jb250cm9sRGVjay5jbGFzc0xpc3QudG9nZ2xlKCdtb2JpbGUtY29sbGFwc2VkJyk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCB3aXphcmQgY29udHJvbHNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXByZXYnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxJbmRleCA+IDApIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEluZGV4LS07XG4gICAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEluZGV4IDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsSW5kZXgrKztcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2xvc2VUdXRvcmlhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ29uY2VwdCBtb2RhbFxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNhdmVEYXRhLmF1dG9FeHBsYWluID0gdGhpcy5jaGtBdXRvVGlwcy5jaGVja2VkO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2dyZWVuX2Jhc2luX3NhdmVfdjEnLCB0aGlzLnNhdmVEYXRhKTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZXN1bWVGcm9tTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIC8vIEF1ZGl0IHJlcG9ydCBhY3Rpb25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBvcnQtcmVwbGF5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucmVwb3J0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0YXJ0QXVkaXQodGhpcy5zZWxlY3RlZFNjZW5hcmlvLCB0cnVlKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcG9ydC1tZW51JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucmVwb3J0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHRoaXMudXBkYXRlQmVzdEJhZGdlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRBdWRpdChzY2VuYXJpb0lkOiBTY2VuYXJpb0lkLCBza2lwVHV0b3JpYWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkU2NlbmFyaW8gPSBzY2VuYXJpb0lkO1xuICAgIHRoaXMuc2ltLnN0YXJ0U2NlbmFyaW8oc2NlbmFyaW9JZCk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXBvcnRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNyaXNpc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgLy8gU3luYyB0YXJnZXQgbGFiZWxzICYgc2xpZGVyc1xuICAgIGNvbnN0IHNjID0gdGhpcy5zaW0uc2NlbmFyaW87XG4gICAgdGhpcy5odWRTY2VuYXJpb05hbWUudGV4dENvbnRlbnQgPSBzYy5uYW1lLnRvVXBwZXJDYXNlKCk7XG4gICAgdGhpcy50Z3RFbmVyZ3kudGV4dENvbnRlbnQgPSBgXHUyMjY1JHtzYy50YXJnZXRzLm1pbkVuZXJneU1XfWA7XG4gICAgdGhpcy50Z3RFY28udGV4dENvbnRlbnQgPSBgXHUyMjY1JHtzYy50YXJnZXRzLm1pbkVjb0hlYWx0aH0lYDtcbiAgICB0aGlzLnRndFNhbHQudGV4dENvbnRlbnQgPSBgXHUyMjY1JHtzYy50YXJnZXRzLm1pblNhbHRDb250cm9sfSVgO1xuICAgIHRoaXMudGd0Q29zdC50ZXh0Q29udGVudCA9IGBcdTIyNjQkJHtzYy50YXJnZXRzLm1heENvc3RQZXJNV2h9YDtcbiAgICB0aGlzLnN5bmNTbGlkZXJzRnJvbVNpbSgpO1xuICAgIHRoaXMuc3luY1NwZWVkQnV0dG9ucygpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgaWYgKCFza2lwVHV0b3JpYWwpIHtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN5bmNTbGlkZXJzRnJvbVNpbSgpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gdGhpcy5zaW0ucGFyYW1zO1xuICAgIHRoaXMuc2xpZGVySW50YWtlLnZhbHVlID0gU3RyaW5nKHAuaW50YWtlRmxvdyk7XG4gICAgdGhpcy5sYmxJbnRha2UudGV4dENvbnRlbnQgPSBgJHtwLmludGFrZUZsb3d9JWA7XG4gICAgdGhpcy5zbGlkZXJTb2xhci52YWx1ZSA9IFN0cmluZyhwLnNvbGFyR3JpZCk7XG4gICAgdGhpcy5sYmxTb2xhci50ZXh0Q29udGVudCA9IGAke3Auc29sYXJHcmlkfSVgO1xuICAgIHRoaXMuc2xpZGVyRHJlZGdlcnMudmFsdWUgPSBTdHJpbmcocC5kcmVkZ2VyQ291bnQpO1xuICAgIHRoaXMubGJsRHJlZGdlcnMudGV4dENvbnRlbnQgPSBgJHtwLmRyZWRnZXJDb3VudH0gJHtwLmRyZWRnZXJDb3VudCA9PT0gMSA/ICdVbml0JyA6ICdVbml0cyd9YDtcbiAgICB0aGlzLnNsaWRlckVjby52YWx1ZSA9IFN0cmluZyhwLmVjb0J1ZmZlcik7XG4gICAgdGhpcy5sYmxFY28udGV4dENvbnRlbnQgPSBgJHtwLmVjb0J1ZmZlcn0lYDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1NwZWVkQnV0dG9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blBhdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS1zcGVlZCcsIHRoaXMuc2ltLnBhdXNlZCk7XG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHRoaXMuc2ltLnBhdXNlZCA/ICdcdTI1QjYnIDogJ0lJJztcbiAgICB0aGlzLmJ0blNwZWVkMS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtc3BlZWQnLCAhdGhpcy5zaW0ucGF1c2VkICYmIHRoaXMuc2ltLnNwZWVkID09PSAxKTtcbiAgICB0aGlzLmJ0blNwZWVkMi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtc3BlZWQnLCAhdGhpcy5zaW0ucGF1c2VkICYmIHRoaXMuc2ltLnNwZWVkID09PSAyKTtcbiAgfVxuXG4gIHByaXZhdGUgcGF1c2VGb3JNb2RhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLnBhdXNlZCkge1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IHRydWU7XG4gICAgICB0aGlzLnN5bmNTcGVlZEJ1dHRvbnMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc3VtZUZyb21Nb2RhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWRCeU1vZGFsICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IGZhbHNlO1xuICAgICAgdGhpcy5zeW5jU3BlZWRCdXR0b25zKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5UdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAwO1xuICAgIHRoaXMucGF1c2VGb3JNb2RhbCgpO1xuICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2F2ZURhdGEudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdncmVlbl9iYXNpbl9zYXZlX3YxJywgdGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy5yZXN1bWVGcm9tTW9kYWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxTdGVwKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsSW5kZXhdO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1sYWJlbCcpIS50ZXh0Q29udGVudCA9XG4gICAgICBgRU5HSU5FRVJJTkcgQlJJRUZJTkcgLy8gU1RFUCAke3RoaXMudHV0b3JpYWxJbmRleCArIDF9IE9GICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpIS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhLnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGlwJykhLnRleHRDb250ZW50ID0gc3RlcC50aXA7XG5cbiAgICBjb25zdCBwcmV2QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtcHJldicpITtcbiAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpITtcbiAgICBwcmV2QnRuLnN0eWxlLnZpc2liaWxpdHkgPSB0aGlzLnR1dG9yaWFsSW5kZXggPT09IDAgPyAnaGlkZGVuJyA6ICd2aXNpYmxlJztcbiAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gdGhpcy50dXRvcmlhbEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ0JFR0lOIEFVRElUJyA6ICdORVhUJztcblxuICAgIGNvbnN0IGRvdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWRvdHMnKSE7XG4gICAgZG90cy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBkb3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRvdC5jbGFzc05hbWUgPSBgc3RlcC1kb3QgJHtpID09PSB0aGlzLnR1dG9yaWFsSW5kZXggPyAnYWN0aXZlJyA6ICcnfWA7XG4gICAgICBkb3RzLmFwcGVuZENoaWxkKGRvdCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5Db25jZXB0TW9kYWwoaWQ6IENvbmNlcHRJZCwgbWFudWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoIW1hbnVhbCAmJiAhdGhpcy5zYXZlRGF0YS5hdXRvRXhwbGFpbikgcmV0dXJuO1xuICAgIGlmICghdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuY3Jpc2lzTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgYyA9IEdMT1NTQVJZW2lkXTtcbiAgICBpZiAoIWMpIHJldHVybjtcbiAgICB0aGlzLnBhdXNlRm9yTW9kYWwoKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10YWcnKSEudGV4dENvbnRlbnQgPSBjLnRhZztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpIS50ZXh0Q29udGVudCA9IGMudGl0bGU7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpIS50ZXh0Q29udGVudCA9IGMucGxhaW5EZWZpbml0aW9uO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWFuYWxvZ3knKSEuaW5uZXJIVE1MID1cbiAgICAgIGA8c3Ryb25nPkV2ZXJ5ZGF5IEFuYWxvZ3k6PC9zdHJvbmc+ICR7Yy5ldmVyeWRheUFuYWxvZ3l9YDtcbiAgICB0aGlzLmNoa0F1dG9UaXBzLmNoZWNrZWQgPSB0aGlzLnNhdmVEYXRhLmF1dG9FeHBsYWluO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIG9wZW5DcmlzaXNNb2RhbChjcmlzaXM6IEFjdGl2ZUNyaXNpcyk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ3Jpc2lzTW9kYWxVaWQgPSBjcmlzaXMudWlkO1xuICAgIHRoaXMucGF1c2VGb3JNb2RhbCgpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtem9uZS1sYWJlbCcpIS50ZXh0Q29udGVudCA9IGNyaXNpcy50ZW1wbGF0ZS56b25lTGFiZWw7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NyaXNpcy10aXRsZScpIS50ZXh0Q29udGVudCA9IGNyaXNpcy50ZW1wbGF0ZS50aXRsZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLWRlc2MnKSEudGV4dENvbnRlbnQgPSBjcmlzaXMudGVtcGxhdGUuZGVzY3JpcHRpb247XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NyaXNpcy1jb250ZXh0JykhLmlubmVySFRNTCA9XG4gICAgICBgPHN0cm9uZz5SZWFsLVdvcmxkIEVuZ2luZWVyaW5nOjwvc3Ryb25nPiAke2NyaXNpcy50ZW1wbGF0ZS5yZWFsV29ybGRDb250ZXh0fWA7XG5cbiAgICBjb25zdCBjaG9pY2VzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLWNob2ljZXMnKSE7XG4gICAgY2hvaWNlc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGNyaXNpcy50ZW1wbGF0ZS5jaG9pY2VzLmZvckVhY2goKGNoLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY3Jpc2lzLWNob2ljZS1idG4nO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj4ke2NoLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtaW1wYWN0XCI+JHtjaC5pbXBhY3RUZXh0fTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuY2hvb3NlQ3Jpc2lzT3B0aW9uKGlkeCk7XG4gICAgICB9KTtcbiAgICAgIGNob2ljZXNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jcmlzaXNNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBjaG9vc2VDcmlzaXNPcHRpb24oY2hvaWNlSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUNyaXNpc01vZGFsVWlkID09PSBudWxsKSByZXR1cm47XG4gICAgdGhpcy5zaW0ucmVzb2x2ZUNyaXNpcyh0aGlzLmFjdGl2ZUNyaXNpc01vZGFsVWlkLCBjaG9pY2VJbmRleCk7XG4gICAgdGhpcy5hY3RpdmVDcmlzaXNNb2RhbFVpZCA9IG51bGw7XG4gICAgdGhpcy5jcmlzaXNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNTbGlkZXJzRnJvbVNpbSgpO1xuICAgIHRoaXMucmVzdW1lRnJvbU1vZGFsKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlRm9yTW9kYWwoKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdW1lRnJvbU1vZGFsKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhdHVzVG9hc3QoaGVhZGxpbmU6IHN0cmluZywgZGV0YWlsOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXR1c0hlYWRsaW5lLnRleHRDb250ZW50ID0gaGVhZGxpbmU7XG4gICAgdGhpcy5zdGF0dXNUaXAudGV4dENvbnRlbnQgPSBkZXRhaWw7XG4gIH1cblxuICBwdWJsaWMgc2hvd0F1ZGl0UmVwb3J0KHJlcG9ydDogQXVkaXRSZXBvcnQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDb21wbGV0ZSgpO1xuICAgIHRoaXMuY3Jpc2lzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICAvLyBQZXJzaXN0IGJlc3Qgc2NvcmVcbiAgICBpZiAocmVwb3J0LnNjb3JlID4gdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlID0gcmVwb3J0LnNjb3JlO1xuICAgIH1cbiAgICBjb25zdCBwcmV2U2MgPSB0aGlzLnNhdmVEYXRhLmJlc3RCeVNjZW5hcmlvW3JlcG9ydC5zY2VuYXJpb0lkXSA/PyAwO1xuICAgIGlmIChyZXBvcnQuc2NvcmUgPiBwcmV2U2MpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdEJ5U2NlbmFyaW9bcmVwb3J0LnNjZW5hcmlvSWRdID0gcmVwb3J0LnNjb3JlO1xuICAgIH1cbiAgICB2b2lkIHNhdmVTdGF0ZSgnZ3JlZW5fYmFzaW5fc2F2ZV92MScsIHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1zY2VuYXJpby10YWcnKSEudGV4dENvbnRlbnQgPSByZXBvcnQuc2NlbmFyaW9OYW1lLnRvVXBwZXJDYXNlKCk7XG4gICAgY29uc3QgYmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC12ZXJkaWN0LWJhbm5lcicpITtcbiAgICBiYW5uZXIuY2xhc3NOYW1lID0gYHZlcmRpY3QtYmFubmVyICR7cmVwb3J0LnZlcmRpY3RDbGFzc31gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtdmVyZGljdC1sYWJlbCcpIS50ZXh0Q29udGVudCA9IHJlcG9ydC52ZXJkaWN0O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtc2NvcmUnKSEudGV4dENvbnRlbnQgPSBgJHtyZXBvcnQuc2NvcmV9LzEwMGA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1zdW1tYXJ5JykhLnRleHRDb250ZW50ID0gcmVwb3J0LnN1bW1hcnk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC10YWtlYXdheScpIS5pbm5lckhUTUwgPVxuICAgICAgYDxzdHJvbmc+UmVhbC1Xb3JsZCBDb250ZXh0Ojwvc3Ryb25nPiAke3JlcG9ydC50YWtlYXdheX1gO1xuXG4gICAgY29uc3QgdCA9IFNDRU5BUklPU1tyZXBvcnQuc2NlbmFyaW9JZF0udGFyZ2V0cztcbiAgICBjb25zdCBncmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1ncmlkJykhO1xuICAgIGdyaWQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1tZXRyaWNcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1tZXRyaWMtdG9wXCI+PHNwYW4+RU5FUkdZIE9VVFBVVDwvc3Bhbj48c3BhbiBjbGFzcz1cIiR7cmVwb3J0LnBhc3NlZEVuZXJneSA/ICdiYWRnZS1wYXNzJyA6ICdiYWRnZS1mYWlsJ31cIj4ke3JlcG9ydC5wYXNzZWRFbmVyZ3kgPyAnUEFTUycgOiAnQkVMT1cnfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1tZXRyaWMtdmFsXCI+JHtyZXBvcnQuYXZnRW5lcmd5TVcudG9Mb2NhbGVTdHJpbmcoKX0gTVcgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTFweDtjb2xvcjojN2RkM2ZjO1wiPihUYXJnZXQgXHUyMjY1JHt0Lm1pbkVuZXJneU1XfSk8L3NwYW4+PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtbWV0cmljXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtbWV0cmljLXRvcFwiPjxzcGFuPkVDTyBIRUFMVEg8L3NwYW4+PHNwYW4gY2xhc3M9XCIke3JlcG9ydC5wYXNzZWRFY28gPyAnYmFkZ2UtcGFzcycgOiAnYmFkZ2UtZmFpbCd9XCI+JHtyZXBvcnQucGFzc2VkRWNvID8gJ1BBU1MnIDogJ0JFTE9XJ308L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtbWV0cmljLXZhbFwiPiR7cmVwb3J0LmF2Z0Vjb0hlYWx0aH0lIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjExcHg7Y29sb3I6IzdkZDNmYztcIj4oVGFyZ2V0IFx1MjI2NSR7dC5taW5FY29IZWFsdGh9JSk8L3NwYW4+PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtbWV0cmljXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtbWV0cmljLXRvcFwiPjxzcGFuPlNBTFQgQ09OVFJPTDwvc3Bhbj48c3BhbiBjbGFzcz1cIiR7cmVwb3J0LnBhc3NlZFNhbHQgPyAnYmFkZ2UtcGFzcycgOiAnYmFkZ2UtZmFpbCd9XCI+JHtyZXBvcnQucGFzc2VkU2FsdCA/ICdQQVNTJyA6ICdCRUxPVyd9PC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LW1ldHJpYy12YWxcIj4ke3JlcG9ydC5hdmdTYWx0Q29udHJvbH0lIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjExcHg7Y29sb3I6IzdkZDNmYztcIj4oVGFyZ2V0IFx1MjI2NSR7dC5taW5TYWx0Q29udHJvbH0lKTwvc3Bhbj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1tZXRyaWNcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1tZXRyaWMtdG9wXCI+PHNwYW4+Q09TVCAvIE1XaDwvc3Bhbj48c3BhbiBjbGFzcz1cIiR7cmVwb3J0LnBhc3NlZENvc3QgPyAnYmFkZ2UtcGFzcycgOiAnYmFkZ2UtZmFpbCd9XCI+JHtyZXBvcnQucGFzc2VkQ29zdCA/ICdQQVNTJyA6ICdPVkVSJ308L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtbWV0cmljLXZhbFwiPiQke3JlcG9ydC5hdmdDb3N0UGVyTVdofS9NV2ggPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTFweDtjb2xvcjojN2RkM2ZjO1wiPihUYXJnZXQgXHUyMjY0JCR7dC5tYXhDb3N0UGVyTVdofSk8L3NwYW4+PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5yZXBvcnRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyByZWZyZXNoSHVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgbSA9IHRoaXMuc2ltLm1ldHJpY3M7XG4gICAgY29uc3QgdCA9IHRoaXMuc2ltLnNjZW5hcmlvLnRhcmdldHM7XG5cbiAgICB0aGlzLmh1ZFllYXJUZXh0LnRleHRDb250ZW50ID0gYFlSICR7dGhpcy5zaW0uYXVkaXRZZWFyLnRvRml4ZWQoMSl9IC8gMTBgO1xuICAgIHRoaXMuaHVkQmFzaW5GaWxsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChtLmJhc2luRmlsbCAqIDEwMCl9JSBGVUxMYDtcbiAgICB0aGlzLmh1ZFllYXJCYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsICh0aGlzLnNpbS5hdWRpdFllYXIgLyAxMCkgKiAxMDApfSVgO1xuXG4gICAgLy8gRW5lcmd5XG4gICAgY29uc3QgZU1XID0gTWF0aC5yb3VuZChtLmVuZXJneU1XKTtcbiAgICB0aGlzLnZhbEVuZXJneS50ZXh0Q29udGVudCA9IGAke2VNVy50b0xvY2FsZVN0cmluZygpfSBNV2A7XG4gICAgY29uc3QgZVBjdCA9IE1hdGgubWluKDEwMCwgKGVNVyAvICh0Lm1pbkVuZXJneU1XICogMS4yNSkpICogMTAwKTtcbiAgICB0aGlzLmJhckVuZXJneS5zdHlsZS53aWR0aCA9IGAke2VQY3R9JWA7XG4gICAgdGhpcy5iYXJFbmVyZ3kuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gZU1XID49IHQubWluRW5lcmd5TVcgPyAnIzM0ZDM5OScgOiBlTVcgPj0gdC5taW5FbmVyZ3lNVyAqIDAuOCA/ICcjZmJiZjI0JyA6ICcjZjg3MTcxJztcblxuICAgIC8vIEVjbyBIZWFsdGhcbiAgICBjb25zdCBlY28gPSBNYXRoLnJvdW5kKG0uZWNvSGVhbHRoKTtcbiAgICB0aGlzLnZhbEVjby50ZXh0Q29udGVudCA9IGAke2Vjb30lYDtcbiAgICB0aGlzLmJhckVjby5zdHlsZS53aWR0aCA9IGAke2Vjb30lYDtcbiAgICB0aGlzLmJhckVjby5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSBlY28gPj0gdC5taW5FY29IZWFsdGggPyAnIzM0ZDM5OScgOiBlY28gPj0gNDggPyAnI2ZiYmYyNCcgOiAnI2Y4NzE3MSc7XG5cbiAgICAvLyBTYWx0IENvbnRyb2xcbiAgICBjb25zdCBzYWx0ID0gTWF0aC5yb3VuZChtLnNhbHRDb250cm9sKTtcbiAgICB0aGlzLnZhbFNhbHQudGV4dENvbnRlbnQgPSBgJHtzYWx0fSVgO1xuICAgIHRoaXMuYmFyU2FsdC5zdHlsZS53aWR0aCA9IGAke3NhbHR9JWA7XG4gICAgdGhpcy5iYXJTYWx0LnN0eWxlLmJhY2tncm91bmRDb2xvciA9IHNhbHQgPj0gdC5taW5TYWx0Q29udHJvbCA/ICcjMzhiZGY4JyA6IHNhbHQgPj0gNDggPyAnI2ZiYmYyNCcgOiAnI2Y4NzE3MSc7XG5cbiAgICAvLyBDb3N0IC8gTVdoIChsb3dlciBpcyBiZXR0ZXIpXG4gICAgY29uc3QgY29zdCA9IE1hdGgucm91bmQobS5jb3N0UGVyTVdoKTtcbiAgICB0aGlzLnZhbENvc3QudGV4dENvbnRlbnQgPSBgJCR7Y29zdH1gO1xuICAgIGNvbnN0IGNvc3RHb29kUGN0ID0gTWF0aC5tYXgoOCwgTWF0aC5taW4oMTAwLCAoMSAtIChjb3N0IC0gMjUpIC8gMTAwKSAqIDEwMCkpO1xuICAgIHRoaXMuYmFyQ29zdC5zdHlsZS53aWR0aCA9IGAke2Nvc3RHb29kUGN0fSVgO1xuICAgIHRoaXMuYmFyQ29zdC5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSBjb3N0IDw9IHQubWF4Q29zdFBlck1XaCA/ICcjMzRkMzk5JyA6IGNvc3QgPD0gdC5tYXhDb3N0UGVyTVdoICsgMTUgPyAnI2ZiYmYyNCcgOiAnI2Y4NzE3MSc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1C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
