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

  // ../tmp/pf-build-phaser-shim-jMN3Hi/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jMN3Hi/phaser-global-shim.cjs"(exports, module) {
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

  // src/education.ts
  var TUTORIAL_STEPS = [
    {
      id: "tut_1",
      tag: "Tutorial 1 / 4",
      title: "Welcome to the Archipelago!",
      body: "Player 1 (Teal Fleet) and Player 2 (Coral Fleet) share one coastal bay for 10 seasons. Every fish caught earns coins \u2014 but if both fleets race to take too many, the whole fishery can collapse!",
      vocab: "Shared Resource (The Commons): A natural resource like a fishery, forest, or clean lake that a community uses together.",
      isTutorial: true,
      stepIndex: 0,
      totalSteps: 4
    },
    {
      id: "tut_2",
      tag: "Tutorial 2 / 4",
      title: "The Fish-Stock Renewal Curve",
      body: "Fish populations reproduce naturally between seasons! Notice the bell-shaped curve: fish regrow fastest when the bay is around half full. If fish stock drops too low, the water turns murky and recovery slows down.",
      vocab: "Maximum Sustainable Yield (MSY): The sweet-spot harvest that lets nature replace every fish you catch, season after season.",
      isTutorial: true,
      stepIndex: 1,
      totalSteps: 4
    },
    {
      id: "tut_3",
      tag: "Tutorial 3 / 4",
      title: "The Commons Treaty Table",
      body: "Before each season, both fleets meet at the Treaty Table to vote on a Seasonal Catch Quota. If you both agree, the rule takes effect! If you disagree, the bay defaults to Open Access (no limits).",
      vocab: "Cooperative Governance: Local rules agreed upon by the people who depend on a resource, rather than an unmanaged free-for-all.",
      isTutorial: true,
      stepIndex: 2,
      totalSteps: 4
    },
    {
      id: "tut_4",
      tag: "Tutorial 4 / 4",
      title: "Sailing & Catching Fish",
      body: "During the 20-second Fishing Season, steer your boats into shimmering fish schools! P1 uses WASD + Space; P2 uses Arrow Keys + Enter. You can also tap or click anywhere on the water to steer!",
      vocab: "Goal: Reach Season 10 with a healthy, thriving bay to unlock the Endless Jubilee Coastal Festival!",
      isTutorial: true,
      stepIndex: 3,
      totalSteps: 4
    }
  ];
  var SYSTEM_POPUPS = {
    monitoring: {
      id: "monitoring",
      tag: "New Governance Tool \u2014 Season 2",
      title: "Community Monitoring Unlocked!",
      body: "Agreements only work when everyone knows the rules are being followed! Turning ON Community Monitoring places patrol buoys around the bay for 15 coins per fleet. Anyone caught overfishing faces graduated consequences.",
      vocab: "Transparent Monitoring: Community members checking catches openly so cooperative players can trust that nobody is cheating."
    },
    sanctuary: {
      id: "sanctuary",
      tag: "New Ecological Tool \u2014 Season 3",
      title: "Marine Sanctuaries Unlocked!",
      body: "You can now cooperatively invest 35 coins to build Marine Sanctuary & Hatchery zones! Protected buoys create safe breeding habitats that raise the bay\u2019s Carrying Capacity and speed up fish renewal.",
      vocab: 'Ecological Recovery Zone: A protected "no-take" area where marine life grows safely and spills over into nearby fishing waters.'
    },
    sanction: {
      id: "sanction",
      tag: "Accountability Rule",
      title: "Graduated Accountability Triggered!",
      body: "A fleet broke the agreed seasonal quota while Community Monitoring was active! Instead of harsh instant bans, fair communities use graduated sanctions: 1st offense = Warning, 2nd = Coin Fine, 3rd+ = Restricted Nets next season.",
      vocab: "Graduated Sanctions: Fair, step-by-step penalties that start gentle for honest mistakes and grow firmer for repeated rule-breaking."
    },
    murky: {
      id: "murky",
      tag: "Ecological Warning",
      title: "Murky Waters \u2014 Low Fish Stock!",
      body: "Look at the bay! When fish stock drops low, coastal ecosystems lose balance and the water turns murky. Consider voting for a Conservation Quota or funding a Marine Sanctuary so the population can bounce back.",
      vocab: "Carrying Capacity (K): The maximum number of fish an ecosystem can healthy support without running out of food or habitat."
    },
    jubilee: {
      id: "jubilee",
      tag: "Victory \u2014 Endless Jubilee!",
      title: "Grand Coastal Festival Unlocked!",
      body: "Congratulations, Commons Stewards! You guided the archipelago through all 10 seasons without collapsing the bay. Festive lanterns now light the harbor, and bonus Jubilee Parade Boats will sail through every season for extra festival points!",
      vocab: "Sustainable Commons: Real-world fishing villages and forestry guilds have sustained shared resources for centuries using these exact cooperative principles."
    },
    glossary: {
      id: "glossary",
      tag: "Steward\u2019s Field Guide",
      title: "Key Economics & Ecology Terms",
      body: "\u2022 Carrying Capacity (K): Max fish the bay can hold.\n\u2022 MSY (Maximum Sustainable Yield): Highest harvest nature can replace each season.\n\u2022 Open Access: No rules\u2014often causes Tragedy of the Commons.\n\u2022 Graduated Sanctions: Warning \u2192 Fine \u2192 Restricted Nets.\n\u2022 Marine Sanctuary: Protected hatchery zone boosting regrowth.",
      vocab: "Controls \u2014 P1 Teal: WASD + Space | P2 Coral: Arrows + Enter | Mouse/Touch: Tap water to steer active fleet & tap Cast Net!"
    }
  };

  // src/scenes/ArchipelagoScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/simulation.ts
  var BASE_CARRYING_CAPACITY = 1e3;
  var BASE_GROWTH_RATE = 0.52;
  var SANCTUARY_CAPACITY_BONUS = 100;
  var SANCTUARY_GROWTH_BONUS = 0.08;
  var MAX_SANCTUARIES = 3;
  var MONITORING_COST_PER_FLEET = 15;
  var SANCTUARY_COST = 35;
  var COIN_PER_FISH = 1;
  var SEASON_DURATION_SECONDS = 20;
  function createInitialState() {
    return {
      screen: "title",
      season: 1,
      maxSeasons: 10,
      jubileeActive: false,
      stock: 600,
      baseCarryingCapacity: BASE_CARRYING_CAPACITY,
      trust: 100,
      seasonTimeLeft: SEASON_DURATION_SECONDS,
      seasonDuration: SEASON_DURATION_SECONDS,
      players: [
        {
          id: 1,
          name: "Teal Fleet",
          coins: 50,
          seasonCatch: 0,
          totalCatch: 0,
          festivalPoints: 0,
          vote: "moderate",
          ready: false,
          offenses: 0,
          violatedThisSeason: false,
          restricted: false,
          x: 320,
          y: 360,
          angle: 0
        },
        {
          id: 2,
          name: "Coral Fleet",
          coins: 50,
          seasonCatch: 0,
          totalCatch: 0,
          festivalPoints: 0,
          vote: "moderate",
          ready: false,
          offenses: 0,
          violatedThisSeason: false,
          restricted: false,
          x: 680,
          y: 360,
          angle: 0
        }
      ],
      treaty: {
        activeQuota: "moderate",
        quotaLimitPerFleet: 65,
        monitoringEnabled: false,
        sanctuaries: 0,
        agreed: true
      },
      history: [],
      seenPopups: {},
      score: 0,
      activeTouchFleet: 1,
      lastSanctionMessages: []
    };
  }
  function getEffectiveCapacity(sanctuaries) {
    return BASE_CARRYING_CAPACITY + sanctuaries * SANCTUARY_CAPACITY_BONUS;
  }
  function getEffectiveGrowthRate(sanctuaries) {
    return BASE_GROWTH_RATE + sanctuaries * SANCTUARY_GROWTH_BONUS;
  }
  function calculateRegrowth(stock, sanctuaries) {
    if (stock <= 0) return 0;
    const K = getEffectiveCapacity(sanctuaries);
    const r = getEffectiveGrowthRate(sanctuaries);
    const allee = stock < 80 ? Math.max(0.25, stock / 80) : 1;
    const raw = r * stock * (1 - stock / K) * allee;
    return Math.max(0, Math.round(raw));
  }
  function getMSY(sanctuaries) {
    const K = getEffectiveCapacity(sanctuaries);
    const r = getEffectiveGrowthRate(sanctuaries);
    return {
      stockAtMsy: Math.round(K / 2),
      maxYield: Math.round(r * K / 4)
    };
  }
  function getQuotaLimitForChoice(choice, sanctuaries) {
    const { maxYield } = getMSY(sanctuaries);
    if (choice === "open") return Infinity;
    if (choice === "moderate") return Math.max(40, Math.round(maxYield * 0.46));
    return Math.max(25, Math.round(maxYield * 0.26));
  }
  function resolveTreatyVotes(state) {
    const [p1, p2] = state.players;
    if (p1.vote === p2.vote) {
      state.treaty.agreed = true;
      state.treaty.activeQuota = p1.vote;
    } else {
      state.treaty.agreed = false;
      state.treaty.activeQuota = "open";
    }
    state.treaty.quotaLimitPerFleet = getQuotaLimitForChoice(
      state.treaty.activeQuota,
      state.treaty.sanctuaries
    );
  }
  function getWaterHealthRatio(state) {
    const K = getEffectiveCapacity(state.treaty.sanctuaries);
    return Math.max(0, Math.min(1, state.stock / (K * 0.65)));
  }
  function getWaterStatusLabel(state) {
    const ratio = getWaterHealthRatio(state);
    if (state.stock <= 0) return "Collapsed Bay";
    if (ratio >= 0.72) return "Vibrant Turquoise";
    if (ratio >= 0.42) return "Fair Coastal";
    if (ratio >= 0.2) return "Murky Warning";
    return "Critical Murk!";
  }
  function finalizeSeason(state, startStock) {
    const [p1, p2] = state.players;
    const sanctionMessages = [];
    const limit = state.treaty.quotaLimitPerFleet;
    let anyViolation = false;
    if (state.treaty.activeQuota !== "open") {
      for (const p of state.players) {
        if (p.seasonCatch > limit) {
          anyViolation = true;
          if (state.treaty.monitoringEnabled) {
            p.offenses += 1;
            if (p.offenses === 1) {
              state.trust = Math.max(0, state.trust - 15);
              sanctionMessages.push(
                `${p.name} exceeded the ${limit}-fish quota (caught ${p.seasonCatch}). Graduated Sanction #1: Official Warning (-15% Trust).`
              );
            } else if (p.offenses === 2) {
              state.trust = Math.max(0, state.trust - 25);
              const fine = Math.min(p.coins, 40);
              p.coins -= fine;
              sanctionMessages.push(
                `${p.name} broke the quota again! Graduated Sanction #2: ${fine}-coin Fine (-25% Trust).`
              );
            } else {
              state.trust = Math.max(0, state.trust - 30);
              const fine = Math.min(p.coins, 50);
              p.coins -= fine;
              p.restricted = true;
              sanctionMessages.push(
                `${p.name} repeatedly broke the quota! Graduated Sanction #3: ${fine}-coin Fine & Restricted Nets next season (-30% Trust).`
              );
            }
          } else {
            state.trust = Math.max(0, state.trust - 12);
            sanctionMessages.push(
              `${p.name} quietly exceeded the quota without monitoring. Rumors erode Community Trust (-12%).`
            );
          }
        } else {
          p.restricted = false;
        }
      }
      if (!anyViolation) {
        state.trust = Math.min(100, state.trust + 10);
      }
    } else {
      p1.restricted = false;
      p2.restricted = false;
      if (p1.seasonCatch + p2.seasonCatch > getMSY(state.treaty.sanctuaries).maxYield * 1.25) {
        state.trust = Math.max(0, state.trust - 10);
      }
    }
    const endStockBeforeGrowth = Math.max(0, Math.round(state.stock));
    const collapsed = endStockBeforeGrowth <= 0;
    const K = getEffectiveCapacity(state.treaty.sanctuaries);
    const regrowth = collapsed ? 0 : calculateRegrowth(endStockBeforeGrowth, state.treaty.sanctuaries);
    const endStockAfterGrowth = collapsed ? 0 : Math.min(K, endStockBeforeGrowth + regrowth);
    state.stock = endStockAfterGrowth;
    state.score = p1.coins + p2.coins + p1.festivalPoints + p2.festivalPoints + Math.round(state.stock * 0.5) + state.trust * 2;
    const record = {
      season: state.season,
      startStock,
      endStockBeforeGrowth,
      regrowth,
      endStockAfterGrowth,
      p1Catch: p1.seasonCatch,
      p2Catch: p2.seasonCatch,
      quotaUsed: state.treaty.activeQuota,
      monitoring: state.treaty.monitoringEnabled,
      sanctuaries: state.treaty.sanctuaries,
      trustAfter: state.trust
    };
    state.history.push(record);
    state.lastSanctionMessages = sanctionMessages;
    const triggeredJubilee = !collapsed && !state.jubileeActive && state.season >= state.maxSeasons;
    if (triggeredJubilee) {
      state.jubileeActive = true;
    }
    let insight = "";
    let insightTone = "good";
    const totalCatch = p1.seasonCatch + p2.seasonCatch;
    if (collapsed) {
      insightTone = "danger";
      insight = "Fishery Collapse! Without enough breeding fish left in the bay, the population cannot recover. This is the classic Tragedy of the Commons \u2014 when open competition drains a shared resource faster than nature can renew it.";
    } else if (triggeredJubilee) {
      insightTone = "good";
      insight = "Endless Jubilee Unlocked! You proved that cooperative quotas, transparent monitoring, and recovery zones can keep a shared coastal fishery thriving forever. Enjoy the Grand Coastal Festival and bonus Jubilee Boats!";
    } else if (endStockAfterGrowth < 220) {
      insightTone = "danger";
      insight = `Dangerously low stock (${endStockAfterGrowth} fish)! The water has turned murky and regrowth dropped to only +${regrowth}. Try a Conservation Quota and fund a Marine Sanctuary next season!`;
    } else if (totalCatch > regrowth + 20) {
      insightTone = "warn";
      insight = `Your fleets caught ${totalCatch} fish, but nature only regrew +${regrowth}. Harvesting faster than renewal shrinks the bay over time.`;
    } else {
      insightTone = "good";
      insight = `Sustainable harvest! Your fleets caught ${totalCatch} fish and the bay naturally regrew +${regrowth} fish (ending at ${endStockAfterGrowth}). Great stewardship!`;
    }
    return { record, sanctionMessages, insight, insightTone, collapsed, triggeredJubilee };
  }

  // src/scenes/ArchipelagoScene.ts
  var ArchipelagoScene = class extends import_phaser.default.Scene {
    simState;
    audio;
    onSeasonFinish;
    onLiveViolation;
    onLowStockWarning;
    onStateTick;
    waterTile;
    murkOverlay;
    gfxUnder;
    gfxOver;
    islands = [];
    sanctuarySprites = [];
    boatSprites;
    boatLabels;
    fishSchools = [];
    jubileeBoats = [];
    festivalRings = [];
    ripples = [];
    floatingTexts = [];
    keysP1;
    keysP2;
    touchTarget = {
      x: 0,
      y: 0,
      active: false
    };
    boatCooldowns = [0, 0];
    autoHarvestTimer = [0, 0];
    wakeTimer = 0;
    fireworkTimer = 0;
    elapsed = 0;
    worldW = 1280;
    worldH = 720;
    lowStockTriggered = false;
    isPaused = false;
    resizeHandler;
    constructor() {
      super("ArchipelagoScene");
    }
    configure(opts) {
      this.simState = opts.simState;
      this.audio = opts.audio;
      this.onSeasonFinish = opts.onSeasonFinish;
      this.onLiveViolation = opts.onLiveViolation;
      this.onLowStockWarning = opts.onLowStockWarning;
      this.onStateTick = opts.onStateTick;
    }
    preload() {
      this.load.image("water_tile", "assets/backgrounds/water_tile.png");
      this.load.image("boat_teal", "assets/sprites/boat_teal.png");
      this.load.image("boat_coral", "assets/sprites/boat_coral.png");
      this.load.image("boat_jubilee", "assets/sprites/boat_jubilee.png");
      this.load.image("island_lush", "assets/sprites/island_lush.png");
      this.load.image("island_rocky", "assets/sprites/island_rocky.png");
      this.load.image("sanctuary_buoy", "assets/sprites/sanctuary_buoy.png");
    }
    create() {
      this.worldW = this.scale.width;
      this.worldH = this.scale.height;
      this.islands = [];
      this.sanctuarySprites = [];
      this.fishSchools = [];
      this.jubileeBoats = [];
      this.festivalRings = [];
      this.ripples = [];
      this.floatingTexts = [];
      this.lowStockTriggered = false;
      this.isPaused = false;
      this.waterTile = this.add.tileSprite(0, 0, this.worldW, this.worldH, "water_tile").setOrigin(0, 0).setTileScale(0.55, 0.55).setDepth(0);
      this.murkOverlay = this.add.rectangle(0, 0, this.worldW, this.worldH, 6049589, 0).setOrigin(0, 0).setDepth(1);
      this.gfxUnder = this.add.graphics().setDepth(3);
      this.gfxOver = this.add.graphics().setDepth(12);
      const islandSpecs = [
        { key: "island_lush", relX: 0.12, relY: 0.24, scale: 0.34, radius: 52 },
        { key: "island_lush", relX: 0.88, relY: 0.74, scale: 0.32, radius: 50 },
        { key: "island_rocky", relX: 0.86, relY: 0.22, scale: 0.36, radius: 34 },
        { key: "island_rocky", relX: 0.14, relY: 0.77, scale: 0.34, radius: 32 }
      ];
      for (const spec of islandSpecs) {
        const sprite = this.add.image(spec.relX * this.worldW, spec.relY * this.worldH, spec.key).setScale(spec.scale).setDepth(5);
        this.islands.push({
          sprite,
          relX: spec.relX,
          relY: spec.relY,
          radius: spec.radius
        });
      }
      const buoyCoords = [
        { relX: 0.5, relY: 0.23 },
        { relX: 0.28, relY: 0.54 },
        { relX: 0.72, relY: 0.54 }
      ];
      for (const bc of buoyCoords) {
        const b = this.add.image(bc.relX * this.worldW, bc.relY * this.worldH, "sanctuary_buoy").setScale(0.22).setDepth(6).setVisible(false);
        b.setData("relX", bc.relX);
        b.setData("relY", bc.relY);
        this.sanctuarySprites.push(b);
      }
      const p1Sprite = this.add.image(this.worldW * 0.36, this.worldH * 0.52, "boat_teal").setScale(0.32).setDepth(9);
      const p2Sprite = this.add.image(this.worldW * 0.64, this.worldH * 0.52, "boat_coral").setScale(0.32).setDepth(9);
      this.boatSprites = [p1Sprite, p2Sprite];
      const p1Label = this.add.text(p1Sprite.x, p1Sprite.y - 38, "P1 Teal", {
        fontFamily: "LilitaOne, VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffffff",
        stroke: "#0a4c54",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(11);
      const p2Label = this.add.text(p2Sprite.x, p2Sprite.y - 38, "P2 Coral", {
        fontFamily: "LilitaOne, VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffffff",
        stroke: "#8a2b14",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(11);
      this.boatLabels = [p1Label, p2Label];
      this.resetBoatPositions();
      this.spawnFishSchools();
      if (this.input.keyboard) {
        this.keysP1 = {
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          cast: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE)
        };
        this.keysP2 = {
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          cast: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.simState.screen !== "playing" || this.isPaused) return;
        this.touchTarget = { x: pointer.x, y: pointer.y, active: true };
        this.tryCastNet(this.simState.activeTouchFleet);
      });
      this.input.on("pointermove", (pointer) => {
        if (pointer.isDown && this.simState.screen === "playing" && !this.isPaused) {
          this.touchTarget = { x: pointer.x, y: pointer.y, active: true };
        }
      });
      this.input.on("pointerup", () => {
        this.touchTarget.active = false;
      });
      this.resizeHandler = (gameSize) => {
        this.handleResize(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.handleResize(this.worldW, this.worldH);
    }
    handleResize(w, h) {
      this.worldW = Math.max(320, w);
      this.worldH = Math.max(240, h);
      if (this.waterTile) {
        this.waterTile.setSize(this.worldW, this.worldH);
      }
      if (this.murkOverlay) {
        this.murkOverlay.setSize(this.worldW, this.worldH);
      }
      const scaleBoost = Math.min(1, Math.min(this.worldW / 960, this.worldH / 620));
      const boatScale = import_phaser.default.Math.Clamp(0.32 * Math.max(0.72, scaleBoost), 0.22, 0.34);
      for (const isl of this.islands) {
        isl.sprite.setPosition(isl.relX * this.worldW, isl.relY * this.worldH);
        isl.sprite.setScale(
          (isl.sprite.texture.key === "island_lush" ? 0.34 : 0.35) * Math.max(0.65, scaleBoost)
        );
      }
      for (const buoy of this.sanctuarySprites) {
        const rx = buoy.getData("relX");
        const ry = buoy.getData("relY");
        buoy.setPosition(rx * this.worldW, ry * this.worldH);
        buoy.setScale(0.22 * Math.max(0.72, scaleBoost));
      }
      if (this.boatSprites) {
        this.boatSprites[0].setScale(boatScale);
        this.boatSprites[1].setScale(boatScale);
        for (const p of this.simState.players) {
          p.x = import_phaser.default.Math.Clamp(p.x, 48, this.worldW - 48);
          p.y = import_phaser.default.Math.Clamp(p.y, 92, this.worldH - 84);
        }
      }
    }
    resetBoatPositions() {
      const [p1, p2] = this.simState.players;
      p1.x = this.worldW * 0.36;
      p1.y = this.worldH * 0.52;
      p1.angle = 0;
      p2.x = this.worldW * 0.64;
      p2.y = this.worldH * 0.52;
      p2.angle = 0;
      this.touchTarget.active = false;
    }
    startFishingSeason() {
      this.resetBoatPositions();
      this.syncSanctuaries();
      this.spawnFishSchools();
      this.clearJubileeBoats();
      if (this.simState.jubileeActive) {
        this.spawnJubileeBoats();
      }
      this.audio.playSfx("horn", { volume: 0.65 });
    }
    syncSanctuaries() {
      const count = this.simState.treaty.sanctuaries;
      for (let i = 0; i < this.sanctuarySprites.length; i++) {
        this.sanctuarySprites[i].setVisible(i < count);
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    triggerCastForActiveTouchFleet() {
      if (this.simState.screen === "playing" && !this.isPaused) {
        this.tryCastNet(this.simState.activeTouchFleet);
      }
    }
    spawnFishSchools() {
      this.fishSchools = [];
      const targetCount = Math.max(3, Math.min(11, Math.round(this.simState.stock / 85) + 2));
      for (let i = 0; i < targetCount; i++) {
        const marginX = Math.max(90, this.worldW * 0.16);
        const marginY = Math.max(110, this.worldH * 0.22);
        this.fishSchools.push({
          x: import_phaser.default.Math.Between(marginX, Math.max(marginX + 20, this.worldW - marginX)),
          y: import_phaser.default.Math.Between(marginY, Math.max(marginY + 20, this.worldH - marginY)),
          vx: import_phaser.default.Math.FloatBetween(-36, 36),
          vy: import_phaser.default.Math.FloatBetween(-26, 26),
          fishCount: import_phaser.default.Math.Between(28, 48),
          phase: Math.random() * Math.PI * 2,
          radius: 34,
          depletedCooldown: 0
        });
      }
    }
    clearJubileeBoats() {
      for (const jb of this.jubileeBoats) {
        jb.sprite.destroy();
      }
      this.jubileeBoats = [];
      this.festivalRings = [];
    }
    spawnJubileeBoats() {
      this.clearJubileeBoats();
      for (let i = 0; i < 2; i++) {
        const fromLeft = i === 0;
        const startX = fromLeft ? 70 : this.worldW - 70;
        const startY = this.worldH * (fromLeft ? 0.34 : 0.66);
        const sprite = this.add.image(startX, startY, "boat_jubilee").setScale(0.28).setDepth(8);
        this.jubileeBoats.push({
          sprite,
          x: startX,
          y: startY,
          vx: fromLeft ? 58 : -58,
          vy: fromLeft ? 10 : -10,
          ringTimer: 1.8 + i * 1.4
        });
      }
    }
    stepSimulation(dt) {
      if (this.isPaused) return;
      this.elapsed += dt;
      if (this.waterTile) {
        this.waterTile.tilePositionX += dt * 11;
        this.waterTile.tilePositionY += dt * 5;
      }
      const health = getWaterHealthRatio(this.simState);
      if (this.murkOverlay) {
        const murkAlpha = import_phaser.default.Math.Clamp((1 - health) * 0.62, 0, 0.62);
        this.murkOverlay.setAlpha(murkAlpha);
      }
      if (this.waterTile) {
        const r = Math.round(import_phaser.default.Math.Linear(175, 255, health));
        const g = Math.round(import_phaser.default.Math.Linear(168, 255, health));
        const b = Math.round(import_phaser.default.Math.Linear(135, 255, health));
        this.waterTile.setTint(import_phaser.default.Display.Color.GetColor(r, g, b));
      }
      this.syncSanctuaries();
      this.updateFishSchools(dt);
      this.updateRipplesAndTexts(dt);
      if (this.simState.screen === "playing") {
        this.updatePlayerMovement(dt);
        this.updateJubileeFestivities(dt);
        this.simState.seasonTimeLeft = Math.max(0, this.simState.seasonTimeLeft - dt);
        if (this.simState.stock <= 0 || this.simState.seasonTimeLeft <= 0) {
          this.onSeasonFinish();
        }
        this.onStateTick();
      } else {
        const [p1, p2] = this.simState.players;
        p1.y = this.worldH * 0.52 + Math.sin(this.elapsed * 2.1) * 6;
        p2.y = this.worldH * 0.52 + Math.cos(this.elapsed * 1.9) * 6;
        if (this.simState.jubileeActive) {
          this.updateJubileeFestivities(dt);
        }
      }
      this.syncBoatDisplayObjects();
      this.renderVectorOverlays();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    updatePlayerMovement(dt) {
      const [p1, p2] = this.simState.players;
      let dx1 = 0;
      let dy1 = 0;
      if (this.keysP1) {
        if (this.keysP1.left.isDown) dx1 -= 1;
        if (this.keysP1.right.isDown) dx1 += 1;
        if (this.keysP1.up.isDown) dy1 -= 1;
        if (this.keysP1.down.isDown) dy1 += 1;
        if (import_phaser.default.Input.Keyboard.JustDown(this.keysP1.cast)) {
          this.tryCastNet(1);
        }
      }
      let dx2 = 0;
      let dy2 = 0;
      if (this.keysP2) {
        if (this.keysP2.left.isDown) dx2 -= 1;
        if (this.keysP2.right.isDown) dx2 += 1;
        if (this.keysP2.up.isDown) dy2 -= 1;
        if (this.keysP2.down.isDown) dy2 += 1;
        if (import_phaser.default.Input.Keyboard.JustDown(this.keysP2.cast)) {
          this.tryCastNet(2);
        }
      }
      if (this.touchTarget.active) {
        const targetPlayer = this.simState.activeTouchFleet === 1 ? p1 : p2;
        const vx = this.touchTarget.x - targetPlayer.x;
        const vy = this.touchTarget.y - targetPlayer.y;
        const dist = Math.hypot(vx, vy);
        if (dist > 14) {
          if (this.simState.activeTouchFleet === 1 && dx1 === 0 && dy1 === 0) {
            dx1 = vx / dist;
            dy1 = vy / dist;
          } else if (this.simState.activeTouchFleet === 2 && dx2 === 0 && dy2 === 0) {
            dx2 = vx / dist;
            dy2 = vy / dist;
          }
        }
      }
      this.moveBoat(p1, dx1, dy1, dt, 0);
      this.moveBoat(p2, dx2, dy2, dt, 1);
      for (let idx = 0; idx < 2; idx++) {
        this.boatCooldowns[idx] = Math.max(0, this.boatCooldowns[idx] - dt);
        this.autoHarvestTimer[idx] = Math.max(0, this.autoHarvestTimer[idx] - dt);
        if (this.autoHarvestTimer[idx] <= 0) {
          const p = this.simState.players[idx];
          const nearSchool = this.findNearestSchool(p.x, p.y, 46);
          if (nearSchool && !this.isInsideSanctuary(p.x, p.y)) {
            this.harvestFromSchool(p, nearSchool, p.restricted ? 3 : 6, false);
            this.autoHarvestTimer[idx] = 0.65;
          }
        }
      }
      this.wakeTimer -= dt;
      if (this.wakeTimer <= 0) {
        this.wakeTimer = 0.22;
        if (dx1 !== 0 || dy1 !== 0) {
          this.ripples.push({ x: p1.x, y: p1.y, r: 10, maxR: 32, color: 16777215, alpha: 0.45 });
        }
        if (dx2 !== 0 || dy2 !== 0) {
          this.ripples.push({ x: p2.x, y: p2.y, r: 10, maxR: 32, color: 16777215, alpha: 0.45 });
        }
      }
    }
    moveBoat(player, dx, dy, dt, _idx) {
      const len = Math.hypot(dx, dy);
      if (len > 0.01) {
        const nx = dx / len;
        const ny = dy / len;
        const baseSpeed = player.restricted ? 135 : 215;
        player.x += nx * baseSpeed * dt;
        player.y += ny * baseSpeed * dt;
        const targetAngle = Math.atan2(ny, nx) + Math.PI / 2;
        player.angle = import_phaser.default.Math.Angle.RotateTo(player.angle, targetAngle, dt * 8);
      }
      player.x = import_phaser.default.Math.Clamp(player.x, 42, this.worldW - 42);
      player.y = import_phaser.default.Math.Clamp(player.y, 90, this.worldH - 86);
      for (const isl of this.islands) {
        const ix = isl.sprite.x;
        const iy = isl.sprite.y;
        const dist = Math.hypot(player.x - ix, player.y - iy);
        const minDist = isl.radius + 22;
        if (dist < minDist && dist > 0.1) {
          player.x = ix + (player.x - ix) / dist * minDist;
          player.y = iy + (player.y - iy) / dist * minDist;
        }
      }
    }
    isInsideSanctuary(x, y) {
      const count = this.simState.treaty.sanctuaries;
      for (let i = 0; i < count; i++) {
        const b = this.sanctuarySprites[i];
        if (Math.hypot(x - b.x, y - b.y) < 62) {
          return true;
        }
      }
      return false;
    }
    findNearestSchool(x, y, maxRange) {
      let best = null;
      let bestD = maxRange;
      for (const s of this.fishSchools) {
        if (s.depletedCooldown > 0 || s.fishCount <= 0) continue;
        const d = Math.hypot(x - s.x, y - s.y);
        if (d < bestD) {
          bestD = d;
          best = s;
        }
      }
      return best;
    }
    tryCastNet(playerId) {
      const idx = playerId - 1;
      if (this.boatCooldowns[idx] > 0) return;
      const p = this.simState.players[idx];
      this.boatCooldowns[idx] = 0.55;
      const color = playerId === 1 ? 6220021 : 16752261;
      this.ripples.push({ x: p.x, y: p.y, r: 14, maxR: 72, color, alpha: 0.85 });
      this.audio.playSfx("splash", { volume: 0.6, jitter: 0.08 });
      if (this.isInsideSanctuary(p.x, p.y)) {
        this.spawnFloatText(p.x, p.y - 26, "No-Take Sanctuary!", "#5ef2ad");
        return;
      }
      const school = this.findNearestSchool(p.x, p.y, 82);
      if (school) {
        const burst = p.restricted ? 8 : 16;
        this.harvestFromSchool(p, school, burst, true);
      }
    }
    harvestFromSchool(player, school, amount, playChime) {
      if (this.simState.stock <= 0) return;
      const actual = Math.min(amount, school.fishCount, Math.floor(this.simState.stock));
      if (actual <= 0) return;
      school.fishCount -= actual;
      this.simState.stock = Math.max(0, this.simState.stock - actual);
      player.seasonCatch += actual;
      player.totalCatch += actual;
      player.coins += actual * COIN_PER_FISH;
      if (playChime) {
        this.audio.playSfx("catch", { volume: 0.55, jitter: 0.06 });
      }
      const colorHex = player.id === 1 ? "#7cf6ff" : "#ffb49e";
      this.spawnFloatText(player.x, player.y - 28, `+${actual} fish`, colorHex);
      const limit = this.simState.treaty.quotaLimitPerFleet;
      if (this.simState.treaty.activeQuota !== "open" && player.seasonCatch > limit && !player.violatedThisSeason) {
        player.violatedThisSeason = true;
        this.audio.playSfx("warning", { volume: 0.7 });
        this.spawnFloatText(player.x, player.y - 48, "OVER QUOTA!", "#ff6b6b");
        if (this.simState.treaty.monitoringEnabled) {
          this.onLiveViolation(player.id);
        }
      }
      if (!this.lowStockTriggered && this.simState.stock > 0 && this.simState.stock < 320) {
        this.lowStockTriggered = true;
        this.onLowStockWarning();
      }
      if (school.fishCount <= 0) {
        school.depletedCooldown = 2.5;
      }
    }
    updateFishSchools(dt) {
      const stockFactor = Math.max(0.15, Math.min(1, this.simState.stock / 600));
      for (const s of this.fishSchools) {
        s.phase += dt * 3.2;
        if (s.depletedCooldown > 0) {
          s.depletedCooldown -= dt;
          if (s.depletedCooldown <= 0 && this.simState.stock > 10) {
            s.x = import_phaser.default.Math.Between(110, Math.max(130, this.worldW - 110));
            s.y = import_phaser.default.Math.Between(120, Math.max(140, this.worldH - 120));
            s.fishCount = Math.max(14, Math.round(36 * stockFactor));
          }
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < 70 || s.x > this.worldW - 70) s.vx *= -1;
        if (s.y < 105 || s.y > this.worldH - 98) s.vy *= -1;
        s.x = import_phaser.default.Math.Clamp(s.x, 70, this.worldW - 70);
        s.y = import_phaser.default.Math.Clamp(s.y, 105, this.worldH - 98);
      }
    }
    updateJubileeFestivities(dt) {
      for (const jb of this.jubileeBoats) {
        jb.x += jb.vx * dt;
        jb.y += jb.vy * dt + Math.sin(this.elapsed * 2.5) * 14 * dt;
        if (jb.x < 55 || jb.x > this.worldW - 55) jb.vx *= -1;
        if (jb.y < 110 || jb.y > this.worldH - 110) jb.vy *= -1;
        jb.sprite.setPosition(jb.x, jb.y);
        jb.sprite.setRotation(Math.atan2(jb.vy, jb.vx) + Math.PI / 2);
        jb.ringTimer -= dt;
        if (jb.ringTimer <= 0 && this.simState.screen === "playing") {
          jb.ringTimer = 2.6;
          this.festivalRings.push({
            x: jb.x,
            y: jb.y,
            life: 6.5,
            maxLife: 6.5
          });
        }
      }
      for (let i = this.festivalRings.length - 1; i >= 0; i--) {
        const ring = this.festivalRings[i];
        ring.life -= dt;
        if (ring.life <= 0) {
          this.festivalRings.splice(i, 1);
          continue;
        }
        for (const p of this.simState.players) {
          if (Math.hypot(p.x - ring.x, p.y - ring.y) < 42) {
            p.festivalPoints += 25;
            p.coins += 15;
            this.audio.playSfx("jubilee", { volume: 0.45 });
            this.spawnFloatText(ring.x, ring.y - 18, "+25 Jubilee!", "#ffe169");
            this.ripples.push({
              x: ring.x,
              y: ring.y,
              r: 12,
              maxR: 65,
              color: 16038210,
              alpha: 0.9
            });
            this.festivalRings.splice(i, 1);
            break;
          }
        }
      }
      this.fireworkTimer -= dt;
      if (this.fireworkTimer <= 0) {
        this.fireworkTimer = 1.6;
        const fx = import_phaser.default.Math.Between(120, Math.max(140, this.worldW - 120));
        const fy = import_phaser.default.Math.Between(110, Math.max(130, this.worldH - 130));
        const colors = [16038210, 15625293, 6222509, 4973552];
        const col = colors[Math.floor(Math.random() * colors.length)];
        this.ripples.push({ x: fx, y: fy, r: 8, maxR: 54, color: col, alpha: 0.85 });
      }
    }
    updateRipplesAndTexts(dt) {
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.r += (r.maxR - r.r) * Math.min(1, dt * 5.2);
        r.alpha -= dt * 1.1;
        if (r.alpha <= 0) {
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.text.y += ft.vy * dt;
        ft.life -= dt;
        ft.text.setAlpha(Math.max(0, ft.life));
        if (ft.life <= 0) {
          ft.text.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
    }
    spawnFloatText(x, y, msg, color) {
      const text = this.add.text(x, y, msg, {
        fontFamily: "LilitaOne, VarelaRound, sans-serif",
        fontSize: "18px",
        color,
        stroke: "#091d2b",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(15);
      this.floatingTexts.push({ text, vy: -36, life: 1.1 });
    }
    syncBoatDisplayObjects() {
      if (!this.boatSprites) return;
      for (let i = 0; i < 2; i++) {
        const p = this.simState.players[i];
        const sp = this.boatSprites[i];
        const lbl = this.boatLabels[i];
        sp.setPosition(p.x, p.y);
        sp.setRotation(p.angle);
        lbl.setPosition(p.x, p.y - 36);
        lbl.setText(
          p.restricted ? `P${p.id} (Restricted)` : i === 0 ? "P1 Teal" : "P2 Coral"
        );
      }
    }
    renderVectorOverlays() {
      this.gfxUnder.clear();
      this.gfxOver.clear();
      const sanctCount = this.simState.treaty.sanctuaries;
      for (let i = 0; i < sanctCount; i++) {
        const b = this.sanctuarySprites[i];
        const pulse = 58 + Math.sin(this.elapsed * 2.5 + i) * 5;
        this.gfxUnder.fillStyle(2138986, 0.18);
        this.gfxUnder.fillCircle(b.x, b.y, pulse);
        this.gfxUnder.lineStyle(3, 6222509, 0.72);
        this.gfxUnder.strokeCircle(b.x, b.y, pulse);
      }
      const health = getWaterHealthRatio(this.simState);
      const fishColor = health > 0.35 ? 14285567 : 12108456;
      for (const s of this.fishSchools) {
        if (s.depletedCooldown > 0 || s.fishCount <= 0) continue;
        this.gfxUnder.fillStyle(603461, 0.24);
        this.gfxUnder.fillCircle(s.x, s.y, s.radius);
        const count = Math.max(3, Math.min(8, Math.ceil(s.fishCount / 6)));
        this.gfxUnder.fillStyle(fishColor, 0.88);
        for (let f = 0; f < count; f++) {
          const ang = s.phase + f * Math.PI * 2 / count;
          const dist = 8 + f % 3 * 8;
          const fx = s.x + Math.cos(ang) * dist;
          const fy = s.y + Math.sin(ang) * dist * 0.75;
          this.gfxUnder.fillEllipse(fx, fy, 11, 5);
        }
      }
      for (const ring of this.festivalRings) {
        const pulse = 20 + Math.sin(this.elapsed * 6) * 4;
        this.gfxOver.lineStyle(4, 16769385, Math.min(1, ring.life));
        this.gfxOver.strokeCircle(ring.x, ring.y, pulse);
        this.gfxOver.fillStyle(16038210, 0.28 * Math.min(1, ring.life));
        this.gfxOver.fillCircle(ring.x, ring.y, pulse - 4);
      }
      for (const r of this.ripples) {
        this.gfxOver.lineStyle(3, r.color, Math.max(0, r.alpha));
        this.gfxOver.strokeCircle(r.x, r.y, r.r);
      }
      if (this.simState.treaty.monitoringEnabled && this.simState.screen === "playing") {
        this.gfxOver.lineStyle(2, 16038210, 0.35);
        this.gfxOver.strokeRoundedRect(24, 82, this.worldW - 48, this.worldH - 160, 18);
      }
    }
  };

  // src/curve.ts
  function drawRenewalCurve(canvas, state, compact) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const K = getEffectiveCapacity(state.treaty.sanctuaries);
    const { stockAtMsy, maxYield } = getMSY(state.treaty.sanctuaries);
    const maxY = Math.max(220, Math.ceil(maxYield * 1.25 / 50) * 50);
    const padL = compact ? 10 : 38;
    const padR = compact ? 10 : 16;
    const padT = compact ? 10 : 22;
    const padB = compact ? 16 : 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const toX = (n) => padL + Math.max(0, Math.min(K, n)) / K * plotW;
    const toY = (g) => padT + plotH - Math.max(0, Math.min(maxY, g)) / maxY * plotH;
    ctx.fillStyle = "rgba(217, 67, 67, 0.16)";
    ctx.fillRect(padL, padT, plotW * 0.25, plotH);
    ctx.fillStyle = "rgba(32, 163, 106, 0.15)";
    ctx.fillRect(padL + plotW * 0.35, padT, plotW * 0.3, plotH);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.stroke();
    const msyX = toX(stockAtMsy);
    const msyY = toY(maxYield);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(244, 185, 66, 0.7)";
    ctx.beginPath();
    ctx.moveTo(msyX, padT + plotH);
    ctx.lineTo(msyX, msyY);
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(padL, padT + plotH);
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const n = i / steps * K;
      const g = calculateRegrowth(n, state.treaty.sanctuaries);
      ctx.lineTo(toX(n), toY(g));
    }
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, "rgba(23, 184, 199, 0.55)");
    grad.addColorStop(1, "rgba(23, 184, 199, 0.05)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const n = i / steps * K;
      const g = calculateRegrowth(n, state.treaty.sanctuaries);
      const x = toX(n);
      const y = toY(g);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#4be3f0";
    ctx.lineWidth = compact ? 2.2 : 3;
    ctx.stroke();
    const curG = calculateRegrowth(state.stock, state.treaty.sanctuaries);
    const curX = toX(state.stock);
    const curY = toY(curG);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(curX, padT + plotH);
    ctx.lineTo(curX, curY);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(curX, curY, compact ? 5 : 7, 0, Math.PI * 2);
    ctx.fillStyle = state.stock < K * 0.25 ? "#ff6b6b" : "#5ef2ad";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.font = compact ? "10px VarelaRound, sans-serif" : "11px VarelaRound, sans-serif";
    ctx.fillStyle = "#cdeaf0";
    if (!compact) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#f4b942";
      ctx.fillText(`MSY (+${maxYield})`, msyX, Math.max(13, msyY - 7));
      ctx.fillStyle = "#a7d4df";
      ctx.fillText("0 (Collapse)", padL + 26, h - 7);
      ctx.fillText(`Half (${stockAtMsy})`, msyX, h - 7);
      ctx.fillText(`Max K (${K})`, padL + plotW - 22, h - 7);
      ctx.textAlign = "right";
      ctx.fillText(`+${maxY}`, padL - 5, padT + 6);
      ctx.fillText("0", padL - 5, padT + plotH + 3);
    } else {
      ctx.textAlign = "left";
      ctx.fillStyle = "#ff9d9d";
      ctx.fillText("Low", padL + 2, h - 4);
      ctx.textAlign = "center";
      ctx.fillStyle = "#f4b942";
      ctx.fillText("MSY", msyX, h - 4);
      ctx.textAlign = "right";
      ctx.fillStyle = "#a7d4df";
      ctx.fillText(`K:${K}`, padL + plotW - 2, h - 4);
    }
  }

  // src/ui.ts
  var QUOTA_ORDER = ["open", "moderate", "strict"];
  var UIController = class {
    state;
    audio;
    onStartGame;
    onLaunchSeason;
    onEndSeasonEarly;
    onContinueFromSummary;
    onRestartGame;
    onCastTouchNet;
    onPauseToggle;
    popupQueue = [];
    currentPopup = null;
    keydownHandler;
    // Cached DOM references
    elTitle = document.getElementById("title-screen");
    elTopHud = document.getElementById("top-hud");
    elBottomHud = document.getElementById("fishing-bottom-hud");
    elTreatyModal = document.getElementById("treaty-modal");
    elSummaryModal = document.getElementById("summary-modal");
    elEduModal = document.getElementById("edu-modal");
    elHudCurve = document.getElementById("hud-curve-canvas");
    elTreatyCurve = document.getElementById("treaty-curve-canvas");
    constructor(opts) {
      this.state = opts.state;
      this.audio = opts.audio;
      this.onStartGame = opts.onStartGame;
      this.onLaunchSeason = opts.onLaunchSeason;
      this.onEndSeasonEarly = opts.onEndSeasonEarly;
      this.onContinueFromSummary = opts.onContinueFromSummary;
      this.onRestartGame = opts.onRestartGame;
      this.onCastTouchNet = opts.onCastTouchNet;
      this.onPauseToggle = opts.onPauseToggle;
      this.bindEvents();
      this.keydownHandler = (e) => this.handleKeydown(e);
      window.addEventListener("keydown", this.keydownHandler);
    }
    bindEvents() {
      document.getElementById("btn-start-game").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("click");
        this.onStartGame();
      });
      const toggleMute = () => {
        this.audio.unlock();
        this.audio.toggleMute();
        this.updateMuteButtons();
      };
      document.getElementById("btn-title-mute").addEventListener("click", toggleMute);
      document.getElementById("btn-mute").addEventListener("click", toggleMute);
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.enqueuePopup(SYSTEM_POPUPS.glossary, true);
      });
      document.getElementById("btn-switch-fleet").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.state.activeTouchFleet = this.state.activeTouchFleet === 1 ? 2 : 1;
        this.updateFishingHud();
      });
      document.getElementById("btn-cast-net").addEventListener("click", () => {
        this.onCastTouchNet();
      });
      document.getElementById("btn-end-season").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.onEndSeasonEarly();
      });
      const cards = document.querySelectorAll(".quota-card");
      cards.forEach((card) => {
        card.addEventListener("click", () => {
          const choice = card.dataset.quota;
          this.audio.playSfx("click");
          this.state.players[0].vote = choice;
          this.state.players[1].vote = choice;
          resolveTreatyVotes(this.state);
          this.renderTreatyTable();
        });
      });
      document.getElementById("btn-p1-cycle").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.cycleVote(0, 1);
      });
      document.getElementById("btn-p2-cycle").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.cycleVote(1, 1);
      });
      document.getElementById("btn-toggle-monitoring").addEventListener("click", () => {
        if (this.state.season < 2) return;
        this.audio.playSfx("click");
        this.state.treaty.monitoringEnabled = !this.state.treaty.monitoringEnabled;
        this.renderTreatyTable();
      });
      document.getElementById("btn-fund-sanctuary").addEventListener("click", () => {
        if (this.state.season < 3) return;
        if (this.state.treaty.sanctuaries >= MAX_SANCTUARIES) return;
        const totalCoins = this.state.players[0].coins + this.state.players[1].coins;
        if (totalCoins < SANCTUARY_COST) return;
        let remaining = SANCTUARY_COST;
        const p1Pay = Math.min(this.state.players[0].coins, Math.ceil(remaining / 2));
        this.state.players[0].coins -= p1Pay;
        remaining -= p1Pay;
        const p2Pay = Math.min(this.state.players[1].coins, remaining);
        this.state.players[1].coins -= p2Pay;
        remaining -= p2Pay;
        if (remaining > 0) {
          this.state.players[0].coins = Math.max(0, this.state.players[0].coins - remaining);
        }
        this.state.treaty.sanctuaries += 1;
        resolveTreatyVotes(this.state);
        this.audio.playSfx("treaty");
        this.renderTreatyTable();
        this.updateTopHud();
      });
      document.getElementById("btn-p1-ready").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.state.players[0].ready = !this.state.players[0].ready;
        this.checkBothReadyOrRender();
      });
      document.getElementById("btn-p2-ready").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.state.players[1].ready = !this.state.players[1].ready;
        this.checkBothReadyOrRender();
      });
      document.getElementById("btn-launch-season").addEventListener("click", () => {
        this.audio.playSfx("treaty");
        this.onLaunchSeason();
      });
      document.getElementById("btn-summary-continue").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.onContinueFromSummary();
      });
      document.getElementById("btn-summary-restart").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.onRestartGame();
      });
      document.getElementById("btn-edu-next").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.advancePopup();
      });
      document.getElementById("btn-edu-skip").addEventListener("click", () => {
        this.audio.playSfx("click");
        this.popupQueue = this.popupQueue.filter((p) => !p.isTutorial);
        this.currentPopup = null;
        this.showNextPopup();
      });
      this.updateMuteButtons();
    }
    handleKeydown(e) {
      if (this.currentPopup) {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.audio.playSfx("click");
          this.advancePopup();
        }
        return;
      }
      if (this.state.screen === "treaty") {
        if (e.code === "KeyA") {
          this.audio.playSfx("click");
          this.cycleVote(0, -1);
        } else if (e.code === "KeyD") {
          this.audio.playSfx("click");
          this.cycleVote(0, 1);
        } else if (e.code === "Space") {
          e.preventDefault();
          this.audio.playSfx("click");
          this.state.players[0].ready = !this.state.players[0].ready;
          this.checkBothReadyOrRender();
        } else if (e.code === "ArrowLeft") {
          e.preventDefault();
          this.audio.playSfx("click");
          this.cycleVote(1, -1);
        } else if (e.code === "ArrowRight") {
          e.preventDefault();
          this.audio.playSfx("click");
          this.cycleVote(1, 1);
        } else if (e.code === "Enter") {
          e.preventDefault();
          this.audio.playSfx("click");
          this.state.players[1].ready = !this.state.players[1].ready;
          this.checkBothReadyOrRender();
        }
      }
    }
    cycleVote(playerIndex, dir) {
      const cur = this.state.players[playerIndex].vote;
      const idx = QUOTA_ORDER.indexOf(cur);
      const nextIdx = (idx + dir + QUOTA_ORDER.length) % QUOTA_ORDER.length;
      this.state.players[playerIndex].vote = QUOTA_ORDER[nextIdx];
      resolveTreatyVotes(this.state);
      this.renderTreatyTable();
    }
    checkBothReadyOrRender() {
      this.renderTreatyTable();
      if (this.state.players[0].ready && this.state.players[1].ready) {
        this.audio.playSfx("treaty");
        this.onLaunchSeason();
      }
    }
    updateMuteButtons() {
      const muted = this.audio.isMuted();
      document.getElementById("btn-title-mute").textContent = muted ? "Sound: OFF" : "Sound: ON";
      document.getElementById("btn-mute").textContent = muted ? "OFF" : "SFX";
    }
    enqueueTutorial() {
      for (const step of TUTORIAL_STEPS) {
        this.popupQueue.push(step);
      }
      this.showNextPopup();
    }
    enqueuePopup(popup, force = false) {
      if (!force && this.state.seenPopups[popup.id]) return;
      this.state.seenPopups[popup.id] = true;
      this.popupQueue.push(popup);
      if (!this.currentPopup) {
        this.showNextPopup();
      }
    }
    advancePopup() {
      this.currentPopup = null;
      this.showNextPopup();
    }
    showNextPopup() {
      const next = this.popupQueue.shift() || null;
      this.currentPopup = next;
      if (!next) {
        this.elEduModal.classList.add("hidden");
        this.onPauseToggle(false);
        this.syncScreenVisibility();
        return;
      }
      this.onPauseToggle(true);
      document.getElementById("edu-tag").textContent = next.tag;
      document.getElementById("edu-title").textContent = next.title;
      document.getElementById("edu-body").textContent = next.body;
      document.getElementById("edu-vocab").textContent = next.vocab;
      const skipBtn = document.getElementById("btn-edu-skip");
      const nextBtn = document.getElementById("btn-edu-next");
      if (next.isTutorial) {
        skipBtn.classList.remove("hidden");
        const isLast = (next.stepIndex ?? 0) >= (next.totalSteps ?? 1) - 1;
        nextBtn.textContent = isLast ? "Start Planning!" : "Next Tip \u2192";
      } else {
        skipBtn.classList.add("hidden");
        nextBtn.textContent = "Got It!";
      }
      this.syncScreenVisibility();
    }
    syncScreenVisibility() {
      const s = this.state.screen;
      const popupActive = this.currentPopup !== null;
      this.elEduModal.classList.toggle("hidden", !popupActive);
      this.elTitle.classList.toggle("hidden", popupActive || s !== "title");
      this.elTopHud.classList.toggle("hidden", popupActive || s !== "playing");
      this.elBottomHud.classList.toggle("hidden", popupActive || s !== "playing");
      this.elTreatyModal.classList.toggle("hidden", popupActive || s !== "treaty");
      this.elSummaryModal.classList.toggle(
        "hidden",
        popupActive || s !== "summary" && s !== "gameover"
      );
      if (!popupActive && s === "treaty") {
        this.renderTreatyTable();
      }
      if (!popupActive && s === "playing") {
        this.updateTopHud();
        this.updateFishingHud();
      }
    }
    updateTopHud() {
      const [p1, p2] = this.state.players;
      const limit = this.state.treaty.quotaLimitPerFleet;
      const limitStr = Number.isFinite(limit) ? String(limit) : "\u221E";
      document.getElementById("hud-p1-catch").textContent = `${p1.seasonCatch} / ${limitStr}`;
      document.getElementById("hud-p2-catch").textContent = `${p2.seasonCatch} / ${limitStr}`;
      document.getElementById("hud-p1-coins").textContent = String(p1.coins);
      document.getElementById("hud-p2-coins").textContent = String(p2.coins);
      const p1Bar = document.getElementById("hud-p1-bar");
      const p2Bar = document.getElementById("hud-p2-bar");
      const denom = Number.isFinite(limit) ? limit : 120;
      p1Bar.style.width = `${Math.min(100, p1.seasonCatch / denom * 100)}%`;
      p2Bar.style.width = `${Math.min(100, p2.seasonCatch / denom * 100)}%`;
      p1Bar.classList.toggle("over", Number.isFinite(limit) && p1.seasonCatch > limit);
      p2Bar.classList.toggle("over", Number.isFinite(limit) && p2.seasonCatch > limit);
      document.getElementById("hud-season").textContent = this.state.jubileeActive ? `Jubilee #${this.state.season}` : `${this.state.season} / ${this.state.maxSeasons}`;
      const stockEl = document.getElementById("hud-stock");
      stockEl.textContent = String(Math.round(this.state.stock));
      stockEl.className = "hud-value " + (this.state.stock < 240 ? "danger" : this.state.stock < 420 ? "warn" : "emerald");
      const trustEl = document.getElementById("hud-trust");
      trustEl.textContent = `${this.state.trust}%`;
      trustEl.className = "hud-value " + (this.state.trust < 45 ? "danger" : this.state.trust < 75 ? "warn" : "");
      const timerWrap = document.getElementById("hud-timer-wrap");
      timerWrap.classList.toggle("hidden", this.state.screen !== "playing");
      document.getElementById("hud-timer").textContent = `${Math.ceil(
        this.state.seasonTimeLeft
      )}s`;
      document.getElementById("hud-jubilee-badge").classList.toggle("hidden", !this.state.jubileeActive);
    }
    updateFishingHud() {
      document.getElementById("hud-water-status").textContent = getWaterStatusLabel(
        this.state
      );
      drawRenewalCurve(this.elHudCurve, this.state, true);
      const switchBtn = document.getElementById("btn-switch-fleet");
      if (this.state.activeTouchFleet === 1) {
        switchBtn.textContent = "Steer: P1 Teal";
        switchBtn.className = "btn btn-sm";
      } else {
        switchBtn.textContent = "Steer: P2 Coral";
        switchBtn.className = "btn btn-sm btn-coral";
      }
    }
    renderTreatyTable() {
      const [p1, p2] = this.state.players;
      const K = getEffectiveCapacity(this.state.treaty.sanctuaries);
      const { maxYield } = getMSY(this.state.treaty.sanctuaries);
      const regrowth = calculateRegrowth(this.state.stock, this.state.treaty.sanctuaries);
      document.getElementById("treaty-season-tag").textContent = this.state.jubileeActive ? `Endless Jubilee \u2014 Season ${this.state.season}` : `Season ${this.state.season} of ${this.state.maxSeasons}`;
      document.getElementById("treaty-msy-badge").textContent = `MSY: +${maxYield}/season`;
      document.getElementById("treaty-stock-readout").textContent = `${Math.round(
        this.state.stock
      )} / ${K}`;
      document.getElementById("treaty-growth-readout").textContent = `+${regrowth} fish`;
      const modLimit = getQuotaLimitForChoice("moderate", this.state.treaty.sanctuaries);
      const strictLimit = getQuotaLimitForChoice("strict", this.state.treaty.sanctuaries);
      document.getElementById("quota-mod-desc").textContent = `Max ${modLimit} fish per fleet.`;
      document.getElementById("quota-strict-desc").textContent = `Max ${strictLimit} fish per fleet.`;
      const agreeBadge = document.getElementById("treaty-agreement-badge");
      if (this.state.treaty.agreed) {
        agreeBadge.textContent = `Agreed: ${this.labelForQuota(this.state.treaty.activeQuota)}`;
        agreeBadge.style.background = "#e4f8f0";
        agreeBadge.style.color = "#126b46";
      } else {
        agreeBadge.textContent = "No Deal \u2192 Open Access!";
        agreeBadge.style.background = "#fdeaea";
        agreeBadge.style.color = "#9e2323";
      }
      const cards = document.querySelectorAll(".quota-card");
      cards.forEach((card) => {
        const q = card.dataset.quota;
        const p1Here = p1.vote === q;
        const p2Here = p2.vote === q;
        card.classList.toggle("selected-p1", p1Here && !p2Here);
        card.classList.toggle("selected-p2", p2Here && !p1Here);
        card.classList.toggle("selected-both", p1Here && p2Here);
        const chipWrap = document.getElementById(`chips-${q}`);
        chipWrap.innerHTML = "";
        if (p1Here) {
          const c = document.createElement("span");
          c.className = "chip p1";
          c.textContent = "P1";
          chipWrap.appendChild(c);
        }
        if (p2Here) {
          const c = document.createElement("span");
          c.className = "chip p2";
          c.textContent = "P2";
          chipWrap.appendChild(c);
        }
      });
      document.getElementById("btn-p1-cycle").textContent = `P1 Vote: ${this.labelForQuota(
        p1.vote
      )}`;
      document.getElementById("btn-p2-cycle").textContent = `P2 Vote: ${this.labelForQuota(
        p2.vote
      )}`;
      const monBtn = document.getElementById("btn-toggle-monitoring");
      const monTag = document.getElementById("monitoring-lock-tag");
      if (this.state.season < 2) {
        monBtn.disabled = true;
        monBtn.textContent = "Locked";
        monBtn.className = "btn btn-sm btn-cream";
        monTag.textContent = "Unlocks Season 2";
      } else {
        const canAfford = p1.coins >= MONITORING_COST_PER_FLEET && p2.coins >= MONITORING_COST_PER_FLEET;
        monBtn.disabled = !this.state.treaty.monitoringEnabled && !canAfford;
        monBtn.textContent = this.state.treaty.monitoringEnabled ? "ON (Active)" : "OFF";
        monBtn.className = this.state.treaty.monitoringEnabled ? "btn btn-sm btn-emerald" : "btn btn-sm btn-cream";
        monTag.textContent = "Active Tool";
      }
      const sancBtn = document.getElementById("btn-fund-sanctuary");
      const sancTag = document.getElementById("sanctuary-count-tag");
      sancTag.textContent = `${this.state.treaty.sanctuaries} / ${MAX_SANCTUARIES}`;
      if (this.state.season < 3) {
        sancBtn.disabled = true;
        sancBtn.textContent = "Season 3+";
      } else if (this.state.treaty.sanctuaries >= MAX_SANCTUARIES) {
        sancBtn.disabled = true;
        sancBtn.textContent = "Maxed!";
      } else {
        const combinedCoins = p1.coins + p2.coins;
        sancBtn.disabled = combinedCoins < SANCTUARY_COST;
        sancBtn.textContent = `Fund (${SANCTUARY_COST}c)`;
      }
      const r1 = document.getElementById("btn-p1-ready");
      const r2 = document.getElementById("btn-p2-ready");
      r1.textContent = p1.ready ? "P1 Ready \u2713" : "P1 Ready (Space)";
      r2.textContent = p2.ready ? "P2 Ready \u2713" : "P2 Ready (Enter)";
      drawRenewalCurve(this.elTreatyCurve, this.state, false);
    }
    showSeasonSummary(opts) {
      const [p1, p2] = this.state.players;
      const titleEl = document.getElementById("summary-title");
      const tagEl = document.getElementById("summary-tag");
      if (opts.collapsed) {
        titleEl.textContent = "Fishery Collapsed \u2014 Game Over";
        tagEl.textContent = "Tragedy of the Commons";
      } else if (opts.triggeredJubilee) {
        titleEl.textContent = "Season 10 Victory \u2014 Endless Jubilee!";
        tagEl.textContent = "Grand Coastal Festival!";
      } else {
        titleEl.textContent = `Season ${this.state.season} Complete!`;
        tagEl.textContent = `Water: ${getWaterStatusLabel(this.state)}`;
      }
      const statsEl = document.getElementById("summary-stats");
      statsEl.innerHTML = `
      <div class="summary-box">
        <div class="label">P1 Teal Catch</div>
        <div class="val" style="color:var(--teal-dark);">${p1.seasonCatch} fish</div>
      </div>
      <div class="summary-box">
        <div class="label">P2 Coral Catch</div>
        <div class="val" style="color:var(--coral-dark);">${p2.seasonCatch} fish</div>
      </div>
      <div class="summary-box">
        <div class="label">Natural Regrowth</div>
        <div class="val" style="color:var(--emerald);">+${opts.regrowth} fish</div>
      </div>
      <div class="summary-box">
        <div class="label">New Fish Stock</div>
        <div class="val">${opts.endStockAfterGrowth}</div>
      </div>
    `;
      const insightEl = document.getElementById("summary-insight");
      insightEl.textContent = opts.insight;
      insightEl.className = "insight-banner" + (opts.insightTone === "warn" ? " warn" : opts.insightTone === "danger" ? " danger" : "");
      const sancEl = document.getElementById("summary-sanctions");
      if (opts.sanctionMessages.length > 0) {
        sancEl.textContent = opts.sanctionMessages.join(" ");
        sancEl.classList.remove("hidden");
      } else {
        sancEl.classList.add("hidden");
      }
      const contBtn = document.getElementById("btn-summary-continue");
      const restartBtn = document.getElementById("btn-summary-restart");
      if (opts.collapsed) {
        contBtn.classList.add("hidden");
        restartBtn.classList.remove("hidden");
      } else {
        contBtn.classList.remove("hidden");
        contBtn.textContent = opts.triggeredJubilee ? "Start Endless Jubilee Festival!" : `Plan Season ${this.state.season + 1} \u2192`;
        restartBtn.classList.toggle("hidden", !this.state.jubileeActive);
      }
      this.syncScreenVisibility();
    }
    labelForQuota(q) {
      if (q === "open") return "Open Access";
      if (q === "moderate") return "Sustainable";
      return "Conservation";
    }
  };

  // src/main.ts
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
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.75,
      muteStorageKey: "tides_commons_muted"
    });
    audio.load({
      bgm_coastal: "assets/audio/bgm_coastal.mp3",
      bgm_jubilee: "assets/audio/bgm_jubilee.mp3",
      click: "assets/audio/sfx_click.wav",
      splash: "assets/audio/sfx_splash.wav",
      catch: "assets/audio/sfx_catch.wav",
      horn: "assets/audio/sfx_horn.wav",
      warning: "assets/audio/sfx_warning.wav",
      treaty: "assets/audio/sfx_treaty.wav",
      jubilee: "assets/audio/sfx_jubilee.wav"
    }).catch(() => {
    });
    let state = createInitialState();
    let seasonStartStock = state.stock;
    let currentBgm = null;
    const scene = new ArchipelagoScene();
    let ui;
    const ensureBgm = () => {
      const desired = state.jubileeActive ? "jubilee" : "coastal";
      if (currentBgm === desired) return;
      currentBgm = desired;
      audio.playBgm(desired === "jubilee" ? "bgm_jubilee" : "bgm_coastal", {
        loop: true,
        fadeMs: 600
      });
    };
    const enterTreatyPhase = () => {
      state.screen = "treaty";
      state.players[0].ready = false;
      state.players[1].ready = false;
      resolveTreatyVotes(state);
      ui.syncScreenVisibility();
      if (state.season === 2) {
        ui.enqueuePopup(SYSTEM_POPUPS.monitoring);
      } else if (state.season === 3) {
        ui.enqueuePopup(SYSTEM_POPUPS.sanctuary);
      }
    };
    const launchSeason = () => {
      resolveTreatyVotes(state);
      if (state.treaty.monitoringEnabled) {
        const [p1, p2] = state.players;
        if (p1.coins >= MONITORING_COST_PER_FLEET && p2.coins >= MONITORING_COST_PER_FLEET) {
          p1.coins -= MONITORING_COST_PER_FLEET;
          p2.coins -= MONITORING_COST_PER_FLEET;
        } else {
          state.treaty.monitoringEnabled = false;
        }
      }
      seasonStartStock = state.stock;
      state.seasonTimeLeft = SEASON_DURATION_SECONDS;
      state.players[0].seasonCatch = 0;
      state.players[1].seasonCatch = 0;
      state.players[0].violatedThisSeason = false;
      state.players[1].violatedThisSeason = false;
      state.screen = "playing";
      ensureBgm();
      scene.startFishingSeason();
      ui.syncScreenVisibility();
    };
    const finishSeason = () => {
      if (state.screen !== "playing") return;
      const res = finalizeSeason(state, seasonStartStock);
      state.screen = res.collapsed ? "gameover" : "summary";
      if (res.collapsed) {
        audio.playSfx("warning", { volume: 0.85 });
      } else if (res.triggeredJubilee) {
        audio.playSfx("jubilee", { volume: 0.8 });
        ensureBgm();
        ui.enqueuePopup(SYSTEM_POPUPS.jubilee);
      } else {
        audio.playSfx("treaty", { volume: 0.65 });
      }
      ui.showSeasonSummary({
        startStock: res.record.startStock,
        endStockBeforeGrowth: res.record.endStockBeforeGrowth,
        regrowth: res.record.regrowth,
        endStockAfterGrowth: res.record.endStockAfterGrowth,
        sanctionMessages: res.sanctionMessages,
        insight: res.insight,
        insightTone: res.insightTone,
        collapsed: res.collapsed,
        triggeredJubilee: res.triggeredJubilee
      });
    };
    const startGame = () => {
      audio.unlock();
      ensureBgm();
      enterTreatyPhase();
      if (!state.seenPopups["tut_1"]) {
        state.seenPopups["tut_1"] = true;
        ui.enqueueTutorial();
      }
    };
    const restartGame = () => {
      const fresh = createInitialState();
      fresh.seenPopups = { tut_1: true };
      Object.assign(state, fresh);
      currentBgm = null;
      ensureBgm();
      enterTreatyPhase();
    };
    scene.configure({
      simState: state,
      audio,
      onSeasonFinish: finishSeason,
      onLiveViolation: () => {
        ui.enqueuePopup(SYSTEM_POPUPS.sanction);
      },
      onLowStockWarning: () => {
        ui.enqueuePopup(SYSTEM_POPUPS.murky);
      },
      onStateTick: () => {
        ui.updateTopHud();
        ui.updateFishingHud();
      }
    });
    ui = new UIController({
      state,
      audio,
      onStartGame: startGame,
      onLaunchSeason: launchSeason,
      onEndSeasonEarly: finishSeason,
      onContinueFromSummary: () => {
        state.season += 1;
        enterTreatyPhase();
      },
      onRestartGame: restartGame,
      onCastTouchNet: () => scene.triggerCastForActiveTouchFleet(),
      onPauseToggle: (paused) => scene.setPaused(paused)
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0e7f93",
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
      scene: [scene]
    };
    const game = new import_phaser2.default.Game(config);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return {
          screen: state.screen === "title" ? "title" : state.screen === "gameover" ? "gameover" : "playing",
          phase: state.screen,
          score: state.score,
          lives: state.stock > 0 ? Math.max(1, Math.ceil(state.trust / 34)) : 0,
          season: state.season,
          stock: Math.round(state.stock),
          trust: state.trust,
          jubileeActive: state.jubileeActive,
          player: {
            x: Math.round(state.players[0].x),
            y: Math.round(state.players[0].y)
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame,
      launchSeason,
      triggerJubileeForTest() {
        state.season = 10;
        state.stock = 640;
        state.treaty.sanctuaries = 2;
        state.screen = "playing";
        finishSeason();
      }
    };
    ui.syncScreenVisibility();
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWpNTjNIaS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9zY2VuZXMvQXJjaGlwZWxhZ29TY2VuZS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvY3VydmUudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBTWVNURU1fUE9QVVBTIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHsgQXJjaGlwZWxhZ29TY2VuZSB9IGZyb20gJy4vc2NlbmVzL0FyY2hpcGVsYWdvU2NlbmUnO1xuaW1wb3J0IHtcbiAgY3JlYXRlSW5pdGlhbFN0YXRlLFxuICBmaW5hbGl6ZVNlYXNvbixcbiAgTU9OSVRPUklOR19DT1NUX1BFUl9GTEVFVCxcbiAgcmVzb2x2ZVRyZWF0eVZvdGVzLFxuICBTRUFTT05fRFVSQVRJT05fU0VDT05EUyxcbn0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgc2Z4Vm9sdW1lOiAwLjc1LFxuICAgIG11dGVTdG9yYWdlS2V5OiAndGlkZXNfY29tbW9uc19tdXRlZCcsXG4gIH0pO1xuXG4gIC8vIFByZWxvYWQgYXVkaW8gdHJhY2tzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICBhdWRpb1xuICAgIC5sb2FkKHtcbiAgICAgIGJnbV9jb2FzdGFsOiAnYXNzZXRzL2F1ZGlvL2JnbV9jb2FzdGFsLm1wMycsXG4gICAgICBiZ21fanViaWxlZTogJ2Fzc2V0cy9hdWRpby9iZ21fanViaWxlZS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBzcGxhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X3NwbGFzaC53YXYnLFxuICAgICAgY2F0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X2NhdGNoLndhdicsXG4gICAgICBob3JuOiAnYXNzZXRzL2F1ZGlvL3NmeF9ob3JuLndhdicsXG4gICAgICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuaW5nLndhdicsXG4gICAgICB0cmVhdHk6ICdhc3NldHMvYXVkaW8vc2Z4X3RyZWF0eS53YXYnLFxuICAgICAganViaWxlZTogJ2Fzc2V0cy9hdWRpby9zZnhfanViaWxlZS53YXYnLFxuICAgIH0pXG4gICAgLmNhdGNoKCgpID0+IHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBsb2FkIGZhaWx1cmVzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH0pO1xuXG4gIGxldCBzdGF0ZTogU2ltdWxhdGlvblN0YXRlID0gY3JlYXRlSW5pdGlhbFN0YXRlKCk7XG4gIGxldCBzZWFzb25TdGFydFN0b2NrID0gc3RhdGUuc3RvY2s7XG4gIGxldCBjdXJyZW50QmdtOiAnY29hc3RhbCcgfCAnanViaWxlZScgfCBudWxsID0gbnVsbDtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBBcmNoaXBlbGFnb1NjZW5lKCk7XG4gIGxldCB1aSE6IFVJQ29udHJvbGxlcjtcblxuICBjb25zdCBlbnN1cmVCZ20gPSAoKSA9PiB7XG4gICAgY29uc3QgZGVzaXJlZCA9IHN0YXRlLmp1YmlsZWVBY3RpdmUgPyAnanViaWxlZScgOiAnY29hc3RhbCc7XG4gICAgaWYgKGN1cnJlbnRCZ20gPT09IGRlc2lyZWQpIHJldHVybjtcbiAgICBjdXJyZW50QmdtID0gZGVzaXJlZDtcbiAgICBhdWRpby5wbGF5QmdtKGRlc2lyZWQgPT09ICdqdWJpbGVlJyA/ICdiZ21fanViaWxlZScgOiAnYmdtX2NvYXN0YWwnLCB7XG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgZmFkZU1zOiA2MDAsXG4gICAgfSk7XG4gIH07XG5cbiAgY29uc3QgZW50ZXJUcmVhdHlQaGFzZSA9ICgpID0+IHtcbiAgICBzdGF0ZS5zY3JlZW4gPSAndHJlYXR5JztcbiAgICBzdGF0ZS5wbGF5ZXJzWzBdLnJlYWR5ID0gZmFsc2U7XG4gICAgc3RhdGUucGxheWVyc1sxXS5yZWFkeSA9IGZhbHNlO1xuICAgIHJlc29sdmVUcmVhdHlWb3RlcyhzdGF0ZSk7XG4gICAgdWkuc3luY1NjcmVlblZpc2liaWxpdHkoKTtcblxuICAgIC8vIEF1dG8tdHJpZ2dlciBlZHVjYXRpb25hbCBwb3B1cHMgd2hlbiBuZXcgZ292ZXJuYW5jZSBzeXN0ZW1zIHVubG9jayFcbiAgICBpZiAoc3RhdGUuc2Vhc29uID09PSAyKSB7XG4gICAgICB1aS5lbnF1ZXVlUG9wdXAoU1lTVEVNX1BPUFVQUy5tb25pdG9yaW5nKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnNlYXNvbiA9PT0gMykge1xuICAgICAgdWkuZW5xdWV1ZVBvcHVwKFNZU1RFTV9QT1BVUFMuc2FuY3R1YXJ5KTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgbGF1bmNoU2Vhc29uID0gKCkgPT4ge1xuICAgIHJlc29sdmVUcmVhdHlWb3RlcyhzdGF0ZSk7XG4gICAgLy8gRGVkdWN0IGNvbW11bml0eSBtb25pdG9yaW5nIHVwa2VlcCBpZiBlbmFibGVkXG4gICAgaWYgKHN0YXRlLnRyZWF0eS5tb25pdG9yaW5nRW5hYmxlZCkge1xuICAgICAgY29uc3QgW3AxLCBwMl0gPSBzdGF0ZS5wbGF5ZXJzO1xuICAgICAgaWYgKFxuICAgICAgICBwMS5jb2lucyA+PSBNT05JVE9SSU5HX0NPU1RfUEVSX0ZMRUVUICYmXG4gICAgICAgIHAyLmNvaW5zID49IE1PTklUT1JJTkdfQ09TVF9QRVJfRkxFRVRcbiAgICAgICkge1xuICAgICAgICBwMS5jb2lucyAtPSBNT05JVE9SSU5HX0NPU1RfUEVSX0ZMRUVUO1xuICAgICAgICBwMi5jb2lucyAtPSBNT05JVE9SSU5HX0NPU1RfUEVSX0ZMRUVUO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3RhdGUudHJlYXR5Lm1vbml0b3JpbmdFbmFibGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgc2Vhc29uU3RhcnRTdG9jayA9IHN0YXRlLnN0b2NrO1xuICAgIHN0YXRlLnNlYXNvblRpbWVMZWZ0ID0gU0VBU09OX0RVUkFUSU9OX1NFQ09ORFM7XG4gICAgc3RhdGUucGxheWVyc1swXS5zZWFzb25DYXRjaCA9IDA7XG4gICAgc3RhdGUucGxheWVyc1sxXS5zZWFzb25DYXRjaCA9IDA7XG4gICAgc3RhdGUucGxheWVyc1swXS52aW9sYXRlZFRoaXNTZWFzb24gPSBmYWxzZTtcbiAgICBzdGF0ZS5wbGF5ZXJzWzFdLnZpb2xhdGVkVGhpc1NlYXNvbiA9IGZhbHNlO1xuICAgIHN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcblxuICAgIGVuc3VyZUJnbSgpO1xuICAgIHNjZW5lLnN0YXJ0RmlzaGluZ1NlYXNvbigpO1xuICAgIHVpLnN5bmNTY3JlZW5WaXNpYmlsaXR5KCk7XG4gIH07XG5cbiAgY29uc3QgZmluaXNoU2Vhc29uID0gKCkgPT4ge1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHJlcyA9IGZpbmFsaXplU2Vhc29uKHN0YXRlLCBzZWFzb25TdGFydFN0b2NrKTtcbiAgICBzdGF0ZS5zY3JlZW4gPSByZXMuY29sbGFwc2VkID8gJ2dhbWVvdmVyJyA6ICdzdW1tYXJ5JztcblxuICAgIGlmIChyZXMuY29sbGFwc2VkKSB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCd3YXJuaW5nJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgfSBlbHNlIGlmIChyZXMudHJpZ2dlcmVkSnViaWxlZSkge1xuICAgICAgYXVkaW8ucGxheVNmeCgnanViaWxlZScsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICBlbnN1cmVCZ20oKTtcbiAgICAgIHVpLmVucXVldWVQb3B1cChTWVNURU1fUE9QVVBTLmp1YmlsZWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCd0cmVhdHknLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICB9XG5cbiAgICB1aS5zaG93U2Vhc29uU3VtbWFyeSh7XG4gICAgICBzdGFydFN0b2NrOiByZXMucmVjb3JkLnN0YXJ0U3RvY2ssXG4gICAgICBlbmRTdG9ja0JlZm9yZUdyb3d0aDogcmVzLnJlY29yZC5lbmRTdG9ja0JlZm9yZUdyb3d0aCxcbiAgICAgIHJlZ3Jvd3RoOiByZXMucmVjb3JkLnJlZ3Jvd3RoLFxuICAgICAgZW5kU3RvY2tBZnRlckdyb3d0aDogcmVzLnJlY29yZC5lbmRTdG9ja0FmdGVyR3Jvd3RoLFxuICAgICAgc2FuY3Rpb25NZXNzYWdlczogcmVzLnNhbmN0aW9uTWVzc2FnZXMsXG4gICAgICBpbnNpZ2h0OiByZXMuaW5zaWdodCxcbiAgICAgIGluc2lnaHRUb25lOiByZXMuaW5zaWdodFRvbmUsXG4gICAgICBjb2xsYXBzZWQ6IHJlcy5jb2xsYXBzZWQsXG4gICAgICB0cmlnZ2VyZWRKdWJpbGVlOiByZXMudHJpZ2dlcmVkSnViaWxlZSxcbiAgICB9KTtcbiAgfTtcblxuICBjb25zdCBzdGFydEdhbWUgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgZW5zdXJlQmdtKCk7XG4gICAgZW50ZXJUcmVhdHlQaGFzZSgpO1xuICAgIGlmICghc3RhdGUuc2VlblBvcHVwc1sndHV0XzEnXSkge1xuICAgICAgc3RhdGUuc2VlblBvcHVwc1sndHV0XzEnXSA9IHRydWU7XG4gICAgICB1aS5lbnF1ZXVlVHV0b3JpYWwoKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgcmVzdGFydEdhbWUgPSAoKSA9PiB7XG4gICAgY29uc3QgZnJlc2ggPSBjcmVhdGVJbml0aWFsU3RhdGUoKTtcbiAgICAvLyBQcmVzZXJ2ZSBhbHJlYWR5LXNlZW4gdHV0b3JpYWwgc28gcmVzdGFydHMganVtcCBzdHJhaWdodCBpbnRvIFNlYXNvbiAxIFRyZWF0eSBUYWJsZVxuICAgIGZyZXNoLnNlZW5Qb3B1cHMgPSB7IHR1dF8xOiB0cnVlIH07XG4gICAgT2JqZWN0LmFzc2lnbihzdGF0ZSwgZnJlc2gpO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIGVuc3VyZUJnbSgpO1xuICAgIGVudGVyVHJlYXR5UGhhc2UoKTtcbiAgfTtcblxuICBzY2VuZS5jb25maWd1cmUoe1xuICAgIHNpbVN0YXRlOiBzdGF0ZSxcbiAgICBhdWRpbyxcbiAgICBvblNlYXNvbkZpbmlzaDogZmluaXNoU2Vhc29uLFxuICAgIG9uTGl2ZVZpb2xhdGlvbjogKCkgPT4ge1xuICAgICAgdWkuZW5xdWV1ZVBvcHVwKFNZU1RFTV9QT1BVUFMuc2FuY3Rpb24pO1xuICAgIH0sXG4gICAgb25Mb3dTdG9ja1dhcm5pbmc6ICgpID0+IHtcbiAgICAgIHVpLmVucXVldWVQb3B1cChTWVNURU1fUE9QVVBTLm11cmt5KTtcbiAgICB9LFxuICAgIG9uU3RhdGVUaWNrOiAoKSA9PiB7XG4gICAgICB1aS51cGRhdGVUb3BIdWQoKTtcbiAgICAgIHVpLnVwZGF0ZUZpc2hpbmdIdWQoKTtcbiAgICB9LFxuICB9KTtcblxuICB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoe1xuICAgIHN0YXRlLFxuICAgIGF1ZGlvLFxuICAgIG9uU3RhcnRHYW1lOiBzdGFydEdhbWUsXG4gICAgb25MYXVuY2hTZWFzb246IGxhdW5jaFNlYXNvbixcbiAgICBvbkVuZFNlYXNvbkVhcmx5OiBmaW5pc2hTZWFzb24sXG4gICAgb25Db250aW51ZUZyb21TdW1tYXJ5OiAoKSA9PiB7XG4gICAgICBzdGF0ZS5zZWFzb24gKz0gMTtcbiAgICAgIGVudGVyVHJlYXR5UGhhc2UoKTtcbiAgICB9LFxuICAgIG9uUmVzdGFydEdhbWU6IHJlc3RhcnRHYW1lLFxuICAgIG9uQ2FzdFRvdWNoTmV0OiAoKSA9PiBzY2VuZS50cmlnZ2VyQ2FzdEZvckFjdGl2ZVRvdWNoRmxlZXQoKSxcbiAgICBvblBhdXNlVG9nZ2xlOiAocGF1c2VkKSA9PiBzY2VuZS5zZXRQYXVzZWQocGF1c2VkKSxcbiAgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBlN2Y5MycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIGRlYnVnL3N0YXRlIGhhbmRsZSBvbiB3aW5kb3cuZ2FtZVxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46XG4gICAgICAgICAgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnXG4gICAgICAgICAgICA/ICd0aXRsZSdcbiAgICAgICAgICAgIDogc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInXG4gICAgICAgICAgICA/ICdnYW1lb3ZlcidcbiAgICAgICAgICAgIDogJ3BsYXlpbmcnLFxuICAgICAgICBwaGFzZTogc3RhdGUuc2NyZWVuLFxuICAgICAgICBzY29yZTogc3RhdGUuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzdGF0ZS5zdG9jayA+IDAgPyBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc3RhdGUudHJ1c3QgLyAzNCkpIDogMCxcbiAgICAgICAgc2Vhc29uOiBzdGF0ZS5zZWFzb24sXG4gICAgICAgIHN0b2NrOiBNYXRoLnJvdW5kKHN0YXRlLnN0b2NrKSxcbiAgICAgICAgdHJ1c3Q6IHN0YXRlLnRydXN0LFxuICAgICAgICBqdWJpbGVlQWN0aXZlOiBzdGF0ZS5qdWJpbGVlQWN0aXZlLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBNYXRoLnJvdW5kKHN0YXRlLnBsYXllcnNbMF0ueCksXG4gICAgICAgICAgeTogTWF0aC5yb3VuZChzdGF0ZS5wbGF5ZXJzWzBdLnkpLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSxcbiAgICBsYXVuY2hTZWFzb24sXG4gICAgdHJpZ2dlckp1YmlsZWVGb3JUZXN0KCkge1xuICAgICAgc3RhdGUuc2Vhc29uID0gMTA7XG4gICAgICBzdGF0ZS5zdG9jayA9IDY0MDtcbiAgICAgIHN0YXRlLnRyZWF0eS5zYW5jdHVhcmllcyA9IDI7XG4gICAgICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBmaW5pc2hTZWFzb24oKTtcbiAgICB9LFxuICB9O1xuXG4gIHVpLnN5bmNTY3JlZW5WaXNpYmlsaXR5KCk7XG59XG5cbmJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBFZHVQb3B1cCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IEVkdVBvcHVwW10gPSBbXG4gIHtcbiAgICBpZDogJ3R1dF8xJyxcbiAgICB0YWc6ICdUdXRvcmlhbCAxIC8gNCcsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIHRoZSBBcmNoaXBlbGFnbyEnLFxuICAgIGJvZHk6ICdQbGF5ZXIgMSAoVGVhbCBGbGVldCkgYW5kIFBsYXllciAyIChDb3JhbCBGbGVldCkgc2hhcmUgb25lIGNvYXN0YWwgYmF5IGZvciAxMCBzZWFzb25zLiBFdmVyeSBmaXNoIGNhdWdodCBlYXJucyBjb2lucyBcdTIwMTQgYnV0IGlmIGJvdGggZmxlZXRzIHJhY2UgdG8gdGFrZSB0b28gbWFueSwgdGhlIHdob2xlIGZpc2hlcnkgY2FuIGNvbGxhcHNlIScsXG4gICAgdm9jYWI6XG4gICAgICAnU2hhcmVkIFJlc291cmNlIChUaGUgQ29tbW9ucyk6IEEgbmF0dXJhbCByZXNvdXJjZSBsaWtlIGEgZmlzaGVyeSwgZm9yZXN0LCBvciBjbGVhbiBsYWtlIHRoYXQgYSBjb21tdW5pdHkgdXNlcyB0b2dldGhlci4nLFxuICAgIGlzVHV0b3JpYWw6IHRydWUsXG4gICAgc3RlcEluZGV4OiAwLFxuICAgIHRvdGFsU3RlcHM6IDQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF8yJyxcbiAgICB0YWc6ICdUdXRvcmlhbCAyIC8gNCcsXG4gICAgdGl0bGU6ICdUaGUgRmlzaC1TdG9jayBSZW5ld2FsIEN1cnZlJyxcbiAgICBib2R5OiAnRmlzaCBwb3B1bGF0aW9ucyByZXByb2R1Y2UgbmF0dXJhbGx5IGJldHdlZW4gc2Vhc29ucyEgTm90aWNlIHRoZSBiZWxsLXNoYXBlZCBjdXJ2ZTogZmlzaCByZWdyb3cgZmFzdGVzdCB3aGVuIHRoZSBiYXkgaXMgYXJvdW5kIGhhbGYgZnVsbC4gSWYgZmlzaCBzdG9jayBkcm9wcyB0b28gbG93LCB0aGUgd2F0ZXIgdHVybnMgbXVya3kgYW5kIHJlY292ZXJ5IHNsb3dzIGRvd24uJyxcbiAgICB2b2NhYjpcbiAgICAgICdNYXhpbXVtIFN1c3RhaW5hYmxlIFlpZWxkIChNU1kpOiBUaGUgc3dlZXQtc3BvdCBoYXJ2ZXN0IHRoYXQgbGV0cyBuYXR1cmUgcmVwbGFjZSBldmVyeSBmaXNoIHlvdSBjYXRjaCwgc2Vhc29uIGFmdGVyIHNlYXNvbi4nLFxuICAgIGlzVHV0b3JpYWw6IHRydWUsXG4gICAgc3RlcEluZGV4OiAxLFxuICAgIHRvdGFsU3RlcHM6IDQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF8zJyxcbiAgICB0YWc6ICdUdXRvcmlhbCAzIC8gNCcsXG4gICAgdGl0bGU6ICdUaGUgQ29tbW9ucyBUcmVhdHkgVGFibGUnLFxuICAgIGJvZHk6ICdCZWZvcmUgZWFjaCBzZWFzb24sIGJvdGggZmxlZXRzIG1lZXQgYXQgdGhlIFRyZWF0eSBUYWJsZSB0byB2b3RlIG9uIGEgU2Vhc29uYWwgQ2F0Y2ggUXVvdGEuIElmIHlvdSBib3RoIGFncmVlLCB0aGUgcnVsZSB0YWtlcyBlZmZlY3QhIElmIHlvdSBkaXNhZ3JlZSwgdGhlIGJheSBkZWZhdWx0cyB0byBPcGVuIEFjY2VzcyAobm8gbGltaXRzKS4nLFxuICAgIHZvY2FiOlxuICAgICAgJ0Nvb3BlcmF0aXZlIEdvdmVybmFuY2U6IExvY2FsIHJ1bGVzIGFncmVlZCB1cG9uIGJ5IHRoZSBwZW9wbGUgd2hvIGRlcGVuZCBvbiBhIHJlc291cmNlLCByYXRoZXIgdGhhbiBhbiB1bm1hbmFnZWQgZnJlZS1mb3ItYWxsLicsXG4gICAgaXNUdXRvcmlhbDogdHJ1ZSxcbiAgICBzdGVwSW5kZXg6IDIsXG4gICAgdG90YWxTdGVwczogNCxcbiAgfSxcbiAge1xuICAgIGlkOiAndHV0XzQnLFxuICAgIHRhZzogJ1R1dG9yaWFsIDQgLyA0JyxcbiAgICB0aXRsZTogJ1NhaWxpbmcgJiBDYXRjaGluZyBGaXNoJyxcbiAgICBib2R5OiAnRHVyaW5nIHRoZSAyMC1zZWNvbmQgRmlzaGluZyBTZWFzb24sIHN0ZWVyIHlvdXIgYm9hdHMgaW50byBzaGltbWVyaW5nIGZpc2ggc2Nob29scyEgUDEgdXNlcyBXQVNEICsgU3BhY2U7IFAyIHVzZXMgQXJyb3cgS2V5cyArIEVudGVyLiBZb3UgY2FuIGFsc28gdGFwIG9yIGNsaWNrIGFueXdoZXJlIG9uIHRoZSB3YXRlciB0byBzdGVlciEnLFxuICAgIHZvY2FiOlxuICAgICAgJ0dvYWw6IFJlYWNoIFNlYXNvbiAxMCB3aXRoIGEgaGVhbHRoeSwgdGhyaXZpbmcgYmF5IHRvIHVubG9jayB0aGUgRW5kbGVzcyBKdWJpbGVlIENvYXN0YWwgRmVzdGl2YWwhJyxcbiAgICBpc1R1dG9yaWFsOiB0cnVlLFxuICAgIHN0ZXBJbmRleDogMyxcbiAgICB0b3RhbFN0ZXBzOiA0LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNZU1RFTV9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIEVkdVBvcHVwPiA9IHtcbiAgbW9uaXRvcmluZzoge1xuICAgIGlkOiAnbW9uaXRvcmluZycsXG4gICAgdGFnOiAnTmV3IEdvdmVybmFuY2UgVG9vbCBcdTIwMTQgU2Vhc29uIDInLFxuICAgIHRpdGxlOiAnQ29tbXVuaXR5IE1vbml0b3JpbmcgVW5sb2NrZWQhJyxcbiAgICBib2R5OiAnQWdyZWVtZW50cyBvbmx5IHdvcmsgd2hlbiBldmVyeW9uZSBrbm93cyB0aGUgcnVsZXMgYXJlIGJlaW5nIGZvbGxvd2VkISBUdXJuaW5nIE9OIENvbW11bml0eSBNb25pdG9yaW5nIHBsYWNlcyBwYXRyb2wgYnVveXMgYXJvdW5kIHRoZSBiYXkgZm9yIDE1IGNvaW5zIHBlciBmbGVldC4gQW55b25lIGNhdWdodCBvdmVyZmlzaGluZyBmYWNlcyBncmFkdWF0ZWQgY29uc2VxdWVuY2VzLicsXG4gICAgdm9jYWI6XG4gICAgICAnVHJhbnNwYXJlbnQgTW9uaXRvcmluZzogQ29tbXVuaXR5IG1lbWJlcnMgY2hlY2tpbmcgY2F0Y2hlcyBvcGVubHkgc28gY29vcGVyYXRpdmUgcGxheWVycyBjYW4gdHJ1c3QgdGhhdCBub2JvZHkgaXMgY2hlYXRpbmcuJyxcbiAgfSxcbiAgc2FuY3R1YXJ5OiB7XG4gICAgaWQ6ICdzYW5jdHVhcnknLFxuICAgIHRhZzogJ05ldyBFY29sb2dpY2FsIFRvb2wgXHUyMDE0IFNlYXNvbiAzJyxcbiAgICB0aXRsZTogJ01hcmluZSBTYW5jdHVhcmllcyBVbmxvY2tlZCEnLFxuICAgIGJvZHk6ICdZb3UgY2FuIG5vdyBjb29wZXJhdGl2ZWx5IGludmVzdCAzNSBjb2lucyB0byBidWlsZCBNYXJpbmUgU2FuY3R1YXJ5ICYgSGF0Y2hlcnkgem9uZXMhIFByb3RlY3RlZCBidW95cyBjcmVhdGUgc2FmZSBicmVlZGluZyBoYWJpdGF0cyB0aGF0IHJhaXNlIHRoZSBiYXlcdTIwMTlzIENhcnJ5aW5nIENhcGFjaXR5IGFuZCBzcGVlZCB1cCBmaXNoIHJlbmV3YWwuJyxcbiAgICB2b2NhYjpcbiAgICAgICdFY29sb2dpY2FsIFJlY292ZXJ5IFpvbmU6IEEgcHJvdGVjdGVkIFwibm8tdGFrZVwiIGFyZWEgd2hlcmUgbWFyaW5lIGxpZmUgZ3Jvd3Mgc2FmZWx5IGFuZCBzcGlsbHMgb3ZlciBpbnRvIG5lYXJieSBmaXNoaW5nIHdhdGVycy4nLFxuICB9LFxuICBzYW5jdGlvbjoge1xuICAgIGlkOiAnc2FuY3Rpb24nLFxuICAgIHRhZzogJ0FjY291bnRhYmlsaXR5IFJ1bGUnLFxuICAgIHRpdGxlOiAnR3JhZHVhdGVkIEFjY291bnRhYmlsaXR5IFRyaWdnZXJlZCEnLFxuICAgIGJvZHk6ICdBIGZsZWV0IGJyb2tlIHRoZSBhZ3JlZWQgc2Vhc29uYWwgcXVvdGEgd2hpbGUgQ29tbXVuaXR5IE1vbml0b3Jpbmcgd2FzIGFjdGl2ZSEgSW5zdGVhZCBvZiBoYXJzaCBpbnN0YW50IGJhbnMsIGZhaXIgY29tbXVuaXRpZXMgdXNlIGdyYWR1YXRlZCBzYW5jdGlvbnM6IDFzdCBvZmZlbnNlID0gV2FybmluZywgMm5kID0gQ29pbiBGaW5lLCAzcmQrID0gUmVzdHJpY3RlZCBOZXRzIG5leHQgc2Vhc29uLicsXG4gICAgdm9jYWI6XG4gICAgICAnR3JhZHVhdGVkIFNhbmN0aW9uczogRmFpciwgc3RlcC1ieS1zdGVwIHBlbmFsdGllcyB0aGF0IHN0YXJ0IGdlbnRsZSBmb3IgaG9uZXN0IG1pc3Rha2VzIGFuZCBncm93IGZpcm1lciBmb3IgcmVwZWF0ZWQgcnVsZS1icmVha2luZy4nLFxuICB9LFxuICBtdXJreToge1xuICAgIGlkOiAnbXVya3knLFxuICAgIHRhZzogJ0Vjb2xvZ2ljYWwgV2FybmluZycsXG4gICAgdGl0bGU6ICdNdXJreSBXYXRlcnMgXHUyMDE0IExvdyBGaXNoIFN0b2NrIScsXG4gICAgYm9keTogJ0xvb2sgYXQgdGhlIGJheSEgV2hlbiBmaXNoIHN0b2NrIGRyb3BzIGxvdywgY29hc3RhbCBlY29zeXN0ZW1zIGxvc2UgYmFsYW5jZSBhbmQgdGhlIHdhdGVyIHR1cm5zIG11cmt5LiBDb25zaWRlciB2b3RpbmcgZm9yIGEgQ29uc2VydmF0aW9uIFF1b3RhIG9yIGZ1bmRpbmcgYSBNYXJpbmUgU2FuY3R1YXJ5IHNvIHRoZSBwb3B1bGF0aW9uIGNhbiBib3VuY2UgYmFjay4nLFxuICAgIHZvY2FiOlxuICAgICAgJ0NhcnJ5aW5nIENhcGFjaXR5IChLKTogVGhlIG1heGltdW0gbnVtYmVyIG9mIGZpc2ggYW4gZWNvc3lzdGVtIGNhbiBoZWFsdGh5IHN1cHBvcnQgd2l0aG91dCBydW5uaW5nIG91dCBvZiBmb29kIG9yIGhhYml0YXQuJyxcbiAgfSxcbiAganViaWxlZToge1xuICAgIGlkOiAnanViaWxlZScsXG4gICAgdGFnOiAnVmljdG9yeSBcdTIwMTQgRW5kbGVzcyBKdWJpbGVlIScsXG4gICAgdGl0bGU6ICdHcmFuZCBDb2FzdGFsIEZlc3RpdmFsIFVubG9ja2VkIScsXG4gICAgYm9keTogJ0NvbmdyYXR1bGF0aW9ucywgQ29tbW9ucyBTdGV3YXJkcyEgWW91IGd1aWRlZCB0aGUgYXJjaGlwZWxhZ28gdGhyb3VnaCBhbGwgMTAgc2Vhc29ucyB3aXRob3V0IGNvbGxhcHNpbmcgdGhlIGJheS4gRmVzdGl2ZSBsYW50ZXJucyBub3cgbGlnaHQgdGhlIGhhcmJvciwgYW5kIGJvbnVzIEp1YmlsZWUgUGFyYWRlIEJvYXRzIHdpbGwgc2FpbCB0aHJvdWdoIGV2ZXJ5IHNlYXNvbiBmb3IgZXh0cmEgZmVzdGl2YWwgcG9pbnRzIScsXG4gICAgdm9jYWI6XG4gICAgICAnU3VzdGFpbmFibGUgQ29tbW9uczogUmVhbC13b3JsZCBmaXNoaW5nIHZpbGxhZ2VzIGFuZCBmb3Jlc3RyeSBndWlsZHMgaGF2ZSBzdXN0YWluZWQgc2hhcmVkIHJlc291cmNlcyBmb3IgY2VudHVyaWVzIHVzaW5nIHRoZXNlIGV4YWN0IGNvb3BlcmF0aXZlIHByaW5jaXBsZXMuJyxcbiAgfSxcbiAgZ2xvc3Nhcnk6IHtcbiAgICBpZDogJ2dsb3NzYXJ5JyxcbiAgICB0YWc6ICdTdGV3YXJkXHUyMDE5cyBGaWVsZCBHdWlkZScsXG4gICAgdGl0bGU6ICdLZXkgRWNvbm9taWNzICYgRWNvbG9neSBUZXJtcycsXG4gICAgYm9keTogJ1x1MjAyMiBDYXJyeWluZyBDYXBhY2l0eSAoSyk6IE1heCBmaXNoIHRoZSBiYXkgY2FuIGhvbGQuXFxuXHUyMDIyIE1TWSAoTWF4aW11bSBTdXN0YWluYWJsZSBZaWVsZCk6IEhpZ2hlc3QgaGFydmVzdCBuYXR1cmUgY2FuIHJlcGxhY2UgZWFjaCBzZWFzb24uXFxuXHUyMDIyIE9wZW4gQWNjZXNzOiBObyBydWxlc1x1MjAxNG9mdGVuIGNhdXNlcyBUcmFnZWR5IG9mIHRoZSBDb21tb25zLlxcblx1MjAyMiBHcmFkdWF0ZWQgU2FuY3Rpb25zOiBXYXJuaW5nIFx1MjE5MiBGaW5lIFx1MjE5MiBSZXN0cmljdGVkIE5ldHMuXFxuXHUyMDIyIE1hcmluZSBTYW5jdHVhcnk6IFByb3RlY3RlZCBoYXRjaGVyeSB6b25lIGJvb3N0aW5nIHJlZ3Jvd3RoLicsXG4gICAgdm9jYWI6XG4gICAgICAnQ29udHJvbHMgXHUyMDE0IFAxIFRlYWw6IFdBU0QgKyBTcGFjZSB8IFAyIENvcmFsOiBBcnJvd3MgKyBFbnRlciB8IE1vdXNlL1RvdWNoOiBUYXAgd2F0ZXIgdG8gc3RlZXIgYWN0aXZlIGZsZWV0ICYgdGFwIENhc3QgTmV0IScsXG4gIH0sXG59O1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHtcbiAgQ09JTl9QRVJfRklTSCxcbiAgZ2V0V2F0ZXJIZWFsdGhSYXRpbyxcbn0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBQbGF5ZXJGbGVldFN0YXRlLCBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBGaXNoU2Nob29sRW50aXR5IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGZpc2hDb3VudDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgZGVwbGV0ZWRDb29sZG93bjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgSnViaWxlZUJvYXRFbnRpdHkge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJpbmdUaW1lcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmVzdGl2YWxSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdUZXh0IHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJpcHBsZUZ4IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgbWF4UjogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgSXNsYW5kT2JzdGFjbGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmVsWDogbnVtYmVyO1xuICByZWxZOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQXJjaGlwZWxhZ29TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltU3RhdGUhOiBTaW11bGF0aW9uU3RhdGU7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgb25TZWFzb25GaW5pc2ghOiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uTGl2ZVZpb2xhdGlvbiE6IChwbGF5ZXJJZDogMSB8IDIpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25Mb3dTdG9ja1dhcm5pbmchOiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU3RhdGVUaWNrITogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIHdhdGVyVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIG11cmtPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBnZnhVbmRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnZnhPdmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgaXNsYW5kczogSXNsYW5kT2JzdGFjbGVbXSA9IFtdO1xuICBwcml2YXRlIHNhbmN0dWFyeVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYm9hdFNwcml0ZXMhOiBbUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VdO1xuICBwcml2YXRlIGJvYXRMYWJlbHMhOiBbUGhhc2VyLkdhbWVPYmplY3RzLlRleHQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0XTtcblxuICBwcml2YXRlIGZpc2hTY2hvb2xzOiBGaXNoU2Nob29sRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBqdWJpbGVlQm9hdHM6IEp1YmlsZWVCb2F0RW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBmZXN0aXZhbFJpbmdzOiBGZXN0aXZhbFJpbmdbXSA9IFtdO1xuICBwcml2YXRlIHJpcHBsZXM6IFJpcHBsZUZ4W10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ1RleHRzOiBGbG9hdGluZ1RleHRbXSA9IFtdO1xuXG4gIHByaXZhdGUga2V5c1AxIToge1xuICAgIHVwOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgbGVmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByaWdodDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBjYXN0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIGtleXNQMiE6IHtcbiAgICB1cDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkb3duOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGxlZnQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcmlnaHQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgY2FzdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcblxuICBwcml2YXRlIHRvdWNoVGFyZ2V0OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBhY3RpdmU6IGJvb2xlYW4gfSA9IHtcbiAgICB4OiAwLFxuICAgIHk6IDAsXG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgfTtcblxuICBwcml2YXRlIGJvYXRDb29sZG93bnM6IFtudW1iZXIsIG51bWJlcl0gPSBbMCwgMF07XG4gIHByaXZhdGUgYXV0b0hhcnZlc3RUaW1lcjogW251bWJlciwgbnVtYmVyXSA9IFswLCAwXTtcbiAgcHJpdmF0ZSB3YWtlVGltZXIgPSAwO1xuICBwcml2YXRlIGZpcmV3b3JrVGltZXIgPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHdvcmxkVyA9IDEyODA7XG4gIHByaXZhdGUgd29ybGRIID0gNzIwO1xuICBwcml2YXRlIGxvd1N0b2NrVHJpZ2dlcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdBcmNoaXBlbGFnb1NjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKG9wdHM6IHtcbiAgICBzaW1TdGF0ZTogU2ltdWxhdGlvblN0YXRlO1xuICAgIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gICAgb25TZWFzb25GaW5pc2g6ICgpID0+IHZvaWQ7XG4gICAgb25MaXZlVmlvbGF0aW9uOiAocGxheWVySWQ6IDEgfCAyKSA9PiB2b2lkO1xuICAgIG9uTG93U3RvY2tXYXJuaW5nOiAoKSA9PiB2b2lkO1xuICAgIG9uU3RhdGVUaWNrOiAoKSA9PiB2b2lkO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5zaW1TdGF0ZSA9IG9wdHMuc2ltU3RhdGU7XG4gICAgdGhpcy5hdWRpbyA9IG9wdHMuYXVkaW87XG4gICAgdGhpcy5vblNlYXNvbkZpbmlzaCA9IG9wdHMub25TZWFzb25GaW5pc2g7XG4gICAgdGhpcy5vbkxpdmVWaW9sYXRpb24gPSBvcHRzLm9uTGl2ZVZpb2xhdGlvbjtcbiAgICB0aGlzLm9uTG93U3RvY2tXYXJuaW5nID0gb3B0cy5vbkxvd1N0b2NrV2FybmluZztcbiAgICB0aGlzLm9uU3RhdGVUaWNrID0gb3B0cy5vblN0YXRlVGljaztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXRlcl90aWxlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy93YXRlcl90aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm9hdF90ZWFsJywgJ2Fzc2V0cy9zcHJpdGVzL2JvYXRfdGVhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JvYXRfY29yYWwnLCAnYXNzZXRzL3Nwcml0ZXMvYm9hdF9jb3JhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JvYXRfanViaWxlZScsICdhc3NldHMvc3ByaXRlcy9ib2F0X2p1YmlsZWUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpc2xhbmRfbHVzaCcsICdhc3NldHMvc3ByaXRlcy9pc2xhbmRfbHVzaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2lzbGFuZF9yb2NreScsICdhc3NldHMvc3ByaXRlcy9pc2xhbmRfcm9ja3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzYW5jdHVhcnlfYnVveScsICdhc3NldHMvc3ByaXRlcy9zYW5jdHVhcnlfYnVveS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLndvcmxkVyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgdGhpcy53b3JsZEggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLmlzbGFuZHMgPSBbXTtcbiAgICB0aGlzLnNhbmN0dWFyeVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmZpc2hTY2hvb2xzID0gW107XG4gICAgdGhpcy5qdWJpbGVlQm9hdHMgPSBbXTtcbiAgICB0aGlzLmZlc3RpdmFsUmluZ3MgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMgPSBbXTtcbiAgICB0aGlzLmxvd1N0b2NrVHJpZ2dlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuXG4gICAgLy8gU2VhbWxlc3MgdGlsZWQgdHVycXVvaXNlIHdhdGVyXG4gICAgdGhpcy53YXRlclRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgdGhpcy53b3JsZFcsIHRoaXMud29ybGRILCAnd2F0ZXJfdGlsZScpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0VGlsZVNjYWxlKDAuNTUsIDAuNTUpXG4gICAgICAuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBEeW5hbWljIG11cmt5IG92ZXJsYXkgdGhhdCBkYXJrZW5zL2Jyb3ducyB3YXRlciB3aGVuIHN0b2NrIGRyb3BzXG4gICAgdGhpcy5tdXJrT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMud29ybGRXLCB0aGlzLndvcmxkSCwgMHg1YzRmMzUsIDApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyBHcmFwaGljcyBsYXllcnMgZm9yIHVuZGVyd2F0ZXIgZmlzaCBzY2hvb2xzLCBzYW5jdHVhcnkgcmluZ3MsIHdha2VzLCBhbmQgZmlyZXdvcmtzXG4gICAgdGhpcy5nZnhVbmRlciA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5nZnhPdmVyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyBQbGFjZSBhcmNoaXBlbGFnbyBpc2xhbmRzIGFyb3VuZCB0aGUgZWRnZXMvY29ybmVycyBzbyBjZW50ZXIgYmF5IHN0YXlzIG9wZW4gZm9yIHNhaWxpbmdcbiAgICBjb25zdCBpc2xhbmRTcGVjczogQXJyYXk8e1xuICAgICAga2V5OiBzdHJpbmc7XG4gICAgICByZWxYOiBudW1iZXI7XG4gICAgICByZWxZOiBudW1iZXI7XG4gICAgICBzY2FsZTogbnVtYmVyO1xuICAgICAgcmFkaXVzOiBudW1iZXI7XG4gICAgfT4gPSBbXG4gICAgICB7IGtleTogJ2lzbGFuZF9sdXNoJywgcmVsWDogMC4xMiwgcmVsWTogMC4yNCwgc2NhbGU6IDAuMzQsIHJhZGl1czogNTIgfSxcbiAgICAgIHsga2V5OiAnaXNsYW5kX2x1c2gnLCByZWxYOiAwLjg4LCByZWxZOiAwLjc0LCBzY2FsZTogMC4zMiwgcmFkaXVzOiA1MCB9LFxuICAgICAgeyBrZXk6ICdpc2xhbmRfcm9ja3knLCByZWxYOiAwLjg2LCByZWxZOiAwLjIyLCBzY2FsZTogMC4zNiwgcmFkaXVzOiAzNCB9LFxuICAgICAgeyBrZXk6ICdpc2xhbmRfcm9ja3knLCByZWxYOiAwLjE0LCByZWxZOiAwLjc3LCBzY2FsZTogMC4zNCwgcmFkaXVzOiAzMiB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IHNwZWMgb2YgaXNsYW5kU3BlY3MpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzcGVjLnJlbFggKiB0aGlzLndvcmxkVywgc3BlYy5yZWxZICogdGhpcy53b3JsZEgsIHNwZWMua2V5KVxuICAgICAgICAuc2V0U2NhbGUoc3BlYy5zY2FsZSlcbiAgICAgICAgLnNldERlcHRoKDUpO1xuICAgICAgdGhpcy5pc2xhbmRzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHJlbFg6IHNwZWMucmVsWCxcbiAgICAgICAgcmVsWTogc3BlYy5yZWxZLFxuICAgICAgICByYWRpdXM6IHNwZWMucmFkaXVzLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU2FuY3R1YXJ5IGJ1b3kgc3ByaXRlcyAodXAgdG8gMywgdG9nZ2xlZCB2aXNpYmxlIGJhc2VkIG9uIHRyZWF0eS5zYW5jdHVhcmllcylcbiAgICBjb25zdCBidW95Q29vcmRzID0gW1xuICAgICAgeyByZWxYOiAwLjUsIHJlbFk6IDAuMjMgfSxcbiAgICAgIHsgcmVsWDogMC4yOCwgcmVsWTogMC41NCB9LFxuICAgICAgeyByZWxYOiAwLjcyLCByZWxZOiAwLjU0IH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGJjIG9mIGJ1b3lDb29yZHMpIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoYmMucmVsWCAqIHRoaXMud29ybGRXLCBiYy5yZWxZICogdGhpcy53b3JsZEgsICdzYW5jdHVhcnlfYnVveScpXG4gICAgICAgIC5zZXRTY2FsZSgwLjIyKVxuICAgICAgICAuc2V0RGVwdGgoNilcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgYi5zZXREYXRhKCdyZWxYJywgYmMucmVsWCk7XG4gICAgICBiLnNldERhdGEoJ3JlbFknLCBiYy5yZWxZKTtcbiAgICAgIHRoaXMuc2FuY3R1YXJ5U3ByaXRlcy5wdXNoKGIpO1xuICAgIH1cblxuICAgIC8vIFBsYXllciBib2F0c1xuICAgIGNvbnN0IHAxU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLndvcmxkVyAqIDAuMzYsIHRoaXMud29ybGRIICogMC41MiwgJ2JvYXRfdGVhbCcpXG4gICAgICAuc2V0U2NhbGUoMC4zMilcbiAgICAgIC5zZXREZXB0aCg5KTtcbiAgICBjb25zdCBwMlNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGhpcy53b3JsZFcgKiAwLjY0LCB0aGlzLndvcmxkSCAqIDAuNTIsICdib2F0X2NvcmFsJylcbiAgICAgIC5zZXRTY2FsZSgwLjMyKVxuICAgICAgLnNldERlcHRoKDkpO1xuICAgIHRoaXMuYm9hdFNwcml0ZXMgPSBbcDFTcHJpdGUsIHAyU3ByaXRlXTtcblxuICAgIGNvbnN0IHAxTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocDFTcHJpdGUueCwgcDFTcHJpdGUueSAtIDM4LCAnUDEgVGVhbCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMGE0YzU0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDExKTtcbiAgICBjb25zdCBwMkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHAyU3ByaXRlLngsIHAyU3ByaXRlLnkgLSAzOCwgJ1AyIENvcmFsJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyM4YTJiMTQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuYm9hdExhYmVscyA9IFtwMUxhYmVsLCBwMkxhYmVsXTtcblxuICAgIHRoaXMucmVzZXRCb2F0UG9zaXRpb25zKCk7XG4gICAgdGhpcy5zcGF3bkZpc2hTY2hvb2xzKCk7XG5cbiAgICAvLyBLZXlib2FyZCBiaW5kaW5ncyAoV0FTRCtTcGFjZSBmb3IgUDEsIEFycm93cytFbnRlciBmb3IgUDIpXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMua2V5c1AxID0ge1xuICAgICAgICB1cDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBkb3duOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIGxlZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgcmlnaHQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgY2FzdDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgIH07XG4gICAgICB0aGlzLmtleXNQMiA9IHtcbiAgICAgICAgdXA6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCksXG4gICAgICAgIGRvd246IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgICAgbGVmdDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgICByaWdodDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKSxcbiAgICAgICAgY2FzdDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkVOVEVSKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gTW91c2UgLyBUb3VjaCBzdGVlcmluZyBvbiB0aGUgb2NlYW4gY2FudmFzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMudG91Y2hUYXJnZXQgPSB7IHg6IHBvaW50ZXIueCwgeTogcG9pbnRlci55LCBhY3RpdmU6IHRydWUgfTtcbiAgICAgIC8vIElmIGNsaWNraW5nIG5lYXIgYSBmaXNoIHNjaG9vbCwgYWxzbyB0cmlnZ2VyIGEgbmV0IGNhc3QgZm9yIGFjdGl2ZSB0b3VjaCBmbGVldFxuICAgICAgdGhpcy50cnlDYXN0TmV0KHRoaXMuc2ltU3RhdGUuYWN0aXZlVG91Y2hGbGVldCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmIChwb2ludGVyLmlzRG93biAmJiB0aGlzLnNpbVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzUGF1c2VkKSB7XG4gICAgICAgIHRoaXMudG91Y2hUYXJnZXQgPSB7IHg6IHBvaW50ZXIueCwgeTogcG9pbnRlci55LCBhY3RpdmU6IHRydWUgfTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnRvdWNoVGFyZ2V0LmFjdGl2ZSA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemVcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlUmVzaXplKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLndvcmxkVywgdGhpcy53b3JsZEgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndvcmxkVyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy53b3JsZEggPSBNYXRoLm1heCgyNDAsIGgpO1xuICAgIGlmICh0aGlzLndhdGVyVGlsZSkge1xuICAgICAgdGhpcy53YXRlclRpbGUuc2V0U2l6ZSh0aGlzLndvcmxkVywgdGhpcy53b3JsZEgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5tdXJrT3ZlcmxheSkge1xuICAgICAgdGhpcy5tdXJrT3ZlcmxheS5zZXRTaXplKHRoaXMud29ybGRXLCB0aGlzLndvcmxkSCk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2NhbGVCb29zdCA9IE1hdGgubWluKDEsIE1hdGgubWluKHRoaXMud29ybGRXIC8gOTYwLCB0aGlzLndvcmxkSCAvIDYyMCkpO1xuICAgIGNvbnN0IGJvYXRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKDAuMzIgKiBNYXRoLm1heCgwLjcyLCBzY2FsZUJvb3N0KSwgMC4yMiwgMC4zNCk7XG5cbiAgICBmb3IgKGNvbnN0IGlzbCBvZiB0aGlzLmlzbGFuZHMpIHtcbiAgICAgIGlzbC5zcHJpdGUuc2V0UG9zaXRpb24oaXNsLnJlbFggKiB0aGlzLndvcmxkVywgaXNsLnJlbFkgKiB0aGlzLndvcmxkSCk7XG4gICAgICBpc2wuc3ByaXRlLnNldFNjYWxlKFxuICAgICAgICAoaXNsLnNwcml0ZS50ZXh0dXJlLmtleSA9PT0gJ2lzbGFuZF9sdXNoJyA/IDAuMzQgOiAwLjM1KSAqIE1hdGgubWF4KDAuNjUsIHNjYWxlQm9vc3QpXG4gICAgICApO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgYnVveSBvZiB0aGlzLnNhbmN0dWFyeVNwcml0ZXMpIHtcbiAgICAgIGNvbnN0IHJ4ID0gYnVveS5nZXREYXRhKCdyZWxYJykgYXMgbnVtYmVyO1xuICAgICAgY29uc3QgcnkgPSBidW95LmdldERhdGEoJ3JlbFknKSBhcyBudW1iZXI7XG4gICAgICBidW95LnNldFBvc2l0aW9uKHJ4ICogdGhpcy53b3JsZFcsIHJ5ICogdGhpcy53b3JsZEgpO1xuICAgICAgYnVveS5zZXRTY2FsZSgwLjIyICogTWF0aC5tYXgoMC43Miwgc2NhbGVCb29zdCkpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmJvYXRTcHJpdGVzKSB7XG4gICAgICB0aGlzLmJvYXRTcHJpdGVzWzBdLnNldFNjYWxlKGJvYXRTY2FsZSk7XG4gICAgICB0aGlzLmJvYXRTcHJpdGVzWzFdLnNldFNjYWxlKGJvYXRTY2FsZSk7XG4gICAgICAvLyBLZWVwIGJvYXRzIGluIGJvdW5kc1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc2ltU3RhdGUucGxheWVycykge1xuICAgICAgICBwLnggPSBQaGFzZXIuTWF0aC5DbGFtcChwLngsIDQ4LCB0aGlzLndvcmxkVyAtIDQ4KTtcbiAgICAgICAgcC55ID0gUGhhc2VyLk1hdGguQ2xhbXAocC55LCA5MiwgdGhpcy53b3JsZEggLSA4NCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2V0Qm9hdFBvc2l0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBbcDEsIHAyXSA9IHRoaXMuc2ltU3RhdGUucGxheWVycztcbiAgICBwMS54ID0gdGhpcy53b3JsZFcgKiAwLjM2O1xuICAgIHAxLnkgPSB0aGlzLndvcmxkSCAqIDAuNTI7XG4gICAgcDEuYW5nbGUgPSAwO1xuICAgIHAyLnggPSB0aGlzLndvcmxkVyAqIDAuNjQ7XG4gICAgcDIueSA9IHRoaXMud29ybGRIICogMC41MjtcbiAgICBwMi5hbmdsZSA9IDA7XG4gICAgdGhpcy50b3VjaFRhcmdldC5hY3RpdmUgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEZpc2hpbmdTZWFzb24oKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldEJvYXRQb3NpdGlvbnMoKTtcbiAgICB0aGlzLnN5bmNTYW5jdHVhcmllcygpO1xuICAgIHRoaXMuc3Bhd25GaXNoU2Nob29scygpO1xuICAgIHRoaXMuY2xlYXJKdWJpbGVlQm9hdHMoKTtcbiAgICBpZiAodGhpcy5zaW1TdGF0ZS5qdWJpbGVlQWN0aXZlKSB7XG4gICAgICB0aGlzLnNwYXduSnViaWxlZUJvYXRzKCk7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaG9ybicsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICB9XG5cbiAgcHVibGljIHN5bmNTYW5jdHVhcmllcygpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuc2ltU3RhdGUudHJlYXR5LnNhbmN0dWFyaWVzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zYW5jdHVhcnlTcHJpdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnNhbmN0dWFyeVNwcml0ZXNbaV0uc2V0VmlzaWJsZShpIDwgY291bnQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ2FzdEZvckFjdGl2ZVRvdWNoRmxlZXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuaXNQYXVzZWQpIHtcbiAgICAgIHRoaXMudHJ5Q2FzdE5ldCh0aGlzLnNpbVN0YXRlLmFjdGl2ZVRvdWNoRmxlZXQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GaXNoU2Nob29scygpOiB2b2lkIHtcbiAgICB0aGlzLmZpc2hTY2hvb2xzID0gW107XG4gICAgY29uc3QgdGFyZ2V0Q291bnQgPSBNYXRoLm1heCgzLCBNYXRoLm1pbigxMSwgTWF0aC5yb3VuZCh0aGlzLnNpbVN0YXRlLnN0b2NrIC8gODUpICsgMikpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGFyZ2V0Q291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbWFyZ2luWCA9IE1hdGgubWF4KDkwLCB0aGlzLndvcmxkVyAqIDAuMTYpO1xuICAgICAgY29uc3QgbWFyZ2luWSA9IE1hdGgubWF4KDExMCwgdGhpcy53b3JsZEggKiAwLjIyKTtcbiAgICAgIHRoaXMuZmlzaFNjaG9vbHMucHVzaCh7XG4gICAgICAgIHg6IFBoYXNlci5NYXRoLkJldHdlZW4obWFyZ2luWCwgTWF0aC5tYXgobWFyZ2luWCArIDIwLCB0aGlzLndvcmxkVyAtIG1hcmdpblgpKSxcbiAgICAgICAgeTogUGhhc2VyLk1hdGguQmV0d2VlbihtYXJnaW5ZLCBNYXRoLm1heChtYXJnaW5ZICsgMjAsIHRoaXMud29ybGRIIC0gbWFyZ2luWSkpLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0zNiwgMzYpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yNiwgMjYpLFxuICAgICAgICBmaXNoQ291bnQ6IFBoYXNlci5NYXRoLkJldHdlZW4oMjgsIDQ4KSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgcmFkaXVzOiAzNCxcbiAgICAgICAgZGVwbGV0ZWRDb29sZG93bjogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJKdWJpbGVlQm9hdHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBqYiBvZiB0aGlzLmp1YmlsZWVCb2F0cykge1xuICAgICAgamIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5qdWJpbGVlQm9hdHMgPSBbXTtcbiAgICB0aGlzLmZlc3RpdmFsUmluZ3MgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25KdWJpbGVlQm9hdHMoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckp1YmlsZWVCb2F0cygpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCBmcm9tTGVmdCA9IGkgPT09IDA7XG4gICAgICBjb25zdCBzdGFydFggPSBmcm9tTGVmdCA/IDcwIDogdGhpcy53b3JsZFcgLSA3MDtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMud29ybGRIICogKGZyb21MZWZ0ID8gMC4zNCA6IDAuNjYpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHN0YXJ0WCwgc3RhcnRZLCAnYm9hdF9qdWJpbGVlJylcbiAgICAgICAgLnNldFNjYWxlKDAuMjgpXG4gICAgICAgIC5zZXREZXB0aCg4KTtcbiAgICAgIHRoaXMuanViaWxlZUJvYXRzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHg6IHN0YXJ0WCxcbiAgICAgICAgeTogc3RhcnRZLFxuICAgICAgICB2eDogZnJvbUxlZnQgPyA1OCA6IC01OCxcbiAgICAgICAgdnk6IGZyb21MZWZ0ID8gMTAgOiAtMTAsXG4gICAgICAgIHJpbmdUaW1lcjogMS44ICsgaSAqIDEuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgc2Nyb2xsaW5nIG9jZWFuIHdhdmVzXG4gICAgaWYgKHRoaXMud2F0ZXJUaWxlKSB7XG4gICAgICB0aGlzLndhdGVyVGlsZS50aWxlUG9zaXRpb25YICs9IGR0ICogMTE7XG4gICAgICB0aGlzLndhdGVyVGlsZS50aWxlUG9zaXRpb25ZICs9IGR0ICogNTtcbiAgICB9XG5cbiAgICAvLyBEeW5hbWljIHdhdGVyIGNsYXJpdHkgc2hpZnQgKHZpYnJhbnQgdHVycXVvaXNlIC0+IG11cmt5IG9saXZlL2Jyb3duKVxuICAgIGNvbnN0IGhlYWx0aCA9IGdldFdhdGVySGVhbHRoUmF0aW8odGhpcy5zaW1TdGF0ZSk7XG4gICAgaWYgKHRoaXMubXVya092ZXJsYXkpIHtcbiAgICAgIGNvbnN0IG11cmtBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKCgxIC0gaGVhbHRoKSAqIDAuNjIsIDAsIDAuNjIpO1xuICAgICAgdGhpcy5tdXJrT3ZlcmxheS5zZXRBbHBoYShtdXJrQWxwaGEpO1xuICAgIH1cbiAgICBpZiAodGhpcy53YXRlclRpbGUpIHtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkxpbmVhcigxNzUsIDI1NSwgaGVhbHRoKSk7XG4gICAgICBjb25zdCBnID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5MaW5lYXIoMTY4LCAyNTUsIGhlYWx0aCkpO1xuICAgICAgY29uc3QgYiA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguTGluZWFyKDEzNSwgMjU1LCBoZWFsdGgpKTtcbiAgICAgIHRoaXMud2F0ZXJUaWxlLnNldFRpbnQoUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3IociwgZywgYikpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1NhbmN0dWFyaWVzKCk7XG4gICAgdGhpcy51cGRhdGVGaXNoU2Nob29scyhkdCk7XG4gICAgdGhpcy51cGRhdGVSaXBwbGVzQW5kVGV4dHMoZHQpO1xuXG4gICAgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudXBkYXRlUGxheWVyTW92ZW1lbnQoZHQpO1xuICAgICAgdGhpcy51cGRhdGVKdWJpbGVlRmVzdGl2aXRpZXMoZHQpO1xuXG4gICAgICB0aGlzLnNpbVN0YXRlLnNlYXNvblRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5zaW1TdGF0ZS5zZWFzb25UaW1lTGVmdCAtIGR0KTtcblxuICAgICAgaWYgKHRoaXMuc2ltU3RhdGUuc3RvY2sgPD0gMCB8fCB0aGlzLnNpbVN0YXRlLnNlYXNvblRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy5vblNlYXNvbkZpbmlzaCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5vblN0YXRlVGljaygpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgaWRsZSBib2JiaW5nIG9uIHRpdGxlL3RyZWF0eS9zdW1tYXJ5IHNjcmVlbnNcbiAgICAgIGNvbnN0IFtwMSwgcDJdID0gdGhpcy5zaW1TdGF0ZS5wbGF5ZXJzO1xuICAgICAgcDEueSA9IHRoaXMud29ybGRIICogMC41MiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSkgKiA2O1xuICAgICAgcDIueSA9IHRoaXMud29ybGRIICogMC41MiArIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDEuOSkgKiA2O1xuICAgICAgaWYgKHRoaXMuc2ltU3RhdGUuanViaWxlZUFjdGl2ZSkge1xuICAgICAgICB0aGlzLnVwZGF0ZUp1YmlsZWVGZXN0aXZpdGllcyhkdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jQm9hdERpc3BsYXlPYmplY3RzKCk7XG4gICAgdGhpcy5yZW5kZXJWZWN0b3JPdmVybGF5cygpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYXllck1vdmVtZW50KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBbcDEsIHAyXSA9IHRoaXMuc2ltU3RhdGUucGxheWVycztcblxuICAgIC8vIFAxIGtleWJvYXJkIHZlY3RvclxuICAgIGxldCBkeDEgPSAwO1xuICAgIGxldCBkeTEgPSAwO1xuICAgIGlmICh0aGlzLmtleXNQMSkge1xuICAgICAgaWYgKHRoaXMua2V5c1AxLmxlZnQuaXNEb3duKSBkeDEgLT0gMTtcbiAgICAgIGlmICh0aGlzLmtleXNQMS5yaWdodC5pc0Rvd24pIGR4MSArPSAxO1xuICAgICAgaWYgKHRoaXMua2V5c1AxLnVwLmlzRG93bikgZHkxIC09IDE7XG4gICAgICBpZiAodGhpcy5rZXlzUDEuZG93bi5pc0Rvd24pIGR5MSArPSAxO1xuICAgICAgaWYgKFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXNQMS5jYXN0KSkge1xuICAgICAgICB0aGlzLnRyeUNhc3ROZXQoMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUDIga2V5Ym9hcmQgdmVjdG9yXG4gICAgbGV0IGR4MiA9IDA7XG4gICAgbGV0IGR5MiA9IDA7XG4gICAgaWYgKHRoaXMua2V5c1AyKSB7XG4gICAgICBpZiAodGhpcy5rZXlzUDIubGVmdC5pc0Rvd24pIGR4MiAtPSAxO1xuICAgICAgaWYgKHRoaXMua2V5c1AyLnJpZ2h0LmlzRG93bikgZHgyICs9IDE7XG4gICAgICBpZiAodGhpcy5rZXlzUDIudXAuaXNEb3duKSBkeTIgLT0gMTtcbiAgICAgIGlmICh0aGlzLmtleXNQMi5kb3duLmlzRG93bikgZHkyICs9IDE7XG4gICAgICBpZiAoUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5c1AyLmNhc3QpKSB7XG4gICAgICAgIHRoaXMudHJ5Q2FzdE5ldCgyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUb3VjaCAvIE1vdXNlIHRhcmdldCBzdGVlcmluZyBmb3IgdGhlIGFjdGl2ZVRvdWNoRmxlZXRcbiAgICBpZiAodGhpcy50b3VjaFRhcmdldC5hY3RpdmUpIHtcbiAgICAgIGNvbnN0IHRhcmdldFBsYXllciA9IHRoaXMuc2ltU3RhdGUuYWN0aXZlVG91Y2hGbGVldCA9PT0gMSA/IHAxIDogcDI7XG4gICAgICBjb25zdCB2eCA9IHRoaXMudG91Y2hUYXJnZXQueCAtIHRhcmdldFBsYXllci54O1xuICAgICAgY29uc3QgdnkgPSB0aGlzLnRvdWNoVGFyZ2V0LnkgLSB0YXJnZXRQbGF5ZXIueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHZ4LCB2eSk7XG4gICAgICBpZiAoZGlzdCA+IDE0KSB7XG4gICAgICAgIGlmICh0aGlzLnNpbVN0YXRlLmFjdGl2ZVRvdWNoRmxlZXQgPT09IDEgJiYgZHgxID09PSAwICYmIGR5MSA9PT0gMCkge1xuICAgICAgICAgIGR4MSA9IHZ4IC8gZGlzdDtcbiAgICAgICAgICBkeTEgPSB2eSAvIGRpc3Q7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zaW1TdGF0ZS5hY3RpdmVUb3VjaEZsZWV0ID09PSAyICYmIGR4MiA9PT0gMCAmJiBkeTIgPT09IDApIHtcbiAgICAgICAgICBkeDIgPSB2eCAvIGRpc3Q7XG4gICAgICAgICAgZHkyID0gdnkgLyBkaXN0O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5tb3ZlQm9hdChwMSwgZHgxLCBkeTEsIGR0LCAwKTtcbiAgICB0aGlzLm1vdmVCb2F0KHAyLCBkeDIsIGR5MiwgZHQsIDEpO1xuXG4gICAgLy8gUGFzc2l2ZSBnZW50bGUgYXV0by1oYXJ2ZXN0IHdoZW4gaG92ZXJpbmcgZGlyZWN0bHkgb3ZlciBhIGZpc2ggc2Nob29sXG4gICAgZm9yIChsZXQgaWR4ID0gMDsgaWR4IDwgMjsgaWR4KyspIHtcbiAgICAgIHRoaXMuYm9hdENvb2xkb3duc1tpZHhdID0gTWF0aC5tYXgoMCwgdGhpcy5ib2F0Q29vbGRvd25zW2lkeF0gLSBkdCk7XG4gICAgICB0aGlzLmF1dG9IYXJ2ZXN0VGltZXJbaWR4XSA9IE1hdGgubWF4KDAsIHRoaXMuYXV0b0hhcnZlc3RUaW1lcltpZHhdIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuYXV0b0hhcnZlc3RUaW1lcltpZHhdIDw9IDApIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMuc2ltU3RhdGUucGxheWVyc1tpZHhdO1xuICAgICAgICBjb25zdCBuZWFyU2Nob29sID0gdGhpcy5maW5kTmVhcmVzdFNjaG9vbChwLngsIHAueSwgNDYpO1xuICAgICAgICBpZiAobmVhclNjaG9vbCAmJiAhdGhpcy5pc0luc2lkZVNhbmN0dWFyeShwLngsIHAueSkpIHtcbiAgICAgICAgICB0aGlzLmhhcnZlc3RGcm9tU2Nob29sKHAsIG5lYXJTY2hvb2wsIHAucmVzdHJpY3RlZCA/IDMgOiA2LCBmYWxzZSk7XG4gICAgICAgICAgdGhpcy5hdXRvSGFydmVzdFRpbWVyW2lkeF0gPSAwLjY1O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gV2FrZSByaXBwbGVzXG4gICAgdGhpcy53YWtlVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMud2FrZVRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMud2FrZVRpbWVyID0gMC4yMjtcbiAgICAgIGlmIChkeDEgIT09IDAgfHwgZHkxICE9PSAwKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5wdXNoKHsgeDogcDEueCwgeTogcDEueSwgcjogMTAsIG1heFI6IDMyLCBjb2xvcjogMHhmZmZmZmYsIGFscGhhOiAwLjQ1IH0pO1xuICAgICAgfVxuICAgICAgaWYgKGR4MiAhPT0gMCB8fCBkeTIgIT09IDApIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnB1c2goeyB4OiBwMi54LCB5OiBwMi55LCByOiAxMCwgbWF4UjogMzIsIGNvbG9yOiAweGZmZmZmZiwgYWxwaGE6IDAuNDUgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBtb3ZlQm9hdChcbiAgICBwbGF5ZXI6IFBsYXllckZsZWV0U3RhdGUsXG4gICAgZHg6IG51bWJlcixcbiAgICBkeTogbnVtYmVyLFxuICAgIGR0OiBudW1iZXIsXG4gICAgX2lkeDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAobGVuID4gMC4wMSkge1xuICAgICAgY29uc3QgbnggPSBkeCAvIGxlbjtcbiAgICAgIGNvbnN0IG55ID0gZHkgLyBsZW47XG4gICAgICBjb25zdCBiYXNlU3BlZWQgPSBwbGF5ZXIucmVzdHJpY3RlZCA/IDEzNSA6IDIxNTtcbiAgICAgIHBsYXllci54ICs9IG54ICogYmFzZVNwZWVkICogZHQ7XG4gICAgICBwbGF5ZXIueSArPSBueSAqIGJhc2VTcGVlZCAqIGR0O1xuICAgICAgLy8gQm9hdHMgZmFjZSB1cHdhcmQgaW4gc3ByaXRlIHRleHR1cmUsIHNvIGFkZCBQSS8yXG4gICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IE1hdGguYXRhbjIobnksIG54KSArIE1hdGguUEkgLyAyO1xuICAgICAgcGxheWVyLmFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuUm90YXRlVG8ocGxheWVyLmFuZ2xlLCB0YXJnZXRBbmdsZSwgZHQgKiA4KTtcbiAgICB9XG5cbiAgICAvLyBDbGFtcCBpbnNpZGUgc2FmZSBiYXkgYm91bmRzXG4gICAgcGxheWVyLnggPSBQaGFzZXIuTWF0aC5DbGFtcChwbGF5ZXIueCwgNDIsIHRoaXMud29ybGRXIC0gNDIpO1xuICAgIHBsYXllci55ID0gUGhhc2VyLk1hdGguQ2xhbXAocGxheWVyLnksIDkwLCB0aGlzLndvcmxkSCAtIDg2KTtcblxuICAgIC8vIEdlbnRsZSBwdXNoLW91dCBmcm9tIGlzbGFuZHNcbiAgICBmb3IgKGNvbnN0IGlzbCBvZiB0aGlzLmlzbGFuZHMpIHtcbiAgICAgIGNvbnN0IGl4ID0gaXNsLnNwcml0ZS54O1xuICAgICAgY29uc3QgaXkgPSBpc2wuc3ByaXRlLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChwbGF5ZXIueCAtIGl4LCBwbGF5ZXIueSAtIGl5KTtcbiAgICAgIGNvbnN0IG1pbkRpc3QgPSBpc2wucmFkaXVzICsgMjI7XG4gICAgICBpZiAoZGlzdCA8IG1pbkRpc3QgJiYgZGlzdCA+IDAuMSkge1xuICAgICAgICBwbGF5ZXIueCA9IGl4ICsgKChwbGF5ZXIueCAtIGl4KSAvIGRpc3QpICogbWluRGlzdDtcbiAgICAgICAgcGxheWVyLnkgPSBpeSArICgocGxheWVyLnkgLSBpeSkgLyBkaXN0KSAqIG1pbkRpc3Q7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpc0luc2lkZVNhbmN0dWFyeSh4OiBudW1iZXIsIHk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5zaW1TdGF0ZS50cmVhdHkuc2FuY3R1YXJpZXM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5zYW5jdHVhcnlTcHJpdGVzW2ldO1xuICAgICAgaWYgKE1hdGguaHlwb3QoeCAtIGIueCwgeSAtIGIueSkgPCA2Mikge1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdFNjaG9vbCh4OiBudW1iZXIsIHk6IG51bWJlciwgbWF4UmFuZ2U6IG51bWJlcik6IEZpc2hTY2hvb2xFbnRpdHkgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogRmlzaFNjaG9vbEVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RCA9IG1heFJhbmdlO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmZpc2hTY2hvb2xzKSB7XG4gICAgICBpZiAocy5kZXBsZXRlZENvb2xkb3duID4gMCB8fCBzLmZpc2hDb3VudCA8PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHggLSBzLngsIHkgLSBzLnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RCkge1xuICAgICAgICBiZXN0RCA9IGQ7XG4gICAgICAgIGJlc3QgPSBzO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHB1YmxpYyB0cnlDYXN0TmV0KHBsYXllcklkOiAxIHwgMik6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IHBsYXllcklkIC0gMTtcbiAgICBpZiAodGhpcy5ib2F0Q29vbGRvd25zW2lkeF0gPiAwKSByZXR1cm47XG4gICAgY29uc3QgcCA9IHRoaXMuc2ltU3RhdGUucGxheWVyc1tpZHhdO1xuICAgIHRoaXMuYm9hdENvb2xkb3duc1tpZHhdID0gMC41NTtcblxuICAgIC8vIFZpc3VhbCBuZXQtY2FzdCBzcGxhc2ggcmlwcGxlXG4gICAgY29uc3QgY29sb3IgPSBwbGF5ZXJJZCA9PT0gMSA/IDB4NWVlOGY1IDogMHhmZjllODU7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goeyB4OiBwLngsIHk6IHAueSwgcjogMTQsIG1heFI6IDcyLCBjb2xvciwgYWxwaGE6IDAuODUgfSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzcGxhc2gnLCB7IHZvbHVtZTogMC42LCBqaXR0ZXI6IDAuMDggfSk7XG5cbiAgICBpZiAodGhpcy5pc0luc2lkZVNhbmN0dWFyeShwLngsIHAueSkpIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocC54LCBwLnkgLSAyNiwgJ05vLVRha2UgU2FuY3R1YXJ5IScsICcjNWVmMmFkJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2Nob29sID0gdGhpcy5maW5kTmVhcmVzdFNjaG9vbChwLngsIHAueSwgODIpO1xuICAgIGlmIChzY2hvb2wpIHtcbiAgICAgIGNvbnN0IGJ1cnN0ID0gcC5yZXN0cmljdGVkID8gOCA6IDE2O1xuICAgICAgdGhpcy5oYXJ2ZXN0RnJvbVNjaG9vbChwLCBzY2hvb2wsIGJ1cnN0LCB0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhcnZlc3RGcm9tU2Nob29sKFxuICAgIHBsYXllcjogUGxheWVyRmxlZXRTdGF0ZSxcbiAgICBzY2hvb2w6IEZpc2hTY2hvb2xFbnRpdHksXG4gICAgYW1vdW50OiBudW1iZXIsXG4gICAgcGxheUNoaW1lOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbVN0YXRlLnN0b2NrIDw9IDApIHJldHVybjtcbiAgICBjb25zdCBhY3R1YWwgPSBNYXRoLm1pbihhbW91bnQsIHNjaG9vbC5maXNoQ291bnQsIE1hdGguZmxvb3IodGhpcy5zaW1TdGF0ZS5zdG9jaykpO1xuICAgIGlmIChhY3R1YWwgPD0gMCkgcmV0dXJuO1xuXG4gICAgc2Nob29sLmZpc2hDb3VudCAtPSBhY3R1YWw7XG4gICAgdGhpcy5zaW1TdGF0ZS5zdG9jayA9IE1hdGgubWF4KDAsIHRoaXMuc2ltU3RhdGUuc3RvY2sgLSBhY3R1YWwpO1xuICAgIHBsYXllci5zZWFzb25DYXRjaCArPSBhY3R1YWw7XG4gICAgcGxheWVyLnRvdGFsQ2F0Y2ggKz0gYWN0dWFsO1xuICAgIHBsYXllci5jb2lucyArPSBhY3R1YWwgKiBDT0lOX1BFUl9GSVNIO1xuXG4gICAgaWYgKHBsYXlDaGltZSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjYXRjaCcsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDYgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgY29sb3JIZXggPSBwbGF5ZXIuaWQgPT09IDEgPyAnIzdjZjZmZicgOiAnI2ZmYjQ5ZSc7XG4gICAgdGhpcy5zcGF3bkZsb2F0VGV4dChwbGF5ZXIueCwgcGxheWVyLnkgLSAyOCwgYCske2FjdHVhbH0gZmlzaGAsIGNvbG9ySGV4KTtcblxuICAgIC8vIENoZWNrIGxpdmUgcXVvdGEgdmlvbGF0aW9uXG4gICAgY29uc3QgbGltaXQgPSB0aGlzLnNpbVN0YXRlLnRyZWF0eS5xdW90YUxpbWl0UGVyRmxlZXQ7XG4gICAgaWYgKFxuICAgICAgdGhpcy5zaW1TdGF0ZS50cmVhdHkuYWN0aXZlUXVvdGEgIT09ICdvcGVuJyAmJlxuICAgICAgcGxheWVyLnNlYXNvbkNhdGNoID4gbGltaXQgJiZcbiAgICAgICFwbGF5ZXIudmlvbGF0ZWRUaGlzU2Vhc29uXG4gICAgKSB7XG4gICAgICBwbGF5ZXIudmlvbGF0ZWRUaGlzU2Vhc29uID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2FybmluZycsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KHBsYXllci54LCBwbGF5ZXIueSAtIDQ4LCAnT1ZFUiBRVU9UQSEnLCAnI2ZmNmI2YicpO1xuICAgICAgaWYgKHRoaXMuc2ltU3RhdGUudHJlYXR5Lm1vbml0b3JpbmdFbmFibGVkKSB7XG4gICAgICAgIHRoaXMub25MaXZlVmlvbGF0aW9uKHBsYXllci5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVHJpZ2dlciBtdXJreSB3YXRlciBlZHVjYXRpb25hbCB3YXJuaW5nIG9uY2Ugd2hlbiBzdG9jayBkcm9wcyB1bmRlciAzMiVcbiAgICBpZiAoIXRoaXMubG93U3RvY2tUcmlnZ2VyZWQgJiYgdGhpcy5zaW1TdGF0ZS5zdG9jayA+IDAgJiYgdGhpcy5zaW1TdGF0ZS5zdG9jayA8IDMyMCkge1xuICAgICAgdGhpcy5sb3dTdG9ja1RyaWdnZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLm9uTG93U3RvY2tXYXJuaW5nKCk7XG4gICAgfVxuXG4gICAgLy8gUmVzcGF3biBzY2hvb2wgZWxzZXdoZXJlIGlmIGVtcHRpZWRcbiAgICBpZiAoc2Nob29sLmZpc2hDb3VudCA8PSAwKSB7XG4gICAgICBzY2hvb2wuZGVwbGV0ZWRDb29sZG93biA9IDIuNTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZpc2hTY2hvb2xzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdG9ja0ZhY3RvciA9IE1hdGgubWF4KDAuMTUsIE1hdGgubWluKDEsIHRoaXMuc2ltU3RhdGUuc3RvY2sgLyA2MDApKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5maXNoU2Nob29scykge1xuICAgICAgcy5waGFzZSArPSBkdCAqIDMuMjtcbiAgICAgIGlmIChzLmRlcGxldGVkQ29vbGRvd24gPiAwKSB7XG4gICAgICAgIHMuZGVwbGV0ZWRDb29sZG93biAtPSBkdDtcbiAgICAgICAgaWYgKHMuZGVwbGV0ZWRDb29sZG93biA8PSAwICYmIHRoaXMuc2ltU3RhdGUuc3RvY2sgPiAxMCkge1xuICAgICAgICAgIHMueCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMTEwLCBNYXRoLm1heCgxMzAsIHRoaXMud29ybGRXIC0gMTEwKSk7XG4gICAgICAgICAgcy55ID0gUGhhc2VyLk1hdGguQmV0d2VlbigxMjAsIE1hdGgubWF4KDE0MCwgdGhpcy53b3JsZEggLSAxMjApKTtcbiAgICAgICAgICBzLmZpc2hDb3VudCA9IE1hdGgubWF4KDE0LCBNYXRoLnJvdW5kKDM2ICogc3RvY2tGYWN0b3IpKTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG5cbiAgICAgIC8vIEdlbnRsZSBib3VuY2Ugb2ZmIGJheSBib3VuZHNcbiAgICAgIGlmIChzLnggPCA3MCB8fCBzLnggPiB0aGlzLndvcmxkVyAtIDcwKSBzLnZ4ICo9IC0xO1xuICAgICAgaWYgKHMueSA8IDEwNSB8fCBzLnkgPiB0aGlzLndvcmxkSCAtIDk4KSBzLnZ5ICo9IC0xO1xuICAgICAgcy54ID0gUGhhc2VyLk1hdGguQ2xhbXAocy54LCA3MCwgdGhpcy53b3JsZFcgLSA3MCk7XG4gICAgICBzLnkgPSBQaGFzZXIuTWF0aC5DbGFtcChzLnksIDEwNSwgdGhpcy53b3JsZEggLSA5OCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVKdWJpbGVlRmVzdGl2aXRpZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIE1vdmUgYm9udXMgbWluaS1nYW1lIEp1YmlsZWUgUGFyYWRlIEJvYXRzICYgZHJvcCBnb2xkZW4gZmVzdGl2YWwgcmluZ3NcbiAgICBmb3IgKGNvbnN0IGpiIG9mIHRoaXMuanViaWxlZUJvYXRzKSB7XG4gICAgICBqYi54ICs9IGpiLnZ4ICogZHQ7XG4gICAgICBqYi55ICs9IGpiLnZ5ICogZHQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjUpICogMTQgKiBkdDtcblxuICAgICAgaWYgKGpiLnggPCA1NSB8fCBqYi54ID4gdGhpcy53b3JsZFcgLSA1NSkgamIudnggKj0gLTE7XG4gICAgICBpZiAoamIueSA8IDExMCB8fCBqYi55ID4gdGhpcy53b3JsZEggLSAxMTApIGpiLnZ5ICo9IC0xO1xuXG4gICAgICBqYi5zcHJpdGUuc2V0UG9zaXRpb24oamIueCwgamIueSk7XG4gICAgICBqYi5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5hdGFuMihqYi52eSwgamIudngpICsgTWF0aC5QSSAvIDIpO1xuXG4gICAgICBqYi5yaW5nVGltZXIgLT0gZHQ7XG4gICAgICBpZiAoamIucmluZ1RpbWVyIDw9IDAgJiYgdGhpcy5zaW1TdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBqYi5yaW5nVGltZXIgPSAyLjY7XG4gICAgICAgIHRoaXMuZmVzdGl2YWxSaW5ncy5wdXNoKHtcbiAgICAgICAgICB4OiBqYi54LFxuICAgICAgICAgIHk6IGpiLnksXG4gICAgICAgICAgbGlmZTogNi41LFxuICAgICAgICAgIG1heExpZmU6IDYuNSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgcGxheWVycyBjb2xsZWN0aW5nIGdvbGRlbiBmZXN0aXZhbCByaW5nc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZlc3RpdmFsUmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmZlc3RpdmFsUmluZ3NbaV07XG4gICAgICByaW5nLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocmluZy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5mZXN0aXZhbFJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zaW1TdGF0ZS5wbGF5ZXJzKSB7XG4gICAgICAgIGlmIChNYXRoLmh5cG90KHAueCAtIHJpbmcueCwgcC55IC0gcmluZy55KSA8IDQyKSB7XG4gICAgICAgICAgcC5mZXN0aXZhbFBvaW50cyArPSAyNTtcbiAgICAgICAgICBwLmNvaW5zICs9IDE1O1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnanViaWxlZScsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocmluZy54LCByaW5nLnkgLSAxOCwgJysyNSBKdWJpbGVlIScsICcjZmZlMTY5Jyk7XG4gICAgICAgICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgICAgICAgeDogcmluZy54LFxuICAgICAgICAgICAgeTogcmluZy55LFxuICAgICAgICAgICAgcjogMTIsXG4gICAgICAgICAgICBtYXhSOiA2NSxcbiAgICAgICAgICAgIGNvbG9yOiAweGY0Yjk0MixcbiAgICAgICAgICAgIGFscGhhOiAwLjksXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5mZXN0aXZhbFJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENlbGVicmF0b3J5IGhhcmJvciBmaXJld29ya3Mgc3BhcmtsZXNcbiAgICB0aGlzLmZpcmV3b3JrVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuZmlyZXdvcmtUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLmZpcmV3b3JrVGltZXIgPSAxLjY7XG4gICAgICBjb25zdCBmeCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMTIwLCBNYXRoLm1heCgxNDAsIHRoaXMud29ybGRXIC0gMTIwKSk7XG4gICAgICBjb25zdCBmeSA9IFBoYXNlci5NYXRoLkJldHdlZW4oMTEwLCBNYXRoLm1heCgxMzAsIHRoaXMud29ybGRIIC0gMTMwKSk7XG4gICAgICBjb25zdCBjb2xvcnMgPSBbMHhmNGI5NDIsIDB4ZWU2YzRkLCAweDVlZjJhZCwgMHg0YmUzZjBdO1xuICAgICAgY29uc3QgY29sID0gY29sb3JzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNvbG9ycy5sZW5ndGgpXTtcbiAgICAgIHRoaXMucmlwcGxlcy5wdXNoKHsgeDogZngsIHk6IGZ5LCByOiA4LCBtYXhSOiA1NCwgY29sb3I6IGNvbCwgYWxwaGE6IDAuODUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSaXBwbGVzQW5kVGV4dHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpcHBsZXNbaV07XG4gICAgICByLnIgKz0gKHIubWF4UiAtIHIucikgKiBNYXRoLm1pbigxLCBkdCAqIDUuMik7XG4gICAgICByLmFscGhhIC09IGR0ICogMS4xO1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMCkge1xuICAgICAgICB0aGlzLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nVGV4dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZ0ID0gdGhpcy5mbG9hdGluZ1RleHRzW2ldO1xuICAgICAgZnQudGV4dC55ICs9IGZ0LnZ5ICogZHQ7XG4gICAgICBmdC5saWZlIC09IGR0O1xuICAgICAgZnQudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCBmdC5saWZlKSk7XG4gICAgICBpZiAoZnQubGlmZSA8PSAwKSB7XG4gICAgICAgIGZ0LnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdFRleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1zZzogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtc2csIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA5MWQyYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzLnB1c2goeyB0ZXh0LCB2eTogLTM2LCBsaWZlOiAxLjEgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNCb2F0RGlzcGxheU9iamVjdHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJvYXRTcHJpdGVzKSByZXR1cm47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNpbVN0YXRlLnBsYXllcnNbaV07XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYm9hdFNwcml0ZXNbaV07XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmJvYXRMYWJlbHNbaV07XG4gICAgICBzcC5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgICBzcC5zZXRSb3RhdGlvbihwLmFuZ2xlKTtcbiAgICAgIGxibC5zZXRQb3NpdGlvbihwLngsIHAueSAtIDM2KTtcbiAgICAgIGxibC5zZXRUZXh0KFxuICAgICAgICBwLnJlc3RyaWN0ZWQgPyBgUCR7cC5pZH0gKFJlc3RyaWN0ZWQpYCA6IGkgPT09IDAgPyAnUDEgVGVhbCcgOiAnUDIgQ29yYWwnXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVmVjdG9yT3ZlcmxheXMoKTogdm9pZCB7XG4gICAgdGhpcy5nZnhVbmRlci5jbGVhcigpO1xuICAgIHRoaXMuZ2Z4T3Zlci5jbGVhcigpO1xuXG4gICAgLy8gMS4gU2FuY3R1YXJ5IHByb3RlY3RlZCBnbG93aW5nIHJpbmdzXG4gICAgY29uc3Qgc2FuY3RDb3VudCA9IHRoaXMuc2ltU3RhdGUudHJlYXR5LnNhbmN0dWFyaWVzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2FuY3RDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5zYW5jdHVhcnlTcHJpdGVzW2ldO1xuICAgICAgY29uc3QgcHVsc2UgPSA1OCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuNSArIGkpICogNTtcbiAgICAgIHRoaXMuZ2Z4VW5kZXIuZmlsbFN0eWxlKDB4MjBhMzZhLCAwLjE4KTtcbiAgICAgIHRoaXMuZ2Z4VW5kZXIuZmlsbENpcmNsZShiLngsIGIueSwgcHVsc2UpO1xuICAgICAgdGhpcy5nZnhVbmRlci5saW5lU3R5bGUoMywgMHg1ZWYyYWQsIDAuNzIpO1xuICAgICAgdGhpcy5nZnhVbmRlci5zdHJva2VDaXJjbGUoYi54LCBiLnksIHB1bHNlKTtcbiAgICB9XG5cbiAgICAvLyAyLiBVbmRlcndhdGVyIEZpc2ggU2Nob29sc1xuICAgIGNvbnN0IGhlYWx0aCA9IGdldFdhdGVySGVhbHRoUmF0aW8odGhpcy5zaW1TdGF0ZSk7XG4gICAgY29uc3QgZmlzaENvbG9yID0gaGVhbHRoID4gMC4zNSA/IDB4ZDlmYWZmIDogMHhiOGMyYTg7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuZmlzaFNjaG9vbHMpIHtcbiAgICAgIGlmIChzLmRlcGxldGVkQ29vbGRvd24gPiAwIHx8IHMuZmlzaENvdW50IDw9IDApIGNvbnRpbnVlO1xuICAgICAgLy8gU29mdCBzaGFkb3cgcG9vbFxuICAgICAgdGhpcy5nZnhVbmRlci5maWxsU3R5bGUoMHgwOTM1NDUsIDAuMjQpO1xuICAgICAgdGhpcy5nZnhVbmRlci5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnJhZGl1cyk7XG4gICAgICAvLyBJbmRpdmlkdWFsIGRhcnRpbmcgZmlzaCBzaWxob3VldHRlcyBpbiB0aGUgcG9kXG4gICAgICBjb25zdCBjb3VudCA9IE1hdGgubWF4KDMsIE1hdGgubWluKDgsIE1hdGguY2VpbChzLmZpc2hDb3VudCAvIDYpKSk7XG4gICAgICB0aGlzLmdmeFVuZGVyLmZpbGxTdHlsZShmaXNoQ29sb3IsIDAuODgpO1xuICAgICAgZm9yIChsZXQgZiA9IDA7IGYgPCBjb3VudDsgZisrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IHMucGhhc2UgKyAoZiAqIE1hdGguUEkgKiAyKSAvIGNvdW50O1xuICAgICAgICBjb25zdCBkaXN0ID0gOCArIChmICUgMykgKiA4O1xuICAgICAgICBjb25zdCBmeCA9IHMueCArIE1hdGguY29zKGFuZykgKiBkaXN0O1xuICAgICAgICBjb25zdCBmeSA9IHMueSArIE1hdGguc2luKGFuZykgKiBkaXN0ICogMC43NTtcbiAgICAgICAgdGhpcy5nZnhVbmRlci5maWxsRWxsaXBzZShmeCwgZnksIDExLCA1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBKdWJpbGVlIGdvbGRlbiBmZXN0aXZhbCBib251cyByaW5nc1xuICAgIGZvciAoY29uc3QgcmluZyBvZiB0aGlzLmZlc3RpdmFsUmluZ3MpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMjAgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA2KSAqIDQ7XG4gICAgICB0aGlzLmdmeE92ZXIubGluZVN0eWxlKDQsIDB4ZmZlMTY5LCBNYXRoLm1pbigxLCByaW5nLmxpZmUpKTtcbiAgICAgIHRoaXMuZ2Z4T3Zlci5zdHJva2VDaXJjbGUocmluZy54LCByaW5nLnksIHB1bHNlKTtcbiAgICAgIHRoaXMuZ2Z4T3Zlci5maWxsU3R5bGUoMHhmNGI5NDIsIDAuMjggKiBNYXRoLm1pbigxLCByaW5nLmxpZmUpKTtcbiAgICAgIHRoaXMuZ2Z4T3Zlci5maWxsQ2lyY2xlKHJpbmcueCwgcmluZy55LCBwdWxzZSAtIDQpO1xuICAgIH1cblxuICAgIC8vIDQuIFdhdGVyIHJpcHBsZXMgJiBuZXQgc3BsYXNoZXNcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaXBwbGVzKSB7XG4gICAgICB0aGlzLmdmeE92ZXIubGluZVN0eWxlKDMsIHIuY29sb3IsIE1hdGgubWF4KDAsIHIuYWxwaGEpKTtcbiAgICAgIHRoaXMuZ2Z4T3Zlci5zdHJva2VDaXJjbGUoci54LCByLnksIHIucik7XG4gICAgfVxuXG4gICAgLy8gNS4gTW9uaXRvcmluZyBwYXRyb2wgcGVyaW1ldGVyIHNoaW1tZXIgd2hlbiBhY3RpdmVcbiAgICBpZiAodGhpcy5zaW1TdGF0ZS50cmVhdHkubW9uaXRvcmluZ0VuYWJsZWQgJiYgdGhpcy5zaW1TdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5nZnhPdmVyLmxpbmVTdHlsZSgyLCAweGY0Yjk0MiwgMC4zNSk7XG4gICAgICB0aGlzLmdmeE92ZXIuc3Ryb2tlUm91bmRlZFJlY3QoMjQsIDgyLCB0aGlzLndvcmxkVyAtIDQ4LCB0aGlzLndvcmxkSCAtIDE2MCwgMTgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IFF1b3RhQ2hvaWNlLCBTZWFzb25SZWNvcmQsIFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFTRV9DQVJSWUlOR19DQVBBQ0lUWSA9IDEwMDA7XG5leHBvcnQgY29uc3QgQkFTRV9HUk9XVEhfUkFURSA9IDAuNTI7XG5leHBvcnQgY29uc3QgU0FOQ1RVQVJZX0NBUEFDSVRZX0JPTlVTID0gMTAwO1xuZXhwb3J0IGNvbnN0IFNBTkNUVUFSWV9HUk9XVEhfQk9OVVMgPSAwLjA4O1xuZXhwb3J0IGNvbnN0IE1BWF9TQU5DVFVBUklFUyA9IDM7XG5leHBvcnQgY29uc3QgTU9OSVRPUklOR19DT1NUX1BFUl9GTEVFVCA9IDE1O1xuZXhwb3J0IGNvbnN0IFNBTkNUVUFSWV9DT1NUID0gMzU7XG5leHBvcnQgY29uc3QgQ09JTl9QRVJfRklTSCA9IDE7XG5leHBvcnQgY29uc3QgU0VBU09OX0RVUkFUSU9OX1NFQ09ORFMgPSAyMDtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxTdGF0ZSgpOiBTaW11bGF0aW9uU3RhdGUge1xuICByZXR1cm4ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzZWFzb246IDEsXG4gICAgbWF4U2Vhc29uczogMTAsXG4gICAganViaWxlZUFjdGl2ZTogZmFsc2UsXG4gICAgc3RvY2s6IDYwMCxcbiAgICBiYXNlQ2FycnlpbmdDYXBhY2l0eTogQkFTRV9DQVJSWUlOR19DQVBBQ0lUWSxcbiAgICB0cnVzdDogMTAwLFxuICAgIHNlYXNvblRpbWVMZWZ0OiBTRUFTT05fRFVSQVRJT05fU0VDT05EUyxcbiAgICBzZWFzb25EdXJhdGlvbjogU0VBU09OX0RVUkFUSU9OX1NFQ09ORFMsXG4gICAgcGxheWVyczogW1xuICAgICAge1xuICAgICAgICBpZDogMSxcbiAgICAgICAgbmFtZTogJ1RlYWwgRmxlZXQnLFxuICAgICAgICBjb2luczogNTAsXG4gICAgICAgIHNlYXNvbkNhdGNoOiAwLFxuICAgICAgICB0b3RhbENhdGNoOiAwLFxuICAgICAgICBmZXN0aXZhbFBvaW50czogMCxcbiAgICAgICAgdm90ZTogJ21vZGVyYXRlJyxcbiAgICAgICAgcmVhZHk6IGZhbHNlLFxuICAgICAgICBvZmZlbnNlczogMCxcbiAgICAgICAgdmlvbGF0ZWRUaGlzU2Vhc29uOiBmYWxzZSxcbiAgICAgICAgcmVzdHJpY3RlZDogZmFsc2UsXG4gICAgICAgIHg6IDMyMCxcbiAgICAgICAgeTogMzYwLFxuICAgICAgICBhbmdsZTogMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAyLFxuICAgICAgICBuYW1lOiAnQ29yYWwgRmxlZXQnLFxuICAgICAgICBjb2luczogNTAsXG4gICAgICAgIHNlYXNvbkNhdGNoOiAwLFxuICAgICAgICB0b3RhbENhdGNoOiAwLFxuICAgICAgICBmZXN0aXZhbFBvaW50czogMCxcbiAgICAgICAgdm90ZTogJ21vZGVyYXRlJyxcbiAgICAgICAgcmVhZHk6IGZhbHNlLFxuICAgICAgICBvZmZlbnNlczogMCxcbiAgICAgICAgdmlvbGF0ZWRUaGlzU2Vhc29uOiBmYWxzZSxcbiAgICAgICAgcmVzdHJpY3RlZDogZmFsc2UsXG4gICAgICAgIHg6IDY4MCxcbiAgICAgICAgeTogMzYwLFxuICAgICAgICBhbmdsZTogMCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0cmVhdHk6IHtcbiAgICAgIGFjdGl2ZVF1b3RhOiAnbW9kZXJhdGUnLFxuICAgICAgcXVvdGFMaW1pdFBlckZsZWV0OiA2NSxcbiAgICAgIG1vbml0b3JpbmdFbmFibGVkOiBmYWxzZSxcbiAgICAgIHNhbmN0dWFyaWVzOiAwLFxuICAgICAgYWdyZWVkOiB0cnVlLFxuICAgIH0sXG4gICAgaGlzdG9yeTogW10sXG4gICAgc2VlblBvcHVwczoge30sXG4gICAgc2NvcmU6IDAsXG4gICAgYWN0aXZlVG91Y2hGbGVldDogMSxcbiAgICBsYXN0U2FuY3Rpb25NZXNzYWdlczogW10sXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRFZmZlY3RpdmVDYXBhY2l0eShzYW5jdHVhcmllczogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIEJBU0VfQ0FSUllJTkdfQ0FQQUNJVFkgKyBzYW5jdHVhcmllcyAqIFNBTkNUVUFSWV9DQVBBQ0lUWV9CT05VUztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEVmZmVjdGl2ZUdyb3d0aFJhdGUoc2FuY3R1YXJpZXM6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBCQVNFX0dST1dUSF9SQVRFICsgc2FuY3R1YXJpZXMgKiBTQU5DVFVBUllfR1JPV1RIX0JPTlVTO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2FsY3VsYXRlUmVncm93dGgoc3RvY2s6IG51bWJlciwgc2FuY3R1YXJpZXM6IG51bWJlcik6IG51bWJlciB7XG4gIGlmIChzdG9jayA8PSAwKSByZXR1cm4gMDtcbiAgY29uc3QgSyA9IGdldEVmZmVjdGl2ZUNhcGFjaXR5KHNhbmN0dWFyaWVzKTtcbiAgY29uc3QgciA9IGdldEVmZmVjdGl2ZUdyb3d0aFJhdGUoc2FuY3R1YXJpZXMpO1xuICAvLyBMb2dpc3RpYyBncm93dGggd2l0aCBhIHNsaWdodCBBbGxlZSBwZW5hbHR5IHdoZW4gY3JpdGljYWxseSBkZXBsZXRlZCAoPDgwIGZpc2gpXG4gIGNvbnN0IGFsbGVlID0gc3RvY2sgPCA4MCA/IE1hdGgubWF4KDAuMjUsIHN0b2NrIC8gODApIDogMTtcbiAgY29uc3QgcmF3ID0gciAqIHN0b2NrICogKDEgLSBzdG9jayAvIEspICogYWxsZWU7XG4gIHJldHVybiBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHJhdykpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TVNZKHNhbmN0dWFyaWVzOiBudW1iZXIpOiB7IHN0b2NrQXRNc3k6IG51bWJlcjsgbWF4WWllbGQ6IG51bWJlciB9IHtcbiAgY29uc3QgSyA9IGdldEVmZmVjdGl2ZUNhcGFjaXR5KHNhbmN0dWFyaWVzKTtcbiAgY29uc3QgciA9IGdldEVmZmVjdGl2ZUdyb3d0aFJhdGUoc2FuY3R1YXJpZXMpO1xuICByZXR1cm4ge1xuICAgIHN0b2NrQXRNc3k6IE1hdGgucm91bmQoSyAvIDIpLFxuICAgIG1heFlpZWxkOiBNYXRoLnJvdW5kKChyICogSykgLyA0KSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFF1b3RhTGltaXRGb3JDaG9pY2UoY2hvaWNlOiBRdW90YUNob2ljZSwgc2FuY3R1YXJpZXM6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHsgbWF4WWllbGQgfSA9IGdldE1TWShzYW5jdHVhcmllcyk7XG4gIGlmIChjaG9pY2UgPT09ICdvcGVuJykgcmV0dXJuIEluZmluaXR5O1xuICBpZiAoY2hvaWNlID09PSAnbW9kZXJhdGUnKSByZXR1cm4gTWF0aC5tYXgoNDAsIE1hdGgucm91bmQobWF4WWllbGQgKiAwLjQ2KSk7XG4gIHJldHVybiBNYXRoLm1heCgyNSwgTWF0aC5yb3VuZChtYXhZaWVsZCAqIDAuMjYpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlc29sdmVUcmVhdHlWb3RlcyhzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gIGNvbnN0IFtwMSwgcDJdID0gc3RhdGUucGxheWVycztcbiAgaWYgKHAxLnZvdGUgPT09IHAyLnZvdGUpIHtcbiAgICBzdGF0ZS50cmVhdHkuYWdyZWVkID0gdHJ1ZTtcbiAgICBzdGF0ZS50cmVhdHkuYWN0aXZlUXVvdGEgPSBwMS52b3RlO1xuICB9IGVsc2Uge1xuICAgIC8vIERpc2FncmVlbWVudCBkZWZhdWx0cyB0byBPcGVuIEFjY2VzcyBcdTIwMTQgdGVhY2hpbmcgdGhhdCBjb29wZXJhdGlvbiByZXF1aXJlcyBjb25zZW5zdXMhXG4gICAgc3RhdGUudHJlYXR5LmFncmVlZCA9IGZhbHNlO1xuICAgIHN0YXRlLnRyZWF0eS5hY3RpdmVRdW90YSA9ICdvcGVuJztcbiAgfVxuICBzdGF0ZS50cmVhdHkucXVvdGFMaW1pdFBlckZsZWV0ID0gZ2V0UXVvdGFMaW1pdEZvckNob2ljZShcbiAgICBzdGF0ZS50cmVhdHkuYWN0aXZlUXVvdGEsXG4gICAgc3RhdGUudHJlYXR5LnNhbmN0dWFyaWVzXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRXYXRlckhlYWx0aFJhdGlvKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiBudW1iZXIge1xuICBjb25zdCBLID0gZ2V0RWZmZWN0aXZlQ2FwYWNpdHkoc3RhdGUudHJlYXR5LnNhbmN0dWFyaWVzKTtcbiAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHN0YXRlLnN0b2NrIC8gKEsgKiAwLjY1KSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0V2F0ZXJTdGF0dXNMYWJlbChzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogc3RyaW5nIHtcbiAgY29uc3QgcmF0aW8gPSBnZXRXYXRlckhlYWx0aFJhdGlvKHN0YXRlKTtcbiAgaWYgKHN0YXRlLnN0b2NrIDw9IDApIHJldHVybiAnQ29sbGFwc2VkIEJheSc7XG4gIGlmIChyYXRpbyA+PSAwLjcyKSByZXR1cm4gJ1ZpYnJhbnQgVHVycXVvaXNlJztcbiAgaWYgKHJhdGlvID49IDAuNDIpIHJldHVybiAnRmFpciBDb2FzdGFsJztcbiAgaWYgKHJhdGlvID49IDAuMikgcmV0dXJuICdNdXJreSBXYXJuaW5nJztcbiAgcmV0dXJuICdDcml0aWNhbCBNdXJrISc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmaW5hbGl6ZVNlYXNvbihcbiAgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSxcbiAgc3RhcnRTdG9jazogbnVtYmVyXG4pOiB7XG4gIHJlY29yZDogU2Vhc29uUmVjb3JkO1xuICBzYW5jdGlvbk1lc3NhZ2VzOiBzdHJpbmdbXTtcbiAgaW5zaWdodDogc3RyaW5nO1xuICBpbnNpZ2h0VG9uZTogJ2dvb2QnIHwgJ3dhcm4nIHwgJ2Rhbmdlcic7XG4gIGNvbGxhcHNlZDogYm9vbGVhbjtcbiAgdHJpZ2dlcmVkSnViaWxlZTogYm9vbGVhbjtcbn0ge1xuICBjb25zdCBbcDEsIHAyXSA9IHN0YXRlLnBsYXllcnM7XG4gIGNvbnN0IHNhbmN0aW9uTWVzc2FnZXM6IHN0cmluZ1tdID0gW107XG4gIGNvbnN0IGxpbWl0ID0gc3RhdGUudHJlYXR5LnF1b3RhTGltaXRQZXJGbGVldDtcbiAgbGV0IGFueVZpb2xhdGlvbiA9IGZhbHNlO1xuXG4gIC8vIEV2YWx1YXRlIGFjY291bnRhYmlsaXR5ICYgdHJ1c3RcbiAgaWYgKHN0YXRlLnRyZWF0eS5hY3RpdmVRdW90YSAhPT0gJ29wZW4nKSB7XG4gICAgZm9yIChjb25zdCBwIG9mIHN0YXRlLnBsYXllcnMpIHtcbiAgICAgIGlmIChwLnNlYXNvbkNhdGNoID4gbGltaXQpIHtcbiAgICAgICAgYW55VmlvbGF0aW9uID0gdHJ1ZTtcbiAgICAgICAgaWYgKHN0YXRlLnRyZWF0eS5tb25pdG9yaW5nRW5hYmxlZCkge1xuICAgICAgICAgIHAub2ZmZW5zZXMgKz0gMTtcbiAgICAgICAgICBpZiAocC5vZmZlbnNlcyA9PT0gMSkge1xuICAgICAgICAgICAgc3RhdGUudHJ1c3QgPSBNYXRoLm1heCgwLCBzdGF0ZS50cnVzdCAtIDE1KTtcbiAgICAgICAgICAgIHNhbmN0aW9uTWVzc2FnZXMucHVzaChcbiAgICAgICAgICAgICAgYCR7cC5uYW1lfSBleGNlZWRlZCB0aGUgJHtsaW1pdH0tZmlzaCBxdW90YSAoY2F1Z2h0ICR7cC5zZWFzb25DYXRjaH0pLiBHcmFkdWF0ZWQgU2FuY3Rpb24gIzE6IE9mZmljaWFsIFdhcm5pbmcgKC0xNSUgVHJ1c3QpLmBcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfSBlbHNlIGlmIChwLm9mZmVuc2VzID09PSAyKSB7XG4gICAgICAgICAgICBzdGF0ZS50cnVzdCA9IE1hdGgubWF4KDAsIHN0YXRlLnRydXN0IC0gMjUpO1xuICAgICAgICAgICAgY29uc3QgZmluZSA9IE1hdGgubWluKHAuY29pbnMsIDQwKTtcbiAgICAgICAgICAgIHAuY29pbnMgLT0gZmluZTtcbiAgICAgICAgICAgIHNhbmN0aW9uTWVzc2FnZXMucHVzaChcbiAgICAgICAgICAgICAgYCR7cC5uYW1lfSBicm9rZSB0aGUgcXVvdGEgYWdhaW4hIEdyYWR1YXRlZCBTYW5jdGlvbiAjMjogJHtmaW5lfS1jb2luIEZpbmUgKC0yNSUgVHJ1c3QpLmBcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHN0YXRlLnRydXN0ID0gTWF0aC5tYXgoMCwgc3RhdGUudHJ1c3QgLSAzMCk7XG4gICAgICAgICAgICBjb25zdCBmaW5lID0gTWF0aC5taW4ocC5jb2lucywgNTApO1xuICAgICAgICAgICAgcC5jb2lucyAtPSBmaW5lO1xuICAgICAgICAgICAgcC5yZXN0cmljdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHNhbmN0aW9uTWVzc2FnZXMucHVzaChcbiAgICAgICAgICAgICAgYCR7cC5uYW1lfSByZXBlYXRlZGx5IGJyb2tlIHRoZSBxdW90YSEgR3JhZHVhdGVkIFNhbmN0aW9uICMzOiAke2ZpbmV9LWNvaW4gRmluZSAmIFJlc3RyaWN0ZWQgTmV0cyBuZXh0IHNlYXNvbiAoLTMwJSBUcnVzdCkuYFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gVW5tb25pdG9yZWQgb3ZlcmZpc2hpbmcgc3RpbGwgZXJvZGVzIGNvbW11bml0eSB0cnVzdCBzaWxlbnRseVxuICAgICAgICAgIHN0YXRlLnRydXN0ID0gTWF0aC5tYXgoMCwgc3RhdGUudHJ1c3QgLSAxMik7XG4gICAgICAgICAgc2FuY3Rpb25NZXNzYWdlcy5wdXNoKFxuICAgICAgICAgICAgYCR7cC5uYW1lfSBxdWlldGx5IGV4Y2VlZGVkIHRoZSBxdW90YSB3aXRob3V0IG1vbml0b3JpbmcuIFJ1bW9ycyBlcm9kZSBDb21tdW5pdHkgVHJ1c3QgKC0xMiUpLmBcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSZXNwZWN0ZWQgcXVvdGEgLT4gY2xlYXIgcHJldmlvdXMgcmVzdHJpY3Rpb25cbiAgICAgICAgcC5yZXN0cmljdGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCFhbnlWaW9sYXRpb24pIHtcbiAgICAgIHN0YXRlLnRydXN0ID0gTWF0aC5taW4oMTAwLCBzdGF0ZS50cnVzdCArIDEwKTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgLy8gT3BlbiBhY2Nlc3M6IGNsZWFyIHJlc3RyaWN0aW9ucywgc21hbGwgdHJ1c3QgZGlwIGlmIGhlYXZ5IGhhcnZlc3RcbiAgICBwMS5yZXN0cmljdGVkID0gZmFsc2U7XG4gICAgcDIucmVzdHJpY3RlZCA9IGZhbHNlO1xuICAgIGlmIChwMS5zZWFzb25DYXRjaCArIHAyLnNlYXNvbkNhdGNoID4gZ2V0TVNZKHN0YXRlLnRyZWF0eS5zYW5jdHVhcmllcykubWF4WWllbGQgKiAxLjI1KSB7XG4gICAgICBzdGF0ZS50cnVzdCA9IE1hdGgubWF4KDAsIHN0YXRlLnRydXN0IC0gMTApO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGVuZFN0b2NrQmVmb3JlR3Jvd3RoID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChzdGF0ZS5zdG9jaykpO1xuICBjb25zdCBjb2xsYXBzZWQgPSBlbmRTdG9ja0JlZm9yZUdyb3d0aCA8PSAwO1xuICBjb25zdCBLID0gZ2V0RWZmZWN0aXZlQ2FwYWNpdHkoc3RhdGUudHJlYXR5LnNhbmN0dWFyaWVzKTtcbiAgY29uc3QgcmVncm93dGggPSBjb2xsYXBzZWQgPyAwIDogY2FsY3VsYXRlUmVncm93dGgoZW5kU3RvY2tCZWZvcmVHcm93dGgsIHN0YXRlLnRyZWF0eS5zYW5jdHVhcmllcyk7XG4gIGNvbnN0IGVuZFN0b2NrQWZ0ZXJHcm93dGggPSBjb2xsYXBzZWQgPyAwIDogTWF0aC5taW4oSywgZW5kU3RvY2tCZWZvcmVHcm93dGggKyByZWdyb3d0aCk7XG4gIHN0YXRlLnN0b2NrID0gZW5kU3RvY2tBZnRlckdyb3d0aDtcblxuICAvLyBVcGRhdGUgY29vcGVyYXRpdmUgc2NvcmVcbiAgc3RhdGUuc2NvcmUgPVxuICAgIHAxLmNvaW5zICtcbiAgICBwMi5jb2lucyArXG4gICAgcDEuZmVzdGl2YWxQb2ludHMgK1xuICAgIHAyLmZlc3RpdmFsUG9pbnRzICtcbiAgICBNYXRoLnJvdW5kKHN0YXRlLnN0b2NrICogMC41KSArXG4gICAgc3RhdGUudHJ1c3QgKiAyO1xuXG4gIGNvbnN0IHJlY29yZDogU2Vhc29uUmVjb3JkID0ge1xuICAgIHNlYXNvbjogc3RhdGUuc2Vhc29uLFxuICAgIHN0YXJ0U3RvY2ssXG4gICAgZW5kU3RvY2tCZWZvcmVHcm93dGgsXG4gICAgcmVncm93dGgsXG4gICAgZW5kU3RvY2tBZnRlckdyb3d0aCxcbiAgICBwMUNhdGNoOiBwMS5zZWFzb25DYXRjaCxcbiAgICBwMkNhdGNoOiBwMi5zZWFzb25DYXRjaCxcbiAgICBxdW90YVVzZWQ6IHN0YXRlLnRyZWF0eS5hY3RpdmVRdW90YSxcbiAgICBtb25pdG9yaW5nOiBzdGF0ZS50cmVhdHkubW9uaXRvcmluZ0VuYWJsZWQsXG4gICAgc2FuY3R1YXJpZXM6IHN0YXRlLnRyZWF0eS5zYW5jdHVhcmllcyxcbiAgICB0cnVzdEFmdGVyOiBzdGF0ZS50cnVzdCxcbiAgfTtcbiAgc3RhdGUuaGlzdG9yeS5wdXNoKHJlY29yZCk7XG4gIHN0YXRlLmxhc3RTYW5jdGlvbk1lc3NhZ2VzID0gc2FuY3Rpb25NZXNzYWdlcztcblxuICAvLyBUcmlnZ2VyIEVuZGxlc3MgSnViaWxlZSBpZiBjb21wbGV0aW5nIFNlYXNvbiAxMCB3aXRoIGEgaGVhbHRoeSBiYXkhXG4gIGNvbnN0IHRyaWdnZXJlZEp1YmlsZWUgPSAhY29sbGFwc2VkICYmICFzdGF0ZS5qdWJpbGVlQWN0aXZlICYmIHN0YXRlLnNlYXNvbiA+PSBzdGF0ZS5tYXhTZWFzb25zO1xuICBpZiAodHJpZ2dlcmVkSnViaWxlZSkge1xuICAgIHN0YXRlLmp1YmlsZWVBY3RpdmUgPSB0cnVlO1xuICB9XG5cbiAgLy8gUGxhaW4tbGFuZ3VhZ2UgZWR1Y2F0aW9uYWwgaW5zaWdodFxuICBsZXQgaW5zaWdodCA9ICcnO1xuICBsZXQgaW5zaWdodFRvbmU6ICdnb29kJyB8ICd3YXJuJyB8ICdkYW5nZXInID0gJ2dvb2QnO1xuICBjb25zdCB0b3RhbENhdGNoID0gcDEuc2Vhc29uQ2F0Y2ggKyBwMi5zZWFzb25DYXRjaDtcblxuICBpZiAoY29sbGFwc2VkKSB7XG4gICAgaW5zaWdodFRvbmUgPSAnZGFuZ2VyJztcbiAgICBpbnNpZ2h0ID1cbiAgICAgICdGaXNoZXJ5IENvbGxhcHNlISBXaXRob3V0IGVub3VnaCBicmVlZGluZyBmaXNoIGxlZnQgaW4gdGhlIGJheSwgdGhlIHBvcHVsYXRpb24gY2Fubm90IHJlY292ZXIuIFRoaXMgaXMgdGhlIGNsYXNzaWMgVHJhZ2VkeSBvZiB0aGUgQ29tbW9ucyBcdTIwMTQgd2hlbiBvcGVuIGNvbXBldGl0aW9uIGRyYWlucyBhIHNoYXJlZCByZXNvdXJjZSBmYXN0ZXIgdGhhbiBuYXR1cmUgY2FuIHJlbmV3IGl0Lic7XG4gIH0gZWxzZSBpZiAodHJpZ2dlcmVkSnViaWxlZSkge1xuICAgIGluc2lnaHRUb25lID0gJ2dvb2QnO1xuICAgIGluc2lnaHQgPVxuICAgICAgJ0VuZGxlc3MgSnViaWxlZSBVbmxvY2tlZCEgWW91IHByb3ZlZCB0aGF0IGNvb3BlcmF0aXZlIHF1b3RhcywgdHJhbnNwYXJlbnQgbW9uaXRvcmluZywgYW5kIHJlY292ZXJ5IHpvbmVzIGNhbiBrZWVwIGEgc2hhcmVkIGNvYXN0YWwgZmlzaGVyeSB0aHJpdmluZyBmb3JldmVyLiBFbmpveSB0aGUgR3JhbmQgQ29hc3RhbCBGZXN0aXZhbCBhbmQgYm9udXMgSnViaWxlZSBCb2F0cyEnO1xuICB9IGVsc2UgaWYgKGVuZFN0b2NrQWZ0ZXJHcm93dGggPCAyMjApIHtcbiAgICBpbnNpZ2h0VG9uZSA9ICdkYW5nZXInO1xuICAgIGluc2lnaHQgPSBgRGFuZ2Vyb3VzbHkgbG93IHN0b2NrICgke2VuZFN0b2NrQWZ0ZXJHcm93dGh9IGZpc2gpISBUaGUgd2F0ZXIgaGFzIHR1cm5lZCBtdXJreSBhbmQgcmVncm93dGggZHJvcHBlZCB0byBvbmx5ICske3JlZ3Jvd3RofS4gVHJ5IGEgQ29uc2VydmF0aW9uIFF1b3RhIGFuZCBmdW5kIGEgTWFyaW5lIFNhbmN0dWFyeSBuZXh0IHNlYXNvbiFgO1xuICB9IGVsc2UgaWYgKHRvdGFsQ2F0Y2ggPiByZWdyb3d0aCArIDIwKSB7XG4gICAgaW5zaWdodFRvbmUgPSAnd2Fybic7XG4gICAgaW5zaWdodCA9IGBZb3VyIGZsZWV0cyBjYXVnaHQgJHt0b3RhbENhdGNofSBmaXNoLCBidXQgbmF0dXJlIG9ubHkgcmVncmV3ICske3JlZ3Jvd3RofS4gSGFydmVzdGluZyBmYXN0ZXIgdGhhbiByZW5ld2FsIHNocmlua3MgdGhlIGJheSBvdmVyIHRpbWUuYDtcbiAgfSBlbHNlIHtcbiAgICBpbnNpZ2h0VG9uZSA9ICdnb29kJztcbiAgICBpbnNpZ2h0ID0gYFN1c3RhaW5hYmxlIGhhcnZlc3QhIFlvdXIgZmxlZXRzIGNhdWdodCAke3RvdGFsQ2F0Y2h9IGZpc2ggYW5kIHRoZSBiYXkgbmF0dXJhbGx5IHJlZ3JldyArJHtyZWdyb3d0aH0gZmlzaCAoZW5kaW5nIGF0ICR7ZW5kU3RvY2tBZnRlckdyb3d0aH0pLiBHcmVhdCBzdGV3YXJkc2hpcCFgO1xuICB9XG5cbiAgcmV0dXJuIHsgcmVjb3JkLCBzYW5jdGlvbk1lc3NhZ2VzLCBpbnNpZ2h0LCBpbnNpZ2h0VG9uZSwgY29sbGFwc2VkLCB0cmlnZ2VyZWRKdWJpbGVlIH07XG59XG4iLCAiaW1wb3J0IHtcbiAgY2FsY3VsYXRlUmVncm93dGgsXG4gIGdldEVmZmVjdGl2ZUNhcGFjaXR5LFxuICBnZXRNU1ksXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGRyYXdSZW5ld2FsQ3VydmUoXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsXG4gIGNvbXBhY3Q6IGJvb2xlYW5cbik6IHZvaWQge1xuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybjtcblxuICBjb25zdCB3ID0gY2FudmFzLndpZHRoO1xuICBjb25zdCBoID0gY2FudmFzLmhlaWdodDtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICBjb25zdCBLID0gZ2V0RWZmZWN0aXZlQ2FwYWNpdHkoc3RhdGUudHJlYXR5LnNhbmN0dWFyaWVzKTtcbiAgY29uc3QgeyBzdG9ja0F0TXN5LCBtYXhZaWVsZCB9ID0gZ2V0TVNZKHN0YXRlLnRyZWF0eS5zYW5jdHVhcmllcyk7XG4gIGNvbnN0IG1heFkgPSBNYXRoLm1heCgyMjAsIE1hdGguY2VpbCgobWF4WWllbGQgKiAxLjI1KSAvIDUwKSAqIDUwKTtcblxuICBjb25zdCBwYWRMID0gY29tcGFjdCA/IDEwIDogMzg7XG4gIGNvbnN0IHBhZFIgPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgY29uc3QgcGFkVCA9IGNvbXBhY3QgPyAxMCA6IDIyO1xuICBjb25zdCBwYWRCID0gY29tcGFjdCA/IDE2IDogMjY7XG4gIGNvbnN0IHBsb3RXID0gdyAtIHBhZEwgLSBwYWRSO1xuICBjb25zdCBwbG90SCA9IGggLSBwYWRUIC0gcGFkQjtcblxuICBjb25zdCB0b1ggPSAobjogbnVtYmVyKSA9PiBwYWRMICsgKE1hdGgubWF4KDAsIE1hdGgubWluKEssIG4pKSAvIEspICogcGxvdFc7XG4gIGNvbnN0IHRvWSA9IChnOiBudW1iZXIpID0+IHBhZFQgKyBwbG90SCAtIChNYXRoLm1heCgwLCBNYXRoLm1pbihtYXhZLCBnKSkgLyBtYXhZKSAqIHBsb3RIO1xuXG4gIC8vIERhbmdlciAvIE1TWSAvIEhpZ2ggem9uZXNcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIxNywgNjcsIDY3LCAwLjE2KSc7XG4gIGN0eC5maWxsUmVjdChwYWRMLCBwYWRULCBwbG90VyAqIDAuMjUsIHBsb3RIKTtcblxuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMzIsIDE2MywgMTA2LCAwLjE1KSc7XG4gIGN0eC5maWxsUmVjdChwYWRMICsgcGxvdFcgKiAwLjM1LCBwYWRULCBwbG90VyAqIDAuMywgcGxvdEgpO1xuXG4gIC8vIEdyaWQgbGluZXNcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4xMiknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHBhZEwsIHBhZFQgKyBwbG90SCk7XG4gIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCBwYWRUICsgcGxvdEgpO1xuICBjdHgubW92ZVRvKHBhZEwsIHBhZFQpO1xuICBjdHgubGluZVRvKHBhZEwsIHBhZFQgKyBwbG90SCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBNU1kgZGFzaGVkIHZlcnRpY2FsIGxpbmVcbiAgY29uc3QgbXN5WCA9IHRvWChzdG9ja0F0TXN5KTtcbiAgY29uc3QgbXN5WSA9IHRvWShtYXhZaWVsZCk7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDQsIDE4NSwgNjYsIDAuNyknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8obXN5WCwgcGFkVCArIHBsb3RIKTtcbiAgY3R4LmxpbmVUbyhtc3lYLCBtc3lZKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIEZpbGxlZCBhcmVhIHVuZGVyIGxvZ2lzdGljIHJlbmV3YWwgY3VydmVcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHBhZEwsIHBhZFQgKyBwbG90SCk7XG4gIGNvbnN0IHN0ZXBzID0gNDg7XG4gIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICBjb25zdCBuID0gKGkgLyBzdGVwcykgKiBLO1xuICAgIGNvbnN0IGcgPSBjYWxjdWxhdGVSZWdyb3d0aChuLCBzdGF0ZS50cmVhdHkuc2FuY3R1YXJpZXMpO1xuICAgIGN0eC5saW5lVG8odG9YKG4pLCB0b1koZykpO1xuICB9XG4gIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCBwYWRUICsgcGxvdEgpO1xuICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBwYWRULCAwLCBwYWRUICsgcGxvdEgpO1xuICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMywgMTg0LCAxOTksIDAuNTUpJyk7XG4gIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIzLCAxODQsIDE5OSwgMC4wNSknKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gQ3VydmUgc3Ryb2tlXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgIGNvbnN0IG4gPSAoaSAvIHN0ZXBzKSAqIEs7XG4gICAgY29uc3QgZyA9IGNhbGN1bGF0ZVJlZ3Jvd3RoKG4sIHN0YXRlLnRyZWF0eS5zYW5jdHVhcmllcyk7XG4gICAgY29uc3QgeCA9IHRvWChuKTtcbiAgICBjb25zdCB5ID0gdG9ZKGcpO1xuICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgfVxuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzRiZTNmMCc7XG4gIGN0eC5saW5lV2lkdGggPSBjb21wYWN0ID8gMi4yIDogMztcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEN1cnJlbnQgc3RvY2sgbWFya2VyXG4gIGNvbnN0IGN1ckcgPSBjYWxjdWxhdGVSZWdyb3d0aChzdGF0ZS5zdG9jaywgc3RhdGUudHJlYXR5LnNhbmN0dWFyaWVzKTtcbiAgY29uc3QgY3VyWCA9IHRvWChzdGF0ZS5zdG9jayk7XG4gIGNvbnN0IGN1clkgPSB0b1koY3VyRyk7XG5cbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC40NSknO1xuICBjdHgubGluZVdpZHRoID0gMS41O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oY3VyWCwgcGFkVCArIHBsb3RIKTtcbiAgY3R4LmxpbmVUbyhjdXJYLCBjdXJZKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEdsb3dpbmcgZG90XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhjdXJYLCBjdXJZLCBjb21wYWN0ID8gNSA6IDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLnN0b2NrIDwgSyAqIDAuMjUgPyAnI2ZmNmI2YicgOiAnIzVlZjJhZCc7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBMYWJlbHNcbiAgY3R4LmZvbnQgPSBjb21wYWN0ID8gJzEwcHggVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnIDogJzExcHggVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnO1xuICBjdHguZmlsbFN0eWxlID0gJyNjZGVhZjAnO1xuICBpZiAoIWNvbXBhY3QpIHtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjRiOTQyJztcbiAgICBjdHguZmlsbFRleHQoYE1TWSAoKyR7bWF4WWllbGR9KWAsIG1zeVgsIE1hdGgubWF4KDEzLCBtc3lZIC0gNykpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjYTdkNGRmJztcbiAgICBjdHguZmlsbFRleHQoJzAgKENvbGxhcHNlKScsIHBhZEwgKyAyNiwgaCAtIDcpO1xuICAgIGN0eC5maWxsVGV4dChgSGFsZiAoJHtzdG9ja0F0TXN5fSlgLCBtc3lYLCBoIC0gNyk7XG4gICAgY3R4LmZpbGxUZXh0KGBNYXggSyAoJHtLfSlgLCBwYWRMICsgcGxvdFcgLSAyMiwgaCAtIDcpO1xuXG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KGArJHttYXhZfWAsIHBhZEwgLSA1LCBwYWRUICsgNik7XG4gICAgY3R4LmZpbGxUZXh0KCcwJywgcGFkTCAtIDUsIHBhZFQgKyBwbG90SCArIDMpO1xuICB9IGVsc2Uge1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY5ZDlkJztcbiAgICBjdHguZmlsbFRleHQoJ0xvdycsIHBhZEwgKyAyLCBoIC0gNCk7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y0Yjk0Mic7XG4gICAgY3R4LmZpbGxUZXh0KCdNU1knLCBtc3lYLCBoIC0gNCk7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjYTdkNGRmJztcbiAgICBjdHguZmlsbFRleHQoYEs6JHtLfWAsIHBhZEwgKyBwbG90VyAtIDIsIGggLSA0KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgZHJhd1JlbmV3YWxDdXJ2ZSB9IGZyb20gJy4vY3VydmUnO1xuaW1wb3J0IHsgU1lTVEVNX1BPUFVQUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQge1xuICBjYWxjdWxhdGVSZWdyb3d0aCxcbiAgZ2V0RWZmZWN0aXZlQ2FwYWNpdHksXG4gIGdldE1TWSxcbiAgZ2V0UXVvdGFMaW1pdEZvckNob2ljZSxcbiAgZ2V0V2F0ZXJTdGF0dXNMYWJlbCxcbiAgTUFYX1NBTkNUVUFSSUVTLFxuICBNT05JVE9SSU5HX0NPU1RfUEVSX0ZMRUVULFxuICByZXNvbHZlVHJlYXR5Vm90ZXMsXG4gIFNBTkNUVUFSWV9DT1NULFxufSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgRWR1UG9wdXAsIFF1b3RhQ2hvaWNlLCBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgUVVPVEFfT1JERVI6IFF1b3RhQ2hvaWNlW10gPSBbJ29wZW4nLCAnbW9kZXJhdGUnLCAnc3RyaWN0J107XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHN0YXRlOiBTaW11bGF0aW9uU3RhdGU7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkxhdW5jaFNlYXNvbjogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkVuZFNlYXNvbkVhcmx5OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uQ29udGludWVGcm9tU3VtbWFyeTogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlc3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uQ2FzdFRvdWNoTmV0OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUGF1c2VUb2dnbGU6IChwYXVzZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBwb3B1cFF1ZXVlOiBFZHVQb3B1cFtdID0gW107XG4gIHByaXZhdGUgY3VycmVudFBvcHVwOiBFZHVQb3B1cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGtleWRvd25IYW5kbGVyOiAoZTogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBlbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSBlbFRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICBwcml2YXRlIGVsQm90dG9tSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Zpc2hpbmctYm90dG9tLWh1ZCcpITtcbiAgcHJpdmF0ZSBlbFRyZWF0eU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyZWF0eS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBlbFN1bW1hcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGVsRWR1TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LW1vZGFsJykhO1xuXG4gIHByaXZhdGUgZWxIdWRDdXJ2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY3VydmUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZWxUcmVhdHlDdXJ2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmVhdHktY3VydmUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3Iob3B0czoge1xuICAgIHN0YXRlOiBTaW11bGF0aW9uU3RhdGU7XG4gICAgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgICBvbkxhdW5jaFNlYXNvbjogKCkgPT4gdm9pZDtcbiAgICBvbkVuZFNlYXNvbkVhcmx5OiAoKSA9PiB2b2lkO1xuICAgIG9uQ29udGludWVGcm9tU3VtbWFyeTogKCkgPT4gdm9pZDtcbiAgICBvblJlc3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICAgIG9uQ2FzdFRvdWNoTmV0OiAoKSA9PiB2b2lkO1xuICAgIG9uUGF1c2VUb2dnbGU6IChwYXVzZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIH0pIHtcbiAgICB0aGlzLnN0YXRlID0gb3B0cy5zdGF0ZTtcbiAgICB0aGlzLmF1ZGlvID0gb3B0cy5hdWRpbztcbiAgICB0aGlzLm9uU3RhcnRHYW1lID0gb3B0cy5vblN0YXJ0R2FtZTtcbiAgICB0aGlzLm9uTGF1bmNoU2Vhc29uID0gb3B0cy5vbkxhdW5jaFNlYXNvbjtcbiAgICB0aGlzLm9uRW5kU2Vhc29uRWFybHkgPSBvcHRzLm9uRW5kU2Vhc29uRWFybHk7XG4gICAgdGhpcy5vbkNvbnRpbnVlRnJvbVN1bW1hcnkgPSBvcHRzLm9uQ29udGludWVGcm9tU3VtbWFyeTtcbiAgICB0aGlzLm9uUmVzdGFydEdhbWUgPSBvcHRzLm9uUmVzdGFydEdhbWU7XG4gICAgdGhpcy5vbkNhc3RUb3VjaE5ldCA9IG9wdHMub25DYXN0VG91Y2hOZXQ7XG4gICAgdGhpcy5vblBhdXNlVG9nZ2xlID0gb3B0cy5vblBhdXNlVG9nZ2xlO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG5cbiAgICB0aGlzLmtleWRvd25IYW5kbGVyID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHRoaXMuaGFuZGxlS2V5ZG93bihlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5ZG93bkhhbmRsZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIFRpdGxlIHNjcmVlblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0b2dnbGVNdXRlID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9ucygpO1xuICAgIH07XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1tdXRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdG9nZ2xlTXV0ZSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdG9nZ2xlTXV0ZSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5lbnF1ZXVlUG9wdXAoU1lTVEVNX1BPUFVQUy5nbG9zc2FyeSwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBNb2JpbGUgLyBUb3VjaCBmaXNoaW5nIGhlbHBlcnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN3aXRjaC1mbGVldCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhdGUuYWN0aXZlVG91Y2hGbGVldCA9IHRoaXMuc3RhdGUuYWN0aXZlVG91Y2hGbGVldCA9PT0gMSA/IDIgOiAxO1xuICAgICAgdGhpcy51cGRhdGVGaXNoaW5nSHVkKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYXN0LW5ldCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub25DYXN0VG91Y2hOZXQoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZC1zZWFzb24nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9uRW5kU2Vhc29uRWFybHkoKTtcbiAgICB9KTtcblxuICAgIC8vIFRyZWF0eSB0YWJsZSBxdW90YSBjYXJkcyAoY2xpY2tpbmcgc2V0cyBib3RoIG9yIFAxOyBlYXN5IHNvbG8gJiBjby1vcCEpXG4gICAgY29uc3QgY2FyZHMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnF1b3RhLWNhcmQnKTtcbiAgICBjYXJkcy5mb3JFYWNoKChjYXJkKSA9PiB7XG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBjaG9pY2UgPSBjYXJkLmRhdGFzZXQucXVvdGEgYXMgUXVvdGFDaG9pY2U7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgLy8gQ2xpY2tpbmcgYSBjYXJkIGRpcmVjdGx5IGFsaWducyBib3RoIHBsYXllcnMgdG8gdGhhdCBjaG9pY2UgZm9yIGVmZm9ydGxlc3MgbW91c2UvdG91Y2ggcGxheVxuICAgICAgICB0aGlzLnN0YXRlLnBsYXllcnNbMF0udm90ZSA9IGNob2ljZTtcbiAgICAgICAgdGhpcy5zdGF0ZS5wbGF5ZXJzWzFdLnZvdGUgPSBjaG9pY2U7XG4gICAgICAgIHJlc29sdmVUcmVhdHlWb3Rlcyh0aGlzLnN0YXRlKTtcbiAgICAgICAgdGhpcy5yZW5kZXJUcmVhdHlUYWJsZSgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXAxLWN5Y2xlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jeWNsZVZvdGUoMCwgMSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wMi1jeWNsZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY3ljbGVWb3RlKDEsIDEpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b2dnbGUtbW9uaXRvcmluZycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNlYXNvbiA8IDIpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhdGUudHJlYXR5Lm1vbml0b3JpbmdFbmFibGVkID0gIXRoaXMuc3RhdGUudHJlYXR5Lm1vbml0b3JpbmdFbmFibGVkO1xuICAgICAgdGhpcy5yZW5kZXJUcmVhdHlUYWJsZSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mdW5kLXNhbmN0dWFyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNlYXNvbiA8IDMpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnRyZWF0eS5zYW5jdHVhcmllcyA+PSBNQVhfU0FOQ1RVQVJJRVMpIHJldHVybjtcbiAgICAgIGNvbnN0IHRvdGFsQ29pbnMgPSB0aGlzLnN0YXRlLnBsYXllcnNbMF0uY29pbnMgKyB0aGlzLnN0YXRlLnBsYXllcnNbMV0uY29pbnM7XG4gICAgICBpZiAodG90YWxDb2lucyA8IFNBTkNUVUFSWV9DT1NUKSByZXR1cm47XG5cbiAgICAgIC8vIFNwbGl0IGNvc3QgZmFpcmx5IGJldHdlZW4gYm90aCBmbGVldHNcbiAgICAgIGxldCByZW1haW5pbmcgPSBTQU5DVFVBUllfQ09TVDtcbiAgICAgIGNvbnN0IHAxUGF5ID0gTWF0aC5taW4odGhpcy5zdGF0ZS5wbGF5ZXJzWzBdLmNvaW5zLCBNYXRoLmNlaWwocmVtYWluaW5nIC8gMikpO1xuICAgICAgdGhpcy5zdGF0ZS5wbGF5ZXJzWzBdLmNvaW5zIC09IHAxUGF5O1xuICAgICAgcmVtYWluaW5nIC09IHAxUGF5O1xuICAgICAgY29uc3QgcDJQYXkgPSBNYXRoLm1pbih0aGlzLnN0YXRlLnBsYXllcnNbMV0uY29pbnMsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0YXRlLnBsYXllcnNbMV0uY29pbnMgLT0gcDJQYXk7XG4gICAgICByZW1haW5pbmcgLT0gcDJQYXk7XG4gICAgICBpZiAocmVtYWluaW5nID4gMCkge1xuICAgICAgICB0aGlzLnN0YXRlLnBsYXllcnNbMF0uY29pbnMgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLnBsYXllcnNbMF0uY29pbnMgLSByZW1haW5pbmcpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnN0YXRlLnRyZWF0eS5zYW5jdHVhcmllcyArPSAxO1xuICAgICAgcmVzb2x2ZVRyZWF0eVZvdGVzKHRoaXMuc3RhdGUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0cmVhdHknKTtcbiAgICAgIHRoaXMucmVuZGVyVHJlYXR5VGFibGUoKTtcbiAgICAgIHRoaXMudXBkYXRlVG9wSHVkKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXAxLXJlYWR5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGF0ZS5wbGF5ZXJzWzBdLnJlYWR5ID0gIXRoaXMuc3RhdGUucGxheWVyc1swXS5yZWFkeTtcbiAgICAgIHRoaXMuY2hlY2tCb3RoUmVhZHlPclJlbmRlcigpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcDItcmVhZHknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXRlLnBsYXllcnNbMV0ucmVhZHkgPSAhdGhpcy5zdGF0ZS5wbGF5ZXJzWzFdLnJlYWR5O1xuICAgICAgdGhpcy5jaGVja0JvdGhSZWFkeU9yUmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdW5jaC1zZWFzb24nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RyZWF0eScpO1xuICAgICAgdGhpcy5vbkxhdW5jaFNlYXNvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gU3VtbWFyeSBtb2RhbCBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LWNvbnRpbnVlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vbkNvbnRpbnVlRnJvbVN1bW1hcnkoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1bW1hcnktcmVzdGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub25SZXN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gRWR1Y2F0aW9uYWwgcG9wdXAgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZWR1LW5leHQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmFkdmFuY2VQb3B1cCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZWR1LXNraXAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAvLyBTa2lwIHJlbWFpbmluZyB0dXRvcmlhbCBzdGVwc1xuICAgICAgdGhpcy5wb3B1cFF1ZXVlID0gdGhpcy5wb3B1cFF1ZXVlLmZpbHRlcigocCkgPT4gIXAuaXNUdXRvcmlhbCk7XG4gICAgICB0aGlzLmN1cnJlbnRQb3B1cCA9IG51bGw7XG4gICAgICB0aGlzLnNob3dOZXh0UG9wdXAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5ZG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgLy8gQWxsb3cgU3BhY2UvRW50ZXIgdG8gYWR2YW5jZSBlZHVjYXRpb25hbCBwb3B1cFxuICAgIGlmICh0aGlzLmN1cnJlbnRQb3B1cCkge1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuYWR2YW5jZVBvcHVwKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndHJlYXR5Jykge1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5jeWNsZVZvdGUoMCwgLTEpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuY3ljbGVWb3RlKDAsIDEpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc3RhdGUucGxheWVyc1swXS5yZWFkeSA9ICF0aGlzLnN0YXRlLnBsYXllcnNbMF0ucmVhZHk7XG4gICAgICAgIHRoaXMuY2hlY2tCb3RoUmVhZHlPclJlbmRlcigpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0xlZnQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmN5Y2xlVm90ZSgxLCAtMSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmN5Y2xlVm90ZSgxLCAxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnN0YXRlLnBsYXllcnNbMV0ucmVhZHkgPSAhdGhpcy5zdGF0ZS5wbGF5ZXJzWzFdLnJlYWR5O1xuICAgICAgICB0aGlzLmNoZWNrQm90aFJlYWR5T3JSZW5kZXIoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGN5Y2xlVm90ZShwbGF5ZXJJbmRleDogMCB8IDEsIGRpcjogMSB8IC0xKTogdm9pZCB7XG4gICAgY29uc3QgY3VyID0gdGhpcy5zdGF0ZS5wbGF5ZXJzW3BsYXllckluZGV4XS52b3RlO1xuICAgIGNvbnN0IGlkeCA9IFFVT1RBX09SREVSLmluZGV4T2YoY3VyKTtcbiAgICBjb25zdCBuZXh0SWR4ID0gKGlkeCArIGRpciArIFFVT1RBX09SREVSLmxlbmd0aCkgJSBRVU9UQV9PUkRFUi5sZW5ndGg7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXJzW3BsYXllckluZGV4XS52b3RlID0gUVVPVEFfT1JERVJbbmV4dElkeF07XG4gICAgcmVzb2x2ZVRyZWF0eVZvdGVzKHRoaXMuc3RhdGUpO1xuICAgIHRoaXMucmVuZGVyVHJlYXR5VGFibGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tCb3RoUmVhZHlPclJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlclRyZWF0eVRhYmxlKCk7XG4gICAgaWYgKHRoaXMuc3RhdGUucGxheWVyc1swXS5yZWFkeSAmJiB0aGlzLnN0YXRlLnBsYXllcnNbMV0ucmVhZHkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndHJlYXR5Jyk7XG4gICAgICB0aGlzLm9uTGF1bmNoU2Vhc29uKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZU11dGVCdXR0b25zKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1tdXRlJykhLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9GRicgOiAnU291bmQ6IE9OJztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSEudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdPRkYnIDogJ1NGWCc7XG4gIH1cblxuICBwdWJsaWMgZW5xdWV1ZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc3RlcCBvZiBUVVRPUklBTF9TVEVQUykge1xuICAgICAgdGhpcy5wb3B1cFF1ZXVlLnB1c2goc3RlcCk7XG4gICAgfVxuICAgIHRoaXMuc2hvd05leHRQb3B1cCgpO1xuICB9XG5cbiAgcHVibGljIGVucXVldWVQb3B1cChwb3B1cDogRWR1UG9wdXAsIGZvcmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoIWZvcmNlICYmIHRoaXMuc3RhdGUuc2VlblBvcHVwc1twb3B1cC5pZF0pIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLnNlZW5Qb3B1cHNbcG9wdXAuaWRdID0gdHJ1ZTtcbiAgICB0aGlzLnBvcHVwUXVldWUucHVzaChwb3B1cCk7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRQb3B1cCkge1xuICAgICAgdGhpcy5zaG93TmV4dFBvcHVwKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlUG9wdXAoKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50UG9wdXAgPSBudWxsO1xuICAgIHRoaXMuc2hvd05leHRQb3B1cCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93TmV4dFBvcHVwKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLnBvcHVwUXVldWUuc2hpZnQoKSB8fCBudWxsO1xuICAgIHRoaXMuY3VycmVudFBvcHVwID0gbmV4dDtcblxuICAgIGlmICghbmV4dCkge1xuICAgICAgdGhpcy5lbEVkdU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vblBhdXNlVG9nZ2xlKGZhbHNlKTtcbiAgICAgIHRoaXMuc3luY1NjcmVlblZpc2liaWxpdHkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm9uUGF1c2VUb2dnbGUodHJ1ZSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS10YWcnKSEudGV4dENvbnRlbnQgPSBuZXh0LnRhZztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LXRpdGxlJykhLnRleHRDb250ZW50ID0gbmV4dC50aXRsZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LWJvZHknKSEudGV4dENvbnRlbnQgPSBuZXh0LmJvZHk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS12b2NhYicpIS50ZXh0Q29udGVudCA9IG5leHQudm9jYWI7XG5cbiAgICBjb25zdCBza2lwQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lZHUtc2tpcCcpITtcbiAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lZHUtbmV4dCcpITtcbiAgICBpZiAobmV4dC5pc1R1dG9yaWFsKSB7XG4gICAgICBza2lwQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgaXNMYXN0ID0gKG5leHQuc3RlcEluZGV4ID8/IDApID49IChuZXh0LnRvdGFsU3RlcHMgPz8gMSkgLSAxO1xuICAgICAgbmV4dEJ0bi50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdTdGFydCBQbGFubmluZyEnIDogJ05leHQgVGlwIFx1MjE5Mic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNraXBCdG4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gJ0dvdCBJdCEnO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1NjcmVlblZpc2liaWxpdHkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jU2NyZWVuVmlzaWJpbGl0eSgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZS5zY3JlZW47XG4gICAgY29uc3QgcG9wdXBBY3RpdmUgPSB0aGlzLmN1cnJlbnRQb3B1cCAhPT0gbnVsbDtcblxuICAgIHRoaXMuZWxFZHVNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhcG9wdXBBY3RpdmUpO1xuICAgIHRoaXMuZWxUaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwb3B1cEFjdGl2ZSB8fCBzICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmVsVG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBvcHVwQWN0aXZlIHx8IHMgIT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5lbEJvdHRvbUh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwb3B1cEFjdGl2ZSB8fCBzICE9PSAncGxheWluZycpO1xuICAgIHRoaXMuZWxUcmVhdHlNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwb3B1cEFjdGl2ZSB8fCBzICE9PSAndHJlYXR5Jyk7XG4gICAgdGhpcy5lbFN1bW1hcnlNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgJ2hpZGRlbicsXG4gICAgICBwb3B1cEFjdGl2ZSB8fCAocyAhPT0gJ3N1bW1hcnknICYmIHMgIT09ICdnYW1lb3ZlcicpXG4gICAgKTtcblxuICAgIGlmICghcG9wdXBBY3RpdmUgJiYgcyA9PT0gJ3RyZWF0eScpIHtcbiAgICAgIHRoaXMucmVuZGVyVHJlYXR5VGFibGUoKTtcbiAgICB9XG4gICAgaWYgKCFwb3B1cEFjdGl2ZSAmJiBzID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudXBkYXRlVG9wSHVkKCk7XG4gICAgICB0aGlzLnVwZGF0ZUZpc2hpbmdIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVG9wSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IFtwMSwgcDJdID0gdGhpcy5zdGF0ZS5wbGF5ZXJzO1xuICAgIGNvbnN0IGxpbWl0ID0gdGhpcy5zdGF0ZS50cmVhdHkucXVvdGFMaW1pdFBlckZsZWV0O1xuICAgIGNvbnN0IGxpbWl0U3RyID0gTnVtYmVyLmlzRmluaXRlKGxpbWl0KSA/IFN0cmluZyhsaW1pdCkgOiAnXHUyMjFFJztcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcDEtY2F0Y2gnKSEudGV4dENvbnRlbnQgPSBgJHtwMS5zZWFzb25DYXRjaH0gLyAke2xpbWl0U3RyfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wMi1jYXRjaCcpIS50ZXh0Q29udGVudCA9IGAke3AyLnNlYXNvbkNhdGNofSAvICR7bGltaXRTdHJ9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXAxLWNvaW5zJykhLnRleHRDb250ZW50ID0gU3RyaW5nKHAxLmNvaW5zKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXAyLWNvaW5zJykhLnRleHRDb250ZW50ID0gU3RyaW5nKHAyLmNvaW5zKTtcblxuICAgIGNvbnN0IHAxQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wMS1iYXInKSE7XG4gICAgY29uc3QgcDJCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXAyLWJhcicpITtcbiAgICBjb25zdCBkZW5vbSA9IE51bWJlci5pc0Zpbml0ZShsaW1pdCkgPyBsaW1pdCA6IDEyMDtcbiAgICBwMUJhci5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKHAxLnNlYXNvbkNhdGNoIC8gZGVub20pICogMTAwKX0lYDtcbiAgICBwMkJhci5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKHAyLnNlYXNvbkNhdGNoIC8gZGVub20pICogMTAwKX0lYDtcbiAgICBwMUJhci5jbGFzc0xpc3QudG9nZ2xlKCdvdmVyJywgTnVtYmVyLmlzRmluaXRlKGxpbWl0KSAmJiBwMS5zZWFzb25DYXRjaCA+IGxpbWl0KTtcbiAgICBwMkJhci5jbGFzc0xpc3QudG9nZ2xlKCdvdmVyJywgTnVtYmVyLmlzRmluaXRlKGxpbWl0KSAmJiBwMi5zZWFzb25DYXRjaCA+IGxpbWl0KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2Vhc29uJykhLnRleHRDb250ZW50ID0gdGhpcy5zdGF0ZS5qdWJpbGVlQWN0aXZlXG4gICAgICA/IGBKdWJpbGVlICMke3RoaXMuc3RhdGUuc2Vhc29ufWBcbiAgICAgIDogYCR7dGhpcy5zdGF0ZS5zZWFzb259IC8gJHt0aGlzLnN0YXRlLm1heFNlYXNvbnN9YDtcblxuICAgIGNvbnN0IHN0b2NrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0b2NrJykhO1xuICAgIHN0b2NrRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLnN0YXRlLnN0b2NrKSk7XG4gICAgc3RvY2tFbC5jbGFzc05hbWUgPVxuICAgICAgJ2h1ZC12YWx1ZSAnICtcbiAgICAgICh0aGlzLnN0YXRlLnN0b2NrIDwgMjQwID8gJ2RhbmdlcicgOiB0aGlzLnN0YXRlLnN0b2NrIDwgNDIwID8gJ3dhcm4nIDogJ2VtZXJhbGQnKTtcblxuICAgIGNvbnN0IHRydXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRydXN0JykhO1xuICAgIHRydXN0RWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0YXRlLnRydXN0fSVgO1xuICAgIHRydXN0RWwuY2xhc3NOYW1lID1cbiAgICAgICdodWQtdmFsdWUgJyArXG4gICAgICAodGhpcy5zdGF0ZS50cnVzdCA8IDQ1ID8gJ2RhbmdlcicgOiB0aGlzLnN0YXRlLnRydXN0IDwgNzUgPyAnd2FybicgOiAnJyk7XG5cbiAgICBjb25zdCB0aW1lcldyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyLXdyYXAnKSE7XG4gICAgdGltZXJXcmFwLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXInKSEudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoXG4gICAgICB0aGlzLnN0YXRlLnNlYXNvblRpbWVMZWZ0XG4gICAgKX1zYDtcblxuICAgIGRvY3VtZW50XG4gICAgICAuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1qdWJpbGVlLWJhZGdlJykhXG4gICAgICAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXRoaXMuc3RhdGUuanViaWxlZUFjdGl2ZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlRmlzaGluZ0h1ZCgpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdhdGVyLXN0YXR1cycpIS50ZXh0Q29udGVudCA9IGdldFdhdGVyU3RhdHVzTGFiZWwoXG4gICAgICB0aGlzLnN0YXRlXG4gICAgKTtcbiAgICBkcmF3UmVuZXdhbEN1cnZlKHRoaXMuZWxIdWRDdXJ2ZSwgdGhpcy5zdGF0ZSwgdHJ1ZSk7XG5cbiAgICBjb25zdCBzd2l0Y2hCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN3aXRjaC1mbGVldCcpITtcbiAgICBpZiAodGhpcy5zdGF0ZS5hY3RpdmVUb3VjaEZsZWV0ID09PSAxKSB7XG4gICAgICBzd2l0Y2hCdG4udGV4dENvbnRlbnQgPSAnU3RlZXI6IFAxIFRlYWwnO1xuICAgICAgc3dpdGNoQnRuLmNsYXNzTmFtZSA9ICdidG4gYnRuLXNtJztcbiAgICB9IGVsc2Uge1xuICAgICAgc3dpdGNoQnRuLnRleHRDb250ZW50ID0gJ1N0ZWVyOiBQMiBDb3JhbCc7XG4gICAgICBzd2l0Y2hCdG4uY2xhc3NOYW1lID0gJ2J0biBidG4tc20gYnRuLWNvcmFsJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyVHJlYXR5VGFibGUoKTogdm9pZCB7XG4gICAgY29uc3QgW3AxLCBwMl0gPSB0aGlzLnN0YXRlLnBsYXllcnM7XG4gICAgY29uc3QgSyA9IGdldEVmZmVjdGl2ZUNhcGFjaXR5KHRoaXMuc3RhdGUudHJlYXR5LnNhbmN0dWFyaWVzKTtcbiAgICBjb25zdCB7IG1heFlpZWxkIH0gPSBnZXRNU1kodGhpcy5zdGF0ZS50cmVhdHkuc2FuY3R1YXJpZXMpO1xuICAgIGNvbnN0IHJlZ3Jvd3RoID0gY2FsY3VsYXRlUmVncm93dGgodGhpcy5zdGF0ZS5zdG9jaywgdGhpcy5zdGF0ZS50cmVhdHkuc2FuY3R1YXJpZXMpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyZWF0eS1zZWFzb24tdGFnJykhLnRleHRDb250ZW50ID0gdGhpcy5zdGF0ZS5qdWJpbGVlQWN0aXZlXG4gICAgICA/IGBFbmRsZXNzIEp1YmlsZWUgXHUyMDE0IFNlYXNvbiAke3RoaXMuc3RhdGUuc2Vhc29ufWBcbiAgICAgIDogYFNlYXNvbiAke3RoaXMuc3RhdGUuc2Vhc29ufSBvZiAke3RoaXMuc3RhdGUubWF4U2Vhc29uc31gO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyZWF0eS1tc3ktYmFkZ2UnKSEudGV4dENvbnRlbnQgPSBgTVNZOiArJHttYXhZaWVsZH0vc2Vhc29uYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJlYXR5LXN0b2NrLXJlYWRvdXQnKSEudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKFxuICAgICAgdGhpcy5zdGF0ZS5zdG9ja1xuICAgICl9IC8gJHtLfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyZWF0eS1ncm93dGgtcmVhZG91dCcpIS50ZXh0Q29udGVudCA9IGArJHtyZWdyb3d0aH0gZmlzaGA7XG5cbiAgICBjb25zdCBtb2RMaW1pdCA9IGdldFF1b3RhTGltaXRGb3JDaG9pY2UoJ21vZGVyYXRlJywgdGhpcy5zdGF0ZS50cmVhdHkuc2FuY3R1YXJpZXMpO1xuICAgIGNvbnN0IHN0cmljdExpbWl0ID0gZ2V0UXVvdGFMaW1pdEZvckNob2ljZSgnc3RyaWN0JywgdGhpcy5zdGF0ZS50cmVhdHkuc2FuY3R1YXJpZXMpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdW90YS1tb2QtZGVzYycpIS50ZXh0Q29udGVudCA9IGBNYXggJHttb2RMaW1pdH0gZmlzaCBwZXIgZmxlZXQuYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVvdGEtc3RyaWN0LWRlc2MnKSEudGV4dENvbnRlbnQgPSBgTWF4ICR7c3RyaWN0TGltaXR9IGZpc2ggcGVyIGZsZWV0LmA7XG5cbiAgICBjb25zdCBhZ3JlZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyZWF0eS1hZ3JlZW1lbnQtYmFkZ2UnKSE7XG4gICAgaWYgKHRoaXMuc3RhdGUudHJlYXR5LmFncmVlZCkge1xuICAgICAgYWdyZWVCYWRnZS50ZXh0Q29udGVudCA9IGBBZ3JlZWQ6ICR7dGhpcy5sYWJlbEZvclF1b3RhKHRoaXMuc3RhdGUudHJlYXR5LmFjdGl2ZVF1b3RhKX1gO1xuICAgICAgYWdyZWVCYWRnZS5zdHlsZS5iYWNrZ3JvdW5kID0gJyNlNGY4ZjAnO1xuICAgICAgYWdyZWVCYWRnZS5zdHlsZS5jb2xvciA9ICcjMTI2YjQ2JztcbiAgICB9IGVsc2Uge1xuICAgICAgYWdyZWVCYWRnZS50ZXh0Q29udGVudCA9ICdObyBEZWFsIFx1MjE5MiBPcGVuIEFjY2VzcyEnO1xuICAgICAgYWdyZWVCYWRnZS5zdHlsZS5iYWNrZ3JvdW5kID0gJyNmZGVhZWEnO1xuICAgICAgYWdyZWVCYWRnZS5zdHlsZS5jb2xvciA9ICcjOWUyMzIzJztcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgcXVvdGEgY2FyZHMgJiByZW5kZXIgdm90ZSBjaGlwc1xuICAgIGNvbnN0IGNhcmRzID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5xdW90YS1jYXJkJyk7XG4gICAgY2FyZHMuZm9yRWFjaCgoY2FyZCkgPT4ge1xuICAgICAgY29uc3QgcSA9IGNhcmQuZGF0YXNldC5xdW90YSBhcyBRdW90YUNob2ljZTtcbiAgICAgIGNvbnN0IHAxSGVyZSA9IHAxLnZvdGUgPT09IHE7XG4gICAgICBjb25zdCBwMkhlcmUgPSBwMi52b3RlID09PSBxO1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZC1wMScsIHAxSGVyZSAmJiAhcDJIZXJlKTtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQtcDInLCBwMkhlcmUgJiYgIXAxSGVyZSk7XG4gICAgICBjYXJkLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkLWJvdGgnLCBwMUhlcmUgJiYgcDJIZXJlKTtcblxuICAgICAgY29uc3QgY2hpcFdyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgY2hpcHMtJHtxfWApITtcbiAgICAgIGNoaXBXcmFwLmlubmVySFRNTCA9ICcnO1xuICAgICAgaWYgKHAxSGVyZSkge1xuICAgICAgICBjb25zdCBjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBjLmNsYXNzTmFtZSA9ICdjaGlwIHAxJztcbiAgICAgICAgYy50ZXh0Q29udGVudCA9ICdQMSc7XG4gICAgICAgIGNoaXBXcmFwLmFwcGVuZENoaWxkKGMpO1xuICAgICAgfVxuICAgICAgaWYgKHAySGVyZSkge1xuICAgICAgICBjb25zdCBjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBjLmNsYXNzTmFtZSA9ICdjaGlwIHAyJztcbiAgICAgICAgYy50ZXh0Q29udGVudCA9ICdQMic7XG4gICAgICAgIGNoaXBXcmFwLmFwcGVuZENoaWxkKGMpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wMS1jeWNsZScpIS50ZXh0Q29udGVudCA9IGBQMSBWb3RlOiAke3RoaXMubGFiZWxGb3JRdW90YShcbiAgICAgIHAxLnZvdGVcbiAgICApfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wMi1jeWNsZScpIS50ZXh0Q29udGVudCA9IGBQMiBWb3RlOiAke3RoaXMubGFiZWxGb3JRdW90YShcbiAgICAgIHAyLnZvdGVcbiAgICApfWA7XG5cbiAgICAvLyBNb25pdG9yaW5nIGJ1dHRvblxuICAgIGNvbnN0IG1vbkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9nZ2xlLW1vbml0b3JpbmcnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBjb25zdCBtb25UYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9uaXRvcmluZy1sb2NrLXRhZycpITtcbiAgICBpZiAodGhpcy5zdGF0ZS5zZWFzb24gPCAyKSB7XG4gICAgICBtb25CdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgbW9uQnRuLnRleHRDb250ZW50ID0gJ0xvY2tlZCc7XG4gICAgICBtb25CdG4uY2xhc3NOYW1lID0gJ2J0biBidG4tc20gYnRuLWNyZWFtJztcbiAgICAgIG1vblRhZy50ZXh0Q29udGVudCA9ICdVbmxvY2tzIFNlYXNvbiAyJztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY2FuQWZmb3JkID1cbiAgICAgICAgcDEuY29pbnMgPj0gTU9OSVRPUklOR19DT1NUX1BFUl9GTEVFVCAmJiBwMi5jb2lucyA+PSBNT05JVE9SSU5HX0NPU1RfUEVSX0ZMRUVUO1xuICAgICAgbW9uQnRuLmRpc2FibGVkID0gIXRoaXMuc3RhdGUudHJlYXR5Lm1vbml0b3JpbmdFbmFibGVkICYmICFjYW5BZmZvcmQ7XG4gICAgICBtb25CdG4udGV4dENvbnRlbnQgPSB0aGlzLnN0YXRlLnRyZWF0eS5tb25pdG9yaW5nRW5hYmxlZCA/ICdPTiAoQWN0aXZlKScgOiAnT0ZGJztcbiAgICAgIG1vbkJ0bi5jbGFzc05hbWUgPSB0aGlzLnN0YXRlLnRyZWF0eS5tb25pdG9yaW5nRW5hYmxlZFxuICAgICAgICA/ICdidG4gYnRuLXNtIGJ0bi1lbWVyYWxkJ1xuICAgICAgICA6ICdidG4gYnRuLXNtIGJ0bi1jcmVhbSc7XG4gICAgICBtb25UYWcudGV4dENvbnRlbnQgPSAnQWN0aXZlIFRvb2wnO1xuICAgIH1cblxuICAgIC8vIFNhbmN0dWFyeSBidXR0b25cbiAgICBjb25zdCBzYW5jQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mdW5kLXNhbmN0dWFyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIGNvbnN0IHNhbmNUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2FuY3R1YXJ5LWNvdW50LXRhZycpITtcbiAgICBzYW5jVGFnLnRleHRDb250ZW50ID0gYCR7dGhpcy5zdGF0ZS50cmVhdHkuc2FuY3R1YXJpZXN9IC8gJHtNQVhfU0FOQ1RVQVJJRVN9YDtcbiAgICBpZiAodGhpcy5zdGF0ZS5zZWFzb24gPCAzKSB7XG4gICAgICBzYW5jQnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHNhbmNCdG4udGV4dENvbnRlbnQgPSAnU2Vhc29uIDMrJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUudHJlYXR5LnNhbmN0dWFyaWVzID49IE1BWF9TQU5DVFVBUklFUykge1xuICAgICAgc2FuY0J0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICBzYW5jQnRuLnRleHRDb250ZW50ID0gJ01heGVkISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGNvbWJpbmVkQ29pbnMgPSBwMS5jb2lucyArIHAyLmNvaW5zO1xuICAgICAgc2FuY0J0bi5kaXNhYmxlZCA9IGNvbWJpbmVkQ29pbnMgPCBTQU5DVFVBUllfQ09TVDtcbiAgICAgIHNhbmNCdG4udGV4dENvbnRlbnQgPSBgRnVuZCAoJHtTQU5DVFVBUllfQ09TVH1jKWA7XG4gICAgfVxuXG4gICAgLy8gUmVhZHkgYnV0dG9uc1xuICAgIGNvbnN0IHIxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wMS1yZWFkeScpITtcbiAgICBjb25zdCByMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcDItcmVhZHknKSE7XG4gICAgcjEudGV4dENvbnRlbnQgPSBwMS5yZWFkeSA/ICdQMSBSZWFkeSBcdTI3MTMnIDogJ1AxIFJlYWR5IChTcGFjZSknO1xuICAgIHIyLnRleHRDb250ZW50ID0gcDIucmVhZHkgPyAnUDIgUmVhZHkgXHUyNzEzJyA6ICdQMiBSZWFkeSAoRW50ZXIpJztcblxuICAgIGRyYXdSZW5ld2FsQ3VydmUodGhpcy5lbFRyZWF0eUN1cnZlLCB0aGlzLnN0YXRlLCBmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1NlYXNvblN1bW1hcnkob3B0czoge1xuICAgIHN0YXJ0U3RvY2s6IG51bWJlcjtcbiAgICBlbmRTdG9ja0JlZm9yZUdyb3d0aDogbnVtYmVyO1xuICAgIHJlZ3Jvd3RoOiBudW1iZXI7XG4gICAgZW5kU3RvY2tBZnRlckdyb3d0aDogbnVtYmVyO1xuICAgIHNhbmN0aW9uTWVzc2FnZXM6IHN0cmluZ1tdO1xuICAgIGluc2lnaHQ6IHN0cmluZztcbiAgICBpbnNpZ2h0VG9uZTogJ2dvb2QnIHwgJ3dhcm4nIHwgJ2Rhbmdlcic7XG4gICAgY29sbGFwc2VkOiBib29sZWFuO1xuICAgIHRyaWdnZXJlZEp1YmlsZWU6IGJvb2xlYW47XG4gIH0pOiB2b2lkIHtcbiAgICBjb25zdCBbcDEsIHAyXSA9IHRoaXMuc3RhdGUucGxheWVycztcbiAgICBjb25zdCB0aXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGl0bGUnKSE7XG4gICAgY29uc3QgdGFnRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10YWcnKSE7XG5cbiAgICBpZiAob3B0cy5jb2xsYXBzZWQpIHtcbiAgICAgIHRpdGxlRWwudGV4dENvbnRlbnQgPSAnRmlzaGVyeSBDb2xsYXBzZWQgXHUyMDE0IEdhbWUgT3Zlcic7XG4gICAgICB0YWdFbC50ZXh0Q29udGVudCA9ICdUcmFnZWR5IG9mIHRoZSBDb21tb25zJztcbiAgICB9IGVsc2UgaWYgKG9wdHMudHJpZ2dlcmVkSnViaWxlZSkge1xuICAgICAgdGl0bGVFbC50ZXh0Q29udGVudCA9ICdTZWFzb24gMTAgVmljdG9yeSBcdTIwMTQgRW5kbGVzcyBKdWJpbGVlISc7XG4gICAgICB0YWdFbC50ZXh0Q29udGVudCA9ICdHcmFuZCBDb2FzdGFsIEZlc3RpdmFsISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRpdGxlRWwudGV4dENvbnRlbnQgPSBgU2Vhc29uICR7dGhpcy5zdGF0ZS5zZWFzb259IENvbXBsZXRlIWA7XG4gICAgICB0YWdFbC50ZXh0Q29udGVudCA9IGBXYXRlcjogJHtnZXRXYXRlclN0YXR1c0xhYmVsKHRoaXMuc3RhdGUpfWA7XG4gICAgfVxuXG4gICAgY29uc3Qgc3RhdHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN0YXRzJykhO1xuICAgIHN0YXRzRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktYm94XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsYWJlbFwiPlAxIFRlYWwgQ2F0Y2g8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInZhbFwiIHN0eWxlPVwiY29sb3I6dmFyKC0tdGVhbC1kYXJrKTtcIj4ke3AxLnNlYXNvbkNhdGNofSBmaXNoPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWJveFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGFiZWxcIj5QMiBDb3JhbCBDYXRjaDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidmFsXCIgc3R5bGU9XCJjb2xvcjp2YXIoLS1jb3JhbC1kYXJrKTtcIj4ke3AyLnNlYXNvbkNhdGNofSBmaXNoPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWJveFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGFiZWxcIj5OYXR1cmFsIFJlZ3Jvd3RoPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2YWxcIiBzdHlsZT1cImNvbG9yOnZhcigtLWVtZXJhbGQpO1wiPiske29wdHMucmVncm93dGh9IGZpc2g8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktYm94XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsYWJlbFwiPk5ldyBGaXNoIFN0b2NrPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2YWxcIj4ke29wdHMuZW5kU3RvY2tBZnRlckdyb3d0aH08L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCBpbnNpZ2h0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1pbnNpZ2h0JykhO1xuICAgIGluc2lnaHRFbC50ZXh0Q29udGVudCA9IG9wdHMuaW5zaWdodDtcbiAgICBpbnNpZ2h0RWwuY2xhc3NOYW1lID1cbiAgICAgICdpbnNpZ2h0LWJhbm5lcicgK1xuICAgICAgKG9wdHMuaW5zaWdodFRvbmUgPT09ICd3YXJuJ1xuICAgICAgICA/ICcgd2FybidcbiAgICAgICAgOiBvcHRzLmluc2lnaHRUb25lID09PSAnZGFuZ2VyJ1xuICAgICAgICA/ICcgZGFuZ2VyJ1xuICAgICAgICA6ICcnKTtcblxuICAgIGNvbnN0IHNhbmNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXNhbmN0aW9ucycpITtcbiAgICBpZiAob3B0cy5zYW5jdGlvbk1lc3NhZ2VzLmxlbmd0aCA+IDApIHtcbiAgICAgIHNhbmNFbC50ZXh0Q29udGVudCA9IG9wdHMuc2FuY3Rpb25NZXNzYWdlcy5qb2luKCcgJyk7XG4gICAgICBzYW5jRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNhbmNFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb250QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LWNvbnRpbnVlJykhO1xuICAgIGNvbnN0IHJlc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1bW1hcnktcmVzdGFydCcpITtcbiAgICBpZiAob3B0cy5jb2xsYXBzZWQpIHtcbiAgICAgIGNvbnRCdG4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXN0YXJ0QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb250QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29udEJ0bi50ZXh0Q29udGVudCA9IG9wdHMudHJpZ2dlcmVkSnViaWxlZVxuICAgICAgICA/ICdTdGFydCBFbmRsZXNzIEp1YmlsZWUgRmVzdGl2YWwhJ1xuICAgICAgICA6IGBQbGFuIFNlYXNvbiAke3RoaXMuc3RhdGUuc2Vhc29uICsgMX0gXHUyMTkyYDtcbiAgICAgIHJlc3RhcnRCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXRoaXMuc3RhdGUuanViaWxlZUFjdGl2ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jU2NyZWVuVmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYWJlbEZvclF1b3RhKHE6IFF1b3RhQ2hvaWNlKTogc3RyaW5nIHtcbiAgICBpZiAocSA9PT0gJ29wZW4nKSByZXR1cm4gJ09wZW4gQWNjZXNzJztcbiAgICBpZiAocSA9PT0gJ21vZGVyYXRlJykgcmV0dXJuICdTdXN0YWluYWJsZSc7XG4gICAgcmV0dXJuICdDb25zZXJ2YXRpb24nO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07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
