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
  var TRACKS = {
    bgm: "assets/audio/bgm_compass.mp3",
    pickup: "assets/audio/sfx_pickup.wav",
    drop: "assets/audio/sfx_drop.wav",
    reveal: "assets/audio/sfx_reveal.wav",
    correct: "assets/audio/sfx_correct.wav",
    surprise: "assets/audio/sfx_surprise.wav",
    budgetUp: "assets/audio/sfx_budget_up.wav",
    budgetDown: "assets/audio/sfx_budget_down.wav",
    milestone: "assets/audio/sfx_milestone.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.55,
        muteStorageKey: "calibrate_odds_muted",
        defaultSfxMinGapMs: 40
      });
    }
    unlockAndStart() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
          }
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    play(key, rate = 1) {
      if (!this.loaded) return;
      this.audio.playSfx(key, { volume: 0.55, rate, jitter: 0.04 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/bgCanvas.ts
  var PALETTE = ["#1B9AAA", "#E85D5A", "#F2A93B", "#3B9E6D", "#1E293B"];
  var BackgroundCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    mode = "title";
    dots = [];
    particles = [];
    rafId = null;
    lastTs = 0;
    paused = false;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("2D canvas context unavailable");
      }
      this.ctx = ctx;
      this.initDots();
      this.resize();
      window.addEventListener("resize", this.handleResize);
      this.canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    }
    handleResize = () => {
      this.resize();
    };
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    initDots() {
      this.dots = [];
      for (let i = 0; i < 28; i++) {
        this.dots.push({
          x: i * 137.5 % 100 / 100,
          y: i * 73.1 % 100 / 100,
          r: 3 + i % 4 * 2,
          speedX: (i % 2 === 0 ? 1 : -1) * (4e-3 + i % 5 * 15e-4),
          speedY: (i % 3 === 0 ? 1 : -1) * (3e-3 + i % 4 * 12e-4),
          color: PALETTE[i % PALETTE.length],
          phase: i * 0.7
        });
      }
    }
    setMode(mode) {
      this.mode = mode;
    }
    burst(screenX, screenY, count = 24) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 70 + Math.random() * 190;
        this.particles.push({
          x: screenX,
          y: screenY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          size: 4 + Math.random() * 5,
          color: PALETTE[i % PALETTE.length],
          alpha: 1,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45
        });
      }
      if (this.particles.length > 140) {
        this.particles.splice(0, this.particles.length - 140);
      }
    }
    start() {
      if (this.rafId !== null) return;
      this.lastTs = performance.now();
      const tick = (ts) => {
        const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1e3));
        this.lastTs = ts;
        if (!this.paused) {
          this.step(dt);
          this.draw();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    setPaused(p) {
      this.paused = p;
    }
    step(dt) {
      this.time += dt;
      for (const d of this.dots) {
        d.x = (d.x + d.speedX * dt + 1) % 1;
        d.y = (d.y + d.speedY * dt + 1) % 1;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += 260 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha = 1 - p.life / p.maxLife;
      }
    }
    draw() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#F7F4EC";
      ctx.fillRect(0, 0, w, h);
      const grid = 36;
      ctx.strokeStyle = "rgba(30, 41, 59, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += grid) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y <= h; y += grid) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.min(w, h) * (this.mode === "title" ? 0.44 : 0.48);
      const ringAlpha = this.mode === "title" ? 0.14 : 0.06;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 1; i <= 4; i++) {
        const r = maxR * i / 4;
        ctx.strokeStyle = `rgba(27, 154, 170, ${ringAlpha})`;
        ctx.lineWidth = i === 4 ? 2 : 1.25;
        ctx.setLineDash(i % 2 === 0 ? [6, 8] : []);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      const sweepAngle = this.time * 0.25;
      ctx.strokeStyle = `rgba(232, 93, 90, ${this.mode === "title" ? 0.22 : 0.08})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweepAngle) * maxR, Math.sin(sweepAngle) * maxR);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = `rgba(27, 154, 170, ${this.mode === "title" ? 0.18 : 0.07})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 12) {
        const nx = (x / w - 0.5) * 4.2;
        const bell = Math.exp(-0.5 * nx * nx);
        const wave = Math.sin(x * 0.015 + this.time * 0.9) * 8;
        const y = h * 0.86 - bell * (h * 0.16) + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      for (const d of this.dots) {
        const px = d.x * w;
        const py = d.y * h;
        const pulse = 1 + Math.sin(this.time * 2 + d.phase) * 0.18;
        ctx.fillStyle = d.color;
        ctx.globalAlpha = this.mode === "title" ? 0.22 : 0.11;
        ctx.beginPath();
        ctx.arc(px, py, d.r * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    destroy() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      window.removeEventListener("resize", this.handleResize);
    }
  };

  // src/data.ts
  var GLOSSARY = {
    probability: {
      word: "Probability",
      definition: "How likely an event is to happen in a given time\u2014like rolling a 6 on a die (1 in 6) or facing a hazard in a year."
    },
    availabilityBias: {
      word: "Headline Bias (Availability Bias)",
      definition: "When dramatic news stories make rare dangers feel much more common than quiet, everyday risks."
    },
    costEffectiveness: {
      word: "Cost-Effectiveness",
      definition: "How many real lives or benefits each dollar saves\u2014getting the biggest impact from a limited budget."
    },
    diminishingReturns: {
      word: "Diminishing Returns",
      definition: "Spending the first dollars on a smart program saves lots of lives, while extra dollars later save fewer and fewer."
    },
    annualImpact: {
      word: "Annual Impact",
      definition: "The total number of people affected worldwide in a typical year, based on verified public health records."
    }
  };
  var RANKING_ROUNDS = [
    {
      id: "round-1-tutorial",
      year: 1,
      roundNumber: 1,
      title: "Practice Round: Ocean vs. Backyard",
      subtitle: "Put the BIGGEST real-world annual risk at #1 (top) and the smallest at #2 (bottom).",
      isTutorial: true,
      items: [
        {
          id: "shark",
          name: "Shark Attacks",
          shortName: "Sharks",
          icon: "assets/sprites/icon_shark.png",
          annualDeaths: 10,
          annualLabel: "~10 / year",
          mediaFear: 92,
          oddsSummary: "About 1 in 4,000,000 beachgoers",
          factNote: "Shark encounters make front-page headlines worldwide, yet fewer than a dozen fatal attacks happen each year.",
          category: "vivid"
        },
        {
          id: "mosquito",
          name: "Mosquito-Borne Illness",
          shortName: "Mosquitoes",
          icon: "assets/sprites/icon_mosquito.png",
          annualDeaths: 7e5,
          annualLabel: "~700,000 / year",
          mediaFear: 34,
          oddsSummary: "70,000\xD7 more deadly than sharks",
          factNote: "Tiny mosquitoes spread malaria and dengue to millions of families, making them one of the highest-risk animals on Earth.",
          category: "quiet"
        }
      ]
    },
    {
      id: "round-2-travel-health",
      year: 1,
      roundNumber: 2,
      title: "Round 2: Skies, Roads & Hearts",
      subtitle: "Rank all three hazards from HIGHEST (#1) to LOWEST (#3) annual global deaths.",
      items: [
        {
          id: "plane",
          name: "Commercial Plane Crashes",
          shortName: "Plane Crashes",
          icon: "assets/sprites/icon_plane.png",
          annualDeaths: 300,
          annualLabel: "~300 / year",
          mediaFear: 88,
          oddsSummary: "Safest long-distance travel ever built",
          factNote: "Strict safety checklists and pilot training make commercial flying thousands of times safer than driving.",
          category: "vivid"
        },
        {
          id: "car",
          name: "Road Traffic Crashes",
          shortName: "Traffic Crashes",
          icon: "assets/sprites/icon_car.png",
          annualDeaths: 12e5,
          annualLabel: "~1.2M / year",
          mediaFear: 62,
          oddsSummary: "4,000\xD7 higher than plane crashes",
          factNote: "Everyday road trips feel familiar, yet safer crosswalks, bike lanes, and seatbelts save hundreds of thousands of lives.",
          category: "quiet"
        },
        {
          id: "heart",
          name: "Heart Health Conditions",
          shortName: "Heart Health",
          icon: "assets/sprites/icon_heart.png",
          annualDeaths: 18e6,
          annualLabel: "~18M / year",
          mediaFear: 38,
          oddsSummary: "The #1 health risk worldwide",
          factNote: "Heart conditions rarely make breaking news, yet walkable parks, healthy food, and checkups have massive impact.",
          category: "quiet"
        }
      ],
      conceptDialog: {
        id: "headline-bias",
        badge: "NEW CONCEPT",
        title: "Why Rare Events Feel Scarier",
        body: "When a rare event is vivid and sudden, news channels replay it all week. Quiet daily risks happen slowly in the background, so our brains underestimate them.",
        term: GLOSSARY.availabilityBias,
        tip: "Look past the scary headline\u2014ask how many people face this risk every single day.",
        buttonLabel: "Rank 3 Cards"
      }
    },
    {
      id: "round-3-weather-air",
      year: 2,
      roundNumber: 3,
      title: "Round 3: Sky & Atmosphere",
      subtitle: "Compare dramatic weather shocks against invisible air quality risks (#1 = highest).",
      items: [
        {
          id: "lightning",
          name: "Lightning Strikes",
          shortName: "Lightning",
          icon: "assets/sprites/icon_lightning.png",
          annualDeaths: 4e3,
          annualLabel: "~4,000 / year",
          mediaFear: 74,
          oddsSummary: "Rare, bright, and easy to remember",
          factNote: "Going indoors during thunder lowers lightning risk almost to zero\u2014making it far rarer than air pollution.",
          category: "vivid"
        },
        {
          id: "storm",
          name: "Extreme Storms & Floods",
          shortName: "Extreme Storms",
          icon: "assets/sprites/icon_storm.png",
          annualDeaths: 15e3,
          annualLabel: "~15,000 / year",
          mediaFear: 84,
          oddsSummary: "Early warnings cut storm harm sharply",
          factNote: "Hurricanes and floods dominate TV coverage, and modern weather alerts have helped reduce deaths dramatically.",
          category: "vivid"
        },
        {
          id: "air",
          name: "Outdoor Air Pollution",
          shortName: "Air Pollution",
          icon: "assets/sprites/icon_air_pollution.png",
          annualDeaths: 42e5,
          annualLabel: "~4.2M / year",
          mediaFear: 41,
          oddsSummary: "Over 1,000\xD7 deadlier than lightning",
          factNote: "Tiny invisible smoke and exhaust particles affect lungs and hearts every day\u2014clean air filters save millions.",
          category: "quiet"
        }
      ],
      conceptDialog: {
        id: "year-2-brief",
        badge: "YEAR 2 BRIEFING",
        title: "Invisible Risks in the Air",
        body: "Welcome to Year 2! Your city report inspired residents to look closer at risks they cannot see\u2014like air quality and daily movement habits.",
        term: GLOSSARY.annualImpact,
        tip: "Compare dramatic weather events with slow, everyday environmental hazards.",
        buttonLabel: "Start Year 2"
      }
    },
    {
      id: "round-4-habits-germs",
      year: 2,
      roundNumber: 4,
      title: "Round 4: Daily Habits vs. Headlines",
      subtitle: "Final 4-card challenge! Rank from HIGHEST (#1) to LOWEST (#4) annual global impact.",
      items: [
        {
          id: "shark-r4",
          name: "Shark Attacks",
          shortName: "Sharks",
          icon: "assets/sprites/icon_shark.png",
          annualDeaths: 10,
          annualLabel: "~10 / year",
          mediaFear: 92,
          oddsSummary: "Tiny probability, huge movie fame",
          factNote: "Even compared with seasonal germs and daily sitting habits, shark attacks stay at the very bottom of the chart.",
          category: "vivid"
        },
        {
          id: "flu",
          name: "Seasonal Flu",
          shortName: "Seasonal Flu",
          icon: "assets/sprites/icon_flu.png",
          annualDeaths: 4e5,
          annualLabel: "~400,000 / year",
          mediaFear: 52,
          oddsSummary: "Preventable with clinics & handwashing",
          factNote: "Community flu clinics and clean air in schools protect vulnerable kids and grandparents every winter.",
          category: "quiet"
        },
        {
          id: "mosquito-r4",
          name: "Mosquito-Borne Illness",
          shortName: "Mosquitoes",
          icon: "assets/sprites/icon_mosquito.png",
          annualDeaths: 7e5,
          annualLabel: "~700,000 / year",
          mediaFear: 34,
          oddsSummary: "Bed nets & drainage cut cases fast",
          factNote: "Simple, low-cost tools like window screens and wetland drainage stop mosquito illness before it starts.",
          category: "quiet"
        },
        {
          id: "sedentary",
          name: "Sedentary Habits (Low Activity)",
          shortName: "Low Activity",
          icon: "assets/sprites/icon_sedentary.png",
          annualDeaths: 32e5,
          annualLabel: "~3.2M / year",
          mediaFear: 26,
          oddsSummary: "Quiet daily habit with huge health weight",
          factNote: "Sitting all day never triggers an alarm bell, yet safe bike paths, recess, and walkable parks add years to life.",
          category: "quiet"
        }
      ]
    }
  ];
  var CITY_BUDGET_DIALOG_Y1 = {
    id: "city-map-unlock",
    badge: "CITY MAP UNLOCKED",
    title: "Harborview Civic Safety Budget",
    body: "Now put your calibrated radar to work! Harborview City has $100M to protect residents this year. Tap any district pin on the map (or use the + / \u2212 controls) to invest funds where each dollar saves the MOST real lives.",
    term: GLOSSARY.costEffectiveness,
    tip: 'Watch the "Lives Saved" bars and district rings turn green as you fund high-impact programs!',
    buttonLabel: "Open City Map"
  };
  var CITY_BUDGET_DIALOG_Y2 = {
    id: "diminishing-returns-unlock",
    badge: "NEW SYSTEM UNLOCKED",
    title: "Diminishing Returns & Full City Grid",
    body: "All 5 Harborview districts are now open! Notice that putting all $100M into a single program hits diminishing returns\u2014spreading your budget across the top quiet-risk programs saves even more lives.",
    term: GLOSSARY.diminishingReturns,
    tip: 'Watch the "Next $10M saves" readout on each program to squeeze every life out of your $100M budget.',
    buttonLabel: "Allocate Year 2 Funds"
  };
  var CIVIC_PROGRAMS = [
    {
      id: "heart-parks",
      name: "Heart Health & Walkable Parks",
      district: "Central Park & Clinic",
      icon: "assets/sprites/icon_heart.png",
      mapX: 52,
      mapY: 47,
      baseLivesPerMillion: 56,
      decayRate: 0.72,
      maxRecommendedM: 40,
      mediaBuzz: "Low",
      description: "Builds shaded walking/bike trails, free blood-pressure clinics, and active schoolyards.",
      impactLabel: "Heart & Activity Risk",
      availableFromYear: 1
    },
    {
      id: "mosquito-nets",
      name: "Mosquito Nets & Drainage",
      district: "Riverbank Wetlands",
      icon: "assets/sprites/icon_mosquito.png",
      mapX: 19,
      mapY: 28,
      baseLivesPerMillion: 44,
      decayRate: 0.7,
      maxRecommendedM: 30,
      mediaBuzz: "Low",
      description: "Drains standing floodwater and distributes window screens and bed nets near the river.",
      impactLabel: "Mosquito-Borne Illness",
      availableFromYear: 1
    },
    {
      id: "air-filters",
      name: "Clean Air Filters",
      district: "Highway & Industrial Zone",
      icon: "assets/sprites/icon_air_pollution.png",
      mapX: 82,
      mapY: 22,
      baseLivesPerMillion: 48,
      decayRate: 0.71,
      maxRecommendedM: 30,
      mediaBuzz: "Medium",
      description: "Installs factory scrubbers and HEPA clean-air filters in nearby schools and homes.",
      impactLabel: "Outdoor Air Pollution",
      availableFromYear: 2
    },
    {
      id: "safe-streets",
      name: "Safer Streets & Flu Clinics",
      district: "Downtown & Schools",
      icon: "assets/sprites/icon_car.png",
      mapX: 77,
      mapY: 73,
      baseLivesPerMillion: 34,
      decayRate: 0.74,
      maxRecommendedM: 30,
      mediaBuzz: "Medium",
      description: "Adds protected crosswalks, calmer traffic speeds, and neighborhood seasonal flu clinics.",
      impactLabel: "Traffic & Seasonal Flu",
      availableFromYear: 1
    },
    {
      id: "shark-buoys",
      name: "Shark Warning Buoys",
      district: "Sunny Cove Beach",
      icon: "assets/sprites/icon_shark.png",
      mapX: 15,
      mapY: 76,
      baseLivesPerMillion: 0.45,
      decayRate: 0.62,
      maxRecommendedM: 10,
      mediaBuzz: "High",
      description: "High-tech beach sonar drones that get glowing TV news coverage\u2014but shark attacks are already ultra-rare.",
      impactLabel: "Shark Attacks (Rare)",
      availableFromYear: 1
    }
  ];
  function computeLivesSaved(program, millions) {
    if (millions <= 0) return 0;
    const raw = program.baseLivesPerMillion * Math.pow(millions, program.decayRate) * 2.15;
    return Math.round(raw);
  }
  function computeMarginalLives(program, currentM, stepM = 10) {
    return computeLivesSaved(program, currentM + stepM) - computeLivesSaved(program, currentM);
  }
  function computeOptimalLives(programs, totalBudgetM, stepM = 10) {
    const alloc = {};
    for (const p of programs) alloc[p.id] = 0;
    let rem = totalBudgetM;
    while (rem >= stepM) {
      let bestId = programs[0].id;
      let bestGain = -1;
      for (const p of programs) {
        const gain = computeMarginalLives(p, alloc[p.id], stepM);
        if (gain > bestGain) {
          bestGain = gain;
          bestId = p.id;
        }
      }
      alloc[bestId] += stepM;
      rem -= stepM;
    }
    return programs.reduce((sum, p) => sum + computeLivesSaved(p, alloc[p.id]), 0);
  }

  // src/main.ts
  var TOTAL_BUDGET_M = 100;
  var STEP_M = 10;
  var DEFAULT_RECORDS = {
    bestScore: 0,
    bestLivesSaved: 0,
    yearsCompleted: 0
  };
  var CalibrateOddsGame = class {
    bg;
    sound;
    stageEl;
    hudBarEl;
    hudPhaseEl;
    hudScoreEl;
    hudLivesEl;
    muteBtnEl;
    glossaryBtnEl;
    modalBackdropEl;
    modalCardEl;
    // Game state
    screen = "title";
    year = 1;
    roundIndex = 0;
    currentOrder = [];
    tutorialStep = 0;
    // 0 = intro, 1 = reordered at least once, 2 = revealed
    calibrationScore = 0;
    totalPossiblePairs = 0;
    correctPairsTotal = 0;
    lastRoundPoints = 0;
    lastRoundExact = 0;
    // City budget state
    allocations = {};
    selectedProgramId = CIVIC_PROGRAMS[0].id;
    totalLivesSaved = 0;
    lastYearReport = null;
    // Dialog & drag state
    activeDialog = null;
    glossaryOpen = false;
    seenDialogs = /* @__PURE__ */ new Set();
    dragIndex = null;
    records = { ...DEFAULT_RECORDS };
    isCoarsePointer = false;
    constructor() {
      const canvas = document.getElementById("bg-canvas");
      this.bg = new BackgroundCanvas(canvas);
      this.sound = new SoundController();
      this.stageEl = document.getElementById("stage");
      this.hudBarEl = document.getElementById("hud-bar");
      this.hudPhaseEl = document.getElementById("hud-phase");
      this.hudScoreEl = document.getElementById("hud-score");
      this.hudLivesEl = document.getElementById("hud-lives");
      this.muteBtnEl = document.getElementById("btn-mute");
      this.glossaryBtnEl = document.getElementById("btn-glossary");
      this.modalBackdropEl = document.getElementById("modal-backdrop");
      this.modalCardEl = document.getElementById("modal-card");
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.bindGlobalControls();
      this.exposeWindowHandle();
      this.bg.start();
      this.hydrateRecords();
      this.render();
    }
    async hydrateRecords() {
      try {
        const saved = await loadState("calibrate_odds_records", DEFAULT_RECORDS);
        if (saved && typeof saved === "object") {
          this.records = {
            bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
            bestLivesSaved: Number.isFinite(saved.bestLivesSaved) ? saved.bestLivesSaved : 0,
            yearsCompleted: Number.isFinite(saved.yearsCompleted) ? saved.yearsCompleted : 0
          };
          if (this.screen === "title") {
            this.render();
          }
        }
      } catch {
      }
    }
    async persistRecords() {
      const score = this.computeTotalScore();
      this.records = {
        bestScore: Math.max(this.records.bestScore, score),
        bestLivesSaved: Math.max(this.records.bestLivesSaved, this.totalLivesSaved),
        yearsCompleted: Math.max(this.records.yearsCompleted, this.year)
      };
      try {
        await saveState("calibrate_odds_records", this.records);
      } catch {
      }
    }
    bindGlobalControls() {
      const unlockOnce = () => {
        this.sound.unlockAndStart();
        this.updateMuteLabel();
      };
      window.addEventListener("pointerdown", unlockOnce, { once: true });
      window.addEventListener("keydown", unlockOnce, { once: true });
      this.muteBtnEl.addEventListener("click", () => {
        this.sound.unlockAndStart();
        this.sound.toggleMute();
        this.updateMuteLabel();
      });
      this.glossaryBtnEl.addEventListener("click", () => {
        this.sound.play("pickup", 1.1);
        this.glossaryOpen = true;
        this.renderModal();
      });
      this.modalBackdropEl.addEventListener("click", (e) => {
        if (e.target === this.modalBackdropEl && this.glossaryOpen) {
          this.glossaryOpen = false;
          this.renderModal();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.glossaryOpen || this.activeDialog) {
          if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.dismissDialog();
          }
          return;
        }
        if ((e.key === "Enter" || e.key === " ") && this.screen === "title") {
          e.preventDefault();
          this.startNewGame();
        } else if (this.screen === "ranking") {
          if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
            e.preventDefault();
            this.moveCard(this.currentOrder.length - 1, 0);
          } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
            e.preventDefault();
            this.moveCard(0, this.currentOrder.length - 1);
          } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
            e.preventDefault();
            this.moveCard(0, Math.min(1, this.currentOrder.length - 1));
          } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
            e.preventDefault();
            this.moveCard(Math.min(1, this.currentOrder.length - 1), 0);
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.revealCurrentRound();
          }
        } else if (this.screen === "reveal") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.advanceFromReveal();
          }
        } else if (this.screen === "citymap") {
          if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
            e.preventDefault();
            this.allocateBudget(this.selectedProgramId, STEP_M);
          } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
            e.preventDefault();
            this.allocateBudget(this.selectedProgramId, -STEP_M);
          }
        }
      });
    }
    updateMuteLabel() {
      const muted = this.sound.isMuted();
      this.muteBtnEl.textContent = muted ? "Muted" : "Sound On";
    }
    getAvailablePrograms() {
      return CIVIC_PROGRAMS.filter((p) => p.availableFromYear <= this.year);
    }
    getBudgetSpentM() {
      return Object.values(this.allocations).reduce((sum, v) => sum + v, 0);
    }
    getBudgetRemainingM() {
      return Math.max(0, TOTAL_BUDGET_M - this.getBudgetSpentM());
    }
    getCurrentYearLivesSaved() {
      return this.getAvailablePrograms().reduce(
        (sum, p) => sum + computeLivesSaved(p, this.allocations[p.id] || 0),
        0
      );
    }
    getAccuracyPct() {
      if (this.totalPossiblePairs <= 0) return 100;
      return Math.round(this.correctPairsTotal / this.totalPossiblePairs * 100);
    }
    computeTotalScore() {
      return this.calibrationScore + Math.round(this.totalLivesSaved * 0.25);
    }
    getRankTitle() {
      const score = this.computeTotalScore();
      if (score >= 1800) return "Chief Risk Strategist";
      if (score >= 1100) return "Senior Data Forecaster";
      if (score >= 500) return "Risk Literacy Analyst";
      return "Junior Compass Trainee";
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.computeTotalScore(),
        lives: this.totalLivesSaved + (this.screen === "citymap" ? this.getCurrentYearLivesSaved() : 0),
        year: this.year,
        roundIndex: this.roundIndex,
        totalRounds: RANKING_ROUNDS.length,
        calibrationScore: this.calibrationScore,
        budgetRemainingM: this.getBudgetRemainingM(),
        totalBudgetM: TOTAL_BUDGET_M,
        livesSavedThisYear: this.getCurrentYearLivesSaved(),
        totalLivesSaved: this.totalLivesSaved,
        tutorialStep: this.tutorialStep,
        dialogOpen: Boolean(this.activeDialog || this.glossaryOpen),
        muted: this.sound.isMuted(),
        player: {
          rankTitle: this.getRankTitle(),
          accuracyPct: this.getAccuracyPct()
        }
      };
    }
    exposeWindowHandle() {
      window.game = {
        state: this.getStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.bg.step(1 / 60);
          }
          this.bg.draw();
          this.syncHandleState();
        },
        pause: () => this.bg.setPaused(true),
        resume: () => this.bg.setPaused(false),
        startGame: () => this.startNewGame(),
        dismissDialog: () => this.dismissDialog(),
        revealCurrentRound: () => this.revealCurrentRound(),
        advanceFromReveal: () => this.advanceFromReveal(),
        allocateBudget: (programId, deltaM) => this.allocateBudget(programId, deltaM),
        publishYearReport: () => this.publishYearReport()
      };
    }
    syncHandleState() {
      if (window.game) {
        window.game.state = this.getStateSnapshot();
      }
    }
    startNewGame() {
      this.sound.unlockAndStart();
      this.sound.play("pickup", 1);
      this.year = 1;
      this.roundIndex = 0;
      this.calibrationScore = 0;
      this.totalPossiblePairs = 0;
      this.correctPairsTotal = 0;
      this.totalLivesSaved = 0;
      this.tutorialStep = 0;
      this.seenDialogs.clear();
      this.allocations = {};
      this.lastYearReport = null;
      this.bg.setMode("play");
      this.enterRankingRound(0);
    }
    enterRankingRound(idx) {
      this.roundIndex = idx;
      const round = RANKING_ROUNDS[idx];
      this.year = round.year;
      this.currentOrder = [...round.items].sort((a, b) => b.mediaFear - a.mediaFear);
      this.screen = "ranking";
      if (round.conceptDialog && !this.seenDialogs.has(round.conceptDialog.id)) {
        this.seenDialogs.add(round.conceptDialog.id);
        this.activeDialog = round.conceptDialog;
      }
      this.render();
    }
    moveCard(fromIndex, toIndex) {
      if (this.screen !== "ranking") return;
      if (fromIndex === toIndex || toIndex < 0 || toIndex >= this.currentOrder.length) return;
      const [moved] = this.currentOrder.splice(fromIndex, 1);
      this.currentOrder.splice(toIndex, 0, moved);
      if (this.roundIndex === 0 && this.tutorialStep === 0) {
        this.tutorialStep = 1;
      }
      this.sound.play("drop", 1 + toIndex * 0.05);
      this.render();
    }
    revealCurrentRound() {
      if (this.screen !== "ranking") return;
      const trueSorted = [...this.currentOrder].sort((a, b) => b.annualDeaths - a.annualDeaths);
      let pairsTotal = 0;
      let pairsCorrect = 0;
      for (let i = 0; i < this.currentOrder.length; i++) {
        for (let j = i + 1; j < this.currentOrder.length; j++) {
          pairsTotal++;
          if (this.currentOrder[i].annualDeaths >= this.currentOrder[j].annualDeaths) {
            pairsCorrect++;
          }
        }
      }
      let exactMatches = 0;
      for (let i = 0; i < this.currentOrder.length; i++) {
        if (this.currentOrder[i].id === trueSorted[i].id) {
          exactMatches++;
        }
      }
      this.totalPossiblePairs += pairsTotal;
      this.correctPairsTotal += pairsCorrect;
      const roundRatio = pairsTotal > 0 ? pairsCorrect / pairsTotal : 1;
      const points = Math.round(roundRatio * 200) + exactMatches * 40;
      this.lastRoundPoints = points;
      this.lastRoundExact = exactMatches;
      this.calibrationScore += points;
      if (this.roundIndex === 0) {
        this.tutorialStep = 2;
      }
      this.screen = "reveal";
      this.sound.play(roundRatio >= 0.8 ? "correct" : "surprise");
      this.sound.play("reveal", 1);
      this.bg.burst(window.innerWidth * 0.5, window.innerHeight * 0.32, roundRatio >= 0.8 ? 28 : 14);
      this.render();
    }
    advanceFromReveal() {
      if (this.screen !== "reveal") return;
      this.sound.play("pickup", 1.08);
      if (this.roundIndex === 1) {
        this.enterCityMap(1);
      } else if (this.roundIndex === 3) {
        this.enterCityMap(2);
      } else {
        this.enterRankingRound(this.roundIndex + 1);
      }
    }
    enterCityMap(year) {
      this.year = year;
      this.screen = "citymap";
      this.allocations = {};
      const available = this.getAvailablePrograms();
      for (const p of available) {
        this.allocations[p.id] = 0;
      }
      this.selectedProgramId = available[0].id;
      const dialog = year === 1 ? CITY_BUDGET_DIALOG_Y1 : CITY_BUDGET_DIALOG_Y2;
      if (!this.seenDialogs.has(dialog.id)) {
        this.seenDialogs.add(dialog.id);
        this.activeDialog = dialog;
      }
      this.render();
    }
    allocateBudget(programId, deltaM) {
      if (this.screen !== "citymap") return;
      const program = this.getAvailablePrograms().find((p) => p.id === programId);
      if (!program) return;
      const current = this.allocations[programId] || 0;
      const rem = this.getBudgetRemainingM();
      let next = current + deltaM;
      if (deltaM > 0) {
        next = Math.min(current + rem, next);
      }
      next = Math.max(0, Math.min(TOTAL_BUDGET_M, next));
      if (next === current) return;
      const beforeLives = computeLivesSaved(program, current);
      const afterLives = computeLivesSaved(program, next);
      const gainedLives = afterLives - beforeLives;
      this.allocations[programId] = next;
      this.selectedProgramId = programId;
      this.sound.play(deltaM > 0 ? "budgetUp" : "budgetDown", 0.95 + next / TOTAL_BUDGET_M * 0.25);
      this.render();
      if (gainedLives > 0) {
        this.spawnMapPopup(program, `+${gainedLives.toLocaleString()} lives`);
      }
    }
    spawnMapPopup(program, text) {
      const mapStage = document.querySelector(".map-stage");
      if (!mapStage) return;
      const pop = document.createElement("div");
      pop.className = "map-float-pop";
      pop.textContent = text;
      pop.style.left = `${program.mapX}%`;
      pop.style.top = `${program.mapY}%`;
      mapStage.appendChild(pop);
      window.setTimeout(() => pop.remove(), 1100);
    }
    publishYearReport() {
      if (this.screen !== "citymap") return;
      const available = this.getAvailablePrograms();
      const livesSaved = this.getCurrentYearLivesSaved();
      const maxPossibleLives = computeOptimalLives(available, TOTAL_BUDGET_M, STEP_M);
      const efficiencyPct = maxPossibleLives > 0 ? Math.min(100, Math.round(livesSaved / maxPossibleLives * 100)) : 0;
      const calibrationPct = this.getAccuracyPct();
      let topProgram = available[0];
      let topLives = 0;
      for (const p of available) {
        const l = computeLivesSaved(p, this.allocations[p.id] || 0);
        if (l > topLives) {
          topLives = l;
          topProgram = p;
        }
      }
      const sharkSpend = this.allocations["shark-buoys"] || 0;
      const unspent = this.getBudgetRemainingM();
      let grade = "B";
      if (efficiencyPct >= 92 && calibrationPct >= 80) grade = "A+";
      else if (efficiencyPct >= 82) grade = "A";
      else if (efficiencyPct >= 68) grade = "B+";
      else if (efficiencyPct >= 52) grade = "B";
      else grade = "C";
      let headline = `Harborview Saves ${livesSaved.toLocaleString()} Lives With Data-Driven Plan`;
      let subheadline = `Civic analysts focused funding on quiet, high-probability health risks.`;
      if (efficiencyPct >= 90) {
        headline = `Record Impact: ${livesSaved.toLocaleString()} Lives Saved in Year ${this.year}!`;
        subheadline = `By resisting headline panic, Harborview achieved ${efficiencyPct}% budget efficiency.`;
      } else if (sharkSpend >= 30) {
        headline = `Beach Buoys Make TV News, But Quiet Risks Stay Unfunded`;
        subheadline = `Spending $${sharkSpend}M on shark sonar left fewer dollars for high-impact health programs.`;
      } else if (unspent >= 30) {
        headline = `City Leaves $${unspent}M Unspent While Saving ${livesSaved.toLocaleString()} Lives`;
        subheadline = `Allocating the full $100M budget next year could protect hundreds more residents.`;
      }
      const highlights = [
        `Top initiative: ${topProgram.name} saved ${topLives.toLocaleString()} estimated lives.`,
        `Calibration Accuracy across ranking rounds: ${calibrationPct}%.`
      ];
      if (sharkSpend === 0) {
        highlights.push("Zero headline trap: You avoided overspending on ultra-rare shark buoys!");
      } else {
        highlights.push(
          `Shark Buoys received $${sharkSpend}M (${computeLivesSaved(
            CIVIC_PROGRAMS.find((p) => p.id === "shark-buoys"),
            sharkSpend
          )} lives saved\u2014showing how low-probability risks have low cost-effectiveness).`
        );
      }
      this.totalLivesSaved += livesSaved;
      this.lastYearReport = {
        year: this.year,
        headline,
        subheadline,
        livesSaved,
        maxPossibleLives,
        budgetEfficiencyPct: efficiencyPct,
        calibrationAccuracyPct: calibrationPct,
        grade,
        highlights,
        topProgramName: topProgram.name,
        topProgramLives: topLives
      };
      this.screen = "report";
      this.sound.play("milestone");
      this.bg.burst(window.innerWidth * 0.35, window.innerHeight * 0.28, 26);
      this.bg.burst(window.innerWidth * 0.65, window.innerHeight * 0.28, 26);
      this.persistRecords();
      this.render();
    }
    dismissDialog() {
      this.activeDialog = null;
      this.glossaryOpen = false;
      this.sound.play("pickup", 1.12);
      this.renderModal();
      this.syncHandleState();
    }
    render() {
      this.renderHud();
      if (this.screen === "title") {
        this.renderTitle();
      } else if (this.screen === "ranking" || this.screen === "reveal") {
        this.renderRankingOrReveal();
      } else if (this.screen === "citymap") {
        this.renderCityMap();
      } else if (this.screen === "report") {
        this.renderReport();
      }
      this.renderModal();
      this.syncHandleState();
    }
    renderHud() {
      if (this.screen === "title") {
        this.hudBarEl.classList.add("hidden");
        return;
      }
      this.hudBarEl.classList.remove("hidden");
      let phaseText = `Year ${this.year} \u2022 Round ${this.roundIndex + 1}/${RANKING_ROUNDS.length}`;
      if (this.screen === "citymap") phaseText = `Year ${this.year} \u2022 City Map Budget`;
      if (this.screen === "report") phaseText = `Year ${this.year} \u2022 Milestone Report`;
      this.hudPhaseEl.textContent = phaseText;
      this.hudScoreEl.textContent = this.computeTotalScore().toLocaleString();
      const liveTotal = this.totalLivesSaved + (this.screen === "citymap" ? this.getCurrentYearLivesSaved() : 0);
      this.hudLivesEl.textContent = liveTotal.toLocaleString();
      this.updateMuteLabel();
    }
    renderTitle() {
      const recordHtml = this.records.bestScore > 0 ? `<div class="record-line">Personal Best: ${this.records.bestScore.toLocaleString()} pts \u2022 ${this.records.bestLivesSaved.toLocaleString()} lives saved</div>` : `<div class="record-line">Interactive K\u201312 Risk Literacy & Civic Budget Simulation</div>`;
      this.stageEl.innerHTML = `
      <section class="title-wrap">
        <div class="eyebrow-badge">Risk-Literacy Compass</div>
        <h1 class="title-heading">Calibrate the Odds</h1>
        <p class="title-sub">
          Dramatic headlines make rare dangers feel terrifying while quiet, everyday risks fade into the background.
          Rank real-world hazards, reveal verified data bars, and invest your city's safety budget to save the most lives.
        </p>
        <div class="title-showcase">
          <div class="showcase-chip">
            <img src="assets/sprites/icon_shark.png" alt="Shark Attacks" />
            <div>
              <span class="chip-name">Shark Attacks</span>
              <span class="chip-tag">High Headline Fear</span>
            </div>
          </div>
          <div class="showcase-chip">
            <img src="assets/sprites/icon_mosquito.png" alt="Mosquito Illness" />
            <div>
              <span class="chip-name">Mosquito Illness</span>
              <span class="chip-tag quiet">High Annual Impact</span>
            </div>
          </div>
          <div class="showcase-chip">
            <img src="assets/sprites/icon_heart.png" alt="Heart Health" />
            <div>
              <span class="chip-name">Heart Health</span>
              <span class="chip-tag quiet">Top Global Priority</span>
            </div>
          </div>
        </div>
        <button id="btn-start" class="primary-btn" type="button">Start Practice Round \u2192</button>
        ${recordHtml}
      </section>
    `;
      document.getElementById("btn-start")?.addEventListener("click", () => this.startNewGame());
    }
    renderRankingOrReveal() {
      const round = RANKING_ROUNDS[this.roundIndex];
      const isReveal = this.screen === "reveal";
      const trueSorted = [...round.items].sort((a, b) => b.annualDeaths - a.annualDeaths);
      const maxDeaths = Math.max(...round.items.map((r) => r.annualDeaths), 1);
      const computeBarPct = (deaths) => {
        if (deaths <= 0) return 2;
        const ratio = deaths / maxDeaths;
        return Math.max(3, Math.min(100, Math.round(Math.pow(ratio, 0.35) * 100)));
      };
      const actionHint = this.isCoarsePointer ? "Tap \u25B2 or \u25BC on a card to reorder" : "Drag cards (or click \u25B2 / \u25BC) to rank from HIGHEST (#1) to LOWEST";
      let tutorialHtml = "";
      if (round.isTutorial && !isReveal) {
        const stepLabel = this.tutorialStep === 0 ? "PRACTICE \u2022 STEP 1" : "PRACTICE \u2022 STEP 2";
        const stepMsg = this.tutorialStep === 0 ? `<strong>Probability</strong> = how likely an event is per year. Put the BIGGEST annual risk at #1 (${actionHint}).` : `Great reorder! Now click <strong>Reveal Data</strong> to compare Media Fear vs. Real Annual Impact.`;
        tutorialHtml = `
        <div class="tutorial-banner">
          <span class="tutorial-step-pill">${stepLabel}</span>
          <span>${stepMsg}</span>
        </div>
      `;
      }
      const cardsHtml = this.currentOrder.map((item, idx) => {
        const trueRank = trueSorted.findIndex((t) => t.id === item.id) + 1;
        const matched = trueRank === idx + 1;
        const rankLabel = idx === 0 ? "Highest" : idx === this.currentOrder.length - 1 ? "Lowest" : "Middle";
        const rankClass = idx === 0 ? "high" : idx === this.currentOrder.length - 1 ? "low" : "";
        const cardStateClass = isReveal ? matched ? "revealed-match" : "revealed-miss" : "draggable";
        const controlsHtml = isReveal ? `<span class="match-badge ${matched ? "good" : "info"}">${matched ? `\u2713 Exact #${trueRank}` : `Actual #${trueRank}`}</span>` : `
            <div class="reorder-controls">
              <button class="move-btn" data-move-up="${idx}" type="button" aria-label="Move ${item.name} up" ${idx === 0 ? "disabled" : ""}>\u25B2</button>
              <button class="move-btn" data-move-down="${idx}" type="button" aria-label="Move ${item.name} down" ${idx === this.currentOrder.length - 1 ? "disabled" : ""}>\u25BC</button>
              <span class="drag-grip" aria-hidden="true">\u22EE\u22EE</span>
            </div>
          `;
        const revealBarsHtml = isReveal ? `
            <div class="bars-panel">
              <div class="bar-row">
                <span class="bar-label">Media Fear</span>
                <div class="bar-track"><div class="bar-fill fear" style="width:${item.mediaFear}%"></div></div>
                <span class="bar-val">${item.mediaFear}/100</span>
              </div>
              <div class="bar-row">
                <span class="bar-label">Actual Impact</span>
                <div class="bar-track"><div class="bar-fill actual" style="width:${computeBarPct(item.annualDeaths)}%"></div></div>
                <span class="bar-val">${item.annualLabel}</span>
              </div>
              <div class="reveal-fact"><strong>Why?</strong> ${item.factNote}</div>
            </div>
          ` : "";
        return `
          <article class="risk-card ${cardStateClass}" data-index="${idx}" draggable="${!isReveal}">
            <div class="risk-card-top">
              <div class="rank-badge ${rankClass}">
                <span class="rank-num">#${idx + 1}</span>
                <span class="rank-tag">${rankLabel}</span>
              </div>
              <img class="risk-icon" src="${item.icon}" alt="${item.name}" />
              <div class="risk-info">
                <h3 class="risk-name">${item.name}</h3>
                <p class="risk-clue">${isReveal ? item.oddsSummary : `Headline Fear Index: ${item.mediaFear}/100 \u2014 Rank by real annual risk!`}</p>
              </div>
              ${controlsHtml}
            </div>
            ${revealBarsHtml}
          </article>
        `;
      }).join("");
      const nextLabel = this.roundIndex === 1 ? "Unlock Harborview City Map \u2192" : this.roundIndex === 3 ? "Open Year 2 City Budget \u2192" : "Next Round \u2192";
      const footerSummary = isReveal ? `<strong>Calibration Result:</strong> +${this.lastRoundPoints} pts (${this.lastRoundExact}/${round.items.length} exact rank matches). Notice how dramatic headlines flip our instincts!` : `Top card (#1) = <strong>Most people affected per year</strong>. Bottom card = <strong>Rarest</strong>.`;
      this.stageEl.innerHTML = `
      <section class="round-container">
        <div class="round-header">
          <div>
            <h2 class="round-title">${round.title}</h2>
            <p class="round-sub">${round.subtitle}</p>
          </div>
          <span class="hud-pill">Year ${round.year} \u2022 Round ${round.roundNumber}/${RANKING_ROUNDS.length}</span>
        </div>
        ${tutorialHtml}
        <div class="cards-list" id="cards-list">
          ${cardsHtml}
        </div>
        <div class="round-footer">
          <div class="round-summary-text">${footerSummary}</div>
          ${isReveal ? `<button id="btn-next-round" class="primary-btn sage" type="button">${nextLabel}</button>` : `<button id="btn-reveal" class="primary-btn coral" type="button">Reveal Data</button>`}
        </div>
      </section>
    `;
      if (!isReveal) {
        document.getElementById("btn-reveal")?.addEventListener("click", () => this.revealCurrentRound());
        this.stageEl.querySelectorAll("[data-move-up]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const i = Number(btn.dataset.moveUp);
            this.moveCard(i, i - 1);
          });
        });
        this.stageEl.querySelectorAll("[data-move-down]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const i = Number(btn.dataset.moveDown);
            this.moveCard(i, i + 1);
          });
        });
        this.stageEl.querySelectorAll(".risk-card.draggable").forEach((card) => {
          const idx = Number(card.dataset.index);
          card.addEventListener("dragstart", () => {
            this.dragIndex = idx;
            card.classList.add("dragging");
            this.sound.play("pickup", 1);
          });
          card.addEventListener("dragend", () => {
            card.classList.remove("dragging");
            this.dragIndex = null;
          });
          card.addEventListener("dragover", (e) => {
            e.preventDefault();
            card.classList.add("drag-over");
          });
          card.addEventListener("dragleave", () => {
            card.classList.remove("drag-over");
          });
          card.addEventListener("drop", (e) => {
            e.preventDefault();
            card.classList.remove("drag-over");
            if (this.dragIndex !== null && this.dragIndex !== idx) {
              this.moveCard(this.dragIndex, idx);
            }
          });
        });
      } else {
        document.getElementById("btn-next-round")?.addEventListener("click", () => this.advanceFromReveal());
      }
    }
    renderCityMap() {
      const programs = this.getAvailablePrograms();
      const remM = this.getBudgetRemainingM();
      const spentM = this.getBudgetSpentM();
      const livesNow = this.getCurrentYearLivesSaved();
      const maxOptLives = computeOptimalLives(programs, TOTAL_BUDGET_M, STEP_M);
      const effPct = maxOptLives > 0 ? Math.min(100, Math.round(livesNow / maxOptLives * 100)) : 0;
      const pinsHtml = programs.map((p) => {
        const funded = this.allocations[p.id] || 0;
        const saved = computeLivesSaved(p, funded);
        const stateCls = funded >= 30 ? "funded-high" : funded >= 10 ? "funded-mid" : "";
        const selectedCls = p.id === this.selectedProgramId ? "selected" : "";
        return `
          <button
            class="map-pin ${stateCls} ${selectedCls}"
            data-pin-id="${p.id}"
            type="button"
            style="left:${p.mapX}%; top:${p.mapY}%;"
            aria-label="${p.name}, $${funded}M invested, ${saved} lives saved"
          >
            <span class="pin-ring">
              <img src="${p.icon}" alt="" />
            </span>
            <span class="pin-tag ${funded >= 20 ? "safe" : ""}">$${funded}M${saved > 0 ? ` \u2022 +${saved}` : ""}</span>
          </button>
        `;
      }).join("");
      const maxProgramLives = Math.max(
        ...programs.map((p) => computeLivesSaved(p, 40)),
        1
      );
      const programsHtml = programs.map((p) => {
        const funded = this.allocations[p.id] || 0;
        const saved = computeLivesSaved(p, funded);
        const nextGain = computeMarginalLives(p, funded, STEP_M);
        const barPct = Math.min(100, Math.round(saved / maxProgramLives * 100));
        const isSelected = p.id === this.selectedProgramId;
        const buzzLabel = p.mediaBuzz === "High" ? "Headline Favorite" : p.mediaBuzz === "Medium" ? "Moderate News" : "Quiet Risk";
        return `
          <div class="program-card ${isSelected ? "selected" : ""}" data-prog-card="${p.id}">
            <div class="program-head">
              <img src="${p.icon}" alt="${p.name}" />
              <div class="program-title-wrap">
                <h4 class="program-name">${p.name}</h4>
                <p class="program-district">${p.district}</p>
              </div>
              <span class="buzz-tag ${p.mediaBuzz === "High" ? "high" : ""}">${buzzLabel}</span>
            </div>
            <p class="program-desc">${p.description}</p>
            <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${barPct}%"></div></div>
            <div class="program-controls">
              <div class="alloc-stepper">
                <button class="step-btn minus" data-alloc-id="${p.id}" data-delta="-10" type="button" ${funded < STEP_M ? "disabled" : ""}>\u2212$10M</button>
                <span class="alloc-amount">$${funded}M</span>
                <button class="step-btn plus" data-alloc-id="${p.id}" data-delta="10" type="button" ${remM < STEP_M ? "disabled" : ""}>+$10M</button>
              </div>
              <div class="program-impact">
                <strong>${saved.toLocaleString()} lives</strong>
                <span class="program-marginal">Next $10M: +${nextGain.toLocaleString()}</span>
              </div>
            </div>
          </div>
        `;
      }).join("");
      this.stageEl.innerHTML = `
      <section class="city-layout">
        <div class="map-card">
          <div class="map-header">
            <h2 class="map-title">Harborview City \u2014 Year ${this.year} Safety Map</h2>
            <span class="hud-pill">Tap any district pin to inspect</span>
          </div>
          <div class="map-stage">
            <img class="city-bg" src="assets/backgrounds/city_map.png" alt="Harborview coastal city map" />
            ${pinsHtml}
          </div>
          <div class="map-legend">
            <div class="legend-dots">
              <span class="legend-item"><span class="dot" style="background:var(--coral)"></span> Unfunded</span>
              <span class="legend-item"><span class="dot" style="background:var(--amber)"></span> Starter ($10\u201320M)</span>
              <span class="legend-item"><span class="dot" style="background:var(--sage)"></span> Protected ($30M+)</span>
            </div>
            <span>Goal: Save the most real lives per dollar</span>
          </div>
          <button id="btn-publish-report" class="primary-btn sage" type="button" style="width:100%" ${spentM === 0 ? "disabled" : ""}>
            ${remM === 0 ? `Publish Year ${this.year} Report \u2192` : `Publish Year ${this.year} Report ($${remM}M unspent)`}
          </button>
        </div>

        <aside class="budget-panel">
          <div class="budget-meter-box">
            <div class="budget-top-row">
              <span class="budget-big">Budget Left: $${remM}M</span>
              <span class="budget-lives">+${livesNow.toLocaleString()} Lives</span>
            </div>
            <div class="bar-row" style="grid-template-columns: 108px 1fr 54px;">
              <span class="bar-label">Impact Score</span>
              <div class="bar-track"><div class="bar-fill actual" style="width:${effPct}%"></div></div>
              <span class="bar-val">${effPct}%</span>
            </div>
          </div>

          <div class="program-list">
            ${programsHtml}
          </div>
        </aside>
      </section>
    `;
      this.stageEl.querySelectorAll("[data-pin-id]").forEach((pin) => {
        pin.addEventListener("click", () => {
          const id = pin.dataset.pinId;
          this.selectedProgramId = id;
          this.sound.play("pickup", 1.1);
          this.render();
        });
      });
      this.stageEl.querySelectorAll("[data-alloc-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.allocId;
          const delta = Number(btn.dataset.delta);
          this.allocateBudget(id, delta);
        });
      });
      document.getElementById("btn-publish-report")?.addEventListener("click", () => this.publishYearReport());
    }
    renderReport() {
      const r = this.lastYearReport;
      if (!r) return;
      const sharkProg = CIVIC_PROGRAMS.find((p) => p.id === "shark-buoys");
      const streetProg = CIVIC_PROGRAMS.find((p) => p.id === "safe-streets");
      const headlineLives = computeLivesSaved(sharkProg, 60) + computeLivesSaved(streetProg, 40);
      const maxScale = Math.max(r.maxPossibleLives, r.livesSaved, headlineLives, 1);
      const playerPct = Math.round(r.livesSaved / maxScale * 100);
      const headlinePct = Math.round(headlineLives / maxScale * 100);
      const ctaHtml = r.year === 1 ? `<button id="btn-next-year" class="primary-btn" type="button">Continue to Year 2 \u2192</button>` : `<button id="btn-replay" class="primary-btn" type="button">Play Again (New Simulation)</button>`;
      this.stageEl.innerHTML = `
      <article class="newspaper-card">
        <div class="paper-masthead">
          <h2 class="paper-name">The Harborview Chronicle</h2>
          <div class="paper-meta">YEAR ${r.year} CIVIC SAFETY MILESTONE \u2022 ANALYST: ${this.getRankTitle().toUpperCase()}</div>
        </div>

        <h3 class="paper-headline">${r.headline}</h3>
        <p class="paper-sub">${r.subheadline}</p>

        <div class="stats-grid">
          <div class="stat-tile">
            <span class="stat-val">${r.livesSaved.toLocaleString()}</span>
            <span class="stat-lbl">Lives Saved (Yr ${r.year})</span>
          </div>
          <div class="stat-tile">
            <span class="stat-val">${r.budgetEfficiencyPct}%</span>
            <span class="stat-lbl">Budget Efficiency</span>
          </div>
          <div class="stat-tile">
            <span class="stat-val">${r.calibrationAccuracyPct}%</span>
            <span class="stat-lbl">Calibration Accuracy</span>
          </div>
          <div class="stat-tile grade">
            <span class="stat-val">${r.grade}</span>
            <span class="stat-lbl">Analyst Grade</span>
          </div>
        </div>

        <div class="compare-box">
          <p class="compare-title">Your Data-Driven Plan vs. Headline-Driven Spending</p>
          <div class="bar-row">
            <span class="bar-label">Your Plan</span>
            <div class="bar-track"><div class="bar-fill actual" style="width:${playerPct}%"></div></div>
            <span class="bar-val">${r.livesSaved.toLocaleString()} lives</span>
          </div>
          <div class="bar-row">
            <span class="bar-label">Headline Plan</span>
            <div class="bar-track"><div class="bar-fill fear" style="width:${headlinePct}%"></div></div>
            <span class="bar-val">${headlineLives.toLocaleString()} lives</span>
          </div>
        </div>

        <ul class="highlights-list">
          ${r.highlights.map((h) => `<li>${h}</li>`).join("")}
        </ul>

        <div class="report-actions">
          ${ctaHtml}
        </div>
      </article>
    `;
      document.getElementById("btn-next-year")?.addEventListener("click", () => {
        this.sound.play("pickup", 1.1);
        this.enterRankingRound(2);
      });
      document.getElementById("btn-replay")?.addEventListener("click", () => this.startNewGame());
    }
    renderModal() {
      const isOpen = this.glossaryOpen || Boolean(this.activeDialog);
      this.stageEl.style.display = isOpen ? "none" : "";
      if (isOpen) {
        this.hudBarEl.classList.add("hidden");
      } else if (this.screen !== "title") {
        this.hudBarEl.classList.remove("hidden");
      }
      if (this.glossaryOpen) {
        this.modalBackdropEl.classList.remove("hidden");
        const itemsHtml = Object.values(GLOSSARY).map(
          (g) => `
          <div class="term-box">
            <span class="term-word">${g.word}</span>
            <p class="term-def">${g.definition}</p>
          </div>
        `
        ).join("");
        this.modalCardEl.innerHTML = `
        <div class="eyebrow-badge">Plain-Language Glossary</div>
        <h3 class="modal-title">Risk Literacy Key Terms</h3>
        ${itemsHtml}
        <div class="modal-footer">
          <button id="btn-close-modal" class="primary-btn" type="button">Back to Game</button>
        </div>
      `;
        document.getElementById("btn-close-modal")?.addEventListener("click", () => {
          this.glossaryOpen = false;
          this.renderModal();
          this.syncHandleState();
        });
        return;
      }
      if (this.activeDialog) {
        const d = this.activeDialog;
        this.modalBackdropEl.classList.remove("hidden");
        this.modalCardEl.innerHTML = `
        <div class="eyebrow-badge">${d.badge}</div>
        <h3 class="modal-title">${d.title}</h3>
        <p class="modal-body">${d.body}</p>
        ${d.term ? `
          <div class="term-box">
            <span class="term-word">Key Term: ${d.term.word}</span>
            <p class="term-def">${d.term.definition}</p>
          </div>
        ` : ""}
        ${d.tip ? `<div class="tip-box"><strong>How to Play:</strong> ${d.tip}</div>` : ""}
        <div class="modal-footer">
          <button id="btn-close-modal" class="primary-btn" type="button">${d.buttonLabel || "Got It!"}</button>
        </div>
      `;
        document.getElementById("btn-close-modal")?.addEventListener("click", () => this.dismissDialog());
        return;
      }
      this.modalBackdropEl.classList.add("hidden");
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    void document.fonts?.ready.finally(() => {
      new CalibrateOddsGame();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvYmdDYW52YXMudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2NvbXBhc3MubXAzJyxcbiAgcGlja3VwOiAnYXNzZXRzL2F1ZGlvL3NmeF9waWNrdXAud2F2JyxcbiAgZHJvcDogJ2Fzc2V0cy9hdWRpby9zZnhfZHJvcC53YXYnLFxuICByZXZlYWw6ICdhc3NldHMvYXVkaW8vc2Z4X3JldmVhbC53YXYnLFxuICBjb3JyZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9jb3JyZWN0LndhdicsXG4gIHN1cnByaXNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdXJwcmlzZS53YXYnLFxuICBidWRnZXRVcDogJ2Fzc2V0cy9hdWRpby9zZnhfYnVkZ2V0X3VwLndhdicsXG4gIGJ1ZGdldERvd246ICdhc3NldHMvYXVkaW8vc2Z4X2J1ZGdldF9kb3duLndhdicsXG4gIG1pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfbWlsZXN0b25lLndhdicsXG59O1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdwaWNrdXAnXG4gIHwgJ2Ryb3AnXG4gIHwgJ3JldmVhbCdcbiAgfCAnY29ycmVjdCdcbiAgfCAnc3VycHJpc2UnXG4gIHwgJ2J1ZGdldFVwJ1xuICB8ICdidWRnZXREb3duJ1xuICB8ICdtaWxlc3RvbmUnO1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NhbGlicmF0ZV9vZGRzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLmF1ZGlvLmxvYWQoVFJBQ0tTKS50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgdm9sdW1lOiAwLjU1LCByYXRlLCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFtYmllbnREb3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBzcGVlZFg6IG51bWJlcjtcbiAgc3BlZWRZOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmNvbnN0IFBBTEVUVEUgPSBbJyMxQjlBQUEnLCAnI0U4NUQ1QScsICcjRjJBOTNCJywgJyMzQjlFNkQnLCAnIzFFMjkzQiddO1xuXG5leHBvcnQgY2xhc3MgQmFja2dyb3VuZENhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgbW9kZTogJ3RpdGxlJyB8ICdwbGF5JyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgZG90czogQW1iaWVudERvdFtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcmFmSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RUcyA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJzJEIGNhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMuaW5pdERvdHMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiBlLnByZXZlbnREZWZhdWx0KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfTtcblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBwcml2YXRlIGluaXREb3RzKCk6IHZvaWQge1xuICAgIHRoaXMuZG90cyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgdGhpcy5kb3RzLnB1c2goe1xuICAgICAgICB4OiAoKGkgKiAxMzcuNSkgJSAxMDApIC8gMTAwLFxuICAgICAgICB5OiAoKGkgKiA3My4xKSAlIDEwMCkgLyAxMDAsXG4gICAgICAgIHI6IDMgKyAoaSAlIDQpICogMixcbiAgICAgICAgc3BlZWRYOiAoKGkgJSAyID09PSAwID8gMSA6IC0xKSAqICgwLjAwNCArIChpICUgNSkgKiAwLjAwMTUpKSxcbiAgICAgICAgc3BlZWRZOiAoKGkgJSAzID09PSAwID8gMSA6IC0xKSAqICgwLjAwMyArIChpICUgNCkgKiAwLjAwMTIpKSxcbiAgICAgICAgY29sb3I6IFBBTEVUVEVbaSAlIFBBTEVUVEUubGVuZ3RoXSxcbiAgICAgICAgcGhhc2U6IGkgKiAwLjcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kZShtb2RlOiAndGl0bGUnIHwgJ3BsYXknKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gbW9kZTtcbiAgfVxuXG4gIHB1YmxpYyBidXJzdChzY3JlZW5YOiBudW1iZXIsIHNjcmVlblk6IG51bWJlciwgY291bnQgPSAyNCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40O1xuICAgICAgY29uc3Qgc3BlZWQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxOTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogc2NyZWVuWCxcbiAgICAgICAgeTogc2NyZWVuWSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA0MCxcbiAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBjb2xvcjogUEFMRVRURVtpICUgUEFMRVRURS5sZW5ndGhdLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPiAxNDApIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZSgwLCB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxNDApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yYWZJZCAhPT0gbnVsbCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgdGljayA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsICh0cyAtIHRoaXMubGFzdFRzKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdFRzID0gdHM7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIHRoaXMuZHJhdygpO1xuICAgICAgfVxuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRvdHMpIHtcbiAgICAgIGQueCA9IChkLnggKyBkLnNwZWVkWCAqIGR0ICsgMSkgJSAxO1xuICAgICAgZC55ID0gKGQueSArIGQuc3BlZWRZICogZHQgKyAxKSAlIDE7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAudnkgKz0gMjYwICogZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuYWxwaGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkcmF3KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIFdhcm0gZWRpdG9yaWFsIGluZm9ncmFwaGljIGNyZWFtIGJhY2tkcm9wXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRjdGNEVDJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBDcmlzcCBzdWJ0bGUgbWlsbGltZXRlciBncmFwaCBncmlkXG4gICAgY29uc3QgZ3JpZCA9IDM2O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDMwLCA0MSwgNTksIDAuMDU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gZ3JpZCkge1xuICAgICAgY3R4Lm1vdmVUbyh4ICsgMC41LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDAuNSwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IGg7IHkgKz0gZ3JpZCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSArIDAuNSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEFuaW1hdGVkIHByb2JhYmlsaXR5IGNvbXBhc3MgcmluZ3Mgb24gdGl0bGUgc2NyZWVuIChzdWJ0bGUgZHVyaW5nIHBsYXkpXG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTtcbiAgICBjb25zdCBtYXhSID0gTWF0aC5taW4odywgaCkgKiAodGhpcy5tb2RlID09PSAndGl0bGUnID8gMC40NCA6IDAuNDgpO1xuICAgIGNvbnN0IHJpbmdBbHBoYSA9IHRoaXMubW9kZSA9PT0gJ3RpdGxlJyA/IDAuMTQgOiAwLjA2O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gNDsgaSsrKSB7XG4gICAgICBjb25zdCByID0gKG1heFIgKiBpKSAvIDQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNywgMTU0LCAxNzAsICR7cmluZ0FscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGkgPT09IDQgPyAyIDogMS4yNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChpICUgMiA9PT0gMCA/IFs2LCA4XSA6IFtdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gUm90YXRpbmcgYW5hbHl0aWNhbCBzd2VlcCBuZWVkbGVcbiAgICBjb25zdCBzd2VlcEFuZ2xlID0gdGhpcy50aW1lICogMC4yNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyMzIsIDkzLCA5MCwgJHt0aGlzLm1vZGUgPT09ICd0aXRsZScgPyAwLjIyIDogMC4wOH0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAwKTtcbiAgICBjdHgubGluZVRvKE1hdGguY29zKHN3ZWVwQW5nbGUpICogbWF4UiwgTWF0aC5zaW4oc3dlZXBBbmdsZSkgKiBtYXhSKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBHZW50bGUgYmVsbC1jdXJ2ZSAvIHByb2JhYmlsaXR5IHdhdmUgYWxvbmcgYm90dG9tXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI3LCAxNTQsIDE3MCwgJHt0aGlzLm1vZGUgPT09ICd0aXRsZScgPyAwLjE4IDogMC4wN30pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDEyKSB7XG4gICAgICBjb25zdCBueCA9ICh4IC8gdyAtIDAuNSkgKiA0LjI7XG4gICAgICBjb25zdCBiZWxsID0gTWF0aC5leHAoLTAuNSAqIG54ICogbngpO1xuICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHggKiAwLjAxNSArIHRoaXMudGltZSAqIDAuOSkgKiA4O1xuICAgICAgY29uc3QgeSA9IGggKiAwLjg2IC0gYmVsbCAqIChoICogMC4xNikgKyB3YXZlO1xuICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRmxvYXRpbmcgc2NhdHRlciBkYXRhIHBvaW50c1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRvdHMpIHtcbiAgICAgIGNvbnN0IHB4ID0gZC54ICogdztcbiAgICAgIGNvbnN0IHB5ID0gZC55ICogaDtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMudGltZSAqIDIgKyBkLnBoYXNlKSAqIDAuMTg7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZC5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHRoaXMubW9kZSA9PT0gJ3RpdGxlJyA/IDAuMjIgOiAwLjExO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIGQuciAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gQ2VsZWJyYXRpb24gcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBwLmFscGhhKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucmFmSWQgIT09IG51bGwpIHtcbiAgICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgICAgdGhpcy5yYWZJZCA9IG51bGw7XG4gICAgfVxuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENpdmljUHJvZ3JhbSwgRXhwbGFuYXRpb25EaWFsb2csIFJhbmtpbmdSb3VuZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUlk6IFJlY29yZDxzdHJpbmcsIHsgd29yZDogc3RyaW5nOyBkZWZpbml0aW9uOiBzdHJpbmcgfT4gPSB7XG4gIHByb2JhYmlsaXR5OiB7XG4gICAgd29yZDogJ1Byb2JhYmlsaXR5JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0hvdyBsaWtlbHkgYW4gZXZlbnQgaXMgdG8gaGFwcGVuIGluIGEgZ2l2ZW4gdGltZVx1MjAxNGxpa2Ugcm9sbGluZyBhIDYgb24gYSBkaWUgKDEgaW4gNikgb3IgZmFjaW5nIGEgaGF6YXJkIGluIGEgeWVhci4nLFxuICB9LFxuICBhdmFpbGFiaWxpdHlCaWFzOiB7XG4gICAgd29yZDogJ0hlYWRsaW5lIEJpYXMgKEF2YWlsYWJpbGl0eSBCaWFzKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIGRyYW1hdGljIG5ld3Mgc3RvcmllcyBtYWtlIHJhcmUgZGFuZ2VycyBmZWVsIG11Y2ggbW9yZSBjb21tb24gdGhhbiBxdWlldCwgZXZlcnlkYXkgcmlza3MuJyxcbiAgfSxcbiAgY29zdEVmZmVjdGl2ZW5lc3M6IHtcbiAgICB3b3JkOiAnQ29zdC1FZmZlY3RpdmVuZXNzJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0hvdyBtYW55IHJlYWwgbGl2ZXMgb3IgYmVuZWZpdHMgZWFjaCBkb2xsYXIgc2F2ZXNcdTIwMTRnZXR0aW5nIHRoZSBiaWdnZXN0IGltcGFjdCBmcm9tIGEgbGltaXRlZCBidWRnZXQuJyxcbiAgfSxcbiAgZGltaW5pc2hpbmdSZXR1cm5zOiB7XG4gICAgd29yZDogJ0RpbWluaXNoaW5nIFJldHVybnMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU3BlbmRpbmcgdGhlIGZpcnN0IGRvbGxhcnMgb24gYSBzbWFydCBwcm9ncmFtIHNhdmVzIGxvdHMgb2YgbGl2ZXMsIHdoaWxlIGV4dHJhIGRvbGxhcnMgbGF0ZXIgc2F2ZSBmZXdlciBhbmQgZmV3ZXIuJyxcbiAgfSxcbiAgYW5udWFsSW1wYWN0OiB7XG4gICAgd29yZDogJ0FubnVhbCBJbXBhY3QnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIHRvdGFsIG51bWJlciBvZiBwZW9wbGUgYWZmZWN0ZWQgd29ybGR3aWRlIGluIGEgdHlwaWNhbCB5ZWFyLCBiYXNlZCBvbiB2ZXJpZmllZCBwdWJsaWMgaGVhbHRoIHJlY29yZHMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBSQU5LSU5HX1JPVU5EUzogUmFua2luZ1JvdW5kW10gPSBbXG4gIHtcbiAgICBpZDogJ3JvdW5kLTEtdHV0b3JpYWwnLFxuICAgIHllYXI6IDEsXG4gICAgcm91bmROdW1iZXI6IDEsXG4gICAgdGl0bGU6ICdQcmFjdGljZSBSb3VuZDogT2NlYW4gdnMuIEJhY2t5YXJkJyxcbiAgICBzdWJ0aXRsZTpcbiAgICAgICdQdXQgdGhlIEJJR0dFU1QgcmVhbC13b3JsZCBhbm51YWwgcmlzayBhdCAjMSAodG9wKSBhbmQgdGhlIHNtYWxsZXN0IGF0ICMyIChib3R0b20pLicsXG4gICAgaXNUdXRvcmlhbDogdHJ1ZSxcbiAgICBpdGVtczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NoYXJrJyxcbiAgICAgICAgbmFtZTogJ1NoYXJrIEF0dGFja3MnLFxuICAgICAgICBzaG9ydE5hbWU6ICdTaGFya3MnLFxuICAgICAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9zaGFyay5wbmcnLFxuICAgICAgICBhbm51YWxEZWF0aHM6IDEwLFxuICAgICAgICBhbm51YWxMYWJlbDogJ34xMCAvIHllYXInLFxuICAgICAgICBtZWRpYUZlYXI6IDkyLFxuICAgICAgICBvZGRzU3VtbWFyeTogJ0Fib3V0IDEgaW4gNCwwMDAsMDAwIGJlYWNoZ29lcnMnLFxuICAgICAgICBmYWN0Tm90ZTpcbiAgICAgICAgICAnU2hhcmsgZW5jb3VudGVycyBtYWtlIGZyb250LXBhZ2UgaGVhZGxpbmVzIHdvcmxkd2lkZSwgeWV0IGZld2VyIHRoYW4gYSBkb3plbiBmYXRhbCBhdHRhY2tzIGhhcHBlbiBlYWNoIHllYXIuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICd2aXZpZCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21vc3F1aXRvJyxcbiAgICAgICAgbmFtZTogJ01vc3F1aXRvLUJvcm5lIElsbG5lc3MnLFxuICAgICAgICBzaG9ydE5hbWU6ICdNb3NxdWl0b2VzJyxcbiAgICAgICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25fbW9zcXVpdG8ucG5nJyxcbiAgICAgICAgYW5udWFsRGVhdGhzOiA3MDAwMDAsXG4gICAgICAgIGFubnVhbExhYmVsOiAnfjcwMCwwMDAgLyB5ZWFyJyxcbiAgICAgICAgbWVkaWFGZWFyOiAzNCxcbiAgICAgICAgb2Rkc1N1bW1hcnk6ICc3MCwwMDBcdTAwRDcgbW9yZSBkZWFkbHkgdGhhbiBzaGFya3MnLFxuICAgICAgICBmYWN0Tm90ZTpcbiAgICAgICAgICAnVGlueSBtb3NxdWl0b2VzIHNwcmVhZCBtYWxhcmlhIGFuZCBkZW5ndWUgdG8gbWlsbGlvbnMgb2YgZmFtaWxpZXMsIG1ha2luZyB0aGVtIG9uZSBvZiB0aGUgaGlnaGVzdC1yaXNrIGFuaW1hbHMgb24gRWFydGguJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdxdWlldCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JvdW5kLTItdHJhdmVsLWhlYWx0aCcsXG4gICAgeWVhcjogMSxcbiAgICByb3VuZE51bWJlcjogMixcbiAgICB0aXRsZTogJ1JvdW5kIDI6IFNraWVzLCBSb2FkcyAmIEhlYXJ0cycsXG4gICAgc3VidGl0bGU6XG4gICAgICAnUmFuayBhbGwgdGhyZWUgaGF6YXJkcyBmcm9tIEhJR0hFU1QgKCMxKSB0byBMT1dFU1QgKCMzKSBhbm51YWwgZ2xvYmFsIGRlYXRocy4nLFxuICAgIGl0ZW1zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncGxhbmUnLFxuICAgICAgICBuYW1lOiAnQ29tbWVyY2lhbCBQbGFuZSBDcmFzaGVzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnUGxhbmUgQ3Jhc2hlcycsXG4gICAgICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9pY29uX3BsYW5lLnBuZycsXG4gICAgICAgIGFubnVhbERlYXRoczogMzAwLFxuICAgICAgICBhbm51YWxMYWJlbDogJ34zMDAgLyB5ZWFyJyxcbiAgICAgICAgbWVkaWFGZWFyOiA4OCxcbiAgICAgICAgb2Rkc1N1bW1hcnk6ICdTYWZlc3QgbG9uZy1kaXN0YW5jZSB0cmF2ZWwgZXZlciBidWlsdCcsXG4gICAgICAgIGZhY3ROb3RlOlxuICAgICAgICAgICdTdHJpY3Qgc2FmZXR5IGNoZWNrbGlzdHMgYW5kIHBpbG90IHRyYWluaW5nIG1ha2UgY29tbWVyY2lhbCBmbHlpbmcgdGhvdXNhbmRzIG9mIHRpbWVzIHNhZmVyIHRoYW4gZHJpdmluZy4nLFxuICAgICAgICBjYXRlZ29yeTogJ3ZpdmlkJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FyJyxcbiAgICAgICAgbmFtZTogJ1JvYWQgVHJhZmZpYyBDcmFzaGVzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnVHJhZmZpYyBDcmFzaGVzJyxcbiAgICAgICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25fY2FyLnBuZycsXG4gICAgICAgIGFubnVhbERlYXRoczogMTIwMDAwMCxcbiAgICAgICAgYW5udWFsTGFiZWw6ICd+MS4yTSAvIHllYXInLFxuICAgICAgICBtZWRpYUZlYXI6IDYyLFxuICAgICAgICBvZGRzU3VtbWFyeTogJzQsMDAwXHUwMEQ3IGhpZ2hlciB0aGFuIHBsYW5lIGNyYXNoZXMnLFxuICAgICAgICBmYWN0Tm90ZTpcbiAgICAgICAgICAnRXZlcnlkYXkgcm9hZCB0cmlwcyBmZWVsIGZhbWlsaWFyLCB5ZXQgc2FmZXIgY3Jvc3N3YWxrcywgYmlrZSBsYW5lcywgYW5kIHNlYXRiZWx0cyBzYXZlIGh1bmRyZWRzIG9mIHRob3VzYW5kcyBvZiBsaXZlcy4nLFxuICAgICAgICBjYXRlZ29yeTogJ3F1aWV0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaGVhcnQnLFxuICAgICAgICBuYW1lOiAnSGVhcnQgSGVhbHRoIENvbmRpdGlvbnMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdIZWFydCBIZWFsdGgnLFxuICAgICAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9oZWFydC5wbmcnLFxuICAgICAgICBhbm51YWxEZWF0aHM6IDE4MDAwMDAwLFxuICAgICAgICBhbm51YWxMYWJlbDogJ34xOE0gLyB5ZWFyJyxcbiAgICAgICAgbWVkaWFGZWFyOiAzOCxcbiAgICAgICAgb2Rkc1N1bW1hcnk6ICdUaGUgIzEgaGVhbHRoIHJpc2sgd29ybGR3aWRlJyxcbiAgICAgICAgZmFjdE5vdGU6XG4gICAgICAgICAgJ0hlYXJ0IGNvbmRpdGlvbnMgcmFyZWx5IG1ha2UgYnJlYWtpbmcgbmV3cywgeWV0IHdhbGthYmxlIHBhcmtzLCBoZWFsdGh5IGZvb2QsIGFuZCBjaGVja3VwcyBoYXZlIG1hc3NpdmUgaW1wYWN0LicsXG4gICAgICAgIGNhdGVnb3J5OiAncXVpZXQnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvbmNlcHREaWFsb2c6IHtcbiAgICAgIGlkOiAnaGVhZGxpbmUtYmlhcycsXG4gICAgICBiYWRnZTogJ05FVyBDT05DRVBUJyxcbiAgICAgIHRpdGxlOiAnV2h5IFJhcmUgRXZlbnRzIEZlZWwgU2NhcmllcicsXG4gICAgICBib2R5OiAnV2hlbiBhIHJhcmUgZXZlbnQgaXMgdml2aWQgYW5kIHN1ZGRlbiwgbmV3cyBjaGFubmVscyByZXBsYXkgaXQgYWxsIHdlZWsuIFF1aWV0IGRhaWx5IHJpc2tzIGhhcHBlbiBzbG93bHkgaW4gdGhlIGJhY2tncm91bmQsIHNvIG91ciBicmFpbnMgdW5kZXJlc3RpbWF0ZSB0aGVtLicsXG4gICAgICB0ZXJtOiBHTE9TU0FSWS5hdmFpbGFiaWxpdHlCaWFzLFxuICAgICAgdGlwOiAnTG9vayBwYXN0IHRoZSBzY2FyeSBoZWFkbGluZVx1MjAxNGFzayBob3cgbWFueSBwZW9wbGUgZmFjZSB0aGlzIHJpc2sgZXZlcnkgc2luZ2xlIGRheS4nLFxuICAgICAgYnV0dG9uTGFiZWw6ICdSYW5rIDMgQ2FyZHMnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JvdW5kLTMtd2VhdGhlci1haXInLFxuICAgIHllYXI6IDIsXG4gICAgcm91bmROdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdSb3VuZCAzOiBTa3kgJiBBdG1vc3BoZXJlJyxcbiAgICBzdWJ0aXRsZTpcbiAgICAgICdDb21wYXJlIGRyYW1hdGljIHdlYXRoZXIgc2hvY2tzIGFnYWluc3QgaW52aXNpYmxlIGFpciBxdWFsaXR5IHJpc2tzICgjMSA9IGhpZ2hlc3QpLicsXG4gICAgaXRlbXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsaWdodG5pbmcnLFxuICAgICAgICBuYW1lOiAnTGlnaHRuaW5nIFN0cmlrZXMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdMaWdodG5pbmcnLFxuICAgICAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9saWdodG5pbmcucG5nJyxcbiAgICAgICAgYW5udWFsRGVhdGhzOiA0MDAwLFxuICAgICAgICBhbm51YWxMYWJlbDogJ340LDAwMCAvIHllYXInLFxuICAgICAgICBtZWRpYUZlYXI6IDc0LFxuICAgICAgICBvZGRzU3VtbWFyeTogJ1JhcmUsIGJyaWdodCwgYW5kIGVhc3kgdG8gcmVtZW1iZXInLFxuICAgICAgICBmYWN0Tm90ZTpcbiAgICAgICAgICAnR29pbmcgaW5kb29ycyBkdXJpbmcgdGh1bmRlciBsb3dlcnMgbGlnaHRuaW5nIHJpc2sgYWxtb3N0IHRvIHplcm9cdTIwMTRtYWtpbmcgaXQgZmFyIHJhcmVyIHRoYW4gYWlyIHBvbGx1dGlvbi4nLFxuICAgICAgICBjYXRlZ29yeTogJ3ZpdmlkJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3Rvcm0nLFxuICAgICAgICBuYW1lOiAnRXh0cmVtZSBTdG9ybXMgJiBGbG9vZHMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdFeHRyZW1lIFN0b3JtcycsXG4gICAgICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9pY29uX3N0b3JtLnBuZycsXG4gICAgICAgIGFubnVhbERlYXRoczogMTUwMDAsXG4gICAgICAgIGFubnVhbExhYmVsOiAnfjE1LDAwMCAvIHllYXInLFxuICAgICAgICBtZWRpYUZlYXI6IDg0LFxuICAgICAgICBvZGRzU3VtbWFyeTogJ0Vhcmx5IHdhcm5pbmdzIGN1dCBzdG9ybSBoYXJtIHNoYXJwbHknLFxuICAgICAgICBmYWN0Tm90ZTpcbiAgICAgICAgICAnSHVycmljYW5lcyBhbmQgZmxvb2RzIGRvbWluYXRlIFRWIGNvdmVyYWdlLCBhbmQgbW9kZXJuIHdlYXRoZXIgYWxlcnRzIGhhdmUgaGVscGVkIHJlZHVjZSBkZWF0aHMgZHJhbWF0aWNhbGx5LicsXG4gICAgICAgIGNhdGVnb3J5OiAndml2aWQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhaXInLFxuICAgICAgICBuYW1lOiAnT3V0ZG9vciBBaXIgUG9sbHV0aW9uJyxcbiAgICAgICAgc2hvcnROYW1lOiAnQWlyIFBvbGx1dGlvbicsXG4gICAgICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9pY29uX2Fpcl9wb2xsdXRpb24ucG5nJyxcbiAgICAgICAgYW5udWFsRGVhdGhzOiA0MjAwMDAwLFxuICAgICAgICBhbm51YWxMYWJlbDogJ340LjJNIC8geWVhcicsXG4gICAgICAgIG1lZGlhRmVhcjogNDEsXG4gICAgICAgIG9kZHNTdW1tYXJ5OiAnT3ZlciAxLDAwMFx1MDBENyBkZWFkbGllciB0aGFuIGxpZ2h0bmluZycsXG4gICAgICAgIGZhY3ROb3RlOlxuICAgICAgICAgICdUaW55IGludmlzaWJsZSBzbW9rZSBhbmQgZXhoYXVzdCBwYXJ0aWNsZXMgYWZmZWN0IGx1bmdzIGFuZCBoZWFydHMgZXZlcnkgZGF5XHUyMDE0Y2xlYW4gYWlyIGZpbHRlcnMgc2F2ZSBtaWxsaW9ucy4nLFxuICAgICAgICBjYXRlZ29yeTogJ3F1aWV0JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb25jZXB0RGlhbG9nOiB7XG4gICAgICBpZDogJ3llYXItMi1icmllZicsXG4gICAgICBiYWRnZTogJ1lFQVIgMiBCUklFRklORycsXG4gICAgICB0aXRsZTogJ0ludmlzaWJsZSBSaXNrcyBpbiB0aGUgQWlyJyxcbiAgICAgIGJvZHk6ICdXZWxjb21lIHRvIFllYXIgMiEgWW91ciBjaXR5IHJlcG9ydCBpbnNwaXJlZCByZXNpZGVudHMgdG8gbG9vayBjbG9zZXIgYXQgcmlza3MgdGhleSBjYW5ub3Qgc2VlXHUyMDE0bGlrZSBhaXIgcXVhbGl0eSBhbmQgZGFpbHkgbW92ZW1lbnQgaGFiaXRzLicsXG4gICAgICB0ZXJtOiBHTE9TU0FSWS5hbm51YWxJbXBhY3QsXG4gICAgICB0aXA6ICdDb21wYXJlIGRyYW1hdGljIHdlYXRoZXIgZXZlbnRzIHdpdGggc2xvdywgZXZlcnlkYXkgZW52aXJvbm1lbnRhbCBoYXphcmRzLicsXG4gICAgICBidXR0b25MYWJlbDogJ1N0YXJ0IFllYXIgMicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAncm91bmQtNC1oYWJpdHMtZ2VybXMnLFxuICAgIHllYXI6IDIsXG4gICAgcm91bmROdW1iZXI6IDQsXG4gICAgdGl0bGU6ICdSb3VuZCA0OiBEYWlseSBIYWJpdHMgdnMuIEhlYWRsaW5lcycsXG4gICAgc3VidGl0bGU6XG4gICAgICAnRmluYWwgNC1jYXJkIGNoYWxsZW5nZSEgUmFuayBmcm9tIEhJR0hFU1QgKCMxKSB0byBMT1dFU1QgKCM0KSBhbm51YWwgZ2xvYmFsIGltcGFjdC4nLFxuICAgIGl0ZW1zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2hhcmstcjQnLFxuICAgICAgICBuYW1lOiAnU2hhcmsgQXR0YWNrcycsXG4gICAgICAgIHNob3J0TmFtZTogJ1NoYXJrcycsXG4gICAgICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9pY29uX3NoYXJrLnBuZycsXG4gICAgICAgIGFubnVhbERlYXRoczogMTAsXG4gICAgICAgIGFubnVhbExhYmVsOiAnfjEwIC8geWVhcicsXG4gICAgICAgIG1lZGlhRmVhcjogOTIsXG4gICAgICAgIG9kZHNTdW1tYXJ5OiAnVGlueSBwcm9iYWJpbGl0eSwgaHVnZSBtb3ZpZSBmYW1lJyxcbiAgICAgICAgZmFjdE5vdGU6XG4gICAgICAgICAgJ0V2ZW4gY29tcGFyZWQgd2l0aCBzZWFzb25hbCBnZXJtcyBhbmQgZGFpbHkgc2l0dGluZyBoYWJpdHMsIHNoYXJrIGF0dGFja3Mgc3RheSBhdCB0aGUgdmVyeSBib3R0b20gb2YgdGhlIGNoYXJ0LicsXG4gICAgICAgIGNhdGVnb3J5OiAndml2aWQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmbHUnLFxuICAgICAgICBuYW1lOiAnU2Vhc29uYWwgRmx1JyxcbiAgICAgICAgc2hvcnROYW1lOiAnU2Vhc29uYWwgRmx1JyxcbiAgICAgICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25fZmx1LnBuZycsXG4gICAgICAgIGFubnVhbERlYXRoczogNDAwMDAwLFxuICAgICAgICBhbm51YWxMYWJlbDogJ340MDAsMDAwIC8geWVhcicsXG4gICAgICAgIG1lZGlhRmVhcjogNTIsXG4gICAgICAgIG9kZHNTdW1tYXJ5OiAnUHJldmVudGFibGUgd2l0aCBjbGluaWNzICYgaGFuZHdhc2hpbmcnLFxuICAgICAgICBmYWN0Tm90ZTpcbiAgICAgICAgICAnQ29tbXVuaXR5IGZsdSBjbGluaWNzIGFuZCBjbGVhbiBhaXIgaW4gc2Nob29scyBwcm90ZWN0IHZ1bG5lcmFibGUga2lkcyBhbmQgZ3JhbmRwYXJlbnRzIGV2ZXJ5IHdpbnRlci4nLFxuICAgICAgICBjYXRlZ29yeTogJ3F1aWV0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbW9zcXVpdG8tcjQnLFxuICAgICAgICBuYW1lOiAnTW9zcXVpdG8tQm9ybmUgSWxsbmVzcycsXG4gICAgICAgIHNob3J0TmFtZTogJ01vc3F1aXRvZXMnLFxuICAgICAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9tb3NxdWl0by5wbmcnLFxuICAgICAgICBhbm51YWxEZWF0aHM6IDcwMDAwMCxcbiAgICAgICAgYW5udWFsTGFiZWw6ICd+NzAwLDAwMCAvIHllYXInLFxuICAgICAgICBtZWRpYUZlYXI6IDM0LFxuICAgICAgICBvZGRzU3VtbWFyeTogJ0JlZCBuZXRzICYgZHJhaW5hZ2UgY3V0IGNhc2VzIGZhc3QnLFxuICAgICAgICBmYWN0Tm90ZTpcbiAgICAgICAgICAnU2ltcGxlLCBsb3ctY29zdCB0b29scyBsaWtlIHdpbmRvdyBzY3JlZW5zIGFuZCB3ZXRsYW5kIGRyYWluYWdlIHN0b3AgbW9zcXVpdG8gaWxsbmVzcyBiZWZvcmUgaXQgc3RhcnRzLicsXG4gICAgICAgIGNhdGVnb3J5OiAncXVpZXQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzZWRlbnRhcnknLFxuICAgICAgICBuYW1lOiAnU2VkZW50YXJ5IEhhYml0cyAoTG93IEFjdGl2aXR5KScsXG4gICAgICAgIHNob3J0TmFtZTogJ0xvdyBBY3Rpdml0eScsXG4gICAgICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9pY29uX3NlZGVudGFyeS5wbmcnLFxuICAgICAgICBhbm51YWxEZWF0aHM6IDMyMDAwMDAsXG4gICAgICAgIGFubnVhbExhYmVsOiAnfjMuMk0gLyB5ZWFyJyxcbiAgICAgICAgbWVkaWFGZWFyOiAyNixcbiAgICAgICAgb2Rkc1N1bW1hcnk6ICdRdWlldCBkYWlseSBoYWJpdCB3aXRoIGh1Z2UgaGVhbHRoIHdlaWdodCcsXG4gICAgICAgIGZhY3ROb3RlOlxuICAgICAgICAgICdTaXR0aW5nIGFsbCBkYXkgbmV2ZXIgdHJpZ2dlcnMgYW4gYWxhcm0gYmVsbCwgeWV0IHNhZmUgYmlrZSBwYXRocywgcmVjZXNzLCBhbmQgd2Fsa2FibGUgcGFya3MgYWRkIHllYXJzIHRvIGxpZmUuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdxdWlldCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ0lUWV9CVURHRVRfRElBTE9HX1kxOiBFeHBsYW5hdGlvbkRpYWxvZyA9IHtcbiAgaWQ6ICdjaXR5LW1hcC11bmxvY2snLFxuICBiYWRnZTogJ0NJVFkgTUFQIFVOTE9DS0VEJyxcbiAgdGl0bGU6ICdIYXJib3J2aWV3IENpdmljIFNhZmV0eSBCdWRnZXQnLFxuICBib2R5OiAnTm93IHB1dCB5b3VyIGNhbGlicmF0ZWQgcmFkYXIgdG8gd29yayEgSGFyYm9ydmlldyBDaXR5IGhhcyAkMTAwTSB0byBwcm90ZWN0IHJlc2lkZW50cyB0aGlzIHllYXIuIFRhcCBhbnkgZGlzdHJpY3QgcGluIG9uIHRoZSBtYXAgKG9yIHVzZSB0aGUgKyAvIFx1MjIxMiBjb250cm9scykgdG8gaW52ZXN0IGZ1bmRzIHdoZXJlIGVhY2ggZG9sbGFyIHNhdmVzIHRoZSBNT1NUIHJlYWwgbGl2ZXMuJyxcbiAgdGVybTogR0xPU1NBUlkuY29zdEVmZmVjdGl2ZW5lc3MsXG4gIHRpcDogJ1dhdGNoIHRoZSBcIkxpdmVzIFNhdmVkXCIgYmFycyBhbmQgZGlzdHJpY3QgcmluZ3MgdHVybiBncmVlbiBhcyB5b3UgZnVuZCBoaWdoLWltcGFjdCBwcm9ncmFtcyEnLFxuICBidXR0b25MYWJlbDogJ09wZW4gQ2l0eSBNYXAnLFxufTtcblxuZXhwb3J0IGNvbnN0IENJVFlfQlVER0VUX0RJQUxPR19ZMjogRXhwbGFuYXRpb25EaWFsb2cgPSB7XG4gIGlkOiAnZGltaW5pc2hpbmctcmV0dXJucy11bmxvY2snLFxuICBiYWRnZTogJ05FVyBTWVNURU0gVU5MT0NLRUQnLFxuICB0aXRsZTogJ0RpbWluaXNoaW5nIFJldHVybnMgJiBGdWxsIENpdHkgR3JpZCcsXG4gIGJvZHk6ICdBbGwgNSBIYXJib3J2aWV3IGRpc3RyaWN0cyBhcmUgbm93IG9wZW4hIE5vdGljZSB0aGF0IHB1dHRpbmcgYWxsICQxMDBNIGludG8gYSBzaW5nbGUgcHJvZ3JhbSBoaXRzIGRpbWluaXNoaW5nIHJldHVybnNcdTIwMTRzcHJlYWRpbmcgeW91ciBidWRnZXQgYWNyb3NzIHRoZSB0b3AgcXVpZXQtcmlzayBwcm9ncmFtcyBzYXZlcyBldmVuIG1vcmUgbGl2ZXMuJyxcbiAgdGVybTogR0xPU1NBUlkuZGltaW5pc2hpbmdSZXR1cm5zLFxuICB0aXA6ICdXYXRjaCB0aGUgXCJOZXh0ICQxME0gc2F2ZXNcIiByZWFkb3V0IG9uIGVhY2ggcHJvZ3JhbSB0byBzcXVlZXplIGV2ZXJ5IGxpZmUgb3V0IG9mIHlvdXIgJDEwME0gYnVkZ2V0LicsXG4gIGJ1dHRvbkxhYmVsOiAnQWxsb2NhdGUgWWVhciAyIEZ1bmRzJyxcbn07XG5cbmV4cG9ydCBjb25zdCBDSVZJQ19QUk9HUkFNUzogQ2l2aWNQcm9ncmFtW10gPSBbXG4gIHtcbiAgICBpZDogJ2hlYXJ0LXBhcmtzJyxcbiAgICBuYW1lOiAnSGVhcnQgSGVhbHRoICYgV2Fsa2FibGUgUGFya3MnLFxuICAgIGRpc3RyaWN0OiAnQ2VudHJhbCBQYXJrICYgQ2xpbmljJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9oZWFydC5wbmcnLFxuICAgIG1hcFg6IDUyLFxuICAgIG1hcFk6IDQ3LFxuICAgIGJhc2VMaXZlc1Blck1pbGxpb246IDU2LFxuICAgIGRlY2F5UmF0ZTogMC43MixcbiAgICBtYXhSZWNvbW1lbmRlZE06IDQwLFxuICAgIG1lZGlhQnV6ejogJ0xvdycsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQnVpbGRzIHNoYWRlZCB3YWxraW5nL2Jpa2UgdHJhaWxzLCBmcmVlIGJsb29kLXByZXNzdXJlIGNsaW5pY3MsIGFuZCBhY3RpdmUgc2Nob29seWFyZHMuJyxcbiAgICBpbXBhY3RMYWJlbDogJ0hlYXJ0ICYgQWN0aXZpdHkgUmlzaycsXG4gICAgYXZhaWxhYmxlRnJvbVllYXI6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vc3F1aXRvLW5ldHMnLFxuICAgIG5hbWU6ICdNb3NxdWl0byBOZXRzICYgRHJhaW5hZ2UnLFxuICAgIGRpc3RyaWN0OiAnUml2ZXJiYW5rIFdldGxhbmRzJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9tb3NxdWl0by5wbmcnLFxuICAgIG1hcFg6IDE5LFxuICAgIG1hcFk6IDI4LFxuICAgIGJhc2VMaXZlc1Blck1pbGxpb246IDQ0LFxuICAgIGRlY2F5UmF0ZTogMC43LFxuICAgIG1heFJlY29tbWVuZGVkTTogMzAsXG4gICAgbWVkaWFCdXp6OiAnTG93JyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdEcmFpbnMgc3RhbmRpbmcgZmxvb2R3YXRlciBhbmQgZGlzdHJpYnV0ZXMgd2luZG93IHNjcmVlbnMgYW5kIGJlZCBuZXRzIG5lYXIgdGhlIHJpdmVyLicsXG4gICAgaW1wYWN0TGFiZWw6ICdNb3NxdWl0by1Cb3JuZSBJbGxuZXNzJyxcbiAgICBhdmFpbGFibGVGcm9tWWVhcjogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWlyLWZpbHRlcnMnLFxuICAgIG5hbWU6ICdDbGVhbiBBaXIgRmlsdGVycycsXG4gICAgZGlzdHJpY3Q6ICdIaWdod2F5ICYgSW5kdXN0cmlhbCBab25lJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbl9haXJfcG9sbHV0aW9uLnBuZycsXG4gICAgbWFwWDogODIsXG4gICAgbWFwWTogMjIsXG4gICAgYmFzZUxpdmVzUGVyTWlsbGlvbjogNDgsXG4gICAgZGVjYXlSYXRlOiAwLjcxLFxuICAgIG1heFJlY29tbWVuZGVkTTogMzAsXG4gICAgbWVkaWFCdXp6OiAnTWVkaXVtJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdJbnN0YWxscyBmYWN0b3J5IHNjcnViYmVycyBhbmQgSEVQQSBjbGVhbi1haXIgZmlsdGVycyBpbiBuZWFyYnkgc2Nob29scyBhbmQgaG9tZXMuJyxcbiAgICBpbXBhY3RMYWJlbDogJ091dGRvb3IgQWlyIFBvbGx1dGlvbicsXG4gICAgYXZhaWxhYmxlRnJvbVllYXI6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhZmUtc3RyZWV0cycsXG4gICAgbmFtZTogJ1NhZmVyIFN0cmVldHMgJiBGbHUgQ2xpbmljcycsXG4gICAgZGlzdHJpY3Q6ICdEb3dudG93biAmIFNjaG9vbHMnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9pY29uX2Nhci5wbmcnLFxuICAgIG1hcFg6IDc3LFxuICAgIG1hcFk6IDczLFxuICAgIGJhc2VMaXZlc1Blck1pbGxpb246IDM0LFxuICAgIGRlY2F5UmF0ZTogMC43NCxcbiAgICBtYXhSZWNvbW1lbmRlZE06IDMwLFxuICAgIG1lZGlhQnV6ejogJ01lZGl1bScsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQWRkcyBwcm90ZWN0ZWQgY3Jvc3N3YWxrcywgY2FsbWVyIHRyYWZmaWMgc3BlZWRzLCBhbmQgbmVpZ2hib3Job29kIHNlYXNvbmFsIGZsdSBjbGluaWNzLicsXG4gICAgaW1wYWN0TGFiZWw6ICdUcmFmZmljICYgU2Vhc29uYWwgRmx1JyxcbiAgICBhdmFpbGFibGVGcm9tWWVhcjogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2hhcmstYnVveXMnLFxuICAgIG5hbWU6ICdTaGFyayBXYXJuaW5nIEJ1b3lzJyxcbiAgICBkaXN0cmljdDogJ1N1bm55IENvdmUgQmVhY2gnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9pY29uX3NoYXJrLnBuZycsXG4gICAgbWFwWDogMTUsXG4gICAgbWFwWTogNzYsXG4gICAgYmFzZUxpdmVzUGVyTWlsbGlvbjogMC40NSxcbiAgICBkZWNheVJhdGU6IDAuNjIsXG4gICAgbWF4UmVjb21tZW5kZWRNOiAxMCxcbiAgICBtZWRpYUJ1eno6ICdIaWdoJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdIaWdoLXRlY2ggYmVhY2ggc29uYXIgZHJvbmVzIHRoYXQgZ2V0IGdsb3dpbmcgVFYgbmV3cyBjb3ZlcmFnZVx1MjAxNGJ1dCBzaGFyayBhdHRhY2tzIGFyZSBhbHJlYWR5IHVsdHJhLXJhcmUuJyxcbiAgICBpbXBhY3RMYWJlbDogJ1NoYXJrIEF0dGFja3MgKFJhcmUpJyxcbiAgICBhdmFpbGFibGVGcm9tWWVhcjogMSxcbiAgfSxcbl07XG5cbi8qKlxuICogQ29tcHV0ZXMgbGl2ZXMgc2F2ZWQgZm9yIGEgcHJvZ3JhbSBnaXZlbiBmdW5kaW5nIGluIG1pbGxpb25zICgkTSksXG4gKiB1c2luZyBhIGNvbmNhdmUgZGltaW5pc2hpbmctcmV0dXJucyBjdXJ2ZTogYmFzZSAqIChmdW5kaW5nIF4gZGVjYXlSYXRlKSAqIHNjYWxlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUxpdmVzU2F2ZWQocHJvZ3JhbTogQ2l2aWNQcm9ncmFtLCBtaWxsaW9uczogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKG1pbGxpb25zIDw9IDApIHJldHVybiAwO1xuICAvLyBOb3JtYWxpemUgc28gJDEwTSBnaXZlcyB+MTAgKiBiYXNlTGl2ZXNQZXJNaWxsaW9uICogMC42NSwgc21vb3RobHkgY29uY2F2ZVxuICBjb25zdCByYXcgPSBwcm9ncmFtLmJhc2VMaXZlc1Blck1pbGxpb24gKiBNYXRoLnBvdyhtaWxsaW9ucywgcHJvZ3JhbS5kZWNheVJhdGUpICogMi4xNTtcbiAgcmV0dXJuIE1hdGgucm91bmQocmF3KTtcbn1cblxuLyoqXG4gKiBDb21wdXRlcyBtYXJnaW5hbCBsaXZlcyBzYXZlZCBpZiB3ZSBpbnZlc3QgdGhlIG5leHQgYHN0ZXBNYCAoJDEwTSkgaW50byB0aGlzIHByb2dyYW0uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTWFyZ2luYWxMaXZlcyhcbiAgcHJvZ3JhbTogQ2l2aWNQcm9ncmFtLFxuICBjdXJyZW50TTogbnVtYmVyLFxuICBzdGVwTSA9IDEwLFxuKTogbnVtYmVyIHtcbiAgcmV0dXJuIGNvbXB1dGVMaXZlc1NhdmVkKHByb2dyYW0sIGN1cnJlbnRNICsgc3RlcE0pIC0gY29tcHV0ZUxpdmVzU2F2ZWQocHJvZ3JhbSwgY3VycmVudE0pO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHRoZSB0aGVvcmV0aWNhbCBvcHRpbWFsIGxpdmVzIHNhdmVkIGZvciBhIGdpdmVuIHllYXIncyBhdmFpbGFibGUgcHJvZ3JhbXNcbiAqIGFuZCB0b3RhbCBidWRnZXQgKGluICQxME0gc3RlcHMpIHVzaW5nIGdyZWVkeSBtYXJnaW5hbCBhbGxvY2F0aW9uIChleGFjdCBmb3IgY29uY2F2ZSBjdXJ2ZXMhKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVPcHRpbWFsTGl2ZXMocHJvZ3JhbXM6IENpdmljUHJvZ3JhbVtdLCB0b3RhbEJ1ZGdldE06IG51bWJlciwgc3RlcE0gPSAxMCk6IG51bWJlciB7XG4gIGNvbnN0IGFsbG9jOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIGZvciAoY29uc3QgcCBvZiBwcm9ncmFtcykgYWxsb2NbcC5pZF0gPSAwO1xuICBsZXQgcmVtID0gdG90YWxCdWRnZXRNO1xuICB3aGlsZSAocmVtID49IHN0ZXBNKSB7XG4gICAgbGV0IGJlc3RJZCA9IHByb2dyYW1zWzBdLmlkO1xuICAgIGxldCBiZXN0R2FpbiA9IC0xO1xuICAgIGZvciAoY29uc3QgcCBvZiBwcm9ncmFtcykge1xuICAgICAgY29uc3QgZ2FpbiA9IGNvbXB1dGVNYXJnaW5hbExpdmVzKHAsIGFsbG9jW3AuaWRdLCBzdGVwTSk7XG4gICAgICBpZiAoZ2FpbiA+IGJlc3RHYWluKSB7XG4gICAgICAgIGJlc3RHYWluID0gZ2FpbjtcbiAgICAgICAgYmVzdElkID0gcC5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgYWxsb2NbYmVzdElkXSArPSBzdGVwTTtcbiAgICByZW0gLT0gc3RlcE07XG4gIH1cbiAgcmV0dXJuIHByb2dyYW1zLnJlZHVjZSgoc3VtLCBwKSA9PiBzdW0gKyBjb21wdXRlTGl2ZXNTYXZlZChwLCBhbGxvY1twLmlkXSksIDApO1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEJhY2tncm91bmRDYW52YXMgfSBmcm9tICcuL2JnQ2FudmFzJztcbmltcG9ydCB7XG4gIENJVFlfQlVER0VUX0RJQUxPR19ZMSxcbiAgQ0lUWV9CVURHRVRfRElBTE9HX1kyLFxuICBDSVZJQ19QUk9HUkFNUyxcbiAgR0xPU1NBUlksXG4gIFJBTktJTkdfUk9VTkRTLFxuICBjb21wdXRlTGl2ZXNTYXZlZCxcbiAgY29tcHV0ZU1hcmdpbmFsTGl2ZXMsXG4gIGNvbXB1dGVPcHRpbWFsTGl2ZXMsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIENpdmljUHJvZ3JhbSxcbiAgRXhwbGFuYXRpb25EaWFsb2csXG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBQZXJzaXN0ZWRSZWNvcmRzLFxuICBSaXNrSXRlbSxcbiAgWWVhclJlcG9ydERhdGEsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBUT1RBTF9CVURHRVRfTSA9IDEwMDtcbmNvbnN0IFNURVBfTSA9IDEwO1xuY29uc3QgREVGQVVMVF9SRUNPUkRTOiBQZXJzaXN0ZWRSZWNvcmRzID0ge1xuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RMaXZlc1NhdmVkOiAwLFxuICB5ZWFyc0NvbXBsZXRlZDogMCxcbn07XG5cbmNsYXNzIENhbGlicmF0ZU9kZHNHYW1lIHtcbiAgcHJpdmF0ZSBiZzogQmFja2dyb3VuZENhbnZhcztcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRDb250cm9sbGVyO1xuICBwcml2YXRlIHN0YWdlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJhckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQaGFzZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMaXZlc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuRWw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5QnRuRWw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQmFja2Ryb3BFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxDYXJkRWw6IEhUTUxFbGVtZW50O1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHllYXI6IDEgfCAyID0gMTtcbiAgcHJpdmF0ZSByb3VuZEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50T3JkZXI6IFJpc2tJdGVtW10gPSBbXTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwID0gaW50cm8sIDEgPSByZW9yZGVyZWQgYXQgbGVhc3Qgb25jZSwgMiA9IHJldmVhbGVkXG4gIHByaXZhdGUgY2FsaWJyYXRpb25TY29yZSA9IDA7XG4gIHByaXZhdGUgdG90YWxQb3NzaWJsZVBhaXJzID0gMDtcbiAgcHJpdmF0ZSBjb3JyZWN0UGFpcnNUb3RhbCA9IDA7XG4gIHByaXZhdGUgbGFzdFJvdW5kUG9pbnRzID0gMDtcbiAgcHJpdmF0ZSBsYXN0Um91bmRFeGFjdCA9IDA7XG5cbiAgLy8gQ2l0eSBidWRnZXQgc3RhdGVcbiAgcHJpdmF0ZSBhbGxvY2F0aW9uczogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICBwcml2YXRlIHNlbGVjdGVkUHJvZ3JhbUlkOiBzdHJpbmcgPSBDSVZJQ19QUk9HUkFNU1swXS5pZDtcbiAgcHJpdmF0ZSB0b3RhbExpdmVzU2F2ZWQgPSAwO1xuICBwcml2YXRlIGxhc3RZZWFyUmVwb3J0OiBZZWFyUmVwb3J0RGF0YSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERpYWxvZyAmIGRyYWcgc3RhdGVcbiAgcHJpdmF0ZSBhY3RpdmVEaWFsb2c6IEV4cGxhbmF0aW9uRGlhbG9nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgc2VlbkRpYWxvZ3MgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBkcmFnSW5kZXg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJlY29yZHM6IFBlcnNpc3RlZFJlY29yZHMgPSB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmJnID0gbmV3IEJhY2tncm91bmRDYW52YXMoY2FudmFzKTtcbiAgICB0aGlzLnNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuXG4gICAgdGhpcy5zdGFnZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlJykhO1xuICAgIHRoaXMuaHVkQmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpITtcbiAgICB0aGlzLmh1ZFBoYXNlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBoYXNlJykhO1xuICAgIHRoaXMuaHVkU2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5odWRMaXZlc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1saXZlcycpITtcbiAgICB0aGlzLm11dGVCdG5FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZ2xvc3NhcnlCdG5FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3BFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpITtcbiAgICB0aGlzLm1vZGFsQ2FyZEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSE7XG5cbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMuYmluZEdsb2JhbENvbnRyb2xzKCk7XG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmJnLnN0YXJ0KCk7XG4gICAgdGhpcy5oeWRyYXRlUmVjb3JkcygpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVSZWNvcmRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQZXJzaXN0ZWRSZWNvcmRzPignY2FsaWJyYXRlX29kZHNfcmVjb3JkcycsIERFRkFVTFRfUkVDT1JEUyk7XG4gICAgICBpZiAoc2F2ZWQgJiYgdHlwZW9mIHNhdmVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnJlY29yZHMgPSB7XG4gICAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFNjb3JlKSA/IHNhdmVkLmJlc3RTY29yZSA6IDAsXG4gICAgICAgICAgYmVzdExpdmVzU2F2ZWQ6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5iZXN0TGl2ZXNTYXZlZCkgPyBzYXZlZC5iZXN0TGl2ZXNTYXZlZCA6IDAsXG4gICAgICAgICAgeWVhcnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShzYXZlZC55ZWFyc0NvbXBsZXRlZCkgPyBzYXZlZC55ZWFyc0NvbXBsZXRlZCA6IDAsXG4gICAgICAgIH07XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBmYWxsYmFja1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcGVyc2lzdFJlY29yZHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3Qgc2NvcmUgPSB0aGlzLmNvbXB1dGVUb3RhbFNjb3JlKCk7XG4gICAgdGhpcy5yZWNvcmRzID0ge1xuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLnJlY29yZHMuYmVzdFNjb3JlLCBzY29yZSksXG4gICAgICBiZXN0TGl2ZXNTYXZlZDogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RMaXZlc1NhdmVkLCB0aGlzLnRvdGFsTGl2ZXNTYXZlZCksXG4gICAgICB5ZWFyc0NvbXBsZXRlZDogTWF0aC5tYXgodGhpcy5yZWNvcmRzLnllYXJzQ29tcGxldGVkLCB0aGlzLnllYXIpLFxuICAgIH07XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHNhdmVTdGF0ZSgnY2FsaWJyYXRlX29kZHNfcmVjb3JkcycsIHRoaXMucmVjb3Jkcyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgZmFsbGJhY2tcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRHbG9iYWxDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bkVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nbG9zc2FyeUJ0bkVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdwaWNrdXAnLCAxLjEpO1xuICAgICAgdGhpcy5nbG9zc2FyeU9wZW4gPSB0cnVlO1xuICAgICAgdGhpcy5yZW5kZXJNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsQmFja2Ryb3BFbCAmJiB0aGlzLmdsb3NzYXJ5T3Blbikge1xuICAgICAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlbmRlck1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5nbG9zc2FyeU9wZW4gfHwgdGhpcy5hY3RpdmVEaWFsb2cpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyB8fCBlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZGlzbWlzc0RpYWxvZygpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncmFua2luZycpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dVcCcgfHwgZS5rZXkgPT09ICd3JyB8fCBlLmtleSA9PT0gJ1cnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMubW92ZUNhcmQodGhpcy5jdXJyZW50T3JkZXIubGVuZ3RoIC0gMSwgMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGUua2V5ID09PSAncycgfHwgZS5rZXkgPT09ICdTJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLm1vdmVDYXJkKDAsIHRoaXMuY3VycmVudE9yZGVyLmxlbmd0aCAtIDEpO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMubW92ZUNhcmQoMCwgTWF0aC5taW4oMSwgdGhpcy5jdXJyZW50T3JkZXIubGVuZ3RoIC0gMSkpO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5tb3ZlQ2FyZChNYXRoLm1pbigxLCB0aGlzLmN1cnJlbnRPcmRlci5sZW5ndGggLSAxKSwgMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnJldmVhbEN1cnJlbnRSb3VuZCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncmV2ZWFsJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VGcm9tUmV2ZWFsKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdjaXR5bWFwJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hbGxvY2F0ZUJ1ZGdldCh0aGlzLnNlbGVjdGVkUHJvZ3JhbUlkLCBTVEVQX00pO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hbGxvY2F0ZUJ1ZGdldCh0aGlzLnNlbGVjdGVkUHJvZ3JhbUlkLCAtU1RFUF9NKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG5FbC50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTb3VuZCBPbic7XG4gIH1cblxuICBwcml2YXRlIGdldEF2YWlsYWJsZVByb2dyYW1zKCk6IENpdmljUHJvZ3JhbVtdIHtcbiAgICByZXR1cm4gQ0lWSUNfUFJPR1JBTVMuZmlsdGVyKChwKSA9PiBwLmF2YWlsYWJsZUZyb21ZZWFyIDw9IHRoaXMueWVhcik7XG4gIH1cblxuICBwcml2YXRlIGdldEJ1ZGdldFNwZW50TSgpOiBudW1iZXIge1xuICAgIHJldHVybiBPYmplY3QudmFsdWVzKHRoaXMuYWxsb2NhdGlvbnMpLnJlZHVjZSgoc3VtLCB2KSA9PiBzdW0gKyB2LCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QnVkZ2V0UmVtYWluaW5nTSgpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLCBUT1RBTF9CVURHRVRfTSAtIHRoaXMuZ2V0QnVkZ2V0U3BlbnRNKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50WWVhckxpdmVzU2F2ZWQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5nZXRBdmFpbGFibGVQcm9ncmFtcygpLnJlZHVjZShcbiAgICAgIChzdW0sIHApID0+IHN1bSArIGNvbXB1dGVMaXZlc1NhdmVkKHAsIHRoaXMuYWxsb2NhdGlvbnNbcC5pZF0gfHwgMCksXG4gICAgICAwLFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGdldEFjY3VyYWN5UGN0KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMudG90YWxQb3NzaWJsZVBhaXJzIDw9IDApIHJldHVybiAxMDA7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoKHRoaXMuY29ycmVjdFBhaXJzVG90YWwgLyB0aGlzLnRvdGFsUG9zc2libGVQYWlycykgKiAxMDApO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlVG90YWxTY29yZSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmNhbGlicmF0aW9uU2NvcmUgKyBNYXRoLnJvdW5kKHRoaXMudG90YWxMaXZlc1NhdmVkICogMC4yNSk7XG4gIH1cblxuICBwcml2YXRlIGdldFJhbmtUaXRsZSgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHNjb3JlID0gdGhpcy5jb21wdXRlVG90YWxTY29yZSgpO1xuICAgIGlmIChzY29yZSA+PSAxODAwKSByZXR1cm4gJ0NoaWVmIFJpc2sgU3RyYXRlZ2lzdCc7XG4gICAgaWYgKHNjb3JlID49IDExMDApIHJldHVybiAnU2VuaW9yIERhdGEgRm9yZWNhc3Rlcic7XG4gICAgaWYgKHNjb3JlID49IDUwMCkgcmV0dXJuICdSaXNrIExpdGVyYWN5IEFuYWx5c3QnO1xuICAgIHJldHVybiAnSnVuaW9yIENvbXBhc3MgVHJhaW5lZSc7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5jb21wdXRlVG90YWxTY29yZSgpLFxuICAgICAgbGl2ZXM6IHRoaXMudG90YWxMaXZlc1NhdmVkICsgKHRoaXMuc2NyZWVuID09PSAnY2l0eW1hcCcgPyB0aGlzLmdldEN1cnJlbnRZZWFyTGl2ZXNTYXZlZCgpIDogMCksXG4gICAgICB5ZWFyOiB0aGlzLnllYXIsXG4gICAgICByb3VuZEluZGV4OiB0aGlzLnJvdW5kSW5kZXgsXG4gICAgICB0b3RhbFJvdW5kczogUkFOS0lOR19ST1VORFMubGVuZ3RoLFxuICAgICAgY2FsaWJyYXRpb25TY29yZTogdGhpcy5jYWxpYnJhdGlvblNjb3JlLFxuICAgICAgYnVkZ2V0UmVtYWluaW5nTTogdGhpcy5nZXRCdWRnZXRSZW1haW5pbmdNKCksXG4gICAgICB0b3RhbEJ1ZGdldE06IFRPVEFMX0JVREdFVF9NLFxuICAgICAgbGl2ZXNTYXZlZFRoaXNZZWFyOiB0aGlzLmdldEN1cnJlbnRZZWFyTGl2ZXNTYXZlZCgpLFxuICAgICAgdG90YWxMaXZlc1NhdmVkOiB0aGlzLnRvdGFsTGl2ZXNTYXZlZCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBkaWFsb2dPcGVuOiBCb29sZWFuKHRoaXMuYWN0aXZlRGlhbG9nIHx8IHRoaXMuZ2xvc3NhcnlPcGVuKSxcbiAgICAgIG11dGVkOiB0aGlzLnNvdW5kLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICByYW5rVGl0bGU6IHRoaXMuZ2V0UmFua1RpdGxlKCksXG4gICAgICAgIGFjY3VyYWN5UGN0OiB0aGlzLmdldEFjY3VyYWN5UGN0KCksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmdldFN0YXRlU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuYmcuc3RlcCgxIC8gNjApO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuYmcuZHJhdygpO1xuICAgICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLmJnLnNldFBhdXNlZCh0cnVlKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy5iZy5zZXRQYXVzZWQoZmFsc2UpLFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0TmV3R2FtZSgpLFxuICAgICAgZGlzbWlzc0RpYWxvZzogKCkgPT4gdGhpcy5kaXNtaXNzRGlhbG9nKCksXG4gICAgICByZXZlYWxDdXJyZW50Um91bmQ6ICgpID0+IHRoaXMucmV2ZWFsQ3VycmVudFJvdW5kKCksXG4gICAgICBhZHZhbmNlRnJvbVJldmVhbDogKCkgPT4gdGhpcy5hZHZhbmNlRnJvbVJldmVhbCgpLFxuICAgICAgYWxsb2NhdGVCdWRnZXQ6IChwcm9ncmFtSWQ6IHN0cmluZywgZGVsdGFNOiBudW1iZXIpID0+IHRoaXMuYWxsb2NhdGVCdWRnZXQocHJvZ3JhbUlkLCBkZWx0YU0pLFxuICAgICAgcHVibGlzaFllYXJSZXBvcnQ6ICgpID0+IHRoaXMucHVibGlzaFllYXJSZXBvcnQoKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSGFuZGxlU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuICAgIHRoaXMuc291bmQucGxheSgncGlja3VwJywgMS4wKTtcbiAgICB0aGlzLnllYXIgPSAxO1xuICAgIHRoaXMucm91bmRJbmRleCA9IDA7XG4gICAgdGhpcy5jYWxpYnJhdGlvblNjb3JlID0gMDtcbiAgICB0aGlzLnRvdGFsUG9zc2libGVQYWlycyA9IDA7XG4gICAgdGhpcy5jb3JyZWN0UGFpcnNUb3RhbCA9IDA7XG4gICAgdGhpcy50b3RhbExpdmVzU2F2ZWQgPSAwO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnNlZW5EaWFsb2dzLmNsZWFyKCk7XG4gICAgdGhpcy5hbGxvY2F0aW9ucyA9IHt9O1xuICAgIHRoaXMubGFzdFllYXJSZXBvcnQgPSBudWxsO1xuICAgIHRoaXMuYmcuc2V0TW9kZSgncGxheScpO1xuICAgIHRoaXMuZW50ZXJSYW5raW5nUm91bmQoMCk7XG4gIH1cblxuICBwcml2YXRlIGVudGVyUmFua2luZ1JvdW5kKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gaWR4O1xuICAgIGNvbnN0IHJvdW5kID0gUkFOS0lOR19ST1VORFNbaWR4XTtcbiAgICB0aGlzLnllYXIgPSByb3VuZC55ZWFyO1xuICAgIC8vIFN0YXJ0IGluIGludGVudGlvbmFsbHkgXCJtZWRpYSBmZWFyXCIgb3JkZXIgKG1vc3QgZHJhbWF0aWMgb24gdG9wISkgc28gcGxheWVycyBhY3RpdmVseSBjYWxpYnJhdGVcbiAgICB0aGlzLmN1cnJlbnRPcmRlciA9IFsuLi5yb3VuZC5pdGVtc10uc29ydCgoYSwgYikgPT4gYi5tZWRpYUZlYXIgLSBhLm1lZGlhRmVhcik7XG4gICAgdGhpcy5zY3JlZW4gPSAncmFua2luZyc7XG5cbiAgICBpZiAocm91bmQuY29uY2VwdERpYWxvZyAmJiAhdGhpcy5zZWVuRGlhbG9ncy5oYXMocm91bmQuY29uY2VwdERpYWxvZy5pZCkpIHtcbiAgICAgIHRoaXMuc2VlbkRpYWxvZ3MuYWRkKHJvdW5kLmNvbmNlcHREaWFsb2cuaWQpO1xuICAgICAgdGhpcy5hY3RpdmVEaWFsb2cgPSByb3VuZC5jb25jZXB0RGlhbG9nO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIG1vdmVDYXJkKGZyb21JbmRleDogbnVtYmVyLCB0b0luZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdyYW5raW5nJykgcmV0dXJuO1xuICAgIGlmIChmcm9tSW5kZXggPT09IHRvSW5kZXggfHwgdG9JbmRleCA8IDAgfHwgdG9JbmRleCA+PSB0aGlzLmN1cnJlbnRPcmRlci5sZW5ndGgpIHJldHVybjtcbiAgICBjb25zdCBbbW92ZWRdID0gdGhpcy5jdXJyZW50T3JkZXIuc3BsaWNlKGZyb21JbmRleCwgMSk7XG4gICAgdGhpcy5jdXJyZW50T3JkZXIuc3BsaWNlKHRvSW5kZXgsIDAsIG1vdmVkKTtcbiAgICBpZiAodGhpcy5yb3VuZEluZGV4ID09PSAwICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgfVxuICAgIHRoaXMuc291bmQucGxheSgnZHJvcCcsIDEuMCArIHRvSW5kZXggKiAwLjA1KTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIHJldmVhbEN1cnJlbnRSb3VuZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdyYW5raW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHRydWVTb3J0ZWQgPSBbLi4udGhpcy5jdXJyZW50T3JkZXJdLnNvcnQoKGEsIGIpID0+IGIuYW5udWFsRGVhdGhzIC0gYS5hbm51YWxEZWF0aHMpO1xuXG4gICAgLy8gQ291bnQgcGFpcndpc2UgcmFua2luZyBhY2N1cmFjeSAoS2VuZGFsbCB0YXUgc3R5bGUpICsgZXhhY3QgcG9zaXRpb24gbWF0Y2hlc1xuICAgIGxldCBwYWlyc1RvdGFsID0gMDtcbiAgICBsZXQgcGFpcnNDb3JyZWN0ID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY3VycmVudE9yZGVyLmxlbmd0aDsgaSsrKSB7XG4gICAgICBmb3IgKGxldCBqID0gaSArIDE7IGogPCB0aGlzLmN1cnJlbnRPcmRlci5sZW5ndGg7IGorKykge1xuICAgICAgICBwYWlyc1RvdGFsKys7XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRPcmRlcltpXS5hbm51YWxEZWF0aHMgPj0gdGhpcy5jdXJyZW50T3JkZXJbal0uYW5udWFsRGVhdGhzKSB7XG4gICAgICAgICAgcGFpcnNDb3JyZWN0Kys7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgbGV0IGV4YWN0TWF0Y2hlcyA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmN1cnJlbnRPcmRlci5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuY3VycmVudE9yZGVyW2ldLmlkID09PSB0cnVlU29ydGVkW2ldLmlkKSB7XG4gICAgICAgIGV4YWN0TWF0Y2hlcysrO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudG90YWxQb3NzaWJsZVBhaXJzICs9IHBhaXJzVG90YWw7XG4gICAgdGhpcy5jb3JyZWN0UGFpcnNUb3RhbCArPSBwYWlyc0NvcnJlY3Q7XG5cbiAgICBjb25zdCByb3VuZFJhdGlvID0gcGFpcnNUb3RhbCA+IDAgPyBwYWlyc0NvcnJlY3QgLyBwYWlyc1RvdGFsIDogMTtcbiAgICBjb25zdCBwb2ludHMgPSBNYXRoLnJvdW5kKHJvdW5kUmF0aW8gKiAyMDApICsgZXhhY3RNYXRjaGVzICogNDA7XG4gICAgdGhpcy5sYXN0Um91bmRQb2ludHMgPSBwb2ludHM7XG4gICAgdGhpcy5sYXN0Um91bmRFeGFjdCA9IGV4YWN0TWF0Y2hlcztcbiAgICB0aGlzLmNhbGlicmF0aW9uU2NvcmUgKz0gcG9pbnRzO1xuICAgIGlmICh0aGlzLnJvdW5kSW5kZXggPT09IDApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICB9XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdyZXZlYWwnO1xuICAgIHRoaXMuc291bmQucGxheShyb3VuZFJhdGlvID49IDAuOCA/ICdjb3JyZWN0JyA6ICdzdXJwcmlzZScpO1xuICAgIHRoaXMuc291bmQucGxheSgncmV2ZWFsJywgMS4wKTtcbiAgICB0aGlzLmJnLmJ1cnN0KHdpbmRvdy5pbm5lcldpZHRoICogMC41LCB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjMyLCByb3VuZFJhdGlvID49IDAuOCA/IDI4IDogMTQpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZUZyb21SZXZlYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncmV2ZWFsJykgcmV0dXJuO1xuICAgIHRoaXMuc291bmQucGxheSgncGlja3VwJywgMS4wOCk7XG4gICAgLy8gQWZ0ZXIgUm91bmQgMiAoaW5kZXggMSksIHVubG9jayBZZWFyIDEgQ2l0eSBNYXAhXG4gICAgLy8gQWZ0ZXIgUm91bmQgNCAoaW5kZXggMyksIHVubG9jayBZZWFyIDIgQ2l0eSBNYXAhXG4gICAgaWYgKHRoaXMucm91bmRJbmRleCA9PT0gMSkge1xuICAgICAgdGhpcy5lbnRlckNpdHlNYXAoMSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnJvdW5kSW5kZXggPT09IDMpIHtcbiAgICAgIHRoaXMuZW50ZXJDaXR5TWFwKDIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVudGVyUmFua2luZ1JvdW5kKHRoaXMucm91bmRJbmRleCArIDEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJDaXR5TWFwKHllYXI6IDEgfCAyKTogdm9pZCB7XG4gICAgdGhpcy55ZWFyID0geWVhcjtcbiAgICB0aGlzLnNjcmVlbiA9ICdjaXR5bWFwJztcbiAgICB0aGlzLmFsbG9jYXRpb25zID0ge307XG4gICAgY29uc3QgYXZhaWxhYmxlID0gdGhpcy5nZXRBdmFpbGFibGVQcm9ncmFtcygpO1xuICAgIGZvciAoY29uc3QgcCBvZiBhdmFpbGFibGUpIHtcbiAgICAgIHRoaXMuYWxsb2NhdGlvbnNbcC5pZF0gPSAwO1xuICAgIH1cbiAgICB0aGlzLnNlbGVjdGVkUHJvZ3JhbUlkID0gYXZhaWxhYmxlWzBdLmlkO1xuXG4gICAgY29uc3QgZGlhbG9nID0geWVhciA9PT0gMSA/IENJVFlfQlVER0VUX0RJQUxPR19ZMSA6IENJVFlfQlVER0VUX0RJQUxPR19ZMjtcbiAgICBpZiAoIXRoaXMuc2VlbkRpYWxvZ3MuaGFzKGRpYWxvZy5pZCkpIHtcbiAgICAgIHRoaXMuc2VlbkRpYWxvZ3MuYWRkKGRpYWxvZy5pZCk7XG4gICAgICB0aGlzLmFjdGl2ZURpYWxvZyA9IGRpYWxvZztcbiAgICB9XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBhbGxvY2F0ZUJ1ZGdldChwcm9ncmFtSWQ6IHN0cmluZywgZGVsdGFNOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdjaXR5bWFwJykgcmV0dXJuO1xuICAgIGNvbnN0IHByb2dyYW0gPSB0aGlzLmdldEF2YWlsYWJsZVByb2dyYW1zKCkuZmluZCgocCkgPT4gcC5pZCA9PT0gcHJvZ3JhbUlkKTtcbiAgICBpZiAoIXByb2dyYW0pIHJldHVybjtcblxuICAgIGNvbnN0IGN1cnJlbnQgPSB0aGlzLmFsbG9jYXRpb25zW3Byb2dyYW1JZF0gfHwgMDtcbiAgICBjb25zdCByZW0gPSB0aGlzLmdldEJ1ZGdldFJlbWFpbmluZ00oKTtcbiAgICBsZXQgbmV4dCA9IGN1cnJlbnQgKyBkZWx0YU07XG4gICAgaWYgKGRlbHRhTSA+IDApIHtcbiAgICAgIG5leHQgPSBNYXRoLm1pbihjdXJyZW50ICsgcmVtLCBuZXh0KTtcbiAgICB9XG4gICAgbmV4dCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFRPVEFMX0JVREdFVF9NLCBuZXh0KSk7XG4gICAgaWYgKG5leHQgPT09IGN1cnJlbnQpIHJldHVybjtcblxuICAgIGNvbnN0IGJlZm9yZUxpdmVzID0gY29tcHV0ZUxpdmVzU2F2ZWQocHJvZ3JhbSwgY3VycmVudCk7XG4gICAgY29uc3QgYWZ0ZXJMaXZlcyA9IGNvbXB1dGVMaXZlc1NhdmVkKHByb2dyYW0sIG5leHQpO1xuICAgIGNvbnN0IGdhaW5lZExpdmVzID0gYWZ0ZXJMaXZlcyAtIGJlZm9yZUxpdmVzO1xuXG4gICAgdGhpcy5hbGxvY2F0aW9uc1twcm9ncmFtSWRdID0gbmV4dDtcbiAgICB0aGlzLnNlbGVjdGVkUHJvZ3JhbUlkID0gcHJvZ3JhbUlkO1xuICAgIHRoaXMuc291bmQucGxheShkZWx0YU0gPiAwID8gJ2J1ZGdldFVwJyA6ICdidWRnZXREb3duJywgMC45NSArIChuZXh0IC8gVE9UQUxfQlVER0VUX00pICogMC4yNSk7XG5cbiAgICB0aGlzLnJlbmRlcigpO1xuXG4gICAgaWYgKGdhaW5lZExpdmVzID4gMCkge1xuICAgICAgdGhpcy5zcGF3bk1hcFBvcHVwKHByb2dyYW0sIGArJHtnYWluZWRMaXZlcy50b0xvY2FsZVN0cmluZygpfSBsaXZlc2ApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25NYXBQb3B1cChwcm9ncmFtOiBDaXZpY1Byb2dyYW0sIHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IG1hcFN0YWdlID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcignLm1hcC1zdGFnZScpO1xuICAgIGlmICghbWFwU3RhZ2UpIHJldHVybjtcbiAgICBjb25zdCBwb3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBwb3AuY2xhc3NOYW1lID0gJ21hcC1mbG9hdC1wb3AnO1xuICAgIHBvcC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgcG9wLnN0eWxlLmxlZnQgPSBgJHtwcm9ncmFtLm1hcFh9JWA7XG4gICAgcG9wLnN0eWxlLnRvcCA9IGAke3Byb2dyYW0ubWFwWX0lYDtcbiAgICBtYXBTdGFnZS5hcHBlbmRDaGlsZChwb3ApO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHBvcC5yZW1vdmUoKSwgMTEwMCk7XG4gIH1cblxuICBwdWJsaWMgcHVibGlzaFllYXJSZXBvcnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAnY2l0eW1hcCcpIHJldHVybjtcbiAgICBjb25zdCBhdmFpbGFibGUgPSB0aGlzLmdldEF2YWlsYWJsZVByb2dyYW1zKCk7XG4gICAgY29uc3QgbGl2ZXNTYXZlZCA9IHRoaXMuZ2V0Q3VycmVudFllYXJMaXZlc1NhdmVkKCk7XG4gICAgY29uc3QgbWF4UG9zc2libGVMaXZlcyA9IGNvbXB1dGVPcHRpbWFsTGl2ZXMoYXZhaWxhYmxlLCBUT1RBTF9CVURHRVRfTSwgU1RFUF9NKTtcbiAgICBjb25zdCBlZmZpY2llbmN5UGN0ID0gbWF4UG9zc2libGVMaXZlcyA+IDAgPyBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKGxpdmVzU2F2ZWQgLyBtYXhQb3NzaWJsZUxpdmVzKSAqIDEwMCkpIDogMDtcbiAgICBjb25zdCBjYWxpYnJhdGlvblBjdCA9IHRoaXMuZ2V0QWNjdXJhY3lQY3QoKTtcblxuICAgIC8vIEZpbmQgdG9wIHByb2dyYW1cbiAgICBsZXQgdG9wUHJvZ3JhbSA9IGF2YWlsYWJsZVswXTtcbiAgICBsZXQgdG9wTGl2ZXMgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiBhdmFpbGFibGUpIHtcbiAgICAgIGNvbnN0IGwgPSBjb21wdXRlTGl2ZXNTYXZlZChwLCB0aGlzLmFsbG9jYXRpb25zW3AuaWRdIHx8IDApO1xuICAgICAgaWYgKGwgPiB0b3BMaXZlcykge1xuICAgICAgICB0b3BMaXZlcyA9IGw7XG4gICAgICAgIHRvcFByb2dyYW0gPSBwO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHNoYXJrU3BlbmQgPSB0aGlzLmFsbG9jYXRpb25zWydzaGFyay1idW95cyddIHx8IDA7XG4gICAgY29uc3QgdW5zcGVudCA9IHRoaXMuZ2V0QnVkZ2V0UmVtYWluaW5nTSgpO1xuXG4gICAgbGV0IGdyYWRlID0gJ0InO1xuICAgIGlmIChlZmZpY2llbmN5UGN0ID49IDkyICYmIGNhbGlicmF0aW9uUGN0ID49IDgwKSBncmFkZSA9ICdBKyc7XG4gICAgZWxzZSBpZiAoZWZmaWNpZW5jeVBjdCA+PSA4MikgZ3JhZGUgPSAnQSc7XG4gICAgZWxzZSBpZiAoZWZmaWNpZW5jeVBjdCA+PSA2OCkgZ3JhZGUgPSAnQisnO1xuICAgIGVsc2UgaWYgKGVmZmljaWVuY3lQY3QgPj0gNTIpIGdyYWRlID0gJ0InO1xuICAgIGVsc2UgZ3JhZGUgPSAnQyc7XG5cbiAgICBsZXQgaGVhZGxpbmUgPSBgSGFyYm9ydmlldyBTYXZlcyAke2xpdmVzU2F2ZWQudG9Mb2NhbGVTdHJpbmcoKX0gTGl2ZXMgV2l0aCBEYXRhLURyaXZlbiBQbGFuYDtcbiAgICBsZXQgc3ViaGVhZGxpbmUgPSBgQ2l2aWMgYW5hbHlzdHMgZm9jdXNlZCBmdW5kaW5nIG9uIHF1aWV0LCBoaWdoLXByb2JhYmlsaXR5IGhlYWx0aCByaXNrcy5gO1xuICAgIGlmIChlZmZpY2llbmN5UGN0ID49IDkwKSB7XG4gICAgICBoZWFkbGluZSA9IGBSZWNvcmQgSW1wYWN0OiAke2xpdmVzU2F2ZWQudG9Mb2NhbGVTdHJpbmcoKX0gTGl2ZXMgU2F2ZWQgaW4gWWVhciAke3RoaXMueWVhcn0hYDtcbiAgICAgIHN1YmhlYWRsaW5lID0gYEJ5IHJlc2lzdGluZyBoZWFkbGluZSBwYW5pYywgSGFyYm9ydmlldyBhY2hpZXZlZCAke2VmZmljaWVuY3lQY3R9JSBidWRnZXQgZWZmaWNpZW5jeS5gO1xuICAgIH0gZWxzZSBpZiAoc2hhcmtTcGVuZCA+PSAzMCkge1xuICAgICAgaGVhZGxpbmUgPSBgQmVhY2ggQnVveXMgTWFrZSBUViBOZXdzLCBCdXQgUXVpZXQgUmlza3MgU3RheSBVbmZ1bmRlZGA7XG4gICAgICBzdWJoZWFkbGluZSA9IGBTcGVuZGluZyAkJHtzaGFya1NwZW5kfU0gb24gc2hhcmsgc29uYXIgbGVmdCBmZXdlciBkb2xsYXJzIGZvciBoaWdoLWltcGFjdCBoZWFsdGggcHJvZ3JhbXMuYDtcbiAgICB9IGVsc2UgaWYgKHVuc3BlbnQgPj0gMzApIHtcbiAgICAgIGhlYWRsaW5lID0gYENpdHkgTGVhdmVzICQke3Vuc3BlbnR9TSBVbnNwZW50IFdoaWxlIFNhdmluZyAke2xpdmVzU2F2ZWQudG9Mb2NhbGVTdHJpbmcoKX0gTGl2ZXNgO1xuICAgICAgc3ViaGVhZGxpbmUgPSBgQWxsb2NhdGluZyB0aGUgZnVsbCAkMTAwTSBidWRnZXQgbmV4dCB5ZWFyIGNvdWxkIHByb3RlY3QgaHVuZHJlZHMgbW9yZSByZXNpZGVudHMuYDtcbiAgICB9XG5cbiAgICBjb25zdCBoaWdobGlnaHRzOiBzdHJpbmdbXSA9IFtcbiAgICAgIGBUb3AgaW5pdGlhdGl2ZTogJHt0b3BQcm9ncmFtLm5hbWV9IHNhdmVkICR7dG9wTGl2ZXMudG9Mb2NhbGVTdHJpbmcoKX0gZXN0aW1hdGVkIGxpdmVzLmAsXG4gICAgICBgQ2FsaWJyYXRpb24gQWNjdXJhY3kgYWNyb3NzIHJhbmtpbmcgcm91bmRzOiAke2NhbGlicmF0aW9uUGN0fSUuYCxcbiAgICBdO1xuICAgIGlmIChzaGFya1NwZW5kID09PSAwKSB7XG4gICAgICBoaWdobGlnaHRzLnB1c2goJ1plcm8gaGVhZGxpbmUgdHJhcDogWW91IGF2b2lkZWQgb3ZlcnNwZW5kaW5nIG9uIHVsdHJhLXJhcmUgc2hhcmsgYnVveXMhJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGhpZ2hsaWdodHMucHVzaChcbiAgICAgICAgYFNoYXJrIEJ1b3lzIHJlY2VpdmVkICQke3NoYXJrU3BlbmR9TSAoJHtjb21wdXRlTGl2ZXNTYXZlZChcbiAgICAgICAgICBDSVZJQ19QUk9HUkFNUy5maW5kKChwKSA9PiBwLmlkID09PSAnc2hhcmstYnVveXMnKSEsXG4gICAgICAgICAgc2hhcmtTcGVuZCxcbiAgICAgICAgKX0gbGl2ZXMgc2F2ZWRcdTIwMTRzaG93aW5nIGhvdyBsb3ctcHJvYmFiaWxpdHkgcmlza3MgaGF2ZSBsb3cgY29zdC1lZmZlY3RpdmVuZXNzKS5gLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLnRvdGFsTGl2ZXNTYXZlZCArPSBsaXZlc1NhdmVkO1xuICAgIHRoaXMubGFzdFllYXJSZXBvcnQgPSB7XG4gICAgICB5ZWFyOiB0aGlzLnllYXIsXG4gICAgICBoZWFkbGluZSxcbiAgICAgIHN1YmhlYWRsaW5lLFxuICAgICAgbGl2ZXNTYXZlZCxcbiAgICAgIG1heFBvc3NpYmxlTGl2ZXMsXG4gICAgICBidWRnZXRFZmZpY2llbmN5UGN0OiBlZmZpY2llbmN5UGN0LFxuICAgICAgY2FsaWJyYXRpb25BY2N1cmFjeVBjdDogY2FsaWJyYXRpb25QY3QsXG4gICAgICBncmFkZSxcbiAgICAgIGhpZ2hsaWdodHMsXG4gICAgICB0b3BQcm9ncmFtTmFtZTogdG9wUHJvZ3JhbS5uYW1lLFxuICAgICAgdG9wUHJvZ3JhbUxpdmVzOiB0b3BMaXZlcyxcbiAgICB9O1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncmVwb3J0JztcbiAgICB0aGlzLnNvdW5kLnBsYXkoJ21pbGVzdG9uZScpO1xuICAgIHRoaXMuYmcuYnVyc3Qod2luZG93LmlubmVyV2lkdGggKiAwLjM1LCB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjI4LCAyNik7XG4gICAgdGhpcy5iZy5idXJzdCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNjUsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuMjgsIDI2KTtcbiAgICB0aGlzLnBlcnNpc3RSZWNvcmRzKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzRGlhbG9nKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlRGlhbG9nID0gbnVsbDtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuc291bmQucGxheSgncGlja3VwJywgMS4xMik7XG4gICAgdGhpcy5yZW5kZXJNb2RhbCgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5yZW5kZXJUaXRsZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdyYW5raW5nJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3JldmVhbCcpIHtcbiAgICAgIHRoaXMucmVuZGVyUmFua2luZ09yUmV2ZWFsKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2NpdHltYXAnKSB7XG4gICAgICB0aGlzLnJlbmRlckNpdHlNYXAoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncmVwb3J0Jykge1xuICAgICAgdGhpcy5yZW5kZXJSZXBvcnQoKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJNb2RhbCgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuaHVkQmFyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuaHVkQmFyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBsZXQgcGhhc2VUZXh0ID0gYFllYXIgJHt0aGlzLnllYXJ9IFx1MjAyMiBSb3VuZCAke3RoaXMucm91bmRJbmRleCArIDF9LyR7UkFOS0lOR19ST1VORFMubGVuZ3RofWA7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnY2l0eW1hcCcpIHBoYXNlVGV4dCA9IGBZZWFyICR7dGhpcy55ZWFyfSBcdTIwMjIgQ2l0eSBNYXAgQnVkZ2V0YDtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdyZXBvcnQnKSBwaGFzZVRleHQgPSBgWWVhciAke3RoaXMueWVhcn0gXHUyMDIyIE1pbGVzdG9uZSBSZXBvcnRgO1xuXG4gICAgdGhpcy5odWRQaGFzZUVsLnRleHRDb250ZW50ID0gcGhhc2VUZXh0O1xuICAgIHRoaXMuaHVkU2NvcmVFbC50ZXh0Q29udGVudCA9IHRoaXMuY29tcHV0ZVRvdGFsU2NvcmUoKS50b0xvY2FsZVN0cmluZygpO1xuICAgIGNvbnN0IGxpdmVUb3RhbCA9XG4gICAgICB0aGlzLnRvdGFsTGl2ZXNTYXZlZCArICh0aGlzLnNjcmVlbiA9PT0gJ2NpdHltYXAnID8gdGhpcy5nZXRDdXJyZW50WWVhckxpdmVzU2F2ZWQoKSA6IDApO1xuICAgIHRoaXMuaHVkTGl2ZXNFbC50ZXh0Q29udGVudCA9IGxpdmVUb3RhbC50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY29yZEh0bWwgPVxuICAgICAgdGhpcy5yZWNvcmRzLmJlc3RTY29yZSA+IDBcbiAgICAgICAgPyBgPGRpdiBjbGFzcz1cInJlY29yZC1saW5lXCI+UGVyc29uYWwgQmVzdDogJHt0aGlzLnJlY29yZHMuYmVzdFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9IHB0cyBcdTIwMjIgJHt0aGlzLnJlY29yZHMuYmVzdExpdmVzU2F2ZWQudG9Mb2NhbGVTdHJpbmcoKX0gbGl2ZXMgc2F2ZWQ8L2Rpdj5gXG4gICAgICAgIDogYDxkaXYgY2xhc3M9XCJyZWNvcmQtbGluZVwiPkludGVyYWN0aXZlIEtcdTIwMTMxMiBSaXNrIExpdGVyYWN5ICYgQ2l2aWMgQnVkZ2V0IFNpbXVsYXRpb248L2Rpdj5gO1xuXG4gICAgdGhpcy5zdGFnZUVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwidGl0bGUtd3JhcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXllYnJvdy1iYWRnZVwiPlJpc2stTGl0ZXJhY3kgQ29tcGFzczwvZGl2PlxuICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+Q2FsaWJyYXRlIHRoZSBPZGRzPC9oMT5cbiAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJcIj5cbiAgICAgICAgICBEcmFtYXRpYyBoZWFkbGluZXMgbWFrZSByYXJlIGRhbmdlcnMgZmVlbCB0ZXJyaWZ5aW5nIHdoaWxlIHF1aWV0LCBldmVyeWRheSByaXNrcyBmYWRlIGludG8gdGhlIGJhY2tncm91bmQuXG4gICAgICAgICAgUmFuayByZWFsLXdvcmxkIGhhemFyZHMsIHJldmVhbCB2ZXJpZmllZCBkYXRhIGJhcnMsIGFuZCBpbnZlc3QgeW91ciBjaXR5J3Mgc2FmZXR5IGJ1ZGdldCB0byBzYXZlIHRoZSBtb3N0IGxpdmVzLlxuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zaG93Y2FzZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaG93Y2FzZS1jaGlwXCI+XG4gICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ljb25fc2hhcmsucG5nXCIgYWx0PVwiU2hhcmsgQXR0YWNrc1wiIC8+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNoaXAtbmFtZVwiPlNoYXJrIEF0dGFja3M8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC10YWdcIj5IaWdoIEhlYWRsaW5lIEZlYXI8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvd2Nhc2UtY2hpcFwiPlxuICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9pY29uX21vc3F1aXRvLnBuZ1wiIGFsdD1cIk1vc3F1aXRvIElsbG5lc3NcIiAvPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaGlwLW5hbWVcIj5Nb3NxdWl0byBJbGxuZXNzPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNoaXAtdGFnIHF1aWV0XCI+SGlnaCBBbm51YWwgSW1wYWN0PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNob3djYXNlLWNoaXBcIj5cbiAgICAgICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvaWNvbl9oZWFydC5wbmdcIiBhbHQ9XCJIZWFydCBIZWFsdGhcIiAvPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaGlwLW5hbWVcIj5IZWFydCBIZWFsdGg8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC10YWcgcXVpZXRcIj5Ub3AgR2xvYmFsIFByaW9yaXR5PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXN0YXJ0XCIgY2xhc3M9XCJwcmltYXJ5LWJ0blwiIHR5cGU9XCJidXR0b25cIj5TdGFydCBQcmFjdGljZSBSb3VuZCBcdTIxOTI8L2J1dHRvbj5cbiAgICAgICAgJHtyZWNvcmRIdG1sfVxuICAgICAgPC9zZWN0aW9uPlxuICAgIGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJhbmtpbmdPclJldmVhbCgpOiB2b2lkIHtcbiAgICBjb25zdCByb3VuZCA9IFJBTktJTkdfUk9VTkRTW3RoaXMucm91bmRJbmRleF07XG4gICAgY29uc3QgaXNSZXZlYWwgPSB0aGlzLnNjcmVlbiA9PT0gJ3JldmVhbCc7XG4gICAgY29uc3QgdHJ1ZVNvcnRlZCA9IFsuLi5yb3VuZC5pdGVtc10uc29ydCgoYSwgYikgPT4gYi5hbm51YWxEZWF0aHMgLSBhLmFubnVhbERlYXRocyk7XG4gICAgY29uc3QgbWF4RGVhdGhzID0gTWF0aC5tYXgoLi4ucm91bmQuaXRlbXMubWFwKChyKSA9PiByLmFubnVhbERlYXRocyksIDEpO1xuXG4gICAgLy8gTG9nLWJsZW5kZWQgdmlzdWFsIGJhciB3aWR0aCBzbyBib3RoIDEwL3lyIGFuZCA3MDAsMDAwL3lyIHJlbWFpbiB2aXN1YWxseSBzdGFydGxpbmcgYW5kIHJlYWRhYmxlXG4gICAgY29uc3QgY29tcHV0ZUJhclBjdCA9IChkZWF0aHM6IG51bWJlcik6IG51bWJlciA9PiB7XG4gICAgICBpZiAoZGVhdGhzIDw9IDApIHJldHVybiAyO1xuICAgICAgY29uc3QgcmF0aW8gPSBkZWF0aHMgLyBtYXhEZWF0aHM7XG4gICAgICAvLyBCbGVuZCBsaW5lYXIgKyBzdWJ0bGUgcm9vdCBzbyBodWdlIGRpc3Bhcml0aWVzIGxvb2sgZ2VudWluZWx5IHNob2NraW5nIVxuICAgICAgcmV0dXJuIE1hdGgubWF4KDMsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChNYXRoLnBvdyhyYXRpbywgMC4zNSkgKiAxMDApKSk7XG4gICAgfTtcblxuICAgIGNvbnN0IGFjdGlvbkhpbnQgPSB0aGlzLmlzQ29hcnNlUG9pbnRlclxuICAgICAgPyAnVGFwIFx1MjVCMiBvciBcdTI1QkMgb24gYSBjYXJkIHRvIHJlb3JkZXInXG4gICAgICA6ICdEcmFnIGNhcmRzIChvciBjbGljayBcdTI1QjIgLyBcdTI1QkMpIHRvIHJhbmsgZnJvbSBISUdIRVNUICgjMSkgdG8gTE9XRVNUJztcblxuICAgIGxldCB0dXRvcmlhbEh0bWwgPSAnJztcbiAgICBpZiAocm91bmQuaXNUdXRvcmlhbCAmJiAhaXNSZXZlYWwpIHtcbiAgICAgIGNvbnN0IHN0ZXBMYWJlbCA9IHRoaXMudHV0b3JpYWxTdGVwID09PSAwID8gJ1BSQUNUSUNFIFx1MjAyMiBTVEVQIDEnIDogJ1BSQUNUSUNFIFx1MjAyMiBTVEVQIDInO1xuICAgICAgY29uc3Qgc3RlcE1zZyA9XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID09PSAwXG4gICAgICAgICAgPyBgPHN0cm9uZz5Qcm9iYWJpbGl0eTwvc3Ryb25nPiA9IGhvdyBsaWtlbHkgYW4gZXZlbnQgaXMgcGVyIHllYXIuIFB1dCB0aGUgQklHR0VTVCBhbm51YWwgcmlzayBhdCAjMSAoJHthY3Rpb25IaW50fSkuYFxuICAgICAgICAgIDogYEdyZWF0IHJlb3JkZXIhIE5vdyBjbGljayA8c3Ryb25nPlJldmVhbCBEYXRhPC9zdHJvbmc+IHRvIGNvbXBhcmUgTWVkaWEgRmVhciB2cy4gUmVhbCBBbm51YWwgSW1wYWN0LmA7XG4gICAgICB0dXRvcmlhbEh0bWwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1iYW5uZXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInR1dG9yaWFsLXN0ZXAtcGlsbFwiPiR7c3RlcExhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj4ke3N0ZXBNc2d9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgY29uc3QgY2FyZHNIdG1sID0gdGhpcy5jdXJyZW50T3JkZXJcbiAgICAgIC5tYXAoKGl0ZW0sIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCB0cnVlUmFuayA9IHRydWVTb3J0ZWQuZmluZEluZGV4KCh0KSA9PiB0LmlkID09PSBpdGVtLmlkKSArIDE7XG4gICAgICAgIGNvbnN0IG1hdGNoZWQgPSB0cnVlUmFuayA9PT0gaWR4ICsgMTtcbiAgICAgICAgY29uc3QgcmFua0xhYmVsID0gaWR4ID09PSAwID8gJ0hpZ2hlc3QnIDogaWR4ID09PSB0aGlzLmN1cnJlbnRPcmRlci5sZW5ndGggLSAxID8gJ0xvd2VzdCcgOiAnTWlkZGxlJztcbiAgICAgICAgY29uc3QgcmFua0NsYXNzID0gaWR4ID09PSAwID8gJ2hpZ2gnIDogaWR4ID09PSB0aGlzLmN1cnJlbnRPcmRlci5sZW5ndGggLSAxID8gJ2xvdycgOiAnJztcblxuICAgICAgICBjb25zdCBjYXJkU3RhdGVDbGFzcyA9IGlzUmV2ZWFsXG4gICAgICAgICAgPyBtYXRjaGVkXG4gICAgICAgICAgICA/ICdyZXZlYWxlZC1tYXRjaCdcbiAgICAgICAgICAgIDogJ3JldmVhbGVkLW1pc3MnXG4gICAgICAgICAgOiAnZHJhZ2dhYmxlJztcblxuICAgICAgICBjb25zdCBjb250cm9sc0h0bWwgPSBpc1JldmVhbFxuICAgICAgICAgID8gYDxzcGFuIGNsYXNzPVwibWF0Y2gtYmFkZ2UgJHttYXRjaGVkID8gJ2dvb2QnIDogJ2luZm8nfVwiPiR7XG4gICAgICAgICAgICAgIG1hdGNoZWQgPyBgXHUyNzEzIEV4YWN0ICMke3RydWVSYW5rfWAgOiBgQWN0dWFsICMke3RydWVSYW5rfWBcbiAgICAgICAgICAgIH08L3NwYW4+YFxuICAgICAgICAgIDogYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlb3JkZXItY29udHJvbHNcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1vdmUtYnRuXCIgZGF0YS1tb3ZlLXVwPVwiJHtpZHh9XCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJNb3ZlICR7aXRlbS5uYW1lfSB1cFwiICR7XG4gICAgICAgICAgICAgICAgaWR4ID09PSAwID8gJ2Rpc2FibGVkJyA6ICcnXG4gICAgICAgICAgICAgIH0+XHUyNUIyPC9idXR0b24+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJtb3ZlLWJ0blwiIGRhdGEtbW92ZS1kb3duPVwiJHtpZHh9XCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJNb3ZlICR7aXRlbS5uYW1lfSBkb3duXCIgJHtcbiAgICAgICAgICAgICAgICBpZHggPT09IHRoaXMuY3VycmVudE9yZGVyLmxlbmd0aCAtIDEgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICAgICAgfT5cdTI1QkM8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkcmFnLWdyaXBcIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cdTIyRUVcdTIyRUU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICBgO1xuXG4gICAgICAgIGNvbnN0IHJldmVhbEJhcnNIdG1sID0gaXNSZXZlYWxcbiAgICAgICAgICA/IGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYXJzLXBhbmVsXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYXItcm93XCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYXItbGFiZWxcIj5NZWRpYSBGZWFyPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYXItdHJhY2tcIj48ZGl2IGNsYXNzPVwiYmFyLWZpbGwgZmVhclwiIHN0eWxlPVwid2lkdGg6JHtpdGVtLm1lZGlhRmVhcn0lXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYXItdmFsXCI+JHtpdGVtLm1lZGlhRmVhcn0vMTAwPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJhci1yb3dcIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJhci1sYWJlbFwiPkFjdHVhbCBJbXBhY3Q8L3NwYW4+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJhci10cmFja1wiPjxkaXYgY2xhc3M9XCJiYXItZmlsbCBhY3R1YWxcIiBzdHlsZT1cIndpZHRoOiR7Y29tcHV0ZUJhclBjdChpdGVtLmFubnVhbERlYXRocyl9JVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFyLXZhbFwiPiR7aXRlbS5hbm51YWxMYWJlbH08L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmV2ZWFsLWZhY3RcIj48c3Ryb25nPldoeT88L3N0cm9uZz4gJHtpdGVtLmZhY3ROb3RlfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYFxuICAgICAgICAgIDogJyc7XG5cbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8YXJ0aWNsZSBjbGFzcz1cInJpc2stY2FyZCAke2NhcmRTdGF0ZUNsYXNzfVwiIGRhdGEtaW5kZXg9XCIke2lkeH1cIiBkcmFnZ2FibGU9XCIkeyFpc1JldmVhbH1cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyaXNrLWNhcmQtdG9wXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyYW5rLWJhZGdlICR7cmFua0NsYXNzfVwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicmFuay1udW1cIj4jJHtpZHggKyAxfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInJhbmstdGFnXCI+JHtyYW5rTGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGltZyBjbGFzcz1cInJpc2staWNvblwiIHNyYz1cIiR7aXRlbS5pY29ufVwiIGFsdD1cIiR7aXRlbS5uYW1lfVwiIC8+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyaXNrLWluZm9cIj5cbiAgICAgICAgICAgICAgICA8aDMgY2xhc3M9XCJyaXNrLW5hbWVcIj4ke2l0ZW0ubmFtZX08L2gzPlxuICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwicmlzay1jbHVlXCI+JHtcbiAgICAgICAgICAgICAgICAgIGlzUmV2ZWFsID8gaXRlbS5vZGRzU3VtbWFyeSA6IGBIZWFkbGluZSBGZWFyIEluZGV4OiAke2l0ZW0ubWVkaWFGZWFyfS8xMDAgXHUyMDE0IFJhbmsgYnkgcmVhbCBhbm51YWwgcmlzayFgXG4gICAgICAgICAgICAgICAgfTwvcD5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICR7Y29udHJvbHNIdG1sfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAke3JldmVhbEJhcnNIdG1sfVxuICAgICAgICAgIDwvYXJ0aWNsZT5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBuZXh0TGFiZWwgPVxuICAgICAgdGhpcy5yb3VuZEluZGV4ID09PSAxXG4gICAgICAgID8gJ1VubG9jayBIYXJib3J2aWV3IENpdHkgTWFwIFx1MjE5MidcbiAgICAgICAgOiB0aGlzLnJvdW5kSW5kZXggPT09IDNcbiAgICAgICAgICA/ICdPcGVuIFllYXIgMiBDaXR5IEJ1ZGdldCBcdTIxOTInXG4gICAgICAgICAgOiAnTmV4dCBSb3VuZCBcdTIxOTInO1xuXG4gICAgY29uc3QgZm9vdGVyU3VtbWFyeSA9IGlzUmV2ZWFsXG4gICAgICA/IGA8c3Ryb25nPkNhbGlicmF0aW9uIFJlc3VsdDo8L3N0cm9uZz4gKyR7dGhpcy5sYXN0Um91bmRQb2ludHN9IHB0cyAoJHt0aGlzLmxhc3RSb3VuZEV4YWN0fS8ke3JvdW5kLml0ZW1zLmxlbmd0aH0gZXhhY3QgcmFuayBtYXRjaGVzKS4gTm90aWNlIGhvdyBkcmFtYXRpYyBoZWFkbGluZXMgZmxpcCBvdXIgaW5zdGluY3RzIWBcbiAgICAgIDogYFRvcCBjYXJkICgjMSkgPSA8c3Ryb25nPk1vc3QgcGVvcGxlIGFmZmVjdGVkIHBlciB5ZWFyPC9zdHJvbmc+LiBCb3R0b20gY2FyZCA9IDxzdHJvbmc+UmFyZXN0PC9zdHJvbmc+LmA7XG5cbiAgICB0aGlzLnN0YWdlRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPHNlY3Rpb24gY2xhc3M9XCJyb3VuZC1jb250YWluZXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJvdW5kLWhlYWRlclwiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJyb3VuZC10aXRsZVwiPiR7cm91bmQudGl0bGV9PC9oMj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwicm91bmQtc3ViXCI+JHtyb3VuZC5zdWJ0aXRsZX08L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtcGlsbFwiPlllYXIgJHtyb3VuZC55ZWFyfSBcdTIwMjIgUm91bmQgJHtyb3VuZC5yb3VuZE51bWJlcn0vJHtSQU5LSU5HX1JPVU5EUy5sZW5ndGh9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgJHt0dXRvcmlhbEh0bWx9XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkcy1saXN0XCIgaWQ9XCJjYXJkcy1saXN0XCI+XG4gICAgICAgICAgJHtjYXJkc0h0bWx9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicm91bmQtZm9vdGVyXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJvdW5kLXN1bW1hcnktdGV4dFwiPiR7Zm9vdGVyU3VtbWFyeX08L2Rpdj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgaXNSZXZlYWxcbiAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBpZD1cImJ0bi1uZXh0LXJvdW5kXCIgY2xhc3M9XCJwcmltYXJ5LWJ0biBzYWdlXCIgdHlwZT1cImJ1dHRvblwiPiR7bmV4dExhYmVsfTwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiBgPGJ1dHRvbiBpZD1cImJ0bi1yZXZlYWxcIiBjbGFzcz1cInByaW1hcnktYnRuIGNvcmFsXCIgdHlwZT1cImJ1dHRvblwiPlJldmVhbCBEYXRhPC9idXR0b24+YFxuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L3NlY3Rpb24+XG4gICAgYDtcblxuICAgIC8vIEJpbmQgYnV0dG9uICYgZHJhZyBoYW5kbGVyc1xuICAgIGlmICghaXNSZXZlYWwpIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV2ZWFsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5yZXZlYWxDdXJyZW50Um91bmQoKSk7XG4gICAgICB0aGlzLnN0YWdlRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLW1vdmUtdXBdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBjb25zdCBpID0gTnVtYmVyKGJ0bi5kYXRhc2V0Lm1vdmVVcCk7XG4gICAgICAgICAgdGhpcy5tb3ZlQ2FyZChpLCBpIC0gMSk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnN0YWdlRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLW1vdmUtZG93bl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGkgPSBOdW1iZXIoYnRuLmRhdGFzZXQubW92ZURvd24pO1xuICAgICAgICAgIHRoaXMubW92ZUNhcmQoaSwgaSArIDEpO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnN0YWdlRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5yaXNrLWNhcmQuZHJhZ2dhYmxlJykuZm9yRWFjaCgoY2FyZCkgPT4ge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoY2FyZC5kYXRhc2V0LmluZGV4KTtcbiAgICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdkcmFnc3RhcnQnLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5kcmFnSW5kZXggPSBpZHg7XG4gICAgICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCdkcmFnZ2luZycpO1xuICAgICAgICAgIHRoaXMuc291bmQucGxheSgncGlja3VwJywgMS4wKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgICAgICBjYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWdnaW5nJyk7XG4gICAgICAgICAgdGhpcy5kcmFnSW5kZXggPSBudWxsO1xuICAgICAgICB9KTtcbiAgICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdkcmFnb3ZlcicsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnZHJhZy1vdmVyJyk7XG4gICAgICAgIH0pO1xuICAgICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdsZWF2ZScsICgpID0+IHtcbiAgICAgICAgICBjYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWctb3ZlcicpO1xuICAgICAgICB9KTtcbiAgICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdkcm9wJywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgY2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLW92ZXInKTtcbiAgICAgICAgICBpZiAodGhpcy5kcmFnSW5kZXggIT09IG51bGwgJiYgdGhpcy5kcmFnSW5kZXggIT09IGlkeCkge1xuICAgICAgICAgICAgdGhpcy5tb3ZlQ2FyZCh0aGlzLmRyYWdJbmRleCwgaWR4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1yb3VuZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWR2YW5jZUZyb21SZXZlYWwoKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDaXR5TWFwKCk6IHZvaWQge1xuICAgIGNvbnN0IHByb2dyYW1zID0gdGhpcy5nZXRBdmFpbGFibGVQcm9ncmFtcygpO1xuICAgIGNvbnN0IHJlbU0gPSB0aGlzLmdldEJ1ZGdldFJlbWFpbmluZ00oKTtcbiAgICBjb25zdCBzcGVudE0gPSB0aGlzLmdldEJ1ZGdldFNwZW50TSgpO1xuICAgIGNvbnN0IGxpdmVzTm93ID0gdGhpcy5nZXRDdXJyZW50WWVhckxpdmVzU2F2ZWQoKTtcbiAgICBjb25zdCBtYXhPcHRMaXZlcyA9IGNvbXB1dGVPcHRpbWFsTGl2ZXMocHJvZ3JhbXMsIFRPVEFMX0JVREdFVF9NLCBTVEVQX00pO1xuICAgIGNvbnN0IGVmZlBjdCA9IG1heE9wdExpdmVzID4gMCA/IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgobGl2ZXNOb3cgLyBtYXhPcHRMaXZlcykgKiAxMDApKSA6IDA7XG5cbiAgICBjb25zdCBwaW5zSHRtbCA9IHByb2dyYW1zXG4gICAgICAubWFwKChwKSA9PiB7XG4gICAgICAgIGNvbnN0IGZ1bmRlZCA9IHRoaXMuYWxsb2NhdGlvbnNbcC5pZF0gfHwgMDtcbiAgICAgICAgY29uc3Qgc2F2ZWQgPSBjb21wdXRlTGl2ZXNTYXZlZChwLCBmdW5kZWQpO1xuICAgICAgICBjb25zdCBzdGF0ZUNscyA9IGZ1bmRlZCA+PSAzMCA/ICdmdW5kZWQtaGlnaCcgOiBmdW5kZWQgPj0gMTAgPyAnZnVuZGVkLW1pZCcgOiAnJztcbiAgICAgICAgY29uc3Qgc2VsZWN0ZWRDbHMgPSBwLmlkID09PSB0aGlzLnNlbGVjdGVkUHJvZ3JhbUlkID8gJ3NlbGVjdGVkJyA6ICcnO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIGNsYXNzPVwibWFwLXBpbiAke3N0YXRlQ2xzfSAke3NlbGVjdGVkQ2xzfVwiXG4gICAgICAgICAgICBkYXRhLXBpbi1pZD1cIiR7cC5pZH1cIlxuICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICBzdHlsZT1cImxlZnQ6JHtwLm1hcFh9JTsgdG9wOiR7cC5tYXBZfSU7XCJcbiAgICAgICAgICAgIGFyaWEtbGFiZWw9XCIke3AubmFtZX0sICQke2Z1bmRlZH1NIGludmVzdGVkLCAke3NhdmVkfSBsaXZlcyBzYXZlZFwiXG4gICAgICAgICAgPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaW4tcmluZ1wiPlxuICAgICAgICAgICAgICA8aW1nIHNyYz1cIiR7cC5pY29ufVwiIGFsdD1cIlwiIC8+XG4gICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBpbi10YWcgJHtmdW5kZWQgPj0gMjAgPyAnc2FmZScgOiAnJ31cIj4kJHtmdW5kZWR9TSR7c2F2ZWQgPiAwID8gYCBcdTIwMjIgKyR7c2F2ZWR9YCA6ICcnfTwvc3Bhbj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBtYXhQcm9ncmFtTGl2ZXMgPSBNYXRoLm1heChcbiAgICAgIC4uLnByb2dyYW1zLm1hcCgocCkgPT4gY29tcHV0ZUxpdmVzU2F2ZWQocCwgNDApKSxcbiAgICAgIDEsXG4gICAgKTtcblxuICAgIGNvbnN0IHByb2dyYW1zSHRtbCA9IHByb2dyYW1zXG4gICAgICAubWFwKChwKSA9PiB7XG4gICAgICAgIGNvbnN0IGZ1bmRlZCA9IHRoaXMuYWxsb2NhdGlvbnNbcC5pZF0gfHwgMDtcbiAgICAgICAgY29uc3Qgc2F2ZWQgPSBjb21wdXRlTGl2ZXNTYXZlZChwLCBmdW5kZWQpO1xuICAgICAgICBjb25zdCBuZXh0R2FpbiA9IGNvbXB1dGVNYXJnaW5hbExpdmVzKHAsIGZ1bmRlZCwgU1RFUF9NKTtcbiAgICAgICAgY29uc3QgYmFyUGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChzYXZlZCAvIG1heFByb2dyYW1MaXZlcykgKiAxMDApKTtcbiAgICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHAuaWQgPT09IHRoaXMuc2VsZWN0ZWRQcm9ncmFtSWQ7XG4gICAgICAgIGNvbnN0IGJ1enpMYWJlbCA9IHAubWVkaWFCdXp6ID09PSAnSGlnaCcgPyAnSGVhZGxpbmUgRmF2b3JpdGUnIDogcC5tZWRpYUJ1enogPT09ICdNZWRpdW0nID8gJ01vZGVyYXRlIE5ld3MnIDogJ1F1aWV0IFJpc2snO1xuXG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInByb2dyYW0tY2FyZCAke2lzU2VsZWN0ZWQgPyAnc2VsZWN0ZWQnIDogJyd9XCIgZGF0YS1wcm9nLWNhcmQ9XCIke3AuaWR9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicHJvZ3JhbS1oZWFkXCI+XG4gICAgICAgICAgICAgIDxpbWcgc3JjPVwiJHtwLmljb259XCIgYWx0PVwiJHtwLm5hbWV9XCIgLz5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInByb2dyYW0tdGl0bGUtd3JhcFwiPlxuICAgICAgICAgICAgICAgIDxoNCBjbGFzcz1cInByb2dyYW0tbmFtZVwiPiR7cC5uYW1lfTwvaDQ+XG4gICAgICAgICAgICAgICAgPHAgY2xhc3M9XCJwcm9ncmFtLWRpc3RyaWN0XCI+JHtwLmRpc3RyaWN0fTwvcD5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnV6ei10YWcgJHtwLm1lZGlhQnV6eiA9PT0gJ0hpZ2gnID8gJ2hpZ2gnIDogJyd9XCI+JHtidXp6TGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cInByb2dyYW0tZGVzY1wiPiR7cC5kZXNjcmlwdGlvbn08L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1iYXItdHJhY2tcIj48ZGl2IGNsYXNzPVwibWluaS1iYXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtiYXJQY3R9JVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInByb2dyYW0tY29udHJvbHNcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImFsbG9jLXN0ZXBwZXJcIj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3RlcC1idG4gbWludXNcIiBkYXRhLWFsbG9jLWlkPVwiJHtwLmlkfVwiIGRhdGEtZGVsdGE9XCItMTBcIiB0eXBlPVwiYnV0dG9uXCIgJHtcbiAgICAgICAgICAgICAgICAgIGZ1bmRlZCA8IFNURVBfTSA/ICdkaXNhYmxlZCcgOiAnJ1xuICAgICAgICAgICAgICAgIH0+XHUyMjEyJDEwTTwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYWxsb2MtYW1vdW50XCI+JCR7ZnVuZGVkfU08L3NwYW4+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN0ZXAtYnRuIHBsdXNcIiBkYXRhLWFsbG9jLWlkPVwiJHtwLmlkfVwiIGRhdGEtZGVsdGE9XCIxMFwiIHR5cGU9XCJidXR0b25cIiAke1xuICAgICAgICAgICAgICAgICAgcmVtTSA8IFNURVBfTSA/ICdkaXNhYmxlZCcgOiAnJ1xuICAgICAgICAgICAgICAgIH0+KyQxME08L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm9ncmFtLWltcGFjdFwiPlxuICAgICAgICAgICAgICAgIDxzdHJvbmc+JHtzYXZlZC50b0xvY2FsZVN0cmluZygpfSBsaXZlczwvc3Ryb25nPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicHJvZ3JhbS1tYXJnaW5hbFwiPk5leHQgJDEwTTogKyR7bmV4dEdhaW4udG9Mb2NhbGVTdHJpbmcoKX08L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5zdGFnZUVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwiY2l0eS1sYXlvdXRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1hcC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1hcC1oZWFkZXJcIj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1hcC10aXRsZVwiPkhhcmJvcnZpZXcgQ2l0eSBcdTIwMTQgWWVhciAke3RoaXMueWVhcn0gU2FmZXR5IE1hcDwvaDI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1waWxsXCI+VGFwIGFueSBkaXN0cmljdCBwaW4gdG8gaW5zcGVjdDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWFwLXN0YWdlXCI+XG4gICAgICAgICAgICA8aW1nIGNsYXNzPVwiY2l0eS1iZ1wiIHNyYz1cImFzc2V0cy9iYWNrZ3JvdW5kcy9jaXR5X21hcC5wbmdcIiBhbHQ9XCJIYXJib3J2aWV3IGNvYXN0YWwgY2l0eSBtYXBcIiAvPlxuICAgICAgICAgICAgJHtwaW5zSHRtbH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWFwLWxlZ2VuZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1kb3RzXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibGVnZW5kLWl0ZW1cIj48c3BhbiBjbGFzcz1cImRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDp2YXIoLS1jb3JhbClcIj48L3NwYW4+IFVuZnVuZGVkPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImxlZ2VuZC1pdGVtXCI+PHNwYW4gY2xhc3M9XCJkb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6dmFyKC0tYW1iZXIpXCI+PC9zcGFuPiBTdGFydGVyICgkMTBcdTIwMTMyME0pPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImxlZ2VuZC1pdGVtXCI+PHNwYW4gY2xhc3M9XCJkb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6dmFyKC0tc2FnZSlcIj48L3NwYW4+IFByb3RlY3RlZCAoJDMwTSspPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8c3Bhbj5Hb2FsOiBTYXZlIHRoZSBtb3N0IHJlYWwgbGl2ZXMgcGVyIGRvbGxhcjwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXB1Ymxpc2gtcmVwb3J0XCIgY2xhc3M9XCJwcmltYXJ5LWJ0biBzYWdlXCIgdHlwZT1cImJ1dHRvblwiIHN0eWxlPVwid2lkdGg6MTAwJVwiICR7XG4gICAgICAgICAgICBzcGVudE0gPT09IDAgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICB9PlxuICAgICAgICAgICAgJHtyZW1NID09PSAwID8gYFB1Ymxpc2ggWWVhciAke3RoaXMueWVhcn0gUmVwb3J0IFx1MjE5MmAgOiBgUHVibGlzaCBZZWFyICR7dGhpcy55ZWFyfSBSZXBvcnQgKCQke3JlbU19TSB1bnNwZW50KWB9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxhc2lkZSBjbGFzcz1cImJ1ZGdldC1wYW5lbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJidWRnZXQtbWV0ZXItYm94XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnVkZ2V0LXRvcC1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJidWRnZXQtYmlnXCI+QnVkZ2V0IExlZnQ6ICQke3JlbU19TTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJidWRnZXQtbGl2ZXNcIj4rJHtsaXZlc05vdy50b0xvY2FsZVN0cmluZygpfSBMaXZlczwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJhci1yb3dcIiBzdHlsZT1cImdyaWQtdGVtcGxhdGUtY29sdW1uczogMTA4cHggMWZyIDU0cHg7XCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFyLWxhYmVsXCI+SW1wYWN0IFNjb3JlPC9zcGFuPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFyLXRyYWNrXCI+PGRpdiBjbGFzcz1cImJhci1maWxsIGFjdHVhbFwiIHN0eWxlPVwid2lkdGg6JHtlZmZQY3R9JVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJhci12YWxcIj4ke2VmZlBjdH0lPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicHJvZ3JhbS1saXN0XCI+XG4gICAgICAgICAgICAke3Byb2dyYW1zSHRtbH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9hc2lkZT5cbiAgICAgIDwvc2VjdGlvbj5cbiAgICBgO1xuXG4gICAgdGhpcy5zdGFnZUVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1waW4taWRdJykuZm9yRWFjaCgocGluKSA9PiB7XG4gICAgICBwaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkID0gcGluLmRhdGFzZXQucGluSWQhO1xuICAgICAgICB0aGlzLnNlbGVjdGVkUHJvZ3JhbUlkID0gaWQ7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgncGlja3VwJywgMS4xKTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zdGFnZUVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1hbGxvYy1pZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5hbGxvY0lkITtcbiAgICAgICAgY29uc3QgZGVsdGEgPSBOdW1iZXIoYnRuLmRhdGFzZXQuZGVsdGEpO1xuICAgICAgICB0aGlzLmFsbG9jYXRlQnVkZ2V0KGlkLCBkZWx0YSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcHVibGlzaC1yZXBvcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnB1Ymxpc2hZZWFyUmVwb3J0KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSZXBvcnQoKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMubGFzdFllYXJSZXBvcnQ7XG4gICAgaWYgKCFyKSByZXR1cm47XG5cbiAgICAvLyBDb21wYXJlIHBsYXllcidzIGxpdmVzIHNhdmVkIGFnYWluc3QgYSBcIkhlYWRsaW5lLURyaXZlblwiIGJ1ZGdldCAoc3BlbmRpbmcgJDYwTSBvbiBTaGFya3MgKyAkNDBNIG9uIFN0cmVldHMpXG4gICAgY29uc3Qgc2hhcmtQcm9nID0gQ0lWSUNfUFJPR1JBTVMuZmluZCgocCkgPT4gcC5pZCA9PT0gJ3NoYXJrLWJ1b3lzJykhO1xuICAgIGNvbnN0IHN0cmVldFByb2cgPSBDSVZJQ19QUk9HUkFNUy5maW5kKChwKSA9PiBwLmlkID09PSAnc2FmZS1zdHJlZXRzJykhO1xuICAgIGNvbnN0IGhlYWRsaW5lTGl2ZXMgPSBjb21wdXRlTGl2ZXNTYXZlZChzaGFya1Byb2csIDYwKSArIGNvbXB1dGVMaXZlc1NhdmVkKHN0cmVldFByb2csIDQwKTtcbiAgICBjb25zdCBtYXhTY2FsZSA9IE1hdGgubWF4KHIubWF4UG9zc2libGVMaXZlcywgci5saXZlc1NhdmVkLCBoZWFkbGluZUxpdmVzLCAxKTtcblxuICAgIGNvbnN0IHBsYXllclBjdCA9IE1hdGgucm91bmQoKHIubGl2ZXNTYXZlZCAvIG1heFNjYWxlKSAqIDEwMCk7XG4gICAgY29uc3QgaGVhZGxpbmVQY3QgPSBNYXRoLnJvdW5kKChoZWFkbGluZUxpdmVzIC8gbWF4U2NhbGUpICogMTAwKTtcblxuICAgIGNvbnN0IGN0YUh0bWwgPVxuICAgICAgci55ZWFyID09PSAxXG4gICAgICAgID8gYDxidXR0b24gaWQ9XCJidG4tbmV4dC15ZWFyXCIgY2xhc3M9XCJwcmltYXJ5LWJ0blwiIHR5cGU9XCJidXR0b25cIj5Db250aW51ZSB0byBZZWFyIDIgXHUyMTkyPC9idXR0b24+YFxuICAgICAgICA6IGA8YnV0dG9uIGlkPVwiYnRuLXJlcGxheVwiIGNsYXNzPVwicHJpbWFyeS1idG5cIiB0eXBlPVwiYnV0dG9uXCI+UGxheSBBZ2FpbiAoTmV3IFNpbXVsYXRpb24pPC9idXR0b24+YDtcblxuICAgIHRoaXMuc3RhZ2VFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8YXJ0aWNsZSBjbGFzcz1cIm5ld3NwYXBlci1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYXBlci1tYXN0aGVhZFwiPlxuICAgICAgICAgIDxoMiBjbGFzcz1cInBhcGVyLW5hbWVcIj5UaGUgSGFyYm9ydmlldyBDaHJvbmljbGU8L2gyPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYXBlci1tZXRhXCI+WUVBUiAke3IueWVhcn0gQ0lWSUMgU0FGRVRZIE1JTEVTVE9ORSBcdTIwMjIgQU5BTFlTVDogJHt0aGlzLmdldFJhbmtUaXRsZSgpLnRvVXBwZXJDYXNlKCl9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxoMyBjbGFzcz1cInBhcGVyLWhlYWRsaW5lXCI+JHtyLmhlYWRsaW5lfTwvaDM+XG4gICAgICAgIDxwIGNsYXNzPVwicGFwZXItc3ViXCI+JHtyLnN1YmhlYWRsaW5lfTwvcD5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdHMtZ3JpZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC12YWxcIj4ke3IubGl2ZXNTYXZlZC50b0xvY2FsZVN0cmluZygpfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1sYmxcIj5MaXZlcyBTYXZlZCAoWXIgJHtyLnllYXJ9KTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC10aWxlXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsXCI+JHtyLmJ1ZGdldEVmZmljaWVuY3lQY3R9JTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1sYmxcIj5CdWRnZXQgRWZmaWNpZW5jeTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC10aWxlXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsXCI+JHtyLmNhbGlicmF0aW9uQWNjdXJhY3lQY3R9JTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1sYmxcIj5DYWxpYnJhdGlvbiBBY2N1cmFjeTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC10aWxlIGdyYWRlXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsXCI+JHtyLmdyYWRlfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1sYmxcIj5BbmFseXN0IEdyYWRlPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcGFyZS1ib3hcIj5cbiAgICAgICAgICA8cCBjbGFzcz1cImNvbXBhcmUtdGl0bGVcIj5Zb3VyIERhdGEtRHJpdmVuIFBsYW4gdnMuIEhlYWRsaW5lLURyaXZlbiBTcGVuZGluZzwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFyLXJvd1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYXItbGFiZWxcIj5Zb3VyIFBsYW48L3NwYW4+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFyLXRyYWNrXCI+PGRpdiBjbGFzcz1cImJhci1maWxsIGFjdHVhbFwiIHN0eWxlPVwid2lkdGg6JHtwbGF5ZXJQY3R9JVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYXItdmFsXCI+JHtyLmxpdmVzU2F2ZWQudG9Mb2NhbGVTdHJpbmcoKX0gbGl2ZXM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhci1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFyLWxhYmVsXCI+SGVhZGxpbmUgUGxhbjwvc3Bhbj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYXItdHJhY2tcIj48ZGl2IGNsYXNzPVwiYmFyLWZpbGwgZmVhclwiIHN0eWxlPVwid2lkdGg6JHtoZWFkbGluZVBjdH0lXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJhci12YWxcIj4ke2hlYWRsaW5lTGl2ZXMudG9Mb2NhbGVTdHJpbmcoKX0gbGl2ZXM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDx1bCBjbGFzcz1cImhpZ2hsaWdodHMtbGlzdFwiPlxuICAgICAgICAgICR7ci5oaWdobGlnaHRzLm1hcCgoaCkgPT4gYDxsaT4ke2h9PC9saT5gKS5qb2luKCcnKX1cbiAgICAgICAgPC91bD5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LWFjdGlvbnNcIj5cbiAgICAgICAgICAke2N0YUh0bWx9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9hcnRpY2xlPlxuICAgIGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQteWVhcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgncGlja3VwJywgMS4xKTtcbiAgICAgIHRoaXMuZW50ZXJSYW5raW5nUm91bmQoMik7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0TmV3R2FtZSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgaXNPcGVuID0gdGhpcy5nbG9zc2FyeU9wZW4gfHwgQm9vbGVhbih0aGlzLmFjdGl2ZURpYWxvZyk7XG4gICAgdGhpcy5zdGFnZUVsLnN0eWxlLmRpc3BsYXkgPSBpc09wZW4gPyAnbm9uZScgOiAnJztcbiAgICBpZiAoaXNPcGVuKSB7XG4gICAgICB0aGlzLmh1ZEJhckVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuaHVkQmFyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZ2xvc3NhcnlPcGVuKSB7XG4gICAgICB0aGlzLm1vZGFsQmFja2Ryb3BFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IGl0ZW1zSHRtbCA9IE9iamVjdC52YWx1ZXMoR0xPU1NBUlkpXG4gICAgICAgIC5tYXAoXG4gICAgICAgICAgKGcpID0+IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVybS1ib3hcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGVybS13b3JkXCI+JHtnLndvcmR9PC9zcGFuPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJ0ZXJtLWRlZlwiPiR7Zy5kZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCxcbiAgICAgICAgKVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIHRoaXMubW9kYWxDYXJkRWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXllYnJvdy1iYWRnZVwiPlBsYWluLUxhbmd1YWdlIEdsb3NzYXJ5PC9kaXY+XG4gICAgICAgIDxoMyBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+UmlzayBMaXRlcmFjeSBLZXkgVGVybXM8L2gzPlxuICAgICAgICAke2l0ZW1zSHRtbH1cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tY2xvc2UtbW9kYWxcIiBjbGFzcz1cInByaW1hcnktYnRuXCIgdHlwZT1cImJ1dHRvblwiPkJhY2sgdG8gR2FtZTwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLW1vZGFsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlbmRlck1vZGFsKCk7XG4gICAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVEaWFsb2cpIHtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLmFjdGl2ZURpYWxvZztcbiAgICAgIHRoaXMubW9kYWxCYWNrZHJvcEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbENhcmRFbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJleWVicm93LWJhZGdlXCI+JHtkLmJhZGdlfTwvZGl2PlxuICAgICAgICA8aDMgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7ZC50aXRsZX08L2gzPlxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke2QuYm9keX08L3A+XG4gICAgICAgICR7XG4gICAgICAgICAgZC50ZXJtXG4gICAgICAgICAgICA/IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVybS1ib3hcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGVybS13b3JkXCI+S2V5IFRlcm06ICR7ZC50ZXJtLndvcmR9PC9zcGFuPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJ0ZXJtLWRlZlwiPiR7ZC50ZXJtLmRlZmluaXRpb259PC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgICAgJHtkLnRpcCA/IGA8ZGl2IGNsYXNzPVwidGlwLWJveFwiPjxzdHJvbmc+SG93IHRvIFBsYXk6PC9zdHJvbmc+ICR7ZC50aXB9PC9kaXY+YCA6ICcnfVxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jbG9zZS1tb2RhbFwiIGNsYXNzPVwicHJpbWFyeS1idG5cIiB0eXBlPVwiYnV0dG9uXCI+JHtkLmJ1dHRvbkxhYmVsIHx8ICdHb3QgSXQhJ308L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1tb2RhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZGlzbWlzc0RpYWxvZygpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3BFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxufVxuXG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICB2b2lkIGRvY3VtZW50LmZvbnRzPy5yZWFkeS5maW5hbGx5KCgpID0+IHtcbiAgICBuZXcgQ2FsaWJyYXRlT2Rkc0dhbWUoKTtcbiAgfSk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0Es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
