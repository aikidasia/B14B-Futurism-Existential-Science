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
  var SFX_PATHS = {
    rotate: "assets/audio/sfx_rotate.wav",
    place: "assets/audio/sfx_place.wav",
    encrypt: "assets/audio/sfx_encrypt.wav",
    deliver: "assets/audio/sfx_deliver.wav",
    warrant: "assets/audio/sfx_warrant.wav",
    backdoor: "assets/audio/sfx_backdoor.wav",
    alert: "assets/audio/sfx_alert.wav",
    breach: "assets/audio/sfx_breach.wav",
    quarantine: "assets/audio/sfx_quarantine.wav",
    win: "assets/audio/sfx_win.wav",
    fail: "assets/audio/sfx_fail.wav",
    ui: "assets/audio/sfx_ui.wav"
  };
  var BGM_KEY = "bgm_cipher";
  var BGM_PATH = "assets/audio/bgm_cipher.mp3";
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "cipher_circuit_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        ...SFX_PATHS,
        [BGM_KEY]: BGM_PATH
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm(BGM_KEY, { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    play(key, rate = 1) {
      this.manager.playSfx(key, {
        rate,
        jitter: key === "rotate" || key === "deliver" ? 0.05 : 0.02
      });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/concepts.ts
  var CONCEPTS = {
    routing: {
      id: "routing",
      badge: "NETWORK BASICS",
      title: "Circuit Routing & Data Packets",
      accent: "#34d399",
      summary: "Every message, bank transfer, or hospital record travels across the internet in small digital envelopes called packets. Rotating circuit pipes connects a source to its destination so civic data arrives safely.",
      realWorld: "Just like mail trucks following roads, your phone and computer send packets through routers to reach friends, banks, and schools.",
      tip: "Click or tap any pipe tile to rotate it 90\xB0 and connect the path."
    },
    e2ee: {
      id: "e2ee",
      badge: "PRIVACY SHIELD",
      title: "Zero-Knowledge Encryption (E2EE)",
      accent: "#10b981",
      summary: 'End-to-End Encryption scrambles a packet with math so only the sender and receiver hold the keys to read it. Even the network carrying the packet has "zero knowledge" of what is inside.',
      realWorld: "Private messaging apps, online banking, and medical portals use encryption so hackers on public Wi-Fi cannot read your private info.",
      tip: "Place a Zero-Knowledge Lock (E2EE) on your pipe path to turn amber plaintext packets into emerald encrypted packets!"
    },
    warrant: {
      id: "warrant",
      badge: "LEGAL PROCESS",
      title: "Targeted Legal Warrant",
      accent: "#38bdf8",
      summary: "A Targeted Legal Warrant is a specific, court-approved request to inspect one narrow case or metadata stream for a limited time\u2014without breaking encryption for everyone else.",
      realWorld: "In real life, judges sign focused warrants for a specific account or address rather than giving police a master key to every home in the city.",
      tip: "Place a Warrant Proxy on the requested stream to fulfill court orders safely while keeping Zero-Knowledge Encryption intact!"
    },
    backdoor: {
      id: "backdoor",
      badge: "SYSTEMIC RISK",
      title: 'The "Good-Guys-Only" Backdoor Myth',
      accent: "#f97316",
      summary: "A Universal Backdoor builds a secret master lockpick into encryption so authorities can open any packet easily. Mathematically, though, any structural lockpick can also be found and exploited by criminals!",
      realWorld: "Security experts warn that weak master keys in phones or banking networks eventually leak, exposing millions of innocent citizens at once.",
      tip: "Avoid routing civic traffic through Backdoor hubs\u2014Rogue Interceptors can crack them and trigger cascading breaches!"
    },
    interceptor: {
      id: "interceptor",
      badge: "THREAT ALERT",
      title: "Rogue Interceptor",
      accent: "#fb7185",
      summary: "Rogue Interceptors are hostile actors who scan networks for unencrypted packets or Universal Backdoors. When they find a weakness, they steal data and spread breaches across connected pipes.",
      realWorld: "Data thieves and cyber-attackers constantly probe public networks and centralized databases looking for unencrypted traffic or leaked keys.",
      tip: "Keep packets emerald (Encrypted) so Rogue Interceptors bounce off harmlessly!"
    },
    pattern_flag: {
      id: "pattern_flag",
      badge: "ACTIVE DEFENSE",
      title: "Pattern Flag (Anomaly Detection)",
      accent: "#c084fc",
      summary: "Before a breach explodes, hostile sniffing leaves behind unusual traffic patterns\u2014called anomalies. Dropping a Pattern Flag on a flickering tile exposes hidden interceptors early.",
      realWorld: "Real security teams use automated monitoring tools to spot weird spikes in network traffic and stop intruders before data is stolen.",
      tip: "Select Pattern Flag and click/tap any violet-flickering pipe to expose and repel a sneaky interceptor!"
    },
    quarantine: {
      id: "quarantine",
      badge: "CONTAINMENT",
      title: "Automatic Quarantine",
      accent: "#22d3ee",
      summary: "When a node turns crimson from a breach, infection can spread to neighboring pipes like dominoes. Triggering Automatic Quarantine seals off that single node so the rest of the city stays safe while it cleans itself.",
      realWorld: "Hospitals and banks isolate infected computers from their main network immediately so a single virus cannot shut down the whole building.",
      tip: "Select Quarantine and click/tap any pulsing red breached tile to stop the breach from spreading!"
    }
  };

  // src/levels.ts
  var LEVEL_1_TUTORIAL = [
    {
      id: "rotate_first",
      title: "Step 1 of 3 \u2014 Connect the Circuit",
      instruction: "Click the highlighted vertical pipe to rotate it 90\xB0 and open the path.",
      touchInstruction: "Tap the highlighted vertical pipe to rotate it 90\xB0 and open the path.",
      highlightTile: { x: 2, y: 2 },
      highlightTool: "rotate"
    },
    {
      id: "place_e2ee",
      title: "Step 2 of 3 \u2014 Add Zero-Knowledge Encryption",
      instruction: 'Select "E2EE Lock" below, then click the highlighted pipe to encrypt civic messages.',
      touchInstruction: 'Tap "E2EE Lock" below, then tap the highlighted pipe to encrypt civic messages.',
      highlightTile: { x: 3, y: 2 },
      highlightTool: "e2ee"
    },
    {
      id: "rotate_corner",
      title: "Step 3 of 3 \u2014 Finish the Route",
      instruction: 'Select "Rotate" and click the bottom corner pipe to guide emerald packets to the Community Hub!',
      touchInstruction: 'Tap "Rotate" and tap the bottom corner pipe to guide emerald packets to the Community Hub!',
      highlightTile: { x: 4, y: 3 },
      highlightTool: "rotate"
    }
  ];
  var LEVELS = [
    {
      id: 1,
      name: "First Cipher",
      subtitle: "Basic Routing & Zero-Knowledge Encryption",
      briefing: "Connect Civic Chat to the Community Hub and add a Zero-Knowledge Lock so messages travel in encrypted emerald packets.",
      cols: 7,
      rows: 5,
      targetDeliveries: 6,
      targetWarrants: 0,
      spawnInterval: 2,
      interceptorInterval: 0,
      warrantInterval: 0,
      availableTools: ["rotate", "pipe_straight", "pipe_corner", "e2ee"],
      initialConcepts: ["routing"],
      hasTutorial: true,
      presets: [
        { x: 0, y: 2, kind: "source", rotation: 1, locked: true, stream: "chat", label: "Civic Chat" },
        { x: 1, y: 2, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 2, y: 2, kind: "pipe", shape: "straight", rotation: 1 },
        // Needs 1 rotate
        { x: 3, y: 2, kind: "pipe", shape: "straight", rotation: 0 },
        // Place E2EE here
        { x: 4, y: 2, kind: "pipe", shape: "corner", rotation: 1 },
        // S-W
        { x: 4, y: 3, kind: "pipe", shape: "corner", rotation: 2 },
        // W-N -> needs 1 rotate to N-E (rot 3)
        { x: 5, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 6, y: 3, kind: "dest", rotation: 3, locked: true, stream: "chat", label: "Community Hub" },
        { x: 2, y: 0, kind: "blocked", locked: true },
        { x: 5, y: 1, kind: "blocked", locked: true }
      ]
    },
    {
      id: 2,
      name: "The Backdoor Temptation",
      subtitle: "Targeted Legal Warrants vs. Universal Backdoors",
      briefing: "A Universal Backdoor hub is wired in the center\u2014it clears warrants fast, but Rogue Interceptors can exploit it! Route streams through E2EE Locks and a Targeted Warrant Proxy instead.",
      cols: 8,
      rows: 5,
      targetDeliveries: 10,
      targetWarrants: 2,
      spawnInterval: 2.2,
      interceptorInterval: 11,
      warrantInterval: 11.5,
      availableTools: ["rotate", "pipe_straight", "pipe_corner", "pipe_tee", "e2ee", "warrant", "backdoor", "quarantine"],
      initialConcepts: ["warrant", "backdoor"],
      presets: [
        { x: 0, y: 1, kind: "source", rotation: 1, locked: true, stream: "chat", label: "Citizen Chat" },
        { x: 7, y: 1, kind: "dest", rotation: 3, locked: true, stream: "chat", label: "Public Forum" },
        { x: 0, y: 3, kind: "source", rotation: 1, locked: true, stream: "bank", label: "City Bank" },
        { x: 7, y: 3, kind: "dest", rotation: 3, locked: true, stream: "bank", label: "Civic Vault" },
        // Top stream partially wired
        { x: 1, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 2, y: 1, kind: "pipe", shape: "straight", rotation: 1 },
        { x: 3, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 4, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 5, y: 1, kind: "pipe", shape: "straight", rotation: 1 },
        { x: 6, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        // Tempting Universal Backdoor hub in center
        { x: 3, y: 2, kind: "backdoor", shape: "cross", rotation: 0, label: "Backdoor Hub" },
        // Bottom stream routed up toward backdoor unless player redirects!
        { x: 1, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 2, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 3, y: 3, kind: "pipe", shape: "tee", rotation: 2 },
        { x: 4, y: 3, kind: "pipe", shape: "straight", rotation: 1 },
        { x: 5, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 6, y: 3, kind: "pipe", shape: "straight", rotation: 0 }
      ]
    },
    {
      id: 3,
      name: "Breach Containment",
      subtitle: "Rogue Interceptors, Pattern Flags & Automatic Quarantine",
      briefing: "Hostile interceptors are sniffing unencrypted banking and medical pipes! Use Pattern Flags to expose anomalies, Quarantine breached nodes, and upgrade routes with Zero-Knowledge Encryption.",
      cols: 8,
      rows: 5,
      targetDeliveries: 12,
      targetWarrants: 2,
      spawnInterval: 2,
      interceptorInterval: 8.5,
      warrantInterval: 13,
      availableTools: ["rotate", "pipe_straight", "pipe_corner", "pipe_tee", "e2ee", "warrant", "flag", "quarantine"],
      initialConcepts: ["interceptor", "pattern_flag"],
      presets: [
        { x: 0, y: 1, kind: "source", rotation: 1, locked: true, stream: "bank", label: "City Bank" },
        { x: 7, y: 1, kind: "dest", rotation: 3, locked: true, stream: "bank", label: "Reserve Vault" },
        { x: 0, y: 3, kind: "source", rotation: 1, locked: true, stream: "medical", label: "Metro Clinic" },
        { x: 7, y: 3, kind: "dest", rotation: 3, locked: true, stream: "medical", label: "Hospital DB" },
        // Existing unencrypted network with a legacy backdoor
        { x: 1, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 2, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 3, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 4, y: 1, kind: "pipe", shape: "tee", rotation: 0 },
        { x: 5, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 6, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 4, y: 2, kind: "backdoor", shape: "cross", rotation: 0, label: "Legacy DB" },
        { x: 1, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 2, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 3, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 4, y: 3, kind: "pipe", shape: "tee", rotation: 2 },
        { x: 5, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 6, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 2, y: 2, kind: "blocked", locked: true },
        { x: 6, y: 2, kind: "blocked", locked: true }
      ]
    },
    {
      id: 4,
      name: "Civic Network Architect",
      subtitle: "Full Civic Network Defense",
      briefing: "Protect all three civic streams\u2014Messages, Banking, and Medical Records\u2014simultaneously! Balance Zero-Knowledge Encryption, Targeted Warrants, Pattern Flags, and Automatic Quarantines.",
      cols: 9,
      rows: 6,
      targetDeliveries: 16,
      targetWarrants: 3,
      spawnInterval: 2.3,
      interceptorInterval: 8,
      warrantInterval: 12,
      availableTools: ["rotate", "pipe_straight", "pipe_corner", "pipe_tee", "e2ee", "warrant", "flag", "quarantine"],
      initialConcepts: [],
      presets: [
        { x: 0, y: 1, kind: "source", rotation: 1, locked: true, stream: "chat", label: "Civic Chat" },
        { x: 8, y: 1, kind: "dest", rotation: 3, locked: true, stream: "chat", label: "Public Hub" },
        { x: 0, y: 3, kind: "source", rotation: 1, locked: true, stream: "bank", label: "City Bank" },
        { x: 8, y: 3, kind: "dest", rotation: 3, locked: true, stream: "bank", label: "Reserve Vault" },
        { x: 0, y: 5, kind: "source", rotation: 1, locked: true, stream: "medical", label: "Metro Clinic" },
        { x: 8, y: 5, kind: "dest", rotation: 3, locked: true, stream: "medical", label: "Hospital DB" },
        // Pre-laid starter segments
        { x: 1, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 2, y: 1, kind: "pipe", shape: "straight", rotation: 1 },
        { x: 3, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 4, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 5, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 6, y: 1, kind: "pipe", shape: "straight", rotation: 1 },
        { x: 7, y: 1, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 1, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 2, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 3, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 4, y: 3, kind: "backdoor", shape: "cross", rotation: 0, label: "Legacy Hub" },
        { x: 5, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 6, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 7, y: 3, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 1, y: 5, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 2, y: 5, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 3, y: 5, kind: "pipe", shape: "straight", rotation: 1 },
        { x: 4, y: 5, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 5, y: 5, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 6, y: 5, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 7, y: 5, kind: "pipe", shape: "straight", rotation: 0 },
        { x: 3, y: 2, kind: "blocked", locked: true },
        { x: 5, y: 4, kind: "blocked", locked: true }
      ]
    }
  ];

  // src/simulation.ts
  var DIR_DX = { 0: 0, 1: 1, 2: 0, 3: -1 };
  var DIR_DY = { 0: -1, 1: 0, 2: 1, 3: 0 };
  var OPPOSITE_DIR = { 0: 2, 1: 3, 2: 0, 3: 1 };
  var BASE_PORTS = {
    straight: [1, 3],
    corner: [1, 2],
    tee: [1, 2, 3],
    cross: [0, 1, 2, 3]
  };
  function getTilePorts(tile) {
    if (tile.kind === "empty" || tile.kind === "blocked") return [];
    if (tile.quarantineTimer > 0) return [];
    if (tile.kind === "source") return [tile.rotation];
    if (tile.kind === "dest") return [0, 1, 2, 3];
    if (tile.kind === "e2ee" || tile.kind === "backdoor" || tile.kind === "warrant") {
      return [0, 1, 2, 3];
    }
    const base = BASE_PORTS[tile.shape];
    return base.map((d) => (d + tile.rotation) % 4);
  }
  var CipherSim = class {
    screen = "title";
    outcome = "none";
    levelIndex = 0;
    level = LEVELS[0];
    cols = 7;
    rows = 5;
    grid = [];
    packets = [];
    interceptors = [];
    warrants = [];
    floatingTexts = [];
    particles = [];
    score = 0;
    delivered = 0;
    encryptedDelivered = 0;
    warrantsFulfilled = 0;
    breachRisk = 0;
    // 0..100
    activeTool = "rotate";
    selectedTile = null;
    paused = false;
    activeConcept = null;
    conceptQueue = [];
    seenConcepts = /* @__PURE__ */ new Set();
    tutorialStep = 0;
    // 0, 1, 2, or 3 (done)
    elapsed = 0;
    spawnTimer = 0;
    interceptorTimer = 0;
    warrantTimer = 0;
    nextId = 1;
    warrantSeq = 401;
    cb;
    // Decorative title screen simulation
    titlePackets = [];
    constructor(callbacks) {
      this.cb = callbacks;
      this.initTitleDecor();
      this.loadLevel(0, false);
      this.screen = "title";
    }
    initTitleDecor() {
      this.titlePackets = [];
      for (let i = 0; i < 14; i++) {
        this.titlePackets.push({
          x: i * 0.19 % 1,
          y: 0,
          speed: 0.08 + i % 4 * 0.03,
          row: i % 6,
          encrypted: i % 5 !== 0
        });
      }
    }
    setSeenConcepts(list) {
      this.seenConcepts = new Set(list);
    }
    getSeenConcepts() {
      return Array.from(this.seenConcepts);
    }
    loadLevel(index, startPlaying = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.level = LEVELS[this.levelIndex];
      this.cols = this.level.cols;
      this.rows = this.level.rows;
      this.grid = [];
      for (let y = 0; y < this.rows; y++) {
        const row = [];
        for (let x = 0; x < this.cols; x++) {
          row.push({
            x,
            y,
            kind: "empty",
            shape: "straight",
            rotation: 0,
            locked: false,
            anomaly: 0,
            flagged: false,
            breached: false,
            breachTimer: 0,
            quarantineTimer: 0,
            pulse: 0
          });
        }
        this.grid.push(row);
      }
      for (const p of this.level.presets) {
        if (p.y >= 0 && p.y < this.rows && p.x >= 0 && p.x < this.cols) {
          const t = this.grid[p.y][p.x];
          t.kind = p.kind;
          t.shape = p.shape ?? "straight";
          t.rotation = p.rotation ?? 0;
          t.locked = Boolean(p.locked);
          t.stream = p.stream;
          t.label = p.label;
        }
      }
      this.packets = [];
      this.interceptors = [];
      this.warrants = [];
      this.floatingTexts = [];
      this.particles = [];
      this.delivered = 0;
      this.encryptedDelivered = 0;
      this.warrantsFulfilled = 0;
      this.breachRisk = 0;
      this.outcome = "none";
      this.activeTool = "rotate";
      this.selectedTile = null;
      this.spawnTimer = 0.6;
      this.interceptorTimer = this.level.interceptorInterval > 0 ? 4.5 : 9999;
      this.warrantTimer = this.level.warrantInterval > 0 ? 5 : 9999;
      this.tutorialStep = this.level.hasTutorial ? 0 : LEVEL_1_TUTORIAL.length;
      this.conceptQueue = [];
      this.activeConcept = null;
      this.paused = false;
      if (startPlaying) {
        this.screen = "playing";
        for (const c of this.level.initialConcepts) {
          this.queueConcept(c);
        }
        this.cb.onStateChange();
      }
    }
    queueConcept(id, force = false) {
      if (!force && this.seenConcepts.has(id)) return;
      if (this.activeConcept === id || this.conceptQueue.includes(id)) return;
      this.seenConcepts.add(id);
      if (!this.activeConcept) {
        this.activeConcept = id;
        this.cb.onConceptTrigger(id);
        this.cb.onStateChange();
      } else {
        this.conceptQueue.push(id);
      }
    }
    dismissConcept() {
      if (!this.activeConcept) return;
      this.cb.onSfx("ui");
      this.activeConcept = this.conceptQueue.shift() ?? null;
      if (this.activeConcept) {
        this.cb.onConceptTrigger(this.activeConcept);
      }
      this.cb.onStateChange();
    }
    selectTool(tool) {
      if (!this.level.availableTools.includes(tool)) return;
      this.activeTool = tool;
      this.cb.onSfx("ui");
      if (tool === "e2ee") this.queueConcept("e2ee");
      if (tool === "warrant") this.queueConcept("warrant");
      if (tool === "backdoor") this.queueConcept("backdoor");
      if (tool === "flag") this.queueConcept("pattern_flag");
      if (tool === "quarantine") this.queueConcept("quarantine");
      this.cb.onStateChange();
    }
    clickTile(x, y) {
      if (this.screen !== "playing" || this.activeConcept) return false;
      if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return false;
      const tile = this.grid[y][x];
      this.selectedTile = { x, y };
      if (this.activeTool === "flag") {
        if (tile.kind === "empty" || tile.kind === "blocked") return false;
        tile.flagged = true;
        tile.pulse = 1;
        let exposedAny = false;
        for (const ic of this.interceptors) {
          if (ic.state !== "neutralized" && Math.abs(ic.tileX - x) <= 1 && Math.abs(ic.tileY - y) <= 1) {
            ic.state = "neutralized";
            exposedAny = true;
            this.score += 120;
            this.addFloatingText(ic.tileX, ic.tileY, "+120 INTERCEPTOR REPELLED", "#c084fc");
            this.spawnParticles(ic.tileX, ic.tileY, "#c084fc", 14);
          }
        }
        if (tile.anomaly > 0) {
          tile.anomaly = 0;
          exposedAny = true;
          this.score += 60;
          this.addFloatingText(x, y, "ANOMALY FLAGGED", "#c084fc");
        } else if (!exposedAny) {
          this.addFloatingText(x, y, "PATTERN MONITOR ON", "#c084fc");
        }
        this.cb.onSfx("alert", exposedAny ? 1.15 : 0.95);
        this.cb.onStateChange();
        return true;
      }
      if (this.activeTool === "quarantine") {
        if (tile.kind === "empty" || tile.kind === "blocked" || tile.kind === "source" || tile.kind === "dest") {
          return false;
        }
        tile.quarantineTimer = 3.2;
        tile.breached = false;
        tile.anomaly = 0;
        tile.pulse = 1;
        for (const ic of this.interceptors) {
          if (ic.tileX === x && ic.tileY === y) {
            ic.state = "neutralized";
          }
        }
        this.breachRisk = Math.max(0, this.breachRisk - 10);
        this.score += 90;
        this.addFloatingText(x, y, "QUARANTINED!", "#22d3ee");
        this.spawnParticles(x, y, "#22d3ee", 14);
        this.cb.onSfx("quarantine");
        this.cb.onStateChange();
        return true;
      }
      if (tile.locked) {
        tile.pulse = 0.6;
        this.cb.onSfx("ui", 0.8);
        this.cb.onStateChange();
        return false;
      }
      if (this.activeTool === "rotate") {
        if (tile.kind === "pipe") {
          tile.rotation = (tile.rotation + 1) % 4;
          tile.pulse = 0.85;
          this.cb.onSfx("rotate");
          this.checkTutorialProgress();
          this.cb.onStateChange();
          return true;
        }
        if (tile.kind === "empty") {
          tile.kind = "pipe";
          tile.shape = "straight";
          tile.rotation = 0;
          tile.pulse = 0.9;
          this.cb.onSfx("place");
          this.cb.onStateChange();
          return true;
        }
        return false;
      }
      if (this.activeTool === "pipe_straight" || this.activeTool === "pipe_corner" || this.activeTool === "pipe_tee") {
        const targetShape = this.activeTool === "pipe_straight" ? "straight" : this.activeTool === "pipe_corner" ? "corner" : "tee";
        if (tile.kind === "pipe" && tile.shape === targetShape) {
          tile.rotation = (tile.rotation + 1) % 4;
          this.cb.onSfx("rotate");
        } else {
          tile.kind = "pipe";
          tile.shape = targetShape;
          tile.rotation = 0;
          tile.breached = false;
          tile.anomaly = 0;
          this.cb.onSfx("place");
        }
        tile.pulse = 0.9;
        this.cb.onStateChange();
        return true;
      }
      if (this.activeTool === "e2ee") {
        tile.kind = "e2ee";
        tile.shape = "cross";
        tile.rotation = 0;
        tile.breached = false;
        tile.anomaly = 0;
        tile.pulse = 1;
        this.addFloatingText(x, y, "E2EE LOCK ACTIVE", "#10b981");
        this.spawnParticles(x, y, "#10b981", 12);
        this.cb.onSfx("encrypt");
        this.queueConcept("e2ee");
        this.checkTutorialProgress();
        this.cb.onStateChange();
        return true;
      }
      if (this.activeTool === "warrant") {
        tile.kind = "warrant";
        tile.shape = "cross";
        tile.rotation = 0;
        tile.breached = false;
        tile.anomaly = 0;
        tile.pulse = 1;
        this.addFloatingText(x, y, "WARRANT PROXY SET", "#38bdf8");
        this.spawnParticles(x, y, "#38bdf8", 12);
        this.cb.onSfx("warrant");
        this.queueConcept("warrant");
        this.cb.onStateChange();
        return true;
      }
      if (this.activeTool === "backdoor") {
        tile.kind = "backdoor";
        tile.shape = "cross";
        tile.rotation = 0;
        tile.pulse = 1;
        this.addFloatingText(x, y, "BACKDOOR RISK!", "#f97316");
        this.spawnParticles(x, y, "#f97316", 12);
        this.cb.onSfx("backdoor");
        this.queueConcept("backdoor");
        this.cb.onStateChange();
        return true;
      }
      return false;
    }
    checkTutorialProgress() {
      if (!this.level.hasTutorial || this.tutorialStep >= LEVEL_1_TUTORIAL.length) return;
      const t22 = this.grid[2]?.[2];
      const t32 = this.grid[2]?.[3];
      const t43 = this.grid[3]?.[4];
      if (this.tutorialStep === 0 && t22 && t22.kind === "pipe" && (t22.rotation === 0 || t22.rotation === 2)) {
        this.tutorialStep = 1;
        this.queueConcept("e2ee");
      }
      if (this.tutorialStep === 1 && t32 && t32.kind === "e2ee") {
        this.tutorialStep = 2;
      }
      if (this.tutorialStep === 2 && t43 && t43.kind === "pipe" && t43.rotation === 3) {
        this.tutorialStep = 3;
        this.addFloatingText(4, 3, "CIRCUIT SECURED!", "#34d399");
        this.cb.onSfx("encrypt", 1.2);
      }
    }
    step(dt) {
      const clamped = Math.min(dt, 0.05);
      this.elapsed += clamped;
      if (this.screen === "title") {
        for (const tp of this.titlePackets) {
          tp.x += tp.speed * clamped;
          if (tp.x > 1.05) tp.x = -0.05;
        }
        return;
      }
      if (this.screen !== "playing" || this.paused || this.activeConcept) {
        return;
      }
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          const t = this.grid[y][x];
          if (t.pulse > 0) t.pulse = Math.max(0, t.pulse - clamped * 2.4);
          if (t.quarantineTimer > 0) {
            t.quarantineTimer = Math.max(0, t.quarantineTimer - clamped);
            if (t.quarantineTimer === 0) {
              this.addFloatingText(x, y, "NODE CLEAN", "#34d399");
            }
          }
          if (t.breached && t.quarantineTimer <= 0) {
            this.breachRisk = Math.min(100, this.breachRisk + clamped * 3.4);
            t.breachTimer += clamped;
            if (t.breachTimer >= 4.2) {
              t.breachTimer = 0;
              this.spreadBreachFrom(x, y);
            }
          }
        }
      }
      this.spawnTimer -= clamped;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = this.level.spawnInterval;
        this.spawnPacketsFromSources();
      }
      this.updatePackets(clamped);
      if (this.level.warrantInterval > 0 && this.warrantsFulfilled < this.level.targetWarrants) {
        const activeWarrant = this.warrants.find((w) => !w.fulfilled && !w.expired);
        if (!activeWarrant) {
          this.warrantTimer -= clamped;
          if (this.warrantTimer <= 0) {
            this.warrantTimer = this.level.warrantInterval;
            this.spawnWarrant();
          }
        }
      }
      for (const w of this.warrants) {
        if (!w.fulfilled && !w.expired) {
          w.timeLeft = Math.max(0, w.timeLeft - clamped);
          if (w.timeLeft <= 0) {
            w.expired = true;
            this.breachRisk = Math.min(100, this.breachRisk + 6);
            this.addFloatingText(this.cols / 2, 0.4, `WARRANT ${w.code} EXPIRED`, "#f59e0b");
          }
        }
      }
      if (this.level.interceptorInterval > 0) {
        this.interceptorTimer -= clamped;
        if (this.interceptorTimer <= 0) {
          this.interceptorTimer = this.level.interceptorInterval;
          this.spawnInterceptor();
        }
      }
      this.updateInterceptors(clamped);
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.age += clamped;
        ft.y -= clamped * 0.45;
        if (ft.age >= ft.duration) this.floatingTexts.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.age += clamped;
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        if (p.age >= p.life) this.particles.splice(i, 1);
      }
      if (this.breachRisk >= 100) {
        this.screen = "gameover";
        this.outcome = "loss";
        this.cb.onSfx("fail");
        this.cb.onStateChange();
        return;
      }
      if (this.delivered >= this.level.targetDeliveries && this.warrantsFulfilled >= this.level.targetWarrants) {
        this.screen = "gameover";
        this.outcome = "win";
        this.score += 300;
        this.cb.onSfx("win");
        this.cb.onLevelComplete(this.level.id, this.score);
        this.cb.onStateChange();
      }
    }
    spawnPacketsFromSources() {
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          const t = this.grid[y][x];
          if (t.kind !== "source" || !t.stream) continue;
          const dir = t.rotation;
          const nx = x + DIR_DX[dir];
          const ny = y + DIR_DY[dir];
          if (nx < 0 || nx >= this.cols || ny < 0 || ny >= this.rows) continue;
          const nextTile = this.grid[ny][nx];
          const opp = OPPOSITE_DIR[dir];
          if (!getTilePorts(nextTile).includes(opp)) continue;
          this.packets.push({
            id: this.nextId++,
            stream: t.stream,
            security: "plaintext",
            warrantChecked: false,
            tileX: nx,
            tileY: ny,
            prevX: x,
            prevY: y,
            fromDir: opp,
            toDir: this.pickExitDir(nextTile, opp, t.stream),
            progress: 0,
            speed: 1.45,
            alive: true
          });
        }
      }
    }
    pickExitDir(tile, enterDir, stream) {
      const ports = getTilePorts(tile).filter((d) => d !== enterDir);
      if (ports.length === 0) return enterDir;
      if (ports.length === 1) return ports[0];
      let destX = this.cols - 1;
      let destY = tile.y;
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          const c = this.grid[y][x];
          if (c.kind === "dest" && c.stream === stream) {
            destX = x;
            destY = y;
          }
        }
      }
      let bestDir = ports[0];
      let bestScore = -9999;
      for (const d of ports) {
        const nx = tile.x + DIR_DX[d];
        const ny = tile.y + DIR_DY[d];
        if (nx < 0 || nx >= this.cols || ny < 0 || ny >= this.rows) continue;
        const nb = this.grid[ny][nx];
        const connected = getTilePorts(nb).includes(OPPOSITE_DIR[d]);
        const dist = Math.abs(destX - nx) + Math.abs(destY - ny);
        const score = (connected ? 100 : -100) - dist * 5 + (nb.kind === "dest" && nb.stream === stream ? 200 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestDir = d;
        }
      }
      return bestDir;
    }
    updatePackets(dt) {
      for (let i = this.packets.length - 1; i >= 0; i--) {
        const pkt = this.packets[i];
        if (!pkt.alive) {
          this.packets.splice(i, 1);
          continue;
        }
        const tile = this.grid[pkt.tileY]?.[pkt.tileX];
        if (!tile || tile.quarantineTimer > 0) {
          pkt.alive = false;
          this.spawnParticles(pkt.tileX, pkt.tileY, "#22d3ee", 4);
          continue;
        }
        const prevProg = pkt.progress;
        pkt.progress += pkt.speed * dt;
        if (prevProg < 0.5 && pkt.progress >= 0.5) {
          this.applyMidTileEffect(pkt, tile);
        }
        if (pkt.progress >= 1) {
          if (tile.kind === "dest") {
            this.handlePacketDelivery(pkt, tile);
            pkt.alive = false;
            continue;
          }
          const nx = pkt.tileX + DIR_DX[pkt.toDir];
          const ny = pkt.tileY + DIR_DY[pkt.toDir];
          const opp = OPPOSITE_DIR[pkt.toDir];
          const nextTile = this.grid[ny]?.[nx];
          if (!nextTile || !getTilePorts(nextTile).includes(opp)) {
            pkt.alive = false;
            this.spawnParticles(pkt.tileX, pkt.tileY, "#f59e0b", 5);
            continue;
          }
          pkt.prevX = pkt.tileX;
          pkt.prevY = pkt.tileY;
          pkt.tileX = nx;
          pkt.tileY = ny;
          pkt.fromDir = opp;
          pkt.toDir = this.pickExitDir(nextTile, opp, pkt.stream);
          pkt.progress -= 1;
        }
      }
    }
    applyMidTileEffect(pkt, tile) {
      if (tile.kind === "e2ee") {
        if (pkt.security !== "encrypted") {
          pkt.security = "encrypted";
          tile.pulse = 0.7;
          this.cb.onSfx("encrypt", 1.05);
        }
      } else if (tile.kind === "backdoor") {
        pkt.security = "backdoored";
        tile.pulse = 0.85;
        this.tryFulfillWarrant(pkt.stream, tile.x, tile.y, true);
        tile.anomaly = Math.min(1, tile.anomaly + 0.38);
        if (tile.anomaly >= 0.95 && !tile.breached) {
          this.triggerBreach(tile.x, tile.y, "BACKDOOR EXPLOITED!");
        }
      } else if (tile.kind === "warrant") {
        pkt.warrantChecked = true;
        tile.pulse = 0.75;
        this.tryFulfillWarrant(pkt.stream, tile.x, tile.y, false);
      }
      if (tile.breached && pkt.security !== "encrypted") {
        this.breachRisk = Math.min(100, this.breachRisk + 5);
        this.addFloatingText(tile.x, tile.y, "DATA STOLEN!", "#fb7185");
        this.spawnParticles(tile.x, tile.y, "#fb7185", 8);
        pkt.alive = false;
      }
    }
    tryFulfillWarrant(stream, x, y, viaBackdoor) {
      const active = this.warrants.find((w) => !w.fulfilled && !w.expired && w.stream === stream);
      if (!active) return;
      active.fulfilled = true;
      this.warrantsFulfilled++;
      if (viaBackdoor) {
        this.score += 50;
        this.addFloatingText(x, y, "WARRANT VIA BACKDOOR (RISKY)", "#f97316");
        this.cb.onSfx("backdoor");
      } else {
        this.score += 180;
        this.addFloatingText(x, y, `WARRANT ${active.code} VERIFIED`, "#38bdf8");
        this.spawnParticles(x, y, "#38bdf8", 12);
        this.cb.onSfx("warrant");
      }
      this.cb.onStateChange();
    }
    handlePacketDelivery(pkt, tile) {
      if (tile.stream && tile.stream !== pkt.stream) {
        this.addFloatingText(tile.x, tile.y, "WRONG HUB", "#f59e0b");
        return;
      }
      this.delivered++;
      if (pkt.security === "encrypted") {
        this.encryptedDelivered++;
        this.score += 100;
        this.breachRisk = Math.max(0, this.breachRisk - 1.5);
        this.addFloatingText(tile.x, tile.y, "+100 E2EE", "#34d399");
        this.spawnParticles(tile.x, tile.y, "#34d399", 10);
        this.cb.onSfx("deliver", 1.1);
      } else if (pkt.security === "backdoored") {
        this.score += 30;
        this.breachRisk = Math.min(100, this.breachRisk + 4);
        this.addFloatingText(tile.x, tile.y, "BACKDOOR LEAK", "#f97316");
        this.spawnParticles(tile.x, tile.y, "#f97316", 8);
        this.cb.onSfx("deliver", 0.8);
      } else {
        this.score += 45;
        this.addFloatingText(tile.x, tile.y, "+45 PLAINTEXT", "#fbbf24");
        this.spawnParticles(tile.x, tile.y, "#fbbf24", 7);
        this.cb.onSfx("deliver", 0.95);
      }
      this.cb.onStateChange();
    }
    spawnWarrant() {
      const streams = /* @__PURE__ */ new Set();
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          const s = this.grid[y][x].stream;
          if (this.grid[y][x].kind === "source" && s) streams.add(s);
        }
      }
      const list = Array.from(streams);
      if (list.length === 0) return;
      const stream = list[this.warrantSeq % list.length];
      const code = `#${this.warrantSeq++}`;
      const descMap = {
        chat: "Verify single-account harassment metadata",
        bank: "Audit flagged wire-transfer metadata",
        medical: "Verify authorized emergency record request"
      };
      this.warrants.push({
        id: this.nextId++,
        code,
        stream,
        description: descMap[stream],
        timeLeft: 26,
        maxTime: 26,
        fulfilled: false,
        expired: false
      });
      this.cb.onSfx("warrant", 0.95);
      this.queueConcept("warrant");
      this.cb.onStateChange();
    }
    spawnInterceptor() {
      const backdoors = [];
      const exposedPipes = [];
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          const t = this.grid[y][x];
          if (t.quarantineTimer > 0 || t.breached) continue;
          if (t.kind === "backdoor") backdoors.push(t);
          else if (t.kind === "pipe") exposedPipes.push(t);
        }
      }
      let target = null;
      if (backdoors.length > 0) {
        target = backdoors[Math.floor(Math.random() * backdoors.length)];
      } else if (exposedPipes.length > 0) {
        const plaintextPipe = exposedPipes.find(
          (p) => this.packets.some((pk) => pk.tileX === p.x && pk.tileY === p.y && pk.security !== "encrypted")
        );
        target = plaintextPipe ?? exposedPipes[Math.floor(Math.random() * exposedPipes.length)];
      }
      if (!target) return;
      this.interceptors.push({
        id: this.nextId++,
        tileX: target.x,
        tileY: target.y,
        targetX: target.x,
        targetY: target.y,
        progress: 0,
        state: "sniffing",
        timer: 0,
        pulse: 0
      });
      this.queueConcept("interceptor");
      if (this.level.availableTools.includes("flag")) {
        this.queueConcept("pattern_flag");
      }
      this.cb.onSfx("alert", 0.85);
      this.cb.onStateChange();
    }
    updateInterceptors(dt) {
      for (let i = this.interceptors.length - 1; i >= 0; i--) {
        const ic = this.interceptors[i];
        if (ic.state === "neutralized") {
          this.interceptors.splice(i, 1);
          continue;
        }
        ic.pulse += dt * 4;
        const tile = this.grid[ic.tileY]?.[ic.tileX];
        if (!tile || tile.kind === "empty" || tile.quarantineTimer > 0) {
          ic.state = "neutralized";
          continue;
        }
        if (tile.kind === "e2ee") {
          this.addFloatingText(tile.x, tile.y, "BLOCKED BY E2EE!", "#10b981");
          this.spawnParticles(tile.x, tile.y, "#10b981", 10);
          ic.state = "neutralized";
          continue;
        }
        if (tile.flagged) {
          this.addFloatingText(tile.x, tile.y, "FLAG CAUGHT INTRUDER!", "#c084fc");
          this.score += 80;
          ic.state = "neutralized";
          continue;
        }
        const nearbyEncrypted = this.packets.some(
          (p) => p.tileX === tile.x && p.tileY === tile.y && p.security === "encrypted"
        );
        if (nearbyEncrypted && tile.kind !== "backdoor") {
          ic.timer += dt * 0.25;
          if (ic.timer > 3.5) {
            this.addFloatingText(tile.x, tile.y, "E2EE RESISTED SNIFF", "#34d399");
            ic.state = "neutralized";
          }
          continue;
        }
        const rate = tile.kind === "backdoor" ? 0.32 : 0.17;
        tile.anomaly = Math.min(1, tile.anomaly + dt * rate);
        if (tile.anomaly >= 1 && !tile.breached) {
          this.triggerBreach(
            tile.x,
            tile.y,
            tile.kind === "backdoor" ? "BACKDOOR EXPLOITED!" : "PIPE BREACHED!"
          );
          ic.state = "exploiting";
        }
      }
    }
    triggerBreach(x, y, label) {
      const tile = this.grid[y]?.[x];
      if (!tile || tile.quarantineTimer > 0) return;
      tile.breached = true;
      tile.breachTimer = 0;
      tile.pulse = 1;
      this.breachRisk = Math.min(100, this.breachRisk + 14);
      this.addFloatingText(x, y, label, "#fb7185");
      this.spawnParticles(x, y, "#e11d48", 16);
      this.cb.onSfx("breach");
      if (this.level.availableTools.includes("quarantine")) {
        this.queueConcept("quarantine");
      }
      this.cb.onStateChange();
    }
    spreadBreachFrom(x, y) {
      const tile = this.grid[y]?.[x];
      if (!tile) return;
      const ports = getTilePorts(tile);
      for (const d of ports) {
        const nx = x + DIR_DX[d];
        const ny = y + DIR_DY[d];
        const nb = this.grid[ny]?.[nx];
        if (!nb || nb.locked || nb.kind === "empty" || nb.breached || nb.quarantineTimer > 0) continue;
        if (nb.kind === "e2ee") {
          this.addFloatingText(nx, ny, "E2EE HALTED SPREAD", "#10b981");
          continue;
        }
        if (getTilePorts(nb).includes(OPPOSITE_DIR[d])) {
          this.triggerBreach(nx, ny, "BREACH SPREAD!");
          return;
        }
      }
    }
    addFloatingText(x, y, text, color) {
      this.floatingTexts.push({
        id: this.nextId++,
        x,
        y,
        text,
        color,
        age: 0,
        duration: 1.5
      });
    }
    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 0.8 + Math.random() * 1.4;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color,
          size: 2.5 + Math.random() * 2.5,
          age: 0,
          life: 0.45 + Math.random() * 0.25
        });
      }
    }
    getActiveTutorialStep() {
      if (!this.level.hasTutorial || this.tutorialStep >= LEVEL_1_TUTORIAL.length) return null;
      return LEVEL_1_TUTORIAL[this.tutorialStep];
    }
    getSnapshot() {
      const lives = Math.max(0, Math.ceil((100 - this.breachRisk) / 20));
      return {
        screen: this.screen,
        outcome: this.outcome,
        level: this.level.id,
        levelName: this.level.name,
        score: Math.round(this.score),
        lives,
        delivered: this.delivered,
        encryptedDelivered: this.encryptedDelivered,
        targetDeliveries: this.level.targetDeliveries,
        warrantsFulfilled: this.warrantsFulfilled,
        targetWarrants: this.level.targetWarrants,
        breachRisk: Math.round(this.breachRisk),
        activeTool: this.activeTool,
        paused: this.paused,
        activeConcept: this.activeConcept,
        tutorialStep: this.tutorialStep,
        player: {
          x: this.selectedTile?.x ?? 0,
          y: this.selectedTile?.y ?? 0,
          selectedTile: this.selectedTile
        }
      };
    }
  };

  // src/renderer.ts
  var STREAM_COLORS = {
    chat: "#34d399",
    bank: "#38bdf8",
    medical: "#a78bfa"
  };
  var STREAM_SHORT = {
    chat: "CHAT",
    bank: "BANK",
    medical: "MED"
  };
  var CircuitRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    metrics = { originX: 0, originY: 0, cellSize: 64, boardW: 0, boardH: 0 };
    hoverTile = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
    }
    resize(width, height) {
      this.width = Math.max(320, width);
      this.height = Math.max(300, height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    computeMetrics(cols, rows) {
      const isPortrait = this.height > this.width;
      const isShortLandscape = !isPortrait && this.height < 460;
      const topSafe = isPortrait ? 142 : isShortLandscape ? 104 : 114;
      const bottomSafe = isPortrait ? 132 : isShortLandscape ? 82 : 96;
      const sideSafe = isPortrait ? 14 : 32;
      const availW = Math.max(220, this.width - sideSafe * 2);
      const availH = Math.max(150, this.height - topSafe - bottomSafe);
      const cellSize = Math.floor(Math.min(availW / cols, availH / rows, 92));
      const boardW = cellSize * cols;
      const boardH = cellSize * rows;
      const originX = Math.floor((this.width - boardW) / 2);
      const originY = Math.floor(topSafe + (availH - boardH) / 2);
      this.metrics = { originX, originY, cellSize, boardW, boardH };
      return this.metrics;
    }
    screenToGrid(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const { originX, originY, cellSize, boardW, boardH } = this.metrics;
      if (px < originX || py < originY || px >= originX + boardW || py >= originY + boardH) {
        return null;
      }
      return {
        x: Math.floor((px - originX) / cellSize),
        y: Math.floor((py - originY) / cellSize)
      };
    }
    render(sim) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx, sim.elapsed);
      if (sim.screen === "title") {
        this.drawTitleCircuit(ctx, sim);
        ctx.restore();
        return;
      }
      const m = this.computeMetrics(sim.cols, sim.rows);
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.strokeStyle = "rgba(52, 211, 153, 0.28)";
      ctx.lineWidth = 2;
      this.roundRect(ctx, m.originX - 10, m.originY - 10, m.boardW + 20, m.boardH + 20, 14);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      for (let y = 0; y < sim.rows; y++) {
        for (let x = 0; x < sim.cols; x++) {
          this.drawTile(ctx, sim, sim.grid[y][x], m);
        }
      }
      for (const pkt of sim.packets) {
        this.drawPacket(ctx, pkt, m);
      }
      for (const ic of sim.interceptors) {
        this.drawInterceptor(ctx, ic.tileX, ic.tileY, ic.pulse, m);
      }
      const tut = sim.getActiveTutorialStep();
      if (tut?.highlightTile) {
        this.drawTutorialSpotlight(ctx, tut.highlightTile.x, tut.highlightTile.y, sim.elapsed, m);
      }
      for (const p of sim.particles) {
        const alpha = Math.max(0, 1 - p.age / p.life);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(
          m.originX + (p.x + 0.5) * m.cellSize,
          m.originY + (p.y + 0.5) * m.cellSize,
          p.size,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }
      for (const ft of sim.floatingTexts) {
        const alpha = Math.max(0, 1 - ft.age / ft.duration);
        const fx = m.originX + (ft.x + 0.5) * m.cellSize;
        const fy = m.originY + (ft.y + 0.25) * m.cellSize;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `700 ${Math.max(12, Math.floor(m.cellSize * 0.2))}px "Chakra Petch", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(15, 23, 42, 0.92)";
        ctx.strokeText(ft.text, fx, fy);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, fx, fy);
        ctx.restore();
      }
      ctx.restore();
    }
    drawBackdrop(ctx, time) {
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.42,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.85
      );
      grad.addColorStop(0, "#16253b");
      grad.addColorStop(1, "#0b1220");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      const step = 36;
      ctx.fillStyle = "rgba(52, 211, 153, 0.08)";
      for (let y = step / 2; y < this.height; y += step) {
        for (let x = step / 2; x < this.width; x += step) {
          ctx.fillRect(x - 1, y - 1, 2, 2);
        }
      }
      const scanY = time * 28 % (this.height + 160) - 80;
      const scanGrad = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
      scanGrad.addColorStop(0, "rgba(16, 185, 129, 0)");
      scanGrad.addColorStop(0.5, "rgba(16, 185, 129, 0.04)");
      scanGrad.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 60, this.width, 120);
    }
    drawTitleCircuit(ctx, sim) {
      const rows = 6;
      const spacing = this.height / (rows + 1);
      ctx.save();
      for (let r = 0; r < rows; r++) {
        const y = spacing * (r + 1);
        ctx.strokeStyle = "rgba(16, 185, 129, 0.16)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        const kinkX = this.width * (0.22 + r % 3 * 0.25);
        ctx.lineTo(kinkX, y);
        ctx.lineTo(kinkX + 32, y + (r % 2 === 0 ? -18 : 18));
        ctx.lineTo(this.width, y + (r % 2 === 0 ? -18 : 18));
        ctx.stroke();
      }
      for (const tp of sim.titlePackets) {
        const baseY = spacing * (tp.row + 1);
        const px = tp.x * this.width;
        const kinkX = this.width * (0.22 + tp.row % 3 * 0.25);
        let py = baseY;
        if (px > kinkX + 32) {
          py = baseY + (tp.row % 2 === 0 ? -18 : 18);
        } else if (px > kinkX) {
          const t = (px - kinkX) / 32;
          py = baseY + t * (tp.row % 2 === 0 ? -18 : 18);
        }
        ctx.fillStyle = tp.encrypted ? "#10b981" : "#f59e0b";
        ctx.shadowColor = tp.encrypted ? "#10b981" : "#f59e0b";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawTile(ctx, sim, tile, m) {
      const px = m.originX + tile.x * m.cellSize;
      const py = m.originY + tile.y * m.cellSize;
      const s = m.cellSize;
      const cx = px + s / 2;
      const cy = py + s / 2;
      const pad = 3;
      const isHover = this.hoverTile?.x === tile.x && this.hoverTile?.y === tile.y;
      ctx.save();
      let fill = "#162133";
      let stroke = "#25354d";
      if (tile.kind === "blocked") {
        fill = "#0f172a";
        stroke = "#1e293b";
      } else if (tile.breached) {
        fill = "rgba(159, 18, 57, 0.42)";
        stroke = "#fb7185";
      } else if (tile.quarantineTimer > 0) {
        fill = "rgba(14, 116, 144, 0.32)";
        stroke = "#22d3ee";
      } else if (tile.kind === "e2ee") {
        fill = "rgba(6, 78, 59, 0.45)";
        stroke = "#10b981";
      } else if (tile.kind === "warrant") {
        fill = "rgba(12, 74, 110, 0.45)";
        stroke = "#38bdf8";
      } else if (tile.kind === "backdoor") {
        fill = "rgba(124, 45, 18, 0.48)";
        stroke = "#f97316";
      } else if (tile.kind === "source" || tile.kind === "dest") {
        fill = "#1e293b";
        stroke = tile.stream ? STREAM_COLORS[tile.stream] : "#34d399";
      }
      if (isHover && !tile.locked) {
        stroke = "#34d399";
      }
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = isHover || tile.breached ? 2 : 1.2;
      this.roundRect(ctx, px + pad, py + pad, s - pad * 2, s - pad * 2, 8);
      ctx.fill();
      ctx.stroke();
      if (tile.pulse > 0.05) {
        ctx.strokeStyle = `rgba(52, 211, 153, ${tile.pulse * 0.7})`;
        ctx.lineWidth = 2.5;
        this.roundRect(ctx, px + pad, py + pad, s - pad * 2, s - pad * 2, 8);
        ctx.stroke();
      }
      if (tile.kind === "blocked") {
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + 10, py + 10);
        ctx.lineTo(px + s - 10, py + s - 10);
        ctx.moveTo(px + s - 10, py + 10);
        ctx.lineTo(px + 10, py + s - 10);
        ctx.stroke();
        ctx.restore();
        return;
      }
      const ports = getTilePorts(tile);
      if (ports.length > 0) {
        this.drawPipeConduit(ctx, tile, ports, px, py, s);
      }
      if (tile.kind === "source" || tile.kind === "dest") {
        this.drawEndpointBadge(ctx, tile, cx, cy, s);
      } else if (tile.kind === "e2ee") {
        this.drawPadlockIcon(ctx, cx, cy, s * 0.24, "#34d399", true);
      } else if (tile.kind === "warrant") {
        this.drawWarrantSeal(ctx, cx, cy, s * 0.24);
      } else if (tile.kind === "backdoor") {
        this.drawBackdoorIcon(ctx, cx, cy, s * 0.24, sim.elapsed);
      }
      if (tile.anomaly > 0.12 && !tile.breached && tile.quarantineTimer <= 0) {
        const glow = 0.25 + 0.35 * Math.sin(sim.elapsed * 9);
        ctx.strokeStyle = `rgba(192, 132, 252, ${glow + tile.anomaly * 0.4})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        this.roundRect(ctx, px + 5, py + 5, s - 10, s - 10, 6);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (tile.flagged) {
        ctx.fillStyle = "#c084fc";
        ctx.beginPath();
        ctx.arc(px + s - 11, py + 11, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (tile.quarantineTimer > 0) {
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.32, -Math.PI / 2, -Math.PI / 2 + tile.quarantineTimer / 3.2 * Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#cffafe";
        ctx.font = `700 ${Math.max(10, Math.floor(s * 0.16))}px "Space Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("SEALED", cx, cy);
      }
      ctx.restore();
    }
    drawPipeConduit(ctx, tile, ports, px, py, s) {
      const cx = px + s / 2;
      const cy = py + s / 2;
      const outerW = Math.max(10, s * 0.26);
      const innerW = Math.max(4, s * 0.1);
      const traceColor = tile.breached ? "#fb7185" : tile.kind === "backdoor" ? "#f97316" : tile.kind === "e2ee" ? "#10b981" : tile.kind === "warrant" ? "#38bdf8" : "#34d399";
      ctx.strokeStyle = "#2c415e";
      ctx.lineWidth = outerW;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (const d of ports) {
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + DIR_DX[d] * (s / 2), cy + DIR_DY[d] * (s / 2));
      }
      ctx.stroke();
      ctx.strokeStyle = traceColor;
      ctx.lineWidth = innerW;
      ctx.beginPath();
      for (const d of ports) {
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + DIR_DX[d] * (s / 2), cy + DIR_DY[d] * (s / 2));
      }
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = traceColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(5, s * 0.11), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    drawEndpointBadge(ctx, tile, cx, cy, s) {
      const col = tile.stream ? STREAM_COLORS[tile.stream] : "#34d399";
      const r = s * 0.3;
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const tag = tile.stream ? STREAM_SHORT[tile.stream] : "HUB";
      ctx.fillStyle = col;
      ctx.font = `700 ${Math.max(10, Math.floor(s * 0.17))}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, cx, cy - s * 0.04);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 ${Math.max(8, Math.floor(s * 0.12))}px "Space Mono", monospace`;
      ctx.fillText(tile.kind === "source" ? "SRC" : "DST", cx, cy + s * 0.14);
    }
    drawPadlockIcon(ctx, cx, cy, r, color, locked) {
      ctx.save();
      ctx.fillStyle = "#064e3b";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.25, r * 0.42, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = color;
      this.roundRect(ctx, cx - r * 0.52, cy - r * 0.18, r * 1.04, r * 0.85, 3);
      ctx.fill();
      if (locked) {
        ctx.fillStyle = "#064e3b";
        ctx.beginPath();
        ctx.arc(cx, cy + r * 0.22, r * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawWarrantSeal(ctx, cx, cy, r) {
      ctx.save();
      ctx.fillStyle = "#0c4a6e";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx - r * 0.15, cy - r * 0.15, r * 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.14, cy + r * 0.14);
      ctx.lineTo(cx + r * 0.52, cy + r * 0.52);
      ctx.stroke();
      ctx.restore();
    }
    drawBackdoorIcon(ctx, cx, cy, r, time) {
      ctx.save();
      const pulse = 0.85 + 0.15 * Math.sin(time * 6);
      ctx.fillStyle = "#7c2d12";
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.15 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#fed7aa";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx - r * 0.35, cy, r * 0.28, 0, Math.PI * 2);
      ctx.moveTo(cx - r * 0.05, cy);
      ctx.lineTo(cx + r * 0.58, cy);
      ctx.moveTo(cx + r * 0.35, cy);
      ctx.lineTo(cx + r * 0.35, cy + r * 0.3);
      ctx.moveTo(cx + r * 0.55, cy);
      ctx.lineTo(cx + r * 0.55, cy + r * 0.25);
      ctx.stroke();
      ctx.restore();
    }
    drawPacket(ctx, pkt, m) {
      const s = m.cellSize;
      const cx = m.originX + (pkt.tileX + 0.5) * s;
      const cy = m.originY + (pkt.tileY + 0.5) * s;
      let x = cx;
      let y = cy;
      if (pkt.progress < 0.5) {
        const t = pkt.progress * 2;
        const sx = cx + DIR_DX[pkt.fromDir] * (s / 2);
        const sy = cy + DIR_DY[pkt.fromDir] * (s / 2);
        x = sx + (cx - sx) * t;
        y = sy + (cy - sy) * t;
      } else {
        const t = (pkt.progress - 0.5) * 2;
        const ex = cx + DIR_DX[pkt.toDir] * (s / 2);
        const ey = cy + DIR_DY[pkt.toDir] * (s / 2);
        x = cx + (ex - cx) * t;
        y = cy + (ey - cy) * t;
      }
      const color = pkt.security === "encrypted" ? "#10b981" : pkt.security === "backdoored" ? "#f97316" : "#fbbf24";
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = color;
      const r = Math.max(5.5, s * 0.13);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawInterceptor(ctx, gx, gy, pulse, m) {
      const s = m.cellSize;
      const cx = m.originX + (gx + 0.5) * s;
      const cy = m.originY + (gy + 0.5) * s;
      const r = s * (0.28 + 0.04 * Math.sin(pulse));
      ctx.save();
      ctx.strokeStyle = "#fb7185";
      ctx.fillStyle = "rgba(225, 29, 72, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = Math.PI * 2 * i / 8 + pulse * 0.25;
        const rad = i % 2 === 0 ? r * 1.15 : r * 0.62;
        const vx = cx + Math.cos(ang) * rad;
        const vy = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff1f2";
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawTutorialSpotlight(ctx, gx, gy, time, m) {
      const px = m.originX + gx * m.cellSize;
      const py = m.originY + gy * m.cellSize;
      const s = m.cellSize;
      const expand = 3 + Math.sin(time * 6) * 3;
      ctx.save();
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#34d399";
      ctx.shadowBlur = 14;
      this.roundRect(ctx, px - expand, py - expand, s + expand * 2, s + expand * 2, 10);
      ctx.stroke();
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  };

  // src/main.ts
  var SAVE_KEY = "cipher_circuit_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 1,
    highScore: 0,
    completedLevels: [],
    seenConcepts: []
  };
  var TOOL_META = {
    rotate: { label: "Rotate", glyph: "\u27F3" },
    pipe_straight: { label: "Straight", glyph: "\u2501" },
    pipe_corner: { label: "Corner", glyph: "\u2517" },
    pipe_tee: { label: "T-Pipe", glyph: "\u2533" },
    e2ee: { label: "E2EE Lock", glyph: "\u{1F512}" },
    warrant: { label: "Warrant", glyph: "\u2696" },
    backdoor: { label: "Backdoor", glyph: "\u{1F5DD}" },
    flag: { label: "Flag", glyph: "\u2691" },
    quarantine: { label: "Quarantine", glyph: "\u{1F6E1}" }
  };
  var isTouchDevice = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  var CipherCircuitApp = class {
    canvas;
    renderer;
    audio;
    sim;
    saveData = structuredClone(DEFAULT_SAVE);
    selectedStartLevel = 0;
    rafId = 0;
    lastTime = 0;
    gamepadCooldown = 0;
    // DOM elements
    titleOverlay = document.getElementById("title-overlay");
    startBtn = document.getElementById("start-btn");
    levelPicker = document.getElementById("level-picker");
    hudLayer = document.getElementById("hud-layer");
    hudLevelNum = document.getElementById("hud-level-num");
    hudLevelName = document.getElementById("hud-level-name");
    hudDelivered = document.getElementById("hud-delivered");
    hudWarrantPill = document.getElementById("hud-warrant-pill");
    hudWarrants = document.getElementById("hud-warrants");
    hudBreachFill = document.getElementById("hud-breach-fill");
    hudBreachText = document.getElementById("hud-breach-text");
    hudScore = document.getElementById("hud-score");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    btnRestart = document.getElementById("btn-restart");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialTitle = document.getElementById("tutorial-title");
    tutorialText = document.getElementById("tutorial-text");
    warrantBanner = document.getElementById("warrant-banner");
    warrantCode = document.getElementById("warrant-code");
    warrantDesc = document.getElementById("warrant-desc");
    warrantTimer = document.getElementById("warrant-timer");
    toolDock = document.getElementById("tool-dock");
    conceptModal = document.getElementById("concept-modal");
    conceptBadge = document.getElementById("concept-badge");
    conceptTitle = document.getElementById("concept-title");
    conceptSummary = document.getElementById("concept-summary");
    conceptRealworld = document.getElementById("concept-realworld");
    conceptTip = document.getElementById("concept-tip");
    conceptOkBtn = document.getElementById("concept-ok-btn");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    glossaryCloseBtn = document.getElementById("glossary-close-btn");
    resultModal = document.getElementById("result-modal");
    resultBadge = document.getElementById("result-badge");
    resultTitle = document.getElementById("result-title");
    resultTakeaway = document.getElementById("result-takeaway");
    resDelivered = document.getElementById("res-delivered");
    resE2ee = document.getElementById("res-e2ee");
    resScore = document.getElementById("res-score");
    resultRetryBtn = document.getElementById("result-retry-btn");
    resultNextBtn = document.getElementById("result-next-btn");
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.renderer = new CircuitRenderer(this.canvas);
      this.audio = new GameAudio();
      this.sim = new CipherSim({
        onSfx: (key, rate) => this.audio.play(key, rate),
        onConceptTrigger: (id) => this.showConceptModal(id),
        onStateChange: () => this.syncUI(),
        onLevelComplete: (levelId, score) => this.handleLevelComplete(levelId, score)
      });
      this.bindEvents();
      this.handleResize();
      this.renderLevelPicker();
      this.registerWindowHandle();
    }
    async init() {
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => void 0);
      }
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      this.saveData = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw && typeof raw === "object" ? raw : {},
        unlockedLevel: Number.isFinite(raw?.unlockedLevel) ? Math.max(1, raw.unlockedLevel) : 1,
        highScore: Number.isFinite(raw?.highScore) ? Math.max(0, raw.highScore) : 0,
        completedLevels: Array.isArray(raw?.completedLevels) ? raw.completedLevels : [],
        seenConcepts: Array.isArray(raw?.seenConcepts) ? raw.seenConcepts : []
      };
      this.sim.setSeenConcepts(this.saveData.seenConcepts);
      this.renderLevelPicker();
      void this.audio.init();
      this.updateMuteIcon();
      registerAutoSave(() => ({ [SAVE_KEY]: this.buildSaveSnapshot() }), { intervalMs: 12e3 });
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        unlockedLevel: this.saveData.unlockedLevel,
        highScore: Math.max(this.saveData.highScore, Math.round(this.sim.score)),
        completedLevels: this.saveData.completedLevels,
        seenConcepts: this.sim.getSeenConcepts()
      };
    }
    handleLevelComplete(levelId, score) {
      if (!this.saveData.completedLevels.includes(levelId)) {
        this.saveData.completedLevels.push(levelId);
      }
      this.saveData.unlockedLevel = Math.max(
        this.saveData.unlockedLevel,
        Math.min(LEVELS.length, levelId + 1)
      );
      this.saveData.highScore = Math.max(this.saveData.highScore, Math.round(score));
      void saveState(SAVE_KEY, this.buildSaveSnapshot());
    }
    bindEvents() {
      window.addEventListener("resize", () => this.handleResize());
      this.startBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui");
        this.startLevel(this.selectedStartLevel);
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        if (this.sim.screen !== "playing" || this.sim.activeConcept) return;
        const cell = this.renderer.screenToGrid(e.clientX, e.clientY);
        if (cell) {
          this.sim.clickTile(cell.x, cell.y);
          if (navigator.vibrate) navigator.vibrate(10);
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (this.sim.screen !== "playing") {
          this.renderer.hoverTile = null;
          return;
        }
        this.renderer.hoverTile = this.renderer.screenToGrid(e.clientX, e.clientY);
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.renderer.hoverTile = null;
      });
      this.conceptOkBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.dismissConcept();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui");
        this.openGlossary();
      });
      this.glossaryCloseBtn.addEventListener("click", () => {
        this.audio.play("ui");
        this.glossaryModal.classList.add("hidden");
        this.sim.paused = false;
        this.syncUI();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui");
        this.startLevel(this.sim.levelIndex);
      });
      this.resultRetryBtn.addEventListener("click", () => {
        this.audio.play("ui");
        this.startLevel(this.sim.levelIndex);
      });
      this.resultNextBtn.addEventListener("click", () => {
        this.audio.play("ui");
        const nextIdx = (this.sim.levelIndex + 1) % LEVELS.length;
        this.startLevel(nextIdx);
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.updateMuteIcon();
          return;
        }
        if (this.sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startLevel(this.selectedStartLevel);
          return;
        }
        if (this.sim.activeConcept && (e.key === "Enter" || e.key === " " || e.key === "Escape")) {
          e.preventDefault();
          this.sim.dismissConcept();
          return;
        }
        if (!this.glossaryModal.classList.contains("hidden") && e.key === "Escape") {
          this.glossaryModal.classList.add("hidden");
          this.sim.paused = false;
          return;
        }
        if (this.sim.screen !== "playing") return;
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= this.sim.level.availableTools.length) {
          this.sim.selectTool(this.sim.level.availableTools[num - 1]);
          return;
        }
        const cur = this.sim.selectedTile ?? { x: 1, y: 1 };
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          this.sim.selectedTile = { x: Math.min(this.sim.cols - 1, cur.x + 1), y: cur.y };
          this.renderer.hoverTile = this.sim.selectedTile;
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          this.sim.selectedTile = { x: Math.max(0, cur.x - 1), y: cur.y };
          this.renderer.hoverTile = this.sim.selectedTile;
        } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          this.sim.selectedTile = { x: cur.x, y: Math.min(this.sim.rows - 1, cur.y + 1) };
          this.renderer.hoverTile = this.sim.selectedTile;
        } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          this.sim.selectedTile = { x: cur.x, y: Math.max(0, cur.y - 1) };
          this.renderer.hoverTile = this.sim.selectedTile;
        } else if (e.key === " " || e.key === "Enter" || e.key === "r" || e.key === "R") {
          e.preventDefault();
          this.sim.clickTile(cur.x, cur.y);
        }
      });
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      if (this.gamepadCooldown > 0) return;
      const aPressed = pad.buttons[0]?.pressed;
      if (this.sim.screen === "title" && aPressed) {
        this.gamepadCooldown = 0.25;
        this.audio.unlockAndStartBgm();
        this.startLevel(this.selectedStartLevel);
        return;
      }
      if (this.sim.activeConcept && aPressed) {
        this.gamepadCooldown = 0.25;
        this.sim.dismissConcept();
        return;
      }
      if (this.sim.screen !== "playing") return;
      const cur = this.sim.selectedTile ?? { x: 1, y: 1 };
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      if (ax > 0.5 || pad.buttons[15]?.pressed) {
        this.sim.selectedTile = { x: Math.min(this.sim.cols - 1, cur.x + 1), y: cur.y };
        this.renderer.hoverTile = this.sim.selectedTile;
        this.gamepadCooldown = 0.16;
      } else if (ax < -0.5 || pad.buttons[14]?.pressed) {
        this.sim.selectedTile = { x: Math.max(0, cur.x - 1), y: cur.y };
        this.renderer.hoverTile = this.sim.selectedTile;
        this.gamepadCooldown = 0.16;
      } else if (ay > 0.5 || pad.buttons[13]?.pressed) {
        this.sim.selectedTile = { x: cur.x, y: Math.min(this.sim.rows - 1, cur.y + 1) };
        this.renderer.hoverTile = this.sim.selectedTile;
        this.gamepadCooldown = 0.16;
      } else if (ay < -0.5 || pad.buttons[12]?.pressed) {
        this.sim.selectedTile = { x: cur.x, y: Math.max(0, cur.y - 1) };
        this.renderer.hoverTile = this.sim.selectedTile;
        this.gamepadCooldown = 0.16;
      } else if (aPressed) {
        this.sim.clickTile(cur.x, cur.y);
        this.gamepadCooldown = 0.2;
      }
    }
    renderLevelPicker() {
      this.levelPicker.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `level-chip${idx === this.selectedStartLevel ? " active" : ""}`;
        const done = this.saveData.completedLevels.includes(lvl.id) ? " \u2713" : "";
        btn.textContent = `${lvl.id}. ${lvl.name}${done}`;
        btn.addEventListener("click", () => {
          this.selectedStartLevel = idx;
          this.audio.unlockAndStartBgm();
          this.audio.play("ui");
          this.renderLevelPicker();
        });
        this.levelPicker.appendChild(btn);
      });
    }
    startLevel(index) {
      this.titleOverlay.classList.add("hidden");
      this.resultModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.sim.loadLevel(index, true);
      this.buildToolDock();
      this.syncUI();
    }
    buildToolDock() {
      this.toolDock.innerHTML = "";
      for (const tool of this.sim.level.availableTools) {
        const meta = TOOL_META[tool];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tool-btn";
        btn.dataset.tool = tool;
        btn.innerHTML = `<span class="tool-glyph">${meta.glyph}</span><span>${meta.label}</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.sim.selectTool(tool);
        });
        this.toolDock.appendChild(btn);
      }
    }
    showConceptModal(id) {
      const def = CONCEPTS[id];
      if (!def) return;
      this.conceptBadge.textContent = def.badge;
      this.conceptBadge.style.color = def.accent;
      this.conceptTitle.textContent = def.title;
      this.conceptSummary.textContent = def.summary;
      this.conceptRealworld.textContent = def.realWorld;
      this.conceptTip.textContent = `Tip: ${def.tip}`;
      this.conceptModal.classList.remove("hidden");
    }
    openGlossary() {
      this.sim.paused = true;
      this.glossaryList.innerHTML = "";
      for (const def of Object.values(CONCEPTS)) {
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.innerHTML = `
        <h3 style="color:${def.accent}">${def.title}</h3>
        <p>${def.summary}</p>
        <p style="margin-top:4px;color:#94a3b8;font-size:13px;"><strong>Real world:</strong> ${def.realWorld}</p>
      `;
        this.glossaryList.appendChild(item);
      }
      this.glossaryModal.classList.remove("hidden");
    }
    updateMuteIcon() {
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    syncUI() {
      if (this.sim.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.hudLayer.classList.add("hidden");
        return;
      }
      this.titleOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.hudLevelNum.textContent = `LVL ${this.sim.level.id}`;
      this.hudLevelName.textContent = this.sim.level.name;
      this.hudDelivered.textContent = `${this.sim.delivered} / ${this.sim.level.targetDeliveries}`;
      if (this.sim.level.targetWarrants > 0) {
        this.hudWarrantPill.classList.remove("hidden");
        this.hudWarrants.textContent = `${this.sim.warrantsFulfilled} / ${this.sim.level.targetWarrants}`;
      } else {
        this.hudWarrantPill.classList.add("hidden");
      }
      const risk = Math.round(this.sim.breachRisk);
      this.hudBreachText.textContent = `${risk}%`;
      this.hudBreachFill.style.width = `${risk}%`;
      this.hudBreachFill.style.background = risk >= 65 ? "#fb7185" : risk >= 30 ? "#fbbf24" : "#10b981";
      this.hudScore.textContent = String(Math.round(this.sim.score));
      if (!this.sim.activeConcept) {
        this.conceptModal.classList.add("hidden");
      }
      const tut = this.sim.getActiveTutorialStep();
      if (tut && !this.sim.activeConcept) {
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialTitle.textContent = tut.title.toUpperCase();
        this.tutorialText.textContent = isTouchDevice() ? tut.touchInstruction : tut.instruction;
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      const activeWarrant = this.sim.warrants.find((w) => !w.fulfilled && !w.expired);
      if (activeWarrant && !tut) {
        this.warrantBanner.classList.remove("hidden");
        this.warrantCode.textContent = `TARGETED WARRANT ${activeWarrant.code} (${activeWarrant.stream.toUpperCase()})`;
        this.warrantDesc.textContent = activeWarrant.description;
        this.warrantTimer.textContent = `${Math.ceil(activeWarrant.timeLeft)}s`;
      } else {
        this.warrantBanner.classList.add("hidden");
      }
      const buttons = this.toolDock.querySelectorAll(".tool-btn");
      buttons.forEach((btn) => {
        const t = btn.dataset.tool;
        btn.classList.toggle("active", t === this.sim.activeTool);
        btn.classList.toggle("tool-pulse", Boolean(tut?.highlightTool === t && t !== this.sim.activeTool));
      });
      if (this.sim.screen === "gameover") {
        const won = this.sim.outcome === "win";
        this.resultBadge.textContent = won ? "SCENARIO COMPLETE" : "NETWORK COMPROMISED";
        this.resultBadge.style.color = won ? "#34d399" : "#fb7185";
        this.resultTitle.textContent = won ? `${this.sim.level.name} Secured!` : "Breach Threshold Exceeded";
        const e2eePct = this.sim.delivered > 0 ? Math.round(this.sim.encryptedDelivered / this.sim.delivered * 100) : 0;
        this.resultTakeaway.textContent = won ? "Great architecture! Zero-Knowledge Encryption kept civic data private while targeted warrants and active defenses kept the network safe." : "Universal backdoors and unencrypted pipes let Rogue Interceptors spread breaches. Try replacing backdoors with Zero-Knowledge Locks and using Quarantine quickly!";
        this.resDelivered.textContent = `${this.sim.delivered} / ${this.sim.level.targetDeliveries}`;
        this.resE2ee.textContent = `${e2eePct}%`;
        this.resScore.textContent = String(Math.round(this.sim.score));
        this.resultNextBtn.textContent = this.sim.levelIndex + 1 < LEVELS.length ? "NEXT SCENARIO" : "PLAY AGAIN";
        this.resultNextBtn.classList.toggle("hidden", !won);
        this.resultModal.classList.remove("hidden");
      } else {
        this.resultModal.classList.add("hidden");
      }
    }
    handleResize() {
      this.renderer.resize(window.innerWidth, window.innerHeight);
    }
    loop = (now) => {
      const dt = Math.min((now - this.lastTime) / 1e3, 0.05);
      this.lastTime = now;
      this.pollGamepad(dt);
      this.sim.step(dt);
      if (this.sim.screen === "playing" && !this.sim.paused && !this.sim.activeConcept) {
        const risk = Math.round(this.sim.breachRisk);
        this.hudBreachText.textContent = `${risk}%`;
        this.hudBreachFill.style.width = `${risk}%`;
        this.hudBreachFill.style.background = risk >= 65 ? "#fb7185" : risk >= 30 ? "#fbbf24" : "#10b981";
        const activeWarrant = this.sim.warrants.find((w) => !w.fulfilled && !w.expired);
        if (activeWarrant) {
          this.warrantTimer.textContent = `${Math.ceil(activeWarrant.timeLeft)}s`;
        }
      }
      this.renderer.render(this.sim);
      this.rafId = requestAnimationFrame(this.loop);
    };
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.sim.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.sim.step(dt);
          }
          self.syncUI();
          self.renderer.render(self.sim);
        },
        pause() {
          self.sim.paused = true;
          self.syncUI();
        },
        resume() {
          self.sim.paused = false;
          self.syncUI();
        },
        startLevel(levelId) {
          const idx = typeof levelId === "number" ? Math.max(0, levelId - 1) : 0;
          self.startLevel(idx);
        },
        selectTool(tool) {
          self.sim.selectTool(tool);
        },
        clickTile(x, y) {
          self.sim.clickTile(x, y);
        },
        dismissModal() {
          self.sim.dismissConcept();
        }
      };
    }
  };
  var app = new CipherCircuitApp();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY29uY2VwdHMudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncm90YXRlJ1xuICB8ICdwbGFjZSdcbiAgfCAnZW5jcnlwdCdcbiAgfCAnZGVsaXZlcidcbiAgfCAnd2FycmFudCdcbiAgfCAnYmFja2Rvb3InXG4gIHwgJ2FsZXJ0J1xuICB8ICdicmVhY2gnXG4gIHwgJ3F1YXJhbnRpbmUnXG4gIHwgJ3dpbidcbiAgfCAnZmFpbCdcbiAgfCAndWknO1xuXG5jb25zdCBTRlhfUEFUSFM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gIHJvdGF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfcm90YXRlLndhdicsXG4gIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnLFxuICBlbmNyeXB0OiAnYXNzZXRzL2F1ZGlvL3NmeF9lbmNyeXB0LndhdicsXG4gIGRlbGl2ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2RlbGl2ZXIud2F2JyxcbiAgd2FycmFudDogJ2Fzc2V0cy9hdWRpby9zZnhfd2FycmFudC53YXYnLFxuICBiYWNrZG9vcjogJ2Fzc2V0cy9hdWRpby9zZnhfYmFja2Rvb3Iud2F2JyxcbiAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsXG4gIGJyZWFjaDogJ2Fzc2V0cy9hdWRpby9zZnhfYnJlYWNoLndhdicsXG4gIHF1YXJhbnRpbmU6ICdhc3NldHMvYXVkaW8vc2Z4X3F1YXJhbnRpbmUud2F2JyxcbiAgd2luOiAnYXNzZXRzL2F1ZGlvL3NmeF93aW4ud2F2JyxcbiAgZmFpbDogJ2Fzc2V0cy9hdWRpby9zZnhfZmFpbC53YXYnLFxuICB1aTogJ2Fzc2V0cy9hdWRpby9zZnhfdWkud2F2Jyxcbn07XG5cbmNvbnN0IEJHTV9LRVkgPSAnYmdtX2NpcGhlcic7XG5jb25zdCBCR01fUEFUSCA9ICdhc3NldHMvYXVkaW8vYmdtX2NpcGhlci5tcDMnO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2lwaGVyX2NpcmN1aXRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIC4uLlNGWF9QQVRIUyxcbiAgICAgIFtCR01fS0VZXTogQkdNX1BBVEgsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbShCR01fS0VZLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwge1xuICAgICAgcmF0ZSxcbiAgICAgIGppdHRlcjoga2V5ID09PSAncm90YXRlJyB8fCBrZXkgPT09ICdkZWxpdmVyJyA/IDAuMDUgOiAwLjAyLFxuICAgIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvbmNlcHREZWZpbml0aW9uIHtcbiAgaWQ6IENvbmNlcHRJZDtcbiAgYmFkZ2U6IHN0cmluZztcbiAgdGl0bGU6IHN0cmluZztcbiAgYWNjZW50OiBzdHJpbmc7XG4gIHN1bW1hcnk6IHN0cmluZztcbiAgcmVhbFdvcmxkOiBzdHJpbmc7XG4gIHRpcDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHREZWZpbml0aW9uPiA9IHtcbiAgcm91dGluZzoge1xuICAgIGlkOiAncm91dGluZycsXG4gICAgYmFkZ2U6ICdORVRXT1JLIEJBU0lDUycsXG4gICAgdGl0bGU6ICdDaXJjdWl0IFJvdXRpbmcgJiBEYXRhIFBhY2tldHMnLFxuICAgIGFjY2VudDogJyMzNGQzOTknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRXZlcnkgbWVzc2FnZSwgYmFuayB0cmFuc2Zlciwgb3IgaG9zcGl0YWwgcmVjb3JkIHRyYXZlbHMgYWNyb3NzIHRoZSBpbnRlcm5ldCBpbiBzbWFsbCBkaWdpdGFsIGVudmVsb3BlcyBjYWxsZWQgcGFja2V0cy4gUm90YXRpbmcgY2lyY3VpdCBwaXBlcyBjb25uZWN0cyBhIHNvdXJjZSB0byBpdHMgZGVzdGluYXRpb24gc28gY2l2aWMgZGF0YSBhcnJpdmVzIHNhZmVseS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdKdXN0IGxpa2UgbWFpbCB0cnVja3MgZm9sbG93aW5nIHJvYWRzLCB5b3VyIHBob25lIGFuZCBjb21wdXRlciBzZW5kIHBhY2tldHMgdGhyb3VnaCByb3V0ZXJzIHRvIHJlYWNoIGZyaWVuZHMsIGJhbmtzLCBhbmQgc2Nob29scy4nLFxuICAgIHRpcDogJ0NsaWNrIG9yIHRhcCBhbnkgcGlwZSB0aWxlIHRvIHJvdGF0ZSBpdCA5MFx1MDBCMCBhbmQgY29ubmVjdCB0aGUgcGF0aC4nLFxuICB9LFxuICBlMmVlOiB7XG4gICAgaWQ6ICdlMmVlJyxcbiAgICBiYWRnZTogJ1BSSVZBQ1kgU0hJRUxEJyxcbiAgICB0aXRsZTogJ1plcm8tS25vd2xlZGdlIEVuY3J5cHRpb24gKEUyRUUpJyxcbiAgICBhY2NlbnQ6ICcjMTBiOTgxJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0VuZC10by1FbmQgRW5jcnlwdGlvbiBzY3JhbWJsZXMgYSBwYWNrZXQgd2l0aCBtYXRoIHNvIG9ubHkgdGhlIHNlbmRlciBhbmQgcmVjZWl2ZXIgaG9sZCB0aGUga2V5cyB0byByZWFkIGl0LiBFdmVuIHRoZSBuZXR3b3JrIGNhcnJ5aW5nIHRoZSBwYWNrZXQgaGFzIFwiemVybyBrbm93bGVkZ2VcIiBvZiB3aGF0IGlzIGluc2lkZS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdQcml2YXRlIG1lc3NhZ2luZyBhcHBzLCBvbmxpbmUgYmFua2luZywgYW5kIG1lZGljYWwgcG9ydGFscyB1c2UgZW5jcnlwdGlvbiBzbyBoYWNrZXJzIG9uIHB1YmxpYyBXaS1GaSBjYW5ub3QgcmVhZCB5b3VyIHByaXZhdGUgaW5mby4nLFxuICAgIHRpcDogJ1BsYWNlIGEgWmVyby1Lbm93bGVkZ2UgTG9jayAoRTJFRSkgb24geW91ciBwaXBlIHBhdGggdG8gdHVybiBhbWJlciBwbGFpbnRleHQgcGFja2V0cyBpbnRvIGVtZXJhbGQgZW5jcnlwdGVkIHBhY2tldHMhJyxcbiAgfSxcbiAgd2FycmFudDoge1xuICAgIGlkOiAnd2FycmFudCcsXG4gICAgYmFkZ2U6ICdMRUdBTCBQUk9DRVNTJyxcbiAgICB0aXRsZTogJ1RhcmdldGVkIExlZ2FsIFdhcnJhbnQnLFxuICAgIGFjY2VudDogJyMzOGJkZjgnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSBUYXJnZXRlZCBMZWdhbCBXYXJyYW50IGlzIGEgc3BlY2lmaWMsIGNvdXJ0LWFwcHJvdmVkIHJlcXVlc3QgdG8gaW5zcGVjdCBvbmUgbmFycm93IGNhc2Ugb3IgbWV0YWRhdGEgc3RyZWFtIGZvciBhIGxpbWl0ZWQgdGltZVx1MjAxNHdpdGhvdXQgYnJlYWtpbmcgZW5jcnlwdGlvbiBmb3IgZXZlcnlvbmUgZWxzZS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdJbiByZWFsIGxpZmUsIGp1ZGdlcyBzaWduIGZvY3VzZWQgd2FycmFudHMgZm9yIGEgc3BlY2lmaWMgYWNjb3VudCBvciBhZGRyZXNzIHJhdGhlciB0aGFuIGdpdmluZyBwb2xpY2UgYSBtYXN0ZXIga2V5IHRvIGV2ZXJ5IGhvbWUgaW4gdGhlIGNpdHkuJyxcbiAgICB0aXA6ICdQbGFjZSBhIFdhcnJhbnQgUHJveHkgb24gdGhlIHJlcXVlc3RlZCBzdHJlYW0gdG8gZnVsZmlsbCBjb3VydCBvcmRlcnMgc2FmZWx5IHdoaWxlIGtlZXBpbmcgWmVyby1Lbm93bGVkZ2UgRW5jcnlwdGlvbiBpbnRhY3QhJyxcbiAgfSxcbiAgYmFja2Rvb3I6IHtcbiAgICBpZDogJ2JhY2tkb29yJyxcbiAgICBiYWRnZTogJ1NZU1RFTUlDIFJJU0snLFxuICAgIHRpdGxlOiAnVGhlIFwiR29vZC1HdXlzLU9ubHlcIiBCYWNrZG9vciBNeXRoJyxcbiAgICBhY2NlbnQ6ICcjZjk3MzE2JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgVW5pdmVyc2FsIEJhY2tkb29yIGJ1aWxkcyBhIHNlY3JldCBtYXN0ZXIgbG9ja3BpY2sgaW50byBlbmNyeXB0aW9uIHNvIGF1dGhvcml0aWVzIGNhbiBvcGVuIGFueSBwYWNrZXQgZWFzaWx5LiBNYXRoZW1hdGljYWxseSwgdGhvdWdoLCBhbnkgc3RydWN0dXJhbCBsb2NrcGljayBjYW4gYWxzbyBiZSBmb3VuZCBhbmQgZXhwbG9pdGVkIGJ5IGNyaW1pbmFscyEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdTZWN1cml0eSBleHBlcnRzIHdhcm4gdGhhdCB3ZWFrIG1hc3RlciBrZXlzIGluIHBob25lcyBvciBiYW5raW5nIG5ldHdvcmtzIGV2ZW50dWFsbHkgbGVhaywgZXhwb3NpbmcgbWlsbGlvbnMgb2YgaW5ub2NlbnQgY2l0aXplbnMgYXQgb25jZS4nLFxuICAgIHRpcDogJ0F2b2lkIHJvdXRpbmcgY2l2aWMgdHJhZmZpYyB0aHJvdWdoIEJhY2tkb29yIGh1YnNcdTIwMTRSb2d1ZSBJbnRlcmNlcHRvcnMgY2FuIGNyYWNrIHRoZW0gYW5kIHRyaWdnZXIgY2FzY2FkaW5nIGJyZWFjaGVzIScsXG4gIH0sXG4gIGludGVyY2VwdG9yOiB7XG4gICAgaWQ6ICdpbnRlcmNlcHRvcicsXG4gICAgYmFkZ2U6ICdUSFJFQVQgQUxFUlQnLFxuICAgIHRpdGxlOiAnUm9ndWUgSW50ZXJjZXB0b3InLFxuICAgIGFjY2VudDogJyNmYjcxODUnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnUm9ndWUgSW50ZXJjZXB0b3JzIGFyZSBob3N0aWxlIGFjdG9ycyB3aG8gc2NhbiBuZXR3b3JrcyBmb3IgdW5lbmNyeXB0ZWQgcGFja2V0cyBvciBVbml2ZXJzYWwgQmFja2Rvb3JzLiBXaGVuIHRoZXkgZmluZCBhIHdlYWtuZXNzLCB0aGV5IHN0ZWFsIGRhdGEgYW5kIHNwcmVhZCBicmVhY2hlcyBhY3Jvc3MgY29ubmVjdGVkIHBpcGVzLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0RhdGEgdGhpZXZlcyBhbmQgY3liZXItYXR0YWNrZXJzIGNvbnN0YW50bHkgcHJvYmUgcHVibGljIG5ldHdvcmtzIGFuZCBjZW50cmFsaXplZCBkYXRhYmFzZXMgbG9va2luZyBmb3IgdW5lbmNyeXB0ZWQgdHJhZmZpYyBvciBsZWFrZWQga2V5cy4nLFxuICAgIHRpcDogJ0tlZXAgcGFja2V0cyBlbWVyYWxkIChFbmNyeXB0ZWQpIHNvIFJvZ3VlIEludGVyY2VwdG9ycyBib3VuY2Ugb2ZmIGhhcm1sZXNzbHkhJyxcbiAgfSxcbiAgcGF0dGVybl9mbGFnOiB7XG4gICAgaWQ6ICdwYXR0ZXJuX2ZsYWcnLFxuICAgIGJhZGdlOiAnQUNUSVZFIERFRkVOU0UnLFxuICAgIHRpdGxlOiAnUGF0dGVybiBGbGFnIChBbm9tYWx5IERldGVjdGlvbiknLFxuICAgIGFjY2VudDogJyNjMDg0ZmMnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQmVmb3JlIGEgYnJlYWNoIGV4cGxvZGVzLCBob3N0aWxlIHNuaWZmaW5nIGxlYXZlcyBiZWhpbmQgdW51c3VhbCB0cmFmZmljIHBhdHRlcm5zXHUyMDE0Y2FsbGVkIGFub21hbGllcy4gRHJvcHBpbmcgYSBQYXR0ZXJuIEZsYWcgb24gYSBmbGlja2VyaW5nIHRpbGUgZXhwb3NlcyBoaWRkZW4gaW50ZXJjZXB0b3JzIGVhcmx5LicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1JlYWwgc2VjdXJpdHkgdGVhbXMgdXNlIGF1dG9tYXRlZCBtb25pdG9yaW5nIHRvb2xzIHRvIHNwb3Qgd2VpcmQgc3Bpa2VzIGluIG5ldHdvcmsgdHJhZmZpYyBhbmQgc3RvcCBpbnRydWRlcnMgYmVmb3JlIGRhdGEgaXMgc3RvbGVuLicsXG4gICAgdGlwOiAnU2VsZWN0IFBhdHRlcm4gRmxhZyBhbmQgY2xpY2svdGFwIGFueSB2aW9sZXQtZmxpY2tlcmluZyBwaXBlIHRvIGV4cG9zZSBhbmQgcmVwZWwgYSBzbmVha3kgaW50ZXJjZXB0b3IhJyxcbiAgfSxcbiAgcXVhcmFudGluZToge1xuICAgIGlkOiAncXVhcmFudGluZScsXG4gICAgYmFkZ2U6ICdDT05UQUlOTUVOVCcsXG4gICAgdGl0bGU6ICdBdXRvbWF0aWMgUXVhcmFudGluZScsXG4gICAgYWNjZW50OiAnIzIyZDNlZScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdXaGVuIGEgbm9kZSB0dXJucyBjcmltc29uIGZyb20gYSBicmVhY2gsIGluZmVjdGlvbiBjYW4gc3ByZWFkIHRvIG5laWdoYm9yaW5nIHBpcGVzIGxpa2UgZG9taW5vZXMuIFRyaWdnZXJpbmcgQXV0b21hdGljIFF1YXJhbnRpbmUgc2VhbHMgb2ZmIHRoYXQgc2luZ2xlIG5vZGUgc28gdGhlIHJlc3Qgb2YgdGhlIGNpdHkgc3RheXMgc2FmZSB3aGlsZSBpdCBjbGVhbnMgaXRzZWxmLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0hvc3BpdGFscyBhbmQgYmFua3MgaXNvbGF0ZSBpbmZlY3RlZCBjb21wdXRlcnMgZnJvbSB0aGVpciBtYWluIG5ldHdvcmsgaW1tZWRpYXRlbHkgc28gYSBzaW5nbGUgdmlydXMgY2Fubm90IHNodXQgZG93biB0aGUgd2hvbGUgYnVpbGRpbmcuJyxcbiAgICB0aXA6ICdTZWxlY3QgUXVhcmFudGluZSBhbmQgY2xpY2svdGFwIGFueSBwdWxzaW5nIHJlZCBicmVhY2hlZCB0aWxlIHRvIHN0b3AgdGhlIGJyZWFjaCBmcm9tIHNwcmVhZGluZyEnLFxuICB9LFxufTtcbiIsICJpbXBvcnQgdHlwZSB7IExldmVsQ29uZmlnLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMXzFfVFVUT1JJQUw6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaWQ6ICdyb3RhdGVfZmlyc3QnLFxuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDMgXHUyMDE0IENvbm5lY3QgdGhlIENpcmN1aXQnLFxuICAgIGluc3RydWN0aW9uOiAnQ2xpY2sgdGhlIGhpZ2hsaWdodGVkIHZlcnRpY2FsIHBpcGUgdG8gcm90YXRlIGl0IDkwXHUwMEIwIGFuZCBvcGVuIHRoZSBwYXRoLicsXG4gICAgdG91Y2hJbnN0cnVjdGlvbjogJ1RhcCB0aGUgaGlnaGxpZ2h0ZWQgdmVydGljYWwgcGlwZSB0byByb3RhdGUgaXQgOTBcdTAwQjAgYW5kIG9wZW4gdGhlIHBhdGguJyxcbiAgICBoaWdobGlnaHRUaWxlOiB7IHg6IDIsIHk6IDIgfSxcbiAgICBoaWdobGlnaHRUb29sOiAncm90YXRlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGxhY2VfZTJlZScsXG4gICAgdGl0bGU6ICdTdGVwIDIgb2YgMyBcdTIwMTQgQWRkIFplcm8tS25vd2xlZGdlIEVuY3J5cHRpb24nLFxuICAgIGluc3RydWN0aW9uOiAnU2VsZWN0IFwiRTJFRSBMb2NrXCIgYmVsb3csIHRoZW4gY2xpY2sgdGhlIGhpZ2hsaWdodGVkIHBpcGUgdG8gZW5jcnlwdCBjaXZpYyBtZXNzYWdlcy4nLFxuICAgIHRvdWNoSW5zdHJ1Y3Rpb246ICdUYXAgXCJFMkVFIExvY2tcIiBiZWxvdywgdGhlbiB0YXAgdGhlIGhpZ2hsaWdodGVkIHBpcGUgdG8gZW5jcnlwdCBjaXZpYyBtZXNzYWdlcy4nLFxuICAgIGhpZ2hsaWdodFRpbGU6IHsgeDogMywgeTogMiB9LFxuICAgIGhpZ2hsaWdodFRvb2w6ICdlMmVlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncm90YXRlX2Nvcm5lcicsXG4gICAgdGl0bGU6ICdTdGVwIDMgb2YgMyBcdTIwMTQgRmluaXNoIHRoZSBSb3V0ZScsXG4gICAgaW5zdHJ1Y3Rpb246ICdTZWxlY3QgXCJSb3RhdGVcIiBhbmQgY2xpY2sgdGhlIGJvdHRvbSBjb3JuZXIgcGlwZSB0byBndWlkZSBlbWVyYWxkIHBhY2tldHMgdG8gdGhlIENvbW11bml0eSBIdWIhJyxcbiAgICB0b3VjaEluc3RydWN0aW9uOiAnVGFwIFwiUm90YXRlXCIgYW5kIHRhcCB0aGUgYm90dG9tIGNvcm5lciBwaXBlIHRvIGd1aWRlIGVtZXJhbGQgcGFja2V0cyB0byB0aGUgQ29tbXVuaXR5IEh1YiEnLFxuICAgIGhpZ2hsaWdodFRpbGU6IHsgeDogNCwgeTogMyB9LFxuICAgIGhpZ2hsaWdodFRvb2w6ICdyb3RhdGUnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdGaXJzdCBDaXBoZXInLFxuICAgIHN1YnRpdGxlOiAnQmFzaWMgUm91dGluZyAmIFplcm8tS25vd2xlZGdlIEVuY3J5cHRpb24nLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0Nvbm5lY3QgQ2l2aWMgQ2hhdCB0byB0aGUgQ29tbXVuaXR5IEh1YiBhbmQgYWRkIGEgWmVyby1Lbm93bGVkZ2UgTG9jayBzbyBtZXNzYWdlcyB0cmF2ZWwgaW4gZW5jcnlwdGVkIGVtZXJhbGQgcGFja2V0cy4nLFxuICAgIGNvbHM6IDcsXG4gICAgcm93czogNSxcbiAgICB0YXJnZXREZWxpdmVyaWVzOiA2LFxuICAgIHRhcmdldFdhcnJhbnRzOiAwLFxuICAgIHNwYXduSW50ZXJ2YWw6IDIuMCxcbiAgICBpbnRlcmNlcHRvckludGVydmFsOiAwLFxuICAgIHdhcnJhbnRJbnRlcnZhbDogMCxcbiAgICBhdmFpbGFibGVUb29sczogWydyb3RhdGUnLCAncGlwZV9zdHJhaWdodCcsICdwaXBlX2Nvcm5lcicsICdlMmVlJ10sXG4gICAgaW5pdGlhbENvbmNlcHRzOiBbJ3JvdXRpbmcnXSxcbiAgICBoYXNUdXRvcmlhbDogdHJ1ZSxcbiAgICBwcmVzZXRzOiBbXG4gICAgICB7IHg6IDAsIHk6IDIsIGtpbmQ6ICdzb3VyY2UnLCByb3RhdGlvbjogMSwgbG9ja2VkOiB0cnVlLCBzdHJlYW06ICdjaGF0JywgbGFiZWw6ICdDaXZpYyBDaGF0JyB9LFxuICAgICAgeyB4OiAxLCB5OiAyLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiAyLCB5OiAyLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMSB9LCAvLyBOZWVkcyAxIHJvdGF0ZVxuICAgICAgeyB4OiAzLCB5OiAyLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LCAvLyBQbGFjZSBFMkVFIGhlcmVcbiAgICAgIHsgeDogNCwgeTogMiwga2luZDogJ3BpcGUnLCBzaGFwZTogJ2Nvcm5lcicsIHJvdGF0aW9uOiAxIH0sIC8vIFMtV1xuICAgICAgeyB4OiA0LCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnY29ybmVyJywgcm90YXRpb246IDIgfSwgLy8gVy1OIC0+IG5lZWRzIDEgcm90YXRlIHRvIE4tRSAocm90IDMpXG4gICAgICB7IHg6IDUsIHk6IDMsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDYsIHk6IDMsIGtpbmQ6ICdkZXN0Jywgcm90YXRpb246IDMsIGxvY2tlZDogdHJ1ZSwgc3RyZWFtOiAnY2hhdCcsIGxhYmVsOiAnQ29tbXVuaXR5IEh1YicgfSxcbiAgICAgIHsgeDogMiwgeTogMCwga2luZDogJ2Jsb2NrZWQnLCBsb2NrZWQ6IHRydWUgfSxcbiAgICAgIHsgeDogNSwgeTogMSwga2luZDogJ2Jsb2NrZWQnLCBsb2NrZWQ6IHRydWUgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1RoZSBCYWNrZG9vciBUZW1wdGF0aW9uJyxcbiAgICBzdWJ0aXRsZTogJ1RhcmdldGVkIExlZ2FsIFdhcnJhbnRzIHZzLiBVbml2ZXJzYWwgQmFja2Rvb3JzJyxcbiAgICBicmllZmluZzpcbiAgICAgICdBIFVuaXZlcnNhbCBCYWNrZG9vciBodWIgaXMgd2lyZWQgaW4gdGhlIGNlbnRlclx1MjAxNGl0IGNsZWFycyB3YXJyYW50cyBmYXN0LCBidXQgUm9ndWUgSW50ZXJjZXB0b3JzIGNhbiBleHBsb2l0IGl0ISBSb3V0ZSBzdHJlYW1zIHRocm91Z2ggRTJFRSBMb2NrcyBhbmQgYSBUYXJnZXRlZCBXYXJyYW50IFByb3h5IGluc3RlYWQuJyxcbiAgICBjb2xzOiA4LFxuICAgIHJvd3M6IDUsXG4gICAgdGFyZ2V0RGVsaXZlcmllczogMTAsXG4gICAgdGFyZ2V0V2FycmFudHM6IDIsXG4gICAgc3Bhd25JbnRlcnZhbDogMi4yLFxuICAgIGludGVyY2VwdG9ySW50ZXJ2YWw6IDExLjAsXG4gICAgd2FycmFudEludGVydmFsOiAxMS41LFxuICAgIGF2YWlsYWJsZVRvb2xzOiBbJ3JvdGF0ZScsICdwaXBlX3N0cmFpZ2h0JywgJ3BpcGVfY29ybmVyJywgJ3BpcGVfdGVlJywgJ2UyZWUnLCAnd2FycmFudCcsICdiYWNrZG9vcicsICdxdWFyYW50aW5lJ10sXG4gICAgaW5pdGlhbENvbmNlcHRzOiBbJ3dhcnJhbnQnLCAnYmFja2Rvb3InXSxcbiAgICBwcmVzZXRzOiBbXG4gICAgICB7IHg6IDAsIHk6IDEsIGtpbmQ6ICdzb3VyY2UnLCByb3RhdGlvbjogMSwgbG9ja2VkOiB0cnVlLCBzdHJlYW06ICdjaGF0JywgbGFiZWw6ICdDaXRpemVuIENoYXQnIH0sXG4gICAgICB7IHg6IDcsIHk6IDEsIGtpbmQ6ICdkZXN0Jywgcm90YXRpb246IDMsIGxvY2tlZDogdHJ1ZSwgc3RyZWFtOiAnY2hhdCcsIGxhYmVsOiAnUHVibGljIEZvcnVtJyB9LFxuICAgICAgeyB4OiAwLCB5OiAzLCBraW5kOiAnc291cmNlJywgcm90YXRpb246IDEsIGxvY2tlZDogdHJ1ZSwgc3RyZWFtOiAnYmFuaycsIGxhYmVsOiAnQ2l0eSBCYW5rJyB9LFxuICAgICAgeyB4OiA3LCB5OiAzLCBraW5kOiAnZGVzdCcsIHJvdGF0aW9uOiAzLCBsb2NrZWQ6IHRydWUsIHN0cmVhbTogJ2JhbmsnLCBsYWJlbDogJ0NpdmljIFZhdWx0JyB9LFxuXG4gICAgICAvLyBUb3Agc3RyZWFtIHBhcnRpYWxseSB3aXJlZFxuICAgICAgeyB4OiAxLCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiAyLCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMSB9LFxuICAgICAgeyB4OiAzLCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiA0LCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiA1LCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMSB9LFxuICAgICAgeyB4OiA2LCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuXG4gICAgICAvLyBUZW1wdGluZyBVbml2ZXJzYWwgQmFja2Rvb3IgaHViIGluIGNlbnRlclxuICAgICAgeyB4OiAzLCB5OiAyLCBraW5kOiAnYmFja2Rvb3InLCBzaGFwZTogJ2Nyb3NzJywgcm90YXRpb246IDAsIGxhYmVsOiAnQmFja2Rvb3IgSHViJyB9LFxuXG4gICAgICAvLyBCb3R0b20gc3RyZWFtIHJvdXRlZCB1cCB0b3dhcmQgYmFja2Rvb3IgdW5sZXNzIHBsYXllciByZWRpcmVjdHMhXG4gICAgICB7IHg6IDEsIHk6IDMsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDIsIHk6IDMsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDMsIHk6IDMsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICd0ZWUnLCByb3RhdGlvbjogMiB9LFxuICAgICAgeyB4OiA0LCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMSB9LFxuICAgICAgeyB4OiA1LCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiA2LCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnQnJlYWNoIENvbnRhaW5tZW50JyxcbiAgICBzdWJ0aXRsZTogJ1JvZ3VlIEludGVyY2VwdG9ycywgUGF0dGVybiBGbGFncyAmIEF1dG9tYXRpYyBRdWFyYW50aW5lJyxcbiAgICBicmllZmluZzpcbiAgICAgICdIb3N0aWxlIGludGVyY2VwdG9ycyBhcmUgc25pZmZpbmcgdW5lbmNyeXB0ZWQgYmFua2luZyBhbmQgbWVkaWNhbCBwaXBlcyEgVXNlIFBhdHRlcm4gRmxhZ3MgdG8gZXhwb3NlIGFub21hbGllcywgUXVhcmFudGluZSBicmVhY2hlZCBub2RlcywgYW5kIHVwZ3JhZGUgcm91dGVzIHdpdGggWmVyby1Lbm93bGVkZ2UgRW5jcnlwdGlvbi4nLFxuICAgIGNvbHM6IDgsXG4gICAgcm93czogNSxcbiAgICB0YXJnZXREZWxpdmVyaWVzOiAxMixcbiAgICB0YXJnZXRXYXJyYW50czogMixcbiAgICBzcGF3bkludGVydmFsOiAyLjAsXG4gICAgaW50ZXJjZXB0b3JJbnRlcnZhbDogOC41LFxuICAgIHdhcnJhbnRJbnRlcnZhbDogMTMuMCxcbiAgICBhdmFpbGFibGVUb29sczogWydyb3RhdGUnLCAncGlwZV9zdHJhaWdodCcsICdwaXBlX2Nvcm5lcicsICdwaXBlX3RlZScsICdlMmVlJywgJ3dhcnJhbnQnLCAnZmxhZycsICdxdWFyYW50aW5lJ10sXG4gICAgaW5pdGlhbENvbmNlcHRzOiBbJ2ludGVyY2VwdG9yJywgJ3BhdHRlcm5fZmxhZyddLFxuICAgIHByZXNldHM6IFtcbiAgICAgIHsgeDogMCwgeTogMSwga2luZDogJ3NvdXJjZScsIHJvdGF0aW9uOiAxLCBsb2NrZWQ6IHRydWUsIHN0cmVhbTogJ2JhbmsnLCBsYWJlbDogJ0NpdHkgQmFuaycgfSxcbiAgICAgIHsgeDogNywgeTogMSwga2luZDogJ2Rlc3QnLCByb3RhdGlvbjogMywgbG9ja2VkOiB0cnVlLCBzdHJlYW06ICdiYW5rJywgbGFiZWw6ICdSZXNlcnZlIFZhdWx0JyB9LFxuICAgICAgeyB4OiAwLCB5OiAzLCBraW5kOiAnc291cmNlJywgcm90YXRpb246IDEsIGxvY2tlZDogdHJ1ZSwgc3RyZWFtOiAnbWVkaWNhbCcsIGxhYmVsOiAnTWV0cm8gQ2xpbmljJyB9LFxuICAgICAgeyB4OiA3LCB5OiAzLCBraW5kOiAnZGVzdCcsIHJvdGF0aW9uOiAzLCBsb2NrZWQ6IHRydWUsIHN0cmVhbTogJ21lZGljYWwnLCBsYWJlbDogJ0hvc3BpdGFsIERCJyB9LFxuXG4gICAgICAvLyBFeGlzdGluZyB1bmVuY3J5cHRlZCBuZXR3b3JrIHdpdGggYSBsZWdhY3kgYmFja2Rvb3JcbiAgICAgIHsgeDogMSwgeTogMSwga2luZDogJ3BpcGUnLCBzaGFwZTogJ3N0cmFpZ2h0Jywgcm90YXRpb246IDAgfSxcbiAgICAgIHsgeDogMiwgeTogMSwga2luZDogJ3BpcGUnLCBzaGFwZTogJ3N0cmFpZ2h0Jywgcm90YXRpb246IDAgfSxcbiAgICAgIHsgeDogMywgeTogMSwga2luZDogJ3BpcGUnLCBzaGFwZTogJ3N0cmFpZ2h0Jywgcm90YXRpb246IDAgfSxcbiAgICAgIHsgeDogNCwgeTogMSwga2luZDogJ3BpcGUnLCBzaGFwZTogJ3RlZScsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDUsIHk6IDEsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDYsIHk6IDEsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG5cbiAgICAgIHsgeDogNCwgeTogMiwga2luZDogJ2JhY2tkb29yJywgc2hhcGU6ICdjcm9zcycsIHJvdGF0aW9uOiAwLCBsYWJlbDogJ0xlZ2FjeSBEQicgfSxcblxuICAgICAgeyB4OiAxLCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiAyLCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiAzLCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiA0LCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAndGVlJywgcm90YXRpb246IDIgfSxcbiAgICAgIHsgeDogNSwgeTogMywga2luZDogJ3BpcGUnLCBzaGFwZTogJ3N0cmFpZ2h0Jywgcm90YXRpb246IDAgfSxcbiAgICAgIHsgeDogNiwgeTogMywga2luZDogJ3BpcGUnLCBzaGFwZTogJ3N0cmFpZ2h0Jywgcm90YXRpb246IDAgfSxcblxuICAgICAgeyB4OiAyLCB5OiAyLCBraW5kOiAnYmxvY2tlZCcsIGxvY2tlZDogdHJ1ZSB9LFxuICAgICAgeyB4OiA2LCB5OiAyLCBraW5kOiAnYmxvY2tlZCcsIGxvY2tlZDogdHJ1ZSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnQ2l2aWMgTmV0d29yayBBcmNoaXRlY3QnLFxuICAgIHN1YnRpdGxlOiAnRnVsbCBDaXZpYyBOZXR3b3JrIERlZmVuc2UnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ1Byb3RlY3QgYWxsIHRocmVlIGNpdmljIHN0cmVhbXNcdTIwMTRNZXNzYWdlcywgQmFua2luZywgYW5kIE1lZGljYWwgUmVjb3Jkc1x1MjAxNHNpbXVsdGFuZW91c2x5ISBCYWxhbmNlIFplcm8tS25vd2xlZGdlIEVuY3J5cHRpb24sIFRhcmdldGVkIFdhcnJhbnRzLCBQYXR0ZXJuIEZsYWdzLCBhbmQgQXV0b21hdGljIFF1YXJhbnRpbmVzLicsXG4gICAgY29sczogOSxcbiAgICByb3dzOiA2LFxuICAgIHRhcmdldERlbGl2ZXJpZXM6IDE2LFxuICAgIHRhcmdldFdhcnJhbnRzOiAzLFxuICAgIHNwYXduSW50ZXJ2YWw6IDIuMyxcbiAgICBpbnRlcmNlcHRvckludGVydmFsOiA4LjAsXG4gICAgd2FycmFudEludGVydmFsOiAxMi4wLFxuICAgIGF2YWlsYWJsZVRvb2xzOiBbJ3JvdGF0ZScsICdwaXBlX3N0cmFpZ2h0JywgJ3BpcGVfY29ybmVyJywgJ3BpcGVfdGVlJywgJ2UyZWUnLCAnd2FycmFudCcsICdmbGFnJywgJ3F1YXJhbnRpbmUnXSxcbiAgICBpbml0aWFsQ29uY2VwdHM6IFtdLFxuICAgIHByZXNldHM6IFtcbiAgICAgIHsgeDogMCwgeTogMSwga2luZDogJ3NvdXJjZScsIHJvdGF0aW9uOiAxLCBsb2NrZWQ6IHRydWUsIHN0cmVhbTogJ2NoYXQnLCBsYWJlbDogJ0NpdmljIENoYXQnIH0sXG4gICAgICB7IHg6IDgsIHk6IDEsIGtpbmQ6ICdkZXN0Jywgcm90YXRpb246IDMsIGxvY2tlZDogdHJ1ZSwgc3RyZWFtOiAnY2hhdCcsIGxhYmVsOiAnUHVibGljIEh1YicgfSxcblxuICAgICAgeyB4OiAwLCB5OiAzLCBraW5kOiAnc291cmNlJywgcm90YXRpb246IDEsIGxvY2tlZDogdHJ1ZSwgc3RyZWFtOiAnYmFuaycsIGxhYmVsOiAnQ2l0eSBCYW5rJyB9LFxuICAgICAgeyB4OiA4LCB5OiAzLCBraW5kOiAnZGVzdCcsIHJvdGF0aW9uOiAzLCBsb2NrZWQ6IHRydWUsIHN0cmVhbTogJ2JhbmsnLCBsYWJlbDogJ1Jlc2VydmUgVmF1bHQnIH0sXG5cbiAgICAgIHsgeDogMCwgeTogNSwga2luZDogJ3NvdXJjZScsIHJvdGF0aW9uOiAxLCBsb2NrZWQ6IHRydWUsIHN0cmVhbTogJ21lZGljYWwnLCBsYWJlbDogJ01ldHJvIENsaW5pYycgfSxcbiAgICAgIHsgeDogOCwgeTogNSwga2luZDogJ2Rlc3QnLCByb3RhdGlvbjogMywgbG9ja2VkOiB0cnVlLCBzdHJlYW06ICdtZWRpY2FsJywgbGFiZWw6ICdIb3NwaXRhbCBEQicgfSxcblxuICAgICAgLy8gUHJlLWxhaWQgc3RhcnRlciBzZWdtZW50c1xuICAgICAgeyB4OiAxLCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiAyLCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMSB9LFxuICAgICAgeyB4OiAzLCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiA0LCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiA1LCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiA2LCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMSB9LFxuICAgICAgeyB4OiA3LCB5OiAxLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuXG4gICAgICB7IHg6IDEsIHk6IDMsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDIsIHk6IDMsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDMsIHk6IDMsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDQsIHk6IDMsIGtpbmQ6ICdiYWNrZG9vcicsIHNoYXBlOiAnY3Jvc3MnLCByb3RhdGlvbjogMCwgbGFiZWw6ICdMZWdhY3kgSHViJyB9LFxuICAgICAgeyB4OiA1LCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiA2LCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuICAgICAgeyB4OiA3LCB5OiAzLCBraW5kOiAncGlwZScsIHNoYXBlOiAnc3RyYWlnaHQnLCByb3RhdGlvbjogMCB9LFxuXG4gICAgICB7IHg6IDEsIHk6IDUsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDIsIHk6IDUsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDMsIHk6IDUsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAxIH0sXG4gICAgICB7IHg6IDQsIHk6IDUsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDUsIHk6IDUsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDYsIHk6IDUsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG4gICAgICB7IHg6IDcsIHk6IDUsIGtpbmQ6ICdwaXBlJywgc2hhcGU6ICdzdHJhaWdodCcsIHJvdGF0aW9uOiAwIH0sXG5cbiAgICAgIHsgeDogMywgeTogMiwga2luZDogJ2Jsb2NrZWQnLCBsb2NrZWQ6IHRydWUgfSxcbiAgICAgIHsgeDogNSwgeTogNCwga2luZDogJ2Jsb2NrZWQnLCBsb2NrZWQ6IHRydWUgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBMRVZFTFMsIExFVkVMXzFfVFVUT1JJQUwgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRJZCxcbiAgRGlyZWN0aW9uLFxuICBGbG9hdGluZ1RleHQsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMZWdhbFdhcnJhbnQsXG4gIExldmVsQ29uZmlnLFxuICBQYWNrZXQsXG4gIFBhcnRpY2xlLFxuICBQaXBlU2hhcGUsXG4gIFJvZ3VlSW50ZXJjZXB0b3IsXG4gIFN0cmVhbVR5cGUsXG4gIFRpbGUsXG4gIFRvb2xJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFNmeEtleSB9IGZyb20gJy4vYXVkaW8nO1xuXG5leHBvcnQgY29uc3QgRElSX0RYOiBSZWNvcmQ8RGlyZWN0aW9uLCBudW1iZXI+ID0geyAwOiAwLCAxOiAxLCAyOiAwLCAzOiAtMSB9O1xuZXhwb3J0IGNvbnN0IERJUl9EWTogUmVjb3JkPERpcmVjdGlvbiwgbnVtYmVyPiA9IHsgMDogLTEsIDE6IDAsIDI6IDEsIDM6IDAgfTtcbmV4cG9ydCBjb25zdCBPUFBPU0lURV9ESVI6IFJlY29yZDxEaXJlY3Rpb24sIERpcmVjdGlvbj4gPSB7IDA6IDIsIDE6IDMsIDI6IDAsIDM6IDEgfTtcblxuY29uc3QgQkFTRV9QT1JUUzogUmVjb3JkPFBpcGVTaGFwZSwgRGlyZWN0aW9uW10+ID0ge1xuICBzdHJhaWdodDogWzEsIDNdLFxuICBjb3JuZXI6IFsxLCAyXSxcbiAgdGVlOiBbMSwgMiwgM10sXG4gIGNyb3NzOiBbMCwgMSwgMiwgM10sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VGlsZVBvcnRzKHRpbGU6IFRpbGUpOiBEaXJlY3Rpb25bXSB7XG4gIGlmICh0aWxlLmtpbmQgPT09ICdlbXB0eScgfHwgdGlsZS5raW5kID09PSAnYmxvY2tlZCcpIHJldHVybiBbXTtcbiAgaWYgKHRpbGUucXVhcmFudGluZVRpbWVyID4gMCkgcmV0dXJuIFtdOyAvLyBRdWFyYW50aW5lZCBub2RlcyBpc29sYXRlIHRyYWZmaWNcbiAgaWYgKHRpbGUua2luZCA9PT0gJ3NvdXJjZScpIHJldHVybiBbdGlsZS5yb3RhdGlvbl07XG4gIGlmICh0aWxlLmtpbmQgPT09ICdkZXN0JykgcmV0dXJuIFswLCAxLCAyLCAzXTtcbiAgaWYgKHRpbGUua2luZCA9PT0gJ2UyZWUnIHx8IHRpbGUua2luZCA9PT0gJ2JhY2tkb29yJyB8fCB0aWxlLmtpbmQgPT09ICd3YXJyYW50Jykge1xuICAgIHJldHVybiBbMCwgMSwgMiwgM107XG4gIH1cbiAgY29uc3QgYmFzZSA9IEJBU0VfUE9SVFNbdGlsZS5zaGFwZV07XG4gIHJldHVybiBiYXNlLm1hcCgoZCkgPT4gKChkICsgdGlsZS5yb3RhdGlvbikgJSA0KSBhcyBEaXJlY3Rpb24pO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUNhbGxiYWNrcyB7XG4gIG9uU2Z4OiAoa2V5OiBTZnhLZXksIHJhdGU/OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQ29uY2VwdFRyaWdnZXI6IChpZDogQ29uY2VwdElkKSA9PiB2b2lkO1xuICBvblN0YXRlQ2hhbmdlOiAoKSA9PiB2b2lkO1xuICBvbkxldmVsQ29tcGxldGU6IChsZXZlbElkOiBudW1iZXIsIHNjb3JlOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBDaXBoZXJTaW0ge1xuICBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgb3V0Y29tZTogJ25vbmUnIHwgJ3dpbicgfCAnbG9zcycgPSAnbm9uZSc7XG4gIGxldmVsSW5kZXggPSAwO1xuICBsZXZlbDogTGV2ZWxDb25maWcgPSBMRVZFTFNbMF07XG5cbiAgY29scyA9IDc7XG4gIHJvd3MgPSA1O1xuICBncmlkOiBUaWxlW11bXSA9IFtdO1xuICBwYWNrZXRzOiBQYWNrZXRbXSA9IFtdO1xuICBpbnRlcmNlcHRvcnM6IFJvZ3VlSW50ZXJjZXB0b3JbXSA9IFtdO1xuICB3YXJyYW50czogTGVnYWxXYXJyYW50W10gPSBbXTtcbiAgZmxvYXRpbmdUZXh0czogRmxvYXRpbmdUZXh0W10gPSBbXTtcbiAgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG5cbiAgc2NvcmUgPSAwO1xuICBkZWxpdmVyZWQgPSAwO1xuICBlbmNyeXB0ZWREZWxpdmVyZWQgPSAwO1xuICB3YXJyYW50c0Z1bGZpbGxlZCA9IDA7XG4gIGJyZWFjaFJpc2sgPSAwOyAvLyAwLi4xMDBcbiAgYWN0aXZlVG9vbDogVG9vbElkID0gJ3JvdGF0ZSc7XG4gIHNlbGVjdGVkVGlsZTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHBhdXNlZCA9IGZhbHNlO1xuICBhY3RpdmVDb25jZXB0OiBDb25jZXB0SWQgfCBudWxsID0gbnVsbDtcbiAgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcbiAgdHV0b3JpYWxTdGVwID0gMDsgLy8gMCwgMSwgMiwgb3IgMyAoZG9uZSlcblxuICBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBpbnRlcmNlcHRvclRpbWVyID0gMDtcbiAgcHJpdmF0ZSB3YXJyYW50VGltZXIgPSAwO1xuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgd2FycmFudFNlcSA9IDQwMTtcbiAgcHJpdmF0ZSBjYjogU2ltQ2FsbGJhY2tzO1xuXG4gIC8vIERlY29yYXRpdmUgdGl0bGUgc2NyZWVuIHNpbXVsYXRpb25cbiAgdGl0bGVQYWNrZXRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBzcGVlZDogbnVtYmVyOyByb3c6IG51bWJlcjsgZW5jcnlwdGVkOiBib29sZWFuIH1bXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmluaXRUaXRsZURlY29yKCk7XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgZmFsc2UpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFRpdGxlRGVjb3IoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVBhY2tldHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIHRoaXMudGl0bGVQYWNrZXRzLnB1c2goe1xuICAgICAgICB4OiAoaSAqIDAuMTkpICUgMS4wLFxuICAgICAgICB5OiAwLFxuICAgICAgICBzcGVlZDogMC4wOCArIChpICUgNCkgKiAwLjAzLFxuICAgICAgICByb3c6IGkgJSA2LFxuICAgICAgICBlbmNyeXB0ZWQ6IGkgJSA1ICE9PSAwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgc2V0U2VlbkNvbmNlcHRzKGxpc3Q6IENvbmNlcHRJZFtdKTogdm9pZCB7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMgPSBuZXcgU2V0KGxpc3QpO1xuICB9XG5cbiAgZ2V0U2VlbkNvbmNlcHRzKCk6IENvbmNlcHRJZFtdIHtcbiAgICByZXR1cm4gQXJyYXkuZnJvbSh0aGlzLnNlZW5Db25jZXB0cyk7XG4gIH1cblxuICBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgc3RhcnRQbGF5aW5nID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMubGV2ZWwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICB0aGlzLmNvbHMgPSB0aGlzLmxldmVsLmNvbHM7XG4gICAgdGhpcy5yb3dzID0gdGhpcy5sZXZlbC5yb3dzO1xuXG4gICAgdGhpcy5ncmlkID0gW107XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCB0aGlzLnJvd3M7IHkrKykge1xuICAgICAgY29uc3Qgcm93OiBUaWxlW10gPSBbXTtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy5jb2xzOyB4KyspIHtcbiAgICAgICAgcm93LnB1c2goe1xuICAgICAgICAgIHgsXG4gICAgICAgICAgeSxcbiAgICAgICAgICBraW5kOiAnZW1wdHknLFxuICAgICAgICAgIHNoYXBlOiAnc3RyYWlnaHQnLFxuICAgICAgICAgIHJvdGF0aW9uOiAwLFxuICAgICAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgICAgICAgYW5vbWFseTogMCxcbiAgICAgICAgICBmbGFnZ2VkOiBmYWxzZSxcbiAgICAgICAgICBicmVhY2hlZDogZmFsc2UsXG4gICAgICAgICAgYnJlYWNoVGltZXI6IDAsXG4gICAgICAgICAgcXVhcmFudGluZVRpbWVyOiAwLFxuICAgICAgICAgIHB1bHNlOiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ3JpZC5wdXNoKHJvdyk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMubGV2ZWwucHJlc2V0cykge1xuICAgICAgaWYgKHAueSA+PSAwICYmIHAueSA8IHRoaXMucm93cyAmJiBwLnggPj0gMCAmJiBwLnggPCB0aGlzLmNvbHMpIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtwLnldW3AueF07XG4gICAgICAgIHQua2luZCA9IHAua2luZDtcbiAgICAgICAgdC5zaGFwZSA9IHAuc2hhcGUgPz8gJ3N0cmFpZ2h0JztcbiAgICAgICAgdC5yb3RhdGlvbiA9IHAucm90YXRpb24gPz8gMDtcbiAgICAgICAgdC5sb2NrZWQgPSBCb29sZWFuKHAubG9ja2VkKTtcbiAgICAgICAgdC5zdHJlYW0gPSBwLnN0cmVhbTtcbiAgICAgICAgdC5sYWJlbCA9IHAubGFiZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wYWNrZXRzID0gW107XG4gICAgdGhpcy5pbnRlcmNlcHRvcnMgPSBbXTtcbiAgICB0aGlzLndhcnJhbnRzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcblxuICAgIHRoaXMuZGVsaXZlcmVkID0gMDtcbiAgICB0aGlzLmVuY3J5cHRlZERlbGl2ZXJlZCA9IDA7XG4gICAgdGhpcy53YXJyYW50c0Z1bGZpbGxlZCA9IDA7XG4gICAgdGhpcy5icmVhY2hSaXNrID0gMDtcbiAgICB0aGlzLm91dGNvbWUgPSAnbm9uZSc7XG4gICAgdGhpcy5hY3RpdmVUb29sID0gJ3JvdGF0ZSc7XG4gICAgdGhpcy5zZWxlY3RlZFRpbGUgPSBudWxsO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDAuNjtcbiAgICB0aGlzLmludGVyY2VwdG9yVGltZXIgPSB0aGlzLmxldmVsLmludGVyY2VwdG9ySW50ZXJ2YWwgPiAwID8gNC41IDogOTk5OTtcbiAgICB0aGlzLndhcnJhbnRUaW1lciA9IHRoaXMubGV2ZWwud2FycmFudEludGVydmFsID4gMCA/IDUuMCA6IDk5OTk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSB0aGlzLmxldmVsLmhhc1R1dG9yaWFsID8gMCA6IExFVkVMXzFfVFVUT1JJQUwubGVuZ3RoO1xuICAgIHRoaXMuY29uY2VwdFF1ZXVlID0gW107XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuXG4gICAgaWYgKHN0YXJ0UGxheWluZykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5sZXZlbC5pbml0aWFsQ29uY2VwdHMpIHtcbiAgICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoYyk7XG4gICAgICB9XG4gICAgICB0aGlzLmNiLm9uU3RhdGVDaGFuZ2UoKTtcbiAgICB9XG4gIH1cblxuICBxdWV1ZUNvbmNlcHQoaWQ6IENvbmNlcHRJZCwgZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5zZWVuQ29uY2VwdHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQgPT09IGlkIHx8IHRoaXMuY29uY2VwdFF1ZXVlLmluY2x1ZGVzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChpZCk7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IGlkO1xuICAgICAgdGhpcy5jYi5vbkNvbmNlcHRUcmlnZ2VyKGlkKTtcbiAgICAgIHRoaXMuY2Iub25TdGF0ZUNoYW5nZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGlkKTtcbiAgICB9XG4gIH1cblxuICBkaXNtaXNzQ29uY2VwdCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQ29uY2VwdCkgcmV0dXJuO1xuICAgIHRoaXMuY2Iub25TZngoJ3VpJyk7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKSA/PyBudWxsO1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIHRoaXMuY2Iub25Db25jZXB0VHJpZ2dlcih0aGlzLmFjdGl2ZUNvbmNlcHQpO1xuICAgIH1cbiAgICB0aGlzLmNiLm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHNlbGVjdFRvb2wodG9vbDogVG9vbElkKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxldmVsLmF2YWlsYWJsZVRvb2xzLmluY2x1ZGVzKHRvb2wpKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVUb29sID0gdG9vbDtcbiAgICB0aGlzLmNiLm9uU2Z4KCd1aScpO1xuICAgIGlmICh0b29sID09PSAnZTJlZScpIHRoaXMucXVldWVDb25jZXB0KCdlMmVlJyk7XG4gICAgaWYgKHRvb2wgPT09ICd3YXJyYW50JykgdGhpcy5xdWV1ZUNvbmNlcHQoJ3dhcnJhbnQnKTtcbiAgICBpZiAodG9vbCA9PT0gJ2JhY2tkb29yJykgdGhpcy5xdWV1ZUNvbmNlcHQoJ2JhY2tkb29yJyk7XG4gICAgaWYgKHRvb2wgPT09ICdmbGFnJykgdGhpcy5xdWV1ZUNvbmNlcHQoJ3BhdHRlcm5fZmxhZycpO1xuICAgIGlmICh0b29sID09PSAncXVhcmFudGluZScpIHRoaXMucXVldWVDb25jZXB0KCdxdWFyYW50aW5lJyk7XG4gICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gIH1cblxuICBjbGlja1RpbGUoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZUNvbmNlcHQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoeCA8IDAgfHwgeCA+PSB0aGlzLmNvbHMgfHwgeSA8IDAgfHwgeSA+PSB0aGlzLnJvd3MpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB0aWxlID0gdGhpcy5ncmlkW3ldW3hdO1xuICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0geyB4LCB5IH07XG5cbiAgICAvLyBIYW5kbGUgYWN0aXZlIGRlZmVuc2UgdG9vbHMgZmlyc3RcbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnZmxhZycpIHtcbiAgICAgIGlmICh0aWxlLmtpbmQgPT09ICdlbXB0eScgfHwgdGlsZS5raW5kID09PSAnYmxvY2tlZCcpIHJldHVybiBmYWxzZTtcbiAgICAgIHRpbGUuZmxhZ2dlZCA9IHRydWU7XG4gICAgICB0aWxlLnB1bHNlID0gMTtcbiAgICAgIGxldCBleHBvc2VkQW55ID0gZmFsc2U7XG4gICAgICBmb3IgKGNvbnN0IGljIG9mIHRoaXMuaW50ZXJjZXB0b3JzKSB7XG4gICAgICAgIGlmIChcbiAgICAgICAgICBpYy5zdGF0ZSAhPT0gJ25ldXRyYWxpemVkJyAmJlxuICAgICAgICAgIE1hdGguYWJzKGljLnRpbGVYIC0geCkgPD0gMSAmJlxuICAgICAgICAgIE1hdGguYWJzKGljLnRpbGVZIC0geSkgPD0gMVxuICAgICAgICApIHtcbiAgICAgICAgICBpYy5zdGF0ZSA9ICduZXV0cmFsaXplZCc7XG4gICAgICAgICAgZXhwb3NlZEFueSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAxMjA7XG4gICAgICAgICAgdGhpcy5hZGRGbG9hdGluZ1RleHQoaWMudGlsZVgsIGljLnRpbGVZLCAnKzEyMCBJTlRFUkNFUFRPUiBSRVBFTExFRCcsICcjYzA4NGZjJyk7XG4gICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyhpYy50aWxlWCwgaWMudGlsZVksICcjYzA4NGZjJywgMTQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodGlsZS5hbm9tYWx5ID4gMCkge1xuICAgICAgICB0aWxlLmFub21hbHkgPSAwO1xuICAgICAgICBleHBvc2VkQW55ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zY29yZSArPSA2MDtcbiAgICAgICAgdGhpcy5hZGRGbG9hdGluZ1RleHQoeCwgeSwgJ0FOT01BTFkgRkxBR0dFRCcsICcjYzA4NGZjJyk7XG4gICAgICB9IGVsc2UgaWYgKCFleHBvc2VkQW55KSB7XG4gICAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KHgsIHksICdQQVRURVJOIE1PTklUT1IgT04nLCAnI2MwODRmYycpO1xuICAgICAgfVxuICAgICAgdGhpcy5jYi5vblNmeCgnYWxlcnQnLCBleHBvc2VkQW55ID8gMS4xNSA6IDAuOTUpO1xuICAgICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAncXVhcmFudGluZScpIHtcbiAgICAgIGlmICh0aWxlLmtpbmQgPT09ICdlbXB0eScgfHwgdGlsZS5raW5kID09PSAnYmxvY2tlZCcgfHwgdGlsZS5raW5kID09PSAnc291cmNlJyB8fCB0aWxlLmtpbmQgPT09ICdkZXN0Jykge1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgICB0aWxlLnF1YXJhbnRpbmVUaW1lciA9IDMuMjtcbiAgICAgIHRpbGUuYnJlYWNoZWQgPSBmYWxzZTtcbiAgICAgIHRpbGUuYW5vbWFseSA9IDA7XG4gICAgICB0aWxlLnB1bHNlID0gMTtcbiAgICAgIGZvciAoY29uc3QgaWMgb2YgdGhpcy5pbnRlcmNlcHRvcnMpIHtcbiAgICAgICAgaWYgKGljLnRpbGVYID09PSB4ICYmIGljLnRpbGVZID09PSB5KSB7XG4gICAgICAgICAgaWMuc3RhdGUgPSAnbmV1dHJhbGl6ZWQnO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmJyZWFjaFJpc2sgPSBNYXRoLm1heCgwLCB0aGlzLmJyZWFjaFJpc2sgLSAxMCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDkwO1xuICAgICAgdGhpcy5hZGRGbG9hdGluZ1RleHQoeCwgeSwgJ1FVQVJBTlRJTkVEIScsICcjMjJkM2VlJyk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHgsIHksICcjMjJkM2VlJywgMTQpO1xuICAgICAgdGhpcy5jYi5vblNmeCgncXVhcmFudGluZScpO1xuICAgICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBDYW5ub3QgZWRpdCBsb2NrZWQgdGlsZXMgKHNvdXJjZXMsIGRlc3RzLCBvYnN0YWNsZXMpXG4gICAgaWYgKHRpbGUubG9ja2VkKSB7XG4gICAgICB0aWxlLnB1bHNlID0gMC42O1xuICAgICAgdGhpcy5jYi5vblNmeCgndWknLCAwLjgpO1xuICAgICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3JvdGF0ZScpIHtcbiAgICAgIGlmICh0aWxlLmtpbmQgPT09ICdwaXBlJykge1xuICAgICAgICB0aWxlLnJvdGF0aW9uID0gKCh0aWxlLnJvdGF0aW9uICsgMSkgJSA0KSBhcyBEaXJlY3Rpb247XG4gICAgICAgIHRpbGUucHVsc2UgPSAwLjg1O1xuICAgICAgICB0aGlzLmNiLm9uU2Z4KCdyb3RhdGUnKTtcbiAgICAgICAgdGhpcy5jaGVja1R1dG9yaWFsUHJvZ3Jlc3MoKTtcbiAgICAgICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgICAgLy8gSWYgY2xpY2tpbmcgZW1wdHkgdGlsZSBpbiByb3RhdGUgbW9kZSwgcGxhY2UgYSBzdHJhaWdodCBwaXBlIGZvciBjb252ZW5pZW5jZVxuICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ2VtcHR5Jykge1xuICAgICAgICB0aWxlLmtpbmQgPSAncGlwZSc7XG4gICAgICAgIHRpbGUuc2hhcGUgPSAnc3RyYWlnaHQnO1xuICAgICAgICB0aWxlLnJvdGF0aW9uID0gMDtcbiAgICAgICAgdGlsZS5wdWxzZSA9IDAuOTtcbiAgICAgICAgdGhpcy5jYi5vblNmeCgncGxhY2UnKTtcbiAgICAgICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFBsYWNlbWVudCB0b29sc1xuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdwaXBlX3N0cmFpZ2h0JyB8fCB0aGlzLmFjdGl2ZVRvb2wgPT09ICdwaXBlX2Nvcm5lcicgfHwgdGhpcy5hY3RpdmVUb29sID09PSAncGlwZV90ZWUnKSB7XG4gICAgICBjb25zdCB0YXJnZXRTaGFwZTogUGlwZVNoYXBlID1cbiAgICAgICAgdGhpcy5hY3RpdmVUb29sID09PSAncGlwZV9zdHJhaWdodCdcbiAgICAgICAgICA/ICdzdHJhaWdodCdcbiAgICAgICAgICA6IHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3BpcGVfY29ybmVyJ1xuICAgICAgICAgICAgPyAnY29ybmVyJ1xuICAgICAgICAgICAgOiAndGVlJztcbiAgICAgIGlmICh0aWxlLmtpbmQgPT09ICdwaXBlJyAmJiB0aWxlLnNoYXBlID09PSB0YXJnZXRTaGFwZSkge1xuICAgICAgICB0aWxlLnJvdGF0aW9uID0gKCh0aWxlLnJvdGF0aW9uICsgMSkgJSA0KSBhcyBEaXJlY3Rpb247XG4gICAgICAgIHRoaXMuY2Iub25TZngoJ3JvdGF0ZScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGlsZS5raW5kID0gJ3BpcGUnO1xuICAgICAgICB0aWxlLnNoYXBlID0gdGFyZ2V0U2hhcGU7XG4gICAgICAgIHRpbGUucm90YXRpb24gPSAwO1xuICAgICAgICB0aWxlLmJyZWFjaGVkID0gZmFsc2U7XG4gICAgICAgIHRpbGUuYW5vbWFseSA9IDA7XG4gICAgICAgIHRoaXMuY2Iub25TZngoJ3BsYWNlJyk7XG4gICAgICB9XG4gICAgICB0aWxlLnB1bHNlID0gMC45O1xuICAgICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnZTJlZScpIHtcbiAgICAgIHRpbGUua2luZCA9ICdlMmVlJztcbiAgICAgIHRpbGUuc2hhcGUgPSAnY3Jvc3MnO1xuICAgICAgdGlsZS5yb3RhdGlvbiA9IDA7XG4gICAgICB0aWxlLmJyZWFjaGVkID0gZmFsc2U7XG4gICAgICB0aWxlLmFub21hbHkgPSAwO1xuICAgICAgdGlsZS5wdWxzZSA9IDE7XG4gICAgICB0aGlzLmFkZEZsb2F0aW5nVGV4dCh4LCB5LCAnRTJFRSBMT0NLIEFDVElWRScsICcjMTBiOTgxJyk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHgsIHksICcjMTBiOTgxJywgMTIpO1xuICAgICAgdGhpcy5jYi5vblNmeCgnZW5jcnlwdCcpO1xuICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ2UyZWUnKTtcbiAgICAgIHRoaXMuY2hlY2tUdXRvcmlhbFByb2dyZXNzKCk7XG4gICAgICB0aGlzLmNiLm9uU3RhdGVDaGFuZ2UoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICd3YXJyYW50Jykge1xuICAgICAgdGlsZS5raW5kID0gJ3dhcnJhbnQnO1xuICAgICAgdGlsZS5zaGFwZSA9ICdjcm9zcyc7XG4gICAgICB0aWxlLnJvdGF0aW9uID0gMDtcbiAgICAgIHRpbGUuYnJlYWNoZWQgPSBmYWxzZTtcbiAgICAgIHRpbGUuYW5vbWFseSA9IDA7XG4gICAgICB0aWxlLnB1bHNlID0gMTtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KHgsIHksICdXQVJSQU5UIFBST1hZIFNFVCcsICcjMzhiZGY4Jyk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHgsIHksICcjMzhiZGY4JywgMTIpO1xuICAgICAgdGhpcy5jYi5vblNmeCgnd2FycmFudCcpO1xuICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ3dhcnJhbnQnKTtcbiAgICAgIHRoaXMuY2Iub25TdGF0ZUNoYW5nZSgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ2JhY2tkb29yJykge1xuICAgICAgdGlsZS5raW5kID0gJ2JhY2tkb29yJztcbiAgICAgIHRpbGUuc2hhcGUgPSAnY3Jvc3MnO1xuICAgICAgdGlsZS5yb3RhdGlvbiA9IDA7XG4gICAgICB0aWxlLnB1bHNlID0gMTtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KHgsIHksICdCQUNLRE9PUiBSSVNLIScsICcjZjk3MzE2Jyk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHgsIHksICcjZjk3MzE2JywgMTIpO1xuICAgICAgdGhpcy5jYi5vblNmeCgnYmFja2Rvb3InKTtcbiAgICAgIHRoaXMucXVldWVDb25jZXB0KCdiYWNrZG9vcicpO1xuICAgICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrVHV0b3JpYWxQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubGV2ZWwuaGFzVHV0b3JpYWwgfHwgdGhpcy50dXRvcmlhbFN0ZXAgPj0gTEVWRUxfMV9UVVRPUklBTC5sZW5ndGgpIHJldHVybjtcbiAgICBjb25zdCB0MjIgPSB0aGlzLmdyaWRbMl0/LlsyXTtcbiAgICBjb25zdCB0MzIgPSB0aGlzLmdyaWRbMl0/LlszXTtcbiAgICBjb25zdCB0NDMgPSB0aGlzLmdyaWRbM10/Lls0XTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiB0MjIgJiYgdDIyLmtpbmQgPT09ICdwaXBlJyAmJiAodDIyLnJvdGF0aW9uID09PSAwIHx8IHQyMi5yb3RhdGlvbiA9PT0gMikpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgIHRoaXMucXVldWVDb25jZXB0KCdlMmVlJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiB0MzIgJiYgdDMyLmtpbmQgPT09ICdlMmVlJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIH1cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIgJiYgdDQzICYmIHQ0My5raW5kID09PSAncGlwZScgJiYgdDQzLnJvdGF0aW9uID09PSAzKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICB0aGlzLmFkZEZsb2F0aW5nVGV4dCg0LCAzLCAnQ0lSQ1VJVCBTRUNVUkVEIScsICcjMzRkMzk5Jyk7XG4gICAgICB0aGlzLmNiLm9uU2Z4KCdlbmNyeXB0JywgMS4yKTtcbiAgICB9XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBmb3IgKGNvbnN0IHRwIG9mIHRoaXMudGl0bGVQYWNrZXRzKSB7XG4gICAgICAgIHRwLnggKz0gdHAuc3BlZWQgKiBjbGFtcGVkO1xuICAgICAgICBpZiAodHAueCA+IDEuMDUpIHRwLnggPSAtMC4wNTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCB8fCB0aGlzLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdGlsZSB0aW1lcnMgJiBwdWxzZXNcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IHRoaXMucm93czsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHRoaXMuY29sczsgeCsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmdyaWRbeV1beF07XG4gICAgICAgIGlmICh0LnB1bHNlID4gMCkgdC5wdWxzZSA9IE1hdGgubWF4KDAsIHQucHVsc2UgLSBjbGFtcGVkICogMi40KTtcbiAgICAgICAgaWYgKHQucXVhcmFudGluZVRpbWVyID4gMCkge1xuICAgICAgICAgIHQucXVhcmFudGluZVRpbWVyID0gTWF0aC5tYXgoMCwgdC5xdWFyYW50aW5lVGltZXIgLSBjbGFtcGVkKTtcbiAgICAgICAgICBpZiAodC5xdWFyYW50aW5lVGltZXIgPT09IDApIHtcbiAgICAgICAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KHgsIHksICdOT0RFIENMRUFOJywgJyMzNGQzOTknKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHQuYnJlYWNoZWQgJiYgdC5xdWFyYW50aW5lVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuYnJlYWNoUmlzayA9IE1hdGgubWluKDEwMCwgdGhpcy5icmVhY2hSaXNrICsgY2xhbXBlZCAqIDMuNCk7XG4gICAgICAgICAgdC5icmVhY2hUaW1lciArPSBjbGFtcGVkO1xuICAgICAgICAgIGlmICh0LmJyZWFjaFRpbWVyID49IDQuMikge1xuICAgICAgICAgICAgdC5icmVhY2hUaW1lciA9IDA7XG4gICAgICAgICAgICB0aGlzLnNwcmVhZEJyZWFjaEZyb20oeCwgeSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gcGFja2V0cyBmcm9tIHNvdXJjZXNcbiAgICB0aGlzLnNwYXduVGltZXIgLT0gY2xhbXBlZDtcbiAgICBpZiAodGhpcy5zcGF3blRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciA9IHRoaXMubGV2ZWwuc3Bhd25JbnRlcnZhbDtcbiAgICAgIHRoaXMuc3Bhd25QYWNrZXRzRnJvbVNvdXJjZXMoKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFja2V0c1xuICAgIHRoaXMudXBkYXRlUGFja2V0cyhjbGFtcGVkKTtcblxuICAgIC8vIFdhcnJhbnRzXG4gICAgaWYgKHRoaXMubGV2ZWwud2FycmFudEludGVydmFsID4gMCAmJiB0aGlzLndhcnJhbnRzRnVsZmlsbGVkIDwgdGhpcy5sZXZlbC50YXJnZXRXYXJyYW50cykge1xuICAgICAgY29uc3QgYWN0aXZlV2FycmFudCA9IHRoaXMud2FycmFudHMuZmluZCgodykgPT4gIXcuZnVsZmlsbGVkICYmICF3LmV4cGlyZWQpO1xuICAgICAgaWYgKCFhY3RpdmVXYXJyYW50KSB7XG4gICAgICAgIHRoaXMud2FycmFudFRpbWVyIC09IGNsYW1wZWQ7XG4gICAgICAgIGlmICh0aGlzLndhcnJhbnRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy53YXJyYW50VGltZXIgPSB0aGlzLmxldmVsLndhcnJhbnRJbnRlcnZhbDtcbiAgICAgICAgICB0aGlzLnNwYXduV2FycmFudCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndhcnJhbnRzKSB7XG4gICAgICBpZiAoIXcuZnVsZmlsbGVkICYmICF3LmV4cGlyZWQpIHtcbiAgICAgICAgdy50aW1lTGVmdCA9IE1hdGgubWF4KDAsIHcudGltZUxlZnQgLSBjbGFtcGVkKTtcbiAgICAgICAgaWYgKHcudGltZUxlZnQgPD0gMCkge1xuICAgICAgICAgIHcuZXhwaXJlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5icmVhY2hSaXNrID0gTWF0aC5taW4oMTAwLCB0aGlzLmJyZWFjaFJpc2sgKyA2KTtcbiAgICAgICAgICB0aGlzLmFkZEZsb2F0aW5nVGV4dCh0aGlzLmNvbHMgLyAyLCAwLjQsIGBXQVJSQU5UICR7dy5jb2RlfSBFWFBJUkVEYCwgJyNmNTllMGInKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJvZ3VlIEludGVyY2VwdG9yc1xuICAgIGlmICh0aGlzLmxldmVsLmludGVyY2VwdG9ySW50ZXJ2YWwgPiAwKSB7XG4gICAgICB0aGlzLmludGVyY2VwdG9yVGltZXIgLT0gY2xhbXBlZDtcbiAgICAgIGlmICh0aGlzLmludGVyY2VwdG9yVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmludGVyY2VwdG9yVGltZXIgPSB0aGlzLmxldmVsLmludGVyY2VwdG9ySW50ZXJ2YWw7XG4gICAgICAgIHRoaXMuc3Bhd25JbnRlcmNlcHRvcigpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnVwZGF0ZUludGVyY2VwdG9ycyhjbGFtcGVkKTtcblxuICAgIC8vIFBhcnRpY2xlcyAmIGZsb2F0aW5nIHRleHRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdUZXh0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZnQgPSB0aGlzLmZsb2F0aW5nVGV4dHNbaV07XG4gICAgICBmdC5hZ2UgKz0gY2xhbXBlZDtcbiAgICAgIGZ0LnkgLT0gY2xhbXBlZCAqIDAuNDU7XG4gICAgICBpZiAoZnQuYWdlID49IGZ0LmR1cmF0aW9uKSB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAuYWdlICs9IGNsYW1wZWQ7XG4gICAgICBwLnggKz0gcC52eCAqIGNsYW1wZWQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWQ7XG4gICAgICBpZiAocC5hZ2UgPj0gcC5saWZlKSB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgbG9zcyAvIHdpblxuICAgIGlmICh0aGlzLmJyZWFjaFJpc2sgPj0gMTAwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLm91dGNvbWUgPSAnbG9zcyc7XG4gICAgICB0aGlzLmNiLm9uU2Z4KCdmYWlsJyk7XG4gICAgICB0aGlzLmNiLm9uU3RhdGVDaGFuZ2UoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoXG4gICAgICB0aGlzLmRlbGl2ZXJlZCA+PSB0aGlzLmxldmVsLnRhcmdldERlbGl2ZXJpZXMgJiZcbiAgICAgIHRoaXMud2FycmFudHNGdWxmaWxsZWQgPj0gdGhpcy5sZXZlbC50YXJnZXRXYXJyYW50c1xuICAgICkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5vdXRjb21lID0gJ3dpbic7XG4gICAgICB0aGlzLnNjb3JlICs9IDMwMDtcbiAgICAgIHRoaXMuY2Iub25TZngoJ3dpbicpO1xuICAgICAgdGhpcy5jYi5vbkxldmVsQ29tcGxldGUodGhpcy5sZXZlbC5pZCwgdGhpcy5zY29yZSk7XG4gICAgICB0aGlzLmNiLm9uU3RhdGVDaGFuZ2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFja2V0c0Zyb21Tb3VyY2VzKCk6IHZvaWQge1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgdGhpcy5yb3dzOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy5jb2xzOyB4KyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFt5XVt4XTtcbiAgICAgICAgaWYgKHQua2luZCAhPT0gJ3NvdXJjZScgfHwgIXQuc3RyZWFtKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZGlyID0gdC5yb3RhdGlvbjtcbiAgICAgICAgY29uc3QgbnggPSB4ICsgRElSX0RYW2Rpcl07XG4gICAgICAgIGNvbnN0IG55ID0geSArIERJUl9EWVtkaXJdO1xuICAgICAgICBpZiAobnggPCAwIHx8IG54ID49IHRoaXMuY29scyB8fCBueSA8IDAgfHwgbnkgPj0gdGhpcy5yb3dzKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgbmV4dFRpbGUgPSB0aGlzLmdyaWRbbnldW254XTtcbiAgICAgICAgY29uc3Qgb3BwID0gT1BQT1NJVEVfRElSW2Rpcl07XG4gICAgICAgIGlmICghZ2V0VGlsZVBvcnRzKG5leHRUaWxlKS5pbmNsdWRlcyhvcHApKSBjb250aW51ZTtcblxuICAgICAgICB0aGlzLnBhY2tldHMucHVzaCh7XG4gICAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgICAgc3RyZWFtOiB0LnN0cmVhbSxcbiAgICAgICAgICBzZWN1cml0eTogJ3BsYWludGV4dCcsXG4gICAgICAgICAgd2FycmFudENoZWNrZWQ6IGZhbHNlLFxuICAgICAgICAgIHRpbGVYOiBueCxcbiAgICAgICAgICB0aWxlWTogbnksXG4gICAgICAgICAgcHJldlg6IHgsXG4gICAgICAgICAgcHJldlk6IHksXG4gICAgICAgICAgZnJvbURpcjogb3BwLFxuICAgICAgICAgIHRvRGlyOiB0aGlzLnBpY2tFeGl0RGlyKG5leHRUaWxlLCBvcHAsIHQuc3RyZWFtKSxcbiAgICAgICAgICBwcm9ncmVzczogMCxcbiAgICAgICAgICBzcGVlZDogMS40NSxcbiAgICAgICAgICBhbGl2ZTogdHJ1ZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwaWNrRXhpdERpcih0aWxlOiBUaWxlLCBlbnRlckRpcjogRGlyZWN0aW9uLCBzdHJlYW06IFN0cmVhbVR5cGUpOiBEaXJlY3Rpb24ge1xuICAgIGNvbnN0IHBvcnRzID0gZ2V0VGlsZVBvcnRzKHRpbGUpLmZpbHRlcigoZCkgPT4gZCAhPT0gZW50ZXJEaXIpO1xuICAgIGlmIChwb3J0cy5sZW5ndGggPT09IDApIHJldHVybiBlbnRlckRpcjtcbiAgICBpZiAocG9ydHMubGVuZ3RoID09PSAxKSByZXR1cm4gcG9ydHNbMF07XG5cbiAgICAvLyBQcmVmZXIgY29ubmVjdGVkIG5laWdoYm9yIGxlYWRpbmcgdG93YXJkIG1hdGNoaW5nIGRlc3RpbmF0aW9uXG4gICAgbGV0IGRlc3RYID0gdGhpcy5jb2xzIC0gMTtcbiAgICBsZXQgZGVzdFkgPSB0aWxlLnk7XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCB0aGlzLnJvd3M7IHkrKykge1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPCB0aGlzLmNvbHM7IHgrKykge1xuICAgICAgICBjb25zdCBjID0gdGhpcy5ncmlkW3ldW3hdO1xuICAgICAgICBpZiAoYy5raW5kID09PSAnZGVzdCcgJiYgYy5zdHJlYW0gPT09IHN0cmVhbSkge1xuICAgICAgICAgIGRlc3RYID0geDtcbiAgICAgICAgICBkZXN0WSA9IHk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgYmVzdERpciA9IHBvcnRzWzBdO1xuICAgIGxldCBiZXN0U2NvcmUgPSAtOTk5OTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgcG9ydHMpIHtcbiAgICAgIGNvbnN0IG54ID0gdGlsZS54ICsgRElSX0RYW2RdO1xuICAgICAgY29uc3QgbnkgPSB0aWxlLnkgKyBESVJfRFlbZF07XG4gICAgICBpZiAobnggPCAwIHx8IG54ID49IHRoaXMuY29scyB8fCBueSA8IDAgfHwgbnkgPj0gdGhpcy5yb3dzKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG5iID0gdGhpcy5ncmlkW255XVtueF07XG4gICAgICBjb25zdCBjb25uZWN0ZWQgPSBnZXRUaWxlUG9ydHMobmIpLmluY2x1ZGVzKE9QUE9TSVRFX0RJUltkXSk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMoZGVzdFggLSBueCkgKyBNYXRoLmFicyhkZXN0WSAtIG55KTtcbiAgICAgIGNvbnN0IHNjb3JlID0gKGNvbm5lY3RlZCA/IDEwMCA6IC0xMDApIC0gZGlzdCAqIDUgKyAobmIua2luZCA9PT0gJ2Rlc3QnICYmIG5iLnN0cmVhbSA9PT0gc3RyZWFtID8gMjAwIDogMCk7XG4gICAgICBpZiAoc2NvcmUgPiBiZXN0U2NvcmUpIHtcbiAgICAgICAgYmVzdFNjb3JlID0gc2NvcmU7XG4gICAgICAgIGJlc3REaXIgPSBkO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdERpcjtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFja2V0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFja2V0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcGt0ID0gdGhpcy5wYWNrZXRzW2ldO1xuICAgICAgaWYgKCFwa3QuYWxpdmUpIHtcbiAgICAgICAgdGhpcy5wYWNrZXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbcGt0LnRpbGVZXT8uW3BrdC50aWxlWF07XG4gICAgICBpZiAoIXRpbGUgfHwgdGlsZS5xdWFyYW50aW5lVGltZXIgPiAwKSB7XG4gICAgICAgIHBrdC5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNwYXduUGFydGljbGVzKHBrdC50aWxlWCwgcGt0LnRpbGVZLCAnIzIyZDNlZScsIDQpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gTWlkLXRpbGUgbm9kZSBlZmZlY3RzIChjcm9zc2luZyAwLjUpXG4gICAgICBjb25zdCBwcmV2UHJvZyA9IHBrdC5wcm9ncmVzcztcbiAgICAgIHBrdC5wcm9ncmVzcyArPSBwa3Quc3BlZWQgKiBkdDtcblxuICAgICAgaWYgKHByZXZQcm9nIDwgMC41ICYmIHBrdC5wcm9ncmVzcyA+PSAwLjUpIHtcbiAgICAgICAgdGhpcy5hcHBseU1pZFRpbGVFZmZlY3QocGt0LCB0aWxlKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBrdC5wcm9ncmVzcyA+PSAxLjApIHtcbiAgICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ2Rlc3QnKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVQYWNrZXREZWxpdmVyeShwa3QsIHRpbGUpO1xuICAgICAgICAgIHBrdC5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgbnggPSBwa3QudGlsZVggKyBESVJfRFhbcGt0LnRvRGlyXTtcbiAgICAgICAgY29uc3QgbnkgPSBwa3QudGlsZVkgKyBESVJfRFlbcGt0LnRvRGlyXTtcbiAgICAgICAgY29uc3Qgb3BwID0gT1BQT1NJVEVfRElSW3BrdC50b0Rpcl07XG4gICAgICAgIGNvbnN0IG5leHRUaWxlID0gdGhpcy5ncmlkW255XT8uW254XTtcblxuICAgICAgICBpZiAoIW5leHRUaWxlIHx8ICFnZXRUaWxlUG9ydHMobmV4dFRpbGUpLmluY2x1ZGVzKG9wcCkpIHtcbiAgICAgICAgICAvLyBEZWFkIGVuZFxuICAgICAgICAgIHBrdC5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXMocGt0LnRpbGVYLCBwa3QudGlsZVksICcjZjU5ZTBiJywgNSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBwa3QucHJldlggPSBwa3QudGlsZVg7XG4gICAgICAgIHBrdC5wcmV2WSA9IHBrdC50aWxlWTtcbiAgICAgICAgcGt0LnRpbGVYID0gbng7XG4gICAgICAgIHBrdC50aWxlWSA9IG55O1xuICAgICAgICBwa3QuZnJvbURpciA9IG9wcDtcbiAgICAgICAgcGt0LnRvRGlyID0gdGhpcy5waWNrRXhpdERpcihuZXh0VGlsZSwgb3BwLCBwa3Quc3RyZWFtKTtcbiAgICAgICAgcGt0LnByb2dyZXNzIC09IDEuMDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TWlkVGlsZUVmZmVjdChwa3Q6IFBhY2tldCwgdGlsZTogVGlsZSk6IHZvaWQge1xuICAgIGlmICh0aWxlLmtpbmQgPT09ICdlMmVlJykge1xuICAgICAgaWYgKHBrdC5zZWN1cml0eSAhPT0gJ2VuY3J5cHRlZCcpIHtcbiAgICAgICAgcGt0LnNlY3VyaXR5ID0gJ2VuY3J5cHRlZCc7XG4gICAgICAgIHRpbGUucHVsc2UgPSAwLjc7XG4gICAgICAgIHRoaXMuY2Iub25TZngoJ2VuY3J5cHQnLCAxLjA1KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRpbGUua2luZCA9PT0gJ2JhY2tkb29yJykge1xuICAgICAgcGt0LnNlY3VyaXR5ID0gJ2JhY2tkb29yZWQnO1xuICAgICAgdGlsZS5wdWxzZSA9IDAuODU7XG4gICAgICAvLyBCYWNrZG9vciBjbGVhcnMgYWN0aXZlIHdhcnJhbnQgcXVpY2tseS4uLiBhdCBhIGh1Z2Ugc3lzdGVtaWMgY29zdCFcbiAgICAgIHRoaXMudHJ5RnVsZmlsbFdhcnJhbnQocGt0LnN0cmVhbSwgdGlsZS54LCB0aWxlLnksIHRydWUpO1xuICAgICAgLy8gUmFpc2VzIGFub21hbHkgcmFwaWRseSBzbyBSb2d1ZSBJbnRlcmNlcHRvcnMgZXhwbG9pdCBpdCFcbiAgICAgIHRpbGUuYW5vbWFseSA9IE1hdGgubWluKDEsIHRpbGUuYW5vbWFseSArIDAuMzgpO1xuICAgICAgaWYgKHRpbGUuYW5vbWFseSA+PSAwLjk1ICYmICF0aWxlLmJyZWFjaGVkKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckJyZWFjaCh0aWxlLngsIHRpbGUueSwgJ0JBQ0tET09SIEVYUExPSVRFRCEnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRpbGUua2luZCA9PT0gJ3dhcnJhbnQnKSB7XG4gICAgICBwa3Qud2FycmFudENoZWNrZWQgPSB0cnVlO1xuICAgICAgdGlsZS5wdWxzZSA9IDAuNzU7XG4gICAgICB0aGlzLnRyeUZ1bGZpbGxXYXJyYW50KHBrdC5zdHJlYW0sIHRpbGUueCwgdGlsZS55LCBmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKHRpbGUuYnJlYWNoZWQgJiYgcGt0LnNlY3VyaXR5ICE9PSAnZW5jcnlwdGVkJykge1xuICAgICAgdGhpcy5icmVhY2hSaXNrID0gTWF0aC5taW4oMTAwLCB0aGlzLmJyZWFjaFJpc2sgKyA1KTtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KHRpbGUueCwgdGlsZS55LCAnREFUQSBTVE9MRU4hJywgJyNmYjcxODUnKTtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXModGlsZS54LCB0aWxlLnksICcjZmI3MTg1JywgOCk7XG4gICAgICBwa3QuYWxpdmUgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyeUZ1bGZpbGxXYXJyYW50KHN0cmVhbTogU3RyZWFtVHlwZSwgeDogbnVtYmVyLCB5OiBudW1iZXIsIHZpYUJhY2tkb29yOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy53YXJyYW50cy5maW5kKCh3KSA9PiAhdy5mdWxmaWxsZWQgJiYgIXcuZXhwaXJlZCAmJiB3LnN0cmVhbSA9PT0gc3RyZWFtKTtcbiAgICBpZiAoIWFjdGl2ZSkgcmV0dXJuO1xuICAgIGFjdGl2ZS5mdWxmaWxsZWQgPSB0cnVlO1xuICAgIHRoaXMud2FycmFudHNGdWxmaWxsZWQrKztcbiAgICBpZiAodmlhQmFja2Rvb3IpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgICB0aGlzLmFkZEZsb2F0aW5nVGV4dCh4LCB5LCAnV0FSUkFOVCBWSUEgQkFDS0RPT1IgKFJJU0tZKScsICcjZjk3MzE2Jyk7XG4gICAgICB0aGlzLmNiLm9uU2Z4KCdiYWNrZG9vcicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDE4MDtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KHgsIHksIGBXQVJSQU5UICR7YWN0aXZlLmNvZGV9IFZFUklGSUVEYCwgJyMzOGJkZjgnKTtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXMoeCwgeSwgJyMzOGJkZjgnLCAxMik7XG4gICAgICB0aGlzLmNiLm9uU2Z4KCd3YXJyYW50Jyk7XG4gICAgfVxuICAgIHRoaXMuY2Iub25TdGF0ZUNoYW5nZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQYWNrZXREZWxpdmVyeShwa3Q6IFBhY2tldCwgdGlsZTogVGlsZSk6IHZvaWQge1xuICAgIGlmICh0aWxlLnN0cmVhbSAmJiB0aWxlLnN0cmVhbSAhPT0gcGt0LnN0cmVhbSkge1xuICAgICAgdGhpcy5hZGRGbG9hdGluZ1RleHQodGlsZS54LCB0aWxlLnksICdXUk9ORyBIVUInLCAnI2Y1OWUwYicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmRlbGl2ZXJlZCsrO1xuICAgIGlmIChwa3Quc2VjdXJpdHkgPT09ICdlbmNyeXB0ZWQnKSB7XG4gICAgICB0aGlzLmVuY3J5cHRlZERlbGl2ZXJlZCsrO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLmJyZWFjaFJpc2sgPSBNYXRoLm1heCgwLCB0aGlzLmJyZWFjaFJpc2sgLSAxLjUpO1xuICAgICAgdGhpcy5hZGRGbG9hdGluZ1RleHQodGlsZS54LCB0aWxlLnksICcrMTAwIEUyRUUnLCAnIzM0ZDM5OScpO1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyh0aWxlLngsIHRpbGUueSwgJyMzNGQzOTknLCAxMCk7XG4gICAgICB0aGlzLmNiLm9uU2Z4KCdkZWxpdmVyJywgMS4xKTtcbiAgICB9IGVsc2UgaWYgKHBrdC5zZWN1cml0eSA9PT0gJ2JhY2tkb29yZWQnKSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDMwO1xuICAgICAgdGhpcy5icmVhY2hSaXNrID0gTWF0aC5taW4oMTAwLCB0aGlzLmJyZWFjaFJpc2sgKyA0KTtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KHRpbGUueCwgdGlsZS55LCAnQkFDS0RPT1IgTEVBSycsICcjZjk3MzE2Jyk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHRpbGUueCwgdGlsZS55LCAnI2Y5NzMxNicsIDgpO1xuICAgICAgdGhpcy5jYi5vblNmeCgnZGVsaXZlcicsIDAuOCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNDU7XG4gICAgICB0aGlzLmFkZEZsb2F0aW5nVGV4dCh0aWxlLngsIHRpbGUueSwgJys0NSBQTEFJTlRFWFQnLCAnI2ZiYmYyNCcpO1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyh0aWxlLngsIHRpbGUueSwgJyNmYmJmMjQnLCA3KTtcbiAgICAgIHRoaXMuY2Iub25TZngoJ2RlbGl2ZXInLCAwLjk1KTtcbiAgICB9XG4gICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduV2FycmFudCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdHJlYW1zID0gbmV3IFNldDxTdHJlYW1UeXBlPigpO1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgdGhpcy5yb3dzOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy5jb2xzOyB4KyspIHtcbiAgICAgICAgY29uc3QgcyA9IHRoaXMuZ3JpZFt5XVt4XS5zdHJlYW07XG4gICAgICAgIGlmICh0aGlzLmdyaWRbeV1beF0ua2luZCA9PT0gJ3NvdXJjZScgJiYgcykgc3RyZWFtcy5hZGQocyk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IGxpc3QgPSBBcnJheS5mcm9tKHN0cmVhbXMpO1xuICAgIGlmIChsaXN0Lmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHN0cmVhbSA9IGxpc3RbdGhpcy53YXJyYW50U2VxICUgbGlzdC5sZW5ndGhdO1xuICAgIGNvbnN0IGNvZGUgPSBgIyR7dGhpcy53YXJyYW50U2VxKyt9YDtcbiAgICBjb25zdCBkZXNjTWFwOiBSZWNvcmQ8U3RyZWFtVHlwZSwgc3RyaW5nPiA9IHtcbiAgICAgIGNoYXQ6ICdWZXJpZnkgc2luZ2xlLWFjY291bnQgaGFyYXNzbWVudCBtZXRhZGF0YScsXG4gICAgICBiYW5rOiAnQXVkaXQgZmxhZ2dlZCB3aXJlLXRyYW5zZmVyIG1ldGFkYXRhJyxcbiAgICAgIG1lZGljYWw6ICdWZXJpZnkgYXV0aG9yaXplZCBlbWVyZ2VuY3kgcmVjb3JkIHJlcXVlc3QnLFxuICAgIH07XG4gICAgdGhpcy53YXJyYW50cy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgY29kZSxcbiAgICAgIHN0cmVhbSxcbiAgICAgIGRlc2NyaXB0aW9uOiBkZXNjTWFwW3N0cmVhbV0sXG4gICAgICB0aW1lTGVmdDogMjYsXG4gICAgICBtYXhUaW1lOiAyNixcbiAgICAgIGZ1bGZpbGxlZDogZmFsc2UsXG4gICAgICBleHBpcmVkOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmNiLm9uU2Z4KCd3YXJyYW50JywgMC45NSk7XG4gICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ3dhcnJhbnQnKTtcbiAgICB0aGlzLmNiLm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25JbnRlcmNlcHRvcigpOiB2b2lkIHtcbiAgICAvLyBQcmVmZXIgdGFyZ2V0aW5nIGJhY2tkb29yIHRpbGVzIGZpcnN0LCB0aGVuIHVuZW5jcnlwdGVkIHBpcGVzXG4gICAgY29uc3QgYmFja2Rvb3JzOiBUaWxlW10gPSBbXTtcbiAgICBjb25zdCBleHBvc2VkUGlwZXM6IFRpbGVbXSA9IFtdO1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgdGhpcy5yb3dzOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy5jb2xzOyB4KyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFt5XVt4XTtcbiAgICAgICAgaWYgKHQucXVhcmFudGluZVRpbWVyID4gMCB8fCB0LmJyZWFjaGVkKSBjb250aW51ZTtcbiAgICAgICAgaWYgKHQua2luZCA9PT0gJ2JhY2tkb29yJykgYmFja2Rvb3JzLnB1c2godCk7XG4gICAgICAgIGVsc2UgaWYgKHQua2luZCA9PT0gJ3BpcGUnKSBleHBvc2VkUGlwZXMucHVzaCh0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgdGFyZ2V0OiBUaWxlIHwgbnVsbCA9IG51bGw7XG4gICAgaWYgKGJhY2tkb29ycy5sZW5ndGggPiAwKSB7XG4gICAgICB0YXJnZXQgPSBiYWNrZG9vcnNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogYmFja2Rvb3JzLmxlbmd0aCldO1xuICAgIH0gZWxzZSBpZiAoZXhwb3NlZFBpcGVzLmxlbmd0aCA+IDApIHtcbiAgICAgIC8vIFBpY2sgYSBwaXBlIHRoYXQgY3VycmVudGx5IGhhcyBvciByZWNlbnRseSBoYWQgcGxhaW50ZXh0IHRyYWZmaWMsIG9yIGFueSBwaXBlXG4gICAgICBjb25zdCBwbGFpbnRleHRQaXBlID0gZXhwb3NlZFBpcGVzLmZpbmQoKHApID0+XG4gICAgICAgIHRoaXMucGFja2V0cy5zb21lKChwaykgPT4gcGsudGlsZVggPT09IHAueCAmJiBway50aWxlWSA9PT0gcC55ICYmIHBrLnNlY3VyaXR5ICE9PSAnZW5jcnlwdGVkJylcbiAgICAgICk7XG4gICAgICB0YXJnZXQgPSBwbGFpbnRleHRQaXBlID8/IGV4cG9zZWRQaXBlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBleHBvc2VkUGlwZXMubGVuZ3RoKV07XG4gICAgfVxuXG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcblxuICAgIHRoaXMuaW50ZXJjZXB0b3JzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB0aWxlWDogdGFyZ2V0LngsXG4gICAgICB0aWxlWTogdGFyZ2V0LnksXG4gICAgICB0YXJnZXRYOiB0YXJnZXQueCxcbiAgICAgIHRhcmdldFk6IHRhcmdldC55LFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBzdGF0ZTogJ3NuaWZmaW5nJyxcbiAgICAgIHRpbWVyOiAwLFxuICAgICAgcHVsc2U6IDAsXG4gICAgfSk7XG5cbiAgICB0aGlzLnF1ZXVlQ29uY2VwdCgnaW50ZXJjZXB0b3InKTtcbiAgICBpZiAodGhpcy5sZXZlbC5hdmFpbGFibGVUb29scy5pbmNsdWRlcygnZmxhZycpKSB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgncGF0dGVybl9mbGFnJyk7XG4gICAgfVxuICAgIHRoaXMuY2Iub25TZngoJ2FsZXJ0JywgMC44NSk7XG4gICAgdGhpcy5jYi5vblN0YXRlQ2hhbmdlKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUludGVyY2VwdG9ycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaW50ZXJjZXB0b3JzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBpYyA9IHRoaXMuaW50ZXJjZXB0b3JzW2ldO1xuICAgICAgaWYgKGljLnN0YXRlID09PSAnbmV1dHJhbGl6ZWQnKSB7XG4gICAgICAgIHRoaXMuaW50ZXJjZXB0b3JzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpYy5wdWxzZSArPSBkdCAqIDQ7XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5ncmlkW2ljLnRpbGVZXT8uW2ljLnRpbGVYXTtcbiAgICAgIGlmICghdGlsZSB8fCB0aWxlLmtpbmQgPT09ICdlbXB0eScgfHwgdGlsZS5xdWFyYW50aW5lVGltZXIgPiAwKSB7XG4gICAgICAgIGljLnN0YXRlID0gJ25ldXRyYWxpemVkJztcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRpbGUgaXMgRTJFRSBsb2NrLCBpbnRlcmNlcHRvciBib3VuY2VzIG9mZiFcbiAgICAgIGlmICh0aWxlLmtpbmQgPT09ICdlMmVlJykge1xuICAgICAgICB0aGlzLmFkZEZsb2F0aW5nVGV4dCh0aWxlLngsIHRpbGUueSwgJ0JMT0NLRUQgQlkgRTJFRSEnLCAnIzEwYjk4MScpO1xuICAgICAgICB0aGlzLnNwYXduUGFydGljbGVzKHRpbGUueCwgdGlsZS55LCAnIzEwYjk4MScsIDEwKTtcbiAgICAgICAgaWMuc3RhdGUgPSAnbmV1dHJhbGl6ZWQnO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGlsZSBoYXMgYSBQYXR0ZXJuIEZsYWcsIGF1dG8tcmVwZWwhXG4gICAgICBpZiAodGlsZS5mbGFnZ2VkKSB7XG4gICAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KHRpbGUueCwgdGlsZS55LCAnRkxBRyBDQVVHSFQgSU5UUlVERVIhJywgJyNjMDg0ZmMnKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSA4MDtcbiAgICAgICAgaWMuc3RhdGUgPSAnbmV1dHJhbGl6ZWQnO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgb25seSBlbmNyeXB0ZWQgcGFja2V0cyBhcmUgcGFzc2luZyBoZXJlXG4gICAgICBjb25zdCBuZWFyYnlFbmNyeXB0ZWQgPSB0aGlzLnBhY2tldHMuc29tZShcbiAgICAgICAgKHApID0+IHAudGlsZVggPT09IHRpbGUueCAmJiBwLnRpbGVZID09PSB0aWxlLnkgJiYgcC5zZWN1cml0eSA9PT0gJ2VuY3J5cHRlZCdcbiAgICAgICk7XG4gICAgICBpZiAobmVhcmJ5RW5jcnlwdGVkICYmIHRpbGUua2luZCAhPT0gJ2JhY2tkb29yJykge1xuICAgICAgICAvLyBFbmNyeXB0ZWQgcGFja2V0cyByZXNpc3Qgc25pZmZpbmchXG4gICAgICAgIGljLnRpbWVyICs9IGR0ICogMC4yNTtcbiAgICAgICAgaWYgKGljLnRpbWVyID4gMy41KSB7XG4gICAgICAgICAgdGhpcy5hZGRGbG9hdGluZ1RleHQodGlsZS54LCB0aWxlLnksICdFMkVFIFJFU0lTVEVEIFNOSUZGJywgJyMzNGQzOTknKTtcbiAgICAgICAgICBpYy5zdGF0ZSA9ICduZXV0cmFsaXplZCc7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIEJ1aWxkIGFub21hbHkgZmFzdGVyIG9uIGJhY2tkb29yc1xuICAgICAgY29uc3QgcmF0ZSA9IHRpbGUua2luZCA9PT0gJ2JhY2tkb29yJyA/IDAuMzIgOiAwLjE3O1xuICAgICAgdGlsZS5hbm9tYWx5ID0gTWF0aC5taW4oMSwgdGlsZS5hbm9tYWx5ICsgZHQgKiByYXRlKTtcbiAgICAgIGlmICh0aWxlLmFub21hbHkgPj0gMSAmJiAhdGlsZS5icmVhY2hlZCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJCcmVhY2goXG4gICAgICAgICAgdGlsZS54LFxuICAgICAgICAgIHRpbGUueSxcbiAgICAgICAgICB0aWxlLmtpbmQgPT09ICdiYWNrZG9vcicgPyAnQkFDS0RPT1IgRVhQTE9JVEVEIScgOiAnUElQRSBCUkVBQ0hFRCEnXG4gICAgICAgICk7XG4gICAgICAgIGljLnN0YXRlID0gJ2V4cGxvaXRpbmcnO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckJyZWFjaCh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbeV0/Llt4XTtcbiAgICBpZiAoIXRpbGUgfHwgdGlsZS5xdWFyYW50aW5lVGltZXIgPiAwKSByZXR1cm47XG4gICAgdGlsZS5icmVhY2hlZCA9IHRydWU7XG4gICAgdGlsZS5icmVhY2hUaW1lciA9IDA7XG4gICAgdGlsZS5wdWxzZSA9IDE7XG4gICAgdGhpcy5icmVhY2hSaXNrID0gTWF0aC5taW4oMTAwLCB0aGlzLmJyZWFjaFJpc2sgKyAxNCk7XG4gICAgdGhpcy5hZGRGbG9hdGluZ1RleHQoeCwgeSwgbGFiZWwsICcjZmI3MTg1Jyk7XG4gICAgdGhpcy5zcGF3blBhcnRpY2xlcyh4LCB5LCAnI2UxMWQ0OCcsIDE2KTtcbiAgICB0aGlzLmNiLm9uU2Z4KCdicmVhY2gnKTtcbiAgICBpZiAodGhpcy5sZXZlbC5hdmFpbGFibGVUb29scy5pbmNsdWRlcygncXVhcmFudGluZScpKSB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdCgncXVhcmFudGluZScpO1xuICAgIH1cbiAgICB0aGlzLmNiLm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3ByZWFkQnJlYWNoRnJvbSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbeV0/Llt4XTtcbiAgICBpZiAoIXRpbGUpIHJldHVybjtcbiAgICBjb25zdCBwb3J0cyA9IGdldFRpbGVQb3J0cyh0aWxlKTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgcG9ydHMpIHtcbiAgICAgIGNvbnN0IG54ID0geCArIERJUl9EWFtkXTtcbiAgICAgIGNvbnN0IG55ID0geSArIERJUl9EWVtkXTtcbiAgICAgIGNvbnN0IG5iID0gdGhpcy5ncmlkW255XT8uW254XTtcbiAgICAgIGlmICghbmIgfHwgbmIubG9ja2VkIHx8IG5iLmtpbmQgPT09ICdlbXB0eScgfHwgbmIuYnJlYWNoZWQgfHwgbmIucXVhcmFudGluZVRpbWVyID4gMCkgY29udGludWU7XG4gICAgICBpZiAobmIua2luZCA9PT0gJ2UyZWUnKSB7XG4gICAgICAgIHRoaXMuYWRkRmxvYXRpbmdUZXh0KG54LCBueSwgJ0UyRUUgSEFMVEVEIFNQUkVBRCcsICcjMTBiOTgxJyk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgaWYgKGdldFRpbGVQb3J0cyhuYikuaW5jbHVkZXMoT1BQT1NJVEVfRElSW2RdKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJCcmVhY2gobngsIG55LCAnQlJFQUNIIFNQUkVBRCEnKTtcbiAgICAgICAgcmV0dXJuOyAvLyBTcHJlYWQgb25lIGhvcCBhdCBhIHRpbWVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZEZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uOiAxLjUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFydGljbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IDAuOCArIE1hdGgucmFuZG9tKCkgKiAxLjQ7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgYWdlOiAwLFxuICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBnZXRBY3RpdmVUdXRvcmlhbFN0ZXAoKSB7XG4gICAgaWYgKCF0aGlzLmxldmVsLmhhc1R1dG9yaWFsIHx8IHRoaXMudHV0b3JpYWxTdGVwID49IExFVkVMXzFfVFVUT1JJQUwubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gTEVWRUxfMV9UVVRPUklBTFt0aGlzLnR1dG9yaWFsU3RlcF07XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgbGl2ZXMgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwoKDEwMCAtIHRoaXMuYnJlYWNoUmlzaykgLyAyMCkpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgb3V0Y29tZTogdGhpcy5vdXRjb21lLFxuICAgICAgbGV2ZWw6IHRoaXMubGV2ZWwuaWQsXG4gICAgICBsZXZlbE5hbWU6IHRoaXMubGV2ZWwubmFtZSxcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXMsXG4gICAgICBkZWxpdmVyZWQ6IHRoaXMuZGVsaXZlcmVkLFxuICAgICAgZW5jcnlwdGVkRGVsaXZlcmVkOiB0aGlzLmVuY3J5cHRlZERlbGl2ZXJlZCxcbiAgICAgIHRhcmdldERlbGl2ZXJpZXM6IHRoaXMubGV2ZWwudGFyZ2V0RGVsaXZlcmllcyxcbiAgICAgIHdhcnJhbnRzRnVsZmlsbGVkOiB0aGlzLndhcnJhbnRzRnVsZmlsbGVkLFxuICAgICAgdGFyZ2V0V2FycmFudHM6IHRoaXMubGV2ZWwudGFyZ2V0V2FycmFudHMsXG4gICAgICBicmVhY2hSaXNrOiBNYXRoLnJvdW5kKHRoaXMuYnJlYWNoUmlzayksXG4gICAgICBhY3RpdmVUb29sOiB0aGlzLmFjdGl2ZVRvb2wsXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgYWN0aXZlQ29uY2VwdDogdGhpcy5hY3RpdmVDb25jZXB0LFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiB0aGlzLnNlbGVjdGVkVGlsZT8ueCA/PyAwLFxuICAgICAgICB5OiB0aGlzLnNlbGVjdGVkVGlsZT8ueSA/PyAwLFxuICAgICAgICBzZWxlY3RlZFRpbGU6IHRoaXMuc2VsZWN0ZWRUaWxlLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2lwaGVyU2ltLCBESVJfRFgsIERJUl9EWSwgZ2V0VGlsZVBvcnRzIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgRGlyZWN0aW9uLCBQYWNrZXQsIFN0cmVhbVR5cGUsIFRpbGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBCb2FyZE1ldHJpY3Mge1xuICBvcmlnaW5YOiBudW1iZXI7XG4gIG9yaWdpblk6IG51bWJlcjtcbiAgY2VsbFNpemU6IG51bWJlcjtcbiAgYm9hcmRXOiBudW1iZXI7XG4gIGJvYXJkSDogbnVtYmVyO1xufVxuXG5jb25zdCBTVFJFQU1fQ09MT1JTOiBSZWNvcmQ8U3RyZWFtVHlwZSwgc3RyaW5nPiA9IHtcbiAgY2hhdDogJyMzNGQzOTknLFxuICBiYW5rOiAnIzM4YmRmOCcsXG4gIG1lZGljYWw6ICcjYTc4YmZhJyxcbn07XG5cbmNvbnN0IFNUUkVBTV9TSE9SVDogUmVjb3JkPFN0cmVhbVR5cGUsIHN0cmluZz4gPSB7XG4gIGNoYXQ6ICdDSEFUJyxcbiAgYmFuazogJ0JBTksnLFxuICBtZWRpY2FsOiAnTUVEJyxcbn07XG5cbmV4cG9ydCBjbGFzcyBDaXJjdWl0UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBtZXRyaWNzOiBCb2FyZE1ldHJpY3MgPSB7IG9yaWdpblg6IDAsIG9yaWdpblk6IDAsIGNlbGxTaXplOiA2NCwgYm9hcmRXOiAwLCBib2FyZEg6IDAgfTtcbiAgaG92ZXJUaWxlOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgcmVzaXplKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMzAwLCBoZWlnaHQpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgfVxuXG4gIGNvbXB1dGVNZXRyaWNzKGNvbHM6IG51bWJlciwgcm93czogbnVtYmVyKTogQm9hcmRNZXRyaWNzIHtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdGhpcy5oZWlnaHQgPiB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGlzU2hvcnRMYW5kc2NhcGUgPSAhaXNQb3J0cmFpdCAmJiB0aGlzLmhlaWdodCA8IDQ2MDtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNQb3J0cmFpdCA/IDE0MiA6IGlzU2hvcnRMYW5kc2NhcGUgPyAxMDQgOiAxMTQ7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzUG9ydHJhaXQgPyAxMzIgOiBpc1Nob3J0TGFuZHNjYXBlID8gODIgOiA5NjtcbiAgICBjb25zdCBzaWRlU2FmZSA9IGlzUG9ydHJhaXQgPyAxNCA6IDMyO1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjIwLCB0aGlzLndpZHRoIC0gc2lkZVNhZmUgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNTAsIHRoaXMuaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIGNvbnN0IGNlbGxTaXplID0gTWF0aC5mbG9vcihNYXRoLm1pbihhdmFpbFcgLyBjb2xzLCBhdmFpbEggLyByb3dzLCA5MikpO1xuICAgIGNvbnN0IGJvYXJkVyA9IGNlbGxTaXplICogY29scztcbiAgICBjb25zdCBib2FyZEggPSBjZWxsU2l6ZSAqIHJvd3M7XG4gICAgY29uc3Qgb3JpZ2luWCA9IE1hdGguZmxvb3IoKHRoaXMud2lkdGggLSBib2FyZFcpIC8gMik7XG4gICAgY29uc3Qgb3JpZ2luWSA9IE1hdGguZmxvb3IodG9wU2FmZSArIChhdmFpbEggLSBib2FyZEgpIC8gMik7XG5cbiAgICB0aGlzLm1ldHJpY3MgPSB7IG9yaWdpblgsIG9yaWdpblksIGNlbGxTaXplLCBib2FyZFcsIGJvYXJkSCB9O1xuICAgIHJldHVybiB0aGlzLm1ldHJpY3M7XG4gIH1cblxuICBzY3JlZW5Ub0dyaWQoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgcHggPSBjbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IHsgb3JpZ2luWCwgb3JpZ2luWSwgY2VsbFNpemUsIGJvYXJkVywgYm9hcmRIIH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgaWYgKHB4IDwgb3JpZ2luWCB8fCBweSA8IG9yaWdpblkgfHwgcHggPj0gb3JpZ2luWCArIGJvYXJkVyB8fCBweSA+PSBvcmlnaW5ZICsgYm9hcmRIKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGguZmxvb3IoKHB4IC0gb3JpZ2luWCkgLyBjZWxsU2l6ZSksXG4gICAgICB5OiBNYXRoLmZsb29yKChweSAtIG9yaWdpblkpIC8gY2VsbFNpemUpLFxuICAgIH07XG4gIH1cblxuICByZW5kZXIoc2ltOiBDaXBoZXJTaW0pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4LCBzaW0uZWxhcHNlZCk7XG5cbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kcmF3VGl0bGVDaXJjdWl0KGN0eCwgc2ltKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgbSA9IHRoaXMuY29tcHV0ZU1ldHJpY3Moc2ltLmNvbHMsIHNpbS5yb3dzKTtcblxuICAgIC8vIEJvYXJkIG91dGVyIGNoYXNzaXMgZnJhbWVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjg4KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBtLm9yaWdpblggLSAxMCwgbS5vcmlnaW5ZIC0gMTAsIG0uYm9hcmRXICsgMjAsIG0uYm9hcmRIICsgMjAsIDE0KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRHJhdyB0aWxlc1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgc2ltLnJvd3M7IHkrKykge1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPCBzaW0uY29sczsgeCsrKSB7XG4gICAgICAgIHRoaXMuZHJhd1RpbGUoY3R4LCBzaW0sIHNpbS5ncmlkW3ldW3hdLCBtKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IHBhY2tldHNcbiAgICBmb3IgKGNvbnN0IHBrdCBvZiBzaW0ucGFja2V0cykge1xuICAgICAgdGhpcy5kcmF3UGFja2V0KGN0eCwgcGt0LCBtKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IHJvZ3VlIGludGVyY2VwdG9yc1xuICAgIGZvciAoY29uc3QgaWMgb2Ygc2ltLmludGVyY2VwdG9ycykge1xuICAgICAgdGhpcy5kcmF3SW50ZXJjZXB0b3IoY3R4LCBpYy50aWxlWCwgaWMudGlsZVksIGljLnB1bHNlLCBtKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IHR1dG9yaWFsIGhpZ2hsaWdodCByaW5nXG4gICAgY29uc3QgdHV0ID0gc2ltLmdldEFjdGl2ZVR1dG9yaWFsU3RlcCgpO1xuICAgIGlmICh0dXQ/LmhpZ2hsaWdodFRpbGUpIHtcbiAgICAgIHRoaXMuZHJhd1R1dG9yaWFsU3BvdGxpZ2h0KGN0eCwgdHV0LmhpZ2hsaWdodFRpbGUueCwgdHV0LmhpZ2hsaWdodFRpbGUueSwgc2ltLmVsYXBzZWQsIG0pO1xuICAgIH1cblxuICAgIC8vIERyYXcgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHNpbS5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAuYWdlIC8gcC5saWZlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhcbiAgICAgICAgbS5vcmlnaW5YICsgKHAueCArIDAuNSkgKiBtLmNlbGxTaXplLFxuICAgICAgICBtLm9yaWdpblkgKyAocC55ICsgMC41KSAqIG0uY2VsbFNpemUsXG4gICAgICAgIHAuc2l6ZSxcbiAgICAgICAgMCxcbiAgICAgICAgTWF0aC5QSSAqIDJcbiAgICAgICk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGZsb2F0aW5nIGNhbGxvdXRzXG4gICAgZm9yIChjb25zdCBmdCBvZiBzaW0uZmxvYXRpbmdUZXh0cykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gZnQuYWdlIC8gZnQuZHVyYXRpb24pO1xuICAgICAgY29uc3QgZnggPSBtLm9yaWdpblggKyAoZnQueCArIDAuNSkgKiBtLmNlbGxTaXplO1xuICAgICAgY29uc3QgZnkgPSBtLm9yaWdpblkgKyAoZnQueSArIDAuMjUpICogbS5jZWxsU2l6ZTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDEyLCBNYXRoLmZsb29yKG0uY2VsbFNpemUgKiAwLjIpKX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTUsIDIzLCA0MiwgMC45MiknO1xuICAgICAgY3R4LnN0cm9rZVRleHQoZnQudGV4dCwgZngsIGZ5KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmdC5jb2xvcjtcbiAgICAgIGN0eC5maWxsVGV4dChmdC50ZXh0LCBmeCwgZnkpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2Ryb3AoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjQyLFxuICAgICAgNDAsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjg1XG4gICAgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzE2MjUzYicpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMGIxMjIwJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSB2ZWN0b3IgY2lyY3VpdCBkb3QgZ3JpZFxuICAgIGNvbnN0IHN0ZXAgPSAzNjtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjA4KSc7XG4gICAgZm9yIChsZXQgeSA9IChzdGVwIC8gMik7IHkgPCB0aGlzLmhlaWdodDsgeSArPSBzdGVwKSB7XG4gICAgICBmb3IgKGxldCB4ID0gKHN0ZXAgLyAyKTsgeCA8IHRoaXMud2lkdGg7IHggKz0gc3RlcCkge1xuICAgICAgICBjdHguZmlsbFJlY3QoeCAtIDEsIHkgLSAxLCAyLCAyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgYW5pbWF0ZWQgc2NhbmxpbmUgc2hpbW1lclxuICAgIGNvbnN0IHNjYW5ZID0gKCh0aW1lICogMjgpICUgKHRoaXMuaGVpZ2h0ICsgMTYwKSkgLSA4MDtcbiAgICBjb25zdCBzY2FuR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBzY2FuWSAtIDYwLCAwLCBzY2FuWSArIDYwKTtcbiAgICBzY2FuR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTYsIDE4NSwgMTI5LCAwKScpO1xuICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4wNCknKTtcbiAgICBzY2FuR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTYsIDE4NSwgMTI5LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzY2FuR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgc2NhblkgLSA2MCwgdGhpcy53aWR0aCwgMTIwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGxlQ2lyY3VpdChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBDaXBoZXJTaW0pOiB2b2lkIHtcbiAgICBjb25zdCByb3dzID0gNjtcbiAgICBjb25zdCBzcGFjaW5nID0gdGhpcy5oZWlnaHQgLyAocm93cyArIDEpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzOyByKyspIHtcbiAgICAgIGNvbnN0IHkgPSBzcGFjaW5nICogKHIgKyAxKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4xNiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY29uc3Qga2lua1ggPSB0aGlzLndpZHRoICogKDAuMjIgKyAociAlIDMpICogMC4yNSk7XG4gICAgICBjdHgubGluZVRvKGtpbmtYLCB5KTtcbiAgICAgIGN0eC5saW5lVG8oa2lua1ggKyAzMiwgeSArIChyICUgMiA9PT0gMCA/IC0xOCA6IDE4KSk7XG4gICAgICBjdHgubGluZVRvKHRoaXMud2lkdGgsIHkgKyAociAlIDIgPT09IDAgPyAtMTggOiAxOCkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgdHAgb2Ygc2ltLnRpdGxlUGFja2V0cykge1xuICAgICAgY29uc3QgYmFzZVkgPSBzcGFjaW5nICogKHRwLnJvdyArIDEpO1xuICAgICAgY29uc3QgcHggPSB0cC54ICogdGhpcy53aWR0aDtcbiAgICAgIGNvbnN0IGtpbmtYID0gdGhpcy53aWR0aCAqICgwLjIyICsgKHRwLnJvdyAlIDMpICogMC4yNSk7XG4gICAgICBsZXQgcHkgPSBiYXNlWTtcbiAgICAgIGlmIChweCA+IGtpbmtYICsgMzIpIHtcbiAgICAgICAgcHkgPSBiYXNlWSArICh0cC5yb3cgJSAyID09PSAwID8gLTE4IDogMTgpO1xuICAgICAgfSBlbHNlIGlmIChweCA+IGtpbmtYKSB7XG4gICAgICAgIGNvbnN0IHQgPSAocHggLSBraW5rWCkgLyAzMjtcbiAgICAgICAgcHkgPSBiYXNlWSArIHQgKiAodHAucm93ICUgMiA9PT0gMCA/IC0xOCA6IDE4KTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSB0cC5lbmNyeXB0ZWQgPyAnIzEwYjk4MScgOiAnI2Y1OWUwYic7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSB0cC5lbmNyeXB0ZWQgPyAnIzEwYjk4MScgOiAnI2Y1OWUwYic7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaWxlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IENpcGhlclNpbSwgdGlsZTogVGlsZSwgbTogQm9hcmRNZXRyaWNzKTogdm9pZCB7XG4gICAgY29uc3QgcHggPSBtLm9yaWdpblggKyB0aWxlLnggKiBtLmNlbGxTaXplO1xuICAgIGNvbnN0IHB5ID0gbS5vcmlnaW5ZICsgdGlsZS55ICogbS5jZWxsU2l6ZTtcbiAgICBjb25zdCBzID0gbS5jZWxsU2l6ZTtcbiAgICBjb25zdCBjeCA9IHB4ICsgcyAvIDI7XG4gICAgY29uc3QgY3kgPSBweSArIHMgLyAyO1xuICAgIGNvbnN0IHBhZCA9IDM7XG5cbiAgICBjb25zdCBpc0hvdmVyID0gdGhpcy5ob3ZlclRpbGU/LnggPT09IHRpbGUueCAmJiB0aGlzLmhvdmVyVGlsZT8ueSA9PT0gdGlsZS55O1xuXG4gICAgLy8gVGlsZSBiYXNlIHBsYXRlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBsZXQgZmlsbCA9ICcjMTYyMTMzJztcbiAgICBsZXQgc3Ryb2tlID0gJyMyNTM1NGQnO1xuICAgIGlmICh0aWxlLmtpbmQgPT09ICdibG9ja2VkJykge1xuICAgICAgZmlsbCA9ICcjMGYxNzJhJztcbiAgICAgIHN0cm9rZSA9ICcjMWUyOTNiJztcbiAgICB9IGVsc2UgaWYgKHRpbGUuYnJlYWNoZWQpIHtcbiAgICAgIGZpbGwgPSAncmdiYSgxNTksIDE4LCA1NywgMC40MiknO1xuICAgICAgc3Ryb2tlID0gJyNmYjcxODUnO1xuICAgIH0gZWxzZSBpZiAodGlsZS5xdWFyYW50aW5lVGltZXIgPiAwKSB7XG4gICAgICBmaWxsID0gJ3JnYmEoMTQsIDExNiwgMTQ0LCAwLjMyKSc7XG4gICAgICBzdHJva2UgPSAnIzIyZDNlZSc7XG4gICAgfSBlbHNlIGlmICh0aWxlLmtpbmQgPT09ICdlMmVlJykge1xuICAgICAgZmlsbCA9ICdyZ2JhKDYsIDc4LCA1OSwgMC40NSknO1xuICAgICAgc3Ryb2tlID0gJyMxMGI5ODEnO1xuICAgIH0gZWxzZSBpZiAodGlsZS5raW5kID09PSAnd2FycmFudCcpIHtcbiAgICAgIGZpbGwgPSAncmdiYSgxMiwgNzQsIDExMCwgMC40NSknO1xuICAgICAgc3Ryb2tlID0gJyMzOGJkZjgnO1xuICAgIH0gZWxzZSBpZiAodGlsZS5raW5kID09PSAnYmFja2Rvb3InKSB7XG4gICAgICBmaWxsID0gJ3JnYmEoMTI0LCA0NSwgMTgsIDAuNDgpJztcbiAgICAgIHN0cm9rZSA9ICcjZjk3MzE2JztcbiAgICB9IGVsc2UgaWYgKHRpbGUua2luZCA9PT0gJ3NvdXJjZScgfHwgdGlsZS5raW5kID09PSAnZGVzdCcpIHtcbiAgICAgIGZpbGwgPSAnIzFlMjkzYic7XG4gICAgICBzdHJva2UgPSB0aWxlLnN0cmVhbSA/IFNUUkVBTV9DT0xPUlNbdGlsZS5zdHJlYW1dIDogJyMzNGQzOTknO1xuICAgIH1cblxuICAgIGlmIChpc0hvdmVyICYmICF0aWxlLmxvY2tlZCkge1xuICAgICAgc3Ryb2tlID0gJyMzNGQzOTknO1xuICAgIH1cblxuICAgIGN0eC5maWxsU3R5bGUgPSBmaWxsO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gaXNIb3ZlciB8fCB0aWxlLmJyZWFjaGVkID8gMiA6IDEuMjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHB4ICsgcGFkLCBweSArIHBhZCwgcyAtIHBhZCAqIDIsIHMgLSBwYWQgKiAyLCA4KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFB1bHNlIGZsYXNoIHJpbmdcbiAgICBpZiAodGlsZS5wdWxzZSA+IDAuMDUpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDUyLCAyMTEsIDE1MywgJHt0aWxlLnB1bHNlICogMC43fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcHggKyBwYWQsIHB5ICsgcGFkLCBzIC0gcGFkICogMiwgcyAtIHBhZCAqIDIsIDgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEJsb2NrZWQgaGF6YXJkIGhhdGNoXG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ2Jsb2NrZWQnKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFlMjkzYic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHggKyAxMCwgcHkgKyAxMCk7XG4gICAgICBjdHgubGluZVRvKHB4ICsgcyAtIDEwLCBweSArIHMgLSAxMCk7XG4gICAgICBjdHgubW92ZVRvKHB4ICsgcyAtIDEwLCBweSArIDEwKTtcbiAgICAgIGN0eC5saW5lVG8ocHggKyAxMCwgcHkgKyBzIC0gMTApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBEcmF3IHBpcGUgY29ubmVjdGlvbnNcbiAgICBjb25zdCBwb3J0cyA9IGdldFRpbGVQb3J0cyh0aWxlKTtcbiAgICBpZiAocG9ydHMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5kcmF3UGlwZUNvbmR1aXQoY3R4LCB0aWxlLCBwb3J0cywgcHgsIHB5LCBzKTtcbiAgICB9XG5cbiAgICAvLyBTcGVjaWFsIG5vZGUgZW1ibGVtc1xuICAgIGlmICh0aWxlLmtpbmQgPT09ICdzb3VyY2UnIHx8IHRpbGUua2luZCA9PT0gJ2Rlc3QnKSB7XG4gICAgICB0aGlzLmRyYXdFbmRwb2ludEJhZGdlKGN0eCwgdGlsZSwgY3gsIGN5LCBzKTtcbiAgICB9IGVsc2UgaWYgKHRpbGUua2luZCA9PT0gJ2UyZWUnKSB7XG4gICAgICB0aGlzLmRyYXdQYWRsb2NrSWNvbihjdHgsIGN4LCBjeSwgcyAqIDAuMjQsICcjMzRkMzk5JywgdHJ1ZSk7XG4gICAgfSBlbHNlIGlmICh0aWxlLmtpbmQgPT09ICd3YXJyYW50Jykge1xuICAgICAgdGhpcy5kcmF3V2FycmFudFNlYWwoY3R4LCBjeCwgY3ksIHMgKiAwLjI0KTtcbiAgICB9IGVsc2UgaWYgKHRpbGUua2luZCA9PT0gJ2JhY2tkb29yJykge1xuICAgICAgdGhpcy5kcmF3QmFja2Rvb3JJY29uKGN0eCwgY3gsIGN5LCBzICogMC4yNCwgc2ltLmVsYXBzZWQpO1xuICAgIH1cblxuICAgIC8vIEFub21hbHkgd2FybmluZyBzaGltbWVyXG4gICAgaWYgKHRpbGUuYW5vbWFseSA+IDAuMTIgJiYgIXRpbGUuYnJlYWNoZWQgJiYgdGlsZS5xdWFyYW50aW5lVGltZXIgPD0gMCkge1xuICAgICAgY29uc3QgZ2xvdyA9IDAuMjUgKyAwLjM1ICogTWF0aC5zaW4oc2ltLmVsYXBzZWQgKiA5KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDE5MiwgMTMyLCAyNTIsICR7Z2xvdyArIHRpbGUuYW5vbWFseSAqIDAuNH0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcHggKyA1LCBweSArIDUsIHMgLSAxMCwgcyAtIDEwLCA2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfVxuXG4gICAgLy8gUGF0dGVybiBGbGFnIG1hcmtlclxuICAgIGlmICh0aWxlLmZsYWdnZWQpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2MwODRmYyc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4ICsgcyAtIDExLCBweSArIDExLCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFF1YXJhbnRpbmUgc2hpZWxkIG92ZXJsYXlcbiAgICBpZiAodGlsZS5xdWFyYW50aW5lVGltZXIgPiAwKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzIyZDNlZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHMgKiAwLjMyLCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArICh0aWxlLnF1YXJhbnRpbmVUaW1lciAvIDMuMikgKiBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2NmZmFmZSc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLm1heCgxMCwgTWF0aC5mbG9vcihzICogMC4xNikpfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdTRUFMRUQnLCBjeCwgY3kpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQaXBlQ29uZHVpdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB0aWxlOiBUaWxlLFxuICAgIHBvcnRzOiBEaXJlY3Rpb25bXSxcbiAgICBweDogbnVtYmVyLFxuICAgIHB5OiBudW1iZXIsXG4gICAgczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gcHggKyBzIC8gMjtcbiAgICBjb25zdCBjeSA9IHB5ICsgcyAvIDI7XG4gICAgY29uc3Qgb3V0ZXJXID0gTWF0aC5tYXgoMTAsIHMgKiAwLjI2KTtcbiAgICBjb25zdCBpbm5lclcgPSBNYXRoLm1heCg0LCBzICogMC4xKTtcblxuICAgIGNvbnN0IHRyYWNlQ29sb3IgPSB0aWxlLmJyZWFjaGVkXG4gICAgICA/ICcjZmI3MTg1J1xuICAgICAgOiB0aWxlLmtpbmQgPT09ICdiYWNrZG9vcidcbiAgICAgICAgPyAnI2Y5NzMxNidcbiAgICAgICAgOiB0aWxlLmtpbmQgPT09ICdlMmVlJ1xuICAgICAgICAgID8gJyMxMGI5ODEnXG4gICAgICAgICAgOiB0aWxlLmtpbmQgPT09ICd3YXJyYW50J1xuICAgICAgICAgICAgPyAnIzM4YmRmOCdcbiAgICAgICAgICAgIDogJyMzNGQzOTknO1xuXG4gICAgLy8gT3V0ZXIgY2FzaW5nXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzQxNWUnO1xuICAgIGN0eC5saW5lV2lkdGggPSBvdXRlclc7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgcG9ydHMpIHtcbiAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBESVJfRFhbZF0gKiAocyAvIDIpLCBjeSArIERJUl9EWVtkXSAqIChzIC8gMikpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciBnbG93aW5nIHRyYWNlXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdHJhY2VDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gaW5uZXJXO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgcG9ydHMpIHtcbiAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBESVJfRFhbZF0gKiAocyAvIDIpLCBjeSArIERJUl9EWVtkXSAqIChzIC8gMikpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDZW50ZXIgaHViIGpvaW50XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGYxNzJhJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSB0cmFjZUNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgTWF0aC5tYXgoNSwgcyAqIDAuMTEpLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdFbmRwb2ludEJhZGdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHRpbGU6IFRpbGUsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjb2wgPSB0aWxlLnN0cmVhbSA/IFNUUkVBTV9DT0xPUlNbdGlsZS5zdHJlYW1dIDogJyMzNGQzOTknO1xuICAgIGNvbnN0IHIgPSBzICogMC4zO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBmMTcyYSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCB0YWcgPSB0aWxlLnN0cmVhbSA/IFNUUkVBTV9TSE9SVFt0aWxlLnN0cmVhbV0gOiAnSFVCJztcbiAgICBjdHguZmlsbFN0eWxlID0gY29sO1xuICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDEwLCBNYXRoLmZsb29yKHMgKiAwLjE3KSl9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGFnLCBjeCwgY3kgLSBzICogMC4wNCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNjYmQ1ZTEnO1xuICAgIGN0eC5mb250ID0gYDYwMCAke01hdGgubWF4KDgsIE1hdGguZmxvb3IocyAqIDAuMTIpKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFRleHQodGlsZS5raW5kID09PSAnc291cmNlJyA/ICdTUkMnIDogJ0RTVCcsIGN4LCBjeSArIHMgKiAwLjE0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhZGxvY2tJY29uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBsb2NrZWQ6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNjRlM2InO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByICogMS4xNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU2hhY2tsZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSAtIHIgKiAwLjI1LCByICogMC40MiwgTWF0aC5QSSwgMCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTG9jayBib2R5XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgY3ggLSByICogMC41MiwgY3kgLSByICogMC4xOCwgciAqIDEuMDQsIHIgKiAwLjg1LCAzKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgaWYgKGxvY2tlZCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMDY0ZTNiJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5ICsgciAqIDAuMjIsIHIgKiAwLjE2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2FycmFudFNlYWwoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGM0YTZlJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAxLjE1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNYWduaWZ5aW5nIGxlbnMgLyBjb3VydCBzZWFsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlMGYyZmUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4IC0gciAqIDAuMTUsIGN5IC0gciAqIDAuMTUsIHIgKiAwLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3ggKyByICogMC4xNCwgY3kgKyByICogMC4xNCk7XG4gICAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjUyLCBjeSArIHIgKiAwLjUyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkb29ySWNvbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHB1bHNlID0gMC44NSArIDAuMTUgKiBNYXRoLnNpbih0aW1lICogNik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2MyZDEyJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y5NzMxNic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAxLjE1ICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNrZWxldG9uIGtleSBzeW1ib2xcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZlZDdhYSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCAtIHIgKiAwLjM1LCBjeSwgciAqIDAuMjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gciAqIDAuMDUsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgciAqIDAuNTgsIGN5KTtcbiAgICBjdHgubW92ZVRvKGN4ICsgciAqIDAuMzUsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgciAqIDAuMzUsIGN5ICsgciAqIDAuMyk7XG4gICAgY3R4Lm1vdmVUbyhjeCArIHIgKiAwLjU1LCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjU1LCBjeSArIHIgKiAwLjI1KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhY2tldChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcGt0OiBQYWNrZXQsIG06IEJvYXJkTWV0cmljcyk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSBtLmNlbGxTaXplO1xuICAgIGNvbnN0IGN4ID0gbS5vcmlnaW5YICsgKHBrdC50aWxlWCArIDAuNSkgKiBzO1xuICAgIGNvbnN0IGN5ID0gbS5vcmlnaW5ZICsgKHBrdC50aWxlWSArIDAuNSkgKiBzO1xuXG4gICAgbGV0IHggPSBjeDtcbiAgICBsZXQgeSA9IGN5O1xuICAgIGlmIChwa3QucHJvZ3Jlc3MgPCAwLjUpIHtcbiAgICAgIGNvbnN0IHQgPSBwa3QucHJvZ3Jlc3MgKiAyO1xuICAgICAgY29uc3Qgc3ggPSBjeCArIERJUl9EWFtwa3QuZnJvbURpcl0gKiAocyAvIDIpO1xuICAgICAgY29uc3Qgc3kgPSBjeSArIERJUl9EWVtwa3QuZnJvbURpcl0gKiAocyAvIDIpO1xuICAgICAgeCA9IHN4ICsgKGN4IC0gc3gpICogdDtcbiAgICAgIHkgPSBzeSArIChjeSAtIHN5KSAqIHQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHQgPSAocGt0LnByb2dyZXNzIC0gMC41KSAqIDI7XG4gICAgICBjb25zdCBleCA9IGN4ICsgRElSX0RYW3BrdC50b0Rpcl0gKiAocyAvIDIpO1xuICAgICAgY29uc3QgZXkgPSBjeSArIERJUl9EWVtwa3QudG9EaXJdICogKHMgLyAyKTtcbiAgICAgIHggPSBjeCArIChleCAtIGN4KSAqIHQ7XG4gICAgICB5ID0gY3kgKyAoZXkgLSBjeSkgKiB0O1xuICAgIH1cblxuICAgIGNvbnN0IGNvbG9yID1cbiAgICAgIHBrdC5zZWN1cml0eSA9PT0gJ2VuY3J5cHRlZCdcbiAgICAgICAgPyAnIzEwYjk4MSdcbiAgICAgICAgOiBwa3Quc2VjdXJpdHkgPT09ICdiYWNrZG9vcmVkJ1xuICAgICAgICAgID8gJyNmOTczMTYnXG4gICAgICAgICAgOiAnI2ZiYmYyNCc7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGNvbnN0IHIgPSBNYXRoLm1heCg1LjUsIHMgKiAwLjEzKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIElubmVyIGJyaWdodCBjb3JlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByICogMC4zOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ludGVyY2VwdG9yKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGd4OiBudW1iZXIsXG4gICAgZ3k6IG51bWJlcixcbiAgICBwdWxzZTogbnVtYmVyLFxuICAgIG06IEJvYXJkTWV0cmljc1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBzID0gbS5jZWxsU2l6ZTtcbiAgICBjb25zdCBjeCA9IG0ub3JpZ2luWCArIChneCArIDAuNSkgKiBzO1xuICAgIGNvbnN0IGN5ID0gbS5vcmlnaW5ZICsgKGd5ICsgMC41KSAqIHM7XG4gICAgY29uc3QgciA9IHMgKiAoMC4yOCArIDAuMDQgKiBNYXRoLnNpbihwdWxzZSkpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiNzE4NSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIyNSwgMjksIDcyLCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG5cbiAgICAvLyBKYWdnZWQgY3JpbXNvbiBkaWFtb25kL3JhZGFyIGVtYmxlbVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyA4ICsgcHVsc2UgKiAwLjI1O1xuICAgICAgY29uc3QgcmFkID0gaSAlIDIgPT09IDAgPyByICogMS4xNSA6IHIgKiAwLjYyO1xuICAgICAgY29uc3QgdnggPSBjeCArIE1hdGguY29zKGFuZykgKiByYWQ7XG4gICAgICBjb25zdCB2eSA9IGN5ICsgTWF0aC5zaW4oYW5nKSAqIHJhZDtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHZ4LCB2eSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8odngsIHZ5KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmMWYyJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHV0b3JpYWxTcG90bGlnaHQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgZ3g6IG51bWJlcixcbiAgICBneTogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBtOiBCb2FyZE1ldHJpY3NcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcHggPSBtLm9yaWdpblggKyBneCAqIG0uY2VsbFNpemU7XG4gICAgY29uc3QgcHkgPSBtLm9yaWdpblkgKyBneSAqIG0uY2VsbFNpemU7XG4gICAgY29uc3QgcyA9IG0uY2VsbFNpemU7XG4gICAgY29uc3QgZXhwYW5kID0gMyArIE1hdGguc2luKHRpbWUgKiA2KSAqIDM7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzRkMzk5JztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnIzM0ZDM5OSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHB4IC0gZXhwYW5kLCBweSAtIGV4cGFuZCwgcyArIGV4cGFuZCAqIDIsIHMgKyBleHBhbmQgKiAyLCAxMCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcik7XG4gICAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHIpO1xuICAgIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcik7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDT05DRVBUUyB9IGZyb20gJy4vY29uY2VwdHMnO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgQ2lyY3VpdFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBDaXBoZXJTaW0gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIFNhdmVEYXRhLCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnY2lwaGVyX2NpcmN1aXRfc2F2ZV92MSc7XG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZExldmVsOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGNvbXBsZXRlZExldmVsczogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG59O1xuXG5jb25zdCBUT09MX01FVEE6IFJlY29yZDxUb29sSWQsIHsgbGFiZWw6IHN0cmluZzsgZ2x5cGg6IHN0cmluZyB9PiA9IHtcbiAgcm90YXRlOiB7IGxhYmVsOiAnUm90YXRlJywgZ2x5cGg6ICdcdTI3RjMnIH0sXG4gIHBpcGVfc3RyYWlnaHQ6IHsgbGFiZWw6ICdTdHJhaWdodCcsIGdseXBoOiAnXHUyNTAxJyB9LFxuICBwaXBlX2Nvcm5lcjogeyBsYWJlbDogJ0Nvcm5lcicsIGdseXBoOiAnXHUyNTE3JyB9LFxuICBwaXBlX3RlZTogeyBsYWJlbDogJ1QtUGlwZScsIGdseXBoOiAnXHUyNTMzJyB9LFxuICBlMmVlOiB7IGxhYmVsOiAnRTJFRSBMb2NrJywgZ2x5cGg6ICdcdUQ4M0RcdUREMTInIH0sXG4gIHdhcnJhbnQ6IHsgbGFiZWw6ICdXYXJyYW50JywgZ2x5cGg6ICdcdTI2OTYnIH0sXG4gIGJhY2tkb29yOiB7IGxhYmVsOiAnQmFja2Rvb3InLCBnbHlwaDogJ1x1RDgzRFx1RERERCcgfSxcbiAgZmxhZzogeyBsYWJlbDogJ0ZsYWcnLCBnbHlwaDogJ1x1MjY5MScgfSxcbiAgcXVhcmFudGluZTogeyBsYWJlbDogJ1F1YXJhbnRpbmUnLCBnbHlwaDogJ1x1RDgzRFx1REVFMScgfSxcbn07XG5cbmNvbnN0IGlzVG91Y2hEZXZpY2UgPSAoKSA9PlxuICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICB3aW5kb3cubWF0Y2hNZWRpYSAmJlxuICB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuXG5jbGFzcyBDaXBoZXJDaXJjdWl0QXBwIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBDaXJjdWl0UmVuZGVyZXI7XG4gIHByaXZhdGUgYXVkaW86IEdhbWVBdWRpbztcbiAgcHJpdmF0ZSBzaW06IENpcGhlclNpbTtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFN0YXJ0TGV2ZWwgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZSA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcblxuICAvLyBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbFBpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1waWNrZXInKSE7XG4gIHByaXZhdGUgaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykhO1xuICBwcml2YXRlIGh1ZExldmVsTnVtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1udW0nKSE7XG4gIHByaXZhdGUgaHVkTGV2ZWxOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1uYW1lJykhO1xuICBwcml2YXRlIGh1ZERlbGl2ZXJlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGVsaXZlcmVkJykhO1xuICBwcml2YXRlIGh1ZFdhcnJhbnRQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13YXJyYW50LXBpbGwnKSE7XG4gIHByaXZhdGUgaHVkV2FycmFudHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdhcnJhbnRzJykhO1xuICBwcml2YXRlIGh1ZEJyZWFjaEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJyZWFjaC1maWxsJykhO1xuICBwcml2YXRlIGh1ZEJyZWFjaFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJyZWFjaC10ZXh0JykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXRpdGxlJykhO1xuICBwcml2YXRlIHR1dG9yaWFsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXh0JykhO1xuICBwcml2YXRlIHdhcnJhbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2FycmFudC1iYW5uZXInKSE7XG4gIHByaXZhdGUgd2FycmFudENvZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2FycmFudC1jb2RlJykhO1xuICBwcml2YXRlIHdhcnJhbnREZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dhcnJhbnQtZGVzYycpITtcbiAgcHJpdmF0ZSB3YXJyYW50VGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2FycmFudC10aW1lcicpITtcbiAgcHJpdmF0ZSB0b29sRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLWRvY2snKSE7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1iYWRnZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXN1bW1hcnknKSE7XG4gIHByaXZhdGUgY29uY2VwdFJlYWx3b3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWx3b3JsZCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGlwJykhO1xuICBwcml2YXRlIGNvbmNlcHRPa0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW9rLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeUNsb3NlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWNsb3NlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVzdWx0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW1vZGFsJykhO1xuICBwcml2YXRlIHJlc3VsdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1iYWRnZScpITtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0VGFrZWF3YXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRha2Vhd2F5JykhO1xuICBwcml2YXRlIHJlc0RlbGl2ZXJlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtZGVsaXZlcmVkJykhO1xuICBwcml2YXRlIHJlc0UyZWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWUyZWUnKSE7XG4gIHByaXZhdGUgcmVzU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNjb3JlJykhO1xuICBwcml2YXRlIHJlc3VsdFJldHJ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1yZXRyeS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHROZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1uZXh0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBDaXJjdWl0UmVuZGVyZXIodGhpcy5jYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG5cbiAgICB0aGlzLnNpbSA9IG5ldyBDaXBoZXJTaW0oe1xuICAgICAgb25TZng6IChrZXksIHJhdGUpID0+IHRoaXMuYXVkaW8ucGxheShrZXksIHJhdGUpLFxuICAgICAgb25Db25jZXB0VHJpZ2dlcjogKGlkKSA9PiB0aGlzLnNob3dDb25jZXB0TW9kYWwoaWQpLFxuICAgICAgb25TdGF0ZUNoYW5nZTogKCkgPT4gdGhpcy5zeW5jVUkoKSxcbiAgICAgIG9uTGV2ZWxDb21wbGV0ZTogKGxldmVsSWQsIHNjb3JlKSA9PiB0aGlzLmhhbmRsZUxldmVsQ29tcGxldGUobGV2ZWxJZCwgc2NvcmUpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLnJlbmRlckxldmVsUGlja2VyKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB1bmRlZmluZWQpO1xuICAgIH1cblxuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgLi4uKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0JyA/IHJhdyA6IHt9KSxcbiAgICAgIHVubG9ja2VkTGV2ZWw6IE51bWJlci5pc0Zpbml0ZShyYXc/LnVubG9ja2VkTGV2ZWwpID8gTWF0aC5tYXgoMSwgcmF3LnVubG9ja2VkTGV2ZWwhKSA6IDEsXG4gICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXc/LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCByYXcuaGlnaFNjb3JlISkgOiAwLFxuICAgICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5pc0FycmF5KHJhdz8uY29tcGxldGVkTGV2ZWxzKSA/IHJhdy5jb21wbGV0ZWRMZXZlbHMgOiBbXSxcbiAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyYXc/LnNlZW5Db25jZXB0cykgPyByYXcuc2VlbkNvbmNlcHRzIDogW10sXG4gICAgfTtcbiAgICB0aGlzLnNpbS5zZXRTZWVuQ29uY2VwdHModGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdHMpO1xuICAgIHRoaXMucmVuZGVyTGV2ZWxQaWNrZXIoKTtcblxuICAgIHZvaWQgdGhpcy5hdWRpby5pbml0KCk7XG4gICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiB0aGlzLmJ1aWxkU2F2ZVNuYXBzaG90KCkgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG5cbiAgICB0aGlzLmxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5sb29wKHRoaXMubGFzdFRpbWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNhdmVTbmFwc2hvdCgpOiBTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICB1bmxvY2tlZExldmVsOiB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCBNYXRoLnJvdW5kKHRoaXMuc2ltLnNjb3JlKSksXG4gICAgICBjb21wbGV0ZWRMZXZlbHM6IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLFxuICAgICAgc2VlbkNvbmNlcHRzOiB0aGlzLnNpbS5nZXRTZWVuQ29uY2VwdHMoKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMZXZlbENvbXBsZXRlKGxldmVsSWQ6IG51bWJlciwgc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobGV2ZWxJZCkpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLnB1c2gobGV2ZWxJZCk7XG4gICAgfVxuICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZExldmVsLFxuICAgICAgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCwgbGV2ZWxJZCArIDEpXG4gICAgKTtcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCBNYXRoLnJvdW5kKHNjb3JlKSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWknKTtcbiAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLnNlbGVjdGVkU3RhcnRMZXZlbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0uYWN0aXZlQ29uY2VwdCkgcmV0dXJuO1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9HcmlkKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGlmIChjZWxsKSB7XG4gICAgICAgIHRoaXMuc2ltLmNsaWNrVGlsZShjZWxsLngsIGNlbGwueSk7XG4gICAgICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuaG92ZXJUaWxlID0gbnVsbDtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJlci5ob3ZlclRpbGUgPSB0aGlzLnJlbmRlcmVyLnNjcmVlblRvR3JpZChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcmVyLmhvdmVyVGlsZSA9IG51bGw7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbmNlcHRPa0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLmRpc21pc3NDb25jZXB0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aScpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ2xvc3NhcnlDbG9zZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWknKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aScpO1xuICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMuc2ltLmxldmVsSW5kZXgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXN1bHRSZXRyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWknKTtcbiAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLnNpbS5sZXZlbEluZGV4KTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVzdWx0TmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWknKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5zaW0ubGV2ZWxJbmRleCArIDEpICUgTEVWRUxTLmxlbmd0aDtcbiAgICAgIHRoaXMuc3RhcnRMZXZlbChuZXh0SWR4KTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLnNlbGVjdGVkU3RhcnRMZXZlbCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbS5hY3RpdmVDb25jZXB0ICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRXNjYXBlJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNpbS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmIGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgLy8gTnVtYmVyIGtleXMgMS4uOSBzZWxlY3QgYXZhaWxhYmxlIHRvb2xzXG4gICAgICBjb25zdCBudW0gPSBwYXJzZUludChlLmtleSwgMTApO1xuICAgICAgaWYgKG51bSA+PSAxICYmIG51bSA8PSB0aGlzLnNpbS5sZXZlbC5hdmFpbGFibGVUb29scy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0VG9vbCh0aGlzLnNpbS5sZXZlbC5hdmFpbGFibGVUb29sc1tudW0gLSAxXSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gS2V5Ym9hcmQgY3Vyc29yIG5hdmlnYXRpb25cbiAgICAgIGNvbnN0IGN1ciA9IHRoaXMuc2ltLnNlbGVjdGVkVGlsZSA/PyB7IHg6IDEsIHk6IDEgfTtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnZCcgfHwgZS5rZXkgPT09ICdEJykge1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RlZFRpbGUgPSB7IHg6IE1hdGgubWluKHRoaXMuc2ltLmNvbHMgLSAxLCBjdXIueCArIDEpLCB5OiBjdXIueSB9O1xuICAgICAgICB0aGlzLnJlbmRlcmVyLmhvdmVyVGlsZSA9IHRoaXMuc2ltLnNlbGVjdGVkVGlsZTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RlZFRpbGUgPSB7IHg6IE1hdGgubWF4KDAsIGN1ci54IC0gMSksIHk6IGN1ci55IH07XG4gICAgICAgIHRoaXMucmVuZGVyZXIuaG92ZXJUaWxlID0gdGhpcy5zaW0uc2VsZWN0ZWRUaWxlO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93RG93bicgfHwgZS5rZXkgPT09ICdzJyB8fCBlLmtleSA9PT0gJ1MnKSB7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdGVkVGlsZSA9IHsgeDogY3VyLngsIHk6IE1hdGgubWluKHRoaXMuc2ltLnJvd3MgLSAxLCBjdXIueSArIDEpIH07XG4gICAgICAgIHRoaXMucmVuZGVyZXIuaG92ZXJUaWxlID0gdGhpcy5zaW0uc2VsZWN0ZWRUaWxlO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykge1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RlZFRpbGUgPSB7IHg6IGN1ci54LCB5OiBNYXRoLm1heCgwLCBjdXIueSAtIDEpIH07XG4gICAgICAgIHRoaXMucmVuZGVyZXIuaG92ZXJUaWxlID0gdGhpcy5zaW0uc2VsZWN0ZWRUaWxlO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2ltLmNsaWNrVGlsZShjdXIueCwgY3VyLnkpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYVByZXNzZWQgPSBwYWQuYnV0dG9uc1swXT8ucHJlc3NlZDtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnICYmIGFQcmVzc2VkKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjU7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5zZWxlY3RlZFN0YXJ0TGV2ZWwpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zaW0uYWN0aXZlQ29uY2VwdCAmJiBhUHJlc3NlZCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI1O1xuICAgICAgdGhpcy5zaW0uZGlzbWlzc0NvbmNlcHQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBjdXIgPSB0aGlzLnNpbS5zZWxlY3RlZFRpbGUgPz8geyB4OiAxLCB5OiAxIH07XG4gICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGF5ID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICBpZiAoYXggPiAwLjUgfHwgcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLnNpbS5zZWxlY3RlZFRpbGUgPSB7IHg6IE1hdGgubWluKHRoaXMuc2ltLmNvbHMgLSAxLCBjdXIueCArIDEpLCB5OiBjdXIueSB9O1xuICAgICAgdGhpcy5yZW5kZXJlci5ob3ZlclRpbGUgPSB0aGlzLnNpbS5zZWxlY3RlZFRpbGU7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMTY7XG4gICAgfSBlbHNlIGlmIChheCA8IC0wLjUgfHwgcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLnNpbS5zZWxlY3RlZFRpbGUgPSB7IHg6IE1hdGgubWF4KDAsIGN1ci54IC0gMSksIHk6IGN1ci55IH07XG4gICAgICB0aGlzLnJlbmRlcmVyLmhvdmVyVGlsZSA9IHRoaXMuc2ltLnNlbGVjdGVkVGlsZTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xNjtcbiAgICB9IGVsc2UgaWYgKGF5ID4gMC41IHx8IHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5zaW0uc2VsZWN0ZWRUaWxlID0geyB4OiBjdXIueCwgeTogTWF0aC5taW4odGhpcy5zaW0ucm93cyAtIDEsIGN1ci55ICsgMSkgfTtcbiAgICAgIHRoaXMucmVuZGVyZXIuaG92ZXJUaWxlID0gdGhpcy5zaW0uc2VsZWN0ZWRUaWxlO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjE2O1xuICAgIH0gZWxzZSBpZiAoYXkgPCAtMC41IHx8IHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5zaW0uc2VsZWN0ZWRUaWxlID0geyB4OiBjdXIueCwgeTogTWF0aC5tYXgoMCwgY3VyLnkgLSAxKSB9O1xuICAgICAgdGhpcy5yZW5kZXJlci5ob3ZlclRpbGUgPSB0aGlzLnNpbS5zZWxlY3RlZFRpbGU7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMTY7XG4gICAgfSBlbHNlIGlmIChhUHJlc3NlZCkge1xuICAgICAgdGhpcy5zaW0uY2xpY2tUaWxlKGN1ci54LCBjdXIueSk7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxldmVsUGlja2VyKCk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxQaWNrZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGxldmVsLWNoaXAke2lkeCA9PT0gdGhpcy5zZWxlY3RlZFN0YXJ0TGV2ZWwgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgY29uc3QgZG9uZSA9IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGx2bC5pZCkgPyAnIFx1MjcxMycgOiAnJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGAke2x2bC5pZH0uICR7bHZsLm5hbWV9JHtkb25lfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTdGFydExldmVsID0gaWR4O1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWknKTtcbiAgICAgICAgdGhpcy5yZW5kZXJMZXZlbFBpY2tlcigpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVsUGlja2VyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBzdGFydExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2ltLmxvYWRMZXZlbChpbmRleCwgdHJ1ZSk7XG4gICAgdGhpcy5idWlsZFRvb2xEb2NrKCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb29sRG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLnRvb2xEb2NrLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdG9vbCBvZiB0aGlzLnNpbS5sZXZlbC5hdmFpbGFibGVUb29scykge1xuICAgICAgY29uc3QgbWV0YSA9IFRPT0xfTUVUQVt0b29sXTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAndG9vbC1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQudG9vbCA9IHRvb2w7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwidG9vbC1nbHlwaFwiPiR7bWV0YS5nbHlwaH08L3NwYW4+PHNwYW4+JHttZXRhLmxhYmVsfTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdFRvb2wodG9vbCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudG9vbERvY2suYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dDb25jZXB0TW9kYWwoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IENPTkNFUFRTW2lkXTtcbiAgICBpZiAoIWRlZikgcmV0dXJuO1xuICAgIHRoaXMuY29uY2VwdEJhZGdlLnRleHRDb250ZW50ID0gZGVmLmJhZGdlO1xuICAgIHRoaXMuY29uY2VwdEJhZGdlLnN0eWxlLmNvbG9yID0gZGVmLmFjY2VudDtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGRlZi50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRTdW1tYXJ5LnRleHRDb250ZW50ID0gZGVmLnN1bW1hcnk7XG4gICAgdGhpcy5jb25jZXB0UmVhbHdvcmxkLnRleHRDb250ZW50ID0gZGVmLnJlYWxXb3JsZDtcbiAgICB0aGlzLmNvbmNlcHRUaXAudGV4dENvbnRlbnQgPSBgVGlwOiAke2RlZi50aXB9YDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgT2JqZWN0LnZhbHVlcyhDT05DRVBUUykpIHtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxoMyBzdHlsZT1cImNvbG9yOiR7ZGVmLmFjY2VudH1cIj4ke2RlZi50aXRsZX08L2gzPlxuICAgICAgICA8cD4ke2RlZi5zdW1tYXJ5fTwvcD5cbiAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW4tdG9wOjRweDtjb2xvcjojOTRhM2I4O2ZvbnQtc2l6ZToxM3B4O1wiPjxzdHJvbmc+UmVhbCB3b3JsZDo8L3N0cm9uZz4gJHtkZWYucmVhbFdvcmxkfTwvcD5cbiAgICAgIGA7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlSWNvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwcml2YXRlIHN5bmNVSSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIHRoaXMuaHVkTGV2ZWxOdW0udGV4dENvbnRlbnQgPSBgTFZMICR7dGhpcy5zaW0ubGV2ZWwuaWR9YDtcbiAgICB0aGlzLmh1ZExldmVsTmFtZS50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmxldmVsLm5hbWU7XG4gICAgdGhpcy5odWREZWxpdmVyZWQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5kZWxpdmVyZWR9IC8gJHt0aGlzLnNpbS5sZXZlbC50YXJnZXREZWxpdmVyaWVzfWA7XG5cbiAgICBpZiAodGhpcy5zaW0ubGV2ZWwudGFyZ2V0V2FycmFudHMgPiAwKSB7XG4gICAgICB0aGlzLmh1ZFdhcnJhbnRQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5odWRXYXJyYW50cy50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLndhcnJhbnRzRnVsZmlsbGVkfSAvICR7dGhpcy5zaW0ubGV2ZWwudGFyZ2V0V2FycmFudHN9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRXYXJyYW50UGlsbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBjb25zdCByaXNrID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5icmVhY2hSaXNrKTtcbiAgICB0aGlzLmh1ZEJyZWFjaFRleHQudGV4dENvbnRlbnQgPSBgJHtyaXNrfSVgO1xuICAgIHRoaXMuaHVkQnJlYWNoRmlsbC5zdHlsZS53aWR0aCA9IGAke3Jpc2t9JWA7XG4gICAgdGhpcy5odWRCcmVhY2hGaWxsLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgcmlzayA+PSA2NSA/ICcjZmI3MTg1JyA6IHJpc2sgPj0gMzAgPyAnI2ZiYmYyNCcgOiAnIzEwYjk4MSc7XG5cbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGgucm91bmQodGhpcy5zaW0uc2NvcmUpKTtcblxuICAgIC8vIENvbmNlcHQgbW9kYWwgdmlzaWJpbGl0eVxuICAgIGlmICghdGhpcy5zaW0uYWN0aXZlQ29uY2VwdCkge1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gVHV0b3JpYWwgYmFubmVyXG4gICAgY29uc3QgdHV0ID0gdGhpcy5zaW0uZ2V0QWN0aXZlVHV0b3JpYWxTdGVwKCk7XG4gICAgaWYgKHR1dCAmJiAhdGhpcy5zaW0uYWN0aXZlQ29uY2VwdCkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudHV0b3JpYWxUaXRsZS50ZXh0Q29udGVudCA9IHR1dC50aXRsZS50b1VwcGVyQ2FzZSgpO1xuICAgICAgdGhpcy50dXRvcmlhbFRleHQudGV4dENvbnRlbnQgPSBpc1RvdWNoRGV2aWNlKCkgPyB0dXQudG91Y2hJbnN0cnVjdGlvbiA6IHR1dC5pbnN0cnVjdGlvbjtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgV2FycmFudCBiYW5uZXJcbiAgICBjb25zdCBhY3RpdmVXYXJyYW50ID0gdGhpcy5zaW0ud2FycmFudHMuZmluZCgodykgPT4gIXcuZnVsZmlsbGVkICYmICF3LmV4cGlyZWQpO1xuICAgIGlmIChhY3RpdmVXYXJyYW50ICYmICF0dXQpIHtcbiAgICAgIHRoaXMud2FycmFudEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMud2FycmFudENvZGUudGV4dENvbnRlbnQgPSBgVEFSR0VURUQgV0FSUkFOVCAke2FjdGl2ZVdhcnJhbnQuY29kZX0gKCR7YWN0aXZlV2FycmFudC5zdHJlYW0udG9VcHBlckNhc2UoKX0pYDtcbiAgICAgIHRoaXMud2FycmFudERlc2MudGV4dENvbnRlbnQgPSBhY3RpdmVXYXJyYW50LmRlc2NyaXB0aW9uO1xuICAgICAgdGhpcy53YXJyYW50VGltZXIudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoYWN0aXZlV2FycmFudC50aW1lTGVmdCl9c2A7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2FycmFudEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBUb29sIGRvY2sgYWN0aXZlICYgdHV0b3JpYWwgaGlnaGxpZ2h0XG4gICAgY29uc3QgYnV0dG9ucyA9IHRoaXMudG9vbERvY2sucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50b29sLWJ0bicpO1xuICAgIGJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCB0ID0gYnRuLmRhdGFzZXQudG9vbCBhcyBUb29sSWQ7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdCA9PT0gdGhpcy5zaW0uYWN0aXZlVG9vbCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgndG9vbC1wdWxzZScsIEJvb2xlYW4odHV0Py5oaWdobGlnaHRUb29sID09PSB0ICYmIHQgIT09IHRoaXMuc2ltLmFjdGl2ZVRvb2wpKTtcbiAgICB9KTtcblxuICAgIC8vIEdhbWUgb3ZlciAvIFdpbiBtb2RhbFxuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGNvbnN0IHdvbiA9IHRoaXMuc2ltLm91dGNvbWUgPT09ICd3aW4nO1xuICAgICAgdGhpcy5yZXN1bHRCYWRnZS50ZXh0Q29udGVudCA9IHdvbiA/ICdTQ0VOQVJJTyBDT01QTEVURScgOiAnTkVUV09SSyBDT01QUk9NSVNFRCc7XG4gICAgICB0aGlzLnJlc3VsdEJhZGdlLnN0eWxlLmNvbG9yID0gd29uID8gJyMzNGQzOTknIDogJyNmYjcxODUnO1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IHdvblxuICAgICAgICA/IGAke3RoaXMuc2ltLmxldmVsLm5hbWV9IFNlY3VyZWQhYFxuICAgICAgICA6ICdCcmVhY2ggVGhyZXNob2xkIEV4Y2VlZGVkJztcbiAgICAgIGNvbnN0IGUyZWVQY3QgPVxuICAgICAgICB0aGlzLnNpbS5kZWxpdmVyZWQgPiAwXG4gICAgICAgICAgPyBNYXRoLnJvdW5kKCh0aGlzLnNpbS5lbmNyeXB0ZWREZWxpdmVyZWQgLyB0aGlzLnNpbS5kZWxpdmVyZWQpICogMTAwKVxuICAgICAgICAgIDogMDtcbiAgICAgIHRoaXMucmVzdWx0VGFrZWF3YXkudGV4dENvbnRlbnQgPSB3b25cbiAgICAgICAgPyAnR3JlYXQgYXJjaGl0ZWN0dXJlISBaZXJvLUtub3dsZWRnZSBFbmNyeXB0aW9uIGtlcHQgY2l2aWMgZGF0YSBwcml2YXRlIHdoaWxlIHRhcmdldGVkIHdhcnJhbnRzIGFuZCBhY3RpdmUgZGVmZW5zZXMga2VwdCB0aGUgbmV0d29yayBzYWZlLidcbiAgICAgICAgOiAnVW5pdmVyc2FsIGJhY2tkb29ycyBhbmQgdW5lbmNyeXB0ZWQgcGlwZXMgbGV0IFJvZ3VlIEludGVyY2VwdG9ycyBzcHJlYWQgYnJlYWNoZXMuIFRyeSByZXBsYWNpbmcgYmFja2Rvb3JzIHdpdGggWmVyby1Lbm93bGVkZ2UgTG9ja3MgYW5kIHVzaW5nIFF1YXJhbnRpbmUgcXVpY2tseSEnO1xuICAgICAgdGhpcy5yZXNEZWxpdmVyZWQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5kZWxpdmVyZWR9IC8gJHt0aGlzLnNpbS5sZXZlbC50YXJnZXREZWxpdmVyaWVzfWA7XG4gICAgICB0aGlzLnJlc0UyZWUudGV4dENvbnRlbnQgPSBgJHtlMmVlUGN0fSVgO1xuICAgICAgdGhpcy5yZXNTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLnJvdW5kKHRoaXMuc2ltLnNjb3JlKSk7XG4gICAgICB0aGlzLnJlc3VsdE5leHRCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnNpbS5sZXZlbEluZGV4ICsgMSA8IExFVkVMUy5sZW5ndGggPyAnTkVYVCBTQ0VOQVJJTycgOiAnUExBWSBBR0FJTic7XG4gICAgICB0aGlzLnJlc3VsdE5leHRCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXdvbik7XG4gICAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKHdpbmRvdy5pbm5lcldpZHRoLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gdGhpcy5sYXN0VGltZSkgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmxhc3RUaW1lID0gbm93O1xuXG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICAvLyBLZWVwIGxpdmUgdGltZXIvcmlzayByZWFkb3V0cyBzbW9vdGggZHVyaW5nIGFjdGl2ZSBwbGF5XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnNpbS5wYXVzZWQgJiYgIXRoaXMuc2ltLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIGNvbnN0IHJpc2sgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLmJyZWFjaFJpc2spO1xuICAgICAgdGhpcy5odWRCcmVhY2hUZXh0LnRleHRDb250ZW50ID0gYCR7cmlza30lYDtcbiAgICAgIHRoaXMuaHVkQnJlYWNoRmlsbC5zdHlsZS53aWR0aCA9IGAke3Jpc2t9JWA7XG4gICAgICB0aGlzLmh1ZEJyZWFjaEZpbGwuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICAgIHJpc2sgPj0gNjUgPyAnI2ZiNzE4NScgOiByaXNrID49IDMwID8gJyNmYmJmMjQnIDogJyMxMGI5ODEnO1xuXG4gICAgICBjb25zdCBhY3RpdmVXYXJyYW50ID0gdGhpcy5zaW0ud2FycmFudHMuZmluZCgodykgPT4gIXcuZnVsZmlsbGVkICYmICF3LmV4cGlyZWQpO1xuICAgICAgaWYgKGFjdGl2ZVdhcnJhbnQpIHtcbiAgICAgICAgdGhpcy53YXJyYW50VGltZXIudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoYWN0aXZlV2FycmFudC50aW1lTGVmdCl9c2A7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zaW0pO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc2ltLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYuc3luY1VJKCk7XG4gICAgICAgIHNlbGYucmVuZGVyZXIucmVuZGVyKHNlbGYuc2ltKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5zaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5zeW5jVUkoKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzZWxmLnN5bmNVSSgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TGV2ZWwobGV2ZWxJZD86IG51bWJlcikge1xuICAgICAgICBjb25zdCBpZHggPSB0eXBlb2YgbGV2ZWxJZCA9PT0gJ251bWJlcicgPyBNYXRoLm1heCgwLCBsZXZlbElkIC0gMSkgOiAwO1xuICAgICAgICBzZWxmLnN0YXJ0TGV2ZWwoaWR4KTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RUb29sKHRvb2w6IFRvb2xJZCkge1xuICAgICAgICBzZWxmLnNpbS5zZWxlY3RUb29sKHRvb2wpO1xuICAgICAgfSxcbiAgICAgIGNsaWNrVGlsZSh4OiBudW1iZXIsIHk6IG51bWJlcikge1xuICAgICAgICBzZWxmLnNpbS5jbGlja1RpbGUoeCwgeSk7XG4gICAgICB9LFxuICAgICAgZGlzbWlzc01vZGFsKCkge1xuICAgICAgICBzZWxmLnNpbS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBDaXBoZXJDaXJjdWl0QXBwKCk7XG52b2lkIGFwcC5pbml0KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FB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USxXQUFXLE9BQU8sY0FBYztBQUFBO0FBQUEsUUFHL0YsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sUUFBUSxPQUFPLFlBQVksVUFBVSxFQUFFO0FBQUEsUUFDM0QsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sUUFBUSxPQUFPLFlBQVksVUFBVSxFQUFFO0FBQUEsUUFDM0QsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sUUFBUSxPQUFPLFlBQVksVUFBVSxFQUFFO0FBQUEsUUFDM0QsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sUUFBUSxPQUFPLE9BQU8sVUFBVSxFQUFFO0FBQUEsUUFDdEQsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sUUFBUSxPQUFPLFlBQVksVUFBVSxFQUFFO0FBQUEsUUFDM0QsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sUUFBUSxPQUFPLFlBQVksVUFBVSxFQUFFO0FBQUEsUUFFM0QsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sWUFBWSxPQUFPLFNBQVMsVUFBVSxHQUFHLE9BQU8sWUFBWTtBQUFBLFFBRWhGLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxPQUFPLFVBQVUsRUFBRTtBQUFBLFFBQ3RELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBRTNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFdBQVcsUUFBUSxLQUFLO0FBQUEsUUFDNUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sV0FBVyxRQUFRLEtBQUs7QUFBQSxNQUM5QztBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixVQUNFO0FBQUEsTUFDRixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixrQkFBa0I7QUFBQSxNQUNsQixnQkFBZ0I7QUFBQSxNQUNoQixlQUFlO0FBQUEsTUFDZixxQkFBcUI7QUFBQSxNQUNyQixpQkFBaUI7QUFBQSxNQUNqQixnQkFBZ0IsQ0FBQyxVQUFVLGlCQUFpQixlQUFlLFlBQVksUUFBUSxXQUFXLFFBQVEsWUFBWTtBQUFBLE1BQzlHLGlCQUFpQixDQUFDO0FBQUEsTUFDbEIsU0FBUztBQUFBLFFBQ1AsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sVUFBVSxVQUFVLEdBQUcsUUFBUSxNQUFNLFFBQVEsUUFBUSxPQUFPLGFBQWE7QUFBQSxRQUM3RixFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsTUFBTSxRQUFRLFVBQVUsR0FBRyxRQUFRLE1BQU0sUUFBUSxRQUFRLE9BQU8sYUFBYTtBQUFBLFFBRTNGLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFVBQVUsVUFBVSxHQUFHLFFBQVEsTUFBTSxRQUFRLFFBQVEsT0FBTyxZQUFZO0FBQUEsUUFDNUYsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sUUFBUSxVQUFVLEdBQUcsUUFBUSxNQUFNLFFBQVEsUUFBUSxPQUFPLGdCQUFnQjtBQUFBLFFBRTlGLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFVBQVUsVUFBVSxHQUFHLFFBQVEsTUFBTSxRQUFRLFdBQVcsT0FBTyxlQUFlO0FBQUEsUUFDbEcsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sUUFBUSxVQUFVLEdBQUcsUUFBUSxNQUFNLFFBQVEsV0FBVyxPQUFPLGNBQWM7QUFBQTtBQUFBLFFBRy9GLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBRTNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxZQUFZLFVBQVUsRUFBRTtBQUFBLFFBQzNELEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLFlBQVksT0FBTyxTQUFTLFVBQVUsR0FBRyxPQUFPLGFBQWE7QUFBQSxRQUNqRixFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsTUFBTSxRQUFRLE9BQU8sWUFBWSxVQUFVLEVBQUU7QUFBQSxRQUMzRCxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsTUFBTSxRQUFRLE9BQU8sWUFBWSxVQUFVLEVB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
