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

  // ../tmp/pf-build-phaser-shim-5odVhJ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-5odVhJ/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/worldData.ts
  var HUB_CONFIGS = [
    {
      id: "nyc",
      name: "New York",
      region: "North America",
      nx: 0.275,
      ny: 0.355,
      neighbors: ["mex", "lon", "sao"]
    },
    {
      id: "mex",
      name: "Mexico City",
      region: "Central America",
      nx: 0.205,
      ny: 0.455,
      neighbors: ["nyc", "sao"]
    },
    {
      id: "sao",
      name: "S\xE3o Paulo",
      region: "South America",
      nx: 0.365,
      ny: 0.665,
      neighbors: ["nyc", "mex", "lag", "lon"]
    },
    {
      id: "lon",
      name: "London",
      region: "Western Europe",
      nx: 0.485,
      ny: 0.285,
      neighbors: ["nyc", "fra", "lag", "sao"]
    },
    {
      id: "fra",
      name: "Frankfurt",
      region: "Central Europe",
      nx: 0.542,
      ny: 0.322,
      neighbors: ["lon", "cai", "mum"]
    },
    {
      id: "lag",
      name: "Lagos",
      region: "West Africa",
      nx: 0.505,
      ny: 0.525,
      neighbors: ["lon", "sao", "cai", "nai"]
    },
    {
      id: "cai",
      name: "Cairo",
      region: "MENA",
      nx: 0.575,
      ny: 0.41,
      neighbors: ["fra", "lag", "nai", "mum"]
    },
    {
      id: "nai",
      name: "Nairobi",
      region: "East Africa",
      nx: 0.595,
      ny: 0.565,
      neighbors: ["lag", "cai", "mum"]
    },
    {
      id: "mum",
      name: "Mumbai",
      region: "South Asia",
      nx: 0.695,
      ny: 0.455,
      neighbors: ["fra", "cai", "nai", "sin"]
    },
    {
      id: "sin",
      name: "Singapore",
      region: "SE Asia",
      nx: 0.78,
      ny: 0.55,
      neighbors: ["mum", "tok", "syd"]
    },
    {
      id: "tok",
      name: "Tokyo",
      region: "East Asia",
      nx: 0.885,
      ny: 0.375,
      neighbors: ["sin", "syd", "nyc"]
    },
    {
      id: "syd",
      name: "Sydney",
      region: "Oceania",
      nx: 0.905,
      ny: 0.715,
      neighbors: ["sin", "tok"]
    }
  ];
  var TRAITS = [
    {
      id: "spike_a",
      name: "Spike-A",
      shortDesc: "Targets outer surface proteins used to enter cells."
    },
    {
      id: "capsid_b",
      name: "Capsid-B",
      shortDesc: "Recognizes the protective inner protein shell."
    },
    {
      id: "envelope_c",
      name: "Envelope-C",
      shortDesc: "Blocks the lipid coat around respiratory viruses."
    },
    {
      id: "drift_x",
      name: "Drift-X",
      shortDesc: "Counters rapid surface mutations that dodge older shots."
    },
    {
      id: "thermal_shield",
      name: "Thermal-Shield",
      shortDesc: "Stabilizes protection against heat-tolerant strains."
    }
  ];
  var GLOSSARY = {
    wastewater: {
      key: "wastewater",
      title: "Wastewater Monitoring",
      plainExplanation: "People shed tiny traces of viruses in bathroom water days before they feel sick or visit a clinic. Testing city wastewater at major travel hubs acts like an early-warning radar\u2014spotting a brand-new outbreak at Day 3 instead of Day 45!",
      realWorldLink: "Real-World Connection: Public health teams around the world sample airport and city wastewater to catch outbreaks weeks before hospital emergency rooms fill up."
    },
    metagenomics: {
      key: "metagenomics",
      title: "Metagenomics",
      plainExplanation: "Instead of testing for only one known germ at a time, metagenomics reads all the genetic blueprints in a water sample at once. That lets scientists spot brand-new viruses they have never seen before.",
      realWorldLink: "Real-World Connection: Automated DNA/RNA sequencers scan millions of genetic fragments in hours to flag unusual biological signals."
    },
    diagnostics: {
      key: "diagnostics",
      title: "Point-of-Care Diagnostics",
      plainExplanation: "Fast, portable tests run right at clinics or transit hubs give answers in minutes instead of waiting weeks for a distant lab. Running diagnostics identifies the strain and earns Research Points (RP).",
      realWorldLink: "Real-World Connection: Rapid molecular swabs and CRISPR-based test strips let doctors isolate cases and pick the right medicine on the spot."
    },
    modular_vaccine: {
      key: "modular_vaccine",
      title: "Modular Platform Vaccine",
      plainExplanation: "Think of a modular vaccine like a snap-together blueprint! Scientists keep a safe, pre-tested delivery shell ready in advance, and simply swap in the matching genetic piece for a new virus to build regional immunity fast.",
      realWorldLink: "Real-World Connection: mRNA and viral-vector platforms can be updated in days once a new virus sequence is read\u2014turning years of work into rapid response."
    },
    mutation_pressure: {
      key: "mutation_pressure",
      title: "Mutation Pressure",
      plainExplanation: 'When a virus multiplies across many people, tiny random copying mistakes ("mutations") can help it slip past older vaccines. Open the Vaccine Lab to snap in the new matching trait, and spend banked Research Points (RP) to instantly upgrade regional immunity!',
      realWorldLink: "Real-World Connection: Genomic surveillance tracks new variants in real time so updated boosters stay one step ahead of viral evolution."
    },
    grid_failure: {
      key: "grid_failure",
      title: "Grid Failure & Power Rerouting",
      plainExplanation: "Severe storms or power grid failures can knock out a transit hub\u2019s wastewater monitors, making the cyan sensor ring flicker and flash red. Click the affected hub and Reroute Reserve Power through emergency generators to bring sensors back online fast!",
      realWorldLink: "Real-World Connection: Critical public-health labs and airport telemetry relays rely on backup generators and microgrids so early warning never goes blind."
    }
  };
  var TUTORIAL_STEPS = [
    {
      step: 1,
      targetHubId: "sin",
      tag: "TUTORIAL 1 / 3 \xB7 EARLY WARNING",
      text: 'Tap Singapore (highlighted) and click "Deploy Sensor ($25)" to install a wastewater genomic monitor.'
    },
    {
      step: 2,
      targetHubId: "sin",
      tag: "TUTORIAL 2 / 3 \xB7 DAY 3 INTERCEPT",
      text: 'Day 3 alert at Singapore! Click "Run Diagnostics ($15)" to read the strain\u2019s genetic traits before it spreads.'
    },
    {
      step: 3,
      targetHubId: "sin",
      tag: "TUTORIAL 3 / 3 \xB7 MODULAR VACCINE",
      text: 'Strain identified! Click "Deploy Vaccine ($30)" at Singapore to build regional immunity and stop the outbreak.'
    }
  ];
  var GAME_COSTS = {
    sensor: 25,
    diagnostics: 15,
    vaccine: 30,
    immunityBoostRP: 20
  };

  // src/systems/simulation.ts
  var MAX_DAYS = 90;
  var SECONDS_PER_DAY = 2;
  var BiosurveillanceSim = class extends eventemitter3_default {
    screen = "title";
    victory = false;
    dayFloat = 1;
    speed = 1;
    pausedByModal = false;
    globalSpread = 0;
    peakSpread = 0;
    budget = 140;
    researchPoints = 20;
    score = 0;
    selectedHubId = null;
    hubs = [];
    strains = [];
    activeFormula = ["spike_a", "capsid_b"];
    tutorialStep = 1;
    // 1, 2, 3, or 0 when done
    seenConcepts = /* @__PURE__ */ new Set();
    day3Intercepts = 0;
    lateAlerts = 0;
    outagesResolved = 0;
    mutationsAdapted = 0;
    nextSpilloverDay = 12;
    nextOutageDay = 15;
    nextMutationDay = 26;
    lastIncomeDay = 1;
    emitAccum = 0;
    rngState = 1337;
    constructor() {
      super();
      this.resetWorld("title");
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967295;
    }
    resetWorld(targetScreen) {
      this.screen = targetScreen;
      this.victory = false;
      this.dayFloat = 1;
      this.speed = 1;
      this.pausedByModal = false;
      this.globalSpread = 0;
      this.peakSpread = 0;
      this.budget = 140;
      this.researchPoints = 20;
      this.score = 0;
      this.selectedHubId = null;
      this.day3Intercepts = 0;
      this.lateAlerts = 0;
      this.outagesResolved = 0;
      this.mutationsAdapted = 0;
      this.nextSpilloverDay = 13;
      this.nextOutageDay = 16;
      this.nextMutationDay = 26;
      this.lastIncomeDay = 1;
      this.rngState = 424242;
      this.hubs = HUB_CONFIGS.map((cfg) => ({
        id: cfg.id,
        name: cfg.name,
        region: cfg.region,
        nx: cfg.nx,
        ny: cfg.ny,
        neighbors: [...cfg.neighbors],
        hasSensor: cfg.id === "lon" || cfg.id === "nyc",
        outageDays: 0,
        reroutingPower: false,
        infected: false,
        infectionAgeDays: 0,
        detected: false,
        detectedEarly: false,
        diagnosed: false,
        strainId: null,
        severity: 0,
        immunity: 0,
        vaccinated: false
      }));
      this.strains = [
        {
          id: "alpha",
          name: "Aero-1 (Novel Respiratory)",
          traits: ["spike_a", "capsid_b"],
          mutatedCount: 0,
          discovered: false
        }
      ];
      this.activeFormula = ["spike_a", "capsid_b"];
      this.tutorialStep = 1;
      this.seenConcepts.clear();
      this.emitState();
    }
    startGame() {
      this.resetWorld("playing");
      this.selectedHubId = "sin";
      this.emit("sfx", "click");
      this.emitState();
    }
    skipTutorial() {
      if (this.tutorialStep === 0) return;
      this.tutorialStep = 0;
      this.emit("sfx", "click");
      this.emit("toast", {
        text: "Tutorial skipped. Deploy wastewater sensors at major transit hubs to intercept outbreaks at Day 3!",
        tone: "emerald"
      });
      const sin = this.getHub("sin");
      if (sin && sin.infected && !sin.vaccinated) {
        sin.infected = false;
        sin.detected = false;
        sin.severity = 0;
        sin.strainId = null;
      }
      this.emitState();
    }
    setSpeed(speed) {
      this.speed = speed;
      this.emit("sfx", "click");
      this.emitState();
    }
    setModalPaused(paused) {
      this.pausedByModal = paused;
      this.emitState();
    }
    selectHub(hubId) {
      this.selectedHubId = hubId;
      if (hubId) {
        this.emit("sfx", "click");
      }
      this.emitState();
    }
    getHub(id) {
      return this.hubs.find((h) => h.id === id);
    }
    triggerConceptOnce(key) {
      if (this.seenConcepts.has(key)) return;
      this.seenConcepts.add(key);
      this.pausedByModal = true;
      this.emit("concept", key);
      this.emitState();
    }
    getFormulaMatchRatio(strain) {
      if (!strain || strain.traits.length === 0) return 1;
      let matches = 0;
      for (const t of strain.traits) {
        if (this.activeFormula.includes(t)) matches++;
      }
      return matches / strain.traits.length;
    }
    hasFormulaMismatch() {
      for (const strain of this.strains) {
        if (strain.discovered && this.getFormulaMatchRatio(strain) < 1) {
          return true;
        }
      }
      return false;
    }
    toggleFormulaTrait(trait) {
      const idx = this.activeFormula.indexOf(trait);
      if (idx >= 0) {
        if (this.activeFormula.length > 1) {
          this.activeFormula.splice(idx, 1);
        }
      } else {
        if (this.activeFormula.length >= 3) {
          this.activeFormula.shift();
        }
        this.activeFormula.push(trait);
      }
      this.emit("sfx", "click");
      if (!this.hasFormulaMismatch() && this.strains.some((s) => s.mutatedCount > 0)) {
        this.mutationsAdapted = Math.max(
          this.mutationsAdapted,
          this.strains.reduce((acc, s) => acc + s.mutatedCount, 0)
        );
        this.score += 75;
      }
      this.emitState();
    }
    deploySensor(hubId) {
      const hub = this.getHub(hubId);
      if (!hub || hub.hasSensor || this.budget < GAME_COSTS.sensor) return false;
      this.budget -= GAME_COSTS.sensor;
      hub.hasSensor = true;
      this.score += 30;
      this.emit("sfx", "sensor");
      this.emit("callout", { hubId, text: "SENSOR ONLINE", color: "#38d9f5" });
      if (hub.infected && !hub.detected && hub.outageDays <= 0) {
        hub.detected = true;
        hub.detectedEarly = hub.infectionAgeDays <= 6;
        if (hub.detectedEarly) this.day3Intercepts++;
        this.emit("sfx", "alert");
        this.emit("callout", { hubId, text: "DAY 3 DETECTED!", color: "#ffb84d" });
      }
      if (this.tutorialStep === 1 && hubId === "sin") {
        this.tutorialStep = 2;
        this.seedOutbreak("sin", "alpha", true);
        this.triggerConceptOnce("wastewater");
      } else {
        this.triggerConceptOnce("wastewater");
      }
      this.emitState();
      return true;
    }
    runDiagnostics(hubId) {
      const hub = this.getHub(hubId);
      if (!hub || !hub.infected || !hub.detected || hub.diagnosed) return false;
      if (this.budget < GAME_COSTS.diagnostics) return false;
      this.budget -= GAME_COSTS.diagnostics;
      hub.diagnosed = true;
      this.researchPoints += 25;
      this.score += 60;
      const strain = this.strains.find((s) => s.id === hub.strainId);
      if (strain) strain.discovered = true;
      this.emit("sfx", "diag");
      this.emit("callout", { hubId, text: "STRAIN ID +25 RP", color: "#ffb84d" });
      this.triggerConceptOnce("diagnostics");
      if (this.tutorialStep === 2 && hubId === "sin") {
        this.tutorialStep = 3;
      }
      this.emitState();
      return true;
    }
    deployVaccine(hubId) {
      const hub = this.getHub(hubId);
      if (!hub || this.budget < GAME_COSTS.vaccine) return false;
      const anyDiscovered = this.strains.some((s) => s.discovered);
      if (hub.infected && !hub.diagnosed) return false;
      if (!hub.infected && !anyDiscovered) return false;
      this.budget -= GAME_COSTS.vaccine;
      hub.vaccinated = true;
      const strain = this.strains.find((s) => s.id === hub.strainId) ?? this.strains[0];
      const matchRatio = this.getFormulaMatchRatio(strain);
      const immediateBoost = matchRatio >= 1 ? 55 : 25;
      hub.immunity = Math.min(100, hub.immunity + immediateBoost);
      this.score += 80;
      this.emit("sfx", "vaccine");
      this.emit("callout", {
        hubId,
        text: matchRatio >= 1 ? "VACCINE 100% MATCH" : "PARTIAL MATCH \u2014 UPDATE LAB",
        color: matchRatio >= 1 ? "#34e0a1" : "#ffb84d"
      });
      if (this.tutorialStep === 3 && hubId === "sin") {
        this.tutorialStep = 0;
        this.triggerConceptOnce("modular_vaccine");
        this.emit("toast", {
          text: "Tutorial Complete! Expand your sensor grid, watch for power outages, and adapt to mutations.",
          tone: "emerald"
        });
      } else {
        this.triggerConceptOnce("modular_vaccine");
      }
      this.emitState();
      return true;
    }
    boostRegionalImmunity(hubId) {
      if (this.researchPoints < GAME_COSTS.immunityBoostRP) return false;
      const targets = hubId ? this.hubs.filter((h) => h.id === hubId && (h.vaccinated || h.hasSensor)) : this.hubs.filter((h) => h.vaccinated || h.immunity > 0);
      if (targets.length === 0) return false;
      this.researchPoints -= GAME_COSTS.immunityBoostRP;
      this.score += 90;
      for (const h of targets) {
        h.vaccinated = true;
        h.immunity = Math.min(100, h.immunity + 45);
        if (h.infected) {
          h.severity = Math.max(0, h.severity - 22);
        }
        this.emit("callout", { hubId: h.id, text: "IMMUNITY +45%", color: "#34e0a1" });
      }
      this.emit("sfx", "vaccine");
      this.emit("toast", {
        text: `Spent ${GAME_COSTS.immunityBoostRP} RP to instantly upgrade regional immunity!`,
        tone: "emerald"
      });
      this.emitState();
      return true;
    }
    reroutePower(hubId) {
      const hub = this.getHub(hubId);
      if (!hub || hub.outageDays <= 0 || hub.reroutingPower) return false;
      hub.reroutingPower = true;
      hub.outageDays = Math.min(hub.outageDays, 1.2);
      this.outagesResolved++;
      this.score += 70;
      this.emit("sfx", "power_ok");
      this.emit("callout", { hubId, text: "RESERVE POWER REROUTED", color: "#ffb84d" });
      this.emit("toast", {
        text: `Emergency generators engaged at ${hub.name}! Wastewater sensor restoring rapidly.`,
        tone: "emerald"
      });
      this.emitState();
      return true;
    }
    seedOutbreak(hubId, strainId, forceDay3Detected = false) {
      const hub = this.getHub(hubId);
      if (!hub || hub.infected) return;
      hub.infected = true;
      hub.strainId = strainId;
      hub.infectionAgeDays = forceDay3Detected ? 3 : 0.1;
      hub.severity = forceDay3Detected ? 6 : 3;
      hub.diagnosed = false;
      const sensorOnline = hub.hasSensor && hub.outageDays <= 0;
      if (forceDay3Detected || sensorOnline && hub.infectionAgeDays >= 3) {
        hub.detected = true;
        hub.detectedEarly = true;
        this.day3Intercepts++;
        this.emit("sfx", "alert");
        this.emit("callout", { hubId: hub.id, text: "DAY 3 DETECTED!", color: "#38d9f5" });
        this.emit("toast", {
          text: `Day 3 Wastewater Alert at ${hub.name}! Run rapid diagnostics before it spreads.`,
          tone: "amber"
        });
      } else {
        hub.detected = false;
        hub.detectedEarly = false;
      }
    }
    triggerGridFailure() {
      const candidates = this.hubs.filter((h) => h.hasSensor && h.outageDays <= 0);
      if (candidates.length === 0) return;
      const hub = candidates[Math.floor(this.rand() * candidates.length)];
      hub.outageDays = 14;
      hub.reroutingPower = false;
      this.emit("sfx", "outage");
      this.emit("callout", { hubId: hub.id, text: "GRID FAILURE!", color: "#ff4d6d" });
      this.emit("toast", {
        text: `Grid Failure at ${hub.name}! Sensor blinded \u2014 click hub to reroute emergency power!`,
        tone: "crimson"
      });
      this.triggerConceptOnce("grid_failure");
    }
    triggerMutationEvent() {
      const strain = this.strains[0];
      const newTraits = ["drift_x", "thermal_shield", "envelope_c"];
      const nextTrait = newTraits.find((t) => !strain.traits.includes(t));
      if (!nextTrait) return;
      if (strain.traits.length >= 3) {
        strain.traits.shift();
      }
      strain.traits.push(nextTrait);
      strain.mutatedCount++;
      strain.discovered = true;
      strain.name = strain.mutatedCount === 1 ? "Aero-1B (Drift Variant)" : "Aero-1C (Thermal Variant)";
      for (const h of this.hubs) {
        if (h.immunity > 20) {
          h.immunity = Math.max(20, h.immunity - 25);
        }
      }
      this.emit("sfx", "mutation");
      this.emit("toast", {
        text: `Mutation Pressure! ${strain.name} evolved a new trait. Open Vaccine Lab to adapt & boost immunity!`,
        tone: "crimson"
      });
      this.triggerConceptOnce("mutation_pressure");
    }
    /** Fixed-step deterministic simulation tick */
    step(dtSeconds) {
      if (this.screen !== "playing" || this.speed === 0 || this.pausedByModal) {
        return;
      }
      if (this.tutorialStep === 1 || this.tutorialStep === 2) {
        return;
      }
      const dtDays = dtSeconds / SECONDS_PER_DAY * this.speed;
      this.dayFloat += dtDays;
      const currentDay = Math.floor(this.dayFloat);
      if (currentDay > this.lastIncomeDay) {
        const daysPassed = currentDay - this.lastIncomeDay;
        this.lastIncomeDay = currentDay;
        const onlineSensors = this.hubs.filter((h) => h.hasSensor && h.outageDays <= 0).length;
        this.budget += daysPassed * (5 + Math.min(4, Math.floor(onlineSensors / 3)));
        if (onlineSensors > 0 && currentDay % 3 === 0) {
          this.researchPoints += Math.min(8, 2 + Math.floor(onlineSensors / 2));
        }
      }
      if (this.tutorialStep === 0) {
        if (this.dayFloat >= this.nextSpilloverDay) {
          this.nextSpilloverDay += 15 + Math.floor(this.rand() * 7);
          const healthy = this.hubs.filter((h) => !h.infected && h.immunity < 75);
          if (healthy.length > 0) {
            const pick = healthy[Math.floor(this.rand() * healthy.length)];
            this.seedOutbreak(pick.id, "alpha", false);
          }
        }
        if (this.dayFloat >= this.nextOutageDay) {
          this.nextOutageDay += 17 + Math.floor(this.rand() * 6);
          this.triggerGridFailure();
        }
        if (this.dayFloat >= this.nextMutationDay) {
          this.nextMutationDay += 28;
          this.triggerMutationEvent();
        }
      }
      let totalSeverity = 0;
      for (const hub of this.hubs) {
        if (hub.outageDays > 0) {
          hub.outageDays = Math.max(0, hub.outageDays - dtDays);
          if (hub.outageDays === 0) {
            hub.reroutingPower = false;
            this.emit("callout", { hubId: hub.id, text: "SENSOR BACK ONLINE", color: "#38d9f5" });
          }
        }
        const sensorOnline = hub.hasSensor && hub.outageDays <= 0;
        if (hub.vaccinated) {
          const strain = this.strains.find((s) => s.id === hub.strainId) ?? this.strains[0];
          const matchRatio = this.getFormulaMatchRatio(strain);
          const growthRate = matchRatio >= 1 ? 14 : 3.5;
          hub.immunity = Math.min(100, hub.immunity + growthRate * dtDays);
        }
        if (hub.infected) {
          hub.infectionAgeDays += dtDays;
          if (!hub.detected) {
            if (sensorOnline && hub.infectionAgeDays >= 3) {
              hub.detected = true;
              hub.detectedEarly = true;
              this.day3Intercepts++;
              this.emit("sfx", "alert");
              this.emit("callout", { hubId: hub.id, text: "DAY 3 DETECTED!", color: "#38d9f5" });
              this.emit("toast", {
                text: `Day 3 Wastewater Alert at ${hub.name}! Early detection caught it before spread.`,
                tone: "amber"
              });
            } else if (hub.infectionAgeDays >= 20) {
              hub.detected = true;
              hub.detectedEarly = false;
              this.lateAlerts++;
              hub.severity = Math.max(hub.severity, 34);
              this.emit("sfx", "alert");
              this.emit("callout", { hubId: hub.id, text: "HOSPITAL OVERFLOW!", color: "#ff4d6d" });
              this.emit("toast", {
                text: `Late Hospital Alert at ${hub.name} (Day ${Math.floor(hub.infectionAgeDays)})! Unmonitored outbreak grew unseen.`,
                tone: "crimson"
              });
            }
          }
          const strain = this.strains.find((s) => s.id === hub.strainId) ?? this.strains[0];
          const matchRatio = this.getFormulaMatchRatio(strain);
          const effectiveImmunity = hub.immunity * (0.45 + 0.55 * matchRatio);
          if (effectiveImmunity >= 55) {
            const clearRate = (effectiveImmunity - 40) * 0.32;
            hub.severity = Math.max(0, hub.severity - clearRate * dtDays);
            if (hub.severity <= 0.5) {
              hub.infected = false;
              hub.detected = false;
              hub.diagnosed = false;
              hub.severity = 0;
              hub.strainId = null;
              this.budget += 20;
              this.score += 120;
              this.emit("callout", { hubId: hub.id, text: "CONTAINED +$20", color: "#34e0a1" });
            }
          } else {
            const growth = (2.2 - effectiveImmunity * 0.025) * dtDays;
            hub.severity = Math.min(100, hub.severity + Math.max(0.3, growth));
            if (hub.severity > 18 && this.tutorialStep === 0) {
              const spreadChance = hub.severity / 100 * 0.045 * dtDays;
              if (this.rand() < spreadChance) {
                const targetId = hub.neighbors[Math.floor(this.rand() * hub.neighbors.length)];
                const target = this.getHub(targetId);
                if (target && !target.infected && target.immunity < 65) {
                  this.seedOutbreak(target.id, hub.strainId ?? "alpha", false);
                }
              }
            }
          }
          totalSeverity += hub.severity;
        }
      }
      this.globalSpread = Math.min(100, Math.round(totalSeverity / 360 * 100));
      if (this.globalSpread > this.peakSpread) {
        this.peakSpread = this.globalSpread;
      }
      if (this.globalSpread >= 100) {
        this.screen = "gameover";
        this.victory = false;
        this.emit("sfx", "lose");
        this.emitState();
        return;
      } else if (this.dayFloat >= MAX_DAYS) {
        this.screen = "gameover";
        this.victory = true;
        this.score += Math.max(0, (100 - this.peakSpread) * 5) + this.day3Intercepts * 100;
        this.emit("sfx", "win");
        this.emitState();
        return;
      }
      this.emitAccum += dtSeconds;
      if (this.emitAccum >= 0.18) {
        this.emitAccum = 0;
        this.emitState();
      }
    }
    getSnapshot() {
      const monitoredHubs = this.hubs.filter((h) => h.hasSensor).length;
      const outbreakCount = this.hubs.filter((h) => h.infected && h.detected).length;
      const outageCount = this.hubs.filter((h) => h.outageDays > 0).length;
      return {
        screen: this.screen,
        victory: this.victory,
        day: Math.min(MAX_DAYS, Math.floor(this.dayFloat)),
        maxDays: MAX_DAYS,
        speed: this.speed,
        pausedByModal: this.pausedByModal,
        globalSpread: this.globalSpread,
        peakSpread: this.peakSpread,
        budget: Math.floor(this.budget),
        researchPoints: Math.floor(this.researchPoints),
        score: Math.floor(this.score),
        lives: Math.max(0, 100 - this.globalSpread),
        selectedHubId: this.selectedHubId,
        hubs: this.hubs.map((h) => ({ ...h, neighbors: [...h.neighbors] })),
        strains: this.strains.map((s) => ({ ...s, traits: [...s.traits] })),
        activeFormula: [...this.activeFormula],
        formulaMismatch: this.hasFormulaMismatch(),
        tutorialStep: this.tutorialStep,
        day3Intercepts: this.day3Intercepts,
        lateAlerts: this.lateAlerts,
        outagesResolved: this.outagesResolved,
        mutationsAdapted: this.mutationsAdapted,
        monitoredHubs,
        outbreakCount,
        outageCount,
        player: {
          role: "Global Biosurveillance Coordinator",
          selectedHubId: this.selectedHubId
        }
      };
    }
    emitState() {
      this.emit("state", this.getSnapshot());
    }
  };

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

  // src/systems/audioManager.ts
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.55,
        muteStorageKey: "day3_sentinel_muted",
        defaultSfxMinGapMs: 65
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/bgm_telemetry.mp3",
          click: "assets/audio/sfx_click.wav",
          sensor: "assets/audio/sfx_sensor.wav",
          diag: "assets/audio/sfx_diag.wav",
          vaccine: "assets/audio/sfx_vaccine.wav",
          alert: "assets/audio/sfx_alert.wav",
          outage: "assets/audio/sfx_outage.wav",
          power_ok: "assets/audio/sfx_power_ok.wav",
          mutation: "assets/audio/sfx_mutation.wav",
          win: "assets/audio/sfx_win.wav",
          lose: "assets/audio/sfx_lose.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    playSfx(key, rate = 1) {
      this.audio.playSfx(key, { rate, jitter: 0.04 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var MapScene = class extends import_phaser.default.Scene {
    sim;
    snapshot;
    mapImage;
    arcGfx;
    ringGfx;
    hubVisuals = /* @__PURE__ */ new Map();
    flightEdges = [];
    activeCallouts = [];
    mapBounds = { x: 0, y: 0, w: 1280, h: 720 };
    panX = 0;
    isDragging = false;
    dragStartX = 0;
    panStartX = 0;
    dragMoved = false;
    animTime = 0;
    boundOnResize;
    boundOnState;
    boundOnCallout;
    constructor() {
      super({ key: "MapScene" });
    }
    bindSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("world_map", "assets/backgrounds/world_map.png");
      this.load.image("sensor_node", "assets/sprites/sensor_node.png");
      this.load.image("vaccine_pod", "assets/sprites/vaccine_pod.png");
      this.load.image("generator_core", "assets/sprites/generator_core.png");
    }
    create() {
      this.cameras.main.setBackgroundColor("#050b14");
      this.snapshot = this.sim.getSnapshot();
      this.hubVisuals.clear();
      this.flightEdges = [];
      this.activeCallouts = [];
      this.panX = 0;
      this.isDragging = false;
      this.dragStartX = 0;
      this.panStartX = 0;
      this.dragMoved = false;
      const seen = /* @__PURE__ */ new Set();
      for (const h of this.snapshot.hubs) {
        for (const n of h.neighbors) {
          const key = h.id < n ? `${h.id}-${n}` : `${n}-${h.id}`;
          if (!seen.has(key)) {
            seen.add(key);
            this.flightEdges.push({
              fromId: h.id,
              toId: n,
              phase: seen.size * 0.17 % 1,
              speed: 0.14 + seen.size % 3 * 0.03
            });
          }
        }
      }
      this.mapImage = this.add.image(0, 0, "world_map").setOrigin(0.5, 0.5).setAlpha(0.95);
      this.arcGfx = this.add.graphics().setDepth(2);
      this.ringGfx = this.add.graphics().setDepth(4);
      for (const hub of this.snapshot.hubs) {
        const hitZone = this.add.zone(0, 0, 54, 54).setDepth(10).setInteractive({ useHandCursor: true });
        hitZone.on("pointerup", () => {
          if (this.dragMoved) return;
          if (this.snapshot.screen === "playing") {
            this.sim.selectHub(hub.id);
          }
        });
        const sensorSprite = this.add.image(0, 0, "sensor_node").setDepth(5).setDisplaySize(22, 22).setVisible(false);
        const vaccineSprite = this.add.image(0, 0, "vaccine_pod").setDepth(6).setDisplaySize(18, 18).setVisible(false);
        const genSprite = this.add.image(0, 0, "generator_core").setDepth(7).setDisplaySize(22, 22).setVisible(false);
        const label = this.add.text(0, 0, hub.name.toUpperCase(), {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#d9f3ff",
          stroke: "#040b14",
          strokeThickness: 4
        }).setOrigin(0.5, 0).setDepth(8);
        this.hubVisuals.set(hub.id, {
          hubId: hub.id,
          hitZone,
          label,
          sensorSprite,
          vaccineSprite,
          genSprite
        });
      }
      this.input.on("pointerdown", (pointer) => {
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.panStartX = this.panX;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging) return;
        const dx = pointer.x - this.dragStartX;
        if (Math.abs(dx) > 8) {
          this.dragMoved = true;
        }
        const maxPan = Math.max(0, (this.mapBounds.w - this.scale.width) * 0.5);
        if (maxPan > 4) {
          this.panX = import_phaser.default.Math.Clamp(this.panStartX + dx, -maxPan, maxPan);
          this.updateMapLayout();
        }
      });
      this.input.on("pointerup", () => {
        this.isDragging = false;
      });
      this.boundOnState = (snap) => {
        this.snapshot = snap;
      };
      this.sim.on("state", this.boundOnState);
      this.boundOnCallout = (callout) => {
        this.spawnCallout(callout);
      };
      this.sim.on("callout", this.boundOnCallout);
      this.boundOnResize = () => {
        this.updateMapLayout();
      };
      this.scale.on("resize", this.boundOnResize);
      this.events.once("shutdown", () => {
        if (this.boundOnResize) this.scale.off("resize", this.boundOnResize);
        if (this.boundOnState) this.sim.off("state", this.boundOnState);
        if (this.boundOnCallout) this.sim.off("callout", this.boundOnCallout);
      });
      this.updateMapLayout();
    }
    updateMapLayout() {
      const vw = this.scale.width;
      const vh = this.scale.height;
      const mapAspect = 2;
      let drawW = vw;
      let drawH = drawW / mapAspect;
      if (vw < vh) {
        drawH = Math.max(vh * 0.58, 420);
        drawW = drawH * mapAspect;
      } else if (drawH < vh * 0.86) {
        drawH = vh * 0.92;
        drawW = drawH * mapAspect;
        if (drawW > vw * 1.04) {
          drawW = vw * 1.02;
          drawH = drawW / mapAspect;
        }
      }
      const maxPan = Math.max(0, (drawW - vw) * 0.5);
      this.panX = import_phaser.default.Math.Clamp(this.panX, -maxPan, maxPan);
      const cx = vw * 0.5 + this.panX;
      const cy = vh * 0.52;
      this.mapImage.setPosition(cx, cy).setDisplaySize(drawW, drawH);
      this.mapBounds = {
        x: cx - drawW * 0.5,
        y: cy - drawH * 0.5,
        w: drawW,
        h: drawH
      };
      for (const hub of this.snapshot.hubs) {
        const pos = this.hubToScreen(hub);
        const vis = this.hubVisuals.get(hub.id);
        if (!vis) continue;
        vis.hitZone.setPosition(pos.x, pos.y);
        vis.label.setPosition(pos.x, pos.y + 22);
        vis.sensorSprite.setPosition(pos.x, pos.y);
        vis.vaccineSprite.setPosition(pos.x + 17, pos.y - 16);
        vis.genSprite.setPosition(pos.x, pos.y - 24);
      }
    }
    hubToScreen(hub) {
      return {
        x: this.mapBounds.x + hub.nx * this.mapBounds.w,
        y: this.mapBounds.y + hub.ny * this.mapBounds.h
      };
    }
    spawnCallout(callout) {
      const hub = this.snapshot.hubs.find((h) => h.id === callout.hubId);
      if (!hub) return;
      const pos = this.hubToScreen(hub);
      const nearbyCount = this.activeCallouts.filter(
        (c) => Math.abs(c.textObj.x - pos.x) < 40 && c.life < 0.8
      ).length;
      const txt = this.add.text(pos.x, pos.y - 26 - nearbyCount * 18, callout.text, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: callout.color,
        stroke: "#040b14",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.activeCallouts.push({ textObj: txt, life: 0, maxLife: 1.8 });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.animTime += dt;
      this.sim.step(dt);
      this.drawFlightArcs(dt);
      this.drawHubRings();
      this.updateCallouts(dt);
    }
    drawFlightArcs(dt) {
      this.arcGfx.clear();
      const hubMap = /* @__PURE__ */ new Map();
      for (const h of this.snapshot.hubs) hubMap.set(h.id, h);
      for (const edge of this.flightEdges) {
        const a = hubMap.get(edge.fromId);
        const b = hubMap.get(edge.toId);
        if (!a || !b) continue;
        const pa = this.hubToScreen(a);
        const pb = this.hubToScreen(b);
        const dist = import_phaser.default.Math.Distance.Between(pa.x, pa.y, pb.x, pb.y);
        const midX = (pa.x + pb.x) * 0.5;
        const midY = (pa.y + pb.y) * 0.5 - Math.min(48, dist * 0.14);
        const dangerous = a.infected && a.detected && a.severity > 15 || b.infected && b.detected && b.severity > 15;
        const lineColor = dangerous ? 16731501 : 3725813;
        const lineAlpha = dangerous ? 0.36 : 0.16;
        this.arcGfx.lineStyle(dangerous ? 2 : 1.2, lineColor, lineAlpha);
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(pa.x, pa.y),
          new import_phaser.default.Math.Vector2(midX, midY),
          new import_phaser.default.Math.Vector2(pb.x, pb.y)
        );
        curve.draw(this.arcGfx, 20);
        edge.phase = (edge.phase + edge.speed * dt) % 1;
        const pt = curve.getPoint(edge.phase);
        this.arcGfx.fillStyle(dangerous ? 16740493 : 8319743, dangerous ? 0.95 : 0.72);
        this.arcGfx.fillCircle(pt.x, pt.y, dangerous ? 3.2 : 2.2);
      }
    }
    drawHubRings() {
      this.ringGfx.clear();
      const tutStep = TUTORIAL_STEPS.find((t) => t.step === this.snapshot.tutorialStep);
      for (const hub of this.snapshot.hubs) {
        const pos = this.hubToScreen(hub);
        const vis = this.hubVisuals.get(hub.id);
        const isSelected = this.snapshot.selectedHubId === hub.id;
        const isTutTarget = tutStep?.targetHubId === hub.id;
        if (hub.hasSensor) {
          if (hub.outageDays > 0) {
            const flicker = Math.sin(this.animTime * 26 + hub.nx * 20) > 0.15 ? 0.28 : 0.08;
            this.ringGfx.lineStyle(2, 3725813, flicker);
            this.ringGfx.strokeCircle(pos.x, pos.y, 17);
            const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 7.5);
            const warnRadius = 21 + pulse * 8;
            this.ringGfx.lineStyle(3, 16726876, 0.55 + pulse * 0.45);
            this.ringGfx.strokeCircle(pos.x, pos.y, warnRadius);
            this.ringGfx.fillStyle(16726876, 0.14 + pulse * 0.12);
            this.ringGfx.fillCircle(pos.x, pos.y, 20);
          } else {
            const sonarPhase = (this.animTime * 0.65 + hub.nx * 3) % 1;
            this.ringGfx.lineStyle(2, 3725813, (1 - sonarPhase) * 0.65);
            this.ringGfx.strokeCircle(pos.x, pos.y, 14 + sonarPhase * 20);
            this.ringGfx.lineStyle(2.5, 3725813, 0.9);
            this.ringGfx.strokeCircle(pos.x, pos.y, 16);
            this.ringGfx.fillStyle(3725813, 0.14);
            this.ringGfx.fillCircle(pos.x, pos.y, 16);
          }
        } else {
          this.ringGfx.lineStyle(1.5, 7047848, 0.6);
          this.ringGfx.strokeCircle(pos.x, pos.y, 9);
          this.ringGfx.fillStyle(1453124, 0.9);
          this.ringGfx.fillCircle(pos.x, pos.y, 6);
        }
        if (hub.infected && hub.detected) {
          const isSevere = hub.severity >= 24 || !hub.detectedEarly;
          const color = isSevere ? 16731501 : 16758861;
          const pulse = this.animTime * 1.4 % 1;
          this.ringGfx.lineStyle(2.5, color, (1 - pulse) * 0.9);
          this.ringGfx.strokeCircle(pos.x, pos.y, 12 + pulse * 24);
          this.ringGfx.fillStyle(color, 0.28);
          this.ringGfx.fillCircle(pos.x, pos.y, 12 + Math.min(10, hub.severity * 0.1));
        }
        if (hub.immunity > 0) {
          const startAngle = -Math.PI / 2;
          const endAngle = startAngle + Math.PI * 2 * hub.immunity / 100;
          this.ringGfx.lineStyle(3.2, 3465377, 0.95);
          this.ringGfx.beginPath();
          this.ringGfx.arc(pos.x, pos.y, 21, startAngle, endAngle, false);
          this.ringGfx.strokePath();
        }
        if (isSelected || isTutTarget) {
          const r = isTutTarget ? 27 + Math.sin(this.animTime * 6) * 4 : 26;
          const col = isTutTarget ? 16765286 : 16777215;
          this.ringGfx.lineStyle(2, col, 0.9);
          this.ringGfx.strokeCircle(pos.x, pos.y, r);
        }
        if (vis) {
          vis.sensorSprite.setVisible(hub.hasSensor);
          vis.sensorSprite.setAlpha(hub.outageDays > 0 ? 0.35 : 0.95);
          vis.vaccineSprite.setVisible(hub.vaccinated);
          vis.genSprite.setVisible(hub.outageDays > 0);
          if (hub.outageDays > 0) {
            vis.genSprite.setScale(0.085 + 0.015 * Math.sin(this.animTime * 9));
          }
          vis.label.setColor(
            hub.outageDays > 0 ? "#ff8ea3" : hub.infected && hub.detected ? "#ffd080" : hub.hasSensor ? "#aef3ff" : "#b7cee2"
          );
        }
      }
    }
    updateCallouts(dt) {
      for (let i = this.activeCallouts.length - 1; i >= 0; i--) {
        const c = this.activeCallouts[i];
        c.life += dt;
        c.textObj.y -= dt * 22;
        c.textObj.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
        if (c.life >= c.maxLife) {
          c.textObj.destroy();
          this.activeCallouts.splice(i, 1);
        }
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    sound;
    toastTimer = null;
    currentModal = "none";
    // Cached DOM references
    topHud = document.getElementById("top-hud");
    bottomArea = document.getElementById("bottom-area");
    titleOverlay = document.getElementById("title-overlay");
    eduModal = document.getElementById("edu-modal");
    vaccineModal = document.getElementById("vaccine-modal");
    glossaryModal = document.getElementById("glossary-modal");
    endModal = document.getElementById("end-modal");
    hudDay = document.getElementById("hud-day");
    hudSpread = document.getElementById("hud-spread");
    hudSpreadFill = document.getElementById("hud-spread-fill");
    hudBudget = document.getElementById("hud-budget");
    hudRp = document.getElementById("hud-rp");
    btnPause = document.getElementById("btn-pause");
    btnSpeed1 = document.getElementById("btn-speed1");
    btnSpeed2 = document.getElementById("btn-speed2");
    btnVaccineLab = document.getElementById("btn-vaccine-lab");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepTag = document.getElementById("tut-step-tag");
    tutStepText = document.getElementById("tut-step-text");
    btnSkipTutorial = document.getElementById("btn-skip-tutorial");
    eventToast = document.getElementById("event-toast");
    mapHint = document.getElementById("map-hint");
    hubDock = document.getElementById("hub-dock");
    dockHubName = document.getElementById("dock-hub-name");
    dockHubRegion = document.getElementById("dock-hub-region");
    dockBadges = document.getElementById("dock-badges");
    dockActions = document.getElementById("dock-actions");
    btnCloseDock = document.getElementById("btn-close-dock");
    eduTitle = document.getElementById("edu-title");
    eduBody = document.getElementById("edu-body");
    eduRealworld = document.getElementById("edu-realworld");
    btnEduOk = document.getElementById("btn-edu-ok");
    vaccineStrainInfo = document.getElementById("vaccine-strain-info");
    vaccineTraitGrid = document.getElementById("vaccine-trait-grid");
    btnBoostGlobal = document.getElementById("btn-boost-global");
    btnCloseVaccine = document.getElementById("btn-close-vaccine");
    glossaryList = document.getElementById("glossary-list");
    btnCloseGlossary = document.getElementById("btn-close-glossary");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endBody = document.getElementById("end-body");
    endStats = document.getElementById("end-stats");
    btnRestart = document.getElementById("btn-restart");
    btnStartGame = document.getElementById("btn-start-game");
    lastSnap;
    lastDockKey = "";
    constructor(sim, sound) {
      this.sim = sim;
      this.sound = sound;
      this.lastSnap = sim.getSnapshot();
      this.populateGlossary();
      this.bindControls();
      this.bindEvents();
      this.render(this.lastSnap);
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of Object.values(GLOSSARY)) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `<h4>${entry.title}</h4><p>${entry.plainExplanation}</p>`;
        this.glossaryList.appendChild(div);
      }
    }
    bindControls() {
      this.btnStartGame.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sim.startGame();
      });
      this.btnRestart.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sim.startGame();
      });
      this.btnPause.addEventListener("click", () => {
        this.sim.setSpeed(this.lastSnap.speed === 0 ? 1 : 0);
      });
      this.btnSpeed1.addEventListener("click", () => this.sim.setSpeed(1));
      this.btnSpeed2.addEventListener("click", () => this.sim.setSpeed(2));
      this.btnVaccineLab.addEventListener("click", () => this.openVaccineModal());
      this.btnCloseVaccine.addEventListener("click", () => this.closeModal());
      this.btnBoostGlobal.addEventListener("click", () => {
        this.sim.boostRegionalImmunity();
        this.renderVaccineModal(this.sim.getSnapshot());
      });
      this.btnGlossary.addEventListener("click", () => this.openGlossaryModal());
      this.btnCloseGlossary.addEventListener("click", () => this.closeModal());
      this.btnEduOk.addEventListener("click", () => this.closeModal());
      this.btnSkipTutorial.addEventListener("click", () => this.sim.skipTutorial());
      this.btnCloseDock.addEventListener("click", () => this.sim.selectHub(null));
      this.btnMute.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "MUTE" : "SFX";
      });
    }
    bindEvents() {
      this.sim.on("state", (snap) => {
        this.lastSnap = snap;
        this.render(snap);
      });
      this.sim.on("concept", (key) => {
        this.showConceptModal(key);
      });
      this.sim.on("toast", ({ text, tone }) => {
        this.showToast(text, tone);
      });
      this.sim.on("sfx", (key) => {
        this.sound.playSfx(key);
      });
    }
    uiLayer = document.getElementById("ui-layer");
    showConceptModal(key) {
      const entry = GLOSSARY[key];
      if (!entry) return;
      this.currentModal = "edu";
      this.eduTitle.textContent = entry.title;
      this.eduBody.textContent = entry.plainExplanation;
      this.eduRealworld.textContent = entry.realWorldLink;
      this.uiLayer.classList.add("hidden");
      this.eduModal.classList.remove("hidden");
      this.vaccineModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.sim.setModalPaused(true);
    }
    openVaccineModal() {
      if (this.lastSnap.screen !== "playing") return;
      this.sound.playSfx("click");
      this.currentModal = "vaccine";
      this.uiLayer.classList.add("hidden");
      this.vaccineModal.classList.remove("hidden");
      this.eduModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.sim.setModalPaused(true);
      this.renderVaccineModal(this.sim.getSnapshot());
    }
    openGlossaryModal() {
      if (this.lastSnap.screen !== "playing") return;
      this.sound.playSfx("click");
      this.currentModal = "glossary";
      this.uiLayer.classList.add("hidden");
      this.glossaryModal.classList.remove("hidden");
      this.eduModal.classList.add("hidden");
      this.vaccineModal.classList.add("hidden");
      this.sim.setModalPaused(true);
    }
    closeModal() {
      if (this.currentModal === "none") return;
      this.sound.playSfx("click");
      this.currentModal = "none";
      this.eduModal.classList.add("hidden");
      this.vaccineModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
      this.sim.setModalPaused(false);
    }
    showToast(text, tone) {
      if (this.lastSnap.tutorialStep > 0) return;
      this.eventToast.textContent = text;
      this.eventToast.className = tone === "amber" ? "" : tone;
      this.eventToast.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.eventToast.classList.add("hidden");
      }, 5200);
    }
    render(snap) {
      const isTitle = snap.screen === "title";
      const isPlaying = snap.screen === "playing";
      const isEnd = snap.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", !isPlaying);
      this.bottomArea.classList.toggle("hidden", !isPlaying);
      this.endModal.classList.toggle("hidden", !isEnd);
      if (isEnd) {
        this.renderEndModal(snap);
        return;
      }
      if (!isPlaying) return;
      const dayStr = String(snap.day).padStart(2, "0");
      this.hudDay.textContent = `DAY ${dayStr}/${snap.maxDays}`;
      this.hudSpread.textContent = `${snap.globalSpread}%`;
      this.hudSpread.className = snap.globalSpread >= 65 ? "stat-value crimson" : snap.globalSpread >= 30 ? "stat-value amber" : "stat-value cyan";
      this.hudSpreadFill.style.width = `${snap.globalSpread}%`;
      this.hudBudget.textContent = `$${snap.budget}`;
      this.hudRp.textContent = `${snap.researchPoints} RP`;
      this.btnPause.classList.toggle("active", snap.speed === 0);
      this.btnSpeed1.classList.toggle("active", snap.speed === 1);
      this.btnSpeed2.classList.toggle("active", snap.speed === 2);
      this.btnMute.textContent = this.sound.isMuted() ? "MUTE" : "SFX";
      this.btnVaccineLab.classList.toggle("alert-pulse", snap.formulaMismatch);
      this.btnVaccineLab.textContent = snap.formulaMismatch ? "Adapt Vaccine!" : "Vaccine Lab";
      const tut = TUTORIAL_STEPS.find((t) => t.step === snap.tutorialStep);
      if (tut) {
        this.tutorialBanner.classList.remove("hidden");
        this.eventToast.classList.add("hidden");
        this.tutStepTag.textContent = tut.tag;
        this.tutStepText.textContent = tut.text;
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
      const hub = snap.hubs.find((h) => h.id === snap.selectedHubId) ?? null;
      if (hub) {
        this.mapHint.classList.add("hidden");
        this.hubDock.classList.remove("hidden");
        this.renderHubDock(hub, snap);
      } else {
        this.lastDockKey = "";
        this.hubDock.classList.add("hidden");
        this.mapHint.classList.remove("hidden");
      }
      if (this.currentModal === "vaccine") {
        this.renderVaccineModal(snap);
      }
    }
    renderHubDock(hub, snap) {
      this.dockHubName.textContent = hub.name;
      this.dockHubRegion.textContent = hub.region;
      const badges = [];
      if (hub.hasSensor) {
        if (hub.outageDays > 0) {
          badges.push(
            `<span class="badge crimson">${hub.reroutingPower ? "REROUTING POWER" : `GRID OUTAGE (${Math.ceil(hub.outageDays)}d)`}</span>`
          );
        } else {
          badges.push('<span class="badge cyan">SENSOR ONLINE</span>');
        }
      } else {
        badges.push('<span class="badge dim">NO SENSOR</span>');
      }
      if (hub.infected && hub.detected) {
        const tag = hub.detectedEarly ? `DAY ${Math.max(3, Math.floor(hub.infectionAgeDays))} ALERT` : "HOSPITAL OVERFLOW";
        badges.push(
          `<span class="badge ${hub.detectedEarly ? "amber" : "crimson"}">${tag} \xB7 ${Math.round(hub.severity)}%</span>`
        );
      }
      if (hub.immunity > 0) {
        badges.push(`<span class="badge emerald">IMMUNITY ${Math.round(hub.immunity)}%</span>`);
      }
      this.dockBadges.innerHTML = badges.join("");
      const anyDiscovered = snap.strains.some((s) => s.discovered);
      const dockKey = [
        hub.id,
        hub.hasSensor,
        hub.outageDays > 0,
        hub.reroutingPower,
        hub.infected,
        hub.detected,
        hub.diagnosed,
        hub.vaccinated,
        hub.immunity < 95,
        hub.immunity < 100,
        anyDiscovered,
        snap.budget >= GAME_COSTS.sensor,
        snap.budget >= GAME_COSTS.diagnostics,
        snap.budget >= GAME_COSTS.vaccine,
        snap.researchPoints >= GAME_COSTS.immunityBoostRP
      ].join("|");
      if (dockKey === this.lastDockKey) {
        return;
      }
      this.lastDockKey = dockKey;
      this.dockActions.innerHTML = "";
      if (hub.hasSensor && hub.outageDays > 0) {
        const btn = this.createActionButton(
          "assets/sprites/generator_core.png",
          hub.reroutingPower ? "Generators Active" : "Reroute Power",
          hub.reroutingPower ? "Restoring..." : "FREE \xB7 Fast Restore",
          "urgent",
          hub.reroutingPower,
          () => this.sim.reroutePower(hub.id)
        );
        this.dockActions.appendChild(btn);
      }
      if (!hub.hasSensor) {
        const canAfford = snap.budget >= GAME_COSTS.sensor;
        const btn = this.createActionButton(
          "assets/sprites/sensor_node.png",
          "Deploy Sensor",
          `$${GAME_COSTS.sensor} \xB7 Day 3 Radar`,
          "primary",
          !canAfford,
          () => this.sim.deploySensor(hub.id)
        );
        this.dockActions.appendChild(btn);
      }
      if (hub.infected && hub.detected && !hub.diagnosed) {
        const canAfford = snap.budget >= GAME_COSTS.diagnostics;
        const btn = this.createActionButton(
          "assets/sprites/sensor_node.png",
          "Run Diagnostics",
          `$${GAME_COSTS.diagnostics} \xB7 +25 RP`,
          "primary",
          !canAfford,
          () => this.sim.runDiagnostics(hub.id)
        );
        this.dockActions.appendChild(btn);
      }
      const canVaccinateHere = hub.infected && hub.diagnosed || !hub.infected && anyDiscovered && hub.immunity < 95;
      if (canVaccinateHere) {
        const canAfford = snap.budget >= GAME_COSTS.vaccine;
        const btn = this.createActionButton(
          "assets/sprites/vaccine_pod.png",
          hub.vaccinated ? "Re-Deploy Vaccine" : "Deploy Vaccine",
          `$${GAME_COSTS.vaccine} \xB7 Build Immunity`,
          "vaccine",
          !canAfford,
          () => this.sim.deployVaccine(hub.id)
        );
        this.dockActions.appendChild(btn);
      }
      if (hub.vaccinated || hub.hasSensor) {
        const canAffordRP = snap.researchPoints >= GAME_COSTS.immunityBoostRP && hub.immunity < 100;
        const btn = this.createActionButton(
          "assets/sprites/vaccine_pod.png",
          "Boost Immunity",
          `${GAME_COSTS.immunityBoostRP} RP \xB7 +45% Instant`,
          "",
          !canAffordRP,
          () => this.sim.boostRegionalImmunity(hub.id)
        );
        this.dockActions.appendChild(btn);
      }
    }
    createActionButton(iconSrc, title, sub, extraClass, disabled, onClick) {
      const btn = document.createElement("button");
      btn.className = `action-btn ${extraClass}`.trim();
      btn.disabled = disabled;
      btn.innerHTML = `
      <img class="action-icon" src="${iconSrc}" alt="" />
      <span class="action-meta">
        <span class="action-title">${title}</span>
        <span class="action-sub">${sub}</span>
      </span>
    `;
      btn.addEventListener("click", onClick);
      return btn;
    }
    renderVaccineModal(snap) {
      const strain = snap.strains[0];
      const neededNames = strain.traits.map((id) => TRAITS.find((t) => t.id === id)?.name ?? id).join(" + ");
      const matchCount = strain.traits.filter((t) => snap.activeFormula.includes(t)).length;
      const pct = Math.round(matchCount / Math.max(1, strain.traits.length) * 100);
      this.vaccineStrainInfo.innerHTML = `
      Active Strain: <strong>${strain.name}</strong><br/>
      Required Traits: <strong style="color:#ffb84d">${neededNames}</strong> \xB7 Current Formula Match:
      <strong style="color:${pct === 100 ? "#34e0a1" : "#ff4d6d"}">${pct}%</strong>
    `;
      this.vaccineTraitGrid.innerHTML = "";
      for (const trait of TRAITS) {
        const selected = snap.activeFormula.includes(trait.id);
        const needed = strain.traits.includes(trait.id);
        const card = document.createElement("button");
        card.className = `trait-card ${selected ? "selected" : ""} ${needed && !selected ? "needed" : ""}`;
        card.innerHTML = `
        <span class="trait-name">
          <span>${trait.name}</span>
          <span>${selected ? "\u2713 ACTIVE" : needed ? "\u2605 NEEDED" : "+"}</span>
        </span>
        <span class="trait-desc">${trait.shortDesc}</span>
      `;
        card.addEventListener("click", () => {
          this.sim.toggleFormulaTrait(trait.id);
        });
        this.vaccineTraitGrid.appendChild(card);
      }
      const hasVaccinated = snap.hubs.some((h) => h.vaccinated || h.immunity > 0);
      this.btnBoostGlobal.disabled = snap.researchPoints < GAME_COSTS.immunityBoostRP || !hasVaccinated;
      this.btnBoostGlobal.textContent = `Boost All Immunity (${GAME_COSTS.immunityBoostRP} RP)`;
    }
    renderEndModal(snap) {
      if (snap.victory) {
        this.endKicker.textContent = "90-Day Biosurveillance Mission Complete";
        this.endTitle.textContent = "PANDEMIC PREVENTED";
        this.endBody.textContent = "Your global early-warning wastewater network intercepted novel spillovers at Day 3 and adapted modular vaccines faster than mutations could spread!";
      } else {
        this.endKicker.textContent = "Global Spread Critical (100%)";
        this.endTitle.textContent = "OUTBREAK UNCONTAINED";
        this.endBody.textContent = "Unmonitored outbreaks and power outages let the novel strain spread globally. Expand wastewater sensors early and keep emergency generators ready!";
      }
      const grade = !snap.victory ? "C" : snap.peakSpread < 20 && snap.day3Intercepts >= 2 ? "S" : snap.peakSpread < 45 ? "A" : "B";
      this.endStats.innerHTML = `
      <div class="summary-box"><div class="stat-label">Mission Grade</div><div class="stat-value emerald">${grade} (${snap.score} pts)</div></div>
      <div class="summary-box"><div class="stat-label">Day 3 Intercepts</div><div class="stat-value cyan">${snap.day3Intercepts}</div></div>
      <div class="summary-box"><div class="stat-label">Peak Global Spread</div><div class="stat-value amber">${snap.peakSpread}%</div></div>
      <div class="summary-box"><div class="stat-label">Outages Resolved</div><div class="stat-value cyan">${snap.outagesResolved}</div></div>
    `;
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new BiosurveillanceSim();
    const sound = new SoundController();
    void sound.preload();
    const mapScene = new MapScene();
    mapScene.bindSimulation(sim);
    const hud = new HudController(sim, sound);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "canvas-host",
      backgroundColor: "#050b14",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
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
        });
      }
    });
    window.addEventListener("keydown", (e) => {
      const snap = sim.getSnapshot();
      if (snap.screen !== "playing") {
        if (e.code === "Enter" || e.code === "Space") {
          sound.unlockAndStartBgm();
          sim.startGame();
        }
        return;
      }
      if (e.code === "Escape") {
        hud.closeModal();
      } else if (e.code === "Space") {
        e.preventDefault();
        sim.setSpeed(snap.speed === 0 ? 1 : 0);
      } else if (e.key === "1") {
        sim.setSpeed(1);
      } else if (e.key === "2") {
        sim.setSpeed(2);
      } else if (e.key === "v" || e.key === "V") {
        hud.openVaccineModal();
      } else if (e.key === "m" || e.key === "M") {
        sound.toggleMute();
      }
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.setSpeed(0);
      },
      resume() {
        sim.setSpeed(1);
      },
      startGame() {
        sound.unlockAndStartBgm();
        sim.startGame();
      },
      selectHub(hubId) {
        sim.selectHub(hubId);
      },
      dismissModal() {
        hud.closeModal();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTVvZFZoSi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9kYXRhL3dvcmxkRGF0YS50cyIsICIuLi9zcmMvc3lzdGVtcy9zaW11bGF0aW9uLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpb01hbmFnZXIudHMiLCAiLi4vc3JjL3NjZW5lcy9NYXBTY2VuZS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQmlvc3VydmVpbGxhbmNlU2ltIH0gZnJvbSAnLi9zeXN0ZW1zL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvTWFuYWdlcic7XG5pbXBvcnQgeyBNYXBTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01hcFNjZW5lJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBsb2NhbCBvZmZsaW5lIE9GTCBmb250cyBiZWZvcmUgcmVuZGVyaW5nIFBoYXNlciBjYW52YXMgbGFiZWxzXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IEJpb3N1cnZlaWxsYW5jZVNpbSgpO1xuICBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZENvbnRyb2xsZXIoKTtcbiAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgY29uc3QgbWFwU2NlbmUgPSBuZXcgTWFwU2NlbmUoKTtcbiAgbWFwU2NlbmUuYmluZFNpbXVsYXRpb24oc2ltKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIHNvdW5kKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdjYW52YXMtaG9zdCcsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA1MGIxNCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFttYXBTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEd1YXJkIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgcGxheWVyc1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBzaW0uc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGUuY29kZSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIGh1ZC5jbG9zZU1vZGFsKCk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS5zZXRTcGVlZChzbmFwLnNwZWVkID09PSAwID8gMSA6IDApO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcxJykge1xuICAgICAgc2ltLnNldFNwZWVkKDEpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJykge1xuICAgICAgc2ltLnNldFNwZWVkKDIpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICd2JyB8fCBlLmtleSA9PT0gJ1YnKSB7XG4gICAgICBodWQub3BlblZhY2NpbmVNb2RhbCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICBzb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBEZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIGluc3BlY3Rpb24gYW5kIHBsYXl0ZXN0aW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjEpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFNwZWVkKDApO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnNldFNwZWVkKDEpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHNlbGVjdEh1YihodWJJZDogc3RyaW5nIHwgbnVsbCkge1xuICAgICAgc2ltLnNlbGVjdEh1YihodWJJZCk7XG4gICAgfSxcbiAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICBodWQuY2xvc2VNb2RhbCgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IENvbmNlcHRLZXksIEdsb3NzYXJ5RW50cnksIEh1YkNvbmZpZywgVHJhaXRJbmZvLCBUdXRvcmlhbFN0ZXBJbmZvIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgSFVCX0NPTkZJR1M6IEh1YkNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdueWMnLFxuICAgIG5hbWU6ICdOZXcgWW9yaycsXG4gICAgcmVnaW9uOiAnTm9ydGggQW1lcmljYScsXG4gICAgbng6IDAuMjc1LFxuICAgIG55OiAwLjM1NSxcbiAgICBuZWlnaGJvcnM6IFsnbWV4JywgJ2xvbicsICdzYW8nXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWV4JyxcbiAgICBuYW1lOiAnTWV4aWNvIENpdHknLFxuICAgIHJlZ2lvbjogJ0NlbnRyYWwgQW1lcmljYScsXG4gICAgbng6IDAuMjA1LFxuICAgIG55OiAwLjQ1NSxcbiAgICBuZWlnaGJvcnM6IFsnbnljJywgJ3NhbyddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYW8nLFxuICAgIG5hbWU6ICdTXHUwMEUzbyBQYXVsbycsXG4gICAgcmVnaW9uOiAnU291dGggQW1lcmljYScsXG4gICAgbng6IDAuMzY1LFxuICAgIG55OiAwLjY2NSxcbiAgICBuZWlnaGJvcnM6IFsnbnljJywgJ21leCcsICdsYWcnLCAnbG9uJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvbicsXG4gICAgbmFtZTogJ0xvbmRvbicsXG4gICAgcmVnaW9uOiAnV2VzdGVybiBFdXJvcGUnLFxuICAgIG54OiAwLjQ4NSxcbiAgICBueTogMC4yODUsXG4gICAgbmVpZ2hib3JzOiBbJ255YycsICdmcmEnLCAnbGFnJywgJ3NhbyddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmcmEnLFxuICAgIG5hbWU6ICdGcmFua2Z1cnQnLFxuICAgIHJlZ2lvbjogJ0NlbnRyYWwgRXVyb3BlJyxcbiAgICBueDogMC41NDIsXG4gICAgbnk6IDAuMzIyLFxuICAgIG5laWdoYm9yczogWydsb24nLCAnY2FpJywgJ211bSddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsYWcnLFxuICAgIG5hbWU6ICdMYWdvcycsXG4gICAgcmVnaW9uOiAnV2VzdCBBZnJpY2EnLFxuICAgIG54OiAwLjUwNSxcbiAgICBueTogMC41MjUsXG4gICAgbmVpZ2hib3JzOiBbJ2xvbicsICdzYW8nLCAnY2FpJywgJ25haSddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYWknLFxuICAgIG5hbWU6ICdDYWlybycsXG4gICAgcmVnaW9uOiAnTUVOQScsXG4gICAgbng6IDAuNTc1LFxuICAgIG55OiAwLjQxLFxuICAgIG5laWdoYm9yczogWydmcmEnLCAnbGFnJywgJ25haScsICdtdW0nXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmFpJyxcbiAgICBuYW1lOiAnTmFpcm9iaScsXG4gICAgcmVnaW9uOiAnRWFzdCBBZnJpY2EnLFxuICAgIG54OiAwLjU5NSxcbiAgICBueTogMC41NjUsXG4gICAgbmVpZ2hib3JzOiBbJ2xhZycsICdjYWknLCAnbXVtJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ211bScsXG4gICAgbmFtZTogJ011bWJhaScsXG4gICAgcmVnaW9uOiAnU291dGggQXNpYScsXG4gICAgbng6IDAuNjk1LFxuICAgIG55OiAwLjQ1NSxcbiAgICBuZWlnaGJvcnM6IFsnZnJhJywgJ2NhaScsICduYWknLCAnc2luJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NpbicsXG4gICAgbmFtZTogJ1NpbmdhcG9yZScsXG4gICAgcmVnaW9uOiAnU0UgQXNpYScsXG4gICAgbng6IDAuNzgsXG4gICAgbnk6IDAuNTUsXG4gICAgbmVpZ2hib3JzOiBbJ211bScsICd0b2snLCAnc3lkJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RvaycsXG4gICAgbmFtZTogJ1Rva3lvJyxcbiAgICByZWdpb246ICdFYXN0IEFzaWEnLFxuICAgIG54OiAwLjg4NSxcbiAgICBueTogMC4zNzUsXG4gICAgbmVpZ2hib3JzOiBbJ3NpbicsICdzeWQnLCAnbnljJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N5ZCcsXG4gICAgbmFtZTogJ1N5ZG5leScsXG4gICAgcmVnaW9uOiAnT2NlYW5pYScsXG4gICAgbng6IDAuOTA1LFxuICAgIG55OiAwLjcxNSxcbiAgICBuZWlnaGJvcnM6IFsnc2luJywgJ3RvayddLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRSQUlUUzogVHJhaXRJbmZvW10gPSBbXG4gIHtcbiAgICBpZDogJ3NwaWtlX2EnLFxuICAgIG5hbWU6ICdTcGlrZS1BJyxcbiAgICBzaG9ydERlc2M6ICdUYXJnZXRzIG91dGVyIHN1cmZhY2UgcHJvdGVpbnMgdXNlZCB0byBlbnRlciBjZWxscy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXBzaWRfYicsXG4gICAgbmFtZTogJ0NhcHNpZC1CJyxcbiAgICBzaG9ydERlc2M6ICdSZWNvZ25pemVzIHRoZSBwcm90ZWN0aXZlIGlubmVyIHByb3RlaW4gc2hlbGwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZW52ZWxvcGVfYycsXG4gICAgbmFtZTogJ0VudmVsb3BlLUMnLFxuICAgIHNob3J0RGVzYzogJ0Jsb2NrcyB0aGUgbGlwaWQgY29hdCBhcm91bmQgcmVzcGlyYXRvcnkgdmlydXNlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkcmlmdF94JyxcbiAgICBuYW1lOiAnRHJpZnQtWCcsXG4gICAgc2hvcnREZXNjOiAnQ291bnRlcnMgcmFwaWQgc3VyZmFjZSBtdXRhdGlvbnMgdGhhdCBkb2RnZSBvbGRlciBzaG90cy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aGVybWFsX3NoaWVsZCcsXG4gICAgbmFtZTogJ1RoZXJtYWwtU2hpZWxkJyxcbiAgICBzaG9ydERlc2M6ICdTdGFiaWxpemVzIHByb3RlY3Rpb24gYWdhaW5zdCBoZWF0LXRvbGVyYW50IHN0cmFpbnMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogUmVjb3JkPENvbmNlcHRLZXksIEdsb3NzYXJ5RW50cnk+ID0ge1xuICB3YXN0ZXdhdGVyOiB7XG4gICAga2V5OiAnd2FzdGV3YXRlcicsXG4gICAgdGl0bGU6ICdXYXN0ZXdhdGVyIE1vbml0b3JpbmcnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnUGVvcGxlIHNoZWQgdGlueSB0cmFjZXMgb2YgdmlydXNlcyBpbiBiYXRocm9vbSB3YXRlciBkYXlzIGJlZm9yZSB0aGV5IGZlZWwgc2ljayBvciB2aXNpdCBhIGNsaW5pYy4gVGVzdGluZyBjaXR5IHdhc3Rld2F0ZXIgYXQgbWFqb3IgdHJhdmVsIGh1YnMgYWN0cyBsaWtlIGFuIGVhcmx5LXdhcm5pbmcgcmFkYXJcdTIwMTRzcG90dGluZyBhIGJyYW5kLW5ldyBvdXRicmVhayBhdCBEYXkgMyBpbnN0ZWFkIG9mIERheSA0NSEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBQdWJsaWMgaGVhbHRoIHRlYW1zIGFyb3VuZCB0aGUgd29ybGQgc2FtcGxlIGFpcnBvcnQgYW5kIGNpdHkgd2FzdGV3YXRlciB0byBjYXRjaCBvdXRicmVha3Mgd2Vla3MgYmVmb3JlIGhvc3BpdGFsIGVtZXJnZW5jeSByb29tcyBmaWxsIHVwLicsXG4gIH0sXG4gIG1ldGFnZW5vbWljczoge1xuICAgIGtleTogJ21ldGFnZW5vbWljcycsXG4gICAgdGl0bGU6ICdNZXRhZ2Vub21pY3MnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnSW5zdGVhZCBvZiB0ZXN0aW5nIGZvciBvbmx5IG9uZSBrbm93biBnZXJtIGF0IGEgdGltZSwgbWV0YWdlbm9taWNzIHJlYWRzIGFsbCB0aGUgZ2VuZXRpYyBibHVlcHJpbnRzIGluIGEgd2F0ZXIgc2FtcGxlIGF0IG9uY2UuIFRoYXQgbGV0cyBzY2llbnRpc3RzIHNwb3QgYnJhbmQtbmV3IHZpcnVzZXMgdGhleSBoYXZlIG5ldmVyIHNlZW4gYmVmb3JlLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IEF1dG9tYXRlZCBETkEvUk5BIHNlcXVlbmNlcnMgc2NhbiBtaWxsaW9ucyBvZiBnZW5ldGljIGZyYWdtZW50cyBpbiBob3VycyB0byBmbGFnIHVudXN1YWwgYmlvbG9naWNhbCBzaWduYWxzLicsXG4gIH0sXG4gIGRpYWdub3N0aWNzOiB7XG4gICAga2V5OiAnZGlhZ25vc3RpY3MnLFxuICAgIHRpdGxlOiAnUG9pbnQtb2YtQ2FyZSBEaWFnbm9zdGljcycsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdGYXN0LCBwb3J0YWJsZSB0ZXN0cyBydW4gcmlnaHQgYXQgY2xpbmljcyBvciB0cmFuc2l0IGh1YnMgZ2l2ZSBhbnN3ZXJzIGluIG1pbnV0ZXMgaW5zdGVhZCBvZiB3YWl0aW5nIHdlZWtzIGZvciBhIGRpc3RhbnQgbGFiLiBSdW5uaW5nIGRpYWdub3N0aWNzIGlkZW50aWZpZXMgdGhlIHN0cmFpbiBhbmQgZWFybnMgUmVzZWFyY2ggUG9pbnRzIChSUCkuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogUmFwaWQgbW9sZWN1bGFyIHN3YWJzIGFuZCBDUklTUFItYmFzZWQgdGVzdCBzdHJpcHMgbGV0IGRvY3RvcnMgaXNvbGF0ZSBjYXNlcyBhbmQgcGljayB0aGUgcmlnaHQgbWVkaWNpbmUgb24gdGhlIHNwb3QuJyxcbiAgfSxcbiAgbW9kdWxhcl92YWNjaW5lOiB7XG4gICAga2V5OiAnbW9kdWxhcl92YWNjaW5lJyxcbiAgICB0aXRsZTogJ01vZHVsYXIgUGxhdGZvcm0gVmFjY2luZScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdUaGluayBvZiBhIG1vZHVsYXIgdmFjY2luZSBsaWtlIGEgc25hcC10b2dldGhlciBibHVlcHJpbnQhIFNjaWVudGlzdHMga2VlcCBhIHNhZmUsIHByZS10ZXN0ZWQgZGVsaXZlcnkgc2hlbGwgcmVhZHkgaW4gYWR2YW5jZSwgYW5kIHNpbXBseSBzd2FwIGluIHRoZSBtYXRjaGluZyBnZW5ldGljIHBpZWNlIGZvciBhIG5ldyB2aXJ1cyB0byBidWlsZCByZWdpb25hbCBpbW11bml0eSBmYXN0LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IG1STkEgYW5kIHZpcmFsLXZlY3RvciBwbGF0Zm9ybXMgY2FuIGJlIHVwZGF0ZWQgaW4gZGF5cyBvbmNlIGEgbmV3IHZpcnVzIHNlcXVlbmNlIGlzIHJlYWRcdTIwMTR0dXJuaW5nIHllYXJzIG9mIHdvcmsgaW50byByYXBpZCByZXNwb25zZS4nLFxuICB9LFxuICBtdXRhdGlvbl9wcmVzc3VyZToge1xuICAgIGtleTogJ211dGF0aW9uX3ByZXNzdXJlJyxcbiAgICB0aXRsZTogJ011dGF0aW9uIFByZXNzdXJlJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1doZW4gYSB2aXJ1cyBtdWx0aXBsaWVzIGFjcm9zcyBtYW55IHBlb3BsZSwgdGlueSByYW5kb20gY29weWluZyBtaXN0YWtlcyAoXCJtdXRhdGlvbnNcIikgY2FuIGhlbHAgaXQgc2xpcCBwYXN0IG9sZGVyIHZhY2NpbmVzLiBPcGVuIHRoZSBWYWNjaW5lIExhYiB0byBzbmFwIGluIHRoZSBuZXcgbWF0Y2hpbmcgdHJhaXQsIGFuZCBzcGVuZCBiYW5rZWQgUmVzZWFyY2ggUG9pbnRzIChSUCkgdG8gaW5zdGFudGx5IHVwZ3JhZGUgcmVnaW9uYWwgaW1tdW5pdHkhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogR2Vub21pYyBzdXJ2ZWlsbGFuY2UgdHJhY2tzIG5ldyB2YXJpYW50cyBpbiByZWFsIHRpbWUgc28gdXBkYXRlZCBib29zdGVycyBzdGF5IG9uZSBzdGVwIGFoZWFkIG9mIHZpcmFsIGV2b2x1dGlvbi4nLFxuICB9LFxuICBncmlkX2ZhaWx1cmU6IHtcbiAgICBrZXk6ICdncmlkX2ZhaWx1cmUnLFxuICAgIHRpdGxlOiAnR3JpZCBGYWlsdXJlICYgUG93ZXIgUmVyb3V0aW5nJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1NldmVyZSBzdG9ybXMgb3IgcG93ZXIgZ3JpZCBmYWlsdXJlcyBjYW4ga25vY2sgb3V0IGEgdHJhbnNpdCBodWJcdTIwMTlzIHdhc3Rld2F0ZXIgbW9uaXRvcnMsIG1ha2luZyB0aGUgY3lhbiBzZW5zb3IgcmluZyBmbGlja2VyIGFuZCBmbGFzaCByZWQuIENsaWNrIHRoZSBhZmZlY3RlZCBodWIgYW5kIFJlcm91dGUgUmVzZXJ2ZSBQb3dlciB0aHJvdWdoIGVtZXJnZW5jeSBnZW5lcmF0b3JzIHRvIGJyaW5nIHNlbnNvcnMgYmFjayBvbmxpbmUgZmFzdCEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbC1Xb3JsZCBDb25uZWN0aW9uOiBDcml0aWNhbCBwdWJsaWMtaGVhbHRoIGxhYnMgYW5kIGFpcnBvcnQgdGVsZW1ldHJ5IHJlbGF5cyByZWx5IG9uIGJhY2t1cCBnZW5lcmF0b3JzIGFuZCBtaWNyb2dyaWRzIHNvIGVhcmx5IHdhcm5pbmcgbmV2ZXIgZ29lcyBibGluZC4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBJbmZvW10gPSBbXG4gIHtcbiAgICBzdGVwOiAxLFxuICAgIHRhcmdldEh1YklkOiAnc2luJyxcbiAgICB0YWc6ICdUVVRPUklBTCAxIC8gMyBcdTAwQjcgRUFSTFkgV0FSTklORycsXG4gICAgdGV4dDogJ1RhcCBTaW5nYXBvcmUgKGhpZ2hsaWdodGVkKSBhbmQgY2xpY2sgXCJEZXBsb3kgU2Vuc29yICgkMjUpXCIgdG8gaW5zdGFsbCBhIHdhc3Rld2F0ZXIgZ2Vub21pYyBtb25pdG9yLicsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAyLFxuICAgIHRhcmdldEh1YklkOiAnc2luJyxcbiAgICB0YWc6ICdUVVRPUklBTCAyIC8gMyBcdTAwQjcgREFZIDMgSU5URVJDRVBUJyxcbiAgICB0ZXh0OiAnRGF5IDMgYWxlcnQgYXQgU2luZ2Fwb3JlISBDbGljayBcIlJ1biBEaWFnbm9zdGljcyAoJDE1KVwiIHRvIHJlYWQgdGhlIHN0cmFpblx1MjAxOXMgZ2VuZXRpYyB0cmFpdHMgYmVmb3JlIGl0IHNwcmVhZHMuJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDMsXG4gICAgdGFyZ2V0SHViSWQ6ICdzaW4nLFxuICAgIHRhZzogJ1RVVE9SSUFMIDMgLyAzIFx1MDBCNyBNT0RVTEFSIFZBQ0NJTkUnLFxuICAgIHRleHQ6ICdTdHJhaW4gaWRlbnRpZmllZCEgQ2xpY2sgXCJEZXBsb3kgVmFjY2luZSAoJDMwKVwiIGF0IFNpbmdhcG9yZSB0byBidWlsZCByZWdpb25hbCBpbW11bml0eSBhbmQgc3RvcCB0aGUgb3V0YnJlYWsuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHQU1FX0NPU1RTID0ge1xuICBzZW5zb3I6IDI1LFxuICBkaWFnbm9zdGljczogMTUsXG4gIHZhY2NpbmU6IDMwLFxuICBpbW11bml0eUJvb3N0UlA6IDIwLFxufTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQ29uY2VwdEtleSxcbiAgRmxvYXRpbmdDYWxsb3V0LFxuICBIdWJTdGF0ZSxcbiAgU2NyZWVuTW9kZSxcbiAgU2ltdWxhdGlvblNuYXBzaG90LFxuICBTdHJhaW5TdGF0ZSxcbiAgVHJhaXRJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgR0FNRV9DT1NUUywgSFVCX0NPTkZJR1MgfSBmcm9tICcuLi9kYXRhL3dvcmxkRGF0YSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgc3RhdGU6IChzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpID0+IHZvaWQ7XG4gIGNvbmNlcHQ6IChrZXk6IENvbmNlcHRLZXkpID0+IHZvaWQ7XG4gIHRvYXN0OiAocGF5bG9hZDogeyB0ZXh0OiBzdHJpbmc7IHRvbmU6ICdhbWJlcicgfCAnY3JpbXNvbicgfCAnZW1lcmFsZCcgfSkgPT4gdm9pZDtcbiAgY2FsbG91dDogKGNhbGxvdXQ6IEZsb2F0aW5nQ2FsbG91dCkgPT4gdm9pZDtcbiAgc2Z4OiAoa2V5OiAnY2xpY2snIHwgJ3NlbnNvcicgfCAnZGlhZycgfCAndmFjY2luZScgfCAnYWxlcnQnIHwgJ291dGFnZScgfCAncG93ZXJfb2snIHwgJ211dGF0aW9uJyB8ICd3aW4nIHwgJ2xvc2UnKSA9PiB2b2lkO1xufVxuXG5jb25zdCBNQVhfREFZUyA9IDkwO1xuLyoqIFJlYWwtdGltZSBzZWNvbmRzIHBlciBzaW11bGF0ZWQgZGF5IGF0IDF4IHNwZWVkICovXG5jb25zdCBTRUNPTkRTX1BFUl9EQVkgPSAyLjA7XG5cbmV4cG9ydCBjbGFzcyBCaW9zdXJ2ZWlsbGFuY2VTaW0gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSB2aWN0b3J5ID0gZmFsc2U7XG4gIHByaXZhdGUgZGF5RmxvYXQgPSAxO1xuICBwcml2YXRlIHNwZWVkOiAwIHwgMSB8IDIgPSAxO1xuICBwcml2YXRlIHBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcblxuICBwcml2YXRlIGdsb2JhbFNwcmVhZCA9IDA7XG4gIHByaXZhdGUgcGVha1NwcmVhZCA9IDA7XG4gIHByaXZhdGUgYnVkZ2V0ID0gMTQwO1xuICBwcml2YXRlIHJlc2VhcmNoUG9pbnRzID0gMjA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRIdWJJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHViczogSHViU3RhdGVbXSA9IFtdO1xuICBwcml2YXRlIHN0cmFpbnM6IFN0cmFpblN0YXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVGb3JtdWxhOiBUcmFpdElkW10gPSBbJ3NwaWtlX2EnLCAnY2Fwc2lkX2InXTtcblxuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDE7IC8vIDEsIDIsIDMsIG9yIDAgd2hlbiBkb25lXG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0S2V5PigpO1xuXG4gIHByaXZhdGUgZGF5M0ludGVyY2VwdHMgPSAwO1xuICBwcml2YXRlIGxhdGVBbGVydHMgPSAwO1xuICBwcml2YXRlIG91dGFnZXNSZXNvbHZlZCA9IDA7XG4gIHByaXZhdGUgbXV0YXRpb25zQWRhcHRlZCA9IDA7XG5cbiAgcHJpdmF0ZSBuZXh0U3BpbGxvdmVyRGF5ID0gMTI7XG4gIHByaXZhdGUgbmV4dE91dGFnZURheSA9IDE1O1xuICBwcml2YXRlIG5leHRNdXRhdGlvbkRheSA9IDI2O1xuICBwcml2YXRlIGxhc3RJbmNvbWVEYXkgPSAxO1xuICBwcml2YXRlIGVtaXRBY2N1bSA9IDA7XG4gIHByaXZhdGUgcm5nU3RhdGUgPSAxMzM3O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5yZXNldFdvcmxkKCd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSByYW5kKCk6IG51bWJlciB7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBMQ0cgZm9yIHJlcHJvZHVjaWJsZSBwbGF5dGVzdGluZ1xuICAgIHRoaXMucm5nU3RhdGUgPSAodGhpcy5ybmdTdGF0ZSAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gdGhpcy5ybmdTdGF0ZSAvIDB4ZmZmZmZmZmY7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRXb3JsZCh0YXJnZXRTY3JlZW46IFNjcmVlbk1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHRhcmdldFNjcmVlbjtcbiAgICB0aGlzLnZpY3RvcnkgPSBmYWxzZTtcbiAgICB0aGlzLmRheUZsb2F0ID0gMTtcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLnBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcbiAgICB0aGlzLmdsb2JhbFNwcmVhZCA9IDA7XG4gICAgdGhpcy5wZWFrU3ByZWFkID0gMDtcbiAgICB0aGlzLmJ1ZGdldCA9IDE0MDtcbiAgICB0aGlzLnJlc2VhcmNoUG9pbnRzID0gMjA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZEh1YklkID0gbnVsbDtcbiAgICB0aGlzLmRheTNJbnRlcmNlcHRzID0gMDtcbiAgICB0aGlzLmxhdGVBbGVydHMgPSAwO1xuICAgIHRoaXMub3V0YWdlc1Jlc29sdmVkID0gMDtcbiAgICB0aGlzLm11dGF0aW9uc0FkYXB0ZWQgPSAwO1xuICAgIHRoaXMubmV4dFNwaWxsb3ZlckRheSA9IDEzO1xuICAgIHRoaXMubmV4dE91dGFnZURheSA9IDE2O1xuICAgIHRoaXMubmV4dE11dGF0aW9uRGF5ID0gMjY7XG4gICAgdGhpcy5sYXN0SW5jb21lRGF5ID0gMTtcbiAgICB0aGlzLnJuZ1N0YXRlID0gNDI0MjQyO1xuXG4gICAgdGhpcy5odWJzID0gSFVCX0NPTkZJR1MubWFwKChjZmcpID0+ICh7XG4gICAgICBpZDogY2ZnLmlkLFxuICAgICAgbmFtZTogY2ZnLm5hbWUsXG4gICAgICByZWdpb246IGNmZy5yZWdpb24sXG4gICAgICBueDogY2ZnLm54LFxuICAgICAgbnk6IGNmZy5ueSxcbiAgICAgIG5laWdoYm9yczogWy4uLmNmZy5uZWlnaGJvcnNdLFxuICAgICAgaGFzU2Vuc29yOiBjZmcuaWQgPT09ICdsb24nIHx8IGNmZy5pZCA9PT0gJ255YycsXG4gICAgICBvdXRhZ2VEYXlzOiAwLFxuICAgICAgcmVyb3V0aW5nUG93ZXI6IGZhbHNlLFxuICAgICAgaW5mZWN0ZWQ6IGZhbHNlLFxuICAgICAgaW5mZWN0aW9uQWdlRGF5czogMCxcbiAgICAgIGRldGVjdGVkOiBmYWxzZSxcbiAgICAgIGRldGVjdGVkRWFybHk6IGZhbHNlLFxuICAgICAgZGlhZ25vc2VkOiBmYWxzZSxcbiAgICAgIHN0cmFpbklkOiBudWxsLFxuICAgICAgc2V2ZXJpdHk6IDAsXG4gICAgICBpbW11bml0eTogMCxcbiAgICAgIHZhY2NpbmF0ZWQ6IGZhbHNlLFxuICAgIH0pKTtcblxuICAgIHRoaXMuc3RyYWlucyA9IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhbHBoYScsXG4gICAgICAgIG5hbWU6ICdBZXJvLTEgKE5vdmVsIFJlc3BpcmF0b3J5KScsXG4gICAgICAgIHRyYWl0czogWydzcGlrZV9hJywgJ2NhcHNpZF9iJ10sXG4gICAgICAgIG11dGF0ZWRDb3VudDogMCxcbiAgICAgICAgZGlzY292ZXJlZDogZmFsc2UsXG4gICAgICB9LFxuICAgIF07XG4gICAgdGhpcy5hY3RpdmVGb3JtdWxhID0gWydzcGlrZV9hJywgJ2NhcHNpZF9iJ107XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFdvcmxkKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5zZWxlY3RlZEh1YklkID0gJ3Npbic7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDApIHJldHVybjtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgdGV4dDogJ1R1dG9yaWFsIHNraXBwZWQuIERlcGxveSB3YXN0ZXdhdGVyIHNlbnNvcnMgYXQgbWFqb3IgdHJhbnNpdCBodWJzIHRvIGludGVyY2VwdCBvdXRicmVha3MgYXQgRGF5IDMhJyxcbiAgICAgIHRvbmU6ICdlbWVyYWxkJyxcbiAgICB9KTtcbiAgICAvLyBFbnN1cmUgU2luZ2Fwb3JlIGhhcyBhIHNlbnNvciBvciBjbGVhbiBzdGF0ZSBpZiBza2lwcGVkIG1pZC10dXRvcmlhbFxuICAgIGNvbnN0IHNpbiA9IHRoaXMuZ2V0SHViKCdzaW4nKTtcbiAgICBpZiAoc2luICYmIHNpbi5pbmZlY3RlZCAmJiAhc2luLnZhY2NpbmF0ZWQpIHtcbiAgICAgIHNpbi5pbmZlY3RlZCA9IGZhbHNlO1xuICAgICAgc2luLmRldGVjdGVkID0gZmFsc2U7XG4gICAgICBzaW4uc2V2ZXJpdHkgPSAwO1xuICAgICAgc2luLnN0cmFpbklkID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTcGVlZChzcGVlZDogMCB8IDEgfCAyKTogdm9pZCB7XG4gICAgdGhpcy5zcGVlZCA9IHNwZWVkO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RhbFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZEJ5TW9kYWwgPSBwYXVzZWQ7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RIdWIoaHViSWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkSHViSWQgPSBodWJJZDtcbiAgICBpZiAoaHViSWQpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEh1YihpZDogc3RyaW5nKTogSHViU3RhdGUgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLmh1YnMuZmluZCgoaCkgPT4gaC5pZCA9PT0gaWQpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdE9uY2Uoa2V5OiBDb25jZXB0S2V5KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhrZXkpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGtleSk7XG4gICAgdGhpcy5wYXVzZWRCeU1vZGFsID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2NvbmNlcHQnLCBrZXkpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Rm9ybXVsYU1hdGNoUmF0aW8oc3RyYWluOiBTdHJhaW5TdGF0ZSB8IHVuZGVmaW5lZCk6IG51bWJlciB7XG4gICAgaWYgKCFzdHJhaW4gfHwgc3RyYWluLnRyYWl0cy5sZW5ndGggPT09IDApIHJldHVybiAxO1xuICAgIGxldCBtYXRjaGVzID0gMDtcbiAgICBmb3IgKGNvbnN0IHQgb2Ygc3RyYWluLnRyYWl0cykge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlRm9ybXVsYS5pbmNsdWRlcyh0KSkgbWF0Y2hlcysrO1xuICAgIH1cbiAgICByZXR1cm4gbWF0Y2hlcyAvIHN0cmFpbi50cmFpdHMubGVuZ3RoO1xuICB9XG5cbiAgcHVibGljIGhhc0Zvcm11bGFNaXNtYXRjaCgpOiBib29sZWFuIHtcbiAgICBmb3IgKGNvbnN0IHN0cmFpbiBvZiB0aGlzLnN0cmFpbnMpIHtcbiAgICAgIGlmIChzdHJhaW4uZGlzY292ZXJlZCAmJiB0aGlzLmdldEZvcm11bGFNYXRjaFJhdGlvKHN0cmFpbikgPCAxKSB7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlRm9ybXVsYVRyYWl0KHRyYWl0OiBUcmFpdElkKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5hY3RpdmVGb3JtdWxhLmluZGV4T2YodHJhaXQpO1xuICAgIGlmIChpZHggPj0gMCkge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlRm9ybXVsYS5sZW5ndGggPiAxKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlRm9ybXVsYS5zcGxpY2UoaWR4LCAxKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlRm9ybXVsYS5sZW5ndGggPj0gMykge1xuICAgICAgICB0aGlzLmFjdGl2ZUZvcm11bGEuc2hpZnQoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYWN0aXZlRm9ybXVsYS5wdXNoKHRyYWl0KTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcblxuICAgIC8vIENoZWNrIGlmIHRoaXMgcmVzb2x2ZWQgYSBtdXRhdGlvbiBtaXNtYXRjaFxuICAgIGlmICghdGhpcy5oYXNGb3JtdWxhTWlzbWF0Y2goKSAmJiB0aGlzLnN0cmFpbnMuc29tZSgocykgPT4gcy5tdXRhdGVkQ291bnQgPiAwKSkge1xuICAgICAgdGhpcy5tdXRhdGlvbnNBZGFwdGVkID0gTWF0aC5tYXgoXG4gICAgICAgIHRoaXMubXV0YXRpb25zQWRhcHRlZCxcbiAgICAgICAgdGhpcy5zdHJhaW5zLnJlZHVjZSgoYWNjLCBzKSA9PiBhY2MgKyBzLm11dGF0ZWRDb3VudCwgMClcbiAgICAgICk7XG4gICAgICB0aGlzLnNjb3JlICs9IDc1O1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGRlcGxveVNlbnNvcihodWJJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaHViID0gdGhpcy5nZXRIdWIoaHViSWQpO1xuICAgIGlmICghaHViIHx8IGh1Yi5oYXNTZW5zb3IgfHwgdGhpcy5idWRnZXQgPCBHQU1FX0NPU1RTLnNlbnNvcikgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5idWRnZXQgLT0gR0FNRV9DT1NUUy5zZW5zb3I7XG4gICAgaHViLmhhc1NlbnNvciA9IHRydWU7XG4gICAgdGhpcy5zY29yZSArPSAzMDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzZW5zb3InKTtcbiAgICB0aGlzLmVtaXQoJ2NhbGxvdXQnLCB7IGh1YklkLCB0ZXh0OiAnU0VOU09SIE9OTElORScsIGNvbG9yOiAnIzM4ZDlmNScgfSk7XG5cbiAgICAvLyBJZiBodWIgd2FzIHNpbGVudGx5IGluZmVjdGVkLCBkZXRlY3QgaW1tZWRpYXRlbHkhXG4gICAgaWYgKGh1Yi5pbmZlY3RlZCAmJiAhaHViLmRldGVjdGVkICYmIGh1Yi5vdXRhZ2VEYXlzIDw9IDApIHtcbiAgICAgIGh1Yi5kZXRlY3RlZCA9IHRydWU7XG4gICAgICBodWIuZGV0ZWN0ZWRFYXJseSA9IGh1Yi5pbmZlY3Rpb25BZ2VEYXlzIDw9IDY7XG4gICAgICBpZiAoaHViLmRldGVjdGVkRWFybHkpIHRoaXMuZGF5M0ludGVyY2VwdHMrKztcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLmVtaXQoJ2NhbGxvdXQnLCB7IGh1YklkLCB0ZXh0OiAnREFZIDMgREVURUNURUQhJywgY29sb3I6ICcjZmZiODRkJyB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgJiYgaHViSWQgPT09ICdzaW4nKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICAvLyBUcmlnZ2VyIGEgY29udHJvbGxlZCBEYXkgMyBzcGlsbG92ZXIgYXQgU2luZ2Fwb3JlIGZvciB0dXRvcmlhbCBzdGVwIDJcbiAgICAgIHRoaXMuc2VlZE91dGJyZWFrKCdzaW4nLCAnYWxwaGEnLCB0cnVlKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCd3YXN0ZXdhdGVyJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCd3YXN0ZXdhdGVyJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBydW5EaWFnbm9zdGljcyhodWJJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaHViID0gdGhpcy5nZXRIdWIoaHViSWQpO1xuICAgIGlmICghaHViIHx8ICFodWIuaW5mZWN0ZWQgfHwgIWh1Yi5kZXRlY3RlZCB8fCBodWIuZGlhZ25vc2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuYnVkZ2V0IDwgR0FNRV9DT1NUUy5kaWFnbm9zdGljcykgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5idWRnZXQgLT0gR0FNRV9DT1NUUy5kaWFnbm9zdGljcztcbiAgICBodWIuZGlhZ25vc2VkID0gdHJ1ZTtcbiAgICB0aGlzLnJlc2VhcmNoUG9pbnRzICs9IDI1O1xuICAgIHRoaXMuc2NvcmUgKz0gNjA7XG5cbiAgICBjb25zdCBzdHJhaW4gPSB0aGlzLnN0cmFpbnMuZmluZCgocykgPT4gcy5pZCA9PT0gaHViLnN0cmFpbklkKTtcbiAgICBpZiAoc3RyYWluKSBzdHJhaW4uZGlzY292ZXJlZCA9IHRydWU7XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdkaWFnJyk7XG4gICAgdGhpcy5lbWl0KCdjYWxsb3V0JywgeyBodWJJZCwgdGV4dDogJ1NUUkFJTiBJRCArMjUgUlAnLCBjb2xvcjogJyNmZmI4NGQnIH0pO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdkaWFnbm9zdGljcycpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyICYmIGh1YklkID09PSAnc2luJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAzO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgZGVwbG95VmFjY2luZShodWJJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaHViID0gdGhpcy5nZXRIdWIoaHViSWQpO1xuICAgIGlmICghaHViIHx8IHRoaXMuYnVkZ2V0IDwgR0FNRV9DT1NUUy52YWNjaW5lKSByZXR1cm4gZmFsc2U7XG4gICAgLy8gQWxsb3cgZGVwbG95aW5nIHZhY2NpbmUgb24gYW55IGRpYWdub3NlZCBodWIsIG9yIHByZXZlbnRhdGl2ZWx5IG9uY2UgYW55IHN0cmFpbiBpcyBkaXNjb3ZlcmVkXG4gICAgY29uc3QgYW55RGlzY292ZXJlZCA9IHRoaXMuc3RyYWlucy5zb21lKChzKSA9PiBzLmRpc2NvdmVyZWQpO1xuICAgIGlmIChodWIuaW5mZWN0ZWQgJiYgIWh1Yi5kaWFnbm9zZWQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoIWh1Yi5pbmZlY3RlZCAmJiAhYW55RGlzY292ZXJlZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5idWRnZXQgLT0gR0FNRV9DT1NUUy52YWNjaW5lO1xuICAgIGh1Yi52YWNjaW5hdGVkID0gdHJ1ZTtcblxuICAgIGNvbnN0IHN0cmFpbiA9IHRoaXMuc3RyYWlucy5maW5kKChzKSA9PiBzLmlkID09PSBodWIuc3RyYWluSWQpID8/IHRoaXMuc3RyYWluc1swXTtcbiAgICBjb25zdCBtYXRjaFJhdGlvID0gdGhpcy5nZXRGb3JtdWxhTWF0Y2hSYXRpbyhzdHJhaW4pO1xuICAgIGNvbnN0IGltbWVkaWF0ZUJvb3N0ID0gbWF0Y2hSYXRpbyA+PSAxID8gNTUgOiAyNTtcbiAgICBodWIuaW1tdW5pdHkgPSBNYXRoLm1pbigxMDAsIGh1Yi5pbW11bml0eSArIGltbWVkaWF0ZUJvb3N0KTtcbiAgICB0aGlzLnNjb3JlICs9IDgwO1xuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAndmFjY2luZScpO1xuICAgIHRoaXMuZW1pdCgnY2FsbG91dCcsIHtcbiAgICAgIGh1YklkLFxuICAgICAgdGV4dDogbWF0Y2hSYXRpbyA+PSAxID8gJ1ZBQ0NJTkUgMTAwJSBNQVRDSCcgOiAnUEFSVElBTCBNQVRDSCBcdTIwMTQgVVBEQVRFIExBQicsXG4gICAgICBjb2xvcjogbWF0Y2hSYXRpbyA+PSAxID8gJyMzNGUwYTEnIDogJyNmZmI4NGQnLFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAzICYmIGh1YklkID09PSAnc2luJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ21vZHVsYXJfdmFjY2luZScpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogJ1R1dG9yaWFsIENvbXBsZXRlISBFeHBhbmQgeW91ciBzZW5zb3IgZ3JpZCwgd2F0Y2ggZm9yIHBvd2VyIG91dGFnZXMsIGFuZCBhZGFwdCB0byBtdXRhdGlvbnMuJyxcbiAgICAgICAgdG9uZTogJ2VtZXJhbGQnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdtb2R1bGFyX3ZhY2NpbmUnKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGJvb3N0UmVnaW9uYWxJbW11bml0eShodWJJZD86IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnJlc2VhcmNoUG9pbnRzIDwgR0FNRV9DT1NUUy5pbW11bml0eUJvb3N0UlApIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHRhcmdldHMgPSBodWJJZFxuICAgICAgPyB0aGlzLmh1YnMuZmlsdGVyKChoKSA9PiBoLmlkID09PSBodWJJZCAmJiAoaC52YWNjaW5hdGVkIHx8IGguaGFzU2Vuc29yKSlcbiAgICAgIDogdGhpcy5odWJzLmZpbHRlcigoaCkgPT4gaC52YWNjaW5hdGVkIHx8IGguaW1tdW5pdHkgPiAwKTtcblxuICAgIGlmICh0YXJnZXRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5yZXNlYXJjaFBvaW50cyAtPSBHQU1FX0NPU1RTLmltbXVuaXR5Qm9vc3RSUDtcbiAgICB0aGlzLnNjb3JlICs9IDkwO1xuXG4gICAgZm9yIChjb25zdCBoIG9mIHRhcmdldHMpIHtcbiAgICAgIGgudmFjY2luYXRlZCA9IHRydWU7XG4gICAgICBoLmltbXVuaXR5ID0gTWF0aC5taW4oMTAwLCBoLmltbXVuaXR5ICsgNDUpO1xuICAgICAgaWYgKGguaW5mZWN0ZWQpIHtcbiAgICAgICAgaC5zZXZlcml0eSA9IE1hdGgubWF4KDAsIGguc2V2ZXJpdHkgLSAyMik7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ2NhbGxvdXQnLCB7IGh1YklkOiBoLmlkLCB0ZXh0OiAnSU1NVU5JVFkgKzQ1JScsIGNvbG9yOiAnIzM0ZTBhMScgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAndmFjY2luZScsICk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgIHRleHQ6IGBTcGVudCAke0dBTUVfQ09TVFMuaW1tdW5pdHlCb29zdFJQfSBSUCB0byBpbnN0YW50bHkgdXBncmFkZSByZWdpb25hbCBpbW11bml0eSFgLFxuICAgICAgdG9uZTogJ2VtZXJhbGQnLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVyb3V0ZVBvd2VyKGh1YklkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBodWIgPSB0aGlzLmdldEh1YihodWJJZCk7XG4gICAgaWYgKCFodWIgfHwgaHViLm91dGFnZURheXMgPD0gMCB8fCBodWIucmVyb3V0aW5nUG93ZXIpIHJldHVybiBmYWxzZTtcblxuICAgIGh1Yi5yZXJvdXRpbmdQb3dlciA9IHRydWU7XG4gICAgLy8gRmFzdCBlbWVyZ2VuY3kgZ2VuZXJhdG9yIHNwaW4tdXA6IGJyaW5nIHNlbnNvciBvbmxpbmUgaW4gMS4yIGRheXMgKG9yIGluc3RhbnRseSBpZiBjbG9zZSlcbiAgICBodWIub3V0YWdlRGF5cyA9IE1hdGgubWluKGh1Yi5vdXRhZ2VEYXlzLCAxLjIpO1xuICAgIHRoaXMub3V0YWdlc1Jlc29sdmVkKys7XG4gICAgdGhpcy5zY29yZSArPSA3MDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdwb3dlcl9vaycpO1xuICAgIHRoaXMuZW1pdCgnY2FsbG91dCcsIHsgaHViSWQsIHRleHQ6ICdSRVNFUlZFIFBPV0VSIFJFUk9VVEVEJywgY29sb3I6ICcjZmZiODRkJyB9KTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgdGV4dDogYEVtZXJnZW5jeSBnZW5lcmF0b3JzIGVuZ2FnZWQgYXQgJHtodWIubmFtZX0hIFdhc3Rld2F0ZXIgc2Vuc29yIHJlc3RvcmluZyByYXBpZGx5LmAsXG4gICAgICB0b25lOiAnZW1lcmFsZCcsXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZE91dGJyZWFrKGh1YklkOiBzdHJpbmcsIHN0cmFpbklkOiBzdHJpbmcsIGZvcmNlRGF5M0RldGVjdGVkID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBodWIgPSB0aGlzLmdldEh1YihodWJJZCk7XG4gICAgaWYgKCFodWIgfHwgaHViLmluZmVjdGVkKSByZXR1cm47XG5cbiAgICBodWIuaW5mZWN0ZWQgPSB0cnVlO1xuICAgIGh1Yi5zdHJhaW5JZCA9IHN0cmFpbklkO1xuICAgIGh1Yi5pbmZlY3Rpb25BZ2VEYXlzID0gZm9yY2VEYXkzRGV0ZWN0ZWQgPyAzIDogMC4xO1xuICAgIGh1Yi5zZXZlcml0eSA9IGZvcmNlRGF5M0RldGVjdGVkID8gNiA6IDM7XG4gICAgaHViLmRpYWdub3NlZCA9IGZhbHNlO1xuXG4gICAgY29uc3Qgc2Vuc29yT25saW5lID0gaHViLmhhc1NlbnNvciAmJiBodWIub3V0YWdlRGF5cyA8PSAwO1xuICAgIGlmIChmb3JjZURheTNEZXRlY3RlZCB8fCAoc2Vuc29yT25saW5lICYmIGh1Yi5pbmZlY3Rpb25BZ2VEYXlzID49IDMpKSB7XG4gICAgICBodWIuZGV0ZWN0ZWQgPSB0cnVlO1xuICAgICAgaHViLmRldGVjdGVkRWFybHkgPSB0cnVlO1xuICAgICAgdGhpcy5kYXkzSW50ZXJjZXB0cysrO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICAgIHRoaXMuZW1pdCgnY2FsbG91dCcsIHsgaHViSWQ6IGh1Yi5pZCwgdGV4dDogJ0RBWSAzIERFVEVDVEVEIScsIGNvbG9yOiAnIzM4ZDlmNScgfSk7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgICB0ZXh0OiBgRGF5IDMgV2FzdGV3YXRlciBBbGVydCBhdCAke2h1Yi5uYW1lfSEgUnVuIHJhcGlkIGRpYWdub3N0aWNzIGJlZm9yZSBpdCBzcHJlYWRzLmAsXG4gICAgICAgIHRvbmU6ICdhbWJlcicsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgaHViLmRldGVjdGVkID0gZmFsc2U7XG4gICAgICBodWIuZGV0ZWN0ZWRFYXJseSA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdyaWRGYWlsdXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLmh1YnMuZmlsdGVyKChoKSA9PiBoLmhhc1NlbnNvciAmJiBoLm91dGFnZURheXMgPD0gMCk7XG4gICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBodWIgPSBjYW5kaWRhdGVzW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgIGh1Yi5vdXRhZ2VEYXlzID0gMTQ7XG4gICAgaHViLnJlcm91dGluZ1Bvd2VyID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnb3V0YWdlJyk7XG4gICAgdGhpcy5lbWl0KCdjYWxsb3V0JywgeyBodWJJZDogaHViLmlkLCB0ZXh0OiAnR1JJRCBGQUlMVVJFIScsIGNvbG9yOiAnI2ZmNGQ2ZCcgfSk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgIHRleHQ6IGBHcmlkIEZhaWx1cmUgYXQgJHtodWIubmFtZX0hIFNlbnNvciBibGluZGVkIFx1MjAxNCBjbGljayBodWIgdG8gcmVyb3V0ZSBlbWVyZ2VuY3kgcG93ZXIhYCxcbiAgICAgIHRvbmU6ICdjcmltc29uJyxcbiAgICB9KTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnZ3JpZF9mYWlsdXJlJyk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJNdXRhdGlvbkV2ZW50KCk6IHZvaWQge1xuICAgIGNvbnN0IHN0cmFpbiA9IHRoaXMuc3RyYWluc1swXTtcbiAgICBjb25zdCBuZXdUcmFpdHM6IFRyYWl0SWRbXSA9IFsnZHJpZnRfeCcsICd0aGVybWFsX3NoaWVsZCcsICdlbnZlbG9wZV9jJ107XG4gICAgY29uc3QgbmV4dFRyYWl0ID0gbmV3VHJhaXRzLmZpbmQoKHQpID0+ICFzdHJhaW4udHJhaXRzLmluY2x1ZGVzKHQpKTtcbiAgICBpZiAoIW5leHRUcmFpdCkgcmV0dXJuO1xuXG4gICAgLy8gS2VlcCBzdHJhaW4gdHJhaXRzIGF0IG1vc3QgMyBieSByb3RhdGluZyBpZiBuZWVkZWRcbiAgICBpZiAoc3RyYWluLnRyYWl0cy5sZW5ndGggPj0gMykge1xuICAgICAgc3RyYWluLnRyYWl0cy5zaGlmdCgpO1xuICAgIH1cbiAgICBzdHJhaW4udHJhaXRzLnB1c2gobmV4dFRyYWl0KTtcbiAgICBzdHJhaW4ubXV0YXRlZENvdW50Kys7XG4gICAgc3RyYWluLmRpc2NvdmVyZWQgPSB0cnVlO1xuICAgIHN0cmFpbi5uYW1lID1cbiAgICAgIHN0cmFpbi5tdXRhdGVkQ291bnQgPT09IDFcbiAgICAgICAgPyAnQWVyby0xQiAoRHJpZnQgVmFyaWFudCknXG4gICAgICAgIDogJ0Flcm8tMUMgKFRoZXJtYWwgVmFyaWFudCknO1xuXG4gICAgLy8gTXV0YXRpb24gcmVkdWNlcyBleGlzdGluZyBpbW11bml0eSBzbGlnaHRseSB0byBjcmVhdGUgYWN0aXZlIGFkYXB0YXRpb24gcHJlc3N1cmVcbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5odWJzKSB7XG4gICAgICBpZiAoaC5pbW11bml0eSA+IDIwKSB7XG4gICAgICAgIGguaW1tdW5pdHkgPSBNYXRoLm1heCgyMCwgaC5pbW11bml0eSAtIDI1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdtdXRhdGlvbicpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICB0ZXh0OiBgTXV0YXRpb24gUHJlc3N1cmUhICR7c3RyYWluLm5hbWV9IGV2b2x2ZWQgYSBuZXcgdHJhaXQuIE9wZW4gVmFjY2luZSBMYWIgdG8gYWRhcHQgJiBib29zdCBpbW11bml0eSFgLFxuICAgICAgdG9uZTogJ2NyaW1zb24nLFxuICAgIH0pO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdtdXRhdGlvbl9wcmVzc3VyZScpO1xuICB9XG5cbiAgLyoqIEZpeGVkLXN0ZXAgZGV0ZXJtaW5pc3RpYyBzaW11bGF0aW9uIHRpY2sgKi9cbiAgcHVibGljIHN0ZXAoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNwZWVkID09PSAwIHx8IHRoaXMucGF1c2VkQnlNb2RhbCkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIER1cmluZyBpbnRlcmFjdGl2ZSB0dXRvcmlhbCBzdGVwcyAxICYgMiwgcGF1c2UgdGltZWxpbmUgYWR2YW5jZW1lbnQgc28ga2lkcyBhcmVuJ3QgcnVzaGVkXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxIHx8IHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZHREYXlzID0gKGR0U2Vjb25kcyAvIFNFQ09ORFNfUEVSX0RBWSkgKiB0aGlzLnNwZWVkO1xuICAgIHRoaXMuZGF5RmxvYXQgKz0gZHREYXlzO1xuXG4gICAgY29uc3QgY3VycmVudERheSA9IE1hdGguZmxvb3IodGhpcy5kYXlGbG9hdCk7XG5cbiAgICAvLyBQZXJpb2RpYyBnbG9iYWwgZnVuZGluZyAmIHBhc3NpdmUgUlAgZnJvbSBvbmxpbmUgc2Vuc29yc1xuICAgIGlmIChjdXJyZW50RGF5ID4gdGhpcy5sYXN0SW5jb21lRGF5KSB7XG4gICAgICBjb25zdCBkYXlzUGFzc2VkID0gY3VycmVudERheSAtIHRoaXMubGFzdEluY29tZURheTtcbiAgICAgIHRoaXMubGFzdEluY29tZURheSA9IGN1cnJlbnREYXk7XG4gICAgICBjb25zdCBvbmxpbmVTZW5zb3JzID0gdGhpcy5odWJzLmZpbHRlcigoaCkgPT4gaC5oYXNTZW5zb3IgJiYgaC5vdXRhZ2VEYXlzIDw9IDApLmxlbmd0aDtcbiAgICAgIHRoaXMuYnVkZ2V0ICs9IGRheXNQYXNzZWQgKiAoNSArIE1hdGgubWluKDQsIE1hdGguZmxvb3Iob25saW5lU2Vuc29ycyAvIDMpKSk7XG4gICAgICBpZiAob25saW5lU2Vuc29ycyA+IDAgJiYgY3VycmVudERheSAlIDMgPT09IDApIHtcbiAgICAgICAgdGhpcy5yZXNlYXJjaFBvaW50cyArPSBNYXRoLm1pbig4LCAyICsgTWF0aC5mbG9vcihvbmxpbmVTZW5zb3JzIC8gMikpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNjaGVkdWxlZCByZWFsaXN0aWMgY3Jpc2lzIGV2ZW50cyAob25seSBhZnRlciB0dXRvcmlhbCBmaW5pc2hlcylcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgIGlmICh0aGlzLmRheUZsb2F0ID49IHRoaXMubmV4dFNwaWxsb3ZlckRheSkge1xuICAgICAgICB0aGlzLm5leHRTcGlsbG92ZXJEYXkgKz0gMTUgKyBNYXRoLmZsb29yKHRoaXMucmFuZCgpICogNyk7XG4gICAgICAgIGNvbnN0IGhlYWx0aHkgPSB0aGlzLmh1YnMuZmlsdGVyKChoKSA9PiAhaC5pbmZlY3RlZCAmJiBoLmltbXVuaXR5IDwgNzUpO1xuICAgICAgICBpZiAoaGVhbHRoeS5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgY29uc3QgcGljayA9IGhlYWx0aHlbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIGhlYWx0aHkubGVuZ3RoKV07XG4gICAgICAgICAgdGhpcy5zZWVkT3V0YnJlYWsocGljay5pZCwgJ2FscGhhJywgZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmRheUZsb2F0ID49IHRoaXMubmV4dE91dGFnZURheSkge1xuICAgICAgICB0aGlzLm5leHRPdXRhZ2VEYXkgKz0gMTcgKyBNYXRoLmZsb29yKHRoaXMucmFuZCgpICogNik7XG4gICAgICAgIHRoaXMudHJpZ2dlckdyaWRGYWlsdXJlKCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmRheUZsb2F0ID49IHRoaXMubmV4dE11dGF0aW9uRGF5KSB7XG4gICAgICAgIHRoaXMubmV4dE11dGF0aW9uRGF5ICs9IDI4O1xuICAgICAgICB0aGlzLnRyaWdnZXJNdXRhdGlvbkV2ZW50KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGVhY2ggaHViXG4gICAgbGV0IHRvdGFsU2V2ZXJpdHkgPSAwO1xuICAgIGZvciAoY29uc3QgaHViIG9mIHRoaXMuaHVicykge1xuICAgICAgLy8gR3JpZCBvdXRhZ2UgY291bnRkb3duXG4gICAgICBpZiAoaHViLm91dGFnZURheXMgPiAwKSB7XG4gICAgICAgIGh1Yi5vdXRhZ2VEYXlzID0gTWF0aC5tYXgoMCwgaHViLm91dGFnZURheXMgLSBkdERheXMpO1xuICAgICAgICBpZiAoaHViLm91dGFnZURheXMgPT09IDApIHtcbiAgICAgICAgICBodWIucmVyb3V0aW5nUG93ZXIgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2NhbGxvdXQnLCB7IGh1YklkOiBodWIuaWQsIHRleHQ6ICdTRU5TT1IgQkFDSyBPTkxJTkUnLCBjb2xvcjogJyMzOGQ5ZjUnIH0pO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNlbnNvck9ubGluZSA9IGh1Yi5oYXNTZW5zb3IgJiYgaHViLm91dGFnZURheXMgPD0gMDtcblxuICAgICAgLy8gVmFjY2luYXRlZCBodWIgaW1tdW5pdHkgZ3Jvd3RoXG4gICAgICBpZiAoaHViLnZhY2NpbmF0ZWQpIHtcbiAgICAgICAgY29uc3Qgc3RyYWluID0gdGhpcy5zdHJhaW5zLmZpbmQoKHMpID0+IHMuaWQgPT09IGh1Yi5zdHJhaW5JZCkgPz8gdGhpcy5zdHJhaW5zWzBdO1xuICAgICAgICBjb25zdCBtYXRjaFJhdGlvID0gdGhpcy5nZXRGb3JtdWxhTWF0Y2hSYXRpbyhzdHJhaW4pO1xuICAgICAgICBjb25zdCBncm93dGhSYXRlID0gbWF0Y2hSYXRpbyA+PSAxID8gMTQgOiAzLjU7XG4gICAgICAgIGh1Yi5pbW11bml0eSA9IE1hdGgubWluKDEwMCwgaHViLmltbXVuaXR5ICsgZ3Jvd3RoUmF0ZSAqIGR0RGF5cyk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFjdGl2ZSBvdXRicmVhayBwcm9ncmVzc2lvblxuICAgICAgaWYgKGh1Yi5pbmZlY3RlZCkge1xuICAgICAgICBodWIuaW5mZWN0aW9uQWdlRGF5cyArPSBkdERheXM7XG5cbiAgICAgICAgLy8gRWFybHkgRGF5IDMgd2FzdGV3YXRlciBkZXRlY3Rpb24gdnMgbGF0ZSBEYXkgMjIgaG9zcGl0YWwgYWxlcnRcbiAgICAgICAgaWYgKCFodWIuZGV0ZWN0ZWQpIHtcbiAgICAgICAgICBpZiAoc2Vuc29yT25saW5lICYmIGh1Yi5pbmZlY3Rpb25BZ2VEYXlzID49IDMpIHtcbiAgICAgICAgICAgIGh1Yi5kZXRlY3RlZCA9IHRydWU7XG4gICAgICAgICAgICBodWIuZGV0ZWN0ZWRFYXJseSA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmRheTNJbnRlcmNlcHRzKys7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCdjYWxsb3V0JywgeyBodWJJZDogaHViLmlkLCB0ZXh0OiAnREFZIDMgREVURUNURUQhJywgY29sb3I6ICcjMzhkOWY1JyB9KTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgICAgIHRleHQ6IGBEYXkgMyBXYXN0ZXdhdGVyIEFsZXJ0IGF0ICR7aHViLm5hbWV9ISBFYXJseSBkZXRlY3Rpb24gY2F1Z2h0IGl0IGJlZm9yZSBzcHJlYWQuYCxcbiAgICAgICAgICAgICAgdG9uZTogJ2FtYmVyJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH0gZWxzZSBpZiAoaHViLmluZmVjdGlvbkFnZURheXMgPj0gMjApIHtcbiAgICAgICAgICAgIGh1Yi5kZXRlY3RlZCA9IHRydWU7XG4gICAgICAgICAgICBodWIuZGV0ZWN0ZWRFYXJseSA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5sYXRlQWxlcnRzKys7XG4gICAgICAgICAgICBodWIuc2V2ZXJpdHkgPSBNYXRoLm1heChodWIuc2V2ZXJpdHksIDM0KTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsZXJ0Jyk7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ2NhbGxvdXQnLCB7IGh1YklkOiBodWIuaWQsIHRleHQ6ICdIT1NQSVRBTCBPVkVSRkxPVyEnLCBjb2xvcjogJyNmZjRkNmQnIH0pO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgICAgICAgdGV4dDogYExhdGUgSG9zcGl0YWwgQWxlcnQgYXQgJHtodWIubmFtZX0gKERheSAke01hdGguZmxvb3IoaHViLmluZmVjdGlvbkFnZURheXMpfSkhIFVubW9uaXRvcmVkIG91dGJyZWFrIGdyZXcgdW5zZWVuLmAsXG4gICAgICAgICAgICAgIHRvbmU6ICdjcmltc29uJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHN0cmFpbiA9IHRoaXMuc3RyYWlucy5maW5kKChzKSA9PiBzLmlkID09PSBodWIuc3RyYWluSWQpID8/IHRoaXMuc3RyYWluc1swXTtcbiAgICAgICAgY29uc3QgbWF0Y2hSYXRpbyA9IHRoaXMuZ2V0Rm9ybXVsYU1hdGNoUmF0aW8oc3RyYWluKTtcbiAgICAgICAgY29uc3QgZWZmZWN0aXZlSW1tdW5pdHkgPSBodWIuaW1tdW5pdHkgKiAoMC40NSArIDAuNTUgKiBtYXRjaFJhdGlvKTtcblxuICAgICAgICBpZiAoZWZmZWN0aXZlSW1tdW5pdHkgPj0gNTUpIHtcbiAgICAgICAgICAvLyBDb250YWluZWQgYW5kIGNsZWFyaW5nIVxuICAgICAgICAgIGNvbnN0IGNsZWFyUmF0ZSA9IChlZmZlY3RpdmVJbW11bml0eSAtIDQwKSAqIDAuMzI7XG4gICAgICAgICAgaHViLnNldmVyaXR5ID0gTWF0aC5tYXgoMCwgaHViLnNldmVyaXR5IC0gY2xlYXJSYXRlICogZHREYXlzKTtcbiAgICAgICAgICBpZiAoaHViLnNldmVyaXR5IDw9IDAuNSkge1xuICAgICAgICAgICAgaHViLmluZmVjdGVkID0gZmFsc2U7XG4gICAgICAgICAgICBodWIuZGV0ZWN0ZWQgPSBmYWxzZTtcbiAgICAgICAgICAgIGh1Yi5kaWFnbm9zZWQgPSBmYWxzZTtcbiAgICAgICAgICAgIGh1Yi5zZXZlcml0eSA9IDA7XG4gICAgICAgICAgICBodWIuc3RyYWluSWQgPSBudWxsO1xuICAgICAgICAgICAgdGhpcy5idWRnZXQgKz0gMjA7XG4gICAgICAgICAgICB0aGlzLnNjb3JlICs9IDEyMDtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnY2FsbG91dCcsIHsgaHViSWQ6IGh1Yi5pZCwgdGV4dDogJ0NPTlRBSU5FRCArJDIwJywgY29sb3I6ICcjMzRlMGExJyB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gR3Jvd2luZyBvdXRicmVha1xuICAgICAgICAgIGNvbnN0IGdyb3d0aCA9ICgyLjIgLSBlZmZlY3RpdmVJbW11bml0eSAqIDAuMDI1KSAqIGR0RGF5cztcbiAgICAgICAgICBodWIuc2V2ZXJpdHkgPSBNYXRoLm1pbigxMDAsIGh1Yi5zZXZlcml0eSArIE1hdGgubWF4KDAuMywgZ3Jvd3RoKSk7XG5cbiAgICAgICAgICAvLyBGbGlnaHQgdHJhbnNtaXNzaW9uIHRvIG5laWdoYm9ycyBpZiBzZXZlcml0eSA+IDE4XG4gICAgICAgICAgaWYgKGh1Yi5zZXZlcml0eSA+IDE4ICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICAgICAgICBjb25zdCBzcHJlYWRDaGFuY2UgPSAoaHViLnNldmVyaXR5IC8gMTAwKSAqIDAuMDQ1ICogZHREYXlzO1xuICAgICAgICAgICAgaWYgKHRoaXMucmFuZCgpIDwgc3ByZWFkQ2hhbmNlKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHRhcmdldElkID0gaHViLm5laWdoYm9yc1tNYXRoLmZsb29yKHRoaXMucmFuZCgpICogaHViLm5laWdoYm9ycy5sZW5ndGgpXTtcbiAgICAgICAgICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5nZXRIdWIodGFyZ2V0SWQpO1xuICAgICAgICAgICAgICBpZiAodGFyZ2V0ICYmICF0YXJnZXQuaW5mZWN0ZWQgJiYgdGFyZ2V0LmltbXVuaXR5IDwgNjUpIHtcbiAgICAgICAgICAgICAgICB0aGlzLnNlZWRPdXRicmVhayh0YXJnZXQuaWQsIGh1Yi5zdHJhaW5JZCA/PyAnYWxwaGEnLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICB0b3RhbFNldmVyaXR5ICs9IGh1Yi5zZXZlcml0eTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHbG9iYWwgc3ByZWFkIHBlcmNlbnRhZ2Ugc2NhbGVzIHdpdGggdG90YWwgYWN0aXZlIHNldmVyaXR5IGFjcm9zcyBodWJzXG4gICAgdGhpcy5nbG9iYWxTcHJlYWQgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHRvdGFsU2V2ZXJpdHkgLyAzNjApICogMTAwKSk7XG4gICAgaWYgKHRoaXMuZ2xvYmFsU3ByZWFkID4gdGhpcy5wZWFrU3ByZWFkKSB7XG4gICAgICB0aGlzLnBlYWtTcHJlYWQgPSB0aGlzLmdsb2JhbFNwcmVhZDtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBsb3NzIC8gd2luIGNvbmRpdGlvbnNcbiAgICBpZiAodGhpcy5nbG9iYWxTcHJlYWQgPj0gMTAwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnZpY3RvcnkgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2xvc2UnKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfSBlbHNlIGlmICh0aGlzLmRheUZsb2F0ID49IE1BWF9EQVlTKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnZpY3RvcnkgPSB0cnVlO1xuICAgICAgdGhpcy5zY29yZSArPSBNYXRoLm1heCgwLCAoMTAwIC0gdGhpcy5wZWFrU3ByZWFkKSAqIDUpICsgdGhpcy5kYXkzSW50ZXJjZXB0cyAqIDEwMDtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3dpbicpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRBY2N1bSArPSBkdFNlY29uZHM7XG4gICAgaWYgKHRoaXMuZW1pdEFjY3VtID49IDAuMTgpIHtcbiAgICAgIHRoaXMuZW1pdEFjY3VtID0gMDtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IFNpbXVsYXRpb25TbmFwc2hvdCB7XG4gICAgY29uc3QgbW9uaXRvcmVkSHVicyA9IHRoaXMuaHVicy5maWx0ZXIoKGgpID0+IGguaGFzU2Vuc29yKS5sZW5ndGg7XG4gICAgY29uc3Qgb3V0YnJlYWtDb3VudCA9IHRoaXMuaHVicy5maWx0ZXIoKGgpID0+IGguaW5mZWN0ZWQgJiYgaC5kZXRlY3RlZCkubGVuZ3RoO1xuICAgIGNvbnN0IG91dGFnZUNvdW50ID0gdGhpcy5odWJzLmZpbHRlcigoaCkgPT4gaC5vdXRhZ2VEYXlzID4gMCkubGVuZ3RoO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICB2aWN0b3J5OiB0aGlzLnZpY3RvcnksXG4gICAgICBkYXk6IE1hdGgubWluKE1BWF9EQVlTLCBNYXRoLmZsb29yKHRoaXMuZGF5RmxvYXQpKSxcbiAgICAgIG1heERheXM6IE1BWF9EQVlTLFxuICAgICAgc3BlZWQ6IHRoaXMuc3BlZWQsXG4gICAgICBwYXVzZWRCeU1vZGFsOiB0aGlzLnBhdXNlZEJ5TW9kYWwsXG4gICAgICBnbG9iYWxTcHJlYWQ6IHRoaXMuZ2xvYmFsU3ByZWFkLFxuICAgICAgcGVha1NwcmVhZDogdGhpcy5wZWFrU3ByZWFkLFxuICAgICAgYnVkZ2V0OiBNYXRoLmZsb29yKHRoaXMuYnVkZ2V0KSxcbiAgICAgIHJlc2VhcmNoUG9pbnRzOiBNYXRoLmZsb29yKHRoaXMucmVzZWFyY2hQb2ludHMpLFxuICAgICAgc2NvcmU6IE1hdGguZmxvb3IodGhpcy5zY29yZSksXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgMTAwIC0gdGhpcy5nbG9iYWxTcHJlYWQpLFxuICAgICAgc2VsZWN0ZWRIdWJJZDogdGhpcy5zZWxlY3RlZEh1YklkLFxuICAgICAgaHViczogdGhpcy5odWJzLm1hcCgoaCkgPT4gKHsgLi4uaCwgbmVpZ2hib3JzOiBbLi4uaC5uZWlnaGJvcnNdIH0pKSxcbiAgICAgIHN0cmFpbnM6IHRoaXMuc3RyYWlucy5tYXAoKHMpID0+ICh7IC4uLnMsIHRyYWl0czogWy4uLnMudHJhaXRzXSB9KSksXG4gICAgICBhY3RpdmVGb3JtdWxhOiBbLi4udGhpcy5hY3RpdmVGb3JtdWxhXSxcbiAgICAgIGZvcm11bGFNaXNtYXRjaDogdGhpcy5oYXNGb3JtdWxhTWlzbWF0Y2goKSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBkYXkzSW50ZXJjZXB0czogdGhpcy5kYXkzSW50ZXJjZXB0cyxcbiAgICAgIGxhdGVBbGVydHM6IHRoaXMubGF0ZUFsZXJ0cyxcbiAgICAgIG91dGFnZXNSZXNvbHZlZDogdGhpcy5vdXRhZ2VzUmVzb2x2ZWQsXG4gICAgICBtdXRhdGlvbnNBZGFwdGVkOiB0aGlzLm11dGF0aW9uc0FkYXB0ZWQsXG4gICAgICBtb25pdG9yZWRIdWJzLFxuICAgICAgb3V0YnJlYWtDb3VudCxcbiAgICAgIG91dGFnZUNvdW50LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHJvbGU6ICdHbG9iYWwgQmlvc3VydmVpbGxhbmNlIENvb3JkaW5hdG9yJyxcbiAgICAgICAgc2VsZWN0ZWRIdWJJZDogdGhpcy5zZWxlY3RlZEh1YklkLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdzZW5zb3InXG4gIHwgJ2RpYWcnXG4gIHwgJ3ZhY2NpbmUnXG4gIHwgJ2FsZXJ0J1xuICB8ICdvdXRhZ2UnXG4gIHwgJ3Bvd2VyX29rJ1xuICB8ICdtdXRhdGlvbidcbiAgfCAnd2luJ1xuICB8ICdsb3NlJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZGF5M19zZW50aW5lbF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDY1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3RlbGVtZXRyeS5tcDMnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgc2Vuc29yOiAnYXNzZXRzL2F1ZGlvL3NmeF9zZW5zb3Iud2F2JyxcbiAgICAgICAgZGlhZzogJ2Fzc2V0cy9hdWRpby9zZnhfZGlhZy53YXYnLFxuICAgICAgICB2YWNjaW5lOiAnYXNzZXRzL2F1ZGlvL3NmeF92YWNjaW5lLndhdicsXG4gICAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxuICAgICAgICBvdXRhZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X291dGFnZS53YXYnLFxuICAgICAgICBwb3dlcl9vazogJ2Fzc2V0cy9hdWRpby9zZnhfcG93ZXJfb2sud2F2JyxcbiAgICAgICAgbXV0YXRpb246ICdhc3NldHMvYXVkaW8vc2Z4X211dGF0aW9uLndhdicsXG4gICAgICAgIHdpbjogJ2Fzc2V0cy9hdWRpby9zZnhfd2luLndhdicsXG4gICAgICAgIGxvc2U6ICdhc3NldHMvYXVkaW8vc2Z4X2xvc2Uud2F2JyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGxvYWQgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIHJhdGUgPSAxKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyByYXRlLCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJpb3N1cnZlaWxsYW5jZVNpbSB9IGZyb20gJy4uL3N5c3RlbXMvc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBGbG9hdGluZ0NhbGxvdXQsIEh1YlN0YXRlLCBTaW11bGF0aW9uU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvd29ybGREYXRhJztcblxuaW50ZXJmYWNlIEZsaWdodEVkZ2Uge1xuICBmcm9tSWQ6IHN0cmluZztcbiAgdG9JZDogc3RyaW5nO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgSHViVmlzdWFsIHtcbiAgaHViSWQ6IHN0cmluZztcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc2Vuc29yU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZhY2NpbmVTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZ2VuU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBBY3RpdmVDYWxsb3V0IHtcbiAgdGV4dE9iajogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTWFwU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IEJpb3N1cnZlaWxsYW5jZVNpbTtcbiAgcHJpdmF0ZSBzbmFwc2hvdCE6IFNpbXVsYXRpb25TbmFwc2hvdDtcblxuICBwcml2YXRlIG1hcEltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFyY0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByaW5nR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1YlZpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgSHViVmlzdWFsPigpO1xuICBwcml2YXRlIGZsaWdodEVkZ2VzOiBGbGlnaHRFZGdlW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVDYWxsb3V0czogQWN0aXZlQ2FsbG91dFtdID0gW107XG5cbiAgcHJpdmF0ZSBtYXBCb3VuZHMgPSB7IHg6IDAsIHk6IDAsIHc6IDEyODAsIGg6IDcyMCB9O1xuICBwcml2YXRlIHBhblggPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBwYW5TdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcblxuICBwcml2YXRlIGJvdW5kT25SZXNpemU/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kT25TdGF0ZT86IChzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRPbkNhbGxvdXQ/OiAoY2FsbG91dDogRmxvYXRpbmdDYWxsb3V0KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFwU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRTaW11bGF0aW9uKHNpbTogQmlvc3VydmVpbGxhbmNlU2ltKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dvcmxkX21hcCcsICdhc3NldHMvYmFja2dyb3VuZHMvd29ybGRfbWFwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2Vuc29yX25vZGUnLCAnYXNzZXRzL3Nwcml0ZXMvc2Vuc29yX25vZGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2YWNjaW5lX3BvZCcsICdhc3NldHMvc3ByaXRlcy92YWNjaW5lX3BvZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dlbmVyYXRvcl9jb3JlJywgJ2Fzc2V0cy9zcHJpdGVzL2dlbmVyYXRvcl9jb3JlLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwNTBiMTQnKTtcbiAgICB0aGlzLnNuYXBzaG90ID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLmh1YlZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmZsaWdodEVkZ2VzID0gW107XG4gICAgdGhpcy5hY3RpdmVDYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMucGFuWCA9IDA7XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gMDtcbiAgICB0aGlzLnBhblN0YXJ0WCA9IDA7XG4gICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcblxuICAgIC8vIEJ1aWxkIHVuaXF1ZSB1bmRpcmVjdGVkIGZsaWdodCBlZGdlc1xuICAgIGNvbnN0IHNlZW4gPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5zbmFwc2hvdC5odWJzKSB7XG4gICAgICBmb3IgKGNvbnN0IG4gb2YgaC5uZWlnaGJvcnMpIHtcbiAgICAgICAgY29uc3Qga2V5ID0gaC5pZCA8IG4gPyBgJHtoLmlkfS0ke259YCA6IGAke259LSR7aC5pZH1gO1xuICAgICAgICBpZiAoIXNlZW4uaGFzKGtleSkpIHtcbiAgICAgICAgICBzZWVuLmFkZChrZXkpO1xuICAgICAgICAgIHRoaXMuZmxpZ2h0RWRnZXMucHVzaCh7XG4gICAgICAgICAgICBmcm9tSWQ6IGguaWQsXG4gICAgICAgICAgICB0b0lkOiBuLFxuICAgICAgICAgICAgcGhhc2U6IChzZWVuLnNpemUgKiAwLjE3KSAlIDEsXG4gICAgICAgICAgICBzcGVlZDogMC4xNCArIChzZWVuLnNpemUgJSAzKSAqIDAuMDMsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLm1hcEltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvcmxkX21hcCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0QWxwaGEoMC45NSk7XG4gICAgdGhpcy5hcmNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMucmluZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBDcmVhdGUgaW50ZXJhY3RpdmUgaHViIHZpc3VhbHNcbiAgICBmb3IgKGNvbnN0IGh1YiBvZiB0aGlzLnNuYXBzaG90Lmh1YnMpIHtcbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSgwLCAwLCA1NCwgNTQpXG4gICAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5kcmFnTW92ZWQpIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuc25hcHNob3Quc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnNpbS5zZWxlY3RIdWIoaHViLmlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IHNlbnNvclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnc2Vuc29yX25vZGUnKVxuICAgICAgICAuc2V0RGVwdGgoNSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDIyLCAyMilcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCB2YWNjaW5lU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICd2YWNjaW5lX3BvZCcpXG4gICAgICAgIC5zZXREZXB0aCg2KVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoMTgsIDE4KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGdlblNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnZ2VuZXJhdG9yX2NvcmUnKVxuICAgICAgICAuc2V0RGVwdGgoNylcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDIyLCAyMilcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGh1Yi5uYW1lLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNkOWYzZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNDBiMTQnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgICAgdGhpcy5odWJWaXN1YWxzLnNldChodWIuaWQsIHtcbiAgICAgICAgaHViSWQ6IGh1Yi5pZCxcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgICAgbGFiZWwsXG4gICAgICAgIHNlbnNvclNwcml0ZSxcbiAgICAgICAgdmFjY2luZVNwcml0ZSxcbiAgICAgICAgZ2VuU3ByaXRlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSG9yaXpvbnRhbCBkcmFnLXBhbm5pbmcgZm9yIHBvcnRyYWl0IHBob25lIHZpZXdwb3J0c1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMucGFuU3RhcnRYID0gdGhpcy5wYW5YO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nKSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICAgIGlmIChNYXRoLmFicyhkeCkgPiA4KSB7XG4gICAgICAgIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG1heFBhbiA9IE1hdGgubWF4KDAsICh0aGlzLm1hcEJvdW5kcy53IC0gdGhpcy5zY2FsZS53aWR0aCkgKiAwLjUpO1xuICAgICAgaWYgKG1heFBhbiA+IDQpIHtcbiAgICAgICAgdGhpcy5wYW5YID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wYW5TdGFydFggKyBkeCwgLW1heFBhbiwgbWF4UGFuKTtcbiAgICAgICAgdGhpcy51cGRhdGVNYXBMYXlvdXQoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ib3VuZE9uU3RhdGUgPSAoc25hcDogU2ltdWxhdGlvblNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLnNuYXBzaG90ID0gc25hcDtcbiAgICB9O1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZScsIHRoaXMuYm91bmRPblN0YXRlKTtcblxuICAgIHRoaXMuYm91bmRPbkNhbGxvdXQgPSAoY2FsbG91dDogRmxvYXRpbmdDYWxsb3V0KSA9PiB7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dChjYWxsb3V0KTtcbiAgICB9O1xuICAgIHRoaXMuc2ltLm9uKCdjYWxsb3V0JywgdGhpcy5ib3VuZE9uQ2FsbG91dCk7XG5cbiAgICB0aGlzLmJvdW5kT25SZXNpemUgPSAoKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZU1hcExheW91dCgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZE9uUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRPblJlc2l6ZSkgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRPblJlc2l6ZSk7XG4gICAgICBpZiAodGhpcy5ib3VuZE9uU3RhdGUpIHRoaXMuc2ltLm9mZignc3RhdGUnLCB0aGlzLmJvdW5kT25TdGF0ZSk7XG4gICAgICBpZiAodGhpcy5ib3VuZE9uQ2FsbG91dCkgdGhpcy5zaW0ub2ZmKCdjYWxsb3V0JywgdGhpcy5ib3VuZE9uQ2FsbG91dCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVwZGF0ZU1hcExheW91dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNYXBMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgbWFwQXNwZWN0ID0gMi4wOyAvLyB3b3JsZF9tYXAucG5nIGlzIDIwNDh4MTAyNFxuXG4gICAgbGV0IGRyYXdXID0gdnc7XG4gICAgbGV0IGRyYXdIID0gZHJhd1cgLyBtYXBBc3BlY3Q7XG5cbiAgICBpZiAodncgPCB2aCkge1xuICAgICAgLy8gUG9ydHJhaXQgcGhvbmU6IGtlZXAgbWFwIHRhbGwgZW5vdWdoIHNvIGh1YnMgc3RheSBlYXN5IHRvIHRhcCwgYWxsb3cgc21vb3RoIGhvcml6b250YWwgcGFuXG4gICAgICBkcmF3SCA9IE1hdGgubWF4KHZoICogMC41OCwgNDIwKTtcbiAgICAgIGRyYXdXID0gZHJhd0ggKiBtYXBBc3BlY3Q7XG4gICAgfSBlbHNlIGlmIChkcmF3SCA8IHZoICogMC44Nikge1xuICAgICAgZHJhd0ggPSB2aCAqIDAuOTI7XG4gICAgICBkcmF3VyA9IGRyYXdIICogbWFwQXNwZWN0O1xuICAgICAgaWYgKGRyYXdXID4gdncgKiAxLjA0KSB7XG4gICAgICAgIGRyYXdXID0gdncgKiAxLjAyO1xuICAgICAgICBkcmF3SCA9IGRyYXdXIC8gbWFwQXNwZWN0O1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG1heFBhbiA9IE1hdGgubWF4KDAsIChkcmF3VyAtIHZ3KSAqIDAuNSk7XG4gICAgdGhpcy5wYW5YID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wYW5YLCAtbWF4UGFuLCBtYXhQYW4pO1xuXG4gICAgY29uc3QgY3ggPSB2dyAqIDAuNSArIHRoaXMucGFuWDtcbiAgICBjb25zdCBjeSA9IHZoICogMC41MjtcblxuICAgIHRoaXMubWFwSW1hZ2Uuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXREaXNwbGF5U2l6ZShkcmF3VywgZHJhd0gpO1xuICAgIHRoaXMubWFwQm91bmRzID0ge1xuICAgICAgeDogY3ggLSBkcmF3VyAqIDAuNSxcbiAgICAgIHk6IGN5IC0gZHJhd0ggKiAwLjUsXG4gICAgICB3OiBkcmF3VyxcbiAgICAgIGg6IGRyYXdILFxuICAgIH07XG5cbiAgICAvLyBQb3NpdGlvbiBodWIgaGl0IHpvbmVzICYgbGFiZWxzXG4gICAgZm9yIChjb25zdCBodWIgb2YgdGhpcy5zbmFwc2hvdC5odWJzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmh1YlRvU2NyZWVuKGh1Yik7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmh1YlZpc3VhbHMuZ2V0KGh1Yi5pZCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG4gICAgICB2aXMuaGl0Wm9uZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgdmlzLmxhYmVsLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIDIyKTtcbiAgICAgIHZpcy5zZW5zb3JTcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIHZpcy52YWNjaW5lU3ByaXRlLnNldFBvc2l0aW9uKHBvcy54ICsgMTcsIHBvcy55IC0gMTYpO1xuICAgICAgdmlzLmdlblNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkgLSAyNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBodWJUb1NjcmVlbihodWI6IEh1YlN0YXRlKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5tYXBCb3VuZHMueCArIGh1Yi5ueCAqIHRoaXMubWFwQm91bmRzLncsXG4gICAgICB5OiB0aGlzLm1hcEJvdW5kcy55ICsgaHViLm55ICogdGhpcy5tYXBCb3VuZHMuaCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhbGxvdXQoY2FsbG91dDogRmxvYXRpbmdDYWxsb3V0KTogdm9pZCB7XG4gICAgY29uc3QgaHViID0gdGhpcy5zbmFwc2hvdC5odWJzLmZpbmQoKGgpID0+IGguaWQgPT09IGNhbGxvdXQuaHViSWQpO1xuICAgIGlmICghaHViKSByZXR1cm47XG4gICAgY29uc3QgcG9zID0gdGhpcy5odWJUb1NjcmVlbihodWIpO1xuICAgIGNvbnN0IG5lYXJieUNvdW50ID0gdGhpcy5hY3RpdmVDYWxsb3V0cy5maWx0ZXIoXG4gICAgICAoYykgPT4gTWF0aC5hYnMoYy50ZXh0T2JqLnggLSBwb3MueCkgPCA0MCAmJiBjLmxpZmUgPCAwLjhcbiAgICApLmxlbmd0aDtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocG9zLngsIHBvcy55IC0gMjYgLSBuZWFyYnlDb3VudCAqIDE4LCBjYWxsb3V0LnRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGNhbGxvdXQuY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwNDBiMTQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMCk7XG5cbiAgICB0aGlzLmFjdGl2ZUNhbGxvdXRzLnB1c2goeyB0ZXh0T2JqOiB0eHQsIGxpZmU6IDAsIG1heExpZmU6IDEuOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gQWR2YW5jZSBzaW11bGF0aW9uIGluIHJlYWwgdGltZVxuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgdGhpcy5kcmF3RmxpZ2h0QXJjcyhkdCk7XG4gICAgdGhpcy5kcmF3SHViUmluZ3MoKTtcbiAgICB0aGlzLnVwZGF0ZUNhbGxvdXRzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZsaWdodEFyY3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXJjR2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBodWJNYXAgPSBuZXcgTWFwPHN0cmluZywgSHViU3RhdGU+KCk7XG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMuc25hcHNob3QuaHVicykgaHViTWFwLnNldChoLmlkLCBoKTtcblxuICAgIGZvciAoY29uc3QgZWRnZSBvZiB0aGlzLmZsaWdodEVkZ2VzKSB7XG4gICAgICBjb25zdCBhID0gaHViTWFwLmdldChlZGdlLmZyb21JZCk7XG4gICAgICBjb25zdCBiID0gaHViTWFwLmdldChlZGdlLnRvSWQpO1xuICAgICAgaWYgKCFhIHx8ICFiKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgcGEgPSB0aGlzLmh1YlRvU2NyZWVuKGEpO1xuICAgICAgY29uc3QgcGIgPSB0aGlzLmh1YlRvU2NyZWVuKGIpO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocGEueCwgcGEueSwgcGIueCwgcGIueSk7XG4gICAgICBjb25zdCBtaWRYID0gKHBhLnggKyBwYi54KSAqIDAuNTtcbiAgICAgIGNvbnN0IG1pZFkgPSAocGEueSArIHBiLnkpICogMC41IC0gTWF0aC5taW4oNDgsIGRpc3QgKiAwLjE0KTtcblxuICAgICAgY29uc3QgZGFuZ2Vyb3VzID1cbiAgICAgICAgKGEuaW5mZWN0ZWQgJiYgYS5kZXRlY3RlZCAmJiBhLnNldmVyaXR5ID4gMTUpIHx8XG4gICAgICAgIChiLmluZmVjdGVkICYmIGIuZGV0ZWN0ZWQgJiYgYi5zZXZlcml0eSA+IDE1KTtcblxuICAgICAgY29uc3QgbGluZUNvbG9yID0gZGFuZ2Vyb3VzID8gMHhmZjRkNmQgOiAweDM4ZDlmNTtcbiAgICAgIGNvbnN0IGxpbmVBbHBoYSA9IGRhbmdlcm91cyA/IDAuMzYgOiAwLjE2O1xuXG4gICAgICB0aGlzLmFyY0dmeC5saW5lU3R5bGUoZGFuZ2Vyb3VzID8gMiA6IDEuMiwgbGluZUNvbG9yLCBsaW5lQWxwaGEpO1xuICAgICAgY29uc3QgY3VydmUgPSBuZXcgUGhhc2VyLkN1cnZlcy5RdWFkcmF0aWNCZXppZXIoXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHBhLngsIHBhLnkpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihtaWRYLCBtaWRZKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIocGIueCwgcGIueSlcbiAgICAgICk7XG4gICAgICBjdXJ2ZS5kcmF3KHRoaXMuYXJjR2Z4LCAyMCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIHRyYW5zaXQgcGFja2V0IGFsb25nIGFyY1xuICAgICAgZWRnZS5waGFzZSA9IChlZGdlLnBoYXNlICsgZWRnZS5zcGVlZCAqIGR0KSAlIDE7XG4gICAgICBjb25zdCBwdCA9IGN1cnZlLmdldFBvaW50KGVkZ2UucGhhc2UpO1xuICAgICAgdGhpcy5hcmNHZnguZmlsbFN0eWxlKGRhbmdlcm91cyA/IDB4ZmY3MDhkIDogMHg3ZWYyZmYsIGRhbmdlcm91cyA/IDAuOTUgOiAwLjcyKTtcbiAgICAgIHRoaXMuYXJjR2Z4LmZpbGxDaXJjbGUocHQueCwgcHQueSwgZGFuZ2Vyb3VzID8gMy4yIDogMi4yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdIdWJSaW5ncygpOiB2b2lkIHtcbiAgICB0aGlzLnJpbmdHZnguY2xlYXIoKTtcbiAgICBjb25zdCB0dXRTdGVwID0gVFVUT1JJQUxfU1RFUFMuZmluZCgodCkgPT4gdC5zdGVwID09PSB0aGlzLnNuYXBzaG90LnR1dG9yaWFsU3RlcCk7XG5cbiAgICBmb3IgKGNvbnN0IGh1YiBvZiB0aGlzLnNuYXBzaG90Lmh1YnMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuaHViVG9TY3JlZW4oaHViKTtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuaHViVmlzdWFscy5nZXQoaHViLmlkKTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNuYXBzaG90LnNlbGVjdGVkSHViSWQgPT09IGh1Yi5pZDtcbiAgICAgIGNvbnN0IGlzVHV0VGFyZ2V0ID0gdHV0U3RlcD8udGFyZ2V0SHViSWQgPT09IGh1Yi5pZDtcblxuICAgICAgLy8gMS4gV2FzdGV3YXRlciBTZW5zb3IgUmluZyAoZ2xvd2luZyBjeWFuL2JsdWU7IGZsaWNrZXJzICYgZGltcyArIHVyZ2VudCByZWQgd2FybmluZyByaW5nIGR1cmluZyBncmlkIG91dGFnZSEpXG4gICAgICBpZiAoaHViLmhhc1NlbnNvcikge1xuICAgICAgICBpZiAoaHViLm91dGFnZURheXMgPiAwKSB7XG4gICAgICAgICAgLy8gRmxpY2tlcmluZyBkaW1tZWQgY3lhbiBzZW5zb3IgcmluZ1xuICAgICAgICAgIGNvbnN0IGZsaWNrZXIgPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMjYgKyBodWIubnggKiAyMCkgPiAwLjE1ID8gMC4yOCA6IDAuMDg7XG4gICAgICAgICAgdGhpcy5yaW5nR2Z4LmxpbmVTdHlsZSgyLCAweDM4ZDlmNSwgZmxpY2tlcik7XG4gICAgICAgICAgdGhpcy5yaW5nR2Z4LnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIDE3KTtcblxuICAgICAgICAgIC8vIFVyZ2VudCBwdWxzaW5nIHJlZCB3YXJuaW5nIHJpbmchXG4gICAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNy41KTtcbiAgICAgICAgICBjb25zdCB3YXJuUmFkaXVzID0gMjEgKyBwdWxzZSAqIDg7XG4gICAgICAgICAgdGhpcy5yaW5nR2Z4LmxpbmVTdHlsZSgzLCAweGZmM2I1YywgMC41NSArIHB1bHNlICogMC40NSk7XG4gICAgICAgICAgdGhpcy5yaW5nR2Z4LnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHdhcm5SYWRpdXMpO1xuICAgICAgICAgIHRoaXMucmluZ0dmeC5maWxsU3R5bGUoMHhmZjNiNWMsIDAuMTQgKyBwdWxzZSAqIDAuMTIpO1xuICAgICAgICAgIHRoaXMucmluZ0dmeC5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgMjApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEhlYWx0aHkgZ2xvd2luZyB3YXN0ZXdhdGVyIHNlbnNvciByaW5nICsgZXhwYW5kaW5nIHRlbGVtZXRyeSBzb25hciBwdWxzZVxuICAgICAgICAgIGNvbnN0IHNvbmFyUGhhc2UgPSAodGhpcy5hbmltVGltZSAqIDAuNjUgKyBodWIubnggKiAzKSAlIDE7XG4gICAgICAgICAgdGhpcy5yaW5nR2Z4LmxpbmVTdHlsZSgyLCAweDM4ZDlmNSwgKDEgLSBzb25hclBoYXNlKSAqIDAuNjUpO1xuICAgICAgICAgIHRoaXMucmluZ0dmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCAxNCArIHNvbmFyUGhhc2UgKiAyMCk7XG5cbiAgICAgICAgICB0aGlzLnJpbmdHZngubGluZVN0eWxlKDIuNSwgMHgzOGQ5ZjUsIDAuOSk7XG4gICAgICAgICAgdGhpcy5yaW5nR2Z4LnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIDE2KTtcbiAgICAgICAgICB0aGlzLnJpbmdHZnguZmlsbFN0eWxlKDB4MzhkOWY1LCAwLjE0KTtcbiAgICAgICAgICB0aGlzLnJpbmdHZnguZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDE2KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gVW5tb25pdG9yZWQgaHViIGJhc2VsaW5lIGRvdFxuICAgICAgICB0aGlzLnJpbmdHZngubGluZVN0eWxlKDEuNSwgMHg2YjhhYTgsIDAuNik7XG4gICAgICAgIHRoaXMucmluZ0dmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCA5KTtcbiAgICAgICAgdGhpcy5yaW5nR2Z4LmZpbGxTdHlsZSgweDE2MmM0NCwgMC45KTtcbiAgICAgICAgdGhpcy5yaW5nR2Z4LmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCA2KTtcbiAgICAgIH1cblxuICAgICAgLy8gMi4gRGV0ZWN0ZWQgT3V0YnJlYWsgUmluZyAoYW1iZXIgZm9yIERheSAzIGVhcmx5IGludGVyY2VwdCwgY3JpbXNvbiBmb3Igc2V2ZXJlL2xhdGUpXG4gICAgICBpZiAoaHViLmluZmVjdGVkICYmIGh1Yi5kZXRlY3RlZCkge1xuICAgICAgICBjb25zdCBpc1NldmVyZSA9IGh1Yi5zZXZlcml0eSA+PSAyNCB8fCAhaHViLmRldGVjdGVkRWFybHk7XG4gICAgICAgIGNvbnN0IGNvbG9yID0gaXNTZXZlcmUgPyAweGZmNGQ2ZCA6IDB4ZmZiODRkO1xuICAgICAgICBjb25zdCBwdWxzZSA9ICh0aGlzLmFuaW1UaW1lICogMS40KSAlIDE7XG4gICAgICAgIHRoaXMucmluZ0dmeC5saW5lU3R5bGUoMi41LCBjb2xvciwgKDEgLSBwdWxzZSkgKiAwLjkpO1xuICAgICAgICB0aGlzLnJpbmdHZnguc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgMTIgKyBwdWxzZSAqIDI0KTtcbiAgICAgICAgdGhpcy5yaW5nR2Z4LmZpbGxTdHlsZShjb2xvciwgMC4yOCk7XG4gICAgICAgIHRoaXMucmluZ0dmeC5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgMTIgKyBNYXRoLm1pbigxMCwgaHViLnNldmVyaXR5ICogMC4xKSk7XG4gICAgICB9XG5cbiAgICAgIC8vIDMuIFJlZ2lvbmFsIEltbXVuaXR5IEFyYyAoZW1lcmFsZCBncmVlbilcbiAgICAgIGlmIChodWIuaW1tdW5pdHkgPiAwKSB7XG4gICAgICAgIGNvbnN0IHN0YXJ0QW5nbGUgPSAtTWF0aC5QSSAvIDI7XG4gICAgICAgIGNvbnN0IGVuZEFuZ2xlID0gc3RhcnRBbmdsZSArIChNYXRoLlBJICogMiAqIGh1Yi5pbW11bml0eSkgLyAxMDA7XG4gICAgICAgIHRoaXMucmluZ0dmeC5saW5lU3R5bGUoMy4yLCAweDM0ZTBhMSwgMC45NSk7XG4gICAgICAgIHRoaXMucmluZ0dmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5yaW5nR2Z4LmFyYyhwb3MueCwgcG9zLnksIDIxLCBzdGFydEFuZ2xlLCBlbmRBbmdsZSwgZmFsc2UpO1xuICAgICAgICB0aGlzLnJpbmdHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICAvLyA0LiBTZWxlY3Rpb24gcmV0aWNsZSAvIFR1dG9yaWFsIGJlYWNvblxuICAgICAgaWYgKGlzU2VsZWN0ZWQgfHwgaXNUdXRUYXJnZXQpIHtcbiAgICAgICAgY29uc3QgciA9IGlzVHV0VGFyZ2V0ID8gMjcgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNikgKiA0IDogMjY7XG4gICAgICAgIGNvbnN0IGNvbCA9IGlzVHV0VGFyZ2V0ID8gMHhmZmQxNjYgOiAweGZmZmZmZjtcbiAgICAgICAgdGhpcy5yaW5nR2Z4LmxpbmVTdHlsZSgyLCBjb2wsIDAuOSk7XG4gICAgICAgIHRoaXMucmluZ0dmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCByKTtcbiAgICAgIH1cblxuICAgICAgLy8gNS4gVXBkYXRlIHNwcml0ZXMgb24gdGhlIGh1YlxuICAgICAgaWYgKHZpcykge1xuICAgICAgICB2aXMuc2Vuc29yU3ByaXRlLnNldFZpc2libGUoaHViLmhhc1NlbnNvcik7XG4gICAgICAgIHZpcy5zZW5zb3JTcHJpdGUuc2V0QWxwaGEoaHViLm91dGFnZURheXMgPiAwID8gMC4zNSA6IDAuOTUpO1xuICAgICAgICB2aXMudmFjY2luZVNwcml0ZS5zZXRWaXNpYmxlKGh1Yi52YWNjaW5hdGVkKTtcbiAgICAgICAgdmlzLmdlblNwcml0ZS5zZXRWaXNpYmxlKGh1Yi5vdXRhZ2VEYXlzID4gMCk7XG4gICAgICAgIGlmIChodWIub3V0YWdlRGF5cyA+IDApIHtcbiAgICAgICAgICB2aXMuZ2VuU3ByaXRlLnNldFNjYWxlKDAuMDg1ICsgMC4wMTUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogOSkpO1xuICAgICAgICB9XG5cbiAgICAgICAgdmlzLmxhYmVsLnNldENvbG9yKFxuICAgICAgICAgIGh1Yi5vdXRhZ2VEYXlzID4gMFxuICAgICAgICAgICAgPyAnI2ZmOGVhMydcbiAgICAgICAgICAgIDogaHViLmluZmVjdGVkICYmIGh1Yi5kZXRlY3RlZFxuICAgICAgICAgICAgICA/ICcjZmZkMDgwJ1xuICAgICAgICAgICAgICA6IGh1Yi5oYXNTZW5zb3JcbiAgICAgICAgICAgICAgICA/ICcjYWVmM2ZmJ1xuICAgICAgICAgICAgICAgIDogJyNiN2NlZTInXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYWxsb3V0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYWN0aXZlQ2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmFjdGl2ZUNhbGxvdXRzW2ldO1xuICAgICAgYy5saWZlICs9IGR0O1xuICAgICAgYy50ZXh0T2JqLnkgLT0gZHQgKiAyMjtcbiAgICAgIGMudGV4dE9iai5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gYy5saWZlIC8gYy5tYXhMaWZlKSk7XG4gICAgICBpZiAoYy5saWZlID49IGMubWF4TGlmZSkge1xuICAgICAgICBjLnRleHRPYmouZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmFjdGl2ZUNhbGxvdXRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCaW9zdXJ2ZWlsbGFuY2VTaW0gfSBmcm9tICcuLi9zeXN0ZW1zL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpb01hbmFnZXInO1xuaW1wb3J0IHsgR0FNRV9DT1NUUywgR0xPU1NBUlksIFRSQUlUUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9kYXRhL3dvcmxkRGF0YSc7XG5pbXBvcnQgeyBDb25jZXB0S2V5LCBIdWJTdGF0ZSwgU2ltdWxhdGlvblNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2ltOiBCaW9zdXJ2ZWlsbGFuY2VTaW07XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjdXJyZW50TW9kYWw6ICdub25lJyB8ICdlZHUnIHwgJ3ZhY2NpbmUnIHwgJ2dsb3NzYXJ5JyA9ICdub25lJztcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgcHJpdmF0ZSBib3R0b21BcmVhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvdHRvbS1hcmVhJykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGVkdU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1tb2RhbCcpITtcbiAgcHJpdmF0ZSB2YWNjaW5lTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFjY2luZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGVuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1tb2RhbCcpITtcblxuICBwcml2YXRlIGh1ZERheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGF5JykhO1xuICBwcml2YXRlIGh1ZFNwcmVhZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3ByZWFkJykhO1xuICBwcml2YXRlIGh1ZFNwcmVhZEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNwcmVhZC1maWxsJykhO1xuICBwcml2YXRlIGh1ZEJ1ZGdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYnVkZ2V0JykhO1xuICBwcml2YXRlIGh1ZFJwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ycCcpITtcblxuICBwcml2YXRlIGJ0blBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWVkMSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQxJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZDInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5WYWNjaW5lTGFiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12YWNjaW5lLWxhYicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgcHJpdmF0ZSB0dXRTdGVwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXRhZycpITtcbiAgcHJpdmF0ZSB0dXRTdGVwVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC10ZXh0JykhO1xuICBwcml2YXRlIGJ0blNraXBUdXRvcmlhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2tpcC10dXRvcmlhbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGV2ZW50VG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtdG9hc3QnKSE7XG5cbiAgcHJpdmF0ZSBtYXBIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hcC1oaW50JykhO1xuICBwcml2YXRlIGh1YkRvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHViLWRvY2snKSE7XG4gIHByaXZhdGUgZG9ja0h1Yk5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1odWItbmFtZScpITtcbiAgcHJpdmF0ZSBkb2NrSHViUmVnaW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvY2staHViLXJlZ2lvbicpITtcbiAgcHJpdmF0ZSBkb2NrQmFkZ2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvY2stYmFkZ2VzJykhO1xuICBwcml2YXRlIGRvY2tBY3Rpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvY2stYWN0aW9ucycpITtcbiAgcHJpdmF0ZSBidG5DbG9zZURvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWRvY2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVkdVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS10aXRsZScpITtcbiAgcHJpdmF0ZSBlZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICBwcml2YXRlIGVkdVJlYWx3b3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtcmVhbHdvcmxkJykhO1xuICBwcml2YXRlIGJ0bkVkdU9rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lZHUtb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHZhY2NpbmVTdHJhaW5JbmZvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhY2NpbmUtc3RyYWluLWluZm8nKSE7XG4gIHByaXZhdGUgdmFjY2luZVRyYWl0R3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWNjaW5lLXRyYWl0LWdyaWQnKSE7XG4gIHByaXZhdGUgYnRuQm9vc3RHbG9iYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJvb3N0LWdsb2JhbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlVmFjY2luZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtdmFjY2luZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuQ2xvc2VHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVuZEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQta2lja2VyJykhO1xuICBwcml2YXRlIGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbmRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1ib2R5JykhO1xuICBwcml2YXRlIGVuZFN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdGF0cycpITtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnRHYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYXN0U25hcDogU2ltdWxhdGlvblNuYXBzaG90O1xuICBwcml2YXRlIGxhc3REb2NrS2V5ID0gJyc7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBCaW9zdXJ2ZWlsbGFuY2VTaW0sIHNvdW5kOiBTb3VuZENvbnRyb2xsZXIpIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLnNvdW5kID0gc291bmQ7XG4gICAgdGhpcy5sYXN0U25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5sYXN0U25hcCk7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBPYmplY3QudmFsdWVzKEdMT1NTQVJZKSkge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGA8aDQ+JHtlbnRyeS50aXRsZX08L2g0PjxwPiR7ZW50cnkucGxhaW5FeHBsYW5hdGlvbn08L3A+YDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydEdhbWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldFNwZWVkKHRoaXMubGFzdFNuYXAuc3BlZWQgPT09IDAgPyAxIDogMCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5TcGVlZDEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZXRTcGVlZCgxKSk7XG4gICAgdGhpcy5idG5TcGVlZDIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZXRTcGVlZCgyKSk7XG5cbiAgICB0aGlzLmJ0blZhY2NpbmVMYWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5WYWNjaW5lTW9kYWwoKSk7XG4gICAgdGhpcy5idG5DbG9zZVZhY2NpbmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSk7XG4gICAgdGhpcy5idG5Cb29zdEdsb2JhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLmJvb3N0UmVnaW9uYWxJbW11bml0eSgpO1xuICAgICAgdGhpcy5yZW5kZXJWYWNjaW5lTW9kYWwodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuR2xvc3NhcnlNb2RhbCgpKTtcbiAgICB0aGlzLmJ0bkNsb3NlR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSk7XG5cbiAgICB0aGlzLmJ0bkVkdU9rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkpO1xuICAgIHRoaXMuYnRuU2tpcFR1dG9yaWFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uc2tpcFR1dG9yaWFsKCkpO1xuICAgIHRoaXMuYnRuQ2xvc2VEb2NrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uc2VsZWN0SHViKG51bGwpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZScsIChzbmFwKSA9PiB7XG4gICAgICB0aGlzLmxhc3RTbmFwID0gc25hcDtcbiAgICAgIHRoaXMucmVuZGVyKHNuYXApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2NvbmNlcHQnLCAoa2V5OiBDb25jZXB0S2V5KSA9PiB7XG4gICAgICB0aGlzLnNob3dDb25jZXB0TW9kYWwoa2V5KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCd0b2FzdCcsICh7IHRleHQsIHRvbmUgfSkgPT4ge1xuICAgICAgdGhpcy5zaG93VG9hc3QodGV4dCwgdG9uZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignc2Z4JywgKGtleSkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KGtleSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG5cbiAgcHVibGljIHNob3dDb25jZXB0TW9kYWwoa2V5OiBDb25jZXB0S2V5KTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSBHTE9TU0FSWVtrZXldO1xuICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICB0aGlzLmN1cnJlbnRNb2RhbCA9ICdlZHUnO1xuICAgIHRoaXMuZWR1VGl0bGUudGV4dENvbnRlbnQgPSBlbnRyeS50aXRsZTtcbiAgICB0aGlzLmVkdUJvZHkudGV4dENvbnRlbnQgPSBlbnRyeS5wbGFpbkV4cGxhbmF0aW9uO1xuICAgIHRoaXMuZWR1UmVhbHdvcmxkLnRleHRDb250ZW50ID0gZW50cnkucmVhbFdvcmxkTGluaztcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lZHVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZhY2NpbmVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0uc2V0TW9kYWxQYXVzZWQodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgb3BlblZhY2NpbmVNb2RhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sYXN0U25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLmN1cnJlbnRNb2RhbCA9ICd2YWNjaW5lJztcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy52YWNjaW5lTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lZHVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0uc2V0TW9kYWxQYXVzZWQodHJ1ZSk7XG4gICAgdGhpcy5yZW5kZXJWYWNjaW5lTW9kYWwodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgb3Blbkdsb3NzYXJ5TW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubGFzdFNuYXAuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5jdXJyZW50TW9kYWwgPSAnZ2xvc3NhcnknO1xuICAgIHRoaXMudWlMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lZHVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZhY2NpbmVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNpbS5zZXRNb2RhbFBhdXNlZCh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmN1cnJlbnRNb2RhbCA9PT0gJ25vbmUnKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuY3VycmVudE1vZGFsID0gJ25vbmUnO1xuICAgIHRoaXMuZWR1TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy52YWNjaW5lTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNpbS5zZXRNb2RhbFBhdXNlZChmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdCh0ZXh0OiBzdHJpbmcsIHRvbmU6ICdhbWJlcicgfCAnY3JpbXNvbicgfCAnZW1lcmFsZCcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sYXN0U25hcC50dXRvcmlhbFN0ZXAgPiAwKSByZXR1cm47XG4gICAgdGhpcy5ldmVudFRvYXN0LnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmV2ZW50VG9hc3QuY2xhc3NOYW1lID0gdG9uZSA9PT0gJ2FtYmVyJyA/ICcnIDogdG9uZTtcbiAgICB0aGlzLmV2ZW50VG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50VG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgNTIwMCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcihzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzRW5kID0gc25hcC5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgdGhpcy5ib3R0b21BcmVhLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzRW5kKTtcblxuICAgIGlmIChpc0VuZCkge1xuICAgICAgdGhpcy5yZW5kZXJFbmRNb2RhbChzbmFwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIWlzUGxheWluZykgcmV0dXJuO1xuXG4gICAgLy8gVG9wIEhVRCBzdGF0c1xuICAgIGNvbnN0IGRheVN0ciA9IFN0cmluZyhzbmFwLmRheSkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICB0aGlzLmh1ZERheS50ZXh0Q29udGVudCA9IGBEQVkgJHtkYXlTdHJ9LyR7c25hcC5tYXhEYXlzfWA7XG4gICAgdGhpcy5odWRTcHJlYWQudGV4dENvbnRlbnQgPSBgJHtzbmFwLmdsb2JhbFNwcmVhZH0lYDtcbiAgICB0aGlzLmh1ZFNwcmVhZC5jbGFzc05hbWUgPVxuICAgICAgc25hcC5nbG9iYWxTcHJlYWQgPj0gNjVcbiAgICAgICAgPyAnc3RhdC12YWx1ZSBjcmltc29uJ1xuICAgICAgICA6IHNuYXAuZ2xvYmFsU3ByZWFkID49IDMwXG4gICAgICAgICAgPyAnc3RhdC12YWx1ZSBhbWJlcidcbiAgICAgICAgICA6ICdzdGF0LXZhbHVlIGN5YW4nO1xuICAgIHRoaXMuaHVkU3ByZWFkRmlsbC5zdHlsZS53aWR0aCA9IGAke3NuYXAuZ2xvYmFsU3ByZWFkfSVgO1xuXG4gICAgdGhpcy5odWRCdWRnZXQudGV4dENvbnRlbnQgPSBgJCR7c25hcC5idWRnZXR9YDtcbiAgICB0aGlzLmh1ZFJwLnRleHRDb250ZW50ID0gYCR7c25hcC5yZXNlYXJjaFBvaW50c30gUlBgO1xuXG4gICAgdGhpcy5idG5QYXVzZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAwKTtcbiAgICB0aGlzLmJ0blNwZWVkMS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAxKTtcbiAgICB0aGlzLmJ0blNwZWVkMi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAyKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdTRlgnO1xuXG4gICAgLy8gSGlnaGxpZ2h0IFZhY2NpbmUgTGFiIHdoZW4gbXV0YXRpb24gbWlzbWF0Y2ggZXhpc3RzXG4gICAgdGhpcy5idG5WYWNjaW5lTGFiLmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0LXB1bHNlJywgc25hcC5mb3JtdWxhTWlzbWF0Y2gpO1xuICAgIHRoaXMuYnRuVmFjY2luZUxhYi50ZXh0Q29udGVudCA9IHNuYXAuZm9ybXVsYU1pc21hdGNoXG4gICAgICA/ICdBZGFwdCBWYWNjaW5lISdcbiAgICAgIDogJ1ZhY2NpbmUgTGFiJztcblxuICAgIC8vIFR1dG9yaWFsIGJhbm5lclxuICAgIGNvbnN0IHR1dCA9IFRVVE9SSUFMX1NURVBTLmZpbmQoKHQpID0+IHQuc3RlcCA9PT0gc25hcC50dXRvcmlhbFN0ZXApO1xuICAgIGlmICh0dXQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmV2ZW50VG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnR1dFN0ZXBUYWcudGV4dENvbnRlbnQgPSB0dXQudGFnO1xuICAgICAgdGhpcy50dXRTdGVwVGV4dC50ZXh0Q29udGVudCA9IHR1dC50ZXh0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFNlbGVjdGVkIGh1YiBkb2NrXG4gICAgY29uc3QgaHViID0gc25hcC5odWJzLmZpbmQoKGgpID0+IGguaWQgPT09IHNuYXAuc2VsZWN0ZWRIdWJJZCkgPz8gbnVsbDtcbiAgICBpZiAoaHViKSB7XG4gICAgICB0aGlzLm1hcEhpbnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1YkRvY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlckh1YkRvY2soaHViLCBzbmFwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYXN0RG9ja0tleSA9ICcnO1xuICAgICAgdGhpcy5odWJEb2NrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tYXBIaW50LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmN1cnJlbnRNb2RhbCA9PT0gJ3ZhY2NpbmUnKSB7XG4gICAgICB0aGlzLnJlbmRlclZhY2NpbmVNb2RhbChzbmFwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1YkRvY2soaHViOiBIdWJTdGF0ZSwgc25hcDogU2ltdWxhdGlvblNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5kb2NrSHViTmFtZS50ZXh0Q29udGVudCA9IGh1Yi5uYW1lO1xuICAgIHRoaXMuZG9ja0h1YlJlZ2lvbi50ZXh0Q29udGVudCA9IGh1Yi5yZWdpb247XG5cbiAgICAvLyBTdGF0dXMgYmFkZ2VzXG4gICAgY29uc3QgYmFkZ2VzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGlmIChodWIuaGFzU2Vuc29yKSB7XG4gICAgICBpZiAoaHViLm91dGFnZURheXMgPiAwKSB7XG4gICAgICAgIGJhZGdlcy5wdXNoKFxuICAgICAgICAgIGA8c3BhbiBjbGFzcz1cImJhZGdlIGNyaW1zb25cIj4ke2h1Yi5yZXJvdXRpbmdQb3dlciA/ICdSRVJPVVRJTkcgUE9XRVInIDogYEdSSUQgT1VUQUdFICgke01hdGguY2VpbChodWIub3V0YWdlRGF5cyl9ZClgfTwvc3Bhbj5gXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBiYWRnZXMucHVzaCgnPHNwYW4gY2xhc3M9XCJiYWRnZSBjeWFuXCI+U0VOU09SIE9OTElORTwvc3Bhbj4nKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgYmFkZ2VzLnB1c2goJzxzcGFuIGNsYXNzPVwiYmFkZ2UgZGltXCI+Tk8gU0VOU09SPC9zcGFuPicpO1xuICAgIH1cblxuICAgIGlmIChodWIuaW5mZWN0ZWQgJiYgaHViLmRldGVjdGVkKSB7XG4gICAgICBjb25zdCB0YWcgPSBodWIuZGV0ZWN0ZWRFYXJseVxuICAgICAgICA/IGBEQVkgJHtNYXRoLm1heCgzLCBNYXRoLmZsb29yKGh1Yi5pbmZlY3Rpb25BZ2VEYXlzKSl9IEFMRVJUYFxuICAgICAgICA6ICdIT1NQSVRBTCBPVkVSRkxPVyc7XG4gICAgICBiYWRnZXMucHVzaChcbiAgICAgICAgYDxzcGFuIGNsYXNzPVwiYmFkZ2UgJHtodWIuZGV0ZWN0ZWRFYXJseSA/ICdhbWJlcicgOiAnY3JpbXNvbid9XCI+JHt0YWd9IFx1MDBCNyAke01hdGgucm91bmQoaHViLnNldmVyaXR5KX0lPC9zcGFuPmBcbiAgICAgICk7XG4gICAgfVxuXG4gICAgaWYgKGh1Yi5pbW11bml0eSA+IDApIHtcbiAgICAgIGJhZGdlcy5wdXNoKGA8c3BhbiBjbGFzcz1cImJhZGdlIGVtZXJhbGRcIj5JTU1VTklUWSAke01hdGgucm91bmQoaHViLmltbXVuaXR5KX0lPC9zcGFuPmApO1xuICAgIH1cblxuICAgIHRoaXMuZG9ja0JhZGdlcy5pbm5lckhUTUwgPSBiYWRnZXMuam9pbignJyk7XG5cbiAgICBjb25zdCBhbnlEaXNjb3ZlcmVkID0gc25hcC5zdHJhaW5zLnNvbWUoKHMpID0+IHMuZGlzY292ZXJlZCk7XG4gICAgY29uc3QgZG9ja0tleSA9IFtcbiAgICAgIGh1Yi5pZCxcbiAgICAgIGh1Yi5oYXNTZW5zb3IsXG4gICAgICBodWIub3V0YWdlRGF5cyA+IDAsXG4gICAgICBodWIucmVyb3V0aW5nUG93ZXIsXG4gICAgICBodWIuaW5mZWN0ZWQsXG4gICAgICBodWIuZGV0ZWN0ZWQsXG4gICAgICBodWIuZGlhZ25vc2VkLFxuICAgICAgaHViLnZhY2NpbmF0ZWQsXG4gICAgICBodWIuaW1tdW5pdHkgPCA5NSxcbiAgICAgIGh1Yi5pbW11bml0eSA8IDEwMCxcbiAgICAgIGFueURpc2NvdmVyZWQsXG4gICAgICBzbmFwLmJ1ZGdldCA+PSBHQU1FX0NPU1RTLnNlbnNvcixcbiAgICAgIHNuYXAuYnVkZ2V0ID49IEdBTUVfQ09TVFMuZGlhZ25vc3RpY3MsXG4gICAgICBzbmFwLmJ1ZGdldCA+PSBHQU1FX0NPU1RTLnZhY2NpbmUsXG4gICAgICBzbmFwLnJlc2VhcmNoUG9pbnRzID49IEdBTUVfQ09TVFMuaW1tdW5pdHlCb29zdFJQLFxuICAgIF0uam9pbignfCcpO1xuXG4gICAgaWYgKGRvY2tLZXkgPT09IHRoaXMubGFzdERvY2tLZXkpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5sYXN0RG9ja0tleSA9IGRvY2tLZXk7XG5cbiAgICAvLyBCdWlsZCBjb250ZXh0dWFsIGFjdGlvbnNcbiAgICB0aGlzLmRvY2tBY3Rpb25zLmlubmVySFRNTCA9ICcnO1xuXG4gICAgLy8gMS4gUmVyb3V0ZSBFbWVyZ2VuY3kgUG93ZXIgKGhpZ2hlc3QgdXJnZW5jeSB3aGVuIGdyaWQgZmFpbHVyZSBvY2N1cnMhKVxuICAgIGlmIChodWIuaGFzU2Vuc29yICYmIGh1Yi5vdXRhZ2VEYXlzID4gMCkge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5jcmVhdGVBY3Rpb25CdXR0b24oXG4gICAgICAgICdhc3NldHMvc3ByaXRlcy9nZW5lcmF0b3JfY29yZS5wbmcnLFxuICAgICAgICBodWIucmVyb3V0aW5nUG93ZXIgPyAnR2VuZXJhdG9ycyBBY3RpdmUnIDogJ1Jlcm91dGUgUG93ZXInLFxuICAgICAgICBodWIucmVyb3V0aW5nUG93ZXIgPyAnUmVzdG9yaW5nLi4uJyA6ICdGUkVFIFx1MDBCNyBGYXN0IFJlc3RvcmUnLFxuICAgICAgICAndXJnZW50JyxcbiAgICAgICAgaHViLnJlcm91dGluZ1Bvd2VyLFxuICAgICAgICAoKSA9PiB0aGlzLnNpbS5yZXJvdXRlUG93ZXIoaHViLmlkKVxuICAgICAgKTtcbiAgICAgIHRoaXMuZG9ja0FjdGlvbnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICAvLyAyLiBEZXBsb3kgV2FzdGV3YXRlciBTZW5zb3JcbiAgICBpZiAoIWh1Yi5oYXNTZW5zb3IpIHtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHNuYXAuYnVkZ2V0ID49IEdBTUVfQ09TVFMuc2Vuc29yO1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5jcmVhdGVBY3Rpb25CdXR0b24oXG4gICAgICAgICdhc3NldHMvc3ByaXRlcy9zZW5zb3Jfbm9kZS5wbmcnLFxuICAgICAgICAnRGVwbG95IFNlbnNvcicsXG4gICAgICAgIGAkJHtHQU1FX0NPU1RTLnNlbnNvcn0gXHUwMEI3IERheSAzIFJhZGFyYCxcbiAgICAgICAgJ3ByaW1hcnknLFxuICAgICAgICAhY2FuQWZmb3JkLFxuICAgICAgICAoKSA9PiB0aGlzLnNpbS5kZXBsb3lTZW5zb3IoaHViLmlkKVxuICAgICAgKTtcbiAgICAgIHRoaXMuZG9ja0FjdGlvbnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICAvLyAzLiBSdW4gUG9pbnQtb2YtQ2FyZSBEaWFnbm9zdGljc1xuICAgIGlmIChodWIuaW5mZWN0ZWQgJiYgaHViLmRldGVjdGVkICYmICFodWIuZGlhZ25vc2VkKSB7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBzbmFwLmJ1ZGdldCA+PSBHQU1FX0NPU1RTLmRpYWdub3N0aWNzO1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5jcmVhdGVBY3Rpb25CdXR0b24oXG4gICAgICAgICdhc3NldHMvc3ByaXRlcy9zZW5zb3Jfbm9kZS5wbmcnLFxuICAgICAgICAnUnVuIERpYWdub3N0aWNzJyxcbiAgICAgICAgYCQke0dBTUVfQ09TVFMuZGlhZ25vc3RpY3N9IFx1MDBCNyArMjUgUlBgLFxuICAgICAgICAncHJpbWFyeScsXG4gICAgICAgICFjYW5BZmZvcmQsXG4gICAgICAgICgpID0+IHRoaXMuc2ltLnJ1bkRpYWdub3N0aWNzKGh1Yi5pZClcbiAgICAgICk7XG4gICAgICB0aGlzLmRvY2tBY3Rpb25zLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgLy8gNC4gRGVwbG95IE1vZHVsYXIgUGxhdGZvcm0gVmFjY2luZVxuICAgIGNvbnN0IGNhblZhY2NpbmF0ZUhlcmUgPVxuICAgICAgKGh1Yi5pbmZlY3RlZCAmJiBodWIuZGlhZ25vc2VkKSB8fCAoIWh1Yi5pbmZlY3RlZCAmJiBhbnlEaXNjb3ZlcmVkICYmIGh1Yi5pbW11bml0eSA8IDk1KTtcbiAgICBpZiAoY2FuVmFjY2luYXRlSGVyZSkge1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gc25hcC5idWRnZXQgPj0gR0FNRV9DT1NUUy52YWNjaW5lO1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5jcmVhdGVBY3Rpb25CdXR0b24oXG4gICAgICAgICdhc3NldHMvc3ByaXRlcy92YWNjaW5lX3BvZC5wbmcnLFxuICAgICAgICBodWIudmFjY2luYXRlZCA/ICdSZS1EZXBsb3kgVmFjY2luZScgOiAnRGVwbG95IFZhY2NpbmUnLFxuICAgICAgICBgJCR7R0FNRV9DT1NUUy52YWNjaW5lfSBcdTAwQjcgQnVpbGQgSW1tdW5pdHlgLFxuICAgICAgICAndmFjY2luZScsXG4gICAgICAgICFjYW5BZmZvcmQsXG4gICAgICAgICgpID0+IHRoaXMuc2ltLmRlcGxveVZhY2NpbmUoaHViLmlkKVxuICAgICAgKTtcbiAgICAgIHRoaXMuZG9ja0FjdGlvbnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICAvLyA1LiBJbnN0YW50IFJlZ2lvbmFsIEltbXVuaXR5IFVwZ3JhZGUgKHNwZW5kIGJhbmtlZCBSUClcbiAgICBpZiAoaHViLnZhY2NpbmF0ZWQgfHwgaHViLmhhc1NlbnNvcikge1xuICAgICAgY29uc3QgY2FuQWZmb3JkUlAgPSBzbmFwLnJlc2VhcmNoUG9pbnRzID49IEdBTUVfQ09TVFMuaW1tdW5pdHlCb29zdFJQICYmIGh1Yi5pbW11bml0eSA8IDEwMDtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuY3JlYXRlQWN0aW9uQnV0dG9uKFxuICAgICAgICAnYXNzZXRzL3Nwcml0ZXMvdmFjY2luZV9wb2QucG5nJyxcbiAgICAgICAgJ0Jvb3N0IEltbXVuaXR5JyxcbiAgICAgICAgYCR7R0FNRV9DT1NUUy5pbW11bml0eUJvb3N0UlB9IFJQIFx1MDBCNyArNDUlIEluc3RhbnRgLFxuICAgICAgICAnJyxcbiAgICAgICAgIWNhbkFmZm9yZFJQLFxuICAgICAgICAoKSA9PiB0aGlzLnNpbS5ib29zdFJlZ2lvbmFsSW1tdW5pdHkoaHViLmlkKVxuICAgICAgKTtcbiAgICAgIHRoaXMuZG9ja0FjdGlvbnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUFjdGlvbkJ1dHRvbihcbiAgICBpY29uU3JjOiBzdHJpbmcsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICBzdWI6IHN0cmluZyxcbiAgICBleHRyYUNsYXNzOiBzdHJpbmcsXG4gICAgZGlzYWJsZWQ6IGJvb2xlYW4sXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBIVE1MQnV0dG9uRWxlbWVudCB7XG4gICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuLmNsYXNzTmFtZSA9IGBhY3Rpb24tYnRuICR7ZXh0cmFDbGFzc31gLnRyaW0oKTtcbiAgICBidG4uZGlzYWJsZWQgPSBkaXNhYmxlZDtcbiAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgPGltZyBjbGFzcz1cImFjdGlvbi1pY29uXCIgc3JjPVwiJHtpY29uU3JjfVwiIGFsdD1cIlwiIC8+XG4gICAgICA8c3BhbiBjbGFzcz1cImFjdGlvbi1tZXRhXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYWN0aW9uLXRpdGxlXCI+JHt0aXRsZX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYWN0aW9uLXN1YlwiPiR7c3VifTwvc3Bhbj5cbiAgICAgIDwvc3Bhbj5cbiAgICBgO1xuICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIG9uQ2xpY2spO1xuICAgIHJldHVybiBidG47XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclZhY2NpbmVNb2RhbChzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBzdHJhaW4gPSBzbmFwLnN0cmFpbnNbMF07XG4gICAgY29uc3QgbmVlZGVkTmFtZXMgPSBzdHJhaW4udHJhaXRzXG4gICAgICAubWFwKChpZCkgPT4gVFJBSVRTLmZpbmQoKHQpID0+IHQuaWQgPT09IGlkKT8ubmFtZSA/PyBpZClcbiAgICAgIC5qb2luKCcgKyAnKTtcbiAgICBjb25zdCBtYXRjaENvdW50ID0gc3RyYWluLnRyYWl0cy5maWx0ZXIoKHQpID0+IHNuYXAuYWN0aXZlRm9ybXVsYS5pbmNsdWRlcyh0KSkubGVuZ3RoO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoKG1hdGNoQ291bnQgLyBNYXRoLm1heCgxLCBzdHJhaW4udHJhaXRzLmxlbmd0aCkpICogMTAwKTtcblxuICAgIHRoaXMudmFjY2luZVN0cmFpbkluZm8uaW5uZXJIVE1MID0gYFxuICAgICAgQWN0aXZlIFN0cmFpbjogPHN0cm9uZz4ke3N0cmFpbi5uYW1lfTwvc3Ryb25nPjxici8+XG4gICAgICBSZXF1aXJlZCBUcmFpdHM6IDxzdHJvbmcgc3R5bGU9XCJjb2xvcjojZmZiODRkXCI+JHtuZWVkZWROYW1lc308L3N0cm9uZz4gXHUwMEI3IEN1cnJlbnQgRm9ybXVsYSBNYXRjaDpcbiAgICAgIDxzdHJvbmcgc3R5bGU9XCJjb2xvcjoke3BjdCA9PT0gMTAwID8gJyMzNGUwYTEnIDogJyNmZjRkNmQnfVwiPiR7cGN0fSU8L3N0cm9uZz5cbiAgICBgO1xuXG4gICAgdGhpcy52YWNjaW5lVHJhaXRHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdHJhaXQgb2YgVFJBSVRTKSB7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IHNuYXAuYWN0aXZlRm9ybXVsYS5pbmNsdWRlcyh0cmFpdC5pZCk7XG4gICAgICBjb25zdCBuZWVkZWQgPSBzdHJhaW4udHJhaXRzLmluY2x1ZGVzKHRyYWl0LmlkKTtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHRyYWl0LWNhcmQgJHtzZWxlY3RlZCA/ICdzZWxlY3RlZCcgOiAnJ30gJHtuZWVkZWQgJiYgIXNlbGVjdGVkID8gJ25lZWRlZCcgOiAnJ31gO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwidHJhaXQtbmFtZVwiPlxuICAgICAgICAgIDxzcGFuPiR7dHJhaXQubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4+JHtzZWxlY3RlZCA/ICdcdTI3MTMgQUNUSVZFJyA6IG5lZWRlZCA/ICdcdTI2MDUgTkVFREVEJyA6ICcrJ308L3NwYW4+XG4gICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cmFpdC1kZXNjXCI+JHt0cmFpdC5zaG9ydERlc2N9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltLnRvZ2dsZUZvcm11bGFUcmFpdCh0cmFpdC5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudmFjY2luZVRyYWl0R3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICBjb25zdCBoYXNWYWNjaW5hdGVkID0gc25hcC5odWJzLnNvbWUoKGgpID0+IGgudmFjY2luYXRlZCB8fCBoLmltbXVuaXR5ID4gMCk7XG4gICAgdGhpcy5idG5Cb29zdEdsb2JhbC5kaXNhYmxlZCA9XG4gICAgICBzbmFwLnJlc2VhcmNoUG9pbnRzIDwgR0FNRV9DT1NUUy5pbW11bml0eUJvb3N0UlAgfHwgIWhhc1ZhY2NpbmF0ZWQ7XG4gICAgdGhpcy5idG5Cb29zdEdsb2JhbC50ZXh0Q29udGVudCA9IGBCb29zdCBBbGwgSW1tdW5pdHkgKCR7R0FNRV9DT1NUUy5pbW11bml0eUJvb3N0UlB9IFJQKWA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVuZE1vZGFsKHNuYXA6IFNpbXVsYXRpb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmIChzbmFwLnZpY3RvcnkpIHtcbiAgICAgIHRoaXMuZW5kS2lja2VyLnRleHRDb250ZW50ID0gJzkwLURheSBCaW9zdXJ2ZWlsbGFuY2UgTWlzc2lvbiBDb21wbGV0ZSc7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ1BBTkRFTUlDIFBSRVZFTlRFRCc7XG4gICAgICB0aGlzLmVuZEJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICAnWW91ciBnbG9iYWwgZWFybHktd2FybmluZyB3YXN0ZXdhdGVyIG5ldHdvcmsgaW50ZXJjZXB0ZWQgbm92ZWwgc3BpbGxvdmVycyBhdCBEYXkgMyBhbmQgYWRhcHRlZCBtb2R1bGFyIHZhY2NpbmVzIGZhc3RlciB0aGFuIG11dGF0aW9ucyBjb3VsZCBzcHJlYWQhJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSAnR2xvYmFsIFNwcmVhZCBDcml0aWNhbCAoMTAwJSknO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdPVVRCUkVBSyBVTkNPTlRBSU5FRCc7XG4gICAgICB0aGlzLmVuZEJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICAnVW5tb25pdG9yZWQgb3V0YnJlYWtzIGFuZCBwb3dlciBvdXRhZ2VzIGxldCB0aGUgbm92ZWwgc3RyYWluIHNwcmVhZCBnbG9iYWxseS4gRXhwYW5kIHdhc3Rld2F0ZXIgc2Vuc29ycyBlYXJseSBhbmQga2VlcCBlbWVyZ2VuY3kgZ2VuZXJhdG9ycyByZWFkeSEnO1xuICAgIH1cblxuICAgIGNvbnN0IGdyYWRlID0gIXNuYXAudmljdG9yeVxuICAgICAgPyAnQydcbiAgICAgIDogc25hcC5wZWFrU3ByZWFkIDwgMjAgJiYgc25hcC5kYXkzSW50ZXJjZXB0cyA+PSAyXG4gICAgICAgID8gJ1MnXG4gICAgICAgIDogc25hcC5wZWFrU3ByZWFkIDwgNDVcbiAgICAgICAgICA/ICdBJ1xuICAgICAgICAgIDogJ0InO1xuXG4gICAgdGhpcy5lbmRTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ib3hcIj48ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPk1pc3Npb24gR3JhZGU8L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC12YWx1ZSBlbWVyYWxkXCI+JHtncmFkZX0gKCR7c25hcC5zY29yZX0gcHRzKTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktYm94XCI+PGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5EYXkgMyBJbnRlcmNlcHRzPC9kaXY+PGRpdiBjbGFzcz1cInN0YXQtdmFsdWUgY3lhblwiPiR7c25hcC5kYXkzSW50ZXJjZXB0c308L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWJveFwiPjxkaXYgY2xhc3M9XCJzdGF0LWxhYmVsXCI+UGVhayBHbG9iYWwgU3ByZWFkPC9kaXY+PGRpdiBjbGFzcz1cInN0YXQtdmFsdWUgYW1iZXJcIj4ke3NuYXAucGVha1NwcmVhZH0lPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ib3hcIj48ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiPk91dGFnZXMgUmVzb2x2ZWQ8L2Rpdj48ZGl2IGNsYXNzPVwic3RhdC12YWx1ZSBjeWFuXCI+JHtzbmFwLm91dGFnZXNSZXNvbHZlZH08L2Rpdj48L2Rpdj5cbiAgICBgO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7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QUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxZQUFNLE9BQU8sSUFBSSxZQUFZO0FBQzdCLFVBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsWUFBSSxFQUFFLFNBQVMsV0FBVyxFQUFFLFNBQVMsU0FBUztBQUM1QyxnQkFBTSxrQkFBa0I7QUFDeEIsY0FBSSxVQUFVO0FBQUEsUUFDaEI7QUFDQTtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEVBQUUsU0FBUyxVQUFVO0FBQ3ZCLFlBQUksV0FBVztBQUFBLE1BQ2pCLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDN0IsVUFBRSxlQUFlO0FBQ2pCLFlBQUksU0FBUyxLQUFLLFVBQVUsSUFBSSxJQUFJLENBQUM7QUFBQSxNQUN2QyxXQUFXLEVBQUUsUUFBUSxLQUFLO0FBQ3hCLFlBQUksU0FBUyxDQUFDO0FBQUEsTUFDaEIsV0FBVyxFQUFFLFFBQVEsS0FBSztBQUN4QixZQUFJLFNBQVMsQ0FBQztBQUFBLE1BQ2hCLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDekMsWUFBSSxpQkFBaUI7QUFBQSxNQUN2QixXQUFXLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ3pDLGNBQU0sV0FBVztBQUFBLE1BQ25CO0FBQUEsSUFDRixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLElBQUksWUFBWTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxHQUFHLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQUksS0FBSyxFQUFFO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLFNBQVMsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxTQUFTLENBQUM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sa0JBQWtCO0FBQ3hCLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxVQUFVLE9BQXNCO0FBQzlCLFlBQUksVUFBVSxLQUFLO0FBQUEsTUFDckI7QUFBQSxNQUNBLGVBQWU7QUFDYixZQUFJLFdBQVc7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
