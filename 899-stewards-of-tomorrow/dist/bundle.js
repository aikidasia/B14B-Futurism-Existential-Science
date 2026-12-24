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

  // ../tmp/pf-build-phaser-shim-02kRja/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-02kRja/phaser-global-shim.cjs"(exports, module) {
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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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
  var TRACKS = {
    bgm: "assets/audio/bgm_horizon.mp3",
    click: "assets/audio/click.wav",
    alloc_up: "assets/audio/alloc_up.wav",
    alloc_down: "assets/audio/alloc_down.wav",
    decade: "assets/audio/decade.wav",
    crisis: "assets/audio/crisis.wav",
    victory: "assets/audio/victory.wav",
    collapse: "assets/audio/collapse.wav"
  };
  var StewardAudio = class {
    mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: "stewards_tomorrow_muted",
      defaultSfxMinGapMs: 40
    });
    loaded = false;
    bgmStarted = false;
    async initAndUnlock() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(key) {
      if (!this.loaded) return;
      this.mgr.playSfx(key, { jitter: 0.04 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/data.ts
  var ERAS = [
    {
      index: 0,
      name: "Era I: The Awakening",
      startYear: 0,
      endYear: 100,
      theme: "Building foundations while recognizing slow-moving risks."
    },
    {
      index: 1,
      name: "Era II: The Great Transition",
      startYear: 100,
      endYear: 200,
      theme: "Shifting energy grids and restoring living soils."
    },
    {
      index: 2,
      name: "Era III: The Resilience Age",
      startYear: 200,
      endYear: 300,
      theme: "Scaling bio-dome ecosystems and global health shields."
    },
    {
      index: 3,
      name: "Era IV: The Planetary Horizon",
      startYear: 300,
      endYear: 400,
      theme: "Protecting deep-future generations from rare global shocks."
    },
    {
      index: 4,
      name: "Era V: The Golden Century",
      startYear: 400,
      endYear: 500,
      theme: "Sustaining thriving families and a safe horizon to Year 500."
    }
  ];
  var PILLARS = [
    {
      id: "poverty",
      name: "Poverty Alleviation",
      category: "today",
      shortDesc: "Food, housing & opportunity today. Boosts Public Trust & future budget.",
      spriteKey: "community_hub"
    },
    {
      id: "healthcare",
      name: "Healthcare & Clinics",
      category: "today",
      shortDesc: "Protects families, lowers Worker Strain & slows Antibiotic Resistance.",
      spriteKey: "community_hub"
    },
    {
      id: "cleanEnergy",
      name: "Clean Energy Grid",
      category: "future",
      shortDesc: "Solar & wind spires that slow and reverse Climate Tipping Points.",
      spriteKey: "clean_energy",
      conceptId: "climate_tipping"
    },
    {
      id: "pandemicReadiness",
      name: "Pandemic Readiness",
      category: "future",
      shortDesc: "Vaccines & bio-labs that combat Antibiotic Resistance & outbreaks.",
      spriteKey: "research_lab",
      conceptId: "antibiotic_resistance"
    },
    {
      id: "bioDomes",
      name: "Bio-Dome Agriculture",
      category: "future",
      shortDesc: "Closed-loop farms that heal Soil Depletion & shield against droughts.",
      spriteKey: "bio_dome",
      conceptId: "soil_depletion"
    },
    {
      id: "planetaryDefense",
      name: "Planetary Defense",
      category: "future",
      shortDesc: "Orbital sensors & global shields for rare century-scale threats.",
      spriteKey: "planetary_defense",
      conceptId: "planetary_defense"
    }
  ];
  var THREATS = [
    {
      id: "soilDepletion",
      name: "Soil Depletion",
      shortDesc: "Topsoil loss threatens global harvests.",
      conceptId: "soil_depletion",
      color: "#f59e0b"
    },
    {
      id: "antibioticResistance",
      name: "Antibiotic Resistance",
      shortDesc: "Bacteria evolving past everyday medicines.",
      conceptId: "antibiotic_resistance",
      color: "#c084fc"
    },
    {
      id: "climateTipping",
      name: "Climate Tipping Points",
      shortDesc: "Warming loops that trigger extreme weather.",
      conceptId: "climate_tipping",
      color: "#fb7185"
    }
  ];
  var CONCEPTS = {
    soil_depletion: {
      id: "soil_depletion",
      title: "Soil Depletion",
      kicker: "Slow-Moving Threat Explained",
      plainExplanation: "Healthy soil is alive with nutrients and microbes that grow our food. When land is over-farmed without rest or restoration, soil loses its nutrients and turns to dust over decades.",
      inGameTip: "Invest in Bio-Dome Agriculture to heal Soil Depletion and unlock reserve harvests during Mega Droughts.",
      realWorldConnection: "Real-life farmers protect topsoil through crop rotation, composting, cover crops, and precision watering\u2014ensuring future generations can still grow healthy food."
    },
    antibiotic_resistance: {
      id: "antibiotic_resistance",
      title: "Antibiotic Resistance",
      kicker: "Slow-Moving Threat Explained",
      plainExplanation: 'Antibiotics are medicines that fight bacterial infections. When they are overused or not researched further, bacteria adapt and become "superbugs" that ordinary medicine can no longer stop.',
      inGameTip: "Fund Healthcare & Clinics alongside Pandemic Readiness to keep Antibiotic Resistance low and protect Public Trust.",
      realWorldConnection: "In everyday life, finishing prescribed medicine courses, washing hands, and funding medical research help keep life-saving antibiotics effective for everyone."
    },
    climate_tipping: {
      id: "climate_tipping",
      title: "Climate Tipping Points",
      kicker: "Slow-Moving Threat Explained",
      plainExplanation: "Earth\u2019s climate is like a balanced seesaw. If heat builds up too far, melting ice and dry forests can speed up warming on their own\u2014making droughts and storms much harder to stop.",
      inGameTip: "Steady funding in Clean Energy Grid lowers Climate Tipping Points and reduces the chance of severe weather crises.",
      realWorldConnection: "Transitioning to solar, wind, battery storage, and energy-efficient homes reduces greenhouse gases and keeps our planet stable for kids growing up a century from now."
    },
    mega_drought: {
      id: "mega_drought",
      title: "Mega Drought & Food Resilience",
      kicker: "Sudden Crisis Explained",
      plainExplanation: "A Mega Drought is a severe multi-year dry spell that dries up rivers and causes regional harvests to fail. Even short-term budgets suddenly face urgent food shortages.",
      inGameTip: "When a Mega Drought strikes, you may have to weigh Worker Strain against Emergency Loans\u2014unless you built Bio-Dome Agriculture early!",
      realWorldConnection: "Cities prepare for droughts by building water recycling plants, drought-tolerant crops, and emergency food reserves before dry years arrive."
    },
    worker_strain: {
      id: "worker_strain",
      title: "Worker Strain & Burnout",
      kicker: "Civic Concept Explained",
      plainExplanation: "Asking farmers, nurses, and engineers to work nonstop overtime can solve an emergency today, but exhausted workers get sick and lose trust in leadership.",
      inGameTip: "High Worker Strain reduces Public Trust each decade. Invest in Healthcare & Clinics or choose relief policies to let communities recover.",
      realWorldConnection: "Healthy workplaces balance productivity with rest, fair pay, and safety\u2014because burned-out teams cannot sustain long-term progress."
    },
    emergency_loans: {
      id: "emergency_loans",
      title: "Emergency Loans & Interest",
      kicker: "Financial Literacy Explained",
      plainExplanation: "Borrowing money gives you extra budget right away during a crisis, but you must pay it back over future decades\u2014plus extra interest on top of what you borrowed.",
      inGameTip: "Emergency Loans boost your budget immediately, but subtract repayment points from your next several decades. Use them wisely!",
      realWorldConnection: "Whether it is a family loan or a national budget, understanding interest helps you decide when borrowing is a smart bridge versus when it creates heavy future debt."
    },
    planetary_defense: {
      id: "planetary_defense",
      title: "Planetary Defense & Longtermism",
      kicker: "Deep-Future Safety Explained",
      plainExplanation: "Some rare events\u2014like large asteroids or solar storms\u2014might only happen once in centuries, yet they could threaten all of civilization if nobody prepares ahead of time.",
      inGameTip: "Investing in Planetary Defense builds your Future Safety score and shields Earth during late-century deep-space events.",
      realWorldConnection: "Real space agencies track near-Earth asteroids and test deflection missions decades in advance\u2014a classic example of caring for people not yet born."
    }
  };
  var TUTORIAL_STEPS = [
    {
      step: 0,
      title: "Welcome, Steward of Tomorrow!",
      body: "Your mission is to guide humanity from Year 0 to Year 500. Keep Public Trust above 0% and prevent all 3 Slow-Moving Threats from reaching 100%.",
      targetSelector: "#top-hud"
    },
    {
      step: 1,
      title: "1. Care for Today\u2019s Families",
      body: "Use the + and \u2212 buttons under Today\u2019s Urgent Needs to fund Poverty Alleviation and Healthcare. Neglecting today\u2019s needs quickly erodes Public Trust!",
      targetSelector: "#panel-today"
    },
    {
      step: 2,
      title: "2. Protect Future Centuries",
      body: "Invest your remaining budget in Long-Horizon Investments (Clean Energy, Bio-Domes, Pandemic Readiness, Planetary Defense) to stop slow-moving threats from compounding.",
      targetSelector: "#panel-future"
    },
    {
      step: 3,
      title: "3. Advance Through the Centuries",
      body: 'When your budget is set, click "Advance Decade (+10 Yrs)" to watch your civilization grow along the sunrise horizon and face new historical milestones!',
      targetSelector: "#btn-advance"
    }
  ];
  var CRISES = {
    mega_drought: {
      id: "mega_drought",
      title: "Continental Mega Drought",
      kicker: "Sudden Environmental Crisis",
      description: "Five straight years without rain have parched major river valleys, triggering regional agricultural collapse. Families need food relief immediately!",
      conceptId: "mega_drought",
      choices: [
        {
          id: "overtime",
          title: "Push Emergency Harvest Overtime",
          description: "Mobilize every farm and logistics worker on double shifts to stretch remaining grain supplies without borrowing.",
          effectsSummary: "+25 Worker Strain \u2022 -6 Public Trust \u2022 +4 Soil Depletion",
          apply: (s) => {
            s.workerStrain = Math.min(100, s.workerStrain + 25);
            s.publicTrust = Math.max(0, s.publicTrust - 6);
            s.threats.soilDepletion = Math.min(100, s.threats.soilDepletion + 4);
            return "Workers pulled double shifts to avert famine, leaving communities exhausted.";
          }
        },
        {
          id: "loan",
          title: "Take Emergency Relief Loan",
          description: "Borrow global reserve funds to import food and water desalination kits right away, paying back principal + interest over 4 decades.",
          effectsSummary: "+6 Immediate Bonus Budget \u2022 -2 Budget/decade (4 decades) \u2022 +4 Public Trust",
          apply: (s) => {
            s.bonusBudget += 6;
            s.publicTrust = Math.min(100, s.publicTrust + 4);
            s.loans.push({
              id: `loan_${s.year}`,
              label: "Drought Relief Bond",
              paymentPerDecade: 2,
              decadesRemaining: 4
            });
            return "Emergency food relief stabilized families, though loan repayments will weigh on future budgets.";
          }
        },
        {
          id: "biodome_reserve",
          title: "Open Bio-Dome Agricultural Reserves",
          description: "Channel surplus water-recycled crops from your Bio-Dome network directly to drought-stricken regions.",
          effectsSummary: "Requires Bio-Dome Level 4+ \u2022 +8 Public Trust \u2022 -6 Soil Depletion",
          requiresPillar: { id: "bioDomes", minLevel: 4 },
          apply: (s) => {
            s.publicTrust = Math.min(100, s.publicTrust + 8);
            s.threats.soilDepletion = Math.max(0, s.threats.soilDepletion - 6);
            s.workerStrain = Math.max(0, s.workerStrain - 8);
            return "Your early Bio-Dome investments saved millions from famine with zero debt!";
          }
        }
      ]
    },
    superbug_outbreak: {
      id: "superbug_outbreak",
      title: "Resistant Superbug Wave",
      kicker: "Public Health Alert",
      description: "Hospitals report a fast-spreading infection that resists standard antibiotics. Clinics are overwhelmed and families are anxious.",
      conceptId: "antibiotic_resistance",
      choices: [
        {
          id: "clinic_overtime",
          title: "Stretch Hospital Staff & Ration Care",
          description: "Keep costs down by extending clinic hours while labs race for a new compound.",
          effectsSummary: "+22 Worker Strain \u2022 -7 Public Trust \u2022 +5 Antibiotic Resistance",
          apply: (s) => {
            s.workerStrain = Math.min(100, s.workerStrain + 22);
            s.publicTrust = Math.max(0, s.publicTrust - 7);
            s.threats.antibioticResistance = Math.min(100, s.threats.antibioticResistance + 5);
            return "Nurses held the line through grueling shifts, raising burnout across clinics.";
          }
        },
        {
          id: "emergency_grant",
          title: "Issue Bio-Research Emergency Bond",
          description: "Borrow funds to fast-track new antimicrobials and mobile clinics nationwide.",
          effectsSummary: "+4 Bonus Budget \u2022 -2 Budget/decade (3 decades) \u2022 -8 Antibiotic Resistance",
          apply: (s) => {
            s.bonusBudget += 4;
            s.threats.antibioticResistance = Math.max(0, s.threats.antibioticResistance - 8);
            s.loans.push({
              id: `loan_${s.year}`,
              label: "Health Research Bond",
              paymentPerDecade: 2,
              decadesRemaining: 3
            });
            return "Emergency research funding halted the superbug wave at the cost of multi-decade debt.";
          }
        },
        {
          id: "rapid_vaccine",
          title: "Deploy Rapid Pandemic Shield",
          description: "Activate pre-built vaccine platforms from your Pandemic Readiness labs.",
          effectsSummary: "Requires Pandemic Readiness Level 5+ \u2022 -12 Antibiotic Resistance \u2022 +7 Trust",
          requiresPillar: { id: "pandemicReadiness", minLevel: 5 },
          apply: (s) => {
            s.threats.antibioticResistance = Math.max(0, s.threats.antibioticResistance - 12);
            s.publicTrust = Math.min(100, s.publicTrust + 7);
            return "Preparedness labs deployed targeted treatments within weeks\u2014a triumph of foresight!";
          }
        }
      ]
    },
    heatwave_grid: {
      id: "heatwave_grid",
      title: "Record Heatwave & Grid Strain",
      kicker: "Climate Stress Event",
      description: "Sustained summer temperatures push power grids to their limit as millions of homes run cooling systems nonstop.",
      conceptId: "climate_tipping",
      choices: [
        {
          id: "fossil_backup",
          title: "Fire Up Emergency Coal Peakers",
          description: "Keep lights on immediately using legacy high-carbon backup plants.",
          effectsSummary: "+4 Public Trust \u2022 +10 Climate Tipping Points",
          apply: (s) => {
            s.publicTrust = Math.min(100, s.publicTrust + 4);
            s.threats.climateTipping = Math.min(100, s.threats.climateTipping + 10);
            return "Legacy backup plants prevented blackouts today, but pushed the climate closer to tipping.";
          }
        },
        {
          id: "rolling_conservation",
          title: "Community Cooling Centers & Rationing",
          description: "Coordinate neighborhood cooling hubs and temporary industrial slowdowns.",
          effectsSummary: "-5 Public Trust \u2022 +10 Worker Strain \u2022 +2 Climate Tipping",
          apply: (s) => {
            s.publicTrust = Math.max(0, s.publicTrust - 5);
            s.workerStrain = Math.min(100, s.workerStrain + 10);
            s.threats.climateTipping = Math.min(100, s.threats.climateTipping + 2);
            return "Neighborhood cooling centers kept emissions low, though citizens felt the strain.";
          }
        },
        {
          id: "clean_microgrid",
          title: "Balance Load with Clean Battery Spires",
          description: "Use your Clean Energy Grid\u2019s stored solar-wind reserves to cool every city cleanly.",
          effectsSummary: "Requires Clean Energy Level 6+ \u2022 +6 Public Trust \u2022 -6 Climate Tipping",
          requiresPillar: { id: "cleanEnergy", minLevel: 6 },
          apply: (s) => {
            s.publicTrust = Math.min(100, s.publicTrust + 6);
            s.threats.climateTipping = Math.max(0, s.threats.climateTipping - 6);
            return "Clean microgrids absorbed the heatwave seamlessly\u2014zero blackouts and falling emissions!";
          }
        }
      ]
    },
    asteroid_near_miss: {
      id: "asteroid_near_miss",
      title: "Deep-Space Asteroid Trajectory",
      kicker: "Planetary Horizon Alert",
      description: "Observatories detect a kilometer-wide asteroid on a close orbital crossing! Acting early makes deflection safe and inexpensive.",
      conceptId: "planetary_defense",
      choices: [
        {
          id: "crash_program",
          title: "Emergency Crash-Deflection Loan",
          description: "Borrow heavily to assemble an emergency kinetic interceptor mission.",
          effectsSummary: "-3 Budget/decade (4 decades) \u2022 +6 Future Safety",
          apply: (s) => {
            s.loans.push({
              id: `loan_${s.year}`,
              label: "Orbital Interceptor Loan",
              paymentPerDecade: 3,
              decadesRemaining: 4
            });
            s.publicTrust = Math.min(100, s.publicTrust + 3);
            return "The rushed interceptor nudged the asteroid safely past Earth, leaving heavy debt.";
          }
        },
        {
          id: "orbital_shield",
          title: "Launch Planned Gravity Tractor",
          description: "Use your existing Planetary Defense array to gently steer the asteroid years ahead.",
          effectsSummary: "Requires Planetary Defense Level 4+ \u2022 +10 Public Trust \u2022 +4 Bonus Budget",
          requiresPillar: { id: "planetaryDefense", minLevel: 4 },
          apply: (s) => {
            s.publicTrust = Math.min(100, s.publicTrust + 10);
            s.bonusBudget += 4;
            return "Your Planetary Defense array deflected the asteroid effortlessly, inspiring global unity!";
          }
        },
        {
          id: "wait_and_hope",
          title: "Delay Action to Next Decade",
          description: "Hope orbital drift carries it clear without spending funds now.",
          effectsSummary: "-14 Public Trust \u2022 High Risk of Regional Shock",
          apply: (s) => {
            s.publicTrust = Math.max(0, s.publicTrust - 14);
            s.threats.climateTipping = Math.min(100, s.threats.climateTipping + 8);
            return "A fragment airburst rattled coastlines and shook global confidence in leadership.";
          }
        }
      ]
    },
    civic_breakthrough: {
      id: "civic_breakthrough",
      title: "Youth Innovation Summit",
      kicker: "Inspiring Milestone",
      description: "Students and engineers across your cities propose a century-spanning civic fellowship. Where should their energy focus?",
      choices: [
        {
          id: "community_coops",
          title: "Neighborhood Food & Care Co-ops",
          description: "Empower local families directly and relieve tired healthcare and farm workers.",
          effectsSummary: "+10 Public Trust \u2022 -15 Worker Strain",
          apply: (s) => {
            s.publicTrust = Math.min(100, s.publicTrust + 10);
            s.workerStrain = Math.max(0, s.workerStrain - 15);
            return "Local co-ops lifted spirits and gave exhausted communities room to breathe.";
          }
        },
        {
          id: "future_labs",
          title: "Open-Source Horizon Labs",
          description: "Share clean energy, soil biology, and medical discoveries freely worldwide.",
          effectsSummary: "-6 to All 3 Slow-Moving Threats \u2022 +4 Public Trust",
          apply: (s) => {
            s.threats.soilDepletion = Math.max(0, s.threats.soilDepletion - 6);
            s.threats.antibioticResistance = Math.max(0, s.threats.antibioticResistance - 6);
            s.threats.climateTipping = Math.max(0, s.threats.climateTipping - 6);
            s.publicTrust = Math.min(100, s.publicTrust + 4);
            return "Open-source breakthroughs pushed back every slow-moving global threat!";
          }
        }
      ]
    }
  };

  // src/scenes/HorizonScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var HorizonScene = class extends import_phaser.default.Scene {
    bg;
    arcGraphics;
    moteGraphics;
    hazeOverlay;
    pulseCircle;
    landmarks = [
      {
        key: "clean_energy",
        pillarId: "cleanEnergy",
        label: "Clean Energy Grid",
        relX: 0.31,
        relY: 0.68,
        baseScale: 0.44,
        bobPhase: 0.2
      },
      {
        key: "bio_dome",
        pillarId: "bioDomes",
        label: "Bio-Dome Agriculture",
        relX: 0.405,
        relY: 0.71,
        baseScale: 0.46,
        bobPhase: 1.4
      },
      {
        key: "community_hub",
        pillarId: "poverty",
        label: "Community & Healthcare Hub",
        relX: 0.5,
        relY: 0.73,
        baseScale: 0.48,
        bobPhase: 2.3
      },
      {
        key: "research_lab",
        pillarId: "pandemicReadiness",
        label: "Pandemic Bio-Research Lab",
        relX: 0.595,
        relY: 0.7,
        baseScale: 0.45,
        bobPhase: 3.1
      },
      {
        key: "planetary_defense",
        pillarId: "planetaryDefense",
        label: "Planetary Defense Array",
        relX: 0.69,
        relY: 0.67,
        baseScale: 0.44,
        bobPhase: 4.5
      }
    ];
    motes = [];
    simSnapshot = null;
    elapsed = 0;
    pulseProgress = 1;
    onLandmarkClick;
    onReady;
    constructor() {
      super({ key: "HorizonScene" });
    }
    setCallbacks(callbacks) {
      this.onLandmarkClick = callbacks.onLandmarkClick;
      this.onReady = callbacks.onReady;
    }
    preload() {
      this.load.image("sunrise_horizon", "assets/backgrounds/sunrise_horizon.png");
      this.load.image("clean_energy", "assets/sprites/clean_energy.png");
      this.load.image("bio_dome", "assets/sprites/bio_dome.png");
      this.load.image("community_hub", "assets/sprites/community_hub.png");
      this.load.image("research_lab", "assets/sprites/research_lab.png");
      this.load.image("planetary_defense", "assets/sprites/planetary_defense.png");
    }
    create() {
      this.elapsed = 0;
      this.pulseProgress = 1;
      this.bg = this.add.image(0, 0, "sunrise_horizon").setOrigin(0.5, 0.5).setDepth(0);
      this.arcGraphics = this.add.graphics().setDepth(2);
      this.moteGraphics = this.add.graphics().setDepth(4);
      this.hazeOverlay = this.add.rectangle(0, 0, 100, 100, 16739146, 0).setOrigin(0, 0).setDepth(5);
      this.pulseCircle = this.add.arc(0, 0, 40, 0, 360, false, 16172115, 0).setStrokeStyle(4, 16639656, 0).setDepth(3);
      for (const slot of this.landmarks) {
        slot.glow = this.add.arc(0, 0, 38, 0, 360, false, 16172115, 0.16).setDepth(5);
        slot.sprite = this.add.image(0, 0, slot.key).setOrigin(0.5, 0.85).setDepth(6).setInteractive({ useHandCursor: true });
        slot.sprite.on("pointerdown", () => {
          this.onLandmarkClick?.(slot.pillarId);
        });
      }
      this.motes = [];
      for (let i = 0; i < 36; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random() * 0.85,
          vx: (Math.random() - 0.5) * 0.012,
          vy: -8e-3 - Math.random() * 0.014,
          radius: 1.5 + Math.random() * 2.8,
          alpha: 0.2 + Math.random() * 0.55,
          color: i % 3 === 0 ? 16639656 : i % 3 === 1 ? 3003583 : 16752519
        });
      }
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      if (this.simSnapshot) {
        this.syncState(this.simSnapshot);
      }
      this.onReady?.();
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      if (!this.bg || !this.hazeOverlay) return;
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      const cover = Math.max(scaleX, scaleY);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(cover);
      this.hazeOverlay.setPosition(0, 0).setSize(w, h);
      const minDim = Math.min(w, h);
      const isNarrow = w < 720;
      const responsiveFactor = Math.max(0.42, Math.min(1.05, minDim / 720));
      for (let i = 0; i < this.landmarks.length; i++) {
        const slot = this.landmarks[i];
        const rx = isNarrow ? 0.14 + i * 0.18 : slot.relX;
        const ry = isNarrow ? 0.52 + i % 2 * 0.06 : slot.relY;
        const sx = w * rx;
        const sy = h * ry;
        const investLevel = this.getSlotInvestment(slot);
        const growthScale = 0.72 + Math.min(0.48, investLevel * 0.032);
        const finalScale = slot.baseScale * responsiveFactor * growthScale;
        slot.sprite?.setPosition(sx, sy).setScale(finalScale);
        slot.glow?.setPosition(sx, sy - 14 * responsiveFactor).setScale(finalScale * 1.45);
      }
    }
    getSlotInvestment(slot) {
      if (!this.simSnapshot) return 2;
      if (slot.pillarId === "poverty") {
        return (this.simSnapshot.cumulativeInvest.poverty + this.simSnapshot.cumulativeInvest.healthcare + this.simSnapshot.allocations.poverty + this.simSnapshot.allocations.healthcare) * 0.5;
      }
      return this.simSnapshot.cumulativeInvest[slot.pillarId] + this.simSnapshot.allocations[slot.pillarId];
    }
    syncState(state) {
      this.simSnapshot = state;
      if (!this.sys || !this.scene?.isActive()) return;
      this.layout(this.scale.width, this.scale.height);
      for (const slot of this.landmarks) {
        if (!slot.sprite || !slot.glow) continue;
        const activeAlloc = slot.pillarId === "poverty" ? state.allocations.poverty + state.allocations.healthcare : state.allocations[slot.pillarId];
        const alpha = activeAlloc > 0 ? 1 : 0.72;
        slot.sprite.setAlpha(alpha);
        slot.glow.setFillStyle(activeAlloc > 0 ? 16172115 : 8246268, activeAlloc > 0 ? 0.24 : 0.08);
      }
      if (this.hazeOverlay) {
        const avgThreat = (state.threats.soilDepletion + state.threats.antibioticResistance + state.threats.climateTipping) / 3;
        const droughtBoost = state.activeCrisisId === "mega_drought" ? 0.16 : 0;
        const hazeAlpha = Math.max(0, (avgThreat - 38) / 100 * 0.32) + droughtBoost;
        const hazeColor = state.activeCrisisId === "mega_drought" || state.threats.soilDepletion > 55 ? 14251782 : 14753096;
        this.hazeOverlay.setFillStyle(hazeColor, Math.min(0.32, hazeAlpha));
      }
    }
    triggerDecadeSweep() {
      this.pulseProgress = 0;
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      this.drawCenturyBands(w, h);
      this.updateMotes(w, h, dt);
      this.updatePulse(w, h, dt);
      for (const slot of this.landmarks) {
        if (slot.glow) {
          const pulse = 1 + Math.sin(this.elapsed * 2.1 + slot.bobPhase) * 0.08;
          slot.glow.setAlpha(0.14 + Math.sin(this.elapsed * 2.1 + slot.bobPhase) * 0.06);
          slot.glow.setScale(slot.glow.scaleX * 0.96 + pulse * 0.04);
        }
      }
    }
    drawCenturyBands(w, h) {
      if (!this.arcGraphics) return;
      const g = this.arcGraphics;
      g.clear();
      const cx = w * 0.5;
      const cy = h * 0.68;
      const baseRadius = Math.min(w, h) * 0.26;
      const progress = this.simSnapshot ? this.simSnapshot.year / 500 : 0.15;
      const bandColors = [3886272, 3003583, 16172115, 16747586, 16739146];
      for (let i = 0; i < 5; i++) {
        const r = baseRadius + i * (Math.min(w, h) * 0.085);
        const eraStart = i * 0.2;
        const eraFill = Math.max(0, Math.min(1, (progress - eraStart) / 0.2));
        g.lineStyle(3, bandColors[i], 0.14);
        g.beginPath();
        g.arc(cx, cy, r, Math.PI, Math.PI * 2, false);
        g.strokePath();
        if (eraFill > 0) {
          const glowAlpha = 0.38 + Math.sin(this.elapsed * 1.8 + i) * 0.1;
          g.lineStyle(5, bandColors[i], glowAlpha);
          g.beginPath();
          g.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * eraFill, false);
          g.strokePath();
        }
      }
    }
    updateMotes(w, h, dt) {
      if (!this.moteGraphics) return;
      const g = this.moteGraphics;
      g.clear();
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -0.02) {
          m.y = 0.85;
          m.x = Math.random();
        }
        if (m.x < 0) m.x = 1;
        if (m.x > 1) m.x = 0;
        const twinkle = m.alpha * (0.65 + 0.35 * Math.sin(this.elapsed * 2.4 + m.x * 18));
        g.fillStyle(m.color, twinkle);
        g.fillCircle(m.x * w, m.y * h, m.radius);
      }
    }
    updatePulse(w, h, dt) {
      if (!this.pulseCircle) return;
      if (this.pulseProgress < 1) {
        this.pulseProgress = Math.min(1, this.pulseProgress + dt * 1.35);
        const maxR = Math.hypot(w, h) * 0.6;
        const r = 30 + this.pulseProgress * maxR;
        const alpha = (1 - this.pulseProgress) * 0.65;
        this.pulseCircle.setPosition(w * 0.5, h * 0.66).setRadius(r).setStrokeStyle(5, 16639656, alpha);
      } else {
        this.pulseCircle.setStrokeStyle(0, 16639656, 0);
      }
    }
  };

  // src/sim.ts
  var MAX_YEAR = 500;
  var YEARS_PER_DECADE = 10;
  var MAX_PILLAR_ALLOC = 5;
  function createInitialState(skipTutorial = false) {
    const state = {
      screen: "title",
      year: 0,
      decade: 0,
      eraIndex: 0,
      baseBudget: 10,
      bonusBudget: 0,
      allocations: {
        poverty: 2,
        healthcare: 2,
        cleanEnergy: 2,
        pandemicReadiness: 1,
        bioDomes: 2,
        planetaryDefense: 1
      },
      cumulativeInvest: {
        poverty: 0,
        healthcare: 0,
        cleanEnergy: 0,
        pandemicReadiness: 0,
        bioDomes: 0,
        planetaryDefense: 0
      },
      publicTrust: 74,
      futureSafety: 68,
      workerStrain: 10,
      threats: {
        soilDepletion: 22,
        antibioticResistance: 18,
        climateTipping: 24
      },
      loans: [],
      score: 0,
      lastDecadeSummary: "Year 0: Balance today\u2019s families with the centuries ahead.",
      seenConcepts: [],
      seenCrises: [],
      pendingConcepts: [],
      activeCrisisId: null,
      tutorialStep: skipTutorial ? -1 : 0,
      collapseReason: null,
      legacyTitle: null
    };
    recomputeDerived(state);
    return state;
  }
  function getLoanPaymentTotal(state) {
    return state.loans.reduce((sum, l) => sum + l.paymentPerDecade, 0);
  }
  function getAvailableBudget(state) {
    const prosperityBonus = state.publicTrust >= 75 ? 2 : state.publicTrust >= 50 ? 1 : 0;
    const eraScale = Math.floor(state.eraIndex * 0.5);
    const debtDrag = getLoanPaymentTotal(state);
    return Math.max(4, state.baseBudget + prosperityBonus + eraScale + state.bonusBudget - debtDrag);
  }
  function getAllocatedTotal(state) {
    return Object.values(state.allocations).reduce((a, b) => a + b, 0);
  }
  function getBudgetRemaining(state) {
    return getAvailableBudget(state) - getAllocatedTotal(state);
  }
  function clampAllocationsToBudget(state) {
    const maxB = getAvailableBudget(state);
    let total = getAllocatedTotal(state);
    const order = [
      "planetaryDefense",
      "pandemicReadiness",
      "bioDomes",
      "cleanEnergy",
      "healthcare",
      "poverty"
    ];
    while (total > maxB) {
      let reduced = false;
      for (const id of order) {
        if (state.allocations[id] > 0 && total > maxB) {
          state.allocations[id] -= 1;
          total -= 1;
          reduced = true;
        }
      }
      if (!reduced) break;
    }
  }
  function recomputeDerived(state) {
    const avgThreat = (state.threats.soilDepletion + state.threats.antibioticResistance + state.threats.climateTipping) / 3;
    const defenseBonus = Math.min(18, state.cumulativeInvest.planetaryDefense * 1.1);
    const ecoBonus = Math.min(12, (state.cumulativeInvest.cleanEnergy + state.cumulativeInvest.bioDomes) * 0.35);
    state.futureSafety = Math.round(
      Math.max(0, Math.min(100, 100 - avgThreat * 1.05 + defenseBonus * 0.45 + ecoBonus * 0.35))
    );
    state.eraIndex = Math.min(ERAS.length - 1, Math.floor(state.year / 100));
    state.score = Math.round(
      state.year * 2 + state.publicTrust * 4 + state.futureSafety * 5 - state.workerStrain * 1.5 - getLoanPaymentTotal(state) * 15
    );
  }
  function queueConceptIfNew(state, conceptId) {
    if (!CONCEPTS[conceptId]) return;
    if (!state.seenConcepts.includes(conceptId) && !state.pendingConcepts.includes(conceptId)) {
      state.pendingConcepts.push(conceptId);
    }
  }
  function setPillarAllocation(state, id, nextValue) {
    const clamped = Math.max(0, Math.min(MAX_PILLAR_ALLOC, Math.round(nextValue)));
    const current = state.allocations[id];
    const delta = clamped - current;
    if (delta === 0) return false;
    if (delta > 0 && delta > getBudgetRemaining(state)) return false;
    state.allocations[id] = clamped;
    return true;
  }
  function applyBalancedPreset(state) {
    const keys = [
      "poverty",
      "healthcare",
      "cleanEnergy",
      "bioDomes",
      "pandemicReadiness",
      "planetaryDefense"
    ];
    for (const k of keys) state.allocations[k] = 0;
    let rem = getAvailableBudget(state);
    let i = 0;
    while (rem > 0) {
      const k = keys[i % keys.length];
      if (state.allocations[k] < MAX_PILLAR_ALLOC) {
        state.allocations[k] += 1;
        rem -= 1;
      } else if (keys.every((p) => state.allocations[p] >= MAX_PILLAR_ALLOC)) {
        break;
      }
      i += 1;
    }
  }
  function resolveDecade(state) {
    if (state.screen !== "playing" || state.activeCrisisId) {
      return { triggeredCrisis: null, newEra: false };
    }
    const prevEra = state.eraIndex;
    const a = state.allocations;
    Object.keys(a).forEach((k) => {
      state.cumulativeInvest[k] += a[k];
    });
    state.bonusBudget = 0;
    state.loans = state.loans.map((loan) => ({ ...loan, decadesRemaining: loan.decadesRemaining - 1 })).filter((loan) => loan.decadesRemaining > 0);
    state.decade += 1;
    state.year = Math.min(MAX_YEAR, state.decade * YEARS_PER_DECADE);
    let trustDelta = 0;
    trustDelta += (a.poverty - 1.7) * 3.4;
    trustDelta += (a.healthcare - 1.5) * 2.8;
    let strainDelta = -6 - a.healthcare * 2.5 + (a.poverty === 0 ? 6 : 0);
    if (state.threats.climateTipping >= 60) strainDelta += 4;
    state.workerStrain = Math.round(Math.max(0, Math.min(100, state.workerStrain + strainDelta)));
    if (state.workerStrain >= 35) {
      trustDelta -= Math.round((state.workerStrain - 30) * 0.22);
      queueConceptIfNew(state, "worker_strain");
    }
    const maxThreat = Math.max(
      state.threats.soilDepletion,
      state.threats.antibioticResistance,
      state.threats.climateTipping
    );
    if (maxThreat >= 65) {
      trustDelta -= 4;
    }
    state.publicTrust = Math.round(Math.max(0, Math.min(100, state.publicTrust + trustDelta)));
    const eraPressure = 1 + state.eraIndex * 0.22;
    const updateThreat = (id, mitigation, baseGrowth) => {
      const current = state.threats[id];
      const compound = current > 45 ? (current - 45) * 0.09 : 0;
      const delta = baseGrowth * eraPressure + compound - mitigation;
      state.threats[id] = Math.round(Math.max(0, Math.min(100, current + delta)));
    };
    updateThreat("soilDepletion", a.bioDomes * 3.4 + (a.poverty > 0 ? 0.5 : 0), 4.6);
    updateThreat(
      "antibioticResistance",
      a.pandemicReadiness * 3.3 + a.healthcare * 1.4,
      4.5
    );
    updateThreat("climateTipping", a.cleanEnergy * 3.5 + a.bioDomes * 0.6, 5.1);
    if (state.threats.soilDepletion >= 35) queueConceptIfNew(state, "soil_depletion");
    if (state.threats.climateTipping >= 35) queueConceptIfNew(state, "climate_tipping");
    if (state.threats.antibioticResistance >= 32) queueConceptIfNew(state, "antibiotic_resistance");
    if (state.year >= 120) queueConceptIfNew(state, "planetary_defense");
    recomputeDerived(state);
    clampAllocationsToBudget(state);
    const parts = [];
    if (trustDelta >= 3) parts.push("Public Trust rose");
    else if (trustDelta <= -4) parts.push("Public Trust slipped");
    if (a.cleanEnergy >= 3 || a.bioDomes >= 3) parts.push("horizon infrastructure expanded");
    if (state.loans.length > 0) parts.push(`loan payments active (-${getLoanPaymentTotal(state)} budget)`);
    state.lastDecadeSummary = parts.length > 0 ? `Year ${state.year}: ${parts.join(", ")}.` : `Year ${state.year}: Steady stewardship across the horizon.`;
    if (state.publicTrust <= 0) {
      state.screen = "gameover";
      state.collapseReason = "Public Trust fell to 0%. When immediate family needs go unmet for too long, communities lose faith in long-term plans.";
      return { triggeredCrisis: null, newEra: false };
    }
    const collapsedThreat = Object.keys(state.threats).find(
      (t) => state.threats[t] >= 100
    );
    if (collapsedThreat) {
      state.screen = "gameover";
      const names = {
        soilDepletion: "Soil Depletion reached 100%, triggering irreversible global harvest collapse.",
        antibioticResistance: "Antibiotic Resistance reached 100%, leaving everyday infections untreatable.",
        climateTipping: "Climate Tipping Points reached 100%, locking Earth into runaway extreme weather."
      };
      state.collapseReason = names[collapsedThreat];
      return { triggeredCrisis: null, newEra: false };
    }
    if (state.year >= MAX_YEAR) {
      state.screen = "victory";
      const avgHealth = (state.publicTrust + state.futureSafety) / 2;
      if (avgHealth >= 80) state.legacyTitle = "Radiant Ancestor";
      else if (avgHealth >= 62) state.legacyTitle = "Steadfast Horizon Steward";
      else state.legacyTitle = "Resilient Survivor";
      return { triggeredCrisis: null, newEra: false };
    }
    let triggeredCrisis = null;
    if (state.year === 40 && !state.seenCrises.includes("mega_drought")) {
      triggeredCrisis = "mega_drought";
    } else if (state.year >= 90 && !state.seenCrises.includes("superbug_outbreak") && (state.threats.antibioticResistance >= 34 || state.year === 110)) {
      triggeredCrisis = "superbug_outbreak";
    } else if (state.year >= 160 && !state.seenCrises.includes("heatwave_grid") && (state.threats.climateTipping >= 35 || state.year === 180)) {
      triggeredCrisis = "heatwave_grid";
    } else if (state.year === 250 && !state.seenCrises.includes("civic_breakthrough")) {
      triggeredCrisis = "civic_breakthrough";
    } else if (state.year === 340 && !state.seenCrises.includes("asteroid_near_miss")) {
      triggeredCrisis = "asteroid_near_miss";
    } else if (state.year === 420 && state.threats.soilDepletion >= 45 && !state.seenCrises.includes("mega_drought_2")) {
      triggeredCrisis = "mega_drought";
      state.seenCrises.push("mega_drought_2");
    }
    if (triggeredCrisis && CRISES[triggeredCrisis]) {
      state.activeCrisisId = triggeredCrisis;
      if (!state.seenCrises.includes(triggeredCrisis)) {
        state.seenCrises.push(triggeredCrisis);
      }
      const crisis = CRISES[triggeredCrisis];
      if (crisis.conceptId) {
        queueConceptIfNew(state, crisis.conceptId);
      }
    }
    return {
      triggeredCrisis,
      newEra: state.eraIndex > prevEra
    };
  }
  function applyCrisisChoice(state, choiceId) {
    if (!state.activeCrisisId) return null;
    const crisis = CRISES[state.activeCrisisId];
    if (!crisis) {
      state.activeCrisisId = null;
      return null;
    }
    const choice = crisis.choices.find((c) => c.id === choiceId);
    if (!choice) return null;
    if (choice.requiresPillar && state.cumulativeInvest[choice.requiresPillar.id] < choice.requiresPillar.minLevel) {
      return null;
    }
    const prevLoans = state.loans.length;
    const prevStrain = state.workerStrain;
    const outcome = choice.apply(state);
    state.activeCrisisId = null;
    if (state.loans.length > prevLoans) {
      queueConceptIfNew(state, "emergency_loans");
    }
    if (state.workerStrain > prevStrain + 10) {
      queueConceptIfNew(state, "worker_strain");
    }
    state.lastDecadeSummary = outcome;
    recomputeDerived(state);
    clampAllocationsToBudget(state);
    if (state.publicTrust <= 0) {
      state.screen = "gameover";
      state.collapseReason = "Public Trust collapsed under crisis pressure.";
    }
    return outcome;
  }

  // src/ui.ts
  var StewardUI = class {
    uiRoot;
    titleOverlay;
    cb;
    mobileTab = "today";
    showGlossary = false;
    lastState = null;
    constructor(cb) {
      const ui = document.getElementById("ui-root");
      const title = document.getElementById("title-overlay");
      if (!ui || !title) {
        throw new Error("Missing #ui-root or #title-overlay");
      }
      this.uiRoot = ui;
      this.titleOverlay = title;
      this.cb = cb;
    }
    render(state) {
      this.lastState = state;
      this.renderTitle(state);
      if (state.screen === "title") {
        this.uiRoot.innerHTML = "";
        return;
      }
      this.renderGameplayHUD(state);
      this.applyTutorialHighlight(state);
    }
    openGlossary() {
      this.showGlossary = true;
      if (this.lastState) this.render(this.lastState);
    }
    closeGlossary() {
      this.showGlossary = false;
      if (this.lastState) this.render(this.lastState);
    }
    renderTitle(state) {
      if (state.screen !== "title") {
        this.titleOverlay.classList.add("hidden");
        this.titleOverlay.innerHTML = "";
        return;
      }
      this.titleOverlay.classList.remove("hidden");
      const canContinue = this.cb.hasSavedRun();
      this.titleOverlay.innerHTML = `
      <div class="title-card">
        <div class="title-badge">500-Year Civilization Stewardship Sim</div>
        <h1 class="title-heading">Stewards of Tomorrow</h1>
        <p class="title-sub">
          Guide humanity across five centuries\u2014balancing today\u2019s urgent family needs with slow-moving global threats that compound over generations.
        </p>
        <div class="title-pillars">
          <div class="title-pillar">
            <strong>Care Today</strong>
            Poverty relief &amp; clinics build Public Trust
          </div>
          <div class="title-pillar">
            <strong>Build Tomorrow</strong>
            Clean energy, bio-domes &amp; global shields
          </div>
          <div class="title-pillar">
            <strong>Weather Crises</strong>
            Navigate droughts, strain &amp; emergency loans
          </div>
        </div>
        <div class="title-actions">
          <button id="btn-start-new" class="btn-primary" type="button">Begin Stewardship</button>
          ${canContinue ? '<button id="btn-continue-run" class="btn-secondary" type="button">Continue Saved Run</button>' : ""}
        </div>
      </div>
    `;
      this.titleOverlay.querySelector("#btn-start-new")?.addEventListener("click", () => {
        this.cb.onStartNew();
      });
      this.titleOverlay.querySelector("#btn-continue-run")?.addEventListener("click", () => {
        this.cb.onContinue();
      });
    }
    renderGameplayHUD(state) {
      const era = ERAS[state.eraIndex] || ERAS[0];
      const availBudget = getAvailableBudget(state);
      const remBudget = getBudgetRemaining(state);
      const loanDrag = getLoanPaymentTotal(state);
      const yearPct = Math.min(100, state.year / 500 * 100);
      const muted = this.cb.isMuted();
      const todayPillars = PILLARS.filter((p) => p.category === "today");
      const futurePillars = PILLARS.filter((p) => p.category === "future");
      const trustClass = state.publicTrust <= 25 ? "val-danger" : state.publicTrust <= 50 ? "val-coral" : "val-gold";
      const safetyClass = state.futureSafety <= 30 ? "val-danger" : state.futureSafety <= 55 ? "val-coral" : "val-teal";
      this.uiRoot.innerHTML = `
      <!-- TOP HUD -->
      <header id="top-hud" class="interactive">
        <div class="glass-panel hud-row">
          <div class="era-block">
            <div class="year-pill">Year ${state.year} / 500</div>
            <div>
              <div class="era-name">${era.name}</div>
              <div class="era-sub">${era.theme}</div>
            </div>
          </div>

          <div class="metrics-group">
            <div class="metric-chip" title="Available budget points this decade">
              <div>
                <span class="metric-label">Budget</span>
                <span class="metric-value val-gold">${remBudget} / ${availBudget}</span>
              </div>
            </div>
            <div class="metric-chip" title="Wellbeing & confidence of today's families">
              <div>
                <span class="metric-label">Public Trust</span>
                <span class="metric-value ${trustClass}">${state.publicTrust}%</span>
              </div>
            </div>
            <div class="metric-chip" title="Resilience of future centuries">
              <div>
                <span class="metric-label">Future Safety</span>
                <span class="metric-value ${safetyClass}">${state.futureSafety}%</span>
              </div>
            </div>
          </div>

          <div class="hud-tools">
            <button id="btn-glossary" class="icon-btn" type="button" title="Field Guide & Real-World Terms">
              Guide (${state.seenConcepts.length})
            </button>
            <button id="btn-help" class="icon-btn" type="button" title="Replay Tutorial">
              ?
            </button>
            <button id="btn-mute" class="icon-btn" type="button" title="Toggle Audio">
              ${muted ? "Muted" : "Sound"}
            </button>
          </div>
        </div>

        <div class="timeline-bar" aria-label="500-Year Progress Timeline">
          <div class="timeline-fill" style="width: ${yearPct}%"></div>
          <div class="timeline-ticks">
            <span>Yr 0</span>
            <span>Yr 100</span>
            <span>Yr 200</span>
            <span>Yr 300</span>
            <span>Yr 400</span>
            <span>Yr 500</span>
          </div>
        </div>
      </header>

      <!-- MOBILE TABS -->
      <div id="mobile-tabs" class="interactive">
        <button class="tab-btn ${this.mobileTab === "today" ? "active" : ""}" data-tab="today" type="button">Today</button>
        <button class="tab-btn ${this.mobileTab === "future" ? "active" : ""}" data-tab="future" type="button">Future</button>
        <button class="tab-btn ${this.mobileTab === "threats" ? "active" : ""}" data-tab="threats" type="button">Threats</button>
      </div>

      <!-- MULTI-PANEL SIM GRID -->
      <main id="main-panels">
        <!-- LEFT COLUMN: TODAY'S NEEDS + THREAT WATCH -->
        <section class="side-col ${this.mobileTab === "today" || this.mobileTab === "threats" ? "mobile-active" : ""}">
          <div id="panel-today" class="glass-panel panel-box interactive ${this.mobileTab === "threats" ? "mobile-only-hidden" : ""}">
            <div class="panel-header">
              <h2 class="panel-title">Today\u2019s Urgent Needs</h2>
              <span class="panel-tag tag-today">Now</span>
            </div>
            ${todayPillars.map((p) => this.renderPillarRow(state, p.id, remBudget)).join("")}
          </div>

          <div id="panel-threats" class="glass-panel panel-box interactive ${this.mobileTab === "today" ? "mobile-only-hidden" : ""}">
            <div class="panel-header">
              <h2 class="panel-title">Slow-Moving Threats</h2>
              <span class="panel-tag tag-threat">Horizon Watch</span>
            </div>
            ${THREATS.map((t) => {
        const val = state.threats[t.id];
        const warn = val >= 65 ? "val-danger" : val >= 40 ? "val-coral" : "val-sky";
        const barColor = val >= 70 ? "#fb7185" : val >= 45 ? "#f59e0b" : t.color;
        return `
                <div class="threat-item">
                  <div class="threat-head">
                    <span class="threat-name">${t.name}</span>
                    <span class="threat-pct ${warn}">${val}%</span>
                  </div>
                  <div class="bar-track">
                    <div class="bar-fill" style="width:${val}%; background:${barColor};"></div>
                  </div>
                </div>
              `;
      }).join("")}

            <div class="status-strip">
              <span class="mini-badge ${state.workerStrain >= 35 ? "warn" : ""}">
                Worker Strain: <strong>${state.workerStrain}%</strong>
              </span>
              <span class="mini-badge ${loanDrag > 0 ? "warn" : ""}">
                Debt Payment: <strong>${loanDrag > 0 ? `-${loanDrag}/dec` : "None"}</strong>
              </span>
            </div>
          </div>
        </section>

        <!-- CENTER VISTA: KEEPS LIVE SUNRISE HORIZON VISIBLE -->
        <section class="center-vista">
          <div class="decade-banner">${state.lastDecadeSummary}</div>
          <div class="vista-hint">Tap any horizon landmark to inspect its pillar</div>
        </section>

        <!-- RIGHT COLUMN: LONG-HORIZON INVESTMENTS -->
        <section class="side-col ${this.mobileTab === "future" ? "mobile-active" : ""}">
          <div id="panel-future" class="glass-panel panel-box interactive">
            <div class="panel-header">
              <h2 class="panel-title">Long-Horizon Investments</h2>
              <span class="panel-tag tag-future">500-Yr Safety</span>
            </div>
            ${futurePillars.map((p) => this.renderPillarRow(state, p.id, remBudget)).join("")}
          </div>
        </section>
      </main>

      <!-- BOTTOM ACTION BAR -->
      <footer id="bottom-bar" class="glass-panel interactive">
        <div class="budget-summary">
          <span class="budget-big">Unspent Budget: ${remBudget} pts</span>
          <span class="budget-note">
            ${loanDrag > 0 ? `Active emergency loans reduce budget by ${loanDrag} pts/decade.` : "Tip: Spread points across Today and Future to stop threats from compounding."}
          </span>
        </div>
        <div class="action-buttons">
          <button id="btn-balanced" class="btn-secondary" type="button">Balanced Split</button>
          <button id="btn-advance" class="btn-primary" type="button" ${state.activeCrisisId || state.screen !== "playing" ? "disabled" : ""}>
            Advance Decade (+10 Yrs)
          </button>
        </div>
      </footer>

      ${this.renderTutorialPopover(state)}
      ${this.renderActiveModal(state)}
    `;
      this.uiRoot.querySelectorAll("[data-pillar][data-delta]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.pillar;
          const delta = Number(btn.dataset.delta);
          this.cb.onAdjustPillar(id, delta);
        });
      });
      this.uiRoot.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.mobileTab = btn.dataset.tab;
          this.render(state);
        });
      });
      this.uiRoot.querySelector("#btn-balanced")?.addEventListener("click", () => {
        this.cb.onBalancedPreset();
      });
      this.uiRoot.querySelector("#btn-advance")?.addEventListener("click", () => {
        this.cb.onAdvanceDecade();
      });
      this.uiRoot.querySelector("#btn-mute")?.addEventListener("click", () => {
        this.cb.onToggleMute();
        this.render(state);
      });
      this.uiRoot.querySelector("#btn-glossary")?.addEventListener("click", () => {
        this.openGlossary();
      });
      this.uiRoot.querySelector("#btn-help")?.addEventListener("click", () => {
        this.cb.onOpenTutorial();
      });
      this.uiRoot.querySelector("#btn-tut-next")?.addEventListener("click", () => {
        this.cb.onTutorialNext();
      });
      this.uiRoot.querySelector("#btn-tut-skip")?.addEventListener("click", () => {
        this.cb.onTutorialSkip();
      });
      this.uiRoot.querySelectorAll("[data-crisis-choice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = btn.dataset.crisisChoice;
          this.cb.onChooseCrisis(cid);
        });
      });
      this.uiRoot.querySelector("#btn-concept-ok")?.addEventListener("click", () => {
        this.cb.onDismissConcept();
      });
      this.uiRoot.querySelector("#btn-glossary-close")?.addEventListener("click", () => {
        this.closeGlossary();
      });
      this.uiRoot.querySelector("#btn-play-again")?.addEventListener("click", () => {
        this.cb.onStartNew();
      });
    }
    renderPillarRow(state, id, remBudget) {
      const cfg = PILLARS.find((p) => p.id === id);
      const val = state.allocations[id];
      const cum = state.cumulativeInvest[id];
      const fillClass = cfg.category === "today" ? "filled-today" : "filled-future";
      let pips = "";
      for (let i = 0; i < MAX_PILLAR_ALLOC; i++) {
        pips += `<span class="pip ${i < val ? fillClass : ""}"></span>`;
      }
      return `
      <div class="pillar-row ${val > 0 ? "active-invest" : ""}">
        <div class="pillar-top">
          <div class="pillar-name">
            ${cfg.name}
            ${cum > 0 ? `<span style="font-size:11px;color:var(--sky);font-weight:400;">Lv.${cum}</span>` : ""}
          </div>
          <div class="stepper">
            <button class="step-btn" type="button" data-pillar="${id}" data-delta="-1" ${val <= 0 ? "disabled" : ""} aria-label="Decrease ${cfg.name}">\u2212</button>
            <span class="step-val">${val}</span>
            <button class="step-btn" type="button" data-pillar="${id}" data-delta="1" ${val >= MAX_PILLAR_ALLOC || remBudget <= 0 ? "disabled" : ""} aria-label="Increase ${cfg.name}">+</button>
          </div>
        </div>
        <div class="pillar-desc">${cfg.shortDesc}</div>
        <div class="pips">${pips}</div>
      </div>
    `;
    }
    renderTutorialPopover(state) {
      if (state.screen !== "playing" || state.tutorialStep < 0 || state.tutorialStep >= TUTORIAL_STEPS.length || state.activeCrisisId || state.pendingConcepts.length > 0 || this.showGlossary) {
        return "";
      }
      const step = TUTORIAL_STEPS[state.tutorialStep];
      const isLast = state.tutorialStep === TUTORIAL_STEPS.length - 1;
      return `
      <aside id="tutorial-card" role="dialog" aria-label="Interactive Tutorial">
        <div class="modal-kicker">Interactive Tutorial (${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length})</div>
        <h3 class="modal-title" style="font-size:18px;">${step.title}</h3>
        <p class="modal-body" style="font-size:14px;">${step.body}</p>
        <div class="modal-footer">
          <button id="btn-tut-skip" class="btn-secondary" type="button" style="min-height:38px;padding:6px 14px;">Skip</button>
          <button id="btn-tut-next" class="btn-primary" type="button" style="min-height:38px;padding:6px 16px;font-size:14px;">
            ${isLast ? "Start Stewarding!" : "Next Tip"}
          </button>
        </div>
      </aside>
    `;
    }
    applyTutorialHighlight(state) {
      this.uiRoot.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
      if (state.screen === "playing" && state.tutorialStep >= 0 && state.tutorialStep < TUTORIAL_STEPS.length && !state.activeCrisisId && state.pendingConcepts.length === 0 && !this.showGlossary) {
        const sel = TUTORIAL_STEPS[state.tutorialStep].targetSelector;
        if (sel) {
          this.uiRoot.querySelector(sel)?.classList.add("tut-highlight");
        }
      }
    }
    renderActiveModal(state) {
      if (state.screen === "victory") {
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">Year 500 Reached \u2014 Civilization Flourishes!</div>
            <h2 class="modal-title">${state.legacyTitle || "Steward of Tomorrow"}</h2>
            <p class="modal-body">
              Across five centuries, you balanced today\u2019s families with deep-future safety. Generations yet unborn look up at a bright, resilient horizon!
            </p>
            <div class="summary-grid">
              <div class="summary-stat"><div class="s-label">Final Score</div><div class="s-val">${state.score}</div></div>
              <div class="summary-stat"><div class="s-label">Public Trust</div><div class="s-val">${state.publicTrust}%</div></div>
              <div class="summary-stat"><div class="s-label">Future Safety</div><div class="s-val">${state.futureSafety}%</div></div>
              <div class="summary-stat"><div class="s-label">Concepts Learned</div><div class="s-val">${state.seenConcepts.length} / ${Object.keys(CONCEPTS).length}</div></div>
            </div>
            <div class="real-world-box">
              <strong>Real-World Stewardship Lesson</strong>
              Lasting progress happens when communities solve urgent human needs today while steadily investing in clean energy, living soil, and global preparedness for tomorrow.
            </div>
            <div class="modal-footer">
              <button id="btn-play-again" class="btn-primary" type="button">Play Another 500 Years</button>
            </div>
          </div>
        </div>
      `;
      }
      if (state.screen === "gameover") {
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker" style="color:var(--danger);">Civilization Tipping Point \u2014 Year ${state.year}</div>
            <h2 class="modal-title">Stewardship Interrupted</h2>
            <p class="modal-body">${state.collapseReason || "A critical balance was lost."}</p>
            <div class="summary-grid">
              <div class="summary-stat"><div class="s-label">Years Guided</div><div class="s-val">${state.year}</div></div>
              <div class="summary-stat"><div class="s-label">Final Score</div><div class="s-val">${state.score}</div></div>
            </div>
            <div class="real-world-box">
              <strong>Try a New Strategy</strong>
              Slow-moving threats compound quietly before accelerating. Keep Poverty &amp; Healthcare steady while funding Bio-Domes, Clean Energy, and Pandemic Readiness early!
            </div>
            <div class="modal-footer">
              <button id="btn-play-again" class="btn-primary" type="button">Try Again from Year 0</button>
            </div>
          </div>
        </div>
      `;
      }
      if (state.pendingConcepts.length > 0) {
        const concept = CONCEPTS[state.pendingConcepts[0]];
        if (concept) {
          return `
          <div class="modal-backdrop">
            <div class="modal-card">
              <div class="modal-kicker">${concept.kicker}</div>
              <h2 class="modal-title">${concept.title}</h2>
              <p class="modal-body">${concept.plainExplanation}</p>
              <p class="modal-body" style="color:var(--gold-soft);font-size:14px;">
                <strong>In-Game Tip:</strong> ${concept.inGameTip}
              </p>
              <div class="real-world-box">
                <strong>Real-World Connection</strong>
                ${concept.realWorldConnection}
              </div>
              <div class="modal-footer">
                <button id="btn-concept-ok" class="btn-primary" type="button">Got It!</button>
              </div>
            </div>
          </div>
        `;
        }
      }
      if (state.activeCrisisId && CRISES[state.activeCrisisId]) {
        const crisis = CRISES[state.activeCrisisId];
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker" style="color:var(--coral);">${crisis.kicker} \u2014 Year ${state.year}</div>
            <h2 class="modal-title">${crisis.title}</h2>
            <p class="modal-body">${crisis.description}</p>
            <div class="choice-list">
              ${crisis.choices.map((c) => {
          const locked = c.requiresPillar && state.cumulativeInvest[c.requiresPillar.id] < c.requiresPillar.minLevel;
          return `
                    <button class="choice-btn" type="button" data-crisis-choice="${c.id}" ${locked ? "disabled" : ""}>
                      <span class="choice-title">${c.title} ${locked ? "(Locked)" : ""}</span>
                      <span class="choice-desc">${c.description}</span>
                      <span class="choice-effects">${c.effectsSummary}</span>
                    </button>
                  `;
        }).join("")}
            </div>
          </div>
        </div>
      `;
      }
      if (this.showGlossary) {
        const entries = Object.values(CONCEPTS);
        return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">K\u201312 Steward\u2019s Field Guide</div>
            <h2 class="modal-title">Real-World Stewardship Concepts</h2>
            <div class="glossary-grid">
              ${entries.map(
          (e) => `
                  <div class="glossary-item">
                    <h4>${e.title}</h4>
                    <p>${e.plainExplanation}</p>
                    <p class="rw-line"><strong>Real Life:</strong> ${e.realWorldConnection}</p>
                  </div>
                `
        ).join("")}
            </div>
            <div class="modal-footer">
              <button id="btn-glossary-close" class="btn-primary" type="button">Back to Horizon</button>
            </div>
          </div>
        </div>
      `;
      }
      return "";
    }
  };

  // src/main.ts
  var SAVE_KEY = "stewards_tomorrow_run_v1";
  var HIGH_SCORE_KEY = "stewards_tomorrow_high_score";
  var StewardsGame = class {
    sim = createInitialState(false);
    savedRun = null;
    highScore = 0;
    audio = new StewardAudio();
    horizonScene = new HorizonScene();
    ui;
    phaserGame;
    paused = false;
    constructor() {
      this.ui = new StewardUI({
        onStartNew: () => this.startNewGame(),
        onContinue: () => this.continueSavedRun(),
        onAdjustPillar: (id, delta) => this.adjustPillar(id, delta),
        onBalancedPreset: () => this.applyBalanced(),
        onAdvanceDecade: () => this.advanceDecade(),
        onChooseCrisis: (choiceId) => this.chooseCrisis(choiceId),
        onDismissConcept: () => this.dismissConcept(),
        onTutorialNext: () => this.advanceTutorial(),
        onTutorialSkip: () => this.skipTutorial(),
        onToggleMute: () => this.audio.toggleMute(),
        onOpenTutorial: () => {
          this.audio.playSfx("click");
          this.sim.tutorialStep = 0;
          this.syncAll();
        },
        isMuted: () => this.audio.isMuted(),
        hasSavedRun: () => this.savedRun !== null
      });
      this.horizonScene.setCallbacks({
        onLandmarkClick: (pillarId) => this.inspectLandmark(pillarId),
        onReady: () => {
          this.horizonScene.syncState(this.sim);
        }
      });
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-root",
        backgroundColor: "#0d122b",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: window.innerWidth,
          height: window.innerHeight
        },
        render: {
          mipmapFilter: "LINEAR_MIPMAP_LINEAR",
          antialias: true
        },
        scene: [this.horizonScene]
      });
      this.bindKeyboard();
      this.exposeWindowHandle();
      this.hydrateStorage();
      this.syncAll();
    }
    async hydrateStorage() {
      try {
        const hs = await loadState(HIGH_SCORE_KEY, 0);
        if (Number.isFinite(hs)) this.highScore = hs;
        const raw = await loadState(SAVE_KEY, null);
        if (raw && raw.schemaVersion === 1 && raw.sim && raw.sim.screen === "playing") {
          const base = createInitialState(true);
          this.savedRun = {
            ...base,
            ...raw.sim,
            allocations: { ...base.allocations, ...raw.sim.allocations || {} },
            cumulativeInvest: { ...base.cumulativeInvest, ...raw.sim.cumulativeInvest || {} },
            threats: { ...base.threats, ...raw.sim.threats || {} },
            loans: Array.isArray(raw.sim.loans) ? raw.sim.loans : [],
            seenConcepts: Array.isArray(raw.sim.seenConcepts) ? raw.sim.seenConcepts : [],
            seenCrises: Array.isArray(raw.sim.seenCrises) ? raw.sim.seenCrises : [],
            pendingConcepts: Array.isArray(raw.sim.pendingConcepts) ? raw.sim.pendingConcepts : []
          };
          recomputeDerived(this.savedRun);
          if (this.sim.screen === "title") {
            this.ui.render(this.sim);
          }
        }
      } catch {
      }
      registerAutoSave(
        () => {
          if (this.sim.screen !== "playing") return void 0;
          return {
            [HIGH_SCORE_KEY]: Math.max(this.highScore, this.sim.score),
            [SAVE_KEY]: {
              schemaVersion: 1,
              sim: this.sim,
              highScore: Math.max(this.highScore, this.sim.score),
              completedRuns: 0
            }
          };
        },
        { intervalMs: 12e3 }
      );
    }
    persistCheckpoint() {
      if (this.sim.score > this.highScore) {
        this.highScore = this.sim.score;
        void saveState(HIGH_SCORE_KEY, this.highScore);
      }
      if (this.sim.screen === "playing") {
        const payload = {
          schemaVersion: 1,
          sim: this.sim,
          highScore: this.highScore,
          completedRuns: 0
        };
        void saveState(SAVE_KEY, payload);
      } else if (this.sim.screen === "gameover" || this.sim.screen === "victory") {
        this.savedRun = null;
        void deleteState(SAVE_KEY);
      }
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startNewGame();
          return;
        }
        if (this.sim.screen === "playing" && !this.sim.activeCrisisId && this.sim.pendingConcepts.length === 0 && (e.key === "Enter" || e.key === " ")) {
          const tag = document.activeElement?.tagName;
          if (tag !== "BUTTON") {
            e.preventDefault();
            this.advanceDecade();
          }
        }
      });
    }
    startNewGame() {
      void this.audio.initAndUnlock();
      this.audio.playSfx("click");
      this.sim = createInitialState(false);
      this.sim.screen = "playing";
      this.savedRun = null;
      void deleteState(SAVE_KEY);
      this.syncAll();
    }
    continueSavedRun() {
      void this.audio.initAndUnlock();
      this.audio.playSfx("click");
      if (this.savedRun) {
        this.sim = this.savedRun;
        this.sim.screen = "playing";
        this.syncAll();
      } else {
        this.startNewGame();
      }
    }
    adjustPillar(id, delta) {
      void this.audio.initAndUnlock();
      const ok = setPillarAllocation(this.sim, id, this.sim.allocations[id] + delta);
      if (ok) {
        this.audio.playSfx(delta > 0 ? "alloc_up" : "alloc_down");
        if (this.sim.tutorialStep === 1 && (id === "poverty" || id === "healthcare")) {
          this.sim.tutorialStep = 2;
        } else if (this.sim.tutorialStep === 2 && id !== "poverty" && id !== "healthcare") {
          this.sim.tutorialStep = 3;
        }
        this.syncAll();
      }
    }
    setPillarDirect(id, value) {
      if (setPillarAllocation(this.sim, id, value)) {
        this.syncAll();
      }
    }
    applyBalanced() {
      void this.audio.initAndUnlock();
      this.audio.playSfx("click");
      applyBalancedPreset(this.sim);
      this.syncAll();
    }
    advanceDecade() {
      void this.audio.initAndUnlock();
      if (this.sim.screen !== "playing" || this.sim.activeCrisisId) return;
      if (this.sim.tutorialStep >= 0) {
        this.sim.tutorialStep = -1;
      }
      const { triggeredCrisis } = resolveDecade(this.sim);
      this.horizonScene.triggerDecadeSweep();
      const nextScreen = this.sim.screen;
      if (nextScreen === "victory") {
        this.audio.playSfx("victory");
      } else if (nextScreen === "gameover") {
        this.audio.playSfx("collapse");
      } else if (triggeredCrisis) {
        this.audio.playSfx("crisis");
      } else {
        this.audio.playSfx("decade");
      }
      this.persistCheckpoint();
      this.syncAll();
    }
    chooseCrisis(choiceId) {
      void this.audio.initAndUnlock();
      const outcome = applyCrisisChoice(this.sim, choiceId);
      if (outcome) {
        this.audio.playSfx(this.sim.screen === "gameover" ? "collapse" : "click");
        this.persistCheckpoint();
        this.syncAll();
      }
    }
    dismissConcept() {
      void this.audio.initAndUnlock();
      this.audio.playSfx("click");
      const id = this.sim.pendingConcepts.shift();
      if (id && !this.sim.seenConcepts.includes(id)) {
        this.sim.seenConcepts.push(id);
      }
      this.syncAll();
    }
    advanceTutorial() {
      void this.audio.initAndUnlock();
      this.audio.playSfx("click");
      if (this.sim.tutorialStep >= TUTORIAL_STEPS.length - 1) {
        this.sim.tutorialStep = -1;
      } else {
        this.sim.tutorialStep += 1;
      }
      this.syncAll();
    }
    skipTutorial() {
      void this.audio.initAndUnlock();
      this.audio.playSfx("click");
      this.sim.tutorialStep = -1;
      this.syncAll();
    }
    inspectLandmark(pillarId) {
      if (this.sim.screen !== "playing") return;
      void this.audio.initAndUnlock();
      this.audio.playSfx("click");
      const pillar = PILLARS.find((p) => p.id === pillarId);
      if (!pillar) return;
      if (pillar.conceptId) {
        queueConceptIfNew(this.sim, pillar.conceptId);
      }
      this.sim.lastDecadeSummary = `${pillar.name}: ${pillar.shortDesc} (Total invested: Lv.${this.sim.cumulativeInvest[pillarId]})`;
      this.syncAll();
    }
    syncAll() {
      this.horizonScene.syncState(this.sim);
      this.ui.render(this.sim);
      this.updateWindowState();
    }
    updateWindowState() {
      if (!window.game) return;
      const era = ERAS[this.sim.eraIndex] || ERAS[0];
      window.game.state = {
        screen: this.sim.screen,
        score: this.sim.score,
        lives: this.sim.publicTrust,
        year: this.sim.year,
        decade: this.sim.decade,
        publicTrust: this.sim.publicTrust,
        futureSafety: this.sim.futureSafety,
        budgetRemaining: getBudgetRemaining(this.sim),
        player: {
          era: era.name,
          workerStrain: this.sim.workerStrain,
          activeLoans: this.sim.loans.length
        },
        threats: { ...this.sim.threats }
      };
    }
    exposeWindowHandle() {
      window.game = {
        state: {
          screen: this.sim.screen,
          score: this.sim.score,
          lives: this.sim.publicTrust,
          year: this.sim.year,
          decade: this.sim.decade,
          publicTrust: this.sim.publicTrust,
          futureSafety: this.sim.futureSafety,
          budgetRemaining: getBudgetRemaining(this.sim),
          player: {
            era: ERAS[0].name,
            workerStrain: this.sim.workerStrain,
            activeLoans: 0
          },
          threats: { ...this.sim.threats }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.horizonScene.update(performance.now(), 16.67);
          }
          this.updateWindowState();
        },
        pause: () => {
          this.paused = true;
          this.phaserGame.loop.sleep();
        },
        resume: () => {
          this.paused = false;
          this.phaserGame.loop.wake();
        },
        startNewGame: () => this.startNewGame(),
        advanceDecade: () => this.advanceDecade(),
        setAllocation: (id, amount) => this.setPillarDirect(id, amount),
        chooseCrisis: (choiceId) => this.chooseCrisis(choiceId),
        dismissModal: () => {
          if (this.sim.pendingConcepts.length > 0) this.dismissConcept();
          else if (this.sim.tutorialStep >= 0) this.skipTutorial();
        }
      };
    }
  };
  document.fonts.ready.finally(() => {
    new StewardsGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTAya1JqYS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3NjZW5lcy9Ib3Jpem9uU2NlbmUudHMiLCAiLi4vc3JjL3NpbS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgZGVsZXRlU3RhdGUsXG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFN0ZXdhcmRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRVJBUywgUElMTEFSUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgSG9yaXpvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvSG9yaXpvblNjZW5lJztcbmltcG9ydCB7XG4gIGFwcGx5QmFsYW5jZWRQcmVzZXQsXG4gIGFwcGx5Q3Jpc2lzQ2hvaWNlLFxuICBjcmVhdGVJbml0aWFsU3RhdGUsXG4gIGdldEJ1ZGdldFJlbWFpbmluZyxcbiAgcXVldWVDb25jZXB0SWZOZXcsXG4gIHJlY29tcHV0ZURlcml2ZWQsXG4gIHJlc29sdmVEZWNhZGUsXG4gIHNldFBpbGxhckFsbG9jYXRpb24sXG59IGZyb20gJy4vc2ltJztcbmltcG9ydCB0eXBlIHsgUGlsbGFySWQsIFNhdmVQYXlsb2FkLCBTaW1TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgU3Rld2FyZFVJIH0gZnJvbSAnLi91aSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3N0ZXdhcmRzX3RvbW9ycm93X3J1bl92MSc7XG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdzdGV3YXJkc190b21vcnJvd19oaWdoX3Njb3JlJztcblxuY2xhc3MgU3Rld2FyZHNHYW1lIHtcbiAgcHJpdmF0ZSBzaW06IFNpbVN0YXRlID0gY3JlYXRlSW5pdGlhbFN0YXRlKGZhbHNlKTtcbiAgcHJpdmF0ZSBzYXZlZFJ1bjogU2ltU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IFN0ZXdhcmRBdWRpbygpO1xuICBwcml2YXRlIGhvcml6b25TY2VuZSA9IG5ldyBIb3Jpem9uU2NlbmUoKTtcbiAgcHJpdmF0ZSB1aTogU3Rld2FyZFVJO1xuICBwcml2YXRlIHBoYXNlckdhbWU6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMudWkgPSBuZXcgU3Rld2FyZFVJKHtcbiAgICAgIG9uU3RhcnROZXc6ICgpID0+IHRoaXMuc3RhcnROZXdHYW1lKCksXG4gICAgICBvbkNvbnRpbnVlOiAoKSA9PiB0aGlzLmNvbnRpbnVlU2F2ZWRSdW4oKSxcbiAgICAgIG9uQWRqdXN0UGlsbGFyOiAoaWQsIGRlbHRhKSA9PiB0aGlzLmFkanVzdFBpbGxhcihpZCwgZGVsdGEpLFxuICAgICAgb25CYWxhbmNlZFByZXNldDogKCkgPT4gdGhpcy5hcHBseUJhbGFuY2VkKCksXG4gICAgICBvbkFkdmFuY2VEZWNhZGU6ICgpID0+IHRoaXMuYWR2YW5jZURlY2FkZSgpLFxuICAgICAgb25DaG9vc2VDcmlzaXM6IChjaG9pY2VJZCkgPT4gdGhpcy5jaG9vc2VDcmlzaXMoY2hvaWNlSWQpLFxuICAgICAgb25EaXNtaXNzQ29uY2VwdDogKCkgPT4gdGhpcy5kaXNtaXNzQ29uY2VwdCgpLFxuICAgICAgb25UdXRvcmlhbE5leHQ6ICgpID0+IHRoaXMuYWR2YW5jZVR1dG9yaWFsKCksXG4gICAgICBvblR1dG9yaWFsU2tpcDogKCkgPT4gdGhpcy5za2lwVHV0b3JpYWwoKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCksXG4gICAgICBvbk9wZW5UdXRvcmlhbDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgICAgfSxcbiAgICAgIGlzTXV0ZWQ6ICgpID0+IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgaGFzU2F2ZWRSdW46ICgpID0+IHRoaXMuc2F2ZWRSdW4gIT09IG51bGwsXG4gICAgfSk7XG5cbiAgICB0aGlzLmhvcml6b25TY2VuZS5zZXRDYWxsYmFja3Moe1xuICAgICAgb25MYW5kbWFya0NsaWNrOiAocGlsbGFySWQpID0+IHRoaXMuaW5zcGVjdExhbmRtYXJrKHBpbGxhcklkKSxcbiAgICAgIG9uUmVhZHk6ICgpID0+IHtcbiAgICAgICAgdGhpcy5ob3Jpem9uU2NlbmUuc3luY1N0YXRlKHRoaXMuc2ltKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLnBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBkMTIyYicsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuaG9yaXpvblNjZW5lXSxcbiAgICB9KTtcblxuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmh5ZHJhdGVTdG9yYWdlKCk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTdG9yYWdlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBocyA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoaHMpKSB0aGlzLmhpZ2hTY29yZSA9IGhzO1xuXG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZVBheWxvYWQgfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gICAgICBpZiAocmF3ICYmIHJhdy5zY2hlbWFWZXJzaW9uID09PSAxICYmIHJhdy5zaW0gJiYgcmF3LnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCBiYXNlID0gY3JlYXRlSW5pdGlhbFN0YXRlKHRydWUpO1xuICAgICAgICB0aGlzLnNhdmVkUnVuID0ge1xuICAgICAgICAgIC4uLmJhc2UsXG4gICAgICAgICAgLi4ucmF3LnNpbSxcbiAgICAgICAgICBhbGxvY2F0aW9uczogeyAuLi5iYXNlLmFsbG9jYXRpb25zLCAuLi4ocmF3LnNpbS5hbGxvY2F0aW9ucyB8fCB7fSkgfSxcbiAgICAgICAgICBjdW11bGF0aXZlSW52ZXN0OiB7IC4uLmJhc2UuY3VtdWxhdGl2ZUludmVzdCwgLi4uKHJhdy5zaW0uY3VtdWxhdGl2ZUludmVzdCB8fCB7fSkgfSxcbiAgICAgICAgICB0aHJlYXRzOiB7IC4uLmJhc2UudGhyZWF0cywgLi4uKHJhdy5zaW0udGhyZWF0cyB8fCB7fSkgfSxcbiAgICAgICAgICBsb2FuczogQXJyYXkuaXNBcnJheShyYXcuc2ltLmxvYW5zKSA/IHJhdy5zaW0ubG9hbnMgOiBbXSxcbiAgICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNpbS5zZWVuQ29uY2VwdHMpID8gcmF3LnNpbS5zZWVuQ29uY2VwdHMgOiBbXSxcbiAgICAgICAgICBzZWVuQ3Jpc2VzOiBBcnJheS5pc0FycmF5KHJhdy5zaW0uc2VlbkNyaXNlcykgPyByYXcuc2ltLnNlZW5DcmlzZXMgOiBbXSxcbiAgICAgICAgICBwZW5kaW5nQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNpbS5wZW5kaW5nQ29uY2VwdHMpID8gcmF3LnNpbS5wZW5kaW5nQ29uY2VwdHMgOiBbXSxcbiAgICAgICAgfTtcbiAgICAgICAgcmVjb21wdXRlRGVyaXZlZCh0aGlzLnNhdmVkUnVuKTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMudWkucmVuZGVyKHRoaXMuc2ltKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgc2FmZWx5IGlmIGhvc3Qgc3RvcmFnZSBpcyB1bmF2YWlsYWJsZVxuICAgIH1cblxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBbSElHSF9TQ09SRV9LRVldOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zaW0uc2NvcmUpLFxuICAgICAgICAgIFtTQVZFX0tFWV06IHtcbiAgICAgICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgICAgICBzaW06IHRoaXMuc2ltLFxuICAgICAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zaW0uc2NvcmUpLFxuICAgICAgICAgICAgY29tcGxldGVkUnVuczogMCxcbiAgICAgICAgICB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RDaGVja3BvaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2ltLnNjb3JlO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIHRoaXMuaGlnaFNjb3JlKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBwYXlsb2FkOiBTYXZlUGF5bG9hZCA9IHtcbiAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgc2ltOiB0aGlzLnNpbSxcbiAgICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgICAgY29tcGxldGVkUnVuczogMCxcbiAgICAgIH07XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgcGF5bG9hZCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgdGhpcy5zaW0uc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuc2F2ZWRSdW4gPSBudWxsO1xuICAgICAgdm9pZCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAgICF0aGlzLnNpbS5hY3RpdmVDcmlzaXNJZCAmJlxuICAgICAgICB0aGlzLnNpbS5wZW5kaW5nQ29uY2VwdHMubGVuZ3RoID09PSAwICYmXG4gICAgICAgIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKVxuICAgICAgKSB7XG4gICAgICAgIGNvbnN0IHRhZyA9IChkb2N1bWVudC5hY3RpdmVFbGVtZW50IGFzIEhUTUxFbGVtZW50IHwgbnVsbCk/LnRhZ05hbWU7XG4gICAgICAgIGlmICh0YWcgIT09ICdCVVRUT04nKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZURlY2FkZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zaW0gPSBjcmVhdGVJbml0aWFsU3RhdGUoZmFsc2UpO1xuICAgIHRoaXMuc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNhdmVkUnVuID0gbnVsbDtcbiAgICB2b2lkIGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIGNvbnRpbnVlU2F2ZWRSdW4oKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgaWYgKHRoaXMuc2F2ZWRSdW4pIHtcbiAgICAgIHRoaXMuc2ltID0gdGhpcy5zYXZlZFJ1bjtcbiAgICAgIHRoaXMuc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH1cbiAgfVxuXG4gIGFkanVzdFBpbGxhcihpZDogUGlsbGFySWQsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIGNvbnN0IG9rID0gc2V0UGlsbGFyQWxsb2NhdGlvbih0aGlzLnNpbSwgaWQsIHRoaXMuc2ltLmFsbG9jYXRpb25zW2lkXSArIGRlbHRhKTtcbiAgICBpZiAob2spIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChkZWx0YSA+IDAgPyAnYWxsb2NfdXAnIDogJ2FsbG9jX2Rvd24nKTtcbiAgICAgIGlmICh0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPT09IDEgJiYgKGlkID09PSAncG92ZXJ0eScgfHwgaWQgPT09ICdoZWFsdGhjYXJlJykpIHtcbiAgICAgICAgdGhpcy5zaW0udHV0b3JpYWxTdGVwID0gMjtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zaW0udHV0b3JpYWxTdGVwID09PSAyICYmIGlkICE9PSAncG92ZXJ0eScgJiYgaWQgIT09ICdoZWFsdGhjYXJlJykge1xuICAgICAgICB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPSAzO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgfVxuICB9XG5cbiAgc2V0UGlsbGFyRGlyZWN0KGlkOiBQaWxsYXJJZCwgdmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChzZXRQaWxsYXJBbGxvY2F0aW9uKHRoaXMuc2ltLCBpZCwgdmFsdWUpKSB7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9XG4gIH1cblxuICBhcHBseUJhbGFuY2VkKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIGFwcGx5QmFsYW5jZWRQcmVzZXQodGhpcy5zaW0pO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgYWR2YW5jZURlY2FkZSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5hY3RpdmVDcmlzaXNJZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPj0gMCkge1xuICAgICAgdGhpcy5zaW0udHV0b3JpYWxTdGVwID0gLTE7XG4gICAgfVxuXG4gICAgY29uc3QgeyB0cmlnZ2VyZWRDcmlzaXMgfSA9IHJlc29sdmVEZWNhZGUodGhpcy5zaW0pO1xuICAgIHRoaXMuaG9yaXpvblNjZW5lLnRyaWdnZXJEZWNhZGVTd2VlcCgpO1xuXG4gICAgY29uc3QgbmV4dFNjcmVlbiA9IHRoaXMuc2ltLnNjcmVlbiBhcyBTaW1TdGF0ZVsnc2NyZWVuJ107XG4gICAgaWYgKG5leHRTY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd2aWN0b3J5Jyk7XG4gICAgfSBlbHNlIGlmIChuZXh0U2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvbGxhcHNlJyk7XG4gICAgfSBlbHNlIGlmICh0cmlnZ2VyZWRDcmlzaXMpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY3Jpc2lzJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZGVjYWRlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5wZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgY2hvb3NlQ3Jpc2lzKGNob2ljZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIGNvbnN0IG91dGNvbWUgPSBhcHBseUNyaXNpc0Nob2ljZSh0aGlzLnNpbSwgY2hvaWNlSWQpO1xuICAgIGlmIChvdXRjb21lKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngodGhpcy5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInID8gJ2NvbGxhcHNlJyA6ICdjbGljaycpO1xuICAgICAgdGhpcy5wZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgfVxuICB9XG5cbiAgZGlzbWlzc0NvbmNlcHQoKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgY29uc3QgaWQgPSB0aGlzLnNpbS5wZW5kaW5nQ29uY2VwdHMuc2hpZnQoKTtcbiAgICBpZiAoaWQgJiYgIXRoaXMuc2ltLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIHRoaXMuc2ltLnNlZW5Db25jZXB0cy5wdXNoKGlkKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBhZHZhbmNlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgaWYgKHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaW0udHV0b3JpYWxTdGVwICs9IDE7XG4gICAgfVxuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnNwZWN0TGFuZG1hcmsocGlsbGFySWQ6IFBpbGxhcklkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgY29uc3QgcGlsbGFyID0gUElMTEFSUy5maW5kKChwKSA9PiBwLmlkID09PSBwaWxsYXJJZCk7XG4gICAgaWYgKCFwaWxsYXIpIHJldHVybjtcbiAgICBpZiAocGlsbGFyLmNvbmNlcHRJZCkge1xuICAgICAgcXVldWVDb25jZXB0SWZOZXcodGhpcy5zaW0sIHBpbGxhci5jb25jZXB0SWQpO1xuICAgIH1cbiAgICB0aGlzLnNpbS5sYXN0RGVjYWRlU3VtbWFyeSA9IGAke3BpbGxhci5uYW1lfTogJHtwaWxsYXIuc2hvcnREZXNjfSAoVG90YWwgaW52ZXN0ZWQ6IEx2LiR7dGhpcy5zaW0uY3VtdWxhdGl2ZUludmVzdFtwaWxsYXJJZF19KWA7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5ob3Jpem9uU2NlbmUuc3luY1N0YXRlKHRoaXMuc2ltKTtcbiAgICB0aGlzLnVpLnJlbmRlcih0aGlzLnNpbSk7XG4gICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3QgZXJhID0gRVJBU1t0aGlzLnNpbS5lcmFJbmRleF0gfHwgRVJBU1swXTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zaW0uc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2ltLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMuc2ltLnB1YmxpY1RydXN0LFxuICAgICAgeWVhcjogdGhpcy5zaW0ueWVhcixcbiAgICAgIGRlY2FkZTogdGhpcy5zaW0uZGVjYWRlLFxuICAgICAgcHVibGljVHJ1c3Q6IHRoaXMuc2ltLnB1YmxpY1RydXN0LFxuICAgICAgZnV0dXJlU2FmZXR5OiB0aGlzLnNpbS5mdXR1cmVTYWZldHksXG4gICAgICBidWRnZXRSZW1haW5pbmc6IGdldEJ1ZGdldFJlbWFpbmluZyh0aGlzLnNpbSksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgZXJhOiBlcmEubmFtZSxcbiAgICAgICAgd29ya2VyU3RyYWluOiB0aGlzLnNpbS53b3JrZXJTdHJhaW4sXG4gICAgICAgIGFjdGl2ZUxvYW5zOiB0aGlzLnNpbS5sb2Fucy5sZW5ndGgsXG4gICAgICB9LFxuICAgICAgdGhyZWF0czogeyAuLi50aGlzLnNpbS50aHJlYXRzIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNpbS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNpbS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHRoaXMuc2ltLnB1YmxpY1RydXN0LFxuICAgICAgICB5ZWFyOiB0aGlzLnNpbS55ZWFyLFxuICAgICAgICBkZWNhZGU6IHRoaXMuc2ltLmRlY2FkZSxcbiAgICAgICAgcHVibGljVHJ1c3Q6IHRoaXMuc2ltLnB1YmxpY1RydXN0LFxuICAgICAgICBmdXR1cmVTYWZldHk6IHRoaXMuc2ltLmZ1dHVyZVNhZmV0eSxcbiAgICAgICAgYnVkZ2V0UmVtYWluaW5nOiBnZXRCdWRnZXRSZW1haW5pbmcodGhpcy5zaW0pLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBlcmE6IEVSQVNbMF0ubmFtZSxcbiAgICAgICAgICB3b3JrZXJTdHJhaW46IHRoaXMuc2ltLndvcmtlclN0cmFpbixcbiAgICAgICAgICBhY3RpdmVMb2FuczogMCxcbiAgICAgICAgfSxcbiAgICAgICAgdGhyZWF0czogeyAuLi50aGlzLnNpbS50aHJlYXRzIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5ob3Jpem9uU2NlbmUudXBkYXRlKHBlcmZvcm1hbmNlLm5vdygpLCAxNi42Nyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5waGFzZXJHYW1lLmxvb3Auc2xlZXAoKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5waGFzZXJHYW1lLmxvb3Aud2FrZSgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TmV3R2FtZTogKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSxcbiAgICAgIGFkdmFuY2VEZWNhZGU6ICgpID0+IHRoaXMuYWR2YW5jZURlY2FkZSgpLFxuICAgICAgc2V0QWxsb2NhdGlvbjogKGlkLCBhbW91bnQpID0+IHRoaXMuc2V0UGlsbGFyRGlyZWN0KGlkLCBhbW91bnQpLFxuICAgICAgY2hvb3NlQ3Jpc2lzOiAoY2hvaWNlSWQpID0+IHRoaXMuY2hvb3NlQ3Jpc2lzKGNob2ljZUlkKSxcbiAgICAgIGRpc21pc3NNb2RhbDogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zaW0ucGVuZGluZ0NvbmNlcHRzLmxlbmd0aCA+IDApIHRoaXMuZGlzbWlzc0NvbmNlcHQoKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5zaW0udHV0b3JpYWxTdGVwID49IDApIHRoaXMuc2tpcFR1dG9yaWFsKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuZG9jdW1lbnQuZm9udHMucmVhZHkuZmluYWxseSgoKSA9PiB7XG4gIG5ldyBTdGV3YXJkc0dhbWUoKTtcbn0pO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAnYWxsb2NfdXAnXG4gIHwgJ2FsbG9jX2Rvd24nXG4gIHwgJ2RlY2FkZSdcbiAgfCAnY3Jpc2lzJ1xuICB8ICd2aWN0b3J5J1xuICB8ICdjb2xsYXBzZSc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9ob3Jpem9uLm1wMycsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gIGFsbG9jX3VwOiAnYXNzZXRzL2F1ZGlvL2FsbG9jX3VwLndhdicsXG4gIGFsbG9jX2Rvd246ICdhc3NldHMvYXVkaW8vYWxsb2NfZG93bi53YXYnLFxuICBkZWNhZGU6ICdhc3NldHMvYXVkaW8vZGVjYWRlLndhdicsXG4gIGNyaXNpczogJ2Fzc2V0cy9hdWRpby9jcmlzaXMud2F2JyxcbiAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby92aWN0b3J5LndhdicsXG4gIGNvbGxhcHNlOiAnYXNzZXRzL2F1ZGlvL2NvbGxhcHNlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgU3Rld2FyZEF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgIHNmeFZvbHVtZTogMC42MixcbiAgICBtdXRlU3RvcmFnZUtleTogJ3N0ZXdhcmRzX3RvbW9ycm93X211dGVkJyxcbiAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICB9KTtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgYXN5bmMgaW5pdEFuZFVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBTZnhLZXkpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIHsgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRFbnRyeSwgQ3Jpc2lzRXZlbnQsIEVyYUluZm8sIFBpbGxhckNvbmZpZywgVGhyZWF0Q29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBFUkFTOiBFcmFJbmZvW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnRXJhIEk6IFRoZSBBd2FrZW5pbmcnLFxuICAgIHN0YXJ0WWVhcjogMCxcbiAgICBlbmRZZWFyOiAxMDAsXG4gICAgdGhlbWU6ICdCdWlsZGluZyBmb3VuZGF0aW9ucyB3aGlsZSByZWNvZ25pemluZyBzbG93LW1vdmluZyByaXNrcy4nLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ0VyYSBJSTogVGhlIEdyZWF0IFRyYW5zaXRpb24nLFxuICAgIHN0YXJ0WWVhcjogMTAwLFxuICAgIGVuZFllYXI6IDIwMCxcbiAgICB0aGVtZTogJ1NoaWZ0aW5nIGVuZXJneSBncmlkcyBhbmQgcmVzdG9yaW5nIGxpdmluZyBzb2lscy4nLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgbmFtZTogJ0VyYSBJSUk6IFRoZSBSZXNpbGllbmNlIEFnZScsXG4gICAgc3RhcnRZZWFyOiAyMDAsXG4gICAgZW5kWWVhcjogMzAwLFxuICAgIHRoZW1lOiAnU2NhbGluZyBiaW8tZG9tZSBlY29zeXN0ZW1zIGFuZCBnbG9iYWwgaGVhbHRoIHNoaWVsZHMuJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdFcmEgSVY6IFRoZSBQbGFuZXRhcnkgSG9yaXpvbicsXG4gICAgc3RhcnRZZWFyOiAzMDAsXG4gICAgZW5kWWVhcjogNDAwLFxuICAgIHRoZW1lOiAnUHJvdGVjdGluZyBkZWVwLWZ1dHVyZSBnZW5lcmF0aW9ucyBmcm9tIHJhcmUgZ2xvYmFsIHNob2Nrcy4nLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDQsXG4gICAgbmFtZTogJ0VyYSBWOiBUaGUgR29sZGVuIENlbnR1cnknLFxuICAgIHN0YXJ0WWVhcjogNDAwLFxuICAgIGVuZFllYXI6IDUwMCxcbiAgICB0aGVtZTogJ1N1c3RhaW5pbmcgdGhyaXZpbmcgZmFtaWxpZXMgYW5kIGEgc2FmZSBob3Jpem9uIHRvIFllYXIgNTAwLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUElMTEFSUzogUGlsbGFyQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3BvdmVydHknLFxuICAgIG5hbWU6ICdQb3ZlcnR5IEFsbGV2aWF0aW9uJyxcbiAgICBjYXRlZ29yeTogJ3RvZGF5JyxcbiAgICBzaG9ydERlc2M6ICdGb29kLCBob3VzaW5nICYgb3Bwb3J0dW5pdHkgdG9kYXkuIEJvb3N0cyBQdWJsaWMgVHJ1c3QgJiBmdXR1cmUgYnVkZ2V0LicsXG4gICAgc3ByaXRlS2V5OiAnY29tbXVuaXR5X2h1YicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hlYWx0aGNhcmUnLFxuICAgIG5hbWU6ICdIZWFsdGhjYXJlICYgQ2xpbmljcycsXG4gICAgY2F0ZWdvcnk6ICd0b2RheScsXG4gICAgc2hvcnREZXNjOiAnUHJvdGVjdHMgZmFtaWxpZXMsIGxvd2VycyBXb3JrZXIgU3RyYWluICYgc2xvd3MgQW50aWJpb3RpYyBSZXNpc3RhbmNlLicsXG4gICAgc3ByaXRlS2V5OiAnY29tbXVuaXR5X2h1YicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NsZWFuRW5lcmd5JyxcbiAgICBuYW1lOiAnQ2xlYW4gRW5lcmd5IEdyaWQnLFxuICAgIGNhdGVnb3J5OiAnZnV0dXJlJyxcbiAgICBzaG9ydERlc2M6ICdTb2xhciAmIHdpbmQgc3BpcmVzIHRoYXQgc2xvdyBhbmQgcmV2ZXJzZSBDbGltYXRlIFRpcHBpbmcgUG9pbnRzLicsXG4gICAgc3ByaXRlS2V5OiAnY2xlYW5fZW5lcmd5JyxcbiAgICBjb25jZXB0SWQ6ICdjbGltYXRlX3RpcHBpbmcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwYW5kZW1pY1JlYWRpbmVzcycsXG4gICAgbmFtZTogJ1BhbmRlbWljIFJlYWRpbmVzcycsXG4gICAgY2F0ZWdvcnk6ICdmdXR1cmUnLFxuICAgIHNob3J0RGVzYzogJ1ZhY2NpbmVzICYgYmlvLWxhYnMgdGhhdCBjb21iYXQgQW50aWJpb3RpYyBSZXNpc3RhbmNlICYgb3V0YnJlYWtzLicsXG4gICAgc3ByaXRlS2V5OiAncmVzZWFyY2hfbGFiJyxcbiAgICBjb25jZXB0SWQ6ICdhbnRpYmlvdGljX3Jlc2lzdGFuY2UnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaW9Eb21lcycsXG4gICAgbmFtZTogJ0Jpby1Eb21lIEFncmljdWx0dXJlJyxcbiAgICBjYXRlZ29yeTogJ2Z1dHVyZScsXG4gICAgc2hvcnREZXNjOiAnQ2xvc2VkLWxvb3AgZmFybXMgdGhhdCBoZWFsIFNvaWwgRGVwbGV0aW9uICYgc2hpZWxkIGFnYWluc3QgZHJvdWdodHMuJyxcbiAgICBzcHJpdGVLZXk6ICdiaW9fZG9tZScsXG4gICAgY29uY2VwdElkOiAnc29pbF9kZXBsZXRpb24nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwbGFuZXRhcnlEZWZlbnNlJyxcbiAgICBuYW1lOiAnUGxhbmV0YXJ5IERlZmVuc2UnLFxuICAgIGNhdGVnb3J5OiAnZnV0dXJlJyxcbiAgICBzaG9ydERlc2M6ICdPcmJpdGFsIHNlbnNvcnMgJiBnbG9iYWwgc2hpZWxkcyBmb3IgcmFyZSBjZW50dXJ5LXNjYWxlIHRocmVhdHMuJyxcbiAgICBzcHJpdGVLZXk6ICdwbGFuZXRhcnlfZGVmZW5zZScsXG4gICAgY29uY2VwdElkOiAncGxhbmV0YXJ5X2RlZmVuc2UnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRIUkVBVFM6IFRocmVhdENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdzb2lsRGVwbGV0aW9uJyxcbiAgICBuYW1lOiAnU29pbCBEZXBsZXRpb24nLFxuICAgIHNob3J0RGVzYzogJ1RvcHNvaWwgbG9zcyB0aHJlYXRlbnMgZ2xvYmFsIGhhcnZlc3RzLicsXG4gICAgY29uY2VwdElkOiAnc29pbF9kZXBsZXRpb24nLFxuICAgIGNvbG9yOiAnI2Y1OWUwYicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FudGliaW90aWNSZXNpc3RhbmNlJyxcbiAgICBuYW1lOiAnQW50aWJpb3RpYyBSZXNpc3RhbmNlJyxcbiAgICBzaG9ydERlc2M6ICdCYWN0ZXJpYSBldm9sdmluZyBwYXN0IGV2ZXJ5ZGF5IG1lZGljaW5lcy4nLFxuICAgIGNvbmNlcHRJZDogJ2FudGliaW90aWNfcmVzaXN0YW5jZScsXG4gICAgY29sb3I6ICcjYzA4NGZjJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2xpbWF0ZVRpcHBpbmcnLFxuICAgIG5hbWU6ICdDbGltYXRlIFRpcHBpbmcgUG9pbnRzJyxcbiAgICBzaG9ydERlc2M6ICdXYXJtaW5nIGxvb3BzIHRoYXQgdHJpZ2dlciBleHRyZW1lIHdlYXRoZXIuJyxcbiAgICBjb25jZXB0SWQ6ICdjbGltYXRlX3RpcHBpbmcnLFxuICAgIGNvbG9yOiAnI2ZiNzE4NScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRFbnRyeT4gPSB7XG4gIHNvaWxfZGVwbGV0aW9uOiB7XG4gICAgaWQ6ICdzb2lsX2RlcGxldGlvbicsXG4gICAgdGl0bGU6ICdTb2lsIERlcGxldGlvbicsXG4gICAga2lja2VyOiAnU2xvdy1Nb3ZpbmcgVGhyZWF0IEV4cGxhaW5lZCcsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdIZWFsdGh5IHNvaWwgaXMgYWxpdmUgd2l0aCBudXRyaWVudHMgYW5kIG1pY3JvYmVzIHRoYXQgZ3JvdyBvdXIgZm9vZC4gV2hlbiBsYW5kIGlzIG92ZXItZmFybWVkIHdpdGhvdXQgcmVzdCBvciByZXN0b3JhdGlvbiwgc29pbCBsb3NlcyBpdHMgbnV0cmllbnRzIGFuZCB0dXJucyB0byBkdXN0IG92ZXIgZGVjYWRlcy4nLFxuICAgIGluR2FtZVRpcDpcbiAgICAgICdJbnZlc3QgaW4gQmlvLURvbWUgQWdyaWN1bHR1cmUgdG8gaGVhbCBTb2lsIERlcGxldGlvbiBhbmQgdW5sb2NrIHJlc2VydmUgaGFydmVzdHMgZHVyaW5nIE1lZ2EgRHJvdWdodHMuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1JlYWwtbGlmZSBmYXJtZXJzIHByb3RlY3QgdG9wc29pbCB0aHJvdWdoIGNyb3Agcm90YXRpb24sIGNvbXBvc3RpbmcsIGNvdmVyIGNyb3BzLCBhbmQgcHJlY2lzaW9uIHdhdGVyaW5nXHUyMDE0ZW5zdXJpbmcgZnV0dXJlIGdlbmVyYXRpb25zIGNhbiBzdGlsbCBncm93IGhlYWx0aHkgZm9vZC4nLFxuICB9LFxuICBhbnRpYmlvdGljX3Jlc2lzdGFuY2U6IHtcbiAgICBpZDogJ2FudGliaW90aWNfcmVzaXN0YW5jZScsXG4gICAgdGl0bGU6ICdBbnRpYmlvdGljIFJlc2lzdGFuY2UnLFxuICAgIGtpY2tlcjogJ1Nsb3ctTW92aW5nIFRocmVhdCBFeHBsYWluZWQnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnQW50aWJpb3RpY3MgYXJlIG1lZGljaW5lcyB0aGF0IGZpZ2h0IGJhY3RlcmlhbCBpbmZlY3Rpb25zLiBXaGVuIHRoZXkgYXJlIG92ZXJ1c2VkIG9yIG5vdCByZXNlYXJjaGVkIGZ1cnRoZXIsIGJhY3RlcmlhIGFkYXB0IGFuZCBiZWNvbWUgXCJzdXBlcmJ1Z3NcIiB0aGF0IG9yZGluYXJ5IG1lZGljaW5lIGNhbiBubyBsb25nZXIgc3RvcC4nLFxuICAgIGluR2FtZVRpcDpcbiAgICAgICdGdW5kIEhlYWx0aGNhcmUgJiBDbGluaWNzIGFsb25nc2lkZSBQYW5kZW1pYyBSZWFkaW5lc3MgdG8ga2VlcCBBbnRpYmlvdGljIFJlc2lzdGFuY2UgbG93IGFuZCBwcm90ZWN0IFB1YmxpYyBUcnVzdC4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnSW4gZXZlcnlkYXkgbGlmZSwgZmluaXNoaW5nIHByZXNjcmliZWQgbWVkaWNpbmUgY291cnNlcywgd2FzaGluZyBoYW5kcywgYW5kIGZ1bmRpbmcgbWVkaWNhbCByZXNlYXJjaCBoZWxwIGtlZXAgbGlmZS1zYXZpbmcgYW50aWJpb3RpY3MgZWZmZWN0aXZlIGZvciBldmVyeW9uZS4nLFxuICB9LFxuICBjbGltYXRlX3RpcHBpbmc6IHtcbiAgICBpZDogJ2NsaW1hdGVfdGlwcGluZycsXG4gICAgdGl0bGU6ICdDbGltYXRlIFRpcHBpbmcgUG9pbnRzJyxcbiAgICBraWNrZXI6ICdTbG93LU1vdmluZyBUaHJlYXQgRXhwbGFpbmVkJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0VhcnRoXHUyMDE5cyBjbGltYXRlIGlzIGxpa2UgYSBiYWxhbmNlZCBzZWVzYXcuIElmIGhlYXQgYnVpbGRzIHVwIHRvbyBmYXIsIG1lbHRpbmcgaWNlIGFuZCBkcnkgZm9yZXN0cyBjYW4gc3BlZWQgdXAgd2FybWluZyBvbiB0aGVpciBvd25cdTIwMTRtYWtpbmcgZHJvdWdodHMgYW5kIHN0b3JtcyBtdWNoIGhhcmRlciB0byBzdG9wLicsXG4gICAgaW5HYW1lVGlwOlxuICAgICAgJ1N0ZWFkeSBmdW5kaW5nIGluIENsZWFuIEVuZXJneSBHcmlkIGxvd2VycyBDbGltYXRlIFRpcHBpbmcgUG9pbnRzIGFuZCByZWR1Y2VzIHRoZSBjaGFuY2Ugb2Ygc2V2ZXJlIHdlYXRoZXIgY3Jpc2VzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdUcmFuc2l0aW9uaW5nIHRvIHNvbGFyLCB3aW5kLCBiYXR0ZXJ5IHN0b3JhZ2UsIGFuZCBlbmVyZ3ktZWZmaWNpZW50IGhvbWVzIHJlZHVjZXMgZ3JlZW5ob3VzZSBnYXNlcyBhbmQga2VlcHMgb3VyIHBsYW5ldCBzdGFibGUgZm9yIGtpZHMgZ3Jvd2luZyB1cCBhIGNlbnR1cnkgZnJvbSBub3cuJyxcbiAgfSxcbiAgbWVnYV9kcm91Z2h0OiB7XG4gICAgaWQ6ICdtZWdhX2Ryb3VnaHQnLFxuICAgIHRpdGxlOiAnTWVnYSBEcm91Z2h0ICYgRm9vZCBSZXNpbGllbmNlJyxcbiAgICBraWNrZXI6ICdTdWRkZW4gQ3Jpc2lzIEV4cGxhaW5lZCcsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdBIE1lZ2EgRHJvdWdodCBpcyBhIHNldmVyZSBtdWx0aS15ZWFyIGRyeSBzcGVsbCB0aGF0IGRyaWVzIHVwIHJpdmVycyBhbmQgY2F1c2VzIHJlZ2lvbmFsIGhhcnZlc3RzIHRvIGZhaWwuIEV2ZW4gc2hvcnQtdGVybSBidWRnZXRzIHN1ZGRlbmx5IGZhY2UgdXJnZW50IGZvb2Qgc2hvcnRhZ2VzLicsXG4gICAgaW5HYW1lVGlwOlxuICAgICAgJ1doZW4gYSBNZWdhIERyb3VnaHQgc3RyaWtlcywgeW91IG1heSBoYXZlIHRvIHdlaWdoIFdvcmtlciBTdHJhaW4gYWdhaW5zdCBFbWVyZ2VuY3kgTG9hbnNcdTIwMTR1bmxlc3MgeW91IGJ1aWx0IEJpby1Eb21lIEFncmljdWx0dXJlIGVhcmx5IScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdDaXRpZXMgcHJlcGFyZSBmb3IgZHJvdWdodHMgYnkgYnVpbGRpbmcgd2F0ZXIgcmVjeWNsaW5nIHBsYW50cywgZHJvdWdodC10b2xlcmFudCBjcm9wcywgYW5kIGVtZXJnZW5jeSBmb29kIHJlc2VydmVzIGJlZm9yZSBkcnkgeWVhcnMgYXJyaXZlLicsXG4gIH0sXG4gIHdvcmtlcl9zdHJhaW46IHtcbiAgICBpZDogJ3dvcmtlcl9zdHJhaW4nLFxuICAgIHRpdGxlOiAnV29ya2VyIFN0cmFpbiAmIEJ1cm5vdXQnLFxuICAgIGtpY2tlcjogJ0NpdmljIENvbmNlcHQgRXhwbGFpbmVkJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0Fza2luZyBmYXJtZXJzLCBudXJzZXMsIGFuZCBlbmdpbmVlcnMgdG8gd29yayBub25zdG9wIG92ZXJ0aW1lIGNhbiBzb2x2ZSBhbiBlbWVyZ2VuY3kgdG9kYXksIGJ1dCBleGhhdXN0ZWQgd29ya2VycyBnZXQgc2ljayBhbmQgbG9zZSB0cnVzdCBpbiBsZWFkZXJzaGlwLicsXG4gICAgaW5HYW1lVGlwOlxuICAgICAgJ0hpZ2ggV29ya2VyIFN0cmFpbiByZWR1Y2VzIFB1YmxpYyBUcnVzdCBlYWNoIGRlY2FkZS4gSW52ZXN0IGluIEhlYWx0aGNhcmUgJiBDbGluaWNzIG9yIGNob29zZSByZWxpZWYgcG9saWNpZXMgdG8gbGV0IGNvbW11bml0aWVzIHJlY292ZXIuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0hlYWx0aHkgd29ya3BsYWNlcyBiYWxhbmNlIHByb2R1Y3Rpdml0eSB3aXRoIHJlc3QsIGZhaXIgcGF5LCBhbmQgc2FmZXR5XHUyMDE0YmVjYXVzZSBidXJuZWQtb3V0IHRlYW1zIGNhbm5vdCBzdXN0YWluIGxvbmctdGVybSBwcm9ncmVzcy4nLFxuICB9LFxuICBlbWVyZ2VuY3lfbG9hbnM6IHtcbiAgICBpZDogJ2VtZXJnZW5jeV9sb2FucycsXG4gICAgdGl0bGU6ICdFbWVyZ2VuY3kgTG9hbnMgJiBJbnRlcmVzdCcsXG4gICAga2lja2VyOiAnRmluYW5jaWFsIExpdGVyYWN5IEV4cGxhaW5lZCcsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdCb3Jyb3dpbmcgbW9uZXkgZ2l2ZXMgeW91IGV4dHJhIGJ1ZGdldCByaWdodCBhd2F5IGR1cmluZyBhIGNyaXNpcywgYnV0IHlvdSBtdXN0IHBheSBpdCBiYWNrIG92ZXIgZnV0dXJlIGRlY2FkZXNcdTIwMTRwbHVzIGV4dHJhIGludGVyZXN0IG9uIHRvcCBvZiB3aGF0IHlvdSBib3Jyb3dlZC4nLFxuICAgIGluR2FtZVRpcDpcbiAgICAgICdFbWVyZ2VuY3kgTG9hbnMgYm9vc3QgeW91ciBidWRnZXQgaW1tZWRpYXRlbHksIGJ1dCBzdWJ0cmFjdCByZXBheW1lbnQgcG9pbnRzIGZyb20geW91ciBuZXh0IHNldmVyYWwgZGVjYWRlcy4gVXNlIHRoZW0gd2lzZWx5IScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdXaGV0aGVyIGl0IGlzIGEgZmFtaWx5IGxvYW4gb3IgYSBuYXRpb25hbCBidWRnZXQsIHVuZGVyc3RhbmRpbmcgaW50ZXJlc3QgaGVscHMgeW91IGRlY2lkZSB3aGVuIGJvcnJvd2luZyBpcyBhIHNtYXJ0IGJyaWRnZSB2ZXJzdXMgd2hlbiBpdCBjcmVhdGVzIGhlYXZ5IGZ1dHVyZSBkZWJ0LicsXG4gIH0sXG4gIHBsYW5ldGFyeV9kZWZlbnNlOiB7XG4gICAgaWQ6ICdwbGFuZXRhcnlfZGVmZW5zZScsXG4gICAgdGl0bGU6ICdQbGFuZXRhcnkgRGVmZW5zZSAmIExvbmd0ZXJtaXNtJyxcbiAgICBraWNrZXI6ICdEZWVwLUZ1dHVyZSBTYWZldHkgRXhwbGFpbmVkJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1NvbWUgcmFyZSBldmVudHNcdTIwMTRsaWtlIGxhcmdlIGFzdGVyb2lkcyBvciBzb2xhciBzdG9ybXNcdTIwMTRtaWdodCBvbmx5IGhhcHBlbiBvbmNlIGluIGNlbnR1cmllcywgeWV0IHRoZXkgY291bGQgdGhyZWF0ZW4gYWxsIG9mIGNpdmlsaXphdGlvbiBpZiBub2JvZHkgcHJlcGFyZXMgYWhlYWQgb2YgdGltZS4nLFxuICAgIGluR2FtZVRpcDpcbiAgICAgICdJbnZlc3RpbmcgaW4gUGxhbmV0YXJ5IERlZmVuc2UgYnVpbGRzIHlvdXIgRnV0dXJlIFNhZmV0eSBzY29yZSBhbmQgc2hpZWxkcyBFYXJ0aCBkdXJpbmcgbGF0ZS1jZW50dXJ5IGRlZXAtc3BhY2UgZXZlbnRzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdSZWFsIHNwYWNlIGFnZW5jaWVzIHRyYWNrIG5lYXItRWFydGggYXN0ZXJvaWRzIGFuZCB0ZXN0IGRlZmxlY3Rpb24gbWlzc2lvbnMgZGVjYWRlcyBpbiBhZHZhbmNlXHUyMDE0YSBjbGFzc2ljIGV4YW1wbGUgb2YgY2FyaW5nIGZvciBwZW9wbGUgbm90IHlldCBib3JuLicsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcERhdGEge1xuICBzdGVwOiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGJvZHk6IHN0cmluZztcbiAgdGFyZ2V0U2VsZWN0b3I/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwRGF0YVtdID0gW1xuICB7XG4gICAgc3RlcDogMCxcbiAgICB0aXRsZTogJ1dlbGNvbWUsIFN0ZXdhcmQgb2YgVG9tb3Jyb3chJyxcbiAgICBib2R5OiAnWW91ciBtaXNzaW9uIGlzIHRvIGd1aWRlIGh1bWFuaXR5IGZyb20gWWVhciAwIHRvIFllYXIgNTAwLiBLZWVwIFB1YmxpYyBUcnVzdCBhYm92ZSAwJSBhbmQgcHJldmVudCBhbGwgMyBTbG93LU1vdmluZyBUaHJlYXRzIGZyb20gcmVhY2hpbmcgMTAwJS4nLFxuICAgIHRhcmdldFNlbGVjdG9yOiAnI3RvcC1odWQnLFxuICB9LFxuICB7XG4gICAgc3RlcDogMSxcbiAgICB0aXRsZTogJzEuIENhcmUgZm9yIFRvZGF5XHUyMDE5cyBGYW1pbGllcycsXG4gICAgYm9keTogJ1VzZSB0aGUgKyBhbmQgXHUyMjEyIGJ1dHRvbnMgdW5kZXIgVG9kYXlcdTIwMTlzIFVyZ2VudCBOZWVkcyB0byBmdW5kIFBvdmVydHkgQWxsZXZpYXRpb24gYW5kIEhlYWx0aGNhcmUuIE5lZ2xlY3RpbmcgdG9kYXlcdTIwMTlzIG5lZWRzIHF1aWNrbHkgZXJvZGVzIFB1YmxpYyBUcnVzdCEnLFxuICAgIHRhcmdldFNlbGVjdG9yOiAnI3BhbmVsLXRvZGF5JyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDIsXG4gICAgdGl0bGU6ICcyLiBQcm90ZWN0IEZ1dHVyZSBDZW50dXJpZXMnLFxuICAgIGJvZHk6ICdJbnZlc3QgeW91ciByZW1haW5pbmcgYnVkZ2V0IGluIExvbmctSG9yaXpvbiBJbnZlc3RtZW50cyAoQ2xlYW4gRW5lcmd5LCBCaW8tRG9tZXMsIFBhbmRlbWljIFJlYWRpbmVzcywgUGxhbmV0YXJ5IERlZmVuc2UpIHRvIHN0b3Agc2xvdy1tb3ZpbmcgdGhyZWF0cyBmcm9tIGNvbXBvdW5kaW5nLicsXG4gICAgdGFyZ2V0U2VsZWN0b3I6ICcjcGFuZWwtZnV0dXJlJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDMsXG4gICAgdGl0bGU6ICczLiBBZHZhbmNlIFRocm91Z2ggdGhlIENlbnR1cmllcycsXG4gICAgYm9keTogJ1doZW4geW91ciBidWRnZXQgaXMgc2V0LCBjbGljayBcIkFkdmFuY2UgRGVjYWRlICgrMTAgWXJzKVwiIHRvIHdhdGNoIHlvdXIgY2l2aWxpemF0aW9uIGdyb3cgYWxvbmcgdGhlIHN1bnJpc2UgaG9yaXpvbiBhbmQgZmFjZSBuZXcgaGlzdG9yaWNhbCBtaWxlc3RvbmVzIScsXG4gICAgdGFyZ2V0U2VsZWN0b3I6ICcjYnRuLWFkdmFuY2UnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENSSVNFUzogUmVjb3JkPHN0cmluZywgQ3Jpc2lzRXZlbnQ+ID0ge1xuICBtZWdhX2Ryb3VnaHQ6IHtcbiAgICBpZDogJ21lZ2FfZHJvdWdodCcsXG4gICAgdGl0bGU6ICdDb250aW5lbnRhbCBNZWdhIERyb3VnaHQnLFxuICAgIGtpY2tlcjogJ1N1ZGRlbiBFbnZpcm9ubWVudGFsIENyaXNpcycsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnRml2ZSBzdHJhaWdodCB5ZWFycyB3aXRob3V0IHJhaW4gaGF2ZSBwYXJjaGVkIG1ham9yIHJpdmVyIHZhbGxleXMsIHRyaWdnZXJpbmcgcmVnaW9uYWwgYWdyaWN1bHR1cmFsIGNvbGxhcHNlLiBGYW1pbGllcyBuZWVkIGZvb2QgcmVsaWVmIGltbWVkaWF0ZWx5IScsXG4gICAgY29uY2VwdElkOiAnbWVnYV9kcm91Z2h0JyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3ZlcnRpbWUnLFxuICAgICAgICB0aXRsZTogJ1B1c2ggRW1lcmdlbmN5IEhhcnZlc3QgT3ZlcnRpbWUnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnTW9iaWxpemUgZXZlcnkgZmFybSBhbmQgbG9naXN0aWNzIHdvcmtlciBvbiBkb3VibGUgc2hpZnRzIHRvIHN0cmV0Y2ggcmVtYWluaW5nIGdyYWluIHN1cHBsaWVzIHdpdGhvdXQgYm9ycm93aW5nLicsXG4gICAgICAgIGVmZmVjdHNTdW1tYXJ5OiAnKzI1IFdvcmtlciBTdHJhaW4gXHUyMDIyIC02IFB1YmxpYyBUcnVzdCBcdTIwMjIgKzQgU29pbCBEZXBsZXRpb24nLFxuICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICBzLndvcmtlclN0cmFpbiA9IE1hdGgubWluKDEwMCwgcy53b3JrZXJTdHJhaW4gKyAyNSk7XG4gICAgICAgICAgcy5wdWJsaWNUcnVzdCA9IE1hdGgubWF4KDAsIHMucHVibGljVHJ1c3QgLSA2KTtcbiAgICAgICAgICBzLnRocmVhdHMuc29pbERlcGxldGlvbiA9IE1hdGgubWluKDEwMCwgcy50aHJlYXRzLnNvaWxEZXBsZXRpb24gKyA0KTtcbiAgICAgICAgICByZXR1cm4gJ1dvcmtlcnMgcHVsbGVkIGRvdWJsZSBzaGlmdHMgdG8gYXZlcnQgZmFtaW5lLCBsZWF2aW5nIGNvbW11bml0aWVzIGV4aGF1c3RlZC4nO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsb2FuJyxcbiAgICAgICAgdGl0bGU6ICdUYWtlIEVtZXJnZW5jeSBSZWxpZWYgTG9hbicsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdCb3Jyb3cgZ2xvYmFsIHJlc2VydmUgZnVuZHMgdG8gaW1wb3J0IGZvb2QgYW5kIHdhdGVyIGRlc2FsaW5hdGlvbiBraXRzIHJpZ2h0IGF3YXksIHBheWluZyBiYWNrIHByaW5jaXBhbCArIGludGVyZXN0IG92ZXIgNCBkZWNhZGVzLicsXG4gICAgICAgIGVmZmVjdHNTdW1tYXJ5OiAnKzYgSW1tZWRpYXRlIEJvbnVzIEJ1ZGdldCBcdTIwMjIgLTIgQnVkZ2V0L2RlY2FkZSAoNCBkZWNhZGVzKSBcdTIwMjIgKzQgUHVibGljIFRydXN0JyxcbiAgICAgICAgYXBwbHk6IChzKSA9PiB7XG4gICAgICAgICAgcy5ib251c0J1ZGdldCArPSA2O1xuICAgICAgICAgIHMucHVibGljVHJ1c3QgPSBNYXRoLm1pbigxMDAsIHMucHVibGljVHJ1c3QgKyA0KTtcbiAgICAgICAgICBzLmxvYW5zLnB1c2goe1xuICAgICAgICAgICAgaWQ6IGBsb2FuXyR7cy55ZWFyfWAsXG4gICAgICAgICAgICBsYWJlbDogJ0Ryb3VnaHQgUmVsaWVmIEJvbmQnLFxuICAgICAgICAgICAgcGF5bWVudFBlckRlY2FkZTogMixcbiAgICAgICAgICAgIGRlY2FkZXNSZW1haW5pbmc6IDQsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuICdFbWVyZ2VuY3kgZm9vZCByZWxpZWYgc3RhYmlsaXplZCBmYW1pbGllcywgdGhvdWdoIGxvYW4gcmVwYXltZW50cyB3aWxsIHdlaWdoIG9uIGZ1dHVyZSBidWRnZXRzLic7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Jpb2RvbWVfcmVzZXJ2ZScsXG4gICAgICAgIHRpdGxlOiAnT3BlbiBCaW8tRG9tZSBBZ3JpY3VsdHVyYWwgUmVzZXJ2ZXMnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnQ2hhbm5lbCBzdXJwbHVzIHdhdGVyLXJlY3ljbGVkIGNyb3BzIGZyb20geW91ciBCaW8tRG9tZSBuZXR3b3JrIGRpcmVjdGx5IHRvIGRyb3VnaHQtc3RyaWNrZW4gcmVnaW9ucy4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJ1JlcXVpcmVzIEJpby1Eb21lIExldmVsIDQrIFx1MjAyMiArOCBQdWJsaWMgVHJ1c3QgXHUyMDIyIC02IFNvaWwgRGVwbGV0aW9uJyxcbiAgICAgICAgcmVxdWlyZXNQaWxsYXI6IHsgaWQ6ICdiaW9Eb21lcycsIG1pbkxldmVsOiA0IH0sXG4gICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgIHMucHVibGljVHJ1c3QgPSBNYXRoLm1pbigxMDAsIHMucHVibGljVHJ1c3QgKyA4KTtcbiAgICAgICAgICBzLnRocmVhdHMuc29pbERlcGxldGlvbiA9IE1hdGgubWF4KDAsIHMudGhyZWF0cy5zb2lsRGVwbGV0aW9uIC0gNik7XG4gICAgICAgICAgcy53b3JrZXJTdHJhaW4gPSBNYXRoLm1heCgwLCBzLndvcmtlclN0cmFpbiAtIDgpO1xuICAgICAgICAgIHJldHVybiAnWW91ciBlYXJseSBCaW8tRG9tZSBpbnZlc3RtZW50cyBzYXZlZCBtaWxsaW9ucyBmcm9tIGZhbWluZSB3aXRoIHplcm8gZGVidCEnO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICBzdXBlcmJ1Z19vdXRicmVhazoge1xuICAgIGlkOiAnc3VwZXJidWdfb3V0YnJlYWsnLFxuICAgIHRpdGxlOiAnUmVzaXN0YW50IFN1cGVyYnVnIFdhdmUnLFxuICAgIGtpY2tlcjogJ1B1YmxpYyBIZWFsdGggQWxlcnQnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0hvc3BpdGFscyByZXBvcnQgYSBmYXN0LXNwcmVhZGluZyBpbmZlY3Rpb24gdGhhdCByZXNpc3RzIHN0YW5kYXJkIGFudGliaW90aWNzLiBDbGluaWNzIGFyZSBvdmVyd2hlbG1lZCBhbmQgZmFtaWxpZXMgYXJlIGFueGlvdXMuJyxcbiAgICBjb25jZXB0SWQ6ICdhbnRpYmlvdGljX3Jlc2lzdGFuY2UnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjbGluaWNfb3ZlcnRpbWUnLFxuICAgICAgICB0aXRsZTogJ1N0cmV0Y2ggSG9zcGl0YWwgU3RhZmYgJiBSYXRpb24gQ2FyZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnS2VlcCBjb3N0cyBkb3duIGJ5IGV4dGVuZGluZyBjbGluaWMgaG91cnMgd2hpbGUgbGFicyByYWNlIGZvciBhIG5ldyBjb21wb3VuZC4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJysyMiBXb3JrZXIgU3RyYWluIFx1MjAyMiAtNyBQdWJsaWMgVHJ1c3QgXHUyMDIyICs1IEFudGliaW90aWMgUmVzaXN0YW5jZScsXG4gICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgIHMud29ya2VyU3RyYWluID0gTWF0aC5taW4oMTAwLCBzLndvcmtlclN0cmFpbiArIDIyKTtcbiAgICAgICAgICBzLnB1YmxpY1RydXN0ID0gTWF0aC5tYXgoMCwgcy5wdWJsaWNUcnVzdCAtIDcpO1xuICAgICAgICAgIHMudGhyZWF0cy5hbnRpYmlvdGljUmVzaXN0YW5jZSA9IE1hdGgubWluKDEwMCwgcy50aHJlYXRzLmFudGliaW90aWNSZXNpc3RhbmNlICsgNSk7XG4gICAgICAgICAgcmV0dXJuICdOdXJzZXMgaGVsZCB0aGUgbGluZSB0aHJvdWdoIGdydWVsaW5nIHNoaWZ0cywgcmFpc2luZyBidXJub3V0IGFjcm9zcyBjbGluaWNzLic7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VtZXJnZW5jeV9ncmFudCcsXG4gICAgICAgIHRpdGxlOiAnSXNzdWUgQmlvLVJlc2VhcmNoIEVtZXJnZW5jeSBCb25kJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdCb3Jyb3cgZnVuZHMgdG8gZmFzdC10cmFjayBuZXcgYW50aW1pY3JvYmlhbHMgYW5kIG1vYmlsZSBjbGluaWNzIG5hdGlvbndpZGUuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICcrNCBCb251cyBCdWRnZXQgXHUyMDIyIC0yIEJ1ZGdldC9kZWNhZGUgKDMgZGVjYWRlcykgXHUyMDIyIC04IEFudGliaW90aWMgUmVzaXN0YW5jZScsXG4gICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgIHMuYm9udXNCdWRnZXQgKz0gNDtcbiAgICAgICAgICBzLnRocmVhdHMuYW50aWJpb3RpY1Jlc2lzdGFuY2UgPSBNYXRoLm1heCgwLCBzLnRocmVhdHMuYW50aWJpb3RpY1Jlc2lzdGFuY2UgLSA4KTtcbiAgICAgICAgICBzLmxvYW5zLnB1c2goe1xuICAgICAgICAgICAgaWQ6IGBsb2FuXyR7cy55ZWFyfWAsXG4gICAgICAgICAgICBsYWJlbDogJ0hlYWx0aCBSZXNlYXJjaCBCb25kJyxcbiAgICAgICAgICAgIHBheW1lbnRQZXJEZWNhZGU6IDIsXG4gICAgICAgICAgICBkZWNhZGVzUmVtYWluaW5nOiAzLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybiAnRW1lcmdlbmN5IHJlc2VhcmNoIGZ1bmRpbmcgaGFsdGVkIHRoZSBzdXBlcmJ1ZyB3YXZlIGF0IHRoZSBjb3N0IG9mIG11bHRpLWRlY2FkZSBkZWJ0Lic7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JhcGlkX3ZhY2NpbmUnLFxuICAgICAgICB0aXRsZTogJ0RlcGxveSBSYXBpZCBQYW5kZW1pYyBTaGllbGQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0FjdGl2YXRlIHByZS1idWlsdCB2YWNjaW5lIHBsYXRmb3JtcyBmcm9tIHlvdXIgUGFuZGVtaWMgUmVhZGluZXNzIGxhYnMuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdSZXF1aXJlcyBQYW5kZW1pYyBSZWFkaW5lc3MgTGV2ZWwgNSsgXHUyMDIyIC0xMiBBbnRpYmlvdGljIFJlc2lzdGFuY2UgXHUyMDIyICs3IFRydXN0JyxcbiAgICAgICAgcmVxdWlyZXNQaWxsYXI6IHsgaWQ6ICdwYW5kZW1pY1JlYWRpbmVzcycsIG1pbkxldmVsOiA1IH0sXG4gICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgIHMudGhyZWF0cy5hbnRpYmlvdGljUmVzaXN0YW5jZSA9IE1hdGgubWF4KDAsIHMudGhyZWF0cy5hbnRpYmlvdGljUmVzaXN0YW5jZSAtIDEyKTtcbiAgICAgICAgICBzLnB1YmxpY1RydXN0ID0gTWF0aC5taW4oMTAwLCBzLnB1YmxpY1RydXN0ICsgNyk7XG4gICAgICAgICAgcmV0dXJuICdQcmVwYXJlZG5lc3MgbGFicyBkZXBsb3llZCB0YXJnZXRlZCB0cmVhdG1lbnRzIHdpdGhpbiB3ZWVrc1x1MjAxNGEgdHJpdW1waCBvZiBmb3Jlc2lnaHQhJztcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgaGVhdHdhdmVfZ3JpZDoge1xuICAgIGlkOiAnaGVhdHdhdmVfZ3JpZCcsXG4gICAgdGl0bGU6ICdSZWNvcmQgSGVhdHdhdmUgJiBHcmlkIFN0cmFpbicsXG4gICAga2lja2VyOiAnQ2xpbWF0ZSBTdHJlc3MgRXZlbnQnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1N1c3RhaW5lZCBzdW1tZXIgdGVtcGVyYXR1cmVzIHB1c2ggcG93ZXIgZ3JpZHMgdG8gdGhlaXIgbGltaXQgYXMgbWlsbGlvbnMgb2YgaG9tZXMgcnVuIGNvb2xpbmcgc3lzdGVtcyBub25zdG9wLicsXG4gICAgY29uY2VwdElkOiAnY2xpbWF0ZV90aXBwaW5nJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZm9zc2lsX2JhY2t1cCcsXG4gICAgICAgIHRpdGxlOiAnRmlyZSBVcCBFbWVyZ2VuY3kgQ29hbCBQZWFrZXJzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdLZWVwIGxpZ2h0cyBvbiBpbW1lZGlhdGVseSB1c2luZyBsZWdhY3kgaGlnaC1jYXJib24gYmFja3VwIHBsYW50cy4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJys0IFB1YmxpYyBUcnVzdCBcdTIwMjIgKzEwIENsaW1hdGUgVGlwcGluZyBQb2ludHMnLFxuICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICBzLnB1YmxpY1RydXN0ID0gTWF0aC5taW4oMTAwLCBzLnB1YmxpY1RydXN0ICsgNCk7XG4gICAgICAgICAgcy50aHJlYXRzLmNsaW1hdGVUaXBwaW5nID0gTWF0aC5taW4oMTAwLCBzLnRocmVhdHMuY2xpbWF0ZVRpcHBpbmcgKyAxMCk7XG4gICAgICAgICAgcmV0dXJuICdMZWdhY3kgYmFja3VwIHBsYW50cyBwcmV2ZW50ZWQgYmxhY2tvdXRzIHRvZGF5LCBidXQgcHVzaGVkIHRoZSBjbGltYXRlIGNsb3NlciB0byB0aXBwaW5nLic7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JvbGxpbmdfY29uc2VydmF0aW9uJyxcbiAgICAgICAgdGl0bGU6ICdDb21tdW5pdHkgQ29vbGluZyBDZW50ZXJzICYgUmF0aW9uaW5nJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdDb29yZGluYXRlIG5laWdoYm9yaG9vZCBjb29saW5nIGh1YnMgYW5kIHRlbXBvcmFyeSBpbmR1c3RyaWFsIHNsb3dkb3ducy4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJy01IFB1YmxpYyBUcnVzdCBcdTIwMjIgKzEwIFdvcmtlciBTdHJhaW4gXHUyMDIyICsyIENsaW1hdGUgVGlwcGluZycsXG4gICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgIHMucHVibGljVHJ1c3QgPSBNYXRoLm1heCgwLCBzLnB1YmxpY1RydXN0IC0gNSk7XG4gICAgICAgICAgcy53b3JrZXJTdHJhaW4gPSBNYXRoLm1pbigxMDAsIHMud29ya2VyU3RyYWluICsgMTApO1xuICAgICAgICAgIHMudGhyZWF0cy5jbGltYXRlVGlwcGluZyA9IE1hdGgubWluKDEwMCwgcy50aHJlYXRzLmNsaW1hdGVUaXBwaW5nICsgMik7XG4gICAgICAgICAgcmV0dXJuICdOZWlnaGJvcmhvb2QgY29vbGluZyBjZW50ZXJzIGtlcHQgZW1pc3Npb25zIGxvdywgdGhvdWdoIGNpdGl6ZW5zIGZlbHQgdGhlIHN0cmFpbi4nO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjbGVhbl9taWNyb2dyaWQnLFxuICAgICAgICB0aXRsZTogJ0JhbGFuY2UgTG9hZCB3aXRoIENsZWFuIEJhdHRlcnkgU3BpcmVzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdVc2UgeW91ciBDbGVhbiBFbmVyZ3kgR3JpZFx1MjAxOXMgc3RvcmVkIHNvbGFyLXdpbmQgcmVzZXJ2ZXMgdG8gY29vbCBldmVyeSBjaXR5IGNsZWFubHkuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdSZXF1aXJlcyBDbGVhbiBFbmVyZ3kgTGV2ZWwgNisgXHUyMDIyICs2IFB1YmxpYyBUcnVzdCBcdTIwMjIgLTYgQ2xpbWF0ZSBUaXBwaW5nJyxcbiAgICAgICAgcmVxdWlyZXNQaWxsYXI6IHsgaWQ6ICdjbGVhbkVuZXJneScsIG1pbkxldmVsOiA2IH0sXG4gICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgIHMucHVibGljVHJ1c3QgPSBNYXRoLm1pbigxMDAsIHMucHVibGljVHJ1c3QgKyA2KTtcbiAgICAgICAgICBzLnRocmVhdHMuY2xpbWF0ZVRpcHBpbmcgPSBNYXRoLm1heCgwLCBzLnRocmVhdHMuY2xpbWF0ZVRpcHBpbmcgLSA2KTtcbiAgICAgICAgICByZXR1cm4gJ0NsZWFuIG1pY3JvZ3JpZHMgYWJzb3JiZWQgdGhlIGhlYXR3YXZlIHNlYW1sZXNzbHlcdTIwMTR6ZXJvIGJsYWNrb3V0cyBhbmQgZmFsbGluZyBlbWlzc2lvbnMhJztcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgYXN0ZXJvaWRfbmVhcl9taXNzOiB7XG4gICAgaWQ6ICdhc3Rlcm9pZF9uZWFyX21pc3MnLFxuICAgIHRpdGxlOiAnRGVlcC1TcGFjZSBBc3Rlcm9pZCBUcmFqZWN0b3J5JyxcbiAgICBraWNrZXI6ICdQbGFuZXRhcnkgSG9yaXpvbiBBbGVydCcsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnT2JzZXJ2YXRvcmllcyBkZXRlY3QgYSBraWxvbWV0ZXItd2lkZSBhc3Rlcm9pZCBvbiBhIGNsb3NlIG9yYml0YWwgY3Jvc3NpbmchIEFjdGluZyBlYXJseSBtYWtlcyBkZWZsZWN0aW9uIHNhZmUgYW5kIGluZXhwZW5zaXZlLicsXG4gICAgY29uY2VwdElkOiAncGxhbmV0YXJ5X2RlZmVuc2UnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjcmFzaF9wcm9ncmFtJyxcbiAgICAgICAgdGl0bGU6ICdFbWVyZ2VuY3kgQ3Jhc2gtRGVmbGVjdGlvbiBMb2FuJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdCb3Jyb3cgaGVhdmlseSB0byBhc3NlbWJsZSBhbiBlbWVyZ2VuY3kga2luZXRpYyBpbnRlcmNlcHRvciBtaXNzaW9uLicsXG4gICAgICAgIGVmZmVjdHNTdW1tYXJ5OiAnLTMgQnVkZ2V0L2RlY2FkZSAoNCBkZWNhZGVzKSBcdTIwMjIgKzYgRnV0dXJlIFNhZmV0eScsXG4gICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgIHMubG9hbnMucHVzaCh7XG4gICAgICAgICAgICBpZDogYGxvYW5fJHtzLnllYXJ9YCxcbiAgICAgICAgICAgIGxhYmVsOiAnT3JiaXRhbCBJbnRlcmNlcHRvciBMb2FuJyxcbiAgICAgICAgICAgIHBheW1lbnRQZXJEZWNhZGU6IDMsXG4gICAgICAgICAgICBkZWNhZGVzUmVtYWluaW5nOiA0LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHMucHVibGljVHJ1c3QgPSBNYXRoLm1pbigxMDAsIHMucHVibGljVHJ1c3QgKyAzKTtcbiAgICAgICAgICByZXR1cm4gJ1RoZSBydXNoZWQgaW50ZXJjZXB0b3IgbnVkZ2VkIHRoZSBhc3Rlcm9pZCBzYWZlbHkgcGFzdCBFYXJ0aCwgbGVhdmluZyBoZWF2eSBkZWJ0Lic7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29yYml0YWxfc2hpZWxkJyxcbiAgICAgICAgdGl0bGU6ICdMYXVuY2ggUGxhbm5lZCBHcmF2aXR5IFRyYWN0b3InLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1VzZSB5b3VyIGV4aXN0aW5nIFBsYW5ldGFyeSBEZWZlbnNlIGFycmF5IHRvIGdlbnRseSBzdGVlciB0aGUgYXN0ZXJvaWQgeWVhcnMgYWhlYWQuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICdSZXF1aXJlcyBQbGFuZXRhcnkgRGVmZW5zZSBMZXZlbCA0KyBcdTIwMjIgKzEwIFB1YmxpYyBUcnVzdCBcdTIwMjIgKzQgQm9udXMgQnVkZ2V0JyxcbiAgICAgICAgcmVxdWlyZXNQaWxsYXI6IHsgaWQ6ICdwbGFuZXRhcnlEZWZlbnNlJywgbWluTGV2ZWw6IDQgfSxcbiAgICAgICAgYXBwbHk6IChzKSA9PiB7XG4gICAgICAgICAgcy5wdWJsaWNUcnVzdCA9IE1hdGgubWluKDEwMCwgcy5wdWJsaWNUcnVzdCArIDEwKTtcbiAgICAgICAgICBzLmJvbnVzQnVkZ2V0ICs9IDQ7XG4gICAgICAgICAgcmV0dXJuICdZb3VyIFBsYW5ldGFyeSBEZWZlbnNlIGFycmF5IGRlZmxlY3RlZCB0aGUgYXN0ZXJvaWQgZWZmb3J0bGVzc2x5LCBpbnNwaXJpbmcgZ2xvYmFsIHVuaXR5ISc7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3dhaXRfYW5kX2hvcGUnLFxuICAgICAgICB0aXRsZTogJ0RlbGF5IEFjdGlvbiB0byBOZXh0IERlY2FkZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSG9wZSBvcmJpdGFsIGRyaWZ0IGNhcnJpZXMgaXQgY2xlYXIgd2l0aG91dCBzcGVuZGluZyBmdW5kcyBub3cuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICctMTQgUHVibGljIFRydXN0IFx1MjAyMiBIaWdoIFJpc2sgb2YgUmVnaW9uYWwgU2hvY2snLFxuICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICBzLnB1YmxpY1RydXN0ID0gTWF0aC5tYXgoMCwgcy5wdWJsaWNUcnVzdCAtIDE0KTtcbiAgICAgICAgICBzLnRocmVhdHMuY2xpbWF0ZVRpcHBpbmcgPSBNYXRoLm1pbigxMDAsIHMudGhyZWF0cy5jbGltYXRlVGlwcGluZyArIDgpO1xuICAgICAgICAgIHJldHVybiAnQSBmcmFnbWVudCBhaXJidXJzdCByYXR0bGVkIGNvYXN0bGluZXMgYW5kIHNob29rIGdsb2JhbCBjb25maWRlbmNlIGluIGxlYWRlcnNoaXAuJztcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgY2l2aWNfYnJlYWt0aHJvdWdoOiB7XG4gICAgaWQ6ICdjaXZpY19icmVha3Rocm91Z2gnLFxuICAgIHRpdGxlOiAnWW91dGggSW5ub3ZhdGlvbiBTdW1taXQnLFxuICAgIGtpY2tlcjogJ0luc3BpcmluZyBNaWxlc3RvbmUnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1N0dWRlbnRzIGFuZCBlbmdpbmVlcnMgYWNyb3NzIHlvdXIgY2l0aWVzIHByb3Bvc2UgYSBjZW50dXJ5LXNwYW5uaW5nIGNpdmljIGZlbGxvd3NoaXAuIFdoZXJlIHNob3VsZCB0aGVpciBlbmVyZ3kgZm9jdXM/JyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29tbXVuaXR5X2Nvb3BzJyxcbiAgICAgICAgdGl0bGU6ICdOZWlnaGJvcmhvb2QgRm9vZCAmIENhcmUgQ28tb3BzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdFbXBvd2VyIGxvY2FsIGZhbWlsaWVzIGRpcmVjdGx5IGFuZCByZWxpZXZlIHRpcmVkIGhlYWx0aGNhcmUgYW5kIGZhcm0gd29ya2Vycy4nLFxuICAgICAgICBlZmZlY3RzU3VtbWFyeTogJysxMCBQdWJsaWMgVHJ1c3QgXHUyMDIyIC0xNSBXb3JrZXIgU3RyYWluJyxcbiAgICAgICAgYXBwbHk6IChzKSA9PiB7XG4gICAgICAgICAgcy5wdWJsaWNUcnVzdCA9IE1hdGgubWluKDEwMCwgcy5wdWJsaWNUcnVzdCArIDEwKTtcbiAgICAgICAgICBzLndvcmtlclN0cmFpbiA9IE1hdGgubWF4KDAsIHMud29ya2VyU3RyYWluIC0gMTUpO1xuICAgICAgICAgIHJldHVybiAnTG9jYWwgY28tb3BzIGxpZnRlZCBzcGlyaXRzIGFuZCBnYXZlIGV4aGF1c3RlZCBjb21tdW5pdGllcyByb29tIHRvIGJyZWF0aGUuJztcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZnV0dXJlX2xhYnMnLFxuICAgICAgICB0aXRsZTogJ09wZW4tU291cmNlIEhvcml6b24gTGFicycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU2hhcmUgY2xlYW4gZW5lcmd5LCBzb2lsIGJpb2xvZ3ksIGFuZCBtZWRpY2FsIGRpc2NvdmVyaWVzIGZyZWVseSB3b3JsZHdpZGUuJyxcbiAgICAgICAgZWZmZWN0c1N1bW1hcnk6ICctNiB0byBBbGwgMyBTbG93LU1vdmluZyBUaHJlYXRzIFx1MjAyMiArNCBQdWJsaWMgVHJ1c3QnLFxuICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICBzLnRocmVhdHMuc29pbERlcGxldGlvbiA9IE1hdGgubWF4KDAsIHMudGhyZWF0cy5zb2lsRGVwbGV0aW9uIC0gNik7XG4gICAgICAgICAgcy50aHJlYXRzLmFudGliaW90aWNSZXNpc3RhbmNlID0gTWF0aC5tYXgoMCwgcy50aHJlYXRzLmFudGliaW90aWNSZXNpc3RhbmNlIC0gNik7XG4gICAgICAgICAgcy50aHJlYXRzLmNsaW1hdGVUaXBwaW5nID0gTWF0aC5tYXgoMCwgcy50aHJlYXRzLmNsaW1hdGVUaXBwaW5nIC0gNik7XG4gICAgICAgICAgcy5wdWJsaWNUcnVzdCA9IE1hdGgubWluKDEwMCwgcy5wdWJsaWNUcnVzdCArIDQpO1xuICAgICAgICAgIHJldHVybiAnT3Blbi1zb3VyY2UgYnJlYWt0aHJvdWdocyBwdXNoZWQgYmFjayBldmVyeSBzbG93LW1vdmluZyBnbG9iYWwgdGhyZWF0ISc7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG59O1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgUGlsbGFySWQsIFNpbVN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgTGFuZG1hcmtTbG90IHtcbiAga2V5OiBzdHJpbmc7XG4gIHBpbGxhcklkOiBQaWxsYXJJZDtcbiAgbGFiZWw6IHN0cmluZztcbiAgcmVsWDogbnVtYmVyOyAvLyAwLi4xIGFjcm9zcyBob3Jpem9uXG4gIHJlbFk6IG51bWJlcjsgLy8gMC4uMSBkb3duIHNjcmVlblxuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgc3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnbG93PzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgYm9iUGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExpZ2h0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEhvcml6b25TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYXJjR3JhcGhpY3M/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbW90ZUdyYXBoaWNzPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhhemVPdmVybGF5PzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBwdWxzZUNpcmNsZT86IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG5cbiAgcHJpdmF0ZSBsYW5kbWFya3M6IExhbmRtYXJrU2xvdFtdID0gW1xuICAgIHtcbiAgICAgIGtleTogJ2NsZWFuX2VuZXJneScsXG4gICAgICBwaWxsYXJJZDogJ2NsZWFuRW5lcmd5JyxcbiAgICAgIGxhYmVsOiAnQ2xlYW4gRW5lcmd5IEdyaWQnLFxuICAgICAgcmVsWDogMC4zMSxcbiAgICAgIHJlbFk6IDAuNjgsXG4gICAgICBiYXNlU2NhbGU6IDAuNDQsXG4gICAgICBib2JQaGFzZTogMC4yLFxuICAgIH0sXG4gICAge1xuICAgICAga2V5OiAnYmlvX2RvbWUnLFxuICAgICAgcGlsbGFySWQ6ICdiaW9Eb21lcycsXG4gICAgICBsYWJlbDogJ0Jpby1Eb21lIEFncmljdWx0dXJlJyxcbiAgICAgIHJlbFg6IDAuNDA1LFxuICAgICAgcmVsWTogMC43MSxcbiAgICAgIGJhc2VTY2FsZTogMC40NixcbiAgICAgIGJvYlBoYXNlOiAxLjQsXG4gICAgfSxcbiAgICB7XG4gICAgICBrZXk6ICdjb21tdW5pdHlfaHViJyxcbiAgICAgIHBpbGxhcklkOiAncG92ZXJ0eScsXG4gICAgICBsYWJlbDogJ0NvbW11bml0eSAmIEhlYWx0aGNhcmUgSHViJyxcbiAgICAgIHJlbFg6IDAuNSxcbiAgICAgIHJlbFk6IDAuNzMsXG4gICAgICBiYXNlU2NhbGU6IDAuNDgsXG4gICAgICBib2JQaGFzZTogMi4zLFxuICAgIH0sXG4gICAge1xuICAgICAga2V5OiAncmVzZWFyY2hfbGFiJyxcbiAgICAgIHBpbGxhcklkOiAncGFuZGVtaWNSZWFkaW5lc3MnLFxuICAgICAgbGFiZWw6ICdQYW5kZW1pYyBCaW8tUmVzZWFyY2ggTGFiJyxcbiAgICAgIHJlbFg6IDAuNTk1LFxuICAgICAgcmVsWTogMC43LFxuICAgICAgYmFzZVNjYWxlOiAwLjQ1LFxuICAgICAgYm9iUGhhc2U6IDMuMSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGtleTogJ3BsYW5ldGFyeV9kZWZlbnNlJyxcbiAgICAgIHBpbGxhcklkOiAncGxhbmV0YXJ5RGVmZW5zZScsXG4gICAgICBsYWJlbDogJ1BsYW5ldGFyeSBEZWZlbnNlIEFycmF5JyxcbiAgICAgIHJlbFg6IDAuNjksXG4gICAgICByZWxZOiAwLjY3LFxuICAgICAgYmFzZVNjYWxlOiAwLjQ0LFxuICAgICAgYm9iUGhhc2U6IDQuNSxcbiAgICB9LFxuICBdO1xuXG4gIHByaXZhdGUgbW90ZXM6IExpZ2h0TW90ZVtdID0gW107XG4gIHByaXZhdGUgc2ltU25hcHNob3Q6IFNpbVN0YXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgcHVsc2VQcm9ncmVzcyA9IDE7XG4gIHByaXZhdGUgb25MYW5kbWFya0NsaWNrPzogKHBpbGxhcklkOiBQaWxsYXJJZCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlYWR5PzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0hvcml6b25TY2VuZScgfSk7XG4gIH1cblxuICBzZXRDYWxsYmFja3MoY2FsbGJhY2tzOiB7XG4gICAgb25MYW5kbWFya0NsaWNrPzogKHBpbGxhcklkOiBQaWxsYXJJZCkgPT4gdm9pZDtcbiAgICBvblJlYWR5PzogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMub25MYW5kbWFya0NsaWNrID0gY2FsbGJhY2tzLm9uTGFuZG1hcmtDbGljaztcbiAgICB0aGlzLm9uUmVhZHkgPSBjYWxsYmFja3Mub25SZWFkeTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdW5yaXNlX2hvcml6b24nLCAnYXNzZXRzL2JhY2tncm91bmRzL3N1bnJpc2VfaG9yaXpvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NsZWFuX2VuZXJneScsICdhc3NldHMvc3ByaXRlcy9jbGVhbl9lbmVyZ3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiaW9fZG9tZScsICdhc3NldHMvc3ByaXRlcy9iaW9fZG9tZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvbW11bml0eV9odWInLCAnYXNzZXRzL3Nwcml0ZXMvY29tbXVuaXR5X2h1Yi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Jlc2VhcmNoX2xhYicsICdhc3NldHMvc3ByaXRlcy9yZXNlYXJjaF9sYWIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGFuZXRhcnlfZGVmZW5zZScsICdhc3NldHMvc3ByaXRlcy9wbGFuZXRhcnlfZGVmZW5zZS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMucHVsc2VQcm9ncmVzcyA9IDE7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N1bnJpc2VfaG9yaXpvbicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5hcmNHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5tb3RlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuaGF6ZU92ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHhmZjZiNGEsIDApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoNSk7XG5cbiAgICB0aGlzLnB1bHNlQ2lyY2xlID0gdGhpcy5hZGRcbiAgICAgIC5hcmMoMCwgMCwgNDAsIDAsIDM2MCwgZmFsc2UsIDB4ZjZjNDUzLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDQsIDB4ZmRlNmE4LCAwKVxuICAgICAgLnNldERlcHRoKDMpO1xuXG4gICAgLy8gQ3JlYXRlIGxhbmRtYXJrIHNwcml0ZXNcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5sYW5kbWFya3MpIHtcbiAgICAgIHNsb3QuZ2xvdyA9IHRoaXMuYWRkXG4gICAgICAgIC5hcmMoMCwgMCwgMzgsIDAsIDM2MCwgZmFsc2UsIDB4ZjZjNDUzLCAwLjE2KVxuICAgICAgICAuc2V0RGVwdGgoNSk7XG4gICAgICBzbG90LnNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCBzbG90LmtleSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuODUpXG4gICAgICAgIC5zZXREZXB0aCg2KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBzbG90LnNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMub25MYW5kbWFya0NsaWNrPy4oc2xvdC5waWxsYXJJZCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTZWVkIGZsb2F0aW5nIHN1bnJpc2UgbGlnaHQgbW90ZXNcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogMC44NSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDEyLFxuICAgICAgICB2eTogLTAuMDA4IC0gTWF0aC5yYW5kb20oKSAqIDAuMDE0LFxuICAgICAgICByYWRpdXM6IDEuNSArIE1hdGgucmFuZG9tKCkgKiAyLjgsXG4gICAgICAgIGFscGhhOiAwLjIgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gMHhmZGU2YTggOiBpICUgMyA9PT0gMSA/IDB4MmRkNGJmIDogMHhmZjlmODcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLnNpbVNuYXBzaG90KSB7XG4gICAgICB0aGlzLnN5bmNTdGF0ZSh0aGlzLnNpbVNuYXBzaG90KTtcbiAgICB9XG4gICAgdGhpcy5vblJlYWR5Py4oKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZyB8fCAhdGhpcy5oYXplT3ZlcmxheSkgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXItc2NhbGUgdGhlIDIwNDh4MTAyNCBzdW5yaXNlIGhvcml6b24gY2xlYW5seVxuICAgIGNvbnN0IHNjYWxlWCA9IHcgLyAyMDQ4O1xuICAgIGNvbnN0IHNjYWxlWSA9IGggLyAxMDI0O1xuICAgIGNvbnN0IGNvdmVyID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoY292ZXIpO1xuICAgIHRoaXMuaGF6ZU92ZXJsYXkuc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZSh3LCBoKTtcblxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHcsIGgpO1xuICAgIGNvbnN0IGlzTmFycm93ID0gdyA8IDcyMDtcbiAgICBjb25zdCByZXNwb25zaXZlRmFjdG9yID0gTWF0aC5tYXgoMC40MiwgTWF0aC5taW4oMS4wNSwgbWluRGltIC8gNzIwKSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubGFuZG1hcmtzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5sYW5kbWFya3NbaV07XG4gICAgICAvLyBPbiBuYXJyb3cgcG9ydHJhaXQgc2NyZWVucywgc3ByZWFkIGxhbmRtYXJrcyBuaWNlbHkgYWNyb3NzIHRoZSB1cHBlci1taWQgaG9yaXpvblxuICAgICAgY29uc3QgcnggPSBpc05hcnJvdyA/IDAuMTQgKyBpICogMC4xOCA6IHNsb3QucmVsWDtcbiAgICAgIGNvbnN0IHJ5ID0gaXNOYXJyb3cgPyAwLjUyICsgKGkgJSAyKSAqIDAuMDYgOiBzbG90LnJlbFk7XG4gICAgICBjb25zdCBzeCA9IHcgKiByeDtcbiAgICAgIGNvbnN0IHN5ID0gaCAqIHJ5O1xuXG4gICAgICBjb25zdCBpbnZlc3RMZXZlbCA9IHRoaXMuZ2V0U2xvdEludmVzdG1lbnQoc2xvdCk7XG4gICAgICBjb25zdCBncm93dGhTY2FsZSA9IDAuNzIgKyBNYXRoLm1pbigwLjQ4LCBpbnZlc3RMZXZlbCAqIDAuMDMyKTtcbiAgICAgIGNvbnN0IGZpbmFsU2NhbGUgPSBzbG90LmJhc2VTY2FsZSAqIHJlc3BvbnNpdmVGYWN0b3IgKiBncm93dGhTY2FsZTtcblxuICAgICAgc2xvdC5zcHJpdGU/LnNldFBvc2l0aW9uKHN4LCBzeSkuc2V0U2NhbGUoZmluYWxTY2FsZSk7XG4gICAgICBzbG90Lmdsb3c/LnNldFBvc2l0aW9uKHN4LCBzeSAtIDE0ICogcmVzcG9uc2l2ZUZhY3Rvcikuc2V0U2NhbGUoZmluYWxTY2FsZSAqIDEuNDUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2xvdEludmVzdG1lbnQoc2xvdDogTGFuZG1hcmtTbG90KTogbnVtYmVyIHtcbiAgICBpZiAoIXRoaXMuc2ltU25hcHNob3QpIHJldHVybiAyO1xuICAgIGlmIChzbG90LnBpbGxhcklkID09PSAncG92ZXJ0eScpIHtcbiAgICAgIHJldHVybiAoXG4gICAgICAgIHRoaXMuc2ltU25hcHNob3QuY3VtdWxhdGl2ZUludmVzdC5wb3ZlcnR5ICtcbiAgICAgICAgdGhpcy5zaW1TbmFwc2hvdC5jdW11bGF0aXZlSW52ZXN0LmhlYWx0aGNhcmUgK1xuICAgICAgICB0aGlzLnNpbVNuYXBzaG90LmFsbG9jYXRpb25zLnBvdmVydHkgK1xuICAgICAgICB0aGlzLnNpbVNuYXBzaG90LmFsbG9jYXRpb25zLmhlYWx0aGNhcmVcbiAgICAgICkgKiAwLjU7XG4gICAgfVxuICAgIHJldHVybiAoXG4gICAgICB0aGlzLnNpbVNuYXBzaG90LmN1bXVsYXRpdmVJbnZlc3Rbc2xvdC5waWxsYXJJZF0gK1xuICAgICAgdGhpcy5zaW1TbmFwc2hvdC5hbGxvY2F0aW9uc1tzbG90LnBpbGxhcklkXVxuICAgICk7XG4gIH1cblxuICBzeW5jU3RhdGUoc3RhdGU6IFNpbVN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5zaW1TbmFwc2hvdCA9IHN0YXRlO1xuICAgIGlmICghdGhpcy5zeXMgfHwgIXRoaXMuc2NlbmU/LmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBVcGRhdGUgbGFuZG1hcmsgYnJpZ2h0bmVzcyBiYXNlZCBvbiBhY3RpdmUgZnVuZGluZ1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLmxhbmRtYXJrcykge1xuICAgICAgaWYgKCFzbG90LnNwcml0ZSB8fCAhc2xvdC5nbG93KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGFjdGl2ZUFsbG9jID1cbiAgICAgICAgc2xvdC5waWxsYXJJZCA9PT0gJ3BvdmVydHknXG4gICAgICAgICAgPyBzdGF0ZS5hbGxvY2F0aW9ucy5wb3ZlcnR5ICsgc3RhdGUuYWxsb2NhdGlvbnMuaGVhbHRoY2FyZVxuICAgICAgICAgIDogc3RhdGUuYWxsb2NhdGlvbnNbc2xvdC5waWxsYXJJZF07XG4gICAgICBjb25zdCBhbHBoYSA9IGFjdGl2ZUFsbG9jID4gMCA/IDEgOiAwLjcyO1xuICAgICAgc2xvdC5zcHJpdGUuc2V0QWxwaGEoYWxwaGEpO1xuICAgICAgc2xvdC5nbG93LnNldEZpbGxTdHlsZShhY3RpdmVBbGxvYyA+IDAgPyAweGY2YzQ1MyA6IDB4N2RkM2ZjLCBhY3RpdmVBbGxvYyA+IDAgPyAwLjI0IDogMC4wOCk7XG4gICAgfVxuXG4gICAgLy8gRW52aXJvbm1lbnRhbCBoYXplIHJlZmxlY3RzIHNsb3ctbW92aW5nIHRocmVhdHMgb3IgYWN0aXZlIE1lZ2EgRHJvdWdodFxuICAgIGlmICh0aGlzLmhhemVPdmVybGF5KSB7XG4gICAgICBjb25zdCBhdmdUaHJlYXQgPVxuICAgICAgICAoc3RhdGUudGhyZWF0cy5zb2lsRGVwbGV0aW9uICtcbiAgICAgICAgICBzdGF0ZS50aHJlYXRzLmFudGliaW90aWNSZXNpc3RhbmNlICtcbiAgICAgICAgICBzdGF0ZS50aHJlYXRzLmNsaW1hdGVUaXBwaW5nKSAvXG4gICAgICAgIDM7XG4gICAgICBjb25zdCBkcm91Z2h0Qm9vc3QgPSBzdGF0ZS5hY3RpdmVDcmlzaXNJZCA9PT0gJ21lZ2FfZHJvdWdodCcgPyAwLjE2IDogMDtcbiAgICAgIGNvbnN0IGhhemVBbHBoYSA9IE1hdGgubWF4KDAsICgoYXZnVGhyZWF0IC0gMzgpIC8gMTAwKSAqIDAuMzIpICsgZHJvdWdodEJvb3N0O1xuICAgICAgY29uc3QgaGF6ZUNvbG9yID1cbiAgICAgICAgc3RhdGUuYWN0aXZlQ3Jpc2lzSWQgPT09ICdtZWdhX2Ryb3VnaHQnIHx8IHN0YXRlLnRocmVhdHMuc29pbERlcGxldGlvbiA+IDU1XG4gICAgICAgICAgPyAweGQ5NzcwNlxuICAgICAgICAgIDogMHhlMTFkNDg7XG4gICAgICB0aGlzLmhhemVPdmVybGF5LnNldEZpbGxTdHlsZShoYXplQ29sb3IsIE1hdGgubWluKDAuMzIsIGhhemVBbHBoYSkpO1xuICAgIH1cbiAgfVxuXG4gIHRyaWdnZXJEZWNhZGVTd2VlcCgpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlUHJvZ3Jlc3MgPSAwO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuZHJhd0NlbnR1cnlCYW5kcyh3LCBoKTtcbiAgICB0aGlzLnVwZGF0ZU1vdGVzKHcsIGgsIGR0KTtcbiAgICB0aGlzLnVwZGF0ZVB1bHNlKHcsIGgsIGR0KTtcblxuICAgIC8vIEdlbnRsZSBsaXZpbmcgZmxvYXQgb24gbGFuZG1hcmsgZ2xvd3NcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5sYW5kbWFya3MpIHtcbiAgICAgIGlmIChzbG90Lmdsb3cpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4xICsgc2xvdC5ib2JQaGFzZSkgKiAwLjA4O1xuICAgICAgICBzbG90Lmdsb3cuc2V0QWxwaGEoMC4xNCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSArIHNsb3QuYm9iUGhhc2UpICogMC4wNik7XG4gICAgICAgIHNsb3QuZ2xvdy5zZXRTY2FsZShzbG90Lmdsb3cuc2NhbGVYICogMC45NiArIHB1bHNlICogMC4wNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2VudHVyeUJhbmRzKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFyY0dyYXBoaWNzKSByZXR1cm47XG4gICAgY29uc3QgZyA9IHRoaXMuYXJjR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNjg7XG4gICAgY29uc3QgYmFzZVJhZGl1cyA9IE1hdGgubWluKHcsIGgpICogMC4yNjtcbiAgICBjb25zdCBwcm9ncmVzcyA9IHRoaXMuc2ltU25hcHNob3QgPyB0aGlzLnNpbVNuYXBzaG90LnllYXIgLyA1MDAgOiAwLjE1O1xuXG4gICAgY29uc3QgYmFuZENvbG9ycyA9IFsweDNiNGNjMCwgMHgyZGQ0YmYsIDB4ZjZjNDUzLCAweGZmOGM0MiwgMHhmZjZiNGFdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICBjb25zdCByID0gYmFzZVJhZGl1cyArIGkgKiAoTWF0aC5taW4odywgaCkgKiAwLjA4NSk7XG4gICAgICBjb25zdCBlcmFTdGFydCA9IGkgKiAwLjI7XG4gICAgICBjb25zdCBlcmFGaWxsID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHByb2dyZXNzIC0gZXJhU3RhcnQpIC8gMC4yKSk7XG5cbiAgICAgIC8vIFN1YnRsZSBiYWNrZ3JvdW5kIGFyY1xuICAgICAgZy5saW5lU3R5bGUoMywgYmFuZENvbG9yc1tpXSwgMC4xNCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoY3gsIGN5LCByLCBNYXRoLlBJLCBNYXRoLlBJICogMiwgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIExpdCBwcm9ncmVzcyBhcmMgZm9yIGNvbXBsZXRlZC9hY3RpdmUgY2VudHVyeVxuICAgICAgaWYgKGVyYUZpbGwgPiAwKSB7XG4gICAgICAgIGNvbnN0IGdsb3dBbHBoYSA9IDAuMzggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjggKyBpKSAqIDAuMTtcbiAgICAgICAgZy5saW5lU3R5bGUoNSwgYmFuZENvbG9yc1tpXSwgZ2xvd0FscGhhKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5hcmMoY3gsIGN5LCByLCBNYXRoLlBJLCBNYXRoLlBJICsgTWF0aC5QSSAqIGVyYUZpbGwsIGZhbHNlKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNb3Rlcyh3OiBudW1iZXIsIGg6IG51bWJlciwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5tb3RlR3JhcGhpY3MpIHJldHVybjtcbiAgICBjb25zdCBnID0gdGhpcy5tb3RlR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0ueSA8IC0wLjAyKSB7XG4gICAgICAgIG0ueSA9IDAuODU7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAobS54IDwgMCkgbS54ID0gMTtcbiAgICAgIGlmIChtLnggPiAxKSBtLnggPSAwO1xuXG4gICAgICBjb25zdCB0d2lua2xlID0gbS5hbHBoYSAqICgwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuNCArIG0ueCAqIDE4KSk7XG4gICAgICBnLmZpbGxTdHlsZShtLmNvbG9yLCB0d2lua2xlKTtcbiAgICAgIGcuZmlsbENpcmNsZShtLnggKiB3LCBtLnkgKiBoLCBtLnJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQdWxzZSh3OiBudW1iZXIsIGg6IG51bWJlciwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5wdWxzZUNpcmNsZSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnB1bHNlUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICB0aGlzLnB1bHNlUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnB1bHNlUHJvZ3Jlc3MgKyBkdCAqIDEuMzUpO1xuICAgICAgY29uc3QgbWF4UiA9IE1hdGguaHlwb3QodywgaCkgKiAwLjY7XG4gICAgICBjb25zdCByID0gMzAgKyB0aGlzLnB1bHNlUHJvZ3Jlc3MgKiBtYXhSO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHRoaXMucHVsc2VQcm9ncmVzcykgKiAwLjY1O1xuICAgICAgdGhpcy5wdWxzZUNpcmNsZVxuICAgICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNjYpXG4gICAgICAgIC5zZXRSYWRpdXMocilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDUsIDB4ZmRlNmE4LCBhbHBoYSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHVsc2VDaXJjbGUuc2V0U3Ryb2tlU3R5bGUoMCwgMHhmZGU2YTgsIDApO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENPTkNFUFRTLCBDUklTRVMsIEVSQVMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBQaWxsYXJJZCwgU2ltU3RhdGUsIFRocmVhdElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVhfWUVBUiA9IDUwMDtcbmV4cG9ydCBjb25zdCBZRUFSU19QRVJfREVDQURFID0gMTA7XG5leHBvcnQgY29uc3QgTUFYX1BJTExBUl9BTExPQyA9IDU7XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoc2tpcFR1dG9yaWFsID0gZmFsc2UpOiBTaW1TdGF0ZSB7XG4gIGNvbnN0IHN0YXRlOiBTaW1TdGF0ZSA9IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgeWVhcjogMCxcbiAgICBkZWNhZGU6IDAsXG4gICAgZXJhSW5kZXg6IDAsXG4gICAgYmFzZUJ1ZGdldDogMTAsXG4gICAgYm9udXNCdWRnZXQ6IDAsXG4gICAgYWxsb2NhdGlvbnM6IHtcbiAgICAgIHBvdmVydHk6IDIsXG4gICAgICBoZWFsdGhjYXJlOiAyLFxuICAgICAgY2xlYW5FbmVyZ3k6IDIsXG4gICAgICBwYW5kZW1pY1JlYWRpbmVzczogMSxcbiAgICAgIGJpb0RvbWVzOiAyLFxuICAgICAgcGxhbmV0YXJ5RGVmZW5zZTogMSxcbiAgICB9LFxuICAgIGN1bXVsYXRpdmVJbnZlc3Q6IHtcbiAgICAgIHBvdmVydHk6IDAsXG4gICAgICBoZWFsdGhjYXJlOiAwLFxuICAgICAgY2xlYW5FbmVyZ3k6IDAsXG4gICAgICBwYW5kZW1pY1JlYWRpbmVzczogMCxcbiAgICAgIGJpb0RvbWVzOiAwLFxuICAgICAgcGxhbmV0YXJ5RGVmZW5zZTogMCxcbiAgICB9LFxuICAgIHB1YmxpY1RydXN0OiA3NCxcbiAgICBmdXR1cmVTYWZldHk6IDY4LFxuICAgIHdvcmtlclN0cmFpbjogMTAsXG4gICAgdGhyZWF0czoge1xuICAgICAgc29pbERlcGxldGlvbjogMjIsXG4gICAgICBhbnRpYmlvdGljUmVzaXN0YW5jZTogMTgsXG4gICAgICBjbGltYXRlVGlwcGluZzogMjQsXG4gICAgfSxcbiAgICBsb2FuczogW10sXG4gICAgc2NvcmU6IDAsXG4gICAgbGFzdERlY2FkZVN1bW1hcnk6ICdZZWFyIDA6IEJhbGFuY2UgdG9kYXlcdTIwMTlzIGZhbWlsaWVzIHdpdGggdGhlIGNlbnR1cmllcyBhaGVhZC4nLFxuICAgIHNlZW5Db25jZXB0czogW10sXG4gICAgc2VlbkNyaXNlczogW10sXG4gICAgcGVuZGluZ0NvbmNlcHRzOiBbXSxcbiAgICBhY3RpdmVDcmlzaXNJZDogbnVsbCxcbiAgICB0dXRvcmlhbFN0ZXA6IHNraXBUdXRvcmlhbCA/IC0xIDogMCxcbiAgICBjb2xsYXBzZVJlYXNvbjogbnVsbCxcbiAgICBsZWdhY3lUaXRsZTogbnVsbCxcbiAgfTtcbiAgcmVjb21wdXRlRGVyaXZlZChzdGF0ZSk7XG4gIHJldHVybiBzdGF0ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldExvYW5QYXltZW50VG90YWwoc3RhdGU6IFNpbVN0YXRlKTogbnVtYmVyIHtcbiAgcmV0dXJuIHN0YXRlLmxvYW5zLnJlZHVjZSgoc3VtLCBsKSA9PiBzdW0gKyBsLnBheW1lbnRQZXJEZWNhZGUsIDApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QXZhaWxhYmxlQnVkZ2V0KHN0YXRlOiBTaW1TdGF0ZSk6IG51bWJlciB7XG4gIGNvbnN0IHByb3NwZXJpdHlCb251cyA9IHN0YXRlLnB1YmxpY1RydXN0ID49IDc1ID8gMiA6IHN0YXRlLnB1YmxpY1RydXN0ID49IDUwID8gMSA6IDA7XG4gIGNvbnN0IGVyYVNjYWxlID0gTWF0aC5mbG9vcihzdGF0ZS5lcmFJbmRleCAqIDAuNSk7XG4gIGNvbnN0IGRlYnREcmFnID0gZ2V0TG9hblBheW1lbnRUb3RhbChzdGF0ZSk7XG4gIHJldHVybiBNYXRoLm1heCg0LCBzdGF0ZS5iYXNlQnVkZ2V0ICsgcHJvc3Blcml0eUJvbnVzICsgZXJhU2NhbGUgKyBzdGF0ZS5ib251c0J1ZGdldCAtIGRlYnREcmFnKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEFsbG9jYXRlZFRvdGFsKHN0YXRlOiBTaW1TdGF0ZSk6IG51bWJlciB7XG4gIHJldHVybiAoT2JqZWN0LnZhbHVlcyhzdGF0ZS5hbGxvY2F0aW9ucykgYXMgbnVtYmVyW10pLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QnVkZ2V0UmVtYWluaW5nKHN0YXRlOiBTaW1TdGF0ZSk6IG51bWJlciB7XG4gIHJldHVybiBnZXRBdmFpbGFibGVCdWRnZXQoc3RhdGUpIC0gZ2V0QWxsb2NhdGVkVG90YWwoc3RhdGUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXBBbGxvY2F0aW9uc1RvQnVkZ2V0KHN0YXRlOiBTaW1TdGF0ZSk6IHZvaWQge1xuICBjb25zdCBtYXhCID0gZ2V0QXZhaWxhYmxlQnVkZ2V0KHN0YXRlKTtcbiAgbGV0IHRvdGFsID0gZ2V0QWxsb2NhdGVkVG90YWwoc3RhdGUpO1xuICBjb25zdCBvcmRlcjogUGlsbGFySWRbXSA9IFtcbiAgICAncGxhbmV0YXJ5RGVmZW5zZScsXG4gICAgJ3BhbmRlbWljUmVhZGluZXNzJyxcbiAgICAnYmlvRG9tZXMnLFxuICAgICdjbGVhbkVuZXJneScsXG4gICAgJ2hlYWx0aGNhcmUnLFxuICAgICdwb3ZlcnR5JyxcbiAgXTtcbiAgd2hpbGUgKHRvdGFsID4gbWF4Qikge1xuICAgIGxldCByZWR1Y2VkID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBpZCBvZiBvcmRlcikge1xuICAgICAgaWYgKHN0YXRlLmFsbG9jYXRpb25zW2lkXSA+IDAgJiYgdG90YWwgPiBtYXhCKSB7XG4gICAgICAgIHN0YXRlLmFsbG9jYXRpb25zW2lkXSAtPSAxO1xuICAgICAgICB0b3RhbCAtPSAxO1xuICAgICAgICByZWR1Y2VkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFyZWR1Y2VkKSBicmVhaztcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVjb21wdXRlRGVyaXZlZChzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgY29uc3QgYXZnVGhyZWF0ID1cbiAgICAoc3RhdGUudGhyZWF0cy5zb2lsRGVwbGV0aW9uICtcbiAgICAgIHN0YXRlLnRocmVhdHMuYW50aWJpb3RpY1Jlc2lzdGFuY2UgK1xuICAgICAgc3RhdGUudGhyZWF0cy5jbGltYXRlVGlwcGluZykgL1xuICAgIDM7XG4gIGNvbnN0IGRlZmVuc2VCb251cyA9IE1hdGgubWluKDE4LCBzdGF0ZS5jdW11bGF0aXZlSW52ZXN0LnBsYW5ldGFyeURlZmVuc2UgKiAxLjEpO1xuICBjb25zdCBlY29Cb251cyA9IE1hdGgubWluKDEyLCAoc3RhdGUuY3VtdWxhdGl2ZUludmVzdC5jbGVhbkVuZXJneSArIHN0YXRlLmN1bXVsYXRpdmVJbnZlc3QuYmlvRG9tZXMpICogMC4zNSk7XG4gIHN0YXRlLmZ1dHVyZVNhZmV0eSA9IE1hdGgucm91bmQoXG4gICAgTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAxMDAgLSBhdmdUaHJlYXQgKiAxLjA1ICsgZGVmZW5zZUJvbnVzICogMC40NSArIGVjb0JvbnVzICogMC4zNSkpXG4gICk7XG4gIHN0YXRlLmVyYUluZGV4ID0gTWF0aC5taW4oRVJBUy5sZW5ndGggLSAxLCBNYXRoLmZsb29yKHN0YXRlLnllYXIgLyAxMDApKTtcbiAgc3RhdGUuc2NvcmUgPSBNYXRoLnJvdW5kKFxuICAgIHN0YXRlLnllYXIgKiAyICtcbiAgICAgIHN0YXRlLnB1YmxpY1RydXN0ICogNCArXG4gICAgICBzdGF0ZS5mdXR1cmVTYWZldHkgKiA1IC1cbiAgICAgIHN0YXRlLndvcmtlclN0cmFpbiAqIDEuNSAtXG4gICAgICBnZXRMb2FuUGF5bWVudFRvdGFsKHN0YXRlKSAqIDE1XG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBxdWV1ZUNvbmNlcHRJZk5ldyhzdGF0ZTogU2ltU3RhdGUsIGNvbmNlcHRJZDogc3RyaW5nKTogdm9pZCB7XG4gIGlmICghQ09OQ0VQVFNbY29uY2VwdElkXSkgcmV0dXJuO1xuICBpZiAoIXN0YXRlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpICYmICFzdGF0ZS5wZW5kaW5nQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkge1xuICAgIHN0YXRlLnBlbmRpbmdDb25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldFBpbGxhckFsbG9jYXRpb24oc3RhdGU6IFNpbVN0YXRlLCBpZDogUGlsbGFySWQsIG5leHRWYWx1ZTogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihNQVhfUElMTEFSX0FMTE9DLCBNYXRoLnJvdW5kKG5leHRWYWx1ZSkpKTtcbiAgY29uc3QgY3VycmVudCA9IHN0YXRlLmFsbG9jYXRpb25zW2lkXTtcbiAgY29uc3QgZGVsdGEgPSBjbGFtcGVkIC0gY3VycmVudDtcbiAgaWYgKGRlbHRhID09PSAwKSByZXR1cm4gZmFsc2U7XG4gIGlmIChkZWx0YSA+IDAgJiYgZGVsdGEgPiBnZXRCdWRnZXRSZW1haW5pbmcoc3RhdGUpKSByZXR1cm4gZmFsc2U7XG4gIHN0YXRlLmFsbG9jYXRpb25zW2lkXSA9IGNsYW1wZWQ7XG4gIHJldHVybiB0cnVlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlCYWxhbmNlZFByZXNldChzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgY29uc3Qga2V5czogUGlsbGFySWRbXSA9IFtcbiAgICAncG92ZXJ0eScsXG4gICAgJ2hlYWx0aGNhcmUnLFxuICAgICdjbGVhbkVuZXJneScsXG4gICAgJ2Jpb0RvbWVzJyxcbiAgICAncGFuZGVtaWNSZWFkaW5lc3MnLFxuICAgICdwbGFuZXRhcnlEZWZlbnNlJyxcbiAgXTtcbiAgZm9yIChjb25zdCBrIG9mIGtleXMpIHN0YXRlLmFsbG9jYXRpb25zW2tdID0gMDtcbiAgbGV0IHJlbSA9IGdldEF2YWlsYWJsZUJ1ZGdldChzdGF0ZSk7XG4gIGxldCBpID0gMDtcbiAgd2hpbGUgKHJlbSA+IDApIHtcbiAgICBjb25zdCBrID0ga2V5c1tpICUga2V5cy5sZW5ndGhdO1xuICAgIGlmIChzdGF0ZS5hbGxvY2F0aW9uc1trXSA8IE1BWF9QSUxMQVJfQUxMT0MpIHtcbiAgICAgIHN0YXRlLmFsbG9jYXRpb25zW2tdICs9IDE7XG4gICAgICByZW0gLT0gMTtcbiAgICB9IGVsc2UgaWYgKGtleXMuZXZlcnkoKHApID0+IHN0YXRlLmFsbG9jYXRpb25zW3BdID49IE1BWF9QSUxMQVJfQUxMT0MpKSB7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgaSArPSAxO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZXNvbHZlRGVjYWRlKHN0YXRlOiBTaW1TdGF0ZSk6IHtcbiAgdHJpZ2dlcmVkQ3Jpc2lzOiBzdHJpbmcgfCBudWxsO1xuICBuZXdFcmE6IGJvb2xlYW47XG59IHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLmFjdGl2ZUNyaXNpc0lkKSB7XG4gICAgcmV0dXJuIHsgdHJpZ2dlcmVkQ3Jpc2lzOiBudWxsLCBuZXdFcmE6IGZhbHNlIH07XG4gIH1cblxuICBjb25zdCBwcmV2RXJhID0gc3RhdGUuZXJhSW5kZXg7XG4gIGNvbnN0IGEgPSBzdGF0ZS5hbGxvY2F0aW9ucztcblxuICAvLyBSZWNvcmQgY3VtdWxhdGl2ZSBpbnZlc3RtZW50c1xuICAoT2JqZWN0LmtleXMoYSkgYXMgUGlsbGFySWRbXSkuZm9yRWFjaCgoaykgPT4ge1xuICAgIHN0YXRlLmN1bXVsYXRpdmVJbnZlc3Rba10gKz0gYVtrXTtcbiAgfSk7XG5cbiAgLy8gQ29uc3VtZSBvbmUtdGltZSBib251cyBidWRnZXRcbiAgc3RhdGUuYm9udXNCdWRnZXQgPSAwO1xuXG4gIC8vIEFkdmFuY2UgbG9hbnNcbiAgc3RhdGUubG9hbnMgPSBzdGF0ZS5sb2Fuc1xuICAgIC5tYXAoKGxvYW4pID0+ICh7IC4uLmxvYW4sIGRlY2FkZXNSZW1haW5pbmc6IGxvYW4uZGVjYWRlc1JlbWFpbmluZyAtIDEgfSkpXG4gICAgLmZpbHRlcigobG9hbikgPT4gbG9hbi5kZWNhZGVzUmVtYWluaW5nID4gMCk7XG5cbiAgLy8gQWR2YW5jZSB0aW1lXG4gIHN0YXRlLmRlY2FkZSArPSAxO1xuICBzdGF0ZS55ZWFyID0gTWF0aC5taW4oTUFYX1lFQVIsIHN0YXRlLmRlY2FkZSAqIFlFQVJTX1BFUl9ERUNBREUpO1xuXG4gIC8vIDEuIFRvZGF5J3MgVXJnZW50IE5lZWRzIC0+IFB1YmxpYyBUcnVzdCAmIFdvcmtlciBTdHJhaW5cbiAgbGV0IHRydXN0RGVsdGEgPSAwO1xuICB0cnVzdERlbHRhICs9IChhLnBvdmVydHkgLSAxLjcpICogMy40O1xuICB0cnVzdERlbHRhICs9IChhLmhlYWx0aGNhcmUgLSAxLjUpICogMi44O1xuXG4gIC8vIFdvcmtlciBzdHJhaW4gbmF0dXJhbGx5IGVhc2VzIHdpdGggaGVhbHRoY2FyZSwgaHVydHMgdHJ1c3Qgd2hlbiBoaWdoXG4gIGxldCBzdHJhaW5EZWx0YSA9IC02IC0gYS5oZWFsdGhjYXJlICogMi41ICsgKGEucG92ZXJ0eSA9PT0gMCA/IDYgOiAwKTtcbiAgaWYgKHN0YXRlLnRocmVhdHMuY2xpbWF0ZVRpcHBpbmcgPj0gNjApIHN0cmFpbkRlbHRhICs9IDQ7XG4gIHN0YXRlLndvcmtlclN0cmFpbiA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBzdGF0ZS53b3JrZXJTdHJhaW4gKyBzdHJhaW5EZWx0YSkpKTtcblxuICBpZiAoc3RhdGUud29ya2VyU3RyYWluID49IDM1KSB7XG4gICAgdHJ1c3REZWx0YSAtPSBNYXRoLnJvdW5kKChzdGF0ZS53b3JrZXJTdHJhaW4gLSAzMCkgKiAwLjIyKTtcbiAgICBxdWV1ZUNvbmNlcHRJZk5ldyhzdGF0ZSwgJ3dvcmtlcl9zdHJhaW4nKTtcbiAgfVxuXG4gIC8vIFRocmVhdCBwcmVzc3VyZSBvbiBQdWJsaWMgVHJ1c3RcbiAgY29uc3QgbWF4VGhyZWF0ID0gTWF0aC5tYXgoXG4gICAgc3RhdGUudGhyZWF0cy5zb2lsRGVwbGV0aW9uLFxuICAgIHN0YXRlLnRocmVhdHMuYW50aWJpb3RpY1Jlc2lzdGFuY2UsXG4gICAgc3RhdGUudGhyZWF0cy5jbGltYXRlVGlwcGluZ1xuICApO1xuICBpZiAobWF4VGhyZWF0ID49IDY1KSB7XG4gICAgdHJ1c3REZWx0YSAtPSA0O1xuICB9XG5cbiAgc3RhdGUucHVibGljVHJ1c3QgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc3RhdGUucHVibGljVHJ1c3QgKyB0cnVzdERlbHRhKSkpO1xuXG4gIC8vIDIuIFNsb3ctTW92aW5nIFRocmVhdHMgKGNvbXBvdW5kIGZhc3RlciB3aGVuIG5lZ2xlY3RlZCEpXG4gIGNvbnN0IGVyYVByZXNzdXJlID0gMSArIHN0YXRlLmVyYUluZGV4ICogMC4yMjtcblxuICBjb25zdCB1cGRhdGVUaHJlYXQgPSAoaWQ6IFRocmVhdElkLCBtaXRpZ2F0aW9uOiBudW1iZXIsIGJhc2VHcm93dGg6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGN1cnJlbnQgPSBzdGF0ZS50aHJlYXRzW2lkXTtcbiAgICAvLyBDb21wb3VuZGluZyBlZmZlY3Q6IGhpZ2hlciB0aHJlYXRzIGdyb3cgZmFzdGVyIGlmIHVuYWRkcmVzc2VkXG4gICAgY29uc3QgY29tcG91bmQgPSBjdXJyZW50ID4gNDUgPyAoY3VycmVudCAtIDQ1KSAqIDAuMDkgOiAwO1xuICAgIGNvbnN0IGRlbHRhID0gYmFzZUdyb3d0aCAqIGVyYVByZXNzdXJlICsgY29tcG91bmQgLSBtaXRpZ2F0aW9uO1xuICAgIHN0YXRlLnRocmVhdHNbaWRdID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIGN1cnJlbnQgKyBkZWx0YSkpKTtcbiAgfTtcblxuICB1cGRhdGVUaHJlYXQoJ3NvaWxEZXBsZXRpb24nLCBhLmJpb0RvbWVzICogMy40ICsgKGEucG92ZXJ0eSA+IDAgPyAwLjUgOiAwKSwgNC42KTtcbiAgdXBkYXRlVGhyZWF0KFxuICAgICdhbnRpYmlvdGljUmVzaXN0YW5jZScsXG4gICAgYS5wYW5kZW1pY1JlYWRpbmVzcyAqIDMuMyArIGEuaGVhbHRoY2FyZSAqIDEuNCxcbiAgICA0LjVcbiAgKTtcbiAgdXBkYXRlVGhyZWF0KCdjbGltYXRlVGlwcGluZycsIGEuY2xlYW5FbmVyZ3kgKiAzLjUgKyBhLmJpb0RvbWVzICogMC42LCA1LjEpO1xuXG4gIC8vIFRyaWdnZXIgZWR1Y2F0aW9uYWwgZXhwbGFuYXRpb25zIHdoZW4gdGhyZWF0cyBjcm9zcyBub3RpY2VhYmxlIHRocmVzaG9sZHNcbiAgaWYgKHN0YXRlLnRocmVhdHMuc29pbERlcGxldGlvbiA+PSAzNSkgcXVldWVDb25jZXB0SWZOZXcoc3RhdGUsICdzb2lsX2RlcGxldGlvbicpO1xuICBpZiAoc3RhdGUudGhyZWF0cy5jbGltYXRlVGlwcGluZyA+PSAzNSkgcXVldWVDb25jZXB0SWZOZXcoc3RhdGUsICdjbGltYXRlX3RpcHBpbmcnKTtcbiAgaWYgKHN0YXRlLnRocmVhdHMuYW50aWJpb3RpY1Jlc2lzdGFuY2UgPj0gMzIpIHF1ZXVlQ29uY2VwdElmTmV3KHN0YXRlLCAnYW50aWJpb3RpY19yZXNpc3RhbmNlJyk7XG4gIGlmIChzdGF0ZS55ZWFyID49IDEyMCkgcXVldWVDb25jZXB0SWZOZXcoc3RhdGUsICdwbGFuZXRhcnlfZGVmZW5zZScpO1xuXG4gIHJlY29tcHV0ZURlcml2ZWQoc3RhdGUpO1xuICBjbGFtcEFsbG9jYXRpb25zVG9CdWRnZXQoc3RhdGUpO1xuXG4gIC8vIEJ1aWxkIGNvbmNpc2UgZGVjYWRlIHN1bW1hcnlcbiAgY29uc3QgcGFydHM6IHN0cmluZ1tdID0gW107XG4gIGlmICh0cnVzdERlbHRhID49IDMpIHBhcnRzLnB1c2goJ1B1YmxpYyBUcnVzdCByb3NlJyk7XG4gIGVsc2UgaWYgKHRydXN0RGVsdGEgPD0gLTQpIHBhcnRzLnB1c2goJ1B1YmxpYyBUcnVzdCBzbGlwcGVkJyk7XG4gIGlmIChhLmNsZWFuRW5lcmd5ID49IDMgfHwgYS5iaW9Eb21lcyA+PSAzKSBwYXJ0cy5wdXNoKCdob3Jpem9uIGluZnJhc3RydWN0dXJlIGV4cGFuZGVkJyk7XG4gIGlmIChzdGF0ZS5sb2Fucy5sZW5ndGggPiAwKSBwYXJ0cy5wdXNoKGBsb2FuIHBheW1lbnRzIGFjdGl2ZSAoLSR7Z2V0TG9hblBheW1lbnRUb3RhbChzdGF0ZSl9IGJ1ZGdldClgKTtcbiAgc3RhdGUubGFzdERlY2FkZVN1bW1hcnkgPVxuICAgIHBhcnRzLmxlbmd0aCA+IDBcbiAgICAgID8gYFllYXIgJHtzdGF0ZS55ZWFyfTogJHtwYXJ0cy5qb2luKCcsICcpfS5gXG4gICAgICA6IGBZZWFyICR7c3RhdGUueWVhcn06IFN0ZWFkeSBzdGV3YXJkc2hpcCBhY3Jvc3MgdGhlIGhvcml6b24uYDtcblxuICAvLyAzLiBDaGVjayBDb2xsYXBzZSAoTG9zcylcbiAgaWYgKHN0YXRlLnB1YmxpY1RydXN0IDw9IDApIHtcbiAgICBzdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHN0YXRlLmNvbGxhcHNlUmVhc29uID1cbiAgICAgICdQdWJsaWMgVHJ1c3QgZmVsbCB0byAwJS4gV2hlbiBpbW1lZGlhdGUgZmFtaWx5IG5lZWRzIGdvIHVubWV0IGZvciB0b28gbG9uZywgY29tbXVuaXRpZXMgbG9zZSBmYWl0aCBpbiBsb25nLXRlcm0gcGxhbnMuJztcbiAgICByZXR1cm4geyB0cmlnZ2VyZWRDcmlzaXM6IG51bGwsIG5ld0VyYTogZmFsc2UgfTtcbiAgfVxuICBjb25zdCBjb2xsYXBzZWRUaHJlYXQgPSAoT2JqZWN0LmtleXMoc3RhdGUudGhyZWF0cykgYXMgVGhyZWF0SWRbXSkuZmluZChcbiAgICAodCkgPT4gc3RhdGUudGhyZWF0c1t0XSA+PSAxMDBcbiAgKTtcbiAgaWYgKGNvbGxhcHNlZFRocmVhdCkge1xuICAgIHN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgY29uc3QgbmFtZXM6IFJlY29yZDxUaHJlYXRJZCwgc3RyaW5nPiA9IHtcbiAgICAgIHNvaWxEZXBsZXRpb246ICdTb2lsIERlcGxldGlvbiByZWFjaGVkIDEwMCUsIHRyaWdnZXJpbmcgaXJyZXZlcnNpYmxlIGdsb2JhbCBoYXJ2ZXN0IGNvbGxhcHNlLicsXG4gICAgICBhbnRpYmlvdGljUmVzaXN0YW5jZTpcbiAgICAgICAgJ0FudGliaW90aWMgUmVzaXN0YW5jZSByZWFjaGVkIDEwMCUsIGxlYXZpbmcgZXZlcnlkYXkgaW5mZWN0aW9ucyB1bnRyZWF0YWJsZS4nLFxuICAgICAgY2xpbWF0ZVRpcHBpbmc6XG4gICAgICAgICdDbGltYXRlIFRpcHBpbmcgUG9pbnRzIHJlYWNoZWQgMTAwJSwgbG9ja2luZyBFYXJ0aCBpbnRvIHJ1bmF3YXkgZXh0cmVtZSB3ZWF0aGVyLicsXG4gICAgfTtcbiAgICBzdGF0ZS5jb2xsYXBzZVJlYXNvbiA9IG5hbWVzW2NvbGxhcHNlZFRocmVhdF07XG4gICAgcmV0dXJuIHsgdHJpZ2dlcmVkQ3Jpc2lzOiBudWxsLCBuZXdFcmE6IGZhbHNlIH07XG4gIH1cblxuICAvLyA0LiBDaGVjayBWaWN0b3J5IChZZWFyIDUwMCEpXG4gIGlmIChzdGF0ZS55ZWFyID49IE1BWF9ZRUFSKSB7XG4gICAgc3RhdGUuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgIGNvbnN0IGF2Z0hlYWx0aCA9IChzdGF0ZS5wdWJsaWNUcnVzdCArIHN0YXRlLmZ1dHVyZVNhZmV0eSkgLyAyO1xuICAgIGlmIChhdmdIZWFsdGggPj0gODApIHN0YXRlLmxlZ2FjeVRpdGxlID0gJ1JhZGlhbnQgQW5jZXN0b3InO1xuICAgIGVsc2UgaWYgKGF2Z0hlYWx0aCA+PSA2Mikgc3RhdGUubGVnYWN5VGl0bGUgPSAnU3RlYWRmYXN0IEhvcml6b24gU3Rld2FyZCc7XG4gICAgZWxzZSBzdGF0ZS5sZWdhY3lUaXRsZSA9ICdSZXNpbGllbnQgU3Vydml2b3InO1xuICAgIHJldHVybiB7IHRyaWdnZXJlZENyaXNpczogbnVsbCwgbmV3RXJhOiBmYWxzZSB9O1xuICB9XG5cbiAgLy8gNS4gQ2hlY2sgU3VkZGVuIENyaXNlcyAmIE1pbGVzdG9uZXNcbiAgbGV0IHRyaWdnZXJlZENyaXNpczogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGlmIChzdGF0ZS55ZWFyID09PSA0MCAmJiAhc3RhdGUuc2VlbkNyaXNlcy5pbmNsdWRlcygnbWVnYV9kcm91Z2h0JykpIHtcbiAgICB0cmlnZ2VyZWRDcmlzaXMgPSAnbWVnYV9kcm91Z2h0JztcbiAgfSBlbHNlIGlmIChcbiAgICBzdGF0ZS55ZWFyID49IDkwICYmXG4gICAgIXN0YXRlLnNlZW5DcmlzZXMuaW5jbHVkZXMoJ3N1cGVyYnVnX291dGJyZWFrJykgJiZcbiAgICAoc3RhdGUudGhyZWF0cy5hbnRpYmlvdGljUmVzaXN0YW5jZSA+PSAzNCB8fCBzdGF0ZS55ZWFyID09PSAxMTApXG4gICkge1xuICAgIHRyaWdnZXJlZENyaXNpcyA9ICdzdXBlcmJ1Z19vdXRicmVhayc7XG4gIH0gZWxzZSBpZiAoXG4gICAgc3RhdGUueWVhciA+PSAxNjAgJiZcbiAgICAhc3RhdGUuc2VlbkNyaXNlcy5pbmNsdWRlcygnaGVhdHdhdmVfZ3JpZCcpICYmXG4gICAgKHN0YXRlLnRocmVhdHMuY2xpbWF0ZVRpcHBpbmcgPj0gMzUgfHwgc3RhdGUueWVhciA9PT0gMTgwKVxuICApIHtcbiAgICB0cmlnZ2VyZWRDcmlzaXMgPSAnaGVhdHdhdmVfZ3JpZCc7XG4gIH0gZWxzZSBpZiAoc3RhdGUueWVhciA9PT0gMjUwICYmICFzdGF0ZS5zZWVuQ3Jpc2VzLmluY2x1ZGVzKCdjaXZpY19icmVha3Rocm91Z2gnKSkge1xuICAgIHRyaWdnZXJlZENyaXNpcyA9ICdjaXZpY19icmVha3Rocm91Z2gnO1xuICB9IGVsc2UgaWYgKHN0YXRlLnllYXIgPT09IDM0MCAmJiAhc3RhdGUuc2VlbkNyaXNlcy5pbmNsdWRlcygnYXN0ZXJvaWRfbmVhcl9taXNzJykpIHtcbiAgICB0cmlnZ2VyZWRDcmlzaXMgPSAnYXN0ZXJvaWRfbmVhcl9taXNzJztcbiAgfSBlbHNlIGlmIChcbiAgICBzdGF0ZS55ZWFyID09PSA0MjAgJiZcbiAgICBzdGF0ZS50aHJlYXRzLnNvaWxEZXBsZXRpb24gPj0gNDUgJiZcbiAgICAhc3RhdGUuc2VlbkNyaXNlcy5pbmNsdWRlcygnbWVnYV9kcm91Z2h0XzInKVxuICApIHtcbiAgICB0cmlnZ2VyZWRDcmlzaXMgPSAnbWVnYV9kcm91Z2h0JztcbiAgICBzdGF0ZS5zZWVuQ3Jpc2VzLnB1c2goJ21lZ2FfZHJvdWdodF8yJyk7XG4gIH1cblxuICBpZiAodHJpZ2dlcmVkQ3Jpc2lzICYmIENSSVNFU1t0cmlnZ2VyZWRDcmlzaXNdKSB7XG4gICAgc3RhdGUuYWN0aXZlQ3Jpc2lzSWQgPSB0cmlnZ2VyZWRDcmlzaXM7XG4gICAgaWYgKCFzdGF0ZS5zZWVuQ3Jpc2VzLmluY2x1ZGVzKHRyaWdnZXJlZENyaXNpcykpIHtcbiAgICAgIHN0YXRlLnNlZW5DcmlzZXMucHVzaCh0cmlnZ2VyZWRDcmlzaXMpO1xuICAgIH1cbiAgICBjb25zdCBjcmlzaXMgPSBDUklTRVNbdHJpZ2dlcmVkQ3Jpc2lzXTtcbiAgICBpZiAoY3Jpc2lzLmNvbmNlcHRJZCkge1xuICAgICAgcXVldWVDb25jZXB0SWZOZXcoc3RhdGUsIGNyaXNpcy5jb25jZXB0SWQpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgdHJpZ2dlcmVkQ3Jpc2lzLFxuICAgIG5ld0VyYTogc3RhdGUuZXJhSW5kZXggPiBwcmV2RXJhLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlDcmlzaXNDaG9pY2Uoc3RhdGU6IFNpbVN0YXRlLCBjaG9pY2VJZDogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIGlmICghc3RhdGUuYWN0aXZlQ3Jpc2lzSWQpIHJldHVybiBudWxsO1xuICBjb25zdCBjcmlzaXMgPSBDUklTRVNbc3RhdGUuYWN0aXZlQ3Jpc2lzSWRdO1xuICBpZiAoIWNyaXNpcykge1xuICAgIHN0YXRlLmFjdGl2ZUNyaXNpc0lkID0gbnVsbDtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuICBjb25zdCBjaG9pY2UgPSBjcmlzaXMuY2hvaWNlcy5maW5kKChjKSA9PiBjLmlkID09PSBjaG9pY2VJZCk7XG4gIGlmICghY2hvaWNlKSByZXR1cm4gbnVsbDtcblxuICBpZiAoXG4gICAgY2hvaWNlLnJlcXVpcmVzUGlsbGFyICYmXG4gICAgc3RhdGUuY3VtdWxhdGl2ZUludmVzdFtjaG9pY2UucmVxdWlyZXNQaWxsYXIuaWRdIDwgY2hvaWNlLnJlcXVpcmVzUGlsbGFyLm1pbkxldmVsXG4gICkge1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgY29uc3QgcHJldkxvYW5zID0gc3RhdGUubG9hbnMubGVuZ3RoO1xuICBjb25zdCBwcmV2U3RyYWluID0gc3RhdGUud29ya2VyU3RyYWluO1xuICBjb25zdCBvdXRjb21lID0gY2hvaWNlLmFwcGx5KHN0YXRlKTtcbiAgc3RhdGUuYWN0aXZlQ3Jpc2lzSWQgPSBudWxsO1xuXG4gIGlmIChzdGF0ZS5sb2Fucy5sZW5ndGggPiBwcmV2TG9hbnMpIHtcbiAgICBxdWV1ZUNvbmNlcHRJZk5ldyhzdGF0ZSwgJ2VtZXJnZW5jeV9sb2FucycpO1xuICB9XG4gIGlmIChzdGF0ZS53b3JrZXJTdHJhaW4gPiBwcmV2U3RyYWluICsgMTApIHtcbiAgICBxdWV1ZUNvbmNlcHRJZk5ldyhzdGF0ZSwgJ3dvcmtlcl9zdHJhaW4nKTtcbiAgfVxuXG4gIHN0YXRlLmxhc3REZWNhZGVTdW1tYXJ5ID0gb3V0Y29tZTtcbiAgcmVjb21wdXRlRGVyaXZlZChzdGF0ZSk7XG4gIGNsYW1wQWxsb2NhdGlvbnNUb0J1ZGdldChzdGF0ZSk7XG5cbiAgaWYgKHN0YXRlLnB1YmxpY1RydXN0IDw9IDApIHtcbiAgICBzdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHN0YXRlLmNvbGxhcHNlUmVhc29uID0gJ1B1YmxpYyBUcnVzdCBjb2xsYXBzZWQgdW5kZXIgY3Jpc2lzIHByZXNzdXJlLic7XG4gIH1cbiAgcmV0dXJuIG91dGNvbWU7XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIENSSVNFUywgRVJBUywgUElMTEFSUywgVEhSRUFUUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHtcbiAgZ2V0QXZhaWxhYmxlQnVkZ2V0LFxuICBnZXRCdWRnZXRSZW1haW5pbmcsXG4gIGdldExvYW5QYXltZW50VG90YWwsXG4gIE1BWF9QSUxMQVJfQUxMT0MsXG59IGZyb20gJy4vc2ltJztcbmltcG9ydCB0eXBlIHsgUGlsbGFySWQsIFNpbVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0TmV3OiAoKSA9PiB2b2lkO1xuICBvbkNvbnRpbnVlOiAoKSA9PiB2b2lkO1xuICBvbkFkanVzdFBpbGxhcjogKGlkOiBQaWxsYXJJZCwgZGVsdGE6IG51bWJlcikgPT4gdm9pZDtcbiAgb25CYWxhbmNlZFByZXNldDogKCkgPT4gdm9pZDtcbiAgb25BZHZhbmNlRGVjYWRlOiAoKSA9PiB2b2lkO1xuICBvbkNob29zZUNyaXNpczogKGNob2ljZUlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc0NvbmNlcHQ6ICgpID0+IHZvaWQ7XG4gIG9uVHV0b3JpYWxOZXh0OiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsU2tpcDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvbk9wZW5UdXRvcmlhbDogKCkgPT4gdm9pZDtcbiAgaXNNdXRlZDogKCkgPT4gYm9vbGVhbjtcbiAgaGFzU2F2ZWRSdW46ICgpID0+IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBTdGV3YXJkVUkge1xuICBwcml2YXRlIHVpUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYjogVUlDYWxsYmFja3M7XG4gIHByaXZhdGUgbW9iaWxlVGFiOiAndG9kYXknIHwgJ2Z1dHVyZScgfCAndGhyZWF0cycgPSAndG9kYXknO1xuICBwcml2YXRlIHNob3dHbG9zc2FyeSA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RTdGF0ZTogU2ltU3RhdGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYjogVUlDYWxsYmFja3MpIHtcbiAgICBjb25zdCB1aSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290Jyk7XG4gICAgY29uc3QgdGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpO1xuICAgIGlmICghdWkgfHwgIXRpdGxlKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI3VpLXJvb3Qgb3IgI3RpdGxlLW92ZXJsYXknKTtcbiAgICB9XG4gICAgdGhpcy51aVJvb3QgPSB1aTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRpdGxlO1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTdGF0ZSA9IHN0YXRlO1xuICAgIHRoaXMucmVuZGVyVGl0bGUoc3RhdGUpO1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudWlSb290LmlubmVySFRNTCA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckdhbWVwbGF5SFVEKHN0YXRlKTtcbiAgICB0aGlzLmFwcGx5VHV0b3JpYWxIaWdobGlnaHQoc3RhdGUpO1xuICB9XG5cbiAgb3Blbkdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuc2hvd0dsb3NzYXJ5ID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5sYXN0U3RhdGUpIHRoaXMucmVuZGVyKHRoaXMubGFzdFN0YXRlKTtcbiAgfVxuXG4gIGNsb3NlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zaG93R2xvc3NhcnkgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5sYXN0U3RhdGUpIHRoaXMucmVuZGVyKHRoaXMubGFzdFN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGUoc3RhdGU6IFNpbVN0YXRlKTogdm9pZCB7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5pbm5lckhUTUwgPSAnJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCBjYW5Db250aW51ZSA9IHRoaXMuY2IuaGFzU2F2ZWRSdW4oKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYmFkZ2VcIj41MDAtWWVhciBDaXZpbGl6YXRpb24gU3Rld2FyZHNoaXAgU2ltPC9kaXY+XG4gICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLWhlYWRpbmdcIj5TdGV3YXJkcyBvZiBUb21vcnJvdzwvaDE+XG4gICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3ViXCI+XG4gICAgICAgICAgR3VpZGUgaHVtYW5pdHkgYWNyb3NzIGZpdmUgY2VudHVyaWVzXHUyMDE0YmFsYW5jaW5nIHRvZGF5XHUyMDE5cyB1cmdlbnQgZmFtaWx5IG5lZWRzIHdpdGggc2xvdy1tb3ZpbmcgZ2xvYmFsIHRocmVhdHMgdGhhdCBjb21wb3VuZCBvdmVyIGdlbmVyYXRpb25zLlxuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsYXJzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBpbGxhclwiPlxuICAgICAgICAgICAgPHN0cm9uZz5DYXJlIFRvZGF5PC9zdHJvbmc+XG4gICAgICAgICAgICBQb3ZlcnR5IHJlbGllZiAmYW1wOyBjbGluaWNzIGJ1aWxkIFB1YmxpYyBUcnVzdFxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsYXJcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+QnVpbGQgVG9tb3Jyb3c8L3N0cm9uZz5cbiAgICAgICAgICAgIENsZWFuIGVuZXJneSwgYmlvLWRvbWVzICZhbXA7IGdsb2JhbCBzaGllbGRzXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBpbGxhclwiPlxuICAgICAgICAgICAgPHN0cm9uZz5XZWF0aGVyIENyaXNlczwvc3Ryb25nPlxuICAgICAgICAgICAgTmF2aWdhdGUgZHJvdWdodHMsIHN0cmFpbiAmYW1wOyBlbWVyZ2VuY3kgbG9hbnNcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1zdGFydC1uZXdcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkJlZ2luIFN0ZXdhcmRzaGlwPC9idXR0b24+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIGNhbkNvbnRpbnVlXG4gICAgICAgICAgICAgID8gJzxidXR0b24gaWQ9XCJidG4tY29udGludWUtcnVuXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkNvbnRpbnVlIFNhdmVkIFJ1bjwvYnV0dG9uPidcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkucXVlcnlTZWxlY3RvcignI2J0bi1zdGFydC1uZXcnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU3RhcnROZXcoKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5xdWVyeVNlbGVjdG9yKCcjYnRuLWNvbnRpbnVlLXJ1bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25Db250aW51ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHYW1lcGxheUhVRChzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBlcmEgPSBFUkFTW3N0YXRlLmVyYUluZGV4XSB8fCBFUkFTWzBdO1xuICAgIGNvbnN0IGF2YWlsQnVkZ2V0ID0gZ2V0QXZhaWxhYmxlQnVkZ2V0KHN0YXRlKTtcbiAgICBjb25zdCByZW1CdWRnZXQgPSBnZXRCdWRnZXRSZW1haW5pbmcoc3RhdGUpO1xuICAgIGNvbnN0IGxvYW5EcmFnID0gZ2V0TG9hblBheW1lbnRUb3RhbChzdGF0ZSk7XG4gICAgY29uc3QgeWVhclBjdCA9IE1hdGgubWluKDEwMCwgKHN0YXRlLnllYXIgLyA1MDApICogMTAwKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2IuaXNNdXRlZCgpO1xuXG4gICAgY29uc3QgdG9kYXlQaWxsYXJzID0gUElMTEFSUy5maWx0ZXIoKHApID0+IHAuY2F0ZWdvcnkgPT09ICd0b2RheScpO1xuICAgIGNvbnN0IGZ1dHVyZVBpbGxhcnMgPSBQSUxMQVJTLmZpbHRlcigocCkgPT4gcC5jYXRlZ29yeSA9PT0gJ2Z1dHVyZScpO1xuXG4gICAgY29uc3QgdHJ1c3RDbGFzcyA9XG4gICAgICBzdGF0ZS5wdWJsaWNUcnVzdCA8PSAyNSA/ICd2YWwtZGFuZ2VyJyA6IHN0YXRlLnB1YmxpY1RydXN0IDw9IDUwID8gJ3ZhbC1jb3JhbCcgOiAndmFsLWdvbGQnO1xuICAgIGNvbnN0IHNhZmV0eUNsYXNzID1cbiAgICAgIHN0YXRlLmZ1dHVyZVNhZmV0eSA8PSAzMCA/ICd2YWwtZGFuZ2VyJyA6IHN0YXRlLmZ1dHVyZVNhZmV0eSA8PSA1NSA/ICd2YWwtY29yYWwnIDogJ3ZhbC10ZWFsJztcblxuICAgIHRoaXMudWlSb290LmlubmVySFRNTCA9IGBcbiAgICAgIDwhLS0gVE9QIEhVRCAtLT5cbiAgICAgIDxoZWFkZXIgaWQ9XCJ0b3AtaHVkXCIgY2xhc3M9XCJpbnRlcmFjdGl2ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xhc3MtcGFuZWwgaHVkLXJvd1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJlcmEtYmxvY2tcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ5ZWFyLXBpbGxcIj5ZZWFyICR7c3RhdGUueWVhcn0gLyA1MDA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJlcmEtbmFtZVwiPiR7ZXJhLm5hbWV9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJlcmEtc3ViXCI+JHtlcmEudGhlbWV9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWNzLWdyb3VwXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNoaXBcIiB0aXRsZT1cIkF2YWlsYWJsZSBidWRnZXQgcG9pbnRzIHRoaXMgZGVjYWRlXCI+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtbGFiZWxcIj5CdWRnZXQ8L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtdmFsdWUgdmFsLWdvbGRcIj4ke3JlbUJ1ZGdldH0gLyAke2F2YWlsQnVkZ2V0fTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2hpcFwiIHRpdGxlPVwiV2VsbGJlaW5nICYgY29uZmlkZW5jZSBvZiB0b2RheSdzIGZhbWlsaWVzXCI+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtbGFiZWxcIj5QdWJsaWMgVHJ1c3Q8L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtdmFsdWUgJHt0cnVzdENsYXNzfVwiPiR7c3RhdGUucHVibGljVHJ1c3R9JTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2hpcFwiIHRpdGxlPVwiUmVzaWxpZW5jZSBvZiBmdXR1cmUgY2VudHVyaWVzXCI+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRyaWMtbGFiZWxcIj5GdXR1cmUgU2FmZXR5PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLXZhbHVlICR7c2FmZXR5Q2xhc3N9XCI+JHtzdGF0ZS5mdXR1cmVTYWZldHl9JTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtdG9vbHNcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tZ2xvc3NhcnlcIiBjbGFzcz1cImljb24tYnRuXCIgdHlwZT1cImJ1dHRvblwiIHRpdGxlPVwiRmllbGQgR3VpZGUgJiBSZWFsLVdvcmxkIFRlcm1zXCI+XG4gICAgICAgICAgICAgIEd1aWRlICgke3N0YXRlLnNlZW5Db25jZXB0cy5sZW5ndGh9KVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWhlbHBcIiBjbGFzcz1cImljb24tYnRuXCIgdHlwZT1cImJ1dHRvblwiIHRpdGxlPVwiUmVwbGF5IFR1dG9yaWFsXCI+XG4gICAgICAgICAgICAgID9cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1tdXRlXCIgY2xhc3M9XCJpY29uLWJ0blwiIHR5cGU9XCJidXR0b25cIiB0aXRsZT1cIlRvZ2dsZSBBdWRpb1wiPlxuICAgICAgICAgICAgICAke211dGVkID8gJ011dGVkJyA6ICdTb3VuZCd9XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpbWVsaW5lLWJhclwiIGFyaWEtbGFiZWw9XCI1MDAtWWVhciBQcm9ncmVzcyBUaW1lbGluZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aW1lbGluZS1maWxsXCIgc3R5bGU9XCJ3aWR0aDogJHt5ZWFyUGN0fSVcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGltZWxpbmUtdGlja3NcIj5cbiAgICAgICAgICAgIDxzcGFuPllyIDA8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5ZciAxMDA8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5ZciAyMDA8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5ZciAzMDA8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5ZciA0MDA8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5ZciA1MDA8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9oZWFkZXI+XG5cbiAgICAgIDwhLS0gTU9CSUxFIFRBQlMgLS0+XG4gICAgICA8ZGl2IGlkPVwibW9iaWxlLXRhYnNcIiBjbGFzcz1cImludGVyYWN0aXZlXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJ0YWItYnRuICR7dGhpcy5tb2JpbGVUYWIgPT09ICd0b2RheScgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtdGFiPVwidG9kYXlcIiB0eXBlPVwiYnV0dG9uXCI+VG9kYXk8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInRhYi1idG4gJHt0aGlzLm1vYmlsZVRhYiA9PT0gJ2Z1dHVyZScgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtdGFiPVwiZnV0dXJlXCIgdHlwZT1cImJ1dHRvblwiPkZ1dHVyZTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGFiLWJ0biAke3RoaXMubW9iaWxlVGFiID09PSAndGhyZWF0cycgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtdGFiPVwidGhyZWF0c1wiIHR5cGU9XCJidXR0b25cIj5UaHJlYXRzPC9idXR0b24+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBNVUxUSS1QQU5FTCBTSU0gR1JJRCAtLT5cbiAgICAgIDxtYWluIGlkPVwibWFpbi1wYW5lbHNcIj5cbiAgICAgICAgPCEtLSBMRUZUIENPTFVNTjogVE9EQVknUyBORUVEUyArIFRIUkVBVCBXQVRDSCAtLT5cbiAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJzaWRlLWNvbCAke3RoaXMubW9iaWxlVGFiID09PSAndG9kYXknIHx8IHRoaXMubW9iaWxlVGFiID09PSAndGhyZWF0cycgPyAnbW9iaWxlLWFjdGl2ZScgOiAnJ31cIj5cbiAgICAgICAgICA8ZGl2IGlkPVwicGFuZWwtdG9kYXlcIiBjbGFzcz1cImdsYXNzLXBhbmVsIHBhbmVsLWJveCBpbnRlcmFjdGl2ZSAke3RoaXMubW9iaWxlVGFiID09PSAndGhyZWF0cycgPyAnbW9iaWxlLW9ubHktaGlkZGVuJyA6ICcnfVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWhlYWRlclwiPlxuICAgICAgICAgICAgICA8aDIgY2xhc3M9XCJwYW5lbC10aXRsZVwiPlRvZGF5XHUyMDE5cyBVcmdlbnQgTmVlZHM8L2gyPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBhbmVsLXRhZyB0YWctdG9kYXlcIj5Ob3c8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICR7dG9kYXlQaWxsYXJzLm1hcCgocCkgPT4gdGhpcy5yZW5kZXJQaWxsYXJSb3coc3RhdGUsIHAuaWQsIHJlbUJ1ZGdldCkpLmpvaW4oJycpfVxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBpZD1cInBhbmVsLXRocmVhdHNcIiBjbGFzcz1cImdsYXNzLXBhbmVsIHBhbmVsLWJveCBpbnRlcmFjdGl2ZSAke3RoaXMubW9iaWxlVGFiID09PSAndG9kYXknID8gJ21vYmlsZS1vbmx5LWhpZGRlbicgOiAnJ31cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwicGFuZWwtdGl0bGVcIj5TbG93LU1vdmluZyBUaHJlYXRzPC9oMj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYW5lbC10YWcgdGFnLXRocmVhdFwiPkhvcml6b24gV2F0Y2g8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICR7VEhSRUFUUy5tYXAoKHQpID0+IHtcbiAgICAgICAgICAgICAgY29uc3QgdmFsID0gc3RhdGUudGhyZWF0c1t0LmlkXTtcbiAgICAgICAgICAgICAgY29uc3Qgd2FybiA9IHZhbCA+PSA2NSA/ICd2YWwtZGFuZ2VyJyA6IHZhbCA+PSA0MCA/ICd2YWwtY29yYWwnIDogJ3ZhbC1za3knO1xuICAgICAgICAgICAgICBjb25zdCBiYXJDb2xvciA9IHZhbCA+PSA3MCA/ICcjZmI3MTg1JyA6IHZhbCA+PSA0NSA/ICcjZjU5ZTBiJyA6IHQuY29sb3I7XG4gICAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRocmVhdC1pdGVtXCI+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGhyZWF0LWhlYWRcIj5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aHJlYXQtbmFtZVwiPiR7dC5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aHJlYXQtcGN0ICR7d2Fybn1cIj4ke3ZhbH0lPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFyLXRyYWNrXCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHt2YWx9JTsgYmFja2dyb3VuZDoke2JhckNvbG9yfTtcIj48L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgfSkuam9pbignJyl9XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0dXMtc3RyaXBcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLWJhZGdlICR7c3RhdGUud29ya2VyU3RyYWluID49IDM1ID8gJ3dhcm4nIDogJyd9XCI+XG4gICAgICAgICAgICAgICAgV29ya2VyIFN0cmFpbjogPHN0cm9uZz4ke3N0YXRlLndvcmtlclN0cmFpbn0lPC9zdHJvbmc+XG4gICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLWJhZGdlICR7bG9hbkRyYWcgPiAwID8gJ3dhcm4nIDogJyd9XCI+XG4gICAgICAgICAgICAgICAgRGVidCBQYXltZW50OiA8c3Ryb25nPiR7bG9hbkRyYWcgPiAwID8gYC0ke2xvYW5EcmFnfS9kZWNgIDogJ05vbmUnfTwvc3Ryb25nPlxuICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9zZWN0aW9uPlxuXG4gICAgICAgIDwhLS0gQ0VOVEVSIFZJU1RBOiBLRUVQUyBMSVZFIFNVTlJJU0UgSE9SSVpPTiBWSVNJQkxFIC0tPlxuICAgICAgICA8c2VjdGlvbiBjbGFzcz1cImNlbnRlci12aXN0YVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkZWNhZGUtYmFubmVyXCI+JHtzdGF0ZS5sYXN0RGVjYWRlU3VtbWFyeX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidmlzdGEtaGludFwiPlRhcCBhbnkgaG9yaXpvbiBsYW5kbWFyayB0byBpbnNwZWN0IGl0cyBwaWxsYXI8L2Rpdj5cbiAgICAgICAgPC9zZWN0aW9uPlxuXG4gICAgICAgIDwhLS0gUklHSFQgQ09MVU1OOiBMT05HLUhPUklaT04gSU5WRVNUTUVOVFMgLS0+XG4gICAgICAgIDxzZWN0aW9uIGNsYXNzPVwic2lkZS1jb2wgJHt0aGlzLm1vYmlsZVRhYiA9PT0gJ2Z1dHVyZScgPyAnbW9iaWxlLWFjdGl2ZScgOiAnJ31cIj5cbiAgICAgICAgICA8ZGl2IGlkPVwicGFuZWwtZnV0dXJlXCIgY2xhc3M9XCJnbGFzcy1wYW5lbCBwYW5lbC1ib3ggaW50ZXJhY3RpdmVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwicGFuZWwtdGl0bGVcIj5Mb25nLUhvcml6b24gSW52ZXN0bWVudHM8L2gyPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBhbmVsLXRhZyB0YWctZnV0dXJlXCI+NTAwLVlyIFNhZmV0eTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgJHtmdXR1cmVQaWxsYXJzLm1hcCgocCkgPT4gdGhpcy5yZW5kZXJQaWxsYXJSb3coc3RhdGUsIHAuaWQsIHJlbUJ1ZGdldCkpLmpvaW4oJycpfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L3NlY3Rpb24+XG4gICAgICA8L21haW4+XG5cbiAgICAgIDwhLS0gQk9UVE9NIEFDVElPTiBCQVIgLS0+XG4gICAgICA8Zm9vdGVyIGlkPVwiYm90dG9tLWJhclwiIGNsYXNzPVwiZ2xhc3MtcGFuZWwgaW50ZXJhY3RpdmVcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJ1ZGdldC1zdW1tYXJ5XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJidWRnZXQtYmlnXCI+VW5zcGVudCBCdWRnZXQ6ICR7cmVtQnVkZ2V0fSBwdHM8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJidWRnZXQtbm90ZVwiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgbG9hbkRyYWcgPiAwXG4gICAgICAgICAgICAgICAgPyBgQWN0aXZlIGVtZXJnZW5jeSBsb2FucyByZWR1Y2UgYnVkZ2V0IGJ5ICR7bG9hbkRyYWd9IHB0cy9kZWNhZGUuYFxuICAgICAgICAgICAgICAgIDogJ1RpcDogU3ByZWFkIHBvaW50cyBhY3Jvc3MgVG9kYXkgYW5kIEZ1dHVyZSB0byBzdG9wIHRocmVhdHMgZnJvbSBjb21wb3VuZGluZy4nXG4gICAgICAgICAgICB9XG4gICAgICAgICAgPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImFjdGlvbi1idXR0b25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1iYWxhbmNlZFwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5CYWxhbmNlZCBTcGxpdDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tYWR2YW5jZVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCIgJHtcbiAgICAgICAgICAgIHN0YXRlLmFjdGl2ZUNyaXNpc0lkIHx8IHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnID8gJ2Rpc2FibGVkJyA6ICcnXG4gICAgICAgICAgfT5cbiAgICAgICAgICAgIEFkdmFuY2UgRGVjYWRlICgrMTAgWXJzKVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZm9vdGVyPlxuXG4gICAgICAke3RoaXMucmVuZGVyVHV0b3JpYWxQb3BvdmVyKHN0YXRlKX1cbiAgICAgICR7dGhpcy5yZW5kZXJBY3RpdmVNb2RhbChzdGF0ZSl9XG4gICAgYDtcblxuICAgIC8vIEJpbmQgZXZlbnRzXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXBpbGxhcl1bZGF0YS1kZWx0YV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5waWxsYXIgYXMgUGlsbGFySWQ7XG4gICAgICAgIGNvbnN0IGRlbHRhID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmRlbHRhKTtcbiAgICAgICAgdGhpcy5jYi5vbkFkanVzdFBpbGxhcihpZCwgZGVsdGEpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdGFiXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLm1vYmlsZVRhYiA9IGJ0bi5kYXRhc2V0LnRhYiBhcyAndG9kYXknIHwgJ2Z1dHVyZScgfCAndGhyZWF0cyc7XG4gICAgICAgIHRoaXMucmVuZGVyKHN0YXRlKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1iYWxhbmNlZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25CYWxhbmNlZFByZXNldCgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tYWR2YW5jZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25BZHZhbmNlRGVjYWRlKCk7XG4gICAgfSk7XG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1tdXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMucmVuZGVyKHN0YXRlKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWhlbHAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uT3BlblR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCBidXR0b25zXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignI2J0bi10dXQtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25UdXRvcmlhbE5leHQoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXR1dC1za2lwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblR1dG9yaWFsU2tpcCgpO1xuICAgIH0pO1xuXG4gICAgLy8gTW9kYWwgYnV0dG9uc1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jcmlzaXMtY2hvaWNlXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBjaWQgPSBidG4uZGF0YXNldC5jcmlzaXNDaG9pY2UhO1xuICAgICAgICB0aGlzLmNiLm9uQ2hvb3NlQ3Jpc2lzKGNpZCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWNvbmNlcHQtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uRGlzbWlzc0NvbmNlcHQoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWdsb3NzYXJ5LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZUdsb3NzYXJ5KCk7XG4gICAgfSk7XG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1wbGF5LWFnYWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TmV3KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBpbGxhclJvdyhzdGF0ZTogU2ltU3RhdGUsIGlkOiBQaWxsYXJJZCwgcmVtQnVkZ2V0OiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNmZyA9IFBJTExBUlMuZmluZCgocCkgPT4gcC5pZCA9PT0gaWQpITtcbiAgICBjb25zdCB2YWwgPSBzdGF0ZS5hbGxvY2F0aW9uc1tpZF07XG4gICAgY29uc3QgY3VtID0gc3RhdGUuY3VtdWxhdGl2ZUludmVzdFtpZF07XG4gICAgY29uc3QgZmlsbENsYXNzID0gY2ZnLmNhdGVnb3J5ID09PSAndG9kYXknID8gJ2ZpbGxlZC10b2RheScgOiAnZmlsbGVkLWZ1dHVyZSc7XG4gICAgbGV0IHBpcHMgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1BWF9QSUxMQVJfQUxMT0M7IGkrKykge1xuICAgICAgcGlwcyArPSBgPHNwYW4gY2xhc3M9XCJwaXAgJHtpIDwgdmFsID8gZmlsbENsYXNzIDogJyd9XCI+PC9zcGFuPmA7XG4gICAgfVxuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJwaWxsYXItcm93ICR7dmFsID4gMCA/ICdhY3RpdmUtaW52ZXN0JyA6ICcnfVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLXRvcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwaWxsYXItbmFtZVwiPlxuICAgICAgICAgICAgJHtjZmcubmFtZX1cbiAgICAgICAgICAgICR7Y3VtID4gMCA/IGA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMXB4O2NvbG9yOnZhcigtLXNreSk7Zm9udC13ZWlnaHQ6NDAwO1wiPkx2LiR7Y3VtfTwvc3Bhbj5gIDogJyd9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0ZXBwZXJcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzdGVwLWJ0blwiIHR5cGU9XCJidXR0b25cIiBkYXRhLXBpbGxhcj1cIiR7aWR9XCIgZGF0YS1kZWx0YT1cIi0xXCIgJHt2YWwgPD0gMCA/ICdkaXNhYmxlZCcgOiAnJ30gYXJpYS1sYWJlbD1cIkRlY3JlYXNlICR7Y2ZnLm5hbWV9XCI+XHUyMjEyPC9idXR0b24+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtdmFsXCI+JHt2YWx9PC9zcGFuPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN0ZXAtYnRuXCIgdHlwZT1cImJ1dHRvblwiIGRhdGEtcGlsbGFyPVwiJHtpZH1cIiBkYXRhLWRlbHRhPVwiMVwiICR7dmFsID49IE1BWF9QSUxMQVJfQUxMT0MgfHwgcmVtQnVkZ2V0IDw9IDAgPyAnZGlzYWJsZWQnIDogJyd9IGFyaWEtbGFiZWw9XCJJbmNyZWFzZSAke2NmZy5uYW1lfVwiPis8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwaWxsYXItZGVzY1wiPiR7Y2ZnLnNob3J0RGVzY308L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBpcHNcIj4ke3BpcHN9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFBvcG92ZXIoc3RhdGU6IFNpbVN0YXRlKTogc3RyaW5nIHtcbiAgICBpZiAoXG4gICAgICBzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fFxuICAgICAgc3RhdGUudHV0b3JpYWxTdGVwIDwgMCB8fFxuICAgICAgc3RhdGUudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCB8fFxuICAgICAgc3RhdGUuYWN0aXZlQ3Jpc2lzSWQgfHxcbiAgICAgIHN0YXRlLnBlbmRpbmdDb25jZXB0cy5sZW5ndGggPiAwIHx8XG4gICAgICB0aGlzLnNob3dHbG9zc2FyeVxuICAgICkge1xuICAgICAgcmV0dXJuICcnO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICBjb25zdCBpc0xhc3QgPSBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDE7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxhc2lkZSBpZD1cInR1dG9yaWFsLWNhcmRcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1sYWJlbD1cIkludGVyYWN0aXZlIFR1dG9yaWFsXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5JbnRlcmFjdGl2ZSBUdXRvcmlhbCAoJHtzdGF0ZS50dXRvcmlhbFN0ZXAgKyAxfSAvICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofSk8L2Rpdj5cbiAgICAgICAgPGgzIGNsYXNzPVwibW9kYWwtdGl0bGVcIiBzdHlsZT1cImZvbnQtc2l6ZToxOHB4O1wiPiR7c3RlcC50aXRsZX08L2gzPlxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIiBzdHlsZT1cImZvbnQtc2l6ZToxNHB4O1wiPiR7c3RlcC5ib2R5fTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdHV0LXNraXBcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9XCJtaW4taGVpZ2h0OjM4cHg7cGFkZGluZzo2cHggMTRweDtcIj5Ta2lwPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi10dXQtbmV4dFwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9XCJtaW4taGVpZ2h0OjM4cHg7cGFkZGluZzo2cHggMTZweDtmb250LXNpemU6MTRweDtcIj5cbiAgICAgICAgICAgICR7aXNMYXN0ID8gJ1N0YXJ0IFN0ZXdhcmRpbmchJyA6ICdOZXh0IFRpcCd9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9hc2lkZT5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVR1dG9yaWFsSGlnaGxpZ2h0KHN0YXRlOiBTaW1TdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGwoJy50dXQtaGlnaGxpZ2h0JykuZm9yRWFjaCgoZWwpID0+IGVsLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dC1oaWdobGlnaHQnKSk7XG4gICAgaWYgKFxuICAgICAgc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA+PSAwICYmXG4gICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggJiZcbiAgICAgICFzdGF0ZS5hY3RpdmVDcmlzaXNJZCAmJlxuICAgICAgc3RhdGUucGVuZGluZ0NvbmNlcHRzLmxlbmd0aCA9PT0gMCAmJlxuICAgICAgIXRoaXMuc2hvd0dsb3NzYXJ5XG4gICAgKSB7XG4gICAgICBjb25zdCBzZWwgPSBUVVRPUklBTF9TVEVQU1tzdGF0ZS50dXRvcmlhbFN0ZXBdLnRhcmdldFNlbGVjdG9yO1xuICAgICAgaWYgKHNlbCkge1xuICAgICAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKHNlbCk/LmNsYXNzTGlzdC5hZGQoJ3R1dC1oaWdobGlnaHQnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFjdGl2ZU1vZGFsKHN0YXRlOiBTaW1TdGF0ZSk6IHN0cmluZyB7XG4gICAgLy8gMS4gVmljdG9yeSBNb2RhbFxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5ZZWFyIDUwMCBSZWFjaGVkIFx1MjAxNCBDaXZpbGl6YXRpb24gRmxvdXJpc2hlcyE8L2Rpdj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtzdGF0ZS5sZWdhY3lUaXRsZSB8fCAnU3Rld2FyZCBvZiBUb21vcnJvdyd9PC9oMj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICAgICAgICBBY3Jvc3MgZml2ZSBjZW50dXJpZXMsIHlvdSBiYWxhbmNlZCB0b2RheVx1MjAxOXMgZmFtaWxpZXMgd2l0aCBkZWVwLWZ1dHVyZSBzYWZldHkuIEdlbmVyYXRpb25zIHlldCB1bmJvcm4gbG9vayB1cCBhdCBhIGJyaWdodCwgcmVzaWxpZW50IGhvcml6b24hXG4gICAgICAgICAgICA8L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ncmlkXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj48ZGl2IGNsYXNzPVwicy1sYWJlbFwiPkZpbmFsIFNjb3JlPC9kaXY+PGRpdiBjbGFzcz1cInMtdmFsXCI+JHtzdGF0ZS5zY29yZX08L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxkaXYgY2xhc3M9XCJzLWxhYmVsXCI+UHVibGljIFRydXN0PC9kaXY+PGRpdiBjbGFzcz1cInMtdmFsXCI+JHtzdGF0ZS5wdWJsaWNUcnVzdH0lPC9kaXY+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj48ZGl2IGNsYXNzPVwicy1sYWJlbFwiPkZ1dHVyZSBTYWZldHk8L2Rpdj48ZGl2IGNsYXNzPVwicy12YWxcIj4ke3N0YXRlLmZ1dHVyZVNhZmV0eX0lPC9kaXY+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj48ZGl2IGNsYXNzPVwicy1sYWJlbFwiPkNvbmNlcHRzIExlYXJuZWQ8L2Rpdj48ZGl2IGNsYXNzPVwicy12YWxcIj4ke3N0YXRlLnNlZW5Db25jZXB0cy5sZW5ndGh9IC8gJHtPYmplY3Qua2V5cyhDT05DRVBUUykubGVuZ3RofTwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVhbC13b3JsZC1ib3hcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIFN0ZXdhcmRzaGlwIExlc3Nvbjwvc3Ryb25nPlxuICAgICAgICAgICAgICBMYXN0aW5nIHByb2dyZXNzIGhhcHBlbnMgd2hlbiBjb21tdW5pdGllcyBzb2x2ZSB1cmdlbnQgaHVtYW4gbmVlZHMgdG9kYXkgd2hpbGUgc3RlYWRpbHkgaW52ZXN0aW5nIGluIGNsZWFuIGVuZXJneSwgbGl2aW5nIHNvaWwsIGFuZCBnbG9iYWwgcHJlcGFyZWRuZXNzIGZvciB0b21vcnJvdy5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXBsYXktYWdhaW5cIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPlBsYXkgQW5vdGhlciA1MDAgWWVhcnM8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgLy8gMi4gR2FtZSBPdmVyIC8gQ29sbGFwc2UgTW9kYWxcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiIHN0eWxlPVwiY29sb3I6dmFyKC0tZGFuZ2VyKTtcIj5DaXZpbGl6YXRpb24gVGlwcGluZyBQb2ludCBcdTIwMTQgWWVhciAke3N0YXRlLnllYXJ9PC9kaXY+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlN0ZXdhcmRzaGlwIEludGVycnVwdGVkPC9oMj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7c3RhdGUuY29sbGFwc2VSZWFzb24gfHwgJ0EgY3JpdGljYWwgYmFsYW5jZSB3YXMgbG9zdC4nfTwvcD5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWdyaWRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPjxkaXYgY2xhc3M9XCJzLWxhYmVsXCI+WWVhcnMgR3VpZGVkPC9kaXY+PGRpdiBjbGFzcz1cInMtdmFsXCI+JHtzdGF0ZS55ZWFyfTwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+PGRpdiBjbGFzcz1cInMtbGFiZWxcIj5GaW5hbCBTY29yZTwvZGl2PjxkaXYgY2xhc3M9XCJzLXZhbFwiPiR7c3RhdGUuc2NvcmV9PC9kaXY+PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWFsLXdvcmxkLWJveFwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPlRyeSBhIE5ldyBTdHJhdGVneTwvc3Ryb25nPlxuICAgICAgICAgICAgICBTbG93LW1vdmluZyB0aHJlYXRzIGNvbXBvdW5kIHF1aWV0bHkgYmVmb3JlIGFjY2VsZXJhdGluZy4gS2VlcCBQb3ZlcnR5ICZhbXA7IEhlYWx0aGNhcmUgc3RlYWR5IHdoaWxlIGZ1bmRpbmcgQmlvLURvbWVzLCBDbGVhbiBFbmVyZ3ksIGFuZCBQYW5kZW1pYyBSZWFkaW5lc3MgZWFybHkhXG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1wbGF5LWFnYWluXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5UcnkgQWdhaW4gZnJvbSBZZWFyIDA8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgLy8gMy4gQXV0by1UcmlnZ2VyZWQgRWR1Y2F0aW9uYWwgQ29uY2VwdCBFeHBsYW5hdGlvblxuICAgIGlmIChzdGF0ZS5wZW5kaW5nQ29uY2VwdHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY29uY2VwdCA9IENPTkNFUFRTW3N0YXRlLnBlbmRpbmdDb25jZXB0c1swXV07XG4gICAgICBpZiAoY29uY2VwdCkge1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPiR7Y29uY2VwdC5raWNrZXJ9PC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjb25jZXB0LnRpdGxlfTwvaDI+XG4gICAgICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7Y29uY2VwdC5wbGFpbkV4cGxhbmF0aW9ufTwvcD5cbiAgICAgICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCIgc3R5bGU9XCJjb2xvcjp2YXIoLS1nb2xkLXNvZnQpO2ZvbnQtc2l6ZToxNHB4O1wiPlxuICAgICAgICAgICAgICAgIDxzdHJvbmc+SW4tR2FtZSBUaXA6PC9zdHJvbmc+ICR7Y29uY2VwdC5pbkdhbWVUaXB9XG4gICAgICAgICAgICAgIDwvcD5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlYWwtd29ybGQtYm94XCI+XG4gICAgICAgICAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIENvbm5lY3Rpb248L3N0cm9uZz5cbiAgICAgICAgICAgICAgICAke2NvbmNlcHQucmVhbFdvcmxkQ29ubmVjdGlvbn1cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNvbmNlcHQtb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBTdWRkZW4gQ3Jpc2lzIERlY2lzaW9uIE1vZGFsXG4gICAgaWYgKHN0YXRlLmFjdGl2ZUNyaXNpc0lkICYmIENSSVNFU1tzdGF0ZS5hY3RpdmVDcmlzaXNJZF0pIHtcbiAgICAgIGNvbnN0IGNyaXNpcyA9IENSSVNFU1tzdGF0ZS5hY3RpdmVDcmlzaXNJZF07XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiIHN0eWxlPVwiY29sb3I6dmFyKC0tY29yYWwpO1wiPiR7Y3Jpc2lzLmtpY2tlcn0gXHUyMDE0IFllYXIgJHtzdGF0ZS55ZWFyfTwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2NyaXNpcy50aXRsZX08L2gyPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtjcmlzaXMuZGVzY3JpcHRpb259PC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1saXN0XCI+XG4gICAgICAgICAgICAgICR7Y3Jpc2lzLmNob2ljZXNcbiAgICAgICAgICAgICAgICAubWFwKChjKSA9PiB7XG4gICAgICAgICAgICAgICAgICBjb25zdCBsb2NrZWQgPVxuICAgICAgICAgICAgICAgICAgICBjLnJlcXVpcmVzUGlsbGFyICYmXG4gICAgICAgICAgICAgICAgICAgIHN0YXRlLmN1bXVsYXRpdmVJbnZlc3RbYy5yZXF1aXJlc1BpbGxhci5pZF0gPCBjLnJlcXVpcmVzUGlsbGFyLm1pbkxldmVsO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1idG5cIiB0eXBlPVwiYnV0dG9uXCIgZGF0YS1jcmlzaXMtY2hvaWNlPVwiJHtjLmlkfVwiICR7XG4gICAgICAgICAgICAgICAgICAgICAgbG9ja2VkID8gJ2Rpc2FibGVkJyA6ICcnXG4gICAgICAgICAgICAgICAgICAgIH0+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj4ke2MudGl0bGV9ICR7bG9ja2VkID8gJyhMb2NrZWQpJyA6ICcnfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS1kZXNjXCI+JHtjLmRlc2NyaXB0aW9ufTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS1lZmZlY3RzXCI+JHtjLmVmZmVjdHNTdW1tYXJ5fTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICAvLyA1LiBTdGV3YXJkJ3MgRmllbGQgR3VpZGUgKEdsb3NzYXJ5KVxuICAgIGlmICh0aGlzLnNob3dHbG9zc2FyeSkge1xuICAgICAgY29uc3QgZW50cmllcyA9IE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5LXHUyMDEzMTIgU3Rld2FyZFx1MjAxOXMgRmllbGQgR3VpZGU8L2Rpdj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+UmVhbC1Xb3JsZCBTdGV3YXJkc2hpcCBDb25jZXB0czwvaDI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZ3JpZFwiPlxuICAgICAgICAgICAgICAke2VudHJpZXNcbiAgICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgICAgKGUpID0+IGBcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgICAgICAgICAgIDxoND4ke2UudGl0bGV9PC9oND5cbiAgICAgICAgICAgICAgICAgICAgPHA+JHtlLnBsYWluRXhwbGFuYXRpb259PC9wPlxuICAgICAgICAgICAgICAgICAgICA8cCBjbGFzcz1cInJ3LWxpbmVcIj48c3Ryb25nPlJlYWwgTGlmZTo8L3N0cm9uZz4gJHtlLnJlYWxXb3JsZENvbm5lY3Rpb259PC9wPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgYFxuICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1nbG9zc2FyeS1jbG9zZVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+QmFjayB0byBIb3Jpem9uPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIHJldHVybiAnJztcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFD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O0FBQ1osZUFBSyxTQUFTO0FBQ2QsZUFBSyxXQUFXLEtBQUssS0FBSztBQUFBLFFBQzVCO0FBQUEsUUFDQSxjQUFjLE1BQU0sS0FBSyxhQUFhO0FBQUEsUUFDdEMsZUFBZSxNQUFNLEtBQUssY0FBYztBQUFBLFFBQ3hDLGVBQWUsQ0FBQyxJQUFJLFdBQVcsS0FBSyxnQkFBZ0IsSUFBSSxNQUFNO0FBQUEsUUFDOUQsY0FBYyxDQUFDLGFBQWEsS0FBSyxhQUFhLFFBQVE7QUFBQSxRQUN0RCxjQUFjLE1BQU07QUFDbEIsY0FBSSxLQUFLLElBQUksZ0JBQWdCLFNBQVMsRUFBRyxNQUFLLGVBQWU7QUFBQSxtQkFDcEQsS0FBSyxJQUFJLGdCQUFnQixFQUFHLE1BQUssYUFBYTtBQUFBLFFBQ3pEO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsV0FBUyxNQUFNLE1BQU0sUUFBUSxNQUFNO0FBQ2pDLFFBQUksYUFBYTtBQUFBLEVBQ25CLENBQUM7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
