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

  // ../tmp/pf-build-phaser-shim-UjfTSK/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-UjfTSK/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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

  // src/data/content.ts
  var MAX_CYCLES = 8;
  var PREP_DURATION = 16;
  var WARNING_DURATION = 10;
  var IMPACT_DURATION = 12;
  var SHIELD_COST_ENERGY = 15;
  var POWER_ROUTE_COST_ENERGY = 12;
  var REBOOT_COST_ENERGY = 25;
  var VAULT_CONFIGS = [
    {
      id: "arctic",
      name: "Arctic Permafrost Vault",
      shortName: "Arctic Vault",
      region: "Polar Permafrost Zone",
      spriteKey: "vault_arctic",
      nx: 0.525,
      ny: 0.225,
      accentColor: 6088447,
      climateNote: "Naturally sub-zero permafrost keeps seeds frozen even if main power drops briefly.",
      baseIncome: { energy: 7, water: 5, archive: 8 }
    },
    {
      id: "coastal",
      name: "Temperate Coastal Archive",
      shortName: "Coastal Archive",
      region: "North Atlantic Coast",
      spriteKey: "vault_coastal",
      nx: 0.215,
      ny: 0.4,
      accentColor: 6478312,
      climateNote: "Wave-power turbines and deep offline server racks store open-source engineering manuals.",
      baseIncome: { energy: 8, water: 6, archive: 9 }
    },
    {
      id: "tropical",
      name: "Tropical Agro-Cache",
      shortName: "Tropical Cache",
      region: "Equatorial Rainforest Belt",
      spriteKey: "vault_tropical",
      nx: 0.305,
      ny: 0.72,
      accentColor: 5170076,
      climateNote: "Rich biodiversity greenhouse and rainwater collectors preserve heat-adapted food crops.",
      baseIncome: { energy: 6, water: 9, archive: 6 }
    },
    {
      id: "desert",
      name: "Desert Solar-Seed Hub",
      shortName: "Desert Solar Hub",
      region: "Subtropical Solar Belt",
      spriteKey: "vault_desert",
      nx: 0.535,
      ny: 0.57,
      accentColor: 16760399,
      climateNote: "High-efficiency solar arrays generate surplus energy and store drought-hardy grain seeds.",
      baseIncome: { energy: 10, water: 4, archive: 6 }
    },
    {
      id: "alpine",
      name: "Alpine Microgrid",
      shortName: "Alpine Microgrid",
      region: "High-Altitude Mountain Plateau",
      spriteKey: "vault_alpine",
      nx: 0.745,
      ny: 0.42,
      accentColor: 12094719,
      climateNote: "Wind turbines and glacial hydro-power provide steady decentralized backup electricity.",
      baseIncome: { energy: 9, water: 8, archive: 7 }
    }
  ];
  var NETWORK_LINKS = [
    { from: "arctic", to: "coastal" },
    { from: "arctic", to: "alpine" },
    { from: "arctic", to: "desert" },
    { from: "coastal", to: "tropical" },
    { from: "coastal", to: "desert" },
    { from: "tropical", to: "desert" },
    { from: "desert", to: "alpine" }
  ];
  var UPGRADE_SPECS = [
    {
      key: "seeds",
      name: "Crop Genetic Diversity",
      workflowTag: "Seed Redundancy",
      description: "Stores diverse seed varieties across climates so blight or volcanic cold cannot wipe out crops.",
      costs: [
        { energy: 10, water: 12, archive: 8 },
        { energy: 16, water: 20, archive: 14 }
      ]
    },
    {
      key: "knowledge",
      name: "Offline Knowledge Cache",
      workflowTag: "Air-Gapped Backup",
      description: "Disconnected from the internet so solar storms or outages cannot erase medical and farming guides.",
      costs: [
        { energy: 10, water: 6, archive: 14 },
        { energy: 16, water: 10, archive: 22 }
      ]
    },
    {
      key: "microgrid",
      name: "Microgrid & Battery",
      workflowTag: "Local Microgrid",
      description: "Independent solar, wind, and battery storage slows battery drain and boosts cycle energy output.",
      costs: [
        { energy: 14, water: 8, archive: 6 },
        { energy: 22, water: 14, archive: 10 }
      ]
    }
  ];
  var DISASTER_SCHEDULE = [
    {
      cycle: 1,
      type: "solar_storm",
      title: "Solar Storm (Polar Flare)",
      targetIds: ["arctic", "coastal"],
      severity: 1,
      warningSummary: "Geomagnetic surge approaching northern grids! Shield vaults or route emergency power."
    },
    {
      cycle: 2,
      type: "volcanic_winter",
      title: "Volcanic Winter (Ash Plume)",
      targetIds: ["alpine", "tropical"],
      severity: 1.05,
      warningSummary: "Stratospheric ash clouds blocking sunlight! Upgrade Crop Diversity or activate Thermal Shields."
    },
    {
      cycle: 3,
      type: "regional_drought",
      title: "Regional Drought & Grid Strain",
      targetIds: ["desert", "tropical"],
      severity: 1.1,
      warningSummary: "Severe dry spell straining cooling water and power lines in southern hubs!"
    },
    {
      cycle: 4,
      type: "solar_storm",
      title: "Major Solar Storm",
      targetIds: ["coastal", "desert", "arctic"],
      severity: 1.2,
      warningSummary: "Strong coronal mass ejection! Unshielded vaults risk losing main grid power."
    },
    {
      cycle: 5,
      type: "volcanic_winter",
      title: "Deep Volcanic Winter",
      targetIds: ["arctic", "alpine", "coastal"],
      severity: 1.25,
      warningSummary: "Global temperatures dropping fast! Protect seed diversity and keep battery heat online."
    },
    {
      cycle: 6,
      type: "regional_drought",
      title: "Continental Megadrought",
      targetIds: ["desert", "alpine", "tropical"],
      severity: 1.3,
      warningSummary: "Widespread water shortage and grid brownouts across three regions!"
    },
    {
      cycle: 7,
      type: "solar_storm",
      title: "Extreme Carrington-Class Flare",
      targetIds: ["arctic", "coastal", "desert", "alpine"],
      severity: 1.4,
      warningSummary: "Massive planetary solar storm! Watch Emergency Battery bars closely and route power!"
    },
    {
      cycle: 8,
      type: "volcanic_winter",
      title: "Global Ash Winter Finale",
      targetIds: ["arctic", "coastal", "tropical", "desert", "alpine"],
      severity: 1.45,
      warningSummary: "Final shock across all five vaults! Hold the network together to secure humanity\u2019s backup."
    }
  ];
  var CONCEPT_CARDS = {
    welcome: {
      id: "welcome",
      badge: "MISSION BRIEFING",
      title: "Welcome, Resilience Archivist!",
      body: "Modern supply chains can break during rare disasters. Your job is to fortify 5 regional backup vaults\u2014protecting crop seeds, offline science libraries, and local power microgrids across 8 planetary shock cycles.",
      realWorld: "Real seed vaults like the Svalbard Global Seed Vault in the Arctic use natural permafrost (permanently frozen ground) as a fail-safe freezer for over a million seed samples."
    },
    solar_storm: {
      id: "solar_storm",
      badge: "DISASTER ALERT",
      title: "Solar Storm & Faraday Shielding",
      body: "A Solar Storm sends charged particles from the Sun that can knock out long-distance power grids. Vaults that lose main power switch to their Emergency Battery Reserve. Activate a Faraday Shield (metal protective casing) to block the surge!",
      realWorld: "Air-gapped offline backups (stored disconnected from the internet inside shielded metal enclosures) survive geomagnetic storms that could disrupt cloud servers."
    },
    battery_reserve: {
      id: "battery_reserve",
      badge: "CRITICAL SYSTEM",
      title: "Emergency Battery Reserves",
      body: 'A vault has lost main grid power! Its amber Emergency Battery Reserve bar is now counting down. If the battery hits 0%, the vault freezes and goes offline. Select the vault and tap "Route Power" to recharge its battery!',
      realWorld: "Hospitals, water stations, and seed vaults rely on local battery banks and backup microgrids to bridge the gap until main power lines are repaired."
    },
    volcanic_winter: {
      id: "volcanic_winter",
      badge: "NEW DISASTER",
      title: "Volcanic Winter & Genetic Diversity",
      body: "A massive volcanic eruption lifts ash high into the sky, dimming sunlight and dropping temperatures. Vaults with upgraded Crop Genetic Diversity withstand cold and low light far better.",
      realWorld: 'Storing many varieties of wheat, rice, potatoes, and legumes across different climates ("Seed Redundancy") helps farmers replant resilient crops if weather patterns shift.'
    },
    regional_drought: {
      id: "regional_drought",
      badge: "NEW DISASTER",
      title: "Regional Drought & Local Microgrids",
      body: "Extended droughts reduce cooling water and hydroelectric power. Decentralized Local Microgrids (solar, wind, and rainwater reserves) keep regional archives running even when outside utilities fail.",
      realWorld: 'Community microgrids can "island" themselves\u2014disconnecting from a failing regional grid so local clinics, pumps, and schools stay powered.'
    }
  };
  var RESOURCE_TOOLTIPS = {
    energy: "\u26A1 Energy: Electricity produced by your active vaults each cycle. Used for upgrades, Faraday Shields, and routing emergency power to draining batteries.",
    water: "\u{1F4A7} Water: Clean water for crop nurseries and thermal cooling. Used to expand Crop Genetic Diversity and local microgrids.",
    archive: "\u{1F4BE} Archive Capacity: Hardened offline storage and indexing bandwidth. Used to build Air-Gapped Offline Knowledge Caches.",
    resilience: "\u{1F331} Global Survival: Average integrity of humanity\u2019s distributed seeds and offline knowledge. Keep this at 50% or higher (and at least 3 vaults active) to succeed!"
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Permafrost",
      definition: "Ground that stays frozen all year round in polar regions, providing natural backup cooling for Arctic seed vaults."
    },
    {
      term: "Microgrid",
      definition: "A small, local energy system (solar panels, wind turbines, and batteries) that can keep running even if the main national power grid goes down."
    },
    {
      term: "Solar Storm",
      definition: "A burst of magnetic energy and charged particles from the Sun that can disrupt satellites, radio links, and long power lines on Earth."
    },
    {
      term: "Faraday Shielding",
      definition: "A conductive metal enclosure that blocks electromagnetic surges from reaching sensitive electronics inside."
    },
    {
      term: "Offline Knowledge Cache (Air-Gapped Backup)",
      definition: "An open-source digital library of medicine, farming, and engineering manuals stored completely disconnected from the internet so outages cannot wipe it."
    },
    {
      term: "Crop Genetic Diversity (Seed Redundancy)",
      definition: "Saving many different varieties of food crops in multiple regions so a single plant disease, drought, or cold snap cannot destroy humanity\u2019s food supply."
    },
    {
      term: "Volcanic Winter",
      definition: "Temporary global cooling caused when a huge volcanic eruption puts reflective ash and aerosols into the upper atmosphere, dimming sunlight."
    },
    {
      term: "Emergency Battery Reserve",
      definition: "On-site backup power that keeps climate controls and servers alive for a limited time after main power fails, giving archivists time to route emergency power."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      tag: "STEP 1 / 4",
      text: "Tap the glowing Arctic Permafrost Vault on the map to inspect its battery and backup systems."
    },
    {
      tag: "STEP 2 / 4",
      text: 'Fortify the vault! Upgrade "Microgrid & Battery" or activate "Faraday Shield" in the Inspector.'
    },
    {
      tag: "STEP 3 / 4",
      text: 'Early Warning Radar active! Tap "Next Scan" or wait for the Solar Storm warning\u2014shield any targeted vault.'
    },
    {
      tag: "STEP 4 / 4",
      text: 'Solar Storm hitting! Watch Emergency Battery bars\u2014if any vault turns amber, select it and tap "Route Power".'
    }
  ];

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var MapScene = class extends import_phaser.default.Scene {
    sim;
    mapBg;
    linkGfx;
    radarGfx;
    fxGfx;
    nodeVisuals = /* @__PURE__ */ new Map();
    packets = [];
    radarAngle = 0;
    mapRect = { x: 0, y: 0, w: 1280, h: 720 };
    snowSeeds = [];
    onResizeBound;
    onCalloutBound;
    constructor() {
      super({ key: "MapScene" });
    }
    bindSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("world_map", "assets/backgrounds/world_network_map.png");
      for (const cfg of VAULT_CONFIGS) {
        this.load.image(cfg.spriteKey, `assets/sprites/${cfg.spriteKey}.png`);
      }
    }
    create() {
      this.nodeVisuals.clear();
      this.packets = [];
      this.snowSeeds = Array.from({ length: 48 }, () => ({
        x: Math.random(),
        y: Math.random(),
        speed: 0.08 + Math.random() * 0.14,
        r: 1.5 + Math.random() * 2.2
      }));
      this.mapBg = this.add.image(0, 0, "world_map").setOrigin(0.5, 0.5).setDepth(0);
      this.linkGfx = this.add.graphics().setDepth(2);
      this.radarGfx = this.add.graphics().setDepth(3);
      this.fxGfx = this.add.graphics().setDepth(12);
      for (const cfg of VAULT_CONFIGS) {
        const container = this.add.container(0, 0).setDepth(6);
        const ringGfx = this.add.graphics();
        const sprite = this.add.image(0, 0, cfg.spriteKey).setOrigin(0.5, 0.5);
        const barGfx = this.add.graphics();
        const nameText = this.add.text(0, 36, cfg.shortName, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "13px",
          fontStyle: "bold",
          color: "#eaf7ff",
          backgroundColor: "rgba(6, 20, 34, 0.86)",
          padding: { left: 6, right: 6, top: 2, bottom: 2 }
        }).setOrigin(0.5, 0);
        const statusText = this.add.text(0, 56, "ONLINE", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "10px",
          color: "#4ee39c",
          backgroundColor: "rgba(6, 20, 34, 0.82)",
          padding: { left: 4, right: 4, top: 1, bottom: 1 }
        }).setOrigin(0.5, 0);
        const hitZone = this.add.zone(0, 8, 96, 96).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          if (this.sim) {
            this.sim.selectNode(cfg.id);
          }
        });
        container.add([ringGfx, sprite, barGfx, nameText, statusText, hitZone]);
        this.nodeVisuals.set(cfg.id, {
          id: cfg.id,
          container,
          sprite,
          ringGfx,
          nameText,
          statusText,
          barGfx,
          hitZone
        });
      }
      for (const link of NETWORK_LINKS) {
        this.packets.push({ from: link.from, to: link.to, t: Math.random(), speed: 0.22 + Math.random() * 0.14 });
        this.packets.push({ from: link.to, to: link.from, t: Math.random(), speed: 0.2 + Math.random() * 0.14 });
      }
      this.input.on("pointerdown", (_pointer, currentlyOver) => {
        if (currentlyOver.length === 0 && this.sim && this.sim.screen === "playing") {
          this.sim.selectNode(null);
        }
      });
      this.onResizeBound = () => this.layoutScene();
      this.scale.on("resize", this.onResizeBound);
      this.onCalloutBound = (c) => this.spawnCallout(c);
      if (this.sim) {
        this.sim.on("callout", this.onCalloutBound);
      }
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResizeBound);
        if (this.sim) {
          this.sim.off("callout", this.onCalloutBound);
        }
      });
      this.layoutScene();
    }
    getNodePosition(nx, ny) {
      return {
        x: this.mapRect.x + nx * this.mapRect.w,
        y: this.mapRect.y + ny * this.mapRect.h
      };
    }
    lastInspectorOpen = false;
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      const isPortrait = h > w && w < 720;
      const inspectorOpen = Boolean(this.sim && this.sim.selectedNodeId);
      this.lastInspectorOpen = inspectorOpen;
      const topReserve = isPortrait ? 248 : 108;
      const bottomReserve = isPortrait ? inspectorOpen ? h * 0.45 : 34 : 28;
      const rightReserve = !isPortrait && inspectorOpen ? 356 : 24;
      const leftReserve = 24;
      const availW = Math.max(280, w - leftReserve - rightReserve);
      const availH = Math.max(190, h - topReserve - bottomReserve);
      const mapAspect = isPortrait ? 1.35 : 2;
      let nodeW = availW;
      let nodeH = nodeW / mapAspect;
      if (nodeH > availH) {
        nodeH = availH;
        nodeW = nodeH * mapAspect;
      }
      const centerX = leftReserve + availW * 0.5;
      const centerY = topReserve + availH * 0.5;
      this.mapBg.setPosition(w * 0.5, h * 0.5);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.mapBg.setScale(bgScale);
      this.mapRect = {
        x: centerX - nodeW * 0.5,
        y: centerY - nodeH * 0.5,
        w: nodeW,
        h: nodeH
      };
      const nodeScale = isPortrait ? import_phaser.default.Math.Clamp(Math.min(availW, availH) / 520, 0.48, 0.72) : import_phaser.default.Math.Clamp(Math.min(availW, availH) / 620, 0.58, 1);
      for (const cfg of VAULT_CONFIGS) {
        const vis = this.nodeVisuals.get(cfg.id);
        if (!vis) continue;
        const pos = this.getNodePosition(cfg.nx, cfg.ny);
        vis.container.setPosition(pos.x, pos.y);
        vis.sprite.setScale(0.24 * nodeScale);
        vis.nameText.setFontSize(isPortrait ? "10px" : "13px");
        vis.nameText.setPosition(0, 31 * nodeScale);
        vis.statusText.setPosition(0, 48 * nodeScale);
        vis.hitZone.setSize(Math.max(64, 92 * nodeScale), Math.max(64, 92 * nodeScale));
      }
    }
    spawnCallout(callout) {
      const vis = this.nodeVisuals.get(callout.nodeId);
      if (!vis) return;
      const txt = this.add.text(vis.container.x, vis.container.y - 42, callout.text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: callout.color,
        stroke: "#04101c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(20);
      this.tweens.add({
        targets: txt,
        y: txt.y - 38,
        alpha: 0,
        duration: 1450,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      if (this.sim) {
        this.sim.step(dt);
        const inspectorOpen = Boolean(this.sim.selectedNodeId);
        if (inspectorOpen !== this.lastInspectorOpen) {
          this.layoutScene();
        }
      }
      this.radarAngle = (this.radarAngle + dt * (this.sim?.phase === "warning" ? 2.4 : 0.75)) % (Math.PI * 2);
      this.drawLinksAndPackets(dt);
      this.drawRadarSweep();
      this.drawNodes();
      this.drawDisasterFx(dt);
    }
    drawLinksAndPackets(dt) {
      this.linkGfx.clear();
      if (!this.sim) return;
      const isStorm = this.sim.phase === "impact" && this.sim.currentDisaster?.type === "solar_storm";
      for (const link of NETWORK_LINKS) {
        const a = this.sim.getVault(link.from);
        const b = this.sim.getVault(link.to);
        if (!a || !b) continue;
        const pa = this.getNodePosition(a.nx, a.ny);
        const pb = this.getNodePosition(b.nx, b.ny);
        const frozen = a.powerState === "frozen" || b.powerState === "frozen";
        const strained = a.powerState === "battery" || b.powerState === "battery" || isStorm;
        const color = frozen ? 16735340 : strained ? 16760399 : 4577525;
        const alpha = frozen ? 0.25 : strained ? 0.55 : 0.42;
        this.linkGfx.lineStyle(2.2, color, alpha);
        this.linkGfx.beginPath();
        this.linkGfx.moveTo(pa.x, pa.y);
        this.linkGfx.lineTo(pb.x, pb.y);
        this.linkGfx.strokePath();
      }
      for (const pkt of this.packets) {
        const a = this.sim.getVault(pkt.from);
        const b = this.sim.getVault(pkt.to);
        if (!a || !b) continue;
        if (a.powerState === "frozen" || b.powerState === "frozen") continue;
        pkt.t = (pkt.t + pkt.speed * dt) % 1;
        const pa = this.getNodePosition(a.nx, a.ny);
        const pb = this.getNodePosition(b.nx, b.ny);
        const x = import_phaser.default.Math.Linear(pa.x, pb.x, pkt.t);
        const y = import_phaser.default.Math.Linear(pa.y, pb.y, pkt.t);
        this.linkGfx.fillStyle(10286335, 0.9);
        this.linkGfx.fillCircle(x, y, 3.2);
      }
    }
    drawRadarSweep() {
      this.radarGfx.clear();
      if (!this.sim) return;
      const cx = this.mapRect.x + this.mapRect.w * 0.525;
      const cy = this.mapRect.y + this.mapRect.h * 0.45;
      const radius = Math.max(this.mapRect.w, this.mapRect.h) * 0.58;
      const isWarning = this.sim.phase === "warning";
      const isImpact = this.sim.phase === "impact";
      const sweepColor = isImpact ? 16735340 : isWarning ? 16760399 : 6088447;
      const sweepAlpha = isWarning || isImpact ? 0.16 : 0.06;
      this.radarGfx.lineStyle(1, sweepColor, isWarning ? 0.24 : 0.1);
      this.radarGfx.strokeCircle(cx, cy, radius * 0.35);
      this.radarGfx.strokeCircle(cx, cy, radius * 0.7);
      this.radarGfx.fillStyle(sweepColor, sweepAlpha);
      this.radarGfx.slice(cx, cy, radius, this.radarAngle - 0.38, this.radarAngle, false);
      this.radarGfx.fillPath();
      this.radarGfx.lineStyle(2, sweepColor, isWarning ? 0.65 : 0.24);
      this.radarGfx.beginPath();
      this.radarGfx.moveTo(cx, cy);
      this.radarGfx.lineTo(cx + Math.cos(this.radarAngle) * radius, cy + Math.sin(this.radarAngle) * radius);
      this.radarGfx.strokePath();
      if (isWarning || isImpact) {
        const pulse = (Math.sin(this.sim.elapsedTime * 7) + 1) * 0.5;
        for (const v of this.sim.vaults) {
          if (!v.targeted) continue;
          const pos = this.getNodePosition(v.nx, v.ny);
          const r = 42 + pulse * 18;
          this.radarGfx.lineStyle(2.5, isImpact ? 16735340 : 16760399, 0.85 - pulse * 0.4);
          this.radarGfx.strokeCircle(pos.x, pos.y, r);
        }
      }
    }
    drawNodes() {
      if (!this.sim) return;
      const pulse = (Math.sin(this.sim.elapsedTime * 5) + 1) * 0.5;
      for (const v of this.sim.vaults) {
        const vis = this.nodeVisuals.get(v.id);
        if (!vis) continue;
        this.drawSingleNode(v, vis, pulse);
      }
    }
    drawSingleNode(v, vis, pulse) {
      const g = vis.ringGfx;
      g.clear();
      const isSelected = this.sim.selectedNodeId === v.id;
      const isTutHighlight = this.sim.screen === "playing" && this.sim.tutorialEnabled && this.sim.tutorialStep === 0 && v.id === "arctic";
      g.fillStyle(398886, 0.82);
      g.fillCircle(0, 0, 34);
      const ringColor = v.powerState === "frozen" ? 16735340 : v.powerState === "battery" ? 16760399 : v.shielded ? 6088447 : 5170076;
      g.lineStyle(isSelected ? 4 : 2.5, ringColor, 0.95);
      g.strokeCircle(0, 0, 35);
      if (v.shielded) {
        g.lineStyle(2.5, 6088447, 0.85);
        g.fillStyle(6088447, 0.14);
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = Math.PI / 3 * i - Math.PI / 6;
          const hx = Math.cos(a) * 43;
          const hy = Math.sin(a) * 43;
          if (i === 0) g.moveTo(hx, hy);
          else g.lineTo(hx, hy);
        }
        g.closePath();
        g.fillPath();
        g.strokePath();
      }
      if (isSelected || isTutHighlight) {
        g.lineStyle(2.5, 16777215, 0.6 + pulse * 0.4);
        g.strokeCircle(0, 0, 44 + pulse * 6);
      }
      if (v.powerState === "frozen") {
        vis.sprite.setTint(8169174).setAlpha(0.75);
      } else if (v.powerState === "battery") {
        vis.sprite.setTint(16768921).setAlpha(1);
      } else {
        vis.sprite.clearTint().setAlpha(1);
      }
      const bg = vis.barGfx;
      bg.clear();
      const barW = 58;
      const barH = 6;
      const barY = -44;
      bg.fillStyle(332061, 0.9);
      bg.fillRoundedRect(-barW / 2 - 1, barY - 1, barW + 2, barH + 2, 3);
      const batPct = import_phaser.default.Math.Clamp(v.battery / 100, 0, 1);
      const batColor = v.powerState === "frozen" ? 16735340 : v.powerState === "battery" ? batPct < 0.35 ? 16735340 : 16760399 : 5170076;
      bg.fillStyle(batColor, 0.95);
      bg.fillRoundedRect(-barW / 2, barY, Math.max(2, barW * batPct), barH, 2);
      const totalLv = v.upgrades.seeds + v.upgrades.knowledge + v.upgrades.microgrid - 3;
      for (let i = 0; i < 6; i++) {
        bg.fillStyle(i < totalLv ? 6088447 : 2508899, 0.9);
        bg.fillCircle(-20 + i * 8, barY - 6, 2.3);
      }
      if (v.powerState === "frozen") {
        vis.statusText.setText("FROZEN!").setColor("#ff5c6c");
      } else if (v.powerState === "battery") {
        vis.statusText.setText(`BAT ${Math.ceil(v.battery)}%`).setColor(v.battery < 35 ? "#ff5c6c" : "#ffbe4f");
      } else if (v.shielded) {
        vis.statusText.setText("SHIELDED").setColor("#5ce6ff");
      } else {
        vis.statusText.setText(`OK ${Math.round(v.integrity)}%`).setColor("#4ee39c");
      }
    }
    drawDisasterFx(dt) {
      this.fxGfx.clear();
      if (!this.sim || this.sim.phase !== "impact" || !this.sim.currentDisaster) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const type = this.sim.currentDisaster.type;
      if (type === "solar_storm") {
        const flicker = 0.08 + Math.abs(Math.sin(this.sim.elapsedTime * 9)) * 0.08;
        this.fxGfx.fillStyle(16755251, flicker);
        this.fxGfx.fillRect(0, 0, w, h);
        for (const v of this.sim.vaults) {
          if (!v.targeted) continue;
          const pos = this.getNodePosition(v.nx, v.ny);
          this.fxGfx.lineStyle(2, 16765542, 0.7);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(pos.x, 0);
          this.fxGfx.lineTo(pos.x + Math.sin(this.sim.elapsedTime * 22 + pos.x) * 14, pos.y * 0.5);
          this.fxGfx.lineTo(pos.x, pos.y - 36);
          this.fxGfx.strokePath();
        }
      } else if (type === "volcanic_winter") {
        this.fxGfx.fillStyle(1781058, 0.24);
        this.fxGfx.fillRect(0, 0, w, h);
        this.fxGfx.fillStyle(14283007, 0.55);
        for (const s of this.snowSeeds) {
          s.y = (s.y + s.speed * dt) % 1;
          s.x = (s.x + 0.03 * dt) % 1;
          this.fxGfx.fillCircle(s.x * w, s.y * h, s.r);
        }
      } else if (type === "regional_drought") {
        this.fxGfx.fillStyle(14252582, 0.12);
        this.fxGfx.fillRect(0, 0, w, h);
        const wave = this.sim.elapsedTime * 42 % 60;
        for (const v of this.sim.vaults) {
          if (!v.targeted) continue;
          const pos = this.getNodePosition(v.nx, v.ny);
          this.fxGfx.lineStyle(2, 16752451, 0.45 * (1 - wave / 60));
          this.fxGfx.strokeCircle(pos.x, pos.y, 30 + wave);
        }
      }
    }
  };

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

  // src/systems/AudioSystem.ts
  var TRACKS = {
    bgm: "assets/audio/arctic_ambient.mp3",
    click: "assets/audio/sfx_click.wav",
    upgrade: "assets/audio/sfx_upgrade.wav",
    radar: "assets/audio/sfx_radar.wav",
    alarm: "assets/audio/sfx_alarm.wav",
    shield: "assets/audio/sfx_shield.wav",
    power: "assets/audio/sfx_power_route.wav",
    storm: "assets/audio/sfx_storm_hit.wav",
    clear: "assets/audio/sfx_cycle_clear.wav",
    freeze: "assets/audio/sfx_freeze.wav"
  };
  var AudioSystem = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "arctic_seed_network_muted",
        defaultSfxMinGapMs: 45
      });
    }
    unlockAndStartBgm() {
      void this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
          }
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    playSfx(key, volume = 1) {
      if (!this.loaded) return;
      this.audio.playSfx(key, { volume });
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/Simulation.ts
  var Simulation = class extends eventemitter3_default {
    screen = "title";
    cycle = 1;
    phase = "prep";
    phaseTimer = PREP_DURATION;
    score = 0;
    highScore = 0;
    victory = false;
    paused = false;
    modalPaused = false;
    tutorialEnabled = true;
    tutorialStep = 0;
    // 0..3 active, 4 = complete
    selectedNodeId = null;
    resources = { energy: 48, water: 36, archive: 32 };
    vaults = [];
    currentDisaster = null;
    elapsedTime = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    radarPingAccum = 0;
    shockTickAccum = 0;
    disasterTriggeredPowerLoss = false;
    constructor() {
      super();
      this.resetVaults();
    }
    resetVaults() {
      this.vaults = VAULT_CONFIGS.map((cfg) => ({
        ...cfg,
        integrity: 100,
        battery: 100,
        powerState: "online",
        shielded: false,
        targeted: false,
        upgrades: { seeds: 1, knowledge: 1, microgrid: 1 }
      }));
    }
    startNewRun(withTutorial = true) {
      this.screen = "playing";
      this.cycle = 1;
      this.phase = "prep";
      this.phaseTimer = PREP_DURATION;
      this.score = 0;
      this.victory = false;
      this.paused = false;
      this.modalPaused = false;
      this.tutorialEnabled = withTutorial;
      this.tutorialStep = withTutorial ? 0 : 4;
      this.selectedNodeId = null;
      this.resources = { energy: 50, water: 38, archive: 34 };
      this.currentDisaster = DISASTER_SCHEDULE[0];
      this.seenConcepts.clear();
      this.radarPingAccum = 0;
      this.shockTickAccum = 0;
      this.disasterTriggeredPowerLoss = false;
      this.resetVaults();
      this.emit("stateChanged");
    }
    setHighScore(val) {
      if (Number.isFinite(val) && val > this.highScore) {
        this.highScore = Math.floor(val);
      }
    }
    getVault(id) {
      if (!id) return void 0;
      return this.vaults.find((v) => v.id === id);
    }
    selectNode(id) {
      if (this.screen !== "playing") return;
      this.selectedNodeId = id;
      if (id) {
        this.emit("sfx", "click");
        if (this.tutorialEnabled && this.tutorialStep === 0 && id === "arctic") {
          this.tutorialStep = 1;
        }
      }
      this.emit("stateChanged");
    }
    skipTutorial() {
      this.tutorialEnabled = false;
      this.tutorialStep = 4;
      this.emit("stateChanged");
    }
    setPaused(val) {
      this.paused = val;
      this.emit("stateChanged");
    }
    setModalPaused(val) {
      this.modalPaused = val;
      this.emit("stateChanged");
    }
    triggerConceptOnce(id) {
      if (this.seenConcepts.has(id)) return;
      const card = CONCEPT_CARDS[id];
      if (!card) return;
      this.seenConcepts.add(id);
      this.modalPaused = true;
      this.emit("conceptTriggered", card);
      this.emit("stateChanged");
    }
    advancePrep() {
      if (this.screen !== "playing" || this.phase !== "prep") return;
      this.phaseTimer = 0;
      this.beginWarningPhase();
    }
    canAfford(cost) {
      return this.resources.energy >= cost.energy && this.resources.water >= cost.water && this.resources.archive >= cost.archive;
    }
    spend(cost) {
      this.resources.energy = Math.max(0, this.resources.energy - cost.energy);
      this.resources.water = Math.max(0, this.resources.water - cost.water);
      this.resources.archive = Math.max(0, this.resources.archive - cost.archive);
    }
    upgradeVault(nodeId, key) {
      if (this.screen !== "playing") return false;
      const vault = this.getVault(nodeId);
      if (!vault || vault.powerState === "frozen") return false;
      const currentLv = vault.upgrades[key];
      if (currentLv >= 3) return false;
      const spec = UPGRADE_SPECS.find((u) => u.key === key);
      if (!spec) return false;
      const cost = spec.costs[currentLv - 1];
      if (!this.canAfford(cost)) return false;
      this.spend(cost);
      vault.upgrades[key] = currentLv + 1;
      vault.integrity = Math.min(100, vault.integrity + 8);
      if (key === "microgrid") {
        vault.battery = Math.min(100, vault.battery + 20);
      }
      this.score += 120;
      this.emit("sfx", "upgrade");
      this.emit("callout", {
        nodeId: vault.id,
        text: `${spec.workflowTag} Lv.${vault.upgrades[key]}!`,
        color: "#4ee39c"
      });
      if (this.tutorialEnabled && this.tutorialStep === 1 && vault.id === "arctic") {
        this.tutorialStep = 2;
      }
      this.emit("stateChanged");
      return true;
    }
    activateShield(nodeId) {
      if (this.screen !== "playing") return false;
      const vault = this.getVault(nodeId);
      if (!vault || vault.powerState === "frozen" || vault.shielded) return false;
      if (this.resources.energy < SHIELD_COST_ENERGY) return false;
      this.resources.energy -= SHIELD_COST_ENERGY;
      vault.shielded = true;
      this.score += 75;
      this.emit("sfx", "shield");
      this.emit("callout", {
        nodeId: vault.id,
        text: "FARADAY SHIELD ON",
        color: "#5ce6ff"
      });
      if (this.tutorialEnabled && this.tutorialStep === 1 && vault.id === "arctic") {
        this.tutorialStep = 2;
      }
      this.emit("stateChanged");
      return true;
    }
    routeEmergencyPower(nodeId) {
      if (this.screen !== "playing") return false;
      const vault = this.getVault(nodeId);
      if (!vault) return false;
      if (vault.powerState === "frozen") {
        if (this.resources.energy < REBOOT_COST_ENERGY) return false;
        this.resources.energy -= REBOOT_COST_ENERGY;
        vault.powerState = "online";
        vault.battery = 65;
        vault.integrity = Math.max(45, vault.integrity);
        this.score += 150;
        this.emit("sfx", "power");
        this.emit("callout", {
          nodeId: vault.id,
          text: "VAULT REBOOTED!",
          color: "#4ee39c"
        });
        this.emit("stateChanged");
        return true;
      }
      if (this.resources.energy < POWER_ROUTE_COST_ENERGY) return false;
      if (vault.powerState === "online" && vault.battery >= 98) return false;
      this.resources.energy -= POWER_ROUTE_COST_ENERGY;
      vault.battery = Math.min(100, vault.battery + 48);
      vault.powerState = "online";
      vault.integrity = Math.min(100, vault.integrity + 6);
      this.score += 90;
      this.emit("sfx", "power");
      this.emit("callout", {
        nodeId: vault.id,
        text: "+48% BATTERY / ONLINE",
        color: "#ffbe4f"
      });
      this.emit("stateChanged");
      return true;
    }
    getMetrics() {
      let seedSum = 0;
      let knowSum = 0;
      let activeVaults = 0;
      let frozenVaults = 0;
      for (const v of this.vaults) {
        const aliveFactor = v.powerState === "frozen" ? 0.15 : 1;
        const integ = v.integrity / 100;
        const seedBonus = 1 + (v.upgrades.seeds - 1) * 0.08;
        const knowBonus = 1 + (v.upgrades.knowledge - 1) * 0.08;
        seedSum += Math.min(100, integ * 100 * seedBonus * aliveFactor);
        knowSum += Math.min(100, integ * 100 * knowBonus * aliveFactor);
        if (v.powerState === "frozen") frozenVaults++;
        else activeVaults++;
      }
      const seedsPct = Math.round(seedSum / this.vaults.length);
      const knowledgePct = Math.round(knowSum / this.vaults.length);
      const survivalPct = Math.round((seedsPct + knowledgePct) / 2);
      return { seedsPct, knowledgePct, survivalPct, activeVaults, frozenVaults };
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.25);
      this.elapsedTime += clampedDt;
      if (this.screen !== "playing" || this.paused || this.modalPaused) {
        return;
      }
      for (const v of this.vaults) {
        if (v.powerState === "online" && v.battery < 100) {
          const rate = this.phase === "prep" ? 6.5 : 2.5;
          v.battery = Math.min(100, v.battery + rate * clampedDt);
        } else if (v.powerState === "battery") {
          const microgridResist = 1 - (v.upgrades.microgrid - 1) * 0.24;
          const arcticBonus = v.id === "arctic" ? 0.85 : 1;
          const drainRate = 8.2 * microgridResist * arcticBonus;
          v.battery = Math.max(0, v.battery - drainRate * clampedDt);
          if (v.battery <= 0) {
            v.powerState = "frozen";
            v.integrity = Math.max(12, v.integrity - 22);
            this.emit("sfx", "freeze");
            this.emit("callout", {
              nodeId: v.id,
              text: "VAULT FROZEN!",
              color: "#ff5c6c"
            });
          }
        }
      }
      this.phaseTimer -= clampedDt;
      if (this.phase === "prep") {
        if (this.phaseTimer <= 0) {
          this.beginWarningPhase();
        }
      } else if (this.phase === "warning") {
        this.radarPingAccum += clampedDt;
        if (this.radarPingAccum >= 2.2) {
          this.radarPingAccum = 0;
          this.emit("sfx", "radar");
        }
        if (this.phaseTimer <= 0) {
          this.beginImpactPhase();
        }
      } else if (this.phase === "impact") {
        this.applyImpactTick(clampedDt);
        if (this.phaseTimer <= 0) {
          this.finishCycle();
        }
      }
      this.checkLossCondition();
      this.emit("stateChanged");
    }
    beginWarningPhase() {
      this.phase = "warning";
      this.phaseTimer = WARNING_DURATION;
      this.radarPingAccum = 0;
      const ev = DISASTER_SCHEDULE[Math.min(this.cycle - 1, DISASTER_SCHEDULE.length - 1)];
      this.currentDisaster = ev;
      for (const v of this.vaults) {
        v.targeted = ev.targetIds.includes(v.id);
      }
      this.emit("sfx", "alarm");
      if (this.tutorialEnabled && this.tutorialStep < 3) {
        this.tutorialStep = 2;
      }
      if (ev.type === "solar_storm") {
        this.triggerConceptOnce("solar_storm");
      } else if (ev.type === "volcanic_winter") {
        this.triggerConceptOnce("volcanic_winter");
      } else if (ev.type === "regional_drought") {
        this.triggerConceptOnce("regional_drought");
      }
      this.emit("stateChanged");
    }
    beginImpactPhase() {
      this.phase = "impact";
      this.phaseTimer = IMPACT_DURATION;
      this.shockTickAccum = 0;
      this.disasterTriggeredPowerLoss = false;
      this.emit("sfx", "storm");
      if (this.tutorialEnabled && this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      const ev = this.currentDisaster;
      if (ev) {
        for (const v of this.vaults) {
          if (!v.targeted || v.powerState === "frozen") continue;
          if (v.shielded) {
            this.score += 110;
            this.emit("callout", {
              nodeId: v.id,
              text: "SHIELD BLOCKED SURGE!",
              color: "#5ce6ff"
            });
            continue;
          }
          if (ev.type === "solar_storm" || ev.type === "regional_drought" && v.upgrades.microgrid < 2) {
            v.powerState = "battery";
            this.disasterTriggeredPowerLoss = true;
            this.emit("callout", {
              nodeId: v.id,
              text: "MAIN POWER LOST! ON BATTERY",
              color: "#ffbe4f"
            });
          }
        }
      }
      if (this.disasterTriggeredPowerLoss) {
        this.triggerConceptOnce("battery_reserve");
      }
      this.emit("stateChanged");
    }
    applyImpactTick(dt) {
      const ev = this.currentDisaster;
      if (!ev) return;
      this.shockTickAccum += dt;
      const sev = ev.severity;
      for (const v of this.vaults) {
        if (!v.targeted || v.powerState === "frozen") continue;
        if (v.shielded) continue;
        let dmgRate = 0;
        if (ev.type === "solar_storm") {
          const knowMit = 1 - (v.upgrades.knowledge - 1) * 0.25;
          dmgRate = 1.6 * sev * knowMit;
        } else if (ev.type === "volcanic_winter") {
          const seedMit = 1 - (v.upgrades.seeds - 1) * 0.28;
          dmgRate = 2.4 * sev * seedMit;
          if (v.upgrades.microgrid === 1 && v.powerState === "online" && this.shockTickAccum > 4.5) {
            v.powerState = "battery";
            this.triggerConceptOnce("battery_reserve");
          }
        } else if (ev.type === "regional_drought") {
          const microMit = 1 - (v.upgrades.microgrid - 1) * 0.28;
          dmgRate = 2.2 * sev * microMit;
        }
        v.integrity = Math.max(10, v.integrity - dmgRate * dt);
      }
    }
    finishCycle() {
      let incomeE = 0;
      let incomeW = 0;
      let incomeA = 0;
      for (const v of this.vaults) {
        v.shielded = false;
        v.targeted = false;
        if (v.powerState !== "frozen") {
          v.powerState = "online";
          v.integrity = Math.min(100, v.integrity + 6);
          incomeE += v.baseIncome.energy + (v.upgrades.microgrid - 1) * 4;
          incomeW += v.baseIncome.water + (v.upgrades.seeds - 1) * 3;
          incomeA += v.baseIncome.archive + (v.upgrades.knowledge - 1) * 4;
        }
      }
      this.resources.energy = Math.min(250, this.resources.energy + incomeE);
      this.resources.water = Math.min(250, this.resources.water + incomeW);
      this.resources.archive = Math.min(250, this.resources.archive + incomeA);
      const metrics = this.getMetrics();
      this.score += Math.round(metrics.survivalPct * 4 + metrics.activeVaults * 60);
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      if (this.tutorialEnabled && this.cycle === 1) {
        this.tutorialStep = 4;
        this.tutorialEnabled = false;
      }
      this.emit("sfx", "clear");
      if (this.cycle >= MAX_CYCLES) {
        this.endRun(true);
        return;
      }
      this.cycle += 1;
      this.phase = "prep";
      this.phaseTimer = PREP_DURATION;
      this.currentDisaster = DISASTER_SCHEDULE[Math.min(this.cycle - 1, DISASTER_SCHEDULE.length - 1)];
      this.emit("stateChanged");
    }
    checkLossCondition() {
      if (this.screen !== "playing") return;
      const { survivalPct, activeVaults } = this.getMetrics();
      if (activeVaults < 3 || survivalPct < 50) {
        this.endRun(false);
      }
    }
    endRun(victory) {
      this.screen = "gameover";
      this.victory = victory;
      this.paused = false;
      this.modalPaused = false;
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      this.emit("gameOver", victory);
      this.emit("stateChanged");
    }
  };

  // src/ui/HudController.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }
  var HudController = class {
    sim;
    audio;
    onSaveHighScore;
    topHud = byId("top-hud");
    hudCycle = byId("hud-cycle");
    hudPhase = byId("hud-phase");
    btnReady = byId("btn-ready");
    hudEnergy = byId("hud-energy");
    hudWater = byId("hud-water");
    hudArchive = byId("hud-archive");
    hudSurvival = byId("hud-survival");
    hudScore = byId("hud-score");
    btnMute = byId("btn-mute");
    btnPause = byId("btn-pause");
    btnGlossary = byId("btn-glossary");
    tutorialBanner = byId("tutorial-banner");
    tutStepTag = byId("tut-step-tag");
    tutText = byId("tut-text");
    btnSkipTut = byId("btn-skip-tut");
    alertBanner = byId("alert-banner");
    alertTag = byId("alert-tag");
    alertText = byId("alert-text");
    inspector = byId("node-inspector");
    inspName = byId("insp-name");
    inspRegion = byId("insp-region");
    inspStatus = byId("insp-status");
    inspIntegrityVal = byId("insp-integrity-val");
    inspIntegrityFill = byId("insp-integrity-fill");
    inspBatteryVal = byId("insp-battery-val");
    inspBatteryFill = byId("insp-battery-fill");
    btnCloseInsp = byId("btn-close-insp");
    btnShield = byId("btn-shield");
    costShield = byId("cost-shield");
    btnRoutePower = byId("btn-route-power");
    labelRoutePower = byId("label-route-power");
    costPower = byId("cost-power");
    inspUpgrades = byId("insp-upgrades");
    resourceToast = byId("resource-toast");
    resourceToastText = byId("resource-toast-text");
    btnCloseToast = byId("btn-close-toast");
    titleOverlay = byId("title-overlay");
    chkTutorial = byId("chk-tutorial");
    titleHighscore = byId("title-highscore");
    btnStartGame = byId("btn-start-game");
    conceptModal = byId("concept-modal");
    conceptBadge = byId("concept-badge");
    conceptTitle = byId("concept-title");
    conceptBody = byId("concept-body");
    conceptRealworld = byId("concept-realworld");
    btnConceptOk = byId("btn-concept-ok");
    helpModal = byId("help-modal");
    helpBadge = byId("help-badge");
    helpTitle = byId("help-title");
    glossaryList = byId("glossary-list");
    btnHelpRestart = byId("btn-help-restart");
    btnHelpResume = byId("btn-help-resume");
    endModal = byId("end-modal");
    endBadge = byId("end-badge");
    endTitle = byId("end-title");
    endBody = byId("end-body");
    endScore = byId("end-score");
    endBest = byId("end-best");
    endSeeds = byId("end-seeds");
    endKnowledge = byId("end-knowledge");
    endTakeaway = byId("end-takeaway");
    btnPlayAgain = byId("btn-play-again");
    lastRenderedNodeId = null;
    lastRenderedUpgradeHash = "";
    constructor(sim, audio, onSaveHighScore) {
      this.sim = sim;
      this.audio = audio;
      this.onSaveHighScore = onSaveHighScore;
      this.populateGlossary();
      this.bindControls();
      this.bindSimEvents();
      this.render();
    }
    populateGlossary() {
      this.glossaryList.innerHTML = GLOSSARY_ENTRIES.map(
        (entry) => `
      <div class="glossary-item">
        <div class="glossary-term">${entry.term}</div>
        <div class="glossary-def">${entry.definition}</div>
      </div>`
      ).join("");
    }
    bindControls() {
      this.btnStartGame.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.titleOverlay.classList.add("hidden");
        this.endModal.classList.add("hidden");
        this.sim.startNewRun(this.chkTutorial.checked);
      });
      this.btnReady.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.advancePrep();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "SFX: OFF" : "SFX: ON";
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.openHelpModal(true);
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.openHelpModal(false);
      });
      this.btnHelpResume.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.helpModal.classList.add("hidden");
        this.sim.setPaused(false);
      });
      this.btnHelpRestart.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.helpModal.classList.add("hidden");
        this.sim.startNewRun(false);
      });
      this.btnSkipTut.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.skipTutorial();
      });
      this.btnCloseInsp.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.selectNode(null);
      });
      this.btnShield.addEventListener("click", () => {
        if (this.sim.selectedNodeId) {
          this.sim.activateShield(this.sim.selectedNodeId);
        }
      });
      this.btnRoutePower.addEventListener("click", () => {
        if (this.sim.selectedNodeId) {
          this.sim.routeEmergencyPower(this.sim.selectedNodeId);
        }
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.dismissConceptModal();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.endModal.classList.add("hidden");
        this.sim.startNewRun(false);
      });
      this.btnCloseToast.addEventListener("click", () => {
        this.resourceToast.classList.add("hidden");
      });
      document.querySelectorAll("[data-term]").forEach((el) => {
        el.addEventListener("click", () => {
          const key = el.dataset.term || "";
          const text = RESOURCE_TOOLTIPS[key];
          if (text) {
            this.audio.playSfx("click");
            this.resourceToastText.textContent = text;
            this.resourceToast.classList.remove("hidden");
          }
        });
      });
    }
    bindSimEvents() {
      this.sim.on("stateChanged", () => this.render());
      this.sim.on("sfx", (key) => this.audio.playSfx(key));
      this.sim.on("conceptTriggered", (card) => this.showConceptModal(card));
      this.sim.on("gameOver", (victory) => this.showEndModal(victory));
    }
    openHelpModal(isPause) {
      this.sim.setPaused(true);
      this.helpBadge.textContent = isPause ? "SIMULATION PAUSED" : "ARCHIVIST FIELD GUIDE";
      this.helpTitle.textContent = isPause ? "Paused & Plain-Language Glossary" : "Plain-Language Glossary";
      this.helpModal.classList.remove("hidden");
    }
    showConceptModal(card) {
      this.conceptBadge.textContent = card.badge;
      this.conceptTitle.textContent = card.title;
      this.conceptBody.textContent = card.body;
      this.conceptRealworld.textContent = card.realWorld;
      this.conceptModal.classList.remove("hidden");
    }
    dismissConceptModal() {
      this.conceptModal.classList.add("hidden");
      this.sim.setModalPaused(false);
    }
    showEndModal(victory) {
      const metrics = this.sim.getMetrics();
      this.onSaveHighScore(this.sim.highScore);
      this.endBadge.textContent = victory ? "MISSION ACCOMPLISHED" : "RECOVERY REPORT";
      this.endTitle.textContent = victory ? "Humanity\u2019s Backup Network Endured!" : "Critical Vaults Froze \u2014 Recovery Needed";
      this.endBody.textContent = victory ? `You guided the Arctic Seed Network through all ${MAX_CYCLES} global shocks with ${metrics.activeVaults} of 5 vaults operational.` : `Too many regional vaults froze or lost integrity during Cycle ${this.sim.cycle}. Watch amber Emergency Battery bars and use Faraday Shields before impact!`;
      this.endScore.textContent = String(this.sim.score);
      this.endBest.textContent = String(this.sim.highScore);
      this.endSeeds.textContent = `${metrics.seedsPct}%`;
      this.endKnowledge.textContent = `${metrics.knowledgePct}%`;
      this.endTakeaway.textContent = victory ? "Distributed seed redundancy, air-gapped offline libraries, and local microgrids kept civilization\u2019s knowledge and crops safe even when main grids failed." : "Real resilience depends on redundancy: upgrading local microgrids slows battery drain, and spreading upgrades across climates prevents a single shock from knocking out the network.";
      this.endModal.classList.remove("hidden");
    }
    render() {
      this.titleHighscore.textContent = `Best Resilience Score: ${this.sim.highScore}`;
      this.btnMute.textContent = this.audio.isMuted() ? "SFX: OFF" : "SFX: ON";
      if (this.sim.screen === "title") {
        this.topHud.classList.add("hidden");
        this.tutorialBanner.classList.add("hidden");
        this.alertBanner.classList.add("hidden");
        this.inspector.classList.add("hidden");
        this.titleOverlay.classList.remove("hidden");
        return;
      }
      this.titleOverlay.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      const metrics = this.sim.getMetrics();
      this.hudCycle.textContent = `CYCLE ${this.sim.cycle} / ${MAX_CYCLES}`;
      this.hudEnergy.textContent = String(Math.floor(this.sim.resources.energy));
      this.hudWater.textContent = String(Math.floor(this.sim.resources.water));
      this.hudArchive.textContent = String(Math.floor(this.sim.resources.archive));
      this.hudSurvival.textContent = `${metrics.survivalPct}%`;
      this.hudScore.textContent = String(this.sim.score);
      const sec = Math.max(0, Math.ceil(this.sim.phaseTimer));
      this.hudPhase.classList.remove("warning", "impact");
      if (this.sim.phase === "prep") {
        this.hudPhase.textContent = `PREP ${sec}s`;
        this.btnReady.classList.remove("hidden");
      } else if (this.sim.phase === "warning") {
        this.hudPhase.textContent = `WARNING ${sec}s`;
        this.hudPhase.classList.add("warning");
        this.btnReady.classList.add("hidden");
      } else {
        this.hudPhase.textContent = `SHOCK ${sec}s`;
        this.hudPhase.classList.add("impact");
        this.btnReady.classList.add("hidden");
      }
      const showAlert = (this.sim.phase === "warning" || this.sim.phase === "impact") && Boolean(this.sim.currentDisaster);
      if (showAlert && this.sim.currentDisaster) {
        this.tutorialBanner.classList.add("hidden");
        if (this.sim.phase === "warning") {
          this.alertBanner.classList.remove("hidden", "impact");
          this.alertBanner.classList.add("warning");
          this.alertTag.textContent = `RADAR WARNING \xB7 ${sec}s`;
          this.alertText.textContent = `${this.sim.currentDisaster.title}: ${this.sim.currentDisaster.warningSummary}`;
        } else {
          this.alertBanner.classList.remove("hidden", "warning");
          this.alertBanner.classList.add("impact");
          this.alertTag.textContent = `ACTIVE SHOCK \xB7 ${sec}s`;
          this.alertText.textContent = `${this.sim.currentDisaster.title} hitting targeted vaults! Route emergency power to any amber battery bar.`;
        }
      } else if (this.sim.tutorialEnabled && this.sim.tutorialStep < TUTORIAL_STEPS.length) {
        this.alertBanner.classList.add("hidden");
        const step = TUTORIAL_STEPS[this.sim.tutorialStep];
        this.tutStepTag.textContent = step.tag;
        this.tutText.textContent = step.text;
        this.tutorialBanner.classList.remove("hidden");
      } else {
        this.tutorialBanner.classList.add("hidden");
        this.alertBanner.classList.add("hidden");
      }
      this.renderInspector();
    }
    renderInspector() {
      const vault = this.sim.getVault(this.sim.selectedNodeId);
      if (!vault) {
        this.inspector.classList.add("hidden");
        this.lastRenderedNodeId = null;
        return;
      }
      this.inspector.classList.remove("hidden");
      this.inspName.textContent = vault.name;
      this.inspRegion.textContent = `${vault.region} \u2014 ${vault.climateNote}`;
      this.inspStatus.className = "status-chip";
      if (vault.powerState === "frozen") {
        this.inspStatus.textContent = "FROZEN \xB7 OFFLINE";
        this.inspStatus.classList.add("frozen");
      } else if (vault.powerState === "battery") {
        this.inspStatus.textContent = "EMERGENCY BATTERY RESERVE";
        this.inspStatus.classList.add("battery");
      } else if (vault.shielded) {
        this.inspStatus.textContent = "FARADAY SHIELD ACTIVE";
        this.inspStatus.classList.add("shielded");
      } else {
        this.inspStatus.textContent = "MAIN GRID ONLINE";
        this.inspStatus.classList.add("online");
      }
      const integ = Math.round(vault.integrity);
      this.inspIntegrityVal.textContent = `${integ}%`;
      this.inspIntegrityFill.style.width = `${integ}%`;
      this.inspIntegrityFill.style.background = integ > 60 ? "#4ee39c" : integ > 35 ? "#ffbe4f" : "#ff5c6c";
      const bat = Math.round(vault.battery);
      this.inspBatteryVal.textContent = `${bat}%`;
      this.inspBatteryFill.style.width = `${bat}%`;
      this.inspBatteryFill.style.background = vault.powerState === "frozen" || bat < 35 ? "#ff5c6c" : vault.powerState === "battery" ? "#ffbe4f" : "#5ce6ff";
      this.costShield.textContent = `\u26A1 ${SHIELD_COST_ENERGY}`;
      this.btnShield.disabled = vault.powerState === "frozen" || vault.shielded || this.sim.resources.energy < SHIELD_COST_ENERGY;
      if (vault.powerState === "frozen") {
        this.labelRoutePower.textContent = "\u{1F50B} Emergency Reboot";
        this.costPower.textContent = `\u26A1 ${REBOOT_COST_ENERGY}`;
        this.btnRoutePower.disabled = this.sim.resources.energy < REBOOT_COST_ENERGY;
      } else {
        this.labelRoutePower.textContent = "\u26A1 Route Power";
        this.costPower.textContent = `\u26A1 ${POWER_ROUTE_COST_ENERGY}`;
        this.btnRoutePower.disabled = this.sim.resources.energy < POWER_ROUTE_COST_ENERGY || vault.powerState === "online" && vault.battery >= 98;
      }
      const hash = `${vault.id}:${vault.powerState}:${vault.upgrades.seeds},${vault.upgrades.knowledge},${vault.upgrades.microgrid}:${Math.floor(this.sim.resources.energy)},${Math.floor(this.sim.resources.water)},${Math.floor(this.sim.resources.archive)}`;
      if (this.lastRenderedNodeId !== vault.id || this.lastRenderedUpgradeHash !== hash) {
        this.lastRenderedNodeId = vault.id;
        this.lastRenderedUpgradeHash = hash;
        this.inspUpgrades.innerHTML = "";
        for (const spec of UPGRADE_SPECS) {
          const lv = vault.upgrades[spec.key];
          const isMax = lv >= 3;
          const cost = isMax ? null : spec.costs[lv - 1];
          const affordable = cost ? this.sim.canAfford(cost) && vault.powerState !== "frozen" : false;
          const card = document.createElement("div");
          card.className = "upgrade-card";
          card.innerHTML = `
          <div class="upgrade-top">
            <span class="upgrade-name">${spec.name}</span>
            <div class="level-pips">
              <span class="pip ${lv >= 1 ? "filled" : ""}"></span>
              <span class="pip ${lv >= 2 ? "filled" : ""}"></span>
              <span class="pip ${lv >= 3 ? "filled" : ""}"></span>
            </div>
          </div>
          <div class="upgrade-desc"><strong>${spec.workflowTag}:</strong> ${spec.description}</div>
          <div class="upgrade-footer">
            <div class="cost-tags">
              ${cost ? `<span class="val-energy">\u26A1${cost.energy}</span><span class="val-water">\u{1F4A7}${cost.water}</span><span class="val-archive">\u{1F4BE}${cost.archive}</span>` : `<span class="val-seeds">MAX FORTIFIED</span>`}
            </div>
            <button class="action-btn ${isMax ? "green" : ""}" ${!affordable || isMax ? "disabled" : ""}>
              ${isMax ? "Lv.3 Max" : `Upgrade Lv.${lv + 1}`}
            </button>
          </div>
        `;
          const btn = card.querySelector("button");
          if (btn && !isMax) {
            btn.addEventListener("click", () => {
              this.sim.upgradeVault(vault.id, spec.key);
            });
          }
          this.inspUpgrades.appendChild(card);
        }
      }
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    completedTutorial: false,
    runsCompleted: 0
  };
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const audio = new AudioSystem();
    const sim = new Simulation();
    try {
      const saved = await loadState("arctic_seed_save", DEFAULT_SAVE);
      if (saved && Number.isFinite(saved.highScore)) {
        sim.setHighScore(saved.highScore);
      }
    } catch {
    }
    const saveProgress = (score) => {
      const payload = {
        schemaVersion: 1,
        highScore: Math.max(sim.highScore, score),
        completedTutorial: !sim.tutorialEnabled,
        runsCompleted: 1
      };
      void saveState("arctic_seed_save", payload);
    };
    registerAutoSave(
      () => ({
        arctic_seed_save: {
          schemaVersion: 1,
          highScore: sim.highScore,
          completedTutorial: !sim.tutorialEnabled,
          runsCompleted: 1
        }
      }),
      { intervalMs: 15e3 }
    );
    const hud = new HudController(sim, audio, saveProgress);
    const mapScene = new MapScene();
    mapScene.bindSimulation(sim);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#07131f",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [mapScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          sim.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.setPaused(false);
        });
      }
    });
    const unlockOnce = () => {
      audio.unlockAndStartBgm();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    window.game = {
      get state() {
        const m = sim.getMetrics();
        return {
          screen: sim.screen,
          score: sim.score,
          lives: m.activeVaults,
          cycle: sim.cycle,
          maxCycles: MAX_CYCLES,
          phase: sim.phase,
          phaseTimer: Math.round(sim.phaseTimer * 10) / 10,
          victory: sim.victory,
          paused: sim.paused || sim.modalPaused,
          tutorialStep: sim.tutorialStep,
          selectedNodeId: sim.selectedNodeId,
          survivalPct: m.survivalPct,
          seedsPct: m.seedsPct,
          knowledgePct: m.knowledgePct,
          resources: { ...sim.resources },
          player: {
            activeVaults: m.activeVaults,
            frozenVaults: m.frozenVaults
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
        hud.dismissConceptModal();
      },
      start(withTutorial = true) {
        sim.startNewRun(withTutorial);
      },
      selectNode(nodeId) {
        sim.selectNode(nodeId);
      },
      dismissModal() {
        hud.dismissConceptModal();
      },
      advancePrep() {
        sim.advancePrep();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVVqZlRTSy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9kYXRhL2NvbnRlbnQudHMiLCAiLi4vc3JjL3NjZW5lcy9NYXBTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL0F1ZGlvU3lzdGVtLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3N5c3RlbXMvU2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE1BWF9DWUNMRVMgfSBmcm9tICcuL2RhdGEvY29udGVudCc7XG5pbXBvcnQgeyBNYXBTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01hcFNjZW5lJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL0F1ZGlvU3lzdGVtJztcbmltcG9ydCB7IFNpbXVsYXRpb24gfSBmcm9tICcuL3N5c3RlbXMvU2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IFNhdmVSZWNvcmQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVSZWNvcmQgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgY29tcGxldGVkVHV0b3JpYWw6IGZhbHNlLFxuICBydW5zQ29tcGxldGVkOiAwLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvU3lzdGVtKCk7XG4gIGNvbnN0IHNpbSA9IG5ldyBTaW11bGF0aW9uKCk7XG5cbiAgLy8gSHlkcmF0ZSBwZXJzaXN0ZW50IGhpZ2ggc2NvcmUgc2FmZWx5XG4gIHRyeSB7XG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZVJlY29yZD4oJ2FyY3RpY19zZWVkX3NhdmUnLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmIChzYXZlZCAmJiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuaGlnaFNjb3JlKSkge1xuICAgICAgc2ltLnNldEhpZ2hTY29yZShzYXZlZC5oaWdoU2NvcmUpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgY2xlYW5seSB0byBkZWZhdWx0XG4gIH1cblxuICBjb25zdCBzYXZlUHJvZ3Jlc3MgPSAoc2NvcmU6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IHBheWxvYWQ6IFNhdmVSZWNvcmQgPSB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heChzaW0uaGlnaFNjb3JlLCBzY29yZSksXG4gICAgICBjb21wbGV0ZWRUdXRvcmlhbDogIXNpbS50dXRvcmlhbEVuYWJsZWQsXG4gICAgICBydW5zQ29tcGxldGVkOiAxLFxuICAgIH07XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2FyY3RpY19zZWVkX3NhdmUnLCBwYXlsb2FkKTtcbiAgfTtcblxuICByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+ICh7XG4gICAgICBhcmN0aWNfc2VlZF9zYXZlOiB7XG4gICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgIGhpZ2hTY29yZTogc2ltLmhpZ2hTY29yZSxcbiAgICAgICAgY29tcGxldGVkVHV0b3JpYWw6ICFzaW0udHV0b3JpYWxFbmFibGVkLFxuICAgICAgICBydW5zQ29tcGxldGVkOiAxLFxuICAgICAgfSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDE1MDAwIH1cbiAgKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIGF1ZGlvLCBzYXZlUHJvZ3Jlc3MpO1xuXG4gIGNvbnN0IG1hcFNjZW5lID0gbmV3IE1hcFNjZW5lKCk7XG4gIG1hcFNjZW5lLmJpbmRTaW11bGF0aW9uKHNpbSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMzFmJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbbWFwU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB9KTtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIG9yIGtleSBpbnRlcmFjdGlvblxuICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICAvLyBFeHBvc2UgdHlwZWQgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmcgJiBwZi1wbGF5dGVzdFxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBtID0gc2ltLmdldE1ldHJpY3MoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNpbS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IG0uYWN0aXZlVmF1bHRzLFxuICAgICAgICBjeWNsZTogc2ltLmN5Y2xlLFxuICAgICAgICBtYXhDeWNsZXM6IE1BWF9DWUNMRVMsXG4gICAgICAgIHBoYXNlOiBzaW0ucGhhc2UsXG4gICAgICAgIHBoYXNlVGltZXI6IE1hdGgucm91bmQoc2ltLnBoYXNlVGltZXIgKiAxMCkgLyAxMCxcbiAgICAgICAgdmljdG9yeTogc2ltLnZpY3RvcnksXG4gICAgICAgIHBhdXNlZDogc2ltLnBhdXNlZCB8fCBzaW0ubW9kYWxQYXVzZWQsXG4gICAgICAgIHR1dG9yaWFsU3RlcDogc2ltLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgc2VsZWN0ZWROb2RlSWQ6IHNpbS5zZWxlY3RlZE5vZGVJZCxcbiAgICAgICAgc3Vydml2YWxQY3Q6IG0uc3Vydml2YWxQY3QsXG4gICAgICAgIHNlZWRzUGN0OiBtLnNlZWRzUGN0LFxuICAgICAgICBrbm93bGVkZ2VQY3Q6IG0ua25vd2xlZGdlUGN0LFxuICAgICAgICByZXNvdXJjZXM6IHsgLi4uc2ltLnJlc291cmNlcyB9LFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBhY3RpdmVWYXVsdHM6IG0uYWN0aXZlVmF1bHRzLFxuICAgICAgICAgIGZyb3plblZhdWx0czogbS5mcm96ZW5WYXVsdHMsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICBodWQuZGlzbWlzc0NvbmNlcHRNb2RhbCgpO1xuICAgIH0sXG4gICAgc3RhcnQod2l0aFR1dG9yaWFsID0gdHJ1ZSkge1xuICAgICAgc2ltLnN0YXJ0TmV3UnVuKHdpdGhUdXRvcmlhbCk7XG4gICAgfSxcbiAgICBzZWxlY3ROb2RlKG5vZGVJZDogc3RyaW5nIHwgbnVsbCkge1xuICAgICAgc2ltLnNlbGVjdE5vZGUobm9kZUlkKTtcbiAgICB9LFxuICAgIGRpc21pc3NNb2RhbCgpIHtcbiAgICAgIGh1ZC5kaXNtaXNzQ29uY2VwdE1vZGFsKCk7XG4gICAgfSxcbiAgICBhZHZhbmNlUHJlcCgpIHtcbiAgICAgIHNpbS5hZHZhbmNlUHJlcCgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBDb25jZXB0Q2FyZCxcbiAgRGlzYXN0ZXJFdmVudCxcbiAgR2xvc3NhcnlFbnRyeSxcbiAgTmV0d29ya0xpbmssXG4gIFVwZ3JhZGVTcGVjLFxuICBWYXVsdENvbmZpZyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUFYX0NZQ0xFUyA9IDg7XG5leHBvcnQgY29uc3QgUFJFUF9EVVJBVElPTiA9IDE2O1xuZXhwb3J0IGNvbnN0IFdBUk5JTkdfRFVSQVRJT04gPSAxMDtcbmV4cG9ydCBjb25zdCBJTVBBQ1RfRFVSQVRJT04gPSAxMjtcblxuZXhwb3J0IGNvbnN0IFNISUVMRF9DT1NUX0VORVJHWSA9IDE1O1xuZXhwb3J0IGNvbnN0IFBPV0VSX1JPVVRFX0NPU1RfRU5FUkdZID0gMTI7XG5leHBvcnQgY29uc3QgUkVCT09UX0NPU1RfRU5FUkdZID0gMjU7XG5cbmV4cG9ydCBjb25zdCBWQVVMVF9DT05GSUdTOiBWYXVsdENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdhcmN0aWMnLFxuICAgIG5hbWU6ICdBcmN0aWMgUGVybWFmcm9zdCBWYXVsdCcsXG4gICAgc2hvcnROYW1lOiAnQXJjdGljIFZhdWx0JyxcbiAgICByZWdpb246ICdQb2xhciBQZXJtYWZyb3N0IFpvbmUnLFxuICAgIHNwcml0ZUtleTogJ3ZhdWx0X2FyY3RpYycsXG4gICAgbng6IDAuNTI1LFxuICAgIG55OiAwLjIyNSxcbiAgICBhY2NlbnRDb2xvcjogMHg1Y2U2ZmYsXG4gICAgY2xpbWF0ZU5vdGU6ICdOYXR1cmFsbHkgc3ViLXplcm8gcGVybWFmcm9zdCBrZWVwcyBzZWVkcyBmcm96ZW4gZXZlbiBpZiBtYWluIHBvd2VyIGRyb3BzIGJyaWVmbHkuJyxcbiAgICBiYXNlSW5jb21lOiB7IGVuZXJneTogNywgd2F0ZXI6IDUsIGFyY2hpdmU6IDggfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29hc3RhbCcsXG4gICAgbmFtZTogJ1RlbXBlcmF0ZSBDb2FzdGFsIEFyY2hpdmUnLFxuICAgIHNob3J0TmFtZTogJ0NvYXN0YWwgQXJjaGl2ZScsXG4gICAgcmVnaW9uOiAnTm9ydGggQXRsYW50aWMgQ29hc3QnLFxuICAgIHNwcml0ZUtleTogJ3ZhdWx0X2NvYXN0YWwnLFxuICAgIG54OiAwLjIxNSxcbiAgICBueTogMC40MCxcbiAgICBhY2NlbnRDb2xvcjogMHg2MmQ5ZTgsXG4gICAgY2xpbWF0ZU5vdGU6ICdXYXZlLXBvd2VyIHR1cmJpbmVzIGFuZCBkZWVwIG9mZmxpbmUgc2VydmVyIHJhY2tzIHN0b3JlIG9wZW4tc291cmNlIGVuZ2luZWVyaW5nIG1hbnVhbHMuJyxcbiAgICBiYXNlSW5jb21lOiB7IGVuZXJneTogOCwgd2F0ZXI6IDYsIGFyY2hpdmU6IDkgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAndHJvcGljYWwnLFxuICAgIG5hbWU6ICdUcm9waWNhbCBBZ3JvLUNhY2hlJyxcbiAgICBzaG9ydE5hbWU6ICdUcm9waWNhbCBDYWNoZScsXG4gICAgcmVnaW9uOiAnRXF1YXRvcmlhbCBSYWluZm9yZXN0IEJlbHQnLFxuICAgIHNwcml0ZUtleTogJ3ZhdWx0X3Ryb3BpY2FsJyxcbiAgICBueDogMC4zMDUsXG4gICAgbnk6IDAuNzIsXG4gICAgYWNjZW50Q29sb3I6IDB4NGVlMzljLFxuICAgIGNsaW1hdGVOb3RlOiAnUmljaCBiaW9kaXZlcnNpdHkgZ3JlZW5ob3VzZSBhbmQgcmFpbndhdGVyIGNvbGxlY3RvcnMgcHJlc2VydmUgaGVhdC1hZGFwdGVkIGZvb2QgY3JvcHMuJyxcbiAgICBiYXNlSW5jb21lOiB7IGVuZXJneTogNiwgd2F0ZXI6IDksIGFyY2hpdmU6IDYgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVzZXJ0JyxcbiAgICBuYW1lOiAnRGVzZXJ0IFNvbGFyLVNlZWQgSHViJyxcbiAgICBzaG9ydE5hbWU6ICdEZXNlcnQgU29sYXIgSHViJyxcbiAgICByZWdpb246ICdTdWJ0cm9waWNhbCBTb2xhciBCZWx0JyxcbiAgICBzcHJpdGVLZXk6ICd2YXVsdF9kZXNlcnQnLFxuICAgIG54OiAwLjUzNSxcbiAgICBueTogMC41NyxcbiAgICBhY2NlbnRDb2xvcjogMHhmZmJlNGYsXG4gICAgY2xpbWF0ZU5vdGU6ICdIaWdoLWVmZmljaWVuY3kgc29sYXIgYXJyYXlzIGdlbmVyYXRlIHN1cnBsdXMgZW5lcmd5IGFuZCBzdG9yZSBkcm91Z2h0LWhhcmR5IGdyYWluIHNlZWRzLicsXG4gICAgYmFzZUluY29tZTogeyBlbmVyZ3k6IDEwLCB3YXRlcjogNCwgYXJjaGl2ZTogNiB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbHBpbmUnLFxuICAgIG5hbWU6ICdBbHBpbmUgTWljcm9ncmlkJyxcbiAgICBzaG9ydE5hbWU6ICdBbHBpbmUgTWljcm9ncmlkJyxcbiAgICByZWdpb246ICdIaWdoLUFsdGl0dWRlIE1vdW50YWluIFBsYXRlYXUnLFxuICAgIHNwcml0ZUtleTogJ3ZhdWx0X2FscGluZScsXG4gICAgbng6IDAuNzQ1LFxuICAgIG55OiAwLjQyLFxuICAgIGFjY2VudENvbG9yOiAweGI4OGNmZixcbiAgICBjbGltYXRlTm90ZTogJ1dpbmQgdHVyYmluZXMgYW5kIGdsYWNpYWwgaHlkcm8tcG93ZXIgcHJvdmlkZSBzdGVhZHkgZGVjZW50cmFsaXplZCBiYWNrdXAgZWxlY3RyaWNpdHkuJyxcbiAgICBiYXNlSW5jb21lOiB7IGVuZXJneTogOSwgd2F0ZXI6IDgsIGFyY2hpdmU6IDcgfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBORVRXT1JLX0xJTktTOiBOZXR3b3JrTGlua1tdID0gW1xuICB7IGZyb206ICdhcmN0aWMnLCB0bzogJ2NvYXN0YWwnIH0sXG4gIHsgZnJvbTogJ2FyY3RpYycsIHRvOiAnYWxwaW5lJyB9LFxuICB7IGZyb206ICdhcmN0aWMnLCB0bzogJ2Rlc2VydCcgfSxcbiAgeyBmcm9tOiAnY29hc3RhbCcsIHRvOiAndHJvcGljYWwnIH0sXG4gIHsgZnJvbTogJ2NvYXN0YWwnLCB0bzogJ2Rlc2VydCcgfSxcbiAgeyBmcm9tOiAndHJvcGljYWwnLCB0bzogJ2Rlc2VydCcgfSxcbiAgeyBmcm9tOiAnZGVzZXJ0JywgdG86ICdhbHBpbmUnIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERV9TUEVDUzogVXBncmFkZVNwZWNbXSA9IFtcbiAge1xuICAgIGtleTogJ3NlZWRzJyxcbiAgICBuYW1lOiAnQ3JvcCBHZW5ldGljIERpdmVyc2l0eScsXG4gICAgd29ya2Zsb3dUYWc6ICdTZWVkIFJlZHVuZGFuY3knLFxuICAgIGRlc2NyaXB0aW9uOiAnU3RvcmVzIGRpdmVyc2Ugc2VlZCB2YXJpZXRpZXMgYWNyb3NzIGNsaW1hdGVzIHNvIGJsaWdodCBvciB2b2xjYW5pYyBjb2xkIGNhbm5vdCB3aXBlIG91dCBjcm9wcy4nLFxuICAgIGNvc3RzOiBbXG4gICAgICB7IGVuZXJneTogMTAsIHdhdGVyOiAxMiwgYXJjaGl2ZTogOCB9LFxuICAgICAgeyBlbmVyZ3k6IDE2LCB3YXRlcjogMjAsIGFyY2hpdmU6IDE0IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGtleTogJ2tub3dsZWRnZScsXG4gICAgbmFtZTogJ09mZmxpbmUgS25vd2xlZGdlIENhY2hlJyxcbiAgICB3b3JrZmxvd1RhZzogJ0Fpci1HYXBwZWQgQmFja3VwJyxcbiAgICBkZXNjcmlwdGlvbjogJ0Rpc2Nvbm5lY3RlZCBmcm9tIHRoZSBpbnRlcm5ldCBzbyBzb2xhciBzdG9ybXMgb3Igb3V0YWdlcyBjYW5ub3QgZXJhc2UgbWVkaWNhbCBhbmQgZmFybWluZyBndWlkZXMuJyxcbiAgICBjb3N0czogW1xuICAgICAgeyBlbmVyZ3k6IDEwLCB3YXRlcjogNiwgYXJjaGl2ZTogMTQgfSxcbiAgICAgIHsgZW5lcmd5OiAxNiwgd2F0ZXI6IDEwLCBhcmNoaXZlOiAyMiB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdtaWNyb2dyaWQnLFxuICAgIG5hbWU6ICdNaWNyb2dyaWQgJiBCYXR0ZXJ5JyxcbiAgICB3b3JrZmxvd1RhZzogJ0xvY2FsIE1pY3JvZ3JpZCcsXG4gICAgZGVzY3JpcHRpb246ICdJbmRlcGVuZGVudCBzb2xhciwgd2luZCwgYW5kIGJhdHRlcnkgc3RvcmFnZSBzbG93cyBiYXR0ZXJ5IGRyYWluIGFuZCBib29zdHMgY3ljbGUgZW5lcmd5IG91dHB1dC4nLFxuICAgIGNvc3RzOiBbXG4gICAgICB7IGVuZXJneTogMTQsIHdhdGVyOiA4LCBhcmNoaXZlOiA2IH0sXG4gICAgICB7IGVuZXJneTogMjIsIHdhdGVyOiAxNCwgYXJjaGl2ZTogMTAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IERJU0FTVEVSX1NDSEVEVUxFOiBEaXNhc3RlckV2ZW50W10gPSBbXG4gIHtcbiAgICBjeWNsZTogMSxcbiAgICB0eXBlOiAnc29sYXJfc3Rvcm0nLFxuICAgIHRpdGxlOiAnU29sYXIgU3Rvcm0gKFBvbGFyIEZsYXJlKScsXG4gICAgdGFyZ2V0SWRzOiBbJ2FyY3RpYycsICdjb2FzdGFsJ10sXG4gICAgc2V2ZXJpdHk6IDEuMCxcbiAgICB3YXJuaW5nU3VtbWFyeTogJ0dlb21hZ25ldGljIHN1cmdlIGFwcHJvYWNoaW5nIG5vcnRoZXJuIGdyaWRzISBTaGllbGQgdmF1bHRzIG9yIHJvdXRlIGVtZXJnZW5jeSBwb3dlci4nLFxuICB9LFxuICB7XG4gICAgY3ljbGU6IDIsXG4gICAgdHlwZTogJ3ZvbGNhbmljX3dpbnRlcicsXG4gICAgdGl0bGU6ICdWb2xjYW5pYyBXaW50ZXIgKEFzaCBQbHVtZSknLFxuICAgIHRhcmdldElkczogWydhbHBpbmUnLCAndHJvcGljYWwnXSxcbiAgICBzZXZlcml0eTogMS4wNSxcbiAgICB3YXJuaW5nU3VtbWFyeTogJ1N0cmF0b3NwaGVyaWMgYXNoIGNsb3VkcyBibG9ja2luZyBzdW5saWdodCEgVXBncmFkZSBDcm9wIERpdmVyc2l0eSBvciBhY3RpdmF0ZSBUaGVybWFsIFNoaWVsZHMuJyxcbiAgfSxcbiAge1xuICAgIGN5Y2xlOiAzLFxuICAgIHR5cGU6ICdyZWdpb25hbF9kcm91Z2h0JyxcbiAgICB0aXRsZTogJ1JlZ2lvbmFsIERyb3VnaHQgJiBHcmlkIFN0cmFpbicsXG4gICAgdGFyZ2V0SWRzOiBbJ2Rlc2VydCcsICd0cm9waWNhbCddLFxuICAgIHNldmVyaXR5OiAxLjEsXG4gICAgd2FybmluZ1N1bW1hcnk6ICdTZXZlcmUgZHJ5IHNwZWxsIHN0cmFpbmluZyBjb29saW5nIHdhdGVyIGFuZCBwb3dlciBsaW5lcyBpbiBzb3V0aGVybiBodWJzIScsXG4gIH0sXG4gIHtcbiAgICBjeWNsZTogNCxcbiAgICB0eXBlOiAnc29sYXJfc3Rvcm0nLFxuICAgIHRpdGxlOiAnTWFqb3IgU29sYXIgU3Rvcm0nLFxuICAgIHRhcmdldElkczogWydjb2FzdGFsJywgJ2Rlc2VydCcsICdhcmN0aWMnXSxcbiAgICBzZXZlcml0eTogMS4yLFxuICAgIHdhcm5pbmdTdW1tYXJ5OiAnU3Ryb25nIGNvcm9uYWwgbWFzcyBlamVjdGlvbiEgVW5zaGllbGRlZCB2YXVsdHMgcmlzayBsb3NpbmcgbWFpbiBncmlkIHBvd2VyLicsXG4gIH0sXG4gIHtcbiAgICBjeWNsZTogNSxcbiAgICB0eXBlOiAndm9sY2FuaWNfd2ludGVyJyxcbiAgICB0aXRsZTogJ0RlZXAgVm9sY2FuaWMgV2ludGVyJyxcbiAgICB0YXJnZXRJZHM6IFsnYXJjdGljJywgJ2FscGluZScsICdjb2FzdGFsJ10sXG4gICAgc2V2ZXJpdHk6IDEuMjUsXG4gICAgd2FybmluZ1N1bW1hcnk6ICdHbG9iYWwgdGVtcGVyYXR1cmVzIGRyb3BwaW5nIGZhc3QhIFByb3RlY3Qgc2VlZCBkaXZlcnNpdHkgYW5kIGtlZXAgYmF0dGVyeSBoZWF0IG9ubGluZS4nLFxuICB9LFxuICB7XG4gICAgY3ljbGU6IDYsXG4gICAgdHlwZTogJ3JlZ2lvbmFsX2Ryb3VnaHQnLFxuICAgIHRpdGxlOiAnQ29udGluZW50YWwgTWVnYWRyb3VnaHQnLFxuICAgIHRhcmdldElkczogWydkZXNlcnQnLCAnYWxwaW5lJywgJ3Ryb3BpY2FsJ10sXG4gICAgc2V2ZXJpdHk6IDEuMyxcbiAgICB3YXJuaW5nU3VtbWFyeTogJ1dpZGVzcHJlYWQgd2F0ZXIgc2hvcnRhZ2UgYW5kIGdyaWQgYnJvd25vdXRzIGFjcm9zcyB0aHJlZSByZWdpb25zIScsXG4gIH0sXG4gIHtcbiAgICBjeWNsZTogNyxcbiAgICB0eXBlOiAnc29sYXJfc3Rvcm0nLFxuICAgIHRpdGxlOiAnRXh0cmVtZSBDYXJyaW5ndG9uLUNsYXNzIEZsYXJlJyxcbiAgICB0YXJnZXRJZHM6IFsnYXJjdGljJywgJ2NvYXN0YWwnLCAnZGVzZXJ0JywgJ2FscGluZSddLFxuICAgIHNldmVyaXR5OiAxLjQsXG4gICAgd2FybmluZ1N1bW1hcnk6ICdNYXNzaXZlIHBsYW5ldGFyeSBzb2xhciBzdG9ybSEgV2F0Y2ggRW1lcmdlbmN5IEJhdHRlcnkgYmFycyBjbG9zZWx5IGFuZCByb3V0ZSBwb3dlciEnLFxuICB9LFxuICB7XG4gICAgY3ljbGU6IDgsXG4gICAgdHlwZTogJ3ZvbGNhbmljX3dpbnRlcicsXG4gICAgdGl0bGU6ICdHbG9iYWwgQXNoIFdpbnRlciBGaW5hbGUnLFxuICAgIHRhcmdldElkczogWydhcmN0aWMnLCAnY29hc3RhbCcsICd0cm9waWNhbCcsICdkZXNlcnQnLCAnYWxwaW5lJ10sXG4gICAgc2V2ZXJpdHk6IDEuNDUsXG4gICAgd2FybmluZ1N1bW1hcnk6ICdGaW5hbCBzaG9jayBhY3Jvc3MgYWxsIGZpdmUgdmF1bHRzISBIb2xkIHRoZSBuZXR3b3JrIHRvZ2V0aGVyIHRvIHNlY3VyZSBodW1hbml0eVx1MjAxOXMgYmFja3VwLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9DQVJEUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdENhcmQ+ID0ge1xuICB3ZWxjb21lOiB7XG4gICAgaWQ6ICd3ZWxjb21lJyxcbiAgICBiYWRnZTogJ01JU1NJT04gQlJJRUZJTkcnLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgUmVzaWxpZW5jZSBBcmNoaXZpc3QhJyxcbiAgICBib2R5OiAnTW9kZXJuIHN1cHBseSBjaGFpbnMgY2FuIGJyZWFrIGR1cmluZyByYXJlIGRpc2FzdGVycy4gWW91ciBqb2IgaXMgdG8gZm9ydGlmeSA1IHJlZ2lvbmFsIGJhY2t1cCB2YXVsdHNcdTIwMTRwcm90ZWN0aW5nIGNyb3Agc2VlZHMsIG9mZmxpbmUgc2NpZW5jZSBsaWJyYXJpZXMsIGFuZCBsb2NhbCBwb3dlciBtaWNyb2dyaWRzIGFjcm9zcyA4IHBsYW5ldGFyeSBzaG9jayBjeWNsZXMuJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsIHNlZWQgdmF1bHRzIGxpa2UgdGhlIFN2YWxiYXJkIEdsb2JhbCBTZWVkIFZhdWx0IGluIHRoZSBBcmN0aWMgdXNlIG5hdHVyYWwgcGVybWFmcm9zdCAocGVybWFuZW50bHkgZnJvemVuIGdyb3VuZCkgYXMgYSBmYWlsLXNhZmUgZnJlZXplciBmb3Igb3ZlciBhIG1pbGxpb24gc2VlZCBzYW1wbGVzLicsXG4gIH0sXG4gIHNvbGFyX3N0b3JtOiB7XG4gICAgaWQ6ICdzb2xhcl9zdG9ybScsXG4gICAgYmFkZ2U6ICdESVNBU1RFUiBBTEVSVCcsXG4gICAgdGl0bGU6ICdTb2xhciBTdG9ybSAmIEZhcmFkYXkgU2hpZWxkaW5nJyxcbiAgICBib2R5OiAnQSBTb2xhciBTdG9ybSBzZW5kcyBjaGFyZ2VkIHBhcnRpY2xlcyBmcm9tIHRoZSBTdW4gdGhhdCBjYW4ga25vY2sgb3V0IGxvbmctZGlzdGFuY2UgcG93ZXIgZ3JpZHMuIFZhdWx0cyB0aGF0IGxvc2UgbWFpbiBwb3dlciBzd2l0Y2ggdG8gdGhlaXIgRW1lcmdlbmN5IEJhdHRlcnkgUmVzZXJ2ZS4gQWN0aXZhdGUgYSBGYXJhZGF5IFNoaWVsZCAobWV0YWwgcHJvdGVjdGl2ZSBjYXNpbmcpIHRvIGJsb2NrIHRoZSBzdXJnZSEnLFxuICAgIHJlYWxXb3JsZDogJ0Fpci1nYXBwZWQgb2ZmbGluZSBiYWNrdXBzIChzdG9yZWQgZGlzY29ubmVjdGVkIGZyb20gdGhlIGludGVybmV0IGluc2lkZSBzaGllbGRlZCBtZXRhbCBlbmNsb3N1cmVzKSBzdXJ2aXZlIGdlb21hZ25ldGljIHN0b3JtcyB0aGF0IGNvdWxkIGRpc3J1cHQgY2xvdWQgc2VydmVycy4nLFxuICB9LFxuICBiYXR0ZXJ5X3Jlc2VydmU6IHtcbiAgICBpZDogJ2JhdHRlcnlfcmVzZXJ2ZScsXG4gICAgYmFkZ2U6ICdDUklUSUNBTCBTWVNURU0nLFxuICAgIHRpdGxlOiAnRW1lcmdlbmN5IEJhdHRlcnkgUmVzZXJ2ZXMnLFxuICAgIGJvZHk6ICdBIHZhdWx0IGhhcyBsb3N0IG1haW4gZ3JpZCBwb3dlciEgSXRzIGFtYmVyIEVtZXJnZW5jeSBCYXR0ZXJ5IFJlc2VydmUgYmFyIGlzIG5vdyBjb3VudGluZyBkb3duLiBJZiB0aGUgYmF0dGVyeSBoaXRzIDAlLCB0aGUgdmF1bHQgZnJlZXplcyBhbmQgZ29lcyBvZmZsaW5lLiBTZWxlY3QgdGhlIHZhdWx0IGFuZCB0YXAgXCJSb3V0ZSBQb3dlclwiIHRvIHJlY2hhcmdlIGl0cyBiYXR0ZXJ5IScsXG4gICAgcmVhbFdvcmxkOiAnSG9zcGl0YWxzLCB3YXRlciBzdGF0aW9ucywgYW5kIHNlZWQgdmF1bHRzIHJlbHkgb24gbG9jYWwgYmF0dGVyeSBiYW5rcyBhbmQgYmFja3VwIG1pY3JvZ3JpZHMgdG8gYnJpZGdlIHRoZSBnYXAgdW50aWwgbWFpbiBwb3dlciBsaW5lcyBhcmUgcmVwYWlyZWQuJyxcbiAgfSxcbiAgdm9sY2FuaWNfd2ludGVyOiB7XG4gICAgaWQ6ICd2b2xjYW5pY193aW50ZXInLFxuICAgIGJhZGdlOiAnTkVXIERJU0FTVEVSJyxcbiAgICB0aXRsZTogJ1ZvbGNhbmljIFdpbnRlciAmIEdlbmV0aWMgRGl2ZXJzaXR5JyxcbiAgICBib2R5OiAnQSBtYXNzaXZlIHZvbGNhbmljIGVydXB0aW9uIGxpZnRzIGFzaCBoaWdoIGludG8gdGhlIHNreSwgZGltbWluZyBzdW5saWdodCBhbmQgZHJvcHBpbmcgdGVtcGVyYXR1cmVzLiBWYXVsdHMgd2l0aCB1cGdyYWRlZCBDcm9wIEdlbmV0aWMgRGl2ZXJzaXR5IHdpdGhzdGFuZCBjb2xkIGFuZCBsb3cgbGlnaHQgZmFyIGJldHRlci4nLFxuICAgIHJlYWxXb3JsZDogJ1N0b3JpbmcgbWFueSB2YXJpZXRpZXMgb2Ygd2hlYXQsIHJpY2UsIHBvdGF0b2VzLCBhbmQgbGVndW1lcyBhY3Jvc3MgZGlmZmVyZW50IGNsaW1hdGVzIChcIlNlZWQgUmVkdW5kYW5jeVwiKSBoZWxwcyBmYXJtZXJzIHJlcGxhbnQgcmVzaWxpZW50IGNyb3BzIGlmIHdlYXRoZXIgcGF0dGVybnMgc2hpZnQuJyxcbiAgfSxcbiAgcmVnaW9uYWxfZHJvdWdodDoge1xuICAgIGlkOiAncmVnaW9uYWxfZHJvdWdodCcsXG4gICAgYmFkZ2U6ICdORVcgRElTQVNURVInLFxuICAgIHRpdGxlOiAnUmVnaW9uYWwgRHJvdWdodCAmIExvY2FsIE1pY3JvZ3JpZHMnLFxuICAgIGJvZHk6ICdFeHRlbmRlZCBkcm91Z2h0cyByZWR1Y2UgY29vbGluZyB3YXRlciBhbmQgaHlkcm9lbGVjdHJpYyBwb3dlci4gRGVjZW50cmFsaXplZCBMb2NhbCBNaWNyb2dyaWRzIChzb2xhciwgd2luZCwgYW5kIHJhaW53YXRlciByZXNlcnZlcykga2VlcCByZWdpb25hbCBhcmNoaXZlcyBydW5uaW5nIGV2ZW4gd2hlbiBvdXRzaWRlIHV0aWxpdGllcyBmYWlsLicsXG4gICAgcmVhbFdvcmxkOiAnQ29tbXVuaXR5IG1pY3JvZ3JpZHMgY2FuIFwiaXNsYW5kXCIgdGhlbXNlbHZlc1x1MjAxNGRpc2Nvbm5lY3RpbmcgZnJvbSBhIGZhaWxpbmcgcmVnaW9uYWwgZ3JpZCBzbyBsb2NhbCBjbGluaWNzLCBwdW1wcywgYW5kIHNjaG9vbHMgc3RheSBwb3dlcmVkLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUkVTT1VSQ0VfVE9PTFRJUFM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGVuZXJneTogJ1x1MjZBMSBFbmVyZ3k6IEVsZWN0cmljaXR5IHByb2R1Y2VkIGJ5IHlvdXIgYWN0aXZlIHZhdWx0cyBlYWNoIGN5Y2xlLiBVc2VkIGZvciB1cGdyYWRlcywgRmFyYWRheSBTaGllbGRzLCBhbmQgcm91dGluZyBlbWVyZ2VuY3kgcG93ZXIgdG8gZHJhaW5pbmcgYmF0dGVyaWVzLicsXG4gIHdhdGVyOiAnXHVEODNEXHVEQ0E3IFdhdGVyOiBDbGVhbiB3YXRlciBmb3IgY3JvcCBudXJzZXJpZXMgYW5kIHRoZXJtYWwgY29vbGluZy4gVXNlZCB0byBleHBhbmQgQ3JvcCBHZW5ldGljIERpdmVyc2l0eSBhbmQgbG9jYWwgbWljcm9ncmlkcy4nLFxuICBhcmNoaXZlOiAnXHVEODNEXHVEQ0JFIEFyY2hpdmUgQ2FwYWNpdHk6IEhhcmRlbmVkIG9mZmxpbmUgc3RvcmFnZSBhbmQgaW5kZXhpbmcgYmFuZHdpZHRoLiBVc2VkIHRvIGJ1aWxkIEFpci1HYXBwZWQgT2ZmbGluZSBLbm93bGVkZ2UgQ2FjaGVzLicsXG4gIHJlc2lsaWVuY2U6ICdcdUQ4M0NcdURGMzEgR2xvYmFsIFN1cnZpdmFsOiBBdmVyYWdlIGludGVncml0eSBvZiBodW1hbml0eVx1MjAxOXMgZGlzdHJpYnV0ZWQgc2VlZHMgYW5kIG9mZmxpbmUga25vd2xlZGdlLiBLZWVwIHRoaXMgYXQgNTAlIG9yIGhpZ2hlciAoYW5kIGF0IGxlYXN0IDMgdmF1bHRzIGFjdGl2ZSkgdG8gc3VjY2VlZCEnLFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIHRlcm06ICdQZXJtYWZyb3N0JyxcbiAgICBkZWZpbml0aW9uOiAnR3JvdW5kIHRoYXQgc3RheXMgZnJvemVuIGFsbCB5ZWFyIHJvdW5kIGluIHBvbGFyIHJlZ2lvbnMsIHByb3ZpZGluZyBuYXR1cmFsIGJhY2t1cCBjb29saW5nIGZvciBBcmN0aWMgc2VlZCB2YXVsdHMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdNaWNyb2dyaWQnLFxuICAgIGRlZmluaXRpb246ICdBIHNtYWxsLCBsb2NhbCBlbmVyZ3kgc3lzdGVtIChzb2xhciBwYW5lbHMsIHdpbmQgdHVyYmluZXMsIGFuZCBiYXR0ZXJpZXMpIHRoYXQgY2FuIGtlZXAgcnVubmluZyBldmVuIGlmIHRoZSBtYWluIG5hdGlvbmFsIHBvd2VyIGdyaWQgZ29lcyBkb3duLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU29sYXIgU3Rvcm0nLFxuICAgIGRlZmluaXRpb246ICdBIGJ1cnN0IG9mIG1hZ25ldGljIGVuZXJneSBhbmQgY2hhcmdlZCBwYXJ0aWNsZXMgZnJvbSB0aGUgU3VuIHRoYXQgY2FuIGRpc3J1cHQgc2F0ZWxsaXRlcywgcmFkaW8gbGlua3MsIGFuZCBsb25nIHBvd2VyIGxpbmVzIG9uIEVhcnRoLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRmFyYWRheSBTaGllbGRpbmcnLFxuICAgIGRlZmluaXRpb246ICdBIGNvbmR1Y3RpdmUgbWV0YWwgZW5jbG9zdXJlIHRoYXQgYmxvY2tzIGVsZWN0cm9tYWduZXRpYyBzdXJnZXMgZnJvbSByZWFjaGluZyBzZW5zaXRpdmUgZWxlY3Ryb25pY3MgaW5zaWRlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnT2ZmbGluZSBLbm93bGVkZ2UgQ2FjaGUgKEFpci1HYXBwZWQgQmFja3VwKScsXG4gICAgZGVmaW5pdGlvbjogJ0FuIG9wZW4tc291cmNlIGRpZ2l0YWwgbGlicmFyeSBvZiBtZWRpY2luZSwgZmFybWluZywgYW5kIGVuZ2luZWVyaW5nIG1hbnVhbHMgc3RvcmVkIGNvbXBsZXRlbHkgZGlzY29ubmVjdGVkIGZyb20gdGhlIGludGVybmV0IHNvIG91dGFnZXMgY2Fubm90IHdpcGUgaXQuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDcm9wIEdlbmV0aWMgRGl2ZXJzaXR5IChTZWVkIFJlZHVuZGFuY3kpJyxcbiAgICBkZWZpbml0aW9uOiAnU2F2aW5nIG1hbnkgZGlmZmVyZW50IHZhcmlldGllcyBvZiBmb29kIGNyb3BzIGluIG11bHRpcGxlIHJlZ2lvbnMgc28gYSBzaW5nbGUgcGxhbnQgZGlzZWFzZSwgZHJvdWdodCwgb3IgY29sZCBzbmFwIGNhbm5vdCBkZXN0cm95IGh1bWFuaXR5XHUyMDE5cyBmb29kIHN1cHBseS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1ZvbGNhbmljIFdpbnRlcicsXG4gICAgZGVmaW5pdGlvbjogJ1RlbXBvcmFyeSBnbG9iYWwgY29vbGluZyBjYXVzZWQgd2hlbiBhIGh1Z2Ugdm9sY2FuaWMgZXJ1cHRpb24gcHV0cyByZWZsZWN0aXZlIGFzaCBhbmQgYWVyb3NvbHMgaW50byB0aGUgdXBwZXIgYXRtb3NwaGVyZSwgZGltbWluZyBzdW5saWdodC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VtZXJnZW5jeSBCYXR0ZXJ5IFJlc2VydmUnLFxuICAgIGRlZmluaXRpb246ICdPbi1zaXRlIGJhY2t1cCBwb3dlciB0aGF0IGtlZXBzIGNsaW1hdGUgY29udHJvbHMgYW5kIHNlcnZlcnMgYWxpdmUgZm9yIGEgbGltaXRlZCB0aW1lIGFmdGVyIG1haW4gcG93ZXIgZmFpbHMsIGdpdmluZyBhcmNoaXZpc3RzIHRpbWUgdG8gcm91dGUgZW1lcmdlbmN5IHBvd2VyLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IHsgdGFnOiBzdHJpbmc7IHRleHQ6IHN0cmluZyB9W10gPSBbXG4gIHtcbiAgICB0YWc6ICdTVEVQIDEgLyA0JyxcbiAgICB0ZXh0OiAnVGFwIHRoZSBnbG93aW5nIEFyY3RpYyBQZXJtYWZyb3N0IFZhdWx0IG9uIHRoZSBtYXAgdG8gaW5zcGVjdCBpdHMgYmF0dGVyeSBhbmQgYmFja3VwIHN5c3RlbXMuJyxcbiAgfSxcbiAge1xuICAgIHRhZzogJ1NURVAgMiAvIDQnLFxuICAgIHRleHQ6ICdGb3J0aWZ5IHRoZSB2YXVsdCEgVXBncmFkZSBcIk1pY3JvZ3JpZCAmIEJhdHRlcnlcIiBvciBhY3RpdmF0ZSBcIkZhcmFkYXkgU2hpZWxkXCIgaW4gdGhlIEluc3BlY3Rvci4nLFxuICB9LFxuICB7XG4gICAgdGFnOiAnU1RFUCAzIC8gNCcsXG4gICAgdGV4dDogJ0Vhcmx5IFdhcm5pbmcgUmFkYXIgYWN0aXZlISBUYXAgXCJOZXh0IFNjYW5cIiBvciB3YWl0IGZvciB0aGUgU29sYXIgU3Rvcm0gd2FybmluZ1x1MjAxNHNoaWVsZCBhbnkgdGFyZ2V0ZWQgdmF1bHQuJyxcbiAgfSxcbiAge1xuICAgIHRhZzogJ1NURVAgNCAvIDQnLFxuICAgIHRleHQ6ICdTb2xhciBTdG9ybSBoaXR0aW5nISBXYXRjaCBFbWVyZ2VuY3kgQmF0dGVyeSBiYXJzXHUyMDE0aWYgYW55IHZhdWx0IHR1cm5zIGFtYmVyLCBzZWxlY3QgaXQgYW5kIHRhcCBcIlJvdXRlIFBvd2VyXCIuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTkVUV09SS19MSU5LUywgVkFVTFRfQ09ORklHUyB9IGZyb20gJy4uL2RhdGEvY29udGVudCc7XG5pbXBvcnQgdHlwZSB7IFNpbXVsYXRpb24gfSBmcm9tICcuLi9zeXN0ZW1zL1NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBGbG9hdGluZ0NhbGxvdXQsIFZhdWx0U3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBOb2RlVmlzdWFsIHtcbiAgaWQ6IHN0cmluZztcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZ0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBuYW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBiYXJHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG59XG5cbmludGVyZmFjZSBQYWNrZXQge1xuICBmcm9tOiBzdHJpbmc7XG4gIHRvOiBzdHJpbmc7XG4gIHQ6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE1hcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBTaW11bGF0aW9uO1xuICBwcml2YXRlIG1hcEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxpbmtHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmFkYXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbm9kZVZpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgTm9kZVZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBwYWNrZXRzOiBQYWNrZXRbXSA9IFtdO1xuICBwcml2YXRlIHJhZGFyQW5nbGUgPSAwO1xuICBwcml2YXRlIG1hcFJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDEyODAsIGg6IDcyMCB9O1xuICBwcml2YXRlIHNub3dTZWVkczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgc3BlZWQ6IG51bWJlcjsgcjogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQhOiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uQ2FsbG91dEJvdW5kITogKGM6IEZsb2F0aW5nQ2FsbG91dCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ01hcFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU2ltdWxhdGlvbihzaW06IFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29ybGRfbWFwJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy93b3JsZF9uZXR3b3JrX21hcC5wbmcnKTtcbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBWQVVMVF9DT05GSUdTKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoY2ZnLnNwcml0ZUtleSwgYGFzc2V0cy9zcHJpdGVzLyR7Y2ZnLnNwcml0ZUtleX0ucG5nYCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm5vZGVWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5wYWNrZXRzID0gW107XG4gICAgdGhpcy5zbm93U2VlZHMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiA0OCB9LCAoKSA9PiAoe1xuICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICBzcGVlZDogMC4wOCArIE1hdGgucmFuZG9tKCkgKiAwLjE0LFxuICAgICAgcjogMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICB9KSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIG1hcCBpbWFnZVxuICAgIHRoaXMubWFwQmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd29ybGRfbWFwJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIE5ldHdvcmsgbGlua3MgJiBhbmltYXRlZCBkYXRhIHBhY2tldHMgbGF5ZXJcbiAgICB0aGlzLmxpbmtHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gRWFybHkgV2FybmluZyBSYWRhciBzd2VlcCBsYXllclxuICAgIHRoaXMucmFkYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gRGlzYXN0ZXIgd2VhdGhlci9zdG9ybSBGWCBsYXllclxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIC8vIENyZWF0ZSBpbnRlcmFjdGl2ZSB2YXVsdCBub2Rlc1xuICAgIGZvciAoY29uc3QgY2ZnIG9mIFZBVUxUX0NPTkZJR1MpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2KTtcbiAgICAgIGNvbnN0IHJpbmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgY2ZnLnNwcml0ZUtleSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIGNvbnN0IGJhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMzYsIGNmZy5zaG9ydE5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNlYWY3ZmYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNiwgMjAsIDM0LCAwLjg2KScsXG4gICAgICAgICAgcGFkZGluZzogeyBsZWZ0OiA2LCByaWdodDogNiwgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgICBjb25zdCBzdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgNTYsICdPTkxJTkUnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6ICcjNGVlMzljJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDYsIDIwLCAzNCwgMC44MiknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgbGVmdDogNCwgcmlnaHQ6IDQsIHRvcDogMSwgYm90dG9tOiAxIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgOCwgOTYsIDk2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICAgICAgdGhpcy5zaW0uc2VsZWN0Tm9kZShjZmcuaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmluZ0dmeCwgc3ByaXRlLCBiYXJHZngsIG5hbWVUZXh0LCBzdGF0dXNUZXh0LCBoaXRab25lXSk7XG4gICAgICB0aGlzLm5vZGVWaXN1YWxzLnNldChjZmcuaWQsIHtcbiAgICAgICAgaWQ6IGNmZy5pZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHJpbmdHZngsXG4gICAgICAgIG5hbWVUZXh0LFxuICAgICAgICBzdGF0dXNUZXh0LFxuICAgICAgICBiYXJHZngsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgZmxvd2luZyBlbmVyZ3kvZGF0YSBwYWNrZXRzIGFsb25nIG5ldHdvcmsgbGlua3NcbiAgICBmb3IgKGNvbnN0IGxpbmsgb2YgTkVUV09SS19MSU5LUykge1xuICAgICAgdGhpcy5wYWNrZXRzLnB1c2goeyBmcm9tOiBsaW5rLmZyb20sIHRvOiBsaW5rLnRvLCB0OiBNYXRoLnJhbmRvbSgpLCBzcGVlZDogMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjE0IH0pO1xuICAgICAgdGhpcy5wYWNrZXRzLnB1c2goeyBmcm9tOiBsaW5rLnRvLCB0bzogbGluay5mcm9tLCB0OiBNYXRoLnJhbmRvbSgpLCBzcGVlZDogMC4yICsgTWF0aC5yYW5kb20oKSAqIDAuMTQgfSk7XG4gICAgfVxuXG4gICAgLy8gVGFwIGVtcHR5IGJhY2tncm91bmQgdG8gZGVzZWxlY3Qgbm9kZSBjbGVhbmx5XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBjdXJyZW50bHlPdmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdFtdKSA9PiB7XG4gICAgICBpZiAoY3VycmVudGx5T3Zlci5sZW5ndGggPT09IDAgJiYgdGhpcy5zaW0gJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0Tm9kZShudWxsKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5vbkNhbGxvdXRCb3VuZCA9IChjOiBGbG9hdGluZ0NhbGxvdXQpID0+IHRoaXMuc3Bhd25DYWxsb3V0KGMpO1xuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0ub24oJ2NhbGxvdXQnLCB0aGlzLm9uQ2FsbG91dEJvdW5kKTtcbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICAgIHRoaXMuc2ltLm9mZignY2FsbG91dCcsIHRoaXMub25DYWxsb3V0Qm91bmQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXROb2RlUG9zaXRpb24obng6IG51bWJlciwgbnk6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMubWFwUmVjdC54ICsgbnggKiB0aGlzLm1hcFJlY3QudyxcbiAgICAgIHk6IHRoaXMubWFwUmVjdC55ICsgbnkgKiB0aGlzLm1hcFJlY3QuaCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsYXN0SW5zcGVjdG9yT3BlbiA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdyAmJiB3IDwgNzIwO1xuICAgIGNvbnN0IGluc3BlY3Rvck9wZW4gPSBCb29sZWFuKHRoaXMuc2ltICYmIHRoaXMuc2ltLnNlbGVjdGVkTm9kZUlkKTtcbiAgICB0aGlzLmxhc3RJbnNwZWN0b3JPcGVuID0gaW5zcGVjdG9yT3BlbjtcblxuICAgIC8vIFJlc2VydmUgY2xlYW4gc2FmZSBtYXJnaW5zIGZvciB0b3AgSFVELCBiYW5uZXIsIGFuZCBvcGVuIGluc3BlY3RvclxuICAgIGNvbnN0IHRvcFJlc2VydmUgPSBpc1BvcnRyYWl0ID8gMjQ4IDogMTA4O1xuICAgIGNvbnN0IGJvdHRvbVJlc2VydmUgPSBpc1BvcnRyYWl0ID8gKGluc3BlY3Rvck9wZW4gPyBoICogMC40NSA6IDM0KSA6IDI4O1xuICAgIGNvbnN0IHJpZ2h0UmVzZXJ2ZSA9ICFpc1BvcnRyYWl0ICYmIGluc3BlY3Rvck9wZW4gPyAzNTYgOiAyNDtcbiAgICBjb25zdCBsZWZ0UmVzZXJ2ZSA9IDI0O1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI4MCwgdyAtIGxlZnRSZXNlcnZlIC0gcmlnaHRSZXNlcnZlKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxOTAsIGggLSB0b3BSZXNlcnZlIC0gYm90dG9tUmVzZXJ2ZSk7XG5cbiAgICBjb25zdCBtYXBBc3BlY3QgPSBpc1BvcnRyYWl0ID8gMS4zNSA6IDIuMDtcbiAgICBsZXQgbm9kZVcgPSBhdmFpbFc7XG4gICAgbGV0IG5vZGVIID0gbm9kZVcgLyBtYXBBc3BlY3Q7XG4gICAgaWYgKG5vZGVIID4gYXZhaWxIKSB7XG4gICAgICBub2RlSCA9IGF2YWlsSDtcbiAgICAgIG5vZGVXID0gbm9kZUggKiBtYXBBc3BlY3Q7XG4gICAgfVxuXG4gICAgY29uc3QgY2VudGVyWCA9IGxlZnRSZXNlcnZlICsgYXZhaWxXICogMC41O1xuICAgIGNvbnN0IGNlbnRlclkgPSB0b3BSZXNlcnZlICsgYXZhaWxIICogMC41O1xuXG4gICAgLy8gQ292ZXIgZnVsbCBjYW52YXMgc3VidGx5IHdpdGggd29ybGQgbWFwIGJhY2tncm91bmRcbiAgICB0aGlzLm1hcEJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMubWFwQmcuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICB0aGlzLm1hcFJlY3QgPSB7XG4gICAgICB4OiBjZW50ZXJYIC0gbm9kZVcgKiAwLjUsXG4gICAgICB5OiBjZW50ZXJZIC0gbm9kZUggKiAwLjUsXG4gICAgICB3OiBub2RlVyxcbiAgICAgIGg6IG5vZGVILFxuICAgIH07XG5cbiAgICBjb25zdCBub2RlU2NhbGUgPSBpc1BvcnRyYWl0XG4gICAgICA/IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKGF2YWlsVywgYXZhaWxIKSAvIDUyMCwgMC40OCwgMC43MilcbiAgICAgIDogUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpIC8gNjIwLCAwLjU4LCAxLjApO1xuICAgIGZvciAoY29uc3QgY2ZnIG9mIFZBVUxUX0NPTkZJR1MpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KGNmZy5pZCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldE5vZGVQb3NpdGlvbihjZmcubngsIGNmZy5ueSk7XG4gICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKDAuMjQgKiBub2RlU2NhbGUpO1xuICAgICAgdmlzLm5hbWVUZXh0LnNldEZvbnRTaXplKGlzUG9ydHJhaXQgPyAnMTBweCcgOiAnMTNweCcpO1xuICAgICAgdmlzLm5hbWVUZXh0LnNldFBvc2l0aW9uKDAsIDMxICogbm9kZVNjYWxlKTtcbiAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFBvc2l0aW9uKDAsIDQ4ICogbm9kZVNjYWxlKTtcbiAgICAgIHZpcy5oaXRab25lLnNldFNpemUoTWF0aC5tYXgoNjQsIDkyICogbm9kZVNjYWxlKSwgTWF0aC5tYXgoNjQsIDkyICogbm9kZVNjYWxlKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhbGxvdXQoY2FsbG91dDogRmxvYXRpbmdDYWxsb3V0KTogdm9pZCB7XG4gICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQoY2FsbG91dC5ub2RlSWQpO1xuICAgIGlmICghdmlzKSByZXR1cm47XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHZpcy5jb250YWluZXIueCwgdmlzLmNvbnRhaW5lci55IC0gNDIsIGNhbGxvdXQudGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogY2FsbG91dC5jb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTAxYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogdHh0LnkgLSAzOCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDE0NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICAgIGNvbnN0IGluc3BlY3Rvck9wZW4gPSBCb29sZWFuKHRoaXMuc2ltLnNlbGVjdGVkTm9kZUlkKTtcbiAgICAgIGlmIChpbnNwZWN0b3JPcGVuICE9PSB0aGlzLmxhc3RJbnNwZWN0b3JPcGVuKSB7XG4gICAgICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJhZGFyQW5nbGUgPSAodGhpcy5yYWRhckFuZ2xlICsgZHQgKiAodGhpcy5zaW0/LnBoYXNlID09PSAnd2FybmluZycgPyAyLjQgOiAwLjc1KSkgJSAoTWF0aC5QSSAqIDIpO1xuXG4gICAgdGhpcy5kcmF3TGlua3NBbmRQYWNrZXRzKGR0KTtcbiAgICB0aGlzLmRyYXdSYWRhclN3ZWVwKCk7XG4gICAgdGhpcy5kcmF3Tm9kZXMoKTtcbiAgICB0aGlzLmRyYXdEaXNhc3RlckZ4KGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xpbmtzQW5kUGFja2V0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5saW5rR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuXG4gICAgY29uc3QgaXNTdG9ybSA9IHRoaXMuc2ltLnBoYXNlID09PSAnaW1wYWN0JyAmJiB0aGlzLnNpbS5jdXJyZW50RGlzYXN0ZXI/LnR5cGUgPT09ICdzb2xhcl9zdG9ybSc7XG5cbiAgICBmb3IgKGNvbnN0IGxpbmsgb2YgTkVUV09SS19MSU5LUykge1xuICAgICAgY29uc3QgYSA9IHRoaXMuc2ltLmdldFZhdWx0KGxpbmsuZnJvbSk7XG4gICAgICBjb25zdCBiID0gdGhpcy5zaW0uZ2V0VmF1bHQobGluay50byk7XG4gICAgICBpZiAoIWEgfHwgIWIpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcGEgPSB0aGlzLmdldE5vZGVQb3NpdGlvbihhLm54LCBhLm55KTtcbiAgICAgIGNvbnN0IHBiID0gdGhpcy5nZXROb2RlUG9zaXRpb24oYi5ueCwgYi5ueSk7XG5cbiAgICAgIGNvbnN0IGZyb3plbiA9IGEucG93ZXJTdGF0ZSA9PT0gJ2Zyb3plbicgfHwgYi5wb3dlclN0YXRlID09PSAnZnJvemVuJztcbiAgICAgIGNvbnN0IHN0cmFpbmVkID0gYS5wb3dlclN0YXRlID09PSAnYmF0dGVyeScgfHwgYi5wb3dlclN0YXRlID09PSAnYmF0dGVyeScgfHwgaXNTdG9ybTtcblxuICAgICAgY29uc3QgY29sb3IgPSBmcm96ZW4gPyAweGZmNWM2YyA6IHN0cmFpbmVkID8gMHhmZmJlNGYgOiAweDQ1ZDhmNTtcbiAgICAgIGNvbnN0IGFscGhhID0gZnJvemVuID8gMC4yNSA6IHN0cmFpbmVkID8gMC41NSA6IDAuNDI7XG5cbiAgICAgIHRoaXMubGlua0dmeC5saW5lU3R5bGUoMi4yLCBjb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5saW5rR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5saW5rR2Z4Lm1vdmVUbyhwYS54LCBwYS55KTtcbiAgICAgIHRoaXMubGlua0dmeC5saW5lVG8ocGIueCwgcGIueSk7XG4gICAgICB0aGlzLmxpbmtHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgcGFja2V0cyBhbG9uZyBhY3RpdmUgbGlua3NcbiAgICBmb3IgKGNvbnN0IHBrdCBvZiB0aGlzLnBhY2tldHMpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnNpbS5nZXRWYXVsdChwa3QuZnJvbSk7XG4gICAgICBjb25zdCBiID0gdGhpcy5zaW0uZ2V0VmF1bHQocGt0LnRvKTtcbiAgICAgIGlmICghYSB8fCAhYikgY29udGludWU7XG4gICAgICBpZiAoYS5wb3dlclN0YXRlID09PSAnZnJvemVuJyB8fCBiLnBvd2VyU3RhdGUgPT09ICdmcm96ZW4nKSBjb250aW51ZTtcblxuICAgICAgcGt0LnQgPSAocGt0LnQgKyBwa3Quc3BlZWQgKiBkdCkgJSAxO1xuICAgICAgY29uc3QgcGEgPSB0aGlzLmdldE5vZGVQb3NpdGlvbihhLm54LCBhLm55KTtcbiAgICAgIGNvbnN0IHBiID0gdGhpcy5nZXROb2RlUG9zaXRpb24oYi5ueCwgYi5ueSk7XG4gICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKHBhLngsIHBiLngsIHBrdC50KTtcbiAgICAgIGNvbnN0IHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocGEueSwgcGIueSwgcGt0LnQpO1xuXG4gICAgICB0aGlzLmxpbmtHZnguZmlsbFN0eWxlKDB4OWNmNGZmLCAwLjkpO1xuICAgICAgdGhpcy5saW5rR2Z4LmZpbGxDaXJjbGUoeCwgeSwgMy4yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSYWRhclN3ZWVwKCk6IHZvaWQge1xuICAgIHRoaXMucmFkYXJHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG5cbiAgICBjb25zdCBjeCA9IHRoaXMubWFwUmVjdC54ICsgdGhpcy5tYXBSZWN0LncgKiAwLjUyNTtcbiAgICBjb25zdCBjeSA9IHRoaXMubWFwUmVjdC55ICsgdGhpcy5tYXBSZWN0LmggKiAwLjQ1O1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KHRoaXMubWFwUmVjdC53LCB0aGlzLm1hcFJlY3QuaCkgKiAwLjU4O1xuXG4gICAgY29uc3QgaXNXYXJuaW5nID0gdGhpcy5zaW0ucGhhc2UgPT09ICd3YXJuaW5nJztcbiAgICBjb25zdCBpc0ltcGFjdCA9IHRoaXMuc2ltLnBoYXNlID09PSAnaW1wYWN0JztcbiAgICBjb25zdCBzd2VlcENvbG9yID0gaXNJbXBhY3QgPyAweGZmNWM2YyA6IGlzV2FybmluZyA/IDB4ZmZiZTRmIDogMHg1Y2U2ZmY7XG4gICAgY29uc3Qgc3dlZXBBbHBoYSA9IGlzV2FybmluZyB8fCBpc0ltcGFjdCA/IDAuMTYgOiAwLjA2O1xuXG4gICAgLy8gU3VidGxlIGNvbmNlbnRyaWMgcG9sYXIgcmFuZ2UgcmluZ3NcbiAgICB0aGlzLnJhZGFyR2Z4LmxpbmVTdHlsZSgxLCBzd2VlcENvbG9yLCBpc1dhcm5pbmcgPyAwLjI0IDogMC4xKTtcbiAgICB0aGlzLnJhZGFyR2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIHJhZGl1cyAqIDAuMzUpO1xuICAgIHRoaXMucmFkYXJHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcmFkaXVzICogMC43KTtcblxuICAgIC8vIFN3ZWVwaW5nIHJhZGFyIGNvbmVcbiAgICB0aGlzLnJhZGFyR2Z4LmZpbGxTdHlsZShzd2VlcENvbG9yLCBzd2VlcEFscGhhKTtcbiAgICB0aGlzLnJhZGFyR2Z4LnNsaWNlKGN4LCBjeSwgcmFkaXVzLCB0aGlzLnJhZGFyQW5nbGUgLSAwLjM4LCB0aGlzLnJhZGFyQW5nbGUsIGZhbHNlKTtcbiAgICB0aGlzLnJhZGFyR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAvLyBMZWFkaW5nIHJhZGFyIGJlYW0gbGluZVxuICAgIHRoaXMucmFkYXJHZngubGluZVN0eWxlKDIsIHN3ZWVwQ29sb3IsIGlzV2FybmluZyA/IDAuNjUgOiAwLjI0KTtcbiAgICB0aGlzLnJhZGFyR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucmFkYXJHZngubW92ZVRvKGN4LCBjeSk7XG4gICAgdGhpcy5yYWRhckdmeC5saW5lVG8oY3ggKyBNYXRoLmNvcyh0aGlzLnJhZGFyQW5nbGUpICogcmFkaXVzLCBjeSArIE1hdGguc2luKHRoaXMucmFkYXJBbmdsZSkgKiByYWRpdXMpO1xuICAgIHRoaXMucmFkYXJHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gUHVsc2luZyB3YXJuaW5nIHRhcmdldCByaW5ncyBhcm91bmQgdGhyZWF0ZW5lZCB2YXVsdHNcbiAgICBpZiAoaXNXYXJuaW5nIHx8IGlzSW1wYWN0KSB7XG4gICAgICBjb25zdCBwdWxzZSA9IChNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkVGltZSAqIDcpICsgMSkgKiAwLjU7XG4gICAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy5zaW0udmF1bHRzKSB7XG4gICAgICAgIGlmICghdi50YXJnZXRlZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Tm9kZVBvc2l0aW9uKHYubngsIHYubnkpO1xuICAgICAgICBjb25zdCByID0gNDIgKyBwdWxzZSAqIDE4O1xuICAgICAgICB0aGlzLnJhZGFyR2Z4LmxpbmVTdHlsZSgyLjUsIGlzSW1wYWN0ID8gMHhmZjVjNmMgOiAweGZmYmU0ZiwgMC44NSAtIHB1bHNlICogMC40KTtcbiAgICAgICAgdGhpcy5yYWRhckdmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCByKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdOb2RlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG4gICAgY29uc3QgcHVsc2UgPSAoTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZFRpbWUgKiA1KSArIDEpICogMC41O1xuXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMuc2ltLnZhdWx0cykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQodi5pZCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG4gICAgICB0aGlzLmRyYXdTaW5nbGVOb2RlKHYsIHZpcywgcHVsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NpbmdsZU5vZGUodjogVmF1bHRTdGF0ZSwgdmlzOiBOb2RlVmlzdWFsLCBwdWxzZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHZpcy5yaW5nR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNpbS5zZWxlY3RlZE5vZGVJZCA9PT0gdi5pZDtcbiAgICBjb25zdCBpc1R1dEhpZ2hsaWdodCA9XG4gICAgICB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgdGhpcy5zaW0udHV0b3JpYWxFbmFibGVkICYmXG4gICAgICB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPT09IDAgJiZcbiAgICAgIHYuaWQgPT09ICdhcmN0aWMnO1xuXG4gICAgLy8gQmFzZSBiYWNraW5nIGRpc2NcbiAgICBnLmZpbGxTdHlsZSgweDA2MTYyNiwgMC44Mik7XG4gICAgZy5maWxsQ2lyY2xlKDAsIDAsIDM0KTtcblxuICAgIC8vIE91dGVyIGludGVncml0eSByaW5nXG4gICAgY29uc3QgcmluZ0NvbG9yID1cbiAgICAgIHYucG93ZXJTdGF0ZSA9PT0gJ2Zyb3plbidcbiAgICAgICAgPyAweGZmNWM2Y1xuICAgICAgICA6IHYucG93ZXJTdGF0ZSA9PT0gJ2JhdHRlcnknXG4gICAgICAgICAgPyAweGZmYmU0ZlxuICAgICAgICAgIDogdi5zaGllbGRlZFxuICAgICAgICAgICAgPyAweDVjZTZmZlxuICAgICAgICAgICAgOiAweDRlZTM5YztcblxuICAgIGcubGluZVN0eWxlKGlzU2VsZWN0ZWQgPyA0IDogMi41LCByaW5nQ29sb3IsIDAuOTUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDM1KTtcblxuICAgIC8vIEZhcmFkYXkgU2hpZWxkIGhleGFnb25hbCBhdXJhXG4gICAgaWYgKHYuc2hpZWxkZWQpIHtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHg1Y2U2ZmYsIDAuODUpO1xuICAgICAgZy5maWxsU3R5bGUoMHg1Y2U2ZmYsIDAuMTQpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAvIDMpICogaSAtIE1hdGguUEkgLyA2O1xuICAgICAgICBjb25zdCBoeCA9IE1hdGguY29zKGEpICogNDM7XG4gICAgICAgIGNvbnN0IGh5ID0gTWF0aC5zaW4oYSkgKiA0MztcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKGh4LCBoeSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8oaHgsIGh5KTtcbiAgICAgIH1cbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBTZWxlY3Rpb24gb3IgdHV0b3JpYWwgcHVsc2UgcmluZ1xuICAgIGlmIChpc1NlbGVjdGVkIHx8IGlzVHV0SGlnaGxpZ2h0KSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjYgKyBwdWxzZSAqIDAuNCk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSgwLCAwLCA0NCArIHB1bHNlICogNik7XG4gICAgfVxuXG4gICAgLy8gVGludCBzcHJpdGUgc3VidGx5IGlmIGZyb3plbiBvciBvbiBiYXR0ZXJ5XG4gICAgaWYgKHYucG93ZXJTdGF0ZSA9PT0gJ2Zyb3plbicpIHtcbiAgICAgIHZpcy5zcHJpdGUuc2V0VGludCgweDdjYTZkNikuc2V0QWxwaGEoMC43NSk7XG4gICAgfSBlbHNlIGlmICh2LnBvd2VyU3RhdGUgPT09ICdiYXR0ZXJ5Jykge1xuICAgICAgdmlzLnNwcml0ZS5zZXRUaW50KDB4ZmZkZjk5KS5zZXRBbHBoYSgxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdmlzLnNwcml0ZS5jbGVhclRpbnQoKS5zZXRBbHBoYSgxKTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBFbWVyZ2VuY3kgQmF0dGVyeSBSZXNlcnZlIGJhciByaWdodCBiZWxvdyB0aGUgbm9kZVxuICAgIGNvbnN0IGJnID0gdmlzLmJhckdmeDtcbiAgICBiZy5jbGVhcigpO1xuICAgIGNvbnN0IGJhclcgPSA1ODtcbiAgICBjb25zdCBiYXJIID0gNjtcbiAgICBjb25zdCBiYXJZID0gLTQ0O1xuXG4gICAgYmcuZmlsbFN0eWxlKDB4MDUxMTFkLCAwLjkpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtYmFyVyAvIDIgLSAxLCBiYXJZIC0gMSwgYmFyVyArIDIsIGJhckggKyAyLCAzKTtcblxuICAgIGNvbnN0IGJhdFBjdCA9IFBoYXNlci5NYXRoLkNsYW1wKHYuYmF0dGVyeSAvIDEwMCwgMCwgMSk7XG4gICAgY29uc3QgYmF0Q29sb3IgPVxuICAgICAgdi5wb3dlclN0YXRlID09PSAnZnJvemVuJ1xuICAgICAgICA/IDB4ZmY1YzZjXG4gICAgICAgIDogdi5wb3dlclN0YXRlID09PSAnYmF0dGVyeSdcbiAgICAgICAgICA/IGJhdFBjdCA8IDAuMzVcbiAgICAgICAgICAgID8gMHhmZjVjNmNcbiAgICAgICAgICAgIDogMHhmZmJlNGZcbiAgICAgICAgICA6IDB4NGVlMzljO1xuXG4gICAgYmcuZmlsbFN0eWxlKGJhdENvbG9yLCAwLjk1KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLWJhclcgLyAyLCBiYXJZLCBNYXRoLm1heCgyLCBiYXJXICogYmF0UGN0KSwgYmFySCwgMik7XG5cbiAgICAvLyBVcGdyYWRlIHBpcHMgYWJvdmUgYmF0dGVyeSBiYXIgKDMgc21hbGwgZG90cyBmb3IgdG90YWwgZm9ydGlmaWNhdGlvbilcbiAgICBjb25zdCB0b3RhbEx2ID0gdi51cGdyYWRlcy5zZWVkcyArIHYudXBncmFkZXMua25vd2xlZGdlICsgdi51cGdyYWRlcy5taWNyb2dyaWQgLSAzOyAvLyAwLi42XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGJnLmZpbGxTdHlsZShpIDwgdG90YWxMdiA/IDB4NWNlNmZmIDogMHgyNjQ4NjMsIDAuOSk7XG4gICAgICBiZy5maWxsQ2lyY2xlKC0yMCArIGkgKiA4LCBiYXJZIC0gNiwgMi4zKTtcbiAgICB9XG5cbiAgICAvLyBTdGF0dXMgbGFiZWxcbiAgICBpZiAodi5wb3dlclN0YXRlID09PSAnZnJvemVuJykge1xuICAgICAgdmlzLnN0YXR1c1RleHQuc2V0VGV4dCgnRlJPWkVOIScpLnNldENvbG9yKCcjZmY1YzZjJyk7XG4gICAgfSBlbHNlIGlmICh2LnBvd2VyU3RhdGUgPT09ICdiYXR0ZXJ5Jykge1xuICAgICAgdmlzLnN0YXR1c1RleHQuc2V0VGV4dChgQkFUICR7TWF0aC5jZWlsKHYuYmF0dGVyeSl9JWApLnNldENvbG9yKHYuYmF0dGVyeSA8IDM1ID8gJyNmZjVjNmMnIDogJyNmZmJlNGYnKTtcbiAgICB9IGVsc2UgaWYgKHYuc2hpZWxkZWQpIHtcbiAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQoJ1NISUVMREVEJykuc2V0Q29sb3IoJyM1Y2U2ZmYnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdmlzLnN0YXR1c1RleHQuc2V0VGV4dChgT0sgJHtNYXRoLnJvdW5kKHYuaW50ZWdyaXR5KX0lYCkuc2V0Q29sb3IoJyM0ZWUzOWMnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEaXNhc3RlckZ4KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnNpbSB8fCB0aGlzLnNpbS5waGFzZSAhPT0gJ2ltcGFjdCcgfHwgIXRoaXMuc2ltLmN1cnJlbnREaXNhc3RlcikgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHR5cGUgPSB0aGlzLnNpbS5jdXJyZW50RGlzYXN0ZXIudHlwZTtcblxuICAgIGlmICh0eXBlID09PSAnc29sYXJfc3Rvcm0nKSB7XG4gICAgICAvLyBHb2xkZW4tbWFnZW50YSBnZW9tYWduZXRpYyBhdXJvcmEgc2hpbW1lciBhY3Jvc3MgdG9wICsgdGFyZ2V0IGFyY3NcbiAgICAgIGNvbnN0IGZsaWNrZXIgPSAwLjA4ICsgTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZFRpbWUgKiA5KSkgKiAwLjA4O1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZmFhMzMsIGZsaWNrZXIpO1xuICAgICAgdGhpcy5meEdmeC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgICAgZm9yIChjb25zdCB2IG9mIHRoaXMuc2ltLnZhdWx0cykge1xuICAgICAgICBpZiAoIXYudGFyZ2V0ZWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLmdldE5vZGVQb3NpdGlvbih2Lm54LCB2Lm55KTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMiwgMHhmZmQyNjYsIDAuNyk7XG4gICAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZngubW92ZVRvKHBvcy54LCAwKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8ocG9zLnggKyBNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkVGltZSAqIDIyICsgcG9zLngpICogMTQsIHBvcy55ICogMC41KTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8ocG9zLngsIHBvcy55IC0gMzYpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICd2b2xjYW5pY193aW50ZXInKSB7XG4gICAgICAvLyBEaW0gc2xhdGUgYXNoIHZlaWwgKyBkcmlmdGluZyBmcm9zdC9hc2ggZmxha2VzXG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweDFiMmQ0MiwgMC4yNCk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhkOWYwZmYsIDAuNTUpO1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc25vd1NlZWRzKSB7XG4gICAgICAgIHMueSA9IChzLnkgKyBzLnNwZWVkICogZHQpICUgMTtcbiAgICAgICAgcy54ID0gKHMueCArIDAuMDMgKiBkdCkgJSAxO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocy54ICogdywgcy55ICogaCwgcy5yKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdyZWdpb25hbF9kcm91Z2h0Jykge1xuICAgICAgLy8gV2FybSBhbWJlciBoZWF0IHNoaW1tZXIgb3ZlciB0YXJnZXRlZCB2YXVsdHNcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZDk3YTI2LCAwLjEyKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgICBjb25zdCB3YXZlID0gKHRoaXMuc2ltLmVsYXBzZWRUaW1lICogNDIpICUgNjA7XG4gICAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy5zaW0udmF1bHRzKSB7XG4gICAgICAgIGlmICghdi50YXJnZXRlZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Tm9kZVBvc2l0aW9uKHYubngsIHYubnkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCAweGZmOWY0MywgMC40NSAqICgxIC0gd2F2ZSAvIDYwKSk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgMzAgKyB3YXZlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICd1cGdyYWRlJ1xuICB8ICdyYWRhcidcbiAgfCAnYWxhcm0nXG4gIHwgJ3NoaWVsZCdcbiAgfCAncG93ZXInXG4gIHwgJ3N0b3JtJ1xuICB8ICdjbGVhcidcbiAgfCAnZnJlZXplJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYXJjdGljX2FtYmllbnQubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHVwZ3JhZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3VwZ3JhZGUud2F2JyxcbiAgcmFkYXI6ICdhc3NldHMvYXVkaW8vc2Z4X3JhZGFyLndhdicsXG4gIGFsYXJtOiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGFybS53YXYnLFxuICBzaGllbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZC53YXYnLFxuICBwb3dlcjogJ2Fzc2V0cy9hdWRpby9zZnhfcG93ZXJfcm91dGUud2F2JyxcbiAgc3Rvcm06ICdhc3NldHMvYXVkaW8vc2Z4X3N0b3JtX2hpdC53YXYnLFxuICBjbGVhcjogJ2Fzc2V0cy9hdWRpby9zZnhfY3ljbGVfY2xlYXIud2F2JyxcbiAgZnJlZXplOiAnYXNzZXRzL2F1ZGlvL3NmeF9mcmVlemUud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb1N5c3RlbSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdhcmN0aWNfc2VlZF9uZXR3b3JrX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMuYXVkaW8ubG9hZChUUkFDS1MpLnRoZW4oKCkgPT4ge1xuICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgdm9sdW1lIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQ09OQ0VQVF9DQVJEUyxcbiAgRElTQVNURVJfU0NIRURVTEUsXG4gIElNUEFDVF9EVVJBVElPTixcbiAgTUFYX0NZQ0xFUyxcbiAgUE9XRVJfUk9VVEVfQ09TVF9FTkVSR1ksXG4gIFBSRVBfRFVSQVRJT04sXG4gIFJFQk9PVF9DT1NUX0VORVJHWSxcbiAgU0hJRUxEX0NPU1RfRU5FUkdZLFxuICBVUEdSQURFX1NQRUNTLFxuICBWQVVMVF9DT05GSUdTLFxuICBXQVJOSU5HX0RVUkFUSU9OLFxufSBmcm9tICcuLi9kYXRhL2NvbnRlbnQnO1xuaW1wb3J0IHR5cGUge1xuICBDb25jZXB0Q2FyZCxcbiAgQ3ljbGVQaGFzZSxcbiAgRGlzYXN0ZXJFdmVudCxcbiAgRmxvYXRpbmdDYWxsb3V0LFxuICBSZXNvdXJjZVBvb2wsXG4gIFNjcmVlblN0YXRlLFxuICBVcGdyYWRlS2V5LFxuICBWYXVsdFN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFNmeEtleSB9IGZyb20gJy4vQXVkaW9TeXN0ZW0nO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbiAgY29uY2VwdFRyaWdnZXJlZDogKGNhcmQ6IENvbmNlcHRDYXJkKSA9PiB2b2lkO1xuICBzZng6IChrZXk6IFNmeEtleSkgPT4gdm9pZDtcbiAgY2FsbG91dDogKGNhbGxvdXQ6IEZsb2F0aW5nQ2FsbG91dCkgPT4gdm9pZDtcbiAgZ2FtZU92ZXI6ICh2aWN0b3J5OiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgU2ltdWxhdGlvbiBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgY3ljbGUgPSAxO1xuICBwdWJsaWMgcGhhc2U6IEN5Y2xlUGhhc2UgPSAncHJlcCc7XG4gIHB1YmxpYyBwaGFzZVRpbWVyID0gUFJFUF9EVVJBVElPTjtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGhpZ2hTY29yZSA9IDA7XG4gIHB1YmxpYyB2aWN0b3J5ID0gZmFsc2U7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIG1vZGFsUGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyB0dXRvcmlhbEVuYWJsZWQgPSB0cnVlO1xuICBwdWJsaWMgdHV0b3JpYWxTdGVwID0gMDsgLy8gMC4uMyBhY3RpdmUsIDQgPSBjb21wbGV0ZVxuICBwdWJsaWMgc2VsZWN0ZWROb2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgcmVzb3VyY2VzOiBSZXNvdXJjZVBvb2wgPSB7IGVuZXJneTogNDgsIHdhdGVyOiAzNiwgYXJjaGl2ZTogMzIgfTtcbiAgcHVibGljIHZhdWx0czogVmF1bHRTdGF0ZVtdID0gW107XG4gIHB1YmxpYyBjdXJyZW50RGlzYXN0ZXI6IERpc2FzdGVyRXZlbnQgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGVsYXBzZWRUaW1lID0gMDtcblxuICBwcml2YXRlIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHJhZGFyUGluZ0FjY3VtID0gMDtcbiAgcHJpdmF0ZSBzaG9ja1RpY2tBY2N1bSA9IDA7XG4gIHByaXZhdGUgZGlzYXN0ZXJUcmlnZ2VyZWRQb3dlckxvc3MgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMucmVzZXRWYXVsdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRWYXVsdHMoKTogdm9pZCB7XG4gICAgdGhpcy52YXVsdHMgPSBWQVVMVF9DT05GSUdTLm1hcCgoY2ZnKSA9PiAoe1xuICAgICAgLi4uY2ZnLFxuICAgICAgaW50ZWdyaXR5OiAxMDAsXG4gICAgICBiYXR0ZXJ5OiAxMDAsXG4gICAgICBwb3dlclN0YXRlOiAnb25saW5lJyxcbiAgICAgIHNoaWVsZGVkOiBmYWxzZSxcbiAgICAgIHRhcmdldGVkOiBmYWxzZSxcbiAgICAgIHVwZ3JhZGVzOiB7IHNlZWRzOiAxLCBrbm93bGVkZ2U6IDEsIG1pY3JvZ3JpZDogMSB9LFxuICAgIH0pKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1J1bih3aXRoVHV0b3JpYWwgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5jeWNsZSA9IDE7XG4gICAgdGhpcy5waGFzZSA9ICdwcmVwJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSBQUkVQX0RVUkFUSU9OO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudmljdG9yeSA9IGZhbHNlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMudHV0b3JpYWxFbmFibGVkID0gd2l0aFR1dG9yaWFsO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gd2l0aFR1dG9yaWFsID8gMCA6IDQ7XG4gICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgdGhpcy5yZXNvdXJjZXMgPSB7IGVuZXJneTogNTAsIHdhdGVyOiAzOCwgYXJjaGl2ZTogMzQgfTtcbiAgICB0aGlzLmN1cnJlbnREaXNhc3RlciA9IERJU0FTVEVSX1NDSEVEVUxFWzBdO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgdGhpcy5yYWRhclBpbmdBY2N1bSA9IDA7XG4gICAgdGhpcy5zaG9ja1RpY2tBY2N1bSA9IDA7XG4gICAgdGhpcy5kaXNhc3RlclRyaWdnZXJlZFBvd2VyTG9zcyA9IGZhbHNlO1xuICAgIHRoaXMucmVzZXRWYXVsdHMoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNldEhpZ2hTY29yZSh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChOdW1iZXIuaXNGaW5pdGUodmFsKSAmJiB2YWwgPiB0aGlzLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLmZsb29yKHZhbCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFZhdWx0KGlkOiBzdHJpbmcgfCBudWxsKTogVmF1bHRTdGF0ZSB8IHVuZGVmaW5lZCB7XG4gICAgaWYgKCFpZCkgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICByZXR1cm4gdGhpcy52YXVsdHMuZmluZCgodikgPT4gdi5pZCA9PT0gaWQpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdE5vZGUoaWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBpZDtcbiAgICBpZiAoaWQpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEVuYWJsZWQgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgJiYgaWQgPT09ICdhcmN0aWMnKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEVuYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDQ7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQodmFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSB2YWw7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RhbFBhdXNlZCh2YWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gdmFsO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNvbmNlcHRPbmNlKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX0NBUkRTW2lkXTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoaWQpO1xuICAgIHRoaXMubW9kYWxQYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuZW1pdCgnY29uY2VwdFRyaWdnZXJlZCcsIGNhcmQpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVByZXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3ByZXAnKSByZXR1cm47XG4gICAgdGhpcy5waGFzZVRpbWVyID0gMDtcbiAgICB0aGlzLmJlZ2luV2FybmluZ1BoYXNlKCk7XG4gIH1cblxuICBwdWJsaWMgY2FuQWZmb3JkKGNvc3Q6IFJlc291cmNlUG9vbCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAoXG4gICAgICB0aGlzLnJlc291cmNlcy5lbmVyZ3kgPj0gY29zdC5lbmVyZ3kgJiZcbiAgICAgIHRoaXMucmVzb3VyY2VzLndhdGVyID49IGNvc3Qud2F0ZXIgJiZcbiAgICAgIHRoaXMucmVzb3VyY2VzLmFyY2hpdmUgPj0gY29zdC5hcmNoaXZlXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgc3BlbmQoY29zdDogUmVzb3VyY2VQb29sKTogdm9pZCB7XG4gICAgdGhpcy5yZXNvdXJjZXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5yZXNvdXJjZXMuZW5lcmd5IC0gY29zdC5lbmVyZ3kpO1xuICAgIHRoaXMucmVzb3VyY2VzLndhdGVyID0gTWF0aC5tYXgoMCwgdGhpcy5yZXNvdXJjZXMud2F0ZXIgLSBjb3N0LndhdGVyKTtcbiAgICB0aGlzLnJlc291cmNlcy5hcmNoaXZlID0gTWF0aC5tYXgoMCwgdGhpcy5yZXNvdXJjZXMuYXJjaGl2ZSAtIGNvc3QuYXJjaGl2ZSk7XG4gIH1cblxuICBwdWJsaWMgdXBncmFkZVZhdWx0KG5vZGVJZDogc3RyaW5nLCBrZXk6IFVwZ3JhZGVLZXkpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHZhdWx0ID0gdGhpcy5nZXRWYXVsdChub2RlSWQpO1xuICAgIGlmICghdmF1bHQgfHwgdmF1bHQucG93ZXJTdGF0ZSA9PT0gJ2Zyb3plbicpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjdXJyZW50THYgPSB2YXVsdC51cGdyYWRlc1trZXldO1xuICAgIGlmIChjdXJyZW50THYgPj0gMykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHNwZWMgPSBVUEdSQURFX1NQRUNTLmZpbmQoKHUpID0+IHUua2V5ID09PSBrZXkpO1xuICAgIGlmICghc3BlYykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSBzcGVjLmNvc3RzW2N1cnJlbnRMdiAtIDFdO1xuICAgIGlmICghdGhpcy5jYW5BZmZvcmQoY29zdCkpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc3BlbmQoY29zdCk7XG4gICAgdmF1bHQudXBncmFkZXNba2V5XSA9IGN1cnJlbnRMdiArIDE7XG4gICAgdmF1bHQuaW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB2YXVsdC5pbnRlZ3JpdHkgKyA4KTtcbiAgICBpZiAoa2V5ID09PSAnbWljcm9ncmlkJykge1xuICAgICAgdmF1bHQuYmF0dGVyeSA9IE1hdGgubWluKDEwMCwgdmF1bHQuYmF0dGVyeSArIDIwKTtcbiAgICB9XG4gICAgdGhpcy5zY29yZSArPSAxMjA7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAndXBncmFkZScpO1xuICAgIHRoaXMuZW1pdCgnY2FsbG91dCcsIHtcbiAgICAgIG5vZGVJZDogdmF1bHQuaWQsXG4gICAgICB0ZXh0OiBgJHtzcGVjLndvcmtmbG93VGFnfSBMdi4ke3ZhdWx0LnVwZ3JhZGVzW2tleV19IWAsXG4gICAgICBjb2xvcjogJyM0ZWUzOWMnLFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxFbmFibGVkICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIHZhdWx0LmlkID09PSAnYXJjdGljJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVTaGllbGQobm9kZUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHZhdWx0ID0gdGhpcy5nZXRWYXVsdChub2RlSWQpO1xuICAgIGlmICghdmF1bHQgfHwgdmF1bHQucG93ZXJTdGF0ZSA9PT0gJ2Zyb3plbicgfHwgdmF1bHQuc2hpZWxkZWQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5yZXNvdXJjZXMuZW5lcmd5IDwgU0hJRUxEX0NPU1RfRU5FUkdZKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnJlc291cmNlcy5lbmVyZ3kgLT0gU0hJRUxEX0NPU1RfRU5FUkdZO1xuICAgIHZhdWx0LnNoaWVsZGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNjb3JlICs9IDc1O1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NoaWVsZCcpO1xuICAgIHRoaXMuZW1pdCgnY2FsbG91dCcsIHtcbiAgICAgIG5vZGVJZDogdmF1bHQuaWQsXG4gICAgICB0ZXh0OiAnRkFSQURBWSBTSElFTEQgT04nLFxuICAgICAgY29sb3I6ICcjNWNlNmZmJyxcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsRW5hYmxlZCAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiB2YXVsdC5pZCA9PT0gJ2FyY3RpYycpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJvdXRlRW1lcmdlbmN5UG93ZXIobm9kZUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHZhdWx0ID0gdGhpcy5nZXRWYXVsdChub2RlSWQpO1xuICAgIGlmICghdmF1bHQpIHJldHVybiBmYWxzZTtcblxuICAgIGlmICh2YXVsdC5wb3dlclN0YXRlID09PSAnZnJvemVuJykge1xuICAgICAgaWYgKHRoaXMucmVzb3VyY2VzLmVuZXJneSA8IFJFQk9PVF9DT1NUX0VORVJHWSkgcmV0dXJuIGZhbHNlO1xuICAgICAgdGhpcy5yZXNvdXJjZXMuZW5lcmd5IC09IFJFQk9PVF9DT1NUX0VORVJHWTtcbiAgICAgIHZhdWx0LnBvd2VyU3RhdGUgPSAnb25saW5lJztcbiAgICAgIHZhdWx0LmJhdHRlcnkgPSA2NTtcbiAgICAgIHZhdWx0LmludGVncml0eSA9IE1hdGgubWF4KDQ1LCB2YXVsdC5pbnRlZ3JpdHkpO1xuICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdwb3dlcicpO1xuICAgICAgdGhpcy5lbWl0KCdjYWxsb3V0Jywge1xuICAgICAgICBub2RlSWQ6IHZhdWx0LmlkLFxuICAgICAgICB0ZXh0OiAnVkFVTFQgUkVCT09URUQhJyxcbiAgICAgICAgY29sb3I6ICcjNGVlMzljJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnJlc291cmNlcy5lbmVyZ3kgPCBQT1dFUl9ST1VURV9DT1NUX0VORVJHWSkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh2YXVsdC5wb3dlclN0YXRlID09PSAnb25saW5lJyAmJiB2YXVsdC5iYXR0ZXJ5ID49IDk4KSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnJlc291cmNlcy5lbmVyZ3kgLT0gUE9XRVJfUk9VVEVfQ09TVF9FTkVSR1k7XG4gICAgdmF1bHQuYmF0dGVyeSA9IE1hdGgubWluKDEwMCwgdmF1bHQuYmF0dGVyeSArIDQ4KTtcbiAgICB2YXVsdC5wb3dlclN0YXRlID0gJ29ubGluZSc7XG4gICAgdmF1bHQuaW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB2YXVsdC5pbnRlZ3JpdHkgKyA2KTtcbiAgICB0aGlzLnNjb3JlICs9IDkwO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3Bvd2VyJyk7XG4gICAgdGhpcy5lbWl0KCdjYWxsb3V0Jywge1xuICAgICAgbm9kZUlkOiB2YXVsdC5pZCxcbiAgICAgIHRleHQ6ICcrNDglIEJBVFRFUlkgLyBPTkxJTkUnLFxuICAgICAgY29sb3I6ICcjZmZiZTRmJyxcbiAgICB9KTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGdldE1ldHJpY3MoKToge1xuICAgIHNlZWRzUGN0OiBudW1iZXI7XG4gICAga25vd2xlZGdlUGN0OiBudW1iZXI7XG4gICAgc3Vydml2YWxQY3Q6IG51bWJlcjtcbiAgICBhY3RpdmVWYXVsdHM6IG51bWJlcjtcbiAgICBmcm96ZW5WYXVsdHM6IG51bWJlcjtcbiAgfSB7XG4gICAgbGV0IHNlZWRTdW0gPSAwO1xuICAgIGxldCBrbm93U3VtID0gMDtcbiAgICBsZXQgYWN0aXZlVmF1bHRzID0gMDtcbiAgICBsZXQgZnJvemVuVmF1bHRzID0gMDtcblxuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZhdWx0cykge1xuICAgICAgY29uc3QgYWxpdmVGYWN0b3IgPSB2LnBvd2VyU3RhdGUgPT09ICdmcm96ZW4nID8gMC4xNSA6IDEuMDtcbiAgICAgIGNvbnN0IGludGVnID0gdi5pbnRlZ3JpdHkgLyAxMDA7XG4gICAgICBjb25zdCBzZWVkQm9udXMgPSAxLjAgKyAodi51cGdyYWRlcy5zZWVkcyAtIDEpICogMC4wODtcbiAgICAgIGNvbnN0IGtub3dCb251cyA9IDEuMCArICh2LnVwZ3JhZGVzLmtub3dsZWRnZSAtIDEpICogMC4wODtcbiAgICAgIHNlZWRTdW0gKz0gTWF0aC5taW4oMTAwLCBpbnRlZyAqIDEwMCAqIHNlZWRCb251cyAqIGFsaXZlRmFjdG9yKTtcbiAgICAgIGtub3dTdW0gKz0gTWF0aC5taW4oMTAwLCBpbnRlZyAqIDEwMCAqIGtub3dCb251cyAqIGFsaXZlRmFjdG9yKTtcbiAgICAgIGlmICh2LnBvd2VyU3RhdGUgPT09ICdmcm96ZW4nKSBmcm96ZW5WYXVsdHMrKztcbiAgICAgIGVsc2UgYWN0aXZlVmF1bHRzKys7XG4gICAgfVxuXG4gICAgY29uc3Qgc2VlZHNQY3QgPSBNYXRoLnJvdW5kKHNlZWRTdW0gLyB0aGlzLnZhdWx0cy5sZW5ndGgpO1xuICAgIGNvbnN0IGtub3dsZWRnZVBjdCA9IE1hdGgucm91bmQoa25vd1N1bSAvIHRoaXMudmF1bHRzLmxlbmd0aCk7XG4gICAgY29uc3Qgc3Vydml2YWxQY3QgPSBNYXRoLnJvdW5kKChzZWVkc1BjdCArIGtub3dsZWRnZVBjdCkgLyAyKTtcbiAgICByZXR1cm4geyBzZWVkc1BjdCwga25vd2xlZGdlUGN0LCBzdXJ2aXZhbFBjdCwgYWN0aXZlVmF1bHRzLCBmcm96ZW5WYXVsdHMgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMjUpO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5tb2RhbFBhdXNlZCkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBhc3NpdmUgZ2VudGxlIGJhdHRlcnkgdHJpY2tsZSByZWNoYXJnZSB3aGVuIG9ubGluZSBkdXJpbmcgcHJlcFxuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZhdWx0cykge1xuICAgICAgaWYgKHYucG93ZXJTdGF0ZSA9PT0gJ29ubGluZScgJiYgdi5iYXR0ZXJ5IDwgMTAwKSB7XG4gICAgICAgIGNvbnN0IHJhdGUgPSB0aGlzLnBoYXNlID09PSAncHJlcCcgPyA2LjUgOiAyLjU7XG4gICAgICAgIHYuYmF0dGVyeSA9IE1hdGgubWluKDEwMCwgdi5iYXR0ZXJ5ICsgcmF0ZSAqIGNsYW1wZWREdCk7XG4gICAgICB9IGVsc2UgaWYgKHYucG93ZXJTdGF0ZSA9PT0gJ2JhdHRlcnknKSB7XG4gICAgICAgIC8vIEVtZXJnZW5jeSBiYXR0ZXJ5IHJlc2VydmUgZHJhaW5pbmchXG4gICAgICAgIGNvbnN0IG1pY3JvZ3JpZFJlc2lzdCA9IDEgLSAodi51cGdyYWRlcy5taWNyb2dyaWQgLSAxKSAqIDAuMjQ7XG4gICAgICAgIGNvbnN0IGFyY3RpY0JvbnVzID0gdi5pZCA9PT0gJ2FyY3RpYycgPyAwLjg1IDogMS4wO1xuICAgICAgICBjb25zdCBkcmFpblJhdGUgPSA4LjIgKiBtaWNyb2dyaWRSZXNpc3QgKiBhcmN0aWNCb251cztcbiAgICAgICAgdi5iYXR0ZXJ5ID0gTWF0aC5tYXgoMCwgdi5iYXR0ZXJ5IC0gZHJhaW5SYXRlICogY2xhbXBlZER0KTtcbiAgICAgICAgaWYgKHYuYmF0dGVyeSA8PSAwKSB7XG4gICAgICAgICAgdi5wb3dlclN0YXRlID0gJ2Zyb3plbic7XG4gICAgICAgICAgdi5pbnRlZ3JpdHkgPSBNYXRoLm1heCgxMiwgdi5pbnRlZ3JpdHkgLSAyMik7XG4gICAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZnJlZXplJyk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdjYWxsb3V0Jywge1xuICAgICAgICAgICAgbm9kZUlkOiB2LmlkLFxuICAgICAgICAgICAgdGV4dDogJ1ZBVUxUIEZST1pFTiEnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmY1YzZjJyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucGhhc2VUaW1lciAtPSBjbGFtcGVkRHQ7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3ByZXAnKSB7XG4gICAgICBpZiAodGhpcy5waGFzZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5iZWdpbldhcm5pbmdQaGFzZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICB0aGlzLnJhZGFyUGluZ0FjY3VtICs9IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLnJhZGFyUGluZ0FjY3VtID49IDIuMikge1xuICAgICAgICB0aGlzLnJhZGFyUGluZ0FjY3VtID0gMDtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAncmFkYXInKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnBoYXNlVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmJlZ2luSW1wYWN0UGhhc2UoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdpbXBhY3QnKSB7XG4gICAgICB0aGlzLmFwcGx5SW1wYWN0VGljayhjbGFtcGVkRHQpO1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmluaXNoQ3ljbGUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrTG9zc0NvbmRpdGlvbigpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luV2FybmluZ1BoYXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnd2FybmluZyc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gV0FSTklOR19EVVJBVElPTjtcbiAgICB0aGlzLnJhZGFyUGluZ0FjY3VtID0gMDtcbiAgICBjb25zdCBldiA9IERJU0FTVEVSX1NDSEVEVUxFW01hdGgubWluKHRoaXMuY3ljbGUgLSAxLCBESVNBU1RFUl9TQ0hFRFVMRS5sZW5ndGggLSAxKV07XG4gICAgdGhpcy5jdXJyZW50RGlzYXN0ZXIgPSBldjtcblxuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZhdWx0cykge1xuICAgICAgdi50YXJnZXRlZCA9IGV2LnRhcmdldElkcy5pbmNsdWRlcyh2LmlkKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGFybScpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxFbmFibGVkICYmIHRoaXMudHV0b3JpYWxTdGVwIDwgMykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgZmlyc3QtdGltZSBjb25jZXB0IGNhcmQgZm9yIGVhY2ggZGlzYXN0ZXIgdHlwZVxuICAgIGlmIChldi50eXBlID09PSAnc29sYXJfc3Rvcm0nKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnc29sYXJfc3Rvcm0nKTtcbiAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICd2b2xjYW5pY193aW50ZXInKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgndm9sY2FuaWNfd2ludGVyJyk7XG4gICAgfSBlbHNlIGlmIChldi50eXBlID09PSAncmVnaW9uYWxfZHJvdWdodCcpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdyZWdpb25hbF9kcm91Z2h0Jyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5JbXBhY3RQaGFzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ2ltcGFjdCc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gSU1QQUNUX0RVUkFUSU9OO1xuICAgIHRoaXMuc2hvY2tUaWNrQWNjdW0gPSAwO1xuICAgIHRoaXMuZGlzYXN0ZXJUcmlnZ2VyZWRQb3dlckxvc3MgPSBmYWxzZTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzdG9ybScpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxFbmFibGVkICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgfVxuXG4gICAgY29uc3QgZXYgPSB0aGlzLmN1cnJlbnREaXNhc3RlcjtcbiAgICBpZiAoZXYpIHtcbiAgICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZhdWx0cykge1xuICAgICAgICBpZiAoIXYudGFyZ2V0ZWQgfHwgdi5wb3dlclN0YXRlID09PSAnZnJvemVuJykgY29udGludWU7XG5cbiAgICAgICAgaWYgKHYuc2hpZWxkZWQpIHtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDExMDtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2NhbGxvdXQnLCB7XG4gICAgICAgICAgICBub2RlSWQ6IHYuaWQsXG4gICAgICAgICAgICB0ZXh0OiAnU0hJRUxEIEJMT0NLRUQgU1VSR0UhJyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzVjZTZmZicsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVbnNoaWVsZGVkIG5vZGUgbG9zZXMgbWFpbiBwb3dlciBvbiBTb2xhciBTdG9ybSBvciBoZWF2eSBzaG9jayFcbiAgICAgICAgaWYgKGV2LnR5cGUgPT09ICdzb2xhcl9zdG9ybScgfHwgKGV2LnR5cGUgPT09ICdyZWdpb25hbF9kcm91Z2h0JyAmJiB2LnVwZ3JhZGVzLm1pY3JvZ3JpZCA8IDIpKSB7XG4gICAgICAgICAgdi5wb3dlclN0YXRlID0gJ2JhdHRlcnknO1xuICAgICAgICAgIHRoaXMuZGlzYXN0ZXJUcmlnZ2VyZWRQb3dlckxvc3MgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuZW1pdCgnY2FsbG91dCcsIHtcbiAgICAgICAgICAgIG5vZGVJZDogdi5pZCxcbiAgICAgICAgICAgIHRleHQ6ICdNQUlOIFBPV0VSIExPU1QhIE9OIEJBVFRFUlknLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZiZTRmJyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmRpc2FzdGVyVHJpZ2dlcmVkUG93ZXJMb3NzKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnYmF0dGVyeV9yZXNlcnZlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlJbXBhY3RUaWNrKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBldiA9IHRoaXMuY3VycmVudERpc2FzdGVyO1xuICAgIGlmICghZXYpIHJldHVybjtcblxuICAgIHRoaXMuc2hvY2tUaWNrQWNjdW0gKz0gZHQ7XG4gICAgY29uc3Qgc2V2ID0gZXYuc2V2ZXJpdHk7XG5cbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52YXVsdHMpIHtcbiAgICAgIGlmICghdi50YXJnZXRlZCB8fCB2LnBvd2VyU3RhdGUgPT09ICdmcm96ZW4nKSBjb250aW51ZTtcbiAgICAgIGlmICh2LnNoaWVsZGVkKSBjb250aW51ZTtcblxuICAgICAgbGV0IGRtZ1JhdGUgPSAwO1xuICAgICAgaWYgKGV2LnR5cGUgPT09ICdzb2xhcl9zdG9ybScpIHtcbiAgICAgICAgY29uc3Qga25vd01pdCA9IDEgLSAodi51cGdyYWRlcy5rbm93bGVkZ2UgLSAxKSAqIDAuMjU7XG4gICAgICAgIGRtZ1JhdGUgPSAxLjYgKiBzZXYgKiBrbm93TWl0O1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAndm9sY2FuaWNfd2ludGVyJykge1xuICAgICAgICBjb25zdCBzZWVkTWl0ID0gMSAtICh2LnVwZ3JhZGVzLnNlZWRzIC0gMSkgKiAwLjI4O1xuICAgICAgICBkbWdSYXRlID0gMi40ICogc2V2ICogc2VlZE1pdDtcbiAgICAgICAgaWYgKHYudXBncmFkZXMubWljcm9ncmlkID09PSAxICYmIHYucG93ZXJTdGF0ZSA9PT0gJ29ubGluZScgJiYgdGhpcy5zaG9ja1RpY2tBY2N1bSA+IDQuNSkge1xuICAgICAgICAgIHYucG93ZXJTdGF0ZSA9ICdiYXR0ZXJ5JztcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnYmF0dGVyeV9yZXNlcnZlJyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ3JlZ2lvbmFsX2Ryb3VnaHQnKSB7XG4gICAgICAgIGNvbnN0IG1pY3JvTWl0ID0gMSAtICh2LnVwZ3JhZGVzLm1pY3JvZ3JpZCAtIDEpICogMC4yODtcbiAgICAgICAgZG1nUmF0ZSA9IDIuMiAqIHNldiAqIG1pY3JvTWl0O1xuICAgICAgfVxuXG4gICAgICB2LmludGVncml0eSA9IE1hdGgubWF4KDEwLCB2LmludGVncml0eSAtIGRtZ1JhdGUgKiBkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hDeWNsZSgpOiB2b2lkIHtcbiAgICAvLyBDbGVhciBzaGllbGRzIGFuZCB0YXJnZXRzLCBhd2FyZCBjeWNsZSBpbmNvbWUgJiByZXNpbGllbmNlIGJvbnVzXG4gICAgbGV0IGluY29tZUUgPSAwO1xuICAgIGxldCBpbmNvbWVXID0gMDtcbiAgICBsZXQgaW5jb21lQSA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52YXVsdHMpIHtcbiAgICAgIHYuc2hpZWxkZWQgPSBmYWxzZTtcbiAgICAgIHYudGFyZ2V0ZWQgPSBmYWxzZTtcbiAgICAgIGlmICh2LnBvd2VyU3RhdGUgIT09ICdmcm96ZW4nKSB7XG4gICAgICAgIC8vIFJlc3RvcmUgbWFpbiBncmlkIGJldHdlZW4gY3ljbGVzIGlmIGJhdHRlcnkgc3Vydml2ZWQhXG4gICAgICAgIHYucG93ZXJTdGF0ZSA9ICdvbmxpbmUnO1xuICAgICAgICB2LmludGVncml0eSA9IE1hdGgubWluKDEwMCwgdi5pbnRlZ3JpdHkgKyA2KTtcbiAgICAgICAgaW5jb21lRSArPSB2LmJhc2VJbmNvbWUuZW5lcmd5ICsgKHYudXBncmFkZXMubWljcm9ncmlkIC0gMSkgKiA0O1xuICAgICAgICBpbmNvbWVXICs9IHYuYmFzZUluY29tZS53YXRlciArICh2LnVwZ3JhZGVzLnNlZWRzIC0gMSkgKiAzO1xuICAgICAgICBpbmNvbWVBICs9IHYuYmFzZUluY29tZS5hcmNoaXZlICsgKHYudXBncmFkZXMua25vd2xlZGdlIC0gMSkgKiA0O1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVzb3VyY2VzLmVuZXJneSA9IE1hdGgubWluKDI1MCwgdGhpcy5yZXNvdXJjZXMuZW5lcmd5ICsgaW5jb21lRSk7XG4gICAgdGhpcy5yZXNvdXJjZXMud2F0ZXIgPSBNYXRoLm1pbigyNTAsIHRoaXMucmVzb3VyY2VzLndhdGVyICsgaW5jb21lVyk7XG4gICAgdGhpcy5yZXNvdXJjZXMuYXJjaGl2ZSA9IE1hdGgubWluKDI1MCwgdGhpcy5yZXNvdXJjZXMuYXJjaGl2ZSArIGluY29tZUEpO1xuXG4gICAgY29uc3QgbWV0cmljcyA9IHRoaXMuZ2V0TWV0cmljcygpO1xuICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5yb3VuZChtZXRyaWNzLnN1cnZpdmFsUGN0ICogNCArIG1ldHJpY3MuYWN0aXZlVmF1bHRzICogNjApO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbEVuYWJsZWQgJiYgdGhpcy5jeWNsZSA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSA0O1xuICAgICAgdGhpcy50dXRvcmlhbEVuYWJsZWQgPSBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGVhcicpO1xuXG4gICAgaWYgKHRoaXMuY3ljbGUgPj0gTUFYX0NZQ0xFUykge1xuICAgICAgdGhpcy5lbmRSdW4odHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5jeWNsZSArPSAxO1xuICAgIHRoaXMucGhhc2UgPSAncHJlcCc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gUFJFUF9EVVJBVElPTjtcbiAgICB0aGlzLmN1cnJlbnREaXNhc3RlciA9IERJU0FTVEVSX1NDSEVEVUxFW01hdGgubWluKHRoaXMuY3ljbGUgLSAxLCBESVNBU1RFUl9TQ0hFRFVMRS5sZW5ndGggLSAxKV07XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tMb3NzQ29uZGl0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgeyBzdXJ2aXZhbFBjdCwgYWN0aXZlVmF1bHRzIH0gPSB0aGlzLmdldE1ldHJpY3MoKTtcbiAgICBpZiAoYWN0aXZlVmF1bHRzIDwgMyB8fCBzdXJ2aXZhbFBjdCA8IDUwKSB7XG4gICAgICB0aGlzLmVuZFJ1bihmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbmRSdW4odmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnZpY3RvcnkgPSB2aWN0b3J5O1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdnYW1lT3ZlcicsIHZpY3RvcnkpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBHTE9TU0FSWV9FTlRSSUVTLFxuICBNQVhfQ1lDTEVTLFxuICBQT1dFUl9ST1VURV9DT1NUX0VORVJHWSxcbiAgUkVCT09UX0NPU1RfRU5FUkdZLFxuICBSRVNPVVJDRV9UT09MVElQUyxcbiAgU0hJRUxEX0NPU1RfRU5FUkdZLFxuICBUVVRPUklBTF9TVEVQUyxcbiAgVVBHUkFERV9TUEVDUyxcbn0gZnJvbSAnLi4vZGF0YS9jb250ZW50JztcbmltcG9ydCB0eXBlIHsgQXVkaW9TeXN0ZW0gfSBmcm9tICcuLi9zeXN0ZW1zL0F1ZGlvU3lzdGVtJztcbmltcG9ydCB0eXBlIHsgU2ltdWxhdGlvbiB9IGZyb20gJy4uL3N5c3RlbXMvU2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRDYXJkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5mdW5jdGlvbiBieUlkPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQge1xuICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIERPTSBlbGVtZW50ICMke2lkfWApO1xuICByZXR1cm4gZWwgYXMgVDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9TeXN0ZW07XG4gIHByaXZhdGUgb25TYXZlSGlnaFNjb3JlOiAoc2NvcmU6IG51bWJlcikgPT4gdm9pZDtcblxuICBwcml2YXRlIHRvcEh1ZCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCd0b3AtaHVkJyk7XG4gIHByaXZhdGUgaHVkQ3ljbGUgPSBieUlkPEhUTUxFbGVtZW50PignaHVkLWN5Y2xlJyk7XG4gIHByaXZhdGUgaHVkUGhhc2UgPSBieUlkPEhUTUxFbGVtZW50PignaHVkLXBoYXNlJyk7XG4gIHByaXZhdGUgYnRuUmVhZHkgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlYWR5Jyk7XG4gIHByaXZhdGUgaHVkRW5lcmd5ID0gYnlJZDxIVE1MRWxlbWVudD4oJ2h1ZC1lbmVyZ3knKTtcbiAgcHJpdmF0ZSBodWRXYXRlciA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdodWQtd2F0ZXInKTtcbiAgcHJpdmF0ZSBodWRBcmNoaXZlID0gYnlJZDxIVE1MRWxlbWVudD4oJ2h1ZC1hcmNoaXZlJyk7XG4gIHByaXZhdGUgaHVkU3Vydml2YWwgPSBieUlkPEhUTUxFbGVtZW50PignaHVkLXN1cnZpdmFsJyk7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBieUlkPEhUTUxFbGVtZW50PignaHVkLXNjb3JlJyk7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpO1xuICBwcml2YXRlIGJ0blBhdXNlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wYXVzZScpO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1nbG9zc2FyeScpO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBieUlkPEhUTUxFbGVtZW50PigndHV0b3JpYWwtYmFubmVyJyk7XG4gIHByaXZhdGUgdHV0U3RlcFRhZyA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCd0dXQtc3RlcC10YWcnKTtcbiAgcHJpdmF0ZSB0dXRUZXh0ID0gYnlJZDxIVE1MRWxlbWVudD4oJ3R1dC10ZXh0Jyk7XG4gIHByaXZhdGUgYnRuU2tpcFR1dCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc2tpcC10dXQnKTtcblxuICBwcml2YXRlIGFsZXJ0QmFubmVyID0gYnlJZDxIVE1MRWxlbWVudD4oJ2FsZXJ0LWJhbm5lcicpO1xuICBwcml2YXRlIGFsZXJ0VGFnID0gYnlJZDxIVE1MRWxlbWVudD4oJ2FsZXJ0LXRhZycpO1xuICBwcml2YXRlIGFsZXJ0VGV4dCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdhbGVydC10ZXh0Jyk7XG5cbiAgcHJpdmF0ZSBpbnNwZWN0b3IgPSBieUlkPEhUTUxFbGVtZW50Pignbm9kZS1pbnNwZWN0b3InKTtcbiAgcHJpdmF0ZSBpbnNwTmFtZSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdpbnNwLW5hbWUnKTtcbiAgcHJpdmF0ZSBpbnNwUmVnaW9uID0gYnlJZDxIVE1MRWxlbWVudD4oJ2luc3AtcmVnaW9uJyk7XG4gIHByaXZhdGUgaW5zcFN0YXR1cyA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdpbnNwLXN0YXR1cycpO1xuICBwcml2YXRlIGluc3BJbnRlZ3JpdHlWYWwgPSBieUlkPEhUTUxFbGVtZW50PignaW5zcC1pbnRlZ3JpdHktdmFsJyk7XG4gIHByaXZhdGUgaW5zcEludGVncml0eUZpbGwgPSBieUlkPEhUTUxFbGVtZW50PignaW5zcC1pbnRlZ3JpdHktZmlsbCcpO1xuICBwcml2YXRlIGluc3BCYXR0ZXJ5VmFsID0gYnlJZDxIVE1MRWxlbWVudD4oJ2luc3AtYmF0dGVyeS12YWwnKTtcbiAgcHJpdmF0ZSBpbnNwQmF0dGVyeUZpbGwgPSBieUlkPEhUTUxFbGVtZW50PignaW5zcC1iYXR0ZXJ5LWZpbGwnKTtcbiAgcHJpdmF0ZSBidG5DbG9zZUluc3AgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWNsb3NlLWluc3AnKTtcbiAgcHJpdmF0ZSBidG5TaGllbGQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNoaWVsZCcpO1xuICBwcml2YXRlIGNvc3RTaGllbGQgPSBieUlkPEhUTUxFbGVtZW50PignY29zdC1zaGllbGQnKTtcbiAgcHJpdmF0ZSBidG5Sb3V0ZVBvd2VyID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yb3V0ZS1wb3dlcicpO1xuICBwcml2YXRlIGxhYmVsUm91dGVQb3dlciA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdsYWJlbC1yb3V0ZS1wb3dlcicpO1xuICBwcml2YXRlIGNvc3RQb3dlciA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdjb3N0LXBvd2VyJyk7XG4gIHByaXZhdGUgaW5zcFVwZ3JhZGVzID0gYnlJZDxIVE1MRWxlbWVudD4oJ2luc3AtdXBncmFkZXMnKTtcblxuICBwcml2YXRlIHJlc291cmNlVG9hc3QgPSBieUlkPEhUTUxFbGVtZW50PigncmVzb3VyY2UtdG9hc3QnKTtcbiAgcHJpdmF0ZSByZXNvdXJjZVRvYXN0VGV4dCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdyZXNvdXJjZS10b2FzdC10ZXh0Jyk7XG4gIHByaXZhdGUgYnRuQ2xvc2VUb2FzdCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY2xvc2UtdG9hc3QnKTtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCd0aXRsZS1vdmVybGF5Jyk7XG4gIHByaXZhdGUgY2hrVHV0b3JpYWwgPSBieUlkPEhUTUxJbnB1dEVsZW1lbnQ+KCdjaGstdHV0b3JpYWwnKTtcbiAgcHJpdmF0ZSB0aXRsZUhpZ2hzY29yZSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCd0aXRsZS1oaWdoc2NvcmUnKTtcbiAgcHJpdmF0ZSBidG5TdGFydEdhbWUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YXJ0LWdhbWUnKTtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdjb25jZXB0LW1vZGFsJyk7XG4gIHByaXZhdGUgY29uY2VwdEJhZGdlID0gYnlJZDxIVE1MRWxlbWVudD4oJ2NvbmNlcHQtYmFkZ2UnKTtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBieUlkPEhUTUxFbGVtZW50PignY29uY2VwdC10aXRsZScpO1xuICBwcml2YXRlIGNvbmNlcHRCb2R5ID0gYnlJZDxIVE1MRWxlbWVudD4oJ2NvbmNlcHQtYm9keScpO1xuICBwcml2YXRlIGNvbmNlcHRSZWFsd29ybGQgPSBieUlkPEhUTUxFbGVtZW50PignY29uY2VwdC1yZWFsd29ybGQnKTtcbiAgcHJpdmF0ZSBidG5Db25jZXB0T2sgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWNvbmNlcHQtb2snKTtcblxuICBwcml2YXRlIGhlbHBNb2RhbCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdoZWxwLW1vZGFsJyk7XG4gIHByaXZhdGUgaGVscEJhZGdlID0gYnlJZDxIVE1MRWxlbWVudD4oJ2hlbHAtYmFkZ2UnKTtcbiAgcHJpdmF0ZSBoZWxwVGl0bGUgPSBieUlkPEhUTUxFbGVtZW50PignaGVscC10aXRsZScpO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdnbG9zc2FyeS1saXN0Jyk7XG4gIHByaXZhdGUgYnRuSGVscFJlc3RhcnQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWhlbHAtcmVzdGFydCcpO1xuICBwcml2YXRlIGJ0bkhlbHBSZXN1bWUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWhlbHAtcmVzdW1lJyk7XG5cbiAgcHJpdmF0ZSBlbmRNb2RhbCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdlbmQtbW9kYWwnKTtcbiAgcHJpdmF0ZSBlbmRCYWRnZSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdlbmQtYmFkZ2UnKTtcbiAgcHJpdmF0ZSBlbmRUaXRsZSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdlbmQtdGl0bGUnKTtcbiAgcHJpdmF0ZSBlbmRCb2R5ID0gYnlJZDxIVE1MRWxlbWVudD4oJ2VuZC1ib2R5Jyk7XG4gIHByaXZhdGUgZW5kU2NvcmUgPSBieUlkPEhUTUxFbGVtZW50PignZW5kLXNjb3JlJyk7XG4gIHByaXZhdGUgZW5kQmVzdCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdlbmQtYmVzdCcpO1xuICBwcml2YXRlIGVuZFNlZWRzID0gYnlJZDxIVE1MRWxlbWVudD4oJ2VuZC1zZWVkcycpO1xuICBwcml2YXRlIGVuZEtub3dsZWRnZSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdlbmQta25vd2xlZGdlJyk7XG4gIHByaXZhdGUgZW5kVGFrZWF3YXkgPSBieUlkPEhUTUxFbGVtZW50PignZW5kLXRha2Vhd2F5Jyk7XG4gIHByaXZhdGUgYnRuUGxheUFnYWluID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wbGF5LWFnYWluJyk7XG5cbiAgcHJpdmF0ZSBsYXN0UmVuZGVyZWROb2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RSZW5kZXJlZFVwZ3JhZGVIYXNoID0gJyc7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBTaW11bGF0aW9uLCBhdWRpbzogQXVkaW9TeXN0ZW0sIG9uU2F2ZUhpZ2hTY29yZTogKHNjb3JlOiBudW1iZXIpID0+IHZvaWQpIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vblNhdmVIaWdoU2NvcmUgPSBvblNhdmVIaWdoU2NvcmU7XG5cbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRDb250cm9scygpO1xuICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gR0xPU1NBUllfRU5UUklFUy5tYXAoXG4gICAgICAoZW50cnkpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtlbnRyeS50ZXJtfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtlbnRyeS5kZWZpbml0aW9ufTwvZGl2PlxuICAgICAgPC9kaXY+YFxuICAgICkuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0R2FtZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3UnVuKHRoaXMuY2hrVHV0b3JpYWwuY2hlY2tlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlYWR5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uYWR2YW5jZVByZXAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlg6IE9GRicgOiAnU0ZYOiBPTic7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBhdXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuSGVscE1vZGFsKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkhlbHBNb2RhbChmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhlbHBSZXN1bWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmhlbHBNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhlbHBSZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5oZWxwTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld1J1bihmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNraXBUdXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VJbnNwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uc2VsZWN0Tm9kZShudWxsKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2hpZWxkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNlbGVjdGVkTm9kZUlkKSB7XG4gICAgICAgIHRoaXMuc2ltLmFjdGl2YXRlU2hpZWxkKHRoaXMuc2ltLnNlbGVjdGVkTm9kZUlkKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUm91dGVQb3dlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zZWxlY3RlZE5vZGVJZCkge1xuICAgICAgICB0aGlzLnNpbS5yb3V0ZUVtZXJnZW5jeVBvd2VyKHRoaXMuc2ltLnNlbGVjdGVkTm9kZUlkKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29uY2VwdE9rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5kaXNtaXNzQ29uY2VwdE1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYXlBZ2Fpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld1J1bihmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlVG9hc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlc291cmNlVG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBQbGFpbi1sYW5ndWFnZSByZXNvdXJjZSB0b29sdGlwIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtdGVybV0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGtleSA9IGVsLmRhdGFzZXQudGVybSB8fCAnJztcbiAgICAgICAgY29uc3QgdGV4dCA9IFJFU09VUkNFX1RPT0xUSVBTW2tleV07XG4gICAgICAgIGlmICh0ZXh0KSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMucmVzb3VyY2VUb2FzdFRleHQudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgICAgICAgIHRoaXMucmVzb3VyY2VUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHRoaXMucmVuZGVyKCkpO1xuICAgIHRoaXMuc2ltLm9uKCdzZngnLCAoa2V5KSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5KSk7XG4gICAgdGhpcy5zaW0ub24oJ2NvbmNlcHRUcmlnZ2VyZWQnLCAoY2FyZCkgPT4gdGhpcy5zaG93Q29uY2VwdE1vZGFsKGNhcmQpKTtcbiAgICB0aGlzLnNpbS5vbignZ2FtZU92ZXInLCAodmljdG9yeSkgPT4gdGhpcy5zaG93RW5kTW9kYWwodmljdG9yeSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuSGVscE1vZGFsKGlzUGF1c2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgdGhpcy5oZWxwQmFkZ2UudGV4dENvbnRlbnQgPSBpc1BhdXNlID8gJ1NJTVVMQVRJT04gUEFVU0VEJyA6ICdBUkNISVZJU1QgRklFTEQgR1VJREUnO1xuICAgIHRoaXMuaGVscFRpdGxlLnRleHRDb250ZW50ID0gaXNQYXVzZSA/ICdQYXVzZWQgJiBQbGFpbi1MYW5ndWFnZSBHbG9zc2FyeScgOiAnUGxhaW4tTGFuZ3VhZ2UgR2xvc3NhcnknO1xuICAgIHRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q29uY2VwdE1vZGFsKGNhcmQ6IENvbmNlcHRDYXJkKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0QmFkZ2UudGV4dENvbnRlbnQgPSBjYXJkLmJhZGdlO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID0gY2FyZC5ib2R5O1xuICAgIHRoaXMuY29uY2VwdFJlYWx3b3JsZC50ZXh0Q29udGVudCA9IGNhcmQucmVhbFdvcmxkO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NDb25jZXB0TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0uc2V0TW9kYWxQYXVzZWQoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RW5kTW9kYWwodmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG1ldHJpY3MgPSB0aGlzLnNpbS5nZXRNZXRyaWNzKCk7XG4gICAgdGhpcy5vblNhdmVIaWdoU2NvcmUodGhpcy5zaW0uaGlnaFNjb3JlKTtcblxuICAgIHRoaXMuZW5kQmFkZ2UudGV4dENvbnRlbnQgPSB2aWN0b3J5ID8gJ01JU1NJT04gQUNDT01QTElTSEVEJyA6ICdSRUNPVkVSWSBSRVBPUlQnO1xuICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSB2aWN0b3J5XG4gICAgICA/ICdIdW1hbml0eVx1MjAxOXMgQmFja3VwIE5ldHdvcmsgRW5kdXJlZCEnXG4gICAgICA6ICdDcml0aWNhbCBWYXVsdHMgRnJvemUgXHUyMDE0IFJlY292ZXJ5IE5lZWRlZCc7XG4gICAgdGhpcy5lbmRCb2R5LnRleHRDb250ZW50ID0gdmljdG9yeVxuICAgICAgPyBgWW91IGd1aWRlZCB0aGUgQXJjdGljIFNlZWQgTmV0d29yayB0aHJvdWdoIGFsbCAke01BWF9DWUNMRVN9IGdsb2JhbCBzaG9ja3Mgd2l0aCAke21ldHJpY3MuYWN0aXZlVmF1bHRzfSBvZiA1IHZhdWx0cyBvcGVyYXRpb25hbC5gXG4gICAgICA6IGBUb28gbWFueSByZWdpb25hbCB2YXVsdHMgZnJvemUgb3IgbG9zdCBpbnRlZ3JpdHkgZHVyaW5nIEN5Y2xlICR7dGhpcy5zaW0uY3ljbGV9LiBXYXRjaCBhbWJlciBFbWVyZ2VuY3kgQmF0dGVyeSBiYXJzIGFuZCB1c2UgRmFyYWRheSBTaGllbGRzIGJlZm9yZSBpbXBhY3QhYDtcblxuICAgIHRoaXMuZW5kU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uc2NvcmUpO1xuICAgIHRoaXMuZW5kQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNpbS5oaWdoU2NvcmUpO1xuICAgIHRoaXMuZW5kU2VlZHMudGV4dENvbnRlbnQgPSBgJHttZXRyaWNzLnNlZWRzUGN0fSVgO1xuICAgIHRoaXMuZW5kS25vd2xlZGdlLnRleHRDb250ZW50ID0gYCR7bWV0cmljcy5rbm93bGVkZ2VQY3R9JWA7XG4gICAgdGhpcy5lbmRUYWtlYXdheS50ZXh0Q29udGVudCA9IHZpY3RvcnlcbiAgICAgID8gJ0Rpc3RyaWJ1dGVkIHNlZWQgcmVkdW5kYW5jeSwgYWlyLWdhcHBlZCBvZmZsaW5lIGxpYnJhcmllcywgYW5kIGxvY2FsIG1pY3JvZ3JpZHMga2VwdCBjaXZpbGl6YXRpb25cdTIwMTlzIGtub3dsZWRnZSBhbmQgY3JvcHMgc2FmZSBldmVuIHdoZW4gbWFpbiBncmlkcyBmYWlsZWQuJ1xuICAgICAgOiAnUmVhbCByZXNpbGllbmNlIGRlcGVuZHMgb24gcmVkdW5kYW5jeTogdXBncmFkaW5nIGxvY2FsIG1pY3JvZ3JpZHMgc2xvd3MgYmF0dGVyeSBkcmFpbiwgYW5kIHNwcmVhZGluZyB1cGdyYWRlcyBhY3Jvc3MgY2xpbWF0ZXMgcHJldmVudHMgYSBzaW5nbGUgc2hvY2sgZnJvbSBrbm9ja2luZyBvdXQgdGhlIG5ldHdvcmsuJztcblxuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVIaWdoc2NvcmUudGV4dENvbnRlbnQgPSBgQmVzdCBSZXNpbGllbmNlIFNjb3JlOiAke3RoaXMuc2ltLmhpZ2hTY29yZX1gO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1NGWDogT0ZGJyA6ICdTRlg6IE9OJztcblxuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmluc3BlY3Rvci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgbWV0cmljcyA9IHRoaXMuc2ltLmdldE1ldHJpY3MoKTtcbiAgICB0aGlzLmh1ZEN5Y2xlLnRleHRDb250ZW50ID0gYENZQ0xFICR7dGhpcy5zaW0uY3ljbGV9IC8gJHtNQVhfQ1lDTEVTfWA7XG4gICAgdGhpcy5odWRFbmVyZ3kudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcih0aGlzLnNpbS5yZXNvdXJjZXMuZW5lcmd5KSk7XG4gICAgdGhpcy5odWRXYXRlci50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLmZsb29yKHRoaXMuc2ltLnJlc291cmNlcy53YXRlcikpO1xuICAgIHRoaXMuaHVkQXJjaGl2ZS50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLmZsb29yKHRoaXMuc2ltLnJlc291cmNlcy5hcmNoaXZlKSk7XG4gICAgdGhpcy5odWRTdXJ2aXZhbC50ZXh0Q29udGVudCA9IGAke21ldHJpY3Muc3Vydml2YWxQY3R9JWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNpbS5zY29yZSk7XG5cbiAgICAvLyBQaGFzZSBwaWxsICYgU2tpcCBQcmVwIENUQVxuICAgIGNvbnN0IHNlYyA9IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnNpbS5waGFzZVRpbWVyKSk7XG4gICAgdGhpcy5odWRQaGFzZS5jbGFzc0xpc3QucmVtb3ZlKCd3YXJuaW5nJywgJ2ltcGFjdCcpO1xuICAgIGlmICh0aGlzLnNpbS5waGFzZSA9PT0gJ3ByZXAnKSB7XG4gICAgICB0aGlzLmh1ZFBoYXNlLnRleHRDb250ZW50ID0gYFBSRVAgJHtzZWN9c2A7XG4gICAgICB0aGlzLmJ0blJlYWR5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW0ucGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9IGBXQVJOSU5HICR7c2VjfXNgO1xuICAgICAgdGhpcy5odWRQaGFzZS5jbGFzc0xpc3QuYWRkKCd3YXJuaW5nJyk7XG4gICAgICB0aGlzLmJ0blJlYWR5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFBoYXNlLnRleHRDb250ZW50ID0gYFNIT0NLICR7c2VjfXNgO1xuICAgICAgdGhpcy5odWRQaGFzZS5jbGFzc0xpc3QuYWRkKCdpbXBhY3QnKTtcbiAgICAgIHRoaXMuYnRuUmVhZHkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2hvd0FsZXJ0ID0gKHRoaXMuc2ltLnBoYXNlID09PSAnd2FybmluZycgfHwgdGhpcy5zaW0ucGhhc2UgPT09ICdpbXBhY3QnKSAmJiBCb29sZWFuKHRoaXMuc2ltLmN1cnJlbnREaXNhc3Rlcik7XG5cbiAgICAvLyBTaG93IGF0IG1vc3Qgb25lIGJhbm5lciBzdHJpcCBhdCBhIHRpbWUgc28gdGhlIG1hcCBzdGF5cyB1bm9ic3RydWN0ZWRcbiAgICBpZiAoc2hvd0FsZXJ0ICYmIHRoaXMuc2ltLmN1cnJlbnREaXNhc3Rlcikge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICh0aGlzLnNpbS5waGFzZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ2ltcGFjdCcpO1xuICAgICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ3dhcm5pbmcnKTtcbiAgICAgICAgdGhpcy5hbGVydFRhZy50ZXh0Q29udGVudCA9IGBSQURBUiBXQVJOSU5HIFx1MDBCNyAke3NlY31zYDtcbiAgICAgICAgdGhpcy5hbGVydFRleHQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5jdXJyZW50RGlzYXN0ZXIudGl0bGV9OiAke3RoaXMuc2ltLmN1cnJlbnREaXNhc3Rlci53YXJuaW5nU3VtbWFyeX1gO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nLCAnd2FybmluZycpO1xuICAgICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2ltcGFjdCcpO1xuICAgICAgICB0aGlzLmFsZXJ0VGFnLnRleHRDb250ZW50ID0gYEFDVElWRSBTSE9DSyBcdTAwQjcgJHtzZWN9c2A7XG4gICAgICAgIHRoaXMuYWxlcnRUZXh0LnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uY3VycmVudERpc2FzdGVyLnRpdGxlfSBoaXR0aW5nIHRhcmdldGVkIHZhdWx0cyEgUm91dGUgZW1lcmdlbmN5IHBvd2VyIHRvIGFueSBhbWJlciBiYXR0ZXJ5IGJhci5gO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zaW0udHV0b3JpYWxFbmFibGVkICYmIHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnNpbS50dXRvcmlhbFN0ZXBdO1xuICAgICAgdGhpcy50dXRTdGVwVGFnLnRleHRDb250ZW50ID0gc3RlcC50YWc7XG4gICAgICB0aGlzLnR1dFRleHQudGV4dENvbnRlbnQgPSBzdGVwLnRleHQ7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckluc3BlY3RvcigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJJbnNwZWN0b3IoKTogdm9pZCB7XG4gICAgY29uc3QgdmF1bHQgPSB0aGlzLnNpbS5nZXRWYXVsdCh0aGlzLnNpbS5zZWxlY3RlZE5vZGVJZCk7XG4gICAgaWYgKCF2YXVsdCkge1xuICAgICAgdGhpcy5pbnNwZWN0b3IuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmxhc3RSZW5kZXJlZE5vZGVJZCA9IG51bGw7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5pbnNwZWN0b3IuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5pbnNwTmFtZS50ZXh0Q29udGVudCA9IHZhdWx0Lm5hbWU7XG4gICAgdGhpcy5pbnNwUmVnaW9uLnRleHRDb250ZW50ID0gYCR7dmF1bHQucmVnaW9ufSBcdTIwMTQgJHt2YXVsdC5jbGltYXRlTm90ZX1gO1xuXG4gICAgdGhpcy5pbnNwU3RhdHVzLmNsYXNzTmFtZSA9ICdzdGF0dXMtY2hpcCc7XG4gICAgaWYgKHZhdWx0LnBvd2VyU3RhdGUgPT09ICdmcm96ZW4nKSB7XG4gICAgICB0aGlzLmluc3BTdGF0dXMudGV4dENvbnRlbnQgPSAnRlJPWkVOIFx1MDBCNyBPRkZMSU5FJztcbiAgICAgIHRoaXMuaW5zcFN0YXR1cy5jbGFzc0xpc3QuYWRkKCdmcm96ZW4nKTtcbiAgICB9IGVsc2UgaWYgKHZhdWx0LnBvd2VyU3RhdGUgPT09ICdiYXR0ZXJ5Jykge1xuICAgICAgdGhpcy5pbnNwU3RhdHVzLnRleHRDb250ZW50ID0gJ0VNRVJHRU5DWSBCQVRURVJZIFJFU0VSVkUnO1xuICAgICAgdGhpcy5pbnNwU3RhdHVzLmNsYXNzTGlzdC5hZGQoJ2JhdHRlcnknKTtcbiAgICB9IGVsc2UgaWYgKHZhdWx0LnNoaWVsZGVkKSB7XG4gICAgICB0aGlzLmluc3BTdGF0dXMudGV4dENvbnRlbnQgPSAnRkFSQURBWSBTSElFTEQgQUNUSVZFJztcbiAgICAgIHRoaXMuaW5zcFN0YXR1cy5jbGFzc0xpc3QuYWRkKCdzaGllbGRlZCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmluc3BTdGF0dXMudGV4dENvbnRlbnQgPSAnTUFJTiBHUklEIE9OTElORSc7XG4gICAgICB0aGlzLmluc3BTdGF0dXMuY2xhc3NMaXN0LmFkZCgnb25saW5lJyk7XG4gICAgfVxuXG4gICAgY29uc3QgaW50ZWcgPSBNYXRoLnJvdW5kKHZhdWx0LmludGVncml0eSk7XG4gICAgdGhpcy5pbnNwSW50ZWdyaXR5VmFsLnRleHRDb250ZW50ID0gYCR7aW50ZWd9JWA7XG4gICAgdGhpcy5pbnNwSW50ZWdyaXR5RmlsbC5zdHlsZS53aWR0aCA9IGAke2ludGVnfSVgO1xuICAgIHRoaXMuaW5zcEludGVncml0eUZpbGwuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICBpbnRlZyA+IDYwID8gJyM0ZWUzOWMnIDogaW50ZWcgPiAzNSA/ICcjZmZiZTRmJyA6ICcjZmY1YzZjJztcblxuICAgIGNvbnN0IGJhdCA9IE1hdGgucm91bmQodmF1bHQuYmF0dGVyeSk7XG4gICAgdGhpcy5pbnNwQmF0dGVyeVZhbC50ZXh0Q29udGVudCA9IGAke2JhdH0lYDtcbiAgICB0aGlzLmluc3BCYXR0ZXJ5RmlsbC5zdHlsZS53aWR0aCA9IGAke2JhdH0lYDtcbiAgICB0aGlzLmluc3BCYXR0ZXJ5RmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIHZhdWx0LnBvd2VyU3RhdGUgPT09ICdmcm96ZW4nIHx8IGJhdCA8IDM1XG4gICAgICAgID8gJyNmZjVjNmMnXG4gICAgICAgIDogdmF1bHQucG93ZXJTdGF0ZSA9PT0gJ2JhdHRlcnknXG4gICAgICAgICAgPyAnI2ZmYmU0ZidcbiAgICAgICAgICA6ICcjNWNlNmZmJztcblxuICAgIC8vIENyaXNpcyBidXR0b25zXG4gICAgdGhpcy5jb3N0U2hpZWxkLnRleHRDb250ZW50ID0gYFx1MjZBMSAke1NISUVMRF9DT1NUX0VORVJHWX1gO1xuICAgIHRoaXMuYnRuU2hpZWxkLmRpc2FibGVkID1cbiAgICAgIHZhdWx0LnBvd2VyU3RhdGUgPT09ICdmcm96ZW4nIHx8XG4gICAgICB2YXVsdC5zaGllbGRlZCB8fFxuICAgICAgdGhpcy5zaW0ucmVzb3VyY2VzLmVuZXJneSA8IFNISUVMRF9DT1NUX0VORVJHWTtcblxuICAgIGlmICh2YXVsdC5wb3dlclN0YXRlID09PSAnZnJvemVuJykge1xuICAgICAgdGhpcy5sYWJlbFJvdXRlUG93ZXIudGV4dENvbnRlbnQgPSAnXHVEODNEXHVERDBCIEVtZXJnZW5jeSBSZWJvb3QnO1xuICAgICAgdGhpcy5jb3N0UG93ZXIudGV4dENvbnRlbnQgPSBgXHUyNkExICR7UkVCT09UX0NPU1RfRU5FUkdZfWA7XG4gICAgICB0aGlzLmJ0blJvdXRlUG93ZXIuZGlzYWJsZWQgPSB0aGlzLnNpbS5yZXNvdXJjZXMuZW5lcmd5IDwgUkVCT09UX0NPU1RfRU5FUkdZO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhYmVsUm91dGVQb3dlci50ZXh0Q29udGVudCA9ICdcdTI2QTEgUm91dGUgUG93ZXInO1xuICAgICAgdGhpcy5jb3N0UG93ZXIudGV4dENvbnRlbnQgPSBgXHUyNkExICR7UE9XRVJfUk9VVEVfQ09TVF9FTkVSR1l9YDtcbiAgICAgIHRoaXMuYnRuUm91dGVQb3dlci5kaXNhYmxlZCA9XG4gICAgICAgIHRoaXMuc2ltLnJlc291cmNlcy5lbmVyZ3kgPCBQT1dFUl9ST1VURV9DT1NUX0VORVJHWSB8fFxuICAgICAgICAodmF1bHQucG93ZXJTdGF0ZSA9PT0gJ29ubGluZScgJiYgdmF1bHQuYmF0dGVyeSA+PSA5OCk7XG4gICAgfVxuXG4gICAgLy8gUmVidWlsZCB1cGdyYWRlIGNhcmRzIG9ubHkgd2hlbiBub2RlLCB1cGdyYWRlIGxldmVscywgb3IgYWZmb3JkYWJpbGl0eSBjaGFuZ2VcbiAgICBjb25zdCBoYXNoID0gYCR7dmF1bHQuaWR9OiR7dmF1bHQucG93ZXJTdGF0ZX06JHt2YXVsdC51cGdyYWRlcy5zZWVkc30sJHt2YXVsdC51cGdyYWRlcy5rbm93bGVkZ2V9LCR7dmF1bHQudXBncmFkZXMubWljcm9ncmlkfToke01hdGguZmxvb3IodGhpcy5zaW0ucmVzb3VyY2VzLmVuZXJneSl9LCR7TWF0aC5mbG9vcih0aGlzLnNpbS5yZXNvdXJjZXMud2F0ZXIpfSwke01hdGguZmxvb3IodGhpcy5zaW0ucmVzb3VyY2VzLmFyY2hpdmUpfWA7XG4gICAgaWYgKHRoaXMubGFzdFJlbmRlcmVkTm9kZUlkICE9PSB2YXVsdC5pZCB8fCB0aGlzLmxhc3RSZW5kZXJlZFVwZ3JhZGVIYXNoICE9PSBoYXNoKSB7XG4gICAgICB0aGlzLmxhc3RSZW5kZXJlZE5vZGVJZCA9IHZhdWx0LmlkO1xuICAgICAgdGhpcy5sYXN0UmVuZGVyZWRVcGdyYWRlSGFzaCA9IGhhc2g7XG4gICAgICB0aGlzLmluc3BVcGdyYWRlcy5pbm5lckhUTUwgPSAnJztcblxuICAgICAgZm9yIChjb25zdCBzcGVjIG9mIFVQR1JBREVfU1BFQ1MpIHtcbiAgICAgICAgY29uc3QgbHYgPSB2YXVsdC51cGdyYWRlc1tzcGVjLmtleV07XG4gICAgICAgIGNvbnN0IGlzTWF4ID0gbHYgPj0gMztcbiAgICAgICAgY29uc3QgY29zdCA9IGlzTWF4ID8gbnVsbCA6IHNwZWMuY29zdHNbbHYgLSAxXTtcbiAgICAgICAgY29uc3QgYWZmb3JkYWJsZSA9IGNvc3QgPyB0aGlzLnNpbS5jYW5BZmZvcmQoY29zdCkgJiYgdmF1bHQucG93ZXJTdGF0ZSAhPT0gJ2Zyb3plbicgOiBmYWxzZTtcblxuICAgICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtY2FyZCc7XG4gICAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLXRvcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ1cGdyYWRlLW5hbWVcIj4ke3NwZWMubmFtZX08L3NwYW4+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtcGlwc1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBpcCAke2x2ID49IDEgPyAnZmlsbGVkJyA6ICcnfVwiPjwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaXAgJHtsdiA+PSAyID8gJ2ZpbGxlZCcgOiAnJ31cIj48L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlwICR7bHYgPj0gMyA/ICdmaWxsZWQnIDogJyd9XCI+PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtZGVzY1wiPjxzdHJvbmc+JHtzcGVjLndvcmtmbG93VGFnfTo8L3N0cm9uZz4gJHtzcGVjLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWZvb3RlclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNvc3QtdGFnc1wiPlxuICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgIGNvc3RcbiAgICAgICAgICAgICAgICAgID8gYDxzcGFuIGNsYXNzPVwidmFsLWVuZXJneVwiPlx1MjZBMSR7Y29zdC5lbmVyZ3l9PC9zcGFuPjxzcGFuIGNsYXNzPVwidmFsLXdhdGVyXCI+XHVEODNEXHVEQ0E3JHtjb3N0LndhdGVyfTwvc3Bhbj48c3BhbiBjbGFzcz1cInZhbC1hcmNoaXZlXCI+XHVEODNEXHVEQ0JFJHtjb3N0LmFyY2hpdmV9PC9zcGFuPmBcbiAgICAgICAgICAgICAgICAgIDogYDxzcGFuIGNsYXNzPVwidmFsLXNlZWRzXCI+TUFYIEZPUlRJRklFRDwvc3Bhbj5gXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImFjdGlvbi1idG4gJHtpc01heCA/ICdncmVlbicgOiAnJ31cIiAkeyFhZmZvcmRhYmxlIHx8IGlzTWF4ID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICAgICAgJHtpc01heCA/ICdMdi4zIE1heCcgOiBgVXBncmFkZSBMdi4ke2x2ICsgMX1gfVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIGNvbnN0IGJ0biA9IGNhcmQucXVlcnlTZWxlY3RvcignYnV0dG9uJyk7XG4gICAgICAgIGlmIChidG4gJiYgIWlzTWF4KSB7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5zaW0udXBncmFkZVZhdWx0KHZhdWx0LmlkLCBzcGVjLmtleSk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5pbnNwVXBncmFkZXMuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJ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QUFPLGlCQUFpQixlQUFlLFlBQVksRUFBRSxTQUFTLEtBQUssQ0FBQztBQUNwRSxXQUFPLGlCQUFpQixXQUFXLFlBQVksRUFBRSxTQUFTLEtBQUssQ0FBQztBQUdoRSxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGNBQU0sSUFBSSxJQUFJLFdBQVc7QUFDekIsZUFBTztBQUFBLFVBQ0wsUUFBUSxJQUFJO0FBQUEsVUFDWixPQUFPLElBQUk7QUFBQSxVQUNYLE9BQU8sRUFBRTtBQUFBLFVBQ1QsT0FBTyxJQUFJO0FBQUEsVUFDWCxXQUFXO0FBQUEsVUFDWCxPQUFPLElBQUk7QUFBQSxVQUNYLFlBQVksS0FBSyxNQUFNLElBQUksYUFBYSxFQUFFLElBQUk7QUFBQSxVQUM5QyxTQUFTLElBQUk7QUFBQSxVQUNiLFFBQVEsSUFBSSxVQUFVLElBQUk7QUFBQSxVQUMxQixjQUFjLElBQUk7QUFBQSxVQUNsQixnQkFBZ0IsSUFBSTtBQUFBLFVBQ3BCLGFBQWEsRUFBRTtBQUFBLFVBQ2YsVUFBVSxFQUFFO0FBQUEsVUFDWixjQUFjLEVBQUU7QUFBQSxVQUNoQixXQUFXLEVBQUUsR0FBRyxJQUFJLFVBQVU7QUFBQSxVQUM5QixRQUFRO0FBQUEsWUFDTixjQUFjLEVBQUU7QUFBQSxZQUNoQixjQUFjLEVBQUU7QUFBQSxVQUNsQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxHQUFHLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQUksS0FBSyxFQUFFO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLFVBQVUsSUFBSTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxVQUFVLEtBQUs7QUFDbkIsWUFBSSxvQkFBb0I7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsTUFBTSxlQUFlLE1BQU07QUFDekIsWUFBSSxZQUFZLFlBQVk7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsV0FBVyxRQUF1QjtBQUNoQyxZQUFJLFdBQVcsTUFBTTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxlQUFlO0FBQ2IsWUFBSSxvQkFBb0I7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsY0FBYztBQUNaLFlBQUksWUFBWTtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
