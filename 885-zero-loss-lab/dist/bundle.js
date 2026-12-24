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

  // ../tmp/pf-build-phaser-shim-6WPQ1i/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-6WPQ1i/phaser-global-shim.cjs"(exports, module) {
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
  var LabAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muted: initialMuted,
        muteStorageKey: "zero_loss_lab_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          lab_bgm: "assets/audio/lab_bgm.mp3",
          cryo_hiss: "assets/audio/cryo_hiss.wav",
          mag_hum: "assets/audio/mag_hum.wav",
          levitate_lock: "assets/audio/levitate_lock.wav",
          quench_alarm: "assets/audio/quench_alarm.wav",
          check_stamp: "assets/audio/check_stamp.wav",
          publish_fanfare: "assets/audio/publish_fanfare.wav",
          ui_click: "assets/audio/ui_click.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      try {
        this.manager.unlock();
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm("lab_bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      } catch {
      }
    }
    playSfx(key, opts) {
      try {
        this.manager.playSfx(key, opts);
      } catch {
      }
    }
    toggleMute() {
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    setMuted(muted) {
      this.manager.setMuted(muted);
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LabScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    onSceneReady;
    bgImage;
    rigGraphics;
    fluxGraphics;
    particleGraphics;
    fxGraphics;
    puckSprite;
    carriageSprite;
    rigLabelText;
    chamberHintText;
    tools = [];
    electrons = [];
    fxParticles = [];
    // Cached layout geometry
    cx = 640;
    cy = 360;
    rigW = 360;
    rigH = 260;
    chamberY = 360;
    puckBaseY = 395;
    railY = 315;
    unitScale = 1;
    elapsed = 0;
    hissCooldown = 0;
    constructor() {
      super({ key: "LabScene" });
    }
    bindSystems(sim, audio, onSceneReady) {
      this.sim = sim;
      this.audio = audio;
      this.onSceneReady = onSceneReady;
    }
    preload() {
      this.load.image("lab_bg", "assets/backgrounds/lab_bg.png");
      this.load.image("maglev_carriage", "assets/sprites/maglev_carriage.png");
      this.load.image("superconductor_puck", "assets/sprites/superconductor_puck.png");
      this.load.image("cryo_nozzle", "assets/sprites/cryo_nozzle.png");
      this.load.image("flux_probe", "assets/sprites/flux_probe.png");
      this.load.image("thermal_stabilizer", "assets/sprites/thermal_stabilizer.png");
    }
    create() {
      this.elapsed = 0;
      this.fxParticles = [];
      this.tools = [];
      this.electrons = [];
      for (let i = 0; i < 16; i++) {
        const lane = i % 4 * 0.52 - 0.78;
        this.electrons.push({
          x: i / 16 * 2 - 1,
          y: lane,
          vx: 0.45 + i % 3 * 0.14,
          vy: (i % 2 === 0 ? 1 : -1) * 0.3,
          lane
        });
      }
      this.bgImage = this.add.image(0, 0, "lab_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.rigGraphics = this.add.graphics().setDepth(2);
      this.fluxGraphics = this.add.graphics().setDepth(4);
      this.particleGraphics = this.add.graphics().setDepth(5);
      this.puckSprite = this.add.image(0, 0, "superconductor_puck").setOrigin(0.5, 0.5).setDepth(3);
      this.carriageSprite = this.add.image(0, 0, "maglev_carriage").setOrigin(0.5, 0.5).setDepth(6);
      this.fxGraphics = this.add.graphics().setDepth(9);
      this.rigLabelText = this.add.text(0, 0, "CRYOGENIC MEISSNER CHAMBER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#88e8ff",
        letterSpacing: 1.5
      }).setOrigin(0.5, 0.5).setDepth(7);
      this.chamberHintText = this.add.text(0, 0, "DRAG TOOLS HERE OR USE SLIDERS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: "#6fb5d9"
      }).setOrigin(0.5, 0.5).setDepth(7);
      this.createDragTool("cryo", "cryo_nozzle", "CRYO NOZZLE");
      this.createDragTool("flux", "flux_probe", "FLUX PROBE");
      this.createDragTool("stabilizer", "thermal_stabilizer", "STABILIZER");
      this.input.on("dragstart", (_pointer, obj) => {
        const entry = this.tools.find((t) => t.sprite === obj);
        if (!entry) return;
        entry.dragging = true;
        entry.sprite.setDepth(12);
        this.audio?.unlockAndStartBgm();
        this.audio?.playSfx("ui_click", { volume: 0.45 });
      });
      this.input.on("drag", (_pointer, obj, dragX, dragY) => {
        const entry = this.tools.find((t) => t.sprite === obj);
        if (!entry) return;
        entry.sprite.setPosition(dragX, dragY);
        entry.label.setPosition(dragX, dragY + 42 * this.unitScale);
      });
      this.input.on("dragend", (_pointer, obj) => {
        const entry = this.tools.find((t) => t.sprite === obj);
        if (!entry) return;
        entry.dragging = false;
        entry.sprite.setDepth(8);
        this.sim?.setDragTool("none", 0);
        this.tweens.add({
          targets: entry.sprite,
          x: entry.dockX,
          y: entry.dockY,
          duration: 240,
          ease: "Back.easeOut"
        });
        this.tweens.add({
          targets: entry.label,
          x: entry.dockX,
          y: entry.dockY + 40 * this.unitScale,
          duration: 240,
          ease: "Back.easeOut"
        });
      });
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.onSceneReady?.();
    }
    createDragTool(kind, texture, caption) {
      const sprite = this.add.image(0, 0, texture).setOrigin(0.5, 0.5).setDepth(8);
      sprite.setInteractive({ useHandCursor: true, draggable: true });
      const label = this.add.text(0, 0, caption, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#c9f4ff",
        stroke: "#041024",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(8);
      this.tools.push({
        kind,
        sprite,
        label,
        dockX: 0,
        dockY: 0,
        dragging: false
      });
    }
    layoutScene(width, height) {
      const w = Math.max(320, width);
      const h = Math.max(320, height);
      const isPortrait = h > w * 1.05;
      const isCompact = w < 720;
      if (this.bgImage) {
        const scaleX = w / 2048;
        const scaleY = h / 1024;
        const bgScale = Math.max(scaleX, scaleY);
        this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      }
      this.cx = w * 0.5;
      this.cy = isPortrait ? h * 0.56 : h * 0.47;
      const availW = isCompact ? w * 0.88 : Math.max(300, w - 540);
      const availH = isPortrait ? h * 0.34 : Math.max(220, h - 245);
      this.unitScale = Math.min(1.15, Math.max(0.58, Math.min(availW / 440, availH / 310)));
      this.rigW = 360 * this.unitScale;
      this.rigH = 230 * this.unitScale;
      this.chamberY = this.cy - 10 * this.unitScale;
      this.puckBaseY = this.chamberY + 34 * this.unitScale;
      this.railY = this.chamberY - 36 * this.unitScale;
      this.puckSprite.setPosition(this.cx, this.puckBaseY).setScale(0.36 * this.unitScale);
      this.carriageSprite.setPosition(this.cx, this.railY).setScale(0.32 * this.unitScale);
      this.rigLabelText.setPosition(this.cx, this.chamberY - this.rigH * 0.5 - 14 * this.unitScale).setFontSize(`${Math.max(10, Math.round(12 * this.unitScale))}px`);
      this.chamberHintText.setPosition(this.cx, this.chamberY + this.rigH * 0.5 + 16 * this.unitScale).setFontSize(`${Math.max(9, Math.round(11 * this.unitScale))}px`);
      const toolScale = 0.25 * this.unitScale;
      const dockPositions = isCompact ? [
        { x: this.cx - 112 * this.unitScale, y: this.chamberY + this.rigH * 0.5 + 52 * this.unitScale },
        { x: this.cx, y: this.chamberY + this.rigH * 0.5 + 52 * this.unitScale },
        { x: this.cx + 112 * this.unitScale, y: this.chamberY + this.rigH * 0.5 + 52 * this.unitScale }
      ] : [
        { x: this.cx - this.rigW * 0.5 - 64 * this.unitScale, y: this.chamberY - 40 * this.unitScale },
        { x: this.cx - this.rigW * 0.5 - 64 * this.unitScale, y: this.chamberY + 58 * this.unitScale },
        { x: this.cx + this.rigW * 0.5 + 64 * this.unitScale, y: this.chamberY + 10 * this.unitScale }
      ];
      this.tools.forEach((t, idx) => {
        const pos = dockPositions[idx];
        t.dockX = pos.x;
        t.dockY = pos.y;
        const scaleMul = t.kind === "cryo" ? 0.85 : 1;
        t.sprite.setScale(toolScale * scaleMul);
        if (!t.dragging) {
          t.sprite.setPosition(pos.x, pos.y);
          t.label.setPosition(pos.x, pos.y + 40 * this.unitScale);
        }
        t.label.setFontSize(`${Math.max(9, Math.round(11 * this.unitScale))}px`);
      });
    }
    spawnQuenchBurst() {
      for (let i = 0; i < 36; i++) {
        const angle = Math.PI * 2 * i / 36 + Math.random() * 0.3;
        const speed = 70 + Math.random() * 190;
        this.fxParticles.push({
          x: this.cx + (Math.random() - 0.5) * 40,
          y: this.puckBaseY - 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          size: 3 + Math.random() * 4,
          color: i % 2 === 0 ? 16734842 : 16760399
        });
      }
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.elapsed += dt;
      if (this.hissCooldown > 0) this.hissCooldown -= dt;
      this.updateDraggedTools(dt);
      this.sim.step(dt);
      this.updatePuckAndCarriage();
      this.drawRigFrame();
      this.drawMagneticFluxLines();
      this.drawParticleChamber(dt);
      this.drawFxParticles(dt);
    }
    updateDraggedTools(dt) {
      const active = this.tools.find((t) => t.dragging);
      if (!active) {
        if (this.sim.state.activeDragTool !== "none") {
          this.sim.setDragTool("none", 0);
        }
        return;
      }
      const dx = active.sprite.x - this.cx;
      const dy = active.sprite.y - this.chamberY;
      const dist = Math.hypot(dx, dy);
      const maxRadius = this.rigW * 0.65;
      if (dist < maxRadius) {
        const intensity = Math.max(0.15, Math.min(1, 1 - dist / maxRadius + 0.2));
        this.sim.setDragTool(active.kind, intensity);
        if (Math.random() < dt * 28) {
          const color = active.kind === "cryo" ? 9107711 : active.kind === "flux" ? 3902463 : 3470760;
          this.fxParticles.push({
            x: active.sprite.x + (Math.random() - 0.5) * 18,
            y: active.sprite.y + (Math.random() - 0.5) * 18,
            vx: (this.cx - active.sprite.x) * 1.4 + (Math.random() - 0.5) * 40,
            vy: (this.puckBaseY - active.sprite.y) * 1.4 + (Math.random() - 0.5) * 40,
            life: 0,
            maxLife: 0.35 + Math.random() * 0.2,
            size: 3 + Math.random() * 3,
            color
          });
        }
        if (this.hissCooldown <= 0) {
          this.hissCooldown = 0.42;
          if (active.kind === "cryo") this.audio?.playSfx("cryo_hiss", { volume: 0.35 });
          else if (active.kind === "flux") this.audio?.playSfx("mag_hum", { volume: 0.32 });
        }
      } else {
        this.sim.setDragTool("none", 0);
      }
    }
    updatePuckAndCarriage() {
      const s = this.sim.state;
      const mat = this.sim.getMaterial();
      if (s.isSuperconducting) {
        this.puckSprite.setTint(10222335);
      } else if (s.temperatureK < 150) {
        this.puckSprite.setTint(13430527);
      } else {
        this.puckSprite.clearTint();
      }
      const maxLift = 44 * this.unitScale;
      const hoverBob = s.isSuperconducting ? Math.sin(this.elapsed * 4.2) * 3.5 * this.unitScale : 0;
      const liftY = s.levitationHeight * maxLift + hoverBob;
      const glideRange = 54 * this.unitScale;
      const carriageX = this.cx + s.carriageXOffset * glideRange;
      const carriageY = this.railY - liftY;
      this.carriageSprite.setPosition(carriageX, carriageY);
      if (!mat.isTrueSuperconductor && s.levitationHeight > 0.05) {
        this.carriageSprite.setRotation(0.11 + Math.sin(this.elapsed * 7) * 0.03);
      } else if (s.isSuperconducting) {
        this.carriageSprite.setRotation(Math.sin(this.elapsed * 2.4) * 0.015);
      } else {
        this.carriageSprite.setRotation(0);
      }
    }
    drawRigFrame() {
      const g = this.rigGraphics;
      g.clear();
      const s = this.sim.state;
      const left = this.cx - this.rigW * 0.5;
      const top = this.chamberY - this.rigH * 0.5;
      const r = 14 * this.unitScale;
      const tierColor = s.rigTier === 3 ? 3732223 : s.rigTier === 2 ? 5089023 : 2850047;
      const chamberGlowAlpha = s.isSuperconducting ? 0.24 : 0.1;
      g.fillStyle(398121, 0.86);
      g.fillRoundedRect(left, top, this.rigW, this.rigH, r);
      g.fillStyle(s.isSuperconducting ? 2025727 : tierColor, chamberGlowAlpha);
      g.fillRoundedRect(left + 6, top + 6, this.rigW - 12, this.rigH - 12, r * 0.75);
      const frostAmount = Math.max(0, Math.min(1, (165 - s.temperatureK) / 110));
      if (frostAmount > 0.05) {
        g.fillStyle(12384767, frostAmount * 0.22);
        g.fillRoundedRect(left + 8, top + 8, this.rigW - 16, 18 * this.unitScale, 6);
        g.fillRoundedRect(left + 8, top + this.rigH - 26 * this.unitScale, this.rigW - 16, 18 * this.unitScale, 6);
      }
      g.lineStyle(2.5, s.isSuperconducting ? 3732223 : 3968511, 0.9);
      g.strokeRoundedRect(left, top, this.rigW, this.rigH, r);
      const coilW = 16 * this.unitScale;
      const coilH = this.rigH * 0.62;
      const coilY = this.chamberY - coilH * 0.5;
      g.fillStyle(1190743, 1);
      g.fillRoundedRect(left - coilW * 0.6, coilY, coilW, coilH, 4);
      g.fillRoundedRect(left + this.rigW - coilW * 0.4, coilY, coilW, coilH, 4);
      g.lineStyle(1.5, 3732223, 0.75);
      g.strokeRoundedRect(left - coilW * 0.6, coilY, coilW, coilH, 4);
      g.strokeRoundedRect(left + this.rigW - coilW * 0.4, coilY, coilW, coilH, 4);
      const trackY = this.railY + 18 * this.unitScale;
      g.lineStyle(3, 2850047, 0.7);
      g.lineBetween(left + 20 * this.unitScale, trackY, left + this.rigW - 20 * this.unitScale, trackY);
      if (s.levitationHeight > 0.25) {
        const cushionAlpha = s.isSuperconducting ? 0.55 * s.levitationHeight : 0.18;
        g.fillStyle(3732223, cushionAlpha);
        g.fillEllipse(
          this.carriageSprite.x,
          this.carriageSprite.y + 24 * this.unitScale,
          118 * this.unitScale * s.levitationHeight,
          14 * this.unitScale
        );
      }
      if (s.activeDragTool !== "none") {
        const ringColor = s.activeDragTool === "cryo" ? 3732223 : s.activeDragTool === "flux" ? 5089023 : 3470760;
        g.lineStyle(2, ringColor, 0.45 + 0.3 * Math.sin(this.elapsed * 8));
        g.strokeCircle(this.cx, this.chamberY, 82 * this.unitScale);
      }
      if (s.stabilizePulse > 0) {
        const rad = (45 + (1 - s.stabilizePulse) * 85) * this.unitScale;
        g.lineStyle(3, 3470760, s.stabilizePulse * 0.85);
        g.strokeCircle(this.cx, this.puckBaseY, rad);
      }
      if (s.coolingValve > 5 && Math.random() < s.coolingValve / 100 * 0.7) {
        this.fxParticles.push({
          x: this.cx + (Math.random() - 0.5) * 48 * this.unitScale,
          y: top + 12 * this.unitScale,
          vx: (Math.random() - 0.5) * 26,
          vy: 55 + Math.random() * 55,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.3,
          size: 3 + Math.random() * 4,
          color: s.coolant === "LHe" ? 11794175 : 5957887
        });
      }
      this.drawOscilloscope(g, left + this.rigW - 104 * this.unitScale, top + 12 * this.unitScale, 92 * this.unitScale, 46 * this.unitScale);
      this.tools.forEach((t) => {
        g.fillStyle(596278, 0.82);
        g.fillCircle(t.dockX, t.dockY, 32 * this.unitScale);
        g.lineStyle(1.5, t.dragging ? 3732223 : 2850047, t.dragging ? 0.95 : 0.45);
        g.strokeCircle(t.dockX, t.dockY, 32 * this.unitScale);
      });
    }
    drawOscilloscope(g, x, y, w, h) {
      g.fillStyle(199708, 0.86);
      g.fillRoundedRect(x, y, w, h, 5);
      g.lineStyle(1, 3732223, 0.45);
      g.strokeRoundedRect(x, y, w, h, 5);
      g.lineStyle(1, 2850047, 0.22);
      g.lineBetween(x + 4, y + h * 0.5, x + w - 4, y + h * 0.5);
      g.lineBetween(x + w * 0.5, y + 3, x + w * 0.5, y + h - 3);
      const mat = this.sim.getMaterial();
      const s = this.sim.state;
      if (mat.isTrueSuperconductor) {
        const tcX = x + 4 + (mat.tcK - 4) / 291 * (w - 8);
        g.lineStyle(1.2, 3470760, 0.55);
        g.lineBetween(tcX, y + 3, tcX, y + h - 3);
      }
      const hist = this.sim.resistanceHistory;
      if (hist.length >= 2) {
        g.lineStyle(1.8, s.isSuperconducting ? 3470760 : 3732223, 0.95);
        g.beginPath();
        for (let i = 0; i < hist.length; i++) {
          const pt = hist[i];
          const px = x + 4 + (pt.t - 4) / 291 * (w - 8);
          const py = y + h - 4 - Math.min(1, pt.r / Math.max(1, mat.baseResistanceOhm)) * (h - 8);
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
      }
      const curX = x + 4 + (s.temperatureK - 4) / 291 * (w - 8);
      const curY = y + h - 4 - Math.min(1, s.resistanceOhm / Math.max(1, mat.baseResistanceOhm)) * (h - 8);
      g.fillStyle(s.isSuperconducting ? 3470760 : 3732223, 1);
      g.fillCircle(curX, curY, 2.8);
    }
    drawMagneticFluxLines() {
      const g = this.fluxGraphics;
      g.clear();
      const s = this.sim.state;
      if (s.magneticFieldT < 0.15) return;
      const rig = this.sim.getRig();
      const fieldNorm = Math.min(1, s.magneticFieldT / Math.max(4, rig.maxFieldT * 0.7));
      const lineCount = 9;
      const spanX = this.rigW * 0.72;
      const topY = this.chamberY - this.rigH * 0.44;
      const botY = this.chamberY + this.rigH * 0.34;
      const puckR = 52 * this.unitScale;
      const expulsion = s.isSuperconducting ? 1 : 0;
      const lineColor = s.isSuperconducting ? 3732223 : 4951807;
      const alpha = 0.25 + fieldNorm * 0.65;
      g.lineStyle(1.8 + fieldNorm * 1.1, lineColor, alpha);
      for (let i = 0; i < lineCount; i++) {
        const frac = i / (lineCount - 1) - 0.5;
        const baseX = this.cx + frac * spanX;
        const steps = 16;
        g.beginPath();
        for (let st = 0; st <= steps; st++) {
          const u = st / steps;
          const py = topY + u * (botY - topY);
          const dy = py - this.puckBaseY;
          const dx0 = baseX - this.cx;
          const dist = Math.hypot(dx0, dy);
          let px = baseX;
          if (expulsion > 0.01 && dist < puckR * 2.1) {
            const push = Math.exp(-(dy * dy) / (puckR * puckR * 0.9)) * expulsion;
            const sign = dx0 >= 0 ? 1 : -1;
            const targetOut = Math.max(Math.abs(dx0), puckR * 1.12);
            px = this.cx + sign * (Math.abs(dx0) + (targetOut - Math.abs(dx0)) * push);
          }
          px += Math.sin(u * Math.PI * 2 - this.elapsed * 4.5 + i) * 1.8 * fieldNorm;
          if (st === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
      }
    }
    drawParticleChamber(dt) {
      const g = this.particleGraphics;
      g.clear();
      const s = this.sim.state;
      const boxW = this.rigW * 0.54;
      const boxH = 38 * this.unitScale;
      const boxX = this.cx - boxW * 0.5;
      const boxY = this.chamberY + this.rigH * 0.5 - boxH - 8 * this.unitScale;
      g.fillStyle(199450, 0.9);
      g.fillRoundedRect(boxX, boxY, boxW, boxH, 6);
      g.lineStyle(1, s.isSuperconducting ? 3470760 : 2850047, 0.7);
      g.strokeRoundedRect(boxX, boxY, boxW, boxH, 6);
      const cols = 7;
      const rows = 2;
      const tempJitter = s.temperatureK / 295 * 2.2 * this.unitScale;
      g.fillStyle(2643599, 0.65);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ix = boxX + (c + 0.5) / cols * boxW + Math.sin(this.elapsed * 18 + c * 3 + r) * tempJitter;
          const iy = boxY + (r + 0.5) / rows * boxH + Math.cos(this.elapsed * 15 + c + r * 5) * tempJitter;
          g.fillCircle(ix, iy, 2.2 * this.unitScale);
        }
      }
      for (let i = 0; i < this.electrons.length; i++) {
        const e = this.electrons[i];
        if (s.isSuperconducting) {
          const pairIdx = Math.floor(i / 2);
          const isSecond = i % 2 === 1;
          const lead = this.electrons[pairIdx * 2];
          if (!isSecond) {
            e.x += 0.95 * dt;
            if (e.x > 1) e.x = -1;
            e.y += (e.lane - e.y) * Math.min(1, dt * 8);
          } else {
            e.x = lead.x - 0.12;
            if (e.x < -1) e.x += 2;
            e.y = lead.y;
          }
          const px = boxX + (e.x + 1) * 0.5 * boxW;
          const py = boxY + (e.y + 1) * 0.5 * boxH;
          g.fillStyle(3732223, 0.95);
          g.fillCircle(px, py, 2.8 * this.unitScale);
          if (isSecond && Math.abs(lead.x - e.x) < 0.3) {
            const lx = boxX + (lead.x + 1) * 0.5 * boxW;
            const ly = boxY + (lead.y + 1) * 0.5 * boxH;
            g.lineStyle(1.4, 3470760, 0.85);
            g.lineBetween(px, py, lx, ly);
          }
        } else {
          const speedMul = 0.4 + s.temperatureK / 295 * 1.1;
          e.x += e.vx * speedMul * dt;
          e.y += e.vy * speedMul * dt;
          if (Math.random() < dt * 3.5 * speedMul) {
            e.vy = (Math.random() - 0.5) * 1.6;
            e.vx = 0.25 + Math.random() * 0.7;
          }
          if (e.x > 1) e.x = -1;
          if (e.y > 0.88) {
            e.y = 0.88;
            e.vy = -Math.abs(e.vy);
          } else if (e.y < -0.88) {
            e.y = -0.88;
            e.vy = Math.abs(e.vy);
          }
          const px = boxX + (e.x + 1) * 0.5 * boxW;
          const py = boxY + (e.y + 1) * 0.5 * boxH;
          g.fillStyle(16752451, 0.9);
          g.fillCircle(px, py, 2.4 * this.unitScale);
        }
      }
    }
    drawFxParticles(dt) {
      const g = this.fxGraphics;
      g.clear();
      for (let i = this.fxParticles.length - 1; i >= 0; i--) {
        const p = this.fxParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.fxParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        g.fillStyle(p.color, alpha * 0.85);
        g.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
      }
      if (this.sim.state.quenchFlash > 0.01) {
        g.fillStyle(16726876, this.sim.state.quenchFlash * 0.36);
        g.fillRect(0, 0, this.scale.width, this.scale.height);
      }
    }
  };

  // src/data/materials.ts
  var RIGS = [
    {
      tier: 1,
      name: "Benchtop Cryo-Rig Mk.I",
      shortName: "Benchtop Cryo",
      maxFieldT: 10,
      coolingPower: 1,
      stabilityBonus: 1,
      requiredPublished: 0,
      description: "Starter university cryostat with Liquid Nitrogen (77 K) and Liquid Helium (4 K) ports and a 10 Tesla electromagnet.",
      realWorldNote: "Similar to benchtop cryostats used in university physics labs to demonstrate YBCO levitation."
    },
    {
      tier: 2,
      name: "MRI-Grade Super-Rig Mk.II",
      shortName: "MRI-Grade Rig",
      maxFieldT: 16,
      coolingPower: 1.35,
      stabilityBonus: 1.35,
      requiredPublished: 2,
      description: "High-field 16 Tesla hospital-grade cryostat with precision vapor-shield cooling. Unlocks BSCCO Power Ribbon testing.",
      realWorldNote: "Modern hospital MRI scanners rely on superconducting coils cooled in liquid helium to create steady multi-Tesla fields."
    },
    {
      tier: 3,
      name: "Fusion-Grade Tokamak Rig Mk.III",
      shortName: "Fusion-Grade Rig",
      maxFieldT: 25,
      coolingPower: 1.7,
      stabilityBonus: 1.75,
      requiredPublished: 4,
      description: "Extreme 25 Tesla research magnet bay with active quench-damping coils. Unlocks REBCO Fusion Tape testing.",
      realWorldNote: "Compact fusion reactors use high-temperature superconducting REBCO tapes to confine super-hot plasma in 20+ Tesla fields."
    }
  ];
  var MATERIALS = [
    {
      id: "ybco",
      name: "YBCO Ceramic",
      formula: "YBa\u2082Cu\u2083O\u2087",
      tcK: 92,
      hcT: 16,
      baseResistanceOhm: 48,
      isTrueSuperconductor: true,
      costRp: 0,
      rewardRp: 75,
      requiredRigTier: 1,
      coolingSensitivity: 1,
      description: 'A famous "high-temperature" ceramic superconductor that works above the 77 K boiling point of affordable Liquid Nitrogen!',
      realWorldUse: "Used in maglev prototypes, fault-current limiters, and high-efficiency power cables.",
      claimNote: "Standard baseline material. Cool below 92 K with LN\u2082 and apply 1.5\u20134.5 T."
    },
    {
      id: "lk999",
      name: 'Viral "Room-Temp" Crystal',
      formula: "Cu-Pb-Apatite (Claim)",
      tcK: 295,
      hcT: 5,
      baseResistanceOhm: 62,
      minFakeResistanceOhm: 14.2,
      isTrueSuperconductor: false,
      isHypedClaim: true,
      costRp: 60,
      rewardRp: 95,
      requiredRigTier: 1,
      coolingSensitivity: 0.85,
      description: "A viral preprint claims this crystal superconducts at room temperature! Test it carefully\u2014does resistance actually reach 0.000 \u03A9?",
      realWorldUse: "Real science demands independent replication. Partial diamagnetic tilting can look like levitation without true zero resistance!",
      claimNote: "Hyped Claim! Test cooling below 80 K & field \u2265 2.0 T to gather evidence and debunk."
    },
    {
      id: "nbti",
      name: "Niobium-Titanium",
      formula: "NbTi Alloy",
      tcK: 9.8,
      hcT: 10.5,
      baseResistanceOhm: 34,
      isTrueSuperconductor: true,
      costRp: 70,
      rewardRp: 100,
      requiredRigTier: 1,
      coolingSensitivity: 1.25,
      description: "The flexible metal workhorse of superconducting magnets\u2014but it requires Liquid Helium (4 K) to cross its 9.8 K boundary!",
      realWorldUse: "Powers almost every hospital MRI machine and particle accelerator dipole magnet on Earth.",
      claimNote: "Switch coolant to LHe (4 K) and cool gently below 9.8 K to avoid thermal shock."
    },
    {
      id: "mgb2",
      name: "Magnesium Diboride",
      formula: "MgB\u2082",
      tcK: 39,
      hcT: 9.5,
      baseResistanceOhm: 40,
      isTrueSuperconductor: true,
      costRp: 95,
      rewardRp: 120,
      requiredRigTier: 1,
      coolingSensitivity: 1.15,
      description: "An affordable, lightweight two-element compound that transitions at 39 K\u2014bridgeable with compact helium cryocoolers.",
      realWorldUse: "Promising for next-generation helium-free MRI scanners and superconducting wind-turbine generators.",
      claimNote: "Requires LHe (4 K) coolant to dip below 39 K while balancing thermal stability."
    },
    {
      id: "bscco",
      name: "BSCCO Power Ribbon",
      formula: "Bi\u2082Sr\u2082Ca\u2082Cu\u2083O\u2081\u2080",
      tcK: 108,
      hcT: 15,
      baseResistanceOhm: 52,
      isTrueSuperconductor: true,
      costRp: 130,
      rewardRp: 160,
      requiredRigTier: 2,
      coolingSensitivity: 1.2,
      description: "Silver-sheathed high-temperature tape capable of carrying massive zero-loss currents across city power grids.",
      realWorldUse: "Installed in real urban underground superconducting power cables carrying 5\xD7 more power than copper.",
      claimNote: "Requires MRI-Grade Rig. High Tc (108 K) and high 15 T critical field ceiling."
    },
    {
      id: "rebco",
      name: "REBCO Fusion Tape",
      formula: "ReBa\u2082Cu\u2083O\u2087",
      tcK: 93,
      hcT: 23,
      baseResistanceOhm: 58,
      isTrueSuperconductor: true,
      costRp: 180,
      rewardRp: 240,
      requiredRigTier: 3,
      coolingSensitivity: 1.35,
      description: "Ultra-high-field rare-earth coated conductor engineered to stay superconducting inside colossal 20+ Tesla fusion magnets.",
      realWorldUse: "The breakthrough tape making compact, clean nuclear fusion power plants possible.",
      claimNote: "Requires Fusion-Grade Rig. Extreme 23 T magnetic tolerance\u2014watch quench limits!"
    }
  ];
  function getMaterialById(id) {
    return MATERIALS.find((m) => m.id === id) ?? MATERIALS[0];
  }
  function getRigByTier(tier) {
    return RIGS.find((r) => r.tier === tier) ?? RIGS[0];
  }

  // src/simulation.ts
  function createEmptyChecklist() {
    return {
      zeroResistanceTimer: 0,
      zeroResistancePassed: false,
      meissnerTimer: 0,
      meissnerPassed: false,
      stabilityTimer: 0,
      stabilityPassed: false,
      testedColdEnough: false,
      testedHighField: false,
      readyToSubmit: false
    };
  }
  var LabSimulation = class {
    state;
    resistanceHistory = [];
    historyTimer = 0;
    callbacks;
    constructor(initialRigTier = 1, callbacks = {}) {
      this.callbacks = callbacks;
      this.state = {
        screen: "title",
        materialId: "ybco",
        rigTier: initialRigTier,
        coolant: "LN2",
        coolingValve: 0,
        targetFieldT: 0,
        temperatureK: 295,
        magneticFieldT: 0,
        currentHcT: 0,
        resistanceOhm: 48,
        thermalStability: 100,
        isSuperconducting: false,
        levitationHeight: 0,
        carriageXOffset: 0,
        carriageVelocity: 0.42,
        quenchFlash: 0,
        quenchCount: 0,
        stabilizePulse: 0,
        activeDragTool: "none",
        dragToolIntensity: 0,
        checklist: createEmptyChecklist()
      };
    }
    getMaterial() {
      return getMaterialById(this.state.materialId);
    }
    getRig() {
      return getRigByTier(this.state.rigTier);
    }
    setRigTier(tier) {
      this.state.rigTier = tier;
      const rig = this.getRig();
      if (this.state.targetFieldT > rig.maxFieldT) {
        this.state.targetFieldT = rig.maxFieldT;
      }
    }
    selectMaterial(materialId) {
      this.state.materialId = materialId;
      this.resetChamber(false);
    }
    setCoolant(coolant) {
      this.state.coolant = coolant;
    }
    setCoolingValve(value) {
      this.state.coolingValve = Math.max(0, Math.min(100, value));
    }
    setTargetField(tesla) {
      const rig = this.getRig();
      this.state.targetFieldT = Math.max(0, Math.min(rig.maxFieldT, tesla));
    }
    setDragTool(tool, intensity) {
      this.state.activeDragTool = tool;
      this.state.dragToolIntensity = Math.max(0, Math.min(1, intensity));
    }
    triggerStabilizePulse() {
      const rig = this.getRig();
      this.state.thermalStability = Math.min(100, this.state.thermalStability + 26 * rig.stabilityBonus);
      this.state.stabilizePulse = 1;
    }
    resetChamber(isQuench = false) {
      const mat = this.getMaterial();
      this.state.temperatureK = 295;
      this.state.magneticFieldT = 0;
      this.state.targetFieldT = 0;
      this.state.coolingValve = 0;
      this.state.currentHcT = 0;
      this.state.resistanceOhm = mat.baseResistanceOhm;
      this.state.thermalStability = 100;
      this.state.isSuperconducting = false;
      this.state.levitationHeight = 0;
      this.state.carriageXOffset = 0;
      this.state.checklist = createEmptyChecklist();
      this.resistanceHistory = [{ t: 295, r: mat.baseResistanceOhm }];
      if (isQuench) {
        this.state.quenchFlash = 1;
        this.state.quenchCount += 1;
      }
    }
    step(dt) {
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      if (clampedDt <= 0) return;
      const s = this.state;
      const mat = this.getMaterial();
      const rig = this.getRig();
      if (s.quenchFlash > 0) s.quenchFlash = Math.max(0, s.quenchFlash - clampedDt * 1.6);
      if (s.stabilizePulse > 0) s.stabilizePulse = Math.max(0, s.stabilizePulse - clampedDt * 2.2);
      const dragCryoBoost = s.activeDragTool === "cryo" ? s.dragToolIntensity * 85 : 0;
      const effectiveValve = Math.min(115, s.coolingValve + dragCryoBoost);
      const coolantFloor = s.coolant === "LN2" ? 77 : 4;
      let desiredField = s.targetFieldT;
      if (s.activeDragTool === "flux") {
        desiredField = Math.min(rig.maxFieldT, Math.max(desiredField, s.dragToolIntensity * rig.maxFieldT * 0.85));
      }
      const fieldDiff = desiredField - s.magneticFieldT;
      s.magneticFieldT += fieldDiff * Math.min(1, clampedDt * 4.5);
      if (Math.abs(fieldDiff) < 0.01) s.magneticFieldT = desiredField;
      const ambientHeatLeak = (295 - s.temperatureK) * 0.045;
      const eddyHeating = !s.isSuperconducting ? s.magneticFieldT * 0.75 : 0;
      let coolingDelta = 0;
      if (effectiveValve > 0 && s.temperatureK > coolantFloor) {
        const tempSpan = Math.max(6, s.temperatureK - coolantFloor);
        coolingDelta = effectiveValve / 100 * 58 * rig.coolingPower * Math.min(1.25, tempSpan / 40 + 0.35);
      }
      s.temperatureK += (ambientHeatLeak + eddyHeating - coolingDelta) * clampedDt;
      s.temperatureK = Math.max(coolantFloor, Math.min(295, s.temperatureK));
      let hcT = 0;
      if (mat.isTrueSuperconductor && s.temperatureK < mat.tcK) {
        const ratio = s.temperatureK / mat.tcK;
        hcT = mat.hcT * Math.max(0, 1 - ratio * ratio);
      }
      s.currentHcT = hcT;
      const wasSuper = s.isSuperconducting;
      let stabilityChange = 4.5 * rig.stabilityBonus;
      if (effectiveValve > 85) {
        const shock = (effectiveValve - 85) / 15 * 14 * mat.coolingSensitivity / rig.stabilityBonus;
        stabilityChange -= shock;
      }
      if (mat.isTrueSuperconductor && s.temperatureK < mat.tcK) {
        if (hcT > 0.2 && s.magneticFieldT > hcT * 0.82) {
          const margin = (s.magneticFieldT - hcT * 0.82) / Math.max(0.5, hcT * 0.18);
          stabilityChange -= Math.min(35, margin * 24) / rig.stabilityBonus;
        }
      } else if (s.magneticFieldT > 5) {
        stabilityChange -= (s.magneticFieldT - 5) * 2.2 / rig.stabilityBonus;
      }
      if (s.activeDragTool === "stabilizer") {
        stabilityChange += 38 * s.dragToolIntensity * rig.stabilityBonus;
      }
      s.thermalStability = Math.max(0, Math.min(100, s.thermalStability + stabilityChange * clampedDt));
      if (s.screen === "playing") {
        if (s.thermalStability <= 0.1) {
          this.resetChamber(true);
          this.callbacks.onQuench?.(
            "Thermal stability collapsed! Try lowering Cryo Valve Flow below 80% or using the Thermal Stabilizer tool so the sample cools smoothly.",
            mat
          );
          return;
        }
        if (wasSuper && s.magneticFieldT >= 2 && (s.temperatureK >= mat.tcK || s.magneticFieldT > hcT * 1.03)) {
          const reason = s.temperatureK >= mat.tcK ? `Temperature warmed past Tc (${mat.tcK} K) while carrying ${s.magneticFieldT.toFixed(1)} T! Keep steady cryo flow so heat leak never breaks the superconducting state.` : `Magnetic field exceeded the critical boundary Hc (${hcT.toFixed(1)} T) at ${s.temperatureK.toFixed(0)} K! Cool further below Tc before pushing higher Tesla fields.`;
          this.resetChamber(true);
          this.callbacks.onQuench?.(reason, mat);
          return;
        }
      }
      if (mat.isTrueSuperconductor && s.temperatureK < mat.tcK && s.magneticFieldT <= hcT) {
        s.isSuperconducting = true;
        s.resistanceOhm = 0;
      } else {
        s.isSuperconducting = false;
        if (mat.isTrueSuperconductor) {
          const norm = Math.max(0, (s.temperatureK - mat.tcK) / Math.max(1, 295 - mat.tcK));
          s.resistanceOhm = Math.max(1.2, mat.baseResistanceOhm * (0.25 + 0.75 * norm));
        } else {
          const minR = mat.minFakeResistanceOhm ?? 14.2;
          const norm = Math.max(0, (s.temperatureK - 4) / 291);
          s.resistanceOhm = minR + (mat.baseResistanceOhm - minR) * Math.pow(norm, 0.85);
        }
      }
      if (!wasSuper && s.isSuperconducting && s.screen === "playing") {
        this.callbacks.onEnterSuperconducting?.(mat);
      }
      let targetLev = 0;
      if (s.isSuperconducting && s.magneticFieldT >= 0.8) {
        targetLev = Math.min(1, 0.45 + s.magneticFieldT / Math.max(3.5, mat.hcT * 0.6) * 0.55);
      } else if (!mat.isTrueSuperconductor && s.magneticFieldT >= 1.5) {
        targetLev = 0.16;
      }
      s.levitationHeight += (targetLev - s.levitationHeight) * Math.min(1, clampedDt * 5);
      if (s.isSuperconducting && s.levitationHeight > 0.4) {
        s.carriageXOffset += s.carriageVelocity * clampedDt;
        if (s.carriageXOffset > 1) {
          s.carriageXOffset = 1;
          s.carriageVelocity = -Math.abs(s.carriageVelocity);
        } else if (s.carriageXOffset < -1) {
          s.carriageXOffset = -1;
          s.carriageVelocity = Math.abs(s.carriageVelocity);
        }
      } else {
        s.carriageXOffset += (0 - s.carriageXOffset) * Math.min(1, clampedDt * 3.5);
      }
      this.historyTimer += clampedDt;
      if (this.historyTimer >= 0.12) {
        this.historyTimer = 0;
        const last = this.resistanceHistory[this.resistanceHistory.length - 1];
        if (!last || Math.abs(last.t - s.temperatureK) > 1.5 || Math.abs(last.r - s.resistanceOhm) > 0.8) {
          this.resistanceHistory.push({ t: s.temperatureK, r: s.resistanceOhm });
          if (this.resistanceHistory.length > 90) {
            this.resistanceHistory.shift();
          }
        }
      }
      if (s.screen === "playing") {
        this.updateChecklist(clampedDt, mat);
      }
    }
    updateChecklist(dt, mat) {
      const s = this.state;
      const c = s.checklist;
      const wasReady = c.readyToSubmit;
      if (mat.isTrueSuperconductor) {
        if (!c.zeroResistancePassed) {
          if (s.isSuperconducting && s.resistanceOhm < 1e-3) {
            c.zeroResistanceTimer += dt;
            if (c.zeroResistanceTimer >= 1.4) {
              c.zeroResistancePassed = true;
              this.callbacks.onChecklistItemPassed?.("resist");
            }
          } else {
            c.zeroResistanceTimer = Math.max(0, c.zeroResistanceTimer - dt * 0.5);
          }
        }
        if (!c.meissnerPassed) {
          if (s.isSuperconducting && s.magneticFieldT >= 1.5 && s.levitationHeight >= 0.6) {
            c.meissnerTimer += dt;
            if (c.meissnerTimer >= 1.4) {
              c.meissnerPassed = true;
              this.callbacks.onChecklistItemPassed?.("meissner");
            }
          } else {
            c.meissnerTimer = Math.max(0, c.meissnerTimer - dt * 0.5);
          }
        }
        if (!c.stabilityPassed) {
          if (s.isSuperconducting && s.thermalStability >= 70) {
            c.stabilityTimer += dt;
            if (c.stabilityTimer >= 1.4) {
              c.stabilityPassed = true;
              this.callbacks.onChecklistItemPassed?.("stability");
            }
          } else {
            c.stabilityTimer = Math.max(0, c.stabilityTimer - dt * 0.5);
          }
        }
        c.readyToSubmit = c.zeroResistancePassed && c.meissnerPassed && c.stabilityPassed;
      } else {
        if (!c.testedColdEnough) {
          if (s.temperatureK <= 82) {
            c.zeroResistanceTimer += dt;
            if (c.zeroResistanceTimer >= 1.1) {
              c.testedColdEnough = true;
              this.callbacks.onChecklistItemPassed?.("resist");
            }
          }
        }
        if (!c.testedHighField) {
          if (s.magneticFieldT >= 2 && s.temperatureK <= 140) {
            c.meissnerTimer += dt;
            if (c.meissnerTimer >= 1.1) {
              c.testedHighField = true;
              this.callbacks.onChecklistItemPassed?.("meissner");
            }
          }
        }
        if (!c.stabilityPassed && c.testedColdEnough && c.testedHighField && s.thermalStability >= 70) {
          c.stabilityPassed = true;
          this.callbacks.onChecklistItemPassed?.("stability");
        }
        c.readyToSubmit = c.testedColdEnough && c.testedHighField;
      }
      if (!wasReady && c.readyToSubmit) {
        this.callbacks.onChecklistReady?.(mat);
      }
    }
  };

  // src/storage.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    researchPoints: 0,
    unlockedMaterials: ["ybco"],
    completedMaterials: [],
    publishedCount: 0,
    rigTier: 1,
    seenConcepts: [],
    tutorialStep: 0,
    muted: false
  };
  var SAVE_KEY = "zero_loss_lab_save_v1";
  async function loadLabSave() {
    try {
      const raw = await loadState(SAVE_KEY, null);
      if (!raw || typeof raw !== "object") {
        return structuredClone(DEFAULT_SAVE);
      }
      const unlocked = Array.isArray(raw.unlockedMaterials) && raw.unlockedMaterials.length > 0 ? Array.from(/* @__PURE__ */ new Set(["ybco", ...raw.unlockedMaterials.filter((x) => typeof x === "string")])) : [...DEFAULT_SAVE.unlockedMaterials];
      const completed = Array.isArray(raw.completedMaterials) ? Array.from(new Set(raw.completedMaterials.filter((x) => typeof x === "string"))) : [];
      const seen = Array.isArray(raw.seenConcepts) ? Array.from(new Set(raw.seenConcepts.filter((x) => typeof x === "string"))) : [];
      return {
        schemaVersion: 1,
        researchPoints: Number.isFinite(raw.researchPoints) ? Math.max(0, Math.floor(raw.researchPoints)) : 0,
        unlockedMaterials: unlocked,
        completedMaterials: completed,
        publishedCount: Number.isFinite(raw.publishedCount) ? Math.max(0, Math.floor(raw.publishedCount)) : 0,
        rigTier: Number.isFinite(raw.rigTier) ? Math.min(3, Math.max(1, Math.floor(raw.rigTier))) : 1,
        seenConcepts: seen,
        tutorialStep: Number.isFinite(raw.tutorialStep) ? Math.min(3, Math.max(0, Math.floor(raw.tutorialStep))) : 0,
        muted: Boolean(raw.muted)
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  async function saveLabState(data) {
    try {
      await saveState(SAVE_KEY, data);
    } catch {
    }
  }
  function startLabAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), { intervalMs: 12e3, key: SAVE_KEY });
  }

  // src/data/concepts.ts
  var CONCEPTS = {
    critical_temp: {
      id: "critical_temp",
      title: "Critical Temperature (Tc)",
      plainSummary: 'Every real superconductor has a tipping point called its Critical Temperature (Tc). Above Tc, tiny vibrating atoms bump into moving electrons, creating electrical resistance and wasted heat. Below Tc, electrons team up into smooth "Cooper Pairs" and glide with literally 0.000 Ohms of resistance!',
      realWorldConnection: "Real-World Link: Liquid Nitrogen (77 K, about -196\xB0C) is as cheap as milk, while Liquid Helium (4 K) is rare and expensive. Finding superconductors with a higher Tc makes zero-loss power grids affordable!"
    },
    meissner: {
      id: "meissner",
      title: "The Meissner Effect & Maglev",
      plainSummary: "When a superconductor drops below Tc inside a magnetic field, it actively pushes magnetic field lines out of its interior! That magnetic push\u2014called the Meissner Effect\u2014creates a frictionless cushion that locks a Maglev carriage floating in mid-air.",
      realWorldConnection: "Real-World Link: Superconducting Maglev trains in Japan float above their guideways with zero wheel friction, gliding quietly at over 500 km/h (310 mph)!"
    },
    quench: {
      id: "quench",
      title: "Thermal Overload (Quench!)",
      plainSummary: 'If a superconductor gets too warm (above Tc), faces too strong a magnetic field (above Hc), or cools so violently that thermal stability crashes, it suddenly snaps back to normal resistance. All that stored magnetic energy flashes into heat\u2014a "Quench!"',
      realWorldConnection: "Real-World Link: Hospital MRI machines and fusion magnets have dedicated quench-protection vents and steady cooling rates so a sudden warm spot never damages the coils."
    },
    skepticism: {
      id: "skepticism",
      title: "Scientific Replication & Hype",
      plainSummary: 'Big headlines sometimes claim a "room-temperature superconductor" has been discovered\u2014which would change the world overnight! Before celebrating, physicists run a strict Replication Checklist: does resistance truly drop to 0.000 \u03A9, and does the sample show full Meissner levitation? Partial magnetic tilting is NOT enough.',
      realWorldConnection: "Real-World Link: Independent labs around the world test viral claims step by step. Debunking a false claim is a huge win for science\u2014it keeps research focused on real breakthroughs!"
    },
    peer_review: {
      id: "peer_review",
      title: "Peer Review & Journal Publication",
      plainSummary: "Once you replicate experiments cleanly, other scientists review your measurements and methods. Publishing peer-reviewed findings proves your lab can be trusted\u2014unlocking funding for stronger MRI-Grade and Fusion-Grade magnetic rigs!",
      realWorldConnection: "Real-World Link: Peer review is how modern physics builds reliable knowledge\u2014every Nobel-winning superconductor discovery passed independent replication first."
    },
    coolants: {
      id: "coolants",
      title: "Liquid Nitrogen vs. Liquid Helium",
      plainSummary: "Liquid Nitrogen (LN\u2082) chills samples down to 77 Kelvin\u2014cold enough for ceramic superconductors like YBCO. Metallic alloys like Niobium-Titanium need Liquid Helium (LHe), which reaches an ultra-frigid 4 Kelvin (just 4 degrees above absolute zero!).",
      realWorldConnection: "Real-World Link: Cooling cost is the biggest hurdle to zero-loss power lines. Engineers pick the warmest coolant that still keeps their wire safely below Tc."
    }
  };
  var CONCEPT_LIST = Object.values(CONCEPTS);

  // src/ui/hud.ts
  var HudController = class {
    sim;
    audio;
    save;
    callbacks;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    hudSampleName = document.getElementById("hud-sample-name");
    hudRigName = document.getElementById("hud-rig-name");
    hudRp = document.getElementById("hud-rp");
    hudJournalBadge = document.getElementById("hud-journal-badge");
    hudTcTarget = document.getElementById("hud-tc-target");
    valTemp = document.getElementById("val-temp");
    barTemp = document.getElementById("bar-temp");
    markerTc = document.getElementById("marker-tc");
    valField = document.getElementById("val-field");
    barField = document.getElementById("bar-field");
    markerHc = document.getElementById("marker-hc");
    valResist = document.getElementById("val-resist");
    barResist = document.getElementById("bar-resist");
    valStability = document.getElementById("val-stability");
    barStability = document.getElementById("bar-stability");
    hudPhaseBadge = document.getElementById("hud-phase-badge");
    hudCheckCount = document.getElementById("hud-check-count");
    chkResist = document.getElementById("chk-resist");
    chkResistBox = document.getElementById("chk-resist-box");
    chkResistSub = document.getElementById("chk-resist-sub");
    chkMeissner = document.getElementById("chk-meissner");
    chkMeissnerBox = document.getElementById("chk-meissner-box");
    chkMeissnerSub = document.getElementById("chk-meissner-sub");
    chkStability = document.getElementById("chk-stability");
    chkStabilityBox = document.getElementById("chk-stability-box");
    chkStabilitySub = document.getElementById("chk-stability-sub");
    btnSubmitClaim = document.getElementById("btn-submit-claim");
    btnLn2 = document.getElementById("btn-ln2");
    btnLhe = document.getElementById("btn-lhe");
    lblCoolantFloor = document.getElementById("lbl-coolant-floor");
    sliderCool = document.getElementById("slider-cool");
    lblCoolRate = document.getElementById("lbl-cool-rate");
    sliderField = document.getElementById("slider-field");
    lblMagField = document.getElementById("lbl-mag-field");
    btnStabilize = document.getElementById("btn-stabilize");
    btnResetChamber = document.getElementById("btn-reset-chamber");
    btnDatabase = document.getElementById("btn-database");
    btnJournal = document.getElementById("btn-journal");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    assistantBanner = document.getElementById("assistant-banner");
    assistantTag = document.getElementById("assistant-tag");
    assistantText = document.getElementById("assistant-text");
    btnAssistantDismiss = document.getElementById("btn-assistant-dismiss");
    modalConcept = document.getElementById("modal-concept");
    conceptTitle = document.getElementById("concept-title");
    conceptPlain = document.getElementById("concept-plain");
    conceptRealworld = document.getElementById("concept-realworld");
    modalDatabase = document.getElementById("modal-database");
    dbGrid = document.getElementById("db-grid");
    modalJournal = document.getElementById("modal-journal");
    journalContent = document.getElementById("journal-content");
    modalGlossary = document.getElementById("modal-glossary");
    glossaryContent = document.getElementById("glossary-content");
    bannerAutoHideTimer = 0;
    constructor(sim, audio, save, callbacks) {
      this.sim = sim;
      this.audio = audio;
      this.save = save;
      this.callbacks = callbacks;
      this.bindEvents();
      this.renderGlossary();
      this.syncStaticUi();
    }
    enableStartButton() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Enter Lab";
    }
    hideTitleOverlay() {
      this.titleOverlay.classList.add("hidden");
      document.getElementById("hud-root")?.classList.remove("hidden-on-title");
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("ui_click");
        this.callbacks.onStartGame();
      });
      this.btnLn2.addEventListener("click", () => this.selectCoolant("LN2"));
      this.btnLhe.addEventListener("click", () => this.selectCoolant("LHe"));
      this.sliderCool.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        const val = Number(this.sliderCool.value);
        this.sim.setCoolingValve(val);
        this.lblCoolRate.textContent = `${val}%`;
        if (val > 15) this.audio.playSfx("cryo_hiss", { volume: 0.28, minGapMs: 320 });
      });
      this.sliderField.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        const val = Number(this.sliderField.value);
        this.sim.setTargetField(val);
        this.lblMagField.textContent = `${val.toFixed(1)} T`;
        if (val > 0.5) this.audio.playSfx("mag_hum", { volume: 0.26, minGapMs: 320 });
      });
      this.btnStabilize.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("check_stamp", { volume: 0.4 });
        this.sim.triggerStabilizePulse();
      });
      this.btnResetChamber.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.callbacks.onResetChamber();
        this.syncSlidersFromSim();
      });
      this.btnSubmitClaim.addEventListener("click", () => {
        this.handleSubmitFinding();
      });
      this.btnDatabase.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.renderDatabase();
        this.modalDatabase.classList.add("open");
      });
      document.getElementById("btn-db-close").addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.modalDatabase.classList.remove("open");
      });
      this.btnJournal.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.renderJournal();
        this.modalJournal.classList.add("open");
      });
      document.getElementById("btn-journal-close").addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.modalJournal.classList.remove("open");
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.modalGlossary.classList.add("open");
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.modalGlossary.classList.remove("open");
      });
      const closeConcept = () => {
        this.audio.playSfx("ui_click");
        this.modalConcept.classList.remove("open");
      };
      document.getElementById("btn-concept-close").addEventListener("click", closeConcept);
      document.getElementById("btn-concept-ok").addEventListener("click", closeConcept);
      this.btnAssistantDismiss.addEventListener("click", () => {
        this.audio.playSfx("ui_click");
        this.assistantBanner.classList.remove("visible");
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.save.muted = muted;
        this.btnMute.textContent = muted ? "SFX Off" : "SFX On";
        this.callbacks.onSaveChanged();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.state.screen !== "playing") return;
        if (e.code === "Space") {
          e.preventDefault();
          this.sim.triggerStabilizePulse();
          this.audio.playSfx("check_stamp", { volume: 0.35 });
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          this.sim.setCoolingValve(this.sim.state.coolingValve - 10);
          this.syncSlidersFromSim();
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          this.sim.setCoolingValve(this.sim.state.coolingValve + 10);
          this.syncSlidersFromSim();
        } else if (e.code === "ArrowUp" || e.code === "KeyW") {
          this.sim.setTargetField(this.sim.state.targetFieldT + 0.5);
          this.syncSlidersFromSim();
        } else if (e.code === "ArrowDown" || e.code === "KeyS") {
          this.sim.setTargetField(this.sim.state.targetFieldT - 0.5);
          this.syncSlidersFromSim();
        }
      });
    }
    selectCoolant(coolant) {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("ui_click");
      this.sim.setCoolant(coolant);
      this.btnLn2.classList.toggle("active", coolant === "LN2");
      this.btnLhe.classList.toggle("active", coolant === "LHe");
      this.lblCoolantFloor.textContent = coolant === "LN2" ? "Floor: 77 K" : "Floor: 4 K";
      if (coolant === "LHe") {
        this.maybeShowConcept("coolants");
      }
    }
    syncSlidersFromSim() {
      const s = this.sim.state;
      const rig = this.sim.getRig();
      this.sliderCool.value = String(Math.round(s.coolingValve));
      this.lblCoolRate.textContent = `${Math.round(s.coolingValve)}%`;
      this.sliderField.max = String(rig.maxFieldT);
      this.sliderField.value = s.targetFieldT.toFixed(1);
      this.lblMagField.textContent = `${s.targetFieldT.toFixed(1)} T`;
      this.btnLn2.classList.toggle("active", s.coolant === "LN2");
      this.btnLhe.classList.toggle("active", s.coolant === "LHe");
      this.lblCoolantFloor.textContent = s.coolant === "LN2" ? "Floor: 77 K" : "Floor: 4 K";
    }
    syncStaticUi() {
      const mat = this.sim.getMaterial();
      const rig = this.sim.getRig();
      this.hudSampleName.textContent = mat.name;
      this.hudRigName.textContent = rig.shortName;
      this.hudRp.textContent = `${this.save.researchPoints} RP`;
      this.hudTcTarget.textContent = mat.isTrueSuperconductor ? `Tc: ${mat.tcK} K` : "Claimed Tc: 295 K";
      this.btnMute.textContent = this.audio.isMuted() ? "SFX Off" : "SFX On";
      const nextRig = RIGS.find((r) => r.tier === this.save.rigTier + 1);
      const pendingToPublish = Math.max(0, this.save.completedMaterials.length - this.save.publishedCount);
      if (nextRig) {
        this.hudJournalBadge.textContent = `${this.save.publishedCount}/${nextRig.requiredPublished}`;
      } else {
        this.hudJournalBadge.textContent = `${this.save.publishedCount} Pub`;
      }
      this.hudJournalBadge.classList.toggle("pulse", pendingToPublish > 0);
      const tcPct = mat.isTrueSuperconductor ? (mat.tcK - 4) / 291 * 100 : 100;
      this.markerTc.style.left = `${Math.max(2, Math.min(98, tcPct))}%`;
      this.syncSlidersFromSim();
    }
    showAssistantMessage(tag, message, autoHideSec = 0) {
      this.assistantTag.textContent = tag;
      this.assistantText.textContent = message;
      this.assistantBanner.classList.add("visible");
      this.bannerAutoHideTimer = autoHideSec;
    }
    showTutorialStep() {
      if (this.save.tutorialStep === 0) {
        this.showAssistantMessage(
          "NOVA-7 \u2022 TUTORIAL 1/3",
          "Welcome to Zero-Loss Lab! Drag the Cryo Nozzle onto the chamber\u2014or slide Cryo Valve Flow to ~65%\u2014to cool YBCO Ceramic below 92 K."
        );
      } else if (this.save.tutorialStep === 1) {
        this.showAssistantMessage(
          "NOVA-7 \u2022 TUTORIAL 2/3",
          "Awesome! Resistance dropped to 0.000 \u03A9! Now slide Magnetic Field to ~3.0 T (or drag the Flux Probe) to trigger Meissner Levitation!"
        );
      } else if (this.save.tutorialStep === 2) {
        this.showAssistantMessage(
          "NOVA-7 \u2022 TUTORIAL 3/3",
          'Look at that frictionless Maglev glide! Hold steady until all 3 Replication Checklist boxes check off, then click "Verify & Log Finding"!'
        );
      }
    }
    maybeShowConcept(conceptId) {
      if (this.save.seenConcepts.includes(conceptId)) return;
      const entry = CONCEPTS[conceptId];
      if (!entry) return;
      this.save.seenConcepts.push(conceptId);
      this.callbacks.onSaveChanged();
      this.conceptTitle.textContent = entry.title;
      this.conceptPlain.textContent = entry.plainSummary;
      this.conceptRealworld.innerHTML = `<strong>Why It Matters:</strong> ${entry.realWorldConnection.replace("Real-World Link: ", "")}`;
      this.modalConcept.classList.add("open");
    }
    handleSubmitFinding() {
      const s = this.sim.state;
      const mat = this.sim.getMaterial();
      if (!s.checklist.readyToSubmit) return false;
      const firstTime = !this.save.completedMaterials.includes(mat.id);
      const reward = firstTime ? mat.rewardRp : Math.round(mat.rewardRp * 0.35);
      this.save.researchPoints += reward;
      if (firstTime) {
        this.save.completedMaterials.push(mat.id);
      }
      if (this.save.tutorialStep < 3) {
        this.save.tutorialStep = 3;
      }
      this.audio.playSfx("publish_fanfare", { volume: 0.6 });
      this.callbacks.onSaveChanged();
      this.syncStaticUi();
      if (mat.isHypedClaim) {
        this.showAssistantMessage(
          "NOVA-7 \u2022 CLAIM DEBUNKED!",
          `Great scientific rigor! You proved ${mat.name} never reaches 0.000 \u03A9 (+${reward} RP). Open Journal to publish your replication report!`,
          9
        );
      } else {
        this.showAssistantMessage(
          "NOVA-7 \u2022 FINDING LOGGED!",
          `Verified ${mat.name} superconductivity (+${reward} RP)! Open Database to order new compounds or Journal to publish for Peer Review.`,
          9
        );
      }
      if (this.save.completedMaterials.length >= 1) {
        this.maybeShowConcept("peer_review");
      }
      this.sim.resetChamber(false);
      this.syncSlidersFromSim();
      return true;
    }
    updateFrame(dt) {
      if (this.bannerAutoHideTimer > 0) {
        this.bannerAutoHideTimer -= dt;
        if (this.bannerAutoHideTimer <= 0) {
          this.assistantBanner.classList.remove("visible");
        }
      }
      const s = this.sim.state;
      const mat = this.sim.getMaterial();
      const rig = this.sim.getRig();
      if (s.screen === "playing" && this.save.tutorialStep === 0 && s.isSuperconducting) {
        this.save.tutorialStep = 1;
        this.callbacks.onSaveChanged();
        this.showTutorialStep();
      } else if (s.screen === "playing" && this.save.tutorialStep === 1 && s.isSuperconducting && s.magneticFieldT >= 1.5) {
        this.save.tutorialStep = 2;
        this.callbacks.onSaveChanged();
        this.showTutorialStep();
      }
      this.valTemp.textContent = `${s.temperatureK.toFixed(1)} K`;
      const tempPct = (s.temperatureK - 4) / 291 * 100;
      this.barTemp.style.width = `${Math.max(1, Math.min(100, tempPct))}%`;
      this.valField.textContent = `${s.magneticFieldT.toFixed(2)} T`;
      const fieldPct = s.magneticFieldT / rig.maxFieldT * 100;
      this.barField.style.width = `${Math.max(0, Math.min(100, fieldPct))}%`;
      const hcPct = Math.min(100, s.currentHcT / rig.maxFieldT * 100);
      this.markerHc.style.left = `${Math.max(1, Math.min(99, hcPct))}%`;
      this.markerHc.style.opacity = s.currentHcT > 0.1 ? "1" : "0.2";
      this.valResist.textContent = s.resistanceOhm < 1e-3 ? "0.000 \u03A9" : `${s.resistanceOhm.toFixed(1)} \u03A9`;
      this.valResist.className = s.resistanceOhm < 1e-3 ? "meter-val zero" : "meter-val";
      const resPct = Math.min(100, s.resistanceOhm / Math.max(1, mat.baseResistanceOhm) * 100);
      this.barResist.style.width = `${resPct}%`;
      this.valStability.textContent = `${Math.round(s.thermalStability)}%`;
      this.valStability.className = s.thermalStability < 30 ? "meter-val crit" : s.thermalStability < 65 ? "meter-val warn" : "meter-val";
      this.barStability.style.width = `${Math.round(s.thermalStability)}%`;
      if (s.thermalStability < 35) {
        this.hudPhaseBadge.textContent = "WARNING: THERMAL SHOCK RISK!";
        this.hudPhaseBadge.className = "phase-badge warning";
      } else if (s.isSuperconducting) {
        this.hudPhaseBadge.textContent = s.magneticFieldT >= 1.5 ? "MEISSNER LEVITATION LOCKED" : "SUPERCONDUCTING (0.000 \u03A9)";
        this.hudPhaseBadge.className = "phase-badge super";
      } else if (!mat.isTrueSuperconductor && s.temperatureK < 100) {
        this.hudPhaseBadge.textContent = "RESISTANCE PERSISTS (NON-SC)";
        this.hudPhaseBadge.className = "phase-badge warning";
      } else {
        this.hudPhaseBadge.textContent = "NORMAL CONDUCTING STATE";
        this.hudPhaseBadge.className = "phase-badge";
      }
      const c = s.checklist;
      if (mat.isTrueSuperconductor) {
        const doneCount = (c.zeroResistancePassed ? 1 : 0) + (c.meissnerPassed ? 1 : 0) + (c.stabilityPassed ? 1 : 0);
        this.hudCheckCount.textContent = `${doneCount}/3`;
        this.chkResist.className = c.zeroResistancePassed ? "check-item passed" : "check-item";
        this.chkResistBox.textContent = c.zeroResistancePassed ? "\u2713" : "";
        this.chkResistSub.textContent = c.zeroResistancePassed ? "Verified 0.000 \u03A9 Cooper-pair flow!" : `Cool below ${mat.tcK} K (${mat.tcK < 77 ? "use LHe 4 K" : "LN\u2082 or LHe"})`;
        this.chkMeissner.className = c.meissnerPassed ? "check-item passed" : "check-item";
        this.chkMeissnerBox.textContent = c.meissnerPassed ? "\u2713" : "";
        this.chkMeissnerSub.textContent = c.meissnerPassed ? "Flux expelled & carriage levitating!" : "Apply \u2265 1.5 T while superconducting";
        this.chkStability.className = c.stabilityPassed ? "check-item passed" : "check-item";
        this.chkStabilityBox.textContent = c.stabilityPassed ? "\u2713" : "";
        this.chkStabilitySub.textContent = c.stabilityPassed ? "Thermal stability confirmed \u2265 70%" : "Keep cooling smooth & stability \u2265 70%";
        this.btnSubmitClaim.disabled = !c.readyToSubmit;
        this.btnSubmitClaim.className = "btn btn-success";
        this.btnSubmitClaim.textContent = c.readyToSubmit ? "Verify & Log Finding" : "Complete Checklist";
      } else {
        const doneCount = (c.testedColdEnough ? 1 : 0) + (c.testedHighField ? 1 : 0) + (c.stabilityPassed ? 1 : 0);
        this.hudCheckCount.textContent = `${doneCount}/3`;
        this.chkResist.className = c.testedColdEnough ? "check-item failed-claim" : "check-item";
        this.chkResistBox.textContent = c.testedColdEnough ? "!" : "";
        this.chkResistSub.textContent = c.testedColdEnough ? `Failed! Resistance stayed \u2265 ${mat.minFakeResistanceOhm} \u03A9` : "Cool below 80 K to test 0.000 \u03A9 claim";
        this.chkMeissner.className = c.testedHighField ? "check-item failed-claim" : "check-item";
        this.chkMeissnerBox.textContent = c.testedHighField ? "!" : "";
        this.chkMeissnerSub.textContent = c.testedHighField ? "Failed! Weak diamagnetic tilt only" : "Apply \u2265 2.0 T to test Meissner lift";
        this.chkStability.className = c.stabilityPassed ? "check-item passed" : "check-item";
        this.chkStabilityBox.textContent = c.stabilityPassed ? "\u2713" : "";
        this.chkStabilitySub.textContent = c.stabilityPassed ? "Replication data cleanly recorded" : "Maintain \u2265 70% stability during test";
        this.btnSubmitClaim.disabled = !c.readyToSubmit;
        this.btnSubmitClaim.className = "btn btn-amber";
        this.btnSubmitClaim.textContent = c.readyToSubmit ? "Debunk Hyped Claim" : "Gather Evidence";
      }
    }
    renderDatabase() {
      this.dbGrid.innerHTML = "";
      for (const mat of MATERIALS) {
        const unlocked = this.save.unlockedMaterials.includes(mat.id);
        const completed = this.save.completedMaterials.includes(mat.id);
        const active = this.sim.state.materialId === mat.id;
        const rigLocked = this.save.rigTier < mat.requiredRigTier;
        const card = document.createElement("div");
        card.className = `db-card${active ? " active" : ""}${completed ? " verified" : ""}`;
        const chips = [
          `<span class="db-chip">${mat.isTrueSuperconductor ? `Tc: ${mat.tcK} K` : "Claimed: 295 K"}</span>`,
          `<span class="db-chip">Hc: ${mat.hcT} T</span>`,
          mat.isHypedClaim ? `<span class="db-chip hyped">Hyped Claim</span>` : "",
          completed ? `<span class="db-chip done">${mat.isHypedClaim ? "Debunked" : "Verified"}</span>` : ""
        ].join("");
        card.innerHTML = `
        <div class="db-card-head">
          <div>
            <div class="db-name">${mat.name}</div>
            <div class="db-formula">${mat.formula}</div>
          </div>
          <span class="db-chip" style="color: var(--amber);">+${mat.rewardRp} RP</span>
        </div>
        <div class="db-stats">${chips}</div>
        <div class="db-desc">${mat.description}</div>
      `;
        const actionBtn = document.createElement("button");
        actionBtn.className = active ? "btn" : unlocked ? "btn btn-primary" : "btn btn-amber";
        actionBtn.style.width = "100%";
        if (active) {
          actionBtn.textContent = "Loaded in Chamber";
          actionBtn.disabled = true;
        } else if (rigLocked) {
          const reqRig = getRigByTier(mat.requiredRigTier);
          actionBtn.textContent = `Needs ${reqRig.shortName}`;
          actionBtn.disabled = true;
        } else if (unlocked) {
          actionBtn.textContent = "Load into Chamber";
          actionBtn.addEventListener("click", () => {
            this.audio.playSfx("ui_click");
            this.sim.selectMaterial(mat.id);
            this.syncStaticUi();
            this.modalDatabase.classList.remove("open");
            if (mat.isHypedClaim) {
              this.maybeShowConcept("skepticism");
            } else if (mat.tcK < 77) {
              this.maybeShowConcept("coolants");
            }
            this.showAssistantMessage("NOVA-7 \u2022 SAMPLE LOADED", mat.claimNote, 7);
          });
        } else {
          const canAfford = this.save.researchPoints >= mat.costRp;
          actionBtn.textContent = `Order Formula (${mat.costRp} RP)`;
          actionBtn.disabled = !canAfford;
          actionBtn.addEventListener("click", () => {
            if (this.save.researchPoints < mat.costRp) return;
            this.save.researchPoints -= mat.costRp;
            this.save.unlockedMaterials.push(mat.id);
            this.sim.selectMaterial(mat.id);
            this.audio.playSfx("check_stamp");
            this.callbacks.onSaveChanged();
            this.syncStaticUi();
            this.modalDatabase.classList.remove("open");
            if (mat.isHypedClaim) {
              this.maybeShowConcept("skepticism");
            }
            this.showAssistantMessage("NOVA-7 \u2022 FORMULA DELIVERED", mat.claimNote, 7);
          });
        }
        card.appendChild(actionBtn);
        this.dbGrid.appendChild(card);
      }
    }
    renderJournal() {
      const unpublished = Math.max(0, this.save.completedMaterials.length - this.save.publishedCount);
      const verifiedList = this.save.completedMaterials.map((id) => {
        const m = getMaterialById(id);
        return `<span class="db-chip done">${m.name} (${m.isHypedClaim ? "Debunked" : "Verified"})</span>`;
      }).join(" ");
      this.journalContent.innerHTML = `
      <div class="db-card">
        <div class="db-card-head">
          <div class="db-name">Peer-Reviewed Publications</div>
          <span class="db-chip done">${this.save.publishedCount} Published</span>
        </div>
        <div class="db-desc">
          Completed lab replications ready for peer review: <strong style="color: var(--cyan);">${unpublished}</strong>
        </div>
        <div class="db-stats">${verifiedList || '<span class="db-chip">No logged findings yet</span>'}</div>
        <button class="btn btn-primary" id="btn-publish-paper" ${unpublished <= 0 ? "disabled" : ""}>
          ${unpublished > 0 ? `Publish ${unpublished} Finding${unpublished > 1 ? "s" : ""} to Journal` : "Verify or Debunk a Sample First"}
        </button>
      </div>
    `;
      const rigList = document.createElement("div");
      rigList.className = "db-grid";
      for (const rig of RIGS) {
        const unlocked = this.save.rigTier >= rig.tier;
        const card = document.createElement("div");
        card.className = `db-card${unlocked ? " verified" : ""}`;
        card.innerHTML = `
        <div class="db-card-head">
          <div class="db-name">${rig.name}</div>
          <span class="db-chip ${unlocked ? "done" : ""}">${unlocked ? "Unlocked" : `Need ${rig.requiredPublished} Pub`}</span>
        </div>
        <div class="db-stats">
          <span class="db-chip">Max Field: ${rig.maxFieldT} T</span>
          <span class="db-chip">Cooling: ${rig.coolingPower.toFixed(1)}\xD7</span>
        </div>
        <div class="db-desc">${rig.description}<br><em style="color: var(--cyan);">${rig.realWorldNote}</em></div>
      `;
        rigList.appendChild(card);
      }
      this.journalContent.appendChild(rigList);
      const publishBtn = document.getElementById("btn-publish-paper");
      publishBtn?.addEventListener("click", () => {
        if (unpublished <= 0) return;
        this.save.publishedCount += unpublished;
        let upgradedRigName = "";
        for (const rig of RIGS) {
          if (this.save.publishedCount >= rig.requiredPublished && this.save.rigTier < rig.tier) {
            this.save.rigTier = rig.tier;
            this.sim.setRigTier(rig.tier);
            upgradedRigName = rig.name;
          }
        }
        this.audio.playSfx("publish_fanfare", { volume: 0.75 });
        this.callbacks.onSaveChanged();
        this.syncStaticUi();
        this.renderJournal();
        if (upgradedRigName) {
          this.showAssistantMessage(
            "NOVA-7 \u2022 RIG UPGRADE UNLOCKED!",
            `Your peer-reviewed papers unlocked the ${upgradedRigName}! Higher Tesla fields and new materials are now available in the Database.`,
            9
          );
        }
      });
    }
    renderGlossary() {
      this.glossaryContent.innerHTML = CONCEPT_LIST.map(
        (c) => `
      <div class="db-card">
        <div class="db-name" style="color: var(--cyan);">${c.title}</div>
        <div class="db-desc" style="color: var(--text-main);">${c.plainSummary}</div>
        <div class="concept-realworld">${c.realWorldConnection}</div>
      </div>
    `
      ).join("");
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const save = await loadLabSave();
    const audio = new LabAudio(save.muted);
    void audio.init();
    let hud = null;
    let sceneRef = null;
    const sim = new LabSimulation(save.rigTier, {
      onEnterSuperconducting: (mat) => {
        audio.playSfx("levitate_lock", { volume: 0.65 });
        hud?.maybeShowConcept("critical_temp");
        if (mat.isTrueSuperconductor && sim.state.magneticFieldT >= 1.2) {
          hud?.maybeShowConcept("meissner");
        }
      },
      onQuench: (reason) => {
        audio.playSfx("quench_alarm", { volume: 0.72 });
        sceneRef?.spawnQuenchBurst();
        hud?.syncSlidersFromSim();
        hud?.maybeShowConcept("quench");
        hud?.showAssistantMessage("NOVA-7 \u2022 THERMAL OVERLOAD (QUENCH!)", reason, 9);
      },
      onChecklistItemPassed: (item) => {
        audio.playSfx("check_stamp", { volume: 0.55 });
        if (item === "meissner") {
          hud?.maybeShowConcept("meissner");
        }
      },
      onChecklistReady: (mat) => {
        audio.playSfx("levitate_lock", { volume: 0.6 });
        if (mat.isHypedClaim) {
          hud?.showAssistantMessage(
            "NOVA-7 \u2022 EVIDENCE READY",
            'You gathered full replication evidence! Click "Debunk Hyped Claim" in the Replication Checklist.',
            7
          );
        }
      }
    });
    const labScene = new LabScene();
    sceneRef = labScene;
    const persistSave = () => {
      void saveLabState({ ...save });
    };
    hud = new HudController(sim, audio, save, {
      onStartGame: () => {
        sim.state.screen = "playing";
        hud?.hideTitleOverlay();
        hud?.showTutorialStep();
        hud?.syncStaticUi();
      },
      onSaveChanged: persistSave,
      onResetChamber: () => {
        sim.resetChamber(false);
      }
    });
    labScene.bindSystems(sim, audio, () => {
      hud?.enableStartButton();
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#050d1c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [labScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    let lastTs = performance.now();
    const hudLoop = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1e3);
      lastTs = now;
      hud?.updateFrame(dt);
      requestAnimationFrame(hudLoop);
    };
    requestAnimationFrame(hudLoop);
    const stopAutoSave = startLabAutoSave(() => ({ ...save }));
    window.addEventListener("beforeunload", () => {
      stopAutoSave();
    });
    window.game = {
      get state() {
        const s = sim.state;
        return {
          screen: s.screen,
          score: save.researchPoints,
          lives: Math.max(0, Math.round(s.thermalStability)),
          player: {
            materialId: s.materialId,
            temperatureK: Number(s.temperatureK.toFixed(2)),
            magneticFieldT: Number(s.magneticFieldT.toFixed(2)),
            resistanceOhm: Number(s.resistanceOhm.toFixed(3)),
            thermalStability: Number(s.thermalStability.toFixed(1)),
            isSuperconducting: s.isSuperconducting,
            levitationHeight: Number(s.levitationHeight.toFixed(3)),
            rigTier: save.rigTier,
            publishedCount: save.publishedCount,
            tutorialStep: save.tutorialStep
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(stepDt);
        }
        hud?.updateFrame(0.016);
      },
      pause() {
        game.scene.pause("LabScene");
      },
      resume() {
        game.scene.resume("LabScene");
      },
      startLab() {
        sim.state.screen = "playing";
        hud?.hideTitleOverlay();
        hud?.showTutorialStep();
        hud?.syncStaticUi();
      },
      selectMaterial(id) {
        if (!save.unlockedMaterials.includes(id)) {
          save.unlockedMaterials.push(id);
        }
        sim.selectMaterial(id);
        hud?.syncStaticUi();
      },
      setCooling(valve, coolant) {
        if (coolant) hud?.selectCoolant(coolant);
        sim.setCoolingValve(valve);
        hud?.syncSlidersFromSim();
      },
      setField(tesla) {
        sim.setTargetField(tesla);
        hud?.syncSlidersFromSim();
      },
      submitFinding() {
        return hud?.handleSubmitFinding() ?? false;
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTZXUFExaS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9MYWJTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9tYXRlcmlhbHMudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL2RhdGEvY29uY2VwdHMudHMiLCAiLi4vc3JjL3VpL2h1ZC50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5pbXBvcnQgeyBMYWJTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZExhYlNhdmUsIHNhdmVMYWJTdGF0ZSwgc3RhcnRMYWJBdXRvU2F2ZSB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7IENvb2xhbnRUeXBlLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvaHVkJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgb2ZmbGluZSBDaGFrcmFQZXRjaCBmb250IGZpbmlzaGVzIGxvYWRpbmcgYmVmb3JlIGNhbnZhcyB0ZXh0IGRyYXdzXG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGdyYWNlZnVsbHlcbiAgfVxuXG4gIGNvbnN0IHNhdmU6IFNhdmVEYXRhID0gYXdhaXQgbG9hZExhYlNhdmUoKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgTGFiQXVkaW8oc2F2ZS5tdXRlZCk7XG4gIHZvaWQgYXVkaW8uaW5pdCgpO1xuXG4gIGxldCBodWQ6IEh1ZENvbnRyb2xsZXIgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNjZW5lUmVmOiBMYWJTY2VuZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBMYWJTaW11bGF0aW9uKHNhdmUucmlnVGllciwge1xuICAgIG9uRW50ZXJTdXBlcmNvbmR1Y3Rpbmc6IChtYXQpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2xldml0YXRlX2xvY2snLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIGh1ZD8ubWF5YmVTaG93Q29uY2VwdCgnY3JpdGljYWxfdGVtcCcpO1xuICAgICAgaWYgKG1hdC5pc1RydWVTdXBlcmNvbmR1Y3RvciAmJiBzaW0uc3RhdGUubWFnbmV0aWNGaWVsZFQgPj0gMS4yKSB7XG4gICAgICAgIGh1ZD8ubWF5YmVTaG93Q29uY2VwdCgnbWVpc3NuZXInKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uUXVlbmNoOiAocmVhc29uKSA9PiB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdxdWVuY2hfYWxhcm0nLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICAgIHNjZW5lUmVmPy5zcGF3blF1ZW5jaEJ1cnN0KCk7XG4gICAgICBodWQ/LnN5bmNTbGlkZXJzRnJvbVNpbSgpO1xuICAgICAgaHVkPy5tYXliZVNob3dDb25jZXB0KCdxdWVuY2gnKTtcbiAgICAgIGh1ZD8uc2hvd0Fzc2lzdGFudE1lc3NhZ2UoJ05PVkEtNyBcdTIwMjIgVEhFUk1BTCBPVkVSTE9BRCAoUVVFTkNIISknLCByZWFzb24sIDkpO1xuICAgIH0sXG4gICAgb25DaGVja2xpc3RJdGVtUGFzc2VkOiAoaXRlbSkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2hlY2tfc3RhbXAnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICAgIGlmIChpdGVtID09PSAnbWVpc3NuZXInKSB7XG4gICAgICAgIGh1ZD8ubWF5YmVTaG93Q29uY2VwdCgnbWVpc3NuZXInKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uQ2hlY2tsaXN0UmVhZHk6IChtYXQpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2xldml0YXRlX2xvY2snLCB7IHZvbHVtZTogMC42IH0pO1xuICAgICAgaWYgKG1hdC5pc0h5cGVkQ2xhaW0pIHtcbiAgICAgICAgaHVkPy5zaG93QXNzaXN0YW50TWVzc2FnZShcbiAgICAgICAgICAnTk9WQS03IFx1MjAyMiBFVklERU5DRSBSRUFEWScsXG4gICAgICAgICAgJ1lvdSBnYXRoZXJlZCBmdWxsIHJlcGxpY2F0aW9uIGV2aWRlbmNlISBDbGljayBcIkRlYnVuayBIeXBlZCBDbGFpbVwiIGluIHRoZSBSZXBsaWNhdGlvbiBDaGVja2xpc3QuJyxcbiAgICAgICAgICA3LFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGxhYlNjZW5lID0gbmV3IExhYlNjZW5lKCk7XG4gIHNjZW5lUmVmID0gbGFiU2NlbmU7XG5cbiAgY29uc3QgcGVyc2lzdFNhdmUgPSAoKSA9PiB7XG4gICAgdm9pZCBzYXZlTGFiU3RhdGUoeyAuLi5zYXZlIH0pO1xuICB9O1xuXG4gIGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHNpbSwgYXVkaW8sIHNhdmUsIHtcbiAgICBvblN0YXJ0R2FtZTogKCkgPT4ge1xuICAgICAgc2ltLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIGh1ZD8uaGlkZVRpdGxlT3ZlcmxheSgpO1xuICAgICAgaHVkPy5zaG93VHV0b3JpYWxTdGVwKCk7XG4gICAgICBodWQ/LnN5bmNTdGF0aWNVaSgpO1xuICAgIH0sXG4gICAgb25TYXZlQ2hhbmdlZDogcGVyc2lzdFNhdmUsXG4gICAgb25SZXNldENoYW1iZXI6ICgpID0+IHtcbiAgICAgIHNpbS5yZXNldENoYW1iZXIoZmFsc2UpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGxhYlNjZW5lLmJpbmRTeXN0ZW1zKHNpbSwgYXVkaW8sICgpID0+IHtcbiAgICBodWQ/LmVuYWJsZVN0YXJ0QnV0dG9uKCk7XG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDUwZDFjJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2xhYlNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBzYWZlbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gU3luYyBIVUQgYXQgc21vb3RoIGFuaW1hdGlvbiBjYWRlbmNlXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgaHVkTG9vcCA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgKG5vdyAtIGxhc3RUcykgLyAxMDAwKTtcbiAgICBsYXN0VHMgPSBub3c7XG4gICAgaHVkPy51cGRhdGVGcmFtZShkdCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGh1ZExvb3ApO1xuICB9O1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoaHVkTG9vcCk7XG5cbiAgLy8gQXV0by1zYXZlIGxpZmVjeWNsZVxuICBjb25zdCBzdG9wQXV0b1NhdmUgPSBzdGFydExhYkF1dG9TYXZlKCgpID0+ICh7IC4uLnNhdmUgfSkpO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignYmVmb3JldW5sb2FkJywgKCkgPT4ge1xuICAgIHN0b3BBdXRvU2F2ZSgpO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgZGVidWdnaW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHMgPSBzaW0uc3RhdGU7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHMuc2NyZWVuLFxuICAgICAgICBzY29yZTogc2F2ZS5yZXNlYXJjaFBvaW50cyxcbiAgICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGgucm91bmQocy50aGVybWFsU3RhYmlsaXR5KSksXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIG1hdGVyaWFsSWQ6IHMubWF0ZXJpYWxJZCxcbiAgICAgICAgICB0ZW1wZXJhdHVyZUs6IE51bWJlcihzLnRlbXBlcmF0dXJlSy50b0ZpeGVkKDIpKSxcbiAgICAgICAgICBtYWduZXRpY0ZpZWxkVDogTnVtYmVyKHMubWFnbmV0aWNGaWVsZFQudG9GaXhlZCgyKSksXG4gICAgICAgICAgcmVzaXN0YW5jZU9obTogTnVtYmVyKHMucmVzaXN0YW5jZU9obS50b0ZpeGVkKDMpKSxcbiAgICAgICAgICB0aGVybWFsU3RhYmlsaXR5OiBOdW1iZXIocy50aGVybWFsU3RhYmlsaXR5LnRvRml4ZWQoMSkpLFxuICAgICAgICAgIGlzU3VwZXJjb25kdWN0aW5nOiBzLmlzU3VwZXJjb25kdWN0aW5nLFxuICAgICAgICAgIGxldml0YXRpb25IZWlnaHQ6IE51bWJlcihzLmxldml0YXRpb25IZWlnaHQudG9GaXhlZCgzKSksXG4gICAgICAgICAgcmlnVGllcjogc2F2ZS5yaWdUaWVyLFxuICAgICAgICAgIHB1Ymxpc2hlZENvdW50OiBzYXZlLnB1Ymxpc2hlZENvdW50LFxuICAgICAgICAgIHR1dG9yaWFsU3RlcDogc2F2ZS50dXRvcmlhbFN0ZXAsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKHN0ZXBEdCk7XG4gICAgICB9XG4gICAgICBodWQ/LnVwZGF0ZUZyYW1lKDAuMDE2KTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnTGFiU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdMYWJTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnRMYWIoKSB7XG4gICAgICBzaW0uc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgaHVkPy5oaWRlVGl0bGVPdmVybGF5KCk7XG4gICAgICBodWQ/LnNob3dUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIGh1ZD8uc3luY1N0YXRpY1VpKCk7XG4gICAgfSxcbiAgICBzZWxlY3RNYXRlcmlhbChpZDogc3RyaW5nKSB7XG4gICAgICBpZiAoIXNhdmUudW5sb2NrZWRNYXRlcmlhbHMuaW5jbHVkZXMoaWQpKSB7XG4gICAgICAgIHNhdmUudW5sb2NrZWRNYXRlcmlhbHMucHVzaChpZCk7XG4gICAgICB9XG4gICAgICBzaW0uc2VsZWN0TWF0ZXJpYWwoaWQpO1xuICAgICAgaHVkPy5zeW5jU3RhdGljVWkoKTtcbiAgICB9LFxuICAgIHNldENvb2xpbmcodmFsdmU6IG51bWJlciwgY29vbGFudD86IENvb2xhbnRUeXBlKSB7XG4gICAgICBpZiAoY29vbGFudCkgaHVkPy5zZWxlY3RDb29sYW50KGNvb2xhbnQpO1xuICAgICAgc2ltLnNldENvb2xpbmdWYWx2ZSh2YWx2ZSk7XG4gICAgICBodWQ/LnN5bmNTbGlkZXJzRnJvbVNpbSgpO1xuICAgIH0sXG4gICAgc2V0RmllbGQodGVzbGE6IG51bWJlcikge1xuICAgICAgc2ltLnNldFRhcmdldEZpZWxkKHRlc2xhKTtcbiAgICAgIGh1ZD8uc3luY1NsaWRlcnNGcm9tU2ltKCk7XG4gICAgfSxcbiAgICBzdWJtaXRGaW5kaW5nKCkge1xuICAgICAgcmV0dXJuIGh1ZD8uaGFuZGxlU3VibWl0RmluZGluZygpID8/IGZhbHNlO1xuICAgIH0sXG4gIH07XG59XG5cbi8vIEd1YXJkIGFnYWluc3QgdW51c2VkIGltcG9ydCB3YXJuaW5nIGlmIERFRkFVTFRfU0FWRSBpcyByZWZlcmVuY2VkIGV4dGVybmFsbHlcbnZvaWQgREVGQVVMVF9TQVZFO1xuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY3J5b19oaXNzJ1xuICB8ICdtYWdfaHVtJ1xuICB8ICdsZXZpdGF0ZV9sb2NrJ1xuICB8ICdxdWVuY2hfYWxhcm0nXG4gIHwgJ2NoZWNrX3N0YW1wJ1xuICB8ICdwdWJsaXNoX2ZhbmZhcmUnXG4gIHwgJ3VpX2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZWQ6IGluaXRpYWxNdXRlZCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnemVyb19sb3NzX2xhYl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgbGFiX2JnbTogJ2Fzc2V0cy9hdWRpby9sYWJfYmdtLm1wMycsXG4gICAgICAgIGNyeW9faGlzczogJ2Fzc2V0cy9hdWRpby9jcnlvX2hpc3Mud2F2JyxcbiAgICAgICAgbWFnX2h1bTogJ2Fzc2V0cy9hdWRpby9tYWdfaHVtLndhdicsXG4gICAgICAgIGxldml0YXRlX2xvY2s6ICdhc3NldHMvYXVkaW8vbGV2aXRhdGVfbG9jay53YXYnLFxuICAgICAgICBxdWVuY2hfYWxhcm06ICdhc3NldHMvYXVkaW8vcXVlbmNoX2FsYXJtLndhdicsXG4gICAgICAgIGNoZWNrX3N0YW1wOiAnYXNzZXRzL2F1ZGlvL2NoZWNrX3N0YW1wLndhdicsXG4gICAgICAgIHB1Ymxpc2hfZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9wdWJsaXNoX2ZhbmZhcmUud2F2JyxcbiAgICAgICAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGhlYWRsZXNzIG9yIG11dGVkIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnbGFiX2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwbGF5U2Z4KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IG1pbkdhcE1zPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnNcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm1hbmFnZXIuc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5zZXRNdXRlZChtdXRlZCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBMYWJBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgTGFiU2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuXG5pbnRlcmZhY2UgRWxlY3Ryb25QYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjsgLy8gLTEuLjEgbm9ybWFsaXplZCBpbnNpZGUgcGFydGljbGUgY2hhbWJlclxuICB5OiBudW1iZXI7IC8vIC0xLi4xXG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxhbmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZyb3N0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIERyYWdUb29sRW50cnkge1xuICBraW5kOiAnY3J5bycgfCAnZmx1eCcgfCAnc3RhYmlsaXplcic7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGRvY2tYOiBudW1iZXI7XG4gIGRvY2tZOiBudW1iZXI7XG4gIGRyYWdnaW5nOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IExhYlNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW8hOiBMYWJBdWRpbztcbiAgcHJpdmF0ZSBvblNjZW5lUmVhZHk/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByaWdHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmbHV4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGFydGljbGVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgcHVja1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjYXJyaWFnZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByaWdMYWJlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjaGFtYmVySGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHRvb2xzOiBEcmFnVG9vbEVudHJ5W10gPSBbXTtcbiAgcHJpdmF0ZSBlbGVjdHJvbnM6IEVsZWN0cm9uUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGZ4UGFydGljbGVzOiBGcm9zdFBhcnRpY2xlW10gPSBbXTtcblxuICAvLyBDYWNoZWQgbGF5b3V0IGdlb21ldHJ5XG4gIHByaXZhdGUgY3ggPSA2NDA7XG4gIHByaXZhdGUgY3kgPSAzNjA7XG4gIHByaXZhdGUgcmlnVyA9IDM2MDtcbiAgcHJpdmF0ZSByaWdIID0gMjYwO1xuICBwcml2YXRlIGNoYW1iZXJZID0gMzYwO1xuICBwcml2YXRlIHB1Y2tCYXNlWSA9IDM5NTtcbiAgcHJpdmF0ZSByYWlsWSA9IDMxNTtcbiAgcHJpdmF0ZSB1bml0U2NhbGUgPSAxO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGhpc3NDb29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdMYWJTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZFN5c3RlbXMoc2ltOiBMYWJTaW11bGF0aW9uLCBhdWRpbzogTGFiQXVkaW8sIG9uU2NlbmVSZWFkeT86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vblNjZW5lUmVhZHkgPSBvblNjZW5lUmVhZHk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtYWdsZXZfY2FycmlhZ2UnLCAnYXNzZXRzL3Nwcml0ZXMvbWFnbGV2X2NhcnJpYWdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VwZXJjb25kdWN0b3JfcHVjaycsICdhc3NldHMvc3ByaXRlcy9zdXBlcmNvbmR1Y3Rvcl9wdWNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3J5b19ub3p6bGUnLCAnYXNzZXRzL3Nwcml0ZXMvY3J5b19ub3p6bGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmbHV4X3Byb2JlJywgJ2Fzc2V0cy9zcHJpdGVzL2ZsdXhfcHJvYmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aGVybWFsX3N0YWJpbGl6ZXInLCAnYXNzZXRzL3Nwcml0ZXMvdGhlcm1hbF9zdGFiaWxpemVyLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5meFBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMudG9vbHMgPSBbXTtcblxuICAgIC8vIEluaXRpYWxpemUgMTYgZWxlY3Ryb25zIGluc2lkZSB0aGUgbWljcm9zY29waWMgcGFydGljbGUgY2hhbWJlclxuICAgIHRoaXMuZWxlY3Ryb25zID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBsYW5lID0gKGkgJSA0KSAqIDAuNTIgLSAwLjc4O1xuICAgICAgdGhpcy5lbGVjdHJvbnMucHVzaCh7XG4gICAgICAgIHg6IChpIC8gMTYpICogMiAtIDEsXG4gICAgICAgIHk6IGxhbmUsXG4gICAgICAgIHZ4OiAwLjQ1ICsgKGkgJSAzKSAqIDAuMTQsXG4gICAgICAgIHZ5OiAoKGkgJSAyID09PSAwID8gMSA6IC0xKSAqIDAuMyksXG4gICAgICAgIGxhbmUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGltYWdlXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xhYl9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBMYXllcmVkIHZlY3RvciBncmFwaGljc1xuICAgIHRoaXMucmlnR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZmx1eEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLnBhcnRpY2xlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gU3VwZXJjb25kdWN0b3IgcHVjayAmIG1hZ2xldiBjYXJyaWFnZSBzcHJpdGVzXG4gICAgdGhpcy5wdWNrU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N1cGVyY29uZHVjdG9yX3B1Y2snKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDMpO1xuICAgIHRoaXMuY2FycmlhZ2VTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbWFnbGV2X2NhcnJpYWdlJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg2KTtcblxuICAgIC8vIEZvcmVncm91bmQgRlggZ3JhcGhpY3MgKGNyeW8gbWlzdCwgc3BhcmtzLCBxdWVuY2ggZmxhc2gpXG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcblxuICAgIC8vIFN1YnRsZSBpbi13b3JsZCBsYWJlbHNcbiAgICB0aGlzLnJpZ0xhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ1JZT0dFTklDIE1FSVNTTkVSIENIQU1CRVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM4OGU4ZmYnLFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLjUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMuY2hhbWJlckhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdEUkFHIFRPT0xTIEhFUkUgT1IgVVNFIFNMSURFUlMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzZmYjVkOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIC8vIENyZWF0ZSAzIGludGVyYWN0aXZlIGRyYWctYW5kLWRyb3AgdG9vbHNcbiAgICB0aGlzLmNyZWF0ZURyYWdUb29sKCdjcnlvJywgJ2NyeW9fbm96emxlJywgJ0NSWU8gTk9aWkxFJyk7XG4gICAgdGhpcy5jcmVhdGVEcmFnVG9vbCgnZmx1eCcsICdmbHV4X3Byb2JlJywgJ0ZMVVggUFJPQkUnKTtcbiAgICB0aGlzLmNyZWF0ZURyYWdUb29sKCdzdGFiaWxpemVyJywgJ3RoZXJtYWxfc3RhYmlsaXplcicsICdTVEFCSUxJWkVSJyk7XG5cbiAgICAvLyBEcmFnIGV2ZW50c1xuICAgIHRoaXMuaW5wdXQub24oJ2RyYWdzdGFydCcsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpID0+IHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy50b29scy5maW5kKCh0KSA9PiB0LnNwcml0ZSA9PT0gb2JqKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIGVudHJ5LmRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIGVudHJ5LnNwcml0ZS5zZXREZXB0aCgxMik7XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgndWlfY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ2RyYWcnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBvYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0LCBkcmFnWDogbnVtYmVyLCBkcmFnWTogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBlbnRyeSA9IHRoaXMudG9vbHMuZmluZCgodCkgPT4gdC5zcHJpdGUgPT09IG9iaik7XG4gICAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgICBlbnRyeS5zcHJpdGUuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICAgIGVudHJ5LmxhYmVsLnNldFBvc2l0aW9uKGRyYWdYLCBkcmFnWSArIDQyICogdGhpcy51bml0U2NhbGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbignZHJhZ2VuZCcsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpID0+IHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy50b29scy5maW5kKCh0KSA9PiB0LnNwcml0ZSA9PT0gb2JqKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIGVudHJ5LmRyYWdnaW5nID0gZmFsc2U7XG4gICAgICBlbnRyeS5zcHJpdGUuc2V0RGVwdGgoOCk7XG4gICAgICB0aGlzLnNpbT8uc2V0RHJhZ1Rvb2woJ25vbmUnLCAwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGVudHJ5LnNwcml0ZSxcbiAgICAgICAgeDogZW50cnkuZG9ja1gsXG4gICAgICAgIHk6IGVudHJ5LmRvY2tZLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZW50cnkubGFiZWwsXG4gICAgICAgIHg6IGVudHJ5LmRvY2tYLFxuICAgICAgICB5OiBlbnRyeS5kb2NrWSArIDQwICogdGhpcy51bml0U2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcblxuICAgIHRoaXMub25TY2VuZVJlYWR5Py4oKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRHJhZ1Rvb2woa2luZDogJ2NyeW8nIHwgJ2ZsdXgnIHwgJ3N0YWJpbGl6ZXInLCB0ZXh0dXJlOiBzdHJpbmcsIGNhcHRpb246IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRleHR1cmUpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoOCk7XG4gICAgc3ByaXRlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSwgZHJhZ2dhYmxlOiB0cnVlIH0pO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGNhcHRpb24sIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2M5ZjRmZicsXG4gICAgICAgIHN0cm9rZTogJyMwNDEwMjQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMudG9vbHMucHVzaCh7XG4gICAgICBraW5kLFxuICAgICAgc3ByaXRlLFxuICAgICAgbGFiZWwsXG4gICAgICBkb2NrWDogMCxcbiAgICAgIGRvY2tZOiAwLFxuICAgICAgZHJhZ2dpbmc6IGZhbHNlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMzIwLCBoZWlnaHQpO1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdyAqIDEuMDU7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gdyA8IDcyMDtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHcgLyAyMDQ4O1xuICAgICAgY29uc3Qgc2NhbGVZID0gaCAvIDEwMjQ7XG4gICAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIH1cblxuICAgIC8vIENlbnRlciB0aGUgY3J5b2dlbmljIHJpZyBpbiB0aGUgY2xlYXIgdmlzdWFsIHdpbmRvdyBiZXR3ZWVuIEhVRCBwYW5lbHNcbiAgICB0aGlzLmN4ID0gdyAqIDAuNTtcbiAgICB0aGlzLmN5ID0gaXNQb3J0cmFpdCA/IGggKiAwLjU2IDogaCAqIDAuNDc7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBpc0NvbXBhY3QgPyB3ICogMC44OCA6IE1hdGgubWF4KDMwMCwgdyAtIDU0MCk7XG4gICAgY29uc3QgYXZhaWxIID0gaXNQb3J0cmFpdCA/IGggKiAwLjM0IDogTWF0aC5tYXgoMjIwLCBoIC0gMjQ1KTtcbiAgICB0aGlzLnVuaXRTY2FsZSA9IE1hdGgubWluKDEuMTUsIE1hdGgubWF4KDAuNTgsIE1hdGgubWluKGF2YWlsVyAvIDQ0MCwgYXZhaWxIIC8gMzEwKSkpO1xuXG4gICAgdGhpcy5yaWdXID0gMzYwICogdGhpcy51bml0U2NhbGU7XG4gICAgdGhpcy5yaWdIID0gMjMwICogdGhpcy51bml0U2NhbGU7XG4gICAgdGhpcy5jaGFtYmVyWSA9IHRoaXMuY3kgLSAxMCAqIHRoaXMudW5pdFNjYWxlO1xuICAgIHRoaXMucHVja0Jhc2VZID0gdGhpcy5jaGFtYmVyWSArIDM0ICogdGhpcy51bml0U2NhbGU7XG4gICAgdGhpcy5yYWlsWSA9IHRoaXMuY2hhbWJlclkgLSAzNiAqIHRoaXMudW5pdFNjYWxlO1xuXG4gICAgdGhpcy5wdWNrU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY3gsIHRoaXMucHVja0Jhc2VZKS5zZXRTY2FsZSgwLjM2ICogdGhpcy51bml0U2NhbGUpO1xuICAgIHRoaXMuY2FycmlhZ2VTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jeCwgdGhpcy5yYWlsWSkuc2V0U2NhbGUoMC4zMiAqIHRoaXMudW5pdFNjYWxlKTtcblxuICAgIHRoaXMucmlnTGFiZWxUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5jeCwgdGhpcy5jaGFtYmVyWSAtIHRoaXMucmlnSCAqIDAuNSAtIDE0ICogdGhpcy51bml0U2NhbGUpXG4gICAgICAuc2V0Rm9udFNpemUoYCR7TWF0aC5tYXgoMTAsIE1hdGgucm91bmQoMTIgKiB0aGlzLnVuaXRTY2FsZSkpfXB4YCk7XG5cbiAgICB0aGlzLmNoYW1iZXJIaW50VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuY3gsIHRoaXMuY2hhbWJlclkgKyB0aGlzLnJpZ0ggKiAwLjUgKyAxNiAqIHRoaXMudW5pdFNjYWxlKVxuICAgICAgLnNldEZvbnRTaXplKGAke01hdGgubWF4KDksIE1hdGgucm91bmQoMTEgKiB0aGlzLnVuaXRTY2FsZSkpfXB4YCk7XG5cbiAgICAvLyBEb2NrIHRoZSAzIGRyYWctYW5kLWRyb3AgdG9vbHMgY2xlYW5seSBhcm91bmQgdGhlIGNoYW1iZXJcbiAgICBjb25zdCB0b29sU2NhbGUgPSAwLjI1ICogdGhpcy51bml0U2NhbGU7XG4gICAgY29uc3QgZG9ja1Bvc2l0aW9ucyA9IGlzQ29tcGFjdFxuICAgICAgPyBbXG4gICAgICAgICAgeyB4OiB0aGlzLmN4IC0gMTEyICogdGhpcy51bml0U2NhbGUsIHk6IHRoaXMuY2hhbWJlclkgKyB0aGlzLnJpZ0ggKiAwLjUgKyA1MiAqIHRoaXMudW5pdFNjYWxlIH0sXG4gICAgICAgICAgeyB4OiB0aGlzLmN4LCB5OiB0aGlzLmNoYW1iZXJZICsgdGhpcy5yaWdIICogMC41ICsgNTIgKiB0aGlzLnVuaXRTY2FsZSB9LFxuICAgICAgICAgIHsgeDogdGhpcy5jeCArIDExMiAqIHRoaXMudW5pdFNjYWxlLCB5OiB0aGlzLmNoYW1iZXJZICsgdGhpcy5yaWdIICogMC41ICsgNTIgKiB0aGlzLnVuaXRTY2FsZSB9LFxuICAgICAgICBdXG4gICAgICA6IFtcbiAgICAgICAgICB7IHg6IHRoaXMuY3ggLSB0aGlzLnJpZ1cgKiAwLjUgLSA2NCAqIHRoaXMudW5pdFNjYWxlLCB5OiB0aGlzLmNoYW1iZXJZIC0gNDAgKiB0aGlzLnVuaXRTY2FsZSB9LFxuICAgICAgICAgIHsgeDogdGhpcy5jeCAtIHRoaXMucmlnVyAqIDAuNSAtIDY0ICogdGhpcy51bml0U2NhbGUsIHk6IHRoaXMuY2hhbWJlclkgKyA1OCAqIHRoaXMudW5pdFNjYWxlIH0sXG4gICAgICAgICAgeyB4OiB0aGlzLmN4ICsgdGhpcy5yaWdXICogMC41ICsgNjQgKiB0aGlzLnVuaXRTY2FsZSwgeTogdGhpcy5jaGFtYmVyWSArIDEwICogdGhpcy51bml0U2NhbGUgfSxcbiAgICAgICAgXTtcblxuICAgIHRoaXMudG9vbHMuZm9yRWFjaCgodCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBwb3MgPSBkb2NrUG9zaXRpb25zW2lkeF07XG4gICAgICB0LmRvY2tYID0gcG9zLng7XG4gICAgICB0LmRvY2tZID0gcG9zLnk7XG4gICAgICBjb25zdCBzY2FsZU11bCA9IHQua2luZCA9PT0gJ2NyeW8nID8gMC44NSA6IDEuMDtcbiAgICAgIHQuc3ByaXRlLnNldFNjYWxlKHRvb2xTY2FsZSAqIHNjYWxlTXVsKTtcbiAgICAgIGlmICghdC5kcmFnZ2luZykge1xuICAgICAgICB0LnNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgICB0LmxhYmVsLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIDQwICogdGhpcy51bml0U2NhbGUpO1xuICAgICAgfVxuICAgICAgdC5sYWJlbC5zZXRGb250U2l6ZShgJHtNYXRoLm1heCg5LCBNYXRoLnJvdW5kKDExICogdGhpcy51bml0U2NhbGUpKX1weGApO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNwYXduUXVlbmNoQnVyc3QoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gMzYgKyBNYXRoLnJhbmRvbSgpICogMC4zO1xuICAgICAgY29uc3Qgc3BlZWQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxOTA7XG4gICAgICB0aGlzLmZ4UGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDAsXG4gICAgICAgIHk6IHRoaXMucHVja0Jhc2VZIC0gMTAsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gNDAsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40LFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/IDB4ZmY1YTdhIDogMHhmZmJlNGYsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGlmICh0aGlzLmhpc3NDb29sZG93biA+IDApIHRoaXMuaGlzc0Nvb2xkb3duIC09IGR0O1xuXG4gICAgLy8gRXZhbHVhdGUgYWN0aXZlIGRyYWcgdG9vbCBwcm94aW1pdHkgdG8gY3J5b2dlbmljIGNoYW1iZXJcbiAgICB0aGlzLnVwZGF0ZURyYWdnZWRUb29scyhkdCk7XG5cbiAgICAvLyBTdGVwIHBoeXNpY3Mgc2ltdWxhdGlvblxuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgLy8gVXBkYXRlIHNwcml0ZXMgJiBwcm9jZWR1cmFsIHZpc3VhbHNcbiAgICB0aGlzLnVwZGF0ZVB1Y2tBbmRDYXJyaWFnZSgpO1xuICAgIHRoaXMuZHJhd1JpZ0ZyYW1lKCk7XG4gICAgdGhpcy5kcmF3TWFnbmV0aWNGbHV4TGluZXMoKTtcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZUNoYW1iZXIoZHQpO1xuICAgIHRoaXMuZHJhd0Z4UGFydGljbGVzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRHJhZ2dlZFRvb2xzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnRvb2xzLmZpbmQoKHQpID0+IHQuZHJhZ2dpbmcpO1xuICAgIGlmICghYWN0aXZlKSB7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuYWN0aXZlRHJhZ1Rvb2wgIT09ICdub25lJykge1xuICAgICAgICB0aGlzLnNpbS5zZXREcmFnVG9vbCgnbm9uZScsIDApO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGR4ID0gYWN0aXZlLnNwcml0ZS54IC0gdGhpcy5jeDtcbiAgICBjb25zdCBkeSA9IGFjdGl2ZS5zcHJpdGUueSAtIHRoaXMuY2hhbWJlclk7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBjb25zdCBtYXhSYWRpdXMgPSB0aGlzLnJpZ1cgKiAwLjY1O1xuXG4gICAgaWYgKGRpc3QgPCBtYXhSYWRpdXMpIHtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9IE1hdGgubWF4KDAuMTUsIE1hdGgubWluKDEsIDEgLSBkaXN0IC8gbWF4UmFkaXVzICsgMC4yKSk7XG4gICAgICB0aGlzLnNpbS5zZXREcmFnVG9vbChhY3RpdmUua2luZCwgaW50ZW5zaXR5KTtcblxuICAgICAgLy8gU3Bhd24gdGFjdGlsZSB0b29sIEZYIHBhcnRpY2xlc1xuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBkdCAqIDI4KSB7XG4gICAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgICBhY3RpdmUua2luZCA9PT0gJ2NyeW8nID8gMHg4YWY4ZmYgOiBhY3RpdmUua2luZCA9PT0gJ2ZsdXgnID8gMHgzYjhiZmYgOiAweDM0ZjVhODtcbiAgICAgICAgdGhpcy5meFBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBhY3RpdmUuc3ByaXRlLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgICB5OiBhY3RpdmUuc3ByaXRlLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgICB2eDogKHRoaXMuY3ggLSBhY3RpdmUuc3ByaXRlLngpICogMS40ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDAsXG4gICAgICAgICAgdnk6ICh0aGlzLnB1Y2tCYXNlWSAtIGFjdGl2ZS5zcHJpdGUueSkgKiAxLjQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MCxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4yLFxuICAgICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgICAgICBjb2xvcixcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmhpc3NDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuaGlzc0Nvb2xkb3duID0gMC40MjtcbiAgICAgICAgaWYgKGFjdGl2ZS5raW5kID09PSAnY3J5bycpIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2NyeW9faGlzcycsIHsgdm9sdW1lOiAwLjM1IH0pO1xuICAgICAgICBlbHNlIGlmIChhY3RpdmUua2luZCA9PT0gJ2ZsdXgnKSB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdtYWdfaHVtJywgeyB2b2x1bWU6IDAuMzIgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2ltLnNldERyYWdUb29sKCdub25lJywgMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQdWNrQW5kQ2FycmlhZ2UoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGNvbnN0IG1hdCA9IHRoaXMuc2ltLmdldE1hdGVyaWFsKCk7XG5cbiAgICAvLyBTdXBlcmNvbmR1Y3RvciBwdWNrIGdsb3cgdGludCB3aGVuIGNvbGQgb3Igc3VwZXJjb25kdWN0aW5nXG4gICAgaWYgKHMuaXNTdXBlcmNvbmR1Y3RpbmcpIHtcbiAgICAgIHRoaXMucHVja1Nwcml0ZS5zZXRUaW50KDB4OWJmYWZmKTtcbiAgICB9IGVsc2UgaWYgKHMudGVtcGVyYXR1cmVLIDwgMTUwKSB7XG4gICAgICB0aGlzLnB1Y2tTcHJpdGUuc2V0VGludCgweGNjZWVmZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHVja1Nwcml0ZS5jbGVhclRpbnQoKTtcbiAgICB9XG5cbiAgICAvLyBNYWdsZXYgY2FycmlhZ2UgZWxldmF0aW9uICYgZnJpY3Rpb25sZXNzIGdsaWRlXG4gICAgY29uc3QgbWF4TGlmdCA9IDQ0ICogdGhpcy51bml0U2NhbGU7XG4gICAgY29uc3QgaG92ZXJCb2IgPSBzLmlzU3VwZXJjb25kdWN0aW5nID8gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC4yKSAqIDMuNSAqIHRoaXMudW5pdFNjYWxlIDogMDtcbiAgICBjb25zdCBsaWZ0WSA9IHMubGV2aXRhdGlvbkhlaWdodCAqIG1heExpZnQgKyBob3ZlckJvYjtcbiAgICBjb25zdCBnbGlkZVJhbmdlID0gNTQgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICBjb25zdCBjYXJyaWFnZVggPSB0aGlzLmN4ICsgcy5jYXJyaWFnZVhPZmZzZXQgKiBnbGlkZVJhbmdlO1xuICAgIGNvbnN0IGNhcnJpYWdlWSA9IHRoaXMucmFpbFkgLSBsaWZ0WTtcblxuICAgIHRoaXMuY2FycmlhZ2VTcHJpdGUuc2V0UG9zaXRpb24oY2FycmlhZ2VYLCBjYXJyaWFnZVkpO1xuXG4gICAgLy8gU3VidGxlIHRpbHQgZm9yIGh5cGVkIG5vbi1zdXBlcmNvbmR1Y3RvciAocGFydGlhbCBkaWFtYWduZXRpc20pIHZzIGxldmVsIHN1cGVyY29uZHVjdGluZyBsb2NrXG4gICAgaWYgKCFtYXQuaXNUcnVlU3VwZXJjb25kdWN0b3IgJiYgcy5sZXZpdGF0aW9uSGVpZ2h0ID4gMC4wNSkge1xuICAgICAgdGhpcy5jYXJyaWFnZVNwcml0ZS5zZXRSb3RhdGlvbigwLjExICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNykgKiAwLjAzKTtcbiAgICB9IGVsc2UgaWYgKHMuaXNTdXBlcmNvbmR1Y3RpbmcpIHtcbiAgICAgIHRoaXMuY2FycmlhZ2VTcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi40KSAqIDAuMDE1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYXJyaWFnZVNwcml0ZS5zZXRSb3RhdGlvbigwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaWdGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yaWdHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc3RhdGU7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuY3ggLSB0aGlzLnJpZ1cgKiAwLjU7XG4gICAgY29uc3QgdG9wID0gdGhpcy5jaGFtYmVyWSAtIHRoaXMucmlnSCAqIDAuNTtcbiAgICBjb25zdCByID0gMTQgKiB0aGlzLnVuaXRTY2FsZTtcblxuICAgIC8vIE91dGVyIGFtYmllbnQgZ2xvdyBiYXNlZCBvbiByaWcgdGllclxuICAgIGNvbnN0IHRpZXJDb2xvciA9IHMucmlnVGllciA9PT0gMyA/IDB4MzhmMmZmIDogcy5yaWdUaWVyID09PSAyID8gMHg0ZGE2ZmYgOiAweDJiN2NmZjtcbiAgICBjb25zdCBjaGFtYmVyR2xvd0FscGhhID0gcy5pc1N1cGVyY29uZHVjdGluZyA/IDAuMjQgOiAwLjE7XG5cbiAgICAvLyBHbGFzcyBjcnlvc3RhdCBiYWNraW5nXG4gICAgZy5maWxsU3R5bGUoMHgwNjEzMjksIDAuODYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgdGhpcy5yaWdXLCB0aGlzLnJpZ0gsIHIpO1xuXG4gICAgLy8gSW5uZXIgbHVtaW5vdXMgY2hhbWJlciB0aW50XG4gICAgZy5maWxsU3R5bGUocy5pc1N1cGVyY29uZHVjdGluZyA/IDB4MWVlOGZmIDogdGllckNvbG9yLCBjaGFtYmVyR2xvd0FscGhhKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0ICsgNiwgdG9wICsgNiwgdGhpcy5yaWdXIC0gMTIsIHRoaXMucmlnSCAtIDEyLCByICogMC43NSk7XG5cbiAgICAvLyBGcm9zdCBidWlsZHVwIGFsb25nIHRvcC9ib3R0b20gZ2xhc3MgcmltIGFzIHRlbXBlcmF0dXJlIGRyb3BzIGJlbG93IDE2MCBLXG4gICAgY29uc3QgZnJvc3RBbW91bnQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoMTY1IC0gcy50ZW1wZXJhdHVyZUspIC8gMTEwKSk7XG4gICAgaWYgKGZyb3N0QW1vdW50ID4gMC4wNSkge1xuICAgICAgZy5maWxsU3R5bGUoMHhiY2Y5ZmYsIGZyb3N0QW1vdW50ICogMC4yMik7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0ICsgOCwgdG9wICsgOCwgdGhpcy5yaWdXIC0gMTYsIDE4ICogdGhpcy51bml0U2NhbGUsIDYpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QobGVmdCArIDgsIHRvcCArIHRoaXMucmlnSCAtIDI2ICogdGhpcy51bml0U2NhbGUsIHRoaXMucmlnVyAtIDE2LCAxOCAqIHRoaXMudW5pdFNjYWxlLCA2KTtcbiAgICB9XG5cbiAgICAvLyBNZXRhbGxpYyBjb2JhbHQgc3RydWN0dXJhbCBmcmFtZVxuICAgIGcubGluZVN0eWxlKDIuNSwgcy5pc1N1cGVyY29uZHVjdGluZyA/IDB4MzhmMmZmIDogMHgzYzhkZmYsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0LCB0b3AsIHRoaXMucmlnVywgdGhpcy5yaWdILCByKTtcblxuICAgIC8vIFNpZGUgZWxlY3Ryb21hZ25ldCBjb2lscyAobGVmdCAmIHJpZ2h0IHBpbGxhcnMpXG4gICAgY29uc3QgY29pbFcgPSAxNiAqIHRoaXMudW5pdFNjYWxlO1xuICAgIGNvbnN0IGNvaWxIID0gdGhpcy5yaWdIICogMC42MjtcbiAgICBjb25zdCBjb2lsWSA9IHRoaXMuY2hhbWJlclkgLSBjb2lsSCAqIDAuNTtcbiAgICBnLmZpbGxTdHlsZSgweDEyMmI1NywgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobGVmdCAtIGNvaWxXICogMC42LCBjb2lsWSwgY29pbFcsIGNvaWxILCA0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0ICsgdGhpcy5yaWdXIC0gY29pbFcgKiAwLjQsIGNvaWxZLCBjb2lsVywgY29pbEgsIDQpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgzOGYyZmYsIDAuNzUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QobGVmdCAtIGNvaWxXICogMC42LCBjb2lsWSwgY29pbFcsIGNvaWxILCA0KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnQgKyB0aGlzLnJpZ1cgLSBjb2lsVyAqIDAuNCwgY29pbFksIGNvaWxXLCBjb2lsSCwgNCk7XG5cbiAgICAvLyBNYWdsZXYgZ3VpZGV3YXkgdHJhY2sgcmFpbFxuICAgIGNvbnN0IHRyYWNrWSA9IHRoaXMucmFpbFkgKyAxOCAqIHRoaXMudW5pdFNjYWxlO1xuICAgIGcubGluZVN0eWxlKDMsIDB4MmI3Y2ZmLCAwLjcpO1xuICAgIGcubGluZUJldHdlZW4obGVmdCArIDIwICogdGhpcy51bml0U2NhbGUsIHRyYWNrWSwgbGVmdCArIHRoaXMucmlnVyAtIDIwICogdGhpcy51bml0U2NhbGUsIHRyYWNrWSk7XG5cbiAgICAvLyBHbG93aW5nIGN5YW4gbGV2aXRhdGlvbiBjdXNoaW9uIGRpcmVjdGx5IHVuZGVyIGNhcnJpYWdlIHdoZW4gbGV2aXRhdGluZ1xuICAgIGlmIChzLmxldml0YXRpb25IZWlnaHQgPiAwLjI1KSB7XG4gICAgICBjb25zdCBjdXNoaW9uQWxwaGEgPSBzLmlzU3VwZXJjb25kdWN0aW5nID8gMC41NSAqIHMubGV2aXRhdGlvbkhlaWdodCA6IDAuMTg7XG4gICAgICBnLmZpbGxTdHlsZSgweDM4ZjJmZiwgY3VzaGlvbkFscGhhKTtcbiAgICAgIGcuZmlsbEVsbGlwc2UoXG4gICAgICAgIHRoaXMuY2FycmlhZ2VTcHJpdGUueCxcbiAgICAgICAgdGhpcy5jYXJyaWFnZVNwcml0ZS55ICsgMjQgKiB0aGlzLnVuaXRTY2FsZSxcbiAgICAgICAgMTE4ICogdGhpcy51bml0U2NhbGUgKiBzLmxldml0YXRpb25IZWlnaHQsXG4gICAgICAgIDE0ICogdGhpcy51bml0U2NhbGUsXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBkcmFnIHRvb2wgdGFyZ2V0IGhpZ2hsaWdodCByaW5nXG4gICAgaWYgKHMuYWN0aXZlRHJhZ1Rvb2wgIT09ICdub25lJykge1xuICAgICAgY29uc3QgcmluZ0NvbG9yID1cbiAgICAgICAgcy5hY3RpdmVEcmFnVG9vbCA9PT0gJ2NyeW8nID8gMHgzOGYyZmYgOiBzLmFjdGl2ZURyYWdUb29sID09PSAnZmx1eCcgPyAweDRkYTZmZiA6IDB4MzRmNWE4O1xuICAgICAgZy5saW5lU3R5bGUoMiwgcmluZ0NvbG9yLCAwLjQ1ICsgMC4zICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOCkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodGhpcy5jeCwgdGhpcy5jaGFtYmVyWSwgODIgKiB0aGlzLnVuaXRTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gU3RhYmlsaXplIHB1bHNlIHJpbmdcbiAgICBpZiAocy5zdGFiaWxpemVQdWxzZSA+IDApIHtcbiAgICAgIGNvbnN0IHJhZCA9ICg0NSArICgxIC0gcy5zdGFiaWxpemVQdWxzZSkgKiA4NSkgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4MzRmNWE4LCBzLnN0YWJpbGl6ZVB1bHNlICogMC44NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmN4LCB0aGlzLnB1Y2tCYXNlWSwgcmFkKTtcbiAgICB9XG5cbiAgICAvLyBDcnlvIHZhbHZlIG1pc3Qgc3RyZWFtIGZyb20gY2VpbGluZyB2ZW50IHdoZW4gY29vbGluZ1ZhbHZlID4gNVxuICAgIGlmIChzLmNvb2xpbmdWYWx2ZSA+IDUgJiYgTWF0aC5yYW5kb20oKSA8IChzLmNvb2xpbmdWYWx2ZSAvIDEwMCkgKiAwLjcpIHtcbiAgICAgIHRoaXMuZnhQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMuY3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0OCAqIHRoaXMudW5pdFNjYWxlLFxuICAgICAgICB5OiB0b3AgKyAxMiAqIHRoaXMudW5pdFNjYWxlLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYsXG4gICAgICAgIHZ5OiA1NSArIE1hdGgucmFuZG9tKCkgKiA1NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgICAgY29sb3I6IHMuY29vbGFudCA9PT0gJ0xIZScgPyAweGIzZjZmZiA6IDB4NWFlOGZmLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBPc2NpbGxvc2NvcGUgTWluaS1HcmFwaCAoUmVzaXN0YW5jZSB2cyBUZW1wZXJhdHVyZSkgaW4gdXBwZXItcmlnaHQgY29ybmVyIG9mIGNoYW1iZXJcbiAgICB0aGlzLmRyYXdPc2NpbGxvc2NvcGUoZywgbGVmdCArIHRoaXMucmlnVyAtIDEwNCAqIHRoaXMudW5pdFNjYWxlLCB0b3AgKyAxMiAqIHRoaXMudW5pdFNjYWxlLCA5MiAqIHRoaXMudW5pdFNjYWxlLCA0NiAqIHRoaXMudW5pdFNjYWxlKTtcblxuICAgIC8vIFRvb2wgZG9jayBwYWRzXG4gICAgdGhpcy50b29scy5mb3JFYWNoKCh0KSA9PiB7XG4gICAgICBnLmZpbGxTdHlsZSgweDA5MTkzNiwgMC44Mik7XG4gICAgICBnLmZpbGxDaXJjbGUodC5kb2NrWCwgdC5kb2NrWSwgMzIgKiB0aGlzLnVuaXRTY2FsZSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIHQuZHJhZ2dpbmcgPyAweDM4ZjJmZiA6IDB4MmI3Y2ZmLCB0LmRyYWdnaW5nID8gMC45NSA6IDAuNDUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodC5kb2NrWCwgdC5kb2NrWSwgMzIgKiB0aGlzLnVuaXRTY2FsZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPc2NpbGxvc2NvcGUoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBnLmZpbGxTdHlsZSgweDAzMGMxYywgMC44Nik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgNSk7XG4gICAgZy5saW5lU3R5bGUoMSwgMHgzOGYyZmYsIDAuNDUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgNSk7XG5cbiAgICAvLyBTdWJ0bGUgb3NjaWxsb3Njb3BlIGdyaWRsaW5lc1xuICAgIGcubGluZVN0eWxlKDEsIDB4MmI3Y2ZmLCAwLjIyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHggKyA0LCB5ICsgaCAqIDAuNSwgeCArIHcgLSA0LCB5ICsgaCAqIDAuNSk7XG4gICAgZy5saW5lQmV0d2Vlbih4ICsgdyAqIDAuNSwgeSArIDMsIHggKyB3ICogMC41LCB5ICsgaCAtIDMpO1xuXG4gICAgY29uc3QgbWF0ID0gdGhpcy5zaW0uZ2V0TWF0ZXJpYWwoKTtcbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc3RhdGU7XG5cbiAgICAvLyBUYyB2ZXJ0aWNhbCBtYXJrZXJcbiAgICBpZiAobWF0LmlzVHJ1ZVN1cGVyY29uZHVjdG9yKSB7XG4gICAgICBjb25zdCB0Y1ggPSB4ICsgNCArICgobWF0LnRjSyAtIDQpIC8gMjkxKSAqICh3IC0gOCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjIsIDB4MzRmNWE4LCAwLjU1KTtcbiAgICAgIGcubGluZUJldHdlZW4odGNYLCB5ICsgMywgdGNYLCB5ICsgaCAtIDMpO1xuICAgIH1cblxuICAgIGNvbnN0IGhpc3QgPSB0aGlzLnNpbS5yZXNpc3RhbmNlSGlzdG9yeTtcbiAgICBpZiAoaGlzdC5sZW5ndGggPj0gMikge1xuICAgICAgZy5saW5lU3R5bGUoMS44LCBzLmlzU3VwZXJjb25kdWN0aW5nID8gMHgzNGY1YTggOiAweDM4ZjJmZiwgMC45NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBoaXN0Lmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gaGlzdFtpXTtcbiAgICAgICAgY29uc3QgcHggPSB4ICsgNCArICgocHQudCAtIDQpIC8gMjkxKSAqICh3IC0gOCk7XG4gICAgICAgIGNvbnN0IHB5ID0geSArIGggLSA0IC0gTWF0aC5taW4oMSwgcHQuciAvIE1hdGgubWF4KDEsIG1hdC5iYXNlUmVzaXN0YW5jZU9obSkpICogKGggLSA4KTtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIExpdmUgY3VycmVudC1wb2ludCBnbG93aW5nIGRvdFxuICAgIGNvbnN0IGN1clggPSB4ICsgNCArICgocy50ZW1wZXJhdHVyZUsgLSA0KSAvIDI5MSkgKiAodyAtIDgpO1xuICAgIGNvbnN0IGN1clkgPSB5ICsgaCAtIDQgLSBNYXRoLm1pbigxLCBzLnJlc2lzdGFuY2VPaG0gLyBNYXRoLm1heCgxLCBtYXQuYmFzZVJlc2lzdGFuY2VPaG0pKSAqIChoIC0gOCk7XG4gICAgZy5maWxsU3R5bGUocy5pc1N1cGVyY29uZHVjdGluZyA/IDB4MzRmNWE4IDogMHgzOGYyZmYsIDEpO1xuICAgIGcuZmlsbENpcmNsZShjdXJYLCBjdXJZLCAyLjgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWFnbmV0aWNGbHV4TGluZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZmx1eEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICBpZiAocy5tYWduZXRpY0ZpZWxkVCA8IDAuMTUpIHJldHVybjtcblxuICAgIGNvbnN0IHJpZyA9IHRoaXMuc2ltLmdldFJpZygpO1xuICAgIGNvbnN0IGZpZWxkTm9ybSA9IE1hdGgubWluKDEsIHMubWFnbmV0aWNGaWVsZFQgLyBNYXRoLm1heCg0LCByaWcubWF4RmllbGRUICogMC43KSk7XG4gICAgY29uc3QgbGluZUNvdW50ID0gOTtcbiAgICBjb25zdCBzcGFuWCA9IHRoaXMucmlnVyAqIDAuNzI7XG4gICAgY29uc3QgdG9wWSA9IHRoaXMuY2hhbWJlclkgLSB0aGlzLnJpZ0ggKiAwLjQ0O1xuICAgIGNvbnN0IGJvdFkgPSB0aGlzLmNoYW1iZXJZICsgdGhpcy5yaWdIICogMC4zNDtcbiAgICBjb25zdCBwdWNrUiA9IDUyICogdGhpcy51bml0U2NhbGU7XG5cbiAgICAvLyBNZWlzc25lciBleHB1bHNpb24gc3RyZW5ndGggKDAgPSBwYXNzZXMgc3RyYWlnaHQgdGhyb3VnaCwgMSA9IGZ1bGx5IGJlbnQgYXJvdW5kIHB1Y2shKVxuICAgIGNvbnN0IGV4cHVsc2lvbiA9IHMuaXNTdXBlcmNvbmR1Y3RpbmcgPyAxLjAgOiAwLjA7XG4gICAgY29uc3QgbGluZUNvbG9yID0gcy5pc1N1cGVyY29uZHVjdGluZyA/IDB4MzhmMmZmIDogMHg0YjhlZmY7XG4gICAgY29uc3QgYWxwaGEgPSAwLjI1ICsgZmllbGROb3JtICogMC42NTtcblxuICAgIGcubGluZVN0eWxlKDEuOCArIGZpZWxkTm9ybSAqIDEuMSwgbGluZUNvbG9yLCBhbHBoYSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxpbmVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBmcmFjID0gaSAvIChsaW5lQ291bnQgLSAxKSAtIDAuNTsgLy8gLTAuNSAuLiArMC41XG4gICAgICBjb25zdCBiYXNlWCA9IHRoaXMuY3ggKyBmcmFjICogc3Bhblg7XG4gICAgICBjb25zdCBzdGVwcyA9IDE2O1xuXG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgc3QgPSAwOyBzdCA8PSBzdGVwczsgc3QrKykge1xuICAgICAgICBjb25zdCB1ID0gc3QgLyBzdGVwcztcbiAgICAgICAgY29uc3QgcHkgPSB0b3BZICsgdSAqIChib3RZIC0gdG9wWSk7XG4gICAgICAgIGNvbnN0IGR5ID0gcHkgLSB0aGlzLnB1Y2tCYXNlWTtcbiAgICAgICAgY29uc3QgZHgwID0gYmFzZVggLSB0aGlzLmN4O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeDAsIGR5KTtcblxuICAgICAgICBsZXQgcHggPSBiYXNlWDtcbiAgICAgICAgaWYgKGV4cHVsc2lvbiA+IDAuMDEgJiYgZGlzdCA8IHB1Y2tSICogMi4xKSB7XG4gICAgICAgICAgLy8gU21vb3RoIGRpcG9sZS1zdHlsZSBleHB1bHNpb24gcHVzaGluZyBtYWduZXRpYyBmaWVsZCBsaW5lcyBvdXRzaWRlIHRoZSBwdWNrXG4gICAgICAgICAgY29uc3QgcHVzaCA9IE1hdGguZXhwKC0oZHkgKiBkeSkgLyAocHVja1IgKiBwdWNrUiAqIDAuOSkpICogZXhwdWxzaW9uO1xuICAgICAgICAgIGNvbnN0IHNpZ24gPSBkeDAgPj0gMCA/IDEgOiAtMTtcbiAgICAgICAgICBjb25zdCB0YXJnZXRPdXQgPSBNYXRoLm1heChNYXRoLmFicyhkeDApLCBwdWNrUiAqIDEuMTIpO1xuICAgICAgICAgIHB4ID0gdGhpcy5jeCArIHNpZ24gKiAoTWF0aC5hYnMoZHgwKSArICh0YXJnZXRPdXQgLSBNYXRoLmFicyhkeDApKSAqIHB1c2gpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU3VidGxlIHRyYXZlbGluZyB3YXZlIHB1bHNlIGFsb25nIGZsdXggbGluZXNcbiAgICAgICAgcHggKz0gTWF0aC5zaW4odSAqIE1hdGguUEkgKiAyIC0gdGhpcy5lbGFwc2VkICogNC41ICsgaSkgKiAxLjggKiBmaWVsZE5vcm07XG5cbiAgICAgICAgaWYgKHN0ID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZUNoYW1iZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnBhcnRpY2xlR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGNvbnN0IGJveFcgPSB0aGlzLnJpZ1cgKiAwLjU0O1xuICAgIGNvbnN0IGJveEggPSAzOCAqIHRoaXMudW5pdFNjYWxlO1xuICAgIGNvbnN0IGJveFggPSB0aGlzLmN4IC0gYm94VyAqIDAuNTtcbiAgICBjb25zdCBib3hZID0gdGhpcy5jaGFtYmVyWSArIHRoaXMucmlnSCAqIDAuNSAtIGJveEggLSA4ICogdGhpcy51bml0U2NhbGU7XG5cbiAgICAvLyBNaWNyb3Njb3BpYyBlbGVjdHJvbiBsYXR0aWNlIHdpbmRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MDMwYjFhLCAwLjkpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJveFgsIGJveFksIGJveFcsIGJveEgsIDYpO1xuICAgIGcubGluZVN0eWxlKDEsIHMuaXNTdXBlcmNvbmR1Y3RpbmcgPyAweDM0ZjVhOCA6IDB4MmI3Y2ZmLCAwLjcpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYm94WCwgYm94WSwgYm94VywgYm94SCwgNik7XG5cbiAgICAvLyBMYXR0aWNlIGlvbiBkb3RzXG4gICAgY29uc3QgY29scyA9IDc7XG4gICAgY29uc3Qgcm93cyA9IDI7XG4gICAgY29uc3QgdGVtcEppdHRlciA9IChzLnRlbXBlcmF0dXJlSyAvIDI5NSkgKiAyLjIgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICBnLmZpbGxTdHlsZSgweDI4NTY4ZiwgMC42NSk7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IGl4ID0gYm94WCArICgoYyArIDAuNSkgLyBjb2xzKSAqIGJveFcgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxOCArIGMgKiAzICsgcikgKiB0ZW1wSml0dGVyO1xuICAgICAgICBjb25zdCBpeSA9IGJveFkgKyAoKHIgKyAwLjUpIC8gcm93cykgKiBib3hIICsgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMTUgKyBjICsgciAqIDUpICogdGVtcEppdHRlcjtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGl4LCBpeSwgMi4yICogdGhpcy51bml0U2NhbGUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEVsZWN0cm9ucyAvIENvb3BlciBQYWlyc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5lbGVjdHJvbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSB0aGlzLmVsZWN0cm9uc1tpXTtcbiAgICAgIGlmIChzLmlzU3VwZXJjb25kdWN0aW5nKSB7XG4gICAgICAgIC8vIFBhaXIgdXAgc21vb3RobHkgaW4gc3RyYWlnaHQgemVyby1yZXNpc3RhbmNlIGxhbmVzIVxuICAgICAgICBjb25zdCBwYWlySWR4ID0gTWF0aC5mbG9vcihpIC8gMik7XG4gICAgICAgIGNvbnN0IGlzU2Vjb25kID0gaSAlIDIgPT09IDE7XG4gICAgICAgIGNvbnN0IGxlYWQgPSB0aGlzLmVsZWN0cm9uc1twYWlySWR4ICogMl07XG4gICAgICAgIGlmICghaXNTZWNvbmQpIHtcbiAgICAgICAgICBlLnggKz0gMC45NSAqIGR0O1xuICAgICAgICAgIGlmIChlLnggPiAxKSBlLnggPSAtMTtcbiAgICAgICAgICBlLnkgKz0gKGUubGFuZSAtIGUueSkgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGUueCA9IGxlYWQueCAtIDAuMTI7XG4gICAgICAgICAgaWYgKGUueCA8IC0xKSBlLnggKz0gMjtcbiAgICAgICAgICBlLnkgPSBsZWFkLnk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgcHggPSBib3hYICsgKChlLnggKyAxKSAqIDAuNSkgKiBib3hXO1xuICAgICAgICBjb25zdCBweSA9IGJveFkgKyAoKGUueSArIDEpICogMC41KSAqIGJveEg7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MzhmMmZmLCAwLjk1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgMi44ICogdGhpcy51bml0U2NhbGUpO1xuICAgICAgICBpZiAoaXNTZWNvbmQgJiYgTWF0aC5hYnMobGVhZC54IC0gZS54KSA8IDAuMykge1xuICAgICAgICAgIGNvbnN0IGx4ID0gYm94WCArICgobGVhZC54ICsgMSkgKiAwLjUpICogYm94VztcbiAgICAgICAgICBjb25zdCBseSA9IGJveFkgKyAoKGxlYWQueSArIDEpICogMC41KSAqIGJveEg7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMS40LCAweDM0ZjVhOCwgMC44NSk7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihweCwgcHksIGx4LCBseSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIE5vcm1hbCByZXNpc3RpdmUgc3RhdGU6IGNoYW90aWMgdGhlcm1hbCBzY2F0dGVyaW5nIG9mZiBsYXR0aWNlIGlvbnMhXG4gICAgICAgIGNvbnN0IHNwZWVkTXVsID0gMC40ICsgKHMudGVtcGVyYXR1cmVLIC8gMjk1KSAqIDEuMTtcbiAgICAgICAgZS54ICs9IGUudnggKiBzcGVlZE11bCAqIGR0O1xuICAgICAgICBlLnkgKz0gZS52eSAqIHNwZWVkTXVsICogZHQ7XG4gICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgZHQgKiAzLjUgKiBzcGVlZE11bCkge1xuICAgICAgICAgIGUudnkgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjY7XG4gICAgICAgICAgZS52eCA9IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC43O1xuICAgICAgICB9XG4gICAgICAgIGlmIChlLnggPiAxKSBlLnggPSAtMTtcbiAgICAgICAgaWYgKGUueSA+IDAuODgpIHtcbiAgICAgICAgICBlLnkgPSAwLjg4O1xuICAgICAgICAgIGUudnkgPSAtTWF0aC5hYnMoZS52eSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS55IDwgLTAuODgpIHtcbiAgICAgICAgICBlLnkgPSAtMC44ODtcbiAgICAgICAgICBlLnZ5ID0gTWF0aC5hYnMoZS52eSk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgcHggPSBib3hYICsgKChlLnggKyAxKSAqIDAuNSkgKiBib3hXO1xuICAgICAgICBjb25zdCBweSA9IGJveFkgKyAoKGUueSArIDEpICogMC41KSAqIGJveEg7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmY5ZjQzLCAwLjkpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCAyLjQgKiB0aGlzLnVuaXRTY2FsZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnhQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZnhQYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmZ4UGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5meFBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSAqIDAuODUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiAoMC41ICsgMC41ICogYWxwaGEpKTtcbiAgICB9XG5cbiAgICAvLyBRdWVuY2ggc2NyZWVuIGZsYXNoIG92ZXJsYXlcbiAgICBpZiAodGhpcy5zaW0uc3RhdGUucXVlbmNoRmxhc2ggPiAwLjAxKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmM2I1YywgdGhpcy5zaW0uc3RhdGUucXVlbmNoRmxhc2ggKiAwLjM2KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTWF0ZXJpYWxTcGVjLCBSaWdTcGVjIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUklHUzogUmlnU3BlY1tdID0gW1xuICB7XG4gICAgdGllcjogMSxcbiAgICBuYW1lOiAnQmVuY2h0b3AgQ3J5by1SaWcgTWsuSScsXG4gICAgc2hvcnROYW1lOiAnQmVuY2h0b3AgQ3J5bycsXG4gICAgbWF4RmllbGRUOiAxMCxcbiAgICBjb29saW5nUG93ZXI6IDEuMCxcbiAgICBzdGFiaWxpdHlCb251czogMS4wLFxuICAgIHJlcXVpcmVkUHVibGlzaGVkOiAwLFxuICAgIGRlc2NyaXB0aW9uOiAnU3RhcnRlciB1bml2ZXJzaXR5IGNyeW9zdGF0IHdpdGggTGlxdWlkIE5pdHJvZ2VuICg3NyBLKSBhbmQgTGlxdWlkIEhlbGl1bSAoNCBLKSBwb3J0cyBhbmQgYSAxMCBUZXNsYSBlbGVjdHJvbWFnbmV0LicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1NpbWlsYXIgdG8gYmVuY2h0b3AgY3J5b3N0YXRzIHVzZWQgaW4gdW5pdmVyc2l0eSBwaHlzaWNzIGxhYnMgdG8gZGVtb25zdHJhdGUgWUJDTyBsZXZpdGF0aW9uLicsXG4gIH0sXG4gIHtcbiAgICB0aWVyOiAyLFxuICAgIG5hbWU6ICdNUkktR3JhZGUgU3VwZXItUmlnIE1rLklJJyxcbiAgICBzaG9ydE5hbWU6ICdNUkktR3JhZGUgUmlnJyxcbiAgICBtYXhGaWVsZFQ6IDE2LFxuICAgIGNvb2xpbmdQb3dlcjogMS4zNSxcbiAgICBzdGFiaWxpdHlCb251czogMS4zNSxcbiAgICByZXF1aXJlZFB1Ymxpc2hlZDogMixcbiAgICBkZXNjcmlwdGlvbjogJ0hpZ2gtZmllbGQgMTYgVGVzbGEgaG9zcGl0YWwtZ3JhZGUgY3J5b3N0YXQgd2l0aCBwcmVjaXNpb24gdmFwb3Itc2hpZWxkIGNvb2xpbmcuIFVubG9ja3MgQlNDQ08gUG93ZXIgUmliYm9uIHRlc3RpbmcuJyxcbiAgICByZWFsV29ybGROb3RlOiAnTW9kZXJuIGhvc3BpdGFsIE1SSSBzY2FubmVycyByZWx5IG9uIHN1cGVyY29uZHVjdGluZyBjb2lscyBjb29sZWQgaW4gbGlxdWlkIGhlbGl1bSB0byBjcmVhdGUgc3RlYWR5IG11bHRpLVRlc2xhIGZpZWxkcy4nLFxuICB9LFxuICB7XG4gICAgdGllcjogMyxcbiAgICBuYW1lOiAnRnVzaW9uLUdyYWRlIFRva2FtYWsgUmlnIE1rLklJSScsXG4gICAgc2hvcnROYW1lOiAnRnVzaW9uLUdyYWRlIFJpZycsXG4gICAgbWF4RmllbGRUOiAyNSxcbiAgICBjb29saW5nUG93ZXI6IDEuNyxcbiAgICBzdGFiaWxpdHlCb251czogMS43NSxcbiAgICByZXF1aXJlZFB1Ymxpc2hlZDogNCxcbiAgICBkZXNjcmlwdGlvbjogJ0V4dHJlbWUgMjUgVGVzbGEgcmVzZWFyY2ggbWFnbmV0IGJheSB3aXRoIGFjdGl2ZSBxdWVuY2gtZGFtcGluZyBjb2lscy4gVW5sb2NrcyBSRUJDTyBGdXNpb24gVGFwZSB0ZXN0aW5nLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ0NvbXBhY3QgZnVzaW9uIHJlYWN0b3JzIHVzZSBoaWdoLXRlbXBlcmF0dXJlIHN1cGVyY29uZHVjdGluZyBSRUJDTyB0YXBlcyB0byBjb25maW5lIHN1cGVyLWhvdCBwbGFzbWEgaW4gMjArIFRlc2xhIGZpZWxkcy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IE1BVEVSSUFMUzogTWF0ZXJpYWxTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ3liY28nLFxuICAgIG5hbWU6ICdZQkNPIENlcmFtaWMnLFxuICAgIGZvcm11bGE6ICdZQmFcdTIwODJDdVx1MjA4M09cdTIwODcnLFxuICAgIHRjSzogOTIsXG4gICAgaGNUOiAxNi4wLFxuICAgIGJhc2VSZXNpc3RhbmNlT2htOiA0OCxcbiAgICBpc1RydWVTdXBlcmNvbmR1Y3RvcjogdHJ1ZSxcbiAgICBjb3N0UnA6IDAsXG4gICAgcmV3YXJkUnA6IDc1LFxuICAgIHJlcXVpcmVkUmlnVGllcjogMSxcbiAgICBjb29saW5nU2Vuc2l0aXZpdHk6IDEuMCxcbiAgICBkZXNjcmlwdGlvbjogJ0EgZmFtb3VzIFwiaGlnaC10ZW1wZXJhdHVyZVwiIGNlcmFtaWMgc3VwZXJjb25kdWN0b3IgdGhhdCB3b3JrcyBhYm92ZSB0aGUgNzcgSyBib2lsaW5nIHBvaW50IG9mIGFmZm9yZGFibGUgTGlxdWlkIE5pdHJvZ2VuIScsXG4gICAgcmVhbFdvcmxkVXNlOiAnVXNlZCBpbiBtYWdsZXYgcHJvdG90eXBlcywgZmF1bHQtY3VycmVudCBsaW1pdGVycywgYW5kIGhpZ2gtZWZmaWNpZW5jeSBwb3dlciBjYWJsZXMuJyxcbiAgICBjbGFpbU5vdGU6ICdTdGFuZGFyZCBiYXNlbGluZSBtYXRlcmlhbC4gQ29vbCBiZWxvdyA5MiBLIHdpdGggTE5cdTIwODIgYW5kIGFwcGx5IDEuNVx1MjAxMzQuNSBULicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xrOTk5JyxcbiAgICBuYW1lOiAnVmlyYWwgXCJSb29tLVRlbXBcIiBDcnlzdGFsJyxcbiAgICBmb3JtdWxhOiAnQ3UtUGItQXBhdGl0ZSAoQ2xhaW0pJyxcbiAgICB0Y0s6IDI5NSxcbiAgICBoY1Q6IDUuMCxcbiAgICBiYXNlUmVzaXN0YW5jZU9obTogNjIsXG4gICAgbWluRmFrZVJlc2lzdGFuY2VPaG06IDE0LjIsXG4gICAgaXNUcnVlU3VwZXJjb25kdWN0b3I6IGZhbHNlLFxuICAgIGlzSHlwZWRDbGFpbTogdHJ1ZSxcbiAgICBjb3N0UnA6IDYwLFxuICAgIHJld2FyZFJwOiA5NSxcbiAgICByZXF1aXJlZFJpZ1RpZXI6IDEsXG4gICAgY29vbGluZ1NlbnNpdGl2aXR5OiAwLjg1LFxuICAgIGRlc2NyaXB0aW9uOiAnQSB2aXJhbCBwcmVwcmludCBjbGFpbXMgdGhpcyBjcnlzdGFsIHN1cGVyY29uZHVjdHMgYXQgcm9vbSB0ZW1wZXJhdHVyZSEgVGVzdCBpdCBjYXJlZnVsbHlcdTIwMTRkb2VzIHJlc2lzdGFuY2UgYWN0dWFsbHkgcmVhY2ggMC4wMDAgXHUwM0E5PycsXG4gICAgcmVhbFdvcmxkVXNlOiAnUmVhbCBzY2llbmNlIGRlbWFuZHMgaW5kZXBlbmRlbnQgcmVwbGljYXRpb24uIFBhcnRpYWwgZGlhbWFnbmV0aWMgdGlsdGluZyBjYW4gbG9vayBsaWtlIGxldml0YXRpb24gd2l0aG91dCB0cnVlIHplcm8gcmVzaXN0YW5jZSEnLFxuICAgIGNsYWltTm90ZTogJ0h5cGVkIENsYWltISBUZXN0IGNvb2xpbmcgYmVsb3cgODAgSyAmIGZpZWxkIFx1MjI2NSAyLjAgVCB0byBnYXRoZXIgZXZpZGVuY2UgYW5kIGRlYnVuay4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICduYnRpJyxcbiAgICBuYW1lOiAnTmlvYml1bS1UaXRhbml1bScsXG4gICAgZm9ybXVsYTogJ05iVGkgQWxsb3knLFxuICAgIHRjSzogOS44LFxuICAgIGhjVDogMTAuNSxcbiAgICBiYXNlUmVzaXN0YW5jZU9obTogMzQsXG4gICAgaXNUcnVlU3VwZXJjb25kdWN0b3I6IHRydWUsXG4gICAgY29zdFJwOiA3MCxcbiAgICByZXdhcmRScDogMTAwLFxuICAgIHJlcXVpcmVkUmlnVGllcjogMSxcbiAgICBjb29saW5nU2Vuc2l0aXZpdHk6IDEuMjUsXG4gICAgZGVzY3JpcHRpb246ICdUaGUgZmxleGlibGUgbWV0YWwgd29ya2hvcnNlIG9mIHN1cGVyY29uZHVjdGluZyBtYWduZXRzXHUyMDE0YnV0IGl0IHJlcXVpcmVzIExpcXVpZCBIZWxpdW0gKDQgSykgdG8gY3Jvc3MgaXRzIDkuOCBLIGJvdW5kYXJ5IScsXG4gICAgcmVhbFdvcmxkVXNlOiAnUG93ZXJzIGFsbW9zdCBldmVyeSBob3NwaXRhbCBNUkkgbWFjaGluZSBhbmQgcGFydGljbGUgYWNjZWxlcmF0b3IgZGlwb2xlIG1hZ25ldCBvbiBFYXJ0aC4nLFxuICAgIGNsYWltTm90ZTogJ1N3aXRjaCBjb29sYW50IHRvIExIZSAoNCBLKSBhbmQgY29vbCBnZW50bHkgYmVsb3cgOS44IEsgdG8gYXZvaWQgdGhlcm1hbCBzaG9jay4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZ2IyJyxcbiAgICBuYW1lOiAnTWFnbmVzaXVtIERpYm9yaWRlJyxcbiAgICBmb3JtdWxhOiAnTWdCXHUyMDgyJyxcbiAgICB0Y0s6IDM5LFxuICAgIGhjVDogOS41LFxuICAgIGJhc2VSZXNpc3RhbmNlT2htOiA0MCxcbiAgICBpc1RydWVTdXBlcmNvbmR1Y3RvcjogdHJ1ZSxcbiAgICBjb3N0UnA6IDk1LFxuICAgIHJld2FyZFJwOiAxMjAsXG4gICAgcmVxdWlyZWRSaWdUaWVyOiAxLFxuICAgIGNvb2xpbmdTZW5zaXRpdml0eTogMS4xNSxcbiAgICBkZXNjcmlwdGlvbjogJ0FuIGFmZm9yZGFibGUsIGxpZ2h0d2VpZ2h0IHR3by1lbGVtZW50IGNvbXBvdW5kIHRoYXQgdHJhbnNpdGlvbnMgYXQgMzkgS1x1MjAxNGJyaWRnZWFibGUgd2l0aCBjb21wYWN0IGhlbGl1bSBjcnlvY29vbGVycy4nLFxuICAgIHJlYWxXb3JsZFVzZTogJ1Byb21pc2luZyBmb3IgbmV4dC1nZW5lcmF0aW9uIGhlbGl1bS1mcmVlIE1SSSBzY2FubmVycyBhbmQgc3VwZXJjb25kdWN0aW5nIHdpbmQtdHVyYmluZSBnZW5lcmF0b3JzLicsXG4gICAgY2xhaW1Ob3RlOiAnUmVxdWlyZXMgTEhlICg0IEspIGNvb2xhbnQgdG8gZGlwIGJlbG93IDM5IEsgd2hpbGUgYmFsYW5jaW5nIHRoZXJtYWwgc3RhYmlsaXR5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JzY2NvJyxcbiAgICBuYW1lOiAnQlNDQ08gUG93ZXIgUmliYm9uJyxcbiAgICBmb3JtdWxhOiAnQmlcdTIwODJTclx1MjA4MkNhXHUyMDgyQ3VcdTIwODNPXHUyMDgxXHUyMDgwJyxcbiAgICB0Y0s6IDEwOCxcbiAgICBoY1Q6IDE1LjAsXG4gICAgYmFzZVJlc2lzdGFuY2VPaG06IDUyLFxuICAgIGlzVHJ1ZVN1cGVyY29uZHVjdG9yOiB0cnVlLFxuICAgIGNvc3RScDogMTMwLFxuICAgIHJld2FyZFJwOiAxNjAsXG4gICAgcmVxdWlyZWRSaWdUaWVyOiAyLFxuICAgIGNvb2xpbmdTZW5zaXRpdml0eTogMS4yLFxuICAgIGRlc2NyaXB0aW9uOiAnU2lsdmVyLXNoZWF0aGVkIGhpZ2gtdGVtcGVyYXR1cmUgdGFwZSBjYXBhYmxlIG9mIGNhcnJ5aW5nIG1hc3NpdmUgemVyby1sb3NzIGN1cnJlbnRzIGFjcm9zcyBjaXR5IHBvd2VyIGdyaWRzLicsXG4gICAgcmVhbFdvcmxkVXNlOiAnSW5zdGFsbGVkIGluIHJlYWwgdXJiYW4gdW5kZXJncm91bmQgc3VwZXJjb25kdWN0aW5nIHBvd2VyIGNhYmxlcyBjYXJyeWluZyA1XHUwMEQ3IG1vcmUgcG93ZXIgdGhhbiBjb3BwZXIuJyxcbiAgICBjbGFpbU5vdGU6ICdSZXF1aXJlcyBNUkktR3JhZGUgUmlnLiBIaWdoIFRjICgxMDggSykgYW5kIGhpZ2ggMTUgVCBjcml0aWNhbCBmaWVsZCBjZWlsaW5nLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlYmNvJyxcbiAgICBuYW1lOiAnUkVCQ08gRnVzaW9uIFRhcGUnLFxuICAgIGZvcm11bGE6ICdSZUJhXHUyMDgyQ3VcdTIwODNPXHUyMDg3JyxcbiAgICB0Y0s6IDkzLFxuICAgIGhjVDogMjMuMCxcbiAgICBiYXNlUmVzaXN0YW5jZU9obTogNTgsXG4gICAgaXNUcnVlU3VwZXJjb25kdWN0b3I6IHRydWUsXG4gICAgY29zdFJwOiAxODAsXG4gICAgcmV3YXJkUnA6IDI0MCxcbiAgICByZXF1aXJlZFJpZ1RpZXI6IDMsXG4gICAgY29vbGluZ1NlbnNpdGl2aXR5OiAxLjM1LFxuICAgIGRlc2NyaXB0aW9uOiAnVWx0cmEtaGlnaC1maWVsZCByYXJlLWVhcnRoIGNvYXRlZCBjb25kdWN0b3IgZW5naW5lZXJlZCB0byBzdGF5IHN1cGVyY29uZHVjdGluZyBpbnNpZGUgY29sb3NzYWwgMjArIFRlc2xhIGZ1c2lvbiBtYWduZXRzLicsXG4gICAgcmVhbFdvcmxkVXNlOiAnVGhlIGJyZWFrdGhyb3VnaCB0YXBlIG1ha2luZyBjb21wYWN0LCBjbGVhbiBudWNsZWFyIGZ1c2lvbiBwb3dlciBwbGFudHMgcG9zc2libGUuJyxcbiAgICBjbGFpbU5vdGU6ICdSZXF1aXJlcyBGdXNpb24tR3JhZGUgUmlnLiBFeHRyZW1lIDIzIFQgbWFnbmV0aWMgdG9sZXJhbmNlXHUyMDE0d2F0Y2ggcXVlbmNoIGxpbWl0cyEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldE1hdGVyaWFsQnlJZChpZDogc3RyaW5nKTogTWF0ZXJpYWxTcGVjIHtcbiAgcmV0dXJuIE1BVEVSSUFMUy5maW5kKChtKSA9PiBtLmlkID09PSBpZCkgPz8gTUFURVJJQUxTWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmlnQnlUaWVyKHRpZXI6IG51bWJlcik6IFJpZ1NwZWMge1xuICByZXR1cm4gUklHUy5maW5kKChyKSA9PiByLnRpZXIgPT09IHRpZXIpID8/IFJJR1NbMF07XG59XG4iLCAiaW1wb3J0IHsgZ2V0TWF0ZXJpYWxCeUlkLCBnZXRSaWdCeVRpZXIgfSBmcm9tICcuL2RhdGEvbWF0ZXJpYWxzJztcbmltcG9ydCB0eXBlIHsgQ2hlY2tsaXN0U3RhdGUsIENvb2xhbnRUeXBlLCBMYWJTaW1TdGF0ZSwgTWF0ZXJpYWxTcGVjLCBSaWdTcGVjIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25FbnRlclN1cGVyY29uZHVjdGluZz86IChtYXQ6IE1hdGVyaWFsU3BlYykgPT4gdm9pZDtcbiAgb25RdWVuY2g/OiAocmVhc29uOiBzdHJpbmcsIG1hdDogTWF0ZXJpYWxTcGVjKSA9PiB2b2lkO1xuICBvbkNoZWNrbGlzdEl0ZW1QYXNzZWQ/OiAoaXRlbTogJ3Jlc2lzdCcgfCAnbWVpc3NuZXInIHwgJ3N0YWJpbGl0eScpID0+IHZvaWQ7XG4gIG9uQ2hlY2tsaXN0UmVhZHk/OiAobWF0OiBNYXRlcmlhbFNwZWMpID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZUVtcHR5Q2hlY2tsaXN0KCk6IENoZWNrbGlzdFN0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICB6ZXJvUmVzaXN0YW5jZVRpbWVyOiAwLFxuICAgIHplcm9SZXNpc3RhbmNlUGFzc2VkOiBmYWxzZSxcbiAgICBtZWlzc25lclRpbWVyOiAwLFxuICAgIG1laXNzbmVyUGFzc2VkOiBmYWxzZSxcbiAgICBzdGFiaWxpdHlUaW1lcjogMCxcbiAgICBzdGFiaWxpdHlQYXNzZWQ6IGZhbHNlLFxuICAgIHRlc3RlZENvbGRFbm91Z2g6IGZhbHNlLFxuICAgIHRlc3RlZEhpZ2hGaWVsZDogZmFsc2UsXG4gICAgcmVhZHlUb1N1Ym1pdDogZmFsc2UsXG4gIH07XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTaW11bGF0aW9uIHtcbiAgcHVibGljIHN0YXRlOiBMYWJTaW1TdGF0ZTtcbiAgcHVibGljIHJlc2lzdGFuY2VIaXN0b3J5OiBBcnJheTx7IHQ6IG51bWJlcjsgcjogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgaGlzdG9yeVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsUmlnVGllciA9IDEsIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgbWF0ZXJpYWxJZDogJ3liY28nLFxuICAgICAgcmlnVGllcjogaW5pdGlhbFJpZ1RpZXIsXG4gICAgICBjb29sYW50OiAnTE4yJyxcbiAgICAgIGNvb2xpbmdWYWx2ZTogMCxcbiAgICAgIHRhcmdldEZpZWxkVDogMCxcbiAgICAgIHRlbXBlcmF0dXJlSzogMjk1LFxuICAgICAgbWFnbmV0aWNGaWVsZFQ6IDAsXG4gICAgICBjdXJyZW50SGNUOiAwLFxuICAgICAgcmVzaXN0YW5jZU9obTogNDgsXG4gICAgICB0aGVybWFsU3RhYmlsaXR5OiAxMDAsXG4gICAgICBpc1N1cGVyY29uZHVjdGluZzogZmFsc2UsXG4gICAgICBsZXZpdGF0aW9uSGVpZ2h0OiAwLFxuICAgICAgY2FycmlhZ2VYT2Zmc2V0OiAwLFxuICAgICAgY2FycmlhZ2VWZWxvY2l0eTogMC40MixcbiAgICAgIHF1ZW5jaEZsYXNoOiAwLFxuICAgICAgcXVlbmNoQ291bnQ6IDAsXG4gICAgICBzdGFiaWxpemVQdWxzZTogMCxcbiAgICAgIGFjdGl2ZURyYWdUb29sOiAnbm9uZScsXG4gICAgICBkcmFnVG9vbEludGVuc2l0eTogMCxcbiAgICAgIGNoZWNrbGlzdDogY3JlYXRlRW1wdHlDaGVja2xpc3QoKSxcbiAgICB9O1xuICB9XG5cbiAgZ2V0TWF0ZXJpYWwoKTogTWF0ZXJpYWxTcGVjIHtcbiAgICByZXR1cm4gZ2V0TWF0ZXJpYWxCeUlkKHRoaXMuc3RhdGUubWF0ZXJpYWxJZCk7XG4gIH1cblxuICBnZXRSaWcoKTogUmlnU3BlYyB7XG4gICAgcmV0dXJuIGdldFJpZ0J5VGllcih0aGlzLnN0YXRlLnJpZ1RpZXIpO1xuICB9XG5cbiAgc2V0UmlnVGllcih0aWVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnJpZ1RpZXIgPSB0aWVyO1xuICAgIGNvbnN0IHJpZyA9IHRoaXMuZ2V0UmlnKCk7XG4gICAgaWYgKHRoaXMuc3RhdGUudGFyZ2V0RmllbGRUID4gcmlnLm1heEZpZWxkVCkge1xuICAgICAgdGhpcy5zdGF0ZS50YXJnZXRGaWVsZFQgPSByaWcubWF4RmllbGRUO1xuICAgIH1cbiAgfVxuXG4gIHNlbGVjdE1hdGVyaWFsKG1hdGVyaWFsSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUubWF0ZXJpYWxJZCA9IG1hdGVyaWFsSWQ7XG4gICAgdGhpcy5yZXNldENoYW1iZXIoZmFsc2UpO1xuICB9XG5cbiAgc2V0Q29vbGFudChjb29sYW50OiBDb29sYW50VHlwZSk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuY29vbGFudCA9IGNvb2xhbnQ7XG4gIH1cblxuICBzZXRDb29saW5nVmFsdmUodmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuY29vbGluZ1ZhbHZlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB2YWx1ZSkpO1xuICB9XG5cbiAgc2V0VGFyZ2V0RmllbGQodGVzbGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJpZyA9IHRoaXMuZ2V0UmlnKCk7XG4gICAgdGhpcy5zdGF0ZS50YXJnZXRGaWVsZFQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihyaWcubWF4RmllbGRULCB0ZXNsYSkpO1xuICB9XG5cbiAgc2V0RHJhZ1Rvb2wodG9vbDogJ25vbmUnIHwgJ2NyeW8nIHwgJ2ZsdXgnIHwgJ3N0YWJpbGl6ZXInLCBpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuYWN0aXZlRHJhZ1Rvb2wgPSB0b29sO1xuICAgIHRoaXMuc3RhdGUuZHJhZ1Rvb2xJbnRlbnNpdHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBpbnRlbnNpdHkpKTtcbiAgfVxuXG4gIHRyaWdnZXJTdGFiaWxpemVQdWxzZSgpOiB2b2lkIHtcbiAgICBjb25zdCByaWcgPSB0aGlzLmdldFJpZygpO1xuICAgIHRoaXMuc3RhdGUudGhlcm1hbFN0YWJpbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0ZS50aGVybWFsU3RhYmlsaXR5ICsgMjYgKiByaWcuc3RhYmlsaXR5Qm9udXMpO1xuICAgIHRoaXMuc3RhdGUuc3RhYmlsaXplUHVsc2UgPSAxLjA7XG4gIH1cblxuICByZXNldENoYW1iZXIoaXNRdWVuY2ggPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IG1hdCA9IHRoaXMuZ2V0TWF0ZXJpYWwoKTtcbiAgICB0aGlzLnN0YXRlLnRlbXBlcmF0dXJlSyA9IDI5NTtcbiAgICB0aGlzLnN0YXRlLm1hZ25ldGljRmllbGRUID0gMDtcbiAgICB0aGlzLnN0YXRlLnRhcmdldEZpZWxkVCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5jb29saW5nVmFsdmUgPSAwO1xuICAgIHRoaXMuc3RhdGUuY3VycmVudEhjVCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5yZXNpc3RhbmNlT2htID0gbWF0LmJhc2VSZXNpc3RhbmNlT2htO1xuICAgIHRoaXMuc3RhdGUudGhlcm1hbFN0YWJpbGl0eSA9IDEwMDtcbiAgICB0aGlzLnN0YXRlLmlzU3VwZXJjb25kdWN0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5sZXZpdGF0aW9uSGVpZ2h0ID0gMDtcbiAgICB0aGlzLnN0YXRlLmNhcnJpYWdlWE9mZnNldCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5jaGVja2xpc3QgPSBjcmVhdGVFbXB0eUNoZWNrbGlzdCgpO1xuICAgIHRoaXMucmVzaXN0YW5jZUhpc3RvcnkgPSBbeyB0OiAyOTUsIHI6IG1hdC5iYXNlUmVzaXN0YW5jZU9obSB9XTtcbiAgICBpZiAoaXNRdWVuY2gpIHtcbiAgICAgIHRoaXMuc3RhdGUucXVlbmNoRmxhc2ggPSAxLjA7XG4gICAgICB0aGlzLnN0YXRlLnF1ZW5jaENvdW50ICs9IDE7XG4gICAgfVxuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIGlmIChjbGFtcGVkRHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3QgbWF0ID0gdGhpcy5nZXRNYXRlcmlhbCgpO1xuICAgIGNvbnN0IHJpZyA9IHRoaXMuZ2V0UmlnKCk7XG5cbiAgICAvLyBEZWNheSB0cmFuc2llbnQgdmlzdWFsIGVmZmVjdHNcbiAgICBpZiAocy5xdWVuY2hGbGFzaCA+IDApIHMucXVlbmNoRmxhc2ggPSBNYXRoLm1heCgwLCBzLnF1ZW5jaEZsYXNoIC0gY2xhbXBlZER0ICogMS42KTtcbiAgICBpZiAocy5zdGFiaWxpemVQdWxzZSA+IDApIHMuc3RhYmlsaXplUHVsc2UgPSBNYXRoLm1heCgwLCBzLnN0YWJpbGl6ZVB1bHNlIC0gY2xhbXBlZER0ICogMi4yKTtcblxuICAgIC8vIEVmZmVjdGl2ZSBjb29saW5nIHZhbHZlIChzbGlkZXIgKyBhY3RpdmUgY3J5byBkcmFnIHRvb2wpXG4gICAgY29uc3QgZHJhZ0NyeW9Cb29zdCA9IHMuYWN0aXZlRHJhZ1Rvb2wgPT09ICdjcnlvJyA/IHMuZHJhZ1Rvb2xJbnRlbnNpdHkgKiA4NSA6IDA7XG4gICAgY29uc3QgZWZmZWN0aXZlVmFsdmUgPSBNYXRoLm1pbigxMTUsIHMuY29vbGluZ1ZhbHZlICsgZHJhZ0NyeW9Cb29zdCk7XG4gICAgY29uc3QgY29vbGFudEZsb29yID0gcy5jb29sYW50ID09PSAnTE4yJyA/IDc3IDogNDtcblxuICAgIC8vIEVmZmVjdGl2ZSB0YXJnZXQgbWFnbmV0aWMgZmllbGQgKHNsaWRlciBvciBmbHV4IGRyYWcgdG9vbClcbiAgICBsZXQgZGVzaXJlZEZpZWxkID0gcy50YXJnZXRGaWVsZFQ7XG4gICAgaWYgKHMuYWN0aXZlRHJhZ1Rvb2wgPT09ICdmbHV4Jykge1xuICAgICAgZGVzaXJlZEZpZWxkID0gTWF0aC5taW4ocmlnLm1heEZpZWxkVCwgTWF0aC5tYXgoZGVzaXJlZEZpZWxkLCBzLmRyYWdUb29sSW50ZW5zaXR5ICogcmlnLm1heEZpZWxkVCAqIDAuODUpKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGhseSByYW1wIG1hZ25ldGljIGZpZWxkXG4gICAgY29uc3QgZmllbGREaWZmID0gZGVzaXJlZEZpZWxkIC0gcy5tYWduZXRpY0ZpZWxkVDtcbiAgICBzLm1hZ25ldGljRmllbGRUICs9IGZpZWxkRGlmZiAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDQuNSk7XG4gICAgaWYgKE1hdGguYWJzKGZpZWxkRGlmZikgPCAwLjAxKSBzLm1hZ25ldGljRmllbGRUID0gZGVzaXJlZEZpZWxkO1xuXG4gICAgLy8gVGVtcGVyYXR1cmUgZHluYW1pY3NcbiAgICBjb25zdCBhbWJpZW50SGVhdExlYWsgPSAoMjk1IC0gcy50ZW1wZXJhdHVyZUspICogMC4wNDU7IC8vIEdlbnRsZSB3YXJtaW5nIGJhY2sgdG93YXJkIHJvb20gdGVtcFxuICAgIGNvbnN0IGVkZHlIZWF0aW5nID0gIXMuaXNTdXBlcmNvbmR1Y3RpbmcgPyBzLm1hZ25ldGljRmllbGRUICogMC43NSA6IDA7XG4gICAgbGV0IGNvb2xpbmdEZWx0YSA9IDA7XG4gICAgaWYgKGVmZmVjdGl2ZVZhbHZlID4gMCAmJiBzLnRlbXBlcmF0dXJlSyA+IGNvb2xhbnRGbG9vcikge1xuICAgICAgY29uc3QgdGVtcFNwYW4gPSBNYXRoLm1heCg2LCBzLnRlbXBlcmF0dXJlSyAtIGNvb2xhbnRGbG9vcik7XG4gICAgICBjb29saW5nRGVsdGEgPSAoZWZmZWN0aXZlVmFsdmUgLyAxMDApICogNTggKiByaWcuY29vbGluZ1Bvd2VyICogTWF0aC5taW4oMS4yNSwgdGVtcFNwYW4gLyA0MCArIDAuMzUpO1xuICAgIH1cblxuICAgIHMudGVtcGVyYXR1cmVLICs9IChhbWJpZW50SGVhdExlYWsgKyBlZGR5SGVhdGluZyAtIGNvb2xpbmdEZWx0YSkgKiBjbGFtcGVkRHQ7XG4gICAgcy50ZW1wZXJhdHVyZUsgPSBNYXRoLm1heChjb29sYW50Rmxvb3IsIE1hdGgubWluKDI5NSwgcy50ZW1wZXJhdHVyZUspKTtcblxuICAgIC8vIENhbGN1bGF0ZSBjcml0aWNhbCBtYWduZXRpYyBmaWVsZCBIYyhUKSA9IEhjMCAqICgxIC0gKFQvVGMpXjIpXG4gICAgbGV0IGhjVCA9IDA7XG4gICAgaWYgKG1hdC5pc1RydWVTdXBlcmNvbmR1Y3RvciAmJiBzLnRlbXBlcmF0dXJlSyA8IG1hdC50Y0spIHtcbiAgICAgIGNvbnN0IHJhdGlvID0gcy50ZW1wZXJhdHVyZUsgLyBtYXQudGNLO1xuICAgICAgaGNUID0gbWF0LmhjVCAqIE1hdGgubWF4KDAsIDEgLSByYXRpbyAqIHJhdGlvKTtcbiAgICB9XG4gICAgcy5jdXJyZW50SGNUID0gaGNUO1xuXG4gICAgY29uc3Qgd2FzU3VwZXIgPSBzLmlzU3VwZXJjb25kdWN0aW5nO1xuXG4gICAgLy8gVGhlcm1hbCBzdGFiaWxpdHkgZHluYW1pY3NcbiAgICBsZXQgc3RhYmlsaXR5Q2hhbmdlID0gNC41ICogcmlnLnN0YWJpbGl0eUJvbnVzOyAvLyBOYXR1cmFsIHJlY292ZXJ5IHdoZW4gY2FsbVxuXG4gICAgLy8gVGhlcm1hbCBzaG9jayBpZiBibGFzdGluZyBjcnlvIHZhbHZlID4gODUlXG4gICAgaWYgKGVmZmVjdGl2ZVZhbHZlID4gODUpIHtcbiAgICAgIGNvbnN0IHNob2NrID0gKChlZmZlY3RpdmVWYWx2ZSAtIDg1KSAvIDE1KSAqIDE0ICogbWF0LmNvb2xpbmdTZW5zaXRpdml0eSAvIHJpZy5zdGFiaWxpdHlCb251cztcbiAgICAgIHN0YWJpbGl0eUNoYW5nZSAtPSBzaG9jaztcbiAgICB9XG5cbiAgICAvLyBNYWduZXRpYyBzdHJlc3Mgd2hlbiBhcHByb2FjaGluZyBIYyhUKSBvciBhcHBseWluZyBzdHJvbmcgZmllbGQgd2hpbGUgd2FybVxuICAgIGlmIChtYXQuaXNUcnVlU3VwZXJjb25kdWN0b3IgJiYgcy50ZW1wZXJhdHVyZUsgPCBtYXQudGNLKSB7XG4gICAgICBpZiAoaGNUID4gMC4yICYmIHMubWFnbmV0aWNGaWVsZFQgPiBoY1QgKiAwLjgyKSB7XG4gICAgICAgIGNvbnN0IG1hcmdpbiA9IChzLm1hZ25ldGljRmllbGRUIC0gaGNUICogMC44MikgLyBNYXRoLm1heCgwLjUsIGhjVCAqIDAuMTgpO1xuICAgICAgICBzdGFiaWxpdHlDaGFuZ2UgLT0gTWF0aC5taW4oMzUsIG1hcmdpbiAqIDI0KSAvIHJpZy5zdGFiaWxpdHlCb251cztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHMubWFnbmV0aWNGaWVsZFQgPiA1LjApIHtcbiAgICAgIHN0YWJpbGl0eUNoYW5nZSAtPSAocy5tYWduZXRpY0ZpZWxkVCAtIDUuMCkgKiAyLjIgLyByaWcuc3RhYmlsaXR5Qm9udXM7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIHRoZXJtYWwgc3RhYmlsaXplciBkcmFnIHRvb2wgYm9vc3RzIHN0YWJpbGl0eSBxdWlja2x5XG4gICAgaWYgKHMuYWN0aXZlRHJhZ1Rvb2wgPT09ICdzdGFiaWxpemVyJykge1xuICAgICAgc3RhYmlsaXR5Q2hhbmdlICs9IDM4ICogcy5kcmFnVG9vbEludGVuc2l0eSAqIHJpZy5zdGFiaWxpdHlCb251cztcbiAgICB9XG5cbiAgICBzLnRoZXJtYWxTdGFiaWxpdHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHMudGhlcm1hbFN0YWJpbGl0eSArIHN0YWJpbGl0eUNoYW5nZSAqIGNsYW1wZWREdCkpO1xuXG4gICAgLy8gQ2hlY2sgZm9yIFRoZXJtYWwgT3ZlcmxvYWQgKFF1ZW5jaCEpXG4gICAgaWYgKHMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmIChzLnRoZXJtYWxTdGFiaWxpdHkgPD0gMC4xKSB7XG4gICAgICAgIHRoaXMucmVzZXRDaGFtYmVyKHRydWUpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblF1ZW5jaD8uKFxuICAgICAgICAgICdUaGVybWFsIHN0YWJpbGl0eSBjb2xsYXBzZWQhIFRyeSBsb3dlcmluZyBDcnlvIFZhbHZlIEZsb3cgYmVsb3cgODAlIG9yIHVzaW5nIHRoZSBUaGVybWFsIFN0YWJpbGl6ZXIgdG9vbCBzbyB0aGUgc2FtcGxlIGNvb2xzIHNtb290aGx5LicsXG4gICAgICAgICAgbWF0LFxuICAgICAgICApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh3YXNTdXBlciAmJiBzLm1hZ25ldGljRmllbGRUID49IDIuMCAmJiAocy50ZW1wZXJhdHVyZUsgPj0gbWF0LnRjSyB8fCBzLm1hZ25ldGljRmllbGRUID4gaGNUICogMS4wMykpIHtcbiAgICAgICAgY29uc3QgcmVhc29uID1cbiAgICAgICAgICBzLnRlbXBlcmF0dXJlSyA+PSBtYXQudGNLXG4gICAgICAgICAgICA/IGBUZW1wZXJhdHVyZSB3YXJtZWQgcGFzdCBUYyAoJHttYXQudGNLfSBLKSB3aGlsZSBjYXJyeWluZyAke3MubWFnbmV0aWNGaWVsZFQudG9GaXhlZCgxKX0gVCEgS2VlcCBzdGVhZHkgY3J5byBmbG93IHNvIGhlYXQgbGVhayBuZXZlciBicmVha3MgdGhlIHN1cGVyY29uZHVjdGluZyBzdGF0ZS5gXG4gICAgICAgICAgICA6IGBNYWduZXRpYyBmaWVsZCBleGNlZWRlZCB0aGUgY3JpdGljYWwgYm91bmRhcnkgSGMgKCR7aGNULnRvRml4ZWQoMSl9IFQpIGF0ICR7cy50ZW1wZXJhdHVyZUsudG9GaXhlZCgwKX0gSyEgQ29vbCBmdXJ0aGVyIGJlbG93IFRjIGJlZm9yZSBwdXNoaW5nIGhpZ2hlciBUZXNsYSBmaWVsZHMuYDtcbiAgICAgICAgdGhpcy5yZXNldENoYW1iZXIodHJ1ZSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUXVlbmNoPy4ocmVhc29uLCBtYXQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIFN1cGVyY29uZHVjdGluZyBzdGF0ZSAmIEVsZWN0cmljYWwgUmVzaXN0YW5jZVxuICAgIGlmIChtYXQuaXNUcnVlU3VwZXJjb25kdWN0b3IgJiYgcy50ZW1wZXJhdHVyZUsgPCBtYXQudGNLICYmIHMubWFnbmV0aWNGaWVsZFQgPD0gaGNUKSB7XG4gICAgICBzLmlzU3VwZXJjb25kdWN0aW5nID0gdHJ1ZTtcbiAgICAgIHMucmVzaXN0YW5jZU9obSA9IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHMuaXNTdXBlcmNvbmR1Y3RpbmcgPSBmYWxzZTtcbiAgICAgIGlmIChtYXQuaXNUcnVlU3VwZXJjb25kdWN0b3IpIHtcbiAgICAgICAgLy8gTWV0YWxsaWMvY2VyYW1pYyBsaW5lYXIgZHJvcCBkb3duIHRvd2FyZCBUY1xuICAgICAgICBjb25zdCBub3JtID0gTWF0aC5tYXgoMCwgKHMudGVtcGVyYXR1cmVLIC0gbWF0LnRjSykgLyBNYXRoLm1heCgxLCAyOTUgLSBtYXQudGNLKSk7XG4gICAgICAgIHMucmVzaXN0YW5jZU9obSA9IE1hdGgubWF4KDEuMiwgbWF0LmJhc2VSZXNpc3RhbmNlT2htICogKDAuMjUgKyAwLjc1ICogbm9ybSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gSHlwZWQgbm9uLXN1cGVyY29uZHVjdG9yOiByZXNpc3RhbmNlIGRpcHMgc2xpZ2h0bHkgYnV0IE5FVkVSIGhpdHMgemVybyFcbiAgICAgICAgY29uc3QgbWluUiA9IG1hdC5taW5GYWtlUmVzaXN0YW5jZU9obSA/PyAxNC4yO1xuICAgICAgICBjb25zdCBub3JtID0gTWF0aC5tYXgoMCwgKHMudGVtcGVyYXR1cmVLIC0gNCkgLyAyOTEpO1xuICAgICAgICBzLnJlc2lzdGFuY2VPaG0gPSBtaW5SICsgKG1hdC5iYXNlUmVzaXN0YW5jZU9obSAtIG1pblIpICogTWF0aC5wb3cobm9ybSwgMC44NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF3YXNTdXBlciAmJiBzLmlzU3VwZXJjb25kdWN0aW5nICYmIHMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRW50ZXJTdXBlcmNvbmR1Y3Rpbmc/LihtYXQpO1xuICAgIH1cblxuICAgIC8vIE1hZ2xldiBjYXJyaWFnZSBsZXZpdGF0aW9uICYgZnJpY3Rpb25sZXNzIGdsaWRlXG4gICAgbGV0IHRhcmdldExldiA9IDA7XG4gICAgaWYgKHMuaXNTdXBlcmNvbmR1Y3RpbmcgJiYgcy5tYWduZXRpY0ZpZWxkVCA+PSAwLjgpIHtcbiAgICAgIHRhcmdldExldiA9IE1hdGgubWluKDEsIDAuNDUgKyAocy5tYWduZXRpY0ZpZWxkVCAvIE1hdGgubWF4KDMuNSwgbWF0LmhjVCAqIDAuNikpICogMC41NSk7XG4gICAgfSBlbHNlIGlmICghbWF0LmlzVHJ1ZVN1cGVyY29uZHVjdG9yICYmIHMubWFnbmV0aWNGaWVsZFQgPj0gMS41KSB7XG4gICAgICAvLyBXZWFrIGRpYW1hZ25ldGljIHBhcnRpYWwgdGlsdCBvbiB0aGUgdmlyYWwgcm9vbS10ZW1wIGNsYWltXG4gICAgICB0YXJnZXRMZXYgPSAwLjE2O1xuICAgIH1cblxuICAgIHMubGV2aXRhdGlvbkhlaWdodCArPSAodGFyZ2V0TGV2IC0gcy5sZXZpdGF0aW9uSGVpZ2h0KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDUuMCk7XG5cbiAgICBpZiAocy5pc1N1cGVyY29uZHVjdGluZyAmJiBzLmxldml0YXRpb25IZWlnaHQgPiAwLjQpIHtcbiAgICAgIC8vIFNtb290aCBmcmljdGlvbmxlc3MgZ2xpZGUgYmFjayBhbmQgZm9ydGggYWxvbmcgdGhlIG1hZ2xldiByYWlsXG4gICAgICBzLmNhcnJpYWdlWE9mZnNldCArPSBzLmNhcnJpYWdlVmVsb2NpdHkgKiBjbGFtcGVkRHQ7XG4gICAgICBpZiAocy5jYXJyaWFnZVhPZmZzZXQgPiAxKSB7XG4gICAgICAgIHMuY2FycmlhZ2VYT2Zmc2V0ID0gMTtcbiAgICAgICAgcy5jYXJyaWFnZVZlbG9jaXR5ID0gLU1hdGguYWJzKHMuY2FycmlhZ2VWZWxvY2l0eSk7XG4gICAgICB9IGVsc2UgaWYgKHMuY2FycmlhZ2VYT2Zmc2V0IDwgLTEpIHtcbiAgICAgICAgcy5jYXJyaWFnZVhPZmZzZXQgPSAtMTtcbiAgICAgICAgcy5jYXJyaWFnZVZlbG9jaXR5ID0gTWF0aC5hYnMocy5jYXJyaWFnZVZlbG9jaXR5KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRnJpY3Rpb24gc2xvd3MgY2FycmlhZ2UgYmFjayB0byBjZW50ZXJcbiAgICAgIHMuY2FycmlhZ2VYT2Zmc2V0ICs9ICgwIC0gcy5jYXJyaWFnZVhPZmZzZXQpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogMy41KTtcbiAgICB9XG5cbiAgICAvLyBSZWNvcmQgb3NjaWxsb3Njb3BlIHJlc2lzdGFuY2UtdnMtdGVtcGVyYXR1cmUgdHJhY2VcbiAgICB0aGlzLmhpc3RvcnlUaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMuaGlzdG9yeVRpbWVyID49IDAuMTIpIHtcbiAgICAgIHRoaXMuaGlzdG9yeVRpbWVyID0gMDtcbiAgICAgIGNvbnN0IGxhc3QgPSB0aGlzLnJlc2lzdGFuY2VIaXN0b3J5W3RoaXMucmVzaXN0YW5jZUhpc3RvcnkubGVuZ3RoIC0gMV07XG4gICAgICBpZiAoIWxhc3QgfHwgTWF0aC5hYnMobGFzdC50IC0gcy50ZW1wZXJhdHVyZUspID4gMS41IHx8IE1hdGguYWJzKGxhc3QuciAtIHMucmVzaXN0YW5jZU9obSkgPiAwLjgpIHtcbiAgICAgICAgdGhpcy5yZXNpc3RhbmNlSGlzdG9yeS5wdXNoKHsgdDogcy50ZW1wZXJhdHVyZUssIHI6IHMucmVzaXN0YW5jZU9obSB9KTtcbiAgICAgICAgaWYgKHRoaXMucmVzaXN0YW5jZUhpc3RvcnkubGVuZ3RoID4gOTApIHtcbiAgICAgICAgICB0aGlzLnJlc2lzdGFuY2VIaXN0b3J5LnNoaWZ0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgU2NpZW50aWZpYyBSZXBsaWNhdGlvbiBDaGVja2xpc3QgZHVyaW5nIGFjdGl2ZSBwbGF5XG4gICAgaWYgKHMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudXBkYXRlQ2hlY2tsaXN0KGNsYW1wZWREdCwgbWF0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNoZWNrbGlzdChkdDogbnVtYmVyLCBtYXQ6IE1hdGVyaWFsU3BlYyk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIGNvbnN0IGMgPSBzLmNoZWNrbGlzdDtcbiAgICBjb25zdCB3YXNSZWFkeSA9IGMucmVhZHlUb1N1Ym1pdDtcblxuICAgIGlmIChtYXQuaXNUcnVlU3VwZXJjb25kdWN0b3IpIHtcbiAgICAgIGlmICghYy56ZXJvUmVzaXN0YW5jZVBhc3NlZCkge1xuICAgICAgICBpZiAocy5pc1N1cGVyY29uZHVjdGluZyAmJiBzLnJlc2lzdGFuY2VPaG0gPCAwLjAwMSkge1xuICAgICAgICAgIGMuemVyb1Jlc2lzdGFuY2VUaW1lciArPSBkdDtcbiAgICAgICAgICBpZiAoYy56ZXJvUmVzaXN0YW5jZVRpbWVyID49IDEuNCkge1xuICAgICAgICAgICAgYy56ZXJvUmVzaXN0YW5jZVBhc3NlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNoZWNrbGlzdEl0ZW1QYXNzZWQ/LigncmVzaXN0Jyk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGMuemVyb1Jlc2lzdGFuY2VUaW1lciA9IE1hdGgubWF4KDAsIGMuemVyb1Jlc2lzdGFuY2VUaW1lciAtIGR0ICogMC41KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIWMubWVpc3NuZXJQYXNzZWQpIHtcbiAgICAgICAgaWYgKHMuaXNTdXBlcmNvbmR1Y3RpbmcgJiYgcy5tYWduZXRpY0ZpZWxkVCA+PSAxLjUgJiYgcy5sZXZpdGF0aW9uSGVpZ2h0ID49IDAuNikge1xuICAgICAgICAgIGMubWVpc3NuZXJUaW1lciArPSBkdDtcbiAgICAgICAgICBpZiAoYy5tZWlzc25lclRpbWVyID49IDEuNCkge1xuICAgICAgICAgICAgYy5tZWlzc25lclBhc3NlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNoZWNrbGlzdEl0ZW1QYXNzZWQ/LignbWVpc3NuZXInKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYy5tZWlzc25lclRpbWVyID0gTWF0aC5tYXgoMCwgYy5tZWlzc25lclRpbWVyIC0gZHQgKiAwLjUpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghYy5zdGFiaWxpdHlQYXNzZWQpIHtcbiAgICAgICAgaWYgKHMuaXNTdXBlcmNvbmR1Y3RpbmcgJiYgcy50aGVybWFsU3RhYmlsaXR5ID49IDcwKSB7XG4gICAgICAgICAgYy5zdGFiaWxpdHlUaW1lciArPSBkdDtcbiAgICAgICAgICBpZiAoYy5zdGFiaWxpdHlUaW1lciA+PSAxLjQpIHtcbiAgICAgICAgICAgIGMuc3RhYmlsaXR5UGFzc2VkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2hlY2tsaXN0SXRlbVBhc3NlZD8uKCdzdGFiaWxpdHknKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYy5zdGFiaWxpdHlUaW1lciA9IE1hdGgubWF4KDAsIGMuc3RhYmlsaXR5VGltZXIgLSBkdCAqIDAuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgYy5yZWFkeVRvU3VibWl0ID0gYy56ZXJvUmVzaXN0YW5jZVBhc3NlZCAmJiBjLm1laXNzbmVyUGFzc2VkICYmIGMuc3RhYmlsaXR5UGFzc2VkO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBIeXBlZCBjbGFpbSBza2VwdGljaXNtIHJlcGxpY2F0aW9uOiBnYXRoZXIgZXZpZGVuY2UgdGhhdCBSIG5ldmVyIGhpdHMgMCAmIGxldml0YXRpb24gZmFpbHNcbiAgICAgIGlmICghYy50ZXN0ZWRDb2xkRW5vdWdoKSB7XG4gICAgICAgIGlmIChzLnRlbXBlcmF0dXJlSyA8PSA4Mikge1xuICAgICAgICAgIGMuemVyb1Jlc2lzdGFuY2VUaW1lciArPSBkdDtcbiAgICAgICAgICBpZiAoYy56ZXJvUmVzaXN0YW5jZVRpbWVyID49IDEuMSkge1xuICAgICAgICAgICAgYy50ZXN0ZWRDb2xkRW5vdWdoID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2hlY2tsaXN0SXRlbVBhc3NlZD8uKCdyZXNpc3QnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFjLnRlc3RlZEhpZ2hGaWVsZCkge1xuICAgICAgICBpZiAocy5tYWduZXRpY0ZpZWxkVCA+PSAyLjAgJiYgcy50ZW1wZXJhdHVyZUsgPD0gMTQwKSB7XG4gICAgICAgICAgYy5tZWlzc25lclRpbWVyICs9IGR0O1xuICAgICAgICAgIGlmIChjLm1laXNzbmVyVGltZXIgPj0gMS4xKSB7XG4gICAgICAgICAgICBjLnRlc3RlZEhpZ2hGaWVsZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNoZWNrbGlzdEl0ZW1QYXNzZWQ/LignbWVpc3NuZXInKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFjLnN0YWJpbGl0eVBhc3NlZCAmJiBjLnRlc3RlZENvbGRFbm91Z2ggJiYgYy50ZXN0ZWRIaWdoRmllbGQgJiYgcy50aGVybWFsU3RhYmlsaXR5ID49IDcwKSB7XG4gICAgICAgIGMuc3RhYmlsaXR5UGFzc2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25DaGVja2xpc3RJdGVtUGFzc2VkPy4oJ3N0YWJpbGl0eScpO1xuICAgICAgfVxuXG4gICAgICBjLnJlYWR5VG9TdWJtaXQgPSBjLnRlc3RlZENvbGRFbm91Z2ggJiYgYy50ZXN0ZWRIaWdoRmllbGQ7XG4gICAgfVxuXG4gICAgaWYgKCF3YXNSZWFkeSAmJiBjLnJlYWR5VG9TdWJtaXQpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2hlY2tsaXN0UmVhZHk/LihtYXQpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICByZXNlYXJjaFBvaW50czogMCxcbiAgdW5sb2NrZWRNYXRlcmlhbHM6IFsneWJjbyddLFxuICBjb21wbGV0ZWRNYXRlcmlhbHM6IFtdLFxuICBwdWJsaXNoZWRDb3VudDogMCxcbiAgcmlnVGllcjogMSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgdHV0b3JpYWxTdGVwOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBTQVZFX0tFWSA9ICd6ZXJvX2xvc3NfbGFiX3NhdmVfdjEnO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZExhYlNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgICBjb25zdCB1bmxvY2tlZCA9IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkTWF0ZXJpYWxzKSAmJiByYXcudW5sb2NrZWRNYXRlcmlhbHMubGVuZ3RoID4gMFxuICAgICAgPyBBcnJheS5mcm9tKG5ldyBTZXQoWyd5YmNvJywgLi4ucmF3LnVubG9ja2VkTWF0ZXJpYWxzLmZpbHRlcigoeCkgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKV0pKVxuICAgICAgOiBbLi4uREVGQVVMVF9TQVZFLnVubG9ja2VkTWF0ZXJpYWxzXTtcbiAgICBjb25zdCBjb21wbGV0ZWQgPSBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRNYXRlcmlhbHMpXG4gICAgICA/IEFycmF5LmZyb20obmV3IFNldChyYXcuY29tcGxldGVkTWF0ZXJpYWxzLmZpbHRlcigoeCkgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKSkpXG4gICAgICA6IFtdO1xuICAgIGNvbnN0IHNlZW4gPSBBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpXG4gICAgICA/IEFycmF5LmZyb20obmV3IFNldChyYXcuc2VlbkNvbmNlcHRzLmZpbHRlcigoeCkgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKSkpXG4gICAgICA6IFtdO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICByZXNlYXJjaFBvaW50czogTnVtYmVyLmlzRmluaXRlKHJhdy5yZXNlYXJjaFBvaW50cykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy5yZXNlYXJjaFBvaW50cyEpKSA6IDAsXG4gICAgICB1bmxvY2tlZE1hdGVyaWFsczogdW5sb2NrZWQsXG4gICAgICBjb21wbGV0ZWRNYXRlcmlhbHM6IGNvbXBsZXRlZCxcbiAgICAgIHB1Ymxpc2hlZENvdW50OiBOdW1iZXIuaXNGaW5pdGUocmF3LnB1Ymxpc2hlZENvdW50KSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LnB1Ymxpc2hlZENvdW50ISkpIDogMCxcbiAgICAgIHJpZ1RpZXI6IE51bWJlci5pc0Zpbml0ZShyYXcucmlnVGllcikgPyBNYXRoLm1pbigzLCBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHJhdy5yaWdUaWVyISkpKSA6IDEsXG4gICAgICBzZWVuQ29uY2VwdHM6IHNlZW4sXG4gICAgICB0dXRvcmlhbFN0ZXA6IE51bWJlci5pc0Zpbml0ZShyYXcudHV0b3JpYWxTdGVwKSA/IE1hdGgubWluKDMsIE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LnR1dG9yaWFsU3RlcCEpKSkgOiAwLFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ocmF3Lm11dGVkKSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVMYWJTdGF0ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIHF1b3RhIC8gc2FuZGJveCBmYWxsYmFjayBlcnJvcnNcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc3RhcnRMYWJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gZ2V0U25hcHNob3QoKSwgeyBpbnRlcnZhbE1zOiAxMjAwMCwga2V5OiBTQVZFX0tFWSB9KTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRFbnRyeSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0RW50cnk+ID0ge1xuICBjcml0aWNhbF90ZW1wOiB7XG4gICAgaWQ6ICdjcml0aWNhbF90ZW1wJyxcbiAgICB0aXRsZTogJ0NyaXRpY2FsIFRlbXBlcmF0dXJlIChUYyknLFxuICAgIHBsYWluU3VtbWFyeTpcbiAgICAgICdFdmVyeSByZWFsIHN1cGVyY29uZHVjdG9yIGhhcyBhIHRpcHBpbmcgcG9pbnQgY2FsbGVkIGl0cyBDcml0aWNhbCBUZW1wZXJhdHVyZSAoVGMpLiBBYm92ZSBUYywgdGlueSB2aWJyYXRpbmcgYXRvbXMgYnVtcCBpbnRvIG1vdmluZyBlbGVjdHJvbnMsIGNyZWF0aW5nIGVsZWN0cmljYWwgcmVzaXN0YW5jZSBhbmQgd2FzdGVkIGhlYXQuIEJlbG93IFRjLCBlbGVjdHJvbnMgdGVhbSB1cCBpbnRvIHNtb290aCBcIkNvb3BlciBQYWlyc1wiIGFuZCBnbGlkZSB3aXRoIGxpdGVyYWxseSAwLjAwMCBPaG1zIG9mIHJlc2lzdGFuY2UhJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1JlYWwtV29ybGQgTGluazogTGlxdWlkIE5pdHJvZ2VuICg3NyBLLCBhYm91dCAtMTk2XHUwMEIwQykgaXMgYXMgY2hlYXAgYXMgbWlsaywgd2hpbGUgTGlxdWlkIEhlbGl1bSAoNCBLKSBpcyByYXJlIGFuZCBleHBlbnNpdmUuIEZpbmRpbmcgc3VwZXJjb25kdWN0b3JzIHdpdGggYSBoaWdoZXIgVGMgbWFrZXMgemVyby1sb3NzIHBvd2VyIGdyaWRzIGFmZm9yZGFibGUhJyxcbiAgfSxcbiAgbWVpc3NuZXI6IHtcbiAgICBpZDogJ21laXNzbmVyJyxcbiAgICB0aXRsZTogJ1RoZSBNZWlzc25lciBFZmZlY3QgJiBNYWdsZXYnLFxuICAgIHBsYWluU3VtbWFyeTpcbiAgICAgICdXaGVuIGEgc3VwZXJjb25kdWN0b3IgZHJvcHMgYmVsb3cgVGMgaW5zaWRlIGEgbWFnbmV0aWMgZmllbGQsIGl0IGFjdGl2ZWx5IHB1c2hlcyBtYWduZXRpYyBmaWVsZCBsaW5lcyBvdXQgb2YgaXRzIGludGVyaW9yISBUaGF0IG1hZ25ldGljIHB1c2hcdTIwMTRjYWxsZWQgdGhlIE1laXNzbmVyIEVmZmVjdFx1MjAxNGNyZWF0ZXMgYSBmcmljdGlvbmxlc3MgY3VzaGlvbiB0aGF0IGxvY2tzIGEgTWFnbGV2IGNhcnJpYWdlIGZsb2F0aW5nIGluIG1pZC1haXIuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1JlYWwtV29ybGQgTGluazogU3VwZXJjb25kdWN0aW5nIE1hZ2xldiB0cmFpbnMgaW4gSmFwYW4gZmxvYXQgYWJvdmUgdGhlaXIgZ3VpZGV3YXlzIHdpdGggemVybyB3aGVlbCBmcmljdGlvbiwgZ2xpZGluZyBxdWlldGx5IGF0IG92ZXIgNTAwIGttL2ggKDMxMCBtcGgpIScsXG4gIH0sXG4gIHF1ZW5jaDoge1xuICAgIGlkOiAncXVlbmNoJyxcbiAgICB0aXRsZTogJ1RoZXJtYWwgT3ZlcmxvYWQgKFF1ZW5jaCEpJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnSWYgYSBzdXBlcmNvbmR1Y3RvciBnZXRzIHRvbyB3YXJtIChhYm92ZSBUYyksIGZhY2VzIHRvbyBzdHJvbmcgYSBtYWduZXRpYyBmaWVsZCAoYWJvdmUgSGMpLCBvciBjb29scyBzbyB2aW9sZW50bHkgdGhhdCB0aGVybWFsIHN0YWJpbGl0eSBjcmFzaGVzLCBpdCBzdWRkZW5seSBzbmFwcyBiYWNrIHRvIG5vcm1hbCByZXNpc3RhbmNlLiBBbGwgdGhhdCBzdG9yZWQgbWFnbmV0aWMgZW5lcmd5IGZsYXNoZXMgaW50byBoZWF0XHUyMDE0YSBcIlF1ZW5jaCFcIicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdSZWFsLVdvcmxkIExpbms6IEhvc3BpdGFsIE1SSSBtYWNoaW5lcyBhbmQgZnVzaW9uIG1hZ25ldHMgaGF2ZSBkZWRpY2F0ZWQgcXVlbmNoLXByb3RlY3Rpb24gdmVudHMgYW5kIHN0ZWFkeSBjb29saW5nIHJhdGVzIHNvIGEgc3VkZGVuIHdhcm0gc3BvdCBuZXZlciBkYW1hZ2VzIHRoZSBjb2lscy4nLFxuICB9LFxuICBza2VwdGljaXNtOiB7XG4gICAgaWQ6ICdza2VwdGljaXNtJyxcbiAgICB0aXRsZTogJ1NjaWVudGlmaWMgUmVwbGljYXRpb24gJiBIeXBlJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnQmlnIGhlYWRsaW5lcyBzb21ldGltZXMgY2xhaW0gYSBcInJvb20tdGVtcGVyYXR1cmUgc3VwZXJjb25kdWN0b3JcIiBoYXMgYmVlbiBkaXNjb3ZlcmVkXHUyMDE0d2hpY2ggd291bGQgY2hhbmdlIHRoZSB3b3JsZCBvdmVybmlnaHQhIEJlZm9yZSBjZWxlYnJhdGluZywgcGh5c2ljaXN0cyBydW4gYSBzdHJpY3QgUmVwbGljYXRpb24gQ2hlY2tsaXN0OiBkb2VzIHJlc2lzdGFuY2UgdHJ1bHkgZHJvcCB0byAwLjAwMCBcdTAzQTksIGFuZCBkb2VzIHRoZSBzYW1wbGUgc2hvdyBmdWxsIE1laXNzbmVyIGxldml0YXRpb24/IFBhcnRpYWwgbWFnbmV0aWMgdGlsdGluZyBpcyBOT1QgZW5vdWdoLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdSZWFsLVdvcmxkIExpbms6IEluZGVwZW5kZW50IGxhYnMgYXJvdW5kIHRoZSB3b3JsZCB0ZXN0IHZpcmFsIGNsYWltcyBzdGVwIGJ5IHN0ZXAuIERlYnVua2luZyBhIGZhbHNlIGNsYWltIGlzIGEgaHVnZSB3aW4gZm9yIHNjaWVuY2VcdTIwMTRpdCBrZWVwcyByZXNlYXJjaCBmb2N1c2VkIG9uIHJlYWwgYnJlYWt0aHJvdWdocyEnLFxuICB9LFxuICBwZWVyX3Jldmlldzoge1xuICAgIGlkOiAncGVlcl9yZXZpZXcnLFxuICAgIHRpdGxlOiAnUGVlciBSZXZpZXcgJiBKb3VybmFsIFB1YmxpY2F0aW9uJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnT25jZSB5b3UgcmVwbGljYXRlIGV4cGVyaW1lbnRzIGNsZWFubHksIG90aGVyIHNjaWVudGlzdHMgcmV2aWV3IHlvdXIgbWVhc3VyZW1lbnRzIGFuZCBtZXRob2RzLiBQdWJsaXNoaW5nIHBlZXItcmV2aWV3ZWQgZmluZGluZ3MgcHJvdmVzIHlvdXIgbGFiIGNhbiBiZSB0cnVzdGVkXHUyMDE0dW5sb2NraW5nIGZ1bmRpbmcgZm9yIHN0cm9uZ2VyIE1SSS1HcmFkZSBhbmQgRnVzaW9uLUdyYWRlIG1hZ25ldGljIHJpZ3MhJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1JlYWwtV29ybGQgTGluazogUGVlciByZXZpZXcgaXMgaG93IG1vZGVybiBwaHlzaWNzIGJ1aWxkcyByZWxpYWJsZSBrbm93bGVkZ2VcdTIwMTRldmVyeSBOb2JlbC13aW5uaW5nIHN1cGVyY29uZHVjdG9yIGRpc2NvdmVyeSBwYXNzZWQgaW5kZXBlbmRlbnQgcmVwbGljYXRpb24gZmlyc3QuJyxcbiAgfSxcbiAgY29vbGFudHM6IHtcbiAgICBpZDogJ2Nvb2xhbnRzJyxcbiAgICB0aXRsZTogJ0xpcXVpZCBOaXRyb2dlbiB2cy4gTGlxdWlkIEhlbGl1bScsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ0xpcXVpZCBOaXRyb2dlbiAoTE5cdTIwODIpIGNoaWxscyBzYW1wbGVzIGRvd24gdG8gNzcgS2VsdmluXHUyMDE0Y29sZCBlbm91Z2ggZm9yIGNlcmFtaWMgc3VwZXJjb25kdWN0b3JzIGxpa2UgWUJDTy4gTWV0YWxsaWMgYWxsb3lzIGxpa2UgTmlvYml1bS1UaXRhbml1bSBuZWVkIExpcXVpZCBIZWxpdW0gKExIZSksIHdoaWNoIHJlYWNoZXMgYW4gdWx0cmEtZnJpZ2lkIDQgS2VsdmluIChqdXN0IDQgZGVncmVlcyBhYm92ZSBhYnNvbHV0ZSB6ZXJvISkuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1JlYWwtV29ybGQgTGluazogQ29vbGluZyBjb3N0IGlzIHRoZSBiaWdnZXN0IGh1cmRsZSB0byB6ZXJvLWxvc3MgcG93ZXIgbGluZXMuIEVuZ2luZWVycyBwaWNrIHRoZSB3YXJtZXN0IGNvb2xhbnQgdGhhdCBzdGlsbCBrZWVwcyB0aGVpciB3aXJlIHNhZmVseSBiZWxvdyBUYy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfTElTVDogQ29uY2VwdEVudHJ5W10gPSBPYmplY3QudmFsdWVzKENPTkNFUFRTKTtcbiIsICJpbXBvcnQgdHlwZSB7IExhYkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQ09OQ0VQVFMsIENPTkNFUFRfTElTVCB9IGZyb20gJy4uL2RhdGEvY29uY2VwdHMnO1xuaW1wb3J0IHsgTUFURVJJQUxTLCBSSUdTLCBnZXRNYXRlcmlhbEJ5SWQsIGdldFJpZ0J5VGllciB9IGZyb20gJy4uL2RhdGEvbWF0ZXJpYWxzJztcbmltcG9ydCB0eXBlIHsgTGFiU2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDb29sYW50VHlwZSwgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uU2F2ZUNoYW5nZWQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXRDaGFtYmVyOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2ltOiBMYWJTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBMYWJBdWRpbztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YTtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkU2FtcGxlTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2FtcGxlLW5hbWUnKSE7XG4gIHByaXZhdGUgaHVkUmlnTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmlnLW5hbWUnKSE7XG4gIHByaXZhdGUgaHVkUnAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJwJykhO1xuICBwcml2YXRlIGh1ZEpvdXJuYWxCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtam91cm5hbC1iYWRnZScpITtcbiAgcHJpdmF0ZSBodWRUY1RhcmdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGMtdGFyZ2V0JykhO1xuXG4gIHByaXZhdGUgdmFsVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdGVtcCcpITtcbiAgcHJpdmF0ZSBiYXJUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci10ZW1wJykhO1xuICBwcml2YXRlIG1hcmtlclRjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hcmtlci10YycpITtcblxuICBwcml2YXRlIHZhbEZpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1maWVsZCcpITtcbiAgcHJpdmF0ZSBiYXJGaWVsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZmllbGQnKSE7XG4gIHByaXZhdGUgbWFya2VySGMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWFya2VyLWhjJykhO1xuXG4gIHByaXZhdGUgdmFsUmVzaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1yZXNpc3QnKSE7XG4gIHByaXZhdGUgYmFyUmVzaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1yZXNpc3QnKSE7XG5cbiAgcHJpdmF0ZSB2YWxTdGFiaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXN0YWJpbGl0eScpITtcbiAgcHJpdmF0ZSBiYXJTdGFiaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXN0YWJpbGl0eScpITtcbiAgcHJpdmF0ZSBodWRQaGFzZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1waGFzZS1iYWRnZScpITtcblxuICBwcml2YXRlIGh1ZENoZWNrQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNoZWNrLWNvdW50JykhO1xuICBwcml2YXRlIGNoa1Jlc2lzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGstcmVzaXN0JykhO1xuICBwcml2YXRlIGNoa1Jlc2lzdEJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGstcmVzaXN0LWJveCcpITtcbiAgcHJpdmF0ZSBjaGtSZXNpc3RTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hrLXJlc2lzdC1zdWInKSE7XG4gIHByaXZhdGUgY2hrTWVpc3NuZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hrLW1laXNzbmVyJykhO1xuICBwcml2YXRlIGNoa01laXNzbmVyQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Noay1tZWlzc25lci1ib3gnKSE7XG4gIHByaXZhdGUgY2hrTWVpc3NuZXJTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hrLW1laXNzbmVyLXN1YicpITtcbiAgcHJpdmF0ZSBjaGtTdGFiaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hrLXN0YWJpbGl0eScpITtcbiAgcHJpdmF0ZSBjaGtTdGFiaWxpdHlCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hrLXN0YWJpbGl0eS1ib3gnKSE7XG4gIHByaXZhdGUgY2hrU3RhYmlsaXR5U3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Noay1zdGFiaWxpdHktc3ViJykhO1xuICBwcml2YXRlIGJ0blN1Ym1pdENsYWltID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdWJtaXQtY2xhaW0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bkxuMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG4yJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGhlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1saGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBsYmxDb29sYW50Rmxvb3IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLWNvb2xhbnQtZmxvb3InKSE7XG4gIHByaXZhdGUgc2xpZGVyQ29vbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItY29vbCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgbGJsQ29vbFJhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLWNvb2wtcmF0ZScpITtcbiAgcHJpdmF0ZSBzbGlkZXJGaWVsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItZmllbGQnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGxibE1hZ0ZpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1tYWctZmllbGQnKSE7XG4gIHByaXZhdGUgYnRuU3RhYmlsaXplID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFiaWxpemUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldENoYW1iZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0LWNoYW1iZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bkRhdGFiYXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kYXRhYmFzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkpvdXJuYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWpvdXJuYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBhc3Npc3RhbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXNzaXN0YW50LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBhc3Npc3RhbnRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXNzaXN0YW50LXRhZycpITtcbiAgcHJpdmF0ZSBhc3Npc3RhbnRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Fzc2lzdGFudC10ZXh0JykhO1xuICBwcml2YXRlIGJ0bkFzc2lzdGFudERpc21pc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFzc2lzdGFudC1kaXNtaXNzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtb2RhbENvbmNlcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29uY2VwdCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0UGxhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1wbGFpbicpITtcbiAgcHJpdmF0ZSBjb25jZXB0UmVhbHdvcmxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtcmVhbHdvcmxkJykhO1xuXG4gIHByaXZhdGUgbW9kYWxEYXRhYmFzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1kYXRhYmFzZScpITtcbiAgcHJpdmF0ZSBkYkdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGItZ3JpZCcpITtcblxuICBwcml2YXRlIG1vZGFsSm91cm5hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1qb3VybmFsJykhO1xuICBwcml2YXRlIGpvdXJuYWxDb250ZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2pvdXJuYWwtY29udGVudCcpITtcblxuICBwcml2YXRlIG1vZGFsR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZ2xvc3NhcnknKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlDb250ZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWNvbnRlbnQnKSE7XG5cbiAgcHJpdmF0ZSBiYW5uZXJBdXRvSGlkZVRpbWVyID0gMDtcblxuICBjb25zdHJ1Y3RvcihzaW06IExhYlNpbXVsYXRpb24sIGF1ZGlvOiBMYWJBdWRpbywgc2F2ZTogU2F2ZURhdGEsIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuc2F2ZSA9IHNhdmU7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXJHbG9zc2FyeSgpO1xuICAgIHRoaXMuc3luY1N0YXRpY1VpKCk7XG4gIH1cblxuICBwdWJsaWMgZW5hYmxlU3RhcnRCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnRW50ZXIgTGFiJztcbiAgfVxuXG4gIHB1YmxpYyBoaWRlVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpPy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tb24tdGl0bGUnKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTG4yLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZWxlY3RDb29sYW50KCdMTjInKSk7XG4gICAgdGhpcy5idG5MaGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNlbGVjdENvb2xhbnQoJ0xIZScpKTtcblxuICAgIHRoaXMuc2xpZGVyQ29vbC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLnNsaWRlckNvb2wudmFsdWUpO1xuICAgICAgdGhpcy5zaW0uc2V0Q29vbGluZ1ZhbHZlKHZhbCk7XG4gICAgICB0aGlzLmxibENvb2xSYXRlLnRleHRDb250ZW50ID0gYCR7dmFsfSVgO1xuICAgICAgaWYgKHZhbCA+IDE1KSB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NyeW9faGlzcycsIHsgdm9sdW1lOiAwLjI4LCBtaW5HYXBNczogMzIwIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJGaWVsZC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLnNsaWRlckZpZWxkLnZhbHVlKTtcbiAgICAgIHRoaXMuc2ltLnNldFRhcmdldEZpZWxkKHZhbCk7XG4gICAgICB0aGlzLmxibE1hZ0ZpZWxkLnRleHRDb250ZW50ID0gYCR7dmFsLnRvRml4ZWQoMSl9IFRgO1xuICAgICAgaWYgKHZhbCA+IDAuNSkgdGhpcy5hdWRpby5wbGF5U2Z4KCdtYWdfaHVtJywgeyB2b2x1bWU6IDAuMjYsIG1pbkdhcE1zOiAzMjAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN0YWJpbGl6ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hlY2tfc3RhbXAnLCB7IHZvbHVtZTogMC40IH0pO1xuICAgICAgdGhpcy5zaW0udHJpZ2dlclN0YWJpbGl6ZVB1bHNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc2V0Q2hhbWJlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzZXRDaGFtYmVyKCk7XG4gICAgICB0aGlzLnN5bmNTbGlkZXJzRnJvbVNpbSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdWJtaXRDbGFpbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlU3VibWl0RmluZGluZygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EYXRhYmFzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMucmVuZGVyRGF0YWJhc2UoKTtcbiAgICAgIHRoaXMubW9kYWxEYXRhYmFzZS5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kYi1jbG9zZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMubW9kYWxEYXRhYmFzZS5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkpvdXJuYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnJlbmRlckpvdXJuYWwoKTtcbiAgICAgIHRoaXMubW9kYWxKb3VybmFsLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWpvdXJuYWwtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLm1vZGFsSm91cm5hbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5tb2RhbEdsb3NzYXJ5LmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5tb2RhbEdsb3NzYXJ5LmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNsb3NlQ29uY2VwdCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMubW9kYWxDb25jZXB0LmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB9O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1jbG9zZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNsb3NlQ29uY2VwdCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2VDb25jZXB0KTtcblxuICAgIHRoaXMuYnRuQXNzaXN0YW50RGlzbWlzcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuYXNzaXN0YW50QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnNhdmUubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPZmYnIDogJ1NGWCBPbic7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNhdmVDaGFuZ2VkKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2ltLnRyaWdnZXJTdGFiaWxpemVQdWxzZSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoZWNrX3N0YW1wJywgeyB2b2x1bWU6IDAuMzUgfSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5jb2RlID09PSAnS2V5QScpIHtcbiAgICAgICAgdGhpcy5zaW0uc2V0Q29vbGluZ1ZhbHZlKHRoaXMuc2ltLnN0YXRlLmNvb2xpbmdWYWx2ZSAtIDEwKTtcbiAgICAgICAgdGhpcy5zeW5jU2xpZGVyc0Zyb21TaW0oKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dSaWdodCcgfHwgZS5jb2RlID09PSAnS2V5RCcpIHtcbiAgICAgICAgdGhpcy5zaW0uc2V0Q29vbGluZ1ZhbHZlKHRoaXMuc2ltLnN0YXRlLmNvb2xpbmdWYWx2ZSArIDEwKTtcbiAgICAgICAgdGhpcy5zeW5jU2xpZGVyc0Zyb21TaW0oKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dVcCcgfHwgZS5jb2RlID09PSAnS2V5VycpIHtcbiAgICAgICAgdGhpcy5zaW0uc2V0VGFyZ2V0RmllbGQodGhpcy5zaW0uc3RhdGUudGFyZ2V0RmllbGRUICsgMC41KTtcbiAgICAgICAgdGhpcy5zeW5jU2xpZGVyc0Zyb21TaW0oKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dEb3duJyB8fCBlLmNvZGUgPT09ICdLZXlTJykge1xuICAgICAgICB0aGlzLnNpbS5zZXRUYXJnZXRGaWVsZCh0aGlzLnNpbS5zdGF0ZS50YXJnZXRGaWVsZFQgLSAwLjUpO1xuICAgICAgICB0aGlzLnN5bmNTbGlkZXJzRnJvbVNpbSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdENvb2xhbnQoY29vbGFudDogQ29vbGFudFR5cGUpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc2ltLnNldENvb2xhbnQoY29vbGFudCk7XG4gICAgdGhpcy5idG5MbjIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgY29vbGFudCA9PT0gJ0xOMicpO1xuICAgIHRoaXMuYnRuTGhlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGNvb2xhbnQgPT09ICdMSGUnKTtcbiAgICB0aGlzLmxibENvb2xhbnRGbG9vci50ZXh0Q29udGVudCA9IGNvb2xhbnQgPT09ICdMTjInID8gJ0Zsb29yOiA3NyBLJyA6ICdGbG9vcjogNCBLJztcbiAgICBpZiAoY29vbGFudCA9PT0gJ0xIZScpIHtcbiAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdCgnY29vbGFudHMnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luY1NsaWRlcnNGcm9tU2ltKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICBjb25zdCByaWcgPSB0aGlzLnNpbS5nZXRSaWcoKTtcbiAgICB0aGlzLnNsaWRlckNvb2wudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzLmNvb2xpbmdWYWx2ZSkpO1xuICAgIHRoaXMubGJsQ29vbFJhdGUudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHMuY29vbGluZ1ZhbHZlKX0lYDtcbiAgICB0aGlzLnNsaWRlckZpZWxkLm1heCA9IFN0cmluZyhyaWcubWF4RmllbGRUKTtcbiAgICB0aGlzLnNsaWRlckZpZWxkLnZhbHVlID0gcy50YXJnZXRGaWVsZFQudG9GaXhlZCgxKTtcbiAgICB0aGlzLmxibE1hZ0ZpZWxkLnRleHRDb250ZW50ID0gYCR7cy50YXJnZXRGaWVsZFQudG9GaXhlZCgxKX0gVGA7XG4gICAgdGhpcy5idG5MbjIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgcy5jb29sYW50ID09PSAnTE4yJyk7XG4gICAgdGhpcy5idG5MaGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgcy5jb29sYW50ID09PSAnTEhlJyk7XG4gICAgdGhpcy5sYmxDb29sYW50Rmxvb3IudGV4dENvbnRlbnQgPSBzLmNvb2xhbnQgPT09ICdMTjInID8gJ0Zsb29yOiA3NyBLJyA6ICdGbG9vcjogNCBLJztcbiAgfVxuXG4gIHB1YmxpYyBzeW5jU3RhdGljVWkoKTogdm9pZCB7XG4gICAgY29uc3QgbWF0ID0gdGhpcy5zaW0uZ2V0TWF0ZXJpYWwoKTtcbiAgICBjb25zdCByaWcgPSB0aGlzLnNpbS5nZXRSaWcoKTtcbiAgICB0aGlzLmh1ZFNhbXBsZU5hbWUudGV4dENvbnRlbnQgPSBtYXQubmFtZTtcbiAgICB0aGlzLmh1ZFJpZ05hbWUudGV4dENvbnRlbnQgPSByaWcuc2hvcnROYW1lO1xuICAgIHRoaXMuaHVkUnAudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNhdmUucmVzZWFyY2hQb2ludHN9IFJQYDtcbiAgICB0aGlzLmh1ZFRjVGFyZ2V0LnRleHRDb250ZW50ID0gbWF0LmlzVHJ1ZVN1cGVyY29uZHVjdG9yID8gYFRjOiAke21hdC50Y0t9IEtgIDogJ0NsYWltZWQgVGM6IDI5NSBLJztcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT2ZmJyA6ICdTRlggT24nO1xuXG4gICAgLy8gTmV4dCBwZWVyIHJldmlldyBtaWxlc3RvbmUgaW5kaWNhdG9yXG4gICAgY29uc3QgbmV4dFJpZyA9IFJJR1MuZmluZCgocikgPT4gci50aWVyID09PSB0aGlzLnNhdmUucmlnVGllciArIDEpO1xuICAgIGNvbnN0IHBlbmRpbmdUb1B1Ymxpc2ggPSBNYXRoLm1heCgwLCB0aGlzLnNhdmUuY29tcGxldGVkTWF0ZXJpYWxzLmxlbmd0aCAtIHRoaXMuc2F2ZS5wdWJsaXNoZWRDb3VudCk7XG4gICAgaWYgKG5leHRSaWcpIHtcbiAgICAgIHRoaXMuaHVkSm91cm5hbEJhZGdlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zYXZlLnB1Ymxpc2hlZENvdW50fS8ke25leHRSaWcucmVxdWlyZWRQdWJsaXNoZWR9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRKb3VybmFsQmFkZ2UudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNhdmUucHVibGlzaGVkQ291bnR9IFB1YmA7XG4gICAgfVxuICAgIHRoaXMuaHVkSm91cm5hbEJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ3B1bHNlJywgcGVuZGluZ1RvUHVibGlzaCA+IDApO1xuXG4gICAgLy8gTWFya2VyIGZvciBUYyBhbG9uZyB0ZW1wZXJhdHVyZSB0cmFjayAoNC4uMjk1IEspXG4gICAgY29uc3QgdGNQY3QgPSBtYXQuaXNUcnVlU3VwZXJjb25kdWN0b3IgPyAoKG1hdC50Y0sgLSA0KSAvIDI5MSkgKiAxMDAgOiAxMDA7XG4gICAgdGhpcy5tYXJrZXJUYy5zdHlsZS5sZWZ0ID0gYCR7TWF0aC5tYXgoMiwgTWF0aC5taW4oOTgsIHRjUGN0KSl9JWA7XG5cbiAgICB0aGlzLnN5bmNTbGlkZXJzRnJvbVNpbSgpO1xuICB9XG5cbiAgcHVibGljIHNob3dBc3Npc3RhbnRNZXNzYWdlKHRhZzogc3RyaW5nLCBtZXNzYWdlOiBzdHJpbmcsIGF1dG9IaWRlU2VjID0gMCk6IHZvaWQge1xuICAgIHRoaXMuYXNzaXN0YW50VGFnLnRleHRDb250ZW50ID0gdGFnO1xuICAgIHRoaXMuYXNzaXN0YW50VGV4dC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5hc3Npc3RhbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMuYmFubmVyQXV0b0hpZGVUaW1lciA9IGF1dG9IaWRlU2VjO1xuICB9XG5cbiAgcHVibGljIHNob3dUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgIHRoaXMuc2hvd0Fzc2lzdGFudE1lc3NhZ2UoXG4gICAgICAgICdOT1ZBLTcgXHUyMDIyIFRVVE9SSUFMIDEvMycsXG4gICAgICAgICdXZWxjb21lIHRvIFplcm8tTG9zcyBMYWIhIERyYWcgdGhlIENyeW8gTm96emxlIG9udG8gdGhlIGNoYW1iZXJcdTIwMTRvciBzbGlkZSBDcnlvIFZhbHZlIEZsb3cgdG8gfjY1JVx1MjAxNHRvIGNvb2wgWUJDTyBDZXJhbWljIGJlbG93IDkyIEsuJyxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNhdmUudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnNob3dBc3Npc3RhbnRNZXNzYWdlKFxuICAgICAgICAnTk9WQS03IFx1MjAyMiBUVVRPUklBTCAyLzMnLFxuICAgICAgICAnQXdlc29tZSEgUmVzaXN0YW5jZSBkcm9wcGVkIHRvIDAuMDAwIFx1MDNBOSEgTm93IHNsaWRlIE1hZ25ldGljIEZpZWxkIHRvIH4zLjAgVCAob3IgZHJhZyB0aGUgRmx1eCBQcm9iZSkgdG8gdHJpZ2dlciBNZWlzc25lciBMZXZpdGF0aW9uIScsXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgdGhpcy5zaG93QXNzaXN0YW50TWVzc2FnZShcbiAgICAgICAgJ05PVkEtNyBcdTIwMjIgVFVUT1JJQUwgMy8zJyxcbiAgICAgICAgJ0xvb2sgYXQgdGhhdCBmcmljdGlvbmxlc3MgTWFnbGV2IGdsaWRlISBIb2xkIHN0ZWFkeSB1bnRpbCBhbGwgMyBSZXBsaWNhdGlvbiBDaGVja2xpc3QgYm94ZXMgY2hlY2sgb2ZmLCB0aGVuIGNsaWNrIFwiVmVyaWZ5ICYgTG9nIEZpbmRpbmdcIiEnLFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbWF5YmVTaG93Q29uY2VwdChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBjb25zdCBlbnRyeSA9IENPTkNFUFRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChjb25jZXB0SWQpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2F2ZUNoYW5nZWQoKTtcblxuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gZW50cnkudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0UGxhaW4udGV4dENvbnRlbnQgPSBlbnRyeS5wbGFpblN1bW1hcnk7XG4gICAgdGhpcy5jb25jZXB0UmVhbHdvcmxkLmlubmVySFRNTCA9IGA8c3Ryb25nPldoeSBJdCBNYXR0ZXJzOjwvc3Ryb25nPiAke2VudHJ5LnJlYWxXb3JsZENvbm5lY3Rpb24ucmVwbGFjZSgnUmVhbC1Xb3JsZCBMaW5rOiAnLCAnJyl9YDtcbiAgICB0aGlzLm1vZGFsQ29uY2VwdC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlU3VibWl0RmluZGluZygpOiBib29sZWFuIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc3RhdGU7XG4gICAgY29uc3QgbWF0ID0gdGhpcy5zaW0uZ2V0TWF0ZXJpYWwoKTtcbiAgICBpZiAoIXMuY2hlY2tsaXN0LnJlYWR5VG9TdWJtaXQpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGZpcnN0VGltZSA9ICF0aGlzLnNhdmUuY29tcGxldGVkTWF0ZXJpYWxzLmluY2x1ZGVzKG1hdC5pZCk7XG4gICAgY29uc3QgcmV3YXJkID0gZmlyc3RUaW1lID8gbWF0LnJld2FyZFJwIDogTWF0aC5yb3VuZChtYXQucmV3YXJkUnAgKiAwLjM1KTtcbiAgICB0aGlzLnNhdmUucmVzZWFyY2hQb2ludHMgKz0gcmV3YXJkO1xuICAgIGlmIChmaXJzdFRpbWUpIHtcbiAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRNYXRlcmlhbHMucHVzaChtYXQuaWQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA8IDMpIHtcbiAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPSAzO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncHVibGlzaF9mYW5mYXJlJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNhdmVDaGFuZ2VkKCk7XG4gICAgdGhpcy5zeW5jU3RhdGljVWkoKTtcblxuICAgIGlmIChtYXQuaXNIeXBlZENsYWltKSB7XG4gICAgICB0aGlzLnNob3dBc3Npc3RhbnRNZXNzYWdlKFxuICAgICAgICAnTk9WQS03IFx1MjAyMiBDTEFJTSBERUJVTktFRCEnLFxuICAgICAgICBgR3JlYXQgc2NpZW50aWZpYyByaWdvciEgWW91IHByb3ZlZCAke21hdC5uYW1lfSBuZXZlciByZWFjaGVzIDAuMDAwIFx1MDNBOSAoKyR7cmV3YXJkfSBSUCkuIE9wZW4gSm91cm5hbCB0byBwdWJsaXNoIHlvdXIgcmVwbGljYXRpb24gcmVwb3J0IWAsXG4gICAgICAgIDksXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dBc3Npc3RhbnRNZXNzYWdlKFxuICAgICAgICAnTk9WQS03IFx1MjAyMiBGSU5ESU5HIExPR0dFRCEnLFxuICAgICAgICBgVmVyaWZpZWQgJHttYXQubmFtZX0gc3VwZXJjb25kdWN0aXZpdHkgKCske3Jld2FyZH0gUlApISBPcGVuIERhdGFiYXNlIHRvIG9yZGVyIG5ldyBjb21wb3VuZHMgb3IgSm91cm5hbCB0byBwdWJsaXNoIGZvciBQZWVyIFJldmlldy5gLFxuICAgICAgICA5LFxuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zYXZlLmNvbXBsZXRlZE1hdGVyaWFscy5sZW5ndGggPj0gMSkge1xuICAgICAgdGhpcy5tYXliZVNob3dDb25jZXB0KCdwZWVyX3JldmlldycpO1xuICAgIH1cblxuICAgIC8vIFJlc2V0IGNoZWNrbGlzdCBmb3IgbmV4dCBydW4gb3IgcmVwZWF0IHRlc3RcbiAgICB0aGlzLnNpbS5yZXNldENoYW1iZXIoZmFsc2UpO1xuICAgIHRoaXMuc3luY1NsaWRlcnNGcm9tU2ltKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlRnJhbWUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmJhbm5lckF1dG9IaWRlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmJhbm5lckF1dG9IaWRlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5iYW5uZXJBdXRvSGlkZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5hc3Npc3RhbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICBjb25zdCBtYXQgPSB0aGlzLnNpbS5nZXRNYXRlcmlhbCgpO1xuICAgIGNvbnN0IHJpZyA9IHRoaXMuc2ltLmdldFJpZygpO1xuXG4gICAgLy8gQWR2YW5jZSBpbnRlcmFjdGl2ZSB0dXRvcmlhbCBzdGVwcyBhdXRvbWF0aWNhbGx5XG4gICAgaWYgKHMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiBzLmlzU3VwZXJjb25kdWN0aW5nKSB7XG4gICAgICB0aGlzLnNhdmUudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2F2ZUNoYW5nZWQoKTtcbiAgICAgIHRoaXMuc2hvd1R1dG9yaWFsU3RlcCgpO1xuICAgIH0gZWxzZSBpZiAocy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnNhdmUudHV0b3JpYWxTdGVwID09PSAxICYmIHMuaXNTdXBlcmNvbmR1Y3RpbmcgJiYgcy5tYWduZXRpY0ZpZWxkVCA+PSAxLjUpIHtcbiAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TYXZlQ2hhbmdlZCgpO1xuICAgICAgdGhpcy5zaG93VHV0b3JpYWxTdGVwKCk7XG4gICAgfVxuXG4gICAgLy8gVGVsZW1ldHJ5IHZhbHVlcyAmIHByb2dyZXNzIGJhcnNcbiAgICB0aGlzLnZhbFRlbXAudGV4dENvbnRlbnQgPSBgJHtzLnRlbXBlcmF0dXJlSy50b0ZpeGVkKDEpfSBLYDtcbiAgICBjb25zdCB0ZW1wUGN0ID0gKChzLnRlbXBlcmF0dXJlSyAtIDQpIC8gMjkxKSAqIDEwMDtcbiAgICB0aGlzLmJhclRlbXAuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgxLCBNYXRoLm1pbigxMDAsIHRlbXBQY3QpKX0lYDtcblxuICAgIHRoaXMudmFsRmllbGQudGV4dENvbnRlbnQgPSBgJHtzLm1hZ25ldGljRmllbGRULnRvRml4ZWQoMil9IFRgO1xuICAgIGNvbnN0IGZpZWxkUGN0ID0gKHMubWFnbmV0aWNGaWVsZFQgLyByaWcubWF4RmllbGRUKSAqIDEwMDtcbiAgICB0aGlzLmJhckZpZWxkLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBmaWVsZFBjdCkpfSVgO1xuICAgIGNvbnN0IGhjUGN0ID0gTWF0aC5taW4oMTAwLCAocy5jdXJyZW50SGNUIC8gcmlnLm1heEZpZWxkVCkgKiAxMDApO1xuICAgIHRoaXMubWFya2VySGMuc3R5bGUubGVmdCA9IGAke01hdGgubWF4KDEsIE1hdGgubWluKDk5LCBoY1BjdCkpfSVgO1xuICAgIHRoaXMubWFya2VySGMuc3R5bGUub3BhY2l0eSA9IHMuY3VycmVudEhjVCA+IDAuMSA/ICcxJyA6ICcwLjInO1xuXG4gICAgdGhpcy52YWxSZXNpc3QudGV4dENvbnRlbnQgPSBzLnJlc2lzdGFuY2VPaG0gPCAwLjAwMSA/ICcwLjAwMCBcdTAzQTknIDogYCR7cy5yZXNpc3RhbmNlT2htLnRvRml4ZWQoMSl9IFx1MDNBOWA7XG4gICAgdGhpcy52YWxSZXNpc3QuY2xhc3NOYW1lID0gcy5yZXNpc3RhbmNlT2htIDwgMC4wMDEgPyAnbWV0ZXItdmFsIHplcm8nIDogJ21ldGVyLXZhbCc7XG4gICAgY29uc3QgcmVzUGN0ID0gTWF0aC5taW4oMTAwLCAocy5yZXNpc3RhbmNlT2htIC8gTWF0aC5tYXgoMSwgbWF0LmJhc2VSZXNpc3RhbmNlT2htKSkgKiAxMDApO1xuICAgIHRoaXMuYmFyUmVzaXN0LnN0eWxlLndpZHRoID0gYCR7cmVzUGN0fSVgO1xuXG4gICAgdGhpcy52YWxTdGFiaWxpdHkudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHMudGhlcm1hbFN0YWJpbGl0eSl9JWA7XG4gICAgdGhpcy52YWxTdGFiaWxpdHkuY2xhc3NOYW1lID1cbiAgICAgIHMudGhlcm1hbFN0YWJpbGl0eSA8IDMwID8gJ21ldGVyLXZhbCBjcml0JyA6IHMudGhlcm1hbFN0YWJpbGl0eSA8IDY1ID8gJ21ldGVyLXZhbCB3YXJuJyA6ICdtZXRlci12YWwnO1xuICAgIHRoaXMuYmFyU3RhYmlsaXR5LnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChzLnRoZXJtYWxTdGFiaWxpdHkpfSVgO1xuXG4gICAgLy8gUGhhc2UgYmFkZ2VcbiAgICBpZiAocy50aGVybWFsU3RhYmlsaXR5IDwgMzUpIHtcbiAgICAgIHRoaXMuaHVkUGhhc2VCYWRnZS50ZXh0Q29udGVudCA9ICdXQVJOSU5HOiBUSEVSTUFMIFNIT0NLIFJJU0shJztcbiAgICAgIHRoaXMuaHVkUGhhc2VCYWRnZS5jbGFzc05hbWUgPSAncGhhc2UtYmFkZ2Ugd2FybmluZyc7XG4gICAgfSBlbHNlIGlmIChzLmlzU3VwZXJjb25kdWN0aW5nKSB7XG4gICAgICB0aGlzLmh1ZFBoYXNlQmFkZ2UudGV4dENvbnRlbnQgPVxuICAgICAgICBzLm1hZ25ldGljRmllbGRUID49IDEuNSA/ICdNRUlTU05FUiBMRVZJVEFUSU9OIExPQ0tFRCcgOiAnU1VQRVJDT05EVUNUSU5HICgwLjAwMCBcdTAzQTkpJztcbiAgICAgIHRoaXMuaHVkUGhhc2VCYWRnZS5jbGFzc05hbWUgPSAncGhhc2UtYmFkZ2Ugc3VwZXInO1xuICAgIH0gZWxzZSBpZiAoIW1hdC5pc1RydWVTdXBlcmNvbmR1Y3RvciAmJiBzLnRlbXBlcmF0dXJlSyA8IDEwMCkge1xuICAgICAgdGhpcy5odWRQaGFzZUJhZGdlLnRleHRDb250ZW50ID0gJ1JFU0lTVEFOQ0UgUEVSU0lTVFMgKE5PTi1TQyknO1xuICAgICAgdGhpcy5odWRQaGFzZUJhZGdlLmNsYXNzTmFtZSA9ICdwaGFzZS1iYWRnZSB3YXJuaW5nJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRQaGFzZUJhZGdlLnRleHRDb250ZW50ID0gJ05PUk1BTCBDT05EVUNUSU5HIFNUQVRFJztcbiAgICAgIHRoaXMuaHVkUGhhc2VCYWRnZS5jbGFzc05hbWUgPSAncGhhc2UtYmFkZ2UnO1xuICAgIH1cblxuICAgIC8vIFNjaWVudGlmaWMgUmVwbGljYXRpb24gQ2hlY2tsaXN0IHVwZGF0ZVxuICAgIGNvbnN0IGMgPSBzLmNoZWNrbGlzdDtcbiAgICBpZiAobWF0LmlzVHJ1ZVN1cGVyY29uZHVjdG9yKSB7XG4gICAgICBjb25zdCBkb25lQ291bnQgPVxuICAgICAgICAoYy56ZXJvUmVzaXN0YW5jZVBhc3NlZCA/IDEgOiAwKSArIChjLm1laXNzbmVyUGFzc2VkID8gMSA6IDApICsgKGMuc3RhYmlsaXR5UGFzc2VkID8gMSA6IDApO1xuICAgICAgdGhpcy5odWRDaGVja0NvdW50LnRleHRDb250ZW50ID0gYCR7ZG9uZUNvdW50fS8zYDtcblxuICAgICAgdGhpcy5jaGtSZXNpc3QuY2xhc3NOYW1lID0gYy56ZXJvUmVzaXN0YW5jZVBhc3NlZCA/ICdjaGVjay1pdGVtIHBhc3NlZCcgOiAnY2hlY2staXRlbSc7XG4gICAgICB0aGlzLmNoa1Jlc2lzdEJveC50ZXh0Q29udGVudCA9IGMuemVyb1Jlc2lzdGFuY2VQYXNzZWQgPyAnXHUyNzEzJyA6ICcnO1xuICAgICAgdGhpcy5jaGtSZXNpc3RTdWIudGV4dENvbnRlbnQgPSBjLnplcm9SZXNpc3RhbmNlUGFzc2VkXG4gICAgICAgID8gJ1ZlcmlmaWVkIDAuMDAwIFx1MDNBOSBDb29wZXItcGFpciBmbG93ISdcbiAgICAgICAgOiBgQ29vbCBiZWxvdyAke21hdC50Y0t9IEsgKCR7bWF0LnRjSyA8IDc3ID8gJ3VzZSBMSGUgNCBLJyA6ICdMTlx1MjA4MiBvciBMSGUnfSlgO1xuXG4gICAgICB0aGlzLmNoa01laXNzbmVyLmNsYXNzTmFtZSA9IGMubWVpc3NuZXJQYXNzZWQgPyAnY2hlY2staXRlbSBwYXNzZWQnIDogJ2NoZWNrLWl0ZW0nO1xuICAgICAgdGhpcy5jaGtNZWlzc25lckJveC50ZXh0Q29udGVudCA9IGMubWVpc3NuZXJQYXNzZWQgPyAnXHUyNzEzJyA6ICcnO1xuICAgICAgdGhpcy5jaGtNZWlzc25lclN1Yi50ZXh0Q29udGVudCA9IGMubWVpc3NuZXJQYXNzZWRcbiAgICAgICAgPyAnRmx1eCBleHBlbGxlZCAmIGNhcnJpYWdlIGxldml0YXRpbmchJ1xuICAgICAgICA6ICdBcHBseSBcdTIyNjUgMS41IFQgd2hpbGUgc3VwZXJjb25kdWN0aW5nJztcblxuICAgICAgdGhpcy5jaGtTdGFiaWxpdHkuY2xhc3NOYW1lID0gYy5zdGFiaWxpdHlQYXNzZWQgPyAnY2hlY2staXRlbSBwYXNzZWQnIDogJ2NoZWNrLWl0ZW0nO1xuICAgICAgdGhpcy5jaGtTdGFiaWxpdHlCb3gudGV4dENvbnRlbnQgPSBjLnN0YWJpbGl0eVBhc3NlZCA/ICdcdTI3MTMnIDogJyc7XG4gICAgICB0aGlzLmNoa1N0YWJpbGl0eVN1Yi50ZXh0Q29udGVudCA9IGMuc3RhYmlsaXR5UGFzc2VkXG4gICAgICAgID8gJ1RoZXJtYWwgc3RhYmlsaXR5IGNvbmZpcm1lZCBcdTIyNjUgNzAlJ1xuICAgICAgICA6ICdLZWVwIGNvb2xpbmcgc21vb3RoICYgc3RhYmlsaXR5IFx1MjI2NSA3MCUnO1xuXG4gICAgICB0aGlzLmJ0blN1Ym1pdENsYWltLmRpc2FibGVkID0gIWMucmVhZHlUb1N1Ym1pdDtcbiAgICAgIHRoaXMuYnRuU3VibWl0Q2xhaW0uY2xhc3NOYW1lID0gJ2J0biBidG4tc3VjY2Vzcyc7XG4gICAgICB0aGlzLmJ0blN1Ym1pdENsYWltLnRleHRDb250ZW50ID0gYy5yZWFkeVRvU3VibWl0ID8gJ1ZlcmlmeSAmIExvZyBGaW5kaW5nJyA6ICdDb21wbGV0ZSBDaGVja2xpc3QnO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBIeXBlZCByb29tLXRlbXAgY2xhaW0gc2tlcHRpY2lzbSBjaGVja2xpc3QhXG4gICAgICBjb25zdCBkb25lQ291bnQgPSAoYy50ZXN0ZWRDb2xkRW5vdWdoID8gMSA6IDApICsgKGMudGVzdGVkSGlnaEZpZWxkID8gMSA6IDApICsgKGMuc3RhYmlsaXR5UGFzc2VkID8gMSA6IDApO1xuICAgICAgdGhpcy5odWRDaGVja0NvdW50LnRleHRDb250ZW50ID0gYCR7ZG9uZUNvdW50fS8zYDtcblxuICAgICAgdGhpcy5jaGtSZXNpc3QuY2xhc3NOYW1lID0gYy50ZXN0ZWRDb2xkRW5vdWdoID8gJ2NoZWNrLWl0ZW0gZmFpbGVkLWNsYWltJyA6ICdjaGVjay1pdGVtJztcbiAgICAgIHRoaXMuY2hrUmVzaXN0Qm94LnRleHRDb250ZW50ID0gYy50ZXN0ZWRDb2xkRW5vdWdoID8gJyEnIDogJyc7XG4gICAgICB0aGlzLmNoa1Jlc2lzdFN1Yi50ZXh0Q29udGVudCA9IGMudGVzdGVkQ29sZEVub3VnaFxuICAgICAgICA/IGBGYWlsZWQhIFJlc2lzdGFuY2Ugc3RheWVkIFx1MjI2NSAke21hdC5taW5GYWtlUmVzaXN0YW5jZU9obX0gXHUwM0E5YFxuICAgICAgICA6ICdDb29sIGJlbG93IDgwIEsgdG8gdGVzdCAwLjAwMCBcdTAzQTkgY2xhaW0nO1xuXG4gICAgICB0aGlzLmNoa01laXNzbmVyLmNsYXNzTmFtZSA9IGMudGVzdGVkSGlnaEZpZWxkID8gJ2NoZWNrLWl0ZW0gZmFpbGVkLWNsYWltJyA6ICdjaGVjay1pdGVtJztcbiAgICAgIHRoaXMuY2hrTWVpc3NuZXJCb3gudGV4dENvbnRlbnQgPSBjLnRlc3RlZEhpZ2hGaWVsZCA/ICchJyA6ICcnO1xuICAgICAgdGhpcy5jaGtNZWlzc25lclN1Yi50ZXh0Q29udGVudCA9IGMudGVzdGVkSGlnaEZpZWxkXG4gICAgICAgID8gJ0ZhaWxlZCEgV2VhayBkaWFtYWduZXRpYyB0aWx0IG9ubHknXG4gICAgICAgIDogJ0FwcGx5IFx1MjI2NSAyLjAgVCB0byB0ZXN0IE1laXNzbmVyIGxpZnQnO1xuXG4gICAgICB0aGlzLmNoa1N0YWJpbGl0eS5jbGFzc05hbWUgPSBjLnN0YWJpbGl0eVBhc3NlZCA/ICdjaGVjay1pdGVtIHBhc3NlZCcgOiAnY2hlY2staXRlbSc7XG4gICAgICB0aGlzLmNoa1N0YWJpbGl0eUJveC50ZXh0Q29udGVudCA9IGMuc3RhYmlsaXR5UGFzc2VkID8gJ1x1MjcxMycgOiAnJztcbiAgICAgIHRoaXMuY2hrU3RhYmlsaXR5U3ViLnRleHRDb250ZW50ID0gYy5zdGFiaWxpdHlQYXNzZWRcbiAgICAgICAgPyAnUmVwbGljYXRpb24gZGF0YSBjbGVhbmx5IHJlY29yZGVkJ1xuICAgICAgICA6ICdNYWludGFpbiBcdTIyNjUgNzAlIHN0YWJpbGl0eSBkdXJpbmcgdGVzdCc7XG5cbiAgICAgIHRoaXMuYnRuU3VibWl0Q2xhaW0uZGlzYWJsZWQgPSAhYy5yZWFkeVRvU3VibWl0O1xuICAgICAgdGhpcy5idG5TdWJtaXRDbGFpbS5jbGFzc05hbWUgPSAnYnRuIGJ0bi1hbWJlcic7XG4gICAgICB0aGlzLmJ0blN1Ym1pdENsYWltLnRleHRDb250ZW50ID0gYy5yZWFkeVRvU3VibWl0ID8gJ0RlYnVuayBIeXBlZCBDbGFpbScgOiAnR2F0aGVyIEV2aWRlbmNlJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRhdGFiYXNlKCk6IHZvaWQge1xuICAgIHRoaXMuZGJHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgbWF0IG9mIE1BVEVSSUFMUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUudW5sb2NrZWRNYXRlcmlhbHMuaW5jbHVkZXMobWF0LmlkKTtcbiAgICAgIGNvbnN0IGNvbXBsZXRlZCA9IHRoaXMuc2F2ZS5jb21wbGV0ZWRNYXRlcmlhbHMuaW5jbHVkZXMobWF0LmlkKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc2ltLnN0YXRlLm1hdGVyaWFsSWQgPT09IG1hdC5pZDtcbiAgICAgIGNvbnN0IHJpZ0xvY2tlZCA9IHRoaXMuc2F2ZS5yaWdUaWVyIDwgbWF0LnJlcXVpcmVkUmlnVGllcjtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgZGItY2FyZCR7YWN0aXZlID8gJyBhY3RpdmUnIDogJyd9JHtjb21wbGV0ZWQgPyAnIHZlcmlmaWVkJyA6ICcnfWA7XG5cbiAgICAgIGNvbnN0IGNoaXBzID0gW1xuICAgICAgICBgPHNwYW4gY2xhc3M9XCJkYi1jaGlwXCI+JHttYXQuaXNUcnVlU3VwZXJjb25kdWN0b3IgPyBgVGM6ICR7bWF0LnRjS30gS2AgOiAnQ2xhaW1lZDogMjk1IEsnfTwvc3Bhbj5gLFxuICAgICAgICBgPHNwYW4gY2xhc3M9XCJkYi1jaGlwXCI+SGM6ICR7bWF0LmhjVH0gVDwvc3Bhbj5gLFxuICAgICAgICBtYXQuaXNIeXBlZENsYWltID8gYDxzcGFuIGNsYXNzPVwiZGItY2hpcCBoeXBlZFwiPkh5cGVkIENsYWltPC9zcGFuPmAgOiAnJyxcbiAgICAgICAgY29tcGxldGVkID8gYDxzcGFuIGNsYXNzPVwiZGItY2hpcCBkb25lXCI+JHttYXQuaXNIeXBlZENsYWltID8gJ0RlYnVua2VkJyA6ICdWZXJpZmllZCd9PC9zcGFuPmAgOiAnJyxcbiAgICAgIF0uam9pbignJyk7XG5cbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGItY2FyZC1oZWFkXCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkYi1uYW1lXCI+JHttYXQubmFtZX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkYi1mb3JtdWxhXCI+JHttYXQuZm9ybXVsYX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImRiLWNoaXBcIiBzdHlsZT1cImNvbG9yOiB2YXIoLS1hbWJlcik7XCI+KyR7bWF0LnJld2FyZFJwfSBSUDwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkYi1zdGF0c1wiPiR7Y2hpcHN9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkYi1kZXNjXCI+JHttYXQuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBhY3Rpb25CdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGFjdGlvbkJ0bi5jbGFzc05hbWUgPSBhY3RpdmUgPyAnYnRuJyA6IHVubG9ja2VkID8gJ2J0biBidG4tcHJpbWFyeScgOiAnYnRuIGJ0bi1hbWJlcic7XG4gICAgICBhY3Rpb25CdG4uc3R5bGUud2lkdGggPSAnMTAwJSc7XG5cbiAgICAgIGlmIChhY3RpdmUpIHtcbiAgICAgICAgYWN0aW9uQnRuLnRleHRDb250ZW50ID0gJ0xvYWRlZCBpbiBDaGFtYmVyJztcbiAgICAgICAgYWN0aW9uQnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAocmlnTG9ja2VkKSB7XG4gICAgICAgIGNvbnN0IHJlcVJpZyA9IGdldFJpZ0J5VGllcihtYXQucmVxdWlyZWRSaWdUaWVyKTtcbiAgICAgICAgYWN0aW9uQnRuLnRleHRDb250ZW50ID0gYE5lZWRzICR7cmVxUmlnLnNob3J0TmFtZX1gO1xuICAgICAgICBhY3Rpb25CdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBhY3Rpb25CdG4udGV4dENvbnRlbnQgPSAnTG9hZCBpbnRvIENoYW1iZXInO1xuICAgICAgICBhY3Rpb25CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgICAgIHRoaXMuc2ltLnNlbGVjdE1hdGVyaWFsKG1hdC5pZCk7XG4gICAgICAgICAgdGhpcy5zeW5jU3RhdGljVWkoKTtcbiAgICAgICAgICB0aGlzLm1vZGFsRGF0YWJhc2UuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgICAgICAgIGlmIChtYXQuaXNIeXBlZENsYWltKSB7XG4gICAgICAgICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ3NrZXB0aWNpc20nKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKG1hdC50Y0sgPCA3Nykge1xuICAgICAgICAgICAgdGhpcy5tYXliZVNob3dDb25jZXB0KCdjb29sYW50cycpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnNob3dBc3Npc3RhbnRNZXNzYWdlKCdOT1ZBLTcgXHUyMDIyIFNBTVBMRSBMT0FERUQnLCBtYXQuY2xhaW1Ob3RlLCA3KTtcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjYW5BZmZvcmQgPSB0aGlzLnNhdmUucmVzZWFyY2hQb2ludHMgPj0gbWF0LmNvc3RScDtcbiAgICAgICAgYWN0aW9uQnRuLnRleHRDb250ZW50ID0gYE9yZGVyIEZvcm11bGEgKCR7bWF0LmNvc3RScH0gUlApYDtcbiAgICAgICAgYWN0aW9uQnRuLmRpc2FibGVkID0gIWNhbkFmZm9yZDtcbiAgICAgICAgYWN0aW9uQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnNhdmUucmVzZWFyY2hQb2ludHMgPCBtYXQuY29zdFJwKSByZXR1cm47XG4gICAgICAgICAgdGhpcy5zYXZlLnJlc2VhcmNoUG9pbnRzIC09IG1hdC5jb3N0UnA7XG4gICAgICAgICAgdGhpcy5zYXZlLnVubG9ja2VkTWF0ZXJpYWxzLnB1c2gobWF0LmlkKTtcbiAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RNYXRlcmlhbChtYXQuaWQpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hlY2tfc3RhbXAnKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNhdmVDaGFuZ2VkKCk7XG4gICAgICAgICAgdGhpcy5zeW5jU3RhdGljVWkoKTtcbiAgICAgICAgICB0aGlzLm1vZGFsRGF0YWJhc2UuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgICAgICAgIGlmIChtYXQuaXNIeXBlZENsYWltKSB7XG4gICAgICAgICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ3NrZXB0aWNpc20nKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5zaG93QXNzaXN0YW50TWVzc2FnZSgnTk9WQS03IFx1MjAyMiBGT1JNVUxBIERFTElWRVJFRCcsIG1hdC5jbGFpbU5vdGUsIDcpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgY2FyZC5hcHBlbmRDaGlsZChhY3Rpb25CdG4pO1xuICAgICAgdGhpcy5kYkdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJKb3VybmFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHVucHVibGlzaGVkID0gTWF0aC5tYXgoMCwgdGhpcy5zYXZlLmNvbXBsZXRlZE1hdGVyaWFscy5sZW5ndGggLSB0aGlzLnNhdmUucHVibGlzaGVkQ291bnQpO1xuICAgIGNvbnN0IHZlcmlmaWVkTGlzdCA9IHRoaXMuc2F2ZS5jb21wbGV0ZWRNYXRlcmlhbHNcbiAgICAgIC5tYXAoKGlkKSA9PiB7XG4gICAgICAgIGNvbnN0IG0gPSBnZXRNYXRlcmlhbEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwiZGItY2hpcCBkb25lXCI+JHttLm5hbWV9ICgke20uaXNIeXBlZENsYWltID8gJ0RlYnVua2VkJyA6ICdWZXJpZmllZCd9KTwvc3Bhbj5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcgJyk7XG5cbiAgICB0aGlzLmpvdXJuYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJkYi1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkYi1jYXJkLWhlYWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGItbmFtZVwiPlBlZXItUmV2aWV3ZWQgUHVibGljYXRpb25zPC9kaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJkYi1jaGlwIGRvbmVcIj4ke3RoaXMuc2F2ZS5wdWJsaXNoZWRDb3VudH0gUHVibGlzaGVkPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRiLWRlc2NcIj5cbiAgICAgICAgICBDb21wbGV0ZWQgbGFiIHJlcGxpY2F0aW9ucyByZWFkeSBmb3IgcGVlciByZXZpZXc6IDxzdHJvbmcgc3R5bGU9XCJjb2xvcjogdmFyKC0tY3lhbik7XCI+JHt1bnB1Ymxpc2hlZH08L3N0cm9uZz5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkYi1zdGF0c1wiPiR7dmVyaWZpZWRMaXN0IHx8ICc8c3BhbiBjbGFzcz1cImRiLWNoaXBcIj5ObyBsb2dnZWQgZmluZGluZ3MgeWV0PC9zcGFuPid9PC9kaXY+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1wdWJsaXNoLXBhcGVyXCIgJHt1bnB1Ymxpc2hlZCA8PSAwID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICAke3VucHVibGlzaGVkID4gMCA/IGBQdWJsaXNoICR7dW5wdWJsaXNoZWR9IEZpbmRpbmcke3VucHVibGlzaGVkID4gMSA/ICdzJyA6ICcnfSB0byBKb3VybmFsYCA6ICdWZXJpZnkgb3IgRGVidW5rIGEgU2FtcGxlIEZpcnN0J31cbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgY29uc3QgcmlnTGlzdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHJpZ0xpc3QuY2xhc3NOYW1lID0gJ2RiLWdyaWQnO1xuICAgIGZvciAoY29uc3QgcmlnIG9mIFJJR1MpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zYXZlLnJpZ1RpZXIgPj0gcmlnLnRpZXI7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBkYi1jYXJkJHt1bmxvY2tlZCA/ICcgdmVyaWZpZWQnIDogJyd9YDtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGItY2FyZC1oZWFkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRiLW5hbWVcIj4ke3JpZy5uYW1lfTwvZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGItY2hpcCAke3VubG9ja2VkID8gJ2RvbmUnIDogJyd9XCI+JHt1bmxvY2tlZCA/ICdVbmxvY2tlZCcgOiBgTmVlZCAke3JpZy5yZXF1aXJlZFB1Ymxpc2hlZH0gUHViYH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGItc3RhdHNcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImRiLWNoaXBcIj5NYXggRmllbGQ6ICR7cmlnLm1heEZpZWxkVH0gVDwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImRiLWNoaXBcIj5Db29saW5nOiAke3JpZy5jb29saW5nUG93ZXIudG9GaXhlZCgxKX1cdTAwRDc8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGItZGVzY1wiPiR7cmlnLmRlc2NyaXB0aW9ufTxicj48ZW0gc3R5bGU9XCJjb2xvcjogdmFyKC0tY3lhbik7XCI+JHtyaWcucmVhbFdvcmxkTm90ZX08L2VtPjwvZGl2PlxuICAgICAgYDtcbiAgICAgIHJpZ0xpc3QuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICAgIHRoaXMuam91cm5hbENvbnRlbnQuYXBwZW5kQ2hpbGQocmlnTGlzdCk7XG5cbiAgICBjb25zdCBwdWJsaXNoQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wdWJsaXNoLXBhcGVyJyk7XG4gICAgcHVibGlzaEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodW5wdWJsaXNoZWQgPD0gMCkgcmV0dXJuO1xuICAgICAgdGhpcy5zYXZlLnB1Ymxpc2hlZENvdW50ICs9IHVucHVibGlzaGVkO1xuICAgICAgbGV0IHVwZ3JhZGVkUmlnTmFtZSA9ICcnO1xuICAgICAgZm9yIChjb25zdCByaWcgb2YgUklHUykge1xuICAgICAgICBpZiAodGhpcy5zYXZlLnB1Ymxpc2hlZENvdW50ID49IHJpZy5yZXF1aXJlZFB1Ymxpc2hlZCAmJiB0aGlzLnNhdmUucmlnVGllciA8IHJpZy50aWVyKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLnJpZ1RpZXIgPSByaWcudGllcjtcbiAgICAgICAgICB0aGlzLnNpbS5zZXRSaWdUaWVyKHJpZy50aWVyKTtcbiAgICAgICAgICB1cGdyYWRlZFJpZ05hbWUgPSByaWcubmFtZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwdWJsaXNoX2ZhbmZhcmUnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2F2ZUNoYW5nZWQoKTtcbiAgICAgIHRoaXMuc3luY1N0YXRpY1VpKCk7XG4gICAgICB0aGlzLnJlbmRlckpvdXJuYWwoKTtcbiAgICAgIGlmICh1cGdyYWRlZFJpZ05hbWUpIHtcbiAgICAgICAgdGhpcy5zaG93QXNzaXN0YW50TWVzc2FnZShcbiAgICAgICAgICAnTk9WQS03IFx1MjAyMiBSSUcgVVBHUkFERSBVTkxPQ0tFRCEnLFxuICAgICAgICAgIGBZb3VyIHBlZXItcmV2aWV3ZWQgcGFwZXJzIHVubG9ja2VkIHRoZSAke3VwZ3JhZGVkUmlnTmFtZX0hIEhpZ2hlciBUZXNsYSBmaWVsZHMgYW5kIG5ldyBtYXRlcmlhbHMgYXJlIG5vdyBhdmFpbGFibGUgaW4gdGhlIERhdGFiYXNlLmAsXG4gICAgICAgICAgOSxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUNvbnRlbnQuaW5uZXJIVE1MID0gQ09OQ0VQVF9MSVNULm1hcChcbiAgICAgIChjKSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZGItY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGItbmFtZVwiIHN0eWxlPVwiY29sb3I6IHZhcigtLWN5YW4pO1wiPiR7Yy50aXRsZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRiLWRlc2NcIiBzdHlsZT1cImNvbG9yOiB2YXIoLS10ZXh0LW1haW4pO1wiPiR7Yy5wbGFpblN1bW1hcnl9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LXJlYWx3b3JsZFwiPiR7Yy5yZWFsV29ybGRDb25uZWN0aW9ufTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYCxcbiAgICApLmpvaW4oJycpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFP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
