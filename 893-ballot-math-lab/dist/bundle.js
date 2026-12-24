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

  // src/render/LabCanvas.ts
  var CANDIDATES = ["A", "B", "C", "D"];
  var LabCanvas = class {
    canvas;
    ctx;
    width = 800;
    height = 560;
    dpr = 1;
    scenario;
    voters = [];
    voterVisuals = /* @__PURE__ */ new Map();
    hoveredVoterId = null;
    pointerX = 0;
    pointerY = 0;
    // Displayed bar values (smoothly animated)
    displayCounts = { A: 0, B: 0, C: 0, D: 0 };
    targetCounts = { A: 0, B: 0, C: 0, D: 0 };
    maxCount = 100;
    eliminatedSet = /* @__PURE__ */ new Set();
    winnerId = null;
    activeAlgo = "fptp";
    // Balance scale fulcrum physics (-1 = heavy polarization, +1 = high consensus)
    fulcrumTilt = 0;
    fulcrumVel = 0;
    targetTilt = 0;
    displayedRegret = 0;
    displayedConsensus = 50;
    // Animation timeline state
    activeResult = null;
    animStage = 0;
    animTimer = 0;
    isAnimating = false;
    completedCallbackFired = false;
    time = 0;
    // Visual effects
    arcs = [];
    sparkles = [];
    assemblyRingAlpha = 0;
    targetAssemblyRingAlpha = 0;
    assemblyMemberIds = [];
    assemblyChoices = {};
    statusText = 'Tap "Run Tally" to test this voting rule on 100 voters';
    callbacks;
    barRects = {};
    fieldRect = { x: 24, y: 100, w: 750, h: 260 };
    constructor(canvas, scenario, voters, callbacks) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = ctx;
      this.scenario = scenario;
      this.callbacks = callbacks;
      this.resize();
      this.setElectorate(scenario, voters);
      this.bindPointerEvents();
      if (typeof ResizeObserver !== "undefined" && this.canvas.parentElement) {
        const ro = new ResizeObserver(() => this.resize());
        ro.observe(this.canvas.parentElement);
      }
    }
    bindPointerEvents() {
      const updateHover = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointerX = clientX - rect.left;
        this.pointerY = clientY - rect.top;
        let closestId = null;
        let bestDistSq = 22 * 22;
        for (const vv of this.voterVisuals.values()) {
          const dx = vv.x - this.pointerX;
          const dy = vv.y - this.pointerY;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestDistSq) {
            bestDistSq = d2;
            closestId = vv.id;
          }
        }
        this.hoveredVoterId = closestId;
      };
      this.canvas.addEventListener("pointermove", (e) => {
        updateHover(e.clientX, e.clientY);
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        updateHover(e.clientX, e.clientY);
        if (this.hoveredVoterId !== null) {
          this.callbacks.onSound("click");
        }
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoveredVoterId = null;
      });
    }
    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.round(rect.width);
      this.height = Math.round(rect.height);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.computeLayout();
      this.repositionVoters(true);
    }
    computeLayout() {
      const padX = Math.max(14, Math.min(26, this.width * 0.03));
      const compact = this.height < 420;
      const topZoneH = compact ? 64 : 84;
      const barZoneH = compact ? 116 : Math.min(168, Math.max(132, this.height * 0.28));
      this.fieldRect = {
        x: padX,
        y: topZoneH + 6,
        w: this.width - padX * 2,
        h: Math.max(100, this.height - topZoneH - barZoneH - 22)
      };
      const barTop = this.fieldRect.y + this.fieldRect.h + 12;
      const barGap = Math.max(8, Math.min(18, this.width * 0.02));
      const totalW = this.width - padX * 2;
      const barW = (totalW - barGap * 3) / 4;
      const barH = Math.max(84, this.height - barTop - 10);
      CANDIDATES.forEach((id, idx) => {
        const x = padX + idx * (barW + barGap);
        this.barRects[id] = {
          id,
          x,
          y: barTop,
          w: barW,
          h: barH,
          cx: x + barW / 2,
          topY: barTop
        };
      });
    }
    candidateById(id) {
      return this.scenario.candidates.find((c) => c.id === id) || this.scenario.candidates[0];
    }
    setElectorate(scenario, voters) {
      this.scenario = scenario;
      this.voters = voters;
      this.activeResult = null;
      this.isAnimating = false;
      this.winnerId = null;
      this.eliminatedSet.clear();
      this.arcs = [];
      this.sparkles = [];
      this.targetAssemblyRingAlpha = 0;
      this.assemblyMemberIds = [];
      this.assemblyChoices = {};
      this.maxCount = voters.length;
      this.targetTilt = 0;
      this.displayedRegret = 0;
      this.displayedConsensus = 50;
      this.targetCounts = { A: 0, B: 0, C: 0, D: 0 };
      this.displayCounts = { A: 0, B: 0, C: 0, D: 0 };
      this.voterVisuals.clear();
      const baseRadius = Math.max(4.2, Math.min(7.5, Math.min(this.fieldRect.w, this.fieldRect.h) * 0.024));
      const padTop = 24;
      const usableH = Math.max(40, this.fieldRect.h - padTop - 8);
      for (const v of voters) {
        const fx = this.fieldRect.x + v.homeX * this.fieldRect.w;
        const fy = this.fieldRect.y + padTop + v.homeY * usableH;
        const c = this.candidateById(v.ranking[0]);
        this.voterVisuals.set(v.id, {
          id: v.id,
          x: fx,
          y: fy,
          targetX: fx,
          targetY: fy,
          color: c.color,
          radius: baseRadius,
          targetRadius: baseRadius,
          alpha: 0.94,
          targetAlpha: 0.94,
          inAssembly: false,
          pulsePhase: v.id * 0.618 % (Math.PI * 2)
        });
      }
      this.statusText = '100 voters ready \u2022 Tap "Run Pick One" to see the ballot math!';
      this.callbacks.onStatusBanner(this.statusText);
    }
    repositionVoters(snap) {
      const baseRadius = Math.max(4.2, Math.min(7.5, Math.min(this.fieldRect.w, this.fieldRect.h) * 0.024));
      const padTop = 24;
      const usableH = Math.max(40, this.fieldRect.h - padTop - 8);
      const cx = this.fieldRect.x + this.fieldRect.w * 0.5;
      const cy = this.fieldRect.y + padTop + usableH * 0.5;
      const ringR = Math.min(this.fieldRect.w * 0.24, usableH * 0.4);
      for (const v of this.voters) {
        const vv = this.voterVisuals.get(v.id);
        if (!vv) continue;
        if (vv.inAssembly && this.assemblyMemberIds.length > 0) {
          const idx = this.assemblyMemberIds.indexOf(v.id);
          const angle = idx / this.assemblyMemberIds.length * Math.PI * 2 - Math.PI / 2;
          vv.targetX = cx + Math.cos(angle) * ringR;
          vv.targetY = cy + Math.sin(angle) * ringR;
          vv.targetRadius = baseRadius * 1.45;
        } else {
          vv.targetX = this.fieldRect.x + v.homeX * this.fieldRect.w;
          vv.targetY = this.fieldRect.y + padTop + v.homeY * usableH;
          vv.targetRadius = baseRadius;
        }
        if (snap) {
          vv.x = vv.targetX;
          vv.y = vv.targetY;
          vv.radius = vv.targetRadius;
        }
      }
    }
    previewAlgorithm(algo) {
      this.activeAlgo = algo;
      if (!this.isAnimating) {
        this.targetAssemblyRingAlpha = algo === "assembly" && this.assemblyMemberIds.length > 0 ? 1 : 0;
      }
    }
    startAlgorithmAnimation(result) {
      this.activeAlgo = result.algorithm;
      this.activeResult = result;
      this.isAnimating = true;
      this.completedCallbackFired = false;
      this.animStage = 0;
      this.animTimer = 0;
      this.winnerId = null;
      this.eliminatedSet.clear();
      this.arcs = [];
      this.sparkles = [];
      this.maxCount = result.maxCount;
      this.targetCounts = { A: 0, B: 0, C: 0, D: 0 };
      this.targetAssemblyRingAlpha = 0;
      this.assemblyMemberIds = [];
      this.assemblyChoices = {};
      for (const v of this.voters) {
        const vv = this.voterVisuals.get(v.id);
        if (!vv) continue;
        vv.inAssembly = false;
        vv.targetAlpha = 0.94;
        vv.color = this.candidateById(v.ranking[0]).color;
      }
      this.repositionVoters(false);
      this.enterStage(0);
    }
    /** Fast-forward any running animation (used by deterministic sim or skip) */
    finishAnimationNow() {
      if (!this.activeResult || !this.isAnimating) return;
      const res = this.activeResult;
      this.targetCounts = { ...res.finalCounts };
      this.displayCounts = { ...res.finalCounts };
      this.winnerId = res.winnerId;
      if (res.algorithm === "rcv" && res.rcvRounds) {
        this.eliminatedSet.clear();
        for (const r of res.rcvRounds) {
          if (r.eliminated) this.eliminatedSet.add(r.eliminated);
        }
        const lastRound = res.rcvRounds[res.rcvRounds.length - 1];
        for (const v of this.voters) {
          const vv = this.voterVisuals.get(v.id);
          if (!vv) continue;
          const activePick = v.ranking.find((c) => lastRound.activeCandidates.includes(c)) || v.ranking[0];
          vv.color = this.candidateById(activePick).color;
        }
      } else if (res.algorithm === "assembly" && res.assemblyMemberIds && res.assemblyPhases) {
        this.assemblyMemberIds = [...res.assemblyMemberIds];
        const lastPhase = res.assemblyPhases[res.assemblyPhases.length - 1];
        this.assemblyChoices = { ...lastPhase.memberChoices };
        this.targetAssemblyRingAlpha = 1;
        this.assemblyRingAlpha = 1;
        for (const v of this.voters) {
          const vv = this.voterVisuals.get(v.id);
          if (!vv) continue;
          vv.inAssembly = this.assemblyMemberIds.includes(v.id);
          vv.targetAlpha = vv.inAssembly ? 1 : 0.22;
          vv.alpha = vv.targetAlpha;
          if (vv.inAssembly && this.assemblyChoices[v.id]) {
            vv.color = this.candidateById(this.assemblyChoices[v.id]).color;
          }
        }
        this.repositionVoters(true);
      }
      this.applyFulcrumResult(res);
      this.isAnimating = false;
      this.arcs = [];
      this.fireCompletion(res);
    }
    enterStage(stage) {
      const res = this.activeResult;
      if (!res) return;
      this.animStage = stage;
      this.animTimer = 0;
      if (res.algorithm === "fptp") {
        if (stage === 0) {
          this.statusText = "First-Past-The-Post: Each voter casts 1 single ballot...";
          this.callbacks.onStatusBanner(this.statusText);
          this.callbacks.onSound("whoosh");
          this.spawnVoterToBarArcs((v) => [v.ranking[0]], 0.9);
          this.targetCounts = { ...res.finalCounts };
        } else {
          this.completeWithWinner(res);
        }
        return;
      }
      if (res.algorithm === "approval") {
        if (stage === 0) {
          this.statusText = "Approval Voting: Voters check EVERY option they find acceptable!";
          this.callbacks.onStatusBanner(this.statusText);
          this.callbacks.onSound("whoosh");
          this.spawnVoterToBarArcs((v) => v.approvals, 1.15);
          this.targetCounts = { ...res.finalCounts };
        } else {
          this.completeWithWinner(res);
        }
        return;
      }
      if (res.algorithm === "rcv" && res.rcvRounds) {
        const roundIdx = Math.floor(stage / 2);
        const isTransferSubstage = stage % 2 === 1;
        const round = res.rcvRounds[roundIdx];
        if (!round) {
          this.completeWithWinner(res);
          return;
        }
        if (!isTransferSubstage) {
          this.targetCounts = { ...round.counts };
          if (round.majorityReached) {
            const wName = this.candidateById(round.leader).shortName;
            this.statusText = `Round ${round.roundNumber}: ${wName} crosses 50% majority!`;
            this.callbacks.onStatusBanner(this.statusText);
            this.completeWithWinner(res);
          } else {
            this.statusText = `Round ${round.roundNumber}: Nobody reached 50% yet. Lowest option is eliminated...`;
            this.callbacks.onStatusBanner(this.statusText);
            if (roundIdx === 0) {
              this.callbacks.onSound("whoosh");
              this.spawnVoterToBarArcs((v) => [v.ranking[0]], 0.75);
            }
          }
        } else if (round.eliminated) {
          const elimSpec = this.candidateById(round.eliminated);
          this.eliminatedSet.add(round.eliminated);
          this.statusText = `${elimSpec.shortName} eliminated \u2192 ${round.transfers.length} ballots cascade to 2nd choices!`;
          this.callbacks.onStatusBanner(this.statusText);
          this.callbacks.onSound("eliminate");
          this.callbacks.onSound("whoosh");
          const fromRect = this.barRects[round.eliminated];
          round.transfers.forEach((tr, i) => {
            const toRect = this.barRects[tr.to];
            const toSpec = this.candidateById(tr.to);
            const midX = (fromRect.cx + toRect.cx) * 0.5;
            const arcLift = Math.min(115, 48 + Math.abs(toRect.cx - fromRect.cx) * 0.25);
            this.arcs.push({
              x0: fromRect.cx + (Math.random() - 0.5) * fromRect.w * 0.35,
              y0: fromRect.y + 18,
              cx: midX,
              cy: Math.min(fromRect.y, toRect.y) - arcLift,
              x1: toRect.cx + (Math.random() - 0.5) * toRect.w * 0.35,
              y1: toRect.y + 18,
              color: toSpec.color,
              progress: 0,
              speed: 1.35 + Math.random() * 0.35,
              delay: i / Math.max(1, round.transfers.length) * 0.32,
              width: 3.2
            });
            const vv = this.voterVisuals.get(tr.voterId);
            if (vv) {
              vv.color = toSpec.color;
            }
          });
        }
        return;
      }
      if (res.algorithm === "assembly" && res.assemblyPhases && res.assemblyMemberIds) {
        const phase = res.assemblyPhases[stage];
        if (!phase) {
          this.completeWithWinner(res);
          return;
        }
        this.assemblyMemberIds = [...res.assemblyMemberIds];
        this.assemblyChoices = { ...phase.memberChoices };
        this.targetAssemblyRingAlpha = 1;
        this.targetCounts = { ...phase.counts };
        this.statusText = `${phase.title}: ${phase.description}`;
        this.callbacks.onStatusBanner(this.statusText);
        if (stage === 0) {
          this.callbacks.onSound("assembly");
        } else {
          this.callbacks.onSound("whoosh");
        }
        for (const v of this.voters) {
          const vv = this.voterVisuals.get(v.id);
          if (!vv) continue;
          vv.inAssembly = this.assemblyMemberIds.includes(v.id);
          vv.targetAlpha = vv.inAssembly ? 1 : 0.22;
          if (vv.inAssembly && this.assemblyChoices[v.id]) {
            vv.color = this.candidateById(this.assemblyChoices[v.id]).color;
          }
        }
        this.repositionVoters(false);
      }
    }
    spawnVoterToBarArcs(picksForVoter, durationScale) {
      this.arcs = [];
      const step = this.voters.length > 60 ? 2 : 1;
      for (let i = 0; i < this.voters.length; i += step) {
        const v = this.voters[i];
        const vv = this.voterVisuals.get(v.id);
        if (!vv) continue;
        const picks = picksForVoter(v);
        for (const candId of picks) {
          const br = this.barRects[candId];
          const spec = this.candidateById(candId);
          this.arcs.push({
            x0: vv.x,
            y0: vv.y,
            cx: (vv.x + br.cx) * 0.5,
            cy: Math.min(vv.y, br.y) - 24,
            x1: br.cx + (Math.random() - 0.5) * br.w * 0.4,
            y1: br.y + 14,
            color: spec.color,
            progress: 0,
            speed: (1.45 + Math.random() * 0.4) / durationScale,
            delay: Math.random() * 0.35,
            width: picks.length > 1 ? 1.8 : 2.3
          });
        }
      }
    }
    completeWithWinner(res) {
      this.winnerId = res.winnerId;
      this.targetCounts = { ...res.finalCounts };
      this.isAnimating = false;
      this.applyFulcrumResult(res);
      const wSpec = this.candidateById(res.winnerId);
      this.statusText = `Winner: ${wSpec.icon} ${wSpec.name} (${res.winningMetricPct}%) \u2014 ${res.takeaway}`;
      this.callbacks.onStatusBanner(this.statusText);
      if (res.consensusScore >= 68) {
        this.callbacks.onSound("consensus");
        this.spawnSparkles(this.barRects[res.winnerId], wSpec.color, 26);
      } else {
        this.callbacks.onSound("winner");
        this.spawnSparkles(this.barRects[res.winnerId], wSpec.color, 12);
      }
      this.fireCompletion(res);
    }
    applyFulcrumResult(res) {
      this.displayedRegret = res.voterRegret;
      this.displayedConsensus = res.consensusScore;
      const balance = (res.consensusScore - res.polarizationScore) / 100;
      this.targetTilt = Math.max(-1, Math.min(1, balance * 1.15));
    }
    spawnSparkles(bar, color, count) {
      const palette = [color, "#E6A832", "#43BC93", "#57A8E8", "#9A84E8"];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 70 + Math.random() * 140;
        this.sparkles.push({
          x: bar.cx + (Math.random() - 0.5) * bar.w * 0.6,
          y: bar.y + 12,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 3.5 + Math.random() * 4,
          color: palette[i % palette.length],
          life: 0,
          maxLife: 0.9 + Math.random() * 0.6,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 6
        });
      }
    }
    fireCompletion(res) {
      if (!this.completedCallbackFired) {
        this.completedCallbackFired = true;
        this.callbacks.onAnimationComplete(res);
      }
    }
    update(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      for (const id of CANDIDATES) {
        const diff = this.targetCounts[id] - this.displayCounts[id];
        this.displayCounts[id] += diff * Math.min(1, clampedDt * 8.5);
      }
      const springK = 26;
      const damping = 6.2;
      const acc = (this.targetTilt - this.fulcrumTilt) * springK - this.fulcrumVel * damping;
      this.fulcrumVel += acc * clampedDt;
      this.fulcrumTilt += this.fulcrumVel * clampedDt;
      this.assemblyRingAlpha += (this.targetAssemblyRingAlpha - this.assemblyRingAlpha) * Math.min(1, clampedDt * 6);
      const lerp = Math.min(1, clampedDt * 7);
      for (const vv of this.voterVisuals.values()) {
        vv.x += (vv.targetX - vv.x) * lerp;
        vv.y += (vv.targetY - vv.y) * lerp;
        vv.radius += (vv.targetRadius - vv.radius) * lerp;
        vv.alpha += (vv.targetAlpha - vv.alpha) * lerp;
      }
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        const a = this.arcs[i];
        if (a.delay > 0) {
          a.delay -= clampedDt;
          continue;
        }
        a.progress += a.speed * clampedDt;
        if (a.progress >= 1.25) {
          this.arcs.splice(i, 1);
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += clampedDt;
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.vy += 220 * clampedDt;
        s.rot += s.vrot * clampedDt;
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
      if (this.isAnimating && this.activeResult) {
        this.animTimer += clampedDt;
        const stageDuration = this.getStageDuration(this.activeResult, this.animStage);
        if (this.animTimer >= stageDuration) {
          this.enterStage(this.animStage + 1);
        }
      }
    }
    getStageDuration(res, stage) {
      if (res.algorithm === "fptp") return 1.15;
      if (res.algorithm === "approval") return 1.3;
      if (res.algorithm === "rcv") {
        return stage % 2 === 0 ? 1.15 : 1.25;
      }
      return 1.35;
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawPaperBackground(ctx);
      this.drawBalanceFulcrum(ctx);
      this.drawElectorateField(ctx);
      this.drawAssemblyRing(ctx);
      this.drawVoters(ctx);
      this.drawFlowArcs(ctx);
      this.drawTallyBars(ctx);
      this.drawSparkles(ctx);
      this.drawHoveredBallotTooltip(ctx);
      ctx.restore();
    }
    drawPaperBackground(ctx) {
      ctx.fillStyle = "#FBF8F3";
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.fillStyle = "rgba(130, 118, 100, 0.14)";
      const spacing = 22;
      for (let x = 14; x < this.width; x += spacing) {
        for (let y = 14; y < this.height; y += spacing) {
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    drawBalanceFulcrum(ctx) {
      const compact = this.height < 420;
      const cx = this.width * 0.5;
      const baseY = compact ? 54 : 68;
      const beamHalf = Math.min(185, Math.max(108, this.width * 0.25));
      const plateW = beamHalf * 2 + 124;
      const plateH = compact ? 54 : 68;
      const plateX = Math.max(10, cx - plateW / 2);
      const plateY = 6;
      const clampedPlateW = Math.min(this.width - 20, plateW);
      this.roundRect(ctx, plateX, plateY, clampedPlateW, plateH, 14);
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.fill();
      ctx.strokeStyle = "#E6DFD3";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 16);
      ctx.lineTo(cx - 12, baseY + 2);
      ctx.lineTo(cx + 12, baseY + 2);
      ctx.closePath();
      ctx.fillStyle = "#D99B2B";
      ctx.fill();
      const angle = -this.fulcrumTilt * 0.14;
      const lx = cx - Math.cos(angle) * beamHalf;
      const ly = baseY - 16 - Math.sin(angle) * beamHalf;
      const rx = cx + Math.cos(angle) * beamHalf;
      const ry = baseY - 16 + Math.sin(angle) * beamHalf;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.strokeStyle = "#3B4252";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, baseY - 16, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFDF9";
      ctx.fill();
      ctx.strokeStyle = "#3B4252";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const leftHighlight = this.fulcrumTilt < -0.15;
      this.drawScalePan(
        ctx,
        lx,
        ly,
        "POLARIZATION",
        leftHighlight ? "#EC766B" : "#C9BBAE",
        leftHighlight ? "#8B2922" : "#6A6E78",
        compact
      );
      const rightHighlight = this.fulcrumTilt > 0.15;
      this.drawScalePan(
        ctx,
        rx,
        ry,
        "CONSENSUS",
        rightHighlight ? "#43BC93" : "#C9BBAE",
        rightHighlight ? "#145D45" : "#6A6E78",
        compact
      );
      ctx.font = `700 ${compact ? 10 : 11}px "SpaceMono", monospace`;
      ctx.fillStyle = "#6A6E78";
      ctx.textAlign = "center";
      ctx.fillText(
        this.winnerId ? `CONSENSUS ${this.displayedConsensus}% \u2022 REGRET ${this.displayedRegret}%` : "BALANCE SCALE FULCRUM",
        cx,
        plateY + 17
      );
    }
    drawScalePan(ctx, x, y, label, accent, textColor, compact) {
      const pw = compact ? 84 : 96;
      const ph = compact ? 20 : 22;
      this.roundRect(ctx, x - pw / 2, y - ph / 2, pw, ph, 11);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
      ctx.fillStyle = textColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x, y + 0.5);
      ctx.textBaseline = "alphabetic";
    }
    drawElectorateField(ctx) {
      const f = this.fieldRect;
      this.roundRect(ctx, f.x, f.y, f.w, f.h, 16);
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.fill();
      ctx.strokeStyle = "#E6DFD3";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (this.assemblyRingAlpha < 0.6) {
        ctx.save();
        ctx.globalAlpha = 1 - this.assemblyRingAlpha;
        ctx.font = '600 11px "VarelaRound", sans-serif';
        ctx.fillStyle = "#6A7180";
        ctx.textAlign = "left";
        ctx.fillText(
          `100 Voters \u2022 ${this.scenario.townName} (hover or tap any dot to inspect ballot)`,
          f.x + 14,
          f.y + 18
        );
        ctx.restore();
      }
    }
    drawAssemblyRing(ctx) {
      if (this.assemblyRingAlpha <= 0.02) return;
      const padTop = 24;
      const usableH = Math.max(40, this.fieldRect.h - padTop - 8);
      const cx = this.fieldRect.x + this.fieldRect.w * 0.5;
      const cy = this.fieldRect.y + padTop + usableH * 0.5;
      const ringR = Math.min(this.fieldRect.w * 0.24, usableH * 0.4);
      ctx.save();
      ctx.globalAlpha = this.assemblyRingAlpha;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR + 14, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(254, 246, 226, 0.75)";
      ctx.fill();
      ctx.strokeStyle = "#E6A832";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (this.assemblyMemberIds.length > 1) {
        ctx.strokeStyle = "rgba(230, 168, 50, 0.25)";
        ctx.lineWidth = 1.25;
        for (let i = 0; i < this.assemblyMemberIds.length; i++) {
          const a = this.voterVisuals.get(this.assemblyMemberIds[i]);
          const b = this.voterVisuals.get(
            this.assemblyMemberIds[(i + 4) % this.assemblyMemberIds.length]
          );
          if (a && b) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.quadraticCurveTo(cx, cy, b.x, b.y);
            ctx.stroke();
          }
        }
      }
      const smallRing = ringR < 46;
      ctx.font = `700 ${smallRing ? 9 : 12}px "Spectral", serif`;
      ctx.fillStyle = "#7A510A";
      ctx.textAlign = "center";
      ctx.fillText("CITIZEN", cx, cy - (smallRing ? 2 : 4));
      ctx.fillText("ASSEMBLY", cx, cy + (smallRing ? 8 : 11));
      if (!smallRing) {
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.fillStyle = "#9A6D1B";
        ctx.fillText("15 RANDOM CITIZENS", cx, cy + 25);
      }
      ctx.restore();
    }
    drawVoters(ctx) {
      for (const vv of this.voterVisuals.values()) {
        const breathe = Math.sin(this.time * 2.2 + vv.pulsePhase) * 0.45;
        const r = Math.max(3, vv.radius + breathe);
        const isHover = vv.id === this.hoveredVoterId;
        ctx.save();
        ctx.globalAlpha = vv.alpha;
        if (isHover || vv.inAssembly) {
          ctx.beginPath();
          ctx.arc(vv.x, vv.y, r + 3.5, 0, Math.PI * 2);
          ctx.fillStyle = isHover ? "rgba(43, 48, 58, 0.22)" : "rgba(230, 168, 50, 0.28)";
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(vv.x, vv.y, r, 0, Math.PI * 2);
        ctx.fillStyle = vv.color;
        ctx.fill();
        ctx.strokeStyle = isHover ? "#2B303A" : "#FFFFFF";
        ctx.lineWidth = isHover ? 2.2 : 1.4;
        ctx.stroke();
        ctx.restore();
      }
    }
    drawFlowArcs(ctx) {
      if (this.arcs.length === 0) return;
      ctx.save();
      for (const a of this.arcs) {
        if (a.delay > 0) continue;
        const tEnd = Math.min(1, a.progress);
        const tStart = Math.max(0, a.progress - 0.45);
        if (tEnd <= tStart) continue;
        const fade = a.progress > 1 ? Math.max(0, 1 - (a.progress - 1) * 4) : 0.85;
        ctx.strokeStyle = a.color;
        ctx.globalAlpha = fade;
        ctx.lineWidth = a.width;
        ctx.lineCap = "round";
        ctx.beginPath();
        const steps = 12;
        for (let s = 0; s <= steps; s++) {
          const t = tStart + (tEnd - tStart) * s / steps;
          const inv = 1 - t;
          const px = inv * inv * a.x0 + 2 * inv * t * a.cx + t * t * a.x1;
          const py = inv * inv * a.y0 + 2 * inv * t * a.cy + t * t * a.y1;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        if (a.progress <= 1) {
          const inv = 1 - tEnd;
          const hx = inv * inv * a.x0 + 2 * inv * tEnd * a.cx + tEnd * tEnd * a.x1;
          const hy = inv * inv * a.y0 + 2 * inv * tEnd * a.cy + tEnd * tEnd * a.y1;
          ctx.beginPath();
          ctx.arc(hx, hy, a.width * 1.15, 0, Math.PI * 2);
          ctx.fillStyle = a.color;
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawTallyBars(ctx) {
      const compact = this.height < 420;
      const showMajorityLine = this.activeAlgo === "fptp" || this.activeAlgo === "rcv";
      for (const id of CANDIDATES) {
        const br = this.barRects[id];
        const spec = this.candidateById(id);
        const val = this.displayCounts[id];
        const pct = Math.round(val / Math.max(1, this.maxCount) * 100);
        const fillRatio = Math.max(0, Math.min(1, val / Math.max(1, this.maxCount)));
        const isElim = this.eliminatedSet.has(id);
        const isWinner = this.winnerId === id;
        this.roundRect(ctx, br.x, br.y, br.w, br.h, 14);
        ctx.fillStyle = isElim ? "#F3EFEA" : "#FFFFFF";
        ctx.fill();
        ctx.strokeStyle = isWinner ? "#E6A832" : isElim ? "#D9D2C8" : "#E6DFD3";
        ctx.lineWidth = isWinner ? 3 : 1.5;
        ctx.stroke();
        const headerH = compact ? 24 : 28;
        const footerH = compact ? 26 : 32;
        const trackX = br.x + 10;
        const trackY = br.y + headerH;
        const trackW = br.w - 20;
        const trackH = Math.max(28, br.h - headerH - footerH);
        this.roundRect(ctx, trackX, trackY, trackW, trackH, 8);
        ctx.fillStyle = isElim ? "#EAE4DC" : spec.softColor;
        ctx.fill();
        const fillH = Math.max(0, fillRatio * trackH);
        if (fillH > 1) {
          this.roundRect(ctx, trackX, trackY + trackH - fillH, trackW, fillH, 8);
          ctx.fillStyle = isElim ? "#C9C2B8" : spec.color;
          ctx.fill();
        }
        if (showMajorityLine) {
          const majY = trackY + trackH * 0.5;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(trackX + 2, majY);
          ctx.lineTo(trackX + trackW - 2, majY);
          ctx.strokeStyle = "rgba(43, 48, 58, 0.35)";
          ctx.lineWidth = 1.25;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.restore();
        }
        ctx.font = `700 ${compact ? 11 : 13}px "SpaceMono", monospace`;
        ctx.fillStyle = isElim ? "#8B857C" : spec.darkColor;
        ctx.textAlign = "center";
        const countText = this.maxCount === 15 ? `${Math.round(val)}/15 (${pct}%)` : `${pct}%`;
        ctx.fillText(countText, br.cx, br.y + (compact ? 17 : 20));
        if (isWinner) {
          const badgeW = Math.min(br.w - 14, 86);
          this.roundRect(ctx, br.cx - badgeW / 2, trackY + 6, badgeW, 20, 10);
          ctx.fillStyle = "#E6A832";
          ctx.fill();
          ctx.font = '700 10px "SpaceMono", monospace';
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText("\u2605 WINNER", br.cx, trackY + 19);
        } else if (isElim) {
          const badgeW = Math.min(br.w - 14, 84);
          this.roundRect(ctx, br.cx - badgeW / 2, trackY + trackH * 0.5 - 10, badgeW, 20, 8);
          ctx.fillStyle = "rgba(43, 48, 58, 0.72)";
          ctx.fill();
          ctx.font = '700 9px "SpaceMono", monospace';
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText("ELIMINATED", br.cx, trackY + trackH * 0.5 + 3);
        }
        ctx.font = `700 ${compact ? 11 : 12}px "VarelaRound", sans-serif`;
        ctx.fillStyle = isElim ? "#8E8880" : "#2B303A";
        ctx.textAlign = "center";
        const label = `${spec.icon} ${spec.shortName}`;
        ctx.fillText(label, br.cx, br.y + br.h - (compact ? 9 : 11), br.w - 10);
      }
    }
    drawSparkles(ctx) {
      for (const s of this.sparkles) {
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.color;
        ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
        ctx.restore();
      }
    }
    drawHoveredBallotTooltip(ctx) {
      if (this.hoveredVoterId === null) return;
      const voter = this.voters.find((v) => v.id === this.hoveredVoterId);
      const vv = this.voterVisuals.get(this.hoveredVoterId);
      if (!voter || !vv) return;
      const cardW = 196;
      const cardH = 104;
      let tx = vv.x + 14;
      let ty = vv.y - cardH / 2;
      if (tx + cardW > this.width - 10) tx = vv.x - cardW - 14;
      if (ty < 10) ty = 10;
      if (ty + cardH > this.height - 10) ty = this.height - cardH - 10;
      ctx.save();
      this.roundRect(ctx, tx, ty, cardW, cardH, 12);
      ctx.fillStyle = "rgba(255, 253, 249, 0.97)";
      ctx.shadowColor = "rgba(43, 48, 58, 0.16)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 4;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#D9CFC0";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = '700 11px "SpaceMono", monospace';
      ctx.fillStyle = "#2B303A";
      ctx.textAlign = "left";
      ctx.fillText(`VOTER #${voter.id} BALLOT`, tx + 12, ty + 19);
      voter.ranking.forEach((cid, i) => {
        const spec = this.candidateById(cid);
        const y = ty + 37 + i * 16;
        const approved = voter.approvals.includes(cid);
        ctx.fillStyle = spec.color;
        ctx.beginPath();
        ctx.arc(tx + 17, y - 4, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '600 11px "VarelaRound", sans-serif';
        ctx.fillStyle = "#3B4252";
        ctx.fillText(
          `${i + 1}. ${spec.shortName}${approved ? " \u2713" : ""}`,
          tx + 27,
          y
        );
      });
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }
  };

  // src/simulation/electorate.ts
  function createRng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var CANDIDATES2 = ["A", "B", "C", "D"];
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }
  function generateElectorate(params) {
    const rng = createRng(params.seed);
    const split = clamp(params.spoilerSplit, 0, 100) / 100;
    const polar = clamp(params.polarization, 0, 100) / 100;
    const extremeCount = Math.round(28 + polar * 8);
    const remaining = 100 - extremeCount;
    const consensusShare = 0.66 - split * 0.38;
    const consensusCount = Math.max(14, Math.round(remaining * consensusShare));
    const rest = remaining - consensusCount;
    const quietCount = Math.floor(rest / 2);
    const familyCount = rest - quietCount;
    const clusters = [
      { type: "extreme", count: extremeCount, cx: 0.19, cy: 0.5 },
      { type: "consensus", count: consensusCount, cx: 0.45, cy: 0.48 },
      { type: "quiet", count: quietCount, cx: 0.71, cy: 0.31 },
      { type: "family", count: familyCount, cx: 0.72, cy: 0.7 }
    ];
    const voters = [];
    let id = 1;
    for (const c of clusters) {
      const cols = Math.max(3, Math.ceil(Math.sqrt(c.count * 1.25)));
      const rows = Math.ceil(c.count / cols);
      for (let i = 0; i < c.count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const jitterX = (rng() - 0.5) * 0.018;
        const jitterY = (rng() - 0.5) * 0.024;
        const spanX = c.type === "extreme" ? 0.22 : 0.21;
        const spanY = c.type === "quiet" || c.type === "family" ? 0.27 : 0.56;
        const normCol = cols > 1 ? col / (cols - 1) - 0.5 : 0;
        const normRow = rows > 1 ? row / (rows - 1) - 0.5 : 0;
        const homeX = clamp(c.cx + normCol * spanX + jitterX, 0.06, 0.94);
        const homeY = clamp(c.cy + normRow * spanY + jitterY, 0.12, 0.88);
        const utilities = buildUtilities(c.type, polar, rng);
        const ranking = [...CANDIDATES2].sort(
          (x, y) => utilities[y] - utilities[x]
        );
        const approvals = CANDIDATES2.filter((cand) => utilities[cand] >= 55);
        if (approvals.length === 0) {
          approvals.push(ranking[0]);
        }
        voters.push({
          id: id++,
          cluster: c.type,
          homeX,
          homeY,
          utilities,
          ranking,
          approvals
        });
      }
    }
    return voters;
  }
  function buildUtilities(cluster, polar, rng) {
    const n = () => (rng() - 0.5) * 14;
    if (cluster === "extreme") {
      return {
        A: clamp(Math.round(92 + n() * 0.5), 78, 100),
        B: clamp(Math.round(56 - polar * 22 + n() * 1.4), 18, 74),
        C: clamp(Math.round(28 - polar * 14 + n()), 4, 48),
        D: clamp(Math.round(38 - polar * 12 + n()), 8, 56)
      };
    }
    if (cluster === "consensus") {
      return {
        A: clamp(Math.round(26 - polar * 18 + n()), 2, 46),
        B: clamp(Math.round(92 + n() * 0.5), 80, 100),
        C: clamp(Math.round(67 + n()), 48, 82),
        D: clamp(Math.round(68 + n()), 48, 82)
      };
    }
    if (cluster === "quiet") {
      return {
        A: clamp(Math.round(18 - polar * 14 + n()), 0, 36),
        B: clamp(Math.round(75 + n() * 0.7), 60, 86),
        C: clamp(Math.round(93 + n() * 0.4), 84, 100),
        D: clamp(Math.round(52 + n()), 32, 70)
      };
    }
    return {
      A: clamp(Math.round(24 - polar * 16 + n()), 2, 42),
      B: clamp(Math.round(76 + n() * 0.7), 61, 86),
      C: clamp(Math.round(54 + n()), 34, 72),
      D: clamp(Math.round(93 + n() * 0.4), 84, 100)
    };
  }

  // src/simulation/algorithms.ts
  var CANDIDATES3 = ["A", "B", "C", "D"];
  function emptyCounts() {
    return { A: 0, B: 0, C: 0, D: 0 };
  }
  function computeElectorateMetrics(voters, winnerId) {
    const n = voters.length || 1;
    let totalRegret = 0;
    let broadSupport = 0;
    let firstChoice = 0;
    let stronglyUnhappy = 0;
    for (const v of voters) {
      const bestUtil = v.utilities[v.ranking[0]];
      const winUtil = v.utilities[winnerId];
      totalRegret += Math.max(0, bestUtil - winUtil);
      if (v.ranking[0] === winnerId) firstChoice++;
      if (v.ranking[0] === winnerId || v.ranking[1] === winnerId || v.approvals.includes(winnerId)) {
        broadSupport++;
      }
      if (winUtil < 40) {
        stronglyUnhappy++;
      }
    }
    const voterRegret = Math.round(totalRegret / n);
    const broadSupportPct = Math.round(broadSupport / n * 100);
    const firstChoicePct = Math.round(firstChoice / n * 100);
    const polarizationScore = Math.round(stronglyUnhappy / n * 100);
    const consensusScore = Math.max(
      0,
      Math.min(100, Math.round(broadSupportPct * 0.65 + (100 - voterRegret) * 0.35))
    );
    return {
      voterRegret,
      broadSupportPct,
      firstChoicePct,
      polarizationScore,
      consensusScore
    };
  }
  function runFptp(voters) {
    const counts = emptyCounts();
    for (const v of voters) {
      counts[v.ranking[0]]++;
    }
    const winnerId = [...CANDIDATES3].sort((a, b) => counts[b] - counts[a])[0];
    const metrics = computeElectorateMetrics(voters, winnerId);
    const winningMetricPct = Math.round(counts[winnerId] / voters.length * 100);
    const takeaway = winningMetricPct < 50 ? `Won with only ${winningMetricPct}%! Over ${100 - winningMetricPct}% picked someone else, leaving ${metrics.polarizationScore}% strongly unhappy.` : `Won an outright ${winningMetricPct}% majority of 1st-choice votes.`;
    return {
      algorithm: "fptp",
      winnerId,
      finalCounts: counts,
      maxCount: voters.length,
      winningMetricPct,
      ...metrics,
      takeaway
    };
  }
  function runRcv(voters) {
    let active = [...CANDIDATES3];
    const rounds = [];
    let winnerId = "B";
    const currentChoice = /* @__PURE__ */ new Map();
    for (const v of voters) {
      currentChoice.set(v.id, v.ranking[0]);
    }
    for (let r = 1; r <= CANDIDATES3.length; r++) {
      const counts = emptyCounts();
      for (const v of voters) {
        const choice = currentChoice.get(v.id);
        counts[choice]++;
      }
      const sortedActive = [...active].sort((a, b) => counts[b] - counts[a]);
      const leader = sortedActive[0];
      const majorityReached = counts[leader] > voters.length / 2 || active.length === 1;
      if (majorityReached) {
        winnerId = leader;
        rounds.push({
          roundNumber: r,
          counts,
          activeCandidates: [...active],
          eliminated: null,
          transfers: [],
          leader,
          majorityReached: true
        });
        break;
      }
      const eliminated = sortedActive[sortedActive.length - 1];
      const nextActive = active.filter((c) => c !== eliminated);
      const transfers = [];
      for (const v of voters) {
        if (currentChoice.get(v.id) === eliminated) {
          const nextChoice = v.ranking.find((c) => nextActive.includes(c));
          if (nextChoice) {
            transfers.push({ voterId: v.id, from: eliminated, to: nextChoice });
            currentChoice.set(v.id, nextChoice);
          }
        }
      }
      rounds.push({
        roundNumber: r,
        counts,
        activeCandidates: [...active],
        eliminated,
        transfers,
        leader,
        majorityReached: false
      });
      active = nextActive;
    }
    const finalRound = rounds[rounds.length - 1];
    const metrics = computeElectorateMetrics(voters, winnerId);
    const winningMetricPct = Math.round(
      finalRound.counts[winnerId] / voters.length * 100
    );
    const takeaway = rounds.length > 1 ? `After ${rounds.length} runoff rounds, backup choices lifted the winner to ${winningMetricPct}% majority and cut regret to ${metrics.voterRegret}%.` : `Won on the first round with ${winningMetricPct}% majority support.`;
    return {
      algorithm: "rcv",
      winnerId,
      finalCounts: finalRound.counts,
      maxCount: voters.length,
      winningMetricPct,
      ...metrics,
      takeaway,
      rcvRounds: rounds
    };
  }
  function runApproval(voters) {
    const counts = emptyCounts();
    for (const v of voters) {
      for (const cand of v.approvals) {
        counts[cand]++;
      }
    }
    const winnerId = [...CANDIDATES3].sort((a, b) => counts[b] - counts[a])[0];
    const metrics = computeElectorateMetrics(voters, winnerId);
    const winningMetricPct = Math.round(counts[winnerId] / voters.length * 100);
    const takeaway = `Approved by ${winningMetricPct}% of all voters! Letting neighbors check multiple good options eliminated the Spoiler Effect.`;
    return {
      algorithm: "approval",
      winnerId,
      finalCounts: counts,
      maxCount: voters.length,
      winningMetricPct,
      ...metrics,
      takeaway
    };
  }
  function runCitizenAssembly(voters, seed) {
    const rng = createRng(seed + 907);
    const assemblySize = 15;
    const byCluster = {
      extreme: [],
      consensus: [],
      quiet: [],
      family: []
    };
    for (const v of voters) {
      byCluster[v.cluster].push(v);
    }
    const selected = [];
    const clusterKeys = [
      "extreme",
      "consensus",
      "quiet",
      "family"
    ];
    for (const ck of clusterKeys) {
      const pool = [...byCluster[ck]];
      const quota = Math.max(
        1,
        Math.round(pool.length / voters.length * assemblySize)
      );
      for (let i = 0; i < quota && pool.length > 0 && selected.length < assemblySize; i++) {
        const idx = Math.floor(rng() * pool.length);
        selected.push(pool.splice(idx, 1)[0]);
      }
    }
    const remainingPool = voters.filter((v) => !selected.includes(v));
    while (selected.length < assemblySize && remainingPool.length > 0) {
      const idx = Math.floor(rng() * remainingPool.length);
      selected.push(remainingPool.splice(idx, 1)[0]);
    }
    if (selected.length > assemblySize) {
      selected.length = assemblySize;
    }
    const phase1Choices = {};
    const phase1Counts = emptyCounts();
    for (const v of selected) {
      phase1Choices[v.id] = v.ranking[0];
      phase1Counts[v.ranking[0]]++;
    }
    const avgUtil = emptyCounts();
    for (const c of CANDIDATES3) {
      avgUtil[c] = selected.reduce((acc, v) => acc + v.utilities[c], 0) / selected.length;
    }
    const bridgeCandidate = [...CANDIDATES3].sort(
      (a, b) => avgUtil[b] - avgUtil[a]
    )[0];
    const phase2Choices = {};
    const phase2Counts = emptyCounts();
    for (const v of selected) {
      const blended = [...CANDIDATES3].sort(
        (a, b) => v.utilities[b] * 0.6 + avgUtil[b] * 0.4 - (v.utilities[a] * 0.6 + avgUtil[a] * 0.4)
      );
      phase2Choices[v.id] = blended[0];
      phase2Counts[blended[0]]++;
    }
    const phase3Choices = {};
    const phase3Counts = emptyCounts();
    for (const v of selected) {
      const blended = [...CANDIDATES3].sort(
        (a, b) => v.utilities[b] * 0.32 + avgUtil[b] * 0.68 - (v.utilities[a] * 0.32 + avgUtil[a] * 0.68)
      );
      const pick = v.utilities[bridgeCandidate] < 36 && rng() < 0.45 ? v.ranking[0] : blended[0];
      phase3Choices[v.id] = pick;
      phase3Counts[pick]++;
    }
    const phases = [
      {
        phaseNumber: 1,
        title: "1. Random Draw (Sortition)",
        description: "15 everyday neighbors are randomly selected to mirror the whole town.",
        memberChoices: phase1Choices,
        counts: phase1Counts
      },
      {
        phaseNumber: 2,
        title: "2. Listening & Trade-offs",
        description: "Citizens hear each other\u2019s needs and notice which plans work for everyone.",
        memberChoices: phase2Choices,
        counts: phase2Counts
      },
      {
        phaseNumber: 3,
        title: "3. Shared Consensus",
        description: "The mini-public recommends a high-trust solution with supermajority support.",
        memberChoices: phase3Choices,
        counts: phase3Counts
      }
    ];
    const winnerId = [...CANDIDATES3].sort(
      (a, b) => phase3Counts[b] - phase3Counts[a]
    )[0];
    const metrics = computeElectorateMetrics(voters, winnerId);
    const winningMetricPct = Math.round(
      phase3Counts[winnerId] / assemblySize * 100
    );
    const takeaway = `${phase3Counts[winnerId]} of ${assemblySize} randomly drawn citizens (${winningMetricPct}%) converged on a consensus plan after listening together!`;
    return {
      algorithm: "assembly",
      winnerId,
      finalCounts: phase3Counts,
      maxCount: assemblySize,
      winningMetricPct,
      ...metrics,
      takeaway,
      assemblyMemberIds: selected.map((v) => v.id),
      assemblyPhases: phases
    };
  }
  function runAlgorithm(algorithm, voters, seed) {
    switch (algorithm) {
      case "fptp":
        return runFptp(voters);
      case "rcv":
        return runRcv(voters);
      case "approval":
        return runApproval(voters);
      case "assembly":
        return runCitizenAssembly(voters, seed);
    }
  }

  // src/simulation/scenarios.ts
  var SCENARIOS = [
    {
      id: "community-park",
      title: "Community Park Fund",
      townName: "Maplewood",
      budgetOrContext: "$250,000 Park Grant",
      summary: "100 Maplewood residents are voting on how to upgrade Oakridge Park. Notice how one loud minority favorite competes against three friendly park plans!",
      defaultSpoilerSplit: 78,
      defaultPolarization: 72,
      candidates: [
        {
          id: "A",
          shortName: "Skatepark",
          name: "Skatepark Only",
          tagline: "Concrete bowls & ramps covering the whole park",
          roleLabel: "Passionate Minority",
          archetype: "divisive",
          color: "#EC766B",
          softColor: "#FDECEB",
          darkColor: "#8B2922",
          icon: "\u{1F6F9}"
        },
        {
          id: "B",
          shortName: "Community Green",
          name: "Multi-Use Community Green",
          tagline: "Shaded paths, picnic lawn, small play & skate corner",
          roleLabel: "Broad Consensus",
          archetype: "consensus",
          color: "#43BC93",
          softColor: "#E5F7F0",
          darkColor: "#145D45",
          icon: "\u{1F333}"
        },
        {
          id: "C",
          shortName: "Botanical Garden",
          name: "Quiet Botanical Garden",
          tagline: "Peaceful native wildflowers & reading benches",
          roleLabel: "Quiet Favorite",
          archetype: "niche",
          color: "#917BE5",
          softColor: "#F0ECFD",
          darkColor: "#432E88",
          icon: "\u{1F337}"
        },
        {
          id: "D",
          shortName: "Dog & Splash",
          name: "Dog Park & Splash Pad",
          tagline: "Fenced dog run plus summer water splash pad",
          roleLabel: "Friendly Split",
          archetype: "spoiler",
          color: "#4FA3E3",
          softColor: "#E7F4FD",
          darkColor: "#184F7B",
          icon: "\u{1F43E}"
        }
      ]
    },
    {
      id: "school-schedule",
      title: "School Schedule Reform",
      townName: "Riverview District",
      budgetOrContext: "K\u201312 Bell Schedule",
      summary: "100 students, parents, and teachers are choosing next year\u2019s school schedule. Can the voting rule find a plan most families can live with?",
      defaultSpoilerSplit: 74,
      defaultPolarization: 68,
      candidates: [
        {
          id: "A",
          shortName: "7:00 AM Start",
          name: "7:00 AM Ultra-Early Start",
          tagline: "Finish school by 1:30 PM for early sports & jobs",
          roleLabel: "Passionate Minority",
          archetype: "divisive",
          color: "#EC766B",
          softColor: "#FDECEB",
          darkColor: "#8B2922",
          icon: "\u23F0"
        },
        {
          id: "B",
          shortName: "8:30 AM Balanced",
          name: "8:30 AM Balanced Start",
          tagline: "Healthier sleep + standard after-school clubs",
          roleLabel: "Broad Consensus",
          archetype: "consensus",
          color: "#43BC93",
          softColor: "#E5F7F0",
          darkColor: "#145D45",
          icon: "\u2600\uFE0F"
        },
        {
          id: "C",
          shortName: "4-Day Week",
          name: "4-Day Extended Week",
          tagline: "Longer Mon\u2013Thu days with Fridays off for projects",
          roleLabel: "Niche Favorite",
          archetype: "niche",
          color: "#917BE5",
          softColor: "#F0ECFD",
          darkColor: "#432E88",
          icon: "\u{1F4C5}"
        },
        {
          id: "D",
          shortName: "Flex Block",
          name: "Flexible Advisory Block",
          tagline: "8:15 AM start with rotating study & art periods",
          roleLabel: "Friendly Split",
          archetype: "spoiler",
          color: "#4FA3E3",
          softColor: "#E7F4FD",
          darkColor: "#184F7B",
          icon: "\u{1F3A8}"
        }
      ]
    },
    {
      id: "transit-budget",
      title: "Neighborhood Transit",
      townName: "Cedar Hills",
      budgetOrContext: "$1.2M Street Upgrade",
      summary: "100 neighbors are deciding how to improve Main Avenue. Watch how splitting support across three green options changes the winner!",
      defaultSpoilerSplit: 80,
      defaultPolarization: 75,
      candidates: [
        {
          id: "A",
          shortName: "Extra Car Lane",
          name: "Widen Highway Lane",
          tagline: "Remove sidewalks & trees to add a fast car lane",
          roleLabel: "Passionate Minority",
          archetype: "divisive",
          color: "#EC766B",
          softColor: "#FDECEB",
          darkColor: "#8B2922",
          icon: "\u{1F697}"
        },
        {
          id: "B",
          shortName: "Bike & Bus",
          name: "Protected Bike & Bus Lanes",
          tagline: "Safe bikeways, faster buses, and calmer traffic",
          roleLabel: "Broad Consensus",
          archetype: "consensus",
          color: "#43BC93",
          softColor: "#E5F7F0",
          darkColor: "#145D45",
          icon: "\u{1F68C}"
        },
        {
          id: "C",
          shortName: "Mini-Shuttle",
          name: "Free Electric Micro-Shuttle",
          tagline: "Looping neighborhood van every 10 minutes",
          roleLabel: "Niche Favorite",
          archetype: "niche",
          color: "#917BE5",
          softColor: "#F0ECFD",
          darkColor: "#432E88",
          icon: "\u26A1"
        },
        {
          id: "D",
          shortName: "Safe Crosswalks",
          name: "Pedestrian Plazas & Crosswalks",
          tagline: "Wide sidewalks, raised crosswalks, and trees",
          roleLabel: "Friendly Split",
          archetype: "spoiler",
          color: "#4FA3E3",
          softColor: "#E7F4FD",
          darkColor: "#184F7B",
          icon: "\u{1F6B6}"
        }
      ]
    }
  ];
  var ALGORITHM_META = {
    fptp: {
      id: "fptp",
      shortName: "Pick One",
      name: "First-Past-The-Post",
      subtitle: "Each voter picks 1 favorite. Highest pile wins.",
      conceptId: "fptp-spoiler"
    },
    rcv: {
      id: "rcv",
      shortName: "Ranked-Choice",
      name: "Ranked-Choice Voting",
      subtitle: "Eliminate lowest & transfer ballots to 2nd choices.",
      conceptId: "rcv-runoff"
    },
    approval: {
      id: "approval",
      shortName: "Approval",
      name: "Approval Voting",
      subtitle: "Voters check every option they would be happy with.",
      conceptId: "approval-voting"
    },
    assembly: {
      id: "assembly",
      shortName: "Assembly",
      name: "Citizen Assembly",
      subtitle: "15 randomly drawn citizens talk & build consensus.",
      conceptId: "citizen-assembly"
    }
  };
  var CONCEPTS = {
    "fptp-spoiler": {
      id: "fptp-spoiler",
      title: "First-Past-The-Post & The Spoiler Effect",
      badge: "Rule #1 \u2022 Plurality Math",
      plainDefinition: 'In "Pick One" voting, whoever gets the most 1st-choice votes wins\u2014even if over 60% of the town dislikes them! When similar ideas share the same group of voters, they split the vote. That is called the Spoiler Effect.',
      realWorldExample: "Imagine 3 friends want different flavors of ice cream while 2 friends want broccoli. Because the ice-cream voters split their votes 1\u20131\u20131, broccoli wins 2 to 1!",
      takeawayTip: "Watch the Balance Scale tilt toward Polarization when a divisive choice wins without a majority."
    },
    "rcv-runoff": {
      id: "rcv-runoff",
      title: "Ranked-Choice Voting (Instant Runoff)",
      badge: "Rule #2 \u2022 Ballot Cascade",
      plainDefinition: "Instead of picking just one option, voters rank their choices 1st, 2nd, 3rd, and 4th. If nobody gets over 50%, the lowest option is eliminated and those voters\u2019 ballots flow automatically to their next favorite!",
      realWorldExample: 'Cities like Minneapolis, Portland, and states like Maine and Alaska use Ranked-Choice Voting so voters never have to worry about "wasting" a vote on their true favorite.',
      takeawayTip: "Watch the pastel ribbons flow from eliminated bars into voters\u2019 backup choices until a majority winner emerges!"
    },
    "approval-voting": {
      id: "approval-voting",
      title: "Approval Voting",
      badge: "Rule #3 \u2022 Check All You Like",
      plainDefinition: 'With Approval Voting, you can vote "Yes" for as many options as you like! You do not have to choose between two good ideas. The option approved by the widest share of the community wins.',
      realWorldExample: "Used by cities like Fargo and St. Louis\u2014and by scientists choosing award winners\u2014Approval Voting rewards bridge-building plans that most people find acceptable.",
      takeawayTip: "Notice how total approvals can add up above 100%, and broad-consensus plans surge past divisive extremes!"
    },
    "citizen-assembly": {
      id: "citizen-assembly",
      title: "Citizen Assembly & Sortition",
      badge: "Rule #4 \u2022 Random Mini-Public",
      plainDefinition: 'Sortition means picking a fair, random sample of everyday citizens\u2014just like a jury! This 15-person "mini-public" listens to neighbors, weighs trade-offs together, and works toward a shared consensus.',
      realWorldExample: "Countries like Ireland, France, and cities across Oregon and Canada have used Citizen Assemblies to solve tough climate and neighborhood budget questions with high public trust.",
      takeawayTip: "Watch the 15 randomly drawn citizens move into the Deliberation Ring and soften extreme views as they listen to one another."
    },
    "voter-regret": {
      id: "voter-regret",
      title: "Voter Regret vs. Consensus",
      badge: "Math Metric \u2022 Lab Summary",
      plainDefinition: "Voter Regret measures how unhappy the whole town feels with the final winner compared to their favorite choice. Lower regret means more neighbors feel heard and represented!",
      realWorldExample: "A voting rule with low Voter Regret and high Consensus keeps communities working together instead of splitting into angry teams.",
      takeawayTip: "Compare all four rules side-by-side! Notice how the exact same 100 voters get dramatically lower regret simply by changing the ballot math."
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: 0,
      title: 'Step 1 of 4 \u2022 Test "Pick One" Voting',
      instruction: 'Meet Maplewood\u2019s 100 voters! Each dot is a neighbor colored by their #1 park choice. Tap "Run Pick One" to see who wins under First-Past-The-Post.',
      targetHint: 'Tap "Run Pick One" below'
    },
    {
      id: 1,
      title: "Step 2 of 4 \u2022 Try Ranked-Choice Voting",
      instruction: 'Whoa\u2014Skatepark Only won with just ~34%, leaving most neighbors unhappy! Now select "2. Ranked-Choice" to test the exact same 100 voters with backup choices.',
      targetHint: 'Tap "2. Ranked-Choice"'
    },
    {
      id: 2,
      title: "Step 3 of 4 \u2022 Compare Ballot Math",
      instruction: 'See how transferring backup choices flipped the winner and lowered Voter Regret? Tap "Compare All 4" in the top bar to inspect the chart!',
      targetHint: 'Tap "Compare All 4"'
    },
    {
      id: 3,
      title: "Step 4 of 4 \u2022 Full Lab Unlocked!",
      instruction: "Now test Approval Voting & Citizen Assembly, or drag the Spoiler Split & Polarization sliders to run your own civics experiments!",
      targetHint: "Explore all 4 rules & scenarios"
    }
  ];

  // src/ui/LabUI.ts
  var ALGO_ORDER = ["fptp", "rcv", "approval", "assembly"];
  var LabUI = class {
    handlers;
    // Cached DOM references
    titleOverlay;
    startBtn;
    scenarioSelect;
    scoreValue;
    compareBtn;
    glossaryBtn;
    muteBtn;
    statusBanner;
    tutorialBanner;
    tutorialTitle;
    tutorialBody;
    tutorialSkipBtn;
    algoTabsContainer;
    runBtn;
    resultCard;
    spoilerSlider;
    spoilerVal;
    polarSlider;
    polarVal;
    newTownBtn;
    conceptModal;
    conceptBadge;
    conceptTitle;
    conceptDef;
    conceptExample;
    conceptTip;
    conceptCloseBtn;
    compareModal;
    compareGrid;
    compareSubtitle;
    compareCloseBtn;
    glossaryModal;
    glossaryList;
    glossaryCloseBtn;
    constructor(handlers) {
      this.handlers = handlers;
      this.titleOverlay = this.req("title-overlay");
      this.startBtn = this.req("btn-start-lab");
      this.scenarioSelect = this.req("scenario-select");
      this.scoreValue = this.req("score-value");
      this.compareBtn = this.req("btn-compare");
      this.glossaryBtn = this.req("btn-glossary");
      this.muteBtn = this.req("btn-mute");
      this.statusBanner = this.req("stage-status-banner");
      this.tutorialBanner = this.req("tutorial-banner");
      this.tutorialTitle = this.req("tutorial-title");
      this.tutorialBody = this.req("tutorial-body");
      this.tutorialSkipBtn = this.req("btn-skip-tutorial");
      this.algoTabsContainer = this.req("algo-tabs");
      this.runBtn = this.req("btn-run-algo");
      this.resultCard = this.req("result-card");
      this.spoilerSlider = this.req("slider-spoiler");
      this.spoilerVal = this.req("val-spoiler");
      this.polarSlider = this.req("slider-polar");
      this.polarVal = this.req("val-polar");
      this.newTownBtn = this.req("btn-new-town");
      this.conceptModal = this.req("concept-modal");
      this.conceptBadge = this.req("concept-badge");
      this.conceptTitle = this.req("concept-title");
      this.conceptDef = this.req("concept-def");
      this.conceptExample = this.req("concept-example");
      this.conceptTip = this.req("concept-tip");
      this.conceptCloseBtn = this.req("btn-concept-ok");
      this.compareModal = this.req("compare-modal");
      this.compareGrid = this.req("compare-grid");
      this.compareSubtitle = this.req("compare-subtitle");
      this.compareCloseBtn = this.req("btn-compare-close");
      this.glossaryModal = this.req("glossary-modal");
      this.glossaryList = this.req("glossary-list");
      this.glossaryCloseBtn = this.req("btn-glossary-close");
      this.populateScenarios();
      this.populateGlossary();
      this.bindEvents();
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required DOM element #${id}`);
      return el;
    }
    populateScenarios() {
      this.scenarioSelect.innerHTML = "";
      for (const s of SCENARIOS) {
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent = `${s.title} (${s.townName})`;
        this.scenarioSelect.appendChild(opt);
      }
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of Object.values(CONCEPTS)) {
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.innerHTML = `
        <div class="glossary-badge">${entry.badge}</div>
        <h4>${entry.title}</h4>
        <p>${entry.plainDefinition}</p>
        <div class="glossary-example"><strong>Real life:</strong> ${entry.realWorldExample}</div>
      `;
        this.glossaryList.appendChild(item);
      }
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => this.handlers.onStartLab());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.handlers.onStartLab();
        }
      });
      this.scenarioSelect.addEventListener("change", () => {
        this.handlers.onSelectScenario(this.scenarioSelect.value);
      });
      this.runBtn.addEventListener("click", () => this.handlers.onRunAlgorithm());
      this.compareBtn.addEventListener("click", () => this.handlers.onToggleCompare(true));
      this.compareCloseBtn.addEventListener("click", () => this.handlers.onToggleCompare(false));
      this.compareModal.addEventListener("click", (e) => {
        if (e.target === this.compareModal) this.handlers.onToggleCompare(false);
      });
      this.glossaryBtn.addEventListener("click", () => this.handlers.onToggleGlossary(true));
      this.glossaryCloseBtn.addEventListener("click", () => this.handlers.onToggleGlossary(false));
      this.glossaryModal.addEventListener("click", (e) => {
        if (e.target === this.glossaryModal) this.handlers.onToggleGlossary(false);
      });
      this.muteBtn.addEventListener("click", () => this.handlers.onToggleMute());
      this.conceptCloseBtn.addEventListener("click", () => this.handlers.onDismissConcept());
      this.conceptModal.addEventListener("click", (e) => {
        if (e.target === this.conceptModal) this.handlers.onDismissConcept();
      });
      this.tutorialSkipBtn.addEventListener("click", () => this.handlers.onSkipTutorial());
      const pushSliders = () => {
        const spoilerSplit = Number(this.spoilerSlider.value);
        const polarization = Number(this.polarSlider.value);
        this.spoilerVal.textContent = `${spoilerSplit}%`;
        this.polarVal.textContent = `${polarization}%`;
        this.handlers.onUpdateElectorate({
          spoilerSplit,
          polarization,
          seed: 0
          // main preserves current seed
        });
      };
      this.spoilerSlider.addEventListener("input", pushSliders);
      this.polarSlider.addEventListener("input", pushSliders);
      this.newTownBtn.addEventListener("click", () => this.handlers.onNewElectorate());
    }
    setTitleVisible(visible) {
      this.titleOverlay.classList.toggle("hidden", !visible);
      document.body.classList.toggle("on-title-screen", visible);
    }
    setScore(score) {
      this.scoreValue.textContent = String(score);
    }
    setMuted(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
      this.muteBtn.setAttribute("aria-pressed", String(muted));
    }
    setStatusBanner(text) {
      this.statusBanner.textContent = text;
    }
    setScenarioAndSliders(scenario, params) {
      this.scenarioSelect.value = scenario.id;
      this.spoilerSlider.value = String(params.spoilerSplit);
      this.spoilerVal.textContent = `${params.spoilerSplit}%`;
      this.polarSlider.value = String(params.polarization);
      this.polarVal.textContent = `${params.polarization}%`;
    }
    renderAlgorithmTabs(active, completed, highlightAlgo) {
      this.algoTabsContainer.innerHTML = "";
      ALGO_ORDER.forEach((algoId, idx) => {
        const meta = ALGORITHM_META[algoId];
        const done = Boolean(completed[algoId]);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "algo-tab";
        if (algoId === active) btn.classList.add("active");
        if (done) btn.classList.add("done");
        if (algoId === highlightAlgo) btn.classList.add("tutorial-pulse");
        btn.dataset.algo = algoId;
        btn.innerHTML = `
        <span class="algo-num">${idx + 1}</span>
        <span class="algo-label">${meta.shortName}</span>
        <span class="algo-check">${done ? "\u2713" : ""}</span>
      `;
        btn.addEventListener("click", () => this.handlers.onSelectAlgorithm(algoId));
        this.algoTabsContainer.appendChild(btn);
      });
      const activeMeta = ALGORITHM_META[active];
      const hasRun = Boolean(completed[active]);
      this.runBtn.textContent = hasRun ? `\u21BB Replay ${activeMeta.shortName}` : `\u25B6 Run ${activeMeta.shortName}`;
      const countDone = Object.keys(completed).length;
      this.compareBtn.textContent = `\u{1F4CA} Compare (${countDone}/4)`;
    }
    setRunButtonHighlight(pulse) {
      this.runBtn.classList.toggle("tutorial-pulse", pulse);
    }
    setCompareButtonHighlight(pulse) {
      this.compareBtn.classList.toggle("tutorial-pulse", pulse);
    }
    renderResultCard(scenario, algo, result) {
      const meta = ALGORITHM_META[algo];
      if (!result) {
        this.resultCard.innerHTML = `
        <div class="result-head">
          <span class="result-algo-title">${meta.name}</span>
          <span class="result-pill neutral">Ready</span>
        </div>
        <p class="result-desc">${meta.subtitle}</p>
        <p class="result-hint">Click <strong>Run ${meta.shortName}</strong> to watch how this rule counts the 100 voters.</p>
      `;
        return;
      }
      const winner = scenario.candidates.find((c) => c.id === result.winnerId);
      const isConsensus = result.consensusScore >= 65;
      this.resultCard.innerHTML = `
      <div class="result-head">
        <span class="result-algo-title">${meta.name}</span>
        <span class="result-pill ${isConsensus ? "good" : "warn"}">
          ${isConsensus ? "Broad Consensus" : "Polarized Win"}
        </span>
      </div>
      <div class="winner-row" style="border-left-color: ${winner.color}; background: ${winner.softColor}">
        <span class="winner-icon">${winner.icon}</span>
        <div>
          <div class="winner-name">${winner.name}</div>
          <div class="winner-sub">Won with <strong>${result.winningMetricPct}%</strong> \u2022 Broad Support: <strong>${result.broadSupportPct}%</strong></div>
        </div>
      </div>
      <div class="metric-bars">
        <div class="metric-row">
          <span>Voter Regret (lower = fairer)</span>
          <strong>${result.voterRegret}%</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill regret" style="width: ${result.voterRegret}%"></div>
        </div>
        <div class="metric-row">
          <span>Consensus Score (higher = calmer)</span>
          <strong>${result.consensusScore}%</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill consensus" style="width: ${result.consensusScore}%"></div>
        </div>
      </div>
      <p class="result-takeaway">${result.takeaway}</p>
    `;
    }
    updateTutorial(stepIndex) {
      if (stepIndex === null || stepIndex >= TUTORIAL_STEPS.length) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[stepIndex];
      this.tutorialBanner.classList.remove("hidden");
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.instruction;
    }
    showConceptPopup(entry) {
      this.conceptBadge.textContent = entry.badge;
      this.conceptTitle.textContent = entry.title;
      this.conceptDef.textContent = entry.plainDefinition;
      this.conceptExample.textContent = entry.realWorldExample;
      this.conceptTip.textContent = entry.takeawayTip;
      this.conceptModal.classList.remove("hidden");
    }
    hideConceptPopup() {
      this.conceptModal.classList.add("hidden");
    }
    showCompareModal(scenario, results) {
      this.compareSubtitle.textContent = `${scenario.title} (${scenario.townName}) \u2014 Same 100 voters, four different ballot rules`;
      this.compareGrid.innerHTML = "";
      for (const algoId of ALGO_ORDER) {
        const meta = ALGORITHM_META[algoId];
        const res = results[algoId];
        const card = document.createElement("div");
        card.className = "compare-card";
        if (!res) {
          card.classList.add("unrun");
          card.innerHTML = `
          <div class="compare-card-head">
            <h4>${meta.name}</h4>
            <span class="result-pill neutral">Not Run Yet</span>
          </div>
          <p class="compare-empty">Run <strong>${meta.shortName}</strong> on the main lab stage to add its data here!</p>
        `;
        } else {
          const w = scenario.candidates.find((c) => c.id === res.winnerId);
          const good = res.consensusScore >= 65;
          const metricLabel = algoId === "fptp" ? `Won with ${res.winningMetricPct}% plurality` : algoId === "rcv" ? `Won with ${res.winningMetricPct}% majority (${res.rcvRounds?.length ?? 1} rds)` : algoId === "approval" ? `Approved by ${res.winningMetricPct}% of town` : `${res.finalCounts[res.winnerId]}/15 citizens (${res.winningMetricPct}%)`;
          card.innerHTML = `
          <div class="compare-card-head">
            <h4>${meta.name}</h4>
            <span class="result-pill ${good ? "good" : "warn"}">${good ? "Consensus" : "Divisive"}</span>
          </div>
          <div class="compare-winner" style="background:${w.softColor}; border-left: 4px solid ${w.color}">
            <span>${w.icon}</span>
            <div>
              <strong>${w.name}</strong>
              <div class="compare-sub">${metricLabel} \u2022 Support: ${res.broadSupportPct}%</div>
            </div>
          </div>
          <div class="compare-metrics">
            <div class="metric-row"><span>Voter Regret</span><strong>${res.voterRegret}%</strong></div>
            <div class="bar-track"><div class="bar-fill regret animate-grow" style="width:${res.voterRegret}%"></div></div>
            <div class="metric-row"><span>Consensus</span><strong>${res.consensusScore}%</strong></div>
            <div class="bar-track"><div class="bar-fill consensus animate-grow" style="width:${res.consensusScore}%"></div></div>
            <div class="metric-row"><span>Polarization</span><strong>${res.polarizationScore}%</strong></div>
            <div class="bar-track"><div class="bar-fill polar animate-grow" style="width:${res.polarizationScore}%"></div></div>
          </div>
        `;
        }
        this.compareGrid.appendChild(card);
      }
      this.compareModal.classList.remove("hidden");
    }
    hideCompareModal() {
      this.compareModal.classList.add("hidden");
    }
    setGlossaryVisible(visible) {
      this.glossaryModal.classList.toggle("hidden", !visible);
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    completedScenarios: [],
    seenConcepts: [],
    tutorialCompleted: false,
    scenarioId: "community-park"
  };
  var AUDIO_TRACKS = {
    bgm: "assets/audio/bgm_lab.mp3",
    click: "assets/audio/sfx_click.wav",
    tab: "assets/audio/sfx_tab.wav",
    whoosh: "assets/audio/sfx_whoosh.wav",
    eliminate: "assets/audio/sfx_eliminate.wav",
    assembly: "assets/audio/sfx_assembly.wav",
    winner: "assets/audio/sfx_winner.wav",
    consensus: "assets/audio/sfx_consensus.wav",
    popup: "assets/audio/sfx_popup.wav"
  };
  var BallotMathLabApp = class {
    audio = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.55,
      muteStorageKey: "ballot_math_lab_muted",
      defaultSfxMinGapMs: 45
    });
    audioUnlocked = false;
    audioLoaded = false;
    screen = "title";
    paused = false;
    saveData = structuredClone(DEFAULT_SAVE);
    scenario = SCENARIOS[0];
    electorateParams = {
      spoilerSplit: SCENARIOS[0].defaultSpoilerSplit,
      polarization: SCENARIOS[0].defaultPolarization,
      seed: 1042
    };
    voters = [];
    activeAlgorithm = "fptp";
    resultsByAlgo = {};
    scoredAlgorithmsForCurrentElectorate = /* @__PURE__ */ new Set();
    tutorialStep = 0;
    activeConceptId = null;
    compareOpen = false;
    glossaryOpen = false;
    canvas;
    ui;
    rafId = 0;
    lastTime = 0;
    prevGamepadButtons = [];
    async init() {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready.catch(() => {
        });
      }
      try {
        const raw = await loadState(
          "ballot_math_lab_v1",
          DEFAULT_SAVE
        );
        if (raw && typeof raw === "object") {
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
            completedScenarios: Array.isArray(raw.completedScenarios) ? raw.completedScenarios : [],
            seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
            tutorialCompleted: Boolean(raw.tutorialCompleted),
            scenarioId: SCENARIOS.some((s) => s.id === raw.scenarioId) ? String(raw.scenarioId) : "community-park"
          };
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
      this.scenario = this.saveData.tutorialCompleted ? SCENARIOS.find((s) => s.id === this.saveData.scenarioId) || SCENARIOS[0] : SCENARIOS[0];
      this.electorateParams = {
        spoilerSplit: this.scenario.defaultSpoilerSplit,
        polarization: this.scenario.defaultPolarization,
        seed: 1042
      };
      this.voters = generateElectorate(this.electorateParams);
      this.tutorialStep = this.saveData.tutorialCompleted ? null : 0;
      this.ui = new LabUI({
        onStartLab: () => this.startLab(),
        onSelectScenario: (id) => this.selectScenario(id),
        onSelectAlgorithm: (algo) => this.selectAlgorithm(algo),
        onRunAlgorithm: () => this.runCurrentAlgorithm(),
        onUpdateElectorate: (p) => this.updateElectorateSliders(p),
        onNewElectorate: () => this.randomizeElectorate(),
        onToggleCompare: (open) => this.setCompareOpen(open),
        onToggleGlossary: (open) => this.setGlossaryOpen(open),
        onToggleMute: () => this.toggleMute(),
        onDismissConcept: () => this.dismissConcept(),
        onSkipTutorial: () => this.completeTutorial()
      });
      const canvasEl = document.getElementById("lab-canvas");
      this.canvas = new LabCanvas(canvasEl, this.scenario, this.voters, {
        onSound: (sfx) => this.playSfx(sfx),
        onAnimationComplete: (res) => this.onAlgorithmComplete(res),
        onStatusBanner: (txt) => this.ui.setStatusBanner(txt)
      });
      this.ui.setScore(this.saveData.score);
      this.ui.setMuted(this.audio.isMuted());
      this.ui.setScenarioAndSliders(this.scenario, this.electorateParams);
      this.ui.setTitleVisible(true);
      this.syncUI();
      registerAutoSave(() => ({ ballot_math_lab_v1: this.saveData }), {
        intervalMs: 12e3
      });
      void this.audio.load(AUDIO_TRACKS).then(() => {
        this.audioLoaded = true;
        if (this.audioUnlocked && !this.audio.isMuted() && this.screen === "playing") {
          this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
        }
      });
      window.addEventListener("resize", () => this.canvas.resize());
      window.addEventListener("keydown", (e) => this.onKeyDown(e));
      this.registerWindowHandle();
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    unlockAudio() {
      if (this.audioUnlocked) return;
      this.audioUnlocked = true;
      try {
        this.audio.unlock();
        if (this.audioLoaded && !this.audio.isMuted()) {
          this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
        }
      } catch {
      }
    }
    playSfx(key) {
      if (!this.audioUnlocked || this.audio.isMuted()) return;
      try {
        this.audio.playSfx(key, { jitter: 0.04 });
      } catch {
      }
    }
    toggleMute() {
      this.unlockAudio();
      this.audio.toggleMute();
      this.ui.setMuted(this.audio.isMuted());
      if (!this.audio.isMuted() && this.audioLoaded) {
        this.audio.playBgm("bgm", { loop: true, fadeMs: 400 });
      }
    }
    startLab() {
      this.unlockAudio();
      this.playSfx("click");
      this.screen = "playing";
      this.ui.setTitleVisible(false);
      this.canvas.resize();
      this.syncUI();
      this.updateWindowState();
    }
    selectScenario(scenarioId) {
      const found = SCENARIOS.find((s) => s.id === scenarioId);
      if (!found) return;
      this.unlockAudio();
      this.playSfx("tab");
      this.scenario = found;
      this.saveData.scenarioId = found.id;
      this.electorateParams = {
        spoilerSplit: found.defaultSpoilerSplit,
        polarization: found.defaultPolarization,
        seed: this.electorateParams.seed
      };
      this.rebuildElectorate();
      this.persist();
    }
    updateElectorateSliders(params) {
      this.electorateParams = {
        spoilerSplit: params.spoilerSplit,
        polarization: params.polarization,
        seed: this.electorateParams.seed
      };
      this.rebuildElectorate();
    }
    randomizeElectorate() {
      this.unlockAudio();
      this.playSfx("click");
      this.electorateParams = {
        ...this.electorateParams,
        seed: this.electorateParams.seed + 37
      };
      this.rebuildElectorate();
    }
    rebuildElectorate() {
      this.voters = generateElectorate(this.electorateParams);
      this.resultsByAlgo = {};
      this.scoredAlgorithmsForCurrentElectorate.clear();
      this.ui.setScenarioAndSliders(this.scenario, this.electorateParams);
      this.canvas.setElectorate(this.scenario, this.voters);
      this.syncUI();
      this.updateWindowState();
    }
    selectAlgorithm(algo) {
      this.unlockAudio();
      this.playSfx("tab");
      this.activeAlgorithm = algo;
      this.canvas.previewAlgorithm(algo);
      if (this.tutorialStep === 1 && algo === "rcv") {
        this.syncUI();
        this.runCurrentAlgorithm();
        return;
      }
      const existing = this.resultsByAlgo[algo];
      if (existing) {
        this.canvas.startAlgorithmAnimation(existing);
      }
      this.syncUI();
      this.updateWindowState();
    }
    runCurrentAlgorithm() {
      this.unlockAudio();
      this.playSfx("click");
      const result = runAlgorithm(
        this.activeAlgorithm,
        this.voters,
        this.electorateParams.seed
      );
      this.resultsByAlgo[this.activeAlgorithm] = result;
      this.canvas.startAlgorithmAnimation(result);
      this.syncUI();
      this.updateWindowState();
    }
    onAlgorithmComplete(res) {
      if (!this.scoredAlgorithmsForCurrentElectorate.has(res.algorithm)) {
        this.scoredAlgorithmsForCurrentElectorate.add(res.algorithm);
        this.saveData.score += 25;
        if (Object.keys(this.resultsByAlgo).length === 4) {
          if (!this.saveData.completedScenarios.includes(this.scenario.id)) {
            this.saveData.completedScenarios.push(this.scenario.id);
            this.saveData.score += 100;
          }
        }
        this.ui.setScore(this.saveData.score);
        this.persist();
      }
      if (this.tutorialStep === 0 && res.algorithm === "fptp") {
        this.tutorialStep = 1;
      } else if (this.tutorialStep === 1 && res.algorithm === "rcv") {
        this.tutorialStep = 2;
      }
      const conceptId = ALGORITHM_META[res.algorithm].conceptId;
      if (!this.saveData.seenConcepts.includes(conceptId)) {
        this.openConceptPopup(conceptId);
      }
      this.syncUI();
      this.updateWindowState();
    }
    openConceptPopup(conceptId) {
      const entry = CONCEPTS[conceptId];
      if (!entry) return;
      this.saveData.seenConcepts.push(conceptId);
      this.activeConceptId = conceptId;
      this.playSfx("popup");
      this.ui.showConceptPopup(entry);
      this.persist();
      this.updateWindowState();
    }
    dismissConcept() {
      this.playSfx("click");
      this.activeConceptId = null;
      this.ui.hideConceptPopup();
      this.updateWindowState();
    }
    setCompareOpen(open) {
      this.unlockAudio();
      this.playSfx("click");
      this.compareOpen = open;
      if (open) {
        this.ui.showCompareModal(this.scenario, this.resultsByAlgo);
        if (this.tutorialStep === 2) {
          this.tutorialStep = 3;
          this.saveData.tutorialCompleted = true;
          this.persist();
        }
        if (Object.keys(this.resultsByAlgo).length >= 2 && !this.saveData.seenConcepts.includes("voter-regret")) {
          this.saveData.seenConcepts.push("voter-regret");
          this.persist();
        }
      } else {
        this.ui.hideCompareModal();
      }
      this.syncUI();
      this.updateWindowState();
    }
    setGlossaryOpen(open) {
      this.unlockAudio();
      this.playSfx("click");
      this.glossaryOpen = open;
      this.ui.setGlossaryVisible(open);
    }
    completeTutorial() {
      this.playSfx("click");
      this.tutorialStep = null;
      this.saveData.tutorialCompleted = true;
      this.persist();
      this.syncUI();
      this.updateWindowState();
    }
    syncUI() {
      const highlightAlgo = this.tutorialStep === 1 ? "rcv" : null;
      this.ui.renderAlgorithmTabs(
        this.activeAlgorithm,
        this.resultsByAlgo,
        highlightAlgo
      );
      this.ui.renderResultCard(
        this.scenario,
        this.activeAlgorithm,
        this.resultsByAlgo[this.activeAlgorithm] || null
      );
      this.ui.updateTutorial(this.screen === "playing" ? this.tutorialStep : null);
      this.ui.setRunButtonHighlight(
        this.screen === "playing" && this.tutorialStep === 0 && !this.resultsByAlgo.fptp
      );
      this.ui.setCompareButtonHighlight(
        this.screen === "playing" && this.tutorialStep === 2
      );
    }
    persist() {
      void saveState("ballot_math_lab_v1", this.saveData).catch(() => {
      });
    }
    onKeyDown(e) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startLab();
        return;
      }
      if (e.key === "Escape") {
        if (this.activeConceptId) this.dismissConcept();
        else if (this.compareOpen) this.setCompareOpen(false);
        else if (this.glossaryOpen) this.setGlossaryOpen(false);
        return;
      }
      if (this.screen !== "playing") return;
      if (e.key === "1") this.selectAlgorithm("fptp");
      else if (e.key === "2") this.selectAlgorithm("rcv");
      else if (e.key === "3") this.selectAlgorithm("approval");
      else if (e.key === "4") this.selectAlgorithm("assembly");
      else if (e.key === " " || e.key === "Enter") {
        if (this.activeConceptId) {
          e.preventDefault();
          this.dismissConcept();
        } else if (!this.compareOpen && !this.glossaryOpen) {
          e.preventDefault();
          this.runCurrentAlgorithm();
        }
      } else if (e.key.toLowerCase() === "c") {
        this.setCompareOpen(!this.compareOpen);
      } else if (e.key.toLowerCase() === "m") {
        this.toggleMute();
      }
    }
    pollGamepad() {
      if (!navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads[0];
      if (!gp) return;
      const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed) && !this.prevGamepadButtons[idx];
      if (this.screen === "title" && pressed(0)) {
        this.startLab();
      } else if (this.screen === "playing") {
        const order = ["fptp", "rcv", "approval", "assembly"];
        const curIdx = order.indexOf(this.activeAlgorithm);
        if (pressed(14)) {
          this.selectAlgorithm(order[(curIdx + 3) % 4]);
        } else if (pressed(15)) {
          this.selectAlgorithm(order[(curIdx + 1) % 4]);
        } else if (pressed(0)) {
          if (this.activeConceptId) this.dismissConcept();
          else this.runCurrentAlgorithm();
        } else if (pressed(3)) {
          this.setCompareOpen(!this.compareOpen);
        }
      }
      this.prevGamepadButtons = gp.buttons.map((b) => Boolean(b.pressed));
    }
    loop(now) {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1e3));
      this.lastTime = now;
      this.pollGamepad();
      if (!this.paused) {
        this.canvas.update(dt);
      }
      this.canvas.render();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = 1 / 60;
          for (let i = 0; i < steps; i++) {
            this.canvas.update(dt);
          }
          this.canvas.render();
          this.updateWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startLab: () => this.startLab(),
        selectAlgorithm: (algo) => this.selectAlgorithm(algo),
        runCurrentAlgorithm: () => this.runCurrentAlgorithm(),
        openCompare: () => this.setCompareOpen(true),
        closeModals: () => {
          if (this.activeConceptId) this.dismissConcept();
          if (this.compareOpen) this.setCompareOpen(false);
          if (this.glossaryOpen) this.setGlossaryOpen(false);
        }
      };
    }
    buildStateSnapshot() {
      const activeRes = this.resultsByAlgo[this.activeAlgorithm] || null;
      return {
        screen: this.screen,
        score: this.saveData.score,
        lives: 3,
        player: {
          scenarioId: this.scenario.id,
          algorithm: this.activeAlgorithm,
          algorithmsRun: Object.keys(this.resultsByAlgo),
          tutorialStep: this.tutorialStep ?? -1
        },
        activePopup: this.activeConceptId,
        compareOpen: this.compareOpen,
        lastWinner: activeRes ? activeRes.winnerId : null,
        voterRegret: activeRes ? activeRes.voterRegret : 0,
        consensusScore: activeRes ? activeRes.consensusScore : 50
      };
    }
    updateWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
  };
  var app = new BallotMathLabApp();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9yZW5kZXIvTGFiQ2FudmFzLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uL2VsZWN0b3JhdGUudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24vYWxnb3JpdGhtcy50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi9zY2VuYXJpb3MudHMiLCAiLi4vc3JjL3VpL0xhYlVJLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHtcbiAgQWxnb3JpdGhtSWQsXG4gIEFsZ29yaXRobVJlc3VsdCxcbiAgQ2FuZGlkYXRlSWQsXG4gIENhbmRpZGF0ZVNwZWMsXG4gIFNjZW5hcmlvU3BlYyxcbiAgVm90ZXIsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgQ0FORElEQVRFUzogQ2FuZGlkYXRlSWRbXSA9IFsnQScsICdCJywgJ0MnLCAnRCddO1xuXG5pbnRlcmZhY2UgRmxvd0FyYyB7XG4gIHgwOiBudW1iZXI7XG4gIHkwOiBudW1iZXI7XG4gIGN4OiBudW1iZXI7XG4gIGN5OiBudW1iZXI7XG4gIHgxOiBudW1iZXI7XG4gIHkxOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGRlbGF5OiBudW1iZXI7XG4gIHdpZHRoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHJvdDogbnVtYmVyO1xuICB2cm90OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBWb3RlclZpc3VhbCB7XG4gIGlkOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHRhcmdldFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICB0YXJnZXRBbHBoYTogbnVtYmVyO1xuICBpbkFzc2VtYmx5OiBib29sZWFuO1xuICBwdWxzZVBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2FudmFzQ2FsbGJhY2tzIHtcbiAgb25Tb3VuZDogKFxuICAgIHNmeDogJ3dob29zaCcgfCAnZWxpbWluYXRlJyB8ICdhc3NlbWJseScgfCAnd2lubmVyJyB8ICdjb25zZW5zdXMnIHwgJ2NsaWNrJ1xuICApID0+IHZvaWQ7XG4gIG9uQW5pbWF0aW9uQ29tcGxldGU6IChyZXN1bHQ6IEFsZ29yaXRobVJlc3VsdCkgPT4gdm9pZDtcbiAgb25TdGF0dXNCYW5uZXI6ICh0ZXh0OiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBCYXJSZWN0IHtcbiAgaWQ6IENhbmRpZGF0ZUlkO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGN4OiBudW1iZXI7XG4gIHRvcFk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYkNhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDgwMDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA1NjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIHNjZW5hcmlvOiBTY2VuYXJpb1NwZWM7XG4gIHByaXZhdGUgdm90ZXJzOiBWb3RlcltdID0gW107XG4gIHByaXZhdGUgdm90ZXJWaXN1YWxzOiBNYXA8bnVtYmVyLCBWb3RlclZpc3VhbD4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgaG92ZXJlZFZvdGVySWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBvaW50ZXJYID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IDA7XG5cbiAgLy8gRGlzcGxheWVkIGJhciB2YWx1ZXMgKHNtb290aGx5IGFuaW1hdGVkKVxuICBwcml2YXRlIGRpc3BsYXlDb3VudHM6IFJlY29yZDxDYW5kaWRhdGVJZCwgbnVtYmVyPiA9IHsgQTogMCwgQjogMCwgQzogMCwgRDogMCB9O1xuICBwcml2YXRlIHRhcmdldENvdW50czogUmVjb3JkPENhbmRpZGF0ZUlkLCBudW1iZXI+ID0geyBBOiAwLCBCOiAwLCBDOiAwLCBEOiAwIH07XG4gIHByaXZhdGUgbWF4Q291bnQgPSAxMDA7XG4gIHByaXZhdGUgZWxpbWluYXRlZFNldDogU2V0PENhbmRpZGF0ZUlkPiA9IG5ldyBTZXQoKTtcbiAgcHJpdmF0ZSB3aW5uZXJJZDogQ2FuZGlkYXRlSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVBbGdvOiBBbGdvcml0aG1JZCA9ICdmcHRwJztcblxuICAvLyBCYWxhbmNlIHNjYWxlIGZ1bGNydW0gcGh5c2ljcyAoLTEgPSBoZWF2eSBwb2xhcml6YXRpb24sICsxID0gaGlnaCBjb25zZW5zdXMpXG4gIHByaXZhdGUgZnVsY3J1bVRpbHQgPSAwO1xuICBwcml2YXRlIGZ1bGNydW1WZWwgPSAwO1xuICBwcml2YXRlIHRhcmdldFRpbHQgPSAwO1xuICBwcml2YXRlIGRpc3BsYXllZFJlZ3JldCA9IDA7XG4gIHByaXZhdGUgZGlzcGxheWVkQ29uc2Vuc3VzID0gNTA7XG5cbiAgLy8gQW5pbWF0aW9uIHRpbWVsaW5lIHN0YXRlXG4gIHByaXZhdGUgYWN0aXZlUmVzdWx0OiBBbGdvcml0aG1SZXN1bHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhbmltU3RhZ2UgPSAwO1xuICBwcml2YXRlIGFuaW1UaW1lciA9IDA7XG4gIHByaXZhdGUgaXNBbmltYXRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRDYWxsYmFja0ZpcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgLy8gVmlzdWFsIGVmZmVjdHNcbiAgcHJpdmF0ZSBhcmNzOiBGbG93QXJjW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya2xlczogU3BhcmtsZVtdID0gW107XG4gIHByaXZhdGUgYXNzZW1ibHlSaW5nQWxwaGEgPSAwO1xuICBwcml2YXRlIHRhcmdldEFzc2VtYmx5UmluZ0FscGhhID0gMDtcbiAgcHJpdmF0ZSBhc3NlbWJseU1lbWJlcklkczogbnVtYmVyW10gPSBbXTtcbiAgcHJpdmF0ZSBhc3NlbWJseUNob2ljZXM6IFJlY29yZDxudW1iZXIsIENhbmRpZGF0ZUlkPiA9IHt9O1xuICBwcml2YXRlIHN0YXR1c1RleHQgPSAnVGFwIFwiUnVuIFRhbGx5XCIgdG8gdGVzdCB0aGlzIHZvdGluZyBydWxlIG9uIDEwMCB2b3RlcnMnO1xuXG4gIHByaXZhdGUgY2FsbGJhY2tzOiBDYW52YXNDYWxsYmFja3M7XG4gIHByaXZhdGUgYmFyUmVjdHM6IFJlY29yZDxDYW5kaWRhdGVJZCwgQmFyUmVjdD4gPSB7fSBhcyBSZWNvcmQ8Q2FuZGlkYXRlSWQsIEJhclJlY3Q+O1xuICBwcml2YXRlIGZpZWxkUmVjdCA9IHsgeDogMjQsIHk6IDEwMCwgdzogNzUwLCBoOiAyNjAgfTtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICAgIHNjZW5hcmlvOiBTY2VuYXJpb1NwZWMsXG4gICAgdm90ZXJzOiBWb3RlcltdLFxuICAgIGNhbGxiYWNrczogQ2FudmFzQ2FsbGJhY2tzXG4gICkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMuc2NlbmFyaW8gPSBzY2VuYXJpbztcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5zZXRFbGVjdG9yYXRlKHNjZW5hcmlvLCB2b3RlcnMpO1xuICAgIHRoaXMuYmluZFBvaW50ZXJFdmVudHMoKTtcblxuICAgIGlmICh0eXBlb2YgUmVzaXplT2JzZXJ2ZXIgIT09ICd1bmRlZmluZWQnICYmIHRoaXMuY2FudmFzLnBhcmVudEVsZW1lbnQpIHtcbiAgICAgIGNvbnN0IHJvID0gbmV3IFJlc2l6ZU9ic2VydmVyKCgpID0+IHRoaXMucmVzaXplKCkpO1xuICAgICAgcm8ub2JzZXJ2ZSh0aGlzLmNhbnZhcy5wYXJlbnRFbGVtZW50KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRQb2ludGVyRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHVwZGF0ZUhvdmVyID0gKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLnBvaW50ZXJYID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIHRoaXMucG9pbnRlclkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG5cbiAgICAgIGxldCBjbG9zZXN0SWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgICAgbGV0IGJlc3REaXN0U3EgPSAyMiAqIDIyO1xuICAgICAgZm9yIChjb25zdCB2diBvZiB0aGlzLnZvdGVyVmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgICBjb25zdCBkeCA9IHZ2LnggLSB0aGlzLnBvaW50ZXJYO1xuICAgICAgICBjb25zdCBkeSA9IHZ2LnkgLSB0aGlzLnBvaW50ZXJZO1xuICAgICAgICBjb25zdCBkMiA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgICBpZiAoZDIgPCBiZXN0RGlzdFNxKSB7XG4gICAgICAgICAgYmVzdERpc3RTcSA9IGQyO1xuICAgICAgICAgIGNsb3Nlc3RJZCA9IHZ2LmlkO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmhvdmVyZWRWb3RlcklkID0gY2xvc2VzdElkO1xuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICB1cGRhdGVIb3ZlcihlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdXBkYXRlSG92ZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKHRoaXMuaG92ZXJlZFZvdGVySWQgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Tb3VuZCgnY2xpY2snKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmhvdmVyZWRWb3RlcklkID0gbnVsbDtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcGFyZW50ID0gdGhpcy5jYW52YXMucGFyZW50RWxlbWVudDtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlY3QgPSBwYXJlbnQuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPCAxMCB8fCByZWN0LmhlaWdodCA8IDEwKSByZXR1cm47XG5cbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcblxuICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICAgIHRoaXMucmVwb3NpdGlvblZvdGVycyh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTQsIE1hdGgubWluKDI2LCB0aGlzLndpZHRoICogMC4wMykpO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLmhlaWdodCA8IDQyMDtcbiAgICBjb25zdCB0b3Bab25lSCA9IGNvbXBhY3QgPyA2NCA6IDg0O1xuICAgIGNvbnN0IGJhclpvbmVIID0gY29tcGFjdCA/IDExNiA6IE1hdGgubWluKDE2OCwgTWF0aC5tYXgoMTMyLCB0aGlzLmhlaWdodCAqIDAuMjgpKTtcblxuICAgIHRoaXMuZmllbGRSZWN0ID0ge1xuICAgICAgeDogcGFkWCxcbiAgICAgIHk6IHRvcFpvbmVIICsgNixcbiAgICAgIHc6IHRoaXMud2lkdGggLSBwYWRYICogMixcbiAgICAgIGg6IE1hdGgubWF4KDEwMCwgdGhpcy5oZWlnaHQgLSB0b3Bab25lSCAtIGJhclpvbmVIIC0gMjIpLFxuICAgIH07XG5cbiAgICBjb25zdCBiYXJUb3AgPSB0aGlzLmZpZWxkUmVjdC55ICsgdGhpcy5maWVsZFJlY3QuaCArIDEyO1xuICAgIGNvbnN0IGJhckdhcCA9IE1hdGgubWF4KDgsIE1hdGgubWluKDE4LCB0aGlzLndpZHRoICogMC4wMikpO1xuICAgIGNvbnN0IHRvdGFsVyA9IHRoaXMud2lkdGggLSBwYWRYICogMjtcbiAgICBjb25zdCBiYXJXID0gKHRvdGFsVyAtIGJhckdhcCAqIDMpIC8gNDtcbiAgICBjb25zdCBiYXJIID0gTWF0aC5tYXgoODQsIHRoaXMuaGVpZ2h0IC0gYmFyVG9wIC0gMTApO1xuXG4gICAgQ0FORElEQVRFUy5mb3JFYWNoKChpZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB4ID0gcGFkWCArIGlkeCAqIChiYXJXICsgYmFyR2FwKTtcbiAgICAgIHRoaXMuYmFyUmVjdHNbaWRdID0ge1xuICAgICAgICBpZCxcbiAgICAgICAgeCxcbiAgICAgICAgeTogYmFyVG9wLFxuICAgICAgICB3OiBiYXJXLFxuICAgICAgICBoOiBiYXJILFxuICAgICAgICBjeDogeCArIGJhclcgLyAyLFxuICAgICAgICB0b3BZOiBiYXJUb3AsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjYW5kaWRhdGVCeUlkKGlkOiBDYW5kaWRhdGVJZCk6IENhbmRpZGF0ZVNwZWMge1xuICAgIHJldHVybiB0aGlzLnNjZW5hcmlvLmNhbmRpZGF0ZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gaWQpIHx8IHRoaXMuc2NlbmFyaW8uY2FuZGlkYXRlc1swXTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRFbGVjdG9yYXRlKHNjZW5hcmlvOiBTY2VuYXJpb1NwZWMsIHZvdGVyczogVm90ZXJbXSk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmFyaW8gPSBzY2VuYXJpbztcbiAgICB0aGlzLnZvdGVycyA9IHZvdGVycztcbiAgICB0aGlzLmFjdGl2ZVJlc3VsdCA9IG51bGw7XG4gICAgdGhpcy5pc0FuaW1hdGluZyA9IGZhbHNlO1xuICAgIHRoaXMud2lubmVySWQgPSBudWxsO1xuICAgIHRoaXMuZWxpbWluYXRlZFNldC5jbGVhcigpO1xuICAgIHRoaXMuYXJjcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLnRhcmdldEFzc2VtYmx5UmluZ0FscGhhID0gMDtcbiAgICB0aGlzLmFzc2VtYmx5TWVtYmVySWRzID0gW107XG4gICAgdGhpcy5hc3NlbWJseUNob2ljZXMgPSB7fTtcbiAgICB0aGlzLm1heENvdW50ID0gdm90ZXJzLmxlbmd0aDtcbiAgICB0aGlzLnRhcmdldFRpbHQgPSAwO1xuICAgIHRoaXMuZGlzcGxheWVkUmVncmV0ID0gMDtcbiAgICB0aGlzLmRpc3BsYXllZENvbnNlbnN1cyA9IDUwO1xuXG4gICAgLy8gU2hvdyBpbml0aWFsIDFzdC1jaG9pY2UgcHJldmlldyBnZW50bHkgKHplcm9lZCBiYXJzIHVudGlsIHJ1bilcbiAgICB0aGlzLnRhcmdldENvdW50cyA9IHsgQTogMCwgQjogMCwgQzogMCwgRDogMCB9O1xuICAgIHRoaXMuZGlzcGxheUNvdW50cyA9IHsgQTogMCwgQjogMCwgQzogMCwgRDogMCB9O1xuXG4gICAgdGhpcy52b3RlclZpc3VhbHMuY2xlYXIoKTtcbiAgICBjb25zdCBiYXNlUmFkaXVzID0gTWF0aC5tYXgoNC4yLCBNYXRoLm1pbig3LjUsIE1hdGgubWluKHRoaXMuZmllbGRSZWN0LncsIHRoaXMuZmllbGRSZWN0LmgpICogMC4wMjQpKTtcbiAgICBjb25zdCBwYWRUb3AgPSAyNDtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoNDAsIHRoaXMuZmllbGRSZWN0LmggLSBwYWRUb3AgLSA4KTtcbiAgICBmb3IgKGNvbnN0IHYgb2Ygdm90ZXJzKSB7XG4gICAgICBjb25zdCBmeCA9IHRoaXMuZmllbGRSZWN0LnggKyB2LmhvbWVYICogdGhpcy5maWVsZFJlY3QudztcbiAgICAgIGNvbnN0IGZ5ID0gdGhpcy5maWVsZFJlY3QueSArIHBhZFRvcCArIHYuaG9tZVkgKiB1c2FibGVIO1xuICAgICAgY29uc3QgYyA9IHRoaXMuY2FuZGlkYXRlQnlJZCh2LnJhbmtpbmdbMF0pO1xuICAgICAgdGhpcy52b3RlclZpc3VhbHMuc2V0KHYuaWQsIHtcbiAgICAgICAgaWQ6IHYuaWQsXG4gICAgICAgIHg6IGZ4LFxuICAgICAgICB5OiBmeSxcbiAgICAgICAgdGFyZ2V0WDogZngsXG4gICAgICAgIHRhcmdldFk6IGZ5LFxuICAgICAgICBjb2xvcjogYy5jb2xvcixcbiAgICAgICAgcmFkaXVzOiBiYXNlUmFkaXVzLFxuICAgICAgICB0YXJnZXRSYWRpdXM6IGJhc2VSYWRpdXMsXG4gICAgICAgIGFscGhhOiAwLjk0LFxuICAgICAgICB0YXJnZXRBbHBoYTogMC45NCxcbiAgICAgICAgaW5Bc3NlbWJseTogZmFsc2UsXG4gICAgICAgIHB1bHNlUGhhc2U6ICh2LmlkICogMC42MTgpICUgKE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3RhdHVzVGV4dCA9ICcxMDAgdm90ZXJzIHJlYWR5IFx1MjAyMiBUYXAgXCJSdW4gUGljayBPbmVcIiB0byBzZWUgdGhlIGJhbGxvdCBtYXRoISc7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0dXNCYW5uZXIodGhpcy5zdGF0dXNUZXh0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVwb3NpdGlvblZvdGVycyhzbmFwOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgYmFzZVJhZGl1cyA9IE1hdGgubWF4KDQuMiwgTWF0aC5taW4oNy41LCBNYXRoLm1pbih0aGlzLmZpZWxkUmVjdC53LCB0aGlzLmZpZWxkUmVjdC5oKSAqIDAuMDI0KSk7XG4gICAgY29uc3QgcGFkVG9wID0gMjQ7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDQwLCB0aGlzLmZpZWxkUmVjdC5oIC0gcGFkVG9wIC0gOCk7XG4gICAgY29uc3QgY3ggPSB0aGlzLmZpZWxkUmVjdC54ICsgdGhpcy5maWVsZFJlY3QudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuZmllbGRSZWN0LnkgKyBwYWRUb3AgKyB1c2FibGVIICogMC41O1xuICAgIGNvbnN0IHJpbmdSID0gTWF0aC5taW4odGhpcy5maWVsZFJlY3QudyAqIDAuMjQsIHVzYWJsZUggKiAwLjQpO1xuXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudm90ZXJzKSB7XG4gICAgICBjb25zdCB2diA9IHRoaXMudm90ZXJWaXN1YWxzLmdldCh2LmlkKTtcbiAgICAgIGlmICghdnYpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAodnYuaW5Bc3NlbWJseSAmJiB0aGlzLmFzc2VtYmx5TWVtYmVySWRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgaWR4ID0gdGhpcy5hc3NlbWJseU1lbWJlcklkcy5pbmRleE9mKHYuaWQpO1xuICAgICAgICBjb25zdCBhbmdsZSA9IChpZHggLyB0aGlzLmFzc2VtYmx5TWVtYmVySWRzLmxlbmd0aCkgKiBNYXRoLlBJICogMiAtIE1hdGguUEkgLyAyO1xuICAgICAgICB2di50YXJnZXRYID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiByaW5nUjtcbiAgICAgICAgdnYudGFyZ2V0WSA9IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogcmluZ1I7XG4gICAgICAgIHZ2LnRhcmdldFJhZGl1cyA9IGJhc2VSYWRpdXMgKiAxLjQ1O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdnYudGFyZ2V0WCA9IHRoaXMuZmllbGRSZWN0LnggKyB2LmhvbWVYICogdGhpcy5maWVsZFJlY3QudztcbiAgICAgICAgdnYudGFyZ2V0WSA9IHRoaXMuZmllbGRSZWN0LnkgKyBwYWRUb3AgKyB2LmhvbWVZICogdXNhYmxlSDtcbiAgICAgICAgdnYudGFyZ2V0UmFkaXVzID0gYmFzZVJhZGl1cztcbiAgICAgIH1cblxuICAgICAgaWYgKHNuYXApIHtcbiAgICAgICAgdnYueCA9IHZ2LnRhcmdldFg7XG4gICAgICAgIHZ2LnkgPSB2di50YXJnZXRZO1xuICAgICAgICB2di5yYWRpdXMgPSB2di50YXJnZXRSYWRpdXM7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHByZXZpZXdBbGdvcml0aG0oYWxnbzogQWxnb3JpdGhtSWQpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUFsZ28gPSBhbGdvO1xuICAgIGlmICghdGhpcy5pc0FuaW1hdGluZykge1xuICAgICAgdGhpcy50YXJnZXRBc3NlbWJseVJpbmdBbHBoYSA9IGFsZ28gPT09ICdhc3NlbWJseScgJiYgdGhpcy5hc3NlbWJseU1lbWJlcklkcy5sZW5ndGggPiAwID8gMSA6IDA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0QWxnb3JpdGhtQW5pbWF0aW9uKHJlc3VsdDogQWxnb3JpdGhtUmVzdWx0KTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVBbGdvID0gcmVzdWx0LmFsZ29yaXRobTtcbiAgICB0aGlzLmFjdGl2ZVJlc3VsdCA9IHJlc3VsdDtcbiAgICB0aGlzLmlzQW5pbWF0aW5nID0gdHJ1ZTtcbiAgICB0aGlzLmNvbXBsZXRlZENhbGxiYWNrRmlyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmFuaW1TdGFnZSA9IDA7XG4gICAgdGhpcy5hbmltVGltZXIgPSAwO1xuICAgIHRoaXMud2lubmVySWQgPSBudWxsO1xuICAgIHRoaXMuZWxpbWluYXRlZFNldC5jbGVhcigpO1xuICAgIHRoaXMuYXJjcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLm1heENvdW50ID0gcmVzdWx0Lm1heENvdW50O1xuICAgIHRoaXMudGFyZ2V0Q291bnRzID0geyBBOiAwLCBCOiAwLCBDOiAwLCBEOiAwIH07XG4gICAgdGhpcy50YXJnZXRBc3NlbWJseVJpbmdBbHBoYSA9IDA7XG4gICAgdGhpcy5hc3NlbWJseU1lbWJlcklkcyA9IFtdO1xuICAgIHRoaXMuYXNzZW1ibHlDaG9pY2VzID0ge307XG5cbiAgICAvLyBSZXNldCB2b3RlciBwb3NpdGlvbnMgJiBjb2xvcnMgdG8gMXN0IGNob2ljZVxuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZvdGVycykge1xuICAgICAgY29uc3QgdnYgPSB0aGlzLnZvdGVyVmlzdWFscy5nZXQodi5pZCk7XG4gICAgICBpZiAoIXZ2KSBjb250aW51ZTtcbiAgICAgIHZ2LmluQXNzZW1ibHkgPSBmYWxzZTtcbiAgICAgIHZ2LnRhcmdldEFscGhhID0gMC45NDtcbiAgICAgIHZ2LmNvbG9yID0gdGhpcy5jYW5kaWRhdGVCeUlkKHYucmFua2luZ1swXSkuY29sb3I7XG4gICAgfVxuICAgIHRoaXMucmVwb3NpdGlvblZvdGVycyhmYWxzZSk7XG5cbiAgICAvLyBLaWNrIG9mZiBzdGFnZSAwIGltbWVkaWF0ZWx5XG4gICAgdGhpcy5lbnRlclN0YWdlKDApO1xuICB9XG5cbiAgLyoqIEZhc3QtZm9yd2FyZCBhbnkgcnVubmluZyBhbmltYXRpb24gKHVzZWQgYnkgZGV0ZXJtaW5pc3RpYyBzaW0gb3Igc2tpcCkgKi9cbiAgcHVibGljIGZpbmlzaEFuaW1hdGlvbk5vdygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlUmVzdWx0IHx8ICF0aGlzLmlzQW5pbWF0aW5nKSByZXR1cm47XG4gICAgY29uc3QgcmVzID0gdGhpcy5hY3RpdmVSZXN1bHQ7XG4gICAgdGhpcy50YXJnZXRDb3VudHMgPSB7IC4uLnJlcy5maW5hbENvdW50cyB9O1xuICAgIHRoaXMuZGlzcGxheUNvdW50cyA9IHsgLi4ucmVzLmZpbmFsQ291bnRzIH07XG4gICAgdGhpcy53aW5uZXJJZCA9IHJlcy53aW5uZXJJZDtcblxuICAgIGlmIChyZXMuYWxnb3JpdGhtID09PSAncmN2JyAmJiByZXMucmN2Um91bmRzKSB7XG4gICAgICB0aGlzLmVsaW1pbmF0ZWRTZXQuY2xlYXIoKTtcbiAgICAgIGZvciAoY29uc3QgciBvZiByZXMucmN2Um91bmRzKSB7XG4gICAgICAgIGlmIChyLmVsaW1pbmF0ZWQpIHRoaXMuZWxpbWluYXRlZFNldC5hZGQoci5lbGltaW5hdGVkKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGxhc3RSb3VuZCA9IHJlcy5yY3ZSb3VuZHNbcmVzLnJjdlJvdW5kcy5sZW5ndGggLSAxXTtcbiAgICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZvdGVycykge1xuICAgICAgICBjb25zdCB2diA9IHRoaXMudm90ZXJWaXN1YWxzLmdldCh2LmlkKTtcbiAgICAgICAgaWYgKCF2dikgY29udGludWU7XG4gICAgICAgIGNvbnN0IGFjdGl2ZVBpY2sgPSB2LnJhbmtpbmcuZmluZCgoYykgPT4gbGFzdFJvdW5kLmFjdGl2ZUNhbmRpZGF0ZXMuaW5jbHVkZXMoYykpIHx8IHYucmFua2luZ1swXTtcbiAgICAgICAgdnYuY29sb3IgPSB0aGlzLmNhbmRpZGF0ZUJ5SWQoYWN0aXZlUGljaykuY29sb3I7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChyZXMuYWxnb3JpdGhtID09PSAnYXNzZW1ibHknICYmIHJlcy5hc3NlbWJseU1lbWJlcklkcyAmJiByZXMuYXNzZW1ibHlQaGFzZXMpIHtcbiAgICAgIHRoaXMuYXNzZW1ibHlNZW1iZXJJZHMgPSBbLi4ucmVzLmFzc2VtYmx5TWVtYmVySWRzXTtcbiAgICAgIGNvbnN0IGxhc3RQaGFzZSA9IHJlcy5hc3NlbWJseVBoYXNlc1tyZXMuYXNzZW1ibHlQaGFzZXMubGVuZ3RoIC0gMV07XG4gICAgICB0aGlzLmFzc2VtYmx5Q2hvaWNlcyA9IHsgLi4ubGFzdFBoYXNlLm1lbWJlckNob2ljZXMgfTtcbiAgICAgIHRoaXMudGFyZ2V0QXNzZW1ibHlSaW5nQWxwaGEgPSAxO1xuICAgICAgdGhpcy5hc3NlbWJseVJpbmdBbHBoYSA9IDE7XG4gICAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52b3RlcnMpIHtcbiAgICAgICAgY29uc3QgdnYgPSB0aGlzLnZvdGVyVmlzdWFscy5nZXQodi5pZCk7XG4gICAgICAgIGlmICghdnYpIGNvbnRpbnVlO1xuICAgICAgICB2di5pbkFzc2VtYmx5ID0gdGhpcy5hc3NlbWJseU1lbWJlcklkcy5pbmNsdWRlcyh2LmlkKTtcbiAgICAgICAgdnYudGFyZ2V0QWxwaGEgPSB2di5pbkFzc2VtYmx5ID8gMSA6IDAuMjI7XG4gICAgICAgIHZ2LmFscGhhID0gdnYudGFyZ2V0QWxwaGE7XG4gICAgICAgIGlmICh2di5pbkFzc2VtYmx5ICYmIHRoaXMuYXNzZW1ibHlDaG9pY2VzW3YuaWRdKSB7XG4gICAgICAgICAgdnYuY29sb3IgPSB0aGlzLmNhbmRpZGF0ZUJ5SWQodGhpcy5hc3NlbWJseUNob2ljZXNbdi5pZF0pLmNvbG9yO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnJlcG9zaXRpb25Wb3RlcnModHJ1ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5hcHBseUZ1bGNydW1SZXN1bHQocmVzKTtcbiAgICB0aGlzLmlzQW5pbWF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5hcmNzID0gW107XG4gICAgdGhpcy5maXJlQ29tcGxldGlvbihyZXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnRlclN0YWdlKHN0YWdlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByZXMgPSB0aGlzLmFjdGl2ZVJlc3VsdDtcbiAgICBpZiAoIXJlcykgcmV0dXJuO1xuICAgIHRoaXMuYW5pbVN0YWdlID0gc3RhZ2U7XG4gICAgdGhpcy5hbmltVGltZXIgPSAwO1xuXG4gICAgaWYgKHJlcy5hbGdvcml0aG0gPT09ICdmcHRwJykge1xuICAgICAgaWYgKHN0YWdlID09PSAwKSB7XG4gICAgICAgIHRoaXMuc3RhdHVzVGV4dCA9ICdGaXJzdC1QYXN0LVRoZS1Qb3N0OiBFYWNoIHZvdGVyIGNhc3RzIDEgc2luZ2xlIGJhbGxvdC4uLic7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdHVzQmFubmVyKHRoaXMuc3RhdHVzVGV4dCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU291bmQoJ3dob29zaCcpO1xuICAgICAgICB0aGlzLnNwYXduVm90ZXJUb0JhckFyY3MoKHYpID0+IFt2LnJhbmtpbmdbMF1dLCAwLjkpO1xuICAgICAgICB0aGlzLnRhcmdldENvdW50cyA9IHsgLi4ucmVzLmZpbmFsQ291bnRzIH07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNvbXBsZXRlV2l0aFdpbm5lcihyZXMpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChyZXMuYWxnb3JpdGhtID09PSAnYXBwcm92YWwnKSB7XG4gICAgICBpZiAoc3RhZ2UgPT09IDApIHtcbiAgICAgICAgdGhpcy5zdGF0dXNUZXh0ID0gJ0FwcHJvdmFsIFZvdGluZzogVm90ZXJzIGNoZWNrIEVWRVJZIG9wdGlvbiB0aGV5IGZpbmQgYWNjZXB0YWJsZSEnO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXR1c0Jhbm5lcih0aGlzLnN0YXR1c1RleHQpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNvdW5kKCd3aG9vc2gnKTtcbiAgICAgICAgdGhpcy5zcGF3blZvdGVyVG9CYXJBcmNzKCh2KSA9PiB2LmFwcHJvdmFscywgMS4xNSk7XG4gICAgICAgIHRoaXMudGFyZ2V0Q291bnRzID0geyAuLi5yZXMuZmluYWxDb3VudHMgfTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVXaXRoV2lubmVyKHJlcyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHJlcy5hbGdvcml0aG0gPT09ICdyY3YnICYmIHJlcy5yY3ZSb3VuZHMpIHtcbiAgICAgIGNvbnN0IHJvdW5kSWR4ID0gTWF0aC5mbG9vcihzdGFnZSAvIDIpO1xuICAgICAgY29uc3QgaXNUcmFuc2ZlclN1YnN0YWdlID0gc3RhZ2UgJSAyID09PSAxO1xuICAgICAgY29uc3Qgcm91bmQgPSByZXMucmN2Um91bmRzW3JvdW5kSWR4XTtcblxuICAgICAgaWYgKCFyb3VuZCkge1xuICAgICAgICB0aGlzLmNvbXBsZXRlV2l0aFdpbm5lcihyZXMpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICghaXNUcmFuc2ZlclN1YnN0YWdlKSB7XG4gICAgICAgIC8vIFNob3cgY3VycmVudCByb3VuZCB0YWxseVxuICAgICAgICB0aGlzLnRhcmdldENvdW50cyA9IHsgLi4ucm91bmQuY291bnRzIH07XG4gICAgICAgIGlmIChyb3VuZC5tYWpvcml0eVJlYWNoZWQpIHtcbiAgICAgICAgICBjb25zdCB3TmFtZSA9IHRoaXMuY2FuZGlkYXRlQnlJZChyb3VuZC5sZWFkZXIpLnNob3J0TmFtZTtcbiAgICAgICAgICB0aGlzLnN0YXR1c1RleHQgPSBgUm91bmQgJHtyb3VuZC5yb3VuZE51bWJlcn06ICR7d05hbWV9IGNyb3NzZXMgNTAlIG1ham9yaXR5IWA7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0dXNCYW5uZXIodGhpcy5zdGF0dXNUZXh0KTtcbiAgICAgICAgICB0aGlzLmNvbXBsZXRlV2l0aFdpbm5lcihyZXMpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc3RhdHVzVGV4dCA9IGBSb3VuZCAke3JvdW5kLnJvdW5kTnVtYmVyfTogTm9ib2R5IHJlYWNoZWQgNTAlIHlldC4gTG93ZXN0IG9wdGlvbiBpcyBlbGltaW5hdGVkLi4uYDtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXR1c0Jhbm5lcih0aGlzLnN0YXR1c1RleHQpO1xuICAgICAgICAgIGlmIChyb3VuZElkeCA9PT0gMCkge1xuICAgICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Tb3VuZCgnd2hvb3NoJyk7XG4gICAgICAgICAgICB0aGlzLnNwYXduVm90ZXJUb0JhckFyY3MoKHYpID0+IFt2LnJhbmtpbmdbMF1dLCAwLjc1KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAocm91bmQuZWxpbWluYXRlZCkge1xuICAgICAgICAvLyBFbGltaW5hdGlvbiArIGJhbGxvdCBjYXNjYWRlIHRyYW5zZmVyIVxuICAgICAgICBjb25zdCBlbGltU3BlYyA9IHRoaXMuY2FuZGlkYXRlQnlJZChyb3VuZC5lbGltaW5hdGVkKTtcbiAgICAgICAgdGhpcy5lbGltaW5hdGVkU2V0LmFkZChyb3VuZC5lbGltaW5hdGVkKTtcbiAgICAgICAgdGhpcy5zdGF0dXNUZXh0ID0gYCR7ZWxpbVNwZWMuc2hvcnROYW1lfSBlbGltaW5hdGVkIFx1MjE5MiAke3JvdW5kLnRyYW5zZmVycy5sZW5ndGh9IGJhbGxvdHMgY2FzY2FkZSB0byAybmQgY2hvaWNlcyFgO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXR1c0Jhbm5lcih0aGlzLnN0YXR1c1RleHQpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNvdW5kKCdlbGltaW5hdGUnKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Tb3VuZCgnd2hvb3NoJyk7XG5cbiAgICAgICAgLy8gU3Bhd24gYm9sZCBjdXJ2ZWQgdHJhbnNmZXIgcmliYm9ucyBmcm9tIGVsaW1pbmF0ZWQgYmFyIHRvIGRlc3RpbmF0aW9uIGJhcnNcbiAgICAgICAgY29uc3QgZnJvbVJlY3QgPSB0aGlzLmJhclJlY3RzW3JvdW5kLmVsaW1pbmF0ZWRdO1xuICAgICAgICByb3VuZC50cmFuc2ZlcnMuZm9yRWFjaCgodHIsIGkpID0+IHtcbiAgICAgICAgICBjb25zdCB0b1JlY3QgPSB0aGlzLmJhclJlY3RzW3RyLnRvXTtcbiAgICAgICAgICBjb25zdCB0b1NwZWMgPSB0aGlzLmNhbmRpZGF0ZUJ5SWQodHIudG8pO1xuICAgICAgICAgIGNvbnN0IG1pZFggPSAoZnJvbVJlY3QuY3ggKyB0b1JlY3QuY3gpICogMC41O1xuICAgICAgICAgIGNvbnN0IGFyY0xpZnQgPSBNYXRoLm1pbigxMTUsIDQ4ICsgTWF0aC5hYnModG9SZWN0LmN4IC0gZnJvbVJlY3QuY3gpICogMC4yNSk7XG4gICAgICAgICAgdGhpcy5hcmNzLnB1c2goe1xuICAgICAgICAgICAgeDA6IGZyb21SZWN0LmN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogZnJvbVJlY3QudyAqIDAuMzUsXG4gICAgICAgICAgICB5MDogZnJvbVJlY3QueSArIDE4LFxuICAgICAgICAgICAgY3g6IG1pZFgsXG4gICAgICAgICAgICBjeTogTWF0aC5taW4oZnJvbVJlY3QueSwgdG9SZWN0LnkpIC0gYXJjTGlmdCxcbiAgICAgICAgICAgIHgxOiB0b1JlY3QuY3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0b1JlY3QudyAqIDAuMzUsXG4gICAgICAgICAgICB5MTogdG9SZWN0LnkgKyAxOCxcbiAgICAgICAgICAgIGNvbG9yOiB0b1NwZWMuY29sb3IsXG4gICAgICAgICAgICBwcm9ncmVzczogMCxcbiAgICAgICAgICAgIHNwZWVkOiAxLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgICAgICBkZWxheTogKGkgLyBNYXRoLm1heCgxLCByb3VuZC50cmFuc2ZlcnMubGVuZ3RoKSkgKiAwLjMyLFxuICAgICAgICAgICAgd2lkdGg6IDMuMixcbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB2b3RlciBkb3QgY29sb3IgdG8gdGhlaXIgdHJhbnNmZXJyZWQgY2hvaWNlXG4gICAgICAgICAgY29uc3QgdnYgPSB0aGlzLnZvdGVyVmlzdWFscy5nZXQodHIudm90ZXJJZCk7XG4gICAgICAgICAgaWYgKHZ2KSB7XG4gICAgICAgICAgICB2di5jb2xvciA9IHRvU3BlYy5jb2xvcjtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChyZXMuYWxnb3JpdGhtID09PSAnYXNzZW1ibHknICYmIHJlcy5hc3NlbWJseVBoYXNlcyAmJiByZXMuYXNzZW1ibHlNZW1iZXJJZHMpIHtcbiAgICAgIGNvbnN0IHBoYXNlID0gcmVzLmFzc2VtYmx5UGhhc2VzW3N0YWdlXTtcbiAgICAgIGlmICghcGhhc2UpIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZVdpdGhXaW5uZXIocmVzKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmFzc2VtYmx5TWVtYmVySWRzID0gWy4uLnJlcy5hc3NlbWJseU1lbWJlcklkc107XG4gICAgICB0aGlzLmFzc2VtYmx5Q2hvaWNlcyA9IHsgLi4ucGhhc2UubWVtYmVyQ2hvaWNlcyB9O1xuICAgICAgdGhpcy50YXJnZXRBc3NlbWJseVJpbmdBbHBoYSA9IDE7XG4gICAgICB0aGlzLnRhcmdldENvdW50cyA9IHsgLi4ucGhhc2UuY291bnRzIH07XG4gICAgICB0aGlzLnN0YXR1c1RleHQgPSBgJHtwaGFzZS50aXRsZX06ICR7cGhhc2UuZGVzY3JpcHRpb259YDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdHVzQmFubmVyKHRoaXMuc3RhdHVzVGV4dCk7XG5cbiAgICAgIGlmIChzdGFnZSA9PT0gMCkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNvdW5kKCdhc3NlbWJseScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Tb3VuZCgnd2hvb3NoJyk7XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZvdGVycykge1xuICAgICAgICBjb25zdCB2diA9IHRoaXMudm90ZXJWaXN1YWxzLmdldCh2LmlkKTtcbiAgICAgICAgaWYgKCF2dikgY29udGludWU7XG4gICAgICAgIHZ2LmluQXNzZW1ibHkgPSB0aGlzLmFzc2VtYmx5TWVtYmVySWRzLmluY2x1ZGVzKHYuaWQpO1xuICAgICAgICB2di50YXJnZXRBbHBoYSA9IHZ2LmluQXNzZW1ibHkgPyAxIDogMC4yMjtcbiAgICAgICAgaWYgKHZ2LmluQXNzZW1ibHkgJiYgdGhpcy5hc3NlbWJseUNob2ljZXNbdi5pZF0pIHtcbiAgICAgICAgICB2di5jb2xvciA9IHRoaXMuY2FuZGlkYXRlQnlJZCh0aGlzLmFzc2VtYmx5Q2hvaWNlc1t2LmlkXSkuY29sb3I7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucmVwb3NpdGlvblZvdGVycyhmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blZvdGVyVG9CYXJBcmNzKFxuICAgIHBpY2tzRm9yVm90ZXI6ICh2OiBWb3RlcikgPT4gQ2FuZGlkYXRlSWRbXSxcbiAgICBkdXJhdGlvblNjYWxlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hcmNzID0gW107XG4gICAgLy8gU2FtcGxlIHVwIHRvIDgwIGNyaXNwIGFyY3Mgc28gYW5pbWF0aW9uIGZlZWxzIGxpdmVseSB3aXRob3V0IGNsdXR0ZXJcbiAgICBjb25zdCBzdGVwID0gdGhpcy52b3RlcnMubGVuZ3RoID4gNjAgPyAyIDogMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMudm90ZXJzLmxlbmd0aDsgaSArPSBzdGVwKSB7XG4gICAgICBjb25zdCB2ID0gdGhpcy52b3RlcnNbaV07XG4gICAgICBjb25zdCB2diA9IHRoaXMudm90ZXJWaXN1YWxzLmdldCh2LmlkKTtcbiAgICAgIGlmICghdnYpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcGlja3MgPSBwaWNrc0ZvclZvdGVyKHYpO1xuICAgICAgZm9yIChjb25zdCBjYW5kSWQgb2YgcGlja3MpIHtcbiAgICAgICAgY29uc3QgYnIgPSB0aGlzLmJhclJlY3RzW2NhbmRJZF07XG4gICAgICAgIGNvbnN0IHNwZWMgPSB0aGlzLmNhbmRpZGF0ZUJ5SWQoY2FuZElkKTtcbiAgICAgICAgdGhpcy5hcmNzLnB1c2goe1xuICAgICAgICAgIHgwOiB2di54LFxuICAgICAgICAgIHkwOiB2di55LFxuICAgICAgICAgIGN4OiAodnYueCArIGJyLmN4KSAqIDAuNSxcbiAgICAgICAgICBjeTogTWF0aC5taW4odnYueSwgYnIueSkgLSAyNCxcbiAgICAgICAgICB4MTogYnIuY3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBici53ICogMC40LFxuICAgICAgICAgIHkxOiBici55ICsgMTQsXG4gICAgICAgICAgY29sb3I6IHNwZWMuY29sb3IsXG4gICAgICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICAgICAgc3BlZWQ6ICgxLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCkgLyBkdXJhdGlvblNjYWxlLFxuICAgICAgICAgIGRlbGF5OiBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgICB3aWR0aDogcGlja3MubGVuZ3RoID4gMSA/IDEuOCA6IDIuMyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVdpdGhXaW5uZXIocmVzOiBBbGdvcml0aG1SZXN1bHQpOiB2b2lkIHtcbiAgICB0aGlzLndpbm5lcklkID0gcmVzLndpbm5lcklkO1xuICAgIHRoaXMudGFyZ2V0Q291bnRzID0geyAuLi5yZXMuZmluYWxDb3VudHMgfTtcbiAgICB0aGlzLmlzQW5pbWF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5hcHBseUZ1bGNydW1SZXN1bHQocmVzKTtcblxuICAgIGNvbnN0IHdTcGVjID0gdGhpcy5jYW5kaWRhdGVCeUlkKHJlcy53aW5uZXJJZCk7XG4gICAgdGhpcy5zdGF0dXNUZXh0ID0gYFdpbm5lcjogJHt3U3BlYy5pY29ufSAke3dTcGVjLm5hbWV9ICgke3Jlcy53aW5uaW5nTWV0cmljUGN0fSUpIFx1MjAxNCAke3Jlcy50YWtlYXdheX1gO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdHVzQmFubmVyKHRoaXMuc3RhdHVzVGV4dCk7XG5cbiAgICBpZiAocmVzLmNvbnNlbnN1c1Njb3JlID49IDY4KSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNvdW5kKCdjb25zZW5zdXMnKTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya2xlcyh0aGlzLmJhclJlY3RzW3Jlcy53aW5uZXJJZF0sIHdTcGVjLmNvbG9yLCAyNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU291bmQoJ3dpbm5lcicpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrbGVzKHRoaXMuYmFyUmVjdHNbcmVzLndpbm5lcklkXSwgd1NwZWMuY29sb3IsIDEyKTtcbiAgICB9XG5cbiAgICB0aGlzLmZpcmVDb21wbGV0aW9uKHJlcyk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5RnVsY3J1bVJlc3VsdChyZXM6IEFsZ29yaXRobVJlc3VsdCk6IHZvaWQge1xuICAgIHRoaXMuZGlzcGxheWVkUmVncmV0ID0gcmVzLnZvdGVyUmVncmV0O1xuICAgIHRoaXMuZGlzcGxheWVkQ29uc2Vuc3VzID0gcmVzLmNvbnNlbnN1c1Njb3JlO1xuICAgIC8vIFRpbHQgaW4gWy0xLCAxXTogaGlnaCBwb2xhcml6YXRpb24gdGlsdHMgbGVmdCAoLSksIGhpZ2ggY29uc2Vuc3VzIHRpbHRzIHJpZ2h0ICgrKVxuICAgIGNvbnN0IGJhbGFuY2UgPSAocmVzLmNvbnNlbnN1c1Njb3JlIC0gcmVzLnBvbGFyaXphdGlvblNjb3JlKSAvIDEwMDtcbiAgICB0aGlzLnRhcmdldFRpbHQgPSBNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgYmFsYW5jZSAqIDEuMTUpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya2xlcyhiYXI6IEJhclJlY3QsIGNvbG9yOiBzdHJpbmcsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwYWxldHRlID0gW2NvbG9yLCAnI0U2QTgzMicsICcjNDNCQzkzJywgJyM1N0E4RTgnLCAnIzlBODRFOCddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAtTWF0aC5QSSAqICgwLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuNyk7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHg6IGJhci5jeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGJhci53ICogMC42LFxuICAgICAgICB5OiBiYXIueSArIDEyLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDM1LFxuICAgICAgICBzaXplOiAzLjUgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgICAgY29sb3I6IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgICAgcm90OiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSxcbiAgICAgICAgdnJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmlyZUNvbXBsZXRpb24ocmVzOiBBbGdvcml0aG1SZXN1bHQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY29tcGxldGVkQ2FsbGJhY2tGaXJlZCkge1xuICAgICAgdGhpcy5jb21wbGV0ZWRDYWxsYmFja0ZpcmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQW5pbWF0aW9uQ29tcGxldGUocmVzKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWREdDtcblxuICAgIC8vIFNtb290aGx5IGFuaW1hdGUgdGFsbHkgYmFyc1xuICAgIGZvciAoY29uc3QgaWQgb2YgQ0FORElEQVRFUykge1xuICAgICAgY29uc3QgZGlmZiA9IHRoaXMudGFyZ2V0Q291bnRzW2lkXSAtIHRoaXMuZGlzcGxheUNvdW50c1tpZF07XG4gICAgICB0aGlzLmRpc3BsYXlDb3VudHNbaWRdICs9IGRpZmYgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA4LjUpO1xuICAgIH1cblxuICAgIC8vIFNwcmluZyBwaHlzaWNzIGZvciB0aGUgQmFsYW5jZSBTY2FsZSBGdWxjcnVtXG4gICAgY29uc3Qgc3ByaW5nSyA9IDI2O1xuICAgIGNvbnN0IGRhbXBpbmcgPSA2LjI7XG4gICAgY29uc3QgYWNjID0gKHRoaXMudGFyZ2V0VGlsdCAtIHRoaXMuZnVsY3J1bVRpbHQpICogc3ByaW5nSyAtIHRoaXMuZnVsY3J1bVZlbCAqIGRhbXBpbmc7XG4gICAgdGhpcy5mdWxjcnVtVmVsICs9IGFjYyAqIGNsYW1wZWREdDtcbiAgICB0aGlzLmZ1bGNydW1UaWx0ICs9IHRoaXMuZnVsY3J1bVZlbCAqIGNsYW1wZWREdDtcblxuICAgIC8vIEFzc2VtYmx5IHJpbmcgYWxwaGFcbiAgICB0aGlzLmFzc2VtYmx5UmluZ0FscGhhICs9XG4gICAgICAodGhpcy50YXJnZXRBc3NlbWJseVJpbmdBbHBoYSAtIHRoaXMuYXNzZW1ibHlSaW5nQWxwaGEpICpcbiAgICAgIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDYpO1xuXG4gICAgLy8gTW92ZSB2b3RlciBkb3RzIHNtb290aGx5XG4gICAgY29uc3QgbGVycCA9IE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDcpO1xuICAgIGZvciAoY29uc3QgdnYgb2YgdGhpcy52b3RlclZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHZ2LnggKz0gKHZ2LnRhcmdldFggLSB2di54KSAqIGxlcnA7XG4gICAgICB2di55ICs9ICh2di50YXJnZXRZIC0gdnYueSkgKiBsZXJwO1xuICAgICAgdnYucmFkaXVzICs9ICh2di50YXJnZXRSYWRpdXMgLSB2di5yYWRpdXMpICogbGVycDtcbiAgICAgIHZ2LmFscGhhICs9ICh2di50YXJnZXRBbHBoYSAtIHZ2LmFscGhhKSAqIGxlcnA7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGJhbGxvdCBmbG93IGFyY3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5hcmNzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5hcmNzW2ldO1xuICAgICAgaWYgKGEuZGVsYXkgPiAwKSB7XG4gICAgICAgIGEuZGVsYXkgLT0gY2xhbXBlZER0O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGEucHJvZ3Jlc3MgKz0gYS5zcGVlZCAqIGNsYW1wZWREdDtcbiAgICAgIGlmIChhLnByb2dyZXNzID49IDEuMjUpIHtcbiAgICAgICAgdGhpcy5hcmNzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3BhcmtsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtsZXNbaV07XG4gICAgICBzLmxpZmUgKz0gY2xhbXBlZER0O1xuICAgICAgcy54ICs9IHMudnggKiBjbGFtcGVkRHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGNsYW1wZWREdDtcbiAgICAgIHMudnkgKz0gMjIwICogY2xhbXBlZER0O1xuICAgICAgcy5yb3QgKz0gcy52cm90ICogY2xhbXBlZER0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBhbGdvcml0aG0gYW5pbWF0aW9uIHN0YWdlc1xuICAgIGlmICh0aGlzLmlzQW5pbWF0aW5nICYmIHRoaXMuYWN0aXZlUmVzdWx0KSB7XG4gICAgICB0aGlzLmFuaW1UaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgICBjb25zdCBzdGFnZUR1cmF0aW9uID0gdGhpcy5nZXRTdGFnZUR1cmF0aW9uKHRoaXMuYWN0aXZlUmVzdWx0LCB0aGlzLmFuaW1TdGFnZSk7XG4gICAgICBpZiAodGhpcy5hbmltVGltZXIgPj0gc3RhZ2VEdXJhdGlvbikge1xuICAgICAgICB0aGlzLmVudGVyU3RhZ2UodGhpcy5hbmltU3RhZ2UgKyAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFN0YWdlRHVyYXRpb24ocmVzOiBBbGdvcml0aG1SZXN1bHQsIHN0YWdlOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGlmIChyZXMuYWxnb3JpdGhtID09PSAnZnB0cCcpIHJldHVybiAxLjE1O1xuICAgIGlmIChyZXMuYWxnb3JpdGhtID09PSAnYXBwcm92YWwnKSByZXR1cm4gMS4zO1xuICAgIGlmIChyZXMuYWxnb3JpdGhtID09PSAncmN2Jykge1xuICAgICAgcmV0dXJuIHN0YWdlICUgMiA9PT0gMCA/IDEuMTUgOiAxLjI1O1xuICAgIH1cbiAgICAvLyBDaXRpemVuIGFzc2VtYmx5OiAzIGRlbGliZXJhdGlvbiBwaGFzZXNcbiAgICByZXR1cm4gMS4zNTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIHRoaXMuZHJhd1BhcGVyQmFja2dyb3VuZChjdHgpO1xuICAgIHRoaXMuZHJhd0JhbGFuY2VGdWxjcnVtKGN0eCk7XG4gICAgdGhpcy5kcmF3RWxlY3RvcmF0ZUZpZWxkKGN0eCk7XG4gICAgdGhpcy5kcmF3QXNzZW1ibHlSaW5nKGN0eCk7XG4gICAgdGhpcy5kcmF3Vm90ZXJzKGN0eCk7XG4gICAgdGhpcy5kcmF3Rmxvd0FyY3MoY3R4KTtcbiAgICB0aGlzLmRyYXdUYWxseUJhcnMoY3R4KTtcbiAgICB0aGlzLmRyYXdTcGFya2xlcyhjdHgpO1xuICAgIHRoaXMuZHJhd0hvdmVyZWRCYWxsb3RUb29sdGlwKGN0eCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFwZXJCYWNrZ3JvdW5kKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkJGOEYzJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gU3VidGxlIGVkaXRvcmlhbCBkb3QgZ3JpZFxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMzAsIDExOCwgMTAwLCAwLjE0KSc7XG4gICAgY29uc3Qgc3BhY2luZyA9IDIyO1xuICAgIGZvciAobGV0IHggPSAxNDsgeCA8IHRoaXMud2lkdGg7IHggKz0gc3BhY2luZykge1xuICAgICAgZm9yIChsZXQgeSA9IDE0OyB5IDwgdGhpcy5oZWlnaHQ7IHkgKz0gc3BhY2luZykge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoeCwgeSwgMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhbGFuY2VGdWxjcnVtKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuaGVpZ2h0IDwgNDIwO1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBiYXNlWSA9IGNvbXBhY3QgPyA1NCA6IDY4O1xuICAgIGNvbnN0IGJlYW1IYWxmID0gTWF0aC5taW4oMTg1LCBNYXRoLm1heCgxMDgsIHRoaXMud2lkdGggKiAwLjI1KSk7XG5cbiAgICAvLyBTb2Z0IGNhcmQgcGxhdGUgYmVoaW5kIHNjYWxlXG4gICAgY29uc3QgcGxhdGVXID0gYmVhbUhhbGYgKiAyICsgMTI0O1xuICAgIGNvbnN0IHBsYXRlSCA9IGNvbXBhY3QgPyA1NCA6IDY4O1xuICAgIGNvbnN0IHBsYXRlWCA9IE1hdGgubWF4KDEwLCBjeCAtIHBsYXRlVyAvIDIpO1xuICAgIGNvbnN0IHBsYXRlWSA9IDY7XG4gICAgY29uc3QgY2xhbXBlZFBsYXRlVyA9IE1hdGgubWluKHRoaXMud2lkdGggLSAyMCwgcGxhdGVXKTtcblxuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcGxhdGVYLCBwbGF0ZVksIGNsYW1wZWRQbGF0ZVcsIHBsYXRlSCwgMTQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjg4KSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0U2REZEMyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBGdWxjcnVtIHRyaWFuZ2xlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGJhc2VZIC0gMTYpO1xuICAgIGN0eC5saW5lVG8oY3ggLSAxMiwgYmFzZVkgKyAyKTtcbiAgICBjdHgubGluZVRvKGN4ICsgMTIsIGJhc2VZICsgMik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Q5OUIyQic7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFRpbHRpbmcgYmVhbVxuICAgIGNvbnN0IGFuZ2xlID0gLXRoaXMuZnVsY3J1bVRpbHQgKiAwLjE0OyAvLyArY29uc2Vuc3VzIGxpZnRzIHJpZ2h0IG9yIHRpbHRzIHNtb290aGx5XG4gICAgY29uc3QgbHggPSBjeCAtIE1hdGguY29zKGFuZ2xlKSAqIGJlYW1IYWxmO1xuICAgIGNvbnN0IGx5ID0gYmFzZVkgLSAxNiAtIE1hdGguc2luKGFuZ2xlKSAqIGJlYW1IYWxmO1xuICAgIGNvbnN0IHJ4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiBiZWFtSGFsZjtcbiAgICBjb25zdCByeSA9IGJhc2VZIC0gMTYgKyBNYXRoLnNpbihhbmdsZSkgKiBiZWFtSGFsZjtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGx4LCBseSk7XG4gICAgY3R4LmxpbmVUbyhyeCwgcnkpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjM0I0MjUyJztcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUGl2b3QgZG90XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGJhc2VZIC0gMTYsIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZERjknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzQjQyNTInO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTGVmdCBQYW46IFBvbGFyaXphdGlvblxuICAgIGNvbnN0IGxlZnRIaWdobGlnaHQgPSB0aGlzLmZ1bGNydW1UaWx0IDwgLTAuMTU7XG4gICAgdGhpcy5kcmF3U2NhbGVQYW4oXG4gICAgICBjdHgsXG4gICAgICBseCxcbiAgICAgIGx5LFxuICAgICAgJ1BPTEFSSVpBVElPTicsXG4gICAgICBsZWZ0SGlnaGxpZ2h0ID8gJyNFQzc2NkInIDogJyNDOUJCQUUnLFxuICAgICAgbGVmdEhpZ2hsaWdodCA/ICcjOEIyOTIyJyA6ICcjNkE2RTc4JyxcbiAgICAgIGNvbXBhY3RcbiAgICApO1xuXG4gICAgLy8gUmlnaHQgUGFuOiBDb25zZW5zdXNcbiAgICBjb25zdCByaWdodEhpZ2hsaWdodCA9IHRoaXMuZnVsY3J1bVRpbHQgPiAwLjE1O1xuICAgIHRoaXMuZHJhd1NjYWxlUGFuKFxuICAgICAgY3R4LFxuICAgICAgcngsXG4gICAgICByeSxcbiAgICAgICdDT05TRU5TVVMnLFxuICAgICAgcmlnaHRIaWdobGlnaHQgPyAnIzQzQkM5MycgOiAnI0M5QkJBRScsXG4gICAgICByaWdodEhpZ2hsaWdodCA/ICcjMTQ1RDQ1JyA6ICcjNkE2RTc4JyxcbiAgICAgIGNvbXBhY3RcbiAgICApO1xuXG4gICAgLy8gQ2VudGVyIG1pY3JvIGxhYmVsXG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEwIDogMTF9cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2QTZFNzgnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICB0aGlzLndpbm5lcklkXG4gICAgICAgID8gYENPTlNFTlNVUyAke3RoaXMuZGlzcGxheWVkQ29uc2Vuc3VzfSUgXHUyMDIyIFJFR1JFVCAke3RoaXMuZGlzcGxheWVkUmVncmV0fSVgXG4gICAgICAgIDogJ0JBTEFOQ0UgU0NBTEUgRlVMQ1JVTScsXG4gICAgICBjeCxcbiAgICAgIHBsYXRlWSArIDE3XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NjYWxlUGFuKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBhY2NlbnQ6IHN0cmluZyxcbiAgICB0ZXh0Q29sb3I6IHN0cmluZyxcbiAgICBjb21wYWN0OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIC8vIFBhbiBwaWxsXG4gICAgY29uc3QgcHcgPSBjb21wYWN0ID8gODQgOiA5NjtcbiAgICBjb25zdCBwaCA9IGNvbXBhY3QgPyAyMCA6IDIyO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgeCAtIHB3IC8gMiwgeSAtIHBoIC8gMiwgcHcsIHBoLCAxMSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGRkZGJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjY2VudDtcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gOSA6IDEwfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHRleHRDb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgeCwgeSArIDAuNSk7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdhbHBoYWJldGljJztcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0VsZWN0b3JhdGVGaWVsZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IGYgPSB0aGlzLmZpZWxkUmVjdDtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGYueCwgZi55LCBmLncsIGYuaCwgMTYpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjcyKSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0U2REZEMyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgY2x1c3RlciBoZWFkZXIgcGlsbCBsYWJlbHMgd2hlbiBhc3NlbWJseSByaW5nIGlzbid0IGRvbWluYXRpbmdcbiAgICBpZiAodGhpcy5hc3NlbWJseVJpbmdBbHBoYSA8IDAuNikge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDEgLSB0aGlzLmFzc2VtYmx5UmluZ0FscGhhO1xuICAgICAgY3R4LmZvbnQgPSAnNjAwIDExcHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzZBNzE4MCc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICBgMTAwIFZvdGVycyBcdTIwMjIgJHt0aGlzLnNjZW5hcmlvLnRvd25OYW1lfSAoaG92ZXIgb3IgdGFwIGFueSBkb3QgdG8gaW5zcGVjdCBiYWxsb3QpYCxcbiAgICAgICAgZi54ICsgMTQsXG4gICAgICAgIGYueSArIDE4XG4gICAgICApO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBc3NlbWJseVJpbmcoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hc3NlbWJseVJpbmdBbHBoYSA8PSAwLjAyKSByZXR1cm47XG4gICAgY29uc3QgcGFkVG9wID0gMjQ7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDQwLCB0aGlzLmZpZWxkUmVjdC5oIC0gcGFkVG9wIC0gOCk7XG4gICAgY29uc3QgY3ggPSB0aGlzLmZpZWxkUmVjdC54ICsgdGhpcy5maWVsZFJlY3QudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuZmllbGRSZWN0LnkgKyBwYWRUb3AgKyB1c2FibGVIICogMC41O1xuICAgIGNvbnN0IHJpbmdSID0gTWF0aC5taW4odGhpcy5maWVsZFJlY3QudyAqIDAuMjQsIHVzYWJsZUggKiAwLjQpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSB0aGlzLmFzc2VtYmx5UmluZ0FscGhhO1xuXG4gICAgLy8gU29mdCBnbG93aW5nIGRlbGliZXJhdGlvbiB0YWJsZSBjaXJjbGVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHJpbmdSICsgMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU0LCAyNDYsIDIyNiwgMC43NSknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNFNkE4MzInO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNV0pO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gRGlhbG9ndWUgY2hvcmRzIGNvbm5lY3RpbmcgYXNzZW1ibHkgbWVtYmVyc1xuICAgIGlmICh0aGlzLmFzc2VtYmx5TWVtYmVySWRzLmxlbmd0aCA+IDEpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMCwgMTY4LCA1MCwgMC4yNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYXNzZW1ibHlNZW1iZXJJZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMudm90ZXJWaXN1YWxzLmdldCh0aGlzLmFzc2VtYmx5TWVtYmVySWRzW2ldKTtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMudm90ZXJWaXN1YWxzLmdldChcbiAgICAgICAgICB0aGlzLmFzc2VtYmx5TWVtYmVySWRzWyhpICsgNCkgJSB0aGlzLmFzc2VtYmx5TWVtYmVySWRzLmxlbmd0aF1cbiAgICAgICAgKTtcbiAgICAgICAgaWYgKGEgJiYgYikge1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHgubW92ZVRvKGEueCwgYS55KTtcbiAgICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjeCwgY3ksIGIueCwgYi55KTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgbGFiZWxcbiAgICBjb25zdCBzbWFsbFJpbmcgPSByaW5nUiA8IDQ2O1xuICAgIGN0eC5mb250ID0gYDcwMCAke3NtYWxsUmluZyA/IDkgOiAxMn1weCBcIlNwZWN0cmFsXCIsIHNlcmlmYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3QTUxMEEnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ0NJVElaRU4nLCBjeCwgY3kgLSAoc21hbGxSaW5nID8gMiA6IDQpKTtcbiAgICBjdHguZmlsbFRleHQoJ0FTU0VNQkxZJywgY3gsIGN5ICsgKHNtYWxsUmluZyA/IDggOiAxMSkpO1xuICAgIGlmICghc21hbGxSaW5nKSB7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOUE2RDFCJztcbiAgICAgIGN0eC5maWxsVGV4dCgnMTUgUkFORE9NIENJVElaRU5TJywgY3gsIGN5ICsgMjUpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdWb3RlcnMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHZ2IG9mIHRoaXMudm90ZXJWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBicmVhdGhlID0gTWF0aC5zaW4odGhpcy50aW1lICogMi4yICsgdnYucHVsc2VQaGFzZSkgKiAwLjQ1O1xuICAgICAgY29uc3QgciA9IE1hdGgubWF4KDMsIHZ2LnJhZGl1cyArIGJyZWF0aGUpO1xuICAgICAgY29uc3QgaXNIb3ZlciA9IHZ2LmlkID09PSB0aGlzLmhvdmVyZWRWb3RlcklkO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gdnYuYWxwaGE7XG5cbiAgICAgIGlmIChpc0hvdmVyIHx8IHZ2LmluQXNzZW1ibHkpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHZ2LngsIHZ2LnksIHIgKyAzLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzSG92ZXJcbiAgICAgICAgICA/ICdyZ2JhKDQzLCA0OCwgNTgsIDAuMjIpJ1xuICAgICAgICAgIDogJ3JnYmEoMjMwLCAxNjgsIDUwLCAwLjI4KSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModnYueCwgdnYueSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHZ2LmNvbG9yO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNIb3ZlciA/ICcjMkIzMDNBJyA6ICcjRkZGRkZGJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyID8gMi4yIDogMS40O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGbG93QXJjcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFyY3MubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmFyY3MpIHtcbiAgICAgIGlmIChhLmRlbGF5ID4gMCkgY29udGludWU7XG4gICAgICBjb25zdCB0RW5kID0gTWF0aC5taW4oMSwgYS5wcm9ncmVzcyk7XG4gICAgICBjb25zdCB0U3RhcnQgPSBNYXRoLm1heCgwLCBhLnByb2dyZXNzIC0gMC40NSk7XG4gICAgICBpZiAodEVuZCA8PSB0U3RhcnQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBmYWRlID0gYS5wcm9ncmVzcyA+IDEgPyBNYXRoLm1heCgwLCAxIC0gKGEucHJvZ3Jlc3MgLSAxKSAqIDQpIDogMC44NTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGEuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBmYWRlO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGEud2lkdGg7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gMTI7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8PSBzdGVwczsgcysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0U3RhcnQgKyAoKHRFbmQgLSB0U3RhcnQpICogcykgLyBzdGVwcztcbiAgICAgICAgY29uc3QgaW52ID0gMSAtIHQ7XG4gICAgICAgIGNvbnN0IHB4ID0gaW52ICogaW52ICogYS54MCArIDIgKiBpbnYgKiB0ICogYS5jeCArIHQgKiB0ICogYS54MTtcbiAgICAgICAgY29uc3QgcHkgPSBpbnYgKiBpbnYgKiBhLnkwICsgMiAqIGludiAqIHQgKiBhLmN5ICsgdCAqIHQgKiBhLnkxO1xuICAgICAgICBpZiAocyA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gTGVhZGluZyBnbG93aW5nIGJhbGxvdCBkcm9wbGV0XG4gICAgICBpZiAoYS5wcm9ncmVzcyA8PSAxKSB7XG4gICAgICAgIGNvbnN0IGludiA9IDEgLSB0RW5kO1xuICAgICAgICBjb25zdCBoeCA9IGludiAqIGludiAqIGEueDAgKyAyICogaW52ICogdEVuZCAqIGEuY3ggKyB0RW5kICogdEVuZCAqIGEueDE7XG4gICAgICAgIGNvbnN0IGh5ID0gaW52ICogaW52ICogYS55MCArIDIgKiBpbnYgKiB0RW5kICogYS5jeSArIHRFbmQgKiB0RW5kICogYS55MTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGh4LCBoeSwgYS53aWR0aCAqIDEuMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGEuY29sb3I7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUYWxseUJhcnMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5oZWlnaHQgPCA0MjA7XG4gICAgY29uc3Qgc2hvd01ham9yaXR5TGluZSA9IHRoaXMuYWN0aXZlQWxnbyA9PT0gJ2ZwdHAnIHx8IHRoaXMuYWN0aXZlQWxnbyA9PT0gJ3Jjdic7XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIENBTkRJREFURVMpIHtcbiAgICAgIGNvbnN0IGJyID0gdGhpcy5iYXJSZWN0c1tpZF07XG4gICAgICBjb25zdCBzcGVjID0gdGhpcy5jYW5kaWRhdGVCeUlkKGlkKTtcbiAgICAgIGNvbnN0IHZhbCA9IHRoaXMuZGlzcGxheUNvdW50c1tpZF07XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKCh2YWwgLyBNYXRoLm1heCgxLCB0aGlzLm1heENvdW50KSkgKiAxMDApO1xuICAgICAgY29uc3QgZmlsbFJhdGlvID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdmFsIC8gTWF0aC5tYXgoMSwgdGhpcy5tYXhDb3VudCkpKTtcbiAgICAgIGNvbnN0IGlzRWxpbSA9IHRoaXMuZWxpbWluYXRlZFNldC5oYXMoaWQpO1xuICAgICAgY29uc3QgaXNXaW5uZXIgPSB0aGlzLndpbm5lcklkID09PSBpZDtcblxuICAgICAgLy8gT3V0ZXIgcGFzdGVsIGNhcmRcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYnIueCwgYnIueSwgYnIudywgYnIuaCwgMTQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzRWxpbSA/ICcjRjNFRkVBJyA6ICcjRkZGRkZGJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1dpbm5lciA/ICcjRTZBODMyJyA6IGlzRWxpbSA/ICcjRDlEMkM4JyA6ICcjRTZERkQzJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1dpbm5lciA/IDMgOiAxLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIGJhciBjaGFydCB0cmFja1xuICAgICAgY29uc3QgaGVhZGVySCA9IGNvbXBhY3QgPyAyNCA6IDI4O1xuICAgICAgY29uc3QgZm9vdGVySCA9IGNvbXBhY3QgPyAyNiA6IDMyO1xuICAgICAgY29uc3QgdHJhY2tYID0gYnIueCArIDEwO1xuICAgICAgY29uc3QgdHJhY2tZID0gYnIueSArIGhlYWRlckg7XG4gICAgICBjb25zdCB0cmFja1cgPSBici53IC0gMjA7XG4gICAgICBjb25zdCB0cmFja0ggPSBNYXRoLm1heCgyOCwgYnIuaCAtIGhlYWRlckggLSBmb290ZXJIKTtcblxuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB0cmFja1gsIHRyYWNrWSwgdHJhY2tXLCB0cmFja0gsIDgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzRWxpbSA/ICcjRUFFNERDJyA6IHNwZWMuc29mdENvbG9yO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZmlsbGVkIGJhciBmcm9tIGJvdHRvbVxuICAgICAgY29uc3QgZmlsbEggPSBNYXRoLm1heCgwLCBmaWxsUmF0aW8gKiB0cmFja0gpO1xuICAgICAgaWYgKGZpbGxIID4gMSkge1xuICAgICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHRyYWNrWCwgdHJhY2tZICsgdHJhY2tIIC0gZmlsbEgsIHRyYWNrVywgZmlsbEgsIDgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNFbGltID8gJyNDOUMyQjgnIDogc3BlYy5jb2xvcjtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgLy8gNTAlIG1ham9yaXR5IGRhc2hlZCB0aHJlc2hvbGQgbGluZVxuICAgICAgaWYgKHNob3dNYWpvcml0eUxpbmUpIHtcbiAgICAgICAgY29uc3QgbWFqWSA9IHRyYWNrWSArIHRyYWNrSCAqIDAuNTtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHRyYWNrWCArIDIsIG1halkpO1xuICAgICAgICBjdHgubGluZVRvKHRyYWNrWCArIHRyYWNrVyAtIDIsIG1halkpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0MywgNDgsIDU4LCAwLjM1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBQZXJjZW50YWdlIC8gY291bnQgbGFiZWwgaW5zaWRlIHRvcCBoZWFkZXJcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNFbGltID8gJyM4Qjg1N0MnIDogc3BlYy5kYXJrQ29sb3I7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjb25zdCBjb3VudFRleHQgPVxuICAgICAgICB0aGlzLm1heENvdW50ID09PSAxNVxuICAgICAgICAgID8gYCR7TWF0aC5yb3VuZCh2YWwpfS8xNSAoJHtwY3R9JSlgXG4gICAgICAgICAgOiBgJHtwY3R9JWA7XG4gICAgICBjdHguZmlsbFRleHQoY291bnRUZXh0LCBici5jeCwgYnIueSArIChjb21wYWN0ID8gMTcgOiAyMCkpO1xuXG4gICAgICAvLyBXaW5uZXIgY3Jvd24gb3IgRWxpbWluYXRlZCBzdGFtcFxuICAgICAgaWYgKGlzV2lubmVyKSB7XG4gICAgICAgIGNvbnN0IGJhZGdlVyA9IE1hdGgubWluKGJyLncgLSAxNCwgODYpO1xuICAgICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJyLmN4IC0gYmFkZ2VXIC8gMiwgdHJhY2tZICsgNiwgYmFkZ2VXLCAyMCwgMTApO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNFNkE4MzInO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZGRkYnO1xuICAgICAgICBjdHguZmlsbFRleHQoJ1x1MjYwNSBXSU5ORVInLCBici5jeCwgdHJhY2tZICsgMTkpO1xuICAgICAgfSBlbHNlIGlmIChpc0VsaW0pIHtcbiAgICAgICAgY29uc3QgYmFkZ2VXID0gTWF0aC5taW4oYnIudyAtIDE0LCA4NCk7XG4gICAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYnIuY3ggLSBiYWRnZVcgLyAyLCB0cmFja1kgKyB0cmFja0ggKiAwLjUgLSAxMCwgYmFkZ2VXLCAyMCwgOCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0MywgNDgsIDU4LCAwLjcyKSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCA5cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGRkZGJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCdFTElNSU5BVEVEJywgYnIuY3gsIHRyYWNrWSArIHRyYWNrSCAqIDAuNSArIDMpO1xuICAgICAgfVxuXG4gICAgICAvLyBCb3R0b20gY2FuZGlkYXRlIG5hbWVcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEyfXB4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNFbGltID8gJyM4RTg4ODAnIDogJyMyQjMwM0EnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY29uc3QgbGFiZWwgPSBgJHtzcGVjLmljb259ICR7c3BlYy5zaG9ydE5hbWV9YDtcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgYnIuY3gsIGJyLnkgKyBici5oIC0gKGNvbXBhY3QgPyA5IDogMTEpLCBici53IC0gMTApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwYXJrbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHMubGlmZSAvIHMubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHgudHJhbnNsYXRlKHMueCwgcy55KTtcbiAgICAgIGN0eC5yb3RhdGUocy5yb3QpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguZmlsbFJlY3QoLXMuc2l6ZSAvIDIsIC1zLnNpemUgLyAyLCBzLnNpemUsIHMuc2l6ZSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hvdmVyZWRCYWxsb3RUb29sdGlwKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaG92ZXJlZFZvdGVySWQgPT09IG51bGwpIHJldHVybjtcbiAgICBjb25zdCB2b3RlciA9IHRoaXMudm90ZXJzLmZpbmQoKHYpID0+IHYuaWQgPT09IHRoaXMuaG92ZXJlZFZvdGVySWQpO1xuICAgIGNvbnN0IHZ2ID0gdGhpcy52b3RlclZpc3VhbHMuZ2V0KHRoaXMuaG92ZXJlZFZvdGVySWQpO1xuICAgIGlmICghdm90ZXIgfHwgIXZ2KSByZXR1cm47XG5cbiAgICBjb25zdCBjYXJkVyA9IDE5NjtcbiAgICBjb25zdCBjYXJkSCA9IDEwNDtcbiAgICBsZXQgdHggPSB2di54ICsgMTQ7XG4gICAgbGV0IHR5ID0gdnYueSAtIGNhcmRIIC8gMjtcbiAgICBpZiAodHggKyBjYXJkVyA+IHRoaXMud2lkdGggLSAxMCkgdHggPSB2di54IC0gY2FyZFcgLSAxNDtcbiAgICBpZiAodHkgPCAxMCkgdHkgPSAxMDtcbiAgICBpZiAodHkgKyBjYXJkSCA+IHRoaXMuaGVpZ2h0IC0gMTApIHR5ID0gdGhpcy5oZWlnaHQgLSBjYXJkSCAtIDEwO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHR4LCB0eSwgY2FyZFcsIGNhcmRILCAxMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjUzLCAyNDksIDAuOTcpJztcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSg0MywgNDgsIDU4LCAwLjE2KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDQ7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNEOUNGQzAnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyMyQjMwM0EnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KGBWT1RFUiAjJHt2b3Rlci5pZH0gQkFMTE9UYCwgdHggKyAxMiwgdHkgKyAxOSk7XG5cbiAgICB2b3Rlci5yYW5raW5nLmZvckVhY2goKGNpZCwgaSkgPT4ge1xuICAgICAgY29uc3Qgc3BlYyA9IHRoaXMuY2FuZGlkYXRlQnlJZChjaWQpO1xuICAgICAgY29uc3QgeSA9IHR5ICsgMzcgKyBpICogMTY7XG4gICAgICBjb25zdCBhcHByb3ZlZCA9IHZvdGVyLmFwcHJvdmFscy5pbmNsdWRlcyhjaWQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNwZWMuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHR4ICsgMTcsIHkgLSA0LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5mb250ID0gJzYwMCAxMXB4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzQjQyNTInO1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICBgJHtpICsgMX0uICR7c3BlYy5zaG9ydE5hbWV9JHthcHByb3ZlZCA/ICcgXHUyNzEzJyA6ICcnfWAsXG4gICAgICAgIHR4ICsgMjcsXG4gICAgICAgIHlcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCByciA9IE1hdGgubWluKHIsIHcgLyAyLCBoIC8gMik7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHJyLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcnIpO1xuICAgIGN0eC5hcmNUbyh4ICsgdywgeSArIGgsIHgsIHkgKyBoLCBycik7XG4gICAgY3R4LmFyY1RvKHgsIHkgKyBoLCB4LCB5LCBycik7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCBycik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2FuZGlkYXRlSWQsIEVsZWN0b3JhdGVQYXJhbXMsIFZvdGVyIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG4vKiogTXVsYmVycnkzMiBkZXRlcm1pbmlzdGljIFBSTkcgc28gZWxlY3RvcmF0ZSBleHBlcmltZW50cyBhcmUgcmVwcm9kdWNpYmxlICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlUm5nKHNlZWQ6IG51bWJlcik6ICgpID0+IG51bWJlciB7XG4gIGxldCBhID0gc2VlZCA+Pj4gMDtcbiAgcmV0dXJuICgpID0+IHtcbiAgICBhIHw9IDA7XG4gICAgYSA9IChhICsgMHg2ZDJiNzlmNSkgfCAwO1xuICAgIGxldCB0ID0gTWF0aC5pbXVsKGEgXiAoYSA+Pj4gMTUpLCAxIHwgYSk7XG4gICAgdCA9ICh0ICsgTWF0aC5pbXVsKHQgXiAodCA+Pj4gNyksIDYxIHwgdCkpIF4gdDtcbiAgICByZXR1cm4gKCh0IF4gKHQgPj4+IDE0KSkgPj4+IDApIC8gNDI5NDk2NzI5NjtcbiAgfTtcbn1cblxuY29uc3QgQ0FORElEQVRFUzogQ2FuZGlkYXRlSWRbXSA9IFsnQScsICdCJywgJ0MnLCAnRCddO1xuXG5mdW5jdGlvbiBjbGFtcCh2YWw6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2YWwpKTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgMTAwIHZvdGVycyB3aXRoIHJlYWxpc3RpYywgdHJhbnNwYXJlbnQgcHJlZmVyZW5jZSBwcm9maWxlcy5cbiAqIC0gQ2FuZGlkYXRlIEE6IFBhc3Npb25hdGUgZGl2aXNpdmUgZXh0cmVtZSAofjI4LTM2JSAxc3QgY2hvaWNlLCBoYXRlZCBieSBvdGhlcnMpXG4gKiAtIENhbmRpZGF0ZSBCOiBCcm9hZCBjb25zZW5zdXMgYnJpZGdlIChzdHJvbmcgMXN0IG9yIDJuZCBjaG9pY2UgZm9yIH43MC04NSUpXG4gKiAtIENhbmRpZGF0ZSBDOiBRdWlldC9uaWNoZSBmYXZvcml0ZSAobG92ZXMgQywgbGlrZXMgQiAybmQsIGRpc2xpa2VzIEEpXG4gKiAtIENhbmRpZGF0ZSBEOiBGcmllbmRseSBzcG9pbGVyIChsb3ZlcyBELCBsaWtlcyBCIDJuZCwgZGlzbGlrZXMgQSlcbiAqXG4gKiBgc3BvaWxlclNwbGl0YCAoMC4uMTAwKSBjb250cm9scyBob3cgbXVjaCBtb2RlcmF0ZSB2b3RlcnMgc3BsaXQgYWNyb3NzIEIsIEMsIEQuXG4gKiBgcG9sYXJpemF0aW9uYCAoMC4uMTAwKSBjb250cm9scyBob3cgc2hhcnBseSBwb2xhcml6ZWQgdm90ZXJzIHNjb3JlIEEgdnMgQi9DL0QuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUVsZWN0b3JhdGUocGFyYW1zOiBFbGVjdG9yYXRlUGFyYW1zKTogVm90ZXJbXSB7XG4gIGNvbnN0IHJuZyA9IGNyZWF0ZVJuZyhwYXJhbXMuc2VlZCk7XG4gIGNvbnN0IHNwbGl0ID0gY2xhbXAocGFyYW1zLnNwb2lsZXJTcGxpdCwgMCwgMTAwKSAvIDEwMDtcbiAgY29uc3QgcG9sYXIgPSBjbGFtcChwYXJhbXMucG9sYXJpemF0aW9uLCAwLCAxMDApIC8gMTAwO1xuXG4gIC8vIENsdXN0ZXIgc2l6ZXMgc3VtbWluZyB0byAxMDA6XG4gIC8vIFdoZW4gc3BvaWxlclNwbGl0IGlzIGhpZ2ggKH4wLjc4KSwgQSBnZXRzIH4zNCwgQiBnZXRzIH4yNCwgQyBnZXRzIH4yMSwgRCBnZXRzIH4yMSAtPiBBIHdpbnMgRlBUUCFcbiAgLy8gV2hlbiBzcG9pbGVyU3BsaXQgaXMgbG93ICh+MC4xNSksIEIgY29uc29saWRhdGVzIH40NCwgQSBnZXRzIH4zMiwgQyBnZXRzIH4xMiwgRCBnZXRzIH4xMiAtPiBCIHdpbnMgZXZlbiBGUFRQIVxuICBjb25zdCBleHRyZW1lQ291bnQgPSBNYXRoLnJvdW5kKDI4ICsgcG9sYXIgKiA4KTsgLy8gMjguLjM2XG4gIGNvbnN0IHJlbWFpbmluZyA9IDEwMCAtIGV4dHJlbWVDb3VudDtcbiAgY29uc3QgY29uc2Vuc3VzU2hhcmUgPSAwLjY2IC0gc3BsaXQgKiAwLjM4OyAvLyAwLjY2IGRvd24gdG8gMC4yOFxuICBjb25zdCBjb25zZW5zdXNDb3VudCA9IE1hdGgubWF4KDE0LCBNYXRoLnJvdW5kKHJlbWFpbmluZyAqIGNvbnNlbnN1c1NoYXJlKSk7XG4gIGNvbnN0IHJlc3QgPSByZW1haW5pbmcgLSBjb25zZW5zdXNDb3VudDtcbiAgY29uc3QgcXVpZXRDb3VudCA9IE1hdGguZmxvb3IocmVzdCAvIDIpO1xuICBjb25zdCBmYW1pbHlDb3VudCA9IHJlc3QgLSBxdWlldENvdW50O1xuXG4gIGNvbnN0IGNsdXN0ZXJzOiBBcnJheTx7XG4gICAgdHlwZTogVm90ZXJbJ2NsdXN0ZXInXTtcbiAgICBjb3VudDogbnVtYmVyO1xuICAgIGN4OiBudW1iZXI7XG4gICAgY3k6IG51bWJlcjtcbiAgfT4gPSBbXG4gICAgeyB0eXBlOiAnZXh0cmVtZScsIGNvdW50OiBleHRyZW1lQ291bnQsIGN4OiAwLjE5LCBjeTogMC41IH0sXG4gICAgeyB0eXBlOiAnY29uc2Vuc3VzJywgY291bnQ6IGNvbnNlbnN1c0NvdW50LCBjeDogMC40NSwgY3k6IDAuNDggfSxcbiAgICB7IHR5cGU6ICdxdWlldCcsIGNvdW50OiBxdWlldENvdW50LCBjeDogMC43MSwgY3k6IDAuMzEgfSxcbiAgICB7IHR5cGU6ICdmYW1pbHknLCBjb3VudDogZmFtaWx5Q291bnQsIGN4OiAwLjcyLCBjeTogMC43IH0sXG4gIF07XG5cbiAgY29uc3Qgdm90ZXJzOiBWb3RlcltdID0gW107XG4gIGxldCBpZCA9IDE7XG5cbiAgZm9yIChjb25zdCBjIG9mIGNsdXN0ZXJzKSB7XG4gICAgLy8gQXJyYW5nZSB2b3RlcnMgaW4gYSBuZWF0IG9yZ2FuaWMgZ3JpZCBpbnNpZGUgdGhlaXIgY2x1c3RlciByZWdpb25cbiAgICBjb25zdCBjb2xzID0gTWF0aC5tYXgoMywgTWF0aC5jZWlsKE1hdGguc3FydChjLmNvdW50ICogMS4yNSkpKTtcbiAgICBjb25zdCByb3dzID0gTWF0aC5jZWlsKGMuY291bnQgLyBjb2xzKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYy5jb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBjb2wgPSBpICUgY29scztcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgICAgY29uc3Qgaml0dGVyWCA9IChybmcoKSAtIDAuNSkgKiAwLjAxODtcbiAgICAgIGNvbnN0IGppdHRlclkgPSAocm5nKCkgLSAwLjUpICogMC4wMjQ7XG4gICAgICBjb25zdCBzcGFuWCA9IGMudHlwZSA9PT0gJ2V4dHJlbWUnID8gMC4yMiA6IDAuMjE7XG4gICAgICBjb25zdCBzcGFuWSA9IGMudHlwZSA9PT0gJ3F1aWV0JyB8fCBjLnR5cGUgPT09ICdmYW1pbHknID8gMC4yNyA6IDAuNTY7XG5cbiAgICAgIGNvbnN0IG5vcm1Db2wgPSBjb2xzID4gMSA/IGNvbCAvIChjb2xzIC0gMSkgLSAwLjUgOiAwO1xuICAgICAgY29uc3Qgbm9ybVJvdyA9IHJvd3MgPiAxID8gcm93IC8gKHJvd3MgLSAxKSAtIDAuNSA6IDA7XG5cbiAgICAgIGNvbnN0IGhvbWVYID0gY2xhbXAoYy5jeCArIG5vcm1Db2wgKiBzcGFuWCArIGppdHRlclgsIDAuMDYsIDAuOTQpO1xuICAgICAgY29uc3QgaG9tZVkgPSBjbGFtcChjLmN5ICsgbm9ybVJvdyAqIHNwYW5ZICsgaml0dGVyWSwgMC4xMiwgMC44OCk7XG5cbiAgICAgIGNvbnN0IHV0aWxpdGllcyA9IGJ1aWxkVXRpbGl0aWVzKGMudHlwZSwgcG9sYXIsIHJuZyk7XG4gICAgICBjb25zdCByYW5raW5nID0gWy4uLkNBTkRJREFURVNdLnNvcnQoXG4gICAgICAgICh4LCB5KSA9PiB1dGlsaXRpZXNbeV0gLSB1dGlsaXRpZXNbeF1cbiAgICAgICkgYXMgW0NhbmRpZGF0ZUlkLCBDYW5kaWRhdGVJZCwgQ2FuZGlkYXRlSWQsIENhbmRpZGF0ZUlkXTtcblxuICAgICAgY29uc3QgYXBwcm92YWxzID0gQ0FORElEQVRFUy5maWx0ZXIoKGNhbmQpID0+IHV0aWxpdGllc1tjYW5kXSA+PSA1NSk7XG4gICAgICAvLyBFbnN1cmUgZXZlcnkgdm90ZXIgYXBwcm92ZXMgYXQgbGVhc3QgdGhlaXIgMXN0IGNob2ljZVxuICAgICAgaWYgKGFwcHJvdmFscy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgYXBwcm92YWxzLnB1c2gocmFua2luZ1swXSk7XG4gICAgICB9XG5cbiAgICAgIHZvdGVycy5wdXNoKHtcbiAgICAgICAgaWQ6IGlkKyssXG4gICAgICAgIGNsdXN0ZXI6IGMudHlwZSxcbiAgICAgICAgaG9tZVgsXG4gICAgICAgIGhvbWVZLFxuICAgICAgICB1dGlsaXRpZXMsXG4gICAgICAgIHJhbmtpbmcsXG4gICAgICAgIGFwcHJvdmFscyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB2b3RlcnM7XG59XG5cbmZ1bmN0aW9uIGJ1aWxkVXRpbGl0aWVzKFxuICBjbHVzdGVyOiBWb3RlclsnY2x1c3RlciddLFxuICBwb2xhcjogbnVtYmVyLFxuICBybmc6ICgpID0+IG51bWJlclxuKTogUmVjb3JkPENhbmRpZGF0ZUlkLCBudW1iZXI+IHtcbiAgY29uc3QgbiA9ICgpID0+IChybmcoKSAtIDAuNSkgKiAxNDtcbiAgLy8gQmFzZSB1dGlsaXRpZXMgYnkgY2x1c3RlcjpcbiAgLy8gSGlnaGVyIHBvbGFyaXphdGlvbiBsb3dlcnMgY3Jvc3MtY2FtcCBzY29yZXMgZm9yIEEgd2hpbGUga2VlcGluZyBCIGFzIHRoZSB3YXJtIGJyaWRnZS5cbiAgaWYgKGNsdXN0ZXIgPT09ICdleHRyZW1lJykge1xuICAgIHJldHVybiB7XG4gICAgICBBOiBjbGFtcChNYXRoLnJvdW5kKDkyICsgbigpICogMC41KSwgNzgsIDEwMCksXG4gICAgICBCOiBjbGFtcChNYXRoLnJvdW5kKDU2IC0gcG9sYXIgKiAyMiArIG4oKSAqIDEuNCksIDE4LCA3NCksXG4gICAgICBDOiBjbGFtcChNYXRoLnJvdW5kKDI4IC0gcG9sYXIgKiAxNCArIG4oKSksIDQsIDQ4KSxcbiAgICAgIEQ6IGNsYW1wKE1hdGgucm91bmQoMzggLSBwb2xhciAqIDEyICsgbigpKSwgOCwgNTYpLFxuICAgIH07XG4gIH1cbiAgaWYgKGNsdXN0ZXIgPT09ICdjb25zZW5zdXMnKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIEE6IGNsYW1wKE1hdGgucm91bmQoMjYgLSBwb2xhciAqIDE4ICsgbigpKSwgMiwgNDYpLFxuICAgICAgQjogY2xhbXAoTWF0aC5yb3VuZCg5MiArIG4oKSAqIDAuNSksIDgwLCAxMDApLFxuICAgICAgQzogY2xhbXAoTWF0aC5yb3VuZCg2NyArIG4oKSksIDQ4LCA4MiksXG4gICAgICBEOiBjbGFtcChNYXRoLnJvdW5kKDY4ICsgbigpKSwgNDgsIDgyKSxcbiAgICB9O1xuICB9XG4gIGlmIChjbHVzdGVyID09PSAncXVpZXQnKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIEE6IGNsYW1wKE1hdGgucm91bmQoMTggLSBwb2xhciAqIDE0ICsgbigpKSwgMCwgMzYpLFxuICAgICAgQjogY2xhbXAoTWF0aC5yb3VuZCg3NSArIG4oKSAqIDAuNyksIDYwLCA4NiksXG4gICAgICBDOiBjbGFtcChNYXRoLnJvdW5kKDkzICsgbigpICogMC40KSwgODQsIDEwMCksXG4gICAgICBEOiBjbGFtcChNYXRoLnJvdW5kKDUyICsgbigpKSwgMzIsIDcwKSxcbiAgICB9O1xuICB9XG4gIC8vIGZhbWlseSAvIHNwb2lsZXIgY2x1c3RlclxuICByZXR1cm4ge1xuICAgIEE6IGNsYW1wKE1hdGgucm91bmQoMjQgLSBwb2xhciAqIDE2ICsgbigpKSwgMiwgNDIpLFxuICAgIEI6IGNsYW1wKE1hdGgucm91bmQoNzYgKyBuKCkgKiAwLjcpLCA2MSwgODYpLFxuICAgIEM6IGNsYW1wKE1hdGgucm91bmQoNTQgKyBuKCkpLCAzNCwgNzIpLFxuICAgIEQ6IGNsYW1wKE1hdGgucm91bmQoOTMgKyBuKCkgKiAwLjQpLCA4NCwgMTAwKSxcbiAgfTtcbn1cbiIsICJpbXBvcnQge1xuICBBbGdvcml0aG1JZCxcbiAgQWxnb3JpdGhtUmVzdWx0LFxuICBBc3NlbWJseVBoYXNlLFxuICBCYWxsb3RUcmFuc2ZlcixcbiAgQ2FuZGlkYXRlSWQsXG4gIFJjdlJvdW5kLFxuICBWb3Rlcixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgY3JlYXRlUm5nIH0gZnJvbSAnLi9lbGVjdG9yYXRlJztcblxuY29uc3QgQ0FORElEQVRFUzogQ2FuZGlkYXRlSWRbXSA9IFsnQScsICdCJywgJ0MnLCAnRCddO1xuXG5mdW5jdGlvbiBlbXB0eUNvdW50cygpOiBSZWNvcmQ8Q2FuZGlkYXRlSWQsIG51bWJlcj4ge1xuICByZXR1cm4geyBBOiAwLCBCOiAwLCBDOiAwLCBEOiAwIH07XG59XG5cbmZ1bmN0aW9uIGNvbXB1dGVFbGVjdG9yYXRlTWV0cmljcyh2b3RlcnM6IFZvdGVyW10sIHdpbm5lcklkOiBDYW5kaWRhdGVJZCkge1xuICBjb25zdCBuID0gdm90ZXJzLmxlbmd0aCB8fCAxO1xuICBsZXQgdG90YWxSZWdyZXQgPSAwO1xuICBsZXQgYnJvYWRTdXBwb3J0ID0gMDtcbiAgbGV0IGZpcnN0Q2hvaWNlID0gMDtcbiAgbGV0IHN0cm9uZ2x5VW5oYXBweSA9IDA7XG5cbiAgZm9yIChjb25zdCB2IG9mIHZvdGVycykge1xuICAgIGNvbnN0IGJlc3RVdGlsID0gdi51dGlsaXRpZXNbdi5yYW5raW5nWzBdXTtcbiAgICBjb25zdCB3aW5VdGlsID0gdi51dGlsaXRpZXNbd2lubmVySWRdO1xuICAgIHRvdGFsUmVncmV0ICs9IE1hdGgubWF4KDAsIGJlc3RVdGlsIC0gd2luVXRpbCk7XG5cbiAgICBpZiAodi5yYW5raW5nWzBdID09PSB3aW5uZXJJZCkgZmlyc3RDaG9pY2UrKztcbiAgICBpZiAoXG4gICAgICB2LnJhbmtpbmdbMF0gPT09IHdpbm5lcklkIHx8XG4gICAgICB2LnJhbmtpbmdbMV0gPT09IHdpbm5lcklkIHx8XG4gICAgICB2LmFwcHJvdmFscy5pbmNsdWRlcyh3aW5uZXJJZClcbiAgICApIHtcbiAgICAgIGJyb2FkU3VwcG9ydCsrO1xuICAgIH1cbiAgICBpZiAod2luVXRpbCA8IDQwKSB7XG4gICAgICBzdHJvbmdseVVuaGFwcHkrKztcbiAgICB9XG4gIH1cblxuICBjb25zdCB2b3RlclJlZ3JldCA9IE1hdGgucm91bmQodG90YWxSZWdyZXQgLyBuKTtcbiAgY29uc3QgYnJvYWRTdXBwb3J0UGN0ID0gTWF0aC5yb3VuZCgoYnJvYWRTdXBwb3J0IC8gbikgKiAxMDApO1xuICBjb25zdCBmaXJzdENob2ljZVBjdCA9IE1hdGgucm91bmQoKGZpcnN0Q2hvaWNlIC8gbikgKiAxMDApO1xuICBjb25zdCBwb2xhcml6YXRpb25TY29yZSA9IE1hdGgucm91bmQoKHN0cm9uZ2x5VW5oYXBweSAvIG4pICogMTAwKTtcbiAgY29uc3QgY29uc2Vuc3VzU2NvcmUgPSBNYXRoLm1heChcbiAgICAwLFxuICAgIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChicm9hZFN1cHBvcnRQY3QgKiAwLjY1ICsgKDEwMCAtIHZvdGVyUmVncmV0KSAqIDAuMzUpKVxuICApO1xuXG4gIHJldHVybiB7XG4gICAgdm90ZXJSZWdyZXQsXG4gICAgYnJvYWRTdXBwb3J0UGN0LFxuICAgIGZpcnN0Q2hvaWNlUGN0LFxuICAgIHBvbGFyaXphdGlvblNjb3JlLFxuICAgIGNvbnNlbnN1c1Njb3JlLFxuICB9O1xufVxuXG4vKiogMS4gRmlyc3QtUGFzdC1UaGUtUG9zdCAoUGx1cmFsaXR5KSAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJ1bkZwdHAodm90ZXJzOiBWb3RlcltdKTogQWxnb3JpdGhtUmVzdWx0IHtcbiAgY29uc3QgY291bnRzID0gZW1wdHlDb3VudHMoKTtcbiAgZm9yIChjb25zdCB2IG9mIHZvdGVycykge1xuICAgIGNvdW50c1t2LnJhbmtpbmdbMF1dKys7XG4gIH1cblxuICBjb25zdCB3aW5uZXJJZCA9IFsuLi5DQU5ESURBVEVTXS5zb3J0KChhLCBiKSA9PiBjb3VudHNbYl0gLSBjb3VudHNbYV0pWzBdO1xuICBjb25zdCBtZXRyaWNzID0gY29tcHV0ZUVsZWN0b3JhdGVNZXRyaWNzKHZvdGVycywgd2lubmVySWQpO1xuICBjb25zdCB3aW5uaW5nTWV0cmljUGN0ID0gTWF0aC5yb3VuZCgoY291bnRzW3dpbm5lcklkXSAvIHZvdGVycy5sZW5ndGgpICogMTAwKTtcblxuICBjb25zdCB0YWtlYXdheSA9XG4gICAgd2lubmluZ01ldHJpY1BjdCA8IDUwXG4gICAgICA/IGBXb24gd2l0aCBvbmx5ICR7d2lubmluZ01ldHJpY1BjdH0lISBPdmVyICR7MTAwIC0gd2lubmluZ01ldHJpY1BjdH0lIHBpY2tlZCBzb21lb25lIGVsc2UsIGxlYXZpbmcgJHttZXRyaWNzLnBvbGFyaXphdGlvblNjb3JlfSUgc3Ryb25nbHkgdW5oYXBweS5gXG4gICAgICA6IGBXb24gYW4gb3V0cmlnaHQgJHt3aW5uaW5nTWV0cmljUGN0fSUgbWFqb3JpdHkgb2YgMXN0LWNob2ljZSB2b3Rlcy5gO1xuXG4gIHJldHVybiB7XG4gICAgYWxnb3JpdGhtOiAnZnB0cCcsXG4gICAgd2lubmVySWQsXG4gICAgZmluYWxDb3VudHM6IGNvdW50cyxcbiAgICBtYXhDb3VudDogdm90ZXJzLmxlbmd0aCxcbiAgICB3aW5uaW5nTWV0cmljUGN0LFxuICAgIC4uLm1ldHJpY3MsXG4gICAgdGFrZWF3YXksXG4gIH07XG59XG5cbi8qKiAyLiBSYW5rZWQtQ2hvaWNlIFZvdGluZyAoSW5zdGFudCBSdW5vZmYpICovXG5leHBvcnQgZnVuY3Rpb24gcnVuUmN2KHZvdGVyczogVm90ZXJbXSk6IEFsZ29yaXRobVJlc3VsdCB7XG4gIGxldCBhY3RpdmU6IENhbmRpZGF0ZUlkW10gPSBbLi4uQ0FORElEQVRFU107XG4gIGNvbnN0IHJvdW5kczogUmN2Um91bmRbXSA9IFtdO1xuICBsZXQgd2lubmVySWQ6IENhbmRpZGF0ZUlkID0gJ0InO1xuXG4gIGNvbnN0IGN1cnJlbnRDaG9pY2UgPSBuZXcgTWFwPG51bWJlciwgQ2FuZGlkYXRlSWQ+KCk7XG4gIGZvciAoY29uc3QgdiBvZiB2b3RlcnMpIHtcbiAgICBjdXJyZW50Q2hvaWNlLnNldCh2LmlkLCB2LnJhbmtpbmdbMF0pO1xuICB9XG5cbiAgZm9yIChsZXQgciA9IDE7IHIgPD0gQ0FORElEQVRFUy5sZW5ndGg7IHIrKykge1xuICAgIGNvbnN0IGNvdW50cyA9IGVtcHR5Q291bnRzKCk7XG4gICAgZm9yIChjb25zdCB2IG9mIHZvdGVycykge1xuICAgICAgY29uc3QgY2hvaWNlID0gY3VycmVudENob2ljZS5nZXQodi5pZCkhO1xuICAgICAgY291bnRzW2Nob2ljZV0rKztcbiAgICB9XG5cbiAgICBjb25zdCBzb3J0ZWRBY3RpdmUgPSBbLi4uYWN0aXZlXS5zb3J0KChhLCBiKSA9PiBjb3VudHNbYl0gLSBjb3VudHNbYV0pO1xuICAgIGNvbnN0IGxlYWRlciA9IHNvcnRlZEFjdGl2ZVswXTtcbiAgICBjb25zdCBtYWpvcml0eVJlYWNoZWQgPSBjb3VudHNbbGVhZGVyXSA+IHZvdGVycy5sZW5ndGggLyAyIHx8IGFjdGl2ZS5sZW5ndGggPT09IDE7XG5cbiAgICBpZiAobWFqb3JpdHlSZWFjaGVkKSB7XG4gICAgICB3aW5uZXJJZCA9IGxlYWRlcjtcbiAgICAgIHJvdW5kcy5wdXNoKHtcbiAgICAgICAgcm91bmROdW1iZXI6IHIsXG4gICAgICAgIGNvdW50cyxcbiAgICAgICAgYWN0aXZlQ2FuZGlkYXRlczogWy4uLmFjdGl2ZV0sXG4gICAgICAgIGVsaW1pbmF0ZWQ6IG51bGwsXG4gICAgICAgIHRyYW5zZmVyczogW10sXG4gICAgICAgIGxlYWRlcixcbiAgICAgICAgbWFqb3JpdHlSZWFjaGVkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICAvLyBFbGltaW5hdGUgbG93ZXN0IGFjdGl2ZSBjYW5kaWRhdGVcbiAgICBjb25zdCBlbGltaW5hdGVkID0gc29ydGVkQWN0aXZlW3NvcnRlZEFjdGl2ZS5sZW5ndGggLSAxXTtcbiAgICBjb25zdCBuZXh0QWN0aXZlID0gYWN0aXZlLmZpbHRlcigoYykgPT4gYyAhPT0gZWxpbWluYXRlZCk7XG4gICAgY29uc3QgdHJhbnNmZXJzOiBCYWxsb3RUcmFuc2ZlcltdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHYgb2Ygdm90ZXJzKSB7XG4gICAgICBpZiAoY3VycmVudENob2ljZS5nZXQodi5pZCkgPT09IGVsaW1pbmF0ZWQpIHtcbiAgICAgICAgY29uc3QgbmV4dENob2ljZSA9IHYucmFua2luZy5maW5kKChjKSA9PiBuZXh0QWN0aXZlLmluY2x1ZGVzKGMpKTtcbiAgICAgICAgaWYgKG5leHRDaG9pY2UpIHtcbiAgICAgICAgICB0cmFuc2ZlcnMucHVzaCh7IHZvdGVySWQ6IHYuaWQsIGZyb206IGVsaW1pbmF0ZWQsIHRvOiBuZXh0Q2hvaWNlIH0pO1xuICAgICAgICAgIGN1cnJlbnRDaG9pY2Uuc2V0KHYuaWQsIG5leHRDaG9pY2UpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcm91bmRzLnB1c2goe1xuICAgICAgcm91bmROdW1iZXI6IHIsXG4gICAgICBjb3VudHMsXG4gICAgICBhY3RpdmVDYW5kaWRhdGVzOiBbLi4uYWN0aXZlXSxcbiAgICAgIGVsaW1pbmF0ZWQsXG4gICAgICB0cmFuc2ZlcnMsXG4gICAgICBsZWFkZXIsXG4gICAgICBtYWpvcml0eVJlYWNoZWQ6IGZhbHNlLFxuICAgIH0pO1xuXG4gICAgYWN0aXZlID0gbmV4dEFjdGl2ZTtcbiAgfVxuXG4gIGNvbnN0IGZpbmFsUm91bmQgPSByb3VuZHNbcm91bmRzLmxlbmd0aCAtIDFdO1xuICBjb25zdCBtZXRyaWNzID0gY29tcHV0ZUVsZWN0b3JhdGVNZXRyaWNzKHZvdGVycywgd2lubmVySWQpO1xuICBjb25zdCB3aW5uaW5nTWV0cmljUGN0ID0gTWF0aC5yb3VuZChcbiAgICAoZmluYWxSb3VuZC5jb3VudHNbd2lubmVySWRdIC8gdm90ZXJzLmxlbmd0aCkgKiAxMDBcbiAgKTtcblxuICBjb25zdCB0YWtlYXdheSA9XG4gICAgcm91bmRzLmxlbmd0aCA+IDFcbiAgICAgID8gYEFmdGVyICR7cm91bmRzLmxlbmd0aH0gcnVub2ZmIHJvdW5kcywgYmFja3VwIGNob2ljZXMgbGlmdGVkIHRoZSB3aW5uZXIgdG8gJHt3aW5uaW5nTWV0cmljUGN0fSUgbWFqb3JpdHkgYW5kIGN1dCByZWdyZXQgdG8gJHttZXRyaWNzLnZvdGVyUmVncmV0fSUuYFxuICAgICAgOiBgV29uIG9uIHRoZSBmaXJzdCByb3VuZCB3aXRoICR7d2lubmluZ01ldHJpY1BjdH0lIG1ham9yaXR5IHN1cHBvcnQuYDtcblxuICByZXR1cm4ge1xuICAgIGFsZ29yaXRobTogJ3JjdicsXG4gICAgd2lubmVySWQsXG4gICAgZmluYWxDb3VudHM6IGZpbmFsUm91bmQuY291bnRzLFxuICAgIG1heENvdW50OiB2b3RlcnMubGVuZ3RoLFxuICAgIHdpbm5pbmdNZXRyaWNQY3QsXG4gICAgLi4ubWV0cmljcyxcbiAgICB0YWtlYXdheSxcbiAgICByY3ZSb3VuZHM6IHJvdW5kcyxcbiAgfTtcbn1cblxuLyoqIDMuIEFwcHJvdmFsIFZvdGluZyAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJ1bkFwcHJvdmFsKHZvdGVyczogVm90ZXJbXSk6IEFsZ29yaXRobVJlc3VsdCB7XG4gIGNvbnN0IGNvdW50cyA9IGVtcHR5Q291bnRzKCk7XG4gIGZvciAoY29uc3QgdiBvZiB2b3RlcnMpIHtcbiAgICBmb3IgKGNvbnN0IGNhbmQgb2Ygdi5hcHByb3ZhbHMpIHtcbiAgICAgIGNvdW50c1tjYW5kXSsrO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHdpbm5lcklkID0gWy4uLkNBTkRJREFURVNdLnNvcnQoKGEsIGIpID0+IGNvdW50c1tiXSAtIGNvdW50c1thXSlbMF07XG4gIGNvbnN0IG1ldHJpY3MgPSBjb21wdXRlRWxlY3RvcmF0ZU1ldHJpY3Modm90ZXJzLCB3aW5uZXJJZCk7XG4gIGNvbnN0IHdpbm5pbmdNZXRyaWNQY3QgPSBNYXRoLnJvdW5kKChjb3VudHNbd2lubmVySWRdIC8gdm90ZXJzLmxlbmd0aCkgKiAxMDApO1xuXG4gIGNvbnN0IHRha2Vhd2F5ID0gYEFwcHJvdmVkIGJ5ICR7d2lubmluZ01ldHJpY1BjdH0lIG9mIGFsbCB2b3RlcnMhIExldHRpbmcgbmVpZ2hib3JzIGNoZWNrIG11bHRpcGxlIGdvb2Qgb3B0aW9ucyBlbGltaW5hdGVkIHRoZSBTcG9pbGVyIEVmZmVjdC5gO1xuXG4gIHJldHVybiB7XG4gICAgYWxnb3JpdGhtOiAnYXBwcm92YWwnLFxuICAgIHdpbm5lcklkLFxuICAgIGZpbmFsQ291bnRzOiBjb3VudHMsXG4gICAgbWF4Q291bnQ6IHZvdGVycy5sZW5ndGgsXG4gICAgd2lubmluZ01ldHJpY1BjdCxcbiAgICAuLi5tZXRyaWNzLFxuICAgIHRha2Vhd2F5LFxuICB9O1xufVxuXG4vKiogNC4gQ2l0aXplbiBBc3NlbWJseSAoU3RyYXRpZmllZCBTb3J0aXRpb24gKyAzLVBoYXNlIERlbGliZXJhdGlvbikgKi9cbmV4cG9ydCBmdW5jdGlvbiBydW5DaXRpemVuQXNzZW1ibHkoXG4gIHZvdGVyczogVm90ZXJbXSxcbiAgc2VlZDogbnVtYmVyXG4pOiBBbGdvcml0aG1SZXN1bHQge1xuICBjb25zdCBybmcgPSBjcmVhdGVSbmcoc2VlZCArIDkwNyk7XG4gIGNvbnN0IGFzc2VtYmx5U2l6ZSA9IDE1O1xuXG4gIC8vIFN0cmF0aWZpZWQgcmFuZG9tIHNhbXBsZSBwcm9wb3J0aW9uYWwgdG8gZWFjaCBjbHVzdGVyIHNvIHRoZSBtaW5pLXB1YmxpYyByZWZsZWN0cyB0aGUgd2hvbGUgdG93blxuICBjb25zdCBieUNsdXN0ZXI6IFJlY29yZDxWb3RlclsnY2x1c3RlciddLCBWb3RlcltdPiA9IHtcbiAgICBleHRyZW1lOiBbXSxcbiAgICBjb25zZW5zdXM6IFtdLFxuICAgIHF1aWV0OiBbXSxcbiAgICBmYW1pbHk6IFtdLFxuICB9O1xuICBmb3IgKGNvbnN0IHYgb2Ygdm90ZXJzKSB7XG4gICAgYnlDbHVzdGVyW3YuY2x1c3Rlcl0ucHVzaCh2KTtcbiAgfVxuXG4gIGNvbnN0IHNlbGVjdGVkOiBWb3RlcltdID0gW107XG4gIGNvbnN0IGNsdXN0ZXJLZXlzOiBWb3RlclsnY2x1c3RlciddW10gPSBbXG4gICAgJ2V4dHJlbWUnLFxuICAgICdjb25zZW5zdXMnLFxuICAgICdxdWlldCcsXG4gICAgJ2ZhbWlseScsXG4gIF07XG5cbiAgLy8gUGljayBwcm9wb3J0aW9uYWwgcXVvdGEgcGVyIGNsdXN0ZXJcbiAgZm9yIChjb25zdCBjayBvZiBjbHVzdGVyS2V5cykge1xuICAgIGNvbnN0IHBvb2wgPSBbLi4uYnlDbHVzdGVyW2NrXV07XG4gICAgY29uc3QgcXVvdGEgPSBNYXRoLm1heChcbiAgICAgIDEsXG4gICAgICBNYXRoLnJvdW5kKChwb29sLmxlbmd0aCAvIHZvdGVycy5sZW5ndGgpICogYXNzZW1ibHlTaXplKVxuICAgICk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBxdW90YSAmJiBwb29sLmxlbmd0aCA+IDAgJiYgc2VsZWN0ZWQubGVuZ3RoIDwgYXNzZW1ibHlTaXplOyBpKyspIHtcbiAgICAgIGNvbnN0IGlkeCA9IE1hdGguZmxvb3Iocm5nKCkgKiBwb29sLmxlbmd0aCk7XG4gICAgICBzZWxlY3RlZC5wdXNoKHBvb2wuc3BsaWNlKGlkeCwgMSlbMF0pO1xuICAgIH1cbiAgfVxuICAvLyBGaWxsIG9yIHRyaW0gdG8gZXhhY3QgYXNzZW1ibHlTaXplXG4gIGNvbnN0IHJlbWFpbmluZ1Bvb2wgPSB2b3RlcnMuZmlsdGVyKCh2KSA9PiAhc2VsZWN0ZWQuaW5jbHVkZXModikpO1xuICB3aGlsZSAoc2VsZWN0ZWQubGVuZ3RoIDwgYXNzZW1ibHlTaXplICYmIHJlbWFpbmluZ1Bvb2wubGVuZ3RoID4gMCkge1xuICAgIGNvbnN0IGlkeCA9IE1hdGguZmxvb3Iocm5nKCkgKiByZW1haW5pbmdQb29sLmxlbmd0aCk7XG4gICAgc2VsZWN0ZWQucHVzaChyZW1haW5pbmdQb29sLnNwbGljZShpZHgsIDEpWzBdKTtcbiAgfVxuICBpZiAoc2VsZWN0ZWQubGVuZ3RoID4gYXNzZW1ibHlTaXplKSB7XG4gICAgc2VsZWN0ZWQubGVuZ3RoID0gYXNzZW1ibHlTaXplO1xuICB9XG5cbiAgLy8gUGhhc2UgMTogSW5pdGlhbCAxc3QgY2hvaWNlcyBvZiB0aGUgMTUgcmFuZG9tbHkgZHJhd24gY2l0aXplbnNcbiAgY29uc3QgcGhhc2UxQ2hvaWNlczogUmVjb3JkPG51bWJlciwgQ2FuZGlkYXRlSWQ+ID0ge307XG4gIGNvbnN0IHBoYXNlMUNvdW50cyA9IGVtcHR5Q291bnRzKCk7XG4gIGZvciAoY29uc3QgdiBvZiBzZWxlY3RlZCkge1xuICAgIHBoYXNlMUNob2ljZXNbdi5pZF0gPSB2LnJhbmtpbmdbMF07XG4gICAgcGhhc2UxQ291bnRzW3YucmFua2luZ1swXV0rKztcbiAgfVxuXG4gIC8vIENvbXB1dGUgZ3JvdXAtd2lkZSBhdmVyYWdlIHV0aWxpdHkgZm9yIGVhY2ggY2FuZGlkYXRlIGFtb25nIHRoZSAxNSBtZW1iZXJzXG4gIGNvbnN0IGF2Z1V0aWwgPSBlbXB0eUNvdW50cygpO1xuICBmb3IgKGNvbnN0IGMgb2YgQ0FORElEQVRFUykge1xuICAgIGF2Z1V0aWxbY10gPVxuICAgICAgc2VsZWN0ZWQucmVkdWNlKChhY2MsIHYpID0+IGFjYyArIHYudXRpbGl0aWVzW2NdLCAwKSAvIHNlbGVjdGVkLmxlbmd0aDtcbiAgfVxuICBjb25zdCBicmlkZ2VDYW5kaWRhdGUgPSBbLi4uQ0FORElEQVRFU10uc29ydChcbiAgICAoYSwgYikgPT4gYXZnVXRpbFtiXSAtIGF2Z1V0aWxbYV1cbiAgKVswXTtcblxuICAvLyBQaGFzZSAyOiBMaXN0ZW5pbmcgJiBUcmFkZS1vZmZzIFx1MjAxNCBtZW1iZXJzIHdlaWdodCBuZWlnaGJvcnMnIG5lZWRzICg0MCUgZ3JvdXAgdXRpbGl0eSwgNjAlIHBlcnNvbmFsKVxuICBjb25zdCBwaGFzZTJDaG9pY2VzOiBSZWNvcmQ8bnVtYmVyLCBDYW5kaWRhdGVJZD4gPSB7fTtcbiAgY29uc3QgcGhhc2UyQ291bnRzID0gZW1wdHlDb3VudHMoKTtcbiAgZm9yIChjb25zdCB2IG9mIHNlbGVjdGVkKSB7XG4gICAgY29uc3QgYmxlbmRlZCA9IFsuLi5DQU5ESURBVEVTXS5zb3J0KFxuICAgICAgKGEsIGIpID0+XG4gICAgICAgIHYudXRpbGl0aWVzW2JdICogMC42ICtcbiAgICAgICAgYXZnVXRpbFtiXSAqIDAuNCAtXG4gICAgICAgICh2LnV0aWxpdGllc1thXSAqIDAuNiArIGF2Z1V0aWxbYV0gKiAwLjQpXG4gICAgKTtcbiAgICBwaGFzZTJDaG9pY2VzW3YuaWRdID0gYmxlbmRlZFswXTtcbiAgICBwaGFzZTJDb3VudHNbYmxlbmRlZFswXV0rKztcbiAgfVxuXG4gIC8vIFBoYXNlIDM6IENvbnNlbnN1cyBSZWNvbW1lbmRhdGlvbiBcdTIwMTQgc3VwZXJtYWpvcml0eSBjb252ZXJnZW5jZSAoMzAlIHBlcnNvbmFsLCA3MCUgc2hhcmVkIGdvb2QpXG4gIGNvbnN0IHBoYXNlM0Nob2ljZXM6IFJlY29yZDxudW1iZXIsIENhbmRpZGF0ZUlkPiA9IHt9O1xuICBjb25zdCBwaGFzZTNDb3VudHMgPSBlbXB0eUNvdW50cygpO1xuICBmb3IgKGNvbnN0IHYgb2Ygc2VsZWN0ZWQpIHtcbiAgICBjb25zdCBibGVuZGVkID0gWy4uLkNBTkRJREFURVNdLnNvcnQoXG4gICAgICAoYSwgYikgPT5cbiAgICAgICAgdi51dGlsaXRpZXNbYl0gKiAwLjMyICtcbiAgICAgICAgYXZnVXRpbFtiXSAqIDAuNjggLVxuICAgICAgICAodi51dGlsaXRpZXNbYV0gKiAwLjMyICsgYXZnVXRpbFthXSAqIDAuNjgpXG4gICAgKTtcbiAgICAvLyBLZWVwIDEtMiBzdGF1bmNoIGhvbGRvdXRzIGlmIHRoZWlyIHBlcnNvbmFsIHV0aWxpdHkgZm9yIGJyaWRnZSBpcyB2ZXJ5IGxvdywgZm9yIHJlYWxpc21cbiAgICBjb25zdCBwaWNrID1cbiAgICAgIHYudXRpbGl0aWVzW2JyaWRnZUNhbmRpZGF0ZV0gPCAzNiAmJiBybmcoKSA8IDAuNDVcbiAgICAgICAgPyB2LnJhbmtpbmdbMF1cbiAgICAgICAgOiBibGVuZGVkWzBdO1xuICAgIHBoYXNlM0Nob2ljZXNbdi5pZF0gPSBwaWNrO1xuICAgIHBoYXNlM0NvdW50c1twaWNrXSsrO1xuICB9XG5cbiAgY29uc3QgcGhhc2VzOiBBc3NlbWJseVBoYXNlW10gPSBbXG4gICAge1xuICAgICAgcGhhc2VOdW1iZXI6IDEsXG4gICAgICB0aXRsZTogJzEuIFJhbmRvbSBEcmF3IChTb3J0aXRpb24pJyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnMTUgZXZlcnlkYXkgbmVpZ2hib3JzIGFyZSByYW5kb21seSBzZWxlY3RlZCB0byBtaXJyb3IgdGhlIHdob2xlIHRvd24uJyxcbiAgICAgIG1lbWJlckNob2ljZXM6IHBoYXNlMUNob2ljZXMsXG4gICAgICBjb3VudHM6IHBoYXNlMUNvdW50cyxcbiAgICB9LFxuICAgIHtcbiAgICAgIHBoYXNlTnVtYmVyOiAyLFxuICAgICAgdGl0bGU6ICcyLiBMaXN0ZW5pbmcgJiBUcmFkZS1vZmZzJyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnQ2l0aXplbnMgaGVhciBlYWNoIG90aGVyXHUyMDE5cyBuZWVkcyBhbmQgbm90aWNlIHdoaWNoIHBsYW5zIHdvcmsgZm9yIGV2ZXJ5b25lLicsXG4gICAgICBtZW1iZXJDaG9pY2VzOiBwaGFzZTJDaG9pY2VzLFxuICAgICAgY291bnRzOiBwaGFzZTJDb3VudHMsXG4gICAgfSxcbiAgICB7XG4gICAgICBwaGFzZU51bWJlcjogMyxcbiAgICAgIHRpdGxlOiAnMy4gU2hhcmVkIENvbnNlbnN1cycsXG4gICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgJ1RoZSBtaW5pLXB1YmxpYyByZWNvbW1lbmRzIGEgaGlnaC10cnVzdCBzb2x1dGlvbiB3aXRoIHN1cGVybWFqb3JpdHkgc3VwcG9ydC4nLFxuICAgICAgbWVtYmVyQ2hvaWNlczogcGhhc2UzQ2hvaWNlcyxcbiAgICAgIGNvdW50czogcGhhc2UzQ291bnRzLFxuICAgIH0sXG4gIF07XG5cbiAgY29uc3Qgd2lubmVySWQgPSBbLi4uQ0FORElEQVRFU10uc29ydChcbiAgICAoYSwgYikgPT4gcGhhc2UzQ291bnRzW2JdIC0gcGhhc2UzQ291bnRzW2FdXG4gIClbMF07XG4gIGNvbnN0IG1ldHJpY3MgPSBjb21wdXRlRWxlY3RvcmF0ZU1ldHJpY3Modm90ZXJzLCB3aW5uZXJJZCk7XG4gIGNvbnN0IHdpbm5pbmdNZXRyaWNQY3QgPSBNYXRoLnJvdW5kKFxuICAgIChwaGFzZTNDb3VudHNbd2lubmVySWRdIC8gYXNzZW1ibHlTaXplKSAqIDEwMFxuICApO1xuXG4gIGNvbnN0IHRha2Vhd2F5ID0gYCR7cGhhc2UzQ291bnRzW3dpbm5lcklkXX0gb2YgJHthc3NlbWJseVNpemV9IHJhbmRvbWx5IGRyYXduIGNpdGl6ZW5zICgke3dpbm5pbmdNZXRyaWNQY3R9JSkgY29udmVyZ2VkIG9uIGEgY29uc2Vuc3VzIHBsYW4gYWZ0ZXIgbGlzdGVuaW5nIHRvZ2V0aGVyIWA7XG5cbiAgcmV0dXJuIHtcbiAgICBhbGdvcml0aG06ICdhc3NlbWJseScsXG4gICAgd2lubmVySWQsXG4gICAgZmluYWxDb3VudHM6IHBoYXNlM0NvdW50cyxcbiAgICBtYXhDb3VudDogYXNzZW1ibHlTaXplLFxuICAgIHdpbm5pbmdNZXRyaWNQY3QsXG4gICAgLi4ubWV0cmljcyxcbiAgICB0YWtlYXdheSxcbiAgICBhc3NlbWJseU1lbWJlcklkczogc2VsZWN0ZWQubWFwKCh2KSA9PiB2LmlkKSxcbiAgICBhc3NlbWJseVBoYXNlczogcGhhc2VzLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcnVuQWxnb3JpdGhtKFxuICBhbGdvcml0aG06IEFsZ29yaXRobUlkLFxuICB2b3RlcnM6IFZvdGVyW10sXG4gIHNlZWQ6IG51bWJlclxuKTogQWxnb3JpdGhtUmVzdWx0IHtcbiAgc3dpdGNoIChhbGdvcml0aG0pIHtcbiAgICBjYXNlICdmcHRwJzpcbiAgICAgIHJldHVybiBydW5GcHRwKHZvdGVycyk7XG4gICAgY2FzZSAncmN2JzpcbiAgICAgIHJldHVybiBydW5SY3Yodm90ZXJzKTtcbiAgICBjYXNlICdhcHByb3ZhbCc6XG4gICAgICByZXR1cm4gcnVuQXBwcm92YWwodm90ZXJzKTtcbiAgICBjYXNlICdhc3NlbWJseSc6XG4gICAgICByZXR1cm4gcnVuQ2l0aXplbkFzc2VtYmx5KHZvdGVycywgc2VlZCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBBbGdvcml0aG1JZCwgQ29uY2VwdEVudHJ5LCBTY2VuYXJpb1NwZWMsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNDRU5BUklPUzogU2NlbmFyaW9TcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ2NvbW11bml0eS1wYXJrJyxcbiAgICB0aXRsZTogJ0NvbW11bml0eSBQYXJrIEZ1bmQnLFxuICAgIHRvd25OYW1lOiAnTWFwbGV3b29kJyxcbiAgICBidWRnZXRPckNvbnRleHQ6ICckMjUwLDAwMCBQYXJrIEdyYW50JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJzEwMCBNYXBsZXdvb2QgcmVzaWRlbnRzIGFyZSB2b3Rpbmcgb24gaG93IHRvIHVwZ3JhZGUgT2FrcmlkZ2UgUGFyay4gTm90aWNlIGhvdyBvbmUgbG91ZCBtaW5vcml0eSBmYXZvcml0ZSBjb21wZXRlcyBhZ2FpbnN0IHRocmVlIGZyaWVuZGx5IHBhcmsgcGxhbnMhJyxcbiAgICBkZWZhdWx0U3BvaWxlclNwbGl0OiA3OCxcbiAgICBkZWZhdWx0UG9sYXJpemF0aW9uOiA3MixcbiAgICBjYW5kaWRhdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnQScsXG4gICAgICAgIHNob3J0TmFtZTogJ1NrYXRlcGFyaycsXG4gICAgICAgIG5hbWU6ICdTa2F0ZXBhcmsgT25seScsXG4gICAgICAgIHRhZ2xpbmU6ICdDb25jcmV0ZSBib3dscyAmIHJhbXBzIGNvdmVyaW5nIHRoZSB3aG9sZSBwYXJrJyxcbiAgICAgICAgcm9sZUxhYmVsOiAnUGFzc2lvbmF0ZSBNaW5vcml0eScsXG4gICAgICAgIGFyY2hldHlwZTogJ2RpdmlzaXZlJyxcbiAgICAgICAgY29sb3I6ICcjRUM3NjZCJyxcbiAgICAgICAgc29mdENvbG9yOiAnI0ZERUNFQicsXG4gICAgICAgIGRhcmtDb2xvcjogJyM4QjI5MjInLFxuICAgICAgICBpY29uOiAnXHVEODNEXHVERUY5JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQicsXG4gICAgICAgIHNob3J0TmFtZTogJ0NvbW11bml0eSBHcmVlbicsXG4gICAgICAgIG5hbWU6ICdNdWx0aS1Vc2UgQ29tbXVuaXR5IEdyZWVuJyxcbiAgICAgICAgdGFnbGluZTogJ1NoYWRlZCBwYXRocywgcGljbmljIGxhd24sIHNtYWxsIHBsYXkgJiBza2F0ZSBjb3JuZXInLFxuICAgICAgICByb2xlTGFiZWw6ICdCcm9hZCBDb25zZW5zdXMnLFxuICAgICAgICBhcmNoZXR5cGU6ICdjb25zZW5zdXMnLFxuICAgICAgICBjb2xvcjogJyM0M0JDOTMnLFxuICAgICAgICBzb2Z0Q29sb3I6ICcjRTVGN0YwJyxcbiAgICAgICAgZGFya0NvbG9yOiAnIzE0NUQ0NScsXG4gICAgICAgIGljb246ICdcdUQ4M0NcdURGMzMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdDJyxcbiAgICAgICAgc2hvcnROYW1lOiAnQm90YW5pY2FsIEdhcmRlbicsXG4gICAgICAgIG5hbWU6ICdRdWlldCBCb3RhbmljYWwgR2FyZGVuJyxcbiAgICAgICAgdGFnbGluZTogJ1BlYWNlZnVsIG5hdGl2ZSB3aWxkZmxvd2VycyAmIHJlYWRpbmcgYmVuY2hlcycsXG4gICAgICAgIHJvbGVMYWJlbDogJ1F1aWV0IEZhdm9yaXRlJyxcbiAgICAgICAgYXJjaGV0eXBlOiAnbmljaGUnLFxuICAgICAgICBjb2xvcjogJyM5MTdCRTUnLFxuICAgICAgICBzb2Z0Q29sb3I6ICcjRjBFQ0ZEJyxcbiAgICAgICAgZGFya0NvbG9yOiAnIzQzMkU4OCcsXG4gICAgICAgIGljb246ICdcdUQ4M0NcdURGMzcnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdEJyxcbiAgICAgICAgc2hvcnROYW1lOiAnRG9nICYgU3BsYXNoJyxcbiAgICAgICAgbmFtZTogJ0RvZyBQYXJrICYgU3BsYXNoIFBhZCcsXG4gICAgICAgIHRhZ2xpbmU6ICdGZW5jZWQgZG9nIHJ1biBwbHVzIHN1bW1lciB3YXRlciBzcGxhc2ggcGFkJyxcbiAgICAgICAgcm9sZUxhYmVsOiAnRnJpZW5kbHkgU3BsaXQnLFxuICAgICAgICBhcmNoZXR5cGU6ICdzcG9pbGVyJyxcbiAgICAgICAgY29sb3I6ICcjNEZBM0UzJyxcbiAgICAgICAgc29mdENvbG9yOiAnI0U3RjRGRCcsXG4gICAgICAgIGRhcmtDb2xvcjogJyMxODRGN0InLFxuICAgICAgICBpY29uOiAnXHVEODNEXHVEQzNFJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Nob29sLXNjaGVkdWxlJyxcbiAgICB0aXRsZTogJ1NjaG9vbCBTY2hlZHVsZSBSZWZvcm0nLFxuICAgIHRvd25OYW1lOiAnUml2ZXJ2aWV3IERpc3RyaWN0JyxcbiAgICBidWRnZXRPckNvbnRleHQ6ICdLXHUyMDEzMTIgQmVsbCBTY2hlZHVsZScsXG4gICAgc3VtbWFyeTpcbiAgICAgICcxMDAgc3R1ZGVudHMsIHBhcmVudHMsIGFuZCB0ZWFjaGVycyBhcmUgY2hvb3NpbmcgbmV4dCB5ZWFyXHUyMDE5cyBzY2hvb2wgc2NoZWR1bGUuIENhbiB0aGUgdm90aW5nIHJ1bGUgZmluZCBhIHBsYW4gbW9zdCBmYW1pbGllcyBjYW4gbGl2ZSB3aXRoPycsXG4gICAgZGVmYXVsdFNwb2lsZXJTcGxpdDogNzQsXG4gICAgZGVmYXVsdFBvbGFyaXphdGlvbjogNjgsXG4gICAgY2FuZGlkYXRlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICBzaG9ydE5hbWU6ICc3OjAwIEFNIFN0YXJ0JyxcbiAgICAgICAgbmFtZTogJzc6MDAgQU0gVWx0cmEtRWFybHkgU3RhcnQnLFxuICAgICAgICB0YWdsaW5lOiAnRmluaXNoIHNjaG9vbCBieSAxOjMwIFBNIGZvciBlYXJseSBzcG9ydHMgJiBqb2JzJyxcbiAgICAgICAgcm9sZUxhYmVsOiAnUGFzc2lvbmF0ZSBNaW5vcml0eScsXG4gICAgICAgIGFyY2hldHlwZTogJ2RpdmlzaXZlJyxcbiAgICAgICAgY29sb3I6ICcjRUM3NjZCJyxcbiAgICAgICAgc29mdENvbG9yOiAnI0ZERUNFQicsXG4gICAgICAgIGRhcmtDb2xvcjogJyM4QjI5MjInLFxuICAgICAgICBpY29uOiAnXHUyM0YwJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQicsXG4gICAgICAgIHNob3J0TmFtZTogJzg6MzAgQU0gQmFsYW5jZWQnLFxuICAgICAgICBuYW1lOiAnODozMCBBTSBCYWxhbmNlZCBTdGFydCcsXG4gICAgICAgIHRhZ2xpbmU6ICdIZWFsdGhpZXIgc2xlZXAgKyBzdGFuZGFyZCBhZnRlci1zY2hvb2wgY2x1YnMnLFxuICAgICAgICByb2xlTGFiZWw6ICdCcm9hZCBDb25zZW5zdXMnLFxuICAgICAgICBhcmNoZXR5cGU6ICdjb25zZW5zdXMnLFxuICAgICAgICBjb2xvcjogJyM0M0JDOTMnLFxuICAgICAgICBzb2Z0Q29sb3I6ICcjRTVGN0YwJyxcbiAgICAgICAgZGFya0NvbG9yOiAnIzE0NUQ0NScsXG4gICAgICAgIGljb246ICdcdTI2MDBcdUZFMEYnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdDJyxcbiAgICAgICAgc2hvcnROYW1lOiAnNC1EYXkgV2VlaycsXG4gICAgICAgIG5hbWU6ICc0LURheSBFeHRlbmRlZCBXZWVrJyxcbiAgICAgICAgdGFnbGluZTogJ0xvbmdlciBNb25cdTIwMTNUaHUgZGF5cyB3aXRoIEZyaWRheXMgb2ZmIGZvciBwcm9qZWN0cycsXG4gICAgICAgIHJvbGVMYWJlbDogJ05pY2hlIEZhdm9yaXRlJyxcbiAgICAgICAgYXJjaGV0eXBlOiAnbmljaGUnLFxuICAgICAgICBjb2xvcjogJyM5MTdCRTUnLFxuICAgICAgICBzb2Z0Q29sb3I6ICcjRjBFQ0ZEJyxcbiAgICAgICAgZGFya0NvbG9yOiAnIzQzMkU4OCcsXG4gICAgICAgIGljb246ICdcdUQ4M0RcdURDQzUnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdEJyxcbiAgICAgICAgc2hvcnROYW1lOiAnRmxleCBCbG9jaycsXG4gICAgICAgIG5hbWU6ICdGbGV4aWJsZSBBZHZpc29yeSBCbG9jaycsXG4gICAgICAgIHRhZ2xpbmU6ICc4OjE1IEFNIHN0YXJ0IHdpdGggcm90YXRpbmcgc3R1ZHkgJiBhcnQgcGVyaW9kcycsXG4gICAgICAgIHJvbGVMYWJlbDogJ0ZyaWVuZGx5IFNwbGl0JyxcbiAgICAgICAgYXJjaGV0eXBlOiAnc3BvaWxlcicsXG4gICAgICAgIGNvbG9yOiAnIzRGQTNFMycsXG4gICAgICAgIHNvZnRDb2xvcjogJyNFN0Y0RkQnLFxuICAgICAgICBkYXJrQ29sb3I6ICcjMTg0RjdCJyxcbiAgICAgICAgaWNvbjogJ1x1RDgzQ1x1REZBOCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RyYW5zaXQtYnVkZ2V0JyxcbiAgICB0aXRsZTogJ05laWdoYm9yaG9vZCBUcmFuc2l0JyxcbiAgICB0b3duTmFtZTogJ0NlZGFyIEhpbGxzJyxcbiAgICBidWRnZXRPckNvbnRleHQ6ICckMS4yTSBTdHJlZXQgVXBncmFkZScsXG4gICAgc3VtbWFyeTpcbiAgICAgICcxMDAgbmVpZ2hib3JzIGFyZSBkZWNpZGluZyBob3cgdG8gaW1wcm92ZSBNYWluIEF2ZW51ZS4gV2F0Y2ggaG93IHNwbGl0dGluZyBzdXBwb3J0IGFjcm9zcyB0aHJlZSBncmVlbiBvcHRpb25zIGNoYW5nZXMgdGhlIHdpbm5lciEnLFxuICAgIGRlZmF1bHRTcG9pbGVyU3BsaXQ6IDgwLFxuICAgIGRlZmF1bHRQb2xhcml6YXRpb246IDc1LFxuICAgIGNhbmRpZGF0ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdBJyxcbiAgICAgICAgc2hvcnROYW1lOiAnRXh0cmEgQ2FyIExhbmUnLFxuICAgICAgICBuYW1lOiAnV2lkZW4gSGlnaHdheSBMYW5lJyxcbiAgICAgICAgdGFnbGluZTogJ1JlbW92ZSBzaWRld2Fsa3MgJiB0cmVlcyB0byBhZGQgYSBmYXN0IGNhciBsYW5lJyxcbiAgICAgICAgcm9sZUxhYmVsOiAnUGFzc2lvbmF0ZSBNaW5vcml0eScsXG4gICAgICAgIGFyY2hldHlwZTogJ2RpdmlzaXZlJyxcbiAgICAgICAgY29sb3I6ICcjRUM3NjZCJyxcbiAgICAgICAgc29mdENvbG9yOiAnI0ZERUNFQicsXG4gICAgICAgIGRhcmtDb2xvcjogJyM4QjI5MjInLFxuICAgICAgICBpY29uOiAnXHVEODNEXHVERTk3JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQicsXG4gICAgICAgIHNob3J0TmFtZTogJ0Jpa2UgJiBCdXMnLFxuICAgICAgICBuYW1lOiAnUHJvdGVjdGVkIEJpa2UgJiBCdXMgTGFuZXMnLFxuICAgICAgICB0YWdsaW5lOiAnU2FmZSBiaWtld2F5cywgZmFzdGVyIGJ1c2VzLCBhbmQgY2FsbWVyIHRyYWZmaWMnLFxuICAgICAgICByb2xlTGFiZWw6ICdCcm9hZCBDb25zZW5zdXMnLFxuICAgICAgICBhcmNoZXR5cGU6ICdjb25zZW5zdXMnLFxuICAgICAgICBjb2xvcjogJyM0M0JDOTMnLFxuICAgICAgICBzb2Z0Q29sb3I6ICcjRTVGN0YwJyxcbiAgICAgICAgZGFya0NvbG9yOiAnIzE0NUQ0NScsXG4gICAgICAgIGljb246ICdcdUQ4M0RcdURFOEMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdDJyxcbiAgICAgICAgc2hvcnROYW1lOiAnTWluaS1TaHV0dGxlJyxcbiAgICAgICAgbmFtZTogJ0ZyZWUgRWxlY3RyaWMgTWljcm8tU2h1dHRsZScsXG4gICAgICAgIHRhZ2xpbmU6ICdMb29waW5nIG5laWdoYm9yaG9vZCB2YW4gZXZlcnkgMTAgbWludXRlcycsXG4gICAgICAgIHJvbGVMYWJlbDogJ05pY2hlIEZhdm9yaXRlJyxcbiAgICAgICAgYXJjaGV0eXBlOiAnbmljaGUnLFxuICAgICAgICBjb2xvcjogJyM5MTdCRTUnLFxuICAgICAgICBzb2Z0Q29sb3I6ICcjRjBFQ0ZEJyxcbiAgICAgICAgZGFya0NvbG9yOiAnIzQzMkU4OCcsXG4gICAgICAgIGljb246ICdcdTI2QTEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdEJyxcbiAgICAgICAgc2hvcnROYW1lOiAnU2FmZSBDcm9zc3dhbGtzJyxcbiAgICAgICAgbmFtZTogJ1BlZGVzdHJpYW4gUGxhemFzICYgQ3Jvc3N3YWxrcycsXG4gICAgICAgIHRhZ2xpbmU6ICdXaWRlIHNpZGV3YWxrcywgcmFpc2VkIGNyb3Nzd2Fsa3MsIGFuZCB0cmVlcycsXG4gICAgICAgIHJvbGVMYWJlbDogJ0ZyaWVuZGx5IFNwbGl0JyxcbiAgICAgICAgYXJjaGV0eXBlOiAnc3BvaWxlcicsXG4gICAgICAgIGNvbG9yOiAnIzRGQTNFMycsXG4gICAgICAgIHNvZnRDb2xvcjogJyNFN0Y0RkQnLFxuICAgICAgICBkYXJrQ29sb3I6ICcjMTg0RjdCJyxcbiAgICAgICAgaWNvbjogJ1x1RDgzRFx1REVCNicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQUxHT1JJVEhNX01FVEE6IFJlY29yZDxcbiAgQWxnb3JpdGhtSWQsXG4gIHtcbiAgICBpZDogQWxnb3JpdGhtSWQ7XG4gICAgc2hvcnROYW1lOiBzdHJpbmc7XG4gICAgbmFtZTogc3RyaW5nO1xuICAgIHN1YnRpdGxlOiBzdHJpbmc7XG4gICAgY29uY2VwdElkOiBzdHJpbmc7XG4gIH1cbj4gPSB7XG4gIGZwdHA6IHtcbiAgICBpZDogJ2ZwdHAnLFxuICAgIHNob3J0TmFtZTogJ1BpY2sgT25lJyxcbiAgICBuYW1lOiAnRmlyc3QtUGFzdC1UaGUtUG9zdCcsXG4gICAgc3VidGl0bGU6ICdFYWNoIHZvdGVyIHBpY2tzIDEgZmF2b3JpdGUuIEhpZ2hlc3QgcGlsZSB3aW5zLicsXG4gICAgY29uY2VwdElkOiAnZnB0cC1zcG9pbGVyJyxcbiAgfSxcbiAgcmN2OiB7XG4gICAgaWQ6ICdyY3YnLFxuICAgIHNob3J0TmFtZTogJ1JhbmtlZC1DaG9pY2UnLFxuICAgIG5hbWU6ICdSYW5rZWQtQ2hvaWNlIFZvdGluZycsXG4gICAgc3VidGl0bGU6ICdFbGltaW5hdGUgbG93ZXN0ICYgdHJhbnNmZXIgYmFsbG90cyB0byAybmQgY2hvaWNlcy4nLFxuICAgIGNvbmNlcHRJZDogJ3Jjdi1ydW5vZmYnLFxuICB9LFxuICBhcHByb3ZhbDoge1xuICAgIGlkOiAnYXBwcm92YWwnLFxuICAgIHNob3J0TmFtZTogJ0FwcHJvdmFsJyxcbiAgICBuYW1lOiAnQXBwcm92YWwgVm90aW5nJyxcbiAgICBzdWJ0aXRsZTogJ1ZvdGVycyBjaGVjayBldmVyeSBvcHRpb24gdGhleSB3b3VsZCBiZSBoYXBweSB3aXRoLicsXG4gICAgY29uY2VwdElkOiAnYXBwcm92YWwtdm90aW5nJyxcbiAgfSxcbiAgYXNzZW1ibHk6IHtcbiAgICBpZDogJ2Fzc2VtYmx5JyxcbiAgICBzaG9ydE5hbWU6ICdBc3NlbWJseScsXG4gICAgbmFtZTogJ0NpdGl6ZW4gQXNzZW1ibHknLFxuICAgIHN1YnRpdGxlOiAnMTUgcmFuZG9tbHkgZHJhd24gY2l0aXplbnMgdGFsayAmIGJ1aWxkIGNvbnNlbnN1cy4nLFxuICAgIGNvbmNlcHRJZDogJ2NpdGl6ZW4tYXNzZW1ibHknLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0RW50cnk+ID0ge1xuICAnZnB0cC1zcG9pbGVyJzoge1xuICAgIGlkOiAnZnB0cC1zcG9pbGVyJyxcbiAgICB0aXRsZTogJ0ZpcnN0LVBhc3QtVGhlLVBvc3QgJiBUaGUgU3BvaWxlciBFZmZlY3QnLFxuICAgIGJhZGdlOiAnUnVsZSAjMSBcdTIwMjIgUGx1cmFsaXR5IE1hdGgnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdJbiBcIlBpY2sgT25lXCIgdm90aW5nLCB3aG9ldmVyIGdldHMgdGhlIG1vc3QgMXN0LWNob2ljZSB2b3RlcyB3aW5zXHUyMDE0ZXZlbiBpZiBvdmVyIDYwJSBvZiB0aGUgdG93biBkaXNsaWtlcyB0aGVtISBXaGVuIHNpbWlsYXIgaWRlYXMgc2hhcmUgdGhlIHNhbWUgZ3JvdXAgb2Ygdm90ZXJzLCB0aGV5IHNwbGl0IHRoZSB2b3RlLiBUaGF0IGlzIGNhbGxlZCB0aGUgU3BvaWxlciBFZmZlY3QuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ0ltYWdpbmUgMyBmcmllbmRzIHdhbnQgZGlmZmVyZW50IGZsYXZvcnMgb2YgaWNlIGNyZWFtIHdoaWxlIDIgZnJpZW5kcyB3YW50IGJyb2Njb2xpLiBCZWNhdXNlIHRoZSBpY2UtY3JlYW0gdm90ZXJzIHNwbGl0IHRoZWlyIHZvdGVzIDFcdTIwMTMxXHUyMDEzMSwgYnJvY2NvbGkgd2lucyAyIHRvIDEhJyxcbiAgICB0YWtlYXdheVRpcDpcbiAgICAgICdXYXRjaCB0aGUgQmFsYW5jZSBTY2FsZSB0aWx0IHRvd2FyZCBQb2xhcml6YXRpb24gd2hlbiBhIGRpdmlzaXZlIGNob2ljZSB3aW5zIHdpdGhvdXQgYSBtYWpvcml0eS4nLFxuICB9LFxuICAncmN2LXJ1bm9mZic6IHtcbiAgICBpZDogJ3Jjdi1ydW5vZmYnLFxuICAgIHRpdGxlOiAnUmFua2VkLUNob2ljZSBWb3RpbmcgKEluc3RhbnQgUnVub2ZmKScsXG4gICAgYmFkZ2U6ICdSdWxlICMyIFx1MjAyMiBCYWxsb3QgQ2FzY2FkZScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0luc3RlYWQgb2YgcGlja2luZyBqdXN0IG9uZSBvcHRpb24sIHZvdGVycyByYW5rIHRoZWlyIGNob2ljZXMgMXN0LCAybmQsIDNyZCwgYW5kIDR0aC4gSWYgbm9ib2R5IGdldHMgb3ZlciA1MCUsIHRoZSBsb3dlc3Qgb3B0aW9uIGlzIGVsaW1pbmF0ZWQgYW5kIHRob3NlIHZvdGVyc1x1MjAxOSBiYWxsb3RzIGZsb3cgYXV0b21hdGljYWxseSB0byB0aGVpciBuZXh0IGZhdm9yaXRlIScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdDaXRpZXMgbGlrZSBNaW5uZWFwb2xpcywgUG9ydGxhbmQsIGFuZCBzdGF0ZXMgbGlrZSBNYWluZSBhbmQgQWxhc2thIHVzZSBSYW5rZWQtQ2hvaWNlIFZvdGluZyBzbyB2b3RlcnMgbmV2ZXIgaGF2ZSB0byB3b3JyeSBhYm91dCBcIndhc3RpbmdcIiBhIHZvdGUgb24gdGhlaXIgdHJ1ZSBmYXZvcml0ZS4nLFxuICAgIHRha2Vhd2F5VGlwOlxuICAgICAgJ1dhdGNoIHRoZSBwYXN0ZWwgcmliYm9ucyBmbG93IGZyb20gZWxpbWluYXRlZCBiYXJzIGludG8gdm90ZXJzXHUyMDE5IGJhY2t1cCBjaG9pY2VzIHVudGlsIGEgbWFqb3JpdHkgd2lubmVyIGVtZXJnZXMhJyxcbiAgfSxcbiAgJ2FwcHJvdmFsLXZvdGluZyc6IHtcbiAgICBpZDogJ2FwcHJvdmFsLXZvdGluZycsXG4gICAgdGl0bGU6ICdBcHByb3ZhbCBWb3RpbmcnLFxuICAgIGJhZGdlOiAnUnVsZSAjMyBcdTIwMjIgQ2hlY2sgQWxsIFlvdSBMaWtlJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnV2l0aCBBcHByb3ZhbCBWb3RpbmcsIHlvdSBjYW4gdm90ZSBcIlllc1wiIGZvciBhcyBtYW55IG9wdGlvbnMgYXMgeW91IGxpa2UhIFlvdSBkbyBub3QgaGF2ZSB0byBjaG9vc2UgYmV0d2VlbiB0d28gZ29vZCBpZGVhcy4gVGhlIG9wdGlvbiBhcHByb3ZlZCBieSB0aGUgd2lkZXN0IHNoYXJlIG9mIHRoZSBjb21tdW5pdHkgd2lucy4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnVXNlZCBieSBjaXRpZXMgbGlrZSBGYXJnbyBhbmQgU3QuIExvdWlzXHUyMDE0YW5kIGJ5IHNjaWVudGlzdHMgY2hvb3NpbmcgYXdhcmQgd2lubmVyc1x1MjAxNEFwcHJvdmFsIFZvdGluZyByZXdhcmRzIGJyaWRnZS1idWlsZGluZyBwbGFucyB0aGF0IG1vc3QgcGVvcGxlIGZpbmQgYWNjZXB0YWJsZS4nLFxuICAgIHRha2Vhd2F5VGlwOlxuICAgICAgJ05vdGljZSBob3cgdG90YWwgYXBwcm92YWxzIGNhbiBhZGQgdXAgYWJvdmUgMTAwJSwgYW5kIGJyb2FkLWNvbnNlbnN1cyBwbGFucyBzdXJnZSBwYXN0IGRpdmlzaXZlIGV4dHJlbWVzIScsXG4gIH0sXG4gICdjaXRpemVuLWFzc2VtYmx5Jzoge1xuICAgIGlkOiAnY2l0aXplbi1hc3NlbWJseScsXG4gICAgdGl0bGU6ICdDaXRpemVuIEFzc2VtYmx5ICYgU29ydGl0aW9uJyxcbiAgICBiYWRnZTogJ1J1bGUgIzQgXHUyMDIyIFJhbmRvbSBNaW5pLVB1YmxpYycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1NvcnRpdGlvbiBtZWFucyBwaWNraW5nIGEgZmFpciwgcmFuZG9tIHNhbXBsZSBvZiBldmVyeWRheSBjaXRpemVuc1x1MjAxNGp1c3QgbGlrZSBhIGp1cnkhIFRoaXMgMTUtcGVyc29uIFwibWluaS1wdWJsaWNcIiBsaXN0ZW5zIHRvIG5laWdoYm9ycywgd2VpZ2hzIHRyYWRlLW9mZnMgdG9nZXRoZXIsIGFuZCB3b3JrcyB0b3dhcmQgYSBzaGFyZWQgY29uc2Vuc3VzLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdDb3VudHJpZXMgbGlrZSBJcmVsYW5kLCBGcmFuY2UsIGFuZCBjaXRpZXMgYWNyb3NzIE9yZWdvbiBhbmQgQ2FuYWRhIGhhdmUgdXNlZCBDaXRpemVuIEFzc2VtYmxpZXMgdG8gc29sdmUgdG91Z2ggY2xpbWF0ZSBhbmQgbmVpZ2hib3Job29kIGJ1ZGdldCBxdWVzdGlvbnMgd2l0aCBoaWdoIHB1YmxpYyB0cnVzdC4nLFxuICAgIHRha2Vhd2F5VGlwOlxuICAgICAgJ1dhdGNoIHRoZSAxNSByYW5kb21seSBkcmF3biBjaXRpemVucyBtb3ZlIGludG8gdGhlIERlbGliZXJhdGlvbiBSaW5nIGFuZCBzb2Z0ZW4gZXh0cmVtZSB2aWV3cyBhcyB0aGV5IGxpc3RlbiB0byBvbmUgYW5vdGhlci4nLFxuICB9LFxuICAndm90ZXItcmVncmV0Jzoge1xuICAgIGlkOiAndm90ZXItcmVncmV0JyxcbiAgICB0aXRsZTogJ1ZvdGVyIFJlZ3JldCB2cy4gQ29uc2Vuc3VzJyxcbiAgICBiYWRnZTogJ01hdGggTWV0cmljIFx1MjAyMiBMYWIgU3VtbWFyeScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1ZvdGVyIFJlZ3JldCBtZWFzdXJlcyBob3cgdW5oYXBweSB0aGUgd2hvbGUgdG93biBmZWVscyB3aXRoIHRoZSBmaW5hbCB3aW5uZXIgY29tcGFyZWQgdG8gdGhlaXIgZmF2b3JpdGUgY2hvaWNlLiBMb3dlciByZWdyZXQgbWVhbnMgbW9yZSBuZWlnaGJvcnMgZmVlbCBoZWFyZCBhbmQgcmVwcmVzZW50ZWQhJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ0Egdm90aW5nIHJ1bGUgd2l0aCBsb3cgVm90ZXIgUmVncmV0IGFuZCBoaWdoIENvbnNlbnN1cyBrZWVwcyBjb21tdW5pdGllcyB3b3JraW5nIHRvZ2V0aGVyIGluc3RlYWQgb2Ygc3BsaXR0aW5nIGludG8gYW5ncnkgdGVhbXMuJyxcbiAgICB0YWtlYXdheVRpcDpcbiAgICAgICdDb21wYXJlIGFsbCBmb3VyIHJ1bGVzIHNpZGUtYnktc2lkZSEgTm90aWNlIGhvdyB0aGUgZXhhY3Qgc2FtZSAxMDAgdm90ZXJzIGdldCBkcmFtYXRpY2FsbHkgbG93ZXIgcmVncmV0IHNpbXBseSBieSBjaGFuZ2luZyB0aGUgYmFsbG90IG1hdGguJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogMCxcbiAgICB0aXRsZTogJ1N0ZXAgMSBvZiA0IFx1MjAyMiBUZXN0IFwiUGljayBPbmVcIiBWb3RpbmcnLFxuICAgIGluc3RydWN0aW9uOlxuICAgICAgJ01lZXQgTWFwbGV3b29kXHUyMDE5cyAxMDAgdm90ZXJzISBFYWNoIGRvdCBpcyBhIG5laWdoYm9yIGNvbG9yZWQgYnkgdGhlaXIgIzEgcGFyayBjaG9pY2UuIFRhcCBcIlJ1biBQaWNrIE9uZVwiIHRvIHNlZSB3aG8gd2lucyB1bmRlciBGaXJzdC1QYXN0LVRoZS1Qb3N0LicsXG4gICAgdGFyZ2V0SGludDogJ1RhcCBcIlJ1biBQaWNrIE9uZVwiIGJlbG93JyxcbiAgfSxcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnU3RlcCAyIG9mIDQgXHUyMDIyIFRyeSBSYW5rZWQtQ2hvaWNlIFZvdGluZycsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnV2hvYVx1MjAxNFNrYXRlcGFyayBPbmx5IHdvbiB3aXRoIGp1c3QgfjM0JSwgbGVhdmluZyBtb3N0IG5laWdoYm9ycyB1bmhhcHB5ISBOb3cgc2VsZWN0IFwiMi4gUmFua2VkLUNob2ljZVwiIHRvIHRlc3QgdGhlIGV4YWN0IHNhbWUgMTAwIHZvdGVycyB3aXRoIGJhY2t1cCBjaG9pY2VzLicsXG4gICAgdGFyZ2V0SGludDogJ1RhcCBcIjIuIFJhbmtlZC1DaG9pY2VcIicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ1N0ZXAgMyBvZiA0IFx1MjAyMiBDb21wYXJlIEJhbGxvdCBNYXRoJyxcbiAgICBpbnN0cnVjdGlvbjpcbiAgICAgICdTZWUgaG93IHRyYW5zZmVycmluZyBiYWNrdXAgY2hvaWNlcyBmbGlwcGVkIHRoZSB3aW5uZXIgYW5kIGxvd2VyZWQgVm90ZXIgUmVncmV0PyBUYXAgXCJDb21wYXJlIEFsbCA0XCIgaW4gdGhlIHRvcCBiYXIgdG8gaW5zcGVjdCB0aGUgY2hhcnQhJyxcbiAgICB0YXJnZXRIaW50OiAnVGFwIFwiQ29tcGFyZSBBbGwgNFwiJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnU3RlcCA0IG9mIDQgXHUyMDIyIEZ1bGwgTGFiIFVubG9ja2VkIScsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnTm93IHRlc3QgQXBwcm92YWwgVm90aW5nICYgQ2l0aXplbiBBc3NlbWJseSwgb3IgZHJhZyB0aGUgU3BvaWxlciBTcGxpdCAmIFBvbGFyaXphdGlvbiBzbGlkZXJzIHRvIHJ1biB5b3VyIG93biBjaXZpY3MgZXhwZXJpbWVudHMhJyxcbiAgICB0YXJnZXRIaW50OiAnRXhwbG9yZSBhbGwgNCBydWxlcyAmIHNjZW5hcmlvcycsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7XG4gIEFMR09SSVRITV9NRVRBLFxuICBDT05DRVBUUyxcbiAgU0NFTkFSSU9TLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vc2ltdWxhdGlvbi9zY2VuYXJpb3MnO1xuaW1wb3J0IHtcbiAgQWxnb3JpdGhtSWQsXG4gIEFsZ29yaXRobVJlc3VsdCxcbiAgQ29uY2VwdEVudHJ5LFxuICBFbGVjdG9yYXRlUGFyYW1zLFxuICBTY2VuYXJpb1NwZWMsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUhhbmRsZXJzIHtcbiAgb25TdGFydExhYjogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RTY2VuYXJpbzogKHNjZW5hcmlvSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25TZWxlY3RBbGdvcml0aG06IChhbGdvOiBBbGdvcml0aG1JZCkgPT4gdm9pZDtcbiAgb25SdW5BbGdvcml0aG06ICgpID0+IHZvaWQ7XG4gIG9uVXBkYXRlRWxlY3RvcmF0ZTogKHBhcmFtczogRWxlY3RvcmF0ZVBhcmFtcykgPT4gdm9pZDtcbiAgb25OZXdFbGVjdG9yYXRlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZUNvbXBhcmU6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblRvZ2dsZUdsb3NzYXJ5OiAob3BlbjogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbkRpc21pc3NDb25jZXB0OiAoKSA9PiB2b2lkO1xuICBvblNraXBUdXRvcmlhbDogKCkgPT4gdm9pZDtcbn1cblxuY29uc3QgQUxHT19PUkRFUjogQWxnb3JpdGhtSWRbXSA9IFsnZnB0cCcsICdyY3YnLCAnYXBwcm92YWwnLCAnYXNzZW1ibHknXTtcblxuZXhwb3J0IGNsYXNzIExhYlVJIHtcbiAgcHJpdmF0ZSBoYW5kbGVyczogVUlIYW5kbGVycztcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzY2VuYXJpb1NlbGVjdDogSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVWYWx1ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGFyZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvc3NhcnlCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc3RhdHVzQmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFNraXBCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYWxnb1RhYnNDb250YWluZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJ1bkJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0Q2FyZDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzcG9pbGVyU2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNwb2lsZXJWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvbGFyU2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHBvbGFyVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBuZXdUb3duQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHREZWY6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRFeGFtcGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGlwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0Q2xvc2VCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY29tcGFyZU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wYXJlR3JpZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGFyZVN1YnRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wYXJlQ2xvc2VCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeUNsb3NlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihoYW5kbGVyczogVUlIYW5kbGVycykge1xuICAgIHRoaXMuaGFuZGxlcnMgPSBoYW5kbGVycztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5yZXEoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLnN0YXJ0QnRuID0gdGhpcy5yZXEoJ2J0bi1zdGFydC1sYWInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNjZW5hcmlvU2VsZWN0ID0gdGhpcy5yZXEoJ3NjZW5hcmlvLXNlbGVjdCcpIGFzIEhUTUxTZWxlY3RFbGVtZW50O1xuICAgIHRoaXMuc2NvcmVWYWx1ZSA9IHRoaXMucmVxKCdzY29yZS12YWx1ZScpO1xuICAgIHRoaXMuY29tcGFyZUJ0biA9IHRoaXMucmVxKCdidG4tY29tcGFyZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZ2xvc3NhcnlCdG4gPSB0aGlzLnJlcSgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5yZXEoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnN0YXR1c0Jhbm5lciA9IHRoaXMucmVxKCdzdGFnZS1zdGF0dXMtYmFubmVyJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lciA9IHRoaXMucmVxKCd0dXRvcmlhbC1iYW5uZXInKTtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUgPSB0aGlzLnJlcSgndHV0b3JpYWwtdGl0bGUnKTtcbiAgICB0aGlzLnR1dG9yaWFsQm9keSA9IHRoaXMucmVxKCd0dXRvcmlhbC1ib2R5Jyk7XG4gICAgdGhpcy50dXRvcmlhbFNraXBCdG4gPSB0aGlzLnJlcSgnYnRuLXNraXAtdHV0b3JpYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYWxnb1RhYnNDb250YWluZXIgPSB0aGlzLnJlcSgnYWxnby10YWJzJyk7XG4gICAgdGhpcy5ydW5CdG4gPSB0aGlzLnJlcSgnYnRuLXJ1bi1hbGdvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5yZXN1bHRDYXJkID0gdGhpcy5yZXEoJ3Jlc3VsdC1jYXJkJyk7XG5cbiAgICB0aGlzLnNwb2lsZXJTbGlkZXIgPSB0aGlzLnJlcSgnc2xpZGVyLXNwb2lsZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuc3BvaWxlclZhbCA9IHRoaXMucmVxKCd2YWwtc3BvaWxlcicpO1xuICAgIHRoaXMucG9sYXJTbGlkZXIgPSB0aGlzLnJlcSgnc2xpZGVyLXBvbGFyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnBvbGFyVmFsID0gdGhpcy5yZXEoJ3ZhbC1wb2xhcicpO1xuICAgIHRoaXMubmV3VG93bkJ0biA9IHRoaXMucmVxKCdidG4tbmV3LXRvd24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29uY2VwdE1vZGFsID0gdGhpcy5yZXEoJ2NvbmNlcHQtbW9kYWwnKTtcbiAgICB0aGlzLmNvbmNlcHRCYWRnZSA9IHRoaXMucmVxKCdjb25jZXB0LWJhZGdlJyk7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUgPSB0aGlzLnJlcSgnY29uY2VwdC10aXRsZScpO1xuICAgIHRoaXMuY29uY2VwdERlZiA9IHRoaXMucmVxKCdjb25jZXB0LWRlZicpO1xuICAgIHRoaXMuY29uY2VwdEV4YW1wbGUgPSB0aGlzLnJlcSgnY29uY2VwdC1leGFtcGxlJyk7XG4gICAgdGhpcy5jb25jZXB0VGlwID0gdGhpcy5yZXEoJ2NvbmNlcHQtdGlwJyk7XG4gICAgdGhpcy5jb25jZXB0Q2xvc2VCdG4gPSB0aGlzLnJlcSgnYnRuLWNvbmNlcHQtb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29tcGFyZU1vZGFsID0gdGhpcy5yZXEoJ2NvbXBhcmUtbW9kYWwnKTtcbiAgICB0aGlzLmNvbXBhcmVHcmlkID0gdGhpcy5yZXEoJ2NvbXBhcmUtZ3JpZCcpO1xuICAgIHRoaXMuY29tcGFyZVN1YnRpdGxlID0gdGhpcy5yZXEoJ2NvbXBhcmUtc3VidGl0bGUnKTtcbiAgICB0aGlzLmNvbXBhcmVDbG9zZUJ0biA9IHRoaXMucmVxKCdidG4tY29tcGFyZS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsID0gdGhpcy5yZXEoJ2dsb3NzYXJ5LW1vZGFsJyk7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QgPSB0aGlzLnJlcSgnZ2xvc3NhcnktbGlzdCcpO1xuICAgIHRoaXMuZ2xvc3NhcnlDbG9zZUJ0biA9IHRoaXMucmVxKCdidG4tZ2xvc3NhcnktY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucG9wdWxhdGVTY2VuYXJpb3MoKTtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVxKGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIHJlcXVpcmVkIERPTSBlbGVtZW50ICMke2lkfWApO1xuICAgIHJldHVybiBlbDtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVTY2VuYXJpb3MoKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuYXJpb1NlbGVjdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHMgb2YgU0NFTkFSSU9TKSB7XG4gICAgICBjb25zdCBvcHQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdvcHRpb24nKTtcbiAgICAgIG9wdC52YWx1ZSA9IHMuaWQ7XG4gICAgICBvcHQudGV4dENvbnRlbnQgPSBgJHtzLnRpdGxlfSAoJHtzLnRvd25OYW1lfSlgO1xuICAgICAgdGhpcy5zY2VuYXJpb1NlbGVjdC5hcHBlbmRDaGlsZChvcHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpKSB7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktYmFkZ2VcIj4ke2VudHJ5LmJhZGdlfTwvZGl2PlxuICAgICAgICA8aDQ+JHtlbnRyeS50aXRsZX08L2g0PlxuICAgICAgICA8cD4ke2VudHJ5LnBsYWluRGVmaW5pdGlvbn08L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1leGFtcGxlXCI+PHN0cm9uZz5SZWFsIGxpZmU6PC9zdHJvbmc+ICR7ZW50cnkucmVhbFdvcmxkRXhhbXBsZX08L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25TdGFydExhYigpKTtcbiAgICAvLyBBbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIG92ZXJsYXkgdG8gc3RhcnQgY2xlYW5seVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVycy5vblN0YXJ0TGFiKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5hcmlvU2VsZWN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25TZWxlY3RTY2VuYXJpbyh0aGlzLnNjZW5hcmlvU2VsZWN0LnZhbHVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMucnVuQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblJ1bkFsZ29yaXRobSgpKTtcbiAgICB0aGlzLmNvbXBhcmVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlQ29tcGFyZSh0cnVlKSk7XG4gICAgdGhpcy5jb21wYXJlQ2xvc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlQ29tcGFyZShmYWxzZSkpO1xuICAgIHRoaXMuY29tcGFyZU1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5jb21wYXJlTW9kYWwpIHRoaXMuaGFuZGxlcnMub25Ub2dnbGVDb21wYXJlKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ2xvc3NhcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlR2xvc3NhcnkodHJ1ZSkpO1xuICAgIHRoaXMuZ2xvc3NhcnlDbG9zZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Ub2dnbGVHbG9zc2FyeShmYWxzZSkpO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZ2xvc3NhcnlNb2RhbCkgdGhpcy5oYW5kbGVycy5vblRvZ2dsZUdsb3NzYXJ5KGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuY29uY2VwdENsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vbkRpc21pc3NDb25jZXB0KCkpO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5jb25jZXB0TW9kYWwpIHRoaXMuaGFuZGxlcnMub25EaXNtaXNzQ29uY2VwdCgpO1xuICAgIH0pO1xuICAgIHRoaXMudHV0b3JpYWxTa2lwQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblNraXBUdXRvcmlhbCgpKTtcblxuICAgIGNvbnN0IHB1c2hTbGlkZXJzID0gKCkgPT4ge1xuICAgICAgY29uc3Qgc3BvaWxlclNwbGl0ID0gTnVtYmVyKHRoaXMuc3BvaWxlclNsaWRlci52YWx1ZSk7XG4gICAgICBjb25zdCBwb2xhcml6YXRpb24gPSBOdW1iZXIodGhpcy5wb2xhclNsaWRlci52YWx1ZSk7XG4gICAgICB0aGlzLnNwb2lsZXJWYWwudGV4dENvbnRlbnQgPSBgJHtzcG9pbGVyU3BsaXR9JWA7XG4gICAgICB0aGlzLnBvbGFyVmFsLnRleHRDb250ZW50ID0gYCR7cG9sYXJpemF0aW9ufSVgO1xuICAgICAgdGhpcy5oYW5kbGVycy5vblVwZGF0ZUVsZWN0b3JhdGUoe1xuICAgICAgICBzcG9pbGVyU3BsaXQsXG4gICAgICAgIHBvbGFyaXphdGlvbixcbiAgICAgICAgc2VlZDogMCwgLy8gbWFpbiBwcmVzZXJ2ZXMgY3VycmVudCBzZWVkXG4gICAgICB9KTtcbiAgICB9O1xuICAgIHRoaXMuc3BvaWxlclNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIHB1c2hTbGlkZXJzKTtcbiAgICB0aGlzLnBvbGFyU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgcHVzaFNsaWRlcnMpO1xuICAgIHRoaXMubmV3VG93bkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25OZXdFbGVjdG9yYXRlKCkpO1xuICB9XG5cbiAgcHVibGljIHNldFRpdGxlVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXZpc2libGUpO1xuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnRvZ2dsZSgnb24tdGl0bGUtc2NyZWVuJywgdmlzaWJsZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NvcmUoc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NvcmVWYWx1ZS50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcgTXV0ZWQnIDogJ1x1RDgzRFx1REQwQSBTb3VuZCc7XG4gICAgdGhpcy5tdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKG11dGVkKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhdHVzQmFubmVyKHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzQmFubmVyLnRleHRDb250ZW50ID0gdGV4dDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY2VuYXJpb0FuZFNsaWRlcnMoc2NlbmFyaW86IFNjZW5hcmlvU3BlYywgcGFyYW1zOiBFbGVjdG9yYXRlUGFyYW1zKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuYXJpb1NlbGVjdC52YWx1ZSA9IHNjZW5hcmlvLmlkO1xuICAgIHRoaXMuc3BvaWxlclNsaWRlci52YWx1ZSA9IFN0cmluZyhwYXJhbXMuc3BvaWxlclNwbGl0KTtcbiAgICB0aGlzLnNwb2lsZXJWYWwudGV4dENvbnRlbnQgPSBgJHtwYXJhbXMuc3BvaWxlclNwbGl0fSVgO1xuICAgIHRoaXMucG9sYXJTbGlkZXIudmFsdWUgPSBTdHJpbmcocGFyYW1zLnBvbGFyaXphdGlvbik7XG4gICAgdGhpcy5wb2xhclZhbC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5wb2xhcml6YXRpb259JWA7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyQWxnb3JpdGhtVGFicyhcbiAgICBhY3RpdmU6IEFsZ29yaXRobUlkLFxuICAgIGNvbXBsZXRlZDogUGFydGlhbDxSZWNvcmQ8QWxnb3JpdGhtSWQsIEFsZ29yaXRobVJlc3VsdD4+LFxuICAgIGhpZ2hsaWdodEFsZ286IEFsZ29yaXRobUlkIHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmFsZ29UYWJzQ29udGFpbmVyLmlubmVySFRNTCA9ICcnO1xuICAgIEFMR09fT1JERVIuZm9yRWFjaCgoYWxnb0lkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG1ldGEgPSBBTEdPUklUSE1fTUVUQVthbGdvSWRdO1xuICAgICAgY29uc3QgZG9uZSA9IEJvb2xlYW4oY29tcGxldGVkW2FsZ29JZF0pO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdhbGdvLXRhYic7XG4gICAgICBpZiAoYWxnb0lkID09PSBhY3RpdmUpIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIGlmIChkb25lKSBidG4uY2xhc3NMaXN0LmFkZCgnZG9uZScpO1xuICAgICAgaWYgKGFsZ29JZCA9PT0gaGlnaGxpZ2h0QWxnbykgYnRuLmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLXB1bHNlJyk7XG4gICAgICBidG4uZGF0YXNldC5hbGdvID0gYWxnb0lkO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJhbGdvLW51bVwiPiR7aWR4ICsgMX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYWxnby1sYWJlbFwiPiR7bWV0YS5zaG9ydE5hbWV9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImFsZ28tY2hlY2tcIj4ke2RvbmUgPyAnXHUyNzEzJyA6ICcnfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0QWxnb3JpdGhtKGFsZ29JZCkpO1xuICAgICAgdGhpcy5hbGdvVGFic0NvbnRhaW5lci5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgYWN0aXZlTWV0YSA9IEFMR09SSVRITV9NRVRBW2FjdGl2ZV07XG4gICAgY29uc3QgaGFzUnVuID0gQm9vbGVhbihjb21wbGV0ZWRbYWN0aXZlXSk7XG4gICAgdGhpcy5ydW5CdG4udGV4dENvbnRlbnQgPSBoYXNSdW5cbiAgICAgID8gYFx1MjFCQiBSZXBsYXkgJHthY3RpdmVNZXRhLnNob3J0TmFtZX1gXG4gICAgICA6IGBcdTI1QjYgUnVuICR7YWN0aXZlTWV0YS5zaG9ydE5hbWV9YDtcblxuICAgIC8vIEhpZ2hsaWdodCBjb21wYXJlIGJ1dHRvbiB3aGVuIDIrIGFsZ29yaXRobXMgYXJlIHJlYWR5XG4gICAgY29uc3QgY291bnREb25lID0gT2JqZWN0LmtleXMoY29tcGxldGVkKS5sZW5ndGg7XG4gICAgdGhpcy5jb21wYXJlQnRuLnRleHRDb250ZW50ID0gYFx1RDgzRFx1RENDQSBDb21wYXJlICgke2NvdW50RG9uZX0vNClgO1xuICB9XG5cbiAgcHVibGljIHNldFJ1bkJ1dHRvbkhpZ2hsaWdodChwdWxzZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucnVuQnRuLmNsYXNzTGlzdC50b2dnbGUoJ3R1dG9yaWFsLXB1bHNlJywgcHVsc2UpO1xuICB9XG5cbiAgcHVibGljIHNldENvbXBhcmVCdXR0b25IaWdobGlnaHQocHVsc2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNvbXBhcmVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgndHV0b3JpYWwtcHVsc2UnLCBwdWxzZSk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyUmVzdWx0Q2FyZChcbiAgICBzY2VuYXJpbzogU2NlbmFyaW9TcGVjLFxuICAgIGFsZ286IEFsZ29yaXRobUlkLFxuICAgIHJlc3VsdDogQWxnb3JpdGhtUmVzdWx0IHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBtZXRhID0gQUxHT1JJVEhNX01FVEFbYWxnb107XG4gICAgaWYgKCFyZXN1bHQpIHtcbiAgICAgIHRoaXMucmVzdWx0Q2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXN1bHQtaGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwicmVzdWx0LWFsZ28tdGl0bGVcIj4ke21ldGEubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJyZXN1bHQtcGlsbCBuZXV0cmFsXCI+UmVhZHk8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cInJlc3VsdC1kZXNjXCI+JHttZXRhLnN1YnRpdGxlfTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJyZXN1bHQtaGludFwiPkNsaWNrIDxzdHJvbmc+UnVuICR7bWV0YS5zaG9ydE5hbWV9PC9zdHJvbmc+IHRvIHdhdGNoIGhvdyB0aGlzIHJ1bGUgY291bnRzIHRoZSAxMDAgdm90ZXJzLjwvcD5cbiAgICAgIGA7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgd2lubmVyID0gc2NlbmFyaW8uY2FuZGlkYXRlcy5maW5kKChjKSA9PiBjLmlkID09PSByZXN1bHQud2lubmVySWQpITtcbiAgICBjb25zdCBpc0NvbnNlbnN1cyA9IHJlc3VsdC5jb25zZW5zdXNTY29yZSA+PSA2NTtcblxuICAgIHRoaXMucmVzdWx0Q2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwicmVzdWx0LWhlYWRcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJyZXN1bHQtYWxnby10aXRsZVwiPiR7bWV0YS5uYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJyZXN1bHQtcGlsbCAke2lzQ29uc2Vuc3VzID8gJ2dvb2QnIDogJ3dhcm4nfVwiPlxuICAgICAgICAgICR7aXNDb25zZW5zdXMgPyAnQnJvYWQgQ29uc2Vuc3VzJyA6ICdQb2xhcml6ZWQgV2luJ31cbiAgICAgICAgPC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwid2lubmVyLXJvd1wiIHN0eWxlPVwiYm9yZGVyLWxlZnQtY29sb3I6ICR7d2lubmVyLmNvbG9yfTsgYmFja2dyb3VuZDogJHt3aW5uZXIuc29mdENvbG9yfVwiPlxuICAgICAgICA8c3BhbiBjbGFzcz1cIndpbm5lci1pY29uXCI+JHt3aW5uZXIuaWNvbn08L3NwYW4+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIndpbm5lci1uYW1lXCI+JHt3aW5uZXIubmFtZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwid2lubmVyLXN1YlwiPldvbiB3aXRoIDxzdHJvbmc+JHtyZXN1bHQud2lubmluZ01ldHJpY1BjdH0lPC9zdHJvbmc+IFx1MjAyMiBCcm9hZCBTdXBwb3J0OiA8c3Ryb25nPiR7cmVzdWx0LmJyb2FkU3VwcG9ydFBjdH0lPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWJhcnNcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1yb3dcIj5cbiAgICAgICAgICA8c3Bhbj5Wb3RlciBSZWdyZXQgKGxvd2VyID0gZmFpcmVyKTwvc3Bhbj5cbiAgICAgICAgICA8c3Ryb25nPiR7cmVzdWx0LnZvdGVyUmVncmV0fSU8L3N0cm9uZz5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJiYXItdHJhY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFyLWZpbGwgcmVncmV0XCIgc3R5bGU9XCJ3aWR0aDogJHtyZXN1bHQudm90ZXJSZWdyZXR9JVwiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1yb3dcIj5cbiAgICAgICAgICA8c3Bhbj5Db25zZW5zdXMgU2NvcmUgKGhpZ2hlciA9IGNhbG1lcik8L3NwYW4+XG4gICAgICAgICAgPHN0cm9uZz4ke3Jlc3VsdC5jb25zZW5zdXNTY29yZX0lPC9zdHJvbmc+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYmFyLXRyYWNrXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhci1maWxsIGNvbnNlbnN1c1wiIHN0eWxlPVwid2lkdGg6ICR7cmVzdWx0LmNvbnNlbnN1c1Njb3JlfSVcIj48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwicmVzdWx0LXRha2Vhd2F5XCI+JHtyZXN1bHQudGFrZWF3YXl9PC9wPlxuICAgIGA7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVHV0b3JpYWwoc3RlcEluZGV4OiBudW1iZXIgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHN0ZXBJbmRleCA9PT0gbnVsbCB8fCBzdGVwSW5kZXggPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcEluZGV4XTtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy50dXRvcmlhbEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmluc3RydWN0aW9uO1xuICB9XG5cbiAgcHVibGljIHNob3dDb25jZXB0UG9wdXAoZW50cnk6IENvbmNlcHRFbnRyeSk6IHZvaWQge1xuICAgIHRoaXMuY29uY2VwdEJhZGdlLnRleHRDb250ZW50ID0gZW50cnkuYmFkZ2U7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBlbnRyeS50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHREZWYudGV4dENvbnRlbnQgPSBlbnRyeS5wbGFpbkRlZmluaXRpb247XG4gICAgdGhpcy5jb25jZXB0RXhhbXBsZS50ZXh0Q29udGVudCA9IGVudHJ5LnJlYWxXb3JsZEV4YW1wbGU7XG4gICAgdGhpcy5jb25jZXB0VGlwLnRleHRDb250ZW50ID0gZW50cnkudGFrZWF3YXlUaXA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZUNvbmNlcHRQb3B1cCgpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29tcGFyZU1vZGFsKFxuICAgIHNjZW5hcmlvOiBTY2VuYXJpb1NwZWMsXG4gICAgcmVzdWx0czogUGFydGlhbDxSZWNvcmQ8QWxnb3JpdGhtSWQsIEFsZ29yaXRobVJlc3VsdD4+XG4gICk6IHZvaWQge1xuICAgIHRoaXMuY29tcGFyZVN1YnRpdGxlLnRleHRDb250ZW50ID0gYCR7c2NlbmFyaW8udGl0bGV9ICgke3NjZW5hcmlvLnRvd25OYW1lfSkgXHUyMDE0IFNhbWUgMTAwIHZvdGVycywgZm91ciBkaWZmZXJlbnQgYmFsbG90IHJ1bGVzYDtcbiAgICB0aGlzLmNvbXBhcmVHcmlkLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBhbGdvSWQgb2YgQUxHT19PUkRFUikge1xuICAgICAgY29uc3QgbWV0YSA9IEFMR09SSVRITV9NRVRBW2FsZ29JZF07XG4gICAgICBjb25zdCByZXMgPSByZXN1bHRzW2FsZ29JZF07XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdjb21wYXJlLWNhcmQnO1xuXG4gICAgICBpZiAoIXJlcykge1xuICAgICAgICBjYXJkLmNsYXNzTGlzdC5hZGQoJ3VucnVuJyk7XG4gICAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb21wYXJlLWNhcmQtaGVhZFwiPlxuICAgICAgICAgICAgPGg0PiR7bWV0YS5uYW1lfTwvaDQ+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInJlc3VsdC1waWxsIG5ldXRyYWxcIj5Ob3QgUnVuIFlldDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImNvbXBhcmUtZW1wdHlcIj5SdW4gPHN0cm9uZz4ke21ldGEuc2hvcnROYW1lfTwvc3Ryb25nPiBvbiB0aGUgbWFpbiBsYWIgc3RhZ2UgdG8gYWRkIGl0cyBkYXRhIGhlcmUhPC9wPlxuICAgICAgICBgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgdyA9IHNjZW5hcmlvLmNhbmRpZGF0ZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gcmVzLndpbm5lcklkKSE7XG4gICAgICAgIGNvbnN0IGdvb2QgPSByZXMuY29uc2Vuc3VzU2NvcmUgPj0gNjU7XG4gICAgICAgIGNvbnN0IG1ldHJpY0xhYmVsID1cbiAgICAgICAgICBhbGdvSWQgPT09ICdmcHRwJ1xuICAgICAgICAgICAgPyBgV29uIHdpdGggJHtyZXMud2lubmluZ01ldHJpY1BjdH0lIHBsdXJhbGl0eWBcbiAgICAgICAgICAgIDogYWxnb0lkID09PSAncmN2J1xuICAgICAgICAgICAgICA/IGBXb24gd2l0aCAke3Jlcy53aW5uaW5nTWV0cmljUGN0fSUgbWFqb3JpdHkgKCR7cmVzLnJjdlJvdW5kcz8ubGVuZ3RoID8/IDF9IHJkcylgXG4gICAgICAgICAgICAgIDogYWxnb0lkID09PSAnYXBwcm92YWwnXG4gICAgICAgICAgICAgICAgPyBgQXBwcm92ZWQgYnkgJHtyZXMud2lubmluZ01ldHJpY1BjdH0lIG9mIHRvd25gXG4gICAgICAgICAgICAgICAgOiBgJHtyZXMuZmluYWxDb3VudHNbcmVzLndpbm5lcklkXX0vMTUgY2l0aXplbnMgKCR7cmVzLndpbm5pbmdNZXRyaWNQY3R9JSlgO1xuICAgICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcGFyZS1jYXJkLWhlYWRcIj5cbiAgICAgICAgICAgIDxoND4ke21ldGEubmFtZX08L2g0PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJyZXN1bHQtcGlsbCAke2dvb2QgPyAnZ29vZCcgOiAnd2Fybid9XCI+JHtnb29kID8gJ0NvbnNlbnN1cycgOiAnRGl2aXNpdmUnfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcGFyZS13aW5uZXJcIiBzdHlsZT1cImJhY2tncm91bmQ6JHt3LnNvZnRDb2xvcn07IGJvcmRlci1sZWZ0OiA0cHggc29saWQgJHt3LmNvbG9yfVwiPlxuICAgICAgICAgICAgPHNwYW4+JHt3Lmljb259PC9zcGFuPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPHN0cm9uZz4ke3cubmFtZX08L3N0cm9uZz5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvbXBhcmUtc3ViXCI+JHttZXRyaWNMYWJlbH0gXHUyMDIyIFN1cHBvcnQ6ICR7cmVzLmJyb2FkU3VwcG9ydFBjdH0lPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcGFyZS1tZXRyaWNzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXJvd1wiPjxzcGFuPlZvdGVyIFJlZ3JldDwvc3Bhbj48c3Ryb25nPiR7cmVzLnZvdGVyUmVncmV0fSU8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYXItdHJhY2tcIj48ZGl2IGNsYXNzPVwiYmFyLWZpbGwgcmVncmV0IGFuaW1hdGUtZ3Jvd1wiIHN0eWxlPVwid2lkdGg6JHtyZXMudm90ZXJSZWdyZXR9JVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1yb3dcIj48c3Bhbj5Db25zZW5zdXM8L3NwYW4+PHN0cm9uZz4ke3Jlcy5jb25zZW5zdXNTY29yZX0lPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFyLXRyYWNrXCI+PGRpdiBjbGFzcz1cImJhci1maWxsIGNvbnNlbnN1cyBhbmltYXRlLWdyb3dcIiBzdHlsZT1cIndpZHRoOiR7cmVzLmNvbnNlbnN1c1Njb3JlfSVcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtcm93XCI+PHNwYW4+UG9sYXJpemF0aW9uPC9zcGFuPjxzdHJvbmc+JHtyZXMucG9sYXJpemF0aW9uU2NvcmV9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJhci10cmFja1wiPjxkaXYgY2xhc3M9XCJiYXItZmlsbCBwb2xhciBhbmltYXRlLWdyb3dcIiBzdHlsZT1cIndpZHRoOiR7cmVzLnBvbGFyaXphdGlvblNjb3JlfSVcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH1cblxuICAgICAgdGhpcy5jb21wYXJlR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbXBhcmVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlQ29tcGFyZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuY29tcGFyZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNldEdsb3NzYXJ5VmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF2aXNpYmxlKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQge1xuICBsb2FkU3RhdGUsXG4gIHJlZ2lzdGVyQXV0b1NhdmUsXG4gIHNhdmVTdGF0ZSxcbn0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJDYW52YXMgfSBmcm9tICcuL3JlbmRlci9MYWJDYW52YXMnO1xuaW1wb3J0IHsgcnVuQWxnb3JpdGhtIH0gZnJvbSAnLi9zaW11bGF0aW9uL2FsZ29yaXRobXMnO1xuaW1wb3J0IHsgZ2VuZXJhdGVFbGVjdG9yYXRlIH0gZnJvbSAnLi9zaW11bGF0aW9uL2VsZWN0b3JhdGUnO1xuaW1wb3J0IHsgQUxHT1JJVEhNX01FVEEsIENPTkNFUFRTLCBTQ0VOQVJJT1MgfSBmcm9tICcuL3NpbXVsYXRpb24vc2NlbmFyaW9zJztcbmltcG9ydCB7XG4gIEFsZ29yaXRobUlkLFxuICBBbGdvcml0aG1SZXN1bHQsXG4gIEVsZWN0b3JhdGVQYXJhbXMsXG4gIFNhdmVkTGFiU3RhdGUsXG4gIFNjZW5hcmlvU3BlYyxcbiAgU2NyZWVuU3RhdGUsXG4gIFZvdGVyLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IExhYlVJIH0gZnJvbSAnLi91aS9MYWJVSSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZWRMYWJTdGF0ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgc2NvcmU6IDAsXG4gIGNvbXBsZXRlZFNjZW5hcmlvczogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgc2NlbmFyaW9JZDogJ2NvbW11bml0eS1wYXJrJyxcbn07XG5cbmNvbnN0IEFVRElPX1RSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9sYWIubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHRhYjogJ2Fzc2V0cy9hdWRpby9zZnhfdGFiLndhdicsXG4gIHdob29zaDogJ2Fzc2V0cy9hdWRpby9zZnhfd2hvb3NoLndhdicsXG4gIGVsaW1pbmF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfZWxpbWluYXRlLndhdicsXG4gIGFzc2VtYmx5OiAnYXNzZXRzL2F1ZGlvL3NmeF9hc3NlbWJseS53YXYnLFxuICB3aW5uZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3dpbm5lci53YXYnLFxuICBjb25zZW5zdXM6ICdhc3NldHMvYXVkaW8vc2Z4X2NvbnNlbnN1cy53YXYnLFxuICBwb3B1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcG9wdXAud2F2Jyxcbn07XG5cbmNsYXNzIEJhbGxvdE1hdGhMYWJBcHAge1xuICBwcml2YXRlIGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4yNCxcbiAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdiYWxsb3RfbWF0aF9sYWJfbXV0ZWQnLFxuICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gIH0pO1xuICBwcml2YXRlIGF1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhdWRpb0xvYWRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVkTGFiU3RhdGUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuICBwcml2YXRlIHNjZW5hcmlvOiBTY2VuYXJpb1NwZWMgPSBTQ0VOQVJJT1NbMF07XG4gIHByaXZhdGUgZWxlY3RvcmF0ZVBhcmFtczogRWxlY3RvcmF0ZVBhcmFtcyA9IHtcbiAgICBzcG9pbGVyU3BsaXQ6IFNDRU5BUklPU1swXS5kZWZhdWx0U3BvaWxlclNwbGl0LFxuICAgIHBvbGFyaXphdGlvbjogU0NFTkFSSU9TWzBdLmRlZmF1bHRQb2xhcml6YXRpb24sXG4gICAgc2VlZDogMTA0MixcbiAgfTtcbiAgcHJpdmF0ZSB2b3RlcnM6IFZvdGVyW10gPSBbXTtcblxuICBwcml2YXRlIGFjdGl2ZUFsZ29yaXRobTogQWxnb3JpdGhtSWQgPSAnZnB0cCc7XG4gIHByaXZhdGUgcmVzdWx0c0J5QWxnbzogUGFydGlhbDxSZWNvcmQ8QWxnb3JpdGhtSWQsIEFsZ29yaXRobVJlc3VsdD4+ID0ge307XG4gIHByaXZhdGUgc2NvcmVkQWxnb3JpdGhtc0ZvckN1cnJlbnRFbGVjdG9yYXRlOiBTZXQ8QWxnb3JpdGhtSWQ+ID0gbmV3IFNldCgpO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwOiBudW1iZXIgfCBudWxsID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVDb25jZXB0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXBhcmVPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBjYW52YXMhOiBMYWJDYW52YXM7XG4gIHByaXZhdGUgdWkhOiBMYWJVSTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWUgPSAwO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gV2FpdCBmb3IgbG9jYWwgT0ZMIGZvbnRzIHNvIENhbnZhcyB0ZXh0IGRyYXdzIGNyaXNwbHlcbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzIGRlZmVuc2l2ZWx5XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVkTGFiU3RhdGU+PihcbiAgICAgICAgJ2JhbGxvdF9tYXRoX2xhYl92MScsXG4gICAgICAgIERFRkFVTFRfU0FWRVxuICAgICAgKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgICAgICAuLi5yYXcsXG4gICAgICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gTnVtYmVyKHJhdy5zY29yZSkgOiAwLFxuICAgICAgICAgIGNvbXBsZXRlZFNjZW5hcmlvczogQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkU2NlbmFyaW9zKVxuICAgICAgICAgICAgPyByYXcuY29tcGxldGVkU2NlbmFyaW9zXG4gICAgICAgICAgICA6IFtdLFxuICAgICAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyYXcuc2VlbkNvbmNlcHRzKSA/IHJhdy5zZWVuQ29uY2VwdHMgOiBbXSxcbiAgICAgICAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihyYXcudHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgICAgICAgIHNjZW5hcmlvSWQ6IFNDRU5BUklPUy5zb21lKChzKSA9PiBzLmlkID09PSByYXcuc2NlbmFyaW9JZClcbiAgICAgICAgICAgID8gU3RyaW5nKHJhdy5zY2VuYXJpb0lkKVxuICAgICAgICAgICAgOiAnY29tbXVuaXR5LXBhcmsnLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cblxuICAgIC8vIEFsd2F5cyBzdGFydCBjbGVhbmx5IG9uIENvbW11bml0eSBQYXJrIEZ1bmQgaWYgdHV0b3JpYWwgbm90IGNvbXBsZXRlZFxuICAgIHRoaXMuc2NlbmFyaW8gPSB0aGlzLnNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkXG4gICAgICA/IFNDRU5BUklPUy5maW5kKChzKSA9PiBzLmlkID09PSB0aGlzLnNhdmVEYXRhLnNjZW5hcmlvSWQpIHx8IFNDRU5BUklPU1swXVxuICAgICAgOiBTQ0VOQVJJT1NbMF07XG5cbiAgICB0aGlzLmVsZWN0b3JhdGVQYXJhbXMgPSB7XG4gICAgICBzcG9pbGVyU3BsaXQ6IHRoaXMuc2NlbmFyaW8uZGVmYXVsdFNwb2lsZXJTcGxpdCxcbiAgICAgIHBvbGFyaXphdGlvbjogdGhpcy5zY2VuYXJpby5kZWZhdWx0UG9sYXJpemF0aW9uLFxuICAgICAgc2VlZDogMTA0MixcbiAgICB9O1xuICAgIHRoaXMudm90ZXJzID0gZ2VuZXJhdGVFbGVjdG9yYXRlKHRoaXMuZWxlY3RvcmF0ZVBhcmFtcyk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSB0aGlzLnNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkID8gbnVsbCA6IDA7XG5cbiAgICAvLyBJbml0aWFsaXplIFVJXG4gICAgdGhpcy51aSA9IG5ldyBMYWJVSSh7XG4gICAgICBvblN0YXJ0TGFiOiAoKSA9PiB0aGlzLnN0YXJ0TGFiKCksXG4gICAgICBvblNlbGVjdFNjZW5hcmlvOiAoaWQpID0+IHRoaXMuc2VsZWN0U2NlbmFyaW8oaWQpLFxuICAgICAgb25TZWxlY3RBbGdvcml0aG06IChhbGdvKSA9PiB0aGlzLnNlbGVjdEFsZ29yaXRobShhbGdvKSxcbiAgICAgIG9uUnVuQWxnb3JpdGhtOiAoKSA9PiB0aGlzLnJ1bkN1cnJlbnRBbGdvcml0aG0oKSxcbiAgICAgIG9uVXBkYXRlRWxlY3RvcmF0ZTogKHApID0+IHRoaXMudXBkYXRlRWxlY3RvcmF0ZVNsaWRlcnMocCksXG4gICAgICBvbk5ld0VsZWN0b3JhdGU6ICgpID0+IHRoaXMucmFuZG9taXplRWxlY3RvcmF0ZSgpLFxuICAgICAgb25Ub2dnbGVDb21wYXJlOiAob3BlbikgPT4gdGhpcy5zZXRDb21wYXJlT3BlbihvcGVuKSxcbiAgICAgIG9uVG9nZ2xlR2xvc3Nhcnk6IChvcGVuKSA9PiB0aGlzLnNldEdsb3NzYXJ5T3BlbihvcGVuKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy50b2dnbGVNdXRlKCksXG4gICAgICBvbkRpc21pc3NDb25jZXB0OiAoKSA9PiB0aGlzLmRpc21pc3NDb25jZXB0KCksXG4gICAgICBvblNraXBUdXRvcmlhbDogKCkgPT4gdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCksXG4gICAgfSk7XG5cbiAgICAvLyBJbml0aWFsaXplIENhbnZhcyBzdGFnZVxuICAgIGNvbnN0IGNhbnZhc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmNhbnZhcyA9IG5ldyBMYWJDYW52YXMoY2FudmFzRWwsIHRoaXMuc2NlbmFyaW8sIHRoaXMudm90ZXJzLCB7XG4gICAgICBvblNvdW5kOiAoc2Z4KSA9PiB0aGlzLnBsYXlTZngoc2Z4KSxcbiAgICAgIG9uQW5pbWF0aW9uQ29tcGxldGU6IChyZXMpID0+IHRoaXMub25BbGdvcml0aG1Db21wbGV0ZShyZXMpLFxuICAgICAgb25TdGF0dXNCYW5uZXI6ICh0eHQpID0+IHRoaXMudWkuc2V0U3RhdHVzQmFubmVyKHR4dCksXG4gICAgfSk7XG5cbiAgICAvLyBJbml0aWFsIFVJIHN5bmNcbiAgICB0aGlzLnVpLnNldFNjb3JlKHRoaXMuc2F2ZURhdGEuc2NvcmUpO1xuICAgIHRoaXMudWkuc2V0TXV0ZWQodGhpcy5hdWRpby5pc011dGVkKCkpO1xuICAgIHRoaXMudWkuc2V0U2NlbmFyaW9BbmRTbGlkZXJzKHRoaXMuc2NlbmFyaW8sIHRoaXMuZWxlY3RvcmF0ZVBhcmFtcyk7XG4gICAgdGhpcy51aS5zZXRUaXRsZVZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5zeW5jVUkoKTtcblxuICAgIC8vIEF1dG8tc2F2ZSBob29rXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBiYWxsb3RfbWF0aF9sYWJfdjE6IHRoaXMuc2F2ZURhdGEgfSksIHtcbiAgICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgIH0pO1xuXG4gICAgLy8gUHJlbG9hZCBhdWRpbyBidWZmZXJzIHF1aWV0bHkgaW4gYmFja2dyb3VuZFxuICAgIHZvaWQgdGhpcy5hdWRpby5sb2FkKEFVRElPX1RSQUNLUykudGhlbigoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmF1ZGlvVW5sb2NrZWQgJiYgIXRoaXMuYXVkaW8uaXNNdXRlZCgpICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemVcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5jYW52YXMucmVzaXplKCkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHRoaXMub25LZXlEb3duKGUpKTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIC8vIFN0YXJ0IGFuaW1hdGlvbiBsb29wXG4gICAgdGhpcy5sYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIHVubG9ja0F1ZGlvKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmF1ZGlvVW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuYXVkaW9Mb2FkZWQgJiYgIXRoaXMuYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyB1bmxvY2sgZXJyb3JzIGluIGhlYWRsZXNzIGJyb3dzZXJzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U2Z4KGtleTogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmF1ZGlvVW5sb2NrZWQgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYWZlIGZhbGxiYWNrXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnVpLnNldE11dGVkKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICBpZiAoIXRoaXMuYXVkaW8uaXNNdXRlZCgpICYmIHRoaXMuYXVkaW9Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRMYWIoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNldFRpdGxlVmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jYW52YXMucmVzaXplKCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0U2NlbmFyaW8oc2NlbmFyaW9JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZm91bmQgPSBTQ0VOQVJJT1MuZmluZCgocykgPT4gcy5pZCA9PT0gc2NlbmFyaW9JZCk7XG4gICAgaWYgKCFmb3VuZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ3RhYicpO1xuXG4gICAgdGhpcy5zY2VuYXJpbyA9IGZvdW5kO1xuICAgIHRoaXMuc2F2ZURhdGEuc2NlbmFyaW9JZCA9IGZvdW5kLmlkO1xuICAgIHRoaXMuZWxlY3RvcmF0ZVBhcmFtcyA9IHtcbiAgICAgIHNwb2lsZXJTcGxpdDogZm91bmQuZGVmYXVsdFNwb2lsZXJTcGxpdCxcbiAgICAgIHBvbGFyaXphdGlvbjogZm91bmQuZGVmYXVsdFBvbGFyaXphdGlvbixcbiAgICAgIHNlZWQ6IHRoaXMuZWxlY3RvcmF0ZVBhcmFtcy5zZWVkLFxuICAgIH07XG4gICAgdGhpcy5yZWJ1aWxkRWxlY3RvcmF0ZSgpO1xuICAgIHRoaXMucGVyc2lzdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFbGVjdG9yYXRlU2xpZGVycyhwYXJhbXM6IEVsZWN0b3JhdGVQYXJhbXMpOiB2b2lkIHtcbiAgICB0aGlzLmVsZWN0b3JhdGVQYXJhbXMgPSB7XG4gICAgICBzcG9pbGVyU3BsaXQ6IHBhcmFtcy5zcG9pbGVyU3BsaXQsXG4gICAgICBwb2xhcml6YXRpb246IHBhcmFtcy5wb2xhcml6YXRpb24sXG4gICAgICBzZWVkOiB0aGlzLmVsZWN0b3JhdGVQYXJhbXMuc2VlZCxcbiAgICB9O1xuICAgIHRoaXMucmVidWlsZEVsZWN0b3JhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZG9taXplRWxlY3RvcmF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuZWxlY3RvcmF0ZVBhcmFtcyA9IHtcbiAgICAgIC4uLnRoaXMuZWxlY3RvcmF0ZVBhcmFtcyxcbiAgICAgIHNlZWQ6IHRoaXMuZWxlY3RvcmF0ZVBhcmFtcy5zZWVkICsgMzcsXG4gICAgfTtcbiAgICB0aGlzLnJlYnVpbGRFbGVjdG9yYXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRFbGVjdG9yYXRlKCk6IHZvaWQge1xuICAgIHRoaXMudm90ZXJzID0gZ2VuZXJhdGVFbGVjdG9yYXRlKHRoaXMuZWxlY3RvcmF0ZVBhcmFtcyk7XG4gICAgdGhpcy5yZXN1bHRzQnlBbGdvID0ge307XG4gICAgdGhpcy5zY29yZWRBbGdvcml0aG1zRm9yQ3VycmVudEVsZWN0b3JhdGUuY2xlYXIoKTtcbiAgICB0aGlzLnVpLnNldFNjZW5hcmlvQW5kU2xpZGVycyh0aGlzLnNjZW5hcmlvLCB0aGlzLmVsZWN0b3JhdGVQYXJhbXMpO1xuICAgIHRoaXMuY2FudmFzLnNldEVsZWN0b3JhdGUodGhpcy5zY2VuYXJpbywgdGhpcy52b3RlcnMpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEFsZ29yaXRobShhbGdvOiBBbGdvcml0aG1JZCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ3RhYicpO1xuICAgIHRoaXMuYWN0aXZlQWxnb3JpdGhtID0gYWxnbztcbiAgICB0aGlzLmNhbnZhcy5wcmV2aWV3QWxnb3JpdGhtKGFsZ28pO1xuXG4gICAgLy8gSWYgdHV0b3JpYWwgc3RlcCAxIGFza2VkIGZvciBSQ1YsIGFkdmFuY2UgaW1tZWRpYXRlbHkgYnkgcnVubmluZyBSQ1YhXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIGFsZ28gPT09ICdyY3YnKSB7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgdGhpcy5ydW5DdXJyZW50QWxnb3JpdGhtKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gSWYgYWxyZWFkeSBydW4gb24gdGhpcyBlbGVjdG9yYXRlLCBzaG93IGl0cyByZXN1bHQgY2xlYW5seVxuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5yZXN1bHRzQnlBbGdvW2FsZ29dO1xuICAgIGlmIChleGlzdGluZykge1xuICAgICAgdGhpcy5jYW52YXMuc3RhcnRBbGdvcml0aG1BbmltYXRpb24oZXhpc3RpbmcpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1VJKCk7XG4gICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJ1bkN1cnJlbnRBbGdvcml0aG0oKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICBjb25zdCByZXN1bHQgPSBydW5BbGdvcml0aG0oXG4gICAgICB0aGlzLmFjdGl2ZUFsZ29yaXRobSxcbiAgICAgIHRoaXMudm90ZXJzLFxuICAgICAgdGhpcy5lbGVjdG9yYXRlUGFyYW1zLnNlZWRcbiAgICApO1xuICAgIHRoaXMucmVzdWx0c0J5QWxnb1t0aGlzLmFjdGl2ZUFsZ29yaXRobV0gPSByZXN1bHQ7XG4gICAgdGhpcy5jYW52YXMuc3RhcnRBbGdvcml0aG1BbmltYXRpb24ocmVzdWx0KTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25BbGdvcml0aG1Db21wbGV0ZShyZXM6IEFsZ29yaXRobVJlc3VsdCk6IHZvaWQge1xuICAgIC8vIEF3YXJkIExhYiBJbnNpZ2h0IFBvaW50cyBvbmNlIHBlciBhbGdvcml0aG0gcGVyIGVsZWN0b3JhdGVcbiAgICBpZiAoIXRoaXMuc2NvcmVkQWxnb3JpdGhtc0ZvckN1cnJlbnRFbGVjdG9yYXRlLmhhcyhyZXMuYWxnb3JpdGhtKSkge1xuICAgICAgdGhpcy5zY29yZWRBbGdvcml0aG1zRm9yQ3VycmVudEVsZWN0b3JhdGUuYWRkKHJlcy5hbGdvcml0aG0pO1xuICAgICAgdGhpcy5zYXZlRGF0YS5zY29yZSArPSAyNTtcblxuICAgICAgLy8gQm9udXMgZm9yIGNvbXBsZXRpbmcgYWxsIDQgYWxnb3JpdGhtcyBvbiBhIHNjZW5hcmlvIVxuICAgICAgaWYgKE9iamVjdC5rZXlzKHRoaXMucmVzdWx0c0J5QWxnbykubGVuZ3RoID09PSA0KSB7XG4gICAgICAgIGlmICghdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRTY2VuYXJpb3MuaW5jbHVkZXModGhpcy5zY2VuYXJpby5pZCkpIHtcbiAgICAgICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFNjZW5hcmlvcy5wdXNoKHRoaXMuc2NlbmFyaW8uaWQpO1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUgKz0gMTAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnNldFNjb3JlKHRoaXMuc2F2ZURhdGEuc2NvcmUpO1xuICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBndWlkZWQgdHV0b3JpYWwgbmF0dXJhbGx5XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAwICYmIHJlcy5hbGdvcml0aG0gPT09ICdmcHRwJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgJiYgcmVzLmFsZ29yaXRobSA9PT0gJ3JjdicpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIGF1dG9tYXRpYyBwbGFpbi1sYW5ndWFnZSBjb25jZXB0IHBvcC11cCBvbiBmaXJzdCBlbmNvdW50ZXJcbiAgICBjb25zdCBjb25jZXB0SWQgPSBBTEdPUklUSE1fTUVUQVtyZXMuYWxnb3JpdGhtXS5jb25jZXB0SWQ7XG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSB7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0UG9wdXAoY29uY2VwdElkKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNVSSgpO1xuICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNvbmNlcHRQb3B1cChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgdGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdHMucHVzaChjb25jZXB0SWQpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gY29uY2VwdElkO1xuICAgIHRoaXMucGxheVNmeCgncG9wdXAnKTtcbiAgICB0aGlzLnVpLnNob3dDb25jZXB0UG9wdXAoZW50cnkpO1xuICAgIHRoaXMucGVyc2lzdCgpO1xuICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZGlzbWlzc0NvbmNlcHQoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbnVsbDtcbiAgICB0aGlzLnVpLmhpZGVDb25jZXB0UG9wdXAoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q29tcGFyZU9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5jb21wYXJlT3BlbiA9IG9wZW47XG4gICAgaWYgKG9wZW4pIHtcbiAgICAgIHRoaXMudWkuc2hvd0NvbXBhcmVNb2RhbCh0aGlzLnNjZW5hcmlvLCB0aGlzLnJlc3VsdHNCeUFsZ28pO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgICAgdGhpcy5zYXZlRGF0YS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMucGVyc2lzdCgpO1xuICAgICAgfVxuICAgICAgaWYgKFxuICAgICAgICBPYmplY3Qua2V5cyh0aGlzLnJlc3VsdHNCeUFsZ28pLmxlbmd0aCA+PSAyICYmXG4gICAgICAgICF0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5pbmNsdWRlcygndm90ZXItcmVncmV0JylcbiAgICAgICkge1xuICAgICAgICAvLyBTaG93IHZvdGVyLXJlZ3JldCBleHBsYW5hdGlvbiByaWdodCBhZnRlciBjbG9zaW5nIG9yIGltbWVkaWF0ZWx5IGlmIG5vdCBzZWVuXG4gICAgICAgIHRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRzLnB1c2goJ3ZvdGVyLXJlZ3JldCcpO1xuICAgICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51aS5oaWRlQ29tcGFyZU1vZGFsKCk7XG4gICAgfVxuICAgIHRoaXMuc3luY1VJKCk7XG4gICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRHbG9zc2FyeU9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5nbG9zc2FyeU9wZW4gPSBvcGVuO1xuICAgIHRoaXMudWkuc2V0R2xvc3NhcnlWaXNpYmxlKG9wZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IG51bGw7XG4gICAgdGhpcy5zYXZlRGF0YS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBoaWdobGlnaHRBbGdvOiBBbGdvcml0aG1JZCB8IG51bGwgPVxuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgPyAncmN2JyA6IG51bGw7XG4gICAgdGhpcy51aS5yZW5kZXJBbGdvcml0aG1UYWJzKFxuICAgICAgdGhpcy5hY3RpdmVBbGdvcml0aG0sXG4gICAgICB0aGlzLnJlc3VsdHNCeUFsZ28sXG4gICAgICBoaWdobGlnaHRBbGdvXG4gICAgKTtcbiAgICB0aGlzLnVpLnJlbmRlclJlc3VsdENhcmQoXG4gICAgICB0aGlzLnNjZW5hcmlvLFxuICAgICAgdGhpcy5hY3RpdmVBbGdvcml0aG0sXG4gICAgICB0aGlzLnJlc3VsdHNCeUFsZ29bdGhpcy5hY3RpdmVBbGdvcml0aG1dIHx8IG51bGxcbiAgICApO1xuICAgIHRoaXMudWkudXBkYXRlVHV0b3JpYWwodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IHRoaXMudHV0b3JpYWxTdGVwIDogbnVsbCk7XG4gICAgdGhpcy51aS5zZXRSdW5CdXR0b25IaWdobGlnaHQoXG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID09PSAwICYmXG4gICAgICAgICF0aGlzLnJlc3VsdHNCeUFsZ28uZnB0cFxuICAgICk7XG4gICAgdGhpcy51aS5zZXRDb21wYXJlQnV0dG9uSGlnaGxpZ2h0KFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMlxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3QoKTogdm9pZCB7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2JhbGxvdF9tYXRoX2xhYl92MScsIHRoaXMuc2F2ZURhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25LZXlEb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoZS50YXJnZXQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8IGUudGFyZ2V0IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5zdGFydExhYigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0SWQpIHRoaXMuZGlzbWlzc0NvbmNlcHQoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuY29tcGFyZU9wZW4pIHRoaXMuc2V0Q29tcGFyZU9wZW4oZmFsc2UpO1xuICAgICAgZWxzZSBpZiAodGhpcy5nbG9zc2FyeU9wZW4pIHRoaXMuc2V0R2xvc3NhcnlPcGVuKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLnNlbGVjdEFsZ29yaXRobSgnZnB0cCcpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHRoaXMuc2VsZWN0QWxnb3JpdGhtKCdyY3YnKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB0aGlzLnNlbGVjdEFsZ29yaXRobSgnYXBwcm92YWwnKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSB0aGlzLnNlbGVjdEFsZ29yaXRobSgnYXNzZW1ibHknKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0SWQpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICB9IGVsc2UgaWYgKCF0aGlzLmNvbXBhcmVPcGVuICYmICF0aGlzLmdsb3NzYXJ5T3Blbikge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMucnVuQ3VycmVudEFsZ29yaXRobSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2MnKSB7XG4gICAgICB0aGlzLnNldENvbXBhcmVPcGVuKCF0aGlzLmNvbXBhcmVPcGVuKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAoIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBncCA9IHBhZHNbMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT5cbiAgICAgIEJvb2xlYW4oZ3AuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKSAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbaWR4XTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiBwcmVzc2VkKDApKSB7XG4gICAgICB0aGlzLnN0YXJ0TGFiKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBvcmRlcjogQWxnb3JpdGhtSWRbXSA9IFsnZnB0cCcsICdyY3YnLCAnYXBwcm92YWwnLCAnYXNzZW1ibHknXTtcbiAgICAgIGNvbnN0IGN1cklkeCA9IG9yZGVyLmluZGV4T2YodGhpcy5hY3RpdmVBbGdvcml0aG0pO1xuICAgICAgaWYgKHByZXNzZWQoMTQpKSB7XG4gICAgICAgIC8vIEQtcGFkIGxlZnRcbiAgICAgICAgdGhpcy5zZWxlY3RBbGdvcml0aG0ob3JkZXJbKGN1cklkeCArIDMpICUgNF0pO1xuICAgICAgfSBlbHNlIGlmIChwcmVzc2VkKDE1KSkge1xuICAgICAgICAvLyBELXBhZCByaWdodFxuICAgICAgICB0aGlzLnNlbGVjdEFsZ29yaXRobShvcmRlclsoY3VySWR4ICsgMSkgJSA0XSk7XG4gICAgICB9IGVsc2UgaWYgKHByZXNzZWQoMCkpIHtcbiAgICAgICAgLy8gQSBidXR0b25cbiAgICAgICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdElkKSB0aGlzLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICAgIGVsc2UgdGhpcy5ydW5DdXJyZW50QWxnb3JpdGhtKCk7XG4gICAgICB9IGVsc2UgaWYgKHByZXNzZWQoMykpIHtcbiAgICAgICAgLy8gWSBidXR0b25cbiAgICAgICAgdGhpcy5zZXRDb21wYXJlT3BlbighdGhpcy5jb21wYXJlT3Blbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBncC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiLnByZXNzZWQpKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIHRoaXMubGFzdFRpbWUpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdFRpbWUgPSBub3c7XG5cbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5jYW52YXMudXBkYXRlKGR0KTtcbiAgICB9XG4gICAgdGhpcy5jYW52YXMucmVuZGVyKCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gMSAvIDYwO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLmNhbnZhcy51cGRhdGUoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuY2FudmFzLnJlbmRlcigpO1xuICAgICAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TGFiOiAoKSA9PiB0aGlzLnN0YXJ0TGFiKCksXG4gICAgICBzZWxlY3RBbGdvcml0aG06IChhbGdvOiBBbGdvcml0aG1JZCkgPT4gdGhpcy5zZWxlY3RBbGdvcml0aG0oYWxnbyksXG4gICAgICBydW5DdXJyZW50QWxnb3JpdGhtOiAoKSA9PiB0aGlzLnJ1bkN1cnJlbnRBbGdvcml0aG0oKSxcbiAgICAgIG9wZW5Db21wYXJlOiAoKSA9PiB0aGlzLnNldENvbXBhcmVPcGVuKHRydWUpLFxuICAgICAgY2xvc2VNb2RhbHM6ICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdElkKSB0aGlzLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICAgIGlmICh0aGlzLmNvbXBhcmVPcGVuKSB0aGlzLnNldENvbXBhcmVPcGVuKGZhbHNlKTtcbiAgICAgICAgaWYgKHRoaXMuZ2xvc3NhcnlPcGVuKSB0aGlzLnNldEdsb3NzYXJ5T3BlbihmYWxzZSk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGVTbmFwc2hvdCgpIHtcbiAgICBjb25zdCBhY3RpdmVSZXMgPSB0aGlzLnJlc3VsdHNCeUFsZ29bdGhpcy5hY3RpdmVBbGdvcml0aG1dIHx8IG51bGw7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zYXZlRGF0YS5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHNjZW5hcmlvSWQ6IHRoaXMuc2NlbmFyaW8uaWQsXG4gICAgICAgIGFsZ29yaXRobTogdGhpcy5hY3RpdmVBbGdvcml0aG0sXG4gICAgICAgIGFsZ29yaXRobXNSdW46IE9iamVjdC5rZXlzKHRoaXMucmVzdWx0c0J5QWxnbykgYXMgQWxnb3JpdGhtSWRbXSxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCA/PyAtMSxcbiAgICAgIH0sXG4gICAgICBhY3RpdmVQb3B1cDogdGhpcy5hY3RpdmVDb25jZXB0SWQsXG4gICAgICBjb21wYXJlT3BlbjogdGhpcy5jb21wYXJlT3BlbixcbiAgICAgIGxhc3RXaW5uZXI6IGFjdGl2ZVJlcyA/IGFjdGl2ZVJlcy53aW5uZXJJZCA6IG51bGwsXG4gICAgICB2b3RlclJlZ3JldDogYWN0aXZlUmVzID8gYWN0aXZlUmVzLnZvdGVyUmVncmV0IDogMCxcbiAgICAgIGNvbnNlbnN1c1Njb3JlOiBhY3RpdmVSZXMgPyBhY3RpdmVSZXMuY29uc2Vuc3VzU2NvcmUgOiA1MCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKTtcbiAgICB9XG4gIH1cbn1cblxuY29uc3QgYXBwID0gbmV3IEJhbGxvdE1hdGhMYWJBcHAoKTtcbnZvaWQgYXBwLmluaXQoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdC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QUssTUFBTSxLQUFLLEVBQUUsSUFBSSxHQUFHLEdBQUcsSUFBSSxHQUFHO0FBQUEsUUFDNUMsR0FBRyxNQUFNLEtBQUssTUFBTSxLQUFLLEVBQUUsQ0FBQyxHQUFHLElBQUksRUFBRTtBQUFBLFFBQ3JDLEdBQUcsTUFBTSxLQUFLLE1BQU0sS0FBSyxFQUFFLENBQUMsR0FBRyxJQUFJLEVBQUU7QUFBQSxNQUN2QztBQUFBLElBQ0Y7QUFDQSxRQUFJLFlBQVksU0FBUztBQUN2QixhQUFPO0FBQUEsUUFDTCxHQUFHLE1BQU0sS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLEVBQUUsQ0FBQyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQ2pELEdBQUcsTUFBTSxLQUFLLE1BQU0sS0FBSyxFQUFFLElBQUksR0FBRyxHQUFHLElBQUksRUFBRTtBQUFBLFFBQzNDLEdBQUcsTUFBTSxLQUFLLE1BQU0sS0FBSyxFQUFFLElBQUksR0FBRyxHQUFHLElBQUksR0FBRztBQUFBLFFBQzVDLEdBQUcsTUFBTSxLQUFLLE1BQU0sS0FBSyxFQUFFLENBQUMsR0FBRyxJQUFJLEVBQUU7QUFBQSxNQUN2QztBQUFBLElBQ0Y7QUFFQSxXQUFPO0FBQUEsTUFDTCxHQUFHLE1BQU0sS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLEVBQUUsQ0FBQyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ2pELEdBQUcsTUFBTSxLQUFLLE1BQU0sS0FBSyxFQUFFLElBQUksR0FBRyxHQUFHLElBQUksRUFBRTtBQUFBLE1BQzNDLEdBQUcsTUFBTSxLQUFLLE1BQU0sS0FBSyxFQUFFLENBQUMsR0FBRyxJQUFJLEVBQUU7QUFBQSxNQUNyQyxHQUFHLE1BQU0sS0FBSyxNQUFNLEtBQUssRUFBRSxJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUc7QUFBQSxJQUM5QztBQUFBLEVBQ0Y7OztBQ3RJQSxNQUFNQyxjQUE0QixDQUFDLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFFckQsV0FBUyxjQUEyQztBQUNsRCxXQUFPLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdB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
