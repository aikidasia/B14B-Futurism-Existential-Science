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
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "great_convergence_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/bgm_convergence.mp3",
          click: "assets/audio/sfx_click.wav",
          alloc: "assets/audio/sfx_alloc.wav",
          refund: "assets/audio/sfx_refund.wav",
          rise: "assets/audio/sfx_rise.wav",
          milestone: "assets/audio/sfx_milestone.wav",
          alert: "assets/audio/sfx_alert.wav",
          victory: "assets/audio/sfx_victory.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    play(key, rate = 1) {
      this.audio.playSfx(key, { rate, jitter: 0.03 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/data.ts
  var REGION_ORDER = ["ssa", "sa", "eap", "lac", "mena"];
  var CONVERGENCE_TARGETS = {
    extremePovertyMax: 15,
    // down from ~38% in 1990
    lifeExpectancyMin: 72,
    // up from ~62y in 1990
    girlsSchoolingMin: 85
    // up from ~62% in 1990
  };
  var LEVERS = [
    {
      id: "schooling",
      name: "Girls' Schooling",
      icon: "\u{1F393}",
      shortDesc: "Boosts literacy, long-term income & compounding progress",
      glossaryId: "girls_schooling",
      accent: "#a78bfa"
    },
    {
      id: "health",
      name: "Immunization & Water",
      icon: "\u{1F489}",
      shortDesc: "Boosts child survival, life expectancy & outbreak defense",
      glossaryId: "immunization",
      accent: "#2ee89a"
    },
    {
      id: "solar",
      name: "Micro-Solar & Banking",
      icon: "\u2600\uFE0F",
      shortDesc: "Leapfrogs power grids, lifts income & energy resilience",
      glossaryId: "micro_solar",
      accent: "#fbbf24"
    }
  ];
  function createInitialRegions() {
    const mk = (id, name, shortCode, color, glowColor, populationM, mapX, mapY, gdpPerCapita, lifeExpectancy, extremePoverty, girlsSchooling, immunization, microSolar, mobileBanking) => {
      const snap = {
        year: 1990,
        gdpPerCapita,
        lifeExpectancy,
        extremePoverty,
        girlsSchooling,
        immunization,
        microSolar,
        mobileBanking
      };
      return {
        id,
        name,
        shortCode,
        color,
        glowColor,
        populationM,
        mapX,
        mapY,
        ...snap,
        history: [snap],
        leapfrogged: false,
        compoundingActive: false
      };
    };
    return {
      ssa: mk(
        "ssa",
        "Sub-Saharan Africa",
        "AFR",
        "#ff6b6b",
        "rgba(255, 107, 107, 0.5)",
        510,
        0.53,
        0.6,
        1450,
        50.5,
        55,
        44,
        52,
        5,
        3
      ),
      sa: mk(
        "sa",
        "South Asia",
        "SAS",
        "#fbbf24",
        "rgba(251, 191, 36, 0.5)",
        1130,
        0.69,
        0.47,
        1650,
        58.5,
        46,
        52,
        58,
        8,
        4
      ),
      eap: mk(
        "eap",
        "East Asia & Pacific",
        "EAP",
        "#2ee89a",
        "rgba(46, 232, 154, 0.5)",
        1620,
        0.81,
        0.45,
        2400,
        67.5,
        52,
        74,
        76,
        14,
        8
      ),
      lac: mk(
        "lac",
        "Latin America",
        "LAC",
        "#38bdf8",
        "rgba(56, 189, 248, 0.5)",
        440,
        0.27,
        0.62,
        6800,
        68,
        16,
        81,
        74,
        20,
        12
      ),
      mena: mk(
        "mena",
        "Middle East & N. Africa",
        "MNA",
        "#a78bfa",
        "rgba(167, 139, 250, 0.5)",
        255,
        0.55,
        0.38,
        5200,
        64.5,
        9,
        66,
        72,
        14,
        9
      )
    };
  }
  var GLOSSARY = [
    {
      id: "extreme_poverty",
      term: "Extreme Poverty",
      shortDef: "Living on less than about $2.15 per day, struggling to afford basic food, clean water, and shelter.",
      realWorldExample: "Between 1990 and 2020, extreme poverty dropped from about 38% of the world to under 10%\u2014over 1 billion people lifted out!"
    },
    {
      id: "life_expectancy",
      term: "Life Expectancy",
      shortDef: "The average number of years a newborn baby is expected to live based on current health and safety conditions.",
      realWorldExample: "Thanks to vaccines, clean water, and better clinics, global life expectancy rose from 64 years in 1990 to over 72 years today."
    },
    {
      id: "gdp_per_capita",
      term: "Income (GDP per Capita)",
      shortDef: "A region\u2019s total economic output divided by its population\u2014a rough guide to average income and resources per person.",
      realWorldExample: "When families have electricity, roads, and education, small businesses grow and incomes climb."
    },
    {
      id: "girls_schooling",
      term: "Girls' Schooling & Compounding",
      shortDef: "Ensuring girls finish primary and secondary school. Educated girls earn higher incomes and raise healthier, better-educated kids.",
      realWorldExample: "World Bank studies show every extra year of secondary school can raise a girl\u2019s future earnings by 10\u201320%\u2014creating a compounding ripple effect!"
    },
    {
      id: "immunization",
      term: "Immunization & Clean Water",
      shortDef: "Vaccines teach the immune system to fight deadly diseases before they spread, while clean water stops waterborne illness.",
      realWorldExample: "Routine childhood vaccines save an estimated 3.5 to 5 million young lives every single year."
    },
    {
      id: "micro_solar",
      term: "Micro-Solar & Mobile Leapfrogging",
      shortDef: "Skipping expensive old technology (like giant power lines or brick bank branches) by jumping straight to rooftop solar panels and mobile-phone banking.",
      realWorldExample: "In Kenya and across East Africa, mobile money apps and pay-as-you-go home solar brought electricity and banking to millions of rural homes in just a decade."
    },
    {
      id: "emergency_reserve",
      term: "Emergency Reserve",
      shortDef: "Unspent aid credits kept ready as a safety cushion so droughts, outbreaks, or price spikes do not wipe out years of progress.",
      realWorldExample: "Development banks maintain rapid-response crisis funds so countries can buy vaccines or food supplies immediately during shocks."
    },
    {
      id: "cost_effectiveness",
      term: "Cost-Effectiveness (ROI)",
      shortDef: "How much human progress each credit buys. Early investments in underserved regions often produce the biggest breakthroughs per dollar!",
      realWorldExample: "A $2 vaccine or $5 mosquito net can save a life\u2014one of the highest-impact investments in human history."
    }
  ];
  var HURDLE_TEMPLATES = [
    {
      id: "outbreak",
      title: "Regional Health Outbreak",
      kicker: "Public Health Hurdle",
      description: (r) => `A fast-spreading seasonal outbreak hits clinics in ${r}. Without rapid support, life expectancy gains could stall this turn.`,
      preferredRegions: ["ssa", "sa"],
      resilienceLever: "health",
      resilienceThreshold: 72,
      resilienceLabel: "High Immunization Network (\u226572%)",
      reserveCost: 2
    },
    {
      id: "energy_spike",
      title: "Global Energy Price Spike",
      kicker: "Infrastructure Hurdle",
      description: (r) => `Imported fuel prices surge across ${r}, raising costs for local clinics, schools, and small farms.`,
      preferredRegions: ["sa", "eap", "lac", "mena"],
      resilienceLever: "solar",
      resilienceThreshold: 40,
      resilienceLabel: "Off-Grid Micro-Solar Shield (\u226540%)",
      reserveCost: 2
    },
    {
      id: "drought",
      title: "Severe Regional Drought",
      kicker: "Climate & Food Hurdle",
      description: (r) => `Delayed rains shrink harvests in ${r}, putting rural families at risk of slipping back into extreme poverty.`,
      preferredRegions: ["ssa", "mena", "sa"],
      resilienceLever: "solar",
      resilienceThreshold: 35,
      resilienceLabel: "Mobile Banking Relief Transfers (\u226535%)",
      reserveCost: 3
    },
    {
      id: "supply_shock",
      title: "Supply Chain Disruption",
      kicker: "Economic Hurdle",
      description: (r) => `Port delays and trade slowdowns squeeze household incomes and school supplies in ${r}.`,
      preferredRegions: ["eap", "lac", "mena"],
      resilienceLever: "schooling",
      resilienceThreshold: 78,
      resilienceLabel: "Skilled Workforce Adaptation (\u226578%)",
      reserveCost: 2
    }
  ];
  function buildHurdleEvent(templateIdx, state) {
    const tpl = HURDLE_TEMPLATES[templateIdx % HURDLE_TEMPLATES.length];
    const targetRegionId = tpl.preferredRegions[(state.turn + templateIdx) % tpl.preferredRegions.length];
    const region = state.regions[targetRegionId];
    return {
      id: `${tpl.id}_${state.year}`,
      title: tpl.title,
      kicker: tpl.kicker,
      description: tpl.description(region.name),
      targetRegionId,
      choices: [
        {
          id: "use_reserve",
          title: `\u{1F6E1}\uFE0F Deploy Emergency Reserve (-${tpl.reserveCost} Reserve)`,
          subtitle: `Fully shields ${region.name} and boosts resilience (+2% immunization & micro-solar).`,
          reserveCost: tpl.reserveCost,
          effectSummary: "Full protection + resilience boost",
          apply: (st, rid) => {
            st.emergencyReserve = Math.max(0, st.emergencyReserve - tpl.reserveCost);
            st.regions[rid].immunization = Math.min(99, st.regions[rid].immunization + 2);
            st.regions[rid].microSolar = Math.min(98, st.regions[rid].microSolar + 2);
            st.crisesWeathered += 1;
            st.score += 45;
          }
        },
        {
          id: "use_resilience",
          title: `\u26A1 Activate Local Resilience (0 Reserve)`,
          subtitle: `Requires ${tpl.resilienceLabel} in ${region.name}. Turns a crisis into a leapfrog moment!`,
          reserveCost: 0,
          requiresLever: {
            lever: tpl.resilienceLever,
            minPct: tpl.resilienceThreshold,
            label: tpl.resilienceLabel
          },
          effectSummary: "Zero cost, zero damage + bonus score",
          apply: (st, rid) => {
            st.regions[rid].gdpPerCapita = Math.round(st.regions[rid].gdpPerCapita * 1.04);
            st.crisesWeathered += 1;
            st.score += 75;
          }
        },
        {
          id: "absorb",
          title: "\u{1F4C9} Absorb the Shock (0 Reserve)",
          subtitle: `Keep your reserves, but ${region.name} suffers a temporary setback (-4% GDP, +2.5% poverty).`,
          reserveCost: 0,
          effectSummary: "Temporary setback in region",
          apply: (st, rid) => {
            const r = st.regions[rid];
            r.gdpPerCapita = Math.max(600, Math.round(r.gdpPerCapita * 0.96));
            r.extremePoverty = Math.min(80, +(r.extremePoverty + 2.5).toFixed(1));
            r.lifeExpectancy = Math.max(45, +(r.lifeExpectancy - 0.6).toFixed(1));
          }
        }
      ]
    };
  }
  var TUTORIAL_STEPS = [
    {
      step: 1,
      badge: "STEP 1 OF 3 \u2022 READ THE CHART",
      text: "Each bubble is a world region! Further right = higher income, higher up = longer life expectancy. Click or tap any bubble (or region tab) to inspect its data."
    },
    {
      step: 2,
      badge: "STEP 2 OF 3 \u2022 INVEST AID",
      text: "Use the + buttons to invest Aid Credits in Girls' Schooling, Immunization, or Micro-Solar. Any unspent credits automatically go into your \u{1F6E1}\uFE0F Emergency Reserve!"
    },
    {
      step: 3,
      badge: "STEP 3 OF 3 \u2022 LAUNCH PROGRESS",
      text: 'Ready? Click "Advance 5 Years \u2192" to watch the glowing green growth curves shoot upward toward 2030!'
    }
  ];
  var REAL_WORLD_BENCHMARKS = {
    poverty1990: 38,
    povertyToday: 9,
    lifeExp1990: 64,
    lifeExpToday: 73,
    girlsSchool1990: 65,
    girlsSchoolToday: 89
  };

  // src/simulation.ts
  function createEmptyAllocations() {
    return {
      ssa: { schooling: 0, health: 0, solar: 0 },
      sa: { schooling: 0, health: 0, solar: 0 },
      eap: { schooling: 0, health: 0, solar: 0 },
      lac: { schooling: 0, health: 0, solar: 0 },
      mena: { schooling: 0, health: 0, solar: 0 }
    };
  }
  function createInitialState(highScore = 0) {
    return {
      screen: "title",
      viewMode: "chart",
      year: 1990,
      turn: 1,
      maxTurns: 8,
      budget: 12,
      budgetRemaining: 12,
      emergencyReserve: 2,
      selectedRegionId: "ssa",
      regions: createInitialRegions(),
      allocations: createEmptyAllocations(),
      tools: {
        reserveGauge: false,
        trendForecaster: false,
        trendForecasterOn: false,
        costEffectiveness: false,
        costEffectivenessOn: false
      },
      crisesWeathered: 0,
      seenExplanations: [],
      pendingExplanations: [],
      activeHurdle: null,
      warmupGuess: null,
      tutorialStep: 1,
      score: 0,
      highScore,
      won: false,
      lastTurnDeltas: null
    };
  }
  function computeGlobalMetrics(regions) {
    let totalPop = 0;
    let povSum = 0;
    let lifeSum = 0;
    let schoolSum = 0;
    let immSum = 0;
    let solarSum = 0;
    let bankSum = 0;
    let gdpSum = 0;
    for (const id of REGION_ORDER) {
      const r = regions[id];
      totalPop += r.populationM;
      povSum += r.extremePoverty * r.populationM;
      lifeSum += r.lifeExpectancy * r.populationM;
      schoolSum += r.girlsSchooling * r.populationM;
      immSum += r.immunization * r.populationM;
      solarSum += r.microSolar * r.populationM;
      bankSum += r.mobileBanking * r.populationM;
      gdpSum += r.gdpPerCapita * r.populationM;
    }
    const div = Math.max(totalPop, 1);
    return {
      extremePoverty: +(povSum / div).toFixed(1),
      lifeExpectancy: +(lifeSum / div).toFixed(1),
      girlsSchooling: +(schoolSum / div).toFixed(1),
      immunization: +(immSum / div).toFixed(1),
      microSolar: +(solarSum / div).toFixed(1),
      mobileBanking: +(bankSum / div).toFixed(1),
      gdpPerCapita: Math.round(gdpSum / div),
      totalPopulationM: Math.round(totalPop)
    };
  }
  function getCostEffectiveness(region, lever) {
    let headroom = 0;
    if (lever === "schooling") headroom = 100 - region.girlsSchooling;
    else if (lever === "health") headroom = 100 - region.immunization;
    else headroom = 100 - region.microSolar;
    if (headroom >= 42) return { label: "\u2605 High ROI", tier: "high" };
    if (headroom >= 22) return { label: "\u25C6 Solid ROI", tier: "med" };
    return { label: "\u25CF Steady", tier: "steady" };
  }
  function projectRegionStep(r, alloc) {
    const s = alloc.schooling;
    const h = alloc.health;
    const m = alloc.solar;
    const schoolHeadroom = Math.max(0.18, (100 - r.girlsSchooling) / 60);
    const healthHeadroom = Math.max(0.18, (100 - r.immunization) / 55);
    const solarHeadroom = Math.max(0.22, (100 - r.microSolar) / 75);
    const nextSchool = Math.min(
      99,
      +(r.girlsSchooling + 1.5 + s * 6.2 * schoolHeadroom).toFixed(1)
    );
    const nextImm = Math.min(
      99,
      +(r.immunization + 1.2 + h * 6.4 * healthHeadroom).toFixed(1)
    );
    const nextSolar = Math.min(
      98,
      +(r.microSolar + 1.4 + m * 8.5 * solarHeadroom).toFixed(1)
    );
    const nextBank = Math.min(
      98,
      +(r.mobileBanking + 1.2 + m * 7.8 * solarHeadroom + s * 1.4).toFixed(1)
    );
    const leapfrogNow = nextSolar >= 35;
    const compoundingNow = nextSchool >= 75;
    const leapfrogTriggered = !r.leapfrogged && leapfrogNow;
    const compoundingTriggered = !r.compoundingActive && compoundingNow;
    let gdpGrowthRate = 0.08;
    gdpGrowthRate += s * 0.045;
    gdpGrowthRate += m * 0.075;
    gdpGrowthRate += h * 0.025;
    if (compoundingNow) gdpGrowthRate += 0.065;
    if (leapfrogNow) gdpGrowthRate += 0.075;
    if (r.gdpPerCapita < 4e3) gdpGrowthRate += 0.05;
    const nextGdp = Math.min(
      42e3,
      Math.round(r.gdpPerCapita * (1 + gdpGrowthRate))
    );
    const lifeHeadroom = Math.max(0.15, (85 - r.lifeExpectancy) / 28);
    let lifeGain = 0.65 * lifeHeadroom;
    lifeGain += h * 1.85 * lifeHeadroom;
    lifeGain += s * 0.65 * lifeHeadroom;
    lifeGain += m * 0.45 * lifeHeadroom;
    if (nextImm >= 80) lifeGain += 0.45 * lifeHeadroom;
    const nextLife = Math.min(84.5, +(r.lifeExpectancy + lifeGain).toFixed(1));
    let povDrop = 1.1;
    povDrop += s * 2.4;
    povDrop += m * 2.8;
    povDrop += h * 1.5;
    if (compoundingNow) povDrop += 1.8;
    if (leapfrogNow) povDrop += 2.2;
    if (r.extremePoverty > 30) povDrop *= 1.22;
    const nextPoverty = Math.max(0.8, +(r.extremePoverty - povDrop).toFixed(1));
    const popGrowthRate = Math.max(0.015, 0.095 - nextSchool / 100 * 0.065);
    const nextPop = Math.round(r.populationM * (1 + popGrowthRate));
    return {
      gdpPerCapita: nextGdp,
      lifeExpectancy: nextLife,
      extremePoverty: nextPoverty,
      girlsSchooling: nextSchool,
      immunization: nextImm,
      microSolar: nextSolar,
      mobileBanking: nextBank,
      populationM: nextPop,
      leapfrogTriggered,
      compoundingTriggered
    };
  }
  function adjustAllocation(state, regionId, lever, delta) {
    if (state.screen !== "playing" || state.activeHurdle) return false;
    const current = state.allocations[regionId][lever];
    if (delta > 0) {
      if (state.budgetRemaining <= 0 || current >= 5) return false;
      state.allocations[regionId][lever] = current + 1;
      state.budgetRemaining -= 1;
      return true;
    } else if (delta < 0) {
      if (current <= 0) return false;
      state.allocations[regionId][lever] = current - 1;
      state.budgetRemaining += 1;
      return true;
    }
    return false;
  }
  function queueExplanationOnce(state, id, kicker, title, body, fact) {
    if (state.seenExplanations.includes(id)) return;
    state.seenExplanations.push(id);
    state.pendingExplanations.push({ id, kicker, title, body, fact });
  }
  function advanceSimulationTurn(state) {
    if (state.screen !== "playing" || state.activeHurdle) return;
    const banked = state.budgetRemaining;
    state.emergencyReserve = Math.min(10, state.emergencyReserve + banked);
    const nextYear = state.year + 5;
    const deltas = {
      ssa: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false },
      sa: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false },
      eap: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false },
      lac: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false },
      mena: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false }
    };
    let anyLeapfrog = false;
    let anyCompounding = false;
    for (const id of REGION_ORDER) {
      const r = state.regions[id];
      const proj = projectRegionStep(r, state.allocations[id]);
      deltas[id] = {
        gdpDelta: proj.gdpPerCapita - r.gdpPerCapita,
        lifeDelta: +(proj.lifeExpectancy - r.lifeExpectancy).toFixed(1),
        povertyDelta: +(proj.extremePoverty - r.extremePoverty).toFixed(1),
        leapfrogTriggered: proj.leapfrogTriggered,
        compoundingTriggered: proj.compoundingTriggered
      };
      if (proj.leapfrogTriggered) anyLeapfrog = true;
      if (proj.compoundingTriggered) anyCompounding = true;
      r.year = nextYear;
      r.gdpPerCapita = proj.gdpPerCapita;
      r.lifeExpectancy = proj.lifeExpectancy;
      r.extremePoverty = proj.extremePoverty;
      r.girlsSchooling = proj.girlsSchooling;
      r.immunization = proj.immunization;
      r.microSolar = proj.microSolar;
      r.mobileBanking = proj.mobileBanking;
      r.populationM = proj.populationM;
      if (proj.leapfrogTriggered) r.leapfrogged = true;
      if (proj.compoundingTriggered) r.compoundingActive = true;
      r.history.push({
        year: nextYear,
        gdpPerCapita: r.gdpPerCapita,
        lifeExpectancy: r.lifeExpectancy,
        extremePoverty: r.extremePoverty,
        girlsSchooling: r.girlsSchooling,
        immunization: r.immunization,
        microSolar: r.microSolar,
        mobileBanking: r.mobileBanking
      });
    }
    state.lastTurnDeltas = deltas;
    state.year = nextYear;
    state.turn += 1;
    const global = computeGlobalMetrics(state.regions);
    const povertyProgress = Math.max(0, 38 - global.extremePoverty);
    const lifeProgress = Math.max(0, global.lifeExpectancy - 62);
    const schoolProgress = Math.max(0, global.girlsSchooling - 62);
    state.score = Math.round(
      povertyProgress * 16 + lifeProgress * 22 + schoolProgress * 8 + state.crisesWeathered * 50
    );
    state.allocations = createEmptyAllocations();
    const prosperityDividend = global.gdpPerCapita > 5500 ? 2 : global.gdpPerCapita > 3500 ? 1 : 0;
    state.budget = 12 + prosperityDividend;
    state.budgetRemaining = state.budget;
    if (anyLeapfrog) {
      queueExplanationOnce(
        state,
        "leapfrog",
        "New Concept Unlocked!",
        "\u26A1 Micro-Solar & Mobile Leapfrogging",
        'A region just crossed 35% Micro-Solar & Mobile Banking! Instead of waiting decades for expensive power lines and brick-and-mortar banks, communities are "leapfrogging" straight to rooftop solar panels and phone banking.',
        "Real-World Fact: Just like many regions skipped landline phones and went straight to smartphones, clean micro-solar is lighting up rural homes and clinics faster than ever before."
      );
    }
    if (anyCompounding) {
      queueExplanationOnce(
        state,
        "compounding",
        "New Concept Unlocked!",
        "\u{1F393} Compounding Progress from Girls\u2019 Schooling",
        "A region reached 75% Girls\u2019 Schooling! Educated girls earn higher incomes, start businesses, and raise healthier children\u2014so every future 5-year turn now grows faster automatically!",
        "Real-World Fact: Economists call girls\u2019 education one of the highest-return investments on Earth because its benefits multiply across generations."
      );
    }
    if (state.turn === 2 && !state.tools.reserveGauge) {
      state.tools.reserveGauge = true;
      queueExplanationOnce(
        state,
        "tool_reserve",
        "Strategist Tool Unlocked \u2022 Turn 2",
        "\u{1F6E1}\uFE0F Emergency Reserve Planner",
        "Real development strategists always keep an Emergency Reserve ready for droughts, outbreaks, or price spikes. Unspent credits automatically roll into your Reserve each turn!",
        "Pro Tip: Keeping at least 2\u20133 Reserve credits lets you shield a region instantly when a sudden hurdle strikes."
      );
    }
    if (state.turn === 3 && !state.tools.trendForecaster) {
      state.tools.trendForecaster = true;
      state.tools.trendForecasterOn = true;
      queueExplanationOnce(
        state,
        "tool_forecaster",
        "Strategist Tool Unlocked \u2022 Turn 3",
        "\u{1F4C8} Trend Forecaster Activated!",
        "You unlocked the Trend Forecaster! Dotted green arrows on the Bubble Chart now preview where each region will move next turn based on your current budget choices.",
        'Real-World Workflow: Data scientists at the UN and World Bank run "what-if" projections before committing billions in aid.'
      );
    }
    if (state.turn === 5 && !state.tools.costEffectiveness) {
      state.tools.costEffectiveness = true;
      state.tools.costEffectivenessOn = true;
      queueExplanationOnce(
        state,
        "tool_roi",
        "Strategist Tool Unlocked \u2022 Turn 5",
        "\u2605 Cost-Effectiveness (ROI) View!",
        "You unlocked Cost-Effectiveness badges! Each investment lever now shows whether your credits will have High ROI (\u2605), Solid ROI (\u25C6), or Steady impact in that region.",
        "Real-World Workflow: Organizations like GiveWell and the World Bank measure impact-per-dollar to help the most people with every budget."
      );
    }
    if (state.year >= 2030) {
      state.screen = "gameover";
      state.won = global.extremePoverty <= CONVERGENCE_TARGETS.extremePovertyMax && global.lifeExpectancy >= CONVERGENCE_TARGETS.lifeExpectancyMin && global.girlsSchooling >= CONVERGENCE_TARGETS.girlsSchoolingMin;
      if (state.won) state.score += 150;
      state.highScore = Math.max(state.highScore, state.score);
      return;
    }
    if ([2, 4, 6, 7].includes(state.turn)) {
      const hurdleIdx = [2, 4, 6, 7].indexOf(state.turn);
      state.activeHurdle = buildHurdleEvent(hurdleIdx, state);
    }
  }
  function canUseHurdleChoice(state, targetRegionId, choice) {
    if (choice.reserveCost > state.emergencyReserve) return false;
    if (choice.requiresLever) {
      const r = state.regions[targetRegionId];
      const val = choice.requiresLever.lever === "schooling" ? r.girlsSchooling : choice.requiresLever.lever === "health" ? r.immunization : r.microSolar;
      if (val < choice.requiresLever.minPct) return false;
    }
    return true;
  }

  // src/chartRenderer.ts
  var CONTINENT_POLYGONS = [
    // North America
    [[0.07, 0.22], [0.16, 0.14], [0.28, 0.16], [0.31, 0.24], [0.26, 0.34], [0.21, 0.42], [0.17, 0.44], [0.13, 0.36], [0.08, 0.3]],
    // South America
    [[0.22, 0.46], [0.3, 0.48], [0.35, 0.58], [0.31, 0.72], [0.26, 0.84], [0.23, 0.79], [0.21, 0.62], [0.2, 0.52]],
    // Europe
    [[0.44, 0.2], [0.51, 0.14], [0.58, 0.17], [0.57, 0.26], [0.51, 0.3], [0.44, 0.29], [0.42, 0.24]],
    // Africa
    [[0.44, 0.33], [0.54, 0.33], [0.6, 0.42], [0.62, 0.52], [0.56, 0.68], [0.51, 0.75], [0.48, 0.67], [0.45, 0.54], [0.42, 0.44]],
    // Middle East & Asia
    [[0.56, 0.22], [0.68, 0.16], [0.83, 0.18], [0.9, 0.27], [0.87, 0.39], [0.82, 0.49], [0.75, 0.48], [0.7, 0.55], [0.65, 0.46], [0.59, 0.41], [0.56, 0.32]],
    // Australia & Pacific
    [[0.78, 0.62], [0.87, 0.6], [0.92, 0.68], [0.89, 0.77], [0.8, 0.76], [0.76, 0.69]]
  ];
  var GDP_MIN = 800;
  var GDP_MAX = 45e3;
  var LIFE_MIN = 45;
  var LIFE_MAX = 86;
  var ChartRenderer = class {
    canvas;
    ctx;
    bgImg;
    bgReady = false;
    width = 800;
    height = 500;
    dpr = 1;
    time = 0;
    // Transition state when a 5-year turn advances
    animProgress = 1;
    animDuration = 1.25;
    prevPositions = null;
    hoveredRegionId = null;
    currentBubbles = [];
    callouts = [];
    sparks = [];
    growthBeams = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D canvas context");
      this.ctx = ctx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgReady = true;
      };
      this.bgImg.src = "assets/bg_convergence.png";
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(260, Math.floor(rect.width));
      this.height = Math.max(180, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
    }
    setHoveredRegion(id) {
      this.hoveredRegionId = id;
    }
    triggerTurnTransition(prevSnapshots, state) {
      this.prevPositions = prevSnapshots;
      this.animProgress = 0;
      const plot = this.getPlotRect();
      for (const id of REGION_ORDER) {
        const r = state.regions[id];
        const prev = prevSnapshots[id];
        const delta = state.lastTurnDeltas?.[id];
        const p0 = state.viewMode === "chart" ? { x: this.gdpToX(prev.gdp, plot), y: this.lifeToY(prev.life, plot) } : { x: this.mapToX(r.mapX), y: this.mapToY(r.mapY) };
        const p1 = state.viewMode === "chart" ? { x: this.gdpToX(r.gdpPerCapita, plot), y: this.lifeToY(r.lifeExpectancy, plot) } : { x: this.mapToX(r.mapX), y: this.mapToY(r.mapY) - 24 };
        this.growthBeams.push({
          x0: p0.x,
          y0: p0.y,
          x1: p1.x,
          y1: p1.y,
          age: 0,
          maxAge: 2.1
        });
        const sparkCount = delta && (delta.leapfrogTriggered || delta.compoundingTriggered) ? 14 : 7;
        for (let i = 0; i < sparkCount; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
          const speed = 32 + Math.random() * 55;
          this.sparks.push({
            x: p1.x + (Math.random() - 0.5) * 16,
            y: p1.y + (Math.random() - 0.5) * 16,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 2.2 + Math.random() * 2.8,
            color: i % 3 === 0 ? "#38bdf8" : "#2ee89a",
            age: 0,
            maxAge: 0.9 + Math.random() * 0.6
          });
        }
        if (delta) {
          if (delta.leapfrogTriggered) {
            this.callouts.push({
              x: p1.x,
              y: p1.y - 26,
              vy: -26,
              text: "\u26A1 LEAPFROG!",
              color: "#fbbf24",
              age: 0,
              maxAge: 2.2
            });
          } else if (delta.compoundingTriggered) {
            this.callouts.push({
              x: p1.x,
              y: p1.y - 26,
              vy: -26,
              text: "\u{1F393} COMPOUNDING!",
              color: "#a78bfa",
              age: 0,
              maxAge: 2.2
            });
          } else if (delta.lifeDelta >= 1.2 || delta.povertyDelta <= -3) {
            const label = delta.povertyDelta <= -3 ? `${delta.povertyDelta.toFixed(1)}% poverty` : `+${delta.lifeDelta.toFixed(1)}y life`;
            this.callouts.push({
              x: p1.x,
              y: p1.y - 22,
              vy: -22,
              text: label,
              color: "#2ee89a",
              age: 0,
              maxAge: 1.8
            });
          }
        }
      }
    }
    update(dt) {
      this.time += dt;
      if (this.animProgress < 1) {
        this.animProgress = Math.min(1, this.animProgress + dt / this.animDuration);
      }
      for (let i = this.growthBeams.length - 1; i >= 0; i--) {
        this.growthBeams[i].age += dt;
        if (this.growthBeams[i].age >= this.growthBeams[i].maxAge) {
          this.growthBeams.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy -= 12 * dt;
        if (p.age >= p.maxAge) {
          this.sparks.splice(i, 1);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.age += dt;
        c.y += c.vy * dt;
        if (c.age >= c.maxAge) {
          this.callouts.splice(i, 1);
        }
      }
    }
    hitTest(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      let best = null;
      let bestDist = Infinity;
      for (const b of this.currentBubbles) {
        const d = Math.hypot(x - b.x, y - b.y);
        const hitR = Math.max(b.r + 10, 26);
        if (d <= hitR && d < bestDist) {
          best = b.id;
          bestDist = d;
        }
      }
      return best;
    }
    getPlotRect() {
      const compact = this.width < 520 || this.height < 320;
      const left = compact ? 48 : 66;
      const right = compact ? 18 : 30;
      const top = compact ? 54 : 62;
      const bottom = compact ? 42 : 56;
      return {
        left,
        top,
        right: this.width - right,
        bottom: this.height - bottom,
        w: Math.max(100, this.width - left - right),
        h: Math.max(80, this.height - top - bottom),
        compact
      };
    }
    gdpToX(gdp, plot) {
      const clamped = Math.max(GDP_MIN, Math.min(GDP_MAX, gdp));
      const norm = (Math.log(clamped) - Math.log(GDP_MIN)) / (Math.log(GDP_MAX) - Math.log(GDP_MIN));
      return plot.left + norm * plot.w;
    }
    lifeToY(life, plot) {
      const clamped = Math.max(LIFE_MIN, Math.min(LIFE_MAX, life));
      const norm = (clamped - LIFE_MIN) / (LIFE_MAX - LIFE_MIN);
      return plot.bottom - norm * plot.h;
    }
    mapToX(nx) {
      const padX = Math.max(20, this.width * 0.05);
      return padX + nx * (this.width - padX * 2);
    }
    mapToY(ny) {
      const top = 56;
      const bottom = 24;
      return top + ny * (this.height - top - bottom);
    }
    popToRadius(popM, compact) {
      const base = Math.sqrt(popM) * (compact ? 0.62 : 0.92);
      return Math.max(compact ? 13 : 17, Math.min(compact ? 30 : 44, base));
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const grad = ctx.createRadialGradient(
        this.width * 0.52,
        this.height * 0.48,
        20,
        this.width * 0.52,
        this.height * 0.48,
        Math.max(this.width, this.height) * 0.78
      );
      grad.addColorStop(0, "#132344");
      grad.addColorStop(1, "#0a1224");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgReady) {
        ctx.save();
        ctx.globalAlpha = 0.24;
        const scale = Math.max(this.width / this.bgImg.width, this.height / this.bgImg.height);
        const dw = this.bgImg.width * scale;
        const dh = this.bgImg.height * scale;
        ctx.drawImage(this.bgImg, (this.width - dw) / 2, (this.height - dh) / 2, dw, dh);
        ctx.restore();
      }
      if (state.viewMode === "chart") {
        this.renderBubbleChart(ctx, state);
      } else {
        this.renderWorldMap(ctx, state);
      }
      this.renderEffects(ctx);
      ctx.restore();
    }
    renderBubbleChart(ctx, state) {
      const plot = this.getPlotRect();
      const ease = 1 - Math.pow(1 - this.animProgress, 3);
      ctx.save();
      ctx.font = `700 ${plot.compact ? 64 : 112}px ChakraPetch, sans-serif`;
      ctx.fillStyle = "rgba(148, 163, 184, 0.08)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(state.year), plot.left + plot.w * 0.5, plot.top + plot.h * 0.52);
      ctx.restore();
      const targetY = this.lifeToY(CONVERGENCE_TARGETS.lifeExpectancyMin, plot);
      const targetX = this.gdpToX(7e3, plot);
      ctx.save();
      const tzGrad = ctx.createLinearGradient(targetX, targetY, plot.right, plot.top);
      tzGrad.addColorStop(0, "rgba(46, 232, 154, 0.04)");
      tzGrad.addColorStop(1, "rgba(46, 232, 154, 0.14)");
      ctx.fillStyle = tzGrad;
      ctx.fillRect(targetX, plot.top, plot.right - targetX, targetY - plot.top);
      ctx.strokeStyle = "rgba(46, 232, 154, 0.32)";
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(targetX, plot.top, plot.right - targetX, targetY - plot.top);
      ctx.setLineDash([]);
      ctx.font = `700 ${plot.compact ? 10 : 11}px ChakraPetch, sans-serif`;
      ctx.fillStyle = "rgba(46, 232, 154, 0.85)";
      ctx.textAlign = "right";
      ctx.fillText("CONVERGENCE ZONE (72y+)", plot.right - 8, plot.top + 16);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      ctx.font = `${plot.compact ? 10 : 12}px VarelaRound, sans-serif`;
      ctx.fillStyle = "#94a3b8";
      const lifeTicks = [50, 60, 70, 80];
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const lv of lifeTicks) {
        const y = this.lifeToY(lv, plot);
        ctx.beginPath();
        ctx.moveTo(plot.left, y);
        ctx.lineTo(plot.right, y);
        ctx.stroke();
        ctx.fillText(`${lv}y`, plot.left - 8, y);
      }
      const gdpTicks = [1e3, 2e3, 5e3, 1e4, 2e4, 4e4];
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (const gv of gdpTicks) {
        const x = this.gdpToX(gv, plot);
        ctx.beginPath();
        ctx.moveTo(x, plot.top);
        ctx.lineTo(x, plot.bottom);
        ctx.stroke();
        const label = gv >= 1e3 ? `$${gv / 1e3}k` : `$${gv}`;
        ctx.fillText(label, x, plot.bottom + 7);
      }
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(plot.left, plot.top);
      ctx.lineTo(plot.left, plot.bottom);
      ctx.lineTo(plot.right, plot.bottom);
      ctx.stroke();
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `700 ${plot.compact ? 10 : 12}px ChakraPetch, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("INCOME PER PERSON (GDP / CAPITA, LOG SCALE) \u2192", plot.left + plot.w / 2, plot.bottom + (plot.compact ? 24 : 30));
      ctx.save();
      ctx.translate(plot.compact ? 14 : 18, plot.top + plot.h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("LIFE EXPECTANCY (YEARS) \u2192", 0, 0);
      ctx.restore();
      ctx.restore();
      for (const id of REGION_ORDER) {
        const r = state.regions[id];
        if (r.history.length < 2) continue;
        ctx.save();
        ctx.beginPath();
        r.history.forEach((snap, idx) => {
          const sx = this.gdpToX(snap.gdpPerCapita, plot);
          const sy = this.lifeToY(snap.lifeExpectancy, plot);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        const isSelected = id === state.selectedRegionId;
        ctx.strokeStyle = isSelected ? "rgba(46, 232, 154, 0.82)" : "rgba(46, 232, 154, 0.34)";
        ctx.lineWidth = isSelected ? 3.2 : 2;
        ctx.shadowColor = "#2ee89a";
        ctx.shadowBlur = isSelected ? 10 : 4;
        ctx.stroke();
        ctx.shadowBlur = 0;
        for (let i = 0; i < r.history.length - 1; i++) {
          const snap = r.history[i];
          ctx.fillStyle = "rgba(46, 232, 154, 0.55)";
          ctx.beginPath();
          ctx.arc(this.gdpToX(snap.gdpPerCapita, plot), this.lifeToY(snap.lifeExpectancy, plot), 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      const visuals = [];
      for (const id of REGION_ORDER) {
        const r = state.regions[id];
        const prev = this.prevPositions?.[id];
        const interpGdp = prev ? prev.gdp + (r.gdpPerCapita - prev.gdp) * ease : r.gdpPerCapita;
        const interpLife = prev ? prev.life + (r.lifeExpectancy - prev.life) * ease : r.lifeExpectancy;
        const titleFloat = state.screen === "title" ? Math.sin(this.time * 1.6 + REGION_ORDER.indexOf(id) * 1.3) * 4 : 0;
        const x = this.gdpToX(interpGdp, plot);
        const y = this.lifeToY(interpLife, plot) + titleFloat;
        const rad = this.popToRadius(r.populationM, plot.compact);
        visuals.push({
          id,
          x,
          y,
          r: rad,
          gdp: interpGdp,
          life: interpLife,
          prevX: prev ? this.gdpToX(prev.gdp, plot) : x,
          prevY: prev ? this.lifeToY(prev.life, plot) : y,
          targetX: this.gdpToX(r.gdpPerCapita, plot),
          targetY: this.lifeToY(r.lifeExpectancy, plot)
        });
      }
      visuals.sort((a, b) => b.r - a.r);
      this.currentBubbles = visuals;
      if (state.tools.trendForecaster && state.tools.trendForecasterOn && state.screen === "playing") {
        for (const b of visuals) {
          const r = state.regions[b.id];
          const proj = projectRegionStep(r, state.allocations[b.id]);
          const px = this.gdpToX(proj.gdpPerCapita, plot);
          const py = this.lifeToY(proj.lifeExpectancy, plot);
          const dist = Math.hypot(px - b.x, py - b.y);
          if (dist < 4) continue;
          ctx.save();
          ctx.strokeStyle = "rgba(46, 232, 154, 0.85)";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.setLineDash([]);
          const ang = Math.atan2(py - b.y, px - b.x);
          ctx.fillStyle = "#2ee89a";
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - Math.cos(ang - 0.45) * 9, py - Math.sin(ang - 0.45) * 9);
          ctx.lineTo(px - Math.cos(ang + 0.45) * 9, py - Math.sin(ang + 0.45) * 9);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
      for (const b of visuals) {
        this.drawBubble(ctx, b, state, plot.compact);
      }
    }
    renderWorldMap(ctx, state) {
      const compact = this.width < 520 || this.height < 320;
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const y = this.mapToY(i * 0.2);
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(this.width - 20, y);
        ctx.stroke();
      }
      for (let i = 1; i <= 5; i++) {
        const x = this.mapToX(i * 0.166);
        ctx.beginPath();
        ctx.moveTo(x, 54);
        ctx.lineTo(x, this.height - 20);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.fillStyle = "rgba(30, 52, 92, 0.72)";
      ctx.strokeStyle = "rgba(125, 175, 255, 0.28)";
      ctx.lineWidth = 1.5;
      for (const poly of CONTINENT_POLYGONS) {
        ctx.beginPath();
        poly.forEach(([nx, ny], idx) => {
          const px = this.mapToX(nx);
          const py = this.mapToY(ny);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = "rgba(46, 232, 154, 0.16)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 6]);
      const hubs = REGION_ORDER.map((id) => ({
        id,
        x: this.mapToX(state.regions[id].mapX),
        y: this.mapToY(state.regions[id].mapY)
      }));
      for (let i = 0; i < hubs.length; i++) {
        for (let j = i + 1; j < hubs.length; j++) {
          ctx.beginPath();
          ctx.moveTo(hubs[i].x, hubs[i].y);
          const mx = (hubs[i].x + hubs[j].x) / 2;
          const my = (hubs[i].y + hubs[j].y) / 2 - 22;
          ctx.quadraticCurveTo(mx, my, hubs[j].x, hubs[j].y);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.restore();
      const visuals = REGION_ORDER.map((id) => {
        const r = state.regions[id];
        const x = this.mapToX(r.mapX);
        const y = this.mapToY(r.mapY);
        const rad = this.popToRadius(r.populationM, compact);
        return {
          id,
          x,
          y,
          r: rad,
          gdp: r.gdpPerCapita,
          life: r.lifeExpectancy,
          prevX: x,
          prevY: y,
          targetX: x,
          targetY: y
        };
      });
      visuals.sort((a, b) => b.r - a.r);
      this.currentBubbles = visuals;
      for (const b of visuals) {
        this.drawBubble(ctx, b, state, compact);
      }
    }
    drawBubble(ctx, b, state, compact) {
      const r = state.regions[b.id];
      const isSelected = b.id === state.selectedRegionId;
      const isHovered = b.id === this.hoveredRegionId;
      const allocTotal = state.allocations[b.id].schooling + state.allocations[b.id].health + state.allocations[b.id].solar;
      ctx.save();
      if (r.leapfrogged || isSelected) {
        const pulse = 1 + Math.sin(this.time * 3.5) * 0.08;
        ctx.beginPath();
        ctx.arc(b.x, b.y, (b.r + (isSelected ? 7 : 5)) * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? "#ffffff" : "rgba(251, 191, 36, 0.65)";
        ctx.lineWidth = isSelected ? 2.6 : 1.8;
        ctx.stroke();
      }
      const g = ctx.createRadialGradient(
        b.x - b.r * 0.3,
        b.y - b.r * 0.3,
        b.r * 0.1,
        b.x,
        b.y,
        b.r
      );
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.22, r.color);
      g.addColorStop(1, r.color);
      ctx.shadowColor = r.glowColor;
      ctx.shadowBlur = isSelected || isHovered ? 20 : 10;
      ctx.fillStyle = g;
      ctx.globalAlpha = isSelected || isHovered ? 0.96 : 0.86;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      ctx.strokeStyle = isSelected ? "#ffffff" : "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = isSelected ? 2.5 : 1.4;
      ctx.stroke();
      ctx.fillStyle = "#081224";
      ctx.font = `700 ${compact ? 11 : 13}px ChakraPetch, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(r.shortCode, b.x, b.y - (allocTotal > 0 ? 4 : 0));
      if (allocTotal > 0) {
        ctx.font = `700 10px ChakraPetch, sans-serif`;
        ctx.fillStyle = "#06201a";
        ctx.fillText(`+${allocTotal}\u2605`, b.x, b.y + 9);
      }
      if (!compact || isSelected) {
        ctx.font = `700 ${compact ? 10 : 11}px VarelaRound, sans-serif`;
        ctx.fillStyle = isSelected ? "#ffffff" : "#cbd5e1";
        ctx.shadowColor = "rgba(0,0,0,0.85)";
        ctx.shadowBlur = 4;
        ctx.fillText(
          `${r.extremePoverty.toFixed(0)}% pov`,
          b.x,
          b.y + b.r + 12
        );
      }
      ctx.restore();
    }
    renderEffects(ctx) {
      for (const beam of this.growthBeams) {
        const t = beam.age / beam.maxAge;
        const alpha = Math.max(0, 1 - t);
        const drawT = Math.min(1, beam.age / 0.55);
        const cx = beam.x0 + (beam.x1 - beam.x0) * drawT;
        const cy = beam.y0 + (beam.y1 - beam.y0) * drawT;
        ctx.save();
        ctx.strokeStyle = `rgba(46, 232, 154, ${alpha * 0.95})`;
        ctx.lineWidth = 4.5 * (1 - t * 0.5);
        ctx.lineCap = "round";
        ctx.shadowColor = "#2ee89a";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(beam.x0, beam.y0);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.restore();
      }
      for (const p of this.sparks) {
        const alpha = Math.max(0, 1 - p.age / p.maxAge);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const c of this.callouts) {
        const alpha = Math.max(0, 1 - Math.pow(c.age / c.maxAge, 2));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = "700 13px ChakraPetch, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = c.color;
        ctx.shadowColor = "rgba(0,0,0,0.9)";
        ctx.shadowBlur = 6;
        ctx.fillText(c.text, c.x, c.y);
        ctx.restore();
      }
    }
  };

  // src/ui.ts
  var GameUI = class {
    cb;
    titleOverlay = document.getElementById("title-overlay");
    modalOverlay = document.getElementById("modal-overlay");
    modalCard = document.getElementById("modal-card");
    hudYear = document.getElementById("hud-year");
    hudTurn = document.getElementById("hud-turn");
    valPoverty = document.getElementById("val-poverty");
    valLife = document.getElementById("val-life");
    valSchool = document.getElementById("val-school");
    kpiPoverty = document.getElementById("kpi-poverty");
    kpiLife = document.getElementById("kpi-life");
    kpiSchool = document.getElementById("kpi-school");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    tabChart = document.getElementById("tab-chart");
    tabMap = document.getElementById("tab-map");
    toolsBar = document.getElementById("tools-bar");
    tutBanner = document.getElementById("tutorial-banner");
    tutBadge = document.getElementById("tut-step-badge");
    tutText = document.getElementById("tut-text");
    btnTutSkip = document.getElementById("btn-tut-skip");
    regionTabs = document.getElementById("region-tabs");
    selTitle = document.getElementById("sel-region-title");
    selPop = document.getElementById("sel-region-pop");
    selSynergies = document.getElementById("sel-synergies");
    selMetrics = document.getElementById("sel-metrics");
    budgetVal = document.getElementById("budget-val");
    reserveVal = document.getElementById("reserve-val");
    reservePill = document.getElementById("reserve-pill");
    leversList = document.getElementById("levers-list");
    btnAdvance = document.getElementById("btn-advance");
    btnStart = document.getElementById("btn-start");
    bestScoreLine = document.getElementById("best-score-line");
    activeModalKind = null;
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindStaticEvents();
    }
    bindStaticEvents() {
      this.btnStart.addEventListener("click", () => this.cb.onStart());
      this.tabChart.addEventListener("click", () => this.cb.onSetViewMode("chart"));
      this.tabMap.addEventListener("click", () => this.cb.onSetViewMode("map"));
      this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
      this.btnAdvance.addEventListener("click", () => this.cb.onAdvanceTurn());
      this.btnTutSkip.addEventListener("click", () => this.cb.onSkipTutorial());
      this.btnGlossary.addEventListener("click", () => this.openGlossary());
      [this.kpiPoverty, this.kpiLife, this.kpiSchool, this.reservePill].forEach((el) => {
        el.addEventListener("click", () => {
          const termId = el.getAttribute("data-term");
          if (termId) this.openGlossary(termId);
        });
      });
    }
    updateMuteLabel(muted) {
      this.btnMute.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
    }
    sync(state, suppressPostTurnModals = false) {
      document.body.classList.toggle("screen-title", state.screen === "title");
      this.titleOverlay.classList.toggle("visible", state.screen === "title");
      if (state.highScore > 0) {
        this.bestScoreLine.textContent = `\u{1F3C6} Best Convergence Score: ${state.highScore}`;
      } else {
        this.bestScoreLine.textContent = "";
      }
      this.hudYear.textContent = String(state.year);
      const displayTurn = Math.min(state.turn, state.maxTurns);
      this.hudTurn.textContent = `Turn ${displayTurn} / ${state.maxTurns}`;
      const global = computeGlobalMetrics(state.regions);
      this.valPoverty.textContent = `${global.extremePoverty.toFixed(1)}%`;
      this.valLife.textContent = `${global.lifeExpectancy.toFixed(1)}y`;
      this.valSchool.textContent = `${global.girlsSchooling.toFixed(0)}%`;
      this.kpiPoverty.classList.toggle(
        "met",
        global.extremePoverty <= CONVERGENCE_TARGETS.extremePovertyMax
      );
      this.kpiLife.classList.toggle(
        "met",
        global.lifeExpectancy >= CONVERGENCE_TARGETS.lifeExpectancyMin
      );
      this.kpiSchool.classList.toggle(
        "met",
        global.girlsSchooling >= CONVERGENCE_TARGETS.girlsSchoolingMin
      );
      this.tabChart.classList.toggle("active", state.viewMode === "chart");
      this.tabMap.classList.toggle("active", state.viewMode === "map");
      this.renderToolsBar(state);
      const showTut = state.screen === "playing" && state.tutorialStep >= 1 && state.tutorialStep <= 3 && !this.activeModalKind;
      this.tutBanner.classList.toggle("visible", showTut);
      if (showTut) {
        if (state.tutorialStep === 1 && !state.warmupGuess) {
          this.tutBadge.textContent = "FACTFULNESS WARM-UP \u2022 1 QUESTION";
          this.tutText.innerHTML = `
          <div>Between <strong>1990 and today</strong>, what happened to global <strong>extreme poverty</strong>?</div>
          <div class="tut-choices">
            <button type="button" class="tut-choice-btn" data-guess="doubled">Doubled \u{1F4C8}</button>
            <button type="button" class="tut-choice-btn" data-guess="same">Stayed Same \u27A1\uFE0F</button>
            <button type="button" class="tut-choice-btn" data-guess="halved">Cut in Half! \u{1F4C9}</button>
          </div>
        `;
          this.tutText.querySelectorAll("[data-guess]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const g = btn.getAttribute("data-guess");
              this.cb.onWarmupAnswer(g);
            });
          });
        } else {
          const stepData = TUTORIAL_STEPS[state.tutorialStep - 1];
          this.tutBadge.textContent = state.tutorialStep === 1 && state.warmupGuess ? state.warmupGuess === "halved" ? "\u{1F3AF} RIGHT! POVERTY PLUNGED BY HALF \u2022 STEP 1/3" : "\u{1F62E} ACTUALLY IT PLUNGED BY HALF! \u2022 STEP 1/3" : stepData.badge;
          this.tutText.textContent = stepData.text;
        }
      }
      this.renderRegionTabs(state);
      this.renderSelectedRegion(state);
      this.budgetVal.textContent = `${state.budgetRemaining} Credit${state.budgetRemaining === 1 ? "" : "s"}`;
      const reserveRisk = state.tools.reserveGauge ? state.emergencyReserve >= 3 ? " (Safe)" : " (Low!)" : "";
      this.reserveVal.textContent = `${state.emergencyReserve}${reserveRisk}`;
      this.renderLevers(state);
      this.btnAdvance.disabled = state.screen !== "playing" || state.activeHurdle !== null;
      this.btnAdvance.textContent = state.year >= 2025 ? "Finish 2030 Report \u2192" : `Advance to ${state.year + 5} \u2192`;
      if (suppressPostTurnModals) return;
      if (state.screen === "gameover") {
        if (this.activeModalKind !== "gameover") {
          this.openGameOverModal(state);
        }
      } else if (state.screen === "warmup") {
        if (this.activeModalKind !== "warmup") {
          this.openWarmupModal(state);
        }
      } else if (state.screen === "playing") {
        if (state.pendingExplanations.length > 0) {
          if (this.activeModalKind !== "explanation") {
            this.openExplanationModal(state.pendingExplanations[0]);
          }
        } else if (state.activeHurdle) {
          if (this.activeModalKind !== "hurdle") {
            this.openHurdleModal(state);
          }
        } else if (this.activeModalKind && this.activeModalKind !== "glossary") {
          this.closeModal();
        }
      }
    }
    renderToolsBar(state) {
      this.toolsBar.innerHTML = "";
      if (state.tools.trendForecaster) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `tool-chip ${state.tools.trendForecasterOn ? "active" : ""}`;
        btn.textContent = `\u{1F4C8} Forecaster: ${state.tools.trendForecasterOn ? "ON" : "OFF"}`;
        btn.addEventListener("click", () => this.cb.onToggleForecaster());
        this.toolsBar.appendChild(btn);
      }
      if (state.tools.costEffectiveness) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `tool-chip ${state.tools.costEffectivenessOn ? "active" : ""}`;
        btn.textContent = `\u2605 ROI View: ${state.tools.costEffectivenessOn ? "ON" : "OFF"}`;
        btn.addEventListener("click", () => this.cb.onToggleCostEff());
        this.toolsBar.appendChild(btn);
      }
    }
    renderRegionTabs(state) {
      this.regionTabs.innerHTML = "";
      for (const id of REGION_ORDER) {
        const r = state.regions[id];
        const allocSum = state.allocations[id].schooling + state.allocations[id].health + state.allocations[id].solar;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `region-tab ${id === state.selectedRegionId ? "selected" : ""}`;
        btn.style.setProperty("--tab-color", r.color);
        btn.innerHTML = `
        <span class="region-dot" style="background:${r.color};box-shadow:0 0 8px ${r.glowColor}"></span>
        <span class="region-code">${r.shortCode}</span>
        <span class="region-alloc-badge">${allocSum > 0 ? `+${allocSum}` : ""}</span>
      `;
        btn.addEventListener("click", () => this.cb.onSelectRegion(id));
        this.regionTabs.appendChild(btn);
      }
    }
    renderSelectedRegion(state) {
      const r = state.regions[state.selectedRegionId];
      this.selTitle.innerHTML = `<span class="region-dot" style="background:${r.color};width:12px;height:12px"></span>${r.name}`;
      this.selPop.textContent = `Pop: ${r.populationM >= 1e3 ? (r.populationM / 1e3).toFixed(2) + "B" : r.populationM + "M"}`;
      this.selSynergies.innerHTML = "";
      if (r.leapfrogged) {
        this.selSynergies.innerHTML += `<span class="synergy-pill">\u26A1 Micro-Solar Leapfrog Active</span>`;
      }
      if (r.compoundingActive) {
        this.selSynergies.innerHTML += `<span class="synergy-pill" style="color:#d8b4fe;border-color:rgba(167,139,250,0.45);background:rgba(167,139,250,0.16)">\u{1F393} Compounding Active</span>`;
      }
      const metrics = [
        {
          label: "Extreme Poverty",
          val: `${r.extremePoverty.toFixed(1)}%`,
          pct: Math.max(0, 100 - r.extremePoverty),
          color: r.extremePoverty <= 15 ? "#2ee89a" : "#ff6b6b",
          term: "extreme_poverty"
        },
        {
          label: "Life Expectancy",
          val: `${r.lifeExpectancy.toFixed(1)} yrs`,
          pct: (r.lifeExpectancy - 45) / 40 * 100,
          color: "#2ee89a",
          term: "life_expectancy"
        },
        {
          label: "Income / Person",
          val: `$${r.gdpPerCapita.toLocaleString()}`,
          pct: Math.min(100, Math.log(r.gdpPerCapita) / Math.log(4e4) * 100),
          color: "#38bdf8",
          term: "gdp_per_capita"
        },
        {
          label: "Girls' Schooling",
          val: `${r.girlsSchooling.toFixed(0)}%`,
          pct: r.girlsSchooling,
          color: "#a78bfa",
          term: "girls_schooling"
        },
        {
          label: "Immunization",
          val: `${r.immunization.toFixed(0)}%`,
          pct: r.immunization,
          color: "#34d399",
          term: "immunization"
        },
        {
          label: "Solar & Banking",
          val: `${r.microSolar.toFixed(0)}% / ${r.mobileBanking.toFixed(0)}%`,
          pct: r.microSolar,
          color: "#fbbf24",
          term: "micro_solar"
        }
      ];
      this.selMetrics.innerHTML = "";
      for (const m of metrics) {
        const box = document.createElement("div");
        box.className = "metric-box";
        box.innerHTML = `
        <div class="metric-top"><span>${m.label}</span><span>?</span></div>
        <div class="metric-val">${m.val}</div>
        <div class="metric-bar"><div class="metric-fill" style="width:${Math.max(4, Math.min(100, m.pct))}%;background:${m.color}"></div></div>
      `;
        box.addEventListener("click", () => this.openGlossary(m.term));
        this.selMetrics.appendChild(box);
      }
    }
    renderLevers(state) {
      const rid = state.selectedRegionId;
      const region = state.regions[rid];
      const alloc = state.allocations[rid];
      this.leversList.innerHTML = "";
      for (const lever of LEVERS) {
        const count = alloc[lever.id];
        const roi = getCostEffectiveness(region, lever.id);
        const showRoi = state.tools.costEffectiveness && state.tools.costEffectivenessOn;
        const row = document.createElement("div");
        row.className = "lever-row";
        row.innerHTML = `
        <div class="lever-info">
          <div class="lever-name">
            <span>${lever.icon} ${lever.name}</span>
            ${showRoi ? `<span class="roi-badge">${roi.label}</span>` : ""}
          </div>
          <div class="lever-desc">${lever.shortDesc}</div>
        </div>
        <div class="stepper">
          <button type="button" class="step-btn" data-delta="-1" ${count <= 0 ? "disabled" : ""}>\u2212</button>
          <span class="step-count">${count}</span>
          <button type="button" class="step-btn" data-delta="1" ${state.budgetRemaining <= 0 || count >= 5 ? "disabled" : ""}>+</button>
        </div>
      `;
        row.querySelector('[data-delta="-1"]')?.addEventListener("click", () => {
          this.cb.onAllocate(rid, lever.id, -1);
        });
        row.querySelector('[data-delta="1"]')?.addEventListener("click", () => {
          this.cb.onAllocate(rid, lever.id, 1);
        });
        this.leversList.appendChild(row);
      }
    }
    showModalOverlay() {
      document.body.classList.add("modal-open");
      this.modalOverlay.classList.add("visible");
    }
    openWarmupModal(state) {
      this.activeModalKind = "warmup";
      this.showModalOverlay();
      if (!state.warmupGuess) {
        this.modalCard.innerHTML = `
        <div class="modal-kicker">Quick Factfulness Warm-Up \u2022 1 Question</div>
        <h2 class="modal-heading">Test Your Worldview!</h2>
        <p class="modal-body">
          Between <strong>1990 and today</strong>, what happened to the share of the world\u2019s population living in <strong>extreme poverty</strong>?
        </p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="choice-btn" data-guess="doubled">
            <span class="choice-title">A. It nearly doubled \u{1F4C8}</span>
            <span class="choice-sub">More people are in extreme poverty than in 1990</span>
          </button>
          <button type="button" class="choice-btn" data-guess="same">
            <span class="choice-title">B. It stayed about the same \u27A1\uFE0F</span>
            <span class="choice-sub">Roughly the same share of the world</span>
          </button>
          <button type="button" class="choice-btn" data-guess="halved">
            <span class="choice-title">C. It was cut by more than half \u{1F4C9}</span>
            <span class="choice-sub">Over a billion people rose out of extreme poverty</span>
          </button>
        </div>
      `;
        this.modalCard.querySelectorAll("[data-guess]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const g = btn.getAttribute("data-guess");
            this.cb.onWarmupAnswer(g);
            this.openWarmupModal(state);
          });
        });
      } else {
        const right = state.warmupGuess === "halved";
        this.modalCard.innerHTML = `
        <div class="modal-kicker">Factfulness Reveal</div>
        <h2 class="modal-heading">${right ? "\u{1F3AF} Spot On! You Beat the Myth!" : "\u{1F62E} Surprising Fact!"}</h2>
        <div class="fact-box">
          <strong>Global extreme poverty was cut by MORE than half!</strong><br/>
          In 1990, about <strong>38%</strong> of people lived in extreme poverty. Today it is under <strong>10%</strong>\u2014driven by girls' schooling, vaccines, clean water, mobile banking, and off-grid solar!
        </div>
        <p class="modal-body">
          Now it\u2019s your turn as a <strong>Development-Data Strategist</strong>. Starting in <strong>1990</strong>, invest aid across five global regions to reach our <strong>2030 Convergence Target</strong>!
        </p>
        <button id="btn-warmup-go" type="button" class="primary-cta">Begin 1990 Simulation \u2192</button>
      `;
        this.modalCard.querySelector("#btn-warmup-go")?.addEventListener("click", () => {
          this.closeModal();
          this.cb.onWarmupContinue();
        });
      }
    }
    openExplanationModal(exp) {
      this.activeModalKind = "explanation";
      this.showModalOverlay();
      this.modalCard.innerHTML = `
      <div class="modal-kicker">${exp.kicker}</div>
      <h2 class="modal-heading">${exp.title}</h2>
      <p class="modal-body">${exp.body}</p>
      <div class="fact-box">${exp.fact}</div>
      <button id="btn-exp-ok" type="button" class="primary-cta">Got It! Continue</button>
    `;
      this.modalCard.querySelector("#btn-exp-ok")?.addEventListener("click", () => {
        this.closeModal();
        this.cb.onDismissExplanation();
      });
    }
    openHurdleModal(state) {
      const hurdle = state.activeHurdle;
      if (!hurdle) return;
      this.activeModalKind = "hurdle";
      this.showModalOverlay();
      const region = state.regions[hurdle.targetRegionId];
      this.modalCard.innerHTML = `
      <div class="modal-kicker" style="color:var(--accent-coral)">\u26A0\uFE0F ${hurdle.kicker} \u2022 ${state.year}</div>
      <h2 class="modal-heading">${hurdle.title}</h2>
      <p class="modal-body">${hurdle.description}</p>
      <div style="font-size:13px;color:var(--accent-cyan);">
        Affected Region: <strong>${region.name}</strong> \u2022 Your Emergency Reserve: <strong>\u{1F6E1}\uFE0F ${state.emergencyReserve}</strong>
      </div>
      <div id="hurdle-choices" style="display:flex;flex-direction:column;gap:8px;"></div>
    `;
      const container = this.modalCard.querySelector("#hurdle-choices");
      for (const choice of hurdle.choices) {
        const available = canUseHurdleChoice(state, hurdle.targetRegionId, choice);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.disabled = !available;
        btn.innerHTML = `
        <span class="choice-title">${choice.title}</span>
        <span class="choice-sub">${choice.subtitle}${!available ? " (Not yet unlocked / insufficient reserve)" : ""}</span>
      `;
        btn.addEventListener("click", () => {
          this.closeModal();
          this.cb.onResolveHurdle(choice);
        });
        container.appendChild(btn);
      }
    }
    openGlossary(highlightId) {
      this.activeModalKind = "glossary";
      this.showModalOverlay();
      const items = highlightId ? GLOSSARY.filter((g) => g.id === highlightId).concat(
        GLOSSARY.filter((g) => g.id !== highlightId)
      ) : GLOSSARY;
      this.modalCard.innerHTML = `
      <div class="modal-header-row">
        <div>
          <div class="modal-kicker">Plain-Language Data Guide</div>
          <h2 class="modal-heading">\u{1F4D6} Strategist Glossary</h2>
        </div>
        <button id="btn-gloss-close" type="button" class="modal-close-btn">\u2715 Close</button>
      </div>
      <div class="glossary-scroll">
        ${items.map(
        (g, i) => `
          <div class="glossary-item" style="${highlightId && i === 0 ? "border-color:var(--accent-green);background:rgba(16,56,48,0.45);" : ""}">
            <div class="glossary-term">${g.term}</div>
            <div class="glossary-def">${g.shortDef}</div>
            <div class="glossary-ex">\u{1F30D} ${g.realWorldExample}</div>
          </div>
        `
      ).join("")}
      </div>
    `;
      this.modalCard.querySelector("#btn-gloss-close")?.addEventListener("click", () => {
        this.closeModal();
      });
    }
    openGameOverModal(state) {
      this.activeModalKind = "gameover";
      this.showModalOverlay();
      const global = computeGlobalMetrics(state.regions);
      const rank = state.score >= 900 ? "\u{1F31F} Global Convergence Architect" : state.score >= 700 ? "\u{1F680} Progress Catalyst" : "\u{1F4CA} Development Data Explorer";
      const guessText = state.warmupGuess === "halved" ? "You guessed correctly at the start that extreme poverty was cut in half!" : "At the start, like most people, you underestimated how fast the world can improve\u2014and now you just proved how it happens!";
      this.modalCard.innerHTML = `
      <div class="modal-kicker">2030 Factfulness Report</div>
      <h2 class="modal-heading">${state.won ? "\u{1F389} Convergence Target Reached!" : "\u{1F30D} 2030 Progress Summary"}</h2>
      <div style="font-size:15px;color:var(--accent-amber);font-family:var(--font-display);">${rank} \u2022 Score: ${state.score}</div>

      <div class="report-grid">
        <div class="report-stat">
          <div class="big">${global.extremePoverty.toFixed(1)}%</div>
          <div class="lbl">Your 2030 Poverty<br/>(Goal &lt;15% \u2022 Real ~${REAL_WORLD_BENCHMARKS.povertyToday}%)</div>
        </div>
        <div class="report-stat">
          <div class="big">${global.lifeExpectancy.toFixed(1)}y</div>
          <div class="lbl">Your Life Expectancy<br/>(Goal 72y \u2022 Real ${REAL_WORLD_BENCHMARKS.lifeExpToday}y)</div>
        </div>
        <div class="report-stat">
          <div class="big">${global.girlsSchooling.toFixed(0)}%</div>
          <div class="lbl">Girls' Schooling<br/>(Goal 85% \u2022 Real ${REAL_WORLD_BENCHMARKS.girlsSchoolToday}%)</div>
        </div>
      </div>

      <div class="fact-box">
        <strong>Factfulness Takeaway:</strong> ${guessText}<br/>
        You weathered <strong>${state.crisesWeathered}</strong> regional hurdles while lifting global average income to <strong>$${global.gdpPerCapita.toLocaleString()}</strong>.
      </div>

      <button id="btn-play-again" type="button" class="primary-cta">Play Again (1990 \u2192 2030)</button>
    `;
      this.modalCard.querySelector("#btn-play-again")?.addEventListener("click", () => {
        this.closeModal();
        this.cb.onRestart();
      });
    }
    closeModal() {
      this.activeModalKind = null;
      document.body.classList.remove("modal-open");
      this.modalOverlay.classList.remove("visible");
    }
  };

  // src/main.ts
  var HIGH_SCORE_KEY = "great_convergence_high_score";
  var GreatConvergenceApp = class {
    state;
    renderer;
    audio;
    ui;
    canvas;
    rafId = 0;
    lastTs = 0;
    paused = false;
    modalDelayTimer = 0;
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.state = createInitialState(0);
      this.renderer = new ChartRenderer(this.canvas);
      this.audio = new GameAudio();
      this.ui = new GameUI({
        onStart: () => this.startFromTitle(),
        onWarmupAnswer: (guess) => this.handleWarmupAnswer(guess),
        onWarmupContinue: () => this.enterPlaying(),
        onSelectRegion: (id) => this.selectRegion(id),
        onAllocate: (rid, lever, delta) => this.allocate(rid, lever, delta),
        onAdvanceTurn: () => this.advanceTurn(),
        onSetViewMode: (mode) => this.setViewMode(mode),
        onToggleForecaster: () => this.toggleForecaster(),
        onToggleCostEff: () => this.toggleCostEff(),
        onToggleMute: () => this.toggleMute(),
        onResolveHurdle: (choice) => this.resolveHurdle(choice),
        onDismissExplanation: () => this.dismissExplanation(),
        onSkipTutorial: () => this.skipTutorial(),
        onRestart: () => this.restartGame()
      });
      this.bindCanvasEvents();
      this.bindKeyboard();
      this.registerWindowHandle();
    }
    async boot() {
      this.renderer.resize();
      window.addEventListener("resize", () => this.renderer.resize());
      const stageEl = document.getElementById("stage");
      if (stageEl && typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => this.renderer.resize());
        ro.observe(stageEl);
      }
      if (document.fonts?.ready) {
        document.fonts.ready.then(() => this.renderer.render(this.state));
      }
      try {
        const savedBest = await loadState(HIGH_SCORE_KEY, 0);
        if (Number.isFinite(savedBest) && savedBest > 0) {
          this.state.highScore = savedBest;
        }
      } catch {
      }
      this.audio.init();
      this.ui.updateMuteLabel(this.audio.isMuted());
      this.ui.sync(this.state);
      this.syncWindowState();
      this.lastTs = performance.now();
      this.loop(this.lastTs);
    }
    bindCanvasEvents() {
      this.canvas.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        const hit = this.renderer.hitTest(e.clientX, e.clientY);
        if (hit) {
          this.selectRegion(hit);
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        const hit = this.renderer.hitTest(e.clientX, e.clientY);
        this.renderer.setHoveredRegion(hit);
        this.canvas.style.cursor = hit ? "pointer" : "default";
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.renderer.setHoveredRegion(null);
      });
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.state.screen !== "playing" || this.state.activeHurdle) return;
        if (e.key >= "1" && e.key <= "5") {
          const idx = Number(e.key) - 1;
          this.selectRegion(REGION_ORDER[idx]);
        } else if (e.key.toLowerCase() === "m") {
          this.setViewMode(this.state.viewMode === "chart" ? "map" : "chart");
        } else if (e.key.toLowerCase() === "g") {
          this.ui.openGlossary();
        }
      });
    }
    startFromTitle() {
      this.audio.unlockAndStartBgm();
      this.audio.play("rise");
      this.state.screen = "playing";
      this.state.tutorialStep = 1;
      this.ui.sync(this.state);
      this.renderer.resize();
      this.syncWindowState();
    }
    handleWarmupAnswer(guess) {
      this.audio.unlockAndStartBgm();
      this.state.warmupGuess = guess;
      this.audio.play(guess === "halved" ? "milestone" : "click");
      this.ui.sync(this.state);
      this.syncWindowState();
    }
    enterPlaying() {
      this.audio.play("rise");
      this.state.screen = "playing";
      this.state.tutorialStep = 1;
      this.ui.sync(this.state);
      this.syncWindowState();
    }
    selectRegion(id) {
      this.state.selectedRegionId = id;
      this.audio.play("click", 1.05);
      if (this.state.tutorialStep === 1) {
        this.state.tutorialStep = 2;
      }
      this.ui.sync(this.state);
      this.syncWindowState();
    }
    allocate(regionId, lever, delta) {
      const ok = adjustAllocation(this.state, regionId, lever, delta);
      if (!ok) return false;
      this.audio.play(delta > 0 ? "alloc" : "refund");
      if (delta > 0 && this.state.tutorialStep === 2) {
        this.state.tutorialStep = 3;
      }
      this.ui.sync(this.state);
      this.syncWindowState();
      return true;
    }
    advanceTurn() {
      if (this.state.screen !== "playing" || this.state.activeHurdle) return;
      const prevSnapshots = {};
      for (const id of REGION_ORDER) {
        prevSnapshots[id] = {
          gdp: this.state.regions[id].gdpPerCapita,
          life: this.state.regions[id].lifeExpectancy
        };
      }
      if (this.state.tutorialStep > 0) {
        this.state.tutorialStep = 0;
      }
      advanceSimulationTurn(this.state);
      this.renderer.triggerTurnTransition(prevSnapshots, this.state);
      this.modalDelayTimer = 1.15;
      if (this.state.screen === "gameover") {
        this.audio.play("victory");
        saveState(HIGH_SCORE_KEY, this.state.highScore).catch(() => {
        });
      } else if (this.state.activeHurdle) {
        this.audio.play("alert");
      } else {
        const anySpecial = this.state.lastTurnDeltas && REGION_ORDER.some(
          (id) => this.state.lastTurnDeltas[id].leapfrogTriggered || this.state.lastTurnDeltas[id].compoundingTriggered
        );
        this.audio.play(anySpecial ? "milestone" : "rise");
      }
      this.ui.sync(this.state, true);
      this.syncWindowState();
    }
    setViewMode(mode) {
      if (this.state.viewMode === mode) return;
      this.state.viewMode = mode;
      this.audio.play("click");
      this.ui.sync(this.state);
      this.syncWindowState();
    }
    toggleForecaster() {
      this.state.tools.trendForecasterOn = !this.state.tools.trendForecasterOn;
      this.audio.play("click");
      this.ui.sync(this.state);
    }
    toggleCostEff() {
      this.state.tools.costEffectivenessOn = !this.state.tools.costEffectivenessOn;
      this.audio.play("click");
      this.ui.sync(this.state);
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.ui.updateMuteLabel(muted);
    }
    resolveHurdle(choice) {
      if (!this.state.activeHurdle) return;
      const rid = this.state.activeHurdle.targetRegionId;
      choice.apply(this.state, rid);
      this.state.activeHurdle = null;
      this.audio.play(choice.id === "absorb" ? "refund" : "milestone");
      this.ui.sync(this.state);
      this.syncWindowState();
    }
    dismissExplanation() {
      this.state.pendingExplanations.shift();
      this.audio.play("click");
      this.ui.sync(this.state);
    }
    skipTutorial() {
      this.state.tutorialStep = 0;
      this.audio.play("click");
      this.ui.sync(this.state);
    }
    restartGame() {
      const best = this.state.highScore;
      this.state = createInitialState(best);
      this.state.screen = "playing";
      this.state.tutorialStep = 0;
      this.modalDelayTimer = 0;
      this.audio.play("rise");
      this.ui.sync(this.state);
      this.syncWindowState();
    }
    stepSimulation(dt) {
      if (!this.paused) {
        this.renderer.update(dt);
        if (this.modalDelayTimer > 0) {
          this.modalDelayTimer = Math.max(0, this.modalDelayTimer - dt);
          if (this.modalDelayTimer === 0) {
            this.ui.sync(this.state, false);
          }
        }
      }
      this.renderer.render(this.state);
    }
    loop = (ts) => {
      const dt = Math.min(0.1, Math.max(0, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      this.stepSimulation(dt);
      this.rafId = requestAnimationFrame(this.loop);
    };
    syncWindowState() {
      if (!window.game) return;
      const global = computeGlobalMetrics(this.state.regions);
      window.game.state = {
        screen: this.state.screen,
        score: this.state.score,
        lives: this.state.emergencyReserve,
        year: this.state.year,
        turn: this.state.turn,
        budgetRemaining: this.state.budgetRemaining,
        emergencyReserve: this.state.emergencyReserve,
        globalPoverty: global.extremePoverty,
        globalLifeExpectancy: global.lifeExpectancy,
        player: {
          selectedRegion: this.state.selectedRegionId,
          viewMode: this.state.viewMode
        }
      };
    }
    registerWindowHandle() {
      const global = computeGlobalMetrics(this.state.regions);
      window.game = {
        state: {
          screen: this.state.screen,
          score: this.state.score,
          lives: this.state.emergencyReserve,
          year: this.state.year,
          turn: this.state.turn,
          budgetRemaining: this.state.budgetRemaining,
          emergencyReserve: this.state.emergencyReserve,
          globalPoverty: global.extremePoverty,
          globalLifeExpectancy: global.lifeExpectancy,
          player: {
            selectedRegion: this.state.selectedRegionId,
            viewMode: this.state.viewMode
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        selectRegion: (id) => this.selectRegion(id),
        allocate: (rid, lever, delta) => this.allocate(rid, lever, delta),
        advanceTurn: () => this.advanceTurn()
      };
    }
  };
  var app = new GreatConvergenceApp();
  app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvY2hhcnRSZW5kZXJlci50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2snXG4gIHwgJ2FsbG9jJ1xuICB8ICdyZWZ1bmQnXG4gIHwgJ3Jpc2UnXG4gIHwgJ21pbGVzdG9uZSdcbiAgfCAnYWxlcnQnXG4gIHwgJ3ZpY3RvcnknO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdncmVhdF9jb252ZXJnZW5jZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY29udmVyZ2VuY2UubXAzJyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgIGFsbG9jOiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGxvYy53YXYnLFxuICAgICAgICByZWZ1bmQ6ICdhc3NldHMvYXVkaW8vc2Z4X3JlZnVuZC53YXYnLFxuICAgICAgICByaXNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9yaXNlLndhdicsXG4gICAgICAgIG1pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfbWlsZXN0b25lLndhdicsXG4gICAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxuICAgICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpZiBhdWRpbyBmaWxlcyBjYW5ub3QgZGVjb2RlIGluIGhlYWRsZXNzIHRlc3QgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIHJhdGUgPSAxKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyByYXRlLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEdsb3NzYXJ5RW50cnksXG4gIEh1cmRsZUV2ZW50LFxuICBMZXZlcklkLFxuICBSZWdpb25JZCxcbiAgUmVnaW9uU3RhdGUsXG4gIFNpbXVsYXRpb25TdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBSRUdJT05fT1JERVI6IFJlZ2lvbklkW10gPSBbJ3NzYScsICdzYScsICdlYXAnLCAnbGFjJywgJ21lbmEnXTtcblxuZXhwb3J0IGNvbnN0IENPTlZFUkdFTkNFX1RBUkdFVFMgPSB7XG4gIGV4dHJlbWVQb3ZlcnR5TWF4OiAxNSwgLy8gZG93biBmcm9tIH4zOCUgaW4gMTk5MFxuICBsaWZlRXhwZWN0YW5jeU1pbjogNzIsIC8vIHVwIGZyb20gfjYyeSBpbiAxOTkwXG4gIGdpcmxzU2Nob29saW5nTWluOiA4NSwgLy8gdXAgZnJvbSB+NjIlIGluIDE5OTBcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgTGV2ZXJNZXRhIHtcbiAgaWQ6IExldmVySWQ7XG4gIG5hbWU6IHN0cmluZztcbiAgaWNvbjogc3RyaW5nO1xuICBzaG9ydERlc2M6IHN0cmluZztcbiAgZ2xvc3NhcnlJZDogc3RyaW5nO1xuICBhY2NlbnQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IExFVkVSUzogTGV2ZXJNZXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ3NjaG9vbGluZycsXG4gICAgbmFtZTogXCJHaXJscycgU2Nob29saW5nXCIsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REY5MycsXG4gICAgc2hvcnREZXNjOiAnQm9vc3RzIGxpdGVyYWN5LCBsb25nLXRlcm0gaW5jb21lICYgY29tcG91bmRpbmcgcHJvZ3Jlc3MnLFxuICAgIGdsb3NzYXJ5SWQ6ICdnaXJsc19zY2hvb2xpbmcnLFxuICAgIGFjY2VudDogJyNhNzhiZmEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoZWFsdGgnLFxuICAgIG5hbWU6ICdJbW11bml6YXRpb24gJiBXYXRlcicsXG4gICAgaWNvbjogJ1x1RDgzRFx1REM4OScsXG4gICAgc2hvcnREZXNjOiAnQm9vc3RzIGNoaWxkIHN1cnZpdmFsLCBsaWZlIGV4cGVjdGFuY3kgJiBvdXRicmVhayBkZWZlbnNlJyxcbiAgICBnbG9zc2FyeUlkOiAnaW1tdW5pemF0aW9uJyxcbiAgICBhY2NlbnQ6ICcjMmVlODlhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc29sYXInLFxuICAgIG5hbWU6ICdNaWNyby1Tb2xhciAmIEJhbmtpbmcnLFxuICAgIGljb246ICdcdTI2MDBcdUZFMEYnLFxuICAgIHNob3J0RGVzYzogJ0xlYXBmcm9ncyBwb3dlciBncmlkcywgbGlmdHMgaW5jb21lICYgZW5lcmd5IHJlc2lsaWVuY2UnLFxuICAgIGdsb3NzYXJ5SWQ6ICdtaWNyb19zb2xhcicsXG4gICAgYWNjZW50OiAnI2ZiYmYyNCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFJlZ2lvbnMoKTogUmVjb3JkPFJlZ2lvbklkLCBSZWdpb25TdGF0ZT4ge1xuICBjb25zdCBtayA9IChcbiAgICBpZDogUmVnaW9uSWQsXG4gICAgbmFtZTogc3RyaW5nLFxuICAgIHNob3J0Q29kZTogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgZ2xvd0NvbG9yOiBzdHJpbmcsXG4gICAgcG9wdWxhdGlvbk06IG51bWJlcixcbiAgICBtYXBYOiBudW1iZXIsXG4gICAgbWFwWTogbnVtYmVyLFxuICAgIGdkcFBlckNhcGl0YTogbnVtYmVyLFxuICAgIGxpZmVFeHBlY3RhbmN5OiBudW1iZXIsXG4gICAgZXh0cmVtZVBvdmVydHk6IG51bWJlcixcbiAgICBnaXJsc1NjaG9vbGluZzogbnVtYmVyLFxuICAgIGltbXVuaXphdGlvbjogbnVtYmVyLFxuICAgIG1pY3JvU29sYXI6IG51bWJlcixcbiAgICBtb2JpbGVCYW5raW5nOiBudW1iZXIsXG4gICk6IFJlZ2lvblN0YXRlID0+IHtcbiAgICBjb25zdCBzbmFwID0ge1xuICAgICAgeWVhcjogMTk5MCxcbiAgICAgIGdkcFBlckNhcGl0YSxcbiAgICAgIGxpZmVFeHBlY3RhbmN5LFxuICAgICAgZXh0cmVtZVBvdmVydHksXG4gICAgICBnaXJsc1NjaG9vbGluZyxcbiAgICAgIGltbXVuaXphdGlvbixcbiAgICAgIG1pY3JvU29sYXIsXG4gICAgICBtb2JpbGVCYW5raW5nLFxuICAgIH07XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkLFxuICAgICAgbmFtZSxcbiAgICAgIHNob3J0Q29kZSxcbiAgICAgIGNvbG9yLFxuICAgICAgZ2xvd0NvbG9yLFxuICAgICAgcG9wdWxhdGlvbk0sXG4gICAgICBtYXBYLFxuICAgICAgbWFwWSxcbiAgICAgIC4uLnNuYXAsXG4gICAgICBoaXN0b3J5OiBbc25hcF0sXG4gICAgICBsZWFwZnJvZ2dlZDogZmFsc2UsXG4gICAgICBjb21wb3VuZGluZ0FjdGl2ZTogZmFsc2UsXG4gICAgfTtcbiAgfTtcblxuICByZXR1cm4ge1xuICAgIHNzYTogbWsoXG4gICAgICAnc3NhJyxcbiAgICAgICdTdWItU2FoYXJhbiBBZnJpY2EnLFxuICAgICAgJ0FGUicsXG4gICAgICAnI2ZmNmI2YicsXG4gICAgICAncmdiYSgyNTUsIDEwNywgMTA3LCAwLjUpJyxcbiAgICAgIDUxMCxcbiAgICAgIDAuNTMsXG4gICAgICAwLjYwLFxuICAgICAgMTQ1MCxcbiAgICAgIDUwLjUsXG4gICAgICA1NSxcbiAgICAgIDQ0LFxuICAgICAgNTIsXG4gICAgICA1LFxuICAgICAgMyxcbiAgICApLFxuICAgIHNhOiBtayhcbiAgICAgICdzYScsXG4gICAgICAnU291dGggQXNpYScsXG4gICAgICAnU0FTJyxcbiAgICAgICcjZmJiZjI0JyxcbiAgICAgICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC41KScsXG4gICAgICAxMTMwLFxuICAgICAgMC42OSxcbiAgICAgIDAuNDcsXG4gICAgICAxNjUwLFxuICAgICAgNTguNSxcbiAgICAgIDQ2LFxuICAgICAgNTIsXG4gICAgICA1OCxcbiAgICAgIDgsXG4gICAgICA0LFxuICAgICksXG4gICAgZWFwOiBtayhcbiAgICAgICdlYXAnLFxuICAgICAgJ0Vhc3QgQXNpYSAmIFBhY2lmaWMnLFxuICAgICAgJ0VBUCcsXG4gICAgICAnIzJlZTg5YScsXG4gICAgICAncmdiYSg0NiwgMjMyLCAxNTQsIDAuNSknLFxuICAgICAgMTYyMCxcbiAgICAgIDAuODEsXG4gICAgICAwLjQ1LFxuICAgICAgMjQwMCxcbiAgICAgIDY3LjUsXG4gICAgICA1MixcbiAgICAgIDc0LFxuICAgICAgNzYsXG4gICAgICAxNCxcbiAgICAgIDgsXG4gICAgKSxcbiAgICBsYWM6IG1rKFxuICAgICAgJ2xhYycsXG4gICAgICAnTGF0aW4gQW1lcmljYScsXG4gICAgICAnTEFDJyxcbiAgICAgICcjMzhiZGY4JyxcbiAgICAgICdyZ2JhKDU2LCAxODksIDI0OCwgMC41KScsXG4gICAgICA0NDAsXG4gICAgICAwLjI3LFxuICAgICAgMC42MixcbiAgICAgIDY4MDAsXG4gICAgICA2OC4wLFxuICAgICAgMTYsXG4gICAgICA4MSxcbiAgICAgIDc0LFxuICAgICAgMjAsXG4gICAgICAxMixcbiAgICApLFxuICAgIG1lbmE6IG1rKFxuICAgICAgJ21lbmEnLFxuICAgICAgJ01pZGRsZSBFYXN0ICYgTi4gQWZyaWNhJyxcbiAgICAgICdNTkEnLFxuICAgICAgJyNhNzhiZmEnLFxuICAgICAgJ3JnYmEoMTY3LCAxMzksIDI1MCwgMC41KScsXG4gICAgICAyNTUsXG4gICAgICAwLjU1LFxuICAgICAgMC4zOCxcbiAgICAgIDUyMDAsXG4gICAgICA2NC41LFxuICAgICAgOSxcbiAgICAgIDY2LFxuICAgICAgNzIsXG4gICAgICAxNCxcbiAgICAgIDksXG4gICAgKSxcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICBpZDogJ2V4dHJlbWVfcG92ZXJ0eScsXG4gICAgdGVybTogJ0V4dHJlbWUgUG92ZXJ0eScsXG4gICAgc2hvcnREZWY6ICdMaXZpbmcgb24gbGVzcyB0aGFuIGFib3V0ICQyLjE1IHBlciBkYXksIHN0cnVnZ2xpbmcgdG8gYWZmb3JkIGJhc2ljIGZvb2QsIGNsZWFuIHdhdGVyLCBhbmQgc2hlbHRlci4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdCZXR3ZWVuIDE5OTAgYW5kIDIwMjAsIGV4dHJlbWUgcG92ZXJ0eSBkcm9wcGVkIGZyb20gYWJvdXQgMzglIG9mIHRoZSB3b3JsZCB0byB1bmRlciAxMCVcdTIwMTRvdmVyIDEgYmlsbGlvbiBwZW9wbGUgbGlmdGVkIG91dCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsaWZlX2V4cGVjdGFuY3knLFxuICAgIHRlcm06ICdMaWZlIEV4cGVjdGFuY3knLFxuICAgIHNob3J0RGVmOiAnVGhlIGF2ZXJhZ2UgbnVtYmVyIG9mIHllYXJzIGEgbmV3Ym9ybiBiYWJ5IGlzIGV4cGVjdGVkIHRvIGxpdmUgYmFzZWQgb24gY3VycmVudCBoZWFsdGggYW5kIHNhZmV0eSBjb25kaXRpb25zLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTogJ1RoYW5rcyB0byB2YWNjaW5lcywgY2xlYW4gd2F0ZXIsIGFuZCBiZXR0ZXIgY2xpbmljcywgZ2xvYmFsIGxpZmUgZXhwZWN0YW5jeSByb3NlIGZyb20gNjQgeWVhcnMgaW4gMTk5MCB0byBvdmVyIDcyIHllYXJzIHRvZGF5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dkcF9wZXJfY2FwaXRhJyxcbiAgICB0ZXJtOiAnSW5jb21lIChHRFAgcGVyIENhcGl0YSknLFxuICAgIHNob3J0RGVmOiAnQSByZWdpb25cdTIwMTlzIHRvdGFsIGVjb25vbWljIG91dHB1dCBkaXZpZGVkIGJ5IGl0cyBwb3B1bGF0aW9uXHUyMDE0YSByb3VnaCBndWlkZSB0byBhdmVyYWdlIGluY29tZSBhbmQgcmVzb3VyY2VzIHBlciBwZXJzb24uJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOiAnV2hlbiBmYW1pbGllcyBoYXZlIGVsZWN0cmljaXR5LCByb2FkcywgYW5kIGVkdWNhdGlvbiwgc21hbGwgYnVzaW5lc3NlcyBncm93IGFuZCBpbmNvbWVzIGNsaW1iLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dpcmxzX3NjaG9vbGluZycsXG4gICAgdGVybTogXCJHaXJscycgU2Nob29saW5nICYgQ29tcG91bmRpbmdcIixcbiAgICBzaG9ydERlZjogJ0Vuc3VyaW5nIGdpcmxzIGZpbmlzaCBwcmltYXJ5IGFuZCBzZWNvbmRhcnkgc2Nob29sLiBFZHVjYXRlZCBnaXJscyBlYXJuIGhpZ2hlciBpbmNvbWVzIGFuZCByYWlzZSBoZWFsdGhpZXIsIGJldHRlci1lZHVjYXRlZCBraWRzLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTogJ1dvcmxkIEJhbmsgc3R1ZGllcyBzaG93IGV2ZXJ5IGV4dHJhIHllYXIgb2Ygc2Vjb25kYXJ5IHNjaG9vbCBjYW4gcmFpc2UgYSBnaXJsXHUyMDE5cyBmdXR1cmUgZWFybmluZ3MgYnkgMTBcdTIwMTMyMCVcdTIwMTRjcmVhdGluZyBhIGNvbXBvdW5kaW5nIHJpcHBsZSBlZmZlY3QhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW1tdW5pemF0aW9uJyxcbiAgICB0ZXJtOiAnSW1tdW5pemF0aW9uICYgQ2xlYW4gV2F0ZXInLFxuICAgIHNob3J0RGVmOiAnVmFjY2luZXMgdGVhY2ggdGhlIGltbXVuZSBzeXN0ZW0gdG8gZmlnaHQgZGVhZGx5IGRpc2Vhc2VzIGJlZm9yZSB0aGV5IHNwcmVhZCwgd2hpbGUgY2xlYW4gd2F0ZXIgc3RvcHMgd2F0ZXJib3JuZSBpbGxuZXNzLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTogJ1JvdXRpbmUgY2hpbGRob29kIHZhY2NpbmVzIHNhdmUgYW4gZXN0aW1hdGVkIDMuNSB0byA1IG1pbGxpb24geW91bmcgbGl2ZXMgZXZlcnkgc2luZ2xlIHllYXIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWljcm9fc29sYXInLFxuICAgIHRlcm06ICdNaWNyby1Tb2xhciAmIE1vYmlsZSBMZWFwZnJvZ2dpbmcnLFxuICAgIHNob3J0RGVmOiAnU2tpcHBpbmcgZXhwZW5zaXZlIG9sZCB0ZWNobm9sb2d5IChsaWtlIGdpYW50IHBvd2VyIGxpbmVzIG9yIGJyaWNrIGJhbmsgYnJhbmNoZXMpIGJ5IGp1bXBpbmcgc3RyYWlnaHQgdG8gcm9vZnRvcCBzb2xhciBwYW5lbHMgYW5kIG1vYmlsZS1waG9uZSBiYW5raW5nLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTogJ0luIEtlbnlhIGFuZCBhY3Jvc3MgRWFzdCBBZnJpY2EsIG1vYmlsZSBtb25leSBhcHBzIGFuZCBwYXktYXMteW91LWdvIGhvbWUgc29sYXIgYnJvdWdodCBlbGVjdHJpY2l0eSBhbmQgYmFua2luZyB0byBtaWxsaW9ucyBvZiBydXJhbCBob21lcyBpbiBqdXN0IGEgZGVjYWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VtZXJnZW5jeV9yZXNlcnZlJyxcbiAgICB0ZXJtOiAnRW1lcmdlbmN5IFJlc2VydmUnLFxuICAgIHNob3J0RGVmOiAnVW5zcGVudCBhaWQgY3JlZGl0cyBrZXB0IHJlYWR5IGFzIGEgc2FmZXR5IGN1c2hpb24gc28gZHJvdWdodHMsIG91dGJyZWFrcywgb3IgcHJpY2Ugc3Bpa2VzIGRvIG5vdCB3aXBlIG91dCB5ZWFycyBvZiBwcm9ncmVzcy4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdEZXZlbG9wbWVudCBiYW5rcyBtYWludGFpbiByYXBpZC1yZXNwb25zZSBjcmlzaXMgZnVuZHMgc28gY291bnRyaWVzIGNhbiBidXkgdmFjY2luZXMgb3IgZm9vZCBzdXBwbGllcyBpbW1lZGlhdGVseSBkdXJpbmcgc2hvY2tzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nvc3RfZWZmZWN0aXZlbmVzcycsXG4gICAgdGVybTogJ0Nvc3QtRWZmZWN0aXZlbmVzcyAoUk9JKScsXG4gICAgc2hvcnREZWY6ICdIb3cgbXVjaCBodW1hbiBwcm9ncmVzcyBlYWNoIGNyZWRpdCBidXlzLiBFYXJseSBpbnZlc3RtZW50cyBpbiB1bmRlcnNlcnZlZCByZWdpb25zIG9mdGVuIHByb2R1Y2UgdGhlIGJpZ2dlc3QgYnJlYWt0aHJvdWdocyBwZXIgZG9sbGFyIScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTogJ0EgJDIgdmFjY2luZSBvciAkNSBtb3NxdWl0byBuZXQgY2FuIHNhdmUgYSBsaWZlXHUyMDE0b25lIG9mIHRoZSBoaWdoZXN0LWltcGFjdCBpbnZlc3RtZW50cyBpbiBodW1hbiBoaXN0b3J5LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgSFVSRExFX1RFTVBMQVRFUzogQXJyYXk8e1xuICBpZDogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBraWNrZXI6IHN0cmluZztcbiAgZGVzY3JpcHRpb246IChyZWdpb25OYW1lOiBzdHJpbmcpID0+IHN0cmluZztcbiAgcHJlZmVycmVkUmVnaW9uczogUmVnaW9uSWRbXTtcbiAgcmVzaWxpZW5jZUxldmVyOiBMZXZlcklkO1xuICByZXNpbGllbmNlVGhyZXNob2xkOiBudW1iZXI7XG4gIHJlc2lsaWVuY2VMYWJlbDogc3RyaW5nO1xuICByZXNlcnZlQ29zdDogbnVtYmVyO1xufT4gPSBbXG4gIHtcbiAgICBpZDogJ291dGJyZWFrJyxcbiAgICB0aXRsZTogJ1JlZ2lvbmFsIEhlYWx0aCBPdXRicmVhaycsXG4gICAga2lja2VyOiAnUHVibGljIEhlYWx0aCBIdXJkbGUnLFxuICAgIGRlc2NyaXB0aW9uOiAocikgPT5cbiAgICAgIGBBIGZhc3Qtc3ByZWFkaW5nIHNlYXNvbmFsIG91dGJyZWFrIGhpdHMgY2xpbmljcyBpbiAke3J9LiBXaXRob3V0IHJhcGlkIHN1cHBvcnQsIGxpZmUgZXhwZWN0YW5jeSBnYWlucyBjb3VsZCBzdGFsbCB0aGlzIHR1cm4uYCxcbiAgICBwcmVmZXJyZWRSZWdpb25zOiBbJ3NzYScsICdzYSddLFxuICAgIHJlc2lsaWVuY2VMZXZlcjogJ2hlYWx0aCcsXG4gICAgcmVzaWxpZW5jZVRocmVzaG9sZDogNzIsXG4gICAgcmVzaWxpZW5jZUxhYmVsOiAnSGlnaCBJbW11bml6YXRpb24gTmV0d29yayAoXHUyMjY1NzIlKScsXG4gICAgcmVzZXJ2ZUNvc3Q6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VuZXJneV9zcGlrZScsXG4gICAgdGl0bGU6ICdHbG9iYWwgRW5lcmd5IFByaWNlIFNwaWtlJyxcbiAgICBraWNrZXI6ICdJbmZyYXN0cnVjdHVyZSBIdXJkbGUnLFxuICAgIGRlc2NyaXB0aW9uOiAocikgPT5cbiAgICAgIGBJbXBvcnRlZCBmdWVsIHByaWNlcyBzdXJnZSBhY3Jvc3MgJHtyfSwgcmFpc2luZyBjb3N0cyBmb3IgbG9jYWwgY2xpbmljcywgc2Nob29scywgYW5kIHNtYWxsIGZhcm1zLmAsXG4gICAgcHJlZmVycmVkUmVnaW9uczogWydzYScsICdlYXAnLCAnbGFjJywgJ21lbmEnXSxcbiAgICByZXNpbGllbmNlTGV2ZXI6ICdzb2xhcicsXG4gICAgcmVzaWxpZW5jZVRocmVzaG9sZDogNDAsXG4gICAgcmVzaWxpZW5jZUxhYmVsOiAnT2ZmLUdyaWQgTWljcm8tU29sYXIgU2hpZWxkIChcdTIyNjU0MCUpJyxcbiAgICByZXNlcnZlQ29zdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnZHJvdWdodCcsXG4gICAgdGl0bGU6ICdTZXZlcmUgUmVnaW9uYWwgRHJvdWdodCcsXG4gICAga2lja2VyOiAnQ2xpbWF0ZSAmIEZvb2QgSHVyZGxlJyxcbiAgICBkZXNjcmlwdGlvbjogKHIpID0+XG4gICAgICBgRGVsYXllZCByYWlucyBzaHJpbmsgaGFydmVzdHMgaW4gJHtyfSwgcHV0dGluZyBydXJhbCBmYW1pbGllcyBhdCByaXNrIG9mIHNsaXBwaW5nIGJhY2sgaW50byBleHRyZW1lIHBvdmVydHkuYCxcbiAgICBwcmVmZXJyZWRSZWdpb25zOiBbJ3NzYScsICdtZW5hJywgJ3NhJ10sXG4gICAgcmVzaWxpZW5jZUxldmVyOiAnc29sYXInLFxuICAgIHJlc2lsaWVuY2VUaHJlc2hvbGQ6IDM1LFxuICAgIHJlc2lsaWVuY2VMYWJlbDogJ01vYmlsZSBCYW5raW5nIFJlbGllZiBUcmFuc2ZlcnMgKFx1MjI2NTM1JSknLFxuICAgIHJlc2VydmVDb3N0OiAzLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXBwbHlfc2hvY2snLFxuICAgIHRpdGxlOiAnU3VwcGx5IENoYWluIERpc3J1cHRpb24nLFxuICAgIGtpY2tlcjogJ0Vjb25vbWljIEh1cmRsZScsXG4gICAgZGVzY3JpcHRpb246IChyKSA9PlxuICAgICAgYFBvcnQgZGVsYXlzIGFuZCB0cmFkZSBzbG93ZG93bnMgc3F1ZWV6ZSBob3VzZWhvbGQgaW5jb21lcyBhbmQgc2Nob29sIHN1cHBsaWVzIGluICR7cn0uYCxcbiAgICBwcmVmZXJyZWRSZWdpb25zOiBbJ2VhcCcsICdsYWMnLCAnbWVuYSddLFxuICAgIHJlc2lsaWVuY2VMZXZlcjogJ3NjaG9vbGluZycsXG4gICAgcmVzaWxpZW5jZVRocmVzaG9sZDogNzgsXG4gICAgcmVzaWxpZW5jZUxhYmVsOiAnU2tpbGxlZCBXb3JrZm9yY2UgQWRhcHRhdGlvbiAoXHUyMjY1NzglKScsXG4gICAgcmVzZXJ2ZUNvc3Q6IDIsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRIdXJkbGVFdmVudChcbiAgdGVtcGxhdGVJZHg6IG51bWJlcixcbiAgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSxcbik6IEh1cmRsZUV2ZW50IHtcbiAgY29uc3QgdHBsID0gSFVSRExFX1RFTVBMQVRFU1t0ZW1wbGF0ZUlkeCAlIEhVUkRMRV9URU1QTEFURVMubGVuZ3RoXTtcbiAgLy8gUGljayBhIHRhcmdldCByZWdpb24gZnJvbSBwcmVmZXJyZWQgbGlzdFxuICBjb25zdCB0YXJnZXRSZWdpb25JZCA9XG4gICAgdHBsLnByZWZlcnJlZFJlZ2lvbnNbKHN0YXRlLnR1cm4gKyB0ZW1wbGF0ZUlkeCkgJSB0cGwucHJlZmVycmVkUmVnaW9ucy5sZW5ndGhdO1xuICBjb25zdCByZWdpb24gPSBzdGF0ZS5yZWdpb25zW3RhcmdldFJlZ2lvbklkXTtcblxuICByZXR1cm4ge1xuICAgIGlkOiBgJHt0cGwuaWR9XyR7c3RhdGUueWVhcn1gLFxuICAgIHRpdGxlOiB0cGwudGl0bGUsXG4gICAga2lja2VyOiB0cGwua2lja2VyLFxuICAgIGRlc2NyaXB0aW9uOiB0cGwuZGVzY3JpcHRpb24ocmVnaW9uLm5hbWUpLFxuICAgIHRhcmdldFJlZ2lvbklkLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd1c2VfcmVzZXJ2ZScsXG4gICAgICAgIHRpdGxlOiBgXHVEODNEXHVERUUxXHVGRTBGIERlcGxveSBFbWVyZ2VuY3kgUmVzZXJ2ZSAoLSR7dHBsLnJlc2VydmVDb3N0fSBSZXNlcnZlKWAsXG4gICAgICAgIHN1YnRpdGxlOiBgRnVsbHkgc2hpZWxkcyAke3JlZ2lvbi5uYW1lfSBhbmQgYm9vc3RzIHJlc2lsaWVuY2UgKCsyJSBpbW11bml6YXRpb24gJiBtaWNyby1zb2xhcikuYCxcbiAgICAgICAgcmVzZXJ2ZUNvc3Q6IHRwbC5yZXNlcnZlQ29zdCxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJ0Z1bGwgcHJvdGVjdGlvbiArIHJlc2lsaWVuY2UgYm9vc3QnLFxuICAgICAgICBhcHBseTogKHN0LCByaWQpID0+IHtcbiAgICAgICAgICBzdC5lbWVyZ2VuY3lSZXNlcnZlID0gTWF0aC5tYXgoMCwgc3QuZW1lcmdlbmN5UmVzZXJ2ZSAtIHRwbC5yZXNlcnZlQ29zdCk7XG4gICAgICAgICAgc3QucmVnaW9uc1tyaWRdLmltbXVuaXphdGlvbiA9IE1hdGgubWluKDk5LCBzdC5yZWdpb25zW3JpZF0uaW1tdW5pemF0aW9uICsgMik7XG4gICAgICAgICAgc3QucmVnaW9uc1tyaWRdLm1pY3JvU29sYXIgPSBNYXRoLm1pbig5OCwgc3QucmVnaW9uc1tyaWRdLm1pY3JvU29sYXIgKyAyKTtcbiAgICAgICAgICBzdC5jcmlzZXNXZWF0aGVyZWQgKz0gMTtcbiAgICAgICAgICBzdC5zY29yZSArPSA0NTtcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndXNlX3Jlc2lsaWVuY2UnLFxuICAgICAgICB0aXRsZTogYFx1MjZBMSBBY3RpdmF0ZSBMb2NhbCBSZXNpbGllbmNlICgwIFJlc2VydmUpYCxcbiAgICAgICAgc3VidGl0bGU6IGBSZXF1aXJlcyAke3RwbC5yZXNpbGllbmNlTGFiZWx9IGluICR7cmVnaW9uLm5hbWV9LiBUdXJucyBhIGNyaXNpcyBpbnRvIGEgbGVhcGZyb2cgbW9tZW50IWAsXG4gICAgICAgIHJlc2VydmVDb3N0OiAwLFxuICAgICAgICByZXF1aXJlc0xldmVyOiB7XG4gICAgICAgICAgbGV2ZXI6IHRwbC5yZXNpbGllbmNlTGV2ZXIsXG4gICAgICAgICAgbWluUGN0OiB0cGwucmVzaWxpZW5jZVRocmVzaG9sZCxcbiAgICAgICAgICBsYWJlbDogdHBsLnJlc2lsaWVuY2VMYWJlbCxcbiAgICAgICAgfSxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJ1plcm8gY29zdCwgemVybyBkYW1hZ2UgKyBib251cyBzY29yZScsXG4gICAgICAgIGFwcGx5OiAoc3QsIHJpZCkgPT4ge1xuICAgICAgICAgIHN0LnJlZ2lvbnNbcmlkXS5nZHBQZXJDYXBpdGEgPSBNYXRoLnJvdW5kKHN0LnJlZ2lvbnNbcmlkXS5nZHBQZXJDYXBpdGEgKiAxLjA0KTtcbiAgICAgICAgICBzdC5jcmlzZXNXZWF0aGVyZWQgKz0gMTtcbiAgICAgICAgICBzdC5zY29yZSArPSA3NTtcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWJzb3JiJyxcbiAgICAgICAgdGl0bGU6ICdcdUQ4M0RcdURDQzkgQWJzb3JiIHRoZSBTaG9jayAoMCBSZXNlcnZlKScsXG4gICAgICAgIHN1YnRpdGxlOiBgS2VlcCB5b3VyIHJlc2VydmVzLCBidXQgJHtyZWdpb24ubmFtZX0gc3VmZmVycyBhIHRlbXBvcmFyeSBzZXRiYWNrICgtNCUgR0RQLCArMi41JSBwb3ZlcnR5KS5gLFxuICAgICAgICByZXNlcnZlQ29zdDogMCxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJ1RlbXBvcmFyeSBzZXRiYWNrIGluIHJlZ2lvbicsXG4gICAgICAgIGFwcGx5OiAoc3QsIHJpZCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHIgPSBzdC5yZWdpb25zW3JpZF07XG4gICAgICAgICAgci5nZHBQZXJDYXBpdGEgPSBNYXRoLm1heCg2MDAsIE1hdGgucm91bmQoci5nZHBQZXJDYXBpdGEgKiAwLjk2KSk7XG4gICAgICAgICAgci5leHRyZW1lUG92ZXJ0eSA9IE1hdGgubWluKDgwLCArKHIuZXh0cmVtZVBvdmVydHkgKyAyLjUpLnRvRml4ZWQoMSkpO1xuICAgICAgICAgIHIubGlmZUV4cGVjdGFuY3kgPSBNYXRoLm1heCg0NSwgKyhyLmxpZmVFeHBlY3RhbmN5IC0gMC42KS50b0ZpeGVkKDEpKTtcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTID0gW1xuICB7XG4gICAgc3RlcDogMSxcbiAgICBiYWRnZTogJ1NURVAgMSBPRiAzIFx1MjAyMiBSRUFEIFRIRSBDSEFSVCcsXG4gICAgdGV4dDogJ0VhY2ggYnViYmxlIGlzIGEgd29ybGQgcmVnaW9uISBGdXJ0aGVyIHJpZ2h0ID0gaGlnaGVyIGluY29tZSwgaGlnaGVyIHVwID0gbG9uZ2VyIGxpZmUgZXhwZWN0YW5jeS4gQ2xpY2sgb3IgdGFwIGFueSBidWJibGUgKG9yIHJlZ2lvbiB0YWIpIHRvIGluc3BlY3QgaXRzIGRhdGEuJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDIsXG4gICAgYmFkZ2U6ICdTVEVQIDIgT0YgMyBcdTIwMjIgSU5WRVNUIEFJRCcsXG4gICAgdGV4dDogXCJVc2UgdGhlICsgYnV0dG9ucyB0byBpbnZlc3QgQWlkIENyZWRpdHMgaW4gR2lybHMnIFNjaG9vbGluZywgSW1tdW5pemF0aW9uLCBvciBNaWNyby1Tb2xhci4gQW55IHVuc3BlbnQgY3JlZGl0cyBhdXRvbWF0aWNhbGx5IGdvIGludG8geW91ciBcdUQ4M0RcdURFRTFcdUZFMEYgRW1lcmdlbmN5IFJlc2VydmUhXCIsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAzLFxuICAgIGJhZGdlOiAnU1RFUCAzIE9GIDMgXHUyMDIyIExBVU5DSCBQUk9HUkVTUycsXG4gICAgdGV4dDogJ1JlYWR5PyBDbGljayBcIkFkdmFuY2UgNSBZZWFycyBcdTIxOTJcIiB0byB3YXRjaCB0aGUgZ2xvd2luZyBncmVlbiBncm93dGggY3VydmVzIHNob290IHVwd2FyZCB0b3dhcmQgMjAzMCEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFJFQUxfV09STERfQkVOQ0hNQVJLUyA9IHtcbiAgcG92ZXJ0eTE5OTA6IDM4LFxuICBwb3ZlcnR5VG9kYXk6IDksXG4gIGxpZmVFeHAxOTkwOiA2NCxcbiAgbGlmZUV4cFRvZGF5OiA3MyxcbiAgZ2lybHNTY2hvb2wxOTkwOiA2NSxcbiAgZ2lybHNTY2hvb2xUb2RheTogODksXG59O1xuIiwgImltcG9ydCB7XG4gIGJ1aWxkSHVyZGxlRXZlbnQsXG4gIENPTlZFUkdFTkNFX1RBUkdFVFMsXG4gIGNyZWF0ZUluaXRpYWxSZWdpb25zLFxuICBSRUdJT05fT1JERVIsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQge1xuICBHbG9iYWxNZXRyaWNzLFxuICBMZXZlcklkLFxuICBSZWdpb25JZCxcbiAgUmVnaW9uU3RhdGUsXG4gIFNpbXVsYXRpb25TdGF0ZSxcbiAgVHVybkFsbG9jYXRpb25zLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUVtcHR5QWxsb2NhdGlvbnMoKTogVHVybkFsbG9jYXRpb25zIHtcbiAgcmV0dXJuIHtcbiAgICBzc2E6IHsgc2Nob29saW5nOiAwLCBoZWFsdGg6IDAsIHNvbGFyOiAwIH0sXG4gICAgc2E6IHsgc2Nob29saW5nOiAwLCBoZWFsdGg6IDAsIHNvbGFyOiAwIH0sXG4gICAgZWFwOiB7IHNjaG9vbGluZzogMCwgaGVhbHRoOiAwLCBzb2xhcjogMCB9LFxuICAgIGxhYzogeyBzY2hvb2xpbmc6IDAsIGhlYWx0aDogMCwgc29sYXI6IDAgfSxcbiAgICBtZW5hOiB7IHNjaG9vbGluZzogMCwgaGVhbHRoOiAwLCBzb2xhcjogMCB9LFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFN0YXRlKGhpZ2hTY29yZSA9IDApOiBTaW11bGF0aW9uU3RhdGUge1xuICByZXR1cm4ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICB2aWV3TW9kZTogJ2NoYXJ0JyxcbiAgICB5ZWFyOiAxOTkwLFxuICAgIHR1cm46IDEsXG4gICAgbWF4VHVybnM6IDgsXG4gICAgYnVkZ2V0OiAxMixcbiAgICBidWRnZXRSZW1haW5pbmc6IDEyLFxuICAgIGVtZXJnZW5jeVJlc2VydmU6IDIsXG4gICAgc2VsZWN0ZWRSZWdpb25JZDogJ3NzYScsXG4gICAgcmVnaW9uczogY3JlYXRlSW5pdGlhbFJlZ2lvbnMoKSxcbiAgICBhbGxvY2F0aW9uczogY3JlYXRlRW1wdHlBbGxvY2F0aW9ucygpLFxuICAgIHRvb2xzOiB7XG4gICAgICByZXNlcnZlR2F1Z2U6IGZhbHNlLFxuICAgICAgdHJlbmRGb3JlY2FzdGVyOiBmYWxzZSxcbiAgICAgIHRyZW5kRm9yZWNhc3Rlck9uOiBmYWxzZSxcbiAgICAgIGNvc3RFZmZlY3RpdmVuZXNzOiBmYWxzZSxcbiAgICAgIGNvc3RFZmZlY3RpdmVuZXNzT246IGZhbHNlLFxuICAgIH0sXG4gICAgY3Jpc2VzV2VhdGhlcmVkOiAwLFxuICAgIHNlZW5FeHBsYW5hdGlvbnM6IFtdLFxuICAgIHBlbmRpbmdFeHBsYW5hdGlvbnM6IFtdLFxuICAgIGFjdGl2ZUh1cmRsZTogbnVsbCxcbiAgICB3YXJtdXBHdWVzczogbnVsbCxcbiAgICB0dXRvcmlhbFN0ZXA6IDEsXG4gICAgc2NvcmU6IDAsXG4gICAgaGlnaFNjb3JlLFxuICAgIHdvbjogZmFsc2UsXG4gICAgbGFzdFR1cm5EZWx0YXM6IG51bGwsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlR2xvYmFsTWV0cmljcyhyZWdpb25zOiBSZWNvcmQ8UmVnaW9uSWQsIFJlZ2lvblN0YXRlPik6IEdsb2JhbE1ldHJpY3Mge1xuICBsZXQgdG90YWxQb3AgPSAwO1xuICBsZXQgcG92U3VtID0gMDtcbiAgbGV0IGxpZmVTdW0gPSAwO1xuICBsZXQgc2Nob29sU3VtID0gMDtcbiAgbGV0IGltbVN1bSA9IDA7XG4gIGxldCBzb2xhclN1bSA9IDA7XG4gIGxldCBiYW5rU3VtID0gMDtcbiAgbGV0IGdkcFN1bSA9IDA7XG5cbiAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICBjb25zdCByID0gcmVnaW9uc1tpZF07XG4gICAgdG90YWxQb3AgKz0gci5wb3B1bGF0aW9uTTtcbiAgICBwb3ZTdW0gKz0gci5leHRyZW1lUG92ZXJ0eSAqIHIucG9wdWxhdGlvbk07XG4gICAgbGlmZVN1bSArPSByLmxpZmVFeHBlY3RhbmN5ICogci5wb3B1bGF0aW9uTTtcbiAgICBzY2hvb2xTdW0gKz0gci5naXJsc1NjaG9vbGluZyAqIHIucG9wdWxhdGlvbk07XG4gICAgaW1tU3VtICs9IHIuaW1tdW5pemF0aW9uICogci5wb3B1bGF0aW9uTTtcbiAgICBzb2xhclN1bSArPSByLm1pY3JvU29sYXIgKiByLnBvcHVsYXRpb25NO1xuICAgIGJhbmtTdW0gKz0gci5tb2JpbGVCYW5raW5nICogci5wb3B1bGF0aW9uTTtcbiAgICBnZHBTdW0gKz0gci5nZHBQZXJDYXBpdGEgKiByLnBvcHVsYXRpb25NO1xuICB9XG5cbiAgY29uc3QgZGl2ID0gTWF0aC5tYXgodG90YWxQb3AsIDEpO1xuICByZXR1cm4ge1xuICAgIGV4dHJlbWVQb3ZlcnR5OiArKHBvdlN1bSAvIGRpdikudG9GaXhlZCgxKSxcbiAgICBsaWZlRXhwZWN0YW5jeTogKyhsaWZlU3VtIC8gZGl2KS50b0ZpeGVkKDEpLFxuICAgIGdpcmxzU2Nob29saW5nOiArKHNjaG9vbFN1bSAvIGRpdikudG9GaXhlZCgxKSxcbiAgICBpbW11bml6YXRpb246ICsoaW1tU3VtIC8gZGl2KS50b0ZpeGVkKDEpLFxuICAgIG1pY3JvU29sYXI6ICsoc29sYXJTdW0gLyBkaXYpLnRvRml4ZWQoMSksXG4gICAgbW9iaWxlQmFua2luZzogKyhiYW5rU3VtIC8gZGl2KS50b0ZpeGVkKDEpLFxuICAgIGdkcFBlckNhcGl0YTogTWF0aC5yb3VuZChnZHBTdW0gLyBkaXYpLFxuICAgIHRvdGFsUG9wdWxhdGlvbk06IE1hdGgucm91bmQodG90YWxQb3ApLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q29zdEVmZmVjdGl2ZW5lc3MocmVnaW9uOiBSZWdpb25TdGF0ZSwgbGV2ZXI6IExldmVySWQpOiB7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHRpZXI6ICdoaWdoJyB8ICdtZWQnIHwgJ3N0ZWFkeSc7XG59IHtcbiAgbGV0IGhlYWRyb29tID0gMDtcbiAgaWYgKGxldmVyID09PSAnc2Nob29saW5nJykgaGVhZHJvb20gPSAxMDAgLSByZWdpb24uZ2lybHNTY2hvb2xpbmc7XG4gIGVsc2UgaWYgKGxldmVyID09PSAnaGVhbHRoJykgaGVhZHJvb20gPSAxMDAgLSByZWdpb24uaW1tdW5pemF0aW9uO1xuICBlbHNlIGhlYWRyb29tID0gMTAwIC0gcmVnaW9uLm1pY3JvU29sYXI7XG5cbiAgaWYgKGhlYWRyb29tID49IDQyKSByZXR1cm4geyBsYWJlbDogJ1x1MjYwNSBIaWdoIFJPSScsIHRpZXI6ICdoaWdoJyB9O1xuICBpZiAoaGVhZHJvb20gPj0gMjIpIHJldHVybiB7IGxhYmVsOiAnXHUyNUM2IFNvbGlkIFJPSScsIHRpZXI6ICdtZWQnIH07XG4gIHJldHVybiB7IGxhYmVsOiAnXHUyNUNGIFN0ZWFkeScsIHRpZXI6ICdzdGVhZHknIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUHJvamVjdGVkUmVnaW9uU3RlcCB7XG4gIGdkcFBlckNhcGl0YTogbnVtYmVyO1xuICBsaWZlRXhwZWN0YW5jeTogbnVtYmVyO1xuICBleHRyZW1lUG92ZXJ0eTogbnVtYmVyO1xuICBnaXJsc1NjaG9vbGluZzogbnVtYmVyO1xuICBpbW11bml6YXRpb246IG51bWJlcjtcbiAgbWljcm9Tb2xhcjogbnVtYmVyO1xuICBtb2JpbGVCYW5raW5nOiBudW1iZXI7XG4gIHBvcHVsYXRpb25NOiBudW1iZXI7XG4gIGxlYXBmcm9nVHJpZ2dlcmVkOiBib29sZWFuO1xuICBjb21wb3VuZGluZ1RyaWdnZXJlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHByb2plY3RSZWdpb25TdGVwKFxuICByOiBSZWdpb25TdGF0ZSxcbiAgYWxsb2M6IHsgc2Nob29saW5nOiBudW1iZXI7IGhlYWx0aDogbnVtYmVyOyBzb2xhcjogbnVtYmVyIH0sXG4pOiBQcm9qZWN0ZWRSZWdpb25TdGVwIHtcbiAgY29uc3QgcyA9IGFsbG9jLnNjaG9vbGluZztcbiAgY29uc3QgaCA9IGFsbG9jLmhlYWx0aDtcbiAgY29uc3QgbSA9IGFsbG9jLnNvbGFyO1xuXG4gIC8vIERpbWluaXNoaW5nIHJldHVybnMgZmFjdG9yIGFzIG1ldHJpY3MgYXBwcm9hY2ggOTglXG4gIGNvbnN0IHNjaG9vbEhlYWRyb29tID0gTWF0aC5tYXgoMC4xOCwgKDEwMCAtIHIuZ2lybHNTY2hvb2xpbmcpIC8gNjApO1xuICBjb25zdCBoZWFsdGhIZWFkcm9vbSA9IE1hdGgubWF4KDAuMTgsICgxMDAgLSByLmltbXVuaXphdGlvbikgLyA1NSk7XG4gIGNvbnN0IHNvbGFySGVhZHJvb20gPSBNYXRoLm1heCgwLjIyLCAoMTAwIC0gci5taWNyb1NvbGFyKSAvIDc1KTtcblxuICBjb25zdCBuZXh0U2Nob29sID0gTWF0aC5taW4oXG4gICAgOTksXG4gICAgKyhyLmdpcmxzU2Nob29saW5nICsgMS41ICsgcyAqIDYuMiAqIHNjaG9vbEhlYWRyb29tKS50b0ZpeGVkKDEpLFxuICApO1xuICBjb25zdCBuZXh0SW1tID0gTWF0aC5taW4oXG4gICAgOTksXG4gICAgKyhyLmltbXVuaXphdGlvbiArIDEuMiArIGggKiA2LjQgKiBoZWFsdGhIZWFkcm9vbSkudG9GaXhlZCgxKSxcbiAgKTtcbiAgY29uc3QgbmV4dFNvbGFyID0gTWF0aC5taW4oXG4gICAgOTgsXG4gICAgKyhyLm1pY3JvU29sYXIgKyAxLjQgKyBtICogOC41ICogc29sYXJIZWFkcm9vbSkudG9GaXhlZCgxKSxcbiAgKTtcbiAgY29uc3QgbmV4dEJhbmsgPSBNYXRoLm1pbihcbiAgICA5OCxcbiAgICArKHIubW9iaWxlQmFua2luZyArIDEuMiArIG0gKiA3LjggKiBzb2xhckhlYWRyb29tICsgcyAqIDEuNCkudG9GaXhlZCgxKSxcbiAgKTtcblxuICBjb25zdCBsZWFwZnJvZ05vdyA9IG5leHRTb2xhciA+PSAzNTtcbiAgY29uc3QgY29tcG91bmRpbmdOb3cgPSBuZXh0U2Nob29sID49IDc1O1xuXG4gIGNvbnN0IGxlYXBmcm9nVHJpZ2dlcmVkID0gIXIubGVhcGZyb2dnZWQgJiYgbGVhcGZyb2dOb3c7XG4gIGNvbnN0IGNvbXBvdW5kaW5nVHJpZ2dlcmVkID0gIXIuY29tcG91bmRpbmdBY3RpdmUgJiYgY29tcG91bmRpbmdOb3c7XG5cbiAgLy8gR0RQIHBlciBjYXBpdGEgZ3Jvd3RoICg1LXllYXIgc3RlcClcbiAgbGV0IGdkcEdyb3d0aFJhdGUgPSAwLjA4OyAvLyBiYXNlbGluZSA1LXlyIHByb2R1Y3Rpdml0eVxuICBnZHBHcm93dGhSYXRlICs9IHMgKiAwLjA0NTtcbiAgZ2RwR3Jvd3RoUmF0ZSArPSBtICogMC4wNzU7XG4gIGdkcEdyb3d0aFJhdGUgKz0gaCAqIDAuMDI1O1xuICBpZiAoY29tcG91bmRpbmdOb3cpIGdkcEdyb3d0aFJhdGUgKz0gMC4wNjU7XG4gIGlmIChsZWFwZnJvZ05vdykgZ2RwR3Jvd3RoUmF0ZSArPSAwLjA3NTtcbiAgLy8gQ2F0Y2gtdXAgY29udmVyZ2VuY2UgYm9udXMgZm9yIGxvd2VyLWluY29tZSByZWdpb25zXG4gIGlmIChyLmdkcFBlckNhcGl0YSA8IDQwMDApIGdkcEdyb3d0aFJhdGUgKz0gMC4wNTtcblxuICBjb25zdCBuZXh0R2RwID0gTWF0aC5taW4oXG4gICAgNDIwMDAsXG4gICAgTWF0aC5yb3VuZChyLmdkcFBlckNhcGl0YSAqICgxICsgZ2RwR3Jvd3RoUmF0ZSkpLFxuICApO1xuXG4gIC8vIExpZmUgZXhwZWN0YW5jeSBnYWluICg1LXllYXIgc3RlcClcbiAgY29uc3QgbGlmZUhlYWRyb29tID0gTWF0aC5tYXgoMC4xNSwgKDg1IC0gci5saWZlRXhwZWN0YW5jeSkgLyAyOCk7XG4gIGxldCBsaWZlR2FpbiA9IDAuNjUgKiBsaWZlSGVhZHJvb207XG4gIGxpZmVHYWluICs9IGggKiAxLjg1ICogbGlmZUhlYWRyb29tO1xuICBsaWZlR2FpbiArPSBzICogMC42NSAqIGxpZmVIZWFkcm9vbTtcbiAgbGlmZUdhaW4gKz0gbSAqIDAuNDUgKiBsaWZlSGVhZHJvb207XG4gIGlmIChuZXh0SW1tID49IDgwKSBsaWZlR2FpbiArPSAwLjQ1ICogbGlmZUhlYWRyb29tO1xuICBjb25zdCBuZXh0TGlmZSA9IE1hdGgubWluKDg0LjUsICsoci5saWZlRXhwZWN0YW5jeSArIGxpZmVHYWluKS50b0ZpeGVkKDEpKTtcblxuICAvLyBFeHRyZW1lIHBvdmVydHkgZHJvcCAoNS15ZWFyIHN0ZXApXG4gIGxldCBwb3ZEcm9wID0gMS4xO1xuICBwb3ZEcm9wICs9IHMgKiAyLjQ7XG4gIHBvdkRyb3AgKz0gbSAqIDIuODtcbiAgcG92RHJvcCArPSBoICogMS41O1xuICBpZiAoY29tcG91bmRpbmdOb3cpIHBvdkRyb3AgKz0gMS44O1xuICBpZiAobGVhcGZyb2dOb3cpIHBvdkRyb3AgKz0gMi4yO1xuICBpZiAoci5leHRyZW1lUG92ZXJ0eSA+IDMwKSBwb3ZEcm9wICo9IDEuMjI7IC8vIHJhcGlkIGVhcmx5IGNvbnZlcmdlbmNlXG4gIGNvbnN0IG5leHRQb3ZlcnR5ID0gTWF0aC5tYXgoMC44LCArKHIuZXh0cmVtZVBvdmVydHkgLSBwb3ZEcm9wKS50b0ZpeGVkKDEpKTtcblxuICAvLyBQb3B1bGF0aW9uIHNsb3dzIGFzIGdpcmxzJyBzY2hvb2xpbmcgJiBsaWZlIGV4cGVjdGFuY3kgcmlzZSAocmVhbCBkZW1vZ3JhcGhpYyB0cmFuc2l0aW9uISlcbiAgY29uc3QgcG9wR3Jvd3RoUmF0ZSA9IE1hdGgubWF4KDAuMDE1LCAwLjA5NSAtIChuZXh0U2Nob29sIC8gMTAwKSAqIDAuMDY1KTtcbiAgY29uc3QgbmV4dFBvcCA9IE1hdGgucm91bmQoci5wb3B1bGF0aW9uTSAqICgxICsgcG9wR3Jvd3RoUmF0ZSkpO1xuXG4gIHJldHVybiB7XG4gICAgZ2RwUGVyQ2FwaXRhOiBuZXh0R2RwLFxuICAgIGxpZmVFeHBlY3RhbmN5OiBuZXh0TGlmZSxcbiAgICBleHRyZW1lUG92ZXJ0eTogbmV4dFBvdmVydHksXG4gICAgZ2lybHNTY2hvb2xpbmc6IG5leHRTY2hvb2wsXG4gICAgaW1tdW5pemF0aW9uOiBuZXh0SW1tLFxuICAgIG1pY3JvU29sYXI6IG5leHRTb2xhcixcbiAgICBtb2JpbGVCYW5raW5nOiBuZXh0QmFuayxcbiAgICBwb3B1bGF0aW9uTTogbmV4dFBvcCxcbiAgICBsZWFwZnJvZ1RyaWdnZXJlZCxcbiAgICBjb21wb3VuZGluZ1RyaWdnZXJlZCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFkanVzdEFsbG9jYXRpb24oXG4gIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsXG4gIHJlZ2lvbklkOiBSZWdpb25JZCxcbiAgbGV2ZXI6IExldmVySWQsXG4gIGRlbHRhOiBudW1iZXIsXG4pOiBib29sZWFuIHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLmFjdGl2ZUh1cmRsZSkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBjdXJyZW50ID0gc3RhdGUuYWxsb2NhdGlvbnNbcmVnaW9uSWRdW2xldmVyXTtcbiAgaWYgKGRlbHRhID4gMCkge1xuICAgIGlmIChzdGF0ZS5idWRnZXRSZW1haW5pbmcgPD0gMCB8fCBjdXJyZW50ID49IDUpIHJldHVybiBmYWxzZTtcbiAgICBzdGF0ZS5hbGxvY2F0aW9uc1tyZWdpb25JZF1bbGV2ZXJdID0gY3VycmVudCArIDE7XG4gICAgc3RhdGUuYnVkZ2V0UmVtYWluaW5nIC09IDE7XG4gICAgcmV0dXJuIHRydWU7XG4gIH0gZWxzZSBpZiAoZGVsdGEgPCAwKSB7XG4gICAgaWYgKGN1cnJlbnQgPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIHN0YXRlLmFsbG9jYXRpb25zW3JlZ2lvbklkXVtsZXZlcl0gPSBjdXJyZW50IC0gMTtcbiAgICBzdGF0ZS5idWRnZXRSZW1haW5pbmcgKz0gMTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuICByZXR1cm4gZmFsc2U7XG59XG5cbmZ1bmN0aW9uIHF1ZXVlRXhwbGFuYXRpb25PbmNlKFxuICBzdGF0ZTogU2ltdWxhdGlvblN0YXRlLFxuICBpZDogc3RyaW5nLFxuICBraWNrZXI6IHN0cmluZyxcbiAgdGl0bGU6IHN0cmluZyxcbiAgYm9keTogc3RyaW5nLFxuICBmYWN0OiBzdHJpbmcsXG4pOiB2b2lkIHtcbiAgaWYgKHN0YXRlLnNlZW5FeHBsYW5hdGlvbnMuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gIHN0YXRlLnNlZW5FeHBsYW5hdGlvbnMucHVzaChpZCk7XG4gIHN0YXRlLnBlbmRpbmdFeHBsYW5hdGlvbnMucHVzaCh7IGlkLCBraWNrZXIsIHRpdGxlLCBib2R5LCBmYWN0IH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYWR2YW5jZVNpbXVsYXRpb25UdXJuKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLmFjdGl2ZUh1cmRsZSkgcmV0dXJuO1xuXG4gIC8vIFVuc3BlbnQgY3JlZGl0cyByb2xsIGludG8gRW1lcmdlbmN5IFJlc2VydmUgKGNhcHBlZCBhdCAxMClcbiAgY29uc3QgYmFua2VkID0gc3RhdGUuYnVkZ2V0UmVtYWluaW5nO1xuICBzdGF0ZS5lbWVyZ2VuY3lSZXNlcnZlID0gTWF0aC5taW4oMTAsIHN0YXRlLmVtZXJnZW5jeVJlc2VydmUgKyBiYW5rZWQpO1xuXG4gIGNvbnN0IG5leHRZZWFyID0gc3RhdGUueWVhciArIDU7XG4gIGNvbnN0IGRlbHRhczogU2ltdWxhdGlvblN0YXRlWydsYXN0VHVybkRlbHRhcyddID0ge1xuICAgIHNzYTogeyBnZHBEZWx0YTogMCwgbGlmZURlbHRhOiAwLCBwb3ZlcnR5RGVsdGE6IDAsIGxlYXBmcm9nVHJpZ2dlcmVkOiBmYWxzZSwgY29tcG91bmRpbmdUcmlnZ2VyZWQ6IGZhbHNlIH0sXG4gICAgc2E6IHsgZ2RwRGVsdGE6IDAsIGxpZmVEZWx0YTogMCwgcG92ZXJ0eURlbHRhOiAwLCBsZWFwZnJvZ1RyaWdnZXJlZDogZmFsc2UsIGNvbXBvdW5kaW5nVHJpZ2dlcmVkOiBmYWxzZSB9LFxuICAgIGVhcDogeyBnZHBEZWx0YTogMCwgbGlmZURlbHRhOiAwLCBwb3ZlcnR5RGVsdGE6IDAsIGxlYXBmcm9nVHJpZ2dlcmVkOiBmYWxzZSwgY29tcG91bmRpbmdUcmlnZ2VyZWQ6IGZhbHNlIH0sXG4gICAgbGFjOiB7IGdkcERlbHRhOiAwLCBsaWZlRGVsdGE6IDAsIHBvdmVydHlEZWx0YTogMCwgbGVhcGZyb2dUcmlnZ2VyZWQ6IGZhbHNlLCBjb21wb3VuZGluZ1RyaWdnZXJlZDogZmFsc2UgfSxcbiAgICBtZW5hOiB7IGdkcERlbHRhOiAwLCBsaWZlRGVsdGE6IDAsIHBvdmVydHlEZWx0YTogMCwgbGVhcGZyb2dUcmlnZ2VyZWQ6IGZhbHNlLCBjb21wb3VuZGluZ1RyaWdnZXJlZDogZmFsc2UgfSxcbiAgfTtcblxuICBsZXQgYW55TGVhcGZyb2cgPSBmYWxzZTtcbiAgbGV0IGFueUNvbXBvdW5kaW5nID0gZmFsc2U7XG5cbiAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICBjb25zdCByID0gc3RhdGUucmVnaW9uc1tpZF07XG4gICAgY29uc3QgcHJvaiA9IHByb2plY3RSZWdpb25TdGVwKHIsIHN0YXRlLmFsbG9jYXRpb25zW2lkXSk7XG5cbiAgICBkZWx0YXNbaWRdID0ge1xuICAgICAgZ2RwRGVsdGE6IHByb2ouZ2RwUGVyQ2FwaXRhIC0gci5nZHBQZXJDYXBpdGEsXG4gICAgICBsaWZlRGVsdGE6ICsocHJvai5saWZlRXhwZWN0YW5jeSAtIHIubGlmZUV4cGVjdGFuY3kpLnRvRml4ZWQoMSksXG4gICAgICBwb3ZlcnR5RGVsdGE6ICsocHJvai5leHRyZW1lUG92ZXJ0eSAtIHIuZXh0cmVtZVBvdmVydHkpLnRvRml4ZWQoMSksXG4gICAgICBsZWFwZnJvZ1RyaWdnZXJlZDogcHJvai5sZWFwZnJvZ1RyaWdnZXJlZCxcbiAgICAgIGNvbXBvdW5kaW5nVHJpZ2dlcmVkOiBwcm9qLmNvbXBvdW5kaW5nVHJpZ2dlcmVkLFxuICAgIH07XG5cbiAgICBpZiAocHJvai5sZWFwZnJvZ1RyaWdnZXJlZCkgYW55TGVhcGZyb2cgPSB0cnVlO1xuICAgIGlmIChwcm9qLmNvbXBvdW5kaW5nVHJpZ2dlcmVkKSBhbnlDb21wb3VuZGluZyA9IHRydWU7XG5cbiAgICByLnllYXIgPSBuZXh0WWVhcjtcbiAgICByLmdkcFBlckNhcGl0YSA9IHByb2ouZ2RwUGVyQ2FwaXRhO1xuICAgIHIubGlmZUV4cGVjdGFuY3kgPSBwcm9qLmxpZmVFeHBlY3RhbmN5O1xuICAgIHIuZXh0cmVtZVBvdmVydHkgPSBwcm9qLmV4dHJlbWVQb3ZlcnR5O1xuICAgIHIuZ2lybHNTY2hvb2xpbmcgPSBwcm9qLmdpcmxzU2Nob29saW5nO1xuICAgIHIuaW1tdW5pemF0aW9uID0gcHJvai5pbW11bml6YXRpb247XG4gICAgci5taWNyb1NvbGFyID0gcHJvai5taWNyb1NvbGFyO1xuICAgIHIubW9iaWxlQmFua2luZyA9IHByb2oubW9iaWxlQmFua2luZztcbiAgICByLnBvcHVsYXRpb25NID0gcHJvai5wb3B1bGF0aW9uTTtcbiAgICBpZiAocHJvai5sZWFwZnJvZ1RyaWdnZXJlZCkgci5sZWFwZnJvZ2dlZCA9IHRydWU7XG4gICAgaWYgKHByb2ouY29tcG91bmRpbmdUcmlnZ2VyZWQpIHIuY29tcG91bmRpbmdBY3RpdmUgPSB0cnVlO1xuXG4gICAgci5oaXN0b3J5LnB1c2goe1xuICAgICAgeWVhcjogbmV4dFllYXIsXG4gICAgICBnZHBQZXJDYXBpdGE6IHIuZ2RwUGVyQ2FwaXRhLFxuICAgICAgbGlmZUV4cGVjdGFuY3k6IHIubGlmZUV4cGVjdGFuY3ksXG4gICAgICBleHRyZW1lUG92ZXJ0eTogci5leHRyZW1lUG92ZXJ0eSxcbiAgICAgIGdpcmxzU2Nob29saW5nOiByLmdpcmxzU2Nob29saW5nLFxuICAgICAgaW1tdW5pemF0aW9uOiByLmltbXVuaXphdGlvbixcbiAgICAgIG1pY3JvU29sYXI6IHIubWljcm9Tb2xhcixcbiAgICAgIG1vYmlsZUJhbmtpbmc6IHIubW9iaWxlQmFua2luZyxcbiAgICB9KTtcbiAgfVxuXG4gIHN0YXRlLmxhc3RUdXJuRGVsdGFzID0gZGVsdGFzO1xuICBzdGF0ZS55ZWFyID0gbmV4dFllYXI7XG4gIHN0YXRlLnR1cm4gKz0gMTtcblxuICAvLyBBd2FyZCB0dXJuIHNjb3JlIGJhc2VkIG9uIGdsb2JhbCBpbXByb3ZlbWVudHNcbiAgY29uc3QgZ2xvYmFsID0gY29tcHV0ZUdsb2JhbE1ldHJpY3Moc3RhdGUucmVnaW9ucyk7XG4gIGNvbnN0IHBvdmVydHlQcm9ncmVzcyA9IE1hdGgubWF4KDAsIDM4IC0gZ2xvYmFsLmV4dHJlbWVQb3ZlcnR5KTtcbiAgY29uc3QgbGlmZVByb2dyZXNzID0gTWF0aC5tYXgoMCwgZ2xvYmFsLmxpZmVFeHBlY3RhbmN5IC0gNjIpO1xuICBjb25zdCBzY2hvb2xQcm9ncmVzcyA9IE1hdGgubWF4KDAsIGdsb2JhbC5naXJsc1NjaG9vbGluZyAtIDYyKTtcbiAgc3RhdGUuc2NvcmUgPSBNYXRoLnJvdW5kKFxuICAgIHBvdmVydHlQcm9ncmVzcyAqIDE2ICtcbiAgICAgIGxpZmVQcm9ncmVzcyAqIDIyICtcbiAgICAgIHNjaG9vbFByb2dyZXNzICogOCArXG4gICAgICBzdGF0ZS5jcmlzZXNXZWF0aGVyZWQgKiA1MCxcbiAgKTtcblxuICAvLyBSZXNldCBhbGxvY2F0aW9ucyBmb3IgdGhlIG5leHQgdHVybiAmIGdyb3cgYnVkZ2V0IHNsaWdodGx5IGFzIHdvcmxkIGRldmVsb3BzXG4gIHN0YXRlLmFsbG9jYXRpb25zID0gY3JlYXRlRW1wdHlBbGxvY2F0aW9ucygpO1xuICBjb25zdCBwcm9zcGVyaXR5RGl2aWRlbmQgPSBnbG9iYWwuZ2RwUGVyQ2FwaXRhID4gNTUwMCA/IDIgOiBnbG9iYWwuZ2RwUGVyQ2FwaXRhID4gMzUwMCA/IDEgOiAwO1xuICBzdGF0ZS5idWRnZXQgPSAxMiArIHByb3NwZXJpdHlEaXZpZGVuZDtcbiAgc3RhdGUuYnVkZ2V0UmVtYWluaW5nID0gc3RhdGUuYnVkZ2V0O1xuXG4gIC8vIEVkdWNhdGlvbmFsIHBvcC11cCB0cmlnZ2VycyBmb3IgbmV3bHkgZGlzY292ZXJlZCBzeXN0ZW1zXG4gIGlmIChhbnlMZWFwZnJvZykge1xuICAgIHF1ZXVlRXhwbGFuYXRpb25PbmNlKFxuICAgICAgc3RhdGUsXG4gICAgICAnbGVhcGZyb2cnLFxuICAgICAgJ05ldyBDb25jZXB0IFVubG9ja2VkIScsXG4gICAgICAnXHUyNkExIE1pY3JvLVNvbGFyICYgTW9iaWxlIExlYXBmcm9nZ2luZycsXG4gICAgICAnQSByZWdpb24ganVzdCBjcm9zc2VkIDM1JSBNaWNyby1Tb2xhciAmIE1vYmlsZSBCYW5raW5nISBJbnN0ZWFkIG9mIHdhaXRpbmcgZGVjYWRlcyBmb3IgZXhwZW5zaXZlIHBvd2VyIGxpbmVzIGFuZCBicmljay1hbmQtbW9ydGFyIGJhbmtzLCBjb21tdW5pdGllcyBhcmUgXCJsZWFwZnJvZ2dpbmdcIiBzdHJhaWdodCB0byByb29mdG9wIHNvbGFyIHBhbmVscyBhbmQgcGhvbmUgYmFua2luZy4nLFxuICAgICAgJ1JlYWwtV29ybGQgRmFjdDogSnVzdCBsaWtlIG1hbnkgcmVnaW9ucyBza2lwcGVkIGxhbmRsaW5lIHBob25lcyBhbmQgd2VudCBzdHJhaWdodCB0byBzbWFydHBob25lcywgY2xlYW4gbWljcm8tc29sYXIgaXMgbGlnaHRpbmcgdXAgcnVyYWwgaG9tZXMgYW5kIGNsaW5pY3MgZmFzdGVyIHRoYW4gZXZlciBiZWZvcmUuJyxcbiAgICApO1xuICB9XG5cbiAgaWYgKGFueUNvbXBvdW5kaW5nKSB7XG4gICAgcXVldWVFeHBsYW5hdGlvbk9uY2UoXG4gICAgICBzdGF0ZSxcbiAgICAgICdjb21wb3VuZGluZycsXG4gICAgICAnTmV3IENvbmNlcHQgVW5sb2NrZWQhJyxcbiAgICAgICdcdUQ4M0NcdURGOTMgQ29tcG91bmRpbmcgUHJvZ3Jlc3MgZnJvbSBHaXJsc1x1MjAxOSBTY2hvb2xpbmcnLFxuICAgICAgJ0EgcmVnaW9uIHJlYWNoZWQgNzUlIEdpcmxzXHUyMDE5IFNjaG9vbGluZyEgRWR1Y2F0ZWQgZ2lybHMgZWFybiBoaWdoZXIgaW5jb21lcywgc3RhcnQgYnVzaW5lc3NlcywgYW5kIHJhaXNlIGhlYWx0aGllciBjaGlsZHJlblx1MjAxNHNvIGV2ZXJ5IGZ1dHVyZSA1LXllYXIgdHVybiBub3cgZ3Jvd3MgZmFzdGVyIGF1dG9tYXRpY2FsbHkhJyxcbiAgICAgICdSZWFsLVdvcmxkIEZhY3Q6IEVjb25vbWlzdHMgY2FsbCBnaXJsc1x1MjAxOSBlZHVjYXRpb24gb25lIG9mIHRoZSBoaWdoZXN0LXJldHVybiBpbnZlc3RtZW50cyBvbiBFYXJ0aCBiZWNhdXNlIGl0cyBiZW5lZml0cyBtdWx0aXBseSBhY3Jvc3MgZ2VuZXJhdGlvbnMuJyxcbiAgICApO1xuICB9XG5cbiAgLy8gVW5sb2NrIHJlYWxpc3RpYyBzdHJhdGVnaXN0IHRvb2xzIGF0IG1pbGVzdG9uZXNcbiAgaWYgKHN0YXRlLnR1cm4gPT09IDIgJiYgIXN0YXRlLnRvb2xzLnJlc2VydmVHYXVnZSkge1xuICAgIHN0YXRlLnRvb2xzLnJlc2VydmVHYXVnZSA9IHRydWU7XG4gICAgcXVldWVFeHBsYW5hdGlvbk9uY2UoXG4gICAgICBzdGF0ZSxcbiAgICAgICd0b29sX3Jlc2VydmUnLFxuICAgICAgJ1N0cmF0ZWdpc3QgVG9vbCBVbmxvY2tlZCBcdTIwMjIgVHVybiAyJyxcbiAgICAgICdcdUQ4M0RcdURFRTFcdUZFMEYgRW1lcmdlbmN5IFJlc2VydmUgUGxhbm5lcicsXG4gICAgICAnUmVhbCBkZXZlbG9wbWVudCBzdHJhdGVnaXN0cyBhbHdheXMga2VlcCBhbiBFbWVyZ2VuY3kgUmVzZXJ2ZSByZWFkeSBmb3IgZHJvdWdodHMsIG91dGJyZWFrcywgb3IgcHJpY2Ugc3Bpa2VzLiBVbnNwZW50IGNyZWRpdHMgYXV0b21hdGljYWxseSByb2xsIGludG8geW91ciBSZXNlcnZlIGVhY2ggdHVybiEnLFxuICAgICAgJ1BybyBUaXA6IEtlZXBpbmcgYXQgbGVhc3QgMlx1MjAxMzMgUmVzZXJ2ZSBjcmVkaXRzIGxldHMgeW91IHNoaWVsZCBhIHJlZ2lvbiBpbnN0YW50bHkgd2hlbiBhIHN1ZGRlbiBodXJkbGUgc3RyaWtlcy4nLFxuICAgICk7XG4gIH1cblxuICBpZiAoc3RhdGUudHVybiA9PT0gMyAmJiAhc3RhdGUudG9vbHMudHJlbmRGb3JlY2FzdGVyKSB7XG4gICAgc3RhdGUudG9vbHMudHJlbmRGb3JlY2FzdGVyID0gdHJ1ZTtcbiAgICBzdGF0ZS50b29scy50cmVuZEZvcmVjYXN0ZXJPbiA9IHRydWU7XG4gICAgcXVldWVFeHBsYW5hdGlvbk9uY2UoXG4gICAgICBzdGF0ZSxcbiAgICAgICd0b29sX2ZvcmVjYXN0ZXInLFxuICAgICAgJ1N0cmF0ZWdpc3QgVG9vbCBVbmxvY2tlZCBcdTIwMjIgVHVybiAzJyxcbiAgICAgICdcdUQ4M0RcdURDQzggVHJlbmQgRm9yZWNhc3RlciBBY3RpdmF0ZWQhJyxcbiAgICAgICdZb3UgdW5sb2NrZWQgdGhlIFRyZW5kIEZvcmVjYXN0ZXIhIERvdHRlZCBncmVlbiBhcnJvd3Mgb24gdGhlIEJ1YmJsZSBDaGFydCBub3cgcHJldmlldyB3aGVyZSBlYWNoIHJlZ2lvbiB3aWxsIG1vdmUgbmV4dCB0dXJuIGJhc2VkIG9uIHlvdXIgY3VycmVudCBidWRnZXQgY2hvaWNlcy4nLFxuICAgICAgJ1JlYWwtV29ybGQgV29ya2Zsb3c6IERhdGEgc2NpZW50aXN0cyBhdCB0aGUgVU4gYW5kIFdvcmxkIEJhbmsgcnVuIFwid2hhdC1pZlwiIHByb2plY3Rpb25zIGJlZm9yZSBjb21taXR0aW5nIGJpbGxpb25zIGluIGFpZC4nLFxuICAgICk7XG4gIH1cblxuICBpZiAoc3RhdGUudHVybiA9PT0gNSAmJiAhc3RhdGUudG9vbHMuY29zdEVmZmVjdGl2ZW5lc3MpIHtcbiAgICBzdGF0ZS50b29scy5jb3N0RWZmZWN0aXZlbmVzcyA9IHRydWU7XG4gICAgc3RhdGUudG9vbHMuY29zdEVmZmVjdGl2ZW5lc3NPbiA9IHRydWU7XG4gICAgcXVldWVFeHBsYW5hdGlvbk9uY2UoXG4gICAgICBzdGF0ZSxcbiAgICAgICd0b29sX3JvaScsXG4gICAgICAnU3RyYXRlZ2lzdCBUb29sIFVubG9ja2VkIFx1MjAyMiBUdXJuIDUnLFxuICAgICAgJ1x1MjYwNSBDb3N0LUVmZmVjdGl2ZW5lc3MgKFJPSSkgVmlldyEnLFxuICAgICAgJ1lvdSB1bmxvY2tlZCBDb3N0LUVmZmVjdGl2ZW5lc3MgYmFkZ2VzISBFYWNoIGludmVzdG1lbnQgbGV2ZXIgbm93IHNob3dzIHdoZXRoZXIgeW91ciBjcmVkaXRzIHdpbGwgaGF2ZSBIaWdoIFJPSSAoXHUyNjA1KSwgU29saWQgUk9JIChcdTI1QzYpLCBvciBTdGVhZHkgaW1wYWN0IGluIHRoYXQgcmVnaW9uLicsXG4gICAgICAnUmVhbC1Xb3JsZCBXb3JrZmxvdzogT3JnYW5pemF0aW9ucyBsaWtlIEdpdmVXZWxsIGFuZCB0aGUgV29ybGQgQmFuayBtZWFzdXJlIGltcGFjdC1wZXItZG9sbGFyIHRvIGhlbHAgdGhlIG1vc3QgcGVvcGxlIHdpdGggZXZlcnkgYnVkZ2V0LicsXG4gICAgKTtcbiAgfVxuXG4gIC8vIENoZWNrIGlmIHNpbXVsYXRpb24gcmVhY2hlZCAyMDMwIChhZnRlciA4IHR1cm5zOiAxOTkwLT4yMDMwKVxuICBpZiAoc3RhdGUueWVhciA+PSAyMDMwKSB7XG4gICAgc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBzdGF0ZS53b24gPVxuICAgICAgZ2xvYmFsLmV4dHJlbWVQb3ZlcnR5IDw9IENPTlZFUkdFTkNFX1RBUkdFVFMuZXh0cmVtZVBvdmVydHlNYXggJiZcbiAgICAgIGdsb2JhbC5saWZlRXhwZWN0YW5jeSA+PSBDT05WRVJHRU5DRV9UQVJHRVRTLmxpZmVFeHBlY3RhbmN5TWluICYmXG4gICAgICBnbG9iYWwuZ2lybHNTY2hvb2xpbmcgPj0gQ09OVkVSR0VOQ0VfVEFSR0VUUy5naXJsc1NjaG9vbGluZ01pbjtcbiAgICBpZiAoc3RhdGUud29uKSBzdGF0ZS5zY29yZSArPSAxNTA7XG4gICAgc3RhdGUuaGlnaFNjb3JlID0gTWF0aC5tYXgoc3RhdGUuaGlnaFNjb3JlLCBzdGF0ZS5zY29yZSk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gVHJpZ2dlciBhIHJlZ2lvbmFsL2dsb2JhbCBodXJkbGUgb24gVHVybnMgMiwgNCwgNiwgN1xuICBpZiAoWzIsIDQsIDYsIDddLmluY2x1ZGVzKHN0YXRlLnR1cm4pKSB7XG4gICAgY29uc3QgaHVyZGxlSWR4ID0gWzIsIDQsIDYsIDddLmluZGV4T2Yoc3RhdGUudHVybik7XG4gICAgc3RhdGUuYWN0aXZlSHVyZGxlID0gYnVpbGRIdXJkbGVFdmVudChodXJkbGVJZHgsIHN0YXRlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY2FuVXNlSHVyZGxlQ2hvaWNlKFxuICBzdGF0ZTogU2ltdWxhdGlvblN0YXRlLFxuICB0YXJnZXRSZWdpb25JZDogUmVnaW9uSWQsXG4gIGNob2ljZTogeyByZXNlcnZlQ29zdDogbnVtYmVyOyByZXF1aXJlc0xldmVyPzogeyBsZXZlcjogTGV2ZXJJZDsgbWluUGN0OiBudW1iZXIgfSB9LFxuKTogYm9vbGVhbiB7XG4gIGlmIChjaG9pY2UucmVzZXJ2ZUNvc3QgPiBzdGF0ZS5lbWVyZ2VuY3lSZXNlcnZlKSByZXR1cm4gZmFsc2U7XG4gIGlmIChjaG9pY2UucmVxdWlyZXNMZXZlcikge1xuICAgIGNvbnN0IHIgPSBzdGF0ZS5yZWdpb25zW3RhcmdldFJlZ2lvbklkXTtcbiAgICBjb25zdCB2YWwgPVxuICAgICAgY2hvaWNlLnJlcXVpcmVzTGV2ZXIubGV2ZXIgPT09ICdzY2hvb2xpbmcnXG4gICAgICAgID8gci5naXJsc1NjaG9vbGluZ1xuICAgICAgICA6IGNob2ljZS5yZXF1aXJlc0xldmVyLmxldmVyID09PSAnaGVhbHRoJ1xuICAgICAgICAgID8gci5pbW11bml6YXRpb25cbiAgICAgICAgICA6IHIubWljcm9Tb2xhcjtcbiAgICBpZiAodmFsIDwgY2hvaWNlLnJlcXVpcmVzTGV2ZXIubWluUGN0KSByZXR1cm4gZmFsc2U7XG4gIH1cbiAgcmV0dXJuIHRydWU7XG59XG4iLCAiaW1wb3J0IHsgQ09OVkVSR0VOQ0VfVEFSR0VUUywgUkVHSU9OX09SREVSIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IHByb2plY3RSZWdpb25TdGVwIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IFJlZ2lvbklkLCBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIEJ1YmJsZVZpc3VhbCB7XG4gIGlkOiBSZWdpb25JZDtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgZ2RwOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgcHJldlg6IG51bWJlcjtcbiAgcHJldlk6IG51bWJlcjtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ0NhbGxvdXQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdGV4dDogc3RyaW5nO1xuICBjb2xvcjogc3RyaW5nO1xuICBhZ2U6IG51bWJlcjtcbiAgbWF4QWdlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgR3Jvd3RoQmVhbSB7XG4gIHgwOiBudW1iZXI7XG4gIHkwOiBudW1iZXI7XG4gIHgxOiBudW1iZXI7XG4gIHkxOiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbn1cblxuLy8gU3R5bGl6ZWQgS3Vyemdlc2FndCBnZW9tZXRyaWMgY29udGluZW50IHNpbGhvdWV0dGVzIChub3JtYWxpemVkIDAuLjEpXG5jb25zdCBDT05USU5FTlRfUE9MWUdPTlM6IEFycmF5PEFycmF5PFtudW1iZXIsIG51bWJlcl0+PiA9IFtcbiAgLy8gTm9ydGggQW1lcmljYVxuICBbWzAuMDcsIDAuMjJdLCBbMC4xNiwgMC4xNF0sIFswLjI4LCAwLjE2XSwgWzAuMzEsIDAuMjRdLCBbMC4yNiwgMC4zNF0sIFswLjIxLCAwLjQyXSwgWzAuMTcsIDAuNDRdLCBbMC4xMywgMC4zNl0sIFswLjA4LCAwLjMwXV0sXG4gIC8vIFNvdXRoIEFtZXJpY2FcbiAgW1swLjIyLCAwLjQ2XSwgWzAuMzAsIDAuNDhdLCBbMC4zNSwgMC41OF0sIFswLjMxLCAwLjcyXSwgWzAuMjYsIDAuODRdLCBbMC4yMywgMC43OV0sIFswLjIxLCAwLjYyXSwgWzAuMjAsIDAuNTJdXSxcbiAgLy8gRXVyb3BlXG4gIFtbMC40NCwgMC4yMF0sIFswLjUxLCAwLjE0XSwgWzAuNTgsIDAuMTddLCBbMC41NywgMC4yNl0sIFswLjUxLCAwLjMwXSwgWzAuNDQsIDAuMjldLCBbMC40MiwgMC4yNF1dLFxuICAvLyBBZnJpY2FcbiAgW1swLjQ0LCAwLjMzXSwgWzAuNTQsIDAuMzNdLCBbMC42MCwgMC40Ml0sIFswLjYyLCAwLjUyXSwgWzAuNTYsIDAuNjhdLCBbMC41MSwgMC43NV0sIFswLjQ4LCAwLjY3XSwgWzAuNDUsIDAuNTRdLCBbMC40MiwgMC40NF1dLFxuICAvLyBNaWRkbGUgRWFzdCAmIEFzaWFcbiAgW1swLjU2LCAwLjIyXSwgWzAuNjgsIDAuMTZdLCBbMC44MywgMC4xOF0sIFswLjkwLCAwLjI3XSwgWzAuODcsIDAuMzldLCBbMC44MiwgMC40OV0sIFswLjc1LCAwLjQ4XSwgWzAuNzAsIDAuNTVdLCBbMC42NSwgMC40Nl0sIFswLjU5LCAwLjQxXSwgWzAuNTYsIDAuMzJdXSxcbiAgLy8gQXVzdHJhbGlhICYgUGFjaWZpY1xuICBbWzAuNzgsIDAuNjJdLCBbMC44NywgMC42MF0sIFswLjkyLCAwLjY4XSwgWzAuODksIDAuNzddLCBbMC44MCwgMC43Nl0sIFswLjc2LCAwLjY5XV0sXG5dO1xuXG5jb25zdCBHRFBfTUlOID0gODAwO1xuY29uc3QgR0RQX01BWCA9IDQ1MDAwO1xuY29uc3QgTElGRV9NSU4gPSA0NTtcbmNvbnN0IExJRkVfTUFYID0gODY7XG5cbmV4cG9ydCBjbGFzcyBDaGFydFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDgwMDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA1MDA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICAvLyBUcmFuc2l0aW9uIHN0YXRlIHdoZW4gYSA1LXllYXIgdHVybiBhZHZhbmNlc1xuICBwcml2YXRlIGFuaW1Qcm9ncmVzcyA9IDE7XG4gIHByaXZhdGUgYW5pbUR1cmF0aW9uID0gMS4yNTtcbiAgcHJpdmF0ZSBwcmV2UG9zaXRpb25zOiBSZWNvcmQ8UmVnaW9uSWQsIHsgZ2RwOiBudW1iZXI7IGxpZmU6IG51bWJlciB9PiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWRSZWdpb25JZDogUmVnaW9uSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjdXJyZW50QnViYmxlczogQnViYmxlVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGdyb3d0aEJlYW1zOiBHcm93dGhCZWFtW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMuYmdJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1nLnNyYyA9ICdhc3NldHMvYmdfY29udmVyZ2VuY2UucG5nJztcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDI2MCwgTWF0aC5mbG9vcihyZWN0LndpZHRoKSk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgxODAsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQpKTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBzZXRIb3ZlcmVkUmVnaW9uKGlkOiBSZWdpb25JZCB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmhvdmVyZWRSZWdpb25JZCA9IGlkO1xuICB9XG5cbiAgdHJpZ2dlclR1cm5UcmFuc2l0aW9uKFxuICAgIHByZXZTbmFwc2hvdHM6IFJlY29yZDxSZWdpb25JZCwgeyBnZHA6IG51bWJlcjsgbGlmZTogbnVtYmVyIH0+LFxuICAgIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsXG4gICk6IHZvaWQge1xuICAgIHRoaXMucHJldlBvc2l0aW9ucyA9IHByZXZTbmFwc2hvdHM7XG4gICAgdGhpcy5hbmltUHJvZ3Jlc3MgPSAwO1xuXG4gICAgLy8gU3Bhd24gZ2xvd2luZyBncmVlbiBncm93dGggYmVhbXMsIHNwYXJrbGVzLCBhbmQgZmxvYXRpbmcgY2FsbG91dHNcbiAgICBjb25zdCBwbG90ID0gdGhpcy5nZXRQbG90UmVjdCgpO1xuICAgIGZvciAoY29uc3QgaWQgb2YgUkVHSU9OX09SREVSKSB7XG4gICAgICBjb25zdCByID0gc3RhdGUucmVnaW9uc1tpZF07XG4gICAgICBjb25zdCBwcmV2ID0gcHJldlNuYXBzaG90c1tpZF07XG4gICAgICBjb25zdCBkZWx0YSA9IHN0YXRlLmxhc3RUdXJuRGVsdGFzPy5baWRdO1xuXG4gICAgICBjb25zdCBwMCA9XG4gICAgICAgIHN0YXRlLnZpZXdNb2RlID09PSAnY2hhcnQnXG4gICAgICAgICAgPyB7IHg6IHRoaXMuZ2RwVG9YKHByZXYuZ2RwLCBwbG90KSwgeTogdGhpcy5saWZlVG9ZKHByZXYubGlmZSwgcGxvdCkgfVxuICAgICAgICAgIDogeyB4OiB0aGlzLm1hcFRvWChyLm1hcFgpLCB5OiB0aGlzLm1hcFRvWShyLm1hcFkpIH07XG4gICAgICBjb25zdCBwMSA9XG4gICAgICAgIHN0YXRlLnZpZXdNb2RlID09PSAnY2hhcnQnXG4gICAgICAgICAgPyB7IHg6IHRoaXMuZ2RwVG9YKHIuZ2RwUGVyQ2FwaXRhLCBwbG90KSwgeTogdGhpcy5saWZlVG9ZKHIubGlmZUV4cGVjdGFuY3ksIHBsb3QpIH1cbiAgICAgICAgICA6IHsgeDogdGhpcy5tYXBUb1goci5tYXBYKSwgeTogdGhpcy5tYXBUb1koci5tYXBZKSAtIDI0IH07XG5cbiAgICAgIHRoaXMuZ3Jvd3RoQmVhbXMucHVzaCh7XG4gICAgICAgIHgwOiBwMC54LFxuICAgICAgICB5MDogcDAueSxcbiAgICAgICAgeDE6IHAxLngsXG4gICAgICAgIHkxOiBwMS55LFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIG1heEFnZTogMi4xLFxuICAgICAgfSk7XG5cbiAgICAgIC8vIFNwYXduIGVtZXJhbGQgdXB3YXJkIHBhcnRpY2xlc1xuICAgICAgY29uc3Qgc3BhcmtDb3VudCA9IGRlbHRhICYmIChkZWx0YS5sZWFwZnJvZ1RyaWdnZXJlZCB8fCBkZWx0YS5jb21wb3VuZGluZ1RyaWdnZXJlZCkgPyAxNCA6IDc7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwYXJrQ291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCBhbmdsZSA9IC1NYXRoLlBJIC8gMiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEuNDtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAzMiArIE1hdGgucmFuZG9tKCkgKiA1NTtcbiAgICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgICAgeDogcDEueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2LFxuICAgICAgICAgIHk6IHAxLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNixcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjgsXG4gICAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gJyMzOGJkZjgnIDogJyMyZWU4OWEnLFxuICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICBtYXhBZ2U6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICBpZiAoZGVsdGEpIHtcbiAgICAgICAgaWYgKGRlbHRhLmxlYXBmcm9nVHJpZ2dlcmVkKSB7XG4gICAgICAgICAgdGhpcy5jYWxsb3V0cy5wdXNoKHtcbiAgICAgICAgICAgIHg6IHAxLngsXG4gICAgICAgICAgICB5OiBwMS55IC0gMjYsXG4gICAgICAgICAgICB2eTogLTI2LFxuICAgICAgICAgICAgdGV4dDogJ1x1MjZBMSBMRUFQRlJPRyEnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICAgIG1heEFnZTogMi4yLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2UgaWYgKGRlbHRhLmNvbXBvdW5kaW5nVHJpZ2dlcmVkKSB7XG4gICAgICAgICAgdGhpcy5jYWxsb3V0cy5wdXNoKHtcbiAgICAgICAgICAgIHg6IHAxLngsXG4gICAgICAgICAgICB5OiBwMS55IC0gMjYsXG4gICAgICAgICAgICB2eTogLTI2LFxuICAgICAgICAgICAgdGV4dDogJ1x1RDgzQ1x1REY5MyBDT01QT1VORElORyEnLFxuICAgICAgICAgICAgY29sb3I6ICcjYTc4YmZhJyxcbiAgICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICAgIG1heEFnZTogMi4yLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2UgaWYgKGRlbHRhLmxpZmVEZWx0YSA+PSAxLjIgfHwgZGVsdGEucG92ZXJ0eURlbHRhIDw9IC0zKSB7XG4gICAgICAgICAgY29uc3QgbGFiZWwgPVxuICAgICAgICAgICAgZGVsdGEucG92ZXJ0eURlbHRhIDw9IC0zXG4gICAgICAgICAgICAgID8gYCR7ZGVsdGEucG92ZXJ0eURlbHRhLnRvRml4ZWQoMSl9JSBwb3ZlcnR5YFxuICAgICAgICAgICAgICA6IGArJHtkZWx0YS5saWZlRGVsdGEudG9GaXhlZCgxKX15IGxpZmVgO1xuICAgICAgICAgIHRoaXMuY2FsbG91dHMucHVzaCh7XG4gICAgICAgICAgICB4OiBwMS54LFxuICAgICAgICAgICAgeTogcDEueSAtIDIyLFxuICAgICAgICAgICAgdnk6IC0yMixcbiAgICAgICAgICAgIHRleHQ6IGxhYmVsLFxuICAgICAgICAgICAgY29sb3I6ICcjMmVlODlhJyxcbiAgICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICAgIG1heEFnZTogMS44LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgaWYgKHRoaXMuYW5pbVByb2dyZXNzIDwgMSkge1xuICAgICAgdGhpcy5hbmltUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLmFuaW1Qcm9ncmVzcyArIGR0IC8gdGhpcy5hbmltRHVyYXRpb24pO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmdyb3d0aEJlYW1zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLmdyb3d0aEJlYW1zW2ldLmFnZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLmdyb3d0aEJlYW1zW2ldLmFnZSA+PSB0aGlzLmdyb3d0aEJlYW1zW2ldLm1heEFnZSkge1xuICAgICAgICB0aGlzLmdyb3d0aEJlYW1zLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHAuYWdlICs9IGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ5IC09IDEyICogZHQ7IC8vIGJ1b3lhbnQgdXB3YXJkIGRyaWZ0XG4gICAgICBpZiAocC5hZ2UgPj0gcC5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMuYWdlICs9IGR0O1xuICAgICAgYy55ICs9IGMudnkgKiBkdDtcbiAgICAgIGlmIChjLmFnZSA+PSBjLm1heEFnZSkge1xuICAgICAgICB0aGlzLmNhbGxvdXRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBoaXRUZXN0KGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogUmVnaW9uSWQgfCBudWxsIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeCA9IGNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3QgeSA9IGNsaWVudFkgLSByZWN0LnRvcDtcblxuICAgIC8vIENoZWNrIGNsb3Nlc3QgYnViYmxlIHdpdGhpbiBnZW5lcm91cyB0b3VjaCByYWRpdXNcbiAgICBsZXQgYmVzdDogUmVnaW9uSWQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5jdXJyZW50QnViYmxlcykge1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoeCAtIGIueCwgeSAtIGIueSk7XG4gICAgICBjb25zdCBoaXRSID0gTWF0aC5tYXgoYi5yICsgMTAsIDI2KTtcbiAgICAgIGlmIChkIDw9IGhpdFIgJiYgZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3QgPSBiLmlkO1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQbG90UmVjdCgpIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy53aWR0aCA8IDUyMCB8fCB0aGlzLmhlaWdodCA8IDMyMDtcbiAgICBjb25zdCBsZWZ0ID0gY29tcGFjdCA/IDQ4IDogNjY7XG4gICAgY29uc3QgcmlnaHQgPSBjb21wYWN0ID8gMTggOiAzMDtcbiAgICBjb25zdCB0b3AgPSBjb21wYWN0ID8gNTQgOiA2MjtcbiAgICBjb25zdCBib3R0b20gPSBjb21wYWN0ID8gNDIgOiA1NjtcbiAgICByZXR1cm4ge1xuICAgICAgbGVmdCxcbiAgICAgIHRvcCxcbiAgICAgIHJpZ2h0OiB0aGlzLndpZHRoIC0gcmlnaHQsXG4gICAgICBib3R0b206IHRoaXMuaGVpZ2h0IC0gYm90dG9tLFxuICAgICAgdzogTWF0aC5tYXgoMTAwLCB0aGlzLndpZHRoIC0gbGVmdCAtIHJpZ2h0KSxcbiAgICAgIGg6IE1hdGgubWF4KDgwLCB0aGlzLmhlaWdodCAtIHRvcCAtIGJvdHRvbSksXG4gICAgICBjb21wYWN0LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdkcFRvWChnZHA6IG51bWJlciwgcGxvdDogUmV0dXJuVHlwZTxDaGFydFJlbmRlcmVyWydnZXRQbG90UmVjdCddPik6IG51bWJlciB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KEdEUF9NSU4sIE1hdGgubWluKEdEUF9NQVgsIGdkcCkpO1xuICAgIGNvbnN0IG5vcm0gPVxuICAgICAgKE1hdGgubG9nKGNsYW1wZWQpIC0gTWF0aC5sb2coR0RQX01JTikpIC9cbiAgICAgIChNYXRoLmxvZyhHRFBfTUFYKSAtIE1hdGgubG9nKEdEUF9NSU4pKTtcbiAgICByZXR1cm4gcGxvdC5sZWZ0ICsgbm9ybSAqIHBsb3QudztcbiAgfVxuXG4gIHByaXZhdGUgbGlmZVRvWShsaWZlOiBudW1iZXIsIHBsb3Q6IFJldHVyblR5cGU8Q2hhcnRSZW5kZXJlclsnZ2V0UGxvdFJlY3QnXT4pOiBudW1iZXIge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChMSUZFX01JTiwgTWF0aC5taW4oTElGRV9NQVgsIGxpZmUpKTtcbiAgICBjb25zdCBub3JtID0gKGNsYW1wZWQgLSBMSUZFX01JTikgLyAoTElGRV9NQVggLSBMSUZFX01JTik7XG4gICAgcmV0dXJuIHBsb3QuYm90dG9tIC0gbm9ybSAqIHBsb3QuaDtcbiAgfVxuXG4gIHByaXZhdGUgbWFwVG9YKG54OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgyMCwgdGhpcy53aWR0aCAqIDAuMDUpO1xuICAgIHJldHVybiBwYWRYICsgbnggKiAodGhpcy53aWR0aCAtIHBhZFggKiAyKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFwVG9ZKG55OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHRvcCA9IDU2O1xuICAgIGNvbnN0IGJvdHRvbSA9IDI0O1xuICAgIHJldHVybiB0b3AgKyBueSAqICh0aGlzLmhlaWdodCAtIHRvcCAtIGJvdHRvbSk7XG4gIH1cblxuICBwcml2YXRlIHBvcFRvUmFkaXVzKHBvcE06IG51bWJlciwgY29tcGFjdDogYm9vbGVhbik6IG51bWJlciB7XG4gICAgY29uc3QgYmFzZSA9IE1hdGguc3FydChwb3BNKSAqIChjb21wYWN0ID8gMC42MiA6IDAuOTIpO1xuICAgIHJldHVybiBNYXRoLm1heChjb21wYWN0ID8gMTMgOiAxNywgTWF0aC5taW4oY29tcGFjdCA/IDMwIDogNDQsIGJhc2UpKTtcbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIDEuIERlZXAgS3Vyemdlc2FndCBiYWNrZHJvcFxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC41MixcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC40OCxcbiAgICAgIDIwLFxuICAgICAgdGhpcy53aWR0aCAqIDAuNTIsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNDgsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjc4LFxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxMzIzNDQnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzBhMTIyNCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ1JlYWR5KSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC4yNDtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodGhpcy53aWR0aCAvIHRoaXMuYmdJbWcud2lkdGgsIHRoaXMuaGVpZ2h0IC8gdGhpcy5iZ0ltZy5oZWlnaHQpO1xuICAgICAgY29uc3QgZHcgPSB0aGlzLmJnSW1nLndpZHRoICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IHRoaXMuYmdJbWcuaGVpZ2h0ICogc2NhbGU7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWcsICh0aGlzLndpZHRoIC0gZHcpIC8gMiwgKHRoaXMuaGVpZ2h0IC0gZGgpIC8gMiwgZHcsIGRoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgaWYgKHN0YXRlLnZpZXdNb2RlID09PSAnY2hhcnQnKSB7XG4gICAgICB0aGlzLnJlbmRlckJ1YmJsZUNoYXJ0KGN0eCwgc3RhdGUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlcldvcmxkTWFwKGN0eCwgc3RhdGUpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyRWZmZWN0cyhjdHgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJ1YmJsZUNoYXJ0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgcGxvdCA9IHRoaXMuZ2V0UGxvdFJlY3QoKTtcbiAgICBjb25zdCBlYXNlID0gMSAtIE1hdGgucG93KDEgLSB0aGlzLmFuaW1Qcm9ncmVzcywgMyk7XG5cbiAgICAvLyBGYWludCBZZWFyIHdhdGVybWFyayBpbiBjZW50ZXIgb2YgY2hhcnQgKGNsYXNzaWMgR2FwbWluZGVyIHNpZ25hdHVyZSEpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9IGA3MDAgJHtwbG90LmNvbXBhY3QgPyA2NCA6IDExMn1weCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMDgpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChTdHJpbmcoc3RhdGUueWVhciksIHBsb3QubGVmdCArIHBsb3QudyAqIDAuNSwgcGxvdC50b3AgKyBwbG90LmggKiAwLjUyKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ29udmVyZ2VuY2UgVGFyZ2V0IFpvbmUgKHRvcC1yaWdodCBlbWVyYWxkIGdsb3cpXG4gICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMubGlmZVRvWShDT05WRVJHRU5DRV9UQVJHRVRTLmxpZmVFeHBlY3RhbmN5TWluLCBwbG90KTtcbiAgICBjb25zdCB0YXJnZXRYID0gdGhpcy5nZHBUb1goNzAwMCwgcGxvdCk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCB0ekdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQodGFyZ2V0WCwgdGFyZ2V0WSwgcGxvdC5yaWdodCwgcGxvdC50b3ApO1xuICAgIHR6R3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNDYsIDIzMiwgMTU0LCAwLjA0KScpO1xuICAgIHR6R3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNDYsIDIzMiwgMTU0LCAwLjE0KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB0ekdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KHRhcmdldFgsIHBsb3QudG9wLCBwbG90LnJpZ2h0IC0gdGFyZ2V0WCwgdGFyZ2V0WSAtIHBsb3QudG9wKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0NiwgMjMyLCAxNTQsIDAuMzIpJztcbiAgICBjdHguc2V0TGluZURhc2goWzUsIDVdKTtcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zdHJva2VSZWN0KHRhcmdldFgsIHBsb3QudG9wLCBwbG90LnJpZ2h0IC0gdGFyZ2V0WCwgdGFyZ2V0WSAtIHBsb3QudG9wKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5mb250ID0gYDcwMCAke3Bsb3QuY29tcGFjdCA/IDEwIDogMTF9cHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0NiwgMjMyLCAxNTQsIDAuODUpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFRleHQoJ0NPTlZFUkdFTkNFIFpPTkUgKDcyeSspJywgcGxvdC5yaWdodCAtIDgsIHBsb3QudG9wICsgMTYpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBHcmlkIGxpbmVzICYgQXhpcyB0aWNrc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5mb250ID0gYCR7cGxvdC5jb21wYWN0ID8gMTAgOiAxMn1weCBWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcblxuICAgIC8vIFktYXhpcyB0aWNrcyAoTGlmZSBFeHBlY3RhbmN5KVxuICAgIGNvbnN0IGxpZmVUaWNrcyA9IFs1MCwgNjAsIDcwLCA4MF07XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGZvciAoY29uc3QgbHYgb2YgbGlmZVRpY2tzKSB7XG4gICAgICBjb25zdCB5ID0gdGhpcy5saWZlVG9ZKGx2LCBwbG90KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGxvdC5sZWZ0LCB5KTtcbiAgICAgIGN0eC5saW5lVG8ocGxvdC5yaWdodCwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFRleHQoYCR7bHZ9eWAsIHBsb3QubGVmdCAtIDgsIHkpO1xuICAgIH1cblxuICAgIC8vIFgtYXhpcyB0aWNrcyAoTG9nIEluY29tZSAvIEdEUCBwZXIgY2FwaXRhKVxuICAgIGNvbnN0IGdkcFRpY2tzID0gWzEwMDAsIDIwMDAsIDUwMDAsIDEwMDAwLCAyMDAwMCwgNDAwMDBdO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgZm9yIChjb25zdCBndiBvZiBnZHBUaWNrcykge1xuICAgICAgY29uc3QgeCA9IHRoaXMuZ2RwVG9YKGd2LCBwbG90KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgcGxvdC50b3ApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBwbG90LmJvdHRvbSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjb25zdCBsYWJlbCA9IGd2ID49IDEwMDAgPyBgJCR7Z3YgLyAxMDAwfWtgIDogYCQke2d2fWA7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsIHgsIHBsb3QuYm90dG9tICsgNyk7XG4gICAgfVxuXG4gICAgLy8gTWFpbiBBeGlzIEJvcmRlcnNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwbG90LmxlZnQsIHBsb3QudG9wKTtcbiAgICBjdHgubGluZVRvKHBsb3QubGVmdCwgcGxvdC5ib3R0b20pO1xuICAgIGN0eC5saW5lVG8ocGxvdC5yaWdodCwgcGxvdC5ib3R0b20pO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEF4aXMgVGl0bGVzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjY2JkNWUxJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtwbG90LmNvbXBhY3QgPyAxMCA6IDEyfXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdJTkNPTUUgUEVSIFBFUlNPTiAoR0RQIC8gQ0FQSVRBLCBMT0cgU0NBTEUpIFx1MjE5MicsIHBsb3QubGVmdCArIHBsb3QudyAvIDIsIHBsb3QuYm90dG9tICsgKHBsb3QuY29tcGFjdCA/IDI0IDogMzApKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShwbG90LmNvbXBhY3QgPyAxNCA6IDE4LCBwbG90LnRvcCArIHBsb3QuaCAvIDIpO1xuICAgIGN0eC5yb3RhdGUoLU1hdGguUEkgLyAyKTtcbiAgICBjdHguZmlsbFRleHQoJ0xJRkUgRVhQRUNUQU5DWSAoWUVBUlMpIFx1MjE5MicsIDAsIDApO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEhpc3RvcmljYWwgUHJvZ3Jlc3MgVHJhaWxzIChnbG93aW5nIGVtZXJhbGQgY3VydmVzIGZyb20gMTk5MCB0byBub3cpXG4gICAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICAgIGNvbnN0IHIgPSBzdGF0ZS5yZWdpb25zW2lkXTtcbiAgICAgIGlmIChyLmhpc3RvcnkubGVuZ3RoIDwgMikgY29udGludWU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgci5oaXN0b3J5LmZvckVhY2goKHNuYXAsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBzeCA9IHRoaXMuZ2RwVG9YKHNuYXAuZ2RwUGVyQ2FwaXRhLCBwbG90KTtcbiAgICAgICAgY29uc3Qgc3kgPSB0aGlzLmxpZmVUb1koc25hcC5saWZlRXhwZWN0YW5jeSwgcGxvdCk7XG4gICAgICAgIGlmIChpZHggPT09IDApIGN0eC5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHN4LCBzeSk7XG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBpZCA9PT0gc3RhdGUuc2VsZWN0ZWRSZWdpb25JZDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU2VsZWN0ZWQgPyAncmdiYSg0NiwgMjMyLCAxNTQsIDAuODIpJyA6ICdyZ2JhKDQ2LCAyMzIsIDE1NCwgMC4zNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzU2VsZWN0ZWQgPyAzLjIgOiAyO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyMyZWU4OWEnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSBpc1NlbGVjdGVkID8gMTAgOiA0O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBUaW55IGJyZWFkY3J1bWIgZG90cyBmb3IgcGFzdCB0dXJuc1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCByLmhpc3RvcnkubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHNuYXAgPSByLmhpc3RvcnlbaV07XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0NiwgMjMyLCAxNTQsIDAuNTUpJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHRoaXMuZ2RwVG9YKHNuYXAuZ2RwUGVyQ2FwaXRhLCBwbG90KSwgdGhpcy5saWZlVG9ZKHNuYXAubGlmZUV4cGVjdGFuY3ksIHBsb3QpLCAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQ29tcHV0ZSBhbmltYXRlZCBidWJibGUgcG9zaXRpb25zXG4gICAgY29uc3QgdmlzdWFsczogQnViYmxlVmlzdWFsW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3QgciA9IHN0YXRlLnJlZ2lvbnNbaWRdO1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMucHJldlBvc2l0aW9ucz8uW2lkXTtcbiAgICAgIGNvbnN0IGludGVycEdkcCA9IHByZXYgPyBwcmV2LmdkcCArIChyLmdkcFBlckNhcGl0YSAtIHByZXYuZ2RwKSAqIGVhc2UgOiByLmdkcFBlckNhcGl0YTtcbiAgICAgIGNvbnN0IGludGVycExpZmUgPSBwcmV2ID8gcHJldi5saWZlICsgKHIubGlmZUV4cGVjdGFuY3kgLSBwcmV2LmxpZmUpICogZWFzZSA6IHIubGlmZUV4cGVjdGFuY3k7XG5cbiAgICAgIC8vIFN1YnRsZSBsaXZpbmcgZmxvYXQgb24gdGl0bGUgc2NyZWVuXG4gICAgICBjb25zdCB0aXRsZUZsb2F0ID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnID8gTWF0aC5zaW4odGhpcy50aW1lICogMS42ICsgUkVHSU9OX09SREVSLmluZGV4T2YoaWQpICogMS4zKSAqIDQgOiAwO1xuXG4gICAgICBjb25zdCB4ID0gdGhpcy5nZHBUb1goaW50ZXJwR2RwLCBwbG90KTtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmxpZmVUb1koaW50ZXJwTGlmZSwgcGxvdCkgKyB0aXRsZUZsb2F0O1xuICAgICAgY29uc3QgcmFkID0gdGhpcy5wb3BUb1JhZGl1cyhyLnBvcHVsYXRpb25NLCBwbG90LmNvbXBhY3QpO1xuXG4gICAgICB2aXN1YWxzLnB1c2goe1xuICAgICAgICBpZCxcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgcjogcmFkLFxuICAgICAgICBnZHA6IGludGVycEdkcCxcbiAgICAgICAgbGlmZTogaW50ZXJwTGlmZSxcbiAgICAgICAgcHJldlg6IHByZXYgPyB0aGlzLmdkcFRvWChwcmV2LmdkcCwgcGxvdCkgOiB4LFxuICAgICAgICBwcmV2WTogcHJldiA/IHRoaXMubGlmZVRvWShwcmV2LmxpZmUsIHBsb3QpIDogeSxcbiAgICAgICAgdGFyZ2V0WDogdGhpcy5nZHBUb1goci5nZHBQZXJDYXBpdGEsIHBsb3QpLFxuICAgICAgICB0YXJnZXRZOiB0aGlzLmxpZmVUb1koci5saWZlRXhwZWN0YW5jeSwgcGxvdCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTb3J0IGxhcmdlciBidWJibGVzIGZpcnN0IHNvIHNtYWxsZXIgYnViYmxlcyBzdGF5IGVhc3kgdG8gY2xpY2sgb24gdG9wXG4gICAgdmlzdWFscy5zb3J0KChhLCBiKSA9PiBiLnIgLSBhLnIpO1xuICAgIHRoaXMuY3VycmVudEJ1YmJsZXMgPSB2aXN1YWxzO1xuXG4gICAgLy8gVHJlbmQgRm9yZWNhc3RlciBEb3R0ZWQgUHJvamVjdGlvbiBBcnJvd3MgKHdoZW4gdW5sb2NrZWQgJiB0b2dnbGVkIE9OKVxuICAgIGlmIChzdGF0ZS50b29scy50cmVuZEZvcmVjYXN0ZXIgJiYgc3RhdGUudG9vbHMudHJlbmRGb3JlY2FzdGVyT24gJiYgc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGZvciAoY29uc3QgYiBvZiB2aXN1YWxzKSB7XG4gICAgICAgIGNvbnN0IHIgPSBzdGF0ZS5yZWdpb25zW2IuaWRdO1xuICAgICAgICBjb25zdCBwcm9qID0gcHJvamVjdFJlZ2lvblN0ZXAociwgc3RhdGUuYWxsb2NhdGlvbnNbYi5pZF0pO1xuICAgICAgICBjb25zdCBweCA9IHRoaXMuZ2RwVG9YKHByb2ouZ2RwUGVyQ2FwaXRhLCBwbG90KTtcbiAgICAgICAgY29uc3QgcHkgPSB0aGlzLmxpZmVUb1kocHJvai5saWZlRXhwZWN0YW5jeSwgcGxvdCk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHB4IC0gYi54LCBweSAtIGIueSk7XG4gICAgICAgIGlmIChkaXN0IDwgNCkgY29udGludWU7XG5cbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDYsIDIzMiwgMTU0LCAwLjg1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGIueCwgYi55KTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgICAgLy8gQXJyb3doZWFkXG4gICAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIocHkgLSBiLnksIHB4IC0gYi54KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMmVlODlhJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGN0eC5saW5lVG8ocHggLSBNYXRoLmNvcyhhbmcgLSAwLjQ1KSAqIDksIHB5IC0gTWF0aC5zaW4oYW5nIC0gMC40NSkgKiA5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCAtIE1hdGguY29zKGFuZyArIDAuNDUpICogOSwgcHkgLSBNYXRoLnNpbihhbmcgKyAwLjQ1KSAqIDkpO1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBCdWJibGVzXG4gICAgZm9yIChjb25zdCBiIG9mIHZpc3VhbHMpIHtcbiAgICAgIHRoaXMuZHJhd0J1YmJsZShjdHgsIGIsIHN0YXRlLCBwbG90LmNvbXBhY3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ybGRNYXAoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy53aWR0aCA8IDUyMCB8fCB0aGlzLmhlaWdodCA8IDMyMDtcblxuICAgIC8vIFN1YnRsZSBsYXRpdHVkZS9sb25naXR1ZGUgZ3JpZCBsaW5lc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gNDsgaSsrKSB7XG4gICAgICBjb25zdCB5ID0gdGhpcy5tYXBUb1koaSAqIDAuMik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDIwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odGhpcy53aWR0aCAtIDIwLCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gNTsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gdGhpcy5tYXBUb1goaSAqIDAuMTY2KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgNTQpO1xuICAgICAgY3R4LmxpbmVUbyh4LCB0aGlzLmhlaWdodCAtIDIwKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFN0eWxpemVkIGdlb21ldHJpYyBjb250aW5lbnRzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMzAsIDUyLCA5MiwgMC43MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyNSwgMTc1LCAyNTUsIDAuMjgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGZvciAoY29uc3QgcG9seSBvZiBDT05USU5FTlRfUE9MWUdPTlMpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIHBvbHkuZm9yRWFjaCgoW254LCBueV0sIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBweCA9IHRoaXMubWFwVG9YKG54KTtcbiAgICAgICAgY29uc3QgcHkgPSB0aGlzLm1hcFRvWShueSk7XG4gICAgICAgIGlmIChpZHggPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBDb25uZWN0aW9uIGFyY3MgYmV0d2VlbiByZWdpb25zIHNob3dpbmcgZ2xvYmFsIGNvbnZlcmdlbmNlIG5ldHdvcmtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQ2LCAyMzIsIDE1NCwgMC4xNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA2XSk7XG4gICAgY29uc3QgaHVicyA9IFJFR0lPTl9PUkRFUi5tYXAoKGlkKSA9PiAoe1xuICAgICAgaWQsXG4gICAgICB4OiB0aGlzLm1hcFRvWChzdGF0ZS5yZWdpb25zW2lkXS5tYXBYKSxcbiAgICAgIHk6IHRoaXMubWFwVG9ZKHN0YXRlLnJlZ2lvbnNbaWRdLm1hcFkpLFxuICAgIH0pKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGh1YnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IGh1YnMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGh1YnNbaV0ueCwgaHVic1tpXS55KTtcbiAgICAgICAgY29uc3QgbXggPSAoaHVic1tpXS54ICsgaHVic1tqXS54KSAvIDI7XG4gICAgICAgIGNvbnN0IG15ID0gKGh1YnNbaV0ueSArIGh1YnNbal0ueSkgLyAyIC0gMjI7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKG14LCBteSwgaHVic1tqXS54LCBodWJzW2pdLnkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEJ1aWxkIGh1YiBidWJibGVzXG4gICAgY29uc3QgdmlzdWFsczogQnViYmxlVmlzdWFsW10gPSBSRUdJT05fT1JERVIubWFwKChpZCkgPT4ge1xuICAgICAgY29uc3QgciA9IHN0YXRlLnJlZ2lvbnNbaWRdO1xuICAgICAgY29uc3QgeCA9IHRoaXMubWFwVG9YKHIubWFwWCk7XG4gICAgICBjb25zdCB5ID0gdGhpcy5tYXBUb1koci5tYXBZKTtcbiAgICAgIGNvbnN0IHJhZCA9IHRoaXMucG9wVG9SYWRpdXMoci5wb3B1bGF0aW9uTSwgY29tcGFjdCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZCxcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgcjogcmFkLFxuICAgICAgICBnZHA6IHIuZ2RwUGVyQ2FwaXRhLFxuICAgICAgICBsaWZlOiByLmxpZmVFeHBlY3RhbmN5LFxuICAgICAgICBwcmV2WDogeCxcbiAgICAgICAgcHJldlk6IHksXG4gICAgICAgIHRhcmdldFg6IHgsXG4gICAgICAgIHRhcmdldFk6IHksXG4gICAgICB9O1xuICAgIH0pO1xuICAgIHZpc3VhbHMuc29ydCgoYSwgYikgPT4gYi5yIC0gYS5yKTtcbiAgICB0aGlzLmN1cnJlbnRCdWJibGVzID0gdmlzdWFscztcblxuICAgIGZvciAoY29uc3QgYiBvZiB2aXN1YWxzKSB7XG4gICAgICB0aGlzLmRyYXdCdWJibGUoY3R4LCBiLCBzdGF0ZSwgY29tcGFjdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnViYmxlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGI6IEJ1YmJsZVZpc3VhbCxcbiAgICBzdGF0ZTogU2ltdWxhdGlvblN0YXRlLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSBzdGF0ZS5yZWdpb25zW2IuaWRdO1xuICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBiLmlkID09PSBzdGF0ZS5zZWxlY3RlZFJlZ2lvbklkO1xuICAgIGNvbnN0IGlzSG92ZXJlZCA9IGIuaWQgPT09IHRoaXMuaG92ZXJlZFJlZ2lvbklkO1xuICAgIGNvbnN0IGFsbG9jVG90YWwgPVxuICAgICAgc3RhdGUuYWxsb2NhdGlvbnNbYi5pZF0uc2Nob29saW5nICtcbiAgICAgIHN0YXRlLmFsbG9jYXRpb25zW2IuaWRdLmhlYWx0aCArXG4gICAgICBzdGF0ZS5hbGxvY2F0aW9uc1tiLmlkXS5zb2xhcjtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBQdWxzaW5nIHNvbGFyIC8gbGVhcGZyb2cgYXVyYSByaW5nXG4gICAgaWYgKHIubGVhcGZyb2dnZWQgfHwgaXNTZWxlY3RlZCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy50aW1lICogMy41KSAqIDAuMDg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGIueCwgYi55LCAoYi5yICsgKGlzU2VsZWN0ZWQgPyA3IDogNSkpICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU2VsZWN0ZWQgPyAnI2ZmZmZmZicgOiAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMi42IDogMS44O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFJhZGlhbCBsdW1pbm91cyBzcGhlcmUgZmlsbCAoS3Vyemdlc2FndCBzdHlsZSlcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgYi54IC0gYi5yICogMC4zLFxuICAgICAgYi55IC0gYi5yICogMC4zLFxuICAgICAgYi5yICogMC4xLFxuICAgICAgYi54LFxuICAgICAgYi55LFxuICAgICAgYi5yLFxuICAgICk7XG4gICAgZy5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICBnLmFkZENvbG9yU3RvcCgwLjIyLCByLmNvbG9yKTtcbiAgICBnLmFkZENvbG9yU3RvcCgxLCByLmNvbG9yKTtcblxuICAgIGN0eC5zaGFkb3dDb2xvciA9IHIuZ2xvd0NvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gaXNTZWxlY3RlZCB8fCBpc0hvdmVyZWQgPyAyMCA6IDEwO1xuICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IGlzU2VsZWN0ZWQgfHwgaXNIb3ZlcmVkID8gMC45NiA6IDAuODY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoYi54LCBiLnksIGIuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDcmlzcCByaW1cbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1NlbGVjdGVkID8gJyNmZmZmZmYnIDogJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMi41IDogMS40O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFJlZ2lvbiBjb2RlIGluc2lkZSBidWJibGVcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwODEyMjQnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChyLnNob3J0Q29kZSwgYi54LCBiLnkgLSAoYWxsb2NUb3RhbCA+IDAgPyA0IDogMCkpO1xuXG4gICAgLy8gSW52ZXN0bWVudCBiYWRnZSBpbnNpZGUgYnViYmxlIGlmIGFsbG9jYXRlZCB0aGlzIHR1cm5cbiAgICBpZiAoYWxsb2NUb3RhbCA+IDApIHtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAxMHB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2MjAxYSc7XG4gICAgICBjdHguZmlsbFRleHQoYCske2FsbG9jVG90YWx9XHUyNjA1YCwgYi54LCBiLnkgKyA5KTtcbiAgICB9XG5cbiAgICAvLyBMYWJlbCBiZWxvdyBidWJibGUgb24gZGVza3RvcCAvIHNlbGVjdGVkXG4gICAgaWYgKCFjb21wYWN0IHx8IGlzU2VsZWN0ZWQpIHtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDExfXB4IFZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1NlbGVjdGVkID8gJyNmZmZmZmYnIDogJyNjYmQ1ZTEnO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMCwwLDAsMC44NSknO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSA0O1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICBgJHtyLmV4dHJlbWVQb3ZlcnR5LnRvRml4ZWQoMCl9JSBwb3ZgLFxuICAgICAgICBiLngsXG4gICAgICAgIGIueSArIGIuciArIDEyLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFZmZlY3RzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgLy8gR2xvd2luZyBncmVlbiBncm93dGggYmVhbXMgc2hvb3RpbmcgdXB3YXJkXG4gICAgZm9yIChjb25zdCBiZWFtIG9mIHRoaXMuZ3Jvd3RoQmVhbXMpIHtcbiAgICAgIGNvbnN0IHQgPSBiZWFtLmFnZSAvIGJlYW0ubWF4QWdlO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gdCk7XG4gICAgICBjb25zdCBkcmF3VCA9IE1hdGgubWluKDEsIGJlYW0uYWdlIC8gMC41NSk7XG4gICAgICBjb25zdCBjeCA9IGJlYW0ueDAgKyAoYmVhbS54MSAtIGJlYW0ueDApICogZHJhd1Q7XG4gICAgICBjb25zdCBjeSA9IGJlYW0ueTAgKyAoYmVhbS55MSAtIGJlYW0ueTApICogZHJhd1Q7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg0NiwgMjMyLCAxNTQsICR7YWxwaGEgKiAwLjk1fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNSAqICgxIC0gdCAqIDAuNSk7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnIzJlZTg5YSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE2O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhiZWFtLngwLCBiZWFtLnkwKTtcbiAgICAgIGN0eC5saW5lVG8oY3gsIGN5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3BhcmtsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAuYWdlIC8gcC5tYXhBZ2UpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBwLmNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSA4O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBtZXRyaWMgY2FsbG91dHNcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jYWxsb3V0cykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gTWF0aC5wb3coYy5hZ2UgLyBjLm1heEFnZSwgMikpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGMuY29sb3I7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLDAsMCwwLjkpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gNjtcbiAgICAgIGN0eC5maWxsVGV4dChjLnRleHQsIGMueCwgYy55KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ09OVkVSR0VOQ0VfVEFSR0VUUyxcbiAgR0xPU1NBUlksXG4gIExFVkVSUyxcbiAgUkVBTF9XT1JMRF9CRU5DSE1BUktTLFxuICBSRUdJT05fT1JERVIsXG4gIFRVVE9SSUFMX1NURVBTLFxufSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHtcbiAgY2FuVXNlSHVyZGxlQ2hvaWNlLFxuICBjb21wdXRlR2xvYmFsTWV0cmljcyxcbiAgZ2V0Q29zdEVmZmVjdGl2ZW5lc3MsXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQge1xuICBFeHBsYW5hdGlvblBvcHVwLFxuICBIdXJkbGVDaG9pY2UsXG4gIExldmVySWQsXG4gIFJlZ2lvbklkLFxuICBTaW11bGF0aW9uU3RhdGUsXG4gIFZpZXdNb2RlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uV2FybXVwQW5zd2VyOiAoZ3Vlc3M6ICdkb3VibGVkJyB8ICdzYW1lJyB8ICdoYWx2ZWQnKSA9PiB2b2lkO1xuICBvbldhcm11cENvbnRpbnVlOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFJlZ2lvbjogKGlkOiBSZWdpb25JZCkgPT4gdm9pZDtcbiAgb25BbGxvY2F0ZTogKHJlZ2lvbklkOiBSZWdpb25JZCwgbGV2ZXI6IExldmVySWQsIGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQWR2YW5jZVR1cm46ICgpID0+IHZvaWQ7XG4gIG9uU2V0Vmlld01vZGU6IChtb2RlOiBWaWV3TW9kZSkgPT4gdm9pZDtcbiAgb25Ub2dnbGVGb3JlY2FzdGVyOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZUNvc3RFZmY6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25SZXNvbHZlSHVyZGxlOiAoY2hvaWNlOiBIdXJkbGVDaG9pY2UpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc0V4cGxhbmF0aW9uOiAoKSA9PiB2b2lkO1xuICBvblNraXBUdXRvcmlhbDogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBjYjogVUlDYWxsYmFja3M7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgbW9kYWxPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgbW9kYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSE7XG5cbiAgcHJpdmF0ZSBodWRZZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC15ZWFyJykhO1xuICBwcml2YXRlIGh1ZFR1cm4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXR1cm4nKSE7XG4gIHByaXZhdGUgdmFsUG92ZXJ0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcG92ZXJ0eScpITtcbiAgcHJpdmF0ZSB2YWxMaWZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1saWZlJykhO1xuICBwcml2YXRlIHZhbFNjaG9vbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc2Nob29sJykhO1xuICBwcml2YXRlIGtwaVBvdmVydHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna3BpLXBvdmVydHknKSE7XG4gIHByaXZhdGUga3BpTGlmZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdrcGktbGlmZScpITtcbiAgcHJpdmF0ZSBrcGlTY2hvb2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgna3BpLXNjaG9vbCcpITtcblxuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIHRhYkNoYXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1jaGFydCcpITtcbiAgcHJpdmF0ZSB0YWJNYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLW1hcCcpITtcbiAgcHJpdmF0ZSB0b29sc0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29scy1iYXInKSE7XG5cbiAgcHJpdmF0ZSB0dXRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWJhZGdlJykhO1xuICBwcml2YXRlIHR1dFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRleHQnKSE7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSE7XG5cbiAgcHJpdmF0ZSByZWdpb25UYWJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlZ2lvbi10YWJzJykhO1xuICBwcml2YXRlIHNlbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbC1yZWdpb24tdGl0bGUnKSE7XG4gIHByaXZhdGUgc2VsUG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbC1yZWdpb24tcG9wJykhO1xuICBwcml2YXRlIHNlbFN5bmVyZ2llcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWwtc3luZXJnaWVzJykhO1xuICBwcml2YXRlIHNlbE1ldHJpY3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsLW1ldHJpY3MnKSE7XG4gIHByaXZhdGUgYnVkZ2V0VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J1ZGdldC12YWwnKSE7XG4gIHByaXZhdGUgcmVzZXJ2ZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXNlcnZlLXZhbCcpITtcbiAgcHJpdmF0ZSByZXNlcnZlUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXNlcnZlLXBpbGwnKSE7XG4gIHByaXZhdGUgbGV2ZXJzTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlcnMtbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5BZHZhbmNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hZHZhbmNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICBwcml2YXRlIGJlc3RTY29yZUxpbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmVzdC1zY29yZS1saW5lJykhO1xuXG4gIHByaXZhdGUgYWN0aXZlTW9kYWxLaW5kOlxuICAgIHwgbnVsbFxuICAgIHwgJ3dhcm11cCdcbiAgICB8ICdleHBsYW5hdGlvbidcbiAgICB8ICdodXJkbGUnXG4gICAgfCAnZ2xvc3NhcnknXG4gICAgfCAnZ2FtZW92ZXInID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmRTdGF0aWNFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFN0YXRpY0V2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0KCkpO1xuICAgIHRoaXMudGFiQ2hhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU2V0Vmlld01vZGUoJ2NoYXJ0JykpO1xuICAgIHRoaXMudGFiTWFwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblNldFZpZXdNb2RlKCdtYXAnKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZU11dGUoKSk7XG4gICAgdGhpcy5idG5BZHZhbmNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkFkdmFuY2VUdXJuKCkpO1xuICAgIHRoaXMuYnRuVHV0U2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ta2lwVHV0b3JpYWwoKSk7XG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3Blbkdsb3NzYXJ5KCkpO1xuXG4gICAgLy8gQ2xpY2thYmxlIEtQSSBjaGlwcyAmIHJlc2VydmUgcGlsbCBvcGVuIHBsYWluLWxhbmd1YWdlIGdsb3NzYXJ5IGRlZmluaXRpb25cbiAgICBbdGhpcy5rcGlQb3ZlcnR5LCB0aGlzLmtwaUxpZmUsIHRoaXMua3BpU2Nob29sLCB0aGlzLnJlc2VydmVQaWxsXS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHRlcm1JZCA9IGVsLmdldEF0dHJpYnV0ZSgnZGF0YS10ZXJtJyk7XG4gICAgICAgIGlmICh0ZXJtSWQpIHRoaXMub3Blbkdsb3NzYXJ5KHRlcm1JZCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZU11dGVMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIFNvdW5kJztcbiAgfVxuXG4gIHN5bmMoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSwgc3VwcHJlc3NQb3N0VHVybk1vZGFscyA9IGZhbHNlKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgc2NyZWVuIHZpc2liaWxpdHkgJiBmdWxsLWJsZWVkIGNoYXJ0IG1vZGVcbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC50b2dnbGUoJ3NjcmVlbi10aXRsZScsIHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgaWYgKHN0YXRlLmhpZ2hTY29yZSA+IDApIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlTGluZS50ZXh0Q29udGVudCA9IGBcdUQ4M0NcdURGQzYgQmVzdCBDb252ZXJnZW5jZSBTY29yZTogJHtzdGF0ZS5oaWdoU2NvcmV9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iZXN0U2NvcmVMaW5lLnRleHRDb250ZW50ID0gJyc7XG4gICAgfVxuXG4gICAgLy8gVG9wIEhVRFxuICAgIHRoaXMuaHVkWWVhci50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS55ZWFyKTtcbiAgICBjb25zdCBkaXNwbGF5VHVybiA9IE1hdGgubWluKHN0YXRlLnR1cm4sIHN0YXRlLm1heFR1cm5zKTtcbiAgICB0aGlzLmh1ZFR1cm4udGV4dENvbnRlbnQgPSBgVHVybiAke2Rpc3BsYXlUdXJufSAvICR7c3RhdGUubWF4VHVybnN9YDtcblxuICAgIGNvbnN0IGdsb2JhbCA9IGNvbXB1dGVHbG9iYWxNZXRyaWNzKHN0YXRlLnJlZ2lvbnMpO1xuICAgIHRoaXMudmFsUG92ZXJ0eS50ZXh0Q29udGVudCA9IGAke2dsb2JhbC5leHRyZW1lUG92ZXJ0eS50b0ZpeGVkKDEpfSVgO1xuICAgIHRoaXMudmFsTGlmZS50ZXh0Q29udGVudCA9IGAke2dsb2JhbC5saWZlRXhwZWN0YW5jeS50b0ZpeGVkKDEpfXlgO1xuICAgIHRoaXMudmFsU2Nob29sLnRleHRDb250ZW50ID0gYCR7Z2xvYmFsLmdpcmxzU2Nob29saW5nLnRvRml4ZWQoMCl9JWA7XG5cbiAgICB0aGlzLmtwaVBvdmVydHkuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdtZXQnLFxuICAgICAgZ2xvYmFsLmV4dHJlbWVQb3ZlcnR5IDw9IENPTlZFUkdFTkNFX1RBUkdFVFMuZXh0cmVtZVBvdmVydHlNYXgsXG4gICAgKTtcbiAgICB0aGlzLmtwaUxpZmUuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdtZXQnLFxuICAgICAgZ2xvYmFsLmxpZmVFeHBlY3RhbmN5ID49IENPTlZFUkdFTkNFX1RBUkdFVFMubGlmZUV4cGVjdGFuY3lNaW4sXG4gICAgKTtcbiAgICB0aGlzLmtwaVNjaG9vbC5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgJ21ldCcsXG4gICAgICBnbG9iYWwuZ2lybHNTY2hvb2xpbmcgPj0gQ09OVkVSR0VOQ0VfVEFSR0VUUy5naXJsc1NjaG9vbGluZ01pbixcbiAgICApO1xuXG4gICAgLy8gVmlldyB0YWJzXG4gICAgdGhpcy50YWJDaGFydC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0ZS52aWV3TW9kZSA9PT0gJ2NoYXJ0Jyk7XG4gICAgdGhpcy50YWJNYXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUudmlld01vZGUgPT09ICdtYXAnKTtcblxuICAgIC8vIFVubG9ja2FibGUgU3RyYXRlZ2lzdCBUb29scyBCYXJcbiAgICB0aGlzLnJlbmRlclRvb2xzQmFyKHN0YXRlKTtcblxuICAgIC8vIEludGVyYWN0aXZlIFR1dG9yaWFsIEJhbm5lciAoYmVnaW5zIHdpdGggbm9uLWJsb2NraW5nIEZhY3RmdWxuZXNzIDEtcXVlc3Rpb24gd2FybS11cClcbiAgICBjb25zdCBzaG93VHV0ID1cbiAgICAgIHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPj0gMSAmJlxuICAgICAgc3RhdGUudHV0b3JpYWxTdGVwIDw9IDMgJiZcbiAgICAgICF0aGlzLmFjdGl2ZU1vZGFsS2luZDtcbiAgICB0aGlzLnR1dEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc2hvd1R1dCk7XG4gICAgaWYgKHNob3dUdXQpIHtcbiAgICAgIGlmIChzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDEgJiYgIXN0YXRlLndhcm11cEd1ZXNzKSB7XG4gICAgICAgIHRoaXMudHV0QmFkZ2UudGV4dENvbnRlbnQgPSAnRkFDVEZVTE5FU1MgV0FSTS1VUCBcdTIwMjIgMSBRVUVTVElPTic7XG4gICAgICAgIHRoaXMudHV0VGV4dC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdj5CZXR3ZWVuIDxzdHJvbmc+MTk5MCBhbmQgdG9kYXk8L3N0cm9uZz4sIHdoYXQgaGFwcGVuZWQgdG8gZ2xvYmFsIDxzdHJvbmc+ZXh0cmVtZSBwb3ZlcnR5PC9zdHJvbmc+PzwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dXQtY2hvaWNlc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJ0dXQtY2hvaWNlLWJ0blwiIGRhdGEtZ3Vlc3M9XCJkb3VibGVkXCI+RG91YmxlZCBcdUQ4M0RcdURDQzg8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwidHV0LWNob2ljZS1idG5cIiBkYXRhLWd1ZXNzPVwic2FtZVwiPlN0YXllZCBTYW1lIFx1MjdBMVx1RkUwRjwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJ0dXQtY2hvaWNlLWJ0blwiIGRhdGEtZ3Vlc3M9XCJoYWx2ZWRcIj5DdXQgaW4gSGFsZiEgXHVEODNEXHVEQ0M5PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIHRoaXMudHV0VGV4dC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1ndWVzc10nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBnID0gYnRuLmdldEF0dHJpYnV0ZSgnZGF0YS1ndWVzcycpIGFzICdkb3VibGVkJyB8ICdzYW1lJyB8ICdoYWx2ZWQnO1xuICAgICAgICAgICAgdGhpcy5jYi5vbldhcm11cEFuc3dlcihnKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzdGVwRGF0YSA9IFRVVE9SSUFMX1NURVBTW3N0YXRlLnR1dG9yaWFsU3RlcCAtIDFdO1xuICAgICAgICB0aGlzLnR1dEJhZGdlLnRleHRDb250ZW50ID1cbiAgICAgICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDEgJiYgc3RhdGUud2FybXVwR3Vlc3NcbiAgICAgICAgICAgID8gc3RhdGUud2FybXVwR3Vlc3MgPT09ICdoYWx2ZWQnXG4gICAgICAgICAgICAgID8gJ1x1RDgzQ1x1REZBRiBSSUdIVCEgUE9WRVJUWSBQTFVOR0VEIEJZIEhBTEYgXHUyMDIyIFNURVAgMS8zJ1xuICAgICAgICAgICAgICA6ICdcdUQ4M0RcdURFMkUgQUNUVUFMTFkgSVQgUExVTkdFRCBCWSBIQUxGISBcdTIwMjIgU1RFUCAxLzMnXG4gICAgICAgICAgICA6IHN0ZXBEYXRhLmJhZGdlO1xuICAgICAgICB0aGlzLnR1dFRleHQudGV4dENvbnRlbnQgPSBzdGVwRGF0YS50ZXh0O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlZ2lvbiBUYWJzXG4gICAgdGhpcy5yZW5kZXJSZWdpb25UYWJzKHN0YXRlKTtcblxuICAgIC8vIFNlbGVjdGVkIFJlZ2lvbiBEZXRhaWxzXG4gICAgdGhpcy5yZW5kZXJTZWxlY3RlZFJlZ2lvbihzdGF0ZSk7XG5cbiAgICAvLyBCdWRnZXQgJiBSZXNlcnZlXG4gICAgdGhpcy5idWRnZXRWYWwudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5idWRnZXRSZW1haW5pbmd9IENyZWRpdCR7c3RhdGUuYnVkZ2V0UmVtYWluaW5nID09PSAxID8gJycgOiAncyd9YDtcbiAgICBjb25zdCByZXNlcnZlUmlzayA9XG4gICAgICBzdGF0ZS50b29scy5yZXNlcnZlR2F1Z2VcbiAgICAgICAgPyBzdGF0ZS5lbWVyZ2VuY3lSZXNlcnZlID49IDNcbiAgICAgICAgICA/ICcgKFNhZmUpJ1xuICAgICAgICAgIDogJyAoTG93ISknXG4gICAgICAgIDogJyc7XG4gICAgdGhpcy5yZXNlcnZlVmFsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuZW1lcmdlbmN5UmVzZXJ2ZX0ke3Jlc2VydmVSaXNrfWA7XG5cbiAgICAvLyBMZXZlcnNcbiAgICB0aGlzLnJlbmRlckxldmVycyhzdGF0ZSk7XG5cbiAgICAvLyBBZHZhbmNlIEJ1dHRvblxuICAgIHRoaXMuYnRuQWR2YW5jZS5kaXNhYmxlZCA9XG4gICAgICBzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdGF0ZS5hY3RpdmVIdXJkbGUgIT09IG51bGw7XG4gICAgdGhpcy5idG5BZHZhbmNlLnRleHRDb250ZW50ID1cbiAgICAgIHN0YXRlLnllYXIgPj0gMjAyNSA/ICdGaW5pc2ggMjAzMCBSZXBvcnQgXHUyMTkyJyA6IGBBZHZhbmNlIHRvICR7c3RhdGUueWVhciArIDV9IFx1MjE5MmA7XG5cbiAgICBpZiAoc3VwcHJlc3NQb3N0VHVybk1vZGFscykgcmV0dXJuO1xuXG4gICAgLy8gTW9kYWwgc3RhdGUgbWFuYWdlbWVudCAocHJpb3JpdHk6IGdhbWVvdmVyID4gd2FybXVwID4gZXhwbGFuYXRpb24gPiBodXJkbGUpXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlTW9kYWxLaW5kICE9PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMub3BlbkdhbWVPdmVyTW9kYWwoc3RhdGUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc3RhdGUuc2NyZWVuID09PSAnd2FybXVwJykge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlTW9kYWxLaW5kICE9PSAnd2FybXVwJykge1xuICAgICAgICB0aGlzLm9wZW5XYXJtdXBNb2RhbChzdGF0ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHN0YXRlLnBlbmRpbmdFeHBsYW5hdGlvbnMubGVuZ3RoID4gMCkge1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVNb2RhbEtpbmQgIT09ICdleHBsYW5hdGlvbicpIHtcbiAgICAgICAgICB0aGlzLm9wZW5FeHBsYW5hdGlvbk1vZGFsKHN0YXRlLnBlbmRpbmdFeHBsYW5hdGlvbnNbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHN0YXRlLmFjdGl2ZUh1cmRsZSkge1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVNb2RhbEtpbmQgIT09ICdodXJkbGUnKSB7XG4gICAgICAgICAgdGhpcy5vcGVuSHVyZGxlTW9kYWwoc3RhdGUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlTW9kYWxLaW5kICYmIHRoaXMuYWN0aXZlTW9kYWxLaW5kICE9PSAnZ2xvc3NhcnknKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVG9vbHNCYXIoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMudG9vbHNCYXIuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKHN0YXRlLnRvb2xzLnRyZW5kRm9yZWNhc3Rlcikge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGB0b29sLWNoaXAgJHtzdGF0ZS50b29scy50cmVuZEZvcmVjYXN0ZXJPbiA/ICdhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGBcdUQ4M0RcdURDQzggRm9yZWNhc3RlcjogJHtzdGF0ZS50b29scy50cmVuZEZvcmVjYXN0ZXJPbiA/ICdPTicgOiAnT0ZGJ31gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZUZvcmVjYXN0ZXIoKSk7XG4gICAgICB0aGlzLnRvb2xzQmFyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICAgIGlmIChzdGF0ZS50b29scy5jb3N0RWZmZWN0aXZlbmVzcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGB0b29sLWNoaXAgJHtzdGF0ZS50b29scy5jb3N0RWZmZWN0aXZlbmVzc09uID8gJ2FjdGl2ZScgOiAnJ31gO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYFx1MjYwNSBST0kgVmlldzogJHtzdGF0ZS50b29scy5jb3N0RWZmZWN0aXZlbmVzc09uID8gJ09OJyA6ICdPRkYnfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlQ29zdEVmZigpKTtcbiAgICAgIHRoaXMudG9vbHNCYXIuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJlZ2lvblRhYnMoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMucmVnaW9uVGFicy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3QgciA9IHN0YXRlLnJlZ2lvbnNbaWRdO1xuICAgICAgY29uc3QgYWxsb2NTdW0gPVxuICAgICAgICBzdGF0ZS5hbGxvY2F0aW9uc1tpZF0uc2Nob29saW5nICtcbiAgICAgICAgc3RhdGUuYWxsb2NhdGlvbnNbaWRdLmhlYWx0aCArXG4gICAgICAgIHN0YXRlLmFsbG9jYXRpb25zW2lkXS5zb2xhcjtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgcmVnaW9uLXRhYiAke2lkID09PSBzdGF0ZS5zZWxlY3RlZFJlZ2lvbklkID8gJ3NlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBidG4uc3R5bGUuc2V0UHJvcGVydHkoJy0tdGFiLWNvbG9yJywgci5jb2xvcik7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cInJlZ2lvbi1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtyLmNvbG9yfTtib3gtc2hhZG93OjAgMCA4cHggJHtyLmdsb3dDb2xvcn1cIj48L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwicmVnaW9uLWNvZGVcIj4ke3Iuc2hvcnRDb2RlfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJyZWdpb24tYWxsb2MtYmFkZ2VcIj4ke2FsbG9jU3VtID4gMCA/IGArJHthbGxvY1N1bX1gIDogJyd9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TZWxlY3RSZWdpb24oaWQpKTtcbiAgICAgIHRoaXMucmVnaW9uVGFicy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2VsZWN0ZWRSZWdpb24oc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSBzdGF0ZS5yZWdpb25zW3N0YXRlLnNlbGVjdGVkUmVnaW9uSWRdO1xuICAgIHRoaXMuc2VsVGl0bGUuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwicmVnaW9uLWRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke3IuY29sb3J9O3dpZHRoOjEycHg7aGVpZ2h0OjEycHhcIj48L3NwYW4+JHtyLm5hbWV9YDtcbiAgICB0aGlzLnNlbFBvcC50ZXh0Q29udGVudCA9IGBQb3A6ICR7ci5wb3B1bGF0aW9uTSA+PSAxMDAwID8gKHIucG9wdWxhdGlvbk0gLyAxMDAwKS50b0ZpeGVkKDIpICsgJ0InIDogci5wb3B1bGF0aW9uTSArICdNJ31gO1xuXG4gICAgLy8gQWN0aXZlIHN5bmVyZ2llc1xuICAgIHRoaXMuc2VsU3luZXJnaWVzLmlubmVySFRNTCA9ICcnO1xuICAgIGlmIChyLmxlYXBmcm9nZ2VkKSB7XG4gICAgICB0aGlzLnNlbFN5bmVyZ2llcy5pbm5lckhUTUwgKz0gYDxzcGFuIGNsYXNzPVwic3luZXJneS1waWxsXCI+XHUyNkExIE1pY3JvLVNvbGFyIExlYXBmcm9nIEFjdGl2ZTwvc3Bhbj5gO1xuICAgIH1cbiAgICBpZiAoci5jb21wb3VuZGluZ0FjdGl2ZSkge1xuICAgICAgdGhpcy5zZWxTeW5lcmdpZXMuaW5uZXJIVE1MICs9IGA8c3BhbiBjbGFzcz1cInN5bmVyZ3ktcGlsbFwiIHN0eWxlPVwiY29sb3I6I2Q4YjRmZTtib3JkZXItY29sb3I6cmdiYSgxNjcsMTM5LDI1MCwwLjQ1KTtiYWNrZ3JvdW5kOnJnYmEoMTY3LDEzOSwyNTAsMC4xNilcIj5cdUQ4M0NcdURGOTMgQ29tcG91bmRpbmcgQWN0aXZlPC9zcGFuPmA7XG4gICAgfVxuXG4gICAgY29uc3QgbWV0cmljcyA9IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdFeHRyZW1lIFBvdmVydHknLFxuICAgICAgICB2YWw6IGAke3IuZXh0cmVtZVBvdmVydHkudG9GaXhlZCgxKX0lYCxcbiAgICAgICAgcGN0OiBNYXRoLm1heCgwLCAxMDAgLSByLmV4dHJlbWVQb3ZlcnR5KSxcbiAgICAgICAgY29sb3I6IHIuZXh0cmVtZVBvdmVydHkgPD0gMTUgPyAnIzJlZTg5YScgOiAnI2ZmNmI2YicsXG4gICAgICAgIHRlcm06ICdleHRyZW1lX3BvdmVydHknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdMaWZlIEV4cGVjdGFuY3knLFxuICAgICAgICB2YWw6IGAke3IubGlmZUV4cGVjdGFuY3kudG9GaXhlZCgxKX0geXJzYCxcbiAgICAgICAgcGN0OiAoKHIubGlmZUV4cGVjdGFuY3kgLSA0NSkgLyA0MCkgKiAxMDAsXG4gICAgICAgIGNvbG9yOiAnIzJlZTg5YScsXG4gICAgICAgIHRlcm06ICdsaWZlX2V4cGVjdGFuY3knLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdJbmNvbWUgLyBQZXJzb24nLFxuICAgICAgICB2YWw6IGAkJHtyLmdkcFBlckNhcGl0YS50b0xvY2FsZVN0cmluZygpfWAsXG4gICAgICAgIHBjdDogTWF0aC5taW4oMTAwLCAoTWF0aC5sb2coci5nZHBQZXJDYXBpdGEpIC8gTWF0aC5sb2coNDAwMDApKSAqIDEwMCksXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICAgIHRlcm06ICdnZHBfcGVyX2NhcGl0YScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogXCJHaXJscycgU2Nob29saW5nXCIsXG4gICAgICAgIHZhbDogYCR7ci5naXJsc1NjaG9vbGluZy50b0ZpeGVkKDApfSVgLFxuICAgICAgICBwY3Q6IHIuZ2lybHNTY2hvb2xpbmcsXG4gICAgICAgIGNvbG9yOiAnI2E3OGJmYScsXG4gICAgICAgIHRlcm06ICdnaXJsc19zY2hvb2xpbmcnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdJbW11bml6YXRpb24nLFxuICAgICAgICB2YWw6IGAke3IuaW1tdW5pemF0aW9uLnRvRml4ZWQoMCl9JWAsXG4gICAgICAgIHBjdDogci5pbW11bml6YXRpb24sXG4gICAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICAgIHRlcm06ICdpbW11bml6YXRpb24nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdTb2xhciAmIEJhbmtpbmcnLFxuICAgICAgICB2YWw6IGAke3IubWljcm9Tb2xhci50b0ZpeGVkKDApfSUgLyAke3IubW9iaWxlQmFua2luZy50b0ZpeGVkKDApfSVgLFxuICAgICAgICBwY3Q6IHIubWljcm9Tb2xhcixcbiAgICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgICAgdGVybTogJ21pY3JvX3NvbGFyJyxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIHRoaXMuc2VsTWV0cmljcy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG0gb2YgbWV0cmljcykge1xuICAgICAgY29uc3QgYm94ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBib3guY2xhc3NOYW1lID0gJ21ldHJpYy1ib3gnO1xuICAgICAgYm94LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy10b3BcIj48c3Bhbj4ke20ubGFiZWx9PC9zcGFuPjxzcGFuPj88L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdmFsXCI+JHttLnZhbH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1iYXJcIj48ZGl2IGNsYXNzPVwibWV0cmljLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7TWF0aC5tYXgoNCwgTWF0aC5taW4oMTAwLCBtLnBjdCkpfSU7YmFja2dyb3VuZDoke20uY29sb3J9XCI+PC9kaXY+PC9kaXY+XG4gICAgICBgO1xuICAgICAgYm94LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuR2xvc3NhcnkobS50ZXJtKSk7XG4gICAgICB0aGlzLnNlbE1ldHJpY3MuYXBwZW5kQ2hpbGQoYm94KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxldmVycyhzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgcmlkID0gc3RhdGUuc2VsZWN0ZWRSZWdpb25JZDtcbiAgICBjb25zdCByZWdpb24gPSBzdGF0ZS5yZWdpb25zW3JpZF07XG4gICAgY29uc3QgYWxsb2MgPSBzdGF0ZS5hbGxvY2F0aW9uc1tyaWRdO1xuICAgIHRoaXMubGV2ZXJzTGlzdC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgbGV2ZXIgb2YgTEVWRVJTKSB7XG4gICAgICBjb25zdCBjb3VudCA9IGFsbG9jW2xldmVyLmlkXTtcbiAgICAgIGNvbnN0IHJvaSA9IGdldENvc3RFZmZlY3RpdmVuZXNzKHJlZ2lvbiwgbGV2ZXIuaWQpO1xuICAgICAgY29uc3Qgc2hvd1JvaSA9IHN0YXRlLnRvb2xzLmNvc3RFZmZlY3RpdmVuZXNzICYmIHN0YXRlLnRvb2xzLmNvc3RFZmZlY3RpdmVuZXNzT247XG5cbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdsZXZlci1yb3cnO1xuICAgICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImxldmVyLWluZm9cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZXItbmFtZVwiPlxuICAgICAgICAgICAgPHNwYW4+JHtsZXZlci5pY29ufSAke2xldmVyLm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgJHtzaG93Um9pID8gYDxzcGFuIGNsYXNzPVwicm9pLWJhZGdlXCI+JHtyb2kubGFiZWx9PC9zcGFuPmAgOiAnJ31cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZXItZGVzY1wiPiR7bGV2ZXIuc2hvcnREZXNjfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0ZXBwZXJcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInN0ZXAtYnRuXCIgZGF0YS1kZWx0YT1cIi0xXCIgJHtjb3VudCA8PSAwID8gJ2Rpc2FibGVkJyA6ICcnfT5cdTIyMTI8L2J1dHRvbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtY291bnRcIj4ke2NvdW50fTwvc3Bhbj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInN0ZXAtYnRuXCIgZGF0YS1kZWx0YT1cIjFcIiAke3N0YXRlLmJ1ZGdldFJlbWFpbmluZyA8PSAwIHx8IGNvdW50ID49IDUgPyAnZGlzYWJsZWQnIDogJyd9Pis8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICByb3cucXVlcnlTZWxlY3RvcignW2RhdGEtZGVsdGE9XCItMVwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYi5vbkFsbG9jYXRlKHJpZCwgbGV2ZXIuaWQsIC0xKTtcbiAgICAgIH0pO1xuICAgICAgcm93LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWRlbHRhPVwiMVwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYi5vbkFsbG9jYXRlKHJpZCwgbGV2ZXIuaWQsIDEpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVyc0xpc3QuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dNb2RhbE92ZXJsYXkoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCdtb2RhbC1vcGVuJyk7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICB9XG5cbiAgb3Blbldhcm11cE1vZGFsKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsS2luZCA9ICd3YXJtdXAnO1xuICAgIHRoaXMuc2hvd01vZGFsT3ZlcmxheSgpO1xuXG4gICAgaWYgKCFzdGF0ZS53YXJtdXBHdWVzcykge1xuICAgICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+UXVpY2sgRmFjdGZ1bG5lc3MgV2FybS1VcCBcdTIwMjIgMSBRdWVzdGlvbjwvZGl2PlxuICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC1oZWFkaW5nXCI+VGVzdCBZb3VyIFdvcmxkdmlldyE8L2gyPlxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgICBCZXR3ZWVuIDxzdHJvbmc+MTk5MCBhbmQgdG9kYXk8L3N0cm9uZz4sIHdoYXQgaGFwcGVuZWQgdG8gdGhlIHNoYXJlIG9mIHRoZSB3b3JsZFx1MjAxOXMgcG9wdWxhdGlvbiBsaXZpbmcgaW4gPHN0cm9uZz5leHRyZW1lIHBvdmVydHk8L3N0cm9uZz4/XG4gICAgICAgIDwvcD5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtmbGV4LWRpcmVjdGlvbjpjb2x1bW47Z2FwOjhweDtcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImNob2ljZS1idG5cIiBkYXRhLWd1ZXNzPVwiZG91YmxlZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj5BLiBJdCBuZWFybHkgZG91YmxlZCBcdUQ4M0RcdURDQzg8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS1zdWJcIj5Nb3JlIHBlb3BsZSBhcmUgaW4gZXh0cmVtZSBwb3ZlcnR5IHRoYW4gaW4gMTk5MDwvc3Bhbj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImNob2ljZS1idG5cIiBkYXRhLWd1ZXNzPVwic2FtZVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj5CLiBJdCBzdGF5ZWQgYWJvdXQgdGhlIHNhbWUgXHUyN0ExXHVGRTBGPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2Utc3ViXCI+Um91Z2hseSB0aGUgc2FtZSBzaGFyZSBvZiB0aGUgd29ybGQ8L3NwYW4+XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJjaG9pY2UtYnRuXCIgZGF0YS1ndWVzcz1cImhhbHZlZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj5DLiBJdCB3YXMgY3V0IGJ5IG1vcmUgdGhhbiBoYWxmIFx1RDgzRFx1RENDOTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2hvaWNlLXN1YlwiPk92ZXIgYSBiaWxsaW9uIHBlb3BsZSByb3NlIG91dCBvZiBleHRyZW1lIHBvdmVydHk8L3NwYW4+XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLWd1ZXNzXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgZyA9IGJ0bi5nZXRBdHRyaWJ1dGUoJ2RhdGEtZ3Vlc3MnKSBhcyAnZG91YmxlZCcgfCAnc2FtZScgfCAnaGFsdmVkJztcbiAgICAgICAgICB0aGlzLmNiLm9uV2FybXVwQW5zd2VyKGcpO1xuICAgICAgICAgIHRoaXMub3Blbldhcm11cE1vZGFsKHN0YXRlKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcmlnaHQgPSBzdGF0ZS53YXJtdXBHdWVzcyA9PT0gJ2hhbHZlZCc7XG4gICAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj5GYWN0ZnVsbmVzcyBSZXZlYWw8L2Rpdj5cbiAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtaGVhZGluZ1wiPiR7cmlnaHQgPyAnXHVEODNDXHVERkFGIFNwb3QgT24hIFlvdSBCZWF0IHRoZSBNeXRoIScgOiAnXHVEODNEXHVERTJFIFN1cnByaXNpbmcgRmFjdCEnfTwvaDI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJmYWN0LWJveFwiPlxuICAgICAgICAgIDxzdHJvbmc+R2xvYmFsIGV4dHJlbWUgcG92ZXJ0eSB3YXMgY3V0IGJ5IE1PUkUgdGhhbiBoYWxmITwvc3Ryb25nPjxici8+XG4gICAgICAgICAgSW4gMTk5MCwgYWJvdXQgPHN0cm9uZz4zOCU8L3N0cm9uZz4gb2YgcGVvcGxlIGxpdmVkIGluIGV4dHJlbWUgcG92ZXJ0eS4gVG9kYXkgaXQgaXMgdW5kZXIgPHN0cm9uZz4xMCU8L3N0cm9uZz5cdTIwMTRkcml2ZW4gYnkgZ2lybHMnIHNjaG9vbGluZywgdmFjY2luZXMsIGNsZWFuIHdhdGVyLCBtb2JpbGUgYmFua2luZywgYW5kIG9mZi1ncmlkIHNvbGFyIVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgICAgTm93IGl0XHUyMDE5cyB5b3VyIHR1cm4gYXMgYSA8c3Ryb25nPkRldmVsb3BtZW50LURhdGEgU3RyYXRlZ2lzdDwvc3Ryb25nPi4gU3RhcnRpbmcgaW4gPHN0cm9uZz4xOTkwPC9zdHJvbmc+LCBpbnZlc3QgYWlkIGFjcm9zcyBmaXZlIGdsb2JhbCByZWdpb25zIHRvIHJlYWNoIG91ciA8c3Ryb25nPjIwMzAgQ29udmVyZ2VuY2UgVGFyZ2V0PC9zdHJvbmc+IVxuICAgICAgICA8L3A+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4td2FybXVwLWdvXCIgdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicHJpbWFyeS1jdGFcIj5CZWdpbiAxOTkwIFNpbXVsYXRpb24gXHUyMTkyPC9idXR0b24+XG4gICAgICBgO1xuICAgICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvcignI2J0bi13YXJtdXAtZ28nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICB0aGlzLmNiLm9uV2FybXVwQ29udGludWUoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb3BlbkV4cGxhbmF0aW9uTW9kYWwoZXhwOiBFeHBsYW5hdGlvblBvcHVwKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbEtpbmQgPSAnZXhwbGFuYXRpb24nO1xuICAgIHRoaXMuc2hvd01vZGFsT3ZlcmxheSgpO1xuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXJcIj4ke2V4cC5raWNrZXJ9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC1oZWFkaW5nXCI+JHtleHAudGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7ZXhwLmJvZHl9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cImZhY3QtYm94XCI+JHtleHAuZmFjdH08L2Rpdj5cbiAgICAgIDxidXR0b24gaWQ9XCJidG4tZXhwLW9rXCIgdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicHJpbWFyeS1jdGFcIj5Hb3QgSXQhIENvbnRpbnVlPC9idXR0b24+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjYnRuLWV4cC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYi5vbkRpc21pc3NFeHBsYW5hdGlvbigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuSHVyZGxlTW9kYWwoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGh1cmRsZSA9IHN0YXRlLmFjdGl2ZUh1cmRsZTtcbiAgICBpZiAoIWh1cmRsZSkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlTW9kYWxLaW5kID0gJ2h1cmRsZSc7XG4gICAgdGhpcy5zaG93TW9kYWxPdmVybGF5KCk7XG5cbiAgICBjb25zdCByZWdpb24gPSBzdGF0ZS5yZWdpb25zW2h1cmRsZS50YXJnZXRSZWdpb25JZF07XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiIHN0eWxlPVwiY29sb3I6dmFyKC0tYWNjZW50LWNvcmFsKVwiPlx1MjZBMFx1RkUwRiAke2h1cmRsZS5raWNrZXJ9IFx1MjAyMiAke3N0YXRlLnllYXJ9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC1oZWFkaW5nXCI+JHtodXJkbGUudGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7aHVyZGxlLmRlc2NyaXB0aW9ufTwvcD5cbiAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTNweDtjb2xvcjp2YXIoLS1hY2NlbnQtY3lhbik7XCI+XG4gICAgICAgIEFmZmVjdGVkIFJlZ2lvbjogPHN0cm9uZz4ke3JlZ2lvbi5uYW1lfTwvc3Ryb25nPiBcdTIwMjIgWW91ciBFbWVyZ2VuY3kgUmVzZXJ2ZTogPHN0cm9uZz5cdUQ4M0RcdURFRTFcdUZFMEYgJHtzdGF0ZS5lbWVyZ2VuY3lSZXNlcnZlfTwvc3Ryb25nPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGlkPVwiaHVyZGxlLWNob2ljZXNcIiBzdHlsZT1cImRpc3BsYXk6ZmxleDtmbGV4LWRpcmVjdGlvbjpjb2x1bW47Z2FwOjhweDtcIj48L2Rpdj5cbiAgICBgO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvcignI2h1cmRsZS1jaG9pY2VzJykhO1xuICAgIGZvciAoY29uc3QgY2hvaWNlIG9mIGh1cmRsZS5jaG9pY2VzKSB7XG4gICAgICBjb25zdCBhdmFpbGFibGUgPSBjYW5Vc2VIdXJkbGVDaG9pY2Uoc3RhdGUsIGh1cmRsZS50YXJnZXRSZWdpb25JZCwgY2hvaWNlKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hvaWNlLWJ0bic7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhYXZhaWxhYmxlO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj4ke2Nob2ljZS50aXRsZX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2hvaWNlLXN1YlwiPiR7Y2hvaWNlLnN1YnRpdGxlfSR7IWF2YWlsYWJsZSA/ICcgKE5vdCB5ZXQgdW5sb2NrZWQgLyBpbnN1ZmZpY2llbnQgcmVzZXJ2ZSknIDogJyd9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHRoaXMuY2Iub25SZXNvbHZlSHVyZGxlKGNob2ljZSk7XG4gICAgICB9KTtcbiAgICAgIGNvbnRhaW5lci5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIG9wZW5HbG9zc2FyeShoaWdobGlnaHRJZD86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWxLaW5kID0gJ2dsb3NzYXJ5JztcbiAgICB0aGlzLnNob3dNb2RhbE92ZXJsYXkoKTtcbiAgICBjb25zdCBpdGVtcyA9IGhpZ2hsaWdodElkXG4gICAgICA/IEdMT1NTQVJZLmZpbHRlcigoZykgPT4gZy5pZCA9PT0gaGlnaGxpZ2h0SWQpLmNvbmNhdChcbiAgICAgICAgICBHTE9TU0FSWS5maWx0ZXIoKGcpID0+IGcuaWQgIT09IGhpZ2hsaWdodElkKSxcbiAgICAgICAgKVxuICAgICAgOiBHTE9TU0FSWTtcblxuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXItcm93XCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPlBsYWluLUxhbmd1YWdlIERhdGEgR3VpZGU8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC1oZWFkaW5nXCI+XHVEODNEXHVEQ0Q2IFN0cmF0ZWdpc3QgR2xvc3Nhcnk8L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1nbG9zcy1jbG9zZVwiIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1vZGFsLWNsb3NlLWJ0blwiPlx1MjcxNSBDbG9zZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3Nhcnktc2Nyb2xsXCI+XG4gICAgICAgICR7aXRlbXNcbiAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgKGcsIGkpID0+IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiIHN0eWxlPVwiJHtoaWdobGlnaHRJZCAmJiBpID09PSAwID8gJ2JvcmRlci1jb2xvcjp2YXIoLS1hY2NlbnQtZ3JlZW4pO2JhY2tncm91bmQ6cmdiYSgxNiw1Niw0OCwwLjQ1KTsnIDogJyd9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7Zy50ZXJtfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Zy5zaG9ydERlZn08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1leFwiPlx1RDgzQ1x1REYwRCAke2cucmVhbFdvcmxkRXhhbXBsZX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCxcbiAgICAgICAgICApXG4gICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjYnRuLWdsb3NzLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HYW1lT3Zlck1vZGFsKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsS2luZCA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zaG93TW9kYWxPdmVybGF5KCk7XG4gICAgY29uc3QgZ2xvYmFsID0gY29tcHV0ZUdsb2JhbE1ldHJpY3Moc3RhdGUucmVnaW9ucyk7XG5cbiAgICBjb25zdCByYW5rID1cbiAgICAgIHN0YXRlLnNjb3JlID49IDkwMFxuICAgICAgICA/ICdcdUQ4M0NcdURGMUYgR2xvYmFsIENvbnZlcmdlbmNlIEFyY2hpdGVjdCdcbiAgICAgICAgOiBzdGF0ZS5zY29yZSA+PSA3MDBcbiAgICAgICAgICA/ICdcdUQ4M0RcdURFODAgUHJvZ3Jlc3MgQ2F0YWx5c3QnXG4gICAgICAgICAgOiAnXHVEODNEXHVEQ0NBIERldmVsb3BtZW50IERhdGEgRXhwbG9yZXInO1xuXG4gICAgY29uc3QgZ3Vlc3NUZXh0ID1cbiAgICAgIHN0YXRlLndhcm11cEd1ZXNzID09PSAnaGFsdmVkJ1xuICAgICAgICA/ICdZb3UgZ3Vlc3NlZCBjb3JyZWN0bHkgYXQgdGhlIHN0YXJ0IHRoYXQgZXh0cmVtZSBwb3ZlcnR5IHdhcyBjdXQgaW4gaGFsZiEnXG4gICAgICAgIDogJ0F0IHRoZSBzdGFydCwgbGlrZSBtb3N0IHBlb3BsZSwgeW91IHVuZGVyZXN0aW1hdGVkIGhvdyBmYXN0IHRoZSB3b3JsZCBjYW4gaW1wcm92ZVx1MjAxNGFuZCBub3cgeW91IGp1c3QgcHJvdmVkIGhvdyBpdCBoYXBwZW5zISc7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+MjAzMCBGYWN0ZnVsbmVzcyBSZXBvcnQ8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLWhlYWRpbmdcIj4ke3N0YXRlLndvbiA/ICdcdUQ4M0NcdURGODkgQ29udmVyZ2VuY2UgVGFyZ2V0IFJlYWNoZWQhJyA6ICdcdUQ4M0NcdURGMEQgMjAzMCBQcm9ncmVzcyBTdW1tYXJ5J308L2gyPlxuICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxNXB4O2NvbG9yOnZhcigtLWFjY2VudC1hbWJlcik7Zm9udC1mYW1pbHk6dmFyKC0tZm9udC1kaXNwbGF5KTtcIj4ke3Jhbmt9IFx1MjAyMiBTY29yZTogJHtzdGF0ZS5zY29yZX08L2Rpdj5cblxuICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1ncmlkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJiaWdcIj4ke2dsb2JhbC5leHRyZW1lUG92ZXJ0eS50b0ZpeGVkKDEpfSU8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGJsXCI+WW91ciAyMDMwIFBvdmVydHk8YnIvPihHb2FsICZsdDsxNSUgXHUyMDIyIFJlYWwgfiR7UkVBTF9XT1JMRF9CRU5DSE1BUktTLnBvdmVydHlUb2RheX0lKTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJpZ1wiPiR7Z2xvYmFsLmxpZmVFeHBlY3RhbmN5LnRvRml4ZWQoMSl9eTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYmxcIj5Zb3VyIExpZmUgRXhwZWN0YW5jeTxici8+KEdvYWwgNzJ5IFx1MjAyMiBSZWFsICR7UkVBTF9XT1JMRF9CRU5DSE1BUktTLmxpZmVFeHBUb2RheX15KTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJpZ1wiPiR7Z2xvYmFsLmdpcmxzU2Nob29saW5nLnRvRml4ZWQoMCl9JTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYmxcIj5HaXJscycgU2Nob29saW5nPGJyLz4oR29hbCA4NSUgXHUyMDIyIFJlYWwgJHtSRUFMX1dPUkxEX0JFTkNITUFSS1MuZ2lybHNTY2hvb2xUb2RheX0lKTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwiZmFjdC1ib3hcIj5cbiAgICAgICAgPHN0cm9uZz5GYWN0ZnVsbmVzcyBUYWtlYXdheTo8L3N0cm9uZz4gJHtndWVzc1RleHR9PGJyLz5cbiAgICAgICAgWW91IHdlYXRoZXJlZCA8c3Ryb25nPiR7c3RhdGUuY3Jpc2VzV2VhdGhlcmVkfTwvc3Ryb25nPiByZWdpb25hbCBodXJkbGVzIHdoaWxlIGxpZnRpbmcgZ2xvYmFsIGF2ZXJhZ2UgaW5jb21lIHRvIDxzdHJvbmc+JCR7Z2xvYmFsLmdkcFBlckNhcGl0YS50b0xvY2FsZVN0cmluZygpfTwvc3Ryb25nPi5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8YnV0dG9uIGlkPVwiYnRuLXBsYXktYWdhaW5cIiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJwcmltYXJ5LWN0YVwiPlBsYXkgQWdhaW4gKDE5OTAgXHUyMTkyIDIwMzApPC9idXR0b24+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3IoJyNidG4tcGxheS1hZ2FpbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYi5vblJlc3RhcnQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbEtpbmQgPSBudWxsO1xuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgnbW9kYWwtb3BlbicpO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENoYXJ0UmVuZGVyZXIgfSBmcm9tICcuL2NoYXJ0UmVuZGVyZXInO1xuaW1wb3J0IHsgUkVHSU9OX09SREVSIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7XG4gIGFkanVzdEFsbG9jYXRpb24sXG4gIGFkdmFuY2VTaW11bGF0aW9uVHVybixcbiAgY29tcHV0ZUdsb2JhbE1ldHJpY3MsXG4gIGNyZWF0ZUluaXRpYWxTdGF0ZSxcbn0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEh1cmRsZUNob2ljZSwgTGV2ZXJJZCwgUmVnaW9uSWQsIFNpbXVsYXRpb25TdGF0ZSwgVmlld01vZGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuXG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdncmVhdF9jb252ZXJnZW5jZV9oaWdoX3Njb3JlJztcblxuY2xhc3MgR3JlYXRDb252ZXJnZW5jZUFwcCB7XG4gIHByaXZhdGUgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZTtcbiAgcHJpdmF0ZSByZW5kZXJlcjogQ2hhcnRSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuICBwcml2YXRlIHVpOiBHYW1lVUk7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRzID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtb2RhbERlbGF5VGltZXIgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5zdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZSgwKTtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IENoYXJ0UmVuZGVyZXIodGhpcy5jYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG5cbiAgICB0aGlzLnVpID0gbmV3IEdhbWVVSSh7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0RnJvbVRpdGxlKCksXG4gICAgICBvbldhcm11cEFuc3dlcjogKGd1ZXNzKSA9PiB0aGlzLmhhbmRsZVdhcm11cEFuc3dlcihndWVzcyksXG4gICAgICBvbldhcm11cENvbnRpbnVlOiAoKSA9PiB0aGlzLmVudGVyUGxheWluZygpLFxuICAgICAgb25TZWxlY3RSZWdpb246IChpZCkgPT4gdGhpcy5zZWxlY3RSZWdpb24oaWQpLFxuICAgICAgb25BbGxvY2F0ZTogKHJpZCwgbGV2ZXIsIGRlbHRhKSA9PiB0aGlzLmFsbG9jYXRlKHJpZCwgbGV2ZXIsIGRlbHRhKSxcbiAgICAgIG9uQWR2YW5jZVR1cm46ICgpID0+IHRoaXMuYWR2YW5jZVR1cm4oKSxcbiAgICAgIG9uU2V0Vmlld01vZGU6IChtb2RlKSA9PiB0aGlzLnNldFZpZXdNb2RlKG1vZGUpLFxuICAgICAgb25Ub2dnbGVGb3JlY2FzdGVyOiAoKSA9PiB0aGlzLnRvZ2dsZUZvcmVjYXN0ZXIoKSxcbiAgICAgIG9uVG9nZ2xlQ29zdEVmZjogKCkgPT4gdGhpcy50b2dnbGVDb3N0RWZmKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25SZXNvbHZlSHVyZGxlOiAoY2hvaWNlKSA9PiB0aGlzLnJlc29sdmVIdXJkbGUoY2hvaWNlKSxcbiAgICAgIG9uRGlzbWlzc0V4cGxhbmF0aW9uOiAoKSA9PiB0aGlzLmRpc21pc3NFeHBsYW5hdGlvbigpLFxuICAgICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHRoaXMuc2tpcFR1dG9yaWFsKCksXG4gICAgICBvblJlc3RhcnQ6ICgpID0+IHRoaXMucmVzdGFydEdhbWUoKSxcbiAgICB9KTtcblxuICAgIHRoaXMuYmluZENhbnZhc0V2ZW50cygpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpKTtcbiAgICBjb25zdCBzdGFnZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlJyk7XG4gICAgaWYgKHN0YWdlRWwgJiYgdHlwZW9mIFJlc2l6ZU9ic2VydmVyICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgY29uc3Qgcm8gPSBuZXcgUmVzaXplT2JzZXJ2ZXIoKCkgPT4gdGhpcy5yZW5kZXJlci5yZXNpemUoKSk7XG4gICAgICByby5vYnNlcnZlKHN0YWdlRWwpO1xuICAgIH1cblxuICAgIC8vIExvYWQgZm9udHMgY2xlYW5seSBiZWZvcmUgZmlyc3QgdGV4dCBkcmF3IGlmIHN1cHBvcnRlZFxuICAgIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oKCkgPT4gdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zdGF0ZSkpO1xuICAgIH1cblxuICAgIC8vIExvYWQgc2F2ZWQgaGlnaCBzY29yZSBmcm9tIHBsYXRmb3JtIHN0b3JhZ2VcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc2F2ZWRCZXN0ID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oSElHSF9TQ09SRV9LRVksIDApO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZEJlc3QpICYmIHNhdmVkQmVzdCA+IDApIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5oaWdoU2NvcmUgPSBzYXZlZEJlc3Q7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBzYWZlbHkgdG8gMFxuICAgIH1cblxuICAgIHRoaXMuYXVkaW8uaW5pdCgpO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZUxhYmVsKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcblxuICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5sb29wKHRoaXMubGFzdFRzKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENhbnZhc0V2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3QoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKGhpdCkge1xuICAgICAgICB0aGlzLnNlbGVjdFJlZ2lvbihoaXQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc2V0SG92ZXJlZFJlZ2lvbihoaXQpO1xuICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gaGl0ID8gJ3BvaW50ZXInIDogJ2RlZmF1bHQnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5zZXRIb3ZlcmVkUmVnaW9uKG51bGwpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGF0ZS5hY3RpdmVIdXJkbGUpIHJldHVybjtcbiAgICAgIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzUnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlLmtleSkgLSAxO1xuICAgICAgICB0aGlzLnNlbGVjdFJlZ2lvbihSRUdJT05fT1JERVJbaWR4XSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgICB0aGlzLnNldFZpZXdNb2RlKHRoaXMuc3RhdGUudmlld01vZGUgPT09ICdjaGFydCcgPyAnbWFwJyA6ICdjaGFydCcpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZycpIHtcbiAgICAgICAgdGhpcy51aS5vcGVuR2xvc3NhcnkoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRGcm9tVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncmlzZScpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXYXJtdXBBbnN3ZXIoZ3Vlc3M6ICdkb3VibGVkJyB8ICdzYW1lJyB8ICdoYWx2ZWQnKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc3RhdGUud2FybXVwR3Vlc3MgPSBndWVzcztcbiAgICB0aGlzLmF1ZGlvLnBsYXkoZ3Vlc3MgPT09ICdoYWx2ZWQnID8gJ21pbGVzdG9uZScgOiAnY2xpY2snKTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgncmlzZScpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHNlbGVjdFJlZ2lvbihpZDogUmVnaW9uSWQpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkUmVnaW9uSWQgPSBpZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMS4wNSk7XG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfVxuICAgIHRoaXMudWkuc3luYyh0aGlzLnN0YXRlKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgYWxsb2NhdGUocmVnaW9uSWQ6IFJlZ2lvbklkLCBsZXZlcjogTGV2ZXJJZCwgZGVsdGE6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG9rID0gYWRqdXN0QWxsb2NhdGlvbih0aGlzLnN0YXRlLCByZWdpb25JZCwgbGV2ZXIsIGRlbHRhKTtcbiAgICBpZiAoIW9rKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5hdWRpby5wbGF5KGRlbHRhID4gMCA/ICdhbGxvYycgOiAncmVmdW5kJyk7XG4gICAgaWYgKGRlbHRhID4gMCAmJiB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAzO1xuICAgIH1cbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGFkdmFuY2VUdXJuKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUuYWN0aXZlSHVyZGxlKSByZXR1cm47XG5cbiAgICAvLyBDYXB0dXJlIHByZXZpb3VzIHBvc2l0aW9ucyBmb3IgZ2xvd2luZyBncmVlbiB0cmFqZWN0b3J5IGFuaW1hdGlvblxuICAgIGNvbnN0IHByZXZTbmFwc2hvdHMgPSB7fSBhcyBSZWNvcmQ8UmVnaW9uSWQsIHsgZ2RwOiBudW1iZXI7IGxpZmU6IG51bWJlciB9PjtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgcHJldlNuYXBzaG90c1tpZF0gPSB7XG4gICAgICAgIGdkcDogdGhpcy5zdGF0ZS5yZWdpb25zW2lkXS5nZHBQZXJDYXBpdGEsXG4gICAgICAgIGxpZmU6IHRoaXMuc3RhdGUucmVnaW9uc1tpZF0ubGlmZUV4cGVjdGFuY3ksXG4gICAgICB9O1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA+IDApIHtcbiAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMDsgLy8gQ29tcGxldGVkIGludGVyYWN0aXZlIHR1dG9yaWFsIVxuICAgIH1cblxuICAgIGFkdmFuY2VTaW11bGF0aW9uVHVybih0aGlzLnN0YXRlKTtcbiAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJUdXJuVHJhbnNpdGlvbihwcmV2U25hcHNob3RzLCB0aGlzLnN0YXRlKTtcbiAgICB0aGlzLm1vZGFsRGVsYXlUaW1lciA9IDEuMTU7XG5cbiAgICBpZiAoKHRoaXMuc3RhdGUuc2NyZWVuIGFzIHN0cmluZykgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndmljdG9yeScpO1xuICAgICAgc2F2ZVN0YXRlKEhJR0hfU0NPUkVfS0VZLCB0aGlzLnN0YXRlLmhpZ2hTY29yZSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5hY3RpdmVIdXJkbGUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYWxlcnQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYW55U3BlY2lhbCA9XG4gICAgICAgIHRoaXMuc3RhdGUubGFzdFR1cm5EZWx0YXMgJiZcbiAgICAgICAgUkVHSU9OX09SREVSLnNvbWUoXG4gICAgICAgICAgKGlkKSA9PlxuICAgICAgICAgICAgdGhpcy5zdGF0ZS5sYXN0VHVybkRlbHRhcyFbaWRdLmxlYXBmcm9nVHJpZ2dlcmVkIHx8XG4gICAgICAgICAgICB0aGlzLnN0YXRlLmxhc3RUdXJuRGVsdGFzIVtpZF0uY29tcG91bmRpbmdUcmlnZ2VyZWQsXG4gICAgICAgICk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoYW55U3BlY2lhbCA/ICdtaWxlc3RvbmUnIDogJ3Jpc2UnKTtcbiAgICB9XG5cbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSwgdHJ1ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0Vmlld01vZGUobW9kZTogVmlld01vZGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS52aWV3TW9kZSA9PT0gbW9kZSkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUudmlld01vZGUgPSBtb2RlO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlRm9yZWNhc3RlcigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnRvb2xzLnRyZW5kRm9yZWNhc3Rlck9uID0gIXRoaXMuc3RhdGUudG9vbHMudHJlbmRGb3JlY2FzdGVyT247XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMudWkuc3luYyh0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlQ29zdEVmZigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnRvb2xzLmNvc3RFZmZlY3RpdmVuZXNzT24gPSAhdGhpcy5zdGF0ZS50b29scy5jb3N0RWZmZWN0aXZlbmVzc09uO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnVpLnVwZGF0ZU11dGVMYWJlbChtdXRlZCk7XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVIdXJkbGUoY2hvaWNlOiBIdXJkbGVDaG9pY2UpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUuYWN0aXZlSHVyZGxlKSByZXR1cm47XG4gICAgY29uc3QgcmlkID0gdGhpcy5zdGF0ZS5hY3RpdmVIdXJkbGUudGFyZ2V0UmVnaW9uSWQ7XG4gICAgY2hvaWNlLmFwcGx5KHRoaXMuc3RhdGUsIHJpZCk7XG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVIdXJkbGUgPSBudWxsO1xuICAgIHRoaXMuYXVkaW8ucGxheShjaG9pY2UuaWQgPT09ICdhYnNvcmInID8gJ3JlZnVuZCcgOiAnbWlsZXN0b25lJyk7XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuc3RhdGUpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGRpc21pc3NFeHBsYW5hdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnBlbmRpbmdFeHBsYW5hdGlvbnMuc2hpZnQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnVpLnN5bmModGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIHJlc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IGJlc3QgPSB0aGlzLnN0YXRlLmhpZ2hTY29yZTtcbiAgICB0aGlzLnN0YXRlID0gY3JlYXRlSW5pdGlhbFN0YXRlKGJlc3QpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLm1vZGFsRGVsYXlUaW1lciA9IDA7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdyaXNlJyk7XG4gICAgdGhpcy51aS5zeW5jKHRoaXMuc3RhdGUpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnVwZGF0ZShkdCk7XG4gICAgICBpZiAodGhpcy5tb2RhbERlbGF5VGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMubW9kYWxEZWxheVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5tb2RhbERlbGF5VGltZXIgLSBkdCk7XG4gICAgICAgIGlmICh0aGlzLm1vZGFsRGVsYXlUaW1lciA9PT0gMCkge1xuICAgICAgICAgIHRoaXMudWkuc3luYyh0aGlzLnN0YXRlLCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAodHM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IGdsb2JhbCA9IGNvbXB1dGVHbG9iYWxNZXRyaWNzKHRoaXMuc3RhdGUucmVnaW9ucyk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMuc3RhdGUuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc3RhdGUuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5zdGF0ZS5lbWVyZ2VuY3lSZXNlcnZlLFxuICAgICAgeWVhcjogdGhpcy5zdGF0ZS55ZWFyLFxuICAgICAgdHVybjogdGhpcy5zdGF0ZS50dXJuLFxuICAgICAgYnVkZ2V0UmVtYWluaW5nOiB0aGlzLnN0YXRlLmJ1ZGdldFJlbWFpbmluZyxcbiAgICAgIGVtZXJnZW5jeVJlc2VydmU6IHRoaXMuc3RhdGUuZW1lcmdlbmN5UmVzZXJ2ZSxcbiAgICAgIGdsb2JhbFBvdmVydHk6IGdsb2JhbC5leHRyZW1lUG92ZXJ0eSxcbiAgICAgIGdsb2JhbExpZmVFeHBlY3RhbmN5OiBnbG9iYWwubGlmZUV4cGVjdGFuY3ksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc2VsZWN0ZWRSZWdpb246IHRoaXMuc3RhdGUuc2VsZWN0ZWRSZWdpb25JZCxcbiAgICAgICAgdmlld01vZGU6IHRoaXMuc3RhdGUudmlld01vZGUsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGdsb2JhbCA9IGNvbXB1dGVHbG9iYWxNZXRyaWNzKHRoaXMuc3RhdGUucmVnaW9ucyk7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc3RhdGUuc2NyZWVuLFxuICAgICAgICBzY29yZTogdGhpcy5zdGF0ZS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHRoaXMuc3RhdGUuZW1lcmdlbmN5UmVzZXJ2ZSxcbiAgICAgICAgeWVhcjogdGhpcy5zdGF0ZS55ZWFyLFxuICAgICAgICB0dXJuOiB0aGlzLnN0YXRlLnR1cm4sXG4gICAgICAgIGJ1ZGdldFJlbWFpbmluZzogdGhpcy5zdGF0ZS5idWRnZXRSZW1haW5pbmcsXG4gICAgICAgIGVtZXJnZW5jeVJlc2VydmU6IHRoaXMuc3RhdGUuZW1lcmdlbmN5UmVzZXJ2ZSxcbiAgICAgICAgZ2xvYmFsUG92ZXJ0eTogZ2xvYmFsLmV4dHJlbWVQb3ZlcnR5LFxuICAgICAgICBnbG9iYWxMaWZlRXhwZWN0YW5jeTogZ2xvYmFsLmxpZmVFeHBlY3RhbmN5LFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBzZWxlY3RlZFJlZ2lvbjogdGhpcy5zdGF0ZS5zZWxlY3RlZFJlZ2lvbklkLFxuICAgICAgICAgIHZpZXdNb2RlOiB0aGlzLnN0YXRlLnZpZXdNb2RlLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RSZWdpb246IChpZDogUmVnaW9uSWQpID0+IHRoaXMuc2VsZWN0UmVnaW9uKGlkKSxcbiAgICAgIGFsbG9jYXRlOiAocmlkOiBSZWdpb25JZCwgbGV2ZXI6IExldmVySWQsIGRlbHRhOiBudW1iZXIpID0+XG4gICAgICAgIHRoaXMuYWxsb2NhdGUocmlkLCBsZXZlciwgZGVsdGEpLFxuICAgICAgYWR2YW5jZVR1cm46ICgpID0+IHRoaXMuYWR2YW5jZVR1cm4oKSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBHcmVhdENvbnZlcmdlbmNlQXBwKCk7XG5hcHAuYm9vdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFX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
