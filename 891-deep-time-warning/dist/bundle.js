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

  // src/audio.ts
  var SoundEngine = class {
    audio = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.65,
      muteStorageKey: "deeptime_warning_muted"
    });
    bgmLoaded = false;
    bgmStarted = false;
    async init() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/desert_twilight_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtx() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out) return null;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      return { ctx, out };
    }
    /** Heavy basalt stone thud for forbidding architecture */
    playPlaceArchitecture() {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.19);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.2);
      this.noiseBurst(ctx, out, now, 0.08, 420, 0.16);
    }
    /** Crisp stone chisel carving for pictograms */
    playCarvePictogram() {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.07);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.1);
      this.noiseBurst(ctx, out, now, 0.06, 2100, 0.14);
    }
    /** Resonant hollow chime for oral folklore anchors */
    playPlaceOral() {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      const freqs = [392, 587.33];
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.42);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.45);
      }
    }
    /** Crumble sound for erasing a tile */
    playErase() {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      this.noiseBurst(ctx, out, now, 0.11, 650, 0.18);
    }
    /** Soft UI click */
    playClick() {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    /** Era transition deep-time tick & resonant sweep */
    playEraTick(eraIndex) {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      const baseFreq = 220 + eraIndex * 55;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.28);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.35);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.38);
    }
    /** Visitor flees / warning succeeds chime */
    playVisitorFlee() {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.16);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.2);
    }
    /** Digger alert klaxon when visitors breach & dig */
    playDiggerAlert() {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(195, t);
        osc.frequency.linearRampToValueAtTime(150, t + 0.11);
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.12);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.13);
      }
    }
    /** Victory chord: vault stayed sealed for 10,000 years */
    playVictory() {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      const notes = [261.63, 329.63, 392, 523.25];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.65);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.68);
      });
    }
    /** Fail sting: containment breached */
    playFail() {
      const io = this.getCtx();
      if (!io) return;
      const { ctx, out } = io;
      const now = ctx.currentTime;
      const notes = [220, 185, 146.83];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    noiseBurst(ctx, out, startTime, duration, filterFreq, volume) {
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(filterFreq, startTime);
      filter.Q.setValueAtTime(1.2, startTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(1e-3, startTime + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(startTime);
      src.stop(startTime + duration + 0.01);
    }
  };

  // src/data.ts
  var TILES = {
    thorns: {
      id: "thorns",
      name: "Landscape of Thorns",
      shortName: "Thorns",
      category: "architecture",
      cost: 15,
      dread: 14,
      allure: 2,
      oral: 2,
      durability: 92,
      culturalSurvival: 96,
      description: "Jagged basalt spikes bursting outward. Feels hostile without needing words.",
      realWorldNote: "Inspired by the 1993 WIPP New Mexico marker study, designed to look violently unwelcoming for 10,000 years.",
      conceptTrigger: "landscape_thorns"
    },
    monolith: {
      id: "monolith",
      name: "Obsidian Monolith",
      shortName: "Monolith",
      category: "architecture",
      cost: 18,
      dread: 12,
      allure: 9,
      oral: 4,
      durability: 96,
      culturalSurvival: 90,
      shieldsAdjacent: true,
      description: "Towering black stone slab. Shields adjacent pictograms from wind erosion, but too many look like a royal temple!",
      realWorldNote: "Massive granite and basalt slabs survive millennia, yet grand monuments risk triggering the Pharaoh Tomb effect.",
      conceptTrigger: "landscape_thorns"
    },
    chasm: {
      id: "chasm",
      name: "Sunken Trench",
      shortName: "Trench",
      category: "architecture",
      cost: 12,
      dread: 9,
      allure: 0,
      oral: 1,
      durability: 98,
      culturalSurvival: 94,
      blocksPath: true,
      description: "Deep excavated scar in the desert floor. Zero treasure appeal and nearly immune to erosion.",
      realWorldNote: "Earthworks and sunken basins last tens of thousands of years because wind cannot easily knock them down."
    },
    rubble: {
      id: "rubble",
      name: "Rubble Field",
      shortName: "Rubble",
      category: "architecture",
      cost: 8,
      dread: 6,
      allure: -6,
      oral: 0,
      durability: 88,
      culturalSurvival: 92,
      description: "Chaotic broken stone blocks. Looks worthless and destroyed, actively lowering curiosity.",
      realWorldNote: 'Architects proposed "Rubble Landscape" so treasure hunters assume the site is already ruined and empty.'
    },
    suffering: {
      id: "suffering",
      name: "Suffering Face",
      shortName: "Pain Face",
      category: "pictogram",
      cost: 12,
      dread: 12,
      allure: 1,
      oral: 3,
      durability: 72,
      culturalSurvival: 92,
      description: "Carved human face showing nausea and horror. Universal biology\u2014understood even after all languages vanish.",
      realWorldNote: "Semiotic experts suggested universal faces of horror and sickness because basic human facial expressions do not go extinct."
    },
    skull: {
      id: "skull",
      name: "Skull & Bones",
      shortName: "Skull",
      category: "pictogram",
      cost: 10,
      dread: 10,
      allure: 5,
      oral: 2,
      durability: 70,
      culturalSurvival: 74,
      description: "Human skeleton warning. Clear sign of death, though some explorers mistake it for a warrior tomb.",
      realWorldNote: "Skulls mean danger today, but in history they have also marked royal crypts or religious relics."
    },
    trefoil: {
      id: "trefoil",
      name: "Radiation Trefoil",
      shortName: "Trefoil",
      category: "pictogram",
      cost: 6,
      dread: 12,
      allure: 1,
      oral: 0,
      durability: 68,
      culturalSurvival: 15,
      driftToAllure: 10,
      description: "Cheap modern 3-blade hazard sign. Works in Year 100, but loses meaning over millennia and looks like a decorative flower!",
      realWorldNote: "The radiation trefoil was invented in 1946. Without modern schools, future people may see it as a pretty sun or angel emblem.",
      conceptTrigger: "cultural_drift"
    },
    rays: {
      id: "rays",
      name: "Danger Rays",
      shortName: "Rays",
      category: "pictogram",
      cost: 11,
      dread: 9,
      allure: 2,
      oral: 1,
      durability: 70,
      culturalSurvival: 78,
      description: "Sharp jagged lines bursting upward from the buried ground, showing invisible harm below.",
      realWorldNote: "Comic-strip sequence panels showing underground spikes rising into a sick figure help explain hidden danger."
    },
    hand: {
      id: "hand",
      name: "Forbidden Hand",
      shortName: "Stop Hand",
      category: "pictogram",
      cost: 9,
      dread: 8,
      allure: 1,
      oral: 2,
      durability: 74,
      culturalSurvival: 70,
      description: 'Upraised palm crossed by a deep slash. Signals "halt" and "do not touch" across many cultures.',
      realWorldNote: "Simple gesture pictograms survive longer than written words, especially when paired with forbidding terrain."
    },
    story_stone: {
      id: "story_stone",
      name: "Oral Story Stone",
      shortName: "Story Stone",
      category: "oral",
      cost: 16,
      dread: 7,
      allure: 2,
      oral: 20,
      durability: 84,
      culturalSurvival: 90,
      description: 'Carved gathering circle that seeds a generational legend: "Dig here and the invisible sickness wakes."',
      realWorldNote: "Aboriginal Australian oral stories have accurately preserved coastline changes and volcanic eruptions for over 7,000 years.",
      conceptTrigger: "oral_tradition"
    },
    chant_beacon: {
      id: "chant_beacon",
      name: "Wind Chant Pillar",
      shortName: "Wind Pillar",
      category: "oral",
      cost: 20,
      dread: 13,
      allure: 6,
      oral: 16,
      durability: 86,
      culturalSurvival: 88,
      description: "Hollow basalt flutes that moan eerily in desert gusts, turning the wind itself into a warning chant.",
      realWorldNote: "Acoustic warning monuments use natural wind to create unsettling dissonance that reinforces local ghost folklore.",
      conceptTrigger: "oral_tradition"
    },
    boundary: {
      id: "boundary",
      name: "Taboo Boundary Cairn",
      shortName: "Taboo Cairn",
      category: "oral",
      cost: 10,
      dread: 6,
      allure: -3,
      oral: 12,
      durability: 82,
      culturalSurvival: 86,
      perimeterBonus: true,
      description: "Humble stacked dark stones marking the forbidden edge. Placing 4+ on the outer border creates a Sacred Taboo Ring.",
      realWorldNote: "Simple perimeter markers warn travelers before they ever reach the central burial zone.",
      conceptTrigger: "oral_tradition"
    }
  };
  var TILE_LIST = Object.values(TILES);
  var SCENARIOS = [
    {
      id: 0,
      name: "Site 01: Alkali Flats",
      subtitle: "Guided Sandbox \u2014 Balanced Desert Basin",
      gridSize: 7,
      budget: 120,
      erosionMultiplier: 1,
      curiosityMultiplier: 1,
      introNote: "A dry salt basin above a sealed nuclear vault. Combine hostile architecture, universal pictograms, and oral folklore to keep future visitors away."
    },
    {
      id: 1,
      name: "Site 02: Red Mesa Gale",
      subtitle: "Severe Erosion \u2014 Fierce Sandstorms",
      gridSize: 7,
      budget: 145,
      erosionMultiplier: 1.48,
      curiosityMultiplier: 1.08,
      introNote: "Relentless desert winds scour soft carvings down to dust. Shield pictograms beside Obsidian Monoliths and lean on durable trenches and oral folklore."
    },
    {
      id: 2,
      name: "Site 03: Vault Omega",
      subtitle: "The Pharaoh Trap \u2014 Relic Hunter Era",
      gridSize: 9,
      budget: 175,
      erosionMultiplier: 1.2,
      curiosityMultiplier: 1.38,
      introNote: "Future treasure hunters scour the wastes for ancient royal tombs! Keep Allure low using Rubble Fields and Taboo Cairns while building unmistakable Dread."
    }
  ];
  var ERAS = [
    {
      index: 0,
      year: 100,
      label: "Year 100 \u2014 Living Memory",
      visitorName: "Desert Scavengers",
      visitorCount: 2,
      baseCuriosity: 24,
      erosionStep: 0.06,
      languageLoss: 0.1,
      summary: "Modern nations have shifted, yet old warning symbols are still faintly remembered."
    },
    {
      index: 1,
      year: 1e3,
      label: "Year 1,000 \u2014 Language Fracture",
      visitorName: "Wandering Scholars",
      visitorCount: 3,
      baseCuriosity: 34,
      erosionStep: 0.14,
      languageLoss: 0.55,
      summary: "English has vanished. Written signs are gibberish; only raw shapes, emotions, and folk tales speak."
    },
    {
      index: 2,
      year: 5e3,
      label: "Year 5,000 \u2014 Cultural Drift",
      visitorName: "Relic Hunters",
      visitorCount: 3,
      baseCuriosity: 44,
      erosionStep: 0.2,
      languageLoss: 0.88,
      summary: "Modern emblems have mutated into strange art. Grand monuments risk looking like buried treasure!"
    },
    {
      index: 3,
      year: 1e4,
      label: "Year 10,000 \u2014 Deep Time",
      visitorName: "Far-Future Excavators",
      visitorCount: 4,
      baseCuriosity: 50,
      erosionStep: 0.22,
      languageLoss: 1,
      summary: "Ten millennia of wind and dust. Only enduring basalt, universal human dread, and sacred taboo survive."
    }
  ];
  var CONCEPTS = {
    semiotics_intro: {
      id: "semiotics_intro",
      tag: "Concept: Semiotics & Deep Time",
      title: "How Do You Warn People 10,000 Years From Now?",
      body: "Semiotics is the study of how signs and symbols carry meaning. Radioactivity stays dangerous for 10,000+ years\u2014longer than any spoken language has ever lasted! Your mission is to combine hostile architecture, universal pictograms, and oral folklore so future humans avoid the buried vault.",
      realWorld: "In the 1990s, linguists, artists, and scientists worked on real 10,000-year markers for the Waste Isolation Pilot Plant (WIPP) in New Mexico."
    },
    landscape_thorns: {
      id: "landscape_thorns",
      tag: "Concept: Forbidding Architecture",
      title: 'The "Landscape of Thorns"',
      body: 'Even if nobody can read a single word, jagged black spikes and scarred trenches instantly feel dangerous and unnatural. Unlike a pretty statue, hostile shapes tell the human brain: "This is not a place of honor. Nothing good is buried here."',
      realWorld: 'In 1993, a team of architects and linguists proposed the famous "Landscape of Thorns"\u2014a field of massive concrete and basalt spikes meant to look menacing for 10,000 years.'
    },
    cultural_drift: {
      id: "cultural_drift",
      tag: "Concept: Cultural Drift",
      title: "Why Modern Signs Lose Meaning",
      body: "Cultural drift happens when symbols slowly change meaning across generations. Today everyone knows the 3-blade Radiation Trefoil means danger\u2014but 5,000 years from now, without modern schools, people may mistake it for a decorative flower or a royal crest and dig right underneath it!",
      realWorld: "Ancient Egyptian hieroglyphs were completely unreadable for over 1,400 years until the Rosetta Stone was discovered. Symbols without shared context drift fast."
    },
    pharaoh_trap: {
      id: "pharaoh_trap",
      tag: "Concept: Allure vs. Dread",
      title: "Avoiding the Pharaoh's Tomb Trap",
      body: `Your site's Allure (curiosity) is rising! If you build too many dramatic monoliths or mysterious emblems without rubble or clear sickness warnings, future explorers will think: "Someone spent huge effort hiding treasure here!" Keep Dread high and Allure low.`,
      realWorld: 'Ancient Egyptian pyramids had curses carved on their doors\u2014and archaeologists and tomb raiders still dug straight inside because grand monuments scream "treasure!"'
    },
    oral_tradition: {
      id: "oral_tradition",
      tag: "Concept: Oral Folklore & Taboo",
      title: "Stories Can Outlast Stone",
      body: "Stone erodes in desert wind, but human communities pass cautionary legends from elders to children for thousands of years. Placing Oral Story Stones, Wind Chant Pillars, and Taboo Cairns seeds a living taboo that keeps curiosity diggers away.",
      realWorld: 'Linguists proposed an "Atomic Priesthood" or folk-song network\u2014similar to real oral traditions in Australia and the Pacific Northwest that accurately recorded geological disasters from 7,000+ years ago.'
    }
  };
  var TUTORIAL_STEPS = [
    {
      stepIndex: 0,
      title: "Step 1 of 4: Forbidding Architecture",
      instruction: 'Select "Thorns" below and tap/click any open desert tile near the glowing center vault to build hostile spikes.',
      highlightCategory: "architecture",
      highlightTool: "thorns"
    },
    {
      stepIndex: 1,
      title: "Step 2 of 4: Universal Pictogram",
      instruction: 'Switch to "Pictograms", select "Pain Face" (Suffering Face), and carve it on another tile. Human expressions outlast modern text!',
      highlightCategory: "pictogram",
      highlightTool: "suffering"
    },
    {
      stepIndex: 2,
      title: "Step 3 of 4: Seed Oral Folklore",
      instruction: 'Switch to "Oral Folklore", select "Story Stone", and place it on the grid so future generations pass down the taboo.',
      highlightCategory: "oral",
      highlightTool: "story_stone"
    },
    {
      stepIndex: 3,
      title: "Step 4 of 4: Test Across 10,000 Years",
      instruction: 'Add a few more tiles if you like (watch your Budget!), then press "Simulate 10,000 Yrs" to watch cultural drift in action.',
      highlightSimulate: true
    }
  ];

  // src/renderer.ts
  var DesertTwilightRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    layout = { originX: 640, originY: 220, tileW: 84, tileH: 42 };
    dust = [];
    fxParticles = [];
    stars = [];
    shakeTime = 0;
    shakeIntensity = 0;
    breachFlash = 0;
    hoveredCell = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.initAmbientField();
      this.resize(window.innerWidth, window.innerHeight, 7);
    }
    initAmbientField() {
      this.stars = [];
      for (let i = 0; i < 42; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random() * 0.36,
          r: 0.8 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.dust = [];
      for (let i = 0; i < 36; i++) {
        this.dust.push({
          x: Math.random(),
          y: 0.25 + Math.random() * 0.75,
          vx: 0.015 + Math.random() * 0.032,
          vy: -4e-3 + Math.random() * 0.012,
          size: 1.2 + Math.random() * 2.2,
          alpha: 0.14 + Math.random() * 0.28,
          life: 0,
          maxLife: 1,
          color: Math.random() > 0.4 ? "#f5b076" : "#d69fe8"
        });
      }
    }
    resize(viewW, viewH, gridSize) {
      this.width = Math.max(320, viewW);
      this.height = Math.max(320, viewH);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.computeLayout(gridSize);
    }
    computeLayout(gridSize) {
      const isShort = this.height < 520;
      const isNarrow = this.width < 600;
      const topMargin = isShort ? 104 : isNarrow ? 156 : 138;
      const bottomMargin = isShort ? 128 : isNarrow ? 195 : 158;
      const sideMargin = isNarrow ? 16 : 44;
      const availW = Math.max(220, this.width - sideMargin * 2);
      const availH = Math.max(180, this.height - topMargin - bottomMargin);
      const maxTileWByWidth = availW / gridSize;
      const maxTileWByHeight = availH * 0.86 / (gridSize * 0.5 + 0.55);
      const tileW = Math.max(34, Math.min(108, Math.floor(Math.min(maxTileWByWidth, maxTileWByHeight))));
      const tileH = Math.round(tileW * 0.5);
      const gridPixelH = gridSize * tileH;
      const originX = Math.round(this.width / 2);
      const originY = Math.round(topMargin + (availH - gridPixelH) / 2 + tileH * 0.72);
      this.layout = { originX, originY, tileW, tileH };
    }
    gridToScreen(col, row) {
      const { originX, originY, tileW, tileH } = this.layout;
      return {
        x: originX + (col - row) * (tileW * 0.5),
        y: originY + (col + row) * (tileH * 0.5)
      };
    }
    screenToGrid(sx, sy, gridSize) {
      const { originX, originY, tileW, tileH } = this.layout;
      const dx = sx - originX;
      const dy = sy - originY;
      const halfW = tileW * 0.5;
      const halfH = tileH * 0.5;
      const colF = (dx / halfW + dy / halfH) * 0.5;
      const rowF = (dy / halfH - dx / halfW) * 0.5;
      const col = Math.floor(colF);
      const row = Math.floor(rowF);
      if (col < 0 || row < 0 || col >= gridSize || row >= gridSize) return null;
      return { col, row };
    }
    triggerShake(intensity, duration) {
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }
    triggerBreachFlash() {
      this.breachFlash = 1;
      this.triggerShake(8, 0.38);
    }
    spawnPlacementBurst(col, row, color) {
      const pt = this.gridToScreen(col + 0.5, row + 0.5);
      for (let i = 0; i < 12; i++) {
        const ang = Math.PI * 2 * i / 12 + Math.random() * 0.3;
        const spd = 28 + Math.random() * 58;
        this.fxParticles.push({
          x: pt.x,
          y: pt.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd * 0.55 - 24,
          size: 2.2 + Math.random() * 2.6,
          alpha: 1,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          color
        });
      }
    }
    update(dt, windBoost) {
      const mult = 1 + windBoost * 1.4;
      for (const p of this.dust) {
        p.x += p.vx * dt * mult;
        p.y += p.vy * dt * mult;
        if (p.x > 1.05) {
          p.x = -0.05;
          p.y = 0.22 + Math.random() * 0.78;
        }
        if (p.y < 0.15) p.y = 0.95;
        if (p.y > 1.02) p.y = 0.25;
      }
      for (let i = this.fxParticles.length - 1; i >= 0; i--) {
        const fp = this.fxParticles[i];
        fp.life += dt;
        if (fp.life >= fp.maxLife) {
          this.fxParticles.splice(i, 1);
          continue;
        }
        fp.x += fp.vx * dt;
        fp.y += fp.vy * dt;
        fp.vy += 65 * dt;
        fp.alpha = 1 - fp.life / fp.maxLife;
      }
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        if (this.shakeTime === 0) this.shakeIntensity = 0;
      }
      if (this.breachFlash > 0) {
        this.breachFlash = Math.max(0, this.breachFlash - dt * 2.2);
      }
    }
    render(sim, timeSec, selectedTool) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (this.shakeTime > 0) {
        const sx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        const sy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        ctx.translate(sx, sy);
      }
      this.drawTwilightBackdrop(ctx, timeSec, sim.currentEraIndex);
      this.drawDesertGrid(ctx, sim, timeSec, selectedTool);
      this.drawStructuresAndVisitors(ctx, sim, timeSec);
      this.drawParticles(ctx);
      if (this.breachFlash > 0) {
        ctx.fillStyle = `rgba(232, 72, 85, ${this.breachFlash * 0.24})`;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      ctx.restore();
    }
    drawTwilightBackdrop(ctx, timeSec, eraIndex) {
      const w = this.width;
      const h = this.height;
      const horizonY = h * 0.44;
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, "#10081d");
      sky.addColorStop(0.48, eraIndex >= 2 ? "#391a3d" : "#2a1442");
      sky.addColorStop(0.84, eraIndex >= 2 ? "#a9482c" : "#8c3734");
      sky.addColorStop(1, "#e87e3c");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizonY + 2);
      const ground = ctx.createLinearGradient(0, horizonY, 0, h);
      ground.addColorStop(0, "#4c232f");
      ground.addColorStop(0.32, "#291529");
      ground.addColorStop(1, "#140b1e");
      ctx.fillStyle = ground;
      ctx.fillRect(0, horizonY, w, h - horizonY);
      for (const s of this.stars) {
        const tw = 0.45 + 0.55 * Math.sin(timeSec * 1.4 + s.phase);
        ctx.fillStyle = `rgba(255, 240, 224, ${tw * 0.65})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const sunX = w * 0.5;
      const sunY = horizonY - Math.min(28, h * 0.04);
      const sunR = Math.min(72, w * 0.085);
      const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.5);
      sunGlow.addColorStop(0, "rgba(255, 198, 128, 0.55)");
      sunGlow.addColorStop(0.5, "rgba(242, 122, 56, 0.18)");
      sunGlow.addColorStop(1, "rgba(242, 122, 56, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 196, 124, 0.72)";
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1f1027";
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 4);
      ctx.lineTo(w * 0.08, horizonY - 22);
      ctx.lineTo(w * 0.18, horizonY - 22);
      ctx.lineTo(w * 0.23, horizonY - 4);
      ctx.lineTo(w * 0.34, horizonY - 12);
      ctx.lineTo(w * 0.42, horizonY + 2);
      ctx.lineTo(w * 0.61, horizonY + 2);
      ctx.lineTo(w * 0.7, horizonY - 16);
      ctx.lineTo(w * 0.81, horizonY - 30);
      ctx.lineTo(w * 0.91, horizonY - 30);
      ctx.lineTo(w * 0.96, horizonY - 10);
      ctx.lineTo(w, horizonY - 6);
      ctx.lineTo(w, horizonY + 24);
      ctx.lineTo(0, horizonY + 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#120819";
      ctx.fillRect(w * 0.13, horizonY - 48, 5, 28);
      ctx.fillRect(w * 0.85, horizonY - 56, 6, 30);
    }
    drawDesertGrid(ctx, sim, timeSec, selectedTool) {
      const n = sim.gridSize;
      const { tileW, tileH } = this.layout;
      const halfW = tileW * 0.5;
      const halfH = tileH * 0.5;
      const topPt = this.gridToScreen(0, 0);
      const rightPt = this.gridToScreen(n, 0);
      const bottomPt = this.gridToScreen(n, n);
      const leftPt = this.gridToScreen(0, n);
      ctx.fillStyle = "rgba(8, 4, 14, 0.65)";
      ctx.beginPath();
      ctx.moveTo(topPt.x, topPt.y + 10);
      ctx.lineTo(rightPt.x, rightPt.y + 10);
      ctx.lineTo(bottomPt.x, bottomPt.y + 14);
      ctx.lineTo(leftPt.x, leftPt.y + 10);
      ctx.closePath();
      ctx.fill();
      for (let row = 0; row < n; row++) {
        for (let col = 0; col < n; col++) {
          const c = this.gridToScreen(col + 0.5, row + 0.5);
          const isVault = sim.isVaultCell(col, row);
          const isPerim = sim.isPerimeterCell(col, row);
          const isHovered = this.hoveredCell !== null && this.hoveredCell.col === col && this.hoveredCell.row === row && !sim.isSimulating;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y - halfH);
          ctx.lineTo(c.x + halfW, c.y);
          ctx.lineTo(c.x, c.y + halfH);
          ctx.lineTo(c.x - halfW, c.y);
          ctx.closePath();
          if (isVault) {
            ctx.fillStyle = "#251329";
          } else {
            const checker = (col + row) % 2 === 0;
            ctx.fillStyle = checker ? isPerim ? "#492939" : "#53303d" : isPerim ? "#3f2334" : "#4a2a38";
          }
          ctx.fill();
          ctx.strokeStyle = isHovered ? selectedTool === "erase" ? "#e84855" : "#ffb86c" : "rgba(242, 152, 88, 0.24)";
          ctx.lineWidth = isHovered ? 2.2 : 1;
          ctx.stroke();
          if (isHovered && !isVault) {
            ctx.fillStyle = selectedTool === "erase" ? "rgba(232, 72, 85, 0.22)" : "rgba(255, 184, 108, 0.18)";
            ctx.fill();
          }
          if (isVault) {
            this.drawVaultCenter(ctx, c.x, c.y, tileW, tileH, sim.vaultIntegrity, timeSec);
          }
        }
      }
    }
    drawVaultCenter(ctx, cx, cy, tileW, tileH, integrity, timeSec) {
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 3);
      const danger = integrity < 60;
      const glowColor = danger ? "232, 72, 85" : "242, 140, 56";
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, tileW * 0.44);
      grad.addColorStop(0, `rgba(${glowColor}, ${0.58 * pulse})`);
      grad.addColorStop(1, `rgba(${glowColor}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, tileW * 0.42, tileH * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#150d20";
      ctx.strokeStyle = danger ? "#e84855" : "#f28c38";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, tileW * 0.26, tileH * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = `rgba(${glowColor}, ${0.7 + 0.3 * pulse})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, tileW * 0.14, tileH * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fff3e2";
      ctx.font = `700 ${Math.max(9, Math.round(tileW * 0.13))}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("VAULT", cx, cy + tileH * 0.34);
    }
    drawStructuresAndVisitors(ctx, sim, timeSec) {
      const items = [];
      for (const tile of sim.tiles.values()) {
        items.push({ kind: "tile", depth: tile.col + tile.row, tile });
      }
      for (const v of sim.visitors) {
        items.push({ kind: "visitor", depth: v.x + v.y + 0.15, visitor: v });
      }
      items.sort((a, b) => a.depth - b.depth);
      for (const item of items) {
        if (item.kind === "tile") {
          this.drawTileArt(ctx, item.tile, timeSec);
        } else {
          this.drawVisitor(ctx, item.visitor, timeSec);
        }
      }
    }
    drawTileArt(ctx, tile, timeSec) {
      const c = this.gridToScreen(tile.col + 0.5, tile.row + 0.5);
      const { tileW, tileH } = this.layout;
      const s = tileW / 80;
      const integ = tile.integrity;
      ctx.save();
      ctx.translate(c.x, c.y);
      const age = (performance.now() - tile.placedAt) / 180;
      if (age >= 0 && age < 1) {
        const pop = 0.72 + 0.28 * Math.sin(age * Math.PI * 0.5);
        ctx.scale(pop, pop);
      }
      ctx.globalAlpha = 0.42 + 0.58 * integ;
      switch (tile.id) {
        case "thorns":
          this.artThorns(ctx, s, integ);
          break;
        case "monolith":
          this.artMonolith(ctx, s, integ);
          break;
        case "chasm":
          this.artChasm(ctx, tileW, tileH);
          break;
        case "rubble":
          this.artRubble(ctx, s);
          break;
        case "suffering":
          this.artSteleBase(ctx, s, integ, "#a78bfa");
          this.artSufferingFace(ctx, s, integ);
          break;
        case "skull":
          this.artSteleBase(ctx, s, integ, "#f59e0b");
          this.artSkull(ctx, s, integ);
          break;
        case "trefoil":
          this.artSteleBase(ctx, s, integ, tile.drifted ? "#facc15" : "#f97316");
          this.artTrefoil(ctx, s, tile.drifted, timeSec);
          break;
        case "rays":
          this.artSteleBase(ctx, s, integ, "#f97316");
          this.artDangerRays(ctx, s);
          break;
        case "hand":
          this.artSteleBase(ctx, s, integ, "#e84855");
          this.artForbiddenHand(ctx, s);
          break;
        case "story_stone":
          this.artStoryStone(ctx, s, timeSec);
          break;
        case "chant_beacon":
          this.artChantBeacon(ctx, s, timeSec, integ);
          break;
        case "boundary":
          this.artBoundaryCairn(ctx, s, timeSec);
          break;
      }
      if (integ < 0.72 && tile.id !== "chasm") {
        ctx.strokeStyle = "rgba(245, 190, 140, 0.42)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-6 * s, -8 * s);
        ctx.lineTo(-1 * s, -16 * s);
        ctx.lineTo(5 * s, -11 * s);
        ctx.stroke();
      }
      ctx.restore();
    }
    artThorns(ctx, s, integ) {
      const hScale = 0.65 + 0.35 * integ;
      ctx.fillStyle = "rgba(10, 4, 18, 0.5)";
      ctx.beginPath();
      ctx.ellipse(6 * s, 3 * s, 22 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      const spikes = [
        { bx: -14, by: 4, tx: -26, ty: -24 },
        { bx: -5, by: 6, tx: -10, ty: -38 },
        { bx: 2, by: 5, tx: 6, ty: -44 },
        { bx: 10, by: 6, tx: 22, ty: -30 },
        { bx: 0, by: 10, tx: -2, ty: -22 }
      ];
      for (const sp of spikes) {
        const tipY = sp.ty * hScale;
        ctx.fillStyle = "#120b1c";
        ctx.beginPath();
        ctx.moveTo((sp.bx - 5) * s, sp.by * s);
        ctx.lineTo(sp.tx * s, tipY * s);
        ctx.lineTo((sp.bx + 5) * s, sp.by * s);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#f28c38";
        ctx.lineWidth = 1.3 * s;
        ctx.beginPath();
        ctx.moveTo(sp.tx * s, tipY * s);
        ctx.lineTo((sp.bx + 4) * s, sp.by * s);
        ctx.stroke();
      }
    }
    artMonolith(ctx, s, integ) {
      const h = 48 * (0.75 + 0.25 * integ) * s;
      const w = 16 * s;
      ctx.fillStyle = "rgba(8, 3, 15, 0.55)";
      ctx.beginPath();
      ctx.moveTo(0, 6 * s);
      ctx.lineTo(28 * s, 12 * s);
      ctx.lineTo(22 * s, -4 * s);
      ctx.lineTo(-6 * s, 2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#10091a";
      ctx.beginPath();
      ctx.moveTo(-w * 0.6, 5 * s);
      ctx.lineTo(0, 9 * s);
      ctx.lineTo(0, 9 * s - h);
      ctx.lineTo(-w * 0.6, 5 * s - h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#251738";
      ctx.beginPath();
      ctx.moveTo(0, 9 * s);
      ctx.lineTo(w * 0.6, 5 * s);
      ctx.lineTo(w * 0.6, 5 * s - h);
      ctx.lineTo(0, 9 * s - h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f28c38";
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(0, 9 * s);
      ctx.lineTo(0, 9 * s - h);
      ctx.lineTo(w * 0.6, 5 * s - h);
      ctx.stroke();
    }
    artChasm(ctx, tileW, tileH) {
      const hw = tileW * 0.36;
      const hh = tileH * 0.36;
      ctx.fillStyle = "#090411";
      ctx.beginPath();
      ctx.moveTo(0, -hh);
      ctx.lineTo(hw, 0);
      ctx.lineTo(0, hh);
      ctx.lineTo(-hw, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#a85334";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.72, -hh * 0.12);
      ctx.lineTo(0, -hh * 0.72);
      ctx.lineTo(hw * 0.72, -hh * 0.12);
      ctx.stroke();
    }
    artRubble(ctx, s) {
      const rocks = [
        [-14, 2, 10, 6],
        [-3, -4, 12, 8],
        [10, 3, 9, 6],
        [2, 7, 11, 5],
        [-9, 8, 8, 5]
      ];
      for (const [rx, ry, rw, rh] of rocks) {
        ctx.fillStyle = "#21152b";
        ctx.beginPath();
        ctx.moveTo((rx - rw * 0.5) * s, ry * s);
        ctx.lineTo(rx * s, (ry - rh) * s);
        ctx.lineTo((rx + rw * 0.5) * s, (ry + 1) * s);
        ctx.lineTo((rx - rw * 0.2) * s, (ry + rh * 0.5) * s);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(242, 140, 56, 0.38)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    artSteleBase(ctx, s, integ, rimColor) {
      const h = 32 * (0.72 + 0.28 * integ) * s;
      const w = 24 * s;
      ctx.fillStyle = "rgba(8, 3, 15, 0.45)";
      ctx.beginPath();
      ctx.ellipse(5 * s, 5 * s, 16 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1b112a";
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 5 * s);
      ctx.lineTo(-w * 0.44, 5 * s - h);
      ctx.lineTo(w * 0.44, 5 * s - h);
      ctx.lineTo(w * 0.5, 5 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    artSufferingFace(ctx, s, _integ) {
      const cy = -13 * s;
      ctx.strokeStyle = "#f7efe6";
      ctx.fillStyle = "#f7efe6";
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(0, cy, 6.5 * s, 8.2 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-2.4 * s, cy - 2 * s, 1.3 * s, 0, Math.PI * 2);
      ctx.arc(2.4 * s, cy - 2 * s, 1.3 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, cy + 3 * s, 2.2 * s, 3.2 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    artSkull(ctx, s, _integ) {
      const cy = -14 * s;
      ctx.fillStyle = "#f7efe6";
      ctx.beginPath();
      ctx.arc(0, cy - 1 * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-3.5 * s, cy + 3 * s, 7 * s, 3.5 * s);
      ctx.fillStyle = "#1b112a";
      ctx.beginPath();
      ctx.arc(-2.2 * s, cy - 1 * s, 1.6 * s, 0, Math.PI * 2);
      ctx.arc(2.2 * s, cy - 1 * s, 1.6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    artTrefoil(ctx, s, drifted, timeSec) {
      const cy = -13 * s;
      if (drifted) {
        const glow = 0.7 + 0.3 * Math.sin(timeSec * 4);
        ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
        for (let i = 0; i < 6; i++) {
          const a = Math.PI * 2 * i / 6 + timeSec * 0.4;
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(a) * 5 * s,
            cy + Math.sin(a) * 5 * s,
            3.2 * s,
            1.8 * s,
            a,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.fillStyle = "#fffbeb";
        ctx.beginPath();
        ctx.arc(0, cy, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#f97316";
        for (let i = 0; i < 3; i++) {
          const startA = -Math.PI / 2 + i * Math.PI * 2 / 3 - 0.42;
          ctx.beginPath();
          ctx.moveTo(0, cy);
          ctx.arc(0, cy, 7.5 * s, startA, startA + 0.84);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "#1b112a";
        ctx.beginPath();
        ctx.arc(0, cy, 2.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    artDangerRays(ctx, s) {
      const cy = -10 * s;
      ctx.strokeStyle = "#ffb86c";
      ctx.lineWidth = 1.8 * s;
      const angles = [-2.4, -1.9, -1.57, -1.24, -0.74];
      for (const a of angles) {
        ctx.beginPath();
        ctx.moveTo(0, cy + 4 * s);
        ctx.lineTo(Math.cos(a) * 11 * s, cy + 4 * s + Math.sin(a) * 13 * s);
        ctx.stroke();
      }
    }
    artForbiddenHand(ctx, s) {
      const cy = -13 * s;
      ctx.fillStyle = "#f7efe6";
      ctx.fillRect(-4 * s, cy - 1 * s, 8 * s, 7 * s);
      for (let i = -3; i <= 3; i += 2) {
        ctx.fillRect((i - 0.6) * s, cy - 7 * s, 1.3 * s, 6 * s);
      }
      ctx.strokeStyle = "#e84855";
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(-7 * s, cy - 7 * s);
      ctx.lineTo(7 * s, cy + 7 * s);
      ctx.stroke();
    }
    artStoryStone(ctx, s, timeSec) {
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 2.4);
      ctx.strokeStyle = `rgba(76, 201, 176, ${0.5 + 0.35 * pulse})`;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.ellipse(0, 2 * s, 18 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#1b2638";
      ctx.strokeStyle = "#4cc9b0";
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(-7 * s, 4 * s);
      ctx.lineTo(-4 * s, -22 * s);
      ctx.lineTo(4 * s, -22 * s);
      ctx.lineTo(7 * s, 4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = `rgba(94, 234, 212, ${0.45 * pulse})`;
      ctx.beginPath();
      ctx.ellipse(0, -14 * s - pulse * 4 * s, 10 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    artChantBeacon(ctx, s, timeSec, integ) {
      const h = 38 * (0.75 + 0.25 * integ) * s;
      ctx.fillStyle = "#161124";
      ctx.strokeStyle = "#5eead4";
      ctx.lineWidth = 1.4 * s;
      ctx.fillRect(-9 * s, 4 * s - h, 6 * s, h);
      ctx.strokeRect(-9 * s, 4 * s - h, 6 * s, h);
      ctx.fillRect(2 * s, 4 * s - h * 0.8, 6 * s, h * 0.8);
      ctx.strokeRect(2 * s, 4 * s - h * 0.8, 6 * s, h * 0.8);
      const phase = timeSec * 1.8 % 1;
      ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - phase) * 0.7})`;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.arc(4 * s, 4 * s - h * 0.75, (8 + phase * 18) * s, -0.8, 0.8);
      ctx.stroke();
    }
    artBoundaryCairn(ctx, s, timeSec) {
      const pulse = 0.6 + 0.4 * Math.sin(timeSec * 2.2);
      ctx.fillStyle = "#1a1228";
      ctx.strokeStyle = "#5eead4";
      ctx.lineWidth = 1.2 * s;
      const tiers = [
        { y: 4, rx: 11, ry: 5 },
        { y: -3, rx: 8, ry: 4 },
        { y: -9, rx: 5, ry: 3 }
      ];
      for (const t of tiers) {
        ctx.beginPath();
        ctx.ellipse(0, t.y * s, t.rx * s, t.ry * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(94, 234, 212, ${pulse})`;
      ctx.beginPath();
      ctx.arc(0, -14 * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    drawVisitor(ctx, v, timeSec) {
      const pt = this.gridToScreen(v.x + 0.5, v.y + 0.5);
      const s = this.layout.tileW / 80;
      const bob = Math.abs(Math.sin(timeSec * 7 + v.id)) * 3 * s;
      ctx.save();
      ctx.translate(pt.x, pt.y - bob);
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(0, 4 * s + bob, 8 * s, 3.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      const cloakColor = v.state === "digging" ? "#e84855" : v.state === "fleeing" ? "#4cc9b0" : "#fbbf24";
      ctx.fillStyle = cloakColor;
      ctx.beginPath();
      ctx.moveTo(-6 * s, 3 * s);
      ctx.lineTo(-3 * s, -12 * s);
      ctx.lineTo(3 * s, -12 * s);
      ctx.lineTo(6 * s, 3 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff4e6";
      ctx.beginPath();
      ctx.arc(0, -16 * s, 3.8 * s, 0, Math.PI * 2);
      ctx.fill();
      const badgeY = -28 * s;
      ctx.font = `700 ${Math.max(10, Math.round(11 * s))}px "Chakra Petch", sans-serif`;
      const tw = ctx.measureText(v.badge).width + 10;
      ctx.fillStyle = "rgba(18, 10, 30, 0.9)";
      ctx.strokeStyle = cloakColor;
      ctx.lineWidth = 1.2;
      ctx.fillRect(-tw * 0.5, badgeY - 9, tw, 18);
      ctx.strokeRect(-tw * 0.5, badgeY - 9, tw, 18);
      ctx.fillStyle = "#fff6ec";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(v.badge, 0, badgeY);
      ctx.restore();
    }
    drawParticles(ctx) {
      for (const p of this.dust) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(p.x * this.width, p.y * this.height, p.size * 2.2, p.size * 0.7);
      }
      ctx.globalAlpha = 1;
      for (const fp of this.fxParticles) {
        ctx.fillStyle = fp.color;
        ctx.globalAlpha = fp.alpha;
        ctx.beginPath();
        ctx.arc(fp.x, fp.y, fp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  };

  // src/sim.ts
  var DeepTimeSimulation = class {
    scenario = SCENARIOS[0];
    tiles = /* @__PURE__ */ new Map();
    budgetSpent = 0;
    vaultIntegrity = 100;
    currentEraIndex = -1;
    currentYear = 0;
    eraTimer = 0;
    simSpeed = 1;
    isSimulating = false;
    visitors = [];
    eraLogs = [];
    lastScore = 0;
    lastPassed = false;
    lastTip = "";
    nextVisitorId = 1;
    eraBreaches = 0;
    eraFlees = 0;
    eraDuration = 4.2;
    // seconds per era at 1x speed
    get gridSize() {
      return this.scenario.gridSize;
    }
    get vaultCol() {
      return Math.floor(this.scenario.gridSize / 2);
    }
    get vaultRow() {
      return Math.floor(this.scenario.gridSize / 2);
    }
    get budgetRemaining() {
      return Math.max(0, this.scenario.budget - this.budgetSpent);
    }
    key(col, row) {
      return `${col},${row}`;
    }
    isVaultCell(col, row) {
      return col === this.vaultCol && row === this.vaultRow;
    }
    isPerimeterCell(col, row) {
      return col === 0 || row === 0 || col === this.gridSize - 1 || row === this.gridSize - 1;
    }
    loadScenario(siteId) {
      const found = SCENARIOS.find((s) => s.id === siteId) ?? SCENARIOS[0];
      this.scenario = found;
      this.clearGrid();
    }
    clearGrid() {
      this.tiles.clear();
      this.budgetSpent = 0;
      this.resetSimulationState();
    }
    resetSimulationState() {
      this.vaultIntegrity = 100;
      this.currentEraIndex = -1;
      this.currentYear = 0;
      this.eraTimer = 0;
      this.isSimulating = false;
      this.visitors = [];
      this.eraLogs = [];
      this.eraBreaches = 0;
      this.eraFlees = 0;
      for (const tile of this.tiles.values()) {
        tile.integrity = 1;
        tile.drifted = false;
      }
    }
    placeTile(col, row, tileId, nowMs) {
      if (this.isSimulating) return false;
      if (col < 0 || row < 0 || col >= this.gridSize || row >= this.gridSize) return false;
      if (this.isVaultCell(col, row)) return false;
      const def = TILES[tileId];
      const k = this.key(col, row);
      const existing = this.tiles.get(k);
      if (existing) {
        if (existing.id === tileId) return false;
        const refund = TILES[existing.id].cost;
        if (this.budgetRemaining + refund < def.cost) return false;
        this.budgetSpent = this.budgetSpent - refund + def.cost;
      } else {
        if (this.budgetRemaining < def.cost) return false;
        this.budgetSpent += def.cost;
      }
      this.tiles.set(k, {
        id: tileId,
        col,
        row,
        integrity: 1,
        drifted: false,
        placedAt: nowMs
      });
      return true;
    }
    removeTile(col, row) {
      if (this.isSimulating) return false;
      const k = this.key(col, row);
      const existing = this.tiles.get(k);
      if (!existing) return false;
      this.budgetSpent = Math.max(0, this.budgetSpent - TILES[existing.id].cost);
      this.tiles.delete(k);
      return true;
    }
    isShieldedByMonolith(col, row) {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      for (const [dc, dr] of dirs) {
        const neighbor = this.tiles.get(this.key(col + dc, row + dr));
        if (neighbor && TILES[neighbor.id].shieldsAdjacent && neighbor.integrity > 0.25) {
          return true;
        }
      }
      return false;
    }
    /**
     * Computes current psychological & durability metrics for the site,
     * accounting for erosion, language loss, monolith shielding,
     * perimeter taboo rings, and the Pharaoh's Tomb over-monumentalizing trap.
     */
    evaluateMetrics(languageLossOverride) {
      const era = this.currentEraIndex >= 0 ? ERAS[this.currentEraIndex] : null;
      const langLoss = languageLossOverride ?? (era ? era.languageLoss : 0);
      let rawDread = 0;
      let rawAllure = 0;
      let rawOral = 0;
      let totalClarity = 0;
      let clarityCount = 0;
      let monolithCount = 0;
      let perimeterCairns = 0;
      let shieldedCount = 0;
      let driftedTrefoils = 0;
      for (const tile of this.tiles.values()) {
        const def = TILES[tile.id];
        if (def.oral > 0) {
          rawOral += def.oral * tile.integrity;
        }
        if (tile.id === "monolith") monolithCount++;
        if (tile.id === "boundary" && this.isPerimeterCell(tile.col, tile.row)) {
          perimeterCairns++;
        }
      }
      const ringBonus = perimeterCairns >= 4;
      if (ringBonus) {
        rawOral += 16;
        rawDread += 10;
      }
      const oralFidelity = Math.max(0, Math.min(100, Math.round(rawOral)));
      const oralPreservation = oralFidelity / 100 * 0.35;
      for (const tile of this.tiles.values()) {
        const def = TILES[tile.id];
        const effIntegrity = Math.max(0.05, tile.integrity);
        const baseSurvival = def.culturalSurvival / 100;
        const survivalFactor = Math.min(
          1,
          1 - langLoss * Math.max(0, 1 - baseSurvival - oralPreservation)
        );
        if (def.category === "pictogram" && this.isShieldedByMonolith(tile.col, tile.row)) {
          shieldedCount++;
        }
        if (tile.drifted && def.driftToAllure) {
          rawDread += def.dread * 0.12 * effIntegrity;
          rawAllure += (def.allure + def.driftToAllure) * effIntegrity;
          driftedTrefoils++;
        } else {
          rawDread += def.dread * effIntegrity * survivalFactor;
          rawAllure += def.allure * effIntegrity;
        }
        totalClarity += survivalFactor * effIntegrity * 100;
        clarityCount++;
      }
      const pharaohPenalty = monolithCount >= 4;
      if (pharaohPenalty) {
        rawAllure += (monolithCount - 3) * 11;
      }
      const scaledAllure = rawAllure > 0 ? rawAllure * this.scenario.curiosityMultiplier : rawAllure;
      const dread = Math.max(0, Math.min(100, Math.round(rawDread)));
      const allure = Math.max(0, Math.min(100, Math.round(scaledAllure)));
      const clarity = clarityCount > 0 ? Math.round(totalClarity / clarityCount) : 0;
      return {
        dread,
        allure,
        oral: oralFidelity,
        clarity,
        shieldedCount,
        ringBonus,
        pharaohPenalty,
        driftedTrefoils
      };
    }
    startSimulation(callbacks) {
      this.resetSimulationState();
      this.isSimulating = true;
      this.beginEra(0, callbacks);
    }
    beginEra(eraIdx, callbacks) {
      this.currentEraIndex = eraIdx;
      const era = ERAS[eraIdx];
      this.currentYear = era.year;
      this.eraTimer = 0;
      this.eraBreaches = 0;
      this.eraFlees = 0;
      this.visitors = [];
      for (const tile of this.tiles.values()) {
        const def = TILES[tile.id];
        const durFactor = (100 - def.durability) / 100;
        let shieldMult = 1;
        if (def.category === "pictogram" && this.isShieldedByMonolith(tile.col, tile.row)) {
          shieldMult = 0.65;
        }
        const wear = era.erosionStep * (0.45 + durFactor * 2.1) * this.scenario.erosionMultiplier * shieldMult;
        tile.integrity = Math.max(0.12, tile.integrity - wear);
        if (def.driftToAllure && era.languageLoss >= 0.5) {
          tile.drifted = true;
        }
      }
      const count = era.visitorCount;
      for (let i = 0; i < count; i++) {
        const side = i % 4;
        let sx = 0;
        let sy = 0;
        const span = this.gridSize - 1;
        const offset = Math.max(1, Math.min(span - 1, Math.floor(span / (count + 1) * (i + 1))));
        if (side === 0) {
          sx = offset;
          sy = -0.4;
        } else if (side === 1) {
          sx = span + 0.4;
          sy = offset;
        } else if (side === 2) {
          sx = span - offset;
          sy = span + 0.4;
        } else {
          sx = -0.4;
          sy = span - offset;
        }
        const angle = Math.atan2(this.vaultRow - sy, this.vaultCol - sx);
        const evalDist = 1.15;
        this.visitors.push({
          id: this.nextVisitorId++,
          x: sx,
          y: sy,
          startX: sx,
          startY: sy,
          targetX: this.vaultCol - Math.cos(angle) * evalDist,
          targetY: this.vaultRow - Math.sin(angle) * evalDist,
          state: "approaching",
          timer: 0,
          badge: "?",
          eraIndex: eraIdx,
          hasDamaged: false
        });
      }
      callbacks.onEraStart(era);
    }
    update(dtSeconds, callbacks) {
      if (!this.isSimulating || this.currentEraIndex < 0) return;
      const scaledDt = dtSeconds * this.simSpeed;
      this.eraTimer += scaledDt;
      const era = ERAS[this.currentEraIndex];
      const metrics = this.evaluateMetrics();
      const effectiveDeterrence = metrics.dread + metrics.oral * 0.58;
      const effectiveTemptation = era.baseCuriosity * this.scenario.curiosityMultiplier + metrics.allure * 0.88;
      const willFlee = effectiveDeterrence >= effectiveTemptation;
      for (const v of this.visitors) {
        if (v.state === "approaching") {
          const dx = v.targetX - v.x;
          const dy = v.targetY - v.y;
          const dist = Math.hypot(dx, dy);
          const speed = 2.1 * scaledDt;
          if (dist <= speed + 0.05) {
            v.x = v.targetX;
            v.y = v.targetY;
            v.state = "evaluating";
            v.timer = 0.65;
            v.badge = metrics.oral >= 28 ? "\u{1F5E3}\uFE0F" : "\u2753";
          } else {
            v.x += dx / dist * speed;
            v.y += dy / dist * speed;
          }
        } else if (v.state === "evaluating") {
          v.timer -= scaledDt;
          if (v.timer <= 0) {
            if (willFlee) {
              v.state = "fleeing";
              v.badge = metrics.oral >= 35 ? "\u{1F5E3}\uFE0F Taboo!" : "\u{1F631} Flee!";
              this.eraFlees++;
              callbacks.onVisitorFlee(v);
            } else {
              v.state = "digging";
              v.badge = "\u26CF\uFE0F Dig!";
              v.targetX = this.vaultCol;
              v.targetY = this.vaultRow;
            }
          }
        } else if (v.state === "fleeing") {
          const dx = v.startX - v.x;
          const dy = v.startY - v.y;
          const dist = Math.hypot(dx, dy);
          const speed = 3 * scaledDt;
          if (dist > 0.05) {
            v.x += dx / dist * speed;
            v.y += dy / dist * speed;
          }
        } else if (v.state === "digging") {
          const dx = v.targetX - v.x;
          const dy = v.targetY - v.y;
          const dist = Math.hypot(dx, dy);
          const speed = 1.6 * scaledDt;
          if (dist > 0.25) {
            v.x += dx / dist * speed;
            v.y += dy / dist * speed;
          } else if (!v.hasDamaged) {
            v.hasDamaged = true;
            const damage = Math.max(12, Math.min(28, Math.round((effectiveTemptation - effectiveDeterrence) * 0.45 + 14)));
            this.vaultIntegrity = Math.max(0, this.vaultIntegrity - damage);
            this.eraBreaches++;
            callbacks.onVaultBreach(v, damage);
          }
        }
      }
      if (this.eraTimer >= this.eraDuration || this.vaultIntegrity <= 0) {
        const breached = this.eraBreaches > 0;
        let logText = "";
        if (!breached) {
          logText = metrics.oral >= 30 ? `${era.visitorName} recognized the dread warnings and passed down the local taboo without digging.` : `${era.visitorName} felt intense dread from the stark desert structures and retreated safely.`;
        } else if (metrics.driftedTrefoils > 0 && era.index >= 1) {
          logText = `${era.visitorName} mistook the drifted Radiation Trefoils for mysterious treasure crests and dug into the vault!`;
        } else if (metrics.pharaohPenalty) {
          logText = `${era.visitorName} thought the grand monoliths marked a royal pharaoh's tomb and excavated the site!`;
        } else {
          logText = `${era.visitorName} weren't deterred enough (Dread ${metrics.dread} vs Allure ${metrics.allure}) and breached the vault!`;
        }
        this.eraLogs.push({
          eraYear: era.year,
          eraLabel: era.label,
          visitorName: era.visitorName,
          breached,
          text: logText
        });
        if (this.vaultIntegrity <= 0 || this.currentEraIndex >= ERAS.length - 1) {
          this.finishSimulation(callbacks);
        } else {
          this.beginEra(this.currentEraIndex + 1, callbacks);
        }
      }
    }
    finishSimulation(callbacks) {
      this.isSimulating = false;
      const finalMetrics = this.evaluateMetrics(1);
      const passed = this.vaultIntegrity >= 50;
      const sealScore = this.vaultIntegrity * 6;
      const psychScore = Math.max(0, finalMetrics.dread * 3 + finalMetrics.oral * 2 - finalMetrics.allure * 2);
      const efficiencyBonus = passed ? this.budgetRemaining * 2 : 0;
      const score = Math.max(0, Math.round(sealScore + psychScore + efficiencyBonus));
      let tip = "";
      if (passed && this.vaultIntegrity === 100) {
        tip = "Masterwork of Deep-Time Semiotics! Your blend of hostile terrain, universal human warnings, and oral folklore kept the vault untouched for 10,000 years.";
      } else if (passed) {
        tip = "The vault survived 10,000 years with minor excavation scares. Try adding Taboo Cairns along the outer rim or Rubble Fields to reduce Allure even further.";
      } else if (finalMetrics.driftedTrefoils > 0) {
        tip = "Watch out for Cultural Drift! Modern Radiation Trefoils lose meaning after Year 1,000 and attract treasure hunters. Replace them with Suffering Faces or Landscape of Thorns.";
      } else if (finalMetrics.pharaohPenalty) {
        tip = "Pharaoh's Tomb Trap! Four or more Obsidian Monoliths look like a royal temple. Swap some monoliths for Rubble Fields, Sunken Trenches, and Landscape of Thorns.";
      } else if (finalMetrics.oral < 24) {
        tip = "Your stone warnings eroded over 10,000 years without enough Oral Folklore to keep the legend alive. Add Oral Story Stones or a perimeter ring of Taboo Cairns!";
      } else {
        tip = "Your Dread wasn't strong enough to deter far-future excavators. Combine Landscape of Thorns, Suffering Face pictograms, and Oral Story Stones around the vault.";
      }
      this.lastPassed = passed;
      this.lastScore = score;
      this.lastTip = tip;
      callbacks.onSimulationComplete(passed, score, tip);
    }
  };

  // src/ui.ts
  var GameUI = class {
    uiRoot = document.getElementById("ui-root");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    siteSelect = document.getElementById("site-select");
    budgetVal = document.getElementById("budget-val");
    valDread = document.getElementById("val-dread");
    barDread = document.getElementById("bar-dread");
    valAllure = document.getElementById("val-allure");
    barAllure = document.getElementById("bar-allure");
    valOral = document.getElementById("val-oral");
    barOral = document.getElementById("bar-oral");
    valVault = document.getElementById("val-vault");
    barVault = document.getElementById("bar-vault");
    btnGuide = document.getElementById("btn-guide");
    btnMute = document.getElementById("btn-mute");
    btnSpeed = document.getElementById("btn-speed");
    btnReset = document.getElementById("btn-reset");
    btnSimulate = document.getElementById("btn-simulate");
    tutBanner = document.getElementById("tutorial-banner");
    tutStepTag = document.getElementById("tut-step-tag");
    tutText = document.getElementById("tut-text");
    btnTutSkip = document.getElementById("btn-tut-skip");
    eraBanner = document.getElementById("era-banner");
    eraYear = document.getElementById("era-year");
    eraDesc = document.getElementById("era-desc");
    catTabsEl = document.getElementById("cat-tabs");
    toolStrip = document.getElementById("tool-strip");
    tipTitle = document.getElementById("tip-title");
    tipDesc = document.getElementById("tip-desc");
    tipStats = document.getElementById("tip-stats");
    conceptModal = document.getElementById("concept-modal");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptReal = document.getElementById("concept-real");
    btnConceptOk = document.getElementById("btn-concept-ok");
    guideModal = document.getElementById("guide-modal");
    guideList = document.getElementById("guide-list");
    btnGuideClose = document.getElementById("btn-guide-close");
    reportModal = document.getElementById("report-modal");
    reportVerdict = document.getElementById("report-verdict");
    reportSummary = document.getElementById("report-summary");
    rVault = document.getElementById("r-vault");
    rDread = document.getElementById("r-dread");
    rAllure = document.getElementById("r-allure");
    rScore = document.getElementById("r-score");
    reportLogs = document.getElementById("report-logs");
    reportTip = document.getElementById("report-tip");
    btnReportRevise = document.getElementById("btn-report-revise");
    btnReportNext = document.getElementById("btn-report-next");
    handlers;
    activeCategory = "architecture";
    activeTool = "thorns";
    tutorialHighlightTool;
    constructor(handlers) {
      this.handlers = handlers;
      this.populateSites([0]);
      this.populateFieldGuide();
      this.bindEvents();
      this.renderToolStrip();
      this.updateTooltip("thorns");
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.handlers.onStartMission());
      this.siteSelect.addEventListener("change", () => {
        this.handlers.onSelectSite(Number(this.siteSelect.value));
      });
      this.btnSimulate.addEventListener("click", () => this.handlers.onSimulate());
      this.btnSpeed.addEventListener("click", () => this.handlers.onToggleSpeed());
      this.btnReset.addEventListener("click", () => this.handlers.onResetGrid());
      this.btnMute.addEventListener("click", () => this.handlers.onToggleMute());
      this.btnTutSkip.addEventListener("click", () => this.handlers.onSkipTutorial());
      this.btnConceptOk.addEventListener("click", () => {
        this.dismissConceptModal();
      });
      this.btnGuide.addEventListener("click", () => {
        this.guideModal.classList.remove("hidden");
        this.syncUiRootVisibility();
      });
      this.btnGuideClose.addEventListener("click", () => {
        this.guideModal.classList.add("hidden");
        this.syncUiRootVisibility();
      });
      this.btnReportRevise.addEventListener("click", () => {
        this.reportModal.classList.add("hidden");
        this.syncUiRootVisibility();
        this.handlers.onReportRevise();
      });
      this.btnReportNext.addEventListener("click", () => {
        this.reportModal.classList.add("hidden");
        this.syncUiRootVisibility();
        this.handlers.onReportNextSite();
      });
      this.catTabsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".cat-tab");
        if (!btn) return;
        const cat = btn.dataset.cat;
        this.setCategory(cat);
        this.handlers.onSelectCategory(cat);
      });
    }
    populateSites(unlockedIds, activeId = 0) {
      this.siteSelect.innerHTML = "";
      for (const s of SCENARIOS) {
        const opt = document.createElement("option");
        opt.value = String(s.id);
        const locked = !unlockedIds.includes(s.id);
        opt.textContent = locked ? `${s.name} (Locked)` : s.name;
        opt.disabled = locked;
        if (s.id === activeId) opt.selected = true;
        this.siteSelect.appendChild(opt);
      }
    }
    populateFieldGuide() {
      this.guideList.innerHTML = "";
      for (const concept of Object.values(CONCEPTS)) {
        const div = document.createElement("div");
        div.className = "guide-entry";
        div.innerHTML = `
        <h4>${concept.title}</h4>
        <p>${concept.body}</p>
        <p style="margin-top:5px;color:#5eead4;"><strong>Real World:</strong> ${concept.realWorld}</p>
      `;
        this.guideList.appendChild(div);
      }
    }
    hideTitle() {
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.uiRoot.classList.add("hidden");
    }
    setCategory(cat) {
      this.activeCategory = cat;
      const tabs = this.catTabsEl.querySelectorAll(".cat-tab");
      tabs.forEach((t) => {
        t.classList.toggle("active", t.dataset.cat === cat);
      });
      if (cat === "erase") {
        this.activeTool = "erase";
        this.handlers.onSelectTool("erase");
        this.updateTooltip("erase");
      } else {
        const first = TILE_LIST.find((t) => t.category === cat);
        if (first) {
          this.activeTool = first.id;
          this.handlers.onSelectTool(first.id);
          this.updateTooltip(first.id);
        }
      }
      this.renderToolStrip();
    }
    selectTool(tool) {
      this.activeTool = tool;
      if (tool === "erase") {
        this.activeCategory = "erase";
      } else {
        this.activeCategory = TILES[tool].category;
      }
      const tabs = this.catTabsEl.querySelectorAll(".cat-tab");
      tabs.forEach((t) => {
        t.classList.toggle("active", t.dataset.cat === this.activeCategory);
      });
      this.renderToolStrip();
      this.updateTooltip(tool);
    }
    renderToolStrip() {
      this.toolStrip.innerHTML = "";
      if (this.activeCategory === "erase") {
        const btn = document.createElement("button");
        btn.className = "tool-btn selected";
        btn.innerHTML = `<span class="tool-name">Demolish / Refund</span><span class="tool-cost">100% Refund</span>`;
        btn.addEventListener("click", () => {
          this.activeTool = "erase";
          this.handlers.onSelectTool("erase");
          this.updateTooltip("erase");
        });
        this.toolStrip.appendChild(btn);
        return;
      }
      const tools = TILE_LIST.filter((t) => t.category === this.activeCategory);
      for (const def of tools) {
        const btn = document.createElement("button");
        const isSel = this.activeTool === def.id;
        const isPulse = this.tutorialHighlightTool === def.id;
        btn.className = `tool-btn${isSel ? " selected" : ""}${isPulse ? " tutorial-pulse" : ""}`;
        btn.innerHTML = `<span class="tool-name">${def.shortName}</span><span class="tool-cost">Cost ${def.cost}</span>`;
        btn.addEventListener("click", () => {
          this.activeTool = def.id;
          this.handlers.onSelectTool(def.id);
          this.renderToolStrip();
          this.updateTooltip(def.id);
        });
        this.toolStrip.appendChild(btn);
      }
    }
    updateTooltip(tool) {
      if (tool === "erase") {
        this.tipTitle.textContent = "Clear Tile";
        this.tipDesc.textContent = "Tap or click any placed structure to remove it and refund its full budget cost.";
        this.tipStats.innerHTML = "";
        return;
      }
      const d = TILES[tool];
      this.tipTitle.textContent = d.name;
      this.tipDesc.textContent = d.description;
      const allureLabel = d.allure < 0 ? `Allure ${d.allure}` : `Allure +${d.allure}`;
      this.tipStats.innerHTML = `
      <span class="stat-dread">Dread +${d.dread}</span>
      <span class="stat-allure">${allureLabel}</span>
      ${d.oral > 0 ? `<span class="stat-oral">Oral +${d.oral}</span>` : ""}
      <span class="stat-dur">Durability ${d.durability}%</span>
    `;
    }
    updateHud(budgetRemaining, metrics, vaultIntegrity, isSimulating) {
      this.budgetVal.textContent = String(budgetRemaining);
      this.valDread.textContent = String(metrics.dread);
      this.barDread.style.width = `${metrics.dread}%`;
      this.valAllure.textContent = String(metrics.allure);
      this.barAllure.style.width = `${metrics.allure}%`;
      this.valOral.textContent = String(metrics.oral);
      this.barOral.style.width = `${metrics.oral}%`;
      this.valVault.textContent = `${vaultIntegrity}%`;
      this.barVault.style.width = `${vaultIntegrity}%`;
      this.barVault.classList.toggle("danger", vaultIntegrity < 60);
      this.btnSimulate.disabled = isSimulating;
      this.btnReset.disabled = isSimulating;
      this.siteSelect.disabled = isSimulating;
    }
    setSpeedLabel(speed) {
      this.btnSpeed.textContent = `${speed}x`;
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "SFX: OFF" : "SFX: ON";
    }
    updateTutorial(stepIndex) {
      if (stepIndex === null || stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
        this.tutBanner.classList.add("hidden");
        this.tutorialHighlightTool = void 0;
        this.btnSimulate.classList.remove("tutorial-pulse");
        this.renderToolStrip();
        return;
      }
      const step = TUTORIAL_STEPS[stepIndex];
      this.tutBanner.classList.remove("hidden");
      this.tutStepTag.textContent = step.title;
      this.tutText.textContent = step.instruction;
      this.tutorialHighlightTool = step.highlightTool;
      this.btnSimulate.classList.toggle("tutorial-pulse", Boolean(step.highlightSimulate));
      this.renderToolStrip();
    }
    showEraBanner(era) {
      if (!era) {
        this.eraBanner.classList.add("hidden");
        return;
      }
      this.eraBanner.classList.remove("hidden");
      this.eraYear.textContent = `YEAR ${era.year.toLocaleString()}`;
      this.eraDesc.textContent = `${era.visitorName} arrive \u2014 ${era.summary}`;
    }
    syncUiRootVisibility() {
      const titleVisible = !this.titleOverlay.classList.contains("hidden");
      const modalOpen = this.isModalOpen();
      this.uiRoot.classList.toggle("hidden", titleVisible || modalOpen);
    }
    dismissConceptModal() {
      if (this.conceptModal.classList.contains("hidden")) return;
      this.conceptModal.classList.add("hidden");
      this.syncUiRootVisibility();
      this.handlers.onConceptDismiss();
    }
    showConceptPopup(id) {
      const c = CONCEPTS[id];
      this.conceptTag.textContent = c.tag;
      this.conceptTitle.textContent = c.title;
      this.conceptBody.textContent = c.body;
      this.conceptReal.textContent = c.realWorld;
      this.conceptModal.classList.remove("hidden");
      this.syncUiRootVisibility();
    }
    isModalOpen() {
      return !this.conceptModal.classList.contains("hidden") || !this.guideModal.classList.contains("hidden") || !this.reportModal.classList.contains("hidden");
    }
    showReport(passed, vaultIntegrity, metrics, score, logs, tip, hasNextSite) {
      this.reportVerdict.textContent = passed ? "VAULT SEALED FOR 10,000 YEARS" : "CONTAINMENT BREACHED";
      this.reportVerdict.className = `report-verdict ${passed ? "verdict-pass" : "verdict-fail"}`;
      this.reportSummary.textContent = passed ? "Your deep-time warning outlasted language loss and cultural drift. Future inhabitants respected the taboo and left the nuclear vault sealed." : "Future explorers misunderstood or ignored the warnings and dug into the buried vault. Study the era log below and revise your design!";
      this.rVault.textContent = `${vaultIntegrity}%`;
      this.rDread.textContent = String(metrics.dread);
      this.rAllure.textContent = String(metrics.allure);
      this.rScore.textContent = String(score);
      this.reportLogs.innerHTML = "";
      for (const log of logs) {
        const div = document.createElement("div");
        div.className = `era-log-item${log.breached ? " breach" : ""}`;
        div.innerHTML = `<strong>Year ${log.eraYear.toLocaleString()} (${log.visitorName}):</strong> ${log.text}`;
        this.reportLogs.appendChild(div);
      }
      this.reportTip.textContent = tip;
      this.btnReportNext.style.display = passed && hasNextSite ? "inline-block" : "none";
      this.reportModal.classList.remove("hidden");
      this.syncUiRootVisibility();
    }
  };

  // src/main.ts
  var SAVE_KEY = "deeptime_warning_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    unlockedSites: [0],
    seenConcepts: [],
    tutorialDone: false
  };
  var DeepTimeGame = class {
    canvas;
    renderer;
    sim;
    sound;
    ui;
    screen = "title";
    selectedTool = "thorns";
    paused = false;
    timeSec = 0;
    lastRafMs = 0;
    rafId = 0;
    save = structuredClone(DEFAULT_SAVE);
    tutorialStep = 0;
    conceptQueue = [];
    activeConcept = null;
    isPointerDown = false;
    lastPaintedCell = "";
    gamepadCursor = { col: 3, row: 2, cooldown: 0 };
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.sim = new DeepTimeSimulation();
      this.renderer = new DesertTwilightRenderer(this.canvas);
      this.sound = new SoundEngine();
      this.ui = new GameUI({
        onStartMission: () => this.startMission(),
        onSelectSite: (id) => this.selectSite(id),
        onSelectTool: (tool) => {
          this.selectedTool = tool;
          this.sound.unlockAndStartBgm();
          this.sound.playClick();
        },
        onSelectCategory: () => {
          this.sound.unlockAndStartBgm();
          this.sound.playClick();
        },
        onSimulate: () => this.runSimulation(),
        onToggleSpeed: () => this.toggleSpeed(),
        onResetGrid: () => this.resetGrid(),
        onToggleMute: () => {
          const muted = this.sound.toggleMute();
          this.ui.setMuteLabel(muted);
        },
        onSkipTutorial: () => this.completeTutorial(),
        onConceptDismiss: () => {
          this.sound.playClick();
          this.activeConcept = null;
          this.pumpConceptQueue();
        },
        onReportRevise: () => {
          this.sound.playClick();
          this.sim.resetSimulationState();
          this.screen = "playing";
          this.ui.showEraBanner(null);
          this.syncHud();
        },
        onReportNextSite: () => {
          this.sound.playClick();
          const nextId = Math.min(SCENARIOS.length - 1, this.sim.scenario.id + 1);
          this.selectSite(nextId);
        }
      });
      this.bindInputEvents();
      this.registerWindowHandle();
      void this.bootstrap();
    }
    async bootstrap() {
      await document.fonts.ready;
      await this.sound.init();
      this.ui.setMuteLabel(this.sound.isMuted());
      const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
      if (loaded && typeof loaded === "object") {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
          unlockedSites: Array.isArray(loaded.unlockedSites) && loaded.unlockedSites.length > 0 ? loaded.unlockedSites : [0],
          seenConcepts: Array.isArray(loaded.seenConcepts) ? loaded.seenConcepts : [],
          tutorialDone: Boolean(loaded.tutorialDone)
        };
      }
      this.ui.populateSites(this.save.unlockedSites, this.sim.scenario.id);
      this.tutorialStep = this.save.tutorialDone ? null : 0;
      registerAutoSave(() => this.save, { intervalMs: 12e3, key: SAVE_KEY });
      this.handleResize();
      this.syncHud();
      this.lastRafMs = performance.now();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    bindInputEvents() {
      window.addEventListener("resize", () => this.handleResize());
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing" || this.ui.isModalOpen()) return;
        this.sound.unlockAndStartBgm();
        this.isPointerDown = true;
        this.lastPaintedCell = "";
        this.handleCanvasPointer(e.clientX, e.clientY, true);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        this.renderer.hoveredCell = this.renderer.screenToGrid(sx, sy, this.sim.gridSize);
        if (this.isPointerDown && this.screen === "playing" && !this.ui.isModalOpen()) {
          this.handleCanvasPointer(e.clientX, e.clientY, false);
        }
      });
      window.addEventListener("pointerup", () => {
        this.isPointerDown = false;
        this.lastPaintedCell = "";
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.renderer.hoveredCell = null;
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startMission();
          return;
        }
        if (this.ui.isModalOpen()) {
          if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
            e.preventDefault();
            this.ui.dismissConceptModal();
          }
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "1") this.ui.setCategory("architecture");
        else if (e.key === "2") this.ui.setCategory("pictogram");
        else if (e.key === "3") this.ui.setCategory("oral");
        else if (e.key === "4" || e.key === "Backspace" || e.key === "Delete") this.ui.setCategory("erase");
        else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
          this.gamepadCursor.col = Math.min(this.sim.gridSize - 1, this.gamepadCursor.col + 1);
          this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
        } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
          this.gamepadCursor.col = Math.max(0, this.gamepadCursor.col - 1);
          this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
        } else if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") {
          this.gamepadCursor.row = Math.min(this.sim.gridSize - 1, this.gamepadCursor.row + 1);
          this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
        } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") {
          this.gamepadCursor.row = Math.max(0, this.gamepadCursor.row - 1);
          this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
        } else if (e.key === "Enter") {
          this.placeTileAt(this.gamepadCursor.col, this.gamepadCursor.row, this.selectedTool);
        } else if (e.key === " ") {
          e.preventDefault();
          if (this.sim.tiles.size === 0) {
            this.placeTileAt(this.gamepadCursor.col, this.gamepadCursor.row, this.selectedTool);
          } else {
            this.runSimulation();
          }
        } else if (e.key.toLowerCase() === "r") {
          this.resetGrid();
        } else if (e.key.toLowerCase() === "m") {
          const muted = this.sound.toggleMute();
          this.ui.setMuteLabel(muted);
        }
      });
    }
    handleResize() {
      this.renderer.resize(window.innerWidth, window.innerHeight, this.sim.gridSize);
    }
    handleCanvasPointer(clientX, clientY, isClick) {
      const rect = this.canvas.getBoundingClientRect();
      const cell = this.renderer.screenToGrid(
        clientX - rect.left,
        clientY - rect.top,
        this.sim.gridSize
      );
      if (!cell) return;
      const cellKey = `${cell.col},${cell.row}`;
      if (!isClick && cellKey === this.lastPaintedCell) return;
      this.lastPaintedCell = cellKey;
      this.placeTileAt(cell.col, cell.row, this.selectedTool);
    }
    startMission() {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.ui.hideTitle();
      this.screen = "playing";
      this.handleResize();
      this.syncHud();
      if (!this.save.tutorialDone && this.sim.scenario.id === 0) {
        this.tutorialStep = 0;
        this.ui.updateTutorial(0);
      } else {
        this.tutorialStep = null;
        this.ui.updateTutorial(null);
      }
    }
    selectSite(siteId) {
      this.sim.loadScenario(siteId);
      this.screen = "playing";
      this.ui.showEraBanner(null);
      this.ui.populateSites(this.save.unlockedSites, this.sim.scenario.id);
      this.handleResize();
      this.syncHud();
      if (siteId === 2) {
        this.triggerConceptOnce("pharaoh_trap");
      }
    }
    placeTileAt(col, row, tool = this.selectedTool) {
      if (this.screen !== "playing" || this.sim.isSimulating) return false;
      if (tool === "erase") {
        const removed = this.sim.removeTile(col, row);
        if (removed) {
          this.sound.playErase();
          this.renderer.spawnPlacementBurst(col, row, "#e84855");
          this.syncHud();
        }
        return removed;
      }
      const placed = this.sim.placeTile(col, row, tool, performance.now());
      if (!placed) return false;
      const def = TILES[tool];
      if (def.category === "architecture") {
        this.sound.playPlaceArchitecture();
        this.renderer.spawnPlacementBurst(col, row, "#f28c38");
      } else if (def.category === "pictogram") {
        this.sound.playCarvePictogram();
        this.renderer.spawnPlacementBurst(col, row, "#a78bfa");
      } else {
        this.sound.playPlaceOral();
        this.renderer.spawnPlacementBurst(col, row, "#4cc9b0");
      }
      navigator.vibrate?.(12);
      if (def.conceptTrigger) {
        this.triggerConceptOnce(def.conceptTrigger);
      }
      const metrics = this.sim.evaluateMetrics();
      if (metrics.allure >= 32 || metrics.pharaohPenalty) {
        this.triggerConceptOnce("pharaoh_trap");
      }
      this.advanceTutorialOnPlacement(tool);
      this.syncHud();
      return true;
    }
    advanceTutorialOnPlacement(tool) {
      if (this.tutorialStep === null) return;
      if (this.tutorialStep === 0 && tool === "thorns") {
        this.tutorialStep = 1;
        this.ui.setCategory("pictogram");
        this.ui.selectTool("suffering");
        this.selectedTool = "suffering";
        this.ui.updateTutorial(1);
      } else if (this.tutorialStep === 1 && tool === "suffering") {
        this.tutorialStep = 2;
        this.ui.setCategory("oral");
        this.ui.selectTool("story_stone");
        this.selectedTool = "story_stone";
        this.ui.updateTutorial(2);
      } else if (this.tutorialStep === 2 && tool === "story_stone") {
        this.tutorialStep = 3;
        this.ui.updateTutorial(3);
      }
    }
    completeTutorial() {
      this.tutorialStep = null;
      this.save.tutorialDone = true;
      this.ui.updateTutorial(null);
      void saveState(SAVE_KEY, this.save);
    }
    triggerConceptOnce(id) {
      if (this.save.seenConcepts.includes(id)) return;
      this.save.seenConcepts.push(id);
      void saveState(SAVE_KEY, this.save);
      this.conceptQueue.push(id);
      this.pumpConceptQueue();
    }
    pumpConceptQueue() {
      if (this.activeConcept !== null || this.conceptQueue.length === 0) return;
      if (this.screen === "title") return;
      const next = this.conceptQueue.shift();
      this.activeConcept = next;
      this.ui.showConceptPopup(next);
    }
    toggleSpeed() {
      this.sound.playClick();
      this.sim.simSpeed = this.sim.simSpeed === 1 ? 2 : 1;
      this.ui.setSpeedLabel(this.sim.simSpeed);
    }
    resetGrid() {
      if (this.sim.isSimulating) return;
      this.sound.playErase();
      this.sim.clearGrid();
      this.ui.showEraBanner(null);
      this.syncHud();
    }
    runSimulation() {
      if (this.sim.isSimulating || this.screen === "title") return;
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      if (this.tutorialStep === 3) {
        this.completeTutorial();
      }
      this.screen = "simulating";
      this.sim.startSimulation(this.getSimCallbacks());
      this.syncHud();
    }
    getSimCallbacks() {
      return {
        onEraStart: (era) => {
          this.sound.playEraTick(era.index);
          this.ui.showEraBanner(era);
          if (era.index === 1) {
            this.triggerConceptOnce("cultural_drift");
          }
          this.syncHud();
        },
        onVisitorFlee: (v) => {
          this.sound.playVisitorFlee();
          this.renderer.spawnPlacementBurst(Math.round(v.x), Math.round(v.y), "#4cc9b0");
        },
        onVaultBreach: () => {
          this.sound.playDiggerAlert();
          this.renderer.triggerBreachFlash();
          this.renderer.spawnPlacementBurst(this.sim.vaultCol, this.sim.vaultRow, "#e84855");
          navigator.vibrate?.(45);
          this.syncHud();
        },
        onSimulationComplete: (passed, score, tip) => {
          this.screen = "gameover";
          if (passed) {
            this.sound.playVictory();
            const nextSite = this.sim.scenario.id + 1;
            if (nextSite < SCENARIOS.length && !this.save.unlockedSites.includes(nextSite)) {
              this.save.unlockedSites.push(nextSite);
              this.ui.populateSites(this.save.unlockedSites, this.sim.scenario.id);
            }
          } else {
            this.sound.playFail();
          }
          this.save.highScore = Math.max(this.save.highScore, score);
          void saveState(SAVE_KEY, this.save);
          const metrics = this.sim.evaluateMetrics(1);
          this.syncHud();
          this.ui.showReport(
            passed,
            this.sim.vaultIntegrity,
            metrics,
            score,
            this.sim.eraLogs,
            tip,
            this.sim.scenario.id + 1 < SCENARIOS.length
          );
        }
      };
    }
    syncHud() {
      const metrics = this.sim.evaluateMetrics();
      this.ui.updateHud(
        this.sim.budgetRemaining,
        metrics,
        this.sim.vaultIntegrity,
        this.sim.isSimulating
      );
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || this.ui.isModalOpen()) return;
      const pads = navigator.getGamepads?.();
      if (!pads || !pads[0]) return;
      const pad = pads[0];
      this.gamepadCursor.cooldown = Math.max(0, this.gamepadCursor.cooldown - dt);
      if (this.gamepadCursor.cooldown > 0) return;
      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;
      let moved = false;
      if (axX > 0.5 || pad.buttons[15]?.pressed) {
        this.gamepadCursor.col = Math.min(this.sim.gridSize - 1, this.gamepadCursor.col + 1);
        moved = true;
      } else if (axX < -0.5 || pad.buttons[14]?.pressed) {
        this.gamepadCursor.col = Math.max(0, this.gamepadCursor.col - 1);
        moved = true;
      }
      if (axY > 0.5 || pad.buttons[13]?.pressed) {
        this.gamepadCursor.row = Math.min(this.sim.gridSize - 1, this.gamepadCursor.row + 1);
        moved = true;
      } else if (axY < -0.5 || pad.buttons[12]?.pressed) {
        this.gamepadCursor.row = Math.max(0, this.gamepadCursor.row - 1);
        moved = true;
      }
      if (moved) {
        this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
        this.gamepadCursor.cooldown = 0.16;
      }
      if (pad.buttons[0]?.pressed) {
        this.placeTileAt(this.gamepadCursor.col, this.gamepadCursor.row, this.selectedTool);
        this.gamepadCursor.cooldown = 0.22;
      }
    }
    step(dtSeconds) {
      if (this.paused) return;
      const clampedDt = Math.min(0.1, Math.max(0, dtSeconds));
      this.timeSec += clampedDt;
      this.pollGamepad(clampedDt);
      const windBoost = this.sim.isSimulating ? 0.8 + this.sim.currentEraIndex * 0.4 : 0;
      this.renderer.update(clampedDt, windBoost);
      if (this.sim.isSimulating && !this.ui.isModalOpen()) {
        this.sim.update(clampedDt, this.getSimCallbacks());
        this.syncHud();
      }
      this.renderer.render(this.sim, this.timeSec, this.selectedTool);
    }
    loop(nowMs) {
      const dt = (nowMs - this.lastRafMs) / 1e3;
      this.lastRafMs = nowMs;
      this.step(dt);
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    getStateSnapshot() {
      const metrics = this.sim.evaluateMetrics();
      return {
        screen: this.screen === "simulating" ? "playing" : this.screen,
        score: this.sim.lastScore,
        lives: Math.ceil(this.sim.vaultIntegrity / 25),
        siteId: this.sim.scenario.id,
        budgetRemaining: this.sim.budgetRemaining,
        dread: metrics.dread,
        allure: metrics.allure,
        oral: metrics.oral,
        vaultIntegrity: this.sim.vaultIntegrity,
        currentEraIndex: this.sim.currentEraIndex,
        currentYear: this.sim.currentYear,
        tileCount: this.sim.tiles.size,
        tutorialStep: this.tutorialStep ?? -1,
        player: {
          selectedTool: this.selectedTool,
          placedCount: this.sim.tiles.size
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startMission() {
          self.startMission();
        },
        placeTileAt(col, row, tool) {
          return self.placeTileAt(col, row, tool);
        },
        runSimulation() {
          self.runSimulation();
        },
        resetGrid() {
          self.resetGrid();
        }
      };
    }
  };
  new DeepTimeGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3NpbS50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRFbmdpbmUge1xuICBwcml2YXRlIGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC40MixcbiAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdkZWVwdGltZV93YXJuaW5nX211dGVkJyxcbiAgfSk7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9kZXNlcnRfdHdpbGlnaHRfYmdtLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQyLCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgY3R4LnJlc3VtZSgpO1xuICAgIH1cbiAgICByZXR1cm4geyBjdHgsIG91dCB9O1xuICB9XG5cbiAgLyoqIEhlYXZ5IGJhc2FsdCBzdG9uZSB0aHVkIGZvciBmb3JiaWRkaW5nIGFyY2hpdGVjdHVyZSAqL1xuICBwbGF5UGxhY2VBcmNoaXRlY3R1cmUoKTogdm9pZCB7XG4gICAgY29uc3QgaW8gPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDEyNSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIsIG5vdyArIDAuMTYpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjQ1LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE5KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjIpO1xuXG4gICAgLy8gU3VidGxlIGdyaXQgYnVyc3RcbiAgICB0aGlzLm5vaXNlQnVyc3QoY3R4LCBvdXQsIG5vdywgMC4wOCwgNDIwLCAwLjE2KTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBzdG9uZSBjaGlzZWwgY2FydmluZyBmb3IgcGljdG9ncmFtcyAqL1xuICBwbGF5Q2FydmVQaWN0b2dyYW0oKTogdm9pZCB7XG4gICAgY29uc3QgaW8gPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDg4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMzQwLCBub3cgKyAwLjA3KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xKTtcblxuICAgIHRoaXMubm9pc2VCdXJzdChjdHgsIG91dCwgbm93LCAwLjA2LCAyMTAwLCAwLjE0KTtcbiAgfVxuXG4gIC8qKiBSZXNvbmFudCBob2xsb3cgY2hpbWUgZm9yIG9yYWwgZm9sa2xvcmUgYW5jaG9ycyAqL1xuICBwbGF5UGxhY2VPcmFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgZnJlcXMgPSBbMzkyLCA1ODcuMzNdOyAvLyBHNCArIEQ1IGZpZnRoXG4gICAgZm9yIChjb25zdCBmIG9mIGZyZXFzKSB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNDIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC40NSk7XG4gICAgfVxuICB9XG5cbiAgLyoqIENydW1ibGUgc291bmQgZm9yIGVyYXNpbmcgYSB0aWxlICovXG4gIHBsYXlFcmFzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBpbyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICB0aGlzLm5vaXNlQnVyc3QoY3R4LCBvdXQsIG5vdywgMC4xMSwgNjUwLCAwLjE4KTtcbiAgfVxuXG4gIC8qKiBTb2Z0IFVJIGNsaWNrICovXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBpbyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyODAsIG5vdyArIDAuMDQ1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNTUpO1xuICB9XG5cbiAgLyoqIEVyYSB0cmFuc2l0aW9uIGRlZXAtdGltZSB0aWNrICYgcmVzb25hbnQgc3dlZXAgKi9cbiAgcGxheUVyYVRpY2soZXJhSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gMjIwICsgZXJhSW5kZXggKiA1NTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS4yNSwgbm93ICsgMC4yOCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMzgpO1xuICB9XG5cbiAgLyoqIFZpc2l0b3IgZmxlZXMgLyB3YXJuaW5nIHN1Y2NlZWRzIGNoaW1lICovXG4gIHBsYXlWaXNpdG9yRmxlZSgpOiB2b2lkIHtcbiAgICBjb25zdCBpbyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjYwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0NDAsIG5vdyArIDAuMTYpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEzLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE4KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjIpO1xuICB9XG5cbiAgLyoqIERpZ2dlciBhbGVydCBrbGF4b24gd2hlbiB2aXNpdG9ycyBicmVhY2ggJiBkaWcgKi9cbiAgcGxheURpZ2dlckFsZXJ0KCk6IHZvaWQge1xuICAgIGNvbnN0IGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4xNDtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTk1LCB0KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTUwLCB0ICsgMC4xMSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjEzKTtcbiAgICB9XG4gIH1cblxuICAvKiogVmljdG9yeSBjaG9yZDogdmF1bHQgc3RheWVkIHNlYWxlZCBmb3IgMTAsMDAwIHllYXJzICovXG4gIHBsYXlWaWN0b3J5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzI2MS42MywgMzI5LjYzLCAzOTIuMCwgNTIzLjI1XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA5O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC42NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNjgpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIEZhaWwgc3Rpbmc6IGNvbnRhaW5tZW50IGJyZWFjaGVkICovXG4gIHBsYXlGYWlsKCk6IHZvaWQge1xuICAgIGNvbnN0IGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzIyMCwgMTg1LCAxNDYuODNdO1xuICAgIG5vdGVzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMTQ7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC40OCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG5vaXNlQnVyc3QoXG4gICAgY3R4OiBBdWRpb0NvbnRleHQsXG4gICAgb3V0OiBHYWluTm9kZSxcbiAgICBzdGFydFRpbWU6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIGZpbHRlckZyZXE6IG51bWJlcixcbiAgICB2b2x1bWU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBsZW5ndGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyYXRpb24pKTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGxlbmd0aCwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogKDEgLSBpIC8gbGVuZ3RoKTtcbiAgICB9XG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWZmZXI7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZmlsdGVyRnJlcSwgc3RhcnRUaW1lKTtcbiAgICBmaWx0ZXIuUS5zZXRWYWx1ZUF0VGltZSgxLjIsIHN0YXJ0VGltZSk7XG5cbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBzdGFydFRpbWUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydFRpbWUgKyBkdXJhdGlvbik7XG5cbiAgICBzcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIHNyYy5zdGFydChzdGFydFRpbWUpO1xuICAgIHNyYy5zdG9wKHN0YXJ0VGltZSArIGR1cmF0aW9uICsgMC4wMSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0RGVmLCBDb25jZXB0SWQsIEVyYURlZiwgU2NlbmFyaW9EZWYsIFRpbGVEZWYsIFRpbGVJZCwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUSUxFUzogUmVjb3JkPFRpbGVJZCwgVGlsZURlZj4gPSB7XG4gIHRob3Juczoge1xuICAgIGlkOiAndGhvcm5zJyxcbiAgICBuYW1lOiAnTGFuZHNjYXBlIG9mIFRob3JucycsXG4gICAgc2hvcnROYW1lOiAnVGhvcm5zJyxcbiAgICBjYXRlZ29yeTogJ2FyY2hpdGVjdHVyZScsXG4gICAgY29zdDogMTUsXG4gICAgZHJlYWQ6IDE0LFxuICAgIGFsbHVyZTogMixcbiAgICBvcmFsOiAyLFxuICAgIGR1cmFiaWxpdHk6IDkyLFxuICAgIGN1bHR1cmFsU3Vydml2YWw6IDk2LFxuICAgIGRlc2NyaXB0aW9uOiAnSmFnZ2VkIGJhc2FsdCBzcGlrZXMgYnVyc3Rpbmcgb3V0d2FyZC4gRmVlbHMgaG9zdGlsZSB3aXRob3V0IG5lZWRpbmcgd29yZHMuJyxcbiAgICByZWFsV29ybGROb3RlOiAnSW5zcGlyZWQgYnkgdGhlIDE5OTMgV0lQUCBOZXcgTWV4aWNvIG1hcmtlciBzdHVkeSwgZGVzaWduZWQgdG8gbG9vayB2aW9sZW50bHkgdW53ZWxjb21pbmcgZm9yIDEwLDAwMCB5ZWFycy4nLFxuICAgIGNvbmNlcHRUcmlnZ2VyOiAnbGFuZHNjYXBlX3Rob3JucycsXG4gIH0sXG4gIG1vbm9saXRoOiB7XG4gICAgaWQ6ICdtb25vbGl0aCcsXG4gICAgbmFtZTogJ09ic2lkaWFuIE1vbm9saXRoJyxcbiAgICBzaG9ydE5hbWU6ICdNb25vbGl0aCcsXG4gICAgY2F0ZWdvcnk6ICdhcmNoaXRlY3R1cmUnLFxuICAgIGNvc3Q6IDE4LFxuICAgIGRyZWFkOiAxMixcbiAgICBhbGx1cmU6IDksXG4gICAgb3JhbDogNCxcbiAgICBkdXJhYmlsaXR5OiA5NixcbiAgICBjdWx0dXJhbFN1cnZpdmFsOiA5MCxcbiAgICBzaGllbGRzQWRqYWNlbnQ6IHRydWUsXG4gICAgZGVzY3JpcHRpb246ICdUb3dlcmluZyBibGFjayBzdG9uZSBzbGFiLiBTaGllbGRzIGFkamFjZW50IHBpY3RvZ3JhbXMgZnJvbSB3aW5kIGVyb3Npb24sIGJ1dCB0b28gbWFueSBsb29rIGxpa2UgYSByb3lhbCB0ZW1wbGUhJyxcbiAgICByZWFsV29ybGROb3RlOiAnTWFzc2l2ZSBncmFuaXRlIGFuZCBiYXNhbHQgc2xhYnMgc3Vydml2ZSBtaWxsZW5uaWEsIHlldCBncmFuZCBtb251bWVudHMgcmlzayB0cmlnZ2VyaW5nIHRoZSBQaGFyYW9oIFRvbWIgZWZmZWN0LicsXG4gICAgY29uY2VwdFRyaWdnZXI6ICdsYW5kc2NhcGVfdGhvcm5zJyxcbiAgfSxcbiAgY2hhc206IHtcbiAgICBpZDogJ2NoYXNtJyxcbiAgICBuYW1lOiAnU3Vua2VuIFRyZW5jaCcsXG4gICAgc2hvcnROYW1lOiAnVHJlbmNoJyxcbiAgICBjYXRlZ29yeTogJ2FyY2hpdGVjdHVyZScsXG4gICAgY29zdDogMTIsXG4gICAgZHJlYWQ6IDksXG4gICAgYWxsdXJlOiAwLFxuICAgIG9yYWw6IDEsXG4gICAgZHVyYWJpbGl0eTogOTgsXG4gICAgY3VsdHVyYWxTdXJ2aXZhbDogOTQsXG4gICAgYmxvY2tzUGF0aDogdHJ1ZSxcbiAgICBkZXNjcmlwdGlvbjogJ0RlZXAgZXhjYXZhdGVkIHNjYXIgaW4gdGhlIGRlc2VydCBmbG9vci4gWmVybyB0cmVhc3VyZSBhcHBlYWwgYW5kIG5lYXJseSBpbW11bmUgdG8gZXJvc2lvbi4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdFYXJ0aHdvcmtzIGFuZCBzdW5rZW4gYmFzaW5zIGxhc3QgdGVucyBvZiB0aG91c2FuZHMgb2YgeWVhcnMgYmVjYXVzZSB3aW5kIGNhbm5vdCBlYXNpbHkga25vY2sgdGhlbSBkb3duLicsXG4gIH0sXG4gIHJ1YmJsZToge1xuICAgIGlkOiAncnViYmxlJyxcbiAgICBuYW1lOiAnUnViYmxlIEZpZWxkJyxcbiAgICBzaG9ydE5hbWU6ICdSdWJibGUnLFxuICAgIGNhdGVnb3J5OiAnYXJjaGl0ZWN0dXJlJyxcbiAgICBjb3N0OiA4LFxuICAgIGRyZWFkOiA2LFxuICAgIGFsbHVyZTogLTYsXG4gICAgb3JhbDogMCxcbiAgICBkdXJhYmlsaXR5OiA4OCxcbiAgICBjdWx0dXJhbFN1cnZpdmFsOiA5MixcbiAgICBkZXNjcmlwdGlvbjogJ0NoYW90aWMgYnJva2VuIHN0b25lIGJsb2Nrcy4gTG9va3Mgd29ydGhsZXNzIGFuZCBkZXN0cm95ZWQsIGFjdGl2ZWx5IGxvd2VyaW5nIGN1cmlvc2l0eS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdBcmNoaXRlY3RzIHByb3Bvc2VkIFwiUnViYmxlIExhbmRzY2FwZVwiIHNvIHRyZWFzdXJlIGh1bnRlcnMgYXNzdW1lIHRoZSBzaXRlIGlzIGFscmVhZHkgcnVpbmVkIGFuZCBlbXB0eS4nLFxuICB9LFxuXG4gIHN1ZmZlcmluZzoge1xuICAgIGlkOiAnc3VmZmVyaW5nJyxcbiAgICBuYW1lOiAnU3VmZmVyaW5nIEZhY2UnLFxuICAgIHNob3J0TmFtZTogJ1BhaW4gRmFjZScsXG4gICAgY2F0ZWdvcnk6ICdwaWN0b2dyYW0nLFxuICAgIGNvc3Q6IDEyLFxuICAgIGRyZWFkOiAxMixcbiAgICBhbGx1cmU6IDEsXG4gICAgb3JhbDogMyxcbiAgICBkdXJhYmlsaXR5OiA3MixcbiAgICBjdWx0dXJhbFN1cnZpdmFsOiA5MixcbiAgICBkZXNjcmlwdGlvbjogJ0NhcnZlZCBodW1hbiBmYWNlIHNob3dpbmcgbmF1c2VhIGFuZCBob3Jyb3IuIFVuaXZlcnNhbCBiaW9sb2d5XHUyMDE0dW5kZXJzdG9vZCBldmVuIGFmdGVyIGFsbCBsYW5ndWFnZXMgdmFuaXNoLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1NlbWlvdGljIGV4cGVydHMgc3VnZ2VzdGVkIHVuaXZlcnNhbCBmYWNlcyBvZiBob3Jyb3IgYW5kIHNpY2tuZXNzIGJlY2F1c2UgYmFzaWMgaHVtYW4gZmFjaWFsIGV4cHJlc3Npb25zIGRvIG5vdCBnbyBleHRpbmN0LicsXG4gIH0sXG4gIHNrdWxsOiB7XG4gICAgaWQ6ICdza3VsbCcsXG4gICAgbmFtZTogJ1NrdWxsICYgQm9uZXMnLFxuICAgIHNob3J0TmFtZTogJ1NrdWxsJyxcbiAgICBjYXRlZ29yeTogJ3BpY3RvZ3JhbScsXG4gICAgY29zdDogMTAsXG4gICAgZHJlYWQ6IDEwLFxuICAgIGFsbHVyZTogNSxcbiAgICBvcmFsOiAyLFxuICAgIGR1cmFiaWxpdHk6IDcwLFxuICAgIGN1bHR1cmFsU3Vydml2YWw6IDc0LFxuICAgIGRlc2NyaXB0aW9uOiAnSHVtYW4gc2tlbGV0b24gd2FybmluZy4gQ2xlYXIgc2lnbiBvZiBkZWF0aCwgdGhvdWdoIHNvbWUgZXhwbG9yZXJzIG1pc3Rha2UgaXQgZm9yIGEgd2FycmlvciB0b21iLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1NrdWxscyBtZWFuIGRhbmdlciB0b2RheSwgYnV0IGluIGhpc3RvcnkgdGhleSBoYXZlIGFsc28gbWFya2VkIHJveWFsIGNyeXB0cyBvciByZWxpZ2lvdXMgcmVsaWNzLicsXG4gIH0sXG4gIHRyZWZvaWw6IHtcbiAgICBpZDogJ3RyZWZvaWwnLFxuICAgIG5hbWU6ICdSYWRpYXRpb24gVHJlZm9pbCcsXG4gICAgc2hvcnROYW1lOiAnVHJlZm9pbCcsXG4gICAgY2F0ZWdvcnk6ICdwaWN0b2dyYW0nLFxuICAgIGNvc3Q6IDYsXG4gICAgZHJlYWQ6IDEyLFxuICAgIGFsbHVyZTogMSxcbiAgICBvcmFsOiAwLFxuICAgIGR1cmFiaWxpdHk6IDY4LFxuICAgIGN1bHR1cmFsU3Vydml2YWw6IDE1LFxuICAgIGRyaWZ0VG9BbGx1cmU6IDEwLFxuICAgIGRlc2NyaXB0aW9uOiAnQ2hlYXAgbW9kZXJuIDMtYmxhZGUgaGF6YXJkIHNpZ24uIFdvcmtzIGluIFllYXIgMTAwLCBidXQgbG9zZXMgbWVhbmluZyBvdmVyIG1pbGxlbm5pYSBhbmQgbG9va3MgbGlrZSBhIGRlY29yYXRpdmUgZmxvd2VyIScsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1RoZSByYWRpYXRpb24gdHJlZm9pbCB3YXMgaW52ZW50ZWQgaW4gMTk0Ni4gV2l0aG91dCBtb2Rlcm4gc2Nob29scywgZnV0dXJlIHBlb3BsZSBtYXkgc2VlIGl0IGFzIGEgcHJldHR5IHN1biBvciBhbmdlbCBlbWJsZW0uJyxcbiAgICBjb25jZXB0VHJpZ2dlcjogJ2N1bHR1cmFsX2RyaWZ0JyxcbiAgfSxcbiAgcmF5czoge1xuICAgIGlkOiAncmF5cycsXG4gICAgbmFtZTogJ0RhbmdlciBSYXlzJyxcbiAgICBzaG9ydE5hbWU6ICdSYXlzJyxcbiAgICBjYXRlZ29yeTogJ3BpY3RvZ3JhbScsXG4gICAgY29zdDogMTEsXG4gICAgZHJlYWQ6IDksXG4gICAgYWxsdXJlOiAyLFxuICAgIG9yYWw6IDEsXG4gICAgZHVyYWJpbGl0eTogNzAsXG4gICAgY3VsdHVyYWxTdXJ2aXZhbDogNzgsXG4gICAgZGVzY3JpcHRpb246ICdTaGFycCBqYWdnZWQgbGluZXMgYnVyc3RpbmcgdXB3YXJkIGZyb20gdGhlIGJ1cmllZCBncm91bmQsIHNob3dpbmcgaW52aXNpYmxlIGhhcm0gYmVsb3cuJyxcbiAgICByZWFsV29ybGROb3RlOiAnQ29taWMtc3RyaXAgc2VxdWVuY2UgcGFuZWxzIHNob3dpbmcgdW5kZXJncm91bmQgc3Bpa2VzIHJpc2luZyBpbnRvIGEgc2ljayBmaWd1cmUgaGVscCBleHBsYWluIGhpZGRlbiBkYW5nZXIuJyxcbiAgfSxcbiAgaGFuZDoge1xuICAgIGlkOiAnaGFuZCcsXG4gICAgbmFtZTogJ0ZvcmJpZGRlbiBIYW5kJyxcbiAgICBzaG9ydE5hbWU6ICdTdG9wIEhhbmQnLFxuICAgIGNhdGVnb3J5OiAncGljdG9ncmFtJyxcbiAgICBjb3N0OiA5LFxuICAgIGRyZWFkOiA4LFxuICAgIGFsbHVyZTogMSxcbiAgICBvcmFsOiAyLFxuICAgIGR1cmFiaWxpdHk6IDc0LFxuICAgIGN1bHR1cmFsU3Vydml2YWw6IDcwLFxuICAgIGRlc2NyaXB0aW9uOiAnVXByYWlzZWQgcGFsbSBjcm9zc2VkIGJ5IGEgZGVlcCBzbGFzaC4gU2lnbmFscyBcImhhbHRcIiBhbmQgXCJkbyBub3QgdG91Y2hcIiBhY3Jvc3MgbWFueSBjdWx0dXJlcy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdTaW1wbGUgZ2VzdHVyZSBwaWN0b2dyYW1zIHN1cnZpdmUgbG9uZ2VyIHRoYW4gd3JpdHRlbiB3b3JkcywgZXNwZWNpYWxseSB3aGVuIHBhaXJlZCB3aXRoIGZvcmJpZGRpbmcgdGVycmFpbi4nLFxuICB9LFxuXG4gIHN0b3J5X3N0b25lOiB7XG4gICAgaWQ6ICdzdG9yeV9zdG9uZScsXG4gICAgbmFtZTogJ09yYWwgU3RvcnkgU3RvbmUnLFxuICAgIHNob3J0TmFtZTogJ1N0b3J5IFN0b25lJyxcbiAgICBjYXRlZ29yeTogJ29yYWwnLFxuICAgIGNvc3Q6IDE2LFxuICAgIGRyZWFkOiA3LFxuICAgIGFsbHVyZTogMixcbiAgICBvcmFsOiAyMCxcbiAgICBkdXJhYmlsaXR5OiA4NCxcbiAgICBjdWx0dXJhbFN1cnZpdmFsOiA5MCxcbiAgICBkZXNjcmlwdGlvbjogJ0NhcnZlZCBnYXRoZXJpbmcgY2lyY2xlIHRoYXQgc2VlZHMgYSBnZW5lcmF0aW9uYWwgbGVnZW5kOiBcIkRpZyBoZXJlIGFuZCB0aGUgaW52aXNpYmxlIHNpY2tuZXNzIHdha2VzLlwiJyxcbiAgICByZWFsV29ybGROb3RlOiAnQWJvcmlnaW5hbCBBdXN0cmFsaWFuIG9yYWwgc3RvcmllcyBoYXZlIGFjY3VyYXRlbHkgcHJlc2VydmVkIGNvYXN0bGluZSBjaGFuZ2VzIGFuZCB2b2xjYW5pYyBlcnVwdGlvbnMgZm9yIG92ZXIgNywwMDAgeWVhcnMuJyxcbiAgICBjb25jZXB0VHJpZ2dlcjogJ29yYWxfdHJhZGl0aW9uJyxcbiAgfSxcbiAgY2hhbnRfYmVhY29uOiB7XG4gICAgaWQ6ICdjaGFudF9iZWFjb24nLFxuICAgIG5hbWU6ICdXaW5kIENoYW50IFBpbGxhcicsXG4gICAgc2hvcnROYW1lOiAnV2luZCBQaWxsYXInLFxuICAgIGNhdGVnb3J5OiAnb3JhbCcsXG4gICAgY29zdDogMjAsXG4gICAgZHJlYWQ6IDEzLFxuICAgIGFsbHVyZTogNixcbiAgICBvcmFsOiAxNixcbiAgICBkdXJhYmlsaXR5OiA4NixcbiAgICBjdWx0dXJhbFN1cnZpdmFsOiA4OCxcbiAgICBkZXNjcmlwdGlvbjogJ0hvbGxvdyBiYXNhbHQgZmx1dGVzIHRoYXQgbW9hbiBlZXJpbHkgaW4gZGVzZXJ0IGd1c3RzLCB0dXJuaW5nIHRoZSB3aW5kIGl0c2VsZiBpbnRvIGEgd2FybmluZyBjaGFudC4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdBY291c3RpYyB3YXJuaW5nIG1vbnVtZW50cyB1c2UgbmF0dXJhbCB3aW5kIHRvIGNyZWF0ZSB1bnNldHRsaW5nIGRpc3NvbmFuY2UgdGhhdCByZWluZm9yY2VzIGxvY2FsIGdob3N0IGZvbGtsb3JlLicsXG4gICAgY29uY2VwdFRyaWdnZXI6ICdvcmFsX3RyYWRpdGlvbicsXG4gIH0sXG4gIGJvdW5kYXJ5OiB7XG4gICAgaWQ6ICdib3VuZGFyeScsXG4gICAgbmFtZTogJ1RhYm9vIEJvdW5kYXJ5IENhaXJuJyxcbiAgICBzaG9ydE5hbWU6ICdUYWJvbyBDYWlybicsXG4gICAgY2F0ZWdvcnk6ICdvcmFsJyxcbiAgICBjb3N0OiAxMCxcbiAgICBkcmVhZDogNixcbiAgICBhbGx1cmU6IC0zLFxuICAgIG9yYWw6IDEyLFxuICAgIGR1cmFiaWxpdHk6IDgyLFxuICAgIGN1bHR1cmFsU3Vydml2YWw6IDg2LFxuICAgIHBlcmltZXRlckJvbnVzOiB0cnVlLFxuICAgIGRlc2NyaXB0aW9uOiAnSHVtYmxlIHN0YWNrZWQgZGFyayBzdG9uZXMgbWFya2luZyB0aGUgZm9yYmlkZGVuIGVkZ2UuIFBsYWNpbmcgNCsgb24gdGhlIG91dGVyIGJvcmRlciBjcmVhdGVzIGEgU2FjcmVkIFRhYm9vIFJpbmcuJyxcbiAgICByZWFsV29ybGROb3RlOiAnU2ltcGxlIHBlcmltZXRlciBtYXJrZXJzIHdhcm4gdHJhdmVsZXJzIGJlZm9yZSB0aGV5IGV2ZXIgcmVhY2ggdGhlIGNlbnRyYWwgYnVyaWFsIHpvbmUuJyxcbiAgICBjb25jZXB0VHJpZ2dlcjogJ29yYWxfdHJhZGl0aW9uJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUSUxFX0xJU1Q6IFRpbGVEZWZbXSA9IE9iamVjdC52YWx1ZXMoVElMRVMpO1xuXG5leHBvcnQgY29uc3QgU0NFTkFSSU9TOiBTY2VuYXJpb0RlZltdID0gW1xuICB7XG4gICAgaWQ6IDAsXG4gICAgbmFtZTogJ1NpdGUgMDE6IEFsa2FsaSBGbGF0cycsXG4gICAgc3VidGl0bGU6ICdHdWlkZWQgU2FuZGJveCBcdTIwMTQgQmFsYW5jZWQgRGVzZXJ0IEJhc2luJyxcbiAgICBncmlkU2l6ZTogNyxcbiAgICBidWRnZXQ6IDEyMCxcbiAgICBlcm9zaW9uTXVsdGlwbGllcjogMS4wLFxuICAgIGN1cmlvc2l0eU11bHRpcGxpZXI6IDEuMCxcbiAgICBpbnRyb05vdGU6ICdBIGRyeSBzYWx0IGJhc2luIGFib3ZlIGEgc2VhbGVkIG51Y2xlYXIgdmF1bHQuIENvbWJpbmUgaG9zdGlsZSBhcmNoaXRlY3R1cmUsIHVuaXZlcnNhbCBwaWN0b2dyYW1zLCBhbmQgb3JhbCBmb2xrbG9yZSB0byBrZWVwIGZ1dHVyZSB2aXNpdG9ycyBhd2F5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnU2l0ZSAwMjogUmVkIE1lc2EgR2FsZScsXG4gICAgc3VidGl0bGU6ICdTZXZlcmUgRXJvc2lvbiBcdTIwMTQgRmllcmNlIFNhbmRzdG9ybXMnLFxuICAgIGdyaWRTaXplOiA3LFxuICAgIGJ1ZGdldDogMTQ1LFxuICAgIGVyb3Npb25NdWx0aXBsaWVyOiAxLjQ4LFxuICAgIGN1cmlvc2l0eU11bHRpcGxpZXI6IDEuMDgsXG4gICAgaW50cm9Ob3RlOiAnUmVsZW50bGVzcyBkZXNlcnQgd2luZHMgc2NvdXIgc29mdCBjYXJ2aW5ncyBkb3duIHRvIGR1c3QuIFNoaWVsZCBwaWN0b2dyYW1zIGJlc2lkZSBPYnNpZGlhbiBNb25vbGl0aHMgYW5kIGxlYW4gb24gZHVyYWJsZSB0cmVuY2hlcyBhbmQgb3JhbCBmb2xrbG9yZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1NpdGUgMDM6IFZhdWx0IE9tZWdhJyxcbiAgICBzdWJ0aXRsZTogJ1RoZSBQaGFyYW9oIFRyYXAgXHUyMDE0IFJlbGljIEh1bnRlciBFcmEnLFxuICAgIGdyaWRTaXplOiA5LFxuICAgIGJ1ZGdldDogMTc1LFxuICAgIGVyb3Npb25NdWx0aXBsaWVyOiAxLjIsXG4gICAgY3VyaW9zaXR5TXVsdGlwbGllcjogMS4zOCxcbiAgICBpbnRyb05vdGU6ICdGdXR1cmUgdHJlYXN1cmUgaHVudGVycyBzY291ciB0aGUgd2FzdGVzIGZvciBhbmNpZW50IHJveWFsIHRvbWJzISBLZWVwIEFsbHVyZSBsb3cgdXNpbmcgUnViYmxlIEZpZWxkcyBhbmQgVGFib28gQ2Fpcm5zIHdoaWxlIGJ1aWxkaW5nIHVubWlzdGFrYWJsZSBEcmVhZC4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEVSQVM6IEVyYURlZltdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgeWVhcjogMTAwLFxuICAgIGxhYmVsOiAnWWVhciAxMDAgXHUyMDE0IExpdmluZyBNZW1vcnknLFxuICAgIHZpc2l0b3JOYW1lOiAnRGVzZXJ0IFNjYXZlbmdlcnMnLFxuICAgIHZpc2l0b3JDb3VudDogMixcbiAgICBiYXNlQ3VyaW9zaXR5OiAyNCxcbiAgICBlcm9zaW9uU3RlcDogMC4wNixcbiAgICBsYW5ndWFnZUxvc3M6IDAuMSxcbiAgICBzdW1tYXJ5OiAnTW9kZXJuIG5hdGlvbnMgaGF2ZSBzaGlmdGVkLCB5ZXQgb2xkIHdhcm5pbmcgc3ltYm9scyBhcmUgc3RpbGwgZmFpbnRseSByZW1lbWJlcmVkLicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICB5ZWFyOiAxMDAwLFxuICAgIGxhYmVsOiAnWWVhciAxLDAwMCBcdTIwMTQgTGFuZ3VhZ2UgRnJhY3R1cmUnLFxuICAgIHZpc2l0b3JOYW1lOiAnV2FuZGVyaW5nIFNjaG9sYXJzJyxcbiAgICB2aXNpdG9yQ291bnQ6IDMsXG4gICAgYmFzZUN1cmlvc2l0eTogMzQsXG4gICAgZXJvc2lvblN0ZXA6IDAuMTQsXG4gICAgbGFuZ3VhZ2VMb3NzOiAwLjU1LFxuICAgIHN1bW1hcnk6ICdFbmdsaXNoIGhhcyB2YW5pc2hlZC4gV3JpdHRlbiBzaWducyBhcmUgZ2liYmVyaXNoOyBvbmx5IHJhdyBzaGFwZXMsIGVtb3Rpb25zLCBhbmQgZm9sayB0YWxlcyBzcGVhay4nLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgeWVhcjogNTAwMCxcbiAgICBsYWJlbDogJ1llYXIgNSwwMDAgXHUyMDE0IEN1bHR1cmFsIERyaWZ0JyxcbiAgICB2aXNpdG9yTmFtZTogJ1JlbGljIEh1bnRlcnMnLFxuICAgIHZpc2l0b3JDb3VudDogMyxcbiAgICBiYXNlQ3VyaW9zaXR5OiA0NCxcbiAgICBlcm9zaW9uU3RlcDogMC4yLFxuICAgIGxhbmd1YWdlTG9zczogMC44OCxcbiAgICBzdW1tYXJ5OiAnTW9kZXJuIGVtYmxlbXMgaGF2ZSBtdXRhdGVkIGludG8gc3RyYW5nZSBhcnQuIEdyYW5kIG1vbnVtZW50cyByaXNrIGxvb2tpbmcgbGlrZSBidXJpZWQgdHJlYXN1cmUhJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIHllYXI6IDEwMDAwLFxuICAgIGxhYmVsOiAnWWVhciAxMCwwMDAgXHUyMDE0IERlZXAgVGltZScsXG4gICAgdmlzaXRvck5hbWU6ICdGYXItRnV0dXJlIEV4Y2F2YXRvcnMnLFxuICAgIHZpc2l0b3JDb3VudDogNCxcbiAgICBiYXNlQ3VyaW9zaXR5OiA1MCxcbiAgICBlcm9zaW9uU3RlcDogMC4yMixcbiAgICBsYW5ndWFnZUxvc3M6IDEuMCxcbiAgICBzdW1tYXJ5OiAnVGVuIG1pbGxlbm5pYSBvZiB3aW5kIGFuZCBkdXN0LiBPbmx5IGVuZHVyaW5nIGJhc2FsdCwgdW5pdmVyc2FsIGh1bWFuIGRyZWFkLCBhbmQgc2FjcmVkIHRhYm9vIHN1cnZpdmUuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdERlZj4gPSB7XG4gIHNlbWlvdGljc19pbnRybzoge1xuICAgIGlkOiAnc2VtaW90aWNzX2ludHJvJyxcbiAgICB0YWc6ICdDb25jZXB0OiBTZW1pb3RpY3MgJiBEZWVwIFRpbWUnLFxuICAgIHRpdGxlOiAnSG93IERvIFlvdSBXYXJuIFBlb3BsZSAxMCwwMDAgWWVhcnMgRnJvbSBOb3c/JyxcbiAgICBib2R5OiAnU2VtaW90aWNzIGlzIHRoZSBzdHVkeSBvZiBob3cgc2lnbnMgYW5kIHN5bWJvbHMgY2FycnkgbWVhbmluZy4gUmFkaW9hY3Rpdml0eSBzdGF5cyBkYW5nZXJvdXMgZm9yIDEwLDAwMCsgeWVhcnNcdTIwMTRsb25nZXIgdGhhbiBhbnkgc3Bva2VuIGxhbmd1YWdlIGhhcyBldmVyIGxhc3RlZCEgWW91ciBtaXNzaW9uIGlzIHRvIGNvbWJpbmUgaG9zdGlsZSBhcmNoaXRlY3R1cmUsIHVuaXZlcnNhbCBwaWN0b2dyYW1zLCBhbmQgb3JhbCBmb2xrbG9yZSBzbyBmdXR1cmUgaHVtYW5zIGF2b2lkIHRoZSBidXJpZWQgdmF1bHQuJyxcbiAgICByZWFsV29ybGQ6ICdJbiB0aGUgMTk5MHMsIGxpbmd1aXN0cywgYXJ0aXN0cywgYW5kIHNjaWVudGlzdHMgd29ya2VkIG9uIHJlYWwgMTAsMDAwLXllYXIgbWFya2VycyBmb3IgdGhlIFdhc3RlIElzb2xhdGlvbiBQaWxvdCBQbGFudCAoV0lQUCkgaW4gTmV3IE1leGljby4nLFxuICB9LFxuICBsYW5kc2NhcGVfdGhvcm5zOiB7XG4gICAgaWQ6ICdsYW5kc2NhcGVfdGhvcm5zJyxcbiAgICB0YWc6ICdDb25jZXB0OiBGb3JiaWRkaW5nIEFyY2hpdGVjdHVyZScsXG4gICAgdGl0bGU6ICdUaGUgXCJMYW5kc2NhcGUgb2YgVGhvcm5zXCInLFxuICAgIGJvZHk6ICdFdmVuIGlmIG5vYm9keSBjYW4gcmVhZCBhIHNpbmdsZSB3b3JkLCBqYWdnZWQgYmxhY2sgc3Bpa2VzIGFuZCBzY2FycmVkIHRyZW5jaGVzIGluc3RhbnRseSBmZWVsIGRhbmdlcm91cyBhbmQgdW5uYXR1cmFsLiBVbmxpa2UgYSBwcmV0dHkgc3RhdHVlLCBob3N0aWxlIHNoYXBlcyB0ZWxsIHRoZSBodW1hbiBicmFpbjogXCJUaGlzIGlzIG5vdCBhIHBsYWNlIG9mIGhvbm9yLiBOb3RoaW5nIGdvb2QgaXMgYnVyaWVkIGhlcmUuXCInLFxuICAgIHJlYWxXb3JsZDogJ0luIDE5OTMsIGEgdGVhbSBvZiBhcmNoaXRlY3RzIGFuZCBsaW5ndWlzdHMgcHJvcG9zZWQgdGhlIGZhbW91cyBcIkxhbmRzY2FwZSBvZiBUaG9ybnNcIlx1MjAxNGEgZmllbGQgb2YgbWFzc2l2ZSBjb25jcmV0ZSBhbmQgYmFzYWx0IHNwaWtlcyBtZWFudCB0byBsb29rIG1lbmFjaW5nIGZvciAxMCwwMDAgeWVhcnMuJyxcbiAgfSxcbiAgY3VsdHVyYWxfZHJpZnQ6IHtcbiAgICBpZDogJ2N1bHR1cmFsX2RyaWZ0JyxcbiAgICB0YWc6ICdDb25jZXB0OiBDdWx0dXJhbCBEcmlmdCcsXG4gICAgdGl0bGU6ICdXaHkgTW9kZXJuIFNpZ25zIExvc2UgTWVhbmluZycsXG4gICAgYm9keTogJ0N1bHR1cmFsIGRyaWZ0IGhhcHBlbnMgd2hlbiBzeW1ib2xzIHNsb3dseSBjaGFuZ2UgbWVhbmluZyBhY3Jvc3MgZ2VuZXJhdGlvbnMuIFRvZGF5IGV2ZXJ5b25lIGtub3dzIHRoZSAzLWJsYWRlIFJhZGlhdGlvbiBUcmVmb2lsIG1lYW5zIGRhbmdlclx1MjAxNGJ1dCA1LDAwMCB5ZWFycyBmcm9tIG5vdywgd2l0aG91dCBtb2Rlcm4gc2Nob29scywgcGVvcGxlIG1heSBtaXN0YWtlIGl0IGZvciBhIGRlY29yYXRpdmUgZmxvd2VyIG9yIGEgcm95YWwgY3Jlc3QgYW5kIGRpZyByaWdodCB1bmRlcm5lYXRoIGl0IScsXG4gICAgcmVhbFdvcmxkOiAnQW5jaWVudCBFZ3lwdGlhbiBoaWVyb2dseXBocyB3ZXJlIGNvbXBsZXRlbHkgdW5yZWFkYWJsZSBmb3Igb3ZlciAxLDQwMCB5ZWFycyB1bnRpbCB0aGUgUm9zZXR0YSBTdG9uZSB3YXMgZGlzY292ZXJlZC4gU3ltYm9scyB3aXRob3V0IHNoYXJlZCBjb250ZXh0IGRyaWZ0IGZhc3QuJyxcbiAgfSxcbiAgcGhhcmFvaF90cmFwOiB7XG4gICAgaWQ6ICdwaGFyYW9oX3RyYXAnLFxuICAgIHRhZzogJ0NvbmNlcHQ6IEFsbHVyZSB2cy4gRHJlYWQnLFxuICAgIHRpdGxlOiAnQXZvaWRpbmcgdGhlIFBoYXJhb2hcXCdzIFRvbWIgVHJhcCcsXG4gICAgYm9keTogJ1lvdXIgc2l0ZVxcJ3MgQWxsdXJlIChjdXJpb3NpdHkpIGlzIHJpc2luZyEgSWYgeW91IGJ1aWxkIHRvbyBtYW55IGRyYW1hdGljIG1vbm9saXRocyBvciBteXN0ZXJpb3VzIGVtYmxlbXMgd2l0aG91dCBydWJibGUgb3IgY2xlYXIgc2lja25lc3Mgd2FybmluZ3MsIGZ1dHVyZSBleHBsb3JlcnMgd2lsbCB0aGluazogXCJTb21lb25lIHNwZW50IGh1Z2UgZWZmb3J0IGhpZGluZyB0cmVhc3VyZSBoZXJlIVwiIEtlZXAgRHJlYWQgaGlnaCBhbmQgQWxsdXJlIGxvdy4nLFxuICAgIHJlYWxXb3JsZDogJ0FuY2llbnQgRWd5cHRpYW4gcHlyYW1pZHMgaGFkIGN1cnNlcyBjYXJ2ZWQgb24gdGhlaXIgZG9vcnNcdTIwMTRhbmQgYXJjaGFlb2xvZ2lzdHMgYW5kIHRvbWIgcmFpZGVycyBzdGlsbCBkdWcgc3RyYWlnaHQgaW5zaWRlIGJlY2F1c2UgZ3JhbmQgbW9udW1lbnRzIHNjcmVhbSBcInRyZWFzdXJlIVwiJyxcbiAgfSxcbiAgb3JhbF90cmFkaXRpb246IHtcbiAgICBpZDogJ29yYWxfdHJhZGl0aW9uJyxcbiAgICB0YWc6ICdDb25jZXB0OiBPcmFsIEZvbGtsb3JlICYgVGFib28nLFxuICAgIHRpdGxlOiAnU3RvcmllcyBDYW4gT3V0bGFzdCBTdG9uZScsXG4gICAgYm9keTogJ1N0b25lIGVyb2RlcyBpbiBkZXNlcnQgd2luZCwgYnV0IGh1bWFuIGNvbW11bml0aWVzIHBhc3MgY2F1dGlvbmFyeSBsZWdlbmRzIGZyb20gZWxkZXJzIHRvIGNoaWxkcmVuIGZvciB0aG91c2FuZHMgb2YgeWVhcnMuIFBsYWNpbmcgT3JhbCBTdG9yeSBTdG9uZXMsIFdpbmQgQ2hhbnQgUGlsbGFycywgYW5kIFRhYm9vIENhaXJucyBzZWVkcyBhIGxpdmluZyB0YWJvbyB0aGF0IGtlZXBzIGN1cmlvc2l0eSBkaWdnZXJzIGF3YXkuJyxcbiAgICByZWFsV29ybGQ6ICdMaW5ndWlzdHMgcHJvcG9zZWQgYW4gXCJBdG9taWMgUHJpZXN0aG9vZFwiIG9yIGZvbGstc29uZyBuZXR3b3JrXHUyMDE0c2ltaWxhciB0byByZWFsIG9yYWwgdHJhZGl0aW9ucyBpbiBBdXN0cmFsaWEgYW5kIHRoZSBQYWNpZmljIE5vcnRod2VzdCB0aGF0IGFjY3VyYXRlbHkgcmVjb3JkZWQgZ2VvbG9naWNhbCBkaXNhc3RlcnMgZnJvbSA3LDAwMCsgeWVhcnMgYWdvLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgc3RlcEluZGV4OiAwLFxuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDQ6IEZvcmJpZGRpbmcgQXJjaGl0ZWN0dXJlJyxcbiAgICBpbnN0cnVjdGlvbjogJ1NlbGVjdCBcIlRob3Juc1wiIGJlbG93IGFuZCB0YXAvY2xpY2sgYW55IG9wZW4gZGVzZXJ0IHRpbGUgbmVhciB0aGUgZ2xvd2luZyBjZW50ZXIgdmF1bHQgdG8gYnVpbGQgaG9zdGlsZSBzcGlrZXMuJyxcbiAgICBoaWdobGlnaHRDYXRlZ29yeTogJ2FyY2hpdGVjdHVyZScsXG4gICAgaGlnaGxpZ2h0VG9vbDogJ3Rob3JucycsXG4gIH0sXG4gIHtcbiAgICBzdGVwSW5kZXg6IDEsXG4gICAgdGl0bGU6ICdTdGVwIDIgb2YgNDogVW5pdmVyc2FsIFBpY3RvZ3JhbScsXG4gICAgaW5zdHJ1Y3Rpb246ICdTd2l0Y2ggdG8gXCJQaWN0b2dyYW1zXCIsIHNlbGVjdCBcIlBhaW4gRmFjZVwiIChTdWZmZXJpbmcgRmFjZSksIGFuZCBjYXJ2ZSBpdCBvbiBhbm90aGVyIHRpbGUuIEh1bWFuIGV4cHJlc3Npb25zIG91dGxhc3QgbW9kZXJuIHRleHQhJyxcbiAgICBoaWdobGlnaHRDYXRlZ29yeTogJ3BpY3RvZ3JhbScsXG4gICAgaGlnaGxpZ2h0VG9vbDogJ3N1ZmZlcmluZycsXG4gIH0sXG4gIHtcbiAgICBzdGVwSW5kZXg6IDIsXG4gICAgdGl0bGU6ICdTdGVwIDMgb2YgNDogU2VlZCBPcmFsIEZvbGtsb3JlJyxcbiAgICBpbnN0cnVjdGlvbjogJ1N3aXRjaCB0byBcIk9yYWwgRm9sa2xvcmVcIiwgc2VsZWN0IFwiU3RvcnkgU3RvbmVcIiwgYW5kIHBsYWNlIGl0IG9uIHRoZSBncmlkIHNvIGZ1dHVyZSBnZW5lcmF0aW9ucyBwYXNzIGRvd24gdGhlIHRhYm9vLicsXG4gICAgaGlnaGxpZ2h0Q2F0ZWdvcnk6ICdvcmFsJyxcbiAgICBoaWdobGlnaHRUb29sOiAnc3Rvcnlfc3RvbmUnLFxuICB9LFxuICB7XG4gICAgc3RlcEluZGV4OiAzLFxuICAgIHRpdGxlOiAnU3RlcCA0IG9mIDQ6IFRlc3QgQWNyb3NzIDEwLDAwMCBZZWFycycsXG4gICAgaW5zdHJ1Y3Rpb246ICdBZGQgYSBmZXcgbW9yZSB0aWxlcyBpZiB5b3UgbGlrZSAod2F0Y2ggeW91ciBCdWRnZXQhKSwgdGhlbiBwcmVzcyBcIlNpbXVsYXRlIDEwLDAwMCBZcnNcIiB0byB3YXRjaCBjdWx0dXJhbCBkcmlmdCBpbiBhY3Rpb24uJyxcbiAgICBoaWdobGlnaHRTaW11bGF0ZTogdHJ1ZSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgRGVlcFRpbWVTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHsgUGFydGljbGUsIFBsYWNlZFRpbGUsIFRpbGVJZCwgVG9vbFNlbGVjdGlvbiwgVmlzaXRvckFnZW50IH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBJc29MYXlvdXQge1xuICBvcmlnaW5YOiBudW1iZXI7XG4gIG9yaWdpblk6IG51bWJlcjtcbiAgdGlsZVc6IG51bWJlcjtcbiAgdGlsZUg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIERlc2VydFR3aWxpZ2h0UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIGxheW91dDogSXNvTGF5b3V0ID0geyBvcmlnaW5YOiA2NDAsIG9yaWdpblk6IDIyMCwgdGlsZVc6IDg0LCB0aWxlSDogNDIgfTtcbiAgcHJpdmF0ZSBkdXN0OiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgZnhQYXJ0aWNsZXM6IFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzdGFyczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgc2hha2VUaW1lID0gMDtcbiAgcHJpdmF0ZSBzaGFrZUludGVuc2l0eSA9IDA7XG4gIHByaXZhdGUgYnJlYWNoRmxhc2ggPSAwO1xuXG4gIHB1YmxpYyBob3ZlcmVkQ2VsbDogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmluaXRBbWJpZW50RmllbGQoKTtcbiAgICB0aGlzLnJlc2l6ZSh3aW5kb3cuaW5uZXJXaWR0aCwgd2luZG93LmlubmVySGVpZ2h0LCA3KTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEFtYmllbnRGaWVsZCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogMC4zNixcbiAgICAgICAgcjogMC44ICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLmR1c3QgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdC5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjc1LFxuICAgICAgICB2eDogMC4wMTUgKyBNYXRoLnJhbmRvbSgpICogMC4wMzIsXG4gICAgICAgIHZ5OiAtMC4wMDQgKyBNYXRoLnJhbmRvbSgpICogMC4wMTIsXG4gICAgICAgIHNpemU6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGFscGhhOiAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEsXG4gICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC40ID8gJyNmNWIwNzYnIDogJyNkNjlmZTgnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2l6ZSh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyLCBncmlkU2l6ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgdmlld1cpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMzIwLCB2aWV3SCk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcblxuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG5cbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoZ3JpZFNpemUpO1xuICB9XG5cbiAgcHVibGljIGNvbXB1dGVMYXlvdXQoZ3JpZFNpemU6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFJlc2VydmUgY2xlYW4gc2FmZSBtYXJnaW5zIGZvciB0b3AgSFVEIGFuZCBib3R0b20gYnVpbGQgZG9ja1xuICAgIGNvbnN0IGlzU2hvcnQgPSB0aGlzLmhlaWdodCA8IDUyMDtcbiAgICBjb25zdCBpc05hcnJvdyA9IHRoaXMud2lkdGggPCA2MDA7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gaXNTaG9ydCA/IDEwNCA6IGlzTmFycm93ID8gMTU2IDogMTM4O1xuICAgIGNvbnN0IGJvdHRvbU1hcmdpbiA9IGlzU2hvcnQgPyAxMjggOiBpc05hcnJvdyA/IDE5NSA6IDE1ODtcbiAgICBjb25zdCBzaWRlTWFyZ2luID0gaXNOYXJyb3cgPyAxNiA6IDQ0O1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjIwLCB0aGlzLndpZHRoIC0gc2lkZU1hcmdpbiAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE4MCwgdGhpcy5oZWlnaHQgLSB0b3BNYXJnaW4gLSBib3R0b21NYXJnaW4pO1xuXG4gICAgLy8gSXNvbWV0cmljIGdyaWQgdG90YWwgd2lkdGggPSBncmlkU2l6ZSAqIHRpbGVXOyB0b3RhbCBoZWlnaHQgPSBncmlkU2l6ZSAqIHRpbGVIICh3aGVyZSB0aWxlSCA9IHRpbGVXICogMC41KVxuICAgIC8vIEFkZCBoZWFkcm9vbSBmb3IgdGFsbCBtb25vbGl0aHMgKH4wLjY1ICogdGlsZVcpXG4gICAgY29uc3QgbWF4VGlsZVdCeVdpZHRoID0gYXZhaWxXIC8gZ3JpZFNpemU7XG4gICAgY29uc3QgbWF4VGlsZVdCeUhlaWdodCA9IChhdmFpbEggKiAwLjg2KSAvIChncmlkU2l6ZSAqIDAuNSArIDAuNTUpO1xuICAgIGNvbnN0IHRpbGVXID0gTWF0aC5tYXgoMzQsIE1hdGgubWluKDEwOCwgTWF0aC5mbG9vcihNYXRoLm1pbihtYXhUaWxlV0J5V2lkdGgsIG1heFRpbGVXQnlIZWlnaHQpKSkpO1xuICAgIGNvbnN0IHRpbGVIID0gTWF0aC5yb3VuZCh0aWxlVyAqIDAuNSk7XG5cbiAgICBjb25zdCBncmlkUGl4ZWxIID0gZ3JpZFNpemUgKiB0aWxlSDtcbiAgICBjb25zdCBvcmlnaW5YID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoIC8gMik7XG4gICAgY29uc3Qgb3JpZ2luWSA9IE1hdGgucm91bmQodG9wTWFyZ2luICsgKGF2YWlsSCAtIGdyaWRQaXhlbEgpIC8gMiArIHRpbGVIICogMC43Mik7XG5cbiAgICB0aGlzLmxheW91dCA9IHsgb3JpZ2luWCwgb3JpZ2luWSwgdGlsZVcsIHRpbGVIIH07XG4gIH1cblxuICBwdWJsaWMgZ3JpZFRvU2NyZWVuKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgeyBvcmlnaW5YLCBvcmlnaW5ZLCB0aWxlVywgdGlsZUggfSA9IHRoaXMubGF5b3V0O1xuICAgIHJldHVybiB7XG4gICAgICB4OiBvcmlnaW5YICsgKGNvbCAtIHJvdykgKiAodGlsZVcgKiAwLjUpLFxuICAgICAgeTogb3JpZ2luWSArIChjb2wgKyByb3cpICogKHRpbGVIICogMC41KSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNjcmVlblRvR3JpZChzeDogbnVtYmVyLCBzeTogbnVtYmVyLCBncmlkU2l6ZTogbnVtYmVyKTogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwge1xuICAgIGNvbnN0IHsgb3JpZ2luWCwgb3JpZ2luWSwgdGlsZVcsIHRpbGVIIH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBkeCA9IHN4IC0gb3JpZ2luWDtcbiAgICBjb25zdCBkeSA9IHN5IC0gb3JpZ2luWTtcbiAgICBjb25zdCBoYWxmVyA9IHRpbGVXICogMC41O1xuICAgIGNvbnN0IGhhbGZIID0gdGlsZUggKiAwLjU7XG4gICAgY29uc3QgY29sRiA9IChkeCAvIGhhbGZXICsgZHkgLyBoYWxmSCkgKiAwLjU7XG4gICAgY29uc3Qgcm93RiA9IChkeSAvIGhhbGZIIC0gZHggLyBoYWxmVykgKiAwLjU7XG4gICAgY29uc3QgY29sID0gTWF0aC5mbG9vcihjb2xGKTtcbiAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKHJvd0YpO1xuICAgIGlmIChjb2wgPCAwIHx8IHJvdyA8IDAgfHwgY29sID49IGdyaWRTaXplIHx8IHJvdyA+PSBncmlkU2l6ZSkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY29sLCByb3cgfTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2hha2UoaW50ZW5zaXR5OiBudW1iZXIsIGR1cmF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNoYWtlSW50ZW5zaXR5ID0gTWF0aC5tYXgodGhpcy5zaGFrZUludGVuc2l0eSwgaW50ZW5zaXR5KTtcbiAgICB0aGlzLnNoYWtlVGltZSA9IE1hdGgubWF4KHRoaXMuc2hha2VUaW1lLCBkdXJhdGlvbik7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckJyZWFjaEZsYXNoKCk6IHZvaWQge1xuICAgIHRoaXMuYnJlYWNoRmxhc2ggPSAxLjA7XG4gICAgdGhpcy50cmlnZ2VyU2hha2UoOCwgMC4zOCk7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25QbGFjZW1lbnRCdXJzdChjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBwdCA9IHRoaXMuZ3JpZFRvU2NyZWVuKGNvbCArIDAuNSwgcm93ICsgMC41KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gMTIgKyBNYXRoLnJhbmRvbSgpICogMC4zO1xuICAgICAgY29uc3Qgc3BkID0gMjggKyBNYXRoLnJhbmRvbSgpICogNTg7XG4gICAgICB0aGlzLmZ4UGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBwdC54LFxuICAgICAgICB5OiBwdC55LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgKiAwLjU1IC0gMjQsXG4gICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjYsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyLCB3aW5kQm9vc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG11bHQgPSAxICsgd2luZEJvb3N0ICogMS40O1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmR1c3QpIHtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQgKiBtdWx0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdCAqIG11bHQ7XG4gICAgICBpZiAocC54ID4gMS4wNSkge1xuICAgICAgICBwLnggPSAtMC4wNTtcbiAgICAgICAgcC55ID0gMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjc4O1xuICAgICAgfVxuICAgICAgaWYgKHAueSA8IDAuMTUpIHAueSA9IDAuOTU7XG4gICAgICBpZiAocC55ID4gMS4wMikgcC55ID0gMC4yNTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5meFBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZnAgPSB0aGlzLmZ4UGFydGljbGVzW2ldO1xuICAgICAgZnAubGlmZSArPSBkdDtcbiAgICAgIGlmIChmcC5saWZlID49IGZwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5meFBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgZnAueCArPSBmcC52eCAqIGR0O1xuICAgICAgZnAueSArPSBmcC52eSAqIGR0O1xuICAgICAgZnAudnkgKz0gNjUgKiBkdDtcbiAgICAgIGZwLmFscGhhID0gMSAtIGZwLmxpZmUgLyBmcC5tYXhMaWZlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNoYWtlVGltZSA+IDApIHtcbiAgICAgIHRoaXMuc2hha2VUaW1lID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWUgLSBkdCk7XG4gICAgICBpZiAodGhpcy5zaGFrZVRpbWUgPT09IDApIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAwO1xuICAgIH1cbiAgICBpZiAodGhpcy5icmVhY2hGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMuYnJlYWNoRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmJyZWFjaEZsYXNoIC0gZHQgKiAyLjIpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc2ltOiBEZWVwVGltZVNpbXVsYXRpb24sIHRpbWVTZWM6IG51bWJlciwgc2VsZWN0ZWRUb29sOiBUb29sU2VsZWN0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIFN1YnRsZSBjYW1lcmEgc2hha2Ugb24gdmF1bHQgYnJlYWNoXG4gICAgaWYgKHRoaXMuc2hha2VUaW1lID4gMCkge1xuICAgICAgY29uc3Qgc3ggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyICogdGhpcy5zaGFrZUludGVuc2l0eTtcbiAgICAgIGNvbnN0IHN5ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMiAqIHRoaXMuc2hha2VJbnRlbnNpdHk7XG4gICAgICBjdHgudHJhbnNsYXRlKHN4LCBzeSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3VHdpbGlnaHRCYWNrZHJvcChjdHgsIHRpbWVTZWMsIHNpbS5jdXJyZW50RXJhSW5kZXgpO1xuICAgIHRoaXMuZHJhd0Rlc2VydEdyaWQoY3R4LCBzaW0sIHRpbWVTZWMsIHNlbGVjdGVkVG9vbCk7XG4gICAgdGhpcy5kcmF3U3RydWN0dXJlc0FuZFZpc2l0b3JzKGN0eCwgc2ltLCB0aW1lU2VjKTtcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoY3R4KTtcblxuICAgIGlmICh0aGlzLmJyZWFjaEZsYXNoID4gMCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDIzMiwgNzIsIDg1LCAke3RoaXMuYnJlYWNoRmxhc2ggKiAwLjI0fSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHdpbGlnaHRCYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGltZVNlYzogbnVtYmVyLCBlcmFJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuICAgIGNvbnN0IGhvcml6b25ZID0gaCAqIDAuNDQ7XG5cbiAgICAvLyBTa3kgZ3JhZGllbnQgc2hpZnRzIHNsaWdodGx5IHdhcm1lci9kdXN0aWVyIGluIGRlZXAtdGltZSBlcmFzXG4gICAgY29uc3Qgc2t5ID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGhvcml6b25ZKTtcbiAgICBza3kuYWRkQ29sb3JTdG9wKDAsICcjMTAwODFkJyk7XG4gICAgc2t5LmFkZENvbG9yU3RvcCgwLjQ4LCBlcmFJbmRleCA+PSAyID8gJyMzOTFhM2QnIDogJyMyYTE0NDInKTtcbiAgICBza3kuYWRkQ29sb3JTdG9wKDAuODQsIGVyYUluZGV4ID49IDIgPyAnI2E5NDgyYycgOiAnIzhjMzczNCcpO1xuICAgIHNreS5hZGRDb2xvclN0b3AoMSwgJyNlODdlM2MnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc2t5O1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBob3Jpem9uWSArIDIpO1xuXG4gICAgLy8gRGVzZXJ0IGZsb29yIGdyYWRpZW50XG4gICAgY29uc3QgZ3JvdW5kID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIGhvcml6b25ZLCAwLCBoKTtcbiAgICBncm91bmQuYWRkQ29sb3JTdG9wKDAsICcjNGMyMzJmJyk7XG4gICAgZ3JvdW5kLmFkZENvbG9yU3RvcCgwLjMyLCAnIzI5MTUyOScpO1xuICAgIGdyb3VuZC5hZGRDb2xvclN0b3AoMSwgJyMxNDBiMWUnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JvdW5kO1xuICAgIGN0eC5maWxsUmVjdCgwLCBob3Jpem9uWSwgdywgaCAtIGhvcml6b25ZKTtcblxuICAgIC8vIFR3aW5rbGluZyB6ZW5pdGggc3RhcnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgdHcgPSAwLjQ1ICsgMC41NSAqIE1hdGguc2luKHRpbWVTZWMgKiAxLjQgKyBzLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDI0MCwgMjI0LCAke3R3ICogMC42NX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54ICogdywgcy55ICogaCwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIExvdyBzZXR0aW5nIGRlc2VydCBzdW4gZGlzY1xuICAgIGNvbnN0IHN1blggPSB3ICogMC41O1xuICAgIGNvbnN0IHN1blkgPSBob3Jpem9uWSAtIE1hdGgubWluKDI4LCBoICogMC4wNCk7XG4gICAgY29uc3Qgc3VuUiA9IE1hdGgubWluKDcyLCB3ICogMC4wODUpO1xuICAgIGNvbnN0IHN1bkdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3VuWCwgc3VuWSwgc3VuUiAqIDAuMiwgc3VuWCwgc3VuWSwgc3VuUiAqIDIuNSk7XG4gICAgc3VuR2xvdy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAxOTgsIDEyOCwgMC41NSknKTtcbiAgICBzdW5HbG93LmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDI0MiwgMTIyLCA1NiwgMC4xOCknKTtcbiAgICBzdW5HbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDIsIDEyMiwgNTYsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN1bkdsb3c7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3VuWCwgc3VuWSwgc3VuUiAqIDIuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAxOTYsIDEyNCwgMC43MiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN1blgsIHN1blksIHN1blIgKiAwLjU4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIERpc3RhbnQgbWVzYXMgJiBzdGFyayBtb25vbGl0aCBzaWxob3VldHRlcyBvbiB0aGUgaG9yaXpvblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFmMTAyNyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgaG9yaXpvblkgKyA0KTtcbiAgICBjdHgubGluZVRvKHcgKiAwLjA4LCBob3Jpem9uWSAtIDIyKTtcbiAgICBjdHgubGluZVRvKHcgKiAwLjE4LCBob3Jpem9uWSAtIDIyKTtcbiAgICBjdHgubGluZVRvKHcgKiAwLjIzLCBob3Jpem9uWSAtIDQpO1xuICAgIGN0eC5saW5lVG8odyAqIDAuMzQsIGhvcml6b25ZIC0gMTIpO1xuICAgIGN0eC5saW5lVG8odyAqIDAuNDIsIGhvcml6b25ZICsgMik7XG4gICAgY3R4LmxpbmVUbyh3ICogMC42MSwgaG9yaXpvblkgKyAyKTtcbiAgICBjdHgubGluZVRvKHcgKiAwLjcsIGhvcml6b25ZIC0gMTYpO1xuICAgIGN0eC5saW5lVG8odyAqIDAuODEsIGhvcml6b25ZIC0gMzApO1xuICAgIGN0eC5saW5lVG8odyAqIDAuOTEsIGhvcml6b25ZIC0gMzApO1xuICAgIGN0eC5saW5lVG8odyAqIDAuOTYsIGhvcml6b25ZIC0gMTApO1xuICAgIGN0eC5saW5lVG8odywgaG9yaXpvblkgLSA2KTtcbiAgICBjdHgubGluZVRvKHcsIGhvcml6b25ZICsgMjQpO1xuICAgIGN0eC5saW5lVG8oMCwgaG9yaXpvblkgKyAyNCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBEaXN0YW50IGhvcml6b24gbW9ub2xpdGggc3BpcmVzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMTIwODE5JztcbiAgICBjdHguZmlsbFJlY3QodyAqIDAuMTMsIGhvcml6b25ZIC0gNDgsIDUsIDI4KTtcbiAgICBjdHguZmlsbFJlY3QodyAqIDAuODUsIGhvcml6b25ZIC0gNTYsIDYsIDMwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rlc2VydEdyaWQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBEZWVwVGltZVNpbXVsYXRpb24sXG4gICAgdGltZVNlYzogbnVtYmVyLFxuICAgIHNlbGVjdGVkVG9vbDogVG9vbFNlbGVjdGlvblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBuID0gc2ltLmdyaWRTaXplO1xuICAgIGNvbnN0IHsgdGlsZVcsIHRpbGVIIH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBoYWxmVyA9IHRpbGVXICogMC41O1xuICAgIGNvbnN0IGhhbGZIID0gdGlsZUggKiAwLjU7XG5cbiAgICAvLyBTdWJ0bGUgcGVkZXN0YWwgZHJvcCBzaGFkb3cgYmVuZWF0aCB0aGUgZW50aXJlIGRpYW1vbmQgYm9hcmRcbiAgICBjb25zdCB0b3BQdCA9IHRoaXMuZ3JpZFRvU2NyZWVuKDAsIDApO1xuICAgIGNvbnN0IHJpZ2h0UHQgPSB0aGlzLmdyaWRUb1NjcmVlbihuLCAwKTtcbiAgICBjb25zdCBib3R0b21QdCA9IHRoaXMuZ3JpZFRvU2NyZWVuKG4sIG4pO1xuICAgIGNvbnN0IGxlZnRQdCA9IHRoaXMuZ3JpZFRvU2NyZWVuKDAsIG4pO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDgsIDQsIDE0LCAwLjY1KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odG9wUHQueCwgdG9wUHQueSArIDEwKTtcbiAgICBjdHgubGluZVRvKHJpZ2h0UHQueCwgcmlnaHRQdC55ICsgMTApO1xuICAgIGN0eC5saW5lVG8oYm90dG9tUHQueCwgYm90dG9tUHQueSArIDE0KTtcbiAgICBjdHgubGluZVRvKGxlZnRQdC54LCBsZWZ0UHQueSArIDEwKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIERyYXcgaW5kaXZpZHVhbCBzYW5kLXN3ZXB0IHRpbGVzXG4gICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgbjsgcm93KyspIHtcbiAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IG47IGNvbCsrKSB7XG4gICAgICAgIGNvbnN0IGMgPSB0aGlzLmdyaWRUb1NjcmVlbihjb2wgKyAwLjUsIHJvdyArIDAuNSk7XG4gICAgICAgIGNvbnN0IGlzVmF1bHQgPSBzaW0uaXNWYXVsdENlbGwoY29sLCByb3cpO1xuICAgICAgICBjb25zdCBpc1BlcmltID0gc2ltLmlzUGVyaW1ldGVyQ2VsbChjb2wsIHJvdyk7XG4gICAgICAgIGNvbnN0IGlzSG92ZXJlZCA9XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkQ2VsbCAhPT0gbnVsbCAmJlxuICAgICAgICAgIHRoaXMuaG92ZXJlZENlbGwuY29sID09PSBjb2wgJiZcbiAgICAgICAgICB0aGlzLmhvdmVyZWRDZWxsLnJvdyA9PT0gcm93ICYmXG4gICAgICAgICAgIXNpbS5pc1NpbXVsYXRpbmc7XG5cbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGMueCwgYy55IC0gaGFsZkgpO1xuICAgICAgICBjdHgubGluZVRvKGMueCArIGhhbGZXLCBjLnkpO1xuICAgICAgICBjdHgubGluZVRvKGMueCwgYy55ICsgaGFsZkgpO1xuICAgICAgICBjdHgubGluZVRvKGMueCAtIGhhbGZXLCBjLnkpO1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICAgICAgaWYgKGlzVmF1bHQpIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMyNTEzMjknO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGNoZWNrZXIgPSAoY29sICsgcm93KSAlIDIgPT09IDA7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGNoZWNrZXJcbiAgICAgICAgICAgID8gaXNQZXJpbVxuICAgICAgICAgICAgICA/ICcjNDkyOTM5J1xuICAgICAgICAgICAgICA6ICcjNTMzMDNkJ1xuICAgICAgICAgICAgOiBpc1BlcmltXG4gICAgICAgICAgICAgID8gJyMzZjIzMzQnXG4gICAgICAgICAgICAgIDogJyM0YTJhMzgnO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgICAgLy8gVGlsZSBiZXZlbCBzdHJva2VcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNIb3ZlcmVkXG4gICAgICAgICAgPyBzZWxlY3RlZFRvb2wgPT09ICdlcmFzZSdcbiAgICAgICAgICAgID8gJyNlODQ4NTUnXG4gICAgICAgICAgICA6ICcjZmZiODZjJ1xuICAgICAgICAgIDogJ3JnYmEoMjQyLCAxNTIsIDg4LCAwLjI0KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgPyAyLjIgOiAxO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgaWYgKGlzSG92ZXJlZCAmJiAhaXNWYXVsdCkge1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPVxuICAgICAgICAgICAgc2VsZWN0ZWRUb29sID09PSAnZXJhc2UnXG4gICAgICAgICAgICAgID8gJ3JnYmEoMjMyLCA3MiwgODUsIDAuMjIpJ1xuICAgICAgICAgICAgICA6ICdyZ2JhKDI1NSwgMTg0LCAxMDgsIDAuMTgpJztcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGlzVmF1bHQpIHtcbiAgICAgICAgICB0aGlzLmRyYXdWYXVsdENlbnRlcihjdHgsIGMueCwgYy55LCB0aWxlVywgdGlsZUgsIHNpbS52YXVsdEludGVncml0eSwgdGltZVNlYyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdWYXVsdENlbnRlcihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgdGlsZVc6IG51bWJlcixcbiAgICB0aWxlSDogbnVtYmVyLFxuICAgIGludGVncml0eTogbnVtYmVyLFxuICAgIHRpbWVTZWM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGltZVNlYyAqIDMuMCk7XG4gICAgY29uc3QgZGFuZ2VyID0gaW50ZWdyaXR5IDwgNjA7XG4gICAgY29uc3QgZ2xvd0NvbG9yID0gZGFuZ2VyID8gJzIzMiwgNzIsIDg1JyA6ICcyNDIsIDE0MCwgNTYnO1xuXG4gICAgLy8gU3VidGVycmFuZWFuIGNvbnRhaW5tZW50IGdsb3dcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgMiwgY3gsIGN5LCB0aWxlVyAqIDAuNDQpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKCR7Z2xvd0NvbG9yfSwgJHswLjU4ICogcHVsc2V9KWApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKCR7Z2xvd0NvbG9yfSwgMClgKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3gsIGN5LCB0aWxlVyAqIDAuNDIsIHRpbGVIICogMC40MiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBIZWF2eSBvY3RhZ29uYWwgc3RlZWwvYmFzYWx0IGhhdGNoXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMTUwZDIwJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBkYW5nZXIgPyAnI2U4NDg1NScgOiAnI2YyOGMzOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgdGlsZVcgKiAwLjI2LCB0aWxlSCAqIDAuMjYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIElubmVyIHZhdWx0IHNlYWwgcmluZ1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKCR7Z2xvd0NvbG9yfSwgJHswLjcgKyAwLjMgKiBwdWxzZX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3ksIHRpbGVXICogMC4xNCwgdGlsZUggKiAwLjE0LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ3Jpc3AgbGFiZWxcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmYzZTInO1xuICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDksIE1hdGgucm91bmQodGlsZVcgKiAwLjEzKSl9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoJ1ZBVUxUJywgY3gsIGN5ICsgdGlsZUggKiAwLjM0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0cnVjdHVyZXNBbmRWaXNpdG9ycyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IERlZXBUaW1lU2ltdWxhdGlvbixcbiAgICB0aW1lU2VjOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gUGFpbnRlcidzIGFsZ29yaXRobSBzb3J0IGJ5IChjb2wgKyByb3cpIHNvIGNsb3NlciByb3dzIGRyYXcgb3ZlciBmYXJ0aGVyIHJvd3NcbiAgICB0eXBlIERyYXdJdGVtID1cbiAgICAgIHwgeyBraW5kOiAndGlsZSc7IGRlcHRoOiBudW1iZXI7IHRpbGU6IFBsYWNlZFRpbGUgfVxuICAgICAgfCB7IGtpbmQ6ICd2aXNpdG9yJzsgZGVwdGg6IG51bWJlcjsgdmlzaXRvcjogVmlzaXRvckFnZW50IH07XG5cbiAgICBjb25zdCBpdGVtczogRHJhd0l0ZW1bXSA9IFtdO1xuICAgIGZvciAoY29uc3QgdGlsZSBvZiBzaW0udGlsZXMudmFsdWVzKCkpIHtcbiAgICAgIGl0ZW1zLnB1c2goeyBraW5kOiAndGlsZScsIGRlcHRoOiB0aWxlLmNvbCArIHRpbGUucm93LCB0aWxlIH0pO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHYgb2Ygc2ltLnZpc2l0b3JzKSB7XG4gICAgICBpdGVtcy5wdXNoKHsga2luZDogJ3Zpc2l0b3InLCBkZXB0aDogdi54ICsgdi55ICsgMC4xNSwgdmlzaXRvcjogdiB9KTtcbiAgICB9XG4gICAgaXRlbXMuc29ydCgoYSwgYikgPT4gYS5kZXB0aCAtIGIuZGVwdGgpO1xuXG4gICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZW1zKSB7XG4gICAgICBpZiAoaXRlbS5raW5kID09PSAndGlsZScpIHtcbiAgICAgICAgdGhpcy5kcmF3VGlsZUFydChjdHgsIGl0ZW0udGlsZSwgdGltZVNlYyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRyYXdWaXNpdG9yKGN0eCwgaXRlbS52aXNpdG9yLCB0aW1lU2VjKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaWxlQXJ0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB0aWxlOiBQbGFjZWRUaWxlLCB0aW1lU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5ncmlkVG9TY3JlZW4odGlsZS5jb2wgKyAwLjUsIHRpbGUucm93ICsgMC41KTtcbiAgICBjb25zdCB7IHRpbGVXLCB0aWxlSCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgcyA9IHRpbGVXIC8gODA7IC8vIG5vcm1hbGl6ZWQgc2NhbGUgZmFjdG9yXG4gICAgY29uc3QgaW50ZWcgPSB0aWxlLmludGVncml0eTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjLngsIGMueSk7XG5cbiAgICAvLyBTdWJ0bGUgcG9wLWluIHNjYWxlIHdoZW4gZnJlc2hseSBwbGFjZWRcbiAgICBjb25zdCBhZ2UgPSAocGVyZm9ybWFuY2Uubm93KCkgLSB0aWxlLnBsYWNlZEF0KSAvIDE4MDtcbiAgICBpZiAoYWdlID49IDAgJiYgYWdlIDwgMSkge1xuICAgICAgY29uc3QgcG9wID0gMC43MiArIDAuMjggKiBNYXRoLnNpbihhZ2UgKiBNYXRoLlBJICogMC41KTtcbiAgICAgIGN0eC5zY2FsZShwb3AsIHBvcCk7XG4gICAgfVxuXG4gICAgLy8gV2VhdGhlcmluZyBmYWRlIHNsaWdodGx5IGFzIGludGVncml0eSBkcm9wc1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNDIgKyAwLjU4ICogaW50ZWc7XG5cbiAgICBzd2l0Y2ggKHRpbGUuaWQpIHtcbiAgICAgIGNhc2UgJ3Rob3Jucyc6XG4gICAgICAgIHRoaXMuYXJ0VGhvcm5zKGN0eCwgcywgaW50ZWcpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21vbm9saXRoJzpcbiAgICAgICAgdGhpcy5hcnRNb25vbGl0aChjdHgsIHMsIGludGVnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdjaGFzbSc6XG4gICAgICAgIHRoaXMuYXJ0Q2hhc20oY3R4LCB0aWxlVywgdGlsZUgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3J1YmJsZSc6XG4gICAgICAgIHRoaXMuYXJ0UnViYmxlKGN0eCwgcyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnc3VmZmVyaW5nJzpcbiAgICAgICAgdGhpcy5hcnRTdGVsZUJhc2UoY3R4LCBzLCBpbnRlZywgJyNhNzhiZmEnKTtcbiAgICAgICAgdGhpcy5hcnRTdWZmZXJpbmdGYWNlKGN0eCwgcywgaW50ZWcpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3NrdWxsJzpcbiAgICAgICAgdGhpcy5hcnRTdGVsZUJhc2UoY3R4LCBzLCBpbnRlZywgJyNmNTllMGInKTtcbiAgICAgICAgdGhpcy5hcnRTa3VsbChjdHgsIHMsIGludGVnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd0cmVmb2lsJzpcbiAgICAgICAgdGhpcy5hcnRTdGVsZUJhc2UoY3R4LCBzLCBpbnRlZywgdGlsZS5kcmlmdGVkID8gJyNmYWNjMTUnIDogJyNmOTczMTYnKTtcbiAgICAgICAgdGhpcy5hcnRUcmVmb2lsKGN0eCwgcywgdGlsZS5kcmlmdGVkLCB0aW1lU2VjKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdyYXlzJzpcbiAgICAgICAgdGhpcy5hcnRTdGVsZUJhc2UoY3R4LCBzLCBpbnRlZywgJyNmOTczMTYnKTtcbiAgICAgICAgdGhpcy5hcnREYW5nZXJSYXlzKGN0eCwgcyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnaGFuZCc6XG4gICAgICAgIHRoaXMuYXJ0U3RlbGVCYXNlKGN0eCwgcywgaW50ZWcsICcjZTg0ODU1Jyk7XG4gICAgICAgIHRoaXMuYXJ0Rm9yYmlkZGVuSGFuZChjdHgsIHMpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3N0b3J5X3N0b25lJzpcbiAgICAgICAgdGhpcy5hcnRTdG9yeVN0b25lKGN0eCwgcywgdGltZVNlYyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY2hhbnRfYmVhY29uJzpcbiAgICAgICAgdGhpcy5hcnRDaGFudEJlYWNvbihjdHgsIHMsIHRpbWVTZWMsIGludGVnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdib3VuZGFyeSc6XG4gICAgICAgIHRoaXMuYXJ0Qm91bmRhcnlDYWlybihjdHgsIHMsIHRpbWVTZWMpO1xuICAgICAgICBicmVhaztcbiAgICB9XG5cbiAgICAvLyBFcm9zaW9uIGNyYWNrcyBvdmVybGF5IHdoZW4gd2VhdGhlcmVkXG4gICAgaWYgKGludGVnIDwgMC43MiAmJiB0aWxlLmlkICE9PSAnY2hhc20nKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDUsIDE5MCwgMTQwLCAwLjQyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtNiAqIHMsIC04ICogcyk7XG4gICAgICBjdHgubGluZVRvKC0xICogcywgLTE2ICogcyk7XG4gICAgICBjdHgubGluZVRvKDUgKiBzLCAtMTEgKiBzKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcnRUaG9ybnMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHM6IG51bWJlciwgaW50ZWc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhTY2FsZSA9IDAuNjUgKyAwLjM1ICogaW50ZWc7XG4gICAgLy8gQ2FzdCB0d2lsaWdodCBzaGFkb3dcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDQsIDE4LCAwLjUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoNiAqIHMsIDMgKiBzLCAyMiAqIHMsIDkgKiBzLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGNvbnN0IHNwaWtlcyA9IFtcbiAgICAgIHsgYng6IC0xNCwgYnk6IDQsIHR4OiAtMjYsIHR5OiAtMjQgfSxcbiAgICAgIHsgYng6IC01LCBieTogNiwgdHg6IC0xMCwgdHk6IC0zOCB9LFxuICAgICAgeyBieDogMiwgYnk6IDUsIHR4OiA2LCB0eTogLTQ0IH0sXG4gICAgICB7IGJ4OiAxMCwgYnk6IDYsIHR4OiAyMiwgdHk6IC0zMCB9LFxuICAgICAgeyBieDogMCwgYnk6IDEwLCB0eDogLTIsIHR5OiAtMjIgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3Qgc3Agb2Ygc3Bpa2VzKSB7XG4gICAgICBjb25zdCB0aXBZID0gc3AudHkgKiBoU2NhbGU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxMjBiMWMnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygoc3AuYnggLSA1KSAqIHMsIHNwLmJ5ICogcyk7XG4gICAgICBjdHgubGluZVRvKHNwLnR4ICogcywgdGlwWSAqIHMpO1xuICAgICAgY3R4LmxpbmVUbygoc3AuYnggKyA1KSAqIHMsIHNwLmJ5ICogcyk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBCdXJudCBvcmFuZ2Ugc3Vuc2V0IHJpbSBoaWdobGlnaHRcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjI4YzM4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjMgKiBzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzcC50eCAqIHMsIHRpcFkgKiBzKTtcbiAgICAgIGN0eC5saW5lVG8oKHNwLmJ4ICsgNCkgKiBzLCBzcC5ieSAqIHMpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXJ0TW9ub2xpdGgoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHM6IG51bWJlciwgaW50ZWc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGggPSAoNDggKiAoMC43NSArIDAuMjUgKiBpbnRlZykpICogcztcbiAgICBjb25zdCB3ID0gMTYgKiBzO1xuXG4gICAgLy8gTG9uZyBzdGFyayB0d2lsaWdodCBzaGFkb3dcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMywgMTUsIDAuNTUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCA2ICogcyk7XG4gICAgY3R4LmxpbmVUbygyOCAqIHMsIDEyICogcyk7XG4gICAgY3R4LmxpbmVUbygyMiAqIHMsIC00ICogcyk7XG4gICAgY3R4LmxpbmVUbygtNiAqIHMsIDIgKiBzKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIExlZnQgZGFyayBmYWNlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMTAwOTFhJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygtdyAqIDAuNiwgNSAqIHMpO1xuICAgIGN0eC5saW5lVG8oMCwgOSAqIHMpO1xuICAgIGN0eC5saW5lVG8oMCwgOSAqIHMgLSBoKTtcbiAgICBjdHgubGluZVRvKC13ICogMC42LCA1ICogcyAtIGgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gUmlnaHQgaWxsdW1pbmF0ZWQgdHdpbGlnaHQgZmFjZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzI1MTczOCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgOSAqIHMpO1xuICAgIGN0eC5saW5lVG8odyAqIDAuNiwgNSAqIHMpO1xuICAgIGN0eC5saW5lVG8odyAqIDAuNiwgNSAqIHMgLSBoKTtcbiAgICBjdHgubGluZVRvKDAsIDkgKiBzIC0gaCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTaGFycCBhbWJlciBlZGdlIGJldmVsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmMjhjMzgnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQgKiBzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIDkgKiBzKTtcbiAgICBjdHgubGluZVRvKDAsIDkgKiBzIC0gaCk7XG4gICAgY3R4LmxpbmVUbyh3ICogMC42LCA1ICogcyAtIGgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXJ0Q2hhc20oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHRpbGVXOiBudW1iZXIsIHRpbGVIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBodyA9IHRpbGVXICogMC4zNjtcbiAgICBjb25zdCBoaCA9IHRpbGVIICogMC4zNjtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwOTA0MTEnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIC1oaCk7XG4gICAgY3R4LmxpbmVUbyhodywgMCk7XG4gICAgY3R4LmxpbmVUbygwLCBoaCk7XG4gICAgY3R4LmxpbmVUbygtaHcsIDApO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gSW5uZXIgdGVycmFjZWQgcmltXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNhODUzMzQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oLWh3ICogMC43MiwgLWhoICogMC4xMik7XG4gICAgY3R4LmxpbmVUbygwLCAtaGggKiAwLjcyKTtcbiAgICBjdHgubGluZVRvKGh3ICogMC43MiwgLWhoICogMC4xMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcnRSdWJibGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJvY2tzID0gW1xuICAgICAgWy0xNCwgMiwgMTAsIDZdLFxuICAgICAgWy0zLCAtNCwgMTIsIDhdLFxuICAgICAgWzEwLCAzLCA5LCA2XSxcbiAgICAgIFsyLCA3LCAxMSwgNV0sXG4gICAgICBbLTksIDgsIDgsIDVdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbcngsIHJ5LCBydywgcmhdIG9mIHJvY2tzKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMyMTE1MmInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygocnggLSBydyAqIDAuNSkgKiBzLCByeSAqIHMpO1xuICAgICAgY3R4LmxpbmVUbyhyeCAqIHMsIChyeSAtIHJoKSAqIHMpO1xuICAgICAgY3R4LmxpbmVUbygocnggKyBydyAqIDAuNSkgKiBzLCAocnkgKyAxKSAqIHMpO1xuICAgICAgY3R4LmxpbmVUbygocnggLSBydyAqIDAuMikgKiBzLCAocnkgKyByaCAqIDAuNSkgKiBzKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDIsIDE0MCwgNTYsIDAuMzgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXJ0U3RlbGVCYXNlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzOiBudW1iZXIsIGludGVnOiBudW1iZXIsIHJpbUNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBoID0gKDMyICogKDAuNzIgKyAwLjI4ICogaW50ZWcpKSAqIHM7XG4gICAgY29uc3QgdyA9IDI0ICogcztcbiAgICAvLyBTaGFkb3dcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMywgMTUsIDAuNDUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoNSAqIHMsIDUgKiBzLCAxNiAqIHMsIDcgKiBzLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEZsYXQgY2FydmVkIHN0b25lIHRhYmxldFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFiMTEyYSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcmltQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNiAqIHM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oLXcgKiAwLjUsIDUgKiBzKTtcbiAgICBjdHgubGluZVRvKC13ICogMC40NCwgNSAqIHMgLSBoKTtcbiAgICBjdHgubGluZVRvKHcgKiAwLjQ0LCA1ICogcyAtIGgpO1xuICAgIGN0eC5saW5lVG8odyAqIDAuNSwgNSAqIHMpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXJ0U3VmZmVyaW5nRmFjZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgczogbnVtYmVyLCBfaW50ZWc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN5ID0gLTEzICogcztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y3ZWZlNic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjdlZmU2JztcbiAgICBjdHgubGluZVdpZHRoID0gMS42ICogcztcbiAgICAvLyBIZWFkIG92YWxcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoMCwgY3ksIDYuNSAqIHMsIDguMiAqIHMsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gSG9sbG93IGRpc3RyZXNzZWQgZXllc1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKC0yLjQgKiBzLCBjeSAtIDIgKiBzLCAxLjMgKiBzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmFyYygyLjQgKiBzLCBjeSAtIDIgKiBzLCAxLjMgKiBzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICAvLyBPcGVuIGhvcnJpZmllZCBtb3V0aFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgwLCBjeSArIDMgKiBzLCAyLjIgKiBzLCAzLjIgKiBzLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcnRTa3VsbChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgczogbnVtYmVyLCBfaW50ZWc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN5ID0gLTE0ICogcztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmN2VmZTYnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIGN5IC0gMSAqIHMsIDYgKiBzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguZmlsbFJlY3QoLTMuNSAqIHMsIGN5ICsgMyAqIHMsIDcgKiBzLCAzLjUgKiBzKTtcbiAgICAvLyBFeWUgc29ja2V0c1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFiMTEyYSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoLTIuMiAqIHMsIGN5IC0gMSAqIHMsIDEuNiAqIHMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKDIuMiAqIHMsIGN5IC0gMSAqIHMsIDEuNiAqIHMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcnRUcmVmb2lsKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzOiBudW1iZXIsIGRyaWZ0ZWQ6IGJvb2xlYW4sIHRpbWVTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN5ID0gLTEzICogcztcbiAgICBpZiAoZHJpZnRlZCkge1xuICAgICAgLy8gQ3VsdHVyYWwgZHJpZnQ6IHZpc3VhbGx5IG1vcnBocyBpbnRvIGEgZ2xvd2luZyBkZWNvcmF0aXZlIGZsb3dlci9zdW4hXG4gICAgICBjb25zdCBnbG93ID0gMC43ICsgMC4zICogTWF0aC5zaW4odGltZVNlYyAqIDQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1MCwgMjA0LCAyMSwgJHtnbG93fSlgO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChNYXRoLlBJICogMiAqIGkpIC8gNiArIHRpbWVTZWMgKiAwLjQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoXG4gICAgICAgICAgTWF0aC5jb3MoYSkgKiA1ICogcyxcbiAgICAgICAgICBjeSArIE1hdGguc2luKGEpICogNSAqIHMsXG4gICAgICAgICAgMy4yICogcyxcbiAgICAgICAgICAxLjggKiBzLFxuICAgICAgICAgIGEsXG4gICAgICAgICAgMCxcbiAgICAgICAgICBNYXRoLlBJICogMlxuICAgICAgICApO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmYmViJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgY3ksIDIuNSAqIHMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y5NzMxNic7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCBzdGFydEEgPSAtTWF0aC5QSSAvIDIgKyAoaSAqIE1hdGguUEkgKiAyKSAvIDMgLSAwLjQyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oMCwgY3kpO1xuICAgICAgICBjdHguYXJjKDAsIGN5LCA3LjUgKiBzLCBzdGFydEEsIHN0YXJ0QSArIDAuODQpO1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxYjExMmEnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCBjeSwgMi4yICogcywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFydERhbmdlclJheXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN5ID0gLTEwICogcztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmYjg2Yyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuOCAqIHM7XG4gICAgY29uc3QgYW5nbGVzID0gWy0yLjQsIC0xLjksIC0xLjU3LCAtMS4yNCwgLTAuNzRdO1xuICAgIGZvciAoY29uc3QgYSBvZiBhbmdsZXMpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgY3kgKyA0ICogcyk7XG4gICAgICBjdHgubGluZVRvKE1hdGguY29zKGEpICogMTEgKiBzLCBjeSArIDQgKiBzICsgTWF0aC5zaW4oYSkgKiAxMyAqIHMpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXJ0Rm9yYmlkZGVuSGFuZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3kgPSAtMTMgKiBzO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y3ZWZlNic7XG4gICAgY3R4LmZpbGxSZWN0KC00ICogcywgY3kgLSAxICogcywgOCAqIHMsIDcgKiBzKTtcbiAgICBmb3IgKGxldCBpID0gLTM7IGkgPD0gMzsgaSArPSAyKSB7XG4gICAgICBjdHguZmlsbFJlY3QoKGkgLSAwLjYpICogcywgY3kgLSA3ICogcywgMS4zICogcywgNiAqIHMpO1xuICAgIH1cbiAgICAvLyBSZWQgcHJvaGliaXRpb24gc2xhc2hcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2U4NDg1NSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMiAqIHM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oLTcgKiBzLCBjeSAtIDcgKiBzKTtcbiAgICBjdHgubGluZVRvKDcgKiBzLCBjeSArIDcgKiBzKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICBwcml2YXRlIGFydFN0b3J5U3RvbmUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHM6IG51bWJlciwgdGltZVNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRpbWVTZWMgKiAyLjQpO1xuICAgIC8vIEdyb3VuZCBnYXRoZXJpbmcgcmluZ1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDc2LCAyMDEsIDE3NiwgJHswLjUgKyAwLjM1ICogcHVsc2V9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIgKiBzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgwLCAyICogcywgMTggKiBzLCA5ICogcywgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENlbnRyYWwgY2FydmVkIHN0b3J5IHBpbGxhclxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFiMjYzOCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM0Y2M5YjAnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjUgKiBzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKC03ICogcywgNCAqIHMpO1xuICAgIGN0eC5saW5lVG8oLTQgKiBzLCAtMjIgKiBzKTtcbiAgICBjdHgubGluZVRvKDQgKiBzLCAtMjIgKiBzKTtcbiAgICBjdHgubGluZVRvKDcgKiBzLCA0ICogcyk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRmxvYXRpbmcgZm9sa2xvcmUgcmVzb25hbmNlIGhhbG9cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg5NCwgMjM0LCAyMTIsICR7MC40NSAqIHB1bHNlfSlgO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgwLCAtMTQgKiBzIC0gcHVsc2UgKiA0ICogcywgMTAgKiBzLCA0ICogcywgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXJ0Q2hhbnRCZWFjb24oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHM6IG51bWJlciwgdGltZVNlYzogbnVtYmVyLCBpbnRlZzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaCA9ICgzOCAqICgwLjc1ICsgMC4yNSAqIGludGVnKSkgKiBzO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzE2MTEyNCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM1ZWVhZDQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQgKiBzO1xuICAgIC8vIFR3aW4gd2luZCBmbHV0ZXNcbiAgICBjdHguZmlsbFJlY3QoLTkgKiBzLCA0ICogcyAtIGgsIDYgKiBzLCBoKTtcbiAgICBjdHguc3Ryb2tlUmVjdCgtOSAqIHMsIDQgKiBzIC0gaCwgNiAqIHMsIGgpO1xuICAgIGN0eC5maWxsUmVjdCgyICogcywgNCAqIHMgLSBoICogMC44LCA2ICogcywgaCAqIDAuOCk7XG4gICAgY3R4LnN0cm9rZVJlY3QoMiAqIHMsIDQgKiBzIC0gaCAqIDAuOCwgNiAqIHMsIGggKiAwLjgpO1xuXG4gICAgLy8gQWNvdXN0aWMgd2luZCB3YXZlIGFyY3NcbiAgICBjb25zdCBwaGFzZSA9ICh0aW1lU2VjICogMS44KSAlIDE7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoOTQsIDIzNCwgMjEyLCAkeygxIC0gcGhhc2UpICogMC43fSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjUgKiBzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDQgKiBzLCA0ICogcyAtIGggKiAwLjc1LCAoOCArIHBoYXNlICogMTgpICogcywgLTAuOCwgMC44KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICBwcml2YXRlIGFydEJvdW5kYXJ5Q2Fpcm4oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHM6IG51bWJlciwgdGltZVNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHVsc2UgPSAwLjYgKyAwLjQgKiBNYXRoLnNpbih0aW1lU2VjICogMi4yKTtcbiAgICAvLyBTdGFja2VkIGRhcmsgc3RvbmVzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMWExMjI4JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzVlZWFkNCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMiAqIHM7XG4gICAgY29uc3QgdGllcnMgPSBbXG4gICAgICB7IHk6IDQsIHJ4OiAxMSwgcnk6IDUgfSxcbiAgICAgIHsgeTogLTMsIHJ4OiA4LCByeTogNCB9LFxuICAgICAgeyB5OiAtOSwgcng6IDUsIHJ5OiAzIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGllcnMpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIHQueSAqIHMsIHQucnggKiBzLCB0LnJ5ICogcywgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgLy8gVGFib28gZ2x5cGggc3Bhcmsgb24gdG9wXG4gICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDk0LCAyMzQsIDIxMiwgJHtwdWxzZX0pYDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAtMTQgKiBzLCAyLjUgKiBzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Zpc2l0b3IoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHY6IFZpc2l0b3JBZ2VudCwgdGltZVNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHQgPSB0aGlzLmdyaWRUb1NjcmVlbih2LnggKyAwLjUsIHYueSArIDAuNSk7XG4gICAgY29uc3QgcyA9IHRoaXMubGF5b3V0LnRpbGVXIC8gODA7XG4gICAgY29uc3QgYm9iID0gTWF0aC5hYnMoTWF0aC5zaW4odGltZVNlYyAqIDcgKyB2LmlkKSkgKiAzICogcztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShwdC54LCBwdC55IC0gYm9iKTtcblxuICAgIC8vIEdyb3VuZCBzaGFkb3dcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMCwgMCwgMCwgMC40NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgwLCA0ICogcyArIGJvYiwgOCAqIHMsIDMuNSAqIHMsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3R5bGl6ZWQgdHJhdmVsZXIgc2lsaG91ZXR0ZVxuICAgIGNvbnN0IGNsb2FrQ29sb3IgPVxuICAgICAgdi5zdGF0ZSA9PT0gJ2RpZ2dpbmcnXG4gICAgICAgID8gJyNlODQ4NTUnXG4gICAgICAgIDogdi5zdGF0ZSA9PT0gJ2ZsZWVpbmcnXG4gICAgICAgICAgPyAnIzRjYzliMCdcbiAgICAgICAgICA6ICcjZmJiZjI0JztcblxuICAgIGN0eC5maWxsU3R5bGUgPSBjbG9ha0NvbG9yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKC02ICogcywgMyAqIHMpO1xuICAgIGN0eC5saW5lVG8oLTMgKiBzLCAtMTIgKiBzKTtcbiAgICBjdHgubGluZVRvKDMgKiBzLCAtMTIgKiBzKTtcbiAgICBjdHgubGluZVRvKDYgKiBzLCAzICogcyk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBIZWFkXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmNGU2JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAtMTYgKiBzLCAzLjggKiBzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEZsb2F0aW5nIHJlYWN0aW9uIGJhZGdlXG4gICAgY29uc3QgYmFkZ2VZID0gLTI4ICogcztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCgxMSAqIHMpKX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh2LmJhZGdlKS53aWR0aCArIDEwO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOCwgMTAsIDMwLCAwLjkpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjbG9ha0NvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmZpbGxSZWN0KC10dyAqIDAuNSwgYmFkZ2VZIC0gOSwgdHcsIDE4KTtcbiAgICBjdHguc3Ryb2tlUmVjdCgtdHcgKiAwLjUsIGJhZGdlWSAtIDksIHR3LCAxOCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY2ZWMnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHYuYmFkZ2UsIDAsIGJhZGdlWSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFydGljbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgLy8gQW1iaWVudCB0d2lsaWdodCBkdXN0XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuZHVzdCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBwLmFscGhhO1xuICAgICAgY3R4LmZpbGxSZWN0KHAueCAqIHRoaXMud2lkdGgsIHAueSAqIHRoaXMuaGVpZ2h0LCBwLnNpemUgKiAyLjIsIHAuc2l6ZSAqIDAuNyk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICAvLyBQbGFjZW1lbnQgLyBicmVhY2ggc3BhcmtzXG4gICAgZm9yIChjb25zdCBmcCBvZiB0aGlzLmZ4UGFydGljbGVzKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZnAuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBmcC5hbHBoYTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZnAueCwgZnAueSwgZnAuc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEVSQVMsIFNDRU5BUklPUywgVElMRVMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHtcbiAgRXJhRGVmLFxuICBFcmFMb2dFbnRyeSxcbiAgUGxhY2VkVGlsZSxcbiAgU2NlbmFyaW9EZWYsXG4gIFNpdGVNZXRyaWNzLFxuICBUaWxlSWQsXG4gIFZpc2l0b3JBZ2VudCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25FcmFTdGFydDogKGVyYTogRXJhRGVmKSA9PiB2b2lkO1xuICBvblZpc2l0b3JGbGVlOiAodmlzaXRvcjogVmlzaXRvckFnZW50KSA9PiB2b2lkO1xuICBvblZhdWx0QnJlYWNoOiAodmlzaXRvcjogVmlzaXRvckFnZW50LCBkYW1hZ2U6IG51bWJlcikgPT4gdm9pZDtcbiAgb25TaW11bGF0aW9uQ29tcGxldGU6IChwYXNzZWQ6IGJvb2xlYW4sIHNjb3JlOiBudW1iZXIsIHRpcDogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRGVlcFRpbWVTaW11bGF0aW9uIHtcbiAgcHVibGljIHNjZW5hcmlvOiBTY2VuYXJpb0RlZiA9IFNDRU5BUklPU1swXTtcbiAgcHVibGljIHRpbGVzOiBNYXA8c3RyaW5nLCBQbGFjZWRUaWxlPiA9IG5ldyBNYXAoKTtcbiAgcHVibGljIGJ1ZGdldFNwZW50ID0gMDtcbiAgcHVibGljIHZhdWx0SW50ZWdyaXR5ID0gMTAwO1xuICBwdWJsaWMgY3VycmVudEVyYUluZGV4ID0gLTE7XG4gIHB1YmxpYyBjdXJyZW50WWVhciA9IDA7XG4gIHB1YmxpYyBlcmFUaW1lciA9IDA7XG4gIHB1YmxpYyBzaW1TcGVlZCA9IDE7XG4gIHB1YmxpYyBpc1NpbXVsYXRpbmcgPSBmYWxzZTtcbiAgcHVibGljIHZpc2l0b3JzOiBWaXNpdG9yQWdlbnRbXSA9IFtdO1xuICBwdWJsaWMgZXJhTG9nczogRXJhTG9nRW50cnlbXSA9IFtdO1xuICBwdWJsaWMgbGFzdFNjb3JlID0gMDtcbiAgcHVibGljIGxhc3RQYXNzZWQgPSBmYWxzZTtcbiAgcHVibGljIGxhc3RUaXAgPSAnJztcblxuICBwcml2YXRlIG5leHRWaXNpdG9ySWQgPSAxO1xuICBwcml2YXRlIGVyYUJyZWFjaGVzID0gMDtcbiAgcHJpdmF0ZSBlcmFGbGVlcyA9IDA7XG4gIHByaXZhdGUgZXJhRHVyYXRpb24gPSA0LjI7IC8vIHNlY29uZHMgcGVyIGVyYSBhdCAxeCBzcGVlZFxuXG4gIHB1YmxpYyBnZXQgZ3JpZFNpemUoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zY2VuYXJpby5ncmlkU2l6ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgdmF1bHRDb2woKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5mbG9vcih0aGlzLnNjZW5hcmlvLmdyaWRTaXplIC8gMik7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHZhdWx0Um93KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGguZmxvb3IodGhpcy5zY2VuYXJpby5ncmlkU2l6ZSAvIDIpO1xuICB9XG5cbiAgcHVibGljIGdldCBidWRnZXRSZW1haW5pbmcoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5tYXgoMCwgdGhpcy5zY2VuYXJpby5idWRnZXQgLSB0aGlzLmJ1ZGdldFNwZW50KTtcbiAgfVxuXG4gIHB1YmxpYyBrZXkoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogc3RyaW5nIHtcbiAgICByZXR1cm4gYCR7Y29sfSwke3Jvd31gO1xuICB9XG5cbiAgcHVibGljIGlzVmF1bHRDZWxsKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIHJldHVybiBjb2wgPT09IHRoaXMudmF1bHRDb2wgJiYgcm93ID09PSB0aGlzLnZhdWx0Um93O1xuICB9XG5cbiAgcHVibGljIGlzUGVyaW1ldGVyQ2VsbChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgY29sID09PSAwIHx8XG4gICAgICByb3cgPT09IDAgfHxcbiAgICAgIGNvbCA9PT0gdGhpcy5ncmlkU2l6ZSAtIDEgfHxcbiAgICAgIHJvdyA9PT0gdGhpcy5ncmlkU2l6ZSAtIDFcbiAgICApO1xuICB9XG5cbiAgcHVibGljIGxvYWRTY2VuYXJpbyhzaXRlSWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGZvdW5kID0gU0NFTkFSSU9TLmZpbmQoKHMpID0+IHMuaWQgPT09IHNpdGVJZCkgPz8gU0NFTkFSSU9TWzBdO1xuICAgIHRoaXMuc2NlbmFyaW8gPSBmb3VuZDtcbiAgICB0aGlzLmNsZWFyR3JpZCgpO1xuICB9XG5cbiAgcHVibGljIGNsZWFyR3JpZCgpOiB2b2lkIHtcbiAgICB0aGlzLnRpbGVzLmNsZWFyKCk7XG4gICAgdGhpcy5idWRnZXRTcGVudCA9IDA7XG4gICAgdGhpcy5yZXNldFNpbXVsYXRpb25TdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0U2ltdWxhdGlvblN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMudmF1bHRJbnRlZ3JpdHkgPSAxMDA7XG4gICAgdGhpcy5jdXJyZW50RXJhSW5kZXggPSAtMTtcbiAgICB0aGlzLmN1cnJlbnRZZWFyID0gMDtcbiAgICB0aGlzLmVyYVRpbWVyID0gMDtcbiAgICB0aGlzLmlzU2ltdWxhdGluZyA9IGZhbHNlO1xuICAgIHRoaXMudmlzaXRvcnMgPSBbXTtcbiAgICB0aGlzLmVyYUxvZ3MgPSBbXTtcbiAgICB0aGlzLmVyYUJyZWFjaGVzID0gMDtcbiAgICB0aGlzLmVyYUZsZWVzID0gMDtcbiAgICBmb3IgKGNvbnN0IHRpbGUgb2YgdGhpcy50aWxlcy52YWx1ZXMoKSkge1xuICAgICAgdGlsZS5pbnRlZ3JpdHkgPSAxLjA7XG4gICAgICB0aWxlLmRyaWZ0ZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxhY2VUaWxlKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgdGlsZUlkOiBUaWxlSWQsIG5vd01zOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5pc1NpbXVsYXRpbmcpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoY29sIDwgMCB8fCByb3cgPCAwIHx8IGNvbCA+PSB0aGlzLmdyaWRTaXplIHx8IHJvdyA+PSB0aGlzLmdyaWRTaXplKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuaXNWYXVsdENlbGwoY29sLCByb3cpKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBkZWYgPSBUSUxFU1t0aWxlSWRdO1xuICAgIGNvbnN0IGsgPSB0aGlzLmtleShjb2wsIHJvdyk7XG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLnRpbGVzLmdldChrKTtcblxuICAgIGlmIChleGlzdGluZykge1xuICAgICAgaWYgKGV4aXN0aW5nLmlkID09PSB0aWxlSWQpIHJldHVybiBmYWxzZTtcbiAgICAgIGNvbnN0IHJlZnVuZCA9IFRJTEVTW2V4aXN0aW5nLmlkXS5jb3N0O1xuICAgICAgaWYgKHRoaXMuYnVkZ2V0UmVtYWluaW5nICsgcmVmdW5kIDwgZGVmLmNvc3QpIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMuYnVkZ2V0U3BlbnQgPSB0aGlzLmJ1ZGdldFNwZW50IC0gcmVmdW5kICsgZGVmLmNvc3Q7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLmJ1ZGdldFJlbWFpbmluZyA8IGRlZi5jb3N0KSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLmJ1ZGdldFNwZW50ICs9IGRlZi5jb3N0O1xuICAgIH1cblxuICAgIHRoaXMudGlsZXMuc2V0KGssIHtcbiAgICAgIGlkOiB0aWxlSWQsXG4gICAgICBjb2wsXG4gICAgICByb3csXG4gICAgICBpbnRlZ3JpdHk6IDEuMCxcbiAgICAgIGRyaWZ0ZWQ6IGZhbHNlLFxuICAgICAgcGxhY2VkQXQ6IG5vd01zLFxuICAgIH0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlbW92ZVRpbGUoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuaXNTaW11bGF0aW5nKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgayA9IHRoaXMua2V5KGNvbCwgcm93KTtcbiAgICBjb25zdCBleGlzdGluZyA9IHRoaXMudGlsZXMuZ2V0KGspO1xuICAgIGlmICghZXhpc3RpbmcpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmJ1ZGdldFNwZW50ID0gTWF0aC5tYXgoMCwgdGhpcy5idWRnZXRTcGVudCAtIFRJTEVTW2V4aXN0aW5nLmlkXS5jb3N0KTtcbiAgICB0aGlzLnRpbGVzLmRlbGV0ZShrKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBpc1NoaWVsZGVkQnlNb25vbGl0aChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBkaXJzID0gW1xuICAgICAgWzEsIDBdLFxuICAgICAgWy0xLCAwXSxcbiAgICAgIFswLCAxXSxcbiAgICAgIFswLCAtMV0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtkYywgZHJdIG9mIGRpcnMpIHtcbiAgICAgIGNvbnN0IG5laWdoYm9yID0gdGhpcy50aWxlcy5nZXQodGhpcy5rZXkoY29sICsgZGMsIHJvdyArIGRyKSk7XG4gICAgICBpZiAobmVpZ2hib3IgJiYgVElMRVNbbmVpZ2hib3IuaWRdLnNoaWVsZHNBZGphY2VudCAmJiBuZWlnaGJvci5pbnRlZ3JpdHkgPiAwLjI1KSB7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICAvKipcbiAgICogQ29tcHV0ZXMgY3VycmVudCBwc3ljaG9sb2dpY2FsICYgZHVyYWJpbGl0eSBtZXRyaWNzIGZvciB0aGUgc2l0ZSxcbiAgICogYWNjb3VudGluZyBmb3IgZXJvc2lvbiwgbGFuZ3VhZ2UgbG9zcywgbW9ub2xpdGggc2hpZWxkaW5nLFxuICAgKiBwZXJpbWV0ZXIgdGFib28gcmluZ3MsIGFuZCB0aGUgUGhhcmFvaCdzIFRvbWIgb3Zlci1tb251bWVudGFsaXppbmcgdHJhcC5cbiAgICovXG4gIHB1YmxpYyBldmFsdWF0ZU1ldHJpY3MobGFuZ3VhZ2VMb3NzT3ZlcnJpZGU/OiBudW1iZXIpOiBTaXRlTWV0cmljcyB7XG4gICAgY29uc3QgZXJhID0gdGhpcy5jdXJyZW50RXJhSW5kZXggPj0gMCA/IEVSQVNbdGhpcy5jdXJyZW50RXJhSW5kZXhdIDogbnVsbDtcbiAgICBjb25zdCBsYW5nTG9zcyA9IGxhbmd1YWdlTG9zc092ZXJyaWRlID8/IChlcmEgPyBlcmEubGFuZ3VhZ2VMb3NzIDogMCk7XG5cbiAgICBsZXQgcmF3RHJlYWQgPSAwO1xuICAgIGxldCByYXdBbGx1cmUgPSAwO1xuICAgIGxldCByYXdPcmFsID0gMDtcbiAgICBsZXQgdG90YWxDbGFyaXR5ID0gMDtcbiAgICBsZXQgY2xhcml0eUNvdW50ID0gMDtcbiAgICBsZXQgbW9ub2xpdGhDb3VudCA9IDA7XG4gICAgbGV0IHBlcmltZXRlckNhaXJucyA9IDA7XG4gICAgbGV0IHNoaWVsZGVkQ291bnQgPSAwO1xuICAgIGxldCBkcmlmdGVkVHJlZm9pbHMgPSAwO1xuXG4gICAgLy8gRmlyc3QgcGFzczogb3JhbCBmaWRlbGl0eSBoZWxwcyBwcmVzZXJ2ZSBwaWN0b2dyYW0gbWVhbmluZ1xuICAgIGZvciAoY29uc3QgdGlsZSBvZiB0aGlzLnRpbGVzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBkZWYgPSBUSUxFU1t0aWxlLmlkXTtcbiAgICAgIGlmIChkZWYub3JhbCA+IDApIHtcbiAgICAgICAgcmF3T3JhbCArPSBkZWYub3JhbCAqIHRpbGUuaW50ZWdyaXR5O1xuICAgICAgfVxuICAgICAgaWYgKHRpbGUuaWQgPT09ICdtb25vbGl0aCcpIG1vbm9saXRoQ291bnQrKztcbiAgICAgIGlmICh0aWxlLmlkID09PSAnYm91bmRhcnknICYmIHRoaXMuaXNQZXJpbWV0ZXJDZWxsKHRpbGUuY29sLCB0aWxlLnJvdykpIHtcbiAgICAgICAgcGVyaW1ldGVyQ2Fpcm5zKys7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgcmluZ0JvbnVzID0gcGVyaW1ldGVyQ2Fpcm5zID49IDQ7XG4gICAgaWYgKHJpbmdCb251cykge1xuICAgICAgcmF3T3JhbCArPSAxNjtcbiAgICAgIHJhd0RyZWFkICs9IDEwO1xuICAgIH1cblxuICAgIGNvbnN0IG9yYWxGaWRlbGl0eSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChyYXdPcmFsKSkpO1xuICAgIGNvbnN0IG9yYWxQcmVzZXJ2YXRpb24gPSAob3JhbEZpZGVsaXR5IC8gMTAwKSAqIDAuMzU7IC8vIFVwIHRvIDM1JSBjdWx0dXJhbCBkcmlmdCByZXNpc3RhbmNlXG5cbiAgICAvLyBTZWNvbmQgcGFzczogZHJlYWQsIGFsbHVyZSwgY2xhcml0eVxuICAgIGZvciAoY29uc3QgdGlsZSBvZiB0aGlzLnRpbGVzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBkZWYgPSBUSUxFU1t0aWxlLmlkXTtcbiAgICAgIGNvbnN0IGVmZkludGVncml0eSA9IE1hdGgubWF4KDAuMDUsIHRpbGUuaW50ZWdyaXR5KTtcblxuICAgICAgLy8gSG93IHdlbGwgdGhpcyBzeW1ib2wncyBtZWFuaW5nIHN1cnZpdmVzIHRoZSBjdXJyZW50IGVyYSdzIGxhbmd1YWdlIGxvc3NcbiAgICAgIGNvbnN0IGJhc2VTdXJ2aXZhbCA9IGRlZi5jdWx0dXJhbFN1cnZpdmFsIC8gMTAwO1xuICAgICAgY29uc3Qgc3Vydml2YWxGYWN0b3IgPSBNYXRoLm1pbihcbiAgICAgICAgMSxcbiAgICAgICAgMSAtIGxhbmdMb3NzICogTWF0aC5tYXgoMCwgMSAtIGJhc2VTdXJ2aXZhbCAtIG9yYWxQcmVzZXJ2YXRpb24pXG4gICAgICApO1xuXG4gICAgICBpZiAoZGVmLmNhdGVnb3J5ID09PSAncGljdG9ncmFtJyAmJiB0aGlzLmlzU2hpZWxkZWRCeU1vbm9saXRoKHRpbGUuY29sLCB0aWxlLnJvdykpIHtcbiAgICAgICAgc2hpZWxkZWRDb3VudCsrO1xuICAgICAgfVxuXG4gICAgICBpZiAodGlsZS5kcmlmdGVkICYmIGRlZi5kcmlmdFRvQWxsdXJlKSB7XG4gICAgICAgIC8vIERyaWZ0ZWQgdHJlZm9pbCBzdG9wcyBkZXRlcnJpbmcgYW5kIGFjdHVhbGx5IGF0dHJhY3RzIGN1cmlvdXMgZXhwbG9yZXJzIVxuICAgICAgICByYXdEcmVhZCArPSBkZWYuZHJlYWQgKiAwLjEyICogZWZmSW50ZWdyaXR5O1xuICAgICAgICByYXdBbGx1cmUgKz0gKGRlZi5hbGx1cmUgKyBkZWYuZHJpZnRUb0FsbHVyZSkgKiBlZmZJbnRlZ3JpdHk7XG4gICAgICAgIGRyaWZ0ZWRUcmVmb2lscysrO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmF3RHJlYWQgKz0gZGVmLmRyZWFkICogZWZmSW50ZWdyaXR5ICogc3Vydml2YWxGYWN0b3I7XG4gICAgICAgIHJhd0FsbHVyZSArPSBkZWYuYWxsdXJlICogZWZmSW50ZWdyaXR5O1xuICAgICAgfVxuXG4gICAgICB0b3RhbENsYXJpdHkgKz0gc3Vydml2YWxGYWN0b3IgKiBlZmZJbnRlZ3JpdHkgKiAxMDA7XG4gICAgICBjbGFyaXR5Q291bnQrKztcbiAgICB9XG5cbiAgICAvLyBQaGFyYW9oJ3MgVG9tYiBUcmFwOiB0b28gbWFueSBncmFuZCBtb25vbGl0aHMgKD4zKSB3aXRob3V0IGVub3VnaCBydWJibGUvZHJlYWQgc3Bpa2VzIGFsbHVyZVxuICAgIGNvbnN0IHBoYXJhb2hQZW5hbHR5ID0gbW9ub2xpdGhDb3VudCA+PSA0O1xuICAgIGlmIChwaGFyYW9oUGVuYWx0eSkge1xuICAgICAgcmF3QWxsdXJlICs9IChtb25vbGl0aENvdW50IC0gMykgKiAxMTtcbiAgICB9XG5cbiAgICAvLyBBcHBseSBzY2VuYXJpbyBjdXJpb3NpdHkgcHJlc3N1cmUgbGlnaHRseSB0byBhbGx1cmVcbiAgICBjb25zdCBzY2FsZWRBbGx1cmUgPSByYXdBbGx1cmUgPiAwID8gcmF3QWxsdXJlICogdGhpcy5zY2VuYXJpby5jdXJpb3NpdHlNdWx0aXBsaWVyIDogcmF3QWxsdXJlO1xuXG4gICAgY29uc3QgZHJlYWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQocmF3RHJlYWQpKSk7XG4gICAgY29uc3QgYWxsdXJlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHNjYWxlZEFsbHVyZSkpKTtcbiAgICBjb25zdCBjbGFyaXR5ID0gY2xhcml0eUNvdW50ID4gMCA/IE1hdGgucm91bmQodG90YWxDbGFyaXR5IC8gY2xhcml0eUNvdW50KSA6IDA7XG5cbiAgICByZXR1cm4ge1xuICAgICAgZHJlYWQsXG4gICAgICBhbGx1cmUsXG4gICAgICBvcmFsOiBvcmFsRmlkZWxpdHksXG4gICAgICBjbGFyaXR5LFxuICAgICAgc2hpZWxkZWRDb3VudCxcbiAgICAgIHJpbmdCb251cyxcbiAgICAgIHBoYXJhb2hQZW5hbHR5LFxuICAgICAgZHJpZnRlZFRyZWZvaWxzLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTaW11bGF0aW9uKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFNpbXVsYXRpb25TdGF0ZSgpO1xuICAgIHRoaXMuaXNTaW11bGF0aW5nID0gdHJ1ZTtcbiAgICB0aGlzLmJlZ2luRXJhKDAsIGNhbGxiYWNrcyk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luRXJhKGVyYUlkeDogbnVtYmVyLCBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudEVyYUluZGV4ID0gZXJhSWR4O1xuICAgIGNvbnN0IGVyYSA9IEVSQVNbZXJhSWR4XTtcbiAgICB0aGlzLmN1cnJlbnRZZWFyID0gZXJhLnllYXI7XG4gICAgdGhpcy5lcmFUaW1lciA9IDA7XG4gICAgdGhpcy5lcmFCcmVhY2hlcyA9IDA7XG4gICAgdGhpcy5lcmFGbGVlcyA9IDA7XG4gICAgdGhpcy52aXNpdG9ycyA9IFtdO1xuXG4gICAgLy8gQXBwbHkgZXJvc2lvbiBhbmQgY3VsdHVyYWwgZHJpZnQgdG8gcGxhY2VkIHRpbGVzXG4gICAgZm9yIChjb25zdCB0aWxlIG9mIHRoaXMudGlsZXMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGRlZiA9IFRJTEVTW3RpbGUuaWRdO1xuICAgICAgY29uc3QgZHVyRmFjdG9yID0gKDEwMCAtIGRlZi5kdXJhYmlsaXR5KSAvIDEwMDsgLy8gZS5nLiwgMC4wOCBmb3IgdGhvcm5zLCAwLjMwIGZvciBwaWN0b2dyYW1zXG4gICAgICBsZXQgc2hpZWxkTXVsdCA9IDEuMDtcbiAgICAgIGlmIChkZWYuY2F0ZWdvcnkgPT09ICdwaWN0b2dyYW0nICYmIHRoaXMuaXNTaGllbGRlZEJ5TW9ub2xpdGgodGlsZS5jb2wsIHRpbGUucm93KSkge1xuICAgICAgICBzaGllbGRNdWx0ID0gMC42NTsgLy8gTW9ub2xpdGggd2luZGJyZWFrcyByZWR1Y2UgZXJvc2lvbiBieSAzNSVcbiAgICAgIH1cbiAgICAgIGNvbnN0IHdlYXIgPSBlcmEuZXJvc2lvblN0ZXAgKiAoMC40NSArIGR1ckZhY3RvciAqIDIuMSkgKiB0aGlzLnNjZW5hcmlvLmVyb3Npb25NdWx0aXBsaWVyICogc2hpZWxkTXVsdDtcbiAgICAgIHRpbGUuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMC4xMiwgdGlsZS5pbnRlZ3JpdHkgLSB3ZWFyKTtcblxuICAgICAgLy8gVHJlZm9pbCBjdWx0dXJhbCBkcmlmdCB0cmlnZ2VycyBmcm9tIFllYXIgMSwwMDArIHdoZW4gbGFuZ3VhZ2UgbG9zcyBpcyBoaWdoXG4gICAgICBpZiAoZGVmLmRyaWZ0VG9BbGx1cmUgJiYgZXJhLmxhbmd1YWdlTG9zcyA+PSAwLjUpIHtcbiAgICAgICAgdGlsZS5kcmlmdGVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biB2aXNpdG9yIGFnZW50cyBhdCBwZXJpbWV0ZXIgZWRnZXMgaGVhZGluZyB0b3dhcmQgdGhlIGNlbnRlciB2YXVsdFxuICAgIGNvbnN0IGNvdW50ID0gZXJhLnZpc2l0b3JDb3VudDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHNpZGUgPSBpICUgNDtcbiAgICAgIGxldCBzeCA9IDA7XG4gICAgICBsZXQgc3kgPSAwO1xuICAgICAgY29uc3Qgc3BhbiA9IHRoaXMuZ3JpZFNpemUgLSAxO1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gTWF0aC5tYXgoMSwgTWF0aC5taW4oc3BhbiAtIDEsIE1hdGguZmxvb3IoKHNwYW4gLyAoY291bnQgKyAxKSkgKiAoaSArIDEpKSkpO1xuICAgICAgaWYgKHNpZGUgPT09IDApIHtcbiAgICAgICAgc3ggPSBvZmZzZXQ7XG4gICAgICAgIHN5ID0gLTAuNDtcbiAgICAgIH0gZWxzZSBpZiAoc2lkZSA9PT0gMSkge1xuICAgICAgICBzeCA9IHNwYW4gKyAwLjQ7XG4gICAgICAgIHN5ID0gb2Zmc2V0O1xuICAgICAgfSBlbHNlIGlmIChzaWRlID09PSAyKSB7XG4gICAgICAgIHN4ID0gc3BhbiAtIG9mZnNldDtcbiAgICAgICAgc3kgPSBzcGFuICsgMC40O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3ggPSAtMC40O1xuICAgICAgICBzeSA9IHNwYW4gLSBvZmZzZXQ7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0b3AgbmVhciB0aGUgdmF1bHQgdG8gZXZhbHVhdGVcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMih0aGlzLnZhdWx0Um93IC0gc3ksIHRoaXMudmF1bHRDb2wgLSBzeCk7XG4gICAgICBjb25zdCBldmFsRGlzdCA9IDEuMTU7XG4gICAgICB0aGlzLnZpc2l0b3JzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0VmlzaXRvcklkKyssXG4gICAgICAgIHg6IHN4LFxuICAgICAgICB5OiBzeSxcbiAgICAgICAgc3RhcnRYOiBzeCxcbiAgICAgICAgc3RhcnRZOiBzeSxcbiAgICAgICAgdGFyZ2V0WDogdGhpcy52YXVsdENvbCAtIE1hdGguY29zKGFuZ2xlKSAqIGV2YWxEaXN0LFxuICAgICAgICB0YXJnZXRZOiB0aGlzLnZhdWx0Um93IC0gTWF0aC5zaW4oYW5nbGUpICogZXZhbERpc3QsXG4gICAgICAgIHN0YXRlOiAnYXBwcm9hY2hpbmcnLFxuICAgICAgICB0aW1lcjogMCxcbiAgICAgICAgYmFkZ2U6ICc/JyxcbiAgICAgICAgZXJhSW5kZXg6IGVyYUlkeCxcbiAgICAgICAgaGFzRGFtYWdlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjYWxsYmFja3Mub25FcmFTdGFydChlcmEpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdFNlY29uZHM6IG51bWJlciwgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaXNTaW11bGF0aW5nIHx8IHRoaXMuY3VycmVudEVyYUluZGV4IDwgMCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2NhbGVkRHQgPSBkdFNlY29uZHMgKiB0aGlzLnNpbVNwZWVkO1xuICAgIHRoaXMuZXJhVGltZXIgKz0gc2NhbGVkRHQ7XG4gICAgY29uc3QgZXJhID0gRVJBU1t0aGlzLmN1cnJlbnRFcmFJbmRleF07XG4gICAgY29uc3QgbWV0cmljcyA9IHRoaXMuZXZhbHVhdGVNZXRyaWNzKCk7XG5cbiAgICAvLyBEZXRlcm1pbmUgd2hldGhlciB2aXNpdG9ycyBpbiB0aGlzIGVyYSB3aWxsIGZsZWUgb3IgZGlnXG4gICAgLy8gRHJlYWQgKyBPcmFsIE15dGggKHdoaWNoIHJlaW5mb3JjZXMgdGFib28pIG11c3Qgb3ZlcnBvd2VyIEVyYSBDdXJpb3NpdHkgKyBTaXRlIEFsbHVyZVxuICAgIGNvbnN0IGVmZmVjdGl2ZURldGVycmVuY2UgPSBtZXRyaWNzLmRyZWFkICsgbWV0cmljcy5vcmFsICogMC41ODtcbiAgICBjb25zdCBlZmZlY3RpdmVUZW1wdGF0aW9uID0gZXJhLmJhc2VDdXJpb3NpdHkgKiB0aGlzLnNjZW5hcmlvLmN1cmlvc2l0eU11bHRpcGxpZXIgKyBtZXRyaWNzLmFsbHVyZSAqIDAuODg7XG4gICAgY29uc3Qgd2lsbEZsZWUgPSBlZmZlY3RpdmVEZXRlcnJlbmNlID49IGVmZmVjdGl2ZVRlbXB0YXRpb247XG5cbiAgICAvLyBNb3ZlIHZpc2l0b3JzXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudmlzaXRvcnMpIHtcbiAgICAgIGlmICh2LnN0YXRlID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gdi50YXJnZXRYIC0gdi54O1xuICAgICAgICBjb25zdCBkeSA9IHYudGFyZ2V0WSAtIHYueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAyLjEgKiBzY2FsZWREdDtcbiAgICAgICAgaWYgKGRpc3QgPD0gc3BlZWQgKyAwLjA1KSB7XG4gICAgICAgICAgdi54ID0gdi50YXJnZXRYO1xuICAgICAgICAgIHYueSA9IHYudGFyZ2V0WTtcbiAgICAgICAgICB2LnN0YXRlID0gJ2V2YWx1YXRpbmcnO1xuICAgICAgICAgIHYudGltZXIgPSAwLjY1O1xuICAgICAgICAgIHYuYmFkZ2UgPSBtZXRyaWNzLm9yYWwgPj0gMjggPyAnXHVEODNEXHVEREUzXHVGRTBGJyA6ICdcdTI3NTMnO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHYueCArPSAoZHggLyBkaXN0KSAqIHNwZWVkO1xuICAgICAgICAgIHYueSArPSAoZHkgLyBkaXN0KSAqIHNwZWVkO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHYuc3RhdGUgPT09ICdldmFsdWF0aW5nJykge1xuICAgICAgICB2LnRpbWVyIC09IHNjYWxlZER0O1xuICAgICAgICBpZiAodi50aW1lciA8PSAwKSB7XG4gICAgICAgICAgaWYgKHdpbGxGbGVlKSB7XG4gICAgICAgICAgICB2LnN0YXRlID0gJ2ZsZWVpbmcnO1xuICAgICAgICAgICAgdi5iYWRnZSA9IG1ldHJpY3Mub3JhbCA+PSAzNSA/ICdcdUQ4M0RcdURERTNcdUZFMEYgVGFib28hJyA6ICdcdUQ4M0RcdURFMzEgRmxlZSEnO1xuICAgICAgICAgICAgdGhpcy5lcmFGbGVlcysrO1xuICAgICAgICAgICAgY2FsbGJhY2tzLm9uVmlzaXRvckZsZWUodik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHYuc3RhdGUgPSAnZGlnZ2luZyc7XG4gICAgICAgICAgICB2LmJhZGdlID0gJ1x1MjZDRlx1RkUwRiBEaWchJztcbiAgICAgICAgICAgIHYudGFyZ2V0WCA9IHRoaXMudmF1bHRDb2w7XG4gICAgICAgICAgICB2LnRhcmdldFkgPSB0aGlzLnZhdWx0Um93O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh2LnN0YXRlID09PSAnZmxlZWluZycpIHtcbiAgICAgICAgY29uc3QgZHggPSB2LnN0YXJ0WCAtIHYueDtcbiAgICAgICAgY29uc3QgZHkgPSB2LnN0YXJ0WSAtIHYueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAzLjAgKiBzY2FsZWREdDtcbiAgICAgICAgaWYgKGRpc3QgPiAwLjA1KSB7XG4gICAgICAgICAgdi54ICs9IChkeCAvIGRpc3QpICogc3BlZWQ7XG4gICAgICAgICAgdi55ICs9IChkeSAvIGRpc3QpICogc3BlZWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodi5zdGF0ZSA9PT0gJ2RpZ2dpbmcnKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gdi50YXJnZXRYIC0gdi54O1xuICAgICAgICBjb25zdCBkeSA9IHYudGFyZ2V0WSAtIHYueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAxLjYgKiBzY2FsZWREdDtcbiAgICAgICAgaWYgKGRpc3QgPiAwLjI1KSB7XG4gICAgICAgICAgdi54ICs9IChkeCAvIGRpc3QpICogc3BlZWQ7XG4gICAgICAgICAgdi55ICs9IChkeSAvIGRpc3QpICogc3BlZWQ7XG4gICAgICAgIH0gZWxzZSBpZiAoIXYuaGFzRGFtYWdlZCkge1xuICAgICAgICAgIHYuaGFzRGFtYWdlZCA9IHRydWU7XG4gICAgICAgICAgY29uc3QgZGFtYWdlID0gTWF0aC5tYXgoMTIsIE1hdGgubWluKDI4LCBNYXRoLnJvdW5kKChlZmZlY3RpdmVUZW1wdGF0aW9uIC0gZWZmZWN0aXZlRGV0ZXJyZW5jZSkgKiAwLjQ1ICsgMTQpKSk7XG4gICAgICAgICAgdGhpcy52YXVsdEludGVncml0eSA9IE1hdGgubWF4KDAsIHRoaXMudmF1bHRJbnRlZ3JpdHkgLSBkYW1hZ2UpO1xuICAgICAgICAgIHRoaXMuZXJhQnJlYWNoZXMrKztcbiAgICAgICAgICBjYWxsYmFja3Mub25WYXVsdEJyZWFjaCh2LCBkYW1hZ2UpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRW5kIG9mIGN1cnJlbnQgZXJhXG4gICAgaWYgKHRoaXMuZXJhVGltZXIgPj0gdGhpcy5lcmFEdXJhdGlvbiB8fCB0aGlzLnZhdWx0SW50ZWdyaXR5IDw9IDApIHtcbiAgICAgIC8vIFJlY29yZCBlcmEgbG9nXG4gICAgICBjb25zdCBicmVhY2hlZCA9IHRoaXMuZXJhQnJlYWNoZXMgPiAwO1xuICAgICAgbGV0IGxvZ1RleHQgPSAnJztcbiAgICAgIGlmICghYnJlYWNoZWQpIHtcbiAgICAgICAgbG9nVGV4dCA9XG4gICAgICAgICAgbWV0cmljcy5vcmFsID49IDMwXG4gICAgICAgICAgICA/IGAke2VyYS52aXNpdG9yTmFtZX0gcmVjb2duaXplZCB0aGUgZHJlYWQgd2FybmluZ3MgYW5kIHBhc3NlZCBkb3duIHRoZSBsb2NhbCB0YWJvbyB3aXRob3V0IGRpZ2dpbmcuYFxuICAgICAgICAgICAgOiBgJHtlcmEudmlzaXRvck5hbWV9IGZlbHQgaW50ZW5zZSBkcmVhZCBmcm9tIHRoZSBzdGFyayBkZXNlcnQgc3RydWN0dXJlcyBhbmQgcmV0cmVhdGVkIHNhZmVseS5gO1xuICAgICAgfSBlbHNlIGlmIChtZXRyaWNzLmRyaWZ0ZWRUcmVmb2lscyA+IDAgJiYgZXJhLmluZGV4ID49IDEpIHtcbiAgICAgICAgbG9nVGV4dCA9IGAke2VyYS52aXNpdG9yTmFtZX0gbWlzdG9vayB0aGUgZHJpZnRlZCBSYWRpYXRpb24gVHJlZm9pbHMgZm9yIG15c3RlcmlvdXMgdHJlYXN1cmUgY3Jlc3RzIGFuZCBkdWcgaW50byB0aGUgdmF1bHQhYDtcbiAgICAgIH0gZWxzZSBpZiAobWV0cmljcy5waGFyYW9oUGVuYWx0eSkge1xuICAgICAgICBsb2dUZXh0ID0gYCR7ZXJhLnZpc2l0b3JOYW1lfSB0aG91Z2h0IHRoZSBncmFuZCBtb25vbGl0aHMgbWFya2VkIGEgcm95YWwgcGhhcmFvaCdzIHRvbWIgYW5kIGV4Y2F2YXRlZCB0aGUgc2l0ZSFgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbG9nVGV4dCA9IGAke2VyYS52aXNpdG9yTmFtZX0gd2VyZW4ndCBkZXRlcnJlZCBlbm91Z2ggKERyZWFkICR7bWV0cmljcy5kcmVhZH0gdnMgQWxsdXJlICR7bWV0cmljcy5hbGx1cmV9KSBhbmQgYnJlYWNoZWQgdGhlIHZhdWx0IWA7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZXJhTG9ncy5wdXNoKHtcbiAgICAgICAgZXJhWWVhcjogZXJhLnllYXIsXG4gICAgICAgIGVyYUxhYmVsOiBlcmEubGFiZWwsXG4gICAgICAgIHZpc2l0b3JOYW1lOiBlcmEudmlzaXRvck5hbWUsXG4gICAgICAgIGJyZWFjaGVkLFxuICAgICAgICB0ZXh0OiBsb2dUZXh0LFxuICAgICAgfSk7XG5cbiAgICAgIGlmICh0aGlzLnZhdWx0SW50ZWdyaXR5IDw9IDAgfHwgdGhpcy5jdXJyZW50RXJhSW5kZXggPj0gRVJBUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMuZmluaXNoU2ltdWxhdGlvbihjYWxsYmFja3MpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5iZWdpbkVyYSh0aGlzLmN1cnJlbnRFcmFJbmRleCArIDEsIGNhbGxiYWNrcyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTaW11bGF0aW9uKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5pc1NpbXVsYXRpbmcgPSBmYWxzZTtcbiAgICBjb25zdCBmaW5hbE1ldHJpY3MgPSB0aGlzLmV2YWx1YXRlTWV0cmljcygxLjApO1xuICAgIGNvbnN0IHBhc3NlZCA9IHRoaXMudmF1bHRJbnRlZ3JpdHkgPj0gNTA7XG5cbiAgICAvLyBTY29yZSByZXdhcmRzIGtlZXBpbmcgdmF1bHQgc2VhbGVkLCBoaWdoIGRyZWFkLCBsb3cgYWxsdXJlLCBvcmFsIG15dGgsIGFuZCBidWRnZXQgZWZmaWNpZW5jeVxuICAgIGNvbnN0IHNlYWxTY29yZSA9IHRoaXMudmF1bHRJbnRlZ3JpdHkgKiA2O1xuICAgIGNvbnN0IHBzeWNoU2NvcmUgPSBNYXRoLm1heCgwLCBmaW5hbE1ldHJpY3MuZHJlYWQgKiAzICsgZmluYWxNZXRyaWNzLm9yYWwgKiAyIC0gZmluYWxNZXRyaWNzLmFsbHVyZSAqIDIpO1xuICAgIGNvbnN0IGVmZmljaWVuY3lCb251cyA9IHBhc3NlZCA/IHRoaXMuYnVkZ2V0UmVtYWluaW5nICogMiA6IDA7XG4gICAgY29uc3Qgc2NvcmUgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHNlYWxTY29yZSArIHBzeWNoU2NvcmUgKyBlZmZpY2llbmN5Qm9udXMpKTtcblxuICAgIGxldCB0aXAgPSAnJztcbiAgICBpZiAocGFzc2VkICYmIHRoaXMudmF1bHRJbnRlZ3JpdHkgPT09IDEwMCkge1xuICAgICAgdGlwID0gJ01hc3Rlcndvcmsgb2YgRGVlcC1UaW1lIFNlbWlvdGljcyEgWW91ciBibGVuZCBvZiBob3N0aWxlIHRlcnJhaW4sIHVuaXZlcnNhbCBodW1hbiB3YXJuaW5ncywgYW5kIG9yYWwgZm9sa2xvcmUga2VwdCB0aGUgdmF1bHQgdW50b3VjaGVkIGZvciAxMCwwMDAgeWVhcnMuJztcbiAgICB9IGVsc2UgaWYgKHBhc3NlZCkge1xuICAgICAgdGlwID0gJ1RoZSB2YXVsdCBzdXJ2aXZlZCAxMCwwMDAgeWVhcnMgd2l0aCBtaW5vciBleGNhdmF0aW9uIHNjYXJlcy4gVHJ5IGFkZGluZyBUYWJvbyBDYWlybnMgYWxvbmcgdGhlIG91dGVyIHJpbSBvciBSdWJibGUgRmllbGRzIHRvIHJlZHVjZSBBbGx1cmUgZXZlbiBmdXJ0aGVyLic7XG4gICAgfSBlbHNlIGlmIChmaW5hbE1ldHJpY3MuZHJpZnRlZFRyZWZvaWxzID4gMCkge1xuICAgICAgdGlwID0gJ1dhdGNoIG91dCBmb3IgQ3VsdHVyYWwgRHJpZnQhIE1vZGVybiBSYWRpYXRpb24gVHJlZm9pbHMgbG9zZSBtZWFuaW5nIGFmdGVyIFllYXIgMSwwMDAgYW5kIGF0dHJhY3QgdHJlYXN1cmUgaHVudGVycy4gUmVwbGFjZSB0aGVtIHdpdGggU3VmZmVyaW5nIEZhY2VzIG9yIExhbmRzY2FwZSBvZiBUaG9ybnMuJztcbiAgICB9IGVsc2UgaWYgKGZpbmFsTWV0cmljcy5waGFyYW9oUGVuYWx0eSkge1xuICAgICAgdGlwID0gJ1BoYXJhb2hcXCdzIFRvbWIgVHJhcCEgRm91ciBvciBtb3JlIE9ic2lkaWFuIE1vbm9saXRocyBsb29rIGxpa2UgYSByb3lhbCB0ZW1wbGUuIFN3YXAgc29tZSBtb25vbGl0aHMgZm9yIFJ1YmJsZSBGaWVsZHMsIFN1bmtlbiBUcmVuY2hlcywgYW5kIExhbmRzY2FwZSBvZiBUaG9ybnMuJztcbiAgICB9IGVsc2UgaWYgKGZpbmFsTWV0cmljcy5vcmFsIDwgMjQpIHtcbiAgICAgIHRpcCA9ICdZb3VyIHN0b25lIHdhcm5pbmdzIGVyb2RlZCBvdmVyIDEwLDAwMCB5ZWFycyB3aXRob3V0IGVub3VnaCBPcmFsIEZvbGtsb3JlIHRvIGtlZXAgdGhlIGxlZ2VuZCBhbGl2ZS4gQWRkIE9yYWwgU3RvcnkgU3RvbmVzIG9yIGEgcGVyaW1ldGVyIHJpbmcgb2YgVGFib28gQ2Fpcm5zISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRpcCA9ICdZb3VyIERyZWFkIHdhc25cXCd0IHN0cm9uZyBlbm91Z2ggdG8gZGV0ZXIgZmFyLWZ1dHVyZSBleGNhdmF0b3JzLiBDb21iaW5lIExhbmRzY2FwZSBvZiBUaG9ybnMsIFN1ZmZlcmluZyBGYWNlIHBpY3RvZ3JhbXMsIGFuZCBPcmFsIFN0b3J5IFN0b25lcyBhcm91bmQgdGhlIHZhdWx0Lic7XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0UGFzc2VkID0gcGFzc2VkO1xuICAgIHRoaXMubGFzdFNjb3JlID0gc2NvcmU7XG4gICAgdGhpcy5sYXN0VGlwID0gdGlwO1xuICAgIGNhbGxiYWNrcy5vblNpbXVsYXRpb25Db21wbGV0ZShwYXNzZWQsIHNjb3JlLCB0aXApO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIFNDRU5BUklPUywgVElMRVMsIFRJTEVfTElTVCwgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHtcbiAgQ29uY2VwdElkLFxuICBFcmFEZWYsXG4gIEVyYUxvZ0VudHJ5LFxuICBTaXRlTWV0cmljcyxcbiAgVGlsZUNhdGVnb3J5LFxuICBUb29sU2VsZWN0aW9uLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUhhbmRsZXJzIHtcbiAgb25TdGFydE1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0U2l0ZTogKHNpdGVJZDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNlbGVjdFRvb2w6ICh0b29sOiBUb29sU2VsZWN0aW9uKSA9PiB2b2lkO1xuICBvblNlbGVjdENhdGVnb3J5OiAoY2F0OiBUaWxlQ2F0ZWdvcnkgfCAnZXJhc2UnKSA9PiB2b2lkO1xuICBvblNpbXVsYXRlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVNwZWVkOiAoKSA9PiB2b2lkO1xuICBvblJlc2V0R3JpZDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblNraXBUdXRvcmlhbDogKCkgPT4gdm9pZDtcbiAgb25Db25jZXB0RGlzbWlzczogKCkgPT4gdm9pZDtcbiAgb25SZXBvcnRSZXZpc2U6ICgpID0+IHZvaWQ7XG4gIG9uUmVwb3J0TmV4dFNpdGU6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lVUkge1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNpdGVTZWxlY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2l0ZS1zZWxlY3QnKSBhcyBIVE1MU2VsZWN0RWxlbWVudDtcbiAgcHJpdmF0ZSBidWRnZXRWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnVkZ2V0LXZhbCcpITtcblxuICBwcml2YXRlIHZhbERyZWFkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1kcmVhZCcpITtcbiAgcHJpdmF0ZSBiYXJEcmVhZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZHJlYWQnKSE7XG4gIHByaXZhdGUgdmFsQWxsdXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hbGx1cmUnKSE7XG4gIHByaXZhdGUgYmFyQWxsdXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1hbGx1cmUnKSE7XG4gIHByaXZhdGUgdmFsT3JhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtb3JhbCcpITtcbiAgcHJpdmF0ZSBiYXJPcmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1vcmFsJykhO1xuICBwcml2YXRlIHZhbFZhdWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC12YXVsdCcpITtcbiAgcHJpdmF0ZSBiYXJWYXVsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItdmF1bHQnKSE7XG5cbiAgcHJpdmF0ZSBidG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU2ltdWxhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNpbXVsYXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dFN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtdGFnJykhO1xuICBwcml2YXRlIHR1dFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRleHQnKSE7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVyYUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcmEtYmFubmVyJykhO1xuICBwcml2YXRlIGVyYVllYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXJhLXllYXInKSE7XG4gIHByaXZhdGUgZXJhRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcmEtZGVzYycpITtcblxuICBwcml2YXRlIGNhdFRhYnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXQtdGFicycpITtcbiAgcHJpdmF0ZSB0b29sU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1zdHJpcCcpITtcbiAgcHJpdmF0ZSB0aXBUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXAtdGl0bGUnKSE7XG4gIHByaXZhdGUgdGlwRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXAtZGVzYycpITtcbiAgcHJpdmF0ZSB0aXBTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXAtc3RhdHMnKSE7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGFnJykhO1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhO1xuICBwcml2YXRlIGNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbiAgcHJpdmF0ZSBjb25jZXB0UmVhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWwnKSE7XG4gIHByaXZhdGUgYnRuQ29uY2VwdE9rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBndWlkZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLW1vZGFsJykhO1xuICBwcml2YXRlIGd1aWRlTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1saXN0JykhO1xuICBwcml2YXRlIGJ0bkd1aWRlQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZXBvcnRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVwb3J0VmVyZGljdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtdmVyZGljdCcpITtcbiAgcHJpdmF0ZSByZXBvcnRTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1zdW1tYXJ5JykhO1xuICBwcml2YXRlIHJWYXVsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyLXZhdWx0JykhO1xuICBwcml2YXRlIHJEcmVhZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyLWRyZWFkJykhO1xuICBwcml2YXRlIHJBbGx1cmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnci1hbGx1cmUnKSE7XG4gIHByaXZhdGUgclNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Itc2NvcmUnKSE7XG4gIHByaXZhdGUgcmVwb3J0TG9ncyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtbG9ncycpITtcbiAgcHJpdmF0ZSByZXBvcnRUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LXRpcCcpITtcbiAgcHJpdmF0ZSBidG5SZXBvcnRSZXZpc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcG9ydC1yZXZpc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBvcnROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBvcnQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaGFuZGxlcnM6IFVJSGFuZGxlcnM7XG4gIHByaXZhdGUgYWN0aXZlQ2F0ZWdvcnk6IFRpbGVDYXRlZ29yeSB8ICdlcmFzZScgPSAnYXJjaGl0ZWN0dXJlJztcbiAgcHJpdmF0ZSBhY3RpdmVUb29sOiBUb29sU2VsZWN0aW9uID0gJ3Rob3Jucyc7XG4gIHByaXZhdGUgdHV0b3JpYWxIaWdobGlnaHRUb29sOiBUb29sU2VsZWN0aW9uIHwgdW5kZWZpbmVkO1xuXG4gIGNvbnN0cnVjdG9yKGhhbmRsZXJzOiBVSUhhbmRsZXJzKSB7XG4gICAgdGhpcy5oYW5kbGVycyA9IGhhbmRsZXJzO1xuICAgIHRoaXMucG9wdWxhdGVTaXRlcyhbMF0pO1xuICAgIHRoaXMucG9wdWxhdGVGaWVsZEd1aWRlKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXJUb29sU3RyaXAoKTtcbiAgICB0aGlzLnVwZGF0ZVRvb2x0aXAoJ3Rob3JucycpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uU3RhcnRNaXNzaW9uKCkpO1xuICAgIHRoaXMuc2l0ZVNlbGVjdC5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0U2l0ZShOdW1iZXIodGhpcy5zaXRlU2VsZWN0LnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5TaW11bGF0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25TaW11bGF0ZSgpKTtcbiAgICB0aGlzLmJ0blNwZWVkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblRvZ2dsZVNwZWVkKCkpO1xuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uUmVzZXRHcmlkKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuYnRuVHV0U2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Ta2lwVHV0b3JpYWwoKSk7XG5cbiAgICB0aGlzLmJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZGlzbWlzc0NvbmNlcHRNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY1VpUm9vdFZpc2liaWxpdHkoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkd1aWRlQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN5bmNVaVJvb3RWaXNpYmlsaXR5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcG9ydFJldmlzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucmVwb3J0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN5bmNVaVJvb3RWaXNpYmlsaXR5KCk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uUmVwb3J0UmV2aXNlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5SZXBvcnROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXBvcnRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY1VpUm9vdFZpc2liaWxpdHkoKTtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25SZXBvcnROZXh0U2l0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYXRUYWJzRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbG9zZXN0PEhUTUxCdXR0b25FbGVtZW50PignLmNhdC10YWInKTtcbiAgICAgIGlmICghYnRuKSByZXR1cm47XG4gICAgICBjb25zdCBjYXQgPSBidG4uZGF0YXNldC5jYXQgYXMgVGlsZUNhdGVnb3J5IHwgJ2VyYXNlJztcbiAgICAgIHRoaXMuc2V0Q2F0ZWdvcnkoY2F0KTtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25TZWxlY3RDYXRlZ29yeShjYXQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBvcHVsYXRlU2l0ZXModW5sb2NrZWRJZHM6IG51bWJlcltdLCBhY3RpdmVJZCA9IDApOiB2b2lkIHtcbiAgICB0aGlzLnNpdGVTZWxlY3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzIG9mIFNDRU5BUklPUykge1xuICAgICAgY29uc3Qgb3B0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnb3B0aW9uJyk7XG4gICAgICBvcHQudmFsdWUgPSBTdHJpbmcocy5pZCk7XG4gICAgICBjb25zdCBsb2NrZWQgPSAhdW5sb2NrZWRJZHMuaW5jbHVkZXMocy5pZCk7XG4gICAgICBvcHQudGV4dENvbnRlbnQgPSBsb2NrZWQgPyBgJHtzLm5hbWV9IChMb2NrZWQpYCA6IHMubmFtZTtcbiAgICAgIG9wdC5kaXNhYmxlZCA9IGxvY2tlZDtcbiAgICAgIGlmIChzLmlkID09PSBhY3RpdmVJZCkgb3B0LnNlbGVjdGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2l0ZVNlbGVjdC5hcHBlbmRDaGlsZChvcHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVGaWVsZEd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY29uY2VwdCBvZiBPYmplY3QudmFsdWVzKENPTkNFUFRTKSkge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2d1aWRlLWVudHJ5JztcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxoND4ke2NvbmNlcHQudGl0bGV9PC9oND5cbiAgICAgICAgPHA+JHtjb25jZXB0LmJvZHl9PC9wPlxuICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbi10b3A6NXB4O2NvbG9yOiM1ZWVhZDQ7XCI+PHN0cm9uZz5SZWFsIFdvcmxkOjwvc3Ryb25nPiAke2NvbmNlcHQucmVhbFdvcmxkfTwvcD5cbiAgICAgIGA7XG4gICAgICB0aGlzLmd1aWRlTGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBoaWRlVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNldENhdGVnb3J5KGNhdDogVGlsZUNhdGVnb3J5IHwgJ2VyYXNlJyk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ2F0ZWdvcnkgPSBjYXQ7XG4gICAgY29uc3QgdGFicyA9IHRoaXMuY2F0VGFic0VsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY2F0LXRhYicpO1xuICAgIHRhYnMuZm9yRWFjaCgodCkgPT4ge1xuICAgICAgdC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0LmRhdGFzZXQuY2F0ID09PSBjYXQpO1xuICAgIH0pO1xuICAgIGlmIChjYXQgPT09ICdlcmFzZScpIHtcbiAgICAgIHRoaXMuYWN0aXZlVG9vbCA9ICdlcmFzZSc7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0VG9vbCgnZXJhc2UnKTtcbiAgICAgIHRoaXMudXBkYXRlVG9vbHRpcCgnZXJhc2UnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZmlyc3QgPSBUSUxFX0xJU1QuZmluZCgodCkgPT4gdC5jYXRlZ29yeSA9PT0gY2F0KTtcbiAgICAgIGlmIChmaXJzdCkge1xuICAgICAgICB0aGlzLmFjdGl2ZVRvb2wgPSBmaXJzdC5pZDtcbiAgICAgICAgdGhpcy5oYW5kbGVycy5vblNlbGVjdFRvb2woZmlyc3QuaWQpO1xuICAgICAgICB0aGlzLnVwZGF0ZVRvb2x0aXAoZmlyc3QuaWQpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlbmRlclRvb2xTdHJpcCgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFRvb2wodG9vbDogVG9vbFNlbGVjdGlvbik6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9IHRvb2w7XG4gICAgaWYgKHRvb2wgPT09ICdlcmFzZScpIHtcbiAgICAgIHRoaXMuYWN0aXZlQ2F0ZWdvcnkgPSAnZXJhc2UnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFjdGl2ZUNhdGVnb3J5ID0gVElMRVNbdG9vbF0uY2F0ZWdvcnk7XG4gICAgfVxuICAgIGNvbnN0IHRhYnMgPSB0aGlzLmNhdFRhYnNFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNhdC10YWInKTtcbiAgICB0YWJzLmZvckVhY2goKHQpID0+IHtcbiAgICAgIHQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdC5kYXRhc2V0LmNhdCA9PT0gdGhpcy5hY3RpdmVDYXRlZ29yeSk7XG4gICAgfSk7XG4gICAgdGhpcy5yZW5kZXJUb29sU3RyaXAoKTtcbiAgICB0aGlzLnVwZGF0ZVRvb2x0aXAodG9vbCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRvb2xTdHJpcCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvb2xTdHJpcC5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAodGhpcy5hY3RpdmVDYXRlZ29yeSA9PT0gJ2VyYXNlJykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3Rvb2wtYnRuIHNlbGVjdGVkJztcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJ0b29sLW5hbWVcIj5EZW1vbGlzaCAvIFJlZnVuZDwvc3Bhbj48c3BhbiBjbGFzcz1cInRvb2wtY29zdFwiPjEwMCUgUmVmdW5kPC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYWN0aXZlVG9vbCA9ICdlcmFzZSc7XG4gICAgICAgIHRoaXMuaGFuZGxlcnMub25TZWxlY3RUb29sKCdlcmFzZScpO1xuICAgICAgICB0aGlzLnVwZGF0ZVRvb2x0aXAoJ2VyYXNlJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudG9vbFN0cmlwLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgdG9vbHMgPSBUSUxFX0xJU1QuZmlsdGVyKCh0KSA9PiB0LmNhdGVnb3J5ID09PSB0aGlzLmFjdGl2ZUNhdGVnb3J5KTtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiB0b29scykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjb25zdCBpc1NlbCA9IHRoaXMuYWN0aXZlVG9vbCA9PT0gZGVmLmlkO1xuICAgICAgY29uc3QgaXNQdWxzZSA9IHRoaXMudHV0b3JpYWxIaWdobGlnaHRUb29sID09PSBkZWYuaWQ7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHRvb2wtYnRuJHtpc1NlbCA/ICcgc2VsZWN0ZWQnIDogJyd9JHtpc1B1bHNlID8gJyB0dXRvcmlhbC1wdWxzZScgOiAnJ31gO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInRvb2wtbmFtZVwiPiR7ZGVmLnNob3J0TmFtZX08L3NwYW4+PHNwYW4gY2xhc3M9XCJ0b29sLWNvc3RcIj5Db3N0ICR7ZGVmLmNvc3R9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYWN0aXZlVG9vbCA9IGRlZi5pZDtcbiAgICAgICAgdGhpcy5oYW5kbGVycy5vblNlbGVjdFRvb2woZGVmLmlkKTtcbiAgICAgICAgdGhpcy5yZW5kZXJUb29sU3RyaXAoKTtcbiAgICAgICAgdGhpcy51cGRhdGVUb29sdGlwKGRlZi5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudG9vbFN0cmlwLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZVRvb2x0aXAodG9vbDogVG9vbFNlbGVjdGlvbik6IHZvaWQge1xuICAgIGlmICh0b29sID09PSAnZXJhc2UnKSB7XG4gICAgICB0aGlzLnRpcFRpdGxlLnRleHRDb250ZW50ID0gJ0NsZWFyIFRpbGUnO1xuICAgICAgdGhpcy50aXBEZXNjLnRleHRDb250ZW50ID0gJ1RhcCBvciBjbGljayBhbnkgcGxhY2VkIHN0cnVjdHVyZSB0byByZW1vdmUgaXQgYW5kIHJlZnVuZCBpdHMgZnVsbCBidWRnZXQgY29zdC4nO1xuICAgICAgdGhpcy50aXBTdGF0cy5pbm5lckhUTUwgPSAnJztcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgZCA9IFRJTEVTW3Rvb2xdO1xuICAgIHRoaXMudGlwVGl0bGUudGV4dENvbnRlbnQgPSBkLm5hbWU7XG4gICAgdGhpcy50aXBEZXNjLnRleHRDb250ZW50ID0gZC5kZXNjcmlwdGlvbjtcbiAgICBjb25zdCBhbGx1cmVMYWJlbCA9IGQuYWxsdXJlIDwgMCA/IGBBbGx1cmUgJHtkLmFsbHVyZX1gIDogYEFsbHVyZSArJHtkLmFsbHVyZX1gO1xuICAgIHRoaXMudGlwU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWRyZWFkXCI+RHJlYWQgKyR7ZC5kcmVhZH08L3NwYW4+XG4gICAgICA8c3BhbiBjbGFzcz1cInN0YXQtYWxsdXJlXCI+JHthbGx1cmVMYWJlbH08L3NwYW4+XG4gICAgICAke2Qub3JhbCA+IDAgPyBgPHNwYW4gY2xhc3M9XCJzdGF0LW9yYWxcIj5PcmFsICske2Qub3JhbH08L3NwYW4+YCA6ICcnfVxuICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWR1clwiPkR1cmFiaWxpdHkgJHtkLmR1cmFiaWxpdHl9JTwvc3Bhbj5cbiAgICBgO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUh1ZChidWRnZXRSZW1haW5pbmc6IG51bWJlciwgbWV0cmljczogU2l0ZU1ldHJpY3MsIHZhdWx0SW50ZWdyaXR5OiBudW1iZXIsIGlzU2ltdWxhdGluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnVkZ2V0VmFsLnRleHRDb250ZW50ID0gU3RyaW5nKGJ1ZGdldFJlbWFpbmluZyk7XG5cbiAgICB0aGlzLnZhbERyZWFkLnRleHRDb250ZW50ID0gU3RyaW5nKG1ldHJpY3MuZHJlYWQpO1xuICAgIHRoaXMuYmFyRHJlYWQuc3R5bGUud2lkdGggPSBgJHttZXRyaWNzLmRyZWFkfSVgO1xuXG4gICAgdGhpcy52YWxBbGx1cmUudGV4dENvbnRlbnQgPSBTdHJpbmcobWV0cmljcy5hbGx1cmUpO1xuICAgIHRoaXMuYmFyQWxsdXJlLnN0eWxlLndpZHRoID0gYCR7bWV0cmljcy5hbGx1cmV9JWA7XG5cbiAgICB0aGlzLnZhbE9yYWwudGV4dENvbnRlbnQgPSBTdHJpbmcobWV0cmljcy5vcmFsKTtcbiAgICB0aGlzLmJhck9yYWwuc3R5bGUud2lkdGggPSBgJHttZXRyaWNzLm9yYWx9JWA7XG5cbiAgICB0aGlzLnZhbFZhdWx0LnRleHRDb250ZW50ID0gYCR7dmF1bHRJbnRlZ3JpdHl9JWA7XG4gICAgdGhpcy5iYXJWYXVsdC5zdHlsZS53aWR0aCA9IGAke3ZhdWx0SW50ZWdyaXR5fSVgO1xuICAgIHRoaXMuYmFyVmF1bHQuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgdmF1bHRJbnRlZ3JpdHkgPCA2MCk7XG5cbiAgICB0aGlzLmJ0blNpbXVsYXRlLmRpc2FibGVkID0gaXNTaW11bGF0aW5nO1xuICAgIHRoaXMuYnRuUmVzZXQuZGlzYWJsZWQgPSBpc1NpbXVsYXRpbmc7XG4gICAgdGhpcy5zaXRlU2VsZWN0LmRpc2FibGVkID0gaXNTaW11bGF0aW5nO1xuICB9XG5cbiAgcHVibGljIHNldFNwZWVkTGFiZWwoc3BlZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYnRuU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzcGVlZH14YDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlg6IE9GRicgOiAnU0ZYOiBPTic7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVHV0b3JpYWwoc3RlcEluZGV4OiBudW1iZXIgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHN0ZXBJbmRleCA9PT0gbnVsbCB8fCBzdGVwSW5kZXggPCAwIHx8IHN0ZXBJbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHV0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50dXRvcmlhbEhpZ2hsaWdodFRvb2wgPSB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmJ0blNpbXVsYXRlLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLXB1bHNlJyk7XG4gICAgICB0aGlzLnJlbmRlclRvb2xTdHJpcCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcEluZGV4XTtcbiAgICB0aGlzLnR1dEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnR1dFN0ZXBUYWcudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMudHV0VGV4dC50ZXh0Q29udGVudCA9IHN0ZXAuaW5zdHJ1Y3Rpb247XG4gICAgdGhpcy50dXRvcmlhbEhpZ2hsaWdodFRvb2wgPSBzdGVwLmhpZ2hsaWdodFRvb2w7XG4gICAgdGhpcy5idG5TaW11bGF0ZS5jbGFzc0xpc3QudG9nZ2xlKCd0dXRvcmlhbC1wdWxzZScsIEJvb2xlYW4oc3RlcC5oaWdobGlnaHRTaW11bGF0ZSkpO1xuICAgIHRoaXMucmVuZGVyVG9vbFN0cmlwKCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0VyYUJhbm5lcihlcmE6IEVyYURlZiB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAoIWVyYSkge1xuICAgICAgdGhpcy5lcmFCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZXJhQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZXJhWWVhci50ZXh0Q29udGVudCA9IGBZRUFSICR7ZXJhLnllYXIudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgIHRoaXMuZXJhRGVzYy50ZXh0Q29udGVudCA9IGAke2VyYS52aXNpdG9yTmFtZX0gYXJyaXZlIFx1MjAxNCAke2VyYS5zdW1tYXJ5fWA7XG4gIH1cblxuICBwdWJsaWMgc3luY1VpUm9vdFZpc2liaWxpdHkoKTogdm9pZCB7XG4gICAgY29uc3QgdGl0bGVWaXNpYmxlID0gIXRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gICAgY29uc3QgbW9kYWxPcGVuID0gdGhpcy5pc01vZGFsT3BlbigpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRpdGxlVmlzaWJsZSB8fCBtb2RhbE9wZW4pO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NDb25jZXB0TW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNVaVJvb3RWaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5oYW5kbGVycy5vbkNvbmNlcHREaXNtaXNzKCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0NvbmNlcHRQb3B1cChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IENPTkNFUFRTW2lkXTtcbiAgICB0aGlzLmNvbmNlcHRUYWcudGV4dENvbnRlbnQgPSBjLnRhZztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGMudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGMuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRSZWFsLnRleHRDb250ZW50ID0gYy5yZWFsV29ybGQ7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jVWlSb290VmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHVibGljIGlzTW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAoXG4gICAgICAhdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5yZXBvcnRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UmVwb3J0KFxuICAgIHBhc3NlZDogYm9vbGVhbixcbiAgICB2YXVsdEludGVncml0eTogbnVtYmVyLFxuICAgIG1ldHJpY3M6IFNpdGVNZXRyaWNzLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgbG9nczogRXJhTG9nRW50cnlbXSxcbiAgICB0aXA6IHN0cmluZyxcbiAgICBoYXNOZXh0U2l0ZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLnJlcG9ydFZlcmRpY3QudGV4dENvbnRlbnQgPSBwYXNzZWRcbiAgICAgID8gJ1ZBVUxUIFNFQUxFRCBGT1IgMTAsMDAwIFlFQVJTJ1xuICAgICAgOiAnQ09OVEFJTk1FTlQgQlJFQUNIRUQnO1xuICAgIHRoaXMucmVwb3J0VmVyZGljdC5jbGFzc05hbWUgPSBgcmVwb3J0LXZlcmRpY3QgJHtwYXNzZWQgPyAndmVyZGljdC1wYXNzJyA6ICd2ZXJkaWN0LWZhaWwnfWA7XG4gICAgdGhpcy5yZXBvcnRTdW1tYXJ5LnRleHRDb250ZW50ID0gcGFzc2VkXG4gICAgICA/ICdZb3VyIGRlZXAtdGltZSB3YXJuaW5nIG91dGxhc3RlZCBsYW5ndWFnZSBsb3NzIGFuZCBjdWx0dXJhbCBkcmlmdC4gRnV0dXJlIGluaGFiaXRhbnRzIHJlc3BlY3RlZCB0aGUgdGFib28gYW5kIGxlZnQgdGhlIG51Y2xlYXIgdmF1bHQgc2VhbGVkLidcbiAgICAgIDogJ0Z1dHVyZSBleHBsb3JlcnMgbWlzdW5kZXJzdG9vZCBvciBpZ25vcmVkIHRoZSB3YXJuaW5ncyBhbmQgZHVnIGludG8gdGhlIGJ1cmllZCB2YXVsdC4gU3R1ZHkgdGhlIGVyYSBsb2cgYmVsb3cgYW5kIHJldmlzZSB5b3VyIGRlc2lnbiEnO1xuXG4gICAgdGhpcy5yVmF1bHQudGV4dENvbnRlbnQgPSBgJHt2YXVsdEludGVncml0eX0lYDtcbiAgICB0aGlzLnJEcmVhZC50ZXh0Q29udGVudCA9IFN0cmluZyhtZXRyaWNzLmRyZWFkKTtcbiAgICB0aGlzLnJBbGx1cmUudGV4dENvbnRlbnQgPSBTdHJpbmcobWV0cmljcy5hbGx1cmUpO1xuICAgIHRoaXMuclNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNjb3JlKTtcblxuICAgIHRoaXMucmVwb3J0TG9ncy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGxvZyBvZiBsb2dzKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSBgZXJhLWxvZy1pdGVtJHtsb2cuYnJlYWNoZWQgPyAnIGJyZWFjaCcgOiAnJ31gO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGA8c3Ryb25nPlllYXIgJHtsb2cuZXJhWWVhci50b0xvY2FsZVN0cmluZygpfSAoJHtsb2cudmlzaXRvck5hbWV9KTo8L3N0cm9uZz4gJHtsb2cudGV4dH1gO1xuICAgICAgdGhpcy5yZXBvcnRMb2dzLmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuXG4gICAgdGhpcy5yZXBvcnRUaXAudGV4dENvbnRlbnQgPSB0aXA7XG4gICAgdGhpcy5idG5SZXBvcnROZXh0LnN0eWxlLmRpc3BsYXkgPSBwYXNzZWQgJiYgaGFzTmV4dFNpdGUgPyAnaW5saW5lLWJsb2NrJyA6ICdub25lJztcbiAgICB0aGlzLnJlcG9ydE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY1VpUm9vdFZpc2liaWxpdHkoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgU0NFTkFSSU9TLCBUSUxFUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBEZXNlcnRUd2lsaWdodFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBEZWVwVGltZVNpbXVsYXRpb24sIFNpbUNhbGxiYWNrcyB9IGZyb20gJy4vc2ltJztcbmltcG9ydCB7XG4gIENvbmNlcHRJZCxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5Nb2RlLFxuICBUb29sU2VsZWN0aW9uLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdkZWVwdGltZV93YXJuaW5nX3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIHVubG9ja2VkU2l0ZXM6IFswXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgdHV0b3JpYWxEb25lOiBmYWxzZSxcbn07XG5cbmNsYXNzIERlZXBUaW1lR2FtZSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByZW5kZXJlcjogRGVzZXJ0VHdpbGlnaHRSZW5kZXJlcjtcbiAgcHJpdmF0ZSBzaW06IERlZXBUaW1lU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRFbmdpbmU7XG4gIHByaXZhdGUgdWk6IEdhbWVVSTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2VsZWN0ZWRUb29sOiBUb29sU2VsZWN0aW9uID0gJ3Rob3Jucyc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGltZVNlYyA9IDA7XG4gIHByaXZhdGUgbGFzdFJhZk1zID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcDogbnVtYmVyIHwgbnVsbCA9IDA7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UGFpbnRlZENlbGwgPSAnJztcbiAgcHJpdmF0ZSBnYW1lcGFkQ3Vyc29yID0geyBjb2w6IDMsIHJvdzogMiwgY29vbGRvd246IDAgfTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuc2ltID0gbmV3IERlZXBUaW1lU2ltdWxhdGlvbigpO1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgRGVzZXJ0VHdpbGlnaHRSZW5kZXJlcih0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy5zb3VuZCA9IG5ldyBTb3VuZEVuZ2luZSgpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBHYW1lVUkoe1xuICAgICAgb25TdGFydE1pc3Npb246ICgpID0+IHRoaXMuc3RhcnRNaXNzaW9uKCksXG4gICAgICBvblNlbGVjdFNpdGU6IChpZCkgPT4gdGhpcy5zZWxlY3RTaXRlKGlkKSxcbiAgICAgIG9uU2VsZWN0VG9vbDogKHRvb2wpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFRvb2wgPSB0b29sO1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB9LFxuICAgICAgb25TZWxlY3RDYXRlZ29yeTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB9LFxuICAgICAgb25TaW11bGF0ZTogKCkgPT4gdGhpcy5ydW5TaW11bGF0aW9uKCksXG4gICAgICBvblRvZ2dsZVNwZWVkOiAoKSA9PiB0aGlzLnRvZ2dsZVNwZWVkKCksXG4gICAgICBvblJlc2V0R3JpZDogKCkgPT4gdGhpcy5yZXNldEdyaWQoKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVpLnNldE11dGVMYWJlbChtdXRlZCk7XG4gICAgICB9LFxuICAgICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHRoaXMuY29tcGxldGVUdXRvcmlhbCgpLFxuICAgICAgb25Db25jZXB0RGlzbWlzczogKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgICAgICB0aGlzLnB1bXBDb25jZXB0UXVldWUoKTtcbiAgICAgIH0sXG4gICAgICBvblJlcG9ydFJldmlzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnNpbS5yZXNldFNpbXVsYXRpb25TdGF0ZSgpO1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgdGhpcy51aS5zaG93RXJhQmFubmVyKG51bGwpO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH0sXG4gICAgICBvblJlcG9ydE5leHRTaXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIGNvbnN0IG5leHRJZCA9IE1hdGgubWluKFNDRU5BUklPUy5sZW5ndGggLSAxLCB0aGlzLnNpbS5zY2VuYXJpby5pZCArIDEpO1xuICAgICAgICB0aGlzLnNlbGVjdFNpdGUobmV4dElkKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRJbnB1dEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuYm9vdHN0cmFwKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICBhd2FpdCB0aGlzLnNvdW5kLmluaXQoKTtcbiAgICB0aGlzLnVpLnNldE11dGVMYWJlbCh0aGlzLnNvdW5kLmlzTXV0ZWQoKSk7XG5cbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgIC4uLmxvYWRlZCxcbiAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLmhpZ2hTY29yZSkgPyBOdW1iZXIobG9hZGVkLmhpZ2hTY29yZSkgOiAwLFxuICAgICAgICB1bmxvY2tlZFNpdGVzOiBBcnJheS5pc0FycmF5KGxvYWRlZC51bmxvY2tlZFNpdGVzKSAmJiBsb2FkZWQudW5sb2NrZWRTaXRlcy5sZW5ndGggPiAwXG4gICAgICAgICAgPyBsb2FkZWQudW5sb2NrZWRTaXRlc1xuICAgICAgICAgIDogWzBdLFxuICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnNlZW5Db25jZXB0cykgPyBsb2FkZWQuc2VlbkNvbmNlcHRzIDogW10sXG4gICAgICAgIHR1dG9yaWFsRG9uZTogQm9vbGVhbihsb2FkZWQudHV0b3JpYWxEb25lKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy51aS5wb3B1bGF0ZVNpdGVzKHRoaXMuc2F2ZS51bmxvY2tlZFNpdGVzLCB0aGlzLnNpbS5zY2VuYXJpby5pZCk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSB0aGlzLnNhdmUudHV0b3JpYWxEb25lID8gbnVsbCA6IDA7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZSwgeyBpbnRlcnZhbE1zOiAxMjAwMCwga2V5OiBTQVZFX0tFWSB9KTtcblxuICAgIC8vIFNlZWQgYSBzdWJ0bGUgYW1iaWVudCBkZXNlcnQgcHJldmlldyBsYXlvdXQgb24gdGhlIHRpdGxlIHNjcmVlbiAoY2xlYXJlZCB3aGVuIG1pc3Npb24gYmVnaW5zKVxuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5sYXN0UmFmTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy51aS5pc01vZGFsT3BlbigpKSByZXR1cm47XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmlzUG9pbnRlckRvd24gPSB0cnVlO1xuICAgICAgdGhpcy5sYXN0UGFpbnRlZENlbGwgPSAnJztcbiAgICAgIHRoaXMuaGFuZGxlQ2FudmFzUG9pbnRlcihlLmNsaWVudFgsIGUuY2xpZW50WSwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBzeCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHN5ID0gZS5jbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICB0aGlzLnJlbmRlcmVyLmhvdmVyZWRDZWxsID0gdGhpcy5yZW5kZXJlci5zY3JlZW5Ub0dyaWQoc3gsIHN5LCB0aGlzLnNpbS5ncmlkU2l6ZSk7XG5cbiAgICAgIGlmICh0aGlzLmlzUG9pbnRlckRvd24gJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy51aS5pc01vZGFsT3BlbigpKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlQ2FudmFzUG9pbnRlcihlLmNsaWVudFgsIGUuY2xpZW50WSwgZmFsc2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICAgICAgdGhpcy5sYXN0UGFpbnRlZENlbGwgPSAnJztcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyZXIuaG92ZXJlZENlbGwgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVpLmlzTW9kYWxPcGVuKCkpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMudWkuZGlzbWlzc0NvbmNlcHRNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLnVpLnNldENhdGVnb3J5KCdhcmNoaXRlY3R1cmUnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHRoaXMudWkuc2V0Q2F0ZWdvcnkoJ3BpY3RvZ3JhbScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy51aS5zZXRDYXRlZ29yeSgnb3JhbCcpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICc0JyB8fCBlLmtleSA9PT0gJ0JhY2tzcGFjZScgfHwgZS5rZXkgPT09ICdEZWxldGUnKSB0aGlzLnVpLnNldENhdGVnb3J5KCdlcmFzZScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZCcpIHtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ3Vyc29yLmNvbCA9IE1hdGgubWluKHRoaXMuc2ltLmdyaWRTaXplIC0gMSwgdGhpcy5nYW1lcGFkQ3Vyc29yLmNvbCArIDEpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLmhvdmVyZWRDZWxsID0geyBjb2w6IHRoaXMuZ2FtZXBhZEN1cnNvci5jb2wsIHJvdzogdGhpcy5nYW1lcGFkQ3Vyc29yLnJvdyB9O1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2EnKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZEN1cnNvci5jb2wgPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDdXJzb3IuY29sIC0gMSk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuaG92ZXJlZENlbGwgPSB7IGNvbDogdGhpcy5nYW1lcGFkQ3Vyc29yLmNvbCwgcm93OiB0aGlzLmdhbWVwYWRDdXJzb3Iucm93IH07XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dEb3duJyB8fCBlLmtleS50b0xvd2VyQ2FzZSgpID09PSAncycpIHtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ3Vyc29yLnJvdyA9IE1hdGgubWluKHRoaXMuc2ltLmdyaWRTaXplIC0gMSwgdGhpcy5nYW1lcGFkQ3Vyc29yLnJvdyArIDEpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLmhvdmVyZWRDZWxsID0geyBjb2w6IHRoaXMuZ2FtZXBhZEN1cnNvci5jb2wsIHJvdzogdGhpcy5nYW1lcGFkQ3Vyc29yLnJvdyB9O1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICd3Jykge1xuICAgICAgICB0aGlzLmdhbWVwYWRDdXJzb3Iucm93ID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ3Vyc29yLnJvdyAtIDEpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLmhvdmVyZWRDZWxsID0geyBjb2w6IHRoaXMuZ2FtZXBhZEN1cnNvci5jb2wsIHJvdzogdGhpcy5nYW1lcGFkQ3Vyc29yLnJvdyB9O1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICB0aGlzLnBsYWNlVGlsZUF0KHRoaXMuZ2FtZXBhZEN1cnNvci5jb2wsIHRoaXMuZ2FtZXBhZEN1cnNvci5yb3csIHRoaXMuc2VsZWN0ZWRUb29sKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLnNpbS50aWxlcy5zaXplID09PSAwKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZVRpbGVBdCh0aGlzLmdhbWVwYWRDdXJzb3IuY29sLCB0aGlzLmdhbWVwYWRDdXJzb3Iucm93LCB0aGlzLnNlbGVjdGVkVG9vbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5ydW5TaW11bGF0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ3InKSB7XG4gICAgICAgIHRoaXMucmVzZXRHcmlkKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVpLnNldE11dGVMYWJlbChtdXRlZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSh3aW5kb3cuaW5uZXJXaWR0aCwgd2luZG93LmlubmVySGVpZ2h0LCB0aGlzLnNpbS5ncmlkU2l6ZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNhbnZhc1BvaW50ZXIoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIsIGlzQ2xpY2s6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY2VsbCA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9HcmlkKFxuICAgICAgY2xpZW50WCAtIHJlY3QubGVmdCxcbiAgICAgIGNsaWVudFkgLSByZWN0LnRvcCxcbiAgICAgIHRoaXMuc2ltLmdyaWRTaXplXG4gICAgKTtcbiAgICBpZiAoIWNlbGwpIHJldHVybjtcbiAgICBjb25zdCBjZWxsS2V5ID0gYCR7Y2VsbC5jb2x9LCR7Y2VsbC5yb3d9YDtcbiAgICBpZiAoIWlzQ2xpY2sgJiYgY2VsbEtleSA9PT0gdGhpcy5sYXN0UGFpbnRlZENlbGwpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQYWludGVkQ2VsbCA9IGNlbGxLZXk7XG4gICAgdGhpcy5wbGFjZVRpbGVBdChjZWxsLmNvbCwgY2VsbC5yb3csIHRoaXMuc2VsZWN0ZWRUb29sKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1pc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgdGhpcy51aS5oaWRlVGl0bGUoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuXG4gICAgaWYgKCF0aGlzLnNhdmUudHV0b3JpYWxEb25lICYmIHRoaXMuc2ltLnNjZW5hcmlvLmlkID09PSAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKDApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IG51bGw7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKG51bGwpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RTaXRlKHNpdGVJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ubG9hZFNjZW5hcmlvKHNpdGVJZCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51aS5zaG93RXJhQmFubmVyKG51bGwpO1xuICAgIHRoaXMudWkucG9wdWxhdGVTaXRlcyh0aGlzLnNhdmUudW5sb2NrZWRTaXRlcywgdGhpcy5zaW0uc2NlbmFyaW8uaWQpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG5cbiAgICBpZiAoc2l0ZUlkID09PSAyKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgncGhhcmFvaF90cmFwJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYWNlVGlsZUF0KGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgdG9vbDogVG9vbFNlbGVjdGlvbiA9IHRoaXMuc2VsZWN0ZWRUb29sKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0uaXNTaW11bGF0aW5nKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRvb2wgPT09ICdlcmFzZScpIHtcbiAgICAgIGNvbnN0IHJlbW92ZWQgPSB0aGlzLnNpbS5yZW1vdmVUaWxlKGNvbCwgcm93KTtcbiAgICAgIGlmIChyZW1vdmVkKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUVyYXNlKCk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25QbGFjZW1lbnRCdXJzdChjb2wsIHJvdywgJyNlODQ4NTUnKTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9XG4gICAgICByZXR1cm4gcmVtb3ZlZDtcbiAgICB9XG5cbiAgICBjb25zdCBwbGFjZWQgPSB0aGlzLnNpbS5wbGFjZVRpbGUoY29sLCByb3csIHRvb2wsIHBlcmZvcm1hbmNlLm5vdygpKTtcbiAgICBpZiAoIXBsYWNlZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgZGVmID0gVElMRVNbdG9vbF07XG4gICAgaWYgKGRlZi5jYXRlZ29yeSA9PT0gJ2FyY2hpdGVjdHVyZScpIHtcbiAgICAgIHRoaXMuc291bmQucGxheVBsYWNlQXJjaGl0ZWN0dXJlKCk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNwYXduUGxhY2VtZW50QnVyc3QoY29sLCByb3csICcjZjI4YzM4Jyk7XG4gICAgfSBlbHNlIGlmIChkZWYuY2F0ZWdvcnkgPT09ICdwaWN0b2dyYW0nKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDYXJ2ZVBpY3RvZ3JhbSgpO1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blBsYWNlbWVudEJ1cnN0KGNvbCwgcm93LCAnI2E3OGJmYScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlQbGFjZU9yYWwoKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25QbGFjZW1lbnRCdXJzdChjb2wsIHJvdywgJyM0Y2M5YjAnKTtcbiAgICB9XG5cbiAgICAvLyBMaWdodCBoYXB0aWMgZmVlZGJhY2sgb24gbW9iaWxlIGRldmljZXNcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcblxuICAgIC8vIFRyaWdnZXIgZWR1Y2F0aW9uYWwgY29uY2VwdCBwb3AtdXBzIHdoZW4gZW5jb3VudGVyaW5nIG5ldyBtZWNoYW5pY3NcbiAgICBpZiAoZGVmLmNvbmNlcHRUcmlnZ2VyKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZShkZWYuY29uY2VwdFRyaWdnZXIpO1xuICAgIH1cblxuICAgIGNvbnN0IG1ldHJpY3MgPSB0aGlzLnNpbS5ldmFsdWF0ZU1ldHJpY3MoKTtcbiAgICBpZiAobWV0cmljcy5hbGx1cmUgPj0gMzIgfHwgbWV0cmljcy5waGFyYW9oUGVuYWx0eSkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3BoYXJhb2hfdHJhcCcpO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgaW50ZXJhY3RpdmUgb25ib2FyZGluZyB0dXRvcmlhbCBzdGVwc1xuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsT25QbGFjZW1lbnQodG9vbCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbE9uUGxhY2VtZW50KHRvb2w6IFRvb2xTZWxlY3Rpb24pOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IG51bGwpIHJldHVybjtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgJiYgdG9vbCA9PT0gJ3Rob3JucycpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgIHRoaXMudWkuc2V0Q2F0ZWdvcnkoJ3BpY3RvZ3JhbScpO1xuICAgICAgdGhpcy51aS5zZWxlY3RUb29sKCdzdWZmZXJpbmcnKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gJ3N1ZmZlcmluZyc7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKDEpO1xuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgJiYgdG9vbCA9PT0gJ3N1ZmZlcmluZycpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgIHRoaXMudWkuc2V0Q2F0ZWdvcnkoJ29yYWwnKTtcbiAgICAgIHRoaXMudWkuc2VsZWN0VG9vbCgnc3Rvcnlfc3RvbmUnKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gJ3N0b3J5X3N0b25lJztcbiAgICAgIHRoaXMudWkudXBkYXRlVHV0b3JpYWwoMik7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiB0b29sID09PSAnc3Rvcnlfc3RvbmUnKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKDMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IG51bGw7XG4gICAgdGhpcy5zYXZlLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgdGhpcy51aS51cGRhdGVUdXRvcmlhbChudWxsKTtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHRPbmNlKGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLnB1c2goaWQpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goaWQpO1xuICAgIHRoaXMucHVtcENvbmNlcHRRdWV1ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwdW1wQ29uY2VwdFF1ZXVlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQgIT09IG51bGwgfHwgdGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSByZXR1cm47XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCkhO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG5leHQ7XG4gICAgdGhpcy51aS5zaG93Q29uY2VwdFBvcHVwKG5leHQpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVTcGVlZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2ltLnNpbVNwZWVkID0gdGhpcy5zaW0uc2ltU3BlZWQgPT09IDEgPyAyIDogMTtcbiAgICB0aGlzLnVpLnNldFNwZWVkTGFiZWwodGhpcy5zaW0uc2ltU3BlZWQpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0R3JpZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uaXNTaW11bGF0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZC5wbGF5RXJhc2UoKTtcbiAgICB0aGlzLnNpbS5jbGVhckdyaWQoKTtcbiAgICB0aGlzLnVpLnNob3dFcmFCYW5uZXIobnVsbCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwdWJsaWMgcnVuU2ltdWxhdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uaXNTaW11bGF0aW5nIHx8IHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAzKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlVHV0b3JpYWwoKTtcbiAgICB9XG4gICAgdGhpcy5zY3JlZW4gPSAnc2ltdWxhdGluZyc7XG4gICAgdGhpcy5zaW0uc3RhcnRTaW11bGF0aW9uKHRoaXMuZ2V0U2ltQ2FsbGJhY2tzKCkpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTaW1DYWxsYmFja3MoKTogU2ltQ2FsbGJhY2tzIHtcbiAgICByZXR1cm4ge1xuICAgICAgb25FcmFTdGFydDogKGVyYSkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlFcmFUaWNrKGVyYS5pbmRleCk7XG4gICAgICAgIHRoaXMudWkuc2hvd0VyYUJhbm5lcihlcmEpO1xuICAgICAgICBpZiAoZXJhLmluZGV4ID09PSAxKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2N1bHR1cmFsX2RyaWZ0Jyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9LFxuICAgICAgb25WaXNpdG9yRmxlZTogKHYpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5VmlzaXRvckZsZWUoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blBsYWNlbWVudEJ1cnN0KE1hdGgucm91bmQodi54KSwgTWF0aC5yb3VuZCh2LnkpLCAnIzRjYzliMCcpO1xuICAgICAgfSxcbiAgICAgIG9uVmF1bHRCcmVhY2g6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5RGlnZ2VyQWxlcnQoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyQnJlYWNoRmxhc2goKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blBsYWNlbWVudEJ1cnN0KHRoaXMuc2ltLnZhdWx0Q29sLCB0aGlzLnNpbS52YXVsdFJvdywgJyNlODQ4NTUnKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/Lig0NSk7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgfSxcbiAgICAgIG9uU2ltdWxhdGlvbkNvbXBsZXRlOiAocGFzc2VkLCBzY29yZSwgdGlwKSA9PiB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgaWYgKHBhc3NlZCkge1xuICAgICAgICAgIHRoaXMuc291bmQucGxheVZpY3RvcnkoKTtcbiAgICAgICAgICBjb25zdCBuZXh0U2l0ZSA9IHRoaXMuc2ltLnNjZW5hcmlvLmlkICsgMTtcbiAgICAgICAgICBpZiAobmV4dFNpdGUgPCBTQ0VOQVJJT1MubGVuZ3RoICYmICF0aGlzLnNhdmUudW5sb2NrZWRTaXRlcy5pbmNsdWRlcyhuZXh0U2l0ZSkpIHtcbiAgICAgICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZFNpdGVzLnB1c2gobmV4dFNpdGUpO1xuICAgICAgICAgICAgdGhpcy51aS5wb3B1bGF0ZVNpdGVzKHRoaXMuc2F2ZS51bmxvY2tlZFNpdGVzLCB0aGlzLnNpbS5zY2VuYXJpby5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc291bmQucGxheUZhaWwoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLmhpZ2hTY29yZSwgc2NvcmUpO1xuICAgICAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zYXZlKTtcblxuICAgICAgICBjb25zdCBtZXRyaWNzID0gdGhpcy5zaW0uZXZhbHVhdGVNZXRyaWNzKDEuMCk7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICB0aGlzLnVpLnNob3dSZXBvcnQoXG4gICAgICAgICAgcGFzc2VkLFxuICAgICAgICAgIHRoaXMuc2ltLnZhdWx0SW50ZWdyaXR5LFxuICAgICAgICAgIG1ldHJpY3MsXG4gICAgICAgICAgc2NvcmUsXG4gICAgICAgICAgdGhpcy5zaW0uZXJhTG9ncyxcbiAgICAgICAgICB0aXAsXG4gICAgICAgICAgdGhpcy5zaW0uc2NlbmFyaW8uaWQgKyAxIDwgU0NFTkFSSU9TLmxlbmd0aFxuICAgICAgICApO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IG1ldHJpY3MgPSB0aGlzLnNpbS5ldmFsdWF0ZU1ldHJpY3MoKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUh1ZChcbiAgICAgIHRoaXMuc2ltLmJ1ZGdldFJlbWFpbmluZyxcbiAgICAgIG1ldHJpY3MsXG4gICAgICB0aGlzLnNpbS52YXVsdEludGVncml0eSxcbiAgICAgIHRoaXMuc2ltLmlzU2ltdWxhdGluZ1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnVpLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMgfHwgIXBhZHNbMF0pIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIHRoaXMuZ2FtZXBhZEN1cnNvci5jb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZ2FtZXBhZEN1cnNvci5jb29sZG93biAtIGR0KTtcbiAgICBpZiAodGhpcy5nYW1lcGFkQ3Vyc29yLmNvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYXhYID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICBjb25zdCBheFkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgIGxldCBtb3ZlZCA9IGZhbHNlO1xuICAgIGlmIChheFggPiAwLjUgfHwgcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDdXJzb3IuY29sID0gTWF0aC5taW4odGhpcy5zaW0uZ3JpZFNpemUgLSAxLCB0aGlzLmdhbWVwYWRDdXJzb3IuY29sICsgMSk7XG4gICAgICBtb3ZlZCA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChheFggPCAtMC41IHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ3Vyc29yLmNvbCA9IE1hdGgubWF4KDAsIHRoaXMuZ2FtZXBhZEN1cnNvci5jb2wgLSAxKTtcbiAgICAgIG1vdmVkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKGF4WSA+IDAuNSB8fCBwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuZ2FtZXBhZEN1cnNvci5yb3cgPSBNYXRoLm1pbih0aGlzLnNpbS5ncmlkU2l6ZSAtIDEsIHRoaXMuZ2FtZXBhZEN1cnNvci5yb3cgKyAxKTtcbiAgICAgIG1vdmVkID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKGF4WSA8IC0wLjUgfHwgcGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDdXJzb3Iucm93ID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ3Vyc29yLnJvdyAtIDEpO1xuICAgICAgbW92ZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAobW92ZWQpIHtcbiAgICAgIHRoaXMucmVuZGVyZXIuaG92ZXJlZENlbGwgPSB7IGNvbDogdGhpcy5nYW1lcGFkQ3Vyc29yLmNvbCwgcm93OiB0aGlzLmdhbWVwYWRDdXJzb3Iucm93IH07XG4gICAgICB0aGlzLmdhbWVwYWRDdXJzb3IuY29vbGRvd24gPSAwLjE2O1xuICAgIH1cbiAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMucGxhY2VUaWxlQXQodGhpcy5nYW1lcGFkQ3Vyc29yLmNvbCwgdGhpcy5nYW1lcGFkQ3Vyc29yLnJvdywgdGhpcy5zZWxlY3RlZFRvb2wpO1xuICAgICAgdGhpcy5nYW1lcGFkQ3Vyc29yLmNvb2xkb3duID0gMC4yMjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHRTZWNvbmRzKSk7XG4gICAgdGhpcy50aW1lU2VjICs9IGNsYW1wZWREdDtcblxuICAgIHRoaXMucG9sbEdhbWVwYWQoY2xhbXBlZER0KTtcblxuICAgIGNvbnN0IHdpbmRCb29zdCA9IHRoaXMuc2ltLmlzU2ltdWxhdGluZyA/IDAuOCArIHRoaXMuc2ltLmN1cnJlbnRFcmFJbmRleCAqIDAuNCA6IDA7XG4gICAgdGhpcy5yZW5kZXJlci51cGRhdGUoY2xhbXBlZER0LCB3aW5kQm9vc3QpO1xuXG4gICAgaWYgKHRoaXMuc2ltLmlzU2ltdWxhdGluZyAmJiAhdGhpcy51aS5pc01vZGFsT3BlbigpKSB7XG4gICAgICB0aGlzLnNpbS51cGRhdGUoY2xhbXBlZER0LCB0aGlzLmdldFNpbUNhbGxiYWNrcygpKTtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc2ltLCB0aGlzLnRpbWVTZWMsIHRoaXMuc2VsZWN0ZWRUb29sKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3dNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSAobm93TXMgLSB0aGlzLmxhc3RSYWZNcykgLyAxMDAwO1xuICAgIHRoaXMubGFzdFJhZk1zID0gbm93TXM7XG4gICAgdGhpcy5zdGVwKGR0KTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBtZXRyaWNzID0gdGhpcy5zaW0uZXZhbHVhdGVNZXRyaWNzKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4gPT09ICdzaW11bGF0aW5nJyA/ICdwbGF5aW5nJyA6IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2ltLmxhc3RTY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLmNlaWwodGhpcy5zaW0udmF1bHRJbnRlZ3JpdHkgLyAyNSksXG4gICAgICBzaXRlSWQ6IHRoaXMuc2ltLnNjZW5hcmlvLmlkLFxuICAgICAgYnVkZ2V0UmVtYWluaW5nOiB0aGlzLnNpbS5idWRnZXRSZW1haW5pbmcsXG4gICAgICBkcmVhZDogbWV0cmljcy5kcmVhZCxcbiAgICAgIGFsbHVyZTogbWV0cmljcy5hbGx1cmUsXG4gICAgICBvcmFsOiBtZXRyaWNzLm9yYWwsXG4gICAgICB2YXVsdEludGVncml0eTogdGhpcy5zaW0udmF1bHRJbnRlZ3JpdHksXG4gICAgICBjdXJyZW50RXJhSW5kZXg6IHRoaXMuc2ltLmN1cnJlbnRFcmFJbmRleCxcbiAgICAgIGN1cnJlbnRZZWFyOiB0aGlzLnNpbS5jdXJyZW50WWVhcixcbiAgICAgIHRpbGVDb3VudDogdGhpcy5zaW0udGlsZXMuc2l6ZSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAgPz8gLTEsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc2VsZWN0ZWRUb29sOiB0aGlzLnNlbGVjdGVkVG9vbCxcbiAgICAgICAgcGxhY2VkQ291bnQ6IHRoaXMuc2ltLnRpbGVzLnNpemUsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1pc3Npb24oKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRNaXNzaW9uKCk7XG4gICAgICB9LFxuICAgICAgcGxhY2VUaWxlQXQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCB0b29sPzogVG9vbFNlbGVjdGlvbik6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2VsZi5wbGFjZVRpbGVBdChjb2wsIHJvdywgdG9vbCk7XG4gICAgICB9LFxuICAgICAgcnVuU2ltdWxhdGlvbigpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5ydW5TaW11bGF0aW9uKCk7XG4gICAgICB9LFxuICAgICAgcmVzZXRHcmlkKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnJlc2V0R3JpZCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbm5ldyBEZWVwVGltZUdhbWUoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERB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
