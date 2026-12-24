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

  // src/audio/soundManager.ts
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "healthspan_horizon_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load({
          bgm: "assets/audio/horizon_bgm.mp3",
          click: "assets/audio/click.wav",
          pillar: "assets/audio/pillar.wav",
          biotech: "assets/audio/biotech.wav",
          decade: "assets/audio/decade.wav",
          stress: "assets/audio/stress.wav",
          milestone: "assets/audio/milestone.wav",
          celebrate: "assets/audio/celebrate.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    play(key) {
      if (!this.loaded) return;
      this.audio.playSfx(key, { jitter: 0.04 });
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        void this.unlockAndStart();
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/data/content.ts
  var TYPICAL_AGING_POINTS = [
    { age: 20, value: 84 },
    { age: 30, value: 81 },
    { age: 40, value: 75 },
    { age: 50, value: 67 },
    { age: 60, value: 57 },
    { age: 70, value: 45 },
    { age: 80, value: 33 },
    { age: 90, value: 23 },
    { age: 100, value: 15 }
  ];
  var INTERVENTIONS = [
    // PROVEN LIFESTYLE PILLARS
    {
      id: "deep_sleep",
      name: "Deep Sleep & Circadian Rhythm",
      shortName: "Deep Sleep",
      category: "pillar",
      cost: 1,
      unlockDecadeIndex: 0,
      icon: "\u{1F319}",
      tagline: "Consistent 8-hour rest & morning sunlight",
      plainExplanation: "Regular sleep repairs brain cells, balances mood, and restores your daily Energy reserve.",
      realWorldTip: "Keep a steady bedtime and dim bright screens 45 minutes before sleep.",
      glossaryTermId: "circadian_rhythm",
      effects: { vitality: 4, cognition: 5, mobility: 2 },
      baseRisk: 0,
      stressMitigation: 0.35,
      specialTag: "+1 Bonus Energy next decade"
    },
    {
      id: "strength_training",
      name: "Strength & Resistance Training",
      shortName: "Strength",
      category: "pillar",
      cost: 1,
      unlockDecadeIndex: 0,
      icon: "\u{1F3CB}\uFE0F",
      tagline: "Progressive resistance & bone-building movement",
      plainExplanation: "Building muscle and strong bones early acts like a savings account that protects mobility in your 70s\u201390s.",
      realWorldTip: "2\u20133 sessions a week of bodyweight, bands, or weights keep joints resilient.",
      glossaryTermId: "muscle_reserve",
      effects: { vitality: 3, cognition: 2, mobility: 7 },
      baseRisk: 0,
      stressMitigation: 0.15,
      specialTag: "Builds lasting Muscle Reserve"
    },
    {
      id: "cardio_bp",
      name: "Cardio & Blood Pressure Control",
      shortName: "Heart & Cardio",
      category: "pillar",
      cost: 1,
      unlockDecadeIndex: 0,
      icon: "\u2764\uFE0F",
      tagline: "Aerobic stamina & healthy vessel pressure",
      plainExplanation: "Brisk walking, cycling, or swimming raises VO2 Max and keeps blood flowing smoothly to heart and brain.",
      realWorldTip: "Aim for regular brisk movement where you can talk but feel your heart working.",
      glossaryTermId: "vo2_max",
      effects: { vitality: 7, cognition: 3, mobility: 3 },
      baseRisk: 0,
      stressMitigation: 0.15,
      specialTag: "Shields late-life Vitality"
    },
    {
      id: "mindfulness_recovery",
      name: "Mindfulness & Stress Recovery",
      shortName: "Mindfulness",
      category: "pillar",
      cost: 1,
      unlockDecadeIndex: 0,
      icon: "\u{1F33F}",
      tagline: "Breathing pauses, nature walks & social bonds",
      plainExplanation: "Calming chronic stress protects memory, lowers blood pressure, and cuts workload penalties in half.",
      realWorldTip: "Take 5-minute breathing breaks and stay connected with friends and family.",
      glossaryTermId: "neuroplasticity",
      effects: { vitality: 3, cognition: 7, mobility: 2 },
      baseRisk: 0,
      stressMitigation: 0.5,
      specialTag: "Cuts Workload Stress by 50%"
    },
    {
      id: "balanced_nutrition",
      name: "Balanced Whole-Food Nutrition",
      shortName: "Nutrition",
      category: "pillar",
      cost: 1,
      unlockDecadeIndex: 0,
      icon: "\u{1F957}",
      tagline: "Fiber, colorful plants, protein & hydration",
      plainExplanation: "Steady nutrients fuel every cell, stabilize energy levels, and make cellular therapies safer.",
      realWorldTip: "Fill half your plate with colorful veggies and fruits, plus lean protein.",
      glossaryTermId: "blood_pressure",
      effects: { vitality: 4, cognition: 4, mobility: 4 },
      baseRisk: 0,
      stressMitigation: 0.1,
      specialTag: "All-around steady boost"
    },
    // EXPERIMENTAL BIOTECH INTERVENTIONS
    {
      id: "biomarker_tracking",
      name: "Targeted Biomarker Tracking",
      shortName: "Biomarkers",
      category: "biotech",
      cost: 1,
      unlockDecadeIndex: 2,
      // Unlocks in 40s
      icon: "\u{1F52C}",
      tagline: "Blood panels, sleep metrics & early prevention",
      plainExplanation: "Measures key health clues early so you can personalize habits and cut Biotech risk in half.",
      realWorldTip: "Routine checkups and blood-pressure logs catch tiny shifts years early.",
      glossaryTermId: "biomarkers",
      effects: { vitality: 3, cognition: 4, mobility: 3 },
      baseRisk: 0.08,
      stressMitigation: 0.1,
      specialTag: "Halves Biotech risk & +20% boost"
    },
    {
      id: "cellular_repair",
      name: "Cellular Repair Boost",
      shortName: "Cell Repair",
      category: "biotech",
      cost: 2,
      unlockDecadeIndex: 3,
      // Unlocks in 50s
      icon: "\u{1F9EC}",
      tagline: "NAD+ & autophagy support for cell energy",
      plainExplanation: "Helps cells recycle worn parts and restore mitochondria. Works much safer when paired with Sleep & Nutrition.",
      realWorldTip: "Emerging cellular science is exciting\u2014but still works best atop daily basics.",
      glossaryTermId: "cellular_repair",
      effects: { vitality: 12, cognition: 10, mobility: 6 },
      baseRisk: 0.25,
      stressMitigation: 0,
      specialTag: "High Vitality & Cognition surge"
    },
    {
      id: "senolytic_cleanup",
      name: "Senolytic Cleanup",
      shortName: "Senolytics",
      category: "biotech",
      cost: 2,
      unlockDecadeIndex: 4,
      // Unlocks in 60s
      icon: "\u2728",
      tagline: 'Clears worn-out "zombie cells" in tissues',
      plainExplanation: "Targets sluggish old cells that cause joint stiffness and inflammation, unlocking big Mobility gains.",
      realWorldTip: "Researchers are testing senolytics in clinical trials to keep joints agile.",
      glossaryTermId: "senolytics",
      effects: { vitality: 10, cognition: 7, mobility: 13 },
      baseRisk: 0.3,
      stressMitigation: 0,
      specialTag: "Major Mobility & tissue refresh"
    },
    {
      id: "epigenetic_reprogramming",
      name: "Epigenetic Reprogramming",
      shortName: "Epigenetics",
      category: "biotech",
      cost: 2,
      unlockDecadeIndex: 5,
      // Unlocks in 70s
      icon: "\u{1F31F}",
      tagline: "Resets youthful gene-expression switches",
      plainExplanation: "Experimental frontier therapy that tunes how cells read DNA\u2014huge upside, highest risk if habits are weak.",
      realWorldTip: "Still in early labs today, reminding us why proven habits are irreplaceable.",
      glossaryTermId: "epigenetics",
      effects: { vitality: 14, cognition: 14, mobility: 12 },
      baseRisk: 0.35,
      stressMitigation: 0,
      specialTag: "Huge all-curve youthful reset"
    }
  ];
  var DECADES = [
    {
      decadeIndex: 0,
      ageLabel: "20s",
      startAge: 20,
      endAge: 30,
      stageTitle: "Foundation Years",
      portraitIndex: 0,
      workflowTitle: "Life Workflow: Daily Rhythm Setup",
      workflowDesc: "Build your baseline sleep, movement, and meal routines while launching into adulthood.",
      stressTitle: "First Career Sprint & Late Nights",
      stressDesc: "Tight deadlines and late screens tug at your sleep schedule and energy.",
      stressPenalty: { vitality: 5, cognition: 5, mobility: 3 },
      baseAgingDecay: { vitality: 3, cognition: 2, mobility: 3 },
      energyBudget: 4,
      typicalHealthspan: 81
    },
    {
      decadeIndex: 1,
      ageLabel: "30s",
      startAge: 30,
      endAge: 40,
      stageTitle: "Building Momentum",
      portraitIndex: 0,
      workflowTitle: "Life Workflow: Stress & Schedule Balance",
      workflowDesc: "Protect recovery windows as work responsibilities and family commitments grow.",
      stressTitle: "Career Acceleration & High Workload",
      stressDesc: "Long meetings and multitasking spike stress hormones unless buffered by mindfulness or sleep.",
      stressPenalty: { vitality: 9, cognition: 9, mobility: 6 },
      baseAgingDecay: { vitality: 5, cognition: 4, mobility: 5 },
      energyBudget: 4,
      typicalHealthspan: 75,
      conceptUnlockId: "workload_stress"
    },
    {
      decadeIndex: 2,
      ageLabel: "40s",
      startAge: 40,
      endAge: 50,
      stageTitle: "Midlife Pivot",
      portraitIndex: 1,
      workflowTitle: "Life Workflow: Preventive Screening & Checkups",
      workflowDesc: "Time for baseline blood-pressure checks, biomarker panels, and strength preservation.",
      stressTitle: "Desk-Heavy Crunch & Metabolic Shift",
      stressDesc: "Sitting for long hours slows metabolism and stiffens joints if mobility is neglected.",
      stressPenalty: { vitality: 10, cognition: 8, mobility: 9 },
      baseAgingDecay: { vitality: 7, cognition: 5, mobility: 7 },
      energyBudget: 4,
      typicalHealthspan: 67,
      conceptUnlockId: "biomarkers_unlock"
    },
    {
      decadeIndex: 3,
      ageLabel: "50s",
      startAge: 50,
      endAge: 60,
      stageTitle: "Preventive Frontier",
      portraitIndex: 1,
      workflowTitle: "Life Workflow: Arterial Care & Cellular Science",
      workflowDesc: "Pair proven heart & sleep habits with newly unlocked Cellular Repair biotech.",
      stressTitle: "Sandwich-Generation Caregiving",
      stressDesc: "Supporting loved ones while managing peak career duties tests your stamina.",
      stressPenalty: { vitality: 11, cognition: 10, mobility: 9 },
      baseAgingDecay: { vitality: 9, cognition: 7, mobility: 9 },
      energyBudget: 5,
      typicalHealthspan: 57,
      conceptUnlockId: "biotech_unlock"
    },
    {
      decadeIndex: 4,
      ageLabel: "60s",
      startAge: 60,
      endAge: 70,
      stageTitle: "Active Encore",
      portraitIndex: 2,
      workflowTitle: "Life Workflow: Joint Stewardship & Encore Purpose",
      workflowDesc: "Stay socially active, guard muscle mass, and explore Senolytic tissue cleanup.",
      stressTitle: "Transition & Joint Wear",
      stressDesc: "Tissue recovery takes longer now\u2014strength and senolytics help keep you agile.",
      stressPenalty: { vitality: 10, cognition: 9, mobility: 12 },
      baseAgingDecay: { vitality: 11, cognition: 9, mobility: 12 },
      energyBudget: 5,
      typicalHealthspan: 45,
      conceptUnlockId: "senolytics_unlock"
    },
    {
      decadeIndex: 5,
      ageLabel: "70s",
      startAge: 70,
      endAge: 80,
      stageTitle: "Resilience Era",
      portraitIndex: 2,
      workflowTitle: "Life Workflow: Balance, Learning & Frontier Care",
      workflowDesc: "Keep learning new skills for brain sharpness; Epigenetic Reprogramming unlocks.",
      stressTitle: "Sensory & Balance Challenge",
      stressDesc: "Protecting equilibrium, memory, and cardiovascular reserve is key to squaring the curve.",
      stressPenalty: { vitality: 11, cognition: 12, mobility: 12 },
      baseAgingDecay: { vitality: 13, cognition: 12, mobility: 14 },
      energyBudget: 5,
      typicalHealthspan: 33,
      conceptUnlockId: "epigenetics_unlock"
    },
    {
      decadeIndex: 6,
      ageLabel: "80s",
      startAge: 80,
      endAge: 90,
      stageTitle: "Golden Vitality",
      portraitIndex: 3,
      workflowTitle: "Life Workflow: Independence & Joyful Movement",
      workflowDesc: "Every proven habit you stacked earlier pays dividends now as you stay sharp and active.",
      stressTitle: "Late-Life Recovery Test",
      stressDesc: "Even minor fatigue requires thoughtful sleep, nutrition, and targeted cellular support.",
      stressPenalty: { vitality: 12, cognition: 12, mobility: 13 },
      baseAgingDecay: { vitality: 14, cognition: 13, mobility: 15 },
      energyBudget: 5,
      typicalHealthspan: 23
    },
    {
      decadeIndex: 7,
      ageLabel: "90s",
      startAge: 90,
      endAge: 100,
      stageTitle: "Centenarian Horizon",
      portraitIndex: 3,
      workflowTitle: "Life Workflow: Crowning Decade to Age 100",
      workflowDesc: "Square the final stretch of your Healthspan Curve and celebrate a vibrant century!",
      stressTitle: "The Century Milestone Stretch",
      stressDesc: "Sustain harmony across heart, mind, and movement to cross age 100 thriving.",
      stressPenalty: { vitality: 12, cognition: 12, mobility: 13 },
      baseAgingDecay: { vitality: 15, cognition: 14, mobility: 15 },
      energyBudget: 5,
      typicalHealthspan: 15
    }
  ];
  var TUTORIAL_STEPS = [
    {
      badge: "Step 1 of 3 \xB7 Your Mission",
      title: "Square the Healthspan Curve!",
      body: "Lifespan is how many years you live. Healthspan is how many of those years you feel energetic, sharp, and active. Your goal across ages 20 to 100 is to keep your curve high and flat into your 80s and 90s\u2014far above the dashed Typical Aging Curve.",
      highlightTip: "Keep your Healthspan at 65+ to earn Active Healthspan Years!"
    },
    {
      badge: "Step 2 of 3 \xB7 Dashboard & Energy",
      title: "Guide 3 Waveforms Each Decade",
      body: "Watch your Vitality (heart & energy), Cognition (focus & memory), and Mobility (strength & balance) waveforms. Each decade gives you 4\u20135 Energy points to invest in habits or therapies before advancing 10 years.",
      highlightTip: "Select cards to preview your dotted projection line before advancing!"
    },
    {
      badge: "Step 3 of 3 \xB7 Science & Strategy",
      title: "Proven Pillars vs. Experimental Biotech",
      body: "Proven Lifestyle Pillars (sleep, strength, cardio, mindfulness, nutrition) are reliable, 0%-risk foundations that build lasting reserves. Starting in your 40s\u201370s, Experimental Biotech unlocks high-reward boosts\u2014with side-effect risk that drops when paired with Proven Pillars!",
      highlightTip: 'Tap "Guide" anytime for plain-language definitions of science terms.'
    }
  ];
  var CONCEPT_POPUPS = {
    workload_stress: {
      id: "workload_stress",
      badge: "New System \xB7 Life Workload",
      title: "Managing Workload Stress",
      summary: "In your 30s and beyond, career sprints and busy schedules create Workload Stress that drains Vitality and Cognition if left unbuffered.",
      howItWorks: "Pairing Mindfulness (cuts stress 50%) or Deep Sleep (cuts stress 35%) shields your waveforms from steep dips.",
      realLifeLink: "Real-world skill: Scheduling short recovery breaks prevents burnout better than pushing nonstop.",
      glossaryTermId: "neuroplasticity"
    },
    biomarkers_unlock: {
      id: "biomarkers_unlock",
      badge: "New Unlock \xB7 Age 40s",
      title: "Targeted Biomarker Tracking",
      summary: "You have unlocked your first precision-health tool! Biomarkers are measurable clues\u2014like blood pressure, blood sugar, and sleep quality.",
      howItWorks: "Selecting Biomarkers boosts all other actions this decade by +20% and cuts Experimental Biotech side-effect risk in half!",
      realLifeLink: "Real-world workflow: Annual checkups spot small trends years before they become problems.",
      glossaryTermId: "biomarkers"
    },
    biotech_unlock: {
      id: "biotech_unlock",
      badge: "New Category \xB7 Experimental Biotech",
      title: "Cellular Repair Boost Unlocked!",
      summary: "Welcome to your 50s! Emerging Biotech therapies offer big waveform boosts, but they cost 2 Energy and carry a Risk % of mild side effects.",
      howItWorks: "Each Proven Pillar you select alongside Biotech lowers its risk\u2014proving that cutting-edge medicine works best on a healthy foundation.",
      realLifeLink: "Real-world insight: Scientists study NAD+ and autophagy to support cell energy, alongside sleep and nutrition.",
      glossaryTermId: "cellular_repair"
    },
    senolytics_unlock: {
      id: "senolytics_unlock",
      badge: "New Biotech \xB7 Age 60s",
      title: "Senolytic Cleanup Unlocked!",
      summary: 'As tissues age, some worn-out cells stop dividing but linger and release inflammatory signals\u2014scientists nickname them "zombie cells."',
      howItWorks: "Senolytic Cleanup sweeps away those sluggish cells for a major Mobility and Vitality jump, especially when backed by Strength Training.",
      realLifeLink: "Real-world insight: Clinical researchers are testing senolytics to help older adults stay agile.",
      glossaryTermId: "senolytics"
    },
    epigenetics_unlock: {
      id: "epigenetics_unlock",
      badge: "Frontier Biotech \xB7 Age 70s",
      title: "Epigenetic Reprogramming Unlocked!",
      summary: 'Your DNA stays the same over life, but chemical "bookmark tags" (epigenetics) tell cells which genes to read. Over decades, those bookmarks get noisy.',
      howItWorks: "Epigenetic Reprogramming offers the largest all-around reset in the game\u2014combine it with Biomarkers and Proven Pillars to keep risk low!",
      realLifeLink: "Real-world insight: Lab studies are exploring safe cellular rejuvenation while daily habits remain our strongest proven tool.",
      glossaryTermId: "epigenetics"
    }
  };
  var GLOSSARY_TERMS = [
    {
      id: "healthspan",
      term: "Healthspan",
      category: "Core Concept",
      plainDefinition: "The number of years you live in good health\u2014feeling energetic, mentally sharp, and physically independent\u2014not just total years alive (lifespan).",
      whyItMatters: "Extending healthspan means enjoying hobbies, family, and learning well into your 80s and 90s."
    },
    {
      id: "squaring_the_curve",
      term: "Squaring the Curve",
      category: "Core Concept",
      plainDefinition: "Keeping your vitality graph high and steady like a flat plateau for most of life, instead of sliding downward early in your 50s and 60s.",
      whyItMatters: 'A "squared" curve means more vibrant, active decades and fewer frail years.'
    },
    {
      id: "circadian_rhythm",
      term: "Circadian Rhythm",
      category: "Proven Habit",
      plainDefinition: "Your body\u2019s built-in 24-hour clock that guides when you feel alert in the morning and sleepy at night.",
      whyItMatters: "Morning daylight and steady bedtimes help your brain clean out waste and recharge overnight."
    },
    {
      id: "vo2_max",
      term: "VO2 Max",
      category: "Proven Habit",
      plainDefinition: "The maximum amount of oxygen your heart and lungs can deliver to your muscles during brisk exercise\u2014a top measure of aerobic fitness.",
      whyItMatters: "Higher VO2 Max is one of the strongest science-backed predictors of a long, energetic healthspan."
    },
    {
      id: "blood_pressure",
      term: "Blood Pressure",
      category: "Proven Habit",
      plainDefinition: "The force of blood pushing against the walls of your arteries as your heart pumps.",
      whyItMatters: "Keeping blood pressure in a healthy range protects your heart, kidneys, and brain memory for decades."
    },
    {
      id: "muscle_reserve",
      term: "Muscle Reserve",
      category: "Proven Habit",
      plainDefinition: "The strength and muscle mass you build through movement and resistance exercise to prevent age-related muscle loss (sarcopenia).",
      whyItMatters: "Strong muscles protect your balance, joints, and independence when you reach your 70s, 80s, and 90s."
    },
    {
      id: "neuroplasticity",
      term: "Neuroplasticity",
      category: "Proven Habit",
      plainDefinition: "Your brain\u2019s lifelong superpower to form new connections when you learn, practice skills, sleep well, and manage stress.",
      whyItMatters: "Curiosity, mindfulness, and social connection keep your Cognition waveform high at every age."
    },
    {
      id: "biomarkers",
      term: "Biomarkers",
      category: "Biotech Science",
      plainDefinition: "Measurable health clues from checkups or wearables\u2014like blood pressure, cholesterol, blood sugar, or resting heart rate.",
      whyItMatters: "Tracking biomarkers lets you spot small changes early and personalize your habits."
    },
    {
      id: "cellular_repair",
      term: "Cellular Repair (Autophagy)",
      category: "Biotech Science",
      plainDefinition: "Your cells\u2019 built-in recycling system that breaks down worn-out parts and builds fresh cellular batteries (mitochondria).",
      whyItMatters: "Good sleep, balanced nutrition, and emerging therapies support cleaner, more energetic cells."
    },
    {
      id: "senolytics",
      term: "Senolytics",
      category: "Biotech Science",
      plainDefinition: 'Experimental therapies designed to gently clear out worn-out "senescent" (zombie) cells that cause stiffness and tissue wear.',
      whyItMatters: "Researchers hope senolytics will help keep joints, hearts, and lungs functioning smoothly later in life."
    },
    {
      id: "epigenetics",
      term: "Epigenetics",
      category: "Biotech Science",
      plainDefinition: "Tiny chemical tags on your DNA that act like dimmer switches, turning genes up or down without changing the DNA code itself.",
      whyItMatters: "Healthy habits positively tune your epigenetic switches every day, and scientists are studying safe ways to reset them."
    }
  ];

  // src/engine/simulation.ts
  var ACTIVE_THRESHOLD = 65;
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function nextRand(state) {
    state.rngSeed = state.rngSeed * 1664525 + 1013904223 >>> 0;
    return state.rngSeed / 4294967296;
  }
  function computeHealthspan(m) {
    return Math.round(m.vitality * 0.36 + m.cognition * 0.32 + m.mobility * 0.32);
  }
  function getIntervention(id) {
    return INTERVENTIONS.find((item) => item.id === id);
  }
  function getUnlockedInterventions(decadeIndex) {
    return INTERVENTIONS.filter((item) => item.unlockDecadeIndex <= decadeIndex);
  }
  function createInitialState(skipTutorial = false) {
    const startMetrics = { vitality: 86, cognition: 84, mobility: 85 };
    const startHealthspan = computeHealthspan(startMetrics);
    const startPoint = {
      age: 20,
      ...startMetrics,
      healthspan: startHealthspan
    };
    return {
      screen: "title",
      decadeIndex: 0,
      currentAge: 20,
      metrics: { ...startMetrics },
      healthspan: startHealthspan,
      energyMax: DECADES[0].energyBudget,
      energyRemaining: DECADES[0].energyBudget,
      selectedIds: [],
      history: [startPoint],
      outcomes: [],
      activeHealthspanYears: 0,
      curveSquareness: 100,
      muscleReserve: 0,
      sleepMomentum: 0,
      cardioShield: 0,
      pillarCount: 0,
      biotechCount: 0,
      pillarUseCounts: {},
      seenConcepts: [],
      tutorialActive: !skipTutorial,
      tutorialStep: 0,
      activeConceptId: null,
      glossaryOpen: false,
      glossaryFocusId: null,
      lastOutcome: null,
      milestones: [],
      archetype: {
        title: "Preventive Strategist",
        subtitle: "Building a vibrant life arc"
      },
      rngSeed: 20260872
    };
  }
  function calculateEffectiveBiotechRisk(state, intervention, selectedIds) {
    if (intervention.category !== "biotech" || intervention.baseRisk <= 0) return 0;
    const selectedItems = selectedIds.map(getIntervention).filter((x) => Boolean(x));
    const pillarsThisDecade = selectedItems.filter((x) => x.category === "pillar").length;
    const hasBiomarkers = selectedIds.includes("biomarker_tracking");
    let risk = intervention.baseRisk;
    risk -= pillarsThisDecade * 0.05;
    if (hasBiomarkers && intervention.id !== "biomarker_tracking") {
      risk *= 0.5;
    }
    if (state.pillarCount >= 6) {
      risk -= 0.04;
    }
    return clamp(Math.round(risk * 100) / 100, 0.03, 0.45);
  }
  function previewNextDecade(state) {
    if (state.decadeIndex >= DECADES.length) return null;
    const decade = DECADES[state.decadeIndex];
    const selected = state.selectedIds.map(getIntervention).filter((x) => Boolean(x));
    const hasBiomarkers = state.selectedIds.includes("biomarker_tracking");
    const synergyMult = hasBiomarkers ? 1.2 : 1;
    let stressMit = 0;
    let gainV = 0;
    let gainC = 0;
    let gainM = 0;
    for (const item of selected) {
      stressMit += item.stressMitigation;
      const mult = item.id === "biomarker_tracking" ? 1 : synergyMult;
      gainV += item.effects.vitality * mult;
      gainC += item.effects.cognition * mult;
      gainM += item.effects.mobility * mult;
    }
    stressMit = Math.min(0.8, stressMit);
    const decayV = Math.max(2, decade.baseAgingDecay.vitality - state.cardioShield * 1.4);
    const decayC = Math.max(2, decade.baseAgingDecay.cognition - state.sleepMomentum * 1);
    const decayM = Math.max(2, decade.baseAgingDecay.mobility - state.muscleReserve * 1.6);
    const penV = decade.stressPenalty.vitality * (1 - stressMit);
    const penC = decade.stressPenalty.cognition * (1 - stressMit);
    const penM = decade.stressPenalty.mobility * (1 - stressMit);
    const nextV = clamp(Math.round(state.metrics.vitality + gainV - decayV - penV), 12, 100);
    const nextC = clamp(Math.round(state.metrics.cognition + gainC - decayC - penC), 12, 100);
    const nextM = clamp(Math.round(state.metrics.mobility + gainM - decayM - penM), 12, 100);
    return {
      age: decade.endAge,
      vitality: nextV,
      cognition: nextC,
      mobility: nextM,
      healthspan: computeHealthspan({ vitality: nextV, cognition: nextC, mobility: nextM })
    };
  }
  function toggleInterventionSelection(state, id) {
    if (state.screen !== "playing" || state.decadeIndex >= DECADES.length) return false;
    const item = getIntervention(id);
    if (!item || item.unlockDecadeIndex > state.decadeIndex) return false;
    const idx = state.selectedIds.indexOf(id);
    if (idx >= 0) {
      state.selectedIds.splice(idx, 1);
      state.energyRemaining += item.cost;
      return true;
    }
    if (state.energyRemaining < item.cost) {
      return false;
    }
    state.selectedIds.push(id);
    state.energyRemaining -= item.cost;
    return true;
  }
  function computeActiveYears(history) {
    if (history.length < 2) return 0;
    let activeYears = 0;
    for (let i = 1; i < history.length; i++) {
      const a = history[i - 1].healthspan;
      const b = history[i].healthspan;
      for (let y = 0; y < 10; y++) {
        const t = (y + 0.5) / 10;
        const val = a + (b - a) * t;
        if (val >= ACTIVE_THRESHOLD) {
          activeYears += 1;
        } else if (val >= ACTIVE_THRESHOLD - 10) {
          activeYears += 0.4;
        }
      }
    }
    return Math.round(activeYears);
  }
  function computeCurveSquareness(history) {
    if (history.length < 2) return 100;
    let playerSum = 0;
    let typicalSum = 0;
    let idealSum = 0;
    for (let i = 1; i < history.length; i++) {
      const pt = history[i];
      const typ = TYPICAL_AGING_POINTS[i]?.value ?? 50;
      const weight = i >= 3 ? 1.5 : 1;
      playerSum += pt.healthspan * weight;
      typicalSum += typ * weight;
      idealSum += 86 * weight;
    }
    const denom = Math.max(1, idealSum - typicalSum * 0.6);
    const raw = (playerSum - typicalSum * 0.6) / denom * 100;
    return clamp(Math.round(raw), 10, 100);
  }
  function commitDecade(state) {
    if (state.screen !== "playing" || state.decadeIndex >= DECADES.length) return null;
    const decade = DECADES[state.decadeIndex];
    const selected = state.selectedIds.map(getIntervention).filter((x) => Boolean(x));
    const hasBiomarkers = state.selectedIds.includes("biomarker_tracking");
    const synergyMult = hasBiomarkers ? 1.2 : 1;
    let stressMit = 0;
    let gainV = 0;
    let gainC = 0;
    let gainM = 0;
    const sideEffects = [];
    const breakthroughs = [];
    for (const item of selected) {
      stressMit += item.stressMitigation;
      const mult = item.id === "biomarker_tracking" ? 1 : synergyMult;
      let effV = item.effects.vitality * mult;
      let effC = item.effects.cognition * mult;
      let effM = item.effects.mobility * mult;
      if (item.category === "pillar") {
        state.pillarCount += 1;
        state.pillarUseCounts[item.id] = (state.pillarUseCounts[item.id] || 0) + 1;
      } else {
        state.biotechCount += 1;
        const risk = calculateEffectiveBiotechRisk(state, item, state.selectedIds);
        const roll = nextRand(state);
        if (roll < risk) {
          effV = Math.round(effV * 0.45) - 3;
          effC = Math.round(effC * 0.45) - 2;
          effM = Math.round(effM * 0.45) - 2;
          sideEffects.push(item.shortName);
        } else if (roll > 0.85 && hasBiomarkers) {
          effV = Math.round(effV * 1.15);
          effC = Math.round(effC * 1.15);
          effM = Math.round(effM * 1.15);
          breakthroughs.push(item.shortName);
        }
      }
      gainV += effV;
      gainC += effC;
      gainM += effM;
    }
    stressMit = Math.min(0.8, stressMit);
    const decayV = Math.max(2, decade.baseAgingDecay.vitality - state.cardioShield * 1.4);
    const decayC = Math.max(2, decade.baseAgingDecay.cognition - state.sleepMomentum * 1);
    const decayM = Math.max(2, decade.baseAgingDecay.mobility - state.muscleReserve * 1.6);
    const penV = decade.stressPenalty.vitality * (1 - stressMit);
    const penC = decade.stressPenalty.cognition * (1 - stressMit);
    const penM = decade.stressPenalty.mobility * (1 - stressMit);
    const prev = { ...state.metrics };
    const nextV = clamp(Math.round(prev.vitality + gainV - decayV - penV), 12, 100);
    const nextC = clamp(Math.round(prev.cognition + gainC - decayC - penC), 12, 100);
    const nextM = clamp(Math.round(prev.mobility + gainM - decayM - penM), 12, 100);
    const usedSleep = state.selectedIds.includes("deep_sleep");
    if (state.selectedIds.includes("strength_training")) {
      state.muscleReserve = Math.min(5, state.muscleReserve + 1);
    }
    if (usedSleep) {
      state.sleepMomentum = Math.min(4, state.sleepMomentum + 1);
    }
    if (state.selectedIds.includes("cardio_bp")) {
      state.cardioShield = Math.min(5, state.cardioShield + 1);
    }
    state.metrics = { vitality: nextV, cognition: nextC, mobility: nextM };
    state.healthspan = computeHealthspan(state.metrics);
    state.currentAge = decade.endAge;
    state.history.push({
      age: decade.endAge,
      vitality: nextV,
      cognition: nextC,
      mobility: nextM,
      healthspan: state.healthspan
    });
    state.activeHealthspanYears = computeActiveYears(state.history);
    state.curveSquareness = computeCurveSquareness(state.history);
    let summaryNote = `Finished your ${decade.ageLabel} with Healthspan ${state.healthspan}.`;
    if (sideEffects.length > 0) {
      summaryNote = `${sideEffects.join(", ")} had a mild side-effect! Pair Biotech with Proven Pillars & Biomarkers to keep risk low.`;
    } else if (breakthroughs.length > 0) {
      summaryNote = `Biomarker precision unlocked a breakthrough boost for ${breakthroughs.join(", ")}!`;
    } else if (stressMit >= 0.5) {
      summaryNote = `Great stress resilience! You buffered ${Math.round(stressMit * 100)}% of ${decade.stressTitle}.`;
    } else if (selected.length === 0) {
      summaryNote = `You coasted through your ${decade.ageLabel} without interventions\u2014daily habits matter!`;
    }
    const outcome = {
      decadeIndex: decade.decadeIndex,
      ageLabel: decade.ageLabel,
      selectedIds: [...state.selectedIds],
      biotechSideEffects: sideEffects,
      biotechBreakthroughs: breakthroughs,
      stressMitigatedPct: Math.round(stressMit * 100),
      deltaVitality: nextV - prev.vitality,
      deltaCognition: nextC - prev.cognition,
      deltaMobility: nextM - prev.mobility,
      healthspanAfter: state.healthspan,
      summaryNote
    };
    state.outcomes.push(outcome);
    state.lastOutcome = outcome;
    state.selectedIds = [];
    state.decadeIndex += 1;
    if (state.decadeIndex >= DECADES.length) {
      state.screen = "gameover";
      state.energyMax = 0;
      state.energyRemaining = 0;
      finalizeCentenarianSummary(state);
    } else {
      const nextDecade = DECADES[state.decadeIndex];
      const bonusEnergy = usedSleep ? 1 : 0;
      state.energyMax = nextDecade.energyBudget + bonusEnergy;
      state.energyRemaining = state.energyMax;
      if (nextDecade.conceptUnlockId && !state.seenConcepts.includes(nextDecade.conceptUnlockId)) {
        state.activeConceptId = nextDecade.conceptUnlockId;
        state.seenConcepts.push(nextDecade.conceptUnlockId);
      }
    }
    return outcome;
  }
  function finalizeCentenarianSummary(state) {
    const badges = [];
    if (state.curveSquareness >= 85) {
      badges.push({
        id: "squared_master",
        icon: "\u{1F4D0}",
        title: "Curve Squarer",
        description: `Kept your life-arc curve ${state.curveSquareness}% squared into your 90s!`
      });
    }
    if (state.activeHealthspanYears >= 70) {
      badges.push({
        id: "vibrant_century",
        icon: "\u{1F305}",
        title: "Vibrant Century",
        description: `Achieved ${state.activeHealthspanYears} active healthspan years out of 80 adult years.`
      });
    }
    if ((state.pillarUseCounts["deep_sleep"] || 0) >= 3) {
      badges.push({
        id: "sleep_champion",
        icon: "\u{1F319}",
        title: "Circadian Champion",
        description: "Prioritized restorative sleep across multiple decades."
      });
    }
    if ((state.pillarUseCounts["strength_training"] || 0) >= 3) {
      badges.push({
        id: "iron_mobility",
        icon: "\u{1F3CB}\uFE0F",
        title: "Iron Mobility Reserve",
        description: "Built lasting strength and bone resilience for your 80s & 90s."
      });
    }
    if ((state.pillarUseCounts["mindfulness_recovery"] || 0) >= 2) {
      badges.push({
        id: "calm_strategist",
        icon: "\u{1F33F}",
        title: "Calm Stress Strategist",
        description: "Mastered mindfulness to buffer career and life workload events."
      });
    }
    if (state.biotechCount >= 2 && state.pillarCount >= 8) {
      badges.push({
        id: "smart_integrator",
        icon: "\u{1F9EC}",
        title: "Smart Science Integrator",
        description: "Paired proven lifestyle foundations with emerging cellular biotech."
      });
    }
    if (badges.length === 0) {
      badges.push({
        id: "centenarian_explorer",
        icon: "\u{1F389}",
        title: "Centenarian Explorer",
        description: "Reached age 100 and learned how habits shape every decade!"
      });
    }
    state.milestones = badges.slice(0, 4);
    if (state.curveSquareness >= 88 && state.activeHealthspanYears >= 74) {
      state.archetype = {
        title: "Centenarian Trailblazer",
        subtitle: "You squared the healthspan curve with extraordinary balance and foresight!"
      };
    } else if (state.pillarCount >= state.biotechCount * 2 && state.activeHealthspanYears >= 60) {
      state.archetype = {
        title: "Preventive Wellness Sage",
        subtitle: "Your rock-solid daily pillars carried vitality and clarity all the way to 100."
      };
    } else if (state.biotechCount >= 3 && state.activeHealthspanYears >= 55) {
      state.archetype = {
        title: "Longevity Biotech Pioneer",
        subtitle: "You embraced frontier science to power a bold late-life resurgence."
      };
    } else {
      state.archetype = {
        title: "Resilient Life-Arc Voyager",
        subtitle: "You crossed age 100\u2014try stacking sleep, strength, and biomarkers to square the curve even higher!"
      };
    }
  }

  // src/render/waveformCanvas.ts
  var COLORS = {
    bgTop: "#FCF9F2",
    bgBottom: "#F2F7F3",
    gridLine: "rgba(102, 128, 118, 0.14)",
    axisText: "#667B75",
    activeBand: "rgba(138, 206, 169, 0.13)",
    activeLine: "rgba(76, 175, 125, 0.45)",
    typicalLine: "rgba(148, 138, 132, 0.55)",
    vitality: "#E67A63",
    cognition: "#4C91D8",
    mobility: "#4CAF7D",
    healthspan: "#2A5C55",
    healthspanFillTop: "rgba(92, 184, 152, 0.24)",
    healthspanFillBottom: "rgba(92, 184, 152, 0.02)",
    previewStroke: "#2A5C55"
  };
  var WaveformRenderer = class {
    canvas;
    ctx;
    width = 640;
    height = 320;
    dpr = 1;
    time = 0;
    animProgress = 1;
    particles = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D context for waveform canvas");
      }
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width || 640));
      const h = Math.max(180, Math.floor(rect.height || 300));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = w;
      this.height = h;
      this.canvas.width = Math.floor(w * this.dpr);
      this.canvas.height = Math.floor(h * this.dpr);
    }
    triggerDecadePulse() {
      this.animProgress = 0;
      this.spawnBurst(14, ["#E67A63", "#4C91D8", "#4CAF7D", "#F2C166"]);
    }
    triggerCelebrationConfetti() {
      this.spawnBurst(42, ["#E67A63", "#4C91D8", "#4CAF7D", "#F2C166", "#B388EB"]);
    }
    spawnBurst(count, palette) {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const speed = 35 + Math.random() * 90;
        this.particles.push({
          x: this.width * (0.2 + Math.random() * 0.65),
          y: this.height * (0.25 + Math.random() * 0.4),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          size: 3 + Math.random() * 4.5,
          alpha: 1,
          life: 0,
          maxLife: 1 + Math.random() * 1.1,
          color: palette[i % palette.length]
        });
      }
    }
    step(dt) {
      this.time += dt;
      if (this.animProgress < 1) {
        this.animProgress = Math.min(1, this.animProgress + dt * 2.4);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 65 * dt;
        p.alpha = 1 - p.life / p.maxLife;
      }
    }
    render(state, preview) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, COLORS.bgTop);
      bgGrad.addColorStop(1, COLORS.bgBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      const padLeft = w < 420 ? 36 : 46;
      const padRight = w < 420 ? 16 : 24;
      const padTop = 24;
      const padBottom = 34;
      const plotW = Math.max(120, w - padLeft - padRight);
      const plotH = Math.max(100, h - padTop - padBottom);
      const ageToX = (age) => padLeft + (age - 20) / 80 * plotW;
      const valToY = (val) => padTop + (1 - val / 100) * plotH;
      const activeTopY = valToY(100);
      const activeBotY = valToY(ACTIVE_THRESHOLD);
      ctx.fillStyle = COLORS.activeBand;
      ctx.fillRect(padLeft, activeTopY, plotW, activeBotY - activeTopY);
      const yTicks = [20, 40, 65, 80, 100];
      ctx.font = w < 420 ? '600 10px "SpaceMono", monospace' : '600 11px "SpaceMono", monospace';
      ctx.textBaseline = "middle";
      for (const val of yTicks) {
        const y = valToY(val);
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        if (val === ACTIVE_THRESHOLD) {
          ctx.strokeStyle = COLORS.activeLine;
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 1.4;
        } else {
          ctx.strokeStyle = COLORS.gridLine;
          ctx.setLineDash([]);
          ctx.lineWidth = 1;
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = val === ACTIVE_THRESHOLD ? "#388E63" : COLORS.axisText;
        ctx.textAlign = "right";
        ctx.fillText(String(val), padLeft - 8, y);
      }
      ctx.fillStyle = "rgba(42, 114, 80, 0.72)";
      ctx.font = w < 420 ? '600 10px "VarelaRound", sans-serif' : '600 11px "VarelaRound", sans-serif';
      ctx.textAlign = "right";
      ctx.fillText("Active Healthspan Zone (65+)", padLeft + plotW - 6, padTop + 11);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = w < 420 ? '600 10px "SpaceMono", monospace' : '600 11px "SpaceMono", monospace';
      for (let age = 20; age <= 100; age += 10) {
        const x = ageToX(age);
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.strokeStyle = age === state.currentAge ? "rgba(42, 92, 85, 0.25)" : "rgba(102, 128, 118, 0.08)";
        ctx.lineWidth = age === state.currentAge ? 1.5 : 1;
        ctx.stroke();
        ctx.fillStyle = age === state.currentAge ? "#1F4B45" : COLORS.axisText;
        ctx.fillText(`${age}`, x, padTop + plotH + 8);
      }
      const typCoords = TYPICAL_AGING_POINTS.map((p) => ({
        x: ageToX(p.age),
        y: valToY(p.value)
      }));
      this.drawSmoothPath(ctx, typCoords, COLORS.typicalLine, 2, [6, 5]);
      const typ80 = typCoords[6];
      if (typ80) {
        ctx.fillStyle = "rgba(128, 118, 112, 0.85)";
        ctx.font = w < 420 ? '600 9.5px "VarelaRound", sans-serif' : '600 10.5px "VarelaRound", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("Typical Aging", typ80.x, Math.min(padTop + plotH - 12, typ80.y + 12));
      }
      const waveShimmer = Math.sin(this.time * 2.4) * 0.55;
      const history = state.history;
      if (history.length > 0) {
        const getCoords = (getter) => history.map((pt, idx) => {
          const isLast = idx === history.length - 1;
          let yVal = getter(pt);
          if (isLast && history.length > 1 && this.animProgress < 1) {
            const prevVal = getter(history[idx - 1]);
            const ease = 1 - Math.pow(1 - this.animProgress, 3);
            yVal = prevVal + (yVal - prevVal) * ease;
          }
          if (isLast) yVal += waveShimmer;
          return { x: ageToX(pt.age), y: valToY(Math.max(0, Math.min(100, yVal))) };
        });
        const hsCoords = getCoords((p) => p.healthspan);
        const vitCoords = getCoords((p) => p.vitality);
        const cogCoords = getCoords((p) => p.cognition);
        const mobCoords = getCoords((p) => p.mobility);
        if (hsCoords.length >= 2) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(hsCoords[0].x, padTop + plotH);
          ctx.lineTo(hsCoords[0].x, hsCoords[0].y);
          this.traceCatmullRom(ctx, hsCoords, false);
          ctx.lineTo(hsCoords[hsCoords.length - 1].x, padTop + plotH);
          ctx.closePath();
          const fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
          fillGrad.addColorStop(0, COLORS.healthspanFillTop);
          fillGrad.addColorStop(1, COLORS.healthspanFillBottom);
          ctx.fillStyle = fillGrad;
          ctx.fill();
          ctx.restore();
        }
        if (preview && state.screen === "playing") {
          const last = history[history.length - 1];
          const drawPreviewSegment = (startVal, endVal, color, lineWidth) => {
            const x1 = ageToX(last.age);
            const y1 = valToY(startVal);
            const x2 = ageToX(preview.age);
            const y2 = valToY(endVal);
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            const cx = (x1 + x2) * 0.5;
            ctx.bezierCurveTo(cx, y1, cx, y2, x2, y2);
            ctx.strokeStyle = color;
            ctx.globalAlpha = 0.65;
            ctx.lineWidth = lineWidth;
            ctx.setLineDash([4, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(x2, y2, lineWidth + 1.5, 0, Math.PI * 2);
            ctx.fillStyle = "#FFFFFF";
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          };
          drawPreviewSegment(last.vitality, preview.vitality, COLORS.vitality, 2);
          drawPreviewSegment(last.cognition, preview.cognition, COLORS.cognition, 2);
          drawPreviewSegment(last.mobility, preview.mobility, COLORS.mobility, 2);
          drawPreviewSegment(last.healthspan, preview.healthspan, COLORS.previewStroke, 3);
        }
        this.drawSmoothPath(ctx, vitCoords, COLORS.vitality, 2.4);
        this.drawSmoothPath(ctx, cogCoords, COLORS.cognition, 2.4);
        this.drawSmoothPath(ctx, mobCoords, COLORS.mobility, 2.4);
        this.drawSmoothPath(ctx, hsCoords, COLORS.healthspan, 3.6);
        for (let i = 0; i < hsCoords.length; i++) {
          const pt = hsCoords[i];
          const isCurrent = i === hsCoords.length - 1;
          if (isCurrent) {
            const pulse = 8 + Math.sin(this.time * 3.5) * 3;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pulse, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(76, 175, 125, 0.22)";
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, isCurrent ? 5.5 : 3.8, 0, Math.PI * 2);
          ctx.fillStyle = "#FFFFFF";
          ctx.fill();
          ctx.strokeStyle = COLORS.healthspan;
          ctx.lineWidth = isCurrent ? 2.8 : 2;
          ctx.stroke();
        }
      }
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    drawSmoothPath(ctx, pts, color, lineWidth, dash = []) {
      if (pts.length === 0) return;
      ctx.save();
      ctx.beginPath();
      if (pts.length === 1) {
        ctx.arc(pts[0].x, pts[0].y, lineWidth, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
        return;
      }
      this.traceCatmullRom(ctx, pts);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (dash.length > 0) ctx.setLineDash(dash);
      ctx.stroke();
      ctx.restore();
    }
    traceCatmullRom(ctx, pts, moveToFirst = true) {
      if (moveToFirst) {
        ctx.moveTo(pts[0].x, pts[0].y);
      }
      if (pts.length === 2) {
        ctx.lineTo(pts[1].x, pts[1].y);
        return;
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
      }
    }
  };

  // src/main.ts
  var DEFAULT_RECORDS = {
    bestActiveYears: 0,
    bestSquareness: 0,
    runsCompleted: 0
  };
  var HealthspanHorizonApp = class {
    state = createInitialState(false);
    records = { ...DEFAULT_RECORDS };
    sound = new SoundManager();
    renderer;
    rafId = 0;
    lastTs = 0;
    paused = false;
    // Cached DOM elements
    elTitleOverlay;
    elDashboard;
    elCelebrationOverlay;
    elTutorialModal;
    elConceptModal;
    elGlossaryModal;
    elMuteBtn;
    async init() {
      await document.fonts.ready;
      this.elTitleOverlay = this.req("title-overlay");
      this.elDashboard = this.req("dashboard-shell");
      this.elCelebrationOverlay = this.req("celebration-overlay");
      this.elTutorialModal = this.req("tutorial-modal");
      this.elConceptModal = this.req("concept-modal");
      this.elGlossaryModal = this.req("glossary-modal");
      this.elMuteBtn = this.req("btn-mute");
      const canvas = this.req("waveform-canvas");
      this.renderer = new WaveformRenderer(canvas);
      try {
        const saved = await loadState("healthspan_records_v1", DEFAULT_RECORDS);
        this.records = {
          bestActiveYears: Number.isFinite(saved.bestActiveYears) ? saved.bestActiveYears : 0,
          bestSquareness: Number.isFinite(saved.bestSquareness) ? saved.bestSquareness : 0,
          runsCompleted: Number.isFinite(saved.runsCompleted) ? saved.runsCompleted : 0
        };
      } catch {
        this.records = { ...DEFAULT_RECORDS };
      }
      this.bindEvents();
      this.exposeWindowHandle();
      this.syncUI();
      window.addEventListener("resize", this.handleResize);
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required element #${id}`);
      return el;
    }
    handleResize = () => {
      this.renderer.resize();
    };
    bindEvents() {
      this.req("btn-start").addEventListener("click", () => {
        void this.sound.unlockAndStart();
        this.sound.play("decade");
        this.startRun(false);
      });
      this.req("btn-glossary").addEventListener("click", () => {
        void this.sound.unlockAndStart();
        this.sound.play("click");
        this.openGlossary();
      });
      this.elMuteBtn.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.elMuteBtn.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
        this.elMuteBtn.setAttribute("aria-pressed", String(muted));
      });
      this.req("btn-advance").addEventListener("click", () => {
        void this.sound.unlockAndStart();
        this.advanceDecade();
      });
      this.req("btn-tut-prev").addEventListener("click", () => {
        this.sound.play("click");
        if (this.state.tutorialStep > 0) {
          this.state.tutorialStep -= 1;
          this.syncUI();
        }
      });
      this.req("btn-tut-next").addEventListener("click", () => {
        this.sound.play("click");
        if (this.state.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.state.tutorialStep += 1;
        } else {
          this.state.tutorialActive = false;
          this.sound.play("milestone");
        }
        this.syncUI();
      });
      this.req("btn-tut-skip").addEventListener("click", () => {
        this.sound.play("click");
        this.state.tutorialActive = false;
        this.syncUI();
      });
      this.req("btn-concept-ok").addEventListener("click", () => {
        this.sound.play("click");
        this.state.activeConceptId = null;
        this.syncUI();
      });
      this.req("btn-concept-glossary").addEventListener("click", () => {
        this.sound.play("click");
        const popup = this.state.activeConceptId ? CONCEPT_POPUPS[this.state.activeConceptId] : void 0;
        this.state.activeConceptId = null;
        this.openGlossary(popup?.glossaryTermId);
      });
      this.req("btn-glossary-close").addEventListener("click", () => {
        this.sound.play("click");
        this.state.glossaryOpen = false;
        this.state.glossaryFocusId = null;
        this.syncUI();
      });
      this.req("btn-play-again").addEventListener("click", () => {
        void this.sound.unlockAndStart();
        this.sound.play("decade");
        this.startRun(true);
      });
      this.req("btn-celebrate-guide").addEventListener("click", () => {
        this.sound.play("click");
        this.openGlossary();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (this.state.glossaryOpen || this.state.activeConceptId || this.state.tutorialActive) {
            this.closeModals();
          }
          return;
        }
        if (this.state.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            void this.sound.unlockAndStart();
            this.startRun(false);
          }
          return;
        }
        if (this.state.screen !== "playing" || this.state.glossaryOpen || this.state.activeConceptId) {
          return;
        }
        if (e.key === "Enter") {
          e.preventDefault();
          this.advanceDecade();
        } else if (e.key === " " || e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          const unlocked = getUnlockedInterventions(this.state.decadeIndex);
          const nextPick = unlocked.find(
            (item) => !this.state.selectedIds.includes(item.id) && item.cost <= this.state.energyRemaining
          );
          if (nextPick) {
            e.preventDefault();
            this.toggleIntervention(nextPick.id);
          } else if (e.key === " ") {
            e.preventDefault();
            this.advanceDecade();
          }
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          if (this.state.selectedIds.length > 0) {
            e.preventDefault();
            this.toggleIntervention(this.state.selectedIds[this.state.selectedIds.length - 1]);
          }
        } else if (e.key >= "1" && e.key <= "9") {
          const idx = parseInt(e.key, 10) - 1;
          const unlocked = getUnlockedInterventions(this.state.decadeIndex);
          if (unlocked[idx]) {
            this.toggleIntervention(unlocked[idx].id);
          }
        }
      });
    }
    startRun(skipTutorial = false) {
      this.state = createInitialState(skipTutorial);
      this.state.screen = "playing";
      this.syncUI();
      this.renderer.resize();
      this.renderer.triggerDecadePulse();
    }
    toggleIntervention(id) {
      const changed = toggleInterventionSelection(this.state, id);
      if (changed) {
        const item = INTERVENTIONS.find((x) => x.id === id);
        if (this.state.selectedIds.includes(id)) {
          this.sound.play(item?.category === "biotech" ? "biotech" : "pillar");
        } else {
          this.sound.play("click");
        }
        this.syncUI();
      } else {
        this.sound.play("stress");
      }
      return changed;
    }
    advanceDecade() {
      if (this.state.screen !== "playing") return;
      if (this.state.activeConceptId) return;
      if (this.state.tutorialActive) {
        this.state.tutorialActive = false;
      }
      const outcome = commitDecade(this.state);
      if (!outcome) return;
      if (this.state.decadeIndex >= DECADES.length) {
        this.sound.play("celebrate");
        this.renderer.triggerCelebrationConfetti();
        this.persistRecords();
      } else if (outcome.biotechSideEffects.length > 0) {
        this.sound.play("stress");
        this.renderer.triggerDecadePulse();
      } else if (this.state.activeConceptId) {
        this.sound.play("milestone");
        this.renderer.triggerDecadePulse();
      } else {
        this.sound.play("decade");
        this.renderer.triggerDecadePulse();
      }
      this.syncUI();
    }
    persistRecords() {
      this.records.runsCompleted += 1;
      this.records.bestActiveYears = Math.max(
        this.records.bestActiveYears,
        this.state.activeHealthspanYears
      );
      this.records.bestSquareness = Math.max(
        this.records.bestSquareness,
        this.state.curveSquareness
      );
      void saveState("healthspan_records_v1", this.records).catch(() => {
      });
    }
    openGlossary(termId) {
      this.state.glossaryOpen = true;
      this.state.glossaryFocusId = termId ?? null;
      this.syncUI();
    }
    closeModals() {
      this.state.tutorialActive = false;
      this.state.activeConceptId = null;
      this.state.glossaryOpen = false;
      this.state.glossaryFocusId = null;
      this.syncUI();
    }
    syncUI() {
      const s = this.state;
      this.elTitleOverlay.classList.toggle("hidden", s.screen !== "title");
      this.elDashboard.classList.toggle("hidden", s.screen === "title");
      this.elCelebrationOverlay.classList.toggle("hidden", s.screen !== "gameover");
      const titleBest = this.req("title-best-chip");
      if (this.records.runsCompleted > 0) {
        titleBest.textContent = `Personal Best: ${this.records.bestActiveYears} Active Years \xB7 ${this.records.bestSquareness}% Squared`;
        titleBest.classList.remove("hidden");
      } else {
        titleBest.classList.add("hidden");
      }
      const decadeIdx = Math.min(s.decadeIndex, DECADES.length - 1);
      const decade = DECADES[decadeIdx];
      this.req("hud-age-badge").textContent = s.screen === "gameover" ? "Age 100 \xB7 Centenarian!" : `Age ${s.currentAge} \xB7 ${decade.ageLabel}`;
      this.req("hud-stage-title").textContent = s.screen === "gameover" ? "Centenarian Horizon" : decade.stageTitle;
      this.req("hud-active-years").textContent = `${s.activeHealthspanYears} yrs`;
      this.req("hud-squareness").textContent = `${s.curveSquareness}%`;
      const portraitImg = this.req("hud-portrait");
      portraitImg.src = `assets/portrait_${decade.portraitIndex}.png`;
      portraitImg.alt = `Protagonist in ${decade.ageLabel}`;
      const energyEl = this.req("hud-energy-pips");
      const pips = [];
      for (let i = 0; i < s.energyMax; i++) {
        const filled = i < s.energyRemaining;
        pips.push(`<span class="energy-pip ${filled ? "filled" : "used"}" aria-hidden="true"></span>`);
      }
      energyEl.innerHTML = pips.join("");
      this.req("hud-energy-text").textContent = `${s.energyRemaining}/${s.energyMax} Energy`;
      const preview = previewNextDecade(s);
      this.renderMetricPill("stat-vitality", "Vitality", s.metrics.vitality, preview?.vitality);
      this.renderMetricPill("stat-cognition", "Cognition", s.metrics.cognition, preview?.cognition);
      this.renderMetricPill("stat-mobility", "Mobility", s.metrics.mobility, preview?.mobility);
      this.renderMetricPill("stat-healthspan", "Healthspan", s.healthspan, preview?.healthspan);
      this.req("workflow-title").textContent = decade.workflowTitle;
      this.req("workflow-desc").textContent = decade.workflowDesc;
      this.req("stress-title").textContent = `Stress Event: ${decade.stressTitle}`;
      this.req("stress-desc").textContent = decade.stressDesc;
      const outcomeBanner = this.req("outcome-banner");
      if (s.lastOutcome && s.screen === "playing") {
        outcomeBanner.classList.remove("hidden");
        outcomeBanner.classList.toggle("warn", s.lastOutcome.biotechSideEffects.length > 0);
        this.req("outcome-text").textContent = s.lastOutcome.summaryNote;
      } else {
        outcomeBanner.classList.add("hidden");
      }
      this.renderInterventionDeck();
      const advanceBtn = this.req("btn-advance");
      if (s.decadeIndex === DECADES.length - 1) {
        advanceBtn.textContent = "Reach Age 100! \u2192";
      } else {
        advanceBtn.textContent = `Advance to Age ${decade.endAge} \u2192`;
      }
      this.renderTutorialModal();
      this.renderConceptModal();
      this.renderGlossaryModal();
      if (s.screen === "gameover") {
        this.renderCelebrationScreen();
      }
      this.updateWindowState();
      if (s.screen === "playing") {
        requestAnimationFrame(() => this.renderer.resize());
      }
    }
    renderMetricPill(id, label, current, nextVal) {
      const el = this.req(id);
      let deltaHtml = "";
      if (nextVal !== void 0 && this.state.screen === "playing") {
        const diff = nextVal - current;
        const sign = diff > 0 ? "+" : "";
        const cls = diff > 0 ? "pos" : diff < 0 ? "neg" : "flat";
        deltaHtml = `<span class="metric-delta ${cls}">${sign}${diff}</span>`;
      }
      el.innerHTML = `<span class="metric-label">${label}</span><span class="metric-val">${current}${deltaHtml}</span>`;
    }
    renderInterventionDeck() {
      const pillarsContainer = this.req("deck-pillars");
      const biotechContainer = this.req("deck-biotech");
      const unlocked = getUnlockedInterventions(this.state.decadeIndex);
      const pillars = INTERVENTIONS.filter((i) => i.category === "pillar");
      const biotechs = INTERVENTIONS.filter((i) => i.category === "biotech");
      pillarsContainer.innerHTML = pillars.map((item) => this.buildCardHtml(item, true)).join("");
      biotechContainer.innerHTML = biotechs.map((item) => this.buildCardHtml(item, unlocked.some((u) => u.id === item.id))).join("");
      document.querySelectorAll(".action-card[data-id]").forEach((card) => {
        const activate = (e) => {
          const target = e.target;
          if (target.closest(".card-help-btn")) return;
          const id = card.dataset.id;
          if (id) this.toggleIntervention(id);
        };
        card.addEventListener("click", activate);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activate(e);
          }
        });
      });
      document.querySelectorAll(".card-help-btn[data-term]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.sound.play("click");
          const termId = btn.dataset.term;
          this.openGlossary(termId);
        });
      });
    }
    buildCardHtml(item, isUnlocked) {
      const selected = this.state.selectedIds.includes(item.id);
      const canAfford = selected || this.state.energyRemaining >= item.cost;
      if (!isUnlocked) {
        const unlockAge = DECADES[item.unlockDecadeIndex]?.ageLabel ?? "Later";
        return `
        <div class="action-card locked" aria-disabled="true">
          <div class="card-top">
            <span class="card-icon">\u{1F512}</span>
            <span class="card-title">${item.shortName}</span>
            <span class="card-cost-pill">Unlocks ${unlockAge}</span>
          </div>
          <p class="card-desc">${item.tagline}</p>
        </div>
      `;
      }
      const effRisk = calculateEffectiveBiotechRisk(
        this.state,
        item,
        selected ? this.state.selectedIds : [...this.state.selectedIds, item.id]
      );
      const riskBadge = item.category === "biotech" ? `<span class="risk-pill ${effRisk <= 0.14 ? "low" : "med"}">Risk ${Math.round(effRisk * 100)}%</span>` : `<span class="safe-pill">Proven \xB7 0% Risk</span>`;
      const helpBtn = item.glossaryTermId ? `<button type="button" class="card-help-btn" data-term="${item.glossaryTermId}" title="Plain-language definition" aria-label="Explain ${item.shortName}">?</button>` : "";
      return `
      <div role="button" tabindex="0"
        class="action-card ${item.category} ${selected ? "selected" : ""} ${!canAfford ? "unaffordable" : ""}"
        data-id="${item.id}"
        aria-pressed="${selected}">
        <div class="card-top">
          <span class="card-icon">${item.icon}</span>
          <span class="card-title">${item.shortName}</span>
          <span class="card-cost-pill">${item.cost}\u26A1</span>
          ${helpBtn}
        </div>
        <p class="card-desc">${item.tagline}</p>
        <div class="card-footer">
          ${riskBadge}
          <span class="card-bonus">${item.specialTag}</span>
        </div>
      </div>
    `;
    }
    renderTutorialModal() {
      const show = this.state.screen === "playing" && this.state.tutorialActive;
      this.elTutorialModal.classList.toggle("hidden", !show);
      if (!show) return;
      const step = TUTORIAL_STEPS[this.state.tutorialStep];
      this.req("tut-badge").textContent = step.badge;
      this.req("tut-title").textContent = step.title;
      this.req("tut-body").textContent = step.body;
      this.req("tut-tip").textContent = step.highlightTip;
      const prevBtn = this.req("btn-tut-prev");
      const nextBtn = this.req("btn-tut-next");
      prevBtn.disabled = this.state.tutorialStep === 0;
      nextBtn.textContent = this.state.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Planning! \u2192" : "Next \u2192";
    }
    renderConceptModal() {
      const show = this.state.screen === "playing" && !this.state.tutorialActive && Boolean(this.state.activeConceptId);
      this.elConceptModal.classList.toggle("hidden", !show);
      if (!show || !this.state.activeConceptId) return;
      const popup = CONCEPT_POPUPS[this.state.activeConceptId];
      if (!popup) return;
      this.req("concept-badge").textContent = popup.badge;
      this.req("concept-title").textContent = popup.title;
      this.req("concept-summary").textContent = popup.summary;
      this.req("concept-how").textContent = popup.howItWorks;
      this.req("concept-real").textContent = popup.realLifeLink;
    }
    renderGlossaryModal() {
      const show = this.state.glossaryOpen;
      this.elGlossaryModal.classList.toggle("hidden", !show);
      if (!show) return;
      const listEl = this.req("glossary-list");
      listEl.innerHTML = GLOSSARY_TERMS.map((t) => {
        const focused = this.state.glossaryFocusId === t.id;
        return `
        <article class="glossary-item ${focused ? "focused" : ""}" id="gloss-${t.id}">
          <div class="glossary-item-head">
            <h4>${t.term}</h4>
            <span class="glossary-cat">${t.category}</span>
          </div>
          <p class="glossary-def">${t.plainDefinition}</p>
          <p class="glossary-why"><strong>Why it matters:</strong> ${t.whyItMatters}</p>
        </article>
      `;
      }).join("");
      if (this.state.glossaryFocusId) {
        const target = document.getElementById(`gloss-${this.state.glossaryFocusId}`);
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    renderCelebrationScreen() {
      const s = this.state;
      this.req("cel-archetype-title").textContent = s.archetype.title;
      this.req("cel-archetype-sub").textContent = s.archetype.subtitle;
      this.req("cel-active-years").textContent = `${s.activeHealthspanYears} / 80`;
      this.req("cel-squareness").textContent = `${s.curveSquareness}%`;
      this.req("cel-final-hs").textContent = `${s.healthspan}`;
      this.req("cel-pillars-biotech").textContent = `${s.pillarCount} Pillars \xB7 ${s.biotechCount} Biotech`;
      const badgesEl = this.req("cel-badges");
      badgesEl.innerHTML = s.milestones.map(
        (m) => `
        <div class="milestone-card">
          <span class="milestone-icon">${m.icon}</span>
          <div>
            <div class="milestone-title">${m.title}</div>
            <div class="milestone-desc">${m.description}</div>
          </div>
        </div>
      `
      ).join("");
    }
    loop = (ts) => {
      const dt = Math.min(0.1, Math.max(1e-3, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    stepSimulation(dt) {
      this.renderer.step(dt);
      const preview = this.state.screen === "playing" ? previewNextDecade(this.state) : null;
      this.renderer.render(this.state, preview);
    }
    updateWindowState() {
      if (!window.game) return;
      window.game.state = {
        screen: this.state.screen,
        score: this.state.activeHealthspanYears,
        lives: this.state.energyRemaining,
        player: {
          age: this.state.currentAge,
          decadeIndex: this.state.decadeIndex,
          vitality: this.state.metrics.vitality,
          cognition: this.state.metrics.cognition,
          mobility: this.state.metrics.mobility,
          healthspan: this.state.healthspan,
          energyRemaining: this.state.energyRemaining,
          activeHealthspanYears: this.state.activeHealthspanYears,
          curveSquareness: this.state.curveSquareness
        },
        tutorialActive: this.state.tutorialActive,
        activeConceptId: this.state.activeConceptId
      };
    }
    exposeWindowHandle() {
      window.game = {
        state: {
          screen: this.state.screen,
          score: this.state.activeHealthspanYears,
          lives: this.state.energyRemaining,
          player: {
            age: this.state.currentAge,
            decadeIndex: this.state.decadeIndex,
            vitality: this.state.metrics.vitality,
            cognition: this.state.metrics.cognition,
            mobility: this.state.metrics.mobility,
            healthspan: this.state.healthspan,
            energyRemaining: this.state.energyRemaining,
            activeHealthspanYears: this.state.activeHealthspanYears,
            curveSquareness: this.state.curveSquareness
          },
          tutorialActive: this.state.tutorialActive,
          activeConceptId: this.state.activeConceptId
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(stepDt);
          }
          this.updateWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTs = performance.now();
        },
        startRun: (skipTutorial = true) => this.startRun(skipTutorial),
        toggleIntervention: (id) => this.toggleIntervention(id),
        advanceDecade: () => this.advanceDecade(),
        openGlossary: (termId) => this.openGlossary(termId),
        closeModals: () => this.closeModals()
      };
    }
  };
  var app = new HealthspanHorizonApp();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zb3VuZE1hbmFnZXIudHMiLCAiLi4vc3JjL2RhdGEvY29udGVudC50cyIsICIuLi9zcmMvZW5naW5lL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3JlbmRlci93YXZlZm9ybUNhbnZhcy50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAncGlsbGFyJ1xuICB8ICdiaW90ZWNoJ1xuICB8ICdkZWNhZGUnXG4gIHwgJ3N0cmVzcydcbiAgfCAnbWlsZXN0b25lJ1xuICB8ICdjZWxlYnJhdGUnO1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdoZWFsdGhzcGFuX2hvcml6b25fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHVubG9ja0FuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2hvcml6b25fYmdtLm1wMycsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgICAgIHBpbGxhcjogJ2Fzc2V0cy9hdWRpby9waWxsYXIud2F2JyxcbiAgICAgICAgYmlvdGVjaDogJ2Fzc2V0cy9hdWRpby9iaW90ZWNoLndhdicsXG4gICAgICAgIGRlY2FkZTogJ2Fzc2V0cy9hdWRpby9kZWNhZGUud2F2JyxcbiAgICAgICAgc3RyZXNzOiAnYXNzZXRzL2F1ZGlvL3N0cmVzcy53YXYnLFxuICAgICAgICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vbWlsZXN0b25lLndhdicsXG4gICAgICAgIGNlbGVicmF0ZTogJ2Fzc2V0cy9hdWRpby9jZWxlYnJhdGUud2F2JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB2b2lkIHRoaXMudW5sb2NrQW5kU3RhcnQoKTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRQb3B1cCxcbiAgRGVjYWRlRXZlbnQsXG4gIEdsb3NzYXJ5VGVybSxcbiAgSW50ZXJ2ZW50aW9uLFxuICBUdXRvcmlhbFN0ZXAsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRZUElDQUxfQUdJTkdfUE9JTlRTOiBBcnJheTx7IGFnZTogbnVtYmVyOyB2YWx1ZTogbnVtYmVyIH0+ID0gW1xuICB7IGFnZTogMjAsIHZhbHVlOiA4NCB9LFxuICB7IGFnZTogMzAsIHZhbHVlOiA4MSB9LFxuICB7IGFnZTogNDAsIHZhbHVlOiA3NSB9LFxuICB7IGFnZTogNTAsIHZhbHVlOiA2NyB9LFxuICB7IGFnZTogNjAsIHZhbHVlOiA1NyB9LFxuICB7IGFnZTogNzAsIHZhbHVlOiA0NSB9LFxuICB7IGFnZTogODAsIHZhbHVlOiAzMyB9LFxuICB7IGFnZTogOTAsIHZhbHVlOiAyMyB9LFxuICB7IGFnZTogMTAwLCB2YWx1ZTogMTUgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBJTlRFUlZFTlRJT05TOiBJbnRlcnZlbnRpb25bXSA9IFtcbiAgLy8gUFJPVkVOIExJRkVTVFlMRSBQSUxMQVJTXG4gIHtcbiAgICBpZDogJ2RlZXBfc2xlZXAnLFxuICAgIG5hbWU6ICdEZWVwIFNsZWVwICYgQ2lyY2FkaWFuIFJoeXRobScsXG4gICAgc2hvcnROYW1lOiAnRGVlcCBTbGVlcCcsXG4gICAgY2F0ZWdvcnk6ICdwaWxsYXInLFxuICAgIGNvc3Q6IDEsXG4gICAgdW5sb2NrRGVjYWRlSW5kZXg6IDAsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REYxOScsXG4gICAgdGFnbGluZTogJ0NvbnNpc3RlbnQgOC1ob3VyIHJlc3QgJiBtb3JuaW5nIHN1bmxpZ2h0JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1JlZ3VsYXIgc2xlZXAgcmVwYWlycyBicmFpbiBjZWxscywgYmFsYW5jZXMgbW9vZCwgYW5kIHJlc3RvcmVzIHlvdXIgZGFpbHkgRW5lcmd5IHJlc2VydmUuJyxcbiAgICByZWFsV29ybGRUaXA6ICdLZWVwIGEgc3RlYWR5IGJlZHRpbWUgYW5kIGRpbSBicmlnaHQgc2NyZWVucyA0NSBtaW51dGVzIGJlZm9yZSBzbGVlcC4nLFxuICAgIGdsb3NzYXJ5VGVybUlkOiAnY2lyY2FkaWFuX3JoeXRobScsXG4gICAgZWZmZWN0czogeyB2aXRhbGl0eTogNCwgY29nbml0aW9uOiA1LCBtb2JpbGl0eTogMiB9LFxuICAgIGJhc2VSaXNrOiAwLFxuICAgIHN0cmVzc01pdGlnYXRpb246IDAuMzUsXG4gICAgc3BlY2lhbFRhZzogJysxIEJvbnVzIEVuZXJneSBuZXh0IGRlY2FkZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0cmVuZ3RoX3RyYWluaW5nJyxcbiAgICBuYW1lOiAnU3RyZW5ndGggJiBSZXNpc3RhbmNlIFRyYWluaW5nJyxcbiAgICBzaG9ydE5hbWU6ICdTdHJlbmd0aCcsXG4gICAgY2F0ZWdvcnk6ICdwaWxsYXInLFxuICAgIGNvc3Q6IDEsXG4gICAgdW5sb2NrRGVjYWRlSW5kZXg6IDAsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REZDQlx1RkUwRicsXG4gICAgdGFnbGluZTogJ1Byb2dyZXNzaXZlIHJlc2lzdGFuY2UgJiBib25lLWJ1aWxkaW5nIG1vdmVtZW50JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0J1aWxkaW5nIG11c2NsZSBhbmQgc3Ryb25nIGJvbmVzIGVhcmx5IGFjdHMgbGlrZSBhIHNhdmluZ3MgYWNjb3VudCB0aGF0IHByb3RlY3RzIG1vYmlsaXR5IGluIHlvdXIgNzBzXHUyMDEzOTBzLicsXG4gICAgcmVhbFdvcmxkVGlwOiAnMlx1MjAxMzMgc2Vzc2lvbnMgYSB3ZWVrIG9mIGJvZHl3ZWlnaHQsIGJhbmRzLCBvciB3ZWlnaHRzIGtlZXAgam9pbnRzIHJlc2lsaWVudC4nLFxuICAgIGdsb3NzYXJ5VGVybUlkOiAnbXVzY2xlX3Jlc2VydmUnLFxuICAgIGVmZmVjdHM6IHsgdml0YWxpdHk6IDMsIGNvZ25pdGlvbjogMiwgbW9iaWxpdHk6IDcgfSxcbiAgICBiYXNlUmlzazogMCxcbiAgICBzdHJlc3NNaXRpZ2F0aW9uOiAwLjE1LFxuICAgIHNwZWNpYWxUYWc6ICdCdWlsZHMgbGFzdGluZyBNdXNjbGUgUmVzZXJ2ZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmRpb19icCcsXG4gICAgbmFtZTogJ0NhcmRpbyAmIEJsb29kIFByZXNzdXJlIENvbnRyb2wnLFxuICAgIHNob3J0TmFtZTogJ0hlYXJ0ICYgQ2FyZGlvJyxcbiAgICBjYXRlZ29yeTogJ3BpbGxhcicsXG4gICAgY29zdDogMSxcbiAgICB1bmxvY2tEZWNhZGVJbmRleDogMCxcbiAgICBpY29uOiAnXHUyNzY0XHVGRTBGJyxcbiAgICB0YWdsaW5lOiAnQWVyb2JpYyBzdGFtaW5hICYgaGVhbHRoeSB2ZXNzZWwgcHJlc3N1cmUnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnQnJpc2sgd2Fsa2luZywgY3ljbGluZywgb3Igc3dpbW1pbmcgcmFpc2VzIFZPMiBNYXggYW5kIGtlZXBzIGJsb29kIGZsb3dpbmcgc21vb3RobHkgdG8gaGVhcnQgYW5kIGJyYWluLicsXG4gICAgcmVhbFdvcmxkVGlwOiAnQWltIGZvciByZWd1bGFyIGJyaXNrIG1vdmVtZW50IHdoZXJlIHlvdSBjYW4gdGFsayBidXQgZmVlbCB5b3VyIGhlYXJ0IHdvcmtpbmcuJyxcbiAgICBnbG9zc2FyeVRlcm1JZDogJ3ZvMl9tYXgnLFxuICAgIGVmZmVjdHM6IHsgdml0YWxpdHk6IDcsIGNvZ25pdGlvbjogMywgbW9iaWxpdHk6IDMgfSxcbiAgICBiYXNlUmlzazogMCxcbiAgICBzdHJlc3NNaXRpZ2F0aW9uOiAwLjE1LFxuICAgIHNwZWNpYWxUYWc6ICdTaGllbGRzIGxhdGUtbGlmZSBWaXRhbGl0eScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21pbmRmdWxuZXNzX3JlY292ZXJ5JyxcbiAgICBuYW1lOiAnTWluZGZ1bG5lc3MgJiBTdHJlc3MgUmVjb3ZlcnknLFxuICAgIHNob3J0TmFtZTogJ01pbmRmdWxuZXNzJyxcbiAgICBjYXRlZ29yeTogJ3BpbGxhcicsXG4gICAgY29zdDogMSxcbiAgICB1bmxvY2tEZWNhZGVJbmRleDogMCxcbiAgICBpY29uOiAnXHVEODNDXHVERjNGJyxcbiAgICB0YWdsaW5lOiAnQnJlYXRoaW5nIHBhdXNlcywgbmF0dXJlIHdhbGtzICYgc29jaWFsIGJvbmRzJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0NhbG1pbmcgY2hyb25pYyBzdHJlc3MgcHJvdGVjdHMgbWVtb3J5LCBsb3dlcnMgYmxvb2QgcHJlc3N1cmUsIGFuZCBjdXRzIHdvcmtsb2FkIHBlbmFsdGllcyBpbiBoYWxmLicsXG4gICAgcmVhbFdvcmxkVGlwOiAnVGFrZSA1LW1pbnV0ZSBicmVhdGhpbmcgYnJlYWtzIGFuZCBzdGF5IGNvbm5lY3RlZCB3aXRoIGZyaWVuZHMgYW5kIGZhbWlseS4nLFxuICAgIGdsb3NzYXJ5VGVybUlkOiAnbmV1cm9wbGFzdGljaXR5JyxcbiAgICBlZmZlY3RzOiB7IHZpdGFsaXR5OiAzLCBjb2duaXRpb246IDcsIG1vYmlsaXR5OiAyIH0sXG4gICAgYmFzZVJpc2s6IDAsXG4gICAgc3RyZXNzTWl0aWdhdGlvbjogMC41LFxuICAgIHNwZWNpYWxUYWc6ICdDdXRzIFdvcmtsb2FkIFN0cmVzcyBieSA1MCUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiYWxhbmNlZF9udXRyaXRpb24nLFxuICAgIG5hbWU6ICdCYWxhbmNlZCBXaG9sZS1Gb29kIE51dHJpdGlvbicsXG4gICAgc2hvcnROYW1lOiAnTnV0cml0aW9uJyxcbiAgICBjYXRlZ29yeTogJ3BpbGxhcicsXG4gICAgY29zdDogMSxcbiAgICB1bmxvY2tEZWNhZGVJbmRleDogMCxcbiAgICBpY29uOiAnXHVEODNFXHVERDU3JyxcbiAgICB0YWdsaW5lOiAnRmliZXIsIGNvbG9yZnVsIHBsYW50cywgcHJvdGVpbiAmIGh5ZHJhdGlvbicsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdTdGVhZHkgbnV0cmllbnRzIGZ1ZWwgZXZlcnkgY2VsbCwgc3RhYmlsaXplIGVuZXJneSBsZXZlbHMsIGFuZCBtYWtlIGNlbGx1bGFyIHRoZXJhcGllcyBzYWZlci4nLFxuICAgIHJlYWxXb3JsZFRpcDogJ0ZpbGwgaGFsZiB5b3VyIHBsYXRlIHdpdGggY29sb3JmdWwgdmVnZ2llcyBhbmQgZnJ1aXRzLCBwbHVzIGxlYW4gcHJvdGVpbi4nLFxuICAgIGdsb3NzYXJ5VGVybUlkOiAnYmxvb2RfcHJlc3N1cmUnLFxuICAgIGVmZmVjdHM6IHsgdml0YWxpdHk6IDQsIGNvZ25pdGlvbjogNCwgbW9iaWxpdHk6IDQgfSxcbiAgICBiYXNlUmlzazogMCxcbiAgICBzdHJlc3NNaXRpZ2F0aW9uOiAwLjEsXG4gICAgc3BlY2lhbFRhZzogJ0FsbC1hcm91bmQgc3RlYWR5IGJvb3N0JyxcbiAgfSxcblxuICAvLyBFWFBFUklNRU5UQUwgQklPVEVDSCBJTlRFUlZFTlRJT05TXG4gIHtcbiAgICBpZDogJ2Jpb21hcmtlcl90cmFja2luZycsXG4gICAgbmFtZTogJ1RhcmdldGVkIEJpb21hcmtlciBUcmFja2luZycsXG4gICAgc2hvcnROYW1lOiAnQmlvbWFya2VycycsXG4gICAgY2F0ZWdvcnk6ICdiaW90ZWNoJyxcbiAgICBjb3N0OiAxLFxuICAgIHVubG9ja0RlY2FkZUluZGV4OiAyLCAvLyBVbmxvY2tzIGluIDQwc1xuICAgIGljb246ICdcdUQ4M0RcdUREMkMnLFxuICAgIHRhZ2xpbmU6ICdCbG9vZCBwYW5lbHMsIHNsZWVwIG1ldHJpY3MgJiBlYXJseSBwcmV2ZW50aW9uJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ01lYXN1cmVzIGtleSBoZWFsdGggY2x1ZXMgZWFybHkgc28geW91IGNhbiBwZXJzb25hbGl6ZSBoYWJpdHMgYW5kIGN1dCBCaW90ZWNoIHJpc2sgaW4gaGFsZi4nLFxuICAgIHJlYWxXb3JsZFRpcDogJ1JvdXRpbmUgY2hlY2t1cHMgYW5kIGJsb29kLXByZXNzdXJlIGxvZ3MgY2F0Y2ggdGlueSBzaGlmdHMgeWVhcnMgZWFybHkuJyxcbiAgICBnbG9zc2FyeVRlcm1JZDogJ2Jpb21hcmtlcnMnLFxuICAgIGVmZmVjdHM6IHsgdml0YWxpdHk6IDMsIGNvZ25pdGlvbjogNCwgbW9iaWxpdHk6IDMgfSxcbiAgICBiYXNlUmlzazogMC4wOCxcbiAgICBzdHJlc3NNaXRpZ2F0aW9uOiAwLjEsXG4gICAgc3BlY2lhbFRhZzogJ0hhbHZlcyBCaW90ZWNoIHJpc2sgJiArMjAlIGJvb3N0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VsbHVsYXJfcmVwYWlyJyxcbiAgICBuYW1lOiAnQ2VsbHVsYXIgUmVwYWlyIEJvb3N0JyxcbiAgICBzaG9ydE5hbWU6ICdDZWxsIFJlcGFpcicsXG4gICAgY2F0ZWdvcnk6ICdiaW90ZWNoJyxcbiAgICBjb3N0OiAyLFxuICAgIHVubG9ja0RlY2FkZUluZGV4OiAzLCAvLyBVbmxvY2tzIGluIDUwc1xuICAgIGljb246ICdcdUQ4M0VcdURERUMnLFxuICAgIHRhZ2xpbmU6ICdOQUQrICYgYXV0b3BoYWd5IHN1cHBvcnQgZm9yIGNlbGwgZW5lcmd5JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0hlbHBzIGNlbGxzIHJlY3ljbGUgd29ybiBwYXJ0cyBhbmQgcmVzdG9yZSBtaXRvY2hvbmRyaWEuIFdvcmtzIG11Y2ggc2FmZXIgd2hlbiBwYWlyZWQgd2l0aCBTbGVlcCAmIE51dHJpdGlvbi4nLFxuICAgIHJlYWxXb3JsZFRpcDogJ0VtZXJnaW5nIGNlbGx1bGFyIHNjaWVuY2UgaXMgZXhjaXRpbmdcdTIwMTRidXQgc3RpbGwgd29ya3MgYmVzdCBhdG9wIGRhaWx5IGJhc2ljcy4nLFxuICAgIGdsb3NzYXJ5VGVybUlkOiAnY2VsbHVsYXJfcmVwYWlyJyxcbiAgICBlZmZlY3RzOiB7IHZpdGFsaXR5OiAxMiwgY29nbml0aW9uOiAxMCwgbW9iaWxpdHk6IDYgfSxcbiAgICBiYXNlUmlzazogMC4yNSxcbiAgICBzdHJlc3NNaXRpZ2F0aW9uOiAwLFxuICAgIHNwZWNpYWxUYWc6ICdIaWdoIFZpdGFsaXR5ICYgQ29nbml0aW9uIHN1cmdlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Vub2x5dGljX2NsZWFudXAnLFxuICAgIG5hbWU6ICdTZW5vbHl0aWMgQ2xlYW51cCcsXG4gICAgc2hvcnROYW1lOiAnU2Vub2x5dGljcycsXG4gICAgY2F0ZWdvcnk6ICdiaW90ZWNoJyxcbiAgICBjb3N0OiAyLFxuICAgIHVubG9ja0RlY2FkZUluZGV4OiA0LCAvLyBVbmxvY2tzIGluIDYwc1xuICAgIGljb246ICdcdTI3MjgnLFxuICAgIHRhZ2xpbmU6ICdDbGVhcnMgd29ybi1vdXQgXCJ6b21iaWUgY2VsbHNcIiBpbiB0aXNzdWVzJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1RhcmdldHMgc2x1Z2dpc2ggb2xkIGNlbGxzIHRoYXQgY2F1c2Ugam9pbnQgc3RpZmZuZXNzIGFuZCBpbmZsYW1tYXRpb24sIHVubG9ja2luZyBiaWcgTW9iaWxpdHkgZ2FpbnMuJyxcbiAgICByZWFsV29ybGRUaXA6ICdSZXNlYXJjaGVycyBhcmUgdGVzdGluZyBzZW5vbHl0aWNzIGluIGNsaW5pY2FsIHRyaWFscyB0byBrZWVwIGpvaW50cyBhZ2lsZS4nLFxuICAgIGdsb3NzYXJ5VGVybUlkOiAnc2Vub2x5dGljcycsXG4gICAgZWZmZWN0czogeyB2aXRhbGl0eTogMTAsIGNvZ25pdGlvbjogNywgbW9iaWxpdHk6IDEzIH0sXG4gICAgYmFzZVJpc2s6IDAuMyxcbiAgICBzdHJlc3NNaXRpZ2F0aW9uOiAwLFxuICAgIHNwZWNpYWxUYWc6ICdNYWpvciBNb2JpbGl0eSAmIHRpc3N1ZSByZWZyZXNoJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXBpZ2VuZXRpY19yZXByb2dyYW1taW5nJyxcbiAgICBuYW1lOiAnRXBpZ2VuZXRpYyBSZXByb2dyYW1taW5nJyxcbiAgICBzaG9ydE5hbWU6ICdFcGlnZW5ldGljcycsXG4gICAgY2F0ZWdvcnk6ICdiaW90ZWNoJyxcbiAgICBjb3N0OiAyLFxuICAgIHVubG9ja0RlY2FkZUluZGV4OiA1LCAvLyBVbmxvY2tzIGluIDcwc1xuICAgIGljb246ICdcdUQ4M0NcdURGMUYnLFxuICAgIHRhZ2xpbmU6ICdSZXNldHMgeW91dGhmdWwgZ2VuZS1leHByZXNzaW9uIHN3aXRjaGVzJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0V4cGVyaW1lbnRhbCBmcm9udGllciB0aGVyYXB5IHRoYXQgdHVuZXMgaG93IGNlbGxzIHJlYWQgRE5BXHUyMDE0aHVnZSB1cHNpZGUsIGhpZ2hlc3QgcmlzayBpZiBoYWJpdHMgYXJlIHdlYWsuJyxcbiAgICByZWFsV29ybGRUaXA6ICdTdGlsbCBpbiBlYXJseSBsYWJzIHRvZGF5LCByZW1pbmRpbmcgdXMgd2h5IHByb3ZlbiBoYWJpdHMgYXJlIGlycmVwbGFjZWFibGUuJyxcbiAgICBnbG9zc2FyeVRlcm1JZDogJ2VwaWdlbmV0aWNzJyxcbiAgICBlZmZlY3RzOiB7IHZpdGFsaXR5OiAxNCwgY29nbml0aW9uOiAxNCwgbW9iaWxpdHk6IDEyIH0sXG4gICAgYmFzZVJpc2s6IDAuMzUsXG4gICAgc3RyZXNzTWl0aWdhdGlvbjogMCxcbiAgICBzcGVjaWFsVGFnOiAnSHVnZSBhbGwtY3VydmUgeW91dGhmdWwgcmVzZXQnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IERFQ0FERVM6IERlY2FkZUV2ZW50W10gPSBbXG4gIHtcbiAgICBkZWNhZGVJbmRleDogMCxcbiAgICBhZ2VMYWJlbDogJzIwcycsXG4gICAgc3RhcnRBZ2U6IDIwLFxuICAgIGVuZEFnZTogMzAsXG4gICAgc3RhZ2VUaXRsZTogJ0ZvdW5kYXRpb24gWWVhcnMnLFxuICAgIHBvcnRyYWl0SW5kZXg6IDAsXG4gICAgd29ya2Zsb3dUaXRsZTogJ0xpZmUgV29ya2Zsb3c6IERhaWx5IFJoeXRobSBTZXR1cCcsXG4gICAgd29ya2Zsb3dEZXNjOiAnQnVpbGQgeW91ciBiYXNlbGluZSBzbGVlcCwgbW92ZW1lbnQsIGFuZCBtZWFsIHJvdXRpbmVzIHdoaWxlIGxhdW5jaGluZyBpbnRvIGFkdWx0aG9vZC4nLFxuICAgIHN0cmVzc1RpdGxlOiAnRmlyc3QgQ2FyZWVyIFNwcmludCAmIExhdGUgTmlnaHRzJyxcbiAgICBzdHJlc3NEZXNjOiAnVGlnaHQgZGVhZGxpbmVzIGFuZCBsYXRlIHNjcmVlbnMgdHVnIGF0IHlvdXIgc2xlZXAgc2NoZWR1bGUgYW5kIGVuZXJneS4nLFxuICAgIHN0cmVzc1BlbmFsdHk6IHsgdml0YWxpdHk6IDUsIGNvZ25pdGlvbjogNSwgbW9iaWxpdHk6IDMgfSxcbiAgICBiYXNlQWdpbmdEZWNheTogeyB2aXRhbGl0eTogMywgY29nbml0aW9uOiAyLCBtb2JpbGl0eTogMyB9LFxuICAgIGVuZXJneUJ1ZGdldDogNCxcbiAgICB0eXBpY2FsSGVhbHRoc3BhbjogODEsXG4gIH0sXG4gIHtcbiAgICBkZWNhZGVJbmRleDogMSxcbiAgICBhZ2VMYWJlbDogJzMwcycsXG4gICAgc3RhcnRBZ2U6IDMwLFxuICAgIGVuZEFnZTogNDAsXG4gICAgc3RhZ2VUaXRsZTogJ0J1aWxkaW5nIE1vbWVudHVtJyxcbiAgICBwb3J0cmFpdEluZGV4OiAwLFxuICAgIHdvcmtmbG93VGl0bGU6ICdMaWZlIFdvcmtmbG93OiBTdHJlc3MgJiBTY2hlZHVsZSBCYWxhbmNlJyxcbiAgICB3b3JrZmxvd0Rlc2M6ICdQcm90ZWN0IHJlY292ZXJ5IHdpbmRvd3MgYXMgd29yayByZXNwb25zaWJpbGl0aWVzIGFuZCBmYW1pbHkgY29tbWl0bWVudHMgZ3Jvdy4nLFxuICAgIHN0cmVzc1RpdGxlOiAnQ2FyZWVyIEFjY2VsZXJhdGlvbiAmIEhpZ2ggV29ya2xvYWQnLFxuICAgIHN0cmVzc0Rlc2M6ICdMb25nIG1lZXRpbmdzIGFuZCBtdWx0aXRhc2tpbmcgc3Bpa2Ugc3RyZXNzIGhvcm1vbmVzIHVubGVzcyBidWZmZXJlZCBieSBtaW5kZnVsbmVzcyBvciBzbGVlcC4nLFxuICAgIHN0cmVzc1BlbmFsdHk6IHsgdml0YWxpdHk6IDksIGNvZ25pdGlvbjogOSwgbW9iaWxpdHk6IDYgfSxcbiAgICBiYXNlQWdpbmdEZWNheTogeyB2aXRhbGl0eTogNSwgY29nbml0aW9uOiA0LCBtb2JpbGl0eTogNSB9LFxuICAgIGVuZXJneUJ1ZGdldDogNCxcbiAgICB0eXBpY2FsSGVhbHRoc3BhbjogNzUsXG4gICAgY29uY2VwdFVubG9ja0lkOiAnd29ya2xvYWRfc3RyZXNzJyxcbiAgfSxcbiAge1xuICAgIGRlY2FkZUluZGV4OiAyLFxuICAgIGFnZUxhYmVsOiAnNDBzJyxcbiAgICBzdGFydEFnZTogNDAsXG4gICAgZW5kQWdlOiA1MCxcbiAgICBzdGFnZVRpdGxlOiAnTWlkbGlmZSBQaXZvdCcsXG4gICAgcG9ydHJhaXRJbmRleDogMSxcbiAgICB3b3JrZmxvd1RpdGxlOiAnTGlmZSBXb3JrZmxvdzogUHJldmVudGl2ZSBTY3JlZW5pbmcgJiBDaGVja3VwcycsXG4gICAgd29ya2Zsb3dEZXNjOiAnVGltZSBmb3IgYmFzZWxpbmUgYmxvb2QtcHJlc3N1cmUgY2hlY2tzLCBiaW9tYXJrZXIgcGFuZWxzLCBhbmQgc3RyZW5ndGggcHJlc2VydmF0aW9uLicsXG4gICAgc3RyZXNzVGl0bGU6ICdEZXNrLUhlYXZ5IENydW5jaCAmIE1ldGFib2xpYyBTaGlmdCcsXG4gICAgc3RyZXNzRGVzYzogJ1NpdHRpbmcgZm9yIGxvbmcgaG91cnMgc2xvd3MgbWV0YWJvbGlzbSBhbmQgc3RpZmZlbnMgam9pbnRzIGlmIG1vYmlsaXR5IGlzIG5lZ2xlY3RlZC4nLFxuICAgIHN0cmVzc1BlbmFsdHk6IHsgdml0YWxpdHk6IDEwLCBjb2duaXRpb246IDgsIG1vYmlsaXR5OiA5IH0sXG4gICAgYmFzZUFnaW5nRGVjYXk6IHsgdml0YWxpdHk6IDcsIGNvZ25pdGlvbjogNSwgbW9iaWxpdHk6IDcgfSxcbiAgICBlbmVyZ3lCdWRnZXQ6IDQsXG4gICAgdHlwaWNhbEhlYWx0aHNwYW46IDY3LFxuICAgIGNvbmNlcHRVbmxvY2tJZDogJ2Jpb21hcmtlcnNfdW5sb2NrJyxcbiAgfSxcbiAge1xuICAgIGRlY2FkZUluZGV4OiAzLFxuICAgIGFnZUxhYmVsOiAnNTBzJyxcbiAgICBzdGFydEFnZTogNTAsXG4gICAgZW5kQWdlOiA2MCxcbiAgICBzdGFnZVRpdGxlOiAnUHJldmVudGl2ZSBGcm9udGllcicsXG4gICAgcG9ydHJhaXRJbmRleDogMSxcbiAgICB3b3JrZmxvd1RpdGxlOiAnTGlmZSBXb3JrZmxvdzogQXJ0ZXJpYWwgQ2FyZSAmIENlbGx1bGFyIFNjaWVuY2UnLFxuICAgIHdvcmtmbG93RGVzYzogJ1BhaXIgcHJvdmVuIGhlYXJ0ICYgc2xlZXAgaGFiaXRzIHdpdGggbmV3bHkgdW5sb2NrZWQgQ2VsbHVsYXIgUmVwYWlyIGJpb3RlY2guJyxcbiAgICBzdHJlc3NUaXRsZTogJ1NhbmR3aWNoLUdlbmVyYXRpb24gQ2FyZWdpdmluZycsXG4gICAgc3RyZXNzRGVzYzogJ1N1cHBvcnRpbmcgbG92ZWQgb25lcyB3aGlsZSBtYW5hZ2luZyBwZWFrIGNhcmVlciBkdXRpZXMgdGVzdHMgeW91ciBzdGFtaW5hLicsXG4gICAgc3RyZXNzUGVuYWx0eTogeyB2aXRhbGl0eTogMTEsIGNvZ25pdGlvbjogMTAsIG1vYmlsaXR5OiA5IH0sXG4gICAgYmFzZUFnaW5nRGVjYXk6IHsgdml0YWxpdHk6IDksIGNvZ25pdGlvbjogNywgbW9iaWxpdHk6IDkgfSxcbiAgICBlbmVyZ3lCdWRnZXQ6IDUsXG4gICAgdHlwaWNhbEhlYWx0aHNwYW46IDU3LFxuICAgIGNvbmNlcHRVbmxvY2tJZDogJ2Jpb3RlY2hfdW5sb2NrJyxcbiAgfSxcbiAge1xuICAgIGRlY2FkZUluZGV4OiA0LFxuICAgIGFnZUxhYmVsOiAnNjBzJyxcbiAgICBzdGFydEFnZTogNjAsXG4gICAgZW5kQWdlOiA3MCxcbiAgICBzdGFnZVRpdGxlOiAnQWN0aXZlIEVuY29yZScsXG4gICAgcG9ydHJhaXRJbmRleDogMixcbiAgICB3b3JrZmxvd1RpdGxlOiAnTGlmZSBXb3JrZmxvdzogSm9pbnQgU3Rld2FyZHNoaXAgJiBFbmNvcmUgUHVycG9zZScsXG4gICAgd29ya2Zsb3dEZXNjOiAnU3RheSBzb2NpYWxseSBhY3RpdmUsIGd1YXJkIG11c2NsZSBtYXNzLCBhbmQgZXhwbG9yZSBTZW5vbHl0aWMgdGlzc3VlIGNsZWFudXAuJyxcbiAgICBzdHJlc3NUaXRsZTogJ1RyYW5zaXRpb24gJiBKb2ludCBXZWFyJyxcbiAgICBzdHJlc3NEZXNjOiAnVGlzc3VlIHJlY292ZXJ5IHRha2VzIGxvbmdlciBub3dcdTIwMTRzdHJlbmd0aCBhbmQgc2Vub2x5dGljcyBoZWxwIGtlZXAgeW91IGFnaWxlLicsXG4gICAgc3RyZXNzUGVuYWx0eTogeyB2aXRhbGl0eTogMTAsIGNvZ25pdGlvbjogOSwgbW9iaWxpdHk6IDEyIH0sXG4gICAgYmFzZUFnaW5nRGVjYXk6IHsgdml0YWxpdHk6IDExLCBjb2duaXRpb246IDksIG1vYmlsaXR5OiAxMiB9LFxuICAgIGVuZXJneUJ1ZGdldDogNSxcbiAgICB0eXBpY2FsSGVhbHRoc3BhbjogNDUsXG4gICAgY29uY2VwdFVubG9ja0lkOiAnc2Vub2x5dGljc191bmxvY2snLFxuICB9LFxuICB7XG4gICAgZGVjYWRlSW5kZXg6IDUsXG4gICAgYWdlTGFiZWw6ICc3MHMnLFxuICAgIHN0YXJ0QWdlOiA3MCxcbiAgICBlbmRBZ2U6IDgwLFxuICAgIHN0YWdlVGl0bGU6ICdSZXNpbGllbmNlIEVyYScsXG4gICAgcG9ydHJhaXRJbmRleDogMixcbiAgICB3b3JrZmxvd1RpdGxlOiAnTGlmZSBXb3JrZmxvdzogQmFsYW5jZSwgTGVhcm5pbmcgJiBGcm9udGllciBDYXJlJyxcbiAgICB3b3JrZmxvd0Rlc2M6ICdLZWVwIGxlYXJuaW5nIG5ldyBza2lsbHMgZm9yIGJyYWluIHNoYXJwbmVzczsgRXBpZ2VuZXRpYyBSZXByb2dyYW1taW5nIHVubG9ja3MuJyxcbiAgICBzdHJlc3NUaXRsZTogJ1NlbnNvcnkgJiBCYWxhbmNlIENoYWxsZW5nZScsXG4gICAgc3RyZXNzRGVzYzogJ1Byb3RlY3RpbmcgZXF1aWxpYnJpdW0sIG1lbW9yeSwgYW5kIGNhcmRpb3Zhc2N1bGFyIHJlc2VydmUgaXMga2V5IHRvIHNxdWFyaW5nIHRoZSBjdXJ2ZS4nLFxuICAgIHN0cmVzc1BlbmFsdHk6IHsgdml0YWxpdHk6IDExLCBjb2duaXRpb246IDEyLCBtb2JpbGl0eTogMTIgfSxcbiAgICBiYXNlQWdpbmdEZWNheTogeyB2aXRhbGl0eTogMTMsIGNvZ25pdGlvbjogMTIsIG1vYmlsaXR5OiAxNCB9LFxuICAgIGVuZXJneUJ1ZGdldDogNSxcbiAgICB0eXBpY2FsSGVhbHRoc3BhbjogMzMsXG4gICAgY29uY2VwdFVubG9ja0lkOiAnZXBpZ2VuZXRpY3NfdW5sb2NrJyxcbiAgfSxcbiAge1xuICAgIGRlY2FkZUluZGV4OiA2LFxuICAgIGFnZUxhYmVsOiAnODBzJyxcbiAgICBzdGFydEFnZTogODAsXG4gICAgZW5kQWdlOiA5MCxcbiAgICBzdGFnZVRpdGxlOiAnR29sZGVuIFZpdGFsaXR5JyxcbiAgICBwb3J0cmFpdEluZGV4OiAzLFxuICAgIHdvcmtmbG93VGl0bGU6ICdMaWZlIFdvcmtmbG93OiBJbmRlcGVuZGVuY2UgJiBKb3lmdWwgTW92ZW1lbnQnLFxuICAgIHdvcmtmbG93RGVzYzogJ0V2ZXJ5IHByb3ZlbiBoYWJpdCB5b3Ugc3RhY2tlZCBlYXJsaWVyIHBheXMgZGl2aWRlbmRzIG5vdyBhcyB5b3Ugc3RheSBzaGFycCBhbmQgYWN0aXZlLicsXG4gICAgc3RyZXNzVGl0bGU6ICdMYXRlLUxpZmUgUmVjb3ZlcnkgVGVzdCcsXG4gICAgc3RyZXNzRGVzYzogJ0V2ZW4gbWlub3IgZmF0aWd1ZSByZXF1aXJlcyB0aG91Z2h0ZnVsIHNsZWVwLCBudXRyaXRpb24sIGFuZCB0YXJnZXRlZCBjZWxsdWxhciBzdXBwb3J0LicsXG4gICAgc3RyZXNzUGVuYWx0eTogeyB2aXRhbGl0eTogMTIsIGNvZ25pdGlvbjogMTIsIG1vYmlsaXR5OiAxMyB9LFxuICAgIGJhc2VBZ2luZ0RlY2F5OiB7IHZpdGFsaXR5OiAxNCwgY29nbml0aW9uOiAxMywgbW9iaWxpdHk6IDE1IH0sXG4gICAgZW5lcmd5QnVkZ2V0OiA1LFxuICAgIHR5cGljYWxIZWFsdGhzcGFuOiAyMyxcbiAgfSxcbiAge1xuICAgIGRlY2FkZUluZGV4OiA3LFxuICAgIGFnZUxhYmVsOiAnOTBzJyxcbiAgICBzdGFydEFnZTogOTAsXG4gICAgZW5kQWdlOiAxMDAsXG4gICAgc3RhZ2VUaXRsZTogJ0NlbnRlbmFyaWFuIEhvcml6b24nLFxuICAgIHBvcnRyYWl0SW5kZXg6IDMsXG4gICAgd29ya2Zsb3dUaXRsZTogJ0xpZmUgV29ya2Zsb3c6IENyb3duaW5nIERlY2FkZSB0byBBZ2UgMTAwJyxcbiAgICB3b3JrZmxvd0Rlc2M6ICdTcXVhcmUgdGhlIGZpbmFsIHN0cmV0Y2ggb2YgeW91ciBIZWFsdGhzcGFuIEN1cnZlIGFuZCBjZWxlYnJhdGUgYSB2aWJyYW50IGNlbnR1cnkhJyxcbiAgICBzdHJlc3NUaXRsZTogJ1RoZSBDZW50dXJ5IE1pbGVzdG9uZSBTdHJldGNoJyxcbiAgICBzdHJlc3NEZXNjOiAnU3VzdGFpbiBoYXJtb255IGFjcm9zcyBoZWFydCwgbWluZCwgYW5kIG1vdmVtZW50IHRvIGNyb3NzIGFnZSAxMDAgdGhyaXZpbmcuJyxcbiAgICBzdHJlc3NQZW5hbHR5OiB7IHZpdGFsaXR5OiAxMiwgY29nbml0aW9uOiAxMiwgbW9iaWxpdHk6IDEzIH0sXG4gICAgYmFzZUFnaW5nRGVjYXk6IHsgdml0YWxpdHk6IDE1LCBjb2duaXRpb246IDE0LCBtb2JpbGl0eTogMTUgfSxcbiAgICBlbmVyZ3lCdWRnZXQ6IDUsXG4gICAgdHlwaWNhbEhlYWx0aHNwYW46IDE1LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGJhZGdlOiAnU3RlcCAxIG9mIDMgXHUwMEI3IFlvdXIgTWlzc2lvbicsXG4gICAgdGl0bGU6ICdTcXVhcmUgdGhlIEhlYWx0aHNwYW4gQ3VydmUhJyxcbiAgICBib2R5OiAnTGlmZXNwYW4gaXMgaG93IG1hbnkgeWVhcnMgeW91IGxpdmUuIEhlYWx0aHNwYW4gaXMgaG93IG1hbnkgb2YgdGhvc2UgeWVhcnMgeW91IGZlZWwgZW5lcmdldGljLCBzaGFycCwgYW5kIGFjdGl2ZS4gWW91ciBnb2FsIGFjcm9zcyBhZ2VzIDIwIHRvIDEwMCBpcyB0byBrZWVwIHlvdXIgY3VydmUgaGlnaCBhbmQgZmxhdCBpbnRvIHlvdXIgODBzIGFuZCA5MHNcdTIwMTRmYXIgYWJvdmUgdGhlIGRhc2hlZCBUeXBpY2FsIEFnaW5nIEN1cnZlLicsXG4gICAgaGlnaGxpZ2h0VGlwOiAnS2VlcCB5b3VyIEhlYWx0aHNwYW4gYXQgNjUrIHRvIGVhcm4gQWN0aXZlIEhlYWx0aHNwYW4gWWVhcnMhJyxcbiAgfSxcbiAge1xuICAgIGJhZGdlOiAnU3RlcCAyIG9mIDMgXHUwMEI3IERhc2hib2FyZCAmIEVuZXJneScsXG4gICAgdGl0bGU6ICdHdWlkZSAzIFdhdmVmb3JtcyBFYWNoIERlY2FkZScsXG4gICAgYm9keTogJ1dhdGNoIHlvdXIgVml0YWxpdHkgKGhlYXJ0ICYgZW5lcmd5KSwgQ29nbml0aW9uIChmb2N1cyAmIG1lbW9yeSksIGFuZCBNb2JpbGl0eSAoc3RyZW5ndGggJiBiYWxhbmNlKSB3YXZlZm9ybXMuIEVhY2ggZGVjYWRlIGdpdmVzIHlvdSA0XHUyMDEzNSBFbmVyZ3kgcG9pbnRzIHRvIGludmVzdCBpbiBoYWJpdHMgb3IgdGhlcmFwaWVzIGJlZm9yZSBhZHZhbmNpbmcgMTAgeWVhcnMuJyxcbiAgICBoaWdobGlnaHRUaXA6ICdTZWxlY3QgY2FyZHMgdG8gcHJldmlldyB5b3VyIGRvdHRlZCBwcm9qZWN0aW9uIGxpbmUgYmVmb3JlIGFkdmFuY2luZyEnLFxuICB9LFxuICB7XG4gICAgYmFkZ2U6ICdTdGVwIDMgb2YgMyBcdTAwQjcgU2NpZW5jZSAmIFN0cmF0ZWd5JyxcbiAgICB0aXRsZTogJ1Byb3ZlbiBQaWxsYXJzIHZzLiBFeHBlcmltZW50YWwgQmlvdGVjaCcsXG4gICAgYm9keTogJ1Byb3ZlbiBMaWZlc3R5bGUgUGlsbGFycyAoc2xlZXAsIHN0cmVuZ3RoLCBjYXJkaW8sIG1pbmRmdWxuZXNzLCBudXRyaXRpb24pIGFyZSByZWxpYWJsZSwgMCUtcmlzayBmb3VuZGF0aW9ucyB0aGF0IGJ1aWxkIGxhc3RpbmcgcmVzZXJ2ZXMuIFN0YXJ0aW5nIGluIHlvdXIgNDBzXHUyMDEzNzBzLCBFeHBlcmltZW50YWwgQmlvdGVjaCB1bmxvY2tzIGhpZ2gtcmV3YXJkIGJvb3N0c1x1MjAxNHdpdGggc2lkZS1lZmZlY3QgcmlzayB0aGF0IGRyb3BzIHdoZW4gcGFpcmVkIHdpdGggUHJvdmVuIFBpbGxhcnMhJyxcbiAgICBoaWdobGlnaHRUaXA6ICdUYXAgXCJHdWlkZVwiIGFueXRpbWUgZm9yIHBsYWluLWxhbmd1YWdlIGRlZmluaXRpb25zIG9mIHNjaWVuY2UgdGVybXMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgd29ya2xvYWRfc3RyZXNzOiB7XG4gICAgaWQ6ICd3b3JrbG9hZF9zdHJlc3MnLFxuICAgIGJhZGdlOiAnTmV3IFN5c3RlbSBcdTAwQjcgTGlmZSBXb3JrbG9hZCcsXG4gICAgdGl0bGU6ICdNYW5hZ2luZyBXb3JrbG9hZCBTdHJlc3MnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSW4geW91ciAzMHMgYW5kIGJleW9uZCwgY2FyZWVyIHNwcmludHMgYW5kIGJ1c3kgc2NoZWR1bGVzIGNyZWF0ZSBXb3JrbG9hZCBTdHJlc3MgdGhhdCBkcmFpbnMgVml0YWxpdHkgYW5kIENvZ25pdGlvbiBpZiBsZWZ0IHVuYnVmZmVyZWQuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ1BhaXJpbmcgTWluZGZ1bG5lc3MgKGN1dHMgc3RyZXNzIDUwJSkgb3IgRGVlcCBTbGVlcCAoY3V0cyBzdHJlc3MgMzUlKSBzaGllbGRzIHlvdXIgd2F2ZWZvcm1zIGZyb20gc3RlZXAgZGlwcy4nLFxuICAgIHJlYWxMaWZlTGluazpcbiAgICAgICdSZWFsLXdvcmxkIHNraWxsOiBTY2hlZHVsaW5nIHNob3J0IHJlY292ZXJ5IGJyZWFrcyBwcmV2ZW50cyBidXJub3V0IGJldHRlciB0aGFuIHB1c2hpbmcgbm9uc3RvcC4nLFxuICAgIGdsb3NzYXJ5VGVybUlkOiAnbmV1cm9wbGFzdGljaXR5JyxcbiAgfSxcbiAgYmlvbWFya2Vyc191bmxvY2s6IHtcbiAgICBpZDogJ2Jpb21hcmtlcnNfdW5sb2NrJyxcbiAgICBiYWRnZTogJ05ldyBVbmxvY2sgXHUwMEI3IEFnZSA0MHMnLFxuICAgIHRpdGxlOiAnVGFyZ2V0ZWQgQmlvbWFya2VyIFRyYWNraW5nJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1lvdSBoYXZlIHVubG9ja2VkIHlvdXIgZmlyc3QgcHJlY2lzaW9uLWhlYWx0aCB0b29sISBCaW9tYXJrZXJzIGFyZSBtZWFzdXJhYmxlIGNsdWVzXHUyMDE0bGlrZSBibG9vZCBwcmVzc3VyZSwgYmxvb2Qgc3VnYXIsIGFuZCBzbGVlcCBxdWFsaXR5LicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdTZWxlY3RpbmcgQmlvbWFya2VycyBib29zdHMgYWxsIG90aGVyIGFjdGlvbnMgdGhpcyBkZWNhZGUgYnkgKzIwJSBhbmQgY3V0cyBFeHBlcmltZW50YWwgQmlvdGVjaCBzaWRlLWVmZmVjdCByaXNrIGluIGhhbGYhJyxcbiAgICByZWFsTGlmZUxpbms6XG4gICAgICAnUmVhbC13b3JsZCB3b3JrZmxvdzogQW5udWFsIGNoZWNrdXBzIHNwb3Qgc21hbGwgdHJlbmRzIHllYXJzIGJlZm9yZSB0aGV5IGJlY29tZSBwcm9ibGVtcy4nLFxuICAgIGdsb3NzYXJ5VGVybUlkOiAnYmlvbWFya2VycycsXG4gIH0sXG4gIGJpb3RlY2hfdW5sb2NrOiB7XG4gICAgaWQ6ICdiaW90ZWNoX3VubG9jaycsXG4gICAgYmFkZ2U6ICdOZXcgQ2F0ZWdvcnkgXHUwMEI3IEV4cGVyaW1lbnRhbCBCaW90ZWNoJyxcbiAgICB0aXRsZTogJ0NlbGx1bGFyIFJlcGFpciBCb29zdCBVbmxvY2tlZCEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2VsY29tZSB0byB5b3VyIDUwcyEgRW1lcmdpbmcgQmlvdGVjaCB0aGVyYXBpZXMgb2ZmZXIgYmlnIHdhdmVmb3JtIGJvb3N0cywgYnV0IHRoZXkgY29zdCAyIEVuZXJneSBhbmQgY2FycnkgYSBSaXNrICUgb2YgbWlsZCBzaWRlIGVmZmVjdHMuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ0VhY2ggUHJvdmVuIFBpbGxhciB5b3Ugc2VsZWN0IGFsb25nc2lkZSBCaW90ZWNoIGxvd2VycyBpdHMgcmlza1x1MjAxNHByb3ZpbmcgdGhhdCBjdXR0aW5nLWVkZ2UgbWVkaWNpbmUgd29ya3MgYmVzdCBvbiBhIGhlYWx0aHkgZm91bmRhdGlvbi4nLFxuICAgIHJlYWxMaWZlTGluazpcbiAgICAgICdSZWFsLXdvcmxkIGluc2lnaHQ6IFNjaWVudGlzdHMgc3R1ZHkgTkFEKyBhbmQgYXV0b3BoYWd5IHRvIHN1cHBvcnQgY2VsbCBlbmVyZ3ksIGFsb25nc2lkZSBzbGVlcCBhbmQgbnV0cml0aW9uLicsXG4gICAgZ2xvc3NhcnlUZXJtSWQ6ICdjZWxsdWxhcl9yZXBhaXInLFxuICB9LFxuICBzZW5vbHl0aWNzX3VubG9jazoge1xuICAgIGlkOiAnc2Vub2x5dGljc191bmxvY2snLFxuICAgIGJhZGdlOiAnTmV3IEJpb3RlY2ggXHUwMEI3IEFnZSA2MHMnLFxuICAgIHRpdGxlOiAnU2Vub2x5dGljIENsZWFudXAgVW5sb2NrZWQhJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0FzIHRpc3N1ZXMgYWdlLCBzb21lIHdvcm4tb3V0IGNlbGxzIHN0b3AgZGl2aWRpbmcgYnV0IGxpbmdlciBhbmQgcmVsZWFzZSBpbmZsYW1tYXRvcnkgc2lnbmFsc1x1MjAxNHNjaWVudGlzdHMgbmlja25hbWUgdGhlbSBcInpvbWJpZSBjZWxscy5cIicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdTZW5vbHl0aWMgQ2xlYW51cCBzd2VlcHMgYXdheSB0aG9zZSBzbHVnZ2lzaCBjZWxscyBmb3IgYSBtYWpvciBNb2JpbGl0eSBhbmQgVml0YWxpdHkganVtcCwgZXNwZWNpYWxseSB3aGVuIGJhY2tlZCBieSBTdHJlbmd0aCBUcmFpbmluZy4nLFxuICAgIHJlYWxMaWZlTGluazpcbiAgICAgICdSZWFsLXdvcmxkIGluc2lnaHQ6IENsaW5pY2FsIHJlc2VhcmNoZXJzIGFyZSB0ZXN0aW5nIHNlbm9seXRpY3MgdG8gaGVscCBvbGRlciBhZHVsdHMgc3RheSBhZ2lsZS4nLFxuICAgIGdsb3NzYXJ5VGVybUlkOiAnc2Vub2x5dGljcycsXG4gIH0sXG4gIGVwaWdlbmV0aWNzX3VubG9jazoge1xuICAgIGlkOiAnZXBpZ2VuZXRpY3NfdW5sb2NrJyxcbiAgICBiYWRnZTogJ0Zyb250aWVyIEJpb3RlY2ggXHUwMEI3IEFnZSA3MHMnLFxuICAgIHRpdGxlOiAnRXBpZ2VuZXRpYyBSZXByb2dyYW1taW5nIFVubG9ja2VkIScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdZb3VyIEROQSBzdGF5cyB0aGUgc2FtZSBvdmVyIGxpZmUsIGJ1dCBjaGVtaWNhbCBcImJvb2ttYXJrIHRhZ3NcIiAoZXBpZ2VuZXRpY3MpIHRlbGwgY2VsbHMgd2hpY2ggZ2VuZXMgdG8gcmVhZC4gT3ZlciBkZWNhZGVzLCB0aG9zZSBib29rbWFya3MgZ2V0IG5vaXN5LicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdFcGlnZW5ldGljIFJlcHJvZ3JhbW1pbmcgb2ZmZXJzIHRoZSBsYXJnZXN0IGFsbC1hcm91bmQgcmVzZXQgaW4gdGhlIGdhbWVcdTIwMTRjb21iaW5lIGl0IHdpdGggQmlvbWFya2VycyBhbmQgUHJvdmVuIFBpbGxhcnMgdG8ga2VlcCByaXNrIGxvdyEnLFxuICAgIHJlYWxMaWZlTGluazpcbiAgICAgICdSZWFsLXdvcmxkIGluc2lnaHQ6IExhYiBzdHVkaWVzIGFyZSBleHBsb3Jpbmcgc2FmZSBjZWxsdWxhciByZWp1dmVuYXRpb24gd2hpbGUgZGFpbHkgaGFiaXRzIHJlbWFpbiBvdXIgc3Ryb25nZXN0IHByb3ZlbiB0b29sLicsXG4gICAgZ2xvc3NhcnlUZXJtSWQ6ICdlcGlnZW5ldGljcycsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEdsb3NzYXJ5VGVybVtdID0gW1xuICB7XG4gICAgaWQ6ICdoZWFsdGhzcGFuJyxcbiAgICB0ZXJtOiAnSGVhbHRoc3BhbicsXG4gICAgY2F0ZWdvcnk6ICdDb3JlIENvbmNlcHQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGUgbnVtYmVyIG9mIHllYXJzIHlvdSBsaXZlIGluIGdvb2QgaGVhbHRoXHUyMDE0ZmVlbGluZyBlbmVyZ2V0aWMsIG1lbnRhbGx5IHNoYXJwLCBhbmQgcGh5c2ljYWxseSBpbmRlcGVuZGVudFx1MjAxNG5vdCBqdXN0IHRvdGFsIHllYXJzIGFsaXZlIChsaWZlc3BhbikuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnRXh0ZW5kaW5nIGhlYWx0aHNwYW4gbWVhbnMgZW5qb3lpbmcgaG9iYmllcywgZmFtaWx5LCBhbmQgbGVhcm5pbmcgd2VsbCBpbnRvIHlvdXIgODBzIGFuZCA5MHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3F1YXJpbmdfdGhlX2N1cnZlJyxcbiAgICB0ZXJtOiAnU3F1YXJpbmcgdGhlIEN1cnZlJyxcbiAgICBjYXRlZ29yeTogJ0NvcmUgQ29uY2VwdCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0tlZXBpbmcgeW91ciB2aXRhbGl0eSBncmFwaCBoaWdoIGFuZCBzdGVhZHkgbGlrZSBhIGZsYXQgcGxhdGVhdSBmb3IgbW9zdCBvZiBsaWZlLCBpbnN0ZWFkIG9mIHNsaWRpbmcgZG93bndhcmQgZWFybHkgaW4geW91ciA1MHMgYW5kIDYwcy4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdBIFwic3F1YXJlZFwiIGN1cnZlIG1lYW5zIG1vcmUgdmlicmFudCwgYWN0aXZlIGRlY2FkZXMgYW5kIGZld2VyIGZyYWlsIHllYXJzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NpcmNhZGlhbl9yaHl0aG0nLFxuICAgIHRlcm06ICdDaXJjYWRpYW4gUmh5dGhtJyxcbiAgICBjYXRlZ29yeTogJ1Byb3ZlbiBIYWJpdCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1lvdXIgYm9keVx1MjAxOXMgYnVpbHQtaW4gMjQtaG91ciBjbG9jayB0aGF0IGd1aWRlcyB3aGVuIHlvdSBmZWVsIGFsZXJ0IGluIHRoZSBtb3JuaW5nIGFuZCBzbGVlcHkgYXQgbmlnaHQuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnTW9ybmluZyBkYXlsaWdodCBhbmQgc3RlYWR5IGJlZHRpbWVzIGhlbHAgeW91ciBicmFpbiBjbGVhbiBvdXQgd2FzdGUgYW5kIHJlY2hhcmdlIG92ZXJuaWdodC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2bzJfbWF4JyxcbiAgICB0ZXJtOiAnVk8yIE1heCcsXG4gICAgY2F0ZWdvcnk6ICdQcm92ZW4gSGFiaXQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGUgbWF4aW11bSBhbW91bnQgb2Ygb3h5Z2VuIHlvdXIgaGVhcnQgYW5kIGx1bmdzIGNhbiBkZWxpdmVyIHRvIHlvdXIgbXVzY2xlcyBkdXJpbmcgYnJpc2sgZXhlcmNpc2VcdTIwMTRhIHRvcCBtZWFzdXJlIG9mIGFlcm9iaWMgZml0bmVzcy4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdIaWdoZXIgVk8yIE1heCBpcyBvbmUgb2YgdGhlIHN0cm9uZ2VzdCBzY2llbmNlLWJhY2tlZCBwcmVkaWN0b3JzIG9mIGEgbG9uZywgZW5lcmdldGljIGhlYWx0aHNwYW4uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmxvb2RfcHJlc3N1cmUnLFxuICAgIHRlcm06ICdCbG9vZCBQcmVzc3VyZScsXG4gICAgY2F0ZWdvcnk6ICdQcm92ZW4gSGFiaXQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGUgZm9yY2Ugb2YgYmxvb2QgcHVzaGluZyBhZ2FpbnN0IHRoZSB3YWxscyBvZiB5b3VyIGFydGVyaWVzIGFzIHlvdXIgaGVhcnQgcHVtcHMuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnS2VlcGluZyBibG9vZCBwcmVzc3VyZSBpbiBhIGhlYWx0aHkgcmFuZ2UgcHJvdGVjdHMgeW91ciBoZWFydCwga2lkbmV5cywgYW5kIGJyYWluIG1lbW9yeSBmb3IgZGVjYWRlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtdXNjbGVfcmVzZXJ2ZScsXG4gICAgdGVybTogJ011c2NsZSBSZXNlcnZlJyxcbiAgICBjYXRlZ29yeTogJ1Byb3ZlbiBIYWJpdCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1RoZSBzdHJlbmd0aCBhbmQgbXVzY2xlIG1hc3MgeW91IGJ1aWxkIHRocm91Z2ggbW92ZW1lbnQgYW5kIHJlc2lzdGFuY2UgZXhlcmNpc2UgdG8gcHJldmVudCBhZ2UtcmVsYXRlZCBtdXNjbGUgbG9zcyAoc2FyY29wZW5pYSkuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnU3Ryb25nIG11c2NsZXMgcHJvdGVjdCB5b3VyIGJhbGFuY2UsIGpvaW50cywgYW5kIGluZGVwZW5kZW5jZSB3aGVuIHlvdSByZWFjaCB5b3VyIDcwcywgODBzLCBhbmQgOTBzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25ldXJvcGxhc3RpY2l0eScsXG4gICAgdGVybTogJ05ldXJvcGxhc3RpY2l0eScsXG4gICAgY2F0ZWdvcnk6ICdQcm92ZW4gSGFiaXQnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdZb3VyIGJyYWluXHUyMDE5cyBsaWZlbG9uZyBzdXBlcnBvd2VyIHRvIGZvcm0gbmV3IGNvbm5lY3Rpb25zIHdoZW4geW91IGxlYXJuLCBwcmFjdGljZSBza2lsbHMsIHNsZWVwIHdlbGwsIGFuZCBtYW5hZ2Ugc3RyZXNzLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ0N1cmlvc2l0eSwgbWluZGZ1bG5lc3MsIGFuZCBzb2NpYWwgY29ubmVjdGlvbiBrZWVwIHlvdXIgQ29nbml0aW9uIHdhdmVmb3JtIGhpZ2ggYXQgZXZlcnkgYWdlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Jpb21hcmtlcnMnLFxuICAgIHRlcm06ICdCaW9tYXJrZXJzJyxcbiAgICBjYXRlZ29yeTogJ0Jpb3RlY2ggU2NpZW5jZScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ01lYXN1cmFibGUgaGVhbHRoIGNsdWVzIGZyb20gY2hlY2t1cHMgb3Igd2VhcmFibGVzXHUyMDE0bGlrZSBibG9vZCBwcmVzc3VyZSwgY2hvbGVzdGVyb2wsIGJsb29kIHN1Z2FyLCBvciByZXN0aW5nIGhlYXJ0IHJhdGUuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnVHJhY2tpbmcgYmlvbWFya2VycyBsZXRzIHlvdSBzcG90IHNtYWxsIGNoYW5nZXMgZWFybHkgYW5kIHBlcnNvbmFsaXplIHlvdXIgaGFiaXRzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NlbGx1bGFyX3JlcGFpcicsXG4gICAgdGVybTogJ0NlbGx1bGFyIFJlcGFpciAoQXV0b3BoYWd5KScsXG4gICAgY2F0ZWdvcnk6ICdCaW90ZWNoIFNjaWVuY2UnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdZb3VyIGNlbGxzXHUyMDE5IGJ1aWx0LWluIHJlY3ljbGluZyBzeXN0ZW0gdGhhdCBicmVha3MgZG93biB3b3JuLW91dCBwYXJ0cyBhbmQgYnVpbGRzIGZyZXNoIGNlbGx1bGFyIGJhdHRlcmllcyAobWl0b2Nob25kcmlhKS4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdHb29kIHNsZWVwLCBiYWxhbmNlZCBudXRyaXRpb24sIGFuZCBlbWVyZ2luZyB0aGVyYXBpZXMgc3VwcG9ydCBjbGVhbmVyLCBtb3JlIGVuZXJnZXRpYyBjZWxscy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZW5vbHl0aWNzJyxcbiAgICB0ZXJtOiAnU2Vub2x5dGljcycsXG4gICAgY2F0ZWdvcnk6ICdCaW90ZWNoIFNjaWVuY2UnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdFeHBlcmltZW50YWwgdGhlcmFwaWVzIGRlc2lnbmVkIHRvIGdlbnRseSBjbGVhciBvdXQgd29ybi1vdXQgXCJzZW5lc2NlbnRcIiAoem9tYmllKSBjZWxscyB0aGF0IGNhdXNlIHN0aWZmbmVzcyBhbmQgdGlzc3VlIHdlYXIuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnUmVzZWFyY2hlcnMgaG9wZSBzZW5vbHl0aWNzIHdpbGwgaGVscCBrZWVwIGpvaW50cywgaGVhcnRzLCBhbmQgbHVuZ3MgZnVuY3Rpb25pbmcgc21vb3RobHkgbGF0ZXIgaW4gbGlmZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlcGlnZW5ldGljcycsXG4gICAgdGVybTogJ0VwaWdlbmV0aWNzJyxcbiAgICBjYXRlZ29yeTogJ0Jpb3RlY2ggU2NpZW5jZScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1RpbnkgY2hlbWljYWwgdGFncyBvbiB5b3VyIEROQSB0aGF0IGFjdCBsaWtlIGRpbW1lciBzd2l0Y2hlcywgdHVybmluZyBnZW5lcyB1cCBvciBkb3duIHdpdGhvdXQgY2hhbmdpbmcgdGhlIEROQSBjb2RlIGl0c2VsZi4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdIZWFsdGh5IGhhYml0cyBwb3NpdGl2ZWx5IHR1bmUgeW91ciBlcGlnZW5ldGljIHN3aXRjaGVzIGV2ZXJ5IGRheSwgYW5kIHNjaWVudGlzdHMgYXJlIHN0dWR5aW5nIHNhZmUgd2F5cyB0byByZXNldCB0aGVtLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7XG4gIERFQ0FERVMsXG4gIElOVEVSVkVOVElPTlMsXG4gIFRZUElDQUxfQUdJTkdfUE9JTlRTLFxufSBmcm9tICcuLi9kYXRhL2NvbnRlbnQnO1xuaW1wb3J0IHR5cGUge1xuICBEZWNhZGVPdXRjb21lLFxuICBEZWNhZGVQb2ludCxcbiAgSW50ZXJ2ZW50aW9uLFxuICBNZXRyaWNzLFxuICBNaWxlc3RvbmVCYWRnZSxcbiAgU2ltU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEFDVElWRV9USFJFU0hPTEQgPSA2NTtcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgdikpO1xufVxuXG4vLyBEZXRlcm1pbmlzdGljIExDRyBmb3IgcmVwcm9kdWNpYmxlIHNpbXVsYXRpb25zXG5mdW5jdGlvbiBuZXh0UmFuZChzdGF0ZTogU2ltU3RhdGUpOiBudW1iZXIge1xuICBzdGF0ZS5ybmdTZWVkID0gKHN0YXRlLnJuZ1NlZWQgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gIHJldHVybiBzdGF0ZS5ybmdTZWVkIC8gNDI5NDk2NzI5Njtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVIZWFsdGhzcGFuKG06IE1ldHJpY3MpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5yb3VuZChtLnZpdGFsaXR5ICogMC4zNiArIG0uY29nbml0aW9uICogMC4zMiArIG0ubW9iaWxpdHkgKiAwLjMyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEludGVydmVudGlvbihpZDogc3RyaW5nKTogSW50ZXJ2ZW50aW9uIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIElOVEVSVkVOVElPTlMuZmluZCgoaXRlbSkgPT4gaXRlbS5pZCA9PT0gaWQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VW5sb2NrZWRJbnRlcnZlbnRpb25zKGRlY2FkZUluZGV4OiBudW1iZXIpOiBJbnRlcnZlbnRpb25bXSB7XG4gIHJldHVybiBJTlRFUlZFTlRJT05TLmZpbHRlcigoaXRlbSkgPT4gaXRlbS51bmxvY2tEZWNhZGVJbmRleCA8PSBkZWNhZGVJbmRleCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoc2tpcFR1dG9yaWFsID0gZmFsc2UpOiBTaW1TdGF0ZSB7XG4gIGNvbnN0IHN0YXJ0TWV0cmljczogTWV0cmljcyA9IHsgdml0YWxpdHk6IDg2LCBjb2duaXRpb246IDg0LCBtb2JpbGl0eTogODUgfTtcbiAgY29uc3Qgc3RhcnRIZWFsdGhzcGFuID0gY29tcHV0ZUhlYWx0aHNwYW4oc3RhcnRNZXRyaWNzKTtcbiAgY29uc3Qgc3RhcnRQb2ludDogRGVjYWRlUG9pbnQgPSB7XG4gICAgYWdlOiAyMCxcbiAgICAuLi5zdGFydE1ldHJpY3MsXG4gICAgaGVhbHRoc3Bhbjogc3RhcnRIZWFsdGhzcGFuLFxuICB9O1xuICByZXR1cm4ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBkZWNhZGVJbmRleDogMCxcbiAgICBjdXJyZW50QWdlOiAyMCxcbiAgICBtZXRyaWNzOiB7IC4uLnN0YXJ0TWV0cmljcyB9LFxuICAgIGhlYWx0aHNwYW46IHN0YXJ0SGVhbHRoc3BhbixcbiAgICBlbmVyZ3lNYXg6IERFQ0FERVNbMF0uZW5lcmd5QnVkZ2V0LFxuICAgIGVuZXJneVJlbWFpbmluZzogREVDQURFU1swXS5lbmVyZ3lCdWRnZXQsXG4gICAgc2VsZWN0ZWRJZHM6IFtdLFxuICAgIGhpc3Rvcnk6IFtzdGFydFBvaW50XSxcbiAgICBvdXRjb21lczogW10sXG4gICAgYWN0aXZlSGVhbHRoc3BhblllYXJzOiAwLFxuICAgIGN1cnZlU3F1YXJlbmVzczogMTAwLFxuICAgIG11c2NsZVJlc2VydmU6IDAsXG4gICAgc2xlZXBNb21lbnR1bTogMCxcbiAgICBjYXJkaW9TaGllbGQ6IDAsXG4gICAgcGlsbGFyQ291bnQ6IDAsXG4gICAgYmlvdGVjaENvdW50OiAwLFxuICAgIHBpbGxhclVzZUNvdW50czoge30sXG4gICAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgICB0dXRvcmlhbEFjdGl2ZTogIXNraXBUdXRvcmlhbCxcbiAgICB0dXRvcmlhbFN0ZXA6IDAsXG4gICAgYWN0aXZlQ29uY2VwdElkOiBudWxsLFxuICAgIGdsb3NzYXJ5T3BlbjogZmFsc2UsXG4gICAgZ2xvc3NhcnlGb2N1c0lkOiBudWxsLFxuICAgIGxhc3RPdXRjb21lOiBudWxsLFxuICAgIG1pbGVzdG9uZXM6IFtdLFxuICAgIGFyY2hldHlwZToge1xuICAgICAgdGl0bGU6ICdQcmV2ZW50aXZlIFN0cmF0ZWdpc3QnLFxuICAgICAgc3VidGl0bGU6ICdCdWlsZGluZyBhIHZpYnJhbnQgbGlmZSBhcmMnLFxuICAgIH0sXG4gICAgcm5nU2VlZDogMjAyNjA4NzIsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYWxjdWxhdGVFZmZlY3RpdmVCaW90ZWNoUmlzayhcbiAgc3RhdGU6IFNpbVN0YXRlLFxuICBpbnRlcnZlbnRpb246IEludGVydmVudGlvbixcbiAgc2VsZWN0ZWRJZHM6IHN0cmluZ1tdXG4pOiBudW1iZXIge1xuICBpZiAoaW50ZXJ2ZW50aW9uLmNhdGVnb3J5ICE9PSAnYmlvdGVjaCcgfHwgaW50ZXJ2ZW50aW9uLmJhc2VSaXNrIDw9IDApIHJldHVybiAwO1xuICBjb25zdCBzZWxlY3RlZEl0ZW1zID0gc2VsZWN0ZWRJZHNcbiAgICAubWFwKGdldEludGVydmVudGlvbilcbiAgICAuZmlsdGVyKCh4KTogeCBpcyBJbnRlcnZlbnRpb24gPT4gQm9vbGVhbih4KSk7XG4gIGNvbnN0IHBpbGxhcnNUaGlzRGVjYWRlID0gc2VsZWN0ZWRJdGVtcy5maWx0ZXIoKHgpID0+IHguY2F0ZWdvcnkgPT09ICdwaWxsYXInKS5sZW5ndGg7XG4gIGNvbnN0IGhhc0Jpb21hcmtlcnMgPSBzZWxlY3RlZElkcy5pbmNsdWRlcygnYmlvbWFya2VyX3RyYWNraW5nJyk7XG4gIGxldCByaXNrID0gaW50ZXJ2ZW50aW9uLmJhc2VSaXNrO1xuICAvLyBQcm92ZW4gcGlsbGFycyBzdGFiaWxpemUgYmlvdGVjaCBzYWZldHlcbiAgcmlzayAtPSBwaWxsYXJzVGhpc0RlY2FkZSAqIDAuMDU7XG4gIGlmIChoYXNCaW9tYXJrZXJzICYmIGludGVydmVudGlvbi5pZCAhPT0gJ2Jpb21hcmtlcl90cmFja2luZycpIHtcbiAgICByaXNrICo9IDAuNTtcbiAgfVxuICAvLyBMb25nLXRlcm0gaGVhbHRoeSBoYWJpdHMgYWxzbyBzdGFiaWxpemUgbGF0ZS1saWZlIHRoZXJhcGllc1xuICBpZiAoc3RhdGUucGlsbGFyQ291bnQgPj0gNikge1xuICAgIHJpc2sgLT0gMC4wNDtcbiAgfVxuICByZXR1cm4gY2xhbXAoTWF0aC5yb3VuZChyaXNrICogMTAwKSAvIDEwMCwgMC4wMywgMC40NSk7XG59XG5cbi8qKlxuICogUHJldmlldyB0aGUgZXhwZWN0ZWQgbmV4dCBkZWNhZGUgcG9pbnQgZ2l2ZW4gY3VycmVudGx5IHNlbGVjdGVkIGNhcmRzXG4gKiAoYXNzdW1lcyBleHBlY3RlZCBhdmVyYWdlIGJpb3RlY2ggb3V0Y29tZSwgc28gdGhlIGNoYXJ0IHNob3dzIGEgaGVscGZ1bCBkb3R0ZWQgZm9yZWNhc3QpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcHJldmlld05leHREZWNhZGUoc3RhdGU6IFNpbVN0YXRlKTogRGVjYWRlUG9pbnQgfCBudWxsIHtcbiAgaWYgKHN0YXRlLmRlY2FkZUluZGV4ID49IERFQ0FERVMubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgZGVjYWRlID0gREVDQURFU1tzdGF0ZS5kZWNhZGVJbmRleF07XG4gIGNvbnN0IHNlbGVjdGVkID0gc3RhdGUuc2VsZWN0ZWRJZHNcbiAgICAubWFwKGdldEludGVydmVudGlvbilcbiAgICAuZmlsdGVyKCh4KTogeCBpcyBJbnRlcnZlbnRpb24gPT4gQm9vbGVhbih4KSk7XG5cbiAgY29uc3QgaGFzQmlvbWFya2VycyA9IHN0YXRlLnNlbGVjdGVkSWRzLmluY2x1ZGVzKCdiaW9tYXJrZXJfdHJhY2tpbmcnKTtcbiAgY29uc3Qgc3luZXJneU11bHQgPSBoYXNCaW9tYXJrZXJzID8gMS4yIDogMS4wO1xuXG4gIGxldCBzdHJlc3NNaXQgPSAwO1xuICBsZXQgZ2FpblYgPSAwO1xuICBsZXQgZ2FpbkMgPSAwO1xuICBsZXQgZ2Fpbk0gPSAwO1xuXG4gIGZvciAoY29uc3QgaXRlbSBvZiBzZWxlY3RlZCkge1xuICAgIHN0cmVzc01pdCArPSBpdGVtLnN0cmVzc01pdGlnYXRpb247XG4gICAgY29uc3QgbXVsdCA9IGl0ZW0uaWQgPT09ICdiaW9tYXJrZXJfdHJhY2tpbmcnID8gMS4wIDogc3luZXJneU11bHQ7XG4gICAgZ2FpblYgKz0gaXRlbS5lZmZlY3RzLnZpdGFsaXR5ICogbXVsdDtcbiAgICBnYWluQyArPSBpdGVtLmVmZmVjdHMuY29nbml0aW9uICogbXVsdDtcbiAgICBnYWluTSArPSBpdGVtLmVmZmVjdHMubW9iaWxpdHkgKiBtdWx0O1xuICB9XG5cbiAgc3RyZXNzTWl0ID0gTWF0aC5taW4oMC44LCBzdHJlc3NNaXQpO1xuXG4gIC8vIFJlc2VydmUgcHJvdGVjdGlvbiBhZ2FpbnN0IG5hdHVyYWwgYWdpbmcgZGVjYXlcbiAgY29uc3QgZGVjYXlWID0gTWF0aC5tYXgoMiwgZGVjYWRlLmJhc2VBZ2luZ0RlY2F5LnZpdGFsaXR5IC0gc3RhdGUuY2FyZGlvU2hpZWxkICogMS40KTtcbiAgY29uc3QgZGVjYXlDID0gTWF0aC5tYXgoMiwgZGVjYWRlLmJhc2VBZ2luZ0RlY2F5LmNvZ25pdGlvbiAtIHN0YXRlLnNsZWVwTW9tZW50dW0gKiAxLjApO1xuICBjb25zdCBkZWNheU0gPSBNYXRoLm1heCgyLCBkZWNhZGUuYmFzZUFnaW5nRGVjYXkubW9iaWxpdHkgLSBzdGF0ZS5tdXNjbGVSZXNlcnZlICogMS42KTtcblxuICBjb25zdCBwZW5WID0gZGVjYWRlLnN0cmVzc1BlbmFsdHkudml0YWxpdHkgKiAoMSAtIHN0cmVzc01pdCk7XG4gIGNvbnN0IHBlbkMgPSBkZWNhZGUuc3RyZXNzUGVuYWx0eS5jb2duaXRpb24gKiAoMSAtIHN0cmVzc01pdCk7XG4gIGNvbnN0IHBlbk0gPSBkZWNhZGUuc3RyZXNzUGVuYWx0eS5tb2JpbGl0eSAqICgxIC0gc3RyZXNzTWl0KTtcblxuICBjb25zdCBuZXh0ViA9IGNsYW1wKE1hdGgucm91bmQoc3RhdGUubWV0cmljcy52aXRhbGl0eSArIGdhaW5WIC0gZGVjYXlWIC0gcGVuViksIDEyLCAxMDApO1xuICBjb25zdCBuZXh0QyA9IGNsYW1wKE1hdGgucm91bmQoc3RhdGUubWV0cmljcy5jb2duaXRpb24gKyBnYWluQyAtIGRlY2F5QyAtIHBlbkMpLCAxMiwgMTAwKTtcbiAgY29uc3QgbmV4dE0gPSBjbGFtcChNYXRoLnJvdW5kKHN0YXRlLm1ldHJpY3MubW9iaWxpdHkgKyBnYWluTSAtIGRlY2F5TSAtIHBlbk0pLCAxMiwgMTAwKTtcblxuICByZXR1cm4ge1xuICAgIGFnZTogZGVjYWRlLmVuZEFnZSxcbiAgICB2aXRhbGl0eTogbmV4dFYsXG4gICAgY29nbml0aW9uOiBuZXh0QyxcbiAgICBtb2JpbGl0eTogbmV4dE0sXG4gICAgaGVhbHRoc3BhbjogY29tcHV0ZUhlYWx0aHNwYW4oeyB2aXRhbGl0eTogbmV4dFYsIGNvZ25pdGlvbjogbmV4dEMsIG1vYmlsaXR5OiBuZXh0TSB9KSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvZ2dsZUludGVydmVudGlvblNlbGVjdGlvbihzdGF0ZTogU2ltU3RhdGUsIGlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLmRlY2FkZUluZGV4ID49IERFQ0FERVMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGl0ZW0gPSBnZXRJbnRlcnZlbnRpb24oaWQpO1xuICBpZiAoIWl0ZW0gfHwgaXRlbS51bmxvY2tEZWNhZGVJbmRleCA+IHN0YXRlLmRlY2FkZUluZGV4KSByZXR1cm4gZmFsc2U7XG5cbiAgY29uc3QgaWR4ID0gc3RhdGUuc2VsZWN0ZWRJZHMuaW5kZXhPZihpZCk7XG4gIGlmIChpZHggPj0gMCkge1xuICAgIHN0YXRlLnNlbGVjdGVkSWRzLnNwbGljZShpZHgsIDEpO1xuICAgIHN0YXRlLmVuZXJneVJlbWFpbmluZyArPSBpdGVtLmNvc3Q7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cbiAgaWYgKHN0YXRlLmVuZXJneVJlbWFpbmluZyA8IGl0ZW0uY29zdCkge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuICBzdGF0ZS5zZWxlY3RlZElkcy5wdXNoKGlkKTtcbiAgc3RhdGUuZW5lcmd5UmVtYWluaW5nIC09IGl0ZW0uY29zdDtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlQWN0aXZlWWVhcnMoaGlzdG9yeTogRGVjYWRlUG9pbnRbXSk6IG51bWJlciB7XG4gIGlmIChoaXN0b3J5Lmxlbmd0aCA8IDIpIHJldHVybiAwO1xuICBsZXQgYWN0aXZlWWVhcnMgPSAwO1xuICBmb3IgKGxldCBpID0gMTsgaSA8IGhpc3RvcnkubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBhID0gaGlzdG9yeVtpIC0gMV0uaGVhbHRoc3BhbjtcbiAgICBjb25zdCBiID0gaGlzdG9yeVtpXS5oZWFsdGhzcGFuO1xuICAgIC8vIEludGVncmF0ZSAxMC15ZWFyIHNlZ21lbnQgdXNpbmcgMTAgYW5udWFsIHNhbXBsZXNcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IDEwOyB5KyspIHtcbiAgICAgIGNvbnN0IHQgPSAoeSArIDAuNSkgLyAxMDtcbiAgICAgIGNvbnN0IHZhbCA9IGEgKyAoYiAtIGEpICogdDtcbiAgICAgIGlmICh2YWwgPj0gQUNUSVZFX1RIUkVTSE9MRCkge1xuICAgICAgICBhY3RpdmVZZWFycyArPSAxO1xuICAgICAgfSBlbHNlIGlmICh2YWwgPj0gQUNUSVZFX1RIUkVTSE9MRCAtIDEwKSB7XG4gICAgICAgIGFjdGl2ZVllYXJzICs9IDAuNDtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIE1hdGgucm91bmQoYWN0aXZlWWVhcnMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUN1cnZlU3F1YXJlbmVzcyhoaXN0b3J5OiBEZWNhZGVQb2ludFtdKTogbnVtYmVyIHtcbiAgaWYgKGhpc3RvcnkubGVuZ3RoIDwgMikgcmV0dXJuIDEwMDtcbiAgLy8gTWVhc3VyZSBob3cgaGlnaCBhbmQgZmxhdCB0aGUgY3VydmUgc3RheXMgY29tcGFyZWQgdG8gaWRlYWwgODUgcGxhdGVhdSB2cyB0eXBpY2FsIGFnaW5nXG4gIGxldCBwbGF5ZXJTdW0gPSAwO1xuICBsZXQgdHlwaWNhbFN1bSA9IDA7XG4gIGxldCBpZGVhbFN1bSA9IDA7XG4gIGZvciAobGV0IGkgPSAxOyBpIDwgaGlzdG9yeS5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHB0ID0gaGlzdG9yeVtpXTtcbiAgICBjb25zdCB0eXAgPSBUWVBJQ0FMX0FHSU5HX1BPSU5UU1tpXT8udmFsdWUgPz8gNTA7XG4gICAgLy8gTGF0ZXIgZGVjYWRlcyBjb3VudCBtb3JlIHRvd2FyZCBzcXVhcmluZyB0aGUgY3VydmUhXG4gICAgY29uc3Qgd2VpZ2h0ID0gaSA+PSAzID8gMS41IDogMS4wO1xuICAgIHBsYXllclN1bSArPSBwdC5oZWFsdGhzcGFuICogd2VpZ2h0O1xuICAgIHR5cGljYWxTdW0gKz0gdHlwICogd2VpZ2h0O1xuICAgIGlkZWFsU3VtICs9IDg2ICogd2VpZ2h0O1xuICB9XG4gIGNvbnN0IGRlbm9tID0gTWF0aC5tYXgoMSwgaWRlYWxTdW0gLSB0eXBpY2FsU3VtICogMC42KTtcbiAgY29uc3QgcmF3ID0gKChwbGF5ZXJTdW0gLSB0eXBpY2FsU3VtICogMC42KSAvIGRlbm9tKSAqIDEwMDtcbiAgcmV0dXJuIGNsYW1wKE1hdGgucm91bmQocmF3KSwgMTAsIDEwMCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21taXREZWNhZGUoc3RhdGU6IFNpbVN0YXRlKTogRGVjYWRlT3V0Y29tZSB8IG51bGwge1xuICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RhdGUuZGVjYWRlSW5kZXggPj0gREVDQURFUy5sZW5ndGgpIHJldHVybiBudWxsO1xuXG4gIGNvbnN0IGRlY2FkZSA9IERFQ0FERVNbc3RhdGUuZGVjYWRlSW5kZXhdO1xuICBjb25zdCBzZWxlY3RlZCA9IHN0YXRlLnNlbGVjdGVkSWRzXG4gICAgLm1hcChnZXRJbnRlcnZlbnRpb24pXG4gICAgLmZpbHRlcigoeCk6IHggaXMgSW50ZXJ2ZW50aW9uID0+IEJvb2xlYW4oeCkpO1xuXG4gIGNvbnN0IGhhc0Jpb21hcmtlcnMgPSBzdGF0ZS5zZWxlY3RlZElkcy5pbmNsdWRlcygnYmlvbWFya2VyX3RyYWNraW5nJyk7XG4gIGNvbnN0IHN5bmVyZ3lNdWx0ID0gaGFzQmlvbWFya2VycyA/IDEuMiA6IDEuMDtcblxuICBsZXQgc3RyZXNzTWl0ID0gMDtcbiAgbGV0IGdhaW5WID0gMDtcbiAgbGV0IGdhaW5DID0gMDtcbiAgbGV0IGdhaW5NID0gMDtcblxuICBjb25zdCBzaWRlRWZmZWN0czogc3RyaW5nW10gPSBbXTtcbiAgY29uc3QgYnJlYWt0aHJvdWdoczogc3RyaW5nW10gPSBbXTtcblxuICBmb3IgKGNvbnN0IGl0ZW0gb2Ygc2VsZWN0ZWQpIHtcbiAgICBzdHJlc3NNaXQgKz0gaXRlbS5zdHJlc3NNaXRpZ2F0aW9uO1xuICAgIGNvbnN0IG11bHQgPSBpdGVtLmlkID09PSAnYmlvbWFya2VyX3RyYWNraW5nJyA/IDEuMCA6IHN5bmVyZ3lNdWx0O1xuICAgIGxldCBlZmZWID0gaXRlbS5lZmZlY3RzLnZpdGFsaXR5ICogbXVsdDtcbiAgICBsZXQgZWZmQyA9IGl0ZW0uZWZmZWN0cy5jb2duaXRpb24gKiBtdWx0O1xuICAgIGxldCBlZmZNID0gaXRlbS5lZmZlY3RzLm1vYmlsaXR5ICogbXVsdDtcblxuICAgIGlmIChpdGVtLmNhdGVnb3J5ID09PSAncGlsbGFyJykge1xuICAgICAgc3RhdGUucGlsbGFyQ291bnQgKz0gMTtcbiAgICAgIHN0YXRlLnBpbGxhclVzZUNvdW50c1tpdGVtLmlkXSA9IChzdGF0ZS5waWxsYXJVc2VDb3VudHNbaXRlbS5pZF0gfHwgMCkgKyAxO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGF0ZS5iaW90ZWNoQ291bnQgKz0gMTtcbiAgICAgIGNvbnN0IHJpc2sgPSBjYWxjdWxhdGVFZmZlY3RpdmVCaW90ZWNoUmlzayhzdGF0ZSwgaXRlbSwgc3RhdGUuc2VsZWN0ZWRJZHMpO1xuICAgICAgY29uc3Qgcm9sbCA9IG5leHRSYW5kKHN0YXRlKTtcbiAgICAgIGlmIChyb2xsIDwgcmlzaykge1xuICAgICAgICAvLyBNaWxkIHNpZGUtZWZmZWN0OiBoYWxmIHRoZSBiZW5lZml0IGFuZCBzbWFsbCBmYXRpZ3VlIGRpcFxuICAgICAgICBlZmZWID0gTWF0aC5yb3VuZChlZmZWICogMC40NSkgLSAzO1xuICAgICAgICBlZmZDID0gTWF0aC5yb3VuZChlZmZDICogMC40NSkgLSAyO1xuICAgICAgICBlZmZNID0gTWF0aC5yb3VuZChlZmZNICogMC40NSkgLSAyO1xuICAgICAgICBzaWRlRWZmZWN0cy5wdXNoKGl0ZW0uc2hvcnROYW1lKTtcbiAgICAgIH0gZWxzZSBpZiAocm9sbCA+IDAuODUgJiYgaGFzQmlvbWFya2Vycykge1xuICAgICAgICBlZmZWID0gTWF0aC5yb3VuZChlZmZWICogMS4xNSk7XG4gICAgICAgIGVmZkMgPSBNYXRoLnJvdW5kKGVmZkMgKiAxLjE1KTtcbiAgICAgICAgZWZmTSA9IE1hdGgucm91bmQoZWZmTSAqIDEuMTUpO1xuICAgICAgICBicmVha3Rocm91Z2hzLnB1c2goaXRlbS5zaG9ydE5hbWUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGdhaW5WICs9IGVmZlY7XG4gICAgZ2FpbkMgKz0gZWZmQztcbiAgICBnYWluTSArPSBlZmZNO1xuICB9XG5cbiAgc3RyZXNzTWl0ID0gTWF0aC5taW4oMC44LCBzdHJlc3NNaXQpO1xuXG4gIC8vIEFwcGx5IHJlc2VydmUgcHJvdGVjdGlvbnMgYmVmb3JlIHVwZGF0aW5nIHJlc2VydmVzIGZvciBuZXh0IGRlY2FkZVxuICBjb25zdCBkZWNheVYgPSBNYXRoLm1heCgyLCBkZWNhZGUuYmFzZUFnaW5nRGVjYXkudml0YWxpdHkgLSBzdGF0ZS5jYXJkaW9TaGllbGQgKiAxLjQpO1xuICBjb25zdCBkZWNheUMgPSBNYXRoLm1heCgyLCBkZWNhZGUuYmFzZUFnaW5nRGVjYXkuY29nbml0aW9uIC0gc3RhdGUuc2xlZXBNb21lbnR1bSAqIDEuMCk7XG4gIGNvbnN0IGRlY2F5TSA9IE1hdGgubWF4KDIsIGRlY2FkZS5iYXNlQWdpbmdEZWNheS5tb2JpbGl0eSAtIHN0YXRlLm11c2NsZVJlc2VydmUgKiAxLjYpO1xuXG4gIGNvbnN0IHBlblYgPSBkZWNhZGUuc3RyZXNzUGVuYWx0eS52aXRhbGl0eSAqICgxIC0gc3RyZXNzTWl0KTtcbiAgY29uc3QgcGVuQyA9IGRlY2FkZS5zdHJlc3NQZW5hbHR5LmNvZ25pdGlvbiAqICgxIC0gc3RyZXNzTWl0KTtcbiAgY29uc3QgcGVuTSA9IGRlY2FkZS5zdHJlc3NQZW5hbHR5Lm1vYmlsaXR5ICogKDEgLSBzdHJlc3NNaXQpO1xuXG4gIGNvbnN0IHByZXYgPSB7IC4uLnN0YXRlLm1ldHJpY3MgfTtcbiAgY29uc3QgbmV4dFYgPSBjbGFtcChNYXRoLnJvdW5kKHByZXYudml0YWxpdHkgKyBnYWluViAtIGRlY2F5ViAtIHBlblYpLCAxMiwgMTAwKTtcbiAgY29uc3QgbmV4dEMgPSBjbGFtcChNYXRoLnJvdW5kKHByZXYuY29nbml0aW9uICsgZ2FpbkMgLSBkZWNheUMgLSBwZW5DKSwgMTIsIDEwMCk7XG4gIGNvbnN0IG5leHRNID0gY2xhbXAoTWF0aC5yb3VuZChwcmV2Lm1vYmlsaXR5ICsgZ2Fpbk0gLSBkZWNheU0gLSBwZW5NKSwgMTIsIDEwMCk7XG5cbiAgLy8gVXBkYXRlIGNvbXBvdW5kaW5nIHJlc2VydmVzXG4gIGNvbnN0IHVzZWRTbGVlcCA9IHN0YXRlLnNlbGVjdGVkSWRzLmluY2x1ZGVzKCdkZWVwX3NsZWVwJyk7XG4gIGlmIChzdGF0ZS5zZWxlY3RlZElkcy5pbmNsdWRlcygnc3RyZW5ndGhfdHJhaW5pbmcnKSkge1xuICAgIHN0YXRlLm11c2NsZVJlc2VydmUgPSBNYXRoLm1pbig1LCBzdGF0ZS5tdXNjbGVSZXNlcnZlICsgMSk7XG4gIH1cbiAgaWYgKHVzZWRTbGVlcCkge1xuICAgIHN0YXRlLnNsZWVwTW9tZW50dW0gPSBNYXRoLm1pbig0LCBzdGF0ZS5zbGVlcE1vbWVudHVtICsgMSk7XG4gIH1cbiAgaWYgKHN0YXRlLnNlbGVjdGVkSWRzLmluY2x1ZGVzKCdjYXJkaW9fYnAnKSkge1xuICAgIHN0YXRlLmNhcmRpb1NoaWVsZCA9IE1hdGgubWluKDUsIHN0YXRlLmNhcmRpb1NoaWVsZCArIDEpO1xuICB9XG5cbiAgc3RhdGUubWV0cmljcyA9IHsgdml0YWxpdHk6IG5leHRWLCBjb2duaXRpb246IG5leHRDLCBtb2JpbGl0eTogbmV4dE0gfTtcbiAgc3RhdGUuaGVhbHRoc3BhbiA9IGNvbXB1dGVIZWFsdGhzcGFuKHN0YXRlLm1ldHJpY3MpO1xuICBzdGF0ZS5jdXJyZW50QWdlID0gZGVjYWRlLmVuZEFnZTtcbiAgc3RhdGUuaGlzdG9yeS5wdXNoKHtcbiAgICBhZ2U6IGRlY2FkZS5lbmRBZ2UsXG4gICAgdml0YWxpdHk6IG5leHRWLFxuICAgIGNvZ25pdGlvbjogbmV4dEMsXG4gICAgbW9iaWxpdHk6IG5leHRNLFxuICAgIGhlYWx0aHNwYW46IHN0YXRlLmhlYWx0aHNwYW4sXG4gIH0pO1xuXG4gIHN0YXRlLmFjdGl2ZUhlYWx0aHNwYW5ZZWFycyA9IGNvbXB1dGVBY3RpdmVZZWFycyhzdGF0ZS5oaXN0b3J5KTtcbiAgc3RhdGUuY3VydmVTcXVhcmVuZXNzID0gY29tcHV0ZUN1cnZlU3F1YXJlbmVzcyhzdGF0ZS5oaXN0b3J5KTtcblxuICBsZXQgc3VtbWFyeU5vdGUgPSBgRmluaXNoZWQgeW91ciAke2RlY2FkZS5hZ2VMYWJlbH0gd2l0aCBIZWFsdGhzcGFuICR7c3RhdGUuaGVhbHRoc3Bhbn0uYDtcbiAgaWYgKHNpZGVFZmZlY3RzLmxlbmd0aCA+IDApIHtcbiAgICBzdW1tYXJ5Tm90ZSA9IGAke3NpZGVFZmZlY3RzLmpvaW4oJywgJyl9IGhhZCBhIG1pbGQgc2lkZS1lZmZlY3QhIFBhaXIgQmlvdGVjaCB3aXRoIFByb3ZlbiBQaWxsYXJzICYgQmlvbWFya2VycyB0byBrZWVwIHJpc2sgbG93LmA7XG4gIH0gZWxzZSBpZiAoYnJlYWt0aHJvdWdocy5sZW5ndGggPiAwKSB7XG4gICAgc3VtbWFyeU5vdGUgPSBgQmlvbWFya2VyIHByZWNpc2lvbiB1bmxvY2tlZCBhIGJyZWFrdGhyb3VnaCBib29zdCBmb3IgJHticmVha3Rocm91Z2hzLmpvaW4oJywgJyl9IWA7XG4gIH0gZWxzZSBpZiAoc3RyZXNzTWl0ID49IDAuNSkge1xuICAgIHN1bW1hcnlOb3RlID0gYEdyZWF0IHN0cmVzcyByZXNpbGllbmNlISBZb3UgYnVmZmVyZWQgJHtNYXRoLnJvdW5kKHN0cmVzc01pdCAqIDEwMCl9JSBvZiAke2RlY2FkZS5zdHJlc3NUaXRsZX0uYDtcbiAgfSBlbHNlIGlmIChzZWxlY3RlZC5sZW5ndGggPT09IDApIHtcbiAgICBzdW1tYXJ5Tm90ZSA9IGBZb3UgY29hc3RlZCB0aHJvdWdoIHlvdXIgJHtkZWNhZGUuYWdlTGFiZWx9IHdpdGhvdXQgaW50ZXJ2ZW50aW9uc1x1MjAxNGRhaWx5IGhhYml0cyBtYXR0ZXIhYDtcbiAgfVxuXG4gIGNvbnN0IG91dGNvbWU6IERlY2FkZU91dGNvbWUgPSB7XG4gICAgZGVjYWRlSW5kZXg6IGRlY2FkZS5kZWNhZGVJbmRleCxcbiAgICBhZ2VMYWJlbDogZGVjYWRlLmFnZUxhYmVsLFxuICAgIHNlbGVjdGVkSWRzOiBbLi4uc3RhdGUuc2VsZWN0ZWRJZHNdLFxuICAgIGJpb3RlY2hTaWRlRWZmZWN0czogc2lkZUVmZmVjdHMsXG4gICAgYmlvdGVjaEJyZWFrdGhyb3VnaHM6IGJyZWFrdGhyb3VnaHMsXG4gICAgc3RyZXNzTWl0aWdhdGVkUGN0OiBNYXRoLnJvdW5kKHN0cmVzc01pdCAqIDEwMCksXG4gICAgZGVsdGFWaXRhbGl0eTogbmV4dFYgLSBwcmV2LnZpdGFsaXR5LFxuICAgIGRlbHRhQ29nbml0aW9uOiBuZXh0QyAtIHByZXYuY29nbml0aW9uLFxuICAgIGRlbHRhTW9iaWxpdHk6IG5leHRNIC0gcHJldi5tb2JpbGl0eSxcbiAgICBoZWFsdGhzcGFuQWZ0ZXI6IHN0YXRlLmhlYWx0aHNwYW4sXG4gICAgc3VtbWFyeU5vdGUsXG4gIH07XG5cbiAgc3RhdGUub3V0Y29tZXMucHVzaChvdXRjb21lKTtcbiAgc3RhdGUubGFzdE91dGNvbWUgPSBvdXRjb21lO1xuICBzdGF0ZS5zZWxlY3RlZElkcyA9IFtdO1xuICBzdGF0ZS5kZWNhZGVJbmRleCArPSAxO1xuXG4gIGlmIChzdGF0ZS5kZWNhZGVJbmRleCA+PSBERUNBREVTLmxlbmd0aCkge1xuICAgIC8vIFJlYWNoZWQgQWdlIDEwMCEgQ2VudGVuYXJpYW4gQ2VsZWJyYXRpb24hXG4gICAgc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBzdGF0ZS5lbmVyZ3lNYXggPSAwO1xuICAgIHN0YXRlLmVuZXJneVJlbWFpbmluZyA9IDA7XG4gICAgZmluYWxpemVDZW50ZW5hcmlhblN1bW1hcnkoc3RhdGUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHREZWNhZGUgPSBERUNBREVTW3N0YXRlLmRlY2FkZUluZGV4XTtcbiAgICBjb25zdCBib251c0VuZXJneSA9IHVzZWRTbGVlcCA/IDEgOiAwO1xuICAgIHN0YXRlLmVuZXJneU1heCA9IG5leHREZWNhZGUuZW5lcmd5QnVkZ2V0ICsgYm9udXNFbmVyZ3k7XG4gICAgc3RhdGUuZW5lcmd5UmVtYWluaW5nID0gc3RhdGUuZW5lcmd5TWF4O1xuXG4gICAgLy8gVHJpZ2dlciBjb250ZXh0dWFsIGNvbmNlcHQgcG9wdXAgaWYgbmV3IHN5c3RlbSB1bmxvY2tlZCB0aGlzIGRlY2FkZVxuICAgIGlmIChcbiAgICAgIG5leHREZWNhZGUuY29uY2VwdFVubG9ja0lkICYmXG4gICAgICAhc3RhdGUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKG5leHREZWNhZGUuY29uY2VwdFVubG9ja0lkKVxuICAgICkge1xuICAgICAgc3RhdGUuYWN0aXZlQ29uY2VwdElkID0gbmV4dERlY2FkZS5jb25jZXB0VW5sb2NrSWQ7XG4gICAgICBzdGF0ZS5zZWVuQ29uY2VwdHMucHVzaChuZXh0RGVjYWRlLmNvbmNlcHRVbmxvY2tJZCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIG91dGNvbWU7XG59XG5cbmZ1bmN0aW9uIGZpbmFsaXplQ2VudGVuYXJpYW5TdW1tYXJ5KHN0YXRlOiBTaW1TdGF0ZSk6IHZvaWQge1xuICBjb25zdCBiYWRnZXM6IE1pbGVzdG9uZUJhZGdlW10gPSBbXTtcblxuICBpZiAoc3RhdGUuY3VydmVTcXVhcmVuZXNzID49IDg1KSB7XG4gICAgYmFkZ2VzLnB1c2goe1xuICAgICAgaWQ6ICdzcXVhcmVkX21hc3RlcicsXG4gICAgICBpY29uOiAnXHVEODNEXHVEQ0QwJyxcbiAgICAgIHRpdGxlOiAnQ3VydmUgU3F1YXJlcicsXG4gICAgICBkZXNjcmlwdGlvbjogYEtlcHQgeW91ciBsaWZlLWFyYyBjdXJ2ZSAke3N0YXRlLmN1cnZlU3F1YXJlbmVzc30lIHNxdWFyZWQgaW50byB5b3VyIDkwcyFgLFxuICAgIH0pO1xuICB9XG4gIGlmIChzdGF0ZS5hY3RpdmVIZWFsdGhzcGFuWWVhcnMgPj0gNzApIHtcbiAgICBiYWRnZXMucHVzaCh7XG4gICAgICBpZDogJ3ZpYnJhbnRfY2VudHVyeScsXG4gICAgICBpY29uOiAnXHVEODNDXHVERjA1JyxcbiAgICAgIHRpdGxlOiAnVmlicmFudCBDZW50dXJ5JyxcbiAgICAgIGRlc2NyaXB0aW9uOiBgQWNoaWV2ZWQgJHtzdGF0ZS5hY3RpdmVIZWFsdGhzcGFuWWVhcnN9IGFjdGl2ZSBoZWFsdGhzcGFuIHllYXJzIG91dCBvZiA4MCBhZHVsdCB5ZWFycy5gLFxuICAgIH0pO1xuICB9XG4gIGlmICgoc3RhdGUucGlsbGFyVXNlQ291bnRzWydkZWVwX3NsZWVwJ10gfHwgMCkgPj0gMykge1xuICAgIGJhZGdlcy5wdXNoKHtcbiAgICAgIGlkOiAnc2xlZXBfY2hhbXBpb24nLFxuICAgICAgaWNvbjogJ1x1RDgzQ1x1REYxOScsXG4gICAgICB0aXRsZTogJ0NpcmNhZGlhbiBDaGFtcGlvbicsXG4gICAgICBkZXNjcmlwdGlvbjogJ1ByaW9yaXRpemVkIHJlc3RvcmF0aXZlIHNsZWVwIGFjcm9zcyBtdWx0aXBsZSBkZWNhZGVzLicsXG4gICAgfSk7XG4gIH1cbiAgaWYgKChzdGF0ZS5waWxsYXJVc2VDb3VudHNbJ3N0cmVuZ3RoX3RyYWluaW5nJ10gfHwgMCkgPj0gMykge1xuICAgIGJhZGdlcy5wdXNoKHtcbiAgICAgIGlkOiAnaXJvbl9tb2JpbGl0eScsXG4gICAgICBpY29uOiAnXHVEODNDXHVERkNCXHVGRTBGJyxcbiAgICAgIHRpdGxlOiAnSXJvbiBNb2JpbGl0eSBSZXNlcnZlJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnQnVpbHQgbGFzdGluZyBzdHJlbmd0aCBhbmQgYm9uZSByZXNpbGllbmNlIGZvciB5b3VyIDgwcyAmIDkwcy4nLFxuICAgIH0pO1xuICB9XG4gIGlmICgoc3RhdGUucGlsbGFyVXNlQ291bnRzWydtaW5kZnVsbmVzc19yZWNvdmVyeSddIHx8IDApID49IDIpIHtcbiAgICBiYWRnZXMucHVzaCh7XG4gICAgICBpZDogJ2NhbG1fc3RyYXRlZ2lzdCcsXG4gICAgICBpY29uOiAnXHVEODNDXHVERjNGJyxcbiAgICAgIHRpdGxlOiAnQ2FsbSBTdHJlc3MgU3RyYXRlZ2lzdCcsXG4gICAgICBkZXNjcmlwdGlvbjogJ01hc3RlcmVkIG1pbmRmdWxuZXNzIHRvIGJ1ZmZlciBjYXJlZXIgYW5kIGxpZmUgd29ya2xvYWQgZXZlbnRzLicsXG4gICAgfSk7XG4gIH1cbiAgaWYgKHN0YXRlLmJpb3RlY2hDb3VudCA+PSAyICYmIHN0YXRlLnBpbGxhckNvdW50ID49IDgpIHtcbiAgICBiYWRnZXMucHVzaCh7XG4gICAgICBpZDogJ3NtYXJ0X2ludGVncmF0b3InLFxuICAgICAgaWNvbjogJ1x1RDgzRVx1RERFQycsXG4gICAgICB0aXRsZTogJ1NtYXJ0IFNjaWVuY2UgSW50ZWdyYXRvcicsXG4gICAgICBkZXNjcmlwdGlvbjogJ1BhaXJlZCBwcm92ZW4gbGlmZXN0eWxlIGZvdW5kYXRpb25zIHdpdGggZW1lcmdpbmcgY2VsbHVsYXIgYmlvdGVjaC4nLFxuICAgIH0pO1xuICB9XG4gIGlmIChiYWRnZXMubGVuZ3RoID09PSAwKSB7XG4gICAgYmFkZ2VzLnB1c2goe1xuICAgICAgaWQ6ICdjZW50ZW5hcmlhbl9leHBsb3JlcicsXG4gICAgICBpY29uOiAnXHVEODNDXHVERjg5JyxcbiAgICAgIHRpdGxlOiAnQ2VudGVuYXJpYW4gRXhwbG9yZXInLFxuICAgICAgZGVzY3JpcHRpb246ICdSZWFjaGVkIGFnZSAxMDAgYW5kIGxlYXJuZWQgaG93IGhhYml0cyBzaGFwZSBldmVyeSBkZWNhZGUhJyxcbiAgICB9KTtcbiAgfVxuXG4gIHN0YXRlLm1pbGVzdG9uZXMgPSBiYWRnZXMuc2xpY2UoMCwgNCk7XG5cbiAgaWYgKHN0YXRlLmN1cnZlU3F1YXJlbmVzcyA+PSA4OCAmJiBzdGF0ZS5hY3RpdmVIZWFsdGhzcGFuWWVhcnMgPj0gNzQpIHtcbiAgICBzdGF0ZS5hcmNoZXR5cGUgPSB7XG4gICAgICB0aXRsZTogJ0NlbnRlbmFyaWFuIFRyYWlsYmxhemVyJyxcbiAgICAgIHN1YnRpdGxlOiAnWW91IHNxdWFyZWQgdGhlIGhlYWx0aHNwYW4gY3VydmUgd2l0aCBleHRyYW9yZGluYXJ5IGJhbGFuY2UgYW5kIGZvcmVzaWdodCEnLFxuICAgIH07XG4gIH0gZWxzZSBpZiAoc3RhdGUucGlsbGFyQ291bnQgPj0gc3RhdGUuYmlvdGVjaENvdW50ICogMiAmJiBzdGF0ZS5hY3RpdmVIZWFsdGhzcGFuWWVhcnMgPj0gNjApIHtcbiAgICBzdGF0ZS5hcmNoZXR5cGUgPSB7XG4gICAgICB0aXRsZTogJ1ByZXZlbnRpdmUgV2VsbG5lc3MgU2FnZScsXG4gICAgICBzdWJ0aXRsZTogJ1lvdXIgcm9jay1zb2xpZCBkYWlseSBwaWxsYXJzIGNhcnJpZWQgdml0YWxpdHkgYW5kIGNsYXJpdHkgYWxsIHRoZSB3YXkgdG8gMTAwLicsXG4gICAgfTtcbiAgfSBlbHNlIGlmIChzdGF0ZS5iaW90ZWNoQ291bnQgPj0gMyAmJiBzdGF0ZS5hY3RpdmVIZWFsdGhzcGFuWWVhcnMgPj0gNTUpIHtcbiAgICBzdGF0ZS5hcmNoZXR5cGUgPSB7XG4gICAgICB0aXRsZTogJ0xvbmdldml0eSBCaW90ZWNoIFBpb25lZXInLFxuICAgICAgc3VidGl0bGU6ICdZb3UgZW1icmFjZWQgZnJvbnRpZXIgc2NpZW5jZSB0byBwb3dlciBhIGJvbGQgbGF0ZS1saWZlIHJlc3VyZ2VuY2UuJyxcbiAgICB9O1xuICB9IGVsc2Uge1xuICAgIHN0YXRlLmFyY2hldHlwZSA9IHtcbiAgICAgIHRpdGxlOiAnUmVzaWxpZW50IExpZmUtQXJjIFZveWFnZXInLFxuICAgICAgc3VidGl0bGU6ICdZb3UgY3Jvc3NlZCBhZ2UgMTAwXHUyMDE0dHJ5IHN0YWNraW5nIHNsZWVwLCBzdHJlbmd0aCwgYW5kIGJpb21hcmtlcnMgdG8gc3F1YXJlIHRoZSBjdXJ2ZSBldmVuIGhpZ2hlciEnLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBUWVBJQ0FMX0FHSU5HX1BPSU5UUyB9IGZyb20gJy4uL2RhdGEvY29udGVudCc7XG5pbXBvcnQgeyBBQ1RJVkVfVEhSRVNIT0xEIH0gZnJvbSAnLi4vZW5naW5lL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBEZWNhZGVQb2ludCwgU2ltU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5jb25zdCBDT0xPUlMgPSB7XG4gIGJnVG9wOiAnI0ZDRjlGMicsXG4gIGJnQm90dG9tOiAnI0YyRjdGMycsXG4gIGdyaWRMaW5lOiAncmdiYSgxMDIsIDEyOCwgMTE4LCAwLjE0KScsXG4gIGF4aXNUZXh0OiAnIzY2N0I3NScsXG4gIGFjdGl2ZUJhbmQ6ICdyZ2JhKDEzOCwgMjA2LCAxNjksIDAuMTMpJyxcbiAgYWN0aXZlTGluZTogJ3JnYmEoNzYsIDE3NSwgMTI1LCAwLjQ1KScsXG4gIHR5cGljYWxMaW5lOiAncmdiYSgxNDgsIDEzOCwgMTMyLCAwLjU1KScsXG4gIHZpdGFsaXR5OiAnI0U2N0E2MycsXG4gIGNvZ25pdGlvbjogJyM0QzkxRDgnLFxuICBtb2JpbGl0eTogJyM0Q0FGN0QnLFxuICBoZWFsdGhzcGFuOiAnIzJBNUM1NScsXG4gIGhlYWx0aHNwYW5GaWxsVG9wOiAncmdiYSg5MiwgMTg0LCAxNTIsIDAuMjQpJyxcbiAgaGVhbHRoc3BhbkZpbGxCb3R0b206ICdyZ2JhKDkyLCAxODQsIDE1MiwgMC4wMiknLFxuICBwcmV2aWV3U3Ryb2tlOiAnIzJBNUM1NScsXG59O1xuXG5leHBvcnQgY2xhc3MgV2F2ZWZvcm1SZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDY0MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSAzMjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBhbmltUHJvZ3Jlc3MgPSAxO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCBjb250ZXh0IGZvciB3YXZlZm9ybSBjYW52YXMnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDI4MCwgTWF0aC5mbG9vcihyZWN0LndpZHRoIHx8IDY0MCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxODAsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQgfHwgMzAwKSk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gdztcbiAgICB0aGlzLmhlaWdodCA9IGg7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHcgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihoICogdGhpcy5kcHIpO1xuICB9XG5cbiAgdHJpZ2dlckRlY2FkZVB1bHNlKCk6IHZvaWQge1xuICAgIHRoaXMuYW5pbVByb2dyZXNzID0gMDtcbiAgICB0aGlzLnNwYXduQnVyc3QoMTQsIFsnI0U2N0E2MycsICcjNEM5MUQ4JywgJyM0Q0FGN0QnLCAnI0YyQzE2NiddKTtcbiAgfVxuXG4gIHRyaWdnZXJDZWxlYnJhdGlvbkNvbmZldHRpKCk6IHZvaWQge1xuICAgIHRoaXMuc3Bhd25CdXJzdCg0MiwgWycjRTY3QTYzJywgJyM0QzkxRDgnLCAnIzRDQUY3RCcsICcjRjJDMTY2JywgJyNCMzg4RUInXSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoY291bnQ6IG51bWJlciwgcGFsZXR0ZTogc3RyaW5nW10pOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gLU1hdGguUEkgKiAwLjE1IC0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAwLjc7XG4gICAgICBjb25zdCBzcGVlZCA9IDM1ICsgTWF0aC5yYW5kb20oKSAqIDkwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMud2lkdGggKiAoMC4yICsgTWF0aC5yYW5kb20oKSAqIDAuNjUpLFxuICAgICAgICB5OiB0aGlzLmhlaWdodCAqICgwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gMjAsXG4gICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS4wICsgTWF0aC5yYW5kb20oKSAqIDEuMSxcbiAgICAgICAgY29sb3I6IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICBpZiAodGhpcy5hbmltUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICB0aGlzLmFuaW1Qcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuYW5pbVByb2dyZXNzICsgZHQgKiAyLjQpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gNjUgKiBkdDtcbiAgICAgIHAuYWxwaGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogU2ltU3RhdGUsIHByZXZpZXc6IERlY2FkZVBvaW50IHwgbnVsbCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHNvZnQgZ3JhZGllbnRcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCBDT0xPUlMuYmdUb3ApO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgQ09MT1JTLmJnQm90dG9tKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IHBhZExlZnQgPSB3IDwgNDIwID8gMzYgOiA0NjtcbiAgICBjb25zdCBwYWRSaWdodCA9IHcgPCA0MjAgPyAxNiA6IDI0O1xuICAgIGNvbnN0IHBhZFRvcCA9IDI0O1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IDM0O1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoMTIwLCB3IC0gcGFkTGVmdCAtIHBhZFJpZ2h0KTtcbiAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDEwMCwgaCAtIHBhZFRvcCAtIHBhZEJvdHRvbSk7XG5cbiAgICBjb25zdCBhZ2VUb1ggPSAoYWdlOiBudW1iZXIpOiBudW1iZXIgPT4gcGFkTGVmdCArICgoYWdlIC0gMjApIC8gODApICogcGxvdFc7XG4gICAgY29uc3QgdmFsVG9ZID0gKHZhbDogbnVtYmVyKTogbnVtYmVyID0+IHBhZFRvcCArICgxIC0gdmFsIC8gMTAwKSAqIHBsb3RIO1xuXG4gICAgLy8gQWN0aXZlIEhlYWx0aHNwYW4gWm9uZSAoPj0gNjUpIHN1YnRsZSBtaW50IGhpZ2hsaWdodFxuICAgIGNvbnN0IGFjdGl2ZVRvcFkgPSB2YWxUb1koMTAwKTtcbiAgICBjb25zdCBhY3RpdmVCb3RZID0gdmFsVG9ZKEFDVElWRV9USFJFU0hPTEQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBDT0xPUlMuYWN0aXZlQmFuZDtcbiAgICBjdHguZmlsbFJlY3QocGFkTGVmdCwgYWN0aXZlVG9wWSwgcGxvdFcsIGFjdGl2ZUJvdFkgLSBhY3RpdmVUb3BZKTtcblxuICAgIC8vIEhvcml6b250YWwgZ3JpZCBsaW5lcyAoMjAsIDQwLCA2NSwgODAsIDEwMClcbiAgICBjb25zdCB5VGlja3MgPSBbMjAsIDQwLCA2NSwgODAsIDEwMF07XG4gICAgY3R4LmZvbnQgPSB3IDwgNDIwID8gJzYwMCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZScgOiAnNjAwIDExcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG5cbiAgICBmb3IgKGNvbnN0IHZhbCBvZiB5VGlja3MpIHtcbiAgICAgIGNvbnN0IHkgPSB2YWxUb1kodmFsKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGFkTGVmdCwgeSk7XG4gICAgICBjdHgubGluZVRvKHBhZExlZnQgKyBwbG90VywgeSk7XG4gICAgICBpZiAodmFsID09PSBBQ1RJVkVfVEhSRVNIT0xEKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IENPTE9SUy5hY3RpdmVMaW5lO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzUsIDVdKTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IENPTE9SUy5ncmlkTGluZTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gdmFsID09PSBBQ1RJVkVfVEhSRVNIT0xEID8gJyMzODhFNjMnIDogQ09MT1JTLmF4aXNUZXh0O1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHguZmlsbFRleHQoU3RyaW5nKHZhbCksIHBhZExlZnQgLSA4LCB5KTtcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgWm9uZSBsYWJlbCBpbnNpZGUgdG9wLXJpZ2h0XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQyLCAxMTQsIDgwLCAwLjcyKSc7XG4gICAgY3R4LmZvbnQgPSB3IDwgNDIwID8gJzYwMCAxMHB4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZicgOiAnNjAwIDExcHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFRleHQoJ0FjdGl2ZSBIZWFsdGhzcGFuIFpvbmUgKDY1KyknLCBwYWRMZWZ0ICsgcGxvdFcgLSA2LCBwYWRUb3AgKyAxMSk7XG5cbiAgICAvLyBWZXJ0aWNhbCBkZWNhZGUgdGlja3MgKDIwLi4xMDApXG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZm9udCA9IHcgPCA0MjAgPyAnNjAwIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJyA6ICc2MDAgMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGZvciAobGV0IGFnZSA9IDIwOyBhZ2UgPD0gMTAwOyBhZ2UgKz0gMTApIHtcbiAgICAgIGNvbnN0IHggPSBhZ2VUb1goYWdlKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgcGFkVG9wKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgcGFkVG9wICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgYWdlID09PSBzdGF0ZS5jdXJyZW50QWdlID8gJ3JnYmEoNDIsIDkyLCA4NSwgMC4yNSknIDogJ3JnYmEoMTAyLCAxMjgsIDExOCwgMC4wOCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGFnZSA9PT0gc3RhdGUuY3VycmVudEFnZSA/IDEuNSA6IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBhZ2UgPT09IHN0YXRlLmN1cnJlbnRBZ2UgPyAnIzFGNEI0NScgOiBDT0xPUlMuYXhpc1RleHQ7XG4gICAgICBjdHguZmlsbFRleHQoYCR7YWdlfWAsIHgsIHBhZFRvcCArIHBsb3RIICsgOCk7XG4gICAgfVxuXG4gICAgLy8gVHlwaWNhbCBBZ2luZyBDdXJ2ZSAoZGFzaGVkIGJhc2VsaW5lKVxuICAgIGNvbnN0IHR5cENvb3JkcyA9IFRZUElDQUxfQUdJTkdfUE9JTlRTLm1hcCgocCkgPT4gKHtcbiAgICAgIHg6IGFnZVRvWChwLmFnZSksXG4gICAgICB5OiB2YWxUb1kocC52YWx1ZSksXG4gICAgfSkpO1xuICAgIHRoaXMuZHJhd1Ntb290aFBhdGgoY3R4LCB0eXBDb29yZHMsIENPTE9SUy50eXBpY2FsTGluZSwgMiwgWzYsIDVdKTtcblxuICAgIC8vIExhYmVsIFR5cGljYWwgQWdpbmcgQ3VydmUgbmVhciBhZ2UgODBcbiAgICBjb25zdCB0eXA4MCA9IHR5cENvb3Jkc1s2XTtcbiAgICBpZiAodHlwODApIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMjgsIDExOCwgMTEyLCAwLjg1KSc7XG4gICAgICBjdHguZm9udCA9IHcgPCA0MjAgPyAnNjAwIDkuNXB4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZicgOiAnNjAwIDEwLjVweCBcIlZhcmVsYVJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KCdUeXBpY2FsIEFnaW5nJywgdHlwODAueCwgTWF0aC5taW4ocGFkVG9wICsgcGxvdEggLSAxMiwgdHlwODAueSArIDEyKSk7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgZGlzcGxheWVkIHBvaW50cyAod2l0aCBnZW50bGUgYnJlYXRoaW5nIHNoaW1tZXIgb24gY3VycmVudCBwb2ludClcbiAgICBjb25zdCB3YXZlU2hpbW1lciA9IE1hdGguc2luKHRoaXMudGltZSAqIDIuNCkgKiAwLjU1O1xuICAgIGNvbnN0IGhpc3RvcnkgPSBzdGF0ZS5oaXN0b3J5O1xuXG4gICAgaWYgKGhpc3RvcnkubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgZ2V0Q29vcmRzID0gKGdldHRlcjogKHA6IERlY2FkZVBvaW50KSA9PiBudW1iZXIpID0+XG4gICAgICAgIGhpc3RvcnkubWFwKChwdCwgaWR4KSA9PiB7XG4gICAgICAgICAgY29uc3QgaXNMYXN0ID0gaWR4ID09PSBoaXN0b3J5Lmxlbmd0aCAtIDE7XG4gICAgICAgICAgbGV0IHlWYWwgPSBnZXR0ZXIocHQpO1xuICAgICAgICAgIGlmIChpc0xhc3QgJiYgaGlzdG9yeS5sZW5ndGggPiAxICYmIHRoaXMuYW5pbVByb2dyZXNzIDwgMSkge1xuICAgICAgICAgICAgY29uc3QgcHJldlZhbCA9IGdldHRlcihoaXN0b3J5W2lkeCAtIDFdKTtcbiAgICAgICAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHRoaXMuYW5pbVByb2dyZXNzLCAzKTtcbiAgICAgICAgICAgIHlWYWwgPSBwcmV2VmFsICsgKHlWYWwgLSBwcmV2VmFsKSAqIGVhc2U7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmIChpc0xhc3QpIHlWYWwgKz0gd2F2ZVNoaW1tZXI7XG4gICAgICAgICAgcmV0dXJuIHsgeDogYWdlVG9YKHB0LmFnZSksIHk6IHZhbFRvWShNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHlWYWwpKSkgfTtcbiAgICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGhzQ29vcmRzID0gZ2V0Q29vcmRzKChwKSA9PiBwLmhlYWx0aHNwYW4pO1xuICAgICAgY29uc3Qgdml0Q29vcmRzID0gZ2V0Q29vcmRzKChwKSA9PiBwLnZpdGFsaXR5KTtcbiAgICAgIGNvbnN0IGNvZ0Nvb3JkcyA9IGdldENvb3JkcygocCkgPT4gcC5jb2duaXRpb24pO1xuICAgICAgY29uc3QgbW9iQ29vcmRzID0gZ2V0Q29vcmRzKChwKSA9PiBwLm1vYmlsaXR5KTtcblxuICAgICAgLy8gRmlsbGVkIGFyZWEgdW5kZXIgSGVhbHRoc3BhbiBDdXJ2ZVxuICAgICAgaWYgKGhzQ29vcmRzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhoc0Nvb3Jkc1swXS54LCBwYWRUb3AgKyBwbG90SCk7XG4gICAgICAgIGN0eC5saW5lVG8oaHNDb29yZHNbMF0ueCwgaHNDb29yZHNbMF0ueSk7XG4gICAgICAgIHRoaXMudHJhY2VDYXRtdWxsUm9tKGN0eCwgaHNDb29yZHMsIGZhbHNlKTtcbiAgICAgICAgY3R4LmxpbmVUbyhoc0Nvb3Jkc1toc0Nvb3Jkcy5sZW5ndGggLSAxXS54LCBwYWRUb3AgKyBwbG90SCk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY29uc3QgZmlsbEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgcGFkVG9wLCAwLCBwYWRUb3AgKyBwbG90SCk7XG4gICAgICAgIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgwLCBDT0xPUlMuaGVhbHRoc3BhbkZpbGxUb3ApO1xuICAgICAgICBmaWxsR3JhZC5hZGRDb2xvclN0b3AoMSwgQ09MT1JTLmhlYWx0aHNwYW5GaWxsQm90dG9tKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGZpbGxHcmFkO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBQcmV2aWV3IGRvdHRlZCBzZWdtZW50IGZvciBuZXh0IGRlY2FkZSAod2hlbiBwbGF5aW5nKVxuICAgICAgaWYgKHByZXZpZXcgJiYgc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29uc3QgbGFzdCA9IGhpc3RvcnlbaGlzdG9yeS5sZW5ndGggLSAxXTtcbiAgICAgICAgY29uc3QgZHJhd1ByZXZpZXdTZWdtZW50ID0gKFxuICAgICAgICAgIHN0YXJ0VmFsOiBudW1iZXIsXG4gICAgICAgICAgZW5kVmFsOiBudW1iZXIsXG4gICAgICAgICAgY29sb3I6IHN0cmluZyxcbiAgICAgICAgICBsaW5lV2lkdGg6IG51bWJlclxuICAgICAgICApID0+IHtcbiAgICAgICAgICBjb25zdCB4MSA9IGFnZVRvWChsYXN0LmFnZSk7XG4gICAgICAgICAgY29uc3QgeTEgPSB2YWxUb1koc3RhcnRWYWwpO1xuICAgICAgICAgIGNvbnN0IHgyID0gYWdlVG9YKHByZXZpZXcuYWdlKTtcbiAgICAgICAgICBjb25zdCB5MiA9IHZhbFRvWShlbmRWYWwpO1xuICAgICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgICAgICBjb25zdCBjeCA9ICh4MSArIHgyKSAqIDAuNTtcbiAgICAgICAgICBjdHguYmV6aWVyQ3VydmVUbyhjeCwgeTEsIGN4LCB5MiwgeDIsIHkyKTtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjY1O1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSBsaW5lV2lkdGg7XG4gICAgICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICAgICAgLy8gUHJldmlldyBlbmRwb2ludCByaW5nXG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoeDIsIHkyLCBsaW5lV2lkdGggKyAxLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZGRkYnO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH07XG5cbiAgICAgICAgZHJhd1ByZXZpZXdTZWdtZW50KGxhc3Qudml0YWxpdHksIHByZXZpZXcudml0YWxpdHksIENPTE9SUy52aXRhbGl0eSwgMik7XG4gICAgICAgIGRyYXdQcmV2aWV3U2VnbWVudChsYXN0LmNvZ25pdGlvbiwgcHJldmlldy5jb2duaXRpb24sIENPTE9SUy5jb2duaXRpb24sIDIpO1xuICAgICAgICBkcmF3UHJldmlld1NlZ21lbnQobGFzdC5tb2JpbGl0eSwgcHJldmlldy5tb2JpbGl0eSwgQ09MT1JTLm1vYmlsaXR5LCAyKTtcbiAgICAgICAgZHJhd1ByZXZpZXdTZWdtZW50KGxhc3QuaGVhbHRoc3BhbiwgcHJldmlldy5oZWFsdGhzcGFuLCBDT0xPUlMucHJldmlld1N0cm9rZSwgMyk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgaW5kaXZpZHVhbCBzbW9vdGggd2F2ZWZvcm1zXG4gICAgICB0aGlzLmRyYXdTbW9vdGhQYXRoKGN0eCwgdml0Q29vcmRzLCBDT0xPUlMudml0YWxpdHksIDIuNCk7XG4gICAgICB0aGlzLmRyYXdTbW9vdGhQYXRoKGN0eCwgY29nQ29vcmRzLCBDT0xPUlMuY29nbml0aW9uLCAyLjQpO1xuICAgICAgdGhpcy5kcmF3U21vb3RoUGF0aChjdHgsIG1vYkNvb3JkcywgQ09MT1JTLm1vYmlsaXR5LCAyLjQpO1xuICAgICAgLy8gT3ZlcmFsbCBIZWFsdGhzcGFuIEN1cnZlIG9uIHRvcCAoYm9sZCBjcmlzcCBsaW5lKVxuICAgICAgdGhpcy5kcmF3U21vb3RoUGF0aChjdHgsIGhzQ29vcmRzLCBDT0xPUlMuaGVhbHRoc3BhbiwgMy42KTtcblxuICAgICAgLy8gRHJhdyBkZWNhZGUgbm9kZSBkb3RzIG9uIEhlYWx0aHNwYW4gY3VydmVcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgaHNDb29yZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgcHQgPSBoc0Nvb3Jkc1tpXTtcbiAgICAgICAgY29uc3QgaXNDdXJyZW50ID0gaSA9PT0gaHNDb29yZHMubGVuZ3RoIC0gMTtcbiAgICAgICAgaWYgKGlzQ3VycmVudCkge1xuICAgICAgICAgIC8vIFNvZnQgcHVsc2luZyBoYWxvXG4gICAgICAgICAgY29uc3QgcHVsc2UgPSA4ICsgTWF0aC5zaW4odGhpcy50aW1lICogMy41KSAqIDM7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMocHQueCwgcHQueSwgcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNzYsIDE3NSwgMTI1LCAwLjIyKSc7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgfVxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHQueCwgcHQueSwgaXNDdXJyZW50ID8gNS41IDogMy44LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IENPTE9SUy5oZWFsdGhzcGFuO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNDdXJyZW50ID8gMi44IDogMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENlbGVicmF0b3J5IC8gbWlsZXN0b25lIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHAuYWxwaGEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbW9vdGhQYXRoKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHB0czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PixcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGxpbmVXaWR0aDogbnVtYmVyLFxuICAgIGRhc2g6IG51bWJlcltdID0gW11cbiAgKTogdm9pZCB7XG4gICAgaWYgKHB0cy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBpZiAocHRzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgY3R4LmFyYyhwdHNbMF0ueCwgcHRzWzBdLnksIGxpbmVXaWR0aCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHJhY2VDYXRtdWxsUm9tKGN0eCwgcHRzKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gbGluZVdpZHRoO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGlmIChkYXNoLmxlbmd0aCA+IDApIGN0eC5zZXRMaW5lRGFzaChkYXNoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJhY2VDYXRtdWxsUm9tKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHB0czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PixcbiAgICBtb3ZlVG9GaXJzdCA9IHRydWVcbiAgKTogdm9pZCB7XG4gICAgaWYgKG1vdmVUb0ZpcnN0KSB7XG4gICAgICBjdHgubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgfVxuICAgIGlmIChwdHMubGVuZ3RoID09PSAyKSB7XG4gICAgICBjdHgubGluZVRvKHB0c1sxXS54LCBwdHNbMV0ueSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgcDAgPSBwdHNbTWF0aC5tYXgoMCwgaSAtIDEpXTtcbiAgICAgIGNvbnN0IHAxID0gcHRzW2ldO1xuICAgICAgY29uc3QgcDIgPSBwdHNbaSArIDFdO1xuICAgICAgY29uc3QgcDMgPSBwdHNbTWF0aC5taW4ocHRzLmxlbmd0aCAtIDEsIGkgKyAyKV07XG4gICAgICBjb25zdCBjcDF4ID0gcDEueCArIChwMi54IC0gcDAueCkgLyA2O1xuICAgICAgY29uc3QgY3AxeSA9IHAxLnkgKyAocDIueSAtIHAwLnkpIC8gNjtcbiAgICAgIGNvbnN0IGNwMnggPSBwMi54IC0gKHAzLnggLSBwMS54KSAvIDY7XG4gICAgICBjb25zdCBjcDJ5ID0gcDIueSAtIChwMy55IC0gcDEueSkgLyA2O1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oY3AxeCwgY3AxeSwgY3AyeCwgY3AyeSwgcDIueCwgcDIueSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4vYXVkaW8vc291bmRNYW5hZ2VyJztcbmltcG9ydCB7XG4gIENPTkNFUFRfUE9QVVBTLFxuICBERUNBREVTLFxuICBHTE9TU0FSWV9URVJNUyxcbiAgSU5URVJWRU5USU9OUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4vZGF0YS9jb250ZW50JztcbmltcG9ydCB7XG4gIGNhbGN1bGF0ZUVmZmVjdGl2ZUJpb3RlY2hSaXNrLFxuICBjb21taXREZWNhZGUsXG4gIGNyZWF0ZUluaXRpYWxTdGF0ZSxcbiAgZ2V0VW5sb2NrZWRJbnRlcnZlbnRpb25zLFxuICBwcmV2aWV3TmV4dERlY2FkZSxcbiAgdG9nZ2xlSW50ZXJ2ZW50aW9uU2VsZWN0aW9uLFxufSBmcm9tICcuL2VuZ2luZS9zaW11bGF0aW9uJztcbmltcG9ydCB7IFdhdmVmb3JtUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlci93YXZlZm9ybUNhbnZhcyc7XG5pbXBvcnQgdHlwZSB7IEludGVydmVudGlvbiwgU2F2ZWRSZWNvcmRzLCBTaW1TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFNhdmVkUmVjb3JkcyA9IHtcbiAgYmVzdEFjdGl2ZVllYXJzOiAwLFxuICBiZXN0U3F1YXJlbmVzczogMCxcbiAgcnVuc0NvbXBsZXRlZDogMCxcbn07XG5cbmNsYXNzIEhlYWx0aHNwYW5Ib3Jpem9uQXBwIHtcbiAgcHJpdmF0ZSBzdGF0ZTogU2ltU3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoZmFsc2UpO1xuICBwcml2YXRlIHJlY29yZHM6IFNhdmVkUmVjb3JkcyA9IHsgLi4uREVGQVVMVF9SRUNPUkRTIH07XG4gIHByaXZhdGUgc291bmQgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4gIHByaXZhdGUgcmVuZGVyZXIhOiBXYXZlZm9ybVJlbmRlcmVyO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIENhY2hlZCBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSBlbFRpdGxlT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRGFzaGJvYXJkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDZWxlYnJhdGlvbk92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFR1dG9yaWFsTW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbmNlcHRNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR2xvc3NhcnlNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG5cbiAgICB0aGlzLmVsVGl0bGVPdmVybGF5ID0gdGhpcy5yZXEoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmVsRGFzaGJvYXJkID0gdGhpcy5yZXEoJ2Rhc2hib2FyZC1zaGVsbCcpO1xuICAgIHRoaXMuZWxDZWxlYnJhdGlvbk92ZXJsYXkgPSB0aGlzLnJlcSgnY2VsZWJyYXRpb24tb3ZlcmxheScpO1xuICAgIHRoaXMuZWxUdXRvcmlhbE1vZGFsID0gdGhpcy5yZXEoJ3R1dG9yaWFsLW1vZGFsJyk7XG4gICAgdGhpcy5lbENvbmNlcHRNb2RhbCA9IHRoaXMucmVxKCdjb25jZXB0LW1vZGFsJyk7XG4gICAgdGhpcy5lbEdsb3NzYXJ5TW9kYWwgPSB0aGlzLnJlcSgnZ2xvc3NhcnktbW9kYWwnKTtcbiAgICB0aGlzLmVsTXV0ZUJ0biA9IHRoaXMucmVxKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgY29uc3QgY2FudmFzID0gdGhpcy5yZXEoJ3dhdmVmb3JtLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgV2F2ZWZvcm1SZW5kZXJlcihjYW52YXMpO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBsaWZldGltZSByZWNvcmRzXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUmVjb3Jkcz4oJ2hlYWx0aHNwYW5fcmVjb3Jkc192MScsIERFRkFVTFRfUkVDT1JEUyk7XG4gICAgICB0aGlzLnJlY29yZHMgPSB7XG4gICAgICAgIGJlc3RBY3RpdmVZZWFyczogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmJlc3RBY3RpdmVZZWFycykgPyBzYXZlZC5iZXN0QWN0aXZlWWVhcnMgOiAwLFxuICAgICAgICBiZXN0U3F1YXJlbmVzczogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmJlc3RTcXVhcmVuZXNzKSA/IHNhdmVkLmJlc3RTcXVhcmVuZXNzIDogMCxcbiAgICAgICAgcnVuc0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHNhdmVkLnJ1bnNDb21wbGV0ZWQpID8gc2F2ZWQucnVuc0NvbXBsZXRlZCA6IDAsXG4gICAgICB9O1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5yZWNvcmRzID0geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcbiAgICB9XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc3luY1VJKCk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUpO1xuICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9XG5cbiAgcHJpdmF0ZSByZXEoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICB9O1xuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICAvLyBUaXRsZSBDVEFcbiAgICB0aGlzLnJlcSgnYnRuLXN0YXJ0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnZGVjYWRlJyk7XG4gICAgICB0aGlzLnN0YXJ0UnVuKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIFRvcCBiYXIgY29udHJvbHNcbiAgICB0aGlzLnJlcSgnYnRuLWdsb3NzYXJ5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsTXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmVsTXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIFNvdW5kJztcbiAgICAgIHRoaXMuZWxNdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKG11dGVkKSk7XG4gICAgfSk7XG5cbiAgICAvLyBBZHZhbmNlIERlY2FkZSBDVEFcbiAgICB0aGlzLnJlcSgnYnRuLWFkdmFuY2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5hZHZhbmNlRGVjYWRlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCBXaXphcmQgYnV0dG9uc1xuICAgIHRoaXMucmVxKCdidG4tdHV0LXByZXYnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA+IDApIHtcbiAgICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgLT0gMTtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucmVxKCdidG4tdHV0LW5leHQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCdtaWxlc3RvbmUnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlcSgnYnRuLXR1dC1za2lwJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ29udGV4dHVhbCBDb25jZXB0IFBvcHVwIGJ1dHRvbnNcbiAgICB0aGlzLnJlcSgnYnRuLWNvbmNlcHQtb2snKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdElkID0gbnVsbDtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlcSgnYnRuLWNvbmNlcHQtZ2xvc3NhcnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIGNvbnN0IHBvcHVwID0gdGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWRcbiAgICAgICAgPyBDT05DRVBUX1BPUFVQU1t0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHRJZF1cbiAgICAgICAgOiB1bmRlZmluZWQ7XG4gICAgICB0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHRJZCA9IG51bGw7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeShwb3B1cD8uZ2xvc3NhcnlUZXJtSWQpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvc3NhcnkgY2xvc2VcbiAgICB0aGlzLnJlcSgnYnRuLWdsb3NzYXJ5LWNsb3NlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXRlLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5zdGF0ZS5nbG9zc2FyeUZvY3VzSWQgPSBudWxsO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIC8vIENlbnRlbmFyaWFuIENlbGVicmF0aW9uIFBsYXkgQWdhaW5cbiAgICB0aGlzLnJlcSgnYnRuLXBsYXktYWdhaW4nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdkZWNhZGUnKTtcbiAgICAgIHRoaXMuc3RhcnRSdW4odHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlcSgnYnRuLWNlbGVicmF0ZS1ndWlkZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoRXNjYXBlIGNsb3NlcyBtb2RhbHMsIFNwYWNlL0Fycm93LzEtNSB0b2dnbGUgY2FyZHMsIEVudGVyIGFkdmFuY2VzKVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuZ2xvc3NhcnlPcGVuIHx8IHRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdElkIHx8IHRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgICAgICB0aGlzLmNsb3NlTW9kYWxzKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRSdW4oZmFsc2UpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUuZ2xvc3NhcnlPcGVuIHx8IHRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdElkKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYWR2YW5jZURlY2FkZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIC8vIFF1aWNrLXNlbGVjdCBuZXh0IGF2YWlsYWJsZSB1bmxvY2tlZCBpbnRlcnZlbnRpb25cbiAgICAgICAgY29uc3QgdW5sb2NrZWQgPSBnZXRVbmxvY2tlZEludGVydmVudGlvbnModGhpcy5zdGF0ZS5kZWNhZGVJbmRleCk7XG4gICAgICAgIGNvbnN0IG5leHRQaWNrID0gdW5sb2NrZWQuZmluZChcbiAgICAgICAgICAoaXRlbSkgPT5cbiAgICAgICAgICAgICF0aGlzLnN0YXRlLnNlbGVjdGVkSWRzLmluY2x1ZGVzKGl0ZW0uaWQpICYmXG4gICAgICAgICAgICBpdGVtLmNvc3QgPD0gdGhpcy5zdGF0ZS5lbmVyZ3lSZW1haW5pbmdcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKG5leHRQaWNrKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMudG9nZ2xlSW50ZXJ2ZW50aW9uKG5leHRQaWNrLmlkKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZURlY2FkZSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgLy8gRGVzZWxlY3QgbGFzdCBjaG9zZW4gaW50ZXJ2ZW50aW9uXG4gICAgICAgIGlmICh0aGlzLnN0YXRlLnNlbGVjdGVkSWRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy50b2dnbGVJbnRlcnZlbnRpb24odGhpcy5zdGF0ZS5zZWxlY3RlZElkc1t0aGlzLnN0YXRlLnNlbGVjdGVkSWRzLmxlbmd0aCAtIDFdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzknKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHBhcnNlSW50KGUua2V5LCAxMCkgLSAxO1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IGdldFVubG9ja2VkSW50ZXJ2ZW50aW9ucyh0aGlzLnN0YXRlLmRlY2FkZUluZGV4KTtcbiAgICAgICAgaWYgKHVubG9ja2VkW2lkeF0pIHtcbiAgICAgICAgICB0aGlzLnRvZ2dsZUludGVydmVudGlvbih1bmxvY2tlZFtpZHhdLmlkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgc3RhcnRSdW4oc2tpcFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlID0gY3JlYXRlSW5pdGlhbFN0YXRlKHNraXBUdXRvcmlhbCk7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlckRlY2FkZVB1bHNlKCk7XG4gIH1cblxuICB0b2dnbGVJbnRlcnZlbnRpb24oaWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGNoYW5nZWQgPSB0b2dnbGVJbnRlcnZlbnRpb25TZWxlY3Rpb24odGhpcy5zdGF0ZSwgaWQpO1xuICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICBjb25zdCBpdGVtID0gSU5URVJWRU5USU9OUy5maW5kKCh4KSA9PiB4LmlkID09PSBpZCk7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zZWxlY3RlZElkcy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KGl0ZW0/LmNhdGVnb3J5ID09PSAnYmlvdGVjaCcgPyAnYmlvdGVjaCcgOiAncGlsbGFyJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3N0cmVzcycpO1xuICAgIH1cbiAgICByZXR1cm4gY2hhbmdlZDtcbiAgfVxuXG4gIGFkdmFuY2VEZWNhZGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IG91dGNvbWUgPSBjb21taXREZWNhZGUodGhpcy5zdGF0ZSk7XG4gICAgaWYgKCFvdXRjb21lKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5kZWNhZGVJbmRleCA+PSBERUNBREVTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjZWxlYnJhdGUnKTtcbiAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlckNlbGVicmF0aW9uQ29uZmV0dGkoKTtcbiAgICAgIHRoaXMucGVyc2lzdFJlY29yZHMoKTtcbiAgICB9IGVsc2UgaWYgKG91dGNvbWUuYmlvdGVjaFNpZGVFZmZlY3RzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnc3RyZXNzJyk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJEZWNhZGVQdWxzZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWQpIHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnbWlsZXN0b25lJyk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJEZWNhZGVQdWxzZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2RlY2FkZScpO1xuICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyRGVjYWRlUHVsc2UoKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UmVjb3JkcygpOiB2b2lkIHtcbiAgICB0aGlzLnJlY29yZHMucnVuc0NvbXBsZXRlZCArPSAxO1xuICAgIHRoaXMucmVjb3Jkcy5iZXN0QWN0aXZlWWVhcnMgPSBNYXRoLm1heChcbiAgICAgIHRoaXMucmVjb3Jkcy5iZXN0QWN0aXZlWWVhcnMsXG4gICAgICB0aGlzLnN0YXRlLmFjdGl2ZUhlYWx0aHNwYW5ZZWFyc1xuICAgICk7XG4gICAgdGhpcy5yZWNvcmRzLmJlc3RTcXVhcmVuZXNzID0gTWF0aC5tYXgoXG4gICAgICB0aGlzLnJlY29yZHMuYmVzdFNxdWFyZW5lc3MsXG4gICAgICB0aGlzLnN0YXRlLmN1cnZlU3F1YXJlbmVzc1xuICAgICk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2hlYWx0aHNwYW5fcmVjb3Jkc192MScsIHRoaXMucmVjb3JkcykuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgb3Blbkdsb3NzYXJ5KHRlcm1JZD86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuZ2xvc3NhcnlPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLmdsb3NzYXJ5Rm9jdXNJZCA9IHRlcm1JZCA/PyBudWxsO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBjbG9zZU1vZGFscygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWQgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5nbG9zc2FyeUZvY3VzSWQgPSBudWxsO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcblxuICAgIC8vIFNjcmVlbiB2aXNpYmlsaXR5XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5lbERhc2hib2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5lbENlbGVicmF0aW9uT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG5cbiAgICAvLyBVcGRhdGUgdGl0bGUgYmVzdCByZWNvcmQgY2hpcCBpZiBhdmFpbGFibGVcbiAgICBjb25zdCB0aXRsZUJlc3QgPSB0aGlzLnJlcSgndGl0bGUtYmVzdC1jaGlwJyk7XG4gICAgaWYgKHRoaXMucmVjb3Jkcy5ydW5zQ29tcGxldGVkID4gMCkge1xuICAgICAgdGl0bGVCZXN0LnRleHRDb250ZW50ID0gYFBlcnNvbmFsIEJlc3Q6ICR7dGhpcy5yZWNvcmRzLmJlc3RBY3RpdmVZZWFyc30gQWN0aXZlIFllYXJzIFx1MDBCNyAke3RoaXMucmVjb3Jkcy5iZXN0U3F1YXJlbmVzc30lIFNxdWFyZWRgO1xuICAgICAgdGl0bGVCZXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aXRsZUJlc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gQ3VycmVudCBkZWNhZGUgaW5mb1xuICAgIGNvbnN0IGRlY2FkZUlkeCA9IE1hdGgubWluKHMuZGVjYWRlSW5kZXgsIERFQ0FERVMubGVuZ3RoIC0gMSk7XG4gICAgY29uc3QgZGVjYWRlID0gREVDQURFU1tkZWNhZGVJZHhdO1xuXG4gICAgLy8gSGVhZGVyIEhVRFxuICAgIHRoaXMucmVxKCdodWQtYWdlLWJhZGdlJykudGV4dENvbnRlbnQgPVxuICAgICAgcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgPyAnQWdlIDEwMCBcdTAwQjcgQ2VudGVuYXJpYW4hJyA6IGBBZ2UgJHtzLmN1cnJlbnRBZ2V9IFx1MDBCNyAke2RlY2FkZS5hZ2VMYWJlbH1gO1xuICAgIHRoaXMucmVxKCdodWQtc3RhZ2UtdGl0bGUnKS50ZXh0Q29udGVudCA9XG4gICAgICBzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/ICdDZW50ZW5hcmlhbiBIb3Jpem9uJyA6IGRlY2FkZS5zdGFnZVRpdGxlO1xuICAgIHRoaXMucmVxKCdodWQtYWN0aXZlLXllYXJzJykudGV4dENvbnRlbnQgPSBgJHtzLmFjdGl2ZUhlYWx0aHNwYW5ZZWFyc30geXJzYDtcbiAgICB0aGlzLnJlcSgnaHVkLXNxdWFyZW5lc3MnKS50ZXh0Q29udGVudCA9IGAke3MuY3VydmVTcXVhcmVuZXNzfSVgO1xuXG4gICAgLy8gUG9ydHJhaXQgYXZhdGFyXG4gICAgY29uc3QgcG9ydHJhaXRJbWcgPSB0aGlzLnJlcSgnaHVkLXBvcnRyYWl0JykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgICBwb3J0cmFpdEltZy5zcmMgPSBgYXNzZXRzL3BvcnRyYWl0XyR7ZGVjYWRlLnBvcnRyYWl0SW5kZXh9LnBuZ2A7XG4gICAgcG9ydHJhaXRJbWcuYWx0ID0gYFByb3RhZ29uaXN0IGluICR7ZGVjYWRlLmFnZUxhYmVsfWA7XG5cbiAgICAvLyBFbmVyZ3kgcGlwc1xuICAgIGNvbnN0IGVuZXJneUVsID0gdGhpcy5yZXEoJ2h1ZC1lbmVyZ3ktcGlwcycpO1xuICAgIGNvbnN0IHBpcHM6IHN0cmluZ1tdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzLmVuZXJneU1heDsgaSsrKSB7XG4gICAgICBjb25zdCBmaWxsZWQgPSBpIDwgcy5lbmVyZ3lSZW1haW5pbmc7XG4gICAgICBwaXBzLnB1c2goYDxzcGFuIGNsYXNzPVwiZW5lcmd5LXBpcCAke2ZpbGxlZCA/ICdmaWxsZWQnIDogJ3VzZWQnfVwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjwvc3Bhbj5gKTtcbiAgICB9XG4gICAgZW5lcmd5RWwuaW5uZXJIVE1MID0gcGlwcy5qb2luKCcnKTtcbiAgICB0aGlzLnJlcSgnaHVkLWVuZXJneS10ZXh0JykudGV4dENvbnRlbnQgPSBgJHtzLmVuZXJneVJlbWFpbmluZ30vJHtzLmVuZXJneU1heH0gRW5lcmd5YDtcblxuICAgIC8vIFdhdmVmb3JtIHN0YXQgcGlsbHNcbiAgICBjb25zdCBwcmV2aWV3ID0gcHJldmlld05leHREZWNhZGUocyk7XG4gICAgdGhpcy5yZW5kZXJNZXRyaWNQaWxsKCdzdGF0LXZpdGFsaXR5JywgJ1ZpdGFsaXR5Jywgcy5tZXRyaWNzLnZpdGFsaXR5LCBwcmV2aWV3Py52aXRhbGl0eSk7XG4gICAgdGhpcy5yZW5kZXJNZXRyaWNQaWxsKCdzdGF0LWNvZ25pdGlvbicsICdDb2duaXRpb24nLCBzLm1ldHJpY3MuY29nbml0aW9uLCBwcmV2aWV3Py5jb2duaXRpb24pO1xuICAgIHRoaXMucmVuZGVyTWV0cmljUGlsbCgnc3RhdC1tb2JpbGl0eScsICdNb2JpbGl0eScsIHMubWV0cmljcy5tb2JpbGl0eSwgcHJldmlldz8ubW9iaWxpdHkpO1xuICAgIHRoaXMucmVuZGVyTWV0cmljUGlsbCgnc3RhdC1oZWFsdGhzcGFuJywgJ0hlYWx0aHNwYW4nLCBzLmhlYWx0aHNwYW4sIHByZXZpZXc/LmhlYWx0aHNwYW4pO1xuXG4gICAgLy8gRGVjYWRlIExpZmUgV29ya2Zsb3cgJiBTdHJlc3MgQ2FyZFxuICAgIHRoaXMucmVxKCd3b3JrZmxvdy10aXRsZScpLnRleHRDb250ZW50ID0gZGVjYWRlLndvcmtmbG93VGl0bGU7XG4gICAgdGhpcy5yZXEoJ3dvcmtmbG93LWRlc2MnKS50ZXh0Q29udGVudCA9IGRlY2FkZS53b3JrZmxvd0Rlc2M7XG4gICAgdGhpcy5yZXEoJ3N0cmVzcy10aXRsZScpLnRleHRDb250ZW50ID0gYFN0cmVzcyBFdmVudDogJHtkZWNhZGUuc3RyZXNzVGl0bGV9YDtcbiAgICB0aGlzLnJlcSgnc3RyZXNzLWRlc2MnKS50ZXh0Q29udGVudCA9IGRlY2FkZS5zdHJlc3NEZXNjO1xuXG4gICAgLy8gT3V0Y29tZSB0b2FzdCBiYW5uZXJcbiAgICBjb25zdCBvdXRjb21lQmFubmVyID0gdGhpcy5yZXEoJ291dGNvbWUtYmFubmVyJyk7XG4gICAgaWYgKHMubGFzdE91dGNvbWUgJiYgcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgb3V0Y29tZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIG91dGNvbWVCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsIHMubGFzdE91dGNvbWUuYmlvdGVjaFNpZGVFZmZlY3RzLmxlbmd0aCA+IDApO1xuICAgICAgdGhpcy5yZXEoJ291dGNvbWUtdGV4dCcpLnRleHRDb250ZW50ID0gcy5sYXN0T3V0Y29tZS5zdW1tYXJ5Tm90ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgb3V0Y29tZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBJbnRlcnZlbnRpb24gQ2FyZHMgKFByb3ZlbiBQaWxsYXJzICYgRXhwZXJpbWVudGFsIEJpb3RlY2gpXG4gICAgdGhpcy5yZW5kZXJJbnRlcnZlbnRpb25EZWNrKCk7XG5cbiAgICAvLyBBZHZhbmNlIGJ1dHRvbiBjb3B5XG4gICAgY29uc3QgYWR2YW5jZUJ0biA9IHRoaXMucmVxKCdidG4tYWR2YW5jZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIGlmIChzLmRlY2FkZUluZGV4ID09PSBERUNBREVTLmxlbmd0aCAtIDEpIHtcbiAgICAgIGFkdmFuY2VCdG4udGV4dENvbnRlbnQgPSAnUmVhY2ggQWdlIDEwMCEgXHUyMTkyJztcbiAgICB9IGVsc2Uge1xuICAgICAgYWR2YW5jZUJ0bi50ZXh0Q29udGVudCA9IGBBZHZhbmNlIHRvIEFnZSAke2RlY2FkZS5lbmRBZ2V9IFx1MjE5MmA7XG4gICAgfVxuXG4gICAgLy8gTW9kYWxzXG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbE1vZGFsKCk7XG4gICAgdGhpcy5yZW5kZXJDb25jZXB0TW9kYWwoKTtcbiAgICB0aGlzLnJlbmRlckdsb3NzYXJ5TW9kYWwoKTtcbiAgICBpZiAocy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyQ2VsZWJyYXRpb25TY3JlZW4oKTtcbiAgICB9XG5cbiAgICAvLyBLZWVwIHdpbmRvdy5nYW1lLnN0YXRlIGxpdmVcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gICAgaWYgKHMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1ldHJpY1BpbGwoXG4gICAgaWQ6IHN0cmluZyxcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGN1cnJlbnQ6IG51bWJlcixcbiAgICBuZXh0VmFsPzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gdGhpcy5yZXEoaWQpO1xuICAgIGxldCBkZWx0YUh0bWwgPSAnJztcbiAgICBpZiAobmV4dFZhbCAhPT0gdW5kZWZpbmVkICYmIHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IGRpZmYgPSBuZXh0VmFsIC0gY3VycmVudDtcbiAgICAgIGNvbnN0IHNpZ24gPSBkaWZmID4gMCA/ICcrJyA6ICcnO1xuICAgICAgY29uc3QgY2xzID0gZGlmZiA+IDAgPyAncG9zJyA6IGRpZmYgPCAwID8gJ25lZycgOiAnZmxhdCc7XG4gICAgICBkZWx0YUh0bWwgPSBgPHNwYW4gY2xhc3M9XCJtZXRyaWMtZGVsdGEgJHtjbHN9XCI+JHtzaWdufSR7ZGlmZn08L3NwYW4+YDtcbiAgICB9XG4gICAgZWwuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwibWV0cmljLWxhYmVsXCI+JHtsYWJlbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJtZXRyaWMtdmFsXCI+JHtjdXJyZW50fSR7ZGVsdGFIdG1sfTwvc3Bhbj5gO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJJbnRlcnZlbnRpb25EZWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHBpbGxhcnNDb250YWluZXIgPSB0aGlzLnJlcSgnZGVjay1waWxsYXJzJyk7XG4gICAgY29uc3QgYmlvdGVjaENvbnRhaW5lciA9IHRoaXMucmVxKCdkZWNrLWJpb3RlY2gnKTtcbiAgICBjb25zdCB1bmxvY2tlZCA9IGdldFVubG9ja2VkSW50ZXJ2ZW50aW9ucyh0aGlzLnN0YXRlLmRlY2FkZUluZGV4KTtcblxuICAgIGNvbnN0IHBpbGxhcnMgPSBJTlRFUlZFTlRJT05TLmZpbHRlcigoaSkgPT4gaS5jYXRlZ29yeSA9PT0gJ3BpbGxhcicpO1xuICAgIGNvbnN0IGJpb3RlY2hzID0gSU5URVJWRU5USU9OUy5maWx0ZXIoKGkpID0+IGkuY2F0ZWdvcnkgPT09ICdiaW90ZWNoJyk7XG5cbiAgICBwaWxsYXJzQ29udGFpbmVyLmlubmVySFRNTCA9IHBpbGxhcnNcbiAgICAgIC5tYXAoKGl0ZW0pID0+IHRoaXMuYnVpbGRDYXJkSHRtbChpdGVtLCB0cnVlKSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGJpb3RlY2hDb250YWluZXIuaW5uZXJIVE1MID0gYmlvdGVjaHNcbiAgICAgIC5tYXAoKGl0ZW0pID0+IHRoaXMuYnVpbGRDYXJkSHRtbChpdGVtLCB1bmxvY2tlZC5zb21lKCh1KSA9PiB1LmlkID09PSBpdGVtLmlkKSkpXG4gICAgICAuam9pbignJyk7XG5cbiAgICAvLyBXaXJlIGNsaWNrICYga2V5Ym9hcmQgaGFuZGxlcnMgZm9yIGNhcmRzICYgZ2xvc3NhcnkgXCI/XCIgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcuYWN0aW9uLWNhcmRbZGF0YS1pZF0nKS5mb3JFYWNoKChjYXJkKSA9PiB7XG4gICAgICBjb25zdCBhY3RpdmF0ZSA9IChlOiBFdmVudCkgPT4ge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudDtcbiAgICAgICAgaWYgKHRhcmdldC5jbG9zZXN0KCcuY2FyZC1oZWxwLWJ0bicpKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGlkID0gY2FyZC5kYXRhc2V0LmlkO1xuICAgICAgICBpZiAoaWQpIHRoaXMudG9nZ2xlSW50ZXJ2ZW50aW9uKGlkKTtcbiAgICAgIH07XG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgYWN0aXZhdGUpO1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgYWN0aXZhdGUoZSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5jYXJkLWhlbHAtYnRuW2RhdGEtdGVybV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgICAgY29uc3QgdGVybUlkID0gYnRuLmRhdGFzZXQudGVybTtcbiAgICAgICAgdGhpcy5vcGVuR2xvc3NhcnkodGVybUlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENhcmRIdG1sKGl0ZW06IEludGVydmVudGlvbiwgaXNVbmxvY2tlZDogYm9vbGVhbik6IHN0cmluZyB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLnN0YXRlLnNlbGVjdGVkSWRzLmluY2x1ZGVzKGl0ZW0uaWQpO1xuICAgIGNvbnN0IGNhbkFmZm9yZCA9IHNlbGVjdGVkIHx8IHRoaXMuc3RhdGUuZW5lcmd5UmVtYWluaW5nID49IGl0ZW0uY29zdDtcblxuICAgIGlmICghaXNVbmxvY2tlZCkge1xuICAgICAgY29uc3QgdW5sb2NrQWdlID0gREVDQURFU1tpdGVtLnVubG9ja0RlY2FkZUluZGV4XT8uYWdlTGFiZWwgPz8gJ0xhdGVyJztcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJhY3Rpb24tY2FyZCBsb2NrZWRcIiBhcmlhLWRpc2FibGVkPVwidHJ1ZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjYXJkLWljb25cIj5cdUQ4M0RcdUREMTI8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmQtdGl0bGVcIj4ke2l0ZW0uc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1jb3N0LXBpbGxcIj5VbmxvY2tzICR7dW5sb2NrQWdlfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImNhcmQtZGVzY1wiPiR7aXRlbS50YWdsaW5lfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGNvbnN0IGVmZlJpc2sgPSBjYWxjdWxhdGVFZmZlY3RpdmVCaW90ZWNoUmlzayhcbiAgICAgIHRoaXMuc3RhdGUsXG4gICAgICBpdGVtLFxuICAgICAgc2VsZWN0ZWQgPyB0aGlzLnN0YXRlLnNlbGVjdGVkSWRzIDogWy4uLnRoaXMuc3RhdGUuc2VsZWN0ZWRJZHMsIGl0ZW0uaWRdXG4gICAgKTtcbiAgICBjb25zdCByaXNrQmFkZ2UgPVxuICAgICAgaXRlbS5jYXRlZ29yeSA9PT0gJ2Jpb3RlY2gnXG4gICAgICAgID8gYDxzcGFuIGNsYXNzPVwicmlzay1waWxsICR7ZWZmUmlzayA8PSAwLjE0ID8gJ2xvdycgOiAnbWVkJ31cIj5SaXNrICR7TWF0aC5yb3VuZChlZmZSaXNrICogMTAwKX0lPC9zcGFuPmBcbiAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJzYWZlLXBpbGxcIj5Qcm92ZW4gXHUwMEI3IDAlIFJpc2s8L3NwYW4+YDtcblxuICAgIGNvbnN0IGhlbHBCdG4gPSBpdGVtLmdsb3NzYXJ5VGVybUlkXG4gICAgICA/IGA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImNhcmQtaGVscC1idG5cIiBkYXRhLXRlcm09XCIke2l0ZW0uZ2xvc3NhcnlUZXJtSWR9XCIgdGl0bGU9XCJQbGFpbi1sYW5ndWFnZSBkZWZpbml0aW9uXCIgYXJpYS1sYWJlbD1cIkV4cGxhaW4gJHtpdGVtLnNob3J0TmFtZX1cIj4/PC9idXR0b24+YFxuICAgICAgOiAnJztcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IHJvbGU9XCJidXR0b25cIiB0YWJpbmRleD1cIjBcIlxuICAgICAgICBjbGFzcz1cImFjdGlvbi1jYXJkICR7aXRlbS5jYXRlZ29yeX0gJHtzZWxlY3RlZCA/ICdzZWxlY3RlZCcgOiAnJ30gJHshY2FuQWZmb3JkID8gJ3VuYWZmb3JkYWJsZScgOiAnJ31cIlxuICAgICAgICBkYXRhLWlkPVwiJHtpdGVtLmlkfVwiXG4gICAgICAgIGFyaWEtcHJlc3NlZD1cIiR7c2VsZWN0ZWR9XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1pY29uXCI+JHtpdGVtLmljb259PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC10aXRsZVwiPiR7aXRlbS5zaG9ydE5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1jb3N0LXBpbGxcIj4ke2l0ZW0uY29zdH1cdTI2QTE8L3NwYW4+XG4gICAgICAgICAgJHtoZWxwQnRufVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJjYXJkLWRlc2NcIj4ke2l0ZW0udGFnbGluZX08L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWZvb3RlclwiPlxuICAgICAgICAgICR7cmlza0JhZGdlfVxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1ib251c1wiPiR7aXRlbS5zcGVjaWFsVGFnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbE1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNob3cgPSB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmU7XG4gICAgdGhpcy5lbFR1dG9yaWFsTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3cpO1xuICAgIGlmICghc2hvdykgcmV0dXJuO1xuXG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMuc3RhdGUudHV0b3JpYWxTdGVwXTtcbiAgICB0aGlzLnJlcSgndHV0LWJhZGdlJykudGV4dENvbnRlbnQgPSBzdGVwLmJhZGdlO1xuICAgIHRoaXMucmVxKCd0dXQtdGl0bGUnKS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy5yZXEoJ3R1dC1ib2R5JykudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgdGhpcy5yZXEoJ3R1dC10aXAnKS50ZXh0Q29udGVudCA9IHN0ZXAuaGlnaGxpZ2h0VGlwO1xuXG4gICAgY29uc3QgcHJldkJ0biA9IHRoaXMucmVxKCdidG4tdHV0LXByZXYnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5yZXEoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHByZXZCdG4uZGlzYWJsZWQgPSB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gMDtcbiAgICBuZXh0QnRuLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ1N0YXJ0IFBsYW5uaW5nISBcdTIxOTInIDogJ05leHQgXHUyMTkyJztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29uY2VwdE1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNob3cgPVxuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgIXRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUgJiZcbiAgICAgIEJvb2xlYW4odGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWQpO1xuICAgIHRoaXMuZWxDb25jZXB0TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3cpO1xuICAgIGlmICghc2hvdyB8fCAhdGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWQpIHJldHVybjtcblxuICAgIGNvbnN0IHBvcHVwID0gQ09OQ0VQVF9QT1BVUFNbdGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWRdO1xuICAgIGlmICghcG9wdXApIHJldHVybjtcbiAgICB0aGlzLnJlcSgnY29uY2VwdC1iYWRnZScpLnRleHRDb250ZW50ID0gcG9wdXAuYmFkZ2U7XG4gICAgdGhpcy5yZXEoJ2NvbmNlcHQtdGl0bGUnKS50ZXh0Q29udGVudCA9IHBvcHVwLnRpdGxlO1xuICAgIHRoaXMucmVxKCdjb25jZXB0LXN1bW1hcnknKS50ZXh0Q29udGVudCA9IHBvcHVwLnN1bW1hcnk7XG4gICAgdGhpcy5yZXEoJ2NvbmNlcHQtaG93JykudGV4dENvbnRlbnQgPSBwb3B1cC5ob3dJdFdvcmtzO1xuICAgIHRoaXMucmVxKCdjb25jZXB0LXJlYWwnKS50ZXh0Q29udGVudCA9IHBvcHVwLnJlYWxMaWZlTGluaztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2xvc3NhcnlNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzaG93ID0gdGhpcy5zdGF0ZS5nbG9zc2FyeU9wZW47XG4gICAgdGhpcy5lbEdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3cpO1xuICAgIGlmICghc2hvdykgcmV0dXJuO1xuXG4gICAgY29uc3QgbGlzdEVsID0gdGhpcy5yZXEoJ2dsb3NzYXJ5LWxpc3QnKTtcbiAgICBsaXN0RWwuaW5uZXJIVE1MID0gR0xPU1NBUllfVEVSTVMubWFwKCh0KSA9PiB7XG4gICAgICBjb25zdCBmb2N1c2VkID0gdGhpcy5zdGF0ZS5nbG9zc2FyeUZvY3VzSWQgPT09IHQuaWQ7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8YXJ0aWNsZSBjbGFzcz1cImdsb3NzYXJ5LWl0ZW0gJHtmb2N1c2VkID8gJ2ZvY3VzZWQnIDogJyd9XCIgaWQ9XCJnbG9zcy0ke3QuaWR9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW0taGVhZFwiPlxuICAgICAgICAgICAgPGg0PiR7dC50ZXJtfTwvaDQ+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdsb3NzYXJ5LWNhdFwiPiR7dC5jYXRlZ29yeX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke3QucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LXdoeVwiPjxzdHJvbmc+V2h5IGl0IG1hdHRlcnM6PC9zdHJvbmc+ICR7dC53aHlJdE1hdHRlcnN9PC9wPlxuICAgICAgICA8L2FydGljbGU+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgaWYgKHRoaXMuc3RhdGUuZ2xvc3NhcnlGb2N1c0lkKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgZ2xvc3MtJHt0aGlzLnN0YXRlLmdsb3NzYXJ5Rm9jdXNJZH1gKTtcbiAgICAgIHRhcmdldD8uc2Nyb2xsSW50b1ZpZXcoeyBiZWhhdmlvcjogJ3Ntb290aCcsIGJsb2NrOiAnY2VudGVyJyB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNlbGVicmF0aW9uU2NyZWVuKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIHRoaXMucmVxKCdjZWwtYXJjaGV0eXBlLXRpdGxlJykudGV4dENvbnRlbnQgPSBzLmFyY2hldHlwZS50aXRsZTtcbiAgICB0aGlzLnJlcSgnY2VsLWFyY2hldHlwZS1zdWInKS50ZXh0Q29udGVudCA9IHMuYXJjaGV0eXBlLnN1YnRpdGxlO1xuICAgIHRoaXMucmVxKCdjZWwtYWN0aXZlLXllYXJzJykudGV4dENvbnRlbnQgPSBgJHtzLmFjdGl2ZUhlYWx0aHNwYW5ZZWFyc30gLyA4MGA7XG4gICAgdGhpcy5yZXEoJ2NlbC1zcXVhcmVuZXNzJykudGV4dENvbnRlbnQgPSBgJHtzLmN1cnZlU3F1YXJlbmVzc30lYDtcbiAgICB0aGlzLnJlcSgnY2VsLWZpbmFsLWhzJykudGV4dENvbnRlbnQgPSBgJHtzLmhlYWx0aHNwYW59YDtcbiAgICB0aGlzLnJlcSgnY2VsLXBpbGxhcnMtYmlvdGVjaCcpLnRleHRDb250ZW50ID0gYCR7cy5waWxsYXJDb3VudH0gUGlsbGFycyBcdTAwQjcgJHtzLmJpb3RlY2hDb3VudH0gQmlvdGVjaGA7XG5cbiAgICBjb25zdCBiYWRnZXNFbCA9IHRoaXMucmVxKCdjZWwtYmFkZ2VzJyk7XG4gICAgYmFkZ2VzRWwuaW5uZXJIVE1MID0gcy5taWxlc3RvbmVzXG4gICAgICAubWFwKFxuICAgICAgICAobSkgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibWlsZXN0b25lLWNhcmRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbGVzdG9uZS1pY29uXCI+JHttLmljb259PC9zcGFuPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWlsZXN0b25lLXRpdGxlXCI+JHttLnRpdGxlfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1pbGVzdG9uZS1kZXNjXCI+JHttLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9ICh0czogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAuMDAxLCAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIuc3RlcChkdCk7XG4gICAgY29uc3QgcHJldmlldyA9IHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgPyBwcmV2aWV3TmV4dERlY2FkZSh0aGlzLnN0YXRlKSA6IG51bGw7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zdGF0ZSwgcHJldmlldyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zdGF0ZS5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zdGF0ZS5hY3RpdmVIZWFsdGhzcGFuWWVhcnMsXG4gICAgICBsaXZlczogdGhpcy5zdGF0ZS5lbmVyZ3lSZW1haW5pbmcsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgYWdlOiB0aGlzLnN0YXRlLmN1cnJlbnRBZ2UsXG4gICAgICAgIGRlY2FkZUluZGV4OiB0aGlzLnN0YXRlLmRlY2FkZUluZGV4LFxuICAgICAgICB2aXRhbGl0eTogdGhpcy5zdGF0ZS5tZXRyaWNzLnZpdGFsaXR5LFxuICAgICAgICBjb2duaXRpb246IHRoaXMuc3RhdGUubWV0cmljcy5jb2duaXRpb24sXG4gICAgICAgIG1vYmlsaXR5OiB0aGlzLnN0YXRlLm1ldHJpY3MubW9iaWxpdHksXG4gICAgICAgIGhlYWx0aHNwYW46IHRoaXMuc3RhdGUuaGVhbHRoc3BhbixcbiAgICAgICAgZW5lcmd5UmVtYWluaW5nOiB0aGlzLnN0YXRlLmVuZXJneVJlbWFpbmluZyxcbiAgICAgICAgYWN0aXZlSGVhbHRoc3BhblllYXJzOiB0aGlzLnN0YXRlLmFjdGl2ZUhlYWx0aHNwYW5ZZWFycyxcbiAgICAgICAgY3VydmVTcXVhcmVuZXNzOiB0aGlzLnN0YXRlLmN1cnZlU3F1YXJlbmVzcyxcbiAgICAgIH0sXG4gICAgICB0dXRvcmlhbEFjdGl2ZTogdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSxcbiAgICAgIGFjdGl2ZUNvbmNlcHRJZDogdGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnN0YXRlLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc3RhdGUuYWN0aXZlSGVhbHRoc3BhblllYXJzLFxuICAgICAgICBsaXZlczogdGhpcy5zdGF0ZS5lbmVyZ3lSZW1haW5pbmcsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIGFnZTogdGhpcy5zdGF0ZS5jdXJyZW50QWdlLFxuICAgICAgICAgIGRlY2FkZUluZGV4OiB0aGlzLnN0YXRlLmRlY2FkZUluZGV4LFxuICAgICAgICAgIHZpdGFsaXR5OiB0aGlzLnN0YXRlLm1ldHJpY3Mudml0YWxpdHksXG4gICAgICAgICAgY29nbml0aW9uOiB0aGlzLnN0YXRlLm1ldHJpY3MuY29nbml0aW9uLFxuICAgICAgICAgIG1vYmlsaXR5OiB0aGlzLnN0YXRlLm1ldHJpY3MubW9iaWxpdHksXG4gICAgICAgICAgaGVhbHRoc3BhbjogdGhpcy5zdGF0ZS5oZWFsdGhzcGFuLFxuICAgICAgICAgIGVuZXJneVJlbWFpbmluZzogdGhpcy5zdGF0ZS5lbmVyZ3lSZW1haW5pbmcsXG4gICAgICAgICAgYWN0aXZlSGVhbHRoc3BhblllYXJzOiB0aGlzLnN0YXRlLmFjdGl2ZUhlYWx0aHNwYW5ZZWFycyxcbiAgICAgICAgICBjdXJ2ZVNxdWFyZW5lc3M6IHRoaXMuc3RhdGUuY3VydmVTcXVhcmVuZXNzLFxuICAgICAgICB9LFxuICAgICAgICB0dXRvcmlhbEFjdGl2ZTogdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSxcbiAgICAgICAgYWN0aXZlQ29uY2VwdElkOiB0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHRJZCxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0UnVuOiAoc2tpcFR1dG9yaWFsID0gdHJ1ZSkgPT4gdGhpcy5zdGFydFJ1bihza2lwVHV0b3JpYWwpLFxuICAgICAgdG9nZ2xlSW50ZXJ2ZW50aW9uOiAoaWQ6IHN0cmluZykgPT4gdGhpcy50b2dnbGVJbnRlcnZlbnRpb24oaWQpLFxuICAgICAgYWR2YW5jZURlY2FkZTogKCkgPT4gdGhpcy5hZHZhbmNlRGVjYWRlKCksXG4gICAgICBvcGVuR2xvc3Nhcnk6ICh0ZXJtSWQ/OiBzdHJpbmcpID0+IHRoaXMub3Blbkdsb3NzYXJ5KHRlcm1JZCksXG4gICAgICBjbG9zZU1vZGFsczogKCkgPT4gdGhpcy5jbG9zZU1vZGFscygpLFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgYXBwID0gbmV3IEhlYWx0aHNwYW5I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QUVPLE1BQU0saUJBQWlDO0FBQUEsSUFDNUM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUNFO0FBQUEsTUFDRixjQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUNFO0FBQUEsTUFDRixjQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUNFO0FBQUEsTUFDRixjQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUNFO0FBQUEsTUFDRixjQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUNFO0FBQUEsTUFDRixjQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUNFO0FBQUEsTUFDRixjQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUNFO0FBQUEsTUFDRixjQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUNFO0FBQUEsTUFDRixjQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUNFO0FBQUEsTUFDRixjQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNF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
