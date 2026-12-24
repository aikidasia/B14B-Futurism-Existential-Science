(() => {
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
  var ReactorAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    humOsc = null;
    humGain = null;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "thorium_core_router_mute",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/reactor_ambient.mp3",
          valve: "assets/audio/valve_turn.wav",
          ui: "assets/audio/ui_click.wav",
          alert: "assets/audio/alert_chime.wav",
          drain: "assets/audio/freeze_drain.wav",
          flush: "assets/audio/flush_cycle.wav",
          breed: "assets/audio/breed_complete.wav",
          stage: "assets/audio/level_complete.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      try {
        this.audio.unlock();
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
          this.initSubtleReactorHum();
        }
      } catch {
      }
    }
    initSubtleReactorHum() {
      const ctx = this.audio.context;
      const bus = this.audio.bgmGain;
      if (!ctx || !bus || this.humOsc) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 64;
        gain.gain.value = 0.015;
        osc.connect(gain);
        gain.connect(bus);
        osc.start();
        this.humOsc = osc;
        this.humGain = gain;
      } catch {
      }
    }
    updateReactorHum(electricMW, drained) {
      if (!this.humOsc || !this.humGain || !this.audio.context) return;
      const now = this.audio.context.currentTime;
      const targetFreq = drained ? 44 : 58 + Math.min(70, electricMW) * 0.65;
      const targetGain = drained ? 5e-3 : 0.012 + Math.min(70, electricMW) * 35e-5;
      this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.15);
      this.humGain.gain.setTargetAtTime(targetGain, now, 0.15);
    }
    playSfx(name) {
      try {
        this.audio.playSfx(name, { jitter: 0.04 });
      } catch {
      }
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/education.ts
  var CONCEPT_CARDS = {
    atmospheric: {
      id: "atmospheric",
      kicker: "CONCEPT 1 \u2022 ATMOSPHERIC PRESSURE",
      title: "Liquid Salt at 1.0 atm Pressure",
      plain: "Traditional reactors boil water under huge pressure\u2014like a giant pressure cooker. A Molten-Salt Thorium Reactor dissolves nuclear fuel in liquid fluoride salt that stays liquid at normal room pressure (1.0 atm), so it cannot have a high-pressure steam explosion.",
      realWorld: "Real nuclear engineers design molten-salt loops with thin-walled, low-pressure vessels instead of thick high-pressure steel domes, making plants simpler and inherently safer.",
      action: "Use the + Neutron Flux button (or Up/W key) to warm the liquid salt core toward 650\xB0C and start generating clean heat."
    },
    ntc: {
      id: "ntc",
      kicker: "CONCEPT 2 \u2022 PASSIVE PHYSICS SAFETY",
      title: "Negative Temperature Coefficient (NTC)",
      plain: "Notice how the molten salt expands as it gets hotter! When liquid fuel expands, its atoms move farther apart, making it harder for neutrons to split them. That means overheating automatically slows down fission\u2014like a built-in thermostat made of physics.",
      realWorld: 'Engineers call this a "Negative Temperature Coefficient of Reactivity." Even if every computer shut off, the laws of physics naturally push the reactor back toward a steady temperature.',
      action: "Balance Neutron Flux with Coolant Valve V3 to keep Core Temp in the glowing 620\xB0C\u2013740\xB0C sweet spot."
    },
    breeding: {
      id: "breeding",
      kicker: "CONCEPT 3 \u2022 FUEL BREEDING LOOP",
      title: "Breeding Thorium-232 into Uranium-233",
      plain: "Thorium-232 is abundant in Earth\u2019s crust, but it cannot split on its own. When you route Thorium salt past the reactor core, it catches stray neutrons and transforms into Uranium-233\u2014fresh fuel that keeps the reactor running!",
      realWorld: "A thorium breeder loop can extract over 100\xD7 more energy from the same amount of mined rock than a conventional once-through reactor, while producing far less long-lived radioactive waste.",
      action: "Open Valve V1 (Breed) to circulate Thorium-232 through the neutron zone, then open Valve V2 (Feed) to pump fresh U-233 into the core."
    },
    scale_flush: {
      id: "scale_flush",
      kicker: "CONCEPT 4 \u2022 ONLINE MAINTENANCE",
      title: "Pipe Scale & Chemical Flush Cycles",
      plain: "As nuclear fuel splits, leftover fission atoms and minerals can stick to pipe walls like mineral scale inside a kettle. Scale narrows the pipes and blocks cooling, while hot salt slowly causes corrosion.",
      realWorld: "Because the fuel is liquid, molten-salt engineers can chemically clean and filter the salt while the reactor is still running\u2014removing waste gases and keeping pipes clean without shutting down.",
      action: "Watch the Scale/Corr gauge. Tap Valve V4 (Flush) or press F to send a teal cleaning wave through the pipes whenever scale climbs above 25%."
    },
    freeze_plug: {
      id: "freeze_plug",
      kicker: "CONCEPT 5 \u2022 PASSIVE EMERGENCY DRAIN",
      title: "The Melting Freeze Plug",
      plain: "At the bottom of the core sits a small plug of frozen salt kept solid by a cooling fan. If the reactor gets too hot (>850\xB0C) or power fails, the plug melts automatically and gravity drains the glowing fuel into a wide cooling tank below\u2014zero electricity or human action needed!",
      realWorld: 'This "walk-away safe" drain tank spreads the fuel thin so it cools naturally by air and solidifies safely into stable salt blocks that cannot leak.',
      action: "Once the Drain Tank cools below 500\xB0C, tap Pump Restart (or press R) to lift the salt back into the core and resume clean power."
    },
    grid_balance: {
      id: "grid_balance",
      kicker: "CONCEPT 6 \u2022 ZERO-CARBON GRID",
      title: "Matching Real-Time City Demand",
      plain: "Cities use more electricity in the morning and evening, and less at midday when rooftop solar panels peak. A flexible molten-salt reactor adjusts its heat output smoothly to keep the lights on 24/7 with zero carbon emissions.",
      realWorld: "Grid operators pair nuclear baseload and load-following plants with wind and solar to build a reliable, 100% clean electricity grid.",
      action: "Track the live Grid Demand target (MW) on the Power gauge, keep U-233 fueled, and flush scale before it blocks your coolant loop!"
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "step-flux",
      badge: "STEP 1/4",
      text: "Tap <strong>+ Neutron Flux</strong> (to 50%+) to start fission and heat the 1.0 atm molten-salt core.",
      highlightTarget: "flux"
    },
    {
      id: "step-coolant",
      badge: "STEP 2/4",
      text: "Tap <strong>V3 Cool</strong> (or click the right teal valve) to set Coolant Flow to <strong>66%</strong> and spin the turbine.",
      highlightTarget: "v3"
    },
    {
      id: "step-steady",
      badge: "STEP 3/4",
      text: "Hold electrical power near <strong>40 MW</strong> (Core Temp 620\u2013740\xB0C). Watch salt expand if it gets hot!",
      highlightTarget: "core"
    },
    {
      id: "step-done",
      badge: "STEP 4/4",
      text: "Great control! Keep steady zero-carbon output to finish your orientation shift.",
      highlightTarget: null
    }
  ];
  var STAGES = [
    {
      index: 0,
      badge: "STAGE 1",
      title: "Start the Salt Loop",
      goalText: "Generate ~40 MW steady clean power",
      targetMW: 40,
      toleranceMW: 11,
      requiredSteadySeconds: 10,
      enableBreeding: false,
      enableScale: false,
      dynamicDemand: false,
      introConcept: "atmospheric",
      completeTitle: "Orientation Shift Complete!",
      completeSummary: "You started an atmospheric-pressure molten-salt loop and generated steady zero-carbon electricity while watching thermal expansion keep reactivity stable."
    },
    {
      index: 1,
      badge: "STAGE 2",
      title: "Thorium Fuel Breeder",
      goalText: "Breed U-233 (V1+V2) & hold ~48 MW",
      targetMW: 48,
      toleranceMW: 11,
      requiredSteadySeconds: 16,
      enableBreeding: true,
      enableScale: false,
      dynamicDemand: false,
      introConcept: "breeding",
      completeTitle: "Fuel Breeding Mastered!",
      completeSummary: "By routing Thorium-232 through the neutron flux zone and feeding freshly bred U-233 back into the core, you sustained clean power with minimal nuclear waste."
    },
    {
      index: 2,
      badge: "STAGE 3",
      title: "Scale Flush & Passive Safety",
      goalText: "Flush scale (V4) & hold ~52 MW",
      targetMW: 52,
      toleranceMW: 12,
      requiredSteadySeconds: 20,
      enableBreeding: true,
      enableScale: true,
      dynamicDemand: false,
      introConcept: "scale_flush",
      completeTitle: "Maintenance Shift Cleared!",
      completeSummary: "You kept the heat-exchanger pipes clean with online chemical flushes and managed corrosion while delivering steady zero-carbon power."
    },
    {
      index: 3,
      badge: "STAGE 4",
      title: "City Grid Sandbox",
      goalText: "Match live City Demand & minimize waste",
      targetMW: 46,
      toleranceMW: 13,
      requiredSteadySeconds: 30,
      enableBreeding: true,
      enableScale: true,
      dynamicDemand: true,
      introConcept: "grid_balance",
      completeTitle: "Master Nuclear Design Engineer!",
      completeSummary: "You balanced a dynamic city grid with zero-carbon molten-salt power, bred your own U-233 fuel, and kept corrosion and waste near zero!"
    }
  ];
  var GLOSSARY_ENTRIES = [
    {
      term: "Molten-Salt Reactor (MSR)",
      definition: "A nuclear reactor where fuel is dissolved directly inside hot liquid fluoride salt at normal atmospheric pressure (1.0 atm) instead of solid metal rods under high water pressure."
    },
    {
      term: "Negative Temperature Coefficient (NTC)",
      definition: "A natural physics safety brake: when liquid fuel gets hotter, it expands and becomes less dense, which automatically slows down nuclear fission."
    },
    {
      term: "Passive Freeze Plug",
      definition: "A frozen plug of salt below the core. If the reactor overheats above 850\xB0C, the plug melts on its own and gravity drains the fuel into a passively cooled safety tank."
    },
    {
      term: "Thorium-232 \u2192 Uranium-233 Breeding",
      definition: "Abundant Thorium-232 absorbs stray neutrons around the core and transforms into Uranium-233, creating new clean fuel while leaving far less long-lived waste."
    },
    {
      term: "Pipe Scale & Chemical Flush",
      definition: "Mineral and fission-product buildup inside pipes that slows coolant flow. An online chemical flush cleans the salt and scrubs waste without shutting down the plant."
    },
    {
      term: "Zero-Carbon Baseload Power",
      definition: "Steady, weather-independent electricity produced without burning fossil fuels or releasing carbon dioxide (CO\u2082) into the atmosphere."
    }
  ];

  // src/renderer.ts
  var WORLD_W = 1e3;
  var WORLD_H = 560;
  var COOLANT_LABELS = ["0%", "33%", "66%", "100%"];
  var SchematicRenderer = class {
    canvas;
    ctx;
    scale = 1;
    offsetX = 0;
    offsetY = 0;
    dpr = 1;
    animTime = 0;
    turbineAngle = 0;
    // Interactive hit zones in logical blueprint coordinates
    hitZones = [
      { id: "v1", x: 255, y: 170, r: 30 },
      { id: "v2", x: 355, y: 315, r: 30 },
      { id: "v3", x: 685, y: 165, r: 32 },
      { id: "v4", x: 685, y: 365, r: 30 },
      { id: "core", x: 500, y: 245, r: 78 },
      { id: "drain", x: 500, y: 458, r: 62 }
    ];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D canvas context");
      this.ctx = ctx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(320, rect.width || window.innerWidth);
      const h = Math.max(240, rect.height || window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      const isNarrow = w < 560;
      const topPad = isNarrow ? 144 : 106;
      const bottomPad = isNarrow ? 114 : 84;
      const sidePad = isNarrow ? 10 : 24;
      const availW = Math.max(200, w - sidePad * 2);
      const availH = Math.max(160, h - topPad - bottomPad);
      this.scale = Math.min(availW / WORLD_W, availH / WORLD_H);
      this.offsetX = (w - WORLD_W * this.scale) * 0.5;
      this.offsetY = topPad + (availH - WORLD_H * this.scale) * 0.5;
    }
    hitTest(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const wx = (clientX - rect.left - this.offsetX) / this.scale;
      const wy = (clientY - rect.top - this.offsetY) / this.scale;
      for (const z of this.hitZones) {
        const dx = wx - z.x;
        const dy = wy - z.y;
        if (dx * dx + dy * dy <= (z.r + 8) * (z.r + 8)) {
          return z.id;
        }
      }
      return null;
    }
    render(state, dt) {
      this.animTime += dt;
      this.turbineAngle += dt * (0.4 + state.electricMW / 50 * 6.5);
      const ctx = this.ctx;
      const cssW = this.canvas.width / this.dpr;
      const cssH = this.canvas.height / this.dpr;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBlueprintBackdrop(ctx, cssW, cssH);
      ctx.translate(this.offsetX, this.offsetY);
      ctx.scale(this.scale, this.scale);
      this.drawSchematicFrame(ctx, state);
      this.drawAllPipes(ctx, state);
      this.drawReactorCore(ctx, state);
      this.drawBreederUnit(ctx, state);
      this.drawHeatExchangerAndTurbine(ctx, state);
      this.drawFreezePlugAndDrainTank(ctx, state);
      this.drawValves(ctx, state);
      this.drawTutorialHighlight(ctx, state);
      ctx.restore();
    }
    drawBlueprintBackdrop(ctx, w, h) {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.46, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "#0d2236");
      grad.addColorStop(0.55, "#071421");
      grad.addColorStop(1, "#040a11");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      const minor = 28;
      ctx.strokeStyle = "rgba(38, 232, 213, 0.05)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x += minor) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y < h; y += minor) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      const major = minor * 4;
      ctx.strokeStyle = "rgba(38, 232, 213, 0.11)";
      ctx.beginPath();
      for (let x = 0; x < w; x += major) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y < h; y += major) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
    }
    drawSchematicFrame(ctx, state) {
      ctx.strokeStyle = "rgba(38, 232, 213, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(18, 16, WORLD_W - 36, WORLD_H - 32);
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "rgba(142, 179, 201, 0.72)";
      ctx.textAlign = "left";
      ctx.fillText("ZONE A \u2022 TH-232 BREEDER", 34, 36);
      ctx.textAlign = "center";
      ctx.fillText("ZONE B \u2022 1.0 ATM CORE", 500, 36);
      ctx.textAlign = "right";
      ctx.fillText("ZONE C \u2022 HEAT EXCHANGER & TURBINE", WORLD_W - 34, 36);
      const cfg = STAGES[state.stageIndex];
      const barW = 300;
      const bx = WORLD_W - barW - 36;
      const by = WORLD_H - 34;
      ctx.fillStyle = "rgba(8, 22, 34, 0.85)";
      ctx.fillRect(bx, by, barW, 10);
      ctx.strokeStyle = "rgba(38, 232, 213, 0.35)";
      ctx.strokeRect(bx, by, barW, 10);
      ctx.fillStyle = "#26e8d5";
      ctx.fillRect(bx + 1, by + 1, (barW - 2) * state.stageProgress, 8);
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = "#9fd8e8";
      ctx.textAlign = "right";
      ctx.fillText(
        `SHIFT GOAL: ${Math.round(state.stageProgress * 100)}% (${cfg.targetMW} MW TARGET)`,
        bx + barW,
        by - 5
      );
    }
    drawPipe(ctx, pts, color, glowColor, width, flowSpeed, active, scaleAmount = 0) {
      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
      };
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      trace();
      ctx.strokeStyle = "#0c1f30";
      ctx.lineWidth = width + 8;
      ctx.stroke();
      trace();
      ctx.strokeStyle = active ? "rgba(130, 195, 220, 0.42)" : "rgba(90, 125, 148, 0.25)";
      ctx.lineWidth = width + 3;
      ctx.stroke();
      if (active) {
        ctx.save();
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 14;
        trace();
        ctx.strokeStyle = color;
        ctx.lineWidth = width - 2;
        ctx.stroke();
        ctx.restore();
        trace();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
        ctx.lineWidth = Math.max(2, width * 0.28);
        ctx.setLineDash([10, 18]);
        ctx.lineDashOffset = -this.animTime * flowSpeed;
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        trace();
        ctx.strokeStyle = "rgba(30, 52, 70, 0.65)";
        ctx.lineWidth = width - 3;
        ctx.stroke();
      }
      if (scaleAmount > 4) {
        trace();
        ctx.strokeStyle = `rgba(255, 92, 54, ${Math.min(0.85, scaleAmount / 95)})`;
        ctx.lineWidth = Math.max(2, scaleAmount / 100 * (width * 0.7));
        ctx.setLineDash([4, 9]);
        ctx.lineDashOffset = 0;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
    drawAllPipes(ctx, state) {
      const isHot = state.coreTemp > 760;
      const fuelColor = state.v4FlushActive ? "#4dffb8" : isHot ? "#ff5f2e" : "#ffb338";
      const fuelGlow = state.v4FlushActive ? "#26e8d5" : isHot ? "#ff4518" : "#ff9d1c";
      const primaryActive = !state.drained;
      const primaryTop = [
        { x: 575, y: 200 },
        { x: 640, y: 200 },
        { x: 640, y: 165 },
        { x: 755, y: 165 }
      ];
      const primaryBottom = [
        { x: 755, y: 315 },
        { x: 640, y: 315 },
        { x: 640, y: 290 },
        { x: 575, y: 290 }
      ];
      const primaryFlow = 35 + state.v3CoolantLevel * 32;
      this.drawPipe(ctx, primaryTop, fuelColor, fuelGlow, 14, primaryFlow, primaryActive, state.pipeScale * 0.75);
      this.drawPipe(ctx, primaryBottom, fuelColor, fuelGlow, 14, primaryFlow, primaryActive, state.pipeScale);
      const coolActive = state.v3CoolantLevel > 0 && !state.drained;
      const coolColor = state.v4FlushActive ? "#6dffcf" : "#26e8d5";
      const coolFlow = 25 + state.v3CoolantLevel * 45;
      const secTop = [
        { x: 795, y: 180 },
        { x: 875, y: 180 },
        { x: 875, y: 215 }
      ];
      const secBottom = [
        { x: 875, y: 295 },
        { x: 875, y: 330 },
        { x: 795, y: 330 }
      ];
      this.drawPipe(ctx, secTop, coolColor, "#26e8d5", 11, coolFlow, coolActive, state.pipeScale * 0.45);
      this.drawPipe(ctx, secBottom, coolColor, "#26e8d5", 11, coolFlow, coolActive, state.pipeScale * 0.35);
      const breedTop = [
        { x: 180, y: 210 },
        { x: 180, y: 170 },
        { x: 355, y: 170 },
        { x: 425, y: 205 }
      ];
      const breedFeed = [
        { x: 180, y: 295 },
        { x: 180, y: 315 },
        { x: 410, y: 315 },
        { x: 432, y: 285 }
      ];
      this.drawPipe(
        ctx,
        breedTop,
        "#66e8ff",
        "#39c8ff",
        11,
        62,
        state.v1BreedOpen && !state.drained
      );
      this.drawPipe(
        ctx,
        breedFeed,
        "#ffd166",
        "#ffb338",
        11,
        66,
        state.v2FeedOpen && state.bredU233Buffer > 1 && !state.drained
      );
      const flushPipe = [
        { x: 640, y: 365 },
        { x: 755, y: 365 },
        { x: 755, y: 315 }
      ];
      this.drawPipe(
        ctx,
        flushPipe,
        "#4dffb8",
        "#26e8d5",
        9,
        110,
        state.v4FlushActive
      );
      const drainPipe = [
        { x: 500, y: 325 },
        { x: 500, y: 418 }
      ];
      this.drawPipe(
        ctx,
        drainPipe,
        "#ff9429",
        "#ff661a",
        16,
        120,
        state.drained
      );
    }
    drawReactorCore(ctx, state) {
      const cx = 500;
      const cy = 245;
      const r = 76;
      ctx.save();
      const glowIntensity = state.drained ? 0.12 : 0.25 + Math.min(0.6, (state.coreTemp - 450) / 450);
      const glowColor = state.coreTemp > 780 ? `rgba(255, 86, 40, ${glowIntensity})` : `rgba(255, 179, 56, ${glowIntensity})`;
      const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.65);
      halo.addColorStop(0, glowColor);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#081826";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
      ctx.clip();
      if (!state.drained) {
        const fillRatio = Math.max(0.45, Math.min(0.95, 0.58 + (state.coreTemp - 500) / 1e3));
        const liquidTop = cy + r - fillRatio * (r * 2);
        const saltGrad = ctx.createLinearGradient(cx, liquidTop, cx, cy + r);
        if (state.v4FlushActive) {
          saltGrad.addColorStop(0, "#4dffb8");
          saltGrad.addColorStop(1, "#12a88c");
        } else if (state.coreTemp > 780) {
          saltGrad.addColorStop(0, "#ff9838");
          saltGrad.addColorStop(1, "#e63a19");
        } else {
          saltGrad.addColorStop(0, "#ffd166");
          saltGrad.addColorStop(1, "#e07a14");
        }
        ctx.fillStyle = saltGrad;
        ctx.beginPath();
        ctx.moveTo(cx - r, cy + r);
        ctx.lineTo(cx - r, liquidTop);
        for (let x = -r; x <= r; x += 12) {
          const wave = Math.sin(this.animTime * 4 + x * 0.08) * 3;
          ctx.lineTo(cx + x, liquidTop + wave);
        }
        ctx.lineTo(cx + r, cy + r);
        ctx.closePath();
        ctx.fill();
        const neutronCount = Math.max(3, Math.round(state.neutronFlux / 10));
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < neutronCount; i++) {
          const angle = this.animTime * (1.6 + i % 3 * 0.5) + i * 2.1;
          const rad = 16 + i * 19 % 40;
          const nx = cx + Math.cos(angle) * rad;
          const ny = cy + 12 + Math.sin(angle * 1.3) * (rad * 0.6);
          if (ny > liquidTop + 4) {
            ctx.beginPath();
            ctx.arc(nx, ny, 2.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        ctx.font = '700 13px "Chakra Petch", sans-serif';
        ctx.fillStyle = "#66f0ff";
        ctx.textAlign = "center";
        ctx.fillText("DRAINED", cx, cy + 4);
        ctx.font = '400 11px "Space Mono", monospace';
        ctx.fillStyle = "#8eb3c9";
        ctx.fillText("PASSIVELY SAFE", cx, cy + 20);
      }
      ctx.restore();
      ctx.strokeStyle = state.coreTemp > 800 ? "#ff4f64" : "#ffb338";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4));
        ctx.lineTo(cx + Math.cos(a) * (r + 10), cy + Math.sin(a) * (r + 10));
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(6, 17, 28, 0.9)";
      ctx.strokeStyle = "rgba(255, 179, 56, 0.55)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, cx - 84, cy - r - 48, 168, 38, 7);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 13px "Space Mono", monospace';
      ctx.fillStyle = state.coreTemp > 800 ? "#ff6477" : "#ffcf70";
      ctx.textAlign = "center";
      ctx.fillText(`${Math.round(state.coreTemp)}\xB0C  \u2022  ${state.saltDensity.toFixed(2)} g/cm\xB3`, cx, cy - r - 31);
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = state.ntcDamping > 0.1 ? "#46f09f" : "#8eb3c9";
      ctx.fillText(
        state.ntcDamping > 0.08 ? `NTC SELF-BRAKE: -${Math.round(state.ntcDamping * 100)}% FISSION` : "1.00 ATM \u2022 LIQUID SALT CORE",
        cx,
        cy - r - 17
      );
      ctx.restore();
    }
    drawBreederUnit(ctx, state) {
      const x = 92;
      const y = 185;
      const w = 136;
      const h = 132;
      const enabled = STAGES[state.stageIndex].enableBreeding || state.screen === "title";
      ctx.save();
      ctx.globalAlpha = enabled ? 1 : 0.42;
      ctx.fillStyle = "rgba(8, 22, 36, 0.92)";
      ctx.strokeStyle = state.v1BreedOpen ? "#66e8ff" : "rgba(102, 232, 255, 0.35)";
      ctx.lineWidth = 2;
      this.roundRect(ctx, x, y, w, h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#66e8ff";
      ctx.textAlign = "center";
      ctx.fillText("TH-232 BLANKET", x + w / 2, y + 20);
      ctx.font = '400 10px "Space Mono", monospace';
      ctx.fillStyle = "#8eb3c9";
      ctx.fillText("\u2192 BREEDS U-233", x + w / 2, y + 34);
      ctx.font = '700 13px "Space Mono", monospace';
      ctx.fillStyle = "#ffd166";
      ctx.fillText(`U-233: ${Math.round(state.bredU233Buffer)}%`, x + w / 2, y + 60);
      const bx = x + 18;
      const by = y + 70;
      const bw = w - 36;
      const bh = 22;
      ctx.fillStyle = "#06121e";
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = "rgba(255, 209, 102, 0.45)";
      ctx.strokeRect(bx, by, bw, bh);
      const fillW = (bw - 4) * (state.bredU233Buffer / 100);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(bx + 2, by + 2, fillW, bh - 4);
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = state.v1BreedOpen ? "#46f09f" : "#8eb3c9";
      ctx.fillText(
        state.v1BreedOpen ? "BREEDING ACTIVE" : "OPEN V1 TO BREED",
        x + w / 2,
        y + h - 14
      );
      ctx.restore();
    }
    drawHeatExchangerAndTurbine(ctx, state) {
      const hx = 740;
      const hy = 152;
      const hw = 68;
      const hh = 192;
      ctx.save();
      ctx.fillStyle = "rgba(8, 22, 36, 0.94)";
      ctx.strokeStyle = state.pipeScale > 45 ? "#ff6b2b" : "#26e8d5";
      ctx.lineWidth = 2;
      this.roundRect(ctx, hx, hy, hw, hh, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = state.v3CoolantLevel > 0 && !state.drained ? "#26e8d5" : "#3a586d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const cy = hy + 26 + i * 26;
        ctx.moveTo(hx + 12, cy);
        ctx.lineTo(hx + hw - 12, cy + 12);
      }
      ctx.stroke();
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#9be8e0";
      ctx.textAlign = "center";
      ctx.fillText("HEAT EXCH.", hx + hw / 2, hy - 8);
      if (state.pipeScale > 20) {
        ctx.fillStyle = "#ff6b2b";
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.fillText(`SCALE ${Math.round(state.pipeScale)}%`, hx + hw / 2, hy + hh + 14);
      }
      const tx = 885;
      const ty = 255;
      const tr = 48;
      const turbGlow = ctx.createRadialGradient(tx, ty, 10, tx, ty, tr * 1.5);
      turbGlow.addColorStop(0, `rgba(38, 232, 213, ${0.12 + state.electricMW / 70 * 0.3})`);
      turbGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = turbGlow;
      ctx.beginPath();
      ctx.arc(tx, ty, tr * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#081826";
      ctx.strokeStyle = "#26e8d5";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(this.turbineAngle);
      ctx.strokeStyle = "#7cf7ea";
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (tr - 10), Math.sin(a) * (tr - 10));
        ctx.stroke();
      }
      ctx.fillStyle = "#ffb338";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const badgeW = 114;
      const badgeH = 38;
      ctx.fillStyle = "rgba(6, 17, 28, 0.94)";
      ctx.strokeStyle = "rgba(38, 232, 213, 0.55)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, tx - badgeW / 2, 344, badgeW, badgeH, 7);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 14px "Space Mono", monospace';
      ctx.fillStyle = "#26e8d5";
      ctx.textAlign = "center";
      ctx.fillText(`${Math.round(state.electricMW)} MW`, tx, 361);
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#8eb3c9";
      ctx.fillText(`TARGET ${state.targetMW} MW`, tx, 375);
      ctx.restore();
    }
    drawFreezePlugAndDrainTank(ctx, state) {
      const px = 500;
      const py = 368;
      ctx.save();
      if (!state.drained) {
        const meltRatio = state.freezePlugMelt / 100;
        const plugColor = meltRatio > 0.35 ? "#ff9138" : "#66f0ff";
        ctx.fillStyle = plugColor;
        ctx.shadowColor = plugColor;
        ctx.shadowBlur = 12;
        this.roundRect(ctx, px - 14, py - 11, 28, 22, 4);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#e8fcff";
        ctx.lineWidth = 1.5;
        this.roundRect(ctx, px - 14, py - 11, 28, 22, 4);
        ctx.stroke();
      }
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = state.freezePlugMelt > 15 ? "#ff9138" : "#66f0ff";
      ctx.textAlign = "left";
      ctx.fillText(
        state.drained ? "FREEZE PLUG: MELTED" : state.freezePlugMelt > 5 ? `PLUG MELTING: ${Math.round(state.freezePlugMelt)}%` : "FREEZE PLUG (>850\xB0C)",
        px + 24,
        py + 4
      );
      const dx = 370;
      const dy = 418;
      const dw = 260;
      const dh = 76;
      ctx.strokeStyle = "rgba(102, 240, 255, 0.35)";
      ctx.lineWidth = 2;
      for (let fx = dx + 18; fx < dx + dw - 12; fx += 18) {
        ctx.beginPath();
        ctx.moveTo(fx, dy + dh);
        ctx.lineTo(fx, dy + dh + 10);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(7, 19, 30, 0.94)";
      ctx.strokeStyle = state.drained ? "#ffb338" : "rgba(102, 240, 255, 0.4)";
      ctx.lineWidth = 2;
      this.roundRect(ctx, dx, dy, dw, dh, 10);
      ctx.fill();
      ctx.stroke();
      if (state.drained) {
        const coolProg = Math.max(0, Math.min(1, (state.drainTankTemp - 360) / 500));
        ctx.fillStyle = `rgba(255, ${Math.round(110 + (1 - coolProg) * 90)}, 42, 0.85)`;
        this.roundRect(ctx, dx + 6, dy + 28, dw - 12, dh - 34, 6);
        ctx.fill();
      }
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.fillStyle = state.drained ? "#ffcf70" : "#8eb3c9";
      ctx.textAlign = "center";
      ctx.fillText("PASSIVE EMERGENCY DRAIN TANK", dx + dw / 2, dy + 19);
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = state.drained ? "#ffffff" : "#66f0ff";
      const readyToPump = state.drained && state.drainTankTemp <= 520;
      ctx.fillText(
        state.drained ? readyToPump ? `COOLED (${Math.round(state.drainTankTemp)}\xB0C) \u2014 TAP TO RESTART` : `COOLING NATURALLY: ${Math.round(state.drainTankTemp)}\xB0C` : "STANDBY \u2022 GRAVITY DRAIN \u2022 ZERO POWER",
        dx + dw / 2,
        dy + 52
      );
      ctx.restore();
    }
    drawValves(ctx, state) {
      const breedingEnabled = STAGES[state.stageIndex].enableBreeding || state.screen === "title";
      const scaleEnabled = STAGES[state.stageIndex].enableScale || state.screen === "title";
      this.drawValveIcon(
        ctx,
        255,
        170,
        "V1",
        state.v1BreedOpen ? "OPEN" : "SHUT",
        state.v1BreedOpen ? "#66e8ff" : "#4a687c",
        state.v1BreedOpen,
        breedingEnabled ? 1 : 0.4
      );
      this.drawValveIcon(
        ctx,
        355,
        315,
        "V2",
        state.v2FeedOpen ? "OPEN" : "SHUT",
        state.v2FeedOpen ? "#ffd166" : "#4a687c",
        state.v2FeedOpen,
        breedingEnabled ? 1 : 0.4
      );
      this.drawValveIcon(
        ctx,
        685,
        165,
        "V3",
        COOLANT_LABELS[state.v3CoolantLevel] ?? "33%",
        state.v3CoolantLevel > 0 ? "#26e8d5" : "#ff4f64",
        state.v3CoolantLevel > 0,
        1
      );
      const v4Sub = state.v4FlushActive ? "FLUSH" : state.v4FlushCooldown > 0 ? `${Math.ceil(state.v4FlushCooldown)}s` : "CLEAN";
      this.drawValveIcon(
        ctx,
        685,
        365,
        "V4",
        v4Sub,
        state.v4FlushActive ? "#4dffb8" : state.pipeScale > 25 ? "#ffb338" : "#4a687c",
        state.v4FlushActive || state.pipeScale > 25,
        scaleEnabled ? 1 : 0.4
      );
    }
    drawValveIcon(ctx, x, y, code, status, color, active, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      if (active) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = "#071724";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      const rot = active ? 0 : Math.PI / 4;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(11, 0);
      ctx.moveTo(0, -11);
      ctx.lineTo(0, 11);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "rgba(6, 17, 28, 0.92)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      this.roundRect(ctx, x - 34, y + 25, 68, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = "#e8f6ff";
      ctx.textAlign = "center";
      ctx.fillText(`${code}:${status}`, x, y + 37);
      ctx.restore();
    }
    drawTutorialHighlight(ctx, state) {
      if (state.screen !== "playing" || state.stageIndex !== 0 || state.tutorialDone) return;
      const step = TUTORIAL_STEPS[state.tutorialStep];
      if (!step || !step.highlightTarget || step.highlightTarget === "flux") return;
      const zone = this.hitZones.find((z) => z.id === step.highlightTarget);
      if (!zone) return;
      const pulse = 1 + Math.sin(this.animTime * 6) * 0.14;
      ctx.save();
      ctx.strokeStyle = "#ffb338";
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(zone.x, zone.y, (zone.r + 8) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/simulation.ts
  var COOLANT_RATIOS = [0, 0.33, 0.66, 1];
  function createInitialState() {
    return {
      screen: "title",
      paused: false,
      stageIndex: 0,
      stageProgress: 0,
      steadySeconds: 0,
      elapsedTime: 0,
      tutorialStep: 0,
      tutorialDone: false,
      coreTemp: 540,
      pressureAtm: 1,
      saltDensity: 2.06,
      ntcDamping: 0,
      neutronFlux: 25,
      effectiveFission: 14,
      u233Fuel: 82,
      thoriumBlanket: 100,
      bredU233Buffer: 25,
      breedingRate: 0,
      v1BreedOpen: false,
      v2FeedOpen: false,
      v3CoolantLevel: 1,
      // 33%
      v4FlushActive: false,
      v4FlushTimer: 0,
      v4FlushCooldown: 0,
      pipeScale: 0,
      corrosion: 4,
      wasteIndex: 5,
      freezePlugMelt: 0,
      drained: false,
      drainTankTemp: 320,
      drainCount: 0,
      electricMW: 12,
      targetMW: STAGES[0].targetMW,
      zeroCarbonMWh: 0,
      score: 0,
      lives: 3,
      integrity: 100,
      seenConcepts: {
        atmospheric: false,
        ntc: false,
        breeding: false,
        scale_flush: false,
        freeze_plug: false,
        grid_balance: false
      },
      pendingConcept: null,
      stageJustCompleted: false,
      lastAlertMessage: ""
    };
  }
  function loadStage(state, stageIndex, cb) {
    const clamped = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
    const cfg = STAGES[clamped];
    state.stageIndex = clamped;
    state.stageProgress = 0;
    state.steadySeconds = 0;
    state.stageJustCompleted = false;
    state.targetMW = cfg.targetMW;
    state.drained = false;
    state.freezePlugMelt = 0;
    state.v4FlushActive = false;
    state.v4FlushTimer = 0;
    state.v4FlushCooldown = 0;
    if (clamped === 0) {
      state.coreTemp = 540;
      state.neutronFlux = 25;
      state.v3CoolantLevel = 1;
      state.v1BreedOpen = false;
      state.v2FeedOpen = false;
      state.u233Fuel = 85;
      state.pipeScale = 0;
      state.corrosion = 4;
      state.wasteIndex = 5;
      state.tutorialStep = 0;
      state.tutorialDone = false;
    } else if (clamped === 1) {
      state.coreTemp = 640;
      state.neutronFlux = 55;
      state.v3CoolantLevel = 2;
      state.u233Fuel = 56;
      state.bredU233Buffer = 18;
      state.v1BreedOpen = false;
      state.v2FeedOpen = false;
      state.pipeScale = 0;
      state.tutorialDone = true;
    } else if (clamped === 2) {
      state.coreTemp = 675;
      state.neutronFlux = 60;
      state.v3CoolantLevel = 2;
      state.u233Fuel = 72;
      state.v1BreedOpen = true;
      state.v2FeedOpen = true;
      state.pipeScale = 24;
      state.corrosion = 14;
      state.tutorialDone = true;
    } else {
      state.coreTemp = 665;
      state.neutronFlux = 58;
      state.v3CoolantLevel = 2;
      state.u233Fuel = 75;
      state.v1BreedOpen = true;
      state.v2FeedOpen = true;
      state.pipeScale = 12;
      state.corrosion = 10;
      state.tutorialDone = true;
    }
    if (cfg.introConcept && !state.seenConcepts[cfg.introConcept]) {
      triggerConcept(state, cfg.introConcept, cb);
    }
  }
  function triggerConcept(state, id, cb) {
    if (state.seenConcepts[id]) return;
    state.seenConcepts[id] = true;
    state.pendingConcept = id;
    state.paused = true;
    cb?.onConcept?.(id);
  }
  function adjustNeutronFlux(state, delta, cb) {
    if (state.screen !== "playing" || state.pendingConcept) return;
    const next = Math.max(0, Math.min(100, Math.round(state.neutronFlux + delta)));
    if (next !== state.neutronFlux) {
      state.neutronFlux = next;
      cb?.onSfx?.("ui");
    }
  }
  function toggleV1Breed(state, cb) {
    if (state.screen !== "playing" || state.pendingConcept) return;
    state.v1BreedOpen = !state.v1BreedOpen;
    cb?.onSfx?.("valve");
  }
  function toggleV2Feed(state, cb) {
    if (state.screen !== "playing" || state.pendingConcept) return;
    state.v2FeedOpen = !state.v2FeedOpen;
    cb?.onSfx?.("valve");
  }
  function cycleV3Coolant(state, delta = 1, cb) {
    if (state.screen !== "playing" || state.pendingConcept) return;
    if (delta === 1) {
      state.v3CoolantLevel = (state.v3CoolantLevel + 1) % 4;
    } else {
      state.v3CoolantLevel = Math.max(0, Math.min(3, state.v3CoolantLevel + delta));
    }
    cb?.onSfx?.("valve");
  }
  function triggerV4Flush(state, cb) {
    if (state.screen !== "playing" || state.pendingConcept) return;
    if (state.v4FlushActive || state.v4FlushCooldown > 0 || state.drained) return;
    state.v4FlushActive = true;
    state.v4FlushTimer = 4.5;
    state.v4FlushCooldown = 11;
    cb?.onSfx?.("flush");
  }
  function triggerFreezeDrainOrRestart(state, cb) {
    if (state.screen !== "playing" || state.pendingConcept) return;
    if (!state.drained) {
      state.drained = true;
      state.freezePlugMelt = 100;
      state.drainTankTemp = state.coreTemp;
      state.drainCount += 1;
      state.neutronFlux = Math.min(state.neutronFlux, 25);
      cb?.onSfx?.("drain");
      if (!state.seenConcepts.freeze_plug) {
        triggerConcept(state, "freeze_plug", cb);
      }
    } else if (state.drainTankTemp <= 520) {
      state.drained = false;
      state.freezePlugMelt = 0;
      state.coreTemp = Math.max(520, state.drainTankTemp);
      cb?.onSfx?.("valve");
    } else {
      cb?.onSfx?.("alert");
    }
  }
  function stepSimulation(state, dt, cb) {
    if (state.screen === "title") {
      state.elapsedTime += dt;
      state.coreTemp = 665 + Math.sin(state.elapsedTime * 0.9) * 14;
      state.electricMW = 44 + Math.sin(state.elapsedTime * 0.9) * 3;
      state.saltDensity = 2 - 55e-5 * (state.coreTemp - 650);
      state.v3CoolantLevel = 2;
      state.v1BreedOpen = true;
      state.v2FeedOpen = true;
      return;
    }
    if (state.screen !== "playing" || state.paused || state.pendingConcept || state.stageJustCompleted) {
      return;
    }
    const stepDt = Math.min(dt, 0.05);
    state.elapsedTime += stepDt;
    const cfg = STAGES[state.stageIndex];
    if (cfg.dynamicDemand) {
      state.targetMW = Math.round(46 + Math.sin(state.elapsedTime * 0.22) * 12);
    } else {
      state.targetMW = cfg.targetMW;
    }
    state.pressureAtm = 1;
    if (state.v4FlushActive) {
      state.v4FlushTimer = Math.max(0, state.v4FlushTimer - stepDt);
      state.pipeScale = Math.max(0, state.pipeScale - 19 * stepDt);
      state.corrosion = Math.max(2, state.corrosion - 9 * stepDt);
      state.wasteIndex = Math.max(2, state.wasteIndex - 10 * stepDt);
      if (state.v4FlushTimer <= 0) {
        state.v4FlushActive = false;
      }
    } else if (state.v4FlushCooldown > 0) {
      state.v4FlushCooldown = Math.max(0, state.v4FlushCooldown - stepDt);
    }
    if (state.drained) {
      state.effectiveFission = 0;
      state.electricMW = Math.max(0, state.electricMW - 35 * stepDt);
      state.coreTemp = Math.max(310, state.coreTemp - 45 * stepDt);
      state.drainTankTemp = Math.max(360, state.drainTankTemp - 68 * stepDt);
      state.saltDensity = 2 - 55e-5 * (state.drainTankTemp - 650);
      state.ntcDamping = 0;
      return;
    }
    state.saltDensity = Math.max(1.72, Math.min(2.22, 2 - 55e-5 * (state.coreTemp - 650)));
    const tempAboveRef = Math.max(0, state.coreTemp - 660);
    state.ntcDamping = Math.min(0.58, tempAboveRef / 420);
    if (state.coreTemp >= 715 && !state.seenConcepts.ntc && state.tutorialStep >= 1) {
      triggerConcept(state, "ntc", cb);
    }
    const fuelFactor = Math.max(0.08, Math.min(1.15, state.u233Fuel / 75));
    const rawFissionMW = state.neutronFlux / 100 * 115 * fuelFactor;
    state.effectiveFission = rawFissionMW * (1 - state.ntcDamping);
    const baseCoolantRatio = COOLANT_RATIOS[state.v3CoolantLevel] ?? 0.33;
    const scaleBlockage = 1 - state.pipeScale / 100 * 0.58;
    const flushDivert = state.v4FlushActive ? 0.85 : 1;
    const effectiveCoolant = baseCoolantRatio * scaleBlockage * flushDivert;
    const tempHead = Math.max(0, (state.coreTemp - 430) / 260);
    const heatExtractedMW = effectiveCoolant * tempHead * 110;
    const ambientLossMW = Math.max(0, (state.coreTemp - 300) * 0.018);
    const netThermalMW = state.effectiveFission - heatExtractedMW - ambientLossMW;
    state.coreTemp = Math.max(320, Math.min(940, state.coreTemp + netThermalMW * 0.85 * stepDt));
    const targetElectric = Math.max(0, heatExtractedMW * 0.58);
    state.electricMW += (targetElectric - state.electricMW) * Math.min(1, stepDt * 4.5);
    if (cfg.enableBreeding) {
      const burnRate = state.effectiveFission / 100 * 1.45;
      state.u233Fuel = Math.max(8, state.u233Fuel - burnRate * stepDt);
      if (state.v1BreedOpen && state.neutronFlux > 15 && state.thoriumBlanket > 1) {
        state.breedingRate = state.neutronFlux / 100 * 3.1;
        const prevBuffer = state.bredU233Buffer;
        state.bredU233Buffer = Math.min(100, state.bredU233Buffer + state.breedingRate * stepDt);
        state.thoriumBlanket = Math.max(10, state.thoriumBlanket - 0.12 * stepDt);
        if (prevBuffer < 60 && state.bredU233Buffer >= 60) {
          cb?.onSfx?.("breed");
        }
      } else {
        state.breedingRate = 0;
      }
      if (state.v2FeedOpen && state.bredU233Buffer > 0.5 && state.u233Fuel < 98) {
        const transfer = Math.min(state.bredU233Buffer, 4.2 * stepDt);
        state.bredU233Buffer -= transfer;
        state.u233Fuel = Math.min(100, state.u233Fuel + transfer * 0.95);
      }
    } else {
      state.u233Fuel = Math.max(76, state.u233Fuel - 0.08 * stepDt);
      state.breedingRate = 0;
    }
    if (cfg.enableScale && !state.v4FlushActive) {
      const heatStress = state.coreTemp > 755 ? 1 + (state.coreTemp - 755) / 65 : 0.7;
      const scaleGrowth = (0.95 + state.electricMW / 60 * 0.85) * heatStress;
      state.pipeScale = Math.min(100, state.pipeScale + scaleGrowth * stepDt);
      if (state.coreTemp > 760 || state.pipeScale > 45) {
        state.corrosion = Math.min(100, state.corrosion + (0.65 + state.pipeScale * 0.015) * stepDt);
      } else {
        state.corrosion = Math.max(4, state.corrosion - 0.15 * stepDt);
      }
      const wasteGrowth = state.effectiveFission / 100 * (state.v1BreedOpen ? 0.35 : 0.55);
      state.wasteIndex = Math.min(100, state.wasteIndex + wasteGrowth * stepDt);
    } else if (!state.v4FlushActive) {
      state.wasteIndex = Math.min(25, state.wasteIndex + 0.08 * stepDt);
    }
    if (state.coreTemp > 850) {
      const meltSpeed = 28 + (state.coreTemp - 850) * 0.9;
      const prevMelt = state.freezePlugMelt;
      state.freezePlugMelt = Math.min(100, state.freezePlugMelt + meltSpeed * stepDt);
      if (prevMelt < 25 && state.freezePlugMelt >= 25) {
        cb?.onSfx?.("alert");
      }
      if (state.freezePlugMelt >= 100) {
        state.drained = true;
        state.drainTankTemp = state.coreTemp;
        state.drainCount += 1;
        state.neutronFlux = Math.min(state.neutronFlux, 25);
        cb?.onSfx?.("drain");
        if (!state.seenConcepts.freeze_plug) {
          triggerConcept(state, "freeze_plug", cb);
        }
        return;
      }
    } else {
      state.freezePlugMelt = Math.max(0, state.freezePlugMelt - 22 * stepDt);
    }
    if (state.corrosion > 88) {
      state.integrity = Math.max(0, state.integrity - 5.5 * stepDt);
      state.lives = state.integrity > 66 ? 3 : state.integrity > 33 ? 2 : state.integrity > 0 ? 1 : 0;
      if (state.integrity <= 0) {
        state.screen = "gameover";
        cb?.onSfx?.("alert");
        return;
      }
    }
    if (state.stageIndex === 0 && !state.tutorialDone) {
      if (state.tutorialStep === 0 && state.neutronFlux >= 45) {
        state.tutorialStep = 1;
        cb?.onSfx?.("breed");
      } else if (state.tutorialStep === 1 && state.v3CoolantLevel >= 2) {
        state.tutorialStep = 2;
        cb?.onSfx?.("breed");
      } else if (state.tutorialStep === 2 && Math.abs(state.electricMW - state.targetMW) <= cfg.toleranceMW) {
        state.tutorialStep = 3;
      }
    }
    state.zeroCarbonMWh += state.electricMW / 3600 * stepDt * 30;
    const inPowerBand = Math.abs(state.electricMW - state.targetMW) <= cfg.toleranceMW;
    const safeTemp = state.coreTemp >= 550 && state.coreTemp <= 820;
    const cleanBonus = state.pipeScale < 45 && state.corrosion < 55;
    if (inPowerBand && safeTemp) {
      state.steadySeconds += stepDt;
      const pts = Math.round((12 + (cleanBonus ? 6 : 0)) * stepDt * 10);
      state.score += pts;
    } else {
      state.steadySeconds = Math.max(0, state.steadySeconds - stepDt * 0.25);
    }
    state.stageProgress = Math.min(1, state.steadySeconds / cfg.requiredSteadySeconds);
    if (state.stageProgress >= 1 && !state.stageJustCompleted) {
      state.stageJustCompleted = true;
      state.score += 250 + Math.round((100 - state.wasteIndex) * 3);
      cb?.onSfx?.("stage");
      cb?.onStageComplete?.();
    }
  }
  function getSafetyGrade(state) {
    const penalty = state.corrosion * 0.4 + state.wasteIndex * 0.35 + (100 - state.integrity) * 0.6;
    if (penalty < 18) return "A+";
    if (penalty < 34) return "A";
    if (penalty < 52) return "B+";
    return "B";
  }

  // src/main.ts
  var COOLANT_LABELS2 = ["0%", "33%", "66%", "100%"];
  function el(id) {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing DOM element #${id}`);
    return node;
  }
  async function bootstrap() {
    const canvas = el("schematic-canvas");
    const renderer = new SchematicRenderer(canvas);
    const audio = new ReactorAudio();
    const state = createInitialState();
    const glossaryList = el("glossary-list");
    glossaryList.innerHTML = GLOSSARY_ENTRIES.map(
      (entry) => `<div class="glossary-item"><div class="glossary-term">${entry.term}</div><div class="glossary-def">${entry.definition}</div></div>`
    ).join("");
    let saved = { bestScore: 0, maxStage: 0 };
    void loadState("thorium_core_router_save", saved).then((data) => {
      if (data && typeof data.bestScore === "number") {
        saved = data;
      }
    });
    void audio.preload();
    const hudLayer = el("hud-layer");
    const titleOverlay = el("title-overlay");
    const conceptModal = el("concept-modal");
    const glossaryModal = el("glossary-modal");
    const stageModal = el("stage-modal");
    const tutorialBanner = el("tutorial-banner");
    const btnStart = el("btn-start-game");
    const btnConceptContinue = el("btn-concept-continue");
    const btnGlossary = el("btn-glossary");
    const btnGlossaryClose = el("btn-glossary-close");
    const btnMute = el("btn-mute");
    const btnPause = el("btn-pause");
    const btnStageNext = el("btn-stage-next");
    const btnFluxDown = el("btn-flux-down");
    const btnFluxUp = el("btn-flux-up");
    const btnV1 = el("btn-v1");
    const btnV2 = el("btn-v2");
    const btnV3 = el("btn-v3");
    const btnV4 = el("btn-v4");
    const btnDrain = el("btn-drain");
    const stageBadge = el("stage-badge");
    const stageTitle = el("stage-title");
    const stageGoal = el("stage-goal");
    const tutStepTag = el("tut-step-tag");
    const tutCopy = el("tut-copy");
    const chipTemp = el("chip-temp");
    const valTemp = el("val-temp");
    const barTemp = el("bar-temp");
    const chipPower = el("chip-power");
    const valPower = el("val-power");
    const barPower = el("bar-power");
    const chipFuel = el("chip-fuel");
    const valFuel = el("val-fuel");
    const barFuel = el("bar-fuel");
    const chipScale = el("chip-scale");
    const valScale = el("val-scale");
    const barScale = el("bar-scale");
    const valFlux = el("val-flux");
    const subV1 = el("sub-v1");
    const subV2 = el("sub-v2");
    const subV3 = el("sub-v3");
    const subV4 = el("sub-v4");
    const lblDrain = el("lbl-drain");
    const subDrain = el("sub-drain");
    function showConceptModal(id) {
      const card = CONCEPT_CARDS[id];
      el("concept-kicker").textContent = card.kicker;
      el("concept-title").textContent = card.title;
      el("concept-plain").textContent = card.plain;
      el("concept-realworld").textContent = card.realWorld;
      el("concept-action").textContent = card.action;
      conceptModal.classList.add("open");
    }
    function showStageModal() {
      const cfg = STAGES[state.stageIndex];
      const isFinal = state.stageIndex >= STAGES.length - 1;
      el("stage-modal-kicker").textContent = isFinal ? "SANDBOX COMPLETE" : `${cfg.badge} COMPLETE`;
      el("stage-modal-title").textContent = cfg.completeTitle;
      el("stage-modal-desc").textContent = cfg.completeSummary;
      el("stat-mwh").textContent = `${state.zeroCarbonMWh.toFixed(1)} MWh`;
      el("stat-grade").textContent = getSafetyGrade(state);
      el("stat-waste").textContent = `${Math.max(0, Math.round(100 - state.wasteIndex))}%`;
      el("stat-score").textContent = String(state.score);
      btnStageNext.textContent = isFinal ? "Continue Endless Sandbox" : `Start ${STAGES[state.stageIndex + 1].badge}`;
      stageModal.classList.add("open");
      if (state.score > saved.bestScore || state.stageIndex > saved.maxStage) {
        saved = {
          bestScore: Math.max(saved.bestScore, state.score),
          maxStage: Math.max(saved.maxStage, state.stageIndex)
        };
        void saveState("thorium_core_router_save", saved);
      }
    }
    function showGameOverModal() {
      el("stage-modal-kicker").textContent = "MAINTENANCE OVERHAUL REQUIRED";
      el("stage-modal-title").textContent = "Corrosion Limit Reached";
      el("stage-modal-desc").textContent = "High salt corrosion damaged the primary loop. Remember to run Chemical Flush (V4) whenever Scale & Corrosion climb, and keep Core Temp in the 620\u2013740\xB0C sweet spot!";
      el("stat-mwh").textContent = `${state.zeroCarbonMWh.toFixed(1)} MWh`;
      el("stat-grade").textContent = "C";
      el("stat-waste").textContent = `${Math.max(0, Math.round(100 - state.wasteIndex))}%`;
      el("stat-score").textContent = String(state.score);
      btnStageNext.textContent = "Restart Shift";
      stageModal.classList.add("open");
    }
    const callbacks = {
      onSfx: (name) => audio.playSfx(name),
      onConcept: (id) => showConceptModal(id),
      onStageComplete: () => showStageModal()
    };
    function startGame() {
      audio.unlockAndStartBgm();
      audio.playSfx("ui");
      titleOverlay.classList.remove("open");
      stageModal.classList.remove("open");
      glossaryModal.classList.remove("open");
      state.screen = "playing";
      state.paused = false;
      state.score = 0;
      state.zeroCarbonMWh = 0;
      state.integrity = 100;
      state.lives = 3;
      loadStage(state, 0, callbacks);
      syncHud();
    }
    function dismissConcept() {
      audio.unlockAndStartBgm();
      audio.playSfx("ui");
      conceptModal.classList.remove("open");
      state.pendingConcept = null;
      state.paused = false;
      syncHud();
    }
    btnStart.addEventListener("click", () => startGame());
    btnConceptContinue.addEventListener("click", () => dismissConcept());
    btnGlossary.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      audio.playSfx("ui");
      state.paused = true;
      glossaryModal.classList.add("open");
    });
    btnGlossaryClose.addEventListener("click", () => {
      audio.playSfx("ui");
      glossaryModal.classList.remove("open");
      if (!state.pendingConcept && !state.stageJustCompleted) {
        state.paused = false;
      }
    });
    btnMute.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      btnMute.textContent = muted ? "Muted" : "Sound";
    });
    btnPause.addEventListener("click", () => {
      if (state.screen !== "playing" || state.pendingConcept) return;
      audio.unlockAndStartBgm();
      audio.playSfx("ui");
      state.paused = !state.paused;
      btnPause.textContent = state.paused ? "Resume" : "Pause";
    });
    btnStageNext.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      audio.playSfx("ui");
      stageModal.classList.remove("open");
      if (state.screen === "gameover") {
        state.screen = "playing";
        state.integrity = 100;
        state.lives = 3;
        loadStage(state, state.stageIndex, callbacks);
      } else if (state.stageIndex < STAGES.length - 1) {
        loadStage(state, state.stageIndex + 1, callbacks);
      } else {
        state.stageJustCompleted = false;
        state.steadySeconds = 0;
        state.stageProgress = 0;
      }
      syncHud();
    });
    btnFluxDown.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      adjustNeutronFlux(state, -5, callbacks);
      syncHud();
    });
    btnFluxUp.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      adjustNeutronFlux(state, 5, callbacks);
      syncHud();
    });
    btnV1.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      toggleV1Breed(state, callbacks);
      syncHud();
    });
    btnV2.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      toggleV2Feed(state, callbacks);
      syncHud();
    });
    btnV3.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      cycleV3Coolant(state, 1, callbacks);
      syncHud();
    });
    btnV4.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      triggerV4Flush(state, callbacks);
      syncHud();
    });
    btnDrain.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      triggerFreezeDrainOrRestart(state, callbacks);
      syncHud();
    });
    canvas.addEventListener("pointerdown", (e) => {
      audio.unlockAndStartBgm();
      if (state.screen !== "playing" || state.pendingConcept || state.stageJustCompleted) return;
      const hit = renderer.hitTest(e.clientX, e.clientY);
      if (!hit) return;
      if (hit === "v1") toggleV1Breed(state, callbacks);
      else if (hit === "v2") toggleV2Feed(state, callbacks);
      else if (hit === "v3") cycleV3Coolant(state, 1, callbacks);
      else if (hit === "v4") triggerV4Flush(state, callbacks);
      else if (hit === "core") adjustNeutronFlux(state, 5, callbacks);
      else if (hit === "drain") triggerFreezeDrainOrRestart(state, callbacks);
      syncHud();
    });
    window.addEventListener("keydown", (e) => {
      if (e.repeat && !["ArrowUp", "ArrowDown", "KeyW", "KeyS"].includes(e.code)) return;
      if (state.screen === "title" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        startGame();
        return;
      }
      if (state.pendingConcept && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        dismissConcept();
        return;
      }
      if (state.screen !== "playing") return;
      switch (e.code) {
        case "ArrowUp":
        case "KeyW":
          e.preventDefault();
          adjustNeutronFlux(state, 5, callbacks);
          break;
        case "ArrowDown":
        case "KeyS":
          e.preventDefault();
          adjustNeutronFlux(state, -5, callbacks);
          break;
        case "ArrowRight":
        case "KeyD":
          e.preventDefault();
          cycleV3Coolant(state, 1, callbacks);
          break;
        case "ArrowLeft":
        case "KeyA":
          e.preventDefault();
          cycleV3Coolant(state, -1, callbacks);
          break;
        case "Digit1":
          toggleV1Breed(state, callbacks);
          break;
        case "Digit2":
          toggleV2Feed(state, callbacks);
          break;
        case "Digit3":
          cycleV3Coolant(state, 1, callbacks);
          break;
        case "Digit4":
        case "KeyF":
          triggerV4Flush(state, callbacks);
          break;
        case "KeyR":
          triggerFreezeDrainOrRestart(state, callbacks);
          break;
        case "KeyP":
        case "Space":
          e.preventDefault();
          state.paused = !state.paused;
          btnPause.textContent = state.paused ? "Resume" : "Pause";
          break;
        case "KeyM": {
          const muted = audio.toggleMute();
          btnMute.textContent = muted ? "Muted" : "Sound";
          break;
        }
      }
      syncHud();
    });
    let prevButtons = [];
    let padCooldown = 0;
    function pollGamepad(dt) {
      padCooldown = Math.max(0, padCooldown - dt);
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !prevButtons[idx];
      if (state.screen === "title" && (justPressed(0) || justPressed(9))) {
        startGame();
      } else if (state.pendingConcept && justPressed(0)) {
        dismissConcept();
      } else if (state.screen === "playing" && !state.pendingConcept) {
        if (padCooldown <= 0) {
          const axisY = pad.axes[1] ?? 0;
          if (axisY < -0.5 || pressed(12)) {
            adjustNeutronFlux(state, 5, callbacks);
            padCooldown = 0.16;
          } else if (axisY > 0.5 || pressed(13)) {
            adjustNeutronFlux(state, -5, callbacks);
            padCooldown = 0.16;
          }
        }
        if (justPressed(0)) cycleV3Coolant(state, 1, callbacks);
        if (justPressed(1)) triggerV4Flush(state, callbacks);
        if (justPressed(2)) toggleV1Breed(state, callbacks);
        if (justPressed(3)) toggleV2Feed(state, callbacks);
      }
      prevButtons = pad.buttons.map((b) => b.pressed);
    }
    function syncHud() {
      const modalOpen = state.screen === "title" || conceptModal.classList.contains("open") || glossaryModal.classList.contains("open") || stageModal.classList.contains("open");
      hudLayer.classList.toggle("hud-hidden", modalOpen);
      const cfg = STAGES[state.stageIndex];
      stageBadge.textContent = cfg.badge;
      stageTitle.textContent = cfg.title;
      stageGoal.textContent = `${cfg.goalText} (${Math.round(state.stageProgress * 100)}%)`;
      const temp = Math.round(state.coreTemp);
      valTemp.textContent = `${temp}\xB0C`;
      const tempPct = Math.max(0, Math.min(100, (state.coreTemp - 300) / 620 * 100));
      barTemp.style.width = `${tempPct}%`;
      barTemp.style.backgroundColor = temp > 820 ? "#ff4f64" : temp > 740 ? "#ff8b38" : "#ffb338";
      chipTemp.className = `gauge-chip ${temp > 820 ? "danger" : temp > 750 ? "warn" : ""}`;
      const mw = Math.round(state.electricMW);
      valPower.textContent = `${mw} / ${state.targetMW} MW`;
      const mwPct = Math.max(0, Math.min(100, state.electricMW / 80 * 100));
      barPower.style.width = `${mwPct}%`;
      const inBand = Math.abs(state.electricMW - state.targetMW) <= cfg.toleranceMW;
      barPower.style.backgroundColor = inBand ? "#46f09f" : "#26e8d5";
      chipPower.className = `gauge-chip ${inBand ? "" : "warn"}`;
      const fuel = Math.round(state.u233Fuel);
      valFuel.textContent = `${fuel}%`;
      barFuel.style.width = `${fuel}%`;
      barFuel.style.backgroundColor = fuel < 30 ? "#ff4f64" : "#ffd166";
      chipFuel.className = `gauge-chip ${fuel < 30 ? "danger" : fuel < 48 ? "warn" : ""}`;
      const scale = Math.round(state.pipeScale);
      const corr = Math.round(state.corrosion);
      valScale.textContent = `${scale}% / ${corr}%`;
      barScale.style.width = `${Math.max(scale, corr)}%`;
      barScale.style.backgroundColor = scale > 45 || corr > 55 ? "#ff4f64" : "#ff9838";
      chipScale.className = `gauge-chip ${scale > 50 || corr > 60 ? "danger" : scale > 28 ? "warn" : ""}`;
      valFlux.textContent = `${Math.round(state.neutronFlux)}%`;
      btnV1.disabled = !cfg.enableBreeding;
      btnV1.className = `valve-btn ${state.v1BreedOpen ? "active-teal" : ""}`;
      subV1.textContent = state.v1BreedOpen ? "OPEN" : "SHUT";
      btnV2.disabled = !cfg.enableBreeding;
      btnV2.className = `valve-btn ${state.v2FeedOpen ? "active-amber" : ""}`;
      subV2.textContent = state.v2FeedOpen ? "OPEN" : "SHUT";
      const tutStep = state.stageIndex === 0 && !state.tutorialDone ? TUTORIAL_STEPS[state.tutorialStep] : null;
      btnV3.className = `valve-btn ${state.v3CoolantLevel > 0 ? "active-teal" : "danger-btn"} ${tutStep?.highlightTarget === "v3" ? "pulse-highlight" : ""}`;
      subV3.textContent = COOLANT_LABELS2[state.v3CoolantLevel] ?? "33%";
      btnV4.disabled = !cfg.enableScale || state.v4FlushActive || state.v4FlushCooldown > 0;
      btnV4.className = `valve-btn ${state.v4FlushActive ? "active-teal" : state.pipeScale > 25 && cfg.enableScale ? "active-amber pulse-highlight" : ""}`;
      subV4.textContent = state.v4FlushActive ? "FLUSHING" : state.v4FlushCooldown > 0 ? `${Math.ceil(state.v4FlushCooldown)}s` : "READY";
      if (state.drained) {
        const ready = state.drainTankTemp <= 520;
        lblDrain.textContent = ready ? "Pump Up" : "Cooling";
        subDrain.textContent = `${Math.round(state.drainTankTemp)}\xB0C`;
        btnDrain.className = `valve-btn ${ready ? "active-teal pulse-highlight" : "active-amber"}`;
      } else {
        lblDrain.textContent = "Drain Test";
        subDrain.textContent = state.freezePlugMelt > 5 ? `MELT ${Math.round(state.freezePlugMelt)}%` : "SOLID";
        btnDrain.className = "valve-btn danger-btn";
      }
      btnFluxUp.style.boxShadow = tutStep?.highlightTarget === "flux" ? "0 0 14px rgba(255, 179, 56, 0.85)" : "";
      if (state.screen === "playing" && tutStep && !state.pendingConcept) {
        tutStepTag.textContent = tutStep.badge;
        tutCopy.innerHTML = tutStep.text;
        tutorialBanner.classList.add("visible");
      } else {
        tutorialBanner.classList.remove("visible");
      }
      if (state.screen === "gameover" && !stageModal.classList.contains("open")) {
        showGameOverModal();
      }
    }
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    renderer.resize();
    await document.fonts.ready;
    syncHud();
    let lastTs = performance.now();
    let hudAccum = 0;
    function tick(ts) {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - lastTs) / 1e3));
      lastTs = ts;
      pollGamepad(dt);
      stepSimulation(state, dt, callbacks);
      audio.updateReactorHum(state.electricMW, state.drained);
      renderer.render(state, dt);
      hudAccum += dt;
      if (hudAccum >= 0.08) {
        hudAccum = 0;
        syncHud();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    window.game = {
      get state() {
        return {
          screen: state.screen,
          score: state.score,
          lives: state.lives,
          stage: state.stageIndex + 1,
          coreTemp: Math.round(state.coreTemp),
          electricMW: Math.round(state.electricMW),
          drained: state.drained,
          player: {
            neutronFlux: state.neutronFlux,
            v1BreedOpen: state.v1BreedOpen,
            v2FeedOpen: state.v2FeedOpen,
            v3CoolantLevel: state.v3CoolantLevel,
            pipeScale: Math.round(state.pipeScale)
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(state, dt, callbacks);
        }
        renderer.render(state, 0.016);
        syncHud();
      },
      pause() {
        state.paused = true;
        btnPause.textContent = "Resume";
      },
      resume() {
        state.paused = false;
        btnPause.textContent = "Pause";
      },
      start() {
        startGame();
      },
      triggerConcept(id) {
        triggerConcept(state, id, callbacks);
        syncHud();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgUmVhY3RvckF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBodW1Pc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0aG9yaXVtX2NvcmVfcm91dGVyX211dGUnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9yZWFjdG9yX2FtYmllbnQubXAzJyxcbiAgICAgICAgdmFsdmU6ICdhc3NldHMvYXVkaW8vdmFsdmVfdHVybi53YXYnLFxuICAgICAgICB1aTogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgICBhbGVydDogJ2Fzc2V0cy9hdWRpby9hbGVydF9jaGltZS53YXYnLFxuICAgICAgICBkcmFpbjogJ2Fzc2V0cy9hdWRpby9mcmVlemVfZHJhaW4ud2F2JyxcbiAgICAgICAgZmx1c2g6ICdhc3NldHMvYXVkaW8vZmx1c2hfY3ljbGUud2F2JyxcbiAgICAgICAgYnJlZWQ6ICdhc3NldHMvYXVkaW8vYnJlZWRfY29tcGxldGUud2F2JyxcbiAgICAgICAgc3RhZ2U6ICdhc3NldHMvYXVkaW8vbGV2ZWxfY29tcGxldGUud2F2J1xuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3Mgb3IgcmVzdHJpY3RlZCBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICB0aGlzLmluaXRTdWJ0bGVSZWFjdG9ySHVtKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gdW5sb2NrIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdFN1YnRsZVJlYWN0b3JIdW0oKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuYXVkaW8uYmdtR2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMuaHVtT3NjKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDY0O1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gMC4wMTU7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KCk7XG4gICAgICB0aGlzLmh1bU9zYyA9IG9zYztcbiAgICAgIHRoaXMuaHVtR2FpbiA9IGdhaW47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgV2ViQXVkaW8gbm9kZSBpc3N1ZXNcbiAgICB9XG4gIH1cblxuICB1cGRhdGVSZWFjdG9ySHVtKGVsZWN0cmljTVc6IG51bWJlciwgZHJhaW5lZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy5odW1Pc2MgfHwgIXRoaXMuaHVtR2FpbiB8fCAhdGhpcy5hdWRpby5jb250ZXh0KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5hdWRpby5jb250ZXh0LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHRhcmdldEZyZXEgPSBkcmFpbmVkID8gNDQgOiA1OCArIE1hdGgubWluKDcwLCBlbGVjdHJpY01XKSAqIDAuNjU7XG4gICAgY29uc3QgdGFyZ2V0R2FpbiA9IGRyYWluZWQgPyAwLjAwNSA6IDAuMDEyICsgTWF0aC5taW4oNzAsIGVsZWN0cmljTVcpICogMC4wMDAzNTtcbiAgICB0aGlzLmh1bU9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEZyZXEsIG5vdywgMC4xNSk7XG4gICAgdGhpcy5odW1HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEdhaW4sIG5vdywgMC4xNSk7XG4gIH1cblxuICBwbGF5U2Z4KG5hbWU6ICd2YWx2ZScgfCAnYWxlcnQnIHwgJ2RyYWluJyB8ICdmbHVzaCcgfCAnYnJlZWQnIHwgJ3N0YWdlJyB8ICd1aScpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KG5hbWUsIHsgaml0dGVyOiAwLjA0IH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9ycyBiZWZvcmUgdW5sb2NrXG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENvbmNlcHRDYXJkLCBDb25jZXB0SWQsIEdsb3NzYXJ5RW50cnksIFN0YWdlQ29uZmlnLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfQ0FSRFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRDYXJkPiA9IHtcbiAgYXRtb3NwaGVyaWM6IHtcbiAgICBpZDogJ2F0bW9zcGhlcmljJyxcbiAgICBraWNrZXI6ICdDT05DRVBUIDEgXHUyMDIyIEFUTU9TUEhFUklDIFBSRVNTVVJFJyxcbiAgICB0aXRsZTogJ0xpcXVpZCBTYWx0IGF0IDEuMCBhdG0gUHJlc3N1cmUnLFxuICAgIHBsYWluOlxuICAgICAgJ1RyYWRpdGlvbmFsIHJlYWN0b3JzIGJvaWwgd2F0ZXIgdW5kZXIgaHVnZSBwcmVzc3VyZVx1MjAxNGxpa2UgYSBnaWFudCBwcmVzc3VyZSBjb29rZXIuIEEgTW9sdGVuLVNhbHQgVGhvcml1bSBSZWFjdG9yIGRpc3NvbHZlcyBudWNsZWFyIGZ1ZWwgaW4gbGlxdWlkIGZsdW9yaWRlIHNhbHQgdGhhdCBzdGF5cyBsaXF1aWQgYXQgbm9ybWFsIHJvb20gcHJlc3N1cmUgKDEuMCBhdG0pLCBzbyBpdCBjYW5ub3QgaGF2ZSBhIGhpZ2gtcHJlc3N1cmUgc3RlYW0gZXhwbG9zaW9uLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1JlYWwgbnVjbGVhciBlbmdpbmVlcnMgZGVzaWduIG1vbHRlbi1zYWx0IGxvb3BzIHdpdGggdGhpbi13YWxsZWQsIGxvdy1wcmVzc3VyZSB2ZXNzZWxzIGluc3RlYWQgb2YgdGhpY2sgaGlnaC1wcmVzc3VyZSBzdGVlbCBkb21lcywgbWFraW5nIHBsYW50cyBzaW1wbGVyIGFuZCBpbmhlcmVudGx5IHNhZmVyLicsXG4gICAgYWN0aW9uOlxuICAgICAgJ1VzZSB0aGUgKyBOZXV0cm9uIEZsdXggYnV0dG9uIChvciBVcC9XIGtleSkgdG8gd2FybSB0aGUgbGlxdWlkIHNhbHQgY29yZSB0b3dhcmQgNjUwXHUwMEIwQyBhbmQgc3RhcnQgZ2VuZXJhdGluZyBjbGVhbiBoZWF0LidcbiAgfSxcbiAgbnRjOiB7XG4gICAgaWQ6ICdudGMnLFxuICAgIGtpY2tlcjogJ0NPTkNFUFQgMiBcdTIwMjIgUEFTU0lWRSBQSFlTSUNTIFNBRkVUWScsXG4gICAgdGl0bGU6ICdOZWdhdGl2ZSBUZW1wZXJhdHVyZSBDb2VmZmljaWVudCAoTlRDKScsXG4gICAgcGxhaW46XG4gICAgICAnTm90aWNlIGhvdyB0aGUgbW9sdGVuIHNhbHQgZXhwYW5kcyBhcyBpdCBnZXRzIGhvdHRlciEgV2hlbiBsaXF1aWQgZnVlbCBleHBhbmRzLCBpdHMgYXRvbXMgbW92ZSBmYXJ0aGVyIGFwYXJ0LCBtYWtpbmcgaXQgaGFyZGVyIGZvciBuZXV0cm9ucyB0byBzcGxpdCB0aGVtLiBUaGF0IG1lYW5zIG92ZXJoZWF0aW5nIGF1dG9tYXRpY2FsbHkgc2xvd3MgZG93biBmaXNzaW9uXHUyMDE0bGlrZSBhIGJ1aWx0LWluIHRoZXJtb3N0YXQgbWFkZSBvZiBwaHlzaWNzLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0VuZ2luZWVycyBjYWxsIHRoaXMgYSBcIk5lZ2F0aXZlIFRlbXBlcmF0dXJlIENvZWZmaWNpZW50IG9mIFJlYWN0aXZpdHkuXCIgRXZlbiBpZiBldmVyeSBjb21wdXRlciBzaHV0IG9mZiwgdGhlIGxhd3Mgb2YgcGh5c2ljcyBuYXR1cmFsbHkgcHVzaCB0aGUgcmVhY3RvciBiYWNrIHRvd2FyZCBhIHN0ZWFkeSB0ZW1wZXJhdHVyZS4nLFxuICAgIGFjdGlvbjpcbiAgICAgICdCYWxhbmNlIE5ldXRyb24gRmx1eCB3aXRoIENvb2xhbnQgVmFsdmUgVjMgdG8ga2VlcCBDb3JlIFRlbXAgaW4gdGhlIGdsb3dpbmcgNjIwXHUwMEIwQ1x1MjAxMzc0MFx1MDBCMEMgc3dlZXQgc3BvdC4nXG4gIH0sXG4gIGJyZWVkaW5nOiB7XG4gICAgaWQ6ICdicmVlZGluZycsXG4gICAga2lja2VyOiAnQ09OQ0VQVCAzIFx1MjAyMiBGVUVMIEJSRUVESU5HIExPT1AnLFxuICAgIHRpdGxlOiAnQnJlZWRpbmcgVGhvcml1bS0yMzIgaW50byBVcmFuaXVtLTIzMycsXG4gICAgcGxhaW46XG4gICAgICAnVGhvcml1bS0yMzIgaXMgYWJ1bmRhbnQgaW4gRWFydGhcdTIwMTlzIGNydXN0LCBidXQgaXQgY2Fubm90IHNwbGl0IG9uIGl0cyBvd24uIFdoZW4geW91IHJvdXRlIFRob3JpdW0gc2FsdCBwYXN0IHRoZSByZWFjdG9yIGNvcmUsIGl0IGNhdGNoZXMgc3RyYXkgbmV1dHJvbnMgYW5kIHRyYW5zZm9ybXMgaW50byBVcmFuaXVtLTIzM1x1MjAxNGZyZXNoIGZ1ZWwgdGhhdCBrZWVwcyB0aGUgcmVhY3RvciBydW5uaW5nIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0EgdGhvcml1bSBicmVlZGVyIGxvb3AgY2FuIGV4dHJhY3Qgb3ZlciAxMDBcdTAwRDcgbW9yZSBlbmVyZ3kgZnJvbSB0aGUgc2FtZSBhbW91bnQgb2YgbWluZWQgcm9jayB0aGFuIGEgY29udmVudGlvbmFsIG9uY2UtdGhyb3VnaCByZWFjdG9yLCB3aGlsZSBwcm9kdWNpbmcgZmFyIGxlc3MgbG9uZy1saXZlZCByYWRpb2FjdGl2ZSB3YXN0ZS4nLFxuICAgIGFjdGlvbjpcbiAgICAgICdPcGVuIFZhbHZlIFYxIChCcmVlZCkgdG8gY2lyY3VsYXRlIFRob3JpdW0tMjMyIHRocm91Z2ggdGhlIG5ldXRyb24gem9uZSwgdGhlbiBvcGVuIFZhbHZlIFYyIChGZWVkKSB0byBwdW1wIGZyZXNoIFUtMjMzIGludG8gdGhlIGNvcmUuJ1xuICB9LFxuICBzY2FsZV9mbHVzaDoge1xuICAgIGlkOiAnc2NhbGVfZmx1c2gnLFxuICAgIGtpY2tlcjogJ0NPTkNFUFQgNCBcdTIwMjIgT05MSU5FIE1BSU5URU5BTkNFJyxcbiAgICB0aXRsZTogJ1BpcGUgU2NhbGUgJiBDaGVtaWNhbCBGbHVzaCBDeWNsZXMnLFxuICAgIHBsYWluOlxuICAgICAgJ0FzIG51Y2xlYXIgZnVlbCBzcGxpdHMsIGxlZnRvdmVyIGZpc3Npb24gYXRvbXMgYW5kIG1pbmVyYWxzIGNhbiBzdGljayB0byBwaXBlIHdhbGxzIGxpa2UgbWluZXJhbCBzY2FsZSBpbnNpZGUgYSBrZXR0bGUuIFNjYWxlIG5hcnJvd3MgdGhlIHBpcGVzIGFuZCBibG9ja3MgY29vbGluZywgd2hpbGUgaG90IHNhbHQgc2xvd2x5IGNhdXNlcyBjb3Jyb3Npb24uJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnQmVjYXVzZSB0aGUgZnVlbCBpcyBsaXF1aWQsIG1vbHRlbi1zYWx0IGVuZ2luZWVycyBjYW4gY2hlbWljYWxseSBjbGVhbiBhbmQgZmlsdGVyIHRoZSBzYWx0IHdoaWxlIHRoZSByZWFjdG9yIGlzIHN0aWxsIHJ1bm5pbmdcdTIwMTRyZW1vdmluZyB3YXN0ZSBnYXNlcyBhbmQga2VlcGluZyBwaXBlcyBjbGVhbiB3aXRob3V0IHNodXR0aW5nIGRvd24uJyxcbiAgICBhY3Rpb246XG4gICAgICAnV2F0Y2ggdGhlIFNjYWxlL0NvcnIgZ2F1Z2UuIFRhcCBWYWx2ZSBWNCAoRmx1c2gpIG9yIHByZXNzIEYgdG8gc2VuZCBhIHRlYWwgY2xlYW5pbmcgd2F2ZSB0aHJvdWdoIHRoZSBwaXBlcyB3aGVuZXZlciBzY2FsZSBjbGltYnMgYWJvdmUgMjUlLidcbiAgfSxcbiAgZnJlZXplX3BsdWc6IHtcbiAgICBpZDogJ2ZyZWV6ZV9wbHVnJyxcbiAgICBraWNrZXI6ICdDT05DRVBUIDUgXHUyMDIyIFBBU1NJVkUgRU1FUkdFTkNZIERSQUlOJyxcbiAgICB0aXRsZTogJ1RoZSBNZWx0aW5nIEZyZWV6ZSBQbHVnJyxcbiAgICBwbGFpbjpcbiAgICAgICdBdCB0aGUgYm90dG9tIG9mIHRoZSBjb3JlIHNpdHMgYSBzbWFsbCBwbHVnIG9mIGZyb3plbiBzYWx0IGtlcHQgc29saWQgYnkgYSBjb29saW5nIGZhbi4gSWYgdGhlIHJlYWN0b3IgZ2V0cyB0b28gaG90ICg+ODUwXHUwMEIwQykgb3IgcG93ZXIgZmFpbHMsIHRoZSBwbHVnIG1lbHRzIGF1dG9tYXRpY2FsbHkgYW5kIGdyYXZpdHkgZHJhaW5zIHRoZSBnbG93aW5nIGZ1ZWwgaW50byBhIHdpZGUgY29vbGluZyB0YW5rIGJlbG93XHUyMDE0emVybyBlbGVjdHJpY2l0eSBvciBodW1hbiBhY3Rpb24gbmVlZGVkIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1RoaXMgXCJ3YWxrLWF3YXkgc2FmZVwiIGRyYWluIHRhbmsgc3ByZWFkcyB0aGUgZnVlbCB0aGluIHNvIGl0IGNvb2xzIG5hdHVyYWxseSBieSBhaXIgYW5kIHNvbGlkaWZpZXMgc2FmZWx5IGludG8gc3RhYmxlIHNhbHQgYmxvY2tzIHRoYXQgY2Fubm90IGxlYWsuJyxcbiAgICBhY3Rpb246XG4gICAgICAnT25jZSB0aGUgRHJhaW4gVGFuayBjb29scyBiZWxvdyA1MDBcdTAwQjBDLCB0YXAgUHVtcCBSZXN0YXJ0IChvciBwcmVzcyBSKSB0byBsaWZ0IHRoZSBzYWx0IGJhY2sgaW50byB0aGUgY29yZSBhbmQgcmVzdW1lIGNsZWFuIHBvd2VyLidcbiAgfSxcbiAgZ3JpZF9iYWxhbmNlOiB7XG4gICAgaWQ6ICdncmlkX2JhbGFuY2UnLFxuICAgIGtpY2tlcjogJ0NPTkNFUFQgNiBcdTIwMjIgWkVSTy1DQVJCT04gR1JJRCcsXG4gICAgdGl0bGU6ICdNYXRjaGluZyBSZWFsLVRpbWUgQ2l0eSBEZW1hbmQnLFxuICAgIHBsYWluOlxuICAgICAgJ0NpdGllcyB1c2UgbW9yZSBlbGVjdHJpY2l0eSBpbiB0aGUgbW9ybmluZyBhbmQgZXZlbmluZywgYW5kIGxlc3MgYXQgbWlkZGF5IHdoZW4gcm9vZnRvcCBzb2xhciBwYW5lbHMgcGVhay4gQSBmbGV4aWJsZSBtb2x0ZW4tc2FsdCByZWFjdG9yIGFkanVzdHMgaXRzIGhlYXQgb3V0cHV0IHNtb290aGx5IHRvIGtlZXAgdGhlIGxpZ2h0cyBvbiAyNC83IHdpdGggemVybyBjYXJib24gZW1pc3Npb25zLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0dyaWQgb3BlcmF0b3JzIHBhaXIgbnVjbGVhciBiYXNlbG9hZCBhbmQgbG9hZC1mb2xsb3dpbmcgcGxhbnRzIHdpdGggd2luZCBhbmQgc29sYXIgdG8gYnVpbGQgYSByZWxpYWJsZSwgMTAwJSBjbGVhbiBlbGVjdHJpY2l0eSBncmlkLicsXG4gICAgYWN0aW9uOlxuICAgICAgJ1RyYWNrIHRoZSBsaXZlIEdyaWQgRGVtYW5kIHRhcmdldCAoTVcpIG9uIHRoZSBQb3dlciBnYXVnZSwga2VlcCBVLTIzMyBmdWVsZWQsIGFuZCBmbHVzaCBzY2FsZSBiZWZvcmUgaXQgYmxvY2tzIHlvdXIgY29vbGFudCBsb29wISdcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAnc3RlcC1mbHV4JyxcbiAgICBiYWRnZTogJ1NURVAgMS80JyxcbiAgICB0ZXh0OiAnVGFwIDxzdHJvbmc+KyBOZXV0cm9uIEZsdXg8L3N0cm9uZz4gKHRvIDUwJSspIHRvIHN0YXJ0IGZpc3Npb24gYW5kIGhlYXQgdGhlIDEuMCBhdG0gbW9sdGVuLXNhbHQgY29yZS4nLFxuICAgIGhpZ2hsaWdodFRhcmdldDogJ2ZsdXgnXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0ZXAtY29vbGFudCcsXG4gICAgYmFkZ2U6ICdTVEVQIDIvNCcsXG4gICAgdGV4dDogJ1RhcCA8c3Ryb25nPlYzIENvb2w8L3N0cm9uZz4gKG9yIGNsaWNrIHRoZSByaWdodCB0ZWFsIHZhbHZlKSB0byBzZXQgQ29vbGFudCBGbG93IHRvIDxzdHJvbmc+NjYlPC9zdHJvbmc+IGFuZCBzcGluIHRoZSB0dXJiaW5lLicsXG4gICAgaGlnaGxpZ2h0VGFyZ2V0OiAndjMnXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0ZXAtc3RlYWR5JyxcbiAgICBiYWRnZTogJ1NURVAgMy80JyxcbiAgICB0ZXh0OiAnSG9sZCBlbGVjdHJpY2FsIHBvd2VyIG5lYXIgPHN0cm9uZz40MCBNVzwvc3Ryb25nPiAoQ29yZSBUZW1wIDYyMFx1MjAxMzc0MFx1MDBCMEMpLiBXYXRjaCBzYWx0IGV4cGFuZCBpZiBpdCBnZXRzIGhvdCEnLFxuICAgIGhpZ2hsaWdodFRhcmdldDogJ2NvcmUnXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0ZXAtZG9uZScsXG4gICAgYmFkZ2U6ICdTVEVQIDQvNCcsXG4gICAgdGV4dDogJ0dyZWF0IGNvbnRyb2whIEtlZXAgc3RlYWR5IHplcm8tY2FyYm9uIG91dHB1dCB0byBmaW5pc2ggeW91ciBvcmllbnRhdGlvbiBzaGlmdC4nLFxuICAgIGhpZ2hsaWdodFRhcmdldDogbnVsbFxuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgU1RBR0VTOiBTdGFnZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgYmFkZ2U6ICdTVEFHRSAxJyxcbiAgICB0aXRsZTogJ1N0YXJ0IHRoZSBTYWx0IExvb3AnLFxuICAgIGdvYWxUZXh0OiAnR2VuZXJhdGUgfjQwIE1XIHN0ZWFkeSBjbGVhbiBwb3dlcicsXG4gICAgdGFyZ2V0TVc6IDQwLFxuICAgIHRvbGVyYW5jZU1XOiAxMSxcbiAgICByZXF1aXJlZFN0ZWFkeVNlY29uZHM6IDEwLFxuICAgIGVuYWJsZUJyZWVkaW5nOiBmYWxzZSxcbiAgICBlbmFibGVTY2FsZTogZmFsc2UsXG4gICAgZHluYW1pY0RlbWFuZDogZmFsc2UsXG4gICAgaW50cm9Db25jZXB0OiAnYXRtb3NwaGVyaWMnLFxuICAgIGNvbXBsZXRlVGl0bGU6ICdPcmllbnRhdGlvbiBTaGlmdCBDb21wbGV0ZSEnLFxuICAgIGNvbXBsZXRlU3VtbWFyeTpcbiAgICAgICdZb3Ugc3RhcnRlZCBhbiBhdG1vc3BoZXJpYy1wcmVzc3VyZSBtb2x0ZW4tc2FsdCBsb29wIGFuZCBnZW5lcmF0ZWQgc3RlYWR5IHplcm8tY2FyYm9uIGVsZWN0cmljaXR5IHdoaWxlIHdhdGNoaW5nIHRoZXJtYWwgZXhwYW5zaW9uIGtlZXAgcmVhY3Rpdml0eSBzdGFibGUuJ1xuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgYmFkZ2U6ICdTVEFHRSAyJyxcbiAgICB0aXRsZTogJ1Rob3JpdW0gRnVlbCBCcmVlZGVyJyxcbiAgICBnb2FsVGV4dDogJ0JyZWVkIFUtMjMzIChWMStWMikgJiBob2xkIH40OCBNVycsXG4gICAgdGFyZ2V0TVc6IDQ4LFxuICAgIHRvbGVyYW5jZU1XOiAxMSxcbiAgICByZXF1aXJlZFN0ZWFkeVNlY29uZHM6IDE2LFxuICAgIGVuYWJsZUJyZWVkaW5nOiB0cnVlLFxuICAgIGVuYWJsZVNjYWxlOiBmYWxzZSxcbiAgICBkeW5hbWljRGVtYW5kOiBmYWxzZSxcbiAgICBpbnRyb0NvbmNlcHQ6ICdicmVlZGluZycsXG4gICAgY29tcGxldGVUaXRsZTogJ0Z1ZWwgQnJlZWRpbmcgTWFzdGVyZWQhJyxcbiAgICBjb21wbGV0ZVN1bW1hcnk6XG4gICAgICAnQnkgcm91dGluZyBUaG9yaXVtLTIzMiB0aHJvdWdoIHRoZSBuZXV0cm9uIGZsdXggem9uZSBhbmQgZmVlZGluZyBmcmVzaGx5IGJyZWQgVS0yMzMgYmFjayBpbnRvIHRoZSBjb3JlLCB5b3Ugc3VzdGFpbmVkIGNsZWFuIHBvd2VyIHdpdGggbWluaW1hbCBudWNsZWFyIHdhc3RlLidcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIGJhZGdlOiAnU1RBR0UgMycsXG4gICAgdGl0bGU6ICdTY2FsZSBGbHVzaCAmIFBhc3NpdmUgU2FmZXR5JyxcbiAgICBnb2FsVGV4dDogJ0ZsdXNoIHNjYWxlIChWNCkgJiBob2xkIH41MiBNVycsXG4gICAgdGFyZ2V0TVc6IDUyLFxuICAgIHRvbGVyYW5jZU1XOiAxMixcbiAgICByZXF1aXJlZFN0ZWFkeVNlY29uZHM6IDIwLFxuICAgIGVuYWJsZUJyZWVkaW5nOiB0cnVlLFxuICAgIGVuYWJsZVNjYWxlOiB0cnVlLFxuICAgIGR5bmFtaWNEZW1hbmQ6IGZhbHNlLFxuICAgIGludHJvQ29uY2VwdDogJ3NjYWxlX2ZsdXNoJyxcbiAgICBjb21wbGV0ZVRpdGxlOiAnTWFpbnRlbmFuY2UgU2hpZnQgQ2xlYXJlZCEnLFxuICAgIGNvbXBsZXRlU3VtbWFyeTpcbiAgICAgICdZb3Uga2VwdCB0aGUgaGVhdC1leGNoYW5nZXIgcGlwZXMgY2xlYW4gd2l0aCBvbmxpbmUgY2hlbWljYWwgZmx1c2hlcyBhbmQgbWFuYWdlZCBjb3Jyb3Npb24gd2hpbGUgZGVsaXZlcmluZyBzdGVhZHkgemVyby1jYXJib24gcG93ZXIuJ1xuICB9LFxuICB7XG4gICAgaW5kZXg6IDMsXG4gICAgYmFkZ2U6ICdTVEFHRSA0JyxcbiAgICB0aXRsZTogJ0NpdHkgR3JpZCBTYW5kYm94JyxcbiAgICBnb2FsVGV4dDogJ01hdGNoIGxpdmUgQ2l0eSBEZW1hbmQgJiBtaW5pbWl6ZSB3YXN0ZScsXG4gICAgdGFyZ2V0TVc6IDQ2LFxuICAgIHRvbGVyYW5jZU1XOiAxMyxcbiAgICByZXF1aXJlZFN0ZWFkeVNlY29uZHM6IDMwLFxuICAgIGVuYWJsZUJyZWVkaW5nOiB0cnVlLFxuICAgIGVuYWJsZVNjYWxlOiB0cnVlLFxuICAgIGR5bmFtaWNEZW1hbmQ6IHRydWUsXG4gICAgaW50cm9Db25jZXB0OiAnZ3JpZF9iYWxhbmNlJyxcbiAgICBjb21wbGV0ZVRpdGxlOiAnTWFzdGVyIE51Y2xlYXIgRGVzaWduIEVuZ2luZWVyIScsXG4gICAgY29tcGxldGVTdW1tYXJ5OlxuICAgICAgJ1lvdSBiYWxhbmNlZCBhIGR5bmFtaWMgY2l0eSBncmlkIHdpdGggemVyby1jYXJib24gbW9sdGVuLXNhbHQgcG93ZXIsIGJyZWQgeW91ciBvd24gVS0yMzMgZnVlbCwgYW5kIGtlcHQgY29ycm9zaW9uIGFuZCB3YXN0ZSBuZWFyIHplcm8hJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfRU5UUklFUzogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgdGVybTogJ01vbHRlbi1TYWx0IFJlYWN0b3IgKE1TUiknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBudWNsZWFyIHJlYWN0b3Igd2hlcmUgZnVlbCBpcyBkaXNzb2x2ZWQgZGlyZWN0bHkgaW5zaWRlIGhvdCBsaXF1aWQgZmx1b3JpZGUgc2FsdCBhdCBub3JtYWwgYXRtb3NwaGVyaWMgcHJlc3N1cmUgKDEuMCBhdG0pIGluc3RlYWQgb2Ygc29saWQgbWV0YWwgcm9kcyB1bmRlciBoaWdoIHdhdGVyIHByZXNzdXJlLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdOZWdhdGl2ZSBUZW1wZXJhdHVyZSBDb2VmZmljaWVudCAoTlRDKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIG5hdHVyYWwgcGh5c2ljcyBzYWZldHkgYnJha2U6IHdoZW4gbGlxdWlkIGZ1ZWwgZ2V0cyBob3R0ZXIsIGl0IGV4cGFuZHMgYW5kIGJlY29tZXMgbGVzcyBkZW5zZSwgd2hpY2ggYXV0b21hdGljYWxseSBzbG93cyBkb3duIG51Y2xlYXIgZmlzc2lvbi4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGFzc2l2ZSBGcmVlemUgUGx1ZycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIGZyb3plbiBwbHVnIG9mIHNhbHQgYmVsb3cgdGhlIGNvcmUuIElmIHRoZSByZWFjdG9yIG92ZXJoZWF0cyBhYm92ZSA4NTBcdTAwQjBDLCB0aGUgcGx1ZyBtZWx0cyBvbiBpdHMgb3duIGFuZCBncmF2aXR5IGRyYWlucyB0aGUgZnVlbCBpbnRvIGEgcGFzc2l2ZWx5IGNvb2xlZCBzYWZldHkgdGFuay4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVGhvcml1bS0yMzIgXHUyMTkyIFVyYW5pdW0tMjMzIEJyZWVkaW5nJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0FidW5kYW50IFRob3JpdW0tMjMyIGFic29yYnMgc3RyYXkgbmV1dHJvbnMgYXJvdW5kIHRoZSBjb3JlIGFuZCB0cmFuc2Zvcm1zIGludG8gVXJhbml1bS0yMzMsIGNyZWF0aW5nIG5ldyBjbGVhbiBmdWVsIHdoaWxlIGxlYXZpbmcgZmFyIGxlc3MgbG9uZy1saXZlZCB3YXN0ZS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGlwZSBTY2FsZSAmIENoZW1pY2FsIEZsdXNoJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ01pbmVyYWwgYW5kIGZpc3Npb24tcHJvZHVjdCBidWlsZHVwIGluc2lkZSBwaXBlcyB0aGF0IHNsb3dzIGNvb2xhbnQgZmxvdy4gQW4gb25saW5lIGNoZW1pY2FsIGZsdXNoIGNsZWFucyB0aGUgc2FsdCBhbmQgc2NydWJzIHdhc3RlIHdpdGhvdXQgc2h1dHRpbmcgZG93biB0aGUgcGxhbnQuJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ1plcm8tQ2FyYm9uIEJhc2Vsb2FkIFBvd2VyJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1N0ZWFkeSwgd2VhdGhlci1pbmRlcGVuZGVudCBlbGVjdHJpY2l0eSBwcm9kdWNlZCB3aXRob3V0IGJ1cm5pbmcgZm9zc2lsIGZ1ZWxzIG9yIHJlbGVhc2luZyBjYXJib24gZGlveGlkZSAoQ09cdTIwODIpIGludG8gdGhlIGF0bW9zcGhlcmUuJ1xuICB9XG5dO1xuIiwgImltcG9ydCB7IFNUQUdFUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBIaXRab25lLCBSZWFjdG9yU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuLy8gTG9naWNhbCBibHVlcHJpbnQgY29vcmRpbmF0ZSBzcGFjZTogMTAwMCB4IDU2MFxuY29uc3QgV09STERfVyA9IDEwMDA7XG5jb25zdCBXT1JMRF9IID0gNTYwO1xuXG5pbnRlcmZhY2UgUG9pbnQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuY29uc3QgQ09PTEFOVF9MQUJFTFMgPSBbJzAlJywgJzMzJScsICc2NiUnLCAnMTAwJSddO1xuXG5leHBvcnQgY2xhc3MgU2NoZW1hdGljUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgc2NhbGUgPSAxO1xuICBwcml2YXRlIG9mZnNldFggPSAwO1xuICBwcml2YXRlIG9mZnNldFkgPSAwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuICBwcml2YXRlIHR1cmJpbmVBbmdsZSA9IDA7XG5cbiAgLy8gSW50ZXJhY3RpdmUgaGl0IHpvbmVzIGluIGxvZ2ljYWwgYmx1ZXByaW50IGNvb3JkaW5hdGVzXG4gIHB1YmxpYyByZWFkb25seSBoaXRab25lczogSGl0Wm9uZVtdID0gW1xuICAgIHsgaWQ6ICd2MScsIHg6IDI1NSwgeTogMTcwLCByOiAzMCB9LFxuICAgIHsgaWQ6ICd2MicsIHg6IDM1NSwgeTogMzE1LCByOiAzMCB9LFxuICAgIHsgaWQ6ICd2MycsIHg6IDY4NSwgeTogMTY1LCByOiAzMiB9LFxuICAgIHsgaWQ6ICd2NCcsIHg6IDY4NSwgeTogMzY1LCByOiAzMCB9LFxuICAgIHsgaWQ6ICdjb3JlJywgeDogNTAwLCB5OiAyNDUsIHI6IDc4IH0sXG4gICAgeyBpZDogJ2RyYWluJywgeDogNTAwLCB5OiA0NTgsIHI6IDYyIH1cbiAgXTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgcmVjdC53aWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDI0MCwgcmVjdC5oZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh3ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaCAqIHRoaXMuZHByKTtcblxuICAgIC8vIFJlc2VydmUgc2FmZSB2ZXJ0aWNhbCBiYW5kcyBmb3IgdG9wIHRlbGVtZXRyeSBIVUQsIHR1dG9yaWFsIHN0cmlwLCBhbmQgYm90dG9tIGNvbnRyb2wgZG9ja1xuICAgIGNvbnN0IGlzTmFycm93ID0gdyA8IDU2MDtcbiAgICBjb25zdCB0b3BQYWQgPSBpc05hcnJvdyA/IDE0NCA6IDEwNjtcbiAgICBjb25zdCBib3R0b21QYWQgPSBpc05hcnJvdyA/IDExNCA6IDg0O1xuICAgIGNvbnN0IHNpZGVQYWQgPSBpc05hcnJvdyA/IDEwIDogMjQ7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHcgLSBzaWRlUGFkICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wUGFkIC0gYm90dG9tUGFkKTtcblxuICAgIHRoaXMuc2NhbGUgPSBNYXRoLm1pbihhdmFpbFcgLyBXT1JMRF9XLCBhdmFpbEggLyBXT1JMRF9IKTtcbiAgICB0aGlzLm9mZnNldFggPSAodyAtIFdPUkxEX1cgKiB0aGlzLnNjYWxlKSAqIDAuNTtcbiAgICB0aGlzLm9mZnNldFkgPSB0b3BQYWQgKyAoYXZhaWxIIC0gV09STERfSCAqIHRoaXMuc2NhbGUpICogMC41O1xuICB9XG5cbiAgaGl0VGVzdChjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IEhpdFpvbmVbJ2lkJ10gfCBudWxsIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3Qgd3ggPSAoY2xpZW50WCAtIHJlY3QubGVmdCAtIHRoaXMub2Zmc2V0WCkgLyB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IHd5ID0gKGNsaWVudFkgLSByZWN0LnRvcCAtIHRoaXMub2Zmc2V0WSkgLyB0aGlzLnNjYWxlO1xuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLmhpdFpvbmVzKSB7XG4gICAgICBjb25zdCBkeCA9IHd4IC0gei54O1xuICAgICAgY29uc3QgZHkgPSB3eSAtIHoueTtcbiAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8PSAoei5yICsgOCkgKiAoei5yICsgOCkpIHtcbiAgICAgICAgcmV0dXJuIHouaWQ7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcmVuZGVyKHN0YXRlOiBSZWFjdG9yU3RhdGUsIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuICAgIHRoaXMudHVyYmluZUFuZ2xlICs9IGR0ICogKDAuNCArIChzdGF0ZS5lbGVjdHJpY01XIC8gNTApICogNi41KTtcblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IGNzc1cgPSB0aGlzLmNhbnZhcy53aWR0aCAvIHRoaXMuZHByO1xuICAgIGNvbnN0IGNzc0ggPSB0aGlzLmNhbnZhcy5oZWlnaHQgLyB0aGlzLmRwcjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyAxLiBEYXJrIEJsdWVwcmludCBFbmdpbmVlcmluZyBCYWNrZ3JvdW5kXG4gICAgdGhpcy5kcmF3Qmx1ZXByaW50QmFja2Ryb3AoY3R4LCBjc3NXLCBjc3NIKTtcblxuICAgIC8vIDIuIFRyYW5zZm9ybSBpbnRvIGxvZ2ljYWwgMTAwMHg1NjAgc2NoZW1hdGljIHNwYWNlXG4gICAgY3R4LnRyYW5zbGF0ZSh0aGlzLm9mZnNldFgsIHRoaXMub2Zmc2V0WSk7XG4gICAgY3R4LnNjYWxlKHRoaXMuc2NhbGUsIHRoaXMuc2NhbGUpO1xuXG4gICAgLy8gU3VidGxlIHNjaGVtYXRpYyBmcmFtZSAmIGxhYmVsc1xuICAgIHRoaXMuZHJhd1NjaGVtYXRpY0ZyYW1lKGN0eCwgc3RhdGUpO1xuXG4gICAgLy8gMy4gRHJhdyBQaXBpbmcgTG9vcHMgd2l0aCBBbmltYXRlZCBGbHVpZCBGbG93ICYgU2NhbGUgQ3J1c3RcbiAgICB0aGlzLmRyYXdBbGxQaXBlcyhjdHgsIHN0YXRlKTtcblxuICAgIC8vIDQuIERyYXcgQ29yZSBSZWFjdG9yIFZlc3NlbCAoQ2VudGVyKVxuICAgIHRoaXMuZHJhd1JlYWN0b3JDb3JlKGN0eCwgc3RhdGUpO1xuXG4gICAgLy8gNS4gRHJhdyBUaG9yaXVtLTIzMiBCcmVlZGVyIEJsYW5rZXQgJiBQcm9jZXNzaW5nIFVuaXQgKExlZnQpXG4gICAgdGhpcy5kcmF3QnJlZWRlclVuaXQoY3R4LCBzdGF0ZSk7XG5cbiAgICAvLyA2LiBEcmF3IEhlYXQgRXhjaGFuZ2VyICYgWmVyby1DYXJib24gVHVyYmluZSAoUmlnaHQpXG4gICAgdGhpcy5kcmF3SGVhdEV4Y2hhbmdlckFuZFR1cmJpbmUoY3R4LCBzdGF0ZSk7XG5cbiAgICAvLyA3LiBEcmF3IFBhc3NpdmUgRnJlZXplIFBsdWcgJiBFbWVyZ2VuY3kgRHJhaW4gVGFuayAoQm90dG9tKVxuICAgIHRoaXMuZHJhd0ZyZWV6ZVBsdWdBbmREcmFpblRhbmsoY3R4LCBzdGF0ZSk7XG5cbiAgICAvLyA4LiBEcmF3IEludGVyYWN0aXZlIFZhbHZlcyAoVjEsIFYyLCBWMywgVjQpXG4gICAgdGhpcy5kcmF3VmFsdmVzKGN0eCwgc3RhdGUpO1xuXG4gICAgLy8gOS4gVHV0b3JpYWwgSGlnaGxpZ2h0IFJpbmcgaWYgYWN0aXZlXG4gICAgdGhpcy5kcmF3VHV0b3JpYWxIaWdobGlnaHQoY3R4LCBzdGF0ZSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qmx1ZXByaW50QmFja2Ryb3AoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC40NiwgMzAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwZDIyMzYnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzA3MTQyMScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQwYTExJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gTWlub3IgZW5naW5lZXJpbmcgZ3JpZFxuICAgIGNvbnN0IG1pbm9yID0gMjg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMzgsIDIzMiwgMjEzLCAwLjA1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDwgdzsgeCArPSBtaW5vcikge1xuICAgICAgY3R4Lm1vdmVUbyh4ICsgMC41LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDAuNSwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgaDsgeSArPSBtaW5vcikge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSArIDAuNSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE1ham9yIGJsdWVwcmludCBncmlkXG4gICAgY29uc3QgbWFqb3IgPSBtaW5vciAqIDQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMzgsIDIzMiwgMjEzLCAwLjExKSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDwgdzsgeCArPSBtYWpvcikge1xuICAgICAgY3R4Lm1vdmVUbyh4ICsgMC41LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDAuNSwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgaDsgeSArPSBtYWpvcikge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSArIDAuNSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NjaGVtYXRpY0ZyYW1lKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVhY3RvclN0YXRlKTogdm9pZCB7XG4gICAgLy8gQmx1ZXByaW50IGJvcmRlciBjb3JuZXJzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMzgsIDIzMiwgMjEzLCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlUmVjdCgxOCwgMTYsIFdPUkxEX1cgLSAzNiwgV09STERfSCAtIDMyKTtcblxuICAgIC8vIFpvbmUgc2VjdGlvbiBoZWFkZXJzIChjb25jaXNlLCB3ZWxsLXNwYWNlZClcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQyLCAxNzksIDIwMSwgMC43MiknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCdaT05FIEEgXHUyMDIyIFRILTIzMiBCUkVFREVSJywgMzQsIDM2KTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdaT05FIEIgXHUyMDIyIDEuMCBBVE0gQ09SRScsIDUwMCwgMzYpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dCgnWk9ORSBDIFx1MjAyMiBIRUFUIEVYQ0hBTkdFUiAmIFRVUkJJTkUnLCBXT1JMRF9XIC0gMzQsIDM2KTtcblxuICAgIC8vIFN0YWdlIHByb2dyZXNzIGJhciBhbG9uZyBib3R0b20gZWRnZSBvZiBzY2hlbWF0aWNcbiAgICBjb25zdCBjZmcgPSBTVEFHRVNbc3RhdGUuc3RhZ2VJbmRleF07XG4gICAgY29uc3QgYmFyVyA9IDMwMDtcbiAgICBjb25zdCBieCA9IFdPUkxEX1cgLSBiYXJXIC0gMzY7XG4gICAgY29uc3QgYnkgPSBXT1JMRF9IIC0gMzQ7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDgsIDIyLCAzNCwgMC44NSknO1xuICAgIGN0eC5maWxsUmVjdChieCwgYnksIGJhclcsIDEwKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzOCwgMjMyLCAyMTMsIDAuMzUpJztcbiAgICBjdHguc3Ryb2tlUmVjdChieCwgYnksIGJhclcsIDEwKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMyNmU4ZDUnO1xuICAgIGN0eC5maWxsUmVjdChieCArIDEsIGJ5ICsgMSwgKGJhclcgLSAyKSAqIHN0YXRlLnN0YWdlUHJvZ3Jlc3MsIDgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOWZkOGU4JztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgU0hJRlQgR09BTDogJHtNYXRoLnJvdW5kKHN0YXRlLnN0YWdlUHJvZ3Jlc3MgKiAxMDApfSUgKCR7Y2ZnLnRhcmdldE1XfSBNVyBUQVJHRVQpYCxcbiAgICAgIGJ4ICsgYmFyVyxcbiAgICAgIGJ5IC0gNVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQaXBlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHB0czogUG9pbnRbXSxcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGdsb3dDb2xvcjogc3RyaW5nLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgZmxvd1NwZWVkOiBudW1iZXIsXG4gICAgYWN0aXZlOiBib29sZWFuLFxuICAgIHNjYWxlQW1vdW50ID0gMFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0cmFjZSA9ICgpID0+IHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gT3V0ZXIgZGFyayBjYXNpbmdcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIHRyYWNlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwYzFmMzAnO1xuICAgIGN0eC5saW5lV2lkdGggPSB3aWR0aCArIDg7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTWV0YWxsaWMgcGlwZSB3YWxsXG4gICAgdHJhY2UoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBhY3RpdmUgPyAncmdiYSgxMzAsIDE5NSwgMjIwLCAwLjQyKScgOiAncmdiYSg5MCwgMTI1LCAxNDgsIDAuMjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gd2lkdGggKyAzO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEZsdWlkIGlubmVyIGdsb3dcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gZ2xvd0NvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICAgIHRyYWNlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSB3aWR0aCAtIDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBBbmltYXRlZCBkaXJlY3Rpb25hbCBmbG93IGRhc2hlc1xuICAgICAgdHJhY2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNzIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLCB3aWR0aCAqIDAuMjgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFsxMCwgMThdKTtcbiAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aGlzLmFuaW1UaW1lICogZmxvd1NwZWVkO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdHJhY2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDMwLCA1MiwgNzAsIDAuNjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSB3aWR0aCAtIDM7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gUGlwZSBTY2FsZSBCdWlsZHVwIGNydXN0IHZpc3VhbGl6YXRpb25cbiAgICBpZiAoc2NhbGVBbW91bnQgPiA0KSB7XG4gICAgICB0cmFjZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCA5MiwgNTQsICR7TWF0aC5taW4oMC44NSwgc2NhbGVBbW91bnQgLyA5NSl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMiwgKHNjYWxlQW1vdW50IC8gMTAwKSAqICh3aWR0aCAqIDAuNykpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA5XSk7XG4gICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAwO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QWxsUGlwZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZWFjdG9yU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBpc0hvdCA9IHN0YXRlLmNvcmVUZW1wID4gNzYwO1xuICAgIGNvbnN0IGZ1ZWxDb2xvciA9IHN0YXRlLnY0Rmx1c2hBY3RpdmVcbiAgICAgID8gJyM0ZGZmYjgnXG4gICAgICA6IGlzSG90XG4gICAgICAgID8gJyNmZjVmMmUnXG4gICAgICAgIDogJyNmZmIzMzgnO1xuICAgIGNvbnN0IGZ1ZWxHbG93ID0gc3RhdGUudjRGbHVzaEFjdGl2ZVxuICAgICAgPyAnIzI2ZThkNSdcbiAgICAgIDogaXNIb3RcbiAgICAgICAgPyAnI2ZmNDUxOCdcbiAgICAgICAgOiAnI2ZmOWQxYyc7XG4gICAgY29uc3QgcHJpbWFyeUFjdGl2ZSA9ICFzdGF0ZS5kcmFpbmVkO1xuXG4gICAgLy8gMS4gUHJpbWFyeSBNb2x0ZW4tU2FsdCBMb29wIChDb3JlIC0+IEhlYXQgRXhjaGFuZ2VyIC0+IENvcmUpXG4gICAgY29uc3QgcHJpbWFyeVRvcDogUG9pbnRbXSA9IFtcbiAgICAgIHsgeDogNTc1LCB5OiAyMDAgfSxcbiAgICAgIHsgeDogNjQwLCB5OiAyMDAgfSxcbiAgICAgIHsgeDogNjQwLCB5OiAxNjUgfSxcbiAgICAgIHsgeDogNzU1LCB5OiAxNjUgfVxuICAgIF07XG4gICAgY29uc3QgcHJpbWFyeUJvdHRvbTogUG9pbnRbXSA9IFtcbiAgICAgIHsgeDogNzU1LCB5OiAzMTUgfSxcbiAgICAgIHsgeDogNjQwLCB5OiAzMTUgfSxcbiAgICAgIHsgeDogNjQwLCB5OiAyOTAgfSxcbiAgICAgIHsgeDogNTc1LCB5OiAyOTAgfVxuICAgIF07XG4gICAgY29uc3QgcHJpbWFyeUZsb3cgPSAzNSArIHN0YXRlLnYzQ29vbGFudExldmVsICogMzI7XG4gICAgdGhpcy5kcmF3UGlwZShjdHgsIHByaW1hcnlUb3AsIGZ1ZWxDb2xvciwgZnVlbEdsb3csIDE0LCBwcmltYXJ5RmxvdywgcHJpbWFyeUFjdGl2ZSwgc3RhdGUucGlwZVNjYWxlICogMC43NSk7XG4gICAgdGhpcy5kcmF3UGlwZShjdHgsIHByaW1hcnlCb3R0b20sIGZ1ZWxDb2xvciwgZnVlbEdsb3csIDE0LCBwcmltYXJ5RmxvdywgcHJpbWFyeUFjdGl2ZSwgc3RhdGUucGlwZVNjYWxlKTtcblxuICAgIC8vIDIuIFNlY29uZGFyeSBDb29sYW50ICYgVHVyYmluZSBMb29wIChIZWF0IEV4Y2hhbmdlciAtPiBUdXJiaW5lIC0+IFJldHVybilcbiAgICBjb25zdCBjb29sQWN0aXZlID0gc3RhdGUudjNDb29sYW50TGV2ZWwgPiAwICYmICFzdGF0ZS5kcmFpbmVkO1xuICAgIGNvbnN0IGNvb2xDb2xvciA9IHN0YXRlLnY0Rmx1c2hBY3RpdmUgPyAnIzZkZmZjZicgOiAnIzI2ZThkNSc7XG4gICAgY29uc3QgY29vbEZsb3cgPSAyNSArIHN0YXRlLnYzQ29vbGFudExldmVsICogNDU7XG4gICAgY29uc3Qgc2VjVG9wOiBQb2ludFtdID0gW1xuICAgICAgeyB4OiA3OTUsIHk6IDE4MCB9LFxuICAgICAgeyB4OiA4NzUsIHk6IDE4MCB9LFxuICAgICAgeyB4OiA4NzUsIHk6IDIxNSB9XG4gICAgXTtcbiAgICBjb25zdCBzZWNCb3R0b206IFBvaW50W10gPSBbXG4gICAgICB7IHg6IDg3NSwgeTogMjk1IH0sXG4gICAgICB7IHg6IDg3NSwgeTogMzMwIH0sXG4gICAgICB7IHg6IDc5NSwgeTogMzMwIH1cbiAgICBdO1xuICAgIHRoaXMuZHJhd1BpcGUoY3R4LCBzZWNUb3AsIGNvb2xDb2xvciwgJyMyNmU4ZDUnLCAxMSwgY29vbEZsb3csIGNvb2xBY3RpdmUsIHN0YXRlLnBpcGVTY2FsZSAqIDAuNDUpO1xuICAgIHRoaXMuZHJhd1BpcGUoY3R4LCBzZWNCb3R0b20sIGNvb2xDb2xvciwgJyMyNmU4ZDUnLCAxMSwgY29vbEZsb3csIGNvb2xBY3RpdmUsIHN0YXRlLnBpcGVTY2FsZSAqIDAuMzUpO1xuXG4gICAgLy8gMy4gVGhvcml1bS0yMzIgQnJlZWRlciBMb29wIChMZWZ0IEJsYW5rZXQgLT4gTmV1dHJvbiBab25lIC0+IFUtMjMzIEZlZWQgLT4gQ29yZSlcbiAgICBjb25zdCBicmVlZFRvcDogUG9pbnRbXSA9IFtcbiAgICAgIHsgeDogMTgwLCB5OiAyMTAgfSxcbiAgICAgIHsgeDogMTgwLCB5OiAxNzAgfSxcbiAgICAgIHsgeDogMzU1LCB5OiAxNzAgfSxcbiAgICAgIHsgeDogNDI1LCB5OiAyMDUgfVxuICAgIF07XG4gICAgY29uc3QgYnJlZWRGZWVkOiBQb2ludFtdID0gW1xuICAgICAgeyB4OiAxODAsIHk6IDI5NSB9LFxuICAgICAgeyB4OiAxODAsIHk6IDMxNSB9LFxuICAgICAgeyB4OiA0MTAsIHk6IDMxNSB9LFxuICAgICAgeyB4OiA0MzIsIHk6IDI4NSB9XG4gICAgXTtcbiAgICB0aGlzLmRyYXdQaXBlKFxuICAgICAgY3R4LFxuICAgICAgYnJlZWRUb3AsXG4gICAgICAnIzY2ZThmZicsXG4gICAgICAnIzM5YzhmZicsXG4gICAgICAxMSxcbiAgICAgIDYyLFxuICAgICAgc3RhdGUudjFCcmVlZE9wZW4gJiYgIXN0YXRlLmRyYWluZWRcbiAgICApO1xuICAgIHRoaXMuZHJhd1BpcGUoXG4gICAgICBjdHgsXG4gICAgICBicmVlZEZlZWQsXG4gICAgICAnI2ZmZDE2NicsXG4gICAgICAnI2ZmYjMzOCcsXG4gICAgICAxMSxcbiAgICAgIDY2LFxuICAgICAgc3RhdGUudjJGZWVkT3BlbiAmJiBzdGF0ZS5icmVkVTIzM0J1ZmZlciA+IDEgJiYgIXN0YXRlLmRyYWluZWRcbiAgICApO1xuXG4gICAgLy8gNC4gQ2hlbWljYWwgRmx1c2ggTWFpbnRlbmFuY2UgQnJhbmNoIChWNCAtPiBQcmltYXJ5IExvb3ApXG4gICAgY29uc3QgZmx1c2hQaXBlOiBQb2ludFtdID0gW1xuICAgICAgeyB4OiA2NDAsIHk6IDM2NSB9LFxuICAgICAgeyB4OiA3NTUsIHk6IDM2NSB9LFxuICAgICAgeyB4OiA3NTUsIHk6IDMxNSB9XG4gICAgXTtcbiAgICB0aGlzLmRyYXdQaXBlKFxuICAgICAgY3R4LFxuICAgICAgZmx1c2hQaXBlLFxuICAgICAgJyM0ZGZmYjgnLFxuICAgICAgJyMyNmU4ZDUnLFxuICAgICAgOSxcbiAgICAgIDExMCxcbiAgICAgIHN0YXRlLnY0Rmx1c2hBY3RpdmVcbiAgICApO1xuXG4gICAgLy8gNS4gUGFzc2l2ZSBGcmVlemUtUGx1ZyBHcmF2aXR5IERyYWluIFBpcGUgKENvcmUgQm90dG9tIC0+IERyYWluIFRhbmspXG4gICAgY29uc3QgZHJhaW5QaXBlOiBQb2ludFtdID0gW1xuICAgICAgeyB4OiA1MDAsIHk6IDMyNSB9LFxuICAgICAgeyB4OiA1MDAsIHk6IDQxOCB9XG4gICAgXTtcbiAgICB0aGlzLmRyYXdQaXBlKFxuICAgICAgY3R4LFxuICAgICAgZHJhaW5QaXBlLFxuICAgICAgJyNmZjk0MjknLFxuICAgICAgJyNmZjY2MWEnLFxuICAgICAgMTYsXG4gICAgICAxMjAsXG4gICAgICBzdGF0ZS5kcmFpbmVkXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JlYWN0b3JDb3JlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVhY3RvclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSA1MDA7XG4gICAgY29uc3QgY3kgPSAyNDU7XG4gICAgY29uc3QgciA9IDc2O1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIE91dGVyIGFtYmllbnQgZ2xvd1xuICAgIGNvbnN0IGdsb3dJbnRlbnNpdHkgPSBzdGF0ZS5kcmFpbmVkID8gMC4xMiA6IDAuMjUgKyBNYXRoLm1pbigwLjYsIChzdGF0ZS5jb3JlVGVtcCAtIDQ1MCkgLyA0NTApO1xuICAgIGNvbnN0IGdsb3dDb2xvciA9IHN0YXRlLmNvcmVUZW1wID4gNzgwID8gYHJnYmEoMjU1LCA4NiwgNDAsICR7Z2xvd0ludGVuc2l0eX0pYCA6IGByZ2JhKDI1NSwgMTc5LCA1NiwgJHtnbG93SW50ZW5zaXR5fSlgO1xuICAgIGNvbnN0IGhhbG8gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCByICogMC40LCBjeCwgY3ksIHIgKiAxLjY1KTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgwLCBnbG93Q29sb3IpO1xuICAgIGhhbG8uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhbG87XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByICogMS42NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBWZXNzZWwgYm9keVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA4MTgyNic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENsaXAgdG8gdmVzc2VsIGludGVyaW9yIGZvciBsaXF1aWQgc2FsdCBsZXZlbCAodmlzaWJseSBleHBhbmRzIHdpdGggdGVtcGVyYXR1cmUgLT4gTlRDISlcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciAtIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgaWYgKCFzdGF0ZS5kcmFpbmVkKSB7XG4gICAgICAvLyBFeHBhbnNpb246IDUwMFx1MDBCMEMgLT4gNjQlIGZpbGwsIDg1MFx1MDBCMEMgLT4gOTIlIGZpbGwgKHNob3dzIHRoZXJtYWwgZXhwYW5zaW9uISlcbiAgICAgIGNvbnN0IGZpbGxSYXRpbyA9IE1hdGgubWF4KDAuNDUsIE1hdGgubWluKDAuOTUsIDAuNTggKyAoc3RhdGUuY29yZVRlbXAgLSA1MDApIC8gMTAwMCkpO1xuICAgICAgY29uc3QgbGlxdWlkVG9wID0gY3kgKyByIC0gZmlsbFJhdGlvICogKHIgKiAyKTtcblxuICAgICAgY29uc3Qgc2FsdEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY3gsIGxpcXVpZFRvcCwgY3gsIGN5ICsgcik7XG4gICAgICBpZiAoc3RhdGUudjRGbHVzaEFjdGl2ZSkge1xuICAgICAgICBzYWx0R3JhZC5hZGRDb2xvclN0b3AoMCwgJyM0ZGZmYjgnKTtcbiAgICAgICAgc2FsdEdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMTJhODhjJyk7XG4gICAgICB9IGVsc2UgaWYgKHN0YXRlLmNvcmVUZW1wID4gNzgwKSB7XG4gICAgICAgIHNhbHRHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmOTgzOCcpO1xuICAgICAgICBzYWx0R3JhZC5hZGRDb2xvclN0b3AoMSwgJyNlNjNhMTknKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNhbHRHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZDE2NicpO1xuICAgICAgICBzYWx0R3JhZC5hZGRDb2xvclN0b3AoMSwgJyNlMDdhMTQnKTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzYWx0R3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSByLCBjeSArIHIpO1xuICAgICAgY3R4LmxpbmVUbyhjeCAtIHIsIGxpcXVpZFRvcCk7XG4gICAgICBmb3IgKGxldCB4ID0gLXI7IHggPD0gcjsgeCArPSAxMikge1xuICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQgKyB4ICogMC4wOCkgKiAzO1xuICAgICAgICBjdHgubGluZVRvKGN4ICsgeCwgbGlxdWlkVG9wICsgd2F2ZSk7XG4gICAgICB9XG4gICAgICBjdHgubGluZVRvKGN4ICsgciwgY3kgKyByKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIG5ldXRyb24gcGFydGljbGVzIGluc2lkZSBtb2x0ZW4gc2FsdFxuICAgICAgY29uc3QgbmV1dHJvbkNvdW50ID0gTWF0aC5tYXgoMywgTWF0aC5yb3VuZChzdGF0ZS5uZXV0cm9uRmx1eCAvIDEwKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuZXV0cm9uQ291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCBhbmdsZSA9IHRoaXMuYW5pbVRpbWUgKiAoMS42ICsgKGkgJSAzKSAqIDAuNSkgKyBpICogMi4xO1xuICAgICAgICBjb25zdCByYWQgPSAxNiArICgoaSAqIDE5KSAlIDQwKTtcbiAgICAgICAgY29uc3QgbnggPSBjeCArIE1hdGguY29zKGFuZ2xlKSAqIHJhZDtcbiAgICAgICAgY29uc3QgbnkgPSBjeSArIDEyICsgTWF0aC5zaW4oYW5nbGUgKiAxLjMpICogKHJhZCAqIDAuNik7XG4gICAgICAgIGlmIChueSA+IGxpcXVpZFRvcCArIDQpIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyhueCwgbnksIDIuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM2NmYwZmYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KCdEUkFJTkVEJywgY3gsIGN5ICsgNCk7XG4gICAgICBjdHguZm9udCA9ICc0MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzhlYjNjOSc7XG4gICAgICBjdHguZmlsbFRleHQoJ1BBU1NJVkVMWSBTQUZFJywgY3gsIGN5ICsgMjApO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gVmVzc2VsIHN0ZWVsIHJpbmdcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdGF0ZS5jb3JlVGVtcCA+IDgwMCA/ICcjZmY0ZjY0JyA6ICcjZmZiMzM4JztcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciB0ZWNobmljYWwgdGlja3NcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIDEyKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCArIE1hdGguY29zKGEpICogKHIgKyA0KSwgY3kgKyBNYXRoLnNpbihhKSAqIChyICsgNCkpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKGEpICogKHIgKyAxMCksIGN5ICsgTWF0aC5zaW4oYSkgKiAociArIDEwKSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ29yZSByZWFkb3V0IGJhZGdlIGFib3ZlIHZlc3NlbFxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg2LCAxNywgMjgsIDAuOSknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTc5LCA1NiwgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBjeCAtIDg0LCBjeSAtIHIgLSA0OCwgMTY4LCAzOCwgNyk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTNweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gc3RhdGUuY29yZVRlbXAgPiA4MDAgPyAnI2ZmNjQ3NycgOiAnI2ZmY2Y3MCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dChgJHtNYXRoLnJvdW5kKHN0YXRlLmNvcmVUZW1wKX1cdTAwQjBDICBcdTIwMjIgICR7c3RhdGUuc2FsdERlbnNpdHkudG9GaXhlZCgyKX0gZy9jbVx1MDBCM2AsIGN4LCBjeSAtIHIgLSAzMSk7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gc3RhdGUubnRjRGFtcGluZyA+IDAuMSA/ICcjNDZmMDlmJyA6ICcjOGViM2M5JztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBzdGF0ZS5udGNEYW1waW5nID4gMC4wOFxuICAgICAgICA/IGBOVEMgU0VMRi1CUkFLRTogLSR7TWF0aC5yb3VuZChzdGF0ZS5udGNEYW1waW5nICogMTAwKX0lIEZJU1NJT05gXG4gICAgICAgIDogJzEuMDAgQVRNIFx1MjAyMiBMSVFVSUQgU0FMVCBDT1JFJyxcbiAgICAgIGN4LFxuICAgICAgY3kgLSByIC0gMTdcbiAgICApO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JyZWVkZXJVbml0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVhY3RvclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgeCA9IDkyO1xuICAgIGNvbnN0IHkgPSAxODU7XG4gICAgY29uc3QgdyA9IDEzNjtcbiAgICBjb25zdCBoID0gMTMyO1xuICAgIGNvbnN0IGVuYWJsZWQgPSBTVEFHRVNbc3RhdGUuc3RhZ2VJbmRleF0uZW5hYmxlQnJlZWRpbmcgfHwgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBlbmFibGVkID8gMSA6IDAuNDI7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMjIsIDM2LCAwLjkyKSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUudjFCcmVlZE9wZW4gPyAnIzY2ZThmZicgOiAncmdiYSgxMDIsIDIzMiwgMjU1LCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4LCB5LCB3LCBoLCAxMCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2NmU4ZmYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ1RILTIzMiBCTEFOS0VUJywgeCArIHcgLyAyLCB5ICsgMjApO1xuICAgIGN0eC5mb250ID0gJzQwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzhlYjNjOSc7XG4gICAgY3R4LmZpbGxUZXh0KCdcdTIxOTIgQlJFRURTIFUtMjMzJywgeCArIHcgLyAyLCB5ICsgMzQpO1xuXG4gICAgLy8gQnJlZCBVLTIzMyBsYWJlbCBjbGVhbmx5IGFib3ZlIHByb2dyZXNzIGJhclxuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDE2Nic7XG4gICAgY3R4LmZpbGxUZXh0KGBVLTIzMzogJHtNYXRoLnJvdW5kKHN0YXRlLmJyZWRVMjMzQnVmZmVyKX0lYCwgeCArIHcgLyAyLCB5ICsgNjApO1xuXG4gICAgLy8gQnJlZCBVLTIzMyBCdWZmZXIgVGFuayBiYXIgaW5zaWRlIHVuaXRcbiAgICBjb25zdCBieCA9IHggKyAxODtcbiAgICBjb25zdCBieSA9IHkgKyA3MDtcbiAgICBjb25zdCBidyA9IHcgLSAzNjtcbiAgICBjb25zdCBiaCA9IDIyO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2MTIxZSc7XG4gICAgY3R4LmZpbGxSZWN0KGJ4LCBieSwgYncsIGJoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIwOSwgMTAyLCAwLjQ1KSc7XG4gICAgY3R4LnN0cm9rZVJlY3QoYngsIGJ5LCBidywgYmgpO1xuXG4gICAgY29uc3QgZmlsbFcgPSAoYncgLSA0KSAqIChzdGF0ZS5icmVkVTIzM0J1ZmZlciAvIDEwMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZkMTY2JztcbiAgICBjdHguZmlsbFJlY3QoYnggKyAyLCBieSArIDIsIGZpbGxXLCBiaCAtIDQpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLnYxQnJlZWRPcGVuID8gJyM0NmYwOWYnIDogJyM4ZWIzYzknO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIHN0YXRlLnYxQnJlZWRPcGVuID8gJ0JSRUVESU5HIEFDVElWRScgOiAnT1BFTiBWMSBUTyBCUkVFRCcsXG4gICAgICB4ICsgdyAvIDIsXG4gICAgICB5ICsgaCAtIDE0XG4gICAgKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIZWF0RXhjaGFuZ2VyQW5kVHVyYmluZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlYWN0b3JTdGF0ZSk6IHZvaWQge1xuICAgIC8vIEhlYXQgRXhjaGFuZ2VyIENvaWwgQm94XG4gICAgY29uc3QgaHggPSA3NDA7XG4gICAgY29uc3QgaHkgPSAxNTI7XG4gICAgY29uc3QgaHcgPSA2ODtcbiAgICBjb25zdCBoaCA9IDE5MjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDgsIDIyLCAzNiwgMC45NCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLnBpcGVTY2FsZSA+IDQ1ID8gJyNmZjZiMmInIDogJyMyNmU4ZDUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgaHgsIGh5LCBodywgaGgsIDgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSGVhdCBleGNoYW5nZXIgc2VycGVudGluZSBjb2lsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUudjNDb29sYW50TGV2ZWwgPiAwICYmICFzdGF0ZS5kcmFpbmVkID8gJyMyNmU4ZDUnIDogJyMzYTU4NmQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgY3kgPSBoeSArIDI2ICsgaSAqIDI2O1xuICAgICAgY3R4Lm1vdmVUbyhoeCArIDEyLCBjeSk7XG4gICAgICBjdHgubGluZVRvKGh4ICsgaHcgLSAxMiwgY3kgKyAxMik7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzliZThlMCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnSEVBVCBFWENILicsIGh4ICsgaHcgLyAyLCBoeSAtIDgpO1xuXG4gICAgLy8gU2NhbGUgd2FybmluZyBsYWJlbCBvbiBoZWF0IGV4Y2hhbmdlclxuICAgIGlmIChzdGF0ZS5waXBlU2NhbGUgPiAyMCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY2YjJiJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxUZXh0KGBTQ0FMRSAke01hdGgucm91bmQoc3RhdGUucGlwZVNjYWxlKX0lYCwgaHggKyBodyAvIDIsIGh5ICsgaGggKyAxNCk7XG4gICAgfVxuXG4gICAgLy8gWmVyby1DYXJib24gVHVyYmluZSBHZW5lcmF0b3IgKFJpZ2h0KVxuICAgIGNvbnN0IHR4ID0gODg1O1xuICAgIGNvbnN0IHR5ID0gMjU1O1xuICAgIGNvbnN0IHRyID0gNDg7XG5cbiAgICBjb25zdCB0dXJiR2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh0eCwgdHksIDEwLCB0eCwgdHksIHRyICogMS41KTtcbiAgICB0dXJiR2xvdy5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMzgsIDIzMiwgMjEzLCAkezAuMTIgKyAoc3RhdGUuZWxlY3RyaWNNVyAvIDcwKSAqIDAuM30pYCk7XG4gICAgdHVyYkdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHR1cmJHbG93O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHR4LCB0eSwgdHIgKiAxLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDgxODI2JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzI2ZThkNSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModHgsIHR5LCB0ciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3Bpbm5pbmcgdHVyYmluZSBibGFkZXNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUodHgsIHR5KTtcbiAgICBjdHgucm90YXRlKHRoaXMudHVyYmluZUFuZ2xlKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzdjZjdlYSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIDYpICogTWF0aC5QSSAqIDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqICh0ciAtIDEwKSwgTWF0aC5zaW4oYSkgKiAodHIgLSAxMCkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmIzMzgnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBPdXRwdXQgTVcgYmFkZ2UgY2xlYW5seSBiZWxvdyB0aGUgcmV0dXJuIHBpcGUgKHk9MzQ2KSB3aXRoIGRhcmsgcGxhdGVcbiAgICBjb25zdCBiYWRnZVcgPSAxMTQ7XG4gICAgY29uc3QgYmFkZ2VIID0gMzg7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDE3LCAyOCwgMC45NCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDM4LCAyMzIsIDIxMywgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB0eCAtIGJhZGdlVyAvIDIsIDM0NCwgYmFkZ2VXLCBiYWRnZUgsIDcpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDE0cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMjZlOGQ1JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KGAke01hdGgucm91bmQoc3RhdGUuZWxlY3RyaWNNVyl9IE1XYCwgdHgsIDM2MSk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOGViM2M5JztcbiAgICBjdHguZmlsbFRleHQoYFRBUkdFVCAke3N0YXRlLnRhcmdldE1XfSBNV2AsIHR4LCAzNzUpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZyZWV6ZVBsdWdBbmREcmFpblRhbmsoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZWFjdG9yU3RhdGUpOiB2b2lkIHtcbiAgICAvLyAxLiBGcmVlemUgUGx1ZyBDcnlzdGFsIEJsb2NrIGluIHRoZSBkcmFpbiBwaXBlICh4PTUwMCwgeT0zNjgpXG4gICAgY29uc3QgcHggPSA1MDA7XG4gICAgY29uc3QgcHkgPSAzNjg7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGlmICghc3RhdGUuZHJhaW5lZCkge1xuICAgICAgY29uc3QgbWVsdFJhdGlvID0gc3RhdGUuZnJlZXplUGx1Z01lbHQgLyAxMDA7XG4gICAgICBjb25zdCBwbHVnQ29sb3IgPSBtZWx0UmF0aW8gPiAwLjM1ID8gJyNmZjkxMzgnIDogJyM2NmYwZmYnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBsdWdDb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHBsdWdDb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHB4IC0gMTQsIHB5IC0gMTEsIDI4LCAyMiwgNCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2U4ZmNmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBweCAtIDE0LCBweSAtIDExLCAyOCwgMjIsIDQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEZyZWV6ZSBwbHVnIHNpZGUgY2FsbG91dFxuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzdGF0ZS5mcmVlemVQbHVnTWVsdCA+IDE1ID8gJyNmZjkxMzgnIDogJyM2NmYwZmYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgc3RhdGUuZHJhaW5lZFxuICAgICAgICA/ICdGUkVFWkUgUExVRzogTUVMVEVEJ1xuICAgICAgICA6IHN0YXRlLmZyZWV6ZVBsdWdNZWx0ID4gNVxuICAgICAgICAgID8gYFBMVUcgTUVMVElORzogJHtNYXRoLnJvdW5kKHN0YXRlLmZyZWV6ZVBsdWdNZWx0KX0lYFxuICAgICAgICAgIDogJ0ZSRUVaRSBQTFVHICg+ODUwXHUwMEIwQyknLFxuICAgICAgcHggKyAyNCxcbiAgICAgIHB5ICsgNFxuICAgICk7XG5cbiAgICAvLyAyLiBQYXNzaXZlbHkgQ29vbGVkIEVtZXJnZW5jeSBEcmFpbiBUYW5rIChCb3R0b20gQ2VudGVyKVxuICAgIGNvbnN0IGR4ID0gMzcwO1xuICAgIGNvbnN0IGR5ID0gNDE4O1xuICAgIGNvbnN0IGR3ID0gMjYwO1xuICAgIGNvbnN0IGRoID0gNzY7XG5cbiAgICAvLyBDb29saW5nIHJhZGlhdG9yIGZpbnMgYWxvbmcgYm90dG9tXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAyLCAyNDAsIDI1NSwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGZvciAobGV0IGZ4ID0gZHggKyAxODsgZnggPCBkeCArIGR3IC0gMTI7IGZ4ICs9IDE4KSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGZ4LCBkeSArIGRoKTtcbiAgICAgIGN0eC5saW5lVG8oZngsIGR5ICsgZGggKyAxMCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDE5LCAzMCwgMC45NCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLmRyYWluZWQgPyAnI2ZmYjMzOCcgOiAncmdiYSgxMDIsIDI0MCwgMjU1LCAwLjQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGR4LCBkeSwgZHcsIGRoLCAxMCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBpZiAoc3RhdGUuZHJhaW5lZCkge1xuICAgICAgLy8gR2xvd2luZyBhbWJlciBmdWVsIHNwcmVhZCB0aGluICYgY29vbGluZyBwYXNzaXZlbHlcbiAgICAgIGNvbnN0IGNvb2xQcm9nID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHN0YXRlLmRyYWluVGFua1RlbXAgLSAzNjApIC8gNTAwKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAke01hdGgucm91bmQoMTEwICsgKDEgLSBjb29sUHJvZykgKiA5MCl9LCA0MiwgMC44NSlgO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBkeCArIDYsIGR5ICsgMjgsIGR3IC0gMTIsIGRoIC0gMzQsIDYpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gc3RhdGUuZHJhaW5lZCA/ICcjZmZjZjcwJyA6ICcjOGViM2M5JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdQQVNTSVZFIEVNRVJHRU5DWSBEUkFJTiBUQU5LJywgZHggKyBkdyAvIDIsIGR5ICsgMTkpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLmRyYWluZWQgPyAnI2ZmZmZmZicgOiAnIzY2ZjBmZic7XG4gICAgY29uc3QgcmVhZHlUb1B1bXAgPSBzdGF0ZS5kcmFpbmVkICYmIHN0YXRlLmRyYWluVGFua1RlbXAgPD0gNTIwO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIHN0YXRlLmRyYWluZWRcbiAgICAgICAgPyByZWFkeVRvUHVtcFxuICAgICAgICAgID8gYENPT0xFRCAoJHtNYXRoLnJvdW5kKHN0YXRlLmRyYWluVGFua1RlbXApfVx1MDBCMEMpIFx1MjAxNCBUQVAgVE8gUkVTVEFSVGBcbiAgICAgICAgICA6IGBDT09MSU5HIE5BVFVSQUxMWTogJHtNYXRoLnJvdW5kKHN0YXRlLmRyYWluVGFua1RlbXApfVx1MDBCMENgXG4gICAgICAgIDogJ1NUQU5EQlkgXHUyMDIyIEdSQVZJVFkgRFJBSU4gXHUyMDIyIFpFUk8gUE9XRVInLFxuICAgICAgZHggKyBkdyAvIDIsXG4gICAgICBkeSArIDUyXG4gICAgKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdWYWx2ZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZWFjdG9yU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBicmVlZGluZ0VuYWJsZWQgPSBTVEFHRVNbc3RhdGUuc3RhZ2VJbmRleF0uZW5hYmxlQnJlZWRpbmcgfHwgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IHNjYWxlRW5hYmxlZCA9IFNUQUdFU1tzdGF0ZS5zdGFnZUluZGV4XS5lbmFibGVTY2FsZSB8fCBzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZSc7XG5cbiAgICB0aGlzLmRyYXdWYWx2ZUljb24oXG4gICAgICBjdHgsXG4gICAgICAyNTUsXG4gICAgICAxNzAsXG4gICAgICAnVjEnLFxuICAgICAgc3RhdGUudjFCcmVlZE9wZW4gPyAnT1BFTicgOiAnU0hVVCcsXG4gICAgICBzdGF0ZS52MUJyZWVkT3BlbiA/ICcjNjZlOGZmJyA6ICcjNGE2ODdjJyxcbiAgICAgIHN0YXRlLnYxQnJlZWRPcGVuLFxuICAgICAgYnJlZWRpbmdFbmFibGVkID8gMSA6IDAuNFxuICAgICk7XG5cbiAgICB0aGlzLmRyYXdWYWx2ZUljb24oXG4gICAgICBjdHgsXG4gICAgICAzNTUsXG4gICAgICAzMTUsXG4gICAgICAnVjInLFxuICAgICAgc3RhdGUudjJGZWVkT3BlbiA/ICdPUEVOJyA6ICdTSFVUJyxcbiAgICAgIHN0YXRlLnYyRmVlZE9wZW4gPyAnI2ZmZDE2NicgOiAnIzRhNjg3YycsXG4gICAgICBzdGF0ZS52MkZlZWRPcGVuLFxuICAgICAgYnJlZWRpbmdFbmFibGVkID8gMSA6IDAuNFxuICAgICk7XG5cbiAgICB0aGlzLmRyYXdWYWx2ZUljb24oXG4gICAgICBjdHgsXG4gICAgICA2ODUsXG4gICAgICAxNjUsXG4gICAgICAnVjMnLFxuICAgICAgQ09PTEFOVF9MQUJFTFNbc3RhdGUudjNDb29sYW50TGV2ZWxdID8/ICczMyUnLFxuICAgICAgc3RhdGUudjNDb29sYW50TGV2ZWwgPiAwID8gJyMyNmU4ZDUnIDogJyNmZjRmNjQnLFxuICAgICAgc3RhdGUudjNDb29sYW50TGV2ZWwgPiAwLFxuICAgICAgMVxuICAgICk7XG5cbiAgICBjb25zdCB2NFN1YiA9IHN0YXRlLnY0Rmx1c2hBY3RpdmVcbiAgICAgID8gJ0ZMVVNIJ1xuICAgICAgOiBzdGF0ZS52NEZsdXNoQ29vbGRvd24gPiAwXG4gICAgICAgID8gYCR7TWF0aC5jZWlsKHN0YXRlLnY0Rmx1c2hDb29sZG93bil9c2BcbiAgICAgICAgOiAnQ0xFQU4nO1xuICAgIHRoaXMuZHJhd1ZhbHZlSWNvbihcbiAgICAgIGN0eCxcbiAgICAgIDY4NSxcbiAgICAgIDM2NSxcbiAgICAgICdWNCcsXG4gICAgICB2NFN1YixcbiAgICAgIHN0YXRlLnY0Rmx1c2hBY3RpdmUgPyAnIzRkZmZiOCcgOiBzdGF0ZS5waXBlU2NhbGUgPiAyNSA/ICcjZmZiMzM4JyA6ICcjNGE2ODdjJyxcbiAgICAgIHN0YXRlLnY0Rmx1c2hBY3RpdmUgfHwgc3RhdGUucGlwZVNjYWxlID4gMjUsXG4gICAgICBzY2FsZUVuYWJsZWQgPyAxIDogMC40XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1ZhbHZlSWNvbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGNvZGU6IHN0cmluZyxcbiAgICBzdGF0dXM6IHN0cmluZyxcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGFjdGl2ZTogYm9vbGVhbixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG5cbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgfVxuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcxNzI0JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHgsIHksIDIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgLy8gVmFsdmUgYm93dGllL2Nyb3NzIGJhclxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGNvbnN0IHJvdCA9IGFjdGl2ZSA/IDAgOiBNYXRoLlBJIC8gNDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG4gICAgY3R4LnJvdGF0ZShyb3QpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKC0xMSwgMCk7XG4gICAgY3R4LmxpbmVUbygxMSwgMCk7XG4gICAgY3R4Lm1vdmVUbygwLCAtMTEpO1xuICAgIGN0eC5saW5lVG8oMCwgMTEpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gTGFiZWwgcGlsbCBiZWxvdyB2YWx2ZVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg2LCAxNywgMjgsIDAuOTIpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHggLSAzNCwgeSArIDI1LCA2OCwgMTgsIDUpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZThmNmZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KGAke2NvZGV9OiR7c3RhdHVzfWAsIHgsIHkgKyAzNyk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHV0b3JpYWxIaWdobGlnaHQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZWFjdG9yU3RhdGUpOiB2b2lkIHtcbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RhdGUuc3RhZ2VJbmRleCAhPT0gMCB8fCBzdGF0ZS50dXRvcmlhbERvbmUpIHJldHVybjtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICBpZiAoIXN0ZXAgfHwgIXN0ZXAuaGlnaGxpZ2h0VGFyZ2V0IHx8IHN0ZXAuaGlnaGxpZ2h0VGFyZ2V0ID09PSAnZmx1eCcpIHJldHVybjtcblxuICAgIGNvbnN0IHpvbmUgPSB0aGlzLmhpdFpvbmVzLmZpbmQoKHopID0+IHouaWQgPT09IHN0ZXAuaGlnaGxpZ2h0VGFyZ2V0KTtcbiAgICBpZiAoIXpvbmUpIHJldHVybjtcblxuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA2KSAqIDAuMTQ7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmYjMzOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnNldExpbmVEYXNoKFs3LCA1XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoem9uZS54LCB6b25lLnksICh6b25lLnIgKyA4KSAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHIsIHkpO1xuICAgIGN0eC5saW5lVG8oeCArIHcgLSByLCB5KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSwgeCArIHcsIHkgKyByKTtcbiAgICBjdHgubGluZVRvKHggKyB3LCB5ICsgaCAtIHIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5ICsgaCwgeCArIHcgLSByLCB5ICsgaCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgciwgeSArIGgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHkgKyBoLCB4LCB5ICsgaCAtIHIpO1xuICAgIGN0eC5saW5lVG8oeCwgeSArIHIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHksIHggKyByLCB5KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTVEFHRVMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBDb25jZXB0SWQsIFJlYWN0b3JTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUNhbGxiYWNrcyB7XG4gIG9uU2Z4PzogKG5hbWU6ICd2YWx2ZScgfCAnYWxlcnQnIHwgJ2RyYWluJyB8ICdmbHVzaCcgfCAnYnJlZWQnIHwgJ3N0YWdlJyB8ICd1aScpID0+IHZvaWQ7XG4gIG9uQ29uY2VwdD86IChpZDogQ29uY2VwdElkKSA9PiB2b2lkO1xuICBvblN0YWdlQ29tcGxldGU/OiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBDT09MQU5UX1JBVElPUyA9IFswLjAsIDAuMzMsIDAuNjYsIDEuMF07XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoKTogUmVhY3RvclN0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgcGF1c2VkOiBmYWxzZSxcbiAgICBzdGFnZUluZGV4OiAwLFxuICAgIHN0YWdlUHJvZ3Jlc3M6IDAsXG4gICAgc3RlYWR5U2Vjb25kczogMCxcbiAgICBlbGFwc2VkVGltZTogMCxcblxuICAgIHR1dG9yaWFsU3RlcDogMCxcbiAgICB0dXRvcmlhbERvbmU6IGZhbHNlLFxuXG4gICAgY29yZVRlbXA6IDU0MCxcbiAgICBwcmVzc3VyZUF0bTogMS4wLFxuICAgIHNhbHREZW5zaXR5OiAyLjA2LFxuICAgIG50Y0RhbXBpbmc6IDAsXG4gICAgbmV1dHJvbkZsdXg6IDI1LFxuICAgIGVmZmVjdGl2ZUZpc3Npb246IDE0LFxuXG4gICAgdTIzM0Z1ZWw6IDgyLFxuICAgIHRob3JpdW1CbGFua2V0OiAxMDAsXG4gICAgYnJlZFUyMzNCdWZmZXI6IDI1LFxuICAgIGJyZWVkaW5nUmF0ZTogMCxcblxuICAgIHYxQnJlZWRPcGVuOiBmYWxzZSxcbiAgICB2MkZlZWRPcGVuOiBmYWxzZSxcbiAgICB2M0Nvb2xhbnRMZXZlbDogMSwgLy8gMzMlXG4gICAgdjRGbHVzaEFjdGl2ZTogZmFsc2UsXG4gICAgdjRGbHVzaFRpbWVyOiAwLFxuICAgIHY0Rmx1c2hDb29sZG93bjogMCxcblxuICAgIHBpcGVTY2FsZTogMCxcbiAgICBjb3Jyb3Npb246IDQsXG4gICAgd2FzdGVJbmRleDogNSxcblxuICAgIGZyZWV6ZVBsdWdNZWx0OiAwLFxuICAgIGRyYWluZWQ6IGZhbHNlLFxuICAgIGRyYWluVGFua1RlbXA6IDMyMCxcbiAgICBkcmFpbkNvdW50OiAwLFxuXG4gICAgZWxlY3RyaWNNVzogMTIsXG4gICAgdGFyZ2V0TVc6IFNUQUdFU1swXS50YXJnZXRNVyxcbiAgICB6ZXJvQ2FyYm9uTVdoOiAwLFxuICAgIHNjb3JlOiAwLFxuICAgIGxpdmVzOiAzLFxuICAgIGludGVncml0eTogMTAwLFxuXG4gICAgc2VlbkNvbmNlcHRzOiB7XG4gICAgICBhdG1vc3BoZXJpYzogZmFsc2UsXG4gICAgICBudGM6IGZhbHNlLFxuICAgICAgYnJlZWRpbmc6IGZhbHNlLFxuICAgICAgc2NhbGVfZmx1c2g6IGZhbHNlLFxuICAgICAgZnJlZXplX3BsdWc6IGZhbHNlLFxuICAgICAgZ3JpZF9iYWxhbmNlOiBmYWxzZVxuICAgIH0sXG4gICAgcGVuZGluZ0NvbmNlcHQ6IG51bGwsXG4gICAgc3RhZ2VKdXN0Q29tcGxldGVkOiBmYWxzZSxcbiAgICBsYXN0QWxlcnRNZXNzYWdlOiAnJ1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbG9hZFN0YWdlKHN0YXRlOiBSZWFjdG9yU3RhdGUsIHN0YWdlSW5kZXg6IG51bWJlciwgY2I/OiBTaW1DYWxsYmFja3MpOiB2b2lkIHtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNUQUdFUy5sZW5ndGggLSAxLCBzdGFnZUluZGV4KSk7XG4gIGNvbnN0IGNmZyA9IFNUQUdFU1tjbGFtcGVkXTtcbiAgc3RhdGUuc3RhZ2VJbmRleCA9IGNsYW1wZWQ7XG4gIHN0YXRlLnN0YWdlUHJvZ3Jlc3MgPSAwO1xuICBzdGF0ZS5zdGVhZHlTZWNvbmRzID0gMDtcbiAgc3RhdGUuc3RhZ2VKdXN0Q29tcGxldGVkID0gZmFsc2U7XG4gIHN0YXRlLnRhcmdldE1XID0gY2ZnLnRhcmdldE1XO1xuICBzdGF0ZS5kcmFpbmVkID0gZmFsc2U7XG4gIHN0YXRlLmZyZWV6ZVBsdWdNZWx0ID0gMDtcbiAgc3RhdGUudjRGbHVzaEFjdGl2ZSA9IGZhbHNlO1xuICBzdGF0ZS52NEZsdXNoVGltZXIgPSAwO1xuICBzdGF0ZS52NEZsdXNoQ29vbGRvd24gPSAwO1xuXG4gIGlmIChjbGFtcGVkID09PSAwKSB7XG4gICAgc3RhdGUuY29yZVRlbXAgPSA1NDA7XG4gICAgc3RhdGUubmV1dHJvbkZsdXggPSAyNTtcbiAgICBzdGF0ZS52M0Nvb2xhbnRMZXZlbCA9IDE7XG4gICAgc3RhdGUudjFCcmVlZE9wZW4gPSBmYWxzZTtcbiAgICBzdGF0ZS52MkZlZWRPcGVuID0gZmFsc2U7XG4gICAgc3RhdGUudTIzM0Z1ZWwgPSA4NTtcbiAgICBzdGF0ZS5waXBlU2NhbGUgPSAwO1xuICAgIHN0YXRlLmNvcnJvc2lvbiA9IDQ7XG4gICAgc3RhdGUud2FzdGVJbmRleCA9IDU7XG4gICAgc3RhdGUudHV0b3JpYWxTdGVwID0gMDtcbiAgICBzdGF0ZS50dXRvcmlhbERvbmUgPSBmYWxzZTtcbiAgfSBlbHNlIGlmIChjbGFtcGVkID09PSAxKSB7XG4gICAgc3RhdGUuY29yZVRlbXAgPSA2NDA7XG4gICAgc3RhdGUubmV1dHJvbkZsdXggPSA1NTtcbiAgICBzdGF0ZS52M0Nvb2xhbnRMZXZlbCA9IDI7XG4gICAgc3RhdGUudTIzM0Z1ZWwgPSA1NjsgLy8gRW5jb3VyYWdlcyBicmVlZGluZyByaWdodCBhd2F5IVxuICAgIHN0YXRlLmJyZWRVMjMzQnVmZmVyID0gMTg7XG4gICAgc3RhdGUudjFCcmVlZE9wZW4gPSBmYWxzZTtcbiAgICBzdGF0ZS52MkZlZWRPcGVuID0gZmFsc2U7XG4gICAgc3RhdGUucGlwZVNjYWxlID0gMDtcbiAgICBzdGF0ZS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICB9IGVsc2UgaWYgKGNsYW1wZWQgPT09IDIpIHtcbiAgICBzdGF0ZS5jb3JlVGVtcCA9IDY3NTtcbiAgICBzdGF0ZS5uZXV0cm9uRmx1eCA9IDYwO1xuICAgIHN0YXRlLnYzQ29vbGFudExldmVsID0gMjtcbiAgICBzdGF0ZS51MjMzRnVlbCA9IDcyO1xuICAgIHN0YXRlLnYxQnJlZWRPcGVuID0gdHJ1ZTtcbiAgICBzdGF0ZS52MkZlZWRPcGVuID0gdHJ1ZTtcbiAgICBzdGF0ZS5waXBlU2NhbGUgPSAyNDsgLy8gVmlzaWJsZSBzY2FsZSB0byBmbHVzaCBzb29uXG4gICAgc3RhdGUuY29ycm9zaW9uID0gMTQ7XG4gICAgc3RhdGUudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS5jb3JlVGVtcCA9IDY2NTtcbiAgICBzdGF0ZS5uZXV0cm9uRmx1eCA9IDU4O1xuICAgIHN0YXRlLnYzQ29vbGFudExldmVsID0gMjtcbiAgICBzdGF0ZS51MjMzRnVlbCA9IDc1O1xuICAgIHN0YXRlLnYxQnJlZWRPcGVuID0gdHJ1ZTtcbiAgICBzdGF0ZS52MkZlZWRPcGVuID0gdHJ1ZTtcbiAgICBzdGF0ZS5waXBlU2NhbGUgPSAxMjtcbiAgICBzdGF0ZS5jb3Jyb3Npb24gPSAxMDtcbiAgICBzdGF0ZS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICB9XG5cbiAgaWYgKGNmZy5pbnRyb0NvbmNlcHQgJiYgIXN0YXRlLnNlZW5Db25jZXB0c1tjZmcuaW50cm9Db25jZXB0XSkge1xuICAgIHRyaWdnZXJDb25jZXB0KHN0YXRlLCBjZmcuaW50cm9Db25jZXB0LCBjYik7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyaWdnZXJDb25jZXB0KHN0YXRlOiBSZWFjdG9yU3RhdGUsIGlkOiBDb25jZXB0SWQsIGNiPzogU2ltQ2FsbGJhY2tzKTogdm9pZCB7XG4gIGlmIChzdGF0ZS5zZWVuQ29uY2VwdHNbaWRdKSByZXR1cm47XG4gIHN0YXRlLnNlZW5Db25jZXB0c1tpZF0gPSB0cnVlO1xuICBzdGF0ZS5wZW5kaW5nQ29uY2VwdCA9IGlkO1xuICBzdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICBjYj8ub25Db25jZXB0Py4oaWQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYWRqdXN0TmV1dHJvbkZsdXgoc3RhdGU6IFJlYWN0b3JTdGF0ZSwgZGVsdGE6IG51bWJlciwgY2I/OiBTaW1DYWxsYmFja3MpOiB2b2lkIHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnBlbmRpbmdDb25jZXB0KSByZXR1cm47XG4gIGNvbnN0IG5leHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc3RhdGUubmV1dHJvbkZsdXggKyBkZWx0YSkpKTtcbiAgaWYgKG5leHQgIT09IHN0YXRlLm5ldXRyb25GbHV4KSB7XG4gICAgc3RhdGUubmV1dHJvbkZsdXggPSBuZXh0O1xuICAgIGNiPy5vblNmeD8uKCd1aScpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b2dnbGVWMUJyZWVkKHN0YXRlOiBSZWFjdG9yU3RhdGUsIGNiPzogU2ltQ2FsbGJhY2tzKTogdm9pZCB7XG4gIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdGF0ZS5wZW5kaW5nQ29uY2VwdCkgcmV0dXJuO1xuICBzdGF0ZS52MUJyZWVkT3BlbiA9ICFzdGF0ZS52MUJyZWVkT3BlbjtcbiAgY2I/Lm9uU2Z4Py4oJ3ZhbHZlJyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b2dnbGVWMkZlZWQoc3RhdGU6IFJlYWN0b3JTdGF0ZSwgY2I/OiBTaW1DYWxsYmFja3MpOiB2b2lkIHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnBlbmRpbmdDb25jZXB0KSByZXR1cm47XG4gIHN0YXRlLnYyRmVlZE9wZW4gPSAhc3RhdGUudjJGZWVkT3BlbjtcbiAgY2I/Lm9uU2Z4Py4oJ3ZhbHZlJyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjeWNsZVYzQ29vbGFudChzdGF0ZTogUmVhY3RvclN0YXRlLCBkZWx0YSA9IDEsIGNiPzogU2ltQ2FsbGJhY2tzKTogdm9pZCB7XG4gIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdGF0ZS5wZW5kaW5nQ29uY2VwdCkgcmV0dXJuO1xuICBpZiAoZGVsdGEgPT09IDEpIHtcbiAgICBzdGF0ZS52M0Nvb2xhbnRMZXZlbCA9IChzdGF0ZS52M0Nvb2xhbnRMZXZlbCArIDEpICUgNDtcbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS52M0Nvb2xhbnRMZXZlbCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIHN0YXRlLnYzQ29vbGFudExldmVsICsgZGVsdGEpKTtcbiAgfVxuICBjYj8ub25TZng/LigndmFsdmUnKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyaWdnZXJWNEZsdXNoKHN0YXRlOiBSZWFjdG9yU3RhdGUsIGNiPzogU2ltQ2FsbGJhY2tzKTogdm9pZCB7XG4gIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdGF0ZS5wZW5kaW5nQ29uY2VwdCkgcmV0dXJuO1xuICBpZiAoc3RhdGUudjRGbHVzaEFjdGl2ZSB8fCBzdGF0ZS52NEZsdXNoQ29vbGRvd24gPiAwIHx8IHN0YXRlLmRyYWluZWQpIHJldHVybjtcbiAgc3RhdGUudjRGbHVzaEFjdGl2ZSA9IHRydWU7XG4gIHN0YXRlLnY0Rmx1c2hUaW1lciA9IDQuNTtcbiAgc3RhdGUudjRGbHVzaENvb2xkb3duID0gMTEuMDtcbiAgY2I/Lm9uU2Z4Py4oJ2ZsdXNoJyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmlnZ2VyRnJlZXplRHJhaW5PclJlc3RhcnQoc3RhdGU6IFJlYWN0b3JTdGF0ZSwgY2I/OiBTaW1DYWxsYmFja3MpOiB2b2lkIHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnBlbmRpbmdDb25jZXB0KSByZXR1cm47XG4gIGlmICghc3RhdGUuZHJhaW5lZCkge1xuICAgIC8vIE1hbnVhbCBzYWZldHkgZHJpbGw6IG1lbHQgZnJlZXplIHBsdWcgJiBkcmFpbiBwYXNzaXZlbHlcbiAgICBzdGF0ZS5kcmFpbmVkID0gdHJ1ZTtcbiAgICBzdGF0ZS5mcmVlemVQbHVnTWVsdCA9IDEwMDtcbiAgICBzdGF0ZS5kcmFpblRhbmtUZW1wID0gc3RhdGUuY29yZVRlbXA7XG4gICAgc3RhdGUuZHJhaW5Db3VudCArPSAxO1xuICAgIHN0YXRlLm5ldXRyb25GbHV4ID0gTWF0aC5taW4oc3RhdGUubmV1dHJvbkZsdXgsIDI1KTtcbiAgICBjYj8ub25TZng/LignZHJhaW4nKTtcbiAgICBpZiAoIXN0YXRlLnNlZW5Db25jZXB0cy5mcmVlemVfcGx1Zykge1xuICAgICAgdHJpZ2dlckNvbmNlcHQoc3RhdGUsICdmcmVlemVfcGx1ZycsIGNiKTtcbiAgICB9XG4gIH0gZWxzZSBpZiAoc3RhdGUuZHJhaW5UYW5rVGVtcCA8PSA1MjApIHtcbiAgICAvLyBQdW1wIGNvb2xlZCBzYWx0IGJhY2sgdXAgaW50byBjb3JlXG4gICAgc3RhdGUuZHJhaW5lZCA9IGZhbHNlO1xuICAgIHN0YXRlLmZyZWV6ZVBsdWdNZWx0ID0gMDtcbiAgICBzdGF0ZS5jb3JlVGVtcCA9IE1hdGgubWF4KDUyMCwgc3RhdGUuZHJhaW5UYW5rVGVtcCk7XG4gICAgY2I/Lm9uU2Z4Py4oJ3ZhbHZlJyk7XG4gIH0gZWxzZSB7XG4gICAgY2I/Lm9uU2Z4Py4oJ2FsZXJ0Jyk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBTaW11bGF0aW9uKHN0YXRlOiBSZWFjdG9yU3RhdGUsIGR0OiBudW1iZXIsIGNiPzogU2ltQ2FsbGJhY2tzKTogdm9pZCB7XG4gIC8vIEFsd2F5cyBrZWVwIGdlbnRsZSBpZGxlIGFuaW1hdGlvbiBjbG9jayBydW5uaW5nIG9uIHRpdGxlIHNjcmVlblxuICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgc3RhdGUuZWxhcHNlZFRpbWUgKz0gZHQ7XG4gICAgc3RhdGUuY29yZVRlbXAgPSA2NjUgKyBNYXRoLnNpbihzdGF0ZS5lbGFwc2VkVGltZSAqIDAuOSkgKiAxNDtcbiAgICBzdGF0ZS5lbGVjdHJpY01XID0gNDQgKyBNYXRoLnNpbihzdGF0ZS5lbGFwc2VkVGltZSAqIDAuOSkgKiAzO1xuICAgIHN0YXRlLnNhbHREZW5zaXR5ID0gMi4wIC0gMC4wMDA1NSAqIChzdGF0ZS5jb3JlVGVtcCAtIDY1MCk7XG4gICAgc3RhdGUudjNDb29sYW50TGV2ZWwgPSAyO1xuICAgIHN0YXRlLnYxQnJlZWRPcGVuID0gdHJ1ZTtcbiAgICBzdGF0ZS52MkZlZWRPcGVuID0gdHJ1ZTtcbiAgICByZXR1cm47XG4gIH1cblxuICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RhdGUucGF1c2VkIHx8IHN0YXRlLnBlbmRpbmdDb25jZXB0IHx8IHN0YXRlLnN0YWdlSnVzdENvbXBsZXRlZCkge1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IHN0ZXBEdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgc3RhdGUuZWxhcHNlZFRpbWUgKz0gc3RlcER0O1xuICBjb25zdCBjZmcgPSBTVEFHRVNbc3RhdGUuc3RhZ2VJbmRleF07XG5cbiAgLy8gRHluYW1pYyBjaXR5IGdyaWQgZGVtYW5kIGluIFN0YWdlIDRcbiAgaWYgKGNmZy5keW5hbWljRGVtYW5kKSB7XG4gICAgc3RhdGUudGFyZ2V0TVcgPSBNYXRoLnJvdW5kKDQ2ICsgTWF0aC5zaW4oc3RhdGUuZWxhcHNlZFRpbWUgKiAwLjIyKSAqIDEyKTtcbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS50YXJnZXRNVyA9IGNmZy50YXJnZXRNVztcbiAgfVxuXG4gIC8vIEF0bW9zcGhlcmljIHByZXNzdXJlIGlzIEFMV0FZUyAxLjAwIGF0bVxuICBzdGF0ZS5wcmVzc3VyZUF0bSA9IDEuMDtcblxuICAvLyBGbHVzaCB0aW1lciAmIGNvb2xkb3duXG4gIGlmIChzdGF0ZS52NEZsdXNoQWN0aXZlKSB7XG4gICAgc3RhdGUudjRGbHVzaFRpbWVyID0gTWF0aC5tYXgoMCwgc3RhdGUudjRGbHVzaFRpbWVyIC0gc3RlcER0KTtcbiAgICAvLyBDbGVhbiBzY2FsZSwgY29ycm9zaW9uLCBhbmQgd2FzdGUgc21vb3RobHkgZHVyaW5nIGZsdXNoIHdhdmVcbiAgICBzdGF0ZS5waXBlU2NhbGUgPSBNYXRoLm1heCgwLCBzdGF0ZS5waXBlU2NhbGUgLSAxOSAqIHN0ZXBEdCk7XG4gICAgc3RhdGUuY29ycm9zaW9uID0gTWF0aC5tYXgoMiwgc3RhdGUuY29ycm9zaW9uIC0gOSAqIHN0ZXBEdCk7XG4gICAgc3RhdGUud2FzdGVJbmRleCA9IE1hdGgubWF4KDIsIHN0YXRlLndhc3RlSW5kZXggLSAxMCAqIHN0ZXBEdCk7XG4gICAgaWYgKHN0YXRlLnY0Rmx1c2hUaW1lciA8PSAwKSB7XG4gICAgICBzdGF0ZS52NEZsdXNoQWN0aXZlID0gZmFsc2U7XG4gICAgfVxuICB9IGVsc2UgaWYgKHN0YXRlLnY0Rmx1c2hDb29sZG93biA+IDApIHtcbiAgICBzdGF0ZS52NEZsdXNoQ29vbGRvd24gPSBNYXRoLm1heCgwLCBzdGF0ZS52NEZsdXNoQ29vbGRvd24gLSBzdGVwRHQpO1xuICB9XG5cbiAgLy8gSWYgZnVlbCBpcyBkcmFpbmVkIGludG8gdGhlIFBhc3NpdmUgQ29vbGluZyBUYW5rXG4gIGlmIChzdGF0ZS5kcmFpbmVkKSB7XG4gICAgc3RhdGUuZWZmZWN0aXZlRmlzc2lvbiA9IDA7XG4gICAgc3RhdGUuZWxlY3RyaWNNVyA9IE1hdGgubWF4KDAsIHN0YXRlLmVsZWN0cmljTVcgLSAzNSAqIHN0ZXBEdCk7XG4gICAgc3RhdGUuY29yZVRlbXAgPSBNYXRoLm1heCgzMTAsIHN0YXRlLmNvcmVUZW1wIC0gNDUgKiBzdGVwRHQpO1xuICAgIC8vIFBhc3NpdmUgYWlyLWZpbm5lZCBkcmFpbiB0YW5rIGNvb2xzIGRvd24gbmF0dXJhbGx5IHdpdGggemVybyBlbGVjdHJpY2l0eVxuICAgIHN0YXRlLmRyYWluVGFua1RlbXAgPSBNYXRoLm1heCgzNjAsIHN0YXRlLmRyYWluVGFua1RlbXAgLSA2OCAqIHN0ZXBEdCk7XG4gICAgc3RhdGUuc2FsdERlbnNpdHkgPSAyLjAgLSAwLjAwMDU1ICogKHN0YXRlLmRyYWluVGFua1RlbXAgLSA2NTApO1xuICAgIHN0YXRlLm50Y0RhbXBpbmcgPSAwO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIDEuIE5lZ2F0aXZlIFRlbXBlcmF0dXJlIENvZWZmaWNpZW50IChOVEMpIFBoeXNpY3NcbiAgLy8gSGlnaGVyIHRlbXAgLT4gbG93ZXIgbGlxdWlkIHNhbHQgZGVuc2l0eSAtPiBmZXdlciBmaXNzaW9ucyFcbiAgc3RhdGUuc2FsdERlbnNpdHkgPSBNYXRoLm1heCgxLjcyLCBNYXRoLm1pbigyLjIyLCAyLjAgLSAwLjAwMDU1ICogKHN0YXRlLmNvcmVUZW1wIC0gNjUwKSkpO1xuICBjb25zdCB0ZW1wQWJvdmVSZWYgPSBNYXRoLm1heCgwLCBzdGF0ZS5jb3JlVGVtcCAtIDY2MCk7XG4gIC8vIE5hdHVyYWwgZGFtcGluZyByZWFjaGVzIHVwIHRvIDU4JSBhdCBleHRyZW1lIHRlbXBzLCB2aXNpYmx5IGZpZ2h0aW5nIHJ1bmF3YXkgaGVhdFxuICBzdGF0ZS5udGNEYW1waW5nID0gTWF0aC5taW4oMC41OCwgdGVtcEFib3ZlUmVmIC8gNDIwKTtcblxuICAvLyBUcmlnZ2VyIE5UQyBleHBsYW5hdGlvbiBwb3B1cCB0aGUgZmlyc3QgdGltZSBOVEMgY2xlYXJseSBlbmdhZ2VzIGR1cmluZyBTdGFnZSAxLzJcbiAgaWYgKHN0YXRlLmNvcmVUZW1wID49IDcxNSAmJiAhc3RhdGUuc2VlbkNvbmNlcHRzLm50YyAmJiBzdGF0ZS50dXRvcmlhbFN0ZXAgPj0gMSkge1xuICAgIHRyaWdnZXJDb25jZXB0KHN0YXRlLCAnbnRjJywgY2IpO1xuICB9XG5cbiAgLy8gMi4gRmlzc2lvbiBUaGVybWFsIEdlbmVyYXRpb25cbiAgY29uc3QgZnVlbEZhY3RvciA9IE1hdGgubWF4KDAuMDgsIE1hdGgubWluKDEuMTUsIHN0YXRlLnUyMzNGdWVsIC8gNzUpKTtcbiAgY29uc3QgcmF3Rmlzc2lvbk1XID0gKHN0YXRlLm5ldXRyb25GbHV4IC8gMTAwKSAqIDExNSAqIGZ1ZWxGYWN0b3I7XG4gIHN0YXRlLmVmZmVjdGl2ZUZpc3Npb24gPSByYXdGaXNzaW9uTVcgKiAoMSAtIHN0YXRlLm50Y0RhbXBpbmcpO1xuXG4gIC8vIDMuIENvb2xhbnQgSGVhdCBFeHRyYWN0aW9uICYgU2NhbGUgQmxvY2thZ2VcbiAgY29uc3QgYmFzZUNvb2xhbnRSYXRpbyA9IENPT0xBTlRfUkFUSU9TW3N0YXRlLnYzQ29vbGFudExldmVsXSA/PyAwLjMzO1xuICBjb25zdCBzY2FsZUJsb2NrYWdlID0gMSAtIChzdGF0ZS5waXBlU2NhbGUgLyAxMDApICogMC41ODsgLy8gVXAgdG8gNTglIGZsb3cgbG9zcyB3aGVuIGVuY3J1c3RlZFxuICBjb25zdCBmbHVzaERpdmVydCA9IHN0YXRlLnY0Rmx1c2hBY3RpdmUgPyAwLjg1IDogMS4wO1xuICBjb25zdCBlZmZlY3RpdmVDb29sYW50ID0gYmFzZUNvb2xhbnRSYXRpbyAqIHNjYWxlQmxvY2thZ2UgKiBmbHVzaERpdmVydDtcblxuICAvLyBIZWF0IHRyYW5zZmVycmVkIHRvIHNlY29uZGFyeSB0dXJiaW5lIGxvb3AgZGVwZW5kcyBvbiB0ZW1wZXJhdHVyZSBoZWFkIGFib3ZlIDQzMFx1MDBCMENcbiAgY29uc3QgdGVtcEhlYWQgPSBNYXRoLm1heCgwLCAoc3RhdGUuY29yZVRlbXAgLSA0MzApIC8gMjYwKTtcbiAgY29uc3QgaGVhdEV4dHJhY3RlZE1XID0gZWZmZWN0aXZlQ29vbGFudCAqIHRlbXBIZWFkICogMTEwO1xuICBjb25zdCBhbWJpZW50TG9zc01XID0gTWF0aC5tYXgoMCwgKHN0YXRlLmNvcmVUZW1wIC0gMzAwKSAqIDAuMDE4KTtcblxuICAvLyBDb3JlIHRlbXBlcmF0dXJlIGRpZmZlcmVudGlhbFxuICBjb25zdCBuZXRUaGVybWFsTVcgPSBzdGF0ZS5lZmZlY3RpdmVGaXNzaW9uIC0gaGVhdEV4dHJhY3RlZE1XIC0gYW1iaWVudExvc3NNVztcbiAgc3RhdGUuY29yZVRlbXAgPSBNYXRoLm1heCgzMjAsIE1hdGgubWluKDk0MCwgc3RhdGUuY29yZVRlbXAgKyBuZXRUaGVybWFsTVcgKiAwLjg1ICogc3RlcER0KSk7XG5cbiAgLy8gRWxlY3RyaWNhbCBNVyAoaGlnaC1lZmZpY2llbmN5IEJyYXl0b24vUmFua2luZSBtb2x0ZW4tc2FsdCB0dXJiaW5lIH40OCUgdGhlcm1hbCBlZmZpY2llbmN5KVxuICBjb25zdCB0YXJnZXRFbGVjdHJpYyA9IE1hdGgubWF4KDAsIGhlYXRFeHRyYWN0ZWRNVyAqIDAuNTgpO1xuICBzdGF0ZS5lbGVjdHJpY01XICs9ICh0YXJnZXRFbGVjdHJpYyAtIHN0YXRlLmVsZWN0cmljTVcpICogTWF0aC5taW4oMSwgc3RlcER0ICogNC41KTtcblxuICAvLyA0LiBUaG9yaXVtLTIzMiAtPiBVLTIzMyBGdWVsIEJyZWVkaW5nIExvb3BcbiAgaWYgKGNmZy5lbmFibGVCcmVlZGluZykge1xuICAgIC8vIEJ1cm4gVS0yMzMgc2xvd2x5IHByb3BvcnRpb25hbCB0byBmaXNzaW9uXG4gICAgY29uc3QgYnVyblJhdGUgPSAoc3RhdGUuZWZmZWN0aXZlRmlzc2lvbiAvIDEwMCkgKiAxLjQ1O1xuICAgIHN0YXRlLnUyMzNGdWVsID0gTWF0aC5tYXgoOCwgc3RhdGUudTIzM0Z1ZWwgLSBidXJuUmF0ZSAqIHN0ZXBEdCk7XG5cbiAgICBpZiAoc3RhdGUudjFCcmVlZE9wZW4gJiYgc3RhdGUubmV1dHJvbkZsdXggPiAxNSAmJiBzdGF0ZS50aG9yaXVtQmxhbmtldCA+IDEpIHtcbiAgICAgIC8vIFN0cmF5IG5ldXRyb25zIGNvbnZlcnQgVGgtMjMyIC0+IFBhLTIzMyAtPiBVLTIzM1xuICAgICAgc3RhdGUuYnJlZWRpbmdSYXRlID0gKHN0YXRlLm5ldXRyb25GbHV4IC8gMTAwKSAqIDMuMTtcbiAgICAgIGNvbnN0IHByZXZCdWZmZXIgPSBzdGF0ZS5icmVkVTIzM0J1ZmZlcjtcbiAgICAgIHN0YXRlLmJyZWRVMjMzQnVmZmVyID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5icmVkVTIzM0J1ZmZlciArIHN0YXRlLmJyZWVkaW5nUmF0ZSAqIHN0ZXBEdCk7XG4gICAgICBzdGF0ZS50aG9yaXVtQmxhbmtldCA9IE1hdGgubWF4KDEwLCBzdGF0ZS50aG9yaXVtQmxhbmtldCAtIDAuMTIgKiBzdGVwRHQpO1xuICAgICAgaWYgKHByZXZCdWZmZXIgPCA2MCAmJiBzdGF0ZS5icmVkVTIzM0J1ZmZlciA+PSA2MCkge1xuICAgICAgICBjYj8ub25TZng/LignYnJlZWQnKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc3RhdGUuYnJlZWRpbmdSYXRlID0gMDtcbiAgICB9XG5cbiAgICBpZiAoc3RhdGUudjJGZWVkT3BlbiAmJiBzdGF0ZS5icmVkVTIzM0J1ZmZlciA+IDAuNSAmJiBzdGF0ZS51MjMzRnVlbCA8IDk4KSB7XG4gICAgICBjb25zdCB0cmFuc2ZlciA9IE1hdGgubWluKHN0YXRlLmJyZWRVMjMzQnVmZmVyLCA0LjIgKiBzdGVwRHQpO1xuICAgICAgc3RhdGUuYnJlZFUyMzNCdWZmZXIgLT0gdHJhbnNmZXI7XG4gICAgICBzdGF0ZS51MjMzRnVlbCA9IE1hdGgubWluKDEwMCwgc3RhdGUudTIzM0Z1ZWwgKyB0cmFuc2ZlciAqIDAuOTUpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICAvLyBLZWVwIGZ1ZWwgaGVhbHRoeSBpbiBTdGFnZSAxIHR1dG9yaWFsXG4gICAgc3RhdGUudTIzM0Z1ZWwgPSBNYXRoLm1heCg3Niwgc3RhdGUudTIzM0Z1ZWwgLSAwLjA4ICogc3RlcER0KTtcbiAgICBzdGF0ZS5icmVlZGluZ1JhdGUgPSAwO1xuICB9XG5cbiAgLy8gNS4gUGlwZSBTY2FsZSBCdWlsZHVwLCBDb3Jyb3Npb24gJiBXYXN0ZVxuICBpZiAoY2ZnLmVuYWJsZVNjYWxlICYmICFzdGF0ZS52NEZsdXNoQWN0aXZlKSB7XG4gICAgY29uc3QgaGVhdFN0cmVzcyA9IHN0YXRlLmNvcmVUZW1wID4gNzU1ID8gMSArIChzdGF0ZS5jb3JlVGVtcCAtIDc1NSkgLyA2NSA6IDAuNztcbiAgICBjb25zdCBzY2FsZUdyb3d0aCA9ICgwLjk1ICsgKHN0YXRlLmVsZWN0cmljTVcgLyA2MCkgKiAwLjg1KSAqIGhlYXRTdHJlc3M7XG4gICAgc3RhdGUucGlwZVNjYWxlID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5waXBlU2NhbGUgKyBzY2FsZUdyb3d0aCAqIHN0ZXBEdCk7XG5cbiAgICBpZiAoc3RhdGUuY29yZVRlbXAgPiA3NjAgfHwgc3RhdGUucGlwZVNjYWxlID4gNDUpIHtcbiAgICAgIHN0YXRlLmNvcnJvc2lvbiA9IE1hdGgubWluKDEwMCwgc3RhdGUuY29ycm9zaW9uICsgKDAuNjUgKyBzdGF0ZS5waXBlU2NhbGUgKiAwLjAxNSkgKiBzdGVwRHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGF0ZS5jb3Jyb3Npb24gPSBNYXRoLm1heCg0LCBzdGF0ZS5jb3Jyb3Npb24gLSAwLjE1ICogc3RlcER0KTtcbiAgICB9XG5cbiAgICBjb25zdCB3YXN0ZUdyb3d0aCA9IChzdGF0ZS5lZmZlY3RpdmVGaXNzaW9uIC8gMTAwKSAqIChzdGF0ZS52MUJyZWVkT3BlbiA/IDAuMzUgOiAwLjU1KTtcbiAgICBzdGF0ZS53YXN0ZUluZGV4ID0gTWF0aC5taW4oMTAwLCBzdGF0ZS53YXN0ZUluZGV4ICsgd2FzdGVHcm93dGggKiBzdGVwRHQpO1xuICB9IGVsc2UgaWYgKCFzdGF0ZS52NEZsdXNoQWN0aXZlKSB7XG4gICAgLy8gR2VudGxlIHdhc3RlIHRyYWNraW5nIGluIGVhcmx5IHN0YWdlc1xuICAgIHN0YXRlLndhc3RlSW5kZXggPSBNYXRoLm1pbigyNSwgc3RhdGUud2FzdGVJbmRleCArIDAuMDggKiBzdGVwRHQpO1xuICB9XG5cbiAgLy8gNi4gUGFzc2l2ZSBGcmVlemUgUGx1ZyBQaHlzaWNzICg+IDg1MFx1MDBCMEMgbWVsdHMgcGx1ZyBhdXRvbWF0aWNhbGx5ISlcbiAgaWYgKHN0YXRlLmNvcmVUZW1wID4gODUwKSB7XG4gICAgY29uc3QgbWVsdFNwZWVkID0gMjggKyAoc3RhdGUuY29yZVRlbXAgLSA4NTApICogMC45O1xuICAgIGNvbnN0IHByZXZNZWx0ID0gc3RhdGUuZnJlZXplUGx1Z01lbHQ7XG4gICAgc3RhdGUuZnJlZXplUGx1Z01lbHQgPSBNYXRoLm1pbigxMDAsIHN0YXRlLmZyZWV6ZVBsdWdNZWx0ICsgbWVsdFNwZWVkICogc3RlcER0KTtcbiAgICBpZiAocHJldk1lbHQgPCAyNSAmJiBzdGF0ZS5mcmVlemVQbHVnTWVsdCA+PSAyNSkge1xuICAgICAgY2I/Lm9uU2Z4Py4oJ2FsZXJ0Jyk7XG4gICAgfVxuICAgIGlmIChzdGF0ZS5mcmVlemVQbHVnTWVsdCA+PSAxMDApIHtcbiAgICAgIHN0YXRlLmRyYWluZWQgPSB0cnVlO1xuICAgICAgc3RhdGUuZHJhaW5UYW5rVGVtcCA9IHN0YXRlLmNvcmVUZW1wO1xuICAgICAgc3RhdGUuZHJhaW5Db3VudCArPSAxO1xuICAgICAgc3RhdGUubmV1dHJvbkZsdXggPSBNYXRoLm1pbihzdGF0ZS5uZXV0cm9uRmx1eCwgMjUpO1xuICAgICAgY2I/Lm9uU2Z4Py4oJ2RyYWluJyk7XG4gICAgICBpZiAoIXN0YXRlLnNlZW5Db25jZXB0cy5mcmVlemVfcGx1Zykge1xuICAgICAgICB0cmlnZ2VyQ29uY2VwdChzdGF0ZSwgJ2ZyZWV6ZV9wbHVnJywgY2IpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS5mcmVlemVQbHVnTWVsdCA9IE1hdGgubWF4KDAsIHN0YXRlLmZyZWV6ZVBsdWdNZWx0IC0gMjIgKiBzdGVwRHQpO1xuICB9XG5cbiAgLy8gNy4gUGxhbnQgSW50ZWdyaXR5IChvbmx5IGRlZ3JhZGVzIHVuZGVyIGV4dHJlbWUgbmVnbGVjdGVkIGNvcnJvc2lvbiA+IDg4JSlcbiAgaWYgKHN0YXRlLmNvcnJvc2lvbiA+IDg4KSB7XG4gICAgc3RhdGUuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgc3RhdGUuaW50ZWdyaXR5IC0gNS41ICogc3RlcER0KTtcbiAgICBzdGF0ZS5saXZlcyA9IHN0YXRlLmludGVncml0eSA+IDY2ID8gMyA6IHN0YXRlLmludGVncml0eSA+IDMzID8gMiA6IHN0YXRlLmludGVncml0eSA+IDAgPyAxIDogMDtcbiAgICBpZiAoc3RhdGUuaW50ZWdyaXR5IDw9IDApIHtcbiAgICAgIHN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICBjYj8ub25TZng/LignYWxlcnQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH1cblxuICAvLyA4LiBUdXRvcmlhbCBQcm9ncmVzc2lvbiAoU3RhZ2UgMClcbiAgaWYgKHN0YXRlLnN0YWdlSW5kZXggPT09IDAgJiYgIXN0YXRlLnR1dG9yaWFsRG9uZSkge1xuICAgIGlmIChzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDAgJiYgc3RhdGUubmV1dHJvbkZsdXggPj0gNDUpIHtcbiAgICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICBjYj8ub25TZng/LignYnJlZWQnKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiBzdGF0ZS52M0Nvb2xhbnRMZXZlbCA+PSAyKSB7XG4gICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgY2I/Lm9uU2Z4Py4oJ2JyZWVkJyk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDIgJiYgTWF0aC5hYnMoc3RhdGUuZWxlY3RyaWNNVyAtIHN0YXRlLnRhcmdldE1XKSA8PSBjZmcudG9sZXJhbmNlTVcpIHtcbiAgICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgfVxuICB9XG5cbiAgLy8gOS4gWmVyby1DYXJib24gR2VuZXJhdGlvbiAmIFN0YWdlIE9iamVjdGl2ZSBQcm9ncmVzc1xuICBzdGF0ZS56ZXJvQ2FyYm9uTVdoICs9IChzdGF0ZS5lbGVjdHJpY01XIC8gMzYwMCkgKiBzdGVwRHQgKiAzMDsgLy8gU2NhbGVkIGZvciBsaXZlbHkgZWR1Y2F0aW9uYWwgcmVhZG91dFxuXG4gIGNvbnN0IGluUG93ZXJCYW5kID0gTWF0aC5hYnMoc3RhdGUuZWxlY3RyaWNNVyAtIHN0YXRlLnRhcmdldE1XKSA8PSBjZmcudG9sZXJhbmNlTVc7XG4gIGNvbnN0IHNhZmVUZW1wID0gc3RhdGUuY29yZVRlbXAgPj0gNTUwICYmIHN0YXRlLmNvcmVUZW1wIDw9IDgyMDtcbiAgY29uc3QgY2xlYW5Cb251cyA9IHN0YXRlLnBpcGVTY2FsZSA8IDQ1ICYmIHN0YXRlLmNvcnJvc2lvbiA8IDU1O1xuXG4gIGlmIChpblBvd2VyQmFuZCAmJiBzYWZlVGVtcCkge1xuICAgIHN0YXRlLnN0ZWFkeVNlY29uZHMgKz0gc3RlcER0O1xuICAgIGNvbnN0IHB0cyA9IE1hdGgucm91bmQoKDEyICsgKGNsZWFuQm9udXMgPyA2IDogMCkpICogc3RlcER0ICogMTApO1xuICAgIHN0YXRlLnNjb3JlICs9IHB0cztcbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS5zdGVhZHlTZWNvbmRzID0gTWF0aC5tYXgoMCwgc3RhdGUuc3RlYWR5U2Vjb25kcyAtIHN0ZXBEdCAqIDAuMjUpO1xuICB9XG5cbiAgc3RhdGUuc3RhZ2VQcm9ncmVzcyA9IE1hdGgubWluKDEsIHN0YXRlLnN0ZWFkeVNlY29uZHMgLyBjZmcucmVxdWlyZWRTdGVhZHlTZWNvbmRzKTtcblxuICBpZiAoc3RhdGUuc3RhZ2VQcm9ncmVzcyA+PSAxICYmICFzdGF0ZS5zdGFnZUp1c3RDb21wbGV0ZWQpIHtcbiAgICBzdGF0ZS5zdGFnZUp1c3RDb21wbGV0ZWQgPSB0cnVlO1xuICAgIHN0YXRlLnNjb3JlICs9IDI1MCArIE1hdGgucm91bmQoKDEwMCAtIHN0YXRlLndhc3RlSW5kZXgpICogMyk7XG4gICAgY2I/Lm9uU2Z4Py4oJ3N0YWdlJyk7XG4gICAgY2I/Lm9uU3RhZ2VDb21wbGV0ZT8uKCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNhZmV0eUdyYWRlKHN0YXRlOiBSZWFjdG9yU3RhdGUpOiBzdHJpbmcge1xuICBjb25zdCBwZW5hbHR5ID0gc3RhdGUuY29ycm9zaW9uICogMC40ICsgc3RhdGUud2FzdGVJbmRleCAqIDAuMzUgKyAoMTAwIC0gc3RhdGUuaW50ZWdyaXR5KSAqIDAuNjtcbiAgaWYgKHBlbmFsdHkgPCAxOCkgcmV0dXJuICdBKyc7XG4gIGlmIChwZW5hbHR5IDwgMzQpIHJldHVybiAnQSc7XG4gIGlmIChwZW5hbHR5IDwgNTIpIHJldHVybiAnQisnO1xuICByZXR1cm4gJ0InO1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBSZWFjdG9yQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENPTkNFUFRfQ0FSRFMsIEdMT1NTQVJZX0VOVFJJRVMsIFNUQUdFUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBTY2hlbWF0aWNSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHtcbiAgYWRqdXN0TmV1dHJvbkZsdXgsXG4gIGNyZWF0ZUluaXRpYWxTdGF0ZSxcbiAgY3ljbGVWM0Nvb2xhbnQsXG4gIGdldFNhZmV0eUdyYWRlLFxuICBsb2FkU3RhZ2UsXG4gIFNpbUNhbGxiYWNrcyxcbiAgc3RlcFNpbXVsYXRpb24sXG4gIHRvZ2dsZVYxQnJlZWQsXG4gIHRvZ2dsZVYyRmVlZCxcbiAgdHJpZ2dlckNvbmNlcHQsXG4gIHRyaWdnZXJGcmVlemVEcmFpbk9yUmVzdGFydCxcbiAgdHJpZ2dlclY0Rmx1c2hcbn0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IENvbmNlcHRJZCwgUmVhY3RvclN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IENPT0xBTlRfTEFCRUxTID0gWycwJScsICczMyUnLCAnNjYlJywgJzEwMCUnXTtcblxuaW50ZXJmYWNlIFNhdmVkUHJvZ3Jlc3Mge1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgbWF4U3RhZ2U6IG51bWJlcjtcbn1cblxuZnVuY3Rpb24gZWw8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gIGNvbnN0IG5vZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghbm9kZSkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIERPTSBlbGVtZW50ICMke2lkfWApO1xuICByZXR1cm4gbm9kZSBhcyBUO1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNhbnZhcyA9IGVsPEhUTUxDYW52YXNFbGVtZW50Pignc2NoZW1hdGljLWNhbnZhcycpO1xuICBjb25zdCByZW5kZXJlciA9IG5ldyBTY2hlbWF0aWNSZW5kZXJlcihjYW52YXMpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBSZWFjdG9yQXVkaW8oKTtcbiAgY29uc3Qgc3RhdGU6IFJlYWN0b3JTdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xuXG4gIC8vIFBvcHVsYXRlIEdsb3NzYXJ5IGVudHJpZXMgb25jZVxuICBjb25zdCBnbG9zc2FyeUxpc3QgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2dsb3NzYXJ5LWxpc3QnKTtcbiAgZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9IEdMT1NTQVJZX0VOVFJJRVMubWFwKFxuICAgIChlbnRyeSkgPT5cbiAgICAgIGA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPjxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtlbnRyeS50ZXJtfTwvZGl2PjxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2VudHJ5LmRlZmluaXRpb259PC9kaXY+PC9kaXY+YFxuICApLmpvaW4oJycpO1xuXG4gIC8vIExvYWQgc2F2ZWQgcHJvZ3Jlc3MgYXN5bmNocm9ub3VzbHlcbiAgbGV0IHNhdmVkOiBTYXZlZFByb2dyZXNzID0geyBiZXN0U2NvcmU6IDAsIG1heFN0YWdlOiAwIH07XG4gIHZvaWQgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3M+KCd0aG9yaXVtX2NvcmVfcm91dGVyX3NhdmUnLCBzYXZlZCkudGhlbigoZGF0YSkgPT4ge1xuICAgIGlmIChkYXRhICYmIHR5cGVvZiBkYXRhLmJlc3RTY29yZSA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNhdmVkID0gZGF0YTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFByZWxvYWQgYXVkaW8gYXNzZXRzIGluIGJhY2tncm91bmRcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgLy8gRE9NIFJlZmVyZW5jZXNcbiAgY29uc3QgaHVkTGF5ZXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2h1ZC1sYXllcicpO1xuICBjb25zdCB0aXRsZU92ZXJsYXkgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3RpdGxlLW92ZXJsYXknKTtcbiAgY29uc3QgY29uY2VwdE1vZGFsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdjb25jZXB0LW1vZGFsJyk7XG4gIGNvbnN0IGdsb3NzYXJ5TW9kYWwgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2dsb3NzYXJ5LW1vZGFsJyk7XG4gIGNvbnN0IHN0YWdlTW9kYWwgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3N0YWdlLW1vZGFsJyk7XG4gIGNvbnN0IHR1dG9yaWFsQmFubmVyID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd0dXRvcmlhbC1iYW5uZXInKTtcblxuICBjb25zdCBidG5TdGFydCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YXJ0LWdhbWUnKTtcbiAgY29uc3QgYnRuQ29uY2VwdENvbnRpbnVlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY29uY2VwdC1jb250aW51ZScpO1xuICBjb25zdCBidG5HbG9zc2FyeSA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWdsb3NzYXJ5Jyk7XG4gIGNvbnN0IGJ0bkdsb3NzYXJ5Q2xvc2UgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1nbG9zc2FyeS1jbG9zZScpO1xuICBjb25zdCBidG5NdXRlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpO1xuICBjb25zdCBidG5QYXVzZSA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXBhdXNlJyk7XG4gIGNvbnN0IGJ0blN0YWdlTmV4dCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YWdlLW5leHQnKTtcblxuICBjb25zdCBidG5GbHV4RG93biA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWZsdXgtZG93bicpO1xuICBjb25zdCBidG5GbHV4VXAgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1mbHV4LXVwJyk7XG4gIGNvbnN0IGJ0blYxID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdjEnKTtcbiAgY29uc3QgYnRuVjIgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi12MicpO1xuICBjb25zdCBidG5WMyA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXYzJyk7XG4gIGNvbnN0IGJ0blY0ID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdjQnKTtcbiAgY29uc3QgYnRuRHJhaW4gPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1kcmFpbicpO1xuXG4gIC8vIEhVRCByZWFkb3V0c1xuICBjb25zdCBzdGFnZUJhZGdlID0gZWw8SFRNTFNwYW5FbGVtZW50Pignc3RhZ2UtYmFkZ2UnKTtcbiAgY29uc3Qgc3RhZ2VUaXRsZSA9IGVsPEhUTUxEaXZFbGVtZW50Pignc3RhZ2UtdGl0bGUnKTtcbiAgY29uc3Qgc3RhZ2VHb2FsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdzdGFnZS1nb2FsJyk7XG4gIGNvbnN0IHR1dFN0ZXBUYWcgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd0dXQtc3RlcC10YWcnKTtcbiAgY29uc3QgdHV0Q29weSA9IGVsPEhUTUxEaXZFbGVtZW50PigndHV0LWNvcHknKTtcblxuICBjb25zdCBjaGlwVGVtcCA9IGVsPEhUTUxEaXZFbGVtZW50PignY2hpcC10ZW1wJyk7XG4gIGNvbnN0IHZhbFRlbXAgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtdGVtcCcpO1xuICBjb25zdCBiYXJUZW1wID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdiYXItdGVtcCcpO1xuICBjb25zdCBjaGlwUG93ZXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2NoaXAtcG93ZXInKTtcbiAgY29uc3QgdmFsUG93ZXIgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtcG93ZXInKTtcbiAgY29uc3QgYmFyUG93ZXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2Jhci1wb3dlcicpO1xuICBjb25zdCBjaGlwRnVlbCA9IGVsPEhUTUxEaXZFbGVtZW50PignY2hpcC1mdWVsJyk7XG4gIGNvbnN0IHZhbEZ1ZWwgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtZnVlbCcpO1xuICBjb25zdCBiYXJGdWVsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdiYXItZnVlbCcpO1xuICBjb25zdCBjaGlwU2NhbGUgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2NoaXAtc2NhbGUnKTtcbiAgY29uc3QgdmFsU2NhbGUgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtc2NhbGUnKTtcbiAgY29uc3QgYmFyU2NhbGUgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2Jhci1zY2FsZScpO1xuXG4gIGNvbnN0IHZhbEZsdXggPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtZmx1eCcpO1xuICBjb25zdCBzdWJWMSA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi12MScpO1xuICBjb25zdCBzdWJWMiA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi12MicpO1xuICBjb25zdCBzdWJWMyA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi12MycpO1xuICBjb25zdCBzdWJWNCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi12NCcpO1xuICBjb25zdCBsYmxEcmFpbiA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ2xibC1kcmFpbicpO1xuICBjb25zdCBzdWJEcmFpbiA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi1kcmFpbicpO1xuXG4gIGZ1bmN0aW9uIHNob3dDb25jZXB0TW9kYWwoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX0NBUkRTW2lkXTtcbiAgICBlbDxIVE1MRGl2RWxlbWVudD4oJ2NvbmNlcHQta2lja2VyJykudGV4dENvbnRlbnQgPSBjYXJkLmtpY2tlcjtcbiAgICBlbDxIVE1MSGVhZGluZ0VsZW1lbnQ+KCdjb25jZXB0LXRpdGxlJykudGV4dENvbnRlbnQgPSBjYXJkLnRpdGxlO1xuICAgIGVsPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignY29uY2VwdC1wbGFpbicpLnRleHRDb250ZW50ID0gY2FyZC5wbGFpbjtcbiAgICBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdjb25jZXB0LXJlYWx3b3JsZCcpLnRleHRDb250ZW50ID0gY2FyZC5yZWFsV29ybGQ7XG4gICAgZWw8SFRNTFNwYW5FbGVtZW50PignY29uY2VwdC1hY3Rpb24nKS50ZXh0Q29udGVudCA9IGNhcmQuYWN0aW9uO1xuICAgIGNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH1cblxuICBmdW5jdGlvbiBzaG93U3RhZ2VNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSBTVEFHRVNbc3RhdGUuc3RhZ2VJbmRleF07XG4gICAgY29uc3QgaXNGaW5hbCA9IHN0YXRlLnN0YWdlSW5kZXggPj0gU1RBR0VTLmxlbmd0aCAtIDE7XG4gICAgZWw8SFRNTERpdkVsZW1lbnQ+KCdzdGFnZS1tb2RhbC1raWNrZXInKS50ZXh0Q29udGVudCA9IGlzRmluYWwgPyAnU0FOREJPWCBDT01QTEVURScgOiBgJHtjZmcuYmFkZ2V9IENPTVBMRVRFYDtcbiAgICBlbDxIVE1MSGVhZGluZ0VsZW1lbnQ+KCdzdGFnZS1tb2RhbC10aXRsZScpLnRleHRDb250ZW50ID0gY2ZnLmNvbXBsZXRlVGl0bGU7XG4gICAgZWw8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdzdGFnZS1tb2RhbC1kZXNjJykudGV4dENvbnRlbnQgPSBjZmcuY29tcGxldGVTdW1tYXJ5O1xuICAgIGVsPEhUTUxEaXZFbGVtZW50Pignc3RhdC1td2gnKS50ZXh0Q29udGVudCA9IGAke3N0YXRlLnplcm9DYXJib25NV2gudG9GaXhlZCgxKX0gTVdoYDtcbiAgICBlbDxIVE1MRGl2RWxlbWVudD4oJ3N0YXQtZ3JhZGUnKS50ZXh0Q29udGVudCA9IGdldFNhZmV0eUdyYWRlKHN0YXRlKTtcbiAgICBlbDxIVE1MRGl2RWxlbWVudD4oJ3N0YXQtd2FzdGUnKS50ZXh0Q29udGVudCA9IGAke01hdGgubWF4KDAsIE1hdGgucm91bmQoMTAwIC0gc3RhdGUud2FzdGVJbmRleCkpfSVgO1xuICAgIGVsPEhUTUxEaXZFbGVtZW50Pignc3RhdC1zY29yZScpLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcbiAgICBidG5TdGFnZU5leHQudGV4dENvbnRlbnQgPSBpc0ZpbmFsID8gJ0NvbnRpbnVlIEVuZGxlc3MgU2FuZGJveCcgOiBgU3RhcnQgJHtTVEFHRVNbc3RhdGUuc3RhZ2VJbmRleCArIDFdLmJhZGdlfWA7XG4gICAgc3RhZ2VNb2RhbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG5cbiAgICBpZiAoc3RhdGUuc2NvcmUgPiBzYXZlZC5iZXN0U2NvcmUgfHwgc3RhdGUuc3RhZ2VJbmRleCA+IHNhdmVkLm1heFN0YWdlKSB7XG4gICAgICBzYXZlZCA9IHtcbiAgICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heChzYXZlZC5iZXN0U2NvcmUsIHN0YXRlLnNjb3JlKSxcbiAgICAgICAgbWF4U3RhZ2U6IE1hdGgubWF4KHNhdmVkLm1heFN0YWdlLCBzdGF0ZS5zdGFnZUluZGV4KVxuICAgICAgfTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCd0aG9yaXVtX2NvcmVfcm91dGVyX3NhdmUnLCBzYXZlZCk7XG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc2hvd0dhbWVPdmVyTW9kYWwoKTogdm9pZCB7XG4gICAgZWw8SFRNTERpdkVsZW1lbnQ+KCdzdGFnZS1tb2RhbC1raWNrZXInKS50ZXh0Q29udGVudCA9ICdNQUlOVEVOQU5DRSBPVkVSSEFVTCBSRVFVSVJFRCc7XG4gICAgZWw8SFRNTEhlYWRpbmdFbGVtZW50Pignc3RhZ2UtbW9kYWwtdGl0bGUnKS50ZXh0Q29udGVudCA9ICdDb3Jyb3Npb24gTGltaXQgUmVhY2hlZCc7XG4gICAgZWw8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdzdGFnZS1tb2RhbC1kZXNjJykudGV4dENvbnRlbnQgPVxuICAgICAgJ0hpZ2ggc2FsdCBjb3Jyb3Npb24gZGFtYWdlZCB0aGUgcHJpbWFyeSBsb29wLiBSZW1lbWJlciB0byBydW4gQ2hlbWljYWwgRmx1c2ggKFY0KSB3aGVuZXZlciBTY2FsZSAmIENvcnJvc2lvbiBjbGltYiwgYW5kIGtlZXAgQ29yZSBUZW1wIGluIHRoZSA2MjBcdTIwMTM3NDBcdTAwQjBDIHN3ZWV0IHNwb3QhJztcbiAgICBlbDxIVE1MRGl2RWxlbWVudD4oJ3N0YXQtbXdoJykudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS56ZXJvQ2FyYm9uTVdoLnRvRml4ZWQoMSl9IE1XaGA7XG4gICAgZWw8SFRNTERpdkVsZW1lbnQ+KCdzdGF0LWdyYWRlJykudGV4dENvbnRlbnQgPSAnQyc7XG4gICAgZWw8SFRNTERpdkVsZW1lbnQ+KCdzdGF0LXdhc3RlJykudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCgwLCBNYXRoLnJvdW5kKDEwMCAtIHN0YXRlLndhc3RlSW5kZXgpKX0lYDtcbiAgICBlbDxIVE1MRGl2RWxlbWVudD4oJ3N0YXQtc2NvcmUnKS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zY29yZSk7XG4gICAgYnRuU3RhZ2VOZXh0LnRleHRDb250ZW50ID0gJ1Jlc3RhcnQgU2hpZnQnO1xuICAgIHN0YWdlTW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgY29uc3QgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MgPSB7XG4gICAgb25TZng6IChuYW1lKSA9PiBhdWRpby5wbGF5U2Z4KG5hbWUpLFxuICAgIG9uQ29uY2VwdDogKGlkKSA9PiBzaG93Q29uY2VwdE1vZGFsKGlkKSxcbiAgICBvblN0YWdlQ29tcGxldGU6ICgpID0+IHNob3dTdGFnZU1vZGFsKClcbiAgfTtcblxuICBmdW5jdGlvbiBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBhdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgc3RhZ2VNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIHN0YXRlLnNjb3JlID0gMDtcbiAgICBzdGF0ZS56ZXJvQ2FyYm9uTVdoID0gMDtcbiAgICBzdGF0ZS5pbnRlZ3JpdHkgPSAxMDA7XG4gICAgc3RhdGUubGl2ZXMgPSAzO1xuICAgIGxvYWRTdGFnZShzdGF0ZSwgMCwgY2FsbGJhY2tzKTtcbiAgICBzeW5jSHVkKCk7XG4gIH1cblxuICBmdW5jdGlvbiBkaXNtaXNzQ29uY2VwdCgpOiB2b2lkIHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICBzdGF0ZS5wZW5kaW5nQ29uY2VwdCA9IG51bGw7XG4gICAgc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgc3luY0h1ZCgpO1xuICB9XG5cbiAgLy8gQnV0dG9uIGxpc3RlbmVyc1xuICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHN0YXJ0R2FtZSgpKTtcbiAgYnRuQ29uY2VwdENvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZGlzbWlzc0NvbmNlcHQoKSk7XG5cbiAgYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBhdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgIHN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH0pO1xuXG4gIGJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8ucGxheVNmeCgndWknKTtcbiAgICBnbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICBpZiAoIXN0YXRlLnBlbmRpbmdDb25jZXB0ICYmICFzdGF0ZS5zdGFnZUp1c3RDb21wbGV0ZWQpIHtcbiAgICAgIHN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIH1cbiAgfSk7XG5cbiAgYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQnO1xuICB9KTtcblxuICBidG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RhdGUucGVuZGluZ0NvbmNlcHQpIHJldHVybjtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgc3RhdGUucGF1c2VkID0gIXN0YXRlLnBhdXNlZDtcbiAgICBidG5QYXVzZS50ZXh0Q29udGVudCA9IHN0YXRlLnBhdXNlZCA/ICdSZXN1bWUnIDogJ1BhdXNlJztcbiAgfSk7XG5cbiAgYnRuU3RhZ2VOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYXVkaW8ucGxheVNmeCgndWknKTtcbiAgICBzdGFnZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBzdGF0ZS5pbnRlZ3JpdHkgPSAxMDA7XG4gICAgICBzdGF0ZS5saXZlcyA9IDM7XG4gICAgICBsb2FkU3RhZ2Uoc3RhdGUsIHN0YXRlLnN0YWdlSW5kZXgsIGNhbGxiYWNrcyk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5zdGFnZUluZGV4IDwgU1RBR0VTLmxlbmd0aCAtIDEpIHtcbiAgICAgIGxvYWRTdGFnZShzdGF0ZSwgc3RhdGUuc3RhZ2VJbmRleCArIDEsIGNhbGxiYWNrcyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEVuZGxlc3Mgc2FuZGJveCBjb250aW51YXRpb25cbiAgICAgIHN0YXRlLnN0YWdlSnVzdENvbXBsZXRlZCA9IGZhbHNlO1xuICAgICAgc3RhdGUuc3RlYWR5U2Vjb25kcyA9IDA7XG4gICAgICBzdGF0ZS5zdGFnZVByb2dyZXNzID0gMDtcbiAgICB9XG4gICAgc3luY0h1ZCgpO1xuICB9KTtcblxuICBidG5GbHV4RG93bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGFkanVzdE5ldXRyb25GbHV4KHN0YXRlLCAtNSwgY2FsbGJhY2tzKTtcbiAgICBzeW5jSHVkKCk7XG4gIH0pO1xuXG4gIGJ0bkZsdXhVcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGFkanVzdE5ldXRyb25GbHV4KHN0YXRlLCA1LCBjYWxsYmFja3MpO1xuICAgIHN5bmNIdWQoKTtcbiAgfSk7XG5cbiAgYnRuVjEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0b2dnbGVWMUJyZWVkKHN0YXRlLCBjYWxsYmFja3MpO1xuICAgIHN5bmNIdWQoKTtcbiAgfSk7XG5cbiAgYnRuVjIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0b2dnbGVWMkZlZWQoc3RhdGUsIGNhbGxiYWNrcyk7XG4gICAgc3luY0h1ZCgpO1xuICB9KTtcblxuICBidG5WMy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGN5Y2xlVjNDb29sYW50KHN0YXRlLCAxLCBjYWxsYmFja3MpO1xuICAgIHN5bmNIdWQoKTtcbiAgfSk7XG5cbiAgYnRuVjQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0cmlnZ2VyVjRGbHVzaChzdGF0ZSwgY2FsbGJhY2tzKTtcbiAgICBzeW5jSHVkKCk7XG4gIH0pO1xuXG4gIGJ0bkRyYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdHJpZ2dlckZyZWV6ZURyYWluT3JSZXN0YXJ0KHN0YXRlLCBjYWxsYmFja3MpO1xuICAgIHN5bmNIdWQoKTtcbiAgfSk7XG5cbiAgLy8gRGlyZWN0IENhbnZhcyBQb2ludGVyIEludGVyYWN0aW9uIChDbGljayAvIFRhcCBzY2hlbWF0aWMgdmFsdmVzICYgbm9kZXMpXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RhdGUucGVuZGluZ0NvbmNlcHQgfHwgc3RhdGUuc3RhZ2VKdXN0Q29tcGxldGVkKSByZXR1cm47XG4gICAgY29uc3QgaGl0ID0gcmVuZGVyZXIuaGl0VGVzdChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgaWYgKCFoaXQpIHJldHVybjtcbiAgICBpZiAoaGl0ID09PSAndjEnKSB0b2dnbGVWMUJyZWVkKHN0YXRlLCBjYWxsYmFja3MpO1xuICAgIGVsc2UgaWYgKGhpdCA9PT0gJ3YyJykgdG9nZ2xlVjJGZWVkKHN0YXRlLCBjYWxsYmFja3MpO1xuICAgIGVsc2UgaWYgKGhpdCA9PT0gJ3YzJykgY3ljbGVWM0Nvb2xhbnQoc3RhdGUsIDEsIGNhbGxiYWNrcyk7XG4gICAgZWxzZSBpZiAoaGl0ID09PSAndjQnKSB0cmlnZ2VyVjRGbHVzaChzdGF0ZSwgY2FsbGJhY2tzKTtcbiAgICBlbHNlIGlmIChoaXQgPT09ICdjb3JlJykgYWRqdXN0TmV1dHJvbkZsdXgoc3RhdGUsIDUsIGNhbGxiYWNrcyk7XG4gICAgZWxzZSBpZiAoaGl0ID09PSAnZHJhaW4nKSB0cmlnZ2VyRnJlZXplRHJhaW5PclJlc3RhcnQoc3RhdGUsIGNhbGxiYWNrcyk7XG4gICAgc3luY0h1ZCgpO1xuICB9KTtcblxuICAvLyBLZXlib2FyZCBDb250cm9sc1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUucmVwZWF0ICYmICFbJ0Fycm93VXAnLCAnQXJyb3dEb3duJywgJ0tleVcnLCAnS2V5UyddLmluY2x1ZGVzKGUuY29kZSkpIHJldHVybjtcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChzdGF0ZS5wZW5kaW5nQ29uY2VwdCAmJiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGRpc21pc3NDb25jZXB0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgc3dpdGNoIChlLmNvZGUpIHtcbiAgICAgIGNhc2UgJ0Fycm93VXAnOlxuICAgICAgY2FzZSAnS2V5Vyc6XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgYWRqdXN0TmV1dHJvbkZsdXgoc3RhdGUsIDUsIGNhbGxiYWNrcyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnQXJyb3dEb3duJzpcbiAgICAgIGNhc2UgJ0tleVMnOlxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGFkanVzdE5ldXRyb25GbHV4KHN0YXRlLCAtNSwgY2FsbGJhY2tzKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdBcnJvd1JpZ2h0JzpcbiAgICAgIGNhc2UgJ0tleUQnOlxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGN5Y2xlVjNDb29sYW50KHN0YXRlLCAxLCBjYWxsYmFja3MpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0Fycm93TGVmdCc6XG4gICAgICBjYXNlICdLZXlBJzpcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBjeWNsZVYzQ29vbGFudChzdGF0ZSwgLTEsIGNhbGxiYWNrcyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnRGlnaXQxJzpcbiAgICAgICAgdG9nZ2xlVjFCcmVlZChzdGF0ZSwgY2FsbGJhY2tzKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdEaWdpdDInOlxuICAgICAgICB0b2dnbGVWMkZlZWQoc3RhdGUsIGNhbGxiYWNrcyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnRGlnaXQzJzpcbiAgICAgICAgY3ljbGVWM0Nvb2xhbnQoc3RhdGUsIDEsIGNhbGxiYWNrcyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnRGlnaXQ0JzpcbiAgICAgIGNhc2UgJ0tleUYnOlxuICAgICAgICB0cmlnZ2VyVjRGbHVzaChzdGF0ZSwgY2FsbGJhY2tzKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdLZXlSJzpcbiAgICAgICAgdHJpZ2dlckZyZWV6ZURyYWluT3JSZXN0YXJ0KHN0YXRlLCBjYWxsYmFja3MpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0tleVAnOlxuICAgICAgY2FzZSAnU3BhY2UnOlxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHN0YXRlLnBhdXNlZCA9ICFzdGF0ZS5wYXVzZWQ7XG4gICAgICAgIGJ0blBhdXNlLnRleHRDb250ZW50ID0gc3RhdGUucGF1c2VkID8gJ1Jlc3VtZScgOiAnUGF1c2UnO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0tleU0nOiB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICBidG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kJztcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICAgIHN5bmNIdWQoKTtcbiAgfSk7XG5cbiAgLy8gSGFyZHdhcmUgR2FtZXBhZCBQb2xsaW5nIChzdGFuZGFyZCBtYXBwaW5nKVxuICBsZXQgcHJldkJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBsZXQgcGFkQ29vbGRvd24gPSAwO1xuICBmdW5jdGlvbiBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCBwYWRDb29sZG93biAtIGR0KTtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBwcmVzc2VkKGlkeCkgJiYgIXByZXZCdXR0b25zW2lkeF07XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCg5KSkpIHtcbiAgICAgIHN0YXJ0R2FtZSgpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUucGVuZGluZ0NvbmNlcHQgJiYganVzdFByZXNzZWQoMCkpIHtcbiAgICAgIGRpc21pc3NDb25jZXB0KCk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhc3RhdGUucGVuZGluZ0NvbmNlcHQpIHtcbiAgICAgIGlmIChwYWRDb29sZG93biA8PSAwKSB7XG4gICAgICAgIGNvbnN0IGF4aXNZID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgICAgaWYgKGF4aXNZIDwgLTAuNSB8fCBwcmVzc2VkKDEyKSkge1xuICAgICAgICAgIGFkanVzdE5ldXRyb25GbHV4KHN0YXRlLCA1LCBjYWxsYmFja3MpO1xuICAgICAgICAgIHBhZENvb2xkb3duID0gMC4xNjtcbiAgICAgICAgfSBlbHNlIGlmIChheGlzWSA+IDAuNSB8fCBwcmVzc2VkKDEzKSkge1xuICAgICAgICAgIGFkanVzdE5ldXRyb25GbHV4KHN0YXRlLCAtNSwgY2FsbGJhY2tzKTtcbiAgICAgICAgICBwYWRDb29sZG93biA9IDAuMTY7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSkgY3ljbGVWM0Nvb2xhbnQoc3RhdGUsIDEsIGNhbGxiYWNrcyk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMSkpIHRyaWdnZXJWNEZsdXNoKHN0YXRlLCBjYWxsYmFja3MpO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDIpKSB0b2dnbGVWMUJyZWVkKHN0YXRlLCBjYWxsYmFja3MpO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDMpKSB0b2dnbGVWMkZlZWQoc3RhdGUsIGNhbGxiYWNrcyk7XG4gICAgfVxuXG4gICAgcHJldkJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IG1vZGFsT3BlbiA9XG4gICAgICBzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgfHxcbiAgICAgIGNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ29wZW4nKSB8fFxuICAgICAgZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ29wZW4nKSB8fFxuICAgICAgc3RhZ2VNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ29wZW4nKTtcbiAgICBodWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgbW9kYWxPcGVuKTtcblxuICAgIGNvbnN0IGNmZyA9IFNUQUdFU1tzdGF0ZS5zdGFnZUluZGV4XTtcbiAgICBzdGFnZUJhZGdlLnRleHRDb250ZW50ID0gY2ZnLmJhZGdlO1xuICAgIHN0YWdlVGl0bGUudGV4dENvbnRlbnQgPSBjZmcudGl0bGU7XG4gICAgc3RhZ2VHb2FsLnRleHRDb250ZW50ID0gYCR7Y2ZnLmdvYWxUZXh0fSAoJHtNYXRoLnJvdW5kKHN0YXRlLnN0YWdlUHJvZ3Jlc3MgKiAxMDApfSUpYDtcblxuICAgIC8vIENvcmUgVGVtcCBnYXVnZVxuICAgIGNvbnN0IHRlbXAgPSBNYXRoLnJvdW5kKHN0YXRlLmNvcmVUZW1wKTtcbiAgICB2YWxUZW1wLnRleHRDb250ZW50ID0gYCR7dGVtcH1cdTAwQjBDYDtcbiAgICBjb25zdCB0ZW1wUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoKHN0YXRlLmNvcmVUZW1wIC0gMzAwKSAvIDYyMCkgKiAxMDApKTtcbiAgICBiYXJUZW1wLnN0eWxlLndpZHRoID0gYCR7dGVtcFBjdH0lYDtcbiAgICBiYXJUZW1wLnN0eWxlLmJhY2tncm91bmRDb2xvciA9IHRlbXAgPiA4MjAgPyAnI2ZmNGY2NCcgOiB0ZW1wID4gNzQwID8gJyNmZjhiMzgnIDogJyNmZmIzMzgnO1xuICAgIGNoaXBUZW1wLmNsYXNzTmFtZSA9IGBnYXVnZS1jaGlwICR7dGVtcCA+IDgyMCA/ICdkYW5nZXInIDogdGVtcCA+IDc1MCA/ICd3YXJuJyA6ICcnfWA7XG5cbiAgICAvLyBQb3dlciAvIEdyaWQgRGVtYW5kIGdhdWdlXG4gICAgY29uc3QgbXcgPSBNYXRoLnJvdW5kKHN0YXRlLmVsZWN0cmljTVcpO1xuICAgIHZhbFBvd2VyLnRleHRDb250ZW50ID0gYCR7bXd9IC8gJHtzdGF0ZS50YXJnZXRNV30gTVdgO1xuICAgIGNvbnN0IG13UGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoc3RhdGUuZWxlY3RyaWNNVyAvIDgwKSAqIDEwMCkpO1xuICAgIGJhclBvd2VyLnN0eWxlLndpZHRoID0gYCR7bXdQY3R9JWA7XG4gICAgY29uc3QgaW5CYW5kID0gTWF0aC5hYnMoc3RhdGUuZWxlY3RyaWNNVyAtIHN0YXRlLnRhcmdldE1XKSA8PSBjZmcudG9sZXJhbmNlTVc7XG4gICAgYmFyUG93ZXIuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gaW5CYW5kID8gJyM0NmYwOWYnIDogJyMyNmU4ZDUnO1xuICAgIGNoaXBQb3dlci5jbGFzc05hbWUgPSBgZ2F1Z2UtY2hpcCAke2luQmFuZCA/ICcnIDogJ3dhcm4nfWA7XG5cbiAgICAvLyBVLTIzMyBGdWVsIGdhdWdlXG4gICAgY29uc3QgZnVlbCA9IE1hdGgucm91bmQoc3RhdGUudTIzM0Z1ZWwpO1xuICAgIHZhbEZ1ZWwudGV4dENvbnRlbnQgPSBgJHtmdWVsfSVgO1xuICAgIGJhckZ1ZWwuc3R5bGUud2lkdGggPSBgJHtmdWVsfSVgO1xuICAgIGJhckZ1ZWwuc3R5bGUuYmFja2dyb3VuZENvbG9yID0gZnVlbCA8IDMwID8gJyNmZjRmNjQnIDogJyNmZmQxNjYnO1xuICAgIGNoaXBGdWVsLmNsYXNzTmFtZSA9IGBnYXVnZS1jaGlwICR7ZnVlbCA8IDMwID8gJ2RhbmdlcicgOiBmdWVsIDwgNDggPyAnd2FybicgOiAnJ31gO1xuXG4gICAgLy8gU2NhbGUgLyBDb3Jyb3Npb24gZ2F1Z2VcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgucm91bmQoc3RhdGUucGlwZVNjYWxlKTtcbiAgICBjb25zdCBjb3JyID0gTWF0aC5yb3VuZChzdGF0ZS5jb3Jyb3Npb24pO1xuICAgIHZhbFNjYWxlLnRleHRDb250ZW50ID0gYCR7c2NhbGV9JSAvICR7Y29ycn0lYDtcbiAgICBiYXJTY2FsZS5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KHNjYWxlLCBjb3JyKX0lYDtcbiAgICBiYXJTY2FsZS5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSBzY2FsZSA+IDQ1IHx8IGNvcnIgPiA1NSA/ICcjZmY0ZjY0JyA6ICcjZmY5ODM4JztcbiAgICBjaGlwU2NhbGUuY2xhc3NOYW1lID0gYGdhdWdlLWNoaXAgJHtzY2FsZSA+IDUwIHx8IGNvcnIgPiA2MCA/ICdkYW5nZXInIDogc2NhbGUgPiAyOCA/ICd3YXJuJyA6ICcnfWA7XG5cbiAgICAvLyBCb3R0b20gRG9jayByZWFkb3V0cyAmIGFjdGl2ZSBzdGF0ZXNcbiAgICB2YWxGbHV4LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5uZXV0cm9uRmx1eCl9JWA7XG5cbiAgICBidG5WMS5kaXNhYmxlZCA9ICFjZmcuZW5hYmxlQnJlZWRpbmc7XG4gICAgYnRuVjEuY2xhc3NOYW1lID0gYHZhbHZlLWJ0biAke3N0YXRlLnYxQnJlZWRPcGVuID8gJ2FjdGl2ZS10ZWFsJyA6ICcnfWA7XG4gICAgc3ViVjEudGV4dENvbnRlbnQgPSBzdGF0ZS52MUJyZWVkT3BlbiA/ICdPUEVOJyA6ICdTSFVUJztcblxuICAgIGJ0blYyLmRpc2FibGVkID0gIWNmZy5lbmFibGVCcmVlZGluZztcbiAgICBidG5WMi5jbGFzc05hbWUgPSBgdmFsdmUtYnRuICR7c3RhdGUudjJGZWVkT3BlbiA/ICdhY3RpdmUtYW1iZXInIDogJyd9YDtcbiAgICBzdWJWMi50ZXh0Q29udGVudCA9IHN0YXRlLnYyRmVlZE9wZW4gPyAnT1BFTicgOiAnU0hVVCc7XG5cbiAgICBjb25zdCB0dXRTdGVwID0gc3RhdGUuc3RhZ2VJbmRleCA9PT0gMCAmJiAhc3RhdGUudHV0b3JpYWxEb25lID8gVFVUT1JJQUxfU1RFUFNbc3RhdGUudHV0b3JpYWxTdGVwXSA6IG51bGw7XG5cbiAgICBidG5WMy5jbGFzc05hbWUgPSBgdmFsdmUtYnRuICR7c3RhdGUudjNDb29sYW50TGV2ZWwgPiAwID8gJ2FjdGl2ZS10ZWFsJyA6ICdkYW5nZXItYnRuJ30gJHt0dXRTdGVwPy5oaWdobGlnaHRUYXJnZXQgPT09ICd2MycgPyAncHVsc2UtaGlnaGxpZ2h0JyA6ICcnfWA7XG4gICAgc3ViVjMudGV4dENvbnRlbnQgPSBDT09MQU5UX0xBQkVMU1tzdGF0ZS52M0Nvb2xhbnRMZXZlbF0gPz8gJzMzJSc7XG5cbiAgICBidG5WNC5kaXNhYmxlZCA9ICFjZmcuZW5hYmxlU2NhbGUgfHwgc3RhdGUudjRGbHVzaEFjdGl2ZSB8fCBzdGF0ZS52NEZsdXNoQ29vbGRvd24gPiAwO1xuICAgIGJ0blY0LmNsYXNzTmFtZSA9IGB2YWx2ZS1idG4gJHtzdGF0ZS52NEZsdXNoQWN0aXZlID8gJ2FjdGl2ZS10ZWFsJyA6IHN0YXRlLnBpcGVTY2FsZSA+IDI1ICYmIGNmZy5lbmFibGVTY2FsZSA/ICdhY3RpdmUtYW1iZXIgcHVsc2UtaGlnaGxpZ2h0JyA6ICcnfWA7XG4gICAgc3ViVjQudGV4dENvbnRlbnQgPSBzdGF0ZS52NEZsdXNoQWN0aXZlXG4gICAgICA/ICdGTFVTSElORydcbiAgICAgIDogc3RhdGUudjRGbHVzaENvb2xkb3duID4gMFxuICAgICAgICA/IGAke01hdGguY2VpbChzdGF0ZS52NEZsdXNoQ29vbGRvd24pfXNgXG4gICAgICAgIDogJ1JFQURZJztcblxuICAgIGlmIChzdGF0ZS5kcmFpbmVkKSB7XG4gICAgICBjb25zdCByZWFkeSA9IHN0YXRlLmRyYWluVGFua1RlbXAgPD0gNTIwO1xuICAgICAgbGJsRHJhaW4udGV4dENvbnRlbnQgPSByZWFkeSA/ICdQdW1wIFVwJyA6ICdDb29saW5nJztcbiAgICAgIHN1YkRyYWluLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5kcmFpblRhbmtUZW1wKX1cdTAwQjBDYDtcbiAgICAgIGJ0bkRyYWluLmNsYXNzTmFtZSA9IGB2YWx2ZS1idG4gJHtyZWFkeSA/ICdhY3RpdmUtdGVhbCBwdWxzZS1oaWdobGlnaHQnIDogJ2FjdGl2ZS1hbWJlcid9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgbGJsRHJhaW4udGV4dENvbnRlbnQgPSAnRHJhaW4gVGVzdCc7XG4gICAgICBzdWJEcmFpbi50ZXh0Q29udGVudCA9IHN0YXRlLmZyZWV6ZVBsdWdNZWx0ID4gNSA/IGBNRUxUICR7TWF0aC5yb3VuZChzdGF0ZS5mcmVlemVQbHVnTWVsdCl9JWAgOiAnU09MSUQnO1xuICAgICAgYnRuRHJhaW4uY2xhc3NOYW1lID0gJ3ZhbHZlLWJ0biBkYW5nZXItYnRuJztcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgKyBmbHV4IGJ1dHRvbiBkdXJpbmcgVHV0b3JpYWwgU3RlcCAwXG4gICAgYnRuRmx1eFVwLnN0eWxlLmJveFNoYWRvdyA9XG4gICAgICB0dXRTdGVwPy5oaWdobGlnaHRUYXJnZXQgPT09ICdmbHV4JyA/ICcwIDAgMTRweCByZ2JhKDI1NSwgMTc5LCA1NiwgMC44NSknIDogJyc7XG5cbiAgICAvLyBUdXRvcmlhbCBCYW5uZXIgdmlzaWJpbGl0eVxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0dXRTdGVwICYmICFzdGF0ZS5wZW5kaW5nQ29uY2VwdCkge1xuICAgICAgdHV0U3RlcFRhZy50ZXh0Q29udGVudCA9IHR1dFN0ZXAuYmFkZ2U7XG4gICAgICB0dXRDb3B5LmlubmVySFRNTCA9IHR1dFN0ZXAudGV4dDtcbiAgICAgIHR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH1cblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgIXN0YWdlTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdvcGVuJykpIHtcbiAgICAgIHNob3dHYW1lT3Zlck1vZGFsKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gUmVzcG9uc2l2ZSBSZXNpemUgaGFuZGxpbmdcbiAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiByZW5kZXJlci5yZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgcmVuZGVyZXIucmVzaXplKCk7XG4gIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICBzeW5jSHVkKCk7XG5cbiAgLy8gTWFpbiBBbmltYXRpb24gTG9vcFxuICBsZXQgbGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGxldCBodWRBY2N1bSA9IDA7XG5cbiAgZnVuY3Rpb24gdGljayh0czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKHRzIC0gbGFzdFRzKSAvIDEwMDApKTtcbiAgICBsYXN0VHMgPSB0cztcblxuICAgIHBvbGxHYW1lcGFkKGR0KTtcbiAgICBzdGVwU2ltdWxhdGlvbihzdGF0ZSwgZHQsIGNhbGxiYWNrcyk7XG4gICAgYXVkaW8udXBkYXRlUmVhY3Rvckh1bShzdGF0ZS5lbGVjdHJpY01XLCBzdGF0ZS5kcmFpbmVkKTtcbiAgICByZW5kZXJlci5yZW5kZXIoc3RhdGUsIGR0KTtcblxuICAgIGh1ZEFjY3VtICs9IGR0O1xuICAgIGlmIChodWRBY2N1bSA+PSAwLjA4KSB7XG4gICAgICBodWRBY2N1bSA9IDA7XG4gICAgICBzeW5jSHVkKCk7XG4gICAgfVxuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHN0YXRlLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHN0YXRlLnNjb3JlLFxuICAgICAgICBsaXZlczogc3RhdGUubGl2ZXMsXG4gICAgICAgIHN0YWdlOiBzdGF0ZS5zdGFnZUluZGV4ICsgMSxcbiAgICAgICAgY29yZVRlbXA6IE1hdGgucm91bmQoc3RhdGUuY29yZVRlbXApLFxuICAgICAgICBlbGVjdHJpY01XOiBNYXRoLnJvdW5kKHN0YXRlLmVsZWN0cmljTVcpLFxuICAgICAgICBkcmFpbmVkOiBzdGF0ZS5kcmFpbmVkLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBuZXV0cm9uRmx1eDogc3RhdGUubmV1dHJvbkZsdXgsXG4gICAgICAgICAgdjFCcmVlZE9wZW46IHN0YXRlLnYxQnJlZWRPcGVuLFxuICAgICAgICAgIHYyRmVlZE9wZW46IHN0YXRlLnYyRmVlZE9wZW4sXG4gICAgICAgICAgdjNDb29sYW50TGV2ZWw6IHN0YXRlLnYzQ29vbGFudExldmVsLFxuICAgICAgICAgIHBpcGVTY2FsZTogTWF0aC5yb3VuZChzdGF0ZS5waXBlU2NhbGUpXG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzdGVwU2ltdWxhdGlvbihzdGF0ZSwgZHQsIGNhbGxiYWNrcyk7XG4gICAgICB9XG4gICAgICByZW5kZXJlci5yZW5kZXIoc3RhdGUsIDAuMDE2KTtcbiAgICAgIHN5bmNIdWQoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgIGJ0blBhdXNlLnRleHRDb250ZW50ID0gJ1Jlc3VtZSc7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIGJ0blBhdXNlLnRleHRDb250ZW50ID0gJ1BhdXNlJztcbiAgICB9LFxuICAgIHN0YXJ0KCkge1xuICAgICAgc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyQ29uY2VwdChpZDogQ29uY2VwdElkKSB7XG4gICAgICB0cmlnZ2VyQ29uY2VwdChzdGF0ZSwgaWQsIGNhbGxiYWNrcyk7XG4gICAgICBzeW5jSHVkKCk7XG4gICAgfVxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FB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
