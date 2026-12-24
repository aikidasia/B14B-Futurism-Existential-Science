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

  // ../tmp/pf-build-phaser-shim-pgpsBC/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-pgpsBC/phaser-global-shim.cjs"(exports, module) {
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
  var TRACKS = {
    bgm: "assets/audio/lab_ambient.mp3",
    tick: "assets/audio/sfx_tick.wav",
    click: "assets/audio/sfx_click.wav",
    chime: "assets/audio/sfx_chime.wav",
    spray: "assets/audio/sfx_spray.wav",
    warning: "assets/audio/sfx_warning.wav",
    shock: "assets/audio/sfx_shock.wav",
    victory: "assets/audio/sfx_victory.wav"
  };
  var LabAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.52,
        muteStorageKey: "sky_shield_balance_muted",
        defaultSfxMinGapMs: 65
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.26, fadeMs: 700 });
      }
    }
    playTick() {
      this.manager.playSfx("tick", { volume: 0.32, jitter: 0.06, minGapMs: 75 });
    }
    playClick() {
      this.manager.playSfx("click", { volume: 0.42, jitter: 0.04, minGapMs: 60 });
    }
    playChime() {
      this.manager.playSfx("chime", { volume: 0.48, minGapMs: 180 });
    }
    playSpray() {
      this.manager.playSfx("spray", { volume: 0.36, minGapMs: 420 });
    }
    playWarning() {
      this.manager.playSfx("warning", { volume: 0.45, minGapMs: 900 });
    }
    playShock() {
      this.manager.playSfx("shock", { volume: 0.62, minGapMs: 1200 });
    }
    playVictory() {
      this.manager.playSfx("victory", { volume: 0.56, minGapMs: 500 });
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/scenes/CutawayScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var CutawayScene = class extends import_phaser.default.Scene {
    simState = null;
    isTitleDemo = true;
    elapsed = 0;
    bgImage;
    energyHub;
    coralLeft;
    coralRight;
    jets = [];
    oceanOverlayGfx;
    worldGfx;
    fxGfx;
    shockOverlayGfx;
    layerLabels = [];
    sunRays = [];
    particles = [];
    clouds = [];
    rainDrops = [];
    smokeWisps = [];
    oceanBubbles = [];
    // Cached responsive layout bounds
    vw = 1280;
    vh = 720;
    topInset = 76;
    bottomInset = 152;
    spaceBottomY = 180;
    stratoBottomY = 310;
    tropoBottomY = 460;
    surfaceY = 470;
    oceanBottomY = 568;
    onReadyCallback;
    constructor() {
      super({ key: "CutawayScene" });
    }
    setReadyCallback(cb) {
      this.onReadyCallback = cb;
    }
    syncSimState(state, isTitleDemo) {
      this.simState = state;
      this.isTitleDemo = isTitleDemo;
    }
    preload() {
      this.load.image("bg_cutaway", "assets/backgrounds/atmosphere_cutaway.png");
      this.load.image("research_jet", "assets/sprites/research_jet.png");
      this.load.spritesheet("coral_reef", "assets/sprites/coral_reef_states_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("energy_hub", "assets/sprites/energy_hub_states_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.elapsed = 0;
      this.jets = [];
      this.layerLabels = [];
      this.bgImage = this.add.image(0, 0, "bg_cutaway").setOrigin(0.5, 0.5).setDepth(0);
      this.oceanOverlayGfx = this.add.graphics().setDepth(2);
      this.energyHub = this.add.sprite(0, 0, "energy_hub", 0).setOrigin(0.5, 0.88).setDepth(4);
      this.coralLeft = this.add.sprite(0, 0, "coral_reef", 0).setOrigin(0.5, 0.9).setDepth(4);
      this.coralRight = this.add.sprite(0, 0, "coral_reef", 0).setOrigin(0.5, 0.9).setDepth(4);
      this.worldGfx = this.add.graphics().setDepth(6);
      for (let i = 0; i < 3; i++) {
        const jet = this.add.image(-200, 0, "research_jet").setOrigin(0.5, 0.5).setDepth(8).setVisible(false);
        this.jets.push(jet);
      }
      this.fxGfx = this.add.graphics().setDepth(10);
      this.shockOverlayGfx = this.add.graphics().setDepth(12);
      const labelStyle = {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e0f2fe",
        backgroundColor: "rgba(8, 19, 36, 0.58)",
        padding: { x: 7, y: 3 }
      };
      const layerNames = [
        "SPACE \xB7 INCOMING SUNLIGHT",
        "STRATOSPHERE \xB7 ~20 KM",
        "TROPOSPHERE \xB7 WEATHER & MONSOONS",
        "OCEAN & COAST"
      ];
      for (const name of layerNames) {
        const txt = this.add.text(14, 0, name, labelStyle).setDepth(14).setAlpha(0.92);
        this.layerLabels.push(txt);
      }
      this.initAmbientEntities();
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.onReadyCallback?.();
    }
    initAmbientEntities() {
      this.sunRays = [];
      for (let i = 0; i < 9; i++) {
        this.sunRays.push({
          xNorm: 0.14 + i / 8 * 0.74,
          phase: i * 0.13 % 1,
          speed: 0.24 + i % 3 * 0.03,
          reflected: false
        });
      }
      this.particles = [];
      for (let i = 0; i < 65; i++) {
        this.particles.push({
          xNorm: (i * 0.0173 + 0.05) % 1,
          yOffset: i * 37 % 100 / 100 - 0.5,
          speed: 0.035 + i % 5 * 0.012,
          size: 1.6 + i % 3 * 0.9,
          alpha: 0.35 + i % 4 * 0.16
        });
      }
      this.clouds = [
        { xNorm: 0.18, yNorm: 0.36, scale: 1, speed: 0.012 },
        { xNorm: 0.42, yNorm: 0.48, scale: 0.85, speed: 9e-3 },
        { xNorm: 0.68, yNorm: 0.32, scale: 1.1, speed: 0.011 },
        { xNorm: 0.86, yNorm: 0.52, scale: 0.75, speed: 0.014 }
      ];
      this.rainDrops = [];
      for (let i = 0; i < 42; i++) {
        this.rainDrops.push({
          xNorm: 0.1 + i * 29 % 100 / 100 * 0.46,
          yNorm: i * 19 % 100 / 100,
          speed: 0.55 + i % 4 * 0.14,
          len: 8 + i % 3 * 4
        });
      }
      this.smokeWisps = [];
      for (let i = 0; i < 8; i++) {
        this.smokeWisps.push({
          xOffset: (i % 3 - 1) * 14,
          yOffset: 0,
          phase: i / 8,
          size: 5 + i % 3 * 2.5
        });
      }
      this.oceanBubbles = [];
      for (let i = 0; i < 16; i++) {
        this.oceanBubbles.push({
          xNorm: 0.5 + i * 23 % 100 / 100 * 0.44,
          phase: i * 0.07 % 1,
          size: 2.2 + i % 3 * 1.1
        });
      }
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(width, height) {
      this.vw = Math.max(320, width);
      this.vh = Math.max(320, height);
      const isPortrait = this.vh > this.vw * 1.05;
      const isCompact = this.vw < 720 || this.vh < 500;
      this.topInset = isPortrait ? 114 : isCompact ? 64 : 74;
      this.bottomInset = isPortrait ? 202 : isCompact ? 132 : 156;
      const playH = Math.max(180, this.vh - this.topInset - this.bottomInset);
      const bgScaleX = this.vw / 2048;
      const bgScaleY = this.vh / 1024;
      const bgScale = Math.max(bgScaleX, bgScaleY);
      this.bgImage.setPosition(this.vw * 0.5, this.vh * 0.5).setScale(bgScale);
      const bgH = 1024 * bgScale;
      const bgTop = this.vh * 0.5 - bgH * 0.5;
      const bgY = (norm) => bgTop + bgH * norm;
      this.spaceBottomY = import_phaser.default.Math.Clamp(bgY(0.25), this.topInset + 32, this.vh * 0.34);
      this.stratoBottomY = import_phaser.default.Math.Clamp(bgY(0.5), this.spaceBottomY + 48, this.vh * 0.56);
      this.tropoBottomY = import_phaser.default.Math.Clamp(bgY(0.735), this.stratoBottomY + 52, this.vh - this.bottomInset - 36);
      this.surfaceY = import_phaser.default.Math.Clamp(bgY(0.755), this.tropoBottomY + 4, this.vh - this.bottomInset - 22);
      this.oceanBottomY = Math.min(this.vh - this.bottomInset + 24, bgY(0.93));
      const hubScale = import_phaser.default.Math.Clamp(Math.min(this.vw / 1280, playH / 460) * 0.34, 0.16, 0.36);
      this.energyHub.setPosition(this.vw * (isPortrait ? 0.22 : 0.23), bgY(0.745)).setScale(hubScale);
      const coralScale = import_phaser.default.Math.Clamp(Math.min(this.vw / 1280, playH / 460) * 0.32, 0.15, 0.33);
      const coralY = import_phaser.default.Math.Clamp(bgY(0.89), this.surfaceY + 34, this.vh - this.bottomInset + 6);
      this.coralLeft.setPosition(this.vw * (isPortrait ? 0.62 : 0.58), coralY).setScale(coralScale);
      this.coralRight.setPosition(this.vw * (isPortrait ? 0.84 : 0.78), coralY + 4).setScale(coralScale * 0.84).setFlipX(true);
      const jetScale = import_phaser.default.Math.Clamp(Math.min(this.vw / 1280, playH / 460) * 0.34, 0.18, 0.34);
      for (const jet of this.jets) {
        jet.setScale(jetScale);
      }
      const labelFontSize = isCompact ? "10px" : "11px";
      const labelYs = [
        this.topInset + 8,
        this.spaceBottomY + 8,
        this.stratoBottomY + 8,
        this.tropoBottomY + 4
      ];
      this.layerLabels.forEach((lbl, idx) => {
        lbl.setFontSize(labelFontSize);
        lbl.setPosition(isPortrait ? 10 : 16, labelYs[idx]);
        lbl.setVisible(playH >= 200);
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      const aerosolLevel = this.isTitleDemo ? 28 + Math.sin(this.elapsed * 0.5) * 16 : this.simState?.aerosolLevel ?? 0;
      const aerosolCooling = this.isTitleDemo ? aerosolLevel / 100 * 1.4 : this.simState?.aerosolCooling ?? 0;
      const emissionsCuts = this.isTitleDemo ? 55 : this.simState?.emissionsCuts ?? 15;
      const tempAnomaly = this.isTitleDemo ? 1.35 : this.simState?.tempAnomaly ?? 1.25;
      const oceanPh = this.isTitleDemo ? 8.04 : this.simState?.oceanPh ?? 8.06;
      const monsoon = this.isTitleDemo ? 88 : this.simState?.monsoonStability ?? 94;
      const co2Ppm = this.isTitleDemo ? 430 : this.simState?.co2Ppm ?? 425;
      const shockIntensity = this.isTitleDemo ? 0 : this.simState?.terminationShockIntensity ?? 0;
      const hubFrame = emissionsCuts >= 72 ? 2 : emissionsCuts >= 38 ? 1 : 0;
      if (this.energyHub.frame.name !== String(hubFrame)) {
        this.energyHub.setFrame(hubFrame);
      }
      const coralFrame = oceanPh <= 7.89 ? 2 : oceanPh <= 7.97 ? 1 : 0;
      if (this.coralLeft.frame.name !== String(coralFrame)) {
        this.coralLeft.setFrame(coralFrame);
        this.coralRight.setFrame(coralFrame);
      }
      const sway = Math.sin(this.elapsed * 1.6) * 0.025;
      this.coralLeft.setRotation(sway);
      this.coralRight.setRotation(-sway * 0.9);
      this.drawOceanAndSurface(dt, tempAnomaly, oceanPh, co2Ppm);
      this.drawAtmosphere(dt, aerosolLevel, aerosolCooling, monsoon, tempAnomaly);
      this.updateJets(dt, aerosolLevel);
      this.drawForegroundEffects(dt, emissionsCuts, shockIntensity);
    }
    drawOceanAndSurface(dt, tempAnomaly, oceanPh, co2Ppm) {
      const g = this.oceanOverlayGfx;
      g.clear();
      const oceanLeftX = this.vw * 0.44;
      const oceanW = this.vw - oceanLeftX;
      const oceanH = Math.max(30, this.oceanBottomY - this.surfaceY + 18);
      const acidSeverity = import_phaser.default.Math.Clamp((8.04 - oceanPh) / 0.22, 0, 1);
      if (acidSeverity > 0.04) {
        g.fillStyle(7044918, acidSeverity * 0.36);
        g.fillRect(oceanLeftX, this.surfaceY, oceanW, oceanH);
      }
      g.lineStyle(2, acidSeverity > 0.5 ? 14285213 : 8246268, 0.55);
      g.beginPath();
      for (let x = oceanLeftX; x <= this.vw; x += 18) {
        const waveY = this.surfaceY + Math.sin(x * 0.03 + this.elapsed * 2.4) * 2.2;
        if (x === oceanLeftX) g.moveTo(x, waveY);
        else g.lineTo(x, waveY);
      }
      g.strokePath();
      const co2Factor = import_phaser.default.Math.Clamp((co2Ppm - 410) / 220, 0.08, 1);
      g.fillStyle(14870768, 0.32 * co2Factor);
      for (const b of this.oceanBubbles) {
        b.phase = (b.phase + dt * (0.18 + co2Factor * 0.16)) % 1;
        const bx = b.xNorm * this.vw + Math.sin(this.elapsed * 2 + b.xNorm * 20) * 4;
        const by = this.surfaceY + 8 + b.phase * (oceanH - 18);
        g.fillCircle(bx, by, b.size * (0.7 + 0.5 * co2Factor));
      }
      const iceFraction = import_phaser.default.Math.Clamp(1 - (tempAnomaly - 1.1) / 2, 0.08, 1);
      const iceMaxW = Math.min(110, this.vw * 0.11);
      const iceW = iceMaxW * iceFraction;
      const iceH = Math.max(6, 14 * iceFraction);
      const iceX = this.vw * 0.455;
      const iceY = this.surfaceY - iceH * 0.45;
      g.fillStyle(14742270, 0.92);
      g.fillRoundedRect(iceX, iceY, iceW, iceH, 5);
      g.fillStyle(12248829, 0.7);
      g.fillRoundedRect(iceX + 4, iceY + iceH * 0.55, Math.max(4, iceW - 8), iceH * 0.45, 3);
    }
    drawAtmosphere(dt, aerosolLevel, aerosolCooling, monsoon, tempAnomaly) {
      const g = this.worldGfx;
      g.clear();
      const stratoMidY = (this.spaceBottomY + this.stratoBottomY) * 0.5;
      const stratoH = Math.max(24, this.stratoBottomY - this.spaceBottomY);
      const tropoH = Math.max(30, this.tropoBottomY - this.stratoBottomY);
      this.drawDashedLine(g, 0, this.spaceBottomY, this.vw, this.spaceBottomY, 9684477, 0.25);
      this.drawDashedLine(g, 0, this.stratoBottomY, this.vw, this.stratoBottomY, 12248829, 0.28);
      const sunX = this.vw * 0.5;
      const sunY = this.topInset + (this.spaceBottomY - this.topInset) * 0.36;
      const pulse = 1 + Math.sin(this.elapsed * 2.1) * 0.06;
      g.fillStyle(16707722, 0.14);
      g.fillCircle(sunX, sunY, 40 * pulse);
      g.fillStyle(16638023, 0.3);
      g.fillCircle(sunX, sunY, 24 * pulse);
      g.fillStyle(16710083, 0.95);
      g.fillCircle(sunX, sunY, 13);
      const shieldOpacity = import_phaser.default.Math.Clamp(aerosolCooling / 1.8, 0, 1);
      if (shieldOpacity > 0.02) {
        g.fillStyle(14742270, shieldOpacity * 0.24);
        g.fillRect(0, stratoMidY - stratoH * 0.26, this.vw, stratoH * 0.52);
        g.fillStyle(6809849, shieldOpacity * 0.14);
        g.fillRect(0, stratoMidY - stratoH * 0.12, this.vw, stratoH * 0.24);
        const activeCount = Math.floor(this.particles.length * Math.max(0.15, shieldOpacity));
        for (let i = 0; i < activeCount; i++) {
          const p = this.particles[i];
          p.xNorm = (p.xNorm + p.speed * dt) % 1;
          const px = p.xNorm * this.vw;
          const py = stratoMidY + p.yOffset * stratoH * 0.56 + Math.sin(this.elapsed * 2 + i) * 2.5;
          g.fillStyle(i % 3 === 0 ? 10875900 : 16317180, p.alpha * (0.4 + 0.6 * shieldOpacity));
          g.fillCircle(px, py, p.size);
        }
      }
      const reflectFraction = import_phaser.default.Math.Clamp(aerosolCooling / 2.2, 0, 0.72);
      const numReflected = Math.round(this.sunRays.length * reflectFraction);
      for (let i = 0; i < this.sunRays.length; i++) {
        const ray = this.sunRays[i];
        ray.phase = (ray.phase + ray.speed * dt) % 1;
        const isReflected = i < numReflected;
        const rx = ray.xNorm * this.vw;
        const startY = this.topInset + 8;
        if (isReflected) {
          if (ray.phase < 0.5) {
            const t = ray.phase / 0.5;
            const yHead = import_phaser.default.Math.Linear(startY, stratoMidY, t);
            const yTail = Math.max(startY, yHead - 36);
            this.drawArrow(g, rx, yTail, rx, yHead, 16638023, 0.78);
          } else {
            const t = (ray.phase - 0.5) / 0.5;
            const bounceDx = (i % 2 === 0 ? 1 : -1) * 34 * t;
            const yHead = import_phaser.default.Math.Linear(stratoMidY, startY, t);
            const yTail = Math.min(stratoMidY, yHead + 34);
            const tailDx = (i % 2 === 0 ? 1 : -1) * 34 * Math.max(0, t - 0.25);
            this.drawArrow(g, rx + tailDx, yTail, rx + bounceDx, yHead, 6809849, 0.85 * (1 - t * 0.4));
            if (t < 0.25) {
              g.fillStyle(16777215, (1 - t / 0.25) * 0.9);
              g.fillCircle(rx, stratoMidY, 4.5);
            }
          }
        } else {
          const yHead = import_phaser.default.Math.Linear(startY, this.surfaceY - 8, ray.phase);
          const yTail = Math.max(startY, yHead - 42);
          const heatTint = tempAnomaly >= 2.2 ? 16486972 : 16638023;
          this.drawArrow(g, rx, yTail, rx, yHead, heatTint, 0.72 * (1 - Math.abs(ray.phase - 0.5) * 0.5));
        }
      }
      const droughtFactor = import_phaser.default.Math.Clamp((82 - monsoon) / 48, 0, 1);
      const cloudColor = droughtFactor > 0.45 ? 14078929 : 16317180;
      const cloudAlpha = 0.85 - droughtFactor * 0.3;
      for (const c of this.clouds) {
        c.xNorm = (c.xNorm + c.speed * dt) % 1.15;
        const cx = (c.xNorm - 0.08) * this.vw;
        const cy = this.stratoBottomY + c.yNorm * tropoH * 0.65;
        const r = 16 * c.scale * import_phaser.default.Math.Clamp(this.vw / 1100, 0.65, 1.1);
        g.fillStyle(cloudColor, cloudAlpha);
        g.fillCircle(cx, cy, r);
        g.fillCircle(cx - r * 0.85, cy + r * 0.2, r * 0.72);
        g.fillCircle(cx + r * 0.85, cy + r * 0.22, r * 0.76);
      }
      const activeRain = Math.floor(this.rainDrops.length * import_phaser.default.Math.Clamp(monsoon / 95, 0.12, 1));
      const rainColor = droughtFactor > 0.55 ? 16096779 : 3718648;
      const windSlant = droughtFactor > 0.35 ? 10 : 3;
      g.lineStyle(1.6, rainColor, droughtFactor > 0.55 ? 0.45 : 0.62);
      for (let i = 0; i < activeRain; i++) {
        const d = this.rainDrops[i];
        d.yNorm = (d.yNorm + d.speed * dt) % 1;
        const rx = d.xNorm * this.vw;
        const ry = this.stratoBottomY + tropoH * 0.35 + d.yNorm * (tropoH * 0.65);
        g.beginPath();
        g.moveTo(rx, ry);
        g.lineTo(rx - windSlant, ry + d.len);
        g.strokePath();
      }
      if (droughtFactor > 0.35) {
        g.fillStyle(16096779, (droughtFactor - 0.35) * 0.24);
        g.fillRect(0, this.tropoBottomY - 12, this.vw * 0.44, this.oceanBottomY - this.tropoBottomY + 24);
      }
      if (aerosolLevel > 60) {
        g.lineStyle(1.5, 16498468, 0.25 + Math.sin(this.elapsed * 4) * 0.1);
        g.strokeRect(2, this.spaceBottomY + 2, this.vw - 4, stratoH - 4);
      }
    }
    updateJets(dt, aerosolLevel) {
      const activeJets = aerosolLevel >= 65 ? 3 : aerosolLevel >= 30 ? 2 : aerosolLevel >= 6 ? 1 : 0;
      const stratoMidY = (this.spaceBottomY + this.stratoBottomY) * 0.5;
      const stratoH = Math.max(24, this.stratoBottomY - this.spaceBottomY);
      for (let i = 0; i < this.jets.length; i++) {
        const jet = this.jets[i];
        if (i < activeJets) {
          if (!jet.visible) {
            jet.setVisible(true);
            jet.x = i / 3 * this.vw;
          }
          const speed = (68 + i * 16) * (0.75 + aerosolLevel / 100 * 0.5);
          jet.x += speed * dt;
          if (jet.x > this.vw + 90) {
            jet.x = -90;
          }
          const laneOffset = (i - 1) * stratoH * 0.22;
          jet.y = stratoMidY + laneOffset + Math.sin(this.elapsed * 2.2 + i * 2) * 3;
          const trailLen = 70 + aerosolLevel * 1.4;
          this.fxGfx.lineStyle(4, 14742270, 0.42);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(jet.x - 24, jet.y + 2);
          this.fxGfx.lineTo(jet.x - 24 - trailLen, jet.y + 4);
          this.fxGfx.strokePath();
        } else {
          jet.setVisible(false);
        }
      }
    }
    drawForegroundEffects(dt, emissionsCuts, shockIntensity) {
      this.fxGfx.clear();
      const aerosolLevel = this.isTitleDemo ? 28 + Math.sin(this.elapsed * 0.5) * 16 : this.simState?.aerosolLevel ?? 0;
      for (const jet of this.jets) {
        if (jet.visible) {
          const trailLen = 65 + aerosolLevel * 1.25;
          this.fxGfx.lineStyle(5, 12248829, 0.28);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(jet.x - 20, jet.y + 2);
          this.fxGfx.lineTo(jet.x - 20 - trailLen, jet.y + 3);
          this.fxGfx.strokePath();
          this.fxGfx.lineStyle(2, 16777215, 0.55);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(jet.x - 18, jet.y + 2);
          this.fxGfx.lineTo(jet.x - 18 - trailLen * 0.72, jet.y + 2);
          this.fxGfx.strokePath();
        }
      }
      const smokeStrength = import_phaser.default.Math.Clamp((72 - emissionsCuts) / 72, 0, 1);
      if (smokeStrength > 0.05) {
        const baseX = this.energyHub.x;
        const baseY = this.energyHub.y - this.energyHub.displayHeight * 0.42;
        for (const w of this.smokeWisps) {
          w.phase = (w.phase + dt * 0.28) % 1;
          const wx = baseX + w.xOffset + w.phase * 22 + Math.sin(this.elapsed * 2 + w.phase * 6) * 4;
          const wy = baseY - w.phase * 58;
          const alpha = (1 - w.phase) * 0.34 * smokeStrength;
          this.fxGfx.fillStyle(6583435, alpha);
          this.fxGfx.fillCircle(wx, wy, w.size * (0.8 + w.phase * 1.4));
        }
      }
      this.shockOverlayGfx.clear();
      if (shockIntensity > 0.04) {
        const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 9);
        const a = shockIntensity * 0.28 * pulse;
        this.shockOverlayGfx.fillStyle(15680580, a);
        this.shockOverlayGfx.fillRect(0, this.stratoBottomY, this.vw, this.vh - this.stratoBottomY);
        this.shockOverlayGfx.lineStyle(4, 16347926, shockIntensity * 0.75 * pulse);
        this.shockOverlayGfx.strokeRect(4, this.topInset + 2, this.vw - 8, this.vh - this.topInset - this.bottomInset - 4);
      }
    }
    drawDashedLine(g, x1, y1, x2, y2, color, alpha) {
      g.lineStyle(1, color, alpha);
      const dash = 10;
      const gap = 8;
      for (let x = x1; x < x2; x += dash + gap) {
        g.beginPath();
        g.moveTo(x, y1);
        g.lineTo(Math.min(x + dash, x2), y2);
        g.strokePath();
      }
    }
    drawArrow(g, x1, y1, x2, y2, color, alpha) {
      g.lineStyle(2.4, color, alpha);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const headLen = 7;
      g.fillStyle(color, alpha);
      g.fillTriangle(
        x2,
        y2,
        x2 - headLen * Math.cos(angle - 0.52),
        y2 - headLen * Math.sin(angle - 0.52),
        x2 - headLen * Math.cos(angle + 0.52),
        y2 - headLen * Math.sin(angle + 0.52)
      );
    }
  };

  // src/simulation.ts
  var START_YEAR = 2025;
  var END_YEAR = 2100;
  function createInitialSimState() {
    return {
      year: START_YEAR,
      emissionsCuts: 15,
      aerosolLevel: 0,
      co2Ppm: 425,
      baseWarming: 1.25,
      aerosolCooling: 0,
      tempAnomaly: 1.25,
      oceanPh: 8.06,
      monsoonStability: 94,
      funding: 86,
      fundingHalted: false,
      terminationShockIntensity: 0,
      peakTempShockRate: 0,
      usedAerosolBridge: false,
      triggeredConcepts: {
        stratospheric_aerosols: false,
        ocean_acidification: false,
        monsoon_shifts: false,
        termination_shock: false,
        safe_bridge: false
      },
      outcome: "none",
      score: 0,
      history: [
        {
          year: START_YEAR,
          tempAnomaly: 1.25,
          oceanPh: 8.06,
          monsoonStability: 94,
          aerosolLevel: 0,
          emissionsCuts: 15
        }
      ]
    };
  }
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function stepSimulation(sim, dtYears) {
    const events = {
      newConcept: null,
      fundingJustHalted: false,
      shockTriggeredNow: false,
      outcomeReached: false
    };
    if (sim.outcome !== "none" || dtYears <= 0) {
      return events;
    }
    const prevYearInt = Math.floor(sim.year);
    const prevTemp = sim.tempAnomaly;
    sim.year = Math.min(END_YEAR, sim.year + dtYears);
    if (sim.aerosolLevel >= 12) {
      sim.usedAerosolBridge = true;
    }
    const cutsNorm = sim.emissionsCuts / 100;
    const co2Rate = 3.3 * (1 - cutsNorm * 1.18) - Math.max(0, cutsNorm - 0.85) * 1.4;
    sim.co2Ppm = clamp(sim.co2Ppm + co2Rate * dtYears, 355, 760);
    const targetBaseWarming = 1.25 + 4.35 * Math.log2(sim.co2Ppm / 425) + 0.14;
    const warmingResponseRate = targetBaseWarming > sim.baseWarming ? 0.14 : 0.08;
    sim.baseWarming += (targetBaseWarming - sim.baseWarming) * warmingResponseRate * dtYears;
    sim.baseWarming = clamp(sim.baseWarming, 0.9, 4.8);
    const aeroNorm = sim.aerosolLevel / 100;
    if (sim.fundingHalted) {
      sim.aerosolLevel = 0;
      sim.funding = clamp(sim.funding + 2.2 * dtYears, 0, 100);
      if (sim.funding >= 25) {
        sim.fundingHalted = false;
      }
    } else {
      const sprayCost = aeroNorm > 0.05 ? Math.pow(aeroNorm, 1.55) * 8.2 : 0;
      const monsoonPenalty = sim.monsoonStability < 72 ? (72 - sim.monsoonStability) * 0.16 : 0;
      const cleanEnergyTrust = cutsNorm * 3.1 + (aeroNorm < 0.25 ? 1.4 : 0);
      const fundingDelta = cleanEnergyTrust - sprayCost - monsoonPenalty;
      sim.funding = clamp(sim.funding + fundingDelta * dtYears, 0, 100);
      if (sim.funding <= 0.1 && sim.aerosolLevel >= 12) {
        sim.funding = 0;
        sim.fundingHalted = true;
        sim.aerosolLevel = 0;
        events.fundingJustHalted = true;
      }
    }
    const targetCooling = sim.aerosolLevel / 100 * 1.95;
    const coolingRate = targetCooling >= sim.aerosolCooling ? 0.72 : 1.45;
    sim.aerosolCooling += (targetCooling - sim.aerosolCooling) * coolingRate * dtYears;
    sim.aerosolCooling = clamp(sim.aerosolCooling, 0, 2);
    sim.tempAnomaly = clamp(sim.baseWarming - sim.aerosolCooling, 0.4, 4.8);
    const tempChangeRate = (sim.tempAnomaly - prevTemp) / Math.max(dtYears, 1e-3);
    const coolingDrop = targetCooling < sim.aerosolCooling - 0.18;
    const highHiddenHeat = sim.baseWarming >= 1.85;
    if (tempChangeRate > 0.26 && coolingDrop && highHiddenHeat || events.fundingJustHalted && highHiddenHeat) {
      sim.terminationShockIntensity = clamp(sim.terminationShockIntensity + dtYears * 1.8, 0.35, 1);
      sim.peakTempShockRate = Math.max(sim.peakTempShockRate, tempChangeRate);
      events.shockTriggeredNow = true;
    } else {
      sim.terminationShockIntensity = Math.max(0, sim.terminationShockIntensity - dtYears * 0.22);
    }
    const targetPh = clamp(8.06 - (sim.co2Ppm - 425) / 100 * 0.112, 7.72, 8.12);
    sim.oceanPh += (targetPh - sim.oceanPh) * 0.32 * dtYears;
    const excessAero = Math.max(0, sim.aerosolLevel - 28);
    const aeroDisruption = Math.pow(excessAero / 72, 1.35) * 68;
    const heatDisruption = Math.max(0, sim.tempAnomaly - 2.2) * 18;
    const targetMonsoon = clamp(96 - aeroDisruption - heatDisruption, 15, 98);
    sim.monsoonStability += (targetMonsoon - sim.monsoonStability) * 0.42 * dtYears;
    const currYearInt = Math.floor(sim.year);
    if (currYearInt > prevYearInt) {
      sim.history.push({
        year: currYearInt,
        tempAnomaly: Number(sim.tempAnomaly.toFixed(2)),
        oceanPh: Number(sim.oceanPh.toFixed(3)),
        monsoonStability: Math.round(sim.monsoonStability),
        aerosolLevel: Math.round(sim.aerosolLevel),
        emissionsCuts: Math.round(sim.emissionsCuts)
      });
    }
    if (!sim.triggeredConcepts.termination_shock && sim.terminationShockIntensity >= 0.35) {
      sim.triggeredConcepts.termination_shock = true;
      events.newConcept = "termination_shock";
    } else if (!sim.triggeredConcepts.stratospheric_aerosols && sim.aerosolLevel >= 15) {
      sim.triggeredConcepts.stratospheric_aerosols = true;
      events.newConcept = "stratospheric_aerosols";
    } else if (!sim.triggeredConcepts.ocean_acidification && (sim.oceanPh <= 7.99 && sim.aerosolLevel >= 15 || sim.oceanPh <= 7.95)) {
      sim.triggeredConcepts.ocean_acidification = true;
      events.newConcept = "ocean_acidification";
    } else if (!sim.triggeredConcepts.monsoon_shifts && sim.monsoonStability <= 74) {
      sim.triggeredConcepts.monsoon_shifts = true;
      events.newConcept = "monsoon_shifts";
    } else if (!sim.triggeredConcepts.safe_bridge && sim.emissionsCuts >= 75 && sim.aerosolLevel >= 15 && sim.year >= 2040) {
      sim.triggeredConcepts.safe_bridge = true;
      events.newConcept = "safe_bridge";
    }
    if (sim.tempAnomaly >= 3.15) {
      sim.outcome = sim.terminationShockIntensity > 0.15 || sim.peakTempShockRate > 0.28 ? "termination_shock_crisis" : "heat_crisis";
      events.outcomeReached = true;
    } else if (sim.oceanPh <= 7.8) {
      sim.outcome = "ocean_crisis";
      events.outcomeReached = true;
    } else if (sim.monsoonStability <= 30) {
      sim.outcome = "monsoon_crisis";
      events.outcomeReached = true;
    } else if (sim.year >= END_YEAR) {
      if (sim.tempAnomaly <= 2.05 && sim.oceanPh >= 7.9 && sim.monsoonStability >= 62 && sim.aerosolLevel <= 15) {
        sim.outcome = "safe_landing";
      } else {
        sim.outcome = "aerosol_trap";
      }
      events.outcomeReached = true;
    }
    sim.score = computeLabScore(sim);
    return events;
  }
  function computeLabScore(sim) {
    const tempScore = clamp((2.6 - sim.tempAnomaly) / 1.35, 0, 1) * 35;
    const phScore = clamp((sim.oceanPh - 7.82) / 0.24, 0, 1) * 25;
    const monsoonScore = clamp((sim.monsoonStability - 35) / 60, 0, 1) * 20;
    const cleanScore = clamp(sim.emissionsCuts / 90, 0, 1) * 12 + clamp(1 - sim.aerosolLevel / 60, 0, 1) * 8;
    let total = tempScore + phScore + monsoonScore + cleanScore;
    if (sim.outcome === "safe_landing") {
      total = Math.max(total, 82);
    } else if (sim.outcome === "termination_shock_crisis" || sim.outcome === "ocean_crisis" || sim.outcome === "monsoon_crisis" || sim.outcome === "heat_crisis") {
      total = Math.min(total, 48);
    }
    return Math.round(clamp(total, 0, 100));
  }

  // src/content.ts
  var TUTORIAL_STEPS = [
    {
      step: 1,
      total: 4,
      title: "Explore the Sky Layers",
      body: "Look at the cutaway lab view: sunlight streams down from Space, passes through the Stratosphere and Troposphere, and warms Earth\u2019s land and Ocean.",
      highlight: "layers",
      cta: "Next: Balance Scale"
    },
    {
      step: 2,
      total: 4,
      title: "Two Tools on the Balance Scale",
      body: "Left side: Emissions Cuts (clean energy) slowly lowers CO\u2082 for good. Right side: Aerosol Shield reflects sunlight fast like a volcano\u2014but it is only a temporary shade.",
      highlight: "balance",
      cta: "Next: Live Gauges"
    },
    {
      step: 3,
      total: 4,
      title: "Watch All Four Gauges",
      body: "Global Temp is only one clue! Keep an eye on Ocean pH (coral health), Monsoon Rain stability, and Program Funding. Aerosols cool the air, but cannot stop CO\u2082 from souring the ocean.",
      highlight: "gauges",
      cta: "Next: Your Mission"
    },
    {
      step: 4,
      total: 4,
      title: "Mission: Safe Landing by 2100",
      body: "Use the Aerosol Shield only as a gentle, temporary bridge while you ramp up Emissions Cuts. Once CO\u2082 stabilizes, slowly lower aerosols to zero\u2014stopping too fast triggers Termination Shock!",
      highlight: "mission",
      cta: "Start Simulation"
    }
  ];
  var CONCEPT_CARDS = {
    stratospheric_aerosols: {
      id: "stratospheric_aerosols",
      badge: "NEW CONCEPT \xB7 SOLAR REFLECTION",
      title: "Stratospheric Aerosol Shield",
      accent: "cyan",
      summary: "High-altitude research jets release tiny reflective sulfate droplets into the stratosphere (~20 km up). Just like a big volcanic eruption such as Mount Pinatubo, this bright mist bounces part of the Sun\u2019s energy back into space.",
      keyFact: "Aerosols cool Earth within a few years\u2014much faster than waiting for CO\u2082 to drop\u2014but they fade away unless planes keep spraying.",
      tip: "Treat aerosols as a temporary emergency umbrella while you build clean energy."
    },
    ocean_acidification: {
      id: "ocean_acidification",
      badge: "WARNING \xB7 HIDDEN CO\u2082 EFFECT",
      title: "Ocean Acidification",
      accent: "amber",
      summary: "Even when the Aerosol Shield keeps air temperatures cool, carbon dioxide (CO\u2082) is still building up in the sky and dissolving into seawater. Extra CO\u2082 lowers ocean pH, making water more acidic.",
      keyFact: "More acidic seawater makes it harder for corals, oysters, and sea creatures to build shells\u2014causing coral reefs to fade and bleach.",
      tip: "Raise Emissions Cuts! Only cutting CO\u2082 protects ocean pH."
    },
    monsoon_shifts: {
      id: "monsoon_shifts",
      badge: "SIDE EFFECT \xB7 RAINFALL PATTERNS",
      title: "Monsoon Rainfall Shifts",
      accent: "amber",
      summary: "Heavy aerosol spraying cools some parts of Earth differently than others. That shifts tropical winds and pushes seasonal monsoon rain belts off course.",
      keyFact: "When monsoon rains weaken or arrive at the wrong time, billions of people face droughts, heatwaves, or sudden floods.",
      tip: "Keep the Aerosol Shield moderate (below ~45%) so rainfall stays steady."
    },
    termination_shock: {
      id: "termination_shock",
      badge: "CRITICAL RISK \xB7 SUDDEN SHUTOFF",
      title: "Termination Shock!",
      accent: "rose",
      summary: "Spraying stopped abruptly while CO\u2082 was still high! Because sulfate particles wash out of the sky within a couple of years, all the hidden heat trapped by CO\u2082 rushes back at once.",
      keyFact: "Global temperature can jump several times faster than normal warming\u2014giving ecosystems, crops, and cities almost no time to adapt.",
      tip: "Never rely on heavy aerosols without strong Emissions Cuts, and always phase aerosols down slowly!"
    },
    safe_bridge: {
      id: "safe_bridge",
      badge: "MILESTONE \xB7 CLEAN TRANSITION",
      title: "Ready to Phase Out the Shield",
      accent: "emerald",
      summary: "Great work! Your strong Emissions Cuts are bending the CO\u2082 curve downward. Because clean energy is now doing the heavy lifting, Earth does not need a heavy aerosol umbrella forever.",
      keyFact: "Slowly stepping down the Aerosol Shield (about 10\u201315% at a time) lets the climate adjust smoothly with zero Termination Shock.",
      tip: "Gradually lower Aerosol Shield toward 0% to earn a Safe Landing!"
    }
  };
  var GLOSSARY_ITEMS = [
    {
      term: "Stratosphere",
      definition: "The calm upper layer of air (~15\u201350 km high) above weather clouds. Tiny particles sprayed here stay aloft for 1\u20132 years."
    },
    {
      term: "Troposphere",
      definition: "The lowest layer of the atmosphere where we live and where clouds, storms, and monsoon rains form."
    },
    {
      term: "Emissions Cuts",
      definition: "Switching from fossil fuels to clean energy (solar, wind, efficiency) so less CO\u2082 enters the air."
    },
    {
      term: "Ocean pH",
      definition: "A scale measuring how acidic seawater is. Lower pH means more acidic water, which harms coral reefs and shellfish."
    },
    {
      term: "Monsoon",
      definition: "Seasonal winds that bring vital rainfall to farms and rivers across Asia, Africa, and the Americas."
    },
    {
      term: "Termination Shock",
      definition: "A sudden, rapid jump in global temperature if aerosol spraying stops abruptly while atmospheric CO\u2082 is still high."
    }
  ];
  function buildOutcomeSummary(sim) {
    const tempStr = `+${sim.tempAnomaly.toFixed(2)}\xB0C`;
    const phStr = `pH ${sim.oceanPh.toFixed(2)}`;
    const monsoonStr = `${Math.round(sim.monsoonStability)}%`;
    switch (sim.outcome) {
      case "safe_landing":
        return {
          type: "safe_landing",
          title: "Safe Landing Achieved!",
          badge: "MISSION SUCCESS",
          accent: "emerald",
          headline: `By ${Math.floor(sim.year)}, you stabilized Earth at ${tempStr} with healthy oceans (${phStr}) and steady monsoons (${monsoonStr}).`,
          takeaways: [
            sim.usedAerosolBridge ? "You used the Aerosol Shield wisely as a temporary bridge, then phased it out safely." : "You achieved clean decarbonization without even needing heavy aerosol intervention.",
            "Aggressive Emissions Cuts lowered CO\u2082, protecting coral reefs from ocean acidification.",
            "Gradual planning avoided Termination Shock and kept global rainfall stable."
          ],
          score: sim.score
        };
      case "aerosol_trap":
        return {
          type: "aerosol_trap",
          title: "Reached 2100 \u2014 Stuck in the Aerosol Trap",
          badge: "PARTIAL OUTCOME",
          accent: "amber",
          headline: `Earth survived to 2100 (${tempStr}), but still depends on an active Aerosol Shield (${Math.round(sim.aerosolLevel)}%) or strained ecosystems.`,
          takeaways: [
            "Aerosols masked surface heat, but future generations would have to keep spraying forever to avoid Termination Shock.",
            `Final Ocean acidity reached ${phStr} and Monsoon stability ended at ${monsoonStr}.`,
            "Try ramping Emissions Cuts above 80% earlier so you can gently lower Aerosols to 0% before 2100."
          ],
          score: sim.score
        };
      case "termination_shock_crisis":
        return {
          type: "termination_shock_crisis",
          title: "Termination Shock Crisis!",
          badge: "CLIMATE EMERGENCY",
          accent: "rose",
          headline: sim.fundingHalted ? `Program Funding ran out in ${Math.floor(sim.year)}, halting aerosol jets abruptly and unleashing a rapid temperature spike to ${tempStr}!` : `Stopping the Aerosol Shield suddenly in ${Math.floor(sim.year)} while CO\u2082 was still high caused temperatures to rocket to ${tempStr}!`,
          takeaways: [
            "Solar reflection only hides warming\u2014it never removes CO\u2082 from the atmosphere.",
            "When spraying stops suddenly, decades of masked heat return in just a few years.",
            "Next run: keep Aerosol Shield moderate, cut Emissions early, and phase out aerosols slowly."
          ],
          score: sim.score
        };
      case "ocean_crisis":
        return {
          type: "ocean_crisis",
          title: "Ocean Acidification Crisis",
          badge: "ECOSYSTEM COLLAPSE",
          accent: "rose",
          headline: `In ${Math.floor(sim.year)}, ocean acidity dropped to ${phStr}, causing widespread coral bleaching and marine food-web collapse.`,
          takeaways: [
            "Even if aerosols keep the thermometer cool, CO\u2082 still dissolves into the ocean.",
            "Stratospheric aerosols cannot fix ocean acidification\u2014only cutting CO\u2082 emissions can.",
            "Next run: push Emissions Cuts high right away to protect ocean chemistry."
          ],
          score: sim.score
        };
      case "monsoon_crisis":
        return {
          type: "monsoon_crisis",
          title: "Severe Monsoon Disruption",
          badge: "RAINFALL CRISIS",
          accent: "rose",
          headline: `In ${Math.floor(sim.year)}, heavy aerosol cooling pushed Monsoon Stability down to ${monsoonStr}, triggering severe regional droughts.`,
          takeaways: [
            "Over-using stratospheric aerosols alters global wind and rain belts.",
            "High aerosol levels also drain public support and funding needed to maintain the program.",
            "Next run: keep Aerosol Shield below 45% and lean on Emissions Cuts for lasting cooling."
          ],
          score: sim.score
        };
      default:
        return {
          type: "heat_crisis",
          title: "Runaway Warming Crisis",
          badge: "CLIMATE EMERGENCY",
          accent: "rose",
          headline: `In ${Math.floor(sim.year)}, global warming crossed ${tempStr}, overwhelming coastal ice, ecosystems, and communities.`,
          takeaways: [
            "Without strong Emissions Cuts, greenhouse gases keep trapping heat every decade.",
            "A small, temporary Aerosol Shield can buy time\u2014but only if paired with rapid clean-energy cuts.",
            "Try raising Emissions Cuts to 75%+ early and using a gentle 20\u201335% Aerosol bridge if needed."
          ],
          score: sim.score
        };
    }
  }

  // src/ui.ts
  var LabUI = class {
    actions;
    // Overlays & Containers
    titleOverlay;
    titleBestBadge;
    startBtn;
    hudTop;
    dockBottom;
    shockBanner;
    // Top HUD elements
    yearText;
    yearBarFill;
    playPauseBtn;
    speedBtn;
    stepBtn;
    muteBtn;
    glossaryBtn;
    resetBtn;
    // 4 Telemetry Gauges
    tempCard;
    tempVal;
    phCard;
    phVal;
    monsoonCard;
    monsoonVal;
    fundingCard;
    fundingVal;
    // Bottom Balance Scale Controls
    emissionsSlider;
    emissionsVal;
    emissionsMinus;
    emissionsPlus;
    aerosolSlider;
    aerosolVal;
    aerosolMinus;
    aerosolPlus;
    scaleBeamGroup;
    scaleStatusText;
    aerosolLockNote;
    // Tutorial Card
    tutorialOverlay;
    tutorialBadge;
    tutorialTitle;
    tutorialBody;
    tutorialNextBtn;
    tutorialSkipBtn;
    // Concept Pop-up Modal
    conceptOverlay;
    conceptCardEl;
    conceptBadge;
    conceptTitle;
    conceptSummary;
    conceptFact;
    conceptTip;
    conceptGotItBtn;
    // Glossary Modal
    glossaryOverlay;
    glossaryList;
    glossaryCloseBtn;
    // Outcome Summary Modal
    outcomeOverlay;
    outcomeCardEl;
    outcomeBadge;
    outcomeTitle;
    outcomeHeadline;
    outcomeScore;
    outcomeStats;
    outcomeTakeaways;
    outcomeRetryBtn;
    glossaryOpen = false;
    constructor(actions) {
      this.actions = actions;
      this.titleOverlay = this.el("title-overlay");
      this.titleBestBadge = this.el("title-best-badge");
      this.startBtn = this.el("start-lab-btn");
      this.hudTop = this.el("hud-top");
      this.dockBottom = this.el("dock-bottom");
      this.shockBanner = this.el("shock-banner");
      this.yearText = this.el("year-text");
      this.yearBarFill = this.el("year-bar-fill");
      this.playPauseBtn = this.el("btn-play-pause");
      this.speedBtn = this.el("btn-speed");
      this.stepBtn = this.el("btn-step");
      this.muteBtn = this.el("btn-mute");
      this.glossaryBtn = this.el("btn-glossary");
      this.resetBtn = this.el("btn-reset");
      this.tempCard = this.el("gauge-temp");
      this.tempVal = this.el("val-temp");
      this.phCard = this.el("gauge-ph");
      this.phVal = this.el("val-ph");
      this.monsoonCard = this.el("gauge-monsoon");
      this.monsoonVal = this.el("val-monsoon");
      this.fundingCard = this.el("gauge-funding");
      this.fundingVal = this.el("val-funding");
      this.emissionsSlider = this.el("slider-emissions");
      this.emissionsVal = this.el("val-emissions");
      this.emissionsMinus = this.el("btn-emissions-minus");
      this.emissionsPlus = this.el("btn-emissions-plus");
      this.aerosolSlider = this.el("slider-aerosol");
      this.aerosolVal = this.el("val-aerosol");
      this.aerosolMinus = this.el("btn-aerosol-minus");
      this.aerosolPlus = this.el("btn-aerosol-plus");
      this.scaleBeamGroup = document.getElementById("scale-beam-group");
      this.scaleStatusText = this.el("scale-status-text");
      this.aerosolLockNote = this.el("aerosol-lock-note");
      this.tutorialOverlay = this.el("tutorial-overlay");
      this.tutorialBadge = this.el("tutorial-badge");
      this.tutorialTitle = this.el("tutorial-title");
      this.tutorialBody = this.el("tutorial-body");
      this.tutorialNextBtn = this.el("tutorial-next-btn");
      this.tutorialSkipBtn = this.el("tutorial-skip-btn");
      this.conceptOverlay = this.el("concept-overlay");
      this.conceptCardEl = this.el("concept-card");
      this.conceptBadge = this.el("concept-badge");
      this.conceptTitle = this.el("concept-title");
      this.conceptSummary = this.el("concept-summary");
      this.conceptFact = this.el("concept-fact");
      this.conceptTip = this.el("concept-tip");
      this.conceptGotItBtn = this.el("concept-got-it-btn");
      this.glossaryOverlay = this.el("glossary-overlay");
      this.glossaryList = this.el("glossary-list");
      this.glossaryCloseBtn = this.el("glossary-close-btn");
      this.outcomeOverlay = this.el("outcome-overlay");
      this.outcomeCardEl = this.el("outcome-card");
      this.outcomeBadge = this.el("outcome-badge");
      this.outcomeTitle = this.el("outcome-title");
      this.outcomeHeadline = this.el("outcome-headline");
      this.outcomeScore = this.el("outcome-score");
      this.outcomeStats = this.el("outcome-stats");
      this.outcomeTakeaways = this.el("outcome-takeaways");
      this.outcomeRetryBtn = this.el("outcome-retry-btn");
      this.populateGlossary();
      this.bindEvents();
    }
    el(id) {
      const node = document.getElementById(id);
      if (!node) throw new Error(`Missing DOM element #${id}`);
      return node;
    }
    populateGlossary() {
      this.glossaryList.innerHTML = GLOSSARY_ITEMS.map(
        (item) => `
        <div class="glossary-item">
          <div class="glossary-term">${item.term}</div>
          <div class="glossary-def">${item.definition}</div>
        </div>
      `
      ).join("");
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => this.actions.onStartLab());
      this.tutorialNextBtn.addEventListener("click", () => this.actions.onTutorialNext());
      this.tutorialSkipBtn.addEventListener("click", () => this.actions.onTutorialSkip());
      this.playPauseBtn.addEventListener("click", () => this.actions.onTogglePause());
      this.speedBtn.addEventListener("click", () => this.actions.onToggleSpeed());
      this.stepBtn.addEventListener("click", () => this.actions.onStepFiveYears());
      this.muteBtn.addEventListener("click", () => this.actions.onToggleMute());
      this.resetBtn.addEventListener("click", () => this.actions.onReset());
      this.glossaryBtn.addEventListener("click", () => this.setGlossaryOpen(true));
      this.glossaryCloseBtn.addEventListener("click", () => this.setGlossaryOpen(false));
      this.emissionsSlider.addEventListener("input", () => {
        this.actions.onEmissionsChange(Number(this.emissionsSlider.value));
      });
      this.emissionsMinus.addEventListener("click", () => {
        const next = Math.max(0, Number(this.emissionsSlider.value) - 10);
        this.actions.onEmissionsChange(next);
      });
      this.emissionsPlus.addEventListener("click", () => {
        const next = Math.min(100, Number(this.emissionsSlider.value) + 10);
        this.actions.onEmissionsChange(next);
      });
      this.aerosolSlider.addEventListener("input", () => {
        this.actions.onAerosolChange(Number(this.aerosolSlider.value));
      });
      this.aerosolMinus.addEventListener("click", () => {
        const next = Math.max(0, Number(this.aerosolSlider.value) - 10);
        this.actions.onAerosolChange(next);
      });
      this.aerosolPlus.addEventListener("click", () => {
        const next = Math.min(100, Number(this.aerosolSlider.value) + 10);
        this.actions.onAerosolChange(next);
      });
      this.conceptGotItBtn.addEventListener("click", () => this.actions.onDismissConcept());
      this.outcomeRetryBtn.addEventListener("click", () => this.actions.onReset());
    }
    setReady(ready) {
      this.startBtn.disabled = !ready;
      this.startBtn.textContent = ready ? "Start Lab" : "Loading Lab...";
    }
    setRecords(records) {
      if (records.runsCompleted > 0) {
        this.titleBestBadge.hidden = false;
        this.titleBestBadge.textContent = `Best Lab Rating: ${records.bestScore}/100 \xB7 Safe Landings: ${records.safeLandings}`;
      } else {
        this.titleBestBadge.hidden = true;
      }
    }
    setScreen(screen) {
      this.titleOverlay.hidden = screen !== "title";
      const inLab = screen !== "title";
      this.hudTop.hidden = !inLab;
      this.dockBottom.hidden = !inLab;
      this.tutorialOverlay.hidden = screen !== "tutorial";
      if (screen !== "gameover") {
        this.outcomeOverlay.hidden = true;
      }
      if (screen === "title") {
        this.conceptOverlay.hidden = true;
        this.shockBanner.hidden = true;
        this.setGlossaryOpen(false);
      }
    }
    showTutorialStep(stepIndex) {
      const step = TUTORIAL_STEPS[Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIndex))];
      this.tutorialOverlay.hidden = false;
      this.tutorialBadge.textContent = `LAB BRIEFING \xB7 STEP ${step.step} OF ${step.total}`;
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
      this.tutorialNextBtn.textContent = step.cta;
      this.hudTop.classList.toggle("tutorial-highlight", step.highlight === "gauges");
      this.dockBottom.classList.toggle("tutorial-highlight", step.highlight === "balance");
    }
    clearTutorialHighlights() {
      this.hudTop.classList.remove("tutorial-highlight");
      this.dockBottom.classList.remove("tutorial-highlight");
      this.tutorialOverlay.hidden = true;
    }
    showConceptPopup(id) {
      const card = CONCEPT_CARDS[id];
      this.conceptCardEl.dataset.accent = card.accent;
      this.conceptBadge.textContent = card.badge;
      this.conceptTitle.textContent = card.title;
      this.conceptSummary.textContent = card.summary;
      this.conceptFact.textContent = card.keyFact;
      this.conceptTip.textContent = card.tip;
      this.conceptOverlay.hidden = false;
    }
    hideConceptPopup() {
      this.conceptOverlay.hidden = true;
    }
    showOutcome(sim) {
      const summary = buildOutcomeSummary(sim);
      this.outcomeCardEl.dataset.accent = summary.accent;
      this.outcomeBadge.textContent = summary.badge;
      this.outcomeTitle.textContent = summary.title;
      this.outcomeHeadline.textContent = summary.headline;
      this.outcomeScore.textContent = `${summary.score}`;
      this.outcomeStats.innerHTML = `
      <div class="outcome-stat"><span>Year</span><strong>${Math.floor(sim.year)}</strong></div>
      <div class="outcome-stat"><span>Temp</span><strong>+${sim.tempAnomaly.toFixed(2)}\xB0C</strong></div>
      <div class="outcome-stat"><span>Ocean pH</span><strong>${sim.oceanPh.toFixed(2)}</strong></div>
      <div class="outcome-stat"><span>Monsoon</span><strong>${Math.round(sim.monsoonStability)}%</strong></div>
    `;
      this.outcomeTakeaways.innerHTML = summary.takeaways.map((t) => `<li>${t}</li>`).join("");
      this.outcomeOverlay.hidden = false;
    }
    setGlossaryOpen(open) {
      this.glossaryOpen = open;
      this.glossaryOverlay.hidden = !open;
    }
    isGlossaryOpen() {
      return this.glossaryOpen;
    }
    updateMuteIcon(muted) {
      this.muteBtn.textContent = muted ? "MUTE" : "SFX";
      this.muteBtn.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
    }
    renderSim(sim, paused, speedMult) {
      const yearInt = Math.floor(sim.year);
      this.yearText.textContent = `${yearInt}`;
      const progressPct = (sim.year - START_YEAR) / (END_YEAR - START_YEAR) * 100;
      this.yearBarFill.style.width = `${Math.max(0, Math.min(100, progressPct))}%`;
      this.playPauseBtn.textContent = paused ? "\u25B6 Play" : "\u23F8 Pause";
      this.speedBtn.textContent = `${speedMult}\xD7`;
      this.tempVal.textContent = `+${sim.tempAnomaly.toFixed(2)}\xB0C`;
      this.tempCard.dataset.status = sim.tempAnomaly >= 2.45 ? "danger" : sim.tempAnomaly >= 1.85 ? "warn" : "ok";
      this.phVal.textContent = sim.oceanPh.toFixed(2);
      this.phCard.dataset.status = sim.oceanPh <= 7.88 ? "danger" : sim.oceanPh <= 7.96 ? "warn" : "ok";
      this.monsoonVal.textContent = `${Math.round(sim.monsoonStability)}%`;
      this.monsoonCard.dataset.status = sim.monsoonStability <= 52 ? "danger" : sim.monsoonStability <= 74 ? "warn" : "ok";
      this.fundingVal.textContent = `${Math.round(sim.funding)}%`;
      this.fundingCard.dataset.status = sim.funding <= 22 || sim.fundingHalted ? "danger" : sim.funding <= 45 ? "warn" : "ok";
      const emRounded = Math.round(sim.emissionsCuts);
      const aeRounded = Math.round(sim.aerosolLevel);
      if (Number(this.emissionsSlider.value) !== emRounded) {
        this.emissionsSlider.value = String(emRounded);
      }
      this.emissionsVal.textContent = `${emRounded}%`;
      if (Number(this.aerosolSlider.value) !== aeRounded) {
        this.aerosolSlider.value = String(aeRounded);
      }
      this.aerosolVal.textContent = `${aeRounded}%`;
      this.aerosolSlider.disabled = sim.fundingHalted;
      this.aerosolPlus.disabled = sim.fundingHalted;
      this.aerosolMinus.disabled = sim.fundingHalted;
      this.aerosolLockNote.hidden = !sim.fundingHalted;
      const tiltDeg = Math.max(-18, Math.min(18, (sim.aerosolLevel - sim.emissionsCuts) * 0.22));
      this.scaleBeamGroup.setAttribute("transform", `rotate(${tiltDeg.toFixed(1)} 70 28)`);
      if (sim.fundingHalted) {
        this.scaleStatusText.textContent = "FUNDING HALT!";
        this.scaleStatusText.dataset.tone = "danger";
      } else if (sim.emissionsCuts >= 75 && sim.aerosolLevel <= 15) {
        this.scaleStatusText.textContent = "CLEAN LANDING";
        this.scaleStatusText.dataset.tone = "ok";
      } else if (sim.aerosolLevel > sim.emissionsCuts + 15) {
        this.scaleStatusText.textContent = "SHIELD HEAVY";
        this.scaleStatusText.dataset.tone = "warn";
      } else if (sim.aerosolLevel >= 12 && sim.emissionsCuts >= 45) {
        this.scaleStatusText.textContent = "TEMP BRIDGE";
        this.scaleStatusText.dataset.tone = "cyan";
      } else {
        this.scaleStatusText.textContent = "BALANCING";
        this.scaleStatusText.dataset.tone = "neutral";
      }
      const showShock = sim.terminationShockIntensity >= 0.25 && sim.outcome === "none";
      this.shockBanner.hidden = !showShock;
    }
  };

  // src/main.ts
  var DEFAULT_RECORDS = {
    bestScore: 0,
    safeLandings: 0,
    runsCompleted: 0,
    tutorialSeen: false
  };
  var STORAGE_KEY = "sky_shield_balance_records_v1";
  var YEARS_PER_SECOND_BASE = 1.25;
  var SkyShieldApp = class {
    audio = new LabAudio();
    cutawayScene = new CutawayScene();
    ui;
    game;
    sim = createInitialSimState();
    screen = "title";
    paused = true;
    speedMult = 1;
    tutorialStep = 0;
    activeConcept = null;
    pausedBeforeModal = false;
    records = { ...DEFAULT_RECORDS };
    lastTickTime = 0;
    gamepadCooldown = 0;
    constructor() {
      this.ui = new LabUI({
        onStartLab: () => this.handleStartLab(),
        onTutorialNext: () => this.handleTutorialNext(),
        onTutorialSkip: () => this.finishTutorial(),
        onTogglePause: () => this.togglePause(),
        onToggleSpeed: () => this.toggleSpeed(),
        onStepFiveYears: () => this.stepFiveYears(),
        onReset: () => this.resetRun(),
        onToggleMute: () => this.handleToggleMute(),
        onEmissionsChange: (v) => this.setEmissions(v),
        onAerosolChange: (v) => this.setAerosol(v),
        onDismissConcept: () => this.dismissConcept()
      });
    }
    async boot() {
      this.ui.setReady(false);
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const loaded = await loadState(STORAGE_KEY, DEFAULT_RECORDS);
      this.records = {
        bestScore: Number.isFinite(loaded?.bestScore) ? Number(loaded.bestScore) : 0,
        safeLandings: Number.isFinite(loaded?.safeLandings) ? Number(loaded.safeLandings) : 0,
        runsCompleted: Number.isFinite(loaded?.runsCompleted) ? Number(loaded.runsCompleted) : 0,
        tutorialSeen: Boolean(loaded?.tutorialSeen)
      };
      this.ui.setRecords(this.records);
      this.ui.updateMuteIcon(this.audio.isMuted());
      void this.audio.init();
      this.cutawayScene.setReadyCallback(() => {
        this.cutawayScene.syncSimState(this.sim, true);
        this.ui.setReady(true);
      });
      this.game = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#061124",
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: "100%",
          height: "100%"
        },
        scene: [this.cutawayScene]
      });
      const canvas = this.game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          this.paused = true;
        });
      }
      this.bindKeyboard();
      this.registerWindowHandle();
      this.ui.setScreen("title");
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
      this.lastTickTime = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }
    handleStartLab() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.sim = createInitialSimState();
      this.activeConcept = null;
      this.ui.hideConceptPopup();
      this.cutawayScene.syncSimState(this.sim, false);
      this.screen = "tutorial";
      this.tutorialStep = 0;
      this.paused = true;
      this.ui.setScreen("tutorial");
      this.ui.showTutorialStep(0);
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
      this.audio.playChime();
    }
    handleTutorialNext() {
      this.audio.playClick();
      this.tutorialStep += 1;
      if (this.tutorialStep >= 4) {
        this.finishTutorial();
      } else {
        this.ui.showTutorialStep(this.tutorialStep);
      }
    }
    finishTutorial() {
      this.audio.playClick();
      this.ui.clearTutorialHighlights();
      this.screen = "playing";
      this.paused = false;
      this.ui.setScreen("playing");
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
      if (!this.records.tutorialSeen) {
        this.records.tutorialSeen = true;
        void saveState(STORAGE_KEY, this.records);
      }
    }
    resetRun() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.sim = createInitialSimState();
      this.activeConcept = null;
      this.ui.hideConceptPopup();
      this.ui.clearTutorialHighlights();
      this.screen = "playing";
      this.paused = false;
      this.cutawayScene.syncSimState(this.sim, false);
      this.ui.setScreen("playing");
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
    }
    togglePause() {
      if (this.screen !== "playing" || this.activeConcept) return;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.paused = !this.paused;
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
    }
    toggleSpeed() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.speedMult = this.speedMult === 1 ? 2 : 1;
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
    }
    stepFiveYears() {
      if (this.screen !== "playing" || this.activeConcept) return;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      for (let i = 0; i < 50; i++) {
        const stop = this.advanceSimSlice(0.1);
        if (stop) break;
      }
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
    }
    handleToggleMute() {
      const muted = this.audio.toggleMute();
      this.ui.updateMuteIcon(muted);
    }
    setEmissions(value) {
      if (this.screen === "title" || this.screen === "gameover") return;
      this.audio.unlockAndStartBgm();
      const clamped = Math.max(0, Math.min(100, Math.round(value)));
      if (clamped !== Math.round(this.sim.emissionsCuts)) {
        this.sim.emissionsCuts = clamped;
        this.audio.playTick();
        this.ui.renderSim(this.sim, this.paused, this.speedMult);
      }
    }
    setAerosol(value) {
      if (this.screen === "title" || this.screen === "gameover" || this.sim.fundingHalted) return;
      this.audio.unlockAndStartBgm();
      const prev = this.sim.aerosolLevel;
      const clamped = Math.max(0, Math.min(100, Math.round(value)));
      if (clamped !== Math.round(prev)) {
        this.sim.aerosolLevel = clamped;
        if (clamped > prev + 4) {
          this.audio.playSpray();
        } else {
          this.audio.playTick();
        }
        this.ui.renderSim(this.sim, this.paused, this.speedMult);
      }
    }
    dismissConcept() {
      this.audio.playClick();
      this.activeConcept = null;
      this.ui.hideConceptPopup();
      if (!this.pausedBeforeModal && this.screen === "playing") {
        this.paused = false;
      }
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
    }
    advanceSimSlice(dtYears) {
      const events = stepSimulation(this.sim, dtYears);
      if (events.shockTriggeredNow || events.fundingJustHalted) {
        this.audio.playShock();
      }
      if (events.outcomeReached) {
        this.screen = "gameover";
        this.paused = true;
        this.ui.setScreen("gameover");
        this.ui.showOutcome(this.sim);
        if (this.sim.outcome === "safe_landing") {
          this.audio.playVictory();
          this.records.safeLandings += 1;
        } else {
          this.audio.playWarning();
        }
        this.records.runsCompleted += 1;
        this.records.bestScore = Math.max(this.records.bestScore, this.sim.score);
        this.ui.setRecords(this.records);
        void saveState(STORAGE_KEY, this.records);
        return true;
      }
      if (events.newConcept && !this.activeConcept) {
        this.activeConcept = events.newConcept;
        this.pausedBeforeModal = this.paused;
        this.paused = true;
        this.ui.showConceptPopup(events.newConcept);
        if (events.newConcept === "termination_shock") {
          this.audio.playShock();
        } else if (events.newConcept === "ocean_acidification" || events.newConcept === "monsoon_shifts") {
          this.audio.playWarning();
        } else {
          this.audio.playChime();
        }
        return true;
      }
      return false;
    }
    loop(now) {
      const dtSec = Math.min((now - this.lastTickTime) / 1e3, 0.1);
      this.lastTickTime = now;
      this.pollGamepad(dtSec);
      if (this.screen === "playing" && !this.paused && !this.activeConcept && !this.ui.isGlossaryOpen()) {
        const dtYears = dtSec * YEARS_PER_SECOND_BASE * this.speedMult;
        this.advanceSimSlice(dtYears);
        this.ui.renderSim(this.sim, this.paused, this.speedMult);
      }
      requestAnimationFrame((t) => this.loop(t));
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.handleStartLab();
          }
          return;
        }
        if (this.activeConcept) {
          if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
            e.preventDefault();
            this.dismissConcept();
          }
          return;
        }
        if (this.screen === "tutorial") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.handleTutorialNext();
          } else if (e.key === "Escape") {
            this.finishTutorial();
          }
          return;
        }
        if (this.screen === "playing") {
          if (e.key === " ") {
            e.preventDefault();
            this.togglePause();
          } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
            this.setEmissions(this.sim.emissionsCuts + 5);
          } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
            this.setEmissions(this.sim.emissionsCuts - 5);
          } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
            this.setAerosol(this.sim.aerosolLevel + 5);
          } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
            this.setAerosol(this.sim.aerosolLevel - 5);
          } else if (e.key === "r" || e.key === "R") {
            this.resetRun();
          }
        }
      });
    }
    pollGamepad(dtSec) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dtSec);
      if (this.gamepadCooldown > 0 || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      for (const pad of pads) {
        if (!pad) continue;
        if (this.screen === "playing" && !this.activeConcept) {
          const lx = pad.axes[0] ?? 0;
          const ry = pad.axes[3] ?? pad.axes[1] ?? 0;
          if (Math.abs(lx) > 0.35) {
            this.setEmissions(this.sim.emissionsCuts + Math.sign(lx) * 5);
            this.gamepadCooldown = 0.12;
          }
          if (Math.abs(ry) > 0.35) {
            this.setAerosol(this.sim.aerosolLevel - Math.sign(ry) * 5);
            this.gamepadCooldown = 0.12;
          }
          if (pad.buttons[0]?.pressed) {
            this.togglePause();
            this.gamepadCooldown = 0.28;
          }
        }
        break;
      }
    }
    registerWindowHandle() {
      const app2 = this;
      window.game = {
        get state() {
          return {
            screen: app2.screen,
            score: app2.sim.score,
            lives: app2.sim.outcome === "none" || app2.sim.outcome === "safe_landing" ? 1 : 0,
            year: Number(app2.sim.year.toFixed(1)),
            tempAnomaly: Number(app2.sim.tempAnomaly.toFixed(2)),
            oceanPh: Number(app2.sim.oceanPh.toFixed(3)),
            monsoonStability: Math.round(app2.sim.monsoonStability),
            funding: Math.round(app2.sim.funding),
            emissionsCuts: Math.round(app2.sim.emissionsCuts),
            aerosolLevel: Math.round(app2.sim.aerosolLevel),
            outcome: app2.sim.outcome,
            paused: app2.paused,
            player: {
              emissionsCuts: Math.round(app2.sim.emissionsCuts),
              aerosolLevel: Math.round(app2.sim.aerosolLevel)
            }
          };
        },
        sim(seconds) {
          const totalYears = Math.max(0, seconds) * YEARS_PER_SECOND_BASE * app2.speedMult;
          const slices = Math.max(1, Math.ceil(totalYears / 0.1));
          const sliceDt = totalYears / slices;
          for (let i = 0; i < slices; i++) {
            if (app2.screen === "playing" && !app2.activeConcept) {
              const stop = app2.advanceSimSlice(sliceDt);
              if (stop) break;
            }
          }
          app2.ui.renderSim(app2.sim, app2.paused, app2.speedMult);
        },
        pause() {
          app2.paused = true;
          app2.ui.renderSim(app2.sim, app2.paused, app2.speedMult);
        },
        resume() {
          if (app2.screen === "playing" && !app2.activeConcept) {
            app2.paused = false;
            app2.ui.renderSim(app2.sim, app2.paused, app2.speedMult);
          }
        },
        setControls(emissionsCuts, aerosolLevel) {
          app2.setEmissions(emissionsCuts);
          app2.setAerosol(aerosolLevel);
        },
        startGame(skipTutorial = false) {
          app2.handleStartLab();
          if (skipTutorial) {
            app2.finishTutorial();
          }
        },
        reset() {
          app2.resetRun();
        }
      };
    }
  };
  var app = new SkyShieldApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXBncHNCQy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9DdXRhd2F5U2NlbmUudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL2NvbnRlbnQudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ3V0YXdheVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ3V0YXdheVNjZW5lJztcbmltcG9ydCB7IGNyZWF0ZUluaXRpYWxTaW1TdGF0ZSwgc3RlcFNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIFNhdmVkUmVjb3JkcywgU2NyZWVuTW9kZSwgU2ltU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IExhYlVJIH0gZnJvbSAnLi91aSc7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEUzogU2F2ZWRSZWNvcmRzID0ge1xuICBiZXN0U2NvcmU6IDAsXG4gIHNhZmVMYW5kaW5nczogMCxcbiAgcnVuc0NvbXBsZXRlZDogMCxcbiAgdHV0b3JpYWxTZWVuOiBmYWxzZSxcbn07XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3NreV9zaGllbGRfYmFsYW5jZV9yZWNvcmRzX3YxJztcbmNvbnN0IFlFQVJTX1BFUl9TRUNPTkRfQkFTRSA9IDEuMjU7XG5cbmNsYXNzIFNreVNoaWVsZEFwcCB7XG4gIHByaXZhdGUgcmVhZG9ubHkgYXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcbiAgcHJpdmF0ZSByZWFkb25seSBjdXRhd2F5U2NlbmUgPSBuZXcgQ3V0YXdheVNjZW5lKCk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdWk6IExhYlVJO1xuICBwcml2YXRlIGdhbWUhOiBQaGFzZXIuR2FtZTtcblxuICBwcml2YXRlIHNpbTogU2ltU3RhdGUgPSBjcmVhdGVJbml0aWFsU2ltU3RhdGUoKTtcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IHRydWU7XG4gIHByaXZhdGUgc3BlZWRNdWx0ID0gMTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhdXNlZEJlZm9yZU1vZGFsID0gZmFsc2U7XG4gIHByaXZhdGUgcmVjb3JkczogU2F2ZWRSZWNvcmRzID0geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcbiAgcHJpdmF0ZSBsYXN0VGlja1RpbWUgPSAwO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy51aSA9IG5ldyBMYWJVSSh7XG4gICAgICBvblN0YXJ0TGFiOiAoKSA9PiB0aGlzLmhhbmRsZVN0YXJ0TGFiKCksXG4gICAgICBvblR1dG9yaWFsTmV4dDogKCkgPT4gdGhpcy5oYW5kbGVUdXRvcmlhbE5leHQoKSxcbiAgICAgIG9uVHV0b3JpYWxTa2lwOiAoKSA9PiB0aGlzLmZpbmlzaFR1dG9yaWFsKCksXG4gICAgICBvblRvZ2dsZVBhdXNlOiAoKSA9PiB0aGlzLnRvZ2dsZVBhdXNlKCksXG4gICAgICBvblRvZ2dsZVNwZWVkOiAoKSA9PiB0aGlzLnRvZ2dsZVNwZWVkKCksXG4gICAgICBvblN0ZXBGaXZlWWVhcnM6ICgpID0+IHRoaXMuc3RlcEZpdmVZZWFycygpLFxuICAgICAgb25SZXNldDogKCkgPT4gdGhpcy5yZXNldFJ1bigpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLmhhbmRsZVRvZ2dsZU11dGUoKSxcbiAgICAgIG9uRW1pc3Npb25zQ2hhbmdlOiAodikgPT4gdGhpcy5zZXRFbWlzc2lvbnModiksXG4gICAgICBvbkFlcm9zb2xDaGFuZ2U6ICh2KSA9PiB0aGlzLnNldEFlcm9zb2wodiksXG4gICAgICBvbkRpc21pc3NDb25jZXB0OiAoKSA9PiB0aGlzLmRpc21pc3NDb25jZXB0KCksXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMudWkuc2V0UmVhZHkoZmFsc2UpO1xuXG4gICAgLy8gV2FpdCBmb3Igb2ZmbGluZSBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBDYW52YXMvVUkgdGV4dFxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfVxuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCByZWNvcmRzIHNhZmVseVxuICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVkUmVjb3Jkcz4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1JFQ09SRFMpO1xuICAgIHRoaXMucmVjb3JkcyA9IHtcbiAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8uYmVzdFNjb3JlKSA/IE51bWJlcihsb2FkZWQuYmVzdFNjb3JlKSA6IDAsXG4gICAgICBzYWZlTGFuZGluZ3M6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LnNhZmVMYW5kaW5ncykgPyBOdW1iZXIobG9hZGVkLnNhZmVMYW5kaW5ncykgOiAwLFxuICAgICAgcnVuc0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8ucnVuc0NvbXBsZXRlZCkgPyBOdW1iZXIobG9hZGVkLnJ1bnNDb21wbGV0ZWQpIDogMCxcbiAgICAgIHR1dG9yaWFsU2VlbjogQm9vbGVhbihsb2FkZWQ/LnR1dG9yaWFsU2VlbiksXG4gICAgfTtcbiAgICB0aGlzLnVpLnNldFJlY29yZHModGhpcy5yZWNvcmRzKTtcbiAgICB0aGlzLnVpLnVwZGF0ZU11dGVJY29uKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcblxuICAgIC8vIFByZWxvYWQgYXVkaW8gYnVmZmVycyBpbiBiYWNrZ3JvdW5kXG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXQoKTtcblxuICAgIC8vIEluaXRpYWxpemUgUGhhc2VyIDQgY3V0YXdheSBjYW52YXNcbiAgICB0aGlzLmN1dGF3YXlTY2VuZS5zZXRSZWFkeUNhbGxiYWNrKCgpID0+IHtcbiAgICAgIHRoaXMuY3V0YXdheVNjZW5lLnN5bmNTaW1TdGF0ZSh0aGlzLnNpbSwgdHJ1ZSk7XG4gICAgICB0aGlzLnVpLnNldFJlYWR5KHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYxMTI0JyxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuY3V0YXdheVNjZW5lXSxcbiAgICB9KTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMuZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3RpdGxlJyk7XG4gICAgdGhpcy51aS5yZW5kZXJTaW0odGhpcy5zaW0sIHRoaXMucGF1c2VkLCB0aGlzLnNwZWVkTXVsdCk7XG5cbiAgICB0aGlzLmxhc3RUaWNrVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU3RhcnRMYWIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zaW0gPSBjcmVhdGVJbml0aWFsU2ltU3RhdGUoKTtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgIHRoaXMudWkuaGlkZUNvbmNlcHRQb3B1cCgpO1xuICAgIHRoaXMuY3V0YXdheVNjZW5lLnN5bmNTaW1TdGF0ZSh0aGlzLnNpbSwgZmFsc2UpO1xuXG4gICAgLy8gQWx3YXlzIGJlZ2luIHdpdGggaW50ZXJhY3RpdmUgb25ib2FyZGluZyB0dXRvcmlhbCBvbiBmaXJzdCB2aXNpdCAoYW5kIG9mZmVyIFNraXApXG4gICAgdGhpcy5zY3JlZW4gPSAndHV0b3JpYWwnO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3R1dG9yaWFsJyk7XG4gICAgdGhpcy51aS5zaG93VHV0b3JpYWxTdGVwKDApO1xuICAgIHRoaXMudWkucmVuZGVyU2ltKHRoaXMuc2ltLCB0aGlzLnBhdXNlZCwgdGhpcy5zcGVlZE11bHQpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNoaW1lKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVR1dG9yaWFsTmV4dCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwICs9IDE7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID49IDQpIHtcbiAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51aS5zaG93VHV0b3JpYWxTdGVwKHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy51aS5jbGVhclR1dG9yaWFsSGlnaGxpZ2h0cygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVpLnJlbmRlclNpbSh0aGlzLnNpbSwgdGhpcy5wYXVzZWQsIHRoaXMuc3BlZWRNdWx0KTtcbiAgICBpZiAoIXRoaXMucmVjb3Jkcy50dXRvcmlhbFNlZW4pIHtcbiAgICAgIHRoaXMucmVjb3Jkcy50dXRvcmlhbFNlZW4gPSB0cnVlO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHRoaXMucmVjb3Jkcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNpbSA9IGNyZWF0ZUluaXRpYWxTaW1TdGF0ZSgpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy51aS5oaWRlQ29uY2VwdFBvcHVwKCk7XG4gICAgdGhpcy51aS5jbGVhclR1dG9yaWFsSGlnaGxpZ2h0cygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5jdXRhd2F5U2NlbmUuc3luY1NpbVN0YXRlKHRoaXMuc2ltLCBmYWxzZSk7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVpLnJlbmRlclNpbSh0aGlzLnNpbSwgdGhpcy5wYXVzZWQsIHRoaXMuc3BlZWRNdWx0KTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVDb25jZXB0KSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5wYXVzZWQgPSAhdGhpcy5wYXVzZWQ7XG4gICAgdGhpcy51aS5yZW5kZXJTaW0odGhpcy5zaW0sIHRoaXMucGF1c2VkLCB0aGlzLnNwZWVkTXVsdCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVNwZWVkKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc3BlZWRNdWx0ID0gdGhpcy5zcGVlZE11bHQgPT09IDEgPyAyIDogMTtcbiAgICB0aGlzLnVpLnJlbmRlclNpbSh0aGlzLnNpbSwgdGhpcy5wYXVzZWQsIHRoaXMuc3BlZWRNdWx0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcEZpdmVZZWFycygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZUNvbmNlcHQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAvLyBBZHZhbmNlIDUgeWVhcnMgaW4gZmluZSAwLjEteXIgaW5jcmVtZW50cyBzbyB0cmlnZ2VycyAmIHBoeXNpY3Mgc3RheSBhY2N1cmF0ZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTA7IGkrKykge1xuICAgICAgY29uc3Qgc3RvcCA9IHRoaXMuYWR2YW5jZVNpbVNsaWNlKDAuMSk7XG4gICAgICBpZiAoc3RvcCkgYnJlYWs7XG4gICAgfVxuICAgIHRoaXMudWkucmVuZGVyU2ltKHRoaXMuc2ltLCB0aGlzLnBhdXNlZCwgdGhpcy5zcGVlZE11bHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUb2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy51aS51cGRhdGVNdXRlSWNvbihtdXRlZCk7XG4gIH1cblxuICBwcml2YXRlIHNldEVtaXNzaW9ucyh2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQodmFsdWUpKSk7XG4gICAgaWYgKGNsYW1wZWQgIT09IE1hdGgucm91bmQodGhpcy5zaW0uZW1pc3Npb25zQ3V0cykpIHtcbiAgICAgIHRoaXMuc2ltLmVtaXNzaW9uc0N1dHMgPSBjbGFtcGVkO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGljaygpO1xuICAgICAgdGhpcy51aS5yZW5kZXJTaW0odGhpcy5zaW0sIHRoaXMucGF1c2VkLCB0aGlzLnNwZWVkTXVsdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRBZXJvc29sKHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgdGhpcy5zaW0uZnVuZGluZ0hhbHRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy5zaW0uYWVyb3NvbExldmVsO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQodmFsdWUpKSk7XG4gICAgaWYgKGNsYW1wZWQgIT09IE1hdGgucm91bmQocHJldikpIHtcbiAgICAgIHRoaXMuc2ltLmFlcm9zb2xMZXZlbCA9IGNsYW1wZWQ7XG4gICAgICBpZiAoY2xhbXBlZCA+IHByZXYgKyA0KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNwcmF5KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlUaWNrKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnJlbmRlclNpbSh0aGlzLnNpbSwgdGhpcy5wYXVzZWQsIHRoaXMuc3BlZWRNdWx0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRpc21pc3NDb25jZXB0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLnVpLmhpZGVDb25jZXB0UG9wdXAoKTtcbiAgICBpZiAoIXRoaXMucGF1c2VkQmVmb3JlTW9kYWwgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy51aS5yZW5kZXJTaW0odGhpcy5zaW0sIHRoaXMucGF1c2VkLCB0aGlzLnNwZWVkTXVsdCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VTaW1TbGljZShkdFllYXJzOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBldmVudHMgPSBzdGVwU2ltdWxhdGlvbih0aGlzLnNpbSwgZHRZZWFycyk7XG5cbiAgICBpZiAoZXZlbnRzLnNob2NrVHJpZ2dlcmVkTm93IHx8IGV2ZW50cy5mdW5kaW5nSnVzdEhhbHRlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2hvY2soKTtcbiAgICB9XG5cbiAgICBpZiAoZXZlbnRzLm91dGNvbWVSZWFjaGVkKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB0aGlzLnVpLnNldFNjcmVlbignZ2FtZW92ZXInKTtcbiAgICAgIHRoaXMudWkuc2hvd091dGNvbWUodGhpcy5zaW0pO1xuXG4gICAgICBpZiAodGhpcy5zaW0ub3V0Y29tZSA9PT0gJ3NhZmVfbGFuZGluZycpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VmljdG9yeSgpO1xuICAgICAgICB0aGlzLnJlY29yZHMuc2FmZUxhbmRpbmdzICs9IDE7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlXYXJuaW5nKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlY29yZHMucnVuc0NvbXBsZXRlZCArPSAxO1xuICAgICAgdGhpcy5yZWNvcmRzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUsIHRoaXMuc2ltLnNjb3JlKTtcbiAgICAgIHRoaXMudWkuc2V0UmVjb3Jkcyh0aGlzLnJlY29yZHMpO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHRoaXMucmVjb3Jkcyk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoZXZlbnRzLm5ld0NvbmNlcHQgJiYgIXRoaXMuYWN0aXZlQ29uY2VwdCkge1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gZXZlbnRzLm5ld0NvbmNlcHQ7XG4gICAgICB0aGlzLnBhdXNlZEJlZm9yZU1vZGFsID0gdGhpcy5wYXVzZWQ7XG4gICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB0aGlzLnVpLnNob3dDb25jZXB0UG9wdXAoZXZlbnRzLm5ld0NvbmNlcHQpO1xuICAgICAgaWYgKGV2ZW50cy5uZXdDb25jZXB0ID09PSAndGVybWluYXRpb25fc2hvY2snKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNob2NrKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50cy5uZXdDb25jZXB0ID09PSAnb2NlYW5fYWNpZGlmaWNhdGlvbicgfHwgZXZlbnRzLm5ld0NvbmNlcHQgPT09ICdtb25zb29uX3NoaWZ0cycpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5V2FybmluZygpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2hpbWUoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0U2VjID0gTWF0aC5taW4oKG5vdyAtIHRoaXMubGFzdFRpY2tUaW1lKSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5sYXN0VGlja1RpbWUgPSBub3c7XG5cbiAgICB0aGlzLnBvbGxHYW1lcGFkKGR0U2VjKTtcblxuICAgIGlmIChcbiAgICAgIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgICF0aGlzLnBhdXNlZCAmJlxuICAgICAgIXRoaXMuYWN0aXZlQ29uY2VwdCAmJlxuICAgICAgIXRoaXMudWkuaXNHbG9zc2FyeU9wZW4oKVxuICAgICkge1xuICAgICAgY29uc3QgZHRZZWFycyA9IGR0U2VjICogWUVBUlNfUEVSX1NFQ09ORF9CQVNFICogdGhpcy5zcGVlZE11bHQ7XG4gICAgICB0aGlzLmFkdmFuY2VTaW1TbGljZShkdFllYXJzKTtcbiAgICAgIHRoaXMudWkucmVuZGVyU2ltKHRoaXMuc2ltLCB0aGlzLnBhdXNlZCwgdGhpcy5zcGVlZE11bHQpO1xuICAgIH1cblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmhhbmRsZVN0YXJ0TGFiKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVUdXRvcmlhbE5leHQoKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgICB0aGlzLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnRvZ2dsZVBhdXNlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgICB0aGlzLnNldEVtaXNzaW9ucyh0aGlzLnNpbS5lbWlzc2lvbnNDdXRzICsgNSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAgICAgIHRoaXMuc2V0RW1pc3Npb25zKHRoaXMuc2ltLmVtaXNzaW9uc0N1dHMgLSA1KTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykge1xuICAgICAgICAgIHRoaXMuc2V0QWVyb3NvbCh0aGlzLnNpbS5hZXJvc29sTGV2ZWwgKyA1KTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93RG93bicgfHwgZS5rZXkgPT09ICdzJyB8fCBlLmtleSA9PT0gJ1MnKSB7XG4gICAgICAgICAgdGhpcy5zZXRBZXJvc29sKHRoaXMuc2ltLmFlcm9zb2xMZXZlbCAtIDUpO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykge1xuICAgICAgICAgIHRoaXMucmVzZXRSdW4oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb29sZG93biAtIGR0U2VjKTtcbiAgICBpZiAodGhpcy5nYW1lcGFkQ29vbGRvd24gPiAwIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuYWN0aXZlQ29uY2VwdCkge1xuICAgICAgICBjb25zdCBseCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICAgIGNvbnN0IHJ5ID0gcGFkLmF4ZXNbM10gPz8gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgICAgaWYgKE1hdGguYWJzKGx4KSA+IDAuMzUpIHtcbiAgICAgICAgICB0aGlzLnNldEVtaXNzaW9ucyh0aGlzLnNpbS5lbWlzc2lvbnNDdXRzICsgTWF0aC5zaWduKGx4KSAqIDUpO1xuICAgICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xMjtcbiAgICAgICAgfVxuICAgICAgICBpZiAoTWF0aC5hYnMocnkpID4gMC4zNSkge1xuICAgICAgICAgIHRoaXMuc2V0QWVyb3NvbCh0aGlzLnNpbS5hZXJvc29sTGV2ZWwgLSBNYXRoLnNpZ24ocnkpICogNSk7XG4gICAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjEyO1xuICAgICAgICB9XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgICAgIHRoaXMudG9nZ2xlUGF1c2UoKTtcbiAgICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjg7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgYXBwID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IGFwcC5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IGFwcC5zaW0uc2NvcmUsXG4gICAgICAgICAgbGl2ZXM6IGFwcC5zaW0ub3V0Y29tZSA9PT0gJ25vbmUnIHx8IGFwcC5zaW0ub3V0Y29tZSA9PT0gJ3NhZmVfbGFuZGluZycgPyAxIDogMCxcbiAgICAgICAgICB5ZWFyOiBOdW1iZXIoYXBwLnNpbS55ZWFyLnRvRml4ZWQoMSkpLFxuICAgICAgICAgIHRlbXBBbm9tYWx5OiBOdW1iZXIoYXBwLnNpbS50ZW1wQW5vbWFseS50b0ZpeGVkKDIpKSxcbiAgICAgICAgICBvY2VhblBoOiBOdW1iZXIoYXBwLnNpbS5vY2VhblBoLnRvRml4ZWQoMykpLFxuICAgICAgICAgIG1vbnNvb25TdGFiaWxpdHk6IE1hdGgucm91bmQoYXBwLnNpbS5tb25zb29uU3RhYmlsaXR5KSxcbiAgICAgICAgICBmdW5kaW5nOiBNYXRoLnJvdW5kKGFwcC5zaW0uZnVuZGluZyksXG4gICAgICAgICAgZW1pc3Npb25zQ3V0czogTWF0aC5yb3VuZChhcHAuc2ltLmVtaXNzaW9uc0N1dHMpLFxuICAgICAgICAgIGFlcm9zb2xMZXZlbDogTWF0aC5yb3VuZChhcHAuc2ltLmFlcm9zb2xMZXZlbCksXG4gICAgICAgICAgb3V0Y29tZTogYXBwLnNpbS5vdXRjb21lLFxuICAgICAgICAgIHBhdXNlZDogYXBwLnBhdXNlZCxcbiAgICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICAgIGVtaXNzaW9uc0N1dHM6IE1hdGgucm91bmQoYXBwLnNpbS5lbWlzc2lvbnNDdXRzKSxcbiAgICAgICAgICAgIGFlcm9zb2xMZXZlbDogTWF0aC5yb3VuZChhcHAuc2ltLmFlcm9zb2xMZXZlbCksXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHRvdGFsWWVhcnMgPSBNYXRoLm1heCgwLCBzZWNvbmRzKSAqIFlFQVJTX1BFUl9TRUNPTkRfQkFTRSAqIGFwcC5zcGVlZE11bHQ7XG4gICAgICAgIGNvbnN0IHNsaWNlcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbCh0b3RhbFllYXJzIC8gMC4xKSk7XG4gICAgICAgIGNvbnN0IHNsaWNlRHQgPSB0b3RhbFllYXJzIC8gc2xpY2VzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNsaWNlczsgaSsrKSB7XG4gICAgICAgICAgaWYgKGFwcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhYXBwLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgICAgICAgIGNvbnN0IHN0b3AgPSBhcHAuYWR2YW5jZVNpbVNsaWNlKHNsaWNlRHQpO1xuICAgICAgICAgICAgaWYgKHN0b3ApIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBhcHAudWkucmVuZGVyU2ltKGFwcC5zaW0sIGFwcC5wYXVzZWQsIGFwcC5zcGVlZE11bHQpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBhcHAucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgYXBwLnVpLnJlbmRlclNpbShhcHAuc2ltLCBhcHAucGF1c2VkLCBhcHAuc3BlZWRNdWx0KTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIGlmIChhcHAuc2NyZWVuID09PSAncGxheWluZycgJiYgIWFwcC5hY3RpdmVDb25jZXB0KSB7XG4gICAgICAgICAgYXBwLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICAgIGFwcC51aS5yZW5kZXJTaW0oYXBwLnNpbSwgYXBwLnBhdXNlZCwgYXBwLnNwZWVkTXVsdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBzZXRDb250cm9scyhlbWlzc2lvbnNDdXRzOiBudW1iZXIsIGFlcm9zb2xMZXZlbDogbnVtYmVyKSB7XG4gICAgICAgIGFwcC5zZXRFbWlzc2lvbnMoZW1pc3Npb25zQ3V0cyk7XG4gICAgICAgIGFwcC5zZXRBZXJvc29sKGFlcm9zb2xMZXZlbCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKHNraXBUdXRvcmlhbCA9IGZhbHNlKSB7XG4gICAgICAgIGFwcC5oYW5kbGVTdGFydExhYigpO1xuICAgICAgICBpZiAoc2tpcFR1dG9yaWFsKSB7XG4gICAgICAgICAgYXBwLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICByZXNldCgpIHtcbiAgICAgICAgYXBwLnJlc2V0UnVuKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgYXBwID0gbmV3IFNreVNoaWVsZEFwcCgpO1xudm9pZCBhcHAuYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vbGFiX2FtYmllbnQubXAzJyxcbiAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2NoaW1lLndhdicsXG4gIHNwcmF5OiAnYXNzZXRzL2F1ZGlvL3NmeF9zcHJheS53YXYnLFxuICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuaW5nLndhdicsXG4gIHNob2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaG9jay53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjUyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdza3lfc2hpZWxkX2JhbGFuY2VfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKFRSQUNLUyk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjYsIGZhZGVNczogNzAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlUaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd0aWNrJywgeyB2b2x1bWU6IDAuMzIsIGppdHRlcjogMC4wNiwgbWluR2FwTXM6IDc1IH0pO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQyLCBqaXR0ZXI6IDAuMDQsIG1pbkdhcE1zOiA2MCB9KTtcbiAgfVxuXG4gIHBsYXlDaGltZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnY2hpbWUnLCB7IHZvbHVtZTogMC40OCwgbWluR2FwTXM6IDE4MCB9KTtcbiAgfVxuXG4gIHBsYXlTcHJheSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc3ByYXknLCB7IHZvbHVtZTogMC4zNiwgbWluR2FwTXM6IDQyMCB9KTtcbiAgfVxuXG4gIHBsYXlXYXJuaW5nKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd3YXJuaW5nJywgeyB2b2x1bWU6IDAuNDUsIG1pbkdhcE1zOiA5MDAgfSk7XG4gIH1cblxuICBwbGF5U2hvY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3Nob2NrJywgeyB2b2x1bWU6IDAuNjIsIG1pbkdhcE1zOiAxMjAwIH0pO1xuICB9XG5cbiAgcGxheVZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3ZpY3RvcnknLCB7IHZvbHVtZTogMC41NiwgbWluR2FwTXM6IDUwMCB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgU2ltU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTdW5SYXkge1xuICB4Tm9ybTogbnVtYmVyOyAvLyAwLjE0Li4wLjg4IGFjcm9zcyB2aWV3cG9ydFxuICBwaGFzZTogbnVtYmVyOyAvLyAwLi4xIHByb2dyZXNzXG4gIHNwZWVkOiBudW1iZXI7XG4gIHJlZmxlY3RlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEFlcm9zb2xQYXJ0aWNsZSB7XG4gIHhOb3JtOiBudW1iZXI7XG4gIHlPZmZzZXQ6IG51bWJlcjsgLy8gLTAuNS4uMC41IGluc2lkZSBzdHJhdG9zcGhlcmUgYmFuZFxuICBzcGVlZDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDbG91ZFB1ZmYge1xuICB4Tm9ybTogbnVtYmVyO1xuICB5Tm9ybTogbnVtYmVyOyAvLyBpbnNpZGUgdHJvcG9zcGhlcmVcbiAgc2NhbGU6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJhaW5Ecm9wIHtcbiAgeE5vcm06IG51bWJlcjtcbiAgeU5vcm06IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgbGVuOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTbW9rZVdpc3Age1xuICB4T2Zmc2V0OiBudW1iZXI7XG4gIHlPZmZzZXQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgT2NlYW5CdWJibGUge1xuICB4Tm9ybTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDdXRhd2F5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbVN0YXRlOiBTaW1TdGF0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzVGl0bGVEZW1vID0gdHJ1ZTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZW5lcmd5SHViITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBjb3JhbExlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGNvcmFsUmlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGpldHM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG5cbiAgcHJpdmF0ZSBvY2Vhbk92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd29ybGRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hvY2tPdmVybGF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgbGF5ZXJMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICBwcml2YXRlIHN1blJheXM6IFN1blJheVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBBZXJvc29sUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGNsb3VkczogQ2xvdWRQdWZmW10gPSBbXTtcbiAgcHJpdmF0ZSByYWluRHJvcHM6IFJhaW5Ecm9wW10gPSBbXTtcbiAgcHJpdmF0ZSBzbW9rZVdpc3BzOiBTbW9rZVdpc3BbXSA9IFtdO1xuICBwcml2YXRlIG9jZWFuQnViYmxlczogT2NlYW5CdWJibGVbXSA9IFtdO1xuXG4gIC8vIENhY2hlZCByZXNwb25zaXZlIGxheW91dCBib3VuZHNcbiAgcHJpdmF0ZSB2dyA9IDEyODA7XG4gIHByaXZhdGUgdmggPSA3MjA7XG4gIHByaXZhdGUgdG9wSW5zZXQgPSA3NjtcbiAgcHJpdmF0ZSBib3R0b21JbnNldCA9IDE1MjtcbiAgcHJpdmF0ZSBzcGFjZUJvdHRvbVkgPSAxODA7XG4gIHByaXZhdGUgc3RyYXRvQm90dG9tWSA9IDMxMDtcbiAgcHJpdmF0ZSB0cm9wb0JvdHRvbVkgPSA0NjA7XG4gIHByaXZhdGUgc3VyZmFjZVkgPSA0NzA7XG4gIHByaXZhdGUgb2NlYW5Cb3R0b21ZID0gNTY4O1xuXG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0N1dGF3YXlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHlDYWxsYmFjayhjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrID0gY2I7XG4gIH1cblxuICBwdWJsaWMgc3luY1NpbVN0YXRlKHN0YXRlOiBTaW1TdGF0ZSwgaXNUaXRsZURlbW86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNpbVN0YXRlID0gc3RhdGU7XG4gICAgdGhpcy5pc1RpdGxlRGVtbyA9IGlzVGl0bGVEZW1vO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2N1dGF3YXknLCAnYXNzZXRzL2JhY2tncm91bmRzL2F0bW9zcGhlcmVfY3V0YXdheS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Jlc2VhcmNoX2pldCcsICdhc3NldHMvc3ByaXRlcy9yZXNlYXJjaF9qZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjb3JhbF9yZWVmJywgJ2Fzc2V0cy9zcHJpdGVzL2NvcmFsX3JlZWZfc3RhdGVzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZW5lcmd5X2h1YicsICdhc3NldHMvc3ByaXRlcy9lbmVyZ3lfaHViX3N0YXRlc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuamV0cyA9IFtdO1xuICAgIHRoaXMubGF5ZXJMYWJlbHMgPSBbXTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgY3V0YXdheSBpbWFnZVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19jdXRhd2F5Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIER5bmFtaWMgb2NlYW4gYWNpZGlmaWNhdGlvbiAvIGljZSAvIGNvYXN0IGdyYXBoaWNzXG4gICAgdGhpcy5vY2Vhbk92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gMy4gQ29hc3RhbCBlbmVyZ3kgaHViICYgdW5kZXJ3YXRlciBjb3JhbCByZWVmc1xuICAgIHRoaXMuZW5lcmd5SHViID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdlbmVyZ3lfaHViJywgMCkuc2V0T3JpZ2luKDAuNSwgMC44OCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5jb3JhbExlZnQgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2NvcmFsX3JlZWYnLCAwKS5zZXRPcmlnaW4oMC41LCAwLjkpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuY29yYWxSaWdodCA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnY29yYWxfcmVlZicsIDApLnNldE9yaWdpbigwLjUsIDAuOSkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyA0LiBXb3JsZCBhdG1vc3BoZXJlIGdyYXBoaWNzIChzdW4sIGFycm93cywgY2xvdWRzLCByYWluLCBhZXJvc29sIGJhbmQsIHN0cmF0YSBsaW5lcylcbiAgICB0aGlzLndvcmxkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIDUuIEhpZ2gtYWx0aXR1ZGUgc3RyYXRvc3BoZXJpYyByZXNlYXJjaCBqZXRzICh1cCB0byAzIGFjdGl2ZSBiYXNlZCBvbiBhZXJvc29sIGxldmVsKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBqZXQgPSB0aGlzLmFkZC5pbWFnZSgtMjAwLCAwLCAncmVzZWFyY2hfamV0Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg4KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuamV0cy5wdXNoKGpldCk7XG4gICAgfVxuXG4gICAgLy8gNi4gRm9yZWdyb3VuZCBlZmZlY3RzIChnbGludHMsIHNtb2tlIHdpc3BzLCBzaG9jayBwdWxzZSlcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5zaG9ja092ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIC8vIDcuIERpZWdldGljIHNjaWVudGlmaWMgbGF5ZXIgbGFiZWxzXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoOCwgMTksIDM2LCAwLjU4KScsXG4gICAgICBwYWRkaW5nOiB7IHg6IDcsIHk6IDMgfSxcbiAgICB9O1xuICAgIGNvbnN0IGxheWVyTmFtZXMgPSBbXG4gICAgICAnU1BBQ0UgXHUwMEI3IElOQ09NSU5HIFNVTkxJR0hUJyxcbiAgICAgICdTVFJBVE9TUEhFUkUgXHUwMEI3IH4yMCBLTScsXG4gICAgICAnVFJPUE9TUEhFUkUgXHUwMEI3IFdFQVRIRVIgJiBNT05TT09OUycsXG4gICAgICAnT0NFQU4gJiBDT0FTVCcsXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IG5hbWUgb2YgbGF5ZXJOYW1lcykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGQudGV4dCgxNCwgMCwgbmFtZSwgbGFiZWxTdHlsZSkuc2V0RGVwdGgoMTQpLnNldEFscGhhKDAuOTIpO1xuICAgICAgdGhpcy5sYXllckxhYmVscy5wdXNoKHR4dCk7XG4gICAgfVxuXG4gICAgdGhpcy5pbml0QW1iaWVudEVudGl0aWVzKCk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEFtYmllbnRFbnRpdGllcygpOiB2b2lkIHtcbiAgICB0aGlzLnN1blJheXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDk7IGkrKykge1xuICAgICAgdGhpcy5zdW5SYXlzLnB1c2goe1xuICAgICAgICB4Tm9ybTogMC4xNCArIChpIC8gOCkgKiAwLjc0LFxuICAgICAgICBwaGFzZTogKGkgKiAwLjEzKSAlIDEsXG4gICAgICAgIHNwZWVkOiAwLjI0ICsgKGkgJSAzKSAqIDAuMDMsXG4gICAgICAgIHJlZmxlY3RlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHhOb3JtOiAoaSAqIDAuMDE3MyArIDAuMDUpICUgMSxcbiAgICAgICAgeU9mZnNldDogKChpICogMzcpICUgMTAwKSAvIDEwMCAtIDAuNSxcbiAgICAgICAgc3BlZWQ6IDAuMDM1ICsgKGkgJSA1KSAqIDAuMDEyLFxuICAgICAgICBzaXplOiAxLjYgKyAoaSAlIDMpICogMC45LFxuICAgICAgICBhbHBoYTogMC4zNSArIChpICUgNCkgKiAwLjE2LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5jbG91ZHMgPSBbXG4gICAgICB7IHhOb3JtOiAwLjE4LCB5Tm9ybTogMC4zNiwgc2NhbGU6IDEuMCwgc3BlZWQ6IDAuMDEyIH0sXG4gICAgICB7IHhOb3JtOiAwLjQyLCB5Tm9ybTogMC40OCwgc2NhbGU6IDAuODUsIHNwZWVkOiAwLjAwOSB9LFxuICAgICAgeyB4Tm9ybTogMC42OCwgeU5vcm06IDAuMzIsIHNjYWxlOiAxLjEsIHNwZWVkOiAwLjAxMSB9LFxuICAgICAgeyB4Tm9ybTogMC44NiwgeU5vcm06IDAuNTIsIHNjYWxlOiAwLjc1LCBzcGVlZDogMC4wMTQgfSxcbiAgICBdO1xuXG4gICAgdGhpcy5yYWluRHJvcHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMucmFpbkRyb3BzLnB1c2goe1xuICAgICAgICB4Tm9ybTogMC4xMCArICgoaSAqIDI5KSAlIDEwMCkgLyAxMDAgKiAwLjQ2LFxuICAgICAgICB5Tm9ybTogKChpICogMTkpICUgMTAwKSAvIDEwMCxcbiAgICAgICAgc3BlZWQ6IDAuNTUgKyAoaSAlIDQpICogMC4xNCxcbiAgICAgICAgbGVuOiA4ICsgKGkgJSAzKSAqIDQsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnNtb2tlV2lzcHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgdGhpcy5zbW9rZVdpc3BzLnB1c2goe1xuICAgICAgICB4T2Zmc2V0OiAoaSAlIDMgLSAxKSAqIDE0LFxuICAgICAgICB5T2Zmc2V0OiAwLFxuICAgICAgICBwaGFzZTogaSAvIDgsXG4gICAgICAgIHNpemU6IDUgKyAoaSAlIDMpICogMi41LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5vY2VhbkJ1YmJsZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIHRoaXMub2NlYW5CdWJibGVzLnB1c2goe1xuICAgICAgICB4Tm9ybTogMC41MCArICgoaSAqIDIzKSAlIDEwMCkgLyAxMDAgKiAwLjQ0LFxuICAgICAgICBwaGFzZTogKGkgKiAwLjA3KSAlIDEsXG4gICAgICAgIHNpemU6IDIuMiArIChpICUgMykgKiAxLjEsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZ3ID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgdGhpcy52aCA9IE1hdGgubWF4KDMyMCwgaGVpZ2h0KTtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdGhpcy52aCA+IHRoaXMudncgKiAxLjA1O1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHRoaXMudncgPCA3MjAgfHwgdGhpcy52aCA8IDUwMDtcblxuICAgIC8vIExlYXZlIGNsZWFuIGJyZWF0aGluZyByb29tIGZvciBUb3AgSFVEIGFuZCBCb3R0b20gQmFsYW5jZSBTY2FsZSBEb2NrXG4gICAgdGhpcy50b3BJbnNldCA9IGlzUG9ydHJhaXQgPyAxMTQgOiBpc0NvbXBhY3QgPyA2NCA6IDc0O1xuICAgIHRoaXMuYm90dG9tSW5zZXQgPSBpc1BvcnRyYWl0ID8gMjAyIDogaXNDb21wYWN0ID8gMTMyIDogMTU2O1xuXG4gICAgY29uc3QgcGxheUggPSBNYXRoLm1heCgxODAsIHRoaXMudmggLSB0aGlzLnRvcEluc2V0IC0gdGhpcy5ib3R0b21JbnNldCk7XG5cbiAgICAvLyBNYXAgYmFja2dyb3VuZCBjdXRhd2F5IGNsZWFubHkgdG8gZmlsbCB0aGUgZnVsbCB2aWV3cG9ydFxuICAgIGNvbnN0IGJnU2NhbGVYID0gdGhpcy52dyAvIDIwNDg7XG4gICAgY29uc3QgYmdTY2FsZVkgPSB0aGlzLnZoIC8gMTAyNDtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoYmdTY2FsZVgsIGJnU2NhbGVZKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odGhpcy52dyAqIDAuNSwgdGhpcy52aCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBiZ0ggPSAxMDI0ICogYmdTY2FsZTtcbiAgICBjb25zdCBiZ1RvcCA9IHRoaXMudmggKiAwLjUgLSBiZ0ggKiAwLjU7XG4gICAgY29uc3QgYmdZID0gKG5vcm06IG51bWJlcik6IG51bWJlciA9PiBiZ1RvcCArIGJnSCAqIG5vcm07XG5cbiAgICAvLyBBbGlnbiBhdG1vc3BoZXJpYyBiYW5kcyB0byB0aGUgYXJ0d29yaydzIGV4YWN0IHN0cmF0YSAoc3BhY2UgMC0yNSUsIHN0cmF0b3NwaGVyZSAyNS01MCUsIHRyb3Bvc3BoZXJlIDUwLTc1JSwgY29hc3Qvb2NlYW4gNzUtMTAwJSlcbiAgICB0aGlzLnNwYWNlQm90dG9tWSA9IFBoYXNlci5NYXRoLkNsYW1wKGJnWSgwLjI1KSwgdGhpcy50b3BJbnNldCArIDMyLCB0aGlzLnZoICogMC4zNCk7XG4gICAgdGhpcy5zdHJhdG9Cb3R0b21ZID0gUGhhc2VyLk1hdGguQ2xhbXAoYmdZKDAuNTApLCB0aGlzLnNwYWNlQm90dG9tWSArIDQ4LCB0aGlzLnZoICogMC41Nik7XG4gICAgdGhpcy50cm9wb0JvdHRvbVkgPSBQaGFzZXIuTWF0aC5DbGFtcChiZ1koMC43MzUpLCB0aGlzLnN0cmF0b0JvdHRvbVkgKyA1MiwgdGhpcy52aCAtIHRoaXMuYm90dG9tSW5zZXQgLSAzNik7XG4gICAgdGhpcy5zdXJmYWNlWSA9IFBoYXNlci5NYXRoLkNsYW1wKGJnWSgwLjc1NSksIHRoaXMudHJvcG9Cb3R0b21ZICsgNCwgdGhpcy52aCAtIHRoaXMuYm90dG9tSW5zZXQgLSAyMik7XG4gICAgdGhpcy5vY2VhbkJvdHRvbVkgPSBNYXRoLm1pbih0aGlzLnZoIC0gdGhpcy5ib3R0b21JbnNldCArIDI0LCBiZ1koMC45MykpO1xuXG4gICAgLy8gUG9zaXRpb24gQ29hc3RhbCBFbmVyZ3kgSHViIGdyb3VuZGVkIGZpcm1seSBvbiB0aGUgZ3JlZW4gY29hc3RhbCBoaWxsc2lkZVxuICAgIGNvbnN0IGh1YlNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4odGhpcy52dyAvIDEyODAsIHBsYXlIIC8gNDYwKSAqIDAuMzQsIDAuMTYsIDAuMzYpO1xuICAgIHRoaXMuZW5lcmd5SHViXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy52dyAqIChpc1BvcnRyYWl0ID8gMC4yMiA6IDAuMjMpLCBiZ1koMC43NDUpKVxuICAgICAgLnNldFNjYWxlKGh1YlNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIFVuZGVyd2F0ZXIgQ29yYWwgUmVlZnMgbmVzdGxlZCBpbnNpZGUgdGhlIHR1cnF1b2lzZSBvY2VhbiBjdXRhd2F5XG4gICAgY29uc3QgY29yYWxTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHRoaXMudncgLyAxMjgwLCBwbGF5SCAvIDQ2MCkgKiAwLjMyLCAwLjE1LCAwLjMzKTtcbiAgICBjb25zdCBjb3JhbFkgPSBQaGFzZXIuTWF0aC5DbGFtcChiZ1koMC44OSksIHRoaXMuc3VyZmFjZVkgKyAzNCwgdGhpcy52aCAtIHRoaXMuYm90dG9tSW5zZXQgKyA2KTtcbiAgICB0aGlzLmNvcmFsTGVmdFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMudncgKiAoaXNQb3J0cmFpdCA/IDAuNjIgOiAwLjU4KSwgY29yYWxZKVxuICAgICAgLnNldFNjYWxlKGNvcmFsU2NhbGUpO1xuICAgIHRoaXMuY29yYWxSaWdodFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMudncgKiAoaXNQb3J0cmFpdCA/IDAuODQgOiAwLjc4KSwgY29yYWxZICsgNClcbiAgICAgIC5zZXRTY2FsZShjb3JhbFNjYWxlICogMC44NClcbiAgICAgIC5zZXRGbGlwWCh0cnVlKTtcblxuICAgIC8vIFBvc2l0aW9uIHJlc2VhcmNoIGpldHMgc2NhbGVcbiAgICBjb25zdCBqZXRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHRoaXMudncgLyAxMjgwLCBwbGF5SCAvIDQ2MCkgKiAwLjM0LCAwLjE4LCAwLjM0KTtcbiAgICBmb3IgKGNvbnN0IGpldCBvZiB0aGlzLmpldHMpIHtcbiAgICAgIGpldC5zZXRTY2FsZShqZXRTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gc3RyYXRhIGxhYmVscyBjbGVhbmx5IGFsb25nIGxlZnQgZWRnZVxuICAgIGNvbnN0IGxhYmVsRm9udFNpemUgPSBpc0NvbXBhY3QgPyAnMTBweCcgOiAnMTFweCc7XG4gICAgY29uc3QgbGFiZWxZcyA9IFtcbiAgICAgIHRoaXMudG9wSW5zZXQgKyA4LFxuICAgICAgdGhpcy5zcGFjZUJvdHRvbVkgKyA4LFxuICAgICAgdGhpcy5zdHJhdG9Cb3R0b21ZICsgOCxcbiAgICAgIHRoaXMudHJvcG9Cb3R0b21ZICsgNCxcbiAgICBdO1xuICAgIHRoaXMubGF5ZXJMYWJlbHMuZm9yRWFjaCgobGJsLCBpZHgpID0+IHtcbiAgICAgIGxibC5zZXRGb250U2l6ZShsYWJlbEZvbnRTaXplKTtcbiAgICAgIGxibC5zZXRQb3NpdGlvbihpc1BvcnRyYWl0ID8gMTAgOiAxNiwgbGFiZWxZc1tpZHhdKTtcbiAgICAgIGxibC5zZXRWaXNpYmxlKHBsYXlIID49IDIwMCk7XG4gICAgfSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBEZXJpdmUgbGl2ZSB2aXN1YWwgbWV0cmljcyAoZ2VudGxlIGRlbW8gb3NjaWxsYXRpb24gb24gdGl0bGUgc2NyZWVuKVxuICAgIGNvbnN0IGFlcm9zb2xMZXZlbCA9IHRoaXMuaXNUaXRsZURlbW9cbiAgICAgID8gMjggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjUpICogMTZcbiAgICAgIDogKHRoaXMuc2ltU3RhdGU/LmFlcm9zb2xMZXZlbCA/PyAwKTtcbiAgICBjb25zdCBhZXJvc29sQ29vbGluZyA9IHRoaXMuaXNUaXRsZURlbW9cbiAgICAgID8gKGFlcm9zb2xMZXZlbCAvIDEwMCkgKiAxLjRcbiAgICAgIDogKHRoaXMuc2ltU3RhdGU/LmFlcm9zb2xDb29saW5nID8/IDApO1xuICAgIGNvbnN0IGVtaXNzaW9uc0N1dHMgPSB0aGlzLmlzVGl0bGVEZW1vID8gNTUgOiAodGhpcy5zaW1TdGF0ZT8uZW1pc3Npb25zQ3V0cyA/PyAxNSk7XG4gICAgY29uc3QgdGVtcEFub21hbHkgPSB0aGlzLmlzVGl0bGVEZW1vID8gMS4zNSA6ICh0aGlzLnNpbVN0YXRlPy50ZW1wQW5vbWFseSA/PyAxLjI1KTtcbiAgICBjb25zdCBvY2VhblBoID0gdGhpcy5pc1RpdGxlRGVtbyA/IDguMDQgOiAodGhpcy5zaW1TdGF0ZT8ub2NlYW5QaCA/PyA4LjA2KTtcbiAgICBjb25zdCBtb25zb29uID0gdGhpcy5pc1RpdGxlRGVtbyA/IDg4IDogKHRoaXMuc2ltU3RhdGU/Lm1vbnNvb25TdGFiaWxpdHkgPz8gOTQpO1xuICAgIGNvbnN0IGNvMlBwbSA9IHRoaXMuaXNUaXRsZURlbW8gPyA0MzAgOiAodGhpcy5zaW1TdGF0ZT8uY28yUHBtID8/IDQyNSk7XG4gICAgY29uc3Qgc2hvY2tJbnRlbnNpdHkgPSB0aGlzLmlzVGl0bGVEZW1vID8gMCA6ICh0aGlzLnNpbVN0YXRlPy50ZXJtaW5hdGlvblNob2NrSW50ZW5zaXR5ID8/IDApO1xuXG4gICAgLy8gMS4gVXBkYXRlIHNwcml0ZSBzdGF0ZSBmcmFtZXNcbiAgICBjb25zdCBodWJGcmFtZSA9IGVtaXNzaW9uc0N1dHMgPj0gNzIgPyAyIDogZW1pc3Npb25zQ3V0cyA+PSAzOCA/IDEgOiAwO1xuICAgIGlmICh0aGlzLmVuZXJneUh1Yi5mcmFtZS5uYW1lICE9PSBTdHJpbmcoaHViRnJhbWUpKSB7XG4gICAgICB0aGlzLmVuZXJneUh1Yi5zZXRGcmFtZShodWJGcmFtZSk7XG4gICAgfVxuXG4gICAgY29uc3QgY29yYWxGcmFtZSA9IG9jZWFuUGggPD0gNy44OSA/IDIgOiBvY2VhblBoIDw9IDcuOTcgPyAxIDogMDtcbiAgICBpZiAodGhpcy5jb3JhbExlZnQuZnJhbWUubmFtZSAhPT0gU3RyaW5nKGNvcmFsRnJhbWUpKSB7XG4gICAgICB0aGlzLmNvcmFsTGVmdC5zZXRGcmFtZShjb3JhbEZyYW1lKTtcbiAgICAgIHRoaXMuY29yYWxSaWdodC5zZXRGcmFtZShjb3JhbEZyYW1lKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgdW5kZXJ3YXRlciBzd2F5IG9uIGNvcmFsc1xuICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjYpICogMC4wMjU7XG4gICAgdGhpcy5jb3JhbExlZnQuc2V0Um90YXRpb24oc3dheSk7XG4gICAgdGhpcy5jb3JhbFJpZ2h0LnNldFJvdGF0aW9uKC1zd2F5ICogMC45KTtcblxuICAgIC8vIDIuIERyYXcgT2NlYW4gQWNpZGlmaWNhdGlvbiB0aW50LCB3YXZlIHNoaW1tZXIsIHBvbGFyIGljZSBzaGVsZiAmIENPMiBhYnNvcnB0aW9uIGJ1YmJsZXNcbiAgICB0aGlzLmRyYXdPY2VhbkFuZFN1cmZhY2UoZHQsIHRlbXBBbm9tYWx5LCBvY2VhblBoLCBjbzJQcG0pO1xuXG4gICAgLy8gMy4gRHJhdyBTdHJhdGEgZGl2aWRlcnMsIFN1biwgU3VubGlnaHQgQXJyb3dzLCBTdHJhdG9zcGhlcmljIEFlcm9zb2wgQmFuZCwgQ2xvdWRzICYgTW9uc29vbiBSYWluXG4gICAgdGhpcy5kcmF3QXRtb3NwaGVyZShkdCwgYWVyb3NvbExldmVsLCBhZXJvc29sQ29vbGluZywgbW9uc29vbiwgdGVtcEFub21hbHkpO1xuXG4gICAgLy8gNC4gVXBkYXRlIFJlc2VhcmNoIEpldHMgY3J1aXNpbmcgYWNyb3NzIHRoZSBTdHJhdG9zcGhlcmVcbiAgICB0aGlzLnVwZGF0ZUpldHMoZHQsIGFlcm9zb2xMZXZlbCk7XG5cbiAgICAvLyA1LiBEcmF3IHNtb2tlc3RhY2sgQ08yIHdpc3BzICYgVGVybWluYXRpb24gU2hvY2sgaGVhdHdhdmUgcHVsc2VcbiAgICB0aGlzLmRyYXdGb3JlZ3JvdW5kRWZmZWN0cyhkdCwgZW1pc3Npb25zQ3V0cywgc2hvY2tJbnRlbnNpdHkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T2NlYW5BbmRTdXJmYWNlKGR0OiBudW1iZXIsIHRlbXBBbm9tYWx5OiBudW1iZXIsIG9jZWFuUGg6IG51bWJlciwgY28yUHBtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5vY2Vhbk92ZXJsYXlHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgb2NlYW5MZWZ0WCA9IHRoaXMudncgKiAwLjQ0O1xuICAgIGNvbnN0IG9jZWFuVyA9IHRoaXMudncgLSBvY2VhbkxlZnRYO1xuICAgIGNvbnN0IG9jZWFuSCA9IE1hdGgubWF4KDMwLCB0aGlzLm9jZWFuQm90dG9tWSAtIHRoaXMuc3VyZmFjZVkgKyAxOCk7XG5cbiAgICAvLyBBY2lkaWZpY2F0aW9uIHRpbnQgb3ZlcmxheSBvdmVyIG9jZWFuIGN1dGF3YXkgKHNoaWZ0cyB0dXJxdW9pc2UgLT4gbXVya3kgb2xpdmUtYW1iZXIgYXMgcEggZHJvcHMpXG4gICAgY29uc3QgYWNpZFNldmVyaXR5ID0gUGhhc2VyLk1hdGguQ2xhbXAoKDguMDQgLSBvY2VhblBoKSAvIDAuMjIsIDAsIDEpO1xuICAgIGlmIChhY2lkU2V2ZXJpdHkgPiAwLjA0KSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDZiN2YzNiwgYWNpZFNldmVyaXR5ICogMC4zNik7XG4gICAgICBnLmZpbGxSZWN0KG9jZWFuTGVmdFgsIHRoaXMuc3VyZmFjZVksIG9jZWFuVywgb2NlYW5IKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBvY2VhbiBzdXJmYWNlIHdhdmUgc2hpbW1lclxuICAgIGcubGluZVN0eWxlKDIsIGFjaWRTZXZlcml0eSA+IDAuNSA/IDB4ZDlmOTlkIDogMHg3ZGQzZmMsIDAuNTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IG9jZWFuTGVmdFg7IHggPD0gdGhpcy52dzsgeCArPSAxOCkge1xuICAgICAgY29uc3Qgd2F2ZVkgPSB0aGlzLnN1cmZhY2VZICsgTWF0aC5zaW4oeCAqIDAuMDMgKyB0aGlzLmVsYXBzZWQgKiAyLjQpICogMi4yO1xuICAgICAgaWYgKHggPT09IG9jZWFuTGVmdFgpIGcubW92ZVRvKHgsIHdhdmVZKTtcbiAgICAgIGVsc2UgZy5saW5lVG8oeCwgd2F2ZVkpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERpc3NvbHZpbmcgQ08yIGJ1YmJsZXMgaW4gc2Vhd2F0ZXIgd2hlbiBDTzIgaXMgZWxldmF0ZWRcbiAgICBjb25zdCBjbzJGYWN0b3IgPSBQaGFzZXIuTWF0aC5DbGFtcCgoY28yUHBtIC0gNDEwKSAvIDIyMCwgMC4wOCwgMSk7XG4gICAgZy5maWxsU3R5bGUoMHhlMmU4ZjAsIDAuMzIgKiBjbzJGYWN0b3IpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLm9jZWFuQnViYmxlcykge1xuICAgICAgYi5waGFzZSA9IChiLnBoYXNlICsgZHQgKiAoMC4xOCArIGNvMkZhY3RvciAqIDAuMTYpKSAlIDE7XG4gICAgICBjb25zdCBieCA9IGIueE5vcm0gKiB0aGlzLnZ3ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMiArIGIueE5vcm0gKiAyMCkgKiA0O1xuICAgICAgY29uc3QgYnkgPSB0aGlzLnN1cmZhY2VZICsgOCArIGIucGhhc2UgKiAob2NlYW5IIC0gMTgpO1xuICAgICAgZy5maWxsQ2lyY2xlKGJ4LCBieSwgYi5zaXplICogKDAuNyArIDAuNSAqIGNvMkZhY3RvcikpO1xuICAgIH1cblxuICAgIC8vIENvYXN0YWwgZ2xhY2llciAvIHBvbGFyIGljZSBzaGVsZiBpbmRpY2F0b3IgKHNocmlua3MgYXMgdGVtcGVyYXR1cmUgcmlzZXMhKVxuICAgIGNvbnN0IGljZUZyYWN0aW9uID0gUGhhc2VyLk1hdGguQ2xhbXAoMSAtICh0ZW1wQW5vbWFseSAtIDEuMSkgLyAyLjAsIDAuMDgsIDEpO1xuICAgIGNvbnN0IGljZU1heFcgPSBNYXRoLm1pbigxMTAsIHRoaXMudncgKiAwLjExKTtcbiAgICBjb25zdCBpY2VXID0gaWNlTWF4VyAqIGljZUZyYWN0aW9uO1xuICAgIGNvbnN0IGljZUggPSBNYXRoLm1heCg2LCAxNCAqIGljZUZyYWN0aW9uKTtcbiAgICBjb25zdCBpY2VYID0gdGhpcy52dyAqIDAuNDU1O1xuICAgIGNvbnN0IGljZVkgPSB0aGlzLnN1cmZhY2VZIC0gaWNlSCAqIDAuNDU7XG5cbiAgICBnLmZpbGxTdHlsZSgweGUwZjJmZSwgMC45Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoaWNlWCwgaWNlWSwgaWNlVywgaWNlSCwgNSk7XG4gICAgZy5maWxsU3R5bGUoMHhiYWU2ZmQsIDAuNyk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoaWNlWCArIDQsIGljZVkgKyBpY2VIICogMC41NSwgTWF0aC5tYXgoNCwgaWNlVyAtIDgpLCBpY2VIICogMC40NSwgMyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBdG1vc3BoZXJlKFxuICAgIGR0OiBudW1iZXIsXG4gICAgYWVyb3NvbExldmVsOiBudW1iZXIsXG4gICAgYWVyb3NvbENvb2xpbmc6IG51bWJlcixcbiAgICBtb25zb29uOiBudW1iZXIsXG4gICAgdGVtcEFub21hbHk6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMud29ybGRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc3RyYXRvTWlkWSA9ICh0aGlzLnNwYWNlQm90dG9tWSArIHRoaXMuc3RyYXRvQm90dG9tWSkgKiAwLjU7XG4gICAgY29uc3Qgc3RyYXRvSCA9IE1hdGgubWF4KDI0LCB0aGlzLnN0cmF0b0JvdHRvbVkgLSB0aGlzLnNwYWNlQm90dG9tWSk7XG4gICAgY29uc3QgdHJvcG9IID0gTWF0aC5tYXgoMzAsIHRoaXMudHJvcG9Cb3R0b21ZIC0gdGhpcy5zdHJhdG9Cb3R0b21ZKTtcblxuICAgIC8vIDEuIFN1YnRsZSBkYXNoZWQgc2NpZW50aWZpYyBhbHRpdHVkZSBkaXZpZGVyc1xuICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgMCwgdGhpcy5zcGFjZUJvdHRvbVksIHRoaXMudncsIHRoaXMuc3BhY2VCb3R0b21ZLCAweDkzYzVmZCwgMC4yNSk7XG4gICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCAwLCB0aGlzLnN0cmF0b0JvdHRvbVksIHRoaXMudncsIHRoaXMuc3RyYXRvQm90dG9tWSwgMHhiYWU2ZmQsIDAuMjgpO1xuXG4gICAgLy8gMi4gV2FybSBTdW4gb3JiIGluIHVwcGVyIFNwYWNlXG4gICAgY29uc3Qgc3VuWCA9IHRoaXMudncgKiAwLjU7XG4gICAgY29uc3Qgc3VuWSA9IHRoaXMudG9wSW5zZXQgKyAodGhpcy5zcGFjZUJvdHRvbVkgLSB0aGlzLnRvcEluc2V0KSAqIDAuMzY7XG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4xKSAqIDAuMDY7XG4gICAgZy5maWxsU3R5bGUoMHhmZWYwOGEsIDAuMTQpO1xuICAgIGcuZmlsbENpcmNsZShzdW5YLCBzdW5ZLCA0MCAqIHB1bHNlKTtcbiAgICBnLmZpbGxTdHlsZSgweGZkZTA0NywgMC4zKTtcbiAgICBnLmZpbGxDaXJjbGUoc3VuWCwgc3VuWSwgMjQgKiBwdWxzZSk7XG4gICAgZy5maWxsU3R5bGUoMHhmZWY5YzMsIDAuOTUpO1xuICAgIGcuZmlsbENpcmNsZShzdW5YLCBzdW5ZLCAxMyk7XG5cbiAgICAvLyAzLiBTdHJhdG9zcGhlcmljIFJlZmxlY3RpdmUgQWVyb3NvbCBCYW5kIChzY2FsZXMgd2l0aCBhZXJvc29sQ29vbGluZylcbiAgICBjb25zdCBzaGllbGRPcGFjaXR5ID0gUGhhc2VyLk1hdGguQ2xhbXAoYWVyb3NvbENvb2xpbmcgLyAxLjgsIDAsIDEpO1xuICAgIGlmIChzaGllbGRPcGFjaXR5ID4gMC4wMikge1xuICAgICAgLy8gU29mdCByZWZsZWN0aXZlIGhhemUgYmFuZFxuICAgICAgZy5maWxsU3R5bGUoMHhlMGYyZmUsIHNoaWVsZE9wYWNpdHkgKiAwLjI0KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgc3RyYXRvTWlkWSAtIHN0cmF0b0ggKiAwLjI2LCB0aGlzLnZ3LCBzdHJhdG9IICogMC41Mik7XG4gICAgICBnLmZpbGxTdHlsZSgweDY3ZThmOSwgc2hpZWxkT3BhY2l0eSAqIDAuMTQpO1xuICAgICAgZy5maWxsUmVjdCgwLCBzdHJhdG9NaWRZIC0gc3RyYXRvSCAqIDAuMTIsIHRoaXMudncsIHN0cmF0b0ggKiAwLjI0KTtcblxuICAgICAgLy8gU2hpbW1lcmluZyByZWZsZWN0aXZlIHN1bGZhdGUgcGFydGljbGUgc3RyZWFtXG4gICAgICBjb25zdCBhY3RpdmVDb3VudCA9IE1hdGguZmxvb3IodGhpcy5wYXJ0aWNsZXMubGVuZ3RoICogTWF0aC5tYXgoMC4xNSwgc2hpZWxkT3BhY2l0eSkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhY3RpdmVDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgICAgcC54Tm9ybSA9IChwLnhOb3JtICsgcC5zcGVlZCAqIGR0KSAlIDE7XG4gICAgICAgIGNvbnN0IHB4ID0gcC54Tm9ybSAqIHRoaXMudnc7XG4gICAgICAgIGNvbnN0IHB5ID0gc3RyYXRvTWlkWSArIHAueU9mZnNldCAqIHN0cmF0b0ggKiAwLjU2ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMiArIGkpICogMi41O1xuICAgICAgICBnLmZpbGxTdHlsZShpICUgMyA9PT0gMCA/IDB4YTVmM2ZjIDogMHhmOGZhZmMsIHAuYWxwaGEgKiAoMC40ICsgMC42ICogc2hpZWxkT3BhY2l0eSkpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCBwLnNpemUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEluY29taW5nICYgUmVmbGVjdGVkIFN1bmxpZ2h0IEFycm93c1xuICAgIGNvbnN0IHJlZmxlY3RGcmFjdGlvbiA9IFBoYXNlci5NYXRoLkNsYW1wKGFlcm9zb2xDb29saW5nIC8gMi4yLCAwLCAwLjcyKTtcbiAgICBjb25zdCBudW1SZWZsZWN0ZWQgPSBNYXRoLnJvdW5kKHRoaXMuc3VuUmF5cy5sZW5ndGggKiByZWZsZWN0RnJhY3Rpb24pO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnN1blJheXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHJheSA9IHRoaXMuc3VuUmF5c1tpXTtcbiAgICAgIHJheS5waGFzZSA9IChyYXkucGhhc2UgKyByYXkuc3BlZWQgKiBkdCkgJSAxO1xuICAgICAgLy8gU3ByZWFkIHJlZmxlY3RlZCByYXlzIGV2ZW5seSBhY3Jvc3MgdGhlIHNreVxuICAgICAgY29uc3QgaXNSZWZsZWN0ZWQgPSBpIDwgbnVtUmVmbGVjdGVkO1xuICAgICAgY29uc3QgcnggPSByYXkueE5vcm0gKiB0aGlzLnZ3O1xuICAgICAgY29uc3Qgc3RhcnRZID0gdGhpcy50b3BJbnNldCArIDg7XG5cbiAgICAgIGlmIChpc1JlZmxlY3RlZCkge1xuICAgICAgICAvLyBEZXNjZW5kIGZyb20gc3BhY2UgdG8gc3RyYXRvc3BoZXJlIG1pZC1saW5lLCB0aGVuIGJvdW5jZSBiYWNrIHVwIGludG8gc3BhY2UhXG4gICAgICAgIGlmIChyYXkucGhhc2UgPCAwLjUpIHtcbiAgICAgICAgICBjb25zdCB0ID0gcmF5LnBoYXNlIC8gMC41O1xuICAgICAgICAgIGNvbnN0IHlIZWFkID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WSwgc3RyYXRvTWlkWSwgdCk7XG4gICAgICAgICAgY29uc3QgeVRhaWwgPSBNYXRoLm1heChzdGFydFksIHlIZWFkIC0gMzYpO1xuICAgICAgICAgIHRoaXMuZHJhd0Fycm93KGcsIHJ4LCB5VGFpbCwgcngsIHlIZWFkLCAweGZkZTA0NywgMC43OCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgdCA9IChyYXkucGhhc2UgLSAwLjUpIC8gMC41O1xuICAgICAgICAgIGNvbnN0IGJvdW5jZUR4ID0gKGkgJSAyID09PSAwID8gMSA6IC0xKSAqIDM0ICogdDtcbiAgICAgICAgICBjb25zdCB5SGVhZCA9IFBoYXNlci5NYXRoLkxpbmVhcihzdHJhdG9NaWRZLCBzdGFydFksIHQpO1xuICAgICAgICAgIGNvbnN0IHlUYWlsID0gTWF0aC5taW4oc3RyYXRvTWlkWSwgeUhlYWQgKyAzNCk7XG4gICAgICAgICAgY29uc3QgdGFpbER4ID0gKGkgJSAyID09PSAwID8gMSA6IC0xKSAqIDM0ICogTWF0aC5tYXgoMCwgdCAtIDAuMjUpO1xuICAgICAgICAgIHRoaXMuZHJhd0Fycm93KGcsIHJ4ICsgdGFpbER4LCB5VGFpbCwgcnggKyBib3VuY2VEeCwgeUhlYWQsIDB4NjdlOGY5LCAwLjg1ICogKDEgLSB0ICogMC40KSk7XG4gICAgICAgICAgLy8gU3BhcmtsZSBnbGludCBhdCBib3VuY2UgcG9pbnRcbiAgICAgICAgICBpZiAodCA8IDAuMjUpIHtcbiAgICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAoMSAtIHQgLyAwLjI1KSAqIDAuOSk7XG4gICAgICAgICAgICBnLmZpbGxDaXJjbGUocngsIHN0cmF0b01pZFksIDQuNSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBQYXNzZXMgYWxsIHRoZSB3YXkgZG93biBpbnRvIFRyb3Bvc3BoZXJlICYgd2FybXMgRWFydGhcbiAgICAgICAgY29uc3QgeUhlYWQgPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRZLCB0aGlzLnN1cmZhY2VZIC0gOCwgcmF5LnBoYXNlKTtcbiAgICAgICAgY29uc3QgeVRhaWwgPSBNYXRoLm1heChzdGFydFksIHlIZWFkIC0gNDIpO1xuICAgICAgICBjb25zdCBoZWF0VGludCA9IHRlbXBBbm9tYWx5ID49IDIuMiA/IDB4ZmI5MjNjIDogMHhmZGUwNDc7XG4gICAgICAgIHRoaXMuZHJhd0Fycm93KGcsIHJ4LCB5VGFpbCwgcngsIHlIZWFkLCBoZWF0VGludCwgMC43MiAqICgxIC0gTWF0aC5hYnMocmF5LnBoYXNlIC0gMC41KSAqIDAuNSkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFRyb3Bvc3BoZXJlIENsb3VkcyAmIE1vbnNvb24gUmFpbmZhbGwgSW5kaWNhdG9yc1xuICAgIGNvbnN0IGRyb3VnaHRGYWN0b3IgPSBQaGFzZXIuTWF0aC5DbGFtcCgoODIgLSBtb25zb29uKSAvIDQ4LCAwLCAxKTtcbiAgICBjb25zdCBjbG91ZENvbG9yID0gZHJvdWdodEZhY3RvciA+IDAuNDUgPyAweGQ2ZDNkMSA6IDB4ZjhmYWZjO1xuICAgIGNvbnN0IGNsb3VkQWxwaGEgPSAwLjg1IC0gZHJvdWdodEZhY3RvciAqIDAuMztcblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNsb3Vkcykge1xuICAgICAgYy54Tm9ybSA9IChjLnhOb3JtICsgYy5zcGVlZCAqIGR0KSAlIDEuMTU7XG4gICAgICBjb25zdCBjeCA9IChjLnhOb3JtIC0gMC4wOCkgKiB0aGlzLnZ3O1xuICAgICAgY29uc3QgY3kgPSB0aGlzLnN0cmF0b0JvdHRvbVkgKyBjLnlOb3JtICogdHJvcG9IICogMC42NTtcbiAgICAgIGNvbnN0IHIgPSAxNiAqIGMuc2NhbGUgKiBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnZ3IC8gMTEwMCwgMC42NSwgMS4xKTtcbiAgICAgIGcuZmlsbFN0eWxlKGNsb3VkQ29sb3IsIGNsb3VkQWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgcik7XG4gICAgICBnLmZpbGxDaXJjbGUoY3ggLSByICogMC44NSwgY3kgKyByICogMC4yLCByICogMC43Mik7XG4gICAgICBnLmZpbGxDaXJjbGUoY3ggKyByICogMC44NSwgY3kgKyByICogMC4yMiwgciAqIDAuNzYpO1xuICAgIH1cblxuICAgIC8vIE1vbnNvb24gcmFpbmZhbGwgc3RyZWFrcyBvdmVyIGNvYXN0YWwgbGFuZCAodGhpbiBvdXQgJiBzaGlmdCB0byBhbWJlciBkdXN0IHdoZW4gbW9uc29vbiBzdGFiaWxpdHkgZHJvcHMhKVxuICAgIGNvbnN0IGFjdGl2ZVJhaW4gPSBNYXRoLmZsb29yKHRoaXMucmFpbkRyb3BzLmxlbmd0aCAqIFBoYXNlci5NYXRoLkNsYW1wKG1vbnNvb24gLyA5NSwgMC4xMiwgMSkpO1xuICAgIGNvbnN0IHJhaW5Db2xvciA9IGRyb3VnaHRGYWN0b3IgPiAwLjU1ID8gMHhmNTllMGIgOiAweDM4YmRmODtcbiAgICBjb25zdCB3aW5kU2xhbnQgPSBkcm91Z2h0RmFjdG9yID4gMC4zNSA/IDEwIDogMztcblxuICAgIGcubGluZVN0eWxlKDEuNiwgcmFpbkNvbG9yLCBkcm91Z2h0RmFjdG9yID4gMC41NSA/IDAuNDUgOiAwLjYyKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFjdGl2ZVJhaW47IGkrKykge1xuICAgICAgY29uc3QgZCA9IHRoaXMucmFpbkRyb3BzW2ldO1xuICAgICAgZC55Tm9ybSA9IChkLnlOb3JtICsgZC5zcGVlZCAqIGR0KSAlIDE7XG4gICAgICBjb25zdCByeCA9IGQueE5vcm0gKiB0aGlzLnZ3O1xuICAgICAgY29uc3QgcnkgPSB0aGlzLnN0cmF0b0JvdHRvbVkgKyB0cm9wb0ggKiAwLjM1ICsgZC55Tm9ybSAqICh0cm9wb0ggKiAwLjY1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhyeCwgcnkpO1xuICAgICAgZy5saW5lVG8ocnggLSB3aW5kU2xhbnQsIHJ5ICsgZC5sZW4pO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHdhcm0gZHJvdWdodCBoYXplIG9uIGhpbGxzIHdoZW4gbW9uc29vbnMgYXJlIHNldmVyZWx5IGRpc3J1cHRlZFxuICAgIGlmIChkcm91Z2h0RmFjdG9yID4gMC4zNSkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmNTllMGIsIChkcm91Z2h0RmFjdG9yIC0gMC4zNSkgKiAwLjI0KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgdGhpcy50cm9wb0JvdHRvbVkgLSAxMiwgdGhpcy52dyAqIDAuNDQsIHRoaXMub2NlYW5Cb3R0b21ZIC0gdGhpcy50cm9wb0JvdHRvbVkgKyAyNCk7XG4gICAgfVxuXG4gICAgLy8gS2VlcCBhZXJvc29sTGV2ZWwgcmVmZXJlbmNlZCBzdWJ0bHkgaWYgamV0cyBhcmUgYWN0aXZlXG4gICAgaWYgKGFlcm9zb2xMZXZlbCA+IDYwKSB7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmJiZjI0LCAwLjI1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNCkgKiAwLjEpO1xuICAgICAgZy5zdHJva2VSZWN0KDIsIHRoaXMuc3BhY2VCb3R0b21ZICsgMiwgdGhpcy52dyAtIDQsIHN0cmF0b0ggLSA0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUpldHMoZHQ6IG51bWJlciwgYWVyb3NvbExldmVsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVKZXRzID0gYWVyb3NvbExldmVsID49IDY1ID8gMyA6IGFlcm9zb2xMZXZlbCA+PSAzMCA/IDIgOiBhZXJvc29sTGV2ZWwgPj0gNiA/IDEgOiAwO1xuICAgIGNvbnN0IHN0cmF0b01pZFkgPSAodGhpcy5zcGFjZUJvdHRvbVkgKyB0aGlzLnN0cmF0b0JvdHRvbVkpICogMC41O1xuICAgIGNvbnN0IHN0cmF0b0ggPSBNYXRoLm1heCgyNCwgdGhpcy5zdHJhdG9Cb3R0b21ZIC0gdGhpcy5zcGFjZUJvdHRvbVkpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmpldHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGpldCA9IHRoaXMuamV0c1tpXTtcbiAgICAgIGlmIChpIDwgYWN0aXZlSmV0cykge1xuICAgICAgICBpZiAoIWpldC52aXNpYmxlKSB7XG4gICAgICAgICAgamV0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgICAgamV0LnggPSAoaSAvIDMpICogdGhpcy52dztcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBzcGVlZCA9ICg2OCArIGkgKiAxNikgKiAoMC43NSArIChhZXJvc29sTGV2ZWwgLyAxMDApICogMC41KTtcbiAgICAgICAgamV0LnggKz0gc3BlZWQgKiBkdDtcbiAgICAgICAgaWYgKGpldC54ID4gdGhpcy52dyArIDkwKSB7XG4gICAgICAgICAgamV0LnggPSAtOTA7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgbGFuZU9mZnNldCA9IChpIC0gMSkgKiBzdHJhdG9IICogMC4yMjtcbiAgICAgICAgamV0LnkgPSBzdHJhdG9NaWRZICsgbGFuZU9mZnNldCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMiArIGkgKiAyKSAqIDM7XG5cbiAgICAgICAgLy8gRHJhdyByZWZsZWN0aXZlIGNvbnRyYWlsIHBsdW1lIGJlaGluZCBhY3RpdmUgamV0XG4gICAgICAgIGNvbnN0IHRyYWlsTGVuID0gNzAgKyBhZXJvc29sTGV2ZWwgKiAxLjQ7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDQsIDB4ZTBmMmZlLCAwLjQyKTtcbiAgICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oamV0LnggLSAyNCwgamV0LnkgKyAyKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8oamV0LnggLSAyNCAtIHRyYWlsTGVuLCBqZXQueSArIDQpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGpldC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGb3JlZ3JvdW5kRWZmZWN0cyhkdDogbnVtYmVyLCBlbWlzc2lvbnNDdXRzOiBudW1iZXIsIHNob2NrSW50ZW5zaXR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBSZS1kcmF3IGpldCBjb250cmFpbHMgY2xlYW5seSBhZnRlciBjbGVhcmluZyBmeEdmeFxuICAgIGNvbnN0IGFlcm9zb2xMZXZlbCA9IHRoaXMuaXNUaXRsZURlbW9cbiAgICAgID8gMjggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjUpICogMTZcbiAgICAgIDogKHRoaXMuc2ltU3RhdGU/LmFlcm9zb2xMZXZlbCA/PyAwKTtcbiAgICBmb3IgKGNvbnN0IGpldCBvZiB0aGlzLmpldHMpIHtcbiAgICAgIGlmIChqZXQudmlzaWJsZSkge1xuICAgICAgICBjb25zdCB0cmFpbExlbiA9IDY1ICsgYWVyb3NvbExldmVsICogMS4yNTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNSwgMHhiYWU2ZmQsIDAuMjgpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmZ4R2Z4Lm1vdmVUbyhqZXQueCAtIDIwLCBqZXQueSArIDIpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhqZXQueCAtIDIwIC0gdHJhaWxMZW4sIGpldC55ICsgMyk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC41NSk7XG4gICAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZngubW92ZVRvKGpldC54IC0gMTgsIGpldC55ICsgMik7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVRvKGpldC54IC0gMTggLSB0cmFpbExlbiAqIDAuNzIsIGpldC55ICsgMik7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNtb2tlc3RhY2sgQ08yIHBsdW1lcyB3aGVuIGVtaXNzaW9ucyBjdXRzIGFyZSBsb3cgKDwgNzAlKVxuICAgIGNvbnN0IHNtb2tlU3RyZW5ndGggPSBQaGFzZXIuTWF0aC5DbGFtcCgoNzIgLSBlbWlzc2lvbnNDdXRzKSAvIDcyLCAwLCAxKTtcbiAgICBpZiAoc21va2VTdHJlbmd0aCA+IDAuMDUpIHtcbiAgICAgIGNvbnN0IGJhc2VYID0gdGhpcy5lbmVyZ3lIdWIueDtcbiAgICAgIGNvbnN0IGJhc2VZID0gdGhpcy5lbmVyZ3lIdWIueSAtIHRoaXMuZW5lcmd5SHViLmRpc3BsYXlIZWlnaHQgKiAwLjQyO1xuICAgICAgZm9yIChjb25zdCB3IG9mIHRoaXMuc21va2VXaXNwcykge1xuICAgICAgICB3LnBoYXNlID0gKHcucGhhc2UgKyBkdCAqIDAuMjgpICUgMTtcbiAgICAgICAgY29uc3Qgd3ggPSBiYXNlWCArIHcueE9mZnNldCArIHcucGhhc2UgKiAyMiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIgKyB3LnBoYXNlICogNikgKiA0O1xuICAgICAgICBjb25zdCB3eSA9IGJhc2VZIC0gdy5waGFzZSAqIDU4O1xuICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gdy5waGFzZSkgKiAwLjM0ICogc21va2VTdHJlbmd0aDtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHg2NDc0OGIsIGFscGhhKTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHd4LCB3eSwgdy5zaXplICogKDAuOCArIHcucGhhc2UgKiAxLjQpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUZXJtaW5hdGlvbiBTaG9jayBkcmFtYXRpYyByZWQtYW1iZXIgaGVhdHdhdmUgdmlnbmV0dGUgcHVsc2UhXG4gICAgdGhpcy5zaG9ja092ZXJsYXlHZnguY2xlYXIoKTtcbiAgICBpZiAoc2hvY2tJbnRlbnNpdHkgPiAwLjA0KSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOSk7XG4gICAgICBjb25zdCBhID0gc2hvY2tJbnRlbnNpdHkgKiAwLjI4ICogcHVsc2U7XG4gICAgICB0aGlzLnNob2NrT3ZlcmxheUdmeC5maWxsU3R5bGUoMHhlZjQ0NDQsIGEpO1xuICAgICAgdGhpcy5zaG9ja092ZXJsYXlHZnguZmlsbFJlY3QoMCwgdGhpcy5zdHJhdG9Cb3R0b21ZLCB0aGlzLnZ3LCB0aGlzLnZoIC0gdGhpcy5zdHJhdG9Cb3R0b21ZKTtcbiAgICAgIHRoaXMuc2hvY2tPdmVybGF5R2Z4LmxpbmVTdHlsZSg0LCAweGY5NzMxNiwgc2hvY2tJbnRlbnNpdHkgKiAwLjc1ICogcHVsc2UpO1xuICAgICAgdGhpcy5zaG9ja092ZXJsYXlHZnguc3Ryb2tlUmVjdCg0LCB0aGlzLnRvcEluc2V0ICsgMiwgdGhpcy52dyAtIDgsIHRoaXMudmggLSB0aGlzLnRvcEluc2V0IC0gdGhpcy5ib3R0b21JbnNldCAtIDQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rhc2hlZExpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBnLmxpbmVTdHlsZSgxLCBjb2xvciwgYWxwaGEpO1xuICAgIGNvbnN0IGRhc2ggPSAxMDtcbiAgICBjb25zdCBnYXAgPSA4O1xuICAgIGZvciAobGV0IHggPSB4MTsgeCA8IHgyOyB4ICs9IGRhc2ggKyBnYXApIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh4LCB5MSk7XG4gICAgICBnLmxpbmVUbyhNYXRoLm1pbih4ICsgZGFzaCwgeDIpLCB5Mik7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBcnJvdyhcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGcubGluZVN0eWxlKDIuNCwgY29sb3IsIGFscGhhKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHgxLCB5MSk7XG4gICAgZy5saW5lVG8oeDIsIHkyKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMih5MiAtIHkxLCB4MiAtIHgxKTtcbiAgICBjb25zdCBoZWFkTGVuID0gNztcbiAgICBnLmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKFxuICAgICAgeDIsXG4gICAgICB5MixcbiAgICAgIHgyIC0gaGVhZExlbiAqIE1hdGguY29zKGFuZ2xlIC0gMC41MiksXG4gICAgICB5MiAtIGhlYWRMZW4gKiBNYXRoLnNpbihhbmdsZSAtIDAuNTIpLFxuICAgICAgeDIgLSBoZWFkTGVuICogTWF0aC5jb3MoYW5nbGUgKyAwLjUyKSxcbiAgICAgIHkyIC0gaGVhZExlbiAqIE1hdGguc2luKGFuZ2xlICsgMC41MiksXG4gICAgKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdElkLCBTaW1TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1RBUlRfWUVBUiA9IDIwMjU7XG5leHBvcnQgY29uc3QgRU5EX1lFQVIgPSAyMTAwO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFNpbVN0YXRlKCk6IFNpbVN0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICB5ZWFyOiBTVEFSVF9ZRUFSLFxuICAgIGVtaXNzaW9uc0N1dHM6IDE1LFxuICAgIGFlcm9zb2xMZXZlbDogMCxcbiAgICBjbzJQcG06IDQyNSxcbiAgICBiYXNlV2FybWluZzogMS4yNSxcbiAgICBhZXJvc29sQ29vbGluZzogMCxcbiAgICB0ZW1wQW5vbWFseTogMS4yNSxcbiAgICBvY2VhblBoOiA4LjA2LFxuICAgIG1vbnNvb25TdGFiaWxpdHk6IDk0LFxuICAgIGZ1bmRpbmc6IDg2LFxuICAgIGZ1bmRpbmdIYWx0ZWQ6IGZhbHNlLFxuICAgIHRlcm1pbmF0aW9uU2hvY2tJbnRlbnNpdHk6IDAsXG4gICAgcGVha1RlbXBTaG9ja1JhdGU6IDAsXG4gICAgdXNlZEFlcm9zb2xCcmlkZ2U6IGZhbHNlLFxuICAgIHRyaWdnZXJlZENvbmNlcHRzOiB7XG4gICAgICBzdHJhdG9zcGhlcmljX2Flcm9zb2xzOiBmYWxzZSxcbiAgICAgIG9jZWFuX2FjaWRpZmljYXRpb246IGZhbHNlLFxuICAgICAgbW9uc29vbl9zaGlmdHM6IGZhbHNlLFxuICAgICAgdGVybWluYXRpb25fc2hvY2s6IGZhbHNlLFxuICAgICAgc2FmZV9icmlkZ2U6IGZhbHNlLFxuICAgIH0sXG4gICAgb3V0Y29tZTogJ25vbmUnLFxuICAgIHNjb3JlOiAwLFxuICAgIGhpc3Rvcnk6IFtcbiAgICAgIHtcbiAgICAgICAgeWVhcjogU1RBUlRfWUVBUixcbiAgICAgICAgdGVtcEFub21hbHk6IDEuMjUsXG4gICAgICAgIG9jZWFuUGg6IDguMDYsXG4gICAgICAgIG1vbnNvb25TdGFiaWxpdHk6IDk0LFxuICAgICAgICBhZXJvc29sTGV2ZWw6IDAsXG4gICAgICAgIGVtaXNzaW9uc0N1dHM6IDE1LFxuICAgICAgfSxcbiAgICBdLFxuICB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFN0ZXBFdmVudHMge1xuICBuZXdDb25jZXB0OiBDb25jZXB0SWQgfCBudWxsO1xuICBmdW5kaW5nSnVzdEhhbHRlZDogYm9vbGVhbjtcbiAgc2hvY2tUcmlnZ2VyZWROb3c6IGJvb2xlYW47XG4gIG91dGNvbWVSZWFjaGVkOiBib29sZWFuO1xufVxuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG4vKipcbiAqIEFkdmFuY2VzIHRoZSBjbGltYXRlLWdvdmVybmFuY2Ugc2ltdWxhdGlvbiBieSBgZHRZZWFyc2AgKHR5cGljYWxseSBzbWFsbCBmaXhlZCBzbGljZXMgbGlrZSAwLjA1IHlyKS5cbiAqIFNjaWVudGlmaWNhbGx5IGluc3BpcmVkLCB0cmFuc3BhcmVudCwgYW5kIHR1bmVkIHNvIEstMTIgc3R1ZGVudHMgY2FuIGNsZWFybHkgZmVlbDpcbiAqICAtIEVtaXNzaW9ucyBDdXRzID0gc2xvd2VyIGluZXJ0aWEsIHBlcm1hbmVudGx5IGJlbmRzIENPMiAmIE9jZWFuIHBIXG4gKiAgLSBBZXJvc29sIFNoaWVsZCA9IHJhcGlkIGNvb2xpbmcsIHplcm8gQ08yIHJlZHVjdGlvbiwgbW9uc29vbiBzaWRlIGVmZmVjdHMsIGZ1bmRpbmcgZHJhaW5cbiAqICAtIEFicnVwdCBBZXJvc29sIGhhbHQgd2hpbGUgQ08yIGlzIGhpZ2ggPSBkcmFtYXRpYyBUZXJtaW5hdGlvbiBTaG9jayFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBTaW11bGF0aW9uKHNpbTogU2ltU3RhdGUsIGR0WWVhcnM6IG51bWJlcik6IFN0ZXBFdmVudHMge1xuICBjb25zdCBldmVudHM6IFN0ZXBFdmVudHMgPSB7XG4gICAgbmV3Q29uY2VwdDogbnVsbCxcbiAgICBmdW5kaW5nSnVzdEhhbHRlZDogZmFsc2UsXG4gICAgc2hvY2tUcmlnZ2VyZWROb3c6IGZhbHNlLFxuICAgIG91dGNvbWVSZWFjaGVkOiBmYWxzZSxcbiAgfTtcblxuICBpZiAoc2ltLm91dGNvbWUgIT09ICdub25lJyB8fCBkdFllYXJzIDw9IDApIHtcbiAgICByZXR1cm4gZXZlbnRzO1xuICB9XG5cbiAgY29uc3QgcHJldlllYXJJbnQgPSBNYXRoLmZsb29yKHNpbS55ZWFyKTtcbiAgY29uc3QgcHJldlRlbXAgPSBzaW0udGVtcEFub21hbHk7XG5cbiAgc2ltLnllYXIgPSBNYXRoLm1pbihFTkRfWUVBUiwgc2ltLnllYXIgKyBkdFllYXJzKTtcblxuICAvLyBUcmFjayBpZiBzdHVkZW50IHVzZWQgYWVyb3NvbCBicmlkZ2UgbWVhbmluZ2Z1bGx5XG4gIGlmIChzaW0uYWVyb3NvbExldmVsID49IDEyKSB7XG4gICAgc2ltLnVzZWRBZXJvc29sQnJpZGdlID0gdHJ1ZTtcbiAgfVxuXG4gIC8vIDEuIEF0bW9zcGhlcmljIENPMiBkeW5hbWljcyAocHBtL3llYXIpXG4gIC8vIEF0IDAlIGN1dHM6ICszLjMgcHBtL3lyOyBhdCA1MCUgY3V0czogKzEuMzUgcHBtL3lyOyBhdCA4NSUgY3V0czogfjAgcHBtL3lyOyBhdCAxMDAlIGN1dHM6IC0wLjY1IHBwbS95ciBkcmF3ZG93blxuICBjb25zdCBjdXRzTm9ybSA9IHNpbS5lbWlzc2lvbnNDdXRzIC8gMTAwO1xuICBjb25zdCBjbzJSYXRlID0gMy4zICogKDEgLSBjdXRzTm9ybSAqIDEuMTgpIC0gTWF0aC5tYXgoMCwgY3V0c05vcm0gLSAwLjg1KSAqIDEuNDtcbiAgc2ltLmNvMlBwbSA9IGNsYW1wKHNpbS5jbzJQcG0gKyBjbzJSYXRlICogZHRZZWFycywgMzU1LCA3NjApO1xuXG4gIC8vIDIuIFVuZGVybHlpbmcgdW5tYXNrZWQgQ08yLWRyaXZlbiB3YXJtaW5nIChcdTAwQjBDIGFib3ZlIHByZS1pbmR1c3RyaWFsKVxuICAvLyBFcXVpbGlicml1bSB0YXJnZXQgc2NhbGVzIGxvZ2FyaXRobWljYWxseSB3aXRoIENPMiAoc2ltcGxpZmllZCBjbGltYXRlIHNlbnNpdGl2aXR5KVxuICBjb25zdCB0YXJnZXRCYXNlV2FybWluZyA9IDEuMjUgKyA0LjM1ICogTWF0aC5sb2cyKHNpbS5jbzJQcG0gLyA0MjUpICsgMC4xNDtcbiAgLy8gVGhlcm1hbCBpbmVydGlhOiB3YXJtcy9jb29scyBncmFkdWFsbHkgdG93YXJkIGVxdWlsaWJyaXVtXG4gIGNvbnN0IHdhcm1pbmdSZXNwb25zZVJhdGUgPSB0YXJnZXRCYXNlV2FybWluZyA+IHNpbS5iYXNlV2FybWluZyA/IDAuMTQgOiAwLjA4O1xuICBzaW0uYmFzZVdhcm1pbmcgKz0gKHRhcmdldEJhc2VXYXJtaW5nIC0gc2ltLmJhc2VXYXJtaW5nKSAqIHdhcm1pbmdSZXNwb25zZVJhdGUgKiBkdFllYXJzO1xuICBzaW0uYmFzZVdhcm1pbmcgPSBjbGFtcChzaW0uYmFzZVdhcm1pbmcsIDAuOSwgNC44KTtcblxuICAvLyAzLiBQcm9ncmFtIEZ1bmRpbmcgJiBQdWJsaWMgU3VwcG9ydFxuICAvLyBIaWdoIGFlcm9zb2wgc3ByYXlpbmcgY29zdHMgc3VzdGFpbmVkIGZ1bmRpbmcgJiBlcm9kZXMgcHVibGljIHRydXN0IHdoZW4gbW9uc29vbnMgc2hpZnQuXG4gIC8vIExvdy9tb2RlcmF0ZSBhZXJvc29scyArIHN0cm9uZyBjbGVhbiBlbmVyZ3kgaW52ZXN0bWVudCBidWlsZHMgcHVibGljIHN1cHBvcnQuXG4gIGNvbnN0IGFlcm9Ob3JtID0gc2ltLmFlcm9zb2xMZXZlbCAvIDEwMDtcbiAgaWYgKHNpbS5mdW5kaW5nSGFsdGVkKSB7XG4gICAgLy8gT25jZSBmdW5kaW5nIGNvbGxhcHNlcywgc3ByYXlpbmcgc3RheXMgbG9ja2VkIG9mZiBmb3IgYSBicmllZiBjcmlzaXMgcGVyaW9kIHVubGVzcyBwbGF5ZXIgcmVkdWNlcyBsb2FkXG4gICAgc2ltLmFlcm9zb2xMZXZlbCA9IDA7XG4gICAgc2ltLmZ1bmRpbmcgPSBjbGFtcChzaW0uZnVuZGluZyArIDIuMiAqIGR0WWVhcnMsIDAsIDEwMCk7XG4gICAgaWYgKHNpbS5mdW5kaW5nID49IDI1KSB7XG4gICAgICBzaW0uZnVuZGluZ0hhbHRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBjb25zdCBzcHJheUNvc3QgPSBhZXJvTm9ybSA+IDAuMDUgPyBNYXRoLnBvdyhhZXJvTm9ybSwgMS41NSkgKiA4LjIgOiAwO1xuICAgIGNvbnN0IG1vbnNvb25QZW5hbHR5ID0gc2ltLm1vbnNvb25TdGFiaWxpdHkgPCA3MiA/ICg3MiAtIHNpbS5tb25zb29uU3RhYmlsaXR5KSAqIDAuMTYgOiAwO1xuICAgIGNvbnN0IGNsZWFuRW5lcmd5VHJ1c3QgPSBjdXRzTm9ybSAqIDMuMSArIChhZXJvTm9ybSA8IDAuMjUgPyAxLjQgOiAwKTtcbiAgICBjb25zdCBmdW5kaW5nRGVsdGEgPSBjbGVhbkVuZXJneVRydXN0IC0gc3ByYXlDb3N0IC0gbW9uc29vblBlbmFsdHk7XG4gICAgc2ltLmZ1bmRpbmcgPSBjbGFtcChzaW0uZnVuZGluZyArIGZ1bmRpbmdEZWx0YSAqIGR0WWVhcnMsIDAsIDEwMCk7XG5cbiAgICBpZiAoc2ltLmZ1bmRpbmcgPD0gMC4xICYmIHNpbS5hZXJvc29sTGV2ZWwgPj0gMTIpIHtcbiAgICAgIHNpbS5mdW5kaW5nID0gMDtcbiAgICAgIHNpbS5mdW5kaW5nSGFsdGVkID0gdHJ1ZTtcbiAgICAgIHNpbS5hZXJvc29sTGV2ZWwgPSAwO1xuICAgICAgZXZlbnRzLmZ1bmRpbmdKdXN0SGFsdGVkID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICAvLyA0LiBTdHJhdG9zcGhlcmljIEFlcm9zb2wgQ29vbGluZyAoXHUwMEIwQylcbiAgLy8gQnVpbGRzIHVwIHF1aWNrbHkgKH4xLjYgeXIpLCBmYWxscyBvdXQgZXZlbiBmYXN0ZXIgKH4wLjc1IHlyKSB3aGVuIHNwcmF5aW5nIHN0b3BzIVxuICBjb25zdCB0YXJnZXRDb29saW5nID0gKHNpbS5hZXJvc29sTGV2ZWwgLyAxMDApICogMS45NTtcbiAgY29uc3QgY29vbGluZ1JhdGUgPSB0YXJnZXRDb29saW5nID49IHNpbS5hZXJvc29sQ29vbGluZyA/IDAuNzIgOiAxLjQ1O1xuICBzaW0uYWVyb3NvbENvb2xpbmcgKz0gKHRhcmdldENvb2xpbmcgLSBzaW0uYWVyb3NvbENvb2xpbmcpICogY29vbGluZ1JhdGUgKiBkdFllYXJzO1xuICBzaW0uYWVyb3NvbENvb2xpbmcgPSBjbGFtcChzaW0uYWVyb3NvbENvb2xpbmcsIDAsIDIuMCk7XG5cbiAgLy8gNS4gTmV0IEdsb2JhbCBUZW1wZXJhdHVyZSBBbm9tYWx5IChcdTAwQjBDKVxuICBzaW0udGVtcEFub21hbHkgPSBjbGFtcChzaW0uYmFzZVdhcm1pbmcgLSBzaW0uYWVyb3NvbENvb2xpbmcsIDAuNCwgNC44KTtcblxuICAvLyBEZXRlY3QgVGVybWluYXRpb24gU2hvY2shIChSYXBpZCB0ZW1wZXJhdHVyZSBqdW1wIGNhdXNlZCBieSBkcm9wcGluZyBhZXJvc29sIGNvb2xpbmcgd2hpbGUgQ08yIHdhcm1pbmcgaXMgaGlnaClcbiAgY29uc3QgdGVtcENoYW5nZVJhdGUgPSAoc2ltLnRlbXBBbm9tYWx5IC0gcHJldlRlbXApIC8gTWF0aC5tYXgoZHRZZWFycywgMC4wMDEpO1xuICBjb25zdCBjb29saW5nRHJvcCA9IHRhcmdldENvb2xpbmcgPCBzaW0uYWVyb3NvbENvb2xpbmcgLSAwLjE4O1xuICBjb25zdCBoaWdoSGlkZGVuSGVhdCA9IHNpbS5iYXNlV2FybWluZyA+PSAxLjg1O1xuXG4gIGlmICgodGVtcENoYW5nZVJhdGUgPiAwLjI2ICYmIGNvb2xpbmdEcm9wICYmIGhpZ2hIaWRkZW5IZWF0KSB8fCAoZXZlbnRzLmZ1bmRpbmdKdXN0SGFsdGVkICYmIGhpZ2hIaWRkZW5IZWF0KSkge1xuICAgIHNpbS50ZXJtaW5hdGlvblNob2NrSW50ZW5zaXR5ID0gY2xhbXAoc2ltLnRlcm1pbmF0aW9uU2hvY2tJbnRlbnNpdHkgKyBkdFllYXJzICogMS44LCAwLjM1LCAxLjApO1xuICAgIHNpbS5wZWFrVGVtcFNob2NrUmF0ZSA9IE1hdGgubWF4KHNpbS5wZWFrVGVtcFNob2NrUmF0ZSwgdGVtcENoYW5nZVJhdGUpO1xuICAgIGV2ZW50cy5zaG9ja1RyaWdnZXJlZE5vdyA9IHRydWU7XG4gIH0gZWxzZSB7XG4gICAgc2ltLnRlcm1pbmF0aW9uU2hvY2tJbnRlbnNpdHkgPSBNYXRoLm1heCgwLCBzaW0udGVybWluYXRpb25TaG9ja0ludGVuc2l0eSAtIGR0WWVhcnMgKiAwLjIyKTtcbiAgfVxuXG4gIC8vIDYuIE9jZWFuIEFjaWRpdHkgLyBwSCAoRGVwZW5kcyBPTkxZIG9uIENPMiwgTk9UIG9uIGFlcm9zb2wgY29vbGluZyEpXG4gIC8vIEF0IDQyNSBwcG0gLT4gfjguMDY7IGF0IDUyMCBwcG0gLT4gfjcuOTU7IGF0IDYyMCBwcG0gLT4gfjcuODU7IGF0IDY4MCBwcG0gLT4gfjcuNzlcbiAgY29uc3QgdGFyZ2V0UGggPSBjbGFtcCg4LjA2IC0gKChzaW0uY28yUHBtIC0gNDI1KSAvIDEwMCkgKiAwLjExMiwgNy43MiwgOC4xMik7XG4gIHNpbS5vY2VhblBoICs9ICh0YXJnZXRQaCAtIHNpbS5vY2VhblBoKSAqIDAuMzIgKiBkdFllYXJzO1xuXG4gIC8vIDcuIE1vbnNvb24gUmFpbmZhbGwgU3RhYmlsaXR5ICgwLi4xMDAlKVxuICAvLyBEZWdyYWRlcyBzaWduaWZpY2FudGx5IHdoZW4gYWVyb3NvbHMgZXhjZWVkIDMwJSwgb3IgdW5kZXIgZXh0cmVtZSBnbG9iYWwgaGVhdCAoPiAyLjRcdTAwQjBDKVxuICBjb25zdCBleGNlc3NBZXJvID0gTWF0aC5tYXgoMCwgc2ltLmFlcm9zb2xMZXZlbCAtIDI4KTtcbiAgY29uc3QgYWVyb0Rpc3J1cHRpb24gPSBNYXRoLnBvdyhleGNlc3NBZXJvIC8gNzIsIDEuMzUpICogNjg7XG4gIGNvbnN0IGhlYXREaXNydXB0aW9uID0gTWF0aC5tYXgoMCwgc2ltLnRlbXBBbm9tYWx5IC0gMi4yKSAqIDE4O1xuICBjb25zdCB0YXJnZXRNb25zb29uID0gY2xhbXAoOTYgLSBhZXJvRGlzcnVwdGlvbiAtIGhlYXREaXNydXB0aW9uLCAxNSwgOTgpO1xuICBzaW0ubW9uc29vblN0YWJpbGl0eSArPSAodGFyZ2V0TW9uc29vbiAtIHNpbS5tb25zb29uU3RhYmlsaXR5KSAqIDAuNDIgKiBkdFllYXJzO1xuXG4gIC8vIFJlY29yZCB5ZWFybHkgaGlzdG9yeSBzbmFwc2hvdFxuICBjb25zdCBjdXJyWWVhckludCA9IE1hdGguZmxvb3Ioc2ltLnllYXIpO1xuICBpZiAoY3VyclllYXJJbnQgPiBwcmV2WWVhckludCkge1xuICAgIHNpbS5oaXN0b3J5LnB1c2goe1xuICAgICAgeWVhcjogY3VyclllYXJJbnQsXG4gICAgICB0ZW1wQW5vbWFseTogTnVtYmVyKHNpbS50ZW1wQW5vbWFseS50b0ZpeGVkKDIpKSxcbiAgICAgIG9jZWFuUGg6IE51bWJlcihzaW0ub2NlYW5QaC50b0ZpeGVkKDMpKSxcbiAgICAgIG1vbnNvb25TdGFiaWxpdHk6IE1hdGgucm91bmQoc2ltLm1vbnNvb25TdGFiaWxpdHkpLFxuICAgICAgYWVyb3NvbExldmVsOiBNYXRoLnJvdW5kKHNpbS5hZXJvc29sTGV2ZWwpLFxuICAgICAgZW1pc3Npb25zQ3V0czogTWF0aC5yb3VuZChzaW0uZW1pc3Npb25zQ3V0cyksXG4gICAgfSk7XG4gIH1cblxuICAvLyA4LiBDaGVjayBlZHVjYXRpb25hbCBjb25jZXB0IHRyaWdnZXJzIChhdCBtb3N0IG9uZSBwZXIgc3RlcCwgcHJpb3JpdHkgb3JkZXIpXG4gIGlmICghc2ltLnRyaWdnZXJlZENvbmNlcHRzLnRlcm1pbmF0aW9uX3Nob2NrICYmIHNpbS50ZXJtaW5hdGlvblNob2NrSW50ZW5zaXR5ID49IDAuMzUpIHtcbiAgICBzaW0udHJpZ2dlcmVkQ29uY2VwdHMudGVybWluYXRpb25fc2hvY2sgPSB0cnVlO1xuICAgIGV2ZW50cy5uZXdDb25jZXB0ID0gJ3Rlcm1pbmF0aW9uX3Nob2NrJztcbiAgfSBlbHNlIGlmICghc2ltLnRyaWdnZXJlZENvbmNlcHRzLnN0cmF0b3NwaGVyaWNfYWVyb3NvbHMgJiYgc2ltLmFlcm9zb2xMZXZlbCA+PSAxNSkge1xuICAgIHNpbS50cmlnZ2VyZWRDb25jZXB0cy5zdHJhdG9zcGhlcmljX2Flcm9zb2xzID0gdHJ1ZTtcbiAgICBldmVudHMubmV3Q29uY2VwdCA9ICdzdHJhdG9zcGhlcmljX2Flcm9zb2xzJztcbiAgfSBlbHNlIGlmIChcbiAgICAhc2ltLnRyaWdnZXJlZENvbmNlcHRzLm9jZWFuX2FjaWRpZmljYXRpb24gJiZcbiAgICAoKHNpbS5vY2VhblBoIDw9IDcuOTkgJiYgc2ltLmFlcm9zb2xMZXZlbCA+PSAxNSkgfHwgc2ltLm9jZWFuUGggPD0gNy45NSlcbiAgKSB7XG4gICAgc2ltLnRyaWdnZXJlZENvbmNlcHRzLm9jZWFuX2FjaWRpZmljYXRpb24gPSB0cnVlO1xuICAgIGV2ZW50cy5uZXdDb25jZXB0ID0gJ29jZWFuX2FjaWRpZmljYXRpb24nO1xuICB9IGVsc2UgaWYgKCFzaW0udHJpZ2dlcmVkQ29uY2VwdHMubW9uc29vbl9zaGlmdHMgJiYgc2ltLm1vbnNvb25TdGFiaWxpdHkgPD0gNzQpIHtcbiAgICBzaW0udHJpZ2dlcmVkQ29uY2VwdHMubW9uc29vbl9zaGlmdHMgPSB0cnVlO1xuICAgIGV2ZW50cy5uZXdDb25jZXB0ID0gJ21vbnNvb25fc2hpZnRzJztcbiAgfSBlbHNlIGlmIChcbiAgICAhc2ltLnRyaWdnZXJlZENvbmNlcHRzLnNhZmVfYnJpZGdlICYmXG4gICAgc2ltLmVtaXNzaW9uc0N1dHMgPj0gNzUgJiZcbiAgICBzaW0uYWVyb3NvbExldmVsID49IDE1ICYmXG4gICAgc2ltLnllYXIgPj0gMjA0MFxuICApIHtcbiAgICBzaW0udHJpZ2dlcmVkQ29uY2VwdHMuc2FmZV9icmlkZ2UgPSB0cnVlO1xuICAgIGV2ZW50cy5uZXdDb25jZXB0ID0gJ3NhZmVfYnJpZGdlJztcbiAgfVxuXG4gIC8vIDkuIEV2YWx1YXRlIENyaXNpcyAvIFZpY3RvcnkgT3V0Y29tZXNcbiAgaWYgKHNpbS50ZW1wQW5vbWFseSA+PSAzLjE1KSB7XG4gICAgc2ltLm91dGNvbWUgPSBzaW0udGVybWluYXRpb25TaG9ja0ludGVuc2l0eSA+IDAuMTUgfHwgc2ltLnBlYWtUZW1wU2hvY2tSYXRlID4gMC4yOFxuICAgICAgPyAndGVybWluYXRpb25fc2hvY2tfY3Jpc2lzJ1xuICAgICAgOiAnaGVhdF9jcmlzaXMnO1xuICAgIGV2ZW50cy5vdXRjb21lUmVhY2hlZCA9IHRydWU7XG4gIH0gZWxzZSBpZiAoc2ltLm9jZWFuUGggPD0gNy44MCkge1xuICAgIHNpbS5vdXRjb21lID0gJ29jZWFuX2NyaXNpcyc7XG4gICAgZXZlbnRzLm91dGNvbWVSZWFjaGVkID0gdHJ1ZTtcbiAgfSBlbHNlIGlmIChzaW0ubW9uc29vblN0YWJpbGl0eSA8PSAzMCkge1xuICAgIHNpbS5vdXRjb21lID0gJ21vbnNvb25fY3Jpc2lzJztcbiAgICBldmVudHMub3V0Y29tZVJlYWNoZWQgPSB0cnVlO1xuICB9IGVsc2UgaWYgKHNpbS55ZWFyID49IEVORF9ZRUFSKSB7XG4gICAgaWYgKFxuICAgICAgc2ltLnRlbXBBbm9tYWx5IDw9IDIuMDUgJiZcbiAgICAgIHNpbS5vY2VhblBoID49IDcuOTAgJiZcbiAgICAgIHNpbS5tb25zb29uU3RhYmlsaXR5ID49IDYyICYmXG4gICAgICBzaW0uYWVyb3NvbExldmVsIDw9IDE1XG4gICAgKSB7XG4gICAgICBzaW0ub3V0Y29tZSA9ICdzYWZlX2xhbmRpbmcnO1xuICAgIH0gZWxzZSB7XG4gICAgICBzaW0ub3V0Y29tZSA9ICdhZXJvc29sX3RyYXAnO1xuICAgIH1cbiAgICBldmVudHMub3V0Y29tZVJlYWNoZWQgPSB0cnVlO1xuICB9XG5cbiAgc2ltLnNjb3JlID0gY29tcHV0ZUxhYlNjb3JlKHNpbSk7XG4gIHJldHVybiBldmVudHM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTGFiU2NvcmUoc2ltOiBTaW1TdGF0ZSk6IG51bWJlciB7XG4gIC8vIFRlbXBlcmF0dXJlIGhlYWx0aCAoMC4uMzUpXG4gIGNvbnN0IHRlbXBTY29yZSA9IGNsYW1wKCgyLjYgLSBzaW0udGVtcEFub21hbHkpIC8gMS4zNSwgMCwgMSkgKiAzNTtcbiAgLy8gT2NlYW4gcEggaGVhbHRoICgwLi4yNSlcbiAgY29uc3QgcGhTY29yZSA9IGNsYW1wKChzaW0ub2NlYW5QaCAtIDcuODIpIC8gMC4yNCwgMCwgMSkgKiAyNTtcbiAgLy8gTW9uc29vbiBzdGFiaWxpdHkgKDAuLjIwKVxuICBjb25zdCBtb25zb29uU2NvcmUgPSBjbGFtcCgoc2ltLm1vbnNvb25TdGFiaWxpdHkgLSAzNSkgLyA2MCwgMCwgMSkgKiAyMDtcbiAgLy8gSW5kZXBlbmRlbmNlIGZyb20gYWVyb3NvbHMgKyBjbGVhbiBlbmVyZ3kgKDAuLjIwKVxuICBjb25zdCBjbGVhblNjb3JlID1cbiAgICBjbGFtcChzaW0uZW1pc3Npb25zQ3V0cyAvIDkwLCAwLCAxKSAqIDEyICtcbiAgICBjbGFtcCgxIC0gc2ltLmFlcm9zb2xMZXZlbCAvIDYwLCAwLCAxKSAqIDg7XG5cbiAgbGV0IHRvdGFsID0gdGVtcFNjb3JlICsgcGhTY29yZSArIG1vbnNvb25TY29yZSArIGNsZWFuU2NvcmU7XG4gIGlmIChzaW0ub3V0Y29tZSA9PT0gJ3NhZmVfbGFuZGluZycpIHtcbiAgICB0b3RhbCA9IE1hdGgubWF4KHRvdGFsLCA4Mik7XG4gIH0gZWxzZSBpZiAoXG4gICAgc2ltLm91dGNvbWUgPT09ICd0ZXJtaW5hdGlvbl9zaG9ja19jcmlzaXMnIHx8XG4gICAgc2ltLm91dGNvbWUgPT09ICdvY2Vhbl9jcmlzaXMnIHx8XG4gICAgc2ltLm91dGNvbWUgPT09ICdtb25zb29uX2NyaXNpcycgfHxcbiAgICBzaW0ub3V0Y29tZSA9PT0gJ2hlYXRfY3Jpc2lzJ1xuICApIHtcbiAgICB0b3RhbCA9IE1hdGgubWluKHRvdGFsLCA0OCk7XG4gIH1cbiAgcmV0dXJuIE1hdGgucm91bmQoY2xhbXAodG90YWwsIDAsIDEwMCkpO1xufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdENhcmQsIENvbmNlcHRJZCwgT3V0Y29tZVN1bW1hcnksIFNpbVN0YXRlLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHN0ZXA6IDEsXG4gICAgdG90YWw6IDQsXG4gICAgdGl0bGU6ICdFeHBsb3JlIHRoZSBTa3kgTGF5ZXJzJyxcbiAgICBib2R5OiAnTG9vayBhdCB0aGUgY3V0YXdheSBsYWIgdmlldzogc3VubGlnaHQgc3RyZWFtcyBkb3duIGZyb20gU3BhY2UsIHBhc3NlcyB0aHJvdWdoIHRoZSBTdHJhdG9zcGhlcmUgYW5kIFRyb3Bvc3BoZXJlLCBhbmQgd2FybXMgRWFydGhcdTIwMTlzIGxhbmQgYW5kIE9jZWFuLicsXG4gICAgaGlnaGxpZ2h0OiAnbGF5ZXJzJyxcbiAgICBjdGE6ICdOZXh0OiBCYWxhbmNlIFNjYWxlJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDIsXG4gICAgdG90YWw6IDQsXG4gICAgdGl0bGU6ICdUd28gVG9vbHMgb24gdGhlIEJhbGFuY2UgU2NhbGUnLFxuICAgIGJvZHk6ICdMZWZ0IHNpZGU6IEVtaXNzaW9ucyBDdXRzIChjbGVhbiBlbmVyZ3kpIHNsb3dseSBsb3dlcnMgQ09cdTIwODIgZm9yIGdvb2QuIFJpZ2h0IHNpZGU6IEFlcm9zb2wgU2hpZWxkIHJlZmxlY3RzIHN1bmxpZ2h0IGZhc3QgbGlrZSBhIHZvbGNhbm9cdTIwMTRidXQgaXQgaXMgb25seSBhIHRlbXBvcmFyeSBzaGFkZS4nLFxuICAgIGhpZ2hsaWdodDogJ2JhbGFuY2UnLFxuICAgIGN0YTogJ05leHQ6IExpdmUgR2F1Z2VzJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDMsXG4gICAgdG90YWw6IDQsXG4gICAgdGl0bGU6ICdXYXRjaCBBbGwgRm91ciBHYXVnZXMnLFxuICAgIGJvZHk6ICdHbG9iYWwgVGVtcCBpcyBvbmx5IG9uZSBjbHVlISBLZWVwIGFuIGV5ZSBvbiBPY2VhbiBwSCAoY29yYWwgaGVhbHRoKSwgTW9uc29vbiBSYWluIHN0YWJpbGl0eSwgYW5kIFByb2dyYW0gRnVuZGluZy4gQWVyb3NvbHMgY29vbCB0aGUgYWlyLCBidXQgY2Fubm90IHN0b3AgQ09cdTIwODIgZnJvbSBzb3VyaW5nIHRoZSBvY2Vhbi4nLFxuICAgIGhpZ2hsaWdodDogJ2dhdWdlcycsXG4gICAgY3RhOiAnTmV4dDogWW91ciBNaXNzaW9uJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDQsXG4gICAgdG90YWw6IDQsXG4gICAgdGl0bGU6ICdNaXNzaW9uOiBTYWZlIExhbmRpbmcgYnkgMjEwMCcsXG4gICAgYm9keTogJ1VzZSB0aGUgQWVyb3NvbCBTaGllbGQgb25seSBhcyBhIGdlbnRsZSwgdGVtcG9yYXJ5IGJyaWRnZSB3aGlsZSB5b3UgcmFtcCB1cCBFbWlzc2lvbnMgQ3V0cy4gT25jZSBDT1x1MjA4MiBzdGFiaWxpemVzLCBzbG93bHkgbG93ZXIgYWVyb3NvbHMgdG8gemVyb1x1MjAxNHN0b3BwaW5nIHRvbyBmYXN0IHRyaWdnZXJzIFRlcm1pbmF0aW9uIFNob2NrIScsXG4gICAgaGlnaGxpZ2h0OiAnbWlzc2lvbicsXG4gICAgY3RhOiAnU3RhcnQgU2ltdWxhdGlvbicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9DQVJEUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdENhcmQ+ID0ge1xuICBzdHJhdG9zcGhlcmljX2Flcm9zb2xzOiB7XG4gICAgaWQ6ICdzdHJhdG9zcGhlcmljX2Flcm9zb2xzJyxcbiAgICBiYWRnZTogJ05FVyBDT05DRVBUIFx1MDBCNyBTT0xBUiBSRUZMRUNUSU9OJyxcbiAgICB0aXRsZTogJ1N0cmF0b3NwaGVyaWMgQWVyb3NvbCBTaGllbGQnLFxuICAgIGFjY2VudDogJ2N5YW4nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSGlnaC1hbHRpdHVkZSByZXNlYXJjaCBqZXRzIHJlbGVhc2UgdGlueSByZWZsZWN0aXZlIHN1bGZhdGUgZHJvcGxldHMgaW50byB0aGUgc3RyYXRvc3BoZXJlICh+MjAga20gdXApLiBKdXN0IGxpa2UgYSBiaWcgdm9sY2FuaWMgZXJ1cHRpb24gc3VjaCBhcyBNb3VudCBQaW5hdHVibywgdGhpcyBicmlnaHQgbWlzdCBib3VuY2VzIHBhcnQgb2YgdGhlIFN1blx1MjAxOXMgZW5lcmd5IGJhY2sgaW50byBzcGFjZS4nLFxuICAgIGtleUZhY3Q6XG4gICAgICAnQWVyb3NvbHMgY29vbCBFYXJ0aCB3aXRoaW4gYSBmZXcgeWVhcnNcdTIwMTRtdWNoIGZhc3RlciB0aGFuIHdhaXRpbmcgZm9yIENPXHUyMDgyIHRvIGRyb3BcdTIwMTRidXQgdGhleSBmYWRlIGF3YXkgdW5sZXNzIHBsYW5lcyBrZWVwIHNwcmF5aW5nLicsXG4gICAgdGlwOiAnVHJlYXQgYWVyb3NvbHMgYXMgYSB0ZW1wb3JhcnkgZW1lcmdlbmN5IHVtYnJlbGxhIHdoaWxlIHlvdSBidWlsZCBjbGVhbiBlbmVyZ3kuJyxcbiAgfSxcbiAgb2NlYW5fYWNpZGlmaWNhdGlvbjoge1xuICAgIGlkOiAnb2NlYW5fYWNpZGlmaWNhdGlvbicsXG4gICAgYmFkZ2U6ICdXQVJOSU5HIFx1MDBCNyBISURERU4gQ09cdTIwODIgRUZGRUNUJyxcbiAgICB0aXRsZTogJ09jZWFuIEFjaWRpZmljYXRpb24nLFxuICAgIGFjY2VudDogJ2FtYmVyJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0V2ZW4gd2hlbiB0aGUgQWVyb3NvbCBTaGllbGQga2VlcHMgYWlyIHRlbXBlcmF0dXJlcyBjb29sLCBjYXJib24gZGlveGlkZSAoQ09cdTIwODIpIGlzIHN0aWxsIGJ1aWxkaW5nIHVwIGluIHRoZSBza3kgYW5kIGRpc3NvbHZpbmcgaW50byBzZWF3YXRlci4gRXh0cmEgQ09cdTIwODIgbG93ZXJzIG9jZWFuIHBILCBtYWtpbmcgd2F0ZXIgbW9yZSBhY2lkaWMuJyxcbiAgICBrZXlGYWN0OlxuICAgICAgJ01vcmUgYWNpZGljIHNlYXdhdGVyIG1ha2VzIGl0IGhhcmRlciBmb3IgY29yYWxzLCBveXN0ZXJzLCBhbmQgc2VhIGNyZWF0dXJlcyB0byBidWlsZCBzaGVsbHNcdTIwMTRjYXVzaW5nIGNvcmFsIHJlZWZzIHRvIGZhZGUgYW5kIGJsZWFjaC4nLFxuICAgIHRpcDogJ1JhaXNlIEVtaXNzaW9ucyBDdXRzISBPbmx5IGN1dHRpbmcgQ09cdTIwODIgcHJvdGVjdHMgb2NlYW4gcEguJyxcbiAgfSxcbiAgbW9uc29vbl9zaGlmdHM6IHtcbiAgICBpZDogJ21vbnNvb25fc2hpZnRzJyxcbiAgICBiYWRnZTogJ1NJREUgRUZGRUNUIFx1MDBCNyBSQUlORkFMTCBQQVRURVJOUycsXG4gICAgdGl0bGU6ICdNb25zb29uIFJhaW5mYWxsIFNoaWZ0cycsXG4gICAgYWNjZW50OiAnYW1iZXInLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSGVhdnkgYWVyb3NvbCBzcHJheWluZyBjb29scyBzb21lIHBhcnRzIG9mIEVhcnRoIGRpZmZlcmVudGx5IHRoYW4gb3RoZXJzLiBUaGF0IHNoaWZ0cyB0cm9waWNhbCB3aW5kcyBhbmQgcHVzaGVzIHNlYXNvbmFsIG1vbnNvb24gcmFpbiBiZWx0cyBvZmYgY291cnNlLicsXG4gICAga2V5RmFjdDpcbiAgICAgICdXaGVuIG1vbnNvb24gcmFpbnMgd2Vha2VuIG9yIGFycml2ZSBhdCB0aGUgd3JvbmcgdGltZSwgYmlsbGlvbnMgb2YgcGVvcGxlIGZhY2UgZHJvdWdodHMsIGhlYXR3YXZlcywgb3Igc3VkZGVuIGZsb29kcy4nLFxuICAgIHRpcDogJ0tlZXAgdGhlIEFlcm9zb2wgU2hpZWxkIG1vZGVyYXRlIChiZWxvdyB+NDUlKSBzbyByYWluZmFsbCBzdGF5cyBzdGVhZHkuJyxcbiAgfSxcbiAgdGVybWluYXRpb25fc2hvY2s6IHtcbiAgICBpZDogJ3Rlcm1pbmF0aW9uX3Nob2NrJyxcbiAgICBiYWRnZTogJ0NSSVRJQ0FMIFJJU0sgXHUwMEI3IFNVRERFTiBTSFVUT0ZGJyxcbiAgICB0aXRsZTogJ1Rlcm1pbmF0aW9uIFNob2NrIScsXG4gICAgYWNjZW50OiAncm9zZScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdTcHJheWluZyBzdG9wcGVkIGFicnVwdGx5IHdoaWxlIENPXHUyMDgyIHdhcyBzdGlsbCBoaWdoISBCZWNhdXNlIHN1bGZhdGUgcGFydGljbGVzIHdhc2ggb3V0IG9mIHRoZSBza3kgd2l0aGluIGEgY291cGxlIG9mIHllYXJzLCBhbGwgdGhlIGhpZGRlbiBoZWF0IHRyYXBwZWQgYnkgQ09cdTIwODIgcnVzaGVzIGJhY2sgYXQgb25jZS4nLFxuICAgIGtleUZhY3Q6XG4gICAgICAnR2xvYmFsIHRlbXBlcmF0dXJlIGNhbiBqdW1wIHNldmVyYWwgdGltZXMgZmFzdGVyIHRoYW4gbm9ybWFsIHdhcm1pbmdcdTIwMTRnaXZpbmcgZWNvc3lzdGVtcywgY3JvcHMsIGFuZCBjaXRpZXMgYWxtb3N0IG5vIHRpbWUgdG8gYWRhcHQuJyxcbiAgICB0aXA6ICdOZXZlciByZWx5IG9uIGhlYXZ5IGFlcm9zb2xzIHdpdGhvdXQgc3Ryb25nIEVtaXNzaW9ucyBDdXRzLCBhbmQgYWx3YXlzIHBoYXNlIGFlcm9zb2xzIGRvd24gc2xvd2x5IScsXG4gIH0sXG4gIHNhZmVfYnJpZGdlOiB7XG4gICAgaWQ6ICdzYWZlX2JyaWRnZScsXG4gICAgYmFkZ2U6ICdNSUxFU1RPTkUgXHUwMEI3IENMRUFOIFRSQU5TSVRJT04nLFxuICAgIHRpdGxlOiAnUmVhZHkgdG8gUGhhc2UgT3V0IHRoZSBTaGllbGQnLFxuICAgIGFjY2VudDogJ2VtZXJhbGQnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnR3JlYXQgd29yayEgWW91ciBzdHJvbmcgRW1pc3Npb25zIEN1dHMgYXJlIGJlbmRpbmcgdGhlIENPXHUyMDgyIGN1cnZlIGRvd253YXJkLiBCZWNhdXNlIGNsZWFuIGVuZXJneSBpcyBub3cgZG9pbmcgdGhlIGhlYXZ5IGxpZnRpbmcsIEVhcnRoIGRvZXMgbm90IG5lZWQgYSBoZWF2eSBhZXJvc29sIHVtYnJlbGxhIGZvcmV2ZXIuJyxcbiAgICBrZXlGYWN0OlxuICAgICAgJ1Nsb3dseSBzdGVwcGluZyBkb3duIHRoZSBBZXJvc29sIFNoaWVsZCAoYWJvdXQgMTBcdTIwMTMxNSUgYXQgYSB0aW1lKSBsZXRzIHRoZSBjbGltYXRlIGFkanVzdCBzbW9vdGhseSB3aXRoIHplcm8gVGVybWluYXRpb24gU2hvY2suJyxcbiAgICB0aXA6ICdHcmFkdWFsbHkgbG93ZXIgQWVyb3NvbCBTaGllbGQgdG93YXJkIDAlIHRvIGVhcm4gYSBTYWZlIExhbmRpbmchJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9JVEVNUzogQXJyYXk8eyB0ZXJtOiBzdHJpbmc7IGRlZmluaXRpb246IHN0cmluZyB9PiA9IFtcbiAge1xuICAgIHRlcm06ICdTdHJhdG9zcGhlcmUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIGNhbG0gdXBwZXIgbGF5ZXIgb2YgYWlyICh+MTVcdTIwMTM1MCBrbSBoaWdoKSBhYm92ZSB3ZWF0aGVyIGNsb3Vkcy4gVGlueSBwYXJ0aWNsZXMgc3ByYXllZCBoZXJlIHN0YXkgYWxvZnQgZm9yIDFcdTIwMTMyIHllYXJzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVHJvcG9zcGhlcmUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIGxvd2VzdCBsYXllciBvZiB0aGUgYXRtb3NwaGVyZSB3aGVyZSB3ZSBsaXZlIGFuZCB3aGVyZSBjbG91ZHMsIHN0b3JtcywgYW5kIG1vbnNvb24gcmFpbnMgZm9ybS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VtaXNzaW9ucyBDdXRzJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1N3aXRjaGluZyBmcm9tIGZvc3NpbCBmdWVscyB0byBjbGVhbiBlbmVyZ3kgKHNvbGFyLCB3aW5kLCBlZmZpY2llbmN5KSBzbyBsZXNzIENPXHUyMDgyIGVudGVycyB0aGUgYWlyLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnT2NlYW4gcEgnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBzY2FsZSBtZWFzdXJpbmcgaG93IGFjaWRpYyBzZWF3YXRlciBpcy4gTG93ZXIgcEggbWVhbnMgbW9yZSBhY2lkaWMgd2F0ZXIsIHdoaWNoIGhhcm1zIGNvcmFsIHJlZWZzIGFuZCBzaGVsbGZpc2guJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdNb25zb29uJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1NlYXNvbmFsIHdpbmRzIHRoYXQgYnJpbmcgdml0YWwgcmFpbmZhbGwgdG8gZmFybXMgYW5kIHJpdmVycyBhY3Jvc3MgQXNpYSwgQWZyaWNhLCBhbmQgdGhlIEFtZXJpY2FzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVGVybWluYXRpb24gU2hvY2snLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBzdWRkZW4sIHJhcGlkIGp1bXAgaW4gZ2xvYmFsIHRlbXBlcmF0dXJlIGlmIGFlcm9zb2wgc3ByYXlpbmcgc3RvcHMgYWJydXB0bHkgd2hpbGUgYXRtb3NwaGVyaWMgQ09cdTIwODIgaXMgc3RpbGwgaGlnaC4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkT3V0Y29tZVN1bW1hcnkoc2ltOiBTaW1TdGF0ZSk6IE91dGNvbWVTdW1tYXJ5IHtcbiAgY29uc3QgdGVtcFN0ciA9IGArJHtzaW0udGVtcEFub21hbHkudG9GaXhlZCgyKX1cdTAwQjBDYDtcbiAgY29uc3QgcGhTdHIgPSBgcEggJHtzaW0ub2NlYW5QaC50b0ZpeGVkKDIpfWA7XG4gIGNvbnN0IG1vbnNvb25TdHIgPSBgJHtNYXRoLnJvdW5kKHNpbS5tb25zb29uU3RhYmlsaXR5KX0lYDtcblxuICBzd2l0Y2ggKHNpbS5vdXRjb21lKSB7XG4gICAgY2FzZSAnc2FmZV9sYW5kaW5nJzpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHR5cGU6ICdzYWZlX2xhbmRpbmcnLFxuICAgICAgICB0aXRsZTogJ1NhZmUgTGFuZGluZyBBY2hpZXZlZCEnLFxuICAgICAgICBiYWRnZTogJ01JU1NJT04gU1VDQ0VTUycsXG4gICAgICAgIGFjY2VudDogJ2VtZXJhbGQnLFxuICAgICAgICBoZWFkbGluZTogYEJ5ICR7TWF0aC5mbG9vcihzaW0ueWVhcil9LCB5b3Ugc3RhYmlsaXplZCBFYXJ0aCBhdCAke3RlbXBTdHJ9IHdpdGggaGVhbHRoeSBvY2VhbnMgKCR7cGhTdHJ9KSBhbmQgc3RlYWR5IG1vbnNvb25zICgke21vbnNvb25TdHJ9KS5gLFxuICAgICAgICB0YWtlYXdheXM6IFtcbiAgICAgICAgICBzaW0udXNlZEFlcm9zb2xCcmlkZ2VcbiAgICAgICAgICAgID8gJ1lvdSB1c2VkIHRoZSBBZXJvc29sIFNoaWVsZCB3aXNlbHkgYXMgYSB0ZW1wb3JhcnkgYnJpZGdlLCB0aGVuIHBoYXNlZCBpdCBvdXQgc2FmZWx5LidcbiAgICAgICAgICAgIDogJ1lvdSBhY2hpZXZlZCBjbGVhbiBkZWNhcmJvbml6YXRpb24gd2l0aG91dCBldmVuIG5lZWRpbmcgaGVhdnkgYWVyb3NvbCBpbnRlcnZlbnRpb24uJyxcbiAgICAgICAgICAnQWdncmVzc2l2ZSBFbWlzc2lvbnMgQ3V0cyBsb3dlcmVkIENPXHUyMDgyLCBwcm90ZWN0aW5nIGNvcmFsIHJlZWZzIGZyb20gb2NlYW4gYWNpZGlmaWNhdGlvbi4nLFxuICAgICAgICAgICdHcmFkdWFsIHBsYW5uaW5nIGF2b2lkZWQgVGVybWluYXRpb24gU2hvY2sgYW5kIGtlcHQgZ2xvYmFsIHJhaW5mYWxsIHN0YWJsZS4nLFxuICAgICAgICBdLFxuICAgICAgICBzY29yZTogc2ltLnNjb3JlLFxuICAgICAgfTtcblxuICAgIGNhc2UgJ2Flcm9zb2xfdHJhcCc6XG4gICAgICByZXR1cm4ge1xuICAgICAgICB0eXBlOiAnYWVyb3NvbF90cmFwJyxcbiAgICAgICAgdGl0bGU6ICdSZWFjaGVkIDIxMDAgXHUyMDE0IFN0dWNrIGluIHRoZSBBZXJvc29sIFRyYXAnLFxuICAgICAgICBiYWRnZTogJ1BBUlRJQUwgT1VUQ09NRScsXG4gICAgICAgIGFjY2VudDogJ2FtYmVyJyxcbiAgICAgICAgaGVhZGxpbmU6IGBFYXJ0aCBzdXJ2aXZlZCB0byAyMTAwICgke3RlbXBTdHJ9KSwgYnV0IHN0aWxsIGRlcGVuZHMgb24gYW4gYWN0aXZlIEFlcm9zb2wgU2hpZWxkICgke01hdGgucm91bmQoc2ltLmFlcm9zb2xMZXZlbCl9JSkgb3Igc3RyYWluZWQgZWNvc3lzdGVtcy5gLFxuICAgICAgICB0YWtlYXdheXM6IFtcbiAgICAgICAgICAnQWVyb3NvbHMgbWFza2VkIHN1cmZhY2UgaGVhdCwgYnV0IGZ1dHVyZSBnZW5lcmF0aW9ucyB3b3VsZCBoYXZlIHRvIGtlZXAgc3ByYXlpbmcgZm9yZXZlciB0byBhdm9pZCBUZXJtaW5hdGlvbiBTaG9jay4nLFxuICAgICAgICAgIGBGaW5hbCBPY2VhbiBhY2lkaXR5IHJlYWNoZWQgJHtwaFN0cn0gYW5kIE1vbnNvb24gc3RhYmlsaXR5IGVuZGVkIGF0ICR7bW9uc29vblN0cn0uYCxcbiAgICAgICAgICAnVHJ5IHJhbXBpbmcgRW1pc3Npb25zIEN1dHMgYWJvdmUgODAlIGVhcmxpZXIgc28geW91IGNhbiBnZW50bHkgbG93ZXIgQWVyb3NvbHMgdG8gMCUgYmVmb3JlIDIxMDAuJyxcbiAgICAgICAgXSxcbiAgICAgICAgc2NvcmU6IHNpbS5zY29yZSxcbiAgICAgIH07XG5cbiAgICBjYXNlICd0ZXJtaW5hdGlvbl9zaG9ja19jcmlzaXMnOlxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdHlwZTogJ3Rlcm1pbmF0aW9uX3Nob2NrX2NyaXNpcycsXG4gICAgICAgIHRpdGxlOiAnVGVybWluYXRpb24gU2hvY2sgQ3Jpc2lzIScsXG4gICAgICAgIGJhZGdlOiAnQ0xJTUFURSBFTUVSR0VOQ1knLFxuICAgICAgICBhY2NlbnQ6ICdyb3NlJyxcbiAgICAgICAgaGVhZGxpbmU6IHNpbS5mdW5kaW5nSGFsdGVkXG4gICAgICAgICAgPyBgUHJvZ3JhbSBGdW5kaW5nIHJhbiBvdXQgaW4gJHtNYXRoLmZsb29yKHNpbS55ZWFyKX0sIGhhbHRpbmcgYWVyb3NvbCBqZXRzIGFicnVwdGx5IGFuZCB1bmxlYXNoaW5nIGEgcmFwaWQgdGVtcGVyYXR1cmUgc3Bpa2UgdG8gJHt0ZW1wU3RyfSFgXG4gICAgICAgICAgOiBgU3RvcHBpbmcgdGhlIEFlcm9zb2wgU2hpZWxkIHN1ZGRlbmx5IGluICR7TWF0aC5mbG9vcihzaW0ueWVhcil9IHdoaWxlIENPXHUyMDgyIHdhcyBzdGlsbCBoaWdoIGNhdXNlZCB0ZW1wZXJhdHVyZXMgdG8gcm9ja2V0IHRvICR7dGVtcFN0cn0hYCxcbiAgICAgICAgdGFrZWF3YXlzOiBbXG4gICAgICAgICAgJ1NvbGFyIHJlZmxlY3Rpb24gb25seSBoaWRlcyB3YXJtaW5nXHUyMDE0aXQgbmV2ZXIgcmVtb3ZlcyBDT1x1MjA4MiBmcm9tIHRoZSBhdG1vc3BoZXJlLicsXG4gICAgICAgICAgJ1doZW4gc3ByYXlpbmcgc3RvcHMgc3VkZGVubHksIGRlY2FkZXMgb2YgbWFza2VkIGhlYXQgcmV0dXJuIGluIGp1c3QgYSBmZXcgeWVhcnMuJyxcbiAgICAgICAgICAnTmV4dCBydW46IGtlZXAgQWVyb3NvbCBTaGllbGQgbW9kZXJhdGUsIGN1dCBFbWlzc2lvbnMgZWFybHksIGFuZCBwaGFzZSBvdXQgYWVyb3NvbHMgc2xvd2x5LicsXG4gICAgICAgIF0sXG4gICAgICAgIHNjb3JlOiBzaW0uc2NvcmUsXG4gICAgICB9O1xuXG4gICAgY2FzZSAnb2NlYW5fY3Jpc2lzJzpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHR5cGU6ICdvY2Vhbl9jcmlzaXMnLFxuICAgICAgICB0aXRsZTogJ09jZWFuIEFjaWRpZmljYXRpb24gQ3Jpc2lzJyxcbiAgICAgICAgYmFkZ2U6ICdFQ09TWVNURU0gQ09MTEFQU0UnLFxuICAgICAgICBhY2NlbnQ6ICdyb3NlJyxcbiAgICAgICAgaGVhZGxpbmU6IGBJbiAke01hdGguZmxvb3Ioc2ltLnllYXIpfSwgb2NlYW4gYWNpZGl0eSBkcm9wcGVkIHRvICR7cGhTdHJ9LCBjYXVzaW5nIHdpZGVzcHJlYWQgY29yYWwgYmxlYWNoaW5nIGFuZCBtYXJpbmUgZm9vZC13ZWIgY29sbGFwc2UuYCxcbiAgICAgICAgdGFrZWF3YXlzOiBbXG4gICAgICAgICAgJ0V2ZW4gaWYgYWVyb3NvbHMga2VlcCB0aGUgdGhlcm1vbWV0ZXIgY29vbCwgQ09cdTIwODIgc3RpbGwgZGlzc29sdmVzIGludG8gdGhlIG9jZWFuLicsXG4gICAgICAgICAgJ1N0cmF0b3NwaGVyaWMgYWVyb3NvbHMgY2Fubm90IGZpeCBvY2VhbiBhY2lkaWZpY2F0aW9uXHUyMDE0b25seSBjdXR0aW5nIENPXHUyMDgyIGVtaXNzaW9ucyBjYW4uJyxcbiAgICAgICAgICAnTmV4dCBydW46IHB1c2ggRW1pc3Npb25zIEN1dHMgaGlnaCByaWdodCBhd2F5IHRvIHByb3RlY3Qgb2NlYW4gY2hlbWlzdHJ5LicsXG4gICAgICAgIF0sXG4gICAgICAgIHNjb3JlOiBzaW0uc2NvcmUsXG4gICAgICB9O1xuXG4gICAgY2FzZSAnbW9uc29vbl9jcmlzaXMnOlxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdHlwZTogJ21vbnNvb25fY3Jpc2lzJyxcbiAgICAgICAgdGl0bGU6ICdTZXZlcmUgTW9uc29vbiBEaXNydXB0aW9uJyxcbiAgICAgICAgYmFkZ2U6ICdSQUlORkFMTCBDUklTSVMnLFxuICAgICAgICBhY2NlbnQ6ICdyb3NlJyxcbiAgICAgICAgaGVhZGxpbmU6IGBJbiAke01hdGguZmxvb3Ioc2ltLnllYXIpfSwgaGVhdnkgYWVyb3NvbCBjb29saW5nIHB1c2hlZCBNb25zb29uIFN0YWJpbGl0eSBkb3duIHRvICR7bW9uc29vblN0cn0sIHRyaWdnZXJpbmcgc2V2ZXJlIHJlZ2lvbmFsIGRyb3VnaHRzLmAsXG4gICAgICAgIHRha2Vhd2F5czogW1xuICAgICAgICAgICdPdmVyLXVzaW5nIHN0cmF0b3NwaGVyaWMgYWVyb3NvbHMgYWx0ZXJzIGdsb2JhbCB3aW5kIGFuZCByYWluIGJlbHRzLicsXG4gICAgICAgICAgJ0hpZ2ggYWVyb3NvbCBsZXZlbHMgYWxzbyBkcmFpbiBwdWJsaWMgc3VwcG9ydCBhbmQgZnVuZGluZyBuZWVkZWQgdG8gbWFpbnRhaW4gdGhlIHByb2dyYW0uJyxcbiAgICAgICAgICAnTmV4dCBydW46IGtlZXAgQWVyb3NvbCBTaGllbGQgYmVsb3cgNDUlIGFuZCBsZWFuIG9uIEVtaXNzaW9ucyBDdXRzIGZvciBsYXN0aW5nIGNvb2xpbmcuJyxcbiAgICAgICAgXSxcbiAgICAgICAgc2NvcmU6IHNpbS5zY29yZSxcbiAgICAgIH07XG5cbiAgICBkZWZhdWx0OlxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdHlwZTogJ2hlYXRfY3Jpc2lzJyxcbiAgICAgICAgdGl0bGU6ICdSdW5hd2F5IFdhcm1pbmcgQ3Jpc2lzJyxcbiAgICAgICAgYmFkZ2U6ICdDTElNQVRFIEVNRVJHRU5DWScsXG4gICAgICAgIGFjY2VudDogJ3Jvc2UnLFxuICAgICAgICBoZWFkbGluZTogYEluICR7TWF0aC5mbG9vcihzaW0ueWVhcil9LCBnbG9iYWwgd2FybWluZyBjcm9zc2VkICR7dGVtcFN0cn0sIG92ZXJ3aGVsbWluZyBjb2FzdGFsIGljZSwgZWNvc3lzdGVtcywgYW5kIGNvbW11bml0aWVzLmAsXG4gICAgICAgIHRha2Vhd2F5czogW1xuICAgICAgICAgICdXaXRob3V0IHN0cm9uZyBFbWlzc2lvbnMgQ3V0cywgZ3JlZW5ob3VzZSBnYXNlcyBrZWVwIHRyYXBwaW5nIGhlYXQgZXZlcnkgZGVjYWRlLicsXG4gICAgICAgICAgJ0Egc21hbGwsIHRlbXBvcmFyeSBBZXJvc29sIFNoaWVsZCBjYW4gYnV5IHRpbWVcdTIwMTRidXQgb25seSBpZiBwYWlyZWQgd2l0aCByYXBpZCBjbGVhbi1lbmVyZ3kgY3V0cy4nLFxuICAgICAgICAgICdUcnkgcmFpc2luZyBFbWlzc2lvbnMgQ3V0cyB0byA3NSUrIGVhcmx5IGFuZCB1c2luZyBhIGdlbnRsZSAyMFx1MjAxMzM1JSBBZXJvc29sIGJyaWRnZSBpZiBuZWVkZWQuJyxcbiAgICAgICAgXSxcbiAgICAgICAgc2NvcmU6IHNpbS5zY29yZSxcbiAgICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBidWlsZE91dGNvbWVTdW1tYXJ5LCBDT05DRVBUX0NBUkRTLCBHTE9TU0FSWV9JVEVNUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2NvbnRlbnQnO1xuaW1wb3J0IHsgRU5EX1lFQVIsIFNUQVJUX1lFQVIgfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIFNhdmVkUmVjb3JkcywgU2NyZWVuTW9kZSwgU2ltU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUFjdGlvbnMge1xuICBvblN0YXJ0TGFiOiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsTmV4dDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbFNraXA6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlU3BlZWQ6ICgpID0+IHZvaWQ7XG4gIG9uU3RlcEZpdmVZZWFyczogKCkgPT4gdm9pZDtcbiAgb25SZXNldDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbkVtaXNzaW9uc0NoYW5nZTogKHZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQWVyb3NvbENoYW5nZTogKHZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc0NvbmNlcHQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJVSSB7XG4gIHByaXZhdGUgcmVhZG9ubHkgYWN0aW9uczogVUlBY3Rpb25zO1xuXG4gIC8vIE92ZXJsYXlzICYgQ29udGFpbmVyc1xuICBwcml2YXRlIHJlYWRvbmx5IHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVCZXN0QmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRUb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGRvY2tCb3R0b206IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHNob2NrQmFubmVyOiBIVE1MRWxlbWVudDtcblxuICAvLyBUb3AgSFVEIGVsZW1lbnRzXG4gIHByaXZhdGUgcmVhZG9ubHkgeWVhclRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHllYXJCYXJGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBwbGF5UGF1c2VCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHNwZWVkQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGVwQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBnbG9zc2FyeUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgcmVzZXRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIDQgVGVsZW1ldHJ5IEdhdWdlc1xuICBwcml2YXRlIHJlYWRvbmx5IHRlbXBDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0ZW1wVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBwaENhcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHBoVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBtb25zb29uQ2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbW9uc29vblZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZnVuZGluZ0NhcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGZ1bmRpbmdWYWw6IEhUTUxFbGVtZW50O1xuXG4gIC8vIEJvdHRvbSBCYWxhbmNlIFNjYWxlIENvbnRyb2xzXG4gIHByaXZhdGUgcmVhZG9ubHkgZW1pc3Npb25zU2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGVtaXNzaW9uc1ZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW1pc3Npb25zTWludXM6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGVtaXNzaW9uc1BsdXM6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGFlcm9zb2xTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYWVyb3NvbFZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYWVyb3NvbE1pbnVzOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBhZXJvc29sUGx1czogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2NhbGVCZWFtR3JvdXA6IFNWR0dFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHNjYWxlU3RhdHVzVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYWVyb3NvbExvY2tOb3RlOiBIVE1MRWxlbWVudDtcblxuICAvLyBUdXRvcmlhbCBDYXJkXG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0b3JpYWxPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0dXRvcmlhbEJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0dXRvcmlhbFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0dXRvcmlhbEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHR1dG9yaWFsTmV4dEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0b3JpYWxTa2lwQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBDb25jZXB0IFBvcC11cCBNb2RhbFxuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0Q2FyZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0QmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdFN1bW1hcnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRGYWN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0VGlwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0R290SXRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIEdsb3NzYXJ5IE1vZGFsXG4gIHByaXZhdGUgcmVhZG9ubHkgZ2xvc3NhcnlPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBnbG9zc2FyeUxpc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGdsb3NzYXJ5Q2xvc2VCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIE91dGNvbWUgU3VtbWFyeSBNb2RhbFxuICBwcml2YXRlIHJlYWRvbmx5IG91dGNvbWVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBvdXRjb21lQ2FyZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBvdXRjb21lQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IG91dGNvbWVUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgb3V0Y29tZUhlYWRsaW5lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBvdXRjb21lU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IG91dGNvbWVTdGF0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgb3V0Y29tZVRha2Vhd2F5czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgb3V0Y29tZVJldHJ5QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGFjdGlvbnM6IFVJQWN0aW9ucykge1xuICAgIHRoaXMuYWN0aW9ucyA9IGFjdGlvbnM7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuZWwoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLnRpdGxlQmVzdEJhZGdlID0gdGhpcy5lbCgndGl0bGUtYmVzdC1iYWRnZScpO1xuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLmVsKCdzdGFydC1sYWItYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5odWRUb3AgPSB0aGlzLmVsKCdodWQtdG9wJyk7XG4gICAgdGhpcy5kb2NrQm90dG9tID0gdGhpcy5lbCgnZG9jay1ib3R0b20nKTtcbiAgICB0aGlzLnNob2NrQmFubmVyID0gdGhpcy5lbCgnc2hvY2stYmFubmVyJyk7XG5cbiAgICB0aGlzLnllYXJUZXh0ID0gdGhpcy5lbCgneWVhci10ZXh0Jyk7XG4gICAgdGhpcy55ZWFyQmFyRmlsbCA9IHRoaXMuZWwoJ3llYXItYmFyLWZpbGwnKTtcbiAgICB0aGlzLnBsYXlQYXVzZUJ0biA9IHRoaXMuZWwoJ2J0bi1wbGF5LXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zcGVlZEJ0biA9IHRoaXMuZWwoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuc3RlcEJ0biA9IHRoaXMuZWwoJ2J0bi1zdGVwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5lbCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmdsb3NzYXJ5QnRuID0gdGhpcy5lbCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5yZXNldEJ0biA9IHRoaXMuZWwoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy50ZW1wQ2FyZCA9IHRoaXMuZWwoJ2dhdWdlLXRlbXAnKTtcbiAgICB0aGlzLnRlbXBWYWwgPSB0aGlzLmVsKCd2YWwtdGVtcCcpO1xuICAgIHRoaXMucGhDYXJkID0gdGhpcy5lbCgnZ2F1Z2UtcGgnKTtcbiAgICB0aGlzLnBoVmFsID0gdGhpcy5lbCgndmFsLXBoJyk7XG4gICAgdGhpcy5tb25zb29uQ2FyZCA9IHRoaXMuZWwoJ2dhdWdlLW1vbnNvb24nKTtcbiAgICB0aGlzLm1vbnNvb25WYWwgPSB0aGlzLmVsKCd2YWwtbW9uc29vbicpO1xuICAgIHRoaXMuZnVuZGluZ0NhcmQgPSB0aGlzLmVsKCdnYXVnZS1mdW5kaW5nJyk7XG4gICAgdGhpcy5mdW5kaW5nVmFsID0gdGhpcy5lbCgndmFsLWZ1bmRpbmcnKTtcblxuICAgIHRoaXMuZW1pc3Npb25zU2xpZGVyID0gdGhpcy5lbCgnc2xpZGVyLWVtaXNzaW9ucycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5lbWlzc2lvbnNWYWwgPSB0aGlzLmVsKCd2YWwtZW1pc3Npb25zJyk7XG4gICAgdGhpcy5lbWlzc2lvbnNNaW51cyA9IHRoaXMuZWwoJ2J0bi1lbWlzc2lvbnMtbWludXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVtaXNzaW9uc1BsdXMgPSB0aGlzLmVsKCdidG4tZW1pc3Npb25zLXBsdXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYWVyb3NvbFNsaWRlciA9IHRoaXMuZWwoJ3NsaWRlci1hZXJvc29sJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmFlcm9zb2xWYWwgPSB0aGlzLmVsKCd2YWwtYWVyb3NvbCcpO1xuICAgIHRoaXMuYWVyb3NvbE1pbnVzID0gdGhpcy5lbCgnYnRuLWFlcm9zb2wtbWludXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmFlcm9zb2xQbHVzID0gdGhpcy5lbCgnYnRuLWFlcm9zb2wtcGx1cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5zY2FsZUJlYW1Hcm91cCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FsZS1iZWFtLWdyb3VwJykgYXMgdW5rbm93biBhcyBTVkdHRWxlbWVudDtcbiAgICB0aGlzLnNjYWxlU3RhdHVzVGV4dCA9IHRoaXMuZWwoJ3NjYWxlLXN0YXR1cy10ZXh0Jyk7XG4gICAgdGhpcy5hZXJvc29sTG9ja05vdGUgPSB0aGlzLmVsKCdhZXJvc29sLWxvY2stbm90ZScpO1xuXG4gICAgdGhpcy50dXRvcmlhbE92ZXJsYXkgPSB0aGlzLmVsKCd0dXRvcmlhbC1vdmVybGF5Jyk7XG4gICAgdGhpcy50dXRvcmlhbEJhZGdlID0gdGhpcy5lbCgndHV0b3JpYWwtYmFkZ2UnKTtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUgPSB0aGlzLmVsKCd0dXRvcmlhbC10aXRsZScpO1xuICAgIHRoaXMudHV0b3JpYWxCb2R5ID0gdGhpcy5lbCgndHV0b3JpYWwtYm9keScpO1xuICAgIHRoaXMudHV0b3JpYWxOZXh0QnRuID0gdGhpcy5lbCgndHV0b3JpYWwtbmV4dC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnR1dG9yaWFsU2tpcEJ0biA9IHRoaXMuZWwoJ3R1dG9yaWFsLXNraXAtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmNvbmNlcHRPdmVybGF5ID0gdGhpcy5lbCgnY29uY2VwdC1vdmVybGF5Jyk7XG4gICAgdGhpcy5jb25jZXB0Q2FyZEVsID0gdGhpcy5lbCgnY29uY2VwdC1jYXJkJyk7XG4gICAgdGhpcy5jb25jZXB0QmFkZ2UgPSB0aGlzLmVsKCdjb25jZXB0LWJhZGdlJyk7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUgPSB0aGlzLmVsKCdjb25jZXB0LXRpdGxlJyk7XG4gICAgdGhpcy5jb25jZXB0U3VtbWFyeSA9IHRoaXMuZWwoJ2NvbmNlcHQtc3VtbWFyeScpO1xuICAgIHRoaXMuY29uY2VwdEZhY3QgPSB0aGlzLmVsKCdjb25jZXB0LWZhY3QnKTtcbiAgICB0aGlzLmNvbmNlcHRUaXAgPSB0aGlzLmVsKCdjb25jZXB0LXRpcCcpO1xuICAgIHRoaXMuY29uY2VwdEdvdEl0QnRuID0gdGhpcy5lbCgnY29uY2VwdC1nb3QtaXQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmdsb3NzYXJ5T3ZlcmxheSA9IHRoaXMuZWwoJ2dsb3NzYXJ5LW92ZXJsYXknKTtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdCA9IHRoaXMuZWwoJ2dsb3NzYXJ5LWxpc3QnKTtcbiAgICB0aGlzLmdsb3NzYXJ5Q2xvc2VCdG4gPSB0aGlzLmVsKCdnbG9zc2FyeS1jbG9zZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMub3V0Y29tZU92ZXJsYXkgPSB0aGlzLmVsKCdvdXRjb21lLW92ZXJsYXknKTtcbiAgICB0aGlzLm91dGNvbWVDYXJkRWwgPSB0aGlzLmVsKCdvdXRjb21lLWNhcmQnKTtcbiAgICB0aGlzLm91dGNvbWVCYWRnZSA9IHRoaXMuZWwoJ291dGNvbWUtYmFkZ2UnKTtcbiAgICB0aGlzLm91dGNvbWVUaXRsZSA9IHRoaXMuZWwoJ291dGNvbWUtdGl0bGUnKTtcbiAgICB0aGlzLm91dGNvbWVIZWFkbGluZSA9IHRoaXMuZWwoJ291dGNvbWUtaGVhZGxpbmUnKTtcbiAgICB0aGlzLm91dGNvbWVTY29yZSA9IHRoaXMuZWwoJ291dGNvbWUtc2NvcmUnKTtcbiAgICB0aGlzLm91dGNvbWVTdGF0cyA9IHRoaXMuZWwoJ291dGNvbWUtc3RhdHMnKTtcbiAgICB0aGlzLm91dGNvbWVUYWtlYXdheXMgPSB0aGlzLmVsKCdvdXRjb21lLXRha2Vhd2F5cycpO1xuICAgIHRoaXMub3V0Y29tZVJldHJ5QnRuID0gdGhpcy5lbCgnb3V0Y29tZS1yZXRyeS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IG5vZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFub2RlKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIG5vZGU7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gR0xPU1NBUllfSVRFTVMubWFwKFxuICAgICAgKGl0ZW0pID0+IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7aXRlbS50ZXJtfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2l0ZW0uZGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICkuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblN0YXJ0TGFiKCkpO1xuICAgIHRoaXMudHV0b3JpYWxOZXh0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVHV0b3JpYWxOZXh0KCkpO1xuICAgIHRoaXMudHV0b3JpYWxTa2lwQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVHV0b3JpYWxTa2lwKCkpO1xuXG4gICAgdGhpcy5wbGF5UGF1c2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Ub2dnbGVQYXVzZSgpKTtcbiAgICB0aGlzLnNwZWVkQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVG9nZ2xlU3BlZWQoKSk7XG4gICAgdGhpcy5zdGVwQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uU3RlcEZpdmVZZWFycygpKTtcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMucmVzZXRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25SZXNldCgpKTtcblxuICAgIHRoaXMuZ2xvc3NhcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNldEdsb3NzYXJ5T3Blbih0cnVlKSk7XG4gICAgdGhpcy5nbG9zc2FyeUNsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZXRHbG9zc2FyeU9wZW4oZmFsc2UpKTtcblxuICAgIHRoaXMuZW1pc3Npb25zU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uRW1pc3Npb25zQ2hhbmdlKE51bWJlcih0aGlzLmVtaXNzaW9uc1NsaWRlci52YWx1ZSkpO1xuICAgIH0pO1xuICAgIHRoaXMuZW1pc3Npb25zTWludXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gTWF0aC5tYXgoMCwgTnVtYmVyKHRoaXMuZW1pc3Npb25zU2xpZGVyLnZhbHVlKSAtIDEwKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkVtaXNzaW9uc0NoYW5nZShuZXh0KTtcbiAgICB9KTtcbiAgICB0aGlzLmVtaXNzaW9uc1BsdXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gTWF0aC5taW4oMTAwLCBOdW1iZXIodGhpcy5lbWlzc2lvbnNTbGlkZXIudmFsdWUpICsgMTApO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uRW1pc3Npb25zQ2hhbmdlKG5leHQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5hZXJvc29sU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uQWVyb3NvbENoYW5nZShOdW1iZXIodGhpcy5hZXJvc29sU2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5hZXJvc29sTWludXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gTWF0aC5tYXgoMCwgTnVtYmVyKHRoaXMuYWVyb3NvbFNsaWRlci52YWx1ZSkgLSAxMCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25BZXJvc29sQ2hhbmdlKG5leHQpO1xuICAgIH0pO1xuICAgIHRoaXMuYWVyb3NvbFBsdXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0ID0gTWF0aC5taW4oMTAwLCBOdW1iZXIodGhpcy5hZXJvc29sU2xpZGVyLnZhbHVlKSArIDEwKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkFlcm9zb2xDaGFuZ2UobmV4dCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbmNlcHRHb3RJdEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vbkRpc21pc3NDb25jZXB0KCkpO1xuICAgIHRoaXMub3V0Y29tZVJldHJ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uUmVzZXQoKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHkocmVhZHk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmRpc2FibGVkID0gIXJlYWR5O1xuICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSByZWFkeSA/ICdTdGFydCBMYWInIDogJ0xvYWRpbmcgTGFiLi4uJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWNvcmRzKHJlY29yZHM6IFNhdmVkUmVjb3Jkcyk6IHZvaWQge1xuICAgIGlmIChyZWNvcmRzLnJ1bnNDb21wbGV0ZWQgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdEJhZGdlLmhpZGRlbiA9IGZhbHNlO1xuICAgICAgdGhpcy50aXRsZUJlc3RCYWRnZS50ZXh0Q29udGVudCA9IGBCZXN0IExhYiBSYXRpbmc6ICR7cmVjb3Jkcy5iZXN0U2NvcmV9LzEwMCBcdTAwQjcgU2FmZSBMYW5kaW5nczogJHtyZWNvcmRzLnNhZmVMYW5kaW5nc31gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdEJhZGdlLmhpZGRlbiA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IFNjcmVlbk1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5oaWRkZW4gPSBzY3JlZW4gIT09ICd0aXRsZSc7XG4gICAgY29uc3QgaW5MYWIgPSBzY3JlZW4gIT09ICd0aXRsZSc7XG4gICAgdGhpcy5odWRUb3AuaGlkZGVuID0gIWluTGFiO1xuICAgIHRoaXMuZG9ja0JvdHRvbS5oaWRkZW4gPSAhaW5MYWI7XG4gICAgdGhpcy50dXRvcmlhbE92ZXJsYXkuaGlkZGVuID0gc2NyZWVuICE9PSAndHV0b3JpYWwnO1xuICAgIGlmIChzY3JlZW4gIT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMub3V0Y29tZU92ZXJsYXkuaGlkZGVuID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5jb25jZXB0T3ZlcmxheS5oaWRkZW4gPSB0cnVlO1xuICAgICAgdGhpcy5zaG9ja0Jhbm5lci5oaWRkZW4gPSB0cnVlO1xuICAgICAgdGhpcy5zZXRHbG9zc2FyeU9wZW4oZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VHV0b3JpYWxTdGVwKHN0ZXBJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW01hdGgubWF4KDAsIE1hdGgubWluKFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEsIHN0ZXBJbmRleCkpXTtcbiAgICB0aGlzLnR1dG9yaWFsT3ZlcmxheS5oaWRkZW4gPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsQmFkZ2UudGV4dENvbnRlbnQgPSBgTEFCIEJSSUVGSU5HIFx1MDBCNyBTVEVQICR7c3RlcC5zdGVwfSBPRiAke3N0ZXAudG90YWx9YDtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMudHV0b3JpYWxCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMudHV0b3JpYWxOZXh0QnRuLnRleHRDb250ZW50ID0gc3RlcC5jdGE7XG5cbiAgICAvLyBTdWJ0bGUgdmlzdWFsIGhpZ2hsaWdodCByaW5nIG9uIHJlbGV2YW50IEhVRCBhcmVhXG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgndHV0b3JpYWwtaGlnaGxpZ2h0Jywgc3RlcC5oaWdobGlnaHQgPT09ICdnYXVnZXMnKTtcbiAgICB0aGlzLmRvY2tCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgndHV0b3JpYWwtaGlnaGxpZ2h0Jywgc3RlcC5oaWdobGlnaHQgPT09ICdiYWxhbmNlJyk7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gICAgdGhpcy5kb2NrQm90dG9tLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLWhpZ2hsaWdodCcpO1xuICAgIHRoaXMudHV0b3JpYWxPdmVybGF5LmhpZGRlbiA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgc2hvd0NvbmNlcHRQb3B1cChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZCA9IENPTkNFUFRfQ0FSRFNbaWRdO1xuICAgIHRoaXMuY29uY2VwdENhcmRFbC5kYXRhc2V0LmFjY2VudCA9IGNhcmQuYWNjZW50O1xuICAgIHRoaXMuY29uY2VwdEJhZGdlLnRleHRDb250ZW50ID0gY2FyZC5iYWRnZTtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGNhcmQudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0U3VtbWFyeS50ZXh0Q29udGVudCA9IGNhcmQuc3VtbWFyeTtcbiAgICB0aGlzLmNvbmNlcHRGYWN0LnRleHRDb250ZW50ID0gY2FyZC5rZXlGYWN0O1xuICAgIHRoaXMuY29uY2VwdFRpcC50ZXh0Q29udGVudCA9IGNhcmQudGlwO1xuICAgIHRoaXMuY29uY2VwdE92ZXJsYXkuaGlkZGVuID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgaGlkZUNvbmNlcHRQb3B1cCgpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRPdmVybGF5LmhpZGRlbiA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgc2hvd091dGNvbWUoc2ltOiBTaW1TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHN1bW1hcnkgPSBidWlsZE91dGNvbWVTdW1tYXJ5KHNpbSk7XG4gICAgdGhpcy5vdXRjb21lQ2FyZEVsLmRhdGFzZXQuYWNjZW50ID0gc3VtbWFyeS5hY2NlbnQ7XG4gICAgdGhpcy5vdXRjb21lQmFkZ2UudGV4dENvbnRlbnQgPSBzdW1tYXJ5LmJhZGdlO1xuICAgIHRoaXMub3V0Y29tZVRpdGxlLnRleHRDb250ZW50ID0gc3VtbWFyeS50aXRsZTtcbiAgICB0aGlzLm91dGNvbWVIZWFkbGluZS50ZXh0Q29udGVudCA9IHN1bW1hcnkuaGVhZGxpbmU7XG4gICAgdGhpcy5vdXRjb21lU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzdW1tYXJ5LnNjb3JlfWA7XG5cbiAgICB0aGlzLm91dGNvbWVTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwib3V0Y29tZS1zdGF0XCI+PHNwYW4+WWVhcjwvc3Bhbj48c3Ryb25nPiR7TWF0aC5mbG9vcihzaW0ueWVhcil9PC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwib3V0Y29tZS1zdGF0XCI+PHNwYW4+VGVtcDwvc3Bhbj48c3Ryb25nPiske3NpbS50ZW1wQW5vbWFseS50b0ZpeGVkKDIpfVx1MDBCMEM8L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJvdXRjb21lLXN0YXRcIj48c3Bhbj5PY2VhbiBwSDwvc3Bhbj48c3Ryb25nPiR7c2ltLm9jZWFuUGgudG9GaXhlZCgyKX08L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJvdXRjb21lLXN0YXRcIj48c3Bhbj5Nb25zb29uPC9zcGFuPjxzdHJvbmc+JHtNYXRoLnJvdW5kKHNpbS5tb25zb29uU3RhYmlsaXR5KX0lPC9zdHJvbmc+PC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMub3V0Y29tZVRha2Vhd2F5cy5pbm5lckhUTUwgPSBzdW1tYXJ5LnRha2Vhd2F5cy5tYXAoKHQpID0+IGA8bGk+JHt0fTwvbGk+YCkuam9pbignJyk7XG4gICAgdGhpcy5vdXRjb21lT3ZlcmxheS5oaWRkZW4gPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRHbG9zc2FyeU9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gb3BlbjtcbiAgICB0aGlzLmdsb3NzYXJ5T3ZlcmxheS5oaWRkZW4gPSAhb3BlbjtcbiAgfVxuXG4gIHB1YmxpYyBpc0dsb3NzYXJ5T3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5nbG9zc2FyeU9wZW47XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTXV0ZUljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBtdXRlZCA/ICdVbm11dGUgYXVkaW8nIDogJ011dGUgYXVkaW8nKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJTaW0oc2ltOiBTaW1TdGF0ZSwgcGF1c2VkOiBib29sZWFuLCBzcGVlZE11bHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFRpbWVsaW5lXG4gICAgY29uc3QgeWVhckludCA9IE1hdGguZmxvb3Ioc2ltLnllYXIpO1xuICAgIHRoaXMueWVhclRleHQudGV4dENvbnRlbnQgPSBgJHt5ZWFySW50fWA7XG4gICAgY29uc3QgcHJvZ3Jlc3NQY3QgPSAoKHNpbS55ZWFyIC0gU1RBUlRfWUVBUikgLyAoRU5EX1lFQVIgLSBTVEFSVF9ZRUFSKSkgKiAxMDA7XG4gICAgdGhpcy55ZWFyQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcHJvZ3Jlc3NQY3QpKX0lYDtcblxuICAgIHRoaXMucGxheVBhdXNlQnRuLnRleHRDb250ZW50ID0gcGF1c2VkID8gJ1x1MjVCNiBQbGF5JyA6ICdcdTIzRjggUGF1c2UnO1xuICAgIHRoaXMuc3BlZWRCdG4udGV4dENvbnRlbnQgPSBgJHtzcGVlZE11bHR9XHUwMEQ3YDtcblxuICAgIC8vIDQgTGl2ZSBHYXVnZXMgKyBTZW1hbnRpYyBTdGF0dXMgQ29sb3JpbmdcbiAgICB0aGlzLnRlbXBWYWwudGV4dENvbnRlbnQgPSBgKyR7c2ltLnRlbXBBbm9tYWx5LnRvRml4ZWQoMil9XHUwMEIwQ2A7XG4gICAgdGhpcy50ZW1wQ2FyZC5kYXRhc2V0LnN0YXR1cyA9XG4gICAgICBzaW0udGVtcEFub21hbHkgPj0gMi40NSA/ICdkYW5nZXInIDogc2ltLnRlbXBBbm9tYWx5ID49IDEuODUgPyAnd2FybicgOiAnb2snO1xuXG4gICAgdGhpcy5waFZhbC50ZXh0Q29udGVudCA9IHNpbS5vY2VhblBoLnRvRml4ZWQoMik7XG4gICAgdGhpcy5waENhcmQuZGF0YXNldC5zdGF0dXMgPVxuICAgICAgc2ltLm9jZWFuUGggPD0gNy44OCA/ICdkYW5nZXInIDogc2ltLm9jZWFuUGggPD0gNy45NiA/ICd3YXJuJyA6ICdvayc7XG5cbiAgICB0aGlzLm1vbnNvb25WYWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHNpbS5tb25zb29uU3RhYmlsaXR5KX0lYDtcbiAgICB0aGlzLm1vbnNvb25DYXJkLmRhdGFzZXQuc3RhdHVzID1cbiAgICAgIHNpbS5tb25zb29uU3RhYmlsaXR5IDw9IDUyID8gJ2RhbmdlcicgOiBzaW0ubW9uc29vblN0YWJpbGl0eSA8PSA3NCA/ICd3YXJuJyA6ICdvayc7XG5cbiAgICB0aGlzLmZ1bmRpbmdWYWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHNpbS5mdW5kaW5nKX0lYDtcbiAgICB0aGlzLmZ1bmRpbmdDYXJkLmRhdGFzZXQuc3RhdHVzID1cbiAgICAgIHNpbS5mdW5kaW5nIDw9IDIyIHx8IHNpbS5mdW5kaW5nSGFsdGVkID8gJ2RhbmdlcicgOiBzaW0uZnVuZGluZyA8PSA0NSA/ICd3YXJuJyA6ICdvayc7XG5cbiAgICAvLyBTbGlkZXJzICYgdmFsdWVzXG4gICAgY29uc3QgZW1Sb3VuZGVkID0gTWF0aC5yb3VuZChzaW0uZW1pc3Npb25zQ3V0cyk7XG4gICAgY29uc3QgYWVSb3VuZGVkID0gTWF0aC5yb3VuZChzaW0uYWVyb3NvbExldmVsKTtcbiAgICBpZiAoTnVtYmVyKHRoaXMuZW1pc3Npb25zU2xpZGVyLnZhbHVlKSAhPT0gZW1Sb3VuZGVkKSB7XG4gICAgICB0aGlzLmVtaXNzaW9uc1NsaWRlci52YWx1ZSA9IFN0cmluZyhlbVJvdW5kZWQpO1xuICAgIH1cbiAgICB0aGlzLmVtaXNzaW9uc1ZhbC50ZXh0Q29udGVudCA9IGAke2VtUm91bmRlZH0lYDtcblxuICAgIGlmIChOdW1iZXIodGhpcy5hZXJvc29sU2xpZGVyLnZhbHVlKSAhPT0gYWVSb3VuZGVkKSB7XG4gICAgICB0aGlzLmFlcm9zb2xTbGlkZXIudmFsdWUgPSBTdHJpbmcoYWVSb3VuZGVkKTtcbiAgICB9XG4gICAgdGhpcy5hZXJvc29sVmFsLnRleHRDb250ZW50ID0gYCR7YWVSb3VuZGVkfSVgO1xuICAgIHRoaXMuYWVyb3NvbFNsaWRlci5kaXNhYmxlZCA9IHNpbS5mdW5kaW5nSGFsdGVkO1xuICAgIHRoaXMuYWVyb3NvbFBsdXMuZGlzYWJsZWQgPSBzaW0uZnVuZGluZ0hhbHRlZDtcbiAgICB0aGlzLmFlcm9zb2xNaW51cy5kaXNhYmxlZCA9IHNpbS5mdW5kaW5nSGFsdGVkO1xuICAgIHRoaXMuYWVyb3NvbExvY2tOb3RlLmhpZGRlbiA9ICFzaW0uZnVuZGluZ0hhbHRlZDtcblxuICAgIC8vIEFuaW1hdGVkIEJhbGFuY2UgU2NhbGUgRnVsY3J1bSBCZWFtIFRpbHRcbiAgICAvLyBQb3NpdGl2ZSBhbmdsZSB0aWx0cyByaWdodCAoQWVyb3NvbCBoZWF2eSk7IE5lZ2F0aXZlIGFuZ2xlIHRpbHRzIGxlZnQgKEVtaXNzaW9ucyBDdXRzIGxlYWQpXG4gICAgY29uc3QgdGlsdERlZyA9IE1hdGgubWF4KC0xOCwgTWF0aC5taW4oMTgsIChzaW0uYWVyb3NvbExldmVsIC0gc2ltLmVtaXNzaW9uc0N1dHMpICogMC4yMikpO1xuICAgIHRoaXMuc2NhbGVCZWFtR3JvdXAuc2V0QXR0cmlidXRlKCd0cmFuc2Zvcm0nLCBgcm90YXRlKCR7dGlsdERlZy50b0ZpeGVkKDEpfSA3MCAyOClgKTtcblxuICAgIGlmIChzaW0uZnVuZGluZ0hhbHRlZCkge1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQudGV4dENvbnRlbnQgPSAnRlVORElORyBIQUxUISc7XG4gICAgICB0aGlzLnNjYWxlU3RhdHVzVGV4dC5kYXRhc2V0LnRvbmUgPSAnZGFuZ2VyJztcbiAgICB9IGVsc2UgaWYgKHNpbS5lbWlzc2lvbnNDdXRzID49IDc1ICYmIHNpbS5hZXJvc29sTGV2ZWwgPD0gMTUpIHtcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXNUZXh0LnRleHRDb250ZW50ID0gJ0NMRUFOIExBTkRJTkcnO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuZGF0YXNldC50b25lID0gJ29rJztcbiAgICB9IGVsc2UgaWYgKHNpbS5hZXJvc29sTGV2ZWwgPiBzaW0uZW1pc3Npb25zQ3V0cyArIDE1KSB7XG4gICAgICB0aGlzLnNjYWxlU3RhdHVzVGV4dC50ZXh0Q29udGVudCA9ICdTSElFTEQgSEVBVlknO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuZGF0YXNldC50b25lID0gJ3dhcm4nO1xuICAgIH0gZWxzZSBpZiAoc2ltLmFlcm9zb2xMZXZlbCA+PSAxMiAmJiBzaW0uZW1pc3Npb25zQ3V0cyA+PSA0NSkge1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQudGV4dENvbnRlbnQgPSAnVEVNUCBCUklER0UnO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuZGF0YXNldC50b25lID0gJ2N5YW4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjYWxlU3RhdHVzVGV4dC50ZXh0Q29udGVudCA9ICdCQUxBTkNJTkcnO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuZGF0YXNldC50b25lID0gJ25ldXRyYWwnO1xuICAgIH1cblxuICAgIC8vIExpdmUgVGVybWluYXRpb24gU2hvY2sgYWxlcnQgYmFubmVyXG4gICAgY29uc3Qgc2hvd1Nob2NrID0gc2ltLnRlcm1pbmF0aW9uU2hvY2tJbnRlbnNpdHkgPj0gMC4yNSAmJiBzaW0ub3V0Y29tZSA9PT0gJ25vbmUnO1xuICAgIHRoaXMuc2hvY2tCYW5uZXIuaGlkZGVuID0gIXNob3dTaG9jaztcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FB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
