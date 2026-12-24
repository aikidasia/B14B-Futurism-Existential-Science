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

  // ../tmp/pf-build-phaser-shim-eLFmjs/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-eLFmjs/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/CityScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var CityScene = class extends import_phaser.default.Scene {
    backdrop;
    smogOverlay;
    townHall;
    apartments = [];
    shops = [];
    parks = [];
    citizens = [];
    particles = [];
    latestState = null;
    visibleShops = 1;
    visibleParks = 1;
    targetCitizenCount = 9;
    groundY = 460;
    cityScale = 0.5;
    elapsed = 0;
    constructor() {
      super({ key: "CityScene" });
    }
    preload() {
      this.load.image("city_backdrop", "assets/backgrounds/city_backdrop.png");
      this.load.image("town_hall", "assets/sprites/town_hall.png");
      this.load.image("apartment_block", "assets/sprites/apartment_block.png");
      this.load.image("shop_storefront", "assets/sprites/shop_storefront.png");
      this.load.image("green_park", "assets/sprites/green_park.png");
      this.load.spritesheet("citizens", "assets/sprites/citizens_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.apartments = [];
      this.shops = [];
      this.parks = [];
      this.citizens = [];
      this.particles = [];
      this.elapsed = 0;
      this.backdrop = this.add.image(0, 0, "city_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.townHall = this.add.image(0, 0, "town_hall").setOrigin(0.5, 1).setDepth(10);
      for (let i = 0; i < 3; i++) {
        const apt = this.add.image(0, 0, "apartment_block").setOrigin(0.5, 1).setDepth(9);
        this.apartments.push(apt);
      }
      for (let i = 0; i < 4; i++) {
        const shop = this.add.image(0, 0, "shop_storefront").setOrigin(0.5, 1).setDepth(12);
        shop.setVisible(i < this.visibleShops);
        this.shops.push(shop);
      }
      for (let i = 0; i < 5; i++) {
        const park = this.add.image(0, 0, "green_park").setOrigin(0.5, 1).setDepth(14);
        park.setVisible(i < this.visibleParks);
        this.parks.push(park);
      }
      this.smogOverlay = this.add.rectangle(0, 0, 100, 100, 9141869, 0).setOrigin(0, 0).setDepth(35);
      this.layoutCity(this.scale.width, this.scale.height);
      this.syncCitizens();
      this.scale.on("resize", this.handleResize, this);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.handleResize, this);
      });
      if (this.latestState) {
        this.syncWithState(this.latestState, false);
      }
    }
    handleResize(gameSize) {
      if (!this.backdrop || !this.scene.isActive()) return;
      this.layoutCity(gameSize.width, gameSize.height);
    }
    layoutCity(w, h) {
      const safeW = Math.max(320, w);
      const safeH = Math.max(320, h);
      const bgScale = Math.max(safeW / 2048, safeH / 1024);
      this.backdrop.setPosition(safeW * 0.5, safeH * 0.44).setScale(bgScale);
      const isPortrait = safeH > safeW * 1.05;
      const isShortLandscape = safeH < 480;
      this.groundY = isPortrait ? safeH * 0.45 : isShortLandscape ? safeH * 0.5 : safeH * 0.57;
      this.cityScale = import_phaser.default.Math.Clamp(Math.min(safeW / 1280, safeH / 720) * 0.52, 0.24, 0.62);
      this.townHall.setPosition(safeW * 0.5, this.groundY).setScale(this.cityScale * 1.06);
      const aptSlots = [0.16, 0.72, 0.88];
      this.apartments.forEach((apt, idx) => {
        apt.setPosition(safeW * aptSlots[idx], this.groundY - 2).setScale(this.cityScale * 0.98);
      });
      const shopSlots = [0.32, 0.63, 0.08, 0.8];
      this.shops.forEach((shop, idx) => {
        shop.setPosition(safeW * shopSlots[idx], this.groundY + 4).setScale(this.cityScale * 0.86);
      });
      const parkSlots = [0.41, 0.57, 0.23, 0.76, 0.93];
      this.parks.forEach((park, idx) => {
        park.setPosition(safeW * parkSlots[idx], this.groundY + 12).setScale(this.cityScale * 0.72);
      });
      this.smogOverlay.setPosition(0, 0).setSize(safeW, safeH);
      for (const c of this.citizens) {
        c.sprite.setScale(this.cityScale * 0.46);
        c.sprite.y = this.groundY + 20 + c.laneOffset;
      }
    }
    syncWithState(state, celebrate = true) {
      this.latestState = state;
      if (!this.townHall) return;
      const m = state.metrics;
      const p = state.policy;
      const desiredShops = m.startups >= 95 ? 4 : m.startups >= 70 ? 3 : m.startups >= 52 ? 2 : 1;
      if (desiredShops > this.visibleShops) {
        for (let i = this.visibleShops; i < desiredShops; i++) {
          const shop = this.shops[i];
          if (shop) {
            shop.setVisible(true);
            if (celebrate) {
              const targetScale = this.cityScale * 0.86;
              shop.setScale(targetScale * 0.2);
              this.tweens.add({
                targets: shop,
                scaleX: targetScale,
                scaleY: targetScale,
                duration: 520,
                ease: "Back.easeOut"
              });
              this.spawnBurst(shop.x, shop.y - 60, 15120476, 12);
            }
          }
        }
      } else if (desiredShops < this.visibleShops) {
        for (let i = desiredShops; i < this.shops.length; i++) {
          this.shops[i].setVisible(false);
        }
      }
      this.visibleShops = desiredShops;
      const desiredParks = import_phaser.default.Math.Clamp(m.greenSpaces, 0, 5);
      if (desiredParks > this.visibleParks) {
        for (let i = this.visibleParks; i < desiredParks; i++) {
          const park = this.parks[i];
          if (park) {
            park.setVisible(true);
            if (celebrate) {
              const targetScale = this.cityScale * 0.72;
              park.setScale(targetScale * 0.15);
              this.tweens.add({
                targets: park,
                scaleX: targetScale,
                scaleY: targetScale,
                duration: 600,
                ease: "Back.easeOut"
              });
              this.spawnBurst(park.x, park.y - 48, 7120508, 16);
            }
          }
        }
      } else {
        this.parks.forEach((park, idx) => park.setVisible(idx < desiredParks));
      }
      this.visibleParks = desiredParks;
      const rentStress = m.housingRent > 1650;
      this.apartments.forEach((apt) => {
        if (rentStress) {
          apt.setTint(15914702);
        } else {
          apt.clearTint();
        }
      });
      const smogAlpha = p.carbonRate < 20 ? (20 - p.carbonRate) * 8e-3 : 0;
      this.tweens.add({
        targets: this.smogOverlay,
        alpha: smogAlpha,
        duration: 500
      });
      this.targetCitizenCount = import_phaser.default.Math.Clamp(
        Math.round(7 + (m.startups - 35) * 0.14 + (m.publicHealth - 55) * 0.12),
        6,
        20
      );
      this.syncCitizens();
    }
    triggerCelebration(color = 7120508) {
      if (!this.scene.isActive()) return;
      const cx = this.scale.width * 0.5;
      const cy = this.groundY - 70;
      this.spawnBurst(cx, cy, color, 20);
    }
    syncCitizens() {
      const safeW = Math.max(320, this.scale.width);
      while (this.citizens.length < this.targetCitizenCount) {
        const frameIdx = this.citizens.length % 4;
        const dir = this.citizens.length % 2 === 0 ? 1 : -1;
        const laneOffset = import_phaser.default.Math.Between(-8, 22);
        const startX = import_phaser.default.Math.Between(20, Math.max(40, safeW - 20));
        const sprite = this.add.sprite(startX, this.groundY + 20 + laneOffset, "citizens", frameIdx).setOrigin(0.5, 1).setScale(this.cityScale * 0.46).setDepth(20 + Math.floor(laneOffset)).setFlipX(dir === -1);
        this.citizens.push({
          sprite,
          dir,
          speed: import_phaser.default.Math.FloatBetween(24, 52),
          laneOffset,
          bobPhase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      while (this.citizens.length > this.targetCitizenCount) {
        const removed = this.citizens.pop();
        removed?.sprite.destroy();
      }
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const spd = import_phaser.default.Math.FloatBetween(35, 115);
        const rad = import_phaser.default.Math.FloatBetween(3, 6.5);
        const dot = this.add.circle(x, y, rad, color, 0.92).setDepth(30);
        this.particles.push({
          gfx: dot,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 45,
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.65, 1.15)
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      const w = this.scale.width;
      for (const c of this.citizens) {
        c.sprite.x += c.dir * c.speed * dt;
        c.bobPhase += dt * (c.speed * 0.22);
        c.sprite.y = this.groundY + 20 + c.laneOffset + Math.abs(Math.sin(c.bobPhase)) * -4.5;
        if (c.dir === 1 && c.sprite.x > w + 50) {
          c.sprite.x = -50;
        } else if (c.dir === -1 && c.sprite.x < -50) {
          c.sprite.x = w + 50;
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          pt.gfx.destroy();
          this.particles.splice(i, 1);
          continue;
        }
        pt.vy += 120 * dt;
        pt.gfx.x += pt.vx * dt;
        pt.gfx.y += pt.vy * dt;
        pt.gfx.setAlpha(1 - pt.life / pt.maxLife);
      }
    }
  };

  // src/glossary.ts
  var GLOSSARY_TERMS = {
    ubi: {
      id: "ubi",
      term: "Universal Basic Income (UBI)",
      shortDef: "A regular, no-strings-attached cash payment given to every resident each month so nobody falls into extreme poverty.",
      realWorld: "Real-world link: Tested in city pilots like Stockton, California and Finland to study health, jobs, and stability."
    },
    carbon: {
      id: "carbon",
      term: "Carbon Dividend",
      shortDef: "A fee charged on pollution and carbon emissions, with the money returned to fund public programs like UBI while cleaning the air.",
      realWorld: "Real-world link: Canada and Switzerland collect carbon fees and rebate funds back to households."
    },
    lvt: {
      id: "lvt",
      term: "Land-Value Tax (LVT)",
      shortDef: "A tax on the underlying value of land itself\u2014not the buildings on it. It discourages hoarding empty lots and helps keep rents fair.",
      realWorld: "Real-world link: Used in parts of Pennsylvania, Estonia, and Singapore to encourage housing construction."
    },
    vat: {
      id: "vat",
      term: "Value-Added Tax (VAT)",
      shortDef: "A small sales tax collected at each step of making and selling goods. It raises steady revenue, but high rates make everyday shopping pricier.",
      realWorld: "Real-world link: Over 170 countries use VAT to fund public healthcare, schools, and social safety nets."
    },
    poverty: {
      id: "poverty",
      term: "Poverty Rate",
      shortDef: "The percentage of city households who do not have enough income to afford basic food, housing, and healthcare.",
      realWorld: "Real-world link: Lowering child and family poverty strongly improves school performance and lifelong health."
    },
    inflation: {
      id: "inflation",
      term: "Inflation",
      shortDef: "How fast everyday prices rise over a year. Around 2% is healthy; above 5% means paychecks buy less at the grocery store.",
      realWorld: "Real-world link: If cash spending grows faster than local shops can supply goods, prices climb."
    },
    rents: {
      id: "rents",
      term: "Housing Rents",
      shortDef: "The average monthly cost to rent a city apartment. If rents jump faster than income, families feel squeezed.",
      realWorld: "Real-world link: Land-value taxes and new home building help stop UBI cash from simply going to landlords."
    },
    startups: {
      id: "startups",
      term: "Small-Business Startups",
      shortDef: "Local bakeries, workshops, and studios launched by residents. A steady cash floor helps entrepreneurs take creative risks.",
      realWorld: "Real-world link: When neighbors have steady spending money, local main-street businesses thrive."
    },
    health: {
      id: "health",
      term: "Public Health & Wellbeing",
      shortDef: "A 0\u2013100 measure of how healthy, rested, and stress-free residents are\u2014boosted by low poverty, clean air, and green parks.",
      realWorld: "Real-world link: Financial security and walkable green spaces both reduce stress and hospital visits."
    },
    surplus: {
      id: "surplus",
      term: "Fiscal Surplus & Green Spaces",
      shortDef: "When city tax revenue exceeds expenses! In Prosperity Pilot, healthy surpluses fund new community parks and gardens.",
      realWorld: "Real-world link: Cities invest budget surpluses into public parks, libraries, and transit upgrades."
    },
    approval: {
      id: "approval",
      term: "Voter Approval",
      shortDef: "How much residents trust your economic plan. You need 60%+ at Years 3, 6, and 9 to win Voter Referendums without compromises.",
      realWorld: "Real-world link: Even great economic ideas need public trust and democratic consent to stay funded."
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "Welcome, Chief City Economist!",
      body: "Over the next 10 years, you will test whether a Universal Basic Income (UBI) can eliminate poverty and spark local businesses\u2014without triggering runaway inflation or budget deficits.",
      highlightSelector: null
    },
    {
      title: "1. Set the UBI Cash Floor",
      body: "Use the blue UBI slider to choose how much monthly cash each resident receives. Higher UBI slashes poverty and boosts local shops, but costs more city budget.",
      highlightSelector: '[data-tour="ubi"]'
    },
    {
      title: "2. Choose Your Tax Funding Mix",
      body: 'Fund your UBI using three real-world tools: Carbon Dividend (cleaner air), Land-Value Tax (curbs housing rents), and VAT (steady sales revenue, but high rates raise inflation). Tap any "?" button for plain-language definitions!',
      highlightSelector: '[data-tour="taxes"]'
    },
    {
      title: "3. Watch the City & Gauges React",
      body: "Track Poverty, Inflation, Rents, Startups, Health, and Voter Approval here. Running a Fiscal Surplus unlocks new Green Space parks right on your city boulevard!",
      highlightSelector: '[data-tour="gauges"]'
    },
    {
      title: "4. Enact Budgets & Win Referendums",
      body: 'Click "Enact Year" to advance one year. Every 3 years (Years 3, 6, and 9), residents vote in a Referendum\u2014keep Voter Approval at 60%+ or negotiate a compromise!',
      highlightSelector: '[data-tour="advance"]'
    }
  ];
  var CONCEPT_POPUPS = {
    surplus_park: {
      id: "surplus_park",
      badge: "Fiscal Surplus Bonus",
      badgeStyle: "surplus",
      title: "New Green Space Park Unlocked!",
      body: "Because your city earned a healthy budget surplus (+$4M or more), the City Council funded a brand-new neighborhood park and community garden right on the boulevard!",
      tip: "Real-World Economics: Green spaces permanently lift Public Health and Voter Approval\u2014making your UBI program even stronger."
    },
    inflation_warn: {
      id: "inflation_warn",
      badge: "Economic Alert",
      badgeStyle: "warn",
      title: "Inflation Is Heating Up!",
      body: "Consumer prices are rising above 5% per year. When high VAT sales taxes or rapid UBI spending outpace local shop supply, everyday groceries and goods get more expensive.",
      tip: "Policy Tip: Try trimming your VAT rate, relying more on Land-Value Tax, or letting small-business startups grow local supply."
    },
    rent_warn: {
      id: "rent_warn",
      badge: "Housing Alert",
      badgeStyle: "warn",
      title: "Housing Rents Are Climbing!",
      body: "Average monthly rents have crossed $1,600. Without land-value incentives, landlords can raise rents to capture residents' new UBI stipends.",
      tip: "Policy Tip: Raising the Land-Value Tax (LVT) discourages land speculation and helps keep apartments affordable."
    },
    startup_boom: {
      id: "startup_boom",
      badge: "Policy Brief",
      badgeStyle: "brief",
      title: "Main-Street Startup Boom!",
      body: "Over 70 local bakeries, craft studios, and neighborhood shops are thriving! With a reliable UBI cash floor, more residents feel safe launching small businesses\u2014and neighbors can afford to shop locally.",
      tip: "Real-World Economics: Growing startups broaden your city's tax base and help keep inflation calm."
    },
    deficit_warn: {
      id: "deficit_warn",
      badge: "Ledger Alert",
      badgeStyle: "warn",
      title: "Municipal Treasury in Deficit",
      body: "Your city's treasury reserve has dipped below $0M. Borrowing money adds annual interest costs and makes voters nervous about fiscal sustainability.",
      tip: "Policy Tip: Check the Projected Balance in your Policy Control Desk and adjust taxes or UBI so revenue covers spending."
    }
  };

  // src/simulation.ts
  var INITIAL_POLICY = {
    ubiMonthly: 500,
    carbonRate: 30,
    lvtRate: 30,
    vatRate: 8
  };
  var INITIAL_METRICS = {
    povertyRate: 18,
    inflation: 2.2,
    housingRent: 1350,
    startups: 42,
    publicHealth: 64,
    annualBalance: 3.5,
    treasury: 18,
    voterApproval: 64,
    greenSpaces: 1
  };
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function round1(v) {
    return Math.round(v * 10) / 10;
  }
  function createInitialState(withTutorial = true) {
    const policy = { ...INITIAL_POLICY };
    const metrics = { ...INITIAL_METRICS };
    const initialHeadline = "Year 1: City Council launches the 10-Year Prosperity Pilot UBI experiment.";
    return {
      screen: "title",
      year: 1,
      maxYears: 10,
      policy,
      metrics,
      previousMetrics: { ...metrics },
      history: [
        {
          year: 1,
          policy: { ...policy },
          metrics: { ...metrics },
          headline: initialHeadline
        }
      ],
      headline: initialHeadline,
      activeReferendum: null,
      pendingConcept: null,
      seenConcepts: [],
      tutorialActive: withTutorial,
      tutorialStep: 0,
      referendumsPassed: 0,
      ubiCap: null,
      report: null
    };
  }
  function calculateBudget(policy, metrics) {
    const baseRevenue = round1(11.5 + metrics.startups * 0.16);
    const effectiveCarbon = policy.carbonRate <= 75 ? policy.carbonRate : 75 + (policy.carbonRate - 75) * 0.65;
    const carbonRevenue = round1(effectiveCarbon * 0.24);
    const lvtRevenue = round1(policy.lvtRate * 0.3);
    const consumptionMultiplier = 1 + (metrics.startups - 40) * 4e-3 + policy.ubiMonthly / 1500 * 0.12;
    const vatRevenue = round1(policy.vatRate * 2.15 * Math.max(0.85, consumptionMultiplier));
    const totalRevenue = round1(baseRevenue + carbonRevenue + lvtRevenue + vatRevenue);
    const baseServicesCost = 15.5;
    const ubiCost = round1(policy.ubiMonthly / 100 * 5.8);
    const debtService = metrics.treasury < 0 ? round1(Math.abs(metrics.treasury) * 0.08) : 0;
    const totalExpenses = round1(baseServicesCost + ubiCost + debtService);
    const projectedBalance = round1(totalRevenue - totalExpenses);
    return {
      baseRevenue,
      carbonRevenue,
      lvtRevenue,
      vatRevenue,
      totalRevenue,
      baseServicesCost,
      ubiCost,
      debtService,
      totalExpenses,
      projectedBalance
    };
  }
  function buildReferendum(state) {
    const approval = Math.round(state.metrics.voterApproval);
    const passedMandate = approval >= 60;
    if (passedMandate) {
      return {
        year: state.year,
        passedMandate: true,
        approvalAtVote: approval,
        title: `Year ${state.year} Voter Referendum \u2014 Mandate Approved!`,
        summary: `With ${approval}% public approval, voters enthusiastically endorsed your municipal UBI pilot! Choose how to invest your Civic Confidence Bonus:`,
        options: [
          {
            id: "green_grant",
            title: "Civic Green-Space Bond",
            description: "Use public enthusiasm to build a new neighborhood park and boost community health immediately.",
            impactLabel: "+1 Green Space \u2022 +5 Health \u2022 +4 Approval",
            apply: (s) => {
              s.metrics.greenSpaces = Math.min(5, s.metrics.greenSpaces + 1);
              s.metrics.publicHealth = clamp(round1(s.metrics.publicHealth + 5), 0, 100);
              s.metrics.voterApproval = clamp(round1(s.metrics.voterApproval + 4), 0, 100);
              return `Year ${s.year} Referendum passed! Voters funded a brand-new Green Space park.`;
            }
          },
          {
            id: "startup_grant",
            title: "Main-Street Incubator Grant",
            description: "Offer low-cost storefront leases to local entrepreneurs, expanding supply and calming prices.",
            impactLabel: "+12 Startups \u2022 -0.6% Inflation \u2022 +$4M Treasury",
            apply: (s) => {
              s.metrics.startups = clamp(Math.round(s.metrics.startups + 12), 10, 200);
              s.metrics.inflation = clamp(round1(s.metrics.inflation - 0.6), 0.5, 14);
              s.metrics.treasury = round1(s.metrics.treasury + 4);
              return `Year ${s.year} Referendum passed! Main-Street Incubator sparked 12 new startups.`;
            }
          }
        ]
      };
    }
    return {
      year: state.year,
      passedMandate: false,
      approvalAtVote: approval,
      title: `Year ${state.year} Voter Referendum \u2014 Compromise Required`,
      summary: `Voter Approval is ${approval}% (below the 60% mandate threshold). Residents are worried about costs and taxes. Negotiate a budget compromise to keep the pilot on track:`,
      options: [
        {
          id: "vat_trim_cap",
          title: "Tax Relief & UBI Cap Compromise",
          description: "Cut VAT by 3% to ease grocery prices and accept a temporary $1,100/mo UBI ceiling to win back swing voters.",
          impactLabel: "-3% VAT \u2022 UBI Cap $1,100 \u2022 +9 Approval \u2022 -0.7% Inflation",
          apply: (s) => {
            s.policy.vatRate = Math.max(0, s.policy.vatRate - 3);
            s.ubiCap = 1100;
            if (s.policy.ubiMonthly > 1100) s.policy.ubiMonthly = 1100;
            s.metrics.voterApproval = clamp(round1(s.metrics.voterApproval + 9), 0, 100);
            s.metrics.inflation = clamp(round1(s.metrics.inflation - 0.7), 0.5, 14);
            return `Compromise passed: VAT trimmed by 3% and UBI capped at $1,100/mo to restore voter trust.`;
          }
        },
        {
          id: "lvt_rent_pact",
          title: "Fair Housing Land-Tax Pact",
          description: "Raise Land-Value Tax by +10% and pass an anti-speculation pledge, lowering rents and steadying the budget.",
          impactLabel: "+10% LVT \u2022 -$90/mo Rent \u2022 +7 Approval",
          apply: (s) => {
            s.policy.lvtRate = Math.min(100, s.policy.lvtRate + 10);
            s.metrics.housingRent = clamp(Math.round(s.metrics.housingRent - 90), 900, 2400);
            s.metrics.voterApproval = clamp(round1(s.metrics.voterApproval + 7), 0, 100);
            return `Compromise passed: +10% LVT Fair Housing Pact brought apartment rents down!`;
          }
        },
        {
          id: "push_through",
          title: "Push Budget Through Unchanged",
          description: "Refuse tax concessions and force an emergency council vote. Preserves full policy control, but triggers civic backlash.",
          impactLabel: "No Policy Caps \u2022 -10 Approval \u2022 -$6M Emergency Cost",
          apply: (s) => {
            s.metrics.voterApproval = clamp(round1(s.metrics.voterApproval - 10), 0, 100);
            s.metrics.treasury = round1(s.metrics.treasury - 6);
            return `Emergency vote forced through\u2014full policy control kept, but approval dropped sharply.`;
          }
        }
      ]
    };
  }
  function computeFinalReport(state) {
    const m = state.metrics;
    const povertyDrop = round1(INITIAL_METRICS.povertyRate - m.povertyRate);
    const avgInflation = round1(
      state.history.reduce((acc, h) => acc + h.metrics.inflation, 0) / Math.max(1, state.history.length)
    );
    const startupGrowth = Math.round(m.startups - INITIAL_METRICS.startups);
    const povertyScore = clamp((18 - m.povertyRate) * 2.1, 0, 30);
    const inflationPenalty = Math.max(0, Math.abs(avgInflation - 2.5) - 0.8) * 4.5;
    const inflationScore = clamp(20 - inflationPenalty, 0, 20);
    const healthScore = clamp((m.publicHealth - 45) * 0.4, 0, 18);
    const startupScore = clamp((m.startups - 35) * 0.22, 0, 14);
    const fiscalScore = m.treasury >= 0 ? clamp(10 + Math.min(8, m.treasury * 0.25), 0, 18) : clamp(10 + m.treasury * 0.3, 0, 10);
    const totalScore = Math.round(clamp(povertyScore + inflationScore + healthScore + startupScore + fiscalScore, 15, 100));
    let grade = "C";
    if (totalScore >= 92) grade = "A+";
    else if (totalScore >= 85) grade = "A";
    else if (totalScore >= 78) grade = "B+";
    else if (totalScore >= 70) grade = "B";
    else if (totalScore >= 60) grade = "C+";
    else if (totalScore >= 50) grade = "C";
    else grade = "D";
    let archetype = "Balanced Prosperity Architect";
    let summary = "Your city found a thoughtful balance between lifting families out of poverty and keeping everyday prices steady.";
    if (m.greenSpaces >= 4 && m.publicHealth >= 78 && m.povertyRate <= 7.5) {
      archetype = "Green Civic Pioneer";
      summary = "Outstanding! By pairing a strong UBI floor with clean carbon dividends and fiscal surpluses, you built a thriving, lush city.";
    } else if (m.povertyRate <= 6 && avgInflation <= 3.6 && m.treasury >= 0) {
      archetype = "Golden-Standard Economist";
      summary = "Textbook municipal leadership! Extreme poverty plunged while inflation stayed calm and the city treasury remained solvent.";
    } else if (avgInflation > 5) {
      archetype = "High-Velocity Spender";
      summary = "Residents loved the generous cash floor, but rapid price inflation ate into family purchasing power. Try pairing UBI with LVT and lower VAT!";
    } else if (m.treasury < -10) {
      archetype = "Deficit-Driven Reformer";
      summary = "Your policies helped residents in the short term, but persistent budget deficits left the next council with heavy municipal debt.";
    } else if (m.startups >= 85) {
      archetype = "Main-Street Catalyst";
      summary = "Local entrepreneurship exploded under your watch, proving that a reliable cash floor can energize neighborhood small businesses!";
    }
    return {
      score: totalScore,
      grade,
      archetype,
      summary,
      povertyDrop,
      avgInflation,
      startupGrowth,
      finalHealth: Math.round(m.publicHealth),
      finalTreasury: round1(m.treasury),
      greenSpaces: m.greenSpaces,
      referendumsPassed: state.referendumsPassed
    };
  }
  function advanceSimulationYear(state) {
    if (state.screen !== "playing" || state.activeReferendum) {
      return {
        unlockedGreenSpace: false,
        triggeredReferendum: false,
        triggeredConcept: null,
        completedExperiment: false
      };
    }
    state.previousMetrics = { ...state.metrics };
    const p = state.policy;
    const prev = state.metrics;
    const budget = calculateBudget(p, prev);
    const annualBalance = budget.projectedBalance;
    const nextTreasury = round1(prev.treasury + annualBalance);
    let greenSpaces = prev.greenSpaces;
    let unlockedGreenSpace = false;
    if (annualBalance >= 4 && greenSpaces < 5) {
      greenSpaces += 1;
      unlockedGreenSpace = true;
    }
    const ubiInflationPush = Math.max(0, (p.ubiMonthly - 600) / 300) * 1.15;
    const vatInflationPush = Math.max(0, p.vatRate - 6) * 0.22;
    const deficitPush = annualBalance < -5 ? Math.abs(annualBalance + 5) * 0.08 : 0;
    const supplyRelief = Math.max(0, (prev.startups - 42) * 0.025);
    const targetInflation = clamp(1.9 + ubiInflationPush + vatInflationPush + deficitPush - supplyRelief, 0.8, 12.5);
    const nextInflation = round1(prev.inflation + (targetInflation - prev.inflation) * 0.55);
    const rentDemandPush = p.ubiMonthly / 100 * 24 + Math.max(0, nextInflation - 2.2) * 38;
    const lvtStabilizer = p.lvtRate * 5.2;
    const targetRent = clamp(1340 + rentDemandPush - lvtStabilizer, 980, 2250);
    const nextRent = Math.round(prev.housingRent + (targetRent - prev.housingRent) * 0.45);
    const ubiRelief = p.ubiMonthly / 100 * 1.12;
    const rentBurden = Math.max(0, (nextRent - 1400) / 160);
    const inflationBurden = Math.max(0, nextInflation - 3.2) * 0.65;
    const vatRegressive = Math.max(0, p.vatRate - 10) * 0.18;
    const startupJobs = Math.max(0, (prev.startups - 42) * 0.05);
    const targetPoverty = clamp(18.5 - ubiRelief - startupJobs + rentBurden + inflationBurden + vatRegressive, 1.5, 30);
    const nextPoverty = round1(prev.povertyRate + (targetPoverty - prev.povertyRate) * 0.52);
    const ubiStartupBoost = Math.min(p.ubiMonthly, 1100) * 0.011;
    const inflationDrag = Math.max(0, nextInflation - 4) * 1.8;
    const carbonHeavyDrag = Math.max(0, p.carbonRate - 75) * 0.14;
    const rentCommercialDrag = Math.max(0, (nextRent - 1550) / 140);
    const startupDelta = Math.round(ubiStartupBoost - inflationDrag - carbonHeavyDrag - rentCommercialDrag - 1.2);
    const nextStartups = clamp(prev.startups + startupDelta, 18, 165);
    const povertyHealth = (18 - nextPoverty) * 1.45;
    const cleanAirBonus = p.carbonRate * 0.13;
    const parkBonus = greenSpaces * 3.4;
    const rentStress = Math.max(0, (nextRent - 1500) / 60);
    const deficitCut = nextTreasury < -12 ? Math.abs(nextTreasury + 12) * 0.35 : 0;
    const targetHealth = clamp(58 + povertyHealth + cleanAirBonus + parkBonus - rentStress - deficitCut, 25, 99);
    const nextHealth = round1(prev.publicHealth + (targetHealth - prev.publicHealth) * 0.5);
    const healthApproval = (nextHealth - 60) * 0.55;
    const povertyApproval = (18 - nextPoverty) * 0.75;
    const inflationPain = Math.max(0, nextInflation - 3.6) * 4.2;
    const rentPain = Math.max(0, (nextRent - 1480) / 55);
    const vatPain = Math.max(0, p.vatRate - 12) * 0.9;
    const parkJoy = greenSpaces * 1.8;
    const debtConcern = nextTreasury < 0 ? Math.min(12, Math.abs(nextTreasury) * 0.45) : 0;
    const targetApproval = clamp(
      56 + healthApproval + povertyApproval + parkJoy - inflationPain - rentPain - vatPain - debtConcern,
      18,
      98
    );
    const nextApproval = round1(prev.voterApproval + (targetApproval - prev.voterApproval) * 0.55);
    state.metrics = {
      povertyRate: nextPoverty,
      inflation: nextInflation,
      housingRent: nextRent,
      startups: nextStartups,
      publicHealth: nextHealth,
      annualBalance,
      treasury: nextTreasury,
      voterApproval: nextApproval,
      greenSpaces
    };
    let headline = `Year ${state.year + 1}: Steady municipal progress across neighborhoods.`;
    if (unlockedGreenSpace) {
      headline = `Year ${state.year + 1}: Fiscal surplus (+$${annualBalance.toFixed(1)}M) funded a brand-new Green Space park!`;
    } else if (nextInflation > 5) {
      headline = `Year ${state.year + 1}: Shoppers report rising prices (${nextInflation.toFixed(1)}% inflation)\u2014consider lowering VAT.`;
    } else if (nextRent > 1600) {
      headline = `Year ${state.year + 1}: Apartment rents hit $${nextRent}/mo\u2014housing advocates urge a stronger Land-Value Tax.`;
    } else if (nextPoverty < prev.povertyRate - 1.2) {
      headline = `Year ${state.year + 1}: UBI floor lifted hundreds of families out of poverty (${nextPoverty.toFixed(1)}%).`;
    } else if (nextStartups > prev.startups + 5) {
      headline = `Year ${state.year + 1}: Neighborhood main street booms with ${nextStartups} active small businesses!`;
    } else if (nextTreasury < 0) {
      headline = `Year ${state.year + 1}: City treasury slipped into deficit ($${nextTreasury.toFixed(1)}M)\u2014review tax balance.`;
    }
    state.year += 1;
    state.headline = headline;
    state.history.push({
      year: state.year,
      policy: { ...state.policy },
      metrics: { ...state.metrics },
      headline
    });
    if (state.year >= state.maxYears) {
      state.screen = "gameover";
      state.report = computeFinalReport(state);
      return {
        unlockedGreenSpace,
        triggeredReferendum: false,
        triggeredConcept: null,
        completedExperiment: true
      };
    }
    let triggeredReferendum = false;
    if (state.year === 3 || state.year === 6 || state.year === 9) {
      state.activeReferendum = buildReferendum(state);
      if (state.activeReferendum.passedMandate) {
        state.referendumsPassed += 1;
      }
      triggeredReferendum = true;
    }
    let triggeredConcept = null;
    if (!triggeredReferendum) {
      const maybeTrigger = (id) => {
        if (!state.seenConcepts.includes(id) && !triggeredConcept) {
          state.seenConcepts.push(id);
          triggeredConcept = CONCEPT_POPUPS[id];
        }
      };
      if (unlockedGreenSpace) maybeTrigger("surplus_park");
      else if (nextInflation > 5) maybeTrigger("inflation_warn");
      else if (nextRent > 1600) maybeTrigger("rent_warn");
      else if (nextTreasury < 0) maybeTrigger("deficit_warn");
      else if (nextStartups >= 70) maybeTrigger("startup_boom");
    }
    state.pendingConcept = triggeredConcept;
    return {
      unlockedGreenSpace,
      triggeredReferendum,
      triggeredConcept,
      completedExperiment: false
    };
  }

  // src/ui/DashboardUI.ts
  var DashboardUI = class {
    root;
    cb;
    activeGlossaryKey = null;
    showFullGlossary = false;
    mobileTab = "policy";
    isMuted = false;
    wantTutorial = true;
    constructor(root, callbacks) {
      this.root = root;
      this.cb = callbacks;
    }
    setMutedState(muted) {
      this.isMuted = muted;
    }
    render(state) {
      if (state.screen === "title") {
        this.renderTitleScreen();
        return;
      }
      const budget = calculateBudget(state.policy, state.metrics);
      const m = state.metrics;
      const prev = state.previousMetrics;
      const treasuryClass = m.treasury >= 0 ? "positive" : "negative";
      const balanceSign = budget.projectedBalance >= 0 ? "+" : "";
      const balanceClass = budget.projectedBalance >= 0 ? "surplus" : "deficit";
      const maxUbi = state.ubiCap ?? 1500;
      const tutorialStepData = state.tutorialActive ? TUTORIAL_STEPS[state.tutorialStep] : null;
      const isTour = (key) => tutorialStepData?.highlightSelector === `[data-tour="${key}"]` ? "tutorial-highlight" : "";
      const html = `
      <div>
        <header class="top-bar">
          <div class="top-group">
            <div class="brand-pill">
              <span class="brand-title">Prosperity Pilot</span>
              <span class="year-badge">Year ${state.year} / ${state.maxYears}</span>
            </div>
            <div class="stat-pill ${treasuryClass}">
              <span class="pill-label">Treasury</span>
              <span class="pill-val">$${m.treasury.toFixed(1)}M</span>
            </div>
            <div class="stat-pill positive">
              <span class="pill-label">Green Parks</span>
              <span class="pill-val">${m.greenSpaces} / 5</span>
            </div>
          </div>
          <div class="top-group">
            <button class="icon-btn" id="btn-glossary" type="button" aria-label="Open Policy Glossary">? Glossary</button>
            <button class="icon-btn" id="btn-mute" type="button" aria-label="Toggle Sound">${this.isMuted ? "Sound: Off" : "Sound: On"}</button>
          </div>
        </header>
        ${state.tutorialActive ? "" : `<div class="city-ticker-wrap"><div class="city-ticker">${this.escapeHtml(state.headline)}</div></div>`}
      </div>

      <section>
        <div class="mobile-tabs">
          <button class="mobile-tab-btn ${this.mobileTab === "policy" ? "active" : ""}" data-mobile-tab="policy" type="button">Policy Levers</button>
          <button class="mobile-tab-btn ${this.mobileTab === "gauges" ? "active" : ""}" data-mobile-tab="gauges" type="button">City Gauges</button>
        </div>

        <div class="dashboard-dock">
          <!-- LEFT: POLICY CONTROL DESK -->
          <div class="panel-card ${this.mobileTab !== "policy" ? "mobile-hidden" : ""}">
            <div class="panel-header">
              <span class="panel-title">Municipal Policy Desk</span>
              <span class="panel-sub">Rev $${budget.totalRevenue.toFixed(1)}M \u2022 Cost $${budget.totalExpenses.toFixed(1)}M</span>
            </div>

            <div class="sliders-grid">
              <div class="slider-row ubi-row ${isTour("ubi")}" data-tour="ubi">
                <div class="slider-label-line">
                  <span class="slider-name">
                    UBI Cash Floor
                    <button class="help-dot" data-term="ubi" type="button" aria-label="What is UBI?">?</button>
                  </span>
                  <span class="slider-value" id="val-ubi">$${state.policy.ubiMonthly}/mo</span>
                </div>
                <input id="slider-ubi" type="range" min="0" max="${maxUbi}" step="100" value="${state.policy.ubiMonthly}" />
                <span class="slider-hint">${state.ubiCap ? `Voter cap: $${state.ubiCap}/mo` : "Slashes poverty & sparks local shops"}</span>
              </div>

              <div class="slider-row ${isTour("taxes")}" data-tour="taxes">
                <div class="slider-label-line">
                  <span class="slider-name">
                    Carbon Dividend
                    <button class="help-dot" data-term="carbon" type="button" aria-label="What is Carbon Dividend?">?</button>
                  </span>
                  <span class="slider-value" id="val-carbon">${state.policy.carbonRate}%</span>
                </div>
                <input id="slider-carbon" type="range" min="0" max="100" step="5" value="${state.policy.carbonRate}" />
                <span class="slider-hint">+$${budget.carbonRevenue.toFixed(1)}M \u2022 Cleaner air & health</span>
              </div>

              <div class="slider-row ${isTour("taxes")}">
                <div class="slider-label-line">
                  <span class="slider-name">
                    Land-Value Tax
                    <button class="help-dot" data-term="lvt" type="button" aria-label="What is Land-Value Tax?">?</button>
                  </span>
                  <span class="slider-value" id="val-lvt">${state.policy.lvtRate}%</span>
                </div>
                <input id="slider-lvt" type="range" min="0" max="100" step="5" value="${state.policy.lvtRate}" />
                <span class="slider-hint">+$${budget.lvtRevenue.toFixed(1)}M \u2022 Curbs housing rents</span>
              </div>

              <div class="slider-row ${isTour("taxes")}">
                <div class="slider-label-line">
                  <span class="slider-name">
                    VAT (Sales Tax)
                    <button class="help-dot" data-term="vat" type="button" aria-label="What is VAT?">?</button>
                  </span>
                  <span class="slider-value" id="val-vat">${state.policy.vatRate}%</span>
                </div>
                <input id="slider-vat" type="range" min="0" max="25" step="1" value="${state.policy.vatRate}" />
                <span class="slider-hint">+$${budget.vatRevenue.toFixed(1)}M \u2022 High rates lift inflation</span>
              </div>
            </div>

            <div class="policy-footer">
              <div class="ledger-preview">
                <span>Projected Annual Balance <button class="help-dot" data-term="surplus" type="button" aria-label="What is Fiscal Surplus?">?</button></span>
                <strong class="${balanceClass}">${balanceSign}$${budget.projectedBalance.toFixed(1)}M / yr ${budget.projectedBalance >= 4 ? "(+Park Surplus!)" : ""}</strong>
              </div>
              <button class="btn-advance ${isTour("advance")}" id="btn-advance" data-tour="advance" type="button">
                ${state.year < state.maxYears - 1 ? `Enact Year ${state.year + 1} \u2192` : "Finish Year 10 \u2192"}
              </button>
            </div>
          </div>

          <!-- RIGHT: ECONOMIC & WELLBEING GAUGES -->
          <div class="panel-card ${isTour("gauges")} ${this.mobileTab !== "gauges" ? "mobile-hidden" : ""}" data-tour="gauges">
            <div class="panel-header">
              <span class="panel-title">Economic & Wellbeing Gauges</span>
              <span class="panel-sub">${this.nextReferendumLabel(state.year)}</span>
            </div>

            <div class="gauges-grid">
              ${this.renderGaugeCard("Poverty Rate", "poverty", `${m.povertyRate.toFixed(1)}%`, m.povertyRate - prev.povertyRate, true, Math.min(100, m.povertyRate * 3.5), m.povertyRate <= 8 ? "good" : m.povertyRate <= 14 ? "warn" : "bad")}
              ${this.renderGaugeCard("Inflation", "inflation", `${m.inflation.toFixed(1)}%`, m.inflation - prev.inflation, true, Math.min(100, m.inflation * 10), m.inflation <= 3.5 ? "good" : m.inflation <= 5 ? "warn" : "bad")}
              ${this.renderGaugeCard("Housing Rents", "rents", `$${Math.round(m.housingRent)}`, m.housingRent - prev.housingRent, true, Math.min(100, (m.housingRent - 900) / 1300 * 100), m.housingRent <= 1420 ? "good" : m.housingRent <= 1600 ? "warn" : "bad")}
              ${this.renderGaugeCard("Startups", "startups", `${Math.round(m.startups)}`, m.startups - prev.startups, false, Math.min(100, m.startups / 130 * 100), "info")}
              ${this.renderGaugeCard("Public Health", "health", `${Math.round(m.publicHealth)}/100`, m.publicHealth - prev.publicHealth, false, m.publicHealth, m.publicHealth >= 72 ? "good" : m.publicHealth >= 55 ? "warn" : "bad")}
              ${this.renderGaugeCard("Voter Approval", "approval", `${Math.round(m.voterApproval)}%`, m.voterApproval - prev.voterApproval, false, m.voterApproval, m.voterApproval >= 60 ? "good" : m.voterApproval >= 48 ? "warn" : "bad")}
            </div>
          </div>
        </div>
      </section>

      ${tutorialStepData ? this.renderTutorialCard(state.tutorialStep) : ""}
      ${state.activeReferendum ? this.renderReferendumModal(state) : ""}
      ${!state.activeReferendum && state.pendingConcept ? this.renderConceptModal(state) : ""}
      ${state.screen === "gameover" && state.report ? this.renderReportModal(state) : ""}
      ${this.showFullGlossary ? this.renderGlossaryModal() : ""}
      ${this.activeGlossaryKey ? this.renderSingleTermModal(this.activeGlossaryKey) : ""}
    `;
      this.root.innerHTML = html;
      this.bindEvents(state);
    }
    renderTitleScreen() {
      this.root.innerHTML = `
      <div class="title-overlay">
        <div class="title-card">
          <span class="title-kicker">10-Year Municipal Economics Lab</span>
          <h1 class="title-heading">Prosperity Pilot</h1>
          <p class="title-subtitle">
            Step into City Hall as Chief Policy Economist. Design a Universal Basic Income (UBI) funded by Carbon Dividends, Land-Value Taxes, and VAT\u2014and see if your city can end poverty without triggering runaway inflation.
          </p>
          <div class="title-pillars">
            <div class="pillar-chip">
              <strong>Balance the Ledger</strong>
              <span>Fund monthly cash floors while earning surpluses for Green Space parks.</span>
            </div>
            <div class="pillar-chip">
              <strong>Watch the City React</strong>
              <span>See main-street startups, parks, and strolling neighbors respond live.</span>
            </div>
            <div class="pillar-chip">
              <strong>Win Referendums</strong>
              <span>Keep Voter Approval above 60% at Years 3, 6 &amp; 9\u2014or negotiate compromises.</span>
            </div>
          </div>
          <div class="title-actions">
            <button class="btn-primary" id="btn-start-game" type="button">Start 10-Year Pilot</button>
            <label class="tutorial-opt">
              <input type="checkbox" id="chk-tutorial" ${this.wantTutorial ? "checked" : ""} />
              <span>Include interactive walkthrough tutorial</span>
            </label>
          </div>
        </div>
      </div>
    `;
      const startBtn = this.root.querySelector("#btn-start-game");
      const chk = this.root.querySelector("#chk-tutorial");
      chk?.addEventListener("change", () => {
        this.wantTutorial = chk.checked;
      });
      startBtn?.addEventListener("click", () => {
        this.cb.onStartGame(this.wantTutorial);
      });
    }
    renderGaugeCard(label, termKey, valueText, delta, lowerIsBetter, fillPct, tone) {
      const absDelta = Math.abs(delta);
      let deltaText = "\u2014";
      let deltaClass = "flat";
      if (absDelta >= 0.1) {
        const sign = delta > 0 ? "\u25B2" : "\u25BC";
        const formatted = termKey === "rents" || termKey === "startups" ? `${Math.round(absDelta)}` : `${absDelta.toFixed(1)}`;
        deltaText = `${sign}${formatted}`;
        const isGood = lowerIsBetter ? delta < 0 : delta > 0;
        deltaClass = isGood ? "good" : "bad";
      }
      return `
      <div class="gauge-card">
        <div class="gauge-top">
          <span class="gauge-label">
            ${label}
            <button class="help-dot" data-term="${termKey}" type="button" aria-label="Explain ${label}">?</button>
          </span>
        </div>
        <div class="gauge-value-row">
          <span class="gauge-val">${valueText}</span>
          <span class="gauge-delta ${deltaClass}">${deltaText}</span>
        </div>
        <div class="meter-track">
          <div class="meter-fill ${tone}" style="width: ${Math.max(4, Math.min(100, fillPct)).toFixed(0)}%"></div>
        </div>
      </div>
    `;
    }
    nextReferendumLabel(year) {
      if (year < 3) return "Next Referendum: Year 3";
      if (year < 6) return "Next Referendum: Year 6";
      if (year < 9) return "Next Referendum: Year 9";
      return "Final Stretch: Year 10 Report";
    }
    renderTutorialCard(stepIdx) {
      const step = TUTORIAL_STEPS[stepIdx];
      const isLast = stepIdx === TUTORIAL_STEPS.length - 1;
      return `
      <div class="tutorial-card" role="dialog" aria-label="Interactive Tutorial">
        <span class="tutorial-step-tag">Guided Walkthrough \u2022 Step ${stepIdx + 1} of ${TUTORIAL_STEPS.length}</span>
        <h3>${this.escapeHtml(step.title)}</h3>
        <p>${this.escapeHtml(step.body)}</p>
        <div class="tutorial-actions">
          <button class="btn-secondary" id="btn-tut-skip" type="button">Skip Tour</button>
          <div class="tutorial-nav">
            ${stepIdx > 0 ? '<button class="btn-secondary" id="btn-tut-prev" type="button">Back</button>' : ""}
            <button class="btn-advance" id="btn-tut-next" type="button">${isLast ? "Start Managing!" : "Next \u2192"}</button>
          </div>
        </div>
      </div>
    `;
    }
    renderReferendumModal(state) {
      const ref = state.activeReferendum;
      const statusClass = ref.passedMandate ? "mandate" : "compromise";
      const statusText = ref.passedMandate ? `Mandate Passed! (${ref.approvalAtVote}% Approval \u2265 60%)` : `Compromise Needed (${ref.approvalAtVote}% Approval < 60%)`;
      const optionsHtml = ref.options.map(
        (opt) => `
          <button class="ballot-option-btn" data-ref-option="${opt.id}" type="button">
            <strong>${this.escapeHtml(opt.title)}</strong>
            <span>${this.escapeHtml(opt.description)}</span>
            <span class="ballot-impact">${this.escapeHtml(opt.impactLabel)}</span>
          </button>
        `
      ).join("");
      return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card">
          <span class="modal-badge ballot">Official Municipal Ballot \u2022 Year ${ref.year}</span>
          <h2 class="modal-title">${this.escapeHtml(ref.title)}</h2>
          <div class="ballot-status ${statusClass}">
            <span>${statusText}</span>
          </div>
          <p class="modal-body">${this.escapeHtml(ref.summary)}</p>
          <div class="ballot-options">${optionsHtml}</div>
        </div>
      </div>
    `;
    }
    renderConceptModal(state) {
      const c = state.pendingConcept;
      return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card">
          <span class="modal-badge ${c.badgeStyle}">${this.escapeHtml(c.badge)}</span>
          <h2 class="modal-title">${this.escapeHtml(c.title)}</h2>
          <p class="modal-body">${this.escapeHtml(c.body)}</p>
          <div class="modal-tip">${this.escapeHtml(c.tip)}</div>
          <div class="modal-footer">
            <button class="btn-primary" id="btn-concept-ok" type="button">Got It!</button>
          </div>
        </div>
      </div>
    `;
    }
    renderReportModal(state) {
      const r = state.report;
      const history = state.history;
      const svgW = 540;
      const svgH = 110;
      const makePath = (vals, minV, maxV) => {
        return vals.map((v, i) => {
          const x = i / Math.max(1, vals.length - 1) * (svgW - 20) + 10;
          const norm = (v - minV) / Math.max(1, maxV - minV);
          const y = svgH - 12 - Math.max(0, Math.min(1, norm)) * (svgH - 24);
          return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(" ");
      };
      const povertyPath = makePath(history.map((h) => h.metrics.povertyRate), 0, 25);
      const healthPath = makePath(history.map((h) => h.metrics.publicHealth), 25, 100);
      const inflationPath = makePath(history.map((h) => h.metrics.inflation), 0, 10);
      return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card wide">
          <div class="report-header">
            <div>
              <span class="modal-badge surplus">10-Year Policy Impact Report</span>
              <h2 class="modal-title">${this.escapeHtml(r.archetype)}</h2>
              <p class="modal-body" style="margin-bottom:0">${this.escapeHtml(r.summary)}</p>
            </div>
            <div class="grade-circle">
              <span class="grade-letter">${r.grade}</span>
              <span class="grade-score">${r.score}/100</span>
            </div>
          </div>

          <div class="report-grid">
            <div class="report-stat">
              <div class="rs-label">Poverty Rate</div>
              <div class="rs-val">${state.metrics.povertyRate.toFixed(1)}%</div>
              <div class="rs-note">${r.povertyDrop >= 0 ? `\u25BC ${r.povertyDrop.toFixed(1)}% reduced` : `\u25B2 ${Math.abs(r.povertyDrop).toFixed(1)}% rose`}</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Avg Annual Inflation</div>
              <div class="rs-val">${r.avgInflation.toFixed(1)}%</div>
              <div class="rs-note">${r.avgInflation <= 3.8 ? "Healthy price stability" : "Elevated price pressure"}</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Small-Business Startups</div>
              <div class="rs-val">${Math.round(state.metrics.startups)}</div>
              <div class="rs-note">${r.startupGrowth >= 0 ? `+${r.startupGrowth} new shops` : `${r.startupGrowth} net change`}</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Public Health &amp; Parks</div>
              <div class="rs-val">${r.finalHealth}/100</div>
              <div class="rs-note">${r.greenSpaces} / 5 Green Spaces built</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Final City Treasury</div>
              <div class="rs-val">$${r.finalTreasury.toFixed(1)}M</div>
              <div class="rs-note">${r.finalTreasury >= 0 ? "Fiscally solvent" : "Ended in municipal debt"}</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Voter Referendums</div>
              <div class="rs-val">${r.referendumsPassed} / 3</div>
              <div class="rs-note">Clean mandates won</div>
            </div>
          </div>

          <div class="sparkline-box">
            <div class="sparkline-legend">
              <span><i class="legend-dot" style="background:#5c996f"></i>Public Health</span>
              <span><i class="legend-dot" style="background:#558cb8"></i>Poverty Rate</span>
              <span><i class="legend-dot" style="background:#d96b52"></i>Inflation</span>
            </div>
            <svg viewBox="0 0 ${svgW} ${svgH}" width="100%" height="96" aria-label="10-year economic trend chart">
              <line x1="10" y1="${svgH - 12}" x2="${svgW - 10}" y2="${svgH - 12}" stroke="#dfd4c2" stroke-width="1.5" />
              <path d="${healthPath}" fill="none" stroke="#5c996f" stroke-width="3" stroke-linecap="round" />
              <path d="${povertyPath}" fill="none" stroke="#558cb8" stroke-width="3" stroke-linecap="round" />
              <path d="${inflationPath}" fill="none" stroke="#d96b52" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round" />
            </svg>
          </div>

          <div class="modal-footer">
            <button class="btn-primary" id="btn-play-again" type="button">Run New 10-Year Experiment</button>
          </div>
        </div>
      </div>
    `;
    }
    renderGlossaryModal() {
      const items = Object.values(GLOSSARY_TERMS).map(
        (t) => `
          <div class="glossary-item">
            <strong>${this.escapeHtml(t.term)}</strong>
            <p>${this.escapeHtml(t.shortDef)}</p>
            <p class="real-world">${this.escapeHtml(t.realWorld)}</p>
          </div>
        `
      ).join("");
      return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card wide">
          <span class="modal-badge brief">Plain-Language Economics Guide</span>
          <h2 class="modal-title">City Policy Glossary</h2>
          <p class="modal-body">Clear definitions for students, families, and aspiring municipal economists.</p>
          <div class="glossary-list">${items}</div>
          <div class="modal-footer">
            <button class="btn-primary" id="btn-close-glossary" type="button">Back to City Hall</button>
          </div>
        </div>
      </div>
    `;
    }
    renderSingleTermModal(termKey) {
      const t = GLOSSARY_TERMS[termKey];
      if (!t) return "";
      return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card">
          <span class="modal-badge brief">Plain-Language Definition</span>
          <h2 class="modal-title">${this.escapeHtml(t.term)}</h2>
          <p class="modal-body">${this.escapeHtml(t.shortDef)}</p>
          <div class="modal-tip">${this.escapeHtml(t.realWorld)}</div>
          <div class="modal-footer">
            <button class="btn-primary" id="btn-close-term" type="button">Close</button>
          </div>
        </div>
      </div>
    `;
    }
    bindEvents(state) {
      const bindSlider = (id, field) => {
        const el = this.root.querySelector(`#${id}`);
        el?.addEventListener("input", () => {
          const val = Number(el.value);
          this.cb.onSliderTick();
          this.cb.onPolicyChange({ [field]: val });
        });
      };
      bindSlider("slider-ubi", "ubiMonthly");
      bindSlider("slider-carbon", "carbonRate");
      bindSlider("slider-lvt", "lvtRate");
      bindSlider("slider-vat", "vatRate");
      this.root.querySelector("#btn-advance")?.addEventListener("click", () => {
        this.cb.onAdvanceYear();
      });
      this.root.querySelector("#btn-glossary")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.showFullGlossary = true;
        this.activeGlossaryKey = null;
        this.render(state);
      });
      this.root.querySelector("#btn-mute")?.addEventListener("click", () => {
        this.isMuted = this.cb.onToggleMute();
        this.render(state);
      });
      this.root.querySelectorAll(".help-dot[data-term]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.cb.onUiClick();
          this.activeGlossaryKey = btn.dataset.term || null;
          this.showFullGlossary = false;
          this.render(state);
        });
      });
      this.root.querySelectorAll("[data-mobile-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.cb.onUiClick();
          this.mobileTab = btn.dataset.mobileTab === "gauges" ? "gauges" : "policy";
          this.render(state);
        });
      });
      this.root.querySelector("#btn-tut-next")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.cb.onTutorialNext();
      });
      this.root.querySelector("#btn-tut-prev")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.cb.onTutorialPrev();
      });
      this.root.querySelector("#btn-tut-skip")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.cb.onTutorialSkip();
      });
      if (state.activeReferendum) {
        const ref = state.activeReferendum;
        this.root.querySelectorAll("[data-ref-option]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const opt = ref.options.find((o) => o.id === btn.dataset.refOption);
            if (opt) this.cb.onResolveReferendum(opt);
          });
        });
      }
      this.root.querySelector("#btn-concept-ok")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.cb.onDismissConcept();
      });
      this.root.querySelector("#btn-close-glossary")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.showFullGlossary = false;
        this.render(state);
      });
      this.root.querySelector("#btn-close-term")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.activeGlossaryKey = null;
        this.render(state);
      });
      this.root.querySelector("#btn-play-again")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.cb.onRestart();
      });
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: "prosperity_pilot_muted",
      defaultSfxMinGapMs: 45
    });
    let audioLoaded = false;
    let audioUnlocked = false;
    const ensureAudioStarted = async () => {
      if (!audioUnlocked) {
        audioUnlocked = true;
        audio.unlock();
        if (!audioLoaded) {
          audioLoaded = true;
          await audio.load({
            bgm: "assets/audio/bgm_city.mp3",
            tick: "assets/audio/sfx_tick.wav",
            click: "assets/audio/sfx_click.wav",
            advance: "assets/audio/sfx_advance.wav",
            gavel: "assets/audio/sfx_gavel.wav",
            surplus: "assets/audio/sfx_surplus.wav",
            warning: "assets/audio/sfx_warning.wav",
            report: "assets/audio/sfx_report.wav"
          });
        }
        audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    };
    window.addEventListener("pointerdown", () => {
      void ensureAudioStarted();
    }, { once: true });
    window.addEventListener("keydown", () => {
      void ensureAudioStarted();
    }, { once: true });
    const cityScene = new CityScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#dcebf2",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [cityScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    let state = createInitialState(true);
    const uiRoot = document.getElementById("ui-root");
    const syncWindowHandle = () => {
      const score = state.report ? state.report.score : Math.round(
        Math.max(0, (18 - state.metrics.povertyRate) * 2.5 + state.metrics.publicHealth * 0.5 + state.metrics.greenSpaces * 4)
      );
      window.game = {
        state: {
          screen: state.screen,
          score,
          lives: Math.max(0, state.maxYears - state.year + 1),
          year: state.year,
          metrics: { ...state.metrics },
          policy: { ...state.policy },
          player: { x: Math.round(window.innerWidth * 0.5), y: Math.round(window.innerHeight * 0.55) }
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            cityScene.update(performance.now(), 16.666);
          }
        },
        pause() {
          game.scene.pause("CityScene");
        },
        resume() {
          game.scene.resume("CityScene");
        },
        advanceYear() {
          handleAdvanceYear();
        },
        startGame(withTutorial = false) {
          handleStartGame(withTutorial);
        },
        restartGame() {
          handleRestart();
        }
      };
    };
    const renderAll = (celebrateCity = false) => {
      ui.setMutedState(audio.isMuted());
      ui.render(state);
      cityScene.syncWithState(state, celebrateCity);
      syncWindowHandle();
    };
    const handleStartGame = (withTutorial) => {
      void ensureAudioStarted();
      audio.playSfx("click");
      state.screen = "playing";
      state.tutorialActive = withTutorial;
      state.tutorialStep = 0;
      renderAll(false);
    };
    const handlePolicyChange = (patch) => {
      state.policy = { ...state.policy, ...patch };
      if (state.ubiCap !== null && state.policy.ubiMonthly > state.ubiCap) {
        state.policy.ubiMonthly = state.ubiCap;
      }
      renderAll(false);
    };
    const handleAdvanceYear = () => {
      if (state.screen !== "playing" || state.activeReferendum) return;
      void ensureAudioStarted();
      if (state.tutorialActive) {
        state.tutorialActive = false;
      }
      const result = advanceSimulationYear(state);
      if (result.completedExperiment) {
        audio.playSfx("report");
        cityScene.triggerCelebration(15120476);
      } else if (result.triggeredReferendum) {
        audio.playSfx("gavel");
      } else if (result.unlockedGreenSpace) {
        audio.playSfx("surplus");
        cityScene.triggerCelebration(6068591);
      } else if (result.triggeredConcept?.badgeStyle === "warn") {
        audio.playSfx("warning");
      } else {
        audio.playSfx("advance");
      }
      renderAll(true);
    };
    const handleResolveReferendum = (option) => {
      if (!state.activeReferendum) return;
      const headline = option.apply(state);
      state.headline = headline;
      state.activeReferendum = null;
      audio.playSfx("surplus");
      cityScene.triggerCelebration(5606584);
      renderAll(true);
    };
    const handleRestart = () => {
      state = createInitialState(false);
      state.screen = "playing";
      renderAll(false);
    };
    const ui = new DashboardUI(uiRoot, {
      onStartGame: handleStartGame,
      onPolicyChange: handlePolicyChange,
      onAdvanceYear: handleAdvanceYear,
      onResolveReferendum: handleResolveReferendum,
      onDismissConcept: () => {
        state.pendingConcept = null;
        renderAll(false);
      },
      onTutorialNext: () => {
        if (state.tutorialStep < TUTORIAL_STEPS.length - 1) {
          state.tutorialStep += 1;
        } else {
          state.tutorialActive = false;
        }
        renderAll(false);
      },
      onTutorialPrev: () => {
        state.tutorialStep = Math.max(0, state.tutorialStep - 1);
        renderAll(false);
      },
      onTutorialSkip: () => {
        state.tutorialActive = false;
        renderAll(false);
      },
      onRestart: handleRestart,
      onToggleMute: () => {
        void ensureAudioStarted();
        const muted = audio.toggleMute();
        if (!muted) audio.playSfx("click");
        return muted;
      },
      onUiClick: () => {
        void ensureAudioStarted();
        audio.playSfx("click");
      },
      onSliderTick: () => {
        void ensureAudioStarted();
        audio.playSfx("tick", { minGapMs: 55 });
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && state.screen === "title") {
        handleStartGame(true);
      }
    });
    renderAll(false);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWVMRm1qcy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0NpdHlTY2VuZS50cyIsICIuLi9zcmMvZ2xvc3NhcnkudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpL0Rhc2hib2FyZFVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBDaXR5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9DaXR5U2NlbmUnO1xuaW1wb3J0IHsgRGFzaGJvYXJkVUkgfSBmcm9tICcuL3VpL0Rhc2hib2FyZFVJJztcbmltcG9ydCB7XG4gIGFkdmFuY2VTaW11bGF0aW9uWWVhcixcbiAgY3JlYXRlSW5pdGlhbFN0YXRlXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZ2xvc3NhcnknO1xuaW1wb3J0IHsgUG9saWN5Q29uZmlnLCBSZWZlcmVuZHVtT3B0aW9uLCBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyB0eXBvZ3JhcGh5IGlzIGNyaXNwXG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSlcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FmZSBmYWxsYmFja1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgIHNmeFZvbHVtZTogMC42MixcbiAgICBtdXRlU3RvcmFnZUtleTogJ3Byb3NwZXJpdHlfcGlsb3RfbXV0ZWQnLFxuICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDVcbiAgfSk7XG5cbiAgbGV0IGF1ZGlvTG9hZGVkID0gZmFsc2U7XG4gIGxldCBhdWRpb1VubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3QgZW5zdXJlQXVkaW9TdGFydGVkID0gYXN5bmMgKCkgPT4ge1xuICAgIGlmICghYXVkaW9VbmxvY2tlZCkge1xuICAgICAgYXVkaW9VbmxvY2tlZCA9IHRydWU7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGlmICghYXVkaW9Mb2FkZWQpIHtcbiAgICAgICAgYXVkaW9Mb2FkZWQgPSB0cnVlO1xuICAgICAgICBhd2FpdCBhdWRpby5sb2FkKHtcbiAgICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2NpdHkubXAzJyxcbiAgICAgICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgICAgYWR2YW5jZTogJ2Fzc2V0cy9hdWRpby9zZnhfYWR2YW5jZS53YXYnLFxuICAgICAgICAgIGdhdmVsOiAnYXNzZXRzL2F1ZGlvL3NmeF9nYXZlbC53YXYnLFxuICAgICAgICAgIHN1cnBsdXM6ICdhc3NldHMvYXVkaW8vc2Z4X3N1cnBsdXMud2F2JyxcbiAgICAgICAgICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuaW5nLndhdicsXG4gICAgICAgICAgcmVwb3J0OiAnYXNzZXRzL2F1ZGlvL3NmeF9yZXBvcnQud2F2J1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH07XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKCkgPT4geyB2b2lkIGVuc3VyZUF1ZGlvU3RhcnRlZCgpOyB9LCB7IG9uY2U6IHRydWUgfSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKCkgPT4geyB2b2lkIGVuc3VyZUF1ZGlvU3RhcnRlZCgpOyB9LCB7IG9uY2U6IHRydWUgfSk7XG5cbiAgY29uc3QgY2l0eVNjZW5lID0gbmV3IENpdHlTY2VuZSgpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZGNlYmYyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0XG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIGFudGlhbGlhczogdHJ1ZVxuICAgIH0sXG4gICAgc2NlbmU6IFtjaXR5U2NlbmVdXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBsZXQgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZSh0cnVlKTtcbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKSE7XG5cbiAgY29uc3Qgc3luY1dpbmRvd0hhbmRsZSA9ICgpID0+IHtcbiAgICBjb25zdCBzY29yZSA9IHN0YXRlLnJlcG9ydFxuICAgICAgPyBzdGF0ZS5yZXBvcnQuc2NvcmVcbiAgICAgIDogTWF0aC5yb3VuZChcbiAgICAgICAgICBNYXRoLm1heCgwLCAoMTggLSBzdGF0ZS5tZXRyaWNzLnBvdmVydHlSYXRlKSAqIDIuNSArIHN0YXRlLm1ldHJpY3MucHVibGljSGVhbHRoICogMC41ICsgc3RhdGUubWV0cmljcy5ncmVlblNwYWNlcyAqIDQpXG4gICAgICAgICk7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHN0YXRlLnNjcmVlbixcbiAgICAgICAgc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBzdGF0ZS5tYXhZZWFycyAtIHN0YXRlLnllYXIgKyAxKSxcbiAgICAgICAgeWVhcjogc3RhdGUueWVhcixcbiAgICAgICAgbWV0cmljczogeyAuLi5zdGF0ZS5tZXRyaWNzIH0sXG4gICAgICAgIHBvbGljeTogeyAuLi5zdGF0ZS5wb2xpY3kgfSxcbiAgICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQod2luZG93LmlubmVyV2lkdGggKiAwLjUpLCB5OiBNYXRoLnJvdW5kKHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNTUpIH1cbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgY2l0eVNjZW5lLnVwZGF0ZShwZXJmb3JtYW5jZS5ub3coKSwgMTYuNjY2KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBnYW1lLnNjZW5lLnBhdXNlKCdDaXR5U2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdDaXR5U2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICBhZHZhbmNlWWVhcigpIHtcbiAgICAgICAgaGFuZGxlQWR2YW5jZVllYXIoKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUod2l0aFR1dG9yaWFsID0gZmFsc2UpIHtcbiAgICAgICAgaGFuZGxlU3RhcnRHYW1lKHdpdGhUdXRvcmlhbCk7XG4gICAgICB9LFxuICAgICAgcmVzdGFydEdhbWUoKSB7XG4gICAgICAgIGhhbmRsZVJlc3RhcnQoKTtcbiAgICAgIH1cbiAgICB9O1xuICB9O1xuXG4gIGNvbnN0IHJlbmRlckFsbCA9IChjZWxlYnJhdGVDaXR5ID0gZmFsc2UpID0+IHtcbiAgICB1aS5zZXRNdXRlZFN0YXRlKGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgdWkucmVuZGVyKHN0YXRlKTtcbiAgICBjaXR5U2NlbmUuc3luY1dpdGhTdGF0ZShzdGF0ZSwgY2VsZWJyYXRlQ2l0eSk7XG4gICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9O1xuXG4gIGNvbnN0IGhhbmRsZVN0YXJ0R2FtZSA9ICh3aXRoVHV0b3JpYWw6IGJvb2xlYW4pID0+IHtcbiAgICB2b2lkIGVuc3VyZUF1ZGlvU3RhcnRlZCgpO1xuICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHN0YXRlLnR1dG9yaWFsQWN0aXZlID0gd2l0aFR1dG9yaWFsO1xuICAgIHN0YXRlLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgcmVuZGVyQWxsKGZhbHNlKTtcbiAgfTtcblxuICBjb25zdCBoYW5kbGVQb2xpY3lDaGFuZ2UgPSAocGF0Y2g6IFBhcnRpYWw8UG9saWN5Q29uZmlnPikgPT4ge1xuICAgIHN0YXRlLnBvbGljeSA9IHsgLi4uc3RhdGUucG9saWN5LCAuLi5wYXRjaCB9O1xuICAgIGlmIChzdGF0ZS51YmlDYXAgIT09IG51bGwgJiYgc3RhdGUucG9saWN5LnViaU1vbnRobHkgPiBzdGF0ZS51YmlDYXApIHtcbiAgICAgIHN0YXRlLnBvbGljeS51YmlNb250aGx5ID0gc3RhdGUudWJpQ2FwO1xuICAgIH1cbiAgICByZW5kZXJBbGwoZmFsc2UpO1xuICB9O1xuXG4gIGNvbnN0IGhhbmRsZUFkdmFuY2VZZWFyID0gKCkgPT4ge1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdGF0ZS5hY3RpdmVSZWZlcmVuZHVtKSByZXR1cm47XG4gICAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcblxuICAgIC8vIEF1dG8tY29tcGxldGUgdHV0b3JpYWwgaWYgdGhlIHBsYXllciBqdW1wcyByaWdodCBpblxuICAgIGlmIChzdGF0ZS50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgc3RhdGUudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCByZXN1bHQgPSBhZHZhbmNlU2ltdWxhdGlvblllYXIoc3RhdGUpO1xuXG4gICAgaWYgKHJlc3VsdC5jb21wbGV0ZWRFeHBlcmltZW50KSB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdyZXBvcnQnKTtcbiAgICAgIGNpdHlTY2VuZS50cmlnZ2VyQ2VsZWJyYXRpb24oMHhlNmI4NWMpO1xuICAgIH0gZWxzZSBpZiAocmVzdWx0LnRyaWdnZXJlZFJlZmVyZW5kdW0pIHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2dhdmVsJyk7XG4gICAgfSBlbHNlIGlmIChyZXN1bHQudW5sb2NrZWRHcmVlblNwYWNlKSB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdzdXJwbHVzJyk7XG4gICAgICBjaXR5U2NlbmUudHJpZ2dlckNlbGVicmF0aW9uKDB4NWM5OTZmKTtcbiAgICB9IGVsc2UgaWYgKHJlc3VsdC50cmlnZ2VyZWRDb25jZXB0Py5iYWRnZVN0eWxlID09PSAnd2FybicpIHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ3dhcm5pbmcnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVkaW8ucGxheVNmeCgnYWR2YW5jZScpO1xuICAgIH1cblxuICAgIHJlbmRlckFsbCh0cnVlKTtcbiAgfTtcblxuICBjb25zdCBoYW5kbGVSZXNvbHZlUmVmZXJlbmR1bSA9IChvcHRpb246IFJlZmVyZW5kdW1PcHRpb24pID0+IHtcbiAgICBpZiAoIXN0YXRlLmFjdGl2ZVJlZmVyZW5kdW0pIHJldHVybjtcbiAgICBjb25zdCBoZWFkbGluZSA9IG9wdGlvbi5hcHBseShzdGF0ZSk7XG4gICAgc3RhdGUuaGVhZGxpbmUgPSBoZWFkbGluZTtcbiAgICBzdGF0ZS5hY3RpdmVSZWZlcmVuZHVtID0gbnVsbDtcbiAgICBhdWRpby5wbGF5U2Z4KCdzdXJwbHVzJyk7XG4gICAgY2l0eVNjZW5lLnRyaWdnZXJDZWxlYnJhdGlvbigweDU1OGNiOCk7XG4gICAgcmVuZGVyQWxsKHRydWUpO1xuICB9O1xuXG4gIGNvbnN0IGhhbmRsZVJlc3RhcnQgPSAoKSA9PiB7XG4gICAgc3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoZmFsc2UpO1xuICAgIHN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICByZW5kZXJBbGwoZmFsc2UpO1xuICB9O1xuXG4gIGNvbnN0IHVpID0gbmV3IERhc2hib2FyZFVJKHVpUm9vdCwge1xuICAgIG9uU3RhcnRHYW1lOiBoYW5kbGVTdGFydEdhbWUsXG4gICAgb25Qb2xpY3lDaGFuZ2U6IGhhbmRsZVBvbGljeUNoYW5nZSxcbiAgICBvbkFkdmFuY2VZZWFyOiBoYW5kbGVBZHZhbmNlWWVhcixcbiAgICBvblJlc29sdmVSZWZlcmVuZHVtOiBoYW5kbGVSZXNvbHZlUmVmZXJlbmR1bSxcbiAgICBvbkRpc21pc3NDb25jZXB0OiAoKSA9PiB7XG4gICAgICBzdGF0ZS5wZW5kaW5nQ29uY2VwdCA9IG51bGw7XG4gICAgICByZW5kZXJBbGwoZmFsc2UpO1xuICAgIH0sXG4gICAgb25UdXRvcmlhbE5leHQ6ICgpID0+IHtcbiAgICAgIGlmIChzdGF0ZS50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHN0YXRlLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3RhdGUudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHJlbmRlckFsbChmYWxzZSk7XG4gICAgfSxcbiAgICBvblR1dG9yaWFsUHJldjogKCkgPT4ge1xuICAgICAgc3RhdGUudHV0b3JpYWxTdGVwID0gTWF0aC5tYXgoMCwgc3RhdGUudHV0b3JpYWxTdGVwIC0gMSk7XG4gICAgICByZW5kZXJBbGwoZmFsc2UpO1xuICAgIH0sXG4gICAgb25UdXRvcmlhbFNraXA6ICgpID0+IHtcbiAgICAgIHN0YXRlLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICByZW5kZXJBbGwoZmFsc2UpO1xuICAgIH0sXG4gICAgb25SZXN0YXJ0OiBoYW5kbGVSZXN0YXJ0LFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgaWYgKCFtdXRlZCkgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIG9uVWlDbGljazogKCkgPT4ge1xuICAgICAgdm9pZCBlbnN1cmVBdWRpb1N0YXJ0ZWQoKTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgfSxcbiAgICBvblNsaWRlclRpY2s6ICgpID0+IHtcbiAgICAgIHZvaWQgZW5zdXJlQXVkaW9TdGFydGVkKCk7XG4gICAgICBhdWRpby5wbGF5U2Z4KCd0aWNrJywgeyBtaW5HYXBNczogNTUgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCAmIEdhbWVwYWQgY29udmVuaWVuY2UgKEVudGVyL1NwYWNlIHRvIHN0YXJ0IG9yIGFkdmFuY2Ugd2hlbiBubyBtb2RhbCBpcyBvcGVuKVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUua2V5ID09PSAnRW50ZXInICYmIHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgaGFuZGxlU3RhcnRHYW1lKHRydWUpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gSW5pdGlhbCByZW5kZXIgb25jZSBET00gaXMgcmVhZHlcbiAgcmVuZGVyQWxsKGZhbHNlKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIENpdGl6ZW5BZ2VudCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgZGlyOiAxIHwgLTE7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGxhbmVPZmZzZXQ6IG51bWJlcjtcbiAgYm9iUGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUGFydGljbGUge1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ2l0eVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiYWNrZHJvcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzbW9nT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgdG93bkhhbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYXBhcnRtZW50czogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaG9wczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJrczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBjaXRpemVuczogQ2l0aXplbkFnZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb2F0aW5nUGFydGljbGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgbGF0ZXN0U3RhdGU6IFNpbXVsYXRpb25TdGF0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHZpc2libGVTaG9wcyA9IDE7XG4gIHByaXZhdGUgdmlzaWJsZVBhcmtzID0gMTtcbiAgcHJpdmF0ZSB0YXJnZXRDaXRpemVuQ291bnQgPSA5O1xuICBwcml2YXRlIGdyb3VuZFkgPSA0NjA7XG4gIHByaXZhdGUgY2l0eVNjYWxlID0gMC41O1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQ2l0eVNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaXR5X2JhY2tkcm9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jaXR5X2JhY2tkcm9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndG93bl9oYWxsJywgJ2Fzc2V0cy9zcHJpdGVzL3Rvd25faGFsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FwYXJ0bWVudF9ibG9jaycsICdhc3NldHMvc3ByaXRlcy9hcGFydG1lbnRfYmxvY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzaG9wX3N0b3JlZnJvbnQnLCAnYXNzZXRzL3Nwcml0ZXMvc2hvcF9zdG9yZWZyb250LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ3JlZW5fcGFyaycsICdhc3NldHMvc3ByaXRlcy9ncmVlbl9wYXJrLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnY2l0aXplbnMnLCAnYXNzZXRzL3Nwcml0ZXMvY2l0aXplbnNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTJcbiAgICB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBhcnJheXMgY2xlYW5seSBvbiBhbnkgc2NlbmUgcmVzdGFydFxuICAgIHRoaXMuYXBhcnRtZW50cyA9IFtdO1xuICAgIHRoaXMuc2hvcHMgPSBbXTtcbiAgICB0aGlzLnBhcmtzID0gW107XG4gICAgdGhpcy5jaXRpemVucyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcblxuICAgIC8vIDEuIEZ1bGwtYmxlZWQgcGFzdGVsIGNpdHkgYmFja2Ryb3BcbiAgICB0aGlzLmJhY2tkcm9wID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NpdHlfYmFja2Ryb3AnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gQ2VudHJhbCBUb3duIEhhbGxcbiAgICB0aGlzLnRvd25IYWxsID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Rvd25faGFsbCcpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIDMuIFRocmVlIENvenkgQXBhcnRtZW50IEJsb2Nrc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBhcHQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYXBhcnRtZW50X2Jsb2NrJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoOSk7XG4gICAgICB0aGlzLmFwYXJ0bWVudHMucHVzaChhcHQpO1xuICAgIH1cblxuICAgIC8vIDQuIEZvdXIgU21hbGwtQnVzaW5lc3MgU3RvcmVmcm9udHMgKHVubG9jayBhcyBzdGFydHVwcyBncm93KVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBzaG9wID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Nob3Bfc3RvcmVmcm9udCcpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDEyKTtcbiAgICAgIHNob3Auc2V0VmlzaWJsZShpIDwgdGhpcy52aXNpYmxlU2hvcHMpO1xuICAgICAgdGhpcy5zaG9wcy5wdXNoKHNob3ApO1xuICAgIH1cblxuICAgIC8vIDUuIEZpdmUgU3VycGx1cyBHcmVlbi1TcGFjZSBQYXJrcyAoYmxvb20gYXMgZmlzY2FsIHN1cnBsdXNlcyB1bmxvY2sgdGhlbSlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgY29uc3QgcGFyayA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdncmVlbl9wYXJrJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMTQpO1xuICAgICAgcGFyay5zZXRWaXNpYmxlKGkgPCB0aGlzLnZpc2libGVQYXJrcyk7XG4gICAgICB0aGlzLnBhcmtzLnB1c2gocGFyayk7XG4gICAgfVxuXG4gICAgLy8gNi4gU3VidGxlIGF0bW9zcGhlcmljIHNtb2cvaGF6ZSBsYXllciAoZmFkZXMgb3V0IGNsZWFubHkgd2l0aCBoaWdoZXIgQ2FyYm9uIERpdmlkZW5kKVxuICAgIHRoaXMuc21vZ092ZXJsYXkgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4OGI3ZTZkLCAwKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMzUpO1xuXG4gICAgLy8gSW5pdGlhbCByZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMubGF5b3V0Q2l0eSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBTcGF3biBpbml0aWFsIHN0cm9sbGluZyBjaXRpemVuc1xuICAgIHRoaXMuc3luY0NpdGl6ZW5zKCk7XG5cbiAgICAvLyBTdWJzY3JpYmUgdG8gcmVzaXplIGFuZCBjbGVhbiB1cCBvbiBzaHV0ZG93blxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMubGF0ZXN0U3RhdGUpIHtcbiAgICAgIHRoaXMuc3luY1dpdGhTdGF0ZSh0aGlzLmxhdGVzdFN0YXRlLCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmFja2Ryb3AgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgIHRoaXMubGF5b3V0Q2l0eShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Q2l0eSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICBjb25zdCBzYWZlSCA9IE1hdGgubWF4KDMyMCwgaCk7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSB0aGUgMjA0OHgxMDI0IGJhY2tkcm9wIGNsZWFubHkgd2l0aCB6ZXJvIGJsYWNrIGJhcnNcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoc2FmZVcgLyAyMDQ4LCBzYWZlSCAvIDEwMjQpO1xuICAgIHRoaXMuYmFja2Ryb3Auc2V0UG9zaXRpb24oc2FmZVcgKiAwLjUsIHNhZmVIICogMC40NCkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBQbGFjZSB0aGUgc3RyZWV0IGhvcml6b24gY29tZm9ydGFibHkgaW4gdGhlIHZpc2libGUgbWlkZGxlIHdpbmRvdyBhYm92ZSB0aGUgZG9ja2VkIGRhc2hib2FyZFxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBzYWZlSCA+IHNhZmVXICogMS4wNTtcbiAgICBjb25zdCBpc1Nob3J0TGFuZHNjYXBlID0gc2FmZUggPCA0ODA7XG4gICAgdGhpcy5ncm91bmRZID0gaXNQb3J0cmFpdFxuICAgICAgPyBzYWZlSCAqIDAuNDVcbiAgICAgIDogaXNTaG9ydExhbmRzY2FwZVxuICAgICAgICA/IHNhZmVIICogMC41MFxuICAgICAgICA6IHNhZmVIICogMC41NztcblxuICAgIHRoaXMuY2l0eVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4oc2FmZVcgLyAxMjgwLCBzYWZlSCAvIDcyMCkgKiAwLjUyLCAwLjI0LCAwLjYyKTtcblxuICAgIC8vIFRvd24gSGFsbCBjZW50ZXJlZCBvbiB0aGUgYm91bGV2YXJkXG4gICAgdGhpcy50b3duSGFsbFxuICAgICAgLnNldFBvc2l0aW9uKHNhZmVXICogMC41LCB0aGlzLmdyb3VuZFkpXG4gICAgICAuc2V0U2NhbGUodGhpcy5jaXR5U2NhbGUgKiAxLjA2KTtcblxuICAgIC8vIEFwYXJ0bWVudHMgZmxhbmtpbmcgbGVmdCwgbWlkLXJpZ2h0LCBmYXItcmlnaHRcbiAgICBjb25zdCBhcHRTbG90cyA9IFswLjE2LCAwLjcyLCAwLjg4XTtcbiAgICB0aGlzLmFwYXJ0bWVudHMuZm9yRWFjaCgoYXB0LCBpZHgpID0+IHtcbiAgICAgIGFwdC5zZXRQb3NpdGlvbihzYWZlVyAqIGFwdFNsb3RzW2lkeF0sIHRoaXMuZ3JvdW5kWSAtIDIpLnNldFNjYWxlKHRoaXMuY2l0eVNjYWxlICogMC45OCk7XG4gICAgfSk7XG5cbiAgICAvLyBTbWFsbC1CdXNpbmVzcyBTdG9yZWZyb250cyBhbG9uZyB0aGUgY296eSBib3VsZXZhcmRcbiAgICBjb25zdCBzaG9wU2xvdHMgPSBbMC4zMiwgMC42MywgMC4wOCwgMC44MF07XG4gICAgdGhpcy5zaG9wcy5mb3JFYWNoKChzaG9wLCBpZHgpID0+IHtcbiAgICAgIHNob3Auc2V0UG9zaXRpb24oc2FmZVcgKiBzaG9wU2xvdHNbaWR4XSwgdGhpcy5ncm91bmRZICsgNCkuc2V0U2NhbGUodGhpcy5jaXR5U2NhbGUgKiAwLjg2KTtcbiAgICB9KTtcblxuICAgIC8vIEdyZWVuLVNwYWNlIFBhcmtzIG5lc3RsZWQgYmV0d2VlbiBjaXZpYyBidWlsZGluZ3MgYW5kIHNpZGV3YWxrc1xuICAgIGNvbnN0IHBhcmtTbG90cyA9IFswLjQxLCAwLjU3LCAwLjIzLCAwLjc2LCAwLjkzXTtcbiAgICB0aGlzLnBhcmtzLmZvckVhY2goKHBhcmssIGlkeCkgPT4ge1xuICAgICAgcGFyay5zZXRQb3NpdGlvbihzYWZlVyAqIHBhcmtTbG90c1tpZHhdLCB0aGlzLmdyb3VuZFkgKyAxMikuc2V0U2NhbGUodGhpcy5jaXR5U2NhbGUgKiAwLjcyKTtcbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSBzbW9nIG92ZXJsYXkgZGltZW5zaW9uc1xuICAgIHRoaXMuc21vZ092ZXJsYXkuc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZShzYWZlVywgc2FmZUgpO1xuXG4gICAgLy8gUmUtYW5jaG9yIGV4aXN0aW5nIGNpdGl6ZW5zIHRvIHRoZSBzaWRld2FsayBsaW5lXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2l0aXplbnMpIHtcbiAgICAgIGMuc3ByaXRlLnNldFNjYWxlKHRoaXMuY2l0eVNjYWxlICogMC40Nik7XG4gICAgICBjLnNwcml0ZS55ID0gdGhpcy5ncm91bmRZICsgMjAgKyBjLmxhbmVPZmZzZXQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN5bmNXaXRoU3RhdGUoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSwgY2VsZWJyYXRlID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMubGF0ZXN0U3RhdGUgPSBzdGF0ZTtcbiAgICBpZiAoIXRoaXMudG93bkhhbGwpIHJldHVybjtcblxuICAgIGNvbnN0IG0gPSBzdGF0ZS5tZXRyaWNzO1xuICAgIGNvbnN0IHAgPSBzdGF0ZS5wb2xpY3k7XG5cbiAgICAvLyAxLiBTbWFsbC1idXNpbmVzcyBzdG9yZWZyb250cyBzY2FsZSB3aXRoIHN0YXJ0dXBzICgxIC0+IDQpXG4gICAgY29uc3QgZGVzaXJlZFNob3BzID0gbS5zdGFydHVwcyA+PSA5NSA/IDQgOiBtLnN0YXJ0dXBzID49IDcwID8gMyA6IG0uc3RhcnR1cHMgPj0gNTIgPyAyIDogMTtcbiAgICBpZiAoZGVzaXJlZFNob3BzID4gdGhpcy52aXNpYmxlU2hvcHMpIHtcbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLnZpc2libGVTaG9wczsgaSA8IGRlc2lyZWRTaG9wczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHNob3AgPSB0aGlzLnNob3BzW2ldO1xuICAgICAgICBpZiAoc2hvcCkge1xuICAgICAgICAgIHNob3Auc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgICBpZiAoY2VsZWJyYXRlKSB7XG4gICAgICAgICAgICBjb25zdCB0YXJnZXRTY2FsZSA9IHRoaXMuY2l0eVNjYWxlICogMC44NjtcbiAgICAgICAgICAgIHNob3Auc2V0U2NhbGUodGFyZ2V0U2NhbGUgKiAwLjIpO1xuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogc2hvcCxcbiAgICAgICAgICAgICAgc2NhbGVYOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgICAgICAgc2NhbGVZOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgICAgICAgZHVyYXRpb246IDUyMCxcbiAgICAgICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCdcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHNob3AueCwgc2hvcC55IC0gNjAsIDB4ZTZiODVjLCAxMik7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChkZXNpcmVkU2hvcHMgPCB0aGlzLnZpc2libGVTaG9wcykge1xuICAgICAgZm9yIChsZXQgaSA9IGRlc2lyZWRTaG9wczsgaSA8IHRoaXMuc2hvcHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdGhpcy5zaG9wc1tpXS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy52aXNpYmxlU2hvcHMgPSBkZXNpcmVkU2hvcHM7XG5cbiAgICAvLyAyLiBHcmVlbi1TcGFjZSBQYXJrcyByZWZsZWN0IHN1cnBsdXMgdW5sb2NrcyAoMCAtPiA1KVxuICAgIGNvbnN0IGRlc2lyZWRQYXJrcyA9IFBoYXNlci5NYXRoLkNsYW1wKG0uZ3JlZW5TcGFjZXMsIDAsIDUpO1xuICAgIGlmIChkZXNpcmVkUGFya3MgPiB0aGlzLnZpc2libGVQYXJrcykge1xuICAgICAgZm9yIChsZXQgaSA9IHRoaXMudmlzaWJsZVBhcmtzOyBpIDwgZGVzaXJlZFBhcmtzOyBpKyspIHtcbiAgICAgICAgY29uc3QgcGFyayA9IHRoaXMucGFya3NbaV07XG4gICAgICAgIGlmIChwYXJrKSB7XG4gICAgICAgICAgcGFyay5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICAgIGlmIChjZWxlYnJhdGUpIHtcbiAgICAgICAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gdGhpcy5jaXR5U2NhbGUgKiAwLjcyO1xuICAgICAgICAgICAgcGFyay5zZXRTY2FsZSh0YXJnZXRTY2FsZSAqIDAuMTUpO1xuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogcGFyayxcbiAgICAgICAgICAgICAgc2NhbGVYOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgICAgICAgc2NhbGVZOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgICAgICAgZHVyYXRpb246IDYwMCxcbiAgICAgICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCdcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBhcmsueCwgcGFyay55IC0gNDgsIDB4NmNhNjdjLCAxNik7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGFya3MuZm9yRWFjaCgocGFyaywgaWR4KSA9PiBwYXJrLnNldFZpc2libGUoaWR4IDwgZGVzaXJlZFBhcmtzKSk7XG4gICAgfVxuICAgIHRoaXMudmlzaWJsZVBhcmtzID0gZGVzaXJlZFBhcmtzO1xuXG4gICAgLy8gMy4gQXBhcnRtZW50cyBzdWJ0bHkgdGludCBpZiBob3VzaW5nIHJlbnQgc3Bpa2VzIHZlcnkgaGlnaFxuICAgIGNvbnN0IHJlbnRTdHJlc3MgPSBtLmhvdXNpbmdSZW50ID4gMTY1MDtcbiAgICB0aGlzLmFwYXJ0bWVudHMuZm9yRWFjaCgoYXB0KSA9PiB7XG4gICAgICBpZiAocmVudFN0cmVzcykge1xuICAgICAgICBhcHQuc2V0VGludCgweGYyZDZjZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhcHQuY2xlYXJUaW50KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA0LiBBaXIgcXVhbGl0eSBoYXplIHJlYWN0cyB0byBDYXJib24gRGl2aWRlbmQgcmF0ZVxuICAgIGNvbnN0IHNtb2dBbHBoYSA9IHAuY2FyYm9uUmF0ZSA8IDIwID8gKDIwIC0gcC5jYXJib25SYXRlKSAqIDAuMDA4IDogMDtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5zbW9nT3ZlcmxheSxcbiAgICAgIGFscGhhOiBzbW9nQWxwaGEsXG4gICAgICBkdXJhdGlvbjogNTAwXG4gICAgfSk7XG5cbiAgICAvLyA1LiBDaXRpemVuIGJ1c3RsZSByZWFjdHMgdG8gd2VsbGJlaW5nIGFuZCBzdGFydHVwc1xuICAgIHRoaXMudGFyZ2V0Q2l0aXplbkNvdW50ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLnJvdW5kKDcgKyAobS5zdGFydHVwcyAtIDM1KSAqIDAuMTQgKyAobS5wdWJsaWNIZWFsdGggLSA1NSkgKiAwLjEyKSxcbiAgICAgIDYsXG4gICAgICAyMFxuICAgICk7XG4gICAgdGhpcy5zeW5jQ2l0aXplbnMoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ2VsZWJyYXRpb24oY29sb3IgPSAweDZjYTY3Yyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgY29uc3QgY3ggPSB0aGlzLnNjYWxlLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5ncm91bmRZIC0gNzA7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KGN4LCBjeSwgY29sb3IsIDIwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0NpdGl6ZW5zKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVXID0gTWF0aC5tYXgoMzIwLCB0aGlzLnNjYWxlLndpZHRoKTtcbiAgICB3aGlsZSAodGhpcy5jaXRpemVucy5sZW5ndGggPCB0aGlzLnRhcmdldENpdGl6ZW5Db3VudCkge1xuICAgICAgY29uc3QgZnJhbWVJZHggPSB0aGlzLmNpdGl6ZW5zLmxlbmd0aCAlIDQ7XG4gICAgICBjb25zdCBkaXI6IDEgfCAtMSA9IHRoaXMuY2l0aXplbnMubGVuZ3RoICUgMiA9PT0gMCA/IDEgOiAtMTtcbiAgICAgIGNvbnN0IGxhbmVPZmZzZXQgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKC04LCAyMik7XG4gICAgICBjb25zdCBzdGFydFggPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIwLCBNYXRoLm1heCg0MCwgc2FmZVcgLSAyMCkpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZShzdGFydFgsIHRoaXMuZ3JvdW5kWSArIDIwICsgbGFuZU9mZnNldCwgJ2NpdGl6ZW5zJywgZnJhbWVJZHgpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0U2NhbGUodGhpcy5jaXR5U2NhbGUgKiAwLjQ2KVxuICAgICAgICAuc2V0RGVwdGgoMjAgKyBNYXRoLmZsb29yKGxhbmVPZmZzZXQpKVxuICAgICAgICAuc2V0RmxpcFgoZGlyID09PSAtMSk7XG5cbiAgICAgIHRoaXMuY2l0aXplbnMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgZGlyLFxuICAgICAgICBzcGVlZDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDI0LCA1MiksXG4gICAgICAgIGxhbmVPZmZzZXQsXG4gICAgICAgIGJvYlBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB3aGlsZSAodGhpcy5jaXRpemVucy5sZW5ndGggPiB0aGlzLnRhcmdldENpdGl6ZW5Db3VudCkge1xuICAgICAgY29uc3QgcmVtb3ZlZCA9IHRoaXMuY2l0aXplbnMucG9wKCk7XG4gICAgICByZW1vdmVkPy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3Qgc3BkID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDM1LCAxMTUpO1xuICAgICAgY29uc3QgcmFkID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDMsIDYuNSk7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgcmFkLCBjb2xvciwgMC45Mikuc2V0RGVwdGgoMzApO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIGdmeDogZG90LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BkIC0gNDUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjY1LCAxLjE1KVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG5cbiAgICAvLyBHZW50bGUgc3Ryb2xsaW5nIGNpdGl6ZW5zIGFsb25nIHRoZSBjb2JibGVzdG9uZSBzaWRld2Fsa1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNpdGl6ZW5zKSB7XG4gICAgICBjLnNwcml0ZS54ICs9IGMuZGlyICogYy5zcGVlZCAqIGR0O1xuICAgICAgYy5ib2JQaGFzZSArPSBkdCAqIChjLnNwZWVkICogMC4yMik7XG4gICAgICBjLnNwcml0ZS55ID0gdGhpcy5ncm91bmRZICsgMjAgKyBjLmxhbmVPZmZzZXQgKyBNYXRoLmFicyhNYXRoLnNpbihjLmJvYlBoYXNlKSkgKiAtNC41O1xuXG4gICAgICBpZiAoYy5kaXIgPT09IDEgJiYgYy5zcHJpdGUueCA+IHcgKyA1MCkge1xuICAgICAgICBjLnNwcml0ZS54ID0gLTUwO1xuICAgICAgfSBlbHNlIGlmIChjLmRpciA9PT0gLTEgJiYgYy5zcHJpdGUueCA8IC01MCkge1xuICAgICAgICBjLnNwcml0ZS54ID0gdyArIDUwO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjZWxlYnJhdGlvbiBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwdC5saWZlICs9IGR0O1xuICAgICAgaWYgKHB0LmxpZmUgPj0gcHQubWF4TGlmZSkge1xuICAgICAgICBwdC5nZnguZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcHQudnkgKz0gMTIwICogZHQ7XG4gICAgICBwdC5nZngueCArPSBwdC52eCAqIGR0O1xuICAgICAgcHQuZ2Z4LnkgKz0gcHQudnkgKiBkdDtcbiAgICAgIHB0LmdmeC5zZXRBbHBoYSgxIC0gcHQubGlmZSAvIHB0Lm1heExpZmUpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENvbmNlcHRQb3B1cCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdsb3NzYXJ5VGVybSB7XG4gIGlkOiBzdHJpbmc7XG4gIHRlcm06IHN0cmluZztcbiAgc2hvcnREZWY6IHN0cmluZztcbiAgcmVhbFdvcmxkOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9URVJNUzogUmVjb3JkPHN0cmluZywgR2xvc3NhcnlUZXJtPiA9IHtcbiAgdWJpOiB7XG4gICAgaWQ6ICd1YmknLFxuICAgIHRlcm06ICdVbml2ZXJzYWwgQmFzaWMgSW5jb21lIChVQkkpJyxcbiAgICBzaG9ydERlZjogJ0EgcmVndWxhciwgbm8tc3RyaW5ncy1hdHRhY2hlZCBjYXNoIHBheW1lbnQgZ2l2ZW4gdG8gZXZlcnkgcmVzaWRlbnQgZWFjaCBtb250aCBzbyBub2JvZHkgZmFsbHMgaW50byBleHRyZW1lIHBvdmVydHkuJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsLXdvcmxkIGxpbms6IFRlc3RlZCBpbiBjaXR5IHBpbG90cyBsaWtlIFN0b2NrdG9uLCBDYWxpZm9ybmlhIGFuZCBGaW5sYW5kIHRvIHN0dWR5IGhlYWx0aCwgam9icywgYW5kIHN0YWJpbGl0eS4nXG4gIH0sXG4gIGNhcmJvbjoge1xuICAgIGlkOiAnY2FyYm9uJyxcbiAgICB0ZXJtOiAnQ2FyYm9uIERpdmlkZW5kJyxcbiAgICBzaG9ydERlZjogJ0EgZmVlIGNoYXJnZWQgb24gcG9sbHV0aW9uIGFuZCBjYXJib24gZW1pc3Npb25zLCB3aXRoIHRoZSBtb25leSByZXR1cm5lZCB0byBmdW5kIHB1YmxpYyBwcm9ncmFtcyBsaWtlIFVCSSB3aGlsZSBjbGVhbmluZyB0aGUgYWlyLicsXG4gICAgcmVhbFdvcmxkOiAnUmVhbC13b3JsZCBsaW5rOiBDYW5hZGEgYW5kIFN3aXR6ZXJsYW5kIGNvbGxlY3QgY2FyYm9uIGZlZXMgYW5kIHJlYmF0ZSBmdW5kcyBiYWNrIHRvIGhvdXNlaG9sZHMuJ1xuICB9LFxuICBsdnQ6IHtcbiAgICBpZDogJ2x2dCcsXG4gICAgdGVybTogJ0xhbmQtVmFsdWUgVGF4IChMVlQpJyxcbiAgICBzaG9ydERlZjogJ0EgdGF4IG9uIHRoZSB1bmRlcmx5aW5nIHZhbHVlIG9mIGxhbmQgaXRzZWxmXHUyMDE0bm90IHRoZSBidWlsZGluZ3Mgb24gaXQuIEl0IGRpc2NvdXJhZ2VzIGhvYXJkaW5nIGVtcHR5IGxvdHMgYW5kIGhlbHBzIGtlZXAgcmVudHMgZmFpci4nLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwtd29ybGQgbGluazogVXNlZCBpbiBwYXJ0cyBvZiBQZW5uc3lsdmFuaWEsIEVzdG9uaWEsIGFuZCBTaW5nYXBvcmUgdG8gZW5jb3VyYWdlIGhvdXNpbmcgY29uc3RydWN0aW9uLidcbiAgfSxcbiAgdmF0OiB7XG4gICAgaWQ6ICd2YXQnLFxuICAgIHRlcm06ICdWYWx1ZS1BZGRlZCBUYXggKFZBVCknLFxuICAgIHNob3J0RGVmOiAnQSBzbWFsbCBzYWxlcyB0YXggY29sbGVjdGVkIGF0IGVhY2ggc3RlcCBvZiBtYWtpbmcgYW5kIHNlbGxpbmcgZ29vZHMuIEl0IHJhaXNlcyBzdGVhZHkgcmV2ZW51ZSwgYnV0IGhpZ2ggcmF0ZXMgbWFrZSBldmVyeWRheSBzaG9wcGluZyBwcmljaWVyLicsXG4gICAgcmVhbFdvcmxkOiAnUmVhbC13b3JsZCBsaW5rOiBPdmVyIDE3MCBjb3VudHJpZXMgdXNlIFZBVCB0byBmdW5kIHB1YmxpYyBoZWFsdGhjYXJlLCBzY2hvb2xzLCBhbmQgc29jaWFsIHNhZmV0eSBuZXRzLidcbiAgfSxcbiAgcG92ZXJ0eToge1xuICAgIGlkOiAncG92ZXJ0eScsXG4gICAgdGVybTogJ1BvdmVydHkgUmF0ZScsXG4gICAgc2hvcnREZWY6ICdUaGUgcGVyY2VudGFnZSBvZiBjaXR5IGhvdXNlaG9sZHMgd2hvIGRvIG5vdCBoYXZlIGVub3VnaCBpbmNvbWUgdG8gYWZmb3JkIGJhc2ljIGZvb2QsIGhvdXNpbmcsIGFuZCBoZWFsdGhjYXJlLicsXG4gICAgcmVhbFdvcmxkOiAnUmVhbC13b3JsZCBsaW5rOiBMb3dlcmluZyBjaGlsZCBhbmQgZmFtaWx5IHBvdmVydHkgc3Ryb25nbHkgaW1wcm92ZXMgc2Nob29sIHBlcmZvcm1hbmNlIGFuZCBsaWZlbG9uZyBoZWFsdGguJ1xuICB9LFxuICBpbmZsYXRpb246IHtcbiAgICBpZDogJ2luZmxhdGlvbicsXG4gICAgdGVybTogJ0luZmxhdGlvbicsXG4gICAgc2hvcnREZWY6ICdIb3cgZmFzdCBldmVyeWRheSBwcmljZXMgcmlzZSBvdmVyIGEgeWVhci4gQXJvdW5kIDIlIGlzIGhlYWx0aHk7IGFib3ZlIDUlIG1lYW5zIHBheWNoZWNrcyBidXkgbGVzcyBhdCB0aGUgZ3JvY2VyeSBzdG9yZS4nLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwtd29ybGQgbGluazogSWYgY2FzaCBzcGVuZGluZyBncm93cyBmYXN0ZXIgdGhhbiBsb2NhbCBzaG9wcyBjYW4gc3VwcGx5IGdvb2RzLCBwcmljZXMgY2xpbWIuJ1xuICB9LFxuICByZW50czoge1xuICAgIGlkOiAncmVudHMnLFxuICAgIHRlcm06ICdIb3VzaW5nIFJlbnRzJyxcbiAgICBzaG9ydERlZjogJ1RoZSBhdmVyYWdlIG1vbnRobHkgY29zdCB0byByZW50IGEgY2l0eSBhcGFydG1lbnQuIElmIHJlbnRzIGp1bXAgZmFzdGVyIHRoYW4gaW5jb21lLCBmYW1pbGllcyBmZWVsIHNxdWVlemVkLicsXG4gICAgcmVhbFdvcmxkOiAnUmVhbC13b3JsZCBsaW5rOiBMYW5kLXZhbHVlIHRheGVzIGFuZCBuZXcgaG9tZSBidWlsZGluZyBoZWxwIHN0b3AgVUJJIGNhc2ggZnJvbSBzaW1wbHkgZ29pbmcgdG8gbGFuZGxvcmRzLidcbiAgfSxcbiAgc3RhcnR1cHM6IHtcbiAgICBpZDogJ3N0YXJ0dXBzJyxcbiAgICB0ZXJtOiAnU21hbGwtQnVzaW5lc3MgU3RhcnR1cHMnLFxuICAgIHNob3J0RGVmOiAnTG9jYWwgYmFrZXJpZXMsIHdvcmtzaG9wcywgYW5kIHN0dWRpb3MgbGF1bmNoZWQgYnkgcmVzaWRlbnRzLiBBIHN0ZWFkeSBjYXNoIGZsb29yIGhlbHBzIGVudHJlcHJlbmV1cnMgdGFrZSBjcmVhdGl2ZSByaXNrcy4nLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwtd29ybGQgbGluazogV2hlbiBuZWlnaGJvcnMgaGF2ZSBzdGVhZHkgc3BlbmRpbmcgbW9uZXksIGxvY2FsIG1haW4tc3RyZWV0IGJ1c2luZXNzZXMgdGhyaXZlLidcbiAgfSxcbiAgaGVhbHRoOiB7XG4gICAgaWQ6ICdoZWFsdGgnLFxuICAgIHRlcm06ICdQdWJsaWMgSGVhbHRoICYgV2VsbGJlaW5nJyxcbiAgICBzaG9ydERlZjogJ0EgMFx1MjAxMzEwMCBtZWFzdXJlIG9mIGhvdyBoZWFsdGh5LCByZXN0ZWQsIGFuZCBzdHJlc3MtZnJlZSByZXNpZGVudHMgYXJlXHUyMDE0Ym9vc3RlZCBieSBsb3cgcG92ZXJ0eSwgY2xlYW4gYWlyLCBhbmQgZ3JlZW4gcGFya3MuJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsLXdvcmxkIGxpbms6IEZpbmFuY2lhbCBzZWN1cml0eSBhbmQgd2Fsa2FibGUgZ3JlZW4gc3BhY2VzIGJvdGggcmVkdWNlIHN0cmVzcyBhbmQgaG9zcGl0YWwgdmlzaXRzLidcbiAgfSxcbiAgc3VycGx1czoge1xuICAgIGlkOiAnc3VycGx1cycsXG4gICAgdGVybTogJ0Zpc2NhbCBTdXJwbHVzICYgR3JlZW4gU3BhY2VzJyxcbiAgICBzaG9ydERlZjogJ1doZW4gY2l0eSB0YXggcmV2ZW51ZSBleGNlZWRzIGV4cGVuc2VzISBJbiBQcm9zcGVyaXR5IFBpbG90LCBoZWFsdGh5IHN1cnBsdXNlcyBmdW5kIG5ldyBjb21tdW5pdHkgcGFya3MgYW5kIGdhcmRlbnMuJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsLXdvcmxkIGxpbms6IENpdGllcyBpbnZlc3QgYnVkZ2V0IHN1cnBsdXNlcyBpbnRvIHB1YmxpYyBwYXJrcywgbGlicmFyaWVzLCBhbmQgdHJhbnNpdCB1cGdyYWRlcy4nXG4gIH0sXG4gIGFwcHJvdmFsOiB7XG4gICAgaWQ6ICdhcHByb3ZhbCcsXG4gICAgdGVybTogJ1ZvdGVyIEFwcHJvdmFsJyxcbiAgICBzaG9ydERlZjogJ0hvdyBtdWNoIHJlc2lkZW50cyB0cnVzdCB5b3VyIGVjb25vbWljIHBsYW4uIFlvdSBuZWVkIDYwJSsgYXQgWWVhcnMgMywgNiwgYW5kIDkgdG8gd2luIFZvdGVyIFJlZmVyZW5kdW1zIHdpdGhvdXQgY29tcHJvbWlzZXMuJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsLXdvcmxkIGxpbms6IEV2ZW4gZ3JlYXQgZWNvbm9taWMgaWRlYXMgbmVlZCBwdWJsaWMgdHJ1c3QgYW5kIGRlbW9jcmF0aWMgY29uc2VudCB0byBzdGF5IGZ1bmRlZC4nXG4gIH1cbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHV0b3JpYWxTdGVwIHtcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICBoaWdobGlnaHRTZWxlY3Rvcjogc3RyaW5nIHwgbnVsbDtcbn1cblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHRpdGxlOiAnV2VsY29tZSwgQ2hpZWYgQ2l0eSBFY29ub21pc3QhJyxcbiAgICBib2R5OiAnT3ZlciB0aGUgbmV4dCAxMCB5ZWFycywgeW91IHdpbGwgdGVzdCB3aGV0aGVyIGEgVW5pdmVyc2FsIEJhc2ljIEluY29tZSAoVUJJKSBjYW4gZWxpbWluYXRlIHBvdmVydHkgYW5kIHNwYXJrIGxvY2FsIGJ1c2luZXNzZXNcdTIwMTR3aXRob3V0IHRyaWdnZXJpbmcgcnVuYXdheSBpbmZsYXRpb24gb3IgYnVkZ2V0IGRlZmljaXRzLicsXG4gICAgaGlnaGxpZ2h0U2VsZWN0b3I6IG51bGxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnMS4gU2V0IHRoZSBVQkkgQ2FzaCBGbG9vcicsXG4gICAgYm9keTogJ1VzZSB0aGUgYmx1ZSBVQkkgc2xpZGVyIHRvIGNob29zZSBob3cgbXVjaCBtb250aGx5IGNhc2ggZWFjaCByZXNpZGVudCByZWNlaXZlcy4gSGlnaGVyIFVCSSBzbGFzaGVzIHBvdmVydHkgYW5kIGJvb3N0cyBsb2NhbCBzaG9wcywgYnV0IGNvc3RzIG1vcmUgY2l0eSBidWRnZXQuJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJ1tkYXRhLXRvdXI9XCJ1YmlcIl0nXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzIuIENob29zZSBZb3VyIFRheCBGdW5kaW5nIE1peCcsXG4gICAgYm9keTogJ0Z1bmQgeW91ciBVQkkgdXNpbmcgdGhyZWUgcmVhbC13b3JsZCB0b29sczogQ2FyYm9uIERpdmlkZW5kIChjbGVhbmVyIGFpciksIExhbmQtVmFsdWUgVGF4IChjdXJicyBob3VzaW5nIHJlbnRzKSwgYW5kIFZBVCAoc3RlYWR5IHNhbGVzIHJldmVudWUsIGJ1dCBoaWdoIHJhdGVzIHJhaXNlIGluZmxhdGlvbikuIFRhcCBhbnkgXCI/XCIgYnV0dG9uIGZvciBwbGFpbi1sYW5ndWFnZSBkZWZpbml0aW9ucyEnLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnW2RhdGEtdG91cj1cInRheGVzXCJdJ1xuICB9LFxuICB7XG4gICAgdGl0bGU6ICczLiBXYXRjaCB0aGUgQ2l0eSAmIEdhdWdlcyBSZWFjdCcsXG4gICAgYm9keTogJ1RyYWNrIFBvdmVydHksIEluZmxhdGlvbiwgUmVudHMsIFN0YXJ0dXBzLCBIZWFsdGgsIGFuZCBWb3RlciBBcHByb3ZhbCBoZXJlLiBSdW5uaW5nIGEgRmlzY2FsIFN1cnBsdXMgdW5sb2NrcyBuZXcgR3JlZW4gU3BhY2UgcGFya3MgcmlnaHQgb24geW91ciBjaXR5IGJvdWxldmFyZCEnLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnW2RhdGEtdG91cj1cImdhdWdlc1wiXSdcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnNC4gRW5hY3QgQnVkZ2V0cyAmIFdpbiBSZWZlcmVuZHVtcycsXG4gICAgYm9keTogJ0NsaWNrIFwiRW5hY3QgWWVhclwiIHRvIGFkdmFuY2Ugb25lIHllYXIuIEV2ZXJ5IDMgeWVhcnMgKFllYXJzIDMsIDYsIGFuZCA5KSwgcmVzaWRlbnRzIHZvdGUgaW4gYSBSZWZlcmVuZHVtXHUyMDE0a2VlcCBWb3RlciBBcHByb3ZhbCBhdCA2MCUrIG9yIG5lZ290aWF0ZSBhIGNvbXByb21pc2UhJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJ1tkYXRhLXRvdXI9XCJhZHZhbmNlXCJdJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRQb3B1cD4gPSB7XG4gIHN1cnBsdXNfcGFyazoge1xuICAgIGlkOiAnc3VycGx1c19wYXJrJyxcbiAgICBiYWRnZTogJ0Zpc2NhbCBTdXJwbHVzIEJvbnVzJyxcbiAgICBiYWRnZVN0eWxlOiAnc3VycGx1cycsXG4gICAgdGl0bGU6ICdOZXcgR3JlZW4gU3BhY2UgUGFyayBVbmxvY2tlZCEnLFxuICAgIGJvZHk6ICdCZWNhdXNlIHlvdXIgY2l0eSBlYXJuZWQgYSBoZWFsdGh5IGJ1ZGdldCBzdXJwbHVzICgrJDRNIG9yIG1vcmUpLCB0aGUgQ2l0eSBDb3VuY2lsIGZ1bmRlZCBhIGJyYW5kLW5ldyBuZWlnaGJvcmhvb2QgcGFyayBhbmQgY29tbXVuaXR5IGdhcmRlbiByaWdodCBvbiB0aGUgYm91bGV2YXJkIScsXG4gICAgdGlwOiAnUmVhbC1Xb3JsZCBFY29ub21pY3M6IEdyZWVuIHNwYWNlcyBwZXJtYW5lbnRseSBsaWZ0IFB1YmxpYyBIZWFsdGggYW5kIFZvdGVyIEFwcHJvdmFsXHUyMDE0bWFraW5nIHlvdXIgVUJJIHByb2dyYW0gZXZlbiBzdHJvbmdlci4nXG4gIH0sXG4gIGluZmxhdGlvbl93YXJuOiB7XG4gICAgaWQ6ICdpbmZsYXRpb25fd2FybicsXG4gICAgYmFkZ2U6ICdFY29ub21pYyBBbGVydCcsXG4gICAgYmFkZ2VTdHlsZTogJ3dhcm4nLFxuICAgIHRpdGxlOiAnSW5mbGF0aW9uIElzIEhlYXRpbmcgVXAhJyxcbiAgICBib2R5OiAnQ29uc3VtZXIgcHJpY2VzIGFyZSByaXNpbmcgYWJvdmUgNSUgcGVyIHllYXIuIFdoZW4gaGlnaCBWQVQgc2FsZXMgdGF4ZXMgb3IgcmFwaWQgVUJJIHNwZW5kaW5nIG91dHBhY2UgbG9jYWwgc2hvcCBzdXBwbHksIGV2ZXJ5ZGF5IGdyb2NlcmllcyBhbmQgZ29vZHMgZ2V0IG1vcmUgZXhwZW5zaXZlLicsXG4gICAgdGlwOiAnUG9saWN5IFRpcDogVHJ5IHRyaW1taW5nIHlvdXIgVkFUIHJhdGUsIHJlbHlpbmcgbW9yZSBvbiBMYW5kLVZhbHVlIFRheCwgb3IgbGV0dGluZyBzbWFsbC1idXNpbmVzcyBzdGFydHVwcyBncm93IGxvY2FsIHN1cHBseS4nXG4gIH0sXG4gIHJlbnRfd2Fybjoge1xuICAgIGlkOiAncmVudF93YXJuJyxcbiAgICBiYWRnZTogJ0hvdXNpbmcgQWxlcnQnLFxuICAgIGJhZGdlU3R5bGU6ICd3YXJuJyxcbiAgICB0aXRsZTogJ0hvdXNpbmcgUmVudHMgQXJlIENsaW1iaW5nIScsXG4gICAgYm9keTogJ0F2ZXJhZ2UgbW9udGhseSByZW50cyBoYXZlIGNyb3NzZWQgJDEsNjAwLiBXaXRob3V0IGxhbmQtdmFsdWUgaW5jZW50aXZlcywgbGFuZGxvcmRzIGNhbiByYWlzZSByZW50cyB0byBjYXB0dXJlIHJlc2lkZW50c1xcJyBuZXcgVUJJIHN0aXBlbmRzLicsXG4gICAgdGlwOiAnUG9saWN5IFRpcDogUmFpc2luZyB0aGUgTGFuZC1WYWx1ZSBUYXggKExWVCkgZGlzY291cmFnZXMgbGFuZCBzcGVjdWxhdGlvbiBhbmQgaGVscHMga2VlcCBhcGFydG1lbnRzIGFmZm9yZGFibGUuJ1xuICB9LFxuICBzdGFydHVwX2Jvb206IHtcbiAgICBpZDogJ3N0YXJ0dXBfYm9vbScsXG4gICAgYmFkZ2U6ICdQb2xpY3kgQnJpZWYnLFxuICAgIGJhZGdlU3R5bGU6ICdicmllZicsXG4gICAgdGl0bGU6ICdNYWluLVN0cmVldCBTdGFydHVwIEJvb20hJyxcbiAgICBib2R5OiAnT3ZlciA3MCBsb2NhbCBiYWtlcmllcywgY3JhZnQgc3R1ZGlvcywgYW5kIG5laWdoYm9yaG9vZCBzaG9wcyBhcmUgdGhyaXZpbmchIFdpdGggYSByZWxpYWJsZSBVQkkgY2FzaCBmbG9vciwgbW9yZSByZXNpZGVudHMgZmVlbCBzYWZlIGxhdW5jaGluZyBzbWFsbCBidXNpbmVzc2VzXHUyMDE0YW5kIG5laWdoYm9ycyBjYW4gYWZmb3JkIHRvIHNob3AgbG9jYWxseS4nLFxuICAgIHRpcDogJ1JlYWwtV29ybGQgRWNvbm9taWNzOiBHcm93aW5nIHN0YXJ0dXBzIGJyb2FkZW4geW91ciBjaXR5XFwncyB0YXggYmFzZSBhbmQgaGVscCBrZWVwIGluZmxhdGlvbiBjYWxtLidcbiAgfSxcbiAgZGVmaWNpdF93YXJuOiB7XG4gICAgaWQ6ICdkZWZpY2l0X3dhcm4nLFxuICAgIGJhZGdlOiAnTGVkZ2VyIEFsZXJ0JyxcbiAgICBiYWRnZVN0eWxlOiAnd2FybicsXG4gICAgdGl0bGU6ICdNdW5pY2lwYWwgVHJlYXN1cnkgaW4gRGVmaWNpdCcsXG4gICAgYm9keTogJ1lvdXIgY2l0eVxcJ3MgdHJlYXN1cnkgcmVzZXJ2ZSBoYXMgZGlwcGVkIGJlbG93ICQwTS4gQm9ycm93aW5nIG1vbmV5IGFkZHMgYW5udWFsIGludGVyZXN0IGNvc3RzIGFuZCBtYWtlcyB2b3RlcnMgbmVydm91cyBhYm91dCBmaXNjYWwgc3VzdGFpbmFiaWxpdHkuJyxcbiAgICB0aXA6ICdQb2xpY3kgVGlwOiBDaGVjayB0aGUgUHJvamVjdGVkIEJhbGFuY2UgaW4geW91ciBQb2xpY3kgQ29udHJvbCBEZXNrIGFuZCBhZGp1c3QgdGF4ZXMgb3IgVUJJIHNvIHJldmVudWUgY292ZXJzIHNwZW5kaW5nLidcbiAgfVxufTtcbiIsICJpbXBvcnQge1xuICBCdWRnZXRCcmVha2Rvd24sXG4gIENpdHlNZXRyaWNzLFxuICBDb25jZXB0UG9wdXAsXG4gIFBvbGljeUNvbmZpZyxcbiAgUG9saWN5UmVwb3J0LFxuICBSZWZlcmVuZHVtRXZlbnQsXG4gIFNpbXVsYXRpb25TdGF0ZVxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IENPTkNFUFRfUE9QVVBTIH0gZnJvbSAnLi9nbG9zc2FyeSc7XG5cbmV4cG9ydCBjb25zdCBJTklUSUFMX1BPTElDWTogUG9saWN5Q29uZmlnID0ge1xuICB1YmlNb250aGx5OiA1MDAsXG4gIGNhcmJvblJhdGU6IDMwLFxuICBsdnRSYXRlOiAzMCxcbiAgdmF0UmF0ZTogOFxufTtcblxuZXhwb3J0IGNvbnN0IElOSVRJQUxfTUVUUklDUzogQ2l0eU1ldHJpY3MgPSB7XG4gIHBvdmVydHlSYXRlOiAxOC4wLFxuICBpbmZsYXRpb246IDIuMixcbiAgaG91c2luZ1JlbnQ6IDEzNTAsXG4gIHN0YXJ0dXBzOiA0MixcbiAgcHVibGljSGVhbHRoOiA2NCxcbiAgYW5udWFsQmFsYW5jZTogMy41LFxuICB0cmVhc3VyeTogMTguMCxcbiAgdm90ZXJBcHByb3ZhbDogNjQsXG4gIGdyZWVuU3BhY2VzOiAxXG59O1xuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5mdW5jdGlvbiByb3VuZDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgucm91bmQodiAqIDEwKSAvIDEwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFN0YXRlKHdpdGhUdXRvcmlhbCA9IHRydWUpOiBTaW11bGF0aW9uU3RhdGUge1xuICBjb25zdCBwb2xpY3kgPSB7IC4uLklOSVRJQUxfUE9MSUNZIH07XG4gIGNvbnN0IG1ldHJpY3MgPSB7IC4uLklOSVRJQUxfTUVUUklDUyB9O1xuICBjb25zdCBpbml0aWFsSGVhZGxpbmUgPSAnWWVhciAxOiBDaXR5IENvdW5jaWwgbGF1bmNoZXMgdGhlIDEwLVllYXIgUHJvc3Blcml0eSBQaWxvdCBVQkkgZXhwZXJpbWVudC4nO1xuICByZXR1cm4ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICB5ZWFyOiAxLFxuICAgIG1heFllYXJzOiAxMCxcbiAgICBwb2xpY3ksXG4gICAgbWV0cmljcyxcbiAgICBwcmV2aW91c01ldHJpY3M6IHsgLi4ubWV0cmljcyB9LFxuICAgIGhpc3Rvcnk6IFtcbiAgICAgIHtcbiAgICAgICAgeWVhcjogMSxcbiAgICAgICAgcG9saWN5OiB7IC4uLnBvbGljeSB9LFxuICAgICAgICBtZXRyaWNzOiB7IC4uLm1ldHJpY3MgfSxcbiAgICAgICAgaGVhZGxpbmU6IGluaXRpYWxIZWFkbGluZVxuICAgICAgfVxuICAgIF0sXG4gICAgaGVhZGxpbmU6IGluaXRpYWxIZWFkbGluZSxcbiAgICBhY3RpdmVSZWZlcmVuZHVtOiBudWxsLFxuICAgIHBlbmRpbmdDb25jZXB0OiBudWxsLFxuICAgIHNlZW5Db25jZXB0czogW10sXG4gICAgdHV0b3JpYWxBY3RpdmU6IHdpdGhUdXRvcmlhbCxcbiAgICB0dXRvcmlhbFN0ZXA6IDAsXG4gICAgcmVmZXJlbmR1bXNQYXNzZWQ6IDAsXG4gICAgdWJpQ2FwOiBudWxsLFxuICAgIHJlcG9ydDogbnVsbFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2FsY3VsYXRlQnVkZ2V0KHBvbGljeTogUG9saWN5Q29uZmlnLCBtZXRyaWNzOiBDaXR5TWV0cmljcyk6IEJ1ZGdldEJyZWFrZG93biB7XG4gIGNvbnN0IGJhc2VSZXZlbnVlID0gcm91bmQxKDExLjUgKyBtZXRyaWNzLnN0YXJ0dXBzICogMC4xNik7XG4gIC8vIENhcmJvbiByZXZlbnVlIHRhcGVycyBzbGlnaHRseSBhYm92ZSA3NSUgYXMgaW5kdXN0cnkgZGVjYXJib25pemVzXG4gIGNvbnN0IGVmZmVjdGl2ZUNhcmJvbiA9IHBvbGljeS5jYXJib25SYXRlIDw9IDc1XG4gICAgPyBwb2xpY3kuY2FyYm9uUmF0ZVxuICAgIDogNzUgKyAocG9saWN5LmNhcmJvblJhdGUgLSA3NSkgKiAwLjY1O1xuICBjb25zdCBjYXJib25SZXZlbnVlID0gcm91bmQxKGVmZmVjdGl2ZUNhcmJvbiAqIDAuMjQpO1xuICBjb25zdCBsdnRSZXZlbnVlID0gcm91bmQxKHBvbGljeS5sdnRSYXRlICogMC4zMCk7XG4gIGNvbnN0IGNvbnN1bXB0aW9uTXVsdGlwbGllciA9IDEgKyAobWV0cmljcy5zdGFydHVwcyAtIDQwKSAqIDAuMDA0ICsgKHBvbGljeS51YmlNb250aGx5IC8gMTUwMCkgKiAwLjEyO1xuICBjb25zdCB2YXRSZXZlbnVlID0gcm91bmQxKHBvbGljeS52YXRSYXRlICogMi4xNSAqIE1hdGgubWF4KDAuODUsIGNvbnN1bXB0aW9uTXVsdGlwbGllcikpO1xuXG4gIGNvbnN0IHRvdGFsUmV2ZW51ZSA9IHJvdW5kMShiYXNlUmV2ZW51ZSArIGNhcmJvblJldmVudWUgKyBsdnRSZXZlbnVlICsgdmF0UmV2ZW51ZSk7XG4gIGNvbnN0IGJhc2VTZXJ2aWNlc0Nvc3QgPSAxNS41O1xuICBjb25zdCB1YmlDb3N0ID0gcm91bmQxKChwb2xpY3kudWJpTW9udGhseSAvIDEwMCkgKiA1LjgpO1xuICBjb25zdCBkZWJ0U2VydmljZSA9IG1ldHJpY3MudHJlYXN1cnkgPCAwID8gcm91bmQxKE1hdGguYWJzKG1ldHJpY3MudHJlYXN1cnkpICogMC4wOCkgOiAwO1xuICBjb25zdCB0b3RhbEV4cGVuc2VzID0gcm91bmQxKGJhc2VTZXJ2aWNlc0Nvc3QgKyB1YmlDb3N0ICsgZGVidFNlcnZpY2UpO1xuICBjb25zdCBwcm9qZWN0ZWRCYWxhbmNlID0gcm91bmQxKHRvdGFsUmV2ZW51ZSAtIHRvdGFsRXhwZW5zZXMpO1xuXG4gIHJldHVybiB7XG4gICAgYmFzZVJldmVudWUsXG4gICAgY2FyYm9uUmV2ZW51ZSxcbiAgICBsdnRSZXZlbnVlLFxuICAgIHZhdFJldmVudWUsXG4gICAgdG90YWxSZXZlbnVlLFxuICAgIGJhc2VTZXJ2aWNlc0Nvc3QsXG4gICAgdWJpQ29zdCxcbiAgICBkZWJ0U2VydmljZSxcbiAgICB0b3RhbEV4cGVuc2VzLFxuICAgIHByb2plY3RlZEJhbGFuY2VcbiAgfTtcbn1cblxuZnVuY3Rpb24gYnVpbGRSZWZlcmVuZHVtKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiBSZWZlcmVuZHVtRXZlbnQge1xuICBjb25zdCBhcHByb3ZhbCA9IE1hdGgucm91bmQoc3RhdGUubWV0cmljcy52b3RlckFwcHJvdmFsKTtcbiAgY29uc3QgcGFzc2VkTWFuZGF0ZSA9IGFwcHJvdmFsID49IDYwO1xuXG4gIGlmIChwYXNzZWRNYW5kYXRlKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHllYXI6IHN0YXRlLnllYXIsXG4gICAgICBwYXNzZWRNYW5kYXRlOiB0cnVlLFxuICAgICAgYXBwcm92YWxBdFZvdGU6IGFwcHJvdmFsLFxuICAgICAgdGl0bGU6IGBZZWFyICR7c3RhdGUueWVhcn0gVm90ZXIgUmVmZXJlbmR1bSBcdTIwMTQgTWFuZGF0ZSBBcHByb3ZlZCFgLFxuICAgICAgc3VtbWFyeTogYFdpdGggJHthcHByb3ZhbH0lIHB1YmxpYyBhcHByb3ZhbCwgdm90ZXJzIGVudGh1c2lhc3RpY2FsbHkgZW5kb3JzZWQgeW91ciBtdW5pY2lwYWwgVUJJIHBpbG90ISBDaG9vc2UgaG93IHRvIGludmVzdCB5b3VyIENpdmljIENvbmZpZGVuY2UgQm9udXM6YCxcbiAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZ3JlZW5fZ3JhbnQnLFxuICAgICAgICAgIHRpdGxlOiAnQ2l2aWMgR3JlZW4tU3BhY2UgQm9uZCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246ICdVc2UgcHVibGljIGVudGh1c2lhc20gdG8gYnVpbGQgYSBuZXcgbmVpZ2hib3Job29kIHBhcmsgYW5kIGJvb3N0IGNvbW11bml0eSBoZWFsdGggaW1tZWRpYXRlbHkuJyxcbiAgICAgICAgICBpbXBhY3RMYWJlbDogJysxIEdyZWVuIFNwYWNlIFx1MjAyMiArNSBIZWFsdGggXHUyMDIyICs0IEFwcHJvdmFsJyxcbiAgICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICAgIHMubWV0cmljcy5ncmVlblNwYWNlcyA9IE1hdGgubWluKDUsIHMubWV0cmljcy5ncmVlblNwYWNlcyArIDEpO1xuICAgICAgICAgICAgcy5tZXRyaWNzLnB1YmxpY0hlYWx0aCA9IGNsYW1wKHJvdW5kMShzLm1ldHJpY3MucHVibGljSGVhbHRoICsgNSksIDAsIDEwMCk7XG4gICAgICAgICAgICBzLm1ldHJpY3Mudm90ZXJBcHByb3ZhbCA9IGNsYW1wKHJvdW5kMShzLm1ldHJpY3Mudm90ZXJBcHByb3ZhbCArIDQpLCAwLCAxMDApO1xuICAgICAgICAgICAgcmV0dXJuIGBZZWFyICR7cy55ZWFyfSBSZWZlcmVuZHVtIHBhc3NlZCEgVm90ZXJzIGZ1bmRlZCBhIGJyYW5kLW5ldyBHcmVlbiBTcGFjZSBwYXJrLmA7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzdGFydHVwX2dyYW50JyxcbiAgICAgICAgICB0aXRsZTogJ01haW4tU3RyZWV0IEluY3ViYXRvciBHcmFudCcsXG4gICAgICAgICAgZGVzY3JpcHRpb246ICdPZmZlciBsb3ctY29zdCBzdG9yZWZyb250IGxlYXNlcyB0byBsb2NhbCBlbnRyZXByZW5ldXJzLCBleHBhbmRpbmcgc3VwcGx5IGFuZCBjYWxtaW5nIHByaWNlcy4nLFxuICAgICAgICAgIGltcGFjdExhYmVsOiAnKzEyIFN0YXJ0dXBzIFx1MjAyMiAtMC42JSBJbmZsYXRpb24gXHUyMDIyICskNE0gVHJlYXN1cnknLFxuICAgICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgICAgcy5tZXRyaWNzLnN0YXJ0dXBzID0gY2xhbXAoTWF0aC5yb3VuZChzLm1ldHJpY3Muc3RhcnR1cHMgKyAxMiksIDEwLCAyMDApO1xuICAgICAgICAgICAgcy5tZXRyaWNzLmluZmxhdGlvbiA9IGNsYW1wKHJvdW5kMShzLm1ldHJpY3MuaW5mbGF0aW9uIC0gMC42KSwgMC41LCAxNCk7XG4gICAgICAgICAgICBzLm1ldHJpY3MudHJlYXN1cnkgPSByb3VuZDEocy5tZXRyaWNzLnRyZWFzdXJ5ICsgNCk7XG4gICAgICAgICAgICByZXR1cm4gYFllYXIgJHtzLnllYXJ9IFJlZmVyZW5kdW0gcGFzc2VkISBNYWluLVN0cmVldCBJbmN1YmF0b3Igc3BhcmtlZCAxMiBuZXcgc3RhcnR1cHMuYDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIF1cbiAgICB9O1xuICB9XG5cbiAgLy8gTG93IGFwcHJvdmFsICg8IDYwJSkgZm9yY2VzIGEgdGF4IGluY3JlbWVudCBjb21wcm9taXNlIVxuICByZXR1cm4ge1xuICAgIHllYXI6IHN0YXRlLnllYXIsXG4gICAgcGFzc2VkTWFuZGF0ZTogZmFsc2UsXG4gICAgYXBwcm92YWxBdFZvdGU6IGFwcHJvdmFsLFxuICAgIHRpdGxlOiBgWWVhciAke3N0YXRlLnllYXJ9IFZvdGVyIFJlZmVyZW5kdW0gXHUyMDE0IENvbXByb21pc2UgUmVxdWlyZWRgLFxuICAgIHN1bW1hcnk6IGBWb3RlciBBcHByb3ZhbCBpcyAke2FwcHJvdmFsfSUgKGJlbG93IHRoZSA2MCUgbWFuZGF0ZSB0aHJlc2hvbGQpLiBSZXNpZGVudHMgYXJlIHdvcnJpZWQgYWJvdXQgY29zdHMgYW5kIHRheGVzLiBOZWdvdGlhdGUgYSBidWRnZXQgY29tcHJvbWlzZSB0byBrZWVwIHRoZSBwaWxvdCBvbiB0cmFjazpgLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2YXRfdHJpbV9jYXAnLFxuICAgICAgICB0aXRsZTogJ1RheCBSZWxpZWYgJiBVQkkgQ2FwIENvbXByb21pc2UnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0N1dCBWQVQgYnkgMyUgdG8gZWFzZSBncm9jZXJ5IHByaWNlcyBhbmQgYWNjZXB0IGEgdGVtcG9yYXJ5ICQxLDEwMC9tbyBVQkkgY2VpbGluZyB0byB3aW4gYmFjayBzd2luZyB2b3RlcnMuJyxcbiAgICAgICAgaW1wYWN0TGFiZWw6ICctMyUgVkFUIFx1MjAyMiBVQkkgQ2FwICQxLDEwMCBcdTIwMjIgKzkgQXBwcm92YWwgXHUyMDIyIC0wLjclIEluZmxhdGlvbicsXG4gICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgIHMucG9saWN5LnZhdFJhdGUgPSBNYXRoLm1heCgwLCBzLnBvbGljeS52YXRSYXRlIC0gMyk7XG4gICAgICAgICAgcy51YmlDYXAgPSAxMTAwO1xuICAgICAgICAgIGlmIChzLnBvbGljeS51YmlNb250aGx5ID4gMTEwMCkgcy5wb2xpY3kudWJpTW9udGhseSA9IDExMDA7XG4gICAgICAgICAgcy5tZXRyaWNzLnZvdGVyQXBwcm92YWwgPSBjbGFtcChyb3VuZDEocy5tZXRyaWNzLnZvdGVyQXBwcm92YWwgKyA5KSwgMCwgMTAwKTtcbiAgICAgICAgICBzLm1ldHJpY3MuaW5mbGF0aW9uID0gY2xhbXAocm91bmQxKHMubWV0cmljcy5pbmZsYXRpb24gLSAwLjcpLCAwLjUsIDE0KTtcbiAgICAgICAgICByZXR1cm4gYENvbXByb21pc2UgcGFzc2VkOiBWQVQgdHJpbW1lZCBieSAzJSBhbmQgVUJJIGNhcHBlZCBhdCAkMSwxMDAvbW8gdG8gcmVzdG9yZSB2b3RlciB0cnVzdC5gO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2x2dF9yZW50X3BhY3QnLFxuICAgICAgICB0aXRsZTogJ0ZhaXIgSG91c2luZyBMYW5kLVRheCBQYWN0JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdSYWlzZSBMYW5kLVZhbHVlIFRheCBieSArMTAlIGFuZCBwYXNzIGFuIGFudGktc3BlY3VsYXRpb24gcGxlZGdlLCBsb3dlcmluZyByZW50cyBhbmQgc3RlYWR5aW5nIHRoZSBidWRnZXQuJyxcbiAgICAgICAgaW1wYWN0TGFiZWw6ICcrMTAlIExWVCBcdTIwMjIgLSQ5MC9tbyBSZW50IFx1MjAyMiArNyBBcHByb3ZhbCcsXG4gICAgICAgIGFwcGx5OiAocykgPT4ge1xuICAgICAgICAgIHMucG9saWN5Lmx2dFJhdGUgPSBNYXRoLm1pbigxMDAsIHMucG9saWN5Lmx2dFJhdGUgKyAxMCk7XG4gICAgICAgICAgcy5tZXRyaWNzLmhvdXNpbmdSZW50ID0gY2xhbXAoTWF0aC5yb3VuZChzLm1ldHJpY3MuaG91c2luZ1JlbnQgLSA5MCksIDkwMCwgMjQwMCk7XG4gICAgICAgICAgcy5tZXRyaWNzLnZvdGVyQXBwcm92YWwgPSBjbGFtcChyb3VuZDEocy5tZXRyaWNzLnZvdGVyQXBwcm92YWwgKyA3KSwgMCwgMTAwKTtcbiAgICAgICAgICByZXR1cm4gYENvbXByb21pc2UgcGFzc2VkOiArMTAlIExWVCBGYWlyIEhvdXNpbmcgUGFjdCBicm91Z2h0IGFwYXJ0bWVudCByZW50cyBkb3duIWA7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncHVzaF90aHJvdWdoJyxcbiAgICAgICAgdGl0bGU6ICdQdXNoIEJ1ZGdldCBUaHJvdWdoIFVuY2hhbmdlZCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnUmVmdXNlIHRheCBjb25jZXNzaW9ucyBhbmQgZm9yY2UgYW4gZW1lcmdlbmN5IGNvdW5jaWwgdm90ZS4gUHJlc2VydmVzIGZ1bGwgcG9saWN5IGNvbnRyb2wsIGJ1dCB0cmlnZ2VycyBjaXZpYyBiYWNrbGFzaC4nLFxuICAgICAgICBpbXBhY3RMYWJlbDogJ05vIFBvbGljeSBDYXBzIFx1MjAyMiAtMTAgQXBwcm92YWwgXHUyMDIyIC0kNk0gRW1lcmdlbmN5IENvc3QnLFxuICAgICAgICBhcHBseTogKHMpID0+IHtcbiAgICAgICAgICBzLm1ldHJpY3Mudm90ZXJBcHByb3ZhbCA9IGNsYW1wKHJvdW5kMShzLm1ldHJpY3Mudm90ZXJBcHByb3ZhbCAtIDEwKSwgMCwgMTAwKTtcbiAgICAgICAgICBzLm1ldHJpY3MudHJlYXN1cnkgPSByb3VuZDEocy5tZXRyaWNzLnRyZWFzdXJ5IC0gNik7XG4gICAgICAgICAgcmV0dXJuIGBFbWVyZ2VuY3kgdm90ZSBmb3JjZWQgdGhyb3VnaFx1MjAxNGZ1bGwgcG9saWN5IGNvbnRyb2wga2VwdCwgYnV0IGFwcHJvdmFsIGRyb3BwZWQgc2hhcnBseS5gO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgXVxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUZpbmFsUmVwb3J0KHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiBQb2xpY3lSZXBvcnQge1xuICBjb25zdCBtID0gc3RhdGUubWV0cmljcztcbiAgY29uc3QgcG92ZXJ0eURyb3AgPSByb3VuZDEoSU5JVElBTF9NRVRSSUNTLnBvdmVydHlSYXRlIC0gbS5wb3ZlcnR5UmF0ZSk7XG4gIGNvbnN0IGF2Z0luZmxhdGlvbiA9IHJvdW5kMShcbiAgICBzdGF0ZS5oaXN0b3J5LnJlZHVjZSgoYWNjLCBoKSA9PiBhY2MgKyBoLm1ldHJpY3MuaW5mbGF0aW9uLCAwKSAvIE1hdGgubWF4KDEsIHN0YXRlLmhpc3RvcnkubGVuZ3RoKVxuICApO1xuICBjb25zdCBzdGFydHVwR3Jvd3RoID0gTWF0aC5yb3VuZChtLnN0YXJ0dXBzIC0gSU5JVElBTF9NRVRSSUNTLnN0YXJ0dXBzKTtcblxuICAvLyBTY29yZSBjb21wb25lbnRzICgwIC0gMTAwKVxuICBjb25zdCBwb3ZlcnR5U2NvcmUgPSBjbGFtcCgoMTggLSBtLnBvdmVydHlSYXRlKSAqIDIuMSwgMCwgMzApOyAvLyB1cCB0byAzMCBwdHNcbiAgY29uc3QgaW5mbGF0aW9uUGVuYWx0eSA9IE1hdGgubWF4KDAsIE1hdGguYWJzKGF2Z0luZmxhdGlvbiAtIDIuNSkgLSAwLjgpICogNC41O1xuICBjb25zdCBpbmZsYXRpb25TY29yZSA9IGNsYW1wKDIwIC0gaW5mbGF0aW9uUGVuYWx0eSwgMCwgMjApOyAvLyB1cCB0byAyMCBwdHNcbiAgY29uc3QgaGVhbHRoU2NvcmUgPSBjbGFtcCgobS5wdWJsaWNIZWFsdGggLSA0NSkgKiAwLjQsIDAsIDE4KTsgLy8gdXAgdG8gMTggcHRzXG4gIGNvbnN0IHN0YXJ0dXBTY29yZSA9IGNsYW1wKChtLnN0YXJ0dXBzIC0gMzUpICogMC4yMiwgMCwgMTQpOyAvLyB1cCB0byAxNCBwdHNcbiAgY29uc3QgZmlzY2FsU2NvcmUgPSBtLnRyZWFzdXJ5ID49IDBcbiAgICA/IGNsYW1wKDEwICsgTWF0aC5taW4oOCwgbS50cmVhc3VyeSAqIDAuMjUpLCAwLCAxOClcbiAgICA6IGNsYW1wKDEwICsgbS50cmVhc3VyeSAqIDAuMywgMCwgMTApOyAvLyB1cCB0byAxOCBwdHNcblxuICBjb25zdCB0b3RhbFNjb3JlID0gTWF0aC5yb3VuZChjbGFtcChwb3ZlcnR5U2NvcmUgKyBpbmZsYXRpb25TY29yZSArIGhlYWx0aFNjb3JlICsgc3RhcnR1cFNjb3JlICsgZmlzY2FsU2NvcmUsIDE1LCAxMDApKTtcblxuICBsZXQgZ3JhZGUgPSAnQyc7XG4gIGlmICh0b3RhbFNjb3JlID49IDkyKSBncmFkZSA9ICdBKyc7XG4gIGVsc2UgaWYgKHRvdGFsU2NvcmUgPj0gODUpIGdyYWRlID0gJ0EnO1xuICBlbHNlIGlmICh0b3RhbFNjb3JlID49IDc4KSBncmFkZSA9ICdCKyc7XG4gIGVsc2UgaWYgKHRvdGFsU2NvcmUgPj0gNzApIGdyYWRlID0gJ0InO1xuICBlbHNlIGlmICh0b3RhbFNjb3JlID49IDYwKSBncmFkZSA9ICdDKyc7XG4gIGVsc2UgaWYgKHRvdGFsU2NvcmUgPj0gNTApIGdyYWRlID0gJ0MnO1xuICBlbHNlIGdyYWRlID0gJ0QnO1xuXG4gIGxldCBhcmNoZXR5cGUgPSAnQmFsYW5jZWQgUHJvc3Blcml0eSBBcmNoaXRlY3QnO1xuICBsZXQgc3VtbWFyeSA9ICdZb3VyIGNpdHkgZm91bmQgYSB0aG91Z2h0ZnVsIGJhbGFuY2UgYmV0d2VlbiBsaWZ0aW5nIGZhbWlsaWVzIG91dCBvZiBwb3ZlcnR5IGFuZCBrZWVwaW5nIGV2ZXJ5ZGF5IHByaWNlcyBzdGVhZHkuJztcblxuICBpZiAobS5ncmVlblNwYWNlcyA+PSA0ICYmIG0ucHVibGljSGVhbHRoID49IDc4ICYmIG0ucG92ZXJ0eVJhdGUgPD0gNy41KSB7XG4gICAgYXJjaGV0eXBlID0gJ0dyZWVuIENpdmljIFBpb25lZXInO1xuICAgIHN1bW1hcnkgPSAnT3V0c3RhbmRpbmchIEJ5IHBhaXJpbmcgYSBzdHJvbmcgVUJJIGZsb29yIHdpdGggY2xlYW4gY2FyYm9uIGRpdmlkZW5kcyBhbmQgZmlzY2FsIHN1cnBsdXNlcywgeW91IGJ1aWx0IGEgdGhyaXZpbmcsIGx1c2ggY2l0eS4nO1xuICB9IGVsc2UgaWYgKG0ucG92ZXJ0eVJhdGUgPD0gNi4wICYmIGF2Z0luZmxhdGlvbiA8PSAzLjYgJiYgbS50cmVhc3VyeSA+PSAwKSB7XG4gICAgYXJjaGV0eXBlID0gJ0dvbGRlbi1TdGFuZGFyZCBFY29ub21pc3QnO1xuICAgIHN1bW1hcnkgPSAnVGV4dGJvb2sgbXVuaWNpcGFsIGxlYWRlcnNoaXAhIEV4dHJlbWUgcG92ZXJ0eSBwbHVuZ2VkIHdoaWxlIGluZmxhdGlvbiBzdGF5ZWQgY2FsbSBhbmQgdGhlIGNpdHkgdHJlYXN1cnkgcmVtYWluZWQgc29sdmVudC4nO1xuICB9IGVsc2UgaWYgKGF2Z0luZmxhdGlvbiA+IDUuMCkge1xuICAgIGFyY2hldHlwZSA9ICdIaWdoLVZlbG9jaXR5IFNwZW5kZXInO1xuICAgIHN1bW1hcnkgPSAnUmVzaWRlbnRzIGxvdmVkIHRoZSBnZW5lcm91cyBjYXNoIGZsb29yLCBidXQgcmFwaWQgcHJpY2UgaW5mbGF0aW9uIGF0ZSBpbnRvIGZhbWlseSBwdXJjaGFzaW5nIHBvd2VyLiBUcnkgcGFpcmluZyBVQkkgd2l0aCBMVlQgYW5kIGxvd2VyIFZBVCEnO1xuICB9IGVsc2UgaWYgKG0udHJlYXN1cnkgPCAtMTApIHtcbiAgICBhcmNoZXR5cGUgPSAnRGVmaWNpdC1Ecml2ZW4gUmVmb3JtZXInO1xuICAgIHN1bW1hcnkgPSAnWW91ciBwb2xpY2llcyBoZWxwZWQgcmVzaWRlbnRzIGluIHRoZSBzaG9ydCB0ZXJtLCBidXQgcGVyc2lzdGVudCBidWRnZXQgZGVmaWNpdHMgbGVmdCB0aGUgbmV4dCBjb3VuY2lsIHdpdGggaGVhdnkgbXVuaWNpcGFsIGRlYnQuJztcbiAgfSBlbHNlIGlmIChtLnN0YXJ0dXBzID49IDg1KSB7XG4gICAgYXJjaGV0eXBlID0gJ01haW4tU3RyZWV0IENhdGFseXN0JztcbiAgICBzdW1tYXJ5ID0gJ0xvY2FsIGVudHJlcHJlbmV1cnNoaXAgZXhwbG9kZWQgdW5kZXIgeW91ciB3YXRjaCwgcHJvdmluZyB0aGF0IGEgcmVsaWFibGUgY2FzaCBmbG9vciBjYW4gZW5lcmdpemUgbmVpZ2hib3Job29kIHNtYWxsIGJ1c2luZXNzZXMhJztcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc2NvcmU6IHRvdGFsU2NvcmUsXG4gICAgZ3JhZGUsXG4gICAgYXJjaGV0eXBlLFxuICAgIHN1bW1hcnksXG4gICAgcG92ZXJ0eURyb3AsXG4gICAgYXZnSW5mbGF0aW9uLFxuICAgIHN0YXJ0dXBHcm93dGgsXG4gICAgZmluYWxIZWFsdGg6IE1hdGgucm91bmQobS5wdWJsaWNIZWFsdGgpLFxuICAgIGZpbmFsVHJlYXN1cnk6IHJvdW5kMShtLnRyZWFzdXJ5KSxcbiAgICBncmVlblNwYWNlczogbS5ncmVlblNwYWNlcyxcbiAgICByZWZlcmVuZHVtc1Bhc3NlZDogc3RhdGUucmVmZXJlbmR1bXNQYXNzZWRcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBBZHZhbmNlUmVzdWx0IHtcbiAgdW5sb2NrZWRHcmVlblNwYWNlOiBib29sZWFuO1xuICB0cmlnZ2VyZWRSZWZlcmVuZHVtOiBib29sZWFuO1xuICB0cmlnZ2VyZWRDb25jZXB0OiBDb25jZXB0UG9wdXAgfCBudWxsO1xuICBjb21wbGV0ZWRFeHBlcmltZW50OiBib29sZWFuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYWR2YW5jZVNpbXVsYXRpb25ZZWFyKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiBBZHZhbmNlUmVzdWx0IHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLmFjdGl2ZVJlZmVyZW5kdW0pIHtcbiAgICByZXR1cm4ge1xuICAgICAgdW5sb2NrZWRHcmVlblNwYWNlOiBmYWxzZSxcbiAgICAgIHRyaWdnZXJlZFJlZmVyZW5kdW06IGZhbHNlLFxuICAgICAgdHJpZ2dlcmVkQ29uY2VwdDogbnVsbCxcbiAgICAgIGNvbXBsZXRlZEV4cGVyaW1lbnQ6IGZhbHNlXG4gICAgfTtcbiAgfVxuXG4gIHN0YXRlLnByZXZpb3VzTWV0cmljcyA9IHsgLi4uc3RhdGUubWV0cmljcyB9O1xuICBjb25zdCBwID0gc3RhdGUucG9saWN5O1xuICBjb25zdCBwcmV2ID0gc3RhdGUubWV0cmljcztcblxuICBjb25zdCBidWRnZXQgPSBjYWxjdWxhdGVCdWRnZXQocCwgcHJldik7XG4gIGNvbnN0IGFubnVhbEJhbGFuY2UgPSBidWRnZXQucHJvamVjdGVkQmFsYW5jZTtcbiAgY29uc3QgbmV4dFRyZWFzdXJ5ID0gcm91bmQxKHByZXYudHJlYXN1cnkgKyBhbm51YWxCYWxhbmNlKTtcblxuICAvLyAxLiBHcmVlbiBTcGFjZSB1bmxvY2sgZnJvbSBoZWFsdGh5IGZpc2NhbCBzdXJwbHVzICgrJDRNIG9yIG1vcmUpXG4gIGxldCBncmVlblNwYWNlcyA9IHByZXYuZ3JlZW5TcGFjZXM7XG4gIGxldCB1bmxvY2tlZEdyZWVuU3BhY2UgPSBmYWxzZTtcbiAgaWYgKGFubnVhbEJhbGFuY2UgPj0gNC4wICYmIGdyZWVuU3BhY2VzIDwgNSkge1xuICAgIGdyZWVuU3BhY2VzICs9IDE7XG4gICAgdW5sb2NrZWRHcmVlblNwYWNlID0gdHJ1ZTtcbiAgfVxuXG4gIC8vIDIuIEluZmxhdGlvbiAoJSlcbiAgLy8gVGFyZ2V0IGVxdWlsaWJyaXVtIHNoaWZ0cyB3aXRoIFVCSSBkZW1hbmQsIFZBVCBwYXNzLXRocm91Z2gsIGRlZmljaXQgcHJlc3N1cmUsIG9mZnNldCBieSBzdGFydHVwcyBzdXBwbHlcbiAgY29uc3QgdWJpSW5mbGF0aW9uUHVzaCA9IE1hdGgubWF4KDAsIChwLnViaU1vbnRobHkgLSA2MDApIC8gMzAwKSAqIDEuMTU7XG4gIGNvbnN0IHZhdEluZmxhdGlvblB1c2ggPSBNYXRoLm1heCgwLCBwLnZhdFJhdGUgLSA2KSAqIDAuMjI7XG4gIGNvbnN0IGRlZmljaXRQdXNoID0gYW5udWFsQmFsYW5jZSA8IC01ID8gTWF0aC5hYnMoYW5udWFsQmFsYW5jZSArIDUpICogMC4wOCA6IDA7XG4gIGNvbnN0IHN1cHBseVJlbGllZiA9IE1hdGgubWF4KDAsIChwcmV2LnN0YXJ0dXBzIC0gNDIpICogMC4wMjUpO1xuICBjb25zdCB0YXJnZXRJbmZsYXRpb24gPSBjbGFtcCgxLjkgKyB1YmlJbmZsYXRpb25QdXNoICsgdmF0SW5mbGF0aW9uUHVzaCArIGRlZmljaXRQdXNoIC0gc3VwcGx5UmVsaWVmLCAwLjgsIDEyLjUpO1xuICBjb25zdCBuZXh0SW5mbGF0aW9uID0gcm91bmQxKHByZXYuaW5mbGF0aW9uICsgKHRhcmdldEluZmxhdGlvbiAtIHByZXYuaW5mbGF0aW9uKSAqIDAuNTUpO1xuXG4gIC8vIDMuIEhvdXNpbmcgUmVudHMgKCQvbW8pXG4gIC8vIFVCSSBkZW1hbmQgKyBpbmZsYXRpb24gcHVzaCByZW50cyB1cDsgTFZUIHN0cm9uZ2x5IHN0YWJpbGl6ZXMgYW5kIHJlZHVjZXMgc3BlY3VsYXRpdmUgcmVudHNcbiAgY29uc3QgcmVudERlbWFuZFB1c2ggPSAocC51YmlNb250aGx5IC8gMTAwKSAqIDI0ICsgTWF0aC5tYXgoMCwgbmV4dEluZmxhdGlvbiAtIDIuMikgKiAzODtcbiAgY29uc3QgbHZ0U3RhYmlsaXplciA9IHAubHZ0UmF0ZSAqIDUuMjtcbiAgY29uc3QgdGFyZ2V0UmVudCA9IGNsYW1wKDEzNDAgKyByZW50RGVtYW5kUHVzaCAtIGx2dFN0YWJpbGl6ZXIsIDk4MCwgMjI1MCk7XG4gIGNvbnN0IG5leHRSZW50ID0gTWF0aC5yb3VuZChwcmV2LmhvdXNpbmdSZW50ICsgKHRhcmdldFJlbnQgLSBwcmV2LmhvdXNpbmdSZW50KSAqIDAuNDUpO1xuXG4gIC8vIDQuIFBvdmVydHkgUmF0ZSAoJSlcbiAgLy8gU3Ryb25nbHkgcmVkdWNlZCBieSBVQkksIGltcHJvdmVkIGJ5IHN0YXJ0dXBzLCBodXJ0IGJ5IGhpZ2ggaW5mbGF0aW9uLCBoaWdoIFZBVCwgYW5kIGhpZ2ggcmVudHNcbiAgY29uc3QgdWJpUmVsaWVmID0gKHAudWJpTW9udGhseSAvIDEwMCkgKiAxLjEyO1xuICBjb25zdCByZW50QnVyZGVuID0gTWF0aC5tYXgoMCwgKG5leHRSZW50IC0gMTQwMCkgLyAxNjApO1xuICBjb25zdCBpbmZsYXRpb25CdXJkZW4gPSBNYXRoLm1heCgwLCBuZXh0SW5mbGF0aW9uIC0gMy4yKSAqIDAuNjU7XG4gIGNvbnN0IHZhdFJlZ3Jlc3NpdmUgPSBNYXRoLm1heCgwLCBwLnZhdFJhdGUgLSAxMCkgKiAwLjE4O1xuICBjb25zdCBzdGFydHVwSm9icyA9IE1hdGgubWF4KDAsIChwcmV2LnN0YXJ0dXBzIC0gNDIpICogMC4wNSk7XG4gIGNvbnN0IHRhcmdldFBvdmVydHkgPSBjbGFtcCgxOC41IC0gdWJpUmVsaWVmIC0gc3RhcnR1cEpvYnMgKyByZW50QnVyZGVuICsgaW5mbGF0aW9uQnVyZGVuICsgdmF0UmVncmVzc2l2ZSwgMS41LCAzMC4wKTtcbiAgY29uc3QgbmV4dFBvdmVydHkgPSByb3VuZDEocHJldi5wb3ZlcnR5UmF0ZSArICh0YXJnZXRQb3ZlcnR5IC0gcHJldi5wb3ZlcnR5UmF0ZSkgKiAwLjUyKTtcblxuICAvLyA1LiBTbWFsbC1CdXNpbmVzcyBTdGFydHVwcyAoY291bnQpXG4gIC8vIFVCSSBib29zdHMgbG9jYWwgZGVtYW5kICYgZW50cmVwcmVuZXVyc2hpcDsgZXh0cmVtZSBjYXJib24gKD44MCUpIG9yIHJ1bmF3YXkgaW5mbGF0aW9uL3JlbnQgZGFtcGVucyBncm93dGhcbiAgY29uc3QgdWJpU3RhcnR1cEJvb3N0ID0gTWF0aC5taW4ocC51YmlNb250aGx5LCAxMTAwKSAqIDAuMDExO1xuICBjb25zdCBpbmZsYXRpb25EcmFnID0gTWF0aC5tYXgoMCwgbmV4dEluZmxhdGlvbiAtIDQuMCkgKiAxLjg7XG4gIGNvbnN0IGNhcmJvbkhlYXZ5RHJhZyA9IE1hdGgubWF4KDAsIHAuY2FyYm9uUmF0ZSAtIDc1KSAqIDAuMTQ7XG4gIGNvbnN0IHJlbnRDb21tZXJjaWFsRHJhZyA9IE1hdGgubWF4KDAsIChuZXh0UmVudCAtIDE1NTApIC8gMTQwKTtcbiAgY29uc3Qgc3RhcnR1cERlbHRhID0gTWF0aC5yb3VuZCh1YmlTdGFydHVwQm9vc3QgLSBpbmZsYXRpb25EcmFnIC0gY2FyYm9uSGVhdnlEcmFnIC0gcmVudENvbW1lcmNpYWxEcmFnIC0gMS4yKTtcbiAgY29uc3QgbmV4dFN0YXJ0dXBzID0gY2xhbXAocHJldi5zdGFydHVwcyArIHN0YXJ0dXBEZWx0YSwgMTgsIDE2NSk7XG5cbiAgLy8gNi4gUHVibGljIEhlYWx0aCAmIFdlbGxiZWluZyAoMCAtIDEwMClcbiAgY29uc3QgcG92ZXJ0eUhlYWx0aCA9ICgxOCAtIG5leHRQb3ZlcnR5KSAqIDEuNDU7XG4gIGNvbnN0IGNsZWFuQWlyQm9udXMgPSBwLmNhcmJvblJhdGUgKiAwLjEzO1xuICBjb25zdCBwYXJrQm9udXMgPSBncmVlblNwYWNlcyAqIDMuNDtcbiAgY29uc3QgcmVudFN0cmVzcyA9IE1hdGgubWF4KDAsIChuZXh0UmVudCAtIDE1MDApIC8gNjApO1xuICBjb25zdCBkZWZpY2l0Q3V0ID0gbmV4dFRyZWFzdXJ5IDwgLTEyID8gTWF0aC5hYnMobmV4dFRyZWFzdXJ5ICsgMTIpICogMC4zNSA6IDA7XG4gIGNvbnN0IHRhcmdldEhlYWx0aCA9IGNsYW1wKDU4ICsgcG92ZXJ0eUhlYWx0aCArIGNsZWFuQWlyQm9udXMgKyBwYXJrQm9udXMgLSByZW50U3RyZXNzIC0gZGVmaWNpdEN1dCwgMjUsIDk5KTtcbiAgY29uc3QgbmV4dEhlYWx0aCA9IHJvdW5kMShwcmV2LnB1YmxpY0hlYWx0aCArICh0YXJnZXRIZWFsdGggLSBwcmV2LnB1YmxpY0hlYWx0aCkgKiAwLjUpO1xuXG4gIC8vIDcuIFZvdGVyIEFwcHJvdmFsICgwIC0gMTAwJSlcbiAgY29uc3QgaGVhbHRoQXBwcm92YWwgPSAobmV4dEhlYWx0aCAtIDYwKSAqIDAuNTU7XG4gIGNvbnN0IHBvdmVydHlBcHByb3ZhbCA9ICgxOCAtIG5leHRQb3ZlcnR5KSAqIDAuNzU7XG4gIGNvbnN0IGluZmxhdGlvblBhaW4gPSBNYXRoLm1heCgwLCBuZXh0SW5mbGF0aW9uIC0gMy42KSAqIDQuMjtcbiAgY29uc3QgcmVudFBhaW4gPSBNYXRoLm1heCgwLCAobmV4dFJlbnQgLSAxNDgwKSAvIDU1KTtcbiAgY29uc3QgdmF0UGFpbiA9IE1hdGgubWF4KDAsIHAudmF0UmF0ZSAtIDEyKSAqIDAuOTtcbiAgY29uc3QgcGFya0pveSA9IGdyZWVuU3BhY2VzICogMS44O1xuICBjb25zdCBkZWJ0Q29uY2VybiA9IG5leHRUcmVhc3VyeSA8IDAgPyBNYXRoLm1pbigxMiwgTWF0aC5hYnMobmV4dFRyZWFzdXJ5KSAqIDAuNDUpIDogMDtcbiAgY29uc3QgdGFyZ2V0QXBwcm92YWwgPSBjbGFtcChcbiAgICA1NiArIGhlYWx0aEFwcHJvdmFsICsgcG92ZXJ0eUFwcHJvdmFsICsgcGFya0pveSAtIGluZmxhdGlvblBhaW4gLSByZW50UGFpbiAtIHZhdFBhaW4gLSBkZWJ0Q29uY2VybixcbiAgICAxOCxcbiAgICA5OFxuICApO1xuICBjb25zdCBuZXh0QXBwcm92YWwgPSByb3VuZDEocHJldi52b3RlckFwcHJvdmFsICsgKHRhcmdldEFwcHJvdmFsIC0gcHJldi52b3RlckFwcHJvdmFsKSAqIDAuNTUpO1xuXG4gIHN0YXRlLm1ldHJpY3MgPSB7XG4gICAgcG92ZXJ0eVJhdGU6IG5leHRQb3ZlcnR5LFxuICAgIGluZmxhdGlvbjogbmV4dEluZmxhdGlvbixcbiAgICBob3VzaW5nUmVudDogbmV4dFJlbnQsXG4gICAgc3RhcnR1cHM6IG5leHRTdGFydHVwcyxcbiAgICBwdWJsaWNIZWFsdGg6IG5leHRIZWFsdGgsXG4gICAgYW5udWFsQmFsYW5jZSxcbiAgICB0cmVhc3VyeTogbmV4dFRyZWFzdXJ5LFxuICAgIHZvdGVyQXBwcm92YWw6IG5leHRBcHByb3ZhbCxcbiAgICBncmVlblNwYWNlc1xuICB9O1xuXG4gIC8vIENyYWZ0IGEgbGl2ZWx5IG11bmljaXBhbCBoZWFkbGluZSBmb3IgdGhpcyB5ZWFyXG4gIGxldCBoZWFkbGluZSA9IGBZZWFyICR7c3RhdGUueWVhciArIDF9OiBTdGVhZHkgbXVuaWNpcGFsIHByb2dyZXNzIGFjcm9zcyBuZWlnaGJvcmhvb2RzLmA7XG4gIGlmICh1bmxvY2tlZEdyZWVuU3BhY2UpIHtcbiAgICBoZWFkbGluZSA9IGBZZWFyICR7c3RhdGUueWVhciArIDF9OiBGaXNjYWwgc3VycGx1cyAoKyQke2FubnVhbEJhbGFuY2UudG9GaXhlZCgxKX1NKSBmdW5kZWQgYSBicmFuZC1uZXcgR3JlZW4gU3BhY2UgcGFyayFgO1xuICB9IGVsc2UgaWYgKG5leHRJbmZsYXRpb24gPiA1LjApIHtcbiAgICBoZWFkbGluZSA9IGBZZWFyICR7c3RhdGUueWVhciArIDF9OiBTaG9wcGVycyByZXBvcnQgcmlzaW5nIHByaWNlcyAoJHtuZXh0SW5mbGF0aW9uLnRvRml4ZWQoMSl9JSBpbmZsYXRpb24pXHUyMDE0Y29uc2lkZXIgbG93ZXJpbmcgVkFULmA7XG4gIH0gZWxzZSBpZiAobmV4dFJlbnQgPiAxNjAwKSB7XG4gICAgaGVhZGxpbmUgPSBgWWVhciAke3N0YXRlLnllYXIgKyAxfTogQXBhcnRtZW50IHJlbnRzIGhpdCAkJHtuZXh0UmVudH0vbW9cdTIwMTRob3VzaW5nIGFkdm9jYXRlcyB1cmdlIGEgc3Ryb25nZXIgTGFuZC1WYWx1ZSBUYXguYDtcbiAgfSBlbHNlIGlmIChuZXh0UG92ZXJ0eSA8IHByZXYucG92ZXJ0eVJhdGUgLSAxLjIpIHtcbiAgICBoZWFkbGluZSA9IGBZZWFyICR7c3RhdGUueWVhciArIDF9OiBVQkkgZmxvb3IgbGlmdGVkIGh1bmRyZWRzIG9mIGZhbWlsaWVzIG91dCBvZiBwb3ZlcnR5ICgke25leHRQb3ZlcnR5LnRvRml4ZWQoMSl9JSkuYDtcbiAgfSBlbHNlIGlmIChuZXh0U3RhcnR1cHMgPiBwcmV2LnN0YXJ0dXBzICsgNSkge1xuICAgIGhlYWRsaW5lID0gYFllYXIgJHtzdGF0ZS55ZWFyICsgMX06IE5laWdoYm9yaG9vZCBtYWluIHN0cmVldCBib29tcyB3aXRoICR7bmV4dFN0YXJ0dXBzfSBhY3RpdmUgc21hbGwgYnVzaW5lc3NlcyFgO1xuICB9IGVsc2UgaWYgKG5leHRUcmVhc3VyeSA8IDApIHtcbiAgICBoZWFkbGluZSA9IGBZZWFyICR7c3RhdGUueWVhciArIDF9OiBDaXR5IHRyZWFzdXJ5IHNsaXBwZWQgaW50byBkZWZpY2l0ICgkJHtuZXh0VHJlYXN1cnkudG9GaXhlZCgxKX1NKVx1MjAxNHJldmlldyB0YXggYmFsYW5jZS5gO1xuICB9XG5cbiAgc3RhdGUueWVhciArPSAxO1xuICBzdGF0ZS5oZWFkbGluZSA9IGhlYWRsaW5lO1xuICBzdGF0ZS5oaXN0b3J5LnB1c2goe1xuICAgIHllYXI6IHN0YXRlLnllYXIsXG4gICAgcG9saWN5OiB7IC4uLnN0YXRlLnBvbGljeSB9LFxuICAgIG1ldHJpY3M6IHsgLi4uc3RhdGUubWV0cmljcyB9LFxuICAgIGhlYWRsaW5lXG4gIH0pO1xuXG4gIC8vIEVuZCBvZiAxMC15ZWFyIGV4cGVyaW1lbnQ/XG4gIGlmIChzdGF0ZS55ZWFyID49IHN0YXRlLm1heFllYXJzKSB7XG4gICAgc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBzdGF0ZS5yZXBvcnQgPSBjb21wdXRlRmluYWxSZXBvcnQoc3RhdGUpO1xuICAgIHJldHVybiB7XG4gICAgICB1bmxvY2tlZEdyZWVuU3BhY2UsXG4gICAgICB0cmlnZ2VyZWRSZWZlcmVuZHVtOiBmYWxzZSxcbiAgICAgIHRyaWdnZXJlZENvbmNlcHQ6IG51bGwsXG4gICAgICBjb21wbGV0ZWRFeHBlcmltZW50OiB0cnVlXG4gICAgfTtcbiAgfVxuXG4gIC8vIE1pZC10ZXJtIFZvdGVyIFJlZmVyZW5kdW0gYXQgWWVhcnMgMywgNiwgOVxuICBsZXQgdHJpZ2dlcmVkUmVmZXJlbmR1bSA9IGZhbHNlO1xuICBpZiAoc3RhdGUueWVhciA9PT0gMyB8fCBzdGF0ZS55ZWFyID09PSA2IHx8IHN0YXRlLnllYXIgPT09IDkpIHtcbiAgICBzdGF0ZS5hY3RpdmVSZWZlcmVuZHVtID0gYnVpbGRSZWZlcmVuZHVtKHN0YXRlKTtcbiAgICBpZiAoc3RhdGUuYWN0aXZlUmVmZXJlbmR1bS5wYXNzZWRNYW5kYXRlKSB7XG4gICAgICBzdGF0ZS5yZWZlcmVuZHVtc1Bhc3NlZCArPSAxO1xuICAgIH1cbiAgICB0cmlnZ2VyZWRSZWZlcmVuZHVtID0gdHJ1ZTtcbiAgfVxuXG4gIC8vIENvbnRleHR1YWwgZWR1Y2F0aW9uYWwgcG9wdXAgKG9ubHkgaWYgbm8gcmVmZXJlbmR1bSBpcyBibG9ja2luZyByaWdodCBub3cpXG4gIGxldCB0cmlnZ2VyZWRDb25jZXB0OiBDb25jZXB0UG9wdXAgfCBudWxsID0gbnVsbDtcbiAgaWYgKCF0cmlnZ2VyZWRSZWZlcmVuZHVtKSB7XG4gICAgY29uc3QgbWF5YmVUcmlnZ2VyID0gKGlkOiBzdHJpbmcpID0+IHtcbiAgICAgIGlmICghc3RhdGUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGlkKSAmJiAhdHJpZ2dlcmVkQ29uY2VwdCkge1xuICAgICAgICBzdGF0ZS5zZWVuQ29uY2VwdHMucHVzaChpZCk7XG4gICAgICAgIHRyaWdnZXJlZENvbmNlcHQgPSBDT05DRVBUX1BPUFVQU1tpZF07XG4gICAgICB9XG4gICAgfTtcbiAgICBpZiAodW5sb2NrZWRHcmVlblNwYWNlKSBtYXliZVRyaWdnZXIoJ3N1cnBsdXNfcGFyaycpO1xuICAgIGVsc2UgaWYgKG5leHRJbmZsYXRpb24gPiA1LjApIG1heWJlVHJpZ2dlcignaW5mbGF0aW9uX3dhcm4nKTtcbiAgICBlbHNlIGlmIChuZXh0UmVudCA+IDE2MDApIG1heWJlVHJpZ2dlcigncmVudF93YXJuJyk7XG4gICAgZWxzZSBpZiAobmV4dFRyZWFzdXJ5IDwgMCkgbWF5YmVUcmlnZ2VyKCdkZWZpY2l0X3dhcm4nKTtcbiAgICBlbHNlIGlmIChuZXh0U3RhcnR1cHMgPj0gNzApIG1heWJlVHJpZ2dlcignc3RhcnR1cF9ib29tJyk7XG4gIH1cblxuICBzdGF0ZS5wZW5kaW5nQ29uY2VwdCA9IHRyaWdnZXJlZENvbmNlcHQ7XG5cbiAgcmV0dXJuIHtcbiAgICB1bmxvY2tlZEdyZWVuU3BhY2UsXG4gICAgdHJpZ2dlcmVkUmVmZXJlbmR1bSxcbiAgICB0cmlnZ2VyZWRDb25jZXB0LFxuICAgIGNvbXBsZXRlZEV4cGVyaW1lbnQ6IGZhbHNlXG4gIH07XG59XG4iLCAiaW1wb3J0IHtcbiAgUG9saWN5Q29uZmlnLFxuICBSZWZlcmVuZHVtT3B0aW9uLFxuICBTaW11bGF0aW9uU3RhdGVcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgY2FsY3VsYXRlQnVkZ2V0IH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBHTE9TU0FSWV9URVJNUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9nbG9zc2FyeSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGFzaGJvYXJkQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICh3aXRoVHV0b3JpYWw6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uUG9saWN5Q2hhbmdlOiAocGF0Y2g6IFBhcnRpYWw8UG9saWN5Q29uZmlnPikgPT4gdm9pZDtcbiAgb25BZHZhbmNlWWVhcjogKCkgPT4gdm9pZDtcbiAgb25SZXNvbHZlUmVmZXJlbmR1bTogKG9wdGlvbjogUmVmZXJlbmR1bU9wdGlvbikgPT4gdm9pZDtcbiAgb25EaXNtaXNzQ29uY2VwdDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbE5leHQ6ICgpID0+IHZvaWQ7XG4gIG9uVHV0b3JpYWxQcmV2OiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsU2tpcDogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uVWlDbGljazogKCkgPT4gdm9pZDtcbiAgb25TbGlkZXJUaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRGFzaGJvYXJkVUkge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNiOiBEYXNoYm9hcmRDYWxsYmFja3M7XG4gIHByaXZhdGUgYWN0aXZlR2xvc3NhcnlLZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNob3dGdWxsR2xvc3NhcnkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtb2JpbGVUYWI6ICdwb2xpY3knIHwgJ2dhdWdlcycgPSAncG9saWN5JztcbiAgcHJpdmF0ZSBpc011dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgd2FudFR1dG9yaWFsID0gdHJ1ZTtcblxuICBjb25zdHJ1Y3Rvcihyb290OiBIVE1MRWxlbWVudCwgY2FsbGJhY2tzOiBEYXNoYm9hcmRDYWxsYmFja3MpIHtcbiAgICB0aGlzLnJvb3QgPSByb290O1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRTdGF0ZShtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNNdXRlZCA9IG11dGVkO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5yZW5kZXJUaXRsZVNjcmVlbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGJ1ZGdldCA9IGNhbGN1bGF0ZUJ1ZGdldChzdGF0ZS5wb2xpY3ksIHN0YXRlLm1ldHJpY3MpO1xuICAgIGNvbnN0IG0gPSBzdGF0ZS5tZXRyaWNzO1xuICAgIGNvbnN0IHByZXYgPSBzdGF0ZS5wcmV2aW91c01ldHJpY3M7XG5cbiAgICBjb25zdCB0cmVhc3VyeUNsYXNzID0gbS50cmVhc3VyeSA+PSAwID8gJ3Bvc2l0aXZlJyA6ICduZWdhdGl2ZSc7XG4gICAgY29uc3QgYmFsYW5jZVNpZ24gPSBidWRnZXQucHJvamVjdGVkQmFsYW5jZSA+PSAwID8gJysnIDogJyc7XG4gICAgY29uc3QgYmFsYW5jZUNsYXNzID0gYnVkZ2V0LnByb2plY3RlZEJhbGFuY2UgPj0gMCA/ICdzdXJwbHVzJyA6ICdkZWZpY2l0JztcbiAgICBjb25zdCBtYXhVYmkgPSBzdGF0ZS51YmlDYXAgPz8gMTUwMDtcblxuICAgIGNvbnN0IHR1dG9yaWFsU3RlcERhdGEgPSBzdGF0ZS50dXRvcmlhbEFjdGl2ZSA/IFRVVE9SSUFMX1NURVBTW3N0YXRlLnR1dG9yaWFsU3RlcF0gOiBudWxsO1xuICAgIGNvbnN0IGlzVG91ciA9IChrZXk6IHN0cmluZykgPT5cbiAgICAgIHR1dG9yaWFsU3RlcERhdGE/LmhpZ2hsaWdodFNlbGVjdG9yID09PSBgW2RhdGEtdG91cj1cIiR7a2V5fVwiXWAgPyAndHV0b3JpYWwtaGlnaGxpZ2h0JyA6ICcnO1xuXG4gICAgY29uc3QgaHRtbCA9IGBcbiAgICAgIDxkaXY+XG4gICAgICAgIDxoZWFkZXIgY2xhc3M9XCJ0b3AtYmFyXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRvcC1ncm91cFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJyYW5kLXBpbGxcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJicmFuZC10aXRsZVwiPlByb3NwZXJpdHkgUGlsb3Q8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwieWVhci1iYWRnZVwiPlllYXIgJHtzdGF0ZS55ZWFyfSAvICR7c3RhdGUubWF4WWVhcnN9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsICR7dHJlYXN1cnlDbGFzc31cIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsLWxhYmVsXCI+VHJlYXN1cnk8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbC12YWxcIj4kJHttLnRyZWFzdXJ5LnRvRml4ZWQoMSl9TTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbCBwb3NpdGl2ZVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBpbGwtbGFiZWxcIj5HcmVlbiBQYXJrczwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsLXZhbFwiPiR7bS5ncmVlblNwYWNlc30gLyA1PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRvcC1ncm91cFwiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImljb24tYnRuXCIgaWQ9XCJidG4tZ2xvc3NhcnlcIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIk9wZW4gUG9saWN5IEdsb3NzYXJ5XCI+PyBHbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImljb24tYnRuXCIgaWQ9XCJidG4tbXV0ZVwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIFNvdW5kXCI+JHt0aGlzLmlzTXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJ308L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9oZWFkZXI+XG4gICAgICAgICR7c3RhdGUudHV0b3JpYWxBY3RpdmUgPyAnJyA6IGA8ZGl2IGNsYXNzPVwiY2l0eS10aWNrZXItd3JhcFwiPjxkaXYgY2xhc3M9XCJjaXR5LXRpY2tlclwiPiR7dGhpcy5lc2NhcGVIdG1sKHN0YXRlLmhlYWRsaW5lKX08L2Rpdj48L2Rpdj5gfVxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxzZWN0aW9uPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9iaWxlLXRhYnNcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibW9iaWxlLXRhYi1idG4gJHt0aGlzLm1vYmlsZVRhYiA9PT0gJ3BvbGljeScgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtbW9iaWxlLXRhYj1cInBvbGljeVwiIHR5cGU9XCJidXR0b25cIj5Qb2xpY3kgTGV2ZXJzPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1vYmlsZS10YWItYnRuICR7dGhpcy5tb2JpbGVUYWIgPT09ICdnYXVnZXMnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLW1vYmlsZS10YWI9XCJnYXVnZXNcIiB0eXBlPVwiYnV0dG9uXCI+Q2l0eSBHYXVnZXM8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRhc2hib2FyZC1kb2NrXCI+XG4gICAgICAgICAgPCEtLSBMRUZUOiBQT0xJQ1kgQ09OVFJPTCBERVNLIC0tPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1jYXJkICR7dGhpcy5tb2JpbGVUYWIgIT09ICdwb2xpY3knID8gJ21vYmlsZS1oaWRkZW4nIDogJyd9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGFuZWwtdGl0bGVcIj5NdW5pY2lwYWwgUG9saWN5IERlc2s8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGFuZWwtc3ViXCI+UmV2ICQke2J1ZGdldC50b3RhbFJldmVudWUudG9GaXhlZCgxKX1NIFx1MjAyMiBDb3N0ICQke2J1ZGdldC50b3RhbEV4cGVuc2VzLnRvRml4ZWQoMSl9TTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVycy1ncmlkXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcm93IHViaS1yb3cgJHtpc1RvdXIoJ3ViaScpfVwiIGRhdGEtdG91cj1cInViaVwiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWwtbGluZVwiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItbmFtZVwiPlxuICAgICAgICAgICAgICAgICAgICBVQkkgQ2FzaCBGbG9vclxuICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaGVscC1kb3RcIiBkYXRhLXRlcm09XCJ1YmlcIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIldoYXQgaXMgVUJJP1wiPj88L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbHVlXCIgaWQ9XCJ2YWwtdWJpXCI+JCR7c3RhdGUucG9saWN5LnViaU1vbnRobHl9L21vPC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDxpbnB1dCBpZD1cInNsaWRlci11YmlcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiJHttYXhVYml9XCIgc3RlcD1cIjEwMFwiIHZhbHVlPVwiJHtzdGF0ZS5wb2xpY3kudWJpTW9udGhseX1cIiAvPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLWhpbnRcIj4ke3N0YXRlLnViaUNhcCA/IGBWb3RlciBjYXA6ICQke3N0YXRlLnViaUNhcH0vbW9gIDogJ1NsYXNoZXMgcG92ZXJ0eSAmIHNwYXJrcyBsb2NhbCBzaG9wcyd9PC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXJvdyAke2lzVG91cigndGF4ZXMnKX1cIiBkYXRhLXRvdXI9XCJ0YXhlc1wiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWwtbGluZVwiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItbmFtZVwiPlxuICAgICAgICAgICAgICAgICAgICBDYXJib24gRGl2aWRlbmRcbiAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImhlbHAtZG90XCIgZGF0YS10ZXJtPVwiY2FyYm9uXCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJXaGF0IGlzIENhcmJvbiBEaXZpZGVuZD9cIj4/PC9idXR0b24+XG4gICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci12YWx1ZVwiIGlkPVwidmFsLWNhcmJvblwiPiR7c3RhdGUucG9saWN5LmNhcmJvblJhdGV9JTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8aW5wdXQgaWQ9XCJzbGlkZXItY2FyYm9uXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIjEwMFwiIHN0ZXA9XCI1XCIgdmFsdWU9XCIke3N0YXRlLnBvbGljeS5jYXJib25SYXRlfVwiIC8+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItaGludFwiPiskJHtidWRnZXQuY2FyYm9uUmV2ZW51ZS50b0ZpeGVkKDEpfU0gXHUyMDIyIENsZWFuZXIgYWlyICYgaGVhbHRoPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXJvdyAke2lzVG91cigndGF4ZXMnKX1cIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWxhYmVsLWxpbmVcIj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLW5hbWVcIj5cbiAgICAgICAgICAgICAgICAgICAgTGFuZC1WYWx1ZSBUYXhcbiAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImhlbHAtZG90XCIgZGF0YS10ZXJtPVwibHZ0XCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJXaGF0IGlzIExhbmQtVmFsdWUgVGF4P1wiPj88L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbHVlXCIgaWQ9XCJ2YWwtbHZ0XCI+JHtzdGF0ZS5wb2xpY3kubHZ0UmF0ZX0lPC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDxpbnB1dCBpZD1cInNsaWRlci1sdnRcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiMTAwXCIgc3RlcD1cIjVcIiB2YWx1ZT1cIiR7c3RhdGUucG9saWN5Lmx2dFJhdGV9XCIgLz5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1oaW50XCI+KyQke2J1ZGdldC5sdnRSZXZlbnVlLnRvRml4ZWQoMSl9TSBcdTIwMjIgQ3VyYnMgaG91c2luZyByZW50czwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1yb3cgJHtpc1RvdXIoJ3RheGVzJyl9XCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbC1saW5lXCI+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1uYW1lXCI+XG4gICAgICAgICAgICAgICAgICAgIFZBVCAoU2FsZXMgVGF4KVxuICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaGVscC1kb3RcIiBkYXRhLXRlcm09XCJ2YXRcIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIldoYXQgaXMgVkFUP1wiPj88L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbHVlXCIgaWQ9XCJ2YWwtdmF0XCI+JHtzdGF0ZS5wb2xpY3kudmF0UmF0ZX0lPC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDxpbnB1dCBpZD1cInNsaWRlci12YXRcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiMjVcIiBzdGVwPVwiMVwiIHZhbHVlPVwiJHtzdGF0ZS5wb2xpY3kudmF0UmF0ZX1cIiAvPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLWhpbnRcIj4rJCR7YnVkZ2V0LnZhdFJldmVudWUudG9GaXhlZCgxKX1NIFx1MjAyMiBIaWdoIHJhdGVzIGxpZnQgaW5mbGF0aW9uPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9saWN5LWZvb3RlclwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibGVkZ2VyLXByZXZpZXdcIj5cbiAgICAgICAgICAgICAgICA8c3Bhbj5Qcm9qZWN0ZWQgQW5udWFsIEJhbGFuY2UgPGJ1dHRvbiBjbGFzcz1cImhlbHAtZG90XCIgZGF0YS10ZXJtPVwic3VycGx1c1wiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiV2hhdCBpcyBGaXNjYWwgU3VycGx1cz9cIj4/PC9idXR0b24+PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzdHJvbmcgY2xhc3M9XCIke2JhbGFuY2VDbGFzc31cIj4ke2JhbGFuY2VTaWdufSQke2J1ZGdldC5wcm9qZWN0ZWRCYWxhbmNlLnRvRml4ZWQoMSl9TSAvIHlyICR7YnVkZ2V0LnByb2plY3RlZEJhbGFuY2UgPj0gNCA/ICcoK1BhcmsgU3VycGx1cyEpJyA6ICcnfTwvc3Ryb25nPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1hZHZhbmNlICR7aXNUb3VyKCdhZHZhbmNlJyl9XCIgaWQ9XCJidG4tYWR2YW5jZVwiIGRhdGEtdG91cj1cImFkdmFuY2VcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICAgICAgJHtzdGF0ZS55ZWFyIDwgc3RhdGUubWF4WWVhcnMgLSAxID8gYEVuYWN0IFllYXIgJHtzdGF0ZS55ZWFyICsgMX0gXHUyMTkyYCA6ICdGaW5pc2ggWWVhciAxMCBcdTIxOTInfVxuICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPCEtLSBSSUdIVDogRUNPTk9NSUMgJiBXRUxMQkVJTkcgR0FVR0VTIC0tPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1jYXJkICR7aXNUb3VyKCdnYXVnZXMnKX0gJHt0aGlzLm1vYmlsZVRhYiAhPT0gJ2dhdWdlcycgPyAnbW9iaWxlLWhpZGRlbicgOiAnJ31cIiBkYXRhLXRvdXI9XCJnYXVnZXNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYW5lbC10aXRsZVwiPkVjb25vbWljICYgV2VsbGJlaW5nIEdhdWdlczwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYW5lbC1zdWJcIj4ke3RoaXMubmV4dFJlZmVyZW5kdW1MYWJlbChzdGF0ZS55ZWFyKX08L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdWdlcy1ncmlkXCI+XG4gICAgICAgICAgICAgICR7dGhpcy5yZW5kZXJHYXVnZUNhcmQoJ1BvdmVydHkgUmF0ZScsICdwb3ZlcnR5JywgYCR7bS5wb3ZlcnR5UmF0ZS50b0ZpeGVkKDEpfSVgLCBtLnBvdmVydHlSYXRlIC0gcHJldi5wb3ZlcnR5UmF0ZSwgdHJ1ZSwgTWF0aC5taW4oMTAwLCBtLnBvdmVydHlSYXRlICogMy41KSwgbS5wb3ZlcnR5UmF0ZSA8PSA4ID8gJ2dvb2QnIDogbS5wb3ZlcnR5UmF0ZSA8PSAxNCA/ICd3YXJuJyA6ICdiYWQnKX1cbiAgICAgICAgICAgICAgJHt0aGlzLnJlbmRlckdhdWdlQ2FyZCgnSW5mbGF0aW9uJywgJ2luZmxhdGlvbicsIGAke20uaW5mbGF0aW9uLnRvRml4ZWQoMSl9JWAsIG0uaW5mbGF0aW9uIC0gcHJldi5pbmZsYXRpb24sIHRydWUsIE1hdGgubWluKDEwMCwgbS5pbmZsYXRpb24gKiAxMCksIG0uaW5mbGF0aW9uIDw9IDMuNSA/ICdnb29kJyA6IG0uaW5mbGF0aW9uIDw9IDUuMCA/ICd3YXJuJyA6ICdiYWQnKX1cbiAgICAgICAgICAgICAgJHt0aGlzLnJlbmRlckdhdWdlQ2FyZCgnSG91c2luZyBSZW50cycsICdyZW50cycsIGAkJHtNYXRoLnJvdW5kKG0uaG91c2luZ1JlbnQpfWAsIG0uaG91c2luZ1JlbnQgLSBwcmV2LmhvdXNpbmdSZW50LCB0cnVlLCBNYXRoLm1pbigxMDAsICgobS5ob3VzaW5nUmVudCAtIDkwMCkgLyAxMzAwKSAqIDEwMCksIG0uaG91c2luZ1JlbnQgPD0gMTQyMCA/ICdnb29kJyA6IG0uaG91c2luZ1JlbnQgPD0gMTYwMCA/ICd3YXJuJyA6ICdiYWQnKX1cbiAgICAgICAgICAgICAgJHt0aGlzLnJlbmRlckdhdWdlQ2FyZCgnU3RhcnR1cHMnLCAnc3RhcnR1cHMnLCBgJHtNYXRoLnJvdW5kKG0uc3RhcnR1cHMpfWAsIG0uc3RhcnR1cHMgLSBwcmV2LnN0YXJ0dXBzLCBmYWxzZSwgTWF0aC5taW4oMTAwLCAobS5zdGFydHVwcyAvIDEzMCkgKiAxMDApLCAnaW5mbycpfVxuICAgICAgICAgICAgICAke3RoaXMucmVuZGVyR2F1Z2VDYXJkKCdQdWJsaWMgSGVhbHRoJywgJ2hlYWx0aCcsIGAke01hdGgucm91bmQobS5wdWJsaWNIZWFsdGgpfS8xMDBgLCBtLnB1YmxpY0hlYWx0aCAtIHByZXYucHVibGljSGVhbHRoLCBmYWxzZSwgbS5wdWJsaWNIZWFsdGgsIG0ucHVibGljSGVhbHRoID49IDcyID8gJ2dvb2QnIDogbS5wdWJsaWNIZWFsdGggPj0gNTUgPyAnd2FybicgOiAnYmFkJyl9XG4gICAgICAgICAgICAgICR7dGhpcy5yZW5kZXJHYXVnZUNhcmQoJ1ZvdGVyIEFwcHJvdmFsJywgJ2FwcHJvdmFsJywgYCR7TWF0aC5yb3VuZChtLnZvdGVyQXBwcm92YWwpfSVgLCBtLnZvdGVyQXBwcm92YWwgLSBwcmV2LnZvdGVyQXBwcm92YWwsIGZhbHNlLCBtLnZvdGVyQXBwcm92YWwsIG0udm90ZXJBcHByb3ZhbCA+PSA2MCA/ICdnb29kJyA6IG0udm90ZXJBcHByb3ZhbCA+PSA0OCA/ICd3YXJuJyA6ICdiYWQnKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvc2VjdGlvbj5cblxuICAgICAgJHt0dXRvcmlhbFN0ZXBEYXRhID8gdGhpcy5yZW5kZXJUdXRvcmlhbENhcmQoc3RhdGUudHV0b3JpYWxTdGVwKSA6ICcnfVxuICAgICAgJHtzdGF0ZS5hY3RpdmVSZWZlcmVuZHVtID8gdGhpcy5yZW5kZXJSZWZlcmVuZHVtTW9kYWwoc3RhdGUpIDogJyd9XG4gICAgICAkeyFzdGF0ZS5hY3RpdmVSZWZlcmVuZHVtICYmIHN0YXRlLnBlbmRpbmdDb25jZXB0ID8gdGhpcy5yZW5kZXJDb25jZXB0TW9kYWwoc3RhdGUpIDogJyd9XG4gICAgICAke3N0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiBzdGF0ZS5yZXBvcnQgPyB0aGlzLnJlbmRlclJlcG9ydE1vZGFsKHN0YXRlKSA6ICcnfVxuICAgICAgJHt0aGlzLnNob3dGdWxsR2xvc3NhcnkgPyB0aGlzLnJlbmRlckdsb3NzYXJ5TW9kYWwoKSA6ICcnfVxuICAgICAgJHt0aGlzLmFjdGl2ZUdsb3NzYXJ5S2V5ID8gdGhpcy5yZW5kZXJTaW5nbGVUZXJtTW9kYWwodGhpcy5hY3RpdmVHbG9zc2FyeUtleSkgOiAnJ31cbiAgICBgO1xuXG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5iaW5kRXZlbnRzKHN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVTY3JlZW4oKTogdm9pZCB7XG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1vdmVybGF5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1jYXJkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj4xMC1ZZWFyIE11bmljaXBhbCBFY29ub21pY3MgTGFiPC9zcGFuPlxuICAgICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLWhlYWRpbmdcIj5Qcm9zcGVyaXR5IFBpbG90PC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YnRpdGxlXCI+XG4gICAgICAgICAgICBTdGVwIGludG8gQ2l0eSBIYWxsIGFzIENoaWVmIFBvbGljeSBFY29ub21pc3QuIERlc2lnbiBhIFVuaXZlcnNhbCBCYXNpYyBJbmNvbWUgKFVCSSkgZnVuZGVkIGJ5IENhcmJvbiBEaXZpZGVuZHMsIExhbmQtVmFsdWUgVGF4ZXMsIGFuZCBWQVRcdTIwMTRhbmQgc2VlIGlmIHlvdXIgY2l0eSBjYW4gZW5kIHBvdmVydHkgd2l0aG91dCB0cmlnZ2VyaW5nIHJ1bmF3YXkgaW5mbGF0aW9uLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbGFyc1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBpbGxhci1jaGlwXCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+QmFsYW5jZSB0aGUgTGVkZ2VyPC9zdHJvbmc+XG4gICAgICAgICAgICAgIDxzcGFuPkZ1bmQgbW9udGhseSBjYXNoIGZsb29ycyB3aGlsZSBlYXJuaW5nIHN1cnBsdXNlcyBmb3IgR3JlZW4gU3BhY2UgcGFya3MuPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWNoaXBcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5XYXRjaCB0aGUgQ2l0eSBSZWFjdDwvc3Ryb25nPlxuICAgICAgICAgICAgICA8c3Bhbj5TZWUgbWFpbi1zdHJlZXQgc3RhcnR1cHMsIHBhcmtzLCBhbmQgc3Ryb2xsaW5nIG5laWdoYm9ycyByZXNwb25kIGxpdmUuPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWNoaXBcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5XaW4gUmVmZXJlbmR1bXM8L3N0cm9uZz5cbiAgICAgICAgICAgICAgPHNwYW4+S2VlcCBWb3RlciBBcHByb3ZhbCBhYm92ZSA2MCUgYXQgWWVhcnMgMywgNiAmYW1wOyA5XHUyMDE0b3IgbmVnb3RpYXRlIGNvbXByb21pc2VzLjwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1zdGFydC1nYW1lXCIgdHlwZT1cImJ1dHRvblwiPlN0YXJ0IDEwLVllYXIgUGlsb3Q8L2J1dHRvbj5cbiAgICAgICAgICAgIDxsYWJlbCBjbGFzcz1cInR1dG9yaWFsLW9wdFwiPlxuICAgICAgICAgICAgICA8aW5wdXQgdHlwZT1cImNoZWNrYm94XCIgaWQ9XCJjaGstdHV0b3JpYWxcIiAke3RoaXMud2FudFR1dG9yaWFsID8gJ2NoZWNrZWQnIDogJyd9IC8+XG4gICAgICAgICAgICAgIDxzcGFuPkluY2x1ZGUgaW50ZXJhY3RpdmUgd2Fsa3Rocm91Z2ggdHV0b3JpYWw8L3NwYW4+XG4gICAgICAgICAgICA8L2xhYmVsPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2J0bi1zdGFydC1nYW1lJyk7XG4gICAgY29uc3QgY2hrID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTElucHV0RWxlbWVudD4oJyNjaGstdHV0b3JpYWwnKTtcbiAgICBjaGs/LmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsICgpID0+IHtcbiAgICAgIHRoaXMud2FudFR1dG9yaWFsID0gY2hrLmNoZWNrZWQ7XG4gICAgfSk7XG4gICAgc3RhcnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YXJ0R2FtZSh0aGlzLndhbnRUdXRvcmlhbCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdhdWdlQ2FyZChcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIHRlcm1LZXk6IHN0cmluZyxcbiAgICB2YWx1ZVRleHQ6IHN0cmluZyxcbiAgICBkZWx0YTogbnVtYmVyLFxuICAgIGxvd2VySXNCZXR0ZXI6IGJvb2xlYW4sXG4gICAgZmlsbFBjdDogbnVtYmVyLFxuICAgIHRvbmU6ICdnb29kJyB8ICd3YXJuJyB8ICdiYWQnIHwgJ2luZm8nXG4gICk6IHN0cmluZyB7XG4gICAgY29uc3QgYWJzRGVsdGEgPSBNYXRoLmFicyhkZWx0YSk7XG4gICAgbGV0IGRlbHRhVGV4dCA9ICdcdTIwMTQnO1xuICAgIGxldCBkZWx0YUNsYXNzID0gJ2ZsYXQnO1xuICAgIGlmIChhYnNEZWx0YSA+PSAwLjEpIHtcbiAgICAgIGNvbnN0IHNpZ24gPSBkZWx0YSA+IDAgPyAnXHUyNUIyJyA6ICdcdTI1QkMnO1xuICAgICAgY29uc3QgZm9ybWF0dGVkID0gdGVybUtleSA9PT0gJ3JlbnRzJyB8fCB0ZXJtS2V5ID09PSAnc3RhcnR1cHMnXG4gICAgICAgID8gYCR7TWF0aC5yb3VuZChhYnNEZWx0YSl9YFxuICAgICAgICA6IGAke2Fic0RlbHRhLnRvRml4ZWQoMSl9YDtcbiAgICAgIGRlbHRhVGV4dCA9IGAke3NpZ259JHtmb3JtYXR0ZWR9YDtcbiAgICAgIGNvbnN0IGlzR29vZCA9IGxvd2VySXNCZXR0ZXIgPyBkZWx0YSA8IDAgOiBkZWx0YSA+IDA7XG4gICAgICBkZWx0YUNsYXNzID0gaXNHb29kID8gJ2dvb2QnIDogJ2JhZCc7XG4gICAgfVxuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnYXVnZS10b3BcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImdhdWdlLWxhYmVsXCI+XG4gICAgICAgICAgICAke2xhYmVsfVxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImhlbHAtZG90XCIgZGF0YS10ZXJtPVwiJHt0ZXJtS2V5fVwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiRXhwbGFpbiAke2xhYmVsfVwiPj88L2J1dHRvbj5cbiAgICAgICAgICA8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2F1Z2UtdmFsdWUtcm93XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJnYXVnZS12YWxcIj4ke3ZhbHVlVGV4dH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJnYXVnZS1kZWx0YSAke2RlbHRhQ2xhc3N9XCI+JHtkZWx0YVRleHR9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXRyYWNrXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWZpbGwgJHt0b25lfVwiIHN0eWxlPVwid2lkdGg6ICR7TWF0aC5tYXgoNCwgTWF0aC5taW4oMTAwLCBmaWxsUGN0KSkudG9GaXhlZCgwKX0lXCI+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgbmV4dFJlZmVyZW5kdW1MYWJlbCh5ZWFyOiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGlmICh5ZWFyIDwgMykgcmV0dXJuICdOZXh0IFJlZmVyZW5kdW06IFllYXIgMyc7XG4gICAgaWYgKHllYXIgPCA2KSByZXR1cm4gJ05leHQgUmVmZXJlbmR1bTogWWVhciA2JztcbiAgICBpZiAoeWVhciA8IDkpIHJldHVybiAnTmV4dCBSZWZlcmVuZHVtOiBZZWFyIDknO1xuICAgIHJldHVybiAnRmluYWwgU3RyZXRjaDogWWVhciAxMCBSZXBvcnQnO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbENhcmQoc3RlcElkeDogbnVtYmVyKTogc3RyaW5nIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcElkeF07XG4gICAgY29uc3QgaXNMYXN0ID0gc3RlcElkeCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMTtcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cInR1dG9yaWFsLWNhcmRcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1sYWJlbD1cIkludGVyYWN0aXZlIFR1dG9yaWFsXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwidHV0b3JpYWwtc3RlcC10YWdcIj5HdWlkZWQgV2Fsa3Rocm91Z2ggXHUyMDIyIFN0ZXAgJHtzdGVwSWR4ICsgMX0gb2YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9PC9zcGFuPlxuICAgICAgICA8aDM+JHt0aGlzLmVzY2FwZUh0bWwoc3RlcC50aXRsZSl9PC9oMz5cbiAgICAgICAgPHA+JHt0aGlzLmVzY2FwZUh0bWwoc3RlcC5ib2R5KX08L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi10dXQtc2tpcFwiIHR5cGU9XCJidXR0b25cIj5Ta2lwIFRvdXI8L2J1dHRvbj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtbmF2XCI+XG4gICAgICAgICAgICAke3N0ZXBJZHggPiAwID8gJzxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tdHV0LXByZXZcIiB0eXBlPVwiYnV0dG9uXCI+QmFjazwvYnV0dG9uPicgOiAnJ31cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tYWR2YW5jZVwiIGlkPVwiYnRuLXR1dC1uZXh0XCIgdHlwZT1cImJ1dHRvblwiPiR7aXNMYXN0ID8gJ1N0YXJ0IE1hbmFnaW5nIScgOiAnTmV4dCBcdTIxOTInfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJlZmVyZW5kdW1Nb2RhbChzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogc3RyaW5nIHtcbiAgICBjb25zdCByZWYgPSBzdGF0ZS5hY3RpdmVSZWZlcmVuZHVtITtcbiAgICBjb25zdCBzdGF0dXNDbGFzcyA9IHJlZi5wYXNzZWRNYW5kYXRlID8gJ21hbmRhdGUnIDogJ2NvbXByb21pc2UnO1xuICAgIGNvbnN0IHN0YXR1c1RleHQgPSByZWYucGFzc2VkTWFuZGF0ZVxuICAgICAgPyBgTWFuZGF0ZSBQYXNzZWQhICgke3JlZi5hcHByb3ZhbEF0Vm90ZX0lIEFwcHJvdmFsIFx1MjI2NSA2MCUpYFxuICAgICAgOiBgQ29tcHJvbWlzZSBOZWVkZWQgKCR7cmVmLmFwcHJvdmFsQXRWb3RlfSUgQXBwcm92YWwgPCA2MCUpYDtcblxuICAgIGNvbnN0IG9wdGlvbnNIdG1sID0gcmVmLm9wdGlvbnNcbiAgICAgIC5tYXAoXG4gICAgICAgIChvcHQpID0+IGBcbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYmFsbG90LW9wdGlvbi1idG5cIiBkYXRhLXJlZi1vcHRpb249XCIke29wdC5pZH1cIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICA8c3Ryb25nPiR7dGhpcy5lc2NhcGVIdG1sKG9wdC50aXRsZSl9PC9zdHJvbmc+XG4gICAgICAgICAgICA8c3Bhbj4ke3RoaXMuZXNjYXBlSHRtbChvcHQuZGVzY3JpcHRpb24pfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFsbG90LWltcGFjdFwiPiR7dGhpcy5lc2NhcGVIdG1sKG9wdC5pbXBhY3RMYWJlbCl9PC9zcGFuPlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICBgXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCIgcm9sZT1cImRpYWxvZ1wiIGFyaWEtbW9kYWw9XCJ0cnVlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC1iYWRnZSBiYWxsb3RcIj5PZmZpY2lhbCBNdW5pY2lwYWwgQmFsbG90IFx1MjAyMiBZZWFyICR7cmVmLnllYXJ9PC9zcGFuPlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHt0aGlzLmVzY2FwZUh0bWwocmVmLnRpdGxlKX08L2gyPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYWxsb3Qtc3RhdHVzICR7c3RhdHVzQ2xhc3N9XCI+XG4gICAgICAgICAgICA8c3Bhbj4ke3N0YXR1c1RleHR9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7dGhpcy5lc2NhcGVIdG1sKHJlZi5zdW1tYXJ5KX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhbGxvdC1vcHRpb25zXCI+JHtvcHRpb25zSHRtbH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb25jZXB0TW9kYWwoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHN0cmluZyB7XG4gICAgY29uc3QgYyA9IHN0YXRlLnBlbmRpbmdDb25jZXB0ITtcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCIgcm9sZT1cImRpYWxvZ1wiIGFyaWEtbW9kYWw9XCJ0cnVlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC1iYWRnZSAke2MuYmFkZ2VTdHlsZX1cIj4ke3RoaXMuZXNjYXBlSHRtbChjLmJhZGdlKX08L3NwYW4+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3RoaXMuZXNjYXBlSHRtbChjLnRpdGxlKX08L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7dGhpcy5lc2NhcGVIdG1sKGMuYm9keSl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10aXBcIj4ke3RoaXMuZXNjYXBlSHRtbChjLnRpcCl9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tY29uY2VwdC1va1wiIHR5cGU9XCJidXR0b25cIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUmVwb3J0TW9kYWwoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHN0cmluZyB7XG4gICAgY29uc3QgciA9IHN0YXRlLnJlcG9ydCE7XG4gICAgY29uc3QgaGlzdG9yeSA9IHN0YXRlLmhpc3Rvcnk7XG4gICAgY29uc3Qgc3ZnVyA9IDU0MDtcbiAgICBjb25zdCBzdmdIID0gMTEwO1xuICAgIGNvbnN0IG1ha2VQYXRoID0gKHZhbHM6IG51bWJlcltdLCBtaW5WOiBudW1iZXIsIG1heFY6IG51bWJlcikgPT4ge1xuICAgICAgcmV0dXJuIHZhbHNcbiAgICAgICAgLm1hcCgodiwgaSkgPT4ge1xuICAgICAgICAgIGNvbnN0IHggPSAoaSAvIE1hdGgubWF4KDEsIHZhbHMubGVuZ3RoIC0gMSkpICogKHN2Z1cgLSAyMCkgKyAxMDtcbiAgICAgICAgICBjb25zdCBub3JtID0gKHYgLSBtaW5WKSAvIE1hdGgubWF4KDEsIG1heFYgLSBtaW5WKTtcbiAgICAgICAgICBjb25zdCB5ID0gc3ZnSCAtIDEyIC0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgbm9ybSkpICogKHN2Z0ggLSAyNCk7XG4gICAgICAgICAgcmV0dXJuIGAke2kgPT09IDAgPyAnTScgOiAnTCd9JHt4LnRvRml4ZWQoMSl9LCR7eS50b0ZpeGVkKDEpfWA7XG4gICAgICAgIH0pXG4gICAgICAgIC5qb2luKCcgJyk7XG4gICAgfTtcblxuICAgIGNvbnN0IHBvdmVydHlQYXRoID0gbWFrZVBhdGgoaGlzdG9yeS5tYXAoKGgpID0+IGgubWV0cmljcy5wb3ZlcnR5UmF0ZSksIDAsIDI1KTtcbiAgICBjb25zdCBoZWFsdGhQYXRoID0gbWFrZVBhdGgoaGlzdG9yeS5tYXAoKGgpID0+IGgubWV0cmljcy5wdWJsaWNIZWFsdGgpLCAyNSwgMTAwKTtcbiAgICBjb25zdCBpbmZsYXRpb25QYXRoID0gbWFrZVBhdGgoaGlzdG9yeS5tYXAoKGgpID0+IGgubWV0cmljcy5pbmZsYXRpb24pLCAwLCAxMCk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCIgcm9sZT1cImRpYWxvZ1wiIGFyaWEtbW9kYWw9XCJ0cnVlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIHdpZGVcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC1iYWRnZSBzdXJwbHVzXCI+MTAtWWVhciBQb2xpY3kgSW1wYWN0IFJlcG9ydDwvc3Bhbj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3RoaXMuZXNjYXBlSHRtbChyLmFyY2hldHlwZSl9PC9oMj5cbiAgICAgICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjBcIj4ke3RoaXMuZXNjYXBlSHRtbChyLnN1bW1hcnkpfTwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdyYWRlLWNpcmNsZVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdyYWRlLWxldHRlclwiPiR7ci5ncmFkZX08L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ3JhZGUtc2NvcmVcIj4ke3Iuc2NvcmV9LzEwMDwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1ncmlkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJzLWxhYmVsXCI+UG92ZXJ0eSBSYXRlPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJycy12YWxcIj4ke3N0YXRlLm1ldHJpY3MucG92ZXJ0eVJhdGUudG9GaXhlZCgxKX0lPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJycy1ub3RlXCI+JHtyLnBvdmVydHlEcm9wID49IDAgPyBgXHUyNUJDICR7ci5wb3ZlcnR5RHJvcC50b0ZpeGVkKDEpfSUgcmVkdWNlZGAgOiBgXHUyNUIyICR7TWF0aC5hYnMoci5wb3ZlcnR5RHJvcCkudG9GaXhlZCgxKX0lIHJvc2VgfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJzLWxhYmVsXCI+QXZnIEFubnVhbCBJbmZsYXRpb248L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJzLXZhbFwiPiR7ci5hdmdJbmZsYXRpb24udG9GaXhlZCgxKX0lPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJycy1ub3RlXCI+JHtyLmF2Z0luZmxhdGlvbiA8PSAzLjggPyAnSGVhbHRoeSBwcmljZSBzdGFiaWxpdHknIDogJ0VsZXZhdGVkIHByaWNlIHByZXNzdXJlJ308L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJycy1sYWJlbFwiPlNtYWxsLUJ1c2luZXNzIFN0YXJ0dXBzPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJycy12YWxcIj4ke01hdGgucm91bmQoc3RhdGUubWV0cmljcy5zdGFydHVwcyl9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJycy1ub3RlXCI+JHtyLnN0YXJ0dXBHcm93dGggPj0gMCA/IGArJHtyLnN0YXJ0dXBHcm93dGh9IG5ldyBzaG9wc2AgOiBgJHtyLnN0YXJ0dXBHcm93dGh9IG5ldCBjaGFuZ2VgfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJzLWxhYmVsXCI+UHVibGljIEhlYWx0aCAmYW1wOyBQYXJrczwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicnMtdmFsXCI+JHtyLmZpbmFsSGVhbHRofS8xMDA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJzLW5vdGVcIj4ke3IuZ3JlZW5TcGFjZXN9IC8gNSBHcmVlbiBTcGFjZXMgYnVpbHQ8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJycy1sYWJlbFwiPkZpbmFsIENpdHkgVHJlYXN1cnk8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJzLXZhbFwiPiQke3IuZmluYWxUcmVhc3VyeS50b0ZpeGVkKDEpfU08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJzLW5vdGVcIj4ke3IuZmluYWxUcmVhc3VyeSA+PSAwID8gJ0Zpc2NhbGx5IHNvbHZlbnQnIDogJ0VuZGVkIGluIG11bmljaXBhbCBkZWJ0J308L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJycy1sYWJlbFwiPlZvdGVyIFJlZmVyZW5kdW1zPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJycy12YWxcIj4ke3IucmVmZXJlbmR1bXNQYXNzZWR9IC8gMzwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicnMtbm90ZVwiPkNsZWFuIG1hbmRhdGVzIHdvbjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BhcmtsaW5lLWJveFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNwYXJrbGluZS1sZWdlbmRcIj5cbiAgICAgICAgICAgICAgPHNwYW4+PGkgY2xhc3M9XCJsZWdlbmQtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiM1Yzk5NmZcIj48L2k+UHVibGljIEhlYWx0aDwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4+PGkgY2xhc3M9XCJsZWdlbmQtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiM1NThjYjhcIj48L2k+UG92ZXJ0eSBSYXRlPC9zcGFuPlxuICAgICAgICAgICAgICA8c3Bhbj48aSBjbGFzcz1cImxlZ2VuZC1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6I2Q5NmI1MlwiPjwvaT5JbmZsYXRpb248L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxzdmcgdmlld0JveD1cIjAgMCAke3N2Z1d9ICR7c3ZnSH1cIiB3aWR0aD1cIjEwMCVcIiBoZWlnaHQ9XCI5NlwiIGFyaWEtbGFiZWw9XCIxMC15ZWFyIGVjb25vbWljIHRyZW5kIGNoYXJ0XCI+XG4gICAgICAgICAgICAgIDxsaW5lIHgxPVwiMTBcIiB5MT1cIiR7c3ZnSCAtIDEyfVwiIHgyPVwiJHtzdmdXIC0gMTB9XCIgeTI9XCIke3N2Z0ggLSAxMn1cIiBzdHJva2U9XCIjZGZkNGMyXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgLz5cbiAgICAgICAgICAgICAgPHBhdGggZD1cIiR7aGVhbHRoUGF0aH1cIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM1Yzk5NmZcIiBzdHJva2Utd2lkdGg9XCIzXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIC8+XG4gICAgICAgICAgICAgIDxwYXRoIGQ9XCIke3BvdmVydHlQYXRofVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzU1OGNiOFwiIHN0cm9rZS13aWR0aD1cIjNcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgLz5cbiAgICAgICAgICAgICAgPHBhdGggZD1cIiR7aW5mbGF0aW9uUGF0aH1cIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNkOTZiNTJcIiBzdHJva2Utd2lkdGg9XCIyLjVcIiBzdHJva2UtZGFzaGFycmF5PVwiNSA0XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIC8+XG4gICAgICAgICAgICA8L3N2Zz5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiYnRuLXBsYXktYWdhaW5cIiB0eXBlPVwiYnV0dG9uXCI+UnVuIE5ldyAxMC1ZZWFyIEV4cGVyaW1lbnQ8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHbG9zc2FyeU1vZGFsKCk6IHN0cmluZyB7XG4gICAgY29uc3QgaXRlbXMgPSBPYmplY3QudmFsdWVzKEdMT1NTQVJZX1RFUk1TKVxuICAgICAgLm1hcChcbiAgICAgICAgKHQpID0+IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgICAgPHN0cm9uZz4ke3RoaXMuZXNjYXBlSHRtbCh0LnRlcm0pfTwvc3Ryb25nPlxuICAgICAgICAgICAgPHA+JHt0aGlzLmVzY2FwZUh0bWwodC5zaG9ydERlZil9PC9wPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJyZWFsLXdvcmxkXCI+JHt0aGlzLmVzY2FwZUh0bWwodC5yZWFsV29ybGQpfTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIHJvbGU9XCJkaWFsb2dcIiBhcmlhLW1vZGFsPVwidHJ1ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZCB3aWRlXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC1iYWRnZSBicmllZlwiPlBsYWluLUxhbmd1YWdlIEVjb25vbWljcyBHdWlkZTwvc3Bhbj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkNpdHkgUG9saWN5IEdsb3NzYXJ5PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5DbGVhciBkZWZpbml0aW9ucyBmb3Igc3R1ZGVudHMsIGZhbWlsaWVzLCBhbmQgYXNwaXJpbmcgbXVuaWNpcGFsIGVjb25vbWlzdHMuPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1saXN0XCI+JHtpdGVtc308L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1jbG9zZS1nbG9zc2FyeVwiIHR5cGU9XCJidXR0b25cIj5CYWNrIHRvIENpdHkgSGFsbDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNpbmdsZVRlcm1Nb2RhbCh0ZXJtS2V5OiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIGNvbnN0IHQgPSBHTE9TU0FSWV9URVJNU1t0ZXJtS2V5XTtcbiAgICBpZiAoIXQpIHJldHVybiAnJztcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCIgcm9sZT1cImRpYWxvZ1wiIGFyaWEtbW9kYWw9XCJ0cnVlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC1iYWRnZSBicmllZlwiPlBsYWluLUxhbmd1YWdlIERlZmluaXRpb248L3NwYW4+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3RoaXMuZXNjYXBlSHRtbCh0LnRlcm0pfTwvaDI+XG4gICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHt0aGlzLmVzY2FwZUh0bWwodC5zaG9ydERlZil9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10aXBcIj4ke3RoaXMuZXNjYXBlSHRtbCh0LnJlYWxXb3JsZCl9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tY2xvc2UtdGVybVwiIHR5cGU9XCJidXR0b25cIj5DbG9zZTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIC8vIFNsaWRlcnNcbiAgICBjb25zdCBiaW5kU2xpZGVyID0gKGlkOiBzdHJpbmcsIGZpZWxkOiBrZXlvZiBQb2xpY3lDb25maWcpID0+IHtcbiAgICAgIGNvbnN0IGVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTElucHV0RWxlbWVudD4oYCMke2lkfWApO1xuICAgICAgZWw/LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICBjb25zdCB2YWwgPSBOdW1iZXIoZWwudmFsdWUpO1xuICAgICAgICB0aGlzLmNiLm9uU2xpZGVyVGljaygpO1xuICAgICAgICB0aGlzLmNiLm9uUG9saWN5Q2hhbmdlKHsgW2ZpZWxkXTogdmFsIH0pO1xuICAgICAgfSk7XG4gICAgfTtcbiAgICBiaW5kU2xpZGVyKCdzbGlkZXItdWJpJywgJ3ViaU1vbnRobHknKTtcbiAgICBiaW5kU2xpZGVyKCdzbGlkZXItY2FyYm9uJywgJ2NhcmJvblJhdGUnKTtcbiAgICBiaW5kU2xpZGVyKCdzbGlkZXItbHZ0JywgJ2x2dFJhdGUnKTtcbiAgICBiaW5kU2xpZGVyKCdzbGlkZXItdmF0JywgJ3ZhdFJhdGUnKTtcblxuICAgIC8vIEFkdmFuY2UgeWVhclxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWFkdmFuY2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQWR2YW5jZVllYXIoKTtcbiAgICB9KTtcblxuICAgIC8vIFRvcCBiYXIgYnV0dG9uc1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2hvd0Z1bGxHbG9zc2FyeSA9IHRydWU7XG4gICAgICB0aGlzLmFjdGl2ZUdsb3NzYXJ5S2V5ID0gbnVsbDtcbiAgICAgIHRoaXMucmVuZGVyKHN0YXRlKTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzTXV0ZWQgPSB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5yZW5kZXIoc3RhdGUpO1xuICAgIH0pO1xuXG4gICAgLy8gSW5saW5lIFwiP1wiIGhlbHAgZG90c1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmhlbHAtZG90W2RhdGEtdGVybV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuYWN0aXZlR2xvc3NhcnlLZXkgPSBidG4uZGF0YXNldC50ZXJtIHx8IG51bGw7XG4gICAgICAgIHRoaXMuc2hvd0Z1bGxHbG9zc2FyeSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlbmRlcihzdGF0ZSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIE1vYmlsZSB0YWIgYnV0dG9uc1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtbW9iaWxlLXRhYl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5tb2JpbGVUYWIgPSBidG4uZGF0YXNldC5tb2JpbGVUYWIgPT09ICdnYXVnZXMnID8gJ2dhdWdlcycgOiAncG9saWN5JztcbiAgICAgICAgdGhpcy5yZW5kZXIoc3RhdGUpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCBuYXZpZ2F0aW9uXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tdHV0LW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblR1dG9yaWFsTmV4dCgpO1xuICAgIH0pO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXR1dC1wcmV2Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25UdXRvcmlhbFByZXYoKTtcbiAgICB9KTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi10dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uVHV0b3JpYWxTa2lwKCk7XG4gICAgfSk7XG5cbiAgICAvLyBSZWZlcmVuZHVtIG9wdGlvbnNcbiAgICBpZiAoc3RhdGUuYWN0aXZlUmVmZXJlbmR1bSkge1xuICAgICAgY29uc3QgcmVmID0gc3RhdGUuYWN0aXZlUmVmZXJlbmR1bTtcbiAgICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtcmVmLW9wdGlvbl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IG9wdCA9IHJlZi5vcHRpb25zLmZpbmQoKG8pID0+IG8uaWQgPT09IGJ0bi5kYXRhc2V0LnJlZk9wdGlvbik7XG4gICAgICAgICAgaWYgKG9wdCkgdGhpcy5jYi5vblJlc29sdmVSZWZlcmVuZHVtKG9wdCk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ29uY2VwdCBwb3B1cCBkaXNtaXNzXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tY29uY2VwdC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uRGlzbWlzc0NvbmNlcHQoKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb3NzYXJ5IC8gdGVybSBjbG9zZVxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWNsb3NlLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2hvd0Z1bGxHbG9zc2FyeSA9IGZhbHNlO1xuICAgICAgdGhpcy5yZW5kZXIoc3RhdGUpO1xuICAgIH0pO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWNsb3NlLXRlcm0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5hY3RpdmVHbG9zc2FyeUtleSA9IG51bGw7XG4gICAgICB0aGlzLnJlbmRlcihzdGF0ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBQbGF5IGFnYWluXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tcGxheS1hZ2FpbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uUmVzdGFydCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RyXG4gICAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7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O0FBQUEsSUFDaEI7QUFFQSxVQUFNLGdCQUFnQixNQUFNO0FBQzFCLGNBQVEsbUJBQW1CLEtBQUs7QUFDaEMsWUFBTSxTQUFTO0FBQ2YsZ0JBQVUsS0FBSztBQUFBLElBQ2pCO0FBRUEsVUFBTSxLQUFLLElBQUksWUFBWSxRQUFRO0FBQUEsTUFDakMsYUFBYTtBQUFBLE1BQ2IsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZTtBQUFBLE1BQ2YscUJBQXFCO0FBQUEsTUFDckIsa0JBQWtCLE1BQU07QUFDdEIsY0FBTSxpQkFBaUI7QUFDdkIsa0JBQVUsS0FBSztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxnQkFBZ0IsTUFBTTtBQUNwQixZQUFJLE1BQU0sZUFBZSxlQUFlLFNBQVMsR0FBRztBQUNsRCxnQkFBTSxnQkFBZ0I7QUFBQSxRQUN4QixPQUFPO0FBQ0wsZ0JBQU0saUJBQWlCO0FBQUEsUUFDekI7QUFDQSxrQkFBVSxLQUFLO0FBQUEsTUFDakI7QUFBQSxNQUNBLGdCQUFnQixNQUFNO0FBQ3BCLGNBQU0sZUFBZSxLQUFLLElBQUksR0FBRyxNQUFNLGVBQWUsQ0FBQztBQUN2RCxrQkFBVSxLQUFLO0FBQUEsTUFDakI7QUFBQSxNQUNBLGdCQUFnQixNQUFNO0FBQ3BCLGNBQU0saUJBQWlCO0FBQ3ZCLGtCQUFVLEtBQUs7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsV0FBVztBQUFBLE1BQ1gsY0FBYyxNQUFNO0FBQ2xCLGFBQUssbUJBQW1CO0FBQ3hCLGNBQU0sUUFBUSxNQUFNLFdBQVc7QUFDL0IsWUFBSSxDQUFDLE1BQU8sT0FBTSxRQUFRLE9BQU87QUFDakMsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFdBQVcsTUFBTTtBQUNmLGFBQUssbUJBQW1CO0FBQ3hCLGNBQU0sUUFBUSxPQUFPO0FBQUEsTUFDdkI7QUFBQSxNQUNBLGNBQWMsTUFBTTtBQUNsQixhQUFLLG1CQUFtQjtBQUN4QixjQUFNLFFBQVEsUUFBUSxFQUFFLFVBQVUsR0FBRyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGLENBQUM7QUFHRCxXQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxVQUFJLEVBQUUsUUFBUSxXQUFXLE1BQU0sV0FBVyxTQUFTO0FBQ2pELHdCQUFnQixJQUFJO0FBQUEsTUFDdEI7QUFBQSxJQUNGLENBQUM7QUFHRCxjQUFVLEtBQUs7QUFBQSxFQUNqQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
