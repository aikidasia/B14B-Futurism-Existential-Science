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

  // ../tmp/pf-build-phaser-shim-OGCMZQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-OGCMZQ/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/SoundSystem.ts
  var SoundSystem = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muted: initialMuted,
        muteStorageKey: "spillover_shield_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_meadow.mp3",
        place_forest: "assets/audio/place_forest.wav",
        upgrade_clean: "assets/audio/upgrade_clean.wav",
        place_clinic: "assets/audio/place_clinic.wav",
        place_farm: "assets/audio/place_farm.wav",
        milestone: "assets/audio/milestone.wav",
        popup_open: "assets/audio/popup_open.wav",
        ui_click: "assets/audio/ui_click.wav",
        error: "assets/audio/error.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.3, fadeMs: 600 });
      }
    }
    playSfx(key) {
      this.audio.playSfx(key, { jitter: 0.04 });
    }
    toggleMute() {
      const nowMuted = this.audio.toggleMute();
      return nowMuted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    setMuted(muted) {
      this.audio.setMuted(muted);
    }
  };

  // src/data/education.ts
  var TOOLS = [
    {
      id: "forest_buffer",
      name: "Forest Buffer",
      shortName: "Forest Buffer",
      cost: 25,
      hotkey: "1",
      iconPath: "assets/sprites/forest_buffer.png",
      description: "Separates wildlife from farms & reconnects migration corridors."
    },
    {
      id: "clean_upgrade",
      name: "Clean Farm",
      shortName: "Clean Farm",
      cost: 45,
      hotkey: "2",
      iconPath: "assets/sprites/clean_farm.png",
      description: "Upgrades a crowded farm with sanitation & vaccines \u2014 no routine antibiotics!"
    },
    {
      id: "clinic",
      name: "Health Clinic",
      shortName: "Clinic",
      cost: 60,
      hotkey: "3",
      iconPath: "assets/sprites/clinic.png",
      description: "Monitors nearby farms & town, cutting outbreak spillover risk."
    },
    {
      id: "sustainable_farm",
      name: "Crop Farm",
      shortName: "Crop Farm",
      cost: 30,
      hotkey: "4",
      iconPath: "assets/sprites/sustainable_farm.png",
      description: "Gentle sustainable crops that boost Food Supply & regional income."
    },
    {
      id: "inspect",
      name: "Inspect",
      shortName: "Inspect",
      cost: 0,
      hotkey: "5",
      badgeText: "?",
      description: "Tap any tile to see its One-Health impact and risk details."
    },
    {
      id: "clear",
      name: "Reclaim",
      shortName: "Reclaim",
      cost: 0,
      hotkey: "6",
      badgeText: "\u21BA",
      description: "Clears a tile you built and refunds 50% of its grant cost."
    }
  ];
  var CONCEPTS = {
    zoonosis: {
      id: "zoonosis",
      tag: "One-Health Concept",
      title: "What is Zoonosis (Spillover)?",
      plainExplanation: "A zoonosis is an infectious disease that jumps from animals to humans. Over 60% of emerging human diseases start this way\u2014especially when forests shrink and wild animals are pushed right next to crowded livestock pens.",
      realWorldLink: "Real-World Practice: Regional land planners map wildlife-farm borders to keep natural habitats intact and prevent viruses from jumping species."
    },
    corridor: {
      id: "corridor",
      tag: "Ecology & Land Buffers",
      title: "Wildlife Corridors & Forest Buffers",
      plainExplanation: "A wildlife corridor is a safe green bridge of trees connecting separated habitats. When wild animals have room to migrate and find food naturally, they stay away from farm pens\u2014dramatically lowering spillover contact.",
      realWorldLink: 'Real-World Practice: Conservation teams plant native tree belts ("buffer zones") between farms and forests across the globe to protect both biodiversity and rural communities.'
    },
    antibiotics: {
      id: "antibiotics",
      tag: "Microbiology & Farming",
      title: "Stopping Antibiotic Resistance",
      plainExplanation: 'Crowded factory farms often mix low-dose antibiotics into daily animal feed to speed up growth. That lets tough bacteria survive and evolve into "superbugs" that medicines struggle to treat. Clean barns, open pastures, and vaccines keep animals healthy without routine antibiotics!',
      realWorldLink: "Real-World Practice: Veterinary public health programs replace routine growth-antibiotics with biosecurity, clean water systems, and preventive animal vaccines."
    },
    one_health: {
      id: "one_health",
      tag: "Public Health Network",
      title: 'What is "One Health"?',
      plainExplanation: "One Health means human health, animal health, and environmental health are all linked together. Community clinics share data with local farmers and wildlife rangers so any unusual illness is spotted early before an outbreak can spread.",
      realWorldLink: "Real-World Practice: Organizations like the WHO, FAO, and local health departments run joint One-Health surveillance clinics that protect towns and farms together."
    },
    sustainable_farm: {
      id: "sustainable_farm",
      tag: "Food Security",
      title: "Gentle Sustainable Farmland",
      plainExplanation: "Communities still need plenty of nutritious food! Sustainable crop farms use smart irrigation and terraced rows to grow high yields on smaller plots\u2014feeding the town without cutting into wildlife migration paths.",
      realWorldLink: "Real-World Practice: Agroecology combines clean water management, crop rotation, and habitat buffers so farms thrive alongside healthy ecosystems."
    }
  };
  var MILESTONES = [
    {
      id: "first_shield",
      title: "Buffer Zone Established",
      shortLabel: "Risk <= 75%",
      reward: 60,
      description: "Lowered Spillover Risk to 75% or below!"
    },
    {
      id: "stewardship",
      title: "Antibiotic Stewardship",
      shortLabel: "2+ Clean Farms",
      reward: 75,
      description: "Upgraded at least 2 crowded farms with sanitation & vaccines!"
    },
    {
      id: "living_corridor",
      title: "Migration Path Restored",
      shortLabel: "Link Forests",
      reward: 80,
      description: "Reconnected the Northwest and Northeast wildlife habitats!"
    },
    {
      id: "spillover_shield",
      title: "Spillover Shield Champion",
      shortLabel: "Risk <= 10%",
      reward: 100,
      description: "Cut Spillover Risk by 90% while keeping Food & Wildlife strong!"
    }
  ];
  var TUTORIAL_STEPS = [
    {
      index: 0,
      tag: "Step 1 of 4 \u2022 Spillover Risk",
      text: "Look at the top bar: Spillover Risk is at 90%! Fragmented forests and crowded antibiotic farms create dangerous hotspots. Your goal: cut Risk to 10% or less.",
      requiresClickNext: true
    },
    {
      index: 1,
      tag: "Step 2 of 4 \u2022 Plant a Forest Buffer",
      text: "Forest Buffer is selected. Tap the glowing meadow tile next to the northwest forest to start building a safe wildlife buffer!",
      requiresClickNext: false,
      targetCol: 2,
      targetRow: 1,
      recommendedTool: "forest_buffer"
    },
    {
      index: 2,
      tag: "Step 3 of 4 \u2022 Upgrade Crowded Farm",
      text: "Now select Clean Farm and tap the glowing red Factory Barn to replace routine antibiotics with clean sanitation & vaccines!",
      requiresClickNext: false,
      targetCol: 2,
      targetRow: 2,
      recommendedTool: "clean_upgrade"
    },
    {
      index: 3,
      tag: "Step 4 of 4 \u2022 Watch Risk Drop!",
      text: "Awesome! Spillover Risk dropped immediately. Keep connecting the two forests, upgrading the remaining red farms, and adding a Clinic to reach <= 10% Risk!",
      requiresClickNext: true
    }
  ];

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/sim/RegionalSim.ts
  var GRID_COLS = 9;
  var GRID_ROWS = 7;
  var NW_HABITAT_KEYS = /* @__PURE__ */ new Set(["1,1", "1,2"]);
  var NE_HABITAT_KEYS = /* @__PURE__ */ new Set(["7,1", "7,2"]);
  var RegionalSim = class {
    grid = [];
    budget = 240;
    selectedTool = "forest_buffer";
    achievedMilestones = /* @__PURE__ */ new Set();
    seenConcepts = /* @__PURE__ */ new Set();
    won = false;
    sandboxContinue = false;
    incomeTimer = 0;
    elapsedSeconds = 0;
    actionsTaken = 0;
    metrics;
    constructor() {
      this.metrics = this.emptyMetrics();
      this.reset();
    }
    emptyMetrics() {
      return {
        spilloverRisk: 90,
        foodSupply: 86,
        wildlifeHealth: 32,
        budget: 240,
        incomePerTick: 20,
        corridorConnected: false,
        cleanFarmCount: 0,
        factoryFarmCount: 4,
        forestBufferCount: 0,
        clinicCount: 0,
        sustainableFarmCount: 1,
        hotspotCount: 2,
        score: 0
      };
    }
    reset() {
      this.grid = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        const row = [];
        for (let c = 0; c < GRID_COLS; c++) {
          row.push({
            col: c,
            row: r,
            kind: "empty",
            playerPlaced: false,
            isHotspot: false,
            inCorridor: false,
            monitored: false
          });
        }
        this.grid.push(row);
      }
      this.setInitialTile(1, 1, "wildlife_habitat");
      this.setInitialTile(1, 2, "wildlife_habitat");
      this.setInitialTile(7, 1, "wildlife_habitat");
      this.setInitialTile(7, 2, "wildlife_habitat");
      this.setInitialTile(2, 2, "factory_farm");
      this.setInitialTile(6, 2, "factory_farm");
      this.setInitialTile(3, 4, "factory_farm");
      this.setInitialTile(5, 4, "factory_farm");
      this.setInitialTile(2, 5, "sustainable_farm");
      this.setInitialTile(4, 6, "town");
      this.budget = 240;
      this.selectedTool = "forest_buffer";
      this.achievedMilestones.clear();
      this.seenConcepts.clear();
      this.won = false;
      this.sandboxContinue = false;
      this.incomeTimer = 0;
      this.elapsedSeconds = 0;
      this.actionsTaken = 0;
      this.recomputeMetrics();
    }
    setInitialTile(col, row, kind) {
      this.grid[row][col].kind = kind;
      this.grid[row][col].playerPlaced = false;
    }
    getTile(col, row) {
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      return this.grid[row][col];
    }
    getToolCost(tool) {
      const def = TOOLS.find((t) => t.id === tool);
      return def ? def.cost : 0;
    }
    /** Advance passive regional grant income (every 4 seconds). */
    tick(dtSeconds) {
      if (dtSeconds <= 0) return { incomeAwarded: 0 };
      this.elapsedSeconds += dtSeconds;
      this.incomeTimer += dtSeconds;
      let incomeAwarded = 0;
      while (this.incomeTimer >= 4) {
        this.incomeTimer -= 4;
        const gain = this.metrics.incomePerTick;
        this.budget = Math.min(999, this.budget + gain);
        incomeAwarded += gain;
      }
      if (incomeAwarded > 0) {
        this.metrics.budget = this.budget;
      }
      return { incomeAwarded };
    }
    canApplyTool(col, row, tool = this.selectedTool) {
      const tile = this.getTile(col, row);
      if (!tile) return { ok: false, reason: "Outside regional map." };
      if (tool === "inspect") {
        return { ok: true };
      }
      if (tool === "clear") {
        if (!tile.playerPlaced) {
          return { ok: false, reason: "Only tiles you built can be reclaimed." };
        }
        return { ok: true };
      }
      const cost = this.getToolCost(tool);
      if (this.budget < cost) {
        return { ok: false, reason: `Need $${cost} (wait a moment for regional grant income!).` };
      }
      if (tool === "clean_upgrade") {
        if (tile.kind !== "factory_farm") {
          return { ok: false, reason: "Tap a red Crowded Factory Farm to upgrade it." };
        }
        return { ok: true };
      }
      if (tool === "forest_buffer" || tool === "clinic" || tool === "sustainable_farm") {
        if (tile.kind !== "empty") {
          if (tile.kind === "factory_farm") {
            return { ok: false, reason: "Use Clean Farm Upgrade to modernize this crowded barn!" };
          }
          return { ok: false, reason: "Choose an open meadow tile to build here." };
        }
        return { ok: true };
      }
      return { ok: false, reason: "Invalid tool." };
    }
    applyTool(col, row, tool = this.selectedTool) {
      const check = this.canApplyTool(col, row, tool);
      const tile = this.getTile(col, row);
      if (!check.ok || !tile) {
        return { ok: false, reason: check.reason };
      }
      if (tool === "inspect") {
        return { ok: true, tile };
      }
      const prevRisk = this.metrics.spilloverRisk;
      const prevFood = this.metrics.foodSupply;
      const prevWildlife = this.metrics.wildlifeHealth;
      let costSpent = 0;
      let refunded = 0;
      let conceptTriggered;
      if (tool === "clear") {
        const oldKind = tile.kind;
        const refundBase = oldKind === "forest_buffer" ? 25 : oldKind === "clinic" ? 60 : oldKind === "sustainable_farm" ? 30 : 20;
        refunded = Math.floor(refundBase * 0.5);
        tile.kind = "empty";
        tile.playerPlaced = false;
        this.budget = Math.min(999, this.budget + refunded);
      } else if (tool === "clean_upgrade") {
        costSpent = this.getToolCost(tool);
        this.budget -= costSpent;
        tile.kind = "clean_farm";
        tile.playerPlaced = false;
        conceptTriggered = "antibiotics";
      } else if (tool === "forest_buffer") {
        costSpent = this.getToolCost(tool);
        this.budget -= costSpent;
        tile.kind = "forest_buffer";
        tile.playerPlaced = true;
        conceptTriggered = "corridor";
      } else if (tool === "clinic") {
        costSpent = this.getToolCost(tool);
        this.budget -= costSpent;
        tile.kind = "clinic";
        tile.playerPlaced = true;
        conceptTriggered = "one_health";
      } else if (tool === "sustainable_farm") {
        costSpent = this.getToolCost(tool);
        this.budget -= costSpent;
        tile.kind = "sustainable_farm";
        tile.playerPlaced = true;
        conceptTriggered = "sustainable_farm";
      }
      this.actionsTaken += 1;
      this.recomputeMetrics();
      let newConcept;
      if (conceptTriggered && !this.seenConcepts.has(conceptTriggered)) {
        this.seenConcepts.add(conceptTriggered);
        newConcept = conceptTriggered;
      }
      const newMilestones = this.evaluateMilestones();
      let wonNow = false;
      if (newMilestones.includes("spillover_shield") && !this.won) {
        this.won = true;
        wonNow = true;
      }
      return {
        ok: true,
        tile,
        riskDelta: this.metrics.spilloverRisk - prevRisk,
        foodDelta: this.metrics.foodSupply - prevFood,
        wildlifeDelta: this.metrics.wildlifeHealth - prevWildlife,
        costSpent,
        refunded,
        newConcept,
        newMilestones,
        wonNow
      };
    }
    describeTile(tile) {
      switch (tile.kind) {
        case "wildlife_habitat":
          return {
            title: "Wildlife Habitat",
            summary: tile.inCorridor ? "Healthy forest sanctuary linked to the regional wildlife corridor!" : "Fragmented wildlife sanctuary. Connect it to the other grove with Forest Buffers!"
          };
        case "forest_buffer":
          return {
            title: "Forest Buffer",
            summary: tile.inCorridor ? "Active Wildlife Corridor! Separates animals from farms and restores safe migration." : "Green buffer zone reducing wildlife-livestock contact and boosting Wildlife Health."
          };
        case "factory_farm":
          return {
            title: "Crowded Factory Farm",
            summary: tile.isHotspot ? "HIGH RISK HOTSPOT! Crowded pens + routine antibiotics right next to wildlife. Upgrade to Clean Farm!" : "Uses routine growth antibiotics (+12% Spillover Risk). Upgrade with Sanitation & Vaccines!"
          };
        case "clean_farm":
          return {
            title: "Clean Vaccinated Farm",
            summary: "Sanitized barn & open pasture! Produces strong Food Supply with zero routine antibiotic risk."
          };
        case "clinic":
          return {
            title: "Community One-Health Clinic",
            summary: "Monitors human, livestock, and wildlife health\u2014cutting regional outbreak risk by 8%!"
          };
        case "sustainable_farm":
          return {
            title: "Sustainable Farmland",
            summary: "Gentle terraced crops feeding the town (+14% Food Supply & +$5 income) with zero spillover risk."
          };
        case "town":
          return {
            title: "Regional Town",
            summary: tile.monitored ? "Protected community! Clinic surveillance & buffers keep residents safe." : "Home to local families. Keep Spillover Risk <= 10% and Food Supply >= 75%!"
          };
        default:
          return {
            title: "Open Valley Meadow",
            summary: "Ready for a Forest Buffer, Community Clinic, or Sustainable Farmland."
          };
      }
    }
    getOrthNeighbors(col, row) {
      const out = [];
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      for (const [dc, dr] of dirs) {
        const n = this.getTile(col + dc, row + dr);
        if (n) out.push(n);
      }
      return out;
    }
    getAll8Neighbors(col, row) {
      const out = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dc === 0 && dr === 0) continue;
          const n = this.getTile(col + dc, row + dr);
          if (n) out.push(n);
        }
      }
      return out;
    }
    /** BFS to check if NW wildlife habitat is connected to NE wildlife habitat via habitats/buffers. */
    computeCorridor() {
      const isGreen = (t) => t.kind === "wildlife_habitat" || t.kind === "forest_buffer";
      const visited = /* @__PURE__ */ new Set();
      const queue = [];
      for (const key of NW_HABITAT_KEYS) {
        const [c, r] = key.split(",").map(Number);
        const t = this.getTile(c, r);
        if (t && isGreen(t)) {
          visited.add(key);
          queue.push(t);
        }
      }
      let reachedNE = false;
      while (queue.length > 0) {
        const curr = queue.shift();
        const ck = `${curr.col},${curr.row}`;
        if (NE_HABITAT_KEYS.has(ck)) {
          reachedNE = true;
        }
        for (const n of this.getOrthNeighbors(curr.col, curr.row)) {
          const nk = `${n.col},${n.row}`;
          if (!visited.has(nk) && isGreen(n)) {
            visited.add(nk);
            queue.push(n);
          }
        }
      }
      return {
        connected: reachedNE,
        corridorKeys: reachedNE ? visited : /* @__PURE__ */ new Set()
      };
    }
    recomputeMetrics() {
      let factoryFarmCount = 0;
      let cleanFarmCount = 0;
      let forestBufferCount = 0;
      let clinicCount = 0;
      let sustainableFarmCount = 0;
      let hotspotCount = 0;
      let usefulBuffers = 0;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          t.isHotspot = false;
          t.inCorridor = false;
          t.monitored = false;
        }
      }
      const { connected, corridorKeys } = this.computeCorridor();
      const clinics = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          if (corridorKeys.has(`${c},${r}`)) {
            t.inCorridor = true;
          }
          if (t.kind === "factory_farm") factoryFarmCount++;
          else if (t.kind === "clean_farm") cleanFarmCount++;
          else if (t.kind === "forest_buffer") forestBufferCount++;
          else if (t.kind === "clinic") {
            clinicCount++;
            clinics.push(t);
          } else if (t.kind === "sustainable_farm") sustainableFarmCount++;
        }
      }
      for (const cl of clinics) {
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const n = this.getTile(cl.col + dc, cl.row + dr);
            if (n) n.monitored = true;
          }
        }
      }
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          if (t.kind === "factory_farm") {
            const nearWildlife = this.getOrthNeighbors(c, r).some(
              (n) => n.kind === "wildlife_habitat"
            );
            if (nearWildlife) {
              t.isHotspot = true;
              hotspotCount++;
            }
          } else if (t.kind === "forest_buffer") {
            const adjUseful = this.getAll8Neighbors(c, r).some(
              (n) => n.kind === "wildlife_habitat" || n.kind === "forest_buffer" || n.kind === "factory_farm" || n.kind === "clean_farm"
            );
            if (adjUseful) usefulBuffers++;
          }
        }
      }
      const baseRisk = 10;
      const antibioticRisk = factoryFarmCount * 12;
      const contactRisk = hotspotCount * 9;
      const fragmentationRisk = connected ? 0 : 14;
      const bufferShield = Math.min(18, usefulBuffers * 3);
      const clinicShield = Math.min(16, clinicCount * 8);
      const rawRisk = baseRisk + antibioticRisk + contactRisk + fragmentationRisk - bufferShield - clinicShield;
      const spilloverRisk = Math.max(2, Math.min(100, Math.round(rawRisk)));
      const rawFood = factoryFarmCount * 18 + cleanFarmCount * 18 + sustainableFarmCount * 14;
      const foodSupply = Math.max(0, Math.min(100, Math.round(rawFood)));
      const cleanedNearWildlifeBonus = (2 - hotspotCount) * 6;
      const rawWildlife = 32 + forestBufferCount * 9 + (connected ? 25 : 0) + cleanedNearWildlifeBonus;
      const wildlifeHealth = Math.max(0, Math.min(100, Math.round(rawWildlife)));
      const incomePerTick = 15 + sustainableFarmCount * 5 + cleanFarmCount * 4 + clinicCount * 3;
      const riskReduction = Math.max(0, 90 - spilloverRisk);
      const score = riskReduction * 12 + Math.round(wildlifeHealth * 2) + Math.round(foodSupply * 1.5) + this.achievedMilestones.size * 150;
      this.metrics = {
        spilloverRisk,
        foodSupply,
        wildlifeHealth,
        budget: this.budget,
        incomePerTick,
        corridorConnected: connected,
        cleanFarmCount,
        factoryFarmCount,
        forestBufferCount,
        clinicCount,
        sustainableFarmCount,
        hotspotCount,
        score
      };
    }
    evaluateMilestones() {
      const unlocked = [];
      const m = this.metrics;
      const tryUnlock = (id, condition) => {
        if (condition && !this.achievedMilestones.has(id)) {
          this.achievedMilestones.add(id);
          const def = MILESTONES.find((x) => x.id === id);
          if (def) {
            this.budget = Math.min(999, this.budget + def.reward);
          }
          unlocked.push(id);
        }
      };
      tryUnlock("first_shield", m.spilloverRisk <= 75);
      tryUnlock("stewardship", m.cleanFarmCount >= 2);
      tryUnlock("living_corridor", m.corridorConnected);
      tryUnlock(
        "spillover_shield",
        m.spilloverRisk <= 10 && m.foodSupply >= 75 && m.wildlifeHealth >= 75
      );
      if (unlocked.length > 0) {
        this.recomputeMetrics();
      }
      return unlocked;
    }
    getConcept(id) {
      return CONCEPTS[id];
    }
  };

  // src/scenes/MapScene.ts
  var SPRITE_KEYS = {
    wildlife_habitat: "wildlife_habitat",
    forest_buffer: "forest_buffer",
    factory_farm: "factory_farm",
    clean_farm: "clean_farm",
    clinic: "clinic",
    sustainable_farm: "sustainable_farm",
    town: "town"
  };
  var MapScene = class extends import_phaser.default.Scene {
    sim;
    cb;
    bgTile;
    boardShadow;
    gridGraphics;
    overlayGraphics;
    tileSprites = [];
    ghostSprite;
    tileSize = 68;
    gridOriginX = 0;
    gridOriginY = 0;
    hoverCol = -1;
    hoverRow = -1;
    gamepadCol = 4;
    gamepadRow = 3;
    gamepadCooldown = 0;
    animTime = 0;
    wildlifeDots = [];
    constructor() {
      super("MapScene");
    }
    configure(sim, cb) {
      this.sim = sim;
      this.cb = cb;
    }
    preload() {
      this.load.image("valley_ground", "assets/backgrounds/valley_ground.png");
      this.load.image("wildlife_habitat", "assets/sprites/wildlife_habitat.png");
      this.load.image("forest_buffer", "assets/sprites/forest_buffer.png");
      this.load.image("factory_farm", "assets/sprites/factory_farm.png");
      this.load.image("clean_farm", "assets/sprites/clean_farm.png");
      this.load.image("clinic", "assets/sprites/clinic.png");
      this.load.image("sustainable_farm", "assets/sprites/sustainable_farm.png");
      this.load.image("town", "assets/sprites/town.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.hoverCol = -1;
      this.hoverRow = -1;
      this.gamepadCol = 4;
      this.gamepadRow = 3;
      this.gamepadCooldown = 0;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "valley_ground").setOrigin(0, 0).setDepth(0);
      this.boardShadow = this.add.graphics().setDepth(2);
      this.gridGraphics = this.add.graphics().setDepth(3);
      this.tileSprites = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        const rowArr = [];
        for (let c = 0; c < GRID_COLS; c++) {
          rowArr.push(null);
        }
        this.tileSprites.push(rowArr);
      }
      this.overlayGraphics = this.add.graphics().setDepth(12);
      this.ghostSprite = this.add.image(0, 0, "forest_buffer").setAlpha(0.55).setVisible(false).setDepth(14);
      this.wildlifeDots = [
        { t: 0, speed: 0.22, pathIndex: 0 },
        { t: 0.35, speed: 0.22, pathIndex: 0 },
        { t: 0.7, speed: 0.22, pathIndex: 0 }
      ];
      this.layoutBoard(w, h);
      this.rebuildTileSprites();
      this.input.on("pointermove", (pointer) => {
        const cell = this.screenToCell(pointer.x, pointer.y);
        this.hoverCol = cell ? cell.col : -1;
        this.hoverRow = cell ? cell.row : -1;
      });
      this.input.on("pointerdown", (pointer) => {
        if (!this.cb.isGameplayActive() || this.cb.isModalOpen()) return;
        const cell = this.screenToCell(pointer.x, pointer.y);
        if (cell) {
          this.hoverCol = cell.col;
          this.hoverRow = cell.row;
          this.cb.onTileTap(cell.col, cell.row);
        }
      });
      const onResize = (gameSize) => {
        if (!this.scene || !this.bgTile) return;
        this.layoutBoard(gameSize.width, gameSize.height);
        this.rebuildTileSprites();
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
    }
    layoutBoard(viewW, viewH) {
      if (this.bgTile) {
        this.bgTile.setSize(viewW, viewH);
      }
      const isNarrow = viewW < 760;
      const topSafe = isNarrow ? 156 : viewH >= 620 ? 136 : 92;
      const bottomSafe = isNarrow ? 94 : 122;
      const sideSafe = isNarrow ? 14 : 32;
      const availW = Math.max(200, viewW - sideSafe * 2);
      const availH = Math.max(180, viewH - topSafe - bottomSafe);
      this.tileSize = Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS, 92));
      this.tileSize = Math.max(34, this.tileSize);
      const boardW = this.tileSize * GRID_COLS;
      const boardH = this.tileSize * GRID_ROWS;
      this.gridOriginX = Math.floor((viewW - boardW) * 0.5);
      this.gridOriginY = Math.floor(topSafe + (availH - boardH) * 0.5);
      this.drawStaticBoardFrame();
    }
    drawStaticBoardFrame() {
      const boardW = this.tileSize * GRID_COLS;
      const boardH = this.tileSize * GRID_ROWS;
      const pad = 10;
      this.boardShadow.clear();
      this.boardShadow.fillStyle(1057824, 0.34);
      this.boardShadow.fillRoundedRect(
        this.gridOriginX - pad + 4,
        this.gridOriginY - pad + 6,
        boardW + pad * 2,
        boardH + pad * 2,
        16
      );
      this.boardShadow.fillStyle(15660520, 0.52);
      this.boardShadow.fillRoundedRect(
        this.gridOriginX - pad,
        this.gridOriginY - pad,
        boardW + pad * 2,
        boardH + pad * 2,
        14
      );
      this.boardShadow.lineStyle(2, 2509634, 0.55);
      this.boardShadow.strokeRoundedRect(
        this.gridOriginX - pad,
        this.gridOriginY - pad,
        boardW + pad * 2,
        boardH + pad * 2,
        14
      );
      this.gridGraphics.clear();
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const x = this.gridOriginX + c * this.tileSize;
          const y = this.gridOriginY + r * this.tileSize;
          const checker = (r + c) % 2 === 0;
          this.gridGraphics.fillStyle(checker ? 14281427 : 13624264, 0.52);
          this.gridGraphics.fillRoundedRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4, 6);
          this.gridGraphics.lineStyle(1, 4549469, 0.22);
          this.gridGraphics.strokeRoundedRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4, 6);
        }
      }
    }
    rebuildTileSprites() {
      if (!this.sim || !this.tileSprites.length) return;
      const targetSize = this.tileSize * 0.9;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.sim.grid[r][c];
          const existing = this.tileSprites[r][c];
          const cx = this.gridOriginX + (c + 0.5) * this.tileSize;
          const cy = this.gridOriginY + (r + 0.5) * this.tileSize;
          if (cell.kind === "empty") {
            if (existing) {
              existing.destroy();
              this.tileSprites[r][c] = null;
            }
            continue;
          }
          const texKey = SPRITE_KEYS[cell.kind];
          if (!existing) {
            const img = this.add.image(cx, cy, texKey).setDepth(6);
            img.setDisplaySize(targetSize, targetSize);
            this.tileSprites[r][c] = img;
          } else {
            if (existing.texture.key !== texKey) {
              existing.setTexture(texKey);
            }
            existing.setPosition(cx, cy);
            existing.setDisplaySize(targetSize, targetSize);
          }
        }
      }
    }
    playTileFeedback(col, row, result) {
      const cx = this.gridOriginX + (col + 0.5) * this.tileSize;
      const cy = this.gridOriginY + (row + 0.5) * this.tileSize;
      const spr = this.tileSprites[row]?.[col];
      if (spr) {
        const targetScaleX = spr.scaleX;
        const targetScaleY = spr.scaleY;
        spr.setScale(targetScaleX * 0.65, targetScaleY * 0.65);
        this.tweens.add({
          targets: spr,
          scaleX: targetScaleX,
          scaleY: targetScaleY,
          duration: 240,
          ease: "Back.Out"
        });
      }
      const burstColor = result.tile?.kind === "clean_farm" ? 2541274 : result.tile?.kind === "clinic" ? 5227511 : result.tile?.kind === "sustainable_farm" ? 16766287 : 4054148;
      for (let i = 0; i < 10; i++) {
        const angle = Math.PI * 2 * i / 10 + Math.random() * 0.2;
        const dist = this.tileSize * (0.45 + Math.random() * 0.35);
        const dot = this.add.circle(cx, cy, 4, burstColor, 0.95).setDepth(18);
        this.tweens.add({
          targets: dot,
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.2,
          duration: 420,
          ease: "Cubic.Out",
          onComplete: () => dot.destroy()
        });
      }
      const parts = [];
      if (result.riskDelta && result.riskDelta < 0) {
        parts.push(`${result.riskDelta}% Risk`);
      } else if (result.riskDelta && result.riskDelta > 0) {
        parts.push(`+${result.riskDelta}% Risk`);
      }
      if (result.wildlifeDelta && result.wildlifeDelta > 0) {
        parts.push(`+${result.wildlifeDelta}% Wild`);
      }
      if (result.foodDelta && result.foodDelta > 0) {
        parts.push(`+${result.foodDelta}% Food`);
      }
      if (result.refunded && result.refunded > 0) {
        parts.push(`+$${result.refunded}`);
      }
      if (parts.length > 0) {
        const txt = this.add.text(cx, cy - this.tileSize * 0.28, parts.join("  "), {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "16px",
          color: "#ffffff",
          stroke: "#0e241f",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(20);
        this.tweens.add({
          targets: txt,
          y: cy - this.tileSize * 0.95,
          alpha: 0,
          duration: 1050,
          ease: "Cubic.Out",
          onComplete: () => txt.destroy()
        });
      }
    }
    screenToCell(x, y) {
      const col = Math.floor((x - this.gridOriginX) / this.tileSize);
      const row = Math.floor((y - this.gridOriginY) / this.tileSize);
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      return { col, row };
    }
    update(_time, delta) {
      const dt = Math.min(0.1, delta / 1e3);
      this.animTime += dt;
      if (this.cb.isGameplayActive() && !this.cb.isModalOpen()) {
        this.cb.onTick(dt);
        this.pollGamepad(dt);
      }
      this.drawDynamicOverlays(dt);
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      const axX = pad.axes[0] || 0;
      const axY = pad.axes[1] || 0;
      const dLeft = pad.buttons[14]?.pressed || axX < -0.5;
      const dRight = pad.buttons[15]?.pressed || axX > 0.5;
      const dUp = pad.buttons[12]?.pressed || axY < -0.5;
      const dDown = pad.buttons[13]?.pressed || axY > 0.5;
      if (this.gamepadCooldown <= 0 && (dLeft || dRight || dUp || dDown)) {
        if (dLeft) this.gamepadCol = Math.max(0, this.gamepadCol - 1);
        if (dRight) this.gamepadCol = Math.min(GRID_COLS - 1, this.gamepadCol + 1);
        if (dUp) this.gamepadRow = Math.max(0, this.gamepadRow - 1);
        if (dDown) this.gamepadRow = Math.min(GRID_ROWS - 1, this.gamepadRow + 1);
        this.hoverCol = this.gamepadCol;
        this.hoverRow = this.gamepadRow;
        this.gamepadCooldown = 0.18;
      }
      if (this.gamepadCooldown <= 0 && pad.buttons[0]?.pressed) {
        this.cb.onTileTap(this.gamepadCol, this.gamepadRow);
        this.gamepadCooldown = 0.25;
      }
    }
    drawDynamicOverlays(dt) {
      this.overlayGraphics.clear();
      if (!this.sim) return;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.2);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.sim.grid[r][c];
          const x = this.gridOriginX + c * this.tileSize;
          const y = this.gridOriginY + r * this.tileSize;
          const cx = x + this.tileSize * 0.5;
          const cy = y + this.tileSize * 0.5;
          if (cell.kind === "clinic") {
            this.overlayGraphics.lineStyle(2, 2541274, 0.32 + pulse * 0.2);
            this.overlayGraphics.strokeCircle(cx, cy, this.tileSize * (1.85 + pulse * 0.12));
          }
          if (cell.kind === "factory_farm") {
            const ringColor = cell.isHotspot ? 16727357 : 16750592;
            const alpha = cell.isHotspot ? 0.5 + pulse * 0.45 : 0.32 + pulse * 0.22;
            this.overlayGraphics.lineStyle(cell.isHotspot ? 3 : 2, ringColor, alpha);
            this.overlayGraphics.strokeRoundedRect(
              x + 4,
              y + 4,
              this.tileSize - 8,
              this.tileSize - 8,
              8
            );
          }
          if (cell.inCorridor) {
            this.overlayGraphics.lineStyle(2.5, 4054148, 0.55 + pulse * 0.35);
            this.overlayGraphics.strokeRoundedRect(
              x + 3,
              y + 3,
              this.tileSize - 6,
              this.tileSize - 6,
              8
            );
          }
        }
      }
      if (this.sim.metrics.corridorConnected) {
        const corridorNodes = [];
        for (let c = 0; c < GRID_COLS; c++) {
          for (let r = 0; r < GRID_ROWS; r++) {
            if (this.sim.grid[r][c].inCorridor) {
              corridorNodes.push({
                x: this.gridOriginX + (c + 0.5) * this.tileSize,
                y: this.gridOriginY + (r + 0.5) * this.tileSize
              });
              break;
            }
          }
        }
        if (corridorNodes.length >= 2) {
          this.overlayGraphics.lineStyle(3, 7798686, 0.45);
          this.overlayGraphics.beginPath();
          this.overlayGraphics.moveTo(corridorNodes[0].x, corridorNodes[0].y);
          for (let i = 1; i < corridorNodes.length; i++) {
            this.overlayGraphics.lineTo(corridorNodes[i].x, corridorNodes[i].y);
          }
          this.overlayGraphics.strokePath();
          for (const dot of this.wildlifeDots) {
            dot.t = (dot.t + dt * dot.speed) % 1;
            const segFloat = dot.t * (corridorNodes.length - 1);
            const idx = Math.min(corridorNodes.length - 2, Math.floor(segFloat));
            const frac = segFloat - idx;
            const px = import_phaser.default.Math.Linear(corridorNodes[idx].x, corridorNodes[idx + 1].x, frac);
            const py = import_phaser.default.Math.Linear(corridorNodes[idx].y, corridorNodes[idx + 1].y, frac);
            this.overlayGraphics.fillStyle(16774557, 0.95);
            this.overlayGraphics.fillCircle(px, py, 4.5);
          }
        }
      }
      const tutStep = this.cb.getTutorialStep();
      if (this.cb.isGameplayActive() && tutStep >= 0 && tutStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[tutStep];
        if (step.targetCol !== void 0 && step.targetRow !== void 0) {
          const tx = this.gridOriginX + step.targetCol * this.tileSize;
          const ty = this.gridOriginY + step.targetRow * this.tileSize;
          this.overlayGraphics.lineStyle(4, 2541274, 0.65 + pulse * 0.35);
          this.overlayGraphics.strokeRoundedRect(
            tx + 2 - pulse * 2,
            ty + 2 - pulse * 2,
            this.tileSize - 4 + pulse * 4,
            this.tileSize - 4 + pulse * 4,
            10
          );
        }
      }
      if (this.cb.isGameplayActive() && !this.cb.isModalOpen() && this.hoverCol >= 0 && this.hoverRow >= 0) {
        const check = this.sim.canApplyTool(this.hoverCol, this.hoverRow);
        const hx = this.gridOriginX + this.hoverCol * this.tileSize;
        const hy = this.gridOriginY + this.hoverRow * this.tileSize;
        const hcx = hx + this.tileSize * 0.5;
        const hcy = hy + this.tileSize * 0.5;
        this.overlayGraphics.lineStyle(2.5, check.ok ? 6221982 : 16732754, 0.9);
        this.overlayGraphics.strokeRoundedRect(hx + 2, hy + 2, this.tileSize - 4, this.tileSize - 4, 8);
        const tool = this.sim.selectedTool;
        const previewKey = tool === "forest_buffer" ? "forest_buffer" : tool === "clean_upgrade" ? "clean_farm" : tool === "clinic" ? "clinic" : tool === "sustainable_farm" ? "sustainable_farm" : null;
        if (previewKey && check.ok) {
          this.ghostSprite.setTexture(previewKey);
          this.ghostSprite.setPosition(hcx, hcy);
          this.ghostSprite.setDisplaySize(this.tileSize * 0.88, this.tileSize * 0.88);
          this.ghostSprite.setVisible(true);
        } else {
          this.ghostSprite.setVisible(false);
        }
      } else {
        this.ghostSprite.setVisible(false);
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.topHud = document.getElementById("top-hud");
      this.bottomHud = document.getElementById("bottom-hud");
      this.toolDock = document.getElementById("tool-dock");
      this.milestoneStrip = document.getElementById("milestone-strip");
      this.tutorialBanner = document.getElementById("tutorial-banner");
      this.tutStepTag = document.getElementById("tut-step-tag");
      this.tutText = document.getElementById("tut-text");
      this.btnTutNext = document.getElementById("btn-tut-next");
      this.btnTutSkip = document.getElementById("btn-tut-skip");
      this.toastBanner = document.getElementById("toast-banner");
      this.inspectPill = document.getElementById("inspect-pill");
      this.modalBackdrop = document.getElementById("modal-backdrop");
      this.modalCard = document.getElementById("modal-card");
      this.btnMute = document.getElementById("btn-mute");
      this.valRisk = document.getElementById("val-risk");
      this.barRisk = document.getElementById("bar-risk");
      this.valFood = document.getElementById("val-food");
      this.barFood = document.getElementById("bar-food");
      this.valWildlife = document.getElementById("val-wildlife");
      this.barWildlife = document.getElementById("bar-wildlife");
      this.valBudget = document.getElementById("val-budget");
      this.valIncome = document.getElementById("val-income");
      this.setupControls();
      this.buildToolDock();
      this.updateControlHint();
    }
    callbacks;
    titleOverlay;
    topHud;
    bottomHud;
    toolDock;
    milestoneStrip;
    tutorialBanner;
    tutStepTag;
    tutText;
    btnTutNext;
    btnTutSkip;
    toastBanner;
    inspectPill;
    modalBackdrop;
    modalCard;
    btnMute;
    valRisk;
    barRisk;
    valFood;
    barFood;
    valWildlife;
    barWildlife;
    valBudget;
    valIncome;
    toolButtons = /* @__PURE__ */ new Map();
    toastTimeout = null;
    inspectTimeout = null;
    isModalOpen = false;
    setupControls() {
      const btnStart = document.getElementById("btn-start");
      btnStart.addEventListener("click", () => this.callbacks.onStart());
      document.getElementById("btn-guide").addEventListener("click", () => {
        this.openFieldGuide();
      });
      this.btnMute.addEventListener("click", () => {
        this.callbacks.onToggleMute();
      });
      document.getElementById("btn-restart").addEventListener("click", () => {
        this.callbacks.onRestart();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.callbacks.onTutorialNext();
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.callbacks.onTutorialSkip();
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop) {
          this.closeModal();
        }
      });
    }
    updateControlHint() {
      const hint = document.getElementById("title-hint");
      if (!hint) return;
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      hint.textContent = isCoarse ? "Tap a tool below, then tap any valley tile to build or upgrade" : "Click tiles to build or upgrade \u2022 Keys 1\u20136 select tools \u2022 M mutes audio";
    }
    buildToolDock() {
      this.toolDock.innerHTML = "";
      this.toolButtons.clear();
      for (const tool of TOOLS) {
        const btn = document.createElement("button");
        btn.className = "tool-btn";
        btn.dataset.tool = tool.id;
        btn.title = `${tool.name} (${tool.hotkey}): ${tool.description}`;
        const iconHtml = tool.iconPath ? `<img class="tool-icon" src="${tool.iconPath}" alt="" />` : `<div class="tool-icon-badge">${tool.badgeText ?? "\u2022"}</div>`;
        const costHtml = tool.cost > 0 ? `<span class="tool-cost">$${tool.cost}</span>` : `<span class="tool-cost free">Free</span>`;
        btn.innerHTML = `
        ${iconHtml}
        <div class="tool-meta">
          <span class="tool-name">${tool.shortName}</span>
          ${costHtml}
        </div>
      `;
        btn.addEventListener("click", () => {
          this.callbacks.onSelectTool(tool.id);
        });
        this.toolDock.appendChild(btn);
        this.toolButtons.set(tool.id, btn);
      }
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.topHud.classList.add("hidden");
      this.bottomHud.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      this.closeModal(false);
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.bottomHud.classList.remove("hidden");
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Muted" : "SFX On";
    }
    sync(sim, tutorialStep) {
      const m = sim.metrics;
      this.valRisk.textContent = `${m.spilloverRisk}%`;
      this.barRisk.style.width = `${m.spilloverRisk}%`;
      if (m.spilloverRisk <= 10) {
        this.barRisk.style.background = "#3ddc84";
        this.valRisk.style.color = "#5ef09e";
      } else if (m.spilloverRisk <= 45) {
        this.barRisk.style.background = "#ffd54f";
        this.valRisk.style.color = "#ffd54f";
      } else {
        this.barRisk.style.background = "#ff5252";
        this.valRisk.style.color = "#ff8a80";
      }
      this.valFood.textContent = `${m.foodSupply}%`;
      this.barFood.style.width = `${m.foodSupply}%`;
      this.barFood.style.background = m.foodSupply >= 75 ? "#ffd54f" : "#ff9800";
      this.valWildlife.textContent = `${m.wildlifeHealth}%`;
      this.barWildlife.style.width = `${m.wildlifeHealth}%`;
      this.barWildlife.style.background = m.wildlifeHealth >= 75 ? "#3ddc84" : "#26c6da";
      this.valBudget.textContent = `$${m.budget}`;
      this.valIncome.textContent = `+$${m.incomePerTick}`;
      for (const tool of TOOLS) {
        const btn = this.toolButtons.get(tool.id);
        if (!btn) continue;
        btn.classList.toggle("active", sim.selectedTool === tool.id);
        btn.classList.toggle("cant-afford", tool.cost > 0 && m.budget < tool.cost);
      }
      this.milestoneStrip.innerHTML = MILESTONES.map((ms) => {
        const done = sim.achievedMilestones.has(ms.id);
        return `<div class="milestone-chip ${done ? "done" : ""}">${done ? "\u2713" : "\u25CB"} ${ms.shortLabel}</div>`;
      }).join("");
      if (tutorialStep >= 0 && tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[tutorialStep];
        this.tutorialBanner.classList.remove("hidden");
        this.tutStepTag.textContent = step.tag;
        this.tutText.textContent = step.text;
        if (step.requiresClickNext) {
          this.btnTutNext.classList.remove("hidden");
          this.btnTutNext.textContent = tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Free Play" : "Next";
        } else {
          this.btnTutNext.classList.add("hidden");
        }
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
    }
    showToast(message, durationMs = 2800) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.remove("hidden");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastBanner.classList.add("hidden");
        this.toastTimeout = null;
      }, durationMs);
    }
    showInspect(title, summary) {
      this.inspectPill.innerHTML = `<strong>${title}:</strong> ${summary}`;
      this.inspectPill.classList.remove("hidden");
      if (this.inspectTimeout !== null) {
        window.clearTimeout(this.inspectTimeout);
      }
      this.inspectTimeout = window.setTimeout(() => {
        this.inspectPill.classList.add("hidden");
        this.inspectTimeout = null;
      }, 5200);
    }
    openConceptModal(conceptId) {
      const card = CONCEPTS[conceptId];
      if (!card) return;
      this.isModalOpen = true;
      this.modalCard.innerHTML = `
      <div class="modal-tag">${card.tag}</div>
      <h2 class="modal-title">${card.title}</h2>
      <p class="modal-body">${card.plainExplanation}</p>
      <div class="modal-realworld">
        <strong>Real-World Connection</strong>
        ${card.realWorldLink}
      </div>
      <div class="modal-footer">
        <button class="btn-primary" id="btn-modal-ok" style="min-width:140px; min-height:46px; font-size:16px; padding:10px 22px;">Got It!</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-modal-ok")?.addEventListener("click", () => {
        this.closeModal();
      });
    }
    openFieldGuide() {
      this.isModalOpen = true;
      const items = Object.values(CONCEPTS).map(
        (c) => `
        <div class="guide-item">
          <h4>${c.title}</h4>
          <p>${c.plainExplanation}</p>
        </div>
      `
      ).join("");
      this.modalCard.innerHTML = `
      <div class="modal-tag">K\u201312 One-Health Glossary</div>
      <h2 class="modal-title">Regional Planner Field Guide</h2>
      <div class="guide-list">${items}</div>
      <div class="modal-footer">
        <button class="btn-primary" id="btn-modal-ok" style="min-width:140px; min-height:46px; font-size:16px; padding:10px 22px;">Back to Map</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-modal-ok")?.addEventListener("click", () => {
        this.closeModal();
      });
    }
    openVictoryModal(sim) {
      const m = sim.metrics;
      this.isModalOpen = true;
      this.modalCard.innerHTML = `
      <div class="modal-tag">Regional Health Milestone Complete</div>
      <h2 class="modal-title">Spillover Shield Achieved!</h2>
      <p class="modal-body">
        Amazing One-Health planning! You cut regional Spillover Risk from 90% down to <strong>${m.spilloverRisk}%</strong> while keeping Food Supply and Wildlife Health thriving.
      </p>
      <div class="victory-stats">
        <div class="v-stat">
          <div class="v-stat-num">${m.spilloverRisk}%</div>
          <div class="v-stat-lbl">Spillover Risk</div>
        </div>
        <div class="v-stat">
          <div class="v-stat-num">${m.wildlifeHealth}%</div>
          <div class="v-stat-lbl">Wildlife Health</div>
        </div>
        <div class="v-stat">
          <div class="v-stat-num">${m.score}</div>
          <div class="v-stat-lbl">One-Health Score</div>
        </div>
      </div>
      <div class="modal-realworld">
        <strong>Real-World Impact</strong>
        Protecting wildlife corridors, retiring routine farm antibiotics in favor of sanitation and vaccines, and funding community clinics work together to prevent future pandemics!
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" id="btn-victory-sandbox">Keep Exploring</button>
        <button class="btn-primary" id="btn-victory-replay" style="min-width:160px; min-height:46px; font-size:16px; padding:10px 22px;">Play Again</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-victory-sandbox")?.addEventListener("click", () => {
        this.closeModal(false);
        this.callbacks.onContinueSandbox();
      });
      document.getElementById("btn-victory-replay")?.addEventListener("click", () => {
        this.closeModal(false);
        this.callbacks.onRestart();
      });
    }
    closeModal(notify = true) {
      this.isModalOpen = false;
      this.modalBackdrop.classList.add("hidden");
      if (notify) {
        this.callbacks.onModalClosed();
      }
    }
    notifyMilestone(id) {
      const def = MILESTONES.find((m) => m.id === id);
      if (!def) return;
      this.showToast(`\u2605 ${def.title}! (+$${def.reward} Grant)`, 3400);
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestRisk: 90,
    completedRuns: 0,
    muted: false
  };
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const savedRaw = await loadState("spillover_shield_save", DEFAULT_SAVE);
    const saveData = {
      ...DEFAULT_SAVE,
      ...savedRaw && typeof savedRaw === "object" ? savedRaw : {}
    };
    const sim = new RegionalSim();
    const sound = new SoundSystem(Boolean(saveData.muted));
    void sound.preload();
    let screen = "title";
    let tutorialStep = 0;
    let paused = false;
    const mapScene = new MapScene();
    const syncWindowState = () => {
      if (!window.game) return;
      const m = sim.metrics;
      window.game.state.screen = screen;
      window.game.state.score = m.score;
      window.game.state.lives = Math.max(1, 100 - m.spilloverRisk);
      window.game.state.spilloverRisk = m.spilloverRisk;
      window.game.state.foodSupply = m.foodSupply;
      window.game.state.wildlifeHealth = m.wildlifeHealth;
      window.game.state.budget = m.budget;
      window.game.state.corridorConnected = m.corridorConnected;
      window.game.state.selectedTool = sim.selectedTool;
      window.game.state.tutorialStep = tutorialStep;
      window.game.state.won = sim.won;
    };
    const selectTool = (tool) => {
      sim.selectedTool = tool;
      sound.playSfx("ui_click");
      hud.sync(sim, tutorialStep);
      syncWindowState();
    };
    const startNewGame = (skipTutorial = false) => {
      sound.unlockAndStartBgm();
      sound.playSfx("ui_click");
      sim.reset();
      screen = "playing";
      tutorialStep = skipTutorial ? -1 : 0;
      sim.selectedTool = "forest_buffer";
      hud.showGameplay();
      hud.sync(sim, tutorialStep);
      mapScene.rebuildTileSprites();
      syncWindowState();
    };
    const handleTileTap = (col, row) => {
      sound.unlockAndStartBgm();
      const res = sim.applyTool(col, row);
      if (!res.ok) {
        sound.playSfx("error");
        if (res.reason) hud.showToast(res.reason, 2200);
        return res;
      }
      if (sim.selectedTool === "inspect" && res.tile) {
        sound.playSfx("ui_click");
        const info = sim.describeTile(res.tile);
        hud.showInspect(info.title, info.summary);
        if (res.tile.kind === "factory_farm" && !sim.seenConcepts.has("zoonosis")) {
          sim.seenConcepts.add("zoonosis");
          sound.playSfx("popup_open");
          hud.openConceptModal("zoonosis");
        }
        return res;
      }
      if (sim.selectedTool === "forest_buffer") sound.playSfx("place_forest");
      else if (sim.selectedTool === "clean_upgrade") sound.playSfx("upgrade_clean");
      else if (sim.selectedTool === "clinic") sound.playSfx("place_clinic");
      else if (sim.selectedTool === "sustainable_farm") sound.playSfx("place_farm");
      else sound.playSfx("ui_click");
      if (navigator.vibrate) {
        try {
          navigator.vibrate(14);
        } catch {
        }
      }
      mapScene.rebuildTileSprites();
      mapScene.playTileFeedback(col, row, res);
      if (tutorialStep === 1 && res.tile?.kind === "forest_buffer") {
        tutorialStep = 2;
        sim.selectedTool = "clean_upgrade";
      } else if (tutorialStep === 2 && res.tile?.kind === "clean_farm") {
        tutorialStep = 3;
      }
      if (res.newMilestones && res.newMilestones.length > 0) {
        sound.playSfx("milestone");
        for (const ms of res.newMilestones) {
          if (ms !== "spillover_shield") {
            hud.notifyMilestone(ms);
          }
        }
      }
      if (res.wonNow) {
        screen = "gameover";
        saveData.completedRuns += 1;
        saveData.bestScore = Math.max(saveData.bestScore, sim.metrics.score);
        saveData.bestRisk = Math.min(saveData.bestRisk, sim.metrics.spilloverRisk);
        void saveState("spillover_shield_save", saveData);
        hud.openVictoryModal(sim);
      } else if (res.newConcept) {
        sound.playSfx("popup_open");
        hud.openConceptModal(res.newConcept);
      }
      hud.sync(sim, tutorialStep);
      syncWindowState();
      return res;
    };
    const hud = new HudController({
      onStart: () => startNewGame(false),
      onSelectTool: (tool) => selectTool(tool),
      onToggleMute: () => {
        const muted = sound.toggleMute();
        hud.setMutedLabel(muted);
        saveData.muted = muted;
        void saveState("spillover_shield_save", saveData);
      },
      onRestart: () => startNewGame(true),
      onTutorialNext: () => {
        sound.playSfx("ui_click");
        if (tutorialStep === 0) {
          tutorialStep = 1;
          sim.selectedTool = "forest_buffer";
          if (!sim.seenConcepts.has("zoonosis")) {
            sim.seenConcepts.add("zoonosis");
            sound.playSfx("popup_open");
            hud.openConceptModal("zoonosis");
          }
        } else if (tutorialStep >= TUTORIAL_STEPS.length - 1) {
          tutorialStep = -1;
          hud.showToast("Free Planning Active! Cut Spillover Risk to <= 10%!", 2800);
        } else {
          tutorialStep += 1;
        }
        hud.sync(sim, tutorialStep);
        syncWindowState();
      },
      onTutorialSkip: () => {
        sound.playSfx("ui_click");
        tutorialStep = -1;
        hud.sync(sim, tutorialStep);
        syncWindowState();
      },
      onModalClosed: () => {
        sound.playSfx("ui_click");
        hud.sync(sim, tutorialStep);
      },
      onContinueSandbox: () => {
        sim.sandboxContinue = true;
        screen = "playing";
        hud.sync(sim, tutorialStep);
        syncWindowState();
      }
    });
    hud.setMutedLabel(sound.isMuted());
    mapScene.configure(sim, {
      onTileTap: (col, row) => {
        handleTileTap(col, row);
      },
      onTick: (dtSeconds) => {
        if (paused) return;
        const { incomeAwarded } = sim.tick(dtSeconds);
        if (incomeAwarded > 0) {
          hud.sync(sim, tutorialStep);
          syncWindowState();
        }
      },
      getTutorialStep: () => tutorialStep,
      isGameplayActive: () => screen === "playing",
      isModalOpen: () => hud.isModalOpen
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#9fb89d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [mapScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.addEventListener("keydown", (e) => {
      if (screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        startNewGame(false);
        return;
      }
      if (hud.isModalOpen && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        hud.closeModal();
        return;
      }
      if (screen !== "playing") return;
      const toolMatch = TOOLS.find((t) => t.hotkey === e.key);
      if (toolMatch) {
        selectTool(toolMatch.id);
      } else if (e.key === "m" || e.key === "M") {
        const muted = sound.toggleMute();
        hud.setMutedLabel(muted);
        saveData.muted = muted;
        void saveState("spillover_shield_save", saveData);
      }
    });
    registerAutoSave(
      () => {
        saveData.bestScore = Math.max(saveData.bestScore, sim.metrics.score);
        saveData.bestRisk = Math.min(saveData.bestRisk, sim.metrics.spilloverRisk);
        return { spillover_shield_save: saveData };
      },
      { intervalMs: 12e3 }
    );
    window.game = {
      state: {
        screen,
        score: sim.metrics.score,
        lives: Math.max(1, 100 - sim.metrics.spilloverRisk),
        player: { x: 4, y: 3 },
        spilloverRisk: sim.metrics.spilloverRisk,
        foodSupply: sim.metrics.foodSupply,
        wildlifeHealth: sim.metrics.wildlifeHealth,
        budget: sim.metrics.budget,
        corridorConnected: sim.metrics.corridorConnected,
        selectedTool: sim.selectedTool,
        tutorialStep,
        won: sim.won
      },
      sim(seconds) {
        if (screen !== "playing" || paused) return;
        sim.tick(seconds);
        hud.sync(sim, tutorialStep);
        syncWindowState();
      },
      pause() {
        paused = true;
      },
      resume() {
        paused = false;
      },
      selectTool(tool) {
        selectTool(tool);
      },
      applyAt(col, row) {
        return handleTileTap(col, row);
      },
      startNewGame(skipTutorial) {
        startNewGame(Boolean(skipTutorial));
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU9HQ01aUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vU291bmRTeXN0ZW0udHMiLCAiLi4vc3JjL2RhdGEvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWFwU2NlbmUudHMiLCAiLi4vc3JjL3NpbS9SZWdpb25hbFNpbS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRTeXN0ZW0gfSBmcm9tICcuL2F1ZGlvL1NvdW5kU3lzdGVtJztcbmltcG9ydCB7IFRPT0xTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHsgTWFwU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NYXBTY2VuZSc7XG5pbXBvcnQgeyBSZWdpb25hbFNpbSB9IGZyb20gJy4vc2ltL1JlZ2lvbmFsU2ltJztcbmltcG9ydCB7IEdhbWVTY3JlZW4sIFNhdmVkU3RhdGUsIFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZWRTdGF0ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0UmlzazogOTAsXG4gIGNvbXBsZXRlZFJ1bnM6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IHVua25vd24gfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwgeyBfcmVuZGVyT3B0aW9uczogeyB3cmFwRnJhbWU6IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bjogKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikgPT4gdm9pZDtcbiAgICAgICAgZnJhbWU/OiB7XG4gICAgICAgICAgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTOiBudW1iZXI7IHdyYXBUOiBudW1iZXIgfSB9O1xuICAgICAgICAgIHUwOiBudW1iZXI7XG4gICAgICAgICAgdjA6IG51bWJlcjtcbiAgICAgICAgICB1MTogbnVtYmVyO1xuICAgICAgICAgIHYxOiBudW1iZXI7XG4gICAgICAgIH07XG4gICAgICAgIHV2TWF0cml4OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gICAgICB9XG4gICAgfCB1bmRlZmluZWQ7XG5cbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uIChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgY2xlYW5seSBldmVuIGlmIGZvbnRzIEFQSSByZWplY3RzXG4gIH1cblxuICBjb25zdCBzYXZlZFJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFN0YXRlPignc3BpbGxvdmVyX3NoaWVsZF9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgY29uc3Qgc2F2ZURhdGE6IFNhdmVkU3RhdGUgPSB7XG4gICAgLi4uREVGQVVMVF9TQVZFLFxuICAgIC4uLihzYXZlZFJhdyAmJiB0eXBlb2Ygc2F2ZWRSYXcgPT09ICdvYmplY3QnID8gc2F2ZWRSYXcgOiB7fSksXG4gIH07XG5cbiAgY29uc3Qgc2ltID0gbmV3IFJlZ2lvbmFsU2ltKCk7XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kU3lzdGVtKEJvb2xlYW4oc2F2ZURhdGEubXV0ZWQpKTtcbiAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgbGV0IHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIGxldCB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwLi4zIGFjdGl2ZSwgLTEgZG9uZVxuICBsZXQgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3QgbWFwU2NlbmUgPSBuZXcgTWFwU2NlbmUoKTtcblxuICBjb25zdCBzeW5jV2luZG93U3RhdGUgPSAoKSA9PiB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IG0gPSBzaW0ubWV0cmljcztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSBzY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSBtLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxpdmVzID0gTWF0aC5tYXgoMSwgMTAwIC0gbS5zcGlsbG92ZXJSaXNrKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zcGlsbG92ZXJSaXNrID0gbS5zcGlsbG92ZXJSaXNrO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmZvb2RTdXBwbHkgPSBtLmZvb2RTdXBwbHk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUud2lsZGxpZmVIZWFsdGggPSBtLndpbGRsaWZlSGVhbHRoO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmJ1ZGdldCA9IG0uYnVkZ2V0O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNvcnJpZG9yQ29ubmVjdGVkID0gbS5jb3JyaWRvckNvbm5lY3RlZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zZWxlY3RlZFRvb2wgPSBzaW0uc2VsZWN0ZWRUb29sO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnR1dG9yaWFsU3RlcCA9IHR1dG9yaWFsU3RlcDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS53b24gPSBzaW0ud29uO1xuICB9O1xuXG4gIGNvbnN0IHNlbGVjdFRvb2wgPSAodG9vbDogVG9vbElkKSA9PiB7XG4gICAgc2ltLnNlbGVjdGVkVG9vbCA9IHRvb2w7XG4gICAgc291bmQucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICBodWQuc3luYyhzaW0sIHR1dG9yaWFsU3RlcCk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH07XG5cbiAgY29uc3Qgc3RhcnROZXdHYW1lID0gKHNraXBUdXRvcmlhbCA9IGZhbHNlKSA9PiB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzb3VuZC5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHNpbS5yZXNldCgpO1xuICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0dXRvcmlhbFN0ZXAgPSBza2lwVHV0b3JpYWwgPyAtMSA6IDA7XG4gICAgc2ltLnNlbGVjdGVkVG9vbCA9ICdmb3Jlc3RfYnVmZmVyJztcbiAgICBodWQuc2hvd0dhbWVwbGF5KCk7XG4gICAgaHVkLnN5bmMoc2ltLCB0dXRvcmlhbFN0ZXApO1xuICAgIG1hcFNjZW5lLnJlYnVpbGRUaWxlU3ByaXRlcygpO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9O1xuXG4gIGNvbnN0IGhhbmRsZVRpbGVUYXAgPSAoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKSA9PiB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCByZXMgPSBzaW0uYXBwbHlUb29sKGNvbCwgcm93KTtcblxuICAgIGlmICghcmVzLm9rKSB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdlcnJvcicpO1xuICAgICAgaWYgKHJlcy5yZWFzb24pIGh1ZC5zaG93VG9hc3QocmVzLnJlYXNvbiwgMjIwMCk7XG4gICAgICByZXR1cm4gcmVzO1xuICAgIH1cblxuICAgIGlmIChzaW0uc2VsZWN0ZWRUb29sID09PSAnaW5zcGVjdCcgJiYgcmVzLnRpbGUpIHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICBjb25zdCBpbmZvID0gc2ltLmRlc2NyaWJlVGlsZShyZXMudGlsZSk7XG4gICAgICBodWQuc2hvd0luc3BlY3QoaW5mby50aXRsZSwgaW5mby5zdW1tYXJ5KTtcbiAgICAgIGlmIChyZXMudGlsZS5raW5kID09PSAnZmFjdG9yeV9mYXJtJyAmJiAhc2ltLnNlZW5Db25jZXB0cy5oYXMoJ3pvb25vc2lzJykpIHtcbiAgICAgICAgc2ltLnNlZW5Db25jZXB0cy5hZGQoJ3pvb25vc2lzJyk7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ3BvcHVwX29wZW4nKTtcbiAgICAgICAgaHVkLm9wZW5Db25jZXB0TW9kYWwoJ3pvb25vc2lzJyk7XG4gICAgICB9XG4gICAgICByZXR1cm4gcmVzO1xuICAgIH1cblxuICAgIC8vIFBsYXkgYWN0aW9uLXNwZWNpZmljIFNGWFxuICAgIGlmIChzaW0uc2VsZWN0ZWRUb29sID09PSAnZm9yZXN0X2J1ZmZlcicpIHNvdW5kLnBsYXlTZngoJ3BsYWNlX2ZvcmVzdCcpO1xuICAgIGVsc2UgaWYgKHNpbS5zZWxlY3RlZFRvb2wgPT09ICdjbGVhbl91cGdyYWRlJykgc291bmQucGxheVNmeCgndXBncmFkZV9jbGVhbicpO1xuICAgIGVsc2UgaWYgKHNpbS5zZWxlY3RlZFRvb2wgPT09ICdjbGluaWMnKSBzb3VuZC5wbGF5U2Z4KCdwbGFjZV9jbGluaWMnKTtcbiAgICBlbHNlIGlmIChzaW0uc2VsZWN0ZWRUb29sID09PSAnc3VzdGFpbmFibGVfZmFybScpIHNvdW5kLnBsYXlTZngoJ3BsYWNlX2Zhcm0nKTtcbiAgICBlbHNlIHNvdW5kLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG5cbiAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDE0KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgb24gdW5zdXBwb3J0ZWQgZGV2aWNlc1xuICAgICAgfVxuICAgIH1cblxuICAgIG1hcFNjZW5lLnJlYnVpbGRUaWxlU3ByaXRlcygpO1xuICAgIG1hcFNjZW5lLnBsYXlUaWxlRmVlZGJhY2soY29sLCByb3csIHJlcyk7XG5cbiAgICAvLyBBZHZhbmNlIGludGVyYWN0aXZlIHR1dG9yaWFsIHN0ZXBzIGF1dG9tYXRpY2FsbHkgb24gbWF0Y2hpbmcgcGxheWVyIGFjdGlvbnNcbiAgICBpZiAodHV0b3JpYWxTdGVwID09PSAxICYmIHJlcy50aWxlPy5raW5kID09PSAnZm9yZXN0X2J1ZmZlcicpIHtcbiAgICAgIHR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICBzaW0uc2VsZWN0ZWRUb29sID0gJ2NsZWFuX3VwZ3JhZGUnO1xuICAgIH0gZWxzZSBpZiAodHV0b3JpYWxTdGVwID09PSAyICYmIHJlcy50aWxlPy5raW5kID09PSAnY2xlYW5fZmFybScpIHtcbiAgICAgIHR1dG9yaWFsU3RlcCA9IDM7XG4gICAgfVxuXG4gICAgLy8gTm90aWZ5IG1pbGVzdG9uZXNcbiAgICBpZiAocmVzLm5ld01pbGVzdG9uZXMgJiYgcmVzLm5ld01pbGVzdG9uZXMubGVuZ3RoID4gMCkge1xuICAgICAgc291bmQucGxheVNmeCgnbWlsZXN0b25lJyk7XG4gICAgICBmb3IgKGNvbnN0IG1zIG9mIHJlcy5uZXdNaWxlc3RvbmVzKSB7XG4gICAgICAgIGlmIChtcyAhPT0gJ3NwaWxsb3Zlcl9zaGllbGQnKSB7XG4gICAgICAgICAgaHVkLm5vdGlmeU1pbGVzdG9uZShtcyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTaG93IFZpY3RvcnkgbW9kYWwgb3IgYXV0b21hdGljIEstMTIgY29uY2VwdCBwb3AtdXBcbiAgICBpZiAocmVzLndvbk5vdykge1xuICAgICAgc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHNhdmVEYXRhLmNvbXBsZXRlZFJ1bnMgKz0gMTtcbiAgICAgIHNhdmVEYXRhLmJlc3RTY29yZSA9IE1hdGgubWF4KHNhdmVEYXRhLmJlc3RTY29yZSwgc2ltLm1ldHJpY3Muc2NvcmUpO1xuICAgICAgc2F2ZURhdGEuYmVzdFJpc2sgPSBNYXRoLm1pbihzYXZlRGF0YS5iZXN0Umlzaywgc2ltLm1ldHJpY3Muc3BpbGxvdmVyUmlzayk7XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnc3BpbGxvdmVyX3NoaWVsZF9zYXZlJywgc2F2ZURhdGEpO1xuICAgICAgaHVkLm9wZW5WaWN0b3J5TW9kYWwoc2ltKTtcbiAgICB9IGVsc2UgaWYgKHJlcy5uZXdDb25jZXB0KSB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdwb3B1cF9vcGVuJyk7XG4gICAgICBodWQub3BlbkNvbmNlcHRNb2RhbChyZXMubmV3Q29uY2VwdCk7XG4gICAgfVxuXG4gICAgaHVkLnN5bmMoc2ltLCB0dXRvcmlhbFN0ZXApO1xuICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIHJldHVybiByZXM7XG4gIH07XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgIG9uU3RhcnQ6ICgpID0+IHN0YXJ0TmV3R2FtZShmYWxzZSksXG4gICAgb25TZWxlY3RUb29sOiAodG9vbCkgPT4gc2VsZWN0VG9vbCh0b29sKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgaHVkLnNldE11dGVkTGFiZWwobXV0ZWQpO1xuICAgICAgc2F2ZURhdGEubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdzcGlsbG92ZXJfc2hpZWxkX3NhdmUnLCBzYXZlRGF0YSk7XG4gICAgfSxcbiAgICBvblJlc3RhcnQ6ICgpID0+IHN0YXJ0TmV3R2FtZSh0cnVlKSxcbiAgICBvblR1dG9yaWFsTmV4dDogKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIGlmICh0dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgICAgdHV0b3JpYWxTdGVwID0gMTtcbiAgICAgICAgc2ltLnNlbGVjdGVkVG9vbCA9ICdmb3Jlc3RfYnVmZmVyJztcbiAgICAgICAgaWYgKCFzaW0uc2VlbkNvbmNlcHRzLmhhcygnem9vbm9zaXMnKSkge1xuICAgICAgICAgIHNpbS5zZWVuQ29uY2VwdHMuYWRkKCd6b29ub3NpcycpO1xuICAgICAgICAgIHNvdW5kLnBsYXlTZngoJ3BvcHVwX29wZW4nKTtcbiAgICAgICAgICBodWQub3BlbkNvbmNlcHRNb2RhbCgnem9vbm9zaXMnKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0dXRvcmlhbFN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgICAgaHVkLnNob3dUb2FzdCgnRnJlZSBQbGFubmluZyBBY3RpdmUhIEN1dCBTcGlsbG92ZXIgUmlzayB0byA8PSAxMCUhJywgMjgwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgIH1cbiAgICAgIGh1ZC5zeW5jKHNpbSwgdHV0b3JpYWxTdGVwKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25UdXRvcmlhbFNraXA6ICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgIGh1ZC5zeW5jKHNpbSwgdHV0b3JpYWxTdGVwKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25Nb2RhbENsb3NlZDogKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIGh1ZC5zeW5jKHNpbSwgdHV0b3JpYWxTdGVwKTtcbiAgICB9LFxuICAgIG9uQ29udGludWVTYW5kYm94OiAoKSA9PiB7XG4gICAgICBzaW0uc2FuZGJveENvbnRpbnVlID0gdHJ1ZTtcbiAgICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIGh1ZC5zeW5jKHNpbSwgdHV0b3JpYWxTdGVwKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGh1ZC5zZXRNdXRlZExhYmVsKHNvdW5kLmlzTXV0ZWQoKSk7XG5cbiAgbWFwU2NlbmUuY29uZmlndXJlKHNpbSwge1xuICAgIG9uVGlsZVRhcDogKGNvbCwgcm93KSA9PiB7XG4gICAgICBoYW5kbGVUaWxlVGFwKGNvbCwgcm93KTtcbiAgICB9LFxuICAgIG9uVGljazogKGR0U2Vjb25kcykgPT4ge1xuICAgICAgaWYgKHBhdXNlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgeyBpbmNvbWVBd2FyZGVkIH0gPSBzaW0udGljayhkdFNlY29uZHMpO1xuICAgICAgaWYgKGluY29tZUF3YXJkZWQgPiAwKSB7XG4gICAgICAgIGh1ZC5zeW5jKHNpbSwgdHV0b3JpYWxTdGVwKTtcbiAgICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBnZXRUdXRvcmlhbFN0ZXA6ICgpID0+IHR1dG9yaWFsU3RlcCxcbiAgICBpc0dhbWVwbGF5QWN0aXZlOiAoKSA9PiBzY3JlZW4gPT09ICdwbGF5aW5nJyxcbiAgICBpc01vZGFsT3BlbjogKCkgPT4gaHVkLmlzTW9kYWxPcGVuLFxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjOWZiODlkJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbbWFwU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRGVza3RvcCBrZXlib2FyZCBzaG9ydGN1dHMgKDEtNiB0b29scywgTSBtdXRlLCBFc2NhcGUvRW50ZXIgY2xvc2UgbW9kYWwpXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3RhcnROZXdHYW1lKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGh1ZC5pc01vZGFsT3BlbiAmJiAoZS5rZXkgPT09ICdFc2NhcGUnIHx8IGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBodWQuY2xvc2VNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IHRvb2xNYXRjaCA9IFRPT0xTLmZpbmQoKHQpID0+IHQuaG90a2V5ID09PSBlLmtleSk7XG4gICAgaWYgKHRvb2xNYXRjaCkge1xuICAgICAgc2VsZWN0VG9vbCh0b29sTWF0Y2guaWQpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICBjb25zdCBtdXRlZCA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIGh1ZC5zZXRNdXRlZExhYmVsKG11dGVkKTtcbiAgICAgIHNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnc3BpbGxvdmVyX3NoaWVsZF9zYXZlJywgc2F2ZURhdGEpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gUmVnaXN0ZXIgcGVyaW9kaWMgLyB0YWItY2xvc2UgYXV0by1zYXZlXG4gIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgc2F2ZURhdGEuYmVzdFNjb3JlID0gTWF0aC5tYXgoc2F2ZURhdGEuYmVzdFNjb3JlLCBzaW0ubWV0cmljcy5zY29yZSk7XG4gICAgICBzYXZlRGF0YS5iZXN0UmlzayA9IE1hdGgubWluKHNhdmVEYXRhLmJlc3RSaXNrLCBzaW0ubWV0cmljcy5zcGlsbG92ZXJSaXNrKTtcbiAgICAgIHJldHVybiB7IHNwaWxsb3Zlcl9zaGllbGRfc2F2ZTogc2F2ZURhdGEgfTtcbiAgICB9LFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICApO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgcGxheXRlc3RpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHNjb3JlOiBzaW0ubWV0cmljcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgxLCAxMDAgLSBzaW0ubWV0cmljcy5zcGlsbG92ZXJSaXNrKSxcbiAgICAgIHBsYXllcjogeyB4OiA0LCB5OiAzIH0sXG4gICAgICBzcGlsbG92ZXJSaXNrOiBzaW0ubWV0cmljcy5zcGlsbG92ZXJSaXNrLFxuICAgICAgZm9vZFN1cHBseTogc2ltLm1ldHJpY3MuZm9vZFN1cHBseSxcbiAgICAgIHdpbGRsaWZlSGVhbHRoOiBzaW0ubWV0cmljcy53aWxkbGlmZUhlYWx0aCxcbiAgICAgIGJ1ZGdldDogc2ltLm1ldHJpY3MuYnVkZ2V0LFxuICAgICAgY29ycmlkb3JDb25uZWN0ZWQ6IHNpbS5tZXRyaWNzLmNvcnJpZG9yQ29ubmVjdGVkLFxuICAgICAgc2VsZWN0ZWRUb29sOiBzaW0uc2VsZWN0ZWRUb29sLFxuICAgICAgdHV0b3JpYWxTdGVwLFxuICAgICAgd29uOiBzaW0ud29uLFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHBhdXNlZCkgcmV0dXJuO1xuICAgICAgc2ltLnRpY2soc2Vjb25kcyk7XG4gICAgICBodWQuc3luYyhzaW0sIHR1dG9yaWFsU3RlcCk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgcGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc2VsZWN0VG9vbCh0b29sOiBUb29sSWQpIHtcbiAgICAgIHNlbGVjdFRvb2wodG9vbCk7XG4gICAgfSxcbiAgICBhcHBseUF0KGNvbDogbnVtYmVyLCByb3c6IG51bWJlcikge1xuICAgICAgcmV0dXJuIGhhbmRsZVRpbGVUYXAoY29sLCByb3cpO1xuICAgIH0sXG4gICAgc3RhcnROZXdHYW1lKHNraXBUdXRvcmlhbD86IGJvb2xlYW4pIHtcbiAgICAgIHN0YXJ0TmV3R2FtZShCb29sZWFuKHNraXBUdXRvcmlhbCkpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRTeXN0ZW0ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVkOiBpbml0aWFsTXV0ZWQsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NwaWxsb3Zlcl9zaGllbGRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9tZWFkb3cubXAzJyxcbiAgICAgIHBsYWNlX2ZvcmVzdDogJ2Fzc2V0cy9hdWRpby9wbGFjZV9mb3Jlc3Qud2F2JyxcbiAgICAgIHVwZ3JhZGVfY2xlYW46ICdhc3NldHMvYXVkaW8vdXBncmFkZV9jbGVhbi53YXYnLFxuICAgICAgcGxhY2VfY2xpbmljOiAnYXNzZXRzL2F1ZGlvL3BsYWNlX2NsaW5pYy53YXYnLFxuICAgICAgcGxhY2VfZmFybTogJ2Fzc2V0cy9hdWRpby9wbGFjZV9mYXJtLndhdicsXG4gICAgICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vbWlsZXN0b25lLndhdicsXG4gICAgICBwb3B1cF9vcGVuOiAnYXNzZXRzL2F1ZGlvL3BvcHVwX29wZW4ud2F2JyxcbiAgICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9lcnJvci53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMwLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChcbiAgICBrZXk6XG4gICAgICB8ICdwbGFjZV9mb3Jlc3QnXG4gICAgICB8ICd1cGdyYWRlX2NsZWFuJ1xuICAgICAgfCAncGxhY2VfY2xpbmljJ1xuICAgICAgfCAncGxhY2VfZmFybSdcbiAgICAgIHwgJ21pbGVzdG9uZSdcbiAgICAgIHwgJ3BvcHVwX29wZW4nXG4gICAgICB8ICd1aV9jbGljaydcbiAgICAgIHwgJ2Vycm9yJ1xuICApOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5vd011dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG5vd011dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChtdXRlZCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0Q2FyZCwgQ29uY2VwdElkLCBNaWxlc3RvbmVEZWYsIFRvb2xEZWYsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRPT0xTOiBUb29sRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2ZvcmVzdF9idWZmZXInLFxuICAgIG5hbWU6ICdGb3Jlc3QgQnVmZmVyJyxcbiAgICBzaG9ydE5hbWU6ICdGb3Jlc3QgQnVmZmVyJyxcbiAgICBjb3N0OiAyNSxcbiAgICBob3RrZXk6ICcxJyxcbiAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2ZvcmVzdF9idWZmZXIucG5nJyxcbiAgICBkZXNjcmlwdGlvbjogJ1NlcGFyYXRlcyB3aWxkbGlmZSBmcm9tIGZhcm1zICYgcmVjb25uZWN0cyBtaWdyYXRpb24gY29ycmlkb3JzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NsZWFuX3VwZ3JhZGUnLFxuICAgIG5hbWU6ICdDbGVhbiBGYXJtJyxcbiAgICBzaG9ydE5hbWU6ICdDbGVhbiBGYXJtJyxcbiAgICBjb3N0OiA0NSxcbiAgICBob3RrZXk6ICcyJyxcbiAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2NsZWFuX2Zhcm0ucG5nJyxcbiAgICBkZXNjcmlwdGlvbjogJ1VwZ3JhZGVzIGEgY3Jvd2RlZCBmYXJtIHdpdGggc2FuaXRhdGlvbiAmIHZhY2NpbmVzIFx1MjAxNCBubyByb3V0aW5lIGFudGliaW90aWNzIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NsaW5pYycsXG4gICAgbmFtZTogJ0hlYWx0aCBDbGluaWMnLFxuICAgIHNob3J0TmFtZTogJ0NsaW5pYycsXG4gICAgY29zdDogNjAsXG4gICAgaG90a2V5OiAnMycsXG4gICAgaWNvblBhdGg6ICdhc3NldHMvc3ByaXRlcy9jbGluaWMucG5nJyxcbiAgICBkZXNjcmlwdGlvbjogJ01vbml0b3JzIG5lYXJieSBmYXJtcyAmIHRvd24sIGN1dHRpbmcgb3V0YnJlYWsgc3BpbGxvdmVyIHJpc2suJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3VzdGFpbmFibGVfZmFybScsXG4gICAgbmFtZTogJ0Nyb3AgRmFybScsXG4gICAgc2hvcnROYW1lOiAnQ3JvcCBGYXJtJyxcbiAgICBjb3N0OiAzMCxcbiAgICBob3RrZXk6ICc0JyxcbiAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3N1c3RhaW5hYmxlX2Zhcm0ucG5nJyxcbiAgICBkZXNjcmlwdGlvbjogJ0dlbnRsZSBzdXN0YWluYWJsZSBjcm9wcyB0aGF0IGJvb3N0IEZvb2QgU3VwcGx5ICYgcmVnaW9uYWwgaW5jb21lLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luc3BlY3QnLFxuICAgIG5hbWU6ICdJbnNwZWN0JyxcbiAgICBzaG9ydE5hbWU6ICdJbnNwZWN0JyxcbiAgICBjb3N0OiAwLFxuICAgIGhvdGtleTogJzUnLFxuICAgIGJhZGdlVGV4dDogJz8nLFxuICAgIGRlc2NyaXB0aW9uOiAnVGFwIGFueSB0aWxlIHRvIHNlZSBpdHMgT25lLUhlYWx0aCBpbXBhY3QgYW5kIHJpc2sgZGV0YWlscy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbGVhcicsXG4gICAgbmFtZTogJ1JlY2xhaW0nLFxuICAgIHNob3J0TmFtZTogJ1JlY2xhaW0nLFxuICAgIGNvc3Q6IDAsXG4gICAgaG90a2V5OiAnNicsXG4gICAgYmFkZ2VUZXh0OiAnXHUyMUJBJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NsZWFycyBhIHRpbGUgeW91IGJ1aWx0IGFuZCByZWZ1bmRzIDUwJSBvZiBpdHMgZ3JhbnQgY29zdC4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8Q29uY2VwdElkLCBDb25jZXB0Q2FyZD4gPSB7XG4gIHpvb25vc2lzOiB7XG4gICAgaWQ6ICd6b29ub3NpcycsXG4gICAgdGFnOiAnT25lLUhlYWx0aCBDb25jZXB0JyxcbiAgICB0aXRsZTogJ1doYXQgaXMgWm9vbm9zaXMgKFNwaWxsb3Zlcik/JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0Egem9vbm9zaXMgaXMgYW4gaW5mZWN0aW91cyBkaXNlYXNlIHRoYXQganVtcHMgZnJvbSBhbmltYWxzIHRvIGh1bWFucy4gT3ZlciA2MCUgb2YgZW1lcmdpbmcgaHVtYW4gZGlzZWFzZXMgc3RhcnQgdGhpcyB3YXlcdTIwMTRlc3BlY2lhbGx5IHdoZW4gZm9yZXN0cyBzaHJpbmsgYW5kIHdpbGQgYW5pbWFscyBhcmUgcHVzaGVkIHJpZ2h0IG5leHQgdG8gY3Jvd2RlZCBsaXZlc3RvY2sgcGVucy4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbC1Xb3JsZCBQcmFjdGljZTogUmVnaW9uYWwgbGFuZCBwbGFubmVycyBtYXAgd2lsZGxpZmUtZmFybSBib3JkZXJzIHRvIGtlZXAgbmF0dXJhbCBoYWJpdGF0cyBpbnRhY3QgYW5kIHByZXZlbnQgdmlydXNlcyBmcm9tIGp1bXBpbmcgc3BlY2llcy4nLFxuICB9LFxuICBjb3JyaWRvcjoge1xuICAgIGlkOiAnY29ycmlkb3InLFxuICAgIHRhZzogJ0Vjb2xvZ3kgJiBMYW5kIEJ1ZmZlcnMnLFxuICAgIHRpdGxlOiAnV2lsZGxpZmUgQ29ycmlkb3JzICYgRm9yZXN0IEJ1ZmZlcnMnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnQSB3aWxkbGlmZSBjb3JyaWRvciBpcyBhIHNhZmUgZ3JlZW4gYnJpZGdlIG9mIHRyZWVzIGNvbm5lY3Rpbmcgc2VwYXJhdGVkIGhhYml0YXRzLiBXaGVuIHdpbGQgYW5pbWFscyBoYXZlIHJvb20gdG8gbWlncmF0ZSBhbmQgZmluZCBmb29kIG5hdHVyYWxseSwgdGhleSBzdGF5IGF3YXkgZnJvbSBmYXJtIHBlbnNcdTIwMTRkcmFtYXRpY2FsbHkgbG93ZXJpbmcgc3BpbGxvdmVyIGNvbnRhY3QuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwtV29ybGQgUHJhY3RpY2U6IENvbnNlcnZhdGlvbiB0ZWFtcyBwbGFudCBuYXRpdmUgdHJlZSBiZWx0cyAoXCJidWZmZXIgem9uZXNcIikgYmV0d2VlbiBmYXJtcyBhbmQgZm9yZXN0cyBhY3Jvc3MgdGhlIGdsb2JlIHRvIHByb3RlY3QgYm90aCBiaW9kaXZlcnNpdHkgYW5kIHJ1cmFsIGNvbW11bml0aWVzLicsXG4gIH0sXG4gIGFudGliaW90aWNzOiB7XG4gICAgaWQ6ICdhbnRpYmlvdGljcycsXG4gICAgdGFnOiAnTWljcm9iaW9sb2d5ICYgRmFybWluZycsXG4gICAgdGl0bGU6ICdTdG9wcGluZyBBbnRpYmlvdGljIFJlc2lzdGFuY2UnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnQ3Jvd2RlZCBmYWN0b3J5IGZhcm1zIG9mdGVuIG1peCBsb3ctZG9zZSBhbnRpYmlvdGljcyBpbnRvIGRhaWx5IGFuaW1hbCBmZWVkIHRvIHNwZWVkIHVwIGdyb3d0aC4gVGhhdCBsZXRzIHRvdWdoIGJhY3RlcmlhIHN1cnZpdmUgYW5kIGV2b2x2ZSBpbnRvIFwic3VwZXJidWdzXCIgdGhhdCBtZWRpY2luZXMgc3RydWdnbGUgdG8gdHJlYXQuIENsZWFuIGJhcm5zLCBvcGVuIHBhc3R1cmVzLCBhbmQgdmFjY2luZXMga2VlcCBhbmltYWxzIGhlYWx0aHkgd2l0aG91dCByb3V0aW5lIGFudGliaW90aWNzIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdSZWFsLVdvcmxkIFByYWN0aWNlOiBWZXRlcmluYXJ5IHB1YmxpYyBoZWFsdGggcHJvZ3JhbXMgcmVwbGFjZSByb3V0aW5lIGdyb3d0aC1hbnRpYmlvdGljcyB3aXRoIGJpb3NlY3VyaXR5LCBjbGVhbiB3YXRlciBzeXN0ZW1zLCBhbmQgcHJldmVudGl2ZSBhbmltYWwgdmFjY2luZXMuJyxcbiAgfSxcbiAgb25lX2hlYWx0aDoge1xuICAgIGlkOiAnb25lX2hlYWx0aCcsXG4gICAgdGFnOiAnUHVibGljIEhlYWx0aCBOZXR3b3JrJyxcbiAgICB0aXRsZTogJ1doYXQgaXMgXCJPbmUgSGVhbHRoXCI/JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ09uZSBIZWFsdGggbWVhbnMgaHVtYW4gaGVhbHRoLCBhbmltYWwgaGVhbHRoLCBhbmQgZW52aXJvbm1lbnRhbCBoZWFsdGggYXJlIGFsbCBsaW5rZWQgdG9nZXRoZXIuIENvbW11bml0eSBjbGluaWNzIHNoYXJlIGRhdGEgd2l0aCBsb2NhbCBmYXJtZXJzIGFuZCB3aWxkbGlmZSByYW5nZXJzIHNvIGFueSB1bnVzdWFsIGlsbG5lc3MgaXMgc3BvdHRlZCBlYXJseSBiZWZvcmUgYW4gb3V0YnJlYWsgY2FuIHNwcmVhZC4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbC1Xb3JsZCBQcmFjdGljZTogT3JnYW5pemF0aW9ucyBsaWtlIHRoZSBXSE8sIEZBTywgYW5kIGxvY2FsIGhlYWx0aCBkZXBhcnRtZW50cyBydW4gam9pbnQgT25lLUhlYWx0aCBzdXJ2ZWlsbGFuY2UgY2xpbmljcyB0aGF0IHByb3RlY3QgdG93bnMgYW5kIGZhcm1zIHRvZ2V0aGVyLicsXG4gIH0sXG4gIHN1c3RhaW5hYmxlX2Zhcm06IHtcbiAgICBpZDogJ3N1c3RhaW5hYmxlX2Zhcm0nLFxuICAgIHRhZzogJ0Zvb2QgU2VjdXJpdHknLFxuICAgIHRpdGxlOiAnR2VudGxlIFN1c3RhaW5hYmxlIEZhcm1sYW5kJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0NvbW11bml0aWVzIHN0aWxsIG5lZWQgcGxlbnR5IG9mIG51dHJpdGlvdXMgZm9vZCEgU3VzdGFpbmFibGUgY3JvcCBmYXJtcyB1c2Ugc21hcnQgaXJyaWdhdGlvbiBhbmQgdGVycmFjZWQgcm93cyB0byBncm93IGhpZ2ggeWllbGRzIG9uIHNtYWxsZXIgcGxvdHNcdTIwMTRmZWVkaW5nIHRoZSB0b3duIHdpdGhvdXQgY3V0dGluZyBpbnRvIHdpbGRsaWZlIG1pZ3JhdGlvbiBwYXRocy4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbC1Xb3JsZCBQcmFjdGljZTogQWdyb2Vjb2xvZ3kgY29tYmluZXMgY2xlYW4gd2F0ZXIgbWFuYWdlbWVudCwgY3JvcCByb3RhdGlvbiwgYW5kIGhhYml0YXQgYnVmZmVycyBzbyBmYXJtcyB0aHJpdmUgYWxvbmdzaWRlIGhlYWx0aHkgZWNvc3lzdGVtcy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE1JTEVTVE9ORVM6IE1pbGVzdG9uZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdmaXJzdF9zaGllbGQnLFxuICAgIHRpdGxlOiAnQnVmZmVyIFpvbmUgRXN0YWJsaXNoZWQnLFxuICAgIHNob3J0TGFiZWw6ICdSaXNrIDw9IDc1JScsXG4gICAgcmV3YXJkOiA2MCxcbiAgICBkZXNjcmlwdGlvbjogJ0xvd2VyZWQgU3BpbGxvdmVyIFJpc2sgdG8gNzUlIG9yIGJlbG93IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0ZXdhcmRzaGlwJyxcbiAgICB0aXRsZTogJ0FudGliaW90aWMgU3Rld2FyZHNoaXAnLFxuICAgIHNob3J0TGFiZWw6ICcyKyBDbGVhbiBGYXJtcycsXG4gICAgcmV3YXJkOiA3NSxcbiAgICBkZXNjcmlwdGlvbjogJ1VwZ3JhZGVkIGF0IGxlYXN0IDIgY3Jvd2RlZCBmYXJtcyB3aXRoIHNhbml0YXRpb24gJiB2YWNjaW5lcyEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsaXZpbmdfY29ycmlkb3InLFxuICAgIHRpdGxlOiAnTWlncmF0aW9uIFBhdGggUmVzdG9yZWQnLFxuICAgIHNob3J0TGFiZWw6ICdMaW5rIEZvcmVzdHMnLFxuICAgIHJld2FyZDogODAsXG4gICAgZGVzY3JpcHRpb246ICdSZWNvbm5lY3RlZCB0aGUgTm9ydGh3ZXN0IGFuZCBOb3J0aGVhc3Qgd2lsZGxpZmUgaGFiaXRhdHMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3BpbGxvdmVyX3NoaWVsZCcsXG4gICAgdGl0bGU6ICdTcGlsbG92ZXIgU2hpZWxkIENoYW1waW9uJyxcbiAgICBzaG9ydExhYmVsOiAnUmlzayA8PSAxMCUnLFxuICAgIHJld2FyZDogMTAwLFxuICAgIGRlc2NyaXB0aW9uOiAnQ3V0IFNwaWxsb3ZlciBSaXNrIGJ5IDkwJSB3aGlsZSBrZWVwaW5nIEZvb2QgJiBXaWxkbGlmZSBzdHJvbmchJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICB0YWc6ICdTdGVwIDEgb2YgNCBcdTIwMjIgU3BpbGxvdmVyIFJpc2snLFxuICAgIHRleHQ6ICdMb29rIGF0IHRoZSB0b3AgYmFyOiBTcGlsbG92ZXIgUmlzayBpcyBhdCA5MCUhIEZyYWdtZW50ZWQgZm9yZXN0cyBhbmQgY3Jvd2RlZCBhbnRpYmlvdGljIGZhcm1zIGNyZWF0ZSBkYW5nZXJvdXMgaG90c3BvdHMuIFlvdXIgZ29hbDogY3V0IFJpc2sgdG8gMTAlIG9yIGxlc3MuJyxcbiAgICByZXF1aXJlc0NsaWNrTmV4dDogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIHRhZzogJ1N0ZXAgMiBvZiA0IFx1MjAyMiBQbGFudCBhIEZvcmVzdCBCdWZmZXInLFxuICAgIHRleHQ6ICdGb3Jlc3QgQnVmZmVyIGlzIHNlbGVjdGVkLiBUYXAgdGhlIGdsb3dpbmcgbWVhZG93IHRpbGUgbmV4dCB0byB0aGUgbm9ydGh3ZXN0IGZvcmVzdCB0byBzdGFydCBidWlsZGluZyBhIHNhZmUgd2lsZGxpZmUgYnVmZmVyIScsXG4gICAgcmVxdWlyZXNDbGlja05leHQ6IGZhbHNlLFxuICAgIHRhcmdldENvbDogMixcbiAgICB0YXJnZXRSb3c6IDEsXG4gICAgcmVjb21tZW5kZWRUb29sOiAnZm9yZXN0X2J1ZmZlcicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICB0YWc6ICdTdGVwIDMgb2YgNCBcdTIwMjIgVXBncmFkZSBDcm93ZGVkIEZhcm0nLFxuICAgIHRleHQ6ICdOb3cgc2VsZWN0IENsZWFuIEZhcm0gYW5kIHRhcCB0aGUgZ2xvd2luZyByZWQgRmFjdG9yeSBCYXJuIHRvIHJlcGxhY2Ugcm91dGluZSBhbnRpYmlvdGljcyB3aXRoIGNsZWFuIHNhbml0YXRpb24gJiB2YWNjaW5lcyEnLFxuICAgIHJlcXVpcmVzQ2xpY2tOZXh0OiBmYWxzZSxcbiAgICB0YXJnZXRDb2w6IDIsXG4gICAgdGFyZ2V0Um93OiAyLFxuICAgIHJlY29tbWVuZGVkVG9vbDogJ2NsZWFuX3VwZ3JhZGUnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDMsXG4gICAgdGFnOiAnU3RlcCA0IG9mIDQgXHUyMDIyIFdhdGNoIFJpc2sgRHJvcCEnLFxuICAgIHRleHQ6ICdBd2Vzb21lISBTcGlsbG92ZXIgUmlzayBkcm9wcGVkIGltbWVkaWF0ZWx5LiBLZWVwIGNvbm5lY3RpbmcgdGhlIHR3byBmb3Jlc3RzLCB1cGdyYWRpbmcgdGhlIHJlbWFpbmluZyByZWQgZmFybXMsIGFuZCBhZGRpbmcgYSBDbGluaWMgdG8gcmVhY2ggPD0gMTAlIFJpc2shJyxcbiAgICByZXF1aXJlc0NsaWNrTmV4dDogdHJ1ZSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBHUklEX0NPTFMsIEdSSURfUk9XUywgUmVnaW9uYWxTaW0gfSBmcm9tICcuLi9zaW0vUmVnaW9uYWxTaW0nO1xuaW1wb3J0IHsgQWN0aW9uUmVzdWx0LCBUaWxlS2luZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBNYXBTY2VuZUNhbGxiYWNrcyB7XG4gIG9uVGlsZVRhcDogKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcikgPT4gdm9pZDtcbiAgb25UaWNrOiAoZHRTZWNvbmRzOiBudW1iZXIpID0+IHZvaWQ7XG4gIGdldFR1dG9yaWFsU3RlcDogKCkgPT4gbnVtYmVyO1xuICBpc0dhbWVwbGF5QWN0aXZlOiAoKSA9PiBib29sZWFuO1xuICBpc01vZGFsT3BlbjogKCkgPT4gYm9vbGVhbjtcbn1cblxuY29uc3QgU1BSSVRFX0tFWVM6IFJlY29yZDxFeGNsdWRlPFRpbGVLaW5kLCAnZW1wdHknPiwgc3RyaW5nPiA9IHtcbiAgd2lsZGxpZmVfaGFiaXRhdDogJ3dpbGRsaWZlX2hhYml0YXQnLFxuICBmb3Jlc3RfYnVmZmVyOiAnZm9yZXN0X2J1ZmZlcicsXG4gIGZhY3RvcnlfZmFybTogJ2ZhY3RvcnlfZmFybScsXG4gIGNsZWFuX2Zhcm06ICdjbGVhbl9mYXJtJyxcbiAgY2xpbmljOiAnY2xpbmljJyxcbiAgc3VzdGFpbmFibGVfZmFybTogJ3N1c3RhaW5hYmxlX2Zhcm0nLFxuICB0b3duOiAndG93bicsXG59O1xuXG5pbnRlcmZhY2UgV2lsZGxpZmVEb3Qge1xuICB0OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHBhdGhJbmRleDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTWFwU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IFJlZ2lvbmFsU2ltO1xuICBwcml2YXRlIGNiITogTWFwU2NlbmVDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBib2FyZFNoYWRvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBncmlkR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3ZlcmxheUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpbGVTcHJpdGVzOiAoUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbClbXVtdID0gW107XG4gIHByaXZhdGUgZ2hvc3RTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSB0aWxlU2l6ZSA9IDY4O1xuICBwcml2YXRlIGdyaWRPcmlnaW5YID0gMDtcbiAgcHJpdmF0ZSBncmlkT3JpZ2luWSA9IDA7XG5cbiAgcHJpdmF0ZSBob3ZlckNvbCA9IC0xO1xuICBwcml2YXRlIGhvdmVyUm93ID0gLTE7XG4gIHByaXZhdGUgZ2FtZXBhZENvbCA9IDQ7XG4gIHByaXZhdGUgZ2FtZXBhZFJvdyA9IDM7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgd2lsZGxpZmVEb3RzOiBXaWxkbGlmZURvdFtdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ01hcFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKHNpbTogUmVnaW9uYWxTaW0sIGNiOiBNYXBTY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmFsbGV5X2dyb3VuZCcsICdhc3NldHMvYmFja2dyb3VuZHMvdmFsbGV5X2dyb3VuZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dpbGRsaWZlX2hhYml0YXQnLCAnYXNzZXRzL3Nwcml0ZXMvd2lsZGxpZmVfaGFiaXRhdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZvcmVzdF9idWZmZXInLCAnYXNzZXRzL3Nwcml0ZXMvZm9yZXN0X2J1ZmZlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZhY3RvcnlfZmFybScsICdhc3NldHMvc3ByaXRlcy9mYWN0b3J5X2Zhcm0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjbGVhbl9mYXJtJywgJ2Fzc2V0cy9zcHJpdGVzL2NsZWFuX2Zhcm0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjbGluaWMnLCAnYXNzZXRzL3Nwcml0ZXMvY2xpbmljLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VzdGFpbmFibGVfZmFybScsICdhc3NldHMvc3ByaXRlcy9zdXN0YWluYWJsZV9mYXJtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndG93bicsICdhc3NldHMvc3ByaXRlcy90b3duLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmhvdmVyQ29sID0gLTE7XG4gICAgdGhpcy5ob3ZlclJvdyA9IC0xO1xuICAgIHRoaXMuZ2FtZXBhZENvbCA9IDQ7XG4gICAgdGhpcy5nYW1lcGFkUm93ID0gMztcbiAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdywgaCwgJ3ZhbGxleV9ncm91bmQnKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5ib2FyZFNoYWRvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgdGhpcy50aWxlU3ByaXRlcyA9IFtdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGNvbnN0IHJvd0FycjogKFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwpW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgcm93QXJyLnB1c2gobnVsbCk7XG4gICAgICB9XG4gICAgICB0aGlzLnRpbGVTcHJpdGVzLnB1c2gocm93QXJyKTtcbiAgICB9XG5cbiAgICB0aGlzLm92ZXJsYXlHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5naG9zdFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2ZvcmVzdF9idWZmZXInKVxuICAgICAgLnNldEFscGhhKDAuNTUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyBTdWJ0bGUgYW5pbWF0ZWQgd2lsZGxpZmUgbWFya2VycyBhbG9uZyBjb25uZWN0ZWQgY29ycmlkb3JzXG4gICAgdGhpcy53aWxkbGlmZURvdHMgPSBbXG4gICAgICB7IHQ6IDAuMCwgc3BlZWQ6IDAuMjIsIHBhdGhJbmRleDogMCB9LFxuICAgICAgeyB0OiAwLjM1LCBzcGVlZDogMC4yMiwgcGF0aEluZGV4OiAwIH0sXG4gICAgICB7IHQ6IDAuNywgc3BlZWQ6IDAuMjIsIHBhdGhJbmRleDogMCB9LFxuICAgIF07XG5cbiAgICB0aGlzLmxheW91dEJvYXJkKHcsIGgpO1xuICAgIHRoaXMucmVidWlsZFRpbGVTcHJpdGVzKCk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2NyZWVuVG9DZWxsKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuaG92ZXJDb2wgPSBjZWxsID8gY2VsbC5jb2wgOiAtMTtcbiAgICAgIHRoaXMuaG92ZXJSb3cgPSBjZWxsID8gY2VsbC5yb3cgOiAtMTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuY2IuaXNHYW1lcGxheUFjdGl2ZSgpIHx8IHRoaXMuY2IuaXNNb2RhbE9wZW4oKSkgcmV0dXJuO1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2NyZWVuVG9DZWxsKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmIChjZWxsKSB7XG4gICAgICAgIHRoaXMuaG92ZXJDb2wgPSBjZWxsLmNvbDtcbiAgICAgICAgdGhpcy5ob3ZlclJvdyA9IGNlbGwucm93O1xuICAgICAgICB0aGlzLmNiLm9uVGlsZVRhcChjZWxsLmNvbCwgY2VsbC5yb3cpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZSB8fCAhdGhpcy5iZ1RpbGUpIHJldHVybjtcbiAgICAgIHRoaXMubGF5b3V0Qm9hcmQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgICB0aGlzLnJlYnVpbGRUaWxlU3ByaXRlcygpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXRCb2FyZCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdUaWxlKSB7XG4gICAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHZpZXdXLCB2aWV3SCk7XG4gICAgfVxuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIHZlcnRpY2FsIG1hcmdpbnMgZm9yIHRvcCBtZXRyaWNzIGJhciwgdHV0b3JpYWwgYmFubmVyLCBhbmQgYm90dG9tIHRvb2wgZG9ja1xuICAgIGNvbnN0IGlzTmFycm93ID0gdmlld1cgPCA3NjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzTmFycm93ID8gMTU2IDogdmlld0ggPj0gNjIwID8gMTM2IDogOTI7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzTmFycm93ID8gOTQgOiAxMjI7XG4gICAgY29uc3Qgc2lkZVNhZmUgPSBpc05hcnJvdyA/IDE0IDogMzI7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHZpZXdXIC0gc2lkZVNhZmUgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIHZpZXdIIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgdGhpcy50aWxlU2l6ZSA9IE1hdGguZmxvb3IoTWF0aC5taW4oYXZhaWxXIC8gR1JJRF9DT0xTLCBhdmFpbEggLyBHUklEX1JPV1MsIDkyKSk7XG4gICAgdGhpcy50aWxlU2l6ZSA9IE1hdGgubWF4KDM0LCB0aGlzLnRpbGVTaXplKTtcblxuICAgIGNvbnN0IGJvYXJkVyA9IHRoaXMudGlsZVNpemUgKiBHUklEX0NPTFM7XG4gICAgY29uc3QgYm9hcmRIID0gdGhpcy50aWxlU2l6ZSAqIEdSSURfUk9XUztcblxuICAgIHRoaXMuZ3JpZE9yaWdpblggPSBNYXRoLmZsb29yKCh2aWV3VyAtIGJvYXJkVykgKiAwLjUpO1xuICAgIHRoaXMuZ3JpZE9yaWdpblkgPSBNYXRoLmZsb29yKHRvcFNhZmUgKyAoYXZhaWxIIC0gYm9hcmRIKSAqIDAuNSk7XG5cbiAgICB0aGlzLmRyYXdTdGF0aWNCb2FyZEZyYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGF0aWNCb2FyZEZyYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IGJvYXJkVyA9IHRoaXMudGlsZVNpemUgKiBHUklEX0NPTFM7XG4gICAgY29uc3QgYm9hcmRIID0gdGhpcy50aWxlU2l6ZSAqIEdSSURfUk9XUztcbiAgICBjb25zdCBwYWQgPSAxMDtcblxuICAgIHRoaXMuYm9hcmRTaGFkb3cuY2xlYXIoKTtcbiAgICAvLyBDcmlzcCBkYXJrIGZvcmVzdCBjYXJ0b2dyYXBoaWMgZnJhbWUgYmVoaW5kIHRoZSA5eDcgcmVnaW9uYWwgdmFsbGV5XG4gICAgdGhpcy5ib2FyZFNoYWRvdy5maWxsU3R5bGUoMHgxMDI0MjAsIDAuMzQpO1xuICAgIHRoaXMuYm9hcmRTaGFkb3cuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5ncmlkT3JpZ2luWCAtIHBhZCArIDQsXG4gICAgICB0aGlzLmdyaWRPcmlnaW5ZIC0gcGFkICsgNixcbiAgICAgIGJvYXJkVyArIHBhZCAqIDIsXG4gICAgICBib2FyZEggKyBwYWQgKiAyLFxuICAgICAgMTZcbiAgICApO1xuICAgIHRoaXMuYm9hcmRTaGFkb3cuZmlsbFN0eWxlKDB4ZWVmNWU4LCAwLjUyKTtcbiAgICB0aGlzLmJvYXJkU2hhZG93LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuZ3JpZE9yaWdpblggLSBwYWQsXG4gICAgICB0aGlzLmdyaWRPcmlnaW5ZIC0gcGFkLFxuICAgICAgYm9hcmRXICsgcGFkICogMixcbiAgICAgIGJvYXJkSCArIHBhZCAqIDIsXG4gICAgICAxNFxuICAgICk7XG4gICAgdGhpcy5ib2FyZFNoYWRvdy5saW5lU3R5bGUoMiwgMHgyNjRiNDIsIDAuNTUpO1xuICAgIHRoaXMuYm9hcmRTaGFkb3cuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmdyaWRPcmlnaW5YIC0gcGFkLFxuICAgICAgdGhpcy5ncmlkT3JpZ2luWSAtIHBhZCxcbiAgICAgIGJvYXJkVyArIHBhZCAqIDIsXG4gICAgICBib2FyZEggKyBwYWQgKiAyLFxuICAgICAgMTRcbiAgICApO1xuXG4gICAgdGhpcy5ncmlkR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IHggPSB0aGlzLmdyaWRPcmlnaW5YICsgYyAqIHRoaXMudGlsZVNpemU7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLmdyaWRPcmlnaW5ZICsgciAqIHRoaXMudGlsZVNpemU7XG4gICAgICAgIGNvbnN0IGNoZWNrZXIgPSAociArIGMpICUgMiA9PT0gMDtcbiAgICAgICAgdGhpcy5ncmlkR3JhcGhpY3MuZmlsbFN0eWxlKGNoZWNrZXIgPyAweGQ5ZWFkMyA6IDB4Y2ZlM2M4LCAwLjUyKTtcbiAgICAgICAgdGhpcy5ncmlkR3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KHggKyAyLCB5ICsgMiwgdGhpcy50aWxlU2l6ZSAtIDQsIHRoaXMudGlsZVNpemUgLSA0LCA2KTtcbiAgICAgICAgdGhpcy5ncmlkR3JhcGhpY3MubGluZVN0eWxlKDEsIDB4NDU2YjVkLCAwLjIyKTtcbiAgICAgICAgdGhpcy5ncmlkR3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QoeCArIDIsIHkgKyAyLCB0aGlzLnRpbGVTaXplIC0gNCwgdGhpcy50aWxlU2l6ZSAtIDQsIDYpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZWJ1aWxkVGlsZVNwcml0ZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSB8fCAhdGhpcy50aWxlU3ByaXRlcy5sZW5ndGgpIHJldHVybjtcblxuICAgIGNvbnN0IHRhcmdldFNpemUgPSB0aGlzLnRpbGVTaXplICogMC45O1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy50aWxlU3ByaXRlc1tyXVtjXTtcbiAgICAgICAgY29uc3QgY3ggPSB0aGlzLmdyaWRPcmlnaW5YICsgKGMgKyAwLjUpICogdGhpcy50aWxlU2l6ZTtcbiAgICAgICAgY29uc3QgY3kgPSB0aGlzLmdyaWRPcmlnaW5ZICsgKHIgKyAwLjUpICogdGhpcy50aWxlU2l6ZTtcblxuICAgICAgICBpZiAoY2VsbC5raW5kID09PSAnZW1wdHknKSB7XG4gICAgICAgICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICAgICAgICBleGlzdGluZy5kZXN0cm95KCk7XG4gICAgICAgICAgICB0aGlzLnRpbGVTcHJpdGVzW3JdW2NdID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCB0ZXhLZXkgPSBTUFJJVEVfS0VZU1tjZWxsLmtpbmRdO1xuICAgICAgICBpZiAoIWV4aXN0aW5nKSB7XG4gICAgICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGQuaW1hZ2UoY3gsIGN5LCB0ZXhLZXkpLnNldERlcHRoKDYpO1xuICAgICAgICAgIGltZy5zZXREaXNwbGF5U2l6ZSh0YXJnZXRTaXplLCB0YXJnZXRTaXplKTtcbiAgICAgICAgICB0aGlzLnRpbGVTcHJpdGVzW3JdW2NdID0gaW1nO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChleGlzdGluZy50ZXh0dXJlLmtleSAhPT0gdGV4S2V5KSB7XG4gICAgICAgICAgICBleGlzdGluZy5zZXRUZXh0dXJlKHRleEtleSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGV4aXN0aW5nLnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgICAgICAgZXhpc3Rpbmcuc2V0RGlzcGxheVNpemUodGFyZ2V0U2l6ZSwgdGFyZ2V0U2l6ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVRpbGVGZWVkYmFjayhjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIHJlc3VsdDogQWN0aW9uUmVzdWx0KTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLmdyaWRPcmlnaW5YICsgKGNvbCArIDAuNSkgKiB0aGlzLnRpbGVTaXplO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5ncmlkT3JpZ2luWSArIChyb3cgKyAwLjUpICogdGhpcy50aWxlU2l6ZTtcblxuICAgIC8vIFBvcCB0d2VlbiBvbiBwbGFjZWQvdXBncmFkZWQgdGlsZVxuICAgIGNvbnN0IHNwciA9IHRoaXMudGlsZVNwcml0ZXNbcm93XT8uW2NvbF07XG4gICAgaWYgKHNwcikge1xuICAgICAgY29uc3QgdGFyZ2V0U2NhbGVYID0gc3ByLnNjYWxlWDtcbiAgICAgIGNvbnN0IHRhcmdldFNjYWxlWSA9IHNwci5zY2FsZVk7XG4gICAgICBzcHIuc2V0U2NhbGUodGFyZ2V0U2NhbGVYICogMC42NSwgdGFyZ2V0U2NhbGVZICogMC42NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcHIsXG4gICAgICAgIHNjYWxlWDogdGFyZ2V0U2NhbGVYLFxuICAgICAgICBzY2FsZVk6IHRhcmdldFNjYWxlWSxcbiAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgZWFzZTogJ0JhY2suT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENyaXNwIGdlb21ldHJpYyBwYXJ0aWNsZSBidXJzdFxuICAgIGNvbnN0IGJ1cnN0Q29sb3IgPVxuICAgICAgcmVzdWx0LnRpbGU/LmtpbmQgPT09ICdjbGVhbl9mYXJtJ1xuICAgICAgICA/IDB4MjZjNmRhXG4gICAgICAgIDogcmVzdWx0LnRpbGU/LmtpbmQgPT09ICdjbGluaWMnXG4gICAgICAgICAgPyAweDRmYzNmN1xuICAgICAgICAgIDogcmVzdWx0LnRpbGU/LmtpbmQgPT09ICdzdXN0YWluYWJsZV9mYXJtJ1xuICAgICAgICAgICAgPyAweGZmZDU0ZlxuICAgICAgICAgICAgOiAweDNkZGM4NDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDEwICsgTWF0aC5yYW5kb20oKSAqIDAuMjtcbiAgICAgIGNvbnN0IGRpc3QgPSB0aGlzLnRpbGVTaXplICogKDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSk7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoY3gsIGN5LCA0LCBidXJzdENvbG9yLCAwLjk1KS5zZXREZXB0aCgxOCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBkb3QsXG4gICAgICAgIHg6IGN4ICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgICAgeTogY3kgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBkZWx0YSBsYWJlbFxuICAgIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGlmIChyZXN1bHQucmlza0RlbHRhICYmIHJlc3VsdC5yaXNrRGVsdGEgPCAwKSB7XG4gICAgICBwYXJ0cy5wdXNoKGAke3Jlc3VsdC5yaXNrRGVsdGF9JSBSaXNrYCk7XG4gICAgfSBlbHNlIGlmIChyZXN1bHQucmlza0RlbHRhICYmIHJlc3VsdC5yaXNrRGVsdGEgPiAwKSB7XG4gICAgICBwYXJ0cy5wdXNoKGArJHtyZXN1bHQucmlza0RlbHRhfSUgUmlza2ApO1xuICAgIH1cbiAgICBpZiAocmVzdWx0LndpbGRsaWZlRGVsdGEgJiYgcmVzdWx0LndpbGRsaWZlRGVsdGEgPiAwKSB7XG4gICAgICBwYXJ0cy5wdXNoKGArJHtyZXN1bHQud2lsZGxpZmVEZWx0YX0lIFdpbGRgKTtcbiAgICB9XG4gICAgaWYgKHJlc3VsdC5mb29kRGVsdGEgJiYgcmVzdWx0LmZvb2REZWx0YSA+IDApIHtcbiAgICAgIHBhcnRzLnB1c2goYCske3Jlc3VsdC5mb29kRGVsdGF9JSBGb29kYCk7XG4gICAgfVxuICAgIGlmIChyZXN1bHQucmVmdW5kZWQgJiYgcmVzdWx0LnJlZnVuZGVkID4gMCkge1xuICAgICAgcGFydHMucHVzaChgKyQke3Jlc3VsdC5yZWZ1bmRlZH1gKTtcbiAgICB9XG5cbiAgICBpZiAocGFydHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIGN5IC0gdGhpcy50aWxlU2l6ZSAqIDAuMjgsIHBhcnRzLmpvaW4oJyAgJyksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMGUyNDFmJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMjApO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICAgIHk6IGN5IC0gdGhpcy50aWxlU2l6ZSAqIDAuOTUsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMTA1MCxcbiAgICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2NyZWVuVG9DZWxsKHg6IG51bWJlciwgeTogbnVtYmVyKTogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwge1xuICAgIGNvbnN0IGNvbCA9IE1hdGguZmxvb3IoKHggLSB0aGlzLmdyaWRPcmlnaW5YKSAvIHRoaXMudGlsZVNpemUpO1xuICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoKHkgLSB0aGlzLmdyaWRPcmlnaW5ZKSAvIHRoaXMudGlsZVNpemUpO1xuICAgIGlmIChjb2wgPCAwIHx8IGNvbCA+PSBHUklEX0NPTFMgfHwgcm93IDwgMCB8fCByb3cgPj0gR1JJRF9ST1dTKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjb2wsIHJvdyB9O1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLmNiLmlzR2FtZXBsYXlBY3RpdmUoKSAmJiAhdGhpcy5jYi5pc01vZGFsT3BlbigpKSB7XG4gICAgICB0aGlzLmNiLm9uVGljayhkdCk7XG4gICAgICB0aGlzLnBvbGxHYW1lcGFkKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdEeW5hbWljT3ZlcmxheXMoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb29sZG93biAtIGR0KTtcbiAgICBjb25zdCBheFggPSBwYWQuYXhlc1swXSB8fCAwO1xuICAgIGNvbnN0IGF4WSA9IHBhZC5heGVzWzFdIHx8IDA7XG4gICAgY29uc3QgZExlZnQgPSBwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQgfHwgYXhYIDwgLTAuNTtcbiAgICBjb25zdCBkUmlnaHQgPSBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQgfHwgYXhYID4gMC41O1xuICAgIGNvbnN0IGRVcCA9IHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCB8fCBheFkgPCAtMC41O1xuICAgIGNvbnN0IGREb3duID0gcGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkIHx8IGF4WSA+IDAuNTtcblxuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA8PSAwICYmIChkTGVmdCB8fCBkUmlnaHQgfHwgZFVwIHx8IGREb3duKSkge1xuICAgICAgaWYgKGRMZWZ0KSB0aGlzLmdhbWVwYWRDb2wgPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb2wgLSAxKTtcbiAgICAgIGlmIChkUmlnaHQpIHRoaXMuZ2FtZXBhZENvbCA9IE1hdGgubWluKEdSSURfQ09MUyAtIDEsIHRoaXMuZ2FtZXBhZENvbCArIDEpO1xuICAgICAgaWYgKGRVcCkgdGhpcy5nYW1lcGFkUm93ID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkUm93IC0gMSk7XG4gICAgICBpZiAoZERvd24pIHRoaXMuZ2FtZXBhZFJvdyA9IE1hdGgubWluKEdSSURfUk9XUyAtIDEsIHRoaXMuZ2FtZXBhZFJvdyArIDEpO1xuICAgICAgdGhpcy5ob3ZlckNvbCA9IHRoaXMuZ2FtZXBhZENvbDtcbiAgICAgIHRoaXMuaG92ZXJSb3cgPSB0aGlzLmdhbWVwYWRSb3c7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMTg7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duIDw9IDAgJiYgcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuY2Iub25UaWxlVGFwKHRoaXMuZ2FtZXBhZENvbCwgdGhpcy5nYW1lcGFkUm93KTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yNTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEeW5hbWljT3ZlcmxheXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNC4yKTtcblxuICAgIC8vIDEuIENsaW5pYyBzdXJ2ZWlsbGFuY2UgYXVyYXMgKyBGYWN0b3J5IEZhcm0gaG90c3BvdCByaW5ncyArIENvbm5lY3RlZCBjb3JyaWRvciBnbG93XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5zaW0uZ3JpZFtyXVtjXTtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMuZ3JpZE9yaWdpblggKyBjICogdGhpcy50aWxlU2l6ZTtcbiAgICAgICAgY29uc3QgeSA9IHRoaXMuZ3JpZE9yaWdpblkgKyByICogdGhpcy50aWxlU2l6ZTtcbiAgICAgICAgY29uc3QgY3ggPSB4ICsgdGhpcy50aWxlU2l6ZSAqIDAuNTtcbiAgICAgICAgY29uc3QgY3kgPSB5ICsgdGhpcy50aWxlU2l6ZSAqIDAuNTtcblxuICAgICAgICBpZiAoY2VsbC5raW5kID09PSAnY2xpbmljJykge1xuICAgICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmxpbmVTdHlsZSgyLCAweDI2YzZkYSwgMC4zMiArIHB1bHNlICogMC4yKTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5zdHJva2VDaXJjbGUoY3gsIGN5LCB0aGlzLnRpbGVTaXplICogKDEuODUgKyBwdWxzZSAqIDAuMTIpKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChjZWxsLmtpbmQgPT09ICdmYWN0b3J5X2Zhcm0nKSB7XG4gICAgICAgICAgY29uc3QgcmluZ0NvbG9yID0gY2VsbC5pc0hvdHNwb3QgPyAweGZmM2QzZCA6IDB4ZmY5ODAwO1xuICAgICAgICAgIGNvbnN0IGFscGhhID0gY2VsbC5pc0hvdHNwb3QgPyAwLjUgKyBwdWxzZSAqIDAuNDUgOiAwLjMyICsgcHVsc2UgKiAwLjIyO1xuICAgICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmxpbmVTdHlsZShjZWxsLmlzSG90c3BvdCA/IDMgOiAyLCByaW5nQ29sb3IsIGFscGhhKTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgICAgIHggKyA0LFxuICAgICAgICAgICAgeSArIDQsXG4gICAgICAgICAgICB0aGlzLnRpbGVTaXplIC0gOCxcbiAgICAgICAgICAgIHRoaXMudGlsZVNpemUgLSA4LFxuICAgICAgICAgICAgOFxuICAgICAgICAgICk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoY2VsbC5pbkNvcnJpZG9yKSB7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDIuNSwgMHgzZGRjODQsIDAuNTUgKyBwdWxzZSAqIDAuMzUpO1xuICAgICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICAgICAgeCArIDMsXG4gICAgICAgICAgICB5ICsgMyxcbiAgICAgICAgICAgIHRoaXMudGlsZVNpemUgLSA2LFxuICAgICAgICAgICAgdGhpcy50aWxlU2l6ZSAtIDYsXG4gICAgICAgICAgICA4XG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIEFuaW1hdGVkIHdpbGRsaWZlIG1pZ3JhdGlvbiBkb3RzIHdoZW4gTlcgYW5kIE5FIGhhYml0YXRzIGFyZSBjb25uZWN0ZWQhXG4gICAgaWYgKHRoaXMuc2ltLm1ldHJpY3MuY29ycmlkb3JDb25uZWN0ZWQpIHtcbiAgICAgIGNvbnN0IGNvcnJpZG9yTm9kZXM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdID0gW107XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgICAgICBpZiAodGhpcy5zaW0uZ3JpZFtyXVtjXS5pbkNvcnJpZG9yKSB7XG4gICAgICAgICAgICBjb3JyaWRvck5vZGVzLnB1c2goe1xuICAgICAgICAgICAgICB4OiB0aGlzLmdyaWRPcmlnaW5YICsgKGMgKyAwLjUpICogdGhpcy50aWxlU2l6ZSxcbiAgICAgICAgICAgICAgeTogdGhpcy5ncmlkT3JpZ2luWSArIChyICsgMC41KSAqIHRoaXMudGlsZVNpemUsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY29ycmlkb3JOb2Rlcy5sZW5ndGggPj0gMikge1xuICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lU3R5bGUoMywgMHg3NmZmOWUsIDAuNDUpO1xuICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubW92ZVRvKGNvcnJpZG9yTm9kZXNbMF0ueCwgY29ycmlkb3JOb2Rlc1swXS55KTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBjb3JyaWRvck5vZGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVRvKGNvcnJpZG9yTm9kZXNbaV0ueCwgY29ycmlkb3JOb2Rlc1tpXS55KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgZm9yIChjb25zdCBkb3Qgb2YgdGhpcy53aWxkbGlmZURvdHMpIHtcbiAgICAgICAgICBkb3QudCA9IChkb3QudCArIGR0ICogZG90LnNwZWVkKSAlIDE7XG4gICAgICAgICAgY29uc3Qgc2VnRmxvYXQgPSBkb3QudCAqIChjb3JyaWRvck5vZGVzLmxlbmd0aCAtIDEpO1xuICAgICAgICAgIGNvbnN0IGlkeCA9IE1hdGgubWluKGNvcnJpZG9yTm9kZXMubGVuZ3RoIC0gMiwgTWF0aC5mbG9vcihzZWdGbG9hdCkpO1xuICAgICAgICAgIGNvbnN0IGZyYWMgPSBzZWdGbG9hdCAtIGlkeDtcbiAgICAgICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihjb3JyaWRvck5vZGVzW2lkeF0ueCwgY29ycmlkb3JOb2Rlc1tpZHggKyAxXS54LCBmcmFjKTtcbiAgICAgICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcihjb3JyaWRvck5vZGVzW2lkeF0ueSwgY29ycmlkb3JOb2Rlc1tpZHggKyAxXS55LCBmcmFjKTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5maWxsU3R5bGUoMHhmZmY1OWQsIDAuOTUpO1xuICAgICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmZpbGxDaXJjbGUocHgsIHB5LCA0LjUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gVHV0b3JpYWwgc3BvdGxpZ2h0IGhpZ2hsaWdodFxuICAgIGNvbnN0IHR1dFN0ZXAgPSB0aGlzLmNiLmdldFR1dG9yaWFsU3RlcCgpO1xuICAgIGlmICh0aGlzLmNiLmlzR2FtZXBsYXlBY3RpdmUoKSAmJiB0dXRTdGVwID49IDAgJiYgdHV0U3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3R1dFN0ZXBdO1xuICAgICAgaWYgKHN0ZXAudGFyZ2V0Q29sICE9PSB1bmRlZmluZWQgJiYgc3RlcC50YXJnZXRSb3cgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICBjb25zdCB0eCA9IHRoaXMuZ3JpZE9yaWdpblggKyBzdGVwLnRhcmdldENvbCAqIHRoaXMudGlsZVNpemU7XG4gICAgICAgIGNvbnN0IHR5ID0gdGhpcy5ncmlkT3JpZ2luWSArIHN0ZXAudGFyZ2V0Um93ICogdGhpcy50aWxlU2l6ZTtcbiAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDQsIDB4MjZjNmRhLCAwLjY1ICsgcHVsc2UgKiAwLjM1KTtcbiAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgICAgdHggKyAyIC0gcHVsc2UgKiAyLFxuICAgICAgICAgIHR5ICsgMiAtIHB1bHNlICogMixcbiAgICAgICAgICB0aGlzLnRpbGVTaXplIC0gNCArIHB1bHNlICogNCxcbiAgICAgICAgICB0aGlzLnRpbGVTaXplIC0gNCArIHB1bHNlICogNCxcbiAgICAgICAgICAxMFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEhvdmVyIC8gUGxhY2VtZW50IGdob3N0IHByZXZpZXdcbiAgICBpZiAoXG4gICAgICB0aGlzLmNiLmlzR2FtZXBsYXlBY3RpdmUoKSAmJlxuICAgICAgIXRoaXMuY2IuaXNNb2RhbE9wZW4oKSAmJlxuICAgICAgdGhpcy5ob3ZlckNvbCA+PSAwICYmXG4gICAgICB0aGlzLmhvdmVyUm93ID49IDBcbiAgICApIHtcbiAgICAgIGNvbnN0IGNoZWNrID0gdGhpcy5zaW0uY2FuQXBwbHlUb29sKHRoaXMuaG92ZXJDb2wsIHRoaXMuaG92ZXJSb3cpO1xuICAgICAgY29uc3QgaHggPSB0aGlzLmdyaWRPcmlnaW5YICsgdGhpcy5ob3ZlckNvbCAqIHRoaXMudGlsZVNpemU7XG4gICAgICBjb25zdCBoeSA9IHRoaXMuZ3JpZE9yaWdpblkgKyB0aGlzLmhvdmVyUm93ICogdGhpcy50aWxlU2l6ZTtcbiAgICAgIGNvbnN0IGhjeCA9IGh4ICsgdGhpcy50aWxlU2l6ZSAqIDAuNTtcbiAgICAgIGNvbnN0IGhjeSA9IGh5ICsgdGhpcy50aWxlU2l6ZSAqIDAuNTtcblxuICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDIuNSwgY2hlY2sub2sgPyAweDVlZjA5ZSA6IDB4ZmY1MjUyLCAwLjkpO1xuICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QoaHggKyAyLCBoeSArIDIsIHRoaXMudGlsZVNpemUgLSA0LCB0aGlzLnRpbGVTaXplIC0gNCwgOCk7XG5cbiAgICAgIGNvbnN0IHRvb2wgPSB0aGlzLnNpbS5zZWxlY3RlZFRvb2w7XG4gICAgICBjb25zdCBwcmV2aWV3S2V5ID1cbiAgICAgICAgdG9vbCA9PT0gJ2ZvcmVzdF9idWZmZXInXG4gICAgICAgICAgPyAnZm9yZXN0X2J1ZmZlcidcbiAgICAgICAgICA6IHRvb2wgPT09ICdjbGVhbl91cGdyYWRlJ1xuICAgICAgICAgICAgPyAnY2xlYW5fZmFybSdcbiAgICAgICAgICAgIDogdG9vbCA9PT0gJ2NsaW5pYydcbiAgICAgICAgICAgICAgPyAnY2xpbmljJ1xuICAgICAgICAgICAgICA6IHRvb2wgPT09ICdzdXN0YWluYWJsZV9mYXJtJ1xuICAgICAgICAgICAgICAgID8gJ3N1c3RhaW5hYmxlX2Zhcm0nXG4gICAgICAgICAgICAgICAgOiBudWxsO1xuXG4gICAgICBpZiAocHJldmlld0tleSAmJiBjaGVjay5vaykge1xuICAgICAgICB0aGlzLmdob3N0U3ByaXRlLnNldFRleHR1cmUocHJldmlld0tleSk7XG4gICAgICAgIHRoaXMuZ2hvc3RTcHJpdGUuc2V0UG9zaXRpb24oaGN4LCBoY3kpO1xuICAgICAgICB0aGlzLmdob3N0U3ByaXRlLnNldERpc3BsYXlTaXplKHRoaXMudGlsZVNpemUgKiAwLjg4LCB0aGlzLnRpbGVTaXplICogMC44OCk7XG4gICAgICAgIHRoaXMuZ2hvc3RTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ2hvc3RTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZ2hvc3RTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIE1JTEVTVE9ORVMsIFRPT0xTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHtcbiAgQWN0aW9uUmVzdWx0LFxuICBDb25jZXB0SWQsXG4gIE1pbGVzdG9uZUlkLFxuICBSZWdpb25hbE1ldHJpY3MsXG4gIFRpbGVDZWxsLFxuICBUaWxlS2luZCxcbiAgVG9vbElkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUklEX0NPTFMgPSA5O1xuZXhwb3J0IGNvbnN0IEdSSURfUk9XUyA9IDc7XG5cbmNvbnN0IE5XX0hBQklUQVRfS0VZUyA9IG5ldyBTZXQoWycxLDEnLCAnMSwyJ10pO1xuY29uc3QgTkVfSEFCSVRBVF9LRVlTID0gbmV3IFNldChbJzcsMScsICc3LDInXSk7XG5cbmV4cG9ydCBjbGFzcyBSZWdpb25hbFNpbSB7XG4gIHB1YmxpYyBncmlkOiBUaWxlQ2VsbFtdW10gPSBbXTtcbiAgcHVibGljIGJ1ZGdldCA9IDI0MDtcbiAgcHVibGljIHNlbGVjdGVkVG9vbDogVG9vbElkID0gJ2ZvcmVzdF9idWZmZXInO1xuICBwdWJsaWMgYWNoaWV2ZWRNaWxlc3RvbmVzID0gbmV3IFNldDxNaWxlc3RvbmVJZD4oKTtcbiAgcHVibGljIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8Q29uY2VwdElkPigpO1xuICBwdWJsaWMgd29uID0gZmFsc2U7XG4gIHB1YmxpYyBzYW5kYm94Q29udGludWUgPSBmYWxzZTtcbiAgcHVibGljIGluY29tZVRpbWVyID0gMDtcbiAgcHVibGljIGVsYXBzZWRTZWNvbmRzID0gMDtcbiAgcHVibGljIGFjdGlvbnNUYWtlbiA9IDA7XG4gIHB1YmxpYyBtZXRyaWNzOiBSZWdpb25hbE1ldHJpY3M7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZXRyaWNzID0gdGhpcy5lbXB0eU1ldHJpY3MoKTtcbiAgICB0aGlzLnJlc2V0KCk7XG4gIH1cblxuICBwcml2YXRlIGVtcHR5TWV0cmljcygpOiBSZWdpb25hbE1ldHJpY3Mge1xuICAgIHJldHVybiB7XG4gICAgICBzcGlsbG92ZXJSaXNrOiA5MCxcbiAgICAgIGZvb2RTdXBwbHk6IDg2LFxuICAgICAgd2lsZGxpZmVIZWFsdGg6IDMyLFxuICAgICAgYnVkZ2V0OiAyNDAsXG4gICAgICBpbmNvbWVQZXJUaWNrOiAyMCxcbiAgICAgIGNvcnJpZG9yQ29ubmVjdGVkOiBmYWxzZSxcbiAgICAgIGNsZWFuRmFybUNvdW50OiAwLFxuICAgICAgZmFjdG9yeUZhcm1Db3VudDogNCxcbiAgICAgIGZvcmVzdEJ1ZmZlckNvdW50OiAwLFxuICAgICAgY2xpbmljQ291bnQ6IDAsXG4gICAgICBzdXN0YWluYWJsZUZhcm1Db3VudDogMSxcbiAgICAgIGhvdHNwb3RDb3VudDogMixcbiAgICAgIHNjb3JlOiAwLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcmVzZXQoKTogdm9pZCB7XG4gICAgdGhpcy5ncmlkID0gW107XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgY29uc3Qgcm93OiBUaWxlQ2VsbFtdID0gW107XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIHJvdy5wdXNoKHtcbiAgICAgICAgICBjb2w6IGMsXG4gICAgICAgICAgcm93OiByLFxuICAgICAgICAgIGtpbmQ6ICdlbXB0eScsXG4gICAgICAgICAgcGxheWVyUGxhY2VkOiBmYWxzZSxcbiAgICAgICAgICBpc0hvdHNwb3Q6IGZhbHNlLFxuICAgICAgICAgIGluQ29ycmlkb3I6IGZhbHNlLFxuICAgICAgICAgIG1vbml0b3JlZDogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5ncmlkLnB1c2gocm93KTtcbiAgICB9XG5cbiAgICAvLyBGcmFnbWVudGVkIFdpbGRsaWZlIEhhYml0YXRzIChOVyAmIE5FIGdyb3ZlcylcbiAgICB0aGlzLnNldEluaXRpYWxUaWxlKDEsIDEsICd3aWxkbGlmZV9oYWJpdGF0Jyk7XG4gICAgdGhpcy5zZXRJbml0aWFsVGlsZSgxLCAyLCAnd2lsZGxpZmVfaGFiaXRhdCcpO1xuICAgIHRoaXMuc2V0SW5pdGlhbFRpbGUoNywgMSwgJ3dpbGRsaWZlX2hhYml0YXQnKTtcbiAgICB0aGlzLnNldEluaXRpYWxUaWxlKDcsIDIsICd3aWxkbGlmZV9oYWJpdGF0Jyk7XG5cbiAgICAvLyBDcm93ZGVkIEFudGliaW90aWMtSGVhdnkgRmFjdG9yeSBGYXJtcyAoMiBkaXJlY3RseSBib3JkZXJpbmcgd2lsZGxpZmUhKVxuICAgIHRoaXMuc2V0SW5pdGlhbFRpbGUoMiwgMiwgJ2ZhY3RvcnlfZmFybScpO1xuICAgIHRoaXMuc2V0SW5pdGlhbFRpbGUoNiwgMiwgJ2ZhY3RvcnlfZmFybScpO1xuICAgIHRoaXMuc2V0SW5pdGlhbFRpbGUoMywgNCwgJ2ZhY3RvcnlfZmFybScpO1xuICAgIHRoaXMuc2V0SW5pdGlhbFRpbGUoNSwgNCwgJ2ZhY3RvcnlfZmFybScpO1xuXG4gICAgLy8gRXhpc3Rpbmcgc21hbGwgc3VzdGFpbmFibGUgZmFybWxhbmRcbiAgICB0aGlzLnNldEluaXRpYWxUaWxlKDIsIDUsICdzdXN0YWluYWJsZV9mYXJtJyk7XG5cbiAgICAvLyBOZWFyYnkgUmVnaW9uYWwgVG93blxuICAgIHRoaXMuc2V0SW5pdGlhbFRpbGUoNCwgNiwgJ3Rvd24nKTtcblxuICAgIHRoaXMuYnVkZ2V0ID0gMjQwO1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gJ2ZvcmVzdF9idWZmZXInO1xuICAgIHRoaXMuYWNoaWV2ZWRNaWxlc3RvbmVzLmNsZWFyKCk7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuY2xlYXIoKTtcbiAgICB0aGlzLndvbiA9IGZhbHNlO1xuICAgIHRoaXMuc2FuZGJveENvbnRpbnVlID0gZmFsc2U7XG4gICAgdGhpcy5pbmNvbWVUaW1lciA9IDA7XG4gICAgdGhpcy5lbGFwc2VkU2Vjb25kcyA9IDA7XG4gICAgdGhpcy5hY3Rpb25zVGFrZW4gPSAwO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gIH1cblxuICBwcml2YXRlIHNldEluaXRpYWxUaWxlKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwga2luZDogVGlsZUtpbmQpOiB2b2lkIHtcbiAgICB0aGlzLmdyaWRbcm93XVtjb2xdLmtpbmQgPSBraW5kO1xuICAgIHRoaXMuZ3JpZFtyb3ddW2NvbF0ucGxheWVyUGxhY2VkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgZ2V0VGlsZShjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBUaWxlQ2VsbCB8IG51bGwge1xuICAgIGlmIChjb2wgPCAwIHx8IGNvbCA+PSBHUklEX0NPTFMgfHwgcm93IDwgMCB8fCByb3cgPj0gR1JJRF9ST1dTKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5ncmlkW3Jvd11bY29sXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUb29sQ29zdCh0b29sOiBUb29sSWQpOiBudW1iZXIge1xuICAgIGNvbnN0IGRlZiA9IFRPT0xTLmZpbmQoKHQpID0+IHQuaWQgPT09IHRvb2wpO1xuICAgIHJldHVybiBkZWYgPyBkZWYuY29zdCA6IDA7XG4gIH1cblxuICAvKiogQWR2YW5jZSBwYXNzaXZlIHJlZ2lvbmFsIGdyYW50IGluY29tZSAoZXZlcnkgNCBzZWNvbmRzKS4gKi9cbiAgcHVibGljIHRpY2soZHRTZWNvbmRzOiBudW1iZXIpOiB7IGluY29tZUF3YXJkZWQ6IG51bWJlciB9IHtcbiAgICBpZiAoZHRTZWNvbmRzIDw9IDApIHJldHVybiB7IGluY29tZUF3YXJkZWQ6IDAgfTtcbiAgICB0aGlzLmVsYXBzZWRTZWNvbmRzICs9IGR0U2Vjb25kcztcbiAgICB0aGlzLmluY29tZVRpbWVyICs9IGR0U2Vjb25kcztcbiAgICBsZXQgaW5jb21lQXdhcmRlZCA9IDA7XG4gICAgd2hpbGUgKHRoaXMuaW5jb21lVGltZXIgPj0gNC4wKSB7XG4gICAgICB0aGlzLmluY29tZVRpbWVyIC09IDQuMDtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLm1ldHJpY3MuaW5jb21lUGVyVGljaztcbiAgICAgIHRoaXMuYnVkZ2V0ID0gTWF0aC5taW4oOTk5LCB0aGlzLmJ1ZGdldCArIGdhaW4pO1xuICAgICAgaW5jb21lQXdhcmRlZCArPSBnYWluO1xuICAgIH1cbiAgICBpZiAoaW5jb21lQXdhcmRlZCA+IDApIHtcbiAgICAgIHRoaXMubWV0cmljcy5idWRnZXQgPSB0aGlzLmJ1ZGdldDtcbiAgICB9XG4gICAgcmV0dXJuIHsgaW5jb21lQXdhcmRlZCB9O1xuICB9XG5cbiAgcHVibGljIGNhbkFwcGx5VG9vbChjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIHRvb2w6IFRvb2xJZCA9IHRoaXMuc2VsZWN0ZWRUb29sKTogeyBvazogYm9vbGVhbjsgcmVhc29uPzogc3RyaW5nIH0ge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdldFRpbGUoY29sLCByb3cpO1xuICAgIGlmICghdGlsZSkgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdPdXRzaWRlIHJlZ2lvbmFsIG1hcC4nIH07XG5cbiAgICBpZiAodG9vbCA9PT0gJ2luc3BlY3QnKSB7XG4gICAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICAgIH1cblxuICAgIGlmICh0b29sID09PSAnY2xlYXInKSB7XG4gICAgICBpZiAoIXRpbGUucGxheWVyUGxhY2VkKSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnT25seSB0aWxlcyB5b3UgYnVpbHQgY2FuIGJlIHJlY2xhaW1lZC4nIH07XG4gICAgICB9XG4gICAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICAgIH1cblxuICAgIGNvbnN0IGNvc3QgPSB0aGlzLmdldFRvb2xDb3N0KHRvb2wpO1xuICAgIGlmICh0aGlzLmJ1ZGdldCA8IGNvc3QpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiBgTmVlZCAkJHtjb3N0fSAod2FpdCBhIG1vbWVudCBmb3IgcmVnaW9uYWwgZ3JhbnQgaW5jb21lISkuYCB9O1xuICAgIH1cblxuICAgIGlmICh0b29sID09PSAnY2xlYW5fdXBncmFkZScpIHtcbiAgICAgIGlmICh0aWxlLmtpbmQgIT09ICdmYWN0b3J5X2Zhcm0nKSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVGFwIGEgcmVkIENyb3dkZWQgRmFjdG9yeSBGYXJtIHRvIHVwZ3JhZGUgaXQuJyB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIHsgb2s6IHRydWUgfTtcbiAgICB9XG5cbiAgICBpZiAodG9vbCA9PT0gJ2ZvcmVzdF9idWZmZXInIHx8IHRvb2wgPT09ICdjbGluaWMnIHx8IHRvb2wgPT09ICdzdXN0YWluYWJsZV9mYXJtJykge1xuICAgICAgaWYgKHRpbGUua2luZCAhPT0gJ2VtcHR5Jykge1xuICAgICAgICBpZiAodGlsZS5raW5kID09PSAnZmFjdG9yeV9mYXJtJykge1xuICAgICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVXNlIENsZWFuIEZhcm0gVXBncmFkZSB0byBtb2Rlcm5pemUgdGhpcyBjcm93ZGVkIGJhcm4hJyB9O1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnQ2hvb3NlIGFuIG9wZW4gbWVhZG93IHRpbGUgdG8gYnVpbGQgaGVyZS4nIH07XG4gICAgICB9XG4gICAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICAgIH1cblxuICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnSW52YWxpZCB0b29sLicgfTtcbiAgfVxuXG4gIHB1YmxpYyBhcHBseVRvb2woY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCB0b29sOiBUb29sSWQgPSB0aGlzLnNlbGVjdGVkVG9vbCk6IEFjdGlvblJlc3VsdCB7XG4gICAgY29uc3QgY2hlY2sgPSB0aGlzLmNhbkFwcGx5VG9vbChjb2wsIHJvdywgdG9vbCk7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZ2V0VGlsZShjb2wsIHJvdyk7XG4gICAgaWYgKCFjaGVjay5vayB8fCAhdGlsZSkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246IGNoZWNrLnJlYXNvbiB9O1xuICAgIH1cblxuICAgIGlmICh0b29sID09PSAnaW5zcGVjdCcpIHtcbiAgICAgIHJldHVybiB7IG9rOiB0cnVlLCB0aWxlIH07XG4gICAgfVxuXG4gICAgY29uc3QgcHJldlJpc2sgPSB0aGlzLm1ldHJpY3Muc3BpbGxvdmVyUmlzaztcbiAgICBjb25zdCBwcmV2Rm9vZCA9IHRoaXMubWV0cmljcy5mb29kU3VwcGx5O1xuICAgIGNvbnN0IHByZXZXaWxkbGlmZSA9IHRoaXMubWV0cmljcy53aWxkbGlmZUhlYWx0aDtcblxuICAgIGxldCBjb3N0U3BlbnQgPSAwO1xuICAgIGxldCByZWZ1bmRlZCA9IDA7XG4gICAgbGV0IGNvbmNlcHRUcmlnZ2VyZWQ6IENvbmNlcHRJZCB8IHVuZGVmaW5lZDtcblxuICAgIGlmICh0b29sID09PSAnY2xlYXInKSB7XG4gICAgICBjb25zdCBvbGRLaW5kID0gdGlsZS5raW5kO1xuICAgICAgY29uc3QgcmVmdW5kQmFzZSA9XG4gICAgICAgIG9sZEtpbmQgPT09ICdmb3Jlc3RfYnVmZmVyJ1xuICAgICAgICAgID8gMjVcbiAgICAgICAgICA6IG9sZEtpbmQgPT09ICdjbGluaWMnXG4gICAgICAgICAgICA/IDYwXG4gICAgICAgICAgICA6IG9sZEtpbmQgPT09ICdzdXN0YWluYWJsZV9mYXJtJ1xuICAgICAgICAgICAgICA/IDMwXG4gICAgICAgICAgICAgIDogMjA7XG4gICAgICByZWZ1bmRlZCA9IE1hdGguZmxvb3IocmVmdW5kQmFzZSAqIDAuNSk7XG4gICAgICB0aWxlLmtpbmQgPSAnZW1wdHknO1xuICAgICAgdGlsZS5wbGF5ZXJQbGFjZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnVkZ2V0ID0gTWF0aC5taW4oOTk5LCB0aGlzLmJ1ZGdldCArIHJlZnVuZGVkKTtcbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdjbGVhbl91cGdyYWRlJykge1xuICAgICAgY29zdFNwZW50ID0gdGhpcy5nZXRUb29sQ29zdCh0b29sKTtcbiAgICAgIHRoaXMuYnVkZ2V0IC09IGNvc3RTcGVudDtcbiAgICAgIHRpbGUua2luZCA9ICdjbGVhbl9mYXJtJztcbiAgICAgIHRpbGUucGxheWVyUGxhY2VkID0gZmFsc2U7IC8vIHVwZ3JhZGVkIHBlcm1hbmVudCBhc3NldFxuICAgICAgY29uY2VwdFRyaWdnZXJlZCA9ICdhbnRpYmlvdGljcyc7XG4gICAgfSBlbHNlIGlmICh0b29sID09PSAnZm9yZXN0X2J1ZmZlcicpIHtcbiAgICAgIGNvc3RTcGVudCA9IHRoaXMuZ2V0VG9vbENvc3QodG9vbCk7XG4gICAgICB0aGlzLmJ1ZGdldCAtPSBjb3N0U3BlbnQ7XG4gICAgICB0aWxlLmtpbmQgPSAnZm9yZXN0X2J1ZmZlcic7XG4gICAgICB0aWxlLnBsYXllclBsYWNlZCA9IHRydWU7XG4gICAgICBjb25jZXB0VHJpZ2dlcmVkID0gJ2NvcnJpZG9yJztcbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdjbGluaWMnKSB7XG4gICAgICBjb3N0U3BlbnQgPSB0aGlzLmdldFRvb2xDb3N0KHRvb2wpO1xuICAgICAgdGhpcy5idWRnZXQgLT0gY29zdFNwZW50O1xuICAgICAgdGlsZS5raW5kID0gJ2NsaW5pYyc7XG4gICAgICB0aWxlLnBsYXllclBsYWNlZCA9IHRydWU7XG4gICAgICBjb25jZXB0VHJpZ2dlcmVkID0gJ29uZV9oZWFsdGgnO1xuICAgIH0gZWxzZSBpZiAodG9vbCA9PT0gJ3N1c3RhaW5hYmxlX2Zhcm0nKSB7XG4gICAgICBjb3N0U3BlbnQgPSB0aGlzLmdldFRvb2xDb3N0KHRvb2wpO1xuICAgICAgdGhpcy5idWRnZXQgLT0gY29zdFNwZW50O1xuICAgICAgdGlsZS5raW5kID0gJ3N1c3RhaW5hYmxlX2Zhcm0nO1xuICAgICAgdGlsZS5wbGF5ZXJQbGFjZWQgPSB0cnVlO1xuICAgICAgY29uY2VwdFRyaWdnZXJlZCA9ICdzdXN0YWluYWJsZV9mYXJtJztcbiAgICB9XG5cbiAgICB0aGlzLmFjdGlvbnNUYWtlbiArPSAxO1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuXG4gICAgLy8gQ2hlY2sgbmV3bHkgdW5sb2NrZWQgY29uY2VwdCAob25seSBzaG93IGF1dG9tYXRpY2FsbHkgb25jZSBwZXIgcnVuKVxuICAgIGxldCBuZXdDb25jZXB0OiBDb25jZXB0SWQgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGNvbmNlcHRUcmlnZ2VyZWQgJiYgIXRoaXMuc2VlbkNvbmNlcHRzLmhhcyhjb25jZXB0VHJpZ2dlcmVkKSkge1xuICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGNvbmNlcHRUcmlnZ2VyZWQpO1xuICAgICAgbmV3Q29uY2VwdCA9IGNvbmNlcHRUcmlnZ2VyZWQ7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgbWlsZXN0b25lc1xuICAgIGNvbnN0IG5ld01pbGVzdG9uZXMgPSB0aGlzLmV2YWx1YXRlTWlsZXN0b25lcygpO1xuICAgIGxldCB3b25Ob3cgPSBmYWxzZTtcbiAgICBpZiAobmV3TWlsZXN0b25lcy5pbmNsdWRlcygnc3BpbGxvdmVyX3NoaWVsZCcpICYmICF0aGlzLndvbikge1xuICAgICAgdGhpcy53b24gPSB0cnVlO1xuICAgICAgd29uTm93ID0gdHJ1ZTtcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgb2s6IHRydWUsXG4gICAgICB0aWxlLFxuICAgICAgcmlza0RlbHRhOiB0aGlzLm1ldHJpY3Muc3BpbGxvdmVyUmlzayAtIHByZXZSaXNrLFxuICAgICAgZm9vZERlbHRhOiB0aGlzLm1ldHJpY3MuZm9vZFN1cHBseSAtIHByZXZGb29kLFxuICAgICAgd2lsZGxpZmVEZWx0YTogdGhpcy5tZXRyaWNzLndpbGRsaWZlSGVhbHRoIC0gcHJldldpbGRsaWZlLFxuICAgICAgY29zdFNwZW50LFxuICAgICAgcmVmdW5kZWQsXG4gICAgICBuZXdDb25jZXB0LFxuICAgICAgbmV3TWlsZXN0b25lcyxcbiAgICAgIHdvbk5vdyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGRlc2NyaWJlVGlsZSh0aWxlOiBUaWxlQ2VsbCk6IHsgdGl0bGU6IHN0cmluZzsgc3VtbWFyeTogc3RyaW5nIH0ge1xuICAgIHN3aXRjaCAodGlsZS5raW5kKSB7XG4gICAgICBjYXNlICd3aWxkbGlmZV9oYWJpdGF0JzpcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB0aXRsZTogJ1dpbGRsaWZlIEhhYml0YXQnLFxuICAgICAgICAgIHN1bW1hcnk6IHRpbGUuaW5Db3JyaWRvclxuICAgICAgICAgICAgPyAnSGVhbHRoeSBmb3Jlc3Qgc2FuY3R1YXJ5IGxpbmtlZCB0byB0aGUgcmVnaW9uYWwgd2lsZGxpZmUgY29ycmlkb3IhJ1xuICAgICAgICAgICAgOiAnRnJhZ21lbnRlZCB3aWxkbGlmZSBzYW5jdHVhcnkuIENvbm5lY3QgaXQgdG8gdGhlIG90aGVyIGdyb3ZlIHdpdGggRm9yZXN0IEJ1ZmZlcnMhJyxcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgJ2ZvcmVzdF9idWZmZXInOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHRpdGxlOiAnRm9yZXN0IEJ1ZmZlcicsXG4gICAgICAgICAgc3VtbWFyeTogdGlsZS5pbkNvcnJpZG9yXG4gICAgICAgICAgICA/ICdBY3RpdmUgV2lsZGxpZmUgQ29ycmlkb3IhIFNlcGFyYXRlcyBhbmltYWxzIGZyb20gZmFybXMgYW5kIHJlc3RvcmVzIHNhZmUgbWlncmF0aW9uLidcbiAgICAgICAgICAgIDogJ0dyZWVuIGJ1ZmZlciB6b25lIHJlZHVjaW5nIHdpbGRsaWZlLWxpdmVzdG9jayBjb250YWN0IGFuZCBib29zdGluZyBXaWxkbGlmZSBIZWFsdGguJyxcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgJ2ZhY3RvcnlfZmFybSc6XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdGl0bGU6ICdDcm93ZGVkIEZhY3RvcnkgRmFybScsXG4gICAgICAgICAgc3VtbWFyeTogdGlsZS5pc0hvdHNwb3RcbiAgICAgICAgICAgID8gJ0hJR0ggUklTSyBIT1RTUE9UISBDcm93ZGVkIHBlbnMgKyByb3V0aW5lIGFudGliaW90aWNzIHJpZ2h0IG5leHQgdG8gd2lsZGxpZmUuIFVwZ3JhZGUgdG8gQ2xlYW4gRmFybSEnXG4gICAgICAgICAgICA6ICdVc2VzIHJvdXRpbmUgZ3Jvd3RoIGFudGliaW90aWNzICgrMTIlIFNwaWxsb3ZlciBSaXNrKS4gVXBncmFkZSB3aXRoIFNhbml0YXRpb24gJiBWYWNjaW5lcyEnLFxuICAgICAgICB9O1xuICAgICAgY2FzZSAnY2xlYW5fZmFybSc6XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdGl0bGU6ICdDbGVhbiBWYWNjaW5hdGVkIEZhcm0nLFxuICAgICAgICAgIHN1bW1hcnk6ICdTYW5pdGl6ZWQgYmFybiAmIG9wZW4gcGFzdHVyZSEgUHJvZHVjZXMgc3Ryb25nIEZvb2QgU3VwcGx5IHdpdGggemVybyByb3V0aW5lIGFudGliaW90aWMgcmlzay4nLFxuICAgICAgICB9O1xuICAgICAgY2FzZSAnY2xpbmljJzpcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB0aXRsZTogJ0NvbW11bml0eSBPbmUtSGVhbHRoIENsaW5pYycsXG4gICAgICAgICAgc3VtbWFyeTogJ01vbml0b3JzIGh1bWFuLCBsaXZlc3RvY2ssIGFuZCB3aWxkbGlmZSBoZWFsdGhcdTIwMTRjdXR0aW5nIHJlZ2lvbmFsIG91dGJyZWFrIHJpc2sgYnkgOCUhJyxcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgJ3N1c3RhaW5hYmxlX2Zhcm0nOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHRpdGxlOiAnU3VzdGFpbmFibGUgRmFybWxhbmQnLFxuICAgICAgICAgIHN1bW1hcnk6ICdHZW50bGUgdGVycmFjZWQgY3JvcHMgZmVlZGluZyB0aGUgdG93biAoKzE0JSBGb29kIFN1cHBseSAmICskNSBpbmNvbWUpIHdpdGggemVybyBzcGlsbG92ZXIgcmlzay4nLFxuICAgICAgICB9O1xuICAgICAgY2FzZSAndG93bic6XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdGl0bGU6ICdSZWdpb25hbCBUb3duJyxcbiAgICAgICAgICBzdW1tYXJ5OiB0aWxlLm1vbml0b3JlZFxuICAgICAgICAgICAgPyAnUHJvdGVjdGVkIGNvbW11bml0eSEgQ2xpbmljIHN1cnZlaWxsYW5jZSAmIGJ1ZmZlcnMga2VlcCByZXNpZGVudHMgc2FmZS4nXG4gICAgICAgICAgICA6ICdIb21lIHRvIGxvY2FsIGZhbWlsaWVzLiBLZWVwIFNwaWxsb3ZlciBSaXNrIDw9IDEwJSBhbmQgRm9vZCBTdXBwbHkgPj0gNzUlIScsXG4gICAgICAgIH07XG4gICAgICBkZWZhdWx0OlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHRpdGxlOiAnT3BlbiBWYWxsZXkgTWVhZG93JyxcbiAgICAgICAgICBzdW1tYXJ5OiAnUmVhZHkgZm9yIGEgRm9yZXN0IEJ1ZmZlciwgQ29tbXVuaXR5IENsaW5pYywgb3IgU3VzdGFpbmFibGUgRmFybWxhbmQuJyxcbiAgICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldE9ydGhOZWlnaGJvcnMoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogVGlsZUNlbGxbXSB7XG4gICAgY29uc3Qgb3V0OiBUaWxlQ2VsbFtdID0gW107XG4gICAgY29uc3QgZGlycyA9IFtcbiAgICAgIFsxLCAwXSxcbiAgICAgIFstMSwgMF0sXG4gICAgICBbMCwgMV0sXG4gICAgICBbMCwgLTFdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbZGMsIGRyXSBvZiBkaXJzKSB7XG4gICAgICBjb25zdCBuID0gdGhpcy5nZXRUaWxlKGNvbCArIGRjLCByb3cgKyBkcik7XG4gICAgICBpZiAobikgb3V0LnB1c2gobik7XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwcml2YXRlIGdldEFsbDhOZWlnaGJvcnMoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogVGlsZUNlbGxbXSB7XG4gICAgY29uc3Qgb3V0OiBUaWxlQ2VsbFtdID0gW107XG4gICAgZm9yIChsZXQgZHIgPSAtMTsgZHIgPD0gMTsgZHIrKykge1xuICAgICAgZm9yIChsZXQgZGMgPSAtMTsgZGMgPD0gMTsgZGMrKykge1xuICAgICAgICBpZiAoZGMgPT09IDAgJiYgZHIgPT09IDApIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBuID0gdGhpcy5nZXRUaWxlKGNvbCArIGRjLCByb3cgKyBkcik7XG4gICAgICAgIGlmIChuKSBvdXQucHVzaChuKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIC8qKiBCRlMgdG8gY2hlY2sgaWYgTlcgd2lsZGxpZmUgaGFiaXRhdCBpcyBjb25uZWN0ZWQgdG8gTkUgd2lsZGxpZmUgaGFiaXRhdCB2aWEgaGFiaXRhdHMvYnVmZmVycy4gKi9cbiAgcHJpdmF0ZSBjb21wdXRlQ29ycmlkb3IoKTogeyBjb25uZWN0ZWQ6IGJvb2xlYW47IGNvcnJpZG9yS2V5czogU2V0PHN0cmluZz4gfSB7XG4gICAgY29uc3QgaXNHcmVlbiA9ICh0OiBUaWxlQ2VsbCkgPT4gdC5raW5kID09PSAnd2lsZGxpZmVfaGFiaXRhdCcgfHwgdC5raW5kID09PSAnZm9yZXN0X2J1ZmZlcic7XG4gICAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGNvbnN0IHF1ZXVlOiBUaWxlQ2VsbFtdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGtleSBvZiBOV19IQUJJVEFUX0tFWVMpIHtcbiAgICAgIGNvbnN0IFtjLCByXSA9IGtleS5zcGxpdCgnLCcpLm1hcChOdW1iZXIpO1xuICAgICAgY29uc3QgdCA9IHRoaXMuZ2V0VGlsZShjLCByKTtcbiAgICAgIGlmICh0ICYmIGlzR3JlZW4odCkpIHtcbiAgICAgICAgdmlzaXRlZC5hZGQoa2V5KTtcbiAgICAgICAgcXVldWUucHVzaCh0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgcmVhY2hlZE5FID0gZmFsc2U7XG4gICAgd2hpbGUgKHF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGN1cnIgPSBxdWV1ZS5zaGlmdCgpITtcbiAgICAgIGNvbnN0IGNrID0gYCR7Y3Vyci5jb2x9LCR7Y3Vyci5yb3d9YDtcbiAgICAgIGlmIChORV9IQUJJVEFUX0tFWVMuaGFzKGNrKSkge1xuICAgICAgICByZWFjaGVkTkUgPSB0cnVlO1xuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBuIG9mIHRoaXMuZ2V0T3J0aE5laWdoYm9ycyhjdXJyLmNvbCwgY3Vyci5yb3cpKSB7XG4gICAgICAgIGNvbnN0IG5rID0gYCR7bi5jb2x9LCR7bi5yb3d9YDtcbiAgICAgICAgaWYgKCF2aXNpdGVkLmhhcyhuaykgJiYgaXNHcmVlbihuKSkge1xuICAgICAgICAgIHZpc2l0ZWQuYWRkKG5rKTtcbiAgICAgICAgICBxdWV1ZS5wdXNoKG4pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIGNvbm5lY3RlZDogcmVhY2hlZE5FLFxuICAgICAgY29ycmlkb3JLZXlzOiByZWFjaGVkTkUgPyB2aXNpdGVkIDogbmV3IFNldDxzdHJpbmc+KCksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyByZWNvbXB1dGVNZXRyaWNzKCk6IHZvaWQge1xuICAgIGxldCBmYWN0b3J5RmFybUNvdW50ID0gMDtcbiAgICBsZXQgY2xlYW5GYXJtQ291bnQgPSAwO1xuICAgIGxldCBmb3Jlc3RCdWZmZXJDb3VudCA9IDA7XG4gICAgbGV0IGNsaW5pY0NvdW50ID0gMDtcbiAgICBsZXQgc3VzdGFpbmFibGVGYXJtQ291bnQgPSAwO1xuICAgIGxldCBob3RzcG90Q291bnQgPSAwO1xuICAgIGxldCB1c2VmdWxCdWZmZXJzID0gMDtcblxuICAgIC8vIFJlc2V0IHBlci10aWxlIGZsYWdzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICB0LmlzSG90c3BvdCA9IGZhbHNlO1xuICAgICAgICB0LmluQ29ycmlkb3IgPSBmYWxzZTtcbiAgICAgICAgdC5tb25pdG9yZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB7IGNvbm5lY3RlZCwgY29ycmlkb3JLZXlzIH0gPSB0aGlzLmNvbXB1dGVDb3JyaWRvcigpO1xuXG4gICAgLy8gTWFyayBjbGluaWNzICYgc3VydmVpbGxhbmNlIHJhZGl1cyAoQ2hlYnlzaGV2IGRpc3RhbmNlIDw9IDIpXG4gICAgY29uc3QgY2xpbmljczogVGlsZUNlbGxbXSA9IFtdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKGNvcnJpZG9yS2V5cy5oYXMoYCR7Y30sJHtyfWApKSB7XG4gICAgICAgICAgdC5pbkNvcnJpZG9yID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodC5raW5kID09PSAnZmFjdG9yeV9mYXJtJykgZmFjdG9yeUZhcm1Db3VudCsrO1xuICAgICAgICBlbHNlIGlmICh0LmtpbmQgPT09ICdjbGVhbl9mYXJtJykgY2xlYW5GYXJtQ291bnQrKztcbiAgICAgICAgZWxzZSBpZiAodC5raW5kID09PSAnZm9yZXN0X2J1ZmZlcicpIGZvcmVzdEJ1ZmZlckNvdW50Kys7XG4gICAgICAgIGVsc2UgaWYgKHQua2luZCA9PT0gJ2NsaW5pYycpIHtcbiAgICAgICAgICBjbGluaWNDb3VudCsrO1xuICAgICAgICAgIGNsaW5pY3MucHVzaCh0KTtcbiAgICAgICAgfSBlbHNlIGlmICh0LmtpbmQgPT09ICdzdXN0YWluYWJsZV9mYXJtJykgc3VzdGFpbmFibGVGYXJtQ291bnQrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGNsIG9mIGNsaW5pY3MpIHtcbiAgICAgIGZvciAobGV0IGRyID0gLTI7IGRyIDw9IDI7IGRyKyspIHtcbiAgICAgICAgZm9yIChsZXQgZGMgPSAtMjsgZGMgPD0gMjsgZGMrKykge1xuICAgICAgICAgIGNvbnN0IG4gPSB0aGlzLmdldFRpbGUoY2wuY29sICsgZGMsIGNsLnJvdyArIGRyKTtcbiAgICAgICAgICBpZiAobikgbi5tb25pdG9yZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaG90c3BvdHMgJiB1c2VmdWwgYnVmZmVyc1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKHQua2luZCA9PT0gJ2ZhY3RvcnlfZmFybScpIHtcbiAgICAgICAgICBjb25zdCBuZWFyV2lsZGxpZmUgPSB0aGlzLmdldE9ydGhOZWlnaGJvcnMoYywgcikuc29tZShcbiAgICAgICAgICAgIChuKSA9PiBuLmtpbmQgPT09ICd3aWxkbGlmZV9oYWJpdGF0J1xuICAgICAgICAgICk7XG4gICAgICAgICAgaWYgKG5lYXJXaWxkbGlmZSkge1xuICAgICAgICAgICAgdC5pc0hvdHNwb3QgPSB0cnVlO1xuICAgICAgICAgICAgaG90c3BvdENvdW50Kys7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHQua2luZCA9PT0gJ2ZvcmVzdF9idWZmZXInKSB7XG4gICAgICAgICAgY29uc3QgYWRqVXNlZnVsID0gdGhpcy5nZXRBbGw4TmVpZ2hib3JzKGMsIHIpLnNvbWUoXG4gICAgICAgICAgICAobikgPT5cbiAgICAgICAgICAgICAgbi5raW5kID09PSAnd2lsZGxpZmVfaGFiaXRhdCcgfHxcbiAgICAgICAgICAgICAgbi5raW5kID09PSAnZm9yZXN0X2J1ZmZlcicgfHxcbiAgICAgICAgICAgICAgbi5raW5kID09PSAnZmFjdG9yeV9mYXJtJyB8fFxuICAgICAgICAgICAgICBuLmtpbmQgPT09ICdjbGVhbl9mYXJtJ1xuICAgICAgICAgICk7XG4gICAgICAgICAgaWYgKGFkalVzZWZ1bCkgdXNlZnVsQnVmZmVycysrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVHJhbnNwYXJlbnQgU3BpbGxvdmVyIFJpc2sgbWF0aDpcbiAgICAvLyBTdGFydDogMTAgKGJhc2UpICsgNCoxMiAoNDgpICsgMio5ICgxOCkgKyAxNCAoZnJhZ21lbnRlZCkgPSA5MCVcbiAgICBjb25zdCBiYXNlUmlzayA9IDEwO1xuICAgIGNvbnN0IGFudGliaW90aWNSaXNrID0gZmFjdG9yeUZhcm1Db3VudCAqIDEyO1xuICAgIGNvbnN0IGNvbnRhY3RSaXNrID0gaG90c3BvdENvdW50ICogOTtcbiAgICBjb25zdCBmcmFnbWVudGF0aW9uUmlzayA9IGNvbm5lY3RlZCA/IDAgOiAxNDtcbiAgICBjb25zdCBidWZmZXJTaGllbGQgPSBNYXRoLm1pbigxOCwgdXNlZnVsQnVmZmVycyAqIDMpO1xuICAgIGNvbnN0IGNsaW5pY1NoaWVsZCA9IE1hdGgubWluKDE2LCBjbGluaWNDb3VudCAqIDgpO1xuXG4gICAgY29uc3QgcmF3UmlzayA9XG4gICAgICBiYXNlUmlzayArIGFudGliaW90aWNSaXNrICsgY29udGFjdFJpc2sgKyBmcmFnbWVudGF0aW9uUmlzayAtIGJ1ZmZlclNoaWVsZCAtIGNsaW5pY1NoaWVsZDtcbiAgICBjb25zdCBzcGlsbG92ZXJSaXNrID0gTWF0aC5tYXgoMiwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHJhd1Jpc2spKSk7XG5cbiAgICAvLyBGb29kIFN1cHBseTogNCoxOCArIDEqMTQgPSA4NiUgYXQgc3RhcnRcbiAgICBjb25zdCByYXdGb29kID0gZmFjdG9yeUZhcm1Db3VudCAqIDE4ICsgY2xlYW5GYXJtQ291bnQgKiAxOCArIHN1c3RhaW5hYmxlRmFybUNvdW50ICogMTQ7XG4gICAgY29uc3QgZm9vZFN1cHBseSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChyYXdGb29kKSkpO1xuXG4gICAgLy8gV2lsZGxpZmUgSGVhbHRoOiAzMiUgYXQgc3RhcnRcbiAgICBjb25zdCBjbGVhbmVkTmVhcldpbGRsaWZlQm9udXMgPSAoMiAtIGhvdHNwb3RDb3VudCkgKiA2O1xuICAgIGNvbnN0IHJhd1dpbGRsaWZlID1cbiAgICAgIDMyICsgZm9yZXN0QnVmZmVyQ291bnQgKiA5ICsgKGNvbm5lY3RlZCA/IDI1IDogMCkgKyBjbGVhbmVkTmVhcldpbGRsaWZlQm9udXM7XG4gICAgY29uc3Qgd2lsZGxpZmVIZWFsdGggPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQocmF3V2lsZGxpZmUpKSk7XG5cbiAgICAvLyBQYXNzaXZlIGluY29tZSBldmVyeSA0IHNlY29uZHNcbiAgICBjb25zdCBpbmNvbWVQZXJUaWNrID1cbiAgICAgIDE1ICsgc3VzdGFpbmFibGVGYXJtQ291bnQgKiA1ICsgY2xlYW5GYXJtQ291bnQgKiA0ICsgY2xpbmljQ291bnQgKiAzO1xuXG4gICAgLy8gU2NvcmUgY2FsY3VsYXRpb24gKHJld2FyZHMgbG93IHJpc2ssIGhpZ2ggZm9vZCwgaGlnaCB3aWxkbGlmZSwgbWlsZXN0b25lcylcbiAgICBjb25zdCByaXNrUmVkdWN0aW9uID0gTWF0aC5tYXgoMCwgOTAgLSBzcGlsbG92ZXJSaXNrKTtcbiAgICBjb25zdCBzY29yZSA9XG4gICAgICByaXNrUmVkdWN0aW9uICogMTIgK1xuICAgICAgTWF0aC5yb3VuZCh3aWxkbGlmZUhlYWx0aCAqIDIpICtcbiAgICAgIE1hdGgucm91bmQoZm9vZFN1cHBseSAqIDEuNSkgK1xuICAgICAgdGhpcy5hY2hpZXZlZE1pbGVzdG9uZXMuc2l6ZSAqIDE1MDtcblxuICAgIHRoaXMubWV0cmljcyA9IHtcbiAgICAgIHNwaWxsb3ZlclJpc2ssXG4gICAgICBmb29kU3VwcGx5LFxuICAgICAgd2lsZGxpZmVIZWFsdGgsXG4gICAgICBidWRnZXQ6IHRoaXMuYnVkZ2V0LFxuICAgICAgaW5jb21lUGVyVGljayxcbiAgICAgIGNvcnJpZG9yQ29ubmVjdGVkOiBjb25uZWN0ZWQsXG4gICAgICBjbGVhbkZhcm1Db3VudCxcbiAgICAgIGZhY3RvcnlGYXJtQ291bnQsXG4gICAgICBmb3Jlc3RCdWZmZXJDb3VudCxcbiAgICAgIGNsaW5pY0NvdW50LFxuICAgICAgc3VzdGFpbmFibGVGYXJtQ291bnQsXG4gICAgICBob3RzcG90Q291bnQsXG4gICAgICBzY29yZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZU1pbGVzdG9uZXMoKTogTWlsZXN0b25lSWRbXSB7XG4gICAgY29uc3QgdW5sb2NrZWQ6IE1pbGVzdG9uZUlkW10gPSBbXTtcbiAgICBjb25zdCBtID0gdGhpcy5tZXRyaWNzO1xuXG4gICAgY29uc3QgdHJ5VW5sb2NrID0gKGlkOiBNaWxlc3RvbmVJZCwgY29uZGl0aW9uOiBib29sZWFuKSA9PiB7XG4gICAgICBpZiAoY29uZGl0aW9uICYmICF0aGlzLmFjaGlldmVkTWlsZXN0b25lcy5oYXMoaWQpKSB7XG4gICAgICAgIHRoaXMuYWNoaWV2ZWRNaWxlc3RvbmVzLmFkZChpZCk7XG4gICAgICAgIGNvbnN0IGRlZiA9IE1JTEVTVE9ORVMuZmluZCgoeCkgPT4geC5pZCA9PT0gaWQpO1xuICAgICAgICBpZiAoZGVmKSB7XG4gICAgICAgICAgdGhpcy5idWRnZXQgPSBNYXRoLm1pbig5OTksIHRoaXMuYnVkZ2V0ICsgZGVmLnJld2FyZCk7XG4gICAgICAgIH1cbiAgICAgICAgdW5sb2NrZWQucHVzaChpZCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIHRyeVVubG9jaygnZmlyc3Rfc2hpZWxkJywgbS5zcGlsbG92ZXJSaXNrIDw9IDc1KTtcbiAgICB0cnlVbmxvY2soJ3N0ZXdhcmRzaGlwJywgbS5jbGVhbkZhcm1Db3VudCA+PSAyKTtcbiAgICB0cnlVbmxvY2soJ2xpdmluZ19jb3JyaWRvcicsIG0uY29ycmlkb3JDb25uZWN0ZWQpO1xuICAgIHRyeVVubG9jayhcbiAgICAgICdzcGlsbG92ZXJfc2hpZWxkJyxcbiAgICAgIG0uc3BpbGxvdmVyUmlzayA8PSAxMCAmJiBtLmZvb2RTdXBwbHkgPj0gNzUgJiYgbS53aWxkbGlmZUhlYWx0aCA+PSA3NVxuICAgICk7XG5cbiAgICBpZiAodW5sb2NrZWQubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgfVxuICAgIHJldHVybiB1bmxvY2tlZDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDb25jZXB0KGlkOiBDb25jZXB0SWQpIHtcbiAgICByZXR1cm4gQ09OQ0VQVFNbaWRdO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIE1JTEVTVE9ORVMsIFRPT0xTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB7IFJlZ2lvbmFsU2ltIH0gZnJvbSAnLi4vc2ltL1JlZ2lvbmFsU2ltJztcbmltcG9ydCB7IENvbmNlcHRJZCwgTWlsZXN0b25lSWQsIFRvb2xJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFRvb2w6ICh0b29sOiBUb29sSWQpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsTmV4dDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbFNraXA6ICgpID0+IHZvaWQ7XG4gIG9uTW9kYWxDbG9zZWQ6ICgpID0+IHZvaWQ7XG4gIG9uQ29udGludWVTYW5kYm94OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b3BIdWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJvdHRvbUh1ZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9vbERvY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1pbGVzdG9uZVN0cmlwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0U3RlcFRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0VGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0TmV4dDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0U2tpcDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGluc3BlY3RQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJhY2tkcm9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENhcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdmFsUmlzazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyUmlzazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsRm9vZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyRm9vZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsV2lsZGxpZmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhcldpbGRsaWZlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxCdWRnZXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEluY29tZTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b29sQnV0dG9ucyA9IG5ldyBNYXA8VG9vbElkLCBIVE1MQnV0dG9uRWxlbWVudD4oKTtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGluc3BlY3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGlzTW9kYWxPcGVuID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy50b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgICB0aGlzLmJvdHRvbUh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20taHVkJykhO1xuICAgIHRoaXMudG9vbERvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1kb2NrJykhO1xuICAgIHRoaXMubWlsZXN0b25lU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlsZXN0b25lLXN0cmlwJykhO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICAgIHRoaXMudHV0U3RlcFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC10YWcnKSE7XG4gICAgdGhpcy50dXRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10ZXh0JykhO1xuICAgIHRoaXMuYnRuVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blR1dFNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy50b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG4gICAgdGhpcy5pbnNwZWN0UGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0LXBpbGwnKSE7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhY2tkcm9wJykhO1xuICAgIHRoaXMubW9kYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSE7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnZhbFJpc2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXJpc2snKSE7XG4gICAgdGhpcy5iYXJSaXNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1yaXNrJykhO1xuICAgIHRoaXMudmFsRm9vZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZm9vZCcpITtcbiAgICB0aGlzLmJhckZvb2QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWZvb2QnKSE7XG4gICAgdGhpcy52YWxXaWxkbGlmZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtd2lsZGxpZmUnKSE7XG4gICAgdGhpcy5iYXJXaWxkbGlmZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItd2lsZGxpZmUnKSE7XG4gICAgdGhpcy52YWxCdWRnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJ1ZGdldCcpITtcbiAgICB0aGlzLnZhbEluY29tZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaW5jb21lJykhO1xuXG4gICAgdGhpcy5zZXR1cENvbnRyb2xzKCk7XG4gICAgdGhpcy5idWlsZFRvb2xEb2NrKCk7XG4gICAgdGhpcy51cGRhdGVDb250cm9sSGludCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cENvbnRyb2xzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpITtcbiAgICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuRmllbGRHdWlkZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVHV0b3JpYWxOZXh0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblR1dG9yaWFsU2tpcCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5tb2RhbEJhY2tkcm9wKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb250cm9sSGludCgpOiB2b2lkIHtcbiAgICBjb25zdCBoaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhpbnQnKTtcbiAgICBpZiAoIWhpbnQpIHJldHVybjtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBoaW50LnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgID8gJ1RhcCBhIHRvb2wgYmVsb3csIHRoZW4gdGFwIGFueSB2YWxsZXkgdGlsZSB0byBidWlsZCBvciB1cGdyYWRlJ1xuICAgICAgOiAnQ2xpY2sgdGlsZXMgdG8gYnVpbGQgb3IgdXBncmFkZSBcdTIwMjIgS2V5cyAxXHUyMDEzNiBzZWxlY3QgdG9vbHMgXHUyMDIyIE0gbXV0ZXMgYXVkaW8nO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRvb2xEb2NrKCk6IHZvaWQge1xuICAgIHRoaXMudG9vbERvY2suaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy50b29sQnV0dG9ucy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCB0b29sIG9mIFRPT0xTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAndG9vbC1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQudG9vbCA9IHRvb2wuaWQ7XG4gICAgICBidG4udGl0bGUgPSBgJHt0b29sLm5hbWV9ICgke3Rvb2wuaG90a2V5fSk6ICR7dG9vbC5kZXNjcmlwdGlvbn1gO1xuXG4gICAgICBjb25zdCBpY29uSHRtbCA9IHRvb2wuaWNvblBhdGhcbiAgICAgICAgPyBgPGltZyBjbGFzcz1cInRvb2wtaWNvblwiIHNyYz1cIiR7dG9vbC5pY29uUGF0aH1cIiBhbHQ9XCJcIiAvPmBcbiAgICAgICAgOiBgPGRpdiBjbGFzcz1cInRvb2wtaWNvbi1iYWRnZVwiPiR7dG9vbC5iYWRnZVRleHQgPz8gJ1x1MjAyMid9PC9kaXY+YDtcblxuICAgICAgY29uc3QgY29zdEh0bWwgPVxuICAgICAgICB0b29sLmNvc3QgPiAwXG4gICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJ0b29sLWNvc3RcIj4kJHt0b29sLmNvc3R9PC9zcGFuPmBcbiAgICAgICAgICA6IGA8c3BhbiBjbGFzcz1cInRvb2wtY29zdCBmcmVlXCI+RnJlZTwvc3Bhbj5gO1xuXG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICAke2ljb25IdG1sfVxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9vbC1tZXRhXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLW5hbWVcIj4ke3Rvb2wuc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgICAke2Nvc3RIdG1sfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RUb29sKHRvb2wuaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudG9vbERvY2suYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudG9vbEJ1dHRvbnMuc2V0KHRvb2wuaWQsIGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJvdHRvbUh1ZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2xvc2VNb2RhbChmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYm90dG9tSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU0ZYIE9uJztcbiAgfVxuXG4gIHB1YmxpYyBzeW5jKHNpbTogUmVnaW9uYWxTaW0sIHR1dG9yaWFsU3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHNpbS5tZXRyaWNzO1xuXG4gICAgLy8gU3BpbGxvdmVyIFJpc2tcbiAgICB0aGlzLnZhbFJpc2sudGV4dENvbnRlbnQgPSBgJHttLnNwaWxsb3ZlclJpc2t9JWA7XG4gICAgdGhpcy5iYXJSaXNrLnN0eWxlLndpZHRoID0gYCR7bS5zcGlsbG92ZXJSaXNrfSVgO1xuICAgIGlmIChtLnNwaWxsb3ZlclJpc2sgPD0gMTApIHtcbiAgICAgIHRoaXMuYmFyUmlzay5zdHlsZS5iYWNrZ3JvdW5kID0gJyMzZGRjODQnO1xuICAgICAgdGhpcy52YWxSaXNrLnN0eWxlLmNvbG9yID0gJyM1ZWYwOWUnO1xuICAgIH0gZWxzZSBpZiAobS5zcGlsbG92ZXJSaXNrIDw9IDQ1KSB7XG4gICAgICB0aGlzLmJhclJpc2suc3R5bGUuYmFja2dyb3VuZCA9ICcjZmZkNTRmJztcbiAgICAgIHRoaXMudmFsUmlzay5zdHlsZS5jb2xvciA9ICcjZmZkNTRmJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iYXJSaXNrLnN0eWxlLmJhY2tncm91bmQgPSAnI2ZmNTI1Mic7XG4gICAgICB0aGlzLnZhbFJpc2suc3R5bGUuY29sb3IgPSAnI2ZmOGE4MCc7XG4gICAgfVxuXG4gICAgLy8gRm9vZCBTdXBwbHlcbiAgICB0aGlzLnZhbEZvb2QudGV4dENvbnRlbnQgPSBgJHttLmZvb2RTdXBwbHl9JWA7XG4gICAgdGhpcy5iYXJGb29kLnN0eWxlLndpZHRoID0gYCR7bS5mb29kU3VwcGx5fSVgO1xuICAgIHRoaXMuYmFyRm9vZC5zdHlsZS5iYWNrZ3JvdW5kID0gbS5mb29kU3VwcGx5ID49IDc1ID8gJyNmZmQ1NGYnIDogJyNmZjk4MDAnO1xuXG4gICAgLy8gV2lsZGxpZmUgSGVhbHRoXG4gICAgdGhpcy52YWxXaWxkbGlmZS50ZXh0Q29udGVudCA9IGAke20ud2lsZGxpZmVIZWFsdGh9JWA7XG4gICAgdGhpcy5iYXJXaWxkbGlmZS5zdHlsZS53aWR0aCA9IGAke20ud2lsZGxpZmVIZWFsdGh9JWA7XG4gICAgdGhpcy5iYXJXaWxkbGlmZS5zdHlsZS5iYWNrZ3JvdW5kID0gbS53aWxkbGlmZUhlYWx0aCA+PSA3NSA/ICcjM2RkYzg0JyA6ICcjMjZjNmRhJztcblxuICAgIC8vIEJ1ZGdldFxuICAgIHRoaXMudmFsQnVkZ2V0LnRleHRDb250ZW50ID0gYCQke20uYnVkZ2V0fWA7XG4gICAgdGhpcy52YWxJbmNvbWUudGV4dENvbnRlbnQgPSBgKyQke20uaW5jb21lUGVyVGlja31gO1xuXG4gICAgLy8gVG9vbCBhY3RpdmUgJiBhZmZvcmRhYmlsaXR5XG4gICAgZm9yIChjb25zdCB0b29sIG9mIFRPT0xTKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLnRvb2xCdXR0b25zLmdldCh0b29sLmlkKTtcbiAgICAgIGlmICghYnRuKSBjb250aW51ZTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzaW0uc2VsZWN0ZWRUb29sID09PSB0b29sLmlkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdjYW50LWFmZm9yZCcsIHRvb2wuY29zdCA+IDAgJiYgbS5idWRnZXQgPCB0b29sLmNvc3QpO1xuICAgIH1cblxuICAgIC8vIE1pbGVzdG9uZXMgc3RyaXBcbiAgICB0aGlzLm1pbGVzdG9uZVN0cmlwLmlubmVySFRNTCA9IE1JTEVTVE9ORVMubWFwKChtcykgPT4ge1xuICAgICAgY29uc3QgZG9uZSA9IHNpbS5hY2hpZXZlZE1pbGVzdG9uZXMuaGFzKG1zLmlkKTtcbiAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cIm1pbGVzdG9uZS1jaGlwICR7ZG9uZSA/ICdkb25lJyA6ICcnfVwiPiR7ZG9uZSA/ICdcdTI3MTMnIDogJ1x1MjVDQid9ICR7bXMuc2hvcnRMYWJlbH08L2Rpdj5gO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgLy8gVHV0b3JpYWwgYmFubmVyXG4gICAgaWYgKHR1dG9yaWFsU3RlcCA+PSAwICYmIHR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3R1dG9yaWFsU3RlcF07XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50dXRTdGVwVGFnLnRleHRDb250ZW50ID0gc3RlcC50YWc7XG4gICAgICB0aGlzLnR1dFRleHQudGV4dENvbnRlbnQgPSBzdGVwLnRleHQ7XG4gICAgICBpZiAoc3RlcC5yZXF1aXJlc0NsaWNrTmV4dCkge1xuICAgICAgICB0aGlzLmJ0blR1dE5leHQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuYnRuVHV0TmV4dC50ZXh0Q29udGVudCA9IHR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTdGFydCBGcmVlIFBsYXknIDogJ05leHQnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5idG5UdXROZXh0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBkdXJhdGlvbk1zID0gMjgwMCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50b2FzdFRpbWVvdXQgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHVibGljIHNob3dJbnNwZWN0KHRpdGxlOiBzdHJpbmcsIHN1bW1hcnk6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuaW5zcGVjdFBpbGwuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHt0aXRsZX06PC9zdHJvbmc+ICR7c3VtbWFyeX1gO1xuICAgIHRoaXMuaW5zcGVjdFBpbGwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMuaW5zcGVjdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5pbnNwZWN0VGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMuaW5zcGVjdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmluc3BlY3RQaWxsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5pbnNwZWN0VGltZW91dCA9IG51bGw7XG4gICAgfSwgNTIwMCk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkNvbmNlcHRNb2RhbChjb25jZXB0SWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUU1tjb25jZXB0SWRdO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuICAgIHRoaXMuaXNNb2RhbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj4ke2NhcmQudGFnfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2NhcmQudGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7Y2FyZC5wbGFpbkV4cGxhbmF0aW9ufTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1yZWFsd29ybGRcIj5cbiAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIENvbm5lY3Rpb248L3N0cm9uZz5cbiAgICAgICAgJHtjYXJkLnJlYWxXb3JsZExpbmt9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tbW9kYWwtb2tcIiBzdHlsZT1cIm1pbi13aWR0aDoxNDBweDsgbWluLWhlaWdodDo0NnB4OyBmb250LXNpemU6MTZweDsgcGFkZGluZzoxMHB4IDIycHg7XCI+R290IEl0ITwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RhbC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5GaWVsZEd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMuaXNNb2RhbE9wZW4gPSB0cnVlO1xuICAgIGNvbnN0IGl0ZW1zID0gT2JqZWN0LnZhbHVlcyhDT05DRVBUUylcbiAgICAgIC5tYXAoXG4gICAgICAgIChjKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1pdGVtXCI+XG4gICAgICAgICAgPGg0PiR7Yy50aXRsZX08L2g0PlxuICAgICAgICAgIDxwPiR7Yy5wbGFpbkV4cGxhbmF0aW9ufTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGFnXCI+S1x1MjAxMzEyIE9uZS1IZWFsdGggR2xvc3Nhcnk8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+UmVnaW9uYWwgUGxhbm5lciBGaWVsZCBHdWlkZTwvaDI+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtbGlzdFwiPiR7aXRlbXN9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiYnRuLW1vZGFsLW9rXCIgc3R5bGU9XCJtaW4td2lkdGg6MTQwcHg7IG1pbi1oZWlnaHQ6NDZweDsgZm9udC1zaXplOjE2cHg7IHBhZGRpbmc6MTBweCAyMnB4O1wiPkJhY2sgdG8gTWFwPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGFsLW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3BlblZpY3RvcnlNb2RhbChzaW06IFJlZ2lvbmFsU2ltKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHNpbS5tZXRyaWNzO1xuICAgIHRoaXMuaXNNb2RhbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj5SZWdpb25hbCBIZWFsdGggTWlsZXN0b25lIENvbXBsZXRlPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlNwaWxsb3ZlciBTaGllbGQgQWNoaWV2ZWQhPC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICBBbWF6aW5nIE9uZS1IZWFsdGggcGxhbm5pbmchIFlvdSBjdXQgcmVnaW9uYWwgU3BpbGxvdmVyIFJpc2sgZnJvbSA5MCUgZG93biB0byA8c3Ryb25nPiR7bS5zcGlsbG92ZXJSaXNrfSU8L3N0cm9uZz4gd2hpbGUga2VlcGluZyBGb29kIFN1cHBseSBhbmQgV2lsZGxpZmUgSGVhbHRoIHRocml2aW5nLlxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cInZpY3Rvcnktc3RhdHNcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInYtc3RhdFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXQtbnVtXCI+JHttLnNwaWxsb3ZlclJpc2t9JTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXQtbGJsXCI+U3BpbGxvdmVyIFJpc2s8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidi1zdGF0LW51bVwiPiR7bS53aWxkbGlmZUhlYWx0aH0lPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInYtc3RhdC1sYmxcIj5XaWxkbGlmZSBIZWFsdGg8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidi1zdGF0LW51bVwiPiR7bS5zY29yZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidi1zdGF0LWxibFwiPk9uZS1IZWFsdGggU2NvcmU8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1yZWFsd29ybGRcIj5cbiAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIEltcGFjdDwvc3Ryb25nPlxuICAgICAgICBQcm90ZWN0aW5nIHdpbGRsaWZlIGNvcnJpZG9ycywgcmV0aXJpbmcgcm91dGluZSBmYXJtIGFudGliaW90aWNzIGluIGZhdm9yIG9mIHNhbml0YXRpb24gYW5kIHZhY2NpbmVzLCBhbmQgZnVuZGluZyBjb21tdW5pdHkgY2xpbmljcyB3b3JrIHRvZ2V0aGVyIHRvIHByZXZlbnQgZnV0dXJlIHBhbmRlbWljcyFcbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGlkPVwiYnRuLXZpY3Rvcnktc2FuZGJveFwiPktlZXAgRXhwbG9yaW5nPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiYnRuLXZpY3RvcnktcmVwbGF5XCIgc3R5bGU9XCJtaW4td2lkdGg6MTYwcHg7IG1pbi1oZWlnaHQ6NDZweDsgZm9udC1zaXplOjE2cHg7IHBhZGRpbmc6MTBweCAyMnB4O1wiPlBsYXkgQWdhaW48L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmljdG9yeS1zYW5kYm94Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKGZhbHNlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ29udGludWVTYW5kYm94KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LXJlcGxheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbChmYWxzZSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKG5vdGlmeSA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLmlzTW9kYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmIChub3RpZnkpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTW9kYWxDbG9zZWQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbm90aWZ5TWlsZXN0b25lKGlkOiBNaWxlc3RvbmVJZCk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IE1JTEVTVE9ORVMuZmluZCgobSkgPT4gbS5pZCA9PT0gaWQpO1xuICAgIGlmICghZGVmKSByZXR1cm47XG4gICAgdGhpcy5zaG93VG9hc3QoYFx1MjYwNSAke2RlZi50aXRsZX0hICgrJCR7ZGVmLnJld2FyZH0gR3JhbnQpYCwgMzQwMCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxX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
