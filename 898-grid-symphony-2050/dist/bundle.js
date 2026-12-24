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

  // src/data/education.ts
  var TOOL_SPECS = {
    ac: {
      id: "ac",
      name: "AC Transmission Line",
      shortName: "AC Line",
      costM: 2,
      hotkey: "1",
      color: "#22d3ee",
      summary: "Connects power plants, batteries, and cities across open land."
    },
    hvdc: {
      id: "hvdc",
      name: "HVDC Interconnector",
      shortName: "HVDC",
      costM: 6,
      hotkey: "2",
      color: "#e879f9",
      summary: "Long-distance super-line that crosses rivers & mountain passes."
    },
    solar: {
      id: "solar",
      name: "Solar Farm",
      shortName: "Solar",
      costM: 14,
      hotkey: "3",
      color: "#fbbf24",
      summary: "Ultra-cheap daytime power. Strongest in Sunbelt South & Summer.",
      outputMW: 55
    },
    wind: {
      id: "wind",
      name: "Wind Turbine",
      shortName: "Wind",
      costM: 18,
      hotkey: "4",
      color: "#38bdf8",
      summary: "Cheap clean breeze power. Strongest on Windy Coast & Autumn/Winter.",
      outputMW: 60
    },
    nuclear: {
      id: "nuclear",
      name: "Clean Firm Baseload",
      shortName: "Nuclear",
      costM: 42,
      hotkey: "5",
      color: "#34d399",
      summary: "Nuclear/Geothermal: 100% steady 24/7 zero-carbon power in all weather.",
      outputMW: 85
    },
    battery: {
      id: "battery",
      name: "Multi-Day Storage",
      shortName: "Battery",
      costM: 22,
      hotkey: "6",
      color: "#a78bfa",
      summary: "Saves extra clean energy & discharges automatically when sun/wind dip.",
      outputMW: 45,
      capacityMWh: 240
    },
    demolish: {
      id: "demolish",
      name: "Remove / Refund",
      shortName: "Remove",
      costM: 0,
      hotkey: "7",
      color: "#fb7185",
      summary: "Clears a wire or plant and refunds 80% of its cost."
    }
  };
  var CONCEPTS = {
    grid_basics: {
      id: "grid_basics",
      title: "The Continental Power Grid",
      badge: "GRID BASICS",
      color: "#22d3ee",
      simpleDef: "A power grid is a network of wires connecting electricity makers (power plants) to electricity users (cities and homes).",
      analogy: "Think of AC Transmission Lines like roads for electricity\u2014every city needs a connected road to stay lit!",
      whyItMatters: "Your mission: keep Lights On at 100%, drop Carbon near zero, and keep monthly family electric bills low."
    },
    solar_renewables: {
      id: "solar_renewables",
      title: "Solar & Variable Renewables",
      badge: "RENEWABLES",
      color: "#fbbf24",
      simpleDef: "Solar panels turn sunlight directly into ultra-cheap, zero-carbon electricity\u2014but they make less power when clouds pass or winter days get short.",
      analogy: "Solar is like a free all-you-can-eat lunch buffet that only stays open while the sun is shining.",
      whyItMatters: "Cheap solar lowers electric bills fast, but needs batteries or other clean sources to cover evening and cloudy hours."
    },
    battery_storage: {
      id: "battery_storage",
      title: "Battery & Multi-Day Storage",
      badge: "STORAGE",
      color: "#a78bfa",
      simpleDef: "Grid batteries automatically soak up extra clean electricity during sunny or windy hours and release it back whenever renewable power dips.",
      analogy: 'Like a giant rechargeable power bank for an entire city\u2014it stops "Curtailment" (wasting extra clean energy when wires are full).',
      whyItMatters: "Without storage, cities have to fire up dirty fossil backup plants the moment clouds roll in!"
    },
    wind_hvdc: {
      id: "wind_hvdc",
      title: "Wind Power & Cross-Border HVDC",
      badge: "SUPERGRID",
      color: "#e879f9",
      simpleDef: "HVDC (High-Voltage Direct Current) lines are super-highways that move huge amounts of power across rivers, mountain passes, and distant regions with almost no energy loss.",
      analogy: "When the South is cloudy, the Windy Coast might be blowing strong! HVDC lets regions share clean energy like neighbors lending a cup of sugar.",
      whyItMatters: "Sharing wind and sun across weather zones smooths out dips and saves billions compared to building every region alone."
    },
    clean_baseload: {
      id: "clean_baseload",
      title: "Clean Firm Baseload (Nuclear & Geothermal)",
      badge: "FIRM POWER",
      color: "#34d399",
      simpleDef: "Baseload power plants run steadily 24 hours a day, 365 days a year\u2014rain, snow, or calm nights\u2014with zero carbon emissions.",
      analogy: "If solar and wind are the soaring violins in a symphony, Nuclear & Geothermal are the steady drumbeat that keeps the whole orchestra in rhythm.",
      whyItMatters: "Firm power costs more up front, so use it smartly alongside cheap solar, wind, and batteries to keep bills low AND lights on 100% of the time!"
    },
    seasonal_symphony: {
      id: "seasonal_symphony",
      title: "The Four-Season Grid Symphony",
      badge: "2050 CHALLENGE",
      color: "#38bdf8",
      simpleDef: "Across a full year, weather and energy needs flip: Summer brings sunny skies + AC demand, while Winter brings short dark days + heavy heating demand.",
      analogy: "Orchestrating a continent means blending every clean tool\u2014Solar + Wind + Batteries + Firm Baseload + HVDC\u2014working together as one team.",
      whyItMatters: "Watch the Weather Forecast bar and tune your Storage Reserve & HVDC Sharing to achieve a 100% clean, affordable 2050 grid!"
    }
  };
  var STAGE1_TUTORIAL_STEPS = [
    {
      id: "connect_solar",
      title: "Step 1 of 3: Wire Solar to Solara City",
      instruction: "AC Line is selected. Click or drag along the glowing cyan path between the Solar Farm and Solara City!",
      touchInstruction: "AC Line is selected. Tap or drag along the glowing cyan path between the Solar Farm and Solara City!",
      highlightTool: "ac",
      highlightCells: [
        [4, 6],
        [5, 6],
        [6, 6]
      ]
    },
    {
      id: "add_battery",
      title: "Step 2 of 3: Add Battery Backup",
      instruction: "Great! Now select Battery (6) and place one on the highlighted glowing tile next to the wire to store extra sun for cloudy hours.",
      touchInstruction: "Great! Now tap Battery in the bottom bar and tap the highlighted glowing tile next to the wire to store extra sun.",
      highlightTool: "battery",
      highlightCells: [[5, 5]]
    },
    {
      id: "run_sim",
      title: "Step 3 of 3: Launch the Season!",
      instruction: 'Your clean circuit is live! Click "Run Season" (or press Space) to watch your grid power Solara City through Spring.',
      touchInstruction: 'Your clean circuit is live! Tap "Run Season" to watch your grid power Solara City through Spring.',
      highlightRunButton: true
    }
  ];

  // src/data/levels.ts
  var COLS = 14;
  var ROWS = 9;
  function createEmptyGrid(regionMap, terrainMap) {
    const grid = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        row.push({
          col: c,
          row: r,
          region: regionMap[r][c],
          terrain: terrainMap[r][c],
          node: "none",
          wire: "none",
          locked: false,
          currentOutputMW: 0,
          currentDemandMW: 0,
          suppliedMW: 0,
          fossilBackupMW: 0,
          batteryChargeMWh: 0,
          batteryCapacityMWh: 0,
          batteryFlowMW: 0,
          powered: false,
          componentId: -1
        });
      }
      grid.push(row);
    }
    return grid;
  }
  function buildContinentBase(options) {
    const regionMap = [];
    const terrainMap = [];
    for (let r = 0; r < ROWS; r++) {
      const rRow = [];
      const tRow = [];
      for (let c = 0; c < COLS; c++) {
        const isEdgeOcean = r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1 || r === 1 && (c <= 3 || c === 12) || r === 7 && (c === 1 || c >= 12) || r === 2 && c === 1;
        if (isEdgeOcean) {
          rRow.push("ocean");
          tRow.push("ocean");
          continue;
        }
        let region = "heartland";
        if (c <= 4 && r >= 2 && r <= 5) {
          region = "coast";
        } else if (r <= 2 && c >= 4) {
          region = "north";
        } else if (r >= 6) {
          region = "south";
        } else {
          region = "heartland";
        }
        if (!options.activeRegions.includes(region)) {
          rRow.push("ocean");
          tRow.push("ocean");
          continue;
        }
        let terrain = "land";
        if (options.includeRiver && c === 5 && r >= 2 && r <= 7) {
          terrain = "river";
        }
        if (options.includeMountains && r === 3 && c >= 6 && c <= 11) {
          terrain = c === 8 || c === 10 ? "pass" : "mountain";
        }
        rRow.push(region);
        tRow.push(terrain);
      }
      regionMap.push(rRow);
      terrainMap.push(tRow);
    }
    return createEmptyGrid(regionMap, terrainMap);
  }
  function placeCity(grid, col, row, name, demandMW) {
    const cell = grid[row][col];
    cell.terrain = "land";
    cell.node = "city";
    cell.locked = true;
    cell.cityName = name;
    cell.baseDemandMW = demandMW;
  }
  function placeStarterNode(grid, col, row, node) {
    const cell = grid[row][col];
    cell.terrain = "land";
    cell.node = node;
    cell.locked = true;
    if (node === "battery") {
      cell.batteryCapacityMWh = 240;
      cell.batteryChargeMWh = 120;
    }
  }
  var LEVELS = [
    // STAGE 1: Interactive Tutorial — Sunbelt South & Heartland (Spring)
    {
      id: 1,
      title: "Stage 1: Spring Awakening",
      subtitle: "Wire Solar & Battery backup to power Solara City cleanly",
      budgetM: 70,
      cols: COLS,
      rows: ROWS,
      unlockedTools: ["ac", "solar", "battery", "demolish"],
      unlockedOpsTools: { forecast: false, reserve: false, hvdcBalance: false },
      targets: {
        minLightsOnPct: 98,
        maxCarbonG: 45,
        maxBillUsd: 115
      },
      tutorialEnabled: true,
      introConceptIds: ["grid_basics", "solar_renewables", "battery_storage"],
      schedule: [
        {
          season: "spring",
          weather: "sunny",
          label: "Sunny Spring Morning",
          solarMult: 1.15,
          windMult: 0.85,
          demandMult: 0.9,
          durationHours: 14
        },
        {
          season: "spring",
          weather: "cloudy",
          label: "Passing Spring Clouds",
          solarMult: 0.35,
          windMult: 0.95,
          demandMult: 1,
          durationHours: 10
        },
        {
          season: "spring",
          weather: "sunny",
          label: "Clear Spring Afternoon",
          solarMult: 1.1,
          windMult: 0.9,
          demandMult: 0.95,
          durationHours: 12
        }
      ],
      buildGrid: () => {
        const g = buildContinentBase({
          includeRiver: false,
          includeMountains: false,
          activeRegions: ["south", "heartland"]
        });
        placeStarterNode(g, 3, 6, "solar");
        placeCity(g, 7, 6, "Solara City", 42);
        placeCity(g, 10, 4, "Meadow Hub", 30);
        placeStarterNode(g, 10, 6, "solar");
        g[5][10].wire = "ac";
        return g;
      }
    },
    // STAGE 2: Summer Peaks, Windy Coast & Great River (HVDC + Forecast!)
    {
      id: 2,
      title: "Stage 2: Crossing the Great River",
      subtitle: "Link Windy Coast & Sunbelt South with HVDC over the river",
      budgetM: 125,
      cols: COLS,
      rows: ROWS,
      unlockedTools: ["ac", "hvdc", "solar", "wind", "battery", "demolish"],
      unlockedOpsTools: { forecast: true, reserve: false, hvdcBalance: false },
      targets: {
        minLightsOnPct: 98,
        maxCarbonG: 35,
        maxBillUsd: 110
      },
      introConceptIds: ["wind_hvdc"],
      schedule: [
        {
          season: "summer",
          weather: "sunny",
          label: "Summer Heatwave (High AC)",
          solarMult: 1.3,
          windMult: 0.65,
          demandMult: 1.2,
          durationHours: 14
        },
        {
          season: "summer",
          weather: "windy",
          label: "Evening Coastal Gale",
          solarMult: 0.25,
          windMult: 1.45,
          demandMult: 1.05,
          durationHours: 12
        },
        {
          season: "summer",
          weather: "breezy",
          label: "Warm Breezy Day",
          solarMult: 1.1,
          windMult: 1.05,
          demandMult: 1,
          durationHours: 14
        }
      ],
      buildGrid: () => {
        const g = buildContinentBase({
          includeRiver: true,
          includeMountains: false,
          activeRegions: ["coast", "south", "heartland"]
        });
        placeCity(g, 3, 4, "Gale Port", 45);
        placeCity(g, 9, 4, "Metro Core", 65);
        placeCity(g, 8, 6, "Solara City", 45);
        placeStarterNode(g, 2, 3, "wind");
        placeStarterNode(g, 6, 7, "solar");
        return g;
      }
    },
    // STAGE 3: Autumn Storms, Mountain Ranges & Clean Firm Baseload
    {
      id: 3,
      title: "Stage 3: Autumn Calm & Baseload",
      subtitle: "Anchor the grid with Nuclear/Geothermal when sun & wind lull",
      budgetM: 185,
      cols: COLS,
      rows: ROWS,
      unlockedTools: ["ac", "hvdc", "solar", "wind", "nuclear", "battery", "demolish"],
      unlockedOpsTools: { forecast: true, reserve: true, hvdcBalance: false },
      targets: {
        minLightsOnPct: 99,
        maxCarbonG: 28,
        maxBillUsd: 108
      },
      introConceptIds: ["clean_baseload"],
      schedule: [
        {
          season: "autumn",
          weather: "windy",
          label: "Crisp Autumn Gusts",
          solarMult: 0.8,
          windMult: 1.4,
          demandMult: 1,
          durationHours: 14
        },
        {
          season: "autumn",
          weather: "cloudy",
          label: "Dark Doldrums (Low Sun & Wind)",
          solarMult: 0.2,
          windMult: 0.25,
          demandMult: 1.15,
          durationHours: 14
        },
        {
          season: "autumn",
          weather: "breezy",
          label: "Clear Autumn Recovery",
          solarMult: 0.85,
          windMult: 1.1,
          demandMult: 1,
          durationHours: 12
        }
      ],
      buildGrid: () => {
        const g = buildContinentBase({
          includeRiver: true,
          includeMountains: true,
          activeRegions: ["coast", "south", "heartland", "north"]
        });
        placeCity(g, 3, 4, "Gale Port", 45);
        placeCity(g, 8, 5, "Metro Core", 70);
        placeCity(g, 9, 1, "Frost Peak", 50);
        placeStarterNode(g, 2, 4, "wind");
        placeStarterNode(g, 7, 7, "solar");
        return g;
      }
    },
    // STAGE 4: 2050 Full-Year Four-Season Symphony!
    {
      id: 4,
      title: "Stage 4: Grid Symphony 2050",
      subtitle: "Harmonize all 4 regions across Spring, Summer, Autumn & Winter",
      budgetM: 255,
      cols: COLS,
      rows: ROWS,
      unlockedTools: ["ac", "hvdc", "solar", "wind", "nuclear", "battery", "demolish"],
      unlockedOpsTools: { forecast: true, reserve: true, hvdcBalance: true },
      targets: {
        minLightsOnPct: 99,
        maxCarbonG: 22,
        maxBillUsd: 105
      },
      introConceptIds: ["seasonal_symphony"],
      schedule: [
        {
          season: "spring",
          weather: "breezy",
          label: "Spring Bloom",
          solarMult: 1.05,
          windMult: 1.05,
          demandMult: 0.95,
          durationHours: 14
        },
        {
          season: "summer",
          weather: "sunny",
          label: "Summer Peak Heat",
          solarMult: 1.35,
          windMult: 0.6,
          demandMult: 1.25,
          durationHours: 14
        },
        {
          season: "autumn",
          weather: "windy",
          label: "Autumn Gales",
          solarMult: 0.7,
          windMult: 1.45,
          demandMult: 1.05,
          durationHours: 14
        },
        {
          season: "winter",
          weather: "calm_cold",
          label: "Winter Deep Freeze",
          solarMult: 0.2,
          windMult: 0.45,
          demandMult: 1.35,
          durationHours: 16
        }
      ],
      buildGrid: () => {
        const g = buildContinentBase({
          includeRiver: true,
          includeMountains: true,
          activeRegions: ["coast", "south", "heartland", "north"]
        });
        placeCity(g, 3, 4, "Gale Port", 45);
        placeCity(g, 8, 4, "Metro Core", 75);
        placeCity(g, 7, 7, "Solara City", 50);
        placeCity(g, 10, 1, "Frost Peak", 60);
        placeStarterNode(g, 2, 3, "wind");
        placeStarterNode(g, 4, 7, "solar");
        return g;
      }
    }
  ];

  // src/render/GridRenderer.ts
  var REGION_FILL = {
    ocean: "rgba(8, 17, 36, 0)",
    south: "rgba(245, 158, 11, 0.10)",
    coast: "rgba(56, 189, 248, 0.11)",
    heartland: "rgba(16, 185, 129, 0.09)",
    north: "rgba(129, 140, 248, 0.11)"
  };
  var REGION_STROKE = {
    ocean: "rgba(30, 58, 100, 0.15)",
    south: "rgba(251, 191, 36, 0.28)",
    coast: "rgba(56, 189, 248, 0.30)",
    heartland: "rgba(52, 211, 153, 0.26)",
    north: "rgba(165, 180, 252, 0.30)"
  };
  var REGION_LABELS = [
    { id: "coast", name: "WINDY COAST", col: 2.5, row: 2.35, color: "#7dd3fc" },
    { id: "north", name: "NORTHERN PEAKS", col: 8.5, row: 1.35, color: "#c7d2fe" },
    { id: "heartland", name: "CENTRAL HEARTLAND", col: 8.5, row: 4.35, color: "#6ee7b7" },
    { id: "south", name: "SUNBELT SOUTH", col: 7, row: 7.65, color: "#fde68a" }
  ];
  var GridRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    // Computed grid transform
    tileSize = 56;
    offsetX = 0;
    offsetY = 0;
    animTime = 0;
    particles = [];
    hoveredCell = null;
    highlightCells = [];
    activeTool = "ac";
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D Canvas context unavailable");
      this.ctx = ctx;
      this.initParticles();
      this.resize();
    }
    initParticles() {
      this.particles = [];
      for (let i = 0; i < 65; i++) {
        this.particles.push({
          x: Math.random(),
          y: Math.random(),
          vx: 0.02 + Math.random() * 0.04,
          vy: 0.01 + Math.random() * 0.03,
          size: 1.5 + Math.random() * 2.5,
          alpha: 0.25 + Math.random() * 0.55
        });
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, Math.floor(rect.width || window.innerWidth));
      this.height = Math.max(300, Math.floor(rect.height || window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    computeLayout(cols, rows) {
      const isPortrait = this.height > this.width;
      const isCompact = this.height < 460 || this.width < 680;
      const topPad = isCompact ? 62 : isPortrait ? 132 : 112;
      const bottomPad = isCompact ? 104 : isPortrait ? 136 : 102;
      const sidePad = isCompact ? 14 : 28;
      const availW = Math.max(200, this.width - sidePad * 2);
      const availH = Math.max(160, this.height - topPad - bottomPad);
      this.tileSize = Math.floor(Math.min(availW / cols, availH / rows));
      const boardW = this.tileSize * cols;
      const boardH = this.tileSize * rows;
      this.offsetX = Math.floor((this.width - boardW) / 2);
      this.offsetY = Math.floor(topPad + (availH - boardH) / 2);
    }
    screenToCell(clientX, clientY, cols, rows) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const col = Math.floor((x - this.offsetX) / this.tileSize);
      const row = Math.floor((y - this.offsetY) / this.tileSize);
      if (col < 0 || col >= cols || row < 0 || row >= rows) return null;
      return { col, row };
    }
    render(sim, dt) {
      this.animTime += dt;
      const cols = sim.level.cols;
      const rows = sim.level.rows;
      this.computeLayout(cols, rows);
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      this.drawBackdrop(ctx, sim.currentSeason, sim.currentWeather);
      this.drawContinent(ctx, sim);
      this.drawRegionLabels(ctx, sim);
      this.drawPowerLines(ctx, sim);
      this.drawNodes(ctx, sim);
      this.drawHighlightsAndHover(ctx, sim);
      this.drawWeatherParticles(ctx, sim.currentSeason, sim.currentWeather, dt);
    }
    drawBackdrop(ctx, season, weather) {
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.45,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.78
      );
      if (season === "summer") {
        grad.addColorStop(0, "#0f1f3d");
        grad.addColorStop(1, "#060c1a");
      } else if (season === "autumn") {
        grad.addColorStop(0, "#141a33");
        grad.addColorStop(1, "#070a16");
      } else if (season === "winter") {
        grad.addColorStop(0, "#0d1d38");
        grad.addColorStop(1, "#040814");
      } else {
        grad.addColorStop(0, "#0b1e36");
        grad.addColorStop(1, "#050b18");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.05)";
      ctx.lineWidth = 1;
      const step = Math.max(36, this.tileSize);
      ctx.beginPath();
      for (let x = this.offsetX % step; x < this.width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
      }
      for (let y = this.offsetY % step; y < this.height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
      }
      ctx.stroke();
      if (season === "summer" && weather === "sunny") {
        const sunGrad = ctx.createRadialGradient(
          this.width * 0.5,
          this.height * 0.85,
          10,
          this.width * 0.5,
          this.height * 0.85,
          this.width * 0.55
        );
        sunGrad.addColorStop(0, "rgba(251, 191, 36, 0.09)");
        sunGrad.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, this.width, this.height);
      } else if (season === "winter") {
        const iceGrad = ctx.createRadialGradient(
          this.width * 0.55,
          this.height * 0.15,
          10,
          this.width * 0.55,
          this.height * 0.15,
          this.width * 0.55
        );
        iceGrad.addColorStop(0, "rgba(147, 197, 253, 0.10)");
        iceGrad.addColorStop(1, "rgba(147, 197, 253, 0)");
        ctx.fillStyle = iceGrad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }
    drawContinent(ctx, sim) {
      const ts = this.tileSize;
      const rows = sim.level.rows;
      const cols = sim.level.cols;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = sim.grid[r][c];
          if (cell.terrain === "ocean") continue;
          const x = this.offsetX + c * ts;
          const y = this.offsetY + r * ts;
          const pad = 2;
          ctx.fillStyle = "#0d1b32";
          this.roundRect(ctx, x + pad, y + pad, ts - pad * 2, ts - pad * 2, 7);
          ctx.fill();
          ctx.fillStyle = REGION_FILL[cell.region];
          this.roundRect(ctx, x + pad, y + pad, ts - pad * 2, ts - pad * 2, 7);
          ctx.fill();
          ctx.strokeStyle = REGION_STROKE[cell.region];
          ctx.lineWidth = 1.25;
          ctx.stroke();
          if (cell.terrain === "river") {
            this.drawRiverTile(ctx, x, y, ts);
          } else if (cell.terrain === "mountain") {
            this.drawMountainTile(ctx, x, y, ts);
          } else if (cell.terrain === "pass") {
            this.drawPassTile(ctx, x, y, ts);
          }
        }
      }
    }
    drawRiverTile(ctx, x, y, ts) {
      const cx = x + ts * 0.5;
      ctx.save();
      ctx.fillStyle = "rgba(14, 165, 233, 0.28)";
      ctx.fillRect(x + ts * 0.16, y, ts * 0.68, ts);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
      ctx.lineWidth = 2;
      const flowOffset = this.animTime * 22 % ts;
      for (let i = -1; i <= 1; i++) {
        const sy = y + (flowOffset + i * (ts * 0.5)) % ts;
        ctx.beginPath();
        ctx.moveTo(cx - ts * 0.12, sy);
        ctx.quadraticCurveTo(cx + ts * 0.06, sy + ts * 0.14, cx - ts * 0.08, sy + ts * 0.28);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawMountainTile(ctx, x, y, ts) {
      ctx.save();
      ctx.fillStyle = "rgba(71, 85, 105, 0.55)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + ts * 0.12, y + ts * 0.82);
      ctx.lineTo(x + ts * 0.42, y + ts * 0.24);
      ctx.lineTo(x + ts * 0.72, y + ts * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(51, 65, 85, 0.85)";
      ctx.beginPath();
      ctx.moveTo(x + ts * 0.34, y + ts * 0.84);
      ctx.lineTo(x + ts * 0.66, y + ts * 0.3);
      ctx.lineTo(x + ts * 0.9, y + ts * 0.84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(226, 232, 240, 0.75)";
      ctx.beginPath();
      ctx.moveTo(x + ts * 0.42, y + ts * 0.24);
      ctx.lineTo(x + ts * 0.34, y + ts * 0.4);
      ctx.lineTo(x + ts * 0.49, y + ts * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawPassTile(ctx, x, y, ts) {
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + ts * 0.22, y + 4);
      ctx.lineTo(x + ts * 0.22, y + ts - 4);
      ctx.moveTo(x + ts * 0.78, y + 4);
      ctx.lineTo(x + ts * 0.78, y + ts - 4);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(203, 213, 225, 0.5)";
      ctx.font = `700 ${Math.max(8, Math.floor(ts * 0.17))}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("PASS", x + ts * 0.5, y + ts * 0.84);
      ctx.restore();
    }
    drawRegionLabels(ctx, sim) {
      const activeSet = /* @__PURE__ */ new Set();
      for (const row of sim.grid) {
        for (const cell of row) {
          if (cell.region !== "ocean") activeSet.add(cell.region);
        }
      }
      const fontSize = Math.max(9, Math.min(13, Math.floor(this.tileSize * 0.21)));
      ctx.save();
      ctx.font = `700 ${fontSize}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const lbl of REGION_LABELS) {
        if (!activeSet.has(lbl.id)) continue;
        const x = this.offsetX + lbl.col * this.tileSize;
        const y = this.offsetY + lbl.row * this.tileSize;
        ctx.fillStyle = "rgba(5, 11, 24, 0.62)";
        const w = ctx.measureText(lbl.name).width + 12;
        this.roundRect(ctx, x - w / 2, y - fontSize * 0.75, w, fontSize * 1.5, 4);
        ctx.fill();
        ctx.fillStyle = lbl.color;
        ctx.globalAlpha = 0.85;
        ctx.fillText(lbl.name, x, y);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
    drawPowerLines(ctx, sim) {
      const ts = this.tileSize;
      ctx.save();
      ctx.lineCap = "round";
      for (const edge of sim.flowEdges) {
        const x1 = this.offsetX + (edge.c1 + 0.5) * ts;
        const y1 = this.offsetY + (edge.r1 + 0.5) * ts;
        const x2 = this.offsetX + (edge.c2 + 0.5) * ts;
        const y2 = this.offsetY + (edge.r2 + 0.5) * ts;
        const isHvdc = edge.wire === "hvdc";
        const baseColor = isHvdc ? "#e879f9" : "#22d3ee";
        ctx.strokeStyle = isHvdc ? "rgba(232, 121, 249, 0.34)" : "rgba(34, 211, 238, 0.30)";
        ctx.lineWidth = isHvdc ? Math.max(9, ts * 0.2) : Math.max(6, ts * 0.14);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.strokeStyle = edge.intensity > 0.05 ? baseColor : "rgba(100, 116, 139, 0.65)";
        ctx.lineWidth = isHvdc ? 3.5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        if (edge.intensity > 0.05) {
          const speed = 0.65 + edge.intensity * 1.1;
          const phase = this.animTime * speed % 1;
          const t = edge.direction === 1 ? phase : 1 - phase;
          const px = x1 + (x2 - x1) * t;
          const py = y1 + (y2 - y1) * t;
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = edge.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(px, py, isHvdc ? 4.2 : 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      for (const row of sim.grid) {
        for (const cell of row) {
          if (cell.wire === "none" || cell.node !== "none") continue;
          const cx = this.offsetX + (cell.col + 0.5) * ts;
          const cy = this.offsetY + (cell.row + 0.5) * ts;
          const isHvdc = cell.wire === "hvdc";
          ctx.fillStyle = isHvdc ? "#f0abfc" : "#67e8f9";
          ctx.beginPath();
          ctx.arc(cx, cy, isHvdc ? 4.8 : 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawNodes(ctx, sim) {
      const ts = this.tileSize;
      for (const row of sim.grid) {
        for (const cell of row) {
          if (cell.node === "none") continue;
          const cx = this.offsetX + (cell.col + 0.5) * ts;
          const cy = this.offsetY + (cell.row + 0.5) * ts;
          const rad = ts * 0.36;
          if (cell.node === "solar") this.drawSolarNode(ctx, cx, cy, rad, cell);
          else if (cell.node === "wind") this.drawWindNode(ctx, cx, cy, rad, cell);
          else if (cell.node === "nuclear") this.drawNuclearNode(ctx, cx, cy, rad, cell);
          else if (cell.node === "battery") this.drawBatteryNode(ctx, cx, cy, rad, cell);
          else if (cell.node === "city") this.drawCityNode(ctx, cx, cy, rad, ts, cell);
        }
      }
    }
    drawSolarNode(ctx, cx, cy, r, cell) {
      ctx.save();
      ctx.fillStyle = "rgba(251, 191, 36, 0.16)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = cell.currentOutputMW > 20 ? 12 : 4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      const pw = r * 1.1;
      const ph = r * 0.72;
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(cx - pw / 2, cy - ph / 2, pw, ph);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ph / 2);
      ctx.lineTo(cx, cy + ph / 2);
      ctx.moveTo(cx - pw / 2, cy);
      ctx.lineTo(cx + pw / 2, cy);
      ctx.stroke();
      this.drawMiniBadge(ctx, cx, cy + r + 5, `${Math.round(cell.currentOutputMW)}MW`, "#fde68a");
      ctx.restore();
    }
    drawWindNode(ctx, cx, cy, r, cell) {
      ctx.save();
      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy + r * 0.65);
      ctx.stroke();
      const spinSpeed = 1.2 + cell.currentOutputMW / 55 * 3.5;
      const angle = this.animTime * spinSpeed;
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 3; i++) {
        const a = angle + i * Math.PI * 2 / 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.08);
        ctx.lineTo(cx + Math.cos(a) * r * 0.65, cy - r * 0.08 + Math.sin(a) * r * 0.65);
        ctx.stroke();
      }
      this.drawMiniBadge(ctx, cx, cy + r + 5, `${Math.round(cell.currentOutputMW)}MW`, "#bae6fd");
      ctx.restore();
    }
    drawNuclearNode(ctx, cx, cy, r, cell) {
      ctx.save();
      ctx.fillStyle = "rgba(52, 211, 153, 0.18)";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2.4;
      ctx.shadowColor = "#34d399";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#a7f3d0";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(i * Math.PI / 3 + this.animTime * 0.35);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.62, r * 0.26, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      this.drawMiniBadge(ctx, cx, cy + r + 5, `${Math.round(cell.currentOutputMW)}MW`, "#6ee7b7");
      ctx.restore();
    }
    drawBatteryNode(ctx, cx, cy, r, cell) {
      ctx.save();
      const pct = cell.batteryCapacityMWh > 0 ? cell.batteryChargeMWh / cell.batteryCapacityMWh : 0;
      const isCharging = cell.batteryFlowMW > 1;
      const isDischarging = cell.batteryFlowMW < -1;
      const ringColor = isCharging ? "#34d399" : isDischarging ? "#c084fc" : "#a78bfa";
      ctx.fillStyle = "rgba(167, 139, 250, 0.16)";
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = ringColor;
      ctx.shadowBlur = isCharging || isDischarging ? 12 : 5;
      this.roundRect(ctx, cx - r * 0.82, cy - r * 0.88, r * 1.64, r * 1.76, 6);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      const innerH = r * 1.3;
      const innerW = r * 1.05;
      const fillH = Math.max(2, innerH * pct);
      ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
      ctx.fillRect(cx - innerW / 2, cy - innerH / 2, innerW, innerH);
      ctx.fillStyle = ringColor;
      ctx.fillRect(cx - innerW / 2, cy + innerH / 2 - fillH, innerW, fillH);
      const arrow = isCharging ? "\u25B2" : isDischarging ? "\u25BC" : "";
      this.drawMiniBadge(ctx, cx, cy + r + 5, `${Math.round(pct * 100)}%${arrow}`, "#ddd6fe");
      ctx.restore();
    }
    drawCityNode(ctx, cx, cy, r, ts, cell) {
      ctx.save();
      const usingFossil = cell.fossilBackupMW > 2;
      const isLit = cell.powered && !usingFossil;
      const statusColor = isLit ? "#22d3ee" : usingFossil ? "#fb923c" : "#fb7185";
      const pulse = !isLit ? 0.55 + 0.45 * Math.sin(this.animTime * 6) : 1;
      ctx.fillStyle = isLit ? "rgba(34, 211, 238, 0.18)" : usingFossil ? "rgba(251, 146, 60, 0.22)" : `rgba(251, 113, 133, ${0.18 + 0.22 * pulse})`;
      ctx.strokeStyle = statusColor;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = statusColor;
      ctx.shadowBlur = isLit ? 14 : 18 * pulse;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = isLit ? "#f8fafc" : "#cbd5e1";
      const bw = r * 0.34;
      ctx.fillRect(cx - bw * 1.45, cy - r * 0.22, bw * 0.85, r * 0.72);
      ctx.fillRect(cx - bw * 0.42, cy - r * 0.62, bw * 0.9, r * 1.12);
      ctx.fillRect(cx + bw * 0.62, cy - r * 0.35, bw * 0.82, r * 0.85);
      ctx.fillStyle = isLit ? "#fde047" : "#334155";
      ctx.fillRect(cx - bw * 0.2, cy - r * 0.42, bw * 0.22, r * 0.16);
      ctx.fillRect(cx + bw * 0.12, cy - r * 0.42, bw * 0.22, r * 0.16);
      ctx.fillRect(cx - bw * 0.2, cy - r * 0.14, bw * 0.22, r * 0.16);
      if (cell.cityName) {
        const fontSize = Math.max(10, Math.min(13, Math.floor(ts * 0.22)));
        ctx.font = `700 ${fontSize}px "Chakra Petch", sans-serif`;
        const tw = ctx.measureText(cell.cityName).width + 10;
        ctx.fillStyle = "rgba(7, 13, 28, 0.86)";
        this.roundRect(ctx, cx - tw / 2, cy - r - fontSize - 7, tw, fontSize + 5, 4);
        ctx.fill();
        ctx.strokeStyle = statusColor;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#f8fafc";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cell.cityName, cx, cy - r - fontSize * 0.5 - 4);
      }
      const label = isLit ? `${Math.round(cell.currentDemandMW)}MW \u2713` : usingFossil ? `FOSSIL!` : `DARK ${Math.round(cell.currentDemandMW)}MW`;
      this.drawMiniBadge(ctx, cx, cy + r + 7, label, isLit ? "#67e8f9" : "#fda4af");
      ctx.restore();
    }
    drawMiniBadge(ctx, cx, cy, text, color) {
      const fontSize = Math.max(9, Math.min(11, Math.floor(this.tileSize * 0.18)));
      ctx.font = `700 ${fontSize}px "Space Mono", monospace`;
      const tw = ctx.measureText(text).width + 8;
      ctx.fillStyle = "rgba(5, 11, 24, 0.85)";
      this.roundRect(ctx, cx - tw / 2, cy - fontSize * 0.65, tw, fontSize * 1.3, 3);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, cx, cy);
    }
    drawHighlightsAndHover(ctx, sim) {
      const ts = this.tileSize;
      ctx.save();
      if (this.highlightCells.length > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 5.2);
        for (const [col, row] of this.highlightCells) {
          const x = this.offsetX + col * ts;
          const y = this.offsetY + row * ts;
          ctx.strokeStyle = `rgba(34, 211, 238, ${0.55 + 0.45 * pulse})`;
          ctx.fillStyle = `rgba(34, 211, 238, ${0.1 + 0.14 * pulse})`;
          ctx.lineWidth = 2.6;
          this.roundRect(ctx, x + 3, y + 3, ts - 6, ts - 6, 8);
          ctx.fill();
          ctx.stroke();
        }
      }
      if (this.hoveredCell) {
        const { col, row } = this.hoveredCell;
        const check = sim.canApplyTool(col, row, this.activeTool);
        const x = this.offsetX + col * ts;
        const y = this.offsetY + row * ts;
        ctx.strokeStyle = check.ok ? "rgba(52, 211, 153, 0.9)" : "rgba(251, 113, 133, 0.75)";
        ctx.fillStyle = check.ok ? "rgba(52, 211, 153, 0.14)" : "rgba(251, 113, 133, 0.10)";
        ctx.lineWidth = 2;
        this.roundRect(ctx, x + 2, y + 2, ts - 4, ts - 4, 7);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    drawWeatherParticles(ctx, season, weather, dt) {
      ctx.save();
      for (const p of this.particles) {
        let vx = p.vx;
        let vy = p.vy;
        if (season === "winter") {
          vx = 0.015;
          vy = 0.065;
        } else if (weather === "windy" || season === "autumn") {
          vx = 0.14;
          vy = 0.015;
        } else if (season === "summer") {
          vx = 0.01;
          vy = -0.015;
        }
        p.x = (p.x + vx * dt + 1) % 1;
        p.y = (p.y + vy * dt + 1) % 1;
        const px = p.x * this.width;
        const py = p.y * this.height;
        if (season === "winter") {
          ctx.fillStyle = `rgba(224, 242, 254, ${p.alpha * 0.7})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (weather === "windy" || season === "autumn") {
          ctx.strokeStyle = season === "autumn" ? `rgba(251, 146, 60, ${p.alpha * 0.42})` : `rgba(125, 211, 252, ${p.alpha * 0.45})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + 18 + p.size * 5, py + 2);
          ctx.stroke();
        } else if (season === "summer") {
          ctx.fillStyle = `rgba(253, 224, 71, ${p.alpha * 0.35})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(110, 231, 183, ${p.alpha * 0.35})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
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

  // src/sim/GridSim.ts
  var REGION_SOLAR_BONUS = {
    ocean: 0,
    south: 1.3,
    heartland: 1,
    coast: 0.85,
    north: 0.65
  };
  var REGION_WIND_BONUS = {
    ocean: 0,
    coast: 1.35,
    north: 1.2,
    heartland: 0.9,
    south: 0.75
  };
  var DIRS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];
  var GridSim = class {
    level;
    grid;
    budgetM;
    spentM = 0;
    // Real-world orchestration toggles
    storageReservePct = 20;
    // 0, 20, or 40
    hvdcPriorityBalance = true;
    // Time progression (in simulated hours)
    simRunning = false;
    simSpeed = 1;
    // 1x or 2x
    elapsedHours = 0;
    totalHours = 0;
    currentSlotIndex = 0;
    currentSeason = "spring";
    currentWeather = "sunny";
    hourAccumulator = 0;
    // Mission accumulators for accurate end-of-stage scoring
    sampleCount = 0;
    sumLightsOnPct = 0;
    sumCarbonG = 0;
    sumBillUsd = 0;
    alertCooldown = 0;
    metrics;
    flowEdges = [];
    stageFinished = false;
    stagePassed = false;
    lastScore = 0;
    lastStars = 0;
    callbacks;
    constructor(level, callbacks = {}) {
      this.level = level;
      this.callbacks = callbacks;
      this.grid = level.buildGrid();
      this.budgetM = level.budgetM;
      this.totalHours = level.schedule.reduce((acc, s) => acc + s.durationHours, 0);
      this.currentSeason = level.schedule[0].season;
      this.currentWeather = level.schedule[0].weather;
      this.metrics = this.createEmptyMetrics();
      this.evaluateInstantState(0);
    }
    createEmptyMetrics() {
      return {
        lightsOnPct: 100,
        instantLightsOnPct: 100,
        carbonIntensity: 0,
        householdBill: 75,
        totalCleanMW: 0,
        totalSolarMW: 0,
        totalWindMW: 0,
        totalNuclearMW: 0,
        totalBatteryFlowMW: 0,
        totalBatteryPct: 50,
        totalDemandMW: 0,
        totalFossilMW: 0,
        curtailedMW: 0,
        connectedCities: 0,
        totalCities: 0
      };
    }
    getCurrentSlot() {
      return this.level.schedule[this.currentSlotIndex] ?? this.level.schedule[0];
    }
    getProgress() {
      return this.totalHours > 0 ? Math.min(1, this.elapsedHours / this.totalHours) : 0;
    }
    resetStage() {
      this.grid = this.level.buildGrid();
      this.budgetM = this.level.budgetM;
      this.spentM = 0;
      this.simRunning = false;
      this.elapsedHours = 0;
      this.currentSlotIndex = 0;
      this.hourAccumulator = 0;
      this.sampleCount = 0;
      this.sumLightsOnPct = 0;
      this.sumCarbonG = 0;
      this.sumBillUsd = 0;
      this.stageFinished = false;
      this.stagePassed = false;
      this.currentSeason = this.level.schedule[0].season;
      this.currentWeather = this.level.schedule[0].weather;
      this.evaluateInstantState(0);
    }
    canApplyTool(col, row, tool) {
      if (row < 0 || row >= this.level.rows || col < 0 || col >= this.level.cols) {
        return { ok: false, reason: "Out of bounds" };
      }
      const cell = this.grid[row][col];
      if (cell.terrain === "ocean") {
        return { ok: false, reason: "Cannot build in the ocean" };
      }
      if (tool === "demolish") {
        if (cell.locked) return { ok: false, reason: "Core city or starter node is locked" };
        if (cell.node === "none" && cell.wire === "none") {
          return { ok: false, reason: "Nothing to remove" };
        }
        return { ok: true };
      }
      const spec = TOOL_SPECS[tool];
      if (!this.level.unlockedTools.includes(tool)) {
        return { ok: false, reason: "Unlocked in a later stage" };
      }
      if (tool === "ac") {
        if (cell.terrain === "river") {
          return { ok: false, reason: "Use HVDC to cross the Great River" };
        }
        if (cell.terrain === "mountain") {
          return { ok: false, reason: "Route around Mountains via a Pass" };
        }
        if (cell.node !== "none") {
          return { ok: false, reason: "Tile already has a facility (auto-connects)" };
        }
        if (cell.wire === "ac") return { ok: false, reason: "AC line already here" };
        if (cell.wire === "hvdc") return { ok: false, reason: "HVDC line already here" };
        if (this.budgetM < spec.costM) return { ok: false, reason: "Not enough budget" };
        return { ok: true };
      }
      if (tool === "hvdc") {
        if (cell.terrain === "mountain") {
          return { ok: false, reason: "Route through Mountain Passes or over Rivers" };
        }
        if (cell.node !== "none") {
          return { ok: false, reason: "Tile already has a facility" };
        }
        if (cell.wire === "hvdc") return { ok: false, reason: "HVDC already here" };
        const netCost = cell.wire === "ac" ? spec.costM - TOOL_SPECS.ac.costM : spec.costM;
        if (this.budgetM < netCost) return { ok: false, reason: "Not enough budget" };
        return { ok: true };
      }
      if (cell.terrain !== "land") {
        return { ok: false, reason: "Facilities require flat land" };
      }
      if (cell.node !== "none") {
        return { ok: false, reason: "Tile occupied" };
      }
      if (this.budgetM < spec.costM) return { ok: false, reason: "Not enough budget" };
      return { ok: true };
    }
    applyTool(col, row, tool) {
      const check = this.canApplyTool(col, row, tool);
      if (!check.ok) {
        return { ok: false, changed: false, reason: check.reason, costDelta: 0 };
      }
      const cell = this.grid[row][col];
      if (tool === "demolish") {
        let refund = 0;
        if (cell.node !== "none") {
          const spec2 = TOOL_SPECS[cell.node];
          refund += Math.round((spec2?.costM ?? 10) * 0.8);
          cell.node = "none";
          cell.batteryChargeMWh = 0;
          cell.batteryCapacityMWh = 0;
        } else if (cell.wire !== "none") {
          const spec2 = TOOL_SPECS[cell.wire];
          refund += Math.round((spec2?.costM ?? 2) * 0.8);
          cell.wire = "none";
        }
        this.budgetM += refund;
        this.spentM = Math.max(0, this.spentM - refund);
        this.evaluateInstantState(0);
        return { ok: true, changed: true, costDelta: -refund };
      }
      const spec = TOOL_SPECS[tool];
      if (tool === "ac") {
        cell.wire = "ac";
        this.budgetM -= spec.costM;
        this.spentM += spec.costM;
      } else if (tool === "hvdc") {
        const netCost = cell.wire === "ac" ? spec.costM - TOOL_SPECS.ac.costM : spec.costM;
        cell.wire = "hvdc";
        this.budgetM -= netCost;
        this.spentM += netCost;
      } else {
        cell.wire = "none";
        cell.node = tool;
        if (tool === "battery") {
          cell.batteryCapacityMWh = spec.capacityMWh ?? 240;
          cell.batteryChargeMWh = Math.round(cell.batteryCapacityMWh * 0.55);
        }
        this.budgetM -= spec.costM;
        this.spentM += spec.costM;
      }
      this.evaluateInstantState(0);
      return { ok: true, changed: true, costDelta: spec.costM };
    }
    isConductive(cell) {
      return cell.wire !== "none" || cell.node !== "none";
    }
    step(dtSeconds) {
      if (this.alertCooldown > 0) {
        this.alertCooldown = Math.max(0, this.alertCooldown - dtSeconds);
      }
      if (!this.simRunning || this.stageFinished) {
        this.evaluateInstantState(0);
        return;
      }
      const hoursDelta = dtSeconds * 1.6 * this.simSpeed;
      this.hourAccumulator += hoursDelta;
      const stepH = 0.5;
      while (this.hourAccumulator >= stepH && !this.stageFinished) {
        this.hourAccumulator -= stepH;
        this.advanceHours(stepH);
      }
    }
    advanceHours(deltaH) {
      this.elapsedHours = Math.min(this.totalHours, this.elapsedHours + deltaH);
      let acc = 0;
      let newSlotIdx = 0;
      for (let i = 0; i < this.level.schedule.length; i++) {
        acc += this.level.schedule[i].durationHours;
        if (this.elapsedHours < acc || i === this.level.schedule.length - 1) {
          newSlotIdx = i;
          break;
        }
      }
      if (newSlotIdx !== this.currentSlotIndex) {
        this.currentSlotIndex = newSlotIdx;
        const slot = this.level.schedule[newSlotIdx];
        this.currentSeason = slot.season;
        this.currentWeather = slot.weather;
        this.callbacks.onSeasonChange?.(slot.season, slot);
      }
      this.evaluateInstantState(deltaH);
      this.sampleCount += 1;
      this.sumLightsOnPct += this.metrics.instantLightsOnPct;
      this.sumCarbonG += this.metrics.carbonIntensity;
      this.sumBillUsd += this.metrics.householdBill;
      this.metrics.lightsOnPct = this.sumLightsOnPct / this.sampleCount;
      if (this.metrics.instantLightsOnPct < 90 && this.alertCooldown <= 0) {
        this.alertCooldown = 4;
        this.callbacks.onAlert?.("Grid shortfall! Add storage, wind, or firm baseload.");
      }
      if (this.elapsedHours >= this.totalHours) {
        this.finishStage();
      }
    }
    finishStage() {
      this.stageFinished = true;
      this.simRunning = false;
      const avgLights = this.sampleCount > 0 ? this.sumLightsOnPct / this.sampleCount : this.metrics.instantLightsOnPct;
      const avgCarbon = this.sampleCount > 0 ? this.sumCarbonG / this.sampleCount : this.metrics.carbonIntensity;
      const avgBill = this.sampleCount > 0 ? this.sumBillUsd / this.sampleCount : this.metrics.householdBill;
      this.metrics.lightsOnPct = avgLights;
      this.metrics.carbonIntensity = avgCarbon;
      this.metrics.householdBill = avgBill;
      const t = this.level.targets;
      const passed = avgLights >= t.minLightsOnPct && avgCarbon <= t.maxCarbonG && avgBill <= t.maxBillUsd;
      this.stagePassed = passed;
      const reliabilityPts = Math.round(Math.max(0, Math.min(100, avgLights)) * 5);
      const carbonPts = Math.round(Math.max(0, 100 - avgCarbon * 2) * 3);
      const billPts = Math.round(Math.max(0, 140 - avgBill) * 3);
      const budgetBonus = Math.min(150, Math.round(this.budgetM * 1.5));
      this.lastScore = passed ? reliabilityPts + carbonPts + billPts + budgetBonus : Math.round(reliabilityPts * 0.5);
      let stars = 0;
      if (passed) {
        stars = 1;
        if (avgLights >= 99.5 && avgCarbon <= t.maxCarbonG * 0.75) stars = 2;
        if (avgLights >= 99.9 && avgCarbon <= t.maxCarbonG * 0.5 && avgBill <= t.maxBillUsd * 0.92) {
          stars = 3;
        }
      }
      this.lastStars = stars;
      this.callbacks.onStageComplete?.(passed, this.lastScore, stars);
    }
    evaluateInstantState(deltaH) {
      const slot = this.getCurrentSlot();
      const rows = this.level.rows;
      const cols = this.level.cols;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = this.grid[r][c];
          cell.componentId = -1;
          cell.currentOutputMW = 0;
          cell.currentDemandMW = 0;
          cell.suppliedMW = 0;
          cell.fossilBackupMW = 0;
          cell.batteryFlowMW = 0;
          cell.powered = false;
        }
      }
      const components = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const start = this.grid[r][c];
          if (!this.isConductive(start) || start.componentId !== -1) continue;
          const compId = components.length;
          const comp = [];
          const queue = [start];
          start.componentId = compId;
          while (queue.length > 0) {
            const cur = queue.shift();
            comp.push(cur);
            for (const [dc, dr] of DIRS) {
              const nc = cur.col + dc;
              const nr = cur.row + dr;
              if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
              const nb = this.grid[nr][nc];
              if (nb.componentId === -1 && this.isConductive(nb)) {
                nb.componentId = compId;
                queue.push(nb);
              }
            }
          }
          components.push(comp);
        }
      }
      const daylightWave = this.simRunning ? 0.72 + 0.28 * Math.sin(this.elapsedHours / 12 * Math.PI * 2 + 0.6) : 1;
      let totalSolarMW = 0;
      let totalWindMW = 0;
      let totalNuclearMW = 0;
      let totalBatteryFlowMW = 0;
      let totalBatteryCharge = 0;
      let totalBatteryCap = 0;
      let totalDemandMW = 0;
      let totalSuppliedCleanAndBackupMW = 0;
      let totalFossilMW = 0;
      let curtailedMW = 0;
      let connectedCities = 0;
      let totalCities = 0;
      const compDominantColor = [];
      const compIntensity = [];
      for (let id = 0; id < components.length; id++) {
        const comp = components[id];
        let compSolar = 0;
        let compWind = 0;
        let compNuclear = 0;
        let compDemand = 0;
        let hasHvdc = false;
        const cities = [];
        const batteries = [];
        for (const cell of comp) {
          if (cell.wire === "hvdc") hasHvdc = true;
          if (cell.node === "solar") {
            const out = (TOOL_SPECS.solar.outputMW ?? 55) * REGION_SOLAR_BONUS[cell.region] * slot.solarMult * daylightWave;
            cell.currentOutputMW = out;
            compSolar += out;
          } else if (cell.node === "wind") {
            const out = (TOOL_SPECS.wind.outputMW ?? 60) * REGION_WIND_BONUS[cell.region] * slot.windMult;
            cell.currentOutputMW = out;
            compWind += out;
          } else if (cell.node === "nuclear") {
            const out = TOOL_SPECS.nuclear.outputMW ?? 85;
            cell.currentOutputMW = out;
            compNuclear += out;
          } else if (cell.node === "battery") {
            batteries.push(cell);
          } else if (cell.node === "city") {
            const dem = (cell.baseDemandMW ?? 40) * slot.demandMult;
            cell.currentDemandMW = dem;
            compDemand += dem;
            cities.push(cell);
          }
        }
        const hvdcBonus = hasHvdc && this.hvdcPriorityBalance && this.level.unlockedOpsTools.hvdcBalance ? 1.08 : 1;
        const compCleanGen = (compSolar + compWind + compNuclear) * hvdcBonus;
        let netBalance = compCleanGen - compDemand;
        let compBatFlow = 0;
        let compFossil = 0;
        let compCurtailed = 0;
        if (netBalance >= 0) {
          let remainingSurplus = netBalance;
          for (const bat of batteries) {
            const maxRate = TOOL_SPECS.battery.outputMW ?? 45;
            const headroomMWh = Math.max(0, bat.batteryCapacityMWh - bat.batteryChargeMWh);
            const canAcceptMW = deltaH > 0 ? Math.min(maxRate, headroomMWh / deltaH) : Math.min(maxRate, headroomMWh);
            const chargeMW = Math.min(remainingSurplus, canAcceptMW);
            bat.batteryFlowMW = chargeMW;
            if (deltaH > 0) {
              bat.batteryChargeMWh = Math.min(
                bat.batteryCapacityMWh,
                bat.batteryChargeMWh + chargeMW * deltaH
              );
            }
            remainingSurplus -= chargeMW;
            compBatFlow += chargeMW;
          }
          compCurtailed = Math.max(0, remainingSurplus);
        } else {
          let deficit = -netBalance;
          const reserveRatio = this.level.unlockedOpsTools.reserve ? this.storageReservePct / 100 : 0;
          for (const bat of batteries) {
            if (deficit <= 0.01) break;
            const maxRate = TOOL_SPECS.battery.outputMW ?? 45;
            const floorMWh = bat.batteryCapacityMWh * reserveRatio;
            const availMWh = Math.max(0, bat.batteryChargeMWh - floorMWh);
            const canGiveMW = deltaH > 0 ? Math.min(maxRate, availMWh / deltaH) : Math.min(maxRate, availMWh);
            const giveMW = Math.min(deficit, canGiveMW);
            bat.batteryFlowMW -= giveMW;
            if (deltaH > 0) {
              bat.batteryChargeMWh = Math.max(0, bat.batteryChargeMWh - giveMW * deltaH);
            }
            deficit -= giveMW;
            compBatFlow -= giveMW;
          }
          if (deficit > 0.01) {
            for (const bat of batteries) {
              if (deficit <= 0.01) break;
              const maxRate = TOOL_SPECS.battery.outputMW ?? 45;
              const alreadyUsed = Math.abs(bat.batteryFlowMW);
              const remRate = Math.max(0, maxRate - alreadyUsed);
              const availMWh = Math.max(0, bat.batteryChargeMWh);
              const canGiveMW = deltaH > 0 ? Math.min(remRate, availMWh / deltaH) : Math.min(remRate, availMWh);
              const giveMW = Math.min(deficit, canGiveMW);
              bat.batteryFlowMW -= giveMW;
              if (deltaH > 0) {
                bat.batteryChargeMWh = Math.max(0, bat.batteryChargeMWh - giveMW * deltaH);
              }
              deficit -= giveMW;
              compBatFlow -= giveMW;
            }
          }
          if (deficit > 0.01 && comp.length > 1) {
            const maxBackup = compDemand * 0.45;
            compFossil = Math.min(deficit, maxBackup);
            deficit -= compFossil;
          }
        }
        const totalAvailableForCities = compCleanGen + Math.max(0, -compBatFlow) + compFossil;
        const serveRatio = compDemand > 0 ? Math.min(1, totalAvailableForCities / compDemand) : 1;
        const hasAnyGen = compCleanGen > 0.5 || compBatFlow < -0.5;
        for (const city of cities) {
          totalCities++;
          const supplied = city.currentDemandMW * serveRatio;
          city.suppliedMW = supplied;
          city.fossilBackupMW = compDemand > 0 ? compFossil * (city.currentDemandMW / compDemand) : 0;
          city.powered = serveRatio >= 0.96 && hasAnyGen;
          if (hasAnyGen && comp.length > 1) connectedCities++;
          totalSuppliedCleanAndBackupMW += supplied;
        }
        for (const bat of batteries) {
          totalBatteryCharge += bat.batteryChargeMWh;
          totalBatteryCap += bat.batteryCapacityMWh;
          bat.powered = comp.length > 1;
        }
        for (const cell of comp) {
          if (cell.node !== "city" && cell.node !== "battery") {
            cell.powered = compCleanGen > 0.5;
          }
        }
        totalSolarMW += compSolar;
        totalWindMW += compWind;
        totalNuclearMW += compNuclear;
        totalBatteryFlowMW += compBatFlow;
        totalDemandMW += compDemand;
        totalFossilMW += compFossil;
        curtailedMW += compCurtailed;
        let domColor = "#22d3ee";
        if (compBatFlow < -5) domColor = "#c084fc";
        else if (compNuclear >= compSolar && compNuclear >= compWind && compNuclear > 0) {
          domColor = "#34d399";
        } else if (compSolar >= compWind && compSolar > 0) {
          domColor = "#fbbf24";
        } else if (compWind > 0) {
          domColor = "#38bdf8";
        }
        compDominantColor.push(domColor);
        compIntensity.push(
          compDemand > 0 ? Math.min(1, (compCleanGen + Math.abs(compBatFlow)) / Math.max(25, compDemand)) : compCleanGen > 0 ? 0.45 : 0
        );
      }
      const edges = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const a = this.grid[r][c];
          if (!this.isConductive(a)) continue;
          const neighbors = [
            [c + 1, r],
            [c, r + 1]
          ];
          for (const [nc, nr] of neighbors) {
            if (nr >= rows || nc >= cols) continue;
            const b = this.grid[nr][nc];
            if (!this.isConductive(b)) continue;
            const isHvdc = a.wire === "hvdc" || b.wire === "hvdc";
            const intensity = compIntensity[a.componentId] ?? 0;
            const color = isHvdc ? "#e879f9" : compDominantColor[a.componentId] ?? "#22d3ee";
            let dir = 1;
            if (b.node === "solar" || b.node === "wind" || b.node === "nuclear") dir = -1;
            if (a.node === "city") dir = -1;
            edges.push({
              c1: c,
              r1: r,
              c2: nc,
              r2: nr,
              wire: isHvdc ? "hvdc" : "ac",
              intensity,
              color,
              direction: dir
            });
          }
        }
      }
      this.flowEdges = edges;
      const instantLightsOnPct = totalDemandMW > 0 ? Math.min(100, totalSuppliedCleanAndBackupMW / totalDemandMW * 100) : 100;
      const cleanDelivered = Math.max(0, totalSuppliedCleanAndBackupMW - totalFossilMW);
      const totalDelivered = Math.max(1, totalSuppliedCleanAndBackupMW);
      let carbonIntensity = (cleanDelivered * 8 + totalFossilMW * 560) / totalDelivered;
      if (instantLightsOnPct < 50) {
        carbonIntensity = Math.max(carbonIntensity, 360 - instantLightsOnPct * 4);
      }
      const baseGridCost = 62;
      const capexPerMW = totalDemandMW > 0 ? this.spentM / Math.max(60, totalDemandMW) * 22 : 0;
      const fossilSurcharge = totalDemandMW > 0 ? totalFossilMW / totalDemandMW * 95 : 0;
      const curtailmentWaste = totalDemandMW > 0 ? Math.min(18, curtailedMW / totalDemandMW * 10) : 0;
      const blackoutPenalty = Math.max(0, 100 - instantLightsOnPct) * 0.45;
      const householdBill = Math.max(
        52,
        Math.round(baseGridCost + capexPerMW + fossilSurcharge + curtailmentWaste + blackoutPenalty)
      );
      this.metrics = {
        lightsOnPct: this.sampleCount > 0 ? this.sumLightsOnPct / this.sampleCount : instantLightsOnPct,
        instantLightsOnPct,
        carbonIntensity: Math.round(carbonIntensity),
        householdBill,
        totalCleanMW: Math.round(totalSolarMW + totalWindMW + totalNuclearMW),
        totalSolarMW: Math.round(totalSolarMW),
        totalWindMW: Math.round(totalWindMW),
        totalNuclearMW: Math.round(totalNuclearMW),
        totalBatteryFlowMW: Math.round(totalBatteryFlowMW),
        totalBatteryPct: totalBatteryCap > 0 ? Math.round(totalBatteryCharge / totalBatteryCap * 100) : 0,
        totalDemandMW: Math.round(totalDemandMW),
        totalFossilMW: Math.round(totalFossilMW),
        curtailedMW: Math.round(curtailedMW),
        connectedCities,
        totalCities
      };
    }
  };

  // src/ui/HudController.ts
  var SEASON_META = {
    spring: { label: "SPRING", icon: "\u{1F331}", color: "#34d399" },
    summer: { label: "SUMMER", icon: "\u2600\uFE0F", color: "#fbbf24" },
    autumn: { label: "AUTUMN", icon: "\u{1F342}", color: "#fb923c" },
    winter: { label: "WINTER", icon: "\u2744\uFE0F", color: "#7dd3fc" }
  };
  var TOOL_ORDER = [
    "ac",
    "hvdc",
    "solar",
    "wind",
    "nuclear",
    "battery",
    "demolish"
  ];
  var HudController = class {
    root;
    cb;
    isCoarsePointer = false;
    // Cached DOM references
    titleOverlay;
    titleStagesEl;
    hudLayer;
    stageLabelEl;
    seasonBadgeEl;
    progressFillEl;
    lightsValEl;
    carbonValEl;
    billValEl;
    budgetValEl;
    muteBtnEl;
    opsBarEl;
    forecastListEl;
    reserveBtnEl;
    hvdcBtnEl;
    tutorialBannerEl;
    tutorialTitleEl;
    tutorialTextEl;
    toastEl;
    toolButtons = /* @__PURE__ */ new Map();
    runBtnEl;
    speedBtnEl;
    conceptModalEl;
    conceptBodyEl;
    guideModalEl;
    guideListEl;
    resultModalEl;
    resultBodyEl;
    toastTimer = 0;
    conceptQueue = [];
    modalOpen = false;
    constructor(root, cb) {
      this.root = root;
      this.cb = cb;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.buildDom();
    }
    buildDom() {
      this.root.innerHTML = `
      <div class="title-overlay" id="titleOverlay">
        <div class="title-card">
          <div class="title-eyebrow">CLIMATE &amp; CLEAN GRID SIMULATOR</div>
          <h1 class="title-heading">GRID SYMPHONY <span>2050</span></h1>
          <p class="title-sub">
            Wire solar, wind, batteries, firm nuclear baseload, and cross-border HVDC lines across four seasons to keep every city lit with near-zero carbon and low family bills.
          </p>
          <div class="title-pillars">
            <span class="pillar" style="--c:#22d3ee">100% Lights On</span>
            <span class="pillar" style="--c:#34d399">Zero-Carbon Grid</span>
            <span class="pillar" style="--c:#fbbf24">Low Family Bills</span>
          </div>
          <button class="btn-primary btn-start" id="startBtn" type="button">PLAY MISSION</button>
          <div class="title-stages" id="titleStages"></div>
        </div>
      </div>

      <div class="hud-layer hidden" id="hudLayer">
        <div class="hud-header-stack">
          <header class="hud-top">
            <div class="hud-left">
              <div class="stage-pill" id="stageLabel">STAGE 1</div>
              <div class="season-pill" id="seasonBadge">\u{1F331} SPRING</div>
              <div class="progress-track" title="Season Progress">
                <div class="progress-fill" id="progressFill"></div>
              </div>
            </div>

            <div class="hud-metrics">
              <div class="metric-chip" title="Percentage of city electricity demand kept on">
                <span class="m-label">LIGHTS ON</span>
                <span class="m-val" id="lightsVal">100%</span>
              </div>
              <div class="metric-chip" title="Grams of CO2 emitted per kilowatt-hour (lower is cleaner)">
                <span class="m-label">CARBON</span>
                <span class="m-val" id="carbonVal">8g</span>
              </div>
              <div class="metric-chip" title="Average monthly household electricity bill">
                <span class="m-label">BILL</span>
                <span class="m-val" id="billVal">$74/mo</span>
              </div>
              <div class="metric-chip budget-chip" title="Available grid construction budget">
                <span class="m-label">BUDGET</span>
                <span class="m-val" id="budgetVal">$70M</span>
              </div>
            </div>

            <div class="hud-actions">
              <button class="icon-btn" id="guideBtn" type="button" title="Grid Guide &amp; Glossary">?</button>
              <button class="icon-btn" id="muteBtn" type="button" title="Toggle Sound">\u{1F50A}</button>
              <button class="icon-btn" id="resetBtn" type="button" title="Reset Stage">\u21BA</button>
            </div>
          </header>

          <div class="ops-bar hidden" id="opsBar">
            <div class="forecast-list" id="forecastList"></div>
            <div class="ops-toggles">
              <button class="ops-btn hidden" id="reserveBtn" type="button">Reserve: 20%</button>
              <button class="ops-btn hidden" id="hvdcBtn" type="button">HVDC Share: ON</button>
            </div>
          </div>
        </div>

        <div class="toast hidden" id="toast"></div>

        <div class="hud-footer-stack">
          <div class="tutorial-banner hidden" id="tutorialBanner">
            <div class="tut-content">
              <div class="tut-title" id="tutorialTitle">Step 1</div>
              <div class="tut-text" id="tutorialText"></div>
            </div>
            <button class="btn-ghost btn-sm" id="skipTutBtn" type="button">Skip</button>
          </div>

          <footer class="hud-dock">
            <div class="tool-bar" id="toolBar"></div>
            <div class="sim-controls">
              <button class="btn-speed" id="speedBtn" type="button" title="Simulation Speed">1x</button>
              <button class="btn-run" id="runBtn" type="button">\u25B6 Run Season</button>
            </div>
          </footer>
        </div>
      </div>

      <div class="modal-backdrop hidden" id="conceptModal">
        <div class="modal-card" id="conceptBody"></div>
      </div>

      <div class="modal-backdrop hidden" id="guideModal">
        <div class="modal-card modal-wide">
          <div class="modal-header">
            <h2>Grid Symphony Guide</h2>
            <button class="icon-btn" id="closeGuideBtn" type="button">\u2715</button>
          </div>
          <p class="guide-intro">Plain-English guide to every clean-energy system in your continental grid:</p>
          <div class="guide-list" id="guideList"></div>
          <div class="modal-footer">
            <button class="btn-primary" id="closeGuideFooterBtn" type="button">Back to Grid</button>
          </div>
        </div>
      </div>

      <div class="modal-backdrop hidden" id="resultModal">
        <div class="modal-card" id="resultBody"></div>
      </div>
    `;
      this.titleOverlay = this.root.querySelector("#titleOverlay");
      this.titleStagesEl = this.root.querySelector("#titleStages");
      this.hudLayer = this.root.querySelector("#hudLayer");
      this.stageLabelEl = this.root.querySelector("#stageLabel");
      this.seasonBadgeEl = this.root.querySelector("#seasonBadge");
      this.progressFillEl = this.root.querySelector("#progressFill");
      this.lightsValEl = this.root.querySelector("#lightsVal");
      this.carbonValEl = this.root.querySelector("#carbonVal");
      this.billValEl = this.root.querySelector("#billVal");
      this.budgetValEl = this.root.querySelector("#budgetVal");
      this.muteBtnEl = this.root.querySelector("#muteBtn");
      this.opsBarEl = this.root.querySelector("#opsBar");
      this.forecastListEl = this.root.querySelector("#forecastList");
      this.reserveBtnEl = this.root.querySelector("#reserveBtn");
      this.hvdcBtnEl = this.root.querySelector("#hvdcBtn");
      this.tutorialBannerEl = this.root.querySelector("#tutorialBanner");
      this.tutorialTitleEl = this.root.querySelector("#tutorialTitle");
      this.tutorialTextEl = this.root.querySelector("#tutorialText");
      this.toastEl = this.root.querySelector("#toast");
      this.runBtnEl = this.root.querySelector("#runBtn");
      this.speedBtnEl = this.root.querySelector("#speedBtn");
      this.conceptModalEl = this.root.querySelector("#conceptModal");
      this.conceptBodyEl = this.root.querySelector("#conceptBody");
      this.guideModalEl = this.root.querySelector("#guideModal");
      this.guideListEl = this.root.querySelector("#guideList");
      this.resultModalEl = this.root.querySelector("#resultModal");
      this.resultBodyEl = this.root.querySelector("#resultBody");
      const toolBar = this.root.querySelector("#toolBar");
      for (const id of TOOL_ORDER) {
        const spec = TOOL_SPECS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tool-btn";
        btn.style.setProperty("--tc", spec.color);
        btn.title = `${spec.name}: ${spec.summary}`;
        btn.innerHTML = `
        <span class="tool-key">${spec.hotkey}</span>
        <span class="tool-name">${spec.shortName}</span>
        <span class="tool-cost">${spec.costM > 0 ? `$${spec.costM}M` : "80%"}</span>
      `;
        btn.addEventListener("click", () => this.cb.onSelectTool(id));
        toolBar.appendChild(btn);
        this.toolButtons.set(id, btn);
      }
      this.root.querySelector("#startBtn").addEventListener("click", () => {
        this.cb.onStartGame();
      });
      this.runBtnEl.addEventListener("click", () => this.cb.onToggleSim());
      this.speedBtnEl.addEventListener("click", () => this.cb.onToggleSpeed());
      this.root.querySelector("#resetBtn").addEventListener("click", () => this.cb.onResetStage());
      this.muteBtnEl.addEventListener("click", () => this.cb.onToggleMute());
      this.reserveBtnEl.addEventListener("click", () => this.cb.onCycleReserve());
      this.hvdcBtnEl.addEventListener("click", () => this.cb.onToggleHvdcBalance());
      this.root.querySelector("#skipTutBtn").addEventListener("click", () => this.cb.onSkipTutorial());
      const openGuide = () => {
        this.renderGuideList();
        this.guideModalEl.classList.remove("hidden");
        this.modalOpen = true;
      };
      const closeGuide = () => {
        this.guideModalEl.classList.add("hidden");
        this.modalOpen = !this.conceptModalEl.classList.contains("hidden") || !this.resultModalEl.classList.contains("hidden");
        this.cb.onDismissModal();
      };
      this.root.querySelector("#guideBtn").addEventListener("click", openGuide);
      this.root.querySelector("#closeGuideBtn").addEventListener("click", closeGuide);
      this.root.querySelector("#closeGuideFooterBtn").addEventListener("click", closeGuide);
    }
    setScreen(screen, unlockedStage, stageStars) {
      if (screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.hudLayer.classList.add("hidden");
        this.resultModalEl.classList.add("hidden");
        this.conceptModalEl.classList.add("hidden");
        this.guideModalEl.classList.add("hidden");
        this.modalOpen = false;
        this.renderTitleStages(unlockedStage, stageStars);
      } else {
        this.titleOverlay.classList.add("hidden");
        this.hudLayer.classList.remove("hidden");
      }
    }
    renderTitleStages(unlockedStage, stageStars) {
      this.titleStagesEl.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const unlocked = idx <= unlockedStage;
        const stars = stageStars[lvl.id] ?? 0;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `stage-chip ${unlocked ? "" : "locked"}`;
        btn.disabled = !unlocked;
        const starStr = stars > 0 ? " " + "\u2605".repeat(stars) : "";
        btn.textContent = unlocked ? `Stage ${lvl.id}${starStr}` : `\u{1F512} Stage ${lvl.id}`;
        btn.addEventListener("click", () => this.cb.onStartGame(idx));
        this.titleStagesEl.appendChild(btn);
      });
    }
    queueConcepts(conceptIds) {
      for (const id of conceptIds) {
        const entry = CONCEPTS[id];
        if (entry && !this.conceptQueue.some((c) => c.id === id)) {
          this.conceptQueue.push(entry);
        }
      }
      if (this.conceptModalEl.classList.contains("hidden") && this.conceptQueue.length > 0) {
        this.showNextConcept();
      }
    }
    showNextConcept() {
      const next = this.conceptQueue.shift();
      if (!next) {
        this.conceptModalEl.classList.add("hidden");
        this.modalOpen = !this.guideModalEl.classList.contains("hidden") || !this.resultModalEl.classList.contains("hidden");
        this.cb.onDismissModal();
        return;
      }
      this.modalOpen = true;
      this.conceptBodyEl.innerHTML = `
      <div class="concept-badge" style="--c:${next.color}">${next.badge}</div>
      <h2 class="concept-title">${next.title}</h2>
      <p class="concept-def">${next.simpleDef}</p>
      <div class="concept-box">
        <strong>Everyday Picture:</strong> ${next.analogy}
      </div>
      <div class="concept-why">
        <strong>Why It Matters:</strong> ${next.whyItMatters}
      </div>
      <div class="modal-footer">
        <button class="btn-primary" id="conceptNextBtn" type="button">
          ${this.conceptQueue.length > 0 ? "Next Tip \u2192" : "Got It!"}
        </button>
      </div>
    `;
      this.conceptModalEl.classList.remove("hidden");
      this.conceptBodyEl.querySelector("#conceptNextBtn").addEventListener("click", () => {
        this.showNextConcept();
      });
    }
    renderGuideList() {
      this.guideListEl.innerHTML = Object.values(CONCEPTS).map(
        (c) => `
        <div class="guide-item" style="--c:${c.color}">
          <div class="guide-item-head">
            <span class="concept-badge sm" style="--c:${c.color}">${c.badge}</span>
            <strong>${c.title}</strong>
          </div>
          <p>${c.simpleDef}</p>
          <p class="guide-analogy"><em>${c.analogy}</em></p>
        </div>
      `
      ).join("");
    }
    showToast(msg, duration = 2.6) {
      this.toastEl.textContent = msg;
      this.toastEl.classList.remove("hidden");
      this.toastTimer = duration;
    }
    showResult(sim, passed, score, stars, hasNextStage) {
      this.modalOpen = true;
      const t = sim.level.targets;
      const m = sim.metrics;
      const lightsOk = m.lightsOnPct >= t.minLightsOnPct;
      const carbonOk = m.carbonIntensity <= t.maxCarbonG;
      const billOk = m.householdBill <= t.maxBillUsd;
      const starHtml = passed ? `<div class="result-stars">${"\u2605".repeat(stars)}${"\u2606".repeat(3 - stars)}</div>` : "";
      this.resultBodyEl.innerHTML = `
      <div class="concept-badge" style="--c:${passed ? "#34d399" : "#fb7185"}">
        ${passed ? hasNextStage ? "STAGE CLEARED" : "2050 SYMPHONY COMPLETE!" : "GRID NEEDS TUNING"}
      </div>
      <h2 class="concept-title">${sim.level.title}</h2>
      ${starHtml}
      <div class="result-grid">
        <div class="res-row ${lightsOk ? "ok" : "bad"}">
          <span>Lights On</span>
          <strong>${m.lightsOnPct.toFixed(1)}%</strong>
          <small>Goal \u2265 ${t.minLightsOnPct}%</small>
        </div>
        <div class="res-row ${carbonOk ? "ok" : "bad"}">
          <span>Carbon Intensity</span>
          <strong>${Math.round(m.carbonIntensity)} gCO\u2082/kWh</strong>
          <small>Goal \u2264 ${t.maxCarbonG} g</small>
        </div>
        <div class="res-row ${billOk ? "ok" : "bad"}">
          <span>Household Bill</span>
          <strong>$${Math.round(m.householdBill)}/mo</strong>
          <small>Goal \u2264 $${t.maxBillUsd}/mo</small>
        </div>
      </div>
      <p class="result-tip">
        ${passed ? `Score: ${score} pts. Your clean-energy mix kept families powered cleanly and affordably!` : !lightsOk ? "Tip: Connect every city and add Battery Storage or Firm Baseload so power stays on during cloudy or winter hours." : !carbonOk ? "Tip: Fossil backup kicked in during renewable dips. Add more Battery Storage, Wind, or Nuclear Baseload!" : "Tip: Monthly bills ran high. Blend cheaper Solar & Wind with HVDC sharing instead of overbuilding expensive plants."}
      </p>
      <div class="modal-footer">
        <button class="btn-ghost" id="retryBtn" type="button">Retry Stage</button>
        ${passed && hasNextStage ? `<button class="btn-primary" id="nextStageBtn" type="button">Next Stage \u2192</button>` : passed ? `<button class="btn-primary" id="replayAllBtn" type="button">Play Again</button>` : ""}
      </div>
    `;
      this.resultModalEl.classList.remove("hidden");
      this.resultBodyEl.querySelector("#retryBtn").addEventListener("click", () => {
        this.resultModalEl.classList.add("hidden");
        this.modalOpen = false;
        this.cb.onResetStage();
      });
      this.resultBodyEl.querySelector("#nextStageBtn")?.addEventListener("click", () => {
        this.resultModalEl.classList.add("hidden");
        this.modalOpen = false;
        this.cb.onNextStage();
      });
      this.resultBodyEl.querySelector("#replayAllBtn")?.addEventListener("click", () => {
        this.resultModalEl.classList.add("hidden");
        this.modalOpen = false;
        this.cb.onSelectStage(0);
      });
    }
    hideModals() {
      this.resultModalEl.classList.add("hidden");
      this.conceptModalEl.classList.add("hidden");
      this.guideModalEl.classList.add("hidden");
      this.conceptQueue = [];
      this.modalOpen = false;
    }
    update(sim, activeTool, tutorialStepIdx, muted, dt) {
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastEl.classList.add("hidden");
        }
      }
      const m = sim.metrics;
      const t = sim.level.targets;
      const sm = SEASON_META[sim.currentSeason];
      this.stageLabelEl.textContent = `STAGE ${sim.level.id}`;
      this.seasonBadgeEl.textContent = `${sm.icon} ${sm.label}`;
      this.seasonBadgeEl.style.borderColor = sm.color;
      this.seasonBadgeEl.style.color = sm.color;
      this.progressFillEl.style.width = `${Math.round(sim.getProgress() * 100)}%`;
      this.lightsValEl.textContent = `${m.lightsOnPct.toFixed(0)}%`;
      this.lightsValEl.className = `m-val ${m.lightsOnPct >= t.minLightsOnPct ? "good" : m.lightsOnPct >= 85 ? "warn" : "bad"}`;
      this.carbonValEl.textContent = `${Math.round(m.carbonIntensity)}g`;
      this.carbonValEl.className = `m-val ${m.carbonIntensity <= t.maxCarbonG ? "good" : m.carbonIntensity <= 120 ? "warn" : "bad"}`;
      this.billValEl.textContent = `$${Math.round(m.householdBill)}/mo`;
      this.billValEl.className = `m-val ${m.householdBill <= t.maxBillUsd ? "good" : "warn"}`;
      this.budgetValEl.textContent = `$${sim.budgetM}M`;
      this.muteBtnEl.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      const ops = sim.level.unlockedOpsTools;
      const anyOps = ops.forecast || ops.reserve || ops.hvdcBalance;
      this.opsBarEl.classList.toggle("hidden", !anyOps);
      if (anyOps) {
        if (ops.forecast) {
          const forecastHtml = sim.level.schedule.map((slot, idx) => {
            const sMeta = SEASON_META[slot.season];
            const active = idx === sim.currentSlotIndex ? "active" : idx < sim.currentSlotIndex ? "done" : "";
            return `<span class="fc-pill ${active}">${sMeta.icon} ${slot.label}</span>`;
          }).join("");
          if (this.forecastListEl.innerHTML !== forecastHtml) {
            this.forecastListEl.innerHTML = forecastHtml;
          }
        } else {
          this.forecastListEl.innerHTML = "";
        }
        this.reserveBtnEl.classList.toggle("hidden", !ops.reserve);
        if (ops.reserve) {
          this.reserveBtnEl.textContent = `Reserve: ${sim.storageReservePct}%`;
        }
        this.hvdcBtnEl.classList.toggle("hidden", !ops.hvdcBalance);
        if (ops.hvdcBalance) {
          this.hvdcBtnEl.textContent = `HVDC Share: ${sim.hvdcPriorityBalance ? "ON" : "OFF"}`;
          this.hvdcBtnEl.classList.toggle("active", sim.hvdcPriorityBalance);
        }
      }
      const tutStep = tutorialStepIdx >= 0 && tutorialStepIdx < STAGE1_TUTORIAL_STEPS.length ? STAGE1_TUTORIAL_STEPS[tutorialStepIdx] : null;
      for (const [id, btn] of this.toolButtons) {
        const unlocked = sim.level.unlockedTools.includes(id);
        btn.classList.toggle("hidden", !unlocked);
        btn.classList.toggle("active", id === activeTool);
        btn.classList.toggle("pulse-hint", Boolean(tutStep && tutStep.highlightTool === id));
      }
      this.runBtnEl.textContent = sim.simRunning ? "\u23F8 Pause" : sim.elapsedHours > 0 ? "\u25B6 Resume" : "\u25B6 Run Season";
      this.runBtnEl.classList.toggle("running", sim.simRunning);
      this.runBtnEl.classList.toggle("pulse-hint", Boolean(tutStep && tutStep.highlightRunButton));
      this.speedBtnEl.textContent = `${sim.simSpeed}x`;
      if (tutStep) {
        this.tutorialBannerEl.classList.remove("hidden");
        this.tutorialTitleEl.textContent = tutStep.title;
        this.tutorialTextEl.textContent = this.isCoarsePointer ? tutStep.touchInstruction : tutStep.instruction;
      } else {
        this.tutorialBannerEl.classList.add("hidden");
      }
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedStage: 0,
    bestScore: 0,
    stageStars: {},
    seenConcepts: []
  };
  var TOOL_HOTKEYS = {
    "1": "ac",
    "2": "hvdc",
    "3": "solar",
    "4": "wind",
    "5": "nuclear",
    "6": "battery",
    "7": "demolish"
  };
  var GridSymphonyApp = class {
    canvas;
    renderer;
    hud;
    sim;
    audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: "grid_symphony_muted"
    });
    screen = "title";
    stageIndex = 0;
    activeTool = "ac";
    tutorialStep = -1;
    totalScore = 0;
    saveData = structuredClone(DEFAULT_SAVE);
    audioLoaded = false;
    audioUnlocked = false;
    paused = false;
    // Pointer drag wiring state
    isDragging = false;
    dragTool = "ac";
    lastDragKey = "";
    // Frame loop
    lastTime = 0;
    rafId = 0;
    gamepadCooldown = 0;
    cursorCell = { col: 5, row: 5 };
    constructor() {
      this.canvas = document.getElementById("gameCanvas");
      const uiRoot = document.getElementById("uiRoot");
      this.renderer = new GridRenderer(this.canvas);
      this.sim = this.createSimForStage(LEVELS.length - 1);
      this.hud = new HudController(uiRoot, {
        onStartGame: (idx) => this.startGame(idx ?? this.stageIndex),
        onSelectTool: (tool) => this.selectTool(tool),
        onToggleSim: () => this.toggleSim(),
        onToggleSpeed: () => this.toggleSpeed(),
        onResetStage: () => this.resetCurrentStage(),
        onNextStage: () => this.startGame(Math.min(LEVELS.length - 1, this.stageIndex + 1)),
        onToggleMute: () => {
          this.unlockAudio();
          this.audio.toggleMute();
        },
        onCycleReserve: () => {
          this.playSfx("click");
          const next = this.sim.storageReservePct === 0 ? 20 : this.sim.storageReservePct === 20 ? 40 : 0;
          this.sim.storageReservePct = next;
          this.hud.showToast(`Battery Reserve set to ${next}%`);
        },
        onToggleHvdcBalance: () => {
          this.playSfx("click");
          this.sim.hvdcPriorityBalance = !this.sim.hvdcPriorityBalance;
          this.hud.showToast(
            this.sim.hvdcPriorityBalance ? "HVDC Cross-Border Sharing ON (+8% grid efficiency)" : "HVDC Cross-Border Sharing OFF"
          );
        },
        onSkipTutorial: () => {
          this.playSfx("click");
          this.tutorialStep = -1;
          this.renderer.highlightCells = [];
        },
        onDismissModal: () => {
          this.playSfx("click");
        },
        onSelectStage: (idx) => this.startGame(idx)
      });
      this.bindEvents();
      this.registerWindowHandle();
      this.bootstrapAsync();
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    async bootstrapAsync() {
      try {
        await document.fonts?.ready;
      } catch {
      }
      try {
        const raw = await loadState("grid_symphony_save", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            unlockedStage: Number.isFinite(raw.unlockedStage) ? Math.max(0, Math.min(LEVELS.length - 1, raw.unlockedStage)) : 0,
            bestScore: Number.isFinite(raw.bestScore) ? raw.bestScore : 0,
            stageStars: raw.stageStars && typeof raw.stageStars === "object" ? { ...raw.stageStars } : {},
            seenConcepts: Array.isArray(raw.seenConcepts) ? [...raw.seenConcepts] : []
          };
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
      registerAutoSave(() => ({ grid_symphony_save: this.saveData }), { intervalMs: 12e3 });
      this.hud.setScreen(this.screen, this.saveData.unlockedStage, this.saveData.stageStars);
      try {
        await this.audio.load({
          bgm: "assets/audio/bgm_symphony.mp3",
          wire: "assets/audio/sfx_wire.wav",
          build: "assets/audio/sfx_build.wav",
          remove: "assets/audio/sfx_remove.wav",
          season: "assets/audio/sfx_season.wav",
          alert: "assets/audio/sfx_alert.wav",
          victory: "assets/audio/sfx_victory.wav",
          click: "assets/audio/sfx_click.wav"
        });
        this.audioLoaded = true;
        if (this.audioUnlocked) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      } catch {
      }
    }
    unlockAudio() {
      if (this.audioUnlocked) return;
      this.audioUnlocked = true;
      this.audio.unlock();
      if (this.audioLoaded) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key) {
      if (!this.audioLoaded || !this.audioUnlocked) return;
      this.audio.playSfx(key, { jitter: 0.04 });
    }
    createSimForStage(idx) {
      const level = LEVELS[idx] ?? LEVELS[0];
      return new GridSim(level, {
        onSeasonChange: (_season, slot) => {
          this.playSfx("season");
          this.hud.showToast(`${slot.label}! Watch renewable output & storage.`, 3.2);
        },
        onAlert: (reason) => {
          this.playSfx("alert");
          this.hud.showToast(reason, 3);
        },
        onStageComplete: (passed, score, stars) => {
          if (passed) {
            this.playSfx("victory");
            this.totalScore += score;
            this.saveData.bestScore = Math.max(this.saveData.bestScore, this.totalScore);
            const prevStars = this.saveData.stageStars[level.id] ?? 0;
            this.saveData.stageStars[level.id] = Math.max(prevStars, stars);
            if (idx + 1 < LEVELS.length) {
              this.saveData.unlockedStage = Math.max(this.saveData.unlockedStage, idx + 1);
            }
            saveState("grid_symphony_save", this.saveData).catch(() => {
            });
            this.screen = idx + 1 < LEVELS.length ? "stage_clear" : "victory";
          } else {
            this.playSfx("alert");
            this.screen = "gameover";
          }
          this.hud.showResult(this.sim, passed, score, stars, idx + 1 < LEVELS.length);
          this.syncWindowState();
        }
      });
    }
    startGame(stageIdx) {
      this.unlockAudio();
      this.playSfx("click");
      this.stageIndex = Math.max(0, Math.min(LEVELS.length - 1, stageIdx));
      this.sim = this.createSimForStage(this.stageIndex);
      this.screen = "playing";
      this.activeTool = "ac";
      this.renderer.activeTool = "ac";
      this.hud.hideModals();
      this.hud.setScreen("playing", this.saveData.unlockedStage, this.saveData.stageStars);
      if (this.sim.level.tutorialEnabled) {
        this.tutorialStep = 0;
        this.updateTutorialHighlights();
      } else {
        this.tutorialStep = -1;
        this.renderer.highlightCells = [];
      }
      const unseen = this.sim.level.introConceptIds.filter(
        (id) => !this.saveData.seenConcepts.includes(id)
      );
      if (unseen.length > 0) {
        this.saveData.seenConcepts.push(...unseen);
        saveState("grid_symphony_save", this.saveData).catch(() => {
        });
        this.hud.queueConcepts(this.stageIndex === 0 ? [unseen[0]] : unseen);
      }
      this.syncWindowState();
    }
    resetCurrentStage() {
      this.playSfx("click");
      this.sim.resetStage();
      this.screen = "playing";
      this.hud.hideModals();
      if (this.sim.level.tutorialEnabled) {
        this.tutorialStep = 0;
        this.updateTutorialHighlights();
      }
      this.syncWindowState();
    }
    selectTool(tool) {
      if (!this.sim.level.unlockedTools.includes(tool)) return;
      this.unlockAudio();
      this.playSfx("click");
      this.activeTool = tool;
      this.renderer.activeTool = tool;
      if (tool === "battery" && !this.saveData.seenConcepts.includes("battery_storage")) {
        this.saveData.seenConcepts.push("battery_storage");
        this.hud.queueConcepts(["battery_storage"]);
      }
      this.syncWindowState();
    }
    toggleSim(forceRunning) {
      this.unlockAudio();
      if (this.sim.stageFinished) return;
      this.sim.simRunning = forceRunning !== void 0 ? forceRunning : !this.sim.simRunning;
      this.playSfx(this.sim.simRunning ? "season" : "click");
      if (this.sim.simRunning && this.tutorialStep === 2) {
        this.tutorialStep = -1;
        this.renderer.highlightCells = [];
      }
      this.syncWindowState();
    }
    toggleSpeed() {
      this.playSfx("click");
      this.sim.simSpeed = this.sim.simSpeed === 1 ? 2 : 1;
    }
    updateTutorialHighlights() {
      if (this.tutorialStep < 0 || this.tutorialStep >= STAGE1_TUTORIAL_STEPS.length) {
        this.renderer.highlightCells = [];
        return;
      }
      const step = STAGE1_TUTORIAL_STEPS[this.tutorialStep];
      this.renderer.highlightCells = step.highlightCells ?? [];
    }
    checkTutorialProgress() {
      if (this.tutorialStep < 0) return;
      if (this.tutorialStep === 0) {
        const solara = this.sim.grid[6]?.[7];
        if (solara && solara.powered) {
          this.tutorialStep = 1;
          this.updateTutorialHighlights();
          this.playSfx("season");
          this.hud.showToast("Solara City is lit! Now add a Battery for cloudy hours.");
        }
      } else if (this.tutorialStep === 1) {
        const solara = this.sim.grid[6]?.[7];
        let hasConnectedBat = false;
        for (const row of this.sim.grid) {
          for (const cell of row) {
            if (cell.node === "battery" && solara && cell.componentId === solara.componentId) {
              hasConnectedBat = true;
            }
          }
        }
        if (hasConnectedBat) {
          this.tutorialStep = 2;
          this.updateTutorialHighlights();
          this.playSfx("season");
          this.hud.showToast("Battery connected! Press Run Season to test your grid.");
        }
      }
    }
    applyToolAt(col, row, tool, silentFail = false) {
      const res = this.sim.applyTool(col, row, tool);
      if (res.ok && res.changed) {
        if (tool === "demolish") this.playSfx("remove");
        else if (tool === "ac" || tool === "hvdc") this.playSfx("wire");
        else this.playSfx("build");
        this.cursorCell = { col, row };
        navigator.vibrate?.(12);
        this.checkTutorialProgress();
        this.syncWindowState();
      } else if (!silentFail && res.reason) {
        this.hud.showToast(res.reason, 1.8);
      }
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
      this.canvas.addEventListener("pointerdown", (e) => {
        this.unlockAudio();
        if (this.screen !== "playing" || this.hud.modalOpen) return;
        const cell = this.renderer.screenToCell(e.clientX, e.clientY, this.sim.level.cols, this.sim.level.rows);
        if (!cell) return;
        this.isDragging = true;
        this.dragTool = e.button === 2 ? "demolish" : this.activeTool;
        this.lastDragKey = `${cell.col},${cell.row}`;
        this.applyToolAt(cell.col, cell.row, this.dragTool, false);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (this.screen !== "playing") return;
        const cell = this.renderer.screenToCell(e.clientX, e.clientY, this.sim.level.cols, this.sim.level.rows);
        this.renderer.hoveredCell = cell;
        if (this.isDragging && cell && !this.hud.modalOpen) {
          const key = `${cell.col},${cell.row}`;
          if (key !== this.lastDragKey) {
            this.lastDragKey = key;
            if (this.dragTool === "ac" || this.dragTool === "hvdc" || this.dragTool === "demolish") {
              this.applyToolAt(cell.col, cell.row, this.dragTool, true);
            }
          }
        }
      });
      const endDrag = () => {
        this.isDragging = false;
        this.lastDragKey = "";
      };
      window.addEventListener("pointerup", endDrag);
      window.addEventListener("pointercancel", endDrag);
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame(this.stageIndex);
          return;
        }
        if (this.screen !== "playing") return;
        if (this.hud.modalOpen) {
          if (e.key === "Escape" || e.key === "Enter") {
            this.hud.hideModals();
          }
          return;
        }
        if (TOOL_HOTKEYS[e.key]) {
          this.selectTool(TOOL_HOTKEYS[e.key]);
        } else if (e.key === " ") {
          e.preventDefault();
          this.toggleSim();
        } else if (e.key === "r" || e.key === "R") {
          this.resetCurrentStage();
        }
      });
    }
    pollHardwareGamepad(dt) {
      if (this.screen !== "playing" || this.hud.modalOpen) return;
      const pads = navigator.getGamepads?.();
      const gp = pads?.[0];
      if (!gp) return;
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      if (this.gamepadCooldown > 0) return;
      const axX = gp.axes[0] ?? 0;
      const axY = gp.axes[1] ?? 0;
      let dc = 0;
      let dr = 0;
      if (axX < -0.45 || gp.buttons[14]?.pressed) dc = -1;
      else if (axX > 0.45 || gp.buttons[15]?.pressed) dc = 1;
      if (axY < -0.45 || gp.buttons[12]?.pressed) dr = -1;
      else if (axY > 0.45 || gp.buttons[13]?.pressed) dr = 1;
      if (dc !== 0 || dr !== 0) {
        this.cursorCell.col = Math.max(0, Math.min(this.sim.level.cols - 1, this.cursorCell.col + dc));
        this.cursorCell.row = Math.max(0, Math.min(this.sim.level.rows - 1, this.cursorCell.row + dr));
        this.renderer.hoveredCell = { ...this.cursorCell };
        this.gamepadCooldown = 0.16;
      } else if (gp.buttons[0]?.pressed) {
        this.applyToolAt(this.cursorCell.col, this.cursorCell.row, this.activeTool, false);
        this.gamepadCooldown = 0.22;
      } else if (gp.buttons[1]?.pressed) {
        this.applyToolAt(this.cursorCell.col, this.cursorCell.row, "demolish", false);
        this.gamepadCooldown = 0.22;
      } else if (gp.buttons[9]?.pressed) {
        this.toggleSim();
        this.gamepadCooldown = 0.3;
      }
    }
    loop(now) {
      const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastTime) / 1e3));
      this.lastTime = now;
      if (!this.paused) {
        this.pollHardwareGamepad(dt);
        if (this.screen === "playing" && !this.hud.modalOpen) {
          this.sim.step(dt);
        }
        this.renderer.render(this.sim, dt);
        this.hud.update(
          this.sim,
          this.activeTool,
          this.tutorialStep,
          this.audio.isMuted(),
          dt
        );
        this.syncWindowState();
      }
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: this.totalScore,
          lives: 3,
          stage: this.stageIndex + 1,
          season: this.sim.currentSeason,
          weather: this.sim.currentWeather,
          simRunning: this.sim.simRunning,
          budgetM: this.sim.budgetM,
          lightsOnPct: this.sim.metrics.lightsOnPct,
          carbonIntensity: this.sim.metrics.carbonIntensity,
          householdBill: this.sim.metrics.householdBill,
          tutorialStep: this.tutorialStep,
          player: { x: this.cursorCell.col, y: this.cursorCell.row, tool: this.activeTool }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.sim.step(dt);
          }
          this.renderer.render(this.sim, dt);
          this.hud.update(this.sim, this.activeTool, this.tutorialStep, this.audio.isMuted(), dt);
          this.syncWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTime = performance.now();
        },
        startStage: (idx) => this.startGame(idx),
        toggleSim: (running) => this.toggleSim(running)
      };
    }
    syncWindowState() {
      if (!window.game) return;
      const s = window.game.state;
      s.screen = this.screen;
      s.score = this.totalScore;
      s.stage = this.stageIndex + 1;
      s.season = this.sim.currentSeason;
      s.weather = this.sim.currentWeather;
      s.simRunning = this.sim.simRunning;
      s.budgetM = this.sim.budgetM;
      s.lightsOnPct = Math.round(this.sim.metrics.lightsOnPct * 10) / 10;
      s.carbonIntensity = Math.round(this.sim.metrics.carbonIntensity);
      s.householdBill = Math.round(this.sim.metrics.householdBill);
      s.tutorialStep = this.tutorialStep;
      s.player = { x: this.cursorCell.col, y: this.cursorCell.row, tool: this.activeTool };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new GridSymphonyApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvZGF0YS9sZXZlbHMudHMiLCAiLi4vc3JjL3JlbmRlci9HcmlkUmVuZGVyZXIudHMiLCAiLi4vc3JjL3NpbS9HcmlkU2ltLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdEVudHJ5LCBUb29sU3BlYywgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVE9PTF9TUEVDUzogUmVjb3JkPHN0cmluZywgVG9vbFNwZWM+ID0ge1xuICBhYzoge1xuICAgIGlkOiAnYWMnLFxuICAgIG5hbWU6ICdBQyBUcmFuc21pc3Npb24gTGluZScsXG4gICAgc2hvcnROYW1lOiAnQUMgTGluZScsXG4gICAgY29zdE06IDIsXG4gICAgaG90a2V5OiAnMScsXG4gICAgY29sb3I6ICcjMjJkM2VlJyxcbiAgICBzdW1tYXJ5OiAnQ29ubmVjdHMgcG93ZXIgcGxhbnRzLCBiYXR0ZXJpZXMsIGFuZCBjaXRpZXMgYWNyb3NzIG9wZW4gbGFuZC4nLFxuICB9LFxuICBodmRjOiB7XG4gICAgaWQ6ICdodmRjJyxcbiAgICBuYW1lOiAnSFZEQyBJbnRlcmNvbm5lY3RvcicsXG4gICAgc2hvcnROYW1lOiAnSFZEQycsXG4gICAgY29zdE06IDYsXG4gICAgaG90a2V5OiAnMicsXG4gICAgY29sb3I6ICcjZTg3OWY5JyxcbiAgICBzdW1tYXJ5OiAnTG9uZy1kaXN0YW5jZSBzdXBlci1saW5lIHRoYXQgY3Jvc3NlcyByaXZlcnMgJiBtb3VudGFpbiBwYXNzZXMuJyxcbiAgfSxcbiAgc29sYXI6IHtcbiAgICBpZDogJ3NvbGFyJyxcbiAgICBuYW1lOiAnU29sYXIgRmFybScsXG4gICAgc2hvcnROYW1lOiAnU29sYXInLFxuICAgIGNvc3RNOiAxNCxcbiAgICBob3RrZXk6ICczJyxcbiAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgIHN1bW1hcnk6ICdVbHRyYS1jaGVhcCBkYXl0aW1lIHBvd2VyLiBTdHJvbmdlc3QgaW4gU3VuYmVsdCBTb3V0aCAmIFN1bW1lci4nLFxuICAgIG91dHB1dE1XOiA1NSxcbiAgfSxcbiAgd2luZDoge1xuICAgIGlkOiAnd2luZCcsXG4gICAgbmFtZTogJ1dpbmQgVHVyYmluZScsXG4gICAgc2hvcnROYW1lOiAnV2luZCcsXG4gICAgY29zdE06IDE4LFxuICAgIGhvdGtleTogJzQnLFxuICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgc3VtbWFyeTogJ0NoZWFwIGNsZWFuIGJyZWV6ZSBwb3dlci4gU3Ryb25nZXN0IG9uIFdpbmR5IENvYXN0ICYgQXV0dW1uL1dpbnRlci4nLFxuICAgIG91dHB1dE1XOiA2MCxcbiAgfSxcbiAgbnVjbGVhcjoge1xuICAgIGlkOiAnbnVjbGVhcicsXG4gICAgbmFtZTogJ0NsZWFuIEZpcm0gQmFzZWxvYWQnLFxuICAgIHNob3J0TmFtZTogJ051Y2xlYXInLFxuICAgIGNvc3RNOiA0MixcbiAgICBob3RrZXk6ICc1JyxcbiAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIHN1bW1hcnk6ICdOdWNsZWFyL0dlb3RoZXJtYWw6IDEwMCUgc3RlYWR5IDI0LzcgemVyby1jYXJib24gcG93ZXIgaW4gYWxsIHdlYXRoZXIuJyxcbiAgICBvdXRwdXRNVzogODUsXG4gIH0sXG4gIGJhdHRlcnk6IHtcbiAgICBpZDogJ2JhdHRlcnknLFxuICAgIG5hbWU6ICdNdWx0aS1EYXkgU3RvcmFnZScsXG4gICAgc2hvcnROYW1lOiAnQmF0dGVyeScsXG4gICAgY29zdE06IDIyLFxuICAgIGhvdGtleTogJzYnLFxuICAgIGNvbG9yOiAnI2E3OGJmYScsXG4gICAgc3VtbWFyeTogJ1NhdmVzIGV4dHJhIGNsZWFuIGVuZXJneSAmIGRpc2NoYXJnZXMgYXV0b21hdGljYWxseSB3aGVuIHN1bi93aW5kIGRpcC4nLFxuICAgIG91dHB1dE1XOiA0NSxcbiAgICBjYXBhY2l0eU1XaDogMjQwLFxuICB9LFxuICBkZW1vbGlzaDoge1xuICAgIGlkOiAnZGVtb2xpc2gnLFxuICAgIG5hbWU6ICdSZW1vdmUgLyBSZWZ1bmQnLFxuICAgIHNob3J0TmFtZTogJ1JlbW92ZScsXG4gICAgY29zdE06IDAsXG4gICAgaG90a2V5OiAnNycsXG4gICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICBzdW1tYXJ5OiAnQ2xlYXJzIGEgd2lyZSBvciBwbGFudCBhbmQgcmVmdW5kcyA4MCUgb2YgaXRzIGNvc3QuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdEVudHJ5PiA9IHtcbiAgZ3JpZF9iYXNpY3M6IHtcbiAgICBpZDogJ2dyaWRfYmFzaWNzJyxcbiAgICB0aXRsZTogJ1RoZSBDb250aW5lbnRhbCBQb3dlciBHcmlkJyxcbiAgICBiYWRnZTogJ0dSSUQgQkFTSUNTJyxcbiAgICBjb2xvcjogJyMyMmQzZWUnLFxuICAgIHNpbXBsZURlZjpcbiAgICAgICdBIHBvd2VyIGdyaWQgaXMgYSBuZXR3b3JrIG9mIHdpcmVzIGNvbm5lY3RpbmcgZWxlY3RyaWNpdHkgbWFrZXJzIChwb3dlciBwbGFudHMpIHRvIGVsZWN0cmljaXR5IHVzZXJzIChjaXRpZXMgYW5kIGhvbWVzKS4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnVGhpbmsgb2YgQUMgVHJhbnNtaXNzaW9uIExpbmVzIGxpa2Ugcm9hZHMgZm9yIGVsZWN0cmljaXR5XHUyMDE0ZXZlcnkgY2l0eSBuZWVkcyBhIGNvbm5lY3RlZCByb2FkIHRvIHN0YXkgbGl0IScsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ1lvdXIgbWlzc2lvbjoga2VlcCBMaWdodHMgT24gYXQgMTAwJSwgZHJvcCBDYXJib24gbmVhciB6ZXJvLCBhbmQga2VlcCBtb250aGx5IGZhbWlseSBlbGVjdHJpYyBiaWxscyBsb3cuJyxcbiAgfSxcbiAgc29sYXJfcmVuZXdhYmxlczoge1xuICAgIGlkOiAnc29sYXJfcmVuZXdhYmxlcycsXG4gICAgdGl0bGU6ICdTb2xhciAmIFZhcmlhYmxlIFJlbmV3YWJsZXMnLFxuICAgIGJhZGdlOiAnUkVORVdBQkxFUycsXG4gICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICBzaW1wbGVEZWY6XG4gICAgICAnU29sYXIgcGFuZWxzIHR1cm4gc3VubGlnaHQgZGlyZWN0bHkgaW50byB1bHRyYS1jaGVhcCwgemVyby1jYXJib24gZWxlY3RyaWNpdHlcdTIwMTRidXQgdGhleSBtYWtlIGxlc3MgcG93ZXIgd2hlbiBjbG91ZHMgcGFzcyBvciB3aW50ZXIgZGF5cyBnZXQgc2hvcnQuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ1NvbGFyIGlzIGxpa2UgYSBmcmVlIGFsbC15b3UtY2FuLWVhdCBsdW5jaCBidWZmZXQgdGhhdCBvbmx5IHN0YXlzIG9wZW4gd2hpbGUgdGhlIHN1biBpcyBzaGluaW5nLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ0NoZWFwIHNvbGFyIGxvd2VycyBlbGVjdHJpYyBiaWxscyBmYXN0LCBidXQgbmVlZHMgYmF0dGVyaWVzIG9yIG90aGVyIGNsZWFuIHNvdXJjZXMgdG8gY292ZXIgZXZlbmluZyBhbmQgY2xvdWR5IGhvdXJzLicsXG4gIH0sXG4gIGJhdHRlcnlfc3RvcmFnZToge1xuICAgIGlkOiAnYmF0dGVyeV9zdG9yYWdlJyxcbiAgICB0aXRsZTogJ0JhdHRlcnkgJiBNdWx0aS1EYXkgU3RvcmFnZScsXG4gICAgYmFkZ2U6ICdTVE9SQUdFJyxcbiAgICBjb2xvcjogJyNhNzhiZmEnLFxuICAgIHNpbXBsZURlZjpcbiAgICAgICdHcmlkIGJhdHRlcmllcyBhdXRvbWF0aWNhbGx5IHNvYWsgdXAgZXh0cmEgY2xlYW4gZWxlY3RyaWNpdHkgZHVyaW5nIHN1bm55IG9yIHdpbmR5IGhvdXJzIGFuZCByZWxlYXNlIGl0IGJhY2sgd2hlbmV2ZXIgcmVuZXdhYmxlIHBvd2VyIGRpcHMuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpa2UgYSBnaWFudCByZWNoYXJnZWFibGUgcG93ZXIgYmFuayBmb3IgYW4gZW50aXJlIGNpdHlcdTIwMTRpdCBzdG9wcyBcIkN1cnRhaWxtZW50XCIgKHdhc3RpbmcgZXh0cmEgY2xlYW4gZW5lcmd5IHdoZW4gd2lyZXMgYXJlIGZ1bGwpLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ1dpdGhvdXQgc3RvcmFnZSwgY2l0aWVzIGhhdmUgdG8gZmlyZSB1cCBkaXJ0eSBmb3NzaWwgYmFja3VwIHBsYW50cyB0aGUgbW9tZW50IGNsb3VkcyByb2xsIGluIScsXG4gIH0sXG4gIHdpbmRfaHZkYzoge1xuICAgIGlkOiAnd2luZF9odmRjJyxcbiAgICB0aXRsZTogJ1dpbmQgUG93ZXIgJiBDcm9zcy1Cb3JkZXIgSFZEQycsXG4gICAgYmFkZ2U6ICdTVVBFUkdSSUQnLFxuICAgIGNvbG9yOiAnI2U4NzlmOScsXG4gICAgc2ltcGxlRGVmOlxuICAgICAgJ0hWREMgKEhpZ2gtVm9sdGFnZSBEaXJlY3QgQ3VycmVudCkgbGluZXMgYXJlIHN1cGVyLWhpZ2h3YXlzIHRoYXQgbW92ZSBodWdlIGFtb3VudHMgb2YgcG93ZXIgYWNyb3NzIHJpdmVycywgbW91bnRhaW4gcGFzc2VzLCBhbmQgZGlzdGFudCByZWdpb25zIHdpdGggYWxtb3N0IG5vIGVuZXJneSBsb3NzLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdXaGVuIHRoZSBTb3V0aCBpcyBjbG91ZHksIHRoZSBXaW5keSBDb2FzdCBtaWdodCBiZSBibG93aW5nIHN0cm9uZyEgSFZEQyBsZXRzIHJlZ2lvbnMgc2hhcmUgY2xlYW4gZW5lcmd5IGxpa2UgbmVpZ2hib3JzIGxlbmRpbmcgYSBjdXAgb2Ygc3VnYXIuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnU2hhcmluZyB3aW5kIGFuZCBzdW4gYWNyb3NzIHdlYXRoZXIgem9uZXMgc21vb3RocyBvdXQgZGlwcyBhbmQgc2F2ZXMgYmlsbGlvbnMgY29tcGFyZWQgdG8gYnVpbGRpbmcgZXZlcnkgcmVnaW9uIGFsb25lLicsXG4gIH0sXG4gIGNsZWFuX2Jhc2Vsb2FkOiB7XG4gICAgaWQ6ICdjbGVhbl9iYXNlbG9hZCcsXG4gICAgdGl0bGU6ICdDbGVhbiBGaXJtIEJhc2Vsb2FkIChOdWNsZWFyICYgR2VvdGhlcm1hbCknLFxuICAgIGJhZGdlOiAnRklSTSBQT1dFUicsXG4gICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICBzaW1wbGVEZWY6XG4gICAgICAnQmFzZWxvYWQgcG93ZXIgcGxhbnRzIHJ1biBzdGVhZGlseSAyNCBob3VycyBhIGRheSwgMzY1IGRheXMgYSB5ZWFyXHUyMDE0cmFpbiwgc25vdywgb3IgY2FsbSBuaWdodHNcdTIwMTR3aXRoIHplcm8gY2FyYm9uIGVtaXNzaW9ucy4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnSWYgc29sYXIgYW5kIHdpbmQgYXJlIHRoZSBzb2FyaW5nIHZpb2xpbnMgaW4gYSBzeW1waG9ueSwgTnVjbGVhciAmIEdlb3RoZXJtYWwgYXJlIHRoZSBzdGVhZHkgZHJ1bWJlYXQgdGhhdCBrZWVwcyB0aGUgd2hvbGUgb3JjaGVzdHJhIGluIHJoeXRobS4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdGaXJtIHBvd2VyIGNvc3RzIG1vcmUgdXAgZnJvbnQsIHNvIHVzZSBpdCBzbWFydGx5IGFsb25nc2lkZSBjaGVhcCBzb2xhciwgd2luZCwgYW5kIGJhdHRlcmllcyB0byBrZWVwIGJpbGxzIGxvdyBBTkQgbGlnaHRzIG9uIDEwMCUgb2YgdGhlIHRpbWUhJyxcbiAgfSxcbiAgc2Vhc29uYWxfc3ltcGhvbnk6IHtcbiAgICBpZDogJ3NlYXNvbmFsX3N5bXBob255JyxcbiAgICB0aXRsZTogJ1RoZSBGb3VyLVNlYXNvbiBHcmlkIFN5bXBob255JyxcbiAgICBiYWRnZTogJzIwNTAgQ0hBTExFTkdFJyxcbiAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIHNpbXBsZURlZjpcbiAgICAgICdBY3Jvc3MgYSBmdWxsIHllYXIsIHdlYXRoZXIgYW5kIGVuZXJneSBuZWVkcyBmbGlwOiBTdW1tZXIgYnJpbmdzIHN1bm55IHNraWVzICsgQUMgZGVtYW5kLCB3aGlsZSBXaW50ZXIgYnJpbmdzIHNob3J0IGRhcmsgZGF5cyArIGhlYXZ5IGhlYXRpbmcgZGVtYW5kLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdPcmNoZXN0cmF0aW5nIGEgY29udGluZW50IG1lYW5zIGJsZW5kaW5nIGV2ZXJ5IGNsZWFuIHRvb2xcdTIwMTRTb2xhciArIFdpbmQgKyBCYXR0ZXJpZXMgKyBGaXJtIEJhc2Vsb2FkICsgSFZEQ1x1MjAxNHdvcmtpbmcgdG9nZXRoZXIgYXMgb25lIHRlYW0uJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnV2F0Y2ggdGhlIFdlYXRoZXIgRm9yZWNhc3QgYmFyIGFuZCB0dW5lIHlvdXIgU3RvcmFnZSBSZXNlcnZlICYgSFZEQyBTaGFyaW5nIHRvIGFjaGlldmUgYSAxMDAlIGNsZWFuLCBhZmZvcmRhYmxlIDIwNTAgZ3JpZCEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNUQUdFMV9UVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ2Nvbm5lY3Rfc29sYXInLFxuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDM6IFdpcmUgU29sYXIgdG8gU29sYXJhIENpdHknLFxuICAgIGluc3RydWN0aW9uOlxuICAgICAgJ0FDIExpbmUgaXMgc2VsZWN0ZWQuIENsaWNrIG9yIGRyYWcgYWxvbmcgdGhlIGdsb3dpbmcgY3lhbiBwYXRoIGJldHdlZW4gdGhlIFNvbGFyIEZhcm0gYW5kIFNvbGFyYSBDaXR5IScsXG4gICAgdG91Y2hJbnN0cnVjdGlvbjpcbiAgICAgICdBQyBMaW5lIGlzIHNlbGVjdGVkLiBUYXAgb3IgZHJhZyBhbG9uZyB0aGUgZ2xvd2luZyBjeWFuIHBhdGggYmV0d2VlbiB0aGUgU29sYXIgRmFybSBhbmQgU29sYXJhIENpdHkhJyxcbiAgICBoaWdobGlnaHRUb29sOiAnYWMnLFxuICAgIGhpZ2hsaWdodENlbGxzOiBbXG4gICAgICBbNCwgNl0sXG4gICAgICBbNSwgNl0sXG4gICAgICBbNiwgNl0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWRkX2JhdHRlcnknLFxuICAgIHRpdGxlOiAnU3RlcCAyIG9mIDM6IEFkZCBCYXR0ZXJ5IEJhY2t1cCcsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnR3JlYXQhIE5vdyBzZWxlY3QgQmF0dGVyeSAoNikgYW5kIHBsYWNlIG9uZSBvbiB0aGUgaGlnaGxpZ2h0ZWQgZ2xvd2luZyB0aWxlIG5leHQgdG8gdGhlIHdpcmUgdG8gc3RvcmUgZXh0cmEgc3VuIGZvciBjbG91ZHkgaG91cnMuJyxcbiAgICB0b3VjaEluc3RydWN0aW9uOlxuICAgICAgJ0dyZWF0ISBOb3cgdGFwIEJhdHRlcnkgaW4gdGhlIGJvdHRvbSBiYXIgYW5kIHRhcCB0aGUgaGlnaGxpZ2h0ZWQgZ2xvd2luZyB0aWxlIG5leHQgdG8gdGhlIHdpcmUgdG8gc3RvcmUgZXh0cmEgc3VuLicsXG4gICAgaGlnaGxpZ2h0VG9vbDogJ2JhdHRlcnknLFxuICAgIGhpZ2hsaWdodENlbGxzOiBbWzUsIDVdXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncnVuX3NpbScsXG4gICAgdGl0bGU6ICdTdGVwIDMgb2YgMzogTGF1bmNoIHRoZSBTZWFzb24hJyxcbiAgICBpbnN0cnVjdGlvbjpcbiAgICAgICdZb3VyIGNsZWFuIGNpcmN1aXQgaXMgbGl2ZSEgQ2xpY2sgXCJSdW4gU2Vhc29uXCIgKG9yIHByZXNzIFNwYWNlKSB0byB3YXRjaCB5b3VyIGdyaWQgcG93ZXIgU29sYXJhIENpdHkgdGhyb3VnaCBTcHJpbmcuJyxcbiAgICB0b3VjaEluc3RydWN0aW9uOlxuICAgICAgJ1lvdXIgY2xlYW4gY2lyY3VpdCBpcyBsaXZlISBUYXAgXCJSdW4gU2Vhc29uXCIgdG8gd2F0Y2ggeW91ciBncmlkIHBvd2VyIFNvbGFyYSBDaXR5IHRocm91Z2ggU3ByaW5nLicsXG4gICAgaGlnaGxpZ2h0UnVuQnV0dG9uOiB0cnVlLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBHcmlkQ2VsbCwgTGV2ZWxDb25maWcsIFJlZ2lvbklkLCBUZXJyYWluVHlwZSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgQ09MUyA9IDE0O1xuY29uc3QgUk9XUyA9IDk7XG5cbmZ1bmN0aW9uIGNyZWF0ZUVtcHR5R3JpZChcbiAgcmVnaW9uTWFwOiBSZWdpb25JZFtdW10sXG4gIHRlcnJhaW5NYXA6IFRlcnJhaW5UeXBlW11bXVxuKTogR3JpZENlbGxbXVtdIHtcbiAgY29uc3QgZ3JpZDogR3JpZENlbGxbXVtdID0gW107XG4gIGZvciAobGV0IHIgPSAwOyByIDwgUk9XUzsgcisrKSB7XG4gICAgY29uc3Qgcm93OiBHcmlkQ2VsbFtdID0gW107XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCBDT0xTOyBjKyspIHtcbiAgICAgIHJvdy5wdXNoKHtcbiAgICAgICAgY29sOiBjLFxuICAgICAgICByb3c6IHIsXG4gICAgICAgIHJlZ2lvbjogcmVnaW9uTWFwW3JdW2NdLFxuICAgICAgICB0ZXJyYWluOiB0ZXJyYWluTWFwW3JdW2NdLFxuICAgICAgICBub2RlOiAnbm9uZScsXG4gICAgICAgIHdpcmU6ICdub25lJyxcbiAgICAgICAgbG9ja2VkOiBmYWxzZSxcbiAgICAgICAgY3VycmVudE91dHB1dE1XOiAwLFxuICAgICAgICBjdXJyZW50RGVtYW5kTVc6IDAsXG4gICAgICAgIHN1cHBsaWVkTVc6IDAsXG4gICAgICAgIGZvc3NpbEJhY2t1cE1XOiAwLFxuICAgICAgICBiYXR0ZXJ5Q2hhcmdlTVdoOiAwLFxuICAgICAgICBiYXR0ZXJ5Q2FwYWNpdHlNV2g6IDAsXG4gICAgICAgIGJhdHRlcnlGbG93TVc6IDAsXG4gICAgICAgIHBvd2VyZWQ6IGZhbHNlLFxuICAgICAgICBjb21wb25lbnRJZDogLTEsXG4gICAgICB9KTtcbiAgICB9XG4gICAgZ3JpZC5wdXNoKHJvdyk7XG4gIH1cbiAgcmV0dXJuIGdyaWQ7XG59XG5cbi8vIFNoYXJlZCBjb250aW5lbnRhbCBsYW5kbWFzcyBzaGFwZSAoMTQgY29scyB4IDkgcm93cylcbi8vIFJlZ2lvbnM6XG4vLyAgIGNvYXN0ICh3ZXN0IGNvbHMgMS4uNCksIG5vcnRoICh0b3AgY29scyA1Li4xMiwgcm93cyAxLi4yKSxcbi8vICAgaGVhcnRsYW5kIChtaWRkbGUgY29scyA1Li4xMiwgcm93cyAzLi41KSwgc291dGggKGJvdHRvbSBjb2xzIDIuLjEyLCByb3dzIDYuLjcpXG4vLyBPYnN0YWNsZXM6XG4vLyAgIEdyZWF0IFJpdmVyIHJ1bnMgdmVydGljYWxseSBuZWFyIGNvbCA0LTUsIE1vdW50YWluIFJhbmdlIHJ1bnMgaG9yaXpvbnRhbGx5IG5lYXIgcm93IDItM1xuZnVuY3Rpb24gYnVpbGRDb250aW5lbnRCYXNlKG9wdGlvbnM6IHtcbiAgaW5jbHVkZVJpdmVyOiBib29sZWFuO1xuICBpbmNsdWRlTW91bnRhaW5zOiBib29sZWFuO1xuICBhY3RpdmVSZWdpb25zOiBSZWdpb25JZFtdO1xufSk6IEdyaWRDZWxsW11bXSB7XG4gIGNvbnN0IHJlZ2lvbk1hcDogUmVnaW9uSWRbXVtdID0gW107XG4gIGNvbnN0IHRlcnJhaW5NYXA6IFRlcnJhaW5UeXBlW11bXSA9IFtdO1xuXG4gIGZvciAobGV0IHIgPSAwOyByIDwgUk9XUzsgcisrKSB7XG4gICAgY29uc3QgclJvdzogUmVnaW9uSWRbXSA9IFtdO1xuICAgIGNvbnN0IHRSb3c6IFRlcnJhaW5UeXBlW10gPSBbXTtcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IENPTFM7IGMrKykge1xuICAgICAgLy8gT2NlYW4gYm9yZGVyIGFyb3VuZCB0aGUgY29udGluZW50XG4gICAgICBjb25zdCBpc0VkZ2VPY2VhbiA9XG4gICAgICAgIHIgPT09IDAgfHxcbiAgICAgICAgciA9PT0gUk9XUyAtIDEgfHxcbiAgICAgICAgYyA9PT0gMCB8fFxuICAgICAgICBjID09PSBDT0xTIC0gMSB8fFxuICAgICAgICAociA9PT0gMSAmJiAoYyA8PSAzIHx8IGMgPT09IDEyKSkgfHxcbiAgICAgICAgKHIgPT09IDcgJiYgKGMgPT09IDEgfHwgYyA+PSAxMikpIHx8XG4gICAgICAgIChyID09PSAyICYmIGMgPT09IDEpO1xuXG4gICAgICBpZiAoaXNFZGdlT2NlYW4pIHtcbiAgICAgICAgclJvdy5wdXNoKCdvY2VhbicpO1xuICAgICAgICB0Um93LnB1c2goJ29jZWFuJyk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBsZXQgcmVnaW9uOiBSZWdpb25JZCA9ICdoZWFydGxhbmQnO1xuICAgICAgaWYgKGMgPD0gNCAmJiByID49IDIgJiYgciA8PSA1KSB7XG4gICAgICAgIHJlZ2lvbiA9ICdjb2FzdCc7XG4gICAgICB9IGVsc2UgaWYgKHIgPD0gMiAmJiBjID49IDQpIHtcbiAgICAgICAgcmVnaW9uID0gJ25vcnRoJztcbiAgICAgIH0gZWxzZSBpZiAociA+PSA2KSB7XG4gICAgICAgIHJlZ2lvbiA9ICdzb3V0aCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZWdpb24gPSAnaGVhcnRsYW5kJztcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYSByZWdpb24gaXMgaW5hY3RpdmUgaW4gYW4gZWFybHkgc3RhZ2UsIGtlZXAgaXQgb2NlYW4gc28gdGhlIG1hcCBleHBhbmRzIGFzIHN0YWdlcyBwcm9ncmVzcyFcbiAgICAgIGlmICghb3B0aW9ucy5hY3RpdmVSZWdpb25zLmluY2x1ZGVzKHJlZ2lvbikpIHtcbiAgICAgICAgclJvdy5wdXNoKCdvY2VhbicpO1xuICAgICAgICB0Um93LnB1c2goJ29jZWFuJyk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBsZXQgdGVycmFpbjogVGVycmFpblR5cGUgPSAnbGFuZCc7XG4gICAgICAvLyBHcmVhdCBSaXZlciBzZXBhcmF0aW5nIFdpbmR5IENvYXN0IChjPD00KSBmcm9tIEhlYXJ0bGFuZC9Tb3V0aCAoYz49NilcbiAgICAgIGlmIChvcHRpb25zLmluY2x1ZGVSaXZlciAmJiBjID09PSA1ICYmIHIgPj0gMiAmJiByIDw9IDcpIHtcbiAgICAgICAgdGVycmFpbiA9ICdyaXZlcic7XG4gICAgICB9XG4gICAgICAvLyBNb3VudGFpbiBSYW5nZSBzZXBhcmF0aW5nIE5vcnRoZXJuIFBlYWtzIChyPD0yKSBmcm9tIEhlYXJ0bGFuZCAocj49NClcbiAgICAgIGlmIChvcHRpb25zLmluY2x1ZGVNb3VudGFpbnMgJiYgciA9PT0gMyAmJiBjID49IDYgJiYgYyA8PSAxMSkge1xuICAgICAgICB0ZXJyYWluID0gYyA9PT0gOCB8fCBjID09PSAxMCA/ICdwYXNzJyA6ICdtb3VudGFpbic7XG4gICAgICB9XG5cbiAgICAgIHJSb3cucHVzaChyZWdpb24pO1xuICAgICAgdFJvdy5wdXNoKHRlcnJhaW4pO1xuICAgIH1cbiAgICByZWdpb25NYXAucHVzaChyUm93KTtcbiAgICB0ZXJyYWluTWFwLnB1c2godFJvdyk7XG4gIH1cblxuICByZXR1cm4gY3JlYXRlRW1wdHlHcmlkKHJlZ2lvbk1hcCwgdGVycmFpbk1hcCk7XG59XG5cbmZ1bmN0aW9uIHBsYWNlQ2l0eShcbiAgZ3JpZDogR3JpZENlbGxbXVtdLFxuICBjb2w6IG51bWJlcixcbiAgcm93OiBudW1iZXIsXG4gIG5hbWU6IHN0cmluZyxcbiAgZGVtYW5kTVc6IG51bWJlclxuKTogdm9pZCB7XG4gIGNvbnN0IGNlbGwgPSBncmlkW3Jvd11bY29sXTtcbiAgY2VsbC50ZXJyYWluID0gJ2xhbmQnO1xuICBjZWxsLm5vZGUgPSAnY2l0eSc7XG4gIGNlbGwubG9ja2VkID0gdHJ1ZTtcbiAgY2VsbC5jaXR5TmFtZSA9IG5hbWU7XG4gIGNlbGwuYmFzZURlbWFuZE1XID0gZGVtYW5kTVc7XG59XG5cbmZ1bmN0aW9uIHBsYWNlU3RhcnRlck5vZGUoXG4gIGdyaWQ6IEdyaWRDZWxsW11bXSxcbiAgY29sOiBudW1iZXIsXG4gIHJvdzogbnVtYmVyLFxuICBub2RlOiAnc29sYXInIHwgJ3dpbmQnIHwgJ251Y2xlYXInIHwgJ2JhdHRlcnknXG4pOiB2b2lkIHtcbiAgY29uc3QgY2VsbCA9IGdyaWRbcm93XVtjb2xdO1xuICBjZWxsLnRlcnJhaW4gPSAnbGFuZCc7XG4gIGNlbGwubm9kZSA9IG5vZGU7XG4gIGNlbGwubG9ja2VkID0gdHJ1ZTtcbiAgaWYgKG5vZGUgPT09ICdiYXR0ZXJ5Jykge1xuICAgIGNlbGwuYmF0dGVyeUNhcGFjaXR5TVdoID0gMjQwO1xuICAgIGNlbGwuYmF0dGVyeUNoYXJnZU1XaCA9IDEyMDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICAvLyBTVEFHRSAxOiBJbnRlcmFjdGl2ZSBUdXRvcmlhbCBcdTIwMTQgU3VuYmVsdCBTb3V0aCAmIEhlYXJ0bGFuZCAoU3ByaW5nKVxuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdTdGFnZSAxOiBTcHJpbmcgQXdha2VuaW5nJyxcbiAgICBzdWJ0aXRsZTogJ1dpcmUgU29sYXIgJiBCYXR0ZXJ5IGJhY2t1cCB0byBwb3dlciBTb2xhcmEgQ2l0eSBjbGVhbmx5JyxcbiAgICBidWRnZXRNOiA3MCxcbiAgICBjb2xzOiBDT0xTLFxuICAgIHJvd3M6IFJPV1MsXG4gICAgdW5sb2NrZWRUb29sczogWydhYycsICdzb2xhcicsICdiYXR0ZXJ5JywgJ2RlbW9saXNoJ10sXG4gICAgdW5sb2NrZWRPcHNUb29sczogeyBmb3JlY2FzdDogZmFsc2UsIHJlc2VydmU6IGZhbHNlLCBodmRjQmFsYW5jZTogZmFsc2UgfSxcbiAgICB0YXJnZXRzOiB7XG4gICAgICBtaW5MaWdodHNPblBjdDogOTgsXG4gICAgICBtYXhDYXJib25HOiA0NSxcbiAgICAgIG1heEJpbGxVc2Q6IDExNSxcbiAgICB9LFxuICAgIHR1dG9yaWFsRW5hYmxlZDogdHJ1ZSxcbiAgICBpbnRyb0NvbmNlcHRJZHM6IFsnZ3JpZF9iYXNpY3MnLCAnc29sYXJfcmVuZXdhYmxlcycsICdiYXR0ZXJ5X3N0b3JhZ2UnXSxcbiAgICBzY2hlZHVsZTogW1xuICAgICAge1xuICAgICAgICBzZWFzb246ICdzcHJpbmcnLFxuICAgICAgICB3ZWF0aGVyOiAnc3VubnknLFxuICAgICAgICBsYWJlbDogJ1N1bm55IFNwcmluZyBNb3JuaW5nJyxcbiAgICAgICAgc29sYXJNdWx0OiAxLjE1LFxuICAgICAgICB3aW5kTXVsdDogMC44NSxcbiAgICAgICAgZGVtYW5kTXVsdDogMC45LFxuICAgICAgICBkdXJhdGlvbkhvdXJzOiAxNCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHNlYXNvbjogJ3NwcmluZycsXG4gICAgICAgIHdlYXRoZXI6ICdjbG91ZHknLFxuICAgICAgICBsYWJlbDogJ1Bhc3NpbmcgU3ByaW5nIENsb3VkcycsXG4gICAgICAgIHNvbGFyTXVsdDogMC4zNSxcbiAgICAgICAgd2luZE11bHQ6IDAuOTUsXG4gICAgICAgIGRlbWFuZE11bHQ6IDEuMCxcbiAgICAgICAgZHVyYXRpb25Ib3VyczogMTAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBzZWFzb246ICdzcHJpbmcnLFxuICAgICAgICB3ZWF0aGVyOiAnc3VubnknLFxuICAgICAgICBsYWJlbDogJ0NsZWFyIFNwcmluZyBBZnRlcm5vb24nLFxuICAgICAgICBzb2xhck11bHQ6IDEuMSxcbiAgICAgICAgd2luZE11bHQ6IDAuOSxcbiAgICAgICAgZGVtYW5kTXVsdDogMC45NSxcbiAgICAgICAgZHVyYXRpb25Ib3VyczogMTIsXG4gICAgICB9LFxuICAgIF0sXG4gICAgYnVpbGRHcmlkOiAoKSA9PiB7XG4gICAgICBjb25zdCBnID0gYnVpbGRDb250aW5lbnRCYXNlKHtcbiAgICAgICAgaW5jbHVkZVJpdmVyOiBmYWxzZSxcbiAgICAgICAgaW5jbHVkZU1vdW50YWluczogZmFsc2UsXG4gICAgICAgIGFjdGl2ZVJlZ2lvbnM6IFsnc291dGgnLCAnaGVhcnRsYW5kJ10sXG4gICAgICB9KTtcbiAgICAgIC8vIFN0YXJ0ZXIgU29sYXIgRmFybSBvbiBsZWZ0LCBTb2xhcmEgQ2l0eSBvbiByaWdodCAocm93IDYsIGJvdGggaW4gU3VuYmVsdCBTb3V0aCEpXG4gICAgICBwbGFjZVN0YXJ0ZXJOb2RlKGcsIDMsIDYsICdzb2xhcicpO1xuICAgICAgcGxhY2VDaXR5KGcsIDcsIDYsICdTb2xhcmEgQ2l0eScsIDQyKTtcbiAgICAgIC8vIFNlY29uZGFyeSB0b3duIGluIEhlYXJ0bGFuZCBhbHJlYWR5IHByZS1wb3dlcmVkIHRvIGRlbW9uc3RyYXRlIGEgbGl2ZSBjaXJjdWl0XG4gICAgICBwbGFjZUNpdHkoZywgMTAsIDQsICdNZWFkb3cgSHViJywgMzApO1xuICAgICAgcGxhY2VTdGFydGVyTm9kZShnLCAxMCwgNiwgJ3NvbGFyJyk7XG4gICAgICBnWzVdWzEwXS53aXJlID0gJ2FjJztcbiAgICAgIHJldHVybiBnO1xuICAgIH0sXG4gIH0sXG5cbiAgLy8gU1RBR0UgMjogU3VtbWVyIFBlYWtzLCBXaW5keSBDb2FzdCAmIEdyZWF0IFJpdmVyIChIVkRDICsgRm9yZWNhc3QhKVxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdTdGFnZSAyOiBDcm9zc2luZyB0aGUgR3JlYXQgUml2ZXInLFxuICAgIHN1YnRpdGxlOiAnTGluayBXaW5keSBDb2FzdCAmIFN1bmJlbHQgU291dGggd2l0aCBIVkRDIG92ZXIgdGhlIHJpdmVyJyxcbiAgICBidWRnZXRNOiAxMjUsXG4gICAgY29sczogQ09MUyxcbiAgICByb3dzOiBST1dTLFxuICAgIHVubG9ja2VkVG9vbHM6IFsnYWMnLCAnaHZkYycsICdzb2xhcicsICd3aW5kJywgJ2JhdHRlcnknLCAnZGVtb2xpc2gnXSxcbiAgICB1bmxvY2tlZE9wc1Rvb2xzOiB7IGZvcmVjYXN0OiB0cnVlLCByZXNlcnZlOiBmYWxzZSwgaHZkY0JhbGFuY2U6IGZhbHNlIH0sXG4gICAgdGFyZ2V0czoge1xuICAgICAgbWluTGlnaHRzT25QY3Q6IDk4LFxuICAgICAgbWF4Q2FyYm9uRzogMzUsXG4gICAgICBtYXhCaWxsVXNkOiAxMTAsXG4gICAgfSxcbiAgICBpbnRyb0NvbmNlcHRJZHM6IFsnd2luZF9odmRjJ10sXG4gICAgc2NoZWR1bGU6IFtcbiAgICAgIHtcbiAgICAgICAgc2Vhc29uOiAnc3VtbWVyJyxcbiAgICAgICAgd2VhdGhlcjogJ3N1bm55JyxcbiAgICAgICAgbGFiZWw6ICdTdW1tZXIgSGVhdHdhdmUgKEhpZ2ggQUMpJyxcbiAgICAgICAgc29sYXJNdWx0OiAxLjMsXG4gICAgICAgIHdpbmRNdWx0OiAwLjY1LFxuICAgICAgICBkZW1hbmRNdWx0OiAxLjIsXG4gICAgICAgIGR1cmF0aW9uSG91cnM6IDE0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc2Vhc29uOiAnc3VtbWVyJyxcbiAgICAgICAgd2VhdGhlcjogJ3dpbmR5JyxcbiAgICAgICAgbGFiZWw6ICdFdmVuaW5nIENvYXN0YWwgR2FsZScsXG4gICAgICAgIHNvbGFyTXVsdDogMC4yNSxcbiAgICAgICAgd2luZE11bHQ6IDEuNDUsXG4gICAgICAgIGRlbWFuZE11bHQ6IDEuMDUsXG4gICAgICAgIGR1cmF0aW9uSG91cnM6IDEyLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc2Vhc29uOiAnc3VtbWVyJyxcbiAgICAgICAgd2VhdGhlcjogJ2JyZWV6eScsXG4gICAgICAgIGxhYmVsOiAnV2FybSBCcmVlenkgRGF5JyxcbiAgICAgICAgc29sYXJNdWx0OiAxLjEsXG4gICAgICAgIHdpbmRNdWx0OiAxLjA1LFxuICAgICAgICBkZW1hbmRNdWx0OiAxLjAsXG4gICAgICAgIGR1cmF0aW9uSG91cnM6IDE0LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJ1aWxkR3JpZDogKCkgPT4ge1xuICAgICAgY29uc3QgZyA9IGJ1aWxkQ29udGluZW50QmFzZSh7XG4gICAgICAgIGluY2x1ZGVSaXZlcjogdHJ1ZSxcbiAgICAgICAgaW5jbHVkZU1vdW50YWluczogZmFsc2UsXG4gICAgICAgIGFjdGl2ZVJlZ2lvbnM6IFsnY29hc3QnLCAnc291dGgnLCAnaGVhcnRsYW5kJ10sXG4gICAgICB9KTtcbiAgICAgIHBsYWNlQ2l0eShnLCAzLCA0LCAnR2FsZSBQb3J0JywgNDUpO1xuICAgICAgcGxhY2VDaXR5KGcsIDksIDQsICdNZXRybyBDb3JlJywgNjUpO1xuICAgICAgcGxhY2VDaXR5KGcsIDgsIDYsICdTb2xhcmEgQ2l0eScsIDQ1KTtcbiAgICAgIHBsYWNlU3RhcnRlck5vZGUoZywgMiwgMywgJ3dpbmQnKTtcbiAgICAgIHBsYWNlU3RhcnRlck5vZGUoZywgNiwgNywgJ3NvbGFyJyk7XG4gICAgICByZXR1cm4gZztcbiAgICB9LFxuICB9LFxuXG4gIC8vIFNUQUdFIDM6IEF1dHVtbiBTdG9ybXMsIE1vdW50YWluIFJhbmdlcyAmIENsZWFuIEZpcm0gQmFzZWxvYWRcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnU3RhZ2UgMzogQXV0dW1uIENhbG0gJiBCYXNlbG9hZCcsXG4gICAgc3VidGl0bGU6ICdBbmNob3IgdGhlIGdyaWQgd2l0aCBOdWNsZWFyL0dlb3RoZXJtYWwgd2hlbiBzdW4gJiB3aW5kIGx1bGwnLFxuICAgIGJ1ZGdldE06IDE4NSxcbiAgICBjb2xzOiBDT0xTLFxuICAgIHJvd3M6IFJPV1MsXG4gICAgdW5sb2NrZWRUb29sczogWydhYycsICdodmRjJywgJ3NvbGFyJywgJ3dpbmQnLCAnbnVjbGVhcicsICdiYXR0ZXJ5JywgJ2RlbW9saXNoJ10sXG4gICAgdW5sb2NrZWRPcHNUb29sczogeyBmb3JlY2FzdDogdHJ1ZSwgcmVzZXJ2ZTogdHJ1ZSwgaHZkY0JhbGFuY2U6IGZhbHNlIH0sXG4gICAgdGFyZ2V0czoge1xuICAgICAgbWluTGlnaHRzT25QY3Q6IDk5LFxuICAgICAgbWF4Q2FyYm9uRzogMjgsXG4gICAgICBtYXhCaWxsVXNkOiAxMDgsXG4gICAgfSxcbiAgICBpbnRyb0NvbmNlcHRJZHM6IFsnY2xlYW5fYmFzZWxvYWQnXSxcbiAgICBzY2hlZHVsZTogW1xuICAgICAge1xuICAgICAgICBzZWFzb246ICdhdXR1bW4nLFxuICAgICAgICB3ZWF0aGVyOiAnd2luZHknLFxuICAgICAgICBsYWJlbDogJ0NyaXNwIEF1dHVtbiBHdXN0cycsXG4gICAgICAgIHNvbGFyTXVsdDogMC44LFxuICAgICAgICB3aW5kTXVsdDogMS40LFxuICAgICAgICBkZW1hbmRNdWx0OiAxLjAsXG4gICAgICAgIGR1cmF0aW9uSG91cnM6IDE0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc2Vhc29uOiAnYXV0dW1uJyxcbiAgICAgICAgd2VhdGhlcjogJ2Nsb3VkeScsXG4gICAgICAgIGxhYmVsOiAnRGFyayBEb2xkcnVtcyAoTG93IFN1biAmIFdpbmQpJyxcbiAgICAgICAgc29sYXJNdWx0OiAwLjIsXG4gICAgICAgIHdpbmRNdWx0OiAwLjI1LFxuICAgICAgICBkZW1hbmRNdWx0OiAxLjE1LFxuICAgICAgICBkdXJhdGlvbkhvdXJzOiAxNCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHNlYXNvbjogJ2F1dHVtbicsXG4gICAgICAgIHdlYXRoZXI6ICdicmVlenknLFxuICAgICAgICBsYWJlbDogJ0NsZWFyIEF1dHVtbiBSZWNvdmVyeScsXG4gICAgICAgIHNvbGFyTXVsdDogMC44NSxcbiAgICAgICAgd2luZE11bHQ6IDEuMSxcbiAgICAgICAgZGVtYW5kTXVsdDogMS4wLFxuICAgICAgICBkdXJhdGlvbkhvdXJzOiAxMixcbiAgICAgIH0sXG4gICAgXSxcbiAgICBidWlsZEdyaWQ6ICgpID0+IHtcbiAgICAgIGNvbnN0IGcgPSBidWlsZENvbnRpbmVudEJhc2Uoe1xuICAgICAgICBpbmNsdWRlUml2ZXI6IHRydWUsXG4gICAgICAgIGluY2x1ZGVNb3VudGFpbnM6IHRydWUsXG4gICAgICAgIGFjdGl2ZVJlZ2lvbnM6IFsnY29hc3QnLCAnc291dGgnLCAnaGVhcnRsYW5kJywgJ25vcnRoJ10sXG4gICAgICB9KTtcbiAgICAgIHBsYWNlQ2l0eShnLCAzLCA0LCAnR2FsZSBQb3J0JywgNDUpO1xuICAgICAgcGxhY2VDaXR5KGcsIDgsIDUsICdNZXRybyBDb3JlJywgNzApO1xuICAgICAgcGxhY2VDaXR5KGcsIDksIDEsICdGcm9zdCBQZWFrJywgNTApO1xuICAgICAgcGxhY2VTdGFydGVyTm9kZShnLCAyLCA0LCAnd2luZCcpO1xuICAgICAgcGxhY2VTdGFydGVyTm9kZShnLCA3LCA3LCAnc29sYXInKTtcbiAgICAgIHJldHVybiBnO1xuICAgIH0sXG4gIH0sXG5cbiAgLy8gU1RBR0UgNDogMjA1MCBGdWxsLVllYXIgRm91ci1TZWFzb24gU3ltcGhvbnkhXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ1N0YWdlIDQ6IEdyaWQgU3ltcGhvbnkgMjA1MCcsXG4gICAgc3VidGl0bGU6ICdIYXJtb25pemUgYWxsIDQgcmVnaW9ucyBhY3Jvc3MgU3ByaW5nLCBTdW1tZXIsIEF1dHVtbiAmIFdpbnRlcicsXG4gICAgYnVkZ2V0TTogMjU1LFxuICAgIGNvbHM6IENPTFMsXG4gICAgcm93czogUk9XUyxcbiAgICB1bmxvY2tlZFRvb2xzOiBbJ2FjJywgJ2h2ZGMnLCAnc29sYXInLCAnd2luZCcsICdudWNsZWFyJywgJ2JhdHRlcnknLCAnZGVtb2xpc2gnXSxcbiAgICB1bmxvY2tlZE9wc1Rvb2xzOiB7IGZvcmVjYXN0OiB0cnVlLCByZXNlcnZlOiB0cnVlLCBodmRjQmFsYW5jZTogdHJ1ZSB9LFxuICAgIHRhcmdldHM6IHtcbiAgICAgIG1pbkxpZ2h0c09uUGN0OiA5OSxcbiAgICAgIG1heENhcmJvbkc6IDIyLFxuICAgICAgbWF4QmlsbFVzZDogMTA1LFxuICAgIH0sXG4gICAgaW50cm9Db25jZXB0SWRzOiBbJ3NlYXNvbmFsX3N5bXBob255J10sXG4gICAgc2NoZWR1bGU6IFtcbiAgICAgIHtcbiAgICAgICAgc2Vhc29uOiAnc3ByaW5nJyxcbiAgICAgICAgd2VhdGhlcjogJ2JyZWV6eScsXG4gICAgICAgIGxhYmVsOiAnU3ByaW5nIEJsb29tJyxcbiAgICAgICAgc29sYXJNdWx0OiAxLjA1LFxuICAgICAgICB3aW5kTXVsdDogMS4wNSxcbiAgICAgICAgZGVtYW5kTXVsdDogMC45NSxcbiAgICAgICAgZHVyYXRpb25Ib3VyczogMTQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBzZWFzb246ICdzdW1tZXInLFxuICAgICAgICB3ZWF0aGVyOiAnc3VubnknLFxuICAgICAgICBsYWJlbDogJ1N1bW1lciBQZWFrIEhlYXQnLFxuICAgICAgICBzb2xhck11bHQ6IDEuMzUsXG4gICAgICAgIHdpbmRNdWx0OiAwLjYsXG4gICAgICAgIGRlbWFuZE11bHQ6IDEuMjUsXG4gICAgICAgIGR1cmF0aW9uSG91cnM6IDE0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc2Vhc29uOiAnYXV0dW1uJyxcbiAgICAgICAgd2VhdGhlcjogJ3dpbmR5JyxcbiAgICAgICAgbGFiZWw6ICdBdXR1bW4gR2FsZXMnLFxuICAgICAgICBzb2xhck11bHQ6IDAuNyxcbiAgICAgICAgd2luZE11bHQ6IDEuNDUsXG4gICAgICAgIGRlbWFuZE11bHQ6IDEuMDUsXG4gICAgICAgIGR1cmF0aW9uSG91cnM6IDE0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc2Vhc29uOiAnd2ludGVyJyxcbiAgICAgICAgd2VhdGhlcjogJ2NhbG1fY29sZCcsXG4gICAgICAgIGxhYmVsOiAnV2ludGVyIERlZXAgRnJlZXplJyxcbiAgICAgICAgc29sYXJNdWx0OiAwLjIsXG4gICAgICAgIHdpbmRNdWx0OiAwLjQ1LFxuICAgICAgICBkZW1hbmRNdWx0OiAxLjM1LFxuICAgICAgICBkdXJhdGlvbkhvdXJzOiAxNixcbiAgICAgIH0sXG4gICAgXSxcbiAgICBidWlsZEdyaWQ6ICgpID0+IHtcbiAgICAgIGNvbnN0IGcgPSBidWlsZENvbnRpbmVudEJhc2Uoe1xuICAgICAgICBpbmNsdWRlUml2ZXI6IHRydWUsXG4gICAgICAgIGluY2x1ZGVNb3VudGFpbnM6IHRydWUsXG4gICAgICAgIGFjdGl2ZVJlZ2lvbnM6IFsnY29hc3QnLCAnc291dGgnLCAnaGVhcnRsYW5kJywgJ25vcnRoJ10sXG4gICAgICB9KTtcbiAgICAgIHBsYWNlQ2l0eShnLCAzLCA0LCAnR2FsZSBQb3J0JywgNDUpO1xuICAgICAgcGxhY2VDaXR5KGcsIDgsIDQsICdNZXRybyBDb3JlJywgNzUpO1xuICAgICAgcGxhY2VDaXR5KGcsIDcsIDcsICdTb2xhcmEgQ2l0eScsIDUwKTtcbiAgICAgIHBsYWNlQ2l0eShnLCAxMCwgMSwgJ0Zyb3N0IFBlYWsnLCA2MCk7XG4gICAgICBwbGFjZVN0YXJ0ZXJOb2RlKGcsIDIsIDMsICd3aW5kJyk7XG4gICAgICBwbGFjZVN0YXJ0ZXJOb2RlKGcsIDQsIDcsICdzb2xhcicpO1xuICAgICAgcmV0dXJuIGc7XG4gICAgfSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgR3JpZFNpbSB9IGZyb20gJy4uL3NpbS9HcmlkU2ltJztcbmltcG9ydCB7IEdyaWRDZWxsLCBSZWdpb25JZCwgU2Vhc29uSWQsIFRvb2xJZCwgV2VhdGhlcklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgV2VhdGhlclBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuY29uc3QgUkVHSU9OX0ZJTEw6IFJlY29yZDxSZWdpb25JZCwgc3RyaW5nPiA9IHtcbiAgb2NlYW46ICdyZ2JhKDgsIDE3LCAzNiwgMCknLFxuICBzb3V0aDogJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjEwKScsXG4gIGNvYXN0OiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTEpJyxcbiAgaGVhcnRsYW5kOiAncmdiYSgxNiwgMTg1LCAxMjksIDAuMDkpJyxcbiAgbm9ydGg6ICdyZ2JhKDEyOSwgMTQwLCAyNDgsIDAuMTEpJyxcbn07XG5cbmNvbnN0IFJFR0lPTl9TVFJPS0U6IFJlY29yZDxSZWdpb25JZCwgc3RyaW5nPiA9IHtcbiAgb2NlYW46ICdyZ2JhKDMwLCA1OCwgMTAwLCAwLjE1KScsXG4gIHNvdXRoOiAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMjgpJyxcbiAgY29hc3Q6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zMCknLFxuICBoZWFydGxhbmQ6ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC4yNiknLFxuICBub3J0aDogJ3JnYmEoMTY1LCAxODAsIDI1MiwgMC4zMCknLFxufTtcblxuY29uc3QgUkVHSU9OX0xBQkVMUzogQXJyYXk8eyBpZDogUmVnaW9uSWQ7IG5hbWU6IHN0cmluZzsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyOyBjb2xvcjogc3RyaW5nIH0+ID0gW1xuICB7IGlkOiAnY29hc3QnLCBuYW1lOiAnV0lORFkgQ09BU1QnLCBjb2w6IDIuNSwgcm93OiAyLjM1LCBjb2xvcjogJyM3ZGQzZmMnIH0sXG4gIHsgaWQ6ICdub3J0aCcsIG5hbWU6ICdOT1JUSEVSTiBQRUFLUycsIGNvbDogOC41LCByb3c6IDEuMzUsIGNvbG9yOiAnI2M3ZDJmZScgfSxcbiAgeyBpZDogJ2hlYXJ0bGFuZCcsIG5hbWU6ICdDRU5UUkFMIEhFQVJUTEFORCcsIGNvbDogOC41LCByb3c6IDQuMzUsIGNvbG9yOiAnIzZlZTdiNycgfSxcbiAgeyBpZDogJ3NvdXRoJywgbmFtZTogJ1NVTkJFTFQgU09VVEgnLCBjb2w6IDcuMCwgcm93OiA3LjY1LCBjb2xvcjogJyNmZGU2OGEnIH0sXG5dO1xuXG5leHBvcnQgY2xhc3MgR3JpZFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICAvLyBDb21wdXRlZCBncmlkIHRyYW5zZm9ybVxuICBwdWJsaWMgdGlsZVNpemUgPSA1NjtcbiAgcHVibGljIG9mZnNldFggPSAwO1xuICBwdWJsaWMgb2Zmc2V0WSA9IDA7XG5cbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgcGFydGljbGVzOiBXZWF0aGVyUGFydGljbGVbXSA9IFtdO1xuICBwdWJsaWMgaG92ZXJlZENlbGw6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGhpZ2hsaWdodENlbGxzOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtdO1xuICBwdWJsaWMgYWN0aXZlVG9vbDogVG9vbElkID0gJ2FjJztcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgQ2FudmFzIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmluaXRQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NTsgaSsrKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgdng6IDAuMDIgKyBNYXRoLnJhbmRvbSgpICogMC4wNCxcbiAgICAgICAgdnk6IDAuMDEgKyBNYXRoLnJhbmRvbSgpICogMC4wMyxcbiAgICAgICAgc2l6ZTogMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgYWxwaGE6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIE1hdGguZmxvb3IocmVjdC53aWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCkpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMzAwLCBNYXRoLmZsb29yKHJlY3QuaGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodCkpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG5cbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KGNvbHM6IG51bWJlciwgcm93czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHRoaXMuaGVpZ2h0ID4gdGhpcy53aWR0aDtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB0aGlzLmhlaWdodCA8IDQ2MCB8fCB0aGlzLndpZHRoIDwgNjgwO1xuICAgIGNvbnN0IHRvcFBhZCA9IGlzQ29tcGFjdCA/IDYyIDogaXNQb3J0cmFpdCA/IDEzMiA6IDExMjtcbiAgICBjb25zdCBib3R0b21QYWQgPSBpc0NvbXBhY3QgPyAxMDQgOiBpc1BvcnRyYWl0ID8gMTM2IDogMTAyO1xuICAgIGNvbnN0IHNpZGVQYWQgPSBpc0NvbXBhY3QgPyAxNCA6IDI4O1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjAwLCB0aGlzLndpZHRoIC0gc2lkZVBhZCAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgdGhpcy5oZWlnaHQgLSB0b3BQYWQgLSBib3R0b21QYWQpO1xuXG4gICAgdGhpcy50aWxlU2l6ZSA9IE1hdGguZmxvb3IoTWF0aC5taW4oYXZhaWxXIC8gY29scywgYXZhaWxIIC8gcm93cykpO1xuICAgIGNvbnN0IGJvYXJkVyA9IHRoaXMudGlsZVNpemUgKiBjb2xzO1xuICAgIGNvbnN0IGJvYXJkSCA9IHRoaXMudGlsZVNpemUgKiByb3dzO1xuICAgIHRoaXMub2Zmc2V0WCA9IE1hdGguZmxvb3IoKHRoaXMud2lkdGggLSBib2FyZFcpIC8gMik7XG4gICAgdGhpcy5vZmZzZXRZID0gTWF0aC5mbG9vcih0b3BQYWQgKyAoYXZhaWxIIC0gYm9hcmRIKSAvIDIpO1xuICB9XG5cbiAgcHVibGljIHNjcmVlblRvQ2VsbChcbiAgICBjbGllbnRYOiBudW1iZXIsXG4gICAgY2xpZW50WTogbnVtYmVyLFxuICAgIGNvbHM6IG51bWJlcixcbiAgICByb3dzOiBudW1iZXJcbiAgKTogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IGNvbCA9IE1hdGguZmxvb3IoKHggLSB0aGlzLm9mZnNldFgpIC8gdGhpcy50aWxlU2l6ZSk7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcigoeSAtIHRoaXMub2Zmc2V0WSkgLyB0aGlzLnRpbGVTaXplKTtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gY29scyB8fCByb3cgPCAwIHx8IHJvdyA+PSByb3dzKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjb2wsIHJvdyB9O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzaW06IEdyaWRTaW0sIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuICAgIGNvbnN0IGNvbHMgPSBzaW0ubGV2ZWwuY29scztcbiAgICBjb25zdCByb3dzID0gc2ltLmxldmVsLnJvd3M7XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KGNvbHMsIHJvd3MpO1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyAxLiBEZWVwIG1pZG5pZ2h0LW5hdnkgb2NlYW4gYmFja2Ryb3Agd2l0aCBzZWFzb25hbCBhdG1vc3BoZXJlIHRpbnRcbiAgICB0aGlzLmRyYXdCYWNrZHJvcChjdHgsIHNpbS5jdXJyZW50U2Vhc29uLCBzaW0uY3VycmVudFdlYXRoZXIpO1xuXG4gICAgLy8gMi4gQ29udGluZW50YWwgZ3JpZCB0aWxlcywgY29hc3RsaW5lIGdsb3csIHJpdmVycyAmIG1vdW50YWluc1xuICAgIHRoaXMuZHJhd0NvbnRpbmVudChjdHgsIHNpbSk7XG5cbiAgICAvLyAzLiBSZWdpb24gd2F0ZXJtYXJrIGxhYmVsc1xuICAgIHRoaXMuZHJhd1JlZ2lvbkxhYmVscyhjdHgsIHNpbSk7XG5cbiAgICAvLyA0LiBQb3dlciBsaW5lcyAoQUMgJiBIVkRDKSArIGFuaW1hdGVkIGdsb3dpbmcgZW5lcmd5IHB1bHNlc1xuICAgIHRoaXMuZHJhd1Bvd2VyTGluZXMoY3R4LCBzaW0pO1xuXG4gICAgLy8gNS4gUG93ZXIgZmFjaWxpdGllcywgYmF0dGVyaWVzICYgY2l0aWVzXG4gICAgdGhpcy5kcmF3Tm9kZXMoY3R4LCBzaW0pO1xuXG4gICAgLy8gNi4gVHV0b3JpYWwgc3BvdGxpZ2h0IHJpbmdzICYgaG92ZXIgY3Vyc29yIHByZXZpZXdcbiAgICB0aGlzLmRyYXdIaWdobGlnaHRzQW5kSG92ZXIoY3R4LCBzaW0pO1xuXG4gICAgLy8gNy4gTGl2ZSBzZWFzb25hbCB3ZWF0aGVyIHBhcnRpY2xlc1xuICAgIHRoaXMuZHJhd1dlYXRoZXJQYXJ0aWNsZXMoY3R4LCBzaW0uY3VycmVudFNlYXNvbiwgc2ltLmN1cnJlbnRXZWF0aGVyLCBkdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZHJvcChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzZWFzb246IFNlYXNvbklkLFxuICAgIHdlYXRoZXI6IFdlYXRoZXJJZFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC40NSxcbiAgICAgIDQwLFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43OFxuICAgICk7XG5cbiAgICBpZiAoc2Vhc29uID09PSAnc3VtbWVyJykge1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwZjFmM2QnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDYwYzFhJyk7XG4gICAgfSBlbHNlIGlmIChzZWFzb24gPT09ICdhdXR1bW4nKSB7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzE0MWEzMycpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNzBhMTYnKTtcbiAgICB9IGVsc2UgaWYgKHNlYXNvbiA9PT0gJ3dpbnRlcicpIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMGQxZDM4Jyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzA0MDgxNCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzBiMWUzNicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNTBiMTgnKTtcbiAgICB9XG5cbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gU3VidGxlIGdsb2JhbCBjb29yZGluYXRlIGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3Qgc3RlcCA9IE1hdGgubWF4KDM2LCB0aGlzLnRpbGVTaXplKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IHRoaXMub2Zmc2V0WCAlIHN0ZXA7IHggPCB0aGlzLndpZHRoOyB4ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IHRoaXMub2Zmc2V0WSAlIHN0ZXA7IHkgPCB0aGlzLmhlaWdodDsgeSArPSBzdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLndpZHRoLCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIHNlYXNvbmFsIGxpZ2h0IHdhc2hcbiAgICBpZiAoc2Vhc29uID09PSAnc3VtbWVyJyAmJiB3ZWF0aGVyID09PSAnc3VubnknKSB7XG4gICAgICBjb25zdCBzdW5HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgICB0aGlzLmhlaWdodCAqIDAuODUsXG4gICAgICAgIDEwLFxuICAgICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgICB0aGlzLmhlaWdodCAqIDAuODUsXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjU1XG4gICAgICApO1xuICAgICAgc3VuR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjA5KScpO1xuICAgICAgc3VuR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjUxLCAxOTEsIDM2LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHN1bkdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIH0gZWxzZSBpZiAoc2Vhc29uID09PSAnd2ludGVyJykge1xuICAgICAgY29uc3QgaWNlR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNTUsXG4gICAgICAgIHRoaXMuaGVpZ2h0ICogMC4xNSxcbiAgICAgICAgMTAsXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjU1LFxuICAgICAgICB0aGlzLmhlaWdodCAqIDAuMTUsXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjU1XG4gICAgICApO1xuICAgICAgaWNlR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTQ3LCAxOTcsIDI1MywgMC4xMCknKTtcbiAgICAgIGljZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE0NywgMTk3LCAyNTMsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaWNlR3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29udGluZW50KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IEdyaWRTaW0pOiB2b2lkIHtcbiAgICBjb25zdCB0cyA9IHRoaXMudGlsZVNpemU7XG4gICAgY29uc3Qgcm93cyA9IHNpbS5sZXZlbC5yb3dzO1xuICAgIGNvbnN0IGNvbHMgPSBzaW0ubGV2ZWwuY29scztcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgcm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGlmIChjZWxsLnRlcnJhaW4gPT09ICdvY2VhbicpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IHggPSB0aGlzLm9mZnNldFggKyBjICogdHM7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLm9mZnNldFkgKyByICogdHM7XG4gICAgICAgIGNvbnN0IHBhZCA9IDI7XG5cbiAgICAgICAgLy8gTGFuZCB0aWxlIGJhc2VcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMGQxYjMyJztcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4ICsgcGFkLCB5ICsgcGFkLCB0cyAtIHBhZCAqIDIsIHRzIC0gcGFkICogMiwgNyk7XG4gICAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgICAgLy8gUmVnaW9uIHRpbnQgb3ZlcmxheVxuICAgICAgICBjdHguZmlsbFN0eWxlID0gUkVHSU9OX0ZJTExbY2VsbC5yZWdpb25dO1xuICAgICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHggKyBwYWQsIHkgKyBwYWQsIHRzIC0gcGFkICogMiwgdHMgLSBwYWQgKiAyLCA3KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAvLyBDcmlzcCB0YWN0aWNhbCBncmlkIGJvcmRlclxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBSRUdJT05fU1RST0tFW2NlbGwucmVnaW9uXTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBUZXJyYWluIG92ZXJsYXlzOiBSaXZlciwgTW91bnRhaW4sIFBhc3NcbiAgICAgICAgaWYgKGNlbGwudGVycmFpbiA9PT0gJ3JpdmVyJykge1xuICAgICAgICAgIHRoaXMuZHJhd1JpdmVyVGlsZShjdHgsIHgsIHksIHRzKTtcbiAgICAgICAgfSBlbHNlIGlmIChjZWxsLnRlcnJhaW4gPT09ICdtb3VudGFpbicpIHtcbiAgICAgICAgICB0aGlzLmRyYXdNb3VudGFpblRpbGUoY3R4LCB4LCB5LCB0cyk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2VsbC50ZXJyYWluID09PSAncGFzcycpIHtcbiAgICAgICAgICB0aGlzLmRyYXdQYXNzVGlsZShjdHgsIHgsIHksIHRzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpdmVyVGlsZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHRzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB4ICsgdHMgKiAwLjU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQsIDE2NSwgMjMzLCAwLjI4KSc7XG4gICAgY3R4LmZpbGxSZWN0KHggKyB0cyAqIDAuMTYsIHksIHRzICogMC42OCwgdHMpO1xuXG4gICAgLy8gQW5pbWF0ZWQgZmxvd2luZyBjZXJ1bGVhbiBjdXJyZW50IGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjcyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY29uc3QgZmxvd09mZnNldCA9ICh0aGlzLmFuaW1UaW1lICogMjIpICUgdHM7XG4gICAgZm9yIChsZXQgaSA9IC0xOyBpIDw9IDE7IGkrKykge1xuICAgICAgY29uc3Qgc3kgPSB5ICsgKChmbG93T2Zmc2V0ICsgaSAqICh0cyAqIDAuNSkpICUgdHMpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCAtIHRzICogMC4xMiwgc3kpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3ggKyB0cyAqIDAuMDYsIHN5ICsgdHMgKiAwLjE0LCBjeCAtIHRzICogMC4wOCwgc3kgKyB0cyAqIDAuMjgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TW91bnRhaW5UaWxlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdHM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3MSwgODUsIDEwNSwgMC41NSknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuXG4gICAgLy8gQmFjayBwZWFrXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHRzICogMC4xMiwgeSArIHRzICogMC44Mik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdHMgKiAwLjQyLCB5ICsgdHMgKiAwLjI0KTtcbiAgICBjdHgubGluZVRvKHggKyB0cyAqIDAuNzIsIHkgKyB0cyAqIDAuODIpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEZyb250IHBlYWtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTEsIDY1LCA4NSwgMC44NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyB0cyAqIDAuMzQsIHkgKyB0cyAqIDAuODQpO1xuICAgIGN0eC5saW5lVG8oeCArIHRzICogMC42NiwgeSArIHRzICogMC4zMCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdHMgKiAwLjkwLCB5ICsgdHMgKiAwLjg0KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTbm93IGNhcCBoaWdobGlnaHRcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjI2LCAyMzIsIDI0MCwgMC43NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyB0cyAqIDAuNDIsIHkgKyB0cyAqIDAuMjQpO1xuICAgIGN0eC5saW5lVG8oeCArIHRzICogMC4zNCwgeSArIHRzICogMC40MCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdHMgKiAwLjQ5LCB5ICsgdHMgKiAwLjM4KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFzc1RpbGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB0czogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC40NSknO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHRzICogMC4yMiwgeSArIDQpO1xuICAgIGN0eC5saW5lVG8oeCArIHRzICogMC4yMiwgeSArIHRzIC0gNCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgdHMgKiAwLjc4LCB5ICsgNCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdHMgKiAwLjc4LCB5ICsgdHMgLSA0KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMDMsIDIxMywgMjI1LCAwLjUpJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLm1heCg4LCBNYXRoLmZsb29yKHRzICogMC4xNykpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdQQVNTJywgeCArIHRzICogMC41LCB5ICsgdHMgKiAwLjg0KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmVnaW9uTGFiZWxzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IEdyaWRTaW0pOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVTZXQgPSBuZXcgU2V0PFJlZ2lvbklkPigpO1xuICAgIGZvciAoY29uc3Qgcm93IG9mIHNpbS5ncmlkKSB7XG4gICAgICBmb3IgKGNvbnN0IGNlbGwgb2Ygcm93KSB7XG4gICAgICAgIGlmIChjZWxsLnJlZ2lvbiAhPT0gJ29jZWFuJykgYWN0aXZlU2V0LmFkZChjZWxsLnJlZ2lvbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZm9udFNpemUgPSBNYXRoLm1heCg5LCBNYXRoLm1pbigxMywgTWF0aC5mbG9vcih0aGlzLnRpbGVTaXplICogMC4yMSkpKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2ZvbnRTaXplfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG5cbiAgICBmb3IgKGNvbnN0IGxibCBvZiBSRUdJT05fTEFCRUxTKSB7XG4gICAgICBpZiAoIWFjdGl2ZVNldC5oYXMobGJsLmlkKSkgY29udGludWU7XG4gICAgICBjb25zdCB4ID0gdGhpcy5vZmZzZXRYICsgbGJsLmNvbCAqIHRoaXMudGlsZVNpemU7XG4gICAgICBjb25zdCB5ID0gdGhpcy5vZmZzZXRZICsgbGJsLnJvdyAqIHRoaXMudGlsZVNpemU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNSwgMTEsIDI0LCAwLjYyKSc7XG4gICAgICBjb25zdCB3ID0gY3R4Lm1lYXN1cmVUZXh0KGxibC5uYW1lKS53aWR0aCArIDEyO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4IC0gdyAvIDIsIHkgLSBmb250U2l6ZSAqIDAuNzUsIHcsIGZvbnRTaXplICogMS41LCA0KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gbGJsLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC44NTtcbiAgICAgIGN0eC5maWxsVGV4dChsYmwubmFtZSwgeCwgeSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UG93ZXJMaW5lcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBHcmlkU2ltKTogdm9pZCB7XG4gICAgY29uc3QgdHMgPSB0aGlzLnRpbGVTaXplO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuXG4gICAgLy8gRHJhdyB3aXJlIHNlZ21lbnRzIHdpdGggcmFkaWFudCBvdXRlciBnbG93ICsgYnJpZ2h0IGlubmVyIGNvcmVcbiAgICBmb3IgKGNvbnN0IGVkZ2Ugb2Ygc2ltLmZsb3dFZGdlcykge1xuICAgICAgY29uc3QgeDEgPSB0aGlzLm9mZnNldFggKyAoZWRnZS5jMSArIDAuNSkgKiB0cztcbiAgICAgIGNvbnN0IHkxID0gdGhpcy5vZmZzZXRZICsgKGVkZ2UucjEgKyAwLjUpICogdHM7XG4gICAgICBjb25zdCB4MiA9IHRoaXMub2Zmc2V0WCArIChlZGdlLmMyICsgMC41KSAqIHRzO1xuICAgICAgY29uc3QgeTIgPSB0aGlzLm9mZnNldFkgKyAoZWRnZS5yMiArIDAuNSkgKiB0cztcblxuICAgICAgY29uc3QgaXNIdmRjID0gZWRnZS53aXJlID09PSAnaHZkYyc7XG4gICAgICBjb25zdCBiYXNlQ29sb3IgPSBpc0h2ZGMgPyAnI2U4NzlmOScgOiAnIzIyZDNlZSc7XG5cbiAgICAgIC8vIE91dGVyIGdsb3dcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzSHZkYyA/ICdyZ2JhKDIzMiwgMTIxLCAyNDksIDAuMzQpJyA6ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC4zMCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzSHZkYyA/IE1hdGgubWF4KDksIHRzICogMC4yKSA6IE1hdGgubWF4KDYsIHRzICogMC4xNCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgxLCB5MSk7XG4gICAgICBjdHgubGluZVRvKHgyLCB5Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENvcmUgbGluZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZWRnZS5pbnRlbnNpdHkgPiAwLjA1ID8gYmFzZUNvbG9yIDogJ3JnYmEoMTAwLCAxMTYsIDEzOSwgMC42NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzSHZkYyA/IDMuNSA6IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgIGN0eC5saW5lVG8oeDIsIHkyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZW5lcmd5IHB1bHNlIGRvdHMgYWxvbmcgYWN0aXZlIHdpcmVzXG4gICAgICBpZiAoZWRnZS5pbnRlbnNpdHkgPiAwLjA1KSB7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gMC42NSArIGVkZ2UuaW50ZW5zaXR5ICogMS4xO1xuICAgICAgICBjb25zdCBwaGFzZSA9ICh0aGlzLmFuaW1UaW1lICogc3BlZWQpICUgMTtcbiAgICAgICAgY29uc3QgdCA9IGVkZ2UuZGlyZWN0aW9uID09PSAxID8gcGhhc2UgOiAxIC0gcGhhc2U7XG4gICAgICAgIGNvbnN0IHB4ID0geDEgKyAoeDIgLSB4MSkgKiB0O1xuICAgICAgICBjb25zdCBweSA9IHkxICsgKHkyIC0geTEpICogdDtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSBlZGdlLmNvbG9yO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBpc0h2ZGMgPyA0LjIgOiAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcganVuY3Rpb24gaHVicyBvbiB3aXJlLW9ubHkgdGlsZXMgc28gY2lyY3VpdHMgbG9vayBjcmlzcFxuICAgIGZvciAoY29uc3Qgcm93IG9mIHNpbS5ncmlkKSB7XG4gICAgICBmb3IgKGNvbnN0IGNlbGwgb2Ygcm93KSB7XG4gICAgICAgIGlmIChjZWxsLndpcmUgPT09ICdub25lJyB8fCBjZWxsLm5vZGUgIT09ICdub25lJykgY29udGludWU7XG4gICAgICAgIGNvbnN0IGN4ID0gdGhpcy5vZmZzZXRYICsgKGNlbGwuY29sICsgMC41KSAqIHRzO1xuICAgICAgICBjb25zdCBjeSA9IHRoaXMub2Zmc2V0WSArIChjZWxsLnJvdyArIDAuNSkgKiB0cztcbiAgICAgICAgY29uc3QgaXNIdmRjID0gY2VsbC53aXJlID09PSAnaHZkYyc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBpc0h2ZGMgPyAnI2YwYWJmYycgOiAnIzY3ZThmOSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIGlzSHZkYyA/IDQuOCA6IDMuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdOb2RlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBHcmlkU2ltKTogdm9pZCB7XG4gICAgY29uc3QgdHMgPSB0aGlzLnRpbGVTaXplO1xuICAgIGZvciAoY29uc3Qgcm93IG9mIHNpbS5ncmlkKSB7XG4gICAgICBmb3IgKGNvbnN0IGNlbGwgb2Ygcm93KSB7XG4gICAgICAgIGlmIChjZWxsLm5vZGUgPT09ICdub25lJykgY29udGludWU7XG4gICAgICAgIGNvbnN0IGN4ID0gdGhpcy5vZmZzZXRYICsgKGNlbGwuY29sICsgMC41KSAqIHRzO1xuICAgICAgICBjb25zdCBjeSA9IHRoaXMub2Zmc2V0WSArIChjZWxsLnJvdyArIDAuNSkgKiB0cztcbiAgICAgICAgY29uc3QgcmFkID0gdHMgKiAwLjM2O1xuXG4gICAgICAgIGlmIChjZWxsLm5vZGUgPT09ICdzb2xhcicpIHRoaXMuZHJhd1NvbGFyTm9kZShjdHgsIGN4LCBjeSwgcmFkLCBjZWxsKTtcbiAgICAgICAgZWxzZSBpZiAoY2VsbC5ub2RlID09PSAnd2luZCcpIHRoaXMuZHJhd1dpbmROb2RlKGN0eCwgY3gsIGN5LCByYWQsIGNlbGwpO1xuICAgICAgICBlbHNlIGlmIChjZWxsLm5vZGUgPT09ICdudWNsZWFyJykgdGhpcy5kcmF3TnVjbGVhck5vZGUoY3R4LCBjeCwgY3ksIHJhZCwgY2VsbCk7XG4gICAgICAgIGVsc2UgaWYgKGNlbGwubm9kZSA9PT0gJ2JhdHRlcnknKSB0aGlzLmRyYXdCYXR0ZXJ5Tm9kZShjdHgsIGN4LCBjeSwgcmFkLCBjZWxsKTtcbiAgICAgICAgZWxzZSBpZiAoY2VsbC5ub2RlID09PSAnY2l0eScpIHRoaXMuZHJhd0NpdHlOb2RlKGN0eCwgY3gsIGN5LCByYWQsIHRzLCBjZWxsKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTb2xhck5vZGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBjZWxsOiBHcmlkQ2VsbFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMTYpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmYmJmMjQnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gY2VsbC5jdXJyZW50T3V0cHV0TVcgPiAyMCA/IDEyIDogNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBTb2xhciBwYW5lbCBncmlkIGljb25cbiAgICBjb25zdCBwdyA9IHIgKiAxLjE7XG4gICAgY29uc3QgcGggPSByICogMC43MjtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmNTllMGInO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHB3IC8gMiwgY3kgLSBwaCAvIDIsIHB3LCBwaCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwZjE3MmEnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gcGggLyAyKTtcbiAgICBjdHgubGluZVRvKGN4LCBjeSArIHBoIC8gMik7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIHB3IC8gMiwgY3kpO1xuICAgIGN0eC5saW5lVG8oY3ggKyBwdyAvIDIsIGN5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICB0aGlzLmRyYXdNaW5pQmFkZ2UoY3R4LCBjeCwgY3kgKyByICsgNSwgYCR7TWF0aC5yb3VuZChjZWxsLmN1cnJlbnRPdXRwdXRNVyl9TVdgLCAnI2ZkZTY4YScpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdXaW5kTm9kZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGNlbGw6IEdyaWRDZWxsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xNiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnIzM4YmRmOCc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBUb3dlclxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZTBmMmZlJztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCwgY3kgKyByICogMC42NSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3Bpbm5pbmcgMy1ibGFkZSByb3RvclxuICAgIGNvbnN0IHNwaW5TcGVlZCA9IDEuMiArIChjZWxsLmN1cnJlbnRPdXRwdXRNVyAvIDU1KSAqIDMuNTtcbiAgICBjb25zdCBhbmdsZSA9IHRoaXMuYW5pbVRpbWUgKiBzcGluU3BlZWQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM3ZGQzZmMnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBhbmdsZSArIChpICogTWF0aC5QSSAqIDIpIC8gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gciAqIDAuMDgpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKGEpICogciAqIDAuNjUsIGN5IC0gciAqIDAuMDggKyBNYXRoLnNpbihhKSAqIHIgKiAwLjY1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdNaW5pQmFkZ2UoY3R4LCBjeCwgY3kgKyByICsgNSwgYCR7TWF0aC5yb3VuZChjZWxsLmN1cnJlbnRPdXRwdXRNVyl9TVdgLCAnI2JhZTZmZCcpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdOdWNsZWFyTm9kZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGNlbGw6IEdyaWRDZWxsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC4xOCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzRkMzk5JztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjMzRkMzk5JztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIC8vIEF0b20gLyBDbGVhbiBGaXJtIENvcmUgcmluZ3NcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2E3ZjNkMCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICAgIGN0eC5yb3RhdGUoKGkgKiBNYXRoLlBJKSAvIDMgKyB0aGlzLmFuaW1UaW1lICogMC4zNSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgwLCAwLCByICogMC42MiwgciAqIDAuMjYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByICogMC4xOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICB0aGlzLmRyYXdNaW5pQmFkZ2UoY3R4LCBjeCwgY3kgKyByICsgNSwgYCR7TWF0aC5yb3VuZChjZWxsLmN1cnJlbnRPdXRwdXRNVyl9TVdgLCAnIzZlZTdiNycpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYXR0ZXJ5Tm9kZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGNlbGw6IEdyaWRDZWxsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgcGN0ID1cbiAgICAgIGNlbGwuYmF0dGVyeUNhcGFjaXR5TVdoID4gMCA/IGNlbGwuYmF0dGVyeUNoYXJnZU1XaCAvIGNlbGwuYmF0dGVyeUNhcGFjaXR5TVdoIDogMDtcbiAgICBjb25zdCBpc0NoYXJnaW5nID0gY2VsbC5iYXR0ZXJ5Rmxvd01XID4gMTtcbiAgICBjb25zdCBpc0Rpc2NoYXJnaW5nID0gY2VsbC5iYXR0ZXJ5Rmxvd01XIDwgLTE7XG4gICAgY29uc3QgcmluZ0NvbG9yID0gaXNDaGFyZ2luZyA/ICcjMzRkMzk5JyA6IGlzRGlzY2hhcmdpbmcgPyAnI2MwODRmYycgOiAnI2E3OGJmYSc7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTY3LCAxMzksIDI1MCwgMC4xNiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJpbmdDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IHJpbmdDb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IGlzQ2hhcmdpbmcgfHwgaXNEaXNjaGFyZ2luZyA/IDEyIDogNTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGN4IC0gciAqIDAuODIsIGN5IC0gciAqIDAuODgsIHIgKiAxLjY0LCByICogMS43NiwgNik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgLy8gTGl2ZSB2ZXJ0aWNhbCBjaGFyZ2UgYmFyXG4gICAgY29uc3QgaW5uZXJIID0gciAqIDEuMztcbiAgICBjb25zdCBpbm5lclcgPSByICogMS4wNTtcbiAgICBjb25zdCBmaWxsSCA9IE1hdGgubWF4KDIsIGlubmVySCAqIHBjdCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuOCknO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIGlubmVyVyAvIDIsIGN5IC0gaW5uZXJIIC8gMiwgaW5uZXJXLCBpbm5lckgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSByaW5nQ29sb3I7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gaW5uZXJXIC8gMiwgY3kgKyBpbm5lckggLyAyIC0gZmlsbEgsIGlubmVyVywgZmlsbEgpO1xuXG4gICAgY29uc3QgYXJyb3cgPSBpc0NoYXJnaW5nID8gJ1x1MjVCMicgOiBpc0Rpc2NoYXJnaW5nID8gJ1x1MjVCQycgOiAnJztcbiAgICB0aGlzLmRyYXdNaW5pQmFkZ2UoY3R4LCBjeCwgY3kgKyByICsgNSwgYCR7TWF0aC5yb3VuZChwY3QgKiAxMDApfSUke2Fycm93fWAsICcjZGRkNmZlJyk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NpdHlOb2RlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgdHM6IG51bWJlcixcbiAgICBjZWxsOiBHcmlkQ2VsbFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHVzaW5nRm9zc2lsID0gY2VsbC5mb3NzaWxCYWNrdXBNVyA+IDI7XG4gICAgY29uc3QgaXNMaXQgPSBjZWxsLnBvd2VyZWQgJiYgIXVzaW5nRm9zc2lsO1xuICAgIGNvbnN0IHN0YXR1c0NvbG9yID0gaXNMaXQgPyAnIzIyZDNlZScgOiB1c2luZ0Zvc3NpbCA/ICcjZmI5MjNjJyA6ICcjZmI3MTg1JztcbiAgICBjb25zdCBwdWxzZSA9ICFpc0xpdCA/IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDYpIDogMTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpc0xpdFxuICAgICAgPyAncmdiYSgzNCwgMjExLCAyMzgsIDAuMTgpJ1xuICAgICAgOiB1c2luZ0Zvc3NpbFxuICAgICAgPyAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMjIpJ1xuICAgICAgOiBgcmdiYSgyNTEsIDExMywgMTMzLCAkezAuMTggKyAwLjIyICogcHVsc2V9KWA7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdHVzQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBzdGF0dXNDb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IGlzTGl0ID8gMTQgOiAxOCAqIHB1bHNlO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciAqIDEuMDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBDcmlzcCBjaXR5IHNreWxpbmUgdmVjdG9yXG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzTGl0ID8gJyNmOGZhZmMnIDogJyNjYmQ1ZTEnO1xuICAgIGNvbnN0IGJ3ID0gciAqIDAuMzQ7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gYncgKiAxLjQ1LCBjeSAtIHIgKiAwLjIyLCBidyAqIDAuODUsIHIgKiAwLjcyKTtcbiAgICBjdHguZmlsbFJlY3QoY3ggLSBidyAqIDAuNDIsIGN5IC0gciAqIDAuNjIsIGJ3ICogMC45LCByICogMS4xMik7XG4gICAgY3R4LmZpbGxSZWN0KGN4ICsgYncgKiAwLjYyLCBjeSAtIHIgKiAwLjM1LCBidyAqIDAuODIsIHIgKiAwLjg1KTtcblxuICAgIC8vIExpdCB3aW5kb3dzXG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzTGl0ID8gJyNmZGUwNDcnIDogJyMzMzQxNTUnO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIGJ3ICogMC4yLCBjeSAtIHIgKiAwLjQyLCBidyAqIDAuMjIsIHIgKiAwLjE2KTtcbiAgICBjdHguZmlsbFJlY3QoY3ggKyBidyAqIDAuMTIsIGN5IC0gciAqIDAuNDIsIGJ3ICogMC4yMiwgciAqIDAuMTYpO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIGJ3ICogMC4yLCBjeSAtIHIgKiAwLjE0LCBidyAqIDAuMjIsIHIgKiAwLjE2KTtcblxuICAgIC8vIENpdHkgbmFtZSBwbGF0ZSBhYm92ZVxuICAgIGlmIChjZWxsLmNpdHlOYW1lKSB7XG4gICAgICBjb25zdCBmb250U2l6ZSA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMywgTWF0aC5mbG9vcih0cyAqIDAuMjIpKSk7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtmb250U2l6ZX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGNlbGwuY2l0eU5hbWUpLndpZHRoICsgMTA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTMsIDI4LCAwLjg2KSc7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGN4IC0gdHcgLyAyLCBjeSAtIHIgLSBmb250U2l6ZSAtIDcsIHR3LCBmb250U2l6ZSArIDUsIDQpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXR1c0NvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGNlbGwuY2l0eU5hbWUsIGN4LCBjeSAtIHIgLSBmb250U2l6ZSAqIDAuNSAtIDQpO1xuICAgIH1cblxuICAgIC8vIERlbWFuZCByZWFkb3V0IGJlbG93XG4gICAgY29uc3QgbGFiZWwgPSBpc0xpdFxuICAgICAgPyBgJHtNYXRoLnJvdW5kKGNlbGwuY3VycmVudERlbWFuZE1XKX1NVyBcdTI3MTNgXG4gICAgICA6IHVzaW5nRm9zc2lsXG4gICAgICA/IGBGT1NTSUwhYFxuICAgICAgOiBgREFSSyAke01hdGgucm91bmQoY2VsbC5jdXJyZW50RGVtYW5kTVcpfU1XYDtcbiAgICB0aGlzLmRyYXdNaW5pQmFkZ2UoY3R4LCBjeCwgY3kgKyByICsgNywgbGFiZWwsIGlzTGl0ID8gJyM2N2U4ZjknIDogJyNmZGE0YWYnKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWluaUJhZGdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgY29sb3I6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBmb250U2l6ZSA9IE1hdGgubWF4KDksIE1hdGgubWluKDExLCBNYXRoLmZsb29yKHRoaXMudGlsZVNpemUgKiAwLjE4KSkpO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2ZvbnRTaXplfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHRleHQpLndpZHRoICsgODtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNSwgMTEsIDI0LCAwLjg1KSc7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBjeCAtIHR3IC8gMiwgY3kgLSBmb250U2l6ZSAqIDAuNjUsIHR3LCBmb250U2l6ZSAqIDEuMywgMyk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgY3gsIGN5KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hpZ2hsaWdodHNBbmRIb3ZlcihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBHcmlkU2ltKTogdm9pZCB7XG4gICAgY29uc3QgdHMgPSB0aGlzLnRpbGVTaXplO1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBUdXRvcmlhbCBnbG93aW5nIHNwb3RsaWdodCB0aWxlc1xuICAgIGlmICh0aGlzLmhpZ2hsaWdodENlbGxzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDUuMik7XG4gICAgICBmb3IgKGNvbnN0IFtjb2wsIHJvd10gb2YgdGhpcy5oaWdobGlnaHRDZWxscykge1xuICAgICAgICBjb25zdCB4ID0gdGhpcy5vZmZzZXRYICsgY29sICogdHM7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLm9mZnNldFkgKyByb3cgKiB0cztcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMzQsIDIxMSwgMjM4LCAkezAuNTUgKyAwLjQ1ICogcHVsc2V9KWA7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgzNCwgMjExLCAyMzgsICR7MC4xMCArIDAuMTQgKiBwdWxzZX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4ICsgMywgeSArIDMsIHRzIC0gNiwgdHMgLSA2LCA4KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhvdmVyIHByZXZpZXdcbiAgICBpZiAodGhpcy5ob3ZlcmVkQ2VsbCkge1xuICAgICAgY29uc3QgeyBjb2wsIHJvdyB9ID0gdGhpcy5ob3ZlcmVkQ2VsbDtcbiAgICAgIGNvbnN0IGNoZWNrID0gc2ltLmNhbkFwcGx5VG9vbChjb2wsIHJvdywgdGhpcy5hY3RpdmVUb29sKTtcbiAgICAgIGNvbnN0IHggPSB0aGlzLm9mZnNldFggKyBjb2wgKiB0cztcbiAgICAgIGNvbnN0IHkgPSB0aGlzLm9mZnNldFkgKyByb3cgKiB0cztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNoZWNrLm9rID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjkpJyA6ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuNzUpJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjaGVjay5vayA/ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC4xNCknIDogJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC4xMCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHggKyAyLCB5ICsgMiwgdHMgLSA0LCB0cyAtIDQsIDcpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2VhdGhlclBhcnRpY2xlcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzZWFzb246IFNlYXNvbklkLFxuICAgIHdlYXRoZXI6IFdlYXRoZXJJZCxcbiAgICBkdDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBsZXQgdnggPSBwLnZ4O1xuICAgICAgbGV0IHZ5ID0gcC52eTtcblxuICAgICAgaWYgKHNlYXNvbiA9PT0gJ3dpbnRlcicpIHtcbiAgICAgICAgdnggPSAwLjAxNTtcbiAgICAgICAgdnkgPSAwLjA2NTtcbiAgICAgIH0gZWxzZSBpZiAod2VhdGhlciA9PT0gJ3dpbmR5JyB8fCBzZWFzb24gPT09ICdhdXR1bW4nKSB7XG4gICAgICAgIHZ4ID0gMC4xNDtcbiAgICAgICAgdnkgPSAwLjAxNTtcbiAgICAgIH0gZWxzZSBpZiAoc2Vhc29uID09PSAnc3VtbWVyJykge1xuICAgICAgICB2eCA9IDAuMDE7XG4gICAgICAgIHZ5ID0gLTAuMDE1O1xuICAgICAgfVxuXG4gICAgICBwLnggPSAocC54ICsgdnggKiBkdCArIDEpICUgMTtcbiAgICAgIHAueSA9IChwLnkgKyB2eSAqIGR0ICsgMSkgJSAxO1xuXG4gICAgICBjb25zdCBweCA9IHAueCAqIHRoaXMud2lkdGg7XG4gICAgICBjb25zdCBweSA9IHAueSAqIHRoaXMuaGVpZ2h0O1xuXG4gICAgICBpZiAoc2Vhc29uID09PSAnd2ludGVyJykge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjI0LCAyNDIsIDI1NCwgJHtwLmFscGhhICogMC43fSlgO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSBpZiAod2VhdGhlciA9PT0gJ3dpbmR5JyB8fCBzZWFzb24gPT09ICdhdXR1bW4nKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgICAgc2Vhc29uID09PSAnYXV0dW1uJ1xuICAgICAgICAgICAgPyBgcmdiYSgyNTEsIDE0NiwgNjAsICR7cC5hbHBoYSAqIDAuNDJ9KWBcbiAgICAgICAgICAgIDogYHJnYmEoMTI1LCAyMTEsIDI1MiwgJHtwLmFscGhhICogMC40NX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGN0eC5saW5lVG8ocHggKyAxOCArIHAuc2l6ZSAqIDUsIHB5ICsgMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH0gZWxzZSBpZiAoc2Vhc29uID09PSAnc3VtbWVyJykge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjUzLCAyMjQsIDcxLCAke3AuYWxwaGEgKiAwLjM1fSlgO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBwLnNpemUgKiAwLjksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxMTAsIDIzMSwgMTgzLCAke3AuYWxwaGEgKiAwLjM1fSlgO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBwLnNpemUgKiAwLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHIsIHkpO1xuICAgIGN0eC5saW5lVG8oeCArIHcgLSByLCB5KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSwgeCArIHcsIHkgKyByKTtcbiAgICBjdHgubGluZVRvKHggKyB3LCB5ICsgaCAtIHIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5ICsgaCwgeCArIHcgLSByLCB5ICsgaCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgciwgeSArIGgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHkgKyBoLCB4LCB5ICsgaCAtIHIpO1xuICAgIGN0eC5saW5lVG8oeCwgeSArIHIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHksIHggKyByLCB5KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBUT09MX1NQRUNTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHtcbiAgRmxvd0VkZ2UsXG4gIEdyaWRDZWxsLFxuICBMZXZlbENvbmZpZyxcbiAgUmVnaW9uSWQsXG4gIFNlYXNvbklkLFxuICBTaW1NZXRyaWNzLFxuICBUb29sSWQsXG4gIFdlYXRoZXJJZCxcbiAgV2VhdGhlclNsb3QsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgUkVHSU9OX1NPTEFSX0JPTlVTOiBSZWNvcmQ8UmVnaW9uSWQsIG51bWJlcj4gPSB7XG4gIG9jZWFuOiAwLFxuICBzb3V0aDogMS4zLFxuICBoZWFydGxhbmQ6IDEuMCxcbiAgY29hc3Q6IDAuODUsXG4gIG5vcnRoOiAwLjY1LFxufTtcblxuY29uc3QgUkVHSU9OX1dJTkRfQk9OVVM6IFJlY29yZDxSZWdpb25JZCwgbnVtYmVyPiA9IHtcbiAgb2NlYW46IDAsXG4gIGNvYXN0OiAxLjM1LFxuICBub3J0aDogMS4yLFxuICBoZWFydGxhbmQ6IDAuOSxcbiAgc291dGg6IDAuNzUsXG59O1xuXG5jb25zdCBESVJTOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgWzEsIDBdLFxuICBbLTEsIDBdLFxuICBbMCwgMV0sXG4gIFswLCAtMV0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50Q2FsbGJhY2tzIHtcbiAgb25TZWFzb25DaGFuZ2U/OiAoc2Vhc29uOiBTZWFzb25JZCwgc2xvdDogV2VhdGhlclNsb3QpID0+IHZvaWQ7XG4gIG9uQWxlcnQ/OiAocmVhc29uOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uU3RhZ2VDb21wbGV0ZT86IChwYXNzZWQ6IGJvb2xlYW4sIHNjb3JlOiBudW1iZXIsIHN0YXJzOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHcmlkU2ltIHtcbiAgcHVibGljIGxldmVsOiBMZXZlbENvbmZpZztcbiAgcHVibGljIGdyaWQ6IEdyaWRDZWxsW11bXTtcbiAgcHVibGljIGJ1ZGdldE06IG51bWJlcjtcbiAgcHVibGljIHNwZW50TSA9IDA7XG5cbiAgLy8gUmVhbC13b3JsZCBvcmNoZXN0cmF0aW9uIHRvZ2dsZXNcbiAgcHVibGljIHN0b3JhZ2VSZXNlcnZlUGN0ID0gMjA7IC8vIDAsIDIwLCBvciA0MFxuICBwdWJsaWMgaHZkY1ByaW9yaXR5QmFsYW5jZSA9IHRydWU7XG5cbiAgLy8gVGltZSBwcm9ncmVzc2lvbiAoaW4gc2ltdWxhdGVkIGhvdXJzKVxuICBwdWJsaWMgc2ltUnVubmluZyA9IGZhbHNlO1xuICBwdWJsaWMgc2ltU3BlZWQgPSAxOyAvLyAxeCBvciAyeFxuICBwdWJsaWMgZWxhcHNlZEhvdXJzID0gMDtcbiAgcHVibGljIHRvdGFsSG91cnMgPSAwO1xuICBwdWJsaWMgY3VycmVudFNsb3RJbmRleCA9IDA7XG4gIHB1YmxpYyBjdXJyZW50U2Vhc29uOiBTZWFzb25JZCA9ICdzcHJpbmcnO1xuICBwdWJsaWMgY3VycmVudFdlYXRoZXI6IFdlYXRoZXJJZCA9ICdzdW5ueSc7XG4gIHB1YmxpYyBob3VyQWNjdW11bGF0b3IgPSAwO1xuXG4gIC8vIE1pc3Npb24gYWNjdW11bGF0b3JzIGZvciBhY2N1cmF0ZSBlbmQtb2Ytc3RhZ2Ugc2NvcmluZ1xuICBwcml2YXRlIHNhbXBsZUNvdW50ID0gMDtcbiAgcHJpdmF0ZSBzdW1MaWdodHNPblBjdCA9IDA7XG4gIHByaXZhdGUgc3VtQ2FyYm9uRyA9IDA7XG4gIHByaXZhdGUgc3VtQmlsbFVzZCA9IDA7XG4gIHByaXZhdGUgYWxlcnRDb29sZG93biA9IDA7XG5cbiAgcHVibGljIG1ldHJpY3M6IFNpbU1ldHJpY3M7XG4gIHB1YmxpYyBmbG93RWRnZXM6IEZsb3dFZGdlW10gPSBbXTtcbiAgcHVibGljIHN0YWdlRmluaXNoZWQgPSBmYWxzZTtcbiAgcHVibGljIHN0YWdlUGFzc2VkID0gZmFsc2U7XG4gIHB1YmxpYyBsYXN0U2NvcmUgPSAwO1xuICBwdWJsaWMgbGFzdFN0YXJzID0gMDtcblxuICBwcml2YXRlIGNhbGxiYWNrczogU2ltRXZlbnRDYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IobGV2ZWw6IExldmVsQ29uZmlnLCBjYWxsYmFja3M6IFNpbUV2ZW50Q2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmxldmVsID0gbGV2ZWw7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5ncmlkID0gbGV2ZWwuYnVpbGRHcmlkKCk7XG4gICAgdGhpcy5idWRnZXRNID0gbGV2ZWwuYnVkZ2V0TTtcbiAgICB0aGlzLnRvdGFsSG91cnMgPSBsZXZlbC5zY2hlZHVsZS5yZWR1Y2UoKGFjYywgcykgPT4gYWNjICsgcy5kdXJhdGlvbkhvdXJzLCAwKTtcbiAgICB0aGlzLmN1cnJlbnRTZWFzb24gPSBsZXZlbC5zY2hlZHVsZVswXS5zZWFzb247XG4gICAgdGhpcy5jdXJyZW50V2VhdGhlciA9IGxldmVsLnNjaGVkdWxlWzBdLndlYXRoZXI7XG4gICAgdGhpcy5tZXRyaWNzID0gdGhpcy5jcmVhdGVFbXB0eU1ldHJpY3MoKTtcbiAgICB0aGlzLmV2YWx1YXRlSW5zdGFudFN0YXRlKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbXB0eU1ldHJpY3MoKTogU2ltTWV0cmljcyB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGxpZ2h0c09uUGN0OiAxMDAsXG4gICAgICBpbnN0YW50TGlnaHRzT25QY3Q6IDEwMCxcbiAgICAgIGNhcmJvbkludGVuc2l0eTogMCxcbiAgICAgIGhvdXNlaG9sZEJpbGw6IDc1LFxuICAgICAgdG90YWxDbGVhbk1XOiAwLFxuICAgICAgdG90YWxTb2xhck1XOiAwLFxuICAgICAgdG90YWxXaW5kTVc6IDAsXG4gICAgICB0b3RhbE51Y2xlYXJNVzogMCxcbiAgICAgIHRvdGFsQmF0dGVyeUZsb3dNVzogMCxcbiAgICAgIHRvdGFsQmF0dGVyeVBjdDogNTAsXG4gICAgICB0b3RhbERlbWFuZE1XOiAwLFxuICAgICAgdG90YWxGb3NzaWxNVzogMCxcbiAgICAgIGN1cnRhaWxlZE1XOiAwLFxuICAgICAgY29ubmVjdGVkQ2l0aWVzOiAwLFxuICAgICAgdG90YWxDaXRpZXM6IDAsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50U2xvdCgpOiBXZWF0aGVyU2xvdCB7XG4gICAgcmV0dXJuIHRoaXMubGV2ZWwuc2NoZWR1bGVbdGhpcy5jdXJyZW50U2xvdEluZGV4XSA/PyB0aGlzLmxldmVsLnNjaGVkdWxlWzBdO1xuICB9XG5cbiAgcHVibGljIGdldFByb2dyZXNzKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMudG90YWxIb3VycyA+IDAgPyBNYXRoLm1pbigxLCB0aGlzLmVsYXBzZWRIb3VycyAvIHRoaXMudG90YWxIb3VycykgOiAwO1xuICB9XG5cbiAgcHVibGljIHJlc2V0U3RhZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5ncmlkID0gdGhpcy5sZXZlbC5idWlsZEdyaWQoKTtcbiAgICB0aGlzLmJ1ZGdldE0gPSB0aGlzLmxldmVsLmJ1ZGdldE07XG4gICAgdGhpcy5zcGVudE0gPSAwO1xuICAgIHRoaXMuc2ltUnVubmluZyA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZEhvdXJzID0gMDtcbiAgICB0aGlzLmN1cnJlbnRTbG90SW5kZXggPSAwO1xuICAgIHRoaXMuaG91ckFjY3VtdWxhdG9yID0gMDtcbiAgICB0aGlzLnNhbXBsZUNvdW50ID0gMDtcbiAgICB0aGlzLnN1bUxpZ2h0c09uUGN0ID0gMDtcbiAgICB0aGlzLnN1bUNhcmJvbkcgPSAwO1xuICAgIHRoaXMuc3VtQmlsbFVzZCA9IDA7XG4gICAgdGhpcy5zdGFnZUZpbmlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFnZVBhc3NlZCA9IGZhbHNlO1xuICAgIHRoaXMuY3VycmVudFNlYXNvbiA9IHRoaXMubGV2ZWwuc2NoZWR1bGVbMF0uc2Vhc29uO1xuICAgIHRoaXMuY3VycmVudFdlYXRoZXIgPSB0aGlzLmxldmVsLnNjaGVkdWxlWzBdLndlYXRoZXI7XG4gICAgdGhpcy5ldmFsdWF0ZUluc3RhbnRTdGF0ZSgwKTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5BcHBseVRvb2woXG4gICAgY29sOiBudW1iZXIsXG4gICAgcm93OiBudW1iZXIsXG4gICAgdG9vbDogVG9vbElkXG4gICk6IHsgb2s6IGJvb2xlYW47IHJlYXNvbj86IHN0cmluZyB9IHtcbiAgICBpZiAocm93IDwgMCB8fCByb3cgPj0gdGhpcy5sZXZlbC5yb3dzIHx8IGNvbCA8IDAgfHwgY29sID49IHRoaXMubGV2ZWwuY29scykge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdPdXQgb2YgYm91bmRzJyB9O1xuICAgIH1cbiAgICBjb25zdCBjZWxsID0gdGhpcy5ncmlkW3Jvd11bY29sXTtcbiAgICBpZiAoY2VsbC50ZXJyYWluID09PSAnb2NlYW4nKSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0Nhbm5vdCBidWlsZCBpbiB0aGUgb2NlYW4nIH07XG4gICAgfVxuXG4gICAgaWYgKHRvb2wgPT09ICdkZW1vbGlzaCcpIHtcbiAgICAgIGlmIChjZWxsLmxvY2tlZCkgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdDb3JlIGNpdHkgb3Igc3RhcnRlciBub2RlIGlzIGxvY2tlZCcgfTtcbiAgICAgIGlmIChjZWxsLm5vZGUgPT09ICdub25lJyAmJiBjZWxsLndpcmUgPT09ICdub25lJykge1xuICAgICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ05vdGhpbmcgdG8gcmVtb3ZlJyB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIHsgb2s6IHRydWUgfTtcbiAgICB9XG5cbiAgICBjb25zdCBzcGVjID0gVE9PTF9TUEVDU1t0b29sXTtcbiAgICBpZiAoIXRoaXMubGV2ZWwudW5sb2NrZWRUb29scy5pbmNsdWRlcyh0b29sKSkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdVbmxvY2tlZCBpbiBhIGxhdGVyIHN0YWdlJyB9O1xuICAgIH1cblxuICAgIGlmICh0b29sID09PSAnYWMnKSB7XG4gICAgICBpZiAoY2VsbC50ZXJyYWluID09PSAncml2ZXInKSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVXNlIEhWREMgdG8gY3Jvc3MgdGhlIEdyZWF0IFJpdmVyJyB9O1xuICAgICAgfVxuICAgICAgaWYgKGNlbGwudGVycmFpbiA9PT0gJ21vdW50YWluJykge1xuICAgICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1JvdXRlIGFyb3VuZCBNb3VudGFpbnMgdmlhIGEgUGFzcycgfTtcbiAgICAgIH1cbiAgICAgIGlmIChjZWxsLm5vZGUgIT09ICdub25lJykge1xuICAgICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1RpbGUgYWxyZWFkeSBoYXMgYSBmYWNpbGl0eSAoYXV0by1jb25uZWN0cyknIH07XG4gICAgICB9XG4gICAgICBpZiAoY2VsbC53aXJlID09PSAnYWMnKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0FDIGxpbmUgYWxyZWFkeSBoZXJlJyB9O1xuICAgICAgaWYgKGNlbGwud2lyZSA9PT0gJ2h2ZGMnKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0hWREMgbGluZSBhbHJlYWR5IGhlcmUnIH07XG4gICAgICBpZiAodGhpcy5idWRnZXRNIDwgc3BlYy5jb3N0TSkgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdOb3QgZW5vdWdoIGJ1ZGdldCcgfTtcbiAgICAgIHJldHVybiB7IG9rOiB0cnVlIH07XG4gICAgfVxuXG4gICAgaWYgKHRvb2wgPT09ICdodmRjJykge1xuICAgICAgaWYgKGNlbGwudGVycmFpbiA9PT0gJ21vdW50YWluJykge1xuICAgICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1JvdXRlIHRocm91Z2ggTW91bnRhaW4gUGFzc2VzIG9yIG92ZXIgUml2ZXJzJyB9O1xuICAgICAgfVxuICAgICAgaWYgKGNlbGwubm9kZSAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnVGlsZSBhbHJlYWR5IGhhcyBhIGZhY2lsaXR5JyB9O1xuICAgICAgfVxuICAgICAgaWYgKGNlbGwud2lyZSA9PT0gJ2h2ZGMnKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0hWREMgYWxyZWFkeSBoZXJlJyB9O1xuICAgICAgY29uc3QgbmV0Q29zdCA9IGNlbGwud2lyZSA9PT0gJ2FjJyA/IHNwZWMuY29zdE0gLSBUT09MX1NQRUNTLmFjLmNvc3RNIDogc3BlYy5jb3N0TTtcbiAgICAgIGlmICh0aGlzLmJ1ZGdldE0gPCBuZXRDb3N0KSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ05vdCBlbm91Z2ggYnVkZ2V0JyB9O1xuICAgICAgcmV0dXJuIHsgb2s6IHRydWUgfTtcbiAgICB9XG5cbiAgICAvLyBQb3dlciBwbGFudHMgJiBiYXR0ZXJpZXNcbiAgICBpZiAoY2VsbC50ZXJyYWluICE9PSAnbGFuZCcpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnRmFjaWxpdGllcyByZXF1aXJlIGZsYXQgbGFuZCcgfTtcbiAgICB9XG4gICAgaWYgKGNlbGwubm9kZSAhPT0gJ25vbmUnKSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1RpbGUgb2NjdXBpZWQnIH07XG4gICAgfVxuICAgIGlmICh0aGlzLmJ1ZGdldE0gPCBzcGVjLmNvc3RNKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ05vdCBlbm91Z2ggYnVkZ2V0JyB9O1xuICAgIHJldHVybiB7IG9rOiB0cnVlIH07XG4gIH1cblxuICBwdWJsaWMgYXBwbHlUb29sKFxuICAgIGNvbDogbnVtYmVyLFxuICAgIHJvdzogbnVtYmVyLFxuICAgIHRvb2w6IFRvb2xJZFxuICApOiB7IG9rOiBib29sZWFuOyBjaGFuZ2VkOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmc7IGNvc3REZWx0YTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGNoZWNrID0gdGhpcy5jYW5BcHBseVRvb2woY29sLCByb3csIHRvb2wpO1xuICAgIGlmICghY2hlY2sub2spIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgY2hhbmdlZDogZmFsc2UsIHJlYXNvbjogY2hlY2sucmVhc29uLCBjb3N0RGVsdGE6IDAgfTtcbiAgICB9XG4gICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyb3ddW2NvbF07XG5cbiAgICBpZiAodG9vbCA9PT0gJ2RlbW9saXNoJykge1xuICAgICAgbGV0IHJlZnVuZCA9IDA7XG4gICAgICBpZiAoY2VsbC5ub2RlICE9PSAnbm9uZScpIHtcbiAgICAgICAgY29uc3Qgc3BlYyA9IFRPT0xfU1BFQ1NbY2VsbC5ub2RlXTtcbiAgICAgICAgcmVmdW5kICs9IE1hdGgucm91bmQoKHNwZWM/LmNvc3RNID8/IDEwKSAqIDAuOCk7XG4gICAgICAgIGNlbGwubm9kZSA9ICdub25lJztcbiAgICAgICAgY2VsbC5iYXR0ZXJ5Q2hhcmdlTVdoID0gMDtcbiAgICAgICAgY2VsbC5iYXR0ZXJ5Q2FwYWNpdHlNV2ggPSAwO1xuICAgICAgfSBlbHNlIGlmIChjZWxsLndpcmUgIT09ICdub25lJykge1xuICAgICAgICBjb25zdCBzcGVjID0gVE9PTF9TUEVDU1tjZWxsLndpcmVdO1xuICAgICAgICByZWZ1bmQgKz0gTWF0aC5yb3VuZCgoc3BlYz8uY29zdE0gPz8gMikgKiAwLjgpO1xuICAgICAgICBjZWxsLndpcmUgPSAnbm9uZSc7XG4gICAgICB9XG4gICAgICB0aGlzLmJ1ZGdldE0gKz0gcmVmdW5kO1xuICAgICAgdGhpcy5zcGVudE0gPSBNYXRoLm1heCgwLCB0aGlzLnNwZW50TSAtIHJlZnVuZCk7XG4gICAgICB0aGlzLmV2YWx1YXRlSW5zdGFudFN0YXRlKDApO1xuICAgICAgcmV0dXJuIHsgb2s6IHRydWUsIGNoYW5nZWQ6IHRydWUsIGNvc3REZWx0YTogLXJlZnVuZCB9O1xuICAgIH1cblxuICAgIGNvbnN0IHNwZWMgPSBUT09MX1NQRUNTW3Rvb2xdO1xuICAgIGlmICh0b29sID09PSAnYWMnKSB7XG4gICAgICBjZWxsLndpcmUgPSAnYWMnO1xuICAgICAgdGhpcy5idWRnZXRNIC09IHNwZWMuY29zdE07XG4gICAgICB0aGlzLnNwZW50TSArPSBzcGVjLmNvc3RNO1xuICAgIH0gZWxzZSBpZiAodG9vbCA9PT0gJ2h2ZGMnKSB7XG4gICAgICBjb25zdCBuZXRDb3N0ID0gY2VsbC53aXJlID09PSAnYWMnID8gc3BlYy5jb3N0TSAtIFRPT0xfU1BFQ1MuYWMuY29zdE0gOiBzcGVjLmNvc3RNO1xuICAgICAgY2VsbC53aXJlID0gJ2h2ZGMnO1xuICAgICAgdGhpcy5idWRnZXRNIC09IG5ldENvc3Q7XG4gICAgICB0aGlzLnNwZW50TSArPSBuZXRDb3N0O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQbGFudCBvciBiYXR0ZXJ5IHJlcGxhY2VzIGFueSB3aXJlIHVuZGVybmVhdGggY2xlYW5seVxuICAgICAgY2VsbC53aXJlID0gJ25vbmUnO1xuICAgICAgY2VsbC5ub2RlID0gdG9vbDtcbiAgICAgIGlmICh0b29sID09PSAnYmF0dGVyeScpIHtcbiAgICAgICAgY2VsbC5iYXR0ZXJ5Q2FwYWNpdHlNV2ggPSBzcGVjLmNhcGFjaXR5TVdoID8/IDI0MDtcbiAgICAgICAgY2VsbC5iYXR0ZXJ5Q2hhcmdlTVdoID0gTWF0aC5yb3VuZChjZWxsLmJhdHRlcnlDYXBhY2l0eU1XaCAqIDAuNTUpO1xuICAgICAgfVxuICAgICAgdGhpcy5idWRnZXRNIC09IHNwZWMuY29zdE07XG4gICAgICB0aGlzLnNwZW50TSArPSBzcGVjLmNvc3RNO1xuICAgIH1cblxuICAgIHRoaXMuZXZhbHVhdGVJbnN0YW50U3RhdGUoMCk7XG4gICAgcmV0dXJuIHsgb2s6IHRydWUsIGNoYW5nZWQ6IHRydWUsIGNvc3REZWx0YTogc3BlYy5jb3N0TSB9O1xuICB9XG5cbiAgcHVibGljIGlzQ29uZHVjdGl2ZShjZWxsOiBHcmlkQ2VsbCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBjZWxsLndpcmUgIT09ICdub25lJyB8fCBjZWxsLm5vZGUgIT09ICdub25lJztcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWxlcnRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuYWxlcnRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuYWxlcnRDb29sZG93biAtIGR0U2Vjb25kcyk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnNpbVJ1bm5pbmcgfHwgdGhpcy5zdGFnZUZpbmlzaGVkKSB7XG4gICAgICAvLyBLZWVwIHRvcG9sb2d5ICYgcHJldmlldyBsaXZlIGV2ZW4gd2hpbGUgcGF1c2VkL2J1aWxkaW5nXG4gICAgICB0aGlzLmV2YWx1YXRlSW5zdGFudFN0YXRlKDApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDEgcmVhbCBzZWNvbmQgPSAxLjYgc2ltdWxhdGVkIGhvdXJzIGF0IDF4IHNwZWVkIChzbyBhIDQwLWhvdXIgc3RhZ2UgdGFrZXMgfjI1cywgc25hcHB5ICYgZW5nYWdpbmchKVxuICAgIGNvbnN0IGhvdXJzRGVsdGEgPSBkdFNlY29uZHMgKiAxLjYgKiB0aGlzLnNpbVNwZWVkO1xuICAgIHRoaXMuaG91ckFjY3VtdWxhdG9yICs9IGhvdXJzRGVsdGE7XG5cbiAgICBjb25zdCBzdGVwSCA9IDAuNTtcbiAgICB3aGlsZSAodGhpcy5ob3VyQWNjdW11bGF0b3IgPj0gc3RlcEggJiYgIXRoaXMuc3RhZ2VGaW5pc2hlZCkge1xuICAgICAgdGhpcy5ob3VyQWNjdW11bGF0b3IgLT0gc3RlcEg7XG4gICAgICB0aGlzLmFkdmFuY2VIb3VycyhzdGVwSCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlSG91cnMoZGVsdGFIOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRIb3VycyA9IE1hdGgubWluKHRoaXMudG90YWxIb3VycywgdGhpcy5lbGFwc2VkSG91cnMgKyBkZWx0YUgpO1xuXG4gICAgLy8gRGV0ZXJtaW5lIGN1cnJlbnQgd2VhdGhlciBzbG90XG4gICAgbGV0IGFjYyA9IDA7XG4gICAgbGV0IG5ld1Nsb3RJZHggPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5sZXZlbC5zY2hlZHVsZS5sZW5ndGg7IGkrKykge1xuICAgICAgYWNjICs9IHRoaXMubGV2ZWwuc2NoZWR1bGVbaV0uZHVyYXRpb25Ib3VycztcbiAgICAgIGlmICh0aGlzLmVsYXBzZWRIb3VycyA8IGFjYyB8fCBpID09PSB0aGlzLmxldmVsLnNjaGVkdWxlLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgbmV3U2xvdElkeCA9IGk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChuZXdTbG90SWR4ICE9PSB0aGlzLmN1cnJlbnRTbG90SW5kZXgpIHtcbiAgICAgIHRoaXMuY3VycmVudFNsb3RJbmRleCA9IG5ld1Nsb3RJZHg7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5sZXZlbC5zY2hlZHVsZVtuZXdTbG90SWR4XTtcbiAgICAgIHRoaXMuY3VycmVudFNlYXNvbiA9IHNsb3Quc2Vhc29uO1xuICAgICAgdGhpcy5jdXJyZW50V2VhdGhlciA9IHNsb3Qud2VhdGhlcjtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2Vhc29uQ2hhbmdlPy4oc2xvdC5zZWFzb24sIHNsb3QpO1xuICAgIH1cblxuICAgIHRoaXMuZXZhbHVhdGVJbnN0YW50U3RhdGUoZGVsdGFIKTtcblxuICAgIC8vIEFjY3VtdWxhdGUgbWlzc2lvbiBzdGF0c1xuICAgIHRoaXMuc2FtcGxlQ291bnQgKz0gMTtcbiAgICB0aGlzLnN1bUxpZ2h0c09uUGN0ICs9IHRoaXMubWV0cmljcy5pbnN0YW50TGlnaHRzT25QY3Q7XG4gICAgdGhpcy5zdW1DYXJib25HICs9IHRoaXMubWV0cmljcy5jYXJib25JbnRlbnNpdHk7XG4gICAgdGhpcy5zdW1CaWxsVXNkICs9IHRoaXMubWV0cmljcy5ob3VzZWhvbGRCaWxsO1xuXG4gICAgdGhpcy5tZXRyaWNzLmxpZ2h0c09uUGN0ID0gdGhpcy5zdW1MaWdodHNPblBjdCAvIHRoaXMuc2FtcGxlQ291bnQ7XG5cbiAgICBpZiAodGhpcy5tZXRyaWNzLmluc3RhbnRMaWdodHNPblBjdCA8IDkwICYmIHRoaXMuYWxlcnRDb29sZG93biA8PSAwKSB7XG4gICAgICB0aGlzLmFsZXJ0Q29vbGRvd24gPSA0LjA7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkFsZXJ0Py4oJ0dyaWQgc2hvcnRmYWxsISBBZGQgc3RvcmFnZSwgd2luZCwgb3IgZmlybSBiYXNlbG9hZC4nKTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBzdGFnZSBjb21wbGV0aW9uXG4gICAgaWYgKHRoaXMuZWxhcHNlZEhvdXJzID49IHRoaXMudG90YWxIb3Vycykge1xuICAgICAgdGhpcy5maW5pc2hTdGFnZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoU3RhZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUZpbmlzaGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNpbVJ1bm5pbmcgPSBmYWxzZTtcblxuICAgIGNvbnN0IGF2Z0xpZ2h0cyA9IHRoaXMuc2FtcGxlQ291bnQgPiAwID8gdGhpcy5zdW1MaWdodHNPblBjdCAvIHRoaXMuc2FtcGxlQ291bnQgOiB0aGlzLm1ldHJpY3MuaW5zdGFudExpZ2h0c09uUGN0O1xuICAgIGNvbnN0IGF2Z0NhcmJvbiA9IHRoaXMuc2FtcGxlQ291bnQgPiAwID8gdGhpcy5zdW1DYXJib25HIC8gdGhpcy5zYW1wbGVDb3VudCA6IHRoaXMubWV0cmljcy5jYXJib25JbnRlbnNpdHk7XG4gICAgY29uc3QgYXZnQmlsbCA9IHRoaXMuc2FtcGxlQ291bnQgPiAwID8gdGhpcy5zdW1CaWxsVXNkIC8gdGhpcy5zYW1wbGVDb3VudCA6IHRoaXMubWV0cmljcy5ob3VzZWhvbGRCaWxsO1xuXG4gICAgdGhpcy5tZXRyaWNzLmxpZ2h0c09uUGN0ID0gYXZnTGlnaHRzO1xuICAgIHRoaXMubWV0cmljcy5jYXJib25JbnRlbnNpdHkgPSBhdmdDYXJib247XG4gICAgdGhpcy5tZXRyaWNzLmhvdXNlaG9sZEJpbGwgPSBhdmdCaWxsO1xuXG4gICAgY29uc3QgdCA9IHRoaXMubGV2ZWwudGFyZ2V0cztcbiAgICBjb25zdCBwYXNzZWQgPVxuICAgICAgYXZnTGlnaHRzID49IHQubWluTGlnaHRzT25QY3QgJiZcbiAgICAgIGF2Z0NhcmJvbiA8PSB0Lm1heENhcmJvbkcgJiZcbiAgICAgIGF2Z0JpbGwgPD0gdC5tYXhCaWxsVXNkO1xuXG4gICAgdGhpcy5zdGFnZVBhc3NlZCA9IHBhc3NlZDtcblxuICAgIC8vIENhbGN1bGF0ZSBzY29yZSAoMC4uMTAwMCBwZXIgc3RhZ2UpIGFuZCBzdGFycyAoMS4uMylcbiAgICBjb25zdCByZWxpYWJpbGl0eVB0cyA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBhdmdMaWdodHMpKSAqIDUpO1xuICAgIGNvbnN0IGNhcmJvblB0cyA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgMTAwIC0gYXZnQ2FyYm9uICogMikgKiAzKTtcbiAgICBjb25zdCBiaWxsUHRzID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCAxNDAgLSBhdmdCaWxsKSAqIDMpO1xuICAgIGNvbnN0IGJ1ZGdldEJvbnVzID0gTWF0aC5taW4oMTUwLCBNYXRoLnJvdW5kKHRoaXMuYnVkZ2V0TSAqIDEuNSkpO1xuICAgIHRoaXMubGFzdFNjb3JlID0gcGFzc2VkID8gcmVsaWFiaWxpdHlQdHMgKyBjYXJib25QdHMgKyBiaWxsUHRzICsgYnVkZ2V0Qm9udXMgOiBNYXRoLnJvdW5kKHJlbGlhYmlsaXR5UHRzICogMC41KTtcblxuICAgIGxldCBzdGFycyA9IDA7XG4gICAgaWYgKHBhc3NlZCkge1xuICAgICAgc3RhcnMgPSAxO1xuICAgICAgaWYgKGF2Z0xpZ2h0cyA+PSA5OS41ICYmIGF2Z0NhcmJvbiA8PSB0Lm1heENhcmJvbkcgKiAwLjc1KSBzdGFycyA9IDI7XG4gICAgICBpZiAoYXZnTGlnaHRzID49IDk5LjkgJiYgYXZnQ2FyYm9uIDw9IHQubWF4Q2FyYm9uRyAqIDAuNSAmJiBhdmdCaWxsIDw9IHQubWF4QmlsbFVzZCAqIDAuOTIpIHtcbiAgICAgICAgc3RhcnMgPSAzO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmxhc3RTdGFycyA9IHN0YXJzO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhZ2VDb21wbGV0ZT8uKHBhc3NlZCwgdGhpcy5sYXN0U2NvcmUsIHN0YXJzKTtcbiAgfVxuXG4gIHB1YmxpYyBldmFsdWF0ZUluc3RhbnRTdGF0ZShkZWx0YUg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmdldEN1cnJlbnRTbG90KCk7XG4gICAgY29uc3Qgcm93cyA9IHRoaXMubGV2ZWwucm93cztcbiAgICBjb25zdCBjb2xzID0gdGhpcy5sZXZlbC5jb2xzO1xuXG4gICAgLy8gUmVzZXQgcGVyLWNlbGwgdGVsZW1ldHJ5XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGNlbGwuY29tcG9uZW50SWQgPSAtMTtcbiAgICAgICAgY2VsbC5jdXJyZW50T3V0cHV0TVcgPSAwO1xuICAgICAgICBjZWxsLmN1cnJlbnREZW1hbmRNVyA9IDA7XG4gICAgICAgIGNlbGwuc3VwcGxpZWRNVyA9IDA7XG4gICAgICAgIGNlbGwuZm9zc2lsQmFja3VwTVcgPSAwO1xuICAgICAgICBjZWxsLmJhdHRlcnlGbG93TVcgPSAwO1xuICAgICAgICBjZWxsLnBvd2VyZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxLiBGaW5kIGNvbm5lY3RlZCBjb21wb25lbnRzIHVzaW5nIEJGU1xuICAgIGNvbnN0IGNvbXBvbmVudHM6IEdyaWRDZWxsW11bXSA9IFtdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgcm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBzdGFydCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKCF0aGlzLmlzQ29uZHVjdGl2ZShzdGFydCkgfHwgc3RhcnQuY29tcG9uZW50SWQgIT09IC0xKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgY29tcElkID0gY29tcG9uZW50cy5sZW5ndGg7XG4gICAgICAgIGNvbnN0IGNvbXA6IEdyaWRDZWxsW10gPSBbXTtcbiAgICAgICAgY29uc3QgcXVldWU6IEdyaWRDZWxsW10gPSBbc3RhcnRdO1xuICAgICAgICBzdGFydC5jb21wb25lbnRJZCA9IGNvbXBJZDtcbiAgICAgICAgd2hpbGUgKHF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICBjb25zdCBjdXIgPSBxdWV1ZS5zaGlmdCgpITtcbiAgICAgICAgICBjb21wLnB1c2goY3VyKTtcbiAgICAgICAgICBmb3IgKGNvbnN0IFtkYywgZHJdIG9mIERJUlMpIHtcbiAgICAgICAgICAgIGNvbnN0IG5jID0gY3VyLmNvbCArIGRjO1xuICAgICAgICAgICAgY29uc3QgbnIgPSBjdXIucm93ICsgZHI7XG4gICAgICAgICAgICBpZiAobnIgPCAwIHx8IG5yID49IHJvd3MgfHwgbmMgPCAwIHx8IG5jID49IGNvbHMpIGNvbnRpbnVlO1xuICAgICAgICAgICAgY29uc3QgbmIgPSB0aGlzLmdyaWRbbnJdW25jXTtcbiAgICAgICAgICAgIGlmIChuYi5jb21wb25lbnRJZCA9PT0gLTEgJiYgdGhpcy5pc0NvbmR1Y3RpdmUobmIpKSB7XG4gICAgICAgICAgICAgIG5iLmNvbXBvbmVudElkID0gY29tcElkO1xuICAgICAgICAgICAgICBxdWV1ZS5wdXNoKG5iKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY29tcG9uZW50cy5wdXNoKGNvbXApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBzaW51c29pZGFsIGRheS1uaWdodCBjeWNsZSBvdmVyIDEyLWhvdXIgcGVyaW9kIGZvciB2aXN1YWwgJiBiYXR0ZXJ5IGR5bmFtaXNtXG4gICAgY29uc3QgZGF5bGlnaHRXYXZlID0gdGhpcy5zaW1SdW5uaW5nXG4gICAgICA/IDAuNzIgKyAwLjI4ICogTWF0aC5zaW4oKHRoaXMuZWxhcHNlZEhvdXJzIC8gMTIpICogTWF0aC5QSSAqIDIgKyAwLjYpXG4gICAgICA6IDEuMDtcblxuICAgIGxldCB0b3RhbFNvbGFyTVcgPSAwO1xuICAgIGxldCB0b3RhbFdpbmRNVyA9IDA7XG4gICAgbGV0IHRvdGFsTnVjbGVhck1XID0gMDtcbiAgICBsZXQgdG90YWxCYXR0ZXJ5Rmxvd01XID0gMDtcbiAgICBsZXQgdG90YWxCYXR0ZXJ5Q2hhcmdlID0gMDtcbiAgICBsZXQgdG90YWxCYXR0ZXJ5Q2FwID0gMDtcbiAgICBsZXQgdG90YWxEZW1hbmRNVyA9IDA7XG4gICAgbGV0IHRvdGFsU3VwcGxpZWRDbGVhbkFuZEJhY2t1cE1XID0gMDtcbiAgICBsZXQgdG90YWxGb3NzaWxNVyA9IDA7XG4gICAgbGV0IGN1cnRhaWxlZE1XID0gMDtcbiAgICBsZXQgY29ubmVjdGVkQ2l0aWVzID0gMDtcbiAgICBsZXQgdG90YWxDaXRpZXMgPSAwO1xuXG4gICAgLy8gMi4gU29sdmUgcG93ZXIgYmFsYW5jZSBwZXIgY29ubmVjdGVkIGNvbXBvbmVudFxuICAgIGNvbnN0IGNvbXBEb21pbmFudENvbG9yOiBzdHJpbmdbXSA9IFtdO1xuICAgIGNvbnN0IGNvbXBJbnRlbnNpdHk6IG51bWJlcltdID0gW107XG5cbiAgICBmb3IgKGxldCBpZCA9IDA7IGlkIDwgY29tcG9uZW50cy5sZW5ndGg7IGlkKyspIHtcbiAgICAgIGNvbnN0IGNvbXAgPSBjb21wb25lbnRzW2lkXTtcbiAgICAgIGxldCBjb21wU29sYXIgPSAwO1xuICAgICAgbGV0IGNvbXBXaW5kID0gMDtcbiAgICAgIGxldCBjb21wTnVjbGVhciA9IDA7XG4gICAgICBsZXQgY29tcERlbWFuZCA9IDA7XG4gICAgICBsZXQgaGFzSHZkYyA9IGZhbHNlO1xuXG4gICAgICBjb25zdCBjaXRpZXM6IEdyaWRDZWxsW10gPSBbXTtcbiAgICAgIGNvbnN0IGJhdHRlcmllczogR3JpZENlbGxbXSA9IFtdO1xuXG4gICAgICBmb3IgKGNvbnN0IGNlbGwgb2YgY29tcCkge1xuICAgICAgICBpZiAoY2VsbC53aXJlID09PSAnaHZkYycpIGhhc0h2ZGMgPSB0cnVlO1xuICAgICAgICBpZiAoY2VsbC5ub2RlID09PSAnc29sYXInKSB7XG4gICAgICAgICAgY29uc3Qgb3V0ID1cbiAgICAgICAgICAgIChUT09MX1NQRUNTLnNvbGFyLm91dHB1dE1XID8/IDU1KSAqXG4gICAgICAgICAgICBSRUdJT05fU09MQVJfQk9OVVNbY2VsbC5yZWdpb25dICpcbiAgICAgICAgICAgIHNsb3Quc29sYXJNdWx0ICpcbiAgICAgICAgICAgIGRheWxpZ2h0V2F2ZTtcbiAgICAgICAgICBjZWxsLmN1cnJlbnRPdXRwdXRNVyA9IG91dDtcbiAgICAgICAgICBjb21wU29sYXIgKz0gb3V0O1xuICAgICAgICB9IGVsc2UgaWYgKGNlbGwubm9kZSA9PT0gJ3dpbmQnKSB7XG4gICAgICAgICAgY29uc3Qgb3V0ID1cbiAgICAgICAgICAgIChUT09MX1NQRUNTLndpbmQub3V0cHV0TVcgPz8gNjApICpcbiAgICAgICAgICAgIFJFR0lPTl9XSU5EX0JPTlVTW2NlbGwucmVnaW9uXSAqXG4gICAgICAgICAgICBzbG90LndpbmRNdWx0O1xuICAgICAgICAgIGNlbGwuY3VycmVudE91dHB1dE1XID0gb3V0O1xuICAgICAgICAgIGNvbXBXaW5kICs9IG91dDtcbiAgICAgICAgfSBlbHNlIGlmIChjZWxsLm5vZGUgPT09ICdudWNsZWFyJykge1xuICAgICAgICAgIGNvbnN0IG91dCA9IFRPT0xfU1BFQ1MubnVjbGVhci5vdXRwdXRNVyA/PyA4NTtcbiAgICAgICAgICBjZWxsLmN1cnJlbnRPdXRwdXRNVyA9IG91dDtcbiAgICAgICAgICBjb21wTnVjbGVhciArPSBvdXQ7XG4gICAgICAgIH0gZWxzZSBpZiAoY2VsbC5ub2RlID09PSAnYmF0dGVyeScpIHtcbiAgICAgICAgICBiYXR0ZXJpZXMucHVzaChjZWxsKTtcbiAgICAgICAgfSBlbHNlIGlmIChjZWxsLm5vZGUgPT09ICdjaXR5Jykge1xuICAgICAgICAgIGNvbnN0IGRlbSA9IChjZWxsLmJhc2VEZW1hbmRNVyA/PyA0MCkgKiBzbG90LmRlbWFuZE11bHQ7XG4gICAgICAgICAgY2VsbC5jdXJyZW50RGVtYW5kTVcgPSBkZW07XG4gICAgICAgICAgY29tcERlbWFuZCArPSBkZW07XG4gICAgICAgICAgY2l0aWVzLnB1c2goY2VsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSFZEQyBjcm9zcy1ib3JkZXIgYmFsYW5jaW5nIGdpdmVzIGEgKzglIGVmZmljaWVuY3kgYm9udXMgd2hlbiBhY3RpdmUgJiBlbmFibGVkXG4gICAgICBjb25zdCBodmRjQm9udXMgPVxuICAgICAgICBoYXNIdmRjICYmIHRoaXMuaHZkY1ByaW9yaXR5QmFsYW5jZSAmJiB0aGlzLmxldmVsLnVubG9ja2VkT3BzVG9vbHMuaHZkY0JhbGFuY2VcbiAgICAgICAgICA/IDEuMDhcbiAgICAgICAgICA6IDEuMDtcblxuICAgICAgY29uc3QgY29tcENsZWFuR2VuID0gKGNvbXBTb2xhciArIGNvbXBXaW5kICsgY29tcE51Y2xlYXIpICogaHZkY0JvbnVzO1xuICAgICAgbGV0IG5ldEJhbGFuY2UgPSBjb21wQ2xlYW5HZW4gLSBjb21wRGVtYW5kO1xuICAgICAgbGV0IGNvbXBCYXRGbG93ID0gMDsgLy8gKyBjaGFyZ2luZywgLSBkaXNjaGFyZ2luZ1xuICAgICAgbGV0IGNvbXBGb3NzaWwgPSAwO1xuICAgICAgbGV0IGNvbXBDdXJ0YWlsZWQgPSAwO1xuXG4gICAgICBpZiAobmV0QmFsYW5jZSA+PSAwKSB7XG4gICAgICAgIC8vIFN1cnBsdXMgY2xlYW4gcG93ZXIgLT4gY2hhcmdlIGJhdHRlcmllc1xuICAgICAgICBsZXQgcmVtYWluaW5nU3VycGx1cyA9IG5ldEJhbGFuY2U7XG4gICAgICAgIGZvciAoY29uc3QgYmF0IG9mIGJhdHRlcmllcykge1xuICAgICAgICAgIGNvbnN0IG1heFJhdGUgPSBUT09MX1NQRUNTLmJhdHRlcnkub3V0cHV0TVcgPz8gNDU7XG4gICAgICAgICAgY29uc3QgaGVhZHJvb21NV2ggPSBNYXRoLm1heCgwLCBiYXQuYmF0dGVyeUNhcGFjaXR5TVdoIC0gYmF0LmJhdHRlcnlDaGFyZ2VNV2gpO1xuICAgICAgICAgIGNvbnN0IGNhbkFjY2VwdE1XID0gZGVsdGFIID4gMCA/IE1hdGgubWluKG1heFJhdGUsIGhlYWRyb29tTVdoIC8gZGVsdGFIKSA6IE1hdGgubWluKG1heFJhdGUsIGhlYWRyb29tTVdoKTtcbiAgICAgICAgICBjb25zdCBjaGFyZ2VNVyA9IE1hdGgubWluKHJlbWFpbmluZ1N1cnBsdXMsIGNhbkFjY2VwdE1XKTtcbiAgICAgICAgICBiYXQuYmF0dGVyeUZsb3dNVyA9IGNoYXJnZU1XO1xuICAgICAgICAgIGlmIChkZWx0YUggPiAwKSB7XG4gICAgICAgICAgICBiYXQuYmF0dGVyeUNoYXJnZU1XaCA9IE1hdGgubWluKFxuICAgICAgICAgICAgICBiYXQuYmF0dGVyeUNhcGFjaXR5TVdoLFxuICAgICAgICAgICAgICBiYXQuYmF0dGVyeUNoYXJnZU1XaCArIGNoYXJnZU1XICogZGVsdGFIXG4gICAgICAgICAgICApO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZW1haW5pbmdTdXJwbHVzIC09IGNoYXJnZU1XO1xuICAgICAgICAgIGNvbXBCYXRGbG93ICs9IGNoYXJnZU1XO1xuICAgICAgICB9XG4gICAgICAgIGNvbXBDdXJ0YWlsZWQgPSBNYXRoLm1heCgwLCByZW1haW5pbmdTdXJwbHVzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIERlZmljaXQgLT4gZGlzY2hhcmdlIGJhdHRlcmllcyBhdXRvbWF0aWNhbGx5IVxuICAgICAgICBsZXQgZGVmaWNpdCA9IC1uZXRCYWxhbmNlO1xuICAgICAgICBjb25zdCByZXNlcnZlUmF0aW8gPSB0aGlzLmxldmVsLnVubG9ja2VkT3BzVG9vbHMucmVzZXJ2ZVxuICAgICAgICAgID8gdGhpcy5zdG9yYWdlUmVzZXJ2ZVBjdCAvIDEwMFxuICAgICAgICAgIDogMDtcblxuICAgICAgICAvLyBGaXJzdCBwYXNzOiBkaXNjaGFyZ2UgZG93biB0byByZXNlcnZlIGZsb29yXG4gICAgICAgIGZvciAoY29uc3QgYmF0IG9mIGJhdHRlcmllcykge1xuICAgICAgICAgIGlmIChkZWZpY2l0IDw9IDAuMDEpIGJyZWFrO1xuICAgICAgICAgIGNvbnN0IG1heFJhdGUgPSBUT09MX1NQRUNTLmJhdHRlcnkub3V0cHV0TVcgPz8gNDU7XG4gICAgICAgICAgY29uc3QgZmxvb3JNV2ggPSBiYXQuYmF0dGVyeUNhcGFjaXR5TVdoICogcmVzZXJ2ZVJhdGlvO1xuICAgICAgICAgIGNvbnN0IGF2YWlsTVdoID0gTWF0aC5tYXgoMCwgYmF0LmJhdHRlcnlDaGFyZ2VNV2ggLSBmbG9vck1XaCk7XG4gICAgICAgICAgY29uc3QgY2FuR2l2ZU1XID0gZGVsdGFIID4gMCA/IE1hdGgubWluKG1heFJhdGUsIGF2YWlsTVdoIC8gZGVsdGFIKSA6IE1hdGgubWluKG1heFJhdGUsIGF2YWlsTVdoKTtcbiAgICAgICAgICBjb25zdCBnaXZlTVcgPSBNYXRoLm1pbihkZWZpY2l0LCBjYW5HaXZlTVcpO1xuICAgICAgICAgIGJhdC5iYXR0ZXJ5Rmxvd01XIC09IGdpdmVNVztcbiAgICAgICAgICBpZiAoZGVsdGFIID4gMCkge1xuICAgICAgICAgICAgYmF0LmJhdHRlcnlDaGFyZ2VNV2ggPSBNYXRoLm1heCgwLCBiYXQuYmF0dGVyeUNoYXJnZU1XaCAtIGdpdmVNVyAqIGRlbHRhSCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGRlZmljaXQgLT0gZ2l2ZU1XO1xuICAgICAgICAgIGNvbXBCYXRGbG93IC09IGdpdmVNVztcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNlY29uZCBwYXNzOiBlbWVyZ2VuY3kgYmxhY2tvdXQgcHJvdGVjdGlvbiB1c2VzIHJlc2VydmUgaWYgZGVmaWNpdCBzdGlsbCByZW1haW5zXG4gICAgICAgIGlmIChkZWZpY2l0ID4gMC4wMSkge1xuICAgICAgICAgIGZvciAoY29uc3QgYmF0IG9mIGJhdHRlcmllcykge1xuICAgICAgICAgICAgaWYgKGRlZmljaXQgPD0gMC4wMSkgYnJlYWs7XG4gICAgICAgICAgICBjb25zdCBtYXhSYXRlID0gVE9PTF9TUEVDUy5iYXR0ZXJ5Lm91dHB1dE1XID8/IDQ1O1xuICAgICAgICAgICAgY29uc3QgYWxyZWFkeVVzZWQgPSBNYXRoLmFicyhiYXQuYmF0dGVyeUZsb3dNVyk7XG4gICAgICAgICAgICBjb25zdCByZW1SYXRlID0gTWF0aC5tYXgoMCwgbWF4UmF0ZSAtIGFscmVhZHlVc2VkKTtcbiAgICAgICAgICAgIGNvbnN0IGF2YWlsTVdoID0gTWF0aC5tYXgoMCwgYmF0LmJhdHRlcnlDaGFyZ2VNV2gpO1xuICAgICAgICAgICAgY29uc3QgY2FuR2l2ZU1XID0gZGVsdGFIID4gMCA/IE1hdGgubWluKHJlbVJhdGUsIGF2YWlsTVdoIC8gZGVsdGFIKSA6IE1hdGgubWluKHJlbVJhdGUsIGF2YWlsTVdoKTtcbiAgICAgICAgICAgIGNvbnN0IGdpdmVNVyA9IE1hdGgubWluKGRlZmljaXQsIGNhbkdpdmVNVyk7XG4gICAgICAgICAgICBiYXQuYmF0dGVyeUZsb3dNVyAtPSBnaXZlTVc7XG4gICAgICAgICAgICBpZiAoZGVsdGFIID4gMCkge1xuICAgICAgICAgICAgICBiYXQuYmF0dGVyeUNoYXJnZU1XaCA9IE1hdGgubWF4KDAsIGJhdC5iYXR0ZXJ5Q2hhcmdlTVdoIC0gZ2l2ZU1XICogZGVsdGFIKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGRlZmljaXQgLT0gZ2l2ZU1XO1xuICAgICAgICAgICAgY29tcEJhdEZsb3cgLT0gZ2l2ZU1XO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIElmIHN0aWxsIHNob3J0LCBjb25uZWN0ZWQgZ3JpZCBmaXJlcyB1cCBkaXJ0eSBlbWVyZ2VuY3kgZm9zc2lsIGJhY2t1cCAodXAgdG8gNDUlIG9mIGRlbWFuZClcbiAgICAgICAgaWYgKGRlZmljaXQgPiAwLjAxICYmIGNvbXAubGVuZ3RoID4gMSkge1xuICAgICAgICAgIGNvbnN0IG1heEJhY2t1cCA9IGNvbXBEZW1hbmQgKiAwLjQ1O1xuICAgICAgICAgIGNvbXBGb3NzaWwgPSBNYXRoLm1pbihkZWZpY2l0LCBtYXhCYWNrdXApO1xuICAgICAgICAgIGRlZmljaXQgLT0gY29tcEZvc3NpbDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBEaXN0cmlidXRlIHBvd2VyIHRvIGNpdGllcyBpbiB0aGlzIGNvbXBvbmVudFxuICAgICAgY29uc3QgdG90YWxBdmFpbGFibGVGb3JDaXRpZXMgPVxuICAgICAgICBjb21wQ2xlYW5HZW4gKyBNYXRoLm1heCgwLCAtY29tcEJhdEZsb3cpICsgY29tcEZvc3NpbDtcbiAgICAgIGNvbnN0IHNlcnZlUmF0aW8gPVxuICAgICAgICBjb21wRGVtYW5kID4gMCA/IE1hdGgubWluKDEsIHRvdGFsQXZhaWxhYmxlRm9yQ2l0aWVzIC8gY29tcERlbWFuZCkgOiAxO1xuXG4gICAgICBjb25zdCBoYXNBbnlHZW4gPSBjb21wQ2xlYW5HZW4gPiAwLjUgfHwgY29tcEJhdEZsb3cgPCAtMC41O1xuICAgICAgZm9yIChjb25zdCBjaXR5IG9mIGNpdGllcykge1xuICAgICAgICB0b3RhbENpdGllcysrO1xuICAgICAgICBjb25zdCBzdXBwbGllZCA9IGNpdHkuY3VycmVudERlbWFuZE1XICogc2VydmVSYXRpbztcbiAgICAgICAgY2l0eS5zdXBwbGllZE1XID0gc3VwcGxpZWQ7XG4gICAgICAgIGNpdHkuZm9zc2lsQmFja3VwTVcgPVxuICAgICAgICAgIGNvbXBEZW1hbmQgPiAwID8gY29tcEZvc3NpbCAqIChjaXR5LmN1cnJlbnREZW1hbmRNVyAvIGNvbXBEZW1hbmQpIDogMDtcbiAgICAgICAgY2l0eS5wb3dlcmVkID0gc2VydmVSYXRpbyA+PSAwLjk2ICYmIGhhc0FueUdlbjtcbiAgICAgICAgaWYgKGhhc0FueUdlbiAmJiBjb21wLmxlbmd0aCA+IDEpIGNvbm5lY3RlZENpdGllcysrO1xuICAgICAgICB0b3RhbFN1cHBsaWVkQ2xlYW5BbmRCYWNrdXBNVyArPSBzdXBwbGllZDtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBiYXQgb2YgYmF0dGVyaWVzKSB7XG4gICAgICAgIHRvdGFsQmF0dGVyeUNoYXJnZSArPSBiYXQuYmF0dGVyeUNoYXJnZU1XaDtcbiAgICAgICAgdG90YWxCYXR0ZXJ5Q2FwICs9IGJhdC5iYXR0ZXJ5Q2FwYWNpdHlNV2g7XG4gICAgICAgIGJhdC5wb3dlcmVkID0gY29tcC5sZW5ndGggPiAxO1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGNlbGwgb2YgY29tcCkge1xuICAgICAgICBpZiAoY2VsbC5ub2RlICE9PSAnY2l0eScgJiYgY2VsbC5ub2RlICE9PSAnYmF0dGVyeScpIHtcbiAgICAgICAgICBjZWxsLnBvd2VyZWQgPSBjb21wQ2xlYW5HZW4gPiAwLjU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdG90YWxTb2xhck1XICs9IGNvbXBTb2xhcjtcbiAgICAgIHRvdGFsV2luZE1XICs9IGNvbXBXaW5kO1xuICAgICAgdG90YWxOdWNsZWFyTVcgKz0gY29tcE51Y2xlYXI7XG4gICAgICB0b3RhbEJhdHRlcnlGbG93TVcgKz0gY29tcEJhdEZsb3c7XG4gICAgICB0b3RhbERlbWFuZE1XICs9IGNvbXBEZW1hbmQ7XG4gICAgICB0b3RhbEZvc3NpbE1XICs9IGNvbXBGb3NzaWw7XG4gICAgICBjdXJ0YWlsZWRNVyArPSBjb21wQ3VydGFpbGVkO1xuXG4gICAgICAvLyBEb21pbmFudCBjb2xvciBmb3IgYW5pbWF0ZWQgcHVsc2VzIG9uIHRoaXMgY29tcG9uZW50XG4gICAgICBsZXQgZG9tQ29sb3IgPSAnIzIyZDNlZSc7XG4gICAgICBpZiAoY29tcEJhdEZsb3cgPCAtNSkgZG9tQ29sb3IgPSAnI2MwODRmYyc7XG4gICAgICBlbHNlIGlmIChjb21wTnVjbGVhciA+PSBjb21wU29sYXIgJiYgY29tcE51Y2xlYXIgPj0gY29tcFdpbmQgJiYgY29tcE51Y2xlYXIgPiAwKSB7XG4gICAgICAgIGRvbUNvbG9yID0gJyMzNGQzOTknO1xuICAgICAgfSBlbHNlIGlmIChjb21wU29sYXIgPj0gY29tcFdpbmQgJiYgY29tcFNvbGFyID4gMCkge1xuICAgICAgICBkb21Db2xvciA9ICcjZmJiZjI0JztcbiAgICAgIH0gZWxzZSBpZiAoY29tcFdpbmQgPiAwKSB7XG4gICAgICAgIGRvbUNvbG9yID0gJyMzOGJkZjgnO1xuICAgICAgfVxuICAgICAgY29tcERvbWluYW50Q29sb3IucHVzaChkb21Db2xvcik7XG4gICAgICBjb21wSW50ZW5zaXR5LnB1c2goXG4gICAgICAgIGNvbXBEZW1hbmQgPiAwXG4gICAgICAgICAgPyBNYXRoLm1pbigxLCAoY29tcENsZWFuR2VuICsgTWF0aC5hYnMoY29tcEJhdEZsb3cpKSAvIE1hdGgubWF4KDI1LCBjb21wRGVtYW5kKSlcbiAgICAgICAgICA6IGNvbXBDbGVhbkdlbiA+IDBcbiAgICAgICAgICA/IDAuNDVcbiAgICAgICAgICA6IDBcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gMy4gQnVpbGQgYW5pbWF0ZWQgZmxvdyBlZGdlcyBmb3IgdGhlIHJlbmRlcmVyXG4gICAgY29uc3QgZWRnZXM6IEZsb3dFZGdlW10gPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKCF0aGlzLmlzQ29uZHVjdGl2ZShhKSkgY29udGludWU7XG4gICAgICAgIC8vIENoZWNrIHJpZ2h0IGFuZCBkb3duIG5laWdoYm9ycyB0byBhdm9pZCBkdXBsaWNhdGVzXG4gICAgICAgIGNvbnN0IG5laWdoYm9yczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICAgICAgW2MgKyAxLCByXSxcbiAgICAgICAgICBbYywgciArIDFdLFxuICAgICAgICBdO1xuICAgICAgICBmb3IgKGNvbnN0IFtuYywgbnJdIG9mIG5laWdoYm9ycykge1xuICAgICAgICAgIGlmIChuciA+PSByb3dzIHx8IG5jID49IGNvbHMpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IGIgPSB0aGlzLmdyaWRbbnJdW25jXTtcbiAgICAgICAgICBpZiAoIXRoaXMuaXNDb25kdWN0aXZlKGIpKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBpc0h2ZGMgPSBhLndpcmUgPT09ICdodmRjJyB8fCBiLndpcmUgPT09ICdodmRjJztcbiAgICAgICAgICBjb25zdCBpbnRlbnNpdHkgPSBjb21wSW50ZW5zaXR5W2EuY29tcG9uZW50SWRdID8/IDA7XG4gICAgICAgICAgY29uc3QgY29sb3IgPSBpc0h2ZGNcbiAgICAgICAgICAgID8gJyNlODc5ZjknXG4gICAgICAgICAgICA6IGNvbXBEb21pbmFudENvbG9yW2EuY29tcG9uZW50SWRdID8/ICcjMjJkM2VlJztcbiAgICAgICAgICAvLyBGbG93IGRpcmVjdGlvbiBoaW50OiBhd2F5IGZyb20gZ2VuZXJhdG9ycywgdG93YXJkIGNpdGllc1xuICAgICAgICAgIGxldCBkaXI6IDEgfCAtMSA9IDE7XG4gICAgICAgICAgaWYgKGIubm9kZSA9PT0gJ3NvbGFyJyB8fCBiLm5vZGUgPT09ICd3aW5kJyB8fCBiLm5vZGUgPT09ICdudWNsZWFyJykgZGlyID0gLTE7XG4gICAgICAgICAgaWYgKGEubm9kZSA9PT0gJ2NpdHknKSBkaXIgPSAtMTtcbiAgICAgICAgICBlZGdlcy5wdXNoKHtcbiAgICAgICAgICAgIGMxOiBjLFxuICAgICAgICAgICAgcjE6IHIsXG4gICAgICAgICAgICBjMjogbmMsXG4gICAgICAgICAgICByMjogbnIsXG4gICAgICAgICAgICB3aXJlOiBpc0h2ZGMgPyAnaHZkYycgOiAnYWMnLFxuICAgICAgICAgICAgaW50ZW5zaXR5LFxuICAgICAgICAgICAgY29sb3IsXG4gICAgICAgICAgICBkaXJlY3Rpb246IGRpcixcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmZsb3dFZGdlcyA9IGVkZ2VzO1xuXG4gICAgLy8gNC4gQ29tcHV0ZSBjb250aW5lbnRhbCBoZWFkbGluZSBtZXRyaWNzXG4gICAgY29uc3QgaW5zdGFudExpZ2h0c09uUGN0ID1cbiAgICAgIHRvdGFsRGVtYW5kTVcgPiAwXG4gICAgICAgID8gTWF0aC5taW4oMTAwLCAodG90YWxTdXBwbGllZENsZWFuQW5kQmFja3VwTVcgLyB0b3RhbERlbWFuZE1XKSAqIDEwMClcbiAgICAgICAgOiAxMDA7XG5cbiAgICAvLyBDYXJib24gaW50ZW5zaXR5IChnQ08yL2tXaClcbiAgICAvLyBDbGVhbiBzb3VyY2VzIH44ZyBsaWZlY3ljbGUsIGZvc3NpbCBlbWVyZ2VuY3kgcGVha2VyIH41NjBnLCB1bnNlcnZlZCBibGFja291dCBwZW5hbHR5XG4gICAgY29uc3QgY2xlYW5EZWxpdmVyZWQgPSBNYXRoLm1heCgwLCB0b3RhbFN1cHBsaWVkQ2xlYW5BbmRCYWNrdXBNVyAtIHRvdGFsRm9zc2lsTVcpO1xuICAgIGNvbnN0IHRvdGFsRGVsaXZlcmVkID0gTWF0aC5tYXgoMSwgdG90YWxTdXBwbGllZENsZWFuQW5kQmFja3VwTVcpO1xuICAgIGxldCBjYXJib25JbnRlbnNpdHkgPVxuICAgICAgKGNsZWFuRGVsaXZlcmVkICogOCArIHRvdGFsRm9zc2lsTVcgKiA1NjApIC8gdG90YWxEZWxpdmVyZWQ7XG4gICAgLy8gSWYgY2l0aWVzIGFyZSBjb21wbGV0ZWx5IGRpc2Nvbm5lY3RlZC9kYXJrLCBzaG93IGJhc2VsaW5lIGNvYWwtZ3JpZCBjYXJib24gKH4zODBnKVxuICAgIGlmIChpbnN0YW50TGlnaHRzT25QY3QgPCA1MCkge1xuICAgICAgY2FyYm9uSW50ZW5zaXR5ID0gTWF0aC5tYXgoY2FyYm9uSW50ZW5zaXR5LCAzNjAgLSBpbnN0YW50TGlnaHRzT25QY3QgKiA0KTtcbiAgICB9XG5cbiAgICAvLyBIb3VzZWhvbGQgbW9udGhseSBlbGVjdHJpY2l0eSBiaWxsICgkL21vbnRoKVxuICAgIC8vIFJld2FyZHMgYWZmb3JkYWJsZSBtaXggKGNoZWFwIHNvbGFyL3dpbmQgKyBzbWFydCBiYXR0ZXJpZXMgKyByaWdodC1zaXplZCBudWNsZWFyKVxuICAgIC8vIFBlbmFsaXplcyBmb3NzaWwgcGVha2VycyBhbmQgZXhjZXNzaXZlIG92ZXJzcGVuZGluZ1xuICAgIGNvbnN0IGJhc2VHcmlkQ29zdCA9IDYyO1xuICAgIGNvbnN0IGNhcGV4UGVyTVcgPVxuICAgICAgdG90YWxEZW1hbmRNVyA+IDAgPyAodGhpcy5zcGVudE0gLyBNYXRoLm1heCg2MCwgdG90YWxEZW1hbmRNVykpICogMjIgOiAwO1xuICAgIGNvbnN0IGZvc3NpbFN1cmNoYXJnZSA9XG4gICAgICB0b3RhbERlbWFuZE1XID4gMCA/ICh0b3RhbEZvc3NpbE1XIC8gdG90YWxEZW1hbmRNVykgKiA5NSA6IDA7XG4gICAgY29uc3QgY3VydGFpbG1lbnRXYXN0ZSA9XG4gICAgICB0b3RhbERlbWFuZE1XID4gMCA/IE1hdGgubWluKDE4LCAoY3VydGFpbGVkTVcgLyB0b3RhbERlbWFuZE1XKSAqIDEwKSA6IDA7XG4gICAgY29uc3QgYmxhY2tvdXRQZW5hbHR5ID0gTWF0aC5tYXgoMCwgMTAwIC0gaW5zdGFudExpZ2h0c09uUGN0KSAqIDAuNDU7XG4gICAgY29uc3QgaG91c2Vob2xkQmlsbCA9IE1hdGgubWF4KFxuICAgICAgNTIsXG4gICAgICBNYXRoLnJvdW5kKGJhc2VHcmlkQ29zdCArIGNhcGV4UGVyTVcgKyBmb3NzaWxTdXJjaGFyZ2UgKyBjdXJ0YWlsbWVudFdhc3RlICsgYmxhY2tvdXRQZW5hbHR5KVxuICAgICk7XG5cbiAgICB0aGlzLm1ldHJpY3MgPSB7XG4gICAgICBsaWdodHNPblBjdDogdGhpcy5zYW1wbGVDb3VudCA+IDAgPyB0aGlzLnN1bUxpZ2h0c09uUGN0IC8gdGhpcy5zYW1wbGVDb3VudCA6IGluc3RhbnRMaWdodHNPblBjdCxcbiAgICAgIGluc3RhbnRMaWdodHNPblBjdCxcbiAgICAgIGNhcmJvbkludGVuc2l0eTogTWF0aC5yb3VuZChjYXJib25JbnRlbnNpdHkpLFxuICAgICAgaG91c2Vob2xkQmlsbCxcbiAgICAgIHRvdGFsQ2xlYW5NVzogTWF0aC5yb3VuZCh0b3RhbFNvbGFyTVcgKyB0b3RhbFdpbmRNVyArIHRvdGFsTnVjbGVhck1XKSxcbiAgICAgIHRvdGFsU29sYXJNVzogTWF0aC5yb3VuZCh0b3RhbFNvbGFyTVcpLFxuICAgICAgdG90YWxXaW5kTVc6IE1hdGgucm91bmQodG90YWxXaW5kTVcpLFxuICAgICAgdG90YWxOdWNsZWFyTVc6IE1hdGgucm91bmQodG90YWxOdWNsZWFyTVcpLFxuICAgICAgdG90YWxCYXR0ZXJ5Rmxvd01XOiBNYXRoLnJvdW5kKHRvdGFsQmF0dGVyeUZsb3dNVyksXG4gICAgICB0b3RhbEJhdHRlcnlQY3Q6XG4gICAgICAgIHRvdGFsQmF0dGVyeUNhcCA+IDAgPyBNYXRoLnJvdW5kKCh0b3RhbEJhdHRlcnlDaGFyZ2UgLyB0b3RhbEJhdHRlcnlDYXApICogMTAwKSA6IDAsXG4gICAgICB0b3RhbERlbWFuZE1XOiBNYXRoLnJvdW5kKHRvdGFsRGVtYW5kTVcpLFxuICAgICAgdG90YWxGb3NzaWxNVzogTWF0aC5yb3VuZCh0b3RhbEZvc3NpbE1XKSxcbiAgICAgIGN1cnRhaWxlZE1XOiBNYXRoLnJvdW5kKGN1cnRhaWxlZE1XKSxcbiAgICAgIGNvbm5lY3RlZENpdGllcyxcbiAgICAgIHRvdGFsQ2l0aWVzLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUUywgU1RBR0UxX1RVVE9SSUFMX1NURVBTLCBUT09MX1NQRUNTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHsgR3JpZFNpbSB9IGZyb20gJy4uL3NpbS9HcmlkU2ltJztcbmltcG9ydCB7IENvbmNlcHRFbnRyeSwgR2FtZVNjcmVlbiwgU2Vhc29uSWQsIFRvb2xJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKHN0YWdlSW5kZXg/OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU2VsZWN0VG9vbDogKHRvb2w6IFRvb2xJZCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVTaW06ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlU3BlZWQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXRTdGFnZTogKCkgPT4gdm9pZDtcbiAgb25OZXh0U3RhZ2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25DeWNsZVJlc2VydmU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlSHZkY0JhbGFuY2U6ICgpID0+IHZvaWQ7XG4gIG9uU2tpcFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvbkRpc21pc3NNb2RhbDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RTdGFnZTogKHN0YWdlSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuY29uc3QgU0VBU09OX01FVEE6IFJlY29yZDxTZWFzb25JZCwgeyBsYWJlbDogc3RyaW5nOyBpY29uOiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfT4gPSB7XG4gIHNwcmluZzogeyBsYWJlbDogJ1NQUklORycsIGljb246ICdcdUQ4M0NcdURGMzEnLCBjb2xvcjogJyMzNGQzOTknIH0sXG4gIHN1bW1lcjogeyBsYWJlbDogJ1NVTU1FUicsIGljb246ICdcdTI2MDBcdUZFMEYnLCBjb2xvcjogJyNmYmJmMjQnIH0sXG4gIGF1dHVtbjogeyBsYWJlbDogJ0FVVFVNTicsIGljb246ICdcdUQ4M0NcdURGNDInLCBjb2xvcjogJyNmYjkyM2MnIH0sXG4gIHdpbnRlcjogeyBsYWJlbDogJ1dJTlRFUicsIGljb246ICdcdTI3NDRcdUZFMEYnLCBjb2xvcjogJyM3ZGQzZmMnIH0sXG59O1xuXG5jb25zdCBUT09MX09SREVSOiBUb29sSWRbXSA9IFtcbiAgJ2FjJyxcbiAgJ2h2ZGMnLFxuICAnc29sYXInLFxuICAnd2luZCcsXG4gICdudWNsZWFyJyxcbiAgJ2JhdHRlcnknLFxuICAnZGVtb2xpc2gnLFxuXTtcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNiOiBIdWRDYWxsYmFja3M7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVTdGFnZXNFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExheWVyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhZ2VMYWJlbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2Vhc29uQmFkZ2VFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb2dyZXNzRmlsbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGlnaHRzVmFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXJib25WYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJpbGxWYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ1ZGdldFZhbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkVsITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgb3BzQmFyRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmb3JlY2FzdExpc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc2VydmVCdG5FbCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGh2ZGNCdG5FbCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFRpdGxlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFRleHRFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b29sQnV0dG9ucyA9IG5ldyBNYXA8VG9vbElkLCBIVE1MQnV0dG9uRWxlbWVudD4oKTtcbiAgcHJpdmF0ZSBydW5CdG5FbCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNwZWVkQnRuRWwhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRCb2R5RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBndWlkZU1vZGFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBndWlkZUxpc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdE1vZGFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRCb2R5RWwhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuICBwcml2YXRlIGNvbmNlcHRRdWV1ZTogQ29uY2VwdEVudHJ5W10gPSBbXTtcbiAgcHVibGljIG1vZGFsT3BlbiA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50LCBjYjogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLmNiID0gY2I7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy5idWlsZERvbSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERvbSgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLW92ZXJsYXlcIiBpZD1cInRpdGxlT3ZlcmxheVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1leWVicm93XCI+Q0xJTUFURSAmYW1wOyBDTEVBTiBHUklEIFNJTVVMQVRPUjwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLWhlYWRpbmdcIj5HUklEIFNZTVBIT05ZIDxzcGFuPjIwNTA8L3NwYW4+PC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YlwiPlxuICAgICAgICAgICAgV2lyZSBzb2xhciwgd2luZCwgYmF0dGVyaWVzLCBmaXJtIG51Y2xlYXIgYmFzZWxvYWQsIGFuZCBjcm9zcy1ib3JkZXIgSFZEQyBsaW5lcyBhY3Jvc3MgZm91ciBzZWFzb25zIHRvIGtlZXAgZXZlcnkgY2l0eSBsaXQgd2l0aCBuZWFyLXplcm8gY2FyYm9uIGFuZCBsb3cgZmFtaWx5IGJpbGxzLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbGFyc1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsYXJcIiBzdHlsZT1cIi0tYzojMjJkM2VlXCI+MTAwJSBMaWdodHMgT248L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBpbGxhclwiIHN0eWxlPVwiLS1jOiMzNGQzOTlcIj5aZXJvLUNhcmJvbiBHcmlkPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsYXJcIiBzdHlsZT1cIi0tYzojZmJiZjI0XCI+TG93IEZhbWlseSBCaWxsczwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnkgYnRuLXN0YXJ0XCIgaWQ9XCJzdGFydEJ0blwiIHR5cGU9XCJidXR0b25cIj5QTEFZIE1JU1NJT048L2J1dHRvbj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtc3RhZ2VzXCIgaWQ9XCJ0aXRsZVN0YWdlc1wiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwiaHVkLWxheWVyIGhpZGRlblwiIGlkPVwiaHVkTGF5ZXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1oZWFkZXItc3RhY2tcIj5cbiAgICAgICAgICA8aGVhZGVyIGNsYXNzPVwiaHVkLXRvcFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1sZWZ0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGFnZS1waWxsXCIgaWQ9XCJzdGFnZUxhYmVsXCI+U1RBR0UgMTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2Vhc29uLXBpbGxcIiBpZD1cInNlYXNvbkJhZGdlXCI+XHVEODNDXHVERjMxIFNQUklORzwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicHJvZ3Jlc3MtdHJhY2tcIiB0aXRsZT1cIlNlYXNvbiBQcm9ncmVzc1wiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm9ncmVzcy1maWxsXCIgaWQ9XCJwcm9ncmVzc0ZpbGxcIj48L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1tZXRyaWNzXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2hpcFwiIHRpdGxlPVwiUGVyY2VudGFnZSBvZiBjaXR5IGVsZWN0cmljaXR5IGRlbWFuZCBrZXB0IG9uXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtLWxhYmVsXCI+TElHSFRTIE9OPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibS12YWxcIiBpZD1cImxpZ2h0c1ZhbFwiPjEwMCU8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNoaXBcIiB0aXRsZT1cIkdyYW1zIG9mIENPMiBlbWl0dGVkIHBlciBraWxvd2F0dC1ob3VyIChsb3dlciBpcyBjbGVhbmVyKVwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibS1sYWJlbFwiPkNBUkJPTjwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm0tdmFsXCIgaWQ9XCJjYXJib25WYWxcIj44Zzwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2hpcFwiIHRpdGxlPVwiQXZlcmFnZSBtb250aGx5IGhvdXNlaG9sZCBlbGVjdHJpY2l0eSBiaWxsXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtLWxhYmVsXCI+QklMTDwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm0tdmFsXCIgaWQ9XCJiaWxsVmFsXCI+JDc0L21vPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jaGlwIGJ1ZGdldC1jaGlwXCIgdGl0bGU9XCJBdmFpbGFibGUgZ3JpZCBjb25zdHJ1Y3Rpb24gYnVkZ2V0XCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtLWxhYmVsXCI+QlVER0VUPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibS12YWxcIiBpZD1cImJ1ZGdldFZhbFwiPiQ3ME08L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtYWN0aW9uc1wiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBpZD1cImd1aWRlQnRuXCIgdHlwZT1cImJ1dHRvblwiIHRpdGxlPVwiR3JpZCBHdWlkZSAmYW1wOyBHbG9zc2FyeVwiPj88L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImljb24tYnRuXCIgaWQ9XCJtdXRlQnRuXCIgdHlwZT1cImJ1dHRvblwiIHRpdGxlPVwiVG9nZ2xlIFNvdW5kXCI+XHVEODNEXHVERDBBPC9idXR0b24+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGlkPVwicmVzZXRCdG5cIiB0eXBlPVwiYnV0dG9uXCIgdGl0bGU9XCJSZXNldCBTdGFnZVwiPlx1MjFCQTwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9oZWFkZXI+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwib3BzLWJhciBoaWRkZW5cIiBpZD1cIm9wc0JhclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZvcmVjYXN0LWxpc3RcIiBpZD1cImZvcmVjYXN0TGlzdFwiPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm9wcy10b2dnbGVzXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJvcHMtYnRuIGhpZGRlblwiIGlkPVwicmVzZXJ2ZUJ0blwiIHR5cGU9XCJidXR0b25cIj5SZXNlcnZlOiAyMCU8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm9wcy1idG4gaGlkZGVuXCIgaWQ9XCJodmRjQnRuXCIgdHlwZT1cImJ1dHRvblwiPkhWREMgU2hhcmU6IE9OPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvYXN0IGhpZGRlblwiIGlkPVwidG9hc3RcIj48L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWZvb3Rlci1zdGFja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1iYW5uZXIgaGlkZGVuXCIgaWQ9XCJ0dXRvcmlhbEJhbm5lclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInR1dC1jb250ZW50XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dXQtdGl0bGVcIiBpZD1cInR1dG9yaWFsVGl0bGVcIj5TdGVwIDE8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInR1dC10ZXh0XCIgaWQ9XCJ0dXRvcmlhbFRleHRcIj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1naG9zdCBidG4tc21cIiBpZD1cInNraXBUdXRCdG5cIiB0eXBlPVwiYnV0dG9uXCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGZvb3RlciBjbGFzcz1cImh1ZC1kb2NrXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidG9vbC1iYXJcIiBpZD1cInRvb2xCYXJcIj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaW0tY29udHJvbHNcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zcGVlZFwiIGlkPVwic3BlZWRCdG5cIiB0eXBlPVwiYnV0dG9uXCIgdGl0bGU9XCJTaW11bGF0aW9uIFNwZWVkXCI+MXg8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1ydW5cIiBpZD1cInJ1bkJ0blwiIHR5cGU9XCJidXR0b25cIj5cdTI1QjYgUnVuIFNlYXNvbjwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9mb290ZXI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcCBoaWRkZW5cIiBpZD1cImNvbmNlcHRNb2RhbFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiIGlkPVwiY29uY2VwdEJvZHlcIj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3AgaGlkZGVuXCIgaWQ9XCJndWlkZU1vZGFsXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIG1vZGFsLXdpZGVcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgICA8aDI+R3JpZCBTeW1waG9ueSBHdWlkZTwvaDI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBpZD1cImNsb3NlR3VpZGVCdG5cIiB0eXBlPVwiYnV0dG9uXCI+XHUyNzE1PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJndWlkZS1pbnRyb1wiPlBsYWluLUVuZ2xpc2ggZ3VpZGUgdG8gZXZlcnkgY2xlYW4tZW5lcmd5IHN5c3RlbSBpbiB5b3VyIGNvbnRpbmVudGFsIGdyaWQ6PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1saXN0XCIgaWQ9XCJndWlkZUxpc3RcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImNsb3NlR3VpZGVGb290ZXJCdG5cIiB0eXBlPVwiYnV0dG9uXCI+QmFjayB0byBHcmlkPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcCBoaWRkZW5cIiBpZD1cInJlc3VsdE1vZGFsXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCIgaWQ9XCJyZXN1bHRCb2R5XCI+PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3RpdGxlT3ZlcmxheScpITtcbiAgICB0aGlzLnRpdGxlU3RhZ2VzRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3RpdGxlU3RhZ2VzJykhO1xuICAgIHRoaXMuaHVkTGF5ZXIgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZExheWVyJykhO1xuICAgIHRoaXMuc3RhZ2VMYWJlbEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzdGFnZUxhYmVsJykhO1xuICAgIHRoaXMuc2Vhc29uQmFkZ2VFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc2Vhc29uQmFkZ2UnKSE7XG4gICAgdGhpcy5wcm9ncmVzc0ZpbGxFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjcHJvZ3Jlc3NGaWxsJykhO1xuICAgIHRoaXMubGlnaHRzVmFsRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2xpZ2h0c1ZhbCcpITtcbiAgICB0aGlzLmNhcmJvblZhbEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNjYXJib25WYWwnKSE7XG4gICAgdGhpcy5iaWxsVmFsRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2JpbGxWYWwnKSE7XG4gICAgdGhpcy5idWRnZXRWYWxFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnVkZ2V0VmFsJykhO1xuICAgIHRoaXMubXV0ZUJ0bkVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNtdXRlQnRuJykhO1xuICAgIHRoaXMub3BzQmFyRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI29wc0JhcicpITtcbiAgICB0aGlzLmZvcmVjYXN0TGlzdEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNmb3JlY2FzdExpc3QnKSE7XG4gICAgdGhpcy5yZXNlcnZlQnRuRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3Jlc2VydmVCdG4nKSE7XG4gICAgdGhpcy5odmRjQnRuRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h2ZGNCdG4nKSE7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lckVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0dXRvcmlhbEJhbm5lcicpITtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGVFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjdHV0b3JpYWxUaXRsZScpITtcbiAgICB0aGlzLnR1dG9yaWFsVGV4dEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0dXRvcmlhbFRleHQnKSE7XG4gICAgdGhpcy50b2FzdEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0b2FzdCcpITtcbiAgICB0aGlzLnJ1bkJ0bkVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNydW5CdG4nKSE7XG4gICAgdGhpcy5zcGVlZEJ0bkVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzcGVlZEJ0bicpITtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNjb25jZXB0TW9kYWwnKSE7XG4gICAgdGhpcy5jb25jZXB0Qm9keUVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNjb25jZXB0Qm9keScpITtcbiAgICB0aGlzLmd1aWRlTW9kYWxFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjZ3VpZGVNb2RhbCcpITtcbiAgICB0aGlzLmd1aWRlTGlzdEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNndWlkZUxpc3QnKSE7XG4gICAgdGhpcy5yZXN1bHRNb2RhbEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNyZXN1bHRNb2RhbCcpITtcbiAgICB0aGlzLnJlc3VsdEJvZHlFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjcmVzdWx0Qm9keScpITtcblxuICAgIC8vIEJ1aWxkIHRvb2wgYnV0dG9uc1xuICAgIGNvbnN0IHRvb2xCYXIgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3Rvb2xCYXInKSE7XG4gICAgZm9yIChjb25zdCBpZCBvZiBUT09MX09SREVSKSB7XG4gICAgICBjb25zdCBzcGVjID0gVE9PTF9TUEVDU1tpZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3Rvb2wtYnRuJztcbiAgICAgIGJ0bi5zdHlsZS5zZXRQcm9wZXJ0eSgnLS10YycsIHNwZWMuY29sb3IpO1xuICAgICAgYnRuLnRpdGxlID0gYCR7c3BlYy5uYW1lfTogJHtzcGVjLnN1bW1hcnl9YDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwidG9vbC1rZXlcIj4ke3NwZWMuaG90a2V5fTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLW5hbWVcIj4ke3NwZWMuc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLWNvc3RcIj4ke3NwZWMuY29zdE0gPiAwID8gYCQke3NwZWMuY29zdE19TWAgOiAnODAlJ308L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblNlbGVjdFRvb2woaWQpKTtcbiAgICAgIHRvb2xCYXIuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudG9vbEJ1dHRvbnMuc2V0KGlkLCBidG4pO1xuICAgIH1cblxuICAgIC8vIFdpcmUgYnV0dG9uIGxpc3RlbmVyc1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc3RhcnRCdG4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgdGhpcy5ydW5CdG5FbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVTaW0oKSk7XG4gICAgdGhpcy5zcGVlZEJ0bkVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZVNwZWVkKCkpO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjcmVzZXRCdG4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUmVzZXRTdGFnZSgpKTtcbiAgICB0aGlzLm11dGVCdG5FbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMucmVzZXJ2ZUJ0bkVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkN5Y2xlUmVzZXJ2ZSgpKTtcbiAgICB0aGlzLmh2ZGNCdG5FbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVIdmRjQmFsYW5jZSgpKTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3NraXBUdXRCdG4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU2tpcFR1dG9yaWFsKCkpO1xuXG4gICAgY29uc3Qgb3Blbkd1aWRlID0gKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJHdWlkZUxpc3QoKTtcbiAgICAgIHRoaXMuZ3VpZGVNb2RhbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbE9wZW4gPSB0cnVlO1xuICAgIH07XG4gICAgY29uc3QgY2xvc2VHdWlkZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuZ3VpZGVNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbE9wZW4gPSAhdGhpcy5jb25jZXB0TW9kYWxFbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8ICF0aGlzLnJlc3VsdE1vZGFsRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25EaXNtaXNzTW9kYWwoKTtcbiAgICB9O1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjZ3VpZGVCdG4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBvcGVuR3VpZGUpO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjY2xvc2VHdWlkZUJ0bicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNsb3NlR3VpZGUpO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjY2xvc2VHdWlkZUZvb3RlckJ0bicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNsb3NlR3VpZGUpO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4sIHVubG9ja2VkU3RhZ2U6IG51bWJlciwgc3RhZ2VTdGFyczogUmVjb3JkPG51bWJlciwgbnVtYmVyPik6IHZvaWQge1xuICAgIGlmIChzY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmVzdWx0TW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmd1aWRlTW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLnJlbmRlclRpdGxlU3RhZ2VzKHVubG9ja2VkU3RhZ2UsIHN0YWdlU3RhcnMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZVN0YWdlcyh1bmxvY2tlZFN0YWdlOiBudW1iZXIsIHN0YWdlU3RhcnM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU3RhZ2VzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGlkeCA8PSB1bmxvY2tlZFN0YWdlO1xuICAgICAgY29uc3Qgc3RhcnMgPSBzdGFnZVN0YXJzW2x2bC5pZF0gPz8gMDtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgc3RhZ2UtY2hpcCAke3VubG9ja2VkID8gJycgOiAnbG9ja2VkJ31gO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgY29uc3Qgc3RhclN0ciA9IHN0YXJzID4gMCA/ICcgJyArICdcdTI2MDUnLnJlcGVhdChzdGFycykgOiAnJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHVubG9ja2VkID8gYFN0YWdlICR7bHZsLmlkfSR7c3RhclN0cn1gIDogYFx1RDgzRFx1REQxMiBTdGFnZSAke2x2bC5pZH1gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0R2FtZShpZHgpKTtcbiAgICAgIHRoaXMudGl0bGVTdGFnZXNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHF1ZXVlQ29uY2VwdHMoY29uY2VwdElkczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIGNvbmNlcHRJZHMpIHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbaWRdO1xuICAgICAgaWYgKGVudHJ5ICYmICF0aGlzLmNvbmNlcHRRdWV1ZS5zb21lKChjKSA9PiBjLmlkID09PSBpZCkpIHtcbiAgICAgICAgdGhpcy5jb25jZXB0UXVldWUucHVzaChlbnRyeSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmNvbmNlcHRNb2RhbEVsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgJiYgdGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5zaG93TmV4dENvbmNlcHQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dOZXh0Q29uY2VwdCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKTtcbiAgICBpZiAoIW5leHQpIHtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm1vZGFsT3BlbiA9ICF0aGlzLmd1aWRlTW9kYWxFbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8ICF0aGlzLnJlc3VsdE1vZGFsRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25EaXNtaXNzTW9kYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5jb25jZXB0Qm9keUVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LWJhZGdlXCIgc3R5bGU9XCItLWM6JHtuZXh0LmNvbG9yfVwiPiR7bmV4dC5iYWRnZX08L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cImNvbmNlcHQtdGl0bGVcIj4ke25leHQudGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwiY29uY2VwdC1kZWZcIj4ke25leHQuc2ltcGxlRGVmfTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LWJveFwiPlxuICAgICAgICA8c3Ryb25nPkV2ZXJ5ZGF5IFBpY3R1cmU6PC9zdHJvbmc+ICR7bmV4dC5hbmFsb2d5fVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC13aHlcIj5cbiAgICAgICAgPHN0cm9uZz5XaHkgSXQgTWF0dGVyczo8L3N0cm9uZz4gJHtuZXh0LndoeUl0TWF0dGVyc31cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImNvbmNlcHROZXh0QnRuXCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICR7dGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID4gMCA/ICdOZXh0IFRpcCBcdTIxOTInIDogJ0dvdCBJdCEnfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWxFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5RWwucXVlcnlTZWxlY3RvcignI2NvbmNlcHROZXh0QnRuJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaG93TmV4dENvbmNlcHQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR3VpZGVMaXN0KCk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVMaXN0RWwuaW5uZXJIVE1MID0gT2JqZWN0LnZhbHVlcyhDT05DRVBUUylcbiAgICAgIC5tYXAoXG4gICAgICAgIChjKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1pdGVtXCIgc3R5bGU9XCItLWM6JHtjLmNvbG9yfVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1pdGVtLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29uY2VwdC1iYWRnZSBzbVwiIHN0eWxlPVwiLS1jOiR7Yy5jb2xvcn1cIj4ke2MuYmFkZ2V9PC9zcGFuPlxuICAgICAgICAgICAgPHN0cm9uZz4ke2MudGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHA+JHtjLnNpbXBsZURlZn08L3A+XG4gICAgICAgICAgPHAgY2xhc3M9XCJndWlkZS1hbmFsb2d5XCI+PGVtPiR7Yy5hbmFsb2d5fTwvZW0+PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobXNnOiBzdHJpbmcsIGR1cmF0aW9uID0gMi42KTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEVsLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UmVzdWx0KFxuICAgIHNpbTogR3JpZFNpbSxcbiAgICBwYXNzZWQ6IGJvb2xlYW4sXG4gICAgc2NvcmU6IG51bWJlcixcbiAgICBzdGFyczogbnVtYmVyLFxuICAgIGhhc05leHRTdGFnZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgY29uc3QgdCA9IHNpbS5sZXZlbC50YXJnZXRzO1xuICAgIGNvbnN0IG0gPSBzaW0ubWV0cmljcztcbiAgICBjb25zdCBsaWdodHNPayA9IG0ubGlnaHRzT25QY3QgPj0gdC5taW5MaWdodHNPblBjdDtcbiAgICBjb25zdCBjYXJib25PayA9IG0uY2FyYm9uSW50ZW5zaXR5IDw9IHQubWF4Q2FyYm9uRztcbiAgICBjb25zdCBiaWxsT2sgPSBtLmhvdXNlaG9sZEJpbGwgPD0gdC5tYXhCaWxsVXNkO1xuXG4gICAgY29uc3Qgc3Rhckh0bWwgPSBwYXNzZWRcbiAgICAgID8gYDxkaXYgY2xhc3M9XCJyZXN1bHQtc3RhcnNcIj4keydcdTI2MDUnLnJlcGVhdChzdGFycyl9JHsnXHUyNjA2Jy5yZXBlYXQoMyAtIHN0YXJzKX08L2Rpdj5gXG4gICAgICA6ICcnO1xuXG4gICAgdGhpcy5yZXN1bHRCb2R5RWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtYmFkZ2VcIiBzdHlsZT1cIi0tYzoke3Bhc3NlZCA/ICcjMzRkMzk5JyA6ICcjZmI3MTg1J31cIj5cbiAgICAgICAgJHtwYXNzZWQgPyAoaGFzTmV4dFN0YWdlID8gJ1NUQUdFIENMRUFSRUQnIDogJzIwNTAgU1lNUEhPTlkgQ09NUExFVEUhJykgOiAnR1JJRCBORUVEUyBUVU5JTkcnfVxuICAgICAgPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJjb25jZXB0LXRpdGxlXCI+JHtzaW0ubGV2ZWwudGl0bGV9PC9oMj5cbiAgICAgICR7c3Rhckh0bWx9XG4gICAgICA8ZGl2IGNsYXNzPVwicmVzdWx0LWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcy1yb3cgJHtsaWdodHNPayA/ICdvaycgOiAnYmFkJ31cIj5cbiAgICAgICAgICA8c3Bhbj5MaWdodHMgT248L3NwYW4+XG4gICAgICAgICAgPHN0cm9uZz4ke20ubGlnaHRzT25QY3QudG9GaXhlZCgxKX0lPC9zdHJvbmc+XG4gICAgICAgICAgPHNtYWxsPkdvYWwgXHUyMjY1ICR7dC5taW5MaWdodHNPblBjdH0lPC9zbWFsbD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXMtcm93ICR7Y2FyYm9uT2sgPyAnb2snIDogJ2JhZCd9XCI+XG4gICAgICAgICAgPHNwYW4+Q2FyYm9uIEludGVuc2l0eTwvc3Bhbj5cbiAgICAgICAgICA8c3Ryb25nPiR7TWF0aC5yb3VuZChtLmNhcmJvbkludGVuc2l0eSl9IGdDT1x1MjA4Mi9rV2g8L3N0cm9uZz5cbiAgICAgICAgICA8c21hbGw+R29hbCBcdTIyNjQgJHt0Lm1heENhcmJvbkd9IGc8L3NtYWxsPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcy1yb3cgJHtiaWxsT2sgPyAnb2snIDogJ2JhZCd9XCI+XG4gICAgICAgICAgPHNwYW4+SG91c2Vob2xkIEJpbGw8L3NwYW4+XG4gICAgICAgICAgPHN0cm9uZz4kJHtNYXRoLnJvdW5kKG0uaG91c2Vob2xkQmlsbCl9L21vPC9zdHJvbmc+XG4gICAgICAgICAgPHNtYWxsPkdvYWwgXHUyMjY0ICQke3QubWF4QmlsbFVzZH0vbW88L3NtYWxsPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgY2xhc3M9XCJyZXN1bHQtdGlwXCI+XG4gICAgICAgICR7XG4gICAgICAgICAgcGFzc2VkXG4gICAgICAgICAgICA/IGBTY29yZTogJHtzY29yZX0gcHRzLiBZb3VyIGNsZWFuLWVuZXJneSBtaXgga2VwdCBmYW1pbGllcyBwb3dlcmVkIGNsZWFubHkgYW5kIGFmZm9yZGFibHkhYFxuICAgICAgICAgICAgOiAhbGlnaHRzT2tcbiAgICAgICAgICAgID8gJ1RpcDogQ29ubmVjdCBldmVyeSBjaXR5IGFuZCBhZGQgQmF0dGVyeSBTdG9yYWdlIG9yIEZpcm0gQmFzZWxvYWQgc28gcG93ZXIgc3RheXMgb24gZHVyaW5nIGNsb3VkeSBvciB3aW50ZXIgaG91cnMuJ1xuICAgICAgICAgICAgOiAhY2FyYm9uT2tcbiAgICAgICAgICAgID8gJ1RpcDogRm9zc2lsIGJhY2t1cCBraWNrZWQgaW4gZHVyaW5nIHJlbmV3YWJsZSBkaXBzLiBBZGQgbW9yZSBCYXR0ZXJ5IFN0b3JhZ2UsIFdpbmQsIG9yIE51Y2xlYXIgQmFzZWxvYWQhJ1xuICAgICAgICAgICAgOiAnVGlwOiBNb250aGx5IGJpbGxzIHJhbiBoaWdoLiBCbGVuZCBjaGVhcGVyIFNvbGFyICYgV2luZCB3aXRoIEhWREMgc2hhcmluZyBpbnN0ZWFkIG9mIG92ZXJidWlsZGluZyBleHBlbnNpdmUgcGxhbnRzLidcbiAgICAgICAgfVxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLWdob3N0XCIgaWQ9XCJyZXRyeUJ0blwiIHR5cGU9XCJidXR0b25cIj5SZXRyeSBTdGFnZTwvYnV0dG9uPlxuICAgICAgICAke1xuICAgICAgICAgIHBhc3NlZCAmJiBoYXNOZXh0U3RhZ2VcbiAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwibmV4dFN0YWdlQnRuXCIgdHlwZT1cImJ1dHRvblwiPk5leHQgU3RhZ2UgXHUyMTkyPC9idXR0b24+YFxuICAgICAgICAgICAgOiBwYXNzZWRcbiAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwicmVwbGF5QWxsQnRuXCIgdHlwZT1cImJ1dHRvblwiPlBsYXkgQWdhaW48L2J1dHRvbj5gXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLnJlc3VsdE1vZGFsRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXN1bHRCb2R5RWwucXVlcnlTZWxlY3RvcignI3JldHJ5QnRuJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbE9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuY2Iub25SZXNldFN0YWdlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5yZXN1bHRCb2R5RWwucXVlcnlTZWxlY3RvcignI25leHRTdGFnZUJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucmVzdWx0TW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLmNiLm9uTmV4dFN0YWdlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5yZXN1bHRCb2R5RWwucXVlcnlTZWxlY3RvcignI3JlcGxheUFsbEJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucmVzdWx0TW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLmNiLm9uU2VsZWN0U3RhZ2UoMCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgaGlkZU1vZGFscygpOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdE1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb25jZXB0TW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmd1aWRlTW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKFxuICAgIHNpbTogR3JpZFNpbSxcbiAgICBhY3RpdmVUb29sOiBUb29sSWQsXG4gICAgdHV0b3JpYWxTdGVwSWR4OiBudW1iZXIsXG4gICAgbXV0ZWQ6IGJvb2xlYW4sXG4gICAgZHQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBtID0gc2ltLm1ldHJpY3M7XG4gICAgY29uc3QgdCA9IHNpbS5sZXZlbC50YXJnZXRzO1xuICAgIGNvbnN0IHNtID0gU0VBU09OX01FVEFbc2ltLmN1cnJlbnRTZWFzb25dO1xuXG4gICAgdGhpcy5zdGFnZUxhYmVsRWwudGV4dENvbnRlbnQgPSBgU1RBR0UgJHtzaW0ubGV2ZWwuaWR9YDtcbiAgICB0aGlzLnNlYXNvbkJhZGdlRWwudGV4dENvbnRlbnQgPSBgJHtzbS5pY29ufSAke3NtLmxhYmVsfWA7XG4gICAgdGhpcy5zZWFzb25CYWRnZUVsLnN0eWxlLmJvcmRlckNvbG9yID0gc20uY29sb3I7XG4gICAgdGhpcy5zZWFzb25CYWRnZUVsLnN0eWxlLmNvbG9yID0gc20uY29sb3I7XG4gICAgdGhpcy5wcm9ncmVzc0ZpbGxFbC5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQoc2ltLmdldFByb2dyZXNzKCkgKiAxMDApfSVgO1xuXG4gICAgdGhpcy5saWdodHNWYWxFbC50ZXh0Q29udGVudCA9IGAke20ubGlnaHRzT25QY3QudG9GaXhlZCgwKX0lYDtcbiAgICB0aGlzLmxpZ2h0c1ZhbEVsLmNsYXNzTmFtZSA9IGBtLXZhbCAke20ubGlnaHRzT25QY3QgPj0gdC5taW5MaWdodHNPblBjdCA/ICdnb29kJyA6IG0ubGlnaHRzT25QY3QgPj0gODUgPyAnd2FybicgOiAnYmFkJ31gO1xuXG4gICAgdGhpcy5jYXJib25WYWxFbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQobS5jYXJib25JbnRlbnNpdHkpfWdgO1xuICAgIHRoaXMuY2FyYm9uVmFsRWwuY2xhc3NOYW1lID0gYG0tdmFsICR7bS5jYXJib25JbnRlbnNpdHkgPD0gdC5tYXhDYXJib25HID8gJ2dvb2QnIDogbS5jYXJib25JbnRlbnNpdHkgPD0gMTIwID8gJ3dhcm4nIDogJ2JhZCd9YDtcblxuICAgIHRoaXMuYmlsbFZhbEVsLnRleHRDb250ZW50ID0gYCQke01hdGgucm91bmQobS5ob3VzZWhvbGRCaWxsKX0vbW9gO1xuICAgIHRoaXMuYmlsbFZhbEVsLmNsYXNzTmFtZSA9IGBtLXZhbCAke20uaG91c2Vob2xkQmlsbCA8PSB0Lm1heEJpbGxVc2QgPyAnZ29vZCcgOiAnd2Fybid9YDtcblxuICAgIHRoaXMuYnVkZ2V0VmFsRWwudGV4dENvbnRlbnQgPSBgJCR7c2ltLmJ1ZGdldE19TWA7XG4gICAgdGhpcy5tdXRlQnRuRWwudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG5cbiAgICAvLyBSZWFsLXdvcmxkIG9wcyBiYXJcbiAgICBjb25zdCBvcHMgPSBzaW0ubGV2ZWwudW5sb2NrZWRPcHNUb29scztcbiAgICBjb25zdCBhbnlPcHMgPSBvcHMuZm9yZWNhc3QgfHwgb3BzLnJlc2VydmUgfHwgb3BzLmh2ZGNCYWxhbmNlO1xuICAgIHRoaXMub3BzQmFyRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWFueU9wcyk7XG4gICAgaWYgKGFueU9wcykge1xuICAgICAgaWYgKG9wcy5mb3JlY2FzdCkge1xuICAgICAgICBjb25zdCBmb3JlY2FzdEh0bWwgPSBzaW0ubGV2ZWwuc2NoZWR1bGVcbiAgICAgICAgICAubWFwKChzbG90LCBpZHgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IHNNZXRhID0gU0VBU09OX01FVEFbc2xvdC5zZWFzb25dO1xuICAgICAgICAgICAgY29uc3QgYWN0aXZlID0gaWR4ID09PSBzaW0uY3VycmVudFNsb3RJbmRleCA/ICdhY3RpdmUnIDogaWR4IDwgc2ltLmN1cnJlbnRTbG90SW5kZXggPyAnZG9uZScgOiAnJztcbiAgICAgICAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJmYy1waWxsICR7YWN0aXZlfVwiPiR7c01ldGEuaWNvbn0gJHtzbG90LmxhYmVsfTwvc3Bhbj5gO1xuICAgICAgICAgIH0pXG4gICAgICAgICAgLmpvaW4oJycpO1xuICAgICAgICBpZiAodGhpcy5mb3JlY2FzdExpc3RFbC5pbm5lckhUTUwgIT09IGZvcmVjYXN0SHRtbCkge1xuICAgICAgICAgIHRoaXMuZm9yZWNhc3RMaXN0RWwuaW5uZXJIVE1MID0gZm9yZWNhc3RIdG1sO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZvcmVjYXN0TGlzdEVsLmlubmVySFRNTCA9ICcnO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnJlc2VydmVCdG5FbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhb3BzLnJlc2VydmUpO1xuICAgICAgaWYgKG9wcy5yZXNlcnZlKSB7XG4gICAgICAgIHRoaXMucmVzZXJ2ZUJ0bkVsLnRleHRDb250ZW50ID0gYFJlc2VydmU6ICR7c2ltLnN0b3JhZ2VSZXNlcnZlUGN0fSVgO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmh2ZGNCdG5FbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhb3BzLmh2ZGNCYWxhbmNlKTtcbiAgICAgIGlmIChvcHMuaHZkY0JhbGFuY2UpIHtcbiAgICAgICAgdGhpcy5odmRjQnRuRWwudGV4dENvbnRlbnQgPSBgSFZEQyBTaGFyZTogJHtzaW0uaHZkY1ByaW9yaXR5QmFsYW5jZSA/ICdPTicgOiAnT0ZGJ31gO1xuICAgICAgICB0aGlzLmh2ZGNCdG5FbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzaW0uaHZkY1ByaW9yaXR5QmFsYW5jZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVG9vbCBkb2NrIHN0YXRlXG4gICAgY29uc3QgdHV0U3RlcCA9XG4gICAgICB0dXRvcmlhbFN0ZXBJZHggPj0gMCAmJiB0dXRvcmlhbFN0ZXBJZHggPCBTVEFHRTFfVFVUT1JJQUxfU1RFUFMubGVuZ3RoXG4gICAgICAgID8gU1RBR0UxX1RVVE9SSUFMX1NURVBTW3R1dG9yaWFsU3RlcElkeF1cbiAgICAgICAgOiBudWxsO1xuXG4gICAgZm9yIChjb25zdCBbaWQsIGJ0bl0gb2YgdGhpcy50b29sQnV0dG9ucykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBzaW0ubGV2ZWwudW5sb2NrZWRUb29scy5pbmNsdWRlcyhpZCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXVubG9ja2VkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpZCA9PT0gYWN0aXZlVG9vbCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgncHVsc2UtaGludCcsIEJvb2xlYW4odHV0U3RlcCAmJiB0dXRTdGVwLmhpZ2hsaWdodFRvb2wgPT09IGlkKSk7XG4gICAgfVxuXG4gICAgdGhpcy5ydW5CdG5FbC50ZXh0Q29udGVudCA9IHNpbS5zaW1SdW5uaW5nID8gJ1x1MjNGOCBQYXVzZScgOiBzaW0uZWxhcHNlZEhvdXJzID4gMCA/ICdcdTI1QjYgUmVzdW1lJyA6ICdcdTI1QjYgUnVuIFNlYXNvbic7XG4gICAgdGhpcy5ydW5CdG5FbC5jbGFzc0xpc3QudG9nZ2xlKCdydW5uaW5nJywgc2ltLnNpbVJ1bm5pbmcpO1xuICAgIHRoaXMucnVuQnRuRWwuY2xhc3NMaXN0LnRvZ2dsZSgncHVsc2UtaGludCcsIEJvb2xlYW4odHV0U3RlcCAmJiB0dXRTdGVwLmhpZ2hsaWdodFJ1bkJ1dHRvbikpO1xuICAgIHRoaXMuc3BlZWRCdG5FbC50ZXh0Q29udGVudCA9IGAke3NpbS5zaW1TcGVlZH14YDtcblxuICAgIC8vIFR1dG9yaWFsIGJhbm5lclxuICAgIGlmICh0dXRTdGVwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnR1dG9yaWFsVGl0bGVFbC50ZXh0Q29udGVudCA9IHR1dFN0ZXAudGl0bGU7XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dEVsLnRleHRDb250ZW50ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgPyB0dXRTdGVwLnRvdWNoSW5zdHJ1Y3Rpb25cbiAgICAgICAgOiB0dXRTdGVwLmluc3RydWN0aW9uO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTVEFHRTFfVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHsgR3JpZFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXIvR3JpZFJlbmRlcmVyJztcbmltcG9ydCB7IEdyaWRTaW0gfSBmcm9tICcuL3NpbS9HcmlkU2ltJztcbmltcG9ydCB7IEdhbWVTY3JlZW4sIFNhdmVEYXRhLCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZFN0YWdlOiAwLFxuICBiZXN0U2NvcmU6IDAsXG4gIHN0YWdlU3RhcnM6IHt9LFxuICBzZWVuQ29uY2VwdHM6IFtdLFxufTtcblxuY29uc3QgVE9PTF9IT1RLRVlTOiBSZWNvcmQ8c3RyaW5nLCBUb29sSWQ+ID0ge1xuICAnMSc6ICdhYycsXG4gICcyJzogJ2h2ZGMnLFxuICAnMyc6ICdzb2xhcicsXG4gICc0JzogJ3dpbmQnLFxuICAnNSc6ICdudWNsZWFyJyxcbiAgJzYnOiAnYmF0dGVyeScsXG4gICc3JzogJ2RlbW9saXNoJyxcbn07XG5cbmNsYXNzIEdyaWRTeW1waG9ueUFwcCB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByZW5kZXJlcjogR3JpZFJlbmRlcmVyO1xuICBwcml2YXRlIGh1ZDogSHVkQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBzaW06IEdyaWRTaW07XG4gIHByaXZhdGUgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICBtdXRlU3RvcmFnZUtleTogJ2dyaWRfc3ltcGhvbnlfbXV0ZWQnLFxuICB9KTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc3RhZ2VJbmRleCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlVG9vbDogVG9vbElkID0gJ2FjJztcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAtMTtcbiAgcHJpdmF0ZSB0b3RhbFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSBhdWRpb0xvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGF1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBQb2ludGVyIGRyYWcgd2lyaW5nIHN0YXRlXG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdUb29sOiBUb29sSWQgPSAnYWMnO1xuICBwcml2YXRlIGxhc3REcmFnS2V5ID0gJyc7XG5cbiAgLy8gRnJhbWUgbG9vcFxuICBwcml2YXRlIGxhc3RUaW1lID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBjdXJzb3JDZWxsID0geyBjb2w6IDUsIHJvdzogNSB9O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVDYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICBjb25zdCB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWlSb290JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IEdyaWRSZW5kZXJlcih0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy5zaW0gPSB0aGlzLmNyZWF0ZVNpbUZvclN0YWdlKExFVkVMUy5sZW5ndGggLSAxKTtcblxuICAgIHRoaXMuaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIodWlSb290LCB7XG4gICAgICBvblN0YXJ0R2FtZTogKGlkeCkgPT4gdGhpcy5zdGFydEdhbWUoaWR4ID8/IHRoaXMuc3RhZ2VJbmRleCksXG4gICAgICBvblNlbGVjdFRvb2w6ICh0b29sKSA9PiB0aGlzLnNlbGVjdFRvb2wodG9vbCksXG4gICAgICBvblRvZ2dsZVNpbTogKCkgPT4gdGhpcy50b2dnbGVTaW0oKSxcbiAgICAgIG9uVG9nZ2xlU3BlZWQ6ICgpID0+IHRoaXMudG9nZ2xlU3BlZWQoKSxcbiAgICAgIG9uUmVzZXRTdGFnZTogKCkgPT4gdGhpcy5yZXNldEN1cnJlbnRTdGFnZSgpLFxuICAgICAgb25OZXh0U3RhZ2U6ICgpID0+IHRoaXMuc3RhcnRHYW1lKE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLnN0YWdlSW5kZXggKyAxKSksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIH0sXG4gICAgICBvbkN5Y2xlUmVzZXJ2ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIGNvbnN0IG5leHQgPVxuICAgICAgICAgIHRoaXMuc2ltLnN0b3JhZ2VSZXNlcnZlUGN0ID09PSAwID8gMjAgOiB0aGlzLnNpbS5zdG9yYWdlUmVzZXJ2ZVBjdCA9PT0gMjAgPyA0MCA6IDA7XG4gICAgICAgIHRoaXMuc2ltLnN0b3JhZ2VSZXNlcnZlUGN0ID0gbmV4dDtcbiAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KGBCYXR0ZXJ5IFJlc2VydmUgc2V0IHRvICR7bmV4dH0lYCk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVIdmRjQmFsYW5jZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2ltLmh2ZGNQcmlvcml0eUJhbGFuY2UgPSAhdGhpcy5zaW0uaHZkY1ByaW9yaXR5QmFsYW5jZTtcbiAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICAgIHRoaXMuc2ltLmh2ZGNQcmlvcml0eUJhbGFuY2VcbiAgICAgICAgICAgID8gJ0hWREMgQ3Jvc3MtQm9yZGVyIFNoYXJpbmcgT04gKCs4JSBncmlkIGVmZmljaWVuY3kpJ1xuICAgICAgICAgICAgOiAnSFZEQyBDcm9zcy1Cb3JkZXIgU2hhcmluZyBPRkYnXG4gICAgICAgICk7XG4gICAgICB9LFxuICAgICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLmhpZ2hsaWdodENlbGxzID0gW107XG4gICAgICB9LFxuICAgICAgb25EaXNtaXNzTW9kYWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgfSxcbiAgICAgIG9uU2VsZWN0U3RhZ2U6IChpZHgpID0+IHRoaXMuc3RhcnRHYW1lKGlkeCksXG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5ib290c3RyYXBBc3luYygpO1xuXG4gICAgdGhpcy5sYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGJvb3RzdHJhcEFzeW5jKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIFdhaXQgZm9yIG9mZmxpbmUgZm9udHMgaWYgYXZhaWxhYmxlXG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzPy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cblxuICAgIC8vIExvYWQgc2F2ZWQgcHJvZ3Jlc3Mgc2FmZWx5XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ2dyaWRfc3ltcGhvbnlfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgICAgLi4ucmF3LFxuICAgICAgICAgIHVubG9ja2VkU3RhZ2U6IE51bWJlci5pc0Zpbml0ZShyYXcudW5sb2NrZWRTdGFnZSlcbiAgICAgICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIHJhdy51bmxvY2tlZFN0YWdlISkpXG4gICAgICAgICAgICA6IDAsXG4gICAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTY29yZSkgPyByYXcuYmVzdFNjb3JlISA6IDAsXG4gICAgICAgICAgc3RhZ2VTdGFyczpcbiAgICAgICAgICAgIHJhdy5zdGFnZVN0YXJzICYmIHR5cGVvZiByYXcuc3RhZ2VTdGFycyA9PT0gJ29iamVjdCcgPyB7IC4uLnJhdy5zdGFnZVN0YXJzIH0gOiB7fSxcbiAgICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Db25jZXB0cykgPyBbLi4ucmF3LnNlZW5Db25jZXB0c10gOiBbXSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IGdyaWRfc3ltcGhvbnlfc2F2ZTogdGhpcy5zYXZlRGF0YSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbiAgICB0aGlzLmh1ZC5zZXRTY3JlZW4odGhpcy5zY3JlZW4sIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRTdGFnZSwgdGhpcy5zYXZlRGF0YS5zdGFnZVN0YXJzKTtcblxuICAgIC8vIFByZWxvYWQgYXVkaW8gYXNzZXRzIGluIGJhY2tncm91bmRcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9zeW1waG9ueS5tcDMnLFxuICAgICAgICB3aXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF93aXJlLndhdicsXG4gICAgICAgIGJ1aWxkOiAnYXNzZXRzL2F1ZGlvL3NmeF9idWlsZC53YXYnLFxuICAgICAgICByZW1vdmU6ICdhc3NldHMvYXVkaW8vc2Z4X3JlbW92ZS53YXYnLFxuICAgICAgICBzZWFzb246ICdhc3NldHMvYXVkaW8vc2Z4X3NlYXNvbi53YXYnLFxuICAgICAgICBhbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfYWxlcnQud2F2JyxcbiAgICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5hdWRpb0xvYWRlZCA9IHRydWU7XG4gICAgICBpZiAodGhpcy5hdWRpb1VubG9ja2VkKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQXVkaW8gZmFpbHVyZSBtdXN0IG5ldmVyIGJsb2NrIGdhbWVwbGF5XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tBdWRpbygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpb1VubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpb1VubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmF1ZGlvTG9hZGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBsYXlTZngoa2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYXVkaW9Mb2FkZWQgfHwgIXRoaXMuYXVkaW9VbmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaW1Gb3JTdGFnZShpZHg6IG51bWJlcik6IEdyaWRTaW0ge1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW2lkeF0gPz8gTEVWRUxTWzBdO1xuICAgIHJldHVybiBuZXcgR3JpZFNpbShsZXZlbCwge1xuICAgICAgb25TZWFzb25DaGFuZ2U6IChfc2Vhc29uLCBzbG90KSA9PiB7XG4gICAgICAgIHRoaXMucGxheVNmeCgnc2Vhc29uJyk7XG4gICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChgJHtzbG90LmxhYmVsfSEgV2F0Y2ggcmVuZXdhYmxlIG91dHB1dCAmIHN0b3JhZ2UuYCwgMy4yKTtcbiAgICAgIH0sXG4gICAgICBvbkFsZXJ0OiAocmVhc29uKSA9PiB7XG4gICAgICAgIHRoaXMucGxheVNmeCgnYWxlcnQnKTtcbiAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KHJlYXNvbiwgMy4wKTtcbiAgICAgIH0sXG4gICAgICBvblN0YWdlQ29tcGxldGU6IChwYXNzZWQsIHNjb3JlLCBzdGFycykgPT4ge1xuICAgICAgICBpZiAocGFzc2VkKSB7XG4gICAgICAgICAgdGhpcy5wbGF5U2Z4KCd2aWN0b3J5Jyk7XG4gICAgICAgICAgdGhpcy50b3RhbFNjb3JlICs9IHNjb3JlO1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMudG90YWxTY29yZSk7XG4gICAgICAgICAgY29uc3QgcHJldlN0YXJzID0gdGhpcy5zYXZlRGF0YS5zdGFnZVN0YXJzW2xldmVsLmlkXSA/PyAwO1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEuc3RhZ2VTdGFyc1tsZXZlbC5pZF0gPSBNYXRoLm1heChwcmV2U3RhcnMsIHN0YXJzKTtcbiAgICAgICAgICBpZiAoaWR4ICsgMSA8IExFVkVMUy5sZW5ndGgpIHtcbiAgICAgICAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRTdGFnZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEudW5sb2NrZWRTdGFnZSwgaWR4ICsgMSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHNhdmVTdGF0ZSgnZ3JpZF9zeW1waG9ueV9zYXZlJywgdGhpcy5zYXZlRGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgICAgIHRoaXMuc2NyZWVuID0gaWR4ICsgMSA8IExFVkVMUy5sZW5ndGggPyAnc3RhZ2VfY2xlYXInIDogJ3ZpY3RvcnknO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucGxheVNmeCgnYWxlcnQnKTtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5odWQuc2hvd1Jlc3VsdCh0aGlzLnNpbSwgcGFzc2VkLCBzY29yZSwgc3RhcnMsIGlkeCArIDEgPCBMRVZFTFMubGVuZ3RoKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKHN0YWdlSWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBzdGFnZUlkeCkpO1xuICAgIHRoaXMuc2ltID0gdGhpcy5jcmVhdGVTaW1Gb3JTdGFnZSh0aGlzLnN0YWdlSW5kZXgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9ICdhYyc7XG4gICAgdGhpcy5yZW5kZXJlci5hY3RpdmVUb29sID0gJ2FjJztcbiAgICB0aGlzLmh1ZC5oaWRlTW9kYWxzKCk7XG4gICAgdGhpcy5odWQuc2V0U2NyZWVuKCdwbGF5aW5nJywgdGhpcy5zYXZlRGF0YS51bmxvY2tlZFN0YWdlLCB0aGlzLnNhdmVEYXRhLnN0YWdlU3RhcnMpO1xuXG4gICAgLy8gU3RhZ2UgMSBpbnRlcmFjdGl2ZSBvbmJvYXJkaW5nXG4gICAgaWYgKHRoaXMuc2ltLmxldmVsLnR1dG9yaWFsRW5hYmxlZCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy51cGRhdGVUdXRvcmlhbEhpZ2hsaWdodHMoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgIHRoaXMucmVuZGVyZXIuaGlnaGxpZ2h0Q2VsbHMgPSBbXTtcbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIHVuc2VlbiBlZHVjYXRpb25hbCBjb25jZXB0IHBvcC11cHMgZm9yIHRoaXMgc3RhZ2VcbiAgICBjb25zdCB1bnNlZW4gPSB0aGlzLnNpbS5sZXZlbC5pbnRyb0NvbmNlcHRJZHMuZmlsdGVyKFxuICAgICAgKGlkKSA9PiAhdGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoaWQpXG4gICAgKTtcbiAgICBpZiAodW5zZWVuLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRzLnB1c2goLi4udW5zZWVuKTtcbiAgICAgIHNhdmVTdGF0ZSgnZ3JpZF9zeW1waG9ueV9zYXZlJywgdGhpcy5zYXZlRGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgLy8gU2hvdyBvbmx5IHRoZSBmaXJzdCBjb25jZXB0IGltbWVkaWF0ZWx5IHNvIFN0YWdlIDEgZ2V0cyByaWdodCBpbnRvIGFjdGlvbiFcbiAgICAgIHRoaXMuaHVkLnF1ZXVlQ29uY2VwdHModGhpcy5zdGFnZUluZGV4ID09PSAwID8gW3Vuc2VlblswXV0gOiB1bnNlZW4pO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0Q3VycmVudFN0YWdlKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLnNpbS5yZXNldFN0YWdlKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5odWQuaGlkZU1vZGFscygpO1xuICAgIGlmICh0aGlzLnNpbS5sZXZlbC50dXRvcmlhbEVuYWJsZWQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMudXBkYXRlVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdFRvb2wodG9vbDogVG9vbElkKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbS5sZXZlbC51bmxvY2tlZFRvb2xzLmluY2x1ZGVzKHRvb2wpKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSB0b29sO1xuICAgIHRoaXMucmVuZGVyZXIuYWN0aXZlVG9vbCA9IHRvb2w7XG5cbiAgICAvLyBTaG93IGVkdWNhdGlvbmFsIHBvcC11cCB3aGVuIHBsYXllciBmaXJzdCBzZWxlY3RzIEJhdHRlcnkgb3IgTnVjbGVhciBpZiB1bnNlZW5cbiAgICBpZiAodG9vbCA9PT0gJ2JhdHRlcnknICYmICF0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5pbmNsdWRlcygnYmF0dGVyeV9zdG9yYWdlJykpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRzLnB1c2goJ2JhdHRlcnlfc3RvcmFnZScpO1xuICAgICAgdGhpcy5odWQucXVldWVDb25jZXB0cyhbJ2JhdHRlcnlfc3RvcmFnZSddKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVTaW0oZm9yY2VSdW5uaW5nPzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICBpZiAodGhpcy5zaW0uc3RhZ2VGaW5pc2hlZCkgcmV0dXJuO1xuICAgIHRoaXMuc2ltLnNpbVJ1bm5pbmcgPSBmb3JjZVJ1bm5pbmcgIT09IHVuZGVmaW5lZCA/IGZvcmNlUnVubmluZyA6ICF0aGlzLnNpbS5zaW1SdW5uaW5nO1xuICAgIHRoaXMucGxheVNmeCh0aGlzLnNpbS5zaW1SdW5uaW5nID8gJ3NlYXNvbicgOiAnY2xpY2snKTtcbiAgICBpZiAodGhpcy5zaW0uc2ltUnVubmluZyAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgIHRoaXMucmVuZGVyZXIuaGlnaGxpZ2h0Q2VsbHMgPSBbXTtcbiAgICB9XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlU3BlZWQoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuc2ltLnNpbVNwZWVkID0gdGhpcy5zaW0uc2ltU3BlZWQgPT09IDEgPyAyIDogMTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVHV0b3JpYWxIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA8IDAgfHwgdGhpcy50dXRvcmlhbFN0ZXAgPj0gU1RBR0UxX1RVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy5yZW5kZXJlci5oaWdobGlnaHRDZWxscyA9IFtdO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gU1RBR0UxX1RVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICB0aGlzLnJlbmRlcmVyLmhpZ2hsaWdodENlbGxzID0gc3RlcC5oaWdobGlnaHRDZWxscyA/PyBbXTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tUdXRvcmlhbFByb2dyZXNzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA8IDApIHJldHVybjtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgLy8gQ2hlY2sgaWYgU29sYXJhIENpdHkgYXQgKDcsIDYpIGlzIG5vdyBwb3dlcmVkIVxuICAgICAgY29uc3Qgc29sYXJhID0gdGhpcy5zaW0uZ3JpZFs2XT8uWzddO1xuICAgICAgaWYgKHNvbGFyYSAmJiBzb2xhcmEucG93ZXJlZCkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICAgIHRoaXMudXBkYXRlVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgICAgIHRoaXMucGxheVNmeCgnc2Vhc29uJyk7XG4gICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnU29sYXJhIENpdHkgaXMgbGl0ISBOb3cgYWRkIGEgQmF0dGVyeSBmb3IgY2xvdWR5IGhvdXJzLicpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgIC8vIENoZWNrIGlmIGFueSBiYXR0ZXJ5IGV4aXN0cyBvbiB0aGUgZ3JpZCBjb25uZWN0ZWQgdG8gU29sYXJhIENpdHlcbiAgICAgIGNvbnN0IHNvbGFyYSA9IHRoaXMuc2ltLmdyaWRbNl0/Lls3XTtcbiAgICAgIGxldCBoYXNDb25uZWN0ZWRCYXQgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3Qgcm93IG9mIHRoaXMuc2ltLmdyaWQpIHtcbiAgICAgICAgZm9yIChjb25zdCBjZWxsIG9mIHJvdykge1xuICAgICAgICAgIGlmIChjZWxsLm5vZGUgPT09ICdiYXR0ZXJ5JyAmJiBzb2xhcmEgJiYgY2VsbC5jb21wb25lbnRJZCA9PT0gc29sYXJhLmNvbXBvbmVudElkKSB7XG4gICAgICAgICAgICBoYXNDb25uZWN0ZWRCYXQgPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGhhc0Nvbm5lY3RlZEJhdCkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICAgIHRoaXMudXBkYXRlVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgICAgIHRoaXMucGxheVNmeCgnc2Vhc29uJyk7XG4gICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnQmF0dGVyeSBjb25uZWN0ZWQhIFByZXNzIFJ1biBTZWFzb24gdG8gdGVzdCB5b3VyIGdyaWQuJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVRvb2xBdChjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIHRvb2w6IFRvb2xJZCwgc2lsZW50RmFpbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgcmVzID0gdGhpcy5zaW0uYXBwbHlUb29sKGNvbCwgcm93LCB0b29sKTtcbiAgICBpZiAocmVzLm9rICYmIHJlcy5jaGFuZ2VkKSB7XG4gICAgICBpZiAodG9vbCA9PT0gJ2RlbW9saXNoJykgdGhpcy5wbGF5U2Z4KCdyZW1vdmUnKTtcbiAgICAgIGVsc2UgaWYgKHRvb2wgPT09ICdhYycgfHwgdG9vbCA9PT0gJ2h2ZGMnKSB0aGlzLnBsYXlTZngoJ3dpcmUnKTtcbiAgICAgIGVsc2UgdGhpcy5wbGF5U2Z4KCdidWlsZCcpO1xuICAgICAgdGhpcy5jdXJzb3JDZWxsID0geyBjb2wsIHJvdyB9O1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgICB0aGlzLmNoZWNrVHV0b3JpYWxQcm9ncmVzcygpO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9IGVsc2UgaWYgKCFzaWxlbnRGYWlsICYmIHJlcy5yZWFzb24pIHtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChyZXMucmVhc29uLCAxLjgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5yZW5kZXJlci5yZXNpemUoKSk7XG5cbiAgICAvLyBQcmV2ZW50IGNvbnRleHQgbWVudSBvbiBjYW52YXMgc28gcmlnaHQtY2xpY2sgY2FuIGRlbW9saXNoIGNsZWFubHlcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdjb250ZXh0bWVudScsIChlKSA9PiBlLnByZXZlbnREZWZhdWx0KCkpO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5odWQubW9kYWxPcGVuKSByZXR1cm47XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5yZW5kZXJlci5zY3JlZW5Ub0NlbGwoZS5jbGllbnRYLCBlLmNsaWVudFksIHRoaXMuc2ltLmxldmVsLmNvbHMsIHRoaXMuc2ltLmxldmVsLnJvd3MpO1xuICAgICAgaWYgKCFjZWxsKSByZXR1cm47XG5cbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdUb29sID0gZS5idXR0b24gPT09IDIgPyAnZGVtb2xpc2gnIDogdGhpcy5hY3RpdmVUb29sO1xuICAgICAgdGhpcy5sYXN0RHJhZ0tleSA9IGAke2NlbGwuY29sfSwke2NlbGwucm93fWA7XG4gICAgICB0aGlzLmFwcGx5VG9vbEF0KGNlbGwuY29sLCBjZWxsLnJvdywgdGhpcy5kcmFnVG9vbCwgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLnJlbmRlcmVyLnNjcmVlblRvQ2VsbChlLmNsaWVudFgsIGUuY2xpZW50WSwgdGhpcy5zaW0ubGV2ZWwuY29scywgdGhpcy5zaW0ubGV2ZWwucm93cyk7XG4gICAgICB0aGlzLnJlbmRlcmVyLmhvdmVyZWRDZWxsID0gY2VsbDtcblxuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZyAmJiBjZWxsICYmICF0aGlzLmh1ZC5tb2RhbE9wZW4pIHtcbiAgICAgICAgY29uc3Qga2V5ID0gYCR7Y2VsbC5jb2x9LCR7Y2VsbC5yb3d9YDtcbiAgICAgICAgaWYgKGtleSAhPT0gdGhpcy5sYXN0RHJhZ0tleSkge1xuICAgICAgICAgIHRoaXMubGFzdERyYWdLZXkgPSBrZXk7XG4gICAgICAgICAgLy8gQ29udGludW91cyBkcmFnIGFwcGxpZXMgd2lyZXMgb3IgZGVtb2xpc2ggc21vb3RobHlcbiAgICAgICAgICBpZiAodGhpcy5kcmFnVG9vbCA9PT0gJ2FjJyB8fCB0aGlzLmRyYWdUb29sID09PSAnaHZkYycgfHwgdGhpcy5kcmFnVG9vbCA9PT0gJ2RlbW9saXNoJykge1xuICAgICAgICAgICAgdGhpcy5hcHBseVRvb2xBdChjZWxsLmNvbCwgY2VsbC5yb3csIHRoaXMuZHJhZ1Rvb2wsIHRydWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5sYXN0RHJhZ0tleSA9ICcnO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUodGhpcy5zdGFnZUluZGV4KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmh1ZC5tb2RhbE9wZW4pIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyB8fCBlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIHRoaXMuaHVkLmhpZGVNb2RhbHMoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChUT09MX0hPVEtFWVNbZS5rZXldKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0VG9vbChUT09MX0hPVEtFWVNbZS5rZXldKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudG9nZ2xlU2ltKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykge1xuICAgICAgICB0aGlzLnJlc2V0Q3VycmVudFN0YWdlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaHVkLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGNvbnN0IGdwID0gcGFkcz8uWzBdO1xuICAgIGlmICghZ3ApIHJldHVybjtcblxuICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYXhYID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGF4WSA9IGdwLmF4ZXNbMV0gPz8gMDtcbiAgICBsZXQgZGMgPSAwO1xuICAgIGxldCBkciA9IDA7XG4gICAgaWYgKGF4WCA8IC0wLjQ1IHx8IGdwLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSBkYyA9IC0xO1xuICAgIGVsc2UgaWYgKGF4WCA+IDAuNDUgfHwgZ3AuYnV0dG9uc1sxNV0/LnByZXNzZWQpIGRjID0gMTtcbiAgICBpZiAoYXhZIDwgLTAuNDUgfHwgZ3AuYnV0dG9uc1sxMl0/LnByZXNzZWQpIGRyID0gLTE7XG4gICAgZWxzZSBpZiAoYXhZID4gMC40NSB8fCBncC5idXR0b25zWzEzXT8ucHJlc3NlZCkgZHIgPSAxO1xuXG4gICAgaWYgKGRjICE9PSAwIHx8IGRyICE9PSAwKSB7XG4gICAgICB0aGlzLmN1cnNvckNlbGwuY29sID0gTWF0aC5tYXgoMCwgTWF0aC5taW4odGhpcy5zaW0ubGV2ZWwuY29scyAtIDEsIHRoaXMuY3Vyc29yQ2VsbC5jb2wgKyBkYykpO1xuICAgICAgdGhpcy5jdXJzb3JDZWxsLnJvdyA9IE1hdGgubWF4KDAsIE1hdGgubWluKHRoaXMuc2ltLmxldmVsLnJvd3MgLSAxLCB0aGlzLmN1cnNvckNlbGwucm93ICsgZHIpKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuaG92ZXJlZENlbGwgPSB7IC4uLnRoaXMuY3Vyc29yQ2VsbCB9O1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjE2O1xuICAgIH0gZWxzZSBpZiAoZ3AuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5hcHBseVRvb2xBdCh0aGlzLmN1cnNvckNlbGwuY29sLCB0aGlzLmN1cnNvckNlbGwucm93LCB0aGlzLmFjdGl2ZVRvb2wsIGZhbHNlKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yMjtcbiAgICB9IGVsc2UgaWYgKGdwLmJ1dHRvbnNbMV0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuYXBwbHlUb29sQXQodGhpcy5jdXJzb3JDZWxsLmNvbCwgdGhpcy5jdXJzb3JDZWxsLnJvdywgJ2RlbW9saXNoJywgZmFsc2UpO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgIH0gZWxzZSBpZiAoZ3AuYnV0dG9uc1s5XT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy50b2dnbGVTaW0oKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIChub3cgLSB0aGlzLmxhc3RUaW1lKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RUaW1lID0gbm93O1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5wb2xsSGFyZHdhcmVHYW1lcGFkKGR0KTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmh1ZC5tb2RhbE9wZW4pIHtcbiAgICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnNpbSwgZHQpO1xuICAgICAgdGhpcy5odWQudXBkYXRlKFxuICAgICAgICB0aGlzLnNpbSxcbiAgICAgICAgdGhpcy5hY3RpdmVUb29sLFxuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICAgIGR0XG4gICAgICApO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLnRvdGFsU2NvcmUsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBzdGFnZTogdGhpcy5zdGFnZUluZGV4ICsgMSxcbiAgICAgICAgc2Vhc29uOiB0aGlzLnNpbS5jdXJyZW50U2Vhc29uLFxuICAgICAgICB3ZWF0aGVyOiB0aGlzLnNpbS5jdXJyZW50V2VhdGhlcixcbiAgICAgICAgc2ltUnVubmluZzogdGhpcy5zaW0uc2ltUnVubmluZyxcbiAgICAgICAgYnVkZ2V0TTogdGhpcy5zaW0uYnVkZ2V0TSxcbiAgICAgICAgbGlnaHRzT25QY3Q6IHRoaXMuc2ltLm1ldHJpY3MubGlnaHRzT25QY3QsXG4gICAgICAgIGNhcmJvbkludGVuc2l0eTogdGhpcy5zaW0ubWV0cmljcy5jYXJib25JbnRlbnNpdHksXG4gICAgICAgIGhvdXNlaG9sZEJpbGw6IHRoaXMuc2ltLm1ldHJpY3MuaG91c2Vob2xkQmlsbCxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgcGxheWVyOiB7IHg6IHRoaXMuY3Vyc29yQ2VsbC5jb2wsIHk6IHRoaXMuY3Vyc29yQ2VsbC5yb3csIHRvb2w6IHRoaXMuYWN0aXZlVG9vbCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zaW0sIGR0KTtcbiAgICAgICAgdGhpcy5odWQudXBkYXRlKHRoaXMuc2ltLCB0aGlzLmFjdGl2ZVRvb2wsIHRoaXMudHV0b3JpYWxTdGVwLCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSwgZHQpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5sYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0U3RhZ2U6IChpZHg6IG51bWJlcikgPT4gdGhpcy5zdGFydEdhbWUoaWR4KSxcbiAgICAgIHRvZ2dsZVNpbTogKHJ1bm5pbmc/OiBib29sZWFuKSA9PiB0aGlzLnRvZ2dsZVNpbShydW5uaW5nKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHMgPSB3aW5kb3cuZ2FtZS5zdGF0ZTtcbiAgICBzLnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHMuc2NvcmUgPSB0aGlzLnRvdGFsU2NvcmU7XG4gICAgcy5zdGFnZSA9IHRoaXMuc3RhZ2VJbmRleCArIDE7XG4gICAgcy5zZWFzb24gPSB0aGlzLnNpbS5jdXJyZW50U2Vhc29uO1xuICAgIHMud2VhdGhlciA9IHRoaXMuc2ltLmN1cnJlbnRXZWF0aGVyO1xuICAgIHMuc2ltUnVubmluZyA9IHRoaXMuc2ltLnNpbVJ1bm5pbmc7XG4gICAgcy5idWRnZXRNID0gdGhpcy5zaW0uYnVkZ2V0TTtcbiAgICBzLmxpZ2h0c09uUGN0ID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5tZXRyaWNzLmxpZ2h0c09uUGN0ICogMTApIC8gMTA7XG4gICAgcy5jYXJib25JbnRlbnNpdHkgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLm1ldHJpY3MuY2FyYm9uSW50ZW5zaXR5KTtcbiAgICBzLmhvdXNlaG9sZEJpbGwgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLm1ldHJpY3MuaG91c2Vob2xkQmlsbCk7XG4gICAgcy50dXRvcmlhbFN0ZXAgPSB0aGlzLnR1dG9yaWFsU3RlcDtcbiAgICBzLnBsYXllciA9IHsgeDogdGhpcy5jdXJzb3JDZWxsLmNvbCwgeTogdGhpcy5jdXJzb3JDZWxsLnJvdywgdG9vbDogdGhpcy5hY3RpdmVUb29sIH07XG4gIH1cbn1cblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBHcmlkU3ltcGhvbnlBcHAoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcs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
