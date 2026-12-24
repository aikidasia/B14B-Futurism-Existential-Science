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
  var TokamakAudio = class {
    manager;
    humOsc = null;
    humGain = null;
    bgmLoaded = false;
    bgmStarted = false;
    lastFusionChimeMs = 0;
    lastWarningMs = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "tokamak_muted",
        defaultSfxMinGapMs: 60
      });
      void this.preload();
    }
    async preload() {
      const res = await this.manager.load({
        bgm: "assets/audio/bgm_tokamak.mp3"
      });
      this.bgmLoaded = res.loaded.includes("bgm");
      if (this.bgmLoaded && this.bgmStarted) {
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      this.ensureHumNode();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        if (this.bgmLoaded) {
          this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
        }
      }
    }
    ensureHumNode() {
      const ctx = this.manager.context;
      const sfxBus = this.manager.sfxGain;
      if (!ctx || !sfxBus || this.humOsc) return;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 68;
      filter.type = "lowpass";
      filter.frequency.value = 180;
      gain.gain.value = 0;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(sfxBus);
      osc.start();
      this.humOsc = osc;
      this.humGain = gain;
    }
    updateMagnetHum(active, toroidalField, instabilityWave, wallTouching) {
      const ctx = this.manager.context;
      if (!ctx || !this.humOsc || !this.humGain) return;
      const now = ctx.currentTime;
      if (!active || this.manager.isMuted()) {
        this.humGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }
      const baseFreq = 54 + toroidalField / 100 * 58 + instabilityWave * 28;
      const targetVol = 0.045 + instabilityWave * 0.045;
      this.humOsc.frequency.setTargetAtTime(baseFreq, now, 0.08);
      this.humGain.gain.setTargetAtTime(targetVol, now, 0.08);
      if ((instabilityWave > 0.56 || wallTouching) && performance.now() - this.lastWarningMs > 780) {
        this.lastWarningMs = performance.now();
        this.playWarningPulse(wallTouching);
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.unlock();
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    playUiClick() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.055);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.065);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    playFusionChime(intensity) {
      const nowMs = performance.now();
      if (nowMs - this.lastFusionChimeMs < 240) return;
      this.lastFusionChimeMs = nowMs;
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66];
      const freq = notes[Math.floor(Math.random() * notes.length)];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.18);
      const vol = Math.min(0.14, 0.04 + intensity * 0.07);
      g.gain.setValueAtTime(1e-3, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.015);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.26);
    }
    playWarningPulse(urgent) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = urgent ? "sawtooth" : "square";
      osc.frequency.setValueAtTime(urgent ? 440 : 330, now);
      osc.frequency.linearRampToValueAtTime(urgent ? 290 : 250, now + 0.16);
      g.gain.setValueAtTime(urgent ? 0.12 : 0.07, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.19);
    }
    playWallStrike() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const bufSize = Math.floor(ctx.sampleRate * 0.16);
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1400;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      src.connect(filter);
      filter.connect(g);
      g.connect(bus);
      src.start(now);
    }
    playBoronization() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.45);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.55);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.56);
    }
    playQuench() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.72);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.78);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.8);
    }
    playDivertor() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.35);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.38);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.4);
    }
    playMilestone() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const chord = [440, 554.37, 659.25, 880];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        const t0 = now + idx * 0.06;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(1e-3, t0);
        g.gain.linearRampToValueAtTime(0.14, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.45);
        osc.connect(g);
        g.connect(bus);
        osc.start(t0);
        osc.stop(t0 + 0.48);
      });
    }
    dispose() {
      try {
        this.humOsc?.stop();
      } catch {
      }
      this.manager.dispose();
    }
  };

  // src/education.ts
  var TUTORIAL_STEPS = [
    {
      title: "1. Bottle a 150-Million-Degree Star!",
      body: "Inside this donut-shaped Tokamak, glowing cyan Deuterium and magenta Tritium plasma swirls faster than a rocket. Your goal: push Fusion Gain past Q > 1 (Ignition) without letting plasma touch the metal tungsten walls!",
      hint: "Watch the glowing ring in the center \u2014 magenta & cyan means stable!"
    },
    {
      title: "2. Tune the Superconducting Magnet Coils",
      body: "No solid jar can hold 150 million \xB0C, so we use magnetic fields! Slide the Toroidal Coils to hold the ring centered, and Poloidal Coils to twist the field lines into a stabilizing helix.",
      hint: "Tip: Keep each slider thumb inside its glowing green target band.",
      highlightElementId: "group-toroidal"
    },
    {
      title: "3. Fire the Neutral-Beam Heaters",
      body: "Slide the Neutral-Beam Heater up to shoot fast atoms into the plasma. Around 120\u2013170 Million \xB0C, Deuterium and Tritium nuclei smash together to make clean energy and golden Helium ash!",
      hint: "Try nudging the Neutral-Beam Heater above 60% and match the magnet targets.",
      highlightElementId: "group-heater"
    },
    {
      title: "4. Boronize Walls & Emergency Quench",
      body: "If the plasma turns bright orange and wobbles, it can scorch the tungsten wall. Click Boronize Walls to spend 35 MJ of energy repairing the armor, or hit Magnetic Quench for an emergency safe shutdown!",
      hint: "You are ready, Chief Physicist! Click Finish Guide to start live operation.",
      highlightElementId: "btn-boron"
    }
  ];
  var CONCEPTS = {
    first_instability: {
      id: "first_instability",
      kicker: "Plasma Physics Alert",
      title: "Plasma Turbulence (MHD Kink Wave)",
      body: "Notice the plasma pulsing bright orange and wobbling like a jumprope! When super-hot plasma gets out of magnetic balance, electric currents inside it create ripples called instabilities.",
      science: "Real-World Science: Fusion physicists use fast feedback computers to adjust Poloidal and Toroidal magnet coils thousands of times per second to keep the plasma centered inside the green target band."
    },
    wall_contact: {
      id: "wall_contact",
      kicker: "Reactor Safety Event",
      title: "Tungsten Wall Strike & Debris",
      body: "The plasma grazed the tungsten wall! Even though tungsten is the highest-melting-point metal on Earth (3,422 \xB0C), 150-million-degree plasma knocks tiny tungsten atoms loose into the ring.",
      science: "Real-World Science: Heavy tungsten debris acts like cold soot inside a fire \u2014 it radiates heat away, cools the plasma, and lowers your Q-factor. Center the magnets or use Boronization to scrub it clean!"
    },
    boronization_ready: {
      id: "boronization_ready",
      kicker: "Maintenance System Active",
      title: "Automated Boronization Coating",
      body: "Your tungsten wall took some wear! You have enough Energy Reserves (35 MJ) to activate Boronize Walls \u2014 a protective emerald-teal mist that recoats the armor and cleans out tungsten impurities.",
      science: "Real-World Science: Tokamaks around the world really coat their inner walls with a microscopic layer of boron atoms! It traps stray oxygen and metal dust so the plasma stays ultra-pure."
    },
    ignition_q1: {
      id: "ignition_q1",
      kicker: "Historic Breakthrough \u2022 New Tool Unlocked!",
      title: "Q > 1 Ignition & The Divertor Exhaust",
      body: "Congratulations! You achieved Q > 1 \u2014 your reactor is now producing MORE fusion energy than the heater power you put in! Because fusion creates Helium ash, you just unlocked the Divertor Purge button.",
      science: "Real-World Science: Q = Fusion Power Out \xF7 Heating Power In. Just like a fireplace fills with wood ash, a fusion star fills with harmless Helium ash. Click Divertor Purge whenever ash climbs to keep the fire burning!"
    },
    unlock_dt_ratio: {
      id: "unlock_dt_ratio",
      kicker: "Real-World Tool Unlocked!",
      title: "D\u2013T Fuel Ratio Mixer",
      body: "As your reactor generates serious clean power, fuel burns unevenly! You unlocked the D\u2013T Fuel Ratio slider. Keep the mix near 50% Deuterium and 50% Tritium for maximum fusion collisions.",
      science: "Real-World Science: Deuterium is heavy hydrogen found naturally in ordinary seawater. Tritium is bred from lithium blankets around the Tokamak. Together they fuse more easily than any other fuel!"
    },
    unlock_lawson: {
      id: "unlock_lawson",
      kicker: "Real-World Tool Unlocked!",
      title: "Lawson Criterion (Triple Product)",
      body: "You unlocked the live Lawson Triple Product meter! Fusion scientists multiply three numbers \u2014 Density (n) \xD7 Temperature (T) \xD7 Confinement Time (\u03C4) \u2014 to measure how close a reactor is to self-sustaining burn.",
      science: "Real-World Science: Reaching 3.0 \xD7 10\xB2\xB9 keV\xB7s/m\xB3 means the plasma heats itself with its own helium nuclei so strongly that you can turn the Neutral-Beam Heaters way down while Q soars!"
    }
  };
  var BASE_GLOSSARY = [
    {
      title: "Tokamak (Magnetic Donut)",
      body: "A donut-shaped fusion machine that uses giant superconducting magnets to trap 150-million-degree plasma in mid-air so it never touches the solid walls."
    },
    {
      title: "Deuterium & Tritium (D\u2013T)",
      body: "Two heavy forms of hydrogen. When smashed together at extreme heat, they fuse into harmless Helium and release a huge burst of clean energy."
    },
    {
      title: "Q-Factor (Energy Gain)",
      body: "Fusion Power Output divided by Heater Power Input. Q > 1 means net energy gain \u2014 you are getting more energy out than you put in!"
    },
    {
      title: "Emergency Magnetic Quench",
      body: "A controlled safety shutdown that rapidly cools and dumps the plasma before it can severely damage the tungsten armor walls."
    }
  ];

  // src/hud.ts
  function el(id) {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing DOM element #${id}`);
    return node;
  }
  var TokamakHud = class {
    cb;
    topHud = el("top-hud");
    hudTemp = el("hud-temp");
    hudStab = el("hud-stab");
    hudQ = el("hud-q");
    hudWall = el("hud-wall");
    hudEnergy = el("hud-energy");
    hudScore = el("hud-score");
    btnNotes = el("btn-notes");
    btnMute = el("btn-mute");
    statusBanner = el("status-banner");
    controlConsole = el("control-console");
    tutorialCard = el("tutorial-card");
    tutStepBadge = el("tut-step-badge");
    tutTitle = el("tut-title");
    tutBody = el("tut-body");
    tutHint = el("tut-hint");
    btnTutNext = el("btn-tut-next");
    btnTutSkip = el("btn-tut-skip");
    lawsonBar = el("lawson-bar");
    lawsonFill = el("lawson-fill");
    lawsonVal = el("lawson-val");
    slidersGrid = el("sliders-grid");
    groupToroidal = el("group-toroidal");
    groupPoloidal = el("group-poloidal");
    groupHeater = el("group-heater");
    groupDt = el("group-dt");
    sliderToroidal = el("slider-toroidal");
    sliderPoloidal = el("slider-poloidal");
    sliderHeater = el("slider-heater");
    sliderDt = el("slider-dt");
    valToroidal = el("val-toroidal");
    valPoloidal = el("val-poloidal");
    valHeater = el("val-heater");
    valDt = el("val-dt");
    targetToroidal = el("target-toroidal");
    targetPoloidal = el("target-poloidal");
    btnBoron = el("btn-boron");
    subBoron = el("sub-boron");
    btnDivertor = el("btn-divertor");
    subDivertor = el("sub-divertor");
    btnQuench = el("btn-quench");
    subQuench = el("sub-quench");
    titleOverlay = el("title-overlay");
    titleBestRecord = el("title-best-record");
    btnStartGame = el("btn-start-game");
    btnStartFree = el("btn-start-free");
    conceptOverlay = el("concept-overlay");
    conceptKicker = el("concept-kicker");
    conceptTitle = el("concept-title");
    conceptBody = el("concept-body");
    conceptScience = el("concept-science");
    btnConceptClose = el("btn-concept-close");
    notesOverlay = el("notes-overlay");
    notesList = el("notes-list");
    btnNotesClose = el("btn-notes-close");
    gameoverOverlay = el("gameover-overlay");
    goReason = el("go-reason");
    goScore = el("go-score");
    goPeakQ = el("go-peak-q");
    goIgnTime = el("go-ign-time");
    goTools = el("go-tools");
    btnRestart = el("btn-restart");
    lastHighlightId = null;
    lastShownConcept = null;
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStartGame.addEventListener("click", () => this.cb.onStart(false));
      this.btnStartFree.addEventListener("click", () => this.cb.onStart(true));
      this.btnRestart.addEventListener("click", () => this.cb.onRestart());
      this.sliderToroidal.addEventListener("input", () => {
        this.cb.onControlChange("toroidalField", Number(this.sliderToroidal.value));
      });
      this.sliderPoloidal.addEventListener("input", () => {
        this.cb.onControlChange("poloidalField", Number(this.sliderPoloidal.value));
      });
      this.sliderHeater.addEventListener("input", () => {
        this.cb.onControlChange("neutralBeam", Number(this.sliderHeater.value));
      });
      this.sliderDt.addEventListener("input", () => {
        this.cb.onControlChange("dtRatio", Number(this.sliderDt.value));
      });
      this.btnBoron.addEventListener("click", () => this.cb.onBoronize());
      this.btnQuench.addEventListener("click", () => this.cb.onQuench());
      this.btnDivertor.addEventListener("click", () => this.cb.onDivertor());
      this.btnTutNext.addEventListener("click", () => this.cb.onTutorialNext());
      this.btnTutSkip.addEventListener("click", () => this.cb.onTutorialSkip());
      this.btnConceptClose.addEventListener("click", () => this.cb.onConceptClose());
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.btnNotes.addEventListener("click", () => {
        this.notesOverlay.classList.remove("hidden");
        this.cb.onNotesOpenChange(true);
      });
      this.btnNotesClose.addEventListener("click", () => {
        this.notesOverlay.classList.add("hidden");
        this.cb.onNotesOpenChange(false);
      });
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Sound: OFF" : "Sound: ON";
    }
    setBestRecord(saved) {
      if (saved.bestScore > 0 || saved.bestQ > 0.2) {
        this.titleBestRecord.textContent = `Lab Record: ${Math.round(saved.bestScore)} MWh Clean Power \u2022 Peak Q ${saved.bestQ.toFixed(2)}`;
      } else {
        this.titleBestRecord.textContent = "";
      }
    }
    rebuildLabNotes(state) {
      this.notesList.innerHTML = "";
      for (const item of BASE_GLOSSARY) {
        const div = document.createElement("div");
        div.className = "note-entry";
        div.innerHTML = `<h4>${item.title}</h4><p>${item.body}</p>`;
        this.notesList.appendChild(div);
      }
      for (const id of state.seenConcepts) {
        const c = CONCEPTS[id];
        const div = document.createElement("div");
        div.className = "note-entry";
        div.innerHTML = `<h4>${c.title}</h4><p>${c.body} ${c.science}</p>`;
        this.notesList.appendChild(div);
      }
    }
    sync(state) {
      const isTitle = state.screen === "title";
      const isPlaying = state.screen === "playing";
      const isGameOver = state.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", !isPlaying);
      this.statusBanner.classList.toggle("hidden", !isPlaying);
      this.controlConsole.classList.toggle("hidden", !isPlaying);
      this.gameoverOverlay.classList.toggle("hidden", !isGameOver);
      if (isGameOver) {
        this.goReason.textContent = state.gameOverReason;
        this.goScore.textContent = `${Math.round(state.score)} MWh`;
        this.goPeakQ.textContent = state.peakQ.toFixed(2);
        this.goIgnTime.textContent = `${state.ignitionSeconds.toFixed(1)} s`;
        const toolCount = (state.unlocked.divertor ? 1 : 0) + (state.unlocked.dtMixer ? 1 : 0) + (state.unlocked.lawsonReadout ? 1 : 0);
        this.goTools.textContent = `${toolCount} / 3`;
        this.conceptOverlay.classList.add("hidden");
        return;
      }
      if (!isPlaying) return;
      this.hudTemp.textContent = `${Math.round(state.temperatureMC)} M\xB0C`;
      this.hudTemp.className = "stat-value " + (state.temperatureMC >= 120 && state.temperatureMC <= 180 ? "ignition" : state.temperatureMC > 185 ? "warn" : "");
      const stab = Math.round(state.stability);
      this.hudStab.textContent = `${stab}%`;
      this.hudStab.className = "stat-value " + (stab >= 70 ? "good" : stab >= 42 ? "warn" : "danger");
      this.hudQ.textContent = state.qFactor.toFixed(2);
      this.hudQ.className = "stat-value " + (state.qFactor >= 1 ? "ignition" : "");
      const wall = Math.round(state.wallIntegrity);
      this.hudWall.textContent = `${wall}%`;
      this.hudWall.className = "stat-value " + (wall >= 65 ? "good" : wall >= 35 ? "warn" : "danger");
      this.hudEnergy.textContent = `${Math.round(state.energyReserves)} MJ`;
      this.hudScore.textContent = `${Math.round(state.score)} MWh`;
      if (state.quenchTimer > 0) {
        this.statusBanner.textContent = `Magnetic Quench Active \u2014 Safe Plasma Dump (${state.quenchTimer.toFixed(1)}s)`;
        this.statusBanner.className = "alert";
      } else if (state.boronizationTimer > 0) {
        this.statusBanner.textContent = `Boronization Active \u2014 Coating Tungsten Walls & Scrubbing Debris (${state.boronizationTimer.toFixed(1)}s)`;
        this.statusBanner.className = "ignition";
      } else if (state.wallTouching) {
        this.statusBanner.textContent = `WARNING: Plasma Grazing ${state.touchSide === "outer" ? "Outer" : "Inner"} Tungsten Wall! Center Coils or Quench!`;
        this.statusBanner.className = "alert";
      } else if (state.instabilityWave > 0.45) {
        this.statusBanner.textContent = "Instability Rising \u2014 Align Toroidal & Poloidal Coils to Green Targets!";
        this.statusBanner.className = "alert";
      } else if (state.qFactor >= 1) {
        this.statusBanner.textContent = `IGNITION SUSTAINED (Q = ${state.qFactor.toFixed(2)}) \u2014 Clean Fusion Power Flowing!`;
        this.statusBanner.className = "ignition";
      } else {
        this.statusBanner.textContent = "Plasma Confined \u2014 Raise Heaters Toward 150M \xB0C to Reach Q > 1";
        this.statusBanner.className = "";
      }
      const torVal = Math.round(state.controls.toroidalField);
      const polVal = Math.round(state.controls.poloidalField);
      const heatVal = Math.round(state.controls.neutralBeam);
      const dtVal = Math.round(state.controls.dtRatio);
      if (document.activeElement !== this.sliderToroidal) {
        this.sliderToroidal.value = String(torVal);
      }
      if (document.activeElement !== this.sliderPoloidal) {
        this.sliderPoloidal.value = String(polVal);
      }
      if (document.activeElement !== this.sliderHeater) {
        this.sliderHeater.value = String(heatVal);
      }
      if (document.activeElement !== this.sliderDt) {
        this.sliderDt.value = String(dtVal);
      }
      this.valToroidal.textContent = `${torVal}%`;
      this.valPoloidal.textContent = `${polVal}%`;
      this.valHeater.textContent = `${heatVal}%`;
      this.valDt.textContent = `${100 - dtVal}D / ${dtVal}T`;
      const torPct = (state.idealToroidal - 10) / 90 * 100;
      const polPct = (state.idealPoloidal - 10) / 90 * 100;
      this.targetToroidal.style.left = `${Math.max(5, Math.min(95, torPct))}%`;
      this.targetPoloidal.style.left = `${Math.max(5, Math.min(95, polPct))}%`;
      this.groupDt.classList.toggle("hidden", !state.unlocked.dtMixer);
      this.slidersGrid.classList.toggle("has-dt", state.unlocked.dtMixer);
      this.btnDivertor.classList.toggle("hidden", !state.unlocked.divertor);
      if (state.unlocked.divertor) {
        this.subDivertor.textContent = `Ash: ${Math.round(state.heliumAsh)}%`;
        this.btnDivertor.disabled = state.heliumAsh < 5;
      }
      this.lawsonBar.classList.toggle("hidden", !state.unlocked.lawsonReadout);
      if (state.unlocked.lawsonReadout) {
        const pct = Math.min(100, state.lawsonProduct / 3 * 100);
        this.lawsonFill.style.width = `${pct}%`;
        this.lawsonVal.textContent = `${state.lawsonProduct.toFixed(2)} / 3.00`;
      }
      if (state.boronizationTimer > 0) {
        this.btnBoron.disabled = true;
        this.subBoron.textContent = `Coating ${state.boronizationTimer.toFixed(1)}s`;
      } else {
        this.btnBoron.disabled = state.energyReserves < 35;
        this.subBoron.textContent = state.energyReserves >= 35 ? "35 MJ \u2022 Repair" : `Need 35 MJ`;
      }
      this.btnQuench.disabled = state.quenchTimer > 0;
      this.subQuench.textContent = state.quenchTimer > 0 ? `Reset ${state.quenchTimer.toFixed(1)}s` : "Safe Dump";
      this.tutorialCard.classList.toggle("hidden", !state.tutorialActive);
      if (state.tutorialActive) {
        const step = TUTORIAL_STEPS[Math.min(state.tutorialStep, TUTORIAL_STEPS.length - 1)];
        this.tutStepBadge.textContent = `Guide ${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
        this.tutTitle.textContent = step.title;
        this.tutBody.textContent = step.body;
        this.tutHint.textContent = step.hint;
        this.btnTutNext.textContent = state.tutorialStep >= TUTORIAL_STEPS.length - 1 ? "Finish Guide" : "Next";
        this.setHighlight(step.highlightElementId ?? null);
      } else {
        this.setHighlight(null);
      }
      if (state.pendingConcept) {
        if (this.lastShownConcept !== state.pendingConcept) {
          const entry = CONCEPTS[state.pendingConcept];
          this.conceptKicker.textContent = entry.kicker;
          this.conceptTitle.textContent = entry.title;
          this.conceptBody.textContent = entry.body;
          this.conceptScience.textContent = entry.science;
          this.lastShownConcept = state.pendingConcept;
          this.rebuildLabNotes(state);
        }
        this.conceptOverlay.classList.remove("hidden");
      } else {
        this.lastShownConcept = null;
        this.conceptOverlay.classList.add("hidden");
      }
    }
    setHighlight(elementId) {
      if (this.lastHighlightId === elementId) return;
      if (this.lastHighlightId) {
        document.getElementById(this.lastHighlightId)?.classList.remove("highlight");
      }
      this.lastHighlightId = elementId;
      if (elementId) {
        document.getElementById(elementId)?.classList.add("highlight");
      }
    }
  };

  // src/renderer.ts
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  var TokamakRenderer = class {
    canvas;
    ctx;
    chamberImg;
    chamberLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D rendering context");
      }
      this.ctx = ctx;
      this.chamberImg = new Image();
      this.chamberImg.onload = () => {
        this.chamberLoaded = true;
      };
      this.chamberImg.src = "assets/backgrounds/tokamak_chamber.png";
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    render(state, particles, bursts) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#050814";
      ctx.fillRect(0, 0, w, h);
      const isLandscapePhone = h < 500 && w > h;
      const topReserve = isLandscapePhone ? 58 : w < 860 ? 124 : 108;
      const bottomReserve = isLandscapePhone ? 96 : w < 860 ? 206 : 138;
      const availH = Math.max(160, h - topReserve - bottomReserve);
      const availW = w - 24;
      const minDim = Math.min(availW, availH);
      const cx = w * 0.5;
      const cy = topReserve + availH * 0.5;
      const outerWallR = minDim * 0.455;
      const innerWallR = minDim * 0.215;
      const midR = (outerWallR + innerWallR) * 0.5;
      const halfChannel = (outerWallR - innerWallR) * 0.5;
      if (this.chamberLoaded) {
        const imgSize = outerWallR * 4.55;
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.drawImage(this.chamberImg, cx - imgSize * 0.5, cy - imgSize * 0.5, imgSize, imgSize);
        ctx.restore();
        const vig = ctx.createRadialGradient(cx, cy, outerWallR * 0.9, cx, cy, Math.max(w, h) * 0.72);
        vig.addColorStop(0, "rgba(5, 8, 20, 0)");
        vig.addColorStop(1, "rgba(5, 8, 20, 0.88)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerWallR, 0, Math.PI * 2);
      ctx.arc(cx, cy, innerWallR, 0, Math.PI * 2, true);
      ctx.closePath();
      const channelGrad = ctx.createRadialGradient(cx, cy, innerWallR, cx, cy, outerWallR);
      channelGrad.addColorStop(0, "#090d1e");
      channelGrad.addColorStop(0.5, "#040612");
      channelGrad.addColorStop(1, "#090d1e");
      ctx.fillStyle = channelGrad;
      ctx.fill();
      ctx.restore();
      this.drawNeutralBeams(ctx, cx, cy, outerWallR, midR, state);
      this.drawPlasmaTorus(ctx, cx, cy, midR, halfChannel, state);
      this.drawMagneticFieldLines(ctx, cx, cy, midR, halfChannel, state);
      this.drawParticlesAndBursts(ctx, cx, cy, midR, halfChannel, particles, bursts);
      this.drawTungstenWalls(ctx, cx, cy, innerWallR, outerWallR, state);
      if (state.quenchFlash > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const qg = ctx.createRadialGradient(cx, cy, innerWallR * 0.5, cx, cy, outerWallR * 1.25);
        qg.addColorStop(0, `rgba(120, 240, 255, ${state.quenchFlash * 0.65})`);
        qg.addColorStop(0.6, `rgba(56, 232, 255, ${state.quenchFlash * 0.35})`);
        qg.addColorStop(1, "rgba(56, 232, 255, 0)");
        ctx.fillStyle = qg;
        ctx.beginPath();
        ctx.arc(cx, cy, outerWallR * 1.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (state.divertorPulse > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = `rgba(255, 212, 82, ${state.divertorPulse * 0.75})`;
        ctx.lineWidth = 4 + state.divertorPulse * 8;
        ctx.beginPath();
        ctx.arc(cx, cy, midR + (1 - state.divertorPulse) * halfChannel * 0.9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      this.drawCenterSolenoidReadout(ctx, cx, cy, innerWallR, state);
    }
    drawNeutralBeams(ctx, cx, cy, outerWallR, midR, state) {
      const power = state.controls.neutralBeam / 100;
      if (power <= 0.04 || state.quenchTimer > 0) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ports = [-Math.PI * 0.25, Math.PI * 0.75];
      for (const ang of ports) {
        const startX = cx + Math.cos(ang) * (outerWallR * 1.24);
        const startY = cy + Math.sin(ang) * (outerWallR * 1.24);
        const endAng = ang + 0.42;
        const endX = cx + Math.cos(endAng) * midR;
        const endY = cy + Math.sin(endAng) * midR;
        const grad = ctx.createLinearGradient(startX, startY, endX, endY);
        grad.addColorStop(0, `rgba(255, 130, 45, ${0.15 + power * 0.45})`);
        grad.addColorStop(0.6, `rgba(255, 210, 120, ${0.25 + power * 0.6})`);
        grad.addColorStop(1, "rgba(56, 232, 255, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3 + power * 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawPlasmaTorus(ctx, cx, cy, midR, halfChannel, state) {
      const tempNorm = clamp((state.temperatureMC - 15) / 155, 0.12, 1.1);
      const danger = clamp(
        (state.instabilityWave - 0.22) * 1.35 + (state.wallTouching ? 0.42 : 0),
        0,
        1
      );
      const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * (4.5 + danger * 11));
      const outerRCol = Math.round(lerp(255, 255, danger));
      const outerGCol = Math.round(lerp(42, 92 + pulse * 30, danger));
      const outerBCol = Math.round(lerp(200, 24, danger));
      const coreRCol = Math.round(lerp(64, 255, danger));
      const coreGCol = Math.round(lerp(240, 145 + pulse * 45, danger));
      const coreBCol = Math.round(lerp(255, 45, danger));
      const segments = 96;
      const baseR = midR + state.plasmaRadialOffset * halfChannel * 0.72;
      const waveAmp = state.instabilityWave * halfChannel * 0.46;
      const waveFreq = 3;
      const waveSpeed = 3.8 + tempNorm * 3.5;
      const buildRingPath = (radiusBias, phaseOffset, freqMult = 1) => {
        ctx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const theta = i / segments * Math.PI * 2;
          const kink = Math.sin(theta * waveFreq * freqMult - state.elapsed * waveSpeed + phaseOffset) * waveAmp + Math.cos(theta * 5 + state.elapsed * 2.4) * waveAmp * 0.25;
          const r = clamp(
            baseR + radiusBias + kink,
            midR - halfChannel * 0.94,
            midR + halfChannel * 0.94
          );
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      };
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      buildRingPath(0, 0);
      ctx.strokeStyle = `rgba(${outerRCol}, ${outerGCol}, ${outerBCol}, ${0.24 + tempNorm * 0.28})`;
      ctx.lineWidth = halfChannel * (1.05 + tempNorm * 0.35);
      ctx.stroke();
      buildRingPath(0, 0.2);
      ctx.strokeStyle = `rgba(${outerRCol}, ${Math.min(255, outerGCol + 40)}, ${outerBCol}, ${0.38 + tempNorm * 0.34})`;
      ctx.lineWidth = halfChannel * (0.58 + tempNorm * 0.2);
      ctx.stroke();
      buildRingPath(0, 0.45);
      ctx.strokeStyle = `rgba(${coreRCol}, ${coreGCol}, ${coreBCol}, ${0.52 + tempNorm * 0.38})`;
      ctx.lineWidth = halfChannel * (0.26 + tempNorm * 0.14);
      ctx.stroke();
      if (state.qFactor > 0.7 || tempNorm > 0.6) {
        const hotAlpha = clamp((state.qFactor - 0.5) * 0.55 + tempNorm * 0.25, 0.15, 0.85);
        buildRingPath(0, 0.6);
        ctx.strokeStyle = `rgba(255, 250, 255, ${hotAlpha * (0.8 + 0.2 * pulse)})`;
        ctx.lineWidth = Math.max(2.5, halfChannel * 0.1);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawMagneticFieldLines(ctx, cx, cy, midR, halfChannel, state) {
      const twistCount = 4 + Math.round(state.controls.poloidalField / 100 * 10);
      const baseR = midR + state.plasmaRadialOffset * halfChannel * 0.55;
      const helixAmp = halfChannel * (0.48 + state.controls.toroidalField / 100 * 0.22);
      const danger = clamp((state.instabilityWave - 0.28) * 1.4, 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const strands = 3;
      const steps = 140;
      for (let sIdx = 0; sIdx < strands; sIdx++) {
        const strandPhase = sIdx / strands * Math.PI * 2;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const theta = i / steps * Math.PI * 2;
          const helix = Math.sin(theta * twistCount - state.elapsed * 2.6 + strandPhase) * helixAmp;
          const r = clamp(baseR + helix, midR - halfChannel * 0.92, midR + halfChannel * 0.92);
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        const col = sIdx % 2 === 0 ? danger > 0.5 ? `rgba(255, 165, 80, ${0.32 + state.controls.toroidalField / 100 * 0.22})` : `rgba(56, 232, 255, ${0.28 + state.controls.toroidalField / 100 * 0.24})` : `rgba(255, 92, 218, ${0.24 + state.controls.poloidalField / 100 * 0.22})`;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawParticlesAndBursts(ctx, cx, cy, midR, halfChannel, particles, bursts) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const p of particles) {
        const r = midR + p.radialOffset * halfChannel;
        const x = cx + Math.cos(p.angle) * r;
        const y = cy + Math.sin(p.angle) * r;
        const alpha = p.kind === "deuterium" || p.kind === "tritium" ? 0.85 : clamp(1 - p.life / p.maxLife, 0, 1);
        if (p.kind === "deuterium") {
          ctx.fillStyle = `rgba(68, 240, 255, ${alpha})`;
        } else if (p.kind === "tritium") {
          ctx.fillStyle = `rgba(255, 78, 212, ${alpha})`;
        } else if (p.kind === "helium") {
          ctx.fillStyle = `rgba(255, 224, 110, ${alpha})`;
        } else if (p.kind === "debris") {
          ctx.fillStyle = `rgba(255, 88, 38, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(46, 255, 181, ${alpha * 0.85})`;
        }
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const b of bursts) {
        const t = b.age / b.maxAge;
        const r = midR + b.radialOffset * halfChannel;
        const x = cx + Math.cos(b.angle) * r;
        const y = cy + Math.sin(b.angle) * r;
        const rad = b.radius * (0.4 + t * 1.3);
        const alpha = (1 - t) * 0.9;
        ctx.strokeStyle = `rgba(255, 245, 195, ${alpha})`;
        ctx.lineWidth = 2.2 * (1 - t) + 0.6;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(x, y, rad * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawTungstenWalls(ctx, cx, cy, innerWallR, outerWallR, state) {
      const damageRatio = 1 - state.wallIntegrity / 100;
      const boronActive = state.boronizationTimer > 0;
      const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 12);
      const drawWallRing = (radius, isTouched) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        if (boronActive) {
          ctx.strokeStyle = `rgba(46, 255, 181, ${0.72 + 0.25 * pulse})`;
          ctx.lineWidth = 7;
          ctx.shadowColor = "#2effb5";
          ctx.shadowBlur = 16;
        } else if (isTouched) {
          ctx.strokeStyle = `rgba(255, 78, 38, ${0.85 + 0.15 * pulse})`;
          ctx.lineWidth = 7.5;
          ctx.shadowColor = "#ff4422";
          ctx.shadowBlur = 20;
        } else {
          const rCol = Math.round(lerp(130, 225, damageRatio));
          const gCol = Math.round(lerp(150, 110, damageRatio));
          const bCol = Math.round(lerp(178, 95, damageRatio));
          ctx.strokeStyle = `rgb(${rCol}, ${gCol}, ${bCol})`;
          ctx.lineWidth = 5.5;
          ctx.shadowColor = "rgba(56, 232, 255, 0.25)";
          ctx.shadowBlur = 6;
        }
        ctx.stroke();
        ctx.restore();
      };
      drawWallRing(innerWallR, state.wallTouching && state.touchSide === "inner");
      drawWallRing(outerWallR, state.wallTouching && state.touchSide === "outer");
    }
    drawCenterSolenoidReadout(ctx, cx, cy, innerWallR, state) {
      if (innerWallR < 34) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, innerWallR - 4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(6, 10, 24, 0.9)";
      ctx.fill();
      ctx.strokeStyle = state.qFactor >= 1 ? "rgba(46, 255, 181, 0.7)" : state.wallTouching ? "rgba(255, 78, 38, 0.8)" : "rgba(56, 232, 255, 0.42)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const labelSize = Math.max(10, Math.min(13, innerWallR * 0.18));
      const mainSize = Math.max(15, Math.min(28, innerWallR * 0.37));
      const subSize = Math.max(10, Math.min(14, innerWallR * 0.19));
      ctx.font = `700 ${labelSize}px ChakraPetch, sans-serif`;
      ctx.fillStyle = state.qFactor >= 1 ? "#2effb5" : "#9bb4d4";
      ctx.fillText(state.qFactor >= 1 ? "IGNITION" : "GAIN Q", cx, cy - innerWallR * 0.36);
      ctx.font = `700 ${mainSize}px SpaceMono, monospace`;
      ctx.fillStyle = state.qFactor >= 1 ? "#ff3ec8" : state.wallTouching ? "#ff6b2b" : "#38e8ff";
      ctx.fillText(state.qFactor.toFixed(2), cx, cy + 1);
      ctx.font = `700 ${subSize}px SpaceMono, monospace`;
      ctx.fillStyle = "#eef7ff";
      ctx.fillText(`${Math.round(state.temperatureMC)}M\xB0C`, cx, cy + innerWallR * 0.37);
      ctx.restore();
    }
  };

  // src/simulation.ts
  var MAX_PARTICLES = 140;
  var MAX_BURSTS = 24;
  function clamp2(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  var TokamakSimulation = class {
    state;
    particles = [];
    bursts = [];
    callbacks;
    ignitionHoldTimer = 0;
    wallStrikeSfxCooldown = 0;
    fusionSpawnAccum = 0;
    rngState = 133742;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.state = this.createInitialState("title");
      this.seedParticles();
    }
    nextRand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    createInitialState(screen) {
      return {
        screen,
        paused: false,
        elapsed: 0,
        score: 0,
        lives: 3,
        temperatureMC: 48,
        stability: 92,
        qFactor: 0.08,
        peakQ: 0.08,
        ignitionSeconds: 0,
        energyReserves: 80,
        wallIntegrity: 100,
        tungstenDebris: 0,
        heliumAsh: 0,
        lawsonProduct: 0.35,
        idealToroidal: 52,
        idealPoloidal: 50,
        plasmaRadialOffset: 0,
        instabilityWave: 0.06,
        wallTouching: false,
        touchSide: "none",
        boronizationTimer: 0,
        quenchTimer: 0,
        quenchFlash: 0,
        divertorPulse: 0,
        controls: {
          toroidalField: 52,
          poloidalField: 50,
          neutralBeam: 30,
          dtRatio: 50
        },
        unlocked: {
          divertor: false,
          dtMixer: false,
          lawsonReadout: false
        },
        seenConcepts: [],
        pendingConcept: null,
        tutorialActive: true,
        tutorialStep: 0,
        gameOverReason: ""
      };
    }
    startNewRun(skipTutorial = false) {
      this.rngState = 133742;
      this.ignitionHoldTimer = 0;
      this.wallStrikeSfxCooldown = 0;
      this.fusionSpawnAccum = 0;
      this.state = this.createInitialState("playing");
      this.state.tutorialActive = !skipTutorial;
      this.state.tutorialStep = 0;
      this.bursts = [];
      this.seedParticles();
    }
    seedParticles() {
      this.particles = [];
      for (let i = 0; i < 84; i++) {
        const kind = i % 2 === 0 ? "deuterium" : "tritium";
        this.particles.push({
          kind,
          angle: this.nextRand() * Math.PI * 2,
          radialOffset: (this.nextRand() - 0.5) * 0.55,
          angularVel: 0.9 + this.nextRand() * 1.1,
          radialVel: 0,
          life: 10,
          maxLife: 10,
          size: 2.2 + this.nextRand() * 1.8
        });
      }
    }
    setControl(key, value) {
      if (key === "neutralBeam") {
        this.state.controls[key] = clamp2(value, 0, 100);
      } else if (key === "dtRatio") {
        this.state.controls[key] = clamp2(value, 15, 85);
      } else {
        this.state.controls[key] = clamp2(value, 10, 100);
      }
    }
    triggerBoronization() {
      const s = this.state;
      if (s.screen !== "playing" || s.boronizationTimer > 0 || s.energyReserves < 35) {
        return false;
      }
      s.energyReserves = Math.max(0, s.energyReserves - 35);
      s.boronizationTimer = 5;
      this.callbacks.onBoronize?.();
      return true;
    }
    triggerQuench() {
      const s = this.state;
      if (s.screen !== "playing" || s.quenchTimer > 0) {
        return false;
      }
      s.quenchTimer = 3.5;
      s.quenchFlash = 1;
      s.temperatureMC = Math.min(s.temperatureMC, 22);
      s.instabilityWave = 0.04;
      s.plasmaRadialOffset = 0;
      s.wallTouching = false;
      s.touchSide = "none";
      s.controls.neutralBeam = Math.min(s.controls.neutralBeam, 20);
      s.tungstenDebris = Math.max(0, s.tungstenDebris - 15);
      this.callbacks.onQuench?.();
      return true;
    }
    triggerDivertor() {
      const s = this.state;
      if (s.screen !== "playing" || !s.unlocked.divertor || s.heliumAsh < 5) {
        return false;
      }
      s.heliumAsh = Math.max(0, s.heliumAsh - 45);
      s.divertorPulse = 1;
      this.particles = this.particles.filter(
        (p) => p.kind !== "helium" || this.nextRand() > 0.65
      );
      this.callbacks.onDivertor?.();
      return true;
    }
    triggerConcept(id) {
      const s = this.state;
      if (s.tutorialActive || s.seenConcepts.includes(id) || s.pendingConcept !== null) {
        return;
      }
      s.seenConcepts.push(id);
      s.pendingConcept = id;
      s.paused = true;
      this.callbacks.onConceptTrigger?.(id);
    }
    dismissConcept() {
      if (this.state.pendingConcept !== null) {
        this.state.pendingConcept = null;
        this.state.paused = false;
      }
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.05);
      const s = this.state;
      if (s.screen === "title") {
        s.elapsed += clampedDt;
        s.temperatureMC = 115 + Math.sin(s.elapsed * 0.7) * 14;
        s.instabilityWave = 0.07 + Math.sin(s.elapsed * 1.1) * 0.03;
        s.plasmaRadialOffset = Math.sin(s.elapsed * 0.5) * 0.08;
        this.stepParticles(clampedDt, 0.55);
        return;
      }
      if (s.screen !== "playing" || s.paused) {
        return;
      }
      s.elapsed += clampedDt;
      if (this.wallStrikeSfxCooldown > 0) {
        this.wallStrikeSfxCooldown -= clampedDt;
      }
      if (s.quenchFlash > 0) {
        s.quenchFlash = Math.max(0, s.quenchFlash - clampedDt * 1.4);
      }
      if (s.divertorPulse > 0) {
        s.divertorPulse = Math.max(0, s.divertorPulse - clampedDt * 1.3);
      }
      if (s.boronizationTimer > 0) {
        s.boronizationTimer = Math.max(0, s.boronizationTimer - clampedDt);
        s.wallIntegrity = Math.min(100, s.wallIntegrity + 5.6 * clampedDt);
        s.tungstenDebris = Math.max(0, s.tungstenDebris - 14 * clampedDt);
        if (this.particles.length < MAX_PARTICLES && this.nextRand() < 0.7) {
          this.particles.push({
            kind: "boron",
            angle: this.nextRand() * Math.PI * 2,
            radialOffset: this.nextRand() > 0.5 ? 0.92 : -0.92,
            angularVel: 1.8 + this.nextRand() * 1.2,
            radialVel: (this.nextRand() - 0.5) * 0.25,
            life: 0,
            maxLife: 1.2 + this.nextRand() * 0.8,
            size: 3.2
          });
        }
      }
      if (s.quenchTimer > 0) {
        s.quenchTimer = Math.max(0, s.quenchTimer - clampedDt);
        s.temperatureMC += (20 - s.temperatureMC) * Math.min(1, clampedDt * 3);
        s.qFactor = Math.max(0, s.qFactor * (1 - clampedDt * 4));
        s.instabilityWave = Math.max(0.03, s.instabilityWave * (1 - clampedDt * 3));
        s.plasmaRadialOffset *= 1 - clampedDt * 3;
        this.stepParticles(clampedDt, 0.02);
        return;
      }
      const driftScale = s.tutorialActive ? 0.35 : 1;
      const tempPressure = clamp2((s.temperatureMC - 20) / 160, 0, 1.15);
      const toroidalDrift = (Math.sin(s.elapsed * 0.29) * 5.5 + Math.cos(s.elapsed * 0.67) * 3) * driftScale;
      s.idealToroidal = clamp2(32 + tempPressure * 52 + toroidalDrift, 22, 90);
      const poloidalDrift = (Math.sin(s.elapsed * 0.23 + 1.1) * 16 + Math.cos(s.elapsed * 0.53) * 8) * driftScale;
      s.idealPoloidal = clamp2(52 + poloidalDrift, 20, 86);
      const torErr = s.idealToroidal - s.controls.toroidalField;
      const polErr = Math.abs(s.idealPoloidal - s.controls.poloidalField);
      const targetOffset = clamp2(torErr / 34, -1.08, 1.08);
      s.plasmaRadialOffset += (targetOffset - s.plasmaRadialOffset) * Math.min(1, clampedDt * 2.8);
      const heatStress = Math.max(0, (s.temperatureMC - 135) / 85) * 0.22;
      const debrisStress = s.tungstenDebris / 100 * 0.24;
      const targetWave = clamp2(
        0.04 + polErr / 42 * 0.72 + Math.abs(s.plasmaRadialOffset) * 0.25 + heatStress + debrisStress,
        0.03,
        1
      );
      s.instabilityWave += (targetWave - s.instabilityWave) * Math.min(1, clampedDt * 3);
      const rawStability = 100 - Math.abs(torErr) * 1.15 - polErr * 1.15 - s.tungstenDebris * 0.32 - (s.wallTouching ? 16 : 0);
      s.stability += (clamp2(rawStability, 0, 100) - s.stability) * Math.min(1, clampedDt * 4);
      const outerReach = s.plasmaRadialOffset + s.instabilityWave * 0.48;
      const innerReach = -s.plasmaRadialOffset + s.instabilityWave * 0.48;
      const contactThreshold = 0.78;
      if (outerReach > contactThreshold) {
        s.wallTouching = true;
        s.touchSide = "outer";
      } else if (innerReach > contactThreshold) {
        s.wallTouching = true;
        s.touchSide = "inner";
      } else {
        s.wallTouching = false;
        s.touchSide = "none";
      }
      if (s.wallTouching) {
        const penetration = Math.max(outerReach, innerReach) - contactThreshold;
        const tempFactor = clamp2(s.temperatureMC / 100, 0.35, 2);
        const dmgRate = (s.tutorialActive ? 2 : 8.5) * (0.45 + penetration * 2.2) * tempFactor;
        s.wallIntegrity = Math.max(0, s.wallIntegrity - dmgRate * clampedDt);
        s.tungstenDebris = Math.min(100, s.tungstenDebris + (14 + penetration * 24) * clampedDt);
        if (this.particles.length < MAX_PARTICLES && this.nextRand() < 0.8) {
          this.particles.push({
            kind: "debris",
            angle: this.nextRand() * Math.PI * 2,
            radialOffset: s.touchSide === "outer" ? 0.92 : -0.92,
            angularVel: (this.nextRand() - 0.5) * 1.5,
            radialVel: (s.touchSide === "outer" ? -1 : 1) * (0.35 + this.nextRand() * 0.5),
            life: 0,
            maxLife: 1 + this.nextRand() * 0.7,
            size: 3 + this.nextRand() * 1.8
          });
        }
        if (this.wallStrikeSfxCooldown <= 0) {
          this.wallStrikeSfxCooldown = 0.45;
          this.callbacks.onWallStrike?.();
        }
      } else {
        s.tungstenDebris = Math.max(0, s.tungstenDebris - 2.4 * clampedDt);
      }
      if (s.unlocked.dtMixer && s.qFactor > 0.4) {
        const driftDir = Math.sin(s.elapsed * 0.19) >= 0 ? 1 : -1;
        s.controls.dtRatio = clamp2(s.controls.dtRatio + driftDir * 1.45 * clampedDt, 15, 85);
      }
      const tDiff = (s.temperatureMC - 152) / 56;
      const tempCurve = s.temperatureMC < 35 ? 0 : clamp2(Math.exp(-0.5 * tDiff * tDiff) * clamp2((s.temperatureMC - 35) / 55, 0, 1), 0, 1);
      const fT = s.controls.dtRatio / 100;
      const fD = 1 - fT;
      const dtMixFactor = clamp2(4 * fD * fT, 0.25, 1);
      const confinementFactor = Math.pow(clamp2(s.stability / 100, 0.05, 1), 1.25);
      const purityFactor = clamp2(1 - s.tungstenDebris * 65e-4 - s.heliumAsh * 55e-4, 0.15, 1);
      const fusionPowerMW = tempCurve * dtMixFactor * confinementFactor * purityFactor * 195;
      const beamPowerMW = s.controls.neutralBeam * 1.15;
      const alphaSelfHeatMW = fusionPowerMW * 0.24;
      const coolingLoss = (s.temperatureMC - 18) * (0.22 + (1 - s.stability / 100) * 0.45 + s.tungstenDebris * 75e-4);
      const heatingGain = beamPowerMW * 0.52 + alphaSelfHeatMW * 0.42;
      s.temperatureMC = clamp2(s.temperatureMC + (heatingGain - coolingLoss) * clampedDt * 0.55, 15, 220);
      const denomMW = Math.max(18, beamPowerMW);
      const rawQ = fusionPowerMW / denomMW;
      s.qFactor += (rawQ - s.qFactor) * Math.min(1, clampedDt * 3.5);
      if (s.qFactor > s.peakQ) {
        s.peakQ = s.qFactor;
      }
      const tauE = 0.4 + confinementFactor * purityFactor * 2.2;
      const tempKeV = s.temperatureMC / 11.6;
      const density = 0.8 + s.controls.toroidalField / 100 * 0.65;
      const rawLawson = density * tempKeV * tauE / 10.5;
      s.lawsonProduct += (rawLawson - s.lawsonProduct) * Math.min(1, clampedDt * 3);
      if (s.qFactor >= 1) {
        s.ignitionSeconds += clampedDt;
        this.ignitionHoldTimer += clampedDt;
        const netMW = Math.max(8, fusionPowerMW - beamPowerMW * 0.5);
        s.energyReserves = Math.min(200, s.energyReserves + netMW * 0.085 * clampedDt);
        s.score += netMW * 0.18 * clampedDt;
      } else if (fusionPowerMW > 10) {
        this.ignitionHoldTimer = Math.max(0, this.ignitionHoldTimer - clampedDt * 0.5);
        s.energyReserves = Math.min(200, s.energyReserves + fusionPowerMW * 0.025 * clampedDt);
        s.score += fusionPowerMW * 0.05 * clampedDt;
      }
      if (s.unlocked.divertor && fusionPowerMW > 20) {
        s.heliumAsh = Math.min(100, s.heliumAsh + fusionPowerMW / 195 * 4.2 * clampedDt);
      }
      s.lives = s.wallIntegrity > 66 ? 3 : s.wallIntegrity > 33 ? 2 : s.wallIntegrity > 0 ? 1 : 0;
      if (!s.tutorialActive) {
        if (s.instabilityWave > 0.42 && !s.seenConcepts.includes("first_instability")) {
          this.triggerConcept("first_instability");
        } else if (s.wallTouching && !s.seenConcepts.includes("wall_contact")) {
          this.triggerConcept("wall_contact");
        } else if (s.wallIntegrity < 82 && s.energyReserves >= 35 && !s.seenConcepts.includes("boronization_ready")) {
          this.triggerConcept("boronization_ready");
        } else if (this.ignitionHoldTimer >= 0.8 && !s.unlocked.divertor) {
          s.unlocked.divertor = true;
          this.triggerConcept("ignition_q1");
        } else if (s.score >= 120 && !s.unlocked.dtMixer) {
          s.unlocked.dtMixer = true;
          this.triggerConcept("unlock_dt_ratio");
        } else if (s.score >= 320 && !s.unlocked.lawsonReadout) {
          s.unlocked.lawsonReadout = true;
          this.triggerConcept("unlock_lawson");
        }
      }
      if (s.wallIntegrity <= 0) {
        s.wallIntegrity = 0;
        s.screen = "gameover";
        s.gameOverReason = "Uncontrolled plasma contact eroded the tungsten armor to 0%. An automatic Emergency Magnetic Quench shut down the reactor to protect the facility.";
        this.callbacks.onQuench?.();
        this.callbacks.onGameOver?.();
        return;
      }
      const fusionIntensity = clamp2(fusionPowerMW / 140, 0, 1.3);
      this.stepParticles(clampedDt, fusionIntensity);
    }
    stepParticles(dt, fusionIntensity) {
      const s = this.state;
      const speedMult = 0.65 + s.temperatureMC / 150 * 1.45;
      this.fusionSpawnAccum += fusionIntensity * dt * 7.5;
      while (this.fusionSpawnAccum >= 1) {
        this.fusionSpawnAccum -= 1;
        const angle = this.nextRand() * Math.PI * 2;
        const radial = s.plasmaRadialOffset * 0.6 + (this.nextRand() - 0.5) * 0.35;
        if (this.bursts.length < MAX_BURSTS) {
          this.bursts.push({
            angle,
            radialOffset: clamp2(radial, -0.85, 0.85),
            age: 0,
            maxAge: 0.45 + this.nextRand() * 0.25,
            radius: 8 + fusionIntensity * 12
          });
        }
        if (this.particles.length < MAX_PARTICLES && this.nextRand() < 0.65) {
          this.particles.push({
            kind: "helium",
            angle,
            radialOffset: clamp2(radial, -0.85, 0.85),
            angularVel: 0.45 + this.nextRand() * 0.5,
            radialVel: (this.nextRand() > 0.5 ? 1 : -1) * 0.12,
            life: 0,
            maxLife: 2.6 + this.nextRand() * 1.4,
            size: 3.1 + this.nextRand() * 1.4
          });
        }
        if (s.screen === "playing") {
          this.callbacks.onFusionBurst?.(fusionIntensity);
        }
      }
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        this.bursts[i].age += dt;
        if (this.bursts[i].age >= this.bursts[i].maxAge) {
          this.bursts.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        if (p.kind === "deuterium" || p.kind === "tritium") {
          p.angle = (p.angle + p.angularVel * speedMult * dt) % (Math.PI * 2);
          const wave = Math.sin(p.angle * 3 - s.elapsed * 5) * s.instabilityWave * 0.32;
          const targetR = clamp2(s.plasmaRadialOffset * 0.65 + wave, -0.88, 0.88);
          p.radialOffset += (targetR - p.radialOffset) * dt * 1.6 + (this.nextRand() - 0.5) * 0.04;
          p.radialOffset = clamp2(p.radialOffset, -0.92, 0.92);
        } else {
          p.life += dt;
          p.angle = (p.angle + p.angularVel * dt) % (Math.PI * 2);
          p.radialOffset = clamp2(p.radialOffset + p.radialVel * dt, -0.96, 0.96);
          if (p.life >= p.maxLife) {
            this.particles.splice(i, 1);
          }
        }
      }
    }
  };

  // src/main.ts
  var STORAGE_KEY = "tokamak_records_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestQ: 0,
    bestIgnitionSeconds: 0,
    unlockedConcepts: []
  };
  async function hydrateSave() {
    const raw = await loadState(STORAGE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, unlockedConcepts: [] };
    }
    return {
      schemaVersion: 1,
      bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore) : 0,
      bestQ: Number.isFinite(raw.bestQ) ? Math.max(0, raw.bestQ) : 0,
      bestIgnitionSeconds: Number.isFinite(raw.bestIgnitionSeconds) ? Math.max(0, raw.bestIgnitionSeconds) : 0,
      unlockedConcepts: Array.isArray(raw.unlockedConcepts) ? raw.unlockedConcepts : []
    };
  }
  var TokamakApp = class {
    sim;
    renderer;
    audio;
    hud;
    saved = { ...DEFAULT_SAVE, unlockedConcepts: [] };
    keys = /* @__PURE__ */ new Set();
    notesOpen = false;
    rafId = 0;
    lastTime = 0;
    gamepadBtnLatch = /* @__PURE__ */ new Set();
    constructor() {
      const canvas = document.getElementById("game-canvas");
      if (!canvas) throw new Error("Missing #game-canvas");
      this.audio = new TokamakAudio();
      this.renderer = new TokamakRenderer(canvas);
      this.sim = new TokamakSimulation({
        onConceptTrigger: () => {
          this.audio.playMilestone();
          this.persistRecords();
        },
        onFusionBurst: (intensity) => {
          this.audio.playFusionChime(intensity);
        },
        onWallStrike: () => {
          this.audio.playWallStrike();
        },
        onBoronize: () => {
          this.audio.playBoronization();
        },
        onQuench: () => {
          this.audio.playQuench();
        },
        onDivertor: () => {
          this.audio.playDivertor();
        },
        onGameOver: () => {
          this.persistRecords();
        }
      });
      this.hud = new TokamakHud({
        onStart: (skipTutorial) => this.startGame(skipTutorial),
        onRestart: () => this.startGame(true),
        onControlChange: (key, value) => {
          this.audio.unlockAndStartBgm();
          this.sim.setControl(key, value);
        },
        onBoronize: () => {
          this.audio.unlockAndStartBgm();
          this.sim.triggerBoronization();
        },
        onQuench: () => {
          this.audio.unlockAndStartBgm();
          this.sim.triggerQuench();
        },
        onDivertor: () => {
          this.audio.unlockAndStartBgm();
          this.sim.triggerDivertor();
        },
        onTutorialNext: () => {
          this.audio.unlockAndStartBgm();
          this.audio.playUiClick();
          if (this.sim.state.tutorialStep >= TUTORIAL_STEPS.length - 1) {
            this.sim.state.tutorialActive = false;
          } else {
            this.sim.state.tutorialStep += 1;
          }
        },
        onTutorialSkip: () => {
          this.audio.unlockAndStartBgm();
          this.audio.playUiClick();
          this.sim.state.tutorialActive = false;
        },
        onConceptClose: () => {
          this.audio.playUiClick();
          this.sim.dismissConcept();
        },
        onToggleMute: () => {
          const muted = this.audio.toggleMute();
          return muted;
        },
        onNotesOpenChange: (open) => {
          this.audio.playUiClick();
          this.notesOpen = open;
          if (open) {
            this.hud.rebuildLabNotes(this.sim.state);
            this.sim.state.paused = true;
          } else if (!this.sim.state.pendingConcept) {
            this.sim.state.paused = false;
          }
        }
      });
      this.hud.setMuteLabel(this.audio.isMuted());
      this.hud.rebuildLabNotes(this.sim.state);
      this.bindGlobalInputs();
      this.exposeWindowHandle();
      void this.initPersistence();
      void document.fonts?.ready?.then(() => {
        this.renderer.render(this.sim.state, this.sim.particles, this.sim.bursts);
      });
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async initPersistence() {
      this.saved = await hydrateSave();
      this.hud.setBestRecord(this.saved);
      registerAutoSave(
        () => {
          this.updateSavedFromState();
          return { [STORAGE_KEY]: this.saved };
        },
        { intervalMs: 12e3 }
      );
    }
    updateSavedFromState() {
      const s = this.sim.state;
      this.saved.bestScore = Math.max(this.saved.bestScore, Math.round(s.score));
      this.saved.bestQ = Math.max(this.saved.bestQ, Number(s.peakQ.toFixed(2)));
      this.saved.bestIgnitionSeconds = Math.max(
        this.saved.bestIgnitionSeconds,
        Number(s.ignitionSeconds.toFixed(1))
      );
      const merged = /* @__PURE__ */ new Set([...this.saved.unlockedConcepts, ...s.seenConcepts]);
      this.saved.unlockedConcepts = Array.from(merged);
    }
    persistRecords() {
      this.updateSavedFromState();
      this.hud.setBestRecord(this.saved);
      void saveState(STORAGE_KEY, this.saved);
    }
    startGame(skipTutorial = false) {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.notesOpen = false;
      this.sim.startNewRun(skipTutorial);
      this.hud.rebuildLabNotes(this.sim.state);
      this.hud.sync(this.sim.state);
    }
    bindGlobalInputs() {
      window.addEventListener("resize", () => this.renderer.resize());
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        this.keys.add(code);
        if (this.sim.state.screen === "title" && (code === "Enter" || code === "Space")) {
          e.preventDefault();
          this.startGame(false);
          return;
        }
        if (this.sim.state.pendingConcept && (code === "Enter" || code === "Space" || code === "Escape")) {
          e.preventDefault();
          this.audio.playUiClick();
          this.sim.dismissConcept();
          return;
        }
        if (this.sim.state.screen === "gameover" && (code === "Enter" || code === "Space")) {
          e.preventDefault();
          this.startGame(true);
          return;
        }
        if (this.sim.state.screen === "playing" && !this.sim.state.paused) {
          if (code === "KeyB") {
            this.audio.unlockAndStartBgm();
            this.sim.triggerBoronization();
          } else if (code === "KeyX") {
            this.audio.unlockAndStartBgm();
            this.sim.triggerQuench();
          } else if (code === "KeyR") {
            this.audio.unlockAndStartBgm();
            this.sim.triggerDivertor();
          }
        }
      });
      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });
      window.addEventListener(
        "pointerdown",
        () => {
          this.audio.unlockAndStartBgm();
        },
        { passive: true }
      );
    }
    applyContinuousInputs(dt) {
      if (this.sim.state.screen !== "playing" || this.sim.state.paused) return;
      const rate = 38 * dt;
      const c = this.sim.state.controls;
      if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) {
        this.sim.setControl("toroidalField", c.toroidalField - rate);
      }
      if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) {
        this.sim.setControl("toroidalField", c.toroidalField + rate);
      }
      if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) {
        this.sim.setControl("poloidalField", c.poloidalField - rate);
      }
      if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) {
        this.sim.setControl("poloidalField", c.poloidalField + rate);
      }
      if (this.keys.has("KeyQ")) {
        this.sim.setControl("neutralBeam", c.neutralBeam - rate);
      }
      if (this.keys.has("KeyE")) {
        this.sim.setControl("neutralBeam", c.neutralBeam + rate);
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        const deadzone = 0.2;
        const ax0 = Math.abs(pad.axes[0] ?? 0) > deadzone ? pad.axes[0] : 0;
        const ax1 = Math.abs(pad.axes[1] ?? 0) > deadzone ? pad.axes[1] : 0;
        const ax3 = Math.abs(pad.axes[3] ?? 0) > deadzone ? pad.axes[3] : 0;
        if (ax0 !== 0) this.sim.setControl("toroidalField", c.toroidalField + ax0 * rate);
        if (ax1 !== 0) this.sim.setControl("poloidalField", c.poloidalField - ax1 * rate);
        if (ax3 !== 0) this.sim.setControl("neutralBeam", c.neutralBeam - ax3 * rate);
        const handleBtn = (idx, fn) => {
          const pressed = Boolean(pad.buttons[idx]?.pressed);
          if (pressed && !this.gamepadBtnLatch.has(idx)) {
            this.gamepadBtnLatch.add(idx);
            fn();
          } else if (!pressed) {
            this.gamepadBtnLatch.delete(idx);
          }
        };
        handleBtn(0, () => this.sim.triggerBoronization());
        handleBtn(1, () => this.sim.triggerQuench());
        handleBtn(3, () => this.sim.triggerDivertor());
      }
    }
    loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1e3));
      this.lastTime = now;
      this.applyContinuousInputs(dt);
      this.sim.step(dt);
      const s = this.sim.state;
      this.audio.updateMagnetHum(
        s.screen === "playing" && !s.paused && s.quenchTimer <= 0,
        s.controls.toroidalField,
        s.instabilityWave,
        s.wallTouching
      );
      this.renderer.render(s, this.sim.particles, this.sim.bursts);
      this.hud.sync(s);
      this.rafId = requestAnimationFrame(this.loop);
    };
    exposeWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          const s = self.sim.state;
          return {
            screen: s.screen,
            score: Math.round(s.score),
            lives: s.lives,
            player: {
              temperatureMC: Number(s.temperatureMC.toFixed(1)),
              stability: Math.round(s.stability),
              qFactor: Number(s.qFactor.toFixed(2)),
              wallIntegrity: Math.round(s.wallIntegrity),
              energyReserves: Math.round(s.energyReserves)
            },
            tutorialActive: s.tutorialActive,
            paused: s.paused
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.sim.step(stepDt);
          }
          self.renderer.render(self.sim.state, self.sim.particles, self.sim.bursts);
          self.hud.sync(self.sim.state);
        },
        pause() {
          self.sim.state.paused = true;
        },
        resume() {
          if (!self.notesOpen && !self.sim.state.pendingConcept) {
            self.sim.state.paused = false;
          }
        },
        start(skipTutorial = false) {
          self.startGame(skipTutorial);
        },
        setControl(key, value) {
          self.sim.setControl(key, value);
          self.hud.sync(self.sim.state);
        },
        triggerBoronization() {
          return self.sim.triggerBoronization();
        },
        triggerQuench() {
          return self.sim.triggerQuench();
        },
        triggerDivertor() {
          return self.sim.triggerDivertor();
        },
        dismissModal() {
          self.sim.dismissConcept();
          self.sim.state.tutorialActive = false;
          self.hud.sync(self.sim.state);
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new TokamakApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9odWQudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBUb2thbWFrQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBodW1Pc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdEZ1c2lvbkNoaW1lTXMgPSAwO1xuICBwcml2YXRlIGxhc3RXYXJuaW5nTXMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndG9rYW1ha19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDYwLFxuICAgIH0pO1xuICAgIHZvaWQgdGhpcy5wcmVsb2FkKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV90b2thbWFrLm1wMycsXG4gICAgfSk7XG4gICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5lbnN1cmVIdW1Ob2RlKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICBpZiAodGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZUh1bU5vZGUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4QnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEJ1cyB8fCB0aGlzLmh1bU9zYykgcmV0dXJuO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDY4O1xuXG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDE4MDtcblxuICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHNmeEJ1cyk7XG4gICAgb3NjLnN0YXJ0KCk7XG5cbiAgICB0aGlzLmh1bU9zYyA9IG9zYztcbiAgICB0aGlzLmh1bUdhaW4gPSBnYWluO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU1hZ25ldEh1bShcbiAgICBhY3RpdmU6IGJvb2xlYW4sXG4gICAgdG9yb2lkYWxGaWVsZDogbnVtYmVyLFxuICAgIGluc3RhYmlsaXR5V2F2ZTogbnVtYmVyLFxuICAgIHdhbGxUb3VjaGluZzogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBpZiAoIWN0eCB8fCAhdGhpcy5odW1Pc2MgfHwgIXRoaXMuaHVtR2FpbikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGlmICghYWN0aXZlIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHtcbiAgICAgIHRoaXMuaHVtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLCBub3csIDAuMDgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGJhc2VGcmVxID0gNTQgKyAodG9yb2lkYWxGaWVsZCAvIDEwMCkgKiA1OCArIGluc3RhYmlsaXR5V2F2ZSAqIDI4O1xuICAgIGNvbnN0IHRhcmdldFZvbCA9IDAuMDQ1ICsgaW5zdGFiaWxpdHlXYXZlICogMC4wNDU7XG4gICAgdGhpcy5odW1Pc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShiYXNlRnJlcSwgbm93LCAwLjA4KTtcbiAgICB0aGlzLmh1bUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0Vm9sLCBub3csIDAuMDgpO1xuXG4gICAgLy8gUGVyaW9kaWMgaW5zdGFiaWxpdHkgd2FybmluZyBwdWxzZVxuICAgIGlmICgoaW5zdGFiaWxpdHlXYXZlID4gMC41NiB8fCB3YWxsVG91Y2hpbmcpICYmIHBlcmZvcm1hbmNlLm5vdygpIC0gdGhpcy5sYXN0V2FybmluZ01zID4gNzgwKSB7XG4gICAgICB0aGlzLmxhc3RXYXJuaW5nTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIHRoaXMucGxheVdhcm5pbmdQdWxzZSh3YWxsVG91Y2hpbmcpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg5MjAsIG5vdyArIDAuMDU1KTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNjUpO1xuICAgIG9zYy5jb25uZWN0KGcpO1xuICAgIGcuY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDcpO1xuICB9XG5cbiAgcHVibGljIHBsYXlGdXNpb25DaGltZShpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0RnVzaW9uQ2hpbWVNcyA8IDI0MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdEZ1c2lvbkNoaW1lTXMgPSBub3dNcztcblxuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNSwgMTE3NC42Nl07XG4gICAgY29uc3QgZnJlcSA9IG5vdGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIG5vdGVzLmxlbmd0aCldO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZyZXEgKiAxLjEyLCBub3cgKyAwLjE4KTtcblxuICAgIGNvbnN0IHZvbCA9IE1hdGgubWluKDAuMTQsIDAuMDQgKyBpbnRlbnNpdHkgKiAwLjA3KTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZy5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHZvbCwgbm93ICsgMC4wMTUpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI0KTtcblxuICAgIG9zYy5jb25uZWN0KGcpO1xuICAgIGcuY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXJuaW5nUHVsc2UodXJnZW50OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHVyZ2VudCA/ICdzYXd0b290aCcgOiAnc3F1YXJlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHVyZ2VudCA/IDQ0MCA6IDMzMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHVyZ2VudCA/IDI5MCA6IDI1MCwgbm93ICsgMC4xNik7XG5cbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUodXJnZW50ID8gMC4xMiA6IDAuMDcsIG5vdyk7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTgpO1xuXG4gICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xOSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVdhbGxTdHJpa2UoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gU2hvcnQgZmlsdGVyZWQgbm9pc2UgYnVyc3QgZm9yIHR1bmdzdGVuIHNpenpsZVxuICAgIGNvbnN0IGJ1ZlNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4xNik7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZlNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogKDEgLSBpIC8gYnVmU2l6ZSk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWZmZXI7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMTQwMDtcblxuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE2KTtcblxuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KGJ1cyk7XG4gICAgc3JjLnN0YXJ0KG5vdyk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJvcm9uaXphdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBSaXNpbmcgYWlyeSBzcHJheSArIGNsZWFuIGNoaW1lXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoODgwLCBub3cgKyAwLjQ1KTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC41NSk7XG4gICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC41Nik7XG4gIH1cblxuICBwdWJsaWMgcGxheVF1ZW5jaCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMzYsIG5vdyArIDAuNzIpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI4LCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjc4KTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlEaXZlcnRvcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDc2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjIwLCBub3cgKyAwLjM1KTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yLCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjM4KTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjQpO1xuICB9XG5cbiAgcHVibGljIHBsYXlNaWxlc3RvbmUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGNob3JkID0gWzQ0MCwgNTU0LjM3LCA2NTkuMjUsIDg4MF07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCB0MCA9IG5vdyArIGlkeCAqIDAuMDY7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQwKTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdDApO1xuICAgICAgZy5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQwICsgMC4wMik7XG4gICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdDAgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGcpO1xuICAgICAgZy5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQodDApO1xuICAgICAgb3NjLnN0b3AodDAgKyAwLjQ4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmh1bU9zYz8uc3RvcCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0RW50cnksIENvbmNlcHRJZCwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICB0aXRsZTogJzEuIEJvdHRsZSBhIDE1MC1NaWxsaW9uLURlZ3JlZSBTdGFyIScsXG4gICAgYm9keTogJ0luc2lkZSB0aGlzIGRvbnV0LXNoYXBlZCBUb2thbWFrLCBnbG93aW5nIGN5YW4gRGV1dGVyaXVtIGFuZCBtYWdlbnRhIFRyaXRpdW0gcGxhc21hIHN3aXJscyBmYXN0ZXIgdGhhbiBhIHJvY2tldC4gWW91ciBnb2FsOiBwdXNoIEZ1c2lvbiBHYWluIHBhc3QgUSA+IDEgKElnbml0aW9uKSB3aXRob3V0IGxldHRpbmcgcGxhc21hIHRvdWNoIHRoZSBtZXRhbCB0dW5nc3RlbiB3YWxscyEnLFxuICAgIGhpbnQ6ICdXYXRjaCB0aGUgZ2xvd2luZyByaW5nIGluIHRoZSBjZW50ZXIgXHUyMDE0IG1hZ2VudGEgJiBjeWFuIG1lYW5zIHN0YWJsZSEnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICcyLiBUdW5lIHRoZSBTdXBlcmNvbmR1Y3RpbmcgTWFnbmV0IENvaWxzJyxcbiAgICBib2R5OiAnTm8gc29saWQgamFyIGNhbiBob2xkIDE1MCBtaWxsaW9uIFx1MDBCMEMsIHNvIHdlIHVzZSBtYWduZXRpYyBmaWVsZHMhIFNsaWRlIHRoZSBUb3JvaWRhbCBDb2lscyB0byBob2xkIHRoZSByaW5nIGNlbnRlcmVkLCBhbmQgUG9sb2lkYWwgQ29pbHMgdG8gdHdpc3QgdGhlIGZpZWxkIGxpbmVzIGludG8gYSBzdGFiaWxpemluZyBoZWxpeC4nLFxuICAgIGhpbnQ6ICdUaXA6IEtlZXAgZWFjaCBzbGlkZXIgdGh1bWIgaW5zaWRlIGl0cyBnbG93aW5nIGdyZWVuIHRhcmdldCBiYW5kLicsXG4gICAgaGlnaGxpZ2h0RWxlbWVudElkOiAnZ3JvdXAtdG9yb2lkYWwnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICczLiBGaXJlIHRoZSBOZXV0cmFsLUJlYW0gSGVhdGVycycsXG4gICAgYm9keTogJ1NsaWRlIHRoZSBOZXV0cmFsLUJlYW0gSGVhdGVyIHVwIHRvIHNob290IGZhc3QgYXRvbXMgaW50byB0aGUgcGxhc21hLiBBcm91bmQgMTIwXHUyMDEzMTcwIE1pbGxpb24gXHUwMEIwQywgRGV1dGVyaXVtIGFuZCBUcml0aXVtIG51Y2xlaSBzbWFzaCB0b2dldGhlciB0byBtYWtlIGNsZWFuIGVuZXJneSBhbmQgZ29sZGVuIEhlbGl1bSBhc2ghJyxcbiAgICBoaW50OiAnVHJ5IG51ZGdpbmcgdGhlIE5ldXRyYWwtQmVhbSBIZWF0ZXIgYWJvdmUgNjAlIGFuZCBtYXRjaCB0aGUgbWFnbmV0IHRhcmdldHMuJyxcbiAgICBoaWdobGlnaHRFbGVtZW50SWQ6ICdncm91cC1oZWF0ZXInLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICc0LiBCb3Jvbml6ZSBXYWxscyAmIEVtZXJnZW5jeSBRdWVuY2gnLFxuICAgIGJvZHk6ICdJZiB0aGUgcGxhc21hIHR1cm5zIGJyaWdodCBvcmFuZ2UgYW5kIHdvYmJsZXMsIGl0IGNhbiBzY29yY2ggdGhlIHR1bmdzdGVuIHdhbGwuIENsaWNrIEJvcm9uaXplIFdhbGxzIHRvIHNwZW5kIDM1IE1KIG9mIGVuZXJneSByZXBhaXJpbmcgdGhlIGFybW9yLCBvciBoaXQgTWFnbmV0aWMgUXVlbmNoIGZvciBhbiBlbWVyZ2VuY3kgc2FmZSBzaHV0ZG93biEnLFxuICAgIGhpbnQ6ICdZb3UgYXJlIHJlYWR5LCBDaGllZiBQaHlzaWNpc3QhIENsaWNrIEZpbmlzaCBHdWlkZSB0byBzdGFydCBsaXZlIG9wZXJhdGlvbi4nLFxuICAgIGhpZ2hsaWdodEVsZW1lbnRJZDogJ2J0bi1ib3JvbicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRFbnRyeT4gPSB7XG4gIGZpcnN0X2luc3RhYmlsaXR5OiB7XG4gICAgaWQ6ICdmaXJzdF9pbnN0YWJpbGl0eScsXG4gICAga2lja2VyOiAnUGxhc21hIFBoeXNpY3MgQWxlcnQnLFxuICAgIHRpdGxlOiAnUGxhc21hIFR1cmJ1bGVuY2UgKE1IRCBLaW5rIFdhdmUpJyxcbiAgICBib2R5OiAnTm90aWNlIHRoZSBwbGFzbWEgcHVsc2luZyBicmlnaHQgb3JhbmdlIGFuZCB3b2JibGluZyBsaWtlIGEganVtcHJvcGUhIFdoZW4gc3VwZXItaG90IHBsYXNtYSBnZXRzIG91dCBvZiBtYWduZXRpYyBiYWxhbmNlLCBlbGVjdHJpYyBjdXJyZW50cyBpbnNpZGUgaXQgY3JlYXRlIHJpcHBsZXMgY2FsbGVkIGluc3RhYmlsaXRpZXMuJyxcbiAgICBzY2llbmNlOlxuICAgICAgJ1JlYWwtV29ybGQgU2NpZW5jZTogRnVzaW9uIHBoeXNpY2lzdHMgdXNlIGZhc3QgZmVlZGJhY2sgY29tcHV0ZXJzIHRvIGFkanVzdCBQb2xvaWRhbCBhbmQgVG9yb2lkYWwgbWFnbmV0IGNvaWxzIHRob3VzYW5kcyBvZiB0aW1lcyBwZXIgc2Vjb25kIHRvIGtlZXAgdGhlIHBsYXNtYSBjZW50ZXJlZCBpbnNpZGUgdGhlIGdyZWVuIHRhcmdldCBiYW5kLicsXG4gIH0sXG4gIHdhbGxfY29udGFjdDoge1xuICAgIGlkOiAnd2FsbF9jb250YWN0JyxcbiAgICBraWNrZXI6ICdSZWFjdG9yIFNhZmV0eSBFdmVudCcsXG4gICAgdGl0bGU6ICdUdW5nc3RlbiBXYWxsIFN0cmlrZSAmIERlYnJpcycsXG4gICAgYm9keTogJ1RoZSBwbGFzbWEgZ3JhemVkIHRoZSB0dW5nc3RlbiB3YWxsISBFdmVuIHRob3VnaCB0dW5nc3RlbiBpcyB0aGUgaGlnaGVzdC1tZWx0aW5nLXBvaW50IG1ldGFsIG9uIEVhcnRoICgzLDQyMiBcdTAwQjBDKSwgMTUwLW1pbGxpb24tZGVncmVlIHBsYXNtYSBrbm9ja3MgdGlueSB0dW5nc3RlbiBhdG9tcyBsb29zZSBpbnRvIHRoZSByaW5nLicsXG4gICAgc2NpZW5jZTpcbiAgICAgICdSZWFsLVdvcmxkIFNjaWVuY2U6IEhlYXZ5IHR1bmdzdGVuIGRlYnJpcyBhY3RzIGxpa2UgY29sZCBzb290IGluc2lkZSBhIGZpcmUgXHUyMDE0IGl0IHJhZGlhdGVzIGhlYXQgYXdheSwgY29vbHMgdGhlIHBsYXNtYSwgYW5kIGxvd2VycyB5b3VyIFEtZmFjdG9yLiBDZW50ZXIgdGhlIG1hZ25ldHMgb3IgdXNlIEJvcm9uaXphdGlvbiB0byBzY3J1YiBpdCBjbGVhbiEnLFxuICB9LFxuICBib3Jvbml6YXRpb25fcmVhZHk6IHtcbiAgICBpZDogJ2Jvcm9uaXphdGlvbl9yZWFkeScsXG4gICAga2lja2VyOiAnTWFpbnRlbmFuY2UgU3lzdGVtIEFjdGl2ZScsXG4gICAgdGl0bGU6ICdBdXRvbWF0ZWQgQm9yb25pemF0aW9uIENvYXRpbmcnLFxuICAgIGJvZHk6ICdZb3VyIHR1bmdzdGVuIHdhbGwgdG9vayBzb21lIHdlYXIhIFlvdSBoYXZlIGVub3VnaCBFbmVyZ3kgUmVzZXJ2ZXMgKDM1IE1KKSB0byBhY3RpdmF0ZSBCb3Jvbml6ZSBXYWxscyBcdTIwMTQgYSBwcm90ZWN0aXZlIGVtZXJhbGQtdGVhbCBtaXN0IHRoYXQgcmVjb2F0cyB0aGUgYXJtb3IgYW5kIGNsZWFucyBvdXQgdHVuZ3N0ZW4gaW1wdXJpdGllcy4nLFxuICAgIHNjaWVuY2U6XG4gICAgICAnUmVhbC1Xb3JsZCBTY2llbmNlOiBUb2thbWFrcyBhcm91bmQgdGhlIHdvcmxkIHJlYWxseSBjb2F0IHRoZWlyIGlubmVyIHdhbGxzIHdpdGggYSBtaWNyb3Njb3BpYyBsYXllciBvZiBib3JvbiBhdG9tcyEgSXQgdHJhcHMgc3RyYXkgb3h5Z2VuIGFuZCBtZXRhbCBkdXN0IHNvIHRoZSBwbGFzbWEgc3RheXMgdWx0cmEtcHVyZS4nLFxuICB9LFxuICBpZ25pdGlvbl9xMToge1xuICAgIGlkOiAnaWduaXRpb25fcTEnLFxuICAgIGtpY2tlcjogJ0hpc3RvcmljIEJyZWFrdGhyb3VnaCBcdTIwMjIgTmV3IFRvb2wgVW5sb2NrZWQhJyxcbiAgICB0aXRsZTogJ1EgPiAxIElnbml0aW9uICYgVGhlIERpdmVydG9yIEV4aGF1c3QnLFxuICAgIGJvZHk6ICdDb25ncmF0dWxhdGlvbnMhIFlvdSBhY2hpZXZlZCBRID4gMSBcdTIwMTQgeW91ciByZWFjdG9yIGlzIG5vdyBwcm9kdWNpbmcgTU9SRSBmdXNpb24gZW5lcmd5IHRoYW4gdGhlIGhlYXRlciBwb3dlciB5b3UgcHV0IGluISBCZWNhdXNlIGZ1c2lvbiBjcmVhdGVzIEhlbGl1bSBhc2gsIHlvdSBqdXN0IHVubG9ja2VkIHRoZSBEaXZlcnRvciBQdXJnZSBidXR0b24uJyxcbiAgICBzY2llbmNlOlxuICAgICAgJ1JlYWwtV29ybGQgU2NpZW5jZTogUSA9IEZ1c2lvbiBQb3dlciBPdXQgXHUwMEY3IEhlYXRpbmcgUG93ZXIgSW4uIEp1c3QgbGlrZSBhIGZpcmVwbGFjZSBmaWxscyB3aXRoIHdvb2QgYXNoLCBhIGZ1c2lvbiBzdGFyIGZpbGxzIHdpdGggaGFybWxlc3MgSGVsaXVtIGFzaC4gQ2xpY2sgRGl2ZXJ0b3IgUHVyZ2Ugd2hlbmV2ZXIgYXNoIGNsaW1icyB0byBrZWVwIHRoZSBmaXJlIGJ1cm5pbmchJyxcbiAgfSxcbiAgdW5sb2NrX2R0X3JhdGlvOiB7XG4gICAgaWQ6ICd1bmxvY2tfZHRfcmF0aW8nLFxuICAgIGtpY2tlcjogJ1JlYWwtV29ybGQgVG9vbCBVbmxvY2tlZCEnLFxuICAgIHRpdGxlOiAnRFx1MjAxM1QgRnVlbCBSYXRpbyBNaXhlcicsXG4gICAgYm9keTogJ0FzIHlvdXIgcmVhY3RvciBnZW5lcmF0ZXMgc2VyaW91cyBjbGVhbiBwb3dlciwgZnVlbCBidXJucyB1bmV2ZW5seSEgWW91IHVubG9ja2VkIHRoZSBEXHUyMDEzVCBGdWVsIFJhdGlvIHNsaWRlci4gS2VlcCB0aGUgbWl4IG5lYXIgNTAlIERldXRlcml1bSBhbmQgNTAlIFRyaXRpdW0gZm9yIG1heGltdW0gZnVzaW9uIGNvbGxpc2lvbnMuJyxcbiAgICBzY2llbmNlOlxuICAgICAgJ1JlYWwtV29ybGQgU2NpZW5jZTogRGV1dGVyaXVtIGlzIGhlYXZ5IGh5ZHJvZ2VuIGZvdW5kIG5hdHVyYWxseSBpbiBvcmRpbmFyeSBzZWF3YXRlci4gVHJpdGl1bSBpcyBicmVkIGZyb20gbGl0aGl1bSBibGFua2V0cyBhcm91bmQgdGhlIFRva2FtYWsuIFRvZ2V0aGVyIHRoZXkgZnVzZSBtb3JlIGVhc2lseSB0aGFuIGFueSBvdGhlciBmdWVsIScsXG4gIH0sXG4gIHVubG9ja19sYXdzb246IHtcbiAgICBpZDogJ3VubG9ja19sYXdzb24nLFxuICAgIGtpY2tlcjogJ1JlYWwtV29ybGQgVG9vbCBVbmxvY2tlZCEnLFxuICAgIHRpdGxlOiAnTGF3c29uIENyaXRlcmlvbiAoVHJpcGxlIFByb2R1Y3QpJyxcbiAgICBib2R5OiAnWW91IHVubG9ja2VkIHRoZSBsaXZlIExhd3NvbiBUcmlwbGUgUHJvZHVjdCBtZXRlciEgRnVzaW9uIHNjaWVudGlzdHMgbXVsdGlwbHkgdGhyZWUgbnVtYmVycyBcdTIwMTQgRGVuc2l0eSAobikgXHUwMEQ3IFRlbXBlcmF0dXJlIChUKSBcdTAwRDcgQ29uZmluZW1lbnQgVGltZSAoXHUwM0M0KSBcdTIwMTQgdG8gbWVhc3VyZSBob3cgY2xvc2UgYSByZWFjdG9yIGlzIHRvIHNlbGYtc3VzdGFpbmluZyBidXJuLicsXG4gICAgc2NpZW5jZTpcbiAgICAgICdSZWFsLVdvcmxkIFNjaWVuY2U6IFJlYWNoaW5nIDMuMCBcdTAwRDcgMTBcdTAwQjJcdTAwQjkga2VWXHUwMEI3cy9tXHUwMEIzIG1lYW5zIHRoZSBwbGFzbWEgaGVhdHMgaXRzZWxmIHdpdGggaXRzIG93biBoZWxpdW0gbnVjbGVpIHNvIHN0cm9uZ2x5IHRoYXQgeW91IGNhbiB0dXJuIHRoZSBOZXV0cmFsLUJlYW0gSGVhdGVycyB3YXkgZG93biB3aGlsZSBRIHNvYXJzIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQkFTRV9HTE9TU0FSWTogQXJyYXk8eyB0aXRsZTogc3RyaW5nOyBib2R5OiBzdHJpbmcgfT4gPSBbXG4gIHtcbiAgICB0aXRsZTogJ1Rva2FtYWsgKE1hZ25ldGljIERvbnV0KScsXG4gICAgYm9keTogJ0EgZG9udXQtc2hhcGVkIGZ1c2lvbiBtYWNoaW5lIHRoYXQgdXNlcyBnaWFudCBzdXBlcmNvbmR1Y3RpbmcgbWFnbmV0cyB0byB0cmFwIDE1MC1taWxsaW9uLWRlZ3JlZSBwbGFzbWEgaW4gbWlkLWFpciBzbyBpdCBuZXZlciB0b3VjaGVzIHRoZSBzb2xpZCB3YWxscy4nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdEZXV0ZXJpdW0gJiBUcml0aXVtIChEXHUyMDEzVCknLFxuICAgIGJvZHk6ICdUd28gaGVhdnkgZm9ybXMgb2YgaHlkcm9nZW4uIFdoZW4gc21hc2hlZCB0b2dldGhlciBhdCBleHRyZW1lIGhlYXQsIHRoZXkgZnVzZSBpbnRvIGhhcm1sZXNzIEhlbGl1bSBhbmQgcmVsZWFzZSBhIGh1Z2UgYnVyc3Qgb2YgY2xlYW4gZW5lcmd5LicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1EtRmFjdG9yIChFbmVyZ3kgR2FpbiknLFxuICAgIGJvZHk6ICdGdXNpb24gUG93ZXIgT3V0cHV0IGRpdmlkZWQgYnkgSGVhdGVyIFBvd2VyIElucHV0LiBRID4gMSBtZWFucyBuZXQgZW5lcmd5IGdhaW4gXHUyMDE0IHlvdSBhcmUgZ2V0dGluZyBtb3JlIGVuZXJneSBvdXQgdGhhbiB5b3UgcHV0IGluIScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ0VtZXJnZW5jeSBNYWduZXRpYyBRdWVuY2gnLFxuICAgIGJvZHk6ICdBIGNvbnRyb2xsZWQgc2FmZXR5IHNodXRkb3duIHRoYXQgcmFwaWRseSBjb29scyBhbmQgZHVtcHMgdGhlIHBsYXNtYSBiZWZvcmUgaXQgY2FuIHNldmVyZWx5IGRhbWFnZSB0aGUgdHVuZ3N0ZW4gYXJtb3Igd2FsbHMuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgQkFTRV9HTE9TU0FSWSwgQ09OQ0VQVFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHsgQ29udHJvbHNTdGF0ZSwgU2F2ZWRQcm9ncmVzcywgVG9rYW1ha1N0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKHNraXBUdXRvcmlhbDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvbkNvbnRyb2xDaGFuZ2U6IChrZXk6IGtleW9mIENvbnRyb2xzU3RhdGUsIHZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQm9yb25pemU6ICgpID0+IHZvaWQ7XG4gIG9uUXVlbmNoOiAoKSA9PiB2b2lkO1xuICBvbkRpdmVydG9yOiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsTmV4dDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbFNraXA6ICgpID0+IHZvaWQ7XG4gIG9uQ29uY2VwdENsb3NlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uTm90ZXNPcGVuQ2hhbmdlOiAob3BlbjogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuZnVuY3Rpb24gZWw8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gIGNvbnN0IG5vZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghbm9kZSkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIERPTSBlbGVtZW50ICMke2lkfWApO1xuICByZXR1cm4gbm9kZSBhcyBUO1xufVxuXG5leHBvcnQgY2xhc3MgVG9rYW1ha0h1ZCB7XG4gIHByaXZhdGUgY2I6IEh1ZENhbGxiYWNrcztcblxuICBwcml2YXRlIHRvcEh1ZCA9IGVsPEhUTUxEaXZFbGVtZW50PigndG9wLWh1ZCcpO1xuICBwcml2YXRlIGh1ZFRlbXAgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtdGVtcCcpO1xuICBwcml2YXRlIGh1ZFN0YWIgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtc3RhYicpO1xuICBwcml2YXRlIGh1ZFEgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtcScpO1xuICBwcml2YXRlIGh1ZFdhbGwgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtd2FsbCcpO1xuICBwcml2YXRlIGh1ZEVuZXJneSA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC1lbmVyZ3knKTtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC1zY29yZScpO1xuICBwcml2YXRlIGJ0bk5vdGVzID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbm90ZXMnKTtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpO1xuXG4gIHByaXZhdGUgc3RhdHVzQmFubmVyID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdzdGF0dXMtYmFubmVyJyk7XG4gIHByaXZhdGUgY29udHJvbENvbnNvbGUgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2NvbnRyb2wtY29uc29sZScpO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxDYXJkID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd0dXRvcmlhbC1jYXJkJyk7XG4gIHByaXZhdGUgdHV0U3RlcEJhZGdlID0gZWw8SFRNTFNwYW5FbGVtZW50PigndHV0LXN0ZXAtYmFkZ2UnKTtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGVsPEhUTUxIZWFkaW5nRWxlbWVudD4oJ3R1dC10aXRsZScpO1xuICBwcml2YXRlIHR1dEJvZHkgPSBlbDxIVE1MUGFyYWdyYXBoRWxlbWVudD4oJ3R1dC1ib2R5Jyk7XG4gIHByaXZhdGUgdHV0SGludCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3R1dC1oaW50Jyk7XG4gIHByaXZhdGUgYnRuVHV0TmV4dCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXR1dC1uZXh0Jyk7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXR1dC1za2lwJyk7XG5cbiAgcHJpdmF0ZSBsYXdzb25CYXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2xhd3Nvbi1iYXInKTtcbiAgcHJpdmF0ZSBsYXdzb25GaWxsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdsYXdzb24tZmlsbCcpO1xuICBwcml2YXRlIGxhd3NvblZhbCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ2xhd3Nvbi12YWwnKTtcblxuICBwcml2YXRlIHNsaWRlcnNHcmlkID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdzbGlkZXJzLWdyaWQnKTtcbiAgcHJpdmF0ZSBncm91cFRvcm9pZGFsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdncm91cC10b3JvaWRhbCcpO1xuICBwcml2YXRlIGdyb3VwUG9sb2lkYWwgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2dyb3VwLXBvbG9pZGFsJyk7XG4gIHByaXZhdGUgZ3JvdXBIZWF0ZXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2dyb3VwLWhlYXRlcicpO1xuICBwcml2YXRlIGdyb3VwRHQgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2dyb3VwLWR0Jyk7XG5cbiAgcHJpdmF0ZSBzbGlkZXJUb3JvaWRhbCA9IGVsPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItdG9yb2lkYWwnKTtcbiAgcHJpdmF0ZSBzbGlkZXJQb2xvaWRhbCA9IGVsPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItcG9sb2lkYWwnKTtcbiAgcHJpdmF0ZSBzbGlkZXJIZWF0ZXIgPSBlbDxIVE1MSW5wdXRFbGVtZW50Pignc2xpZGVyLWhlYXRlcicpO1xuICBwcml2YXRlIHNsaWRlckR0ID0gZWw8SFRNTElucHV0RWxlbWVudD4oJ3NsaWRlci1kdCcpO1xuXG4gIHByaXZhdGUgdmFsVG9yb2lkYWwgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtdG9yb2lkYWwnKTtcbiAgcHJpdmF0ZSB2YWxQb2xvaWRhbCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1wb2xvaWRhbCcpO1xuICBwcml2YXRlIHZhbEhlYXRlciA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1oZWF0ZXInKTtcbiAgcHJpdmF0ZSB2YWxEdCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1kdCcpO1xuXG4gIHByaXZhdGUgdGFyZ2V0VG9yb2lkYWwgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3RhcmdldC10b3JvaWRhbCcpO1xuICBwcml2YXRlIHRhcmdldFBvbG9pZGFsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd0YXJnZXQtcG9sb2lkYWwnKTtcblxuICBwcml2YXRlIGJ0bkJvcm9uID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tYm9yb24nKTtcbiAgcHJpdmF0ZSBzdWJCb3JvbiA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi1ib3JvbicpO1xuICBwcml2YXRlIGJ0bkRpdmVydG9yID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZGl2ZXJ0b3InKTtcbiAgcHJpdmF0ZSBzdWJEaXZlcnRvciA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi1kaXZlcnRvcicpO1xuICBwcml2YXRlIGJ0blF1ZW5jaCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXF1ZW5jaCcpO1xuICBwcml2YXRlIHN1YlF1ZW5jaCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi1xdWVuY2gnKTtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGVsPEhUTUxEaXZFbGVtZW50PigndGl0bGUtb3ZlcmxheScpO1xuICBwcml2YXRlIHRpdGxlQmVzdFJlY29yZCA9IGVsPEhUTUxEaXZFbGVtZW50PigndGl0bGUtYmVzdC1yZWNvcmQnKTtcbiAgcHJpdmF0ZSBidG5TdGFydEdhbWUgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydC1nYW1lJyk7XG4gIHByaXZhdGUgYnRuU3RhcnRGcmVlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3RhcnQtZnJlZScpO1xuXG4gIHByaXZhdGUgY29uY2VwdE92ZXJsYXkgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2NvbmNlcHQtb3ZlcmxheScpO1xuICBwcml2YXRlIGNvbmNlcHRLaWNrZXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2NvbmNlcHQta2lja2VyJyk7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlID0gZWw8SFRNTEhlYWRpbmdFbGVtZW50PignY29uY2VwdC10aXRsZScpO1xuICBwcml2YXRlIGNvbmNlcHRCb2R5ID0gZWw8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdjb25jZXB0LWJvZHknKTtcbiAgcHJpdmF0ZSBjb25jZXB0U2NpZW5jZSA9IGVsPEhUTUxEaXZFbGVtZW50PignY29uY2VwdC1zY2llbmNlJyk7XG4gIHByaXZhdGUgYnRuQ29uY2VwdENsb3NlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY29uY2VwdC1jbG9zZScpO1xuXG4gIHByaXZhdGUgbm90ZXNPdmVybGF5ID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdub3Rlcy1vdmVybGF5Jyk7XG4gIHByaXZhdGUgbm90ZXNMaXN0ID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdub3Rlcy1saXN0Jyk7XG4gIHByaXZhdGUgYnRuTm90ZXNDbG9zZSA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW5vdGVzLWNsb3NlJyk7XG5cbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXkgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2dhbWVvdmVyLW92ZXJsYXknKTtcbiAgcHJpdmF0ZSBnb1JlYXNvbiA9IGVsPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignZ28tcmVhc29uJyk7XG4gIHByaXZhdGUgZ29TY29yZSA9IGVsPEhUTUxEaXZFbGVtZW50PignZ28tc2NvcmUnKTtcbiAgcHJpdmF0ZSBnb1BlYWtRID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdnby1wZWFrLXEnKTtcbiAgcHJpdmF0ZSBnb0lnblRpbWUgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2dvLWlnbi10aW1lJyk7XG4gIHByaXZhdGUgZ29Ub29scyA9IGVsPEhUTUxEaXZFbGVtZW50PignZ28tdG9vbHMnKTtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVzdGFydCcpO1xuXG4gIHByaXZhdGUgbGFzdEhpZ2hsaWdodElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0U2hvd25Db25jZXB0OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydEdhbWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnQoZmFsc2UpKTtcbiAgICB0aGlzLmJ0blN0YXJ0RnJlZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGFydCh0cnVlKSk7XG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJlc3RhcnQoKSk7XG5cbiAgICB0aGlzLnNsaWRlclRvcm9pZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkNvbnRyb2xDaGFuZ2UoJ3Rvcm9pZGFsRmllbGQnLCBOdW1iZXIodGhpcy5zbGlkZXJUb3JvaWRhbC52YWx1ZSkpO1xuICAgIH0pO1xuICAgIHRoaXMuc2xpZGVyUG9sb2lkYWwuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ29udHJvbENoYW5nZSgncG9sb2lkYWxGaWVsZCcsIE51bWJlcih0aGlzLnNsaWRlclBvbG9pZGFsLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJIZWF0ZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ29udHJvbENoYW5nZSgnbmV1dHJhbEJlYW0nLCBOdW1iZXIodGhpcy5zbGlkZXJIZWF0ZXIudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckR0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkNvbnRyb2xDaGFuZ2UoJ2R0UmF0aW8nLCBOdW1iZXIodGhpcy5zbGlkZXJEdC52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Cb3Jvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Cb3Jvbml6ZSgpKTtcbiAgICB0aGlzLmJ0blF1ZW5jaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25RdWVuY2goKSk7XG4gICAgdGhpcy5idG5EaXZlcnRvci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25EaXZlcnRvcigpKTtcblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25UdXRvcmlhbE5leHQoKSk7XG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblR1dG9yaWFsU2tpcCgpKTtcblxuICAgIHRoaXMuYnRuQ29uY2VwdENsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkNvbmNlcHRDbG9zZSgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZUxhYmVsKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTm90ZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm5vdGVzT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25Ob3Rlc09wZW5DaGFuZ2UodHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5Ob3Rlc0Nsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ub3Rlc092ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNiLm9uTm90ZXNPcGVuQ2hhbmdlKGZhbHNlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT0ZGJyA6ICdTb3VuZDogT04nO1xuICB9XG5cbiAgcHVibGljIHNldEJlc3RSZWNvcmQoc2F2ZWQ6IFNhdmVkUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgICBpZiAoc2F2ZWQuYmVzdFNjb3JlID4gMCB8fCBzYXZlZC5iZXN0USA+IDAuMikge1xuICAgICAgdGhpcy50aXRsZUJlc3RSZWNvcmQudGV4dENvbnRlbnQgPSBgTGFiIFJlY29yZDogJHtNYXRoLnJvdW5kKHNhdmVkLmJlc3RTY29yZSl9IE1XaCBDbGVhbiBQb3dlciBcdTIwMjIgUGVhayBRICR7c2F2ZWQuYmVzdFEudG9GaXhlZCgyKX1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFJlY29yZC50ZXh0Q29udGVudCA9ICcnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZWJ1aWxkTGFiTm90ZXMoc3RhdGU6IFRva2FtYWtTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMubm90ZXNMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBCQVNFX0dMT1NTQVJZKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAnbm90ZS1lbnRyeSc7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYDxoND4ke2l0ZW0udGl0bGV9PC9oND48cD4ke2l0ZW0uYm9keX08L3A+YDtcbiAgICAgIHRoaXMubm90ZXNMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICAgIGZvciAoY29uc3QgaWQgb2Ygc3RhdGUuc2VlbkNvbmNlcHRzKSB7XG4gICAgICBjb25zdCBjID0gQ09OQ0VQVFNbaWRdO1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ25vdGUtZW50cnknO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGA8aDQ+JHtjLnRpdGxlfTwvaDQ+PHA+JHtjLmJvZHl9ICR7Yy5zY2llbmNlfTwvcD5gO1xuICAgICAgdGhpcy5ub3Rlc0xpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luYyhzdGF0ZTogVG9rYW1ha1N0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgaXNUaXRsZSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBpc0dhbWVPdmVyID0gc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuY29udHJvbENvbnNvbGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzR2FtZU92ZXIpO1xuXG4gICAgaWYgKGlzR2FtZU92ZXIpIHtcbiAgICAgIHRoaXMuZ29SZWFzb24udGV4dENvbnRlbnQgPSBzdGF0ZS5nYW1lT3ZlclJlYXNvbjtcbiAgICAgIHRoaXMuZ29TY29yZS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUuc2NvcmUpfSBNV2hgO1xuICAgICAgdGhpcy5nb1BlYWtRLnRleHRDb250ZW50ID0gc3RhdGUucGVha1EudG9GaXhlZCgyKTtcbiAgICAgIHRoaXMuZ29JZ25UaW1lLnRleHRDb250ZW50ID0gYCR7c3RhdGUuaWduaXRpb25TZWNvbmRzLnRvRml4ZWQoMSl9IHNgO1xuICAgICAgY29uc3QgdG9vbENvdW50ID1cbiAgICAgICAgKHN0YXRlLnVubG9ja2VkLmRpdmVydG9yID8gMSA6IDApICtcbiAgICAgICAgKHN0YXRlLnVubG9ja2VkLmR0TWl4ZXIgPyAxIDogMCkgK1xuICAgICAgICAoc3RhdGUudW5sb2NrZWQubGF3c29uUmVhZG91dCA/IDEgOiAwKTtcbiAgICAgIHRoaXMuZ29Ub29scy50ZXh0Q29udGVudCA9IGAke3Rvb2xDb3VudH0gLyAzYDtcbiAgICAgIHRoaXMuY29uY2VwdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCFpc1BsYXlpbmcpIHJldHVybjtcblxuICAgIC8vIFRlbGVtZXRyeSB2YWx1ZXNcbiAgICB0aGlzLmh1ZFRlbXAudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRlLnRlbXBlcmF0dXJlTUMpfSBNXHUwMEIwQ2A7XG4gICAgdGhpcy5odWRUZW1wLmNsYXNzTmFtZSA9XG4gICAgICAnc3RhdC12YWx1ZSAnICtcbiAgICAgIChzdGF0ZS50ZW1wZXJhdHVyZU1DID49IDEyMCAmJiBzdGF0ZS50ZW1wZXJhdHVyZU1DIDw9IDE4MFxuICAgICAgICA/ICdpZ25pdGlvbidcbiAgICAgICAgOiBzdGF0ZS50ZW1wZXJhdHVyZU1DID4gMTg1XG4gICAgICAgICAgPyAnd2FybidcbiAgICAgICAgICA6ICcnKTtcblxuICAgIGNvbnN0IHN0YWIgPSBNYXRoLnJvdW5kKHN0YXRlLnN0YWJpbGl0eSk7XG4gICAgdGhpcy5odWRTdGFiLnRleHRDb250ZW50ID0gYCR7c3RhYn0lYDtcbiAgICB0aGlzLmh1ZFN0YWIuY2xhc3NOYW1lID1cbiAgICAgICdzdGF0LXZhbHVlICcgKyAoc3RhYiA+PSA3MCA/ICdnb29kJyA6IHN0YWIgPj0gNDIgPyAnd2FybicgOiAnZGFuZ2VyJyk7XG5cbiAgICB0aGlzLmh1ZFEudGV4dENvbnRlbnQgPSBzdGF0ZS5xRmFjdG9yLnRvRml4ZWQoMik7XG4gICAgdGhpcy5odWRRLmNsYXNzTmFtZSA9ICdzdGF0LXZhbHVlICcgKyAoc3RhdGUucUZhY3RvciA+PSAxLjAgPyAnaWduaXRpb24nIDogJycpO1xuXG4gICAgY29uc3Qgd2FsbCA9IE1hdGgucm91bmQoc3RhdGUud2FsbEludGVncml0eSk7XG4gICAgdGhpcy5odWRXYWxsLnRleHRDb250ZW50ID0gYCR7d2FsbH0lYDtcbiAgICB0aGlzLmh1ZFdhbGwuY2xhc3NOYW1lID1cbiAgICAgICdzdGF0LXZhbHVlICcgKyAod2FsbCA+PSA2NSA/ICdnb29kJyA6IHdhbGwgPj0gMzUgPyAnd2FybicgOiAnZGFuZ2VyJyk7XG5cbiAgICB0aGlzLmh1ZEVuZXJneS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUuZW5lcmd5UmVzZXJ2ZXMpfSBNSmA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUuc2NvcmUpfSBNV2hgO1xuXG4gICAgLy8gU3RhdHVzIGJhbm5lclxuICAgIGlmIChzdGF0ZS5xdWVuY2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLnRleHRDb250ZW50ID0gYE1hZ25ldGljIFF1ZW5jaCBBY3RpdmUgXHUyMDE0IFNhZmUgUGxhc21hIER1bXAgKCR7c3RhdGUucXVlbmNoVGltZXIudG9GaXhlZCgxKX1zKWA7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc05hbWUgPSAnYWxlcnQnO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuYm9yb25pemF0aW9uVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci50ZXh0Q29udGVudCA9IGBCb3Jvbml6YXRpb24gQWN0aXZlIFx1MjAxNCBDb2F0aW5nIFR1bmdzdGVuIFdhbGxzICYgU2NydWJiaW5nIERlYnJpcyAoJHtzdGF0ZS5ib3Jvbml6YXRpb25UaW1lci50b0ZpeGVkKDEpfXMpYDtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTmFtZSA9ICdpZ25pdGlvbic7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS53YWxsVG91Y2hpbmcpIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLnRleHRDb250ZW50ID0gYFdBUk5JTkc6IFBsYXNtYSBHcmF6aW5nICR7c3RhdGUudG91Y2hTaWRlID09PSAnb3V0ZXInID8gJ091dGVyJyA6ICdJbm5lcid9IFR1bmdzdGVuIFdhbGwhIENlbnRlciBDb2lscyBvciBRdWVuY2ghYDtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTmFtZSA9ICdhbGVydCc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5pbnN0YWJpbGl0eVdhdmUgPiAwLjQ1KSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci50ZXh0Q29udGVudCA9ICdJbnN0YWJpbGl0eSBSaXNpbmcgXHUyMDE0IEFsaWduIFRvcm9pZGFsICYgUG9sb2lkYWwgQ29pbHMgdG8gR3JlZW4gVGFyZ2V0cyEnO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NOYW1lID0gJ2FsZXJ0JztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnFGYWN0b3IgPj0gMS4wKSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci50ZXh0Q29udGVudCA9IGBJR05JVElPTiBTVVNUQUlORUQgKFEgPSAke3N0YXRlLnFGYWN0b3IudG9GaXhlZCgyKX0pIFx1MjAxNCBDbGVhbiBGdXNpb24gUG93ZXIgRmxvd2luZyFgO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NOYW1lID0gJ2lnbml0aW9uJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIudGV4dENvbnRlbnQgPSAnUGxhc21hIENvbmZpbmVkIFx1MjAxNCBSYWlzZSBIZWF0ZXJzIFRvd2FyZCAxNTBNIFx1MDBCMEMgdG8gUmVhY2ggUSA+IDEnO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NOYW1lID0gJyc7XG4gICAgfVxuXG4gICAgLy8gU2xpZGVycyAmIHRhcmdldCBtYXJrZXJzXG4gICAgY29uc3QgdG9yVmFsID0gTWF0aC5yb3VuZChzdGF0ZS5jb250cm9scy50b3JvaWRhbEZpZWxkKTtcbiAgICBjb25zdCBwb2xWYWwgPSBNYXRoLnJvdW5kKHN0YXRlLmNvbnRyb2xzLnBvbG9pZGFsRmllbGQpO1xuICAgIGNvbnN0IGhlYXRWYWwgPSBNYXRoLnJvdW5kKHN0YXRlLmNvbnRyb2xzLm5ldXRyYWxCZWFtKTtcbiAgICBjb25zdCBkdFZhbCA9IE1hdGgucm91bmQoc3RhdGUuY29udHJvbHMuZHRSYXRpbyk7XG5cbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJUb3JvaWRhbCkge1xuICAgICAgdGhpcy5zbGlkZXJUb3JvaWRhbC52YWx1ZSA9IFN0cmluZyh0b3JWYWwpO1xuICAgIH1cbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJQb2xvaWRhbCkge1xuICAgICAgdGhpcy5zbGlkZXJQb2xvaWRhbC52YWx1ZSA9IFN0cmluZyhwb2xWYWwpO1xuICAgIH1cbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJIZWF0ZXIpIHtcbiAgICAgIHRoaXMuc2xpZGVySGVhdGVyLnZhbHVlID0gU3RyaW5nKGhlYXRWYWwpO1xuICAgIH1cbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJEdCkge1xuICAgICAgdGhpcy5zbGlkZXJEdC52YWx1ZSA9IFN0cmluZyhkdFZhbCk7XG4gICAgfVxuXG4gICAgdGhpcy52YWxUb3JvaWRhbC50ZXh0Q29udGVudCA9IGAke3RvclZhbH0lYDtcbiAgICB0aGlzLnZhbFBvbG9pZGFsLnRleHRDb250ZW50ID0gYCR7cG9sVmFsfSVgO1xuICAgIHRoaXMudmFsSGVhdGVyLnRleHRDb250ZW50ID0gYCR7aGVhdFZhbH0lYDtcbiAgICB0aGlzLnZhbER0LnRleHRDb250ZW50ID0gYCR7MTAwIC0gZHRWYWx9RCAvICR7ZHRWYWx9VGA7XG5cbiAgICBjb25zdCB0b3JQY3QgPSAoKHN0YXRlLmlkZWFsVG9yb2lkYWwgLSAxMCkgLyA5MCkgKiAxMDA7XG4gICAgY29uc3QgcG9sUGN0ID0gKChzdGF0ZS5pZGVhbFBvbG9pZGFsIC0gMTApIC8gOTApICogMTAwO1xuICAgIHRoaXMudGFyZ2V0VG9yb2lkYWwuc3R5bGUubGVmdCA9IGAke01hdGgubWF4KDUsIE1hdGgubWluKDk1LCB0b3JQY3QpKX0lYDtcbiAgICB0aGlzLnRhcmdldFBvbG9pZGFsLnN0eWxlLmxlZnQgPSBgJHtNYXRoLm1heCg1LCBNYXRoLm1pbig5NSwgcG9sUGN0KSl9JWA7XG5cbiAgICAvLyBVbmxvY2tlZCB0b29scyB2aXNpYmlsaXR5XG4gICAgdGhpcy5ncm91cER0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdGF0ZS51bmxvY2tlZC5kdE1peGVyKTtcbiAgICB0aGlzLnNsaWRlcnNHcmlkLmNsYXNzTGlzdC50b2dnbGUoJ2hhcy1kdCcsIHN0YXRlLnVubG9ja2VkLmR0TWl4ZXIpO1xuXG4gICAgdGhpcy5idG5EaXZlcnRvci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc3RhdGUudW5sb2NrZWQuZGl2ZXJ0b3IpO1xuICAgIGlmIChzdGF0ZS51bmxvY2tlZC5kaXZlcnRvcikge1xuICAgICAgdGhpcy5zdWJEaXZlcnRvci50ZXh0Q29udGVudCA9IGBBc2g6ICR7TWF0aC5yb3VuZChzdGF0ZS5oZWxpdW1Bc2gpfSVgO1xuICAgICAgdGhpcy5idG5EaXZlcnRvci5kaXNhYmxlZCA9IHN0YXRlLmhlbGl1bUFzaCA8IDU7XG4gICAgfVxuXG4gICAgdGhpcy5sYXdzb25CYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXN0YXRlLnVubG9ja2VkLmxhd3NvblJlYWRvdXQpO1xuICAgIGlmIChzdGF0ZS51bmxvY2tlZC5sYXdzb25SZWFkb3V0KSB7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxMDAsIChzdGF0ZS5sYXdzb25Qcm9kdWN0IC8gMy4wKSAqIDEwMCk7XG4gICAgICB0aGlzLmxhd3NvbkZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgICB0aGlzLmxhd3NvblZhbC50ZXh0Q29udGVudCA9IGAke3N0YXRlLmxhd3NvblByb2R1Y3QudG9GaXhlZCgyKX0gLyAzLjAwYDtcbiAgICB9XG5cbiAgICAvLyBCb3Jvbml6YXRpb24gJiBRdWVuY2ggYnV0dG9uc1xuICAgIGlmIChzdGF0ZS5ib3Jvbml6YXRpb25UaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYnRuQm9yb24uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zdWJCb3Jvbi50ZXh0Q29udGVudCA9IGBDb2F0aW5nICR7c3RhdGUuYm9yb25pemF0aW9uVGltZXIudG9GaXhlZCgxKX1zYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5Cb3Jvbi5kaXNhYmxlZCA9IHN0YXRlLmVuZXJneVJlc2VydmVzIDwgMzU7XG4gICAgICB0aGlzLnN1YkJvcm9uLnRleHRDb250ZW50ID1cbiAgICAgICAgc3RhdGUuZW5lcmd5UmVzZXJ2ZXMgPj0gMzUgPyAnMzUgTUogXHUyMDIyIFJlcGFpcicgOiBgTmVlZCAzNSBNSmA7XG4gICAgfVxuXG4gICAgdGhpcy5idG5RdWVuY2guZGlzYWJsZWQgPSBzdGF0ZS5xdWVuY2hUaW1lciA+IDA7XG4gICAgdGhpcy5zdWJRdWVuY2gudGV4dENvbnRlbnQgPVxuICAgICAgc3RhdGUucXVlbmNoVGltZXIgPiAwID8gYFJlc2V0ICR7c3RhdGUucXVlbmNoVGltZXIudG9GaXhlZCgxKX1zYCA6ICdTYWZlIER1bXAnO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgVHV0b3JpYWwgQ2FyZFxuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdGF0ZS50dXRvcmlhbEFjdGl2ZSk7XG4gICAgaWYgKHN0YXRlLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbTWF0aC5taW4oc3RhdGUudHV0b3JpYWxTdGVwLCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKV07XG4gICAgICB0aGlzLnR1dFN0ZXBCYWRnZS50ZXh0Q29udGVudCA9IGBHdWlkZSAke3N0YXRlLnR1dG9yaWFsU3RlcCArIDF9IC8gJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgICAgdGhpcy50dXRIaW50LnRleHRDb250ZW50ID0gc3RlcC5oaW50O1xuICAgICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgc3RhdGUudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnRmluaXNoIEd1aWRlJyA6ICdOZXh0JztcblxuICAgICAgdGhpcy5zZXRIaWdobGlnaHQoc3RlcC5oaWdobGlnaHRFbGVtZW50SWQgPz8gbnVsbCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2V0SGlnaGxpZ2h0KG51bGwpO1xuICAgIH1cblxuICAgIC8vIENvbmNlcHQgRXhwbGFuYXRpb24gTW9kYWxcbiAgICBpZiAoc3RhdGUucGVuZGluZ0NvbmNlcHQpIHtcbiAgICAgIGlmICh0aGlzLmxhc3RTaG93bkNvbmNlcHQgIT09IHN0YXRlLnBlbmRpbmdDb25jZXB0KSB7XG4gICAgICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbc3RhdGUucGVuZGluZ0NvbmNlcHRdO1xuICAgICAgICB0aGlzLmNvbmNlcHRLaWNrZXIudGV4dENvbnRlbnQgPSBlbnRyeS5raWNrZXI7XG4gICAgICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gZW50cnkudGl0bGU7XG4gICAgICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBlbnRyeS5ib2R5O1xuICAgICAgICB0aGlzLmNvbmNlcHRTY2llbmNlLnRleHRDb250ZW50ID0gZW50cnkuc2NpZW5jZTtcbiAgICAgICAgdGhpcy5sYXN0U2hvd25Db25jZXB0ID0gc3RhdGUucGVuZGluZ0NvbmNlcHQ7XG4gICAgICAgIHRoaXMucmVidWlsZExhYk5vdGVzKHN0YXRlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY29uY2VwdE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGFzdFNob3duQ29uY2VwdCA9IG51bGw7XG4gICAgICB0aGlzLmNvbmNlcHRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0SGlnaGxpZ2h0KGVsZW1lbnRJZDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxhc3RIaWdobGlnaHRJZCA9PT0gZWxlbWVudElkKSByZXR1cm47XG4gICAgaWYgKHRoaXMubGFzdEhpZ2hsaWdodElkKSB7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCh0aGlzLmxhc3RIaWdobGlnaHRJZCk/LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodCcpO1xuICAgIH1cbiAgICB0aGlzLmxhc3RIaWdobGlnaHRJZCA9IGVsZW1lbnRJZDtcbiAgICBpZiAoZWxlbWVudElkKSB7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChlbGVtZW50SWQpPy5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQnKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBGdXNpb25CdXJzdCwgU2ltUGFydGljbGUsIFRva2FtYWtTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBsZXJwKGE6IG51bWJlciwgYjogbnVtYmVyLCB0OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gYSArIChiIC0gYSkgKiB0O1xufVxuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5leHBvcnQgY2xhc3MgVG9rYW1ha1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGNoYW1iZXJJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgY2hhbWJlckxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgcmVuZGVyaW5nIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmNoYW1iZXJJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmNoYW1iZXJJbWcub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5jaGFtYmVyTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuY2hhbWJlckltZy5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL3Rva2FtYWtfY2hhbWJlci5wbmcnO1xuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoXG4gICAgc3RhdGU6IFRva2FtYWtTdGF0ZSxcbiAgICBwYXJ0aWNsZXM6IFNpbVBhcnRpY2xlW10sXG4gICAgYnVyc3RzOiBGdXNpb25CdXJzdFtdXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIERlZXAgbGFiIGJhY2tncm91bmRcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ3NvdXJjZS1vdmVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNTA4MTQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIENlbnRlciB0aGUgVG9rYW1hayBjbGVhbmx5IGJldHdlZW4gdGhlIHRvcCB0ZWxlbWV0cnkgc3RhY2sgYW5kIGJvdHRvbSBjb25zb2xlXG4gICAgY29uc3QgaXNMYW5kc2NhcGVQaG9uZSA9IGggPCA1MDAgJiYgdyA+IGg7XG4gICAgY29uc3QgdG9wUmVzZXJ2ZSA9IGlzTGFuZHNjYXBlUGhvbmUgPyA1OCA6IHcgPCA4NjAgPyAxMjQgOiAxMDg7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IGlzTGFuZHNjYXBlUGhvbmUgPyA5NiA6IHcgPCA4NjAgPyAyMDYgOiAxMzg7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wUmVzZXJ2ZSAtIGJvdHRvbVJlc2VydmUpO1xuICAgIGNvbnN0IGF2YWlsVyA9IHcgLSAyNDtcbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbihhdmFpbFcsIGF2YWlsSCk7XG5cbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0b3BSZXNlcnZlICsgYXZhaWxIICogMC41O1xuXG4gICAgLy8gQ2hhbWJlciByYWRpaTpcbiAgICAvLyBJbiB0b2thbWFrX2NoYW1iZXIucG5nLCB0b3J1cyBzaXRzIGZyb20gfjAuMjA1IHRvIH4wLjQzIG9mIGhhbGYtd2lkdGguXG4gICAgLy8gU2NhbGluZyBpbWFnZSBzbyBvdXRlciB0dW5nc3RlbiB3YWxsIGZpbGxzIH40NiUgb2YgbWluRGltIGdpdmVzIGEgaHVnZSwgY3Jpc3AgZG9udXQhXG4gICAgY29uc3Qgb3V0ZXJXYWxsUiA9IG1pbkRpbSAqIDAuNDU1O1xuICAgIGNvbnN0IGlubmVyV2FsbFIgPSBtaW5EaW0gKiAwLjIxNTtcbiAgICBjb25zdCBtaWRSID0gKG91dGVyV2FsbFIgKyBpbm5lcldhbGxSKSAqIDAuNTtcbiAgICBjb25zdCBoYWxmQ2hhbm5lbCA9IChvdXRlcldhbGxSIC0gaW5uZXJXYWxsUikgKiAwLjU7XG5cbiAgICAvLyBEcmF3IHJhc3RlciBUb2thbWFrIGNoYW1iZXIgYmFja2Ryb3AgYWxpZ25lZCB0byB0aGUgdG9ydXNcbiAgICBpZiAodGhpcy5jaGFtYmVyTG9hZGVkKSB7XG4gICAgICBjb25zdCBpbWdTaXplID0gb3V0ZXJXYWxsUiAqIDQuNTU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC44ODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5jaGFtYmVySW1nLCBjeCAtIGltZ1NpemUgKiAwLjUsIGN5IC0gaW1nU2l6ZSAqIDAuNSwgaW1nU2l6ZSwgaW1nU2l6ZSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBTdWJ0bGUgdmlnbmV0dGUgdG8gZnJhbWUgY2hhbWJlciBjbGVhbmx5IGludG8gZGFyayBlZGdlc1xuICAgICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgb3V0ZXJXYWxsUiAqIDAuOSwgY3gsIGN5LCBNYXRoLm1heCh3LCBoKSAqIDAuNzIpO1xuICAgICAgdmlnLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1LCA4LCAyMCwgMCknKTtcbiAgICAgIHZpZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNSwgOCwgMjAsIDAuODgpJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIERhcmsgY3V0YXdheSB2YWN1dW0gdG9ydXMgY2hhbm5lbCBpbnNpZGUgdGhlIHR1bmdzdGVuIGFybW9yIHdhbGxzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIG91dGVyV2FsbFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgaW5uZXJXYWxsUiwgMCwgTWF0aC5QSSAqIDIsIHRydWUpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjb25zdCBjaGFubmVsR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIGlubmVyV2FsbFIsIGN4LCBjeSwgb3V0ZXJXYWxsUik7XG4gICAgY2hhbm5lbEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMDkwZDFlJyk7XG4gICAgY2hhbm5lbEdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJyMwNDA2MTInKTtcbiAgICBjaGFubmVsR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwOTBkMWUnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY2hhbm5lbEdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gTmV1dHJhbC1CZWFtIEluamVjdG9yIHRhbmdlbnRpYWwgZW5lcmd5IGJlYW1zICgyIHN5bW1ldHJpYyBwb3J0cylcbiAgICB0aGlzLmRyYXdOZXV0cmFsQmVhbXMoY3R4LCBjeCwgY3ksIG91dGVyV2FsbFIsIG1pZFIsIHN0YXRlKTtcblxuICAgIC8vIFJhZGlhbnQgUGxhc21hIFRvcnVzICsgSW5zdGFiaWxpdGllcyArIEhlbGljYWwgTWFnbmV0aWMgRmllbGQgTGluZXNcbiAgICB0aGlzLmRyYXdQbGFzbWFUb3J1cyhjdHgsIGN4LCBjeSwgbWlkUiwgaGFsZkNoYW5uZWwsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdNYWduZXRpY0ZpZWxkTGluZXMoY3R4LCBjeCwgY3ksIG1pZFIsIGhhbGZDaGFubmVsLCBzdGF0ZSk7XG5cbiAgICAvLyBOdWNsZWksIEZ1c2lvbiBCdXJzdHMsIEhlbGl1bSBBc2gsIFR1bmdzdGVuIERlYnJpcywgQm9yb25pemF0aW9uIE1pc3RcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXNBbmRCdXJzdHMoY3R4LCBjeCwgY3ksIG1pZFIsIGhhbGZDaGFubmVsLCBwYXJ0aWNsZXMsIGJ1cnN0cyk7XG5cbiAgICAvLyBUdW5nc3RlbiBPdXRlciAmIElubmVyIEFybW9yIFdhbGxzICh3aXRoIGhlYXQgZ2xvdyAmIGJvcm9uaXphdGlvbiB0ZWFsIHNoZWVuKVxuICAgIHRoaXMuZHJhd1R1bmdzdGVuV2FsbHMoY3R4LCBjeCwgY3ksIGlubmVyV2FsbFIsIG91dGVyV2FsbFIsIHN0YXRlKTtcblxuICAgIC8vIEVtZXJnZW5jeSBRdWVuY2ggZGlzY2hhcmdlIGZsYXNoXG4gICAgaWYgKHN0YXRlLnF1ZW5jaEZsYXNoID4gMC4wMSkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgICBjb25zdCBxZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIGlubmVyV2FsbFIgKiAwLjUsIGN4LCBjeSwgb3V0ZXJXYWxsUiAqIDEuMjUpO1xuICAgICAgcWcuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDEyMCwgMjQwLCAyNTUsICR7c3RhdGUucXVlbmNoRmxhc2ggKiAwLjY1fSlgKTtcbiAgICAgIHFnLmFkZENvbG9yU3RvcCgwLjYsIGByZ2JhKDU2LCAyMzIsIDI1NSwgJHtzdGF0ZS5xdWVuY2hGbGFzaCAqIDAuMzV9KWApO1xuICAgICAgcWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDU2LCAyMzIsIDI1NSwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBxZztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCBvdXRlcldhbGxSICogMS4yNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gRGl2ZXJ0b3IgcHVyZ2Ugc3dlZXAgcmluZ1xuICAgIGlmIChzdGF0ZS5kaXZlcnRvclB1bHNlID4gMC4wMSkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDIxMiwgODIsICR7c3RhdGUuZGl2ZXJ0b3JQdWxzZSAqIDAuNzV9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gNCArIHN0YXRlLmRpdmVydG9yUHVsc2UgKiA4O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIG1pZFIgKyAoMSAtIHN0YXRlLmRpdmVydG9yUHVsc2UpICogaGFsZkNoYW5uZWwgKiAwLjksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIFNvbGVub2lkIExpdmUgQ29yZSBSZWFkb3V0IChRLWZhY3RvciAmIFRlbXAgcmlnaHQgaW5zaWRlIHRoZSBkb251dCBob2xlISlcbiAgICB0aGlzLmRyYXdDZW50ZXJTb2xlbm9pZFJlYWRvdXQoY3R4LCBjeCwgY3ksIGlubmVyV2FsbFIsIHN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd05ldXRyYWxCZWFtcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgb3V0ZXJXYWxsUjogbnVtYmVyLFxuICAgIG1pZFI6IG51bWJlcixcbiAgICBzdGF0ZTogVG9rYW1ha1N0YXRlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHBvd2VyID0gc3RhdGUuY29udHJvbHMubmV1dHJhbEJlYW0gLyAxMDA7XG4gICAgaWYgKHBvd2VyIDw9IDAuMDQgfHwgc3RhdGUucXVlbmNoVGltZXIgPiAwKSByZXR1cm47XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgY29uc3QgcG9ydHMgPSBbLU1hdGguUEkgKiAwLjI1LCBNYXRoLlBJICogMC43NV07XG4gICAgZm9yIChjb25zdCBhbmcgb2YgcG9ydHMpIHtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGN4ICsgTWF0aC5jb3MoYW5nKSAqIChvdXRlcldhbGxSICogMS4yNCk7XG4gICAgICBjb25zdCBzdGFydFkgPSBjeSArIE1hdGguc2luKGFuZykgKiAob3V0ZXJXYWxsUiAqIDEuMjQpO1xuICAgICAgY29uc3QgZW5kQW5nID0gYW5nICsgMC40MjtcbiAgICAgIGNvbnN0IGVuZFggPSBjeCArIE1hdGguY29zKGVuZEFuZykgKiBtaWRSO1xuICAgICAgY29uc3QgZW5kWSA9IGN5ICsgTWF0aC5zaW4oZW5kQW5nKSAqIG1pZFI7XG5cbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoc3RhcnRYLCBzdGFydFksIGVuZFgsIGVuZFkpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAxMzAsIDQ1LCAkezAuMTUgKyBwb3dlciAqIDAuNDV9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCBgcmdiYSgyNTUsIDIxMCwgMTIwLCAkezAuMjUgKyBwb3dlciAqIDAuNn0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMjMyLCAyNTUsIDApJyk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHgubGluZVdpZHRoID0gMyArIHBvd2VyICogODtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3RhcnRYLCBzdGFydFkpO1xuICAgICAgY3R4LmxpbmVUbyhlbmRYLCBlbmRZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BsYXNtYVRvcnVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBtaWRSOiBudW1iZXIsXG4gICAgaGFsZkNoYW5uZWw6IG51bWJlcixcbiAgICBzdGF0ZTogVG9rYW1ha1N0YXRlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHRlbXBOb3JtID0gY2xhbXAoKHN0YXRlLnRlbXBlcmF0dXJlTUMgLSAxNSkgLyAxNTUsIDAuMTIsIDEuMSk7XG4gICAgY29uc3QgZGFuZ2VyID0gY2xhbXAoXG4gICAgICAoc3RhdGUuaW5zdGFiaWxpdHlXYXZlIC0gMC4yMikgKiAxLjM1ICsgKHN0YXRlLndhbGxUb3VjaGluZyA/IDAuNDIgOiAwKSxcbiAgICAgIDAsXG4gICAgICAxXG4gICAgKTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHN0YXRlLmVsYXBzZWQgKiAoNC41ICsgZGFuZ2VyICogMTEpKTtcblxuICAgIC8vIEh1ZSBzaGlmdDogc3RhYmxlID0gcmFkaWFudCBtYWdlbnRhICgzMTUpICYgY3lhbiAoMTkwKSAtPiB1bnN0YWJsZSA9IGJyaWdodCBwdWxzaW5nIG9yYW5nZS9yZWQgKDE2Li4yOClcbiAgICBjb25zdCBvdXRlclJDb2wgPSBNYXRoLnJvdW5kKGxlcnAoMjU1LCAyNTUsIGRhbmdlcikpO1xuICAgIGNvbnN0IG91dGVyR0NvbCA9IE1hdGgucm91bmQobGVycCg0MiwgOTIgKyBwdWxzZSAqIDMwLCBkYW5nZXIpKTtcbiAgICBjb25zdCBvdXRlckJDb2wgPSBNYXRoLnJvdW5kKGxlcnAoMjAwLCAyNCwgZGFuZ2VyKSk7XG5cbiAgICBjb25zdCBjb3JlUkNvbCA9IE1hdGgucm91bmQobGVycCg2NCwgMjU1LCBkYW5nZXIpKTtcbiAgICBjb25zdCBjb3JlR0NvbCA9IE1hdGgucm91bmQobGVycCgyNDAsIDE0NSArIHB1bHNlICogNDUsIGRhbmdlcikpO1xuICAgIGNvbnN0IGNvcmVCQ29sID0gTWF0aC5yb3VuZChsZXJwKDI1NSwgNDUsIGRhbmdlcikpO1xuXG4gICAgY29uc3Qgc2VnbWVudHMgPSA5NjtcbiAgICBjb25zdCBiYXNlUiA9IG1pZFIgKyBzdGF0ZS5wbGFzbWFSYWRpYWxPZmZzZXQgKiBoYWxmQ2hhbm5lbCAqIDAuNzI7XG4gICAgY29uc3Qgd2F2ZUFtcCA9IHN0YXRlLmluc3RhYmlsaXR5V2F2ZSAqIGhhbGZDaGFubmVsICogMC40NjtcbiAgICBjb25zdCB3YXZlRnJlcSA9IDM7IC8vIG09MyBNSEQga2luayBtb2RlXG4gICAgY29uc3Qgd2F2ZVNwZWVkID0gMy44ICsgdGVtcE5vcm0gKiAzLjU7XG5cbiAgICBjb25zdCBidWlsZFJpbmdQYXRoID0gKHJhZGl1c0JpYXM6IG51bWJlciwgcGhhc2VPZmZzZXQ6IG51bWJlciwgZnJlcU11bHQgPSAxKTogdm9pZCA9PiB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzZWdtZW50czsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gKGkgLyBzZWdtZW50cykgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3Qga2luayA9XG4gICAgICAgICAgTWF0aC5zaW4odGhldGEgKiB3YXZlRnJlcSAqIGZyZXFNdWx0IC0gc3RhdGUuZWxhcHNlZCAqIHdhdmVTcGVlZCArIHBoYXNlT2Zmc2V0KSAqXG4gICAgICAgICAgICB3YXZlQW1wICtcbiAgICAgICAgICBNYXRoLmNvcyh0aGV0YSAqIDUgKyBzdGF0ZS5lbGFwc2VkICogMi40KSAqIHdhdmVBbXAgKiAwLjI1O1xuICAgICAgICBjb25zdCByID0gY2xhbXAoXG4gICAgICAgICAgYmFzZVIgKyByYWRpdXNCaWFzICsga2luayxcbiAgICAgICAgICBtaWRSIC0gaGFsZkNoYW5uZWwgKiAwLjk0LFxuICAgICAgICAgIG1pZFIgKyBoYWxmQ2hhbm5lbCAqIDAuOTRcbiAgICAgICAgKTtcbiAgICAgICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3ModGhldGEpICogcjtcbiAgICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4odGhldGEpICogcjtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICB9O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuXG4gICAgLy8gTGF5ZXIgMTogV2lkZSBtYWdlbnRhL29yYW5nZSBvdXRlciBwbGFzbWEgZ2xvd1xuICAgIGJ1aWxkUmluZ1BhdGgoMCwgMCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoJHtvdXRlclJDb2x9LCAke291dGVyR0NvbH0sICR7b3V0ZXJCQ29sfSwgJHswLjI0ICsgdGVtcE5vcm0gKiAwLjI4fSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSBoYWxmQ2hhbm5lbCAqICgxLjA1ICsgdGVtcE5vcm0gKiAwLjM1KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBMYXllciAyOiBNaWQgdm9sdW1ldHJpYyBwbGFzbWEgYm9keVxuICAgIGJ1aWxkUmluZ1BhdGgoMCwgMC4yKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgke291dGVyUkNvbH0sICR7TWF0aC5taW4oMjU1LCBvdXRlckdDb2wgKyA0MCl9LCAke291dGVyQkNvbH0sICR7MC4zOCArIHRlbXBOb3JtICogMC4zNH0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gaGFsZkNoYW5uZWwgKiAoMC41OCArIHRlbXBOb3JtICogMC4yKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBMYXllciAzOiBSYWRpYW50IGN5YW4vb3JhbmdlIGluY2FuZGVzY2VudCBjb3JlXG4gICAgYnVpbGRSaW5nUGF0aCgwLCAwLjQ1KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgke2NvcmVSQ29sfSwgJHtjb3JlR0NvbH0sICR7Y29yZUJDb2x9LCAkezAuNTIgKyB0ZW1wTm9ybSAqIDAuMzh9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGhhbGZDaGFubmVsICogKDAuMjYgKyB0ZW1wTm9ybSAqIDAuMTQpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIExheWVyIDQ6IEhvdCB3aGl0ZS1jeWFuIGlnbml0aW9uIGZpbGFtZW50IHdoZW4gUSA+IDAuOFxuICAgIGlmIChzdGF0ZS5xRmFjdG9yID4gMC43IHx8IHRlbXBOb3JtID4gMC42KSB7XG4gICAgICBjb25zdCBob3RBbHBoYSA9IGNsYW1wKChzdGF0ZS5xRmFjdG9yIC0gMC41KSAqIDAuNTUgKyB0ZW1wTm9ybSAqIDAuMjUsIDAuMTUsIDAuODUpO1xuICAgICAgYnVpbGRSaW5nUGF0aCgwLCAwLjYpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyNTAsIDI1NSwgJHtob3RBbHBoYSAqICgwLjggKyAwLjIgKiBwdWxzZSl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMi41LCBoYWxmQ2hhbm5lbCAqIDAuMSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01hZ25ldGljRmllbGRMaW5lcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgbWlkUjogbnVtYmVyLFxuICAgIGhhbGZDaGFubmVsOiBudW1iZXIsXG4gICAgc3RhdGU6IFRva2FtYWtTdGF0ZVxuICApOiB2b2lkIHtcbiAgICAvLyBMaXZlIGFuaW1hdGVkIGhlbGljYWwgbWFnbmV0aWMtZmllbGQgbGluZXMgd3JhcHBpbmcgYXJvdW5kIHRoZSB0b3J1cyFcbiAgICAvLyBQb2xvaWRhbCBjb2lsIGNvbnRyb2xzIHRoZSB0d2lzdCBjb3VudCAocGl0Y2gpIGFyb3VuZCB0aGUgZG9udXQuXG4gICAgY29uc3QgdHdpc3RDb3VudCA9IDQgKyBNYXRoLnJvdW5kKChzdGF0ZS5jb250cm9scy5wb2xvaWRhbEZpZWxkIC8gMTAwKSAqIDEwKTtcbiAgICBjb25zdCBiYXNlUiA9IG1pZFIgKyBzdGF0ZS5wbGFzbWFSYWRpYWxPZmZzZXQgKiBoYWxmQ2hhbm5lbCAqIDAuNTU7XG4gICAgY29uc3QgaGVsaXhBbXAgPSBoYWxmQ2hhbm5lbCAqICgwLjQ4ICsgKHN0YXRlLmNvbnRyb2xzLnRvcm9pZGFsRmllbGQgLyAxMDApICogMC4yMik7XG4gICAgY29uc3QgZGFuZ2VyID0gY2xhbXAoKHN0YXRlLmluc3RhYmlsaXR5V2F2ZSAtIDAuMjgpICogMS40LCAwLCAxKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIGNvbnN0IHN0cmFuZHMgPSAzO1xuICAgIGNvbnN0IHN0ZXBzID0gMTQwO1xuICAgIGZvciAobGV0IHNJZHggPSAwOyBzSWR4IDwgc3RyYW5kczsgc0lkeCsrKSB7XG4gICAgICBjb25zdCBzdHJhbmRQaGFzZSA9IChzSWR4IC8gc3RyYW5kcykgKiBNYXRoLlBJICogMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgdGhldGEgPSAoaSAvIHN0ZXBzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCBoZWxpeCA9IE1hdGguc2luKHRoZXRhICogdHdpc3RDb3VudCAtIHN0YXRlLmVsYXBzZWQgKiAyLjYgKyBzdHJhbmRQaGFzZSkgKiBoZWxpeEFtcDtcbiAgICAgICAgY29uc3QgciA9IGNsYW1wKGJhc2VSICsgaGVsaXgsIG1pZFIgLSBoYWxmQ2hhbm5lbCAqIDAuOTIsIG1pZFIgKyBoYWxmQ2hhbm5lbCAqIDAuOTIpO1xuICAgICAgICBjb25zdCB4ID0gY3ggKyBNYXRoLmNvcyh0aGV0YSkgKiByO1xuICAgICAgICBjb25zdCB5ID0gY3kgKyBNYXRoLnNpbih0aGV0YSkgKiByO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgICBjb25zdCBjb2wgPVxuICAgICAgICBzSWR4ICUgMiA9PT0gMFxuICAgICAgICAgID8gZGFuZ2VyID4gMC41XG4gICAgICAgICAgICA/IGByZ2JhKDI1NSwgMTY1LCA4MCwgJHswLjMyICsgKHN0YXRlLmNvbnRyb2xzLnRvcm9pZGFsRmllbGQgLyAxMDApICogMC4yMn0pYFxuICAgICAgICAgICAgOiBgcmdiYSg1NiwgMjMyLCAyNTUsICR7MC4yOCArIChzdGF0ZS5jb250cm9scy50b3JvaWRhbEZpZWxkIC8gMTAwKSAqIDAuMjR9KWBcbiAgICAgICAgICA6IGByZ2JhKDI1NSwgOTIsIDIxOCwgJHswLjI0ICsgKHN0YXRlLmNvbnRyb2xzLnBvbG9pZGFsRmllbGQgLyAxMDApICogMC4yMn0pYDtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFydGljbGVzQW5kQnVyc3RzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBtaWRSOiBudW1iZXIsXG4gICAgaGFsZkNoYW5uZWw6IG51bWJlcixcbiAgICBwYXJ0aWNsZXM6IFNpbVBhcnRpY2xlW10sXG4gICAgYnVyc3RzOiBGdXNpb25CdXJzdFtdXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIC8vIFBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiBwYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IHIgPSBtaWRSICsgcC5yYWRpYWxPZmZzZXQgKiBoYWxmQ2hhbm5lbDtcbiAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKHAuYW5nbGUpICogcjtcbiAgICAgIGNvbnN0IHkgPSBjeSArIE1hdGguc2luKHAuYW5nbGUpICogcjtcbiAgICAgIGNvbnN0IGFscGhhID0gcC5raW5kID09PSAnZGV1dGVyaXVtJyB8fCBwLmtpbmQgPT09ICd0cml0aXVtJyA/IDAuODUgOiBjbGFtcCgxIC0gcC5saWZlIC8gcC5tYXhMaWZlLCAwLCAxKTtcblxuICAgICAgaWYgKHAua2luZCA9PT0gJ2RldXRlcml1bScpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDY4LCAyNDAsIDI1NSwgJHthbHBoYX0pYDtcbiAgICAgIH0gZWxzZSBpZiAocC5raW5kID09PSAndHJpdGl1bScpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgNzgsIDIxMiwgJHthbHBoYX0pYDtcbiAgICAgIH0gZWxzZSBpZiAocC5raW5kID09PSAnaGVsaXVtJykge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyMjQsIDExMCwgJHthbHBoYX0pYDtcbiAgICAgIH0gZWxzZSBpZiAocC5raW5kID09PSAnZGVicmlzJykge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCA4OCwgMzgsICR7YWxwaGF9KWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBib3JvbiBtaXN0XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSg0NiwgMjU1LCAxODEsICR7YWxwaGEgKiAwLjg1fSlgO1xuICAgICAgfVxuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIHAuc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBGdXNpb24gY29sbGlzaW9uIGJ1cnN0c1xuICAgIGZvciAoY29uc3QgYiBvZiBidXJzdHMpIHtcbiAgICAgIGNvbnN0IHQgPSBiLmFnZSAvIGIubWF4QWdlO1xuICAgICAgY29uc3QgciA9IG1pZFIgKyBiLnJhZGlhbE9mZnNldCAqIGhhbGZDaGFubmVsO1xuICAgICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3MoYi5hbmdsZSkgKiByO1xuICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4oYi5hbmdsZSkgKiByO1xuICAgICAgY29uc3QgcmFkID0gYi5yYWRpdXMgKiAoMC40ICsgdCAqIDEuMyk7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gdCkgKiAwLjk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMjQ1LCAxOTUsICR7YWxwaGF9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yICogKDEgLSB0KSArIDAuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgcmFkLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDI1NSwgMjU1LCAke2FscGhhICogMC44NX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgcmFkICogMC4yNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHVuZ3N0ZW5XYWxscyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgaW5uZXJXYWxsUjogbnVtYmVyLFxuICAgIG91dGVyV2FsbFI6IG51bWJlcixcbiAgICBzdGF0ZTogVG9rYW1ha1N0YXRlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGRhbWFnZVJhdGlvID0gMSAtIHN0YXRlLndhbGxJbnRlZ3JpdHkgLyAxMDA7XG4gICAgY29uc3QgYm9yb25BY3RpdmUgPSBzdGF0ZS5ib3Jvbml6YXRpb25UaW1lciA+IDA7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihzdGF0ZS5lbGFwc2VkICogMTIpO1xuXG4gICAgY29uc3QgZHJhd1dhbGxSaW5nID0gKHJhZGl1czogbnVtYmVyLCBpc1RvdWNoZWQ6IGJvb2xlYW4pOiB2b2lkID0+IHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBpZiAoYm9yb25BY3RpdmUpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNDYsIDI1NSwgMTgxLCAkezAuNzIgKyAwLjI1ICogcHVsc2V9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA3O1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSAnIzJlZmZiNSc7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTY7XG4gICAgICB9IGVsc2UgaWYgKGlzVG91Y2hlZCkge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDc4LCAzOCwgJHswLjg1ICsgMC4xNSAqIHB1bHNlfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNy41O1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSAnI2ZmNDQyMic7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMjA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCByQ29sID0gTWF0aC5yb3VuZChsZXJwKDEzMCwgMjI1LCBkYW1hZ2VSYXRpbykpO1xuICAgICAgICBjb25zdCBnQ29sID0gTWF0aC5yb3VuZChsZXJwKDE1MCwgMTEwLCBkYW1hZ2VSYXRpbykpO1xuICAgICAgICBjb25zdCBiQ29sID0gTWF0aC5yb3VuZChsZXJwKDE3OCwgOTUsIGRhbWFnZVJhdGlvKSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2IoJHtyQ29sfSwgJHtnQ29sfSwgJHtiQ29sfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNS41O1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSg1NiwgMjMyLCAyNTUsIDAuMjUpJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSA2O1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9O1xuXG4gICAgZHJhd1dhbGxSaW5nKGlubmVyV2FsbFIsIHN0YXRlLndhbGxUb3VjaGluZyAmJiBzdGF0ZS50b3VjaFNpZGUgPT09ICdpbm5lcicpO1xuICAgIGRyYXdXYWxsUmluZyhvdXRlcldhbGxSLCBzdGF0ZS53YWxsVG91Y2hpbmcgJiYgc3RhdGUudG91Y2hTaWRlID09PSAnb3V0ZXInKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NlbnRlclNvbGVub2lkUmVhZG91dChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgaW5uZXJXYWxsUjogbnVtYmVyLFxuICAgIHN0YXRlOiBUb2thbWFrU3RhdGVcbiAgKTogdm9pZCB7XG4gICAgaWYgKGlubmVyV2FsbFIgPCAzNCkgcmV0dXJuO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBEYXJrIGNlbnRyYWwgc29sZW5vaWQgZGlzY1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgaW5uZXJXYWxsUiAtIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgMTAsIDI0LCAwLjkpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICBzdGF0ZS5xRmFjdG9yID49IDFcbiAgICAgICAgPyAncmdiYSg0NiwgMjU1LCAxODEsIDAuNyknXG4gICAgICAgIDogc3RhdGUud2FsbFRvdWNoaW5nXG4gICAgICAgICAgPyAncmdiYSgyNTUsIDc4LCAzOCwgMC44KSdcbiAgICAgICAgICA6ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC40MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG5cbiAgICBjb25zdCBsYWJlbFNpemUgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oMTMsIGlubmVyV2FsbFIgKiAwLjE4KSk7XG4gICAgY29uc3QgbWFpblNpemUgPSBNYXRoLm1heCgxNSwgTWF0aC5taW4oMjgsIGlubmVyV2FsbFIgKiAwLjM3KSk7XG4gICAgY29uc3Qgc3ViU2l6ZSA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxNCwgaW5uZXJXYWxsUiAqIDAuMTkpKTtcblxuICAgIGN0eC5mb250ID0gYDcwMCAke2xhYmVsU2l6ZX1weCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLnFGYWN0b3IgPj0gMSA/ICcjMmVmZmI1JyA6ICcjOWJiNGQ0JztcbiAgICBjdHguZmlsbFRleHQoc3RhdGUucUZhY3RvciA+PSAxID8gJ0lHTklUSU9OJyA6ICdHQUlOIFEnLCBjeCwgY3kgLSBpbm5lcldhbGxSICogMC4zNik7XG5cbiAgICBjdHguZm9udCA9IGA3MDAgJHttYWluU2l6ZX1weCBTcGFjZU1vbm8sIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLnFGYWN0b3IgPj0gMSA/ICcjZmYzZWM4JyA6IHN0YXRlLndhbGxUb3VjaGluZyA/ICcjZmY2YjJiJyA6ICcjMzhlOGZmJztcbiAgICBjdHguZmlsbFRleHQoc3RhdGUucUZhY3Rvci50b0ZpeGVkKDIpLCBjeCwgY3kgKyAxKTtcblxuICAgIGN0eC5mb250ID0gYDcwMCAke3N1YlNpemV9cHggU3BhY2VNb25vLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2VlZjdmZic7XG4gICAgY3R4LmZpbGxUZXh0KGAke01hdGgucm91bmQoc3RhdGUudGVtcGVyYXR1cmVNQyl9TVx1MDBCMENgLCBjeCwgY3kgKyBpbm5lcldhbGxSICogMC4zNyk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ29uY2VwdElkLFxuICBDb250cm9sc1N0YXRlLFxuICBGdXNpb25CdXJzdCxcbiAgU2ltUGFydGljbGUsXG4gIFRva2FtYWtTdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRDYWxsYmFja3Mge1xuICBvbkNvbmNlcHRUcmlnZ2VyPzogKGlkOiBDb25jZXB0SWQpID0+IHZvaWQ7XG4gIG9uRnVzaW9uQnVyc3Q/OiAoaW50ZW5zaXR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uV2FsbFN0cmlrZT86ICgpID0+IHZvaWQ7XG4gIG9uQm9yb25pemU/OiAoKSA9PiB2b2lkO1xuICBvblF1ZW5jaD86ICgpID0+IHZvaWQ7XG4gIG9uRGl2ZXJ0b3I/OiAoKSA9PiB2b2lkO1xuICBvbkdhbWVPdmVyPzogKCkgPT4gdm9pZDtcbn1cblxuY29uc3QgTUFYX1BBUlRJQ0xFUyA9IDE0MDtcbmNvbnN0IE1BWF9CVVJTVFMgPSAyNDtcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZXhwb3J0IGNsYXNzIFRva2FtYWtTaW11bGF0aW9uIHtcbiAgcHVibGljIHN0YXRlOiBUb2thbWFrU3RhdGU7XG4gIHB1YmxpYyBwYXJ0aWNsZXM6IFNpbVBhcnRpY2xlW10gPSBbXTtcbiAgcHVibGljIGJ1cnN0czogRnVzaW9uQnVyc3RbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxiYWNrczogU2ltRXZlbnRDYWxsYmFja3M7XG4gIHByaXZhdGUgaWduaXRpb25Ib2xkVGltZXIgPSAwO1xuICBwcml2YXRlIHdhbGxTdHJpa2VTZnhDb29sZG93biA9IDA7XG4gIHByaXZhdGUgZnVzaW9uU3Bhd25BY2N1bSA9IDA7XG4gIHByaXZhdGUgcm5nU3RhdGUgPSAxMzM3NDI7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBTaW1FdmVudENhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKCd0aXRsZScpO1xuICAgIHRoaXMuc2VlZFBhcnRpY2xlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBuZXh0UmFuZCgpOiBudW1iZXIge1xuICAgIC8vIERldGVybWluaXN0aWMgTENHIHNvIHdpbmRvdy5nYW1lLnNpbSgpIGlzIHJlcHJvZHVjaWJsZVxuICAgIHRoaXMucm5nU3RhdGUgPSAodGhpcy5ybmdTdGF0ZSAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gdGhpcy5ybmdTdGF0ZSAvIDQyOTQ5NjcyOTY7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlSW5pdGlhbFN0YXRlKHNjcmVlbjogVG9rYW1ha1N0YXRlWydzY3JlZW4nXSk6IFRva2FtYWtTdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHBhdXNlZDogZmFsc2UsXG4gICAgICBlbGFwc2VkOiAwLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMyxcblxuICAgICAgdGVtcGVyYXR1cmVNQzogNDgsXG4gICAgICBzdGFiaWxpdHk6IDkyLFxuICAgICAgcUZhY3RvcjogMC4wOCxcbiAgICAgIHBlYWtROiAwLjA4LFxuICAgICAgaWduaXRpb25TZWNvbmRzOiAwLFxuICAgICAgZW5lcmd5UmVzZXJ2ZXM6IDgwLFxuICAgICAgd2FsbEludGVncml0eTogMTAwLFxuICAgICAgdHVuZ3N0ZW5EZWJyaXM6IDAsXG4gICAgICBoZWxpdW1Bc2g6IDAsXG4gICAgICBsYXdzb25Qcm9kdWN0OiAwLjM1LFxuXG4gICAgICBpZGVhbFRvcm9pZGFsOiA1MixcbiAgICAgIGlkZWFsUG9sb2lkYWw6IDUwLFxuICAgICAgcGxhc21hUmFkaWFsT2Zmc2V0OiAwLFxuICAgICAgaW5zdGFiaWxpdHlXYXZlOiAwLjA2LFxuICAgICAgd2FsbFRvdWNoaW5nOiBmYWxzZSxcbiAgICAgIHRvdWNoU2lkZTogJ25vbmUnLFxuXG4gICAgICBib3Jvbml6YXRpb25UaW1lcjogMCxcbiAgICAgIHF1ZW5jaFRpbWVyOiAwLFxuICAgICAgcXVlbmNoRmxhc2g6IDAsXG4gICAgICBkaXZlcnRvclB1bHNlOiAwLFxuXG4gICAgICBjb250cm9sczoge1xuICAgICAgICB0b3JvaWRhbEZpZWxkOiA1MixcbiAgICAgICAgcG9sb2lkYWxGaWVsZDogNTAsXG4gICAgICAgIG5ldXRyYWxCZWFtOiAzMCxcbiAgICAgICAgZHRSYXRpbzogNTAsXG4gICAgICB9LFxuICAgICAgdW5sb2NrZWQ6IHtcbiAgICAgICAgZGl2ZXJ0b3I6IGZhbHNlLFxuICAgICAgICBkdE1peGVyOiBmYWxzZSxcbiAgICAgICAgbGF3c29uUmVhZG91dDogZmFsc2UsXG4gICAgICB9LFxuICAgICAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgICAgIHBlbmRpbmdDb25jZXB0OiBudWxsLFxuXG4gICAgICB0dXRvcmlhbEFjdGl2ZTogdHJ1ZSxcbiAgICAgIHR1dG9yaWFsU3RlcDogMCxcblxuICAgICAgZ2FtZU92ZXJSZWFzb246ICcnLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdSdW4oc2tpcFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnJuZ1N0YXRlID0gMTMzNzQyO1xuICAgIHRoaXMuaWduaXRpb25Ib2xkVGltZXIgPSAwO1xuICAgIHRoaXMud2FsbFN0cmlrZVNmeENvb2xkb3duID0gMDtcbiAgICB0aGlzLmZ1c2lvblNwYXduQWNjdW0gPSAwO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgncGxheWluZycpO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUgPSAhc2tpcFR1dG9yaWFsO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLmJ1cnN0cyA9IFtdO1xuICAgIHRoaXMuc2VlZFBhcnRpY2xlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkUGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4NDsgaSsrKSB7XG4gICAgICBjb25zdCBraW5kID0gaSAlIDIgPT09IDAgPyAnZGV1dGVyaXVtJyA6ICd0cml0aXVtJztcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICBraW5kLFxuICAgICAgICBhbmdsZTogdGhpcy5uZXh0UmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHJhZGlhbE9mZnNldDogKHRoaXMubmV4dFJhbmQoKSAtIDAuNSkgKiAwLjU1LFxuICAgICAgICBhbmd1bGFyVmVsOiAwLjkgKyB0aGlzLm5leHRSYW5kKCkgKiAxLjEsXG4gICAgICAgIHJhZGlhbFZlbDogMCxcbiAgICAgICAgbGlmZTogMTAsXG4gICAgICAgIG1heExpZmU6IDEwLFxuICAgICAgICBzaXplOiAyLjIgKyB0aGlzLm5leHRSYW5kKCkgKiAxLjgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0Q29udHJvbChrZXk6IGtleW9mIENvbnRyb2xzU3RhdGUsIHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoa2V5ID09PSAnbmV1dHJhbEJlYW0nKSB7XG4gICAgICB0aGlzLnN0YXRlLmNvbnRyb2xzW2tleV0gPSBjbGFtcCh2YWx1ZSwgMCwgMTAwKTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2R0UmF0aW8nKSB7XG4gICAgICB0aGlzLnN0YXRlLmNvbnRyb2xzW2tleV0gPSBjbGFtcCh2YWx1ZSwgMTUsIDg1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5jb250cm9sc1trZXldID0gY2xhbXAodmFsdWUsIDEwLCAxMDApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQm9yb25pemF0aW9uKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIGlmIChzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHMuYm9yb25pemF0aW9uVGltZXIgPiAwIHx8IHMuZW5lcmd5UmVzZXJ2ZXMgPCAzNSkge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBzLmVuZXJneVJlc2VydmVzID0gTWF0aC5tYXgoMCwgcy5lbmVyZ3lSZXNlcnZlcyAtIDM1KTtcbiAgICBzLmJvcm9uaXphdGlvblRpbWVyID0gNS4wO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQm9yb25pemU/LigpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJRdWVuY2goKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgaWYgKHMuc2NyZWVuICE9PSAncGxheWluZycgfHwgcy5xdWVuY2hUaW1lciA+IDApIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgcy5xdWVuY2hUaW1lciA9IDMuNTtcbiAgICBzLnF1ZW5jaEZsYXNoID0gMS4wO1xuICAgIHMudGVtcGVyYXR1cmVNQyA9IE1hdGgubWluKHMudGVtcGVyYXR1cmVNQywgMjIpO1xuICAgIHMuaW5zdGFiaWxpdHlXYXZlID0gMC4wNDtcbiAgICBzLnBsYXNtYVJhZGlhbE9mZnNldCA9IDA7XG4gICAgcy53YWxsVG91Y2hpbmcgPSBmYWxzZTtcbiAgICBzLnRvdWNoU2lkZSA9ICdub25lJztcbiAgICBzLmNvbnRyb2xzLm5ldXRyYWxCZWFtID0gTWF0aC5taW4ocy5jb250cm9scy5uZXV0cmFsQmVhbSwgMjApO1xuICAgIHMudHVuZ3N0ZW5EZWJyaXMgPSBNYXRoLm1heCgwLCBzLnR1bmdzdGVuRGVicmlzIC0gMTUpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUXVlbmNoPy4oKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRGl2ZXJ0b3IoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgaWYgKHMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXMudW5sb2NrZWQuZGl2ZXJ0b3IgfHwgcy5oZWxpdW1Bc2ggPCA1KSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHMuaGVsaXVtQXNoID0gTWF0aC5tYXgoMCwgcy5oZWxpdW1Bc2ggLSA0NSk7XG4gICAgcy5kaXZlcnRvclB1bHNlID0gMS4wO1xuICAgIC8vIFJlbW92ZSBleGNlc3MgaGVsaXVtIGFzaCBwYXJ0aWNsZXMgdmlzdWFsbHlcbiAgICB0aGlzLnBhcnRpY2xlcyA9IHRoaXMucGFydGljbGVzLmZpbHRlcihcbiAgICAgIChwKSA9PiBwLmtpbmQgIT09ICdoZWxpdW0nIHx8IHRoaXMubmV4dFJhbmQoKSA+IDAuNjVcbiAgICApO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uRGl2ZXJ0b3I/LigpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgaWYgKHMudHV0b3JpYWxBY3RpdmUgfHwgcy5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoaWQpIHx8IHMucGVuZGluZ0NvbmNlcHQgIT09IG51bGwpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgcy5zZWVuQ29uY2VwdHMucHVzaChpZCk7XG4gICAgcy5wZW5kaW5nQ29uY2VwdCA9IGlkO1xuICAgIHMucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkNvbmNlcHRUcmlnZ2VyPy4oaWQpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NDb25jZXB0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnBlbmRpbmdDb25jZXB0ICE9PSBudWxsKSB7XG4gICAgICB0aGlzLnN0YXRlLnBlbmRpbmdDb25jZXB0ID0gbnVsbDtcbiAgICAgIHRoaXMuc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcblxuICAgIC8vIEdlbnRsZSBsaXZlIGJhY2tkcm9wIGFuaW1hdGlvbiBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAocy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHMuZWxhcHNlZCArPSBjbGFtcGVkRHQ7XG4gICAgICBzLnRlbXBlcmF0dXJlTUMgPSAxMTUgKyBNYXRoLnNpbihzLmVsYXBzZWQgKiAwLjcpICogMTQ7XG4gICAgICBzLmluc3RhYmlsaXR5V2F2ZSA9IDAuMDcgKyBNYXRoLnNpbihzLmVsYXBzZWQgKiAxLjEpICogMC4wMztcbiAgICAgIHMucGxhc21hUmFkaWFsT2Zmc2V0ID0gTWF0aC5zaW4ocy5lbGFwc2VkICogMC41KSAqIDAuMDg7XG4gICAgICB0aGlzLnN0ZXBQYXJ0aWNsZXMoY2xhbXBlZER0LCAwLjU1KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzLnBhdXNlZCkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHMuZWxhcHNlZCArPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMud2FsbFN0cmlrZVNmeENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy53YWxsU3RyaWtlU2Z4Q29vbGRvd24gLT0gY2xhbXBlZER0O1xuICAgIH1cbiAgICBpZiAocy5xdWVuY2hGbGFzaCA+IDApIHtcbiAgICAgIHMucXVlbmNoRmxhc2ggPSBNYXRoLm1heCgwLCBzLnF1ZW5jaEZsYXNoIC0gY2xhbXBlZER0ICogMS40KTtcbiAgICB9XG4gICAgaWYgKHMuZGl2ZXJ0b3JQdWxzZSA+IDApIHtcbiAgICAgIHMuZGl2ZXJ0b3JQdWxzZSA9IE1hdGgubWF4KDAsIHMuZGl2ZXJ0b3JQdWxzZSAtIGNsYW1wZWREdCAqIDEuMyk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIEJvcm9uaXphdGlvbiBjb2F0aW5nXG4gICAgaWYgKHMuYm9yb25pemF0aW9uVGltZXIgPiAwKSB7XG4gICAgICBzLmJvcm9uaXphdGlvblRpbWVyID0gTWF0aC5tYXgoMCwgcy5ib3Jvbml6YXRpb25UaW1lciAtIGNsYW1wZWREdCk7XG4gICAgICBzLndhbGxJbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHMud2FsbEludGVncml0eSArIDUuNiAqIGNsYW1wZWREdCk7XG4gICAgICBzLnR1bmdzdGVuRGVicmlzID0gTWF0aC5tYXgoMCwgcy50dW5nc3RlbkRlYnJpcyAtIDE0ICogY2xhbXBlZER0KTtcbiAgICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPCBNQVhfUEFSVElDTEVTICYmIHRoaXMubmV4dFJhbmQoKSA8IDAuNykge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICBraW5kOiAnYm9yb24nLFxuICAgICAgICAgIGFuZ2xlOiB0aGlzLm5leHRSYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgICByYWRpYWxPZmZzZXQ6IHRoaXMubmV4dFJhbmQoKSA+IDAuNSA/IDAuOTIgOiAtMC45MixcbiAgICAgICAgICBhbmd1bGFyVmVsOiAxLjggKyB0aGlzLm5leHRSYW5kKCkgKiAxLjIsXG4gICAgICAgICAgcmFkaWFsVmVsOiAodGhpcy5uZXh0UmFuZCgpIC0gMC41KSAqIDAuMjUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAxLjIgKyB0aGlzLm5leHRSYW5kKCkgKiAwLjgsXG4gICAgICAgICAgc2l6ZTogMy4yLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBRdWVuY2ggcmVjb3ZlcnkgY29vbGRvd25cbiAgICBpZiAocy5xdWVuY2hUaW1lciA+IDApIHtcbiAgICAgIHMucXVlbmNoVGltZXIgPSBNYXRoLm1heCgwLCBzLnF1ZW5jaFRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICAgIHMudGVtcGVyYXR1cmVNQyArPSAoMjAgLSBzLnRlbXBlcmF0dXJlTUMpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogMy4wKTtcbiAgICAgIHMucUZhY3RvciA9IE1hdGgubWF4KDAsIHMucUZhY3RvciAqICgxIC0gY2xhbXBlZER0ICogNCkpO1xuICAgICAgcy5pbnN0YWJpbGl0eVdhdmUgPSBNYXRoLm1heCgwLjAzLCBzLmluc3RhYmlsaXR5V2F2ZSAqICgxIC0gY2xhbXBlZER0ICogMykpO1xuICAgICAgcy5wbGFzbWFSYWRpYWxPZmZzZXQgKj0gMSAtIGNsYW1wZWREdCAqIDM7XG4gICAgICB0aGlzLnN0ZXBQYXJ0aWNsZXMoY2xhbXBlZER0LCAwLjAyKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAxLiBEeW5hbWljIGVxdWlsaWJyaXVtIHRhcmdldHNcbiAgICBjb25zdCBkcmlmdFNjYWxlID0gcy50dXRvcmlhbEFjdGl2ZSA/IDAuMzUgOiAxLjA7XG4gICAgY29uc3QgdGVtcFByZXNzdXJlID0gY2xhbXAoKHMudGVtcGVyYXR1cmVNQyAtIDIwKSAvIDE2MCwgMCwgMS4xNSk7XG4gICAgY29uc3QgdG9yb2lkYWxEcmlmdCA9XG4gICAgICAoTWF0aC5zaW4ocy5lbGFwc2VkICogMC4yOSkgKiA1LjUgKyBNYXRoLmNvcyhzLmVsYXBzZWQgKiAwLjY3KSAqIDMuMCkgKiBkcmlmdFNjYWxlO1xuICAgIHMuaWRlYWxUb3JvaWRhbCA9IGNsYW1wKDMyICsgdGVtcFByZXNzdXJlICogNTIgKyB0b3JvaWRhbERyaWZ0LCAyMiwgOTApO1xuXG4gICAgY29uc3QgcG9sb2lkYWxEcmlmdCA9XG4gICAgICAoTWF0aC5zaW4ocy5lbGFwc2VkICogMC4yMyArIDEuMSkgKiAxNiArIE1hdGguY29zKHMuZWxhcHNlZCAqIDAuNTMpICogOCkgKiBkcmlmdFNjYWxlO1xuICAgIHMuaWRlYWxQb2xvaWRhbCA9IGNsYW1wKDUyICsgcG9sb2lkYWxEcmlmdCwgMjAsIDg2KTtcblxuICAgIC8vIDIuIE1hZ25ldGljIGJhbGFuY2UgLT4gcmFkaWFsIG9mZnNldCAmIE1IRCBpbnN0YWJpbGl0eSB3YXZlXG4gICAgY29uc3QgdG9yRXJyID0gcy5pZGVhbFRvcm9pZGFsIC0gcy5jb250cm9scy50b3JvaWRhbEZpZWxkOyAvLyBwb3NpdGl2ZSA9PiB1bmRlci1waW5jaGVkID0+IGRyaWZ0cyBvdXR3YXJkXG4gICAgY29uc3QgcG9sRXJyID0gTWF0aC5hYnMocy5pZGVhbFBvbG9pZGFsIC0gcy5jb250cm9scy5wb2xvaWRhbEZpZWxkKTtcblxuICAgIGNvbnN0IHRhcmdldE9mZnNldCA9IGNsYW1wKHRvckVyciAvIDM0LCAtMS4wOCwgMS4wOCk7XG4gICAgcy5wbGFzbWFSYWRpYWxPZmZzZXQgKz0gKHRhcmdldE9mZnNldCAtIHMucGxhc21hUmFkaWFsT2Zmc2V0KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDIuOCk7XG5cbiAgICBjb25zdCBoZWF0U3RyZXNzID0gTWF0aC5tYXgoMCwgKHMudGVtcGVyYXR1cmVNQyAtIDEzNSkgLyA4NSkgKiAwLjIyO1xuICAgIGNvbnN0IGRlYnJpc1N0cmVzcyA9IChzLnR1bmdzdGVuRGVicmlzIC8gMTAwKSAqIDAuMjQ7XG4gICAgY29uc3QgdGFyZ2V0V2F2ZSA9IGNsYW1wKFxuICAgICAgMC4wNCArIChwb2xFcnIgLyA0MikgKiAwLjcyICsgTWF0aC5hYnMocy5wbGFzbWFSYWRpYWxPZmZzZXQpICogMC4yNSArIGhlYXRTdHJlc3MgKyBkZWJyaXNTdHJlc3MsXG4gICAgICAwLjAzLFxuICAgICAgMS4wXG4gICAgKTtcbiAgICBzLmluc3RhYmlsaXR5V2F2ZSArPSAodGFyZ2V0V2F2ZSAtIHMuaW5zdGFiaWxpdHlXYXZlKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDMuMCk7XG5cbiAgICAvLyBTdGFiaWxpdHkgcGVyY2VudGFnZSAoMC4uMTAwKVxuICAgIGNvbnN0IHJhd1N0YWJpbGl0eSA9XG4gICAgICAxMDAgLVxuICAgICAgTWF0aC5hYnModG9yRXJyKSAqIDEuMTUgLVxuICAgICAgcG9sRXJyICogMS4xNSAtXG4gICAgICBzLnR1bmdzdGVuRGVicmlzICogMC4zMiAtXG4gICAgICAocy53YWxsVG91Y2hpbmcgPyAxNiA6IDApO1xuICAgIHMuc3RhYmlsaXR5ICs9IChjbGFtcChyYXdTdGFiaWxpdHksIDAsIDEwMCkgLSBzLnN0YWJpbGl0eSkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA0LjApO1xuXG4gICAgLy8gMy4gV2FsbCBjb250YWN0IGRldGVjdGlvblxuICAgIGNvbnN0IG91dGVyUmVhY2ggPSBzLnBsYXNtYVJhZGlhbE9mZnNldCArIHMuaW5zdGFiaWxpdHlXYXZlICogMC40ODtcbiAgICBjb25zdCBpbm5lclJlYWNoID0gLXMucGxhc21hUmFkaWFsT2Zmc2V0ICsgcy5pbnN0YWJpbGl0eVdhdmUgKiAwLjQ4O1xuICAgIGNvbnN0IGNvbnRhY3RUaHJlc2hvbGQgPSAwLjc4O1xuICAgIGlmIChvdXRlclJlYWNoID4gY29udGFjdFRocmVzaG9sZCkge1xuICAgICAgcy53YWxsVG91Y2hpbmcgPSB0cnVlO1xuICAgICAgcy50b3VjaFNpZGUgPSAnb3V0ZXInO1xuICAgIH0gZWxzZSBpZiAoaW5uZXJSZWFjaCA+IGNvbnRhY3RUaHJlc2hvbGQpIHtcbiAgICAgIHMud2FsbFRvdWNoaW5nID0gdHJ1ZTtcbiAgICAgIHMudG91Y2hTaWRlID0gJ2lubmVyJztcbiAgICB9IGVsc2Uge1xuICAgICAgcy53YWxsVG91Y2hpbmcgPSBmYWxzZTtcbiAgICAgIHMudG91Y2hTaWRlID0gJ25vbmUnO1xuICAgIH1cblxuICAgIGlmIChzLndhbGxUb3VjaGluZykge1xuICAgICAgY29uc3QgcGVuZXRyYXRpb24gPSBNYXRoLm1heChvdXRlclJlYWNoLCBpbm5lclJlYWNoKSAtIGNvbnRhY3RUaHJlc2hvbGQ7XG4gICAgICBjb25zdCB0ZW1wRmFjdG9yID0gY2xhbXAocy50ZW1wZXJhdHVyZU1DIC8gMTAwLCAwLjM1LCAyLjApO1xuICAgICAgY29uc3QgZG1nUmF0ZSA9IChzLnR1dG9yaWFsQWN0aXZlID8gMi4wIDogOC41KSAqICgwLjQ1ICsgcGVuZXRyYXRpb24gKiAyLjIpICogdGVtcEZhY3RvcjtcbiAgICAgIHMud2FsbEludGVncml0eSA9IE1hdGgubWF4KDAsIHMud2FsbEludGVncml0eSAtIGRtZ1JhdGUgKiBjbGFtcGVkRHQpO1xuICAgICAgcy50dW5nc3RlbkRlYnJpcyA9IE1hdGgubWluKDEwMCwgcy50dW5nc3RlbkRlYnJpcyArICgxNCArIHBlbmV0cmF0aW9uICogMjQpICogY2xhbXBlZER0KTtcblxuICAgICAgLy8gRW1pdCB0dW5nc3RlbiBkZWJyaXMgc3BhcmtzXG4gICAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgTUFYX1BBUlRJQ0xFUyAmJiB0aGlzLm5leHRSYW5kKCkgPCAwLjgpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAga2luZDogJ2RlYnJpcycsXG4gICAgICAgICAgYW5nbGU6IHRoaXMubmV4dFJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICAgIHJhZGlhbE9mZnNldDogcy50b3VjaFNpZGUgPT09ICdvdXRlcicgPyAwLjkyIDogLTAuOTIsXG4gICAgICAgICAgYW5ndWxhclZlbDogKHRoaXMubmV4dFJhbmQoKSAtIDAuNSkgKiAxLjUsXG4gICAgICAgICAgcmFkaWFsVmVsOiAocy50b3VjaFNpZGUgPT09ICdvdXRlcicgPyAtMSA6IDEpICogKDAuMzUgKyB0aGlzLm5leHRSYW5kKCkgKiAwLjUpLFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMS4wICsgdGhpcy5uZXh0UmFuZCgpICogMC43LFxuICAgICAgICAgIHNpemU6IDMuMCArIHRoaXMubmV4dFJhbmQoKSAqIDEuOCxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLndhbGxTdHJpa2VTZnhDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMud2FsbFN0cmlrZVNmeENvb2xkb3duID0gMC40NTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25XYWxsU3RyaWtlPy4oKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU2xvdyBuYXR1cmFsIGRlYnJpcyBjbGVhcmFuY2Ugd2hlbiBjb25maW5lZFxuICAgICAgcy50dW5nc3RlbkRlYnJpcyA9IE1hdGgubWF4KDAsIHMudHVuZ3N0ZW5EZWJyaXMgLSAyLjQgKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIDQuIEQtVCBGdWVsIFJhdGlvIGRyaWZ0IChvbmNlIHVubG9ja2VkKVxuICAgIGlmIChzLnVubG9ja2VkLmR0TWl4ZXIgJiYgcy5xRmFjdG9yID4gMC40KSB7XG4gICAgICBjb25zdCBkcmlmdERpciA9IE1hdGguc2luKHMuZWxhcHNlZCAqIDAuMTkpID49IDAgPyAxIDogLTE7XG4gICAgICBzLmNvbnRyb2xzLmR0UmF0aW8gPSBjbGFtcChzLmNvbnRyb2xzLmR0UmF0aW8gKyBkcmlmdERpciAqIDEuNDUgKiBjbGFtcGVkRHQsIDE1LCA4NSk7XG4gICAgfVxuXG4gICAgLy8gNS4gRnVzaW9uIFJlYWN0aXZpdHksIEFscGhhIEhlYXRpbmcsIFRlbXBlcmF0dXJlICYgUS1GYWN0b3JcbiAgICAvLyBELVQgcmVhY3Rpdml0eSBjdXJ2ZSBwZWFraW5nIGFyb3VuZCAxNTIgTSBcdTAwQjBDXG4gICAgY29uc3QgdERpZmYgPSAocy50ZW1wZXJhdHVyZU1DIC0gMTUyKSAvIDU2O1xuICAgIGNvbnN0IHRlbXBDdXJ2ZSA9XG4gICAgICBzLnRlbXBlcmF0dXJlTUMgPCAzNVxuICAgICAgICA/IDBcbiAgICAgICAgOiBjbGFtcChNYXRoLmV4cCgtMC41ICogdERpZmYgKiB0RGlmZikgKiBjbGFtcCgocy50ZW1wZXJhdHVyZU1DIC0gMzUpIC8gNTUsIDAsIDEpLCAwLCAxKTtcblxuICAgIGNvbnN0IGZUID0gcy5jb250cm9scy5kdFJhdGlvIC8gMTAwO1xuICAgIGNvbnN0IGZEID0gMSAtIGZUO1xuICAgIGNvbnN0IGR0TWl4RmFjdG9yID0gY2xhbXAoNCAqIGZEICogZlQsIDAuMjUsIDEuMCk7IC8vIDEuMCBhdCA1MC81MFxuXG4gICAgY29uc3QgY29uZmluZW1lbnRGYWN0b3IgPSBNYXRoLnBvdyhjbGFtcChzLnN0YWJpbGl0eSAvIDEwMCwgMC4wNSwgMSksIDEuMjUpO1xuICAgIGNvbnN0IHB1cml0eUZhY3RvciA9IGNsYW1wKDEgLSBzLnR1bmdzdGVuRGVicmlzICogMC4wMDY1IC0gcy5oZWxpdW1Bc2ggKiAwLjAwNTUsIDAuMTUsIDEuMCk7XG5cbiAgICBjb25zdCBmdXNpb25Qb3dlck1XID0gdGVtcEN1cnZlICogZHRNaXhGYWN0b3IgKiBjb25maW5lbWVudEZhY3RvciAqIHB1cml0eUZhY3RvciAqIDE5NTtcbiAgICBjb25zdCBiZWFtUG93ZXJNVyA9IHMuY29udHJvbHMubmV1dHJhbEJlYW0gKiAxLjE1O1xuICAgIGNvbnN0IGFscGhhU2VsZkhlYXRNVyA9IGZ1c2lvblBvd2VyTVcgKiAwLjI0O1xuXG4gICAgLy8gVGVtcGVyYXR1cmUgZXZvbHV0aW9uXG4gICAgY29uc3QgY29vbGluZ0xvc3MgPVxuICAgICAgKHMudGVtcGVyYXR1cmVNQyAtIDE4KSAqICgwLjIyICsgKDEgLSBzLnN0YWJpbGl0eSAvIDEwMCkgKiAwLjQ1ICsgcy50dW5nc3RlbkRlYnJpcyAqIDAuMDA3NSk7XG4gICAgY29uc3QgaGVhdGluZ0dhaW4gPSBiZWFtUG93ZXJNVyAqIDAuNTIgKyBhbHBoYVNlbGZIZWF0TVcgKiAwLjQyO1xuICAgIHMudGVtcGVyYXR1cmVNQyA9IGNsYW1wKHMudGVtcGVyYXR1cmVNQyArIChoZWF0aW5nR2FpbiAtIGNvb2xpbmdMb3NzKSAqIGNsYW1wZWREdCAqIDAuNTUsIDE1LCAyMjApO1xuXG4gICAgLy8gUSA9IEZ1c2lvbiBQb3dlciBPdXQgLyBIZWF0aW5nIFBvd2VyIEluXG4gICAgY29uc3QgZGVub21NVyA9IE1hdGgubWF4KDE4LCBiZWFtUG93ZXJNVyk7XG4gICAgY29uc3QgcmF3USA9IGZ1c2lvblBvd2VyTVcgLyBkZW5vbU1XO1xuICAgIHMucUZhY3RvciArPSAocmF3USAtIHMucUZhY3RvcikgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAzLjUpO1xuICAgIGlmIChzLnFGYWN0b3IgPiBzLnBlYWtRKSB7XG4gICAgICBzLnBlYWtRID0gcy5xRmFjdG9yO1xuICAgIH1cblxuICAgIC8vIExhd3NvbiBUcmlwbGUgUHJvZHVjdCAobiAqIFQgKiB0YXVfRSkgaW4gMTBeMjEga2VWKnMvbV4zXG4gICAgY29uc3QgdGF1RSA9IDAuNCArIGNvbmZpbmVtZW50RmFjdG9yICogcHVyaXR5RmFjdG9yICogMi4yO1xuICAgIGNvbnN0IHRlbXBLZVYgPSBzLnRlbXBlcmF0dXJlTUMgLyAxMS42O1xuICAgIGNvbnN0IGRlbnNpdHkgPSAwLjggKyAocy5jb250cm9scy50b3JvaWRhbEZpZWxkIC8gMTAwKSAqIDAuNjU7XG4gICAgY29uc3QgcmF3TGF3c29uID0gKGRlbnNpdHkgKiB0ZW1wS2VWICogdGF1RSkgLyAxMC41O1xuICAgIHMubGF3c29uUHJvZHVjdCArPSAocmF3TGF3c29uIC0gcy5sYXdzb25Qcm9kdWN0KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDMuMCk7XG5cbiAgICAvLyA2LiBFbmVyZ3kgUmVzZXJ2ZXMsIENsZWFuIFBvd2VyIFNjb3JlICYgSGVsaXVtIEFzaFxuICAgIGlmIChzLnFGYWN0b3IgPj0gMS4wKSB7XG4gICAgICBzLmlnbml0aW9uU2Vjb25kcyArPSBjbGFtcGVkRHQ7XG4gICAgICB0aGlzLmlnbml0aW9uSG9sZFRpbWVyICs9IGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IG5ldE1XID0gTWF0aC5tYXgoOCwgZnVzaW9uUG93ZXJNVyAtIGJlYW1Qb3dlck1XICogMC41KTtcbiAgICAgIHMuZW5lcmd5UmVzZXJ2ZXMgPSBNYXRoLm1pbigyMDAsIHMuZW5lcmd5UmVzZXJ2ZXMgKyBuZXRNVyAqIDAuMDg1ICogY2xhbXBlZER0KTtcbiAgICAgIHMuc2NvcmUgKz0gbmV0TVcgKiAwLjE4ICogY2xhbXBlZER0O1xuICAgIH0gZWxzZSBpZiAoZnVzaW9uUG93ZXJNVyA+IDEwKSB7XG4gICAgICB0aGlzLmlnbml0aW9uSG9sZFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5pZ25pdGlvbkhvbGRUaW1lciAtIGNsYW1wZWREdCAqIDAuNSk7XG4gICAgICBzLmVuZXJneVJlc2VydmVzID0gTWF0aC5taW4oMjAwLCBzLmVuZXJneVJlc2VydmVzICsgZnVzaW9uUG93ZXJNVyAqIDAuMDI1ICogY2xhbXBlZER0KTtcbiAgICAgIHMuc2NvcmUgKz0gZnVzaW9uUG93ZXJNVyAqIDAuMDUgKiBjbGFtcGVkRHQ7XG4gICAgfVxuXG4gICAgLy8gSGVsaXVtIGFzaCBidWlsZHVwIG9uY2UgZGl2ZXJ0b3IgaXMgdW5sb2NrZWRcbiAgICBpZiAocy51bmxvY2tlZC5kaXZlcnRvciAmJiBmdXNpb25Qb3dlck1XID4gMjApIHtcbiAgICAgIHMuaGVsaXVtQXNoID0gTWF0aC5taW4oMTAwLCBzLmhlbGl1bUFzaCArIChmdXNpb25Qb3dlck1XIC8gMTk1KSAqIDQuMiAqIGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgLy8gTGl2ZXMgZGVyaXZlZCBmcm9tIHdhbGwgaW50ZWdyaXR5IHRpZXJzXG4gICAgcy5saXZlcyA9IHMud2FsbEludGVncml0eSA+IDY2ID8gMyA6IHMud2FsbEludGVncml0eSA+IDMzID8gMiA6IHMud2FsbEludGVncml0eSA+IDAgPyAxIDogMDtcblxuICAgIC8vIDcuIEVkdWNhdGlvbmFsIENvbmNlcHQgVHJpZ2dlcnMgJiBUb29sIFVubG9ja3NcbiAgICBpZiAoIXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIGlmIChzLmluc3RhYmlsaXR5V2F2ZSA+IDAuNDIgJiYgIXMuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCdmaXJzdF9pbnN0YWJpbGl0eScpKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2ZpcnN0X2luc3RhYmlsaXR5Jyk7XG4gICAgICB9IGVsc2UgaWYgKHMud2FsbFRvdWNoaW5nICYmICFzLnNlZW5Db25jZXB0cy5pbmNsdWRlcygnd2FsbF9jb250YWN0JykpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnd2FsbF9jb250YWN0Jyk7XG4gICAgICB9IGVsc2UgaWYgKFxuICAgICAgICBzLndhbGxJbnRlZ3JpdHkgPCA4MiAmJlxuICAgICAgICBzLmVuZXJneVJlc2VydmVzID49IDM1ICYmXG4gICAgICAgICFzLnNlZW5Db25jZXB0cy5pbmNsdWRlcygnYm9yb25pemF0aW9uX3JlYWR5JylcbiAgICAgICkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdib3Jvbml6YXRpb25fcmVhZHknKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5pZ25pdGlvbkhvbGRUaW1lciA+PSAwLjggJiYgIXMudW5sb2NrZWQuZGl2ZXJ0b3IpIHtcbiAgICAgICAgcy51bmxvY2tlZC5kaXZlcnRvciA9IHRydWU7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2lnbml0aW9uX3ExJyk7XG4gICAgICB9IGVsc2UgaWYgKHMuc2NvcmUgPj0gMTIwICYmICFzLnVubG9ja2VkLmR0TWl4ZXIpIHtcbiAgICAgICAgcy51bmxvY2tlZC5kdE1peGVyID0gdHJ1ZTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgndW5sb2NrX2R0X3JhdGlvJyk7XG4gICAgICB9IGVsc2UgaWYgKHMuc2NvcmUgPj0gMzIwICYmICFzLnVubG9ja2VkLmxhd3NvblJlYWRvdXQpIHtcbiAgICAgICAgcy51bmxvY2tlZC5sYXdzb25SZWFkb3V0ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgndW5sb2NrX2xhd3NvbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDguIENoZWNrIEdhbWUgT3ZlciAoVHVuZ3N0ZW4gd2FsbCBicmVhY2gpXG4gICAgaWYgKHMud2FsbEludGVncml0eSA8PSAwKSB7XG4gICAgICBzLndhbGxJbnRlZ3JpdHkgPSAwO1xuICAgICAgcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgcy5nYW1lT3ZlclJlYXNvbiA9XG4gICAgICAgICdVbmNvbnRyb2xsZWQgcGxhc21hIGNvbnRhY3QgZXJvZGVkIHRoZSB0dW5nc3RlbiBhcm1vciB0byAwJS4gQW4gYXV0b21hdGljIEVtZXJnZW5jeSBNYWduZXRpYyBRdWVuY2ggc2h1dCBkb3duIHRoZSByZWFjdG9yIHRvIHByb3RlY3QgdGhlIGZhY2lsaXR5Lic7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblF1ZW5jaD8uKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkdhbWVPdmVyPy4oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyA5LiBVcGRhdGUgcGFydGljbGVzICYgZnVzaW9uIGNvbGxpc2lvbiBidXJzdHNcbiAgICBjb25zdCBmdXNpb25JbnRlbnNpdHkgPSBjbGFtcChmdXNpb25Qb3dlck1XIC8gMTQwLCAwLCAxLjMpO1xuICAgIHRoaXMuc3RlcFBhcnRpY2xlcyhjbGFtcGVkRHQsIGZ1c2lvbkludGVuc2l0eSk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBQYXJ0aWNsZXMoZHQ6IG51bWJlciwgZnVzaW9uSW50ZW5zaXR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBjb25zdCBzcGVlZE11bHQgPSAwLjY1ICsgKHMudGVtcGVyYXR1cmVNQyAvIDE1MCkgKiAxLjQ1O1xuXG4gICAgLy8gU3Bhd24gZnVzaW9uIGJ1cnN0cyAmIGhlbGl1bSBhc2ggcHJvcG9ydGlvbmFsbHkgdG8gZnVzaW9uIGludGVuc2l0eVxuICAgIHRoaXMuZnVzaW9uU3Bhd25BY2N1bSArPSBmdXNpb25JbnRlbnNpdHkgKiBkdCAqIDcuNTtcbiAgICB3aGlsZSAodGhpcy5mdXNpb25TcGF3bkFjY3VtID49IDEpIHtcbiAgICAgIHRoaXMuZnVzaW9uU3Bhd25BY2N1bSAtPSAxO1xuICAgICAgY29uc3QgYW5nbGUgPSB0aGlzLm5leHRSYW5kKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHJhZGlhbCA9IHMucGxhc21hUmFkaWFsT2Zmc2V0ICogMC42ICsgKHRoaXMubmV4dFJhbmQoKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgaWYgKHRoaXMuYnVyc3RzLmxlbmd0aCA8IE1BWF9CVVJTVFMpIHtcbiAgICAgICAgdGhpcy5idXJzdHMucHVzaCh7XG4gICAgICAgICAgYW5nbGUsXG4gICAgICAgICAgcmFkaWFsT2Zmc2V0OiBjbGFtcChyYWRpYWwsIC0wLjg1LCAwLjg1KSxcbiAgICAgICAgICBhZ2U6IDAsXG4gICAgICAgICAgbWF4QWdlOiAwLjQ1ICsgdGhpcy5uZXh0UmFuZCgpICogMC4yNSxcbiAgICAgICAgICByYWRpdXM6IDggKyBmdXNpb25JbnRlbnNpdHkgKiAxMixcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgTUFYX1BBUlRJQ0xFUyAmJiB0aGlzLm5leHRSYW5kKCkgPCAwLjY1KSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIGtpbmQ6ICdoZWxpdW0nLFxuICAgICAgICAgIGFuZ2xlLFxuICAgICAgICAgIHJhZGlhbE9mZnNldDogY2xhbXAocmFkaWFsLCAtMC44NSwgMC44NSksXG4gICAgICAgICAgYW5ndWxhclZlbDogMC40NSArIHRoaXMubmV4dFJhbmQoKSAqIDAuNSxcbiAgICAgICAgICByYWRpYWxWZWw6ICh0aGlzLm5leHRSYW5kKCkgPiAwLjUgPyAxIDogLTEpICogMC4xMixcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDIuNiArIHRoaXMubmV4dFJhbmQoKSAqIDEuNCxcbiAgICAgICAgICBzaXplOiAzLjEgKyB0aGlzLm5leHRSYW5kKCkgKiAxLjQsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgaWYgKHMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25GdXNpb25CdXJzdD8uKGZ1c2lvbkludGVuc2l0eSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBidXJzdHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5idXJzdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuYnVyc3RzW2ldLmFnZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLmJ1cnN0c1tpXS5hZ2UgPj0gdGhpcy5idXJzdHNbaV0ubWF4QWdlKSB7XG4gICAgICAgIHRoaXMuYnVyc3RzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgaWYgKHAua2luZCA9PT0gJ2RldXRlcml1bScgfHwgcC5raW5kID09PSAndHJpdGl1bScpIHtcbiAgICAgICAgcC5hbmdsZSA9IChwLmFuZ2xlICsgcC5hbmd1bGFyVmVsICogc3BlZWRNdWx0ICogZHQpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgICAgLy8gUHVsbCBnZW50bHkgdG93YXJkIHBsYXNtYSBjZW50ZXIgKyB3YXZlXG4gICAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbihwLmFuZ2xlICogMyAtIHMuZWxhcHNlZCAqIDUpICogcy5pbnN0YWJpbGl0eVdhdmUgKiAwLjMyO1xuICAgICAgICBjb25zdCB0YXJnZXRSID0gY2xhbXAocy5wbGFzbWFSYWRpYWxPZmZzZXQgKiAwLjY1ICsgd2F2ZSwgLTAuODgsIDAuODgpO1xuICAgICAgICBwLnJhZGlhbE9mZnNldCArPSAodGFyZ2V0UiAtIHAucmFkaWFsT2Zmc2V0KSAqIGR0ICogMS42ICsgKHRoaXMubmV4dFJhbmQoKSAtIDAuNSkgKiAwLjA0O1xuICAgICAgICBwLnJhZGlhbE9mZnNldCA9IGNsYW1wKHAucmFkaWFsT2Zmc2V0LCAtMC45MiwgMC45Mik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICAgIHAuYW5nbGUgPSAocC5hbmdsZSArIHAuYW5ndWxhclZlbCAqIGR0KSAlIChNYXRoLlBJICogMik7XG4gICAgICAgIHAucmFkaWFsT2Zmc2V0ID0gY2xhbXAocC5yYWRpYWxPZmZzZXQgKyBwLnJhZGlhbFZlbCAqIGR0LCAtMC45NiwgMC45Nik7XG4gICAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFRva2FtYWtBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBUb2thbWFrSHVkIH0gZnJvbSAnLi9odWQnO1xuaW1wb3J0IHsgVG9rYW1ha1JlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBUb2thbWFrU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBDb250cm9sc1N0YXRlLCBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3Rva2FtYWtfcmVjb3Jkc192MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZWRQcm9ncmVzcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0UTogMCxcbiAgYmVzdElnbml0aW9uU2Vjb25kczogMCxcbiAgdW5sb2NrZWRDb25jZXB0czogW10sXG59O1xuXG5hc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPFNhdmVkUHJvZ3Jlc3M+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz4gfCBudWxsPihTVE9SQUdFX0tFWSwgbnVsbCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCB1bmxvY2tlZENvbmNlcHRzOiBbXSB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIHJhdy5iZXN0U2NvcmUhKSA6IDAsXG4gICAgYmVzdFE6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFEpID8gTWF0aC5tYXgoMCwgcmF3LmJlc3RRISkgOiAwLFxuICAgIGJlc3RJZ25pdGlvblNlY29uZHM6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdElnbml0aW9uU2Vjb25kcylcbiAgICAgID8gTWF0aC5tYXgoMCwgcmF3LmJlc3RJZ25pdGlvblNlY29uZHMhKVxuICAgICAgOiAwLFxuICAgIHVubG9ja2VkQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkQ29uY2VwdHMpID8gcmF3LnVubG9ja2VkQ29uY2VwdHMgOiBbXSxcbiAgfTtcbn1cblxuY2xhc3MgVG9rYW1ha0FwcCB7XG4gIHByaXZhdGUgc2ltOiBUb2thbWFrU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSByZW5kZXJlcjogVG9rYW1ha1JlbmRlcmVyO1xuICBwcml2YXRlIGF1ZGlvOiBUb2thbWFrQXVkaW87XG4gIHByaXZhdGUgaHVkOiBUb2thbWFrSHVkO1xuICBwcml2YXRlIHNhdmVkOiBTYXZlZFByb2dyZXNzID0geyAuLi5ERUZBVUxUX1NBVkUsIHVubG9ja2VkQ29uY2VwdHM6IFtdIH07XG4gIHByaXZhdGUga2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIG5vdGVzT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZSA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZEJ0bkxhdGNoID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgIGlmICghY2FudmFzKSB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI2dhbWUtY2FudmFzJyk7XG5cbiAgICB0aGlzLmF1ZGlvID0gbmV3IFRva2FtYWtBdWRpbygpO1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgVG9rYW1ha1JlbmRlcmVyKGNhbnZhcyk7XG5cbiAgICB0aGlzLnNpbSA9IG5ldyBUb2thbWFrU2ltdWxhdGlvbih7XG4gICAgICBvbkNvbmNlcHRUcmlnZ2VyOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheU1pbGVzdG9uZSgpO1xuICAgICAgICB0aGlzLnBlcnNpc3RSZWNvcmRzKCk7XG4gICAgICB9LFxuICAgICAgb25GdXNpb25CdXJzdDogKGludGVuc2l0eSkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlGdXNpb25DaGltZShpbnRlbnNpdHkpO1xuICAgICAgfSxcbiAgICAgIG9uV2FsbFN0cmlrZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlXYWxsU3RyaWtlKCk7XG4gICAgICB9LFxuICAgICAgb25Cb3Jvbml6ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCb3Jvbml6YXRpb24oKTtcbiAgICAgIH0sXG4gICAgICBvblF1ZW5jaDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlRdWVuY2goKTtcbiAgICAgIH0sXG4gICAgICBvbkRpdmVydG9yOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheURpdmVydG9yKCk7XG4gICAgICB9LFxuICAgICAgb25HYW1lT3ZlcjogKCkgPT4ge1xuICAgICAgICB0aGlzLnBlcnNpc3RSZWNvcmRzKCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5odWQgPSBuZXcgVG9rYW1ha0h1ZCh7XG4gICAgICBvblN0YXJ0OiAoc2tpcFR1dG9yaWFsKSA9PiB0aGlzLnN0YXJ0R2FtZShza2lwVHV0b3JpYWwpLFxuICAgICAgb25SZXN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSh0cnVlKSxcbiAgICAgIG9uQ29udHJvbENoYW5nZTogKGtleSwgdmFsdWUpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNpbS5zZXRDb250cm9sKGtleSwgdmFsdWUpO1xuICAgICAgfSxcbiAgICAgIG9uQm9yb25pemU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNpbS50cmlnZ2VyQm9yb25pemF0aW9uKCk7XG4gICAgICB9LFxuICAgICAgb25RdWVuY2g6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNpbS50cmlnZ2VyUXVlbmNoKCk7XG4gICAgICB9LFxuICAgICAgb25EaXZlcnRvcjogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2ltLnRyaWdnZXJEaXZlcnRvcigpO1xuICAgICAgfSxcbiAgICAgIG9uVHV0b3JpYWxOZXh0OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICBpZiAodGhpcy5zaW0uc3RhdGUudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgICB0aGlzLnNpbS5zdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2ltLnN0YXRlLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25UdXRvcmlhbFNraXA6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2ltLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgb25Db25jZXB0Q2xvc2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLnNpbS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgICB9LFxuICAgICAgb25Ob3Rlc09wZW5DaGFuZ2U6IChvcGVuKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5ub3Rlc09wZW4gPSBvcGVuO1xuICAgICAgICBpZiAob3Blbikge1xuICAgICAgICAgIHRoaXMuaHVkLnJlYnVpbGRMYWJOb3Rlcyh0aGlzLnNpbS5zdGF0ZSk7XG4gICAgICAgICAgdGhpcy5zaW0uc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgfSBlbHNlIGlmICghdGhpcy5zaW0uc3RhdGUucGVuZGluZ0NvbmNlcHQpIHtcbiAgICAgICAgICB0aGlzLnNpbS5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLnNldE11dGVMYWJlbCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgdGhpcy5odWQucmVidWlsZExhYk5vdGVzKHRoaXMuc2ltLnN0YXRlKTtcblxuICAgIHRoaXMuYmluZEdsb2JhbElucHV0cygpO1xuICAgIHRoaXMuZXhwb3NlV2luZG93SGFuZGxlKCk7XG4gICAgdm9pZCB0aGlzLmluaXRQZXJzaXN0ZW5jZSgpO1xuXG4gICAgLy8gV2FpdCBmb3IgZm9udHMgd2l0aG91dCBibG9ja2luZyBpbml0aWFsIHJlbmRlclxuICAgIHZvaWQgZG9jdW1lbnQuZm9udHM/LnJlYWR5Py50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc2ltLnN0YXRlLCB0aGlzLnNpbS5wYXJ0aWNsZXMsIHRoaXMuc2ltLmJ1cnN0cyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBpbml0UGVyc2lzdGVuY2UoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5zYXZlZCA9IGF3YWl0IGh5ZHJhdGVTYXZlKCk7XG4gICAgdGhpcy5odWQuc2V0QmVzdFJlY29yZCh0aGlzLnNhdmVkKTtcbiAgICByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLnVwZGF0ZVNhdmVkRnJvbVN0YXRlKCk7XG4gICAgICAgIHJldHVybiB7IFtTVE9SQUdFX0tFWV06IHRoaXMuc2F2ZWQgfTtcbiAgICAgIH0sXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTYXZlZEZyb21TdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc3RhdGU7XG4gICAgdGhpcy5zYXZlZC5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVkLmJlc3RTY29yZSwgTWF0aC5yb3VuZChzLnNjb3JlKSk7XG4gICAgdGhpcy5zYXZlZC5iZXN0USA9IE1hdGgubWF4KHRoaXMuc2F2ZWQuYmVzdFEsIE51bWJlcihzLnBlYWtRLnRvRml4ZWQoMikpKTtcbiAgICB0aGlzLnNhdmVkLmJlc3RJZ25pdGlvblNlY29uZHMgPSBNYXRoLm1heChcbiAgICAgIHRoaXMuc2F2ZWQuYmVzdElnbml0aW9uU2Vjb25kcyxcbiAgICAgIE51bWJlcihzLmlnbml0aW9uU2Vjb25kcy50b0ZpeGVkKDEpKVxuICAgICk7XG4gICAgY29uc3QgbWVyZ2VkID0gbmV3IFNldChbLi4udGhpcy5zYXZlZC51bmxvY2tlZENvbmNlcHRzLCAuLi5zLnNlZW5Db25jZXB0c10pO1xuICAgIHRoaXMuc2F2ZWQudW5sb2NrZWRDb25jZXB0cyA9IEFycmF5LmZyb20obWVyZ2VkKTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFJlY29yZHMoKTogdm9pZCB7XG4gICAgdGhpcy51cGRhdGVTYXZlZEZyb21TdGF0ZSgpO1xuICAgIHRoaXMuaHVkLnNldEJlc3RSZWNvcmQodGhpcy5zYXZlZCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHRoaXMuc2F2ZWQpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZShza2lwVHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5ub3Rlc09wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnNpbS5zdGFydE5ld1J1bihza2lwVHV0b3JpYWwpO1xuICAgIHRoaXMuaHVkLnJlYnVpbGRMYWJOb3Rlcyh0aGlzLnNpbS5zdGF0ZSk7XG4gICAgdGhpcy5odWQuc3luYyh0aGlzLnNpbS5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRHbG9iYWxJbnB1dHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgY29uc3QgY29kZSA9IGUuY29kZTtcbiAgICAgIHRoaXMua2V5cy5hZGQoY29kZSk7XG5cbiAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGNvZGUgPT09ICdFbnRlcicgfHwgY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZShmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLnBlbmRpbmdDb25jZXB0ICYmIChjb2RlID09PSAnRW50ZXInIHx8IGNvZGUgPT09ICdTcGFjZScgfHwgY29kZSA9PT0gJ0VzY2FwZScpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLnNpbS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGNvZGUgPT09ICdFbnRlcicgfHwgY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSh0cnVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLnN0YXRlLnBhdXNlZCkge1xuICAgICAgICBpZiAoY29kZSA9PT0gJ0tleUInKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc2ltLnRyaWdnZXJCb3Jvbml6YXRpb24oKTtcbiAgICAgICAgfSBlbHNlIGlmIChjb2RlID09PSAnS2V5WCcpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5zaW0udHJpZ2dlclF1ZW5jaCgpO1xuICAgICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnNpbS50cmlnZ2VyRGl2ZXJ0b3IoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgKGUpID0+IHtcbiAgICAgIHRoaXMua2V5cy5kZWxldGUoZS5jb2RlKTtcbiAgICB9KTtcblxuICAgIC8vIEZpcnN0LWdlc3R1cmUgYXVkaW8gdW5sb2NrIG9uIGFueSBwb2ludGVyIGludGVyYWN0aW9uXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgICAncG9pbnRlcmRvd24nLFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB9LFxuICAgICAgeyBwYXNzaXZlOiB0cnVlIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUNvbnRpbnVvdXNJbnB1dHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5zdGF0ZS5wYXVzZWQpIHJldHVybjtcblxuICAgIGNvbnN0IHJhdGUgPSAzOCAqIGR0O1xuICAgIGNvbnN0IGMgPSB0aGlzLnNpbS5zdGF0ZS5jb250cm9scztcblxuICAgIC8vIEtleWJvYXJkIHN0ZWVyaW5nIG9mIGNvaWxzICYgaGVhdGVyXG4gICAgaWYgKHRoaXMua2V5cy5oYXMoJ0Fycm93TGVmdCcpIHx8IHRoaXMua2V5cy5oYXMoJ0tleUEnKSkge1xuICAgICAgdGhpcy5zaW0uc2V0Q29udHJvbCgndG9yb2lkYWxGaWVsZCcsIGMudG9yb2lkYWxGaWVsZCAtIHJhdGUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5rZXlzLmhhcygnQXJyb3dSaWdodCcpIHx8IHRoaXMua2V5cy5oYXMoJ0tleUQnKSkge1xuICAgICAgdGhpcy5zaW0uc2V0Q29udHJvbCgndG9yb2lkYWxGaWVsZCcsIGMudG9yb2lkYWxGaWVsZCArIHJhdGUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5rZXlzLmhhcygnQXJyb3dEb3duJykgfHwgdGhpcy5rZXlzLmhhcygnS2V5UycpKSB7XG4gICAgICB0aGlzLnNpbS5zZXRDb250cm9sKCdwb2xvaWRhbEZpZWxkJywgYy5wb2xvaWRhbEZpZWxkIC0gcmF0ZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmtleXMuaGFzKCdBcnJvd1VwJykgfHwgdGhpcy5rZXlzLmhhcygnS2V5VycpKSB7XG4gICAgICB0aGlzLnNpbS5zZXRDb250cm9sKCdwb2xvaWRhbEZpZWxkJywgYy5wb2xvaWRhbEZpZWxkICsgcmF0ZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmtleXMuaGFzKCdLZXlRJykpIHtcbiAgICAgIHRoaXMuc2ltLnNldENvbnRyb2woJ25ldXRyYWxCZWFtJywgYy5uZXV0cmFsQmVhbSAtIHJhdGUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5rZXlzLmhhcygnS2V5RScpKSB7XG4gICAgICB0aGlzLnNpbS5zZXRDb250cm9sKCduZXV0cmFsQmVhbScsIGMubmV1dHJhbEJlYW0gKyByYXRlKTtcbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzICYmIHBhZHNbMF07XG4gICAgaWYgKHBhZCkge1xuICAgICAgY29uc3QgZGVhZHpvbmUgPSAwLjI7XG4gICAgICBjb25zdCBheDAgPSBNYXRoLmFicyhwYWQuYXhlc1swXSA/PyAwKSA+IGRlYWR6b25lID8gcGFkLmF4ZXNbMF0gOiAwO1xuICAgICAgY29uc3QgYXgxID0gTWF0aC5hYnMocGFkLmF4ZXNbMV0gPz8gMCkgPiBkZWFkem9uZSA/IHBhZC5heGVzWzFdIDogMDtcbiAgICAgIGNvbnN0IGF4MyA9IE1hdGguYWJzKHBhZC5heGVzWzNdID8/IDApID4gZGVhZHpvbmUgPyBwYWQuYXhlc1szXSA6IDA7XG4gICAgICBpZiAoYXgwICE9PSAwKSB0aGlzLnNpbS5zZXRDb250cm9sKCd0b3JvaWRhbEZpZWxkJywgYy50b3JvaWRhbEZpZWxkICsgYXgwICogcmF0ZSk7XG4gICAgICBpZiAoYXgxICE9PSAwKSB0aGlzLnNpbS5zZXRDb250cm9sKCdwb2xvaWRhbEZpZWxkJywgYy5wb2xvaWRhbEZpZWxkIC0gYXgxICogcmF0ZSk7XG4gICAgICBpZiAoYXgzICE9PSAwKSB0aGlzLnNpbS5zZXRDb250cm9sKCduZXV0cmFsQmVhbScsIGMubmV1dHJhbEJlYW0gLSBheDMgKiByYXRlKTtcblxuICAgICAgY29uc3QgaGFuZGxlQnRuID0gKGlkeDogbnVtYmVyLCBmbjogKCkgPT4gdm9pZCk6IHZvaWQgPT4ge1xuICAgICAgICBjb25zdCBwcmVzc2VkID0gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICAgICAgaWYgKHByZXNzZWQgJiYgIXRoaXMuZ2FtZXBhZEJ0bkxhdGNoLmhhcyhpZHgpKSB7XG4gICAgICAgICAgdGhpcy5nYW1lcGFkQnRuTGF0Y2guYWRkKGlkeCk7XG4gICAgICAgICAgZm4oKTtcbiAgICAgICAgfSBlbHNlIGlmICghcHJlc3NlZCkge1xuICAgICAgICAgIHRoaXMuZ2FtZXBhZEJ0bkxhdGNoLmRlbGV0ZShpZHgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgaGFuZGxlQnRuKDAsICgpID0+IHRoaXMuc2ltLnRyaWdnZXJCb3Jvbml6YXRpb24oKSk7IC8vIEFcbiAgICAgIGhhbmRsZUJ0bigxLCAoKSA9PiB0aGlzLnNpbS50cmlnZ2VyUXVlbmNoKCkpOyAvLyBCXG4gICAgICBoYW5kbGVCdG4oMywgKCkgPT4gdGhpcy5zaW0udHJpZ2dlckRpdmVydG9yKCkpOyAvLyBZXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0VGltZSkgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VGltZSA9IG5vdztcblxuICAgIHRoaXMuYXBwbHlDb250aW51b3VzSW5wdXRzKGR0KTtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZU1hZ25ldEh1bShcbiAgICAgIHMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXMucGF1c2VkICYmIHMucXVlbmNoVGltZXIgPD0gMCxcbiAgICAgIHMuY29udHJvbHMudG9yb2lkYWxGaWVsZCxcbiAgICAgIHMuaW5zdGFiaWxpdHlXYXZlLFxuICAgICAgcy53YWxsVG91Y2hpbmdcbiAgICApO1xuXG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIocywgdGhpcy5zaW0ucGFydGljbGVzLCB0aGlzLnNpbS5idXJzdHMpO1xuICAgIHRoaXMuaHVkLnN5bmMocyk7XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBleHBvc2VXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIGNvbnN0IHMgPSBzZWxmLnNpbS5zdGF0ZTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IHMuc2NyZWVuLFxuICAgICAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHMuc2NvcmUpLFxuICAgICAgICAgIGxpdmVzOiBzLmxpdmVzLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgdGVtcGVyYXR1cmVNQzogTnVtYmVyKHMudGVtcGVyYXR1cmVNQy50b0ZpeGVkKDEpKSxcbiAgICAgICAgICAgIHN0YWJpbGl0eTogTWF0aC5yb3VuZChzLnN0YWJpbGl0eSksXG4gICAgICAgICAgICBxRmFjdG9yOiBOdW1iZXIocy5xRmFjdG9yLnRvRml4ZWQoMikpLFxuICAgICAgICAgICAgd2FsbEludGVncml0eTogTWF0aC5yb3VuZChzLndhbGxJbnRlZ3JpdHkpLFxuICAgICAgICAgICAgZW5lcmd5UmVzZXJ2ZXM6IE1hdGgucm91bmQocy5lbmVyZ3lSZXNlcnZlcyksXG4gICAgICAgICAgfSxcbiAgICAgICAgICB0dXRvcmlhbEFjdGl2ZTogcy50dXRvcmlhbEFjdGl2ZSxcbiAgICAgICAgICBwYXVzZWQ6IHMucGF1c2VkLFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc2ltLnN0ZXAoc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlbmRlcmVyLnJlbmRlcihzZWxmLnNpbS5zdGF0ZSwgc2VsZi5zaW0ucGFydGljbGVzLCBzZWxmLnNpbS5idXJzdHMpO1xuICAgICAgICBzZWxmLmh1ZC5zeW5jKHNlbGYuc2ltLnN0YXRlKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5zaW0uc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIGlmICghc2VsZi5ub3Rlc09wZW4gJiYgIXNlbGYuc2ltLnN0YXRlLnBlbmRpbmdDb25jZXB0KSB7XG4gICAgICAgICAgc2VsZi5zaW0uc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBzdGFydChza2lwVHV0b3JpYWwgPSBmYWxzZSkge1xuICAgICAgICBzZWxmLnN0YXJ0R2FtZShza2lwVHV0b3JpYWwpO1xuICAgICAgfSxcbiAgICAgIHNldENvbnRyb2woa2V5OiBrZXlvZiBDb250cm9sc1N0YXRlLCB2YWx1ZTogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYuc2ltLnNldENvbnRyb2woa2V5LCB2YWx1ZSk7XG4gICAgICAgIHNlbGYuaHVkLnN5bmMoc2VsZi5zaW0uc3RhdGUpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJCb3Jvbml6YXRpb24oKSB7XG4gICAgICAgIHJldHVybiBzZWxmLnNpbS50cmlnZ2VyQm9yb25pemF0aW9uKCk7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlclF1ZW5jaCgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuc2ltLnRyaWdnZXJRdWVuY2goKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyRGl2ZXJ0b3IoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLnNpbS50cmlnZ2VyRGl2ZXJ0b3IoKTtcbiAgICAgIH0sXG4gICAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICAgIHNlbGYuc2ltLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICAgIHNlbGYuc2ltLnN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHNlbGYuaHVkLnN5bmMoc2VsZi5zaW0uc3RhdGUpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgVG9rYW1ha0FwcCgpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDtBQW9CQSxXQUFTLDZCQUNQLE1BQ0EsU0FDTTtBQUNOLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLHdCQUFrQixRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3JDLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQStCLEdBQUc7QUFDcEUsWUFBSSxNQUFNLE9BQVcsbUJBQWtCLEdBQUcsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxzQkFDYixNQUNBLFNBQ2U7QUFDZixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZixZQUFNLFVBQVUsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNuQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxZQUFNLFFBQVE7QUFBQSxRQUNaLE9BQU8sUUFBUSxJQUErQixFQUMzQyxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxNQUFNLE1BQVMsRUFDakMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFPTyxXQUFTLGlCQUNkLFVBQ0EsVUFBMkIsQ0FBQyxHQUNoQjtBQUNaLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLGNBQWMsQ0FBQyxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBTyxRQUFRLFdBQVcsT0FBTyxXQUFXO0FBQzFDLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxZQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxnQkFBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUlBLHFDQUE2QixNQUFNLE9BQU87QUFDMUMsZUFBTztBQUFBLE1BQ1QsR0FBRyxPQUFPO0FBQUEsSUFDWjtBQUVBLFFBQUksV0FBVztBQUNmLFVBQU0sTUFBTSxPQUFPLFdBQW1CO0FBQ3BDLFVBQUksU0FBVTtBQUNkLFVBQUk7QUFDRixjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsY0FBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQUEsTUFDM0MsU0FBUyxPQUFPO0FBQ2QsZ0JBQVEsTUFBTSx3QkFBd0IsS0FBSztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLGVBQWUsRUFBQyxRQUFRLE1BQU0sT0FBTTtBQUMxQyxVQUFNLE1BQU8sV0FBcUM7QUFDbEQsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFNBQUs7QUFBQSxNQUNIO0FBQUEsTUFDQSxNQUFNO0FBQ0osWUFBSSxLQUFLLG9CQUFvQixTQUFVLE1BQUssSUFBSSxrQkFBa0I7QUFBQSxNQUNwRTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsU0FBSyxpQkFBaUIsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsWUFBWTtBQUUxRSxVQUFNLGNBQWMsUUFBUSxjQUFjO0FBQzFDLFFBQUksUUFBK0M7QUFDbkQsUUFBSSxPQUFPLFNBQVMsV0FBVyxLQUFLLGNBQWMsR0FBRztBQUNuRCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQU0sV0FBVztBQUM1QyxjQUFRLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFNBQVM7QUFBQSxJQUMzRDtBQUVBLFdBQU8sTUFBTTtBQUNYLGlCQUFXO0FBQ1gsWUFBTSxNQUFNO0FBQ1osVUFBSSxVQUFVLEtBQU0sZUFBYyxLQUFLO0FBQUEsSUFDekM7QUFBQSxFQUNGOzs7QUN2TUEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMWJPLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCO0FBQUEsSUFDQSxTQUFnQztBQUFBLElBQ2hDLFVBQTJCO0FBQUEsSUFDM0IsWUFBWTtBQUFBLElBQ1osYUFBYTtBQUFBLElBQ2Isb0JBQW9CO0FBQUEsSUFDcEIsZ0JBQWdCO0FBQUEsSUFFeEIsY0FBYztBQUNaLFdBQUssVUFBVSxZQUFZO0FBQUEsUUFDekIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUNELFdBQUssS0FBSyxRQUFRO0FBQUEsSUFDcEI7QUFBQSxJQUVBLE1BQWMsVUFBeUI7QUFDckMsWUFBTSxNQUFNLE1BQU0sS0FBSyxRQUFRLEtBQUs7QUFBQSxRQUNsQyxLQUFLO0FBQUEsTUFDUCxDQUFDO0FBQ0QsV0FBSyxZQUFZLElBQUksT0FBTyxTQUFTLEtBQUs7QUFDMUMsVUFBSSxLQUFLLGFBQWEsS0FBSyxZQUFZO0FBQ3JDLGFBQUssUUFBUSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDdkU7QUFBQSxJQUNGO0FBQUEsSUFFTyxvQkFBMEI7QUFDL0IsV0FBSyxRQUFRLE9BQU87QUFDcEIsV0FBSyxjQUFjO0FBQ25CLFVBQUksQ0FBQyxLQUFLLFlBQVk7QUFDcEIsYUFBSyxhQUFhO0FBQ2xCLFlBQUksS0FBSyxXQUFXO0FBQ2xCLGVBQUssUUFBUSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsUUFDdkU7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFlBQU0sTUFBTSxLQUFLLFFBQVE7QUFDekIsWUFBTSxTQUFTLEtBQUssUUFBUTtBQUM1QixVQUFJLENBQUMsT0FBTyxDQUFDLFVBQVUsS0FBSyxPQUFRO0FBRXBDLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsWUFBTSxPQUFPLElBQUksV0FBVztBQUU1QixVQUFJLE9BQU87QUFDWCxVQUFJLFVBQVUsUUFBUTtBQUV0QixhQUFPLE9BQU87QUFDZCxhQUFPLFVBQVUsUUFBUTtBQUV6QixXQUFLLEtBQUssUUFBUTtBQUVsQixVQUFJLFFBQVEsTUFBTTtBQUNsQixhQUFPLFFBQVEsSUFBSTtBQUNuQixXQUFLLFFBQVEsTUFBTTtBQUNuQixVQUFJLE1BQU07QUFFVixXQUFLLFNBQVM7QUFDZCxXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRU8sZ0JBQ0wsUUFDQSxlQUNBLGlCQUNBLGNBQ007QUFDTixZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFVBQUksQ0FBQyxPQUFPLENBQUMsS0FBSyxVQUFVLENBQUMsS0FBSyxRQUFTO0FBQzNDLFlBQU0sTUFBTSxJQUFJO0FBRWhCLFVBQUksQ0FBQyxVQUFVLEtBQUssUUFBUSxRQUFRLEdBQUc7QUFDckMsYUFBSyxRQUFRLEtBQUssZ0JBQWdCLEdBQUcsS0FBSyxJQUFJO0FBQzlDO0FBQUEsTUFDRjtBQUVBLFlBQU0sV0FBVyxLQUFNLGdCQUFnQixNQUFPLEtBQUssa0JBQWtCO0FBQ3JFLFlBQU0sWUFBWSxRQUFRLGtCQUFrQjtBQUM1QyxXQUFLLE9BQU8sVUFBVSxnQkFBZ0IsVUFBVSxLQUFLLElBQUk7QUFDekQsV0FBSyxRQUFRLEtBQUssZ0JBQWdCLFdBQVcsS0FBSyxJQUFJO0FBR3RELFdBQUssa0JBQWtCLFFBQVEsaUJBQWlCLFlBQVksSUFBSSxJQUFJLEtBQUssZ0JBQWdCLEtBQUs7QUFDNUYsYUFBSyxnQkFBZ0IsWUFBWSxJQUFJO0FBQ3JDLGFBQUssaUJBQWlCLFlBQVk7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSyxRQUFRLFFBQVE7QUFBQSxJQUM5QjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxRQUFRLE9BQU87QUFDcEIsV0FBSyxRQUFRLFdBQVc7QUFDeEIsYUFBTyxLQUFLLFFBQVEsUUFBUTtBQUFBLElBQzlCO0FBQUEsSUFFTyxjQUFvQjtBQUN6QixZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFlBQU0sTUFBTSxLQUFLLFFBQVE7QUFDekIsVUFBSSxDQUFDLE9BQU8sQ0FBQyxPQUFPLEtBQUssUUFBUSxRQUFRLEVBQUc7QUFDNUMsWUFBTSxNQUFNLElBQUk7QUFDaEIsWUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLFlBQU0sSUFBSSxJQUFJLFdBQVc7QUFDekIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxVQUFVLGVBQWUsS0FBSyxHQUFHO0FBQ3JDLFVBQUksVUFBVSw2QkFBNkIsS0FBSyxNQUFNLEtBQUs7QUFDM0QsUUFBRSxLQUFLLGVBQWUsTUFBTSxHQUFHO0FBQy9CLFFBQUUsS0FBSyw2QkFBNkIsTUFBTyxNQUFNLEtBQUs7QUFDdEQsVUFBSSxRQUFRLENBQUM7QUFDYixRQUFFLFFBQVEsR0FBRztBQUNiLFVBQUksTUFBTSxHQUFHO0FBQ2IsVUFBSSxLQUFLLE1BQU0sSUFBSTtBQUFBLElBQ3JCO0FBQUEsSUFFTyxnQkFBZ0IsV0FBeUI7QUFDOUMsWUFBTSxRQUFRLFlBQVksSUFBSTtBQUM5QixVQUFJLFFBQVEsS0FBSyxvQkFBb0IsSUFBSztBQUMxQyxXQUFLLG9CQUFvQjtBQUV6QixZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFlBQU0sTUFBTSxLQUFLLFFBQVE7QUFDekIsVUFBSSxDQUFDLE9BQU8sQ0FBQyxPQUFPLEtBQUssUUFBUSxRQUFRLEVBQUc7QUFDNUMsWUFBTSxNQUFNLElBQUk7QUFFaEIsWUFBTSxRQUFRLENBQUMsUUFBUSxRQUFRLFFBQVEsUUFBUSxPQUFPO0FBQ3RELFlBQU0sT0FBTyxNQUFNLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxNQUFNLE1BQU0sQ0FBQztBQUUzRCxZQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsWUFBTSxJQUFJLElBQUksV0FBVztBQUN6QixVQUFJLE9BQU87QUFDWCxVQUFJLFVBQVUsZUFBZSxNQUFNLEdBQUc7QUFDdEMsVUFBSSxVQUFVLDZCQUE2QixPQUFPLE1BQU0sTUFBTSxJQUFJO0FBRWxFLFlBQU0sTUFBTSxLQUFLLElBQUksTUFBTSxPQUFPLFlBQVksSUFBSTtBQUNsRCxRQUFFLEtBQUssZUFBZSxNQUFPLEdBQUc7QUFDaEMsUUFBRSxLQUFLLHdCQUF3QixLQUFLLE1BQU0sS0FBSztBQUMvQyxRQUFFLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBRXJELFVBQUksUUFBUSxDQUFDO0FBQ2IsUUFBRSxRQUFRLEdBQUc7QUFDYixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLElBQUk7QUFBQSxJQUNyQjtBQUFBLElBRU8saUJBQWlCLFFBQXVCO0FBQzdDLFlBQU0sTUFBTSxLQUFLLFFBQVE7QUFDekIsWUFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixVQUFJLENBQUMsT0FBTyxDQUFDLE9BQU8sS0FBSyxRQUFRLFFBQVEsRUFBRztBQUM1QyxZQUFNLE1BQU0sSUFBSTtBQUVoQixZQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsWUFBTSxJQUFJLElBQUksV0FBVztBQUN6QixVQUFJLE9BQU8sU0FBUyxhQUFhO0FBQ2pDLFVBQUksVUFBVSxlQUFlLFNBQVMsTUFBTSxLQUFLLEdBQUc7QUFDcEQsVUFBSSxVQUFVLHdCQUF3QixTQUFTLE1BQU0sS0FBSyxNQUFNLElBQUk7QUFFcEUsUUFBRSxLQUFLLGVBQWUsU0FBUyxPQUFPLE1BQU0sR0FBRztBQUMvQyxRQUFFLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBRXJELFVBQUksUUFBUSxDQUFDO0FBQ2IsUUFBRSxRQUFRLEdBQUc7QUFDYixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLElBQUk7QUFBQSxJQUNyQjtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFlBQU0sTUFBTSxLQUFLLFFBQVE7QUFDekIsWUFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixVQUFJLENBQUMsT0FBTyxDQUFDLE9BQU8sS0FBSyxRQUFRLFFBQVEsRUFBRztBQUM1QyxZQUFNLE1BQU0sSUFBSTtBQUdoQixZQUFNLFVBQVUsS0FBSyxNQUFNLElBQUksYUFBYSxJQUFJO0FBQ2hELFlBQU0sU0FBUyxJQUFJLGFBQWEsR0FBRyxTQUFTLElBQUksVUFBVTtBQUMxRCxZQUFNLE9BQU8sT0FBTyxlQUFlLENBQUM7QUFDcEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxTQUFTLEtBQUs7QUFDaEMsYUFBSyxDQUFDLEtBQUssS0FBSyxPQUFPLElBQUksSUFBSSxNQUFNLElBQUksSUFBSTtBQUFBLE1BQy9DO0FBRUEsWUFBTSxNQUFNLElBQUksbUJBQW1CO0FBQ25DLFVBQUksU0FBUztBQUNiLFlBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxhQUFPLE9BQU87QUFDZCxhQUFPLFVBQVUsUUFBUTtBQUV6QixZQUFNLElBQUksSUFBSSxXQUFXO0FBQ3pCLFFBQUUsS0FBSyxlQUFlLE1BQU0sR0FBRztBQUMvQixRQUFFLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBRXJELFVBQUksUUFBUSxNQUFNO0FBQ2xCLGFBQU8sUUFBUSxDQUFDO0FBQ2hCLFFBQUUsUUFBUSxHQUFHO0FBQ2IsVUFBSSxNQUFNLEdBQUc7QUFBQSxJQUNmO0FBQUEsSUFFTyxtQkFBeUI7QUFDOUIsWUFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFVBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxLQUFLLFFBQVEsUUFBUSxFQUFHO0FBQzVDLFlBQU0sTUFBTSxJQUFJO0FBR2hCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLElBQUksSUFBSSxXQUFXO0FBQ3pCLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLEtBQUssR0FBRztBQUNyQyxVQUFJLFVBQVUsNkJBQTZCLEtBQUssTUFBTSxJQUFJO0FBQzFELFFBQUUsS0FBSyxlQUFlLE1BQU0sR0FBRztBQUMvQixRQUFFLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBQ3JELFVBQUksUUFBUSxDQUFDO0FBQ2IsUUFBRSxRQUFRLEdBQUc7QUFDYixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLElBQUk7QUFBQSxJQUNyQjtBQUFBLElBRU8sYUFBbUI7QUFDeEIsWUFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFVBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxLQUFLLFFBQVEsUUFBUSxFQUFHO0FBQzVDLFlBQU0sTUFBTSxJQUFJO0FBRWhCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLElBQUksSUFBSSxXQUFXO0FBQ3pCLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLEtBQUssR0FBRztBQUNyQyxVQUFJLFVBQVUsNkJBQTZCLElBQUksTUFBTSxJQUFJO0FBQ3pELFFBQUUsS0FBSyxlQUFlLE1BQU0sR0FBRztBQUMvQixRQUFFLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBQ3JELFVBQUksUUFBUSxDQUFDO0FBQ2IsUUFBRSxRQUFRLEdBQUc7QUFDYixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUNwQjtBQUFBLElBRU8sZUFBcUI7QUFDMUIsWUFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFVBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxLQUFLLFFBQVEsUUFBUSxFQUFHO0FBQzVDLFlBQU0sTUFBTSxJQUFJO0FBRWhCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLElBQUksSUFBSSxXQUFXO0FBQ3pCLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLEtBQUssR0FBRztBQUNyQyxVQUFJLFVBQVUsNkJBQTZCLEtBQUssTUFBTSxJQUFJO0FBQzFELFFBQUUsS0FBSyxlQUFlLEtBQUssR0FBRztBQUM5QixRQUFFLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBQ3JELFVBQUksUUFBUSxDQUFDO0FBQ2IsUUFBRSxRQUFRLEdBQUc7QUFDYixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUNwQjtBQUFBLElBRU8sZ0JBQXNCO0FBQzNCLFlBQU0sTUFBTSxLQUFLLFFBQVE7QUFDekIsWUFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixVQUFJLENBQUMsT0FBTyxDQUFDLE9BQU8sS0FBSyxRQUFRLFFBQVEsRUFBRztBQUM1QyxZQUFNLE1BQU0sSUFBSTtBQUNoQixZQUFNLFFBQVEsQ0FBQyxLQUFLLFFBQVEsUUFBUSxHQUFHO0FBQ3ZDLFlBQU0sUUFBUSxDQUFDLE1BQU0sUUFBUTtBQUMzQixjQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsY0FBTSxJQUFJLElBQUksV0FBVztBQUN6QixZQUFJLE9BQU87QUFDWCxjQUFNLEtBQUssTUFBTSxNQUFNO0FBQ3ZCLFlBQUksVUFBVSxlQUFlLE1BQU0sRUFBRTtBQUNyQyxVQUFFLEtBQUssZUFBZSxNQUFPLEVBQUU7QUFDL0IsVUFBRSxLQUFLLHdCQUF3QixNQUFNLEtBQUssSUFBSTtBQUM5QyxVQUFFLEtBQUssNkJBQTZCLE1BQU8sS0FBSyxJQUFJO0FBQ3BELFlBQUksUUFBUSxDQUFDO0FBQ2IsVUFBRSxRQUFRLEdBQUc7QUFDYixZQUFJLE1BQU0sRUFBRTtBQUNaLFlBQUksS0FBSyxLQUFLLElBQUk7QUFBQSxNQUNwQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sVUFBZ0I7QUFDckIsVUFBSTtBQUNGLGFBQUssUUFBUSxLQUFLO0FBQUEsTUFDcEIsUUFBUTtBQUFBLE1BRVI7QUFDQSxXQUFLLFFBQVEsUUFBUTtBQUFBLElBQ3ZCO0FBQUEsRUFDRjs7O0FDbFNPLE1BQU0saUJBQWlDO0FBQUEsSUFDNUM7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sb0JBQW9CO0FBQUEsSUFDdEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixvQkFBb0I7QUFBQSxJQUN0QjtBQUFBLElBQ0E7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLG9CQUFvQjtBQUFBLElBQ3RCO0FBQUEsRUFDRjtBQUVPLE1BQU0sV0FBNEM7QUFBQSxJQUN2RCxtQkFBbUI7QUFBQSxNQUNqQixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsY0FBYztBQUFBLE1BQ1osSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sU0FDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLG9CQUFvQjtBQUFBLE1BQ2xCLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFNBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxhQUFhO0FBQUEsTUFDWCxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsaUJBQWlCO0FBQUEsTUFDZixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsZUFBZTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sU0FDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBRU8sTUFBTSxnQkFBd0Q7QUFBQSxJQUNuRTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLElBQ1I7QUFBQSxFQUNGOzs7QUMvRUEsV0FBUyxHQUEwQixJQUFlO0FBQ2hELFVBQU0sT0FBTyxTQUFTLGVBQWUsRUFBRTtBQUN2QyxRQUFJLENBQUMsS0FBTSxPQUFNLElBQUksTUFBTSx3QkFBd0IsRUFBRSxFQUFFO0FBQ3ZELFdBQU87QUFBQSxFQUNUO0FBRU8sTUFBTSxhQUFOLE1BQWlCO0FBQUEsSUFDZDtBQUFBLElBRUEsU0FBUyxHQUFtQixTQUFTO0FBQUEsSUFDckMsVUFBVSxHQUFvQixVQUFVO0FBQUEsSUFDeEMsVUFBVSxHQUFvQixVQUFVO0FBQUEsSUFDeEMsT0FBTyxHQUFvQixPQUFPO0FBQUEsSUFDbEMsVUFBVSxHQUFvQixVQUFVO0FBQUEsSUFDeEMsWUFBWSxHQUFvQixZQUFZO0FBQUEsSUFDNUMsV0FBVyxHQUFvQixXQUFXO0FBQUEsSUFDMUMsV0FBVyxHQUFzQixXQUFXO0FBQUEsSUFDNUMsVUFBVSxHQUFzQixVQUFVO0FBQUEsSUFFMUMsZUFBZSxHQUFtQixlQUFlO0FBQUEsSUFDakQsaUJBQWlCLEdBQW1CLGlCQUFpQjtBQUFBLElBRXJELGVBQWUsR0FBbUIsZUFBZTtBQUFBLElBQ2pELGVBQWUsR0FBb0IsZ0JBQWdCO0FBQUEsSUFDbkQsV0FBVyxHQUF1QixXQUFXO0FBQUEsSUFDN0MsVUFBVSxHQUF5QixVQUFVO0FBQUEsSUFDN0MsVUFBVSxHQUFvQixVQUFVO0FBQUEsSUFDeEMsYUFBYSxHQUFzQixjQUFjO0FBQUEsSUFDakQsYUFBYSxHQUFzQixjQUFjO0FBQUEsSUFFakQsWUFBWSxHQUFtQixZQUFZO0FBQUEsSUFDM0MsYUFBYSxHQUFtQixhQUFhO0FBQUEsSUFDN0MsWUFBWSxHQUFvQixZQUFZO0FBQUEsSUFFNUMsY0FBYyxHQUFtQixjQUFjO0FBQUEsSUFDL0MsZ0JBQWdCLEdBQW1CLGdCQUFnQjtBQUFBLElBQ25ELGdCQUFnQixHQUFtQixnQkFBZ0I7QUFBQSxJQUNuRCxjQUFjLEdBQW1CLGNBQWM7QUFBQSxJQUMvQyxVQUFVLEdBQW1CLFVBQVU7QUFBQSxJQUV2QyxpQkFBaUIsR0FBcUIsaUJBQWlCO0FBQUEsSUFDdkQsaUJBQWlCLEdBQXFCLGlCQUFpQjtBQUFBLElBQ3ZELGVBQWUsR0FBcUIsZUFBZTtBQUFBLElBQ25ELFdBQVcsR0FBcUIsV0FBVztBQUFBLElBRTNDLGNBQWMsR0FBb0IsY0FBYztBQUFBLElBQ2hELGNBQWMsR0FBb0IsY0FBYztBQUFBLElBQ2hELFlBQVksR0FBb0IsWUFBWTtBQUFBLElBQzVDLFFBQVEsR0FBb0IsUUFBUTtBQUFBLElBRXBDLGlCQUFpQixHQUFtQixpQkFBaUI7QUFBQSxJQUNyRCxpQkFBaUIsR0FBbUIsaUJBQWlCO0FBQUEsSUFFckQsV0FBVyxHQUFzQixXQUFXO0FBQUEsSUFDNUMsV0FBVyxHQUFvQixXQUFXO0FBQUEsSUFDMUMsY0FBYyxHQUFzQixjQUFjO0FBQUEsSUFDbEQsY0FBYyxHQUFvQixjQUFjO0FBQUEsSUFDaEQsWUFBWSxHQUFzQixZQUFZO0FBQUEsSUFDOUMsWUFBWSxHQUFvQixZQUFZO0FBQUEsSUFFNUMsZUFBZSxHQUFtQixlQUFlO0FBQUEsSUFDakQsa0JBQWtCLEdBQW1CLG1CQUFtQjtBQUFBLElBQ3hELGVBQWUsR0FBc0IsZ0JBQWdCO0FBQUEsSUFDckQsZUFBZSxHQUFzQixnQkFBZ0I7QUFBQSxJQUVyRCxpQkFBaUIsR0FBbUIsaUJBQWlCO0FBQUEsSUFDckQsZ0JBQWdCLEdBQW1CLGdCQUFnQjtBQUFBLElBQ25ELGVBQWUsR0FBdUIsZUFBZTtBQUFBLElBQ3JELGNBQWMsR0FBeUIsY0FBYztBQUFBLElBQ3JELGlCQUFpQixHQUFtQixpQkFBaUI7QUFBQSxJQUNyRCxrQkFBa0IsR0FBc0IsbUJBQW1CO0FBQUEsSUFFM0QsZUFBZSxHQUFtQixlQUFlO0FBQUEsSUFDakQsWUFBWSxHQUFtQixZQUFZO0FBQUEsSUFDM0MsZ0JBQWdCLEdBQXNCLGlCQUFpQjtBQUFBLElBRXZELGtCQUFrQixHQUFtQixrQkFBa0I7QUFBQSxJQUN2RCxXQUFXLEdBQXlCLFdBQVc7QUFBQSxJQUMvQyxVQUFVLEdBQW1CLFVBQVU7QUFBQSxJQUN2QyxVQUFVLEdBQW1CLFdBQVc7QUFBQSxJQUN4QyxZQUFZLEdBQW1CLGFBQWE7QUFBQSxJQUM1QyxVQUFVLEdBQW1CLFVBQVU7QUFBQSxJQUN2QyxhQUFhLEdBQXNCLGFBQWE7QUFBQSxJQUVoRCxrQkFBaUM7QUFBQSxJQUNqQyxtQkFBa0M7QUFBQSxJQUUxQyxZQUFZLFdBQXlCO0FBQ25DLFdBQUssS0FBSztBQUNWLFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLEdBQUcsUUFBUSxLQUFLLENBQUM7QUFDeEUsV0FBSyxhQUFhLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxHQUFHLFFBQVEsSUFBSSxDQUFDO0FBQ3ZFLFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssR0FBRyxVQUFVLENBQUM7QUFFbkUsV0FBSyxlQUFlLGlCQUFpQixTQUFTLE1BQU07QUFDbEQsYUFBSyxHQUFHLGdCQUFnQixpQkFBaUIsT0FBTyxLQUFLLGVBQWUsS0FBSyxDQUFDO0FBQUEsTUFDNUUsQ0FBQztBQUNELFdBQUssZUFBZSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xELGFBQUssR0FBRyxnQkFBZ0IsaUJBQWlCLE9BQU8sS0FBSyxlQUFlLEtBQUssQ0FBQztBQUFBLE1BQzVFLENBQUM7QUFDRCxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxhQUFLLEdBQUcsZ0JBQWdCLGVBQWUsT0FBTyxLQUFLLGFBQWEsS0FBSyxDQUFDO0FBQUEsTUFDeEUsQ0FBQztBQUNELFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVDLGFBQUssR0FBRyxnQkFBZ0IsV0FBVyxPQUFPLEtBQUssU0FBUyxLQUFLLENBQUM7QUFBQSxNQUNoRSxDQUFDO0FBRUQsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxHQUFHLFdBQVcsQ0FBQztBQUNsRSxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLEdBQUcsU0FBUyxDQUFDO0FBQ2pFLFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssR0FBRyxXQUFXLENBQUM7QUFFckUsV0FBSyxXQUFXLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxHQUFHLGVBQWUsQ0FBQztBQUN4RSxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLEdBQUcsZUFBZSxDQUFDO0FBRXhFLFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxHQUFHLGVBQWUsQ0FBQztBQUU3RSxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxjQUFNLFFBQVEsS0FBSyxHQUFHLGFBQWE7QUFDbkMsYUFBSyxhQUFhLEtBQUs7QUFBQSxNQUN6QixDQUFDO0FBRUQsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDNUMsYUFBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQzNDLGFBQUssR0FBRyxrQkFBa0IsSUFBSTtBQUFBLE1BQ2hDLENBQUM7QUFDRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxhQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsYUFBSyxHQUFHLGtCQUFrQixLQUFLO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLGFBQWEsT0FBc0I7QUFDeEMsV0FBSyxRQUFRLGNBQWMsUUFBUSxlQUFlO0FBQUEsSUFDcEQ7QUFBQSxJQUVPLGNBQWMsT0FBNEI7QUFDL0MsVUFBSSxNQUFNLFlBQVksS0FBSyxNQUFNLFFBQVEsS0FBSztBQUM1QyxhQUFLLGdCQUFnQixjQUFjLGVBQWUsS0FBSyxNQUFNLE1BQU0sU0FBUyxDQUFDLGtDQUE2QixNQUFNLE1BQU0sUUFBUSxDQUFDLENBQUM7QUFBQSxNQUNsSSxPQUFPO0FBQ0wsYUFBSyxnQkFBZ0IsY0FBYztBQUFBLE1BQ3JDO0FBQUEsSUFDRjtBQUFBLElBRU8sZ0JBQWdCLE9BQTJCO0FBQ2hELFdBQUssVUFBVSxZQUFZO0FBQzNCLGlCQUFXLFFBQVEsZUFBZTtBQUNoQyxjQUFNLE1BQU0sU0FBUyxjQUFjLEtBQUs7QUFDeEMsWUFBSSxZQUFZO0FBQ2hCLFlBQUksWUFBWSxPQUFPLEtBQUssS0FBSyxXQUFXLEtBQUssSUFBSTtBQUNyRCxhQUFLLFVBQVUsWUFBWSxHQUFHO0FBQUEsTUFDaEM7QUFDQSxpQkFBVyxNQUFNLE1BQU0sY0FBYztBQUNuQyxjQUFNLElBQUksU0FBUyxFQUFFO0FBQ3JCLGNBQU0sTUFBTSxTQUFTLGNBQWMsS0FBSztBQUN4QyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxZQUFZLE9BQU8sRUFBRSxLQUFLLFdBQVcsRUFBRSxJQUFJLElBQUksRUFBRSxPQUFPO0FBQzVELGFBQUssVUFBVSxZQUFZLEdBQUc7QUFBQSxNQUNoQztBQUFBLElBQ0Y7QUFBQSxJQUVPLEtBQUssT0FBMkI7QUFDckMsWUFBTSxVQUFVLE1BQU0sV0FBVztBQUNqQyxZQUFNLFlBQVksTUFBTSxXQUFXO0FBQ25DLFlBQU0sYUFBYSxNQUFNLFdBQVc7QUFFcEMsV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLENBQUMsT0FBTztBQUNyRCxXQUFLLE9BQU8sVUFBVSxPQUFPLFVBQVUsQ0FBQyxTQUFTO0FBQ2pELFdBQUssYUFBYSxVQUFVLE9BQU8sVUFBVSxDQUFDLFNBQVM7QUFDdkQsV0FBSyxlQUFlLFVBQVUsT0FBTyxVQUFVLENBQUMsU0FBUztBQUN6RCxXQUFLLGdCQUFnQixVQUFVLE9BQU8sVUFBVSxDQUFDLFVBQVU7QUFFM0QsVUFBSSxZQUFZO0FBQ2QsYUFBSyxTQUFTLGNBQWMsTUFBTTtBQUNsQyxhQUFLLFFBQVEsY0FBYyxHQUFHLEtBQUssTUFBTSxNQUFNLEtBQUssQ0FBQztBQUNyRCxhQUFLLFFBQVEsY0FBYyxNQUFNLE1BQU0sUUFBUSxDQUFDO0FBQ2hELGFBQUssVUFBVSxjQUFjLEdBQUcsTUFBTSxnQkFBZ0IsUUFBUSxDQUFDLENBQUM7QUFDaEUsY0FBTSxhQUNILE1BQU0sU0FBUyxXQUFXLElBQUksTUFDOUIsTUFBTSxTQUFTLFVBQVUsSUFBSSxNQUM3QixNQUFNLFNBQVMsZ0JBQWdCLElBQUk7QUFDdEMsYUFBSyxRQUFRLGNBQWMsR0FBRyxTQUFTO0FBQ3ZDLGFBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUMxQztBQUFBLE1BQ0Y7QUFFQSxVQUFJLENBQUMsVUFBVztBQUdoQixXQUFLLFFBQVEsY0FBYyxHQUFHLEtBQUssTUFBTSxNQUFNLGFBQWEsQ0FBQztBQUM3RCxXQUFLLFFBQVEsWUFDWCxpQkFDQyxNQUFNLGlCQUFpQixPQUFPLE1BQU0saUJBQWlCLE1BQ2xELGFBQ0EsTUFBTSxnQkFBZ0IsTUFDcEIsU0FDQTtBQUVSLFlBQU0sT0FBTyxLQUFLLE1BQU0sTUFBTSxTQUFTO0FBQ3ZDLFdBQUssUUFBUSxjQUFjLEdBQUcsSUFBSTtBQUNsQyxXQUFLLFFBQVEsWUFDWCxpQkFBaUIsUUFBUSxLQUFLLFNBQVMsUUFBUSxLQUFLLFNBQVM7QUFFL0QsV0FBSyxLQUFLLGNBQWMsTUFBTSxRQUFRLFFBQVEsQ0FBQztBQUMvQyxXQUFLLEtBQUssWUFBWSxpQkFBaUIsTUFBTSxXQUFXLElBQU0sYUFBYTtBQUUzRSxZQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU0sYUFBYTtBQUMzQyxXQUFLLFFBQVEsY0FBYyxHQUFHLElBQUk7QUFDbEMsV0FBSyxRQUFRLFlBQ1gsaUJBQWlCLFFBQVEsS0FBSyxTQUFTLFFBQVEsS0FBSyxTQUFTO0FBRS9ELFdBQUssVUFBVSxjQUFjLEdBQUcsS0FBSyxNQUFNLE1BQU0sY0FBYyxDQUFDO0FBQ2hFLFdBQUssU0FBUyxjQUFjLEdBQUcsS0FBSyxNQUFNLE1BQU0sS0FBSyxDQUFDO0FBR3RELFVBQUksTUFBTSxjQUFjLEdBQUc7QUFDekIsYUFBSyxhQUFhLGNBQWMsbURBQThDLE1BQU0sWUFBWSxRQUFRLENBQUMsQ0FBQztBQUMxRyxhQUFLLGFBQWEsWUFBWTtBQUFBLE1BQ2hDLFdBQVcsTUFBTSxvQkFBb0IsR0FBRztBQUN0QyxhQUFLLGFBQWEsY0FBYyx5RUFBb0UsTUFBTSxrQkFBa0IsUUFBUSxDQUFDLENBQUM7QUFDdEksYUFBSyxhQUFhLFlBQVk7QUFBQSxNQUNoQyxXQUFXLE1BQU0sY0FBYztBQUM3QixhQUFLLGFBQWEsY0FBYywyQkFBMkIsTUFBTSxjQUFjLFVBQVUsVUFBVSxPQUFPO0FBQzFHLGFBQUssYUFBYSxZQUFZO0FBQUEsTUFDaEMsV0FBVyxNQUFNLGtCQUFrQixNQUFNO0FBQ3ZDLGFBQUssYUFBYSxjQUFjO0FBQ2hDLGFBQUssYUFBYSxZQUFZO0FBQUEsTUFDaEMsV0FBVyxNQUFNLFdBQVcsR0FBSztBQUMvQixhQUFLLGFBQWEsY0FBYywyQkFBMkIsTUFBTSxRQUFRLFFBQVEsQ0FBQyxDQUFDO0FBQ25GLGFBQUssYUFBYSxZQUFZO0FBQUEsTUFDaEMsT0FBTztBQUNMLGFBQUssYUFBYSxjQUFjO0FBQ2hDLGFBQUssYUFBYSxZQUFZO0FBQUEsTUFDaEM7QUFHQSxZQUFNLFNBQVMsS0FBSyxNQUFNLE1BQU0sU0FBUyxhQUFhO0FBQ3RELFlBQU0sU0FBUyxLQUFLLE1BQU0sTUFBTSxTQUFTLGFBQWE7QUFDdEQsWUFBTSxVQUFVLEtBQUssTUFBTSxNQUFNLFNBQVMsV0FBVztBQUNyRCxZQUFNLFFBQVEsS0FBSyxNQUFNLE1BQU0sU0FBUyxPQUFPO0FBRS9DLFVBQUksU0FBUyxrQkFBa0IsS0FBSyxnQkFBZ0I7QUFDbEQsYUFBSyxlQUFlLFFBQVEsT0FBTyxNQUFNO0FBQUEsTUFDM0M7QUFDQSxVQUFJLFNBQVMsa0JBQWtCLEtBQUssZ0JBQWdCO0FBQ2xELGFBQUssZUFBZSxRQUFRLE9BQU8sTUFBTTtBQUFBLE1BQzNDO0FBQ0EsVUFBSSxTQUFTLGtCQUFrQixLQUFLLGNBQWM7QUFDaEQsYUFBSyxhQUFhLFFBQVEsT0FBTyxPQUFPO0FBQUEsTUFDMUM7QUFDQSxVQUFJLFNBQVMsa0JBQWtCLEtBQUssVUFBVTtBQUM1QyxhQUFLLFNBQVMsUUFBUSxPQUFPLEtBQUs7QUFBQSxNQUNwQztBQUVBLFdBQUssWUFBWSxjQUFjLEdBQUcsTUFBTTtBQUN4QyxXQUFLLFlBQVksY0FBYyxHQUFHLE1BQU07QUFDeEMsV0FBSyxVQUFVLGNBQWMsR0FBRyxPQUFPO0FBQ3ZDLFdBQUssTUFBTSxjQUFjLEdBQUcsTUFBTSxLQUFLLE9BQU8sS0FBSztBQUVuRCxZQUFNLFVBQVcsTUFBTSxnQkFBZ0IsTUFBTSxLQUFNO0FBQ25ELFlBQU0sVUFBVyxNQUFNLGdCQUFnQixNQUFNLEtBQU07QUFDbkQsV0FBSyxlQUFlLE1BQU0sT0FBTyxHQUFHLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLE1BQU0sQ0FBQyxDQUFDO0FBQ3JFLFdBQUssZUFBZSxNQUFNLE9BQU8sR0FBRyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxNQUFNLENBQUMsQ0FBQztBQUdyRSxXQUFLLFFBQVEsVUFBVSxPQUFPLFVBQVUsQ0FBQyxNQUFNLFNBQVMsT0FBTztBQUMvRCxXQUFLLFlBQVksVUFBVSxPQUFPLFVBQVUsTUFBTSxTQUFTLE9BQU87QUFFbEUsV0FBSyxZQUFZLFVBQVUsT0FBTyxVQUFVLENBQUMsTUFBTSxTQUFTLFFBQVE7QUFDcEUsVUFBSSxNQUFNLFNBQVMsVUFBVTtBQUMzQixhQUFLLFlBQVksY0FBYyxRQUFRLEtBQUssTUFBTSxNQUFNLFNBQVMsQ0FBQztBQUNsRSxhQUFLLFlBQVksV0FBVyxNQUFNLFlBQVk7QUFBQSxNQUNoRDtBQUVBLFdBQUssVUFBVSxVQUFVLE9BQU8sVUFBVSxDQUFDLE1BQU0sU0FBUyxhQUFhO0FBQ3ZFLFVBQUksTUFBTSxTQUFTLGVBQWU7QUFDaEMsY0FBTSxNQUFNLEtBQUssSUFBSSxLQUFNLE1BQU0sZ0JBQWdCLElBQU8sR0FBRztBQUMzRCxhQUFLLFdBQVcsTUFBTSxRQUFRLEdBQUcsR0FBRztBQUNwQyxhQUFLLFVBQVUsY0FBYyxHQUFHLE1BQU0sY0FBYyxRQUFRLENBQUMsQ0FBQztBQUFBLE1BQ2hFO0FBR0EsVUFBSSxNQUFNLG9CQUFvQixHQUFHO0FBQy9CLGFBQUssU0FBUyxXQUFXO0FBQ3pCLGFBQUssU0FBUyxjQUFjLFdBQVcsTUFBTSxrQkFBa0IsUUFBUSxDQUFDLENBQUM7QUFBQSxNQUMzRSxPQUFPO0FBQ0wsYUFBSyxTQUFTLFdBQVcsTUFBTSxpQkFBaUI7QUFDaEQsYUFBSyxTQUFTLGNBQ1osTUFBTSxrQkFBa0IsS0FBSyx3QkFBbUI7QUFBQSxNQUNwRDtBQUVBLFdBQUssVUFBVSxXQUFXLE1BQU0sY0FBYztBQUM5QyxXQUFLLFVBQVUsY0FDYixNQUFNLGNBQWMsSUFBSSxTQUFTLE1BQU0sWUFBWSxRQUFRLENBQUMsQ0FBQyxNQUFNO0FBR3JFLFdBQUssYUFBYSxVQUFVLE9BQU8sVUFBVSxDQUFDLE1BQU0sY0FBYztBQUNsRSxVQUFJLE1BQU0sZ0JBQWdCO0FBQ3hCLGNBQU0sT0FBTyxlQUFlLEtBQUssSUFBSSxNQUFNLGNBQWMsZUFBZSxTQUFTLENBQUMsQ0FBQztBQUNuRixhQUFLLGFBQWEsY0FBYyxTQUFTLE1BQU0sZUFBZSxDQUFDLE1BQU0sZUFBZSxNQUFNO0FBQzFGLGFBQUssU0FBUyxjQUFjLEtBQUs7QUFDakMsYUFBSyxRQUFRLGNBQWMsS0FBSztBQUNoQyxhQUFLLFFBQVEsY0FBYyxLQUFLO0FBQ2hDLGFBQUssV0FBVyxjQUNkLE1BQU0sZ0JBQWdCLGVBQWUsU0FBUyxJQUFJLGlCQUFpQjtBQUVyRSxhQUFLLGFBQWEsS0FBSyxzQkFBc0IsSUFBSTtBQUFBLE1BQ25ELE9BQU87QUFDTCxhQUFLLGFBQWEsSUFBSTtBQUFBLE1BQ3hCO0FBR0EsVUFBSSxNQUFNLGdCQUFnQjtBQUN4QixZQUFJLEtBQUsscUJBQXFCLE1BQU0sZ0JBQWdCO0FBQ2xELGdCQUFNLFFBQVEsU0FBUyxNQUFNLGNBQWM7QUFDM0MsZUFBSyxjQUFjLGNBQWMsTUFBTTtBQUN2QyxlQUFLLGFBQWEsY0FBYyxNQUFNO0FBQ3RDLGVBQUssWUFBWSxjQUFjLE1BQU07QUFDckMsZUFBSyxlQUFlLGNBQWMsTUFBTTtBQUN4QyxlQUFLLG1CQUFtQixNQUFNO0FBQzlCLGVBQUssZ0JBQWdCLEtBQUs7QUFBQSxRQUM1QjtBQUNBLGFBQUssZUFBZSxVQUFVLE9BQU8sUUFBUTtBQUFBLE1BQy9DLE9BQU87QUFDTCxhQUFLLG1CQUFtQjtBQUN4QixhQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUM1QztBQUFBLElBQ0Y7QUFBQSxJQUVRLGFBQWEsV0FBZ0M7QUFDbkQsVUFBSSxLQUFLLG9CQUFvQixVQUFXO0FBQ3hDLFVBQUksS0FBSyxpQkFBaUI7QUFDeEIsaUJBQVMsZUFBZSxLQUFLLGVBQWUsR0FBRyxVQUFVLE9BQU8sV0FBVztBQUFBLE1BQzdFO0FBQ0EsV0FBSyxrQkFBa0I7QUFDdkIsVUFBSSxXQUFXO0FBQ2IsaUJBQVMsZUFBZSxTQUFTLEdBQUcsVUFBVSxJQUFJLFdBQVc7QUFBQSxNQUMvRDtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUNwV0EsV0FBUyxLQUFLLEdBQVcsR0FBVyxHQUFtQjtBQUNyRCxXQUFPLEtBQUssSUFBSSxLQUFLO0FBQUEsRUFDdkI7QUFFQSxXQUFTLE1BQU0sR0FBVyxLQUFhLEtBQXFCO0FBQzFELFdBQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssQ0FBQyxDQUFDO0FBQUEsRUFDdkM7QUFFTyxNQUFNLGtCQUFOLE1BQXNCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsZ0JBQWdCO0FBQUEsSUFDaEIsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsTUFBTTtBQUFBLElBRWQsWUFBWSxRQUEyQjtBQUNyQyxXQUFLLFNBQVM7QUFDZCxZQUFNLE1BQU0sT0FBTyxXQUFXLElBQUk7QUFDbEMsVUFBSSxDQUFDLEtBQUs7QUFDUixjQUFNLElBQUksTUFBTSx3Q0FBd0M7QUFBQSxNQUMxRDtBQUNBLFdBQUssTUFBTTtBQUVYLFdBQUssYUFBYSxJQUFJLE1BQU07QUFDNUIsV0FBSyxXQUFXLFNBQVMsTUFBTTtBQUM3QixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQ0EsV0FBSyxXQUFXLE1BQU07QUFFdEIsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBZTtBQUNwQixXQUFLLE1BQU0sS0FBSyxJQUFJLE9BQU8sb0JBQW9CLEdBQUcsQ0FBQztBQUNuRCxXQUFLLFFBQVEsS0FBSyxJQUFJLEtBQUssT0FBTyxVQUFVO0FBQzVDLFdBQUssU0FBUyxLQUFLLElBQUksS0FBSyxPQUFPLFdBQVc7QUFDOUMsV0FBSyxPQUFPLFFBQVEsS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLEdBQUc7QUFDcEQsV0FBSyxPQUFPLFNBQVMsS0FBSyxNQUFNLEtBQUssU0FBUyxLQUFLLEdBQUc7QUFDdEQsV0FBSyxJQUFJLGFBQWEsS0FBSyxLQUFLLEdBQUcsR0FBRyxLQUFLLEtBQUssR0FBRyxDQUFDO0FBQUEsSUFDdEQ7QUFBQSxJQUVPLE9BQ0wsT0FDQSxXQUNBLFFBQ007QUFDTixZQUFNLE1BQU0sS0FBSztBQUNqQixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBR2YsVUFBSSwyQkFBMkI7QUFDL0IsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBR3ZCLFlBQU0sbUJBQW1CLElBQUksT0FBTyxJQUFJO0FBQ3hDLFlBQU0sYUFBYSxtQkFBbUIsS0FBSyxJQUFJLE1BQU0sTUFBTTtBQUMzRCxZQUFNLGdCQUFnQixtQkFBbUIsS0FBSyxJQUFJLE1BQU0sTUFBTTtBQUM5RCxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxhQUFhLGFBQWE7QUFDM0QsWUFBTSxTQUFTLElBQUk7QUFDbkIsWUFBTSxTQUFTLEtBQUssSUFBSSxRQUFRLE1BQU07QUFFdEMsWUFBTSxLQUFLLElBQUk7QUFDZixZQUFNLEtBQUssYUFBYSxTQUFTO0FBS2pDLFlBQU0sYUFBYSxTQUFTO0FBQzVCLFlBQU0sYUFBYSxTQUFTO0FBQzVCLFlBQU0sUUFBUSxhQUFhLGNBQWM7QUFDekMsWUFBTSxlQUFlLGFBQWEsY0FBYztBQUdoRCxVQUFJLEtBQUssZUFBZTtBQUN0QixjQUFNLFVBQVUsYUFBYTtBQUM3QixZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxVQUFVLEtBQUssWUFBWSxLQUFLLFVBQVUsS0FBSyxLQUFLLFVBQVUsS0FBSyxTQUFTLE9BQU87QUFDdkYsWUFBSSxRQUFRO0FBR1osY0FBTSxNQUFNLElBQUkscUJBQXFCLElBQUksSUFBSSxhQUFhLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSSxJQUFJO0FBQzVGLFlBQUksYUFBYSxHQUFHLG1CQUFtQjtBQUN2QyxZQUFJLGFBQWEsR0FBRyxzQkFBc0I7QUFDMUMsWUFBSSxZQUFZO0FBQ2hCLFlBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDekI7QUFHQSxVQUFJLEtBQUs7QUFDVCxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksSUFBSSxJQUFJLFlBQVksR0FBRyxLQUFLLEtBQUssQ0FBQztBQUMxQyxVQUFJLElBQUksSUFBSSxJQUFJLFlBQVksR0FBRyxLQUFLLEtBQUssR0FBRyxJQUFJO0FBQ2hELFVBQUksVUFBVTtBQUNkLFlBQU0sY0FBYyxJQUFJLHFCQUFxQixJQUFJLElBQUksWUFBWSxJQUFJLElBQUksVUFBVTtBQUNuRixrQkFBWSxhQUFhLEdBQUcsU0FBUztBQUNyQyxrQkFBWSxhQUFhLEtBQUssU0FBUztBQUN2QyxrQkFBWSxhQUFhLEdBQUcsU0FBUztBQUNyQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxRQUFRO0FBR1osV0FBSyxpQkFBaUIsS0FBSyxJQUFJLElBQUksWUFBWSxNQUFNLEtBQUs7QUFHMUQsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLElBQUksTUFBTSxhQUFhLEtBQUs7QUFDMUQsV0FBSyx1QkFBdUIsS0FBSyxJQUFJLElBQUksTUFBTSxhQUFhLEtBQUs7QUFHakUsV0FBSyx1QkFBdUIsS0FBSyxJQUFJLElBQUksTUFBTSxhQUFhLFdBQVcsTUFBTTtBQUc3RSxXQUFLLGtCQUFrQixLQUFLLElBQUksSUFBSSxZQUFZLFlBQVksS0FBSztBQUdqRSxVQUFJLE1BQU0sY0FBYyxNQUFNO0FBQzVCLFlBQUksS0FBSztBQUNULFlBQUksMkJBQTJCO0FBQy9CLGNBQU0sS0FBSyxJQUFJLHFCQUFxQixJQUFJLElBQUksYUFBYSxLQUFLLElBQUksSUFBSSxhQUFhLElBQUk7QUFDdkYsV0FBRyxhQUFhLEdBQUcsdUJBQXVCLE1BQU0sY0FBYyxJQUFJLEdBQUc7QUFDckUsV0FBRyxhQUFhLEtBQUssc0JBQXNCLE1BQU0sY0FBYyxJQUFJLEdBQUc7QUFDdEUsV0FBRyxhQUFhLEdBQUcsdUJBQXVCO0FBQzFDLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLGFBQWEsTUFBTSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2pELFlBQUksS0FBSztBQUNULFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxVQUFJLE1BQU0sZ0JBQWdCLE1BQU07QUFDOUIsWUFBSSxLQUFLO0FBQ1QsWUFBSSwyQkFBMkI7QUFDL0IsWUFBSSxjQUFjLHNCQUFzQixNQUFNLGdCQUFnQixJQUFJO0FBQ2xFLFlBQUksWUFBWSxJQUFJLE1BQU0sZ0JBQWdCO0FBQzFDLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLElBQUksUUFBUSxJQUFJLE1BQU0saUJBQWlCLGNBQWMsS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3BGLFlBQUksT0FBTztBQUNYLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxXQUFLLDBCQUEwQixLQUFLLElBQUksSUFBSSxZQUFZLEtBQUs7QUFBQSxJQUMvRDtBQUFBLElBRVEsaUJBQ04sS0FDQSxJQUNBLElBQ0EsWUFDQSxNQUNBLE9BQ007QUFDTixZQUFNLFFBQVEsTUFBTSxTQUFTLGNBQWM7QUFDM0MsVUFBSSxTQUFTLFFBQVEsTUFBTSxjQUFjLEVBQUc7QUFFNUMsVUFBSSxLQUFLO0FBQ1QsVUFBSSwyQkFBMkI7QUFDL0IsWUFBTSxRQUFRLENBQUMsQ0FBQyxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSTtBQUM5QyxpQkFBVyxPQUFPLE9BQU87QUFDdkIsY0FBTSxTQUFTLEtBQUssS0FBSyxJQUFJLEdBQUcsS0FBSyxhQUFhO0FBQ2xELGNBQU0sU0FBUyxLQUFLLEtBQUssSUFBSSxHQUFHLEtBQUssYUFBYTtBQUNsRCxjQUFNLFNBQVMsTUFBTTtBQUNyQixjQUFNLE9BQU8sS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJO0FBQ3JDLGNBQU0sT0FBTyxLQUFLLEtBQUssSUFBSSxNQUFNLElBQUk7QUFFckMsY0FBTSxPQUFPLElBQUkscUJBQXFCLFFBQVEsUUFBUSxNQUFNLElBQUk7QUFDaEUsYUFBSyxhQUFhLEdBQUcsc0JBQXNCLE9BQU8sUUFBUSxJQUFJLEdBQUc7QUFDakUsYUFBSyxhQUFhLEtBQUssdUJBQXVCLE9BQU8sUUFBUSxHQUFHLEdBQUc7QUFDbkUsYUFBSyxhQUFhLEdBQUcsdUJBQXVCO0FBRTVDLFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVksSUFBSSxRQUFRO0FBQzVCLFlBQUksVUFBVTtBQUNkLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxRQUFRLE1BQU07QUFDekIsWUFBSSxPQUFPLE1BQU0sSUFBSTtBQUNyQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQ0EsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsZ0JBQ04sS0FDQSxJQUNBLElBQ0EsTUFDQSxhQUNBLE9BQ007QUFDTixZQUFNLFdBQVcsT0FBTyxNQUFNLGdCQUFnQixNQUFNLEtBQUssTUFBTSxHQUFHO0FBQ2xFLFlBQU0sU0FBUztBQUFBLFNBQ1osTUFBTSxrQkFBa0IsUUFBUSxRQUFRLE1BQU0sZUFBZSxPQUFPO0FBQUEsUUFDckU7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUNBLFlBQU0sUUFBUSxNQUFNLE1BQU0sS0FBSyxJQUFJLE1BQU0sV0FBVyxNQUFNLFNBQVMsR0FBRztBQUd0RSxZQUFNLFlBQVksS0FBSyxNQUFNLEtBQUssS0FBSyxLQUFLLE1BQU0sQ0FBQztBQUNuRCxZQUFNLFlBQVksS0FBSyxNQUFNLEtBQUssSUFBSSxLQUFLLFFBQVEsSUFBSSxNQUFNLENBQUM7QUFDOUQsWUFBTSxZQUFZLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLENBQUM7QUFFbEQsWUFBTSxXQUFXLEtBQUssTUFBTSxLQUFLLElBQUksS0FBSyxNQUFNLENBQUM7QUFDakQsWUFBTSxXQUFXLEtBQUssTUFBTSxLQUFLLEtBQUssTUFBTSxRQUFRLElBQUksTUFBTSxDQUFDO0FBQy9ELFlBQU0sV0FBVyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUksTUFBTSxDQUFDO0FBRWpELFlBQU0sV0FBVztBQUNqQixZQUFNLFFBQVEsT0FBTyxNQUFNLHFCQUFxQixjQUFjO0FBQzlELFlBQU0sVUFBVSxNQUFNLGtCQUFrQixjQUFjO0FBQ3RELFlBQU0sV0FBVztBQUNqQixZQUFNLFlBQVksTUFBTSxXQUFXO0FBRW5DLFlBQU0sZ0JBQWdCLENBQUMsWUFBb0IsYUFBcUIsV0FBVyxNQUFZO0FBQ3JGLFlBQUksVUFBVTtBQUNkLGlCQUFTLElBQUksR0FBRyxLQUFLLFVBQVUsS0FBSztBQUNsQyxnQkFBTSxRQUFTLElBQUksV0FBWSxLQUFLLEtBQUs7QUFDekMsZ0JBQU0sT0FDSixLQUFLLElBQUksUUFBUSxXQUFXLFdBQVcsTUFBTSxVQUFVLFlBQVksV0FBVyxJQUM1RSxVQUNGLEtBQUssSUFBSSxRQUFRLElBQUksTUFBTSxVQUFVLEdBQUcsSUFBSSxVQUFVO0FBQ3hELGdCQUFNLElBQUk7QUFBQSxZQUNSLFFBQVEsYUFBYTtBQUFBLFlBQ3JCLE9BQU8sY0FBYztBQUFBLFlBQ3JCLE9BQU8sY0FBYztBQUFBLFVBQ3ZCO0FBQ0EsZ0JBQU0sSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDakMsZ0JBQU0sSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDakMsY0FBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLGNBQ3ZCLEtBQUksT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN0QjtBQUNBLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBRUEsVUFBSSxLQUFLO0FBQ1QsVUFBSSwyQkFBMkI7QUFHL0Isb0JBQWMsR0FBRyxDQUFDO0FBQ2xCLFVBQUksY0FBYyxRQUFRLFNBQVMsS0FBSyxTQUFTLEtBQUssU0FBUyxLQUFLLE9BQU8sV0FBVyxJQUFJO0FBQzFGLFVBQUksWUFBWSxlQUFlLE9BQU8sV0FBVztBQUNqRCxVQUFJLE9BQU87QUFHWCxvQkFBYyxHQUFHLEdBQUc7QUFDcEIsVUFBSSxjQUFjLFFBQVEsU0FBUyxLQUFLLEtBQUssSUFBSSxLQUFLLFlBQVksRUFBRSxDQUFDLEtBQUssU0FBUyxLQUFLLE9BQU8sV0FBVyxJQUFJO0FBQzlHLFVBQUksWUFBWSxlQUFlLE9BQU8sV0FBVztBQUNqRCxVQUFJLE9BQU87QUFHWCxvQkFBYyxHQUFHLElBQUk7QUFDckIsVUFBSSxjQUFjLFFBQVEsUUFBUSxLQUFLLFFBQVEsS0FBSyxRQUFRLEtBQUssT0FBTyxXQUFXLElBQUk7QUFDdkYsVUFBSSxZQUFZLGVBQWUsT0FBTyxXQUFXO0FBQ2pELFVBQUksT0FBTztBQUdYLFVBQUksTUFBTSxVQUFVLE9BQU8sV0FBVyxLQUFLO0FBQ3pDLGNBQU0sV0FBVyxPQUFPLE1BQU0sVUFBVSxPQUFPLE9BQU8sV0FBVyxNQUFNLE1BQU0sSUFBSTtBQUNqRixzQkFBYyxHQUFHLEdBQUc7QUFDcEIsWUFBSSxjQUFjLHVCQUF1QixZQUFZLE1BQU0sTUFBTSxNQUFNO0FBQ3ZFLFlBQUksWUFBWSxLQUFLLElBQUksS0FBSyxjQUFjLEdBQUc7QUFDL0MsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUVBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLHVCQUNOLEtBQ0EsSUFDQSxJQUNBLE1BQ0EsYUFDQSxPQUNNO0FBR04sWUFBTSxhQUFhLElBQUksS0FBSyxNQUFPLE1BQU0sU0FBUyxnQkFBZ0IsTUFBTyxFQUFFO0FBQzNFLFlBQU0sUUFBUSxPQUFPLE1BQU0scUJBQXFCLGNBQWM7QUFDOUQsWUFBTSxXQUFXLGVBQWUsT0FBUSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU87QUFDOUUsWUFBTSxTQUFTLE9BQU8sTUFBTSxrQkFBa0IsUUFBUSxLQUFLLEdBQUcsQ0FBQztBQUUvRCxVQUFJLEtBQUs7QUFDVCxVQUFJLDJCQUEyQjtBQUUvQixZQUFNLFVBQVU7QUFDaEIsWUFBTSxRQUFRO0FBQ2QsZUFBUyxPQUFPLEdBQUcsT0FBTyxTQUFTLFFBQVE7QUFDekMsY0FBTSxjQUFlLE9BQU8sVUFBVyxLQUFLLEtBQUs7QUFDakQsWUFBSSxVQUFVO0FBQ2QsaUJBQVMsSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLO0FBQy9CLGdCQUFNLFFBQVMsSUFBSSxRQUFTLEtBQUssS0FBSztBQUN0QyxnQkFBTSxRQUFRLEtBQUssSUFBSSxRQUFRLGFBQWEsTUFBTSxVQUFVLE1BQU0sV0FBVyxJQUFJO0FBQ2pGLGdCQUFNLElBQUksTUFBTSxRQUFRLE9BQU8sT0FBTyxjQUFjLE1BQU0sT0FBTyxjQUFjLElBQUk7QUFDbkYsZ0JBQU0sSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDakMsZ0JBQU0sSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDakMsY0FBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLGNBQ3ZCLEtBQUksT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN0QjtBQUNBLFlBQUksVUFBVTtBQUVkLGNBQU0sTUFDSixPQUFPLE1BQU0sSUFDVCxTQUFTLE1BQ1Asc0JBQXNCLE9BQVEsTUFBTSxTQUFTLGdCQUFnQixNQUFPLElBQUksTUFDeEUsc0JBQXNCLE9BQVEsTUFBTSxTQUFTLGdCQUFnQixNQUFPLElBQUksTUFDMUUsc0JBQXNCLE9BQVEsTUFBTSxTQUFTLGdCQUFnQixNQUFPLElBQUk7QUFFOUUsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBRUEsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsdUJBQ04sS0FDQSxJQUNBLElBQ0EsTUFDQSxhQUNBLFdBQ0EsUUFDTTtBQUNOLFVBQUksS0FBSztBQUNULFVBQUksMkJBQTJCO0FBRy9CLGlCQUFXLEtBQUssV0FBVztBQUN6QixjQUFNLElBQUksT0FBTyxFQUFFLGVBQWU7QUFDbEMsY0FBTSxJQUFJLEtBQUssS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJO0FBQ25DLGNBQU0sSUFBSSxLQUFLLEtBQUssSUFBSSxFQUFFLEtBQUssSUFBSTtBQUNuQyxjQUFNLFFBQVEsRUFBRSxTQUFTLGVBQWUsRUFBRSxTQUFTLFlBQVksT0FBTyxNQUFNLElBQUksRUFBRSxPQUFPLEVBQUUsU0FBUyxHQUFHLENBQUM7QUFFeEcsWUFBSSxFQUFFLFNBQVMsYUFBYTtBQUMxQixjQUFJLFlBQVksc0JBQXNCLEtBQUs7QUFBQSxRQUM3QyxXQUFXLEVBQUUsU0FBUyxXQUFXO0FBQy9CLGNBQUksWUFBWSxzQkFBc0IsS0FBSztBQUFBLFFBQzdDLFdBQVcsRUFBRSxTQUFTLFVBQVU7QUFDOUIsY0FBSSxZQUFZLHVCQUF1QixLQUFLO0FBQUEsUUFDOUMsV0FBVyxFQUFFLFNBQVMsVUFBVTtBQUM5QixjQUFJLFlBQVkscUJBQXFCLEtBQUs7QUFBQSxRQUM1QyxPQUFPO0FBRUwsY0FBSSxZQUFZLHNCQUFzQixRQUFRLElBQUk7QUFBQSxRQUNwRDtBQUVBLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxHQUFHLEdBQUcsRUFBRSxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDcEMsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUdBLGlCQUFXLEtBQUssUUFBUTtBQUN0QixjQUFNLElBQUksRUFBRSxNQUFNLEVBQUU7QUFDcEIsY0FBTSxJQUFJLE9BQU8sRUFBRSxlQUFlO0FBQ2xDLGNBQU0sSUFBSSxLQUFLLEtBQUssSUFBSSxFQUFFLEtBQUssSUFBSTtBQUNuQyxjQUFNLElBQUksS0FBSyxLQUFLLElBQUksRUFBRSxLQUFLLElBQUk7QUFDbkMsY0FBTSxNQUFNLEVBQUUsVUFBVSxNQUFNLElBQUk7QUFDbEMsY0FBTSxTQUFTLElBQUksS0FBSztBQUV4QixZQUFJLGNBQWMsdUJBQXVCLEtBQUs7QUFDOUMsWUFBSSxZQUFZLE9BQU8sSUFBSSxLQUFLO0FBQ2hDLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2pDLFlBQUksT0FBTztBQUVYLFlBQUksWUFBWSx1QkFBdUIsUUFBUSxJQUFJO0FBQ25ELFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxHQUFHLEdBQUcsTUFBTSxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDeEMsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUVBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLGtCQUNOLEtBQ0EsSUFDQSxJQUNBLFlBQ0EsWUFDQSxPQUNNO0FBQ04sWUFBTSxjQUFjLElBQUksTUFBTSxnQkFBZ0I7QUFDOUMsWUFBTSxjQUFjLE1BQU0sb0JBQW9CO0FBQzlDLFlBQU0sUUFBUSxNQUFNLE1BQU0sS0FBSyxJQUFJLE1BQU0sVUFBVSxFQUFFO0FBRXJELFlBQU0sZUFBZSxDQUFDLFFBQWdCLGNBQTZCO0FBQ2pFLFlBQUksS0FBSztBQUNULFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLElBQUksUUFBUSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3RDLFlBQUksYUFBYTtBQUNmLGNBQUksY0FBYyxzQkFBc0IsT0FBTyxPQUFPLEtBQUs7QUFDM0QsY0FBSSxZQUFZO0FBQ2hCLGNBQUksY0FBYztBQUNsQixjQUFJLGFBQWE7QUFBQSxRQUNuQixXQUFXLFdBQVc7QUFDcEIsY0FBSSxjQUFjLHFCQUFxQixPQUFPLE9BQU8sS0FBSztBQUMxRCxjQUFJLFlBQVk7QUFDaEIsY0FBSSxjQUFjO0FBQ2xCLGNBQUksYUFBYTtBQUFBLFFBQ25CLE9BQU87QUFDTCxnQkFBTSxPQUFPLEtBQUssTUFBTSxLQUFLLEtBQUssS0FBSyxXQUFXLENBQUM7QUFDbkQsZ0JBQU0sT0FBTyxLQUFLLE1BQU0sS0FBSyxLQUFLLEtBQUssV0FBVyxDQUFDO0FBQ25ELGdCQUFNLE9BQU8sS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJLFdBQVcsQ0FBQztBQUNsRCxjQUFJLGNBQWMsT0FBTyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDL0MsY0FBSSxZQUFZO0FBQ2hCLGNBQUksY0FBYztBQUNsQixjQUFJLGFBQWE7QUFBQSxRQUNuQjtBQUNBLFlBQUksT0FBTztBQUNYLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFFQSxtQkFBYSxZQUFZLE1BQU0sZ0JBQWdCLE1BQU0sY0FBYyxPQUFPO0FBQzFFLG1CQUFhLFlBQVksTUFBTSxnQkFBZ0IsTUFBTSxjQUFjLE9BQU87QUFBQSxJQUM1RTtBQUFBLElBRVEsMEJBQ04sS0FDQSxJQUNBLElBQ0EsWUFDQSxPQUNNO0FBQ04sVUFBSSxhQUFhLEdBQUk7QUFFckIsVUFBSSxLQUFLO0FBRVQsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLElBQUksSUFBSSxhQUFhLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM5QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxjQUNGLE1BQU0sV0FBVyxJQUNiLDRCQUNBLE1BQU0sZUFDSiwyQkFDQTtBQUNSLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU87QUFFWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBRW5CLFlBQU0sWUFBWSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxhQUFhLElBQUksQ0FBQztBQUM5RCxZQUFNLFdBQVcsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksYUFBYSxJQUFJLENBQUM7QUFDN0QsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLGFBQWEsSUFBSSxDQUFDO0FBRTVELFVBQUksT0FBTyxPQUFPLFNBQVM7QUFDM0IsVUFBSSxZQUFZLE1BQU0sV0FBVyxJQUFJLFlBQVk7QUFDakQsVUFBSSxTQUFTLE1BQU0sV0FBVyxJQUFJLGFBQWEsVUFBVSxJQUFJLEtBQUssYUFBYSxJQUFJO0FBRW5GLFVBQUksT0FBTyxPQUFPLFFBQVE7QUFDMUIsVUFBSSxZQUFZLE1BQU0sV0FBVyxJQUFJLFlBQVksTUFBTSxlQUFlLFlBQVk7QUFDbEYsVUFBSSxTQUFTLE1BQU0sUUFBUSxRQUFRLENBQUMsR0FBRyxJQUFJLEtBQUssQ0FBQztBQUVqRCxVQUFJLE9BQU8sT0FBTyxPQUFPO0FBQ3pCLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxLQUFLLE1BQU0sTUFBTSxhQUFhLENBQUMsVUFBTyxJQUFJLEtBQUssYUFBYSxJQUFJO0FBRWhGLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxFQUNGOzs7QUN0Y0EsTUFBTSxnQkFBZ0I7QUFDdEIsTUFBTSxhQUFhO0FBRW5CLFdBQVNBLE9BQU0sR0FBVyxLQUFhLEtBQXFCO0FBQzFELFdBQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssQ0FBQyxDQUFDO0FBQUEsRUFDdkM7QUFFTyxNQUFNLG9CQUFOLE1BQXdCO0FBQUEsSUFDdEI7QUFBQSxJQUNBLFlBQTJCLENBQUM7QUFBQSxJQUM1QixTQUF3QixDQUFDO0FBQUEsSUFDeEI7QUFBQSxJQUNBLG9CQUFvQjtBQUFBLElBQ3BCLHdCQUF3QjtBQUFBLElBQ3hCLG1CQUFtQjtBQUFBLElBQ25CLFdBQVc7QUFBQSxJQUVuQixZQUFZLFlBQStCLENBQUMsR0FBRztBQUM3QyxXQUFLLFlBQVk7QUFDakIsV0FBSyxRQUFRLEtBQUssbUJBQW1CLE9BQU87QUFDNUMsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVRLFdBQW1CO0FBRXpCLFdBQUssV0FBWSxLQUFLLFdBQVcsVUFBVSxlQUFnQjtBQUMzRCxhQUFPLEtBQUssV0FBVztBQUFBLElBQ3pCO0FBQUEsSUFFTyxtQkFBbUIsUUFBOEM7QUFDdEUsYUFBTztBQUFBLFFBQ0w7QUFBQSxRQUNBLFFBQVE7QUFBQSxRQUNSLFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUVQLGVBQWU7QUFBQSxRQUNmLFdBQVc7QUFBQSxRQUNYLFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLGdCQUFnQjtBQUFBLFFBQ2hCLGVBQWU7QUFBQSxRQUNmLGdCQUFnQjtBQUFBLFFBQ2hCLFdBQVc7QUFBQSxRQUNYLGVBQWU7QUFBQSxRQUVmLGVBQWU7QUFBQSxRQUNmLGVBQWU7QUFBQSxRQUNmLG9CQUFvQjtBQUFBLFFBQ3BCLGlCQUFpQjtBQUFBLFFBQ2pCLGNBQWM7QUFBQSxRQUNkLFdBQVc7QUFBQSxRQUVYLG1CQUFtQjtBQUFBLFFBQ25CLGFBQWE7QUFBQSxRQUNiLGFBQWE7QUFBQSxRQUNiLGVBQWU7QUFBQSxRQUVmLFVBQVU7QUFBQSxVQUNSLGVBQWU7QUFBQSxVQUNmLGVBQWU7QUFBQSxVQUNmLGFBQWE7QUFBQSxVQUNiLFNBQVM7QUFBQSxRQUNYO0FBQUEsUUFDQSxVQUFVO0FBQUEsVUFDUixVQUFVO0FBQUEsVUFDVixTQUFTO0FBQUEsVUFDVCxlQUFlO0FBQUEsUUFDakI7QUFBQSxRQUNBLGNBQWMsQ0FBQztBQUFBLFFBQ2YsZ0JBQWdCO0FBQUEsUUFFaEIsZ0JBQWdCO0FBQUEsUUFDaEIsY0FBYztBQUFBLFFBRWQsZ0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsSUFFTyxZQUFZLGVBQWUsT0FBYTtBQUM3QyxXQUFLLFdBQVc7QUFDaEIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyx3QkFBd0I7QUFDN0IsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxRQUFRLEtBQUssbUJBQW1CLFNBQVM7QUFDOUMsV0FBSyxNQUFNLGlCQUFpQixDQUFDO0FBQzdCLFdBQUssTUFBTSxlQUFlO0FBQzFCLFdBQUssU0FBUyxDQUFDO0FBQ2YsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixXQUFLLFlBQVksQ0FBQztBQUNsQixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLE9BQU8sSUFBSSxNQUFNLElBQUksY0FBYztBQUN6QyxhQUFLLFVBQVUsS0FBSztBQUFBLFVBQ2xCO0FBQUEsVUFDQSxPQUFPLEtBQUssU0FBUyxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ25DLGVBQWUsS0FBSyxTQUFTLElBQUksT0FBTztBQUFBLFVBQ3hDLFlBQVksTUFBTSxLQUFLLFNBQVMsSUFBSTtBQUFBLFVBQ3BDLFdBQVc7QUFBQSxVQUNYLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULE1BQU0sTUFBTSxLQUFLLFNBQVMsSUFBSTtBQUFBLFFBQ2hDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRU8sV0FBVyxLQUEwQixPQUFxQjtBQUMvRCxVQUFJLFFBQVEsZUFBZTtBQUN6QixhQUFLLE1BQU0sU0FBUyxHQUFHLElBQUlBLE9BQU0sT0FBTyxHQUFHLEdBQUc7QUFBQSxNQUNoRCxXQUFXLFFBQVEsV0FBVztBQUM1QixhQUFLLE1BQU0sU0FBUyxHQUFHLElBQUlBLE9BQU0sT0FBTyxJQUFJLEVBQUU7QUFBQSxNQUNoRCxPQUFPO0FBQ0wsYUFBSyxNQUFNLFNBQVMsR0FBRyxJQUFJQSxPQUFNLE9BQU8sSUFBSSxHQUFHO0FBQUEsTUFDakQ7QUFBQSxJQUNGO0FBQUEsSUFFTyxzQkFBK0I7QUFDcEMsWUFBTSxJQUFJLEtBQUs7QUFDZixVQUFJLEVBQUUsV0FBVyxhQUFhLEVBQUUsb0JBQW9CLEtBQUssRUFBRSxpQkFBaUIsSUFBSTtBQUM5RSxlQUFPO0FBQUEsTUFDVDtBQUNBLFFBQUUsaUJBQWlCLEtBQUssSUFBSSxHQUFHLEVBQUUsaUJBQWlCLEVBQUU7QUFDcEQsUUFBRSxvQkFBb0I7QUFDdEIsV0FBSyxVQUFVLGFBQWE7QUFDNUIsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLGdCQUF5QjtBQUM5QixZQUFNLElBQUksS0FBSztBQUNmLFVBQUksRUFBRSxXQUFXLGFBQWEsRUFBRSxjQUFjLEdBQUc7QUFDL0MsZUFBTztBQUFBLE1BQ1Q7QUFDQSxRQUFFLGNBQWM7QUFDaEIsUUFBRSxjQUFjO0FBQ2hCLFFBQUUsZ0JBQWdCLEtBQUssSUFBSSxFQUFFLGVBQWUsRUFBRTtBQUM5QyxRQUFFLGtCQUFrQjtBQUNwQixRQUFFLHFCQUFxQjtBQUN2QixRQUFFLGVBQWU7QUFDakIsUUFBRSxZQUFZO0FBQ2QsUUFBRSxTQUFTLGNBQWMsS0FBSyxJQUFJLEVBQUUsU0FBUyxhQUFhLEVBQUU7QUFDNUQsUUFBRSxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsRUFBRSxpQkFBaUIsRUFBRTtBQUNwRCxXQUFLLFVBQVUsV0FBVztBQUMxQixhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sa0JBQTJCO0FBQ2hDLFlBQU0sSUFBSSxLQUFLO0FBQ2YsVUFBSSxFQUFFLFdBQVcsYUFBYSxDQUFDLEVBQUUsU0FBUyxZQUFZLEVBQUUsWUFBWSxHQUFHO0FBQ3JFLGVBQU87QUFBQSxNQUNUO0FBQ0EsUUFBRSxZQUFZLEtBQUssSUFBSSxHQUFHLEVBQUUsWUFBWSxFQUFFO0FBQzFDLFFBQUUsZ0JBQWdCO0FBRWxCLFdBQUssWUFBWSxLQUFLLFVBQVU7QUFBQSxRQUM5QixDQUFDLE1BQU0sRUFBRSxTQUFTLFlBQVksS0FBSyxTQUFTLElBQUk7QUFBQSxNQUNsRDtBQUNBLFdBQUssVUFBVSxhQUFhO0FBQzVCLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxlQUFlLElBQXFCO0FBQzFDLFlBQU0sSUFBSSxLQUFLO0FBQ2YsVUFBSSxFQUFFLGtCQUFrQixFQUFFLGFBQWEsU0FBUyxFQUFFLEtBQUssRUFBRSxtQkFBbUIsTUFBTTtBQUNoRjtBQUFBLE1BQ0Y7QUFDQSxRQUFFLGFBQWEsS0FBSyxFQUFFO0FBQ3RCLFFBQUUsaUJBQWlCO0FBQ25CLFFBQUUsU0FBUztBQUNYLFdBQUssVUFBVSxtQkFBbUIsRUFBRTtBQUFBLElBQ3RDO0FBQUEsSUFFTyxpQkFBdUI7QUFDNUIsVUFBSSxLQUFLLE1BQU0sbUJBQW1CLE1BQU07QUFDdEMsYUFBSyxNQUFNLGlCQUFpQjtBQUM1QixhQUFLLE1BQU0sU0FBUztBQUFBLE1BQ3RCO0FBQUEsSUFDRjtBQUFBLElBRU8sS0FBSyxJQUFrQjtBQUM1QixZQUFNLFlBQVksS0FBSyxJQUFJLElBQUksSUFBSTtBQUNuQyxZQUFNLElBQUksS0FBSztBQUdmLFVBQUksRUFBRSxXQUFXLFNBQVM7QUFDeEIsVUFBRSxXQUFXO0FBQ2IsVUFBRSxnQkFBZ0IsTUFBTSxLQUFLLElBQUksRUFBRSxVQUFVLEdBQUcsSUFBSTtBQUNwRCxVQUFFLGtCQUFrQixPQUFPLEtBQUssSUFBSSxFQUFFLFVBQVUsR0FBRyxJQUFJO0FBQ3ZELFVBQUUscUJBQXFCLEtBQUssSUFBSSxFQUFFLFVBQVUsR0FBRyxJQUFJO0FBQ25ELGFBQUssY0FBYyxXQUFXLElBQUk7QUFDbEM7QUFBQSxNQUNGO0FBRUEsVUFBSSxFQUFFLFdBQVcsYUFBYSxFQUFFLFFBQVE7QUFDdEM7QUFBQSxNQUNGO0FBRUEsUUFBRSxXQUFXO0FBQ2IsVUFBSSxLQUFLLHdCQUF3QixHQUFHO0FBQ2xDLGFBQUsseUJBQXlCO0FBQUEsTUFDaEM7QUFDQSxVQUFJLEVBQUUsY0FBYyxHQUFHO0FBQ3JCLFVBQUUsY0FBYyxLQUFLLElBQUksR0FBRyxFQUFFLGNBQWMsWUFBWSxHQUFHO0FBQUEsTUFDN0Q7QUFDQSxVQUFJLEVBQUUsZ0JBQWdCLEdBQUc7QUFDdkIsVUFBRSxnQkFBZ0IsS0FBSyxJQUFJLEdBQUcsRUFBRSxnQkFBZ0IsWUFBWSxHQUFHO0FBQUEsTUFDakU7QUFHQSxVQUFJLEVBQUUsb0JBQW9CLEdBQUc7QUFDM0IsVUFBRSxvQkFBb0IsS0FBSyxJQUFJLEdBQUcsRUFBRSxvQkFBb0IsU0FBUztBQUNqRSxVQUFFLGdCQUFnQixLQUFLLElBQUksS0FBSyxFQUFFLGdCQUFnQixNQUFNLFNBQVM7QUFDakUsVUFBRSxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsRUFBRSxpQkFBaUIsS0FBSyxTQUFTO0FBQ2hFLFlBQUksS0FBSyxVQUFVLFNBQVMsaUJBQWlCLEtBQUssU0FBUyxJQUFJLEtBQUs7QUFDbEUsZUFBSyxVQUFVLEtBQUs7QUFBQSxZQUNsQixNQUFNO0FBQUEsWUFDTixPQUFPLEtBQUssU0FBUyxJQUFJLEtBQUssS0FBSztBQUFBLFlBQ25DLGNBQWMsS0FBSyxTQUFTLElBQUksTUFBTSxPQUFPO0FBQUEsWUFDN0MsWUFBWSxNQUFNLEtBQUssU0FBUyxJQUFJO0FBQUEsWUFDcEMsWUFBWSxLQUFLLFNBQVMsSUFBSSxPQUFPO0FBQUEsWUFDckMsTUFBTTtBQUFBLFlBQ04sU0FBUyxNQUFNLEtBQUssU0FBUyxJQUFJO0FBQUEsWUFDakMsTUFBTTtBQUFBLFVBQ1IsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBR0EsVUFBSSxFQUFFLGNBQWMsR0FBRztBQUNyQixVQUFFLGNBQWMsS0FBSyxJQUFJLEdBQUcsRUFBRSxjQUFjLFNBQVM7QUFDckQsVUFBRSxrQkFBa0IsS0FBSyxFQUFFLGlCQUFpQixLQUFLLElBQUksR0FBRyxZQUFZLENBQUc7QUFDdkUsVUFBRSxVQUFVLEtBQUssSUFBSSxHQUFHLEVBQUUsV0FBVyxJQUFJLFlBQVksRUFBRTtBQUN2RCxVQUFFLGtCQUFrQixLQUFLLElBQUksTUFBTSxFQUFFLG1CQUFtQixJQUFJLFlBQVksRUFBRTtBQUMxRSxVQUFFLHNCQUFzQixJQUFJLFlBQVk7QUFDeEMsYUFBSyxjQUFjLFdBQVcsSUFBSTtBQUNsQztBQUFBLE1BQ0Y7QUFHQSxZQUFNLGFBQWEsRUFBRSxpQkFBaUIsT0FBTztBQUM3QyxZQUFNLGVBQWVBLFFBQU8sRUFBRSxnQkFBZ0IsTUFBTSxLQUFLLEdBQUcsSUFBSTtBQUNoRSxZQUFNLGlCQUNILEtBQUssSUFBSSxFQUFFLFVBQVUsSUFBSSxJQUFJLE1BQU0sS0FBSyxJQUFJLEVBQUUsVUFBVSxJQUFJLElBQUksS0FBTztBQUMxRSxRQUFFLGdCQUFnQkEsT0FBTSxLQUFLLGVBQWUsS0FBSyxlQUFlLElBQUksRUFBRTtBQUV0RSxZQUFNLGlCQUNILEtBQUssSUFBSSxFQUFFLFVBQVUsT0FBTyxHQUFHLElBQUksS0FBSyxLQUFLLElBQUksRUFBRSxVQUFVLElBQUksSUFBSSxLQUFLO0FBQzdFLFFBQUUsZ0JBQWdCQSxPQUFNLEtBQUssZUFBZSxJQUFJLEVBQUU7QUFHbEQsWUFBTSxTQUFTLEVBQUUsZ0JBQWdCLEVBQUUsU0FBUztBQUM1QyxZQUFNLFNBQVMsS0FBSyxJQUFJLEVBQUUsZ0JBQWdCLEVBQUUsU0FBUyxhQUFhO0FBRWxFLFlBQU0sZUFBZUEsT0FBTSxTQUFTLElBQUksT0FBTyxJQUFJO0FBQ25ELFFBQUUsdUJBQXVCLGVBQWUsRUFBRSxzQkFBc0IsS0FBSyxJQUFJLEdBQUcsWUFBWSxHQUFHO0FBRTNGLFlBQU0sYUFBYSxLQUFLLElBQUksSUFBSSxFQUFFLGdCQUFnQixPQUFPLEVBQUUsSUFBSTtBQUMvRCxZQUFNLGVBQWdCLEVBQUUsaUJBQWlCLE1BQU87QUFDaEQsWUFBTSxhQUFhQTtBQUFBLFFBQ2pCLE9BQVEsU0FBUyxLQUFNLE9BQU8sS0FBSyxJQUFJLEVBQUUsa0JBQWtCLElBQUksT0FBTyxhQUFhO0FBQUEsUUFDbkY7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUNBLFFBQUUsb0JBQW9CLGFBQWEsRUFBRSxtQkFBbUIsS0FBSyxJQUFJLEdBQUcsWUFBWSxDQUFHO0FBR25GLFlBQU0sZUFDSixNQUNBLEtBQUssSUFBSSxNQUFNLElBQUksT0FDbkIsU0FBUyxPQUNULEVBQUUsaUJBQWlCLFFBQ2xCLEVBQUUsZUFBZSxLQUFLO0FBQ3pCLFFBQUUsY0FBY0EsT0FBTSxjQUFjLEdBQUcsR0FBRyxJQUFJLEVBQUUsYUFBYSxLQUFLLElBQUksR0FBRyxZQUFZLENBQUc7QUFHeEYsWUFBTSxhQUFhLEVBQUUscUJBQXFCLEVBQUUsa0JBQWtCO0FBQzlELFlBQU0sYUFBYSxDQUFDLEVBQUUscUJBQXFCLEVBQUUsa0JBQWtCO0FBQy9ELFlBQU0sbUJBQW1CO0FBQ3pCLFVBQUksYUFBYSxrQkFBa0I7QUFDakMsVUFBRSxlQUFlO0FBQ2pCLFVBQUUsWUFBWTtBQUFBLE1BQ2hCLFdBQVcsYUFBYSxrQkFBa0I7QUFDeEMsVUFBRSxlQUFlO0FBQ2pCLFVBQUUsWUFBWTtBQUFBLE1BQ2hCLE9BQU87QUFDTCxVQUFFLGVBQWU7QUFDakIsVUFBRSxZQUFZO0FBQUEsTUFDaEI7QUFFQSxVQUFJLEVBQUUsY0FBYztBQUNsQixjQUFNLGNBQWMsS0FBSyxJQUFJLFlBQVksVUFBVSxJQUFJO0FBQ3ZELGNBQU0sYUFBYUEsT0FBTSxFQUFFLGdCQUFnQixLQUFLLE1BQU0sQ0FBRztBQUN6RCxjQUFNLFdBQVcsRUFBRSxpQkFBaUIsSUFBTSxRQUFRLE9BQU8sY0FBYyxPQUFPO0FBQzlFLFVBQUUsZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEVBQUUsZ0JBQWdCLFVBQVUsU0FBUztBQUNuRSxVQUFFLGlCQUFpQixLQUFLLElBQUksS0FBSyxFQUFFLGtCQUFrQixLQUFLLGNBQWMsTUFBTSxTQUFTO0FBR3ZGLFlBQUksS0FBSyxVQUFVLFNBQVMsaUJBQWlCLEtBQUssU0FBUyxJQUFJLEtBQUs7QUFDbEUsZUFBSyxVQUFVLEtBQUs7QUFBQSxZQUNsQixNQUFNO0FBQUEsWUFDTixPQUFPLEtBQUssU0FBUyxJQUFJLEtBQUssS0FBSztBQUFBLFlBQ25DLGNBQWMsRUFBRSxjQUFjLFVBQVUsT0FBTztBQUFBLFlBQy9DLGFBQWEsS0FBSyxTQUFTLElBQUksT0FBTztBQUFBLFlBQ3RDLFlBQVksRUFBRSxjQUFjLFVBQVUsS0FBSyxNQUFNLE9BQU8sS0FBSyxTQUFTLElBQUk7QUFBQSxZQUMxRSxNQUFNO0FBQUEsWUFDTixTQUFTLElBQU0sS0FBSyxTQUFTLElBQUk7QUFBQSxZQUNqQyxNQUFNLElBQU0sS0FBSyxTQUFTLElBQUk7QUFBQSxVQUNoQyxDQUFDO0FBQUEsUUFDSDtBQUVBLFlBQUksS0FBSyx5QkFBeUIsR0FBRztBQUNuQyxlQUFLLHdCQUF3QjtBQUM3QixlQUFLLFVBQVUsZUFBZTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixPQUFPO0FBRUwsVUFBRSxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsRUFBRSxpQkFBaUIsTUFBTSxTQUFTO0FBQUEsTUFDbkU7QUFHQSxVQUFJLEVBQUUsU0FBUyxXQUFXLEVBQUUsVUFBVSxLQUFLO0FBQ3pDLGNBQU0sV0FBVyxLQUFLLElBQUksRUFBRSxVQUFVLElBQUksS0FBSyxJQUFJLElBQUk7QUFDdkQsVUFBRSxTQUFTLFVBQVVBLE9BQU0sRUFBRSxTQUFTLFVBQVUsV0FBVyxPQUFPLFdBQVcsSUFBSSxFQUFFO0FBQUEsTUFDckY7QUFJQSxZQUFNLFNBQVMsRUFBRSxnQkFBZ0IsT0FBTztBQUN4QyxZQUFNLFlBQ0osRUFBRSxnQkFBZ0IsS0FDZCxJQUNBQSxPQUFNLEtBQUssSUFBSSxPQUFPLFFBQVEsS0FBSyxJQUFJQSxRQUFPLEVBQUUsZ0JBQWdCLE1BQU0sSUFBSSxHQUFHLENBQUMsR0FBRyxHQUFHLENBQUM7QUFFM0YsWUFBTSxLQUFLLEVBQUUsU0FBUyxVQUFVO0FBQ2hDLFlBQU0sS0FBSyxJQUFJO0FBQ2YsWUFBTSxjQUFjQSxPQUFNLElBQUksS0FBSyxJQUFJLE1BQU0sQ0FBRztBQUVoRCxZQUFNLG9CQUFvQixLQUFLLElBQUlBLE9BQU0sRUFBRSxZQUFZLEtBQUssTUFBTSxDQUFDLEdBQUcsSUFBSTtBQUMxRSxZQUFNLGVBQWVBLE9BQU0sSUFBSSxFQUFFLGlCQUFpQixRQUFTLEVBQUUsWUFBWSxPQUFRLE1BQU0sQ0FBRztBQUUxRixZQUFNLGdCQUFnQixZQUFZLGNBQWMsb0JBQW9CLGVBQWU7QUFDbkYsWUFBTSxjQUFjLEVBQUUsU0FBUyxjQUFjO0FBQzdDLFlBQU0sa0JBQWtCLGdCQUFnQjtBQUd4QyxZQUFNLGVBQ0gsRUFBRSxnQkFBZ0IsT0FBTyxRQUFRLElBQUksRUFBRSxZQUFZLE9BQU8sT0FBTyxFQUFFLGlCQUFpQjtBQUN2RixZQUFNLGNBQWMsY0FBYyxPQUFPLGtCQUFrQjtBQUMzRCxRQUFFLGdCQUFnQkEsT0FBTSxFQUFFLGlCQUFpQixjQUFjLGVBQWUsWUFBWSxNQUFNLElBQUksR0FBRztBQUdqRyxZQUFNLFVBQVUsS0FBSyxJQUFJLElBQUksV0FBVztBQUN4QyxZQUFNLE9BQU8sZ0JBQWdCO0FBQzdCLFFBQUUsWUFBWSxPQUFPLEVBQUUsV0FBVyxLQUFLLElBQUksR0FBRyxZQUFZLEdBQUc7QUFDN0QsVUFBSSxFQUFFLFVBQVUsRUFBRSxPQUFPO0FBQ3ZCLFVBQUUsUUFBUSxFQUFFO0FBQUEsTUFDZDtBQUdBLFlBQU0sT0FBTyxNQUFNLG9CQUFvQixlQUFlO0FBQ3RELFlBQU0sVUFBVSxFQUFFLGdCQUFnQjtBQUNsQyxZQUFNLFVBQVUsTUFBTyxFQUFFLFNBQVMsZ0JBQWdCLE1BQU87QUFDekQsWUFBTSxZQUFhLFVBQVUsVUFBVSxPQUFRO0FBQy9DLFFBQUUsa0JBQWtCLFlBQVksRUFBRSxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsWUFBWSxDQUFHO0FBRzlFLFVBQUksRUFBRSxXQUFXLEdBQUs7QUFDcEIsVUFBRSxtQkFBbUI7QUFDckIsYUFBSyxxQkFBcUI7QUFDMUIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLGdCQUFnQixjQUFjLEdBQUc7QUFDM0QsVUFBRSxpQkFBaUIsS0FBSyxJQUFJLEtBQUssRUFBRSxpQkFBaUIsUUFBUSxRQUFRLFNBQVM7QUFDN0UsVUFBRSxTQUFTLFFBQVEsT0FBTztBQUFBLE1BQzVCLFdBQVcsZ0JBQWdCLElBQUk7QUFDN0IsYUFBSyxvQkFBb0IsS0FBSyxJQUFJLEdBQUcsS0FBSyxvQkFBb0IsWUFBWSxHQUFHO0FBQzdFLFVBQUUsaUJBQWlCLEtBQUssSUFBSSxLQUFLLEVBQUUsaUJBQWlCLGdCQUFnQixRQUFRLFNBQVM7QUFDckYsVUFBRSxTQUFTLGdCQUFnQixPQUFPO0FBQUEsTUFDcEM7QUFHQSxVQUFJLEVBQUUsU0FBUyxZQUFZLGdCQUFnQixJQUFJO0FBQzdDLFVBQUUsWUFBWSxLQUFLLElBQUksS0FBSyxFQUFFLFlBQWEsZ0JBQWdCLE1BQU8sTUFBTSxTQUFTO0FBQUEsTUFDbkY7QUFHQSxRQUFFLFFBQVEsRUFBRSxnQkFBZ0IsS0FBSyxJQUFJLEVBQUUsZ0JBQWdCLEtBQUssSUFBSSxFQUFFLGdCQUFnQixJQUFJLElBQUk7QUFHMUYsVUFBSSxDQUFDLEVBQUUsZ0JBQWdCO0FBQ3JCLFlBQUksRUFBRSxrQkFBa0IsUUFBUSxDQUFDLEVBQUUsYUFBYSxTQUFTLG1CQUFtQixHQUFHO0FBQzdFLGVBQUssZUFBZSxtQkFBbUI7QUFBQSxRQUN6QyxXQUFXLEVBQUUsZ0JBQWdCLENBQUMsRUFBRSxhQUFhLFNBQVMsY0FBYyxHQUFHO0FBQ3JFLGVBQUssZUFBZSxjQUFjO0FBQUEsUUFDcEMsV0FDRSxFQUFFLGdCQUFnQixNQUNsQixFQUFFLGtCQUFrQixNQUNwQixDQUFDLEVBQUUsYUFBYSxTQUFTLG9CQUFvQixHQUM3QztBQUNBLGVBQUssZUFBZSxvQkFBb0I7QUFBQSxRQUMxQyxXQUFXLEtBQUsscUJBQXFCLE9BQU8sQ0FBQyxFQUFFLFNBQVMsVUFBVTtBQUNoRSxZQUFFLFNBQVMsV0FBVztBQUN0QixlQUFLLGVBQWUsYUFBYTtBQUFBLFFBQ25DLFdBQVcsRUFBRSxTQUFTLE9BQU8sQ0FBQyxFQUFFLFNBQVMsU0FBUztBQUNoRCxZQUFFLFNBQVMsVUFBVTtBQUNyQixlQUFLLGVBQWUsaUJBQWlCO0FBQUEsUUFDdkMsV0FBVyxFQUFFLFNBQVMsT0FBTyxDQUFDLEVBQUUsU0FBUyxlQUFlO0FBQ3RELFlBQUUsU0FBUyxnQkFBZ0I7QUFDM0IsZUFBSyxlQUFlLGVBQWU7QUFBQSxRQUNyQztBQUFBLE1BQ0Y7QUFHQSxVQUFJLEVBQUUsaUJBQWlCLEdBQUc7QUFDeEIsVUFBRSxnQkFBZ0I7QUFDbEIsVUFBRSxTQUFTO0FBQ1gsVUFBRSxpQkFDQTtBQUNGLGFBQUssVUFBVSxXQUFXO0FBQzFCLGFBQUssVUFBVSxhQUFhO0FBQzVCO0FBQUEsTUFDRjtBQUdBLFlBQU0sa0JBQWtCQSxPQUFNLGdCQUFnQixLQUFLLEdBQUcsR0FBRztBQUN6RCxXQUFLLGNBQWMsV0FBVyxlQUFlO0FBQUEsSUFDL0M7QUFBQSxJQUVRLGNBQWMsSUFBWSxpQkFBK0I7QUFDL0QsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFlBQVksT0FBUSxFQUFFLGdCQUFnQixNQUFPO0FBR25ELFdBQUssb0JBQW9CLGtCQUFrQixLQUFLO0FBQ2hELGFBQU8sS0FBSyxvQkFBb0IsR0FBRztBQUNqQyxhQUFLLG9CQUFvQjtBQUN6QixjQUFNLFFBQVEsS0FBSyxTQUFTLElBQUksS0FBSyxLQUFLO0FBQzFDLGNBQU0sU0FBUyxFQUFFLHFCQUFxQixPQUFPLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDdEUsWUFBSSxLQUFLLE9BQU8sU0FBUyxZQUFZO0FBQ25DLGVBQUssT0FBTyxLQUFLO0FBQUEsWUFDZjtBQUFBLFlBQ0EsY0FBY0EsT0FBTSxRQUFRLE9BQU8sSUFBSTtBQUFBLFlBQ3ZDLEtBQUs7QUFBQSxZQUNMLFFBQVEsT0FBTyxLQUFLLFNBQVMsSUFBSTtBQUFBLFlBQ2pDLFFBQVEsSUFBSSxrQkFBa0I7QUFBQSxVQUNoQyxDQUFDO0FBQUEsUUFDSDtBQUNBLFlBQUksS0FBSyxVQUFVLFNBQVMsaUJBQWlCLEtBQUssU0FBUyxJQUFJLE1BQU07QUFDbkUsZUFBSyxVQUFVLEtBQUs7QUFBQSxZQUNsQixNQUFNO0FBQUEsWUFDTjtBQUFBLFlBQ0EsY0FBY0EsT0FBTSxRQUFRLE9BQU8sSUFBSTtBQUFBLFlBQ3ZDLFlBQVksT0FBTyxLQUFLLFNBQVMsSUFBSTtBQUFBLFlBQ3JDLFlBQVksS0FBSyxTQUFTLElBQUksTUFBTSxJQUFJLE1BQU07QUFBQSxZQUM5QyxNQUFNO0FBQUEsWUFDTixTQUFTLE1BQU0sS0FBSyxTQUFTLElBQUk7QUFBQSxZQUNqQyxNQUFNLE1BQU0sS0FBSyxTQUFTLElBQUk7QUFBQSxVQUNoQyxDQUFDO0FBQUEsUUFDSDtBQUNBLFlBQUksRUFBRSxXQUFXLFdBQVc7QUFDMUIsZUFBSyxVQUFVLGdCQUFnQixlQUFlO0FBQUEsUUFDaEQ7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEtBQUssT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDaEQsYUFBSyxPQUFPLENBQUMsRUFBRSxPQUFPO0FBQ3RCLFlBQUksS0FBSyxPQUFPLENBQUMsRUFBRSxPQUFPLEtBQUssT0FBTyxDQUFDLEVBQUUsUUFBUTtBQUMvQyxlQUFLLE9BQU8sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksS0FBSyxVQUFVLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNuRCxjQUFNLElBQUksS0FBSyxVQUFVLENBQUM7QUFDMUIsWUFBSSxFQUFFLFNBQVMsZUFBZSxFQUFFLFNBQVMsV0FBVztBQUNsRCxZQUFFLFNBQVMsRUFBRSxRQUFRLEVBQUUsYUFBYSxZQUFZLE9BQU8sS0FBSyxLQUFLO0FBRWpFLGdCQUFNLE9BQU8sS0FBSyxJQUFJLEVBQUUsUUFBUSxJQUFJLEVBQUUsVUFBVSxDQUFDLElBQUksRUFBRSxrQkFBa0I7QUFDekUsZ0JBQU0sVUFBVUEsT0FBTSxFQUFFLHFCQUFxQixPQUFPLE1BQU0sT0FBTyxJQUFJO0FBQ3JFLFlBQUUsaUJBQWlCLFVBQVUsRUFBRSxnQkFBZ0IsS0FBSyxPQUFPLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDcEYsWUFBRSxlQUFlQSxPQUFNLEVBQUUsY0FBYyxPQUFPLElBQUk7QUFBQSxRQUNwRCxPQUFPO0FBQ0wsWUFBRSxRQUFRO0FBQ1YsWUFBRSxTQUFTLEVBQUUsUUFBUSxFQUFFLGFBQWEsT0FBTyxLQUFLLEtBQUs7QUFDckQsWUFBRSxlQUFlQSxPQUFNLEVBQUUsZUFBZSxFQUFFLFlBQVksSUFBSSxPQUFPLElBQUk7QUFDckUsY0FBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLGlCQUFLLFVBQVUsT0FBTyxHQUFHLENBQUM7QUFBQSxVQUM1QjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ3ZmQSxNQUFNLGNBQWM7QUFFcEIsTUFBTSxlQUE4QjtBQUFBLElBQ2xDLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLE9BQU87QUFBQSxJQUNQLHFCQUFxQjtBQUFBLElBQ3JCLGtCQUFrQixDQUFDO0FBQUEsRUFDckI7QUFFQSxpQkFBZSxjQUFzQztBQUNuRCxVQUFNLE1BQU0sTUFBTSxVQUF5QyxhQUFhLElBQUk7QUFDNUUsUUFBSSxDQUFDLE9BQU8sT0FBTyxRQUFRLFVBQVU7QUFDbkMsYUFBTyxFQUFFLEdBQUcsY0FBYyxrQkFBa0IsQ0FBQyxFQUFFO0FBQUEsSUFDakQ7QUFDQSxXQUFPO0FBQUEsTUFDTCxlQUFlO0FBQUEsTUFDZixXQUFXLE9BQU8sU0FBUyxJQUFJLFNBQVMsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJLFNBQVUsSUFBSTtBQUFBLE1BQzFFLE9BQU8sT0FBTyxTQUFTLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUksS0FBTSxJQUFJO0FBQUEsTUFDOUQscUJBQXFCLE9BQU8sU0FBUyxJQUFJLG1CQUFtQixJQUN4RCxLQUFLLElBQUksR0FBRyxJQUFJLG1CQUFvQixJQUNwQztBQUFBLE1BQ0osa0JBQWtCLE1BQU0sUUFBUSxJQUFJLGdCQUFnQixJQUFJLElBQUksbUJBQW1CLENBQUM7QUFBQSxJQUNsRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLGFBQU4sTUFBaUI7QUFBQSxJQUNQO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxRQUF1QixFQUFFLEdBQUcsY0FBYyxrQkFBa0IsQ0FBQyxFQUFFO0FBQUEsSUFDL0QsT0FBTyxvQkFBSSxJQUFZO0FBQUEsSUFDdkIsWUFBWTtBQUFBLElBQ1osUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBQ1gsa0JBQWtCLG9CQUFJLElBQVk7QUFBQSxJQUUxQyxjQUFjO0FBQ1osWUFBTSxTQUFTLFNBQVMsZUFBZSxhQUFhO0FBQ3BELFVBQUksQ0FBQyxPQUFRLE9BQU0sSUFBSSxNQUFNLHNCQUFzQjtBQUVuRCxXQUFLLFFBQVEsSUFBSSxhQUFhO0FBQzlCLFdBQUssV0FBVyxJQUFJLGdCQUFnQixNQUFNO0FBRTFDLFdBQUssTUFBTSxJQUFJLGtCQUFrQjtBQUFBLFFBQy9CLGtCQUFrQixNQUFNO0FBQ3RCLGVBQUssTUFBTSxjQUFjO0FBQ3pCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsUUFDQSxlQUFlLENBQUMsY0FBYztBQUM1QixlQUFLLE1BQU0sZ0JBQWdCLFNBQVM7QUFBQSxRQUN0QztBQUFBLFFBQ0EsY0FBYyxNQUFNO0FBQ2xCLGVBQUssTUFBTSxlQUFlO0FBQUEsUUFDNUI7QUFBQSxRQUNBLFlBQVksTUFBTTtBQUNoQixlQUFLLE1BQU0saUJBQWlCO0FBQUEsUUFDOUI7QUFBQSxRQUNBLFVBQVUsTUFBTTtBQUNkLGVBQUssTUFBTSxXQUFXO0FBQUEsUUFDeEI7QUFBQSxRQUNBLFlBQVksTUFBTTtBQUNoQixlQUFLLE1BQU0sYUFBYTtBQUFBLFFBQzFCO0FBQUEsUUFDQSxZQUFZLE1BQU07QUFDaEIsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLE1BQU0sSUFBSSxXQUFXO0FBQUEsUUFDeEIsU0FBUyxDQUFDLGlCQUFpQixLQUFLLFVBQVUsWUFBWTtBQUFBLFFBQ3RELFdBQVcsTUFBTSxLQUFLLFVBQVUsSUFBSTtBQUFBLFFBQ3BDLGlCQUFpQixDQUFDLEtBQUssVUFBVTtBQUMvQixlQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGVBQUssSUFBSSxXQUFXLEtBQUssS0FBSztBQUFBLFFBQ2hDO0FBQUEsUUFDQSxZQUFZLE1BQU07QUFDaEIsZUFBSyxNQUFNLGtCQUFrQjtBQUM3QixlQUFLLElBQUksb0JBQW9CO0FBQUEsUUFDL0I7QUFBQSxRQUNBLFVBQVUsTUFBTTtBQUNkLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxJQUFJLGNBQWM7QUFBQSxRQUN6QjtBQUFBLFFBQ0EsWUFBWSxNQUFNO0FBQ2hCLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxJQUFJLGdCQUFnQjtBQUFBLFFBQzNCO0FBQUEsUUFDQSxnQkFBZ0IsTUFBTTtBQUNwQixlQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGVBQUssTUFBTSxZQUFZO0FBQ3ZCLGNBQUksS0FBSyxJQUFJLE1BQU0sZ0JBQWdCLGVBQWUsU0FBUyxHQUFHO0FBQzVELGlCQUFLLElBQUksTUFBTSxpQkFBaUI7QUFBQSxVQUNsQyxPQUFPO0FBQ0wsaUJBQUssSUFBSSxNQUFNLGdCQUFnQjtBQUFBLFVBQ2pDO0FBQUEsUUFDRjtBQUFBLFFBQ0EsZ0JBQWdCLE1BQU07QUFDcEIsZUFBSyxNQUFNLGtCQUFrQjtBQUM3QixlQUFLLE1BQU0sWUFBWTtBQUN2QixlQUFLLElBQUksTUFBTSxpQkFBaUI7QUFBQSxRQUNsQztBQUFBLFFBQ0EsZ0JBQWdCLE1BQU07QUFDcEIsZUFBSyxNQUFNLFlBQVk7QUFDdkIsZUFBSyxJQUFJLGVBQWU7QUFBQSxRQUMxQjtBQUFBLFFBQ0EsY0FBYyxNQUFNO0FBQ2xCLGdCQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsaUJBQU87QUFBQSxRQUNUO0FBQUEsUUFDQSxtQkFBbUIsQ0FBQyxTQUFTO0FBQzNCLGVBQUssTUFBTSxZQUFZO0FBQ3ZCLGVBQUssWUFBWTtBQUNqQixjQUFJLE1BQU07QUFDUixpQkFBSyxJQUFJLGdCQUFnQixLQUFLLElBQUksS0FBSztBQUN2QyxpQkFBSyxJQUFJLE1BQU0sU0FBUztBQUFBLFVBQzFCLFdBQVcsQ0FBQyxLQUFLLElBQUksTUFBTSxnQkFBZ0I7QUFDekMsaUJBQUssSUFBSSxNQUFNLFNBQVM7QUFBQSxVQUMxQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLElBQUksYUFBYSxLQUFLLE1BQU0sUUFBUSxDQUFDO0FBQzFDLFdBQUssSUFBSSxnQkFBZ0IsS0FBSyxJQUFJLEtBQUs7QUFFdkMsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxLQUFLLGdCQUFnQjtBQUcxQixXQUFLLFNBQVMsT0FBTyxPQUFPLEtBQUssTUFBTTtBQUNyQyxhQUFLLFNBQVMsT0FBTyxLQUFLLElBQUksT0FBTyxLQUFLLElBQUksV0FBVyxLQUFLLElBQUksTUFBTTtBQUFBLE1BQzFFLENBQUM7QUFFRCxXQUFLLFdBQVcsWUFBWSxJQUFJO0FBQ2hDLFdBQUssUUFBUSxzQkFBc0IsS0FBSyxJQUFJO0FBQUEsSUFDOUM7QUFBQSxJQUVBLE1BQWMsa0JBQWlDO0FBQzdDLFdBQUssUUFBUSxNQUFNLFlBQVk7QUFDL0IsV0FBSyxJQUFJLGNBQWMsS0FBSyxLQUFLO0FBQ2pDO0FBQUEsUUFDRSxNQUFNO0FBQ0osZUFBSyxxQkFBcUI7QUFDMUIsaUJBQU8sRUFBRSxDQUFDLFdBQVcsR0FBRyxLQUFLLE1BQU07QUFBQSxRQUNyQztBQUFBLFFBQ0EsRUFBRSxZQUFZLEtBQU07QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxZQUFNLElBQUksS0FBSyxJQUFJO0FBQ25CLFdBQUssTUFBTSxZQUFZLEtBQUssSUFBSSxLQUFLLE1BQU0sV0FBVyxLQUFLLE1BQU0sRUFBRSxLQUFLLENBQUM7QUFDekUsV0FBSyxNQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssTUFBTSxPQUFPLE9BQU8sRUFBRSxNQUFNLFFBQVEsQ0FBQyxDQUFDLENBQUM7QUFDeEUsV0FBSyxNQUFNLHNCQUFzQixLQUFLO0FBQUEsUUFDcEMsS0FBSyxNQUFNO0FBQUEsUUFDWCxPQUFPLEVBQUUsZ0JBQWdCLFFBQVEsQ0FBQyxDQUFDO0FBQUEsTUFDckM7QUFDQSxZQUFNLFNBQVMsb0JBQUksSUFBSSxDQUFDLEdBQUcsS0FBSyxNQUFNLGtCQUFrQixHQUFHLEVBQUUsWUFBWSxDQUFDO0FBQzFFLFdBQUssTUFBTSxtQkFBbUIsTUFBTSxLQUFLLE1BQU07QUFBQSxJQUNqRDtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssSUFBSSxjQUFjLEtBQUssS0FBSztBQUNqQyxXQUFLLFVBQVUsYUFBYSxLQUFLLEtBQUs7QUFBQSxJQUN4QztBQUFBLElBRU8sVUFBVSxlQUFlLE9BQWE7QUFDM0MsV0FBSyxNQUFNLGtCQUFrQjtBQUM3QixXQUFLLE1BQU0sWUFBWTtBQUN2QixXQUFLLFlBQVk7QUFDakIsV0FBSyxJQUFJLFlBQVksWUFBWTtBQUNqQyxXQUFLLElBQUksZ0JBQWdCLEtBQUssSUFBSSxLQUFLO0FBQ3ZDLFdBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLO0FBQUEsSUFDOUI7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixhQUFPLGlCQUFpQixVQUFVLE1BQU0sS0FBSyxTQUFTLE9BQU8sQ0FBQztBQUU5RCxhQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxjQUFNLE9BQU8sRUFBRTtBQUNmLGFBQUssS0FBSyxJQUFJLElBQUk7QUFFbEIsWUFBSSxLQUFLLElBQUksTUFBTSxXQUFXLFlBQVksU0FBUyxXQUFXLFNBQVMsVUFBVTtBQUMvRSxZQUFFLGVBQWU7QUFDakIsZUFBSyxVQUFVLEtBQUs7QUFDcEI7QUFBQSxRQUNGO0FBRUEsWUFBSSxLQUFLLElBQUksTUFBTSxtQkFBbUIsU0FBUyxXQUFXLFNBQVMsV0FBVyxTQUFTLFdBQVc7QUFDaEcsWUFBRSxlQUFlO0FBQ2pCLGVBQUssTUFBTSxZQUFZO0FBQ3ZCLGVBQUssSUFBSSxlQUFlO0FBQ3hCO0FBQUEsUUFDRjtBQUVBLFlBQUksS0FBSyxJQUFJLE1BQU0sV0FBVyxlQUFlLFNBQVMsV0FBVyxTQUFTLFVBQVU7QUFDbEYsWUFBRSxlQUFlO0FBQ2pCLGVBQUssVUFBVSxJQUFJO0FBQ25CO0FBQUEsUUFDRjtBQUVBLFlBQUksS0FBSyxJQUFJLE1BQU0sV0FBVyxhQUFhLENBQUMsS0FBSyxJQUFJLE1BQU0sUUFBUTtBQUNqRSxjQUFJLFNBQVMsUUFBUTtBQUNuQixpQkFBSyxNQUFNLGtCQUFrQjtBQUM3QixpQkFBSyxJQUFJLG9CQUFvQjtBQUFBLFVBQy9CLFdBQVcsU0FBUyxRQUFRO0FBQzFCLGlCQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGlCQUFLLElBQUksY0FBYztBQUFBLFVBQ3pCLFdBQVcsU0FBUyxRQUFRO0FBQzFCLGlCQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGlCQUFLLElBQUksZ0JBQWdCO0FBQUEsVUFDM0I7QUFBQSxRQUNGO0FBQUEsTUFDRixDQUFDO0FBRUQsYUFBTyxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDdEMsYUFBSyxLQUFLLE9BQU8sRUFBRSxJQUFJO0FBQUEsTUFDekIsQ0FBQztBQUdELGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQSxNQUFNO0FBQ0osZUFBSyxNQUFNLGtCQUFrQjtBQUFBLFFBQy9CO0FBQUEsUUFDQSxFQUFFLFNBQVMsS0FBSztBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQXNCLElBQWtCO0FBQzlDLFVBQUksS0FBSyxJQUFJLE1BQU0sV0FBVyxhQUFhLEtBQUssSUFBSSxNQUFNLE9BQVE7QUFFbEUsWUFBTSxPQUFPLEtBQUs7QUFDbEIsWUFBTSxJQUFJLEtBQUssSUFBSSxNQUFNO0FBR3pCLFVBQUksS0FBSyxLQUFLLElBQUksV0FBVyxLQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sR0FBRztBQUN2RCxhQUFLLElBQUksV0FBVyxpQkFBaUIsRUFBRSxnQkFBZ0IsSUFBSTtBQUFBLE1BQzdEO0FBQ0EsVUFBSSxLQUFLLEtBQUssSUFBSSxZQUFZLEtBQUssS0FBSyxLQUFLLElBQUksTUFBTSxHQUFHO0FBQ3hELGFBQUssSUFBSSxXQUFXLGlCQUFpQixFQUFFLGdCQUFnQixJQUFJO0FBQUEsTUFDN0Q7QUFDQSxVQUFJLEtBQUssS0FBSyxJQUFJLFdBQVcsS0FBSyxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUc7QUFDdkQsYUFBSyxJQUFJLFdBQVcsaUJBQWlCLEVBQUUsZ0JBQWdCLElBQUk7QUFBQSxNQUM3RDtBQUNBLFVBQUksS0FBSyxLQUFLLElBQUksU0FBUyxLQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sR0FBRztBQUNyRCxhQUFLLElBQUksV0FBVyxpQkFBaUIsRUFBRSxnQkFBZ0IsSUFBSTtBQUFBLE1BQzdEO0FBQ0EsVUFBSSxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUc7QUFDekIsYUFBSyxJQUFJLFdBQVcsZUFBZSxFQUFFLGNBQWMsSUFBSTtBQUFBLE1BQ3pEO0FBQ0EsVUFBSSxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUc7QUFDekIsYUFBSyxJQUFJLFdBQVcsZUFBZSxFQUFFLGNBQWMsSUFBSTtBQUFBLE1BQ3pEO0FBR0EsWUFBTSxPQUFPLFVBQVUsY0FBYyxVQUFVLFlBQVksSUFBSSxDQUFDO0FBQ2hFLFlBQU0sTUFBTSxRQUFRLEtBQUssQ0FBQztBQUMxQixVQUFJLEtBQUs7QUFDUCxjQUFNLFdBQVc7QUFDakIsY0FBTSxNQUFNLEtBQUssSUFBSSxJQUFJLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxXQUFXLElBQUksS0FBSyxDQUFDLElBQUk7QUFDbEUsY0FBTSxNQUFNLEtBQUssSUFBSSxJQUFJLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxXQUFXLElBQUksS0FBSyxDQUFDLElBQUk7QUFDbEUsY0FBTSxNQUFNLEtBQUssSUFBSSxJQUFJLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxXQUFXLElBQUksS0FBSyxDQUFDLElBQUk7QUFDbEUsWUFBSSxRQUFRLEVBQUcsTUFBSyxJQUFJLFdBQVcsaUJBQWlCLEVBQUUsZ0JBQWdCLE1BQU0sSUFBSTtBQUNoRixZQUFJLFFBQVEsRUFBRyxNQUFLLElBQUksV0FBVyxpQkFBaUIsRUFBRSxnQkFBZ0IsTUFBTSxJQUFJO0FBQ2hGLFlBQUksUUFBUSxFQUFHLE1BQUssSUFBSSxXQUFXLGVBQWUsRUFBRSxjQUFjLE1BQU0sSUFBSTtBQUU1RSxjQUFNLFlBQVksQ0FBQyxLQUFhLE9BQXlCO0FBQ3ZELGdCQUFNLFVBQVUsUUFBUSxJQUFJLFFBQVEsR0FBRyxHQUFHLE9BQU87QUFDakQsY0FBSSxXQUFXLENBQUMsS0FBSyxnQkFBZ0IsSUFBSSxHQUFHLEdBQUc7QUFDN0MsaUJBQUssZ0JBQWdCLElBQUksR0FBRztBQUM1QixlQUFHO0FBQUEsVUFDTCxXQUFXLENBQUMsU0FBUztBQUNuQixpQkFBSyxnQkFBZ0IsT0FBTyxHQUFHO0FBQUEsVUFDakM7QUFBQSxRQUNGO0FBQ0Esa0JBQVUsR0FBRyxNQUFNLEtBQUssSUFBSSxvQkFBb0IsQ0FBQztBQUNqRCxrQkFBVSxHQUFHLE1BQU0sS0FBSyxJQUFJLGNBQWMsQ0FBQztBQUMzQyxrQkFBVSxHQUFHLE1BQU0sS0FBSyxJQUFJLGdCQUFnQixDQUFDO0FBQUEsTUFDL0M7QUFBQSxJQUNGO0FBQUEsSUFFUSxPQUFPLENBQUMsUUFBc0I7QUFDcEMsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxJQUFJLE1BQU0sS0FBSyxZQUFZLEdBQUksQ0FBQztBQUNuRSxXQUFLLFdBQVc7QUFFaEIsV0FBSyxzQkFBc0IsRUFBRTtBQUM3QixXQUFLLElBQUksS0FBSyxFQUFFO0FBRWhCLFlBQU0sSUFBSSxLQUFLLElBQUk7QUFDbkIsV0FBSyxNQUFNO0FBQUEsUUFDVCxFQUFFLFdBQVcsYUFBYSxDQUFDLEVBQUUsVUFBVSxFQUFFLGVBQWU7QUFBQSxRQUN4RCxFQUFFLFNBQVM7QUFBQSxRQUNYLEVBQUU7QUFBQSxRQUNGLEVBQUU7QUFBQSxNQUNKO0FBRUEsV0FBSyxTQUFTLE9BQU8sR0FBRyxLQUFLLElBQUksV0FBVyxLQUFLLElBQUksTUFBTTtBQUMzRCxXQUFLLElBQUksS0FBSyxDQUFDO0FBRWYsV0FBSyxRQUFRLHNCQUFzQixLQUFLLElBQUk7QUFBQSxJQUM5QztBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFlBQU0sT0FBTztBQUNiLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUFRO0FBQ1YsZ0JBQU0sSUFBSSxLQUFLLElBQUk7QUFDbkIsaUJBQU87QUFBQSxZQUNMLFFBQVEsRUFBRTtBQUFBLFlBQ1YsT0FBTyxLQUFLLE1BQU0sRUFBRSxLQUFLO0FBQUEsWUFDekIsT0FBTyxFQUFFO0FBQUEsWUFDVCxRQUFRO0FBQUEsY0FDTixlQUFlLE9BQU8sRUFBRSxjQUFjLFFBQVEsQ0FBQyxDQUFDO0FBQUEsY0FDaEQsV0FBVyxLQUFLLE1BQU0sRUFBRSxTQUFTO0FBQUEsY0FDakMsU0FBUyxPQUFPLEVBQUUsUUFBUSxRQUFRLENBQUMsQ0FBQztBQUFBLGNBQ3BDLGVBQWUsS0FBSyxNQUFNLEVBQUUsYUFBYTtBQUFBLGNBQ3pDLGdCQUFnQixLQUFLLE1BQU0sRUFBRSxjQUFjO0FBQUEsWUFDN0M7QUFBQSxZQUNBLGdCQUFnQixFQUFFO0FBQUEsWUFDbEIsUUFBUSxFQUFFO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLElBQUksU0FBaUI7QUFDbkIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sU0FBUyxVQUFVO0FBQ3pCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxJQUFJLEtBQUssTUFBTTtBQUFBLFVBQ3RCO0FBQ0EsZUFBSyxTQUFTLE9BQU8sS0FBSyxJQUFJLE9BQU8sS0FBSyxJQUFJLFdBQVcsS0FBSyxJQUFJLE1BQU07QUFDeEUsZUFBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUs7QUFBQSxRQUM5QjtBQUFBLFFBQ0EsUUFBUTtBQUNOLGVBQUssSUFBSSxNQUFNLFNBQVM7QUFBQSxRQUMxQjtBQUFBLFFBQ0EsU0FBUztBQUNQLGNBQUksQ0FBQyxLQUFLLGFBQWEsQ0FBQyxLQUFLLElBQUksTUFBTSxnQkFBZ0I7QUFDckQsaUJBQUssSUFBSSxNQUFNLFNBQVM7QUFBQSxVQUMxQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLE1BQU0sZUFBZSxPQUFPO0FBQzFCLGVBQUssVUFBVSxZQUFZO0FBQUEsUUFDN0I7QUFBQSxRQUNBLFdBQVcsS0FBMEIsT0FBZTtBQUNsRCxlQUFLLElBQUksV0FBVyxLQUFLLEtBQUs7QUFDOUIsZUFBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUs7QUFBQSxRQUM5QjtBQUFBLFFBQ0Esc0JBQXNCO0FBQ3BCLGlCQUFPLEtBQUssSUFBSSxvQkFBb0I7QUFBQSxRQUN0QztBQUFBLFFBQ0EsZ0JBQWdCO0FBQ2QsaUJBQU8sS0FBSyxJQUFJLGNBQWM7QUFBQSxRQUNoQztBQUFBLFFBQ0Esa0JBQWtCO0FBQ2hCLGlCQUFPLEtBQUssSUFBSSxnQkFBZ0I7QUFBQSxRQUNsQztBQUFBLFFBQ0EsZUFBZTtBQUNiLGVBQUssSUFBSSxlQUFlO0FBQ3hCLGVBQUssSUFBSSxNQUFNLGlCQUFpQjtBQUNoQyxlQUFLLElBQUksS0FBSyxLQUFLLElBQUksS0FBSztBQUFBLFFBQzlCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsU0FBTyxpQkFBaUIsb0JBQW9CLE1BQU07QUFDaEQsUUFBSSxXQUFXO0FBQUEsRUFDakIsQ0FBQzsiLAogICJuYW1lcyI6IFsiY2xhbXAiXQp9Cg==
