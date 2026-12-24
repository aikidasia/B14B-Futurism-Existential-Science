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
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    humOsc1 = null;
    humOsc2 = null;
    humGain = null;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "wave_cloak_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/ambient_bgm.mp3",
        tick: "assets/audio/tuning_tick.wav",
        click: "assets/audio/ui_click.wav",
        lock: "assets/audio/harmonic_lock.wav",
        hit: "assets/audio/wave_hit.wav",
        clear: "assets/audio/stage_clear.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
      this.ensureResonanceHum();
    }
    ensureResonanceHum() {
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || this.humGain) return;
      try {
        const gain = ctx.createGain();
        gain.gain.value = 0;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 620;
        const osc1 = ctx.createOscillator();
        osc1.type = "sine";
        osc1.frequency.value = 220;
        const osc2 = ctx.createOscillator();
        osc2.type = "triangle";
        osc2.frequency.value = 329.63;
        const g2 = ctx.createGain();
        g2.gain.value = 0.35;
        osc1.connect(filter);
        osc2.connect(g2);
        g2.connect(filter);
        filter.connect(gain);
        gain.connect(sfxGain);
        osc1.start();
        osc2.start();
        this.humOsc1 = osc1;
        this.humOsc2 = osc2;
        this.humGain = gain;
      } catch {
      }
    }
    updateResonanceHum(alignment, active) {
      const ctx = this.audio.context;
      if (!ctx || !this.humGain || !this.humOsc1 || !this.humOsc2) return;
      const now = ctx.currentTime;
      const targetGain = active && alignment > 0.72 ? Math.min(0.11, (alignment - 0.72) / 0.28 * 0.11) : 0;
      this.humGain.gain.setTargetAtTime(targetGain, now, 0.12);
      const baseFreq = 215 + alignment * 25;
      this.humOsc1.frequency.setTargetAtTime(baseFreq, now, 0.1);
      this.humOsc2.frequency.setTargetAtTime(baseFreq * 1.498, now, 0.1);
    }
    playTick(pitchFactor = 1) {
      this.audio.playSfx("tick", {
        volume: 0.45,
        rate: Math.max(0.75, Math.min(1.4, pitchFactor)),
        minGapMs: 55
      });
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.55, minGapMs: 40 });
    }
    playLockChime() {
      this.audio.playSfx("lock", { volume: 0.65, minGapMs: 600 });
    }
    playWaveHit() {
      this.audio.playSfx("hit", { volume: 0.38, jitter: 0.08, minGapMs: 320 });
    }
    playStageClear() {
      this.audio.playSfx("clear", { volume: 0.8, minGapMs: 400 });
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      return next;
    }
  };

  // src/data/stages.ts
  var GLOSSARY_ENTRIES = [
    {
      term: "Metamaterial",
      pronunciation: "MET-uh-muh-TEER-ee-ul",
      simpleDef: "An engineered material whose special powers come from its tiny repeating geometric shape, not just what it is made of.",
      analogy: "Like how arranging bricks into an arch makes them hold up a bridge \u2014 the pattern creates new physics!"
    },
    {
      term: "Wavelength (\u03BB)",
      pronunciation: "WAYV-length (lambda)",
      simpleDef: "The distance from one wave peak to the very next peak. Short wavelengths pack peaks tightly; long wavelengths stretch them far apart.",
      analogy: "Think of ripples on a pond: fast splashes make close ripples (short \u03BB), while gentle swells make wide ripples (long \u03BB)."
    },
    {
      term: "Lattice Spacing (a)",
      pronunciation: "LAT-iss SPAY-sing",
      simpleDef: "The distance between neighboring microscopic resonator rings in a metamaterial grid. For cloaking, it must be smaller than the incoming wave (around \u03BB \xF7 4).",
      analogy: "Like tuning guitar frets to match a musical note \u2014 when the spacing matches the wave, the rings hum in harmony."
    },
    {
      term: "Negative Refractive Index (n < 0)",
      pronunciation: "NEG-uh-tiv ree-FRAK-tiv IN-deks",
      simpleDef: 'A rare optical property where waves bend the "wrong" way around a curve, allowing them to wrap smoothly around an object and rejoin behind it.',
      analogy: "Like water flowing smoothly around a smooth river pebble and coming back together downstream with no wake."
    },
    {
      term: "Dynamic Frequency Shift",
      simpleDef: "When an incoming wave changes its frequency and wavelength over time, requiring an adaptive cloak to re-tune its lattice spacing on the fly.",
      analogy: "Like adjusting your radio dial as a station drifts so the music stays crystal clear."
    },
    {
      term: "Wave Re-emergence",
      simpleDef: "How cleanly a wave continues on the far side of an object as if nothing was ever in its path \u2014 the true measure of invisibility!",
      analogy: "If a radar detector on the far side sees flat, undisturbed waves, the building in the middle is completely invisible to it."
    }
  ];
  var STAGES = [
    {
      id: 1,
      name: "Microwave Stealth",
      subtitle: "Interactive Tutorial \xB7 Radar Cloak",
      waveType: "radar",
      waveLabel: "Radar / Microwaves",
      unit: "mm",
      coreSpriteKey: "core_radar",
      coreName: "Observatory Dome",
      accentHex: "#38f2ff",
      accentRgb: [56, 242, 255],
      baseWavelength: 24,
      spacingMin: 2,
      spacingMax: 12,
      spacingStep: 0.2,
      initialSpacing: 10.4,
      unlocksIndexControl: false,
      baseTargetIndex: -1,
      initialIndex: -1,
      spacingTolerance: 1.4,
      indexTolerance: 0.35,
      lockDurationSec: 4.5,
      damageRate: 0,
      // Tutorial is forgiving so learners can explore safely
      conceptPopups: [
        {
          id: "intro_metamaterials",
          badge: "NEW CONCEPT \xB7 METAMATERIALS",
          title: "Bending Waves Instead of Blocking Them",
          summary: "Welcome, Architect! Radar microwaves are streaming toward our Observatory Dome. Normally, waves crash into a building and bounce back \u2014 revealing where it is.",
          plainLanguageTerm: "Lattice Spacing (a)",
          plainLanguageDef: 'Your hexagonal cloak is built from tiny repeating rings spaced apart by distance "a". To catch and steer a wave smoothly, set Lattice Spacing to one-quarter of the Wavelength (a = \u03BB \xF7 4).',
          howToApply: "Watch the Wavelength readout (24 mm) and slide Lattice Spacing toward 6.0 mm until the hexagonal rings glow emerald and waves curve cleanly around the dome!"
        }
      ],
      insightCard: {
        id: "insight_radar",
        stageId: 1,
        waveType: "radar",
        title: "Stealth Radar & Split-Ring Resonators",
        subtitle: "Real-World Physics \xB7 Microwaves",
        realWorldExample: "In 2006, physicists built the first working microwave invisibility cloak using concentric rings of tiny copper circuit shapes smaller than a radar wavelength.",
        scienceFact: "Because the rings are smaller than the wave itself (sub-wavelength), microwaves treat the lattice like a smooth fluid that guides them around the hidden center.",
        everydayConnection: "Engineers use similar metamaterial panels to reduce stray radio interference around airport radar towers and satellite dishes."
      }
    },
    {
      id: 2,
      name: "Acoustic Shield",
      subtitle: "Sound Wave Cloaking \xB7 Refractive Index",
      waveType: "acoustic",
      waveLabel: "Acoustic / Sound",
      unit: "cm",
      coreSpriteKey: "core_acoustic",
      coreName: "Symphony Pavilion",
      accentHex: "#ffbe3b",
      accentRgb: [255, 190, 59],
      baseWavelength: 40,
      spacingMin: 4,
      spacingMax: 18,
      spacingStep: 0.2,
      initialSpacing: 5.2,
      unlocksIndexControl: true,
      baseTargetIndex: -1.2,
      initialIndex: 0.2,
      spacingTolerance: 1.5,
      indexTolerance: 0.28,
      lockDurationSec: 5.5,
      damageRate: 3.5,
      conceptPopups: [
        {
          id: "intro_negative_index",
          badge: "NEW SYSTEM \xB7 NEGATIVE REFRACTIVE INDEX",
          title: "Steering Sound With Negative Refraction",
          summary: "Heavy city noise is heading straight for the Symphony Pavilion! Sound waves travel through air just like ripples, and we can bend them cleanly around the concert hall.",
          plainLanguageTerm: "Negative Refractive Index (n < 0)",
          plainLanguageDef: "Ordinary materials like glass have a positive refractive index \u2014 they bend waves inward. A metamaterial tuned to a negative index bends waves outward around a curve so they rejoin undisturbed!",
          howToApply: "Tune BOTH Lattice Spacing (a = \u03BB \xF7 4) and Refractive Index (n) until it reaches the negative target zone and the acoustic rings lock into harmony."
        }
      ],
      insightCard: {
        id: "insight_acoustic",
        stageId: 2,
        waveType: "acoustic",
        title: "Acoustic Cloaking & Quiet Zones",
        subtitle: "Real-World Physics \xB7 Sound Waves",
        realWorldExample: "Acoustic metamaterials use arrays of tiny air chambers and perforated shells to bend loud low-frequency noise around sensitive spaces without thick concrete walls.",
        scienceFact: "Sound waves in air are much longer than light waves (centimeters to meters), making 3D-printed acoustic cloaks practical for labs and architecture.",
        everydayConnection: "Architects are testing acoustic metamaterial baffles to create peaceful quiet zones around hospitals, classrooms, and concert halls near busy highways."
      }
    },
    {
      id: 3,
      name: "Dynamic Shift",
      subtitle: "Adaptive Tracking \xB7 Fluctuating Radar",
      waveType: "radar",
      waveLabel: "Sweeping Radar",
      unit: "mm",
      coreSpriteKey: "core_radar",
      coreName: "Observatory Dome",
      accentHex: "#7c8cff",
      accentRgb: [124, 140, 255],
      baseWavelength: 28,
      spacingMin: 3,
      spacingMax: 12,
      spacingStep: 0.2,
      initialSpacing: 4.2,
      unlocksIndexControl: true,
      baseTargetIndex: -1.4,
      initialIndex: -0.5,
      spacingTolerance: 1.35,
      indexTolerance: 0.28,
      lockDurationSec: 6.5,
      damageRate: 5.5,
      dynamicShift: {
        periodSec: 11,
        wavelengthAmp: 7,
        indexAmp: 0.25
      },
      conceptPopups: [
        {
          id: "intro_dynamic_shift",
          badge: "NEW CHALLENGE \xB7 DYNAMIC FREQUENCY SHIFTS",
          title: "Tracking a Moving Wavelength",
          summary: "Real-world scanners rarely stay on one fixed frequency. This radar beam sweeps back and forth, stretching and shrinking its wavelength in real time!",
          plainLanguageTerm: "Adaptive Metamaterial",
          plainLanguageDef: "An active cloak that continuously adjusts its resonator spacing and refractive index as incoming waves shift frequency.",
          howToApply: "Watch the live Wavelength meter and the moving emerald marker on your sliders. Glide Lattice Spacing smoothly to follow the wave until Cloak Lock reaches 100%!"
        }
      ],
      insightCard: {
        id: "insight_adaptive",
        stageId: 3,
        waveType: "radar",
        title: "Adaptive & Programmable Cloaks",
        subtitle: "Real-World Physics \xB7 Smart Lattices",
        realWorldExample: 'Modern "metasurfaces" embed tiny voltage-controlled microchips into each hexagonal resonator so a computer can retune the cloak in microseconds.',
        scienceFact: "Fixed cloaks only work for a single narrow wavelength band. Active tuning lets one thin lattice adapt across many frequencies.",
        everydayConnection: "This same reconfigurable metasurface technology powers next-generation smart Wi-Fi antennas that focus wireless signals right to your classroom tablet."
      }
    },
    {
      id: 4,
      name: "Seismic Defense",
      subtitle: "Earthquake Wave Shield \xB7 Civic Tower",
      waveType: "seismic",
      waveLabel: "Seismic / Earthquake",
      unit: "m",
      coreSpriteKey: "core_seismic",
      coreName: "Civic Eco-Tower",
      accentHex: "#ff5a79",
      accentRgb: [255, 90, 121],
      baseWavelength: 64,
      spacingMin: 8,
      spacingMax: 26,
      spacingStep: 0.5,
      initialSpacing: 23,
      unlocksIndexControl: true,
      baseTargetIndex: -1.5,
      initialIndex: -0.3,
      spacingTolerance: 2.2,
      indexTolerance: 0.26,
      lockDurationSec: 7,
      damageRate: 7,
      dynamicShift: {
        periodSec: 13,
        wavelengthAmp: 12,
        indexAmp: 0.2
      },
      conceptPopups: [
        {
          id: "intro_seismic",
          badge: "NEW WAVE TYPE \xB7 SEISMIC METAMATERIALS",
          title: "Shielding Cities From Earthquake Waves",
          summary: "Massive seismic surface waves are rolling through the ground toward the Civic Eco-Tower! Here, your hexagonal lattice represents deep underground boreholes and resonant concrete columns.",
          plainLanguageTerm: "Seismic Surface Wave",
          plainLanguageDef: "Low-frequency ground waves (tens of meters long!) that cause most building shaking during an earthquake. Deflecting them around a foundation protects everyone inside.",
          howToApply: "Notice the scale has jumped to meters (m)! Track the shifting seismic wavelength and keep the negative index tuned so the ground waves glide harmlessly past the tower."
        }
      ],
      insightCard: {
        id: "insight_seismic",
        stageId: 4,
        waveType: "seismic",
        title: "Earthquake Cloaks for Real Cities",
        subtitle: "Real-World Physics \xB7 Civil Engineering",
        realWorldExample: "In 2012, civil engineers in France drilled a grid of 5-meter-deep boreholes in soil and proved they could deflect real seismic surface waves away from a test site!",
        scienceFact: "Even forests of evenly spaced trees can act as natural seismic metamaterials, vibrating in resonance to redirect ground tremors away from buildings.",
        everydayConnection: "Future hospitals, bridges, and clean-energy plants in earthquake zones could be ringed by buried seismic lattices to stay safe during major quakes."
      }
    },
    {
      id: 5,
      name: "Master Architect",
      subtitle: "Multi-Harmonic Resonance \xB7 Final Exam",
      waveType: "seismic",
      waveLabel: "Multi-Band Surge",
      unit: "m",
      coreSpriteKey: "core_seismic",
      coreName: "Civic Eco-Tower",
      accentHex: "#6effb8",
      accentRgb: [110, 255, 184],
      baseWavelength: 52,
      spacingMin: 6,
      spacingMax: 24,
      spacingStep: 0.4,
      initialSpacing: 7.2,
      unlocksIndexControl: true,
      baseTargetIndex: -1.6,
      initialIndex: 0,
      spacingTolerance: 1.9,
      indexTolerance: 0.24,
      lockDurationSec: 8,
      damageRate: 8.5,
      dynamicShift: {
        periodSec: 9,
        wavelengthAmp: 12,
        indexAmp: 0.35,
        secondaryPeriodSec: 4.3,
        secondaryWavelengthAmp: 4.5
      },
      conceptPopups: [
        {
          id: "intro_master",
          badge: "FINAL CHALLENGE \xB7 MASTER ARCHITECT",
          title: "Dual-Harmonic Resonance Control",
          summary: "This final test combines rapid multi-harmonic wavelength surges with shifting refractive index demands. Keep both Lattice Spacing and Negative Index locked in sync!",
          plainLanguageTerm: "Transformation Optics",
          plainLanguageDef: "The mathematical blueprint that lets scientists design metamaterial cloaks for any wave \u2014 from microscopic light rays to giant ocean and earthquake waves.",
          howToApply: "Stay nimble on both controls (or use Arrow/WASD keys on desktop) to hold 85%+ wave re-emergence and earn your Master Architect Insight Card!"
        }
      ],
      insightCard: {
        id: "insight_master",
        stageId: 5,
        waveType: "seismic",
        title: "The Future of Transformation Optics",
        subtitle: "Real-World Physics \xB7 Wave Engineering",
        realWorldExample: "The exact same wave-bending math works across scales: nano-lattices for super-microscopes, sound shells for quiet drones, and coastal pillars that calm storm surges.",
        scienceFact: 'Negative-index "superlenses" can focus light past the normal diffraction limit, letting scientists image tiny viruses and DNA strands directly.',
        everydayConnection: "Wave physics connects art, engineering, and safety \u2014 turning invisible ripples into tools that protect buildings, improve medicine, and power wireless tech."
      }
    }
  ];

  // src/simulation.ts
  var LOCK_THRESHOLD = 0.85;
  function createInitialSimState() {
    const stage = STAGES[0];
    return {
      screen: "title",
      stageIndex: 0,
      elapsedSec: 0,
      wavePhase: 0,
      currentWavelength: stage.baseWavelength,
      targetSpacing: stage.baseWavelength / 4,
      playerSpacing: stage.initialSpacing,
      targetIndex: stage.baseTargetIndex,
      playerIndex: stage.initialIndex,
      spacingMatch: 0.25,
      indexMatch: 1,
      alignment: 0.25,
      smoothAlignment: 0.92,
      // Demo cloak looks smoothly aligned on Title screen
      lockProgress: 0,
      coreIntegrity: 100,
      stabilitySum: 0,
      stabilitySamples: 0,
      score: 0,
      earnedStars: 0,
      hitFlash: 0,
      lockPulse: 0,
      wasLockedBand: false,
      hitSfxCooldown: 0,
      ripples: [],
      tutorial: {
        active: false,
        step: 0,
        completed: false
      },
      paused: false,
      popupQueue: [],
      activePopup: null
    };
  }
  function getActiveStage(state) {
    return STAGES[Math.max(0, Math.min(STAGES.length - 1, state.stageIndex))];
  }
  function loadStageIntoState(state, stageIndex, save, showPopups = true) {
    const clamped = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
    const stage = STAGES[clamped];
    state.screen = "playing";
    state.stageIndex = clamped;
    state.elapsedSec = 0;
    state.currentWavelength = stage.baseWavelength;
    state.targetSpacing = round1(stage.baseWavelength / 4);
    state.playerSpacing = stage.initialSpacing;
    state.targetIndex = stage.baseTargetIndex;
    state.playerIndex = stage.initialIndex;
    state.lockProgress = 0;
    state.coreIntegrity = 100;
    state.stabilitySum = 0;
    state.stabilitySamples = 0;
    state.earnedStars = 0;
    state.hitFlash = 0;
    state.lockPulse = 0;
    state.wasLockedBand = false;
    state.hitSfxCooldown = 0;
    state.ripples = [];
    computeMatches(state, stage);
    state.smoothAlignment = state.alignment;
    state.tutorial = {
      active: stage.id === 1,
      step: stage.id === 1 ? 1 : 0,
      completed: false
    };
    state.popupQueue = [];
    state.activePopup = null;
    if (showPopups && stage.conceptPopups.length > 0) {
      const unseen = stage.conceptPopups.filter(
        (p) => !save.seenPopups.includes(p.id)
      );
      const toShow = unseen.length > 0 ? unseen : [];
      if (toShow.length > 0) {
        state.popupQueue = [...toShow];
        state.activePopup = state.popupQueue.shift() ?? null;
        state.paused = true;
      } else {
        state.paused = false;
      }
    } else {
      state.paused = false;
    }
  }
  function dismissActivePopup(state, save) {
    if (!state.activePopup) return false;
    if (!save.seenPopups.includes(state.activePopup.id)) {
      save.seenPopups.push(state.activePopup.id);
    }
    state.activePopup = state.popupQueue.shift() ?? null;
    if (!state.activePopup) {
      state.paused = false;
    }
    return true;
  }
  function computeMatches(state, stage) {
    const spacingErr = Math.abs(state.playerSpacing - state.targetSpacing);
    const sRatio = spacingErr / stage.spacingTolerance;
    state.spacingMatch = Math.exp(-0.55 * sRatio * sRatio);
    if (stage.unlocksIndexControl) {
      const idxErr = Math.abs(state.playerIndex - state.targetIndex);
      const iRatio = idxErr / stage.indexTolerance;
      state.indexMatch = Math.exp(-0.6 * iRatio * iRatio);
      state.alignment = 0.62 * state.spacingMatch + 0.38 * state.indexMatch;
    } else {
      state.indexMatch = 1;
      state.alignment = state.spacingMatch;
    }
    if (state.alignment > 0.985) {
      state.alignment = 1;
    }
  }
  function stepSimulation(state, dt, callbacks) {
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    if (clampedDt <= 0) return;
    const speed = state.screen === "title" ? 2.4 : 3.2;
    state.wavePhase += clampedDt * speed;
    if (state.screen === "title") {
      state.smoothAlignment += (0.95 - state.smoothAlignment) * Math.min(1, clampedDt * 4);
      state.lockPulse = 0.5 + 0.5 * Math.sin(state.wavePhase * 0.9);
      updateRipples(state, clampedDt);
      return;
    }
    if (state.screen !== "playing" || state.paused) {
      updateRipples(state, clampedDt);
      return;
    }
    const stage = getActiveStage(state);
    state.elapsedSec += clampedDt;
    if (stage.dynamicShift) {
      const {
        periodSec,
        wavelengthAmp,
        indexAmp = 0,
        secondaryPeriodSec,
        secondaryWavelengthAmp = 0
      } = stage.dynamicShift;
      let wl = stage.baseWavelength + Math.sin(state.elapsedSec / periodSec * Math.PI * 2) * wavelengthAmp;
      if (secondaryPeriodSec && secondaryWavelengthAmp) {
        wl += Math.sin(state.elapsedSec / secondaryPeriodSec * Math.PI * 2 + 0.7) * secondaryWavelengthAmp;
      }
      state.currentWavelength = round1(Math.max(12, wl));
      state.targetSpacing = round1(
        clamp(state.currentWavelength / 4, stage.spacingMin + 0.4, stage.spacingMax - 0.4)
      );
      if (indexAmp > 0) {
        const idx = stage.baseTargetIndex + Math.cos(state.elapsedSec / (periodSec * 1.15) * Math.PI * 2) * indexAmp;
        state.targetIndex = round2(clamp(idx, -2.1, -0.4));
      }
    } else {
      state.currentWavelength = stage.baseWavelength;
      state.targetSpacing = round1(stage.baseWavelength / 4);
      state.targetIndex = stage.baseTargetIndex;
    }
    computeMatches(state, stage);
    state.smoothAlignment += (state.alignment - state.smoothAlignment) * Math.min(1, clampedDt * 8.5);
    state.stabilitySum += state.alignment * clampedDt;
    state.stabilitySamples += clampedDt;
    const inLockBand = state.alignment >= LOCK_THRESHOLD;
    if (inLockBand) {
      if (!state.wasLockedBand) {
        callbacks.onLockEntered?.();
      }
      const bonusSpeed = 1 + (state.alignment - LOCK_THRESHOLD) * 1.6;
      state.lockProgress = Math.min(
        1,
        state.lockProgress + clampedDt * bonusSpeed / stage.lockDurationSec
      );
      state.lockPulse = Math.min(1, state.lockPulse + clampedDt * 3);
      state.coreIntegrity = Math.min(100, state.coreIntegrity + clampedDt * 2.5);
    } else {
      state.lockProgress = Math.max(0, state.lockProgress - clampedDt * 0.08);
      state.lockPulse = Math.max(0, state.lockPulse - clampedDt * 2.5);
    }
    state.wasLockedBand = inLockBand;
    state.hitSfxCooldown = Math.max(0, state.hitSfxCooldown - clampedDt);
    state.hitFlash = Math.max(0, state.hitFlash - clampedDt * 3.2);
    if (state.alignment < 0.68) {
      const severity = (0.68 - state.alignment) / 0.68;
      if (stage.damageRate > 0) {
        state.coreIntegrity = Math.max(
          0,
          state.coreIntegrity - stage.damageRate * severity * clampedDt
        );
      }
      if (state.hitSfxCooldown <= 0) {
        state.hitSfxCooldown = 0.55 + (1 - severity) * 0.45;
        state.hitFlash = Math.min(1, 0.35 + severity * 0.65);
        state.ripples.push({
          x: -1,
          y: Math.sin(state.wavePhase * 3.7) * 0.45,
          radius: 0.15,
          maxRadius: 1.5 + severity * 0.9,
          alpha: 0.78,
          angle: Math.PI + Math.sin(state.wavePhase * 2.3) * 0.6
        });
        callbacks.onWaveHit?.();
      }
    }
    updateRipples(state, clampedDt);
    if (state.tutorial.active && !state.tutorial.completed) {
      if (state.tutorial.step === 1 && state.alignment >= LOCK_THRESHOLD) {
        state.tutorial.step = 2;
      } else if (state.tutorial.step === 2 && state.lockProgress >= 0.98) {
        state.tutorial.step = 3;
        state.tutorial.completed = true;
      }
    }
    if (state.lockProgress >= 1) {
      const avgStab = state.stabilitySamples > 0 ? state.stabilitySum / state.stabilitySamples : state.alignment;
      const stars = computeStars(avgStab, state.coreIntegrity);
      state.earnedStars = stars;
      const stageScore = Math.round(avgStab * 700 + state.coreIntegrity * 3 + stars * 150);
      state.score += stageScore;
      state.screen = "stage_clear";
      callbacks.onStageClear?.(stage, stars, avgStab);
      return;
    }
    if (state.coreIntegrity <= 0) {
      state.screen = "gameover";
      callbacks.onGameOver?.(stage);
    }
  }
  function updateRipples(state, dt) {
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.radius += dt * 2.2;
      r.alpha -= dt * 1.1;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        state.ripples.splice(i, 1);
      }
    }
  }
  function computeStars(avgStability, integrity) {
    if (avgStability >= 0.72 && integrity >= 85) return 3;
    if (avgStability >= 0.52 && integrity >= 55) return 2;
    return 1;
  }
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function round1(v) {
    return Math.round(v * 10) / 10;
  }
  function round2(v) {
    return Math.round(v * 100) / 100;
  }

  // src/renderer.ts
  var WaveFieldRenderer = class {
    canvas;
    ctx;
    images = {
      bg: null,
      core_radar: null,
      core_acoustic: null,
      core_seismic: null
    };
    width = 1280;
    height = 720;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
    }
    async loadAssets() {
      const entries = [
        ["bg", "assets/backgrounds/lab_field.png"],
        ["core_radar", "assets/sprites/core_radar.png"],
        ["core_acoustic", "assets/sprites/core_acoustic.png"],
        ["core_seismic", "assets/sprites/core_seismic.png"]
      ];
      await Promise.all(
        entries.map(
          ([key, src]) => new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              this.images[key] = img;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = src;
          })
        )
      );
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(300, Math.round(rect.width || window.innerWidth));
      this.height = Math.max(240, Math.round(rect.height || window.innerHeight));
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    render(state) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const stage = getActiveStage(state);
      const align = state.smoothAlignment;
      const isLocked = align >= LOCK_THRESHOLD;
      ctx.fillStyle = "#070b1e";
      ctx.fillRect(0, 0, w, h);
      if (this.images.bg) {
        const img = this.images.bg;
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.globalAlpha = 0.88;
        ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
        ctx.globalAlpha = 1;
      }
      const isPortrait = h > w * 1.05;
      const topSafe = isPortrait ? 116 : 86;
      const bottomSafe = isPortrait ? 200 : 148;
      const playH = Math.max(180, h - topSafe - bottomSafe);
      const cx = w * 0.5;
      const cy = topSafe + playH * 0.5;
      const minDim = Math.min(w, playH);
      const coreRadius = Math.max(30, Math.min(62, minDim * 0.145));
      const cloakInnerR = coreRadius * 1.18;
      const cloakOuterR = coreRadius * 2.15;
      const [ar, ag, ab] = stage.accentRgb;
      const lockR = Math.round(ar * (1 - align) + 110 * align);
      const lockG = Math.round(ag * (1 - align) + 255 * align);
      const lockB = Math.round(ab * (1 - align) + 184 * align);
      const haloGrad = ctx.createRadialGradient(cx, cy, coreRadius * 0.6, cx, cy, cloakOuterR * 1.55);
      haloGrad.addColorStop(0, `rgba(${lockR}, ${lockG}, ${lockB}, ${0.08 + align * 0.18})`);
      haloGrad.addColorStop(0.65, `rgba(${ar}, ${ag}, ${ab}, ${0.04 + align * 0.08})`);
      haloGrad.addColorStop(1, "rgba(7, 11, 30, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, cloakOuterR * 1.55, 0, Math.PI * 2);
      ctx.fill();
      const emitterX = Math.max(22, w * 0.055);
      const sensorX = Math.min(w - 22, w * 0.945);
      const fieldHalfH = Math.min(playH * 0.44, cloakOuterR * 1.75);
      this.drawEmitterAndSensors(
        ctx,
        emitterX,
        sensorX,
        cy,
        fieldHalfH,
        align,
        stage.accentHex,
        state.wavePhase
      );
      this.drawWaveStreamlines(
        ctx,
        emitterX,
        sensorX,
        cx,
        cy,
        fieldHalfH,
        coreRadius,
        cloakOuterR,
        state,
        [ar, ag, ab],
        [lockR, lockG, lockB]
      );
      this.drawHexCloakRings(
        ctx,
        cx,
        cy,
        cloakInnerR,
        cloakOuterR,
        state,
        [ar, ag, ab],
        [lockR, lockG, lockB],
        isLocked
      );
      this.drawScatterRipples(ctx, cx, cy, coreRadius, state);
      this.drawCoreSprite(ctx, cx, cy, coreRadius, state, isLocked);
      this.drawLockArc(ctx, cx, cy, cloakOuterR + 10, state.lockProgress, isLocked, stage.accentHex);
    }
    drawEmitterAndSensors(ctx, emitterX, sensorX, cy, halfH, align, accentHex, phase) {
      ctx.save();
      ctx.strokeStyle = "rgba(130, 175, 255, 0.25)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(emitterX, cy - halfH);
      ctx.lineTo(emitterX, cy + halfH);
      ctx.stroke();
      ctx.strokeStyle = align >= LOCK_THRESHOLD ? "rgba(110, 255, 184, 0.48)" : "rgba(255, 130, 140, 0.28)";
      ctx.beginPath();
      ctx.moveTo(sensorX, cy - halfH);
      ctx.lineTo(sensorX, cy + halfH);
      ctx.stroke();
      const nodeCount = 9;
      for (let i = 0; i < nodeCount; i++) {
        const t = i / (nodeCount - 1);
        const ny = cy - halfH + t * halfH * 2;
        const distCenter = Math.abs(t - 0.5) * 2;
        const pulse = 0.55 + 0.45 * Math.sin(phase * 1.4 - i * 0.4);
        ctx.fillStyle = accentHex;
        ctx.globalAlpha = 0.45 + pulse * 0.45;
        ctx.beginPath();
        ctx.arc(emitterX, ny, 3.2, 0, Math.PI * 2);
        ctx.fill();
        const inShadow = distCenter < 0.45 && align < LOCK_THRESHOLD;
        if (inShadow) {
          ctx.fillStyle = "#ff5a79";
          ctx.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(phase * 4.2 + i));
        } else if (align >= LOCK_THRESHOLD) {
          ctx.fillStyle = "#6effb8";
          ctx.globalAlpha = 0.85;
        } else {
          ctx.fillStyle = accentHex;
          ctx.globalAlpha = 0.55;
        }
        ctx.beginPath();
        ctx.arc(sensorX, ny, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.width >= 560) {
        ctx.globalAlpha = 0.62;
        ctx.fillStyle = "#a8c2f0";
        ctx.font = '600 10px "Space Mono", monospace';
        ctx.textAlign = "left";
        ctx.fillText("EMITTER", emitterX - 4, cy - halfH - 10);
        ctx.textAlign = "right";
        ctx.fillText("SENSOR", sensorX + 4, cy - halfH - 10);
      }
      ctx.restore();
    }
    drawWaveStreamlines(ctx, emitterX, sensorX, cx, cy, halfH, coreRadius, cloakOuterR, state, accentRgb, lockRgb) {
      const align = state.smoothAlignment;
      const lineCount = this.height < 460 ? 13 : 17;
      const spanX = sensorX - emitterX;
      const segments = 116;
      const stage = getActiveStage(state);
      const normWl = state.currentWavelength / stage.baseWavelength;
      const spatialK = Math.PI * 2 / Math.max(36, 76 * normWl);
      const waveAmp = Math.max(4, Math.min(8.5, halfH * 0.042));
      const bendR = coreRadius * 1.28;
      const [ar, ag, ab] = accentRgb;
      const [lr, lg, lb] = lockRgb;
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < lineCount; i++) {
        const frac = i / (lineCount - 1) - 0.5;
        const baseY = cy + frac * halfH * 1.92;
        const yRel = baseY - cy;
        const hitsCorePath = Math.abs(yRel) < coreRadius * 1.05;
        let r = Math.round(ar * 0.55 + lr * 0.45);
        let g = Math.round(ag * 0.55 + lg * 0.45);
        let b = Math.round(ab * 0.55 + lb * 0.45);
        if (hitsCorePath && align < 0.72) {
          const warn = (0.72 - align) / 0.72;
          r = Math.round(r * (1 - warn) + 255 * warn);
          g = Math.round(g * (1 - warn) + 92 * warn);
          b = Math.round(b * (1 - warn) + 120 * warn);
        }
        const alpha = hitsCorePath ? 0.55 + align * 0.35 : 0.36 + align * 0.34;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.lineWidth = hitsCorePath ? 1.8 + align * 0.7 : 1.35 + align * 0.45;
        ctx.beginPath();
        let started = false;
        for (let s = 0; s <= segments; s++) {
          const u = s / segments;
          const x = emitterX + u * spanX;
          const dx = x - cx;
          const distSq = dx * dx + yRel * yRel;
          const dist = Math.sqrt(distSq);
          let deflectY = 0;
          if (dist > 1) {
            const safeY = Math.abs(yRel) < 4 ? i % 2 === 0 ? 4 : -4 : yRel;
            const potFlow = bendR * bendR * safeY / Math.max(distSq, bendR * bendR * 0.55);
            const cloakInfluence = Math.exp(-distSq / (cloakOuterR * cloakOuterR * 1.45));
            deflectY = potFlow * cloakInfluence * (0.18 + 0.96 * align);
          }
          let osc = Math.sin(dx * spatialK - state.wavePhase) * waveAmp;
          if (hitsCorePath && align < 0.85 && dx > -coreRadius * 0.4) {
            const scatter = (0.85 - align) / 0.85;
            const wakeMask = Math.min(1, Math.max(0, (dx + coreRadius * 0.4) / (coreRadius * 2.5)));
            const jitter = Math.sin(dx * 0.14 + state.wavePhase * 2.7 + i * 1.9) * 11 * scatter * wakeMask;
            osc = osc * (1 - scatter * 0.55 * wakeMask) + jitter;
          }
          const py = baseY + deflectY + osc;
          const dCore = Math.hypot(x - cx, py - cy);
          if (dCore < coreRadius * 0.94 && align < 0.78) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(x, py);
            started = true;
          } else {
            ctx.lineTo(x, py);
          }
        }
        ctx.stroke();
      }
      const crestSpacingPx = Math.PI * 2 / spatialK;
      const offset = (state.wavePhase / spatialK % crestSpacingPx + crestSpacingPx) % crestSpacingPx;
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.13)`;
      ctx.lineWidth = 1.5;
      for (let x = emitterX + offset; x < cx - cloakOuterR * 1.05; x += crestSpacingPx) {
        ctx.beginPath();
        ctx.moveTo(x, cy - halfH * 0.92);
        ctx.lineTo(x, cy + halfH * 0.92);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawHexCloakRings(ctx, cx, cy, innerR, outerR, state, accentRgb, lockRgb, isLocked) {
      const stage = getActiveStage(state);
      const align = state.smoothAlignment;
      const spNorm = (state.playerSpacing - stage.spacingMin) / Math.max(0.01, stage.spacingMax - stage.spacingMin);
      const innerCount = Math.round(16 - spNorm * 8);
      const outerCount = Math.round(24 - spNorm * 10);
      const [ar, ag, ab] = accentRgb;
      const [lr, lg, lb] = lockRgb;
      const pulse = 0.5 + 0.5 * Math.sin(state.wavePhase * 1.8);
      ctx.save();
      ctx.strokeStyle = isLocked ? `rgba(110, 255, 184, ${0.32 + pulse * 0.28})` : `rgba(${ar}, ${ag}, ${ab}, ${0.18 + align * 0.2})`;
      ctx.lineWidth = isLocked ? 2.2 : 1.4;
      ctx.setLineDash(isLocked ? [] : [6, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const rings = [
        {
          r: innerR + (outerR - innerR) * 0.28,
          count: innerCount,
          hexR: Math.max(7, (outerR - innerR) * (0.2 + spNorm * 0.14)),
          rotSpeed: 0.12
        },
        {
          r: innerR + (outerR - innerR) * 0.76,
          count: outerCount,
          hexR: Math.max(8, (outerR - innerR) * (0.22 + spNorm * 0.16)),
          rotSpeed: -0.08
        }
      ];
      for (let ringIdx = 0; ringIdx < rings.length; ringIdx++) {
        const ring = rings[ringIdx];
        const baseAngle = state.wavePhase * ring.rotSpeed * (0.25 + align * 0.75);
        for (let i = 0; i < ring.count; i++) {
          const theta = baseAngle + i / ring.count * Math.PI * 2;
          const hx = cx + Math.cos(theta) * ring.r;
          const hy = cy + Math.sin(theta) * ring.r;
          const waveShimmer = 0.5 + 0.5 * Math.sin(state.wavePhase * 2.2 - theta * 2 + ringIdx);
          const cellAlpha = isLocked ? 0.45 + waveShimmer * 0.45 : 0.22 + align * 0.35;
          const rCol = isLocked ? lr : ar;
          const gCol = isLocked ? lg : ag;
          const bCol = isLocked ? lb : ab;
          this.drawHexagon(ctx, hx, hy, ring.hexR, theta + Math.PI / 6);
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${cellAlpha * 0.26})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${cellAlpha})`;
          ctx.lineWidth = isLocked ? 1.8 : 1.25;
          ctx.stroke();
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${cellAlpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(hx, hy, Math.max(1.5, ring.hexR * 0.2), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawHexagon(ctx, x, y, radius, rotation) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = rotation + i * Math.PI / 3;
        const px = x + Math.cos(a) * radius;
        const py = y + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    drawScatterRipples(ctx, cx, cy, coreRadius, state) {
      if (state.ripples.length === 0) return;
      ctx.save();
      for (const r of state.ripples) {
        const rx = cx + r.x * coreRadius;
        const ry = cy + r.y * coreRadius;
        ctx.strokeStyle = `rgba(255, 95, 125, ${Math.max(0, r.alpha)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
          rx,
          ry,
          r.radius * coreRadius,
          r.angle - 0.85,
          r.angle + 0.85
        );
        ctx.stroke();
      }
      ctx.restore();
    }
    drawCoreSprite(ctx, cx, cy, coreRadius, state, isLocked) {
      const stage = getActiveStage(state);
      const sprite = this.images[stage.coreSpriteKey];
      const shake = state.hitFlash > 0.05 ? state.hitFlash * 3.5 : 0;
      const ox = shake ? Math.sin(state.wavePhase * 31) * shake : 0;
      const oy = shake ? Math.cos(state.wavePhase * 27) * shake : 0;
      ctx.save();
      ctx.fillStyle = "rgba(6, 10, 26, 0.86)";
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, coreRadius * 1.04, 0, Math.PI * 2);
      ctx.fill();
      if (sprite) {
        const size = coreRadius * 2.02;
        ctx.drawImage(sprite, cx + ox - size * 0.5, cy + oy - size * 0.5, size, size);
      } else {
        ctx.fillStyle = "#1e2c5a";
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, coreRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      if (state.hitFlash > 0.05) {
        ctx.strokeStyle = `rgba(255, 90, 121, ${state.hitFlash * 0.9})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, coreRadius * 1.03, 0, Math.PI * 2);
        ctx.stroke();
      } else if (isLocked) {
        ctx.strokeStyle = "rgba(110, 255, 184, 0.85)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, coreRadius * 1.04, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawLockArc(ctx, cx, cy, radius, lockProgress, isLocked, accentHex) {
      if (lockProgress <= 5e-3) return;
      ctx.save();
      ctx.strokeStyle = isLocked ? "#6effb8" : accentHex;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.shadowColor = isLocked ? "#6effb8" : accentHex;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(
        cx,
        cy,
        radius,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.min(1, lockProgress)
      );
      ctx.stroke();
      ctx.restore();
    }
  };

  // src/storage.ts
  var SAVE_KEY = "wave_cloak_architect_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedStage: 1,
    starsByStage: {},
    unlockedInsights: [],
    seenPopups: [],
    bestScore: 0
  };
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const starsByStage = {};
    if (raw.starsByStage && typeof raw.starsByStage === "object") {
      for (const [k, v] of Object.entries(raw.starsByStage)) {
        const id = Number(k);
        if (Number.isFinite(id) && Number.isFinite(v)) {
          starsByStage[id] = Math.max(0, Math.min(3, Math.round(v)));
        }
      }
    }
    return {
      schemaVersion: 1,
      unlockedStage: Number.isFinite(raw.unlockedStage) ? Math.max(1, Math.min(5, Math.round(raw.unlockedStage))) : 1,
      starsByStage,
      unlockedInsights: Array.isArray(raw.unlockedInsights) ? raw.unlockedInsights.filter((s) => typeof s === "string") : [],
      seenPopups: Array.isArray(raw.seenPopups) ? raw.seenPopups.filter((s) => typeof s === "string") : [],
      bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore) : 0
    };
  }
  async function persistSave(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
  }

  // src/ui.ts
  var GameUI = class {
    handlers;
    isCoarse = false;
    lastStageId = -1;
    lastPopupId = null;
    lastScreen = "";
    // Cached DOM references
    titleOverlay;
    hudTop;
    controlDeck;
    tutorialBanner;
    tutorialText;
    // Top HUD readouts
    hudStageBadge;
    hudWavePill;
    hudWavelengthVal;
    hudStabilityVal;
    hudStabilityBar;
    hudLockVal;
    hudLockBar;
    hudIntegrityWrap;
    hudIntegrityVal;
    hudMuteBtn;
    // Control deck elements
    spacingSlider;
    spacingReadout;
    spacingHint;
    spacingTargetMarker;
    spacingDecBtn;
    spacingIncBtn;
    indexGroup;
    indexSlider;
    indexReadout;
    indexTargetMarker;
    indexDecBtn;
    indexIncBtn;
    controlTip;
    // Modals
    popupModal;
    popupBadge;
    popupTitle;
    popupSummary;
    popupTerm;
    popupDef;
    popupApply;
    clearModal;
    clearStars;
    clearSubtitle;
    clearStats;
    clearInsightTitle;
    clearInsightBody;
    clearInsightFact;
    clearInsightEveryday;
    clearNextBtn;
    gameoverModal;
    gameoverText;
    drawerModal;
    drawerTitle;
    drawerBody;
    // Title buttons
    titleStartBtn;
    titleProgressHint;
    constructor(handlers) {
      this.handlers = handlers;
      this.isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.titleOverlay = mustEl("title-overlay");
      this.hudTop = mustEl("hud-top");
      this.controlDeck = mustEl("control-deck");
      this.tutorialBanner = mustEl("tutorial-banner");
      this.tutorialText = mustEl("tutorial-text");
      this.hudStageBadge = mustEl("hud-stage-badge");
      this.hudWavePill = mustEl("hud-wave-pill");
      this.hudWavelengthVal = mustEl("hud-wavelength-val");
      this.hudStabilityVal = mustEl("hud-stability-val");
      this.hudStabilityBar = mustEl("hud-stability-bar");
      this.hudLockVal = mustEl("hud-lock-val");
      this.hudLockBar = mustEl("hud-lock-bar");
      this.hudIntegrityWrap = mustEl("hud-integrity-wrap");
      this.hudIntegrityVal = mustEl("hud-integrity-val");
      this.hudMuteBtn = mustEl("btn-mute");
      this.spacingSlider = mustEl("slider-spacing");
      this.spacingReadout = mustEl("readout-spacing");
      this.spacingHint = mustEl("hint-spacing");
      this.spacingTargetMarker = mustEl("marker-spacing");
      this.spacingDecBtn = mustEl("btn-spacing-dec");
      this.spacingIncBtn = mustEl("btn-spacing-inc");
      this.indexGroup = mustEl("group-index");
      this.indexSlider = mustEl("slider-index");
      this.indexReadout = mustEl("readout-index");
      this.indexTargetMarker = mustEl("marker-index");
      this.indexDecBtn = mustEl("btn-index-dec");
      this.indexIncBtn = mustEl("btn-index-inc");
      this.controlTip = mustEl("control-tip");
      this.popupModal = mustEl("popup-modal");
      this.popupBadge = mustEl("popup-badge");
      this.popupTitle = mustEl("popup-title");
      this.popupSummary = mustEl("popup-summary");
      this.popupTerm = mustEl("popup-term");
      this.popupDef = mustEl("popup-def");
      this.popupApply = mustEl("popup-apply");
      this.clearModal = mustEl("clear-modal");
      this.clearStars = mustEl("clear-stars");
      this.clearSubtitle = mustEl("clear-subtitle");
      this.clearStats = mustEl("clear-stats");
      this.clearInsightTitle = mustEl("clear-insight-title");
      this.clearInsightBody = mustEl("clear-insight-body");
      this.clearInsightFact = mustEl("clear-insight-fact");
      this.clearInsightEveryday = mustEl("clear-insight-everyday");
      this.clearNextBtn = mustEl("btn-next-stage");
      this.gameoverModal = mustEl("gameover-modal");
      this.gameoverText = mustEl("gameover-text");
      this.drawerModal = mustEl("drawer-modal");
      this.drawerTitle = mustEl("drawer-title");
      this.drawerBody = mustEl("drawer-body");
      this.titleStartBtn = mustEl("btn-start-game");
      this.titleProgressHint = mustEl("title-progress-hint");
      this.bindEvents();
    }
    bindEvents() {
      this.titleStartBtn.addEventListener("click", () => {
        this.handlers.onStartCampaign();
      });
      mustEl("btn-title-stages").addEventListener("click", () => {
        this.openStageDrawer();
      });
      mustEl("btn-title-insights").addEventListener("click", () => {
        this.openInsightsDrawer();
      });
      mustEl("btn-hud-stages").addEventListener("click", () => {
        this.openStageDrawer();
      });
      mustEl("btn-hud-guide").addEventListener("click", () => {
        this.openGlossaryDrawer();
      });
      mustEl("btn-hud-insights").addEventListener("click", () => {
        this.openInsightsDrawer();
      });
      this.hudMuteBtn.addEventListener("click", () => {
        const muted = this.handlers.onToggleMute();
        this.updateMuteLabel(muted);
      });
      this.spacingSlider.addEventListener("input", () => {
        this.handlers.onSpacingChange(parseFloat(this.spacingSlider.value));
      });
      this.spacingDecBtn.addEventListener("click", () => {
        const step = parseFloat(this.spacingSlider.step) || 0.2;
        this.handlers.onSpacingChange(parseFloat(this.spacingSlider.value) - step * 2);
      });
      this.spacingIncBtn.addEventListener("click", () => {
        const step = parseFloat(this.spacingSlider.step) || 0.2;
        this.handlers.onSpacingChange(parseFloat(this.spacingSlider.value) + step * 2);
      });
      this.indexSlider.addEventListener("input", () => {
        this.handlers.onIndexChange(parseFloat(this.indexSlider.value));
      });
      this.indexDecBtn.addEventListener("click", () => {
        this.handlers.onIndexChange(parseFloat(this.indexSlider.value) - 0.1);
      });
      this.indexIncBtn.addEventListener("click", () => {
        this.handlers.onIndexChange(parseFloat(this.indexSlider.value) + 0.1);
      });
      mustEl("btn-popup-ok").addEventListener("click", () => {
        this.handlers.onDismissPopup();
      });
      this.clearNextBtn.addEventListener("click", () => {
        this.handlers.onNextStage();
      });
      mustEl("btn-replay-stage").addEventListener("click", () => {
        this.handlers.onRetryStage();
      });
      mustEl("btn-gameover-retry").addEventListener("click", () => {
        this.handlers.onRetryStage();
      });
      mustEl("btn-gameover-stages").addEventListener("click", () => {
        this.gameoverModal.classList.add("hidden");
        this.openStageDrawer();
      });
      mustEl("btn-drawer-close").addEventListener("click", () => {
        this.closeDrawer();
      });
    }
    lastSaveRef = null;
    updateMuteLabel(muted) {
      this.hudMuteBtn.textContent = muted ? "Muted" : "Audio";
      this.hudMuteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    }
    sync(state, save) {
      this.lastSaveRef = save;
      const stage = getActiveStage(state);
      if (this.lastScreen !== state.screen) {
        this.lastScreen = state.screen;
        this.titleOverlay.classList.toggle("hidden", state.screen !== "title");
        const inPlay = state.screen === "playing";
        this.hudTop.classList.toggle("hidden", !inPlay);
        this.controlDeck.classList.toggle("hidden", !inPlay);
        if (state.screen === "title") {
          const totalStars = Object.values(save.starsByStage).reduce((a, b) => a + b, 0);
          this.titleStartBtn.textContent = save.unlockedStage > 1 ? `Continue \xB7 Stage ${save.unlockedStage}` : "Start Campaign";
          this.titleProgressHint.textContent = totalStars > 0 ? `${totalStars}/15 Stability Stars \xB7 ${save.unlockedInsights.length}/5 Insight Cards` : "5 Guided Physics Stages \xB7 K\u201312 Interactive Optics Lab";
        }
        this.clearModal.classList.toggle("hidden", state.screen !== "stage_clear");
        this.gameoverModal.classList.toggle("hidden", state.screen !== "gameover");
        if (state.screen === "gameover") {
          this.gameoverText.textContent = `Unshielded ${stage.waveLabel.toLowerCase()} waves destabilized the ${stage.coreName}. Match Lattice Spacing to \u03BB \xF7 4 and keep Negative Index aligned!`;
        }
      }
      if (this.lastStageId !== stage.id) {
        this.lastStageId = stage.id;
        this.hudStageBadge.textContent = `Stage ${stage.id}: ${stage.name}`;
        this.hudWavePill.textContent = stage.waveLabel;
        this.hudWavePill.style.borderColor = stage.accentHex;
        this.hudWavePill.style.color = stage.accentHex;
        this.spacingSlider.min = String(stage.spacingMin);
        this.spacingSlider.max = String(stage.spacingMax);
        this.spacingSlider.step = String(stage.spacingStep);
        this.indexGroup.classList.toggle("hidden", !stage.unlocksIndexControl);
        this.hudIntegrityWrap.classList.toggle("hidden", stage.damageRate <= 0);
        this.controlTip.textContent = this.isCoarse ? "Drag slider or tap \u2212 / + to match the emerald resonance marker" : stage.unlocksIndexControl ? "Keys: \u2190 \u2192 Lattice Spacing \xB7 \u2191 \u2193 Refractive Index \xB7 Match \u03BB \xF7 4" : "Keys: \u2190 \u2192 or drag slider to tune Lattice Spacing to \u03BB \xF7 4";
      }
      if (state.screen === "playing") {
        this.hudWavelengthVal.textContent = `${state.currentWavelength.toFixed(1)} ${stage.unit}`;
        const stabPct = Math.round(state.smoothAlignment * 100);
        this.hudStabilityVal.textContent = `${stabPct}%`;
        this.hudStabilityVal.classList.toggle("good", state.smoothAlignment >= LOCK_THRESHOLD);
        this.hudStabilityBar.style.width = `${stabPct}%`;
        this.hudStabilityBar.style.background = state.smoothAlignment >= LOCK_THRESHOLD ? "linear-gradient(90deg, #38f2ff, #6effb8)" : state.smoothAlignment >= 0.6 ? "linear-gradient(90deg, #ffbe3b, #38f2ff)" : "linear-gradient(90deg, #ff5a79, #ffbe3b)";
        const lockPct = Math.round(state.lockProgress * 100);
        this.hudLockVal.textContent = `${lockPct}%`;
        this.hudLockBar.style.width = `${lockPct}%`;
        if (stage.damageRate > 0) {
          const intPct = Math.round(state.coreIntegrity);
          this.hudIntegrityVal.textContent = `${intPct}%`;
          this.hudIntegrityVal.classList.toggle("danger", intPct < 35);
        }
        if (document.activeElement !== this.spacingSlider) {
          this.spacingSlider.value = String(state.playerSpacing);
        }
        this.spacingReadout.textContent = `${state.playerSpacing.toFixed(1)} ${stage.unit}`;
        this.spacingHint.textContent = `Target \u2248 ${state.targetSpacing.toFixed(1)} ${stage.unit} (\u03BB\xF74)`;
        const spFrac = (state.targetSpacing - stage.spacingMin) / Math.max(0.01, stage.spacingMax - stage.spacingMin);
        this.spacingTargetMarker.style.left = `${Math.max(2, Math.min(98, spFrac * 100))}%`;
        if (stage.unlocksIndexControl) {
          if (document.activeElement !== this.indexSlider) {
            this.indexSlider.value = String(state.playerIndex);
          }
          this.indexReadout.textContent = state.playerIndex >= 0 ? `+${state.playerIndex.toFixed(2)}` : state.playerIndex.toFixed(2);
          const idxFrac = (state.targetIndex - -2.2) / (0.6 - -2.2);
          this.indexTargetMarker.style.left = `${Math.max(2, Math.min(98, idxFrac * 100))}%`;
        }
        const showTut = state.tutorial.active && !state.tutorial.completed && !state.activePopup;
        this.tutorialBanner.classList.toggle("hidden", !showTut);
        if (showTut) {
          if (state.tutorial.step === 1) {
            this.tutorialText.textContent = `Tutorial 1/2: Slide Lattice Spacing toward ${state.targetSpacing.toFixed(1)} ${stage.unit} (one-quarter of the ${state.currentWavelength.toFixed(0)} ${stage.unit} wavelength) until the hexagonal rings glow emerald!`;
          } else {
            this.tutorialText.textContent = "Tutorial 2/2: Harmonic Lock active! Watch the microwaves curve smoothly around the dome and hold steady until Cloak Lock hits 100%!";
          }
        }
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      const popupId = state.activePopup?.id ?? null;
      if (popupId !== this.lastPopupId) {
        this.lastPopupId = popupId;
        if (state.activePopup) {
          this.popupBadge.textContent = state.activePopup.badge;
          this.popupTitle.textContent = state.activePopup.title;
          this.popupSummary.textContent = state.activePopup.summary;
          this.popupTerm.textContent = state.activePopup.plainLanguageTerm;
          this.popupDef.textContent = state.activePopup.plainLanguageDef;
          this.popupApply.textContent = state.activePopup.howToApply;
          this.popupModal.classList.remove("hidden");
        } else {
          this.popupModal.classList.add("hidden");
        }
      }
    }
    showStageClear(stage, stars, avgStability) {
      const starIcons = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
      this.clearStars.textContent = starIcons;
      this.clearSubtitle.textContent = `Stage ${stage.id}: ${stage.name} Complete`;
      this.clearStats.textContent = `Average Wave Re-emergence: ${Math.round(avgStability * 100)}% \xB7 Stability Rating: ${stars}/3 Stars`;
      const card = stage.insightCard;
      this.clearInsightTitle.textContent = card.title;
      this.clearInsightBody.textContent = card.realWorldExample;
      this.clearInsightFact.textContent = card.scienceFact;
      this.clearInsightEveryday.textContent = card.everydayConnection;
      const isLast = stage.id >= STAGES.length;
      this.clearNextBtn.textContent = isLast ? "Campaign Complete \xB7 Replay" : `Next: Stage ${stage.id + 1}`;
    }
    openStageDrawer() {
      const save = this.lastSaveRef;
      this.drawerTitle.textContent = "Campaign Stages";
      this.drawerBody.innerHTML = "";
      for (let i = 0; i < STAGES.length; i++) {
        const s = STAGES[i];
        const unlocked = !save || s.id <= save.unlockedStage;
        const stars = save?.starsByStage[s.id] ?? 0;
        const item = document.createElement("button");
        item.className = `drawer-card stage-item ${unlocked ? "" : "locked"}`;
        item.disabled = !unlocked;
        item.innerHTML = `
        <div class="drawer-card-head">
          <span class="stage-num" style="color:${s.accentHex}">Stage ${s.id}</span>
          <span class="stage-stars">${"\u2605".repeat(stars)}${"\u2606".repeat(3 - stars)}</span>
        </div>
        <div class="drawer-card-title">${s.name}</div>
        <div class="drawer-card-sub">${s.subtitle}</div>
      `;
        if (unlocked) {
          item.addEventListener("click", () => {
            this.closeDrawer();
            this.handlers.onSelectStage(i);
          });
        }
        this.drawerBody.appendChild(item);
      }
      this.drawerModal.classList.remove("hidden");
      this.handlers.onOpenModalPause(true);
    }
    openInsightsDrawer() {
      const save = this.lastSaveRef;
      this.drawerTitle.textContent = "Educational Insight Cards";
      this.drawerBody.innerHTML = "";
      for (const s of STAGES) {
        const card = s.insightCard;
        const unlocked = save ? save.unlockedInsights.includes(card.id) : false;
        const el = document.createElement("div");
        el.className = `drawer-card ${unlocked ? "" : "locked"}`;
        if (unlocked) {
          el.innerHTML = `
          <div class="drawer-card-head">
            <span class="stage-num" style="color:${s.accentHex}">${card.subtitle}</span>
            <span class="badge-unlocked">Unlocked</span>
          </div>
          <div class="drawer-card-title">${card.title}</div>
          <p class="drawer-card-copy">${card.realWorldExample}</p>
          <p class="drawer-card-copy muted"><strong>Why it works:</strong> ${card.scienceFact}</p>
          <p class="drawer-card-copy accent"><strong>Real life:</strong> ${card.everydayConnection}</p>
        `;
        } else {
          el.innerHTML = `
          <div class="drawer-card-head">
            <span class="stage-num">Stage ${s.id} Reward</span>
            <span class="badge-locked">Locked</span>
          </div>
          <div class="drawer-card-title">${card.title}</div>
          <p class="drawer-card-copy muted">Complete Stage ${s.id} (${s.name}) to unlock this real-world physics insight card.</p>
        `;
        }
        this.drawerBody.appendChild(el);
      }
      this.drawerModal.classList.remove("hidden");
      this.handlers.onOpenModalPause(true);
    }
    openGlossaryDrawer() {
      this.drawerTitle.textContent = "Wave Physics Field Guide";
      this.drawerBody.innerHTML = "";
      for (const entry of GLOSSARY_ENTRIES) {
        const el = document.createElement("div");
        el.className = "drawer-card";
        el.innerHTML = `
        <div class="drawer-card-title">${entry.term}${entry.pronunciation ? ` <span class="pron">(${entry.pronunciation})</span>` : ""}</div>
        <p class="drawer-card-copy">${entry.simpleDef}</p>
        <p class="drawer-card-copy accent"><strong>Everyday analogy:</strong> ${entry.analogy}</p>
      `;
        this.drawerBody.appendChild(el);
      }
      this.drawerModal.classList.remove("hidden");
      this.handlers.onOpenModalPause(true);
    }
    closeDrawer() {
      if (this.drawerModal.classList.contains("hidden")) return;
      this.drawerModal.classList.add("hidden");
      this.handlers.onOpenModalPause(false);
    }
  };
  function mustEl(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  // src/main.ts
  async function boot() {
    const canvas = document.getElementById("wave-canvas");
    if (!canvas) throw new Error("Missing #wave-canvas");
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 400))
      ]);
    }
    const renderer = new WaveFieldRenderer(canvas);
    const sound = new SoundController();
    const state = createInitialSimState();
    let save = structuredClone(DEFAULT_SAVE);
    let drawerPaused = false;
    let manualPaused = false;
    const heldKeys = /* @__PURE__ */ new Set();
    const simCallbacks = {
      onLockEntered: () => {
        sound.playLockChime();
        navigator.vibrate?.(15);
      },
      onWaveHit: () => {
        sound.playWaveHit();
      },
      onStageClear: (stage, stars, avgStability) => {
        sound.playStageClear();
        navigator.vibrate?.([15, 40, 25]);
        const prevStars = save.starsByStage[stage.id] ?? 0;
        save.starsByStage[stage.id] = Math.max(prevStars, stars);
        if (stage.id < STAGES.length) {
          save.unlockedStage = Math.max(save.unlockedStage, stage.id + 1);
        }
        if (!save.unlockedInsights.includes(stage.insightCard.id)) {
          save.unlockedInsights.push(stage.insightCard.id);
        }
        save.bestScore = Math.max(save.bestScore, state.score);
        void persistSave(save);
        ui.showStageClear(stage, stars, avgStability);
      },
      onGameOver: () => {
        sound.playWaveHit();
      }
    };
    const applySpacing = (rawVal) => {
      const stage = getActiveStage(state);
      const clamped = Math.max(stage.spacingMin, Math.min(stage.spacingMax, rawVal));
      const rounded = Math.round(clamped * 10) / 10;
      if (rounded !== state.playerSpacing) {
        state.playerSpacing = rounded;
        const pitch = 0.85 + (rounded - stage.spacingMin) / Math.max(0.01, stage.spacingMax - stage.spacingMin) * 0.4;
        sound.playTick(pitch);
      }
    };
    const applyIndex = (rawVal) => {
      const stage = getActiveStage(state);
      if (!stage.unlocksIndexControl) return;
      const clamped = Math.max(-2.2, Math.min(0.6, rawVal));
      const rounded = Math.round(clamped * 100) / 100;
      if (rounded !== state.playerIndex) {
        state.playerIndex = rounded;
        sound.playTick(0.95 + (rounded + 2.2) / 2.8 * 0.3);
      }
    };
    const startStageAt = (index) => {
      sound.unlockAndStartBgm();
      sound.playClick();
      drawerPaused = false;
      loadStageIntoState(state, index, save, true);
      ui.sync(state, save);
    };
    const ui = new GameUI({
      onStartCampaign: () => {
        const targetIdx = Math.max(0, Math.min(STAGES.length - 1, save.unlockedStage - 1));
        startStageAt(targetIdx);
      },
      onSelectStage: (idx) => {
        startStageAt(idx);
      },
      onSpacingChange: (val) => {
        sound.unlockAndStartBgm();
        applySpacing(val);
      },
      onIndexChange: (val) => {
        sound.unlockAndStartBgm();
        applyIndex(val);
      },
      onDismissPopup: () => {
        sound.unlockAndStartBgm();
        sound.playClick();
        if (dismissActivePopup(state, save)) {
          void persistSave(save);
        }
        ui.sync(state, save);
      },
      onNextStage: () => {
        const nextIdx = state.stageIndex + 1 < STAGES.length ? state.stageIndex + 1 : 0;
        startStageAt(nextIdx);
      },
      onRetryStage: () => {
        startStageAt(state.stageIndex);
      },
      onToggleMute: () => {
        sound.unlockAndStartBgm();
        return sound.toggleMute();
      },
      onOpenModalPause: (paused) => {
        sound.unlockAndStartBgm();
        sound.playClick();
        drawerPaused = paused;
        state.paused = drawerPaused || manualPaused || Boolean(state.activePopup);
      }
    });
    const [, , loadedSave] = await Promise.all([
      renderer.loadAssets(),
      sound.preload(),
      hydrateSave()
    ]);
    save = loadedSave;
    ui.updateMuteLabel(sound.isMuted());
    bindAutoSave(() => ({ ...save, bestScore: Math.max(save.bestScore, state.score) }));
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    onResize();
    window.addEventListener("keydown", (e) => {
      if (e.key === "m" || e.key === "M") {
        sound.unlockAndStartBgm();
        ui.updateMuteLabel(sound.toggleMute());
        return;
      }
      if (e.key === "Escape") {
        ui.closeDrawer();
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && state.activePopup) {
        e.preventDefault();
        sound.unlockAndStartBgm();
        sound.playClick();
        if (dismissActivePopup(state, save)) {
          void persistSave(save);
        }
        ui.sync(state, save);
        return;
      }
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "a", "d", "w", "s", "A", "D", "W", "S"].includes(
        e.key
      )) {
        heldKeys.add(e.key);
      }
    });
    window.addEventListener("keyup", (e) => {
      heldKeys.delete(e.key);
    });
    const handle = {
      get state() {
        const stage = getActiveStage(state);
        return {
          screen: state.screen,
          score: state.score,
          lives: Math.ceil(state.coreIntegrity / 34),
          stageId: stage.id,
          stageName: stage.name,
          alignment: Math.round(state.alignment * 1e3) / 1e3,
          lockProgress: Math.round(state.lockProgress * 1e3) / 1e3,
          coreIntegrity: Math.round(state.coreIntegrity * 10) / 10,
          currentWavelength: state.currentWavelength,
          targetSpacing: state.targetSpacing,
          playerSpacing: state.playerSpacing,
          targetIndex: state.targetIndex,
          playerIndex: state.playerIndex,
          paused: state.paused,
          activePopupId: state.activePopup?.id ?? null,
          tutorialStep: state.tutorial.step,
          player: {
            spacing: state.playerSpacing,
            refractiveIndex: state.playerIndex
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(state, dt, simCallbacks);
        }
        ui.sync(state, save);
        renderer.render(state);
      },
      pause() {
        manualPaused = true;
        state.paused = true;
      },
      resume() {
        manualPaused = false;
        state.paused = drawerPaused || Boolean(state.activePopup);
      },
      startStage(stageId) {
        const idx = Math.max(0, Math.min(STAGES.length - 1, stageId - 1));
        loadStageIntoState(state, idx, save, true);
        ui.sync(state, save);
        renderer.render(state);
      },
      dismissPopup() {
        if (dismissActivePopup(state, save)) {
          void persistSave(save);
        }
        ui.sync(state, save);
      },
      setTuning(spacing, refractiveIndex) {
        applySpacing(spacing);
        if (typeof refractiveIndex === "number") {
          applyIndex(refractiveIndex);
        }
        ui.sync(state, save);
      },
      snapToOptimal() {
        state.playerSpacing = state.targetSpacing;
        state.playerIndex = state.targetIndex;
        ui.sync(state, save);
      }
    };
    window.game = handle;
    const processContinuousInputs = (dt) => {
      if (state.screen !== "playing" || state.paused) return;
      const stage = getActiveStage(state);
      const spSpan = stage.spacingMax - stage.spacingMin;
      let dSpacing = 0;
      let dIndex = 0;
      if (heldKeys.has("ArrowLeft") || heldKeys.has("a") || heldKeys.has("A")) dSpacing -= 1;
      if (heldKeys.has("ArrowRight") || heldKeys.has("d") || heldKeys.has("D")) dSpacing += 1;
      if (heldKeys.has("ArrowDown") || heldKeys.has("s") || heldKeys.has("S")) dIndex -= 1;
      if (heldKeys.has("ArrowUp") || heldKeys.has("w") || heldKeys.has("W")) dIndex += 1;
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          const ax0 = pad.axes[0] ?? 0;
          const ax1 = pad.axes[1] ?? 0;
          if (Math.abs(ax0) > 0.18) dSpacing += ax0;
          if (Math.abs(ax1) > 0.18) dIndex -= ax1;
          break;
        }
      }
      if (dSpacing !== 0) {
        applySpacing(state.playerSpacing + dSpacing * spSpan * 0.42 * dt);
      }
      if (dIndex !== 0 && stage.unlocksIndexControl) {
        applyIndex(state.playerIndex + dIndex * 1.15 * dt);
      }
    };
    let lastTs = performance.now();
    const frame = (ts) => {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - lastTs) / 1e3));
      lastTs = ts;
      processContinuousInputs(dt);
      stepSimulation(state, dt, simCallbacks);
      sound.updateResonanceHum(
        state.smoothAlignment,
        state.screen === "playing" && !state.paused
      );
      ui.sync(state, save);
      renderer.render(state);
      requestAnimationFrame(frame);
    };
    ui.sync(state, save);
    renderer.render(state);
    requestAnimationFrame(frame);
  }
  boot().catch((err) => {
    console.error("Wave Cloak Architect boot error:", err);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9zdGFnZXMudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBodW1Pc2MxOiBPc2NpbGxhdG9yTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bU9zYzI6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd3YXZlX2Nsb2FrX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FtYmllbnRfYmdtLm1wMycsXG4gICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3R1bmluZ190aWNrLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgbG9jazogJ2Fzc2V0cy9hdWRpby9oYXJtb25pY19sb2NrLndhdicsXG4gICAgICBoaXQ6ICdhc3NldHMvYXVkaW8vd2F2ZV9oaXQud2F2JyxcbiAgICAgIGNsZWFyOiAnYXNzZXRzL2F1ZGlvL3N0YWdlX2NsZWFyLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICAgIHRoaXMuZW5zdXJlUmVzb25hbmNlSHVtKCk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVJlc29uYW5jZUh1bSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4R2FpbiA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLmh1bUdhaW4pIHJldHVybjtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDA7XG5cbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDYyMDtcblxuICAgICAgY29uc3Qgb3NjMSA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBvc2MxLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MxLmZyZXF1ZW5jeS52YWx1ZSA9IDIyMDtcblxuICAgICAgY29uc3Qgb3NjMiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBvc2MyLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjMi5mcmVxdWVuY3kudmFsdWUgPSAzMjkuNjM7IC8vIEU0IGhhcm1vbmljIGZpZnRoXG5cbiAgICAgIGNvbnN0IGcyID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGcyLmdhaW4udmFsdWUgPSAwLjM1O1xuXG4gICAgICBvc2MxLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIG9zYzIuY29ubmVjdChnMik7XG4gICAgICBnMi5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcblxuICAgICAgb3NjMS5zdGFydCgpO1xuICAgICAgb3NjMi5zdGFydCgpO1xuXG4gICAgICB0aGlzLmh1bU9zYzEgPSBvc2MxO1xuICAgICAgdGhpcy5odW1Pc2MyID0gb3NjMjtcbiAgICAgIHRoaXMuaHVtR2FpbiA9IGdhaW47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgQXVkaW9Db250ZXh0IGlzIHJlc3RyaWN0ZWRcbiAgICB9XG4gIH1cblxuICB1cGRhdGVSZXNvbmFuY2VIdW0oYWxpZ25tZW50OiBudW1iZXIsIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBpZiAoIWN0eCB8fCAhdGhpcy5odW1HYWluIHx8ICF0aGlzLmh1bU9zYzEgfHwgIXRoaXMuaHVtT3NjMikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCB0YXJnZXRHYWluID1cbiAgICAgIGFjdGl2ZSAmJiBhbGlnbm1lbnQgPiAwLjcyXG4gICAgICAgID8gTWF0aC5taW4oMC4xMSwgKChhbGlnbm1lbnQgLSAwLjcyKSAvIDAuMjgpICogMC4xMSlcbiAgICAgICAgOiAwO1xuICAgIHRoaXMuaHVtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRHYWluLCBub3csIDAuMTIpO1xuXG4gICAgLy8gU3VidGxlIGhhcm1vbmljIHBpdGNoIGxpZnQgYXMgYWxpZ25tZW50IGFwcHJvYWNoZXMgMS4wXG4gICAgY29uc3QgYmFzZUZyZXEgPSAyMTUgKyBhbGlnbm1lbnQgKiAyNTtcbiAgICB0aGlzLmh1bU9zYzEuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShiYXNlRnJlcSwgbm93LCAwLjEpO1xuICAgIHRoaXMuaHVtT3NjMi5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKGJhc2VGcmVxICogMS40OTgsIG5vdywgMC4xKTtcbiAgfVxuXG4gIHBsYXlUaWNrKHBpdGNoRmFjdG9yID0gMS4wKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0aWNrJywge1xuICAgICAgdm9sdW1lOiAwLjQ1LFxuICAgICAgcmF0ZTogTWF0aC5tYXgoMC43NSwgTWF0aC5taW4oMS40LCBwaXRjaEZhY3RvcikpLFxuICAgICAgbWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgbWluR2FwTXM6IDQwIH0pO1xuICB9XG5cbiAgcGxheUxvY2tDaGltZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xvY2snLCB7IHZvbHVtZTogMC42NSwgbWluR2FwTXM6IDYwMCB9KTtcbiAgfVxuXG4gIHBsYXlXYXZlSGl0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaGl0JywgeyB2b2x1bWU6IDAuMzgsIGppdHRlcjogMC4wOCwgbWluR2FwTXM6IDMyMCB9KTtcbiAgfVxuXG4gIHBsYXlTdGFnZUNsZWFyKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xlYXInLCB7IHZvbHVtZTogMC44LCBtaW5HYXBNczogNDAwIH0pO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChuZXh0KTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgR2xvc3NhcnlFbnRyeSwgU3RhZ2VDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnTWV0YW1hdGVyaWFsJyxcbiAgICBwcm9udW5jaWF0aW9uOiAnTUVULXVoLW11aC1URUVSLWVlLXVsJyxcbiAgICBzaW1wbGVEZWY6XG4gICAgICAnQW4gZW5naW5lZXJlZCBtYXRlcmlhbCB3aG9zZSBzcGVjaWFsIHBvd2VycyBjb21lIGZyb20gaXRzIHRpbnkgcmVwZWF0aW5nIGdlb21ldHJpYyBzaGFwZSwgbm90IGp1c3Qgd2hhdCBpdCBpcyBtYWRlIG9mLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdMaWtlIGhvdyBhcnJhbmdpbmcgYnJpY2tzIGludG8gYW4gYXJjaCBtYWtlcyB0aGVtIGhvbGQgdXAgYSBicmlkZ2UgXHUyMDE0IHRoZSBwYXR0ZXJuIGNyZWF0ZXMgbmV3IHBoeXNpY3MhJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdXYXZlbGVuZ3RoIChcdTAzQkIpJyxcbiAgICBwcm9udW5jaWF0aW9uOiAnV0FZVi1sZW5ndGggKGxhbWJkYSknLFxuICAgIHNpbXBsZURlZjpcbiAgICAgICdUaGUgZGlzdGFuY2UgZnJvbSBvbmUgd2F2ZSBwZWFrIHRvIHRoZSB2ZXJ5IG5leHQgcGVhay4gU2hvcnQgd2F2ZWxlbmd0aHMgcGFjayBwZWFrcyB0aWdodGx5OyBsb25nIHdhdmVsZW5ndGhzIHN0cmV0Y2ggdGhlbSBmYXIgYXBhcnQuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ1RoaW5rIG9mIHJpcHBsZXMgb24gYSBwb25kOiBmYXN0IHNwbGFzaGVzIG1ha2UgY2xvc2UgcmlwcGxlcyAoc2hvcnQgXHUwM0JCKSwgd2hpbGUgZ2VudGxlIHN3ZWxscyBtYWtlIHdpZGUgcmlwcGxlcyAobG9uZyBcdTAzQkIpLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTGF0dGljZSBTcGFjaW5nIChhKScsXG4gICAgcHJvbnVuY2lhdGlvbjogJ0xBVC1pc3MgU1BBWS1zaW5nJyxcbiAgICBzaW1wbGVEZWY6XG4gICAgICAnVGhlIGRpc3RhbmNlIGJldHdlZW4gbmVpZ2hib3JpbmcgbWljcm9zY29waWMgcmVzb25hdG9yIHJpbmdzIGluIGEgbWV0YW1hdGVyaWFsIGdyaWQuIEZvciBjbG9ha2luZywgaXQgbXVzdCBiZSBzbWFsbGVyIHRoYW4gdGhlIGluY29taW5nIHdhdmUgKGFyb3VuZCBcdTAzQkIgXHUwMEY3IDQpLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdMaWtlIHR1bmluZyBndWl0YXIgZnJldHMgdG8gbWF0Y2ggYSBtdXNpY2FsIG5vdGUgXHUyMDE0IHdoZW4gdGhlIHNwYWNpbmcgbWF0Y2hlcyB0aGUgd2F2ZSwgdGhlIHJpbmdzIGh1bSBpbiBoYXJtb255LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTmVnYXRpdmUgUmVmcmFjdGl2ZSBJbmRleCAobiA8IDApJyxcbiAgICBwcm9udW5jaWF0aW9uOiAnTkVHLXVoLXRpdiByZWUtRlJBSy10aXYgSU4tZGVrcycsXG4gICAgc2ltcGxlRGVmOlxuICAgICAgJ0EgcmFyZSBvcHRpY2FsIHByb3BlcnR5IHdoZXJlIHdhdmVzIGJlbmQgdGhlIFwid3JvbmdcIiB3YXkgYXJvdW5kIGEgY3VydmUsIGFsbG93aW5nIHRoZW0gdG8gd3JhcCBzbW9vdGhseSBhcm91bmQgYW4gb2JqZWN0IGFuZCByZWpvaW4gYmVoaW5kIGl0LicsXG4gICAgYW5hbG9neTpcbiAgICAgICdMaWtlIHdhdGVyIGZsb3dpbmcgc21vb3RobHkgYXJvdW5kIGEgc21vb3RoIHJpdmVyIHBlYmJsZSBhbmQgY29taW5nIGJhY2sgdG9nZXRoZXIgZG93bnN0cmVhbSB3aXRoIG5vIHdha2UuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdEeW5hbWljIEZyZXF1ZW5jeSBTaGlmdCcsXG4gICAgc2ltcGxlRGVmOlxuICAgICAgJ1doZW4gYW4gaW5jb21pbmcgd2F2ZSBjaGFuZ2VzIGl0cyBmcmVxdWVuY3kgYW5kIHdhdmVsZW5ndGggb3ZlciB0aW1lLCByZXF1aXJpbmcgYW4gYWRhcHRpdmUgY2xvYWsgdG8gcmUtdHVuZSBpdHMgbGF0dGljZSBzcGFjaW5nIG9uIHRoZSBmbHkuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpa2UgYWRqdXN0aW5nIHlvdXIgcmFkaW8gZGlhbCBhcyBhIHN0YXRpb24gZHJpZnRzIHNvIHRoZSBtdXNpYyBzdGF5cyBjcnlzdGFsIGNsZWFyLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnV2F2ZSBSZS1lbWVyZ2VuY2UnLFxuICAgIHNpbXBsZURlZjpcbiAgICAgICdIb3cgY2xlYW5seSBhIHdhdmUgY29udGludWVzIG9uIHRoZSBmYXIgc2lkZSBvZiBhbiBvYmplY3QgYXMgaWYgbm90aGluZyB3YXMgZXZlciBpbiBpdHMgcGF0aCBcdTIwMTQgdGhlIHRydWUgbWVhc3VyZSBvZiBpbnZpc2liaWxpdHkhJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0lmIGEgcmFkYXIgZGV0ZWN0b3Igb24gdGhlIGZhciBzaWRlIHNlZXMgZmxhdCwgdW5kaXN0dXJiZWQgd2F2ZXMsIHRoZSBidWlsZGluZyBpbiB0aGUgbWlkZGxlIGlzIGNvbXBsZXRlbHkgaW52aXNpYmxlIHRvIGl0LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1RBR0VTOiBTdGFnZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ01pY3Jvd2F2ZSBTdGVhbHRoJyxcbiAgICBzdWJ0aXRsZTogJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MDBCNyBSYWRhciBDbG9haycsXG4gICAgd2F2ZVR5cGU6ICdyYWRhcicsXG4gICAgd2F2ZUxhYmVsOiAnUmFkYXIgLyBNaWNyb3dhdmVzJyxcbiAgICB1bml0OiAnbW0nLFxuICAgIGNvcmVTcHJpdGVLZXk6ICdjb3JlX3JhZGFyJyxcbiAgICBjb3JlTmFtZTogJ09ic2VydmF0b3J5IERvbWUnLFxuICAgIGFjY2VudEhleDogJyMzOGYyZmYnLFxuICAgIGFjY2VudFJnYjogWzU2LCAyNDIsIDI1NV0sXG4gICAgYmFzZVdhdmVsZW5ndGg6IDI0LFxuICAgIHNwYWNpbmdNaW46IDIuMCxcbiAgICBzcGFjaW5nTWF4OiAxMi4wLFxuICAgIHNwYWNpbmdTdGVwOiAwLjIsXG4gICAgaW5pdGlhbFNwYWNpbmc6IDEwLjQsXG4gICAgdW5sb2Nrc0luZGV4Q29udHJvbDogZmFsc2UsXG4gICAgYmFzZVRhcmdldEluZGV4OiAtMS4wLFxuICAgIGluaXRpYWxJbmRleDogLTEuMCxcbiAgICBzcGFjaW5nVG9sZXJhbmNlOiAxLjQsXG4gICAgaW5kZXhUb2xlcmFuY2U6IDAuMzUsXG4gICAgbG9ja0R1cmF0aW9uU2VjOiA0LjUsXG4gICAgZGFtYWdlUmF0ZTogMCwgLy8gVHV0b3JpYWwgaXMgZm9yZ2l2aW5nIHNvIGxlYXJuZXJzIGNhbiBleHBsb3JlIHNhZmVseVxuICAgIGNvbmNlcHRQb3B1cHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbnRyb19tZXRhbWF0ZXJpYWxzJyxcbiAgICAgICAgYmFkZ2U6ICdORVcgQ09OQ0VQVCBcdTAwQjcgTUVUQU1BVEVSSUFMUycsXG4gICAgICAgIHRpdGxlOiAnQmVuZGluZyBXYXZlcyBJbnN0ZWFkIG9mIEJsb2NraW5nIFRoZW0nLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdXZWxjb21lLCBBcmNoaXRlY3QhIFJhZGFyIG1pY3Jvd2F2ZXMgYXJlIHN0cmVhbWluZyB0b3dhcmQgb3VyIE9ic2VydmF0b3J5IERvbWUuIE5vcm1hbGx5LCB3YXZlcyBjcmFzaCBpbnRvIGEgYnVpbGRpbmcgYW5kIGJvdW5jZSBiYWNrIFx1MjAxNCByZXZlYWxpbmcgd2hlcmUgaXQgaXMuJyxcbiAgICAgICAgcGxhaW5MYW5ndWFnZVRlcm06ICdMYXR0aWNlIFNwYWNpbmcgKGEpJyxcbiAgICAgICAgcGxhaW5MYW5ndWFnZURlZjpcbiAgICAgICAgICAnWW91ciBoZXhhZ29uYWwgY2xvYWsgaXMgYnVpbHQgZnJvbSB0aW55IHJlcGVhdGluZyByaW5ncyBzcGFjZWQgYXBhcnQgYnkgZGlzdGFuY2UgXCJhXCIuIFRvIGNhdGNoIGFuZCBzdGVlciBhIHdhdmUgc21vb3RobHksIHNldCBMYXR0aWNlIFNwYWNpbmcgdG8gb25lLXF1YXJ0ZXIgb2YgdGhlIFdhdmVsZW5ndGggKGEgPSBcdTAzQkIgXHUwMEY3IDQpLicsXG4gICAgICAgIGhvd1RvQXBwbHk6XG4gICAgICAgICAgJ1dhdGNoIHRoZSBXYXZlbGVuZ3RoIHJlYWRvdXQgKDI0IG1tKSBhbmQgc2xpZGUgTGF0dGljZSBTcGFjaW5nIHRvd2FyZCA2LjAgbW0gdW50aWwgdGhlIGhleGFnb25hbCByaW5ncyBnbG93IGVtZXJhbGQgYW5kIHdhdmVzIGN1cnZlIGNsZWFubHkgYXJvdW5kIHRoZSBkb21lIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5zaWdodENhcmQ6IHtcbiAgICAgIGlkOiAnaW5zaWdodF9yYWRhcicsXG4gICAgICBzdGFnZUlkOiAxLFxuICAgICAgd2F2ZVR5cGU6ICdyYWRhcicsXG4gICAgICB0aXRsZTogJ1N0ZWFsdGggUmFkYXIgJiBTcGxpdC1SaW5nIFJlc29uYXRvcnMnLFxuICAgICAgc3VidGl0bGU6ICdSZWFsLVdvcmxkIFBoeXNpY3MgXHUwMEI3IE1pY3Jvd2F2ZXMnLFxuICAgICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICAgJ0luIDIwMDYsIHBoeXNpY2lzdHMgYnVpbHQgdGhlIGZpcnN0IHdvcmtpbmcgbWljcm93YXZlIGludmlzaWJpbGl0eSBjbG9hayB1c2luZyBjb25jZW50cmljIHJpbmdzIG9mIHRpbnkgY29wcGVyIGNpcmN1aXQgc2hhcGVzIHNtYWxsZXIgdGhhbiBhIHJhZGFyIHdhdmVsZW5ndGguJyxcbiAgICAgIHNjaWVuY2VGYWN0OlxuICAgICAgICAnQmVjYXVzZSB0aGUgcmluZ3MgYXJlIHNtYWxsZXIgdGhhbiB0aGUgd2F2ZSBpdHNlbGYgKHN1Yi13YXZlbGVuZ3RoKSwgbWljcm93YXZlcyB0cmVhdCB0aGUgbGF0dGljZSBsaWtlIGEgc21vb3RoIGZsdWlkIHRoYXQgZ3VpZGVzIHRoZW0gYXJvdW5kIHRoZSBoaWRkZW4gY2VudGVyLicsXG4gICAgICBldmVyeWRheUNvbm5lY3Rpb246XG4gICAgICAgICdFbmdpbmVlcnMgdXNlIHNpbWlsYXIgbWV0YW1hdGVyaWFsIHBhbmVscyB0byByZWR1Y2Ugc3RyYXkgcmFkaW8gaW50ZXJmZXJlbmNlIGFyb3VuZCBhaXJwb3J0IHJhZGFyIHRvd2VycyBhbmQgc2F0ZWxsaXRlIGRpc2hlcy4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnQWNvdXN0aWMgU2hpZWxkJyxcbiAgICBzdWJ0aXRsZTogJ1NvdW5kIFdhdmUgQ2xvYWtpbmcgXHUwMEI3IFJlZnJhY3RpdmUgSW5kZXgnLFxuICAgIHdhdmVUeXBlOiAnYWNvdXN0aWMnLFxuICAgIHdhdmVMYWJlbDogJ0Fjb3VzdGljIC8gU291bmQnLFxuICAgIHVuaXQ6ICdjbScsXG4gICAgY29yZVNwcml0ZUtleTogJ2NvcmVfYWNvdXN0aWMnLFxuICAgIGNvcmVOYW1lOiAnU3ltcGhvbnkgUGF2aWxpb24nLFxuICAgIGFjY2VudEhleDogJyNmZmJlM2InLFxuICAgIGFjY2VudFJnYjogWzI1NSwgMTkwLCA1OV0sXG4gICAgYmFzZVdhdmVsZW5ndGg6IDQwLFxuICAgIHNwYWNpbmdNaW46IDQuMCxcbiAgICBzcGFjaW5nTWF4OiAxOC4wLFxuICAgIHNwYWNpbmdTdGVwOiAwLjIsXG4gICAgaW5pdGlhbFNwYWNpbmc6IDUuMixcbiAgICB1bmxvY2tzSW5kZXhDb250cm9sOiB0cnVlLFxuICAgIGJhc2VUYXJnZXRJbmRleDogLTEuMixcbiAgICBpbml0aWFsSW5kZXg6IDAuMixcbiAgICBzcGFjaW5nVG9sZXJhbmNlOiAxLjUsXG4gICAgaW5kZXhUb2xlcmFuY2U6IDAuMjgsXG4gICAgbG9ja0R1cmF0aW9uU2VjOiA1LjUsXG4gICAgZGFtYWdlUmF0ZTogMy41LFxuICAgIGNvbmNlcHRQb3B1cHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbnRyb19uZWdhdGl2ZV9pbmRleCcsXG4gICAgICAgIGJhZGdlOiAnTkVXIFNZU1RFTSBcdTAwQjcgTkVHQVRJVkUgUkVGUkFDVElWRSBJTkRFWCcsXG4gICAgICAgIHRpdGxlOiAnU3RlZXJpbmcgU291bmQgV2l0aCBOZWdhdGl2ZSBSZWZyYWN0aW9uJyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnSGVhdnkgY2l0eSBub2lzZSBpcyBoZWFkaW5nIHN0cmFpZ2h0IGZvciB0aGUgU3ltcGhvbnkgUGF2aWxpb24hIFNvdW5kIHdhdmVzIHRyYXZlbCB0aHJvdWdoIGFpciBqdXN0IGxpa2UgcmlwcGxlcywgYW5kIHdlIGNhbiBiZW5kIHRoZW0gY2xlYW5seSBhcm91bmQgdGhlIGNvbmNlcnQgaGFsbC4nLFxuICAgICAgICBwbGFpbkxhbmd1YWdlVGVybTogJ05lZ2F0aXZlIFJlZnJhY3RpdmUgSW5kZXggKG4gPCAwKScsXG4gICAgICAgIHBsYWluTGFuZ3VhZ2VEZWY6XG4gICAgICAgICAgJ09yZGluYXJ5IG1hdGVyaWFscyBsaWtlIGdsYXNzIGhhdmUgYSBwb3NpdGl2ZSByZWZyYWN0aXZlIGluZGV4IFx1MjAxNCB0aGV5IGJlbmQgd2F2ZXMgaW53YXJkLiBBIG1ldGFtYXRlcmlhbCB0dW5lZCB0byBhIG5lZ2F0aXZlIGluZGV4IGJlbmRzIHdhdmVzIG91dHdhcmQgYXJvdW5kIGEgY3VydmUgc28gdGhleSByZWpvaW4gdW5kaXN0dXJiZWQhJyxcbiAgICAgICAgaG93VG9BcHBseTpcbiAgICAgICAgICAnVHVuZSBCT1RIIExhdHRpY2UgU3BhY2luZyAoYSA9IFx1MDNCQiBcdTAwRjcgNCkgYW5kIFJlZnJhY3RpdmUgSW5kZXggKG4pIHVudGlsIGl0IHJlYWNoZXMgdGhlIG5lZ2F0aXZlIHRhcmdldCB6b25lIGFuZCB0aGUgYWNvdXN0aWMgcmluZ3MgbG9jayBpbnRvIGhhcm1vbnkuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbnNpZ2h0Q2FyZDoge1xuICAgICAgaWQ6ICdpbnNpZ2h0X2Fjb3VzdGljJyxcbiAgICAgIHN0YWdlSWQ6IDIsXG4gICAgICB3YXZlVHlwZTogJ2Fjb3VzdGljJyxcbiAgICAgIHRpdGxlOiAnQWNvdXN0aWMgQ2xvYWtpbmcgJiBRdWlldCBab25lcycsXG4gICAgICBzdWJ0aXRsZTogJ1JlYWwtV29ybGQgUGh5c2ljcyBcdTAwQjcgU291bmQgV2F2ZXMnLFxuICAgICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICAgJ0Fjb3VzdGljIG1ldGFtYXRlcmlhbHMgdXNlIGFycmF5cyBvZiB0aW55IGFpciBjaGFtYmVycyBhbmQgcGVyZm9yYXRlZCBzaGVsbHMgdG8gYmVuZCBsb3VkIGxvdy1mcmVxdWVuY3kgbm9pc2UgYXJvdW5kIHNlbnNpdGl2ZSBzcGFjZXMgd2l0aG91dCB0aGljayBjb25jcmV0ZSB3YWxscy4nLFxuICAgICAgc2NpZW5jZUZhY3Q6XG4gICAgICAgICdTb3VuZCB3YXZlcyBpbiBhaXIgYXJlIG11Y2ggbG9uZ2VyIHRoYW4gbGlnaHQgd2F2ZXMgKGNlbnRpbWV0ZXJzIHRvIG1ldGVycyksIG1ha2luZyAzRC1wcmludGVkIGFjb3VzdGljIGNsb2FrcyBwcmFjdGljYWwgZm9yIGxhYnMgYW5kIGFyY2hpdGVjdHVyZS4nLFxuICAgICAgZXZlcnlkYXlDb25uZWN0aW9uOlxuICAgICAgICAnQXJjaGl0ZWN0cyBhcmUgdGVzdGluZyBhY291c3RpYyBtZXRhbWF0ZXJpYWwgYmFmZmxlcyB0byBjcmVhdGUgcGVhY2VmdWwgcXVpZXQgem9uZXMgYXJvdW5kIGhvc3BpdGFscywgY2xhc3Nyb29tcywgYW5kIGNvbmNlcnQgaGFsbHMgbmVhciBidXN5IGhpZ2h3YXlzLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdEeW5hbWljIFNoaWZ0JyxcbiAgICBzdWJ0aXRsZTogJ0FkYXB0aXZlIFRyYWNraW5nIFx1MDBCNyBGbHVjdHVhdGluZyBSYWRhcicsXG4gICAgd2F2ZVR5cGU6ICdyYWRhcicsXG4gICAgd2F2ZUxhYmVsOiAnU3dlZXBpbmcgUmFkYXInLFxuICAgIHVuaXQ6ICdtbScsXG4gICAgY29yZVNwcml0ZUtleTogJ2NvcmVfcmFkYXInLFxuICAgIGNvcmVOYW1lOiAnT2JzZXJ2YXRvcnkgRG9tZScsXG4gICAgYWNjZW50SGV4OiAnIzdjOGNmZicsXG4gICAgYWNjZW50UmdiOiBbMTI0LCAxNDAsIDI1NV0sXG4gICAgYmFzZVdhdmVsZW5ndGg6IDI4LFxuICAgIHNwYWNpbmdNaW46IDMuMCxcbiAgICBzcGFjaW5nTWF4OiAxMi4wLFxuICAgIHNwYWNpbmdTdGVwOiAwLjIsXG4gICAgaW5pdGlhbFNwYWNpbmc6IDQuMixcbiAgICB1bmxvY2tzSW5kZXhDb250cm9sOiB0cnVlLFxuICAgIGJhc2VUYXJnZXRJbmRleDogLTEuNCxcbiAgICBpbml0aWFsSW5kZXg6IC0wLjUsXG4gICAgc3BhY2luZ1RvbGVyYW5jZTogMS4zNSxcbiAgICBpbmRleFRvbGVyYW5jZTogMC4yOCxcbiAgICBsb2NrRHVyYXRpb25TZWM6IDYuNSxcbiAgICBkYW1hZ2VSYXRlOiA1LjUsXG4gICAgZHluYW1pY1NoaWZ0OiB7XG4gICAgICBwZXJpb2RTZWM6IDExLjAsXG4gICAgICB3YXZlbGVuZ3RoQW1wOiA3LjAsXG4gICAgICBpbmRleEFtcDogMC4yNSxcbiAgICB9LFxuICAgIGNvbmNlcHRQb3B1cHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbnRyb19keW5hbWljX3NoaWZ0JyxcbiAgICAgICAgYmFkZ2U6ICdORVcgQ0hBTExFTkdFIFx1MDBCNyBEWU5BTUlDIEZSRVFVRU5DWSBTSElGVFMnLFxuICAgICAgICB0aXRsZTogJ1RyYWNraW5nIGEgTW92aW5nIFdhdmVsZW5ndGgnLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdSZWFsLXdvcmxkIHNjYW5uZXJzIHJhcmVseSBzdGF5IG9uIG9uZSBmaXhlZCBmcmVxdWVuY3kuIFRoaXMgcmFkYXIgYmVhbSBzd2VlcHMgYmFjayBhbmQgZm9ydGgsIHN0cmV0Y2hpbmcgYW5kIHNocmlua2luZyBpdHMgd2F2ZWxlbmd0aCBpbiByZWFsIHRpbWUhJyxcbiAgICAgICAgcGxhaW5MYW5ndWFnZVRlcm06ICdBZGFwdGl2ZSBNZXRhbWF0ZXJpYWwnLFxuICAgICAgICBwbGFpbkxhbmd1YWdlRGVmOlxuICAgICAgICAgICdBbiBhY3RpdmUgY2xvYWsgdGhhdCBjb250aW51b3VzbHkgYWRqdXN0cyBpdHMgcmVzb25hdG9yIHNwYWNpbmcgYW5kIHJlZnJhY3RpdmUgaW5kZXggYXMgaW5jb21pbmcgd2F2ZXMgc2hpZnQgZnJlcXVlbmN5LicsXG4gICAgICAgIGhvd1RvQXBwbHk6XG4gICAgICAgICAgJ1dhdGNoIHRoZSBsaXZlIFdhdmVsZW5ndGggbWV0ZXIgYW5kIHRoZSBtb3ZpbmcgZW1lcmFsZCBtYXJrZXIgb24geW91ciBzbGlkZXJzLiBHbGlkZSBMYXR0aWNlIFNwYWNpbmcgc21vb3RobHkgdG8gZm9sbG93IHRoZSB3YXZlIHVudGlsIENsb2FrIExvY2sgcmVhY2hlcyAxMDAlIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5zaWdodENhcmQ6IHtcbiAgICAgIGlkOiAnaW5zaWdodF9hZGFwdGl2ZScsXG4gICAgICBzdGFnZUlkOiAzLFxuICAgICAgd2F2ZVR5cGU6ICdyYWRhcicsXG4gICAgICB0aXRsZTogJ0FkYXB0aXZlICYgUHJvZ3JhbW1hYmxlIENsb2FrcycsXG4gICAgICBzdWJ0aXRsZTogJ1JlYWwtV29ybGQgUGh5c2ljcyBcdTAwQjcgU21hcnQgTGF0dGljZXMnLFxuICAgICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICAgJ01vZGVybiBcIm1ldGFzdXJmYWNlc1wiIGVtYmVkIHRpbnkgdm9sdGFnZS1jb250cm9sbGVkIG1pY3JvY2hpcHMgaW50byBlYWNoIGhleGFnb25hbCByZXNvbmF0b3Igc28gYSBjb21wdXRlciBjYW4gcmV0dW5lIHRoZSBjbG9hayBpbiBtaWNyb3NlY29uZHMuJyxcbiAgICAgIHNjaWVuY2VGYWN0OlxuICAgICAgICAnRml4ZWQgY2xvYWtzIG9ubHkgd29yayBmb3IgYSBzaW5nbGUgbmFycm93IHdhdmVsZW5ndGggYmFuZC4gQWN0aXZlIHR1bmluZyBsZXRzIG9uZSB0aGluIGxhdHRpY2UgYWRhcHQgYWNyb3NzIG1hbnkgZnJlcXVlbmNpZXMuJyxcbiAgICAgIGV2ZXJ5ZGF5Q29ubmVjdGlvbjpcbiAgICAgICAgJ1RoaXMgc2FtZSByZWNvbmZpZ3VyYWJsZSBtZXRhc3VyZmFjZSB0ZWNobm9sb2d5IHBvd2VycyBuZXh0LWdlbmVyYXRpb24gc21hcnQgV2ktRmkgYW50ZW5uYXMgdGhhdCBmb2N1cyB3aXJlbGVzcyBzaWduYWxzIHJpZ2h0IHRvIHlvdXIgY2xhc3Nyb29tIHRhYmxldC4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnU2Vpc21pYyBEZWZlbnNlJyxcbiAgICBzdWJ0aXRsZTogJ0VhcnRocXVha2UgV2F2ZSBTaGllbGQgXHUwMEI3IENpdmljIFRvd2VyJyxcbiAgICB3YXZlVHlwZTogJ3NlaXNtaWMnLFxuICAgIHdhdmVMYWJlbDogJ1NlaXNtaWMgLyBFYXJ0aHF1YWtlJyxcbiAgICB1bml0OiAnbScsXG4gICAgY29yZVNwcml0ZUtleTogJ2NvcmVfc2Vpc21pYycsXG4gICAgY29yZU5hbWU6ICdDaXZpYyBFY28tVG93ZXInLFxuICAgIGFjY2VudEhleDogJyNmZjVhNzknLFxuICAgIGFjY2VudFJnYjogWzI1NSwgOTAsIDEyMV0sXG4gICAgYmFzZVdhdmVsZW5ndGg6IDY0LFxuICAgIHNwYWNpbmdNaW46IDguMCxcbiAgICBzcGFjaW5nTWF4OiAyNi4wLFxuICAgIHNwYWNpbmdTdGVwOiAwLjUsXG4gICAgaW5pdGlhbFNwYWNpbmc6IDIzLjAsXG4gICAgdW5sb2Nrc0luZGV4Q29udHJvbDogdHJ1ZSxcbiAgICBiYXNlVGFyZ2V0SW5kZXg6IC0xLjUsXG4gICAgaW5pdGlhbEluZGV4OiAtMC4zLFxuICAgIHNwYWNpbmdUb2xlcmFuY2U6IDIuMixcbiAgICBpbmRleFRvbGVyYW5jZTogMC4yNixcbiAgICBsb2NrRHVyYXRpb25TZWM6IDcuMCxcbiAgICBkYW1hZ2VSYXRlOiA3LjAsXG4gICAgZHluYW1pY1NoaWZ0OiB7XG4gICAgICBwZXJpb2RTZWM6IDEzLjAsXG4gICAgICB3YXZlbGVuZ3RoQW1wOiAxMi4wLFxuICAgICAgaW5kZXhBbXA6IDAuMixcbiAgICB9LFxuICAgIGNvbmNlcHRQb3B1cHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbnRyb19zZWlzbWljJyxcbiAgICAgICAgYmFkZ2U6ICdORVcgV0FWRSBUWVBFIFx1MDBCNyBTRUlTTUlDIE1FVEFNQVRFUklBTFMnLFxuICAgICAgICB0aXRsZTogJ1NoaWVsZGluZyBDaXRpZXMgRnJvbSBFYXJ0aHF1YWtlIFdhdmVzJyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnTWFzc2l2ZSBzZWlzbWljIHN1cmZhY2Ugd2F2ZXMgYXJlIHJvbGxpbmcgdGhyb3VnaCB0aGUgZ3JvdW5kIHRvd2FyZCB0aGUgQ2l2aWMgRWNvLVRvd2VyISBIZXJlLCB5b3VyIGhleGFnb25hbCBsYXR0aWNlIHJlcHJlc2VudHMgZGVlcCB1bmRlcmdyb3VuZCBib3JlaG9sZXMgYW5kIHJlc29uYW50IGNvbmNyZXRlIGNvbHVtbnMuJyxcbiAgICAgICAgcGxhaW5MYW5ndWFnZVRlcm06ICdTZWlzbWljIFN1cmZhY2UgV2F2ZScsXG4gICAgICAgIHBsYWluTGFuZ3VhZ2VEZWY6XG4gICAgICAgICAgJ0xvdy1mcmVxdWVuY3kgZ3JvdW5kIHdhdmVzICh0ZW5zIG9mIG1ldGVycyBsb25nISkgdGhhdCBjYXVzZSBtb3N0IGJ1aWxkaW5nIHNoYWtpbmcgZHVyaW5nIGFuIGVhcnRocXVha2UuIERlZmxlY3RpbmcgdGhlbSBhcm91bmQgYSBmb3VuZGF0aW9uIHByb3RlY3RzIGV2ZXJ5b25lIGluc2lkZS4nLFxuICAgICAgICBob3dUb0FwcGx5OlxuICAgICAgICAgICdOb3RpY2UgdGhlIHNjYWxlIGhhcyBqdW1wZWQgdG8gbWV0ZXJzIChtKSEgVHJhY2sgdGhlIHNoaWZ0aW5nIHNlaXNtaWMgd2F2ZWxlbmd0aCBhbmQga2VlcCB0aGUgbmVnYXRpdmUgaW5kZXggdHVuZWQgc28gdGhlIGdyb3VuZCB3YXZlcyBnbGlkZSBoYXJtbGVzc2x5IHBhc3QgdGhlIHRvd2VyLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5zaWdodENhcmQ6IHtcbiAgICAgIGlkOiAnaW5zaWdodF9zZWlzbWljJyxcbiAgICAgIHN0YWdlSWQ6IDQsXG4gICAgICB3YXZlVHlwZTogJ3NlaXNtaWMnLFxuICAgICAgdGl0bGU6ICdFYXJ0aHF1YWtlIENsb2FrcyBmb3IgUmVhbCBDaXRpZXMnLFxuICAgICAgc3VidGl0bGU6ICdSZWFsLVdvcmxkIFBoeXNpY3MgXHUwMEI3IENpdmlsIEVuZ2luZWVyaW5nJyxcbiAgICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAgICdJbiAyMDEyLCBjaXZpbCBlbmdpbmVlcnMgaW4gRnJhbmNlIGRyaWxsZWQgYSBncmlkIG9mIDUtbWV0ZXItZGVlcCBib3JlaG9sZXMgaW4gc29pbCBhbmQgcHJvdmVkIHRoZXkgY291bGQgZGVmbGVjdCByZWFsIHNlaXNtaWMgc3VyZmFjZSB3YXZlcyBhd2F5IGZyb20gYSB0ZXN0IHNpdGUhJyxcbiAgICAgIHNjaWVuY2VGYWN0OlxuICAgICAgICAnRXZlbiBmb3Jlc3RzIG9mIGV2ZW5seSBzcGFjZWQgdHJlZXMgY2FuIGFjdCBhcyBuYXR1cmFsIHNlaXNtaWMgbWV0YW1hdGVyaWFscywgdmlicmF0aW5nIGluIHJlc29uYW5jZSB0byByZWRpcmVjdCBncm91bmQgdHJlbW9ycyBhd2F5IGZyb20gYnVpbGRpbmdzLicsXG4gICAgICBldmVyeWRheUNvbm5lY3Rpb246XG4gICAgICAgICdGdXR1cmUgaG9zcGl0YWxzLCBicmlkZ2VzLCBhbmQgY2xlYW4tZW5lcmd5IHBsYW50cyBpbiBlYXJ0aHF1YWtlIHpvbmVzIGNvdWxkIGJlIHJpbmdlZCBieSBidXJpZWQgc2Vpc21pYyBsYXR0aWNlcyB0byBzdGF5IHNhZmUgZHVyaW5nIG1ham9yIHF1YWtlcy4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnTWFzdGVyIEFyY2hpdGVjdCcsXG4gICAgc3VidGl0bGU6ICdNdWx0aS1IYXJtb25pYyBSZXNvbmFuY2UgXHUwMEI3IEZpbmFsIEV4YW0nLFxuICAgIHdhdmVUeXBlOiAnc2Vpc21pYycsXG4gICAgd2F2ZUxhYmVsOiAnTXVsdGktQmFuZCBTdXJnZScsXG4gICAgdW5pdDogJ20nLFxuICAgIGNvcmVTcHJpdGVLZXk6ICdjb3JlX3NlaXNtaWMnLFxuICAgIGNvcmVOYW1lOiAnQ2l2aWMgRWNvLVRvd2VyJyxcbiAgICBhY2NlbnRIZXg6ICcjNmVmZmI4JyxcbiAgICBhY2NlbnRSZ2I6IFsxMTAsIDI1NSwgMTg0XSxcbiAgICBiYXNlV2F2ZWxlbmd0aDogNTIsXG4gICAgc3BhY2luZ01pbjogNi4wLFxuICAgIHNwYWNpbmdNYXg6IDI0LjAsXG4gICAgc3BhY2luZ1N0ZXA6IDAuNCxcbiAgICBpbml0aWFsU3BhY2luZzogNy4yLFxuICAgIHVubG9ja3NJbmRleENvbnRyb2w6IHRydWUsXG4gICAgYmFzZVRhcmdldEluZGV4OiAtMS42LFxuICAgIGluaXRpYWxJbmRleDogMC4wLFxuICAgIHNwYWNpbmdUb2xlcmFuY2U6IDEuOSxcbiAgICBpbmRleFRvbGVyYW5jZTogMC4yNCxcbiAgICBsb2NrRHVyYXRpb25TZWM6IDguMCxcbiAgICBkYW1hZ2VSYXRlOiA4LjUsXG4gICAgZHluYW1pY1NoaWZ0OiB7XG4gICAgICBwZXJpb2RTZWM6IDkuMCxcbiAgICAgIHdhdmVsZW5ndGhBbXA6IDEyLjAsXG4gICAgICBpbmRleEFtcDogMC4zNSxcbiAgICAgIHNlY29uZGFyeVBlcmlvZFNlYzogNC4zLFxuICAgICAgc2Vjb25kYXJ5V2F2ZWxlbmd0aEFtcDogNC41LFxuICAgIH0sXG4gICAgY29uY2VwdFBvcHVwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2ludHJvX21hc3RlcicsXG4gICAgICAgIGJhZGdlOiAnRklOQUwgQ0hBTExFTkdFIFx1MDBCNyBNQVNURVIgQVJDSElURUNUJyxcbiAgICAgICAgdGl0bGU6ICdEdWFsLUhhcm1vbmljIFJlc29uYW5jZSBDb250cm9sJyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnVGhpcyBmaW5hbCB0ZXN0IGNvbWJpbmVzIHJhcGlkIG11bHRpLWhhcm1vbmljIHdhdmVsZW5ndGggc3VyZ2VzIHdpdGggc2hpZnRpbmcgcmVmcmFjdGl2ZSBpbmRleCBkZW1hbmRzLiBLZWVwIGJvdGggTGF0dGljZSBTcGFjaW5nIGFuZCBOZWdhdGl2ZSBJbmRleCBsb2NrZWQgaW4gc3luYyEnLFxuICAgICAgICBwbGFpbkxhbmd1YWdlVGVybTogJ1RyYW5zZm9ybWF0aW9uIE9wdGljcycsXG4gICAgICAgIHBsYWluTGFuZ3VhZ2VEZWY6XG4gICAgICAgICAgJ1RoZSBtYXRoZW1hdGljYWwgYmx1ZXByaW50IHRoYXQgbGV0cyBzY2llbnRpc3RzIGRlc2lnbiBtZXRhbWF0ZXJpYWwgY2xvYWtzIGZvciBhbnkgd2F2ZSBcdTIwMTQgZnJvbSBtaWNyb3Njb3BpYyBsaWdodCByYXlzIHRvIGdpYW50IG9jZWFuIGFuZCBlYXJ0aHF1YWtlIHdhdmVzLicsXG4gICAgICAgIGhvd1RvQXBwbHk6XG4gICAgICAgICAgJ1N0YXkgbmltYmxlIG9uIGJvdGggY29udHJvbHMgKG9yIHVzZSBBcnJvdy9XQVNEIGtleXMgb24gZGVza3RvcCkgdG8gaG9sZCA4NSUrIHdhdmUgcmUtZW1lcmdlbmNlIGFuZCBlYXJuIHlvdXIgTWFzdGVyIEFyY2hpdGVjdCBJbnNpZ2h0IENhcmQhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbnNpZ2h0Q2FyZDoge1xuICAgICAgaWQ6ICdpbnNpZ2h0X21hc3RlcicsXG4gICAgICBzdGFnZUlkOiA1LFxuICAgICAgd2F2ZVR5cGU6ICdzZWlzbWljJyxcbiAgICAgIHRpdGxlOiAnVGhlIEZ1dHVyZSBvZiBUcmFuc2Zvcm1hdGlvbiBPcHRpY3MnLFxuICAgICAgc3VidGl0bGU6ICdSZWFsLVdvcmxkIFBoeXNpY3MgXHUwMEI3IFdhdmUgRW5naW5lZXJpbmcnLFxuICAgICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICAgJ1RoZSBleGFjdCBzYW1lIHdhdmUtYmVuZGluZyBtYXRoIHdvcmtzIGFjcm9zcyBzY2FsZXM6IG5hbm8tbGF0dGljZXMgZm9yIHN1cGVyLW1pY3Jvc2NvcGVzLCBzb3VuZCBzaGVsbHMgZm9yIHF1aWV0IGRyb25lcywgYW5kIGNvYXN0YWwgcGlsbGFycyB0aGF0IGNhbG0gc3Rvcm0gc3VyZ2VzLicsXG4gICAgICBzY2llbmNlRmFjdDpcbiAgICAgICAgJ05lZ2F0aXZlLWluZGV4IFwic3VwZXJsZW5zZXNcIiBjYW4gZm9jdXMgbGlnaHQgcGFzdCB0aGUgbm9ybWFsIGRpZmZyYWN0aW9uIGxpbWl0LCBsZXR0aW5nIHNjaWVudGlzdHMgaW1hZ2UgdGlueSB2aXJ1c2VzIGFuZCBETkEgc3RyYW5kcyBkaXJlY3RseS4nLFxuICAgICAgZXZlcnlkYXlDb25uZWN0aW9uOlxuICAgICAgICAnV2F2ZSBwaHlzaWNzIGNvbm5lY3RzIGFydCwgZW5naW5lZXJpbmcsIGFuZCBzYWZldHkgXHUyMDE0IHR1cm5pbmcgaW52aXNpYmxlIHJpcHBsZXMgaW50byB0b29scyB0aGF0IHByb3RlY3QgYnVpbGRpbmdzLCBpbXByb3ZlIG1lZGljaW5lLCBhbmQgcG93ZXIgd2lyZWxlc3MgdGVjaC4nLFxuICAgIH0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFNUQUdFUyB9IGZyb20gJy4vZGF0YS9zdGFnZXMnO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSwgU2ltU3RhdGUsIFN0YWdlQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMT0NLX1RIUkVTSE9MRCA9IDAuODU7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25Mb2NrRW50ZXJlZD86ICgpID0+IHZvaWQ7XG4gIG9uV2F2ZUhpdD86ICgpID0+IHZvaWQ7XG4gIG9uU3RhZ2VDbGVhcj86IChzdGFnZTogU3RhZ2VDb25maWcsIHN0YXJzOiBudW1iZXIsIGF2Z1N0YWJpbGl0eTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkdhbWVPdmVyPzogKHN0YWdlOiBTdGFnZUNvbmZpZykgPT4gdm9pZDtcbiAgb25Qb3B1cENoYW5nZWQ/OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFNpbVN0YXRlKCk6IFNpbVN0YXRlIHtcbiAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbMF07XG4gIHJldHVybiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHN0YWdlSW5kZXg6IDAsXG4gICAgZWxhcHNlZFNlYzogMCxcbiAgICB3YXZlUGhhc2U6IDAsXG4gICAgY3VycmVudFdhdmVsZW5ndGg6IHN0YWdlLmJhc2VXYXZlbGVuZ3RoLFxuICAgIHRhcmdldFNwYWNpbmc6IHN0YWdlLmJhc2VXYXZlbGVuZ3RoIC8gNCxcbiAgICBwbGF5ZXJTcGFjaW5nOiBzdGFnZS5pbml0aWFsU3BhY2luZyxcbiAgICB0YXJnZXRJbmRleDogc3RhZ2UuYmFzZVRhcmdldEluZGV4LFxuICAgIHBsYXllckluZGV4OiBzdGFnZS5pbml0aWFsSW5kZXgsXG4gICAgc3BhY2luZ01hdGNoOiAwLjI1LFxuICAgIGluZGV4TWF0Y2g6IDEuMCxcbiAgICBhbGlnbm1lbnQ6IDAuMjUsXG4gICAgc21vb3RoQWxpZ25tZW50OiAwLjkyLCAvLyBEZW1vIGNsb2FrIGxvb2tzIHNtb290aGx5IGFsaWduZWQgb24gVGl0bGUgc2NyZWVuXG4gICAgbG9ja1Byb2dyZXNzOiAwLFxuICAgIGNvcmVJbnRlZ3JpdHk6IDEwMCxcbiAgICBzdGFiaWxpdHlTdW06IDAsXG4gICAgc3RhYmlsaXR5U2FtcGxlczogMCxcbiAgICBzY29yZTogMCxcbiAgICBlYXJuZWRTdGFyczogMCxcbiAgICBoaXRGbGFzaDogMCxcbiAgICBsb2NrUHVsc2U6IDAsXG4gICAgd2FzTG9ja2VkQmFuZDogZmFsc2UsXG4gICAgaGl0U2Z4Q29vbGRvd246IDAsXG4gICAgcmlwcGxlczogW10sXG4gICAgdHV0b3JpYWw6IHtcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICBzdGVwOiAwLFxuICAgICAgY29tcGxldGVkOiBmYWxzZSxcbiAgICB9LFxuICAgIHBhdXNlZDogZmFsc2UsXG4gICAgcG9wdXBRdWV1ZTogW10sXG4gICAgYWN0aXZlUG9wdXA6IG51bGwsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRBY3RpdmVTdGFnZShzdGF0ZTogU2ltU3RhdGUpOiBTdGFnZUNvbmZpZyB7XG4gIHJldHVybiBTVEFHRVNbTWF0aC5tYXgoMCwgTWF0aC5taW4oU1RBR0VTLmxlbmd0aCAtIDEsIHN0YXRlLnN0YWdlSW5kZXgpKV07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBsb2FkU3RhZ2VJbnRvU3RhdGUoXG4gIHN0YXRlOiBTaW1TdGF0ZSxcbiAgc3RhZ2VJbmRleDogbnVtYmVyLFxuICBzYXZlOiBTYXZlRGF0YSxcbiAgc2hvd1BvcHVwcyA9IHRydWUsXG4pOiB2b2lkIHtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNUQUdFUy5sZW5ndGggLSAxLCBzdGFnZUluZGV4KSk7XG4gIGNvbnN0IHN0YWdlID0gU1RBR0VTW2NsYW1wZWRdO1xuXG4gIHN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgc3RhdGUuc3RhZ2VJbmRleCA9IGNsYW1wZWQ7XG4gIHN0YXRlLmVsYXBzZWRTZWMgPSAwO1xuICBzdGF0ZS5jdXJyZW50V2F2ZWxlbmd0aCA9IHN0YWdlLmJhc2VXYXZlbGVuZ3RoO1xuICBzdGF0ZS50YXJnZXRTcGFjaW5nID0gcm91bmQxKHN0YWdlLmJhc2VXYXZlbGVuZ3RoIC8gNCk7XG4gIHN0YXRlLnBsYXllclNwYWNpbmcgPSBzdGFnZS5pbml0aWFsU3BhY2luZztcbiAgc3RhdGUudGFyZ2V0SW5kZXggPSBzdGFnZS5iYXNlVGFyZ2V0SW5kZXg7XG4gIHN0YXRlLnBsYXllckluZGV4ID0gc3RhZ2UuaW5pdGlhbEluZGV4O1xuICBzdGF0ZS5sb2NrUHJvZ3Jlc3MgPSAwO1xuICBzdGF0ZS5jb3JlSW50ZWdyaXR5ID0gMTAwO1xuICBzdGF0ZS5zdGFiaWxpdHlTdW0gPSAwO1xuICBzdGF0ZS5zdGFiaWxpdHlTYW1wbGVzID0gMDtcbiAgc3RhdGUuZWFybmVkU3RhcnMgPSAwO1xuICBzdGF0ZS5oaXRGbGFzaCA9IDA7XG4gIHN0YXRlLmxvY2tQdWxzZSA9IDA7XG4gIHN0YXRlLndhc0xvY2tlZEJhbmQgPSBmYWxzZTtcbiAgc3RhdGUuaGl0U2Z4Q29vbGRvd24gPSAwO1xuICBzdGF0ZS5yaXBwbGVzID0gW107XG5cbiAgLy8gUmVjb21wdXRlIGluaXRpYWwgYWxpZ25tZW50XG4gIGNvbXB1dGVNYXRjaGVzKHN0YXRlLCBzdGFnZSk7XG4gIHN0YXRlLnNtb290aEFsaWdubWVudCA9IHN0YXRlLmFsaWdubWVudDtcblxuICAvLyBTdGFnZSAxIGludGVyYWN0aXZlIHR1dG9yaWFsXG4gIHN0YXRlLnR1dG9yaWFsID0ge1xuICAgIGFjdGl2ZTogc3RhZ2UuaWQgPT09IDEsXG4gICAgc3RlcDogc3RhZ2UuaWQgPT09IDEgPyAxIDogMCxcbiAgICBjb21wbGV0ZWQ6IGZhbHNlLFxuICB9O1xuXG4gIC8vIFF1ZXVlIGFueSB1bnNlZW4gKG9yIHN0YWdlLWludHJvKSBjb25jZXB0IHBvcHVwc1xuICBzdGF0ZS5wb3B1cFF1ZXVlID0gW107XG4gIHN0YXRlLmFjdGl2ZVBvcHVwID0gbnVsbDtcbiAgaWYgKHNob3dQb3B1cHMgJiYgc3RhZ2UuY29uY2VwdFBvcHVwcy5sZW5ndGggPiAwKSB7XG4gICAgLy8gQWx3YXlzIHNob3cgdGhlIHN0YWdlJ3MgY29uY2VwdCBwb3B1cCBvbiBmaXJzdCBlbmNvdW50ZXI7IGFsc28gc2hvdyBvbiBTdGFnZSAxIGlmIG5vdCB5ZXQgY29tcGxldGVkXG4gICAgY29uc3QgdW5zZWVuID0gc3RhZ2UuY29uY2VwdFBvcHVwcy5maWx0ZXIoXG4gICAgICAocCkgPT4gIXNhdmUuc2VlblBvcHVwcy5pbmNsdWRlcyhwLmlkKSxcbiAgICApO1xuICAgIGNvbnN0IHRvU2hvdyA9IHVuc2Vlbi5sZW5ndGggPiAwID8gdW5zZWVuIDogW107XG4gICAgaWYgKHRvU2hvdy5sZW5ndGggPiAwKSB7XG4gICAgICBzdGF0ZS5wb3B1cFF1ZXVlID0gWy4uLnRvU2hvd107XG4gICAgICBzdGF0ZS5hY3RpdmVQb3B1cCA9IHN0YXRlLnBvcHVwUXVldWUuc2hpZnQoKSA/PyBudWxsO1xuICAgICAgc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIHN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkaXNtaXNzQWN0aXZlUG9wdXAoc3RhdGU6IFNpbVN0YXRlLCBzYXZlOiBTYXZlRGF0YSk6IGJvb2xlYW4ge1xuICBpZiAoIXN0YXRlLmFjdGl2ZVBvcHVwKSByZXR1cm4gZmFsc2U7XG4gIGlmICghc2F2ZS5zZWVuUG9wdXBzLmluY2x1ZGVzKHN0YXRlLmFjdGl2ZVBvcHVwLmlkKSkge1xuICAgIHNhdmUuc2VlblBvcHVwcy5wdXNoKHN0YXRlLmFjdGl2ZVBvcHVwLmlkKTtcbiAgfVxuICBzdGF0ZS5hY3RpdmVQb3B1cCA9IHN0YXRlLnBvcHVwUXVldWUuc2hpZnQoKSA/PyBudWxsO1xuICBpZiAoIXN0YXRlLmFjdGl2ZVBvcHVwKSB7XG4gICAgc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gIH1cbiAgcmV0dXJuIHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTWF0Y2hlcyhzdGF0ZTogU2ltU3RhdGUsIHN0YWdlOiBTdGFnZUNvbmZpZyk6IHZvaWQge1xuICBjb25zdCBzcGFjaW5nRXJyID0gTWF0aC5hYnMoc3RhdGUucGxheWVyU3BhY2luZyAtIHN0YXRlLnRhcmdldFNwYWNpbmcpO1xuICAvLyBTbW9vdGggR2F1c3NpYW4tbGlrZSByZXNvbmFuY2UgY3VydmVcbiAgY29uc3Qgc1JhdGlvID0gc3BhY2luZ0VyciAvIHN0YWdlLnNwYWNpbmdUb2xlcmFuY2U7XG4gIHN0YXRlLnNwYWNpbmdNYXRjaCA9IE1hdGguZXhwKC0wLjU1ICogc1JhdGlvICogc1JhdGlvKTtcblxuICBpZiAoc3RhZ2UudW5sb2Nrc0luZGV4Q29udHJvbCkge1xuICAgIGNvbnN0IGlkeEVyciA9IE1hdGguYWJzKHN0YXRlLnBsYXllckluZGV4IC0gc3RhdGUudGFyZ2V0SW5kZXgpO1xuICAgIGNvbnN0IGlSYXRpbyA9IGlkeEVyciAvIHN0YWdlLmluZGV4VG9sZXJhbmNlO1xuICAgIHN0YXRlLmluZGV4TWF0Y2ggPSBNYXRoLmV4cCgtMC42ICogaVJhdGlvICogaVJhdGlvKTtcbiAgICBzdGF0ZS5hbGlnbm1lbnQgPSAwLjYyICogc3RhdGUuc3BhY2luZ01hdGNoICsgMC4zOCAqIHN0YXRlLmluZGV4TWF0Y2g7XG4gIH0gZWxzZSB7XG4gICAgc3RhdGUuaW5kZXhNYXRjaCA9IDEuMDtcbiAgICBzdGF0ZS5hbGlnbm1lbnQgPSBzdGF0ZS5zcGFjaW5nTWF0Y2g7XG4gIH1cblxuICAvLyBTbmFwIG5lYXItcGVyZmVjdCByZXNvbmFuY2UgY2xlYW5seSB0byAxLjAgZm9yIGNyaXNwIFVYXG4gIGlmIChzdGF0ZS5hbGlnbm1lbnQgPiAwLjk4NSkge1xuICAgIHN0YXRlLmFsaWdubWVudCA9IDEuMDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc3RlcFNpbXVsYXRpb24oXG4gIHN0YXRlOiBTaW1TdGF0ZSxcbiAgZHQ6IG51bWJlcixcbiAgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MsXG4pOiB2b2lkIHtcbiAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgZHQpKTtcbiAgaWYgKGNsYW1wZWREdCA8PSAwKSByZXR1cm47XG5cbiAgLy8gQWx3YXlzIGFuaW1hdGUgd2F2ZSBwaGFzZSBmb3IgbGl2ZSB2aXN1YWwgYmFja2Ryb3Agb24gdGl0bGUgLyBtb2RhbHNcbiAgY29uc3Qgc3BlZWQgPSBzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgPyAyLjQgOiAzLjI7XG4gIHN0YXRlLndhdmVQaGFzZSArPSBjbGFtcGVkRHQgKiBzcGVlZDtcblxuICAvLyBPbiB0aXRsZSBzY3JlZW4sIGFuaW1hdGUgYSBzZXJlbmUgYXV0by1hbGlnbmVkIGRlbW8gY2xvYWtcbiAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgIHN0YXRlLnNtb290aEFsaWdubWVudCArPSAoMC45NSAtIHN0YXRlLnNtb290aEFsaWdubWVudCkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA0KTtcbiAgICBzdGF0ZS5sb2NrUHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihzdGF0ZS53YXZlUGhhc2UgKiAwLjkpO1xuICAgIHVwZGF0ZVJpcHBsZXMoc3RhdGUsIGNsYW1wZWREdCk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnBhdXNlZCkge1xuICAgIHVwZGF0ZVJpcHBsZXMoc3RhdGUsIGNsYW1wZWREdCk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgY29uc3Qgc3RhZ2UgPSBnZXRBY3RpdmVTdGFnZShzdGF0ZSk7XG4gIHN0YXRlLmVsYXBzZWRTZWMgKz0gY2xhbXBlZER0O1xuXG4gIC8vIDEuIER5bmFtaWMgd2F2ZWxlbmd0aCAmIHJlZnJhY3RpdmUgaW5kZXggc2hpZnRzIChTdGFnZXMgM1x1MjAxMzUpXG4gIGlmIChzdGFnZS5keW5hbWljU2hpZnQpIHtcbiAgICBjb25zdCB7XG4gICAgICBwZXJpb2RTZWMsXG4gICAgICB3YXZlbGVuZ3RoQW1wLFxuICAgICAgaW5kZXhBbXAgPSAwLFxuICAgICAgc2Vjb25kYXJ5UGVyaW9kU2VjLFxuICAgICAgc2Vjb25kYXJ5V2F2ZWxlbmd0aEFtcCA9IDAsXG4gICAgfSA9IHN0YWdlLmR5bmFtaWNTaGlmdDtcbiAgICBsZXQgd2wgPVxuICAgICAgc3RhZ2UuYmFzZVdhdmVsZW5ndGggK1xuICAgICAgTWF0aC5zaW4oKHN0YXRlLmVsYXBzZWRTZWMgLyBwZXJpb2RTZWMpICogTWF0aC5QSSAqIDIpICogd2F2ZWxlbmd0aEFtcDtcbiAgICBpZiAoc2Vjb25kYXJ5UGVyaW9kU2VjICYmIHNlY29uZGFyeVdhdmVsZW5ndGhBbXApIHtcbiAgICAgIHdsICs9XG4gICAgICAgIE1hdGguc2luKChzdGF0ZS5lbGFwc2VkU2VjIC8gc2Vjb25kYXJ5UGVyaW9kU2VjKSAqIE1hdGguUEkgKiAyICsgMC43KSAqXG4gICAgICAgIHNlY29uZGFyeVdhdmVsZW5ndGhBbXA7XG4gICAgfVxuICAgIHN0YXRlLmN1cnJlbnRXYXZlbGVuZ3RoID0gcm91bmQxKE1hdGgubWF4KDEyLCB3bCkpO1xuICAgIHN0YXRlLnRhcmdldFNwYWNpbmcgPSByb3VuZDEoXG4gICAgICBjbGFtcChzdGF0ZS5jdXJyZW50V2F2ZWxlbmd0aCAvIDQsIHN0YWdlLnNwYWNpbmdNaW4gKyAwLjQsIHN0YWdlLnNwYWNpbmdNYXggLSAwLjQpLFxuICAgICk7XG5cbiAgICBpZiAoaW5kZXhBbXAgPiAwKSB7XG4gICAgICBjb25zdCBpZHggPVxuICAgICAgICBzdGFnZS5iYXNlVGFyZ2V0SW5kZXggK1xuICAgICAgICBNYXRoLmNvcygoc3RhdGUuZWxhcHNlZFNlYyAvIChwZXJpb2RTZWMgKiAxLjE1KSkgKiBNYXRoLlBJICogMikgKiBpbmRleEFtcDtcbiAgICAgIHN0YXRlLnRhcmdldEluZGV4ID0gcm91bmQyKGNsYW1wKGlkeCwgLTIuMSwgLTAuNCkpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS5jdXJyZW50V2F2ZWxlbmd0aCA9IHN0YWdlLmJhc2VXYXZlbGVuZ3RoO1xuICAgIHN0YXRlLnRhcmdldFNwYWNpbmcgPSByb3VuZDEoc3RhZ2UuYmFzZVdhdmVsZW5ndGggLyA0KTtcbiAgICBzdGF0ZS50YXJnZXRJbmRleCA9IHN0YWdlLmJhc2VUYXJnZXRJbmRleDtcbiAgfVxuXG4gIC8vIDIuIENvbXB1dGUgcmVzb25hbmNlIGFsaWdubWVudFxuICBjb21wdXRlTWF0Y2hlcyhzdGF0ZSwgc3RhZ2UpO1xuICBzdGF0ZS5zbW9vdGhBbGlnbm1lbnQgKz1cbiAgICAoc3RhdGUuYWxpZ25tZW50IC0gc3RhdGUuc21vb3RoQWxpZ25tZW50KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDguNSk7XG5cbiAgLy8gMy4gVHJhY2sgc3RhYmlsaXR5IGF2ZXJhZ2UgZm9yIHN0YXIgcmF0aW5nXG4gIHN0YXRlLnN0YWJpbGl0eVN1bSArPSBzdGF0ZS5hbGlnbm1lbnQgKiBjbGFtcGVkRHQ7XG4gIHN0YXRlLnN0YWJpbGl0eVNhbXBsZXMgKz0gY2xhbXBlZER0O1xuXG4gIC8vIDQuIExvY2sgcHJvZ3Jlc3MgJiBoYXJtb25pYyBjaGltZVxuICBjb25zdCBpbkxvY2tCYW5kID0gc3RhdGUuYWxpZ25tZW50ID49IExPQ0tfVEhSRVNIT0xEO1xuICBpZiAoaW5Mb2NrQmFuZCkge1xuICAgIGlmICghc3RhdGUud2FzTG9ja2VkQmFuZCkge1xuICAgICAgY2FsbGJhY2tzLm9uTG9ja0VudGVyZWQ/LigpO1xuICAgIH1cbiAgICBjb25zdCBib251c1NwZWVkID0gMSArIChzdGF0ZS5hbGlnbm1lbnQgLSBMT0NLX1RIUkVTSE9MRCkgKiAxLjY7XG4gICAgc3RhdGUubG9ja1Byb2dyZXNzID0gTWF0aC5taW4oXG4gICAgICAxLFxuICAgICAgc3RhdGUubG9ja1Byb2dyZXNzICsgKGNsYW1wZWREdCAqIGJvbnVzU3BlZWQpIC8gc3RhZ2UubG9ja0R1cmF0aW9uU2VjLFxuICAgICk7XG4gICAgc3RhdGUubG9ja1B1bHNlID0gTWF0aC5taW4oMSwgc3RhdGUubG9ja1B1bHNlICsgY2xhbXBlZER0ICogMy4wKTtcbiAgICAvLyBTbGlnaHQgY29yZSBpbnRlZ3JpdHkgcmVjb3Zlcnkgd2hpbGUgbG9ja2VkXG4gICAgc3RhdGUuY29yZUludGVncml0eSA9IE1hdGgubWluKDEwMCwgc3RhdGUuY29yZUludGVncml0eSArIGNsYW1wZWREdCAqIDIuNSk7XG4gIH0gZWxzZSB7XG4gICAgLy8gR2VudGxlIGRlY2F5IGlmIG1pc3R1bmVkXG4gICAgc3RhdGUubG9ja1Byb2dyZXNzID0gTWF0aC5tYXgoMCwgc3RhdGUubG9ja1Byb2dyZXNzIC0gY2xhbXBlZER0ICogMC4wOCk7XG4gICAgc3RhdGUubG9ja1B1bHNlID0gTWF0aC5tYXgoMCwgc3RhdGUubG9ja1B1bHNlIC0gY2xhbXBlZER0ICogMi41KTtcbiAgfVxuICBzdGF0ZS53YXNMb2NrZWRCYW5kID0gaW5Mb2NrQmFuZDtcblxuICAvLyA1LiBNaXN0dW5lZCBjb3JlIGltcGFjdHMgJiByaXBwbGVzXG4gIHN0YXRlLmhpdFNmeENvb2xkb3duID0gTWF0aC5tYXgoMCwgc3RhdGUuaGl0U2Z4Q29vbGRvd24gLSBjbGFtcGVkRHQpO1xuICBzdGF0ZS5oaXRGbGFzaCA9IE1hdGgubWF4KDAsIHN0YXRlLmhpdEZsYXNoIC0gY2xhbXBlZER0ICogMy4yKTtcblxuICBpZiAoc3RhdGUuYWxpZ25tZW50IDwgMC42OCkge1xuICAgIGNvbnN0IHNldmVyaXR5ID0gKDAuNjggLSBzdGF0ZS5hbGlnbm1lbnQpIC8gMC42ODtcbiAgICBpZiAoc3RhZ2UuZGFtYWdlUmF0ZSA+IDApIHtcbiAgICAgIHN0YXRlLmNvcmVJbnRlZ3JpdHkgPSBNYXRoLm1heChcbiAgICAgICAgMCxcbiAgICAgICAgc3RhdGUuY29yZUludGVncml0eSAtIHN0YWdlLmRhbWFnZVJhdGUgKiBzZXZlcml0eSAqIGNsYW1wZWREdCxcbiAgICAgICk7XG4gICAgfVxuICAgIGlmIChzdGF0ZS5oaXRTZnhDb29sZG93biA8PSAwKSB7XG4gICAgICBzdGF0ZS5oaXRTZnhDb29sZG93biA9IDAuNTUgKyAoMSAtIHNldmVyaXR5KSAqIDAuNDU7XG4gICAgICBzdGF0ZS5oaXRGbGFzaCA9IE1hdGgubWluKDEsIDAuMzUgKyBzZXZlcml0eSAqIDAuNjUpO1xuICAgICAgLy8gU3Bhd24gYSBzY2F0dGVyIHJpcHBsZSBvbiB0aGUgZnJvbnQgKGxlZnQpIGVkZ2Ugb2YgdGhlIGNvcmUgaW4gbm9ybWFsaXplZCBjb29yZGluYXRlc1xuICAgICAgc3RhdGUucmlwcGxlcy5wdXNoKHtcbiAgICAgICAgeDogLTEuMCxcbiAgICAgICAgeTogKE1hdGguc2luKHN0YXRlLndhdmVQaGFzZSAqIDMuNykgKiAwLjQ1KSxcbiAgICAgICAgcmFkaXVzOiAwLjE1LFxuICAgICAgICBtYXhSYWRpdXM6IDEuNSArIHNldmVyaXR5ICogMC45LFxuICAgICAgICBhbHBoYTogMC43OCxcbiAgICAgICAgYW5nbGU6IE1hdGguUEkgKyAoTWF0aC5zaW4oc3RhdGUud2F2ZVBoYXNlICogMi4zKSAqIDAuNiksXG4gICAgICB9KTtcbiAgICAgIGNhbGxiYWNrcy5vbldhdmVIaXQ/LigpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZVJpcHBsZXMoc3RhdGUsIGNsYW1wZWREdCk7XG5cbiAgLy8gNi4gSW50ZXJhY3RpdmUgVHV0b3JpYWwgcHJvZ3Jlc3Npb24gKFN0YWdlIDEpXG4gIGlmIChzdGF0ZS50dXRvcmlhbC5hY3RpdmUgJiYgIXN0YXRlLnR1dG9yaWFsLmNvbXBsZXRlZCkge1xuICAgIGlmIChzdGF0ZS50dXRvcmlhbC5zdGVwID09PSAxICYmIHN0YXRlLmFsaWdubWVudCA+PSBMT0NLX1RIUkVTSE9MRCkge1xuICAgICAgc3RhdGUudHV0b3JpYWwuc3RlcCA9IDI7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS50dXRvcmlhbC5zdGVwID09PSAyICYmIHN0YXRlLmxvY2tQcm9ncmVzcyA+PSAwLjk4KSB7XG4gICAgICBzdGF0ZS50dXRvcmlhbC5zdGVwID0gMztcbiAgICAgIHN0YXRlLnR1dG9yaWFsLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgLy8gNy4gV2luIC8gTG9zcyBjaGVja3NcbiAgaWYgKHN0YXRlLmxvY2tQcm9ncmVzcyA+PSAxKSB7XG4gICAgY29uc3QgYXZnU3RhYiA9XG4gICAgICBzdGF0ZS5zdGFiaWxpdHlTYW1wbGVzID4gMFxuICAgICAgICA/IHN0YXRlLnN0YWJpbGl0eVN1bSAvIHN0YXRlLnN0YWJpbGl0eVNhbXBsZXNcbiAgICAgICAgOiBzdGF0ZS5hbGlnbm1lbnQ7XG4gICAgY29uc3Qgc3RhcnMgPSBjb21wdXRlU3RhcnMoYXZnU3RhYiwgc3RhdGUuY29yZUludGVncml0eSk7XG4gICAgc3RhdGUuZWFybmVkU3RhcnMgPSBzdGFycztcbiAgICBjb25zdCBzdGFnZVNjb3JlID0gTWF0aC5yb3VuZChhdmdTdGFiICogNzAwICsgc3RhdGUuY29yZUludGVncml0eSAqIDMgKyBzdGFycyAqIDE1MCk7XG4gICAgc3RhdGUuc2NvcmUgKz0gc3RhZ2VTY29yZTtcbiAgICBzdGF0ZS5zY3JlZW4gPSAnc3RhZ2VfY2xlYXInO1xuICAgIGNhbGxiYWNrcy5vblN0YWdlQ2xlYXI/LihzdGFnZSwgc3RhcnMsIGF2Z1N0YWIpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGlmIChzdGF0ZS5jb3JlSW50ZWdyaXR5IDw9IDApIHtcbiAgICBzdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGNhbGxiYWNrcy5vbkdhbWVPdmVyPy4oc3RhZ2UpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHVwZGF0ZVJpcHBsZXMoc3RhdGU6IFNpbVN0YXRlLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gIGZvciAobGV0IGkgPSBzdGF0ZS5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgY29uc3QgciA9IHN0YXRlLnJpcHBsZXNbaV07XG4gICAgci5yYWRpdXMgKz0gZHQgKiAyLjI7XG4gICAgci5hbHBoYSAtPSBkdCAqIDEuMTtcbiAgICBpZiAoci5hbHBoYSA8PSAwIHx8IHIucmFkaXVzID49IHIubWF4UmFkaXVzKSB7XG4gICAgICBzdGF0ZS5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG4gIH1cbn1cblxuZnVuY3Rpb24gY29tcHV0ZVN0YXJzKGF2Z1N0YWJpbGl0eTogbnVtYmVyLCBpbnRlZ3JpdHk6IG51bWJlcik6IG51bWJlciB7XG4gIGlmIChhdmdTdGFiaWxpdHkgPj0gMC43MiAmJiBpbnRlZ3JpdHkgPj0gODUpIHJldHVybiAzO1xuICBpZiAoYXZnU3RhYmlsaXR5ID49IDAuNTIgJiYgaW50ZWdyaXR5ID49IDU1KSByZXR1cm4gMjtcbiAgcmV0dXJuIDE7XG59XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbG86IG51bWJlciwgaGk6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChsbywgTWF0aC5taW4oaGksIHYpKTtcbn1cblxuZnVuY3Rpb24gcm91bmQxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLnJvdW5kKHYgKiAxMCkgLyAxMDtcbn1cblxuZnVuY3Rpb24gcm91bmQyKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLnJvdW5kKHYgKiAxMDApIC8gMTAwO1xufVxuIiwgImltcG9ydCB7IGdldEFjdGl2ZVN0YWdlLCBMT0NLX1RIUkVTSE9MRCB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IFNpbVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBMb2FkZWRJbWFnZXMge1xuICBiZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG4gIGNvcmVfcmFkYXI6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsO1xuICBjb3JlX2Fjb3VzdGljOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbiAgY29yZV9zZWlzbWljOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbn1cblxuZXhwb3J0IGNsYXNzIFdhdmVGaWVsZFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGltYWdlczogTG9hZGVkSW1hZ2VzID0ge1xuICAgIGJnOiBudWxsLFxuICAgIGNvcmVfcmFkYXI6IG51bGwsXG4gICAgY29yZV9hY291c3RpYzogbnVsbCxcbiAgICBjb3JlX3NlaXNtaWM6IG51bGwsXG4gIH07XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjYW52YXMgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgYXN5bmMgbG9hZEFzc2V0cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBlbnRyaWVzOiBBcnJheTxba2V5b2YgTG9hZGVkSW1hZ2VzLCBzdHJpbmddPiA9IFtcbiAgICAgIFsnYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9maWVsZC5wbmcnXSxcbiAgICAgIFsnY29yZV9yYWRhcicsICdhc3NldHMvc3ByaXRlcy9jb3JlX3JhZGFyLnBuZyddLFxuICAgICAgWydjb3JlX2Fjb3VzdGljJywgJ2Fzc2V0cy9zcHJpdGVzL2NvcmVfYWNvdXN0aWMucG5nJ10sXG4gICAgICBbJ2NvcmVfc2Vpc21pYycsICdhc3NldHMvc3ByaXRlcy9jb3JlX3NlaXNtaWMucG5nJ10sXG4gICAgXTtcblxuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgZW50cmllcy5tYXAoXG4gICAgICAgIChba2V5LCBzcmNdKSA9PlxuICAgICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgICAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICAgICAgICAgIHRoaXMuaW1hZ2VzW2tleV0gPSBpbWc7XG4gICAgICAgICAgICAgIHJlc29sdmUoKTtcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBpbWcub25lcnJvciA9ICgpID0+IHJlc29sdmUoKTtcbiAgICAgICAgICAgIGltZy5zcmMgPSBzcmM7XG4gICAgICAgICAgfSksXG4gICAgICApLFxuICAgICk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMwMCwgTWF0aC5yb3VuZChyZWN0LndpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoKSk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIE1hdGgucm91bmQocmVjdC5oZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0KSk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3Qgc3RhZ2UgPSBnZXRBY3RpdmVTdGFnZShzdGF0ZSk7XG4gICAgY29uc3QgYWxpZ24gPSBzdGF0ZS5zbW9vdGhBbGlnbm1lbnQ7XG4gICAgY29uc3QgaXNMb2NrZWQgPSBhbGlnbiA+PSBMT0NLX1RIUkVTSE9MRDtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgaW1hZ2UgKGNvdmVyKSArIGRlZXAgaW5kaWdvIGZhbGxiYWNrXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcwYjFlJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBpZiAodGhpcy5pbWFnZXMuYmcpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuaW1hZ2VzLmJnO1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gaW1nLndpZHRoLCBoIC8gaW1nLmhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IGltZy53aWR0aCAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSBpbWcuaGVpZ2h0ICogc2NhbGU7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg4O1xuICAgICAgY3R4LmRyYXdJbWFnZShpbWcsICh3IC0gZHcpICogMC41LCAoaCAtIGRoKSAqIDAuNSwgZHcsIGRoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgfVxuXG4gICAgLy8gUGxheWZpZWxkIHZlcnRpY2FsIGNlbnRlciBzaGlmdGVkIHNsaWdodGx5IHVwIGZyb20gYm90dG9tIGNvbnRyb2xzXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNQb3J0cmFpdCA/IDExNiA6IDg2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc1BvcnRyYWl0ID8gMjAwIDogMTQ4O1xuICAgIGNvbnN0IHBsYXlIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRvcFNhZmUgKyBwbGF5SCAqIDAuNTtcblxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHcsIHBsYXlIKTtcbiAgICBjb25zdCBjb3JlUmFkaXVzID0gTWF0aC5tYXgoMzAsIE1hdGgubWluKDYyLCBtaW5EaW0gKiAwLjE0NSkpO1xuICAgIGNvbnN0IGNsb2FrSW5uZXJSID0gY29yZVJhZGl1cyAqIDEuMTg7XG4gICAgY29uc3QgY2xvYWtPdXRlclIgPSBjb3JlUmFkaXVzICogMi4xNTtcblxuICAgIC8vIDIuIFN1YnRsZSByYWRpYWwgcmVzb25hbmNlIGhhbG8gYmVoaW5kIGNsb2FrXG4gICAgY29uc3QgW2FyLCBhZywgYWJdID0gc3RhZ2UuYWNjZW50UmdiO1xuICAgIGNvbnN0IGxvY2tSID0gTWF0aC5yb3VuZChhciAqICgxIC0gYWxpZ24pICsgMTEwICogYWxpZ24pO1xuICAgIGNvbnN0IGxvY2tHID0gTWF0aC5yb3VuZChhZyAqICgxIC0gYWxpZ24pICsgMjU1ICogYWxpZ24pO1xuICAgIGNvbnN0IGxvY2tCID0gTWF0aC5yb3VuZChhYiAqICgxIC0gYWxpZ24pICsgMTg0ICogYWxpZ24pO1xuXG4gICAgY29uc3QgaGFsb0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBjb3JlUmFkaXVzICogMC42LCBjeCwgY3ksIGNsb2FrT3V0ZXJSICogMS41NSk7XG4gICAgaGFsb0dyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKCR7bG9ja1J9LCAke2xvY2tHfSwgJHtsb2NrQn0sICR7MC4wOCArIGFsaWduICogMC4xOH0pYCk7XG4gICAgaGFsb0dyYWQuYWRkQ29sb3JTdG9wKDAuNjUsIGByZ2JhKCR7YXJ9LCAke2FnfSwgJHthYn0sICR7MC4wNCArIGFsaWduICogMC4wOH0pYCk7XG4gICAgaGFsb0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDcsIDExLCAzMCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaGFsb0dyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBjbG9ha091dGVyUiAqIDEuNTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gMy4gV2F2ZSBFbWl0dGVyIEFycmF5IChsZWZ0KSAmIFJlLWVtZXJnZW5jZSBTZW5zb3IgQXJyYXkgKHJpZ2h0KVxuICAgIGNvbnN0IGVtaXR0ZXJYID0gTWF0aC5tYXgoMjIsIHcgKiAwLjA1NSk7XG4gICAgY29uc3Qgc2Vuc29yWCA9IE1hdGgubWluKHcgLSAyMiwgdyAqIDAuOTQ1KTtcbiAgICBjb25zdCBmaWVsZEhhbGZIID0gTWF0aC5taW4ocGxheUggKiAwLjQ0LCBjbG9ha091dGVyUiAqIDEuNzUpO1xuXG4gICAgdGhpcy5kcmF3RW1pdHRlckFuZFNlbnNvcnMoXG4gICAgICBjdHgsXG4gICAgICBlbWl0dGVyWCxcbiAgICAgIHNlbnNvclgsXG4gICAgICBjeSxcbiAgICAgIGZpZWxkSGFsZkgsXG4gICAgICBhbGlnbixcbiAgICAgIHN0YWdlLmFjY2VudEhleCxcbiAgICAgIHN0YXRlLndhdmVQaGFzZSxcbiAgICApO1xuXG4gICAgLy8gNC4gUmVhbC10aW1lIFdhdmUgU3RyZWFtbGluZXMgJiBQaGFzZSBDcmVzdHNcbiAgICB0aGlzLmRyYXdXYXZlU3RyZWFtbGluZXMoXG4gICAgICBjdHgsXG4gICAgICBlbWl0dGVyWCxcbiAgICAgIHNlbnNvclgsXG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgZmllbGRIYWxmSCxcbiAgICAgIGNvcmVSYWRpdXMsXG4gICAgICBjbG9ha091dGVyUixcbiAgICAgIHN0YXRlLFxuICAgICAgW2FyLCBhZywgYWJdLFxuICAgICAgW2xvY2tSLCBsb2NrRywgbG9ja0JdLFxuICAgICk7XG5cbiAgICAvLyA1LiBHZW9tZXRyaWMgSGV4YWdvbmFsIE1ldGFtYXRlcmlhbCBDbG9hayBSaW5nc1xuICAgIHRoaXMuZHJhd0hleENsb2FrUmluZ3MoXG4gICAgICBjdHgsXG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgY2xvYWtJbm5lclIsXG4gICAgICBjbG9ha091dGVyUixcbiAgICAgIHN0YXRlLFxuICAgICAgW2FyLCBhZywgYWJdLFxuICAgICAgW2xvY2tSLCBsb2NrRywgbG9ja0JdLFxuICAgICAgaXNMb2NrZWQsXG4gICAgKTtcblxuICAgIC8vIDYuIFNjYXR0ZXIgUmlwcGxlcyBvbiBNaXN0dW5lZCBDb3JlIEltcGFjdHNcbiAgICB0aGlzLmRyYXdTY2F0dGVyUmlwcGxlcyhjdHgsIGN4LCBjeSwgY29yZVJhZGl1cywgc3RhdGUpO1xuXG4gICAgLy8gNy4gUHJvdGVjdGVkIENlbnRyYWwgQnVpbGRpbmcgLyBDb3JlIFNwcml0ZVxuICAgIHRoaXMuZHJhd0NvcmVTcHJpdGUoY3R4LCBjeCwgY3ksIGNvcmVSYWRpdXMsIHN0YXRlLCBpc0xvY2tlZCk7XG5cbiAgICAvLyA4LiBJbi1Xb3JsZCBXYXZlbGVuZ3RoIEJyYWNrZXQgJiBMb2NrIEFyYyBhcm91bmQgQ2xvYWtcbiAgICB0aGlzLmRyYXdMb2NrQXJjKGN0eCwgY3gsIGN5LCBjbG9ha091dGVyUiArIDEwLCBzdGF0ZS5sb2NrUHJvZ3Jlc3MsIGlzTG9ja2VkLCBzdGFnZS5hY2NlbnRIZXgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RW1pdHRlckFuZFNlbnNvcnMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgZW1pdHRlclg6IG51bWJlcixcbiAgICBzZW5zb3JYOiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBoYWxmSDogbnVtYmVyLFxuICAgIGFsaWduOiBudW1iZXIsXG4gICAgYWNjZW50SGV4OiBzdHJpbmcsXG4gICAgcGhhc2U6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgLy8gTGVmdCBFbWl0dGVyIHJhaWxcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgMTc1LCAyNTUsIDAuMjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhlbWl0dGVyWCwgY3kgLSBoYWxmSCk7XG4gICAgY3R4LmxpbmVUbyhlbWl0dGVyWCwgY3kgKyBoYWxmSCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUmlnaHQgU2Vuc29yIHJhaWxcbiAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgYWxpZ24gPj0gTE9DS19USFJFU0hPTERcbiAgICAgICAgPyAncmdiYSgxMTAsIDI1NSwgMTg0LCAwLjQ4KSdcbiAgICAgICAgOiAncmdiYSgyNTUsIDEzMCwgMTQwLCAwLjI4KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc2Vuc29yWCwgY3kgLSBoYWxmSCk7XG4gICAgY3R4LmxpbmVUbyhzZW5zb3JYLCBjeSArIGhhbGZIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBub2RlQ291bnQgPSA5O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbm9kZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gKG5vZGVDb3VudCAtIDEpO1xuICAgICAgY29uc3QgbnkgPSBjeSAtIGhhbGZIICsgdCAqIGhhbGZIICogMjtcbiAgICAgIGNvbnN0IGRpc3RDZW50ZXIgPSBNYXRoLmFicyh0IC0gMC41KSAqIDI7IC8vIDAgYXQgY2VudGVyLCAxIGF0IGVkZ2VzXG5cbiAgICAgIC8vIEVtaXR0ZXIgbm9kZXMgcHVsc2Ugc21vb3RobHlcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbihwaGFzZSAqIDEuNCAtIGkgKiAwLjQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGFjY2VudEhleDtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNDUgKyBwdWxzZSAqIDAuNDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGVtaXR0ZXJYLCBueSwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBTZW5zb3Igbm9kZXM6IGNlbnRlciBub2RlcyBnbyByZWQvZGltIHdoZW4gbWlzdHVuZWQgKHNoYWRvdyB6b25lKSwgZW1lcmFsZCB3aGVuIHJlLWVtZXJnZWQhXG4gICAgICBjb25zdCBpblNoYWRvdyA9IGRpc3RDZW50ZXIgPCAwLjQ1ICYmIGFsaWduIDwgTE9DS19USFJFU0hPTEQ7XG4gICAgICBpZiAoaW5TaGFkb3cpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY1YTc5JztcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC4zNSArIDAuMzUgKiBNYXRoLmFicyhNYXRoLnNpbihwaGFzZSAqIDQuMiArIGkpKTtcbiAgICAgIH0gZWxzZSBpZiAoYWxpZ24gPj0gTE9DS19USFJFU0hPTEQpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNmVmZmI4JztcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC44NTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnRIZXg7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNTU7XG4gICAgICB9XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHNlbnNvclgsIG55LCAzLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGxhYmVscyBvbiB3aWRlciB2aWV3cG9ydHNcbiAgICBpZiAodGhpcy53aWR0aCA+PSA1NjApIHtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNjI7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNhOGMyZjAnO1xuICAgICAgY3R4LmZvbnQgPSAnNjAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdFTUlUVEVSJywgZW1pdHRlclggLSA0LCBjeSAtIGhhbGZIIC0gMTApO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHguZmlsbFRleHQoJ1NFTlNPUicsIHNlbnNvclggKyA0LCBjeSAtIGhhbGZIIC0gMTApO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2F2ZVN0cmVhbWxpbmVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGVtaXR0ZXJYOiBudW1iZXIsXG4gICAgc2Vuc29yWDogbnVtYmVyLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBoYWxmSDogbnVtYmVyLFxuICAgIGNvcmVSYWRpdXM6IG51bWJlcixcbiAgICBjbG9ha091dGVyUjogbnVtYmVyLFxuICAgIHN0YXRlOiBTaW1TdGF0ZSxcbiAgICBhY2NlbnRSZ2I6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSxcbiAgICBsb2NrUmdiOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGFsaWduID0gc3RhdGUuc21vb3RoQWxpZ25tZW50O1xuICAgIGNvbnN0IGxpbmVDb3VudCA9IHRoaXMuaGVpZ2h0IDwgNDYwID8gMTMgOiAxNztcbiAgICBjb25zdCBzcGFuWCA9IHNlbnNvclggLSBlbWl0dGVyWDtcbiAgICBjb25zdCBzZWdtZW50cyA9IDExNjtcblxuICAgIC8vIFZpc3VhbCBzcGF0aWFsIGZyZXF1ZW5jeSBpbnZlcnNlbHkgcHJvcG9ydGlvbmFsIHRvIGN1cnJlbnRXYXZlbGVuZ3RoXG4gICAgY29uc3Qgc3RhZ2UgPSBnZXRBY3RpdmVTdGFnZShzdGF0ZSk7XG4gICAgY29uc3Qgbm9ybVdsID0gc3RhdGUuY3VycmVudFdhdmVsZW5ndGggLyBzdGFnZS5iYXNlV2F2ZWxlbmd0aDsgLy8gfjAuNjUuLjEuNFxuICAgIGNvbnN0IHNwYXRpYWxLID0gKE1hdGguUEkgKiAyKSAvIE1hdGgubWF4KDM2LCA3NiAqIG5vcm1XbCk7XG4gICAgY29uc3Qgd2F2ZUFtcCA9IE1hdGgubWF4KDQsIE1hdGgubWluKDguNSwgaGFsZkggKiAwLjA0MikpO1xuXG4gICAgLy8gRWZmZWN0aXZlIG9ic3RhY2xlIGJlbmRpbmcgcmFkaXVzIHNtb290aGx5IGd1aWRlcyB3YXZlcyBhcm91bmQgY29yZSB3aGVuIGFsaWduZWRcbiAgICBjb25zdCBiZW5kUiA9IGNvcmVSYWRpdXMgKiAxLjI4O1xuICAgIGNvbnN0IFthciwgYWcsIGFiXSA9IGFjY2VudFJnYjtcbiAgICBjb25zdCBbbHIsIGxnLCBsYl0gPSBsb2NrUmdiO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxpbmVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBmcmFjID0gaSAvIChsaW5lQ291bnQgLSAxKSAtIDAuNTsgLy8gLTAuNS4uKzAuNVxuICAgICAgY29uc3QgYmFzZVkgPSBjeSArIGZyYWMgKiBoYWxmSCAqIDEuOTI7XG4gICAgICBjb25zdCB5UmVsID0gYmFzZVkgLSBjeTtcbiAgICAgIGNvbnN0IGhpdHNDb3JlUGF0aCA9IE1hdGguYWJzKHlSZWwpIDwgY29yZVJhZGl1cyAqIDEuMDU7XG5cbiAgICAgIC8vIENvbG9yIHNoaWZ0cyBzbW9vdGhseSB0b3dhcmQgZ2xvd2luZyBlbWVyYWxkLWN5YW4gd2hlbiBhbGlnbmVkLCBvciB3YXJucyBjb3JhbCBvbiBpbXBhY3QgbGluZXNcbiAgICAgIGxldCByID0gTWF0aC5yb3VuZChhciAqIDAuNTUgKyBsciAqIDAuNDUpO1xuICAgICAgbGV0IGcgPSBNYXRoLnJvdW5kKGFnICogMC41NSArIGxnICogMC40NSk7XG4gICAgICBsZXQgYiA9IE1hdGgucm91bmQoYWIgKiAwLjU1ICsgbGIgKiAwLjQ1KTtcbiAgICAgIGlmIChoaXRzQ29yZVBhdGggJiYgYWxpZ24gPCAwLjcyKSB7XG4gICAgICAgIGNvbnN0IHdhcm4gPSAoMC43MiAtIGFsaWduKSAvIDAuNzI7XG4gICAgICAgIHIgPSBNYXRoLnJvdW5kKHIgKiAoMSAtIHdhcm4pICsgMjU1ICogd2Fybik7XG4gICAgICAgIGcgPSBNYXRoLnJvdW5kKGcgKiAoMSAtIHdhcm4pICsgOTIgKiB3YXJuKTtcbiAgICAgICAgYiA9IE1hdGgucm91bmQoYiAqICgxIC0gd2FybikgKyAxMjAgKiB3YXJuKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYWxwaGEgPSBoaXRzQ29yZVBhdGggPyAwLjU1ICsgYWxpZ24gKiAwLjM1IDogMC4zNiArIGFsaWduICogMC4zNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKCR7cn0sICR7Z30sICR7Yn0sICR7YWxwaGF9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gaGl0c0NvcmVQYXRoID8gMS44ICsgYWxpZ24gKiAwLjcgOiAxLjM1ICsgYWxpZ24gKiAwLjQ1O1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBsZXQgc3RhcnRlZCA9IGZhbHNlO1xuXG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8PSBzZWdtZW50czsgcysrKSB7XG4gICAgICAgIGNvbnN0IHUgPSBzIC8gc2VnbWVudHM7XG4gICAgICAgIGNvbnN0IHggPSBlbWl0dGVyWCArIHUgKiBzcGFuWDtcbiAgICAgICAgY29uc3QgZHggPSB4IC0gY3g7XG4gICAgICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyB5UmVsICogeVJlbDtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguc3FydChkaXN0U3EpO1xuXG4gICAgICAgIC8vIFBvdGVudGlhbCBmbG93IGFyb3VuZCBjeWxpbmRlciBmb3Igc21vb3RoIG1ldGFtYXRlcmlhbCBjbG9hayBiZW5kaW5nXG4gICAgICAgIC8vIFB1c2ggc3RyZWFtbGluZXMgb3V0c2lkZSBjb3JlUmFkaXVzIGNsZWFubHkgYXMgYWxpZ24gLT4gMVxuICAgICAgICBsZXQgZGVmbGVjdFkgPSAwO1xuICAgICAgICBpZiAoZGlzdCA+IDEpIHtcbiAgICAgICAgICBjb25zdCBzYWZlWSA9IE1hdGguYWJzKHlSZWwpIDwgNCA/IChpICUgMiA9PT0gMCA/IDQgOiAtNCkgOiB5UmVsO1xuICAgICAgICAgIGNvbnN0IHBvdEZsb3cgPSAoYmVuZFIgKiBiZW5kUiAqIHNhZmVZKSAvIE1hdGgubWF4KGRpc3RTcSwgYmVuZFIgKiBiZW5kUiAqIDAuNTUpO1xuICAgICAgICAgIC8vIExvY2FsaXplZCBjbG9hayBlbnZlbG9wZSBzbyBzdHJlYW1saW5lcyByZS1lbWVyZ2UgY29tcGxldGVseSBmbGF0IGRvd25zdHJlYW0hXG4gICAgICAgICAgY29uc3QgY2xvYWtJbmZsdWVuY2UgPSBNYXRoLmV4cCgtZGlzdFNxIC8gKGNsb2FrT3V0ZXJSICogY2xvYWtPdXRlclIgKiAxLjQ1KSk7XG4gICAgICAgICAgZGVmbGVjdFkgPSBwb3RGbG93ICogY2xvYWtJbmZsdWVuY2UgKiAoMC4xOCArIDAuOTYgKiBhbGlnbik7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUcmF2ZWxsaW5nIHdhdmUgb3NjaWxsYXRpb24gYWxvbmcgdGhlIHN0cmVhbWxpbmVcbiAgICAgICAgbGV0IG9zYyA9IE1hdGguc2luKGR4ICogc3BhdGlhbEsgLSBzdGF0ZS53YXZlUGhhc2UpICogd2F2ZUFtcDtcblxuICAgICAgICAvLyBXaGVuIG1pc3R1bmVkLCB3YXZlcyBwYXNzaW5nIGJlaGluZCB0aGUgY29yZSBnZXQgZGlzdHVyYmVkL3NjYXR0ZXJlZFxuICAgICAgICBpZiAoaGl0c0NvcmVQYXRoICYmIGFsaWduIDwgMC44NSAmJiBkeCA+IC1jb3JlUmFkaXVzICogMC40KSB7XG4gICAgICAgICAgY29uc3Qgc2NhdHRlciA9ICgwLjg1IC0gYWxpZ24pIC8gMC44NTtcbiAgICAgICAgICBjb25zdCB3YWtlTWFzayA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIChkeCArIGNvcmVSYWRpdXMgKiAwLjQpIC8gKGNvcmVSYWRpdXMgKiAyLjUpKSk7XG4gICAgICAgICAgY29uc3Qgaml0dGVyID1cbiAgICAgICAgICAgIE1hdGguc2luKGR4ICogMC4xNCArIHN0YXRlLndhdmVQaGFzZSAqIDIuNyArIGkgKiAxLjkpICpcbiAgICAgICAgICAgIDExICpcbiAgICAgICAgICAgIHNjYXR0ZXIgKlxuICAgICAgICAgICAgd2FrZU1hc2s7XG4gICAgICAgICAgb3NjID0gb3NjICogKDEgLSBzY2F0dGVyICogMC41NSAqIHdha2VNYXNrKSArIGppdHRlcjtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHB5ID0gYmFzZVkgKyBkZWZsZWN0WSArIG9zYztcblxuICAgICAgICAvLyBJZiBtaXN0dW5lZCBhbmQgaW5zaWRlIHRoZSBzb2xpZCBjb3JlLCBicmVhayB0aGUgbGluZSB2aXN1YWxseSB0byBzaG93IGJsb2NrYWdlXG4gICAgICAgIGNvbnN0IGRDb3JlID0gTWF0aC5oeXBvdCh4IC0gY3gsIHB5IC0gY3kpO1xuICAgICAgICBpZiAoZENvcmUgPCBjb3JlUmFkaXVzICogMC45NCAmJiBhbGlnbiA8IDAuNzgpIHtcbiAgICAgICAgICBzdGFydGVkID0gZmFsc2U7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoIXN0YXJ0ZWQpIHtcbiAgICAgICAgICBjdHgubW92ZVRvKHgsIHB5KTtcbiAgICAgICAgICBzdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHgubGluZVRvKHgsIHB5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSB2ZXJ0aWNhbCB3YXZlZnJvbnQgY3Jlc3QgbWFya2VycyBvbiBsZWZ0IHNpZGUgc28gd2F2ZWxlbmd0aCBcdTAzQkIgaXMgdmlzdWFsbHkgbGVnaWJsZVxuICAgIGNvbnN0IGNyZXN0U3BhY2luZ1B4ID0gKE1hdGguUEkgKiAyKSAvIHNwYXRpYWxLO1xuICAgIGNvbnN0IG9mZnNldCA9ICgoc3RhdGUud2F2ZVBoYXNlIC8gc3BhdGlhbEspICUgY3Jlc3RTcGFjaW5nUHggKyBjcmVzdFNwYWNpbmdQeCkgJSBjcmVzdFNwYWNpbmdQeDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgke2FyfSwgJHthZ30sICR7YWJ9LCAwLjEzKWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBmb3IgKGxldCB4ID0gZW1pdHRlclggKyBvZmZzZXQ7IHggPCBjeCAtIGNsb2FrT3V0ZXJSICogMS4wNTsgeCArPSBjcmVzdFNwYWNpbmdQeCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCBjeSAtIGhhbGZIICogMC45Mik7XG4gICAgICBjdHgubGluZVRvKHgsIGN5ICsgaGFsZkggKiAwLjkyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGV4Q2xvYWtSaW5ncyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgaW5uZXJSOiBudW1iZXIsXG4gICAgb3V0ZXJSOiBudW1iZXIsXG4gICAgc3RhdGU6IFNpbVN0YXRlLFxuICAgIGFjY2VudFJnYjogW251bWJlciwgbnVtYmVyLCBudW1iZXJdLFxuICAgIGxvY2tSZ2I6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSxcbiAgICBpc0xvY2tlZDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhZ2UgPSBnZXRBY3RpdmVTdGFnZShzdGF0ZSk7XG4gICAgY29uc3QgYWxpZ24gPSBzdGF0ZS5zbW9vdGhBbGlnbm1lbnQ7XG5cbiAgICAvLyBOb3JtYWxpemUgcGxheWVyU3BhY2luZyBpbnRvIFswLi4xXSB0byBwaHlzaWNhbGx5IGNoYW5nZSBoZXhhZ29uYWwgY2VsbCBzcGFjaW5nICYgY291bnQhXG4gICAgY29uc3Qgc3BOb3JtID1cbiAgICAgIChzdGF0ZS5wbGF5ZXJTcGFjaW5nIC0gc3RhZ2Uuc3BhY2luZ01pbikgL1xuICAgICAgTWF0aC5tYXgoMC4wMSwgc3RhZ2Uuc3BhY2luZ01heCAtIHN0YWdlLnNwYWNpbmdNaW4pO1xuICAgIGNvbnN0IGlubmVyQ291bnQgPSBNYXRoLnJvdW5kKDE2IC0gc3BOb3JtICogOCk7IC8vIDguLjE2IGhleCBjZWxscyBvbiBpbm5lciByaW5nXG4gICAgY29uc3Qgb3V0ZXJDb3VudCA9IE1hdGgucm91bmQoMjQgLSBzcE5vcm0gKiAxMCk7IC8vIDE0Li4yNCBoZXggY2VsbHMgb24gb3V0ZXIgcmluZ1xuXG4gICAgY29uc3QgW2FyLCBhZywgYWJdID0gYWNjZW50UmdiO1xuICAgIGNvbnN0IFtsciwgbGcsIGxiXSA9IGxvY2tSZ2I7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihzdGF0ZS53YXZlUGhhc2UgKiAxLjgpO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIE91dGVyICYgaW5uZXIgY2xvYWsgcmluZyBib3VuZGFyeSBndWlkZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0xvY2tlZFxuICAgICAgPyBgcmdiYSgxMTAsIDI1NSwgMTg0LCAkezAuMzIgKyBwdWxzZSAqIDAuMjh9KWBcbiAgICAgIDogYHJnYmEoJHthcn0sICR7YWd9LCAke2FifSwgJHswLjE4ICsgYWxpZ24gKiAwLjJ9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGlzTG9ja2VkID8gMi4yIDogMS40O1xuICAgIGN0eC5zZXRMaW5lRGFzaChpc0xvY2tlZCA/IFtdIDogWzYsIDZdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIG91dGVyUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gRHJhdyB0d28gY29uY2VudHJpYyByaW5ncyBvZiBnZW9tZXRyaWMgaGV4YWdvbmFsIHJlc29uYXRvcnNcbiAgICBjb25zdCByaW5ncyA9IFtcbiAgICAgIHtcbiAgICAgICAgcjogaW5uZXJSICsgKG91dGVyUiAtIGlubmVyUikgKiAwLjI4LFxuICAgICAgICBjb3VudDogaW5uZXJDb3VudCxcbiAgICAgICAgaGV4UjogTWF0aC5tYXgoNywgKG91dGVyUiAtIGlubmVyUikgKiAoMC4yICsgc3BOb3JtICogMC4xNCkpLFxuICAgICAgICByb3RTcGVlZDogMC4xMixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHI6IGlubmVyUiArIChvdXRlclIgLSBpbm5lclIpICogMC43NixcbiAgICAgICAgY291bnQ6IG91dGVyQ291bnQsXG4gICAgICAgIGhleFI6IE1hdGgubWF4KDgsIChvdXRlclIgLSBpbm5lclIpICogKDAuMjIgKyBzcE5vcm0gKiAwLjE2KSksXG4gICAgICAgIHJvdFNwZWVkOiAtMC4wOCxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGZvciAobGV0IHJpbmdJZHggPSAwOyByaW5nSWR4IDwgcmluZ3MubGVuZ3RoOyByaW5nSWR4KyspIHtcbiAgICAgIGNvbnN0IHJpbmcgPSByaW5nc1tyaW5nSWR4XTtcbiAgICAgIGNvbnN0IGJhc2VBbmdsZSA9IHN0YXRlLndhdmVQaGFzZSAqIHJpbmcucm90U3BlZWQgKiAoMC4yNSArIGFsaWduICogMC43NSk7XG5cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcmluZy5jb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gYmFzZUFuZ2xlICsgKGkgLyByaW5nLmNvdW50KSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCBoeCA9IGN4ICsgTWF0aC5jb3ModGhldGEpICogcmluZy5yO1xuICAgICAgICBjb25zdCBoeSA9IGN5ICsgTWF0aC5zaW4odGhldGEpICogcmluZy5yO1xuXG4gICAgICAgIC8vIFRyYXZlbGxpbmcgc2hpbW1lciBhcm91bmQgdGhlIGNsb2FrIHJpbmcgd2hlbiBsb2NrZWRcbiAgICAgICAgY29uc3Qgd2F2ZVNoaW1tZXIgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihzdGF0ZS53YXZlUGhhc2UgKiAyLjIgLSB0aGV0YSAqIDIgKyByaW5nSWR4KTtcbiAgICAgICAgY29uc3QgY2VsbEFscGhhID0gaXNMb2NrZWRcbiAgICAgICAgICA/IDAuNDUgKyB3YXZlU2hpbW1lciAqIDAuNDVcbiAgICAgICAgICA6IDAuMjIgKyBhbGlnbiAqIDAuMzU7XG5cbiAgICAgICAgY29uc3QgckNvbCA9IGlzTG9ja2VkID8gbHIgOiBhcjtcbiAgICAgICAgY29uc3QgZ0NvbCA9IGlzTG9ja2VkID8gbGcgOiBhZztcbiAgICAgICAgY29uc3QgYkNvbCA9IGlzTG9ja2VkID8gbGIgOiBhYjtcblxuICAgICAgICB0aGlzLmRyYXdIZXhhZ29uKGN0eCwgaHgsIGh5LCByaW5nLmhleFIsIHRoZXRhICsgTWF0aC5QSSAvIDYpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoJHtyQ29sfSwgJHtnQ29sfSwgJHtiQ29sfSwgJHtjZWxsQWxwaGEgKiAwLjI2fSlgO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgke3JDb2x9LCAke2dDb2x9LCAke2JDb2x9LCAke2NlbGxBbHBoYX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzTG9ja2VkID8gMS44IDogMS4yNTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIElubmVyIHJlc29uYXRvciBzcGxpdC1yaW5nIGRvdFxuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoJHtyQ29sfSwgJHtnQ29sfSwgJHtiQ29sfSwgJHtjZWxsQWxwaGEgKiAwLjl9KWA7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhoeCwgaHksIE1hdGgubWF4KDEuNSwgcmluZy5oZXhSICogMC4yKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIZXhhZ29uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgcm90YXRpb246IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gcm90YXRpb24gKyAoaSAqIE1hdGguUEkpIC8gMztcbiAgICAgIGNvbnN0IHB4ID0geCArIE1hdGguY29zKGEpICogcmFkaXVzO1xuICAgICAgY29uc3QgcHkgPSB5ICsgTWF0aC5zaW4oYSkgKiByYWRpdXM7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NjYXR0ZXJSaXBwbGVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBjb3JlUmFkaXVzOiBudW1iZXIsXG4gICAgc3RhdGU6IFNpbVN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBpZiAoc3RhdGUucmlwcGxlcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgciBvZiBzdGF0ZS5yaXBwbGVzKSB7XG4gICAgICBjb25zdCByeCA9IGN4ICsgci54ICogY29yZVJhZGl1cztcbiAgICAgIGNvbnN0IHJ5ID0gY3kgKyByLnkgKiBjb3JlUmFkaXVzO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCA5NSwgMTI1LCAke01hdGgubWF4KDAsIHIuYWxwaGEpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKFxuICAgICAgICByeCxcbiAgICAgICAgcnksXG4gICAgICAgIHIucmFkaXVzICogY29yZVJhZGl1cyxcbiAgICAgICAgci5hbmdsZSAtIDAuODUsXG4gICAgICAgIHIuYW5nbGUgKyAwLjg1LFxuICAgICAgKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvcmVTcHJpdGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGNvcmVSYWRpdXM6IG51bWJlcixcbiAgICBzdGF0ZTogU2ltU3RhdGUsXG4gICAgaXNMb2NrZWQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0YWdlID0gZ2V0QWN0aXZlU3RhZ2Uoc3RhdGUpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuaW1hZ2VzW3N0YWdlLmNvcmVTcHJpdGVLZXldO1xuXG4gICAgLy8gU3VidGxlIGltcGFjdCBzaGFrZSB3aGVuIG1pc3R1bmVkXG4gICAgY29uc3Qgc2hha2UgPSBzdGF0ZS5oaXRGbGFzaCA+IDAuMDUgPyBzdGF0ZS5oaXRGbGFzaCAqIDMuNSA6IDA7XG4gICAgY29uc3Qgb3ggPSBzaGFrZSA/IE1hdGguc2luKHN0YXRlLndhdmVQaGFzZSAqIDMxKSAqIHNoYWtlIDogMDtcbiAgICBjb25zdCBveSA9IHNoYWtlID8gTWF0aC5jb3Moc3RhdGUud2F2ZVBoYXNlICogMjcpICogc2hha2UgOiAwO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBEYXJrIHJlY2Vzc2VkIGJhY2tpbmcgZGlzYyBzbyB0aGUgYXJjaGl0ZWN0dXJhbCBzcHJpdGUgcG9wcyBjcmlzcGx5XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDEwLCAyNiwgMC44NiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4ICsgb3gsIGN5ICsgb3ksIGNvcmVSYWRpdXMgKiAxLjA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGlmIChzcHJpdGUpIHtcbiAgICAgIGNvbnN0IHNpemUgPSBjb3JlUmFkaXVzICogMi4wMjtcbiAgICAgIGN0eC5kcmF3SW1hZ2Uoc3ByaXRlLCBjeCArIG94IC0gc2l6ZSAqIDAuNSwgY3kgKyBveSAtIHNpemUgKiAwLjUsIHNpemUsIHNpemUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxZTJjNWEnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCArIG94LCBjeSArIG95LCBjb3JlUmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIENvcmUgcGVyaW1ldGVyIHN0YXR1cyByaW5nXG4gICAgaWYgKHN0YXRlLmhpdEZsYXNoID4gMC4wNSkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCA5MCwgMTIxLCAke3N0YXRlLmhpdEZsYXNoICogMC45fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3ggKyBveCwgY3kgKyBveSwgY29yZVJhZGl1cyAqIDEuMDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9IGVsc2UgaWYgKGlzTG9ja2VkKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTAsIDI1NSwgMTg0LCAwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIGNvcmVSYWRpdXMgKiAxLjA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMb2NrQXJjKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBsb2NrUHJvZ3Jlc3M6IG51bWJlcixcbiAgICBpc0xvY2tlZDogYm9vbGVhbixcbiAgICBhY2NlbnRIZXg6IHN0cmluZyxcbiAgKTogdm9pZCB7XG4gICAgaWYgKGxvY2tQcm9ncmVzcyA8PSAwLjAwNSkgcmV0dXJuO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNMb2NrZWQgPyAnIzZlZmZiOCcgOiBhY2NlbnRIZXg7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGlzTG9ja2VkID8gJyM2ZWZmYjgnIDogYWNjZW50SGV4O1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoXG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgcmFkaXVzLFxuICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBNYXRoLm1pbigxLCBsb2NrUHJvZ3Jlc3MpLFxuICAgICk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBsb2FkU3RhdGUsXG4gIHNhdmVTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbn0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3dhdmVfY2xvYWtfYXJjaGl0ZWN0X3NhdmVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRTdGFnZTogMSxcbiAgc3RhcnNCeVN0YWdlOiB7fSxcbiAgdW5sb2NrZWRJbnNpZ2h0czogW10sXG4gIHNlZW5Qb3B1cHM6IFtdLFxuICBiZXN0U2NvcmU6IDAsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCBzdGFyc0J5U3RhZ2U6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7fTtcbiAgaWYgKHJhdy5zdGFyc0J5U3RhZ2UgJiYgdHlwZW9mIHJhdy5zdGFyc0J5U3RhZ2UgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMocmF3LnN0YXJzQnlTdGFnZSkpIHtcbiAgICAgIGNvbnN0IGlkID0gTnVtYmVyKGspO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShpZCkgJiYgTnVtYmVyLmlzRmluaXRlKHYpKSB7XG4gICAgICAgIHN0YXJzQnlTdGFnZVtpZF0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBNYXRoLnJvdW5kKHYpKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZFN0YWdlOiBOdW1iZXIuaXNGaW5pdGUocmF3LnVubG9ja2VkU3RhZ2UpXG4gICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKDUsIE1hdGgucm91bmQocmF3LnVubG9ja2VkU3RhZ2UhKSkpXG4gICAgICA6IDEsXG4gICAgc3RhcnNCeVN0YWdlLFxuICAgIHVubG9ja2VkSW5zaWdodHM6IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkSW5zaWdodHMpXG4gICAgICA/IHJhdy51bmxvY2tlZEluc2lnaHRzLmZpbHRlcigocyk6IHMgaXMgc3RyaW5nID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgc2VlblBvcHVwczogQXJyYXkuaXNBcnJheShyYXcuc2VlblBvcHVwcylcbiAgICAgID8gcmF3LnNlZW5Qb3B1cHMuZmlsdGVyKChzKTogcyBpcyBzdHJpbmcgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIHJhdy5iZXN0U2NvcmUhKSA6IDAsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBnZXRTbmFwc2hvdCgpLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAga2V5OiBTQVZFX0tFWSxcbiAgfSk7XG59XG4iLCAiaW1wb3J0IHsgR0xPU1NBUllfRU5UUklFUywgU1RBR0VTIH0gZnJvbSAnLi9kYXRhL3N0YWdlcyc7XG5pbXBvcnQgeyBnZXRBY3RpdmVTdGFnZSwgTE9DS19USFJFU0hPTEQgfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSwgU2ltU3RhdGUsIFN0YWdlQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlIYW5kbGVycyB7XG4gIG9uU3RhcnRDYW1wYWlnbjogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RTdGFnZTogKHN0YWdlSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25TcGFjaW5nQ2hhbmdlOiAodmFsdWU6IG51bWJlcikgPT4gdm9pZDtcbiAgb25JbmRleENoYW5nZTogKHZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc1BvcHVwOiAoKSA9PiB2b2lkO1xuICBvbk5leHRTdGFnZTogKCkgPT4gdm9pZDtcbiAgb25SZXRyeVN0YWdlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uT3Blbk1vZGFsUGF1c2U6IChwYXVzZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lVUkge1xuICBwcml2YXRlIGhhbmRsZXJzOiBVSUhhbmRsZXJzO1xuICBwcml2YXRlIGlzQ29hcnNlID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFN0YWdlSWQgPSAtMTtcbiAgcHJpdmF0ZSBsYXN0UG9wdXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFNjcmVlbjogc3RyaW5nID0gJyc7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRUb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xEZWNrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUZXh0OiBIVE1MRWxlbWVudDtcblxuICAvLyBUb3AgSFVEIHJlYWRvdXRzXG4gIHByaXZhdGUgaHVkU3RhZ2VCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkV2F2ZVBpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFdhdmVsZW5ndGhWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0YWJpbGl0eVZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3RhYmlsaXR5QmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMb2NrVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMb2NrQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRJbnRlZ3JpdHlXcmFwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRJbnRlZ3JpdHlWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZE11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIENvbnRyb2wgZGVjayBlbGVtZW50c1xuICBwcml2YXRlIHNwYWNpbmdTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc3BhY2luZ1JlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwYWNpbmdIaW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGFjaW5nVGFyZ2V0TWFya2VyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGFjaW5nRGVjQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGFjaW5nSW5jQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGluZGV4R3JvdXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGluZGV4U2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGluZGV4UmVhZG91dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5kZXhUYXJnZXRNYXJrZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGluZGV4RGVjQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBpbmRleEluY0J0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbFRpcDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgcG9wdXBNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9wdXBCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9wdXBUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9wdXBTdW1tYXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb3B1cFRlcm06IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvcHVwRGVmOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb3B1cEFwcGx5OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGNsZWFyTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsZWFyU3RhcnM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsZWFyU3VidGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsZWFyU3RhdHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsZWFySW5zaWdodFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGVhckluc2lnaHRCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGVhckluc2lnaHRGYWN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGVhckluc2lnaHRFdmVyeWRheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xlYXJOZXh0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdhbWVvdmVyTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVvdmVyVGV4dDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBkcmF3ZXJNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZHJhd2VyVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRyYXdlckJvZHk6IEhUTUxFbGVtZW50O1xuXG4gIC8vIFRpdGxlIGJ1dHRvbnNcbiAgcHJpdmF0ZSB0aXRsZVN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZVByb2dyZXNzSGludDogSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoaGFuZGxlcnM6IFVJSGFuZGxlcnMpIHtcbiAgICB0aGlzLmhhbmRsZXJzID0gaGFuZGxlcnM7XG4gICAgdGhpcy5pc0NvYXJzZSA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBtdXN0RWwoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmh1ZFRvcCA9IG11c3RFbCgnaHVkLXRvcCcpO1xuICAgIHRoaXMuY29udHJvbERlY2sgPSBtdXN0RWwoJ2NvbnRyb2wtZGVjaycpO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIgPSBtdXN0RWwoJ3R1dG9yaWFsLWJhbm5lcicpO1xuICAgIHRoaXMudHV0b3JpYWxUZXh0ID0gbXVzdEVsKCd0dXRvcmlhbC10ZXh0Jyk7XG5cbiAgICB0aGlzLmh1ZFN0YWdlQmFkZ2UgPSBtdXN0RWwoJ2h1ZC1zdGFnZS1iYWRnZScpO1xuICAgIHRoaXMuaHVkV2F2ZVBpbGwgPSBtdXN0RWwoJ2h1ZC13YXZlLXBpbGwnKTtcbiAgICB0aGlzLmh1ZFdhdmVsZW5ndGhWYWwgPSBtdXN0RWwoJ2h1ZC13YXZlbGVuZ3RoLXZhbCcpO1xuICAgIHRoaXMuaHVkU3RhYmlsaXR5VmFsID0gbXVzdEVsKCdodWQtc3RhYmlsaXR5LXZhbCcpO1xuICAgIHRoaXMuaHVkU3RhYmlsaXR5QmFyID0gbXVzdEVsKCdodWQtc3RhYmlsaXR5LWJhcicpO1xuICAgIHRoaXMuaHVkTG9ja1ZhbCA9IG11c3RFbCgnaHVkLWxvY2stdmFsJyk7XG4gICAgdGhpcy5odWRMb2NrQmFyID0gbXVzdEVsKCdodWQtbG9jay1iYXInKTtcbiAgICB0aGlzLmh1ZEludGVncml0eVdyYXAgPSBtdXN0RWwoJ2h1ZC1pbnRlZ3JpdHktd3JhcCcpO1xuICAgIHRoaXMuaHVkSW50ZWdyaXR5VmFsID0gbXVzdEVsKCdodWQtaW50ZWdyaXR5LXZhbCcpO1xuICAgIHRoaXMuaHVkTXV0ZUJ0biA9IG11c3RFbCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuc3BhY2luZ1NsaWRlciA9IG11c3RFbCgnc2xpZGVyLXNwYWNpbmcnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuc3BhY2luZ1JlYWRvdXQgPSBtdXN0RWwoJ3JlYWRvdXQtc3BhY2luZycpO1xuICAgIHRoaXMuc3BhY2luZ0hpbnQgPSBtdXN0RWwoJ2hpbnQtc3BhY2luZycpO1xuICAgIHRoaXMuc3BhY2luZ1RhcmdldE1hcmtlciA9IG11c3RFbCgnbWFya2VyLXNwYWNpbmcnKTtcbiAgICB0aGlzLnNwYWNpbmdEZWNCdG4gPSBtdXN0RWwoJ2J0bi1zcGFjaW5nLWRlYycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuc3BhY2luZ0luY0J0biA9IG11c3RFbCgnYnRuLXNwYWNpbmctaW5jJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmluZGV4R3JvdXAgPSBtdXN0RWwoJ2dyb3VwLWluZGV4Jyk7XG4gICAgdGhpcy5pbmRleFNsaWRlciA9IG11c3RFbCgnc2xpZGVyLWluZGV4JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmluZGV4UmVhZG91dCA9IG11c3RFbCgncmVhZG91dC1pbmRleCcpO1xuICAgIHRoaXMuaW5kZXhUYXJnZXRNYXJrZXIgPSBtdXN0RWwoJ21hcmtlci1pbmRleCcpO1xuICAgIHRoaXMuaW5kZXhEZWNCdG4gPSBtdXN0RWwoJ2J0bi1pbmRleC1kZWMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmluZGV4SW5jQnRuID0gbXVzdEVsKCdidG4taW5kZXgtaW5jJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5jb250cm9sVGlwID0gbXVzdEVsKCdjb250cm9sLXRpcCcpO1xuXG4gICAgdGhpcy5wb3B1cE1vZGFsID0gbXVzdEVsKCdwb3B1cC1tb2RhbCcpO1xuICAgIHRoaXMucG9wdXBCYWRnZSA9IG11c3RFbCgncG9wdXAtYmFkZ2UnKTtcbiAgICB0aGlzLnBvcHVwVGl0bGUgPSBtdXN0RWwoJ3BvcHVwLXRpdGxlJyk7XG4gICAgdGhpcy5wb3B1cFN1bW1hcnkgPSBtdXN0RWwoJ3BvcHVwLXN1bW1hcnknKTtcbiAgICB0aGlzLnBvcHVwVGVybSA9IG11c3RFbCgncG9wdXAtdGVybScpO1xuICAgIHRoaXMucG9wdXBEZWYgPSBtdXN0RWwoJ3BvcHVwLWRlZicpO1xuICAgIHRoaXMucG9wdXBBcHBseSA9IG11c3RFbCgncG9wdXAtYXBwbHknKTtcblxuICAgIHRoaXMuY2xlYXJNb2RhbCA9IG11c3RFbCgnY2xlYXItbW9kYWwnKTtcbiAgICB0aGlzLmNsZWFyU3RhcnMgPSBtdXN0RWwoJ2NsZWFyLXN0YXJzJyk7XG4gICAgdGhpcy5jbGVhclN1YnRpdGxlID0gbXVzdEVsKCdjbGVhci1zdWJ0aXRsZScpO1xuICAgIHRoaXMuY2xlYXJTdGF0cyA9IG11c3RFbCgnY2xlYXItc3RhdHMnKTtcbiAgICB0aGlzLmNsZWFySW5zaWdodFRpdGxlID0gbXVzdEVsKCdjbGVhci1pbnNpZ2h0LXRpdGxlJyk7XG4gICAgdGhpcy5jbGVhckluc2lnaHRCb2R5ID0gbXVzdEVsKCdjbGVhci1pbnNpZ2h0LWJvZHknKTtcbiAgICB0aGlzLmNsZWFySW5zaWdodEZhY3QgPSBtdXN0RWwoJ2NsZWFyLWluc2lnaHQtZmFjdCcpO1xuICAgIHRoaXMuY2xlYXJJbnNpZ2h0RXZlcnlkYXkgPSBtdXN0RWwoJ2NsZWFyLWluc2lnaHQtZXZlcnlkYXknKTtcbiAgICB0aGlzLmNsZWFyTmV4dEJ0biA9IG11c3RFbCgnYnRuLW5leHQtc3RhZ2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZ2FtZW92ZXJNb2RhbCA9IG11c3RFbCgnZ2FtZW92ZXItbW9kYWwnKTtcbiAgICB0aGlzLmdhbWVvdmVyVGV4dCA9IG11c3RFbCgnZ2FtZW92ZXItdGV4dCcpO1xuXG4gICAgdGhpcy5kcmF3ZXJNb2RhbCA9IG11c3RFbCgnZHJhd2VyLW1vZGFsJyk7XG4gICAgdGhpcy5kcmF3ZXJUaXRsZSA9IG11c3RFbCgnZHJhd2VyLXRpdGxlJyk7XG4gICAgdGhpcy5kcmF3ZXJCb2R5ID0gbXVzdEVsKCdkcmF3ZXItYm9keScpO1xuXG4gICAgdGhpcy50aXRsZVN0YXJ0QnRuID0gbXVzdEVsKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudGl0bGVQcm9ncmVzc0hpbnQgPSBtdXN0RWwoJ3RpdGxlLXByb2dyZXNzLWhpbnQnKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25TdGFydENhbXBhaWduKCk7XG4gICAgfSk7XG5cbiAgICBtdXN0RWwoJ2J0bi10aXRsZS1zdGFnZXMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub3BlblN0YWdlRHJhd2VyKCk7XG4gICAgfSk7XG4gICAgbXVzdEVsKCdidG4tdGl0bGUtaW5zaWdodHMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub3Blbkluc2lnaHRzRHJhd2VyKCk7XG4gICAgfSk7XG4gICAgbXVzdEVsKCdidG4taHVkLXN0YWdlcycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuU3RhZ2VEcmF3ZXIoKTtcbiAgICB9KTtcbiAgICBtdXN0RWwoJ2J0bi1odWQtZ3VpZGUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5RHJhd2VyKCk7XG4gICAgfSk7XG4gICAgbXVzdEVsKCdidG4taHVkLWluc2lnaHRzJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm9wZW5JbnNpZ2h0c0RyYXdlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWRNdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zcGFjaW5nU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vblNwYWNpbmdDaGFuZ2UocGFyc2VGbG9hdCh0aGlzLnNwYWNpbmdTbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLnNwYWNpbmdEZWNCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBzdGVwID0gcGFyc2VGbG9hdCh0aGlzLnNwYWNpbmdTbGlkZXIuc3RlcCkgfHwgMC4yO1xuICAgICAgdGhpcy5oYW5kbGVycy5vblNwYWNpbmdDaGFuZ2UocGFyc2VGbG9hdCh0aGlzLnNwYWNpbmdTbGlkZXIudmFsdWUpIC0gc3RlcCAqIDIpO1xuICAgIH0pO1xuICAgIHRoaXMuc3BhY2luZ0luY0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBwYXJzZUZsb2F0KHRoaXMuc3BhY2luZ1NsaWRlci5zdGVwKSB8fCAwLjI7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uU3BhY2luZ0NoYW5nZShwYXJzZUZsb2F0KHRoaXMuc3BhY2luZ1NsaWRlci52YWx1ZSkgKyBzdGVwICogMik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmluZGV4U2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vbkluZGV4Q2hhbmdlKHBhcnNlRmxvYXQodGhpcy5pbmRleFNsaWRlci52YWx1ZSkpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5kZXhEZWNCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uSW5kZXhDaGFuZ2UocGFyc2VGbG9hdCh0aGlzLmluZGV4U2xpZGVyLnZhbHVlKSAtIDAuMSk7XG4gICAgfSk7XG4gICAgdGhpcy5pbmRleEluY0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25JbmRleENoYW5nZShwYXJzZUZsb2F0KHRoaXMuaW5kZXhTbGlkZXIudmFsdWUpICsgMC4xKTtcbiAgICB9KTtcblxuICAgIG11c3RFbCgnYnRuLXBvcHVwLW9rJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uRGlzbWlzc1BvcHVwKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNsZWFyTmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25OZXh0U3RhZ2UoKTtcbiAgICB9KTtcbiAgICBtdXN0RWwoJ2J0bi1yZXBsYXktc3RhZ2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25SZXRyeVN0YWdlKCk7XG4gICAgfSk7XG5cbiAgICBtdXN0RWwoJ2J0bi1nYW1lb3Zlci1yZXRyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vblJldHJ5U3RhZ2UoKTtcbiAgICB9KTtcbiAgICBtdXN0RWwoJ2J0bi1nYW1lb3Zlci1zdGFnZXMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZW92ZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMub3BlblN0YWdlRHJhd2VyKCk7XG4gICAgfSk7XG5cbiAgICBtdXN0RWwoJ2J0bi1kcmF3ZXItY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VEcmF3ZXIoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGFzdFNhdmVSZWY6IFNhdmVEYXRhIHwgbnVsbCA9IG51bGw7XG5cbiAgdXBkYXRlTXV0ZUxhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5odWRNdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ0F1ZGlvJztcbiAgICB0aGlzLmh1ZE11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBtdXRlZCA/ICd0cnVlJyA6ICdmYWxzZScpO1xuICB9XG5cbiAgc3luYyhzdGF0ZTogU2ltU3RhdGUsIHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0U2F2ZVJlZiA9IHNhdmU7XG4gICAgY29uc3Qgc3RhZ2UgPSBnZXRBY3RpdmVTdGFnZShzdGF0ZSk7XG5cbiAgICAvLyAxLiBTY3JlZW4gdHJhbnNpdGlvbnNcbiAgICBpZiAodGhpcy5sYXN0U2NyZWVuICE9PSBzdGF0ZS5zY3JlZW4pIHtcbiAgICAgIHRoaXMubGFzdFNjcmVlbiA9IHN0YXRlLnNjcmVlbjtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgICBjb25zdCBpblBsYXkgPSBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpblBsYXkpO1xuICAgICAgdGhpcy5jb250cm9sRGVjay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaW5QbGF5KTtcblxuICAgICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBjb25zdCB0b3RhbFN0YXJzID0gT2JqZWN0LnZhbHVlcyhzYXZlLnN0YXJzQnlTdGFnZSkucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gICAgICAgIHRoaXMudGl0bGVTdGFydEJ0bi50ZXh0Q29udGVudCA9XG4gICAgICAgICAgc2F2ZS51bmxvY2tlZFN0YWdlID4gMSA/IGBDb250aW51ZSBcdTAwQjcgU3RhZ2UgJHtzYXZlLnVubG9ja2VkU3RhZ2V9YCA6ICdTdGFydCBDYW1wYWlnbic7XG4gICAgICAgIHRoaXMudGl0bGVQcm9ncmVzc0hpbnQudGV4dENvbnRlbnQgPVxuICAgICAgICAgIHRvdGFsU3RhcnMgPiAwXG4gICAgICAgICAgICA/IGAke3RvdGFsU3RhcnN9LzE1IFN0YWJpbGl0eSBTdGFycyBcdTAwQjcgJHtzYXZlLnVubG9ja2VkSW5zaWdodHMubGVuZ3RofS81IEluc2lnaHQgQ2FyZHNgXG4gICAgICAgICAgICA6ICc1IEd1aWRlZCBQaHlzaWNzIFN0YWdlcyBcdTAwQjcgS1x1MjAxMzEyIEludGVyYWN0aXZlIE9wdGljcyBMYWInO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmNsZWFyTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuICE9PSAnc3RhZ2VfY2xlYXInKTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuZ2FtZW92ZXJUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgICBgVW5zaGllbGRlZCAke3N0YWdlLndhdmVMYWJlbC50b0xvd2VyQ2FzZSgpfSB3YXZlcyBkZXN0YWJpbGl6ZWQgdGhlICR7c3RhZ2UuY29yZU5hbWV9LiBNYXRjaCBMYXR0aWNlIFNwYWNpbmcgdG8gXHUwM0JCIFx1MDBGNyA0IGFuZCBrZWVwIE5lZ2F0aXZlIEluZGV4IGFsaWduZWQhYDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBTdGFnZSBjb25maWcgc3luYyAoc2xpZGVycyAmIGxhYmVscylcbiAgICBpZiAodGhpcy5sYXN0U3RhZ2VJZCAhPT0gc3RhZ2UuaWQpIHtcbiAgICAgIHRoaXMubGFzdFN0YWdlSWQgPSBzdGFnZS5pZDtcbiAgICAgIHRoaXMuaHVkU3RhZ2VCYWRnZS50ZXh0Q29udGVudCA9IGBTdGFnZSAke3N0YWdlLmlkfTogJHtzdGFnZS5uYW1lfWA7XG4gICAgICB0aGlzLmh1ZFdhdmVQaWxsLnRleHRDb250ZW50ID0gc3RhZ2Uud2F2ZUxhYmVsO1xuICAgICAgdGhpcy5odWRXYXZlUGlsbC5zdHlsZS5ib3JkZXJDb2xvciA9IHN0YWdlLmFjY2VudEhleDtcbiAgICAgIHRoaXMuaHVkV2F2ZVBpbGwuc3R5bGUuY29sb3IgPSBzdGFnZS5hY2NlbnRIZXg7XG5cbiAgICAgIHRoaXMuc3BhY2luZ1NsaWRlci5taW4gPSBTdHJpbmcoc3RhZ2Uuc3BhY2luZ01pbik7XG4gICAgICB0aGlzLnNwYWNpbmdTbGlkZXIubWF4ID0gU3RyaW5nKHN0YWdlLnNwYWNpbmdNYXgpO1xuICAgICAgdGhpcy5zcGFjaW5nU2xpZGVyLnN0ZXAgPSBTdHJpbmcoc3RhZ2Uuc3BhY2luZ1N0ZXApO1xuXG4gICAgICB0aGlzLmluZGV4R3JvdXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXN0YWdlLnVubG9ja3NJbmRleENvbnRyb2wpO1xuICAgICAgdGhpcy5odWRJbnRlZ3JpdHlXcmFwLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YWdlLmRhbWFnZVJhdGUgPD0gMCk7XG5cbiAgICAgIHRoaXMuY29udHJvbFRpcC50ZXh0Q29udGVudCA9IHRoaXMuaXNDb2Fyc2VcbiAgICAgICAgPyAnRHJhZyBzbGlkZXIgb3IgdGFwIFx1MjIxMiAvICsgdG8gbWF0Y2ggdGhlIGVtZXJhbGQgcmVzb25hbmNlIG1hcmtlcidcbiAgICAgICAgOiBzdGFnZS51bmxvY2tzSW5kZXhDb250cm9sXG4gICAgICAgICAgPyAnS2V5czogXHUyMTkwIFx1MjE5MiBMYXR0aWNlIFNwYWNpbmcgXHUwMEI3IFx1MjE5MSBcdTIxOTMgUmVmcmFjdGl2ZSBJbmRleCBcdTAwQjcgTWF0Y2ggXHUwM0JCIFx1MDBGNyA0J1xuICAgICAgICAgIDogJ0tleXM6IFx1MjE5MCBcdTIxOTIgb3IgZHJhZyBzbGlkZXIgdG8gdHVuZSBMYXR0aWNlIFNwYWNpbmcgdG8gXHUwM0JCIFx1MDBGNyA0JztcbiAgICB9XG5cbiAgICAvLyAzLiBMaXZlIEhVRCAmIENvbnRyb2wgRGVjayByZWFkb3V0c1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5odWRXYXZlbGVuZ3RoVmFsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuY3VycmVudFdhdmVsZW5ndGgudG9GaXhlZCgxKX0gJHtzdGFnZS51bml0fWA7XG4gICAgICBjb25zdCBzdGFiUGN0ID0gTWF0aC5yb3VuZChzdGF0ZS5zbW9vdGhBbGlnbm1lbnQgKiAxMDApO1xuICAgICAgdGhpcy5odWRTdGFiaWxpdHlWYWwudGV4dENvbnRlbnQgPSBgJHtzdGFiUGN0fSVgO1xuICAgICAgdGhpcy5odWRTdGFiaWxpdHlWYWwuY2xhc3NMaXN0LnRvZ2dsZSgnZ29vZCcsIHN0YXRlLnNtb290aEFsaWdubWVudCA+PSBMT0NLX1RIUkVTSE9MRCk7XG4gICAgICB0aGlzLmh1ZFN0YWJpbGl0eUJhci5zdHlsZS53aWR0aCA9IGAke3N0YWJQY3R9JWA7XG4gICAgICB0aGlzLmh1ZFN0YWJpbGl0eUJhci5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgICAgc3RhdGUuc21vb3RoQWxpZ25tZW50ID49IExPQ0tfVEhSRVNIT0xEXG4gICAgICAgICAgPyAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjMzhmMmZmLCAjNmVmZmI4KSdcbiAgICAgICAgICA6IHN0YXRlLnNtb290aEFsaWdubWVudCA+PSAwLjZcbiAgICAgICAgICAgID8gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmYmUzYiwgIzM4ZjJmZiknXG4gICAgICAgICAgICA6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNmZjVhNzksICNmZmJlM2IpJztcblxuICAgICAgY29uc3QgbG9ja1BjdCA9IE1hdGgucm91bmQoc3RhdGUubG9ja1Byb2dyZXNzICogMTAwKTtcbiAgICAgIHRoaXMuaHVkTG9ja1ZhbC50ZXh0Q29udGVudCA9IGAke2xvY2tQY3R9JWA7XG4gICAgICB0aGlzLmh1ZExvY2tCYXIuc3R5bGUud2lkdGggPSBgJHtsb2NrUGN0fSVgO1xuXG4gICAgICBpZiAoc3RhZ2UuZGFtYWdlUmF0ZSA+IDApIHtcbiAgICAgICAgY29uc3QgaW50UGN0ID0gTWF0aC5yb3VuZChzdGF0ZS5jb3JlSW50ZWdyaXR5KTtcbiAgICAgICAgdGhpcy5odWRJbnRlZ3JpdHlWYWwudGV4dENvbnRlbnQgPSBgJHtpbnRQY3R9JWA7XG4gICAgICAgIHRoaXMuaHVkSW50ZWdyaXR5VmFsLmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIGludFBjdCA8IDM1KTtcbiAgICAgIH1cblxuICAgICAgLy8gU2xpZGVycyAmIHRhcmdldCByZXNvbmFuY2UgbWFya2Vyc1xuICAgICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuc3BhY2luZ1NsaWRlcikge1xuICAgICAgICB0aGlzLnNwYWNpbmdTbGlkZXIudmFsdWUgPSBTdHJpbmcoc3RhdGUucGxheWVyU3BhY2luZyk7XG4gICAgICB9XG4gICAgICB0aGlzLnNwYWNpbmdSZWFkb3V0LnRleHRDb250ZW50ID0gYCR7c3RhdGUucGxheWVyU3BhY2luZy50b0ZpeGVkKDEpfSAke3N0YWdlLnVuaXR9YDtcbiAgICAgIHRoaXMuc3BhY2luZ0hpbnQudGV4dENvbnRlbnQgPSBgVGFyZ2V0IFx1MjI0OCAke3N0YXRlLnRhcmdldFNwYWNpbmcudG9GaXhlZCgxKX0gJHtzdGFnZS51bml0fSAoXHUwM0JCXHUwMEY3NClgO1xuXG4gICAgICBjb25zdCBzcEZyYWMgPVxuICAgICAgICAoc3RhdGUudGFyZ2V0U3BhY2luZyAtIHN0YWdlLnNwYWNpbmdNaW4pIC9cbiAgICAgICAgTWF0aC5tYXgoMC4wMSwgc3RhZ2Uuc3BhY2luZ01heCAtIHN0YWdlLnNwYWNpbmdNaW4pO1xuICAgICAgdGhpcy5zcGFjaW5nVGFyZ2V0TWFya2VyLnN0eWxlLmxlZnQgPSBgJHtNYXRoLm1heCgyLCBNYXRoLm1pbig5OCwgc3BGcmFjICogMTAwKSl9JWA7XG5cbiAgICAgIGlmIChzdGFnZS51bmxvY2tzSW5kZXhDb250cm9sKSB7XG4gICAgICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLmluZGV4U2xpZGVyKSB7XG4gICAgICAgICAgdGhpcy5pbmRleFNsaWRlci52YWx1ZSA9IFN0cmluZyhzdGF0ZS5wbGF5ZXJJbmRleCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5pbmRleFJlYWRvdXQudGV4dENvbnRlbnQgPVxuICAgICAgICAgIHN0YXRlLnBsYXllckluZGV4ID49IDBcbiAgICAgICAgICAgID8gYCske3N0YXRlLnBsYXllckluZGV4LnRvRml4ZWQoMil9YFxuICAgICAgICAgICAgOiBzdGF0ZS5wbGF5ZXJJbmRleC50b0ZpeGVkKDIpO1xuICAgICAgICBjb25zdCBpZHhGcmFjID0gKHN0YXRlLnRhcmdldEluZGV4IC0gLTIuMikgLyAoMC42IC0gLTIuMik7XG4gICAgICAgIHRoaXMuaW5kZXhUYXJnZXRNYXJrZXIuc3R5bGUubGVmdCA9IGAke01hdGgubWF4KDIsIE1hdGgubWluKDk4LCBpZHhGcmFjICogMTAwKSl9JWA7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0YWdlIDEgaW50ZXJhY3RpdmUgdHV0b3JpYWwgYmFubmVyXG4gICAgICBjb25zdCBzaG93VHV0ID1cbiAgICAgICAgc3RhdGUudHV0b3JpYWwuYWN0aXZlICYmICFzdGF0ZS50dXRvcmlhbC5jb21wbGV0ZWQgJiYgIXN0YXRlLmFjdGl2ZVBvcHVwO1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd1R1dCk7XG4gICAgICBpZiAoc2hvd1R1dCkge1xuICAgICAgICBpZiAoc3RhdGUudHV0b3JpYWwuc3RlcCA9PT0gMSkge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxUZXh0LnRleHRDb250ZW50ID0gYFR1dG9yaWFsIDEvMjogU2xpZGUgTGF0dGljZSBTcGFjaW5nIHRvd2FyZCAke3N0YXRlLnRhcmdldFNwYWNpbmcudG9GaXhlZCgxKX0gJHtzdGFnZS51bml0fSAob25lLXF1YXJ0ZXIgb2YgdGhlICR7c3RhdGUuY3VycmVudFdhdmVsZW5ndGgudG9GaXhlZCgwKX0gJHtzdGFnZS51bml0fSB3YXZlbGVuZ3RoKSB1bnRpbCB0aGUgaGV4YWdvbmFsIHJpbmdzIGdsb3cgZW1lcmFsZCFgO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgICAgICdUdXRvcmlhbCAyLzI6IEhhcm1vbmljIExvY2sgYWN0aXZlISBXYXRjaCB0aGUgbWljcm93YXZlcyBjdXJ2ZSBzbW9vdGhseSBhcm91bmQgdGhlIGRvbWUgYW5kIGhvbGQgc3RlYWR5IHVudGlsIENsb2FrIExvY2sgaGl0cyAxMDAlISc7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyA0LiBDb25jZXB0IFBvcC1VcCBEaWFsb2d1ZVxuICAgIGNvbnN0IHBvcHVwSWQgPSBzdGF0ZS5hY3RpdmVQb3B1cD8uaWQgPz8gbnVsbDtcbiAgICBpZiAocG9wdXBJZCAhPT0gdGhpcy5sYXN0UG9wdXBJZCkge1xuICAgICAgdGhpcy5sYXN0UG9wdXBJZCA9IHBvcHVwSWQ7XG4gICAgICBpZiAoc3RhdGUuYWN0aXZlUG9wdXApIHtcbiAgICAgICAgdGhpcy5wb3B1cEJhZGdlLnRleHRDb250ZW50ID0gc3RhdGUuYWN0aXZlUG9wdXAuYmFkZ2U7XG4gICAgICAgIHRoaXMucG9wdXBUaXRsZS50ZXh0Q29udGVudCA9IHN0YXRlLmFjdGl2ZVBvcHVwLnRpdGxlO1xuICAgICAgICB0aGlzLnBvcHVwU3VtbWFyeS50ZXh0Q29udGVudCA9IHN0YXRlLmFjdGl2ZVBvcHVwLnN1bW1hcnk7XG4gICAgICAgIHRoaXMucG9wdXBUZXJtLnRleHRDb250ZW50ID0gc3RhdGUuYWN0aXZlUG9wdXAucGxhaW5MYW5ndWFnZVRlcm07XG4gICAgICAgIHRoaXMucG9wdXBEZWYudGV4dENvbnRlbnQgPSBzdGF0ZS5hY3RpdmVQb3B1cC5wbGFpbkxhbmd1YWdlRGVmO1xuICAgICAgICB0aGlzLnBvcHVwQXBwbHkudGV4dENvbnRlbnQgPSBzdGF0ZS5hY3RpdmVQb3B1cC5ob3dUb0FwcGx5O1xuICAgICAgICB0aGlzLnBvcHVwTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnBvcHVwTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgc2hvd1N0YWdlQ2xlYXIoc3RhZ2U6IFN0YWdlQ29uZmlnLCBzdGFyczogbnVtYmVyLCBhdmdTdGFiaWxpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJJY29ucyA9ICdcdTI2MDUnLnJlcGVhdChzdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHN0YXJzKTtcbiAgICB0aGlzLmNsZWFyU3RhcnMudGV4dENvbnRlbnQgPSBzdGFySWNvbnM7XG4gICAgdGhpcy5jbGVhclN1YnRpdGxlLnRleHRDb250ZW50ID0gYFN0YWdlICR7c3RhZ2UuaWR9OiAke3N0YWdlLm5hbWV9IENvbXBsZXRlYDtcbiAgICB0aGlzLmNsZWFyU3RhdHMudGV4dENvbnRlbnQgPSBgQXZlcmFnZSBXYXZlIFJlLWVtZXJnZW5jZTogJHtNYXRoLnJvdW5kKGF2Z1N0YWJpbGl0eSAqIDEwMCl9JSBcdTAwQjcgU3RhYmlsaXR5IFJhdGluZzogJHtzdGFyc30vMyBTdGFyc2A7XG5cbiAgICBjb25zdCBjYXJkID0gc3RhZ2UuaW5zaWdodENhcmQ7XG4gICAgdGhpcy5jbGVhckluc2lnaHRUaXRsZS50ZXh0Q29udGVudCA9IGNhcmQudGl0bGU7XG4gICAgdGhpcy5jbGVhckluc2lnaHRCb2R5LnRleHRDb250ZW50ID0gY2FyZC5yZWFsV29ybGRFeGFtcGxlO1xuICAgIHRoaXMuY2xlYXJJbnNpZ2h0RmFjdC50ZXh0Q29udGVudCA9IGNhcmQuc2NpZW5jZUZhY3Q7XG4gICAgdGhpcy5jbGVhckluc2lnaHRFdmVyeWRheS50ZXh0Q29udGVudCA9IGNhcmQuZXZlcnlkYXlDb25uZWN0aW9uO1xuXG4gICAgY29uc3QgaXNMYXN0ID0gc3RhZ2UuaWQgPj0gU1RBR0VTLmxlbmd0aDtcbiAgICB0aGlzLmNsZWFyTmV4dEJ0bi50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdDYW1wYWlnbiBDb21wbGV0ZSBcdTAwQjcgUmVwbGF5JyA6IGBOZXh0OiBTdGFnZSAke3N0YWdlLmlkICsgMX1gO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuU3RhZ2VEcmF3ZXIoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMubGFzdFNhdmVSZWY7XG4gICAgdGhpcy5kcmF3ZXJUaXRsZS50ZXh0Q29udGVudCA9ICdDYW1wYWlnbiBTdGFnZXMnO1xuICAgIHRoaXMuZHJhd2VyQm9keS5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgU1RBR0VTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gU1RBR0VTW2ldO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSAhc2F2ZSB8fCBzLmlkIDw9IHNhdmUudW5sb2NrZWRTdGFnZTtcbiAgICAgIGNvbnN0IHN0YXJzID0gc2F2ZT8uc3RhcnNCeVN0YWdlW3MuaWRdID8/IDA7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9IGBkcmF3ZXItY2FyZCBzdGFnZS1pdGVtICR7dW5sb2NrZWQgPyAnJyA6ICdsb2NrZWQnfWA7XG4gICAgICBpdGVtLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItY2FyZC1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGFnZS1udW1cIiBzdHlsZT1cImNvbG9yOiR7cy5hY2NlbnRIZXh9XCI+U3RhZ2UgJHtzLmlkfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YWdlLXN0YXJzXCI+JHsnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpfSR7J1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyl9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRyYXdlci1jYXJkLXRpdGxlXCI+JHtzLm5hbWV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItY2FyZC1zdWJcIj4ke3Muc3VidGl0bGV9PC9kaXY+XG4gICAgICBgO1xuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGl0ZW0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5jbG9zZURyYXdlcigpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlcnMub25TZWxlY3RTdGFnZShpKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYXdlckJvZHkuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3ZXJNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmhhbmRsZXJzLm9uT3Blbk1vZGFsUGF1c2UodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5JbnNpZ2h0c0RyYXdlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gdGhpcy5sYXN0U2F2ZVJlZjtcbiAgICB0aGlzLmRyYXdlclRpdGxlLnRleHRDb250ZW50ID0gJ0VkdWNhdGlvbmFsIEluc2lnaHQgQ2FyZHMnO1xuICAgIHRoaXMuZHJhd2VyQm9keS5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgcyBvZiBTVEFHRVMpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBzLmluc2lnaHRDYXJkO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBzYXZlID8gc2F2ZS51bmxvY2tlZEluc2lnaHRzLmluY2x1ZGVzKGNhcmQuaWQpIDogZmFsc2U7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZWwuY2xhc3NOYW1lID0gYGRyYXdlci1jYXJkICR7dW5sb2NrZWQgPyAnJyA6ICdsb2NrZWQnfWA7XG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgZWwuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItY2FyZC1oZWFkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YWdlLW51bVwiIHN0eWxlPVwiY29sb3I6JHtzLmFjY2VudEhleH1cIj4ke2NhcmQuc3VidGl0bGV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYWRnZS11bmxvY2tlZFwiPlVubG9ja2VkPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItY2FyZC10aXRsZVwiPiR7Y2FyZC50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImRyYXdlci1jYXJkLWNvcHlcIj4ke2NhcmQucmVhbFdvcmxkRXhhbXBsZX08L3A+XG4gICAgICAgICAgPHAgY2xhc3M9XCJkcmF3ZXItY2FyZC1jb3B5IG11dGVkXCI+PHN0cm9uZz5XaHkgaXQgd29ya3M6PC9zdHJvbmc+ICR7Y2FyZC5zY2llbmNlRmFjdH08L3A+XG4gICAgICAgICAgPHAgY2xhc3M9XCJkcmF3ZXItY2FyZC1jb3B5IGFjY2VudFwiPjxzdHJvbmc+UmVhbCBsaWZlOjwvc3Ryb25nPiAke2NhcmQuZXZlcnlkYXlDb25uZWN0aW9ufTwvcD5cbiAgICAgICAgYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVsLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZHJhd2VyLWNhcmQtaGVhZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGFnZS1udW1cIj5TdGFnZSAke3MuaWR9IFJld2FyZDwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFkZ2UtbG9ja2VkXCI+TG9ja2VkPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkcmF3ZXItY2FyZC10aXRsZVwiPiR7Y2FyZC50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImRyYXdlci1jYXJkLWNvcHkgbXV0ZWRcIj5Db21wbGV0ZSBTdGFnZSAke3MuaWR9ICgke3MubmFtZX0pIHRvIHVubG9jayB0aGlzIHJlYWwtd29ybGQgcGh5c2ljcyBpbnNpZ2h0IGNhcmQuPC9wPlxuICAgICAgICBgO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmF3ZXJCb2R5LmFwcGVuZENoaWxkKGVsKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdlck1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGFuZGxlcnMub25PcGVuTW9kYWxQYXVzZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5RHJhd2VyKCk6IHZvaWQge1xuICAgIHRoaXMuZHJhd2VyVGl0bGUudGV4dENvbnRlbnQgPSAnV2F2ZSBQaHlzaWNzIEZpZWxkIEd1aWRlJztcbiAgICB0aGlzLmRyYXdlckJvZHkuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIEdMT1NTQVJZX0VOVFJJRVMpIHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBlbC5jbGFzc05hbWUgPSAnZHJhd2VyLWNhcmQnO1xuICAgICAgZWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZHJhd2VyLWNhcmQtdGl0bGVcIj4ke2VudHJ5LnRlcm19JHtlbnRyeS5wcm9udW5jaWF0aW9uID8gYCA8c3BhbiBjbGFzcz1cInByb25cIj4oJHtlbnRyeS5wcm9udW5jaWF0aW9ufSk8L3NwYW4+YCA6ICcnfTwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImRyYXdlci1jYXJkLWNvcHlcIj4ke2VudHJ5LnNpbXBsZURlZn08L3A+XG4gICAgICAgIDxwIGNsYXNzPVwiZHJhd2VyLWNhcmQtY29weSBhY2NlbnRcIj48c3Ryb25nPkV2ZXJ5ZGF5IGFuYWxvZ3k6PC9zdHJvbmc+ICR7ZW50cnkuYW5hbG9neX08L3A+XG4gICAgICBgO1xuICAgICAgdGhpcy5kcmF3ZXJCb2R5LmFwcGVuZENoaWxkKGVsKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdlck1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGFuZGxlcnMub25PcGVuTW9kYWxQYXVzZSh0cnVlKTtcbiAgfVxuXG4gIGNsb3NlRHJhd2VyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRyYXdlck1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcbiAgICB0aGlzLmRyYXdlck1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGFuZGxlcnMub25PcGVuTW9kYWxQYXVzZShmYWxzZSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gbXVzdEVsKGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBlbDtcbn1cbiIsICJpbXBvcnQgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFNUQUdFUyB9IGZyb20gJy4vZGF0YS9zdGFnZXMnO1xuaW1wb3J0IHsgV2F2ZUZpZWxkUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7XG4gIGNyZWF0ZUluaXRpYWxTaW1TdGF0ZSxcbiAgZGlzbWlzc0FjdGl2ZVBvcHVwLFxuICBnZXRBY3RpdmVTdGFnZSxcbiAgbG9hZFN0YWdlSW50b1N0YXRlLFxuICBzdGVwU2ltdWxhdGlvbixcbiAgdHlwZSBTaW1DYWxsYmFja3MsXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBiaW5kQXV0b1NhdmUsIERFRkFVTFRfU0FWRSwgaHlkcmF0ZVNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgU2F2ZURhdGEsIFNpbVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuL3VpJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dhdmUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBpZiAoIWNhbnZhcykgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICN3YXZlLWNhbnZhcycpO1xuXG4gIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBPRkwgZm9udHMgYmVmb3JlIGZpcnN0IGNhbnZhcyB0ZXh0IGRyYXdcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyKSA9PiBzZXRUaW1lb3V0KHIsIDQwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgV2F2ZUZpZWxkUmVuZGVyZXIoY2FudmFzKTtcbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHN0YXRlOiBTaW1TdGF0ZSA9IGNyZWF0ZUluaXRpYWxTaW1TdGF0ZSgpO1xuICBsZXQgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgbGV0IGRyYXdlclBhdXNlZCA9IGZhbHNlO1xuICBsZXQgbWFudWFsUGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3QgaGVsZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICBjb25zdCBzaW1DYWxsYmFja3M6IFNpbUNhbGxiYWNrcyA9IHtcbiAgICBvbkxvY2tFbnRlcmVkOiAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5TG9ja0NoaW1lKCk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcbiAgICB9LFxuICAgIG9uV2F2ZUhpdDogKCkgPT4ge1xuICAgICAgc291bmQucGxheVdhdmVIaXQoKTtcbiAgICB9LFxuICAgIG9uU3RhZ2VDbGVhcjogKHN0YWdlLCBzdGFycywgYXZnU3RhYmlsaXR5KSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U3RhZ2VDbGVhcigpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTUsIDQwLCAyNV0pO1xuXG4gICAgICBjb25zdCBwcmV2U3RhcnMgPSBzYXZlLnN0YXJzQnlTdGFnZVtzdGFnZS5pZF0gPz8gMDtcbiAgICAgIHNhdmUuc3RhcnNCeVN0YWdlW3N0YWdlLmlkXSA9IE1hdGgubWF4KHByZXZTdGFycywgc3RhcnMpO1xuICAgICAgaWYgKHN0YWdlLmlkIDwgU1RBR0VTLmxlbmd0aCkge1xuICAgICAgICBzYXZlLnVubG9ja2VkU3RhZ2UgPSBNYXRoLm1heChzYXZlLnVubG9ja2VkU3RhZ2UsIHN0YWdlLmlkICsgMSk7XG4gICAgICB9XG4gICAgICBpZiAoIXNhdmUudW5sb2NrZWRJbnNpZ2h0cy5pbmNsdWRlcyhzdGFnZS5pbnNpZ2h0Q2FyZC5pZCkpIHtcbiAgICAgICAgc2F2ZS51bmxvY2tlZEluc2lnaHRzLnB1c2goc3RhZ2UuaW5zaWdodENhcmQuaWQpO1xuICAgICAgfVxuICAgICAgc2F2ZS5iZXN0U2NvcmUgPSBNYXRoLm1heChzYXZlLmJlc3RTY29yZSwgc3RhdGUuc2NvcmUpO1xuICAgICAgdm9pZCBwZXJzaXN0U2F2ZShzYXZlKTtcblxuICAgICAgdWkuc2hvd1N0YWdlQ2xlYXIoc3RhZ2UsIHN0YXJzLCBhdmdTdGFiaWxpdHkpO1xuICAgIH0sXG4gICAgb25HYW1lT3ZlcjogKCkgPT4ge1xuICAgICAgc291bmQucGxheVdhdmVIaXQoKTtcbiAgICB9LFxuICB9O1xuXG4gIGNvbnN0IGFwcGx5U3BhY2luZyA9IChyYXdWYWw6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHN0YWdlID0gZ2V0QWN0aXZlU3RhZ2Uoc3RhdGUpO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChzdGFnZS5zcGFjaW5nTWluLCBNYXRoLm1pbihzdGFnZS5zcGFjaW5nTWF4LCByYXdWYWwpKTtcbiAgICBjb25zdCByb3VuZGVkID0gTWF0aC5yb3VuZChjbGFtcGVkICogMTApIC8gMTA7XG4gICAgaWYgKHJvdW5kZWQgIT09IHN0YXRlLnBsYXllclNwYWNpbmcpIHtcbiAgICAgIHN0YXRlLnBsYXllclNwYWNpbmcgPSByb3VuZGVkO1xuICAgICAgY29uc3QgcGl0Y2ggPVxuICAgICAgICAwLjg1ICtcbiAgICAgICAgKChyb3VuZGVkIC0gc3RhZ2Uuc3BhY2luZ01pbikgL1xuICAgICAgICAgIE1hdGgubWF4KDAuMDEsIHN0YWdlLnNwYWNpbmdNYXggLSBzdGFnZS5zcGFjaW5nTWluKSkgKlxuICAgICAgICAgIDAuNDtcbiAgICAgIHNvdW5kLnBsYXlUaWNrKHBpdGNoKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYXBwbHlJbmRleCA9IChyYXdWYWw6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHN0YWdlID0gZ2V0QWN0aXZlU3RhZ2Uoc3RhdGUpO1xuICAgIGlmICghc3RhZ2UudW5sb2Nrc0luZGV4Q29udHJvbCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgtMi4yLCBNYXRoLm1pbigwLjYsIHJhd1ZhbCkpO1xuICAgIGNvbnN0IHJvdW5kZWQgPSBNYXRoLnJvdW5kKGNsYW1wZWQgKiAxMDApIC8gMTAwO1xuICAgIGlmIChyb3VuZGVkICE9PSBzdGF0ZS5wbGF5ZXJJbmRleCkge1xuICAgICAgc3RhdGUucGxheWVySW5kZXggPSByb3VuZGVkO1xuICAgICAgc291bmQucGxheVRpY2soMC45NSArICgocm91bmRlZCArIDIuMikgLyAyLjgpICogMC4zKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3Qgc3RhcnRTdGFnZUF0ID0gKGluZGV4OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNvdW5kLnBsYXlDbGljaygpO1xuICAgIGRyYXdlclBhdXNlZCA9IGZhbHNlO1xuICAgIGxvYWRTdGFnZUludG9TdGF0ZShzdGF0ZSwgaW5kZXgsIHNhdmUsIHRydWUpO1xuICAgIHVpLnN5bmMoc3RhdGUsIHNhdmUpO1xuICB9O1xuXG4gIGNvbnN0IHVpID0gbmV3IEdhbWVVSSh7XG4gICAgb25TdGFydENhbXBhaWduOiAoKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXRJZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTVEFHRVMubGVuZ3RoIC0gMSwgc2F2ZS51bmxvY2tlZFN0YWdlIC0gMSkpO1xuICAgICAgc3RhcnRTdGFnZUF0KHRhcmdldElkeCk7XG4gICAgfSxcbiAgICBvblNlbGVjdFN0YWdlOiAoaWR4KSA9PiB7XG4gICAgICBzdGFydFN0YWdlQXQoaWR4KTtcbiAgICB9LFxuICAgIG9uU3BhY2luZ0NoYW5nZTogKHZhbCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGFwcGx5U3BhY2luZyh2YWwpO1xuICAgIH0sXG4gICAgb25JbmRleENoYW5nZTogKHZhbCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGFwcGx5SW5kZXgodmFsKTtcbiAgICB9LFxuICAgIG9uRGlzbWlzc1BvcHVwOiAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheUNsaWNrKCk7XG4gICAgICBpZiAoZGlzbWlzc0FjdGl2ZVBvcHVwKHN0YXRlLCBzYXZlKSkge1xuICAgICAgICB2b2lkIHBlcnNpc3RTYXZlKHNhdmUpO1xuICAgICAgfVxuICAgICAgdWkuc3luYyhzdGF0ZSwgc2F2ZSk7XG4gICAgfSxcbiAgICBvbk5leHRTdGFnZTogKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dElkeCA9XG4gICAgICAgIHN0YXRlLnN0YWdlSW5kZXggKyAxIDwgU1RBR0VTLmxlbmd0aCA/IHN0YXRlLnN0YWdlSW5kZXggKyAxIDogMDtcbiAgICAgIHN0YXJ0U3RhZ2VBdChuZXh0SWR4KTtcbiAgICB9LFxuICAgIG9uUmV0cnlTdGFnZTogKCkgPT4ge1xuICAgICAgc3RhcnRTdGFnZUF0KHN0YXRlLnN0YWdlSW5kZXgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcmV0dXJuIHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICB9LFxuICAgIG9uT3Blbk1vZGFsUGF1c2U6IChwYXVzZWQpID0+IHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIGRyYXdlclBhdXNlZCA9IHBhdXNlZDtcbiAgICAgIHN0YXRlLnBhdXNlZCA9IGRyYXdlclBhdXNlZCB8fCBtYW51YWxQYXVzZWQgfHwgQm9vbGVhbihzdGF0ZS5hY3RpdmVQb3B1cCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gTG9hZCB2aXN1YWwgYXNzZXRzLCBhdWRpbyBidWZmZXJzLCBhbmQgcGVyc2lzdGVkIHNhdmUgaW4gcGFyYWxsZWxcbiAgY29uc3QgWywgLCBsb2FkZWRTYXZlXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICByZW5kZXJlci5sb2FkQXNzZXRzKCksXG4gICAgc291bmQucHJlbG9hZCgpLFxuICAgIGh5ZHJhdGVTYXZlKCksXG4gIF0pO1xuICBzYXZlID0gbG9hZGVkU2F2ZTtcbiAgdWkudXBkYXRlTXV0ZUxhYmVsKHNvdW5kLmlzTXV0ZWQoKSk7XG5cbiAgYmluZEF1dG9TYXZlKCgpID0+ICh7IC4uLnNhdmUsIGJlc3RTY29yZTogTWF0aC5tYXgoc2F2ZS5iZXN0U2NvcmUsIHN0YXRlLnNjb3JlKSB9KSk7XG5cbiAgLy8gUmVzcG9uc2l2ZSBjYW52YXMgc2l6aW5nXG4gIGNvbnN0IG9uUmVzaXplID0gKCkgPT4gcmVuZGVyZXIucmVzaXplKCk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gIG9uUmVzaXplKCk7XG5cbiAgLy8gS2V5Ym9hcmQgc3VwcG9ydCAoQXJyb3dzIC8gV0FTRCBmb3IgdHVuaW5nLCBFbnRlci9TcGFjZSBmb3IgbW9kYWxzLCBNIGZvciBtdXRlKVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHVpLnVwZGF0ZU11dGVMYWJlbChzb3VuZC50b2dnbGVNdXRlKCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICB1aS5jbG9zZURyYXdlcigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpICYmIHN0YXRlLmFjdGl2ZVBvcHVwKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheUNsaWNrKCk7XG4gICAgICBpZiAoZGlzbWlzc0FjdGl2ZVBvcHVwKHN0YXRlLCBzYXZlKSkge1xuICAgICAgICB2b2lkIHBlcnNpc3RTYXZlKHNhdmUpO1xuICAgICAgfVxuICAgICAgdWkuc3luYyhzdGF0ZSwgc2F2ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChcbiAgICAgIFsnQXJyb3dMZWZ0JywgJ0Fycm93UmlnaHQnLCAnQXJyb3dVcCcsICdBcnJvd0Rvd24nLCAnYScsICdkJywgJ3cnLCAncycsICdBJywgJ0QnLCAnVycsICdTJ10uaW5jbHVkZXMoXG4gICAgICAgIGUua2V5LFxuICAgICAgKVxuICAgICkge1xuICAgICAgaGVsZEtleXMuYWRkKGUua2V5KTtcbiAgICB9XG4gIH0pO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXl1cCcsIChlKSA9PiB7XG4gICAgaGVsZEtleXMuZGVsZXRlKGUua2V5KTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyB0ZXN0aW5nICYgZGVidWdnaW5nXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzdGFnZSA9IGdldEFjdGl2ZVN0YWdlKHN0YXRlKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc3RhdGUuc2NyZWVuLFxuICAgICAgICBzY29yZTogc3RhdGUuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLmNlaWwoc3RhdGUuY29yZUludGVncml0eSAvIDM0KSxcbiAgICAgICAgc3RhZ2VJZDogc3RhZ2UuaWQsXG4gICAgICAgIHN0YWdlTmFtZTogc3RhZ2UubmFtZSxcbiAgICAgICAgYWxpZ25tZW50OiBNYXRoLnJvdW5kKHN0YXRlLmFsaWdubWVudCAqIDEwMDApIC8gMTAwMCxcbiAgICAgICAgbG9ja1Byb2dyZXNzOiBNYXRoLnJvdW5kKHN0YXRlLmxvY2tQcm9ncmVzcyAqIDEwMDApIC8gMTAwMCxcbiAgICAgICAgY29yZUludGVncml0eTogTWF0aC5yb3VuZChzdGF0ZS5jb3JlSW50ZWdyaXR5ICogMTApIC8gMTAsXG4gICAgICAgIGN1cnJlbnRXYXZlbGVuZ3RoOiBzdGF0ZS5jdXJyZW50V2F2ZWxlbmd0aCxcbiAgICAgICAgdGFyZ2V0U3BhY2luZzogc3RhdGUudGFyZ2V0U3BhY2luZyxcbiAgICAgICAgcGxheWVyU3BhY2luZzogc3RhdGUucGxheWVyU3BhY2luZyxcbiAgICAgICAgdGFyZ2V0SW5kZXg6IHN0YXRlLnRhcmdldEluZGV4LFxuICAgICAgICBwbGF5ZXJJbmRleDogc3RhdGUucGxheWVySW5kZXgsXG4gICAgICAgIHBhdXNlZDogc3RhdGUucGF1c2VkLFxuICAgICAgICBhY3RpdmVQb3B1cElkOiBzdGF0ZS5hY3RpdmVQb3B1cD8uaWQgPz8gbnVsbCxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiBzdGF0ZS50dXRvcmlhbC5zdGVwLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBzcGFjaW5nOiBzdGF0ZS5wbGF5ZXJTcGFjaW5nLFxuICAgICAgICAgIHJlZnJhY3RpdmVJbmRleDogc3RhdGUucGxheWVySW5kZXgsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc3RlcFNpbXVsYXRpb24oc3RhdGUsIGR0LCBzaW1DYWxsYmFja3MpO1xuICAgICAgfVxuICAgICAgdWkuc3luYyhzdGF0ZSwgc2F2ZSk7XG4gICAgICByZW5kZXJlci5yZW5kZXIoc3RhdGUpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBtYW51YWxQYXVzZWQgPSB0cnVlO1xuICAgICAgc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIG1hbnVhbFBhdXNlZCA9IGZhbHNlO1xuICAgICAgc3RhdGUucGF1c2VkID0gZHJhd2VyUGF1c2VkIHx8IEJvb2xlYW4oc3RhdGUuYWN0aXZlUG9wdXApO1xuICAgIH0sXG4gICAgc3RhcnRTdGFnZShzdGFnZUlkOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNUQUdFUy5sZW5ndGggLSAxLCBzdGFnZUlkIC0gMSkpO1xuICAgICAgbG9hZFN0YWdlSW50b1N0YXRlKHN0YXRlLCBpZHgsIHNhdmUsIHRydWUpO1xuICAgICAgdWkuc3luYyhzdGF0ZSwgc2F2ZSk7XG4gICAgICByZW5kZXJlci5yZW5kZXIoc3RhdGUpO1xuICAgIH0sXG4gICAgZGlzbWlzc1BvcHVwKCkge1xuICAgICAgaWYgKGRpc21pc3NBY3RpdmVQb3B1cChzdGF0ZSwgc2F2ZSkpIHtcbiAgICAgICAgdm9pZCBwZXJzaXN0U2F2ZShzYXZlKTtcbiAgICAgIH1cbiAgICAgIHVpLnN5bmMoc3RhdGUsIHNhdmUpO1xuICAgIH0sXG4gICAgc2V0VHVuaW5nKHNwYWNpbmc6IG51bWJlciwgcmVmcmFjdGl2ZUluZGV4PzogbnVtYmVyKSB7XG4gICAgICBhcHBseVNwYWNpbmcoc3BhY2luZyk7XG4gICAgICBpZiAodHlwZW9mIHJlZnJhY3RpdmVJbmRleCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgYXBwbHlJbmRleChyZWZyYWN0aXZlSW5kZXgpO1xuICAgICAgfVxuICAgICAgdWkuc3luYyhzdGF0ZSwgc2F2ZSk7XG4gICAgfSxcbiAgICBzbmFwVG9PcHRpbWFsKCkge1xuICAgICAgc3RhdGUucGxheWVyU3BhY2luZyA9IHN0YXRlLnRhcmdldFNwYWNpbmc7XG4gICAgICBzdGF0ZS5wbGF5ZXJJbmRleCA9IHN0YXRlLnRhcmdldEluZGV4O1xuICAgICAgdWkuc3luYyhzdGF0ZSwgc2F2ZSk7XG4gICAgfSxcbiAgfTtcbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgLy8gUG9sbCBrZXlib2FyZCAmIGhhcmR3YXJlIGdhbWVwYWQgaW5wdXQgZHVyaW5nIGdhbWVwbGF5XG4gIGNvbnN0IHByb2Nlc3NDb250aW51b3VzSW5wdXRzID0gKGR0OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RhdGUucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3Qgc3RhZ2UgPSBnZXRBY3RpdmVTdGFnZShzdGF0ZSk7XG4gICAgY29uc3Qgc3BTcGFuID0gc3RhZ2Uuc3BhY2luZ01heCAtIHN0YWdlLnNwYWNpbmdNaW47XG4gICAgbGV0IGRTcGFjaW5nID0gMDtcbiAgICBsZXQgZEluZGV4ID0gMDtcblxuICAgIGlmIChoZWxkS2V5cy5oYXMoJ0Fycm93TGVmdCcpIHx8IGhlbGRLZXlzLmhhcygnYScpIHx8IGhlbGRLZXlzLmhhcygnQScpKSBkU3BhY2luZyAtPSAxO1xuICAgIGlmIChoZWxkS2V5cy5oYXMoJ0Fycm93UmlnaHQnKSB8fCBoZWxkS2V5cy5oYXMoJ2QnKSB8fCBoZWxkS2V5cy5oYXMoJ0QnKSkgZFNwYWNpbmcgKz0gMTtcbiAgICBpZiAoaGVsZEtleXMuaGFzKCdBcnJvd0Rvd24nKSB8fCBoZWxkS2V5cy5oYXMoJ3MnKSB8fCBoZWxkS2V5cy5oYXMoJ1MnKSkgZEluZGV4IC09IDE7XG4gICAgaWYgKGhlbGRLZXlzLmhhcygnQXJyb3dVcCcpIHx8IGhlbGRLZXlzLmhhcygndycpIHx8IGhlbGRLZXlzLmhhcygnVycpKSBkSW5kZXggKz0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydCAobGVmdCBzdGljayBYID0gc3BhY2luZywgbGVmdCBzdGljayBZIC8gcmlnaHQgc3RpY2sgWSA9IHJlZnJhY3RpdmUgaW5kZXgpXG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKHBhZHMpIHtcbiAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBheDAgPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgICBjb25zdCBheDEgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgICBpZiAoTWF0aC5hYnMoYXgwKSA+IDAuMTgpIGRTcGFjaW5nICs9IGF4MDtcbiAgICAgICAgaWYgKE1hdGguYWJzKGF4MSkgPiAwLjE4KSBkSW5kZXggLT0gYXgxO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoZFNwYWNpbmcgIT09IDApIHtcbiAgICAgIGFwcGx5U3BhY2luZyhzdGF0ZS5wbGF5ZXJTcGFjaW5nICsgZFNwYWNpbmcgKiBzcFNwYW4gKiAwLjQyICogZHQpO1xuICAgIH1cbiAgICBpZiAoZEluZGV4ICE9PSAwICYmIHN0YWdlLnVubG9ja3NJbmRleENvbnRyb2wpIHtcbiAgICAgIGFwcGx5SW5kZXgoc3RhdGUucGxheWVySW5kZXggKyBkSW5kZXggKiAxLjE1ICogZHQpO1xuICAgIH1cbiAgfTtcblxuICAvLyBNYWluIHJlcXVlc3RBbmltYXRpb25GcmFtZSBsb29wXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgZnJhbWUgPSAodHM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsICh0cyAtIGxhc3RUcykgLyAxMDAwKSk7XG4gICAgbGFzdFRzID0gdHM7XG5cbiAgICBwcm9jZXNzQ29udGludW91c0lucHV0cyhkdCk7XG4gICAgc3RlcFNpbXVsYXRpb24oc3RhdGUsIGR0LCBzaW1DYWxsYmFja3MpO1xuICAgIHNvdW5kLnVwZGF0ZVJlc29uYW5jZUh1bShcbiAgICAgIHN0YXRlLnNtb290aEFsaWdubWVudCxcbiAgICAgIHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzdGF0ZS5wYXVzZWQsXG4gICAgKTtcbiAgICB1aS5zeW5jKHN0YXRlLCBzYXZlKTtcbiAgICByZW5kZXJlci5yZW5kZXIoc3RhdGUpO1xuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfTtcblxuICB1aS5zeW5jKHN0YXRlLCBzYXZlKTtcbiAgcmVuZGVyZXIucmVuZGVyKHN0YXRlKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbn1cblxuYm9vdCgpLmNhdGNoKChlcnIpID0+IHtcbiAgY29uc29sZS5lcnJvcignV2F2ZSBDbG9hayBBcmNoaXRlY3QgYm9vdCBlcnJvcjonLCBlcnIpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FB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
