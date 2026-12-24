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

  // src/data.ts
  var LEVERS = {
    rd_subsidies: {
      id: "rd_subsidies",
      name: "R&D Subsidies",
      shortName: "Solar & Wind R&D",
      subtitle: "Solar, Wind & Batteries",
      icon: "\u2600\uFE0F",
      accentColor: "#10b981",
      baseCost: 14,
      costStep: 5,
      maxLevel: 10,
      effectSummary: "Accelerates Wright\u2019s Law cost drops & expands clean power.",
      realWorldNote: "In the real world, solar panel and lithium-battery prices fell 80\u201390% in just 10 years thanks to early R&D and mass manufacturing!",
      topicId: "wrights_law"
    },
    grid_transmission: {
      id: "grid_transmission",
      name: "Grid Transmission",
      shortName: "Smart Grid",
      subtitle: "High-Voltage Lines & Storage",
      icon: "\u26A1",
      accentColor: "#0284c7",
      baseCost: 16,
      costStep: 5,
      maxLevel: 10,
      effectSummary: "Raises transmission cap (+32 GW) & adds battery reserves.",
      realWorldNote: "Sunny deserts and windy plains need modern high-voltage power lines and big grid batteries to deliver clean electricity to cities.",
      topicId: "grid_bottleneck"
    },
    heat_pumps: {
      id: "heat_pumps",
      name: "Heat Pumps & Homes",
      shortName: "Heat Pumps",
      subtitle: "Clean Heating & Cooling",
      icon: "\u{1F3E1}",
      accentColor: "#0d9488",
      baseCost: 12,
      costStep: 4,
      maxLevel: 10,
      effectSummary: "Cuts home emissions, boosts efficiency & softens heatwaves.",
      realWorldNote: "A heat pump moves heat instead of burning fuel\u2014delivering 3\xD7 more warmth per unit of energy and doubling as an efficient AC in summer!",
      topicId: "heat_pumps"
    },
    industrial_decarb: {
      id: "industrial_decarb",
      name: "Green Industry",
      shortName: "Clean Industry",
      subtitle: "Green Steel, Cement & Freight",
      icon: "\u{1F3ED}",
      accentColor: "#f59e0b",
      baseCost: 18,
      costStep: 6,
      maxLevel: 10,
      effectSummary: "Slashes heavy industrial emissions to bend warming below +2.0\xB0C.",
      realWorldNote: "Steel, cement, and cargo shipping make up ~30% of emissions. Electric furnaces and green hydrogen help clean up the toughest sectors.",
      topicId: "green_industry"
    }
  };
  var LEVER_ORDER = [
    "rd_subsidies",
    "grid_transmission",
    "heat_pumps",
    "industrial_decarb"
  ];
  var TUTORIAL_STEPS = [
    {
      id: "welcome",
      title: "Welcome, Climate Strategist!",
      mascot: "fox",
      body: 'Doing nothing ("it\u2019s already too late") leaves the planet on a +3.5\xB0C warming track. Your mission from 2025 to 2050 is to invest smartly and bend the projected warming curve down to +1.8\xB0C or better!',
      tip: "Watch the emerald Warming Curve in the bottom-left chart\u2014every smart policy bends it lower."
    },
    {
      id: "wrights_law",
      title: "The Secret Weapon: Learning Curves",
      mascot: "beaver",
      body: "In economics, Wright\u2019s Law means the more solar panels, wind turbines, and batteries we build, the cheaper they get! Push Clean Energy Cost ($/MWh) below Fossil Fuel Parity ($68/MWh), and clean power becomes the cheapest default everywhere.",
      tip: "Invest in R&D Subsidies early to trigger rapid 80\u201390% cost drops!",
      highlightSelector: "#lever-rd_subsidies"
    },
    {
      id: "grid_balance",
      title: "Keep the Lights On & Public Happy",
      mascot: "owl",
      body: "You earn new Budget ($B) every quarter, boosted by Public Goodwill. If electricity demand outpaces your Grid Transmission lines, clean power gets stuck (Grid Bottleneck) or causes brownouts (Energy Deficit).",
      tip: "Use Play / Pause / Step in the top bar anytime you want to pause and think!",
      highlightSelector: "#top-controls"
    },
    {
      id: "first_move",
      title: "Make Your First Investment!",
      mascot: "fox",
      body: 'Click "Invest" on R&D Subsidies (or any lever below) to kick off the clean-energy transition right now. Don\u2019t worry\u2014helpful K-12 guides will pop up whenever a new system or challenge appears!',
      tip: "Tip: Press keys 1\u20134 for quick investments, or Space to Pause/Play.",
      highlightSelector: "#lever-dock",
      requireAction: "invest"
    }
  ];
  var EXPLANATION_TOPICS = {
    wrights_law: {
      id: "wrights_law",
      title: "Wright\u2019s Law (Learning Curves)",
      category: "Clean Tech Economics",
      mascot: "fox",
      plainSummary: "Every time factories double how many solar panels or batteries they make, the cost drops by ~20%.",
      howItWorks: "Investing in R&D Subsidies builds more clean tech today. That experience helps engineers make factories faster and cheaper tomorrow, creating a snowball effect.",
      realWorldFact: "Between 2010 and 2022, real-world solar power got 89% cheaper and lithium-ion batteries got 88% cheaper!",
      actionTip: "Keep funding R&D until Clean Cost drops below $68/MWh (Grid Parity) to unlock rapid automatic clean growth!"
    },
    grid_parity: {
      id: "grid_parity",
      title: "Grid Parity Reached!",
      category: "Breakthrough Milestone",
      mascot: "fox",
      plainSummary: "Clean energy is now CHEAPER than coal and gas! Cities and businesses now choose renewables automatically to save money.",
      howItWorks: "Once Clean $/MWh falls below the dashed Fossil Parity line ($68/MWh), private companies build solar and wind on their own every quarter without needing as many subsidies.",
      realWorldFact: "In most countries today, building brand-new solar or wind is already cheaper than running existing coal plants.",
      actionTip: "Now shift extra budget into Grid Transmission, Heat Pumps, and Green Industry to bend warming all the way to +1.8\xB0C!"
    },
    grid_bottleneck: {
      id: "grid_bottleneck",
      title: "Grid Bottleneck Detected",
      category: "Grid Challenge",
      mascot: "owl",
      plainSummary: "Your solar and wind farms can make more clean electricity than your old power lines can carry!",
      howItWorks: 'When Clean Capacity exceeds your Transmission Cap (GW), extra clean power is wasted ("curtailed") and fossil plants have to stay on.',
      realWorldFact: "Hundreds of real-world solar and wind projects wait in line to connect to aging electrical grids that need upgraded high-voltage lines.",
      actionTip: "Invest in Grid Transmission to widen your power highways and unlock all your clean energy."
    },
    energy_deficit: {
      id: "energy_deficit",
      title: "Energy Deficit (Rolling Brownouts)",
      category: "Grid Alert",
      mascot: "beaver",
      plainSummary: "Electricity demand is higher than what your grid can deliver right now, causing temporary brownouts.",
      howItWorks: "Brownouts hurt Public Goodwill and slow down momentum. Expanding Grid Transmission & Battery Storage adds reliable backup power.",
      realWorldFact: "Grid-scale lithium batteries charge up during sunny afternoons and discharge in seconds during evening peaks to prevent blackouts.",
      actionTip: "Upgrade Grid Transmission right away for +32 GW capacity and battery reserves, or upgrade Heat Pumps to cut wasted energy."
    },
    supply_chain: {
      id: "supply_chain",
      title: "Supply Chain Hiccup",
      category: "Market Event",
      mascot: "beaver",
      plainSummary: "A temporary shortage of lithium and rare-earth minerals has raised clean-tech upgrade costs by 35% for a few quarters.",
      howItWorks: "Mining and refining clean-tech minerals can lag behind booming demand. Prices spike briefly until recycling and new mines catch up.",
      realWorldFact: "New battery chemistries (like sodium-ion and LFP) and battery recycling plants help solve mineral bottlenecks in the real world.",
      actionTip: "Focus on Heat Pumps or save budget while the shortage passes\u2014or power through with your reserves!"
    },
    extreme_weather: {
      id: "extreme_weather",
      title: "Extreme Weather Heatwave",
      category: "Climate Event",
      mascot: "owl",
      plainSummary: "An unseasonal heatwave has spiked air-conditioning demand across the region, testing your grid reserves!",
      howItWorks: "Warmer temperatures make heatwaves more frequent. Extra AC load pushes total GW demand sharply upward for 3 quarters.",
      realWorldFact: "Modern heat pumps and well-insulated buildings cut peak summer cooling electricity demand by up to 40%.",
      actionTip: "Make sure Grid Transmission & Battery Reserves cover the spike, and invest in Heat Pumps & Homes to shrink future peaks!"
    },
    heat_pumps: {
      id: "heat_pumps",
      title: "How Real Heat Pumps Work",
      category: "Clean Buildings",
      mascot: "owl",
      plainSummary: "Instead of burning gas or oil to make heat, a heat pump works like a reverse refrigerator\u2014moving warmth from outside air into your home.",
      howItWorks: "Because moving heat takes much less energy than creating it, heat pumps run at 300\u2013400% efficiency and also cool your home in summer.",
      realWorldFact: "Buildings account for nearly a third of global energy use. Switching to electric heat pumps powered by clean grids slashes home emissions fast.",
      actionTip: "Upgrading Heat Pumps & Homes lowers both emissions AND peak heatwave demand!"
    },
    green_industry: {
      id: "green_industry",
      title: "Industrial Decarbonization",
      category: "Heavy Industry",
      mascot: "beaver",
      plainSummary: "Making steel, cement, and running heavy trucks requires intense heat and chemistry\u2014cleaning them up is the final puzzle piece.",
      howItWorks: "Electric arc furnaces recycle steel using renewable power, while green hydrogen and new low-carbon cement recipes replace coal blast furnaces.",
      realWorldFact: "You cannot reach +1.8\xB0C with electricity alone\u2014heavy industry and freight need dedicated innovation and clean standards.",
      actionTip: "Pair Green Industry with a clean electric grid for maximum warming reduction!"
    }
  };
  var MILESTONES = [
    {
      id: "grid_parity",
      title: "Grid Parity Unlocked!",
      subtitle: "Clean energy is now cheaper than fossil fuels!",
      mascot: "fox",
      mascotName: "Sunny the Solar Fox",
      bonusBudget: 18,
      bonusGoodwill: 8
    },
    {
      id: "supergrid",
      title: "Supergrid Online!",
      subtitle: "High-voltage lines & batteries power the valley cleanly.",
      mascot: "owl",
      mascotName: "Gale the Wind Owl",
      bonusBudget: 16,
      bonusGoodwill: 6
    },
    {
      id: "clean_majority",
      title: "50%+ Clean Grid!",
      subtitle: "Renewables now supply more than half of all electricity!",
      mascot: "beaver",
      mascotName: "Volt the Battery Beaver",
      bonusBudget: 20,
      bonusGoodwill: 8
    },
    {
      id: "below_25",
      title: "Warming Bent Below +2.5\xB0C!",
      subtitle: "Systemic action is beating fatalistic apathy!",
      mascot: "fox",
      mascotName: "Sunny the Solar Fox",
      bonusBudget: 22,
      bonusGoodwill: 8
    },
    {
      id: "target_18",
      title: "+1.8\xB0C Target Achieved!",
      subtitle: "You bent the curve for a thriving clean-energy future!",
      mascot: "owl",
      mascotName: "All Mascots",
      bonusBudget: 25,
      bonusGoodwill: 10
    }
  ];

  // src/renderer.ts
  var CONFETTI_COLORS = [
    "#10b981",
    "#38bdf8",
    "#fbbf24",
    "#34d399",
    "#f472b6",
    "#ffffff"
  ];
  var WorldRenderer = class {
    art = {
      bg: null,
      mascots: { fox: null, owl: null, beaver: null }
    };
    confetti = [];
    time = 0;
    constructor() {
      this.loadImage("assets/backgrounds/eco_valley_bg.png", (img) => {
        this.art.bg = img;
      });
      this.loadImage("assets/sprites/mascot_fox.png", (img) => {
        this.art.mascots.fox = img;
      });
      this.loadImage("assets/sprites/mascot_owl.png", (img) => {
        this.art.mascots.owl = img;
      });
      this.loadImage("assets/sprites/mascot_beaver.png", (img) => {
        this.art.mascots.beaver = img;
      });
    }
    loadImage(src, onLoad) {
      const img = new Image();
      img.onload = () => onLoad(img);
      img.src = src;
    }
    spawnCelebrationBurst(canvasW, canvasH) {
      const cx = canvasW * 0.5;
      const cy = canvasH * 0.42;
      for (let i = 0; i < 65; i++) {
        const angle = Math.PI * 2 * i / 65 + (Math.random() - 0.5) * 0.4;
        const speed = 120 + Math.random() * 280;
        this.confetti.push({
          x: cx + (Math.random() - 0.5) * 80,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 120,
          size: 6 + Math.random() * 6,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          life: 1
        });
      }
    }
    update(dt) {
      this.time += dt;
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const p = this.confetti[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
        p.vx *= 0.985;
        p.rot += p.vrot * dt;
        p.life -= dt * 0.48;
        if (p.life <= 0) {
          this.confetti.splice(i, 1);
        }
      }
    }
    renderWorld(ctx, w, h, state2, celebration2) {
      ctx.clearRect(0, 0, w, h);
      if (this.art.bg && this.art.bg.naturalWidth > 0) {
        const img = this.art.bg;
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = (w - dw) * 0.5;
        const dy = (h - dh) * 0.5;
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#38bdf8");
        sky.addColorStop(0.55, "#bae6fd");
        sky.addColorStop(0.56, "#34d399");
        sky.addColorStop(1, "#059669");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
      }
      const warmingNorm = Math.max(
        0,
        Math.min(1, (state2.projectedWarming - 1.8) / 1.7)
      );
      if (warmingNorm > 0.05) {
        ctx.fillStyle = `rgba(245, 158, 11, ${warmingNorm * 0.14})`;
        ctx.fillRect(0, 0, w, h);
      }
      const hasHeatwave = state2.activeEvents.some((e) => e.id === "extreme_weather");
      if (hasHeatwave) {
        const pulse = 0.08 + Math.sin(this.time * 4.5) * 0.04;
        ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
        ctx.fillRect(0, 0, w, h);
      }
      const sunX = w * 0.84;
      const sunY = h * 0.17;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 110);
      sunGlow.addColorStop(0, "rgba(254, 240, 138, 0.85)");
      sunGlow.addColorStop(0.4, "rgba(253, 224, 71, 0.3)");
      sunGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 110, 0, Math.PI * 2);
      ctx.fill();
      const turbineCount = Math.min(
        7,
        2 + Math.floor(state2.levers.rd_subsidies * 0.6) + (state2.parityReached ? 2 : 0)
      );
      const turbinePositions = [
        { rx: 0.14, ry: 0.56, s: 0.85 },
        { rx: 0.24, ry: 0.52, s: 0.72 },
        { rx: 0.36, ry: 0.54, s: 0.68 },
        { rx: 0.66, ry: 0.53, s: 0.75 },
        { rx: 0.78, ry: 0.56, s: 0.88 },
        { rx: 0.88, ry: 0.51, s: 0.7 },
        { rx: 0.52, ry: 0.5, s: 0.64 }
      ];
      const spinSpeed = 1.4 + state2.cleanSharePct * 0.025;
      for (let i = 0; i < turbineCount; i++) {
        const pos = turbinePositions[i];
        this.drawWindTurbine(
          ctx,
          w * pos.rx,
          h * pos.ry,
          Math.min(w, h) * 0.11 * pos.s,
          this.time * spinSpeed + i * 1.1
        );
      }
      const solarRows = Math.min(
        6,
        1 + Math.floor((state2.levers.rd_subsidies + (state2.parityReached ? 2 : 0)) * 0.65)
      );
      this.drawSolarFarm(ctx, w * 0.63, h * 0.69, w * 0.24, h * 0.1, solarRows);
      const hasBottleneck = state2.activeEvents.some((e) => e.id === "grid_bottleneck");
      const hasDeficit = state2.activeEvents.some((e) => e.id === "energy_deficit");
      this.drawTransmissionLine(
        ctx,
        w * 0.12,
        h * 0.68,
        w * 0.88,
        h * 0.66,
        state2.levers.grid_transmission,
        hasBottleneck,
        hasDeficit
      );
      this.drawEcoVillage(ctx, w * 0.16, h * 0.74, state2.levers.heat_pumps);
      this.drawIndustryHub(
        ctx,
        w * 0.42,
        h * 0.67,
        state2.levers.industrial_decarb,
        state2.cleanSharePct
      );
      if (state2.screen === "title") {
        const bob = Math.sin(this.time * 2.6) * 5;
        const mascotH = Math.min(h * 0.28, w * 0.2, 195);
        this.drawMascotSprite(ctx, "fox", w * 0.18, h * 0.77 + bob, mascotH);
        this.drawMascotSprite(
          ctx,
          "owl",
          w * 0.82,
          h * 0.73 - bob * 1.2,
          mascotH * 1.05
        );
        this.drawMascotSprite(
          ctx,
          "beaver",
          w * 0.5,
          h * 0.84 + bob * 0.7,
          mascotH * 0.92
        );
      }
      if (celebration2 && celebration2.timer > 0) {
        const progress = 1 - celebration2.timer / celebration2.duration;
        const easeIn = Math.min(1, progress * 6);
        const easeOut = Math.min(1, celebration2.timer * 3);
        const alpha = Math.min(easeIn, easeOut);
        const bounce = Math.sin(this.time * 9) * 8;
        ctx.save();
        ctx.globalAlpha = alpha;
        const size = Math.min(w, h) * 0.28;
        if (celebration2.milestone.id === "target_18") {
          this.drawMascotSprite(ctx, "fox", w * 0.32, h * 0.52 + bounce, size * 0.9);
          this.drawMascotSprite(ctx, "owl", w * 0.5, h * 0.46 - bounce, size);
          this.drawMascotSprite(
            ctx,
            "beaver",
            w * 0.68,
            h * 0.52 + bounce * 0.8,
            size * 0.9
          );
        } else {
          this.drawMascotSprite(
            ctx,
            celebration2.milestone.mascot,
            w * 0.5,
            h * 0.5 + bounce,
            size
          );
        }
        ctx.restore();
      }
      for (const p of this.confetti) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        ctx.restore();
      }
    }
    drawMascotSprite(ctx, id, cx, cy, targetH) {
      const img = this.art.mascots[id];
      if (!img || img.naturalHeight === 0) return;
      const scale = targetH / img.naturalHeight;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
    }
    drawWindTurbine(ctx, x, baseY, height, angle) {
      const topY = baseY - height;
      ctx.save();
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = Math.max(2.5, height * 0.065);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x, topY);
      ctx.stroke();
      ctx.translate(x, topY);
      ctx.rotate(angle);
      const bladeLen = height * 0.48;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      for (let b = 0; b < 3; b++) {
        ctx.save();
        ctx.rotate(b * Math.PI * 2 / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-bladeLen * 0.11, -bladeLen * 0.35);
        ctx.lineTo(0, -bladeLen);
        ctx.lineTo(bladeLen * 0.08, -bladeLen * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2.5, height * 0.055), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawSolarFarm(ctx, startX, startY, areaW, areaH, rows) {
      ctx.save();
      const cols = 4;
      const panelW = Math.max(16, areaW / cols * 0.78);
      const panelH = Math.max(9, areaH / 4 * 0.72);
      for (let r = 0; r < Math.min(3, Math.ceil(rows / 2)); r++) {
        for (let c = 0; c < cols; c++) {
          if (r * cols + c >= rows * 2) break;
          const px = startX + c * (areaW / cols) + r * 6;
          const py = startY + r * (panelH + 8);
          ctx.fillStyle = "rgba(6, 78, 59, 0.25)";
          ctx.fillRect(px + 2, py + 3, panelW, panelH);
          ctx.fillStyle = "#0369a1";
          ctx.fillRect(px, py, panelW, panelH);
          const glint = 0.25 + 0.2 * Math.sin(this.time * 2.2 + c + r);
          ctx.fillStyle = `rgba(125, 211, 252, ${glint})`;
          ctx.fillRect(px + 2, py + 2, panelW - 4, panelH * 0.45);
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(px, py, panelW, panelH);
        }
      }
      ctx.restore();
    }
    drawTransmissionLine(ctx, x1, y1, x2, y2, gridLevel, bottleneck, deficit) {
      ctx.save();
      const towers = 4;
      const pts = [];
      for (let i = 0; i < towers; i++) {
        const t = i / (towers - 1);
        const tx = x1 + (x2 - x1) * t;
        const ty = y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * 14;
        pts.push({ x: tx, y: ty });
        ctx.strokeStyle = gridLevel >= 3 ? "#e0f2fe" : "#64748b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx - 6, ty + 24);
        ctx.lineTo(tx, ty);
        ctx.lineTo(tx + 6, ty + 24);
        ctx.moveTo(tx - 10, ty + 6);
        ctx.lineTo(tx + 10, ty + 6);
        ctx.stroke();
      }
      const lineColor = deficit ? "#ef4444" : bottleneck ? "#f59e0b" : "#38bdf8";
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1.8 + Math.min(2.2, gridLevel * 0.25);
      ctx.beginPath();
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        ctx.moveTo(a.x, a.y + 6);
        ctx.quadraticCurveTo(
          (a.x + b.x) * 0.5,
          (a.y + b.y) * 0.5 + 16,
          b.x,
          b.y + 6
        );
      }
      ctx.stroke();
      const pulseCount = 3 + Math.min(5, gridLevel);
      for (let p = 0; p < pulseCount; p++) {
        const frac = (this.time * (bottleneck ? 0.12 : 0.32) + p / pulseCount) % 1;
        const segFloat = frac * (pts.length - 1);
        const idx = Math.min(pts.length - 2, Math.floor(segFloat));
        const localT = segFloat - idx;
        const a = pts[idx];
        const b = pts[idx + 1];
        const px = a.x + (b.x - a.x) * localT;
        const py = a.y + 6 + (b.y - a.y) * localT + 4 * localT * (1 - localT) * 10;
        ctx.fillStyle = deficit ? "#fecaca" : bottleneck ? "#fde68a" : "#a7f3d0";
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawEcoVillage(ctx, x, y, heatPumpLevel) {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const hx = x + i * 34;
        const hy = y + i % 2 * 8;
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(hx, hy, 24, 18);
        ctx.fillStyle = heatPumpLevel >= i + 1 ? "#059669" : "#475569";
        ctx.beginPath();
        ctx.moveTo(hx - 3, hy);
        ctx.lineTo(hx + 12, hy - 11);
        ctx.lineTo(hx + 27, hy);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.fillRect(hx + 8, hy + 5, 8, 7);
      }
      ctx.restore();
    }
    drawIndustryHub(ctx, x, y, industryLevel, cleanShare) {
      ctx.save();
      const isGreen = industryLevel >= 4 || cleanShare >= 65;
      ctx.fillStyle = isGreen ? "#ecfdf5" : "#64748b";
      ctx.fillRect(x, y, 48, 22);
      ctx.fillStyle = isGreen ? "#10b981" : "#334155";
      ctx.fillRect(x, y, 48, 5);
      if (industryLevel < 7) {
        ctx.fillStyle = "#475569";
        ctx.fillRect(x + 8, y - 18, 7, 18);
        ctx.fillRect(x + 22, y - 14, 7, 14);
        const smokeAlpha = Math.max(0.05, 0.45 - industryLevel * 0.06);
        ctx.fillStyle = `rgba(100, 116, 139, ${smokeAlpha})`;
        const drift = this.time * 14 % 24;
        ctx.beginPath();
        ctx.arc(x + 12 + drift * 0.6, y - 22 - drift * 0.5, 6, 0, Math.PI * 2);
        ctx.arc(x + 25 + drift * 0.4, y - 18 - drift * 0.4, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(52, 211, 153, 0.75)";
        ctx.beginPath();
        ctx.arc(x + 24, y, 16, Math.PI, 0);
        ctx.fill();
      }
      ctx.restore();
    }
  };
  function renderCharts(warmingCanvas, costCanvas, mixCanvas, state2) {
    renderWarmingChart(warmingCanvas, state2);
    renderCostChart(costCanvas, state2);
    renderMixChart(mixCanvas, state2);
  }
  function prepChartCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const tw = Math.round(rect.width * dpr);
    const th = Math.round(rect.height * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    return { ctx, w: rect.width, h: rect.height };
  }
  function renderWarmingChart(canvas, state2) {
    const prep = prepChartCanvas(canvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const pad = { l: 38, r: 12, t: 10, b: 20 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const minY = 1.5;
    const maxY = 3.8;
    const mapX = (turn) => pad.l + turn / state2.maxTurns * pw;
    const mapY = (val) => pad.t + (1 - (val - minY) / (maxY - minY)) * ph;
    const y18 = mapY(1.8);
    ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
    ctx.fillRect(pad.l, y18, pw, pad.t + ph - y18);
    ctx.font = 'bold 10px "SpaceMono", monospace';
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const val of [3.5, 2.5, 1.8]) {
      const gy = mapY(val);
      ctx.strokeStyle = val === 1.8 ? "rgba(16, 185, 129, 0.85)" : val === 3.5 ? "rgba(239, 68, 68, 0.45)" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = val === 1.8 ? 1.5 : 1;
      ctx.setLineDash(val === 1.8 ? [4, 3] : [2, 3]);
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(pad.l + pw, gy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = val === 1.8 ? "#047857" : val === 3.5 ? "#dc2626" : "#475569";
      ctx.fillText(`+${val.toFixed(1)}\xB0`, pad.l - 5, gy);
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#64748b";
    for (const yr of [2025, 2035, 2050]) {
      const t = (yr - 2025) * 4;
      ctx.fillText(`${yr}`, mapX(t), pad.t + ph + 4);
    }
    if (state2.history.length > 0) {
      ctx.beginPath();
      state2.history.forEach((pt, idx) => {
        const x = mapX(pt.turn);
        const y = mapY(pt.warming);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = state2.projectedWarming <= 2 ? "#059669" : "#0284c7";
      ctx.lineWidth = 2.8;
      ctx.lineJoin = "round";
      ctx.stroke();
      const last = state2.history[state2.history.length - 1];
      ctx.lineTo(mapX(last.turn), pad.t + ph);
      ctx.lineTo(mapX(0), pad.t + ph);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ph);
      grad.addColorStop(0, "rgba(14, 165, 233, 0.25)");
      grad.addColorStop(1, "rgba(16, 185, 129, 0.04)");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.fillStyle = state2.projectedWarming <= 1.85 ? "#10b981" : "#0284c7";
      ctx.beginPath();
      ctx.arc(mapX(last.turn), mapY(last.warming), 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }
  function renderCostChart(canvas, state2) {
    const prep = prepChartCanvas(canvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const pad = { l: 38, r: 12, t: 10, b: 20 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const minY = 0;
    const maxY = 135;
    const mapX = (turn) => pad.l + turn / state2.maxTurns * pw;
    const mapY = (val) => pad.t + (1 - (val - minY) / (maxY - minY)) * ph;
    const yParity = mapY(state2.fossilCostPerMWh);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(pad.l, yParity);
    ctx.lineTo(pad.l + pw, yParity);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 10px "SpaceMono", monospace';
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const val of [120, 68, 20]) {
      const gy = mapY(val);
      ctx.fillStyle = val === 68 ? "#b45309" : "#475569";
      ctx.fillText(`$${val}`, pad.l - 5, gy);
    }
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "#b45309";
    ctx.fillText("Fossil Parity", pad.l + pw - 2, yParity - 3);
    if (state2.history.length > 0) {
      ctx.beginPath();
      state2.history.forEach((pt, idx) => {
        const x = mapX(pt.turn);
        const y = mapY(pt.cleanCost);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2.8;
      ctx.lineJoin = "round";
      ctx.stroke();
      const last = state2.history[state2.history.length - 1];
      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.arc(mapX(last.turn), mapY(last.cleanCost), 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#64748b";
    for (const yr of [2025, 2035, 2050]) {
      const t = (yr - 2025) * 4;
      ctx.fillText(`${yr}`, mapX(t), pad.t + ph + 4);
    }
  }
  function renderMixChart(canvas, state2) {
    const prep = prepChartCanvas(canvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const pad = { l: 38, r: 12, t: 10, b: 20 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const maxGW = Math.max(220, state2.transmissionCapGW + 25, state2.demandGW + 25);
    const mapX = (turn) => pad.l + turn / state2.maxTurns * pw;
    const mapY = (val) => pad.t + (1 - val / maxGW) * ph;
    ctx.font = 'bold 10px "SpaceMono", monospace';
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const frac of [1, 0.5, 0]) {
      const val = Math.round(maxGW * frac);
      const gy = mapY(val);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(pad.l + pw, gy);
      ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.fillText(`${val}`, pad.l - 5, gy);
    }
    if (state2.history.length > 0) {
      ctx.beginPath();
      ctx.moveTo(mapX(0), pad.t + ph);
      state2.history.forEach((pt) => {
        ctx.lineTo(mapX(pt.turn), mapY(pt.cleanSupplyGW));
      });
      const last = state2.history[state2.history.length - 1];
      ctx.lineTo(mapX(last.turn), pad.t + ph);
      ctx.closePath();
      ctx.fillStyle = "rgba(16, 185, 129, 0.45)";
      ctx.fill();
      ctx.beginPath();
      state2.history.forEach((pt, idx) => {
        const x = mapX(pt.turn);
        const y = mapY(pt.cleanSupplyGW);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      state2.history.forEach((pt, idx) => {
        const x = mapX(pt.turn);
        const y = mapY(pt.demandGW);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      state2.history.forEach((pt, idx) => {
        const x = mapX(pt.turn);
        const y = mapY(pt.transmissionCapGW);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#047857";
    ctx.fillText("\u25A0 Clean  --Demand  \u2014GridCap", pad.l + pw, pad.t);
    ctx.textAlign = "center";
    ctx.fillStyle = "#64748b";
    for (const yr of [2025, 2035, 2050]) {
      const t = (yr - 2025) * 4;
      ctx.fillText(`${yr}`, mapX(t), pad.t + ph + 4);
    }
  }

  // src/simulation.ts
  function createInitialState(bestWarming = 3.5, bestScore = 0) {
    const initialHistory = {
      turn: 0,
      yearLabel: "2025",
      warming: 3.5,
      cleanCost: 120,
      fossilCost: 68,
      cleanShare: 18,
      emissionsGt: 42,
      cleanSupplyGW: 22,
      demandGW: 120,
      transmissionCapGW: 65
    };
    return {
      screen: "title",
      year: 2025,
      quarter: 1,
      turn: 0,
      maxTurns: 100,
      // 25 years (2025 Q1 -> 2050 Q1)
      paused: true,
      speed: 1,
      budget: 36,
      annualIncome: 15,
      goodwill: 72,
      projectedWarming: 3.5,
      cleanCostPerMWh: 120,
      fossilCostPerMWh: 68,
      cumCleanDeployedGW: 18,
      rawCleanCapacityGW: 22,
      deliveredCleanGW: 22,
      curtailedCleanGW: 0,
      fossilSupplyGW: 102,
      transmissionCapGW: 65,
      batteryReserveGW: 10,
      demandGW: 120,
      emissionsGt: 42,
      cleanSharePct: 18,
      costDropPct: 0,
      parityReached: false,
      apathyTurns: 0,
      score: 0,
      lives: 3,
      levers: {
        rd_subsidies: 0,
        grid_transmission: 0,
        heat_pumps: 0,
        industrial_decarb: 0
      },
      activeEvents: [],
      history: [initialHistory],
      milestonesReached: [],
      seenTopics: [],
      outcome: "none",
      bestWarming,
      bestScore
    };
  }
  function getLeverCost(state2, id) {
    const cfg = LEVERS[id];
    const lvl = state2.levers[id];
    let cost = cfg.baseCost + lvl * cfg.costStep;
    const hasSupplyHiccup = state2.activeEvents.some((e) => e.id === "supply_chain");
    if (hasSupplyHiccup && (id === "rd_subsidies" || id === "grid_transmission")) {
      cost = Math.round(cost * 1.35);
    }
    if (state2.parityReached && id === "rd_subsidies") {
      cost = Math.max(10, Math.round(cost * 0.85));
    }
    return cost;
  }
  function canInvest(state2, id) {
    const cfg = LEVERS[id];
    if (state2.levers[id] >= cfg.maxLevel) return false;
    return state2.budget >= getLeverCost(state2, id);
  }
  function applyInvestment(state2, id) {
    if (!canInvest(state2, id)) {
      return { ok: false, topicToExplain: null };
    }
    const cost = getLeverCost(state2, id);
    state2.budget = Math.max(0, Math.round((state2.budget - cost) * 10) / 10);
    state2.levers[id] += 1;
    state2.apathyTurns = 0;
    if (id === "rd_subsidies") {
      state2.cumCleanDeployedGW += 26 + state2.levers.rd_subsidies * 14;
      state2.rawCleanCapacityGW += 12 + state2.levers.rd_subsidies * 2;
      state2.goodwill = Math.min(100, state2.goodwill + 2);
    } else if (id === "grid_transmission") {
      state2.transmissionCapGW += 32;
      state2.batteryReserveGW += 10;
      state2.goodwill = Math.min(100, state2.goodwill + 2);
    } else if (id === "heat_pumps") {
      state2.goodwill = Math.min(100, state2.goodwill + 3);
    } else if (id === "industrial_decarb") {
      state2.goodwill = Math.min(100, state2.goodwill + 2);
    }
    recomputeDerivedMetrics(state2);
    const topicId = LEVERS[id].topicId ?? null;
    let topicToExplain = null;
    if (topicId && !state2.seenTopics.includes(topicId)) {
      state2.seenTopics.push(topicId);
      topicToExplain = topicId;
    }
    return { ok: true, topicToExplain };
  }
  function recomputeDerivedMetrics(state2) {
    const ratio = Math.max(1, state2.cumCleanDeployedGW / 18);
    state2.cleanCostPerMWh = Math.max(
      14,
      Math.round(120 * Math.pow(ratio, -0.36) * 10) / 10
    );
    state2.costDropPct = Math.max(
      0,
      Math.min(90, Math.round((120 - state2.cleanCostPerMWh) / 120 * 100))
    );
    state2.parityReached = state2.cleanCostPerMWh <= state2.fossilCostPerMWh;
    const heatwave = state2.activeEvents.find((e) => e.id === "extreme_weather");
    const heatwaveSpike = heatwave ? Math.max(8, 24 - state2.levers.heat_pumps * 1.4) : 0;
    const baseDemand = 120 + state2.turn * 0.65 - state2.levers.heat_pumps * 2.4 + state2.levers.industrial_decarb * 1.1;
    state2.demandGW = Math.round(Math.max(95, baseDemand + heatwaveSpike));
    state2.deliveredCleanGW = Math.min(
      state2.rawCleanCapacityGW,
      state2.transmissionCapGW
    );
    state2.curtailedCleanGW = Math.max(
      0,
      Math.round(state2.rawCleanCapacityGW - state2.deliveredCleanGW)
    );
    const neededFossil = Math.max(0, state2.demandGW - state2.deliveredCleanGW);
    const maxAvailableFossil = Math.max(
      12,
      108 - state2.turn * 0.45 - state2.levers.industrial_decarb * 2.5
    );
    state2.fossilSupplyGW = Math.round(Math.min(neededFossil, maxAvailableFossil));
    const totalDelivered = Math.max(
      1,
      state2.deliveredCleanGW + state2.fossilSupplyGW
    );
    state2.cleanSharePct = Math.min(
      98,
      Math.max(5, Math.round(state2.deliveredCleanGW / totalDelivered * 100))
    );
    const powerEmissions = 18 * (1 - state2.cleanSharePct / 100) + 0.6;
    const buildingCleanFactor = state2.levers.heat_pumps / 10 * (0.45 + 0.55 * (state2.cleanSharePct / 100));
    const buildingEmissions = 10 * (1 - buildingCleanFactor * 0.88);
    const industryCleanFactor = state2.levers.industrial_decarb / 10 * (0.55 + 0.45 * (state2.cleanSharePct / 100));
    const industryEmissions = 14 * (1 - industryCleanFactor * 0.88);
    state2.emissionsGt = Math.round((powerEmissions + buildingEmissions + industryEmissions) * 10) / 10;
    const warmingBent = Math.max(0, 3.5 - state2.projectedWarming);
    state2.score = Math.round(
      warmingBent * 1200 + state2.cleanSharePct * 12 + state2.costDropPct * 8 + state2.goodwill * 5 + state2.milestonesReached.length * 250
    );
  }
  function advanceQuarter(state2) {
    const newMilestones = [];
    const newTopics = [];
    const newWarnings = [];
    if (state2.screen !== "playing") {
      return { newMilestones, newTopics, newWarnings, gameEnded: false };
    }
    state2.turn += 1;
    state2.quarter += 1;
    if (state2.quarter > 4) {
      state2.quarter = 1;
      state2.year += 1;
    }
    const totalLevels = state2.levers.rd_subsidies + state2.levers.grid_transmission + state2.levers.heat_pumps + state2.levers.industrial_decarb;
    if (totalLevels === 0) {
      state2.apathyTurns += 1;
    }
    const parityBoost = state2.parityReached ? 2.4 : 1;
    const rdGrowth = (1.5 + state2.levers.rd_subsidies * 3.8) * parityBoost;
    state2.cumCleanDeployedGW += rdGrowth * 5.2;
    state2.rawCleanCapacityGW = Math.min(
      360,
      Math.round((state2.rawCleanCapacityGW + rdGrowth * 0.85) * 10) / 10
    );
    state2.activeEvents = state2.activeEvents.map((ev) => ({ ...ev, quartersLeft: ev.quartersLeft - 1 })).filter((ev) => {
      if (ev.id === "supply_chain" || ev.id === "extreme_weather") {
        return ev.quartersLeft > 0;
      }
      return false;
    });
    if (state2.turn === 14 || state2.turn === 46) {
      if (!state2.activeEvents.some((e) => e.id === "supply_chain")) {
        state2.activeEvents.push({
          id: "supply_chain",
          title: "Supply Chain Hiccup",
          badge: "Mineral Shortage (+35% Tech Cost)",
          severity: "warn",
          quartersLeft: 4,
          summary: "Lithium & rare-earth shortages raise R&D & Grid upgrade costs.",
          remedyHint: "Focus on Heat Pumps or wait 4 quarters for mines to catch up."
        });
        newWarnings.push("supply_chain");
        if (!state2.seenTopics.includes("supply_chain")) {
          state2.seenTopics.push("supply_chain");
          newTopics.push("supply_chain");
        }
      }
    }
    if ((state2.turn === 22 || state2.turn === 54 || state2.turn === 76) && state2.projectedWarming > 2.05) {
      if (!state2.activeEvents.some((e) => e.id === "extreme_weather")) {
        state2.activeEvents.push({
          id: "extreme_weather",
          title: "Extreme Weather Heatwave",
          badge: "AC Demand Spike!",
          severity: "alert",
          quartersLeft: 3,
          summary: "Unseasonal heatwave spikes AC electricity demand across cities.",
          remedyHint: "Battery reserves & Heat Pumps cushion peak demand."
        });
        newWarnings.push("extreme_weather");
        if (!state2.seenTopics.includes("extreme_weather")) {
          state2.seenTopics.push("extreme_weather");
          newTopics.push("extreme_weather");
        }
      }
    }
    const prevParity = state2.parityReached;
    recomputeDerivedMetrics(state2);
    if (!prevParity && state2.parityReached && !state2.seenTopics.includes("grid_parity")) {
      state2.seenTopics.push("grid_parity");
      newTopics.push("grid_parity");
    }
    if (state2.curtailedCleanGW >= 6) {
      state2.activeEvents.push({
        id: "grid_bottleneck",
        title: "Grid Bottleneck",
        badge: `${state2.curtailedCleanGW} GW Clean Blocked`,
        severity: "warn",
        quartersLeft: 1,
        summary: "Old power lines cap clean wind/solar distribution.",
        remedyHint: "Invest in Grid Transmission to unlock clean power!"
      });
      if (!state2.seenTopics.includes("grid_bottleneck")) {
        state2.seenTopics.push("grid_bottleneck");
        newTopics.push("grid_bottleneck");
      }
    }
    const effectiveSupply = state2.deliveredCleanGW + state2.fossilSupplyGW + state2.batteryReserveGW;
    if (effectiveSupply < state2.demandGW - 1) {
      const gap = Math.round(state2.demandGW - effectiveSupply);
      state2.activeEvents.push({
        id: "energy_deficit",
        title: "Energy Deficit",
        badge: `Brownouts (-${gap} GW)`,
        severity: "alert",
        quartersLeft: 1,
        summary: "Demand outpaces grid supply, costing goodwill & momentum.",
        remedyHint: "Upgrade Grid Transmission or Heat Pumps immediately!"
      });
      state2.goodwill = Math.max(0, state2.goodwill - 5);
      newWarnings.push("energy_deficit");
      if (!state2.seenTopics.includes("energy_deficit")) {
        state2.seenTopics.push("energy_deficit");
        newTopics.push("energy_deficit");
      }
    } else {
      const goodwillDelta = state2.apathyTurns >= 6 ? -2.5 : state2.cleanSharePct >= 45 ? 1.5 : 0.5;
      state2.goodwill = Math.max(
        0,
        Math.min(100, Math.round((state2.goodwill + goodwillDelta) * 10) / 10)
      );
    }
    const targetWarming = 1.52 + state2.emissionsGt / 42 * 1.98;
    const inertia = 0.22;
    const apathyPenalty = state2.apathyTurns >= 8 ? 0.015 : 0;
    state2.projectedWarming = Math.round(
      Math.max(
        1.55,
        Math.min(
          3.85,
          state2.projectedWarming + (targetWarming - state2.projectedWarming) * inertia + apathyPenalty
        )
      ) * 100
    ) / 100;
    const parityDividend = state2.parityReached ? 3.5 : 0;
    const quarterlyIncome = Math.round((8.5 + state2.goodwill * 0.08 + parityDividend) * 10) / 10;
    state2.annualIncome = Math.round(quarterlyIncome * 4);
    state2.budget = Math.round((state2.budget + quarterlyIncome) * 10) / 10;
    const milestoneChecks = {
      grid_parity: state2.parityReached,
      supergrid: state2.transmissionCapGW >= 180 && !state2.activeEvents.some((e) => e.id === "grid_bottleneck"),
      clean_majority: state2.cleanSharePct >= 50,
      below_25: state2.projectedWarming <= 2.5,
      target_18: state2.projectedWarming <= 1.85
    };
    for (const m of MILESTONES) {
      if (!state2.milestonesReached.includes(m.id) && milestoneChecks[m.id]) {
        state2.milestonesReached.push(m.id);
        state2.budget = Math.round((state2.budget + m.bonusBudget) * 10) / 10;
        state2.goodwill = Math.min(100, state2.goodwill + m.bonusGoodwill);
        newMilestones.push(m);
      }
    }
    state2.lives = state2.goodwill > 55 ? 3 : state2.goodwill > 25 ? 2 : state2.goodwill > 0 ? 1 : 0;
    recomputeDerivedMetrics(state2);
    state2.history.push({
      turn: state2.turn,
      yearLabel: `${state2.year}`,
      warming: state2.projectedWarming,
      cleanCost: state2.cleanCostPerMWh,
      fossilCost: state2.fossilCostPerMWh,
      cleanShare: state2.cleanSharePct,
      emissionsGt: state2.emissionsGt,
      cleanSupplyGW: state2.deliveredCleanGW,
      demandGW: state2.demandGW,
      transmissionCapGW: state2.transmissionCapGW
    });
    let gameEnded = false;
    if (state2.goodwill <= 0) {
      state2.screen = "gameover";
      state2.outcome = "stalled";
      state2.paused = true;
      gameEnded = true;
    } else if (state2.turn >= state2.maxTurns) {
      state2.screen = "gameover";
      state2.paused = true;
      if (state2.projectedWarming <= 1.85) {
        state2.outcome = "victory";
      } else if (state2.projectedWarming <= 2.4) {
        state2.outcome = "partial";
      } else {
        state2.outcome = "stalled";
      }
      gameEnded = true;
    }
    if (gameEnded) {
      if (state2.projectedWarming < state2.bestWarming) {
        state2.bestWarming = state2.projectedWarming;
      }
      if (state2.score > state2.bestScore) {
        state2.bestScore = state2.score;
      }
    }
    return { newMilestones, newTopics, newWarnings, gameEnded };
  }

  // src/main.ts
  var DEFAULT_RECORDS = {
    bestWarming: 3.5,
    bestScore: 0
  };
  var MASCOT_IMG = {
    fox: "assets/sprites/mascot_fox.png",
    owl: "assets/sprites/mascot_owl.png",
    beaver: "assets/sprites/mascot_beaver.png"
  };
  var audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.6,
    muteStorageKey: "bend_warming_curve_muted"
  });
  var audioLoaded = false;
  var bgmStarted = false;
  async function ensureAudioStarted() {
    audio.unlock();
    if (!audioLoaded) {
      audioLoaded = true;
      await audio.load({
        bgm: "assets/audio/bgm_optimistic.mp3",
        click: "assets/audio/sfx_click.wav",
        invest: "assets/audio/sfx_invest.wav",
        milestone: "assets/audio/sfx_milestone.wav",
        warning: "assets/audio/sfx_warning.wav",
        tick: "assets/audio/sfx_tick.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
    }
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
    }
    updateMuteIcon();
  }
  var worldCanvas = document.getElementById("world-canvas");
  var worldCtx = worldCanvas.getContext("2d");
  var chartWarming = document.getElementById("chart-warming");
  var chartCost = document.getElementById("chart-cost");
  var chartMix = document.getElementById("chart-mix");
  var titleOverlay = document.getElementById("title-overlay");
  var hudShell = document.getElementById("hud-shell");
  var btnStartGame = document.getElementById("btn-start-game");
  var btnStartQuick = document.getElementById("btn-start-quick");
  var hudDate = document.getElementById("hud-date");
  var btnPlayPause = document.getElementById("btn-play-pause");
  var btnStep = document.getElementById("btn-step");
  var btnSpeed = document.getElementById("btn-speed");
  var pillWarming = document.getElementById("pill-warming");
  var hudWarming = document.getElementById("hud-warming");
  var hudBudget = document.getElementById("hud-budget");
  var hudGoodwill = document.getElementById("hud-goodwill");
  var hudCost = document.getElementById("hud-cost");
  var btnGlossary = document.getElementById("btn-glossary");
  var btnMute = document.getElementById("btn-mute");
  var eventStrip = document.getElementById("event-strip");
  var valleyLeftBadge = document.getElementById("valley-left-badge");
  var valleyRightBadge = document.getElementById("valley-right-badge");
  var chartWarmingPill = document.getElementById("chart-warming-pill");
  var chartCostPill = document.getElementById("chart-cost-pill");
  var chartMixPill = document.getElementById("chart-mix-pill");
  var leverDock = document.getElementById("lever-dock");
  var milestoneBanner = document.getElementById("milestone-banner");
  var milestoneTitle = document.getElementById("milestone-title");
  var milestoneSub = document.getElementById("milestone-sub");
  var tutorialBanner = document.getElementById("tutorial-banner");
  var tutMascot = document.getElementById("tut-mascot");
  var tutStepKicker = document.getElementById("tut-step-kicker");
  var tutTitle = document.getElementById("tut-title");
  var tutBody = document.getElementById("tut-body");
  var btnTutSkip = document.getElementById("btn-tut-skip");
  var btnTutNext = document.getElementById("btn-tut-next");
  var explainModal = document.getElementById("explain-modal");
  var expMascot = document.getElementById("exp-mascot");
  var expCategory = document.getElementById("exp-category");
  var expTitle = document.getElementById("exp-title");
  var expPlain = document.getElementById("exp-plain");
  var expHow = document.getElementById("exp-how");
  var expReal = document.getElementById("exp-real");
  var expTip = document.getElementById("exp-tip");
  var btnExpOk = document.getElementById("btn-exp-ok");
  var glossaryModal = document.getElementById("glossary-modal");
  var glossaryList = document.getElementById("glossary-list");
  var btnGlossaryClose = document.getElementById("btn-glossary-close");
  var gameoverModal = document.getElementById("gameover-modal");
  var goMascot = document.getElementById("go-mascot");
  var goKicker = document.getElementById("go-kicker");
  var goTitle = document.getElementById("go-title");
  var goSummary = document.getElementById("go-summary");
  var goWarming = document.getElementById("go-warming");
  var goCostdrop = document.getElementById("go-costdrop");
  var goCleanshare = document.getElementById("go-cleanshare");
  var goScore = document.getElementById("go-score");
  var goBest = document.getElementById("go-best");
  var btnPlayAgain = document.getElementById("btn-play-again");
  var renderer = new WorldRenderer();
  var state = createInitialState();
  var tutorialIndex = -1;
  var explainQueue = [];
  var wasRunningBeforeModal = false;
  var celebration = null;
  var quarterAccumSec = 0;
  var lastTimestamp = 0;
  function updateMuteIcon() {
    btnMute.textContent = audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
  }
  function resizeWorldCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    worldCanvas.width = Math.round(w * dpr);
    worldCanvas.height = Math.round(h * dpr);
    worldCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (state.screen === "playing") {
      renderCharts(chartWarming, chartCost, chartMix, state);
    }
  }
  function buildLeverDock() {
    leverDock.innerHTML = "";
    LEVER_ORDER.forEach((id, idx) => {
      const cfg = LEVERS[id];
      const card = document.createElement("div");
      card.className = "lever-card";
      card.id = `lever-${id}`;
      card.innerHTML = `
      <div class="lever-top">
        <div>
          <div class="lever-name">${cfg.icon} ${cfg.name}</div>
          <div class="lever-sub">${cfg.subtitle}</div>
        </div>
        <span class="lever-lvl" id="lvl-${id}">Lv 0/${cfg.maxLevel}</span>
      </div>
      <div class="lever-bar-track">
        <div class="lever-bar-fill" id="bar-${id}" style="width:0%"></div>
      </div>
      <button class="lever-btn" id="btn-invest-${id}" type="button" data-lever="${id}">
        <span>[${idx + 1}] Invest</span>
        <span id="cost-${id}">$${cfg.baseCost}B</span>
      </button>
    `;
      leverDock.appendChild(card);
      const btn = card.querySelector("button");
      btn.addEventListener("click", () => {
        void ensureAudioStarted();
        handleInvest(id);
      });
    });
  }
  function buildGlossaryContent() {
    glossaryList.innerHTML = "";
    Object.values(EXPLANATION_TOPICS).forEach((topic) => {
      const div = document.createElement("div");
      div.className = "glossary-item";
      div.innerHTML = `
      <h4>${topic.title} <span style="font-size:11px;color:#0284c7;">(${topic.category})</span></h4>
      <p><strong>Plain meaning:</strong> ${topic.plainSummary}</p>
      <p style="margin-top:4px;"><strong>Real world:</strong> ${topic.realWorldFact}</p>
    `;
      glossaryList.appendChild(div);
    });
  }
  function syncHUD() {
    hudDate.textContent = `${state.year} Q${state.quarter}`;
    hudWarming.textContent = `+${state.projectedWarming.toFixed(2)}\xB0C`;
    hudBudget.textContent = `$${Math.floor(state.budget)}B`;
    hudGoodwill.textContent = `${Math.round(state.goodwill)}%`;
    hudCost.textContent = `$${Math.round(state.cleanCostPerMWh)}/MWh`;
    pillWarming.classList.toggle("warming-good", state.projectedWarming <= 2.1);
    pillWarming.classList.toggle("warming-high", state.projectedWarming > 2.1);
    btnPlayPause.textContent = state.paused ? "\u25B6 Play" : "\u23F8 Pause";
    btnPlayPause.classList.toggle("active", !state.paused);
    btnSpeed.textContent = `${state.speed}\xD7`;
    valleyLeftBadge.textContent = `Clean Grid: ${state.cleanSharePct}% \xB7 ${state.emissionsGt.toFixed(1)} Gt CO\u2082/yr`;
    valleyRightBadge.textContent = state.projectedWarming <= 1.85 ? "\u{1F389} Target Reached! (\u2264 +1.8\xB0C)" : `Goal: \u2264 +1.80\xB0C \xB7 Score ${state.score}`;
    chartWarmingPill.textContent = state.projectedWarming <= 1.85 ? "Target Bent!" : `+${state.projectedWarming.toFixed(2)}\xB0C`;
    chartCostPill.textContent = state.parityReached ? `-${state.costDropPct}% \xB7 Parity!` : `-${state.costDropPct}% drop`;
    chartMixPill.textContent = `Cap: ${state.transmissionCapGW} GW \xB7 Dem: ${state.demandGW} GW`;
    LEVER_ORDER.forEach((id) => {
      const cfg = LEVERS[id];
      const lvl = state.levers[id];
      const cost = getLeverCost(state, id);
      const lvlEl = document.getElementById(`lvl-${id}`);
      const barEl = document.getElementById(`bar-${id}`);
      const costEl = document.getElementById(`cost-${id}`);
      const btnEl = document.getElementById(`btn-invest-${id}`);
      if (lvlEl) lvlEl.textContent = `Lv ${lvl}/${cfg.maxLevel}`;
      if (barEl) barEl.style.width = `${lvl / cfg.maxLevel * 100}%`;
      if (costEl) {
        costEl.textContent = lvl >= cfg.maxLevel ? "MAX" : `$${cost}B`;
      }
      if (btnEl) {
        btnEl.disabled = !canInvest(state, id);
      }
    });
    eventStrip.innerHTML = "";
    state.activeEvents.forEach((ev) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `event-chip ${ev.severity}`;
      chip.textContent = `\u26A0 ${ev.title}: ${ev.badge} (Info)`;
      chip.addEventListener("click", () => {
        audio.playSfx("click");
        openExplanationTopic(ev.id);
      });
      eventStrip.appendChild(chip);
    });
    renderCharts(chartWarming, chartCost, chartMix, state);
  }
  function handleInvest(id) {
    if (state.screen !== "playing") return false;
    const res = applyInvestment(state, id);
    if (!res.ok) return false;
    audio.playSfx("invest");
    if (tutorialIndex === TUTORIAL_STEPS.length - 1) {
      closeTutorial(true);
    } else if (res.topicToExplain) {
      queueExplanation(res.topicToExplain);
    }
    syncHUD();
    return true;
  }
  function triggerQuarterStep() {
    const res = advanceQuarter(state);
    audio.playSfx("tick", { volume: 0.35 });
    if (res.newWarnings.length > 0) {
      audio.playSfx("warning");
    }
    if (res.newMilestones.length > 0) {
      const m = res.newMilestones[0];
      celebration = { milestone: m, timer: 4.5, duration: 4.5 };
      milestoneTitle.textContent = `\u{1F389} ${m.title}`;
      milestoneSub.textContent = `${m.mascotName}: ${m.subtitle} (+$${m.bonusBudget}B)`;
      milestoneBanner.classList.remove("hidden");
      renderer.spawnCelebrationBurst(window.innerWidth, window.innerHeight);
      audio.playSfx("milestone");
    }
    for (const topicId of res.newTopics) {
      queueExplanation(topicId);
    }
    if (res.gameEnded) {
      showGameOver();
      void persistRecords();
    }
    syncHUD();
  }
  function queueExplanation(topicId) {
    if (!EXPLANATION_TOPICS[topicId]) return;
    if (tutorialIndex >= 0) return;
    if (!explainQueue.includes(topicId)) {
      explainQueue.push(topicId);
    }
    if (explainModal.classList.contains("hidden")) {
      showNextExplanation();
    }
  }
  function openExplanationTopic(topicId) {
    if (!EXPLANATION_TOPICS[topicId]) return;
    explainQueue.unshift(topicId);
    showNextExplanation();
  }
  function showNextExplanation() {
    const nextId = explainQueue.shift();
    if (!nextId) {
      explainModal.classList.add("hidden");
      if (wasRunningBeforeModal && state.screen === "playing") {
        state.paused = false;
      }
      syncHUD();
      return;
    }
    const topic = EXPLANATION_TOPICS[nextId];
    if (!topic) return;
    if (explainModal.classList.contains("hidden")) {
      wasRunningBeforeModal = !state.paused;
      state.paused = true;
    }
    expMascot.src = MASCOT_IMG[topic.mascot];
    expCategory.textContent = topic.category;
    expTitle.textContent = topic.title;
    expPlain.textContent = topic.plainSummary;
    expHow.innerHTML = `<strong>How it works:</strong> ${topic.howItWorks}`;
    expReal.innerHTML = `<strong>Real-world connection:</strong> ${topic.realWorldFact}`;
    expTip.textContent = `\u{1F4A1} Strategist Tip: ${topic.actionTip}`;
    explainModal.classList.remove("hidden");
    syncHUD();
  }
  function showTutorialStep(index) {
    tutorialIndex = index;
    clearHighlights();
    if (index < 0 || index >= TUTORIAL_STEPS.length) {
      closeTutorial(true);
      return;
    }
    const step = TUTORIAL_STEPS[index];
    tutMascot.src = MASCOT_IMG[step.mascot];
    tutStepKicker.textContent = `Tutorial \xB7 Step ${index + 1}/${TUTORIAL_STEPS.length}`;
    tutTitle.textContent = step.title;
    tutBody.textContent = `${step.body} \u{1F4A1} ${step.tip}`;
    btnTutNext.textContent = step.requireAction === "invest" ? "Start Playing \u2192" : "Next \u2192";
    if (step.highlightSelector) {
      const el = document.querySelector(step.highlightSelector);
      if (el) el.classList.add("highlighted");
    }
    tutorialBanner.classList.remove("hidden");
    state.paused = true;
    syncHUD();
  }
  function clearHighlights() {
    document.querySelectorAll(".highlighted").forEach((el) => {
      el.classList.remove("highlighted");
    });
  }
  function closeTutorial(autoPlay) {
    tutorialIndex = -1;
    clearHighlights();
    tutorialBanner.classList.add("hidden");
    if (autoPlay && state.screen === "playing") {
      state.paused = false;
    }
    syncHUD();
  }
  function showGameOver() {
    explainModal.classList.add("hidden");
    tutorialBanner.classList.add("hidden");
    glossaryModal.classList.add("hidden");
    if (state.outcome === "victory") {
      goMascot.src = MASCOT_IMG.fox;
      goKicker.textContent = "2050 CLIMATE REPORT CARD \xB7 GRADE A+";
      goTitle.textContent = "You Bent the Warming Curve!";
      goSummary.textContent = "Outstanding strategy! By investing early in clean-tech learning curves, smart grids, heat pumps, and green industry, you proved that pragmatic systemic action beats fatalism.";
      audio.playSfx("victory");
      renderer.spawnCelebrationBurst(window.innerWidth, window.innerHeight);
    } else if (state.outcome === "partial") {
      goMascot.src = MASCOT_IMG.owl;
      goKicker.textContent = "2050 CLIMATE REPORT CARD \xB7 GRADE B";
      goTitle.textContent = "Strong Progress\u2014Almost at +1.8\xB0C!";
      goSummary.textContent = "You cut warming significantly from +3.5\xB0C! Try pushing R&D Subsidies even earlier to hit Grid Parity faster and pair it with Green Industry to reach +1.8\xB0C.";
      audio.playSfx("milestone");
    } else {
      goMascot.src = MASCOT_IMG.beaver;
      goKicker.textContent = "2050 CLIMATE REPORT CARD \xB7 TRY AGAIN";
      goTitle.textContent = state.goodwill <= 0 ? "Grid Stability & Goodwill Lost" : "Stalled by Delay";
      goSummary.textContent = "Waiting too long or letting brownouts erode Public Goodwill stalls the energy transition. Restart and trigger Wright\u2019s Law early!";
      audio.playSfx("warning");
    }
    goWarming.textContent = `+${state.projectedWarming.toFixed(2)}\xB0C`;
    goCostdrop.textContent = `-${state.costDropPct}%`;
    goCleanshare.textContent = `${state.cleanSharePct}%`;
    goScore.textContent = `${state.score}`;
    goBest.innerHTML = `<strong>Personal Best:</strong> Lowest Warming <strong>+${state.bestWarming.toFixed(2)}\xB0C</strong> \xB7 High Score <strong>${state.bestScore}</strong>`;
    gameoverModal.classList.remove("hidden");
  }
  async function persistRecords() {
    await saveState("records", {
      bestWarming: state.bestWarming,
      bestScore: state.bestScore
    });
  }
  function startNewRun(withTutorial) {
    const bestW = state.bestWarming;
    const bestS = state.bestScore;
    state = createInitialState(bestW, bestS);
    state.screen = "playing";
    state.paused = withTutorial;
    explainQueue = [];
    celebration = null;
    quarterAccumSec = 0;
    titleOverlay.classList.add("hidden");
    gameoverModal.classList.add("hidden");
    explainModal.classList.add("hidden");
    milestoneBanner.classList.add("hidden");
    hudShell.classList.remove("hidden");
    syncHUD();
    if (withTutorial) {
      showTutorialStep(0);
    } else {
      closeTutorial(true);
    }
  }
  btnStartGame.addEventListener("click", () => {
    void ensureAudioStarted();
    audio.playSfx("click");
    startNewRun(true);
  });
  btnStartQuick.addEventListener("click", () => {
    void ensureAudioStarted();
    audio.playSfx("click");
    startNewRun(false);
  });
  btnPlayPause.addEventListener("click", () => {
    void ensureAudioStarted();
    audio.playSfx("click");
    if (state.screen === "playing") {
      state.paused = !state.paused;
      syncHUD();
    }
  });
  btnStep.addEventListener("click", () => {
    void ensureAudioStarted();
    if (state.screen === "playing") {
      state.paused = true;
      triggerQuarterStep();
    }
  });
  btnSpeed.addEventListener("click", () => {
    void ensureAudioStarted();
    audio.playSfx("click");
    state.speed = state.speed === 1 ? 2 : 1;
    syncHUD();
  });
  btnGlossary.addEventListener("click", () => {
    void ensureAudioStarted();
    audio.playSfx("click");
    wasRunningBeforeModal = !state.paused;
    state.paused = true;
    glossaryModal.classList.remove("hidden");
    syncHUD();
  });
  btnGlossaryClose.addEventListener("click", () => {
    audio.playSfx("click");
    glossaryModal.classList.add("hidden");
    if (wasRunningBeforeModal && state.screen === "playing") {
      state.paused = false;
    }
    syncHUD();
  });
  btnMute.addEventListener("click", () => {
    void ensureAudioStarted();
    audio.toggleMute();
    updateMuteIcon();
  });
  btnTutSkip.addEventListener("click", () => {
    audio.playSfx("click");
    closeTutorial(true);
  });
  btnTutNext.addEventListener("click", () => {
    audio.playSfx("click");
    showTutorialStep(tutorialIndex + 1);
  });
  btnExpOk.addEventListener("click", () => {
    audio.playSfx("click");
    showNextExplanation();
  });
  btnPlayAgain.addEventListener("click", () => {
    void ensureAudioStarted();
    audio.playSfx("click");
    startNewRun(false);
  });
  window.addEventListener("keydown", (e) => {
    if (state.screen !== "playing") {
      if (state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        void ensureAudioStarted();
        startNewRun(true);
      }
      return;
    }
    if (e.key === " ") {
      e.preventDefault();
      state.paused = !state.paused;
      syncHUD();
    } else if (e.key.toLowerCase() === "s") {
      state.paused = true;
      triggerQuarterStep();
    } else if (e.key.toLowerCase() === "m") {
      audio.toggleMute();
      updateMuteIcon();
    } else if (e.key.toLowerCase() === "g") {
      glossaryModal.classList.toggle("hidden");
    } else if (e.key >= "1" && e.key <= "4") {
      const idx = Number(e.key) - 1;
      const id = LEVER_ORDER[idx];
      if (id) handleInvest(id);
    }
  });
  function stepSimulation(dtSec) {
    const clampedDt = Math.min(dtSec, 0.1);
    renderer.update(clampedDt);
    if (celebration) {
      celebration.timer -= clampedDt;
      if (celebration.timer <= 0) {
        celebration = null;
        milestoneBanner.classList.add("hidden");
      }
    }
    if (state.screen === "playing" && !state.paused) {
      const secPerQuarter = state.speed === 2 ? 0.95 : 1.85;
      quarterAccumSec += clampedDt;
      while (quarterAccumSec >= secPerQuarter && state.screen === "playing" && !state.paused) {
        quarterAccumSec -= secPerQuarter;
        triggerQuarterStep();
      }
    }
  }
  function frameLoop(ts) {
    if (lastTimestamp === 0) lastTimestamp = ts;
    const dt = Math.max(0, (ts - lastTimestamp) / 1e3);
    lastTimestamp = ts;
    stepSimulation(dt);
    renderer.renderWorld(
      worldCtx,
      window.innerWidth,
      window.innerHeight,
      state,
      celebration
    );
    requestAnimationFrame(frameLoop);
  }
  window.game = {
    get state() {
      return {
        screen: state.screen,
        score: state.score,
        lives: state.lives,
        year: state.year,
        quarter: state.quarter,
        turn: state.turn,
        warming: state.projectedWarming,
        budget: state.budget,
        goodwill: state.goodwill,
        cleanCost: state.cleanCostPerMWh,
        cleanShare: state.cleanSharePct,
        parityReached: state.parityReached,
        activeEvents: state.activeEvents.map((e) => e.id),
        player: {
          levers: { ...state.levers },
          score: state.score,
          goodwill: state.goodwill
        }
      };
    },
    sim(seconds) {
      const step = 1 / 30;
      let rem = Math.max(0, seconds);
      while (rem > 0) {
        const dt = Math.min(step, rem);
        stepSimulation(dt);
        rem -= dt;
      }
      renderer.renderWorld(
        worldCtx,
        window.innerWidth,
        window.innerHeight,
        state,
        celebration
      );
      if (state.screen === "playing") {
        syncHUD();
      }
    },
    pause() {
      state.paused = true;
      syncHUD();
    },
    resume() {
      state.paused = false;
      syncHUD();
    },
    step() {
      if (state.screen === "playing") {
        triggerQuarterStep();
      }
    },
    invest(id) {
      return handleInvest(id);
    },
    start() {
      startNewRun(false);
    },
    reset() {
      startNewRun(false);
    }
  };
  async function init() {
    buildLeverDock();
    buildGlossaryContent();
    updateMuteIcon();
    const saved = await loadState("records", DEFAULT_RECORDS);
    if (saved && Number.isFinite(saved.bestWarming)) {
      state.bestWarming = saved.bestWarming;
    }
    if (saved && Number.isFinite(saved.bestScore)) {
      state.bestScore = saved.bestScore;
    }
    registerAutoSave(
      () => ({
        records: {
          bestWarming: state.bestWarming,
          bestScore: state.bestScore
        }
      }),
      { intervalMs: 15e3 }
    );
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    resizeWorldCanvas();
    window.addEventListener("resize", resizeWorldCanvas);
    requestAnimationFrame(frameLoop);
  }
  void init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgRXhwbGFuYXRpb25Ub3BpYyxcbiAgTGV2ZXJDb25maWcsXG4gIExldmVySWQsXG4gIE1pbGVzdG9uZURlZixcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVSUzogUmVjb3JkPExldmVySWQsIExldmVyQ29uZmlnPiA9IHtcbiAgcmRfc3Vic2lkaWVzOiB7XG4gICAgaWQ6ICdyZF9zdWJzaWRpZXMnLFxuICAgIG5hbWU6ICdSJkQgU3Vic2lkaWVzJyxcbiAgICBzaG9ydE5hbWU6ICdTb2xhciAmIFdpbmQgUiZEJyxcbiAgICBzdWJ0aXRsZTogJ1NvbGFyLCBXaW5kICYgQmF0dGVyaWVzJyxcbiAgICBpY29uOiAnXHUyNjAwXHVGRTBGJyxcbiAgICBhY2NlbnRDb2xvcjogJyMxMGI5ODEnLFxuICAgIGJhc2VDb3N0OiAxNCxcbiAgICBjb3N0U3RlcDogNSxcbiAgICBtYXhMZXZlbDogMTAsXG4gICAgZWZmZWN0U3VtbWFyeTogJ0FjY2VsZXJhdGVzIFdyaWdodFx1MjAxOXMgTGF3IGNvc3QgZHJvcHMgJiBleHBhbmRzIGNsZWFuIHBvd2VyLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdJbiB0aGUgcmVhbCB3b3JsZCwgc29sYXIgcGFuZWwgYW5kIGxpdGhpdW0tYmF0dGVyeSBwcmljZXMgZmVsbCA4MFx1MjAxMzkwJSBpbiBqdXN0IDEwIHllYXJzIHRoYW5rcyB0byBlYXJseSBSJkQgYW5kIG1hc3MgbWFudWZhY3R1cmluZyEnLFxuICAgIHRvcGljSWQ6ICd3cmlnaHRzX2xhdycsXG4gIH0sXG4gIGdyaWRfdHJhbnNtaXNzaW9uOiB7XG4gICAgaWQ6ICdncmlkX3RyYW5zbWlzc2lvbicsXG4gICAgbmFtZTogJ0dyaWQgVHJhbnNtaXNzaW9uJyxcbiAgICBzaG9ydE5hbWU6ICdTbWFydCBHcmlkJyxcbiAgICBzdWJ0aXRsZTogJ0hpZ2gtVm9sdGFnZSBMaW5lcyAmIFN0b3JhZ2UnLFxuICAgIGljb246ICdcdTI2QTEnLFxuICAgIGFjY2VudENvbG9yOiAnIzAyODRjNycsXG4gICAgYmFzZUNvc3Q6IDE2LFxuICAgIGNvc3RTdGVwOiA1LFxuICAgIG1heExldmVsOiAxMCxcbiAgICBlZmZlY3RTdW1tYXJ5OiAnUmFpc2VzIHRyYW5zbWlzc2lvbiBjYXAgKCszMiBHVykgJiBhZGRzIGJhdHRlcnkgcmVzZXJ2ZXMuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1N1bm55IGRlc2VydHMgYW5kIHdpbmR5IHBsYWlucyBuZWVkIG1vZGVybiBoaWdoLXZvbHRhZ2UgcG93ZXIgbGluZXMgYW5kIGJpZyBncmlkIGJhdHRlcmllcyB0byBkZWxpdmVyIGNsZWFuIGVsZWN0cmljaXR5IHRvIGNpdGllcy4nLFxuICAgIHRvcGljSWQ6ICdncmlkX2JvdHRsZW5lY2snLFxuICB9LFxuICBoZWF0X3B1bXBzOiB7XG4gICAgaWQ6ICdoZWF0X3B1bXBzJyxcbiAgICBuYW1lOiAnSGVhdCBQdW1wcyAmIEhvbWVzJyxcbiAgICBzaG9ydE5hbWU6ICdIZWF0IFB1bXBzJyxcbiAgICBzdWJ0aXRsZTogJ0NsZWFuIEhlYXRpbmcgJiBDb29saW5nJyxcbiAgICBpY29uOiAnXHVEODNDXHVERkUxJyxcbiAgICBhY2NlbnRDb2xvcjogJyMwZDk0ODgnLFxuICAgIGJhc2VDb3N0OiAxMixcbiAgICBjb3N0U3RlcDogNCxcbiAgICBtYXhMZXZlbDogMTAsXG4gICAgZWZmZWN0U3VtbWFyeTogJ0N1dHMgaG9tZSBlbWlzc2lvbnMsIGJvb3N0cyBlZmZpY2llbmN5ICYgc29mdGVucyBoZWF0d2F2ZXMuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0EgaGVhdCBwdW1wIG1vdmVzIGhlYXQgaW5zdGVhZCBvZiBidXJuaW5nIGZ1ZWxcdTIwMTRkZWxpdmVyaW5nIDNcdTAwRDcgbW9yZSB3YXJtdGggcGVyIHVuaXQgb2YgZW5lcmd5IGFuZCBkb3VibGluZyBhcyBhbiBlZmZpY2llbnQgQUMgaW4gc3VtbWVyIScsXG4gICAgdG9waWNJZDogJ2hlYXRfcHVtcHMnLFxuICB9LFxuICBpbmR1c3RyaWFsX2RlY2FyYjoge1xuICAgIGlkOiAnaW5kdXN0cmlhbF9kZWNhcmInLFxuICAgIG5hbWU6ICdHcmVlbiBJbmR1c3RyeScsXG4gICAgc2hvcnROYW1lOiAnQ2xlYW4gSW5kdXN0cnknLFxuICAgIHN1YnRpdGxlOiAnR3JlZW4gU3RlZWwsIENlbWVudCAmIEZyZWlnaHQnLFxuICAgIGljb246ICdcdUQ4M0NcdURGRUQnLFxuICAgIGFjY2VudENvbG9yOiAnI2Y1OWUwYicsXG4gICAgYmFzZUNvc3Q6IDE4LFxuICAgIGNvc3RTdGVwOiA2LFxuICAgIG1heExldmVsOiAxMCxcbiAgICBlZmZlY3RTdW1tYXJ5OiAnU2xhc2hlcyBoZWF2eSBpbmR1c3RyaWFsIGVtaXNzaW9ucyB0byBiZW5kIHdhcm1pbmcgYmVsb3cgKzIuMFx1MDBCMEMuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1N0ZWVsLCBjZW1lbnQsIGFuZCBjYXJnbyBzaGlwcGluZyBtYWtlIHVwIH4zMCUgb2YgZW1pc3Npb25zLiBFbGVjdHJpYyBmdXJuYWNlcyBhbmQgZ3JlZW4gaHlkcm9nZW4gaGVscCBjbGVhbiB1cCB0aGUgdG91Z2hlc3Qgc2VjdG9ycy4nLFxuICAgIHRvcGljSWQ6ICdncmVlbl9pbmR1c3RyeScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTEVWRVJfT1JERVI6IExldmVySWRbXSA9IFtcbiAgJ3JkX3N1YnNpZGllcycsXG4gICdncmlkX3RyYW5zbWlzc2lvbicsXG4gICdoZWF0X3B1bXBzJyxcbiAgJ2luZHVzdHJpYWxfZGVjYXJiJyxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ3dlbGNvbWUnLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgQ2xpbWF0ZSBTdHJhdGVnaXN0IScsXG4gICAgbWFzY290OiAnZm94JyxcbiAgICBib2R5OlxuICAgICAgJ0RvaW5nIG5vdGhpbmcgKFwiaXRcdTIwMTlzIGFscmVhZHkgdG9vIGxhdGVcIikgbGVhdmVzIHRoZSBwbGFuZXQgb24gYSArMy41XHUwMEIwQyB3YXJtaW5nIHRyYWNrLiBZb3VyIG1pc3Npb24gZnJvbSAyMDI1IHRvIDIwNTAgaXMgdG8gaW52ZXN0IHNtYXJ0bHkgYW5kIGJlbmQgdGhlIHByb2plY3RlZCB3YXJtaW5nIGN1cnZlIGRvd24gdG8gKzEuOFx1MDBCMEMgb3IgYmV0dGVyIScsXG4gICAgdGlwOiAnV2F0Y2ggdGhlIGVtZXJhbGQgV2FybWluZyBDdXJ2ZSBpbiB0aGUgYm90dG9tLWxlZnQgY2hhcnRcdTIwMTRldmVyeSBzbWFydCBwb2xpY3kgYmVuZHMgaXQgbG93ZXIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd3JpZ2h0c19sYXcnLFxuICAgIHRpdGxlOiAnVGhlIFNlY3JldCBXZWFwb246IExlYXJuaW5nIEN1cnZlcycsXG4gICAgbWFzY290OiAnYmVhdmVyJyxcbiAgICBib2R5OlxuICAgICAgJ0luIGVjb25vbWljcywgV3JpZ2h0XHUyMDE5cyBMYXcgbWVhbnMgdGhlIG1vcmUgc29sYXIgcGFuZWxzLCB3aW5kIHR1cmJpbmVzLCBhbmQgYmF0dGVyaWVzIHdlIGJ1aWxkLCB0aGUgY2hlYXBlciB0aGV5IGdldCEgUHVzaCBDbGVhbiBFbmVyZ3kgQ29zdCAoJC9NV2gpIGJlbG93IEZvc3NpbCBGdWVsIFBhcml0eSAoJDY4L01XaCksIGFuZCBjbGVhbiBwb3dlciBiZWNvbWVzIHRoZSBjaGVhcGVzdCBkZWZhdWx0IGV2ZXJ5d2hlcmUuJyxcbiAgICB0aXA6ICdJbnZlc3QgaW4gUiZEIFN1YnNpZGllcyBlYXJseSB0byB0cmlnZ2VyIHJhcGlkIDgwXHUyMDEzOTAlIGNvc3QgZHJvcHMhJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNsZXZlci1yZF9zdWJzaWRpZXMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdncmlkX2JhbGFuY2UnLFxuICAgIHRpdGxlOiAnS2VlcCB0aGUgTGlnaHRzIE9uICYgUHVibGljIEhhcHB5JyxcbiAgICBtYXNjb3Q6ICdvd2wnLFxuICAgIGJvZHk6XG4gICAgICAnWW91IGVhcm4gbmV3IEJ1ZGdldCAoJEIpIGV2ZXJ5IHF1YXJ0ZXIsIGJvb3N0ZWQgYnkgUHVibGljIEdvb2R3aWxsLiBJZiBlbGVjdHJpY2l0eSBkZW1hbmQgb3V0cGFjZXMgeW91ciBHcmlkIFRyYW5zbWlzc2lvbiBsaW5lcywgY2xlYW4gcG93ZXIgZ2V0cyBzdHVjayAoR3JpZCBCb3R0bGVuZWNrKSBvciBjYXVzZXMgYnJvd25vdXRzIChFbmVyZ3kgRGVmaWNpdCkuJyxcbiAgICB0aXA6ICdVc2UgUGxheSAvIFBhdXNlIC8gU3RlcCBpbiB0aGUgdG9wIGJhciBhbnl0aW1lIHlvdSB3YW50IHRvIHBhdXNlIGFuZCB0aGluayEnLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnI3RvcC1jb250cm9scycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZpcnN0X21vdmUnLFxuICAgIHRpdGxlOiAnTWFrZSBZb3VyIEZpcnN0IEludmVzdG1lbnQhJyxcbiAgICBtYXNjb3Q6ICdmb3gnLFxuICAgIGJvZHk6XG4gICAgICAnQ2xpY2sgXCJJbnZlc3RcIiBvbiBSJkQgU3Vic2lkaWVzIChvciBhbnkgbGV2ZXIgYmVsb3cpIHRvIGtpY2sgb2ZmIHRoZSBjbGVhbi1lbmVyZ3kgdHJhbnNpdGlvbiByaWdodCBub3cuIERvblx1MjAxOXQgd29ycnlcdTIwMTRoZWxwZnVsIEstMTIgZ3VpZGVzIHdpbGwgcG9wIHVwIHdoZW5ldmVyIGEgbmV3IHN5c3RlbSBvciBjaGFsbGVuZ2UgYXBwZWFycyEnLFxuICAgIHRpcDogJ1RpcDogUHJlc3Mga2V5cyAxXHUyMDEzNCBmb3IgcXVpY2sgaW52ZXN0bWVudHMsIG9yIFNwYWNlIHRvIFBhdXNlL1BsYXkuJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNsZXZlci1kb2NrJyxcbiAgICByZXF1aXJlQWN0aW9uOiAnaW52ZXN0JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFWFBMQU5BVElPTl9UT1BJQ1M6IFJlY29yZDxzdHJpbmcsIEV4cGxhbmF0aW9uVG9waWM+ID0ge1xuICB3cmlnaHRzX2xhdzoge1xuICAgIGlkOiAnd3JpZ2h0c19sYXcnLFxuICAgIHRpdGxlOiAnV3JpZ2h0XHUyMDE5cyBMYXcgKExlYXJuaW5nIEN1cnZlcyknLFxuICAgIGNhdGVnb3J5OiAnQ2xlYW4gVGVjaCBFY29ub21pY3MnLFxuICAgIG1hc2NvdDogJ2ZveCcsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ0V2ZXJ5IHRpbWUgZmFjdG9yaWVzIGRvdWJsZSBob3cgbWFueSBzb2xhciBwYW5lbHMgb3IgYmF0dGVyaWVzIHRoZXkgbWFrZSwgdGhlIGNvc3QgZHJvcHMgYnkgfjIwJS4nLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnSW52ZXN0aW5nIGluIFImRCBTdWJzaWRpZXMgYnVpbGRzIG1vcmUgY2xlYW4gdGVjaCB0b2RheS4gVGhhdCBleHBlcmllbmNlIGhlbHBzIGVuZ2luZWVycyBtYWtlIGZhY3RvcmllcyBmYXN0ZXIgYW5kIGNoZWFwZXIgdG9tb3Jyb3csIGNyZWF0aW5nIGEgc25vd2JhbGwgZWZmZWN0LicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdCZXR3ZWVuIDIwMTAgYW5kIDIwMjIsIHJlYWwtd29ybGQgc29sYXIgcG93ZXIgZ290IDg5JSBjaGVhcGVyIGFuZCBsaXRoaXVtLWlvbiBiYXR0ZXJpZXMgZ290IDg4JSBjaGVhcGVyIScsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ0tlZXAgZnVuZGluZyBSJkQgdW50aWwgQ2xlYW4gQ29zdCBkcm9wcyBiZWxvdyAkNjgvTVdoIChHcmlkIFBhcml0eSkgdG8gdW5sb2NrIHJhcGlkIGF1dG9tYXRpYyBjbGVhbiBncm93dGghJyxcbiAgfSxcbiAgZ3JpZF9wYXJpdHk6IHtcbiAgICBpZDogJ2dyaWRfcGFyaXR5JyxcbiAgICB0aXRsZTogJ0dyaWQgUGFyaXR5IFJlYWNoZWQhJyxcbiAgICBjYXRlZ29yeTogJ0JyZWFrdGhyb3VnaCBNaWxlc3RvbmUnLFxuICAgIG1hc2NvdDogJ2ZveCcsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ0NsZWFuIGVuZXJneSBpcyBub3cgQ0hFQVBFUiB0aGFuIGNvYWwgYW5kIGdhcyEgQ2l0aWVzIGFuZCBidXNpbmVzc2VzIG5vdyBjaG9vc2UgcmVuZXdhYmxlcyBhdXRvbWF0aWNhbGx5IHRvIHNhdmUgbW9uZXkuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ09uY2UgQ2xlYW4gJC9NV2ggZmFsbHMgYmVsb3cgdGhlIGRhc2hlZCBGb3NzaWwgUGFyaXR5IGxpbmUgKCQ2OC9NV2gpLCBwcml2YXRlIGNvbXBhbmllcyBidWlsZCBzb2xhciBhbmQgd2luZCBvbiB0aGVpciBvd24gZXZlcnkgcXVhcnRlciB3aXRob3V0IG5lZWRpbmcgYXMgbWFueSBzdWJzaWRpZXMuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0luIG1vc3QgY291bnRyaWVzIHRvZGF5LCBidWlsZGluZyBicmFuZC1uZXcgc29sYXIgb3Igd2luZCBpcyBhbHJlYWR5IGNoZWFwZXIgdGhhbiBydW5uaW5nIGV4aXN0aW5nIGNvYWwgcGxhbnRzLicsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ05vdyBzaGlmdCBleHRyYSBidWRnZXQgaW50byBHcmlkIFRyYW5zbWlzc2lvbiwgSGVhdCBQdW1wcywgYW5kIEdyZWVuIEluZHVzdHJ5IHRvIGJlbmQgd2FybWluZyBhbGwgdGhlIHdheSB0byArMS44XHUwMEIwQyEnLFxuICB9LFxuICBncmlkX2JvdHRsZW5lY2s6IHtcbiAgICBpZDogJ2dyaWRfYm90dGxlbmVjaycsXG4gICAgdGl0bGU6ICdHcmlkIEJvdHRsZW5lY2sgRGV0ZWN0ZWQnLFxuICAgIGNhdGVnb3J5OiAnR3JpZCBDaGFsbGVuZ2UnLFxuICAgIG1hc2NvdDogJ293bCcsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ1lvdXIgc29sYXIgYW5kIHdpbmQgZmFybXMgY2FuIG1ha2UgbW9yZSBjbGVhbiBlbGVjdHJpY2l0eSB0aGFuIHlvdXIgb2xkIHBvd2VyIGxpbmVzIGNhbiBjYXJyeSEnLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnV2hlbiBDbGVhbiBDYXBhY2l0eSBleGNlZWRzIHlvdXIgVHJhbnNtaXNzaW9uIENhcCAoR1cpLCBleHRyYSBjbGVhbiBwb3dlciBpcyB3YXN0ZWQgKFwiY3VydGFpbGVkXCIpIGFuZCBmb3NzaWwgcGxhbnRzIGhhdmUgdG8gc3RheSBvbi4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnSHVuZHJlZHMgb2YgcmVhbC13b3JsZCBzb2xhciBhbmQgd2luZCBwcm9qZWN0cyB3YWl0IGluIGxpbmUgdG8gY29ubmVjdCB0byBhZ2luZyBlbGVjdHJpY2FsIGdyaWRzIHRoYXQgbmVlZCB1cGdyYWRlZCBoaWdoLXZvbHRhZ2UgbGluZXMuJyxcbiAgICBhY3Rpb25UaXA6XG4gICAgICAnSW52ZXN0IGluIEdyaWQgVHJhbnNtaXNzaW9uIHRvIHdpZGVuIHlvdXIgcG93ZXIgaGlnaHdheXMgYW5kIHVubG9jayBhbGwgeW91ciBjbGVhbiBlbmVyZ3kuJyxcbiAgfSxcbiAgZW5lcmd5X2RlZmljaXQ6IHtcbiAgICBpZDogJ2VuZXJneV9kZWZpY2l0JyxcbiAgICB0aXRsZTogJ0VuZXJneSBEZWZpY2l0IChSb2xsaW5nIEJyb3dub3V0cyknLFxuICAgIGNhdGVnb3J5OiAnR3JpZCBBbGVydCcsXG4gICAgbWFzY290OiAnYmVhdmVyJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnRWxlY3RyaWNpdHkgZGVtYW5kIGlzIGhpZ2hlciB0aGFuIHdoYXQgeW91ciBncmlkIGNhbiBkZWxpdmVyIHJpZ2h0IG5vdywgY2F1c2luZyB0ZW1wb3JhcnkgYnJvd25vdXRzLicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdCcm93bm91dHMgaHVydCBQdWJsaWMgR29vZHdpbGwgYW5kIHNsb3cgZG93biBtb21lbnR1bS4gRXhwYW5kaW5nIEdyaWQgVHJhbnNtaXNzaW9uICYgQmF0dGVyeSBTdG9yYWdlIGFkZHMgcmVsaWFibGUgYmFja3VwIHBvd2VyLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdHcmlkLXNjYWxlIGxpdGhpdW0gYmF0dGVyaWVzIGNoYXJnZSB1cCBkdXJpbmcgc3VubnkgYWZ0ZXJub29ucyBhbmQgZGlzY2hhcmdlIGluIHNlY29uZHMgZHVyaW5nIGV2ZW5pbmcgcGVha3MgdG8gcHJldmVudCBibGFja291dHMuJyxcbiAgICBhY3Rpb25UaXA6XG4gICAgICAnVXBncmFkZSBHcmlkIFRyYW5zbWlzc2lvbiByaWdodCBhd2F5IGZvciArMzIgR1cgY2FwYWNpdHkgYW5kIGJhdHRlcnkgcmVzZXJ2ZXMsIG9yIHVwZ3JhZGUgSGVhdCBQdW1wcyB0byBjdXQgd2FzdGVkIGVuZXJneS4nLFxuICB9LFxuICBzdXBwbHlfY2hhaW46IHtcbiAgICBpZDogJ3N1cHBseV9jaGFpbicsXG4gICAgdGl0bGU6ICdTdXBwbHkgQ2hhaW4gSGljY3VwJyxcbiAgICBjYXRlZ29yeTogJ01hcmtldCBFdmVudCcsXG4gICAgbWFzY290OiAnYmVhdmVyJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnQSB0ZW1wb3Jhcnkgc2hvcnRhZ2Ugb2YgbGl0aGl1bSBhbmQgcmFyZS1lYXJ0aCBtaW5lcmFscyBoYXMgcmFpc2VkIGNsZWFuLXRlY2ggdXBncmFkZSBjb3N0cyBieSAzNSUgZm9yIGEgZmV3IHF1YXJ0ZXJzLicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdNaW5pbmcgYW5kIHJlZmluaW5nIGNsZWFuLXRlY2ggbWluZXJhbHMgY2FuIGxhZyBiZWhpbmQgYm9vbWluZyBkZW1hbmQuIFByaWNlcyBzcGlrZSBicmllZmx5IHVudGlsIHJlY3ljbGluZyBhbmQgbmV3IG1pbmVzIGNhdGNoIHVwLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdOZXcgYmF0dGVyeSBjaGVtaXN0cmllcyAobGlrZSBzb2RpdW0taW9uIGFuZCBMRlApIGFuZCBiYXR0ZXJ5IHJlY3ljbGluZyBwbGFudHMgaGVscCBzb2x2ZSBtaW5lcmFsIGJvdHRsZW5lY2tzIGluIHRoZSByZWFsIHdvcmxkLicsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ0ZvY3VzIG9uIEhlYXQgUHVtcHMgb3Igc2F2ZSBidWRnZXQgd2hpbGUgdGhlIHNob3J0YWdlIHBhc3Nlc1x1MjAxNG9yIHBvd2VyIHRocm91Z2ggd2l0aCB5b3VyIHJlc2VydmVzIScsXG4gIH0sXG4gIGV4dHJlbWVfd2VhdGhlcjoge1xuICAgIGlkOiAnZXh0cmVtZV93ZWF0aGVyJyxcbiAgICB0aXRsZTogJ0V4dHJlbWUgV2VhdGhlciBIZWF0d2F2ZScsXG4gICAgY2F0ZWdvcnk6ICdDbGltYXRlIEV2ZW50JyxcbiAgICBtYXNjb3Q6ICdvd2wnLFxuICAgIHBsYWluU3VtbWFyeTpcbiAgICAgICdBbiB1bnNlYXNvbmFsIGhlYXR3YXZlIGhhcyBzcGlrZWQgYWlyLWNvbmRpdGlvbmluZyBkZW1hbmQgYWNyb3NzIHRoZSByZWdpb24sIHRlc3RpbmcgeW91ciBncmlkIHJlc2VydmVzIScsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdXYXJtZXIgdGVtcGVyYXR1cmVzIG1ha2UgaGVhdHdhdmVzIG1vcmUgZnJlcXVlbnQuIEV4dHJhIEFDIGxvYWQgcHVzaGVzIHRvdGFsIEdXIGRlbWFuZCBzaGFycGx5IHVwd2FyZCBmb3IgMyBxdWFydGVycy4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnTW9kZXJuIGhlYXQgcHVtcHMgYW5kIHdlbGwtaW5zdWxhdGVkIGJ1aWxkaW5ncyBjdXQgcGVhayBzdW1tZXIgY29vbGluZyBlbGVjdHJpY2l0eSBkZW1hbmQgYnkgdXAgdG8gNDAlLicsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ01ha2Ugc3VyZSBHcmlkIFRyYW5zbWlzc2lvbiAmIEJhdHRlcnkgUmVzZXJ2ZXMgY292ZXIgdGhlIHNwaWtlLCBhbmQgaW52ZXN0IGluIEhlYXQgUHVtcHMgJiBIb21lcyB0byBzaHJpbmsgZnV0dXJlIHBlYWtzIScsXG4gIH0sXG4gIGhlYXRfcHVtcHM6IHtcbiAgICBpZDogJ2hlYXRfcHVtcHMnLFxuICAgIHRpdGxlOiAnSG93IFJlYWwgSGVhdCBQdW1wcyBXb3JrJyxcbiAgICBjYXRlZ29yeTogJ0NsZWFuIEJ1aWxkaW5ncycsXG4gICAgbWFzY290OiAnb3dsJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnSW5zdGVhZCBvZiBidXJuaW5nIGdhcyBvciBvaWwgdG8gbWFrZSBoZWF0LCBhIGhlYXQgcHVtcCB3b3JrcyBsaWtlIGEgcmV2ZXJzZSByZWZyaWdlcmF0b3JcdTIwMTRtb3Zpbmcgd2FybXRoIGZyb20gb3V0c2lkZSBhaXIgaW50byB5b3VyIGhvbWUuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ0JlY2F1c2UgbW92aW5nIGhlYXQgdGFrZXMgbXVjaCBsZXNzIGVuZXJneSB0aGFuIGNyZWF0aW5nIGl0LCBoZWF0IHB1bXBzIHJ1biBhdCAzMDBcdTIwMTM0MDAlIGVmZmljaWVuY3kgYW5kIGFsc28gY29vbCB5b3VyIGhvbWUgaW4gc3VtbWVyLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdCdWlsZGluZ3MgYWNjb3VudCBmb3IgbmVhcmx5IGEgdGhpcmQgb2YgZ2xvYmFsIGVuZXJneSB1c2UuIFN3aXRjaGluZyB0byBlbGVjdHJpYyBoZWF0IHB1bXBzIHBvd2VyZWQgYnkgY2xlYW4gZ3JpZHMgc2xhc2hlcyBob21lIGVtaXNzaW9ucyBmYXN0LicsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ1VwZ3JhZGluZyBIZWF0IFB1bXBzICYgSG9tZXMgbG93ZXJzIGJvdGggZW1pc3Npb25zIEFORCBwZWFrIGhlYXR3YXZlIGRlbWFuZCEnLFxuICB9LFxuICBncmVlbl9pbmR1c3RyeToge1xuICAgIGlkOiAnZ3JlZW5faW5kdXN0cnknLFxuICAgIHRpdGxlOiAnSW5kdXN0cmlhbCBEZWNhcmJvbml6YXRpb24nLFxuICAgIGNhdGVnb3J5OiAnSGVhdnkgSW5kdXN0cnknLFxuICAgIG1hc2NvdDogJ2JlYXZlcicsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ01ha2luZyBzdGVlbCwgY2VtZW50LCBhbmQgcnVubmluZyBoZWF2eSB0cnVja3MgcmVxdWlyZXMgaW50ZW5zZSBoZWF0IGFuZCBjaGVtaXN0cnlcdTIwMTRjbGVhbmluZyB0aGVtIHVwIGlzIHRoZSBmaW5hbCBwdXp6bGUgcGllY2UuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ0VsZWN0cmljIGFyYyBmdXJuYWNlcyByZWN5Y2xlIHN0ZWVsIHVzaW5nIHJlbmV3YWJsZSBwb3dlciwgd2hpbGUgZ3JlZW4gaHlkcm9nZW4gYW5kIG5ldyBsb3ctY2FyYm9uIGNlbWVudCByZWNpcGVzIHJlcGxhY2UgY29hbCBibGFzdCBmdXJuYWNlcy4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnWW91IGNhbm5vdCByZWFjaCArMS44XHUwMEIwQyB3aXRoIGVsZWN0cmljaXR5IGFsb25lXHUyMDE0aGVhdnkgaW5kdXN0cnkgYW5kIGZyZWlnaHQgbmVlZCBkZWRpY2F0ZWQgaW5ub3ZhdGlvbiBhbmQgY2xlYW4gc3RhbmRhcmRzLicsXG4gICAgYWN0aW9uVGlwOlxuICAgICAgJ1BhaXIgR3JlZW4gSW5kdXN0cnkgd2l0aCBhIGNsZWFuIGVsZWN0cmljIGdyaWQgZm9yIG1heGltdW0gd2FybWluZyByZWR1Y3Rpb24hJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBNSUxFU1RPTkVTOiBNaWxlc3RvbmVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnZ3JpZF9wYXJpdHknLFxuICAgIHRpdGxlOiAnR3JpZCBQYXJpdHkgVW5sb2NrZWQhJyxcbiAgICBzdWJ0aXRsZTogJ0NsZWFuIGVuZXJneSBpcyBub3cgY2hlYXBlciB0aGFuIGZvc3NpbCBmdWVscyEnLFxuICAgIG1hc2NvdDogJ2ZveCcsXG4gICAgbWFzY290TmFtZTogJ1N1bm55IHRoZSBTb2xhciBGb3gnLFxuICAgIGJvbnVzQnVkZ2V0OiAxOCxcbiAgICBib251c0dvb2R3aWxsOiA4LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXBlcmdyaWQnLFxuICAgIHRpdGxlOiAnU3VwZXJncmlkIE9ubGluZSEnLFxuICAgIHN1YnRpdGxlOiAnSGlnaC12b2x0YWdlIGxpbmVzICYgYmF0dGVyaWVzIHBvd2VyIHRoZSB2YWxsZXkgY2xlYW5seS4nLFxuICAgIG1hc2NvdDogJ293bCcsXG4gICAgbWFzY290TmFtZTogJ0dhbGUgdGhlIFdpbmQgT3dsJyxcbiAgICBib251c0J1ZGdldDogMTYsXG4gICAgYm9udXNHb29kd2lsbDogNixcbiAgfSxcbiAge1xuICAgIGlkOiAnY2xlYW5fbWFqb3JpdHknLFxuICAgIHRpdGxlOiAnNTAlKyBDbGVhbiBHcmlkIScsXG4gICAgc3VidGl0bGU6ICdSZW5ld2FibGVzIG5vdyBzdXBwbHkgbW9yZSB0aGFuIGhhbGYgb2YgYWxsIGVsZWN0cmljaXR5IScsXG4gICAgbWFzY290OiAnYmVhdmVyJyxcbiAgICBtYXNjb3ROYW1lOiAnVm9sdCB0aGUgQmF0dGVyeSBCZWF2ZXInLFxuICAgIGJvbnVzQnVkZ2V0OiAyMCxcbiAgICBib251c0dvb2R3aWxsOiA4LFxuICB9LFxuICB7XG4gICAgaWQ6ICdiZWxvd18yNScsXG4gICAgdGl0bGU6ICdXYXJtaW5nIEJlbnQgQmVsb3cgKzIuNVx1MDBCMEMhJyxcbiAgICBzdWJ0aXRsZTogJ1N5c3RlbWljIGFjdGlvbiBpcyBiZWF0aW5nIGZhdGFsaXN0aWMgYXBhdGh5IScsXG4gICAgbWFzY290OiAnZm94JyxcbiAgICBtYXNjb3ROYW1lOiAnU3VubnkgdGhlIFNvbGFyIEZveCcsXG4gICAgYm9udXNCdWRnZXQ6IDIyLFxuICAgIGJvbnVzR29vZHdpbGw6IDgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RhcmdldF8xOCcsXG4gICAgdGl0bGU6ICcrMS44XHUwMEIwQyBUYXJnZXQgQWNoaWV2ZWQhJyxcbiAgICBzdWJ0aXRsZTogJ1lvdSBiZW50IHRoZSBjdXJ2ZSBmb3IgYSB0aHJpdmluZyBjbGVhbi1lbmVyZ3kgZnV0dXJlIScsXG4gICAgbWFzY290OiAnb3dsJyxcbiAgICBtYXNjb3ROYW1lOiAnQWxsIE1hc2NvdHMnLFxuICAgIGJvbnVzQnVkZ2V0OiAyNSxcbiAgICBib251c0dvb2R3aWxsOiAxMCxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBDZWxlYnJhdGlvblN0YXRlLCBNYXNjb3RJZCwgU2ltU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBMb2FkZWRBcnQge1xuICBiZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG4gIG1hc2NvdHM6IFJlY29yZDxNYXNjb3RJZCwgSFRNTEltYWdlRWxlbWVudCB8IG51bGw+O1xufVxuXG5pbnRlcmZhY2UgQ29uZmV0dGlQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHJvdDogbnVtYmVyO1xuICB2cm90OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgQ09ORkVUVElfQ09MT1JTID0gW1xuICAnIzEwYjk4MScsXG4gICcjMzhiZGY4JyxcbiAgJyNmYmJmMjQnLFxuICAnIzM0ZDM5OScsXG4gICcjZjQ3MmI2JyxcbiAgJyNmZmZmZmYnLFxuXTtcblxuZXhwb3J0IGNsYXNzIFdvcmxkUmVuZGVyZXIge1xuICBwcml2YXRlIGFydDogTG9hZGVkQXJ0ID0ge1xuICAgIGJnOiBudWxsLFxuICAgIG1hc2NvdHM6IHsgZm94OiBudWxsLCBvd2w6IG51bGwsIGJlYXZlcjogbnVsbCB9LFxuICB9O1xuICBwcml2YXRlIGNvbmZldHRpOiBDb25mZXR0aVBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmxvYWRJbWFnZSgnYXNzZXRzL2JhY2tncm91bmRzL2Vjb192YWxsZXlfYmcucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5hcnQuYmcgPSBpbWc7XG4gICAgfSk7XG4gICAgdGhpcy5sb2FkSW1hZ2UoJ2Fzc2V0cy9zcHJpdGVzL21hc2NvdF9mb3gucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5hcnQubWFzY290cy5mb3ggPSBpbWc7XG4gICAgfSk7XG4gICAgdGhpcy5sb2FkSW1hZ2UoJ2Fzc2V0cy9zcHJpdGVzL21hc2NvdF9vd2wucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5hcnQubWFzY290cy5vd2wgPSBpbWc7XG4gICAgfSk7XG4gICAgdGhpcy5sb2FkSW1hZ2UoJ2Fzc2V0cy9zcHJpdGVzL21hc2NvdF9iZWF2ZXIucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5hcnQubWFzY290cy5iZWF2ZXIgPSBpbWc7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRJbWFnZShzcmM6IHN0cmluZywgb25Mb2FkOiAoaW1nOiBIVE1MSW1hZ2VFbGVtZW50KSA9PiB2b2lkKTogdm9pZCB7XG4gICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgaW1nLm9ubG9hZCA9ICgpID0+IG9uTG9hZChpbWcpO1xuICAgIGltZy5zcmMgPSBzcmM7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25DZWxlYnJhdGlvbkJ1cnN0KGNhbnZhc1c6IG51bWJlciwgY2FudmFzSDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSBjYW52YXNXICogMC41O1xuICAgIGNvbnN0IGN5ID0gY2FudmFzSCAqIDAuNDI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NTsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gNjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGVlZCA9IDEyMCArIE1hdGgucmFuZG9tKCkgKiAyODA7XG4gICAgICB0aGlzLmNvbmZldHRpLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgwLFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQwLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDEyMCxcbiAgICAgICAgc2l6ZTogNiArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICBjb2xvcjogQ09ORkVUVElfQ09MT1JTW2kgJSBDT05GRVRUSV9DT0xPUlMubGVuZ3RoXSxcbiAgICAgICAgcm90OiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHZyb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICBsaWZlOiAxLjAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY29uZmV0dGkubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmNvbmZldHRpW2ldO1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ5ICs9IDMyMCAqIGR0O1xuICAgICAgcC52eCAqPSAwLjk4NTtcbiAgICAgIHAucm90ICs9IHAudnJvdCAqIGR0O1xuICAgICAgcC5saWZlIC09IGR0ICogMC40ODtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmNvbmZldHRpLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyV29ybGQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBzdGF0ZTogU2ltU3RhdGUsXG4gICAgY2VsZWJyYXRpb246IENlbGVicmF0aW9uU3RhdGUgfCBudWxsLFxuICApOiB2b2lkIHtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBpbWFnZSAoY292ZXIgZml0KVxuICAgIGlmICh0aGlzLmFydC5iZyAmJiB0aGlzLmFydC5iZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFydC5iZztcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIGltZy5uYXR1cmFsV2lkdGgsIGggLyBpbWcubmF0dXJhbEhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IGltZy5uYXR1cmFsV2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaW1nLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKHcgLSBkdykgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9IChoIC0gZGgpICogMC41O1xuICAgICAgY3R4LmRyYXdJbWFnZShpbWcsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgc2t5ID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGgpO1xuICAgICAgc2t5LmFkZENvbG9yU3RvcCgwLCAnIzM4YmRmOCcpO1xuICAgICAgc2t5LmFkZENvbG9yU3RvcCgwLjU1LCAnI2JhZTZmZCcpO1xuICAgICAgc2t5LmFkZENvbG9yU3RvcCgwLjU2LCAnIzM0ZDM5OScpO1xuICAgICAgc2t5LmFkZENvbG9yU3RvcCgxLCAnIzA1OTY2OScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNreTtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgYXRtb3NwaGVyaWMgdGludDogc2xpZ2h0bHkgaGF6eSBhbWJlciBhdCArMy41XHUwMEIwQywgY3J5c3RhbCBicmlnaHQgZW1lcmFsZC1za3kgYXQgKzEuOFx1MDBCMENcbiAgICBjb25zdCB3YXJtaW5nTm9ybSA9IE1hdGgubWF4KFxuICAgICAgMCxcbiAgICAgIE1hdGgubWluKDEsIChzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nIC0gMS44KSAvIDEuNyksXG4gICAgKTtcbiAgICBpZiAod2FybWluZ05vcm0gPiAwLjA1KSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjQ1LCAxNTgsIDExLCAke3dhcm1pbmdOb3JtICogMC4xNH0pYDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBIZWF0d2F2ZSBzaGltbWVyIG92ZXJsYXkgaWYgZXh0cmVtZSB3ZWF0aGVyIGlzIGFjdGl2ZVxuICAgIGNvbnN0IGhhc0hlYXR3YXZlID0gc3RhdGUuYWN0aXZlRXZlbnRzLnNvbWUoKGUpID0+IGUuaWQgPT09ICdleHRyZW1lX3dlYXRoZXInKTtcbiAgICBpZiAoaGFzSGVhdHdhdmUpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4wOCArIE1hdGguc2luKHRoaXMudGltZSAqIDQuNSkgKiAwLjA0O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDIzOSwgNjgsIDY4LCAke3B1bHNlfSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIDIuIEFuaW1hdGVkIFN1biAmIHNvZnQgc3VuYmVhbXNcbiAgICBjb25zdCBzdW5YID0gdyAqIDAuODQ7XG4gICAgY29uc3Qgc3VuWSA9IGggKiAwLjE3O1xuICAgIGNvbnN0IHN1bkdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3VuWCwgc3VuWSwgMTAsIHN1blgsIHN1blksIDExMCk7XG4gICAgc3VuR2xvdy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU0LCAyNDAsIDEzOCwgMC44NSknKTtcbiAgICBzdW5HbG93LmFkZENvbG9yU3RvcCgwLjQsICdyZ2JhKDI1MywgMjI0LCA3MSwgMC4zKScpO1xuICAgIHN1bkdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1MywgMjI0LCA3MSwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3VuR2xvdztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzdW5YLCBzdW5ZLCAxMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gMy4gQW5pbWF0ZWQgV2luZCBUdXJiaW5lcyBvbiB0aGUgaGlsbHMgKGNvdW50IHNjYWxlcyB3aXRoIFImRCAmIGNsZWFuIHNoYXJlKVxuICAgIGNvbnN0IHR1cmJpbmVDb3VudCA9IE1hdGgubWluKFxuICAgICAgNyxcbiAgICAgIDIgKyBNYXRoLmZsb29yKHN0YXRlLmxldmVycy5yZF9zdWJzaWRpZXMgKiAwLjYpICsgKHN0YXRlLnBhcml0eVJlYWNoZWQgPyAyIDogMCksXG4gICAgKTtcbiAgICBjb25zdCB0dXJiaW5lUG9zaXRpb25zID0gW1xuICAgICAgeyByeDogMC4xNCwgcnk6IDAuNTYsIHM6IDAuODUgfSxcbiAgICAgIHsgcng6IDAuMjQsIHJ5OiAwLjUyLCBzOiAwLjcyIH0sXG4gICAgICB7IHJ4OiAwLjM2LCByeTogMC41NCwgczogMC42OCB9LFxuICAgICAgeyByeDogMC42Niwgcnk6IDAuNTMsIHM6IDAuNzUgfSxcbiAgICAgIHsgcng6IDAuNzgsIHJ5OiAwLjU2LCBzOiAwLjg4IH0sXG4gICAgICB7IHJ4OiAwLjg4LCByeTogMC41MSwgczogMC43IH0sXG4gICAgICB7IHJ4OiAwLjUyLCByeTogMC41LCBzOiAwLjY0IH0sXG4gICAgXTtcbiAgICBjb25zdCBzcGluU3BlZWQgPSAxLjQgKyBzdGF0ZS5jbGVhblNoYXJlUGN0ICogMC4wMjU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0dXJiaW5lQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcG9zID0gdHVyYmluZVBvc2l0aW9uc1tpXTtcbiAgICAgIHRoaXMuZHJhd1dpbmRUdXJiaW5lKFxuICAgICAgICBjdHgsXG4gICAgICAgIHcgKiBwb3MucngsXG4gICAgICAgIGggKiBwb3MucnksXG4gICAgICAgIE1hdGgubWluKHcsIGgpICogMC4xMSAqIHBvcy5zLFxuICAgICAgICB0aGlzLnRpbWUgKiBzcGluU3BlZWQgKyBpICogMS4xLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyA0LiBTb2xhciBQYW5lbCBBcnJheXMgb24gdGhlIHN1bmxpdCBtZWFkb3dcbiAgICBjb25zdCBzb2xhclJvd3MgPSBNYXRoLm1pbihcbiAgICAgIDYsXG4gICAgICAxICsgTWF0aC5mbG9vcigoc3RhdGUubGV2ZXJzLnJkX3N1YnNpZGllcyArIChzdGF0ZS5wYXJpdHlSZWFjaGVkID8gMiA6IDApKSAqIDAuNjUpLFxuICAgICk7XG4gICAgdGhpcy5kcmF3U29sYXJGYXJtKGN0eCwgdyAqIDAuNjMsIGggKiAwLjY5LCB3ICogMC4yNCwgaCAqIDAuMSwgc29sYXJSb3dzKTtcblxuICAgIC8vIDUuIEhpZ2gtVm9sdGFnZSBUcmFuc21pc3Npb24gVG93ZXJzICYgYW5pbWF0ZWQgZW5lcmd5IHB1bHNlc1xuICAgIGNvbnN0IGhhc0JvdHRsZW5lY2sgPSBzdGF0ZS5hY3RpdmVFdmVudHMuc29tZSgoZSkgPT4gZS5pZCA9PT0gJ2dyaWRfYm90dGxlbmVjaycpO1xuICAgIGNvbnN0IGhhc0RlZmljaXQgPSBzdGF0ZS5hY3RpdmVFdmVudHMuc29tZSgoZSkgPT4gZS5pZCA9PT0gJ2VuZXJneV9kZWZpY2l0Jyk7XG4gICAgdGhpcy5kcmF3VHJhbnNtaXNzaW9uTGluZShcbiAgICAgIGN0eCxcbiAgICAgIHcgKiAwLjEyLFxuICAgICAgaCAqIDAuNjgsXG4gICAgICB3ICogMC44OCxcbiAgICAgIGggKiAwLjY2LFxuICAgICAgc3RhdGUubGV2ZXJzLmdyaWRfdHJhbnNtaXNzaW9uLFxuICAgICAgaGFzQm90dGxlbmVjayxcbiAgICAgIGhhc0RlZmljaXQsXG4gICAgKTtcblxuICAgIC8vIDYuIEVjby1Ib21lcyB3aXRoIEhlYXQgUHVtcCBjb21mb3J0IGdsb3dzIChib3R0b20gbGVmdClcbiAgICB0aGlzLmRyYXdFY29WaWxsYWdlKGN0eCwgdyAqIDAuMTYsIGggKiAwLjc0LCBzdGF0ZS5sZXZlcnMuaGVhdF9wdW1wcyk7XG5cbiAgICAvLyA3LiBJbmR1c3RyeSBIdWIgKHRyYW5zaXRpb25zIGZyb20gc21va3kgY29hbCBzdGFja3MgdG8gY2xlYW4gZ3JlZW4gc3RlZWwvaHlkcm9nZW4gZG9tZXMpXG4gICAgdGhpcy5kcmF3SW5kdXN0cnlIdWIoXG4gICAgICBjdHgsXG4gICAgICB3ICogMC40MixcbiAgICAgIGggKiAwLjY3LFxuICAgICAgc3RhdGUubGV2ZXJzLmluZHVzdHJpYWxfZGVjYXJiLFxuICAgICAgc3RhdGUuY2xlYW5TaGFyZVBjdCxcbiAgICApO1xuXG4gICAgLy8gOC4gVGl0bGUgc2NyZWVuIGZyaWVuZGx5IG1hc2NvdHMgc3RhbmRpbmcgaW4gdGhlIHZhbGxleVxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMudGltZSAqIDIuNikgKiA1O1xuICAgICAgY29uc3QgbWFzY290SCA9IE1hdGgubWluKGggKiAwLjI4LCB3ICogMC4yLCAxOTUpO1xuICAgICAgdGhpcy5kcmF3TWFzY290U3ByaXRlKGN0eCwgJ2ZveCcsIHcgKiAwLjE4LCBoICogMC43NyArIGJvYiwgbWFzY290SCk7XG4gICAgICB0aGlzLmRyYXdNYXNjb3RTcHJpdGUoXG4gICAgICAgIGN0eCxcbiAgICAgICAgJ293bCcsXG4gICAgICAgIHcgKiAwLjgyLFxuICAgICAgICBoICogMC43MyAtIGJvYiAqIDEuMixcbiAgICAgICAgbWFzY290SCAqIDEuMDUsXG4gICAgICApO1xuICAgICAgdGhpcy5kcmF3TWFzY290U3ByaXRlKFxuICAgICAgICBjdHgsXG4gICAgICAgICdiZWF2ZXInLFxuICAgICAgICB3ICogMC41LFxuICAgICAgICBoICogMC44NCArIGJvYiAqIDAuNyxcbiAgICAgICAgbWFzY290SCAqIDAuOTIsXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDkuIEFjdGl2ZSBNaWxlc3RvbmUgQ2VsZWJyYXRpb24gTWFzY290ICYgQ29uZmV0dGkhXG4gICAgaWYgKGNlbGVicmF0aW9uICYmIGNlbGVicmF0aW9uLnRpbWVyID4gMCkge1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSAxIC0gY2VsZWJyYXRpb24udGltZXIgLyBjZWxlYnJhdGlvbi5kdXJhdGlvbjtcbiAgICAgIGNvbnN0IGVhc2VJbiA9IE1hdGgubWluKDEsIHByb2dyZXNzICogNik7XG4gICAgICBjb25zdCBlYXNlT3V0ID0gTWF0aC5taW4oMSwgY2VsZWJyYXRpb24udGltZXIgKiAzKTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oZWFzZUluLCBlYXNlT3V0KTtcbiAgICAgIGNvbnN0IGJvdW5jZSA9IE1hdGguc2luKHRoaXMudGltZSAqIDkpICogODtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGNvbnN0IHNpemUgPSBNYXRoLm1pbih3LCBoKSAqIDAuMjg7XG4gICAgICBpZiAoY2VsZWJyYXRpb24ubWlsZXN0b25lLmlkID09PSAndGFyZ2V0XzE4Jykge1xuICAgICAgICB0aGlzLmRyYXdNYXNjb3RTcHJpdGUoY3R4LCAnZm94JywgdyAqIDAuMzIsIGggKiAwLjUyICsgYm91bmNlLCBzaXplICogMC45KTtcbiAgICAgICAgdGhpcy5kcmF3TWFzY290U3ByaXRlKGN0eCwgJ293bCcsIHcgKiAwLjUsIGggKiAwLjQ2IC0gYm91bmNlLCBzaXplKTtcbiAgICAgICAgdGhpcy5kcmF3TWFzY290U3ByaXRlKFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICAnYmVhdmVyJyxcbiAgICAgICAgICB3ICogMC42OCxcbiAgICAgICAgICBoICogMC41MiArIGJvdW5jZSAqIDAuOCxcbiAgICAgICAgICBzaXplICogMC45LFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kcmF3TWFzY290U3ByaXRlKFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBjZWxlYnJhdGlvbi5taWxlc3RvbmUubWFzY290LFxuICAgICAgICAgIHcgKiAwLjUsXG4gICAgICAgICAgaCAqIDAuNSArIGJvdW5jZSxcbiAgICAgICAgICBzaXplLFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAxMC4gQ29uZmV0dGkgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuY29uZmV0dGkpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBwLmxpZmUpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmZpbGxSZWN0KC1wLnNpemUgKiAwLjUsIC1wLnNpemUgKiAwLjMsIHAuc2l6ZSwgcC5zaXplICogMC42KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWFzY290U3ByaXRlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGlkOiBNYXNjb3RJZCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgdGFyZ2V0SDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBpbWcgPSB0aGlzLmFydC5tYXNjb3RzW2lkXTtcbiAgICBpZiAoIWltZyB8fCBpbWcubmF0dXJhbEhlaWdodCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHNjYWxlID0gdGFyZ2V0SCAvIGltZy5uYXR1cmFsSGVpZ2h0O1xuICAgIGNvbnN0IGR3ID0gaW1nLm5hdHVyYWxXaWR0aCAqIHNjYWxlO1xuICAgIGNvbnN0IGRoID0gaW1nLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcbiAgICBjdHguZHJhd0ltYWdlKGltZywgY3ggLSBkdyAqIDAuNSwgY3kgLSBkaCAqIDAuNSwgZHcsIGRoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dpbmRUdXJiaW5lKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICBiYXNlWTogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIGFuZ2xlOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHRvcFkgPSBiYXNlWSAtIGhlaWdodDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFRvd2VyXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmOGZhZmMnO1xuICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLjUsIGhlaWdodCAqIDAuMDY1KTtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCwgYmFzZVkpO1xuICAgIGN0eC5saW5lVG8oeCwgdG9wWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQmxhZGVzXG4gICAgY3R4LnRyYW5zbGF0ZSh4LCB0b3BZKTtcbiAgICBjdHgucm90YXRlKGFuZ2xlKTtcbiAgICBjb25zdCBibGFkZUxlbiA9IGhlaWdodCAqIDAuNDg7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2NiZDVlMSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgYiA9IDA7IGIgPCAzOyBiKyspIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgucm90YXRlKChiICogTWF0aC5QSSAqIDIpIC8gMyk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgICAgY3R4LmxpbmVUbygtYmxhZGVMZW4gKiAwLjExLCAtYmxhZGVMZW4gKiAwLjM1KTtcbiAgICAgIGN0eC5saW5lVG8oMCwgLWJsYWRlTGVuKTtcbiAgICAgIGN0eC5saW5lVG8oYmxhZGVMZW4gKiAwLjA4LCAtYmxhZGVMZW4gKiAwLjM1KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgICAvLyBIdWJcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwMjg0YzcnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIE1hdGgubWF4KDIuNSwgaGVpZ2h0ICogMC4wNTUpLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U29sYXJGYXJtKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHN0YXJ0WDogbnVtYmVyLFxuICAgIHN0YXJ0WTogbnVtYmVyLFxuICAgIGFyZWFXOiBudW1iZXIsXG4gICAgYXJlYUg6IG51bWJlcixcbiAgICByb3dzOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgY29scyA9IDQ7XG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5tYXgoMTYsIChhcmVhVyAvIGNvbHMpICogMC43OCk7XG4gICAgY29uc3QgcGFuZWxIID0gTWF0aC5tYXgoOSwgKGFyZWFIIC8gNCkgKiAwLjcyKTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IE1hdGgubWluKDMsIE1hdGguY2VpbChyb3dzIC8gMikpOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgY29sczsgYysrKSB7XG4gICAgICAgIGlmIChyICogY29scyArIGMgPj0gcm93cyAqIDIpIGJyZWFrO1xuICAgICAgICBjb25zdCBweCA9IHN0YXJ0WCArIGMgKiAoYXJlYVcgLyBjb2xzKSArIHIgKiA2O1xuICAgICAgICBjb25zdCBweSA9IHN0YXJ0WSArIHIgKiAocGFuZWxIICsgOCk7XG4gICAgICAgIC8vIFBhbmVsIHNoYWRvd1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgNzgsIDU5LCAwLjI1KSc7XG4gICAgICAgIGN0eC5maWxsUmVjdChweCArIDIsIHB5ICsgMywgcGFuZWxXLCBwYW5lbEgpO1xuICAgICAgICAvLyBEZWVwIGJsdWUgc29sYXIgc3VyZmFjZVxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMwMzY5YTEnO1xuICAgICAgICBjdHguZmlsbFJlY3QocHgsIHB5LCBwYW5lbFcsIHBhbmVsSCk7XG4gICAgICAgIC8vIFNoaW1tZXJpbmcgc3VubGlnaHQgcmVmbGVjdGlvblxuICAgICAgICBjb25zdCBnbGludCA9IDAuMjUgKyAwLjIgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjIgKyBjICsgcik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxMjUsIDIxMSwgMjUyLCAke2dsaW50fSlgO1xuICAgICAgICBjdHguZmlsbFJlY3QocHggKyAyLCBweSArIDIsIHBhbmVsVyAtIDQsIHBhbmVsSCAqIDAuNDUpO1xuICAgICAgICAvLyBGcmFtZVxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2UwZjJmZSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KHB4LCBweSwgcGFuZWxXLCBwYW5lbEgpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJhbnNtaXNzaW9uTGluZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyLFxuICAgIGdyaWRMZXZlbDogbnVtYmVyLFxuICAgIGJvdHRsZW5lY2s6IGJvb2xlYW4sXG4gICAgZGVmaWNpdDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCB0b3dlcnMgPSA0O1xuICAgIGNvbnN0IHB0czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdG93ZXJzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gKHRvd2VycyAtIDEpO1xuICAgICAgY29uc3QgdHggPSB4MSArICh4MiAtIHgxKSAqIHQ7XG4gICAgICBjb25zdCB0eSA9IHkxICsgKHkyIC0geTEpICogdCAtIE1hdGguc2luKHQgKiBNYXRoLlBJKSAqIDE0O1xuICAgICAgcHRzLnB1c2goeyB4OiB0eCwgeTogdHkgfSk7XG4gICAgICAvLyBEcmF3IHB5bG9uXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBncmlkTGV2ZWwgPj0gMyA/ICcjZTBmMmZlJyA6ICcjNjQ3NDhiJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0eCAtIDYsIHR5ICsgMjQpO1xuICAgICAgY3R4LmxpbmVUbyh0eCwgdHkpO1xuICAgICAgY3R4LmxpbmVUbyh0eCArIDYsIHR5ICsgMjQpO1xuICAgICAgY3R4Lm1vdmVUbyh0eCAtIDEwLCB0eSArIDYpO1xuICAgICAgY3R4LmxpbmVUbyh0eCArIDEwLCB0eSArIDYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFBvd2VyIGNhYmxlc1xuICAgIGNvbnN0IGxpbmVDb2xvciA9IGRlZmljaXRcbiAgICAgID8gJyNlZjQ0NDQnXG4gICAgICA6IGJvdHRsZW5lY2tcbiAgICAgICAgPyAnI2Y1OWUwYidcbiAgICAgICAgOiAnIzM4YmRmOCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbGluZUNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjggKyBNYXRoLm1pbigyLjIsIGdyaWRMZXZlbCAqIDAuMjUpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBwdHNbaV07XG4gICAgICBjb25zdCBiID0gcHRzW2kgKyAxXTtcbiAgICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkgKyA2KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKFxuICAgICAgICAoYS54ICsgYi54KSAqIDAuNSxcbiAgICAgICAgKGEueSArIGIueSkgKiAwLjUgKyAxNixcbiAgICAgICAgYi54LFxuICAgICAgICBiLnkgKyA2LFxuICAgICAgKTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQW5pbWF0ZWQgZW5lcmd5IHB1bHNlcyBhbG9uZyBsaW5lXG4gICAgY29uc3QgcHVsc2VDb3VudCA9IDMgKyBNYXRoLm1pbig1LCBncmlkTGV2ZWwpO1xuICAgIGZvciAobGV0IHAgPSAwOyBwIDwgcHVsc2VDb3VudDsgcCsrKSB7XG4gICAgICBjb25zdCBmcmFjID0gKCh0aGlzLnRpbWUgKiAoYm90dGxlbmVjayA/IDAuMTIgOiAwLjMyKSArIHAgLyBwdWxzZUNvdW50KSAlIDEpO1xuICAgICAgY29uc3Qgc2VnRmxvYXQgPSBmcmFjICogKHB0cy5sZW5ndGggLSAxKTtcbiAgICAgIGNvbnN0IGlkeCA9IE1hdGgubWluKHB0cy5sZW5ndGggLSAyLCBNYXRoLmZsb29yKHNlZ0Zsb2F0KSk7XG4gICAgICBjb25zdCBsb2NhbFQgPSBzZWdGbG9hdCAtIGlkeDtcbiAgICAgIGNvbnN0IGEgPSBwdHNbaWR4XTtcbiAgICAgIGNvbnN0IGIgPSBwdHNbaWR4ICsgMV07XG4gICAgICBjb25zdCBweCA9IGEueCArIChiLnggLSBhLngpICogbG9jYWxUO1xuICAgICAgY29uc3QgcHkgPVxuICAgICAgICBhLnkgK1xuICAgICAgICA2ICtcbiAgICAgICAgKGIueSAtIGEueSkgKiBsb2NhbFQgK1xuICAgICAgICA0ICogbG9jYWxUICogKDEgLSBsb2NhbFQpICogMTA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZGVmaWNpdCA/ICcjZmVjYWNhJyA6IGJvdHRsZW5lY2sgPyAnI2ZkZTY4YScgOiAnI2E3ZjNkMCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RWNvVmlsbGFnZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGhlYXRQdW1wTGV2ZWw6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgaHggPSB4ICsgaSAqIDM0O1xuICAgICAgY29uc3QgaHkgPSB5ICsgKGkgJSAyKSAqIDg7XG4gICAgICAvLyBIb3VzZSBib2R5XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgICAgY3R4LmZpbGxSZWN0KGh4LCBoeSwgMjQsIDE4KTtcbiAgICAgIC8vIFJvb2YgKHR1cm5zIGVtZXJhbGQgc29sYXItdGlsZWQgYXMgaGVhdCBwdW1wcyBsZXZlbCB1cCEpXG4gICAgICBjdHguZmlsbFN0eWxlID0gaGVhdFB1bXBMZXZlbCA+PSBpICsgMSA/ICcjMDU5NjY5JyA6ICcjNDc1NTY5JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oaHggLSAzLCBoeSk7XG4gICAgICBjdHgubGluZVRvKGh4ICsgMTIsIGh5IC0gMTEpO1xuICAgICAgY3R4LmxpbmVUbyhoeCArIDI3LCBoeSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgLy8gV2FybSB3aW5kb3dcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gICAgICBjdHguZmlsbFJlY3QoaHggKyA4LCBoeSArIDUsIDgsIDcpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SW5kdXN0cnlIdWIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBpbmR1c3RyeUxldmVsOiBudW1iZXIsXG4gICAgY2xlYW5TaGFyZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGlzR3JlZW4gPSBpbmR1c3RyeUxldmVsID49IDQgfHwgY2xlYW5TaGFyZSA+PSA2NTtcbiAgICAvLyBGYWN0b3J5IGhhbGxcbiAgICBjdHguZmlsbFN0eWxlID0gaXNHcmVlbiA/ICcjZWNmZGY1JyA6ICcjNjQ3NDhiJztcbiAgICBjdHguZmlsbFJlY3QoeCwgeSwgNDgsIDIyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaXNHcmVlbiA/ICcjMTBiOTgxJyA6ICcjMzM0MTU1JztcbiAgICBjdHguZmlsbFJlY3QoeCwgeSwgNDgsIDUpO1xuXG4gICAgLy8gU21va2VzdGFja3MgZmFkZSBvdXQgYXMgaW5kdXN0cnkgZGVjYXJib25pemVzXG4gICAgaWYgKGluZHVzdHJ5TGV2ZWwgPCA3KSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM0NzU1NjknO1xuICAgICAgY3R4LmZpbGxSZWN0KHggKyA4LCB5IC0gMTgsIDcsIDE4KTtcbiAgICAgIGN0eC5maWxsUmVjdCh4ICsgMjIsIHkgLSAxNCwgNywgMTQpO1xuICAgICAgY29uc3Qgc21va2VBbHBoYSA9IE1hdGgubWF4KDAuMDUsIDAuNDUgLSBpbmR1c3RyeUxldmVsICogMC4wNik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTAwLCAxMTYsIDEzOSwgJHtzbW9rZUFscGhhfSlgO1xuICAgICAgY29uc3QgZHJpZnQgPSAodGhpcy50aW1lICogMTQpICUgMjQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHggKyAxMiArIGRyaWZ0ICogMC42LCB5IC0gMjIgLSBkcmlmdCAqIDAuNSwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmFyYyh4ICsgMjUgKyBkcmlmdCAqIDAuNCwgeSAtIDE4IC0gZHJpZnQgKiAwLjQsIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIENsZWFuIGVtZXJhbGQgZWNvLWRvbWUhXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjc1KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHggKyAyNCwgeSwgMTYsIE1hdGguUEksIDApO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlbmRlcnMgdGhlIDMgbGl2ZSBhbmltYXRlZCB2ZWN0b3IgY2hhcnRzIGNsZWFubHkgb250byB0aGVpciBIaURQSSBjYW52YXNlcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlckNoYXJ0cyhcbiAgd2FybWluZ0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIGNvc3RDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICBtaXhDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICBzdGF0ZTogU2ltU3RhdGUsXG4pOiB2b2lkIHtcbiAgcmVuZGVyV2FybWluZ0NoYXJ0KHdhcm1pbmdDYW52YXMsIHN0YXRlKTtcbiAgcmVuZGVyQ29zdENoYXJ0KGNvc3RDYW52YXMsIHN0YXRlKTtcbiAgcmVuZGVyTWl4Q2hhcnQobWl4Q2FudmFzLCBzdGF0ZSk7XG59XG5cbmZ1bmN0aW9uIHByZXBDaGFydENhbnZhcyhcbiAgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbik6IHsgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0gfCBudWxsIHtcbiAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgaWYgKHJlY3Qud2lkdGggPCAyMCB8fCByZWN0LmhlaWdodCA8IDIwKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gIGNvbnN0IHR3ID0gTWF0aC5yb3VuZChyZWN0LndpZHRoICogZHByKTtcbiAgY29uc3QgdGggPSBNYXRoLnJvdW5kKHJlY3QuaGVpZ2h0ICogZHByKTtcbiAgaWYgKGNhbnZhcy53aWR0aCAhPT0gdHcgfHwgY2FudmFzLmhlaWdodCAhPT0gdGgpIHtcbiAgICBjYW52YXMud2lkdGggPSB0dztcbiAgICBjYW52YXMuaGVpZ2h0ID0gdGg7XG4gIH1cbiAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gIGlmICghY3R4KSByZXR1cm4gbnVsbDtcbiAgY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgcmVjdC53aWR0aCwgcmVjdC5oZWlnaHQpO1xuICByZXR1cm4geyBjdHgsIHc6IHJlY3Qud2lkdGgsIGg6IHJlY3QuaGVpZ2h0IH07XG59XG5cbmZ1bmN0aW9uIHJlbmRlcldhcm1pbmdDaGFydChcbiAgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgc3RhdGU6IFNpbVN0YXRlLFxuKTogdm9pZCB7XG4gIGNvbnN0IHByZXAgPSBwcmVwQ2hhcnRDYW52YXMoY2FudmFzKTtcbiAgaWYgKCFwcmVwKSByZXR1cm47XG4gIGNvbnN0IHsgY3R4LCB3LCBoIH0gPSBwcmVwO1xuICBjb25zdCBwYWQgPSB7IGw6IDM4LCByOiAxMiwgdDogMTAsIGI6IDIwIH07XG4gIGNvbnN0IHB3ID0gdyAtIHBhZC5sIC0gcGFkLnI7XG4gIGNvbnN0IHBoID0gaCAtIHBhZC50IC0gcGFkLmI7XG5cbiAgY29uc3QgbWluWSA9IDEuNTtcbiAgY29uc3QgbWF4WSA9IDMuODtcbiAgY29uc3QgbWFwWCA9ICh0dXJuOiBudW1iZXIpID0+IHBhZC5sICsgKHR1cm4gLyBzdGF0ZS5tYXhUdXJucykgKiBwdztcbiAgY29uc3QgbWFwWSA9ICh2YWw6IG51bWJlcikgPT5cbiAgICBwYWQudCArICgxIC0gKHZhbCAtIG1pblkpIC8gKG1heFkgLSBtaW5ZKSkgKiBwaDtcblxuICAvLyBUYXJnZXQgc2FmZSB6b25lIGJhbmQgKDw9IDEuOFx1MDBCMEMpXG4gIGNvbnN0IHkxOCA9IG1hcFkoMS44KTtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4xNCknO1xuICBjdHguZmlsbFJlY3QocGFkLmwsIHkxOCwgcHcsIHBhZC50ICsgcGggLSB5MTgpO1xuXG4gIC8vIEhvcml6b250YWwgcmVmZXJlbmNlIGdyaWQgbGluZXNcbiAgY3R4LmZvbnQgPSAnYm9sZCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gIGZvciAoY29uc3QgdmFsIG9mIFszLjUsIDIuNSwgMS44XSkge1xuICAgIGNvbnN0IGd5ID0gbWFwWSh2YWwpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICB2YWwgPT09IDEuOFxuICAgICAgICA/ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC44NSknXG4gICAgICAgIDogdmFsID09PSAzLjVcbiAgICAgICAgICA/ICdyZ2JhKDIzOSwgNjgsIDY4LCAwLjQ1KSdcbiAgICAgICAgICA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMyknO1xuICAgIGN0eC5saW5lV2lkdGggPSB2YWwgPT09IDEuOCA/IDEuNSA6IDE7XG4gICAgY3R4LnNldExpbmVEYXNoKHZhbCA9PT0gMS44ID8gWzQsIDNdIDogWzIsIDNdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWQubCwgZ3kpO1xuICAgIGN0eC5saW5lVG8ocGFkLmwgKyBwdywgZ3kpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5maWxsU3R5bGUgPSB2YWwgPT09IDEuOCA/ICcjMDQ3ODU3JyA6IHZhbCA9PT0gMy41ID8gJyNkYzI2MjYnIDogJyM0NzU1NjknO1xuICAgIGN0eC5maWxsVGV4dChgKyR7dmFsLnRvRml4ZWQoMSl9XHUwMEIwYCwgcGFkLmwgLSA1LCBneSk7XG4gIH1cblxuICAvLyBYLWF4aXMgeWVhciB0aWNrc1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxTdHlsZSA9ICcjNjQ3NDhiJztcbiAgZm9yIChjb25zdCB5ciBvZiBbMjAyNSwgMjAzNSwgMjA1MF0pIHtcbiAgICBjb25zdCB0ID0gKHlyIC0gMjAyNSkgKiA0O1xuICAgIGN0eC5maWxsVGV4dChgJHt5cn1gLCBtYXBYKHQpLCBwYWQudCArIHBoICsgNCk7XG4gIH1cblxuICAvLyBQbGF5ZXIgd2FybWluZyBjdXJ2ZVxuICBpZiAoc3RhdGUuaGlzdG9yeS5sZW5ndGggPiAwKSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIHN0YXRlLmhpc3RvcnkuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IG1hcFgocHQudHVybik7XG4gICAgICBjb25zdCB5ID0gbWFwWShwdC53YXJtaW5nKTtcbiAgICAgIGlmIChpZHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUucHJvamVjdGVkV2FybWluZyA8PSAyLjAgPyAnIzA1OTY2OScgOiAnIzAyODRjNyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEFyZWEgZ3JhZGllbnQgdW5kZXIgY3VydmVcbiAgICBjb25zdCBsYXN0ID0gc3RhdGUuaGlzdG9yeVtzdGF0ZS5oaXN0b3J5Lmxlbmd0aCAtIDFdO1xuICAgIGN0eC5saW5lVG8obWFwWChsYXN0LnR1cm4pLCBwYWQudCArIHBoKTtcbiAgICBjdHgubGluZVRvKG1hcFgoMCksIHBhZC50ICsgcGgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHBhZC50LCAwLCBwYWQudCArIHBoKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNCwgMTY1LCAyMzMsIDAuMjUpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTYsIDE4NSwgMTI5LCAwLjA0KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDdXJyZW50IGRvdFxuICAgIGN0eC5maWxsU3R5bGUgPSBzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nIDw9IDEuODUgPyAnIzEwYjk4MScgOiAnIzAyODRjNyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMobWFwWChsYXN0LnR1cm4pLCBtYXBZKGxhc3Qud2FybWluZyksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHJlbmRlckNvc3RDaGFydChjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgY29uc3QgcHJlcCA9IHByZXBDaGFydENhbnZhcyhjYW52YXMpO1xuICBpZiAoIXByZXApIHJldHVybjtcbiAgY29uc3QgeyBjdHgsIHcsIGggfSA9IHByZXA7XG4gIGNvbnN0IHBhZCA9IHsgbDogMzgsIHI6IDEyLCB0OiAxMCwgYjogMjAgfTtcbiAgY29uc3QgcHcgPSB3IC0gcGFkLmwgLSBwYWQucjtcbiAgY29uc3QgcGggPSBoIC0gcGFkLnQgLSBwYWQuYjtcblxuICBjb25zdCBtaW5ZID0gMDtcbiAgY29uc3QgbWF4WSA9IDEzNTtcbiAgY29uc3QgbWFwWCA9ICh0dXJuOiBudW1iZXIpID0+IHBhZC5sICsgKHR1cm4gLyBzdGF0ZS5tYXhUdXJucykgKiBwdztcbiAgY29uc3QgbWFwWSA9ICh2YWw6IG51bWJlcikgPT5cbiAgICBwYWQudCArICgxIC0gKHZhbCAtIG1pblkpIC8gKG1heFkgLSBtaW5ZKSkgKiBwaDtcblxuICAvLyBGb3NzaWwgZnVlbCBwYXJpdHkgbGluZSAoJDY4L01XaClcbiAgY29uc3QgeVBhcml0eSA9IG1hcFkoc3RhdGUuZm9zc2lsQ29zdFBlck1XaCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjZjU5ZTBiJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgY3R4LnNldExpbmVEYXNoKFs1LCAzXSk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhwYWQubCwgeVBhcml0eSk7XG4gIGN0eC5saW5lVG8ocGFkLmwgKyBwdywgeVBhcml0eSk7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICBjdHguZm9udCA9ICdib2xkIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgZm9yIChjb25zdCB2YWwgb2YgWzEyMCwgNjgsIDIwXSkge1xuICAgIGNvbnN0IGd5ID0gbWFwWSh2YWwpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB2YWwgPT09IDY4ID8gJyNiNDUzMDknIDogJyM0NzU1NjknO1xuICAgIGN0eC5maWxsVGV4dChgJCR7dmFsfWAsIHBhZC5sIC0gNSwgZ3kpO1xuICB9XG5cbiAgLy8gUGFyaXR5IGxhYmVsXG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ2JvdHRvbSc7XG4gIGN0eC5maWxsU3R5bGUgPSAnI2I0NTMwOSc7XG4gIGN0eC5maWxsVGV4dCgnRm9zc2lsIFBhcml0eScsIHBhZC5sICsgcHcgLSAyLCB5UGFyaXR5IC0gMyk7XG5cbiAgLy8gQ2xlYW4gY29zdCBjdXJ2ZVxuICBpZiAoc3RhdGUuaGlzdG9yeS5sZW5ndGggPiAwKSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIHN0YXRlLmhpc3RvcnkuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IG1hcFgocHQudHVybik7XG4gICAgICBjb25zdCB5ID0gbWFwWShwdC5jbGVhbkNvc3QpO1xuICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzEwYjk4MSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IGxhc3QgPSBzdGF0ZS5oaXN0b3J5W3N0YXRlLmhpc3RvcnkubGVuZ3RoIC0gMV07XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDU5NjY5JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhtYXBYKGxhc3QudHVybiksIG1hcFkobGFzdC5jbGVhbkNvc3QpLCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICBjdHguZmlsbFN0eWxlID0gJyM2NDc0OGInO1xuICBmb3IgKGNvbnN0IHlyIG9mIFsyMDI1LCAyMDM1LCAyMDUwXSkge1xuICAgIGNvbnN0IHQgPSAoeXIgLSAyMDI1KSAqIDQ7XG4gICAgY3R4LmZpbGxUZXh0KGAke3lyfWAsIG1hcFgodCksIHBhZC50ICsgcGggKyA0KTtcbiAgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJNaXhDaGFydChjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgY29uc3QgcHJlcCA9IHByZXBDaGFydENhbnZhcyhjYW52YXMpO1xuICBpZiAoIXByZXApIHJldHVybjtcbiAgY29uc3QgeyBjdHgsIHcsIGggfSA9IHByZXA7XG4gIGNvbnN0IHBhZCA9IHsgbDogMzgsIHI6IDEyLCB0OiAxMCwgYjogMjAgfTtcbiAgY29uc3QgcHcgPSB3IC0gcGFkLmwgLSBwYWQucjtcbiAgY29uc3QgcGggPSBoIC0gcGFkLnQgLSBwYWQuYjtcblxuICBjb25zdCBtYXhHVyA9IE1hdGgubWF4KDIyMCwgc3RhdGUudHJhbnNtaXNzaW9uQ2FwR1cgKyAyNSwgc3RhdGUuZGVtYW5kR1cgKyAyNSk7XG4gIGNvbnN0IG1hcFggPSAodHVybjogbnVtYmVyKSA9PiBwYWQubCArICh0dXJuIC8gc3RhdGUubWF4VHVybnMpICogcHc7XG4gIGNvbnN0IG1hcFkgPSAodmFsOiBudW1iZXIpID0+IHBhZC50ICsgKDEgLSB2YWwgLyBtYXhHVykgKiBwaDtcblxuICBjdHguZm9udCA9ICdib2xkIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgZm9yIChjb25zdCBmcmFjIG9mIFsxLCAwLjUsIDBdKSB7XG4gICAgY29uc3QgdmFsID0gTWF0aC5yb3VuZChtYXhHVyAqIGZyYWMpO1xuICAgIGNvbnN0IGd5ID0gbWFwWSh2YWwpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWQubCwgZ3kpO1xuICAgIGN0eC5saW5lVG8ocGFkLmwgKyBwdywgZ3kpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0NzU1NjknO1xuICAgIGN0eC5maWxsVGV4dChgJHt2YWx9YCwgcGFkLmwgLSA1LCBneSk7XG4gIH1cblxuICBpZiAoc3RhdGUuaGlzdG9yeS5sZW5ndGggPiAwKSB7XG4gICAgLy8gQ2xlYW4gc3VwcGx5IGZpbGxlZCBhcmVhXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obWFwWCgwKSwgcGFkLnQgKyBwaCk7XG4gICAgc3RhdGUuaGlzdG9yeS5mb3JFYWNoKChwdCkgPT4ge1xuICAgICAgY3R4LmxpbmVUbyhtYXBYKHB0LnR1cm4pLCBtYXBZKHB0LmNsZWFuU3VwcGx5R1cpKTtcbiAgICB9KTtcbiAgICBjb25zdCBsYXN0ID0gc3RhdGUuaGlzdG9yeVtzdGF0ZS5oaXN0b3J5Lmxlbmd0aCAtIDFdO1xuICAgIGN0eC5saW5lVG8obWFwWChsYXN0LnR1cm4pLCBwYWQudCArIHBoKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC40NSknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDbGVhbiBzdXBwbHkgc3Ryb2tlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIHN0YXRlLmhpc3RvcnkuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IG1hcFgocHQudHVybik7XG4gICAgICBjb25zdCB5ID0gbWFwWShwdC5jbGVhblN1cHBseUdXKTtcbiAgICAgIGlmIChpZHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwNTk2NjknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRGVtYW5kIGN1cnZlIChza3kvc2xhdGUgZGFzaGVkKVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBzdGF0ZS5oaXN0b3J5LmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHggPSBtYXBYKHB0LnR1cm4pO1xuICAgICAgY29uc3QgeSA9IG1hcFkocHQuZGVtYW5kR1cpO1xuICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzAyODRjNyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCAyXSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBUcmFuc21pc3Npb24gQ2FwIGxpbmVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgc3RhdGUuaGlzdG9yeS5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB4ID0gbWFwWChwdC50dXJuKTtcbiAgICAgIGNvbnN0IHkgPSBtYXBZKHB0LnRyYW5zbWlzc2lvbkNhcEdXKTtcbiAgICAgIGlmIChpZHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmNTllMGInO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gTWluaSBsZWdlbmQgYXQgdG9wIHJpZ2h0XG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzA0Nzg1Nyc7XG4gIGN0eC5maWxsVGV4dCgnXHUyNUEwIENsZWFuICAtLURlbWFuZCAgXHUyMDE0R3JpZENhcCcsIHBhZC5sICsgcHcsIHBhZC50KTtcblxuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Yic7XG4gIGZvciAoY29uc3QgeXIgb2YgWzIwMjUsIDIwMzUsIDIwNTBdKSB7XG4gICAgY29uc3QgdCA9ICh5ciAtIDIwMjUpICogNDtcbiAgICBjdHguZmlsbFRleHQoYCR7eXJ9YCwgbWFwWCh0KSwgcGFkLnQgKyBwaCArIDQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgTEVWRVJTLCBNSUxFU1RPTkVTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgQWN0aXZlRXZlbnQsXG4gIEV2ZW50SWQsXG4gIEhpc3RvcnlQb2ludCxcbiAgTGV2ZXJJZCxcbiAgTWlsZXN0b25lRGVmLFxuICBTaW1TdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3RlcFJlc3VsdCB7XG4gIG5ld01pbGVzdG9uZXM6IE1pbGVzdG9uZURlZltdO1xuICBuZXdUb3BpY3M6IHN0cmluZ1tdO1xuICBuZXdXYXJuaW5nczogRXZlbnRJZFtdO1xuICBnYW1lRW5kZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoXG4gIGJlc3RXYXJtaW5nID0gMy41LFxuICBiZXN0U2NvcmUgPSAwLFxuKTogU2ltU3RhdGUge1xuICBjb25zdCBpbml0aWFsSGlzdG9yeTogSGlzdG9yeVBvaW50ID0ge1xuICAgIHR1cm46IDAsXG4gICAgeWVhckxhYmVsOiAnMjAyNScsXG4gICAgd2FybWluZzogMy41LFxuICAgIGNsZWFuQ29zdDogMTIwLFxuICAgIGZvc3NpbENvc3Q6IDY4LFxuICAgIGNsZWFuU2hhcmU6IDE4LFxuICAgIGVtaXNzaW9uc0d0OiA0Mi4wLFxuICAgIGNsZWFuU3VwcGx5R1c6IDIyLFxuICAgIGRlbWFuZEdXOiAxMjAsXG4gICAgdHJhbnNtaXNzaW9uQ2FwR1c6IDY1LFxuICB9O1xuXG4gIHJldHVybiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHllYXI6IDIwMjUsXG4gICAgcXVhcnRlcjogMSxcbiAgICB0dXJuOiAwLFxuICAgIG1heFR1cm5zOiAxMDAsIC8vIDI1IHllYXJzICgyMDI1IFExIC0+IDIwNTAgUTEpXG4gICAgcGF1c2VkOiB0cnVlLFxuICAgIHNwZWVkOiAxLFxuICAgIGJ1ZGdldDogMzYsXG4gICAgYW5udWFsSW5jb21lOiAxNSxcbiAgICBnb29kd2lsbDogNzIsXG4gICAgcHJvamVjdGVkV2FybWluZzogMy41LFxuICAgIGNsZWFuQ29zdFBlck1XaDogMTIwLFxuICAgIGZvc3NpbENvc3RQZXJNV2g6IDY4LFxuICAgIGN1bUNsZWFuRGVwbG95ZWRHVzogMTgsXG4gICAgcmF3Q2xlYW5DYXBhY2l0eUdXOiAyMixcbiAgICBkZWxpdmVyZWRDbGVhbkdXOiAyMixcbiAgICBjdXJ0YWlsZWRDbGVhbkdXOiAwLFxuICAgIGZvc3NpbFN1cHBseUdXOiAxMDIsXG4gICAgdHJhbnNtaXNzaW9uQ2FwR1c6IDY1LFxuICAgIGJhdHRlcnlSZXNlcnZlR1c6IDEwLFxuICAgIGRlbWFuZEdXOiAxMjAsXG4gICAgZW1pc3Npb25zR3Q6IDQyLjAsXG4gICAgY2xlYW5TaGFyZVBjdDogMTgsXG4gICAgY29zdERyb3BQY3Q6IDAsXG4gICAgcGFyaXR5UmVhY2hlZDogZmFsc2UsXG4gICAgYXBhdGh5VHVybnM6IDAsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgbGV2ZXJzOiB7XG4gICAgICByZF9zdWJzaWRpZXM6IDAsXG4gICAgICBncmlkX3RyYW5zbWlzc2lvbjogMCxcbiAgICAgIGhlYXRfcHVtcHM6IDAsXG4gICAgICBpbmR1c3RyaWFsX2RlY2FyYjogMCxcbiAgICB9LFxuICAgIGFjdGl2ZUV2ZW50czogW10sXG4gICAgaGlzdG9yeTogW2luaXRpYWxIaXN0b3J5XSxcbiAgICBtaWxlc3RvbmVzUmVhY2hlZDogW10sXG4gICAgc2VlblRvcGljczogW10sXG4gICAgb3V0Y29tZTogJ25vbmUnLFxuICAgIGJlc3RXYXJtaW5nLFxuICAgIGJlc3RTY29yZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldExldmVyQ29zdChzdGF0ZTogU2ltU3RhdGUsIGlkOiBMZXZlcklkKTogbnVtYmVyIHtcbiAgY29uc3QgY2ZnID0gTEVWRVJTW2lkXTtcbiAgY29uc3QgbHZsID0gc3RhdGUubGV2ZXJzW2lkXTtcbiAgbGV0IGNvc3QgPSBjZmcuYmFzZUNvc3QgKyBsdmwgKiBjZmcuY29zdFN0ZXA7XG5cbiAgLy8gU3VwcGx5IENoYWluIEhpY2N1cCB0ZW1wb3JhcmlseSByYWlzZXMgY2xlYW4tdGVjaC9ncmlkIGhhcmR3YXJlIGNvc3RzIGJ5IDM1JVxuICBjb25zdCBoYXNTdXBwbHlIaWNjdXAgPSBzdGF0ZS5hY3RpdmVFdmVudHMuc29tZSgoZSkgPT4gZS5pZCA9PT0gJ3N1cHBseV9jaGFpbicpO1xuICBpZiAoaGFzU3VwcGx5SGljY3VwICYmIChpZCA9PT0gJ3JkX3N1YnNpZGllcycgfHwgaWQgPT09ICdncmlkX3RyYW5zbWlzc2lvbicpKSB7XG4gICAgY29zdCA9IE1hdGgucm91bmQoY29zdCAqIDEuMzUpO1xuICB9XG5cbiAgLy8gT25jZSBHcmlkIFBhcml0eSBpcyByZWFjaGVkLCBSJkQgYW5kIGNsZWFuIGRlcGxveW1lbnQgYmVjb21lIHNsaWdodGx5IGNoZWFwZXJcbiAgaWYgKHN0YXRlLnBhcml0eVJlYWNoZWQgJiYgaWQgPT09ICdyZF9zdWJzaWRpZXMnKSB7XG4gICAgY29zdCA9IE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKGNvc3QgKiAwLjg1KSk7XG4gIH1cblxuICByZXR1cm4gY29zdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNhbkludmVzdChzdGF0ZTogU2ltU3RhdGUsIGlkOiBMZXZlcklkKTogYm9vbGVhbiB7XG4gIGNvbnN0IGNmZyA9IExFVkVSU1tpZF07XG4gIGlmIChzdGF0ZS5sZXZlcnNbaWRdID49IGNmZy5tYXhMZXZlbCkgcmV0dXJuIGZhbHNlO1xuICByZXR1cm4gc3RhdGUuYnVkZ2V0ID49IGdldExldmVyQ29zdChzdGF0ZSwgaWQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlJbnZlc3RtZW50KFxuICBzdGF0ZTogU2ltU3RhdGUsXG4gIGlkOiBMZXZlcklkLFxuKTogeyBvazogYm9vbGVhbjsgdG9waWNUb0V4cGxhaW46IHN0cmluZyB8IG51bGwgfSB7XG4gIGlmICghY2FuSW52ZXN0KHN0YXRlLCBpZCkpIHtcbiAgICByZXR1cm4geyBvazogZmFsc2UsIHRvcGljVG9FeHBsYWluOiBudWxsIH07XG4gIH1cblxuICBjb25zdCBjb3N0ID0gZ2V0TGV2ZXJDb3N0KHN0YXRlLCBpZCk7XG4gIHN0YXRlLmJ1ZGdldCA9IE1hdGgubWF4KDAsIE1hdGgucm91bmQoKHN0YXRlLmJ1ZGdldCAtIGNvc3QpICogMTApIC8gMTApO1xuICBzdGF0ZS5sZXZlcnNbaWRdICs9IDE7XG4gIHN0YXRlLmFwYXRoeVR1cm5zID0gMDtcblxuICAvLyBJbW1lZGlhdGUgdGFuZ2libGUgZmVlZGJhY2sgb24gaW52ZXN0bWVudFxuICBpZiAoaWQgPT09ICdyZF9zdWJzaWRpZXMnKSB7XG4gICAgc3RhdGUuY3VtQ2xlYW5EZXBsb3llZEdXICs9IDI2ICsgc3RhdGUubGV2ZXJzLnJkX3N1YnNpZGllcyAqIDE0O1xuICAgIHN0YXRlLnJhd0NsZWFuQ2FwYWNpdHlHVyArPSAxMiArIHN0YXRlLmxldmVycy5yZF9zdWJzaWRpZXMgKiAyO1xuICAgIHN0YXRlLmdvb2R3aWxsID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5nb29kd2lsbCArIDIpO1xuICB9IGVsc2UgaWYgKGlkID09PSAnZ3JpZF90cmFuc21pc3Npb24nKSB7XG4gICAgc3RhdGUudHJhbnNtaXNzaW9uQ2FwR1cgKz0gMzI7XG4gICAgc3RhdGUuYmF0dGVyeVJlc2VydmVHVyArPSAxMDtcbiAgICBzdGF0ZS5nb29kd2lsbCA9IE1hdGgubWluKDEwMCwgc3RhdGUuZ29vZHdpbGwgKyAyKTtcbiAgfSBlbHNlIGlmIChpZCA9PT0gJ2hlYXRfcHVtcHMnKSB7XG4gICAgc3RhdGUuZ29vZHdpbGwgPSBNYXRoLm1pbigxMDAsIHN0YXRlLmdvb2R3aWxsICsgMyk7XG4gIH0gZWxzZSBpZiAoaWQgPT09ICdpbmR1c3RyaWFsX2RlY2FyYicpIHtcbiAgICBzdGF0ZS5nb29kd2lsbCA9IE1hdGgubWluKDEwMCwgc3RhdGUuZ29vZHdpbGwgKyAyKTtcbiAgfVxuXG4gIHJlY29tcHV0ZURlcml2ZWRNZXRyaWNzKHN0YXRlKTtcblxuICBjb25zdCB0b3BpY0lkID0gTEVWRVJTW2lkXS50b3BpY0lkID8/IG51bGw7XG4gIGxldCB0b3BpY1RvRXhwbGFpbjogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGlmICh0b3BpY0lkICYmICFzdGF0ZS5zZWVuVG9waWNzLmluY2x1ZGVzKHRvcGljSWQpKSB7XG4gICAgc3RhdGUuc2VlblRvcGljcy5wdXNoKHRvcGljSWQpO1xuICAgIHRvcGljVG9FeHBsYWluID0gdG9waWNJZDtcbiAgfVxuXG4gIHJldHVybiB7IG9rOiB0cnVlLCB0b3BpY1RvRXhwbGFpbiB9O1xufVxuXG5mdW5jdGlvbiByZWNvbXB1dGVEZXJpdmVkTWV0cmljcyhzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgLy8gV3JpZ2h0J3MgTGF3IGxlYXJuaW5nIGN1cnZlOiBjb3N0IGRyb3BzIDgwLTkwJSBhcyBjdW11bGF0aXZlIGRlcGxveW1lbnQgc2NhbGVzXG4gIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMSwgc3RhdGUuY3VtQ2xlYW5EZXBsb3llZEdXIC8gMTgpO1xuICBzdGF0ZS5jbGVhbkNvc3RQZXJNV2ggPSBNYXRoLm1heChcbiAgICAxNCxcbiAgICBNYXRoLnJvdW5kKDEyMCAqIE1hdGgucG93KHJhdGlvLCAtMC4zNikgKiAxMCkgLyAxMCxcbiAgKTtcbiAgc3RhdGUuY29zdERyb3BQY3QgPSBNYXRoLm1heChcbiAgICAwLFxuICAgIE1hdGgubWluKDkwLCBNYXRoLnJvdW5kKCgoMTIwIC0gc3RhdGUuY2xlYW5Db3N0UGVyTVdoKSAvIDEyMCkgKiAxMDApKSxcbiAgKTtcbiAgc3RhdGUucGFyaXR5UmVhY2hlZCA9IHN0YXRlLmNsZWFuQ29zdFBlck1XaCA8PSBzdGF0ZS5mb3NzaWxDb3N0UGVyTVdoO1xuXG4gIC8vIENoZWNrIGlmIGV4dHJlbWUgd2VhdGhlciBpcyBhY3RpdmVcbiAgY29uc3QgaGVhdHdhdmUgPSBzdGF0ZS5hY3RpdmVFdmVudHMuZmluZCgoZSkgPT4gZS5pZCA9PT0gJ2V4dHJlbWVfd2VhdGhlcicpO1xuICBjb25zdCBoZWF0d2F2ZVNwaWtlID0gaGVhdHdhdmVcbiAgICA/IE1hdGgubWF4KDgsIDI0IC0gc3RhdGUubGV2ZXJzLmhlYXRfcHVtcHMgKiAxLjQpXG4gICAgOiAwO1xuXG4gIC8vIEJhc2UgZGVtYW5kIGdyb3dzIG1vZGVzdGx5IHdpdGggZWNvbm9teSwgb2Zmc2V0IGJ5IGhlYXQgcHVtcCBlZmZpY2llbmN5XG4gIGNvbnN0IGJhc2VEZW1hbmQgPVxuICAgIDEyMCArXG4gICAgc3RhdGUudHVybiAqIDAuNjUgLVxuICAgIHN0YXRlLmxldmVycy5oZWF0X3B1bXBzICogMi40ICtcbiAgICBzdGF0ZS5sZXZlcnMuaW5kdXN0cmlhbF9kZWNhcmIgKiAxLjE7XG4gIHN0YXRlLmRlbWFuZEdXID0gTWF0aC5yb3VuZChNYXRoLm1heCg5NSwgYmFzZURlbWFuZCArIGhlYXR3YXZlU3Bpa2UpKTtcblxuICAvLyBEZWxpdmVyZWQgY2xlYW4gcG93ZXIgaXMgY2FwcGVkIGJ5IHRyYW5zbWlzc2lvbiBjYXBhY2l0eVxuICBzdGF0ZS5kZWxpdmVyZWRDbGVhbkdXID0gTWF0aC5taW4oXG4gICAgc3RhdGUucmF3Q2xlYW5DYXBhY2l0eUdXLFxuICAgIHN0YXRlLnRyYW5zbWlzc2lvbkNhcEdXLFxuICApO1xuICBzdGF0ZS5jdXJ0YWlsZWRDbGVhbkdXID0gTWF0aC5tYXgoXG4gICAgMCxcbiAgICBNYXRoLnJvdW5kKHN0YXRlLnJhd0NsZWFuQ2FwYWNpdHlHVyAtIHN0YXRlLmRlbGl2ZXJlZENsZWFuR1cpLFxuICApO1xuXG4gIC8vIEZvc3NpbCBwb3dlciBncmFkdWFsbHkgcmV0aXJlcyBhcyBjbGVhbiBlbmVyZ3kgZmlsbHMgZGVtYW5kLCB1bmxlc3MgZGVmaWNpdCBvY2N1cnNcbiAgY29uc3QgbmVlZGVkRm9zc2lsID0gTWF0aC5tYXgoMCwgc3RhdGUuZGVtYW5kR1cgLSBzdGF0ZS5kZWxpdmVyZWRDbGVhbkdXKTtcbiAgY29uc3QgbWF4QXZhaWxhYmxlRm9zc2lsID0gTWF0aC5tYXgoXG4gICAgMTIsXG4gICAgMTA4IC0gc3RhdGUudHVybiAqIDAuNDUgLSBzdGF0ZS5sZXZlcnMuaW5kdXN0cmlhbF9kZWNhcmIgKiAyLjUsXG4gICk7XG4gIHN0YXRlLmZvc3NpbFN1cHBseUdXID0gTWF0aC5yb3VuZChNYXRoLm1pbihuZWVkZWRGb3NzaWwsIG1heEF2YWlsYWJsZUZvc3NpbCkpO1xuXG4gIGNvbnN0IHRvdGFsRGVsaXZlcmVkID0gTWF0aC5tYXgoXG4gICAgMSxcbiAgICBzdGF0ZS5kZWxpdmVyZWRDbGVhbkdXICsgc3RhdGUuZm9zc2lsU3VwcGx5R1csXG4gICk7XG4gIHN0YXRlLmNsZWFuU2hhcmVQY3QgPSBNYXRoLm1pbihcbiAgICA5OCxcbiAgICBNYXRoLm1heCg1LCBNYXRoLnJvdW5kKChzdGF0ZS5kZWxpdmVyZWRDbGVhbkdXIC8gdG90YWxEZWxpdmVyZWQpICogMTAwKSksXG4gICk7XG5cbiAgLy8gRW1pc3Npb25zIGJyZWFrZG93biAoNDIgR3QveXIgYmFzZWxpbmUpOlxuICAvLyBQb3dlciBzZWN0b3IgfjE4IEd0LCBCdWlsZGluZ3MgfjEwIEd0LCBJbmR1c3RyeS9UcmFuc3BvcnQgfjE0IEd0XG4gIGNvbnN0IHBvd2VyRW1pc3Npb25zID0gMTguMCAqICgxIC0gc3RhdGUuY2xlYW5TaGFyZVBjdCAvIDEwMCkgKyAwLjY7XG4gIGNvbnN0IGJ1aWxkaW5nQ2xlYW5GYWN0b3IgPVxuICAgIChzdGF0ZS5sZXZlcnMuaGVhdF9wdW1wcyAvIDEwKSAqICgwLjQ1ICsgMC41NSAqIChzdGF0ZS5jbGVhblNoYXJlUGN0IC8gMTAwKSk7XG4gIGNvbnN0IGJ1aWxkaW5nRW1pc3Npb25zID0gMTAuMCAqICgxIC0gYnVpbGRpbmdDbGVhbkZhY3RvciAqIDAuODgpO1xuICBjb25zdCBpbmR1c3RyeUNsZWFuRmFjdG9yID1cbiAgICAoc3RhdGUubGV2ZXJzLmluZHVzdHJpYWxfZGVjYXJiIC8gMTApICpcbiAgICAoMC41NSArIDAuNDUgKiAoc3RhdGUuY2xlYW5TaGFyZVBjdCAvIDEwMCkpO1xuICBjb25zdCBpbmR1c3RyeUVtaXNzaW9ucyA9IDE0LjAgKiAoMSAtIGluZHVzdHJ5Q2xlYW5GYWN0b3IgKiAwLjg4KTtcblxuICBzdGF0ZS5lbWlzc2lvbnNHdCA9XG4gICAgTWF0aC5yb3VuZCgocG93ZXJFbWlzc2lvbnMgKyBidWlsZGluZ0VtaXNzaW9ucyArIGluZHVzdHJ5RW1pc3Npb25zKSAqIDEwKSAvXG4gICAgMTA7XG5cbiAgLy8gU2NvcmUgY2FsY3VsYXRpb246IHJld2FyZHMgbG93ZXIgd2FybWluZywgY2xlYW4gc2hhcmUsIGdvb2R3aWxsLCBhbmQgY29zdCBkcm9wc1xuICBjb25zdCB3YXJtaW5nQmVudCA9IE1hdGgubWF4KDAsIDMuNSAtIHN0YXRlLnByb2plY3RlZFdhcm1pbmcpO1xuICBzdGF0ZS5zY29yZSA9IE1hdGgucm91bmQoXG4gICAgd2FybWluZ0JlbnQgKiAxMjAwICtcbiAgICAgIHN0YXRlLmNsZWFuU2hhcmVQY3QgKiAxMiArXG4gICAgICBzdGF0ZS5jb3N0RHJvcFBjdCAqIDggK1xuICAgICAgc3RhdGUuZ29vZHdpbGwgKiA1ICtcbiAgICAgIHN0YXRlLm1pbGVzdG9uZXNSZWFjaGVkLmxlbmd0aCAqIDI1MCxcbiAgKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFkdmFuY2VRdWFydGVyKHN0YXRlOiBTaW1TdGF0ZSk6IFN0ZXBSZXN1bHQge1xuICBjb25zdCBuZXdNaWxlc3RvbmVzOiBNaWxlc3RvbmVEZWZbXSA9IFtdO1xuICBjb25zdCBuZXdUb3BpY3M6IHN0cmluZ1tdID0gW107XG4gIGNvbnN0IG5ld1dhcm5pbmdzOiBFdmVudElkW10gPSBbXTtcblxuICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICByZXR1cm4geyBuZXdNaWxlc3RvbmVzLCBuZXdUb3BpY3MsIG5ld1dhcm5pbmdzLCBnYW1lRW5kZWQ6IGZhbHNlIH07XG4gIH1cblxuICBzdGF0ZS50dXJuICs9IDE7XG4gIHN0YXRlLnF1YXJ0ZXIgKz0gMTtcbiAgaWYgKHN0YXRlLnF1YXJ0ZXIgPiA0KSB7XG4gICAgc3RhdGUucXVhcnRlciA9IDE7XG4gICAgc3RhdGUueWVhciArPSAxO1xuICB9XG5cbiAgLy8gVHJhY2sgZmF0YWxpc3RpYyBhcGF0aHkgKG5vIGludmVzdG1lbnRzIGFjcm9zcyB0dXJucylcbiAgY29uc3QgdG90YWxMZXZlbHMgPVxuICAgIHN0YXRlLmxldmVycy5yZF9zdWJzaWRpZXMgK1xuICAgIHN0YXRlLmxldmVycy5ncmlkX3RyYW5zbWlzc2lvbiArXG4gICAgc3RhdGUubGV2ZXJzLmhlYXRfcHVtcHMgK1xuICAgIHN0YXRlLmxldmVycy5pbmR1c3RyaWFsX2RlY2FyYjtcbiAgaWYgKHRvdGFsTGV2ZWxzID09PSAwKSB7XG4gICAgc3RhdGUuYXBhdGh5VHVybnMgKz0gMTtcbiAgfVxuXG4gIC8vIE9yZ2FuaWMgY2xlYW4gZW5lcmd5IGdyb3d0aDogZHJpdmVuIGJ5IFImRCArIGh1Z2Ugc25vd2JhbGwgb25jZSBHcmlkIFBhcml0eSBpcyByZWFjaGVkIVxuICBjb25zdCBwYXJpdHlCb29zdCA9IHN0YXRlLnBhcml0eVJlYWNoZWQgPyAyLjQgOiAxLjA7XG4gIGNvbnN0IHJkR3Jvd3RoID0gKDEuNSArIHN0YXRlLmxldmVycy5yZF9zdWJzaWRpZXMgKiAzLjgpICogcGFyaXR5Qm9vc3Q7XG4gIHN0YXRlLmN1bUNsZWFuRGVwbG95ZWRHVyArPSByZEdyb3d0aCAqIDUuMjtcbiAgc3RhdGUucmF3Q2xlYW5DYXBhY2l0eUdXID0gTWF0aC5taW4oXG4gICAgMzYwLFxuICAgIE1hdGgucm91bmQoKHN0YXRlLnJhd0NsZWFuQ2FwYWNpdHlHVyArIHJkR3Jvd3RoICogMC44NSkgKiAxMCkgLyAxMCxcbiAgKTtcblxuICAvLyBEZWNyZW1lbnQgdGltZWQgZXZlbnRzXG4gIHN0YXRlLmFjdGl2ZUV2ZW50cyA9IHN0YXRlLmFjdGl2ZUV2ZW50c1xuICAgIC5tYXAoKGV2KSA9PiAoeyAuLi5ldiwgcXVhcnRlcnNMZWZ0OiBldi5xdWFydGVyc0xlZnQgLSAxIH0pKVxuICAgIC5maWx0ZXIoKGV2KSA9PiB7XG4gICAgICBpZiAoZXYuaWQgPT09ICdzdXBwbHlfY2hhaW4nIHx8IGV2LmlkID09PSAnZXh0cmVtZV93ZWF0aGVyJykge1xuICAgICAgICByZXR1cm4gZXYucXVhcnRlcnNMZWZ0ID4gMDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTsgLy8gRHluYW1pYyBncmlkIGV2ZW50cyBhcmUgcmVjb21wdXRlZCBmcmVzaGx5IGJlbG93XG4gICAgfSk7XG5cbiAgLy8gVHJpZ2dlciBzY2hlZHVsZWQgcmVhbGlzdGljIG1hcmtldCAvIGNsaW1hdGUgZXZlbnRzXG4gIGlmIChzdGF0ZS50dXJuID09PSAxNCB8fCBzdGF0ZS50dXJuID09PSA0Nikge1xuICAgIGlmICghc3RhdGUuYWN0aXZlRXZlbnRzLnNvbWUoKGUpID0+IGUuaWQgPT09ICdzdXBwbHlfY2hhaW4nKSkge1xuICAgICAgc3RhdGUuYWN0aXZlRXZlbnRzLnB1c2goe1xuICAgICAgICBpZDogJ3N1cHBseV9jaGFpbicsXG4gICAgICAgIHRpdGxlOiAnU3VwcGx5IENoYWluIEhpY2N1cCcsXG4gICAgICAgIGJhZGdlOiAnTWluZXJhbCBTaG9ydGFnZSAoKzM1JSBUZWNoIENvc3QpJyxcbiAgICAgICAgc2V2ZXJpdHk6ICd3YXJuJyxcbiAgICAgICAgcXVhcnRlcnNMZWZ0OiA0LFxuICAgICAgICBzdW1tYXJ5OiAnTGl0aGl1bSAmIHJhcmUtZWFydGggc2hvcnRhZ2VzIHJhaXNlIFImRCAmIEdyaWQgdXBncmFkZSBjb3N0cy4nLFxuICAgICAgICByZW1lZHlIaW50OiAnRm9jdXMgb24gSGVhdCBQdW1wcyBvciB3YWl0IDQgcXVhcnRlcnMgZm9yIG1pbmVzIHRvIGNhdGNoIHVwLicsXG4gICAgICB9KTtcbiAgICAgIG5ld1dhcm5pbmdzLnB1c2goJ3N1cHBseV9jaGFpbicpO1xuICAgICAgaWYgKCFzdGF0ZS5zZWVuVG9waWNzLmluY2x1ZGVzKCdzdXBwbHlfY2hhaW4nKSkge1xuICAgICAgICBzdGF0ZS5zZWVuVG9waWNzLnB1c2goJ3N1cHBseV9jaGFpbicpO1xuICAgICAgICBuZXdUb3BpY3MucHVzaCgnc3VwcGx5X2NoYWluJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgaWYgKFxuICAgIChzdGF0ZS50dXJuID09PSAyMiB8fCBzdGF0ZS50dXJuID09PSA1NCB8fCBzdGF0ZS50dXJuID09PSA3NikgJiZcbiAgICBzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nID4gMi4wNVxuICApIHtcbiAgICBpZiAoIXN0YXRlLmFjdGl2ZUV2ZW50cy5zb21lKChlKSA9PiBlLmlkID09PSAnZXh0cmVtZV93ZWF0aGVyJykpIHtcbiAgICAgIHN0YXRlLmFjdGl2ZUV2ZW50cy5wdXNoKHtcbiAgICAgICAgaWQ6ICdleHRyZW1lX3dlYXRoZXInLFxuICAgICAgICB0aXRsZTogJ0V4dHJlbWUgV2VhdGhlciBIZWF0d2F2ZScsXG4gICAgICAgIGJhZGdlOiAnQUMgRGVtYW5kIFNwaWtlIScsXG4gICAgICAgIHNldmVyaXR5OiAnYWxlcnQnLFxuICAgICAgICBxdWFydGVyc0xlZnQ6IDMsXG4gICAgICAgIHN1bW1hcnk6ICdVbnNlYXNvbmFsIGhlYXR3YXZlIHNwaWtlcyBBQyBlbGVjdHJpY2l0eSBkZW1hbmQgYWNyb3NzIGNpdGllcy4nLFxuICAgICAgICByZW1lZHlIaW50OiAnQmF0dGVyeSByZXNlcnZlcyAmIEhlYXQgUHVtcHMgY3VzaGlvbiBwZWFrIGRlbWFuZC4nLFxuICAgICAgfSk7XG4gICAgICBuZXdXYXJuaW5ncy5wdXNoKCdleHRyZW1lX3dlYXRoZXInKTtcbiAgICAgIGlmICghc3RhdGUuc2VlblRvcGljcy5pbmNsdWRlcygnZXh0cmVtZV93ZWF0aGVyJykpIHtcbiAgICAgICAgc3RhdGUuc2VlblRvcGljcy5wdXNoKCdleHRyZW1lX3dlYXRoZXInKTtcbiAgICAgICAgbmV3VG9waWNzLnB1c2goJ2V4dHJlbWVfd2VhdGhlcicpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHByZXZQYXJpdHkgPSBzdGF0ZS5wYXJpdHlSZWFjaGVkO1xuICByZWNvbXB1dGVEZXJpdmVkTWV0cmljcyhzdGF0ZSk7XG5cbiAgLy8gQ2hlY2sgR3JpZCBQYXJpdHkgYnJlYWt0aHJvdWdoIHRvcGljXG4gIGlmICghcHJldlBhcml0eSAmJiBzdGF0ZS5wYXJpdHlSZWFjaGVkICYmICFzdGF0ZS5zZWVuVG9waWNzLmluY2x1ZGVzKCdncmlkX3Bhcml0eScpKSB7XG4gICAgc3RhdGUuc2VlblRvcGljcy5wdXNoKCdncmlkX3Bhcml0eScpO1xuICAgIG5ld1RvcGljcy5wdXNoKCdncmlkX3Bhcml0eScpO1xuICB9XG5cbiAgLy8gRHluYW1pYyBHcmlkIEJvdHRsZW5lY2sgY2hlY2tcbiAgaWYgKHN0YXRlLmN1cnRhaWxlZENsZWFuR1cgPj0gNikge1xuICAgIHN0YXRlLmFjdGl2ZUV2ZW50cy5wdXNoKHtcbiAgICAgIGlkOiAnZ3JpZF9ib3R0bGVuZWNrJyxcbiAgICAgIHRpdGxlOiAnR3JpZCBCb3R0bGVuZWNrJyxcbiAgICAgIGJhZGdlOiBgJHtzdGF0ZS5jdXJ0YWlsZWRDbGVhbkdXfSBHVyBDbGVhbiBCbG9ja2VkYCxcbiAgICAgIHNldmVyaXR5OiAnd2FybicsXG4gICAgICBxdWFydGVyc0xlZnQ6IDEsXG4gICAgICBzdW1tYXJ5OiAnT2xkIHBvd2VyIGxpbmVzIGNhcCBjbGVhbiB3aW5kL3NvbGFyIGRpc3RyaWJ1dGlvbi4nLFxuICAgICAgcmVtZWR5SGludDogJ0ludmVzdCBpbiBHcmlkIFRyYW5zbWlzc2lvbiB0byB1bmxvY2sgY2xlYW4gcG93ZXIhJyxcbiAgICB9KTtcbiAgICBpZiAoIXN0YXRlLnNlZW5Ub3BpY3MuaW5jbHVkZXMoJ2dyaWRfYm90dGxlbmVjaycpKSB7XG4gICAgICBzdGF0ZS5zZWVuVG9waWNzLnB1c2goJ2dyaWRfYm90dGxlbmVjaycpO1xuICAgICAgbmV3VG9waWNzLnB1c2goJ2dyaWRfYm90dGxlbmVjaycpO1xuICAgIH1cbiAgfVxuXG4gIC8vIER5bmFtaWMgRW5lcmd5IERlZmljaXQgY2hlY2sgKHJvbGxpbmcgYnJvd25vdXRzKVxuICBjb25zdCBlZmZlY3RpdmVTdXBwbHkgPVxuICAgIHN0YXRlLmRlbGl2ZXJlZENsZWFuR1cgKyBzdGF0ZS5mb3NzaWxTdXBwbHlHVyArIHN0YXRlLmJhdHRlcnlSZXNlcnZlR1c7XG4gIGlmIChlZmZlY3RpdmVTdXBwbHkgPCBzdGF0ZS5kZW1hbmRHVyAtIDEpIHtcbiAgICBjb25zdCBnYXAgPSBNYXRoLnJvdW5kKHN0YXRlLmRlbWFuZEdXIC0gZWZmZWN0aXZlU3VwcGx5KTtcbiAgICBzdGF0ZS5hY3RpdmVFdmVudHMucHVzaCh7XG4gICAgICBpZDogJ2VuZXJneV9kZWZpY2l0JyxcbiAgICAgIHRpdGxlOiAnRW5lcmd5IERlZmljaXQnLFxuICAgICAgYmFkZ2U6IGBCcm93bm91dHMgKC0ke2dhcH0gR1cpYCxcbiAgICAgIHNldmVyaXR5OiAnYWxlcnQnLFxuICAgICAgcXVhcnRlcnNMZWZ0OiAxLFxuICAgICAgc3VtbWFyeTogJ0RlbWFuZCBvdXRwYWNlcyBncmlkIHN1cHBseSwgY29zdGluZyBnb29kd2lsbCAmIG1vbWVudHVtLicsXG4gICAgICByZW1lZHlIaW50OiAnVXBncmFkZSBHcmlkIFRyYW5zbWlzc2lvbiBvciBIZWF0IFB1bXBzIGltbWVkaWF0ZWx5IScsXG4gICAgfSk7XG4gICAgc3RhdGUuZ29vZHdpbGwgPSBNYXRoLm1heCgwLCBzdGF0ZS5nb29kd2lsbCAtIDUpO1xuICAgIG5ld1dhcm5pbmdzLnB1c2goJ2VuZXJneV9kZWZpY2l0Jyk7XG4gICAgaWYgKCFzdGF0ZS5zZWVuVG9waWNzLmluY2x1ZGVzKCdlbmVyZ3lfZGVmaWNpdCcpKSB7XG4gICAgICBzdGF0ZS5zZWVuVG9waWNzLnB1c2goJ2VuZXJneV9kZWZpY2l0Jyk7XG4gICAgICBuZXdUb3BpY3MucHVzaCgnZW5lcmd5X2RlZmljaXQnKTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgLy8gU3RhYmxlIGNsZWFuIGdyaWQgZ3JhZHVhbGx5IHJlYnVpbGRzIGdvb2R3aWxsXG4gICAgY29uc3QgZ29vZHdpbGxEZWx0YSA9XG4gICAgICBzdGF0ZS5hcGF0aHlUdXJucyA+PSA2XG4gICAgICAgID8gLTIuNVxuICAgICAgICA6IHN0YXRlLmNsZWFuU2hhcmVQY3QgPj0gNDVcbiAgICAgICAgICA/IDEuNVxuICAgICAgICAgIDogMC41O1xuICAgIHN0YXRlLmdvb2R3aWxsID0gTWF0aC5tYXgoXG4gICAgICAwLFxuICAgICAgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChzdGF0ZS5nb29kd2lsbCArIGdvb2R3aWxsRGVsdGEpICogMTApIC8gMTApLFxuICAgICk7XG4gIH1cblxuICAvLyBVcGRhdGUgcHJvamVjdGVkIHdhcm1pbmcgc21vb3RobHkgdG93YXJkIGVtaXNzaW9ucyB0cmFqZWN0b3J5XG4gIGNvbnN0IHRhcmdldFdhcm1pbmcgPSAxLjUyICsgKHN0YXRlLmVtaXNzaW9uc0d0IC8gNDIuMCkgKiAxLjk4O1xuICBjb25zdCBpbmVydGlhID0gMC4yMjtcbiAgY29uc3QgYXBhdGh5UGVuYWx0eSA9IHN0YXRlLmFwYXRoeVR1cm5zID49IDggPyAwLjAxNSA6IDA7XG4gIHN0YXRlLnByb2plY3RlZFdhcm1pbmcgPVxuICAgIE1hdGgucm91bmQoXG4gICAgICBNYXRoLm1heChcbiAgICAgICAgMS41NSxcbiAgICAgICAgTWF0aC5taW4oXG4gICAgICAgICAgMy44NSxcbiAgICAgICAgICBzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nICtcbiAgICAgICAgICAgICh0YXJnZXRXYXJtaW5nIC0gc3RhdGUucHJvamVjdGVkV2FybWluZykgKiBpbmVydGlhICtcbiAgICAgICAgICAgIGFwYXRoeVBlbmFsdHksXG4gICAgICAgICksXG4gICAgICApICogMTAwLFxuICAgICkgLyAxMDA7XG5cbiAgLy8gUXVhcnRlcmx5IGJ1ZGdldCBpbmNvbWUgc2NhbGVzIHdpdGggR29vZHdpbGwgKyBDbGVhbiBFY29ub215IGRpdmlkZW5kXG4gIGNvbnN0IHBhcml0eURpdmlkZW5kID0gc3RhdGUucGFyaXR5UmVhY2hlZCA/IDMuNSA6IDA7XG4gIGNvbnN0IHF1YXJ0ZXJseUluY29tZSA9XG4gICAgTWF0aC5yb3VuZCgoOC41ICsgc3RhdGUuZ29vZHdpbGwgKiAwLjA4ICsgcGFyaXR5RGl2aWRlbmQpICogMTApIC8gMTA7XG4gIHN0YXRlLmFubnVhbEluY29tZSA9IE1hdGgucm91bmQocXVhcnRlcmx5SW5jb21lICogNCk7XG4gIHN0YXRlLmJ1ZGdldCA9IE1hdGgucm91bmQoKHN0YXRlLmJ1ZGdldCArIHF1YXJ0ZXJseUluY29tZSkgKiAxMCkgLyAxMDtcblxuICAvLyBDaGVjayBtaWxlc3RvbmVzXG4gIGNvbnN0IG1pbGVzdG9uZUNoZWNrczogUmVjb3JkPHN0cmluZywgYm9vbGVhbj4gPSB7XG4gICAgZ3JpZF9wYXJpdHk6IHN0YXRlLnBhcml0eVJlYWNoZWQsXG4gICAgc3VwZXJncmlkOlxuICAgICAgc3RhdGUudHJhbnNtaXNzaW9uQ2FwR1cgPj0gMTgwICYmXG4gICAgICAhc3RhdGUuYWN0aXZlRXZlbnRzLnNvbWUoKGUpID0+IGUuaWQgPT09ICdncmlkX2JvdHRsZW5lY2snKSxcbiAgICBjbGVhbl9tYWpvcml0eTogc3RhdGUuY2xlYW5TaGFyZVBjdCA+PSA1MCxcbiAgICBiZWxvd18yNTogc3RhdGUucHJvamVjdGVkV2FybWluZyA8PSAyLjUsXG4gICAgdGFyZ2V0XzE4OiBzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nIDw9IDEuODUsXG4gIH07XG5cbiAgZm9yIChjb25zdCBtIG9mIE1JTEVTVE9ORVMpIHtcbiAgICBpZiAoIXN0YXRlLm1pbGVzdG9uZXNSZWFjaGVkLmluY2x1ZGVzKG0uaWQpICYmIG1pbGVzdG9uZUNoZWNrc1ttLmlkXSkge1xuICAgICAgc3RhdGUubWlsZXN0b25lc1JlYWNoZWQucHVzaChtLmlkKTtcbiAgICAgIHN0YXRlLmJ1ZGdldCA9IE1hdGgucm91bmQoKHN0YXRlLmJ1ZGdldCArIG0uYm9udXNCdWRnZXQpICogMTApIC8gMTA7XG4gICAgICBzdGF0ZS5nb29kd2lsbCA9IE1hdGgubWluKDEwMCwgc3RhdGUuZ29vZHdpbGwgKyBtLmJvbnVzR29vZHdpbGwpO1xuICAgICAgbmV3TWlsZXN0b25lcy5wdXNoKG0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIFVwZGF0ZSBsaXZlcyBpbmRpY2F0b3IgKDMgaGVhcnRzIG1hcHBlZCB0byBnb29kd2lsbCBoZWFsdGgpXG4gIHN0YXRlLmxpdmVzID0gc3RhdGUuZ29vZHdpbGwgPiA1NSA/IDMgOiBzdGF0ZS5nb29kd2lsbCA+IDI1ID8gMiA6IHN0YXRlLmdvb2R3aWxsID4gMCA/IDEgOiAwO1xuXG4gIC8vIFJlY29tcHV0ZSBmaW5hbCBzY29yZSBhZnRlciBtaWxlc3RvbmVzXG4gIHJlY29tcHV0ZURlcml2ZWRNZXRyaWNzKHN0YXRlKTtcblxuICAvLyBSZWNvcmQgaGlzdG9yeSBwb2ludFxuICBzdGF0ZS5oaXN0b3J5LnB1c2goe1xuICAgIHR1cm46IHN0YXRlLnR1cm4sXG4gICAgeWVhckxhYmVsOiBgJHtzdGF0ZS55ZWFyfWAsXG4gICAgd2FybWluZzogc3RhdGUucHJvamVjdGVkV2FybWluZyxcbiAgICBjbGVhbkNvc3Q6IHN0YXRlLmNsZWFuQ29zdFBlck1XaCxcbiAgICBmb3NzaWxDb3N0OiBzdGF0ZS5mb3NzaWxDb3N0UGVyTVdoLFxuICAgIGNsZWFuU2hhcmU6IHN0YXRlLmNsZWFuU2hhcmVQY3QsXG4gICAgZW1pc3Npb25zR3Q6IHN0YXRlLmVtaXNzaW9uc0d0LFxuICAgIGNsZWFuU3VwcGx5R1c6IHN0YXRlLmRlbGl2ZXJlZENsZWFuR1csXG4gICAgZGVtYW5kR1c6IHN0YXRlLmRlbWFuZEdXLFxuICAgIHRyYW5zbWlzc2lvbkNhcEdXOiBzdGF0ZS50cmFuc21pc3Npb25DYXBHVyxcbiAgfSk7XG5cbiAgLy8gQ2hlY2sgZW5kLW9mLWdhbWUgY29uZGl0aW9uc1xuICBsZXQgZ2FtZUVuZGVkID0gZmFsc2U7XG4gIGlmIChzdGF0ZS5nb29kd2lsbCA8PSAwKSB7XG4gICAgc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBzdGF0ZS5vdXRjb21lID0gJ3N0YWxsZWQnO1xuICAgIHN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgZ2FtZUVuZGVkID0gdHJ1ZTtcbiAgfSBlbHNlIGlmIChzdGF0ZS50dXJuID49IHN0YXRlLm1heFR1cm5zKSB7XG4gICAgc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBzdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICAgIGlmIChzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nIDw9IDEuODUpIHtcbiAgICAgIHN0YXRlLm91dGNvbWUgPSAndmljdG9yeSc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nIDw9IDIuNCkge1xuICAgICAgc3RhdGUub3V0Y29tZSA9ICdwYXJ0aWFsJztcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhdGUub3V0Y29tZSA9ICdzdGFsbGVkJztcbiAgICB9XG4gICAgZ2FtZUVuZGVkID0gdHJ1ZTtcbiAgfVxuXG4gIGlmIChnYW1lRW5kZWQpIHtcbiAgICBpZiAoc3RhdGUucHJvamVjdGVkV2FybWluZyA8IHN0YXRlLmJlc3RXYXJtaW5nKSB7XG4gICAgICBzdGF0ZS5iZXN0V2FybWluZyA9IHN0YXRlLnByb2plY3RlZFdhcm1pbmc7XG4gICAgfVxuICAgIGlmIChzdGF0ZS5zY29yZSA+IHN0YXRlLmJlc3RTY29yZSkge1xuICAgICAgc3RhdGUuYmVzdFNjb3JlID0gc3RhdGUuc2NvcmU7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHsgbmV3TWlsZXN0b25lcywgbmV3VG9waWNzLCBuZXdXYXJuaW5ncywgZ2FtZUVuZGVkIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7XG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIEVYUExBTkFUSU9OX1RPUElDUyxcbiAgTEVWRVJfT1JERVIsXG4gIExFVkVSUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyByZW5kZXJDaGFydHMsIFdvcmxkUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7XG4gIGFkdmFuY2VRdWFydGVyLFxuICBhcHBseUludmVzdG1lbnQsXG4gIGNhbkludmVzdCxcbiAgY3JlYXRlSW5pdGlhbFN0YXRlLFxuICBnZXRMZXZlckNvc3QsXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7XG4gIENlbGVicmF0aW9uU3RhdGUsXG4gIExldmVySWQsXG4gIE1hc2NvdElkLFxuICBTaW1TdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTYXZlZFJlY29yZHMge1xuICBiZXN0V2FybWluZzogbnVtYmVyO1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbn1cblxuY29uc3QgREVGQVVMVF9SRUNPUkRTOiBTYXZlZFJlY29yZHMgPSB7XG4gIGJlc3RXYXJtaW5nOiAzLjUsXG4gIGJlc3RTY29yZTogMCxcbn07XG5cbmNvbnN0IE1BU0NPVF9JTUc6IFJlY29yZDxNYXNjb3RJZCwgc3RyaW5nPiA9IHtcbiAgZm94OiAnYXNzZXRzL3Nwcml0ZXMvbWFzY290X2ZveC5wbmcnLFxuICBvd2w6ICdhc3NldHMvc3ByaXRlcy9tYXNjb3Rfb3dsLnBuZycsXG4gIGJlYXZlcjogJ2Fzc2V0cy9zcHJpdGVzL21hc2NvdF9iZWF2ZXIucG5nJyxcbn07XG5cbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzQsXG4gIHNmeFZvbHVtZTogMC42LFxuICBtdXRlU3RvcmFnZUtleTogJ2JlbmRfd2FybWluZ19jdXJ2ZV9tdXRlZCcsXG59KTtcblxubGV0IGF1ZGlvTG9hZGVkID0gZmFsc2U7XG5sZXQgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG5hc3luYyBmdW5jdGlvbiBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBpZiAoIWF1ZGlvTG9hZGVkKSB7XG4gICAgYXVkaW9Mb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IGF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9vcHRpbWlzdGljLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGludmVzdDogJ2Fzc2V0cy9hdWRpby9zZnhfaW52ZXN0LndhdicsXG4gICAgICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vc2Z4X21pbGVzdG9uZS53YXYnLFxuICAgICAgd2FybmluZzogJ2Fzc2V0cy9hdWRpby9zZnhfd2FybmluZy53YXYnLFxuICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICAgIH0pO1xuICB9XG4gIGlmICghYmdtU3RhcnRlZCkge1xuICAgIGJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgfVxuICB1cGRhdGVNdXRlSWNvbigpO1xufVxuXG4vLyBET00gUmVmZXJlbmNlc1xuY29uc3Qgd29ybGRDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ybGQtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5jb25zdCB3b3JsZEN0eCA9IHdvcmxkQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuY29uc3QgY2hhcnRXYXJtaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXJ0LXdhcm1pbmcnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbmNvbnN0IGNoYXJ0Q29zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFydC1jb3N0JykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5jb25zdCBjaGFydE1peCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFydC1taXgnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcblxuY29uc3QgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG5jb25zdCBodWRTaGVsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hlbGwnKSE7XG5jb25zdCBidG5TdGFydEdhbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0blN0YXJ0UXVpY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXF1aWNrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbmNvbnN0IGh1ZERhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRhdGUnKSE7XG5jb25zdCBidG5QbGF5UGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0blN0ZXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0ZXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0blNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgcGlsbFdhcm1pbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlsbC13YXJtaW5nJykhO1xuY29uc3QgaHVkV2FybWluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2FybWluZycpITtcbmNvbnN0IGh1ZEJ1ZGdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYnVkZ2V0JykhO1xuY29uc3QgaHVkR29vZHdpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdvb2R3aWxsJykhO1xuY29uc3QgaHVkQ29zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29zdCcpITtcbmNvbnN0IGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBldmVudFN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LXN0cmlwJykhO1xuY29uc3QgdmFsbGV5TGVmdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbGxleS1sZWZ0LWJhZGdlJykhO1xuY29uc3QgdmFsbGV5UmlnaHRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWxsZXktcmlnaHQtYmFkZ2UnKSE7XG5jb25zdCBjaGFydFdhcm1pbmdQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXJ0LXdhcm1pbmctcGlsbCcpITtcbmNvbnN0IGNoYXJ0Q29zdFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hhcnQtY29zdC1waWxsJykhO1xuY29uc3QgY2hhcnRNaXhQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXJ0LW1peC1waWxsJykhO1xuY29uc3QgbGV2ZXJEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVyLWRvY2snKSE7XG5cbmNvbnN0IG1pbGVzdG9uZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaWxlc3RvbmUtYmFubmVyJykhO1xuY29uc3QgbWlsZXN0b25lVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlsZXN0b25lLXRpdGxlJykhO1xuY29uc3QgbWlsZXN0b25lU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pbGVzdG9uZS1zdWInKSE7XG5cbmNvbnN0IHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbmNvbnN0IHR1dE1hc2NvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbWFzY290JykgYXMgSFRNTEltYWdlRWxlbWVudDtcbmNvbnN0IHR1dFN0ZXBLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAta2lja2VyJykhO1xuY29uc3QgdHV0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRpdGxlJykhO1xuY29uc3QgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbmNvbnN0IGJ0blR1dFNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5jb25zdCBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBleHBsYWluTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhwbGFpbi1tb2RhbCcpITtcbmNvbnN0IGV4cE1hc2NvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleHAtbWFzY290JykgYXMgSFRNTEltYWdlRWxlbWVudDtcbmNvbnN0IGV4cENhdGVnb3J5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4cC1jYXRlZ29yeScpITtcbmNvbnN0IGV4cFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4cC10aXRsZScpITtcbmNvbnN0IGV4cFBsYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4cC1wbGFpbicpITtcbmNvbnN0IGV4cEhvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleHAtaG93JykhO1xuY29uc3QgZXhwUmVhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleHAtcmVhbCcpITtcbmNvbnN0IGV4cFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleHAtdGlwJykhO1xuY29uc3QgYnRuRXhwT2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWV4cC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuY29uc3QgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG5jb25zdCBidG5HbG9zc2FyeUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBnYW1lb3Zlck1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW1vZGFsJykhO1xuY29uc3QgZ29NYXNjb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tbWFzY290JykgYXMgSFRNTEltYWdlRWxlbWVudDtcbmNvbnN0IGdvS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWtpY2tlcicpITtcbmNvbnN0IGdvVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tdGl0bGUnKSE7XG5jb25zdCBnb1N1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc3VtbWFyeScpITtcbmNvbnN0IGdvV2FybWluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby13YXJtaW5nJykhO1xuY29uc3QgZ29Db3N0ZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1jb3N0ZHJvcCcpITtcbmNvbnN0IGdvQ2xlYW5zaGFyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1jbGVhbnNoYXJlJykhO1xuY29uc3QgZ29TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zY29yZScpITtcbmNvbnN0IGdvQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1iZXN0JykhO1xuY29uc3QgYnRuUGxheUFnYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbi8vIEFwcCBTdGF0ZVxuY29uc3QgcmVuZGVyZXIgPSBuZXcgV29ybGRSZW5kZXJlcigpO1xubGV0IHN0YXRlOiBTaW1TdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xubGV0IHR1dG9yaWFsSW5kZXggPSAtMTsgLy8gLTEgbWVhbnMgaW5hY3RpdmVcbmxldCBleHBsYWluUXVldWU6IHN0cmluZ1tdID0gW107XG5sZXQgd2FzUnVubmluZ0JlZm9yZU1vZGFsID0gZmFsc2U7XG5sZXQgY2VsZWJyYXRpb246IENlbGVicmF0aW9uU3RhdGUgfCBudWxsID0gbnVsbDtcbmxldCBxdWFydGVyQWNjdW1TZWMgPSAwO1xubGV0IGxhc3RUaW1lc3RhbXAgPSAwO1xuXG5mdW5jdGlvbiB1cGRhdGVNdXRlSWNvbigpOiB2b2lkIHtcbiAgYnRuTXV0ZS50ZXh0Q29udGVudCA9IGF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG59XG5cbmZ1bmN0aW9uIHJlc2l6ZVdvcmxkQ2FudmFzKCk6IHZvaWQge1xuICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgY29uc3QgdyA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgY29uc3QgaCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gIHdvcmxkQ2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh3ICogZHByKTtcbiAgd29ybGRDYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChoICogZHByKTtcbiAgd29ybGRDdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgcmVuZGVyQ2hhcnRzKGNoYXJ0V2FybWluZywgY2hhcnRDb3N0LCBjaGFydE1peCwgc3RhdGUpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGJ1aWxkTGV2ZXJEb2NrKCk6IHZvaWQge1xuICBsZXZlckRvY2suaW5uZXJIVE1MID0gJyc7XG4gIExFVkVSX09SREVSLmZvckVhY2goKGlkLCBpZHgpID0+IHtcbiAgICBjb25zdCBjZmcgPSBMRVZFUlNbaWRdO1xuICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBjYXJkLmNsYXNzTmFtZSA9ICdsZXZlci1jYXJkJztcbiAgICBjYXJkLmlkID0gYGxldmVyLSR7aWR9YDtcbiAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJsZXZlci10b3BcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZXItbmFtZVwiPiR7Y2ZnLmljb259ICR7Y2ZnLm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxldmVyLXN1YlwiPiR7Y2ZnLnN1YnRpdGxlfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJsZXZlci1sdmxcIiBpZD1cImx2bC0ke2lkfVwiPkx2IDAvJHtjZmcubWF4TGV2ZWx9PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibGV2ZXItYmFyLXRyYWNrXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZXZlci1iYXItZmlsbFwiIGlkPVwiYmFyLSR7aWR9XCIgc3R5bGU9XCJ3aWR0aDowJVwiPjwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8YnV0dG9uIGNsYXNzPVwibGV2ZXItYnRuXCIgaWQ9XCJidG4taW52ZXN0LSR7aWR9XCIgdHlwZT1cImJ1dHRvblwiIGRhdGEtbGV2ZXI9XCIke2lkfVwiPlxuICAgICAgICA8c3Bhbj5bJHtpZHggKyAxfV0gSW52ZXN0PC9zcGFuPlxuICAgICAgICA8c3BhbiBpZD1cImNvc3QtJHtpZH1cIj4kJHtjZmcuYmFzZUNvc3R9Qjwvc3Bhbj5cbiAgICAgIDwvYnV0dG9uPlxuICAgIGA7XG4gICAgbGV2ZXJEb2NrLmFwcGVuZENoaWxkKGNhcmQpO1xuXG4gICAgY29uc3QgYnRuID0gY2FyZC5xdWVyeVNlbGVjdG9yKCdidXR0b24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGVuc3VyZUF1ZGlvU3RhcnRlZCgpO1xuICAgICAgaGFuZGxlSW52ZXN0KGlkKTtcbiAgICB9KTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGJ1aWxkR2xvc3NhcnlDb250ZW50KCk6IHZvaWQge1xuICBnbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gIE9iamVjdC52YWx1ZXMoRVhQTEFOQVRJT05fVE9QSUNTKS5mb3JFYWNoKCh0b3BpYykgPT4ge1xuICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGRpdi5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgIDxoND4ke3RvcGljLnRpdGxlfSA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMXB4O2NvbG9yOiMwMjg0Yzc7XCI+KCR7dG9waWMuY2F0ZWdvcnl9KTwvc3Bhbj48L2g0PlxuICAgICAgPHA+PHN0cm9uZz5QbGFpbiBtZWFuaW5nOjwvc3Ryb25nPiAke3RvcGljLnBsYWluU3VtbWFyeX08L3A+XG4gICAgICA8cCBzdHlsZT1cIm1hcmdpbi10b3A6NHB4O1wiPjxzdHJvbmc+UmVhbCB3b3JsZDo8L3N0cm9uZz4gJHt0b3BpYy5yZWFsV29ybGRGYWN0fTwvcD5cbiAgICBgO1xuICAgIGdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gc3luY0hVRCgpOiB2b2lkIHtcbiAgaHVkRGF0ZS50ZXh0Q29udGVudCA9IGAke3N0YXRlLnllYXJ9IFEke3N0YXRlLnF1YXJ0ZXJ9YDtcbiAgaHVkV2FybWluZy50ZXh0Q29udGVudCA9IGArJHtzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nLnRvRml4ZWQoMil9XHUwMEIwQ2A7XG4gIGh1ZEJ1ZGdldC50ZXh0Q29udGVudCA9IGAkJHtNYXRoLmZsb29yKHN0YXRlLmJ1ZGdldCl9QmA7XG4gIGh1ZEdvb2R3aWxsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5nb29kd2lsbCl9JWA7XG4gIGh1ZENvc3QudGV4dENvbnRlbnQgPSBgJCR7TWF0aC5yb3VuZChzdGF0ZS5jbGVhbkNvc3RQZXJNV2gpfS9NV2hgO1xuXG4gIHBpbGxXYXJtaW5nLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm1pbmctZ29vZCcsIHN0YXRlLnByb2plY3RlZFdhcm1pbmcgPD0gMi4xKTtcbiAgcGlsbFdhcm1pbmcuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybWluZy1oaWdoJywgc3RhdGUucHJvamVjdGVkV2FybWluZyA+IDIuMSk7XG5cbiAgYnRuUGxheVBhdXNlLnRleHRDb250ZW50ID0gc3RhdGUucGF1c2VkID8gJ1x1MjVCNiBQbGF5JyA6ICdcdTIzRjggUGF1c2UnO1xuICBidG5QbGF5UGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIXN0YXRlLnBhdXNlZCk7XG4gIGJ0blNwZWVkLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc3BlZWR9XHUwMEQ3YDtcblxuICB2YWxsZXlMZWZ0QmFkZ2UudGV4dENvbnRlbnQgPSBgQ2xlYW4gR3JpZDogJHtzdGF0ZS5jbGVhblNoYXJlUGN0fSUgXHUwMEI3ICR7c3RhdGUuZW1pc3Npb25zR3QudG9GaXhlZCgxKX0gR3QgQ09cdTIwODIveXJgO1xuICB2YWxsZXlSaWdodEJhZGdlLnRleHRDb250ZW50ID0gc3RhdGUucHJvamVjdGVkV2FybWluZyA8PSAxLjg1XG4gICAgPyAnXHVEODNDXHVERjg5IFRhcmdldCBSZWFjaGVkISAoXHUyMjY0ICsxLjhcdTAwQjBDKSdcbiAgICA6IGBHb2FsOiBcdTIyNjQgKzEuODBcdTAwQjBDIFx1MDBCNyBTY29yZSAke3N0YXRlLnNjb3JlfWA7XG5cbiAgY2hhcnRXYXJtaW5nUGlsbC50ZXh0Q29udGVudCA9XG4gICAgc3RhdGUucHJvamVjdGVkV2FybWluZyA8PSAxLjg1XG4gICAgICA/ICdUYXJnZXQgQmVudCEnXG4gICAgICA6IGArJHtzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nLnRvRml4ZWQoMil9XHUwMEIwQ2A7XG4gIGNoYXJ0Q29zdFBpbGwudGV4dENvbnRlbnQgPSBzdGF0ZS5wYXJpdHlSZWFjaGVkXG4gICAgPyBgLSR7c3RhdGUuY29zdERyb3BQY3R9JSBcdTAwQjcgUGFyaXR5IWBcbiAgICA6IGAtJHtzdGF0ZS5jb3N0RHJvcFBjdH0lIGRyb3BgO1xuICBjaGFydE1peFBpbGwudGV4dENvbnRlbnQgPSBgQ2FwOiAke3N0YXRlLnRyYW5zbWlzc2lvbkNhcEdXfSBHVyBcdTAwQjcgRGVtOiAke3N0YXRlLmRlbWFuZEdXfSBHV2A7XG5cbiAgLy8gVXBkYXRlIGxldmVyc1xuICBMRVZFUl9PUkRFUi5mb3JFYWNoKChpZCkgPT4ge1xuICAgIGNvbnN0IGNmZyA9IExFVkVSU1tpZF07XG4gICAgY29uc3QgbHZsID0gc3RhdGUubGV2ZXJzW2lkXTtcbiAgICBjb25zdCBjb3N0ID0gZ2V0TGV2ZXJDb3N0KHN0YXRlLCBpZCk7XG4gICAgY29uc3QgbHZsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgbHZsLSR7aWR9YCk7XG4gICAgY29uc3QgYmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgYmFyLSR7aWR9YCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGNvbnN0IGNvc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBjb3N0LSR7aWR9YCk7XG4gICAgY29uc3QgYnRuRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgYnRuLWludmVzdC0ke2lkfWApIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcblxuICAgIGlmIChsdmxFbCkgbHZsRWwudGV4dENvbnRlbnQgPSBgTHYgJHtsdmx9LyR7Y2ZnLm1heExldmVsfWA7XG4gICAgaWYgKGJhckVsKSBiYXJFbC5zdHlsZS53aWR0aCA9IGAkeyhsdmwgLyBjZmcubWF4TGV2ZWwpICogMTAwfSVgO1xuICAgIGlmIChjb3N0RWwpIHtcbiAgICAgIGNvc3RFbC50ZXh0Q29udGVudCA9IGx2bCA+PSBjZmcubWF4TGV2ZWwgPyAnTUFYJyA6IGAkJHtjb3N0fUJgO1xuICAgIH1cbiAgICBpZiAoYnRuRWwpIHtcbiAgICAgIGJ0bkVsLmRpc2FibGVkID0gIWNhbkludmVzdChzdGF0ZSwgaWQpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gVXBkYXRlIGFjdGl2ZSBldmVudCBzdHJpcFxuICBldmVudFN0cmlwLmlubmVySFRNTCA9ICcnO1xuICBzdGF0ZS5hY3RpdmVFdmVudHMuZm9yRWFjaCgoZXYpID0+IHtcbiAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgY2hpcC50eXBlID0gJ2J1dHRvbic7XG4gICAgY2hpcC5jbGFzc05hbWUgPSBgZXZlbnQtY2hpcCAke2V2LnNldmVyaXR5fWA7XG4gICAgY2hpcC50ZXh0Q29udGVudCA9IGBcdTI2QTAgJHtldi50aXRsZX06ICR7ZXYuYmFkZ2V9IChJbmZvKWA7XG4gICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBvcGVuRXhwbGFuYXRpb25Ub3BpYyhldi5pZCk7XG4gICAgfSk7XG4gICAgZXZlbnRTdHJpcC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgfSk7XG5cbiAgcmVuZGVyQ2hhcnRzKGNoYXJ0V2FybWluZywgY2hhcnRDb3N0LCBjaGFydE1peCwgc3RhdGUpO1xufVxuXG5mdW5jdGlvbiBoYW5kbGVJbnZlc3QoaWQ6IExldmVySWQpOiBib29sZWFuIHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHJlcyA9IGFwcGx5SW52ZXN0bWVudChzdGF0ZSwgaWQpO1xuICBpZiAoIXJlcy5vaykgcmV0dXJuIGZhbHNlO1xuXG4gIGF1ZGlvLnBsYXlTZngoJ2ludmVzdCcpO1xuXG4gIC8vIElmIHBsYXllciBpcyBvbiBUdXRvcmlhbCBTdGVwIDQgKFwiTWFrZSBZb3VyIEZpcnN0IEludmVzdG1lbnQhXCIpLCBjb21wbGV0ZSB0dXRvcmlhbCFcbiAgaWYgKHR1dG9yaWFsSW5kZXggPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICBjbG9zZVR1dG9yaWFsKHRydWUpO1xuICB9IGVsc2UgaWYgKHJlcy50b3BpY1RvRXhwbGFpbikge1xuICAgIHF1ZXVlRXhwbGFuYXRpb24ocmVzLnRvcGljVG9FeHBsYWluKTtcbiAgfVxuXG4gIHN5bmNIVUQoKTtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmZ1bmN0aW9uIHRyaWdnZXJRdWFydGVyU3RlcCgpOiB2b2lkIHtcbiAgY29uc3QgcmVzID0gYWR2YW5jZVF1YXJ0ZXIoc3RhdGUpO1xuICBhdWRpby5wbGF5U2Z4KCd0aWNrJywgeyB2b2x1bWU6IDAuMzUgfSk7XG5cbiAgaWYgKHJlcy5uZXdXYXJuaW5ncy5sZW5ndGggPiAwKSB7XG4gICAgYXVkaW8ucGxheVNmeCgnd2FybmluZycpO1xuICB9XG5cbiAgaWYgKHJlcy5uZXdNaWxlc3RvbmVzLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBtID0gcmVzLm5ld01pbGVzdG9uZXNbMF07XG4gICAgY2VsZWJyYXRpb24gPSB7IG1pbGVzdG9uZTogbSwgdGltZXI6IDQuNSwgZHVyYXRpb246IDQuNSB9O1xuICAgIG1pbGVzdG9uZVRpdGxlLnRleHRDb250ZW50ID0gYFx1RDgzQ1x1REY4OSAke20udGl0bGV9YDtcbiAgICBtaWxlc3RvbmVTdWIudGV4dENvbnRlbnQgPSBgJHttLm1hc2NvdE5hbWV9OiAke20uc3VidGl0bGV9ICgrJCR7bS5ib251c0J1ZGdldH1CKWA7XG4gICAgbWlsZXN0b25lQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHJlbmRlcmVyLnNwYXduQ2VsZWJyYXRpb25CdXJzdCh3aW5kb3cuaW5uZXJXaWR0aCwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICBhdWRpby5wbGF5U2Z4KCdtaWxlc3RvbmUnKTtcbiAgfVxuXG4gIGZvciAoY29uc3QgdG9waWNJZCBvZiByZXMubmV3VG9waWNzKSB7XG4gICAgcXVldWVFeHBsYW5hdGlvbih0b3BpY0lkKTtcbiAgfVxuXG4gIGlmIChyZXMuZ2FtZUVuZGVkKSB7XG4gICAgc2hvd0dhbWVPdmVyKCk7XG4gICAgdm9pZCBwZXJzaXN0UmVjb3JkcygpO1xuICB9XG5cbiAgc3luY0hVRCgpO1xufVxuXG5mdW5jdGlvbiBxdWV1ZUV4cGxhbmF0aW9uKHRvcGljSWQ6IHN0cmluZyk6IHZvaWQge1xuICBpZiAoIUVYUExBTkFUSU9OX1RPUElDU1t0b3BpY0lkXSkgcmV0dXJuO1xuICBpZiAodHV0b3JpYWxJbmRleCA+PSAwKSByZXR1cm47IC8vIERvbid0IHN0YWNrIG92ZXIgYWN0aXZlIHR1dG9yaWFsXG4gIGlmICghZXhwbGFpblF1ZXVlLmluY2x1ZGVzKHRvcGljSWQpKSB7XG4gICAgZXhwbGFpblF1ZXVlLnB1c2godG9waWNJZCk7XG4gIH1cbiAgaWYgKGV4cGxhaW5Nb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgc2hvd05leHRFeHBsYW5hdGlvbigpO1xuICB9XG59XG5cbmZ1bmN0aW9uIG9wZW5FeHBsYW5hdGlvblRvcGljKHRvcGljSWQ6IHN0cmluZyk6IHZvaWQge1xuICBpZiAoIUVYUExBTkFUSU9OX1RPUElDU1t0b3BpY0lkXSkgcmV0dXJuO1xuICBleHBsYWluUXVldWUudW5zaGlmdCh0b3BpY0lkKTtcbiAgc2hvd05leHRFeHBsYW5hdGlvbigpO1xufVxuXG5mdW5jdGlvbiBzaG93TmV4dEV4cGxhbmF0aW9uKCk6IHZvaWQge1xuICBjb25zdCBuZXh0SWQgPSBleHBsYWluUXVldWUuc2hpZnQoKTtcbiAgaWYgKCFuZXh0SWQpIHtcbiAgICBleHBsYWluTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHdhc1J1bm5pbmdCZWZvcmVNb2RhbCAmJiBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgfVxuICAgIHN5bmNIVUQoKTtcbiAgICByZXR1cm47XG4gIH1cblxuICBjb25zdCB0b3BpYyA9IEVYUExBTkFUSU9OX1RPUElDU1tuZXh0SWRdO1xuICBpZiAoIXRvcGljKSByZXR1cm47XG5cbiAgaWYgKGV4cGxhaW5Nb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgd2FzUnVubmluZ0JlZm9yZU1vZGFsID0gIXN0YXRlLnBhdXNlZDtcbiAgICBzdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgZXhwTWFzY290LnNyYyA9IE1BU0NPVF9JTUdbdG9waWMubWFzY290XTtcbiAgZXhwQ2F0ZWdvcnkudGV4dENvbnRlbnQgPSB0b3BpYy5jYXRlZ29yeTtcbiAgZXhwVGl0bGUudGV4dENvbnRlbnQgPSB0b3BpYy50aXRsZTtcbiAgZXhwUGxhaW4udGV4dENvbnRlbnQgPSB0b3BpYy5wbGFpblN1bW1hcnk7XG4gIGV4cEhvdy5pbm5lckhUTUwgPSBgPHN0cm9uZz5Ib3cgaXQgd29ya3M6PC9zdHJvbmc+ICR7dG9waWMuaG93SXRXb3Jrc31gO1xuICBleHBSZWFsLmlubmVySFRNTCA9IGA8c3Ryb25nPlJlYWwtd29ybGQgY29ubmVjdGlvbjo8L3N0cm9uZz4gJHt0b3BpYy5yZWFsV29ybGRGYWN0fWA7XG4gIGV4cFRpcC50ZXh0Q29udGVudCA9IGBcdUQ4M0RcdURDQTEgU3RyYXRlZ2lzdCBUaXA6ICR7dG9waWMuYWN0aW9uVGlwfWA7XG4gIGV4cGxhaW5Nb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgc3luY0hVRCgpO1xufVxuXG5mdW5jdGlvbiBzaG93VHV0b3JpYWxTdGVwKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgdHV0b3JpYWxJbmRleCA9IGluZGV4O1xuICBjbGVhckhpZ2hsaWdodHMoKTtcbiAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICBjbG9zZVR1dG9yaWFsKHRydWUpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tpbmRleF07XG4gIHR1dE1hc2NvdC5zcmMgPSBNQVNDT1RfSU1HW3N0ZXAubWFzY290XTtcbiAgdHV0U3RlcEtpY2tlci50ZXh0Q29udGVudCA9IGBUdXRvcmlhbCBcdTAwQjcgU3RlcCAke2luZGV4ICsgMX0vJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgdHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICB0dXRCb2R5LnRleHRDb250ZW50ID0gYCR7c3RlcC5ib2R5fSBcdUQ4M0RcdURDQTEgJHtzdGVwLnRpcH1gO1xuXG4gIGJ0blR1dE5leHQudGV4dENvbnRlbnQgPVxuICAgIHN0ZXAucmVxdWlyZUFjdGlvbiA9PT0gJ2ludmVzdCcgPyAnU3RhcnQgUGxheWluZyBcdTIxOTInIDogJ05leHQgXHUyMTkyJztcblxuICBpZiAoc3RlcC5oaWdobGlnaHRTZWxlY3Rvcikge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcihzdGVwLmhpZ2hsaWdodFNlbGVjdG9yKTtcbiAgICBpZiAoZWwpIGVsLmNsYXNzTGlzdC5hZGQoJ2hpZ2hsaWdodGVkJyk7XG4gIH1cblxuICB0dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgc3luY0hVRCgpO1xufVxuXG5mdW5jdGlvbiBjbGVhckhpZ2hsaWdodHMoKTogdm9pZCB7XG4gIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5oaWdobGlnaHRlZCcpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlnaGxpZ2h0ZWQnKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGNsb3NlVHV0b3JpYWwoYXV0b1BsYXk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdHV0b3JpYWxJbmRleCA9IC0xO1xuICBjbGVhckhpZ2hsaWdodHMoKTtcbiAgdHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIGlmIChhdXRvUGxheSAmJiBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgIHN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICB9XG4gIHN5bmNIVUQoKTtcbn1cblxuZnVuY3Rpb24gc2hvd0dhbWVPdmVyKCk6IHZvaWQge1xuICBleHBsYWluTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIHR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICBnbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gIGlmIChzdGF0ZS5vdXRjb21lID09PSAndmljdG9yeScpIHtcbiAgICBnb01hc2NvdC5zcmMgPSBNQVNDT1RfSU1HLmZveDtcbiAgICBnb0tpY2tlci50ZXh0Q29udGVudCA9ICcyMDUwIENMSU1BVEUgUkVQT1JUIENBUkQgXHUwMEI3IEdSQURFIEErJztcbiAgICBnb1RpdGxlLnRleHRDb250ZW50ID0gJ1lvdSBCZW50IHRoZSBXYXJtaW5nIEN1cnZlISc7XG4gICAgZ29TdW1tYXJ5LnRleHRDb250ZW50ID1cbiAgICAgICdPdXRzdGFuZGluZyBzdHJhdGVneSEgQnkgaW52ZXN0aW5nIGVhcmx5IGluIGNsZWFuLXRlY2ggbGVhcm5pbmcgY3VydmVzLCBzbWFydCBncmlkcywgaGVhdCBwdW1wcywgYW5kIGdyZWVuIGluZHVzdHJ5LCB5b3UgcHJvdmVkIHRoYXQgcHJhZ21hdGljIHN5c3RlbWljIGFjdGlvbiBiZWF0cyBmYXRhbGlzbS4nO1xuICAgIGF1ZGlvLnBsYXlTZngoJ3ZpY3RvcnknKTtcbiAgICByZW5kZXJlci5zcGF3bkNlbGVicmF0aW9uQnVyc3Qod2luZG93LmlubmVyV2lkdGgsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gIH0gZWxzZSBpZiAoc3RhdGUub3V0Y29tZSA9PT0gJ3BhcnRpYWwnKSB7XG4gICAgZ29NYXNjb3Quc3JjID0gTUFTQ09UX0lNRy5vd2w7XG4gICAgZ29LaWNrZXIudGV4dENvbnRlbnQgPSAnMjA1MCBDTElNQVRFIFJFUE9SVCBDQVJEIFx1MDBCNyBHUkFERSBCJztcbiAgICBnb1RpdGxlLnRleHRDb250ZW50ID0gJ1N0cm9uZyBQcm9ncmVzc1x1MjAxNEFsbW9zdCBhdCArMS44XHUwMEIwQyEnO1xuICAgIGdvU3VtbWFyeS50ZXh0Q29udGVudCA9XG4gICAgICAnWW91IGN1dCB3YXJtaW5nIHNpZ25pZmljYW50bHkgZnJvbSArMy41XHUwMEIwQyEgVHJ5IHB1c2hpbmcgUiZEIFN1YnNpZGllcyBldmVuIGVhcmxpZXIgdG8gaGl0IEdyaWQgUGFyaXR5IGZhc3RlciBhbmQgcGFpciBpdCB3aXRoIEdyZWVuIEluZHVzdHJ5IHRvIHJlYWNoICsxLjhcdTAwQjBDLic7XG4gICAgYXVkaW8ucGxheVNmeCgnbWlsZXN0b25lJyk7XG4gIH0gZWxzZSB7XG4gICAgZ29NYXNjb3Quc3JjID0gTUFTQ09UX0lNRy5iZWF2ZXI7XG4gICAgZ29LaWNrZXIudGV4dENvbnRlbnQgPSAnMjA1MCBDTElNQVRFIFJFUE9SVCBDQVJEIFx1MDBCNyBUUlkgQUdBSU4nO1xuICAgIGdvVGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgc3RhdGUuZ29vZHdpbGwgPD0gMCA/ICdHcmlkIFN0YWJpbGl0eSAmIEdvb2R3aWxsIExvc3QnIDogJ1N0YWxsZWQgYnkgRGVsYXknO1xuICAgIGdvU3VtbWFyeS50ZXh0Q29udGVudCA9XG4gICAgICAnV2FpdGluZyB0b28gbG9uZyBvciBsZXR0aW5nIGJyb3dub3V0cyBlcm9kZSBQdWJsaWMgR29vZHdpbGwgc3RhbGxzIHRoZSBlbmVyZ3kgdHJhbnNpdGlvbi4gUmVzdGFydCBhbmQgdHJpZ2dlciBXcmlnaHRcdTIwMTlzIExhdyBlYXJseSEnO1xuICAgIGF1ZGlvLnBsYXlTZngoJ3dhcm5pbmcnKTtcbiAgfVxuXG4gIGdvV2FybWluZy50ZXh0Q29udGVudCA9IGArJHtzdGF0ZS5wcm9qZWN0ZWRXYXJtaW5nLnRvRml4ZWQoMil9XHUwMEIwQ2A7XG4gIGdvQ29zdGRyb3AudGV4dENvbnRlbnQgPSBgLSR7c3RhdGUuY29zdERyb3BQY3R9JWA7XG4gIGdvQ2xlYW5zaGFyZS50ZXh0Q29udGVudCA9IGAke3N0YXRlLmNsZWFuU2hhcmVQY3R9JWA7XG4gIGdvU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zY29yZX1gO1xuICBnb0Jlc3QuaW5uZXJIVE1MID0gYDxzdHJvbmc+UGVyc29uYWwgQmVzdDo8L3N0cm9uZz4gTG93ZXN0IFdhcm1pbmcgPHN0cm9uZz4rJHtzdGF0ZS5iZXN0V2FybWluZy50b0ZpeGVkKDIpfVx1MDBCMEM8L3N0cm9uZz4gXHUwMEI3IEhpZ2ggU2NvcmUgPHN0cm9uZz4ke3N0YXRlLmJlc3RTY29yZX08L3N0cm9uZz5gO1xuICBnYW1lb3Zlck1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0UmVjb3JkcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlPFNhdmVkUmVjb3Jkcz4oJ3JlY29yZHMnLCB7XG4gICAgYmVzdFdhcm1pbmc6IHN0YXRlLmJlc3RXYXJtaW5nLFxuICAgIGJlc3RTY29yZTogc3RhdGUuYmVzdFNjb3JlLFxuICB9KTtcbn1cblxuZnVuY3Rpb24gc3RhcnROZXdSdW4od2l0aFR1dG9yaWFsOiBib29sZWFuKTogdm9pZCB7XG4gIGNvbnN0IGJlc3RXID0gc3RhdGUuYmVzdFdhcm1pbmc7XG4gIGNvbnN0IGJlc3RTID0gc3RhdGUuYmVzdFNjb3JlO1xuICBzdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZShiZXN0VywgYmVzdFMpO1xuICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gIHN0YXRlLnBhdXNlZCA9IHdpdGhUdXRvcmlhbDtcbiAgZXhwbGFpblF1ZXVlID0gW107XG4gIGNlbGVicmF0aW9uID0gbnVsbDtcbiAgcXVhcnRlckFjY3VtU2VjID0gMDtcblxuICB0aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIGdhbWVvdmVyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIGV4cGxhaW5Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgbWlsZXN0b25lQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICBodWRTaGVsbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICBzeW5jSFVEKCk7XG5cbiAgaWYgKHdpdGhUdXRvcmlhbCkge1xuICAgIHNob3dUdXRvcmlhbFN0ZXAoMCk7XG4gIH0gZWxzZSB7XG4gICAgY2xvc2VUdXRvcmlhbCh0cnVlKTtcbiAgfVxufVxuXG4vLyBXaXJlIFVJIENvbnRyb2xzXG5idG5TdGFydEdhbWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gIHN0YXJ0TmV3UnVuKHRydWUpO1xufSk7XG5cbmJ0blN0YXJ0UXVpY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gIHN0YXJ0TmV3UnVuKGZhbHNlKTtcbn0pO1xuXG5idG5QbGF5UGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgIHN0YXRlLnBhdXNlZCA9ICFzdGF0ZS5wYXVzZWQ7XG4gICAgc3luY0hVRCgpO1xuICB9XG59KTtcblxuYnRuU3RlcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB0cmlnZ2VyUXVhcnRlclN0ZXAoKTtcbiAgfVxufSk7XG5cbmJ0blNwZWVkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICB2b2lkIGVuc3VyZUF1ZGlvU3RhcnRlZCgpO1xuICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICBzdGF0ZS5zcGVlZCA9IHN0YXRlLnNwZWVkID09PSAxID8gMiA6IDE7XG4gIHN5bmNIVUQoKTtcbn0pO1xuXG5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgd2FzUnVubmluZ0JlZm9yZU1vZGFsID0gIXN0YXRlLnBhdXNlZDtcbiAgc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgc3luY0hVRCgpO1xufSk7XG5cbmJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gIGdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIGlmICh3YXNSdW5uaW5nQmVmb3JlTW9kYWwgJiYgc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICBzdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgfVxuICBzeW5jSFVEKCk7XG59KTtcblxuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB1cGRhdGVNdXRlSWNvbigpO1xufSk7XG5cbmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gIGNsb3NlVHV0b3JpYWwodHJ1ZSk7XG59KTtcblxuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgc2hvd1R1dG9yaWFsU3RlcCh0dXRvcmlhbEluZGV4ICsgMSk7XG59KTtcblxuYnRuRXhwT2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gIHNob3dOZXh0RXhwbGFuYXRpb24oKTtcbn0pO1xuXG5idG5QbGF5QWdhaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gIHN0YXJ0TmV3UnVuKGZhbHNlKTtcbn0pO1xuXG4vLyBLZXlib2FyZCBTaG9ydGN1dHNcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgICBzdGFydE5ld1J1bih0cnVlKTtcbiAgICB9XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKGUua2V5ID09PSAnICcpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgc3RhdGUucGF1c2VkID0gIXN0YXRlLnBhdXNlZDtcbiAgICBzeW5jSFVEKCk7XG4gIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ3MnKSB7XG4gICAgc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB0cmlnZ2VyUXVhcnRlclN0ZXAoKTtcbiAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdXBkYXRlTXV0ZUljb24oKTtcbiAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZycpIHtcbiAgICBnbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicpO1xuICB9IGVsc2UgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnNCcpIHtcbiAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICBjb25zdCBpZCA9IExFVkVSX09SREVSW2lkeF07XG4gICAgaWYgKGlkKSBoYW5kbGVJbnZlc3QoaWQpO1xuICB9XG59KTtcblxuZnVuY3Rpb24gc3RlcFNpbXVsYXRpb24oZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdFNlYywgMC4xKTtcbiAgcmVuZGVyZXIudXBkYXRlKGNsYW1wZWREdCk7XG5cbiAgaWYgKGNlbGVicmF0aW9uKSB7XG4gICAgY2VsZWJyYXRpb24udGltZXIgLT0gY2xhbXBlZER0O1xuICAgIGlmIChjZWxlYnJhdGlvbi50aW1lciA8PSAwKSB7XG4gICAgICBjZWxlYnJhdGlvbiA9IG51bGw7XG4gICAgICBtaWxlc3RvbmVCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzdGF0ZS5wYXVzZWQpIHtcbiAgICBjb25zdCBzZWNQZXJRdWFydGVyID0gc3RhdGUuc3BlZWQgPT09IDIgPyAwLjk1IDogMS44NTtcbiAgICBxdWFydGVyQWNjdW1TZWMgKz0gY2xhbXBlZER0O1xuICAgIHdoaWxlIChxdWFydGVyQWNjdW1TZWMgPj0gc2VjUGVyUXVhcnRlciAmJiBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhc3RhdGUucGF1c2VkKSB7XG4gICAgICBxdWFydGVyQWNjdW1TZWMgLT0gc2VjUGVyUXVhcnRlcjtcbiAgICAgIHRyaWdnZXJRdWFydGVyU3RlcCgpO1xuICAgIH1cbiAgfVxufVxuXG5mdW5jdGlvbiBmcmFtZUxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICBpZiAobGFzdFRpbWVzdGFtcCA9PT0gMCkgbGFzdFRpbWVzdGFtcCA9IHRzO1xuICBjb25zdCBkdCA9IE1hdGgubWF4KDAsICh0cyAtIGxhc3RUaW1lc3RhbXApIC8gMTAwMCk7XG4gIGxhc3RUaW1lc3RhbXAgPSB0cztcblxuICBzdGVwU2ltdWxhdGlvbihkdCk7XG4gIHJlbmRlcmVyLnJlbmRlcldvcmxkKFxuICAgIHdvcmxkQ3R4LFxuICAgIHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBzdGF0ZSxcbiAgICBjZWxlYnJhdGlvbixcbiAgKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lTG9vcCk7XG59XG5cbi8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIHBsYXl0ZXN0aW5nXG53aW5kb3cuZ2FtZSA9IHtcbiAgZ2V0IHN0YXRlKCkge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHN0YXRlLnNjcmVlbixcbiAgICAgIHNjb3JlOiBzdGF0ZS5zY29yZSxcbiAgICAgIGxpdmVzOiBzdGF0ZS5saXZlcyxcbiAgICAgIHllYXI6IHN0YXRlLnllYXIsXG4gICAgICBxdWFydGVyOiBzdGF0ZS5xdWFydGVyLFxuICAgICAgdHVybjogc3RhdGUudHVybixcbiAgICAgIHdhcm1pbmc6IHN0YXRlLnByb2plY3RlZFdhcm1pbmcsXG4gICAgICBidWRnZXQ6IHN0YXRlLmJ1ZGdldCxcbiAgICAgIGdvb2R3aWxsOiBzdGF0ZS5nb29kd2lsbCxcbiAgICAgIGNsZWFuQ29zdDogc3RhdGUuY2xlYW5Db3N0UGVyTVdoLFxuICAgICAgY2xlYW5TaGFyZTogc3RhdGUuY2xlYW5TaGFyZVBjdCxcbiAgICAgIHBhcml0eVJlYWNoZWQ6IHN0YXRlLnBhcml0eVJlYWNoZWQsXG4gICAgICBhY3RpdmVFdmVudHM6IHN0YXRlLmFjdGl2ZUV2ZW50cy5tYXAoKGUpID0+IGUuaWQpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGxldmVyczogeyAuLi5zdGF0ZS5sZXZlcnMgfSxcbiAgICAgICAgc2NvcmU6IHN0YXRlLnNjb3JlLFxuICAgICAgICBnb29kd2lsbDogc3RhdGUuZ29vZHdpbGwsXG4gICAgICB9LFxuICAgIH07XG4gIH0sXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDMwO1xuICAgIGxldCByZW0gPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtID4gMCkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW0pO1xuICAgICAgc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtIC09IGR0O1xuICAgIH1cbiAgICByZW5kZXJlci5yZW5kZXJXb3JsZChcbiAgICAgIHdvcmxkQ3R4LFxuICAgICAgd2luZG93LmlubmVyV2lkdGgsXG4gICAgICB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBzdGF0ZSxcbiAgICAgIGNlbGVicmF0aW9uLFxuICAgICk7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzeW5jSFVEKCk7XG4gICAgfVxuICB9LFxuICBwYXVzZSgpIHtcbiAgICBzdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICAgIHN5bmNIVUQoKTtcbiAgfSxcbiAgcmVzdW1lKCkge1xuICAgIHN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIHN5bmNIVUQoKTtcbiAgfSxcbiAgc3RlcCgpIHtcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRyaWdnZXJRdWFydGVyU3RlcCgpO1xuICAgIH1cbiAgfSxcbiAgaW52ZXN0KGlkOiBMZXZlcklkKSB7XG4gICAgcmV0dXJuIGhhbmRsZUludmVzdChpZCk7XG4gIH0sXG4gIHN0YXJ0KCkge1xuICAgIHN0YXJ0TmV3UnVuKGZhbHNlKTtcbiAgfSxcbiAgcmVzZXQoKSB7XG4gICAgc3RhcnROZXdSdW4oZmFsc2UpO1xuICB9LFxufTtcblxuLy8gQm9vdHN0cmFwXG5hc3luYyBmdW5jdGlvbiBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICBidWlsZExldmVyRG9jaygpO1xuICBidWlsZEdsb3NzYXJ5Q29udGVudCgpO1xuICB1cGRhdGVNdXRlSWNvbigpO1xuXG4gIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUmVjb3Jkcz4oJ3JlY29yZHMnLCBERUZBVUxUX1JFQ09SRFMpO1xuICBpZiAoc2F2ZWQgJiYgTnVtYmVyLmlzRmluaXRlKHNhdmVkLmJlc3RXYXJtaW5nKSkge1xuICAgIHN0YXRlLmJlc3RXYXJtaW5nID0gc2F2ZWQuYmVzdFdhcm1pbmc7XG4gIH1cbiAgaWYgKHNhdmVkICYmIE51bWJlci5pc0Zpbml0ZShzYXZlZC5iZXN0U2NvcmUpKSB7XG4gICAgc3RhdGUuYmVzdFNjb3JlID0gc2F2ZWQuYmVzdFNjb3JlO1xuICB9XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgcmVjb3Jkczoge1xuICAgICAgICBiZXN0V2FybWluZzogc3RhdGUuYmVzdFdhcm1pbmcsXG4gICAgICAgIGJlc3RTY29yZTogc3RhdGUuYmVzdFNjb3JlLFxuICAgICAgfSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDE1MDAwIH0sXG4gICk7XG5cbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgcmVzaXplV29ybGRDYW52YXMoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHJlc2l6ZVdvcmxkQ2FudmFzKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lTG9vcCk7XG59XG5cbnZvaWQgaW5pdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFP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O0FBQzdCLGFBQU8sTUFBTSxHQUFHO0FBQ2QsY0FBTSxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUc7QUFDN0IsdUJBQWUsRUFBRTtBQUNqQixlQUFPO0FBQUEsTUFDVDtBQUNBLGVBQVM7QUFBQSxRQUNQO0FBQUEsUUFDQSxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUDtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsVUFBSSxNQUFNLFdBQVcsV0FBVztBQUM5QixnQkFBUTtBQUFBLE1BQ1Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxRQUFRO0FBQ04sWUFBTSxTQUFTO0FBQ2YsY0FBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBLFNBQVM7QUFDUCxZQUFNLFNBQVM7QUFDZixjQUFRO0FBQUEsSUFDVjtBQUFBLElBQ0EsT0FBTztBQUNMLFVBQUksTUFBTSxXQUFXLFdBQVc7QUFDOUIsMkJBQW1CO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsSUFDQSxPQUFPLElBQWE7QUFDbEIsYUFBTyxhQUFhLEVBQUU7QUFBQSxJQUN4QjtBQUFBLElBQ0EsUUFBUTtBQUNOLGtCQUFZLEtBQUs7QUFBQSxJQUNuQjtBQUFBLElBQ0EsUUFBUTtBQUNOLGtCQUFZLEtBQUs7QUFBQSxJQUNuQjtBQUFBLEVBQ0Y7QUFHQSxpQkFBZSxPQUFzQjtBQUNuQyxtQkFBZTtBQUNmLHlCQUFxQjtBQUNyQixtQkFBZTtBQUVmLFVBQU0sUUFBUSxNQUFNLFVBQXdCLFdBQVcsZUFBZTtBQUN0RSxRQUFJLFNBQVMsT0FBTyxTQUFTLE1BQU0sV0FBVyxHQUFHO0FBQy9DLFlBQU0sY0FBYyxNQUFNO0FBQUEsSUFDNUI7QUFDQSxRQUFJLFNBQVMsT0FBTyxTQUFTLE1BQU0sU0FBUyxHQUFHO0FBQzdDLFlBQU0sWUFBWSxNQUFNO0FBQUEsSUFDMUI7QUFFQTtBQUFBLE1BQ0UsT0FBTztBQUFBLFFBQ0wsU0FBUztBQUFBLFVBQ1AsYUFBYSxNQUFNO0FBQUEsVUFDbkIsV0FBVyxNQUFNO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQUEsTUFDQSxFQUFFLFlBQVksS0FBTTtBQUFBLElBQ3RCO0FBRUEsUUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCO0FBRUEsc0JBQWtCO0FBQ2xCLFdBQU8saUJBQWlCLFVBQVUsaUJBQWlCO0FBQ25ELDBCQUFzQixTQUFTO0FBQUEsRUFDakM7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbInN0YXRlIiwgImNlbGVicmF0aW9uIiwgInN0YXRlIl0KfQo=
