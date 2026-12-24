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

  // src/sim/content.ts
  var NATION_PROFILES = [
    {
      id: "savanna",
      name: "Savanna Republic",
      subtitle: "Stage 1 \u2014 Full 4-Stage Journey",
      difficulty: "Guided",
      startYear: 1950,
      startStage: 1,
      initialPopulationM: 42,
      globalScaleFactor: 0.098,
      // Peaks and levels off near ~10.1B global equivalent
      initialFertility: 6.1,
      initialLifeExpectancy: 48,
      initialHealthIndex: 22,
      initialEduIndex: 18,
      initialPensionIndex: 45,
      initialEconIndex: 24,
      initialBudget: { healthcare: 30, education: 25, pensions: 15, economy: 30 },
      cohortShape: "triangle",
      description: "Start in 1950 with ~6 kids per family and a classic wide-base triangle. Guide the full transition all the way to Stage 4 stability!"
    },
    {
      id: "monsoon",
      name: "Monsoon Delta",
      subtitle: "Stage 2 \u2014 Youth Boom Challenge",
      difficulty: "Balanced",
      startYear: 1975,
      startStage: 2,
      initialPopulationM: 96,
      globalScaleFactor: 0.068,
      // Climbs through youth boom and peaks near ~10.2B
      initialFertility: 4.9,
      initialLifeExpectancy: 61,
      initialHealthIndex: 52,
      initialEduIndex: 34,
      initialPensionIndex: 42,
      initialEconIndex: 38,
      initialBudget: { healthcare: 26, education: 34, pensions: 12, economy: 28 },
      cohortShape: "youth_boom",
      description: "Child survival has jumped! A massive wave of young students is filling classrooms. Balance school funding to unlock the Demographic Dividend."
    },
    {
      id: "harbor",
      name: "Northern Harbor",
      subtitle: "Stage 3 \u2014 Aging Crunch Challenge",
      difficulty: "Challenge",
      startYear: 2005,
      startStage: 3,
      initialPopulationM: 68,
      globalScaleFactor: 0.132,
      // Stabilizes right around ~10.0B global equivalent
      initialFertility: 2.5,
      initialLifeExpectancy: 74,
      initialHealthIndex: 76,
      initialEduIndex: 72,
      initialPensionIndex: 54,
      initialEconIndex: 66,
      initialBudget: { healthcare: 24, education: 24, pensions: 26, economy: 26 },
      cohortShape: "maturing",
      description: "Families now average ~2.5 kids and seniors are living much longer. Prepare pensions and healthcare before the aging crunch arrives!"
    }
  ];
  var TUTORIAL_STEPS = [
    {
      step: 1,
      title: "Welcome, Global Demographer!",
      body: "Look at the Population Pyramid on the left. Each bar shows an age group: Youth (0\u201314) in amber, Working Adults (15\u201364) in teal, and Seniors (65+) in indigo. Right now it is a wide triangle \u2014 your mission is to guide it smoothly into a stable Stage 4 rectangle!",
      highlight: "pyramid"
    },
    {
      step: 2,
      title: "Steer With Your National Budget",
      body: "Use the 4 budget sliders to invest in Healthcare (saves children & extends life), Education (empowers women & lowers family size from ~6 to ~2 kids), Pensions (supports seniors), and Economy (funds your budget). Press Play or Step +10 Years to watch time flow!",
      highlight: "controls"
    },
    {
      step: 3,
      title: "Handle Squeezes & Stabilize at ~10 Billion",
      body: "Big youth booms can strain schools, and aging societies can squeeze pensions. Use Prioritize Core Schools, Catch-Up Grants, and Intensive Student Support to stay on track. Reach Stage 4 and hold steady for 10 years to prove why global population peaks near 10 billion!",
      highlight: "toolkit"
    }
  ];
  var WIZARD_EVENTS = {
    stage_2: {
      id: "stage_2",
      badge: "STAGE 2 REACHED",
      title: "Early Expanding: The Youth Boom!",
      summary: "Great work on Healthcare! Better medicine, vaccines, and clean water mean far more children survive to adulthood. Because families still have ~4\u20135 kids at first, the bottom of your pyramid grows wide and tall.",
      keyTakeaway: "Population grows fastest in Stage 2\u2014not because people have MORE kids, but because more children survive and live longer!",
      actionTip: "Boost Education & Women\u2019s Empowerment now so classrooms keep up with the Youth Boom and families can choose smaller sizes.",
      accent: "amber"
    },
    stage_3: {
      id: "stage_3",
      badge: "STAGE 3 REACHED",
      title: "Late Expanding: The Demographic Dividend!",
      summary: "As women\u2019s education and family planning rise, average family size is falling rapidly toward ~2 kids! Meanwhile, that earlier Youth Boom has grown into a huge, educated Working-Age (15\u201364) generation.",
      keyTakeaway: 'When most citizens are working-age adults with fewer dependents, nations enjoy a "Demographic Dividend"\u2014a golden window of rapid economic growth!',
      actionTip: "Keep Education strong, invest in Economy for jobs, and start building up Senior Pensions before this large workforce retires.",
      accent: "teal"
    },
    stage_4: {
      id: "stage_4",
      badge: "STAGE 4 REACHED",
      title: "Low Stationary: Replacement Fertility (~2.1) & Aging Society",
      summary: 'Your nation has reached ~2 kids per family ("Replacement Fertility")! Notice how your pyramid has transformed from a triangle into a steady rectangle, and the S-curve is leveling off instead of growing forever.',
      keyTakeaway: "Every region on Earth follows this 4-stage transition\u2014which is why global population is projected to peak and level off around 10 billion!",
      actionTip: "Keep Pensions & Healthcare well-funded for your growing 65+ cohort and hold steady for 10 years to complete the Stabilization Milestone!",
      accent: "indigo"
    },
    school_squeeze: {
      id: "school_squeeze",
      badge: "BUDGET SQUEEZE",
      title: "Youth Boom School Strain!",
      summary: "So many children are entering school age at once that classrooms and teachers are stretched thin. If Education falls behind, literacy slows down and the transition stalls.",
      keyTakeaway: "During a Youth Boom, smart demographers protect core school resources instead of cutting education.",
      actionTip: 'Try toggling "Prioritize Core Schools" or activating "Intensive Student Support" / "Catch-Up Grants" to recover momentum!',
      accent: "coral"
    },
    pension_squeeze: {
      id: "pension_squeeze",
      badge: "AGING CRUNCH",
      title: "Senior Pension Crunch!",
      summary: "More citizens are living happily past 65, while fewer young workers enter the job market each year. Your Senior Dependency Ratio is climbing and pension funds are under pressure.",
      keyTakeaway: "An aging society is a sign of success (longer lives!), but it requires shifting budget share toward Senior Pensions and Healthcare.",
      actionTip: "Shift more budget into Senior Pensions & Care and use a Catch-Up Grant if your reserve runs low.",
      accent: "indigo"
    }
  };
  var GLOSSARY_TOOLTIPS = {
    pyramid: {
      title: "Population Pyramid",
      text: "A snapshot of a nation\u2019s ages! Wide bottom = lots of kids (fast growth). Rectangular shape = balanced ages (stable population)."
    },
    scurve: {
      title: "The S-Curve & 10B Peak",
      text: 'Population doesn\u2019t grow forever. It curves up during Stage 2\u20133, then flattens into an "S" shape in Stage 4\u2014leveling off globally around ~10 billion.'
    },
    fertility: {
      title: "Fertility Rate (Kids / Family)",
      text: 'The average number of children per woman. At ~2.1 kids ("Replacement Rate"), each generation simply replaces itself and population stabilizes.'
    },
    vital_rates: {
      title: "Birth & Death Rates",
      text: "Measured per 1,000 people each year. Population grows when Births are higher than Deaths, and stabilizes when both become low and equal."
    },
    healthcare: {
      title: "Healthcare & Child Survival",
      text: "Funds vaccines, clinics, and clean water. Cuts child mortality fast (Stage 1 \u2192 2) and raises life expectancy for all ages."
    },
    education: {
      title: "Education & Women\u2019s Empowerment",
      text: "Funds schools, girls\u2019 education, and family planning. The #1 driver that shifts family size from ~6 kids down to ~2 kids (Stage 2 \u2192 3 \u2192 4)."
    },
    pensions: {
      title: "Senior Pensions & Care",
      text: "Supports retired citizens aged 65+. Essential in Stage 3\u20134 as people live longer and the pyramid becomes a rectangle."
    },
    economy: {
      title: "Economy & Infrastructure",
      text: "Builds jobs, transit, and clean energy. Turns a large Working-Age cohort (15\u201364) into stronger tax revenue and higher fiscal reserves."
    },
    core_schools: {
      title: "Prioritize Core Schools",
      text: "Focuses school funding on essential classrooms & literacy during tight budgets\u2014cutting School Strain by 35% with minimal side effects."
    },
    catch_up: {
      title: "Catch-Up Grants",
      text: "Targeted emergency investment that rapidly boosts Healthcare & Education momentum and relieves national strain."
    },
    student_support: {
      title: "Intensive Student Support",
      text: "Tutoring, scholarships, and teacher coaching that accelerates literacy, cuts School Strain, and boosts future workforce readiness."
    },
    dependency: {
      title: "Dependency Ratio",
      text: "How many Youth (0\u201314) or Seniors (65+) rely on every 100 Working-Age adults (15\u201364). Helps governments plan schools and pensions!"
    },
    dividend: {
      title: "Demographic Dividend",
      text: "A boost to economic growth when a large, educated Working-Age generation outnumbers dependents during Stage 3."
    },
    solvency: {
      title: "Pension Sustainability Forecast",
      text: "Estimates how many years current pension funding and working-age tax payers can comfortably support the 65+ cohort."
    }
  };

  // src/sim/demographics.ts
  var COHORT_LABELS = [
    "0\u20134",
    "5\u20139",
    "10\u201314",
    "15\u201319",
    "20\u201324",
    "25\u201329",
    "30\u201334",
    "35\u201339",
    "40\u201344",
    "45\u201349",
    "50\u201354",
    "55\u201359",
    "60\u201364",
    "65\u201369",
    "70\u201374",
    "75\u201379",
    "80\u201384",
    "85+"
  ];
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function buildInitialCohorts(profile) {
    const weights = [];
    for (let i = 0; i < 18; i++) {
      let w = 1;
      if (profile.cohortShape === "triangle") {
        w = Math.pow(0.81, i) * (i === 0 ? 1.16 : 1);
      } else if (profile.cohortShape === "youth_boom") {
        w = Math.pow(0.86, i) * (i <= 3 ? 1.18 : 1);
      } else {
        w = i < 3 ? 0.72 + i * 0.06 : i < 11 ? 1 - (i - 3) * 0.035 : Math.pow(0.84, i - 10) * 0.72;
      }
      weights.push(w);
    }
    const sumW = weights.reduce((a, b) => a + b, 0);
    return COHORT_LABELS.map((label, i) => {
      const total = weights[i] / sumW * profile.initialPopulationM;
      const femaleShare = i < 10 ? 0.495 : 0.505 + (i - 10) * 8e-3;
      const group = i < 3 ? "youth" : i < 13 ? "working" : "senior";
      return {
        label,
        ageStart: i * 5,
        male: total * (1 - femaleShare),
        female: total * femaleShare,
        group
      };
    });
  }
  var DemographicSimulation = class {
    profile;
    cohorts = [];
    budget = { healthcare: 25, education: 25, pensions: 25, economy: 25 };
    policy = {
      coreSchoolsActive: false,
      catchUpCooldownYears: 0,
      studentSupportCooldownYears: 0,
      catchUpActiveYears: 0,
      studentSupportActiveYears: 0
    };
    history = [];
    triggeredWizards = /* @__PURE__ */ new Set();
    pendingWizard = null;
    metrics;
    yearFloat = 1950;
    lastRecordedYear = 1950;
    healthIndex = 22;
    eduIndex = 18;
    pensionIndex = 45;
    econIndex = 24;
    fiscalReserve = 68;
    stability = 82;
    fertilityRate = 6.1;
    lifeExpectancy = 48;
    birthRate = 43;
    deathRate = 25;
    growthRatePct = 1.8;
    annualBalance = 0.5;
    schoolStrain = 10;
    pensionStrain = 8;
    stage = 1;
    stage4StableYears = 0;
    peakGlobalEquivB = 2.6;
    workforceReadiness = 25;
    score = 0;
    simTimeAccum = 0;
    constructor(profileId = "savanna") {
      this.profile = NATION_PROFILES.find((p) => p.id === profileId) ?? NATION_PROFILES[0];
      this.metrics = this.createEmptyMetrics();
      this.reset(this.profile.id);
    }
    createEmptyMetrics() {
      return {
        year: 1950,
        stage: 1,
        stageName: "Stage 1: High Stationary",
        pyramidShapeName: "Wide Triangle",
        populationM: 42,
        globalEquivB: 2.6,
        peakGlobalEquivB: 2.6,
        birthRate: 43,
        deathRate: 25,
        growthRatePct: 1.8,
        fertilityRate: 6.1,
        lifeExpectancy: 48,
        youthPct: 44,
        workingPct: 52,
        seniorPct: 4,
        youthDependencyRatio: 84,
        seniorDependencyRatio: 8,
        workersPerSenior: 12,
        healthIndex: 22,
        eduIndex: 18,
        pensionIndex: 45,
        econIndex: 24,
        fiscalReserve: 68,
        annualBalance: 0.5,
        schoolStrain: 10,
        pensionStrain: 8,
        stability: 82,
        stage4StableYears: 0,
        score: 0,
        pensionSolvencyYears: 30,
        workforceReadiness: 25
      };
    }
    reset(profileId) {
      if (profileId) {
        this.profile = NATION_PROFILES.find((p) => p.id === profileId) ?? NATION_PROFILES[0];
      }
      this.cohorts = buildInitialCohorts(this.profile);
      this.budget = { ...this.profile.initialBudget };
      this.policy = {
        coreSchoolsActive: false,
        catchUpCooldownYears: 0,
        studentSupportCooldownYears: 0,
        catchUpActiveYears: 0,
        studentSupportActiveYears: 0
      };
      this.yearFloat = this.profile.startYear;
      this.lastRecordedYear = this.profile.startYear;
      this.healthIndex = this.profile.initialHealthIndex;
      this.eduIndex = this.profile.initialEduIndex;
      this.pensionIndex = this.profile.initialPensionIndex;
      this.econIndex = this.profile.initialEconIndex;
      this.fiscalReserve = 68;
      this.stability = 84;
      this.fertilityRate = this.profile.initialFertility;
      this.lifeExpectancy = this.profile.initialLifeExpectancy;
      this.stage = this.profile.startStage;
      this.stage4StableYears = 0;
      this.schoolStrain = this.profile.startStage === 2 ? 32 : 10;
      this.pensionStrain = this.profile.startStage === 3 ? 28 : 8;
      this.workforceReadiness = clamp(this.eduIndex * 0.9 + 10, 15, 98);
      this.score = 0;
      this.simTimeAccum = 0;
      this.triggeredWizards.clear();
      if (this.profile.startStage >= 2) this.triggeredWizards.add("stage_2");
      if (this.profile.startStage >= 3) this.triggeredWizards.add("stage_3");
      this.pendingWizard = null;
      const pop = this.totalPopulationM();
      this.peakGlobalEquivB = pop * this.profile.globalScaleFactor;
      this.birthRate = this.computeInitialBirthRate();
      this.deathRate = this.computeInitialDeathRate();
      this.growthRatePct = (this.birthRate - this.deathRate) / 10;
      this.history = [
        {
          year: this.profile.startYear,
          populationM: pop,
          globalEquivB: pop * this.profile.globalScaleFactor,
          birthRate: this.birthRate,
          deathRate: this.deathRate,
          fertilityRate: this.fertilityRate,
          stage: this.stage
        }
      ];
      this.syncMetrics();
    }
    computeInitialBirthRate() {
      return clamp(this.fertilityRate * 7.2, 8, 50);
    }
    computeInitialDeathRate() {
      return clamp(34 - this.healthIndex * 0.28, 7, 32);
    }
    totalPopulationM() {
      let sum = 0;
      for (const c of this.cohorts) sum += c.male + c.female;
      return sum;
    }
    /**
     * Adjust one budget slider to targetVal (5..70) and proportionally rebalance the other three
     * so the total always sums cleanly to 100%.
     */
    setBudgetKey(key, targetVal) {
      const clamped = clamp(Math.round(targetVal), 5, 70);
      const others = ["healthcare", "education", "pensions", "economy"].filter((k) => k !== key);
      const remainingTarget = 100 - clamped;
      const currentOthersSum = others.reduce((acc, k) => acc + this.budget[k], 0);
      this.budget[key] = clamped;
      if (currentOthersSum <= 0) {
        const each = Math.floor(remainingTarget / 3);
        others.forEach((k, idx) => {
          this.budget[k] = idx === 2 ? remainingTarget - each * 2 : each;
        });
        return;
      }
      let assigned = 0;
      others.forEach((k, idx) => {
        if (idx === others.length - 1) {
          this.budget[k] = clamp(remainingTarget - assigned, 5, 85);
        } else {
          const share = Math.max(5, Math.round(this.budget[k] / currentOthersSum * remainingTarget));
          this.budget[k] = share;
          assigned += share;
        }
      });
      const total = this.budget.healthcare + this.budget.education + this.budget.pensions + this.budget.economy;
      if (total !== 100) {
        const diff = 100 - total;
        this.budget[others[0]] = clamp(this.budget[others[0]] + diff, 5, 85);
      }
    }
    setBudgetPartial(partial) {
      const keys = Object.keys(partial);
      for (const k of keys) {
        const val = partial[k];
        if (typeof val === "number") this.setBudgetKey(k, val);
      }
    }
    toggleCoreSchools() {
      this.policy.coreSchoolsActive = !this.policy.coreSchoolsActive;
      this.syncMetrics();
      return this.policy.coreSchoolsActive;
    }
    activateCatchUpGrants() {
      if (this.policy.catchUpCooldownYears > 0) return false;
      this.policy.catchUpCooldownYears = 10;
      this.policy.catchUpActiveYears = 5;
      this.healthIndex = clamp(this.healthIndex + 6.5, 0, 100);
      this.eduIndex = clamp(this.eduIndex + 7.5, 0, 100);
      this.pensionIndex = clamp(this.pensionIndex + 5, 0, 100);
      this.schoolStrain = clamp(this.schoolStrain - 18, 0, 100);
      this.pensionStrain = clamp(this.pensionStrain - 16, 0, 100);
      this.stability = clamp(this.stability + 8, 0, 100);
      this.fiscalReserve = clamp(this.fiscalReserve - 10, 5, 100);
      this.syncMetrics();
      return true;
    }
    activateStudentSupport() {
      if (this.policy.studentSupportCooldownYears > 0) return false;
      this.policy.studentSupportCooldownYears = 8;
      this.policy.studentSupportActiveYears = 6;
      this.eduIndex = clamp(this.eduIndex + 6, 0, 100);
      this.schoolStrain = clamp(this.schoolStrain - 24, 0, 100);
      this.workforceReadiness = clamp(this.workforceReadiness + 12, 0, 100);
      this.stability = clamp(this.stability + 5, 0, 100);
      this.syncMetrics();
      return true;
    }
    /**
     * Advance the simulation by dtYears (typically 0.05..0.25 years per frame, or 10 years for a decade step).
     * Returns any newly triggered milestone status: 'victory' | 'gameover' | null.
     */
    stepYears(dtYears, allowWizards = true) {
      const subSteps = Math.max(1, Math.ceil(dtYears / 0.5));
      const h = dtYears / subSteps;
      for (let s = 0; s < subSteps; s++) {
        this.stepSingle(h, allowWizards);
        const outcome = this.checkOutcome();
        if (outcome) return outcome;
      }
      return null;
    }
    stepSingle(dt, allowWizards) {
      this.yearFloat += dt;
      this.simTimeAccum += dt;
      this.policy.catchUpCooldownYears = Math.max(0, this.policy.catchUpCooldownYears - dt);
      this.policy.studentSupportCooldownYears = Math.max(0, this.policy.studentSupportCooldownYears - dt);
      this.policy.catchUpActiveYears = Math.max(0, this.policy.catchUpActiveYears - dt);
      this.policy.studentSupportActiveYears = Math.max(0, this.policy.studentSupportActiveYears - dt);
      let youthPop = 0;
      let workingPop = 0;
      let seniorPop = 0;
      for (const c of this.cohorts) {
        const t = c.male + c.female;
        if (c.group === "youth") youthPop += t;
        else if (c.group === "working") workingPop += t;
        else seniorPop += t;
      }
      const totalPop = Math.max(1, youthPop + workingPop + seniorPop);
      const youthShare = youthPop / totalPop;
      const workingShare = workingPop / totalPop;
      const seniorShare = seniorPop / totalPop;
      const fiscalMultiplier = 0.72 + this.econIndex / 100 * 0.42 + this.fiscalReserve / 100 * 0.16;
      const grantBoost = this.policy.catchUpActiveYears > 0 ? 1.25 : 1;
      const studentBoost = this.policy.studentSupportActiveYears > 0 ? 1.32 : 1;
      const healthTarget = clamp(this.budget.healthcare * 3.1 * fiscalMultiplier * grantBoost, 15, 98);
      this.healthIndex += (healthTarget - this.healthIndex) * 0.085 * dt;
      const youthDemand = 0.65 + youthShare * 1.45;
      const coreSchoolRelief = this.policy.coreSchoolsActive ? 0.74 : 1;
      const effectiveEduBudget = this.budget.education * fiscalMultiplier * grantBoost * studentBoost / (youthDemand * coreSchoolRelief);
      const eduTarget = clamp(effectiveEduBudget * 3.05, 12, 98);
      this.eduIndex += (eduTarget - this.eduIndex) * 0.075 * dt;
      const seniorDemand = 0.48 + seniorShare * 3.2;
      const effectivePensionBudget = this.budget.pensions * fiscalMultiplier * grantBoost / seniorDemand;
      const pensionTarget = clamp(effectivePensionBudget * 3.25, 10, 98);
      this.pensionIndex += (pensionTarget - this.pensionIndex) * 0.09 * dt;
      const dividendBonus = workingShare > 0.58 ? 1 + (workingShare - 0.58) * 1.8 : 1;
      const coreSchoolEconPenalty = this.policy.coreSchoolsActive ? 0.96 : 1;
      const econTarget = clamp(
        this.budget.economy * 2.9 * dividendBonus * (0.75 + this.workforceReadiness / 260) * coreSchoolEconPenalty,
        15,
        98
      );
      this.econIndex += (econTarget - this.econIndex) * 0.07 * dt;
      const readyTarget = clamp(this.eduIndex * 0.85 + this.healthIndex * 0.18 + (this.policy.studentSupportActiveYears > 0 ? 10 : 0), 15, 99);
      this.workforceReadiness += (readyTarget - this.workforceReadiness) * 0.09 * dt;
      const schoolGap = Math.max(0, youthShare * 92 - this.budget.education * (this.policy.coreSchoolsActive ? 1.38 : 1) * studentBoost);
      const targetSchoolStrain = clamp(schoolGap * 2.5 - (this.eduIndex > 65 ? 10 : 0), 0, 95);
      this.schoolStrain += (targetSchoolStrain - this.schoolStrain) * 0.16 * dt;
      const pensionGap = Math.max(0, seniorShare * 155 - this.budget.pensions * 1.12 * grantBoost);
      const targetPensionStrain = clamp(pensionGap * 2.6 - (this.pensionIndex > 68 ? 12 : 0), 0, 95);
      this.pensionStrain += (targetPensionStrain - this.pensionStrain) * 0.16 * dt;
      const taxRevenue = workingShare * 48 + this.econIndex * 0.34;
      const socialCost = youthShare * 24 + seniorShare * 46 + (this.schoolStrain + this.pensionStrain) * 0.12;
      this.annualBalance = clamp((taxRevenue - socialCost) * 0.22, -6, 6);
      this.fiscalReserve = clamp(this.fiscalReserve + this.annualBalance * dt * 0.85, 0, 100);
      const strainPenalty = (this.schoolStrain > 55 ? (this.schoolStrain - 55) * 0.09 : 0) + (this.pensionStrain > 55 ? (this.pensionStrain - 55) * 0.1 : 0) + (this.fiscalReserve < 15 ? (15 - this.fiscalReserve) * 0.14 : 0);
      const healthRecovery = (this.healthIndex + this.eduIndex + this.pensionIndex) / 300;
      this.stability = clamp(this.stability + (healthRecovery * 2.6 - strainPenalty) * dt, 0, 100);
      const targetLifeExp = clamp(46 + this.healthIndex * 0.39, 45, 85);
      this.lifeExpectancy += (targetLifeExp - this.lifeExpectancy) * 0.09 * dt;
      const transitionProgress = clamp((this.eduIndex * 0.68 + this.healthIndex * 0.32 - 14) / 68, 0, 1);
      const strainDrag = this.schoolStrain > 65 ? 0.45 : 0;
      const targetFertility = clamp(6.15 - transitionProgress * 4.18 + strainDrag, 1.82, 6.4);
      this.fertilityRate += (targetFertility - this.fertilityRate) * 0.11 * dt;
      const agingRate = dt / 5;
      const childMortPerYear = clamp(0.032 - this.healthIndex / 100 * 0.0308, 1e-3, 0.035);
      const adultMortBase = clamp(0.011 - this.healthIndex / 100 * 92e-4, 1e-3, 0.014);
      const seniorMortBase = clamp(0.078 - (this.lifeExpectancy - 48) * 145e-5, 0.022, 0.09);
      let fertileWomen = 0;
      for (let i = 3; i <= 8; i++) {
        fertileWomen += this.cohorts[i].female;
      }
      const annualBirths = fertileWomen * (this.fertilityRate / 30) * dt;
      let totalDeaths = 0;
      const nextMale = new Array(18).fill(0);
      const nextFemale = new Array(18).fill(0);
      for (let i = 0; i < 18; i++) {
        const c = this.cohorts[i];
        let mortRate = adultMortBase;
        if (i === 0) mortRate = childMortPerYear;
        else if (i < 3) mortRate = childMortPerYear * 0.3;
        else if (i >= 13) mortRate = seniorMortBase * (1 + (i - 13) * 0.42);
        else if (i >= 10) mortRate = adultMortBase * (1.4 + (i - 10) * 0.45);
        const maleSurv = Math.max(0, 1 - mortRate * 1.06 * dt);
        const femaleSurv = Math.max(0, 1 - mortRate * 0.94 * dt);
        const mAfterDeath = c.male * maleSurv;
        const fAfterDeath = c.female * femaleSurv;
        totalDeaths += c.male - mAfterDeath + (c.female - fAfterDeath);
        if (i < 17) {
          const mAgeOut = mAfterDeath * agingRate;
          const fAgeOut = fAfterDeath * agingRate;
          nextMale[i] += mAfterDeath - mAgeOut;
          nextFemale[i] += fAfterDeath - fAgeOut;
          nextMale[i + 1] += mAgeOut;
          nextFemale[i + 1] += fAgeOut;
        } else {
          nextMale[i] += mAfterDeath * Math.max(0, 1 - 0.16 * dt);
          nextFemale[i] += fAfterDeath * Math.max(0, 1 - 0.13 * dt);
        }
      }
      nextMale[0] += annualBirths * 0.508;
      nextFemale[0] += annualBirths * 0.492;
      for (let i = 0; i < 18; i++) {
        this.cohorts[i].male = Math.max(0.01, nextMale[i]);
        this.cohorts[i].female = Math.max(0.01, nextFemale[i]);
      }
      const newPop = this.totalPopulationM();
      this.birthRate = clamp(annualBirths / dt / Math.max(1, totalPop) * 1e3, 6, 52);
      this.deathRate = clamp(totalDeaths / dt / Math.max(1, totalPop) * 1e3, 5, 36);
      this.growthRatePct = (this.birthRate - this.deathRate) / 10;
      const prevStage = this.stage;
      if (this.stage === 1 && (this.deathRate < 17.5 || this.healthIndex >= 46)) {
        this.stage = 2;
      }
      if (this.stage === 2 && (this.fertilityRate <= 3.65 || this.eduIndex >= 54)) {
        this.stage = 3;
      }
      if (this.stage === 3 && this.fertilityRate <= 2.38 && this.deathRate <= 13.5) {
        this.stage = 4;
      }
      if (this.stage === 4) {
        const isBalanced = this.fertilityRate <= 2.38 && this.growthRatePct >= -0.6 && this.growthRatePct <= 0.75 && this.stability >= 45 && this.pensionStrain <= 65;
        if (isBalanced) {
          this.stage4StableYears += dt;
        } else {
          this.stage4StableYears = Math.max(0, this.stage4StableYears - dt * 0.35);
        }
      }
      const globalB = newPop * this.profile.globalScaleFactor;
      if (globalB > this.peakGlobalEquivB) this.peakGlobalEquivB = globalB;
      this.score = Math.round(
        (this.stage - 1) * 250 + this.stage4StableYears * 35 + (this.healthIndex + this.eduIndex + this.pensionIndex + this.stability) * 1.5
      );
      const intYear = Math.floor(this.yearFloat);
      if (intYear > this.lastRecordedYear) {
        this.lastRecordedYear = intYear;
        this.history.push({
          year: intYear,
          populationM: newPop,
          globalEquivB: globalB,
          birthRate: this.birthRate,
          deathRate: this.deathRate,
          fertilityRate: this.fertilityRate,
          stage: this.stage
        });
        if (this.history.length > 220) {
          this.history.shift();
        }
      }
      if (allowWizards && !this.pendingWizard) {
        if (this.stage === 2 && prevStage === 1 && !this.triggeredWizards.has("stage_2")) {
          this.triggeredWizards.add("stage_2");
          this.pendingWizard = WIZARD_EVENTS.stage_2;
        } else if (this.stage === 3 && prevStage === 2 && !this.triggeredWizards.has("stage_3")) {
          this.triggeredWizards.add("stage_3");
          this.pendingWizard = WIZARD_EVENTS.stage_3;
        } else if (this.stage === 4 && prevStage === 3 && !this.triggeredWizards.has("stage_4")) {
          this.triggeredWizards.add("stage_4");
          this.pendingWizard = WIZARD_EVENTS.stage_4;
        } else if (this.schoolStrain >= 58 && !this.triggeredWizards.has("school_squeeze")) {
          this.triggeredWizards.add("school_squeeze");
          this.pendingWizard = WIZARD_EVENTS.school_squeeze;
        } else if (this.pensionStrain >= 54 && !this.triggeredWizards.has("pension_squeeze")) {
          this.triggeredWizards.add("pension_squeeze");
          this.pendingWizard = WIZARD_EVENTS.pension_squeeze;
        }
      }
      this.syncMetrics();
    }
    checkOutcome() {
      if (this.stage === 4 && this.stage4StableYears >= 10) {
        return "victory";
      }
      if (this.stability <= 0) {
        return "gameover";
      }
      return null;
    }
    syncMetrics() {
      let youthPop = 0;
      let workingPop = 0;
      let seniorPop = 0;
      for (const c of this.cohorts) {
        const t = c.male + c.female;
        if (c.group === "youth") youthPop += t;
        else if (c.group === "working") workingPop += t;
        else seniorPop += t;
      }
      const total = Math.max(1, youthPop + workingPop + seniorPop);
      const youthPct = youthPop / total * 100;
      const workingPct = workingPop / total * 100;
      const seniorPct = seniorPop / total * 100;
      const stageNames = {
        1: "Stage 1: High Stationary",
        2: "Stage 2: Youth Boom",
        3: "Stage 3: Demographic Dividend",
        4: "Stage 4: Stabilized Society"
      };
      const shapeNames = {
        1: "Wide Triangle",
        2: "Steep Pyramid",
        3: "Narrowing Beehive",
        4: "Stable Rectangle"
      };
      const workersPerSenior = seniorPop > 0.01 ? workingPop / seniorPop : 20;
      const solvency = clamp(
        Math.round(8 + this.pensionIndex / 100 * 26 + this.fiscalReserve / 100 * 12 - this.pensionStrain * 0.28),
        2,
        45
      );
      this.metrics = {
        year: Math.floor(this.yearFloat),
        stage: this.stage,
        stageName: stageNames[this.stage],
        pyramidShapeName: shapeNames[this.stage],
        populationM: total,
        globalEquivB: total * this.profile.globalScaleFactor,
        peakGlobalEquivB: this.peakGlobalEquivB,
        birthRate: this.birthRate,
        deathRate: this.deathRate,
        growthRatePct: this.growthRatePct,
        fertilityRate: this.fertilityRate,
        lifeExpectancy: this.lifeExpectancy,
        youthPct,
        workingPct,
        seniorPct,
        youthDependencyRatio: Math.round(youthPop / Math.max(0.1, workingPop) * 100),
        seniorDependencyRatio: Math.round(seniorPop / Math.max(0.1, workingPop) * 100),
        workersPerSenior: Number(workersPerSenior.toFixed(1)),
        healthIndex: Math.round(this.healthIndex),
        eduIndex: Math.round(this.eduIndex),
        pensionIndex: Math.round(this.pensionIndex),
        econIndex: Math.round(this.econIndex),
        fiscalReserve: Math.round(this.fiscalReserve),
        annualBalance: Number(this.annualBalance.toFixed(1)),
        schoolStrain: Math.round(this.schoolStrain),
        pensionStrain: Math.round(this.pensionStrain),
        stability: Math.round(this.stability),
        stage4StableYears: Number(this.stage4StableYears.toFixed(1)),
        score: this.score,
        pensionSolvencyYears: solvency,
        workforceReadiness: Math.round(this.workforceReadiness)
      };
    }
  };

  // src/render/pyramidCanvas.ts
  var PyramidRenderer = class {
    canvas;
    ctx;
    displayMale = new Array(18).fill(0);
    displayFemale = new Array(18).fill(0);
    initialized = false;
    sparkles = [];
    width = 400;
    height = 340;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for pyramid canvas");
      this.ctx = ctx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    triggerCelebration(color = "#0D9488") {
      for (let i = 0; i < 22; i++) {
        const angle = Math.PI * 2 * i / 22 + Math.random() * 0.3;
        const speed = 45 + Math.random() * 90;
        this.sparkles.push({
          x: this.width * 0.48,
          y: this.height * 0.5,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.45,
          color,
          size: 3 + Math.random() * 4
        });
      }
    }
    render(cohorts, metrics, dtSec) {
      if (this.width < 10 || this.height < 10) this.resize();
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      let totalPop = 0;
      for (const c of cohorts) totalPop += c.male + c.female;
      totalPop = Math.max(0.01, totalPop);
      const lerpFactor = this.initialized ? Math.min(1, dtSec * 8) : 1;
      let maxHalfPct = 0.065;
      for (let i = 0; i < 18; i++) {
        const mPct = cohorts[i].male / totalPop;
        const fPct = cohorts[i].female / totalPop;
        this.displayMale[i] += (mPct - this.displayMale[i]) * lerpFactor;
        this.displayFemale[i] += (fPct - this.displayFemale[i]) * lerpFactor;
        maxHalfPct = Math.max(maxHalfPct, this.displayMale[i], this.displayFemale[i]);
      }
      this.initialized = true;
      const scaleMax = Math.max(0.088, maxHalfPct * 1.12);
      const compact = w < 340;
      const padTop = 26;
      const padBottom = 26;
      const padLeft = compact ? 10 : 14;
      const padRight = compact ? 10 : 14;
      const centerGap = compact ? 36 : 46;
      const plotH = Math.max(80, h - padTop - padBottom);
      const centerX = (w - padLeft - padRight) / 2 + padLeft;
      const halfMaxW = Math.max(36, (w - padLeft - padRight - centerGap) / 2);
      ctx.save();
      ctx.strokeStyle = "rgba(100, 116, 139, 0.14)";
      ctx.lineWidth = 1;
      ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
      ctx.fillStyle = "#64748B";
      ctx.textAlign = "center";
      const ticks = [0.02, 0.04, 0.06, 0.08];
      for (const t of ticks) {
        if (t > scaleMax * 0.98) continue;
        const dx = t / scaleMax * halfMaxW;
        const lx = centerX - centerGap / 2 - dx;
        const rx = centerX + centerGap / 2 + dx;
        ctx.beginPath();
        ctx.moveTo(lx, padTop);
        ctx.lineTo(lx, h - padBottom);
        ctx.moveTo(rx, padTop);
        ctx.lineTo(rx, h - padBottom);
        ctx.stroke();
        const label = `${Math.round(t * 100)}%`;
        ctx.fillText(label, lx, h - 8);
        ctx.fillText(label, rx, h - 8);
      }
      ctx.font = `700 ${compact ? 10 : 11}px "VarelaRound", sans-serif`;
      ctx.fillStyle = "#475569";
      ctx.textAlign = "right";
      ctx.fillText("MALE", centerX - centerGap / 2 - 8, 15);
      ctx.textAlign = "left";
      ctx.fillText("FEMALE", centerX + centerGap / 2 + 8, 15);
      ctx.textAlign = "center";
      ctx.fillStyle = "#64748B";
      ctx.fillText("AGE", centerX, 15);
      ctx.restore();
      const rowH = plotH / 18;
      const barGap = Math.max(1.5, rowH * 0.16);
      const barH = Math.max(3, rowH - barGap);
      for (let i = 0; i < 18; i++) {
        const c = cohorts[i];
        const y = h - padBottom - (i + 1) * rowH + barGap / 2;
        const mW = Math.max(2, this.displayMale[i] / scaleMax * halfMaxW);
        const fW = Math.max(2, this.displayFemale[i] / scaleMax * halfMaxW);
        let maleColor = "#0D9488";
        let femaleColor = "#14B8A6";
        if (c.group === "youth") {
          maleColor = "#D97706";
          femaleColor = "#F59E0B";
        } else if (c.group === "senior") {
          maleColor = "#4F46E5";
          femaleColor = "#6366F1";
        }
        const leftStart = centerX - centerGap / 2 - mW;
        this.drawRoundedBar(ctx, leftStart, y, mW, barH, 3, maleColor);
        const rightStart = centerX + centerGap / 2;
        this.drawRoundedBar(ctx, rightStart, y, fW, barH, 3, femaleColor);
        const showLabel = rowH >= 13 || i % 2 === 0 || i === 17;
        if (showLabel) {
          ctx.fillStyle = c.group === "youth" ? "#B45309" : c.group === "senior" ? "#4338CA" : "#334155";
          ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(c.label, centerX, y + barH / 2 + 0.5);
        }
      }
      const youthDivY = h - padBottom - 3 * rowH;
      const seniorDivY = h - padBottom - 13 * rowH;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, youthDivY);
      ctx.lineTo(w - padRight, youthDivY);
      ctx.moveTo(padLeft, seniorDivY);
      ctx.lineTo(w - padRight, seniorDivY);
      ctx.stroke();
      ctx.restore();
      if (!compact) {
        this.drawZoneTag(ctx, padLeft + 2, h - padBottom - 1.5 * rowH, `Youth ${Math.round(metrics.youthPct)}%`, "#B45309", "rgba(254, 243, 199, 0.88)");
        this.drawZoneTag(ctx, padLeft + 2, h - padBottom - 8 * rowH, `Work ${Math.round(metrics.workingPct)}%`, "#0F766E", "rgba(204, 251, 241, 0.88)");
        this.drawZoneTag(ctx, padLeft + 2, h - padBottom - 15.5 * rowH, `65+ ${Math.round(metrics.seniorPct)}%`, "#4338CA", "rgba(224, 231, 255, 0.88)");
      }
      if (this.sparkles.length > 0) {
        for (let i = this.sparkles.length - 1; i >= 0; i--) {
          const sp = this.sparkles[i];
          sp.life += dtSec;
          if (sp.life >= sp.maxLife) {
            this.sparkles.splice(i, 1);
            continue;
          }
          sp.x += sp.vx * dtSec;
          sp.y += sp.vy * dtSec;
          sp.vy += 120 * dtSec;
          const alpha = 1 - sp.life / sp.maxLife;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * (0.6 + 0.4 * alpha), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
    drawRoundedBar(ctx, x, y, w, h, r, color) {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
      ctx.fill();
    }
    drawZoneTag(ctx, x, y, text, fg, bg) {
      ctx.save();
      ctx.font = '700 10px "VarelaRound", sans-serif';
      const tw = ctx.measureText(text).width;
      const pw = tw + 10;
      const ph = 18;
      const ty = y - ph / 2;
      this.drawRoundedBar(ctx, x, ty, pw, ph, 5, bg);
      ctx.fillStyle = fg;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x + 5, y + 0.5);
      ctx.restore();
    }
  };

  // src/render/chartsCanvas.ts
  var ChartsRenderer = class {
    canvas;
    ctx;
    width = 420;
    height = 300;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for charts canvas");
      this.ctx = ctx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    render(history, metrics) {
      if (this.width < 10 || this.height < 10) this.resize();
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      const gap = 14;
      const topH = Math.floor((h - gap) * 0.52);
      const botY = topH + gap;
      const botH = h - botY;
      this.drawSCurvePanel(ctx, 0, 0, w, topH, history, metrics);
      this.drawVitalRatesPanel(ctx, 0, botY, w, botH, history, metrics);
    }
    drawSCurvePanel(ctx, x, y, w, h, history, metrics) {
      const padL = 42;
      const padR = 14;
      const padT = 22;
      const padB = 20;
      const pw = Math.max(40, w - padL - padR);
      const ph = Math.max(30, h - padT - padB);
      ctx.save();
      ctx.font = '700 11px "VarelaRound", sans-serif';
      ctx.fillStyle = "#0F172A";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("Global Equivalent S-Curve (Billions)", x + 4, y + 3);
      ctx.font = '700 11px "SpaceMono", monospace';
      ctx.fillStyle = "#0D9488";
      ctx.textAlign = "right";
      ctx.fillText(`${metrics.globalEquivB.toFixed(1)}B`, x + w - 4, y + 3);
      let maxB = 11.5;
      for (const pt of history) maxB = Math.max(maxB, pt.globalEquivB * 1.12);
      const minYear = history[0]?.year ?? 1950;
      const maxYear = Math.max(minYear + 60, history[history.length - 1]?.year ?? minYear + 60);
      const xOf = (yr) => x + padL + (yr - minYear) / Math.max(1, maxYear - minYear) * pw;
      const yOf = (valB) => y + padT + ph - valB / maxB * ph;
      ctx.fillStyle = "rgba(248, 250, 252, 0.75)";
      ctx.fillRect(x + padL, y + padT, pw, ph);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 1;
      ctx.font = '700 9px "SpaceMono", monospace';
      ctx.fillStyle = "#64748B";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const v of [0, 5, 10]) {
        const py = yOf(v);
        ctx.beginPath();
        ctx.moveTo(x + padL, py);
        ctx.lineTo(x + padL + pw, py);
        ctx.stroke();
        ctx.fillText(`${v}B`, x + padL - 6, py);
      }
      const y10 = yOf(10);
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = "rgba(99, 102, 241, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + padL, y10);
      ctx.lineTo(x + padL + pw, y10);
      ctx.stroke();
      ctx.fillStyle = "#4F46E5";
      ctx.font = '700 9px "VarelaRound", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText("~10B Global Stabilization Peak", x + padL + 6, y10 - 2);
      ctx.restore();
      if (history.length >= 2) {
        const grad = ctx.createLinearGradient(0, y + padT, 0, y + padT + ph);
        grad.addColorStop(0, "rgba(13, 148, 136, 0.28)");
        grad.addColorStop(1, "rgba(13, 148, 136, 0.02)");
        ctx.beginPath();
        ctx.moveTo(xOf(history[0].year), y + padT + ph);
        for (const pt of history) {
          ctx.lineTo(xOf(pt.year), yOf(pt.globalEquivB));
        }
        ctx.lineTo(xOf(history[history.length - 1].year), y + padT + ph);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.beginPath();
        history.forEach((pt, idx) => {
          const px = xOf(pt.year);
          const py = yOf(pt.globalEquivB);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = "#0D9488";
        ctx.lineWidth = 2.5;
        ctx.lineJoin = "round";
        ctx.stroke();
      }
      const last = history[history.length - 1];
      if (last) {
        const lx = xOf(last.year);
        const ly = yOf(last.globalEquivB);
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(lx, ly, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0D9488";
        ctx.beginPath();
        ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#64748B";
      ctx.font = '700 9px "SpaceMono", monospace';
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(String(minYear), x + padL, y + padT + ph + 4);
      ctx.textAlign = "right";
      ctx.fillText(String(maxYear), x + padL + pw, y + padT + ph + 4);
      ctx.restore();
    }
    drawVitalRatesPanel(ctx, x, y, w, h, history, metrics) {
      const padL = 42;
      const padR = 14;
      const padT = 22;
      const padB = 20;
      const pw = Math.max(40, w - padL - padR);
      const ph = Math.max(30, h - padT - padB);
      ctx.save();
      ctx.font = `700 ${w < 290 ? 10 : 11}px "VarelaRound", sans-serif`;
      ctx.fillStyle = "#0F172A";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(w < 300 ? "Vital Rates" : "Birth vs. Death Rates (per 1,000)", x + 4, y + 3);
      ctx.font = `700 ${w < 290 ? 9 : 10}px "VarelaRound", sans-serif`;
      ctx.textAlign = "right";
      ctx.fillStyle = "#475569";
      ctx.fillText(`\u25CF Deaths ${metrics.deathRate.toFixed(0)}`, x + w - 4, y + 3);
      ctx.fillStyle = "#E07A5F";
      ctx.fillText(`\u25CF Births ${metrics.birthRate.toFixed(0)}`, x + w - (w < 290 ? 68 : 82), y + 3);
      const minYear = history[0]?.year ?? 1950;
      const maxYear = Math.max(minYear + 60, history[history.length - 1]?.year ?? minYear + 60);
      const maxRate = 50;
      const xOf = (yr) => x + padL + (yr - minYear) / Math.max(1, maxYear - minYear) * pw;
      const yOf = (r) => y + padT + ph - Math.min(maxRate, Math.max(0, r)) / maxRate * ph;
      ctx.fillStyle = "rgba(248, 250, 252, 0.75)";
      ctx.fillRect(x + padL, y + padT, pw, ph);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 1;
      ctx.font = '700 9px "SpaceMono", monospace';
      ctx.fillStyle = "#64748B";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const v of [10, 25, 40]) {
        const py = yOf(v);
        ctx.beginPath();
        ctx.moveTo(x + padL, py);
        ctx.lineTo(x + padL + pw, py);
        ctx.stroke();
        ctx.fillText(String(v), x + padL - 6, py);
      }
      if (history.length >= 2) {
        ctx.beginPath();
        history.forEach((pt, idx) => {
          const px = xOf(pt.year);
          const py = yOf(pt.birthRate);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        for (let i = history.length - 1; i >= 0; i--) {
          ctx.lineTo(xOf(history[i].year), yOf(history[i].deathRate));
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(224, 122, 95, 0.14)";
        ctx.fill();
        ctx.beginPath();
        history.forEach((pt, idx) => {
          const px = xOf(pt.year);
          const py = yOf(pt.birthRate);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = "#E07A5F";
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.beginPath();
        history.forEach((pt, idx) => {
          const px = xOf(pt.year);
          const py = yOf(pt.deathRate);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.fillStyle = "#64748B";
      ctx.font = '700 9px "SpaceMono", monospace';
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(String(minYear), x + padL, y + padT + ph + 4);
      ctx.textAlign = "right";
      ctx.fillText(String(maxYear), x + padL + pw, y + padT + ph + 4);
      ctx.restore();
    }
  };

  // src/main.ts
  var audio = createAudio({
    bgmVolume: 0.24,
    sfxVolume: 0.65,
    muteStorageKey: "btp_muted",
    defaultSfxMinGapMs: 65
  });
  var BalanceThePyramidApp = class {
    sim;
    pyramidRenderer;
    chartsRenderer;
    screen = "title";
    selectedNationId = "savanna";
    paused = true;
    speed = 1;
    // 1x, 2x, 4x
    tutorialIndex = -1;
    tutorialSeen = false;
    activeWizard = null;
    audioLoaded = false;
    audioUnlocked = false;
    lastRafMs = 0;
    titlePreviewClock = 0;
    toastTimer = 0;
    prevStage = 1;
    // DOM elements
    el = {
      appShell: document.getElementById("app"),
      tutorialBar: document.getElementById("tutorial-bar"),
      tutBadge: document.getElementById("tut-badge"),
      tutTitle: document.getElementById("tut-title"),
      tutBody: document.getElementById("tut-body"),
      tutSkip: document.getElementById("tut-skip"),
      tutNext: document.getElementById("tut-next"),
      hudNation: document.getElementById("hud-nation"),
      hudStagePill: document.getElementById("hud-stage-pill"),
      kpiFertility: document.getElementById("kpi-fertility"),
      kpiGlobal: document.getElementById("kpi-global"),
      kpiStability: document.getElementById("kpi-stability"),
      kpiYear: document.getElementById("kpi-year"),
      btnPlayPause: document.getElementById("btn-play-pause"),
      btnStepDecade: document.getElementById("btn-step-decade"),
      btnHelp: document.getElementById("btn-help"),
      btnMute: document.getElementById("btn-mute"),
      pyramidShapeBadge: document.getElementById("pyramid-shape-badge"),
      legYouth: document.getElementById("leg-youth"),
      legWorking: document.getElementById("leg-working"),
      legSenior: document.getElementById("leg-senior"),
      growthBadge: document.getElementById("growth-badge"),
      stage4GoalBadge: document.getElementById("stage4-goal-badge"),
      toolLife: document.getElementById("tool-life"),
      toolLifeSub: document.getElementById("tool-life-sub"),
      tileDependency: document.getElementById("tile-dependency"),
      toolYouthDep: document.getElementById("tool-youth-dep"),
      toolYouthSub: document.getElementById("tool-youth-sub"),
      tileDividend: document.getElementById("tile-dividend"),
      toolWorkforce: document.getElementById("tool-workforce"),
      toolWorkforceSub: document.getElementById("tool-workforce-sub"),
      tileSolvency: document.getElementById("tile-solvency"),
      toolSolvency: document.getElementById("tool-solvency"),
      toolSolvencySub: document.getElementById("tool-solvency-sub"),
      stage4ProgressWrap: document.getElementById("stage4-progress-wrap"),
      stage4YearsText: document.getElementById("stage4-years-text"),
      stage4ProgressFill: document.getElementById("stage4-progress-fill"),
      valReserve: document.getElementById("val-reserve"),
      valSchoolStrain: document.getElementById("val-school-strain"),
      barSchoolStrain: document.getElementById("bar-school-strain"),
      valPensionStrain: document.getElementById("val-pension-strain"),
      barPensionStrain: document.getElementById("bar-pension-strain"),
      btnCoreSchools: document.getElementById("btn-core-schools"),
      statusCoreSchools: document.getElementById("status-core-schools"),
      btnCatchUp: document.getElementById("btn-catch-up"),
      statusCatchUp: document.getElementById("status-catch-up"),
      btnStudentSupport: document.getElementById("btn-student-support"),
      statusStudentSupport: document.getElementById("status-student-support"),
      titleOverlay: document.getElementById("title-overlay"),
      nationCards: document.getElementById("nation-cards"),
      startBtn: document.getElementById("start-btn"),
      wizardOverlay: document.getElementById("wizard-overlay"),
      wizardBadge: document.getElementById("wizard-badge"),
      wizardTitle: document.getElementById("wizard-title"),
      wizardBody: document.getElementById("wizard-body"),
      wizardCallout: document.getElementById("wizard-callout"),
      wizardTakeaway: document.getElementById("wizard-takeaway"),
      wizardTip: document.getElementById("wizard-tip"),
      wizardSkip: document.getElementById("wizard-skip"),
      wizardNext: document.getElementById("wizard-next"),
      endOverlay: document.getElementById("end-overlay"),
      endBadge: document.getElementById("end-badge"),
      endTitle: document.getElementById("end-title"),
      endDesc: document.getElementById("end-desc"),
      endStats: document.getElementById("end-stats"),
      btnReplay: document.getElementById("btn-replay"),
      btnChooseNation: document.getElementById("btn-choose-nation"),
      tooltipPopover: document.getElementById("tooltip-popover"),
      tooltipTitle: document.getElementById("tooltip-title"),
      tooltipText: document.getElementById("tooltip-text"),
      toastBanner: document.getElementById("toast-banner"),
      panelPyramid: document.getElementById("panel-pyramid"),
      panelControls: document.getElementById("panel-controls"),
      panelToolkit: document.getElementById("panel-toolkit")
    };
    sliders;
    constructor() {
      this.sim = new DemographicSimulation(this.selectedNationId);
      const pyramidCanvas = document.getElementById("pyramid-canvas");
      const chartsCanvas = document.getElementById("charts-canvas");
      this.pyramidRenderer = new PyramidRenderer(pyramidCanvas);
      this.chartsRenderer = new ChartsRenderer(chartsCanvas);
      this.sliders = {
        healthcare: document.getElementById("slider-healthcare"),
        education: document.getElementById("slider-education"),
        pensions: document.getElementById("slider-pensions"),
        economy: document.getElementById("slider-economy")
      };
      this.buildNationCards();
      this.bindEvents();
      this.registerWindowHandle();
      this.updateMuteIcon();
      this.el.appShell.classList.add("modal-active");
      this.resizeAll();
      this.syncUI();
      document.fonts?.ready?.then(() => {
        this.resizeAll();
        this.pyramidRenderer.render(this.sim.cohorts, this.sim.metrics, 0.016);
        this.chartsRenderer.render(this.sim.history, this.sim.metrics);
      });
      requestAnimationFrame((ms) => this.loop(ms));
    }
    async ensureAudio() {
      if (!this.audioUnlocked) {
        this.audioUnlocked = true;
        await audio.unlock();
      }
      if (!this.audioLoaded) {
        this.audioLoaded = true;
        await audio.load({
          bgm: "assets/audio/bgm_ambient.mp3",
          click: "assets/audio/sfx_click.wav",
          slider: "assets/audio/sfx_slider.wav",
          stage_up: "assets/audio/sfx_stage_up.wav",
          grant: "assets/audio/sfx_grant.wav",
          alert: "assets/audio/sfx_alert.wav",
          victory: "assets/audio/sfx_victory.wav"
        });
        if (!audio.isMuted()) {
          audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
        }
      }
    }
    playSfx(name) {
      if (!this.audioLoaded || audio.isMuted()) return;
      audio.playSfx(name);
    }
    buildNationCards() {
      this.el.nationCards.innerHTML = "";
      for (const profile of NATION_PROFILES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `nation-card${profile.id === this.selectedNationId ? " selected" : ""}`;
        btn.dataset.nation = profile.id;
        btn.innerHTML = `
        <div class="nation-card-top">
          <h3>${profile.name}</h3>
          <span class="diff-tag">${profile.difficulty}</span>
        </div>
        <div class="nation-sub">${profile.subtitle}</div>
        <p class="nation-desc">${profile.description}</p>
      `;
        btn.addEventListener("click", () => {
          this.ensureAudio();
          this.playSfx("click");
          this.selectedNationId = profile.id;
          this.sim.reset(profile.id);
          this.prevStage = this.sim.metrics.stage;
          this.el.nationCards.querySelectorAll(".nation-card").forEach((c) => {
            c.classList.toggle("selected", c.dataset.nation === profile.id);
          });
          this.syncUI();
        });
        this.el.nationCards.appendChild(btn);
      }
    }
    bindEvents() {
      window.addEventListener("resize", () => this.resizeAll());
      this.el.startBtn.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("stage_up");
        this.startGame(this.selectedNationId);
      });
      this.el.btnPlayPause.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("click");
        this.togglePause();
      });
      document.querySelectorAll(".speed-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.ensureAudio();
          this.playSfx("click");
          const spd = Number(btn.dataset.speed || 1);
          this.setSpeed(spd);
        });
      });
      this.el.btnStepDecade.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("click");
        this.stepDecade();
      });
      this.el.btnHelp.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("click");
        if (this.screen === "playing") {
          this.openTutorial(0);
        }
      });
      this.el.btnMute.addEventListener("click", () => {
        this.ensureAudio();
        audio.toggleMute();
        this.updateMuteIcon();
        if (!audio.isMuted() && this.audioLoaded) {
          audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 400 });
        }
      });
      ["healthcare", "education", "pensions", "economy"].forEach((key) => {
        this.sliders[key].addEventListener("input", () => {
          this.ensureAudio();
          this.playSfx("slider");
          this.sim.setBudgetKey(key, Number(this.sliders[key].value));
          this.syncBudgetSliders();
          this.syncWindowState();
        });
      });
      document.querySelectorAll(".nudge-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.ensureAudio();
          this.playSfx("slider");
          const el = btn;
          const key = el.dataset.nudge;
          const delta = Number(el.dataset.delta || 0);
          this.sim.setBudgetKey(key, this.sim.budget[key] + delta);
          this.syncBudgetSliders();
          this.syncWindowState();
        });
      });
      this.el.btnCoreSchools.addEventListener("click", () => {
        this.ensureAudio();
        const active = this.sim.toggleCoreSchools();
        this.playSfx("grant");
        this.showToast(active ? "Core Schools prioritized! School strain reduced." : "Core Schools returned to standard mode.");
        this.syncUI();
      });
      this.el.btnCatchUp.addEventListener("click", () => {
        this.ensureAudio();
        if (this.sim.activateCatchUpGrants()) {
          this.playSfx("grant");
          this.pyramidRenderer.triggerCelebration("#F59E0B");
          this.showToast("Catch-Up Grants deployed! Momentum boosted.");
          this.syncUI();
        }
      });
      this.el.btnStudentSupport.addEventListener("click", () => {
        this.ensureAudio();
        if (this.sim.activateStudentSupport()) {
          this.playSfx("grant");
          this.pyramidRenderer.triggerCelebration("#0D9488");
          this.showToast("Intensive Student Support active! Literacy surging.");
          this.syncUI();
        }
      });
      this.el.tutNext.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("click");
        this.advanceWizard();
      });
      this.el.tutSkip.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("click");
        this.closeWizard();
      });
      this.el.wizardNext.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("click");
        this.advanceWizard();
      });
      this.el.wizardSkip.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("click");
        this.closeWizard();
      });
      this.el.btnReplay.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("click");
        this.el.endOverlay.classList.add("hidden");
        this.startGame(this.selectedNationId);
      });
      this.el.btnChooseNation.addEventListener("click", () => {
        this.ensureAudio();
        this.playSfx("click");
        this.el.endOverlay.classList.add("hidden");
        this.screen = "title";
        this.paused = true;
        this.el.titleOverlay.classList.remove("hidden");
        this.el.appShell.classList.add("modal-active");
        this.syncWindowState();
      });
      document.querySelectorAll("[data-tooltip]").forEach((el) => {
        const target = el;
        const key = target.dataset.tooltip || "";
        const entry = GLOSSARY_TOOLTIPS[key];
        if (!entry) return;
        if (target.classList.contains("tip-btn")) {
          target.addEventListener("mouseenter", () => this.showTooltip(target, key));
          target.addEventListener("mouseleave", () => this.hideTooltip());
          target.addEventListener("blur", () => this.hideTooltip());
          target.addEventListener("click", (e) => {
            e.stopPropagation();
            this.showTooltip(target, key);
          });
        } else {
          target.title = `${entry.title}: ${entry.text}`;
        }
      });
      document.addEventListener("click", () => this.hideTooltip());
      window.addEventListener("keydown", (e) => {
        if (this.screen !== "playing") return;
        if (this.activeWizard) {
          if (e.code === "Enter" || e.code === "Space") {
            e.preventDefault();
            this.advanceWizard();
          }
          return;
        }
        if (e.code === "Space") {
          e.preventDefault();
          this.togglePause();
        } else if (e.key === "1") {
          this.setSpeed(1);
        } else if (e.key === "2") {
          this.setSpeed(2);
        } else if (e.key === "3" || e.key === "4") {
          this.setSpeed(4);
        } else if (e.key === "d" || e.key === "D") {
          this.stepDecade();
        } else if (e.key === "m" || e.key === "M") {
          audio.toggleMute();
          this.updateMuteIcon();
        }
      });
    }
    resizeAll() {
      this.pyramidRenderer.resize();
      this.chartsRenderer.resize();
    }
    startGame(nationId) {
      this.selectedNationId = nationId;
      this.sim.reset(nationId);
      this.prevStage = this.sim.metrics.stage;
      this.screen = "playing";
      this.el.titleOverlay.classList.add("hidden");
      this.el.endOverlay.classList.add("hidden");
      this.el.wizardOverlay.classList.add("hidden");
      this.el.appShell.classList.remove("modal-active");
      this.paused = false;
      if (!this.tutorialSeen) {
        this.tutorialSeen = true;
        this.openTutorial(0);
      } else {
        this.el.tutorialBar.classList.add("hidden");
      }
      this.resizeAll();
      this.syncUI();
      this.syncWindowState();
    }
    openTutorial(stepIdx) {
      this.tutorialIndex = stepIdx;
      this.activeWizard = null;
      const step = TUTORIAL_STEPS[stepIdx];
      this.el.tutBadge.textContent = `TUTORIAL ${step.step} / ${TUTORIAL_STEPS.length}`;
      this.el.tutTitle.textContent = step.title;
      this.el.tutBody.textContent = step.body;
      this.el.tutNext.textContent = stepIdx === TUTORIAL_STEPS.length - 1 ? "Got It!" : "Next";
      this.el.tutorialBar.classList.remove("hidden");
      this.clearTutorialHighlights();
      if (step.highlight === "pyramid") this.el.panelPyramid.classList.add("tutorial-highlight");
      else if (step.highlight === "controls") this.el.panelControls.classList.add("tutorial-highlight");
      else if (step.highlight === "toolkit") this.el.panelToolkit.classList.add("tutorial-highlight");
      requestAnimationFrame(() => this.resizeAll());
    }
    openStageWizard(event) {
      this.paused = true;
      this.syncPlayPauseButton();
      this.activeWizard = event;
      this.tutorialIndex = -1;
      this.el.tutorialBar.classList.add("hidden");
      this.clearTutorialHighlights();
      this.el.wizardBadge.textContent = event.badge;
      this.el.wizardBadge.className = `wizard-badge ${event.accent}`;
      this.el.wizardTitle.textContent = event.title;
      this.el.wizardBody.textContent = event.summary;
      this.el.wizardTakeaway.textContent = `Key Idea: ${event.keyTakeaway}`;
      this.el.wizardTip.textContent = `Demographer Tip: ${event.actionTip}`;
      this.el.wizardCallout.classList.remove("hidden");
      this.el.wizardSkip.classList.add("hidden");
      this.el.wizardNext.textContent = "Got it! Continue";
      this.el.wizardOverlay.classList.remove("hidden");
      this.el.appShell.classList.add("modal-active");
      if (event.id.startsWith("stage_")) {
        this.playSfx("stage_up");
        this.pyramidRenderer.triggerCelebration(event.accent === "indigo" ? "#4F46E5" : "#0D9488");
      } else {
        this.playSfx("alert");
      }
    }
    advanceWizard() {
      if (this.tutorialIndex >= 0) {
        if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
          this.openTutorial(this.tutorialIndex + 1);
        } else {
          this.closeWizard();
        }
        return;
      }
      this.closeWizard();
    }
    closeWizard() {
      this.tutorialIndex = -1;
      this.activeWizard = null;
      this.sim.pendingWizard = null;
      this.clearTutorialHighlights();
      this.el.tutorialBar.classList.add("hidden");
      this.el.wizardOverlay.classList.add("hidden");
      this.el.appShell.classList.remove("modal-active");
      if (this.screen === "playing") {
        this.paused = false;
        this.syncPlayPauseButton();
      }
      requestAnimationFrame(() => this.resizeAll());
      this.syncWindowState();
    }
    clearTutorialHighlights() {
      this.el.panelPyramid.classList.remove("tutorial-highlight");
      this.el.panelControls.classList.remove("tutorial-highlight");
      this.el.panelToolkit.classList.remove("tutorial-highlight");
    }
    togglePause() {
      if (this.screen !== "playing") return;
      this.paused = !this.paused;
      this.syncPlayPauseButton();
      this.syncWindowState();
    }
    setSpeed(spd) {
      this.speed = spd;
      document.querySelectorAll(".speed-btn").forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.speed) === spd);
      });
      this.syncWindowState();
    }
    stepDecade() {
      if (this.screen !== "playing" || this.tutorialIndex >= 0 || this.activeWizard) return;
      const outcome = this.sim.stepYears(10, true);
      this.handlePostStep(outcome);
    }
    handlePostStep(outcome) {
      if (this.sim.metrics.stage > this.prevStage) {
        this.prevStage = this.sim.metrics.stage;
        this.pyramidRenderer.triggerCelebration("#0D9488");
      }
      if (outcome === "victory") {
        this.showEndScreen(true);
      } else if (outcome === "gameover") {
        this.showEndScreen(false);
      } else if (this.sim.pendingWizard && !this.activeWizard) {
        const ev = this.sim.pendingWizard;
        this.sim.pendingWizard = null;
        this.openStageWizard(ev);
      }
      this.syncUI();
    }
    showEndScreen(victory) {
      this.paused = true;
      this.screen = victory ? "victory" : "gameover";
      this.syncPlayPauseButton();
      const m = this.sim.metrics;
      if (victory) {
        this.playSfx("victory");
        this.pyramidRenderer.triggerCelebration("#4F46E5");
        this.el.endBadge.textContent = "MILESTONE ACHIEVED";
        this.el.endBadge.className = "wizard-badge";
        this.el.endTitle.textContent = "10 Billion Peak & Stabilization!";
        this.el.endDesc.textContent = `You guided ${this.sim.profile.name} smoothly through the 4-Stage Demographic Transition! By investing in child survival, women\u2019s education, and senior care, family size shifted naturally to ~${m.fertilityRate.toFixed(1)} kids and the pyramid transformed into a stable rectangle.`;
      } else {
        this.playSfx("alert");
        this.el.endBadge.textContent = "BUDGET CRISIS";
        this.el.endBadge.className = "wizard-badge coral";
        this.el.endTitle.textContent = "National Stability Dropped!";
        this.el.endDesc.textContent = `Prolonged strain on schools or pensions overwhelmed ${this.sim.profile.name}'s budget. Try balancing Education during Stage 2 Youth Booms, shifting funds to Pensions in Stage 4, and using Catch-Up Grants early!`;
      }
      const stars = victory ? m.stability >= 80 && m.eduIndex >= 78 ? "\u2605\u2605\u2605" : m.stability >= 62 ? "\u2605\u2605\u2606" : "\u2605\u2606\u2606" : "\u2606\u2606\u2606";
      this.el.endStats.innerHTML = `
      <div class="end-stat-box">
        <div class="end-stat-label">Peak Global Equivalent</div>
        <div class="end-stat-val">${m.peakGlobalEquivB.toFixed(1)} Billion</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">Final Fertility Rate</div>
        <div class="end-stat-val">${m.fertilityRate.toFixed(2)} kids</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">Life Expectancy</div>
        <div class="end-stat-val">${Math.round(m.lifeExpectancy)} years</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">Demographer Rating</div>
        <div class="end-stat-val">${stars} (${m.score})</div>
      </div>
    `;
      this.el.endOverlay.classList.remove("hidden");
      this.syncWindowState();
    }
    showTooltip(target, key) {
      const entry = GLOSSARY_TOOLTIPS[key];
      if (!entry) return;
      this.el.tooltipTitle.textContent = entry.title;
      this.el.tooltipText.textContent = entry.text;
      this.el.tooltipPopover.classList.remove("hidden");
      const rect = target.getBoundingClientRect();
      const popRect = this.el.tooltipPopover.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - popRect.width / 2;
      let top = rect.bottom + 8;
      if (left < 10) left = 10;
      if (left + popRect.width > window.innerWidth - 10) {
        left = window.innerWidth - popRect.width - 10;
      }
      if (top + popRect.height > window.innerHeight - 10) {
        top = rect.top - popRect.height - 8;
      }
      this.el.tooltipPopover.style.left = `${Math.round(left)}px`;
      this.el.tooltipPopover.style.top = `${Math.round(Math.max(10, top))}px`;
    }
    hideTooltip() {
      this.el.tooltipPopover.classList.add("hidden");
    }
    showToast(msg) {
      this.el.toastBanner.textContent = msg;
      this.el.toastBanner.classList.remove("hidden");
      this.toastTimer = 2.8;
    }
    updateMuteIcon() {
      this.el.btnMute.textContent = audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    syncPlayPauseButton() {
      this.el.btnPlayPause.textContent = this.paused ? "Play" : "Pause";
    }
    syncBudgetSliders() {
      const b = this.sim.budget;
      ["healthcare", "education", "pensions", "economy"].forEach((k) => {
        this.sliders[k].value = String(b[k]);
        const valEl = document.getElementById(`val-${k}`);
        if (valEl) valEl.textContent = `${b[k]}%`;
      });
    }
    syncUI() {
      const m = this.sim.metrics;
      const p = this.sim.policy;
      this.el.hudNation.textContent = this.sim.profile.name;
      this.el.hudStagePill.textContent = m.stageName;
      this.el.hudStagePill.className = `stage-pill stage-${m.stage}`;
      this.el.kpiFertility.textContent = m.fertilityRate.toFixed(1);
      this.el.kpiGlobal.textContent = `${m.globalEquivB.toFixed(1)}B`;
      this.el.kpiStability.textContent = `${m.stability}%`;
      this.el.kpiYear.textContent = String(m.year);
      this.el.pyramidShapeBadge.textContent = m.pyramidShapeName;
      this.el.legYouth.textContent = `${Math.round(m.youthPct)}%`;
      this.el.legWorking.textContent = `${Math.round(m.workingPct)}%`;
      this.el.legSenior.textContent = `${Math.round(m.seniorPct)}%`;
      const sign = m.growthRatePct >= 0 ? "+" : "";
      this.el.growthBadge.textContent = `${sign}${m.growthRatePct.toFixed(1)}%/yr`;
      this.el.toolLife.textContent = `${Math.round(m.lifeExpectancy)} yrs`;
      this.el.toolLifeSub.textContent = `Nation: ${Math.round(m.populationM)}M`;
      const s2 = m.stage >= 2;
      this.el.tileDependency.classList.toggle("unlocked", s2);
      this.el.tileDependency.classList.toggle("locked", !s2);
      this.el.toolYouthDep.textContent = s2 ? `${m.youthDependencyRatio} / 100` : "Locked";
      this.el.toolYouthSub.textContent = s2 ? "Kids per 100 workers" : "Unlocks in Stage 2";
      const s3 = m.stage >= 3;
      this.el.tileDividend.classList.toggle("unlocked", s3);
      this.el.tileDividend.classList.toggle("locked", !s3);
      this.el.toolWorkforce.textContent = s3 ? `${m.workforceReadiness}%` : "Locked";
      this.el.toolWorkforceSub.textContent = s3 ? "Literacy & Dividend" : "Unlocks in Stage 3";
      const s4 = m.stage >= 4;
      this.el.tileSolvency.classList.toggle("unlocked", s4);
      this.el.tileSolvency.classList.toggle("locked", !s4);
      this.el.toolSolvency.textContent = s4 ? `${m.pensionSolvencyYears} yrs` : "Locked";
      this.el.toolSolvencySub.textContent = s4 ? `${m.workersPerSenior} workers / senior` : "Unlocks in Stage 4";
      this.el.stage4GoalBadge.textContent = s4 ? `Hold Steady: ${m.stage4StableYears.toFixed(0)}/10 yr` : `Goal: Stage ${Math.min(4, m.stage + 1)}`;
      this.el.stage4ProgressWrap.classList.toggle("hidden", !s4);
      if (s4) {
        this.el.stage4YearsText.textContent = `${m.stage4StableYears.toFixed(1)} / 10 yrs`;
        this.el.stage4ProgressFill.style.width = `${Math.min(100, m.stage4StableYears / 10 * 100)}%`;
      }
      this.syncBudgetSliders();
      document.getElementById("idx-healthcare").textContent = `Health ${m.healthIndex}`;
      document.getElementById("idx-education").textContent = `Edu ${m.eduIndex}`;
      document.getElementById("idx-pensions").textContent = `Care ${m.pensionIndex}`;
      document.getElementById("idx-economy").textContent = `Econ ${m.econIndex}`;
      this.el.valReserve.textContent = `${m.fiscalReserve}%`;
      this.el.valSchoolStrain.textContent = `${m.schoolStrain}%`;
      this.el.barSchoolStrain.style.width = `${m.schoolStrain}%`;
      this.el.barSchoolStrain.className = `mini-fill ${m.schoolStrain >= 55 ? "danger" : "amber"}`;
      this.el.valPensionStrain.textContent = `${m.pensionStrain}%`;
      this.el.barPensionStrain.style.width = `${m.pensionStrain}%`;
      this.el.barPensionStrain.className = `mini-fill ${m.pensionStrain >= 55 ? "danger" : "indigo"}`;
      this.el.btnCoreSchools.classList.toggle("active", p.coreSchoolsActive);
      this.el.statusCoreSchools.textContent = p.coreSchoolsActive ? "Active" : "Off";
      const cuCd = Math.ceil(p.catchUpCooldownYears);
      this.el.btnCatchUp.disabled = cuCd > 0;
      this.el.statusCatchUp.textContent = cuCd > 0 ? `${cuCd}y cd` : "Ready";
      const ssCd = Math.ceil(p.studentSupportCooldownYears);
      this.el.btnStudentSupport.disabled = ssCd > 0;
      this.el.statusStudentSupport.textContent = ssCd > 0 ? `${ssCd}y cd` : "Ready";
      this.syncPlayPauseButton();
      this.syncWindowState();
    }
    loop(nowMs) {
      const dtSec = this.lastRafMs > 0 ? Math.min(0.1, (nowMs - this.lastRafMs) / 1e3) : 0.016;
      this.lastRafMs = nowMs;
      if (this.toastTimer > 0) {
        this.toastTimer -= dtSec;
        if (this.toastTimer <= 0) {
          this.el.toastBanner.classList.add("hidden");
        }
      }
      if (this.screen === "title") {
        this.titlePreviewClock += dtSec;
        this.pyramidRenderer.render(this.sim.cohorts, this.sim.metrics, dtSec);
        this.chartsRenderer.render(this.sim.history, this.sim.metrics);
      } else if (this.screen === "playing") {
        if (!this.paused && !this.activeWizard) {
          const dtYears = dtSec * 1.6 * this.speed;
          const outcome = this.sim.stepYears(dtYears, true);
          this.handlePostStep(outcome);
        }
        this.pyramidRenderer.render(this.sim.cohorts, this.sim.metrics, dtSec);
        this.chartsRenderer.render(this.sim.history, this.sim.metrics);
      }
      requestAnimationFrame((ms) => this.loop(ms));
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        state: {
          screen: this.screen,
          score: this.sim.metrics.score,
          lives: 1,
          year: this.sim.metrics.year,
          stage: this.sim.metrics.stage,
          fertilityRate: this.sim.metrics.fertilityRate,
          globalEquivB: this.sim.metrics.globalEquivB,
          stability: this.sim.metrics.stability,
          paused: this.paused,
          speed: this.speed,
          player: {
            nationId: this.selectedNationId,
            budget: { ...this.sim.budget },
            coreSchoolsActive: this.sim.policy.coreSchoolsActive
          }
        },
        sim(seconds) {
          if (self.screen === "title") {
            self.startGame(self.selectedNationId);
            self.closeWizard();
          }
          const dtYears = seconds * 1.6 * self.speed;
          const outcome = self.sim.stepYears(dtYears, false);
          self.handlePostStep(outcome);
          self.pyramidRenderer.render(self.sim.cohorts, self.sim.metrics, 0.016);
          self.chartsRenderer.render(self.sim.history, self.sim.metrics);
        },
        pause() {
          self.paused = true;
          self.syncPlayPauseButton();
          self.syncWindowState();
        },
        resume() {
          if (self.tutorialIndex >= 0 || self.activeWizard) self.closeWizard();
          self.paused = false;
          self.syncPlayPauseButton();
          self.syncWindowState();
        },
        setBudget(budget) {
          self.sim.setBudgetPartial(budget);
          self.syncUI();
        },
        triggerAction(action) {
          if (action === "core_schools") self.sim.toggleCoreSchools();
          else if (action === "catch_up") self.sim.activateCatchUpGrants();
          else if (action === "student_support") self.sim.activateStudentSupport();
          else if (action === "step_decade") {
            const outcome = self.sim.stepYears(10, false);
            self.handlePostStep(outcome);
          }
          self.syncUI();
        }
      };
    }
    syncWindowState() {
      if (!window.game) return;
      window.game.state = {
        screen: this.screen,
        score: this.sim.metrics.score,
        lives: this.sim.metrics.stability > 0 ? 1 : 0,
        year: this.sim.metrics.year,
        stage: this.sim.metrics.stage,
        fertilityRate: Number(this.sim.metrics.fertilityRate.toFixed(2)),
        globalEquivB: Number(this.sim.metrics.globalEquivB.toFixed(2)),
        stability: this.sim.metrics.stability,
        paused: this.paused,
        speed: this.speed,
        player: {
          nationId: this.selectedNationId,
          budget: { ...this.sim.budget },
          coreSchoolsActive: this.sim.policy.coreSchoolsActive
        }
      };
    }
  };
  new BalanceThePyramidApp();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zaW0vY29udGVudC50cyIsICIuLi9zcmMvc2ltL2RlbW9ncmFwaGljcy50cyIsICIuLi9zcmMvcmVuZGVyL3B5cmFtaWRDYW52YXMudHMiLCAiLi4vc3JjL3JlbmRlci9jaGFydHNDYW52YXMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IE5hdGlvblByb2ZpbGUsIFdpemFyZEV2ZW50IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTkFUSU9OX1BST0ZJTEVTOiBOYXRpb25Qcm9maWxlW10gPSBbXG4gIHtcbiAgICBpZDogJ3NhdmFubmEnLFxuICAgIG5hbWU6ICdTYXZhbm5hIFJlcHVibGljJyxcbiAgICBzdWJ0aXRsZTogJ1N0YWdlIDEgXHUyMDE0IEZ1bGwgNC1TdGFnZSBKb3VybmV5JyxcbiAgICBkaWZmaWN1bHR5OiAnR3VpZGVkJyxcbiAgICBzdGFydFllYXI6IDE5NTAsXG4gICAgc3RhcnRTdGFnZTogMSxcbiAgICBpbml0aWFsUG9wdWxhdGlvbk06IDQyLFxuICAgIGdsb2JhbFNjYWxlRmFjdG9yOiAwLjA5OCwgLy8gUGVha3MgYW5kIGxldmVscyBvZmYgbmVhciB+MTAuMUIgZ2xvYmFsIGVxdWl2YWxlbnRcbiAgICBpbml0aWFsRmVydGlsaXR5OiA2LjEsXG4gICAgaW5pdGlhbExpZmVFeHBlY3RhbmN5OiA0OCxcbiAgICBpbml0aWFsSGVhbHRoSW5kZXg6IDIyLFxuICAgIGluaXRpYWxFZHVJbmRleDogMTgsXG4gICAgaW5pdGlhbFBlbnNpb25JbmRleDogNDUsXG4gICAgaW5pdGlhbEVjb25JbmRleDogMjQsXG4gICAgaW5pdGlhbEJ1ZGdldDogeyBoZWFsdGhjYXJlOiAzMCwgZWR1Y2F0aW9uOiAyNSwgcGVuc2lvbnM6IDE1LCBlY29ub215OiAzMCB9LFxuICAgIGNvaG9ydFNoYXBlOiAndHJpYW5nbGUnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1N0YXJ0IGluIDE5NTAgd2l0aCB+NiBraWRzIHBlciBmYW1pbHkgYW5kIGEgY2xhc3NpYyB3aWRlLWJhc2UgdHJpYW5nbGUuIEd1aWRlIHRoZSBmdWxsIHRyYW5zaXRpb24gYWxsIHRoZSB3YXkgdG8gU3RhZ2UgNCBzdGFiaWxpdHkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbW9uc29vbicsXG4gICAgbmFtZTogJ01vbnNvb24gRGVsdGEnLFxuICAgIHN1YnRpdGxlOiAnU3RhZ2UgMiBcdTIwMTQgWW91dGggQm9vbSBDaGFsbGVuZ2UnLFxuICAgIGRpZmZpY3VsdHk6ICdCYWxhbmNlZCcsXG4gICAgc3RhcnRZZWFyOiAxOTc1LFxuICAgIHN0YXJ0U3RhZ2U6IDIsXG4gICAgaW5pdGlhbFBvcHVsYXRpb25NOiA5NixcbiAgICBnbG9iYWxTY2FsZUZhY3RvcjogMC4wNjgsIC8vIENsaW1icyB0aHJvdWdoIHlvdXRoIGJvb20gYW5kIHBlYWtzIG5lYXIgfjEwLjJCXG4gICAgaW5pdGlhbEZlcnRpbGl0eTogNC45LFxuICAgIGluaXRpYWxMaWZlRXhwZWN0YW5jeTogNjEsXG4gICAgaW5pdGlhbEhlYWx0aEluZGV4OiA1MixcbiAgICBpbml0aWFsRWR1SW5kZXg6IDM0LFxuICAgIGluaXRpYWxQZW5zaW9uSW5kZXg6IDQyLFxuICAgIGluaXRpYWxFY29uSW5kZXg6IDM4LFxuICAgIGluaXRpYWxCdWRnZXQ6IHsgaGVhbHRoY2FyZTogMjYsIGVkdWNhdGlvbjogMzQsIHBlbnNpb25zOiAxMiwgZWNvbm9teTogMjggfSxcbiAgICBjb2hvcnRTaGFwZTogJ3lvdXRoX2Jvb20nLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0NoaWxkIHN1cnZpdmFsIGhhcyBqdW1wZWQhIEEgbWFzc2l2ZSB3YXZlIG9mIHlvdW5nIHN0dWRlbnRzIGlzIGZpbGxpbmcgY2xhc3Nyb29tcy4gQmFsYW5jZSBzY2hvb2wgZnVuZGluZyB0byB1bmxvY2sgdGhlIERlbW9ncmFwaGljIERpdmlkZW5kLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hhcmJvcicsXG4gICAgbmFtZTogJ05vcnRoZXJuIEhhcmJvcicsXG4gICAgc3VidGl0bGU6ICdTdGFnZSAzIFx1MjAxNCBBZ2luZyBDcnVuY2ggQ2hhbGxlbmdlJyxcbiAgICBkaWZmaWN1bHR5OiAnQ2hhbGxlbmdlJyxcbiAgICBzdGFydFllYXI6IDIwMDUsXG4gICAgc3RhcnRTdGFnZTogMyxcbiAgICBpbml0aWFsUG9wdWxhdGlvbk06IDY4LFxuICAgIGdsb2JhbFNjYWxlRmFjdG9yOiAwLjEzMiwgLy8gU3RhYmlsaXplcyByaWdodCBhcm91bmQgfjEwLjBCIGdsb2JhbCBlcXVpdmFsZW50XG4gICAgaW5pdGlhbEZlcnRpbGl0eTogMi41LFxuICAgIGluaXRpYWxMaWZlRXhwZWN0YW5jeTogNzQsXG4gICAgaW5pdGlhbEhlYWx0aEluZGV4OiA3NixcbiAgICBpbml0aWFsRWR1SW5kZXg6IDcyLFxuICAgIGluaXRpYWxQZW5zaW9uSW5kZXg6IDU0LFxuICAgIGluaXRpYWxFY29uSW5kZXg6IDY2LFxuICAgIGluaXRpYWxCdWRnZXQ6IHsgaGVhbHRoY2FyZTogMjQsIGVkdWNhdGlvbjogMjQsIHBlbnNpb25zOiAyNiwgZWNvbm9teTogMjYgfSxcbiAgICBjb2hvcnRTaGFwZTogJ21hdHVyaW5nJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdGYW1pbGllcyBub3cgYXZlcmFnZSB+Mi41IGtpZHMgYW5kIHNlbmlvcnMgYXJlIGxpdmluZyBtdWNoIGxvbmdlci4gUHJlcGFyZSBwZW5zaW9ucyBhbmQgaGVhbHRoY2FyZSBiZWZvcmUgdGhlIGFnaW5nIGNydW5jaCBhcnJpdmVzIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcCB7XG4gIHN0ZXA6IG51bWJlcjtcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICBoaWdobGlnaHQ6ICdweXJhbWlkJyB8ICdjb250cm9scycgfCAndG9vbGtpdCc7XG59XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBzdGVwOiAxLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgR2xvYmFsIERlbW9ncmFwaGVyIScsXG4gICAgYm9keTogJ0xvb2sgYXQgdGhlIFBvcHVsYXRpb24gUHlyYW1pZCBvbiB0aGUgbGVmdC4gRWFjaCBiYXIgc2hvd3MgYW4gYWdlIGdyb3VwOiBZb3V0aCAoMFx1MjAxMzE0KSBpbiBhbWJlciwgV29ya2luZyBBZHVsdHMgKDE1XHUyMDEzNjQpIGluIHRlYWwsIGFuZCBTZW5pb3JzICg2NSspIGluIGluZGlnby4gUmlnaHQgbm93IGl0IGlzIGEgd2lkZSB0cmlhbmdsZSBcdTIwMTQgeW91ciBtaXNzaW9uIGlzIHRvIGd1aWRlIGl0IHNtb290aGx5IGludG8gYSBzdGFibGUgU3RhZ2UgNCByZWN0YW5nbGUhJyxcbiAgICBoaWdobGlnaHQ6ICdweXJhbWlkJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDIsXG4gICAgdGl0bGU6ICdTdGVlciBXaXRoIFlvdXIgTmF0aW9uYWwgQnVkZ2V0JyxcbiAgICBib2R5OiAnVXNlIHRoZSA0IGJ1ZGdldCBzbGlkZXJzIHRvIGludmVzdCBpbiBIZWFsdGhjYXJlIChzYXZlcyBjaGlsZHJlbiAmIGV4dGVuZHMgbGlmZSksIEVkdWNhdGlvbiAoZW1wb3dlcnMgd29tZW4gJiBsb3dlcnMgZmFtaWx5IHNpemUgZnJvbSB+NiB0byB+MiBraWRzKSwgUGVuc2lvbnMgKHN1cHBvcnRzIHNlbmlvcnMpLCBhbmQgRWNvbm9teSAoZnVuZHMgeW91ciBidWRnZXQpLiBQcmVzcyBQbGF5IG9yIFN0ZXAgKzEwIFllYXJzIHRvIHdhdGNoIHRpbWUgZmxvdyEnLFxuICAgIGhpZ2hsaWdodDogJ2NvbnRyb2xzJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDMsXG4gICAgdGl0bGU6ICdIYW5kbGUgU3F1ZWV6ZXMgJiBTdGFiaWxpemUgYXQgfjEwIEJpbGxpb24nLFxuICAgIGJvZHk6ICdCaWcgeW91dGggYm9vbXMgY2FuIHN0cmFpbiBzY2hvb2xzLCBhbmQgYWdpbmcgc29jaWV0aWVzIGNhbiBzcXVlZXplIHBlbnNpb25zLiBVc2UgUHJpb3JpdGl6ZSBDb3JlIFNjaG9vbHMsIENhdGNoLVVwIEdyYW50cywgYW5kIEludGVuc2l2ZSBTdHVkZW50IFN1cHBvcnQgdG8gc3RheSBvbiB0cmFjay4gUmVhY2ggU3RhZ2UgNCBhbmQgaG9sZCBzdGVhZHkgZm9yIDEwIHllYXJzIHRvIHByb3ZlIHdoeSBnbG9iYWwgcG9wdWxhdGlvbiBwZWFrcyBuZWFyIDEwIGJpbGxpb24hJyxcbiAgICBoaWdobGlnaHQ6ICd0b29sa2l0JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXSVpBUkRfRVZFTlRTOiBSZWNvcmQ8c3RyaW5nLCBXaXphcmRFdmVudD4gPSB7XG4gIHN0YWdlXzI6IHtcbiAgICBpZDogJ3N0YWdlXzInLFxuICAgIGJhZGdlOiAnU1RBR0UgMiBSRUFDSEVEJyxcbiAgICB0aXRsZTogJ0Vhcmx5IEV4cGFuZGluZzogVGhlIFlvdXRoIEJvb20hJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0dyZWF0IHdvcmsgb24gSGVhbHRoY2FyZSEgQmV0dGVyIG1lZGljaW5lLCB2YWNjaW5lcywgYW5kIGNsZWFuIHdhdGVyIG1lYW4gZmFyIG1vcmUgY2hpbGRyZW4gc3Vydml2ZSB0byBhZHVsdGhvb2QuIEJlY2F1c2UgZmFtaWxpZXMgc3RpbGwgaGF2ZSB+NFx1MjAxMzUga2lkcyBhdCBmaXJzdCwgdGhlIGJvdHRvbSBvZiB5b3VyIHB5cmFtaWQgZ3Jvd3Mgd2lkZSBhbmQgdGFsbC4nLFxuICAgIGtleVRha2Vhd2F5OlxuICAgICAgJ1BvcHVsYXRpb24gZ3Jvd3MgZmFzdGVzdCBpbiBTdGFnZSAyXHUyMDE0bm90IGJlY2F1c2UgcGVvcGxlIGhhdmUgTU9SRSBraWRzLCBidXQgYmVjYXVzZSBtb3JlIGNoaWxkcmVuIHN1cnZpdmUgYW5kIGxpdmUgbG9uZ2VyIScsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ0Jvb3N0IEVkdWNhdGlvbiAmIFdvbWVuXHUyMDE5cyBFbXBvd2VybWVudCBub3cgc28gY2xhc3Nyb29tcyBrZWVwIHVwIHdpdGggdGhlIFlvdXRoIEJvb20gYW5kIGZhbWlsaWVzIGNhbiBjaG9vc2Ugc21hbGxlciBzaXplcy4nLFxuICAgIGFjY2VudDogJ2FtYmVyJyxcbiAgfSxcbiAgc3RhZ2VfMzoge1xuICAgIGlkOiAnc3RhZ2VfMycsXG4gICAgYmFkZ2U6ICdTVEFHRSAzIFJFQUNIRUQnLFxuICAgIHRpdGxlOiAnTGF0ZSBFeHBhbmRpbmc6IFRoZSBEZW1vZ3JhcGhpYyBEaXZpZGVuZCEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQXMgd29tZW5cdTIwMTlzIGVkdWNhdGlvbiBhbmQgZmFtaWx5IHBsYW5uaW5nIHJpc2UsIGF2ZXJhZ2UgZmFtaWx5IHNpemUgaXMgZmFsbGluZyByYXBpZGx5IHRvd2FyZCB+MiBraWRzISBNZWFud2hpbGUsIHRoYXQgZWFybGllciBZb3V0aCBCb29tIGhhcyBncm93biBpbnRvIGEgaHVnZSwgZWR1Y2F0ZWQgV29ya2luZy1BZ2UgKDE1XHUyMDEzNjQpIGdlbmVyYXRpb24uJyxcbiAgICBrZXlUYWtlYXdheTpcbiAgICAgICdXaGVuIG1vc3QgY2l0aXplbnMgYXJlIHdvcmtpbmctYWdlIGFkdWx0cyB3aXRoIGZld2VyIGRlcGVuZGVudHMsIG5hdGlvbnMgZW5qb3kgYSBcIkRlbW9ncmFwaGljIERpdmlkZW5kXCJcdTIwMTRhIGdvbGRlbiB3aW5kb3cgb2YgcmFwaWQgZWNvbm9taWMgZ3Jvd3RoIScsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ0tlZXAgRWR1Y2F0aW9uIHN0cm9uZywgaW52ZXN0IGluIEVjb25vbXkgZm9yIGpvYnMsIGFuZCBzdGFydCBidWlsZGluZyB1cCBTZW5pb3IgUGVuc2lvbnMgYmVmb3JlIHRoaXMgbGFyZ2Ugd29ya2ZvcmNlIHJldGlyZXMuJyxcbiAgICBhY2NlbnQ6ICd0ZWFsJyxcbiAgfSxcbiAgc3RhZ2VfNDoge1xuICAgIGlkOiAnc3RhZ2VfNCcsXG4gICAgYmFkZ2U6ICdTVEFHRSA0IFJFQUNIRUQnLFxuICAgIHRpdGxlOiAnTG93IFN0YXRpb25hcnk6IFJlcGxhY2VtZW50IEZlcnRpbGl0eSAofjIuMSkgJiBBZ2luZyBTb2NpZXR5JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1lvdXIgbmF0aW9uIGhhcyByZWFjaGVkIH4yIGtpZHMgcGVyIGZhbWlseSAoXCJSZXBsYWNlbWVudCBGZXJ0aWxpdHlcIikhIE5vdGljZSBob3cgeW91ciBweXJhbWlkIGhhcyB0cmFuc2Zvcm1lZCBmcm9tIGEgdHJpYW5nbGUgaW50byBhIHN0ZWFkeSByZWN0YW5nbGUsIGFuZCB0aGUgUy1jdXJ2ZSBpcyBsZXZlbGluZyBvZmYgaW5zdGVhZCBvZiBncm93aW5nIGZvcmV2ZXIuJyxcbiAgICBrZXlUYWtlYXdheTpcbiAgICAgICdFdmVyeSByZWdpb24gb24gRWFydGggZm9sbG93cyB0aGlzIDQtc3RhZ2UgdHJhbnNpdGlvblx1MjAxNHdoaWNoIGlzIHdoeSBnbG9iYWwgcG9wdWxhdGlvbiBpcyBwcm9qZWN0ZWQgdG8gcGVhayBhbmQgbGV2ZWwgb2ZmIGFyb3VuZCAxMCBiaWxsaW9uIScsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ0tlZXAgUGVuc2lvbnMgJiBIZWFsdGhjYXJlIHdlbGwtZnVuZGVkIGZvciB5b3VyIGdyb3dpbmcgNjUrIGNvaG9ydCBhbmQgaG9sZCBzdGVhZHkgZm9yIDEwIHllYXJzIHRvIGNvbXBsZXRlIHRoZSBTdGFiaWxpemF0aW9uIE1pbGVzdG9uZSEnLFxuICAgIGFjY2VudDogJ2luZGlnbycsXG4gIH0sXG4gIHNjaG9vbF9zcXVlZXplOiB7XG4gICAgaWQ6ICdzY2hvb2xfc3F1ZWV6ZScsXG4gICAgYmFkZ2U6ICdCVURHRVQgU1FVRUVaRScsXG4gICAgdGl0bGU6ICdZb3V0aCBCb29tIFNjaG9vbCBTdHJhaW4hJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1NvIG1hbnkgY2hpbGRyZW4gYXJlIGVudGVyaW5nIHNjaG9vbCBhZ2UgYXQgb25jZSB0aGF0IGNsYXNzcm9vbXMgYW5kIHRlYWNoZXJzIGFyZSBzdHJldGNoZWQgdGhpbi4gSWYgRWR1Y2F0aW9uIGZhbGxzIGJlaGluZCwgbGl0ZXJhY3kgc2xvd3MgZG93biBhbmQgdGhlIHRyYW5zaXRpb24gc3RhbGxzLicsXG4gICAga2V5VGFrZWF3YXk6XG4gICAgICAnRHVyaW5nIGEgWW91dGggQm9vbSwgc21hcnQgZGVtb2dyYXBoZXJzIHByb3RlY3QgY29yZSBzY2hvb2wgcmVzb3VyY2VzIGluc3RlYWQgb2YgY3V0dGluZyBlZHVjYXRpb24uJyxcbiAgICBhY3Rpb25UaXA6XG4gICAgICAnVHJ5IHRvZ2dsaW5nIFwiUHJpb3JpdGl6ZSBDb3JlIFNjaG9vbHNcIiBvciBhY3RpdmF0aW5nIFwiSW50ZW5zaXZlIFN0dWRlbnQgU3VwcG9ydFwiIC8gXCJDYXRjaC1VcCBHcmFudHNcIiB0byByZWNvdmVyIG1vbWVudHVtIScsXG4gICAgYWNjZW50OiAnY29yYWwnLFxuICB9LFxuICBwZW5zaW9uX3NxdWVlemU6IHtcbiAgICBpZDogJ3BlbnNpb25fc3F1ZWV6ZScsXG4gICAgYmFkZ2U6ICdBR0lORyBDUlVOQ0gnLFxuICAgIHRpdGxlOiAnU2VuaW9yIFBlbnNpb24gQ3J1bmNoIScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdNb3JlIGNpdGl6ZW5zIGFyZSBsaXZpbmcgaGFwcGlseSBwYXN0IDY1LCB3aGlsZSBmZXdlciB5b3VuZyB3b3JrZXJzIGVudGVyIHRoZSBqb2IgbWFya2V0IGVhY2ggeWVhci4gWW91ciBTZW5pb3IgRGVwZW5kZW5jeSBSYXRpbyBpcyBjbGltYmluZyBhbmQgcGVuc2lvbiBmdW5kcyBhcmUgdW5kZXIgcHJlc3N1cmUuJyxcbiAgICBrZXlUYWtlYXdheTpcbiAgICAgICdBbiBhZ2luZyBzb2NpZXR5IGlzIGEgc2lnbiBvZiBzdWNjZXNzIChsb25nZXIgbGl2ZXMhKSwgYnV0IGl0IHJlcXVpcmVzIHNoaWZ0aW5nIGJ1ZGdldCBzaGFyZSB0b3dhcmQgU2VuaW9yIFBlbnNpb25zIGFuZCBIZWFsdGhjYXJlLicsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ1NoaWZ0IG1vcmUgYnVkZ2V0IGludG8gU2VuaW9yIFBlbnNpb25zICYgQ2FyZSBhbmQgdXNlIGEgQ2F0Y2gtVXAgR3JhbnQgaWYgeW91ciByZXNlcnZlIHJ1bnMgbG93LicsXG4gICAgYWNjZW50OiAnaW5kaWdvJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9UT09MVElQUzogUmVjb3JkPHN0cmluZywgeyB0aXRsZTogc3RyaW5nOyB0ZXh0OiBzdHJpbmcgfT4gPSB7XG4gIHB5cmFtaWQ6IHtcbiAgICB0aXRsZTogJ1BvcHVsYXRpb24gUHlyYW1pZCcsXG4gICAgdGV4dDogJ0Egc25hcHNob3Qgb2YgYSBuYXRpb25cdTIwMTlzIGFnZXMhIFdpZGUgYm90dG9tID0gbG90cyBvZiBraWRzIChmYXN0IGdyb3d0aCkuIFJlY3Rhbmd1bGFyIHNoYXBlID0gYmFsYW5jZWQgYWdlcyAoc3RhYmxlIHBvcHVsYXRpb24pLicsXG4gIH0sXG4gIHNjdXJ2ZToge1xuICAgIHRpdGxlOiAnVGhlIFMtQ3VydmUgJiAxMEIgUGVhaycsXG4gICAgdGV4dDogJ1BvcHVsYXRpb24gZG9lc25cdTIwMTl0IGdyb3cgZm9yZXZlci4gSXQgY3VydmVzIHVwIGR1cmluZyBTdGFnZSAyXHUyMDEzMywgdGhlbiBmbGF0dGVucyBpbnRvIGFuIFwiU1wiIHNoYXBlIGluIFN0YWdlIDRcdTIwMTRsZXZlbGluZyBvZmYgZ2xvYmFsbHkgYXJvdW5kIH4xMCBiaWxsaW9uLicsXG4gIH0sXG4gIGZlcnRpbGl0eToge1xuICAgIHRpdGxlOiAnRmVydGlsaXR5IFJhdGUgKEtpZHMgLyBGYW1pbHkpJyxcbiAgICB0ZXh0OiAnVGhlIGF2ZXJhZ2UgbnVtYmVyIG9mIGNoaWxkcmVuIHBlciB3b21hbi4gQXQgfjIuMSBraWRzIChcIlJlcGxhY2VtZW50IFJhdGVcIiksIGVhY2ggZ2VuZXJhdGlvbiBzaW1wbHkgcmVwbGFjZXMgaXRzZWxmIGFuZCBwb3B1bGF0aW9uIHN0YWJpbGl6ZXMuJyxcbiAgfSxcbiAgdml0YWxfcmF0ZXM6IHtcbiAgICB0aXRsZTogJ0JpcnRoICYgRGVhdGggUmF0ZXMnLFxuICAgIHRleHQ6ICdNZWFzdXJlZCBwZXIgMSwwMDAgcGVvcGxlIGVhY2ggeWVhci4gUG9wdWxhdGlvbiBncm93cyB3aGVuIEJpcnRocyBhcmUgaGlnaGVyIHRoYW4gRGVhdGhzLCBhbmQgc3RhYmlsaXplcyB3aGVuIGJvdGggYmVjb21lIGxvdyBhbmQgZXF1YWwuJyxcbiAgfSxcbiAgaGVhbHRoY2FyZToge1xuICAgIHRpdGxlOiAnSGVhbHRoY2FyZSAmIENoaWxkIFN1cnZpdmFsJyxcbiAgICB0ZXh0OiAnRnVuZHMgdmFjY2luZXMsIGNsaW5pY3MsIGFuZCBjbGVhbiB3YXRlci4gQ3V0cyBjaGlsZCBtb3J0YWxpdHkgZmFzdCAoU3RhZ2UgMSBcdTIxOTIgMikgYW5kIHJhaXNlcyBsaWZlIGV4cGVjdGFuY3kgZm9yIGFsbCBhZ2VzLicsXG4gIH0sXG4gIGVkdWNhdGlvbjoge1xuICAgIHRpdGxlOiAnRWR1Y2F0aW9uICYgV29tZW5cdTIwMTlzIEVtcG93ZXJtZW50JyxcbiAgICB0ZXh0OiAnRnVuZHMgc2Nob29scywgZ2lybHNcdTIwMTkgZWR1Y2F0aW9uLCBhbmQgZmFtaWx5IHBsYW5uaW5nLiBUaGUgIzEgZHJpdmVyIHRoYXQgc2hpZnRzIGZhbWlseSBzaXplIGZyb20gfjYga2lkcyBkb3duIHRvIH4yIGtpZHMgKFN0YWdlIDIgXHUyMTkyIDMgXHUyMTkyIDQpLicsXG4gIH0sXG4gIHBlbnNpb25zOiB7XG4gICAgdGl0bGU6ICdTZW5pb3IgUGVuc2lvbnMgJiBDYXJlJyxcbiAgICB0ZXh0OiAnU3VwcG9ydHMgcmV0aXJlZCBjaXRpemVucyBhZ2VkIDY1Ky4gRXNzZW50aWFsIGluIFN0YWdlIDNcdTIwMTM0IGFzIHBlb3BsZSBsaXZlIGxvbmdlciBhbmQgdGhlIHB5cmFtaWQgYmVjb21lcyBhIHJlY3RhbmdsZS4nLFxuICB9LFxuICBlY29ub215OiB7XG4gICAgdGl0bGU6ICdFY29ub215ICYgSW5mcmFzdHJ1Y3R1cmUnLFxuICAgIHRleHQ6ICdCdWlsZHMgam9icywgdHJhbnNpdCwgYW5kIGNsZWFuIGVuZXJneS4gVHVybnMgYSBsYXJnZSBXb3JraW5nLUFnZSBjb2hvcnQgKDE1XHUyMDEzNjQpIGludG8gc3Ryb25nZXIgdGF4IHJldmVudWUgYW5kIGhpZ2hlciBmaXNjYWwgcmVzZXJ2ZXMuJyxcbiAgfSxcbiAgY29yZV9zY2hvb2xzOiB7XG4gICAgdGl0bGU6ICdQcmlvcml0aXplIENvcmUgU2Nob29scycsXG4gICAgdGV4dDogJ0ZvY3VzZXMgc2Nob29sIGZ1bmRpbmcgb24gZXNzZW50aWFsIGNsYXNzcm9vbXMgJiBsaXRlcmFjeSBkdXJpbmcgdGlnaHQgYnVkZ2V0c1x1MjAxNGN1dHRpbmcgU2Nob29sIFN0cmFpbiBieSAzNSUgd2l0aCBtaW5pbWFsIHNpZGUgZWZmZWN0cy4nLFxuICB9LFxuICBjYXRjaF91cDoge1xuICAgIHRpdGxlOiAnQ2F0Y2gtVXAgR3JhbnRzJyxcbiAgICB0ZXh0OiAnVGFyZ2V0ZWQgZW1lcmdlbmN5IGludmVzdG1lbnQgdGhhdCByYXBpZGx5IGJvb3N0cyBIZWFsdGhjYXJlICYgRWR1Y2F0aW9uIG1vbWVudHVtIGFuZCByZWxpZXZlcyBuYXRpb25hbCBzdHJhaW4uJyxcbiAgfSxcbiAgc3R1ZGVudF9zdXBwb3J0OiB7XG4gICAgdGl0bGU6ICdJbnRlbnNpdmUgU3R1ZGVudCBTdXBwb3J0JyxcbiAgICB0ZXh0OiAnVHV0b3JpbmcsIHNjaG9sYXJzaGlwcywgYW5kIHRlYWNoZXIgY29hY2hpbmcgdGhhdCBhY2NlbGVyYXRlcyBsaXRlcmFjeSwgY3V0cyBTY2hvb2wgU3RyYWluLCBhbmQgYm9vc3RzIGZ1dHVyZSB3b3JrZm9yY2UgcmVhZGluZXNzLicsXG4gIH0sXG4gIGRlcGVuZGVuY3k6IHtcbiAgICB0aXRsZTogJ0RlcGVuZGVuY3kgUmF0aW8nLFxuICAgIHRleHQ6ICdIb3cgbWFueSBZb3V0aCAoMFx1MjAxMzE0KSBvciBTZW5pb3JzICg2NSspIHJlbHkgb24gZXZlcnkgMTAwIFdvcmtpbmctQWdlIGFkdWx0cyAoMTVcdTIwMTM2NCkuIEhlbHBzIGdvdmVybm1lbnRzIHBsYW4gc2Nob29scyBhbmQgcGVuc2lvbnMhJyxcbiAgfSxcbiAgZGl2aWRlbmQ6IHtcbiAgICB0aXRsZTogJ0RlbW9ncmFwaGljIERpdmlkZW5kJyxcbiAgICB0ZXh0OiAnQSBib29zdCB0byBlY29ub21pYyBncm93dGggd2hlbiBhIGxhcmdlLCBlZHVjYXRlZCBXb3JraW5nLUFnZSBnZW5lcmF0aW9uIG91dG51bWJlcnMgZGVwZW5kZW50cyBkdXJpbmcgU3RhZ2UgMy4nLFxuICB9LFxuICBzb2x2ZW5jeToge1xuICAgIHRpdGxlOiAnUGVuc2lvbiBTdXN0YWluYWJpbGl0eSBGb3JlY2FzdCcsXG4gICAgdGV4dDogJ0VzdGltYXRlcyBob3cgbWFueSB5ZWFycyBjdXJyZW50IHBlbnNpb24gZnVuZGluZyBhbmQgd29ya2luZy1hZ2UgdGF4IHBheWVycyBjYW4gY29tZm9ydGFibHkgc3VwcG9ydCB0aGUgNjUrIGNvaG9ydC4nLFxuICB9LFxufTtcbiIsICJpbXBvcnQgdHlwZSB7XG4gIEJ1ZGdldEFsbG9jYXRpb24sXG4gIENvaG9ydFNsaWNlLFxuICBEZW1vZ3JhcGhpY1N0YWdlLFxuICBIaXN0b3J5UG9pbnQsXG4gIE5hdGlvblByb2ZpbGUsXG4gIFBvbGljeVN0YXRlLFxuICBTaW1NZXRyaWNzLFxuICBXaXphcmRFdmVudCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgTkFUSU9OX1BST0ZJTEVTLCBXSVpBUkRfRVZFTlRTIH0gZnJvbSAnLi9jb250ZW50JztcblxuY29uc3QgQ09IT1JUX0xBQkVMUyA9IFtcbiAgJzBcdTIwMTM0JywgJzVcdTIwMTM5JywgJzEwXHUyMDEzMTQnLCAnMTVcdTIwMTMxOScsICcyMFx1MjAxMzI0JywgJzI1XHUyMDEzMjknLFxuICAnMzBcdTIwMTMzNCcsICczNVx1MjAxMzM5JywgJzQwXHUyMDEzNDQnLCAnNDVcdTIwMTM0OScsICc1MFx1MjAxMzU0JywgJzU1XHUyMDEzNTknLFxuICAnNjBcdTIwMTM2NCcsICc2NVx1MjAxMzY5JywgJzcwXHUyMDEzNzQnLCAnNzVcdTIwMTM3OScsICc4MFx1MjAxMzg0JywgJzg1KycsXG5dO1xuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5mdW5jdGlvbiBidWlsZEluaXRpYWxDb2hvcnRzKHByb2ZpbGU6IE5hdGlvblByb2ZpbGUpOiBDb2hvcnRTbGljZVtdIHtcbiAgLy8gQmFzZSByZWxhdGl2ZSB3ZWlnaHRzIGFjcm9zcyAxOCBmaXZlLXllYXIgYWdlIGJpbnNcbiAgY29uc3Qgd2VpZ2h0czogbnVtYmVyW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgbGV0IHcgPSAxO1xuICAgIGlmIChwcm9maWxlLmNvaG9ydFNoYXBlID09PSAndHJpYW5nbGUnKSB7XG4gICAgICAvLyBDbGFzc2ljIFN0YWdlIDEgd2lkZSB0cmlhbmdsZVxuICAgICAgdyA9IE1hdGgucG93KDAuODEsIGkpICogKGkgPT09IDAgPyAxLjE2IDogMSk7XG4gICAgfSBlbHNlIGlmIChwcm9maWxlLmNvaG9ydFNoYXBlID09PSAneW91dGhfYm9vbScpIHtcbiAgICAgIC8vIFN0YWdlIDIgdGFsbCBzdGVlcCBweXJhbWlkIHdpdGggc3Ryb25nIHlvdXRoIGJhc2VcbiAgICAgIHcgPSBNYXRoLnBvdygwLjg2LCBpKSAqIChpIDw9IDMgPyAxLjE4IDogMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFN0YWdlIDMgbWF0dXJpbmcgYmVlaGl2ZSB0cmFuc2l0aW9uaW5nIHRvIHJlY3RhbmdsZVxuICAgICAgdyA9IGkgPCAzID8gMC43MiArIGkgKiAwLjA2IDogaSA8IDExID8gMS4wIC0gKGkgLSAzKSAqIDAuMDM1IDogTWF0aC5wb3coMC44NCwgaSAtIDEwKSAqIDAuNzI7XG4gICAgfVxuICAgIHdlaWdodHMucHVzaCh3KTtcbiAgfVxuICBjb25zdCBzdW1XID0gd2VpZ2h0cy5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcbiAgcmV0dXJuIENPSE9SVF9MQUJFTFMubWFwKChsYWJlbCwgaSkgPT4ge1xuICAgIGNvbnN0IHRvdGFsID0gKHdlaWdodHNbaV0gLyBzdW1XKSAqIHByb2ZpbGUuaW5pdGlhbFBvcHVsYXRpb25NO1xuICAgIC8vIFNsaWdodCByZWFsaXN0aWMgZmVtYWxlIGxvbmdldml0eSBhZHZhbnRhZ2UgaW4gb2xkZXIgYnJhY2tldHNcbiAgICBjb25zdCBmZW1hbGVTaGFyZSA9IGkgPCAxMCA/IDAuNDk1IDogMC41MDUgKyAoaSAtIDEwKSAqIDAuMDA4O1xuICAgIGNvbnN0IGdyb3VwOiAneW91dGgnIHwgJ3dvcmtpbmcnIHwgJ3NlbmlvcicgPVxuICAgICAgaSA8IDMgPyAneW91dGgnIDogaSA8IDEzID8gJ3dvcmtpbmcnIDogJ3Nlbmlvcic7XG4gICAgcmV0dXJuIHtcbiAgICAgIGxhYmVsLFxuICAgICAgYWdlU3RhcnQ6IGkgKiA1LFxuICAgICAgbWFsZTogdG90YWwgKiAoMSAtIGZlbWFsZVNoYXJlKSxcbiAgICAgIGZlbWFsZTogdG90YWwgKiBmZW1hbGVTaGFyZSxcbiAgICAgIGdyb3VwLFxuICAgIH07XG4gIH0pO1xufVxuXG5leHBvcnQgY2xhc3MgRGVtb2dyYXBoaWNTaW11bGF0aW9uIHtcbiAgcHVibGljIHByb2ZpbGU6IE5hdGlvblByb2ZpbGU7XG4gIHB1YmxpYyBjb2hvcnRzOiBDb2hvcnRTbGljZVtdID0gW107XG4gIHB1YmxpYyBidWRnZXQ6IEJ1ZGdldEFsbG9jYXRpb24gPSB7IGhlYWx0aGNhcmU6IDI1LCBlZHVjYXRpb246IDI1LCBwZW5zaW9uczogMjUsIGVjb25vbXk6IDI1IH07XG4gIHB1YmxpYyBwb2xpY3k6IFBvbGljeVN0YXRlID0ge1xuICAgIGNvcmVTY2hvb2xzQWN0aXZlOiBmYWxzZSxcbiAgICBjYXRjaFVwQ29vbGRvd25ZZWFyczogMCxcbiAgICBzdHVkZW50U3VwcG9ydENvb2xkb3duWWVhcnM6IDAsXG4gICAgY2F0Y2hVcEFjdGl2ZVllYXJzOiAwLFxuICAgIHN0dWRlbnRTdXBwb3J0QWN0aXZlWWVhcnM6IDAsXG4gIH07XG4gIHB1YmxpYyBoaXN0b3J5OiBIaXN0b3J5UG9pbnRbXSA9IFtdO1xuICBwdWJsaWMgdHJpZ2dlcmVkV2l6YXJkczogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG4gIHB1YmxpYyBwZW5kaW5nV2l6YXJkOiBXaXphcmRFdmVudCB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgbWV0cmljczogU2ltTWV0cmljcztcblxuICBwcml2YXRlIHllYXJGbG9hdCA9IDE5NTA7XG4gIHByaXZhdGUgbGFzdFJlY29yZGVkWWVhciA9IDE5NTA7XG4gIHByaXZhdGUgaGVhbHRoSW5kZXggPSAyMjtcbiAgcHJpdmF0ZSBlZHVJbmRleCA9IDE4O1xuICBwcml2YXRlIHBlbnNpb25JbmRleCA9IDQ1O1xuICBwcml2YXRlIGVjb25JbmRleCA9IDI0O1xuICBwcml2YXRlIGZpc2NhbFJlc2VydmUgPSA2ODtcbiAgcHJpdmF0ZSBzdGFiaWxpdHkgPSA4MjtcbiAgcHJpdmF0ZSBmZXJ0aWxpdHlSYXRlID0gNi4xO1xuICBwcml2YXRlIGxpZmVFeHBlY3RhbmN5ID0gNDg7XG4gIHByaXZhdGUgYmlydGhSYXRlID0gNDM7XG4gIHByaXZhdGUgZGVhdGhSYXRlID0gMjU7XG4gIHByaXZhdGUgZ3Jvd3RoUmF0ZVBjdCA9IDEuODtcbiAgcHJpdmF0ZSBhbm51YWxCYWxhbmNlID0gMC41O1xuICBwcml2YXRlIHNjaG9vbFN0cmFpbiA9IDEwO1xuICBwcml2YXRlIHBlbnNpb25TdHJhaW4gPSA4O1xuICBwcml2YXRlIHN0YWdlOiBEZW1vZ3JhcGhpY1N0YWdlID0gMTtcbiAgcHJpdmF0ZSBzdGFnZTRTdGFibGVZZWFycyA9IDA7XG4gIHByaXZhdGUgcGVha0dsb2JhbEVxdWl2QiA9IDIuNjtcbiAgcHJpdmF0ZSB3b3JrZm9yY2VSZWFkaW5lc3MgPSAyNTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc2ltVGltZUFjY3VtID0gMDtcblxuICBjb25zdHJ1Y3Rvcihwcm9maWxlSWQgPSAnc2F2YW5uYScpIHtcbiAgICB0aGlzLnByb2ZpbGUgPSBOQVRJT05fUFJPRklMRVMuZmluZCgocCkgPT4gcC5pZCA9PT0gcHJvZmlsZUlkKSA/PyBOQVRJT05fUFJPRklMRVNbMF07XG4gICAgdGhpcy5tZXRyaWNzID0gdGhpcy5jcmVhdGVFbXB0eU1ldHJpY3MoKTtcbiAgICB0aGlzLnJlc2V0KHRoaXMucHJvZmlsZS5pZCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVtcHR5TWV0cmljcygpOiBTaW1NZXRyaWNzIHtcbiAgICByZXR1cm4ge1xuICAgICAgeWVhcjogMTk1MCxcbiAgICAgIHN0YWdlOiAxLFxuICAgICAgc3RhZ2VOYW1lOiAnU3RhZ2UgMTogSGlnaCBTdGF0aW9uYXJ5JyxcbiAgICAgIHB5cmFtaWRTaGFwZU5hbWU6ICdXaWRlIFRyaWFuZ2xlJyxcbiAgICAgIHBvcHVsYXRpb25NOiA0MixcbiAgICAgIGdsb2JhbEVxdWl2QjogMi42LFxuICAgICAgcGVha0dsb2JhbEVxdWl2QjogMi42LFxuICAgICAgYmlydGhSYXRlOiA0MyxcbiAgICAgIGRlYXRoUmF0ZTogMjUsXG4gICAgICBncm93dGhSYXRlUGN0OiAxLjgsXG4gICAgICBmZXJ0aWxpdHlSYXRlOiA2LjEsXG4gICAgICBsaWZlRXhwZWN0YW5jeTogNDgsXG4gICAgICB5b3V0aFBjdDogNDQsXG4gICAgICB3b3JraW5nUGN0OiA1MixcbiAgICAgIHNlbmlvclBjdDogNCxcbiAgICAgIHlvdXRoRGVwZW5kZW5jeVJhdGlvOiA4NCxcbiAgICAgIHNlbmlvckRlcGVuZGVuY3lSYXRpbzogOCxcbiAgICAgIHdvcmtlcnNQZXJTZW5pb3I6IDEyLFxuICAgICAgaGVhbHRoSW5kZXg6IDIyLFxuICAgICAgZWR1SW5kZXg6IDE4LFxuICAgICAgcGVuc2lvbkluZGV4OiA0NSxcbiAgICAgIGVjb25JbmRleDogMjQsXG4gICAgICBmaXNjYWxSZXNlcnZlOiA2OCxcbiAgICAgIGFubnVhbEJhbGFuY2U6IDAuNSxcbiAgICAgIHNjaG9vbFN0cmFpbjogMTAsXG4gICAgICBwZW5zaW9uU3RyYWluOiA4LFxuICAgICAgc3RhYmlsaXR5OiA4MixcbiAgICAgIHN0YWdlNFN0YWJsZVllYXJzOiAwLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBwZW5zaW9uU29sdmVuY3lZZWFyczogMzAsXG4gICAgICB3b3JrZm9yY2VSZWFkaW5lc3M6IDI1LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcmVzZXQocHJvZmlsZUlkPzogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHByb2ZpbGVJZCkge1xuICAgICAgdGhpcy5wcm9maWxlID0gTkFUSU9OX1BST0ZJTEVTLmZpbmQoKHApID0+IHAuaWQgPT09IHByb2ZpbGVJZCkgPz8gTkFUSU9OX1BST0ZJTEVTWzBdO1xuICAgIH1cbiAgICB0aGlzLmNvaG9ydHMgPSBidWlsZEluaXRpYWxDb2hvcnRzKHRoaXMucHJvZmlsZSk7XG4gICAgdGhpcy5idWRnZXQgPSB7IC4uLnRoaXMucHJvZmlsZS5pbml0aWFsQnVkZ2V0IH07XG4gICAgdGhpcy5wb2xpY3kgPSB7XG4gICAgICBjb3JlU2Nob29sc0FjdGl2ZTogZmFsc2UsXG4gICAgICBjYXRjaFVwQ29vbGRvd25ZZWFyczogMCxcbiAgICAgIHN0dWRlbnRTdXBwb3J0Q29vbGRvd25ZZWFyczogMCxcbiAgICAgIGNhdGNoVXBBY3RpdmVZZWFyczogMCxcbiAgICAgIHN0dWRlbnRTdXBwb3J0QWN0aXZlWWVhcnM6IDAsXG4gICAgfTtcbiAgICB0aGlzLnllYXJGbG9hdCA9IHRoaXMucHJvZmlsZS5zdGFydFllYXI7XG4gICAgdGhpcy5sYXN0UmVjb3JkZWRZZWFyID0gdGhpcy5wcm9maWxlLnN0YXJ0WWVhcjtcbiAgICB0aGlzLmhlYWx0aEluZGV4ID0gdGhpcy5wcm9maWxlLmluaXRpYWxIZWFsdGhJbmRleDtcbiAgICB0aGlzLmVkdUluZGV4ID0gdGhpcy5wcm9maWxlLmluaXRpYWxFZHVJbmRleDtcbiAgICB0aGlzLnBlbnNpb25JbmRleCA9IHRoaXMucHJvZmlsZS5pbml0aWFsUGVuc2lvbkluZGV4O1xuICAgIHRoaXMuZWNvbkluZGV4ID0gdGhpcy5wcm9maWxlLmluaXRpYWxFY29uSW5kZXg7XG4gICAgdGhpcy5maXNjYWxSZXNlcnZlID0gNjg7XG4gICAgdGhpcy5zdGFiaWxpdHkgPSA4NDtcbiAgICB0aGlzLmZlcnRpbGl0eVJhdGUgPSB0aGlzLnByb2ZpbGUuaW5pdGlhbEZlcnRpbGl0eTtcbiAgICB0aGlzLmxpZmVFeHBlY3RhbmN5ID0gdGhpcy5wcm9maWxlLmluaXRpYWxMaWZlRXhwZWN0YW5jeTtcbiAgICB0aGlzLnN0YWdlID0gdGhpcy5wcm9maWxlLnN0YXJ0U3RhZ2U7XG4gICAgdGhpcy5zdGFnZTRTdGFibGVZZWFycyA9IDA7XG4gICAgdGhpcy5zY2hvb2xTdHJhaW4gPSB0aGlzLnByb2ZpbGUuc3RhcnRTdGFnZSA9PT0gMiA/IDMyIDogMTA7XG4gICAgdGhpcy5wZW5zaW9uU3RyYWluID0gdGhpcy5wcm9maWxlLnN0YXJ0U3RhZ2UgPT09IDMgPyAyOCA6IDg7XG4gICAgdGhpcy53b3JrZm9yY2VSZWFkaW5lc3MgPSBjbGFtcCh0aGlzLmVkdUluZGV4ICogMC45ICsgMTAsIDE1LCA5OCk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zaW1UaW1lQWNjdW0gPSAwO1xuICAgIHRoaXMudHJpZ2dlcmVkV2l6YXJkcy5jbGVhcigpO1xuICAgIGlmICh0aGlzLnByb2ZpbGUuc3RhcnRTdGFnZSA+PSAyKSB0aGlzLnRyaWdnZXJlZFdpemFyZHMuYWRkKCdzdGFnZV8yJyk7XG4gICAgaWYgKHRoaXMucHJvZmlsZS5zdGFydFN0YWdlID49IDMpIHRoaXMudHJpZ2dlcmVkV2l6YXJkcy5hZGQoJ3N0YWdlXzMnKTtcbiAgICB0aGlzLnBlbmRpbmdXaXphcmQgPSBudWxsO1xuXG4gICAgY29uc3QgcG9wID0gdGhpcy50b3RhbFBvcHVsYXRpb25NKCk7XG4gICAgdGhpcy5wZWFrR2xvYmFsRXF1aXZCID0gcG9wICogdGhpcy5wcm9maWxlLmdsb2JhbFNjYWxlRmFjdG9yO1xuICAgIHRoaXMuYmlydGhSYXRlID0gdGhpcy5jb21wdXRlSW5pdGlhbEJpcnRoUmF0ZSgpO1xuICAgIHRoaXMuZGVhdGhSYXRlID0gdGhpcy5jb21wdXRlSW5pdGlhbERlYXRoUmF0ZSgpO1xuICAgIHRoaXMuZ3Jvd3RoUmF0ZVBjdCA9ICh0aGlzLmJpcnRoUmF0ZSAtIHRoaXMuZGVhdGhSYXRlKSAvIDEwO1xuICAgIHRoaXMuaGlzdG9yeSA9IFtcbiAgICAgIHtcbiAgICAgICAgeWVhcjogdGhpcy5wcm9maWxlLnN0YXJ0WWVhcixcbiAgICAgICAgcG9wdWxhdGlvbk06IHBvcCxcbiAgICAgICAgZ2xvYmFsRXF1aXZCOiBwb3AgKiB0aGlzLnByb2ZpbGUuZ2xvYmFsU2NhbGVGYWN0b3IsXG4gICAgICAgIGJpcnRoUmF0ZTogdGhpcy5iaXJ0aFJhdGUsXG4gICAgICAgIGRlYXRoUmF0ZTogdGhpcy5kZWF0aFJhdGUsXG4gICAgICAgIGZlcnRpbGl0eVJhdGU6IHRoaXMuZmVydGlsaXR5UmF0ZSxcbiAgICAgICAgc3RhZ2U6IHRoaXMuc3RhZ2UsXG4gICAgICB9LFxuICAgIF07XG4gICAgdGhpcy5zeW5jTWV0cmljcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlSW5pdGlhbEJpcnRoUmF0ZSgpOiBudW1iZXIge1xuICAgIHJldHVybiBjbGFtcCh0aGlzLmZlcnRpbGl0eVJhdGUgKiA3LjIsIDgsIDUwKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUluaXRpYWxEZWF0aFJhdGUoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gY2xhbXAoMzQgLSB0aGlzLmhlYWx0aEluZGV4ICogMC4yOCwgNywgMzIpO1xuICB9XG5cbiAgcHVibGljIHRvdGFsUG9wdWxhdGlvbk0oKTogbnVtYmVyIHtcbiAgICBsZXQgc3VtID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb2hvcnRzKSBzdW0gKz0gYy5tYWxlICsgYy5mZW1hbGU7XG4gICAgcmV0dXJuIHN1bTtcbiAgfVxuXG4gIC8qKlxuICAgKiBBZGp1c3Qgb25lIGJ1ZGdldCBzbGlkZXIgdG8gdGFyZ2V0VmFsICg1Li43MCkgYW5kIHByb3BvcnRpb25hbGx5IHJlYmFsYW5jZSB0aGUgb3RoZXIgdGhyZWVcbiAgICogc28gdGhlIHRvdGFsIGFsd2F5cyBzdW1zIGNsZWFubHkgdG8gMTAwJS5cbiAgICovXG4gIHB1YmxpYyBzZXRCdWRnZXRLZXkoa2V5OiBrZXlvZiBCdWRnZXRBbGxvY2F0aW9uLCB0YXJnZXRWYWw6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBjbGFtcChNYXRoLnJvdW5kKHRhcmdldFZhbCksIDUsIDcwKTtcbiAgICBjb25zdCBvdGhlcnMgPSAoWydoZWFsdGhjYXJlJywgJ2VkdWNhdGlvbicsICdwZW5zaW9ucycsICdlY29ub215J10gYXMgKGtleW9mIEJ1ZGdldEFsbG9jYXRpb24pW10pXG4gICAgICAuZmlsdGVyKChrKSA9PiBrICE9PSBrZXkpO1xuICAgIGNvbnN0IHJlbWFpbmluZ1RhcmdldCA9IDEwMCAtIGNsYW1wZWQ7XG4gICAgY29uc3QgY3VycmVudE90aGVyc1N1bSA9IG90aGVycy5yZWR1Y2UoKGFjYywgaykgPT4gYWNjICsgdGhpcy5idWRnZXRba10sIDApO1xuXG4gICAgdGhpcy5idWRnZXRba2V5XSA9IGNsYW1wZWQ7XG4gICAgaWYgKGN1cnJlbnRPdGhlcnNTdW0gPD0gMCkge1xuICAgICAgY29uc3QgZWFjaCA9IE1hdGguZmxvb3IocmVtYWluaW5nVGFyZ2V0IC8gMyk7XG4gICAgICBvdGhlcnMuZm9yRWFjaCgoaywgaWR4KSA9PiB7XG4gICAgICAgIHRoaXMuYnVkZ2V0W2tdID0gaWR4ID09PSAyID8gcmVtYWluaW5nVGFyZ2V0IC0gZWFjaCAqIDIgOiBlYWNoO1xuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgbGV0IGFzc2lnbmVkID0gMDtcbiAgICBvdGhlcnMuZm9yRWFjaCgoaywgaWR4KSA9PiB7XG4gICAgICBpZiAoaWR4ID09PSBvdGhlcnMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLmJ1ZGdldFtrXSA9IGNsYW1wKHJlbWFpbmluZ1RhcmdldCAtIGFzc2lnbmVkLCA1LCA4NSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzaGFyZSA9IE1hdGgubWF4KDUsIE1hdGgucm91bmQoKHRoaXMuYnVkZ2V0W2tdIC8gY3VycmVudE90aGVyc1N1bSkgKiByZW1haW5pbmdUYXJnZXQpKTtcbiAgICAgICAgdGhpcy5idWRnZXRba10gPSBzaGFyZTtcbiAgICAgICAgYXNzaWduZWQgKz0gc2hhcmU7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBGaW5hbCBleGFjdC0xMDAgY29ycmVjdGlvblxuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5idWRnZXQuaGVhbHRoY2FyZSArIHRoaXMuYnVkZ2V0LmVkdWNhdGlvbiArIHRoaXMuYnVkZ2V0LnBlbnNpb25zICsgdGhpcy5idWRnZXQuZWNvbm9teTtcbiAgICBpZiAodG90YWwgIT09IDEwMCkge1xuICAgICAgY29uc3QgZGlmZiA9IDEwMCAtIHRvdGFsO1xuICAgICAgdGhpcy5idWRnZXRbb3RoZXJzWzBdXSA9IGNsYW1wKHRoaXMuYnVkZ2V0W290aGVyc1swXV0gKyBkaWZmLCA1LCA4NSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldEJ1ZGdldFBhcnRpYWwocGFydGlhbDogUGFydGlhbDxCdWRnZXRBbGxvY2F0aW9uPik6IHZvaWQge1xuICAgIGNvbnN0IGtleXMgPSBPYmplY3Qua2V5cyhwYXJ0aWFsKSBhcyAoa2V5b2YgQnVkZ2V0QWxsb2NhdGlvbilbXTtcbiAgICBmb3IgKGNvbnN0IGsgb2Yga2V5cykge1xuICAgICAgY29uc3QgdmFsID0gcGFydGlhbFtrXTtcbiAgICAgIGlmICh0eXBlb2YgdmFsID09PSAnbnVtYmVyJykgdGhpcy5zZXRCdWRnZXRLZXkoaywgdmFsKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlQ29yZVNjaG9vbHMoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5wb2xpY3kuY29yZVNjaG9vbHNBY3RpdmUgPSAhdGhpcy5wb2xpY3kuY29yZVNjaG9vbHNBY3RpdmU7XG4gICAgdGhpcy5zeW5jTWV0cmljcygpO1xuICAgIHJldHVybiB0aGlzLnBvbGljeS5jb3JlU2Nob29sc0FjdGl2ZTtcbiAgfVxuXG4gIHB1YmxpYyBhY3RpdmF0ZUNhdGNoVXBHcmFudHMoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucG9saWN5LmNhdGNoVXBDb29sZG93blllYXJzID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMucG9saWN5LmNhdGNoVXBDb29sZG93blllYXJzID0gMTA7XG4gICAgdGhpcy5wb2xpY3kuY2F0Y2hVcEFjdGl2ZVllYXJzID0gNTtcbiAgICB0aGlzLmhlYWx0aEluZGV4ID0gY2xhbXAodGhpcy5oZWFsdGhJbmRleCArIDYuNSwgMCwgMTAwKTtcbiAgICB0aGlzLmVkdUluZGV4ID0gY2xhbXAodGhpcy5lZHVJbmRleCArIDcuNSwgMCwgMTAwKTtcbiAgICB0aGlzLnBlbnNpb25JbmRleCA9IGNsYW1wKHRoaXMucGVuc2lvbkluZGV4ICsgNSwgMCwgMTAwKTtcbiAgICB0aGlzLnNjaG9vbFN0cmFpbiA9IGNsYW1wKHRoaXMuc2Nob29sU3RyYWluIC0gMTgsIDAsIDEwMCk7XG4gICAgdGhpcy5wZW5zaW9uU3RyYWluID0gY2xhbXAodGhpcy5wZW5zaW9uU3RyYWluIC0gMTYsIDAsIDEwMCk7XG4gICAgdGhpcy5zdGFiaWxpdHkgPSBjbGFtcCh0aGlzLnN0YWJpbGl0eSArIDgsIDAsIDEwMCk7XG4gICAgdGhpcy5maXNjYWxSZXNlcnZlID0gY2xhbXAodGhpcy5maXNjYWxSZXNlcnZlIC0gMTAsIDUsIDEwMCk7XG4gICAgdGhpcy5zeW5jTWV0cmljcygpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGFjdGl2YXRlU3R1ZGVudFN1cHBvcnQoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucG9saWN5LnN0dWRlbnRTdXBwb3J0Q29vbGRvd25ZZWFycyA+IDApIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnBvbGljeS5zdHVkZW50U3VwcG9ydENvb2xkb3duWWVhcnMgPSA4O1xuICAgIHRoaXMucG9saWN5LnN0dWRlbnRTdXBwb3J0QWN0aXZlWWVhcnMgPSA2O1xuICAgIHRoaXMuZWR1SW5kZXggPSBjbGFtcCh0aGlzLmVkdUluZGV4ICsgNiwgMCwgMTAwKTtcbiAgICB0aGlzLnNjaG9vbFN0cmFpbiA9IGNsYW1wKHRoaXMuc2Nob29sU3RyYWluIC0gMjQsIDAsIDEwMCk7XG4gICAgdGhpcy53b3JrZm9yY2VSZWFkaW5lc3MgPSBjbGFtcCh0aGlzLndvcmtmb3JjZVJlYWRpbmVzcyArIDEyLCAwLCAxMDApO1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gY2xhbXAodGhpcy5zdGFiaWxpdHkgKyA1LCAwLCAxMDApO1xuICAgIHRoaXMuc3luY01ldHJpY3MoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBBZHZhbmNlIHRoZSBzaW11bGF0aW9uIGJ5IGR0WWVhcnMgKHR5cGljYWxseSAwLjA1Li4wLjI1IHllYXJzIHBlciBmcmFtZSwgb3IgMTAgeWVhcnMgZm9yIGEgZGVjYWRlIHN0ZXApLlxuICAgKiBSZXR1cm5zIGFueSBuZXdseSB0cmlnZ2VyZWQgbWlsZXN0b25lIHN0YXR1czogJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJyB8IG51bGwuXG4gICAqL1xuICBwdWJsaWMgc3RlcFllYXJzKGR0WWVhcnM6IG51bWJlciwgYWxsb3dXaXphcmRzID0gdHJ1ZSk6ICd2aWN0b3J5JyB8ICdnYW1lb3ZlcicgfCBudWxsIHtcbiAgICAvLyBCcmVhayBsYXJnZSBzdGVwcyAoZS5nLiArMTAgeWVhcnMpIGludG8gMC41LXllYXIgc3ViLXN0ZXBzIGZvciBzbW9vdGggZGVtb2dyYXBoaWMgYWNjdXJhY3lcbiAgICBjb25zdCBzdWJTdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChkdFllYXJzIC8gMC41KSk7XG4gICAgY29uc3QgaCA9IGR0WWVhcnMgLyBzdWJTdGVwcztcblxuICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc3ViU3RlcHM7IHMrKykge1xuICAgICAgdGhpcy5zdGVwU2luZ2xlKGgsIGFsbG93V2l6YXJkcyk7XG4gICAgICBjb25zdCBvdXRjb21lID0gdGhpcy5jaGVja091dGNvbWUoKTtcbiAgICAgIGlmIChvdXRjb21lKSByZXR1cm4gb3V0Y29tZTtcbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW5nbGUoZHQ6IG51bWJlciwgYWxsb3dXaXphcmRzOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy55ZWFyRmxvYXQgKz0gZHQ7XG4gICAgdGhpcy5zaW1UaW1lQWNjdW0gKz0gZHQ7XG5cbiAgICAvLyBDb29sZG93bnMgJiBhY3RpdmUgcG9saWN5IGR1cmF0aW9uc1xuICAgIHRoaXMucG9saWN5LmNhdGNoVXBDb29sZG93blllYXJzID0gTWF0aC5tYXgoMCwgdGhpcy5wb2xpY3kuY2F0Y2hVcENvb2xkb3duWWVhcnMgLSBkdCk7XG4gICAgdGhpcy5wb2xpY3kuc3R1ZGVudFN1cHBvcnRDb29sZG93blllYXJzID0gTWF0aC5tYXgoMCwgdGhpcy5wb2xpY3kuc3R1ZGVudFN1cHBvcnRDb29sZG93blllYXJzIC0gZHQpO1xuICAgIHRoaXMucG9saWN5LmNhdGNoVXBBY3RpdmVZZWFycyA9IE1hdGgubWF4KDAsIHRoaXMucG9saWN5LmNhdGNoVXBBY3RpdmVZZWFycyAtIGR0KTtcbiAgICB0aGlzLnBvbGljeS5zdHVkZW50U3VwcG9ydEFjdGl2ZVllYXJzID0gTWF0aC5tYXgoMCwgdGhpcy5wb2xpY3kuc3R1ZGVudFN1cHBvcnRBY3RpdmVZZWFycyAtIGR0KTtcblxuICAgIC8vIENvbXB1dGUgY3VycmVudCBkZW1vZ3JhcGhpYyBzaGFyZXNcbiAgICBsZXQgeW91dGhQb3AgPSAwO1xuICAgIGxldCB3b3JraW5nUG9wID0gMDtcbiAgICBsZXQgc2VuaW9yUG9wID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb2hvcnRzKSB7XG4gICAgICBjb25zdCB0ID0gYy5tYWxlICsgYy5mZW1hbGU7XG4gICAgICBpZiAoYy5ncm91cCA9PT0gJ3lvdXRoJykgeW91dGhQb3AgKz0gdDtcbiAgICAgIGVsc2UgaWYgKGMuZ3JvdXAgPT09ICd3b3JraW5nJykgd29ya2luZ1BvcCArPSB0O1xuICAgICAgZWxzZSBzZW5pb3JQb3AgKz0gdDtcbiAgICB9XG4gICAgY29uc3QgdG90YWxQb3AgPSBNYXRoLm1heCgxLCB5b3V0aFBvcCArIHdvcmtpbmdQb3AgKyBzZW5pb3JQb3ApO1xuICAgIGNvbnN0IHlvdXRoU2hhcmUgPSB5b3V0aFBvcCAvIHRvdGFsUG9wO1xuICAgIGNvbnN0IHdvcmtpbmdTaGFyZSA9IHdvcmtpbmdQb3AgLyB0b3RhbFBvcDtcbiAgICBjb25zdCBzZW5pb3JTaGFyZSA9IHNlbmlvclBvcCAvIHRvdGFsUG9wO1xuXG4gICAgLy8gRWZmZWN0aXZlIGZ1bmRpbmcgcG93ZXIgc2NhbGVzIG1vZGVzdGx5IHdpdGggRWNvbm9teSAmIEZpc2NhbCBSZXNlcnZlXG4gICAgY29uc3QgZmlzY2FsTXVsdGlwbGllciA9IDAuNzIgKyAodGhpcy5lY29uSW5kZXggLyAxMDApICogMC40MiArICh0aGlzLmZpc2NhbFJlc2VydmUgLyAxMDApICogMC4xNjtcbiAgICBjb25zdCBncmFudEJvb3N0ID0gdGhpcy5wb2xpY3kuY2F0Y2hVcEFjdGl2ZVllYXJzID4gMCA/IDEuMjUgOiAxLjA7XG4gICAgY29uc3Qgc3R1ZGVudEJvb3N0ID0gdGhpcy5wb2xpY3kuc3R1ZGVudFN1cHBvcnRBY3RpdmVZZWFycyA+IDAgPyAxLjMyIDogMS4wO1xuXG4gICAgLy8gMS4gVXBkYXRlIHBpbGxhciBpbmRpY2VzICgwLi4xMDApXG4gICAgLy8gSGVhbHRoY2FyZSBncm93cyBzdHJvbmdseSB3aXRoIGJ1ZGdldCA+PSAyMFxuICAgIGNvbnN0IGhlYWx0aFRhcmdldCA9IGNsYW1wKHRoaXMuYnVkZ2V0LmhlYWx0aGNhcmUgKiAzLjEgKiBmaXNjYWxNdWx0aXBsaWVyICogZ3JhbnRCb29zdCwgMTUsIDk4KTtcbiAgICB0aGlzLmhlYWx0aEluZGV4ICs9IChoZWFsdGhUYXJnZXQgLSB0aGlzLmhlYWx0aEluZGV4KSAqIDAuMDg1ICogZHQ7XG5cbiAgICAvLyBFZHVjYXRpb24gZmFjZXMgZXh0cmEgZGVtYW5kIHdoZW4geW91dGhTaGFyZSBpcyBoaWdoIChZb3V0aCBCb29tKVxuICAgIGNvbnN0IHlvdXRoRGVtYW5kID0gMC42NSArIHlvdXRoU2hhcmUgKiAxLjQ1OyAvLyBIaWdoZXIgZHVyaW5nIFN0YWdlIDJcbiAgICBjb25zdCBjb3JlU2Nob29sUmVsaWVmID0gdGhpcy5wb2xpY3kuY29yZVNjaG9vbHNBY3RpdmUgPyAwLjc0IDogMS4wO1xuICAgIGNvbnN0IGVmZmVjdGl2ZUVkdUJ1ZGdldCA9ICh0aGlzLmJ1ZGdldC5lZHVjYXRpb24gKiBmaXNjYWxNdWx0aXBsaWVyICogZ3JhbnRCb29zdCAqIHN0dWRlbnRCb29zdCkgLyAoeW91dGhEZW1hbmQgKiBjb3JlU2Nob29sUmVsaWVmKTtcbiAgICBjb25zdCBlZHVUYXJnZXQgPSBjbGFtcChlZmZlY3RpdmVFZHVCdWRnZXQgKiAzLjA1LCAxMiwgOTgpO1xuICAgIHRoaXMuZWR1SW5kZXggKz0gKGVkdVRhcmdldCAtIHRoaXMuZWR1SW5kZXgpICogMC4wNzUgKiBkdDtcblxuICAgIC8vIFBlbnNpb25zIGZhY2UgZXh0cmEgZGVtYW5kIHdoZW4gc2VuaW9yU2hhcmUgY2xpbWJzIChTdGFnZSA0IEFnaW5nIENydW5jaClcbiAgICBjb25zdCBzZW5pb3JEZW1hbmQgPSAwLjQ4ICsgc2VuaW9yU2hhcmUgKiAzLjI7XG4gICAgY29uc3QgZWZmZWN0aXZlUGVuc2lvbkJ1ZGdldCA9ICh0aGlzLmJ1ZGdldC5wZW5zaW9ucyAqIGZpc2NhbE11bHRpcGxpZXIgKiBncmFudEJvb3N0KSAvIHNlbmlvckRlbWFuZDtcbiAgICBjb25zdCBwZW5zaW9uVGFyZ2V0ID0gY2xhbXAoZWZmZWN0aXZlUGVuc2lvbkJ1ZGdldCAqIDMuMjUsIDEwLCA5OCk7XG4gICAgdGhpcy5wZW5zaW9uSW5kZXggKz0gKHBlbnNpb25UYXJnZXQgLSB0aGlzLnBlbnNpb25JbmRleCkgKiAwLjA5ICogZHQ7XG5cbiAgICAvLyBFY29ub215IGJlbmVmaXRzIGZyb20gd29ya2luZy1hZ2Ugc2hhcmUgKERlbW9ncmFwaGljIERpdmlkZW5kISkgYW5kIHdvcmtmb3JjZSByZWFkaW5lc3NcbiAgICBjb25zdCBkaXZpZGVuZEJvbnVzID0gd29ya2luZ1NoYXJlID4gMC41OCA/IDEgKyAod29ya2luZ1NoYXJlIC0gMC41OCkgKiAxLjggOiAxLjA7XG4gICAgY29uc3QgY29yZVNjaG9vbEVjb25QZW5hbHR5ID0gdGhpcy5wb2xpY3kuY29yZVNjaG9vbHNBY3RpdmUgPyAwLjk2IDogMS4wO1xuICAgIGNvbnN0IGVjb25UYXJnZXQgPSBjbGFtcChcbiAgICAgIHRoaXMuYnVkZ2V0LmVjb25vbXkgKiAyLjkgKiBkaXZpZGVuZEJvbnVzICogKDAuNzUgKyB0aGlzLndvcmtmb3JjZVJlYWRpbmVzcyAvIDI2MCkgKiBjb3JlU2Nob29sRWNvblBlbmFsdHksXG4gICAgICAxNSxcbiAgICAgIDk4XG4gICAgKTtcbiAgICB0aGlzLmVjb25JbmRleCArPSAoZWNvblRhcmdldCAtIHRoaXMuZWNvbkluZGV4KSAqIDAuMDcgKiBkdDtcblxuICAgIC8vIFdvcmtmb3JjZSByZWFkaW5lc3MgdHJhY2tzIEVkdWNhdGlvbiArIFN0dWRlbnQgU3VwcG9ydFxuICAgIGNvbnN0IHJlYWR5VGFyZ2V0ID0gY2xhbXAodGhpcy5lZHVJbmRleCAqIDAuODUgKyB0aGlzLmhlYWx0aEluZGV4ICogMC4xOCArICh0aGlzLnBvbGljeS5zdHVkZW50U3VwcG9ydEFjdGl2ZVllYXJzID4gMCA/IDEwIDogMCksIDE1LCA5OSk7XG4gICAgdGhpcy53b3JrZm9yY2VSZWFkaW5lc3MgKz0gKHJlYWR5VGFyZ2V0IC0gdGhpcy53b3JrZm9yY2VSZWFkaW5lc3MpICogMC4wOSAqIGR0O1xuXG4gICAgLy8gMi4gU3RyYWluIG1ldGVycyAoU2Nob29sIFN0cmFpbiAmIFBlbnNpb24gU3RyYWluKVxuICAgIGNvbnN0IHNjaG9vbEdhcCA9IE1hdGgubWF4KDAsIHlvdXRoU2hhcmUgKiA5MiAtIHRoaXMuYnVkZ2V0LmVkdWNhdGlvbiAqICh0aGlzLnBvbGljeS5jb3JlU2Nob29sc0FjdGl2ZSA/IDEuMzggOiAxLjApICogc3R1ZGVudEJvb3N0KTtcbiAgICBjb25zdCB0YXJnZXRTY2hvb2xTdHJhaW4gPSBjbGFtcChzY2hvb2xHYXAgKiAyLjUgLSAodGhpcy5lZHVJbmRleCA+IDY1ID8gMTAgOiAwKSwgMCwgOTUpO1xuICAgIHRoaXMuc2Nob29sU3RyYWluICs9ICh0YXJnZXRTY2hvb2xTdHJhaW4gLSB0aGlzLnNjaG9vbFN0cmFpbikgKiAwLjE2ICogZHQ7XG5cbiAgICBjb25zdCBwZW5zaW9uR2FwID0gTWF0aC5tYXgoMCwgc2VuaW9yU2hhcmUgKiAxNTUgLSB0aGlzLmJ1ZGdldC5wZW5zaW9ucyAqIDEuMTIgKiBncmFudEJvb3N0KTtcbiAgICBjb25zdCB0YXJnZXRQZW5zaW9uU3RyYWluID0gY2xhbXAocGVuc2lvbkdhcCAqIDIuNiAtICh0aGlzLnBlbnNpb25JbmRleCA+IDY4ID8gMTIgOiAwKSwgMCwgOTUpO1xuICAgIHRoaXMucGVuc2lvblN0cmFpbiArPSAodGFyZ2V0UGVuc2lvblN0cmFpbiAtIHRoaXMucGVuc2lvblN0cmFpbikgKiAwLjE2ICogZHQ7XG5cbiAgICAvLyAzLiBGaXNjYWwgUmVzZXJ2ZSAmIE5hdGlvbmFsIFN0YWJpbGl0eVxuICAgIGNvbnN0IHRheFJldmVudWUgPSB3b3JraW5nU2hhcmUgKiA0OCArIHRoaXMuZWNvbkluZGV4ICogMC4zNDtcbiAgICBjb25zdCBzb2NpYWxDb3N0ID0geW91dGhTaGFyZSAqIDI0ICsgc2VuaW9yU2hhcmUgKiA0NiArICh0aGlzLnNjaG9vbFN0cmFpbiArIHRoaXMucGVuc2lvblN0cmFpbikgKiAwLjEyO1xuICAgIHRoaXMuYW5udWFsQmFsYW5jZSA9IGNsYW1wKCh0YXhSZXZlbnVlIC0gc29jaWFsQ29zdCkgKiAwLjIyLCAtNiwgNik7XG4gICAgdGhpcy5maXNjYWxSZXNlcnZlID0gY2xhbXAodGhpcy5maXNjYWxSZXNlcnZlICsgdGhpcy5hbm51YWxCYWxhbmNlICogZHQgKiAwLjg1LCAwLCAxMDApO1xuXG4gICAgY29uc3Qgc3RyYWluUGVuYWx0eSA9XG4gICAgICAodGhpcy5zY2hvb2xTdHJhaW4gPiA1NSA/ICh0aGlzLnNjaG9vbFN0cmFpbiAtIDU1KSAqIDAuMDkgOiAwKSArXG4gICAgICAodGhpcy5wZW5zaW9uU3RyYWluID4gNTUgPyAodGhpcy5wZW5zaW9uU3RyYWluIC0gNTUpICogMC4xIDogMCkgK1xuICAgICAgKHRoaXMuZmlzY2FsUmVzZXJ2ZSA8IDE1ID8gKDE1IC0gdGhpcy5maXNjYWxSZXNlcnZlKSAqIDAuMTQgOiAwKTtcbiAgICBjb25zdCBoZWFsdGhSZWNvdmVyeSA9ICh0aGlzLmhlYWx0aEluZGV4ICsgdGhpcy5lZHVJbmRleCArIHRoaXMucGVuc2lvbkluZGV4KSAvIDMwMDtcbiAgICB0aGlzLnN0YWJpbGl0eSA9IGNsYW1wKHRoaXMuc3RhYmlsaXR5ICsgKGhlYWx0aFJlY292ZXJ5ICogMi42IC0gc3RyYWluUGVuYWx0eSkgKiBkdCwgMCwgMTAwKTtcblxuICAgIC8vIDQuIFZpdGFsIFJhdGVzOiBMaWZlIEV4cGVjdGFuY3kgJiBUb3RhbCBGZXJ0aWxpdHkgUmF0ZSAoVEZSKVxuICAgIGNvbnN0IHRhcmdldExpZmVFeHAgPSBjbGFtcCg0NiArIHRoaXMuaGVhbHRoSW5kZXggKiAwLjM5LCA0NSwgODUpO1xuICAgIHRoaXMubGlmZUV4cGVjdGFuY3kgKz0gKHRhcmdldExpZmVFeHAgLSB0aGlzLmxpZmVFeHBlY3RhbmN5KSAqIDAuMDkgKiBkdDtcblxuICAgIC8vIEZlcnRpbGl0eSBkcm9wcyBhcyBFZHVjYXRpb24gKHdvbWVuJ3MgZW1wb3dlcm1lbnQpIEFORCBDaGlsZCBTdXJ2aXZhbCAoaGVhbHRoKSByaXNlIVxuICAgIC8vIE1vZGVscyB0aGUgcmVhbCBkZW1vZ3JhcGhpYyB0cmFuc2l0aW9uOiB+Ni4xIGtpZHMvZmFtaWx5IC0+IH4yLjA1IGtpZHMvZmFtaWx5XG4gICAgY29uc3QgdHJhbnNpdGlvblByb2dyZXNzID0gY2xhbXAoKHRoaXMuZWR1SW5kZXggKiAwLjY4ICsgdGhpcy5oZWFsdGhJbmRleCAqIDAuMzIgLSAxNCkgLyA2OCwgMCwgMSk7XG4gICAgY29uc3Qgc3RyYWluRHJhZyA9IHRoaXMuc2Nob29sU3RyYWluID4gNjUgPyAwLjQ1IDogMDtcbiAgICBjb25zdCB0YXJnZXRGZXJ0aWxpdHkgPSBjbGFtcCg2LjE1IC0gdHJhbnNpdGlvblByb2dyZXNzICogNC4xOCArIHN0cmFpbkRyYWcsIDEuODIsIDYuNCk7XG4gICAgdGhpcy5mZXJ0aWxpdHlSYXRlICs9ICh0YXJnZXRGZXJ0aWxpdHkgLSB0aGlzLmZlcnRpbGl0eVJhdGUpICogMC4xMSAqIGR0O1xuXG4gICAgLy8gNS4gQWR2YW5jZSAxOCBmaXZlLXllYXIgY29ob3J0cyBjb250aW51b3VzbHkhXG4gICAgLy8gRWFjaCA1LXllYXIgYnJhY2tldCBhZ2VzIGludG8gdGhlIG5leHQgYXQgcmF0ZSBkdCAvIDVcbiAgICBjb25zdCBhZ2luZ1JhdGUgPSBkdCAvIDU7XG4gICAgY29uc3QgY2hpbGRNb3J0UGVyWWVhciA9IGNsYW1wKDAuMDMyIC0gKHRoaXMuaGVhbHRoSW5kZXggLyAxMDApICogMC4wMzA4LCAwLjAwMSwgMC4wMzUpO1xuICAgIGNvbnN0IGFkdWx0TW9ydEJhc2UgPSBjbGFtcCgwLjAxMSAtICh0aGlzLmhlYWx0aEluZGV4IC8gMTAwKSAqIDAuMDA5MiwgMC4wMDEsIDAuMDE0KTtcbiAgICBjb25zdCBzZW5pb3JNb3J0QmFzZSA9IGNsYW1wKDAuMDc4IC0gKHRoaXMubGlmZUV4cGVjdGFuY3kgLSA0OCkgKiAwLjAwMTQ1LCAwLjAyMiwgMC4wOSk7XG5cbiAgICAvLyBSZXByb2R1Y3RpdmUgd29tZW4gKGFnZXMgMTVcdTIwMTM0NCA9PiBjb2hvcnQgaW5kaWNlcyAzLi44KVxuICAgIGxldCBmZXJ0aWxlV29tZW4gPSAwO1xuICAgIGZvciAobGV0IGkgPSAzOyBpIDw9IDg7IGkrKykge1xuICAgICAgZmVydGlsZVdvbWVuICs9IHRoaXMuY29ob3J0c1tpXS5mZW1hbGU7XG4gICAgfVxuICAgIC8vIEFubnVhbCBiaXJ0aHMgPSBmZXJ0aWxlV29tZW4gKiAoVEZSIC8gMzAgeWVhcnMgb2YgZmVydGlsZSB3aW5kb3cpXG4gICAgY29uc3QgYW5udWFsQmlydGhzID0gZmVydGlsZVdvbWVuICogKHRoaXMuZmVydGlsaXR5UmF0ZSAvIDMwKSAqIGR0O1xuICAgIGxldCB0b3RhbERlYXRocyA9IDA7XG5cbiAgICBjb25zdCBuZXh0TWFsZSA9IG5ldyBBcnJheTxudW1iZXI+KDE4KS5maWxsKDApO1xuICAgIGNvbnN0IG5leHRGZW1hbGUgPSBuZXcgQXJyYXk8bnVtYmVyPigxOCkuZmlsbCgwKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29ob3J0c1tpXTtcbiAgICAgIGxldCBtb3J0UmF0ZSA9IGFkdWx0TW9ydEJhc2U7XG4gICAgICBpZiAoaSA9PT0gMCkgbW9ydFJhdGUgPSBjaGlsZE1vcnRQZXJZZWFyO1xuICAgICAgZWxzZSBpZiAoaSA8IDMpIG1vcnRSYXRlID0gY2hpbGRNb3J0UGVyWWVhciAqIDAuMztcbiAgICAgIGVsc2UgaWYgKGkgPj0gMTMpIG1vcnRSYXRlID0gc2VuaW9yTW9ydEJhc2UgKiAoMSArIChpIC0gMTMpICogMC40Mik7XG4gICAgICBlbHNlIGlmIChpID49IDEwKSBtb3J0UmF0ZSA9IGFkdWx0TW9ydEJhc2UgKiAoMS40ICsgKGkgLSAxMCkgKiAwLjQ1KTtcblxuICAgICAgY29uc3QgbWFsZVN1cnYgPSBNYXRoLm1heCgwLCAxIC0gbW9ydFJhdGUgKiAxLjA2ICogZHQpO1xuICAgICAgY29uc3QgZmVtYWxlU3VydiA9IE1hdGgubWF4KDAsIDEgLSBtb3J0UmF0ZSAqIDAuOTQgKiBkdCk7XG5cbiAgICAgIGNvbnN0IG1BZnRlckRlYXRoID0gYy5tYWxlICogbWFsZVN1cnY7XG4gICAgICBjb25zdCBmQWZ0ZXJEZWF0aCA9IGMuZmVtYWxlICogZmVtYWxlU3VydjtcbiAgICAgIHRvdGFsRGVhdGhzICs9IChjLm1hbGUgLSBtQWZ0ZXJEZWF0aCkgKyAoYy5mZW1hbGUgLSBmQWZ0ZXJEZWF0aCk7XG5cbiAgICAgIGlmIChpIDwgMTcpIHtcbiAgICAgICAgY29uc3QgbUFnZU91dCA9IG1BZnRlckRlYXRoICogYWdpbmdSYXRlO1xuICAgICAgICBjb25zdCBmQWdlT3V0ID0gZkFmdGVyRGVhdGggKiBhZ2luZ1JhdGU7XG4gICAgICAgIG5leHRNYWxlW2ldICs9IG1BZnRlckRlYXRoIC0gbUFnZU91dDtcbiAgICAgICAgbmV4dEZlbWFsZVtpXSArPSBmQWZ0ZXJEZWF0aCAtIGZBZ2VPdXQ7XG4gICAgICAgIG5leHRNYWxlW2kgKyAxXSArPSBtQWdlT3V0O1xuICAgICAgICBuZXh0RmVtYWxlW2kgKyAxXSArPSBmQWdlT3V0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gODUrIG9wZW4tZW5kZWQgY29ob3J0XG4gICAgICAgIG5leHRNYWxlW2ldICs9IG1BZnRlckRlYXRoICogTWF0aC5tYXgoMCwgMSAtIDAuMTYgKiBkdCk7XG4gICAgICAgIG5leHRGZW1hbGVbaV0gKz0gZkFmdGVyRGVhdGggKiBNYXRoLm1heCgwLCAxIC0gMC4xMyAqIGR0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZGQgbmV3Ym9ybnMgaW50byAwXHUyMDEzNCBjb2hvcnRcbiAgICBuZXh0TWFsZVswXSArPSBhbm51YWxCaXJ0aHMgKiAwLjUwODtcbiAgICBuZXh0RmVtYWxlWzBdICs9IGFubnVhbEJpcnRocyAqIDAuNDkyO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICB0aGlzLmNvaG9ydHNbaV0ubWFsZSA9IE1hdGgubWF4KDAuMDEsIG5leHRNYWxlW2ldKTtcbiAgICAgIHRoaXMuY29ob3J0c1tpXS5mZW1hbGUgPSBNYXRoLm1heCgwLjAxLCBuZXh0RmVtYWxlW2ldKTtcbiAgICB9XG5cbiAgICBjb25zdCBuZXdQb3AgPSB0aGlzLnRvdGFsUG9wdWxhdGlvbk0oKTtcbiAgICB0aGlzLmJpcnRoUmF0ZSA9IGNsYW1wKChhbm51YWxCaXJ0aHMgLyBkdCAvIE1hdGgubWF4KDEsIHRvdGFsUG9wKSkgKiAxMDAwLCA2LCA1Mik7XG4gICAgdGhpcy5kZWF0aFJhdGUgPSBjbGFtcCgodG90YWxEZWF0aHMgLyBkdCAvIE1hdGgubWF4KDEsIHRvdGFsUG9wKSkgKiAxMDAwLCA1LCAzNik7XG4gICAgdGhpcy5ncm93dGhSYXRlUGN0ID0gKHRoaXMuYmlydGhSYXRlIC0gdGhpcy5kZWF0aFJhdGUpIC8gMTA7XG5cbiAgICAvLyA2LiBTdGFnZSBQcm9ncmVzc2lvbiAoMSAtPiAyIC0+IDMgLT4gNClcbiAgICBjb25zdCBwcmV2U3RhZ2UgPSB0aGlzLnN0YWdlO1xuICAgIGlmICh0aGlzLnN0YWdlID09PSAxICYmICh0aGlzLmRlYXRoUmF0ZSA8IDE3LjUgfHwgdGhpcy5oZWFsdGhJbmRleCA+PSA0NikpIHtcbiAgICAgIHRoaXMuc3RhZ2UgPSAyO1xuICAgIH1cbiAgICBpZiAodGhpcy5zdGFnZSA9PT0gMiAmJiAodGhpcy5mZXJ0aWxpdHlSYXRlIDw9IDMuNjUgfHwgdGhpcy5lZHVJbmRleCA+PSA1NCkpIHtcbiAgICAgIHRoaXMuc3RhZ2UgPSAzO1xuICAgIH1cbiAgICBpZiAodGhpcy5zdGFnZSA9PT0gMyAmJiB0aGlzLmZlcnRpbGl0eVJhdGUgPD0gMi4zOCAmJiB0aGlzLmRlYXRoUmF0ZSA8PSAxMy41KSB7XG4gICAgICB0aGlzLnN0YWdlID0gNDtcbiAgICB9XG5cbiAgICAvLyBTdGFnZSA0IHN0YWJpbGl6YXRpb24gcHJvZ3Jlc3MgKG5lZWRzIGZlcnRpbGl0eSBuZWFyIHJlcGxhY2VtZW50ICYgaGVhbHRoeSBzdGFiaWxpdHkpXG4gICAgaWYgKHRoaXMuc3RhZ2UgPT09IDQpIHtcbiAgICAgIGNvbnN0IGlzQmFsYW5jZWQgPVxuICAgICAgICB0aGlzLmZlcnRpbGl0eVJhdGUgPD0gMi4zOCAmJlxuICAgICAgICB0aGlzLmdyb3d0aFJhdGVQY3QgPj0gLTAuNiAmJlxuICAgICAgICB0aGlzLmdyb3d0aFJhdGVQY3QgPD0gMC43NSAmJlxuICAgICAgICB0aGlzLnN0YWJpbGl0eSA+PSA0NSAmJlxuICAgICAgICB0aGlzLnBlbnNpb25TdHJhaW4gPD0gNjU7XG4gICAgICBpZiAoaXNCYWxhbmNlZCkge1xuICAgICAgICB0aGlzLnN0YWdlNFN0YWJsZVllYXJzICs9IGR0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdGFnZTRTdGFibGVZZWFycyA9IE1hdGgubWF4KDAsIHRoaXMuc3RhZ2U0U3RhYmxlWWVhcnMgLSBkdCAqIDAuMzUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyYWNrIHBlYWsgZ2xvYmFsIGVxdWl2YWxlbnRcbiAgICBjb25zdCBnbG9iYWxCID0gbmV3UG9wICogdGhpcy5wcm9maWxlLmdsb2JhbFNjYWxlRmFjdG9yO1xuICAgIGlmIChnbG9iYWxCID4gdGhpcy5wZWFrR2xvYmFsRXF1aXZCKSB0aGlzLnBlYWtHbG9iYWxFcXVpdkIgPSBnbG9iYWxCO1xuXG4gICAgLy8gU2NvcmUgYWNjdW11bGF0ZXMgYmFzZWQgb24gc3RhZ2UgcHJvZ3Jlc3MsIGxpdGVyYWN5L2hlYWx0aC9wZW5zaW9uIGJhbGFuY2UsIGFuZCBzdGFiaWxpdHlcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5yb3VuZChcbiAgICAgICh0aGlzLnN0YWdlIC0gMSkgKiAyNTAgK1xuICAgICAgdGhpcy5zdGFnZTRTdGFibGVZZWFycyAqIDM1ICtcbiAgICAgICh0aGlzLmhlYWx0aEluZGV4ICsgdGhpcy5lZHVJbmRleCArIHRoaXMucGVuc2lvbkluZGV4ICsgdGhpcy5zdGFiaWxpdHkpICogMS41XG4gICAgKTtcblxuICAgIC8vIFJlY29yZCBoaXN0b3J5IGV2ZXJ5IGludGVnZXIgeWVhclxuICAgIGNvbnN0IGludFllYXIgPSBNYXRoLmZsb29yKHRoaXMueWVhckZsb2F0KTtcbiAgICBpZiAoaW50WWVhciA+IHRoaXMubGFzdFJlY29yZGVkWWVhcikge1xuICAgICAgdGhpcy5sYXN0UmVjb3JkZWRZZWFyID0gaW50WWVhcjtcbiAgICAgIHRoaXMuaGlzdG9yeS5wdXNoKHtcbiAgICAgICAgeWVhcjogaW50WWVhcixcbiAgICAgICAgcG9wdWxhdGlvbk06IG5ld1BvcCxcbiAgICAgICAgZ2xvYmFsRXF1aXZCOiBnbG9iYWxCLFxuICAgICAgICBiaXJ0aFJhdGU6IHRoaXMuYmlydGhSYXRlLFxuICAgICAgICBkZWF0aFJhdGU6IHRoaXMuZGVhdGhSYXRlLFxuICAgICAgICBmZXJ0aWxpdHlSYXRlOiB0aGlzLmZlcnRpbGl0eVJhdGUsXG4gICAgICAgIHN0YWdlOiB0aGlzLnN0YWdlLFxuICAgICAgfSk7XG4gICAgICBpZiAodGhpcy5oaXN0b3J5Lmxlbmd0aCA+IDIyMCkge1xuICAgICAgICB0aGlzLmhpc3Rvcnkuc2hpZnQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBhdXRvLXRyaWdnZXJlZCBlZHVjYXRpb25hbCB3aXphcmRzXG4gICAgaWYgKGFsbG93V2l6YXJkcyAmJiAhdGhpcy5wZW5kaW5nV2l6YXJkKSB7XG4gICAgICBpZiAodGhpcy5zdGFnZSA9PT0gMiAmJiBwcmV2U3RhZ2UgPT09IDEgJiYgIXRoaXMudHJpZ2dlcmVkV2l6YXJkcy5oYXMoJ3N0YWdlXzInKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJlZFdpemFyZHMuYWRkKCdzdGFnZV8yJyk7XG4gICAgICAgIHRoaXMucGVuZGluZ1dpemFyZCA9IFdJWkFSRF9FVkVOVFMuc3RhZ2VfMjtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGFnZSA9PT0gMyAmJiBwcmV2U3RhZ2UgPT09IDIgJiYgIXRoaXMudHJpZ2dlcmVkV2l6YXJkcy5oYXMoJ3N0YWdlXzMnKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJlZFdpemFyZHMuYWRkKCdzdGFnZV8zJyk7XG4gICAgICAgIHRoaXMucGVuZGluZ1dpemFyZCA9IFdJWkFSRF9FVkVOVFMuc3RhZ2VfMztcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGFnZSA9PT0gNCAmJiBwcmV2U3RhZ2UgPT09IDMgJiYgIXRoaXMudHJpZ2dlcmVkV2l6YXJkcy5oYXMoJ3N0YWdlXzQnKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJlZFdpemFyZHMuYWRkKCdzdGFnZV80Jyk7XG4gICAgICAgIHRoaXMucGVuZGluZ1dpemFyZCA9IFdJWkFSRF9FVkVOVFMuc3RhZ2VfNDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY2hvb2xTdHJhaW4gPj0gNTggJiYgIXRoaXMudHJpZ2dlcmVkV2l6YXJkcy5oYXMoJ3NjaG9vbF9zcXVlZXplJykpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyZWRXaXphcmRzLmFkZCgnc2Nob29sX3NxdWVlemUnKTtcbiAgICAgICAgdGhpcy5wZW5kaW5nV2l6YXJkID0gV0laQVJEX0VWRU5UUy5zY2hvb2xfc3F1ZWV6ZTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5wZW5zaW9uU3RyYWluID49IDU0ICYmICF0aGlzLnRyaWdnZXJlZFdpemFyZHMuaGFzKCdwZW5zaW9uX3NxdWVlemUnKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJlZFdpemFyZHMuYWRkKCdwZW5zaW9uX3NxdWVlemUnKTtcbiAgICAgICAgdGhpcy5wZW5kaW5nV2l6YXJkID0gV0laQVJEX0VWRU5UUy5wZW5zaW9uX3NxdWVlemU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jTWV0cmljcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja091dGNvbWUoKTogJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJyB8IG51bGwge1xuICAgIGlmICh0aGlzLnN0YWdlID09PSA0ICYmIHRoaXMuc3RhZ2U0U3RhYmxlWWVhcnMgPj0gMTApIHtcbiAgICAgIHJldHVybiAndmljdG9yeSc7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YWJpbGl0eSA8PSAwKSB7XG4gICAgICByZXR1cm4gJ2dhbWVvdmVyJztcbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3luY01ldHJpY3MoKTogdm9pZCB7XG4gICAgbGV0IHlvdXRoUG9wID0gMDtcbiAgICBsZXQgd29ya2luZ1BvcCA9IDA7XG4gICAgbGV0IHNlbmlvclBvcCA9IDA7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29ob3J0cykge1xuICAgICAgY29uc3QgdCA9IGMubWFsZSArIGMuZmVtYWxlO1xuICAgICAgaWYgKGMuZ3JvdXAgPT09ICd5b3V0aCcpIHlvdXRoUG9wICs9IHQ7XG4gICAgICBlbHNlIGlmIChjLmdyb3VwID09PSAnd29ya2luZycpIHdvcmtpbmdQb3AgKz0gdDtcbiAgICAgIGVsc2Ugc2VuaW9yUG9wICs9IHQ7XG4gICAgfVxuICAgIGNvbnN0IHRvdGFsID0gTWF0aC5tYXgoMSwgeW91dGhQb3AgKyB3b3JraW5nUG9wICsgc2VuaW9yUG9wKTtcbiAgICBjb25zdCB5b3V0aFBjdCA9ICh5b3V0aFBvcCAvIHRvdGFsKSAqIDEwMDtcbiAgICBjb25zdCB3b3JraW5nUGN0ID0gKHdvcmtpbmdQb3AgLyB0b3RhbCkgKiAxMDA7XG4gICAgY29uc3Qgc2VuaW9yUGN0ID0gKHNlbmlvclBvcCAvIHRvdGFsKSAqIDEwMDtcblxuICAgIGNvbnN0IHN0YWdlTmFtZXM6IFJlY29yZDxEZW1vZ3JhcGhpY1N0YWdlLCBzdHJpbmc+ID0ge1xuICAgICAgMTogJ1N0YWdlIDE6IEhpZ2ggU3RhdGlvbmFyeScsXG4gICAgICAyOiAnU3RhZ2UgMjogWW91dGggQm9vbScsXG4gICAgICAzOiAnU3RhZ2UgMzogRGVtb2dyYXBoaWMgRGl2aWRlbmQnLFxuICAgICAgNDogJ1N0YWdlIDQ6IFN0YWJpbGl6ZWQgU29jaWV0eScsXG4gICAgfTtcbiAgICBjb25zdCBzaGFwZU5hbWVzOiBSZWNvcmQ8RGVtb2dyYXBoaWNTdGFnZSwgc3RyaW5nPiA9IHtcbiAgICAgIDE6ICdXaWRlIFRyaWFuZ2xlJyxcbiAgICAgIDI6ICdTdGVlcCBQeXJhbWlkJyxcbiAgICAgIDM6ICdOYXJyb3dpbmcgQmVlaGl2ZScsXG4gICAgICA0OiAnU3RhYmxlIFJlY3RhbmdsZScsXG4gICAgfTtcblxuICAgIGNvbnN0IHdvcmtlcnNQZXJTZW5pb3IgPSBzZW5pb3JQb3AgPiAwLjAxID8gd29ya2luZ1BvcCAvIHNlbmlvclBvcCA6IDIwO1xuICAgIGNvbnN0IHNvbHZlbmN5ID0gY2xhbXAoXG4gICAgICBNYXRoLnJvdW5kKDggKyAodGhpcy5wZW5zaW9uSW5kZXggLyAxMDApICogMjYgKyAodGhpcy5maXNjYWxSZXNlcnZlIC8gMTAwKSAqIDEyIC0gdGhpcy5wZW5zaW9uU3RyYWluICogMC4yOCksXG4gICAgICAyLFxuICAgICAgNDVcbiAgICApO1xuXG4gICAgdGhpcy5tZXRyaWNzID0ge1xuICAgICAgeWVhcjogTWF0aC5mbG9vcih0aGlzLnllYXJGbG9hdCksXG4gICAgICBzdGFnZTogdGhpcy5zdGFnZSxcbiAgICAgIHN0YWdlTmFtZTogc3RhZ2VOYW1lc1t0aGlzLnN0YWdlXSxcbiAgICAgIHB5cmFtaWRTaGFwZU5hbWU6IHNoYXBlTmFtZXNbdGhpcy5zdGFnZV0sXG4gICAgICBwb3B1bGF0aW9uTTogdG90YWwsXG4gICAgICBnbG9iYWxFcXVpdkI6IHRvdGFsICogdGhpcy5wcm9maWxlLmdsb2JhbFNjYWxlRmFjdG9yLFxuICAgICAgcGVha0dsb2JhbEVxdWl2QjogdGhpcy5wZWFrR2xvYmFsRXF1aXZCLFxuICAgICAgYmlydGhSYXRlOiB0aGlzLmJpcnRoUmF0ZSxcbiAgICAgIGRlYXRoUmF0ZTogdGhpcy5kZWF0aFJhdGUsXG4gICAgICBncm93dGhSYXRlUGN0OiB0aGlzLmdyb3d0aFJhdGVQY3QsXG4gICAgICBmZXJ0aWxpdHlSYXRlOiB0aGlzLmZlcnRpbGl0eVJhdGUsXG4gICAgICBsaWZlRXhwZWN0YW5jeTogdGhpcy5saWZlRXhwZWN0YW5jeSxcbiAgICAgIHlvdXRoUGN0LFxuICAgICAgd29ya2luZ1BjdCxcbiAgICAgIHNlbmlvclBjdCxcbiAgICAgIHlvdXRoRGVwZW5kZW5jeVJhdGlvOiBNYXRoLnJvdW5kKCh5b3V0aFBvcCAvIE1hdGgubWF4KDAuMSwgd29ya2luZ1BvcCkpICogMTAwKSxcbiAgICAgIHNlbmlvckRlcGVuZGVuY3lSYXRpbzogTWF0aC5yb3VuZCgoc2VuaW9yUG9wIC8gTWF0aC5tYXgoMC4xLCB3b3JraW5nUG9wKSkgKiAxMDApLFxuICAgICAgd29ya2Vyc1BlclNlbmlvcjogTnVtYmVyKHdvcmtlcnNQZXJTZW5pb3IudG9GaXhlZCgxKSksXG4gICAgICBoZWFsdGhJbmRleDogTWF0aC5yb3VuZCh0aGlzLmhlYWx0aEluZGV4KSxcbiAgICAgIGVkdUluZGV4OiBNYXRoLnJvdW5kKHRoaXMuZWR1SW5kZXgpLFxuICAgICAgcGVuc2lvbkluZGV4OiBNYXRoLnJvdW5kKHRoaXMucGVuc2lvbkluZGV4KSxcbiAgICAgIGVjb25JbmRleDogTWF0aC5yb3VuZCh0aGlzLmVjb25JbmRleCksXG4gICAgICBmaXNjYWxSZXNlcnZlOiBNYXRoLnJvdW5kKHRoaXMuZmlzY2FsUmVzZXJ2ZSksXG4gICAgICBhbm51YWxCYWxhbmNlOiBOdW1iZXIodGhpcy5hbm51YWxCYWxhbmNlLnRvRml4ZWQoMSkpLFxuICAgICAgc2Nob29sU3RyYWluOiBNYXRoLnJvdW5kKHRoaXMuc2Nob29sU3RyYWluKSxcbiAgICAgIHBlbnNpb25TdHJhaW46IE1hdGgucm91bmQodGhpcy5wZW5zaW9uU3RyYWluKSxcbiAgICAgIHN0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnN0YWJpbGl0eSksXG4gICAgICBzdGFnZTRTdGFibGVZZWFyczogTnVtYmVyKHRoaXMuc3RhZ2U0U3RhYmxlWWVhcnMudG9GaXhlZCgxKSksXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHBlbnNpb25Tb2x2ZW5jeVllYXJzOiBzb2x2ZW5jeSxcbiAgICAgIHdvcmtmb3JjZVJlYWRpbmVzczogTWF0aC5yb3VuZCh0aGlzLndvcmtmb3JjZVJlYWRpbmVzcyksXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29ob3J0U2xpY2UsIFNpbU1ldHJpY3MgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTcGFya2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBQeXJhbWlkUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgZGlzcGxheU1hbGU6IG51bWJlcltdID0gbmV3IEFycmF5KDE4KS5maWxsKDApO1xuICBwcml2YXRlIGRpc3BsYXlGZW1hbGU6IG51bWJlcltdID0gbmV3IEFycmF5KDE4KS5maWxsKDApO1xuICBwcml2YXRlIGluaXRpYWxpemVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3BhcmtsZXM6IFNwYXJrbGVbXSA9IFtdO1xuICBwcml2YXRlIHdpZHRoID0gNDAwO1xuICBwcml2YXRlIGhlaWdodCA9IDM0MDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3IgcHlyYW1pZCBjYW52YXMnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoIDwgMTAgfHwgcmVjdC5oZWlnaHQgPCAxMCkgcmV0dXJuO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSByZWN0LndpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gcmVjdC5oZWlnaHQ7XG4gICAgY29uc3QgdGFyZ2V0VyA9IE1hdGgucm91bmQocmVjdC53aWR0aCAqIGRwcik7XG4gICAgY29uc3QgdGFyZ2V0SCA9IE1hdGgucm91bmQocmVjdC5oZWlnaHQgKiBkcHIpO1xuICAgIGlmICh0aGlzLmNhbnZhcy53aWR0aCAhPT0gdGFyZ2V0VyB8fCB0aGlzLmNhbnZhcy5oZWlnaHQgIT09IHRhcmdldEgpIHtcbiAgICAgIHRoaXMuY2FudmFzLndpZHRoID0gdGFyZ2V0VztcbiAgICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IHRhcmdldEg7XG4gICAgfVxuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNlbGVicmF0aW9uKGNvbG9yID0gJyMwRDk0ODgnKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gMjIgKyBNYXRoLnJhbmRvbSgpICogMC4zO1xuICAgICAgY29uc3Qgc3BlZWQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA5MDtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMud2lkdGggKiAwLjQ4LFxuICAgICAgICB5OiB0aGlzLmhlaWdodCAqIDAuNSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAyNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKGNvaG9ydHM6IENvaG9ydFNsaWNlW10sIG1ldHJpY3M6IFNpbU1ldHJpY3MsIGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy53aWR0aCA8IDEwIHx8IHRoaXMuaGVpZ2h0IDwgMTApIHRoaXMucmVzaXplKCk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIENvbXB1dGUgcGVyY2VudGFnZSBvZiB0b3RhbCBwb3B1bGF0aW9uIGZvciBlYWNoIGhhbGYtY29ob3J0IHNvIHNoYXBlIG1vcnBoaW5nIGlzIGNyeXN0YWwgY2xlYXJcbiAgICBsZXQgdG90YWxQb3AgPSAwO1xuICAgIGZvciAoY29uc3QgYyBvZiBjb2hvcnRzKSB0b3RhbFBvcCArPSBjLm1hbGUgKyBjLmZlbWFsZTtcbiAgICB0b3RhbFBvcCA9IE1hdGgubWF4KDAuMDEsIHRvdGFsUG9wKTtcblxuICAgIGNvbnN0IGxlcnBGYWN0b3IgPSB0aGlzLmluaXRpYWxpemVkID8gTWF0aC5taW4oMSwgZHRTZWMgKiA4KSA6IDE7XG4gICAgbGV0IG1heEhhbGZQY3QgPSAwLjA2NTsgLy8gQ29uc2lzdGVudCBzY2FsZSBzbyBTdGFnZSAxIHRyaWFuZ2xlIC0+IFN0YWdlIDQgcmVjdGFuZ2xlIG1vcnBoIGlzIHVubWlzdGFrYWJsZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgbVBjdCA9IGNvaG9ydHNbaV0ubWFsZSAvIHRvdGFsUG9wO1xuICAgICAgY29uc3QgZlBjdCA9IGNvaG9ydHNbaV0uZmVtYWxlIC8gdG90YWxQb3A7XG4gICAgICB0aGlzLmRpc3BsYXlNYWxlW2ldICs9IChtUGN0IC0gdGhpcy5kaXNwbGF5TWFsZVtpXSkgKiBsZXJwRmFjdG9yO1xuICAgICAgdGhpcy5kaXNwbGF5RmVtYWxlW2ldICs9IChmUGN0IC0gdGhpcy5kaXNwbGF5RmVtYWxlW2ldKSAqIGxlcnBGYWN0b3I7XG4gICAgICBtYXhIYWxmUGN0ID0gTWF0aC5tYXgobWF4SGFsZlBjdCwgdGhpcy5kaXNwbGF5TWFsZVtpXSwgdGhpcy5kaXNwbGF5RmVtYWxlW2ldKTtcbiAgICB9XG4gICAgdGhpcy5pbml0aWFsaXplZCA9IHRydWU7XG4gICAgY29uc3Qgc2NhbGVNYXggPSBNYXRoLm1heCgwLjA4OCwgbWF4SGFsZlBjdCAqIDEuMTIpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCAzNDA7XG4gICAgY29uc3QgcGFkVG9wID0gMjY7XG4gICAgY29uc3QgcGFkQm90dG9tID0gMjY7XG4gICAgY29uc3QgcGFkTGVmdCA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuICAgIGNvbnN0IHBhZFJpZ2h0ID0gY29tcGFjdCA/IDEwIDogMTQ7XG4gICAgY29uc3QgY2VudGVyR2FwID0gY29tcGFjdCA/IDM2IDogNDY7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCg4MCwgaCAtIHBhZFRvcCAtIHBhZEJvdHRvbSk7XG4gICAgY29uc3QgY2VudGVyWCA9ICh3IC0gcGFkTGVmdCAtIHBhZFJpZ2h0KSAvIDIgKyBwYWRMZWZ0O1xuICAgIGNvbnN0IGhhbGZNYXhXID0gTWF0aC5tYXgoMzYsICh3IC0gcGFkTGVmdCAtIHBhZFJpZ2h0IC0gY2VudGVyR2FwKSAvIDIpO1xuXG4gICAgLy8gU3VidGxlIHZlcnRpY2FsIGdyaWRsaW5lcyAoMiUsIDQlLCA2JSwgOCUpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMDAsIDExNiwgMTM5LCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDkgOiAxMH1weCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Qic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuXG4gICAgY29uc3QgdGlja3MgPSBbMC4wMiwgMC4wNCwgMC4wNiwgMC4wOF07XG4gICAgZm9yIChjb25zdCB0IG9mIHRpY2tzKSB7XG4gICAgICBpZiAodCA+IHNjYWxlTWF4ICogMC45OCkgY29udGludWU7XG4gICAgICBjb25zdCBkeCA9ICh0IC8gc2NhbGVNYXgpICogaGFsZk1heFc7XG4gICAgICBjb25zdCBseCA9IGNlbnRlclggLSBjZW50ZXJHYXAgLyAyIC0gZHg7XG4gICAgICBjb25zdCByeCA9IGNlbnRlclggKyBjZW50ZXJHYXAgLyAyICsgZHg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGx4LCBwYWRUb3ApO1xuICAgICAgY3R4LmxpbmVUbyhseCwgaCAtIHBhZEJvdHRvbSk7XG4gICAgICBjdHgubW92ZVRvKHJ4LCBwYWRUb3ApO1xuICAgICAgY3R4LmxpbmVUbyhyeCwgaCAtIHBhZEJvdHRvbSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gYCR7TWF0aC5yb3VuZCh0ICogMTAwKX0lYDtcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgbHgsIGggLSA4KTtcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgcngsIGggLSA4KTtcbiAgICB9XG5cbiAgICAvLyBNYWxlIC8gRmVtYWxlIHRvcCBoZWFkZXJzXG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEwIDogMTF9cHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0NzU1NjknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dCgnTUFMRScsIGNlbnRlclggLSBjZW50ZXJHYXAgLyAyIC0gOCwgMTUpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCdGRU1BTEUnLCBjZW50ZXJYICsgY2VudGVyR2FwIC8gMiArIDgsIDE1KTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNjQ3NDhCJztcbiAgICBjdHguZmlsbFRleHQoJ0FHRScsIGNlbnRlclgsIDE1KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRHJhdyAxOCBjb2hvcnQgYmFycyBmcm9tIGJvdHRvbSAoMC00KSB0byB0b3AgKDg1KylcbiAgICBjb25zdCByb3dIID0gcGxvdEggLyAxODtcbiAgICBjb25zdCBiYXJHYXAgPSBNYXRoLm1heCgxLjUsIHJvd0ggKiAwLjE2KTtcbiAgICBjb25zdCBiYXJIID0gTWF0aC5tYXgoMywgcm93SCAtIGJhckdhcCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IGMgPSBjb2hvcnRzW2ldO1xuICAgICAgY29uc3QgeSA9IGggLSBwYWRCb3R0b20gLSAoaSArIDEpICogcm93SCArIGJhckdhcCAvIDI7XG4gICAgICBjb25zdCBtVyA9IE1hdGgubWF4KDIsICh0aGlzLmRpc3BsYXlNYWxlW2ldIC8gc2NhbGVNYXgpICogaGFsZk1heFcpO1xuICAgICAgY29uc3QgZlcgPSBNYXRoLm1heCgyLCAodGhpcy5kaXNwbGF5RmVtYWxlW2ldIC8gc2NhbGVNYXgpICogaGFsZk1heFcpO1xuXG4gICAgICBsZXQgbWFsZUNvbG9yID0gJyMwRDk0ODgnO1xuICAgICAgbGV0IGZlbWFsZUNvbG9yID0gJyMxNEI4QTYnO1xuICAgICAgaWYgKGMuZ3JvdXAgPT09ICd5b3V0aCcpIHtcbiAgICAgICAgbWFsZUNvbG9yID0gJyNEOTc3MDYnO1xuICAgICAgICBmZW1hbGVDb2xvciA9ICcjRjU5RTBCJztcbiAgICAgIH0gZWxzZSBpZiAoYy5ncm91cCA9PT0gJ3NlbmlvcicpIHtcbiAgICAgICAgbWFsZUNvbG9yID0gJyM0RjQ2RTUnO1xuICAgICAgICBmZW1hbGVDb2xvciA9ICcjNjM2NkYxJztcbiAgICAgIH1cblxuICAgICAgLy8gTWFsZSBiYXIgKGV4dGVuZHMgbGVmdCBmcm9tIGNlbnRlckdhcC8yKVxuICAgICAgY29uc3QgbGVmdFN0YXJ0ID0gY2VudGVyWCAtIGNlbnRlckdhcCAvIDIgLSBtVztcbiAgICAgIHRoaXMuZHJhd1JvdW5kZWRCYXIoY3R4LCBsZWZ0U3RhcnQsIHksIG1XLCBiYXJILCAzLCBtYWxlQ29sb3IpO1xuXG4gICAgICAvLyBGZW1hbGUgYmFyIChleHRlbmRzIHJpZ2h0IGZyb20gY2VudGVyR2FwLzIpXG4gICAgICBjb25zdCByaWdodFN0YXJ0ID0gY2VudGVyWCArIGNlbnRlckdhcCAvIDI7XG4gICAgICB0aGlzLmRyYXdSb3VuZGVkQmFyKGN0eCwgcmlnaHRTdGFydCwgeSwgZlcsIGJhckgsIDMsIGZlbWFsZUNvbG9yKTtcblxuICAgICAgLy8gQWdlIGxhYmVsIGluIGNlbnRlciBjb2x1bW4gKHNob3cgZXZlcnkgcm93IGlmIHRhbGwgZW5vdWdoLCBvdGhlcndpc2UgZXZlcnkgMm5kKVxuICAgICAgY29uc3Qgc2hvd0xhYmVsID0gcm93SCA+PSAxMyB8fCBpICUgMiA9PT0gMCB8fCBpID09PSAxNztcbiAgICAgIGlmIChzaG93TGFiZWwpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGMuZ3JvdXAgPT09ICd5b3V0aCcgPyAnI0I0NTMwOScgOiBjLmdyb3VwID09PSAnc2VuaW9yJyA/ICcjNDMzOENBJyA6ICcjMzM0MTU1JztcbiAgICAgICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDkgOiAxMH1weCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGMubGFiZWwsIGNlbnRlclgsIHkgKyBiYXJIIC8gMiArIDAuNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGhvcml6b250YWwgZGl2aWRlcnMgc2VwYXJhdGluZyBZb3V0aC9Xb3JraW5nIChiZXR3ZWVuIGluZGV4IDIgJiAzKSBhbmQgV29ya2luZy9TZW5pb3IgKGJldHdlZW4gaW5kZXggMTIgJiAxMylcbiAgICBjb25zdCB5b3V0aERpdlkgPSBoIC0gcGFkQm90dG9tIC0gMyAqIHJvd0g7XG4gICAgY29uc3Qgc2VuaW9yRGl2WSA9IGggLSBwYWRCb3R0b20gLSAxMyAqIHJvd0g7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGFkTGVmdCwgeW91dGhEaXZZKTtcbiAgICBjdHgubGluZVRvKHcgLSBwYWRSaWdodCwgeW91dGhEaXZZKTtcbiAgICBjdHgubW92ZVRvKHBhZExlZnQsIHNlbmlvckRpdlkpO1xuICAgIGN0eC5saW5lVG8odyAtIHBhZFJpZ2h0LCBzZW5pb3JEaXZZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENvaG9ydCB6b25lIHBlcmNlbnRhZ2UgYmFkZ2VzIG9uIHRoZSBsZWZ0IGVkZ2UgKHN1YnRsZSwgbm9uLW92ZXJsYXBwaW5nKVxuICAgIGlmICghY29tcGFjdCkge1xuICAgICAgdGhpcy5kcmF3Wm9uZVRhZyhjdHgsIHBhZExlZnQgKyAyLCBoIC0gcGFkQm90dG9tIC0gMS41ICogcm93SCwgYFlvdXRoICR7TWF0aC5yb3VuZChtZXRyaWNzLnlvdXRoUGN0KX0lYCwgJyNCNDUzMDknLCAncmdiYSgyNTQsIDI0MywgMTk5LCAwLjg4KScpO1xuICAgICAgdGhpcy5kcmF3Wm9uZVRhZyhjdHgsIHBhZExlZnQgKyAyLCBoIC0gcGFkQm90dG9tIC0gOCAqIHJvd0gsIGBXb3JrICR7TWF0aC5yb3VuZChtZXRyaWNzLndvcmtpbmdQY3QpfSVgLCAnIzBGNzY2RScsICdyZ2JhKDIwNCwgMjUxLCAyNDEsIDAuODgpJyk7XG4gICAgICB0aGlzLmRyYXdab25lVGFnKGN0eCwgcGFkTGVmdCArIDIsIGggLSBwYWRCb3R0b20gLSAxNS41ICogcm93SCwgYDY1KyAke01hdGgucm91bmQobWV0cmljcy5zZW5pb3JQY3QpfSVgLCAnIzQzMzhDQScsICdyZ2JhKDIyNCwgMjMxLCAyNTUsIDAuODgpJyk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlICYgcmVuZGVyIGNlbGVicmF0aW9uIHNwYXJrbGVzXG4gICAgaWYgKHRoaXMuc3BhcmtsZXMubGVuZ3RoID4gMCkge1xuICAgICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3Qgc3AgPSB0aGlzLnNwYXJrbGVzW2ldO1xuICAgICAgICBzcC5saWZlICs9IGR0U2VjO1xuICAgICAgICBpZiAoc3AubGlmZSA+PSBzcC5tYXhMaWZlKSB7XG4gICAgICAgICAgdGhpcy5zcGFya2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgc3AueCArPSBzcC52eCAqIGR0U2VjO1xuICAgICAgICBzcC55ICs9IHNwLnZ5ICogZHRTZWM7XG4gICAgICAgIHNwLnZ5ICs9IDEyMCAqIGR0U2VjO1xuICAgICAgICBjb25zdCBhbHBoYSA9IDEgLSBzcC5saWZlIC8gc3AubWF4TGlmZTtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBzcC5jb2xvcjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHNwLngsIHNwLnksIHNwLnNpemUgKiAoMC42ICsgMC40ICogYWxwaGEpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Um91bmRlZEJhcihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGNvbG9yOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcmFkID0gTWF0aC5taW4ociwgdyAvIDIsIGggLyAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHJhZCwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHJhZCwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcmFkKTtcbiAgICBjdHgubGluZVRvKHggKyB3LCB5ICsgaCAtIHJhZCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHJhZCwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHJhZCwgeSArIGgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHkgKyBoLCB4LCB5ICsgaCAtIHJhZCk7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcmFkKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgcmFkLCB5KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1pvbmVUYWcoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgZmc6IHN0cmluZyxcbiAgICBiZzogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KS53aWR0aDtcbiAgICBjb25zdCBwdyA9IHR3ICsgMTA7XG4gICAgY29uc3QgcGggPSAxODtcbiAgICBjb25zdCB0eSA9IHkgLSBwaCAvIDI7XG4gICAgdGhpcy5kcmF3Um91bmRlZEJhcihjdHgsIHgsIHR5LCBwdywgcGgsIDUsIGJnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZmc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHRleHQsIHggKyA1LCB5ICsgMC41KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBIaXN0b3J5UG9pbnQsIFNpbU1ldHJpY3MgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBDaGFydHNSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDQyMDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSAzMDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIGNoYXJ0cyBjYW52YXMnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoIDwgMTAgfHwgcmVjdC5oZWlnaHQgPCAxMCkgcmV0dXJuO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSByZWN0LndpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gcmVjdC5oZWlnaHQ7XG4gICAgY29uc3QgdGFyZ2V0VyA9IE1hdGgucm91bmQocmVjdC53aWR0aCAqIGRwcik7XG4gICAgY29uc3QgdGFyZ2V0SCA9IE1hdGgucm91bmQocmVjdC5oZWlnaHQgKiBkcHIpO1xuICAgIGlmICh0aGlzLmNhbnZhcy53aWR0aCAhPT0gdGFyZ2V0VyB8fCB0aGlzLmNhbnZhcy5oZWlnaHQgIT09IHRhcmdldEgpIHtcbiAgICAgIHRoaXMuY2FudmFzLndpZHRoID0gdGFyZ2V0VztcbiAgICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IHRhcmdldEg7XG4gICAgfVxuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKGhpc3Rvcnk6IEhpc3RvcnlQb2ludFtdLCBtZXRyaWNzOiBTaW1NZXRyaWNzKTogdm9pZCB7XG4gICAgaWYgKHRoaXMud2lkdGggPCAxMCB8fCB0aGlzLmhlaWdodCA8IDEwKSB0aGlzLnJlc2l6ZSgpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgZ2FwID0gMTQ7XG4gICAgY29uc3QgdG9wSCA9IE1hdGguZmxvb3IoKGggLSBnYXApICogMC41Mik7XG4gICAgY29uc3QgYm90WSA9IHRvcEggKyBnYXA7XG4gICAgY29uc3QgYm90SCA9IGggLSBib3RZO1xuXG4gICAgdGhpcy5kcmF3U0N1cnZlUGFuZWwoY3R4LCAwLCAwLCB3LCB0b3BILCBoaXN0b3J5LCBtZXRyaWNzKTtcbiAgICB0aGlzLmRyYXdWaXRhbFJhdGVzUGFuZWwoY3R4LCAwLCBib3RZLCB3LCBib3RILCBoaXN0b3J5LCBtZXRyaWNzKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NDdXJ2ZVBhbmVsKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBoaXN0b3J5OiBIaXN0b3J5UG9pbnRbXSxcbiAgICBtZXRyaWNzOiBTaW1NZXRyaWNzXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHBhZEwgPSA0MjtcbiAgICBjb25zdCBwYWRSID0gMTQ7XG4gICAgY29uc3QgcGFkVCA9IDIyO1xuICAgIGNvbnN0IHBhZEIgPSAyMDtcbiAgICBjb25zdCBwdyA9IE1hdGgubWF4KDQwLCB3IC0gcGFkTCAtIHBhZFIpO1xuICAgIGNvbnN0IHBoID0gTWF0aC5tYXgoMzAsIGggLSBwYWRUIC0gcGFkQik7XG5cbiAgICAvLyBIZWFkZXJcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMEYxNzJBJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFRleHQoJ0dsb2JhbCBFcXVpdmFsZW50IFMtQ3VydmUgKEJpbGxpb25zKScsIHggKyA0LCB5ICsgMyk7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBEOTQ4OCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KGAke21ldHJpY3MuZ2xvYmFsRXF1aXZCLnRvRml4ZWQoMSl9QmAsIHggKyB3IC0gNCwgeSArIDMpO1xuXG4gICAgLy8gWSByYW5nZTogMC4uMTJCIChvciBoaWdoZXIgaWYgZXhjZWVkZWQpXG4gICAgbGV0IG1heEIgPSAxMS41O1xuICAgIGZvciAoY29uc3QgcHQgb2YgaGlzdG9yeSkgbWF4QiA9IE1hdGgubWF4KG1heEIsIHB0Lmdsb2JhbEVxdWl2QiAqIDEuMTIpO1xuXG4gICAgY29uc3QgbWluWWVhciA9IGhpc3RvcnlbMF0/LnllYXIgPz8gMTk1MDtcbiAgICBjb25zdCBtYXhZZWFyID0gTWF0aC5tYXgobWluWWVhciArIDYwLCBoaXN0b3J5W2hpc3RvcnkubGVuZ3RoIC0gMV0/LnllYXIgPz8gbWluWWVhciArIDYwKTtcblxuICAgIGNvbnN0IHhPZiA9ICh5cjogbnVtYmVyKSA9PiB4ICsgcGFkTCArICgoeXIgLSBtaW5ZZWFyKSAvIE1hdGgubWF4KDEsIG1heFllYXIgLSBtaW5ZZWFyKSkgKiBwdztcbiAgICBjb25zdCB5T2YgPSAodmFsQjogbnVtYmVyKSA9PiB5ICsgcGFkVCArIHBoIC0gKHZhbEIgLyBtYXhCKSAqIHBoO1xuXG4gICAgLy8gU3VidGxlIHBsb3QgYmFja2dyb3VuZFxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDgsIDI1MCwgMjUyLCAwLjc1KSc7XG4gICAgY3R4LmZpbGxSZWN0KHggKyBwYWRMLCB5ICsgcGFkVCwgcHcsIHBoKTtcblxuICAgIC8vIEhvcml6b250YWwgZ3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguZm9udCA9ICc3MDAgOXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNjQ3NDhCJztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgZm9yIChjb25zdCB2IG9mIFswLCA1LCAxMF0pIHtcbiAgICAgIGNvbnN0IHB5ID0geU9mKHYpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4ICsgcGFkTCwgcHkpO1xuICAgICAgY3R4LmxpbmVUbyh4ICsgcGFkTCArIHB3LCBweSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFRleHQoYCR7dn1CYCwgeCArIHBhZEwgLSA2LCBweSk7XG4gICAgfVxuXG4gICAgLy8gRGFzaGVkIH4xMEIgR2xvYmFsIFBlYWsgUmVmZXJlbmNlIExpbmVcbiAgICBjb25zdCB5MTAgPSB5T2YoMTApO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoOTksIDEwMiwgMjQxLCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgcGFkTCwgeTEwKTtcbiAgICBjdHgubGluZVRvKHggKyBwYWRMICsgcHcsIHkxMCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzRGNDZFNSc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDlweCBcIlZhcmVsYVJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgIGN0eC5maWxsVGV4dCgnfjEwQiBHbG9iYWwgU3RhYmlsaXphdGlvbiBQZWFrJywgeCArIHBhZEwgKyA2LCB5MTAgLSAyKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRHJhdyBTLWN1cnZlIGFyZWEgKyBsaW5lXG4gICAgaWYgKGhpc3RvcnkubGVuZ3RoID49IDIpIHtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgeSArIHBhZFQsIDAsIHkgKyBwYWRUICsgcGgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTMsIDE0OCwgMTM2LCAwLjI4KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTMsIDE0OCwgMTM2LCAwLjAyKScpO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHhPZihoaXN0b3J5WzBdLnllYXIpLCB5ICsgcGFkVCArIHBoKTtcbiAgICAgIGZvciAoY29uc3QgcHQgb2YgaGlzdG9yeSkge1xuICAgICAgICBjdHgubGluZVRvKHhPZihwdC55ZWFyKSwgeU9mKHB0Lmdsb2JhbEVxdWl2QikpO1xuICAgICAgfVxuICAgICAgY3R4LmxpbmVUbyh4T2YoaGlzdG9yeVtoaXN0b3J5Lmxlbmd0aCAtIDFdLnllYXIpLCB5ICsgcGFkVCArIHBoKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgaGlzdG9yeS5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHB4ID0geE9mKHB0LnllYXIpO1xuICAgICAgICBjb25zdCBweSA9IHlPZihwdC5nbG9iYWxFcXVpdkIpO1xuICAgICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzBEOTQ4OCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBMYXRlc3QgcG9pbnQgZG90XG4gICAgY29uc3QgbGFzdCA9IGhpc3RvcnlbaGlzdG9yeS5sZW5ndGggLSAxXTtcbiAgICBpZiAobGFzdCkge1xuICAgICAgY29uc3QgbHggPSB4T2YobGFzdC55ZWFyKTtcbiAgICAgIGNvbnN0IGx5ID0geU9mKGxhc3QuZ2xvYmFsRXF1aXZCKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGx4LCBseSwgNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzBEOTQ4OCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGx4LCBseSwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFgtYXhpcyB5ZWFyc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Qic7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDlweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dChTdHJpbmcobWluWWVhciksIHggKyBwYWRMLCB5ICsgcGFkVCArIHBoICsgNCk7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KFN0cmluZyhtYXhZZWFyKSwgeCArIHBhZEwgKyBwdywgeSArIHBhZFQgKyBwaCArIDQpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdWaXRhbFJhdGVzUGFuZWwoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGhpc3Rvcnk6IEhpc3RvcnlQb2ludFtdLFxuICAgIG1ldHJpY3M6IFNpbU1ldHJpY3NcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcGFkTCA9IDQyO1xuICAgIGNvbnN0IHBhZFIgPSAxNDtcbiAgICBjb25zdCBwYWRUID0gMjI7XG4gICAgY29uc3QgcGFkQiA9IDIwO1xuICAgIGNvbnN0IHB3ID0gTWF0aC5tYXgoNDAsIHcgLSBwYWRMIC0gcGFkUik7XG4gICAgY29uc3QgcGggPSBNYXRoLm1heCgzMCwgaCAtIHBhZFQgLSBwYWRCKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7dyA8IDI5MCA/IDEwIDogMTF9cHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwRjE3MkEnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dCh3IDwgMzAwID8gJ1ZpdGFsIFJhdGVzJyA6ICdCaXJ0aCB2cy4gRGVhdGggUmF0ZXMgKHBlciAxLDAwMCknLCB4ICsgNCwgeSArIDMpO1xuXG4gICAgLy8gSW5saW5lIG1pbmkgbGVnZW5kIG9uIHRvcCByaWdodFxuICAgIGN0eC5mb250ID0gYDcwMCAke3cgPCAyOTAgPyA5IDogMTB9cHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0NzU1NjknO1xuICAgIGN0eC5maWxsVGV4dChgXHUyNUNGIERlYXRocyAke21ldHJpY3MuZGVhdGhSYXRlLnRvRml4ZWQoMCl9YCwgeCArIHcgLSA0LCB5ICsgMyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRTA3QTVGJztcbiAgICBjdHguZmlsbFRleHQoYFx1MjVDRiBCaXJ0aHMgJHttZXRyaWNzLmJpcnRoUmF0ZS50b0ZpeGVkKDApfWAsIHggKyB3IC0gKHcgPCAyOTAgPyA2OCA6IDgyKSwgeSArIDMpO1xuXG4gICAgY29uc3QgbWluWWVhciA9IGhpc3RvcnlbMF0/LnllYXIgPz8gMTk1MDtcbiAgICBjb25zdCBtYXhZZWFyID0gTWF0aC5tYXgobWluWWVhciArIDYwLCBoaXN0b3J5W2hpc3RvcnkubGVuZ3RoIC0gMV0/LnllYXIgPz8gbWluWWVhciArIDYwKTtcbiAgICBjb25zdCBtYXhSYXRlID0gNTA7XG5cbiAgICBjb25zdCB4T2YgPSAoeXI6IG51bWJlcikgPT4geCArIHBhZEwgKyAoKHlyIC0gbWluWWVhcikgLyBNYXRoLm1heCgxLCBtYXhZZWFyIC0gbWluWWVhcikpICogcHc7XG4gICAgY29uc3QgeU9mID0gKHI6IG51bWJlcikgPT4geSArIHBhZFQgKyBwaCAtIChNYXRoLm1pbihtYXhSYXRlLCBNYXRoLm1heCgwLCByKSkgLyBtYXhSYXRlKSAqIHBoO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0OCwgMjUwLCAyNTIsIDAuNzUpJztcbiAgICBjdHguZmlsbFJlY3QoeCArIHBhZEwsIHkgKyBwYWRULCBwdywgcGgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5mb250ID0gJzcwMCA5cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2NDc0OEInO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBmb3IgKGNvbnN0IHYgb2YgWzEwLCAyNSwgNDBdKSB7XG4gICAgICBjb25zdCBweSA9IHlPZih2KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCArIHBhZEwsIHB5KTtcbiAgICAgIGN0eC5saW5lVG8oeCArIHBhZEwgKyBwdywgcHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxUZXh0KFN0cmluZyh2KSwgeCArIHBhZEwgLSA2LCBweSk7XG4gICAgfVxuXG4gICAgaWYgKGhpc3RvcnkubGVuZ3RoID49IDIpIHtcbiAgICAgIC8vIFNoYWRlZCBncm93dGggZ2FwIGJldHdlZW4gYmlydGggYW5kIGRlYXRoIGN1cnZlc1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgaGlzdG9yeS5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHB4ID0geE9mKHB0LnllYXIpO1xuICAgICAgICBjb25zdCBweSA9IHlPZihwdC5iaXJ0aFJhdGUpO1xuICAgICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfSk7XG4gICAgICBmb3IgKGxldCBpID0gaGlzdG9yeS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgICBjdHgubGluZVRvKHhPZihoaXN0b3J5W2ldLnllYXIpLCB5T2YoaGlzdG9yeVtpXS5kZWF0aFJhdGUpKTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMjQsIDEyMiwgOTUsIDAuMTQpJztcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIEJpcnRoIFJhdGUgbGluZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgaGlzdG9yeS5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHB4ID0geE9mKHB0LnllYXIpO1xuICAgICAgICBjb25zdCBweSA9IHlPZihwdC5iaXJ0aFJhdGUpO1xuICAgICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0UwN0E1Ric7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBEZWF0aCBSYXRlIGxpbmVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGhpc3RvcnkuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBweCA9IHhPZihwdC55ZWFyKTtcbiAgICAgICAgY29uc3QgcHkgPSB5T2YocHQuZGVhdGhSYXRlKTtcbiAgICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH0pO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM0NzU1NjknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBYLWF4aXMgeWVhcnNcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2NDc0OEInO1xuICAgIGN0eC5mb250ID0gJzcwMCA5cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFRleHQoU3RyaW5nKG1pblllYXIpLCB4ICsgcGFkTCwgeSArIHBhZFQgKyBwaCArIDQpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dChTdHJpbmcobWF4WWVhciksIHggKyBwYWRMICsgcHcsIHkgKyBwYWRUICsgcGggKyA0KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IERlbW9ncmFwaGljU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltL2RlbW9ncmFwaGljcyc7XG5pbXBvcnQgeyBHTE9TU0FSWV9UT09MVElQUywgTkFUSU9OX1BST0ZJTEVTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vc2ltL2NvbnRlbnQnO1xuaW1wb3J0IHsgUHlyYW1pZFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXIvcHlyYW1pZENhbnZhcyc7XG5pbXBvcnQgeyBDaGFydHNSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyL2NoYXJ0c0NhbnZhcyc7XG5pbXBvcnQgdHlwZSB7IEJ1ZGdldEFsbG9jYXRpb24sIFNjcmVlblN0YXRlLCBXaXphcmRFdmVudCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgYmdtVm9sdW1lOiAwLjI0LFxuICBzZnhWb2x1bWU6IDAuNjUsXG4gIG11dGVTdG9yYWdlS2V5OiAnYnRwX211dGVkJyxcbiAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2NSxcbn0pO1xuXG5jbGFzcyBCYWxhbmNlVGhlUHlyYW1pZEFwcCB7XG4gIHByaXZhdGUgc2ltOiBEZW1vZ3JhcGhpY1NpbXVsYXRpb247XG4gIHByaXZhdGUgcHlyYW1pZFJlbmRlcmVyOiBQeXJhbWlkUmVuZGVyZXI7XG4gIHByaXZhdGUgY2hhcnRzUmVuZGVyZXI6IENoYXJ0c1JlbmRlcmVyO1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHNlbGVjdGVkTmF0aW9uSWQgPSAnc2F2YW5uYSc7XG4gIHByaXZhdGUgcGF1c2VkID0gdHJ1ZTtcbiAgcHJpdmF0ZSBzcGVlZCA9IDE7IC8vIDF4LCAyeCwgNHhcbiAgcHJpdmF0ZSB0dXRvcmlhbEluZGV4ID0gLTE7XG4gIHByaXZhdGUgdHV0b3JpYWxTZWVuID0gZmFsc2U7XG4gIHByaXZhdGUgYWN0aXZlV2l6YXJkOiBXaXphcmRFdmVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGF1ZGlvTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RSYWZNcyA9IDA7XG4gIHByaXZhdGUgdGl0bGVQcmV2aWV3Q2xvY2sgPSAwO1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuICBwcml2YXRlIHByZXZTdGFnZSA9IDE7XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgZWwgPSB7XG4gICAgYXBwU2hlbGw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHAnKSEsXG4gICAgdHV0b3JpYWxCYXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYXInKSEsXG4gICAgdHV0QmFkZ2U6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYmFkZ2UnKSEsXG4gICAgdHV0VGl0bGU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSEsXG4gICAgdHV0Qm9keTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhLFxuICAgIHR1dFNraXA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIHR1dE5leHQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGh1ZE5hdGlvbjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1uYXRpb24nKSEsXG4gICAgaHVkU3RhZ2VQaWxsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWdlLXBpbGwnKSEsXG4gICAga3BpRmVydGlsaXR5OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna3BpLWZlcnRpbGl0eScpISxcbiAgICBrcGlHbG9iYWw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdrcGktZ2xvYmFsJykhLFxuICAgIGtwaVN0YWJpbGl0eTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2twaS1zdGFiaWxpdHknKSEsXG4gICAga3BpWWVhcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2twaS15ZWFyJykhLFxuICAgIGJ0blBsYXlQYXVzZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgYnRuU3RlcERlY2FkZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGVwLWRlY2FkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGJ0bkhlbHA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGJ0bk11dGU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIHB5cmFtaWRTaGFwZUJhZGdlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHlyYW1pZC1zaGFwZS1iYWRnZScpISxcbiAgICBsZWdZb3V0aDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xlZy15b3V0aCcpISxcbiAgICBsZWdXb3JraW5nOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVnLXdvcmtpbmcnKSEsXG4gICAgbGVnU2VuaW9yOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVnLXNlbmlvcicpISxcbiAgICBncm93dGhCYWRnZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyb3d0aC1iYWRnZScpISxcbiAgICBzdGFnZTRHb2FsQmFkZ2U6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZTQtZ29hbC1iYWRnZScpISxcbiAgICB0b29sTGlmZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtbGlmZScpISxcbiAgICB0b29sTGlmZVN1YjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtbGlmZS1zdWInKSEsXG4gICAgdGlsZURlcGVuZGVuY3k6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWxlLWRlcGVuZGVuY3knKSEsXG4gICAgdG9vbFlvdXRoRGVwOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC15b3V0aC1kZXAnKSEsXG4gICAgdG9vbFlvdXRoU3ViOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC15b3V0aC1zdWInKSEsXG4gICAgdGlsZURpdmlkZW5kOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGlsZS1kaXZpZGVuZCcpISxcbiAgICB0b29sV29ya2ZvcmNlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC13b3JrZm9yY2UnKSEsXG4gICAgdG9vbFdvcmtmb3JjZVN1YjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtd29ya2ZvcmNlLXN1YicpISxcbiAgICB0aWxlU29sdmVuY3k6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWxlLXNvbHZlbmN5JykhLFxuICAgIHRvb2xTb2x2ZW5jeTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtc29sdmVuY3knKSEsXG4gICAgdG9vbFNvbHZlbmN5U3ViOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1zb2x2ZW5jeS1zdWInKSEsXG4gICAgc3RhZ2U0UHJvZ3Jlc3NXcmFwOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2U0LXByb2dyZXNzLXdyYXAnKSEsXG4gICAgc3RhZ2U0WWVhcnNUZXh0OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2U0LXllYXJzLXRleHQnKSEsXG4gICAgc3RhZ2U0UHJvZ3Jlc3NGaWxsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2U0LXByb2dyZXNzLWZpbGwnKSEsXG4gICAgdmFsUmVzZXJ2ZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1yZXNlcnZlJykhLFxuICAgIHZhbFNjaG9vbFN0cmFpbjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zY2hvb2wtc3RyYWluJykhLFxuICAgIGJhclNjaG9vbFN0cmFpbjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1zY2hvb2wtc3RyYWluJykhLFxuICAgIHZhbFBlbnNpb25TdHJhaW46IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcGVuc2lvbi1zdHJhaW4nKSEsXG4gICAgYmFyUGVuc2lvblN0cmFpbjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1wZW5zaW9uLXN0cmFpbicpISxcbiAgICBidG5Db3JlU2Nob29sczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb3JlLXNjaG9vbHMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBzdGF0dXNDb3JlU2Nob29sczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1jb3JlLXNjaG9vbHMnKSEsXG4gICAgYnRuQ2F0Y2hVcDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYXRjaC11cCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIHN0YXR1c0NhdGNoVXA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtY2F0Y2gtdXAnKSEsXG4gICAgYnRuU3R1ZGVudFN1cHBvcnQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3R1ZGVudC1zdXBwb3J0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgc3RhdHVzU3R1ZGVudFN1cHBvcnQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtc3R1ZGVudC1zdXBwb3J0JykhLFxuICAgIHRpdGxlT3ZlcmxheTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSEsXG4gICAgbmF0aW9uQ2FyZHM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCduYXRpb24tY2FyZHMnKSEsXG4gICAgc3RhcnRCdG46IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICB3aXphcmRPdmVybGF5OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLW92ZXJsYXknKSEsXG4gICAgd2l6YXJkQmFkZ2U6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtYmFkZ2UnKSEsXG4gICAgd2l6YXJkVGl0bGU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtdGl0bGUnKSEsXG4gICAgd2l6YXJkQm9keTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpemFyZC1ib2R5JykhLFxuICAgIHdpemFyZENhbGxvdXQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtY2FsbG91dCcpISxcbiAgICB3aXphcmRUYWtlYXdheTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpemFyZC10YWtlYXdheScpISxcbiAgICB3aXphcmRUaXA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtdGlwJykhLFxuICAgIHdpemFyZFNraXA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIHdpemFyZE5leHQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGVuZE92ZXJsYXk6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtb3ZlcmxheScpISxcbiAgICBlbmRCYWRnZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1iYWRnZScpISxcbiAgICBlbmRUaXRsZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpISxcbiAgICBlbmREZXNjOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlc2MnKSEsXG4gICAgZW5kU3RhdHM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3RhdHMnKSEsXG4gICAgYnRuUmVwbGF5OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGJ0bkNob29zZU5hdGlvbjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jaG9vc2UtbmF0aW9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgdG9vbHRpcFBvcG92ZXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sdGlwLXBvcG92ZXInKSEsXG4gICAgdG9vbHRpcFRpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbHRpcC10aXRsZScpISxcbiAgICB0b29sdGlwVGV4dDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2x0aXAtdGV4dCcpISxcbiAgICB0b2FzdEJhbm5lcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpISxcbiAgICBwYW5lbFB5cmFtaWQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1weXJhbWlkJykhLFxuICAgIHBhbmVsQ29udHJvbHM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1jb250cm9scycpISxcbiAgICBwYW5lbFRvb2xraXQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC10b29sa2l0JykhLFxuICB9O1xuXG4gIHByaXZhdGUgc2xpZGVyczogUmVjb3JkPGtleW9mIEJ1ZGdldEFsbG9jYXRpb24sIEhUTUxJbnB1dEVsZW1lbnQ+O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuc2ltID0gbmV3IERlbW9ncmFwaGljU2ltdWxhdGlvbih0aGlzLnNlbGVjdGVkTmF0aW9uSWQpO1xuICAgIGNvbnN0IHB5cmFtaWRDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHlyYW1pZC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICBjb25zdCBjaGFydHNDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hhcnRzLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucHlyYW1pZFJlbmRlcmVyID0gbmV3IFB5cmFtaWRSZW5kZXJlcihweXJhbWlkQ2FudmFzKTtcbiAgICB0aGlzLmNoYXJ0c1JlbmRlcmVyID0gbmV3IENoYXJ0c1JlbmRlcmVyKGNoYXJ0c0NhbnZhcyk7XG5cbiAgICB0aGlzLnNsaWRlcnMgPSB7XG4gICAgICBoZWFsdGhjYXJlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWhlYWx0aGNhcmUnKSBhcyBIVE1MSW5wdXRFbGVtZW50LFxuICAgICAgZWR1Y2F0aW9uOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWVkdWNhdGlvbicpIGFzIEhUTUxJbnB1dEVsZW1lbnQsXG4gICAgICBwZW5zaW9uczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1wZW5zaW9ucycpIGFzIEhUTUxJbnB1dEVsZW1lbnQsXG4gICAgICBlY29ub215OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWVjb25vbXknKSBhcyBIVE1MSW5wdXRFbGVtZW50LFxuICAgIH07XG5cbiAgICB0aGlzLmJ1aWxkTmF0aW9uQ2FyZHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICAgIHRoaXMuZWwuYXBwU2hlbGwuY2xhc3NMaXN0LmFkZCgnbW9kYWwtYWN0aXZlJyk7XG4gICAgdGhpcy5yZXNpemVBbGwoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuXG4gICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5Py50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMucmVzaXplQWxsKCk7XG4gICAgICB0aGlzLnB5cmFtaWRSZW5kZXJlci5yZW5kZXIodGhpcy5zaW0uY29ob3J0cywgdGhpcy5zaW0ubWV0cmljcywgMC4wMTYpO1xuICAgICAgdGhpcy5jaGFydHNSZW5kZXJlci5yZW5kZXIodGhpcy5zaW0uaGlzdG9yeSwgdGhpcy5zaW0ubWV0cmljcyk7XG4gICAgfSk7XG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKG1zKSA9PiB0aGlzLmxvb3AobXMpKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgZW5zdXJlQXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKCF0aGlzLmF1ZGlvVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuYXVkaW9VbmxvY2tlZCA9IHRydWU7XG4gICAgICBhd2FpdCBhdWRpby51bmxvY2soKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmF1ZGlvTG9hZGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IGF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2FtYmllbnQubXAzJyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgIHNsaWRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfc2xpZGVyLndhdicsXG4gICAgICAgIHN0YWdlX3VwOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFnZV91cC53YXYnLFxuICAgICAgICBncmFudDogJ2Fzc2V0cy9hdWRpby9zZnhfZ3JhbnQud2F2JyxcbiAgICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsXG4gICAgICAgIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2JyxcbiAgICAgIH0pO1xuICAgICAgaWYgKCFhdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeChuYW1lOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYXVkaW9Mb2FkZWQgfHwgYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgYXVkaW8ucGxheVNmeChuYW1lKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGROYXRpb25DYXJkcygpOiB2b2lkIHtcbiAgICB0aGlzLmVsLm5hdGlvbkNhcmRzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcHJvZmlsZSBvZiBOQVRJT05fUFJPRklMRVMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgbmF0aW9uLWNhcmQke3Byb2ZpbGUuaWQgPT09IHRoaXMuc2VsZWN0ZWROYXRpb25JZCA/ICcgc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIGJ0bi5kYXRhc2V0Lm5hdGlvbiA9IHByb2ZpbGUuaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibmF0aW9uLWNhcmQtdG9wXCI+XG4gICAgICAgICAgPGgzPiR7cHJvZmlsZS5uYW1lfTwvaDM+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJkaWZmLXRhZ1wiPiR7cHJvZmlsZS5kaWZmaWN1bHR5fTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJuYXRpb24tc3ViXCI+JHtwcm9maWxlLnN1YnRpdGxlfTwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cIm5hdGlvbi1kZXNjXCI+JHtwcm9maWxlLmRlc2NyaXB0aW9ufTwvcD5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZW5zdXJlQXVkaW8oKTtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkTmF0aW9uSWQgPSBwcm9maWxlLmlkO1xuICAgICAgICB0aGlzLnNpbS5yZXNldChwcm9maWxlLmlkKTtcbiAgICAgICAgdGhpcy5wcmV2U3RhZ2UgPSB0aGlzLnNpbS5tZXRyaWNzLnN0YWdlO1xuICAgICAgICB0aGlzLmVsLm5hdGlvbkNhcmRzLnF1ZXJ5U2VsZWN0b3JBbGwoJy5uYXRpb24tY2FyZCcpLmZvckVhY2goKGMpID0+IHtcbiAgICAgICAgICBjLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgKGMgYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQubmF0aW9uID09PSBwcm9maWxlLmlkKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWwubmF0aW9uQ2FyZHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVzaXplQWxsKCkpO1xuXG4gICAgdGhpcy5lbC5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW8oKTtcbiAgICAgIHRoaXMucGxheVNmeCgnc3RhZ2VfdXAnKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKHRoaXMuc2VsZWN0ZWROYXRpb25JZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsLmJ0blBsYXlQYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW8oKTtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMudG9nZ2xlUGF1c2UoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5zcGVlZC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbnN1cmVBdWRpbygpO1xuICAgICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIGNvbnN0IHNwZCA9IE51bWJlcigoYnRuIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LnNwZWVkIHx8IDEpO1xuICAgICAgICB0aGlzLnNldFNwZWVkKHNwZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwuYnRuU3RlcERlY2FkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW8oKTtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RlcERlY2FkZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbC5idG5IZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpbygpO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5vcGVuVHV0b3JpYWwoMCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvKCk7XG4gICAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgICBpZiAoIWF1ZGlvLmlzTXV0ZWQoKSAmJiB0aGlzLmF1ZGlvTG9hZGVkKSB7XG4gICAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDQwMCB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIChbJ2hlYWx0aGNhcmUnLCAnZWR1Y2F0aW9uJywgJ3BlbnNpb25zJywgJ2Vjb25vbXknXSBhcyAoa2V5b2YgQnVkZ2V0QWxsb2NhdGlvbilbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICB0aGlzLnNsaWRlcnNba2V5XS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbnN1cmVBdWRpbygpO1xuICAgICAgICB0aGlzLnBsYXlTZngoJ3NsaWRlcicpO1xuICAgICAgICB0aGlzLnNpbS5zZXRCdWRnZXRLZXkoa2V5LCBOdW1iZXIodGhpcy5zbGlkZXJzW2tleV0udmFsdWUpKTtcbiAgICAgICAgdGhpcy5zeW5jQnVkZ2V0U2xpZGVycygpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcubnVkZ2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZW5zdXJlQXVkaW8oKTtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdzbGlkZXInKTtcbiAgICAgICAgY29uc3QgZWwgPSBidG4gYXMgSFRNTEVsZW1lbnQ7XG4gICAgICAgIGNvbnN0IGtleSA9IGVsLmRhdGFzZXQubnVkZ2UgYXMga2V5b2YgQnVkZ2V0QWxsb2NhdGlvbjtcbiAgICAgICAgY29uc3QgZGVsdGEgPSBOdW1iZXIoZWwuZGF0YXNldC5kZWx0YSB8fCAwKTtcbiAgICAgICAgdGhpcy5zaW0uc2V0QnVkZ2V0S2V5KGtleSwgdGhpcy5zaW0uYnVkZ2V0W2tleV0gKyBkZWx0YSk7XG4gICAgICAgIHRoaXMuc3luY0J1ZGdldFNsaWRlcnMoKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbC5idG5Db3JlU2Nob29scy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW8oKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc2ltLnRvZ2dsZUNvcmVTY2hvb2xzKCk7XG4gICAgICB0aGlzLnBsYXlTZngoJ2dyYW50Jyk7XG4gICAgICB0aGlzLnNob3dUb2FzdChhY3RpdmUgPyAnQ29yZSBTY2hvb2xzIHByaW9yaXRpemVkISBTY2hvb2wgc3RyYWluIHJlZHVjZWQuJyA6ICdDb3JlIFNjaG9vbHMgcmV0dXJuZWQgdG8gc3RhbmRhcmQgbW9kZS4nKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsLmJ0bkNhdGNoVXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvKCk7XG4gICAgICBpZiAodGhpcy5zaW0uYWN0aXZhdGVDYXRjaFVwR3JhbnRzKCkpIHtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdncmFudCcpO1xuICAgICAgICB0aGlzLnB5cmFtaWRSZW5kZXJlci50cmlnZ2VyQ2VsZWJyYXRpb24oJyNGNTlFMEInKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ0NhdGNoLVVwIEdyYW50cyBkZXBsb3llZCEgTW9tZW50dW0gYm9vc3RlZC4nKTtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZWwuYnRuU3R1ZGVudFN1cHBvcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvKCk7XG4gICAgICBpZiAodGhpcy5zaW0uYWN0aXZhdGVTdHVkZW50U3VwcG9ydCgpKSB7XG4gICAgICAgIHRoaXMucGxheVNmeCgnZ3JhbnQnKTtcbiAgICAgICAgdGhpcy5weXJhbWlkUmVuZGVyZXIudHJpZ2dlckNlbGVicmF0aW9uKCcjMEQ5NDg4Jyk7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdJbnRlbnNpdmUgU3R1ZGVudCBTdXBwb3J0IGFjdGl2ZSEgTGl0ZXJhY3kgc3VyZ2luZy4nKTtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIERvY2tlZCBUdXRvcmlhbCBCYXIgYnV0dG9uc1xuICAgIHRoaXMuZWwudHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW8oKTtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuYWR2YW5jZVdpemFyZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbC50dXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpbygpO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZVdpemFyZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RhZ2UvQ3Jpc2lzIFdpemFyZCBNb2RhbCBidXR0b25zXG4gICAgdGhpcy5lbC53aXphcmROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpbygpO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5hZHZhbmNlV2l6YXJkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsLndpemFyZFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvKCk7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlV2l6YXJkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW8oKTtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZWwuZW5kT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKHRoaXMuc2VsZWN0ZWROYXRpb25JZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsLmJ0bkNob29zZU5hdGlvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW8oKTtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZWwuZW5kT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZWwudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbC5hcHBTaGVsbC5jbGFzc0xpc3QuYWRkKCdtb2RhbC1hY3RpdmUnKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS10b29sdGlwXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBlbCBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGNvbnN0IGtleSA9IHRhcmdldC5kYXRhc2V0LnRvb2x0aXAgfHwgJyc7XG4gICAgICBjb25zdCBlbnRyeSA9IEdMT1NTQVJZX1RPT0xUSVBTW2tleV07XG4gICAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgICBpZiAodGFyZ2V0LmNsYXNzTGlzdC5jb250YWlucygndGlwLWJ0bicpKSB7XG4gICAgICAgIHRhcmdldC5hZGRFdmVudExpc3RlbmVyKCdtb3VzZWVudGVyJywgKCkgPT4gdGhpcy5zaG93VG9vbHRpcCh0YXJnZXQsIGtleSkpO1xuICAgICAgICB0YXJnZXQuYWRkRXZlbnRMaXN0ZW5lcignbW91c2VsZWF2ZScsICgpID0+IHRoaXMuaGlkZVRvb2x0aXAoKSk7XG4gICAgICAgIHRhcmdldC5hZGRFdmVudExpc3RlbmVyKCdibHVyJywgKCkgPT4gdGhpcy5oaWRlVG9vbHRpcCgpKTtcbiAgICAgICAgdGFyZ2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICAgIHRoaXMuc2hvd1Rvb2x0aXAodGFyZ2V0LCBrZXkpO1xuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRhcmdldC50aXRsZSA9IGAke2VudHJ5LnRpdGxlfTogJHtlbnRyeS50ZXh0fWA7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGlkZVRvb2x0aXAoKSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlV2l6YXJkKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZVdpemFyZCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnRvZ2dsZVBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgICAgdGhpcy5zZXRTcGVlZCgxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJykge1xuICAgICAgICB0aGlzLnNldFNwZWVkKDIpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzMnIHx8IGUua2V5ID09PSAnNCcpIHtcbiAgICAgICAgdGhpcy5zZXRTcGVlZCg0KTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIHRoaXMuc3RlcERlY2FkZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlc2l6ZUFsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnB5cmFtaWRSZW5kZXJlci5yZXNpemUoKTtcbiAgICB0aGlzLmNoYXJ0c1JlbmRlcmVyLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEdhbWUobmF0aW9uSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWROYXRpb25JZCA9IG5hdGlvbklkO1xuICAgIHRoaXMuc2ltLnJlc2V0KG5hdGlvbklkKTtcbiAgICB0aGlzLnByZXZTdGFnZSA9IHRoaXMuc2ltLm1ldHJpY3Muc3RhZ2U7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5lbC50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbC5lbmRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWwud2l6YXJkT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsLmFwcFNoZWxsLmNsYXNzTGlzdC5yZW1vdmUoJ21vZGFsLWFjdGl2ZScpO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG5cbiAgICBpZiAoIXRoaXMudHV0b3JpYWxTZWVuKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU2VlbiA9IHRydWU7XG4gICAgICB0aGlzLm9wZW5UdXRvcmlhbCgwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbC50dXRvcmlhbEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gICAgdGhpcy5yZXNpemVBbGwoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5UdXRvcmlhbChzdGVwSWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSBzdGVwSWR4O1xuICAgIHRoaXMuYWN0aXZlV2l6YXJkID0gbnVsbDtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcElkeF07XG4gICAgdGhpcy5lbC50dXRCYWRnZS50ZXh0Q29udGVudCA9IGBUVVRPUklBTCAke3N0ZXAuc3RlcH0gLyAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgIHRoaXMuZWwudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMuZWwudHV0Qm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICB0aGlzLmVsLnR1dE5leHQudGV4dENvbnRlbnQgPSBzdGVwSWR4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ0dvdCBJdCEnIDogJ05leHQnO1xuICAgIHRoaXMuZWwudHV0b3JpYWxCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmNsZWFyVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgaWYgKHN0ZXAuaGlnaGxpZ2h0ID09PSAncHlyYW1pZCcpIHRoaXMuZWwucGFuZWxQeXJhbWlkLmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLWhpZ2hsaWdodCcpO1xuICAgIGVsc2UgaWYgKHN0ZXAuaGlnaGxpZ2h0ID09PSAnY29udHJvbHMnKSB0aGlzLmVsLnBhbmVsQ29udHJvbHMuY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gICAgZWxzZSBpZiAoc3RlcC5oaWdobGlnaHQgPT09ICd0b29sa2l0JykgdGhpcy5lbC5wYW5lbFRvb2xraXQuY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMucmVzaXplQWxsKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuU3RhZ2VXaXphcmQoZXZlbnQ6IFdpemFyZEV2ZW50KTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuc3luY1BsYXlQYXVzZUJ1dHRvbigpO1xuICAgIHRoaXMuYWN0aXZlV2l6YXJkID0gZXZlbnQ7XG4gICAgdGhpcy50dXRvcmlhbEluZGV4ID0gLTE7XG4gICAgdGhpcy5lbC50dXRvcmlhbEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNsZWFyVHV0b3JpYWxIaWdobGlnaHRzKCk7XG5cbiAgICB0aGlzLmVsLndpemFyZEJhZGdlLnRleHRDb250ZW50ID0gZXZlbnQuYmFkZ2U7XG4gICAgdGhpcy5lbC53aXphcmRCYWRnZS5jbGFzc05hbWUgPSBgd2l6YXJkLWJhZGdlICR7ZXZlbnQuYWNjZW50fWA7XG4gICAgdGhpcy5lbC53aXphcmRUaXRsZS50ZXh0Q29udGVudCA9IGV2ZW50LnRpdGxlO1xuICAgIHRoaXMuZWwud2l6YXJkQm9keS50ZXh0Q29udGVudCA9IGV2ZW50LnN1bW1hcnk7XG4gICAgdGhpcy5lbC53aXphcmRUYWtlYXdheS50ZXh0Q29udGVudCA9IGBLZXkgSWRlYTogJHtldmVudC5rZXlUYWtlYXdheX1gO1xuICAgIHRoaXMuZWwud2l6YXJkVGlwLnRleHRDb250ZW50ID0gYERlbW9ncmFwaGVyIFRpcDogJHtldmVudC5hY3Rpb25UaXB9YDtcbiAgICB0aGlzLmVsLndpemFyZENhbGxvdXQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbC53aXphcmRTa2lwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWwud2l6YXJkTmV4dC50ZXh0Q29udGVudCA9ICdHb3QgaXQhIENvbnRpbnVlJztcbiAgICB0aGlzLmVsLndpemFyZE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbC5hcHBTaGVsbC5jbGFzc0xpc3QuYWRkKCdtb2RhbC1hY3RpdmUnKTtcblxuICAgIGlmIChldmVudC5pZC5zdGFydHNXaXRoKCdzdGFnZV8nKSkge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdzdGFnZV91cCcpO1xuICAgICAgdGhpcy5weXJhbWlkUmVuZGVyZXIudHJpZ2dlckNlbGVicmF0aW9uKGV2ZW50LmFjY2VudCA9PT0gJ2luZGlnbycgPyAnIzRGNDZFNScgOiAnIzBEOTQ4OCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2FsZXJ0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlV2l6YXJkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsSW5kZXggPj0gMCkge1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxJbmRleCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy5vcGVuVHV0b3JpYWwodGhpcy50dXRvcmlhbEluZGV4ICsgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNsb3NlV2l6YXJkKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuY2xvc2VXaXphcmQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VXaXphcmQoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEluZGV4ID0gLTE7XG4gICAgdGhpcy5hY3RpdmVXaXphcmQgPSBudWxsO1xuICAgIHRoaXMuc2ltLnBlbmRpbmdXaXphcmQgPSBudWxsO1xuICAgIHRoaXMuY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLmVsLnR1dG9yaWFsQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWwud2l6YXJkT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsLmFwcFNoZWxsLmNsYXNzTGlzdC5yZW1vdmUoJ21vZGFsLWFjdGl2ZScpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zeW5jUGxheVBhdXNlQnV0dG9uKCk7XG4gICAgfVxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnJlc2l6ZUFsbCgpKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclR1dG9yaWFsSGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICB0aGlzLmVsLnBhbmVsUHlyYW1pZC5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgICB0aGlzLmVsLnBhbmVsQ29udHJvbHMuY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gICAgdGhpcy5lbC5wYW5lbFRvb2xraXQuY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVBhdXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5wYXVzZWQgPSAhdGhpcy5wYXVzZWQ7XG4gICAgdGhpcy5zeW5jUGxheVBhdXNlQnV0dG9uKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0U3BlZWQoc3BkOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNwZWVkID0gc3BkO1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5zcGVlZC1idG4nKS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICBiLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIE51bWJlcigoYiBhcyBIVE1MRWxlbWVudCkuZGF0YXNldC5zcGVlZCkgPT09IHNwZCk7XG4gICAgfSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcERlY2FkZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnR1dG9yaWFsSW5kZXggPj0gMCB8fCB0aGlzLmFjdGl2ZVdpemFyZCkgcmV0dXJuO1xuICAgIGNvbnN0IG91dGNvbWUgPSB0aGlzLnNpbS5zdGVwWWVhcnMoMTAsIHRydWUpO1xuICAgIHRoaXMuaGFuZGxlUG9zdFN0ZXAob3V0Y29tZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvc3RTdGVwKG91dGNvbWU6ICd2aWN0b3J5JyB8ICdnYW1lb3ZlcicgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLm1ldHJpY3Muc3RhZ2UgPiB0aGlzLnByZXZTdGFnZSkge1xuICAgICAgdGhpcy5wcmV2U3RhZ2UgPSB0aGlzLnNpbS5tZXRyaWNzLnN0YWdlO1xuICAgICAgdGhpcy5weXJhbWlkUmVuZGVyZXIudHJpZ2dlckNlbGVicmF0aW9uKCcjMEQ5NDg4Jyk7XG4gICAgfVxuICAgIGlmIChvdXRjb21lID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuc2hvd0VuZFNjcmVlbih0cnVlKTtcbiAgICB9IGVsc2UgaWYgKG91dGNvbWUgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuc2hvd0VuZFNjcmVlbihmYWxzZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNpbS5wZW5kaW5nV2l6YXJkICYmICF0aGlzLmFjdGl2ZVdpemFyZCkge1xuICAgICAgY29uc3QgZXYgPSB0aGlzLnNpbS5wZW5kaW5nV2l6YXJkO1xuICAgICAgdGhpcy5zaW0ucGVuZGluZ1dpemFyZCA9IG51bGw7XG4gICAgICB0aGlzLm9wZW5TdGFnZVdpemFyZChldik7XG4gICAgfVxuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dFbmRTY3JlZW4odmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLnNjcmVlbiA9IHZpY3RvcnkgPyAndmljdG9yeScgOiAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc3luY1BsYXlQYXVzZUJ1dHRvbigpO1xuICAgIGNvbnN0IG0gPSB0aGlzLnNpbS5tZXRyaWNzO1xuXG4gICAgaWYgKHZpY3RvcnkpIHtcbiAgICAgIHRoaXMucGxheVNmeCgndmljdG9yeScpO1xuICAgICAgdGhpcy5weXJhbWlkUmVuZGVyZXIudHJpZ2dlckNlbGVicmF0aW9uKCcjNEY0NkU1Jyk7XG4gICAgICB0aGlzLmVsLmVuZEJhZGdlLnRleHRDb250ZW50ID0gJ01JTEVTVE9ORSBBQ0hJRVZFRCc7XG4gICAgICB0aGlzLmVsLmVuZEJhZGdlLmNsYXNzTmFtZSA9ICd3aXphcmQtYmFkZ2UnO1xuICAgICAgdGhpcy5lbC5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICcxMCBCaWxsaW9uIFBlYWsgJiBTdGFiaWxpemF0aW9uISc7XG4gICAgICB0aGlzLmVsLmVuZERlc2MudGV4dENvbnRlbnQgPSBgWW91IGd1aWRlZCAke3RoaXMuc2ltLnByb2ZpbGUubmFtZX0gc21vb3RobHkgdGhyb3VnaCB0aGUgNC1TdGFnZSBEZW1vZ3JhcGhpYyBUcmFuc2l0aW9uISBCeSBpbnZlc3RpbmcgaW4gY2hpbGQgc3Vydml2YWwsIHdvbWVuXHUyMDE5cyBlZHVjYXRpb24sIGFuZCBzZW5pb3IgY2FyZSwgZmFtaWx5IHNpemUgc2hpZnRlZCBuYXR1cmFsbHkgdG8gfiR7bS5mZXJ0aWxpdHlSYXRlLnRvRml4ZWQoMSl9IGtpZHMgYW5kIHRoZSBweXJhbWlkIHRyYW5zZm9ybWVkIGludG8gYSBzdGFibGUgcmVjdGFuZ2xlLmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxheVNmeCgnYWxlcnQnKTtcbiAgICAgIHRoaXMuZWwuZW5kQmFkZ2UudGV4dENvbnRlbnQgPSAnQlVER0VUIENSSVNJUyc7XG4gICAgICB0aGlzLmVsLmVuZEJhZGdlLmNsYXNzTmFtZSA9ICd3aXphcmQtYmFkZ2UgY29yYWwnO1xuICAgICAgdGhpcy5lbC5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdOYXRpb25hbCBTdGFiaWxpdHkgRHJvcHBlZCEnO1xuICAgICAgdGhpcy5lbC5lbmREZXNjLnRleHRDb250ZW50ID0gYFByb2xvbmdlZCBzdHJhaW4gb24gc2Nob29scyBvciBwZW5zaW9ucyBvdmVyd2hlbG1lZCAke3RoaXMuc2ltLnByb2ZpbGUubmFtZX0ncyBidWRnZXQuIFRyeSBiYWxhbmNpbmcgRWR1Y2F0aW9uIGR1cmluZyBTdGFnZSAyIFlvdXRoIEJvb21zLCBzaGlmdGluZyBmdW5kcyB0byBQZW5zaW9ucyBpbiBTdGFnZSA0LCBhbmQgdXNpbmcgQ2F0Y2gtVXAgR3JhbnRzIGVhcmx5IWA7XG4gICAgfVxuXG4gICAgY29uc3Qgc3RhcnMgPSB2aWN0b3J5XG4gICAgICA/IG0uc3RhYmlsaXR5ID49IDgwICYmIG0uZWR1SW5kZXggPj0gNzggPyAnXHUyNjA1XHUyNjA1XHUyNjA1JyA6IG0uc3RhYmlsaXR5ID49IDYyID8gJ1x1MjYwNVx1MjYwNVx1MjYwNicgOiAnXHUyNjA1XHUyNjA2XHUyNjA2J1xuICAgICAgOiAnXHUyNjA2XHUyNjA2XHUyNjA2JztcblxuICAgIHRoaXMuZWwuZW5kU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LWJveFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtbGFiZWxcIj5QZWFrIEdsb2JhbCBFcXVpdmFsZW50PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdC12YWxcIj4ke20ucGVha0dsb2JhbEVxdWl2Qi50b0ZpeGVkKDEpfSBCaWxsaW9uPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdC1ib3hcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LWxhYmVsXCI+RmluYWwgRmVydGlsaXR5IFJhdGU8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LXZhbFwiPiR7bS5mZXJ0aWxpdHlSYXRlLnRvRml4ZWQoMil9IGtpZHM8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LWJveFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtbGFiZWxcIj5MaWZlIEV4cGVjdGFuY3k8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LXZhbFwiPiR7TWF0aC5yb3VuZChtLmxpZmVFeHBlY3RhbmN5KX0geWVhcnM8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LWJveFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtbGFiZWxcIj5EZW1vZ3JhcGhlciBSYXRpbmc8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LXZhbFwiPiR7c3RhcnN9ICgke20uc2NvcmV9KTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuZWwuZW5kT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9vbHRpcCh0YXJnZXQ6IEhUTUxFbGVtZW50LCBrZXk6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGVudHJ5ID0gR0xPU1NBUllfVE9PTFRJUFNba2V5XTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgdGhpcy5lbC50b29sdGlwVGl0bGUudGV4dENvbnRlbnQgPSBlbnRyeS50aXRsZTtcbiAgICB0aGlzLmVsLnRvb2x0aXBUZXh0LnRleHRDb250ZW50ID0gZW50cnkudGV4dDtcbiAgICB0aGlzLmVsLnRvb2x0aXBQb3BvdmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgcmVjdCA9IHRhcmdldC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBwb3BSZWN0ID0gdGhpcy5lbC50b29sdGlwUG9wb3Zlci5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBsZXQgbGVmdCA9IHJlY3QubGVmdCArIHJlY3Qud2lkdGggLyAyIC0gcG9wUmVjdC53aWR0aCAvIDI7XG4gICAgbGV0IHRvcCA9IHJlY3QuYm90dG9tICsgODtcbiAgICBpZiAobGVmdCA8IDEwKSBsZWZ0ID0gMTA7XG4gICAgaWYgKGxlZnQgKyBwb3BSZWN0LndpZHRoID4gd2luZG93LmlubmVyV2lkdGggLSAxMCkge1xuICAgICAgbGVmdCA9IHdpbmRvdy5pbm5lcldpZHRoIC0gcG9wUmVjdC53aWR0aCAtIDEwO1xuICAgIH1cbiAgICBpZiAodG9wICsgcG9wUmVjdC5oZWlnaHQgPiB3aW5kb3cuaW5uZXJIZWlnaHQgLSAxMCkge1xuICAgICAgdG9wID0gcmVjdC50b3AgLSBwb3BSZWN0LmhlaWdodCAtIDg7XG4gICAgfVxuICAgIHRoaXMuZWwudG9vbHRpcFBvcG92ZXIuc3R5bGUubGVmdCA9IGAke01hdGgucm91bmQobGVmdCl9cHhgO1xuICAgIHRoaXMuZWwudG9vbHRpcFBvcG92ZXIuc3R5bGUudG9wID0gYCR7TWF0aC5yb3VuZChNYXRoLm1heCgxMCwgdG9wKSl9cHhgO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlVG9vbHRpcCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsLnRvb2x0aXBQb3BvdmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmVsLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuZWwudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gMi44O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlSWNvbigpOiB2b2lkIHtcbiAgICB0aGlzLmVsLmJ0bk11dGUudGV4dENvbnRlbnQgPSBhdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUGxheVBhdXNlQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMuZWwuYnRuUGxheVBhdXNlLnRleHRDb250ZW50ID0gdGhpcy5wYXVzZWQgPyAnUGxheScgOiAnUGF1c2UnO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQnVkZ2V0U2xpZGVycygpOiB2b2lkIHtcbiAgICBjb25zdCBiID0gdGhpcy5zaW0uYnVkZ2V0O1xuICAgIChbJ2hlYWx0aGNhcmUnLCAnZWR1Y2F0aW9uJywgJ3BlbnNpb25zJywgJ2Vjb25vbXknXSBhcyAoa2V5b2YgQnVkZ2V0QWxsb2NhdGlvbilbXSkuZm9yRWFjaCgoaykgPT4ge1xuICAgICAgdGhpcy5zbGlkZXJzW2tdLnZhbHVlID0gU3RyaW5nKGJba10pO1xuICAgICAgY29uc3QgdmFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdmFsLSR7a31gKTtcbiAgICAgIGlmICh2YWxFbCkgdmFsRWwudGV4dENvbnRlbnQgPSBgJHtiW2tdfSVgO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVUkoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuc2ltLm1ldHJpY3M7XG4gICAgY29uc3QgcCA9IHRoaXMuc2ltLnBvbGljeTtcblxuICAgIHRoaXMuZWwuaHVkTmF0aW9uLnRleHRDb250ZW50ID0gdGhpcy5zaW0ucHJvZmlsZS5uYW1lO1xuICAgIHRoaXMuZWwuaHVkU3RhZ2VQaWxsLnRleHRDb250ZW50ID0gbS5zdGFnZU5hbWU7XG4gICAgdGhpcy5lbC5odWRTdGFnZVBpbGwuY2xhc3NOYW1lID0gYHN0YWdlLXBpbGwgc3RhZ2UtJHttLnN0YWdlfWA7XG4gICAgdGhpcy5lbC5rcGlGZXJ0aWxpdHkudGV4dENvbnRlbnQgPSBtLmZlcnRpbGl0eVJhdGUudG9GaXhlZCgxKTtcbiAgICB0aGlzLmVsLmtwaUdsb2JhbC50ZXh0Q29udGVudCA9IGAke20uZ2xvYmFsRXF1aXZCLnRvRml4ZWQoMSl9QmA7XG4gICAgdGhpcy5lbC5rcGlTdGFiaWxpdHkudGV4dENvbnRlbnQgPSBgJHttLnN0YWJpbGl0eX0lYDtcbiAgICB0aGlzLmVsLmtwaVllYXIudGV4dENvbnRlbnQgPSBTdHJpbmcobS55ZWFyKTtcblxuICAgIHRoaXMuZWwucHlyYW1pZFNoYXBlQmFkZ2UudGV4dENvbnRlbnQgPSBtLnB5cmFtaWRTaGFwZU5hbWU7XG4gICAgdGhpcy5lbC5sZWdZb3V0aC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQobS55b3V0aFBjdCl9JWA7XG4gICAgdGhpcy5lbC5sZWdXb3JraW5nLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChtLndvcmtpbmdQY3QpfSVgO1xuICAgIHRoaXMuZWwubGVnU2VuaW9yLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChtLnNlbmlvclBjdCl9JWA7XG5cbiAgICBjb25zdCBzaWduID0gbS5ncm93dGhSYXRlUGN0ID49IDAgPyAnKycgOiAnJztcbiAgICB0aGlzLmVsLmdyb3d0aEJhZGdlLnRleHRDb250ZW50ID0gYCR7c2lnbn0ke20uZ3Jvd3RoUmF0ZVBjdC50b0ZpeGVkKDEpfSUveXJgO1xuXG4gICAgLy8gRGVtb2dyYXBoZXIgVG9vbGtpdCBwcm9ncmVzc2l2ZSB1bmxvY2tzXG4gICAgdGhpcy5lbC50b29sTGlmZS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQobS5saWZlRXhwZWN0YW5jeSl9IHlyc2A7XG4gICAgdGhpcy5lbC50b29sTGlmZVN1Yi50ZXh0Q29udGVudCA9IGBOYXRpb246ICR7TWF0aC5yb3VuZChtLnBvcHVsYXRpb25NKX1NYDtcblxuICAgIGNvbnN0IHMyID0gbS5zdGFnZSA+PSAyO1xuICAgIHRoaXMuZWwudGlsZURlcGVuZGVuY3kuY2xhc3NMaXN0LnRvZ2dsZSgndW5sb2NrZWQnLCBzMik7XG4gICAgdGhpcy5lbC50aWxlRGVwZW5kZW5jeS5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhczIpO1xuICAgIHRoaXMuZWwudG9vbFlvdXRoRGVwLnRleHRDb250ZW50ID0gczIgPyBgJHttLnlvdXRoRGVwZW5kZW5jeVJhdGlvfSAvIDEwMGAgOiAnTG9ja2VkJztcbiAgICB0aGlzLmVsLnRvb2xZb3V0aFN1Yi50ZXh0Q29udGVudCA9IHMyID8gJ0tpZHMgcGVyIDEwMCB3b3JrZXJzJyA6ICdVbmxvY2tzIGluIFN0YWdlIDInO1xuXG4gICAgY29uc3QgczMgPSBtLnN0YWdlID49IDM7XG4gICAgdGhpcy5lbC50aWxlRGl2aWRlbmQuY2xhc3NMaXN0LnRvZ2dsZSgndW5sb2NrZWQnLCBzMyk7XG4gICAgdGhpcy5lbC50aWxlRGl2aWRlbmQuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgIXMzKTtcbiAgICB0aGlzLmVsLnRvb2xXb3JrZm9yY2UudGV4dENvbnRlbnQgPSBzMyA/IGAke20ud29ya2ZvcmNlUmVhZGluZXNzfSVgIDogJ0xvY2tlZCc7XG4gICAgdGhpcy5lbC50b29sV29ya2ZvcmNlU3ViLnRleHRDb250ZW50ID0gczMgPyAnTGl0ZXJhY3kgJiBEaXZpZGVuZCcgOiAnVW5sb2NrcyBpbiBTdGFnZSAzJztcblxuICAgIGNvbnN0IHM0ID0gbS5zdGFnZSA+PSA0O1xuICAgIHRoaXMuZWwudGlsZVNvbHZlbmN5LmNsYXNzTGlzdC50b2dnbGUoJ3VubG9ja2VkJywgczQpO1xuICAgIHRoaXMuZWwudGlsZVNvbHZlbmN5LmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFzNCk7XG4gICAgdGhpcy5lbC50b29sU29sdmVuY3kudGV4dENvbnRlbnQgPSBzNCA/IGAke20ucGVuc2lvblNvbHZlbmN5WWVhcnN9IHlyc2AgOiAnTG9ja2VkJztcbiAgICB0aGlzLmVsLnRvb2xTb2x2ZW5jeVN1Yi50ZXh0Q29udGVudCA9IHM0ID8gYCR7bS53b3JrZXJzUGVyU2VuaW9yfSB3b3JrZXJzIC8gc2VuaW9yYCA6ICdVbmxvY2tzIGluIFN0YWdlIDQnO1xuXG4gICAgdGhpcy5lbC5zdGFnZTRHb2FsQmFkZ2UudGV4dENvbnRlbnQgPSBzNFxuICAgICAgPyBgSG9sZCBTdGVhZHk6ICR7bS5zdGFnZTRTdGFibGVZZWFycy50b0ZpeGVkKDApfS8xMCB5cmBcbiAgICAgIDogYEdvYWw6IFN0YWdlICR7TWF0aC5taW4oNCwgbS5zdGFnZSArIDEpfWA7XG4gICAgdGhpcy5lbC5zdGFnZTRQcm9ncmVzc1dyYXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXM0KTtcbiAgICBpZiAoczQpIHtcbiAgICAgIHRoaXMuZWwuc3RhZ2U0WWVhcnNUZXh0LnRleHRDb250ZW50ID0gYCR7bS5zdGFnZTRTdGFibGVZZWFycy50b0ZpeGVkKDEpfSAvIDEwIHlyc2A7XG4gICAgICB0aGlzLmVsLnN0YWdlNFByb2dyZXNzRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKG0uc3RhZ2U0U3RhYmxlWWVhcnMgLyAxMCkgKiAxMDApfSVgO1xuICAgIH1cblxuICAgIC8vIEJ1ZGdldCAmIHBpbGxhciBzY29yZXNcbiAgICB0aGlzLnN5bmNCdWRnZXRTbGlkZXJzKCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lkeC1oZWFsdGhjYXJlJykhLnRleHRDb250ZW50ID0gYEhlYWx0aCAke20uaGVhbHRoSW5kZXh9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaWR4LWVkdWNhdGlvbicpIS50ZXh0Q29udGVudCA9IGBFZHUgJHttLmVkdUluZGV4fWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lkeC1wZW5zaW9ucycpIS50ZXh0Q29udGVudCA9IGBDYXJlICR7bS5wZW5zaW9uSW5kZXh9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaWR4LWVjb25vbXknKSEudGV4dENvbnRlbnQgPSBgRWNvbiAke20uZWNvbkluZGV4fWA7XG4gICAgdGhpcy5lbC52YWxSZXNlcnZlLnRleHRDb250ZW50ID0gYCR7bS5maXNjYWxSZXNlcnZlfSVgO1xuXG4gICAgLy8gU3RyYWluIG1ldGVyc1xuICAgIHRoaXMuZWwudmFsU2Nob29sU3RyYWluLnRleHRDb250ZW50ID0gYCR7bS5zY2hvb2xTdHJhaW59JWA7XG4gICAgdGhpcy5lbC5iYXJTY2hvb2xTdHJhaW4uc3R5bGUud2lkdGggPSBgJHttLnNjaG9vbFN0cmFpbn0lYDtcbiAgICB0aGlzLmVsLmJhclNjaG9vbFN0cmFpbi5jbGFzc05hbWUgPSBgbWluaS1maWxsICR7bS5zY2hvb2xTdHJhaW4gPj0gNTUgPyAnZGFuZ2VyJyA6ICdhbWJlcid9YDtcblxuICAgIHRoaXMuZWwudmFsUGVuc2lvblN0cmFpbi50ZXh0Q29udGVudCA9IGAke20ucGVuc2lvblN0cmFpbn0lYDtcbiAgICB0aGlzLmVsLmJhclBlbnNpb25TdHJhaW4uc3R5bGUud2lkdGggPSBgJHttLnBlbnNpb25TdHJhaW59JWA7XG4gICAgdGhpcy5lbC5iYXJQZW5zaW9uU3RyYWluLmNsYXNzTmFtZSA9IGBtaW5pLWZpbGwgJHttLnBlbnNpb25TdHJhaW4gPj0gNTUgPyAnZGFuZ2VyJyA6ICdpbmRpZ28nfWA7XG5cbiAgICAvLyBQb2xpY3kgQWN0aW9uIGJ1dHRvbnNcbiAgICB0aGlzLmVsLmJ0bkNvcmVTY2hvb2xzLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHAuY29yZVNjaG9vbHNBY3RpdmUpO1xuICAgIHRoaXMuZWwuc3RhdHVzQ29yZVNjaG9vbHMudGV4dENvbnRlbnQgPSBwLmNvcmVTY2hvb2xzQWN0aXZlID8gJ0FjdGl2ZScgOiAnT2ZmJztcblxuICAgIGNvbnN0IGN1Q2QgPSBNYXRoLmNlaWwocC5jYXRjaFVwQ29vbGRvd25ZZWFycyk7XG4gICAgdGhpcy5lbC5idG5DYXRjaFVwLmRpc2FibGVkID0gY3VDZCA+IDA7XG4gICAgdGhpcy5lbC5zdGF0dXNDYXRjaFVwLnRleHRDb250ZW50ID0gY3VDZCA+IDAgPyBgJHtjdUNkfXkgY2RgIDogJ1JlYWR5JztcblxuICAgIGNvbnN0IHNzQ2QgPSBNYXRoLmNlaWwocC5zdHVkZW50U3VwcG9ydENvb2xkb3duWWVhcnMpO1xuICAgIHRoaXMuZWwuYnRuU3R1ZGVudFN1cHBvcnQuZGlzYWJsZWQgPSBzc0NkID4gMDtcbiAgICB0aGlzLmVsLnN0YXR1c1N0dWRlbnRTdXBwb3J0LnRleHRDb250ZW50ID0gc3NDZCA+IDAgPyBgJHtzc0NkfXkgY2RgIDogJ1JlYWR5JztcblxuICAgIHRoaXMuc3luY1BsYXlQYXVzZUJ1dHRvbigpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGxvb3Aobm93TXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0U2VjID0gdGhpcy5sYXN0UmFmTXMgPiAwID8gTWF0aC5taW4oMC4xLCAobm93TXMgLSB0aGlzLmxhc3RSYWZNcykgLyAxMDAwKSA6IDAuMDE2O1xuICAgIHRoaXMubGFzdFJhZk1zID0gbm93TXM7XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0U2VjO1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZWwudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBHZW50bGUgbGl2ZSBicmVhdGhpbmcgcHJldmlldyBiZWhpbmQgdGl0bGUgc2NyZWVuXG4gICAgICB0aGlzLnRpdGxlUHJldmlld0Nsb2NrICs9IGR0U2VjO1xuICAgICAgdGhpcy5weXJhbWlkUmVuZGVyZXIucmVuZGVyKHRoaXMuc2ltLmNvaG9ydHMsIHRoaXMuc2ltLm1ldHJpY3MsIGR0U2VjKTtcbiAgICAgIHRoaXMuY2hhcnRzUmVuZGVyZXIucmVuZGVyKHRoaXMuc2ltLmhpc3RvcnksIHRoaXMuc2ltLm1ldHJpY3MpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKCF0aGlzLnBhdXNlZCAmJiAhdGhpcy5hY3RpdmVXaXphcmQpIHtcbiAgICAgICAgLy8gMXggPSAxLjYgc2ltdWxhdGVkIHllYXJzIHBlciByZWFsIHNlY29uZCwgMnggPSAzLjIsIDR4ID0gNi40XG4gICAgICAgIGNvbnN0IGR0WWVhcnMgPSBkdFNlYyAqIDEuNiAqIHRoaXMuc3BlZWQ7XG4gICAgICAgIGNvbnN0IG91dGNvbWUgPSB0aGlzLnNpbS5zdGVwWWVhcnMoZHRZZWFycywgdHJ1ZSk7XG4gICAgICAgIHRoaXMuaGFuZGxlUG9zdFN0ZXAob3V0Y29tZSk7XG4gICAgICB9XG4gICAgICB0aGlzLnB5cmFtaWRSZW5kZXJlci5yZW5kZXIodGhpcy5zaW0uY29ob3J0cywgdGhpcy5zaW0ubWV0cmljcywgZHRTZWMpO1xuICAgICAgdGhpcy5jaGFydHNSZW5kZXJlci5yZW5kZXIodGhpcy5zaW0uaGlzdG9yeSwgdGhpcy5zaW0ubWV0cmljcyk7XG4gICAgfVxuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChtcykgPT4gdGhpcy5sb29wKG1zKSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc2ltLm1ldHJpY3Muc2NvcmUsXG4gICAgICAgIGxpdmVzOiAxLFxuICAgICAgICB5ZWFyOiB0aGlzLnNpbS5tZXRyaWNzLnllYXIsXG4gICAgICAgIHN0YWdlOiB0aGlzLnNpbS5tZXRyaWNzLnN0YWdlLFxuICAgICAgICBmZXJ0aWxpdHlSYXRlOiB0aGlzLnNpbS5tZXRyaWNzLmZlcnRpbGl0eVJhdGUsXG4gICAgICAgIGdsb2JhbEVxdWl2QjogdGhpcy5zaW0ubWV0cmljcy5nbG9iYWxFcXVpdkIsXG4gICAgICAgIHN0YWJpbGl0eTogdGhpcy5zaW0ubWV0cmljcy5zdGFiaWxpdHksXG4gICAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICAgIHNwZWVkOiB0aGlzLnNwZWVkLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBuYXRpb25JZDogdGhpcy5zZWxlY3RlZE5hdGlvbklkLFxuICAgICAgICAgIGJ1ZGdldDogeyAuLi50aGlzLnNpbS5idWRnZXQgfSxcbiAgICAgICAgICBjb3JlU2Nob29sc0FjdGl2ZTogdGhpcy5zaW0ucG9saWN5LmNvcmVTY2hvb2xzQWN0aXZlLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgaWYgKHNlbGYuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgc2VsZi5zdGFydEdhbWUoc2VsZi5zZWxlY3RlZE5hdGlvbklkKTtcbiAgICAgICAgICBzZWxmLmNsb3NlV2l6YXJkKCk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgZHRZZWFycyA9IHNlY29uZHMgKiAxLjYgKiBzZWxmLnNwZWVkO1xuICAgICAgICBjb25zdCBvdXRjb21lID0gc2VsZi5zaW0uc3RlcFllYXJzKGR0WWVhcnMsIGZhbHNlKTtcbiAgICAgICAgc2VsZi5oYW5kbGVQb3N0U3RlcChvdXRjb21lKTtcbiAgICAgICAgc2VsZi5weXJhbWlkUmVuZGVyZXIucmVuZGVyKHNlbGYuc2ltLmNvaG9ydHMsIHNlbGYuc2ltLm1ldHJpY3MsIDAuMDE2KTtcbiAgICAgICAgc2VsZi5jaGFydHNSZW5kZXJlci5yZW5kZXIoc2VsZi5zaW0uaGlzdG9yeSwgc2VsZi5zaW0ubWV0cmljcyk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5zeW5jUGxheVBhdXNlQnV0dG9uKCk7XG4gICAgICAgIHNlbGYuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBpZiAoc2VsZi50dXRvcmlhbEluZGV4ID49IDAgfHwgc2VsZi5hY3RpdmVXaXphcmQpIHNlbGYuY2xvc2VXaXphcmQoKTtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc2VsZi5zeW5jUGxheVBhdXNlQnV0dG9uKCk7XG4gICAgICAgIHNlbGYuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgc2V0QnVkZ2V0KGJ1ZGdldDogUGFydGlhbDxCdWRnZXRBbGxvY2F0aW9uPik6IHZvaWQge1xuICAgICAgICBzZWxmLnNpbS5zZXRCdWRnZXRQYXJ0aWFsKGJ1ZGdldCk7XG4gICAgICAgIHNlbGYuc3luY1VJKCk7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlckFjdGlvbihhY3Rpb24pOiB2b2lkIHtcbiAgICAgICAgaWYgKGFjdGlvbiA9PT0gJ2NvcmVfc2Nob29scycpIHNlbGYuc2ltLnRvZ2dsZUNvcmVTY2hvb2xzKCk7XG4gICAgICAgIGVsc2UgaWYgKGFjdGlvbiA9PT0gJ2NhdGNoX3VwJykgc2VsZi5zaW0uYWN0aXZhdGVDYXRjaFVwR3JhbnRzKCk7XG4gICAgICAgIGVsc2UgaWYgKGFjdGlvbiA9PT0gJ3N0dWRlbnRfc3VwcG9ydCcpIHNlbGYuc2ltLmFjdGl2YXRlU3R1ZGVudFN1cHBvcnQoKTtcbiAgICAgICAgZWxzZSBpZiAoYWN0aW9uID09PSAnc3RlcF9kZWNhZGUnKSB7XG4gICAgICAgICAgY29uc3Qgb3V0Y29tZSA9IHNlbGYuc2ltLnN0ZXBZZWFycygxMCwgZmFsc2UpO1xuICAgICAgICAgIHNlbGYuaGFuZGxlUG9zdFN0ZXAob3V0Y29tZSk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5zeW5jVUkoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zaW0ubWV0cmljcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLnNpbS5tZXRyaWNzLnN0YWJpbGl0eSA+IDAgPyAxIDogMCxcbiAgICAgIHllYXI6IHRoaXMuc2ltLm1ldHJpY3MueWVhcixcbiAgICAgIHN0YWdlOiB0aGlzLnNpbS5tZXRyaWNzLnN0YWdlLFxuICAgICAgZmVydGlsaXR5UmF0ZTogTnVtYmVyKHRoaXMuc2ltLm1ldHJpY3MuZmVydGlsaXR5UmF0ZS50b0ZpeGVkKDIpKSxcbiAgICAgIGdsb2JhbEVxdWl2QjogTnVtYmVyKHRoaXMuc2ltLm1ldHJpY3MuZ2xvYmFsRXF1aXZCLnRvRml4ZWQoMikpLFxuICAgICAgc3RhYmlsaXR5OiB0aGlzLnNpbS5tZXRyaWNzLnN0YWJpbGl0eSxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBuYXRpb25JZDogdGhpcy5zZWxlY3RlZE5hdGlvbklkLFxuICAgICAgICBidWRnZXQ6IHsgLi4udGhpcy5zaW0uYnVkZ2V0IH0sXG4gICAgICAgIGNvcmVTY2hvb2xzQWN0aXZlOiB0aGlzLnNpbS5wb2xpY3kuY29yZVNjaG9vbHNBY3RpdmUsXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxubmV3IEJhbGFuY2VUaGVQeXJhbWlkQXBwKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxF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
