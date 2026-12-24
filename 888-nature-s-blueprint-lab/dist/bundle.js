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

  // ../tmp/pf-build-phaser-shim-4OxRrY/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-4OxRrY/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/missions.ts
  var BIO_SPECIMENS = [
    {
      id: "kingfisher",
      name: "Kingfisher Beak",
      shortTrait: "Dives into water at high speed with almost zero splash.",
      spritePath: "assets/sprites/bio_kingfisher.png",
      textureKey: "bio_kingfisher"
    },
    {
      id: "shark",
      name: "Shark-Skin Riblets",
      shortTrait: "Tiny grooved scales channel water smoothly past the body.",
      spritePath: "assets/sprites/bio_shark.png",
      textureKey: "bio_shark"
    },
    {
      id: "termite",
      name: "Termite Mound",
      shortTrait: "Natural vents & chimneys keep the nest cool in desert heat.",
      spritePath: "assets/sprites/bio_termite_mound.png",
      textureKey: "bio_termite_mound"
    },
    {
      id: "lotus",
      name: "Lotus Leaf",
      shortTrait: "Microscopic waxy bumps make water bead up and roll dirt away.",
      spritePath: "assets/sprites/bio_lotus_leaf.png",
      textureKey: "bio_lotus_leaf"
    }
  ];
  var CONCEPTS = {
    biomimicry: {
      id: "biomimicry",
      eyebrow: "WELCOME TO THE LAB",
      title: "What is Biomimicry?",
      definition: "Biomimicry means borrowing clever designs from plants, animals, and ecosystems to solve human engineering challenges. Nature has been testing designs for 3.8 billion years!",
      realWorldExample: "Example: Velcro was invented after an engineer noticed how prickly burdock plant burrs stuck to his dog\u2019s fur on a hike."
    },
    sonic_boom: {
      id: "sonic_boom",
      eyebrow: "WIND TUNNEL PHYSICS",
      title: "Sonic Boom & Air Pressure Waves",
      definition: "When a blunt high-speed train rushes into a tight tunnel, it pushes a wall of squished air ahead of it. When that pressure wave bursts out the tunnel exit, it creates a loud thunderclap called a tunnel sonic boom!",
      realWorldExample: "A long, sleek kingfisher-shaped nose slices gently through air instead of pushing it\u2014making trains quieter and saving electricity."
    },
    drag: {
      id: "drag",
      eyebrow: "WATER TUNNEL PHYSICS",
      title: "Fluid Drag & Laminar Flow",
      definition: 'Drag is the invisible push-back that slows down ships and planes moving through water or air. Smooth, layered "laminar flow" glides fast, while swirling "turbulent eddies" waste fuel.',
      realWorldExample: "Shark skin isn\u2019t smooth\u2014it\u2019s covered in tiny microscopic grooves (riblets) that stop tiny whirlpools from forming along the hull!"
    },
    convection: {
      id: "convection",
      eyebrow: "THERMAL AIRFLOW LAB",
      title: "Convection & Passive Cooling",
      definition: "Warm air is lighter than cool air, so it naturally rises upward. Convection is this rising-warm, sinking-cool air loop. A tall chimney pulls hot air out the top while lower vents draw fresh cool air inside!",
      realWorldExample: "Termite mounds stay cool even in blazing sun\u2014inspiring real zero-AC office towers that use up to 90% less cooling energy."
    },
    hydrophobic: {
      id: "hydrophobic",
      eyebrow: "RAIN & DROPLET LAB",
      title: "Hydrophobic Nano-Surfaces",
      definition: '"Hydrophobic" means water-fearing! Tiny microscopic bumps hold water droplets up on their tips like a bed of nails, so raindrops stay round, roll fast, and pick up dust particles as they go.',
      realWorldExample: "Lotus leaves stay spotless in muddy ponds\u2014and lotus-inspired coatings help solar panels stay clean and generate more clean power."
    }
  };
  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }
  function closeness(val, ideal, span) {
    return clamp01(1 - Math.abs(val - ideal) / span);
  }
  var MISSIONS = [
    {
      index: 0,
      id: "train",
      title: "Silent Bullet Train",
      labName: "Virtual Wind Tunnel",
      bottleneckTitle: "Tunnel Sonic Boom & Air Drag",
      bottleneckDesc: "Our new high-speed bullet train pushes a giant wave of compressed air through narrow tunnels\u2014causing a loud thunderclap boom for nearby towns and wasting power!",
      bottleneckGoal: "Goal: Find a creature that moves smoothly from thin air into dense water without making a loud splash or shockwave.",
      correctBio: "kingfisher",
      wrongHints: {
        kingfisher: "",
        shark: "Sharks are great at reducing underwater skin friction, but here we need a streamlined nose shape that slices cleanly through sudden pressure changes!",
        termite: "Termite mounds are masters of moving warm air inside buildings, not slicing through high-speed tunnel air.",
        lotus: "Lotus leaves repel water and dirt\u2014super cool, but our bullet train needs an aerodynamic beak shape!"
      },
      matchSuccessMsg: "Spot on! The Kingfisher\u2019s long, wedge-shaped beak slices from air into water with almost zero splash. Launching the Virtual Wind Tunnel!",
      techSpritePath: "assets/sprites/tech_train.png",
      techTextureKey: "tech_train",
      badgeTitle: "Silent Transit Patent",
      badgeImgPath: "assets/sprites/badge_0.png",
      badgeSummary: "Your streamlined kingfisher nose eliminated tunnel pressure waves and slashed aerodynamic drag!",
      realWorldFact: "Real-World Impact: Engineer Eiji Nakatsu (an avid birdwatcher) modeled the 500-Series high-speed train nose after the kingfisher\u2019s beak\u2014making it 10% faster, 15% more energy-efficient, and whisper-quiet!",
      introConceptId: "biomimicry",
      tunnelConceptId: "sonic_boom",
      param1: {
        label: "Nose Cone Length",
        unit: "m",
        min: 2,
        max: 16,
        step: 0.5,
        initial: 3.5,
        targetMin: 11,
        targetMax: 15,
        ideal: 13.5
      },
      param2: {
        label: "Beak Taper Angle",
        unit: "\xB0",
        min: 10,
        max: 55,
        step: 1,
        initial: 46,
        targetMin: 14,
        targetMax: 24,
        ideal: 18
      },
      evaluate(lengthM, angleDeg) {
        const lenScore = closeness(lengthM, 13.5, 11.5);
        const angScore = closeness(angleDeg, 18, 36);
        const eff = clamp01(lenScore * 0.52 + angScore * 0.48);
        const noiseDb = Math.round((102 - eff * 44) * 10) / 10;
        const dragPct = Math.round(82 - eff * 62);
        const noiseOk = noiseDb <= 65;
        const dragOk = dragPct <= 28;
        const allInTarget = noiseOk && dragOk;
        let diagnosticTip = "Green zone reached! Click Run Patent Test!";
        if (!allInTarget) {
          if (lengthM < 11) {
            diagnosticTip = "Tip: Make the Nose Cone longer so air parts gradually.";
          } else if (angleDeg > 24) {
            diagnosticTip = "Tip: Lower the Beak Taper Angle for a sleeker point.";
          } else if (angleDeg < 14) {
            diagnosticTip = "Tip: Slightly widen the taper angle for balanced airflow.";
          } else {
            diagnosticTip = "Tip: Fine-tune length & angle to drop below 65 dB and 28% drag.";
          }
        }
        return {
          metric1: {
            label: "Tunnel Noise",
            unit: " dB",
            value: noiseDb,
            min: 55,
            max: 105,
            targetText: "Target: \u2264 65 dB",
            inTarget: noiseOk,
            quality: clamp01((102 - noiseDb) / 42)
          },
          metric2: {
            label: "Air Drag",
            unit: "%",
            value: dragPct,
            min: 15,
            max: 85,
            targetText: "Target: \u2264 28%",
            inTarget: dragOk,
            quality: clamp01((82 - dragPct) / 60)
          },
          allInTarget,
          efficiency: eff,
          diagnosticTip
        };
      }
    },
    {
      index: 1,
      id: "ship",
      title: "Fast Clean-Tech Ship Hull",
      labName: "Virtual Water Tunnel",
      bottleneckTitle: "Ship-Hull Water Drag",
      bottleneckDesc: "Tiny swirling whirlpools cling to smooth metal ship hulls, creating heavy water drag that slows clean-tech vessels and burns extra energy!",
      bottleneckGoal: "Goal: Match a fast ocean swimmer whose microscopic skin texture calms turbulent water.",
      correctBio: "shark",
      wrongHints: {
        kingfisher: "Kingfishers excel at diving into water, but we need a hull surface texture that glides smoothly underwater for thousands of miles.",
        shark: "",
        termite: "Termite mounds manage desert air temperature rather than underwater friction.",
        lotus: "Lotus leaves keep dirt off dry surfaces, while fast ships need microscopic grooves that channel ocean currents."
      },
      matchSuccessMsg: "Brilliant! Shark skin is covered in microscopic V-shaped riblets (dermal denticles) that guide water smoothly. Opening the Virtual Water Tunnel!",
      techSpritePath: "assets/sprites/tech_ship.png",
      techTextureKey: "tech_ship",
      badgeTitle: "Hydro-Glide Patent",
      badgeImgPath: "assets/sprites/badge_1.png",
      badgeSummary: "Your shark-skin riblet hull calmed turbulent eddies and boosted clean-tech fuel efficiency!",
      realWorldFact: "Real-World Impact: Shark-skin riblet films applied to real cargo ships and passenger airplanes cut drag by up to 8%, saving millions of liters of fuel and tons of CO\u2082 every year!",
      introConceptId: "drag",
      tunnelConceptId: "drag",
      param1: {
        label: "Riblet Spacing",
        unit: " \xB5m",
        min: 20,
        max: 180,
        step: 5,
        initial: 160,
        targetMin: 65,
        targetMax: 105,
        ideal: 85
      },
      param2: {
        label: "Groove Depth",
        unit: " \xB5m",
        min: 10,
        max: 100,
        step: 2,
        initial: 86,
        targetMin: 36,
        targetMax: 58,
        ideal: 46
      },
      evaluate(spacingUm, depthUm) {
        const spScore = closeness(spacingUm, 85, 90);
        const dpScore = closeness(depthUm, 46, 52);
        const eff = clamp01(spScore * 0.5 + dpScore * 0.5);
        const dragPct = Math.round(78 - eff * 58);
        const fuelPct = Math.round(52 + eff * 44);
        const dragOk = dragPct <= 26;
        const fuelOk = fuelPct >= 86;
        const allInTarget = dragOk && fuelOk;
        let diagnosticTip = "Laminar flow locked! Click Run Patent Test!";
        if (!allInTarget) {
          if (spacingUm > 105) {
            diagnosticTip = "Tip: Bring Riblet Spacing closer together to trap fewer eddies.";
          } else if (spacingUm < 65) {
            diagnosticTip = "Tip: Space the riblets slightly wider so water glides freely.";
          } else if (depthUm > 58) {
            diagnosticTip = "Tip: Reduce Groove Depth\u2014deep channels create extra friction.";
          } else {
            diagnosticTip = "Tip: Increase Groove Depth slightly to guide laminar streams.";
          }
        }
        return {
          metric1: {
            label: "Water Drag",
            unit: "%",
            value: dragPct,
            min: 15,
            max: 80,
            targetText: "Target: \u2264 26%",
            inTarget: dragOk,
            quality: clamp01((78 - dragPct) / 56)
          },
          metric2: {
            label: "Fuel Efficiency",
            unit: "%",
            value: fuelPct,
            min: 50,
            max: 100,
            targetText: "Target: \u2265 86%",
            inTarget: fuelOk,
            quality: clamp01((fuelPct - 52) / 44)
          },
          allInTarget,
          efficiency: eff,
          diagnosticTip
        };
      }
    },
    {
      index: 2,
      id: "tower",
      title: "Zero-AC Cooling Tower",
      labName: "Thermal Airflow Lab",
      bottleneckTitle: "Building Overheating Without AC",
      bottleneckDesc: "Glass city buildings trap summer heat and burn massive electricity running air conditioners. Can we design a tower that cools itself naturally?",
      bottleneckGoal: "Goal: Pick a natural structure that uses vents and chimneys to stay cool in scorching heat.",
      correctBio: "termite",
      wrongHints: {
        kingfisher: "Kingfishers have streamlined beaks for diving, not passive ventilation systems for hot buildings.",
        shark: "Shark skin reduces underwater drag\u2014here our building needs natural rising-air cooling!",
        termite: "",
        lotus: "Lotus leaves shed water and dust, while we need a blueprint for moving hot air out of a tall building."
      },
      matchSuccessMsg: "Awesome match! Termite mounds use cool lower vents and tall thermal chimneys to vent warm air 24/7. Opening the Thermal Airflow Lab!",
      techSpritePath: "assets/sprites/tech_tower.png",
      techTextureKey: "tech_tower",
      badgeTitle: "Passive Cool Patent",
      badgeImgPath: "assets/sprites/badge_2.png",
      badgeSummary: "Your passive convection chimney cooled the entire tower without turning on heavy air conditioning!",
      realWorldFact: "Real-World Impact: Architect Mick Pearce studied termite mounds to design the Eastgate Centre in Harare, Zimbabwe\u2014a huge mall and office building with NO conventional air conditioning that uses 90% less cooling energy!",
      introConceptId: "convection",
      tunnelConceptId: "convection",
      param1: {
        label: "Lower Vent Ratio",
        unit: "%",
        min: 10,
        max: 90,
        step: 2,
        initial: 18,
        targetMin: 52,
        targetMax: 74,
        ideal: 64
      },
      param2: {
        label: "Chimney Height",
        unit: " m",
        min: 4,
        max: 24,
        step: 1,
        initial: 6,
        targetMin: 16,
        targetMax: 22,
        ideal: 19
      },
      evaluate(ventPct, chimneyM) {
        const ventScore = closeness(ventPct, 64, 52);
        const chimScore = closeness(chimneyM, 19, 15);
        const eff = clamp01(ventScore * 0.48 + chimScore * 0.52);
        const tempC = Math.round((36.5 - eff * 15) * 10) / 10;
        const acUsePct = Math.round(92 - eff * 90);
        const tempOk = tempC <= 23.5;
        const acOk = acUsePct <= 14;
        const allInTarget = tempOk && acOk;
        let diagnosticTip = "Cool convection active! Click Run Patent Test!";
        if (!allInTarget) {
          if (chimneyM < 16) {
            diagnosticTip = "Tip: Raise the Chimney Height to strengthen upward warm-air pull.";
          } else if (ventPct < 52) {
            diagnosticTip = "Tip: Open the Lower Vents wider so cool fresh air can enter.";
          } else if (ventPct > 74) {
            diagnosticTip = "Tip: Narrow the Lower Vents slightly to keep airflow brisk.";
          } else {
            diagnosticTip = "Tip: Balance chimney height and vent ratio to drop below 23.5\xB0C.";
          }
        }
        return {
          metric1: {
            label: "Indoor Temp",
            unit: "\xB0C",
            value: tempC,
            min: 18,
            max: 38,
            targetText: "Target: \u2264 23.5\xB0C",
            inTarget: tempOk,
            quality: clamp01((36.5 - tempC) / 15)
          },
          metric2: {
            label: "AC Energy Need",
            unit: "%",
            value: acUsePct,
            min: 0,
            max: 100,
            targetText: "Target: \u2264 14%",
            inTarget: acOk,
            quality: clamp01((92 - acUsePct) / 88)
          },
          allInTarget,
          efficiency: eff,
          diagnosticTip
        };
      }
    },
    {
      index: 3,
      id: "solar",
      title: "Self-Cleaning Solar Panel",
      labName: "Rain & Droplet Lab",
      bottleneckTitle: "Dust & Water-Spot Buildup",
      bottleneckDesc: "Dust and muddy rain spots coat rooftop solar panels, blocking sunlight and cutting clean electricity output unless crews scrub them constantly!",
      bottleneckGoal: "Goal: Pick a plant surface that makes raindrops bead into spheres and wash dirt away automatically.",
      correctBio: "lotus",
      wrongHints: {
        kingfisher: "Kingfishers dive cleanly, but we need a microscopic surface coating that makes water roll dirt off glass.",
        shark: "Shark skin helps underwater swimming; here we want rainwater in air to bead up and sweep away dust!",
        termite: "Termite mounds regulate airflow and heat, not self-cleaning water droplets.",
        lotus: ""
      },
      matchSuccessMsg: "Nailed it! Lotus leaves use microscopic waxy bumps so raindrops stay round and sweep dust right off. Opening the Rain & Droplet Lab!",
      techSpritePath: "assets/sprites/tech_solar.png",
      techTextureKey: "tech_solar",
      badgeTitle: "Nano-Clean Patent",
      badgeImgPath: "assets/sprites/badge_3.png",
      badgeSummary: "Your hydrophobic lotus coating turned every rainstorm into an automatic solar panel wash!",
      realWorldFact: "Real-World Impact: Lotus-inspired hydrophobic nano-coatings are used on real solar farms, skyscraper glass, and eco-paints\u2014keeping panels gleaming clean without harsh soaps or wasted water!",
      introConceptId: "hydrophobic",
      tunnelConceptId: "hydrophobic",
      param1: {
        label: "Nano-Bump Spacing",
        unit: " nm",
        min: 50,
        max: 500,
        step: 10,
        initial: 430,
        targetMin: 140,
        targetMax: 240,
        ideal: 190
      },
      param2: {
        label: "Panel Tilt Angle",
        unit: "\xB0",
        min: 5,
        max: 60,
        step: 1,
        initial: 8,
        targetMin: 28,
        targetMax: 44,
        ideal: 35
      },
      evaluate(bumpNm, tiltDeg) {
        const bumpScore = closeness(bumpNm, 190, 260);
        const tiltScore = closeness(tiltDeg, 35, 30);
        const eff = clamp01(bumpScore * 0.55 + tiltScore * 0.45);
        const dustPct = Math.round(74 - eff * 68);
        const powerPct = Math.round(46 + eff * 52);
        const dustOk = dustPct <= 14;
        const powerOk = powerPct >= 90;
        const allInTarget = dustOk && powerOk;
        let diagnosticTip = "Self-cleaning active! Click Run Patent Test!";
        if (!allInTarget) {
          if (bumpNm > 240) {
            diagnosticTip = "Tip: Make Nano-Bump Spacing tighter so droplets stay round.";
          } else if (bumpNm < 140) {
            diagnosticTip = "Tip: Slightly widen Nano-Bump Spacing for peak lotus beading.";
          } else if (tiltDeg < 28) {
            diagnosticTip = "Tip: Tilt the panel steeper so water beads roll dirt right off.";
          } else {
            diagnosticTip = "Tip: Lower the tilt slightly so the panel still catches direct sun!";
          }
        }
        return {
          metric1: {
            label: "Surface Dust",
            unit: "%",
            value: dustPct,
            min: 0,
            max: 80,
            targetText: "Target: \u2264 14%",
            inTarget: dustOk,
            quality: clamp01((74 - dustPct) / 66)
          },
          metric2: {
            label: "Solar Power",
            unit: "%",
            value: powerPct,
            min: 40,
            max: 100,
            targetText: "Target: \u2265 90%",
            inTarget: powerOk,
            quality: clamp01((powerPct - 46) / 50)
          },
          allInTarget,
          efficiency: eff,
          diagnosticTip
        };
      }
    }
  ];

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
  function clamp012(v) {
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
    let bgmVolume = clamp012(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp012(options.sfxVolume ?? 0.8);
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
        const targetVol = clamp012(opts.volume ?? 1);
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
          gain.gain.value = clamp012(opts.volume ?? 1);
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
        bgmVolume = clamp012(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp012(volume);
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
    bgm: "assets/audio/lab_bgm.mp3",
    click: "assets/audio/sfx_click.wav",
    tick: "assets/audio/sfx_slider_tick.wav",
    popup: "assets/audio/sfx_popup.wav",
    matchOk: "assets/audio/sfx_match_ok.wav",
    matchErr: "assets/audio/sfx_match_err.wav",
    whoosh: "assets/audio/sfx_tunnel_whoosh.wav",
    fanfare: "assets/audio/sfx_badge_fanfare.wav"
  };
  var LabAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muted: initialMuted,
        muteStorageKey: "natures_blueprint_lab_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.65, jitter: 0.04 });
    }
    playTick() {
      this.mgr.playSfx("tick", { volume: 0.35, minGapMs: 55, jitter: 0.06 });
    }
    playPopup() {
      this.mgr.playSfx("popup", { volume: 0.65 });
    }
    playMatchOk() {
      this.mgr.playSfx("matchOk", { volume: 0.78 });
    }
    playMatchErr() {
      this.mgr.playSfx("matchErr", { volume: 0.7 });
    }
    playWhoosh() {
      this.mgr.playSfx("whoosh", { volume: 0.65, minGapMs: 250 });
    }
    playFanfare() {
      this.mgr.playSfx("fanfare", { volume: 0.85 });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    setMuted(muted) {
      this.mgr.setMuted(muted);
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/storage.ts
  var SAVE_KEY = "natures_blueprint_lab_v1";
  var VALID_MISSIONS = /* @__PURE__ */ new Set(["train", "ship", "tower", "solar"]);
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    earnedBadges: [],
    unlockedMissions: [0],
    seenConcepts: [],
    tutorialDone: false,
    muted: false
  };
  async function loadLabSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const earned = Array.isArray(raw.earnedBadges) ? raw.earnedBadges.filter((id) => VALID_MISSIONS.has(id)) : [];
    const unlockedRaw = Array.isArray(raw.unlockedMissions) ? raw.unlockedMissions.filter((n) => Number.isFinite(n) && n >= 0 && n <= 3) : [0];
    if (!unlockedRaw.includes(0)) unlockedRaw.unshift(0);
    return {
      schemaVersion: 1,
      earnedBadges: Array.from(new Set(earned)),
      unlockedMissions: Array.from(new Set(unlockedRaw)).sort((a, b) => a - b),
      seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((s) => typeof s === "string") : [],
      tutorialDone: Boolean(raw.tutorialDone),
      muted: Boolean(raw.muted)
    };
  }
  async function persistLabSave(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindLabAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
      intervalMs: 12e3
    });
  }

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LabScene = class extends import_phaser.default.Scene {
    bgImage;
    titleBioSprite;
    titleTechSprite;
    tunnelProtoSprite;
    tunnelBioRefSprite;
    fxGraphics;
    overlayGraphics;
    simTime = 0;
    viewState = {
      phase: "title",
      missionIndex: 0,
      missionId: "train",
      param1: MISSIONS[0].param1.initial,
      param2: MISSIONS[0].param2.initial,
      result: MISSIONS[0].evaluate(MISSIONS[0].param1.initial, MISSIONS[0].param2.initial)
    };
    flowParticles = [];
    dustSpecks = [];
    rainDrops = [];
    burstSparks = [];
    shockwavePhase = 0;
    stageRect = { x: 40, y: 120, w: 800, h: 360 };
    onReadyCb;
    resizeHandler;
    constructor() {
      super({ key: "LabScene" });
    }
    setOnReady(cb) {
      this.onReadyCb = cb;
    }
    preload() {
      this.load.image("studio_bg", "assets/backgrounds/studio_bg.png");
      this.load.image("bio_kingfisher", "assets/sprites/bio_kingfisher.png");
      this.load.image("bio_shark", "assets/sprites/bio_shark.png");
      this.load.image("bio_termite_mound", "assets/sprites/bio_termite_mound.png");
      this.load.image("bio_lotus_leaf", "assets/sprites/bio_lotus_leaf.png");
      this.load.image("tech_train", "assets/sprites/tech_train.png");
      this.load.image("tech_ship", "assets/sprites/tech_ship.png");
      this.load.image("tech_tower", "assets/sprites/tech_tower.png");
      this.load.image("tech_solar", "assets/sprites/tech_solar.png");
    }
    create() {
      this.simTime = 0;
      this.shockwavePhase = 0;
      this.burstSparks = [];
      this.bgImage = this.add.image(0, 0, "studio_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.fxGraphics = this.add.graphics().setDepth(5);
      this.titleBioSprite = this.add.image(0, 0, "bio_kingfisher").setOrigin(0.5, 0.5).setDepth(8);
      this.titleTechSprite = this.add.image(0, 0, "tech_train").setOrigin(0.5, 0.5).setDepth(8);
      this.tunnelBioRefSprite = this.add.image(0, 0, "bio_kingfisher").setOrigin(0.5, 0.5).setDepth(9).setVisible(false);
      this.tunnelProtoSprite = this.add.image(0, 0, "tech_train").setOrigin(0.5, 0.5).setDepth(10).setVisible(false);
      this.overlayGraphics = this.add.graphics().setDepth(15);
      this.initParticles();
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.syncSpritesToPhase();
      this.onReadyCb?.();
    }
    initParticles() {
      this.flowParticles = [];
      for (let i = 0; i < 64; i++) {
        const lane = i % 8 / 7;
        this.flowParticles.push({
          x: Math.random(),
          y: lane,
          vx: 0.25 + Math.random() * 0.25,
          vy: 0,
          phase: Math.random() * Math.PI * 2,
          size: 2.2 + i % 3 * 0.9,
          lane,
          heat: Math.random()
        });
      }
      this.dustSpecks = [];
      for (let i = 0; i < 28; i++) {
        this.dustSpecks.push({
          u: 0.08 + i / 28 * 0.84,
          v: (i % 3 - 1) * 4,
          active: true,
          swept: 0
        });
      }
      this.rainDrops = [];
      for (let i = 0; i < 22; i++) {
        this.rainDrops.push({
          x: 0.15 + Math.random() * 0.7,
          y: -Math.random(),
          vx: 0,
          vy: 0.55 + Math.random() * 0.35,
          onPanel: false,
          u: 0,
          radius: 4 + i % 3
        });
      }
    }
    setSimulationState(next) {
      const missionChanged = this.viewState.missionId !== next.missionId;
      this.viewState = next;
      if (missionChanged) {
        this.resetDust();
      }
      this.syncSpritesToPhase();
      this.layout(this.scale.width, this.scale.height);
    }
    resetDust() {
      for (const d of this.dustSpecks) {
        d.active = true;
        d.swept = 0;
      }
    }
    triggerCelebrationBurst() {
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.45;
      const palette = [3718648, 3462041, 16498468, 16777215, 6333946];
      for (let i = 0; i < 42; i++) {
        const ang = Math.PI * 2 * i / 42 + (Math.random() - 0.5) * 0.2;
        const spd = 120 + Math.random() * 240;
        this.burstSparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.6,
          color: palette[i % palette.length],
          size: 3.5 + Math.random() * 4
        });
      }
    }
    syncSpritesToPhase() {
      if (!this.titleBioSprite || !this.titleTechSprite || !this.tunnelProtoSprite || !this.tunnelBioRefSprite) {
        return;
      }
      const isTitle = this.viewState.phase === "title";
      const isTunnel = this.viewState.phase === "tunnel" || this.viewState.phase === "victory";
      this.titleBioSprite.setVisible(isTitle);
      this.titleTechSprite.setVisible(isTitle);
      this.tunnelProtoSprite.setVisible(isTunnel);
      this.tunnelBioRefSprite.setVisible(isTunnel);
      if (isTunnel) {
        const mission = MISSIONS[this.viewState.missionIndex];
        if (this.textures.exists(mission.techTextureKey)) {
          this.tunnelProtoSprite.setTexture(mission.techTextureKey);
        }
        const bioKey = mission.correctBio === "kingfisher" ? "bio_kingfisher" : mission.correctBio === "shark" ? "bio_shark" : mission.correctBio === "termite" ? "bio_termite_mound" : "bio_lotus_leaf";
        if (this.textures.exists(bioKey)) {
          this.tunnelBioRefSprite.setTexture(bioKey);
        }
      }
    }
    layout(w, h) {
      if (!this.bgImage) return;
      const safeW = Math.max(320, w);
      const safeH = Math.max(240, h);
      const bgScale = Math.max(safeW / 2048, safeH / 1024);
      this.bgImage.setPosition(safeW * 0.5, safeH * 0.5).setScale(bgScale);
      if (this.titleBioSprite && this.titleTechSprite) {
        const compact = safeW < 760;
        const bioScale = compact ? Math.min(safeW * 0.34 / 512, 0.42) : Math.min(safeW * 0.22 / 512, 0.56);
        const techScale = compact ? Math.min(safeW * 0.44 / 512, 0.46) : Math.min(safeW * 0.32 / 512, 0.72);
        this.titleBioSprite.setScale(bioScale).setPosition(compact ? safeW * 0.2 : safeW * 0.16, compact ? safeH * 0.16 : safeH * 0.52);
        this.titleTechSprite.setScale(techScale).setPosition(compact ? safeW * 0.78 : safeW * 0.83, compact ? safeH * 0.86 : safeH * 0.54);
      }
      const isPortrait = safeH > safeW * 1.05;
      const isShort = safeH < 460;
      let topReserve = isShort ? 128 : isPortrait ? 195 : 178;
      let bottomReserve = isShort ? 105 : isPortrait ? 215 : 124;
      const gaugesEl = document.getElementById("tunnel-top-gauges");
      const controlsEl = document.getElementById("tunnel-controls");
      if (gaugesEl && !gaugesEl.classList.contains("hidden")) {
        const r = gaugesEl.getBoundingClientRect();
        if (r.height > 0) {
          topReserve = Math.ceil(r.bottom + 10);
        }
      }
      if (controlsEl && !controlsEl.classList.contains("hidden")) {
        const r = controlsEl.getBoundingClientRect();
        if (r.height > 0) {
          bottomReserve = Math.ceil(safeH - r.top + 10);
        }
      }
      const sidePad = Math.max(16, Math.min(48, safeW * 0.04));
      const stageW = Math.max(240, safeW - sidePad * 2);
      const stageH = Math.max(130, safeH - topReserve - bottomReserve);
      this.stageRect = {
        x: (safeW - stageW) * 0.5,
        y: topReserve,
        w: stageW,
        h: stageH
      };
      this.layoutTunnelSprites();
    }
    layoutTunnelSprites() {
      if (!this.tunnelProtoSprite || !this.tunnelBioRefSprite) return;
      const { x, y, w, h } = this.stageRect;
      const cx = x + w * 0.5;
      const cy = y + h * 0.52;
      const id = this.viewState.missionId;
      const refMax = Math.min(w * 0.14, h * 0.28, 92);
      const refTexW = this.tunnelBioRefSprite.width || 256;
      const refTexH = this.tunnelBioRefSprite.height || 256;
      const refScale = Math.min(refMax / refTexW, refMax / refTexH);
      this.tunnelBioRefSprite.setScale(refScale).setPosition(x + refMax * 0.65 + 10, y + refMax * 0.55 + 10).setAlpha(0.92);
      this.tunnelProtoSprite.setRotation(0);
      if (id === "train") {
        const targetW = Math.min(w * 0.52, h * 1.9);
        const sc = targetW / 512;
        this.tunnelProtoSprite.setScale(sc).setPosition(cx - w * 0.06, cy + h * 0.08);
      } else if (id === "ship") {
        const targetW = Math.min(w * 0.56, h * 1.5);
        const sc = targetW / 512;
        this.tunnelProtoSprite.setScale(sc).setPosition(cx - w * 0.04, cy + h * 0.02);
      } else if (id === "tower") {
        const targetH = Math.min(h * 0.72, w * 0.42);
        const sc = targetH / 512;
        this.tunnelProtoSprite.setScale(sc).setPosition(cx, y + h - targetH * 0.48 - 10);
      } else if (id === "solar") {
        const targetW = Math.min(w * 0.44, h * 1.15);
        const sc = targetW / 512;
        const tiltRad = import_phaser.default.Math.DegToRad(this.viewState.param2 - 22);
        this.tunnelProtoSprite.setScale(sc).setPosition(cx - w * 0.04, cy + h * 0.04).setRotation(tiltRad);
      }
    }
    stepSimulation(dtSeconds) {
      const dt = Math.min(0.05, Math.max(0, dtSeconds));
      this.simTime += dt;
      this.shockwavePhase += dt * (2.4 + (1 - this.viewState.result.efficiency) * 3);
      if (this.viewState.phase === "title" && this.titleBioSprite && this.titleTechSprite) {
        this.titleBioSprite.y += Math.sin(this.simTime * 2.1) * 0.18;
        this.titleTechSprite.y += Math.cos(this.simTime * 1.7) * 0.14;
      }
      for (let i = this.burstSparks.length - 1; i >= 0; i--) {
        const s = this.burstSparks[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 260 * dt;
        if (s.life >= s.maxLife) {
          this.burstSparks.splice(i, 1);
        }
      }
      if (this.viewState.phase === "tunnel" || this.viewState.phase === "victory") {
        this.updateTunnelParticles(dt);
      }
      this.renderFrame();
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    updateTunnelParticles(dt) {
      const eff = this.viewState.result.efficiency;
      const id = this.viewState.missionId;
      if (id === "train" || id === "ship") {
        const speedMult = id === "train" ? 0.65 + eff * 0.55 : 0.35 + eff * 0.45;
        for (const p of this.flowParticles) {
          p.x -= p.vx * speedMult * dt;
          if (p.x < 0) {
            p.x += 1;
            p.phase = Math.random() * Math.PI * 2;
          }
        }
      } else if (id === "tower") {
        const riseSpeed = 0.16 + eff * 0.55;
        for (const p of this.flowParticles) {
          p.y -= riseSpeed * (0.7 + p.vx) * dt;
          if (p.y < 0) {
            p.y += 1;
            p.x = 0.32 + Math.random() * 0.36;
          }
        }
      } else if (id === "solar") {
        const tiltNorm = (this.viewState.param2 - 5) / 55;
        for (const drop of this.rainDrops) {
          if (!drop.onPanel) {
            drop.y += drop.vy * dt * 1.25;
            if (drop.y >= 0.42) {
              drop.onPanel = true;
              drop.u = Math.max(0.05, Math.min(0.85, (drop.x - 0.25) / 0.5));
            }
          } else {
            const rollSpeed = (0.12 + eff * 0.85) * (0.35 + tiltNorm * 1.2);
            drop.u += rollSpeed * dt;
            if (eff > 0.55) {
              for (const d of this.dustSpecks) {
                if (d.active && Math.abs(d.u - drop.u) < 0.06) {
                  d.active = false;
                }
              }
            }
            if (drop.u > 1.08) {
              drop.onPanel = false;
              drop.y = -0.1 - Math.random() * 0.4;
              drop.x = 0.26 + Math.random() * 0.44;
            }
          }
        }
        const targetCleanRatio = eff;
        const activeCount = this.dustSpecks.filter((d) => d.active).length;
        const desiredActive = Math.round((1 - targetCleanRatio) * this.dustSpecks.length);
        if (activeCount < desiredActive && Math.random() < dt * 4) {
          const inactive = this.dustSpecks.find((d) => !d.active);
          if (inactive) inactive.active = true;
        } else if (activeCount > desiredActive && Math.random() < dt * 6) {
          const active = this.dustSpecks.find((d) => d.active);
          if (active) active.active = false;
        }
      }
    }
    renderFrame() {
      const fx = this.fxGraphics;
      const ov = this.overlayGraphics;
      if (!fx || !ov) return;
      fx.clear();
      ov.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.viewState.phase === "title" || this.viewState.phase === "match") {
        fx.lineStyle(2, 3718648, 0.24);
        for (let i = 0; i < 6; i++) {
          const baseY = h * (0.16 + i * 0.14);
          fx.beginPath();
          for (let sx = 0; sx <= w; sx += 36) {
            const wave = Math.sin(sx * 8e-3 - this.simTime * 1.8 + i * 1.1) * 14;
            if (sx === 0) fx.moveTo(sx, baseY + wave);
            else fx.lineTo(sx, baseY + wave);
          }
          fx.strokePath();
        }
      } else if (this.viewState.phase === "tunnel" || this.viewState.phase === "victory") {
        this.renderTunnelChamber(fx, ov);
      }
      for (const s of this.burstSparks) {
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ov.fillStyle(s.color, alpha);
        ov.fillCircle(s.x, s.y, s.size * alpha + 1);
      }
    }
    renderTunnelChamber(fx, ov) {
      const { x, y, w, h } = this.stageRect;
      const eff = this.viewState.result.efficiency;
      const inTarget = this.viewState.result.allInTarget;
      const id = this.viewState.missionId;
      const bgHex = id === "ship" ? 536393 : id === "tower" ? 993602 : id === "solar" ? 798024 : 730183;
      fx.fillStyle(bgHex, 0.86);
      fx.fillRoundedRect(x, y, w, h, 16);
      fx.lineStyle(1, 3718648, 0.13);
      const step = 32;
      for (let gx = x + step; gx < x + w; gx += step) {
        fx.lineBetween(gx, y + 6, gx, y + h - 6);
      }
      for (let gy = y + step; gy < y + h; gy += step) {
        fx.lineBetween(x + 6, gy, x + w - 6, gy);
      }
      ov.lineStyle(3, inTarget ? 3462041 : 3718648, 0.92);
      ov.strokeRoundedRect(x, y, w, h, 16);
      const refBox = Math.min(w * 0.14, h * 0.28, 92) + 14;
      fx.fillStyle(1393530, 0.85);
      fx.fillRoundedRect(x + 8, y + 8, refBox, refBox, 10);
      ov.lineStyle(1.5, 3718648, 0.7);
      ov.strokeRoundedRect(x + 8, y + 8, refBox, refBox, 10);
      if (id === "train") {
        this.renderWindTunnel(fx, ov, eff);
      } else if (id === "ship") {
        this.renderWaterTunnel(fx, ov, eff);
      } else if (id === "tower") {
        this.renderThermalLab(fx, ov, eff);
      } else if (id === "solar") {
        this.renderRainLab(fx, ov, eff);
      }
    }
    renderWindTunnel(fx, ov, eff) {
      const { x, y, w, h } = this.stageRect;
      const proto = this.tunnelProtoSprite;
      if (!proto) return;
      const railY = proto.y + proto.displayHeight * 0.47;
      fx.lineStyle(4, 6583435, 0.9);
      fx.lineBetween(x + 14, railY, x + w - 14, railY);
      fx.lineStyle(2, 3718648, 0.55);
      fx.lineBetween(x + 14, railY + 5, x + w - 14, railY + 5);
      const noseBaseX = proto.x + proto.displayWidth * 0.34;
      const noseTopY = proto.y - proto.displayHeight * 0.34;
      const noseBotY = proto.y + proto.displayHeight * 0.38;
      const lenNorm = (this.viewState.param1 - 2) / 14;
      const angNorm = (this.viewState.param2 - 10) / 45;
      const coneLenPx = 24 + lenNorm * Math.min(130, w * 0.22);
      const tipX = Math.min(x + w - 24, noseBaseX + coneLenPx);
      const tipY = noseBotY - (noseBotY - noseTopY) * (0.18 + angNorm * 0.35);
      ov.fillStyle(eff > 0.72 ? 3462041 : 3718648, 0.26);
      ov.lineStyle(2.5, eff > 0.72 ? 3462041 : 8246268, 0.95);
      ov.beginPath();
      ov.moveTo(noseBaseX, noseTopY);
      ov.lineTo(tipX, tipY);
      ov.lineTo(noseBaseX, noseBotY);
      ov.closePath();
      ov.fillPath();
      ov.strokePath();
      const shockIntensity = Math.max(0, 1 - eff * 1.15);
      if (shockIntensity > 0.06) {
        for (let r = 0; r < 3; r++) {
          const pulse = (this.shockwavePhase + r * 0.9) % 2.7;
          const rad = 14 + pulse * (42 + shockIntensity * 44);
          const alpha = Math.max(0, (1 - pulse / 2.7) * shockIntensity * 0.9);
          ov.lineStyle(3.5, shockIntensity > 0.45 ? 15680580 : 16096779, alpha);
          ov.beginPath();
          ov.arc(tipX + 6, tipY, rad, -Math.PI * 0.42, Math.PI * 0.42, false);
          ov.strokePath();
        }
      }
      const streamColor = eff > 0.74 ? 3462041 : eff > 0.48 ? 3718648 : 16498468;
      for (const p of this.flowParticles) {
        const px = x + 12 + p.x * (w - 24);
        let py = y + 18 + p.lane * (h - 36);
        const dx = px - tipX;
        const dy = py - proto.y;
        if (dx < 50 && dx > -proto.displayWidth * 0.75 && Math.abs(dy) < proto.displayHeight * 0.85) {
          const push = (1 - Math.abs(dy) / (proto.displayHeight * 0.85)) * (proto.displayHeight * 0.55);
          py += dy < 0 ? -push : push * 0.45;
        }
        const turb = (1 - eff) * 14 * Math.sin(this.simTime * 10 + p.phase + px * 0.05);
        const lineLen = 22 + eff * 38;
        ov.lineStyle(p.size * 0.85, streamColor, 0.65);
        ov.lineBetween(px, py + turb, px + lineLen, py + turb * 0.6);
      }
    }
    renderWaterTunnel(fx, ov, eff) {
      const { x, y, w, h } = this.stageRect;
      const proto = this.tunnelProtoSprite;
      if (!proto) return;
      const waterY = proto.y + proto.displayHeight * 0.12;
      fx.fillStyle(165063, 0.24);
      fx.fillRect(x + 4, waterY, w - 8, y + h - waterY - 4);
      ov.lineStyle(2, 3718648, 0.65);
      ov.lineBetween(x + 10, waterY, x + w - 10, waterY);
      const flowCol = eff > 0.74 ? 3462041 : eff > 0.48 ? 3718648 : 16347926;
      for (const p of this.flowParticles) {
        const px = x + 12 + p.x * (w - 24);
        const py = waterY + 10 + p.lane * Math.max(24, y + h - waterY - 22);
        const swirlAmp = (1 - eff) * 18;
        const dy = Math.sin(this.simTime * 8 + p.phase + px * 0.04) * swirlAmp;
        const segLen = 20 + eff * 36;
        ov.lineStyle(2.2, flowCol, 0.72);
        ov.lineBetween(px, py + dy, px + segLen, py - dy * 0.4);
        if (eff < 0.62 && p.lane > 0.25 && p.lane < 0.75 && p.size > 3) {
          ov.lineStyle(1.6, 16347926, (0.65 - eff) * 0.9);
          ov.strokeCircle(px, py + dy, 6 + (1 - eff) * 7);
        }
      }
      const insetR = Math.min(46, h * 0.22);
      const ix = x + w - insetR - 16;
      const iy = y + insetR + 14;
      ov.fillStyle(536393, 0.92);
      ov.fillCircle(ix, iy, insetR);
      ov.lineStyle(2.5, eff > 0.72 ? 3462041 : 3718648, 0.95);
      ov.strokeCircle(ix, iy, insetR);
      const spNorm = (this.viewState.param1 - 20) / 160;
      const dpNorm = (this.viewState.param2 - 10) / 90;
      const toothW = 8 + spNorm * 16;
      const toothH = 6 + dpNorm * 20;
      const baseY = iy + insetR * 0.32;
      ov.lineStyle(2.2, eff > 0.72 ? 3462041 : 8246268, 0.95);
      ov.beginPath();
      let started = false;
      for (let tx = ix - insetR * 0.72; tx <= ix + insetR * 0.72; tx += toothW) {
        if (!started) {
          ov.moveTo(tx, baseY);
          started = true;
        } else {
          ov.lineTo(tx, baseY);
        }
        ov.lineTo(tx + toothW * 0.5, baseY - toothH);
        ov.lineTo(tx + toothW, baseY);
      }
      ov.strokePath();
    }
    renderThermalLab(fx, ov, eff) {
      const { x, y, w, h } = this.stageRect;
      const proto = this.tunnelProtoSprite;
      if (!proto) return;
      const groundY = y + h - 10;
      fx.lineStyle(3, 6583435, 0.9);
      fx.lineBetween(x + 12, groundY, x + w - 12, groundY);
      const chimNorm = (this.viewState.param2 - 4) / 20;
      const chimH = 12 + chimNorm * Math.min(62, h * 0.24);
      const chimW = Math.max(24, proto.displayWidth * 0.34);
      const roofY = proto.y - proto.displayHeight * 0.25;
      ov.fillStyle(1981023, 0.9);
      ov.lineStyle(2.5, eff > 0.7 ? 3462041 : 3718648, 0.95);
      ov.fillRect(proto.x - chimW * 0.5, roofY - chimH, chimW, chimH + 6);
      ov.strokeRect(proto.x - chimW * 0.5, roofY - chimH, chimW, chimH + 6);
      const ventNorm = (this.viewState.param1 - 10) / 80;
      const ventH = 10 + ventNorm * 28;
      const ventY = groundY - ventH - 6;
      const leftVentX = proto.x - proto.displayWidth * 0.54;
      const rightVentX = proto.x + proto.displayWidth * 0.54;
      ov.fillStyle(3718648, 0.45 + ventNorm * 0.4);
      ov.fillRoundedRect(leftVentX - 10, ventY, 18, ventH, 4);
      ov.fillRoundedRect(rightVentX - 8, ventY, 18, ventH, 4);
      for (const p of this.flowParticles) {
        const progress = 1 - p.y;
        const px = proto.x + (p.x - 0.5) * proto.displayWidth * (1.2 - progress * 0.75);
        const py = groundY - progress * (proto.displayHeight + chimH + 18);
        if (py < y + 8) continue;
        const isCoolIntake = progress < 0.28;
        const col = isCoolIntake ? 3718648 : eff > 0.7 ? 3462041 : eff > 0.45 ? 16498468 : 15680580;
        const sway = Math.sin(this.simTime * 4 + p.phase + progress * 6) * 8;
        ov.lineStyle(2.4, col, 0.75);
        ov.lineBetween(px + sway, py + 12, px + sway * 0.5, py - 6);
        ov.fillStyle(col, 0.85);
        ov.fillCircle(px + sway * 0.5, py - 6, 2.4);
      }
    }
    renderRainLab(fx, ov, eff) {
      const { x, y, w, h } = this.stageRect;
      const proto = this.tunnelProtoSprite;
      if (!proto) return;
      const tiltRad = import_phaser.default.Math.DegToRad(this.viewState.param2 - 22);
      proto.setRotation(tiltRad);
      const sunAlpha = 0.08 + eff * 0.24;
      fx.fillStyle(16498468, sunAlpha);
      fx.fillTriangle(x + w - 18, y + 10, proto.x - proto.displayWidth * 0.35, proto.y, proto.x + proto.displayWidth * 0.4, proto.y);
      const halfSpan = proto.displayWidth * 0.38;
      const cos = Math.cos(tiltRad);
      const sin = Math.sin(tiltRad);
      const surfOffY = -proto.displayHeight * 0.24;
      const pStartX = proto.x - halfSpan * cos - surfOffY * sin;
      const pStartY = proto.y - halfSpan * sin + surfOffY * cos;
      const pEndX = proto.x + halfSpan * cos - surfOffY * sin;
      const pEndY = proto.y + halfSpan * sin + surfOffY * cos;
      for (const d of this.dustSpecks) {
        if (!d.active) continue;
        const dx = import_phaser.default.Math.Linear(pStartX, pEndX, d.u);
        const dy = import_phaser.default.Math.Linear(pStartY, pEndY, d.u) + d.v;
        ov.fillStyle(14251782, 0.88);
        ov.fillCircle(dx, dy, 3.2);
      }
      for (const drop of this.rainDrops) {
        if (!drop.onPanel) {
          const rx = x + drop.x * w;
          const ry = y + drop.y * h;
          if (ry > y + 8 && ry < y + h - 8) {
            ov.lineStyle(2, 8246268, 0.78);
            ov.lineBetween(rx, ry - 9, rx + 2, ry + 3);
          }
        } else {
          const bx = import_phaser.default.Math.Linear(pStartX, pEndX, drop.u);
          const by = import_phaser.default.Math.Linear(pStartY, pEndY, drop.u) - 5;
          if (eff > 0.55) {
            ov.fillStyle(3718648, 0.92);
            ov.fillCircle(bx, by, drop.radius + 1.5);
            ov.fillStyle(16777215, 0.85);
            ov.fillCircle(bx - 1.5, by - 1.5, 1.8);
          } else {
            ov.fillStyle(959977, 0.55);
            ov.fillEllipse(bx, by + 2, drop.radius * 3.4, drop.radius * 1.1);
          }
        }
      }
      const insetR = Math.min(46, h * 0.22);
      const ix = x + w - insetR - 16;
      const iy = y + insetR + 14;
      ov.fillStyle(798024, 0.92);
      ov.fillCircle(ix, iy, insetR);
      ov.lineStyle(2.5, eff > 0.72 ? 3462041 : 3718648, 0.95);
      ov.strokeCircle(ix, iy, insetR);
      const bumpNorm = (this.viewState.param1 - 50) / 450;
      const stepPx = 7 + bumpNorm * 14;
      const floorY = iy + insetR * 0.36;
      ov.fillStyle(1096065, 0.9);
      for (let bx = ix - insetR * 0.68; bx <= ix + insetR * 0.68; bx += stepPx) {
        ov.fillCircle(bx, floorY, 3.2);
      }
      const dropRx = 18 - eff * 6;
      const dropRy = 8 + eff * 6;
      ov.fillStyle(3718648, 0.85);
      ov.fillEllipse(ix, floorY - dropRy * 0.85, dropRx * 2, dropRy * 2);
    }
  };

  // src/ui/LabUI.ts
  var LabUI = class {
    cb;
    activeConceptId = null;
    // Cached DOM references
    titleScreen = document.getElementById("title-screen");
    startBtn = document.getElementById("start-btn");
    hudTop = document.getElementById("hud-top");
    hudMissionTag = document.getElementById("hud-mission-tag");
    hudMissionName = document.getElementById("hud-mission-name");
    hudPatentsCount = document.getElementById("hud-patents-count");
    muteIcon = document.getElementById("mute-icon");
    tutorialBar = document.getElementById("tutorial-bar");
    tutStepPill = document.getElementById("tut-step-pill");
    tutStepText = document.getElementById("tut-step-text");
    matchPanel = document.getElementById("match-panel");
    bioCardsContainer = document.getElementById("bio-cards-container");
    matchBottleneckTitle = document.getElementById("match-bottleneck-title");
    matchTechImg = document.getElementById("match-tech-img");
    matchBottleneckDesc = document.getElementById("match-bottleneck-desc");
    matchBottleneckGoal = document.getElementById("match-bottleneck-goal");
    matchFeedback = document.getElementById("match-feedback");
    tunnelGauges = document.getElementById("tunnel-top-gauges");
    gauge1Card = document.getElementById("gauge-1-card");
    gauge1Label = document.getElementById("gauge-1-label");
    gauge1Val = document.getElementById("gauge-1-val");
    gauge1Fill = document.getElementById("gauge-1-fill");
    gauge1Target = document.getElementById("gauge-1-target");
    gauge2Card = document.getElementById("gauge-2-card");
    gauge2Label = document.getElementById("gauge-2-label");
    gauge2Val = document.getElementById("gauge-2-val");
    gauge2Fill = document.getElementById("gauge-2-fill");
    gauge2Target = document.getElementById("gauge-2-target");
    tunnelControls = document.getElementById("tunnel-controls");
    slider1Label = document.getElementById("slider-1-label");
    slider1Val = document.getElementById("slider-1-val");
    slider1 = document.getElementById("slider-1");
    slider2Label = document.getElementById("slider-2-label");
    slider2Val = document.getElementById("slider-2-val");
    slider2 = document.getElementById("slider-2");
    btnPatentTest = document.getElementById("btn-patent-test");
    tunnelTip = document.getElementById("tunnel-tip");
    conceptModal = document.getElementById("concept-modal");
    conceptEyebrow = document.getElementById("concept-eyebrow");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptExample = document.getElementById("concept-example");
    patentModal = document.getElementById("patent-modal");
    patentModalImg = document.getElementById("patent-modal-img");
    patentModalTitle = document.getElementById("patent-modal-title");
    patentModalSummary = document.getElementById("patent-modal-summary");
    patentModalFact = document.getElementById("patent-modal-fact");
    btnPatentNext = document.getElementById("btn-patent-next");
    cabinetModal = document.getElementById("cabinet-modal");
    cabinetGrid = document.getElementById("cabinet-grid");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    currentMission = MISSIONS[0];
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindEvents();
    }
    setModalOpen(open) {
      document.getElementById("ui-root")?.classList.toggle("modal-open", open);
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => this.cb.onEnterLab());
      document.getElementById("btn-mute")?.addEventListener("click", () => {
        this.cb.onToggleMute();
      });
      document.getElementById("btn-patents")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.cabinetModal.classList.remove("hidden");
        this.setModalOpen(true);
      });
      document.getElementById("btn-cabinet-close")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.cabinetModal.classList.add("hidden");
        this.setModalOpen(false);
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.glossaryModal.classList.remove("hidden");
        this.setModalOpen(true);
      });
      document.getElementById("btn-glossary-close")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.glossaryModal.classList.add("hidden");
        this.setModalOpen(false);
      });
      document.getElementById("btn-concept-ok")?.addEventListener("click", () => {
        const id = this.activeConceptId;
        this.activeConceptId = null;
        this.conceptModal.classList.add("hidden");
        this.setModalOpen(false);
        if (id) this.cb.onDismissConcept(id);
      });
      this.slider1.addEventListener("input", () => {
        this.cb.onParamsChange(parseFloat(this.slider1.value), parseFloat(this.slider2.value));
      });
      this.slider2.addEventListener("input", () => {
        this.cb.onParamsChange(parseFloat(this.slider1.value), parseFloat(this.slider2.value));
      });
      this.btnPatentTest.addEventListener("click", () => {
        this.cb.onRunPatentTest();
      });
      document.getElementById("btn-patent-replay")?.addEventListener("click", () => {
        this.cb.onUiClick();
        this.patentModal.classList.add("hidden");
        this.setModalOpen(false);
      });
      this.btnPatentNext.addEventListener("click", () => {
        this.patentModal.classList.add("hidden");
        this.setModalOpen(false);
        this.cb.onNextMission();
      });
    }
    setReady(ready) {
      this.startBtn.disabled = !ready;
    }
    updateMuteIcon(muted) {
      this.muteIcon.innerHTML = muted ? "&#x1F507;" : "&#x1F50A;";
    }
    setPhase(phase, mission, save) {
      this.currentMission = mission;
      const isTitle = phase === "title";
      const isMatch = phase === "match";
      const isTunnel = phase === "tunnel" || phase === "victory";
      this.titleScreen.classList.toggle("hidden", !isTitle);
      this.hudTop.classList.toggle("hidden", isTitle);
      this.matchPanel.classList.toggle("hidden", !isMatch);
      this.tunnelGauges.classList.toggle("hidden", !isTunnel);
      this.tunnelControls.classList.toggle("hidden", !isTunnel);
      document.getElementById("stage-spacer")?.classList.toggle("hidden", !isTunnel);
      this.hudMissionTag.textContent = `M${mission.index + 1}/4`;
      this.hudMissionName.textContent = mission.title;
      this.hudPatentsCount.textContent = `${save.earnedBadges.length}/4`;
      const showTutorial = !isTitle && !save.tutorialDone && mission.index === 0;
      this.tutorialBar.classList.toggle("hidden", !showTutorial);
      if (showTutorial) {
        if (isMatch) {
          this.tutStepPill.textContent = "STEP 1/3";
          this.tutStepText.textContent = "Read the engineering bottleneck, then tap the matching nature blueprint!";
        } else {
          this.tutStepPill.textContent = "STEP 2/3";
          this.tutStepText.textContent = "Slide the controls until both gauges turn green, then click Run Patent Test!";
        }
      }
      if (isMatch) {
        this.renderMatchPanel(mission);
      } else if (isTunnel) {
        this.configureSliders(mission);
      }
      this.renderPatentCabinet(save);
      this.renderGlossary(save);
    }
    renderMatchPanel(mission) {
      this.matchBottleneckTitle.textContent = mission.bottleneckTitle;
      this.matchTechImg.src = mission.techSpritePath;
      this.matchBottleneckDesc.textContent = mission.bottleneckDesc;
      this.matchBottleneckGoal.textContent = mission.bottleneckGoal;
      this.matchFeedback.className = "match-feedback";
      this.matchFeedback.textContent = "Tap a nature blueprint on the left to match this clean-tech challenge!";
      this.bioCardsContainer.innerHTML = "";
      for (const bio of BIO_SPECIMENS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bio-card";
        btn.dataset.bioId = bio.id;
        btn.innerHTML = `
        <img src="${bio.spritePath}" alt="${bio.name}" />
        <span class="bio-card-name">${bio.name}</span>
        <span class="bio-card-trait">${bio.shortTrait}</span>
      `;
        btn.addEventListener("click", () => this.cb.onSelectBio(bio.id));
        this.bioCardsContainer.appendChild(btn);
      }
    }
    showMatchResult(bioId, correct, message) {
      const cards = this.bioCardsContainer.querySelectorAll(".bio-card");
      cards.forEach((c) => {
        c.classList.remove("wrong", "correct");
        if (c.dataset.bioId === bioId) {
          c.classList.add(correct ? "correct" : "wrong");
        }
      });
      this.matchFeedback.className = `match-feedback ${correct ? "success" : "hint"}`;
      this.matchFeedback.textContent = message;
    }
    configureSliders(mission) {
      const p1 = mission.param1;
      const p2 = mission.param2;
      this.slider1Label.textContent = p1.label;
      this.slider1.min = String(p1.min);
      this.slider1.max = String(p1.max);
      this.slider1.step = String(p1.step);
      this.slider1.value = String(p1.initial);
      this.slider2Label.textContent = p2.label;
      this.slider2.min = String(p2.min);
      this.slider2.max = String(p2.max);
      this.slider2.step = String(p2.step);
      this.slider2.value = String(p2.initial);
    }
    syncTunnelTelemetry(p1, p2, res, save) {
      const m = this.currentMission;
      this.slider1.value = String(p1);
      this.slider2.value = String(p2);
      this.slider1Val.textContent = `${p1}${m.param1.unit}`;
      this.slider2Val.textContent = `${p2}${m.param2.unit}`;
      this.updateGauge(
        this.gauge1Card,
        this.gauge1Label,
        this.gauge1Val,
        this.gauge1Fill,
        this.gauge1Target,
        res.metric1
      );
      this.updateGauge(
        this.gauge2Card,
        this.gauge2Label,
        this.gauge2Val,
        this.gauge2Fill,
        this.gauge2Target,
        res.metric2
      );
      this.btnPatentTest.classList.toggle("ready-pulse", res.allInTarget);
      this.tunnelTip.textContent = res.diagnosticTip;
      if (!save.tutorialDone && m.index === 0) {
        if (res.allInTarget) {
          this.tutStepPill.textContent = "STEP 3/3";
          this.tutStepText.textContent = "Both gauges are in the green target zone! Click Run Patent Test to claim your Patent Badge!";
        } else {
          this.tutStepPill.textContent = "STEP 2/3";
          this.tutStepText.textContent = "Adjust the sliders below and watch the live wind streamlines & gauges turn green!";
        }
      }
    }
    updateGauge(card, labelEl, valEl, fillEl, targetEl, metric) {
      labelEl.textContent = metric.label;
      valEl.textContent = `${metric.value}${metric.unit}`;
      targetEl.textContent = metric.targetText;
      card.classList.toggle("in-target", metric.inTarget);
      const pct = Math.max(6, Math.min(100, Math.round(metric.quality * 100)));
      fillEl.style.width = `${pct}%`;
      fillEl.className = "gauge-fill";
      if (!metric.inTarget) {
        fillEl.classList.add(metric.quality < 0.45 ? "bad" : "warn");
      }
    }
    showConceptCard(conceptId) {
      const entry = CONCEPTS[conceptId];
      if (!entry) return;
      this.activeConceptId = conceptId;
      this.conceptEyebrow.textContent = entry.eyebrow;
      this.conceptTitle.textContent = entry.title;
      this.conceptBody.textContent = entry.definition;
      this.conceptExample.textContent = entry.realWorldExample;
      this.conceptModal.classList.remove("hidden");
      this.setModalOpen(true);
    }
    showPatentAwarded(mission, allComplete) {
      this.patentModalImg.src = mission.badgeImgPath;
      this.patentModalTitle.textContent = mission.badgeTitle;
      this.patentModalSummary.textContent = mission.badgeSummary;
      this.patentModalFact.textContent = mission.realWorldFact;
      this.btnPatentNext.textContent = allComplete ? "View All 4 Patents" : `Mission ${mission.index + 2} \u2192`;
      this.patentModal.classList.remove("hidden");
      this.setModalOpen(true);
    }
    openPatentCabinet() {
      this.cabinetModal.classList.remove("hidden");
      this.setModalOpen(true);
    }
    closeModals() {
      this.conceptModal.classList.add("hidden");
      this.cabinetModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.patentModal.classList.add("hidden");
      this.activeConceptId = null;
      this.setModalOpen(false);
    }
    renderPatentCabinet(save) {
      this.cabinetGrid.innerHTML = "";
      for (const m of MISSIONS) {
        const earned = save.earnedBadges.includes(m.id);
        const unlocked = save.unlockedMissions.includes(m.index) || earned;
        const item = document.createElement("div");
        item.className = `cabinet-item ${earned ? "earned" : unlocked ? "" : "locked"}`;
        item.innerHTML = `
        <img src="${m.badgeImgPath}" alt="${m.badgeTitle}" />
        <div class="cabinet-name">${m.badgeTitle}</div>
        <div class="cabinet-sub">${earned ? "Patent Earned \u2713" : unlocked ? m.title : "Locked"}</div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cabinet-play-btn";
        btn.disabled = !unlocked;
        btn.textContent = earned ? "Replay Lab" : unlocked ? "Play Mission" : "Locked";
        btn.addEventListener("click", () => {
          this.cabinetModal.classList.add("hidden");
          this.setModalOpen(false);
          this.cb.onReplayMission(m.index);
        });
        item.appendChild(btn);
        this.cabinetGrid.appendChild(item);
      }
    }
    renderGlossary(save) {
      this.glossaryList.innerHTML = "";
      const allIds = Object.keys(CONCEPTS);
      for (const id of allIds) {
        const entry = CONCEPTS[id];
        const unlocked = save.seenConcepts.includes(id) || id === "biomimicry";
        const el = document.createElement("div");
        el.className = "glossary-item";
        el.innerHTML = `
        <div class="glossary-term">${entry.title}${unlocked ? "" : " (Upcoming)"}</div>
        <div class="glossary-def">${entry.definition}</div>
      `;
        this.glossaryList.appendChild(el);
      }
    }
  };

  // src/main.ts
  var BiomimicryLabApp = class {
    save = structuredClone(DEFAULT_SAVE);
    audio = new LabAudio(false);
    scene = new LabScene();
    ui;
    game;
    screen = "title";
    phase = "title";
    missionIndex = 0;
    param1 = MISSIONS[0].param1.initial;
    param2 = MISSIONS[0].param2.initial;
    paused = false;
    matchTransitionTimer = null;
    unsubAutoSave;
    constructor() {
      this.ui = new LabUI({
        onEnterLab: () => this.enterLab(),
        onSelectBio: (bioId) => this.handleBioSelection(bioId),
        onParamsChange: (p1, p2) => this.handleParamsChange(p1, p2),
        onRunPatentTest: () => this.runPatentTest(),
        onNextMission: () => this.goToNextMission(),
        onReplayMission: (idx) => this.startMission(idx),
        onToggleMute: () => this.toggleMute(),
        onDismissConcept: (id) => this.markConceptSeen(id),
        onUiClick: () => this.audio.playClick()
      });
      this.ui.setReady(false);
    }
    async boot() {
      try {
        await document.fonts.ready;
      } catch {
      }
      this.save = await loadLabSave();
      this.audio.setMuted(this.save.muted);
      this.ui.updateMuteIcon(this.save.muted);
      this.unsubAutoSave = bindLabAutoSave(() => this.save);
      const container = document.getElementById("game-container");
      this.scene.setOnReady(() => {
        this.ui.setReady(true);
        this.syncAll();
      });
      this.game = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: container,
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720,
        backgroundColor: "#0b2447",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      });
      const canvas = this.game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
      this.bindKeyboard();
      this.exposeWindowHandle();
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.ui.closeModals();
          return;
        }
        if ((e.key === "Enter" || e.key === " ") && this.phase === "title") {
          e.preventDefault();
          this.enterLab();
          return;
        }
        if (e.key.toLowerCase() === "m") {
          this.toggleMute();
          return;
        }
        if (this.phase === "match") {
          const order = ["kingfisher", "shark", "termite", "lotus"];
          if (e.key === "1") this.handleBioSelection(order[0]);
          else if (e.key === "2") this.handleBioSelection(order[1]);
          else if (e.key === "3") this.handleBioSelection(order[2]);
          else if (e.key === "4") this.handleBioSelection(order[3]);
          else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
            this.handleBioSelection(MISSIONS[this.missionIndex].correctBio);
          }
        } else if (this.phase === "tunnel" || this.phase === "victory") {
          const m = MISSIONS[this.missionIndex];
          if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
            this.handleParamsChange(this.param1 + m.param1.step, this.param2);
          } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
            this.handleParamsChange(this.param1 - m.param1.step, this.param2);
          } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
            this.handleParamsChange(this.param1, this.param2 + m.param2.step);
          } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
            this.handleParamsChange(this.param1, this.param2 - m.param2.step);
          } else if (e.key === "Enter" || e.key === " ") {
            this.runPatentTest();
          }
        }
      });
    }
    enterLab() {
      void this.audio.unlockAndStart();
      this.audio.playClick();
      const nextIdx = MISSIONS.findIndex((m) => !this.save.earnedBadges.includes(m.id));
      this.startMission(nextIdx >= 0 ? nextIdx : 0);
    }
    startMission(index) {
      if (this.matchTransitionTimer !== null) {
        window.clearTimeout(this.matchTransitionTimer);
        this.matchTransitionTimer = null;
      }
      const clamped = Math.max(0, Math.min(MISSIONS.length - 1, index));
      this.missionIndex = clamped;
      const mission = MISSIONS[clamped];
      if (!this.save.unlockedMissions.includes(clamped)) {
        this.save.unlockedMissions.push(clamped);
        this.save.unlockedMissions.sort((a, b) => a - b);
      }
      this.screen = "playing";
      this.phase = "match";
      this.param1 = mission.param1.initial;
      this.param2 = mission.param2.initial;
      this.ui.closeModals();
      this.syncAll();
    }
    handleBioSelection(bioId) {
      if (this.phase !== "match") return;
      void this.audio.unlockAndStart();
      const mission = MISSIONS[this.missionIndex];
      if (bioId === mission.correctBio) {
        this.audio.playMatchOk();
        this.ui.showMatchResult(bioId, true, mission.matchSuccessMsg);
        if (this.matchTransitionTimer !== null) {
          window.clearTimeout(this.matchTransitionTimer);
        }
        this.matchTransitionTimer = window.setTimeout(() => {
          this.matchTransitionTimer = null;
          this.enterTunnelPhase();
        }, 950);
      } else {
        this.audio.playMatchErr();
        const hint = mission.wrongHints[bioId] || "Try another biological inspiration!";
        this.ui.showMatchResult(bioId, false, hint);
      }
    }
    enterTunnelPhase() {
      const mission = MISSIONS[this.missionIndex];
      this.phase = "tunnel";
      this.param1 = mission.param1.initial;
      this.param2 = mission.param2.initial;
      this.audio.playWhoosh();
      this.syncAll();
      if (!this.save.seenConcepts.includes(mission.tunnelConceptId)) {
        this.audio.playPopup();
        this.ui.showConceptCard(mission.tunnelConceptId);
      }
    }
    handleParamsChange(p1, p2) {
      if (this.phase !== "tunnel" && this.phase !== "victory") return;
      const mission = MISSIONS[this.missionIndex];
      this.param1 = Math.max(mission.param1.min, Math.min(mission.param1.max, p1));
      this.param2 = Math.max(mission.param2.min, Math.min(mission.param2.max, p2));
      this.audio.playTick();
      this.syncTunnelOnly();
    }
    runPatentTest() {
      if (this.phase !== "tunnel" && this.phase !== "victory") return false;
      void this.audio.unlockAndStart();
      const mission = MISSIONS[this.missionIndex];
      const res = mission.evaluate(this.param1, this.param2);
      if (!res.allInTarget) {
        this.audio.playMatchErr();
        this.syncTunnelOnly();
        return false;
      }
      this.phase = "victory";
      if (!this.save.earnedBadges.includes(mission.id)) {
        this.save.earnedBadges.push(mission.id);
      }
      if (mission.index + 1 < MISSIONS.length && !this.save.unlockedMissions.includes(mission.index + 1)) {
        this.save.unlockedMissions.push(mission.index + 1);
      }
      if (mission.index === 0) {
        this.save.tutorialDone = true;
      }
      void persistLabSave(this.save);
      this.audio.playFanfare();
      this.scene.triggerCelebrationBurst();
      this.syncAll();
      const allComplete = this.save.earnedBadges.length >= MISSIONS.length;
      this.ui.showPatentAwarded(mission, allComplete);
      return true;
    }
    goToNextMission() {
      this.audio.playClick();
      if (this.missionIndex + 1 < MISSIONS.length) {
        this.startMission(this.missionIndex + 1);
      } else {
        this.ui.openPatentCabinet();
      }
    }
    markConceptSeen(conceptId) {
      this.audio.playClick();
      if (!this.save.seenConcepts.includes(conceptId)) {
        this.save.seenConcepts.push(conceptId);
        void persistLabSave(this.save);
        this.ui.renderGlossary(this.save);
      }
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.save.muted = muted;
      this.ui.updateMuteIcon(muted);
      void persistLabSave(this.save);
    }
    syncAll() {
      const mission = MISSIONS[this.missionIndex];
      const res = mission.evaluate(this.param1, this.param2);
      this.ui.setPhase(this.phase, mission, this.save);
      if (this.phase === "tunnel" || this.phase === "victory") {
        this.ui.syncTunnelTelemetry(this.param1, this.param2, res, this.save);
      }
      this.scene.setSimulationState({
        phase: this.phase,
        missionIndex: this.missionIndex,
        missionId: mission.id,
        param1: this.param1,
        param2: this.param2,
        result: res
      });
      this.updateWindowState(res.allInTarget);
    }
    syncTunnelOnly() {
      const mission = MISSIONS[this.missionIndex];
      const res = mission.evaluate(this.param1, this.param2);
      this.ui.syncTunnelTelemetry(this.param1, this.param2, res, this.save);
      this.scene.setSimulationState({
        phase: this.phase,
        missionIndex: this.missionIndex,
        missionId: mission.id,
        param1: this.param1,
        param2: this.param2,
        result: res
      });
      this.updateWindowState(res.allInTarget);
    }
    updateWindowState(inTargetZone) {
      if (!window.game) return;
      const mission = MISSIONS[this.missionIndex];
      window.game.state = {
        screen: this.screen,
        phase: this.phase,
        missionIndex: this.missionIndex,
        missionId: mission.id,
        score: this.save.earnedBadges.length * 250,
        lives: 3,
        earnedBadges: [...this.save.earnedBadges],
        inTargetZone,
        param1: this.param1,
        param2: this.param2,
        player: { x: Math.round(this.param1 * 10), y: Math.round(this.param2 * 10) }
      };
    }
    exposeWindowHandle() {
      const mission = MISSIONS[this.missionIndex];
      window.game = {
        state: {
          screen: this.screen,
          phase: this.phase,
          missionIndex: this.missionIndex,
          missionId: mission.id,
          score: this.save.earnedBadges.length * 250,
          lives: 3,
          earnedBadges: [...this.save.earnedBadges],
          inTargetZone: false,
          param1: this.param1,
          param2: this.param2,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene.stepSimulation(dt);
          }
        },
        pause: () => {
          this.paused = true;
          this.game?.scene.pause("LabScene");
        },
        resume: () => {
          this.paused = false;
          this.game?.scene.resume("LabScene");
        },
        startMission: (index) => this.startMission(index),
        selectBio: (bioId) => this.handleBioSelection(bioId),
        setParams: (p1, p2) => this.handleParamsChange(p1, p2),
        runPatentTest: () => this.runPatentTest()
      };
    }
  };
  var app = new BiomimicryLabApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTRPeFJyWS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9kYXRhL21pc3Npb25zLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3NjZW5lcy9MYWJTY2VuZS50cyIsICIuLi9zcmMvdWkvTGFiVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTUlTU0lPTlMgfSBmcm9tICcuL2RhdGEvbWlzc2lvbnMnO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGJpbmRMYWJBdXRvU2F2ZSwgREVGQVVMVF9TQVZFLCBsb2FkTGFiU2F2ZSwgcGVyc2lzdExhYlNhdmUgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5pbXBvcnQgeyBMYWJVSSB9IGZyb20gJy4vdWkvTGFiVUknO1xuaW1wb3J0IHR5cGUgeyBCaW9JZCwgR2FtZVNjcmVlbiwgTGFiUGhhc2UsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNsYXNzIEJpb21pbWljcnlMYWJBcHAge1xuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgTGFiQXVkaW8oZmFsc2UpO1xuICBwcml2YXRlIHNjZW5lID0gbmV3IExhYlNjZW5lKCk7XG4gIHByaXZhdGUgdWk6IExhYlVJO1xuICBwcml2YXRlIGdhbWU/OiBQaGFzZXIuR2FtZTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGhhc2U6IExhYlBoYXNlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBtaXNzaW9uSW5kZXggPSAwO1xuICBwcml2YXRlIHBhcmFtMSA9IE1JU1NJT05TWzBdLnBhcmFtMS5pbml0aWFsO1xuICBwcml2YXRlIHBhcmFtMiA9IE1JU1NJT05TWzBdLnBhcmFtMi5pbml0aWFsO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIG1hdGNoVHJhbnNpdGlvblRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bnN1YkF1dG9TYXZlPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnVpID0gbmV3IExhYlVJKHtcbiAgICAgIG9uRW50ZXJMYWI6ICgpID0+IHRoaXMuZW50ZXJMYWIoKSxcbiAgICAgIG9uU2VsZWN0QmlvOiAoYmlvSWQpID0+IHRoaXMuaGFuZGxlQmlvU2VsZWN0aW9uKGJpb0lkKSxcbiAgICAgIG9uUGFyYW1zQ2hhbmdlOiAocDEsIHAyKSA9PiB0aGlzLmhhbmRsZVBhcmFtc0NoYW5nZShwMSwgcDIpLFxuICAgICAgb25SdW5QYXRlbnRUZXN0OiAoKSA9PiB0aGlzLnJ1blBhdGVudFRlc3QoKSxcbiAgICAgIG9uTmV4dE1pc3Npb246ICgpID0+IHRoaXMuZ29Ub05leHRNaXNzaW9uKCksXG4gICAgICBvblJlcGxheU1pc3Npb246IChpZHgpID0+IHRoaXMuc3RhcnRNaXNzaW9uKGlkeCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25EaXNtaXNzQ29uY2VwdDogKGlkKSA9PiB0aGlzLm1hcmtDb25jZXB0U2VlbihpZCksXG4gICAgICBvblVpQ2xpY2s6ICgpID0+IHRoaXMuYXVkaW8ucGxheUNsaWNrKCksXG4gICAgfSk7XG4gICAgdGhpcy51aS5zZXRSZWFkeShmYWxzZSk7XG4gIH1cblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgaWYgZm9udHMgQVBJIGlzIHVuYXZhaWxhYmxlXG4gICAgfVxuXG4gICAgdGhpcy5zYXZlID0gYXdhaXQgbG9hZExhYlNhdmUoKTtcbiAgICB0aGlzLmF1ZGlvLnNldE11dGVkKHRoaXMuc2F2ZS5tdXRlZCk7XG4gICAgdGhpcy51aS51cGRhdGVNdXRlSWNvbih0aGlzLnNhdmUubXV0ZWQpO1xuICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IGJpbmRMYWJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmUpO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5zY2VuZS5zZXRPblJlYWR5KCgpID0+IHtcbiAgICAgIHRoaXMudWkuc2V0UmVhZHkodHJ1ZSk7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIyNDQ3JyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB9LFxuICAgICAgcmVuZGVyOiB7XG4gICAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgfSxcbiAgICAgIHNjZW5lOiBbdGhpcy5zY2VuZV0sXG4gICAgfSk7XG5cbiAgICAvLyBHdWFyZCBhZ2FpbnN0IFdlYkdMIGNvbnRleHQgbG9zc1xuICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMuZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuICAgIHRoaXMuZXhwb3NlV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHRoaXMudWkuY2xvc2VNb2RhbHMoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSAmJiB0aGlzLnBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5lbnRlckxhYigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ20nKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEtleWJvYXJkIGFjY2Vzc2liaWxpdHkgZm9yIE1hdGNoIFN0dWRpbyAoMS00IG9yIEFycm93IGtleXMgLyBTcGFjZSlcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnbWF0Y2gnKSB7XG4gICAgICAgIGNvbnN0IG9yZGVyOiBCaW9JZFtdID0gWydraW5nZmlzaGVyJywgJ3NoYXJrJywgJ3Rlcm1pdGUnLCAnbG90dXMnXTtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuaGFuZGxlQmlvU2VsZWN0aW9uKG9yZGVyWzBdKTtcbiAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5oYW5kbGVCaW9TZWxlY3Rpb24ob3JkZXJbMV0pO1xuICAgICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB0aGlzLmhhbmRsZUJpb1NlbGVjdGlvbihvcmRlclsyXSk7XG4gICAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnNCcpIHRoaXMuaGFuZGxlQmlvU2VsZWN0aW9uKG9yZGVyWzNdKTtcbiAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZUJpb1NlbGVjdGlvbihNSVNTSU9OU1t0aGlzLm1pc3Npb25JbmRleF0uY29ycmVjdEJpbyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3R1bm5lbCcgfHwgdGhpcy5waGFzZSA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIGNvbnN0IG0gPSBNSVNTSU9OU1t0aGlzLm1pc3Npb25JbmRleF07XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnZCcgfHwgZS5rZXkgPT09ICdEJykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlUGFyYW1zQ2hhbmdlKHRoaXMucGFyYW0xICsgbS5wYXJhbTEuc3RlcCwgdGhpcy5wYXJhbTIpO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZVBhcmFtc0NoYW5nZSh0aGlzLnBhcmFtMSAtIG0ucGFyYW0xLnN0ZXAsIHRoaXMucGFyYW0yKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlUGFyYW1zQ2hhbmdlKHRoaXMucGFyYW0xLCB0aGlzLnBhcmFtMiArIG0ucGFyYW0yLnN0ZXApO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dEb3duJyB8fCBlLmtleSA9PT0gJ3MnIHx8IGUua2V5ID09PSAnUycpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZVBhcmFtc0NoYW5nZSh0aGlzLnBhcmFtMSwgdGhpcy5wYXJhbTIgLSBtLnBhcmFtMi5zdGVwKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgdGhpcy5ydW5QYXRlbnRUZXN0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJMYWIoKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcblxuICAgIC8vIFN0YXJ0IGF0IHRoZSBmaXJzdCB1bi1lYXJuZWQgbWlzc2lvbiwgb3IgbWlzc2lvbiAwIGlmIGFsbCBjb21wbGV0ZVxuICAgIGNvbnN0IG5leHRJZHggPSBNSVNTSU9OUy5maW5kSW5kZXgoKG0pID0+ICF0aGlzLnNhdmUuZWFybmVkQmFkZ2VzLmluY2x1ZGVzKG0uaWQpKTtcbiAgICB0aGlzLnN0YXJ0TWlzc2lvbihuZXh0SWR4ID49IDAgPyBuZXh0SWR4IDogMCk7XG4gIH1cblxuICBzdGFydE1pc3Npb24oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm1hdGNoVHJhbnNpdGlvblRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMubWF0Y2hUcmFuc2l0aW9uVGltZXIpO1xuICAgICAgdGhpcy5tYXRjaFRyYW5zaXRpb25UaW1lciA9IG51bGw7XG4gICAgfVxuXG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSBjbGFtcGVkO1xuICAgIGNvbnN0IG1pc3Npb24gPSBNSVNTSU9OU1tjbGFtcGVkXTtcblxuICAgIGlmICghdGhpcy5zYXZlLnVubG9ja2VkTWlzc2lvbnMuaW5jbHVkZXMoY2xhbXBlZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZE1pc3Npb25zLnB1c2goY2xhbXBlZCk7XG4gICAgICB0aGlzLnNhdmUudW5sb2NrZWRNaXNzaW9ucy5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gICAgfVxuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5waGFzZSA9ICdtYXRjaCc7XG4gICAgdGhpcy5wYXJhbTEgPSBtaXNzaW9uLnBhcmFtMS5pbml0aWFsO1xuICAgIHRoaXMucGFyYW0yID0gbWlzc2lvbi5wYXJhbTIuaW5pdGlhbDtcbiAgICB0aGlzLnVpLmNsb3NlTW9kYWxzKCk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBoYW5kbGVCaW9TZWxlY3Rpb24oYmlvSWQ6IEJpb0lkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdtYXRjaCcpIHJldHVybjtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdO1xuXG4gICAgaWYgKGJpb0lkID09PSBtaXNzaW9uLmNvcnJlY3RCaW8pIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheU1hdGNoT2soKTtcbiAgICAgIHRoaXMudWkuc2hvd01hdGNoUmVzdWx0KGJpb0lkLCB0cnVlLCBtaXNzaW9uLm1hdGNoU3VjY2Vzc01zZyk7XG4gICAgICBpZiAodGhpcy5tYXRjaFRyYW5zaXRpb25UaW1lciAhPT0gbnVsbCkge1xuICAgICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMubWF0Y2hUcmFuc2l0aW9uVGltZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5tYXRjaFRyYW5zaXRpb25UaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdGhpcy5tYXRjaFRyYW5zaXRpb25UaW1lciA9IG51bGw7XG4gICAgICAgIHRoaXMuZW50ZXJUdW5uZWxQaGFzZSgpO1xuICAgICAgfSwgOTUwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5TWF0Y2hFcnIoKTtcbiAgICAgIGNvbnN0IGhpbnQgPSBtaXNzaW9uLndyb25nSGludHNbYmlvSWRdIHx8ICdUcnkgYW5vdGhlciBiaW9sb2dpY2FsIGluc3BpcmF0aW9uISc7XG4gICAgICB0aGlzLnVpLnNob3dNYXRjaFJlc3VsdChiaW9JZCwgZmFsc2UsIGhpbnQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJUdW5uZWxQaGFzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdO1xuICAgIHRoaXMucGhhc2UgPSAndHVubmVsJztcbiAgICB0aGlzLnBhcmFtMSA9IG1pc3Npb24ucGFyYW0xLmluaXRpYWw7XG4gICAgdGhpcy5wYXJhbTIgPSBtaXNzaW9uLnBhcmFtMi5pbml0aWFsO1xuICAgIHRoaXMuYXVkaW8ucGxheVdob29zaCgpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuXG4gICAgaWYgKCF0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKG1pc3Npb24udHVubmVsQ29uY2VwdElkKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5UG9wdXAoKTtcbiAgICAgIHRoaXMudWkuc2hvd0NvbmNlcHRDYXJkKG1pc3Npb24udHVubmVsQ29uY2VwdElkKTtcbiAgICB9XG4gIH1cblxuICBoYW5kbGVQYXJhbXNDaGFuZ2UocDE6IG51bWJlciwgcDI6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAndHVubmVsJyAmJiB0aGlzLnBoYXNlICE9PSAndmljdG9yeScpIHJldHVybjtcbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdO1xuICAgIHRoaXMucGFyYW0xID0gTWF0aC5tYXgobWlzc2lvbi5wYXJhbTEubWluLCBNYXRoLm1pbihtaXNzaW9uLnBhcmFtMS5tYXgsIHAxKSk7XG4gICAgdGhpcy5wYXJhbTIgPSBNYXRoLm1heChtaXNzaW9uLnBhcmFtMi5taW4sIE1hdGgubWluKG1pc3Npb24ucGFyYW0yLm1heCwgcDIpKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlUaWNrKCk7XG4gICAgdGhpcy5zeW5jVHVubmVsT25seSgpO1xuICB9XG5cbiAgcnVuUGF0ZW50VGVzdCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3R1bm5lbCcgJiYgdGhpcy5waGFzZSAhPT0gJ3ZpY3RvcnknKSByZXR1cm4gZmFsc2U7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3RoaXMubWlzc2lvbkluZGV4XTtcbiAgICBjb25zdCByZXMgPSBtaXNzaW9uLmV2YWx1YXRlKHRoaXMucGFyYW0xLCB0aGlzLnBhcmFtMik7XG5cbiAgICBpZiAoIXJlcy5hbGxJblRhcmdldCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5TWF0Y2hFcnIoKTtcbiAgICAgIHRoaXMuc3luY1R1bm5lbE9ubHkoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBQYXRlbnQgZWFybmVkIVxuICAgIHRoaXMucGhhc2UgPSAndmljdG9yeSc7XG4gICAgaWYgKCF0aGlzLnNhdmUuZWFybmVkQmFkZ2VzLmluY2x1ZGVzKG1pc3Npb24uaWQpKSB7XG4gICAgICB0aGlzLnNhdmUuZWFybmVkQmFkZ2VzLnB1c2gobWlzc2lvbi5pZCk7XG4gICAgfVxuICAgIGlmIChtaXNzaW9uLmluZGV4ICsgMSA8IE1JU1NJT05TLmxlbmd0aCAmJiAhdGhpcy5zYXZlLnVubG9ja2VkTWlzc2lvbnMuaW5jbHVkZXMobWlzc2lvbi5pbmRleCArIDEpKSB7XG4gICAgICB0aGlzLnNhdmUudW5sb2NrZWRNaXNzaW9ucy5wdXNoKG1pc3Npb24uaW5kZXggKyAxKTtcbiAgICB9XG4gICAgaWYgKG1pc3Npb24uaW5kZXggPT09IDApIHtcbiAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIH1cblxuICAgIHZvaWQgcGVyc2lzdExhYlNhdmUodGhpcy5zYXZlKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlGYW5mYXJlKCk7XG4gICAgdGhpcy5zY2VuZS50cmlnZ2VyQ2VsZWJyYXRpb25CdXJzdCgpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuXG4gICAgY29uc3QgYWxsQ29tcGxldGUgPSB0aGlzLnNhdmUuZWFybmVkQmFkZ2VzLmxlbmd0aCA+PSBNSVNTSU9OUy5sZW5ndGg7XG4gICAgdGhpcy51aS5zaG93UGF0ZW50QXdhcmRlZChtaXNzaW9uLCBhbGxDb21wbGV0ZSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGdvVG9OZXh0TWlzc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIGlmICh0aGlzLm1pc3Npb25JbmRleCArIDEgPCBNSVNTSU9OUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4ICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudWkub3BlblBhdGVudENhYmluZXQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1hcmtDb25jZXB0U2Vlbihjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgaWYgKCF0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChjb25jZXB0SWQpO1xuICAgICAgdm9pZCBwZXJzaXN0TGFiU2F2ZSh0aGlzLnNhdmUpO1xuICAgICAgdGhpcy51aS5yZW5kZXJHbG9zc2FyeSh0aGlzLnNhdmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuc2F2ZS5tdXRlZCA9IG11dGVkO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZUljb24obXV0ZWQpO1xuICAgIHZvaWQgcGVyc2lzdExhYlNhdmUodGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0FsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdO1xuICAgIGNvbnN0IHJlcyA9IG1pc3Npb24uZXZhbHVhdGUodGhpcy5wYXJhbTEsIHRoaXMucGFyYW0yKTtcblxuICAgIHRoaXMudWkuc2V0UGhhc2UodGhpcy5waGFzZSwgbWlzc2lvbiwgdGhpcy5zYXZlKTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3R1bm5lbCcgfHwgdGhpcy5waGFzZSA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnVpLnN5bmNUdW5uZWxUZWxlbWV0cnkodGhpcy5wYXJhbTEsIHRoaXMucGFyYW0yLCByZXMsIHRoaXMuc2F2ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zY2VuZS5zZXRTaW11bGF0aW9uU3RhdGUoe1xuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBtaXNzaW9uSW5kZXg6IHRoaXMubWlzc2lvbkluZGV4LFxuICAgICAgbWlzc2lvbklkOiBtaXNzaW9uLmlkLFxuICAgICAgcGFyYW0xOiB0aGlzLnBhcmFtMSxcbiAgICAgIHBhcmFtMjogdGhpcy5wYXJhbTIsXG4gICAgICByZXN1bHQ6IHJlcyxcbiAgICB9KTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKHJlcy5hbGxJblRhcmdldCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNUdW5uZWxPbmx5KCk6IHZvaWQge1xuICAgIGNvbnN0IG1pc3Npb24gPSBNSVNTSU9OU1t0aGlzLm1pc3Npb25JbmRleF07XG4gICAgY29uc3QgcmVzID0gbWlzc2lvbi5ldmFsdWF0ZSh0aGlzLnBhcmFtMSwgdGhpcy5wYXJhbTIpO1xuXG4gICAgdGhpcy51aS5zeW5jVHVubmVsVGVsZW1ldHJ5KHRoaXMucGFyYW0xLCB0aGlzLnBhcmFtMiwgcmVzLCB0aGlzLnNhdmUpO1xuICAgIHRoaXMuc2NlbmUuc2V0U2ltdWxhdGlvblN0YXRlKHtcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgIG1pc3Npb25JZDogbWlzc2lvbi5pZCxcbiAgICAgIHBhcmFtMTogdGhpcy5wYXJhbTEsXG4gICAgICBwYXJhbTI6IHRoaXMucGFyYW0yLFxuICAgICAgcmVzdWx0OiByZXMsXG4gICAgfSk7XG4gICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZShyZXMuYWxsSW5UYXJnZXQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kb3dTdGF0ZShpblRhcmdldFpvbmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3RoaXMubWlzc2lvbkluZGV4XTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIG1pc3Npb25JbmRleDogdGhpcy5taXNzaW9uSW5kZXgsXG4gICAgICBtaXNzaW9uSWQ6IG1pc3Npb24uaWQsXG4gICAgICBzY29yZTogdGhpcy5zYXZlLmVhcm5lZEJhZGdlcy5sZW5ndGggKiAyNTAsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGVhcm5lZEJhZGdlczogWy4uLnRoaXMuc2F2ZS5lYXJuZWRCYWRnZXNdLFxuICAgICAgaW5UYXJnZXRab25lLFxuICAgICAgcGFyYW0xOiB0aGlzLnBhcmFtMSxcbiAgICAgIHBhcmFtMjogdGhpcy5wYXJhbTIsXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLnBhcmFtMSAqIDEwKSwgeTogTWF0aC5yb3VuZCh0aGlzLnBhcmFtMiAqIDEwKSB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICAgIG1pc3Npb25JbmRleDogdGhpcy5taXNzaW9uSW5kZXgsXG4gICAgICAgIG1pc3Npb25JZDogbWlzc2lvbi5pZCxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2F2ZS5lYXJuZWRCYWRnZXMubGVuZ3RoICogMjUwLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgZWFybmVkQmFkZ2VzOiBbLi4udGhpcy5zYXZlLmVhcm5lZEJhZGdlc10sXG4gICAgICAgIGluVGFyZ2V0Wm9uZTogZmFsc2UsXG4gICAgICAgIHBhcmFtMTogdGhpcy5wYXJhbTEsXG4gICAgICAgIHBhcmFtMjogdGhpcy5wYXJhbTIsXG4gICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmdhbWU/LnNjZW5lLnBhdXNlKCdMYWJTY2VuZScpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmdhbWU/LnNjZW5lLnJlc3VtZSgnTGFiU2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1pc3Npb246IChpbmRleDogbnVtYmVyKSA9PiB0aGlzLnN0YXJ0TWlzc2lvbihpbmRleCksXG4gICAgICBzZWxlY3RCaW86IChiaW9JZDogQmlvSWQpID0+IHRoaXMuaGFuZGxlQmlvU2VsZWN0aW9uKGJpb0lkKSxcbiAgICAgIHNldFBhcmFtczogKHAxOiBudW1iZXIsIHAyOiBudW1iZXIpID0+IHRoaXMuaGFuZGxlUGFyYW1zQ2hhbmdlKHAxLCBwMiksXG4gICAgICBydW5QYXRlbnRUZXN0OiAoKSA9PiB0aGlzLnJ1blBhdGVudFRlc3QoKSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBCaW9taW1pY3J5TGFiQXBwKCk7XG52b2lkIGFwcC5ib290KCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBCaW9TcGVjaW1lbiwgQ29uY2VwdEVudHJ5LCBNaXNzaW9uQ29uZmlnLCBUdW5uZWxSZXN1bHQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBCSU9fU1BFQ0lNRU5TOiBCaW9TcGVjaW1lbltdID0gW1xuICB7XG4gICAgaWQ6ICdraW5nZmlzaGVyJyxcbiAgICBuYW1lOiAnS2luZ2Zpc2hlciBCZWFrJyxcbiAgICBzaG9ydFRyYWl0OiAnRGl2ZXMgaW50byB3YXRlciBhdCBoaWdoIHNwZWVkIHdpdGggYWxtb3N0IHplcm8gc3BsYXNoLicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2Jpb19raW5nZmlzaGVyLnBuZycsXG4gICAgdGV4dHVyZUtleTogJ2Jpb19raW5nZmlzaGVyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2hhcmsnLFxuICAgIG5hbWU6ICdTaGFyay1Ta2luIFJpYmxldHMnLFxuICAgIHNob3J0VHJhaXQ6ICdUaW55IGdyb292ZWQgc2NhbGVzIGNoYW5uZWwgd2F0ZXIgc21vb3RobHkgcGFzdCB0aGUgYm9keS4nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9iaW9fc2hhcmsucG5nJyxcbiAgICB0ZXh0dXJlS2V5OiAnYmlvX3NoYXJrJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndGVybWl0ZScsXG4gICAgbmFtZTogJ1Rlcm1pdGUgTW91bmQnLFxuICAgIHNob3J0VHJhaXQ6ICdOYXR1cmFsIHZlbnRzICYgY2hpbW5leXMga2VlcCB0aGUgbmVzdCBjb29sIGluIGRlc2VydCBoZWF0LicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2Jpb190ZXJtaXRlX21vdW5kLnBuZycsXG4gICAgdGV4dHVyZUtleTogJ2Jpb190ZXJtaXRlX21vdW5kJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbG90dXMnLFxuICAgIG5hbWU6ICdMb3R1cyBMZWFmJyxcbiAgICBzaG9ydFRyYWl0OiAnTWljcm9zY29waWMgd2F4eSBidW1wcyBtYWtlIHdhdGVyIGJlYWQgdXAgYW5kIHJvbGwgZGlydCBhd2F5LicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2Jpb19sb3R1c19sZWFmLnBuZycsXG4gICAgdGV4dHVyZUtleTogJ2Jpb19sb3R1c19sZWFmJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdEVudHJ5PiA9IHtcbiAgYmlvbWltaWNyeToge1xuICAgIGlkOiAnYmlvbWltaWNyeScsXG4gICAgZXllYnJvdzogJ1dFTENPTUUgVE8gVEhFIExBQicsXG4gICAgdGl0bGU6ICdXaGF0IGlzIEJpb21pbWljcnk/JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0Jpb21pbWljcnkgbWVhbnMgYm9ycm93aW5nIGNsZXZlciBkZXNpZ25zIGZyb20gcGxhbnRzLCBhbmltYWxzLCBhbmQgZWNvc3lzdGVtcyB0byBzb2x2ZSBodW1hbiBlbmdpbmVlcmluZyBjaGFsbGVuZ2VzLiBOYXR1cmUgaGFzIGJlZW4gdGVzdGluZyBkZXNpZ25zIGZvciAzLjggYmlsbGlvbiB5ZWFycyEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnRXhhbXBsZTogVmVsY3JvIHdhcyBpbnZlbnRlZCBhZnRlciBhbiBlbmdpbmVlciBub3RpY2VkIGhvdyBwcmlja2x5IGJ1cmRvY2sgcGxhbnQgYnVycnMgc3R1Y2sgdG8gaGlzIGRvZ1x1MjAxOXMgZnVyIG9uIGEgaGlrZS4nLFxuICB9LFxuICBzb25pY19ib29tOiB7XG4gICAgaWQ6ICdzb25pY19ib29tJyxcbiAgICBleWVicm93OiAnV0lORCBUVU5ORUwgUEhZU0lDUycsXG4gICAgdGl0bGU6ICdTb25pYyBCb29tICYgQWlyIFByZXNzdXJlIFdhdmVzJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1doZW4gYSBibHVudCBoaWdoLXNwZWVkIHRyYWluIHJ1c2hlcyBpbnRvIGEgdGlnaHQgdHVubmVsLCBpdCBwdXNoZXMgYSB3YWxsIG9mIHNxdWlzaGVkIGFpciBhaGVhZCBvZiBpdC4gV2hlbiB0aGF0IHByZXNzdXJlIHdhdmUgYnVyc3RzIG91dCB0aGUgdHVubmVsIGV4aXQsIGl0IGNyZWF0ZXMgYSBsb3VkIHRodW5kZXJjbGFwIGNhbGxlZCBhIHR1bm5lbCBzb25pYyBib29tIScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdBIGxvbmcsIHNsZWVrIGtpbmdmaXNoZXItc2hhcGVkIG5vc2Ugc2xpY2VzIGdlbnRseSB0aHJvdWdoIGFpciBpbnN0ZWFkIG9mIHB1c2hpbmcgaXRcdTIwMTRtYWtpbmcgdHJhaW5zIHF1aWV0ZXIgYW5kIHNhdmluZyBlbGVjdHJpY2l0eS4nLFxuICB9LFxuICBkcmFnOiB7XG4gICAgaWQ6ICdkcmFnJyxcbiAgICBleWVicm93OiAnV0FURVIgVFVOTkVMIFBIWVNJQ1MnLFxuICAgIHRpdGxlOiAnRmx1aWQgRHJhZyAmIExhbWluYXIgRmxvdycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdEcmFnIGlzIHRoZSBpbnZpc2libGUgcHVzaC1iYWNrIHRoYXQgc2xvd3MgZG93biBzaGlwcyBhbmQgcGxhbmVzIG1vdmluZyB0aHJvdWdoIHdhdGVyIG9yIGFpci4gU21vb3RoLCBsYXllcmVkIFwibGFtaW5hciBmbG93XCIgZ2xpZGVzIGZhc3QsIHdoaWxlIHN3aXJsaW5nIFwidHVyYnVsZW50IGVkZGllc1wiIHdhc3RlIGZ1ZWwuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1NoYXJrIHNraW4gaXNuXHUyMDE5dCBzbW9vdGhcdTIwMTRpdFx1MjAxOXMgY292ZXJlZCBpbiB0aW55IG1pY3Jvc2NvcGljIGdyb292ZXMgKHJpYmxldHMpIHRoYXQgc3RvcCB0aW55IHdoaXJscG9vbHMgZnJvbSBmb3JtaW5nIGFsb25nIHRoZSBodWxsIScsXG4gIH0sXG4gIGNvbnZlY3Rpb246IHtcbiAgICBpZDogJ2NvbnZlY3Rpb24nLFxuICAgIGV5ZWJyb3c6ICdUSEVSTUFMIEFJUkZMT1cgTEFCJyxcbiAgICB0aXRsZTogJ0NvbnZlY3Rpb24gJiBQYXNzaXZlIENvb2xpbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnV2FybSBhaXIgaXMgbGlnaHRlciB0aGFuIGNvb2wgYWlyLCBzbyBpdCBuYXR1cmFsbHkgcmlzZXMgdXB3YXJkLiBDb252ZWN0aW9uIGlzIHRoaXMgcmlzaW5nLXdhcm0sIHNpbmtpbmctY29vbCBhaXIgbG9vcC4gQSB0YWxsIGNoaW1uZXkgcHVsbHMgaG90IGFpciBvdXQgdGhlIHRvcCB3aGlsZSBsb3dlciB2ZW50cyBkcmF3IGZyZXNoIGNvb2wgYWlyIGluc2lkZSEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnVGVybWl0ZSBtb3VuZHMgc3RheSBjb29sIGV2ZW4gaW4gYmxhemluZyBzdW5cdTIwMTRpbnNwaXJpbmcgcmVhbCB6ZXJvLUFDIG9mZmljZSB0b3dlcnMgdGhhdCB1c2UgdXAgdG8gOTAlIGxlc3MgY29vbGluZyBlbmVyZ3kuJyxcbiAgfSxcbiAgaHlkcm9waG9iaWM6IHtcbiAgICBpZDogJ2h5ZHJvcGhvYmljJyxcbiAgICBleWVicm93OiAnUkFJTiAmIERST1BMRVQgTEFCJyxcbiAgICB0aXRsZTogJ0h5ZHJvcGhvYmljIE5hbm8tU3VyZmFjZXMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnXCJIeWRyb3Bob2JpY1wiIG1lYW5zIHdhdGVyLWZlYXJpbmchIFRpbnkgbWljcm9zY29waWMgYnVtcHMgaG9sZCB3YXRlciBkcm9wbGV0cyB1cCBvbiB0aGVpciB0aXBzIGxpa2UgYSBiZWQgb2YgbmFpbHMsIHNvIHJhaW5kcm9wcyBzdGF5IHJvdW5kLCByb2xsIGZhc3QsIGFuZCBwaWNrIHVwIGR1c3QgcGFydGljbGVzIGFzIHRoZXkgZ28uJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ0xvdHVzIGxlYXZlcyBzdGF5IHNwb3RsZXNzIGluIG11ZGR5IHBvbmRzXHUyMDE0YW5kIGxvdHVzLWluc3BpcmVkIGNvYXRpbmdzIGhlbHAgc29sYXIgcGFuZWxzIHN0YXkgY2xlYW4gYW5kIGdlbmVyYXRlIG1vcmUgY2xlYW4gcG93ZXIuJyxcbiAgfSxcbn07XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHYpKTtcbn1cblxuZnVuY3Rpb24gY2xvc2VuZXNzKHZhbDogbnVtYmVyLCBpZGVhbDogbnVtYmVyLCBzcGFuOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gY2xhbXAwMSgxIC0gTWF0aC5hYnModmFsIC0gaWRlYWwpIC8gc3Bhbik7XG59XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkNvbmZpZ1tdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgaWQ6ICd0cmFpbicsXG4gICAgdGl0bGU6ICdTaWxlbnQgQnVsbGV0IFRyYWluJyxcbiAgICBsYWJOYW1lOiAnVmlydHVhbCBXaW5kIFR1bm5lbCcsXG4gICAgYm90dGxlbmVja1RpdGxlOiAnVHVubmVsIFNvbmljIEJvb20gJiBBaXIgRHJhZycsXG4gICAgYm90dGxlbmVja0Rlc2M6XG4gICAgICAnT3VyIG5ldyBoaWdoLXNwZWVkIGJ1bGxldCB0cmFpbiBwdXNoZXMgYSBnaWFudCB3YXZlIG9mIGNvbXByZXNzZWQgYWlyIHRocm91Z2ggbmFycm93IHR1bm5lbHNcdTIwMTRjYXVzaW5nIGEgbG91ZCB0aHVuZGVyY2xhcCBib29tIGZvciBuZWFyYnkgdG93bnMgYW5kIHdhc3RpbmcgcG93ZXIhJyxcbiAgICBib3R0bGVuZWNrR29hbDpcbiAgICAgICdHb2FsOiBGaW5kIGEgY3JlYXR1cmUgdGhhdCBtb3ZlcyBzbW9vdGhseSBmcm9tIHRoaW4gYWlyIGludG8gZGVuc2Ugd2F0ZXIgd2l0aG91dCBtYWtpbmcgYSBsb3VkIHNwbGFzaCBvciBzaG9ja3dhdmUuJyxcbiAgICBjb3JyZWN0QmlvOiAna2luZ2Zpc2hlcicsXG4gICAgd3JvbmdIaW50czoge1xuICAgICAga2luZ2Zpc2hlcjogJycsXG4gICAgICBzaGFyazpcbiAgICAgICAgJ1NoYXJrcyBhcmUgZ3JlYXQgYXQgcmVkdWNpbmcgdW5kZXJ3YXRlciBza2luIGZyaWN0aW9uLCBidXQgaGVyZSB3ZSBuZWVkIGEgc3RyZWFtbGluZWQgbm9zZSBzaGFwZSB0aGF0IHNsaWNlcyBjbGVhbmx5IHRocm91Z2ggc3VkZGVuIHByZXNzdXJlIGNoYW5nZXMhJyxcbiAgICAgIHRlcm1pdGU6XG4gICAgICAgICdUZXJtaXRlIG1vdW5kcyBhcmUgbWFzdGVycyBvZiBtb3Zpbmcgd2FybSBhaXIgaW5zaWRlIGJ1aWxkaW5ncywgbm90IHNsaWNpbmcgdGhyb3VnaCBoaWdoLXNwZWVkIHR1bm5lbCBhaXIuJyxcbiAgICAgIGxvdHVzOlxuICAgICAgICAnTG90dXMgbGVhdmVzIHJlcGVsIHdhdGVyIGFuZCBkaXJ0XHUyMDE0c3VwZXIgY29vbCwgYnV0IG91ciBidWxsZXQgdHJhaW4gbmVlZHMgYW4gYWVyb2R5bmFtaWMgYmVhayBzaGFwZSEnLFxuICAgIH0sXG4gICAgbWF0Y2hTdWNjZXNzTXNnOlxuICAgICAgJ1Nwb3Qgb24hIFRoZSBLaW5nZmlzaGVyXHUyMDE5cyBsb25nLCB3ZWRnZS1zaGFwZWQgYmVhayBzbGljZXMgZnJvbSBhaXIgaW50byB3YXRlciB3aXRoIGFsbW9zdCB6ZXJvIHNwbGFzaC4gTGF1bmNoaW5nIHRoZSBWaXJ0dWFsIFdpbmQgVHVubmVsIScsXG4gICAgdGVjaFNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy90ZWNoX3RyYWluLnBuZycsXG4gICAgdGVjaFRleHR1cmVLZXk6ICd0ZWNoX3RyYWluJyxcbiAgICBiYWRnZVRpdGxlOiAnU2lsZW50IFRyYW5zaXQgUGF0ZW50JyxcbiAgICBiYWRnZUltZ1BhdGg6ICdhc3NldHMvc3ByaXRlcy9iYWRnZV8wLnBuZycsXG4gICAgYmFkZ2VTdW1tYXJ5OlxuICAgICAgJ1lvdXIgc3RyZWFtbGluZWQga2luZ2Zpc2hlciBub3NlIGVsaW1pbmF0ZWQgdHVubmVsIHByZXNzdXJlIHdhdmVzIGFuZCBzbGFzaGVkIGFlcm9keW5hbWljIGRyYWchJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1JlYWwtV29ybGQgSW1wYWN0OiBFbmdpbmVlciBFaWppIE5ha2F0c3UgKGFuIGF2aWQgYmlyZHdhdGNoZXIpIG1vZGVsZWQgdGhlIDUwMC1TZXJpZXMgaGlnaC1zcGVlZCB0cmFpbiBub3NlIGFmdGVyIHRoZSBraW5nZmlzaGVyXHUyMDE5cyBiZWFrXHUyMDE0bWFraW5nIGl0IDEwJSBmYXN0ZXIsIDE1JSBtb3JlIGVuZXJneS1lZmZpY2llbnQsIGFuZCB3aGlzcGVyLXF1aWV0IScsXG4gICAgaW50cm9Db25jZXB0SWQ6ICdiaW9taW1pY3J5JyxcbiAgICB0dW5uZWxDb25jZXB0SWQ6ICdzb25pY19ib29tJyxcbiAgICBwYXJhbTE6IHtcbiAgICAgIGxhYmVsOiAnTm9zZSBDb25lIExlbmd0aCcsXG4gICAgICB1bml0OiAnbScsXG4gICAgICBtaW46IDIsXG4gICAgICBtYXg6IDE2LFxuICAgICAgc3RlcDogMC41LFxuICAgICAgaW5pdGlhbDogMy41LFxuICAgICAgdGFyZ2V0TWluOiAxMS4wLFxuICAgICAgdGFyZ2V0TWF4OiAxNS4wLFxuICAgICAgaWRlYWw6IDEzLjUsXG4gICAgfSxcbiAgICBwYXJhbTI6IHtcbiAgICAgIGxhYmVsOiAnQmVhayBUYXBlciBBbmdsZScsXG4gICAgICB1bml0OiAnXHUwMEIwJyxcbiAgICAgIG1pbjogMTAsXG4gICAgICBtYXg6IDU1LFxuICAgICAgc3RlcDogMSxcbiAgICAgIGluaXRpYWw6IDQ2LFxuICAgICAgdGFyZ2V0TWluOiAxNCxcbiAgICAgIHRhcmdldE1heDogMjQsXG4gICAgICBpZGVhbDogMTgsXG4gICAgfSxcbiAgICBldmFsdWF0ZShsZW5ndGhNOiBudW1iZXIsIGFuZ2xlRGVnOiBudW1iZXIpOiBUdW5uZWxSZXN1bHQge1xuICAgICAgY29uc3QgbGVuU2NvcmUgPSBjbG9zZW5lc3MobGVuZ3RoTSwgMTMuNSwgMTEuNSk7XG4gICAgICBjb25zdCBhbmdTY29yZSA9IGNsb3NlbmVzcyhhbmdsZURlZywgMTgsIDM2KTtcbiAgICAgIGNvbnN0IGVmZiA9IGNsYW1wMDEobGVuU2NvcmUgKiAwLjUyICsgYW5nU2NvcmUgKiAwLjQ4KTtcblxuICAgICAgY29uc3Qgbm9pc2VEYiA9IE1hdGgucm91bmQoKDEwMiAtIGVmZiAqIDQ0KSAqIDEwKSAvIDEwO1xuICAgICAgY29uc3QgZHJhZ1BjdCA9IE1hdGgucm91bmQoODIgLSBlZmYgKiA2Mik7XG5cbiAgICAgIGNvbnN0IG5vaXNlT2sgPSBub2lzZURiIDw9IDY1O1xuICAgICAgY29uc3QgZHJhZ09rID0gZHJhZ1BjdCA8PSAyODtcbiAgICAgIGNvbnN0IGFsbEluVGFyZ2V0ID0gbm9pc2VPayAmJiBkcmFnT2s7XG5cbiAgICAgIGxldCBkaWFnbm9zdGljVGlwID0gJ0dyZWVuIHpvbmUgcmVhY2hlZCEgQ2xpY2sgUnVuIFBhdGVudCBUZXN0ISc7XG4gICAgICBpZiAoIWFsbEluVGFyZ2V0KSB7XG4gICAgICAgIGlmIChsZW5ndGhNIDwgMTEpIHtcbiAgICAgICAgICBkaWFnbm9zdGljVGlwID0gJ1RpcDogTWFrZSB0aGUgTm9zZSBDb25lIGxvbmdlciBzbyBhaXIgcGFydHMgZ3JhZHVhbGx5Lic7XG4gICAgICAgIH0gZWxzZSBpZiAoYW5nbGVEZWcgPiAyNCkge1xuICAgICAgICAgIGRpYWdub3N0aWNUaXAgPSAnVGlwOiBMb3dlciB0aGUgQmVhayBUYXBlciBBbmdsZSBmb3IgYSBzbGVla2VyIHBvaW50Lic7XG4gICAgICAgIH0gZWxzZSBpZiAoYW5nbGVEZWcgPCAxNCkge1xuICAgICAgICAgIGRpYWdub3N0aWNUaXAgPSAnVGlwOiBTbGlnaHRseSB3aWRlbiB0aGUgdGFwZXIgYW5nbGUgZm9yIGJhbGFuY2VkIGFpcmZsb3cuJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBkaWFnbm9zdGljVGlwID0gJ1RpcDogRmluZS10dW5lIGxlbmd0aCAmIGFuZ2xlIHRvIGRyb3AgYmVsb3cgNjUgZEIgYW5kIDI4JSBkcmFnLic7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgbWV0cmljMToge1xuICAgICAgICAgIGxhYmVsOiAnVHVubmVsIE5vaXNlJyxcbiAgICAgICAgICB1bml0OiAnIGRCJyxcbiAgICAgICAgICB2YWx1ZTogbm9pc2VEYixcbiAgICAgICAgICBtaW46IDU1LFxuICAgICAgICAgIG1heDogMTA1LFxuICAgICAgICAgIHRhcmdldFRleHQ6ICdUYXJnZXQ6IFx1MjI2NCA2NSBkQicsXG4gICAgICAgICAgaW5UYXJnZXQ6IG5vaXNlT2ssXG4gICAgICAgICAgcXVhbGl0eTogY2xhbXAwMSgoMTAyIC0gbm9pc2VEYikgLyA0MiksXG4gICAgICAgIH0sXG4gICAgICAgIG1ldHJpYzI6IHtcbiAgICAgICAgICBsYWJlbDogJ0FpciBEcmFnJyxcbiAgICAgICAgICB1bml0OiAnJScsXG4gICAgICAgICAgdmFsdWU6IGRyYWdQY3QsXG4gICAgICAgICAgbWluOiAxNSxcbiAgICAgICAgICBtYXg6IDg1LFxuICAgICAgICAgIHRhcmdldFRleHQ6ICdUYXJnZXQ6IFx1MjI2NCAyOCUnLFxuICAgICAgICAgIGluVGFyZ2V0OiBkcmFnT2ssXG4gICAgICAgICAgcXVhbGl0eTogY2xhbXAwMSgoODIgLSBkcmFnUGN0KSAvIDYwKSxcbiAgICAgICAgfSxcbiAgICAgICAgYWxsSW5UYXJnZXQsXG4gICAgICAgIGVmZmljaWVuY3k6IGVmZixcbiAgICAgICAgZGlhZ25vc3RpY1RpcCxcbiAgICAgIH07XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIGlkOiAnc2hpcCcsXG4gICAgdGl0bGU6ICdGYXN0IENsZWFuLVRlY2ggU2hpcCBIdWxsJyxcbiAgICBsYWJOYW1lOiAnVmlydHVhbCBXYXRlciBUdW5uZWwnLFxuICAgIGJvdHRsZW5lY2tUaXRsZTogJ1NoaXAtSHVsbCBXYXRlciBEcmFnJyxcbiAgICBib3R0bGVuZWNrRGVzYzpcbiAgICAgICdUaW55IHN3aXJsaW5nIHdoaXJscG9vbHMgY2xpbmcgdG8gc21vb3RoIG1ldGFsIHNoaXAgaHVsbHMsIGNyZWF0aW5nIGhlYXZ5IHdhdGVyIGRyYWcgdGhhdCBzbG93cyBjbGVhbi10ZWNoIHZlc3NlbHMgYW5kIGJ1cm5zIGV4dHJhIGVuZXJneSEnLFxuICAgIGJvdHRsZW5lY2tHb2FsOlxuICAgICAgJ0dvYWw6IE1hdGNoIGEgZmFzdCBvY2VhbiBzd2ltbWVyIHdob3NlIG1pY3Jvc2NvcGljIHNraW4gdGV4dHVyZSBjYWxtcyB0dXJidWxlbnQgd2F0ZXIuJyxcbiAgICBjb3JyZWN0QmlvOiAnc2hhcmsnLFxuICAgIHdyb25nSGludHM6IHtcbiAgICAgIGtpbmdmaXNoZXI6XG4gICAgICAgICdLaW5nZmlzaGVycyBleGNlbCBhdCBkaXZpbmcgaW50byB3YXRlciwgYnV0IHdlIG5lZWQgYSBodWxsIHN1cmZhY2UgdGV4dHVyZSB0aGF0IGdsaWRlcyBzbW9vdGhseSB1bmRlcndhdGVyIGZvciB0aG91c2FuZHMgb2YgbWlsZXMuJyxcbiAgICAgIHNoYXJrOiAnJyxcbiAgICAgIHRlcm1pdGU6XG4gICAgICAgICdUZXJtaXRlIG1vdW5kcyBtYW5hZ2UgZGVzZXJ0IGFpciB0ZW1wZXJhdHVyZSByYXRoZXIgdGhhbiB1bmRlcndhdGVyIGZyaWN0aW9uLicsXG4gICAgICBsb3R1czpcbiAgICAgICAgJ0xvdHVzIGxlYXZlcyBrZWVwIGRpcnQgb2ZmIGRyeSBzdXJmYWNlcywgd2hpbGUgZmFzdCBzaGlwcyBuZWVkIG1pY3Jvc2NvcGljIGdyb292ZXMgdGhhdCBjaGFubmVsIG9jZWFuIGN1cnJlbnRzLicsXG4gICAgfSxcbiAgICBtYXRjaFN1Y2Nlc3NNc2c6XG4gICAgICAnQnJpbGxpYW50ISBTaGFyayBza2luIGlzIGNvdmVyZWQgaW4gbWljcm9zY29waWMgVi1zaGFwZWQgcmlibGV0cyAoZGVybWFsIGRlbnRpY2xlcykgdGhhdCBndWlkZSB3YXRlciBzbW9vdGhseS4gT3BlbmluZyB0aGUgVmlydHVhbCBXYXRlciBUdW5uZWwhJyxcbiAgICB0ZWNoU3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RlY2hfc2hpcC5wbmcnLFxuICAgIHRlY2hUZXh0dXJlS2V5OiAndGVjaF9zaGlwJyxcbiAgICBiYWRnZVRpdGxlOiAnSHlkcm8tR2xpZGUgUGF0ZW50JyxcbiAgICBiYWRnZUltZ1BhdGg6ICdhc3NldHMvc3ByaXRlcy9iYWRnZV8xLnBuZycsXG4gICAgYmFkZ2VTdW1tYXJ5OlxuICAgICAgJ1lvdXIgc2hhcmstc2tpbiByaWJsZXQgaHVsbCBjYWxtZWQgdHVyYnVsZW50IGVkZGllcyBhbmQgYm9vc3RlZCBjbGVhbi10ZWNoIGZ1ZWwgZWZmaWNpZW5jeSEnLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnUmVhbC1Xb3JsZCBJbXBhY3Q6IFNoYXJrLXNraW4gcmlibGV0IGZpbG1zIGFwcGxpZWQgdG8gcmVhbCBjYXJnbyBzaGlwcyBhbmQgcGFzc2VuZ2VyIGFpcnBsYW5lcyBjdXQgZHJhZyBieSB1cCB0byA4JSwgc2F2aW5nIG1pbGxpb25zIG9mIGxpdGVycyBvZiBmdWVsIGFuZCB0b25zIG9mIENPXHUyMDgyIGV2ZXJ5IHllYXIhJyxcbiAgICBpbnRyb0NvbmNlcHRJZDogJ2RyYWcnLFxuICAgIHR1bm5lbENvbmNlcHRJZDogJ2RyYWcnLFxuICAgIHBhcmFtMToge1xuICAgICAgbGFiZWw6ICdSaWJsZXQgU3BhY2luZycsXG4gICAgICB1bml0OiAnIFx1MDBCNW0nLFxuICAgICAgbWluOiAyMCxcbiAgICAgIG1heDogMTgwLFxuICAgICAgc3RlcDogNSxcbiAgICAgIGluaXRpYWw6IDE2MCxcbiAgICAgIHRhcmdldE1pbjogNjUsXG4gICAgICB0YXJnZXRNYXg6IDEwNSxcbiAgICAgIGlkZWFsOiA4NSxcbiAgICB9LFxuICAgIHBhcmFtMjoge1xuICAgICAgbGFiZWw6ICdHcm9vdmUgRGVwdGgnLFxuICAgICAgdW5pdDogJyBcdTAwQjVtJyxcbiAgICAgIG1pbjogMTAsXG4gICAgICBtYXg6IDEwMCxcbiAgICAgIHN0ZXA6IDIsXG4gICAgICBpbml0aWFsOiA4NixcbiAgICAgIHRhcmdldE1pbjogMzYsXG4gICAgICB0YXJnZXRNYXg6IDU4LFxuICAgICAgaWRlYWw6IDQ2LFxuICAgIH0sXG4gICAgZXZhbHVhdGUoc3BhY2luZ1VtOiBudW1iZXIsIGRlcHRoVW06IG51bWJlcik6IFR1bm5lbFJlc3VsdCB7XG4gICAgICBjb25zdCBzcFNjb3JlID0gY2xvc2VuZXNzKHNwYWNpbmdVbSwgODUsIDkwKTtcbiAgICAgIGNvbnN0IGRwU2NvcmUgPSBjbG9zZW5lc3MoZGVwdGhVbSwgNDYsIDUyKTtcbiAgICAgIGNvbnN0IGVmZiA9IGNsYW1wMDEoc3BTY29yZSAqIDAuNSArIGRwU2NvcmUgKiAwLjUpO1xuXG4gICAgICBjb25zdCBkcmFnUGN0ID0gTWF0aC5yb3VuZCg3OCAtIGVmZiAqIDU4KTtcbiAgICAgIGNvbnN0IGZ1ZWxQY3QgPSBNYXRoLnJvdW5kKDUyICsgZWZmICogNDQpO1xuXG4gICAgICBjb25zdCBkcmFnT2sgPSBkcmFnUGN0IDw9IDI2O1xuICAgICAgY29uc3QgZnVlbE9rID0gZnVlbFBjdCA+PSA4NjtcbiAgICAgIGNvbnN0IGFsbEluVGFyZ2V0ID0gZHJhZ09rICYmIGZ1ZWxPaztcblxuICAgICAgbGV0IGRpYWdub3N0aWNUaXAgPSAnTGFtaW5hciBmbG93IGxvY2tlZCEgQ2xpY2sgUnVuIFBhdGVudCBUZXN0ISc7XG4gICAgICBpZiAoIWFsbEluVGFyZ2V0KSB7XG4gICAgICAgIGlmIChzcGFjaW5nVW0gPiAxMDUpIHtcbiAgICAgICAgICBkaWFnbm9zdGljVGlwID0gJ1RpcDogQnJpbmcgUmlibGV0IFNwYWNpbmcgY2xvc2VyIHRvZ2V0aGVyIHRvIHRyYXAgZmV3ZXIgZWRkaWVzLic7XG4gICAgICAgIH0gZWxzZSBpZiAoc3BhY2luZ1VtIDwgNjUpIHtcbiAgICAgICAgICBkaWFnbm9zdGljVGlwID0gJ1RpcDogU3BhY2UgdGhlIHJpYmxldHMgc2xpZ2h0bHkgd2lkZXIgc28gd2F0ZXIgZ2xpZGVzIGZyZWVseS4nO1xuICAgICAgICB9IGVsc2UgaWYgKGRlcHRoVW0gPiA1OCkge1xuICAgICAgICAgIGRpYWdub3N0aWNUaXAgPSAnVGlwOiBSZWR1Y2UgR3Jvb3ZlIERlcHRoXHUyMDE0ZGVlcCBjaGFubmVscyBjcmVhdGUgZXh0cmEgZnJpY3Rpb24uJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBkaWFnbm9zdGljVGlwID0gJ1RpcDogSW5jcmVhc2UgR3Jvb3ZlIERlcHRoIHNsaWdodGx5IHRvIGd1aWRlIGxhbWluYXIgc3RyZWFtcy4nO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiB7XG4gICAgICAgIG1ldHJpYzE6IHtcbiAgICAgICAgICBsYWJlbDogJ1dhdGVyIERyYWcnLFxuICAgICAgICAgIHVuaXQ6ICclJyxcbiAgICAgICAgICB2YWx1ZTogZHJhZ1BjdCxcbiAgICAgICAgICBtaW46IDE1LFxuICAgICAgICAgIG1heDogODAsXG4gICAgICAgICAgdGFyZ2V0VGV4dDogJ1RhcmdldDogXHUyMjY0IDI2JScsXG4gICAgICAgICAgaW5UYXJnZXQ6IGRyYWdPayxcbiAgICAgICAgICBxdWFsaXR5OiBjbGFtcDAxKCg3OCAtIGRyYWdQY3QpIC8gNTYpLFxuICAgICAgICB9LFxuICAgICAgICBtZXRyaWMyOiB7XG4gICAgICAgICAgbGFiZWw6ICdGdWVsIEVmZmljaWVuY3knLFxuICAgICAgICAgIHVuaXQ6ICclJyxcbiAgICAgICAgICB2YWx1ZTogZnVlbFBjdCxcbiAgICAgICAgICBtaW46IDUwLFxuICAgICAgICAgIG1heDogMTAwLFxuICAgICAgICAgIHRhcmdldFRleHQ6ICdUYXJnZXQ6IFx1MjI2NSA4NiUnLFxuICAgICAgICAgIGluVGFyZ2V0OiBmdWVsT2ssXG4gICAgICAgICAgcXVhbGl0eTogY2xhbXAwMSgoZnVlbFBjdCAtIDUyKSAvIDQ0KSxcbiAgICAgICAgfSxcbiAgICAgICAgYWxsSW5UYXJnZXQsXG4gICAgICAgIGVmZmljaWVuY3k6IGVmZixcbiAgICAgICAgZGlhZ25vc3RpY1RpcCxcbiAgICAgIH07XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIGlkOiAndG93ZXInLFxuICAgIHRpdGxlOiAnWmVyby1BQyBDb29saW5nIFRvd2VyJyxcbiAgICBsYWJOYW1lOiAnVGhlcm1hbCBBaXJmbG93IExhYicsXG4gICAgYm90dGxlbmVja1RpdGxlOiAnQnVpbGRpbmcgT3ZlcmhlYXRpbmcgV2l0aG91dCBBQycsXG4gICAgYm90dGxlbmVja0Rlc2M6XG4gICAgICAnR2xhc3MgY2l0eSBidWlsZGluZ3MgdHJhcCBzdW1tZXIgaGVhdCBhbmQgYnVybiBtYXNzaXZlIGVsZWN0cmljaXR5IHJ1bm5pbmcgYWlyIGNvbmRpdGlvbmVycy4gQ2FuIHdlIGRlc2lnbiBhIHRvd2VyIHRoYXQgY29vbHMgaXRzZWxmIG5hdHVyYWxseT8nLFxuICAgIGJvdHRsZW5lY2tHb2FsOlxuICAgICAgJ0dvYWw6IFBpY2sgYSBuYXR1cmFsIHN0cnVjdHVyZSB0aGF0IHVzZXMgdmVudHMgYW5kIGNoaW1uZXlzIHRvIHN0YXkgY29vbCBpbiBzY29yY2hpbmcgaGVhdC4nLFxuICAgIGNvcnJlY3RCaW86ICd0ZXJtaXRlJyxcbiAgICB3cm9uZ0hpbnRzOiB7XG4gICAgICBraW5nZmlzaGVyOlxuICAgICAgICAnS2luZ2Zpc2hlcnMgaGF2ZSBzdHJlYW1saW5lZCBiZWFrcyBmb3IgZGl2aW5nLCBub3QgcGFzc2l2ZSB2ZW50aWxhdGlvbiBzeXN0ZW1zIGZvciBob3QgYnVpbGRpbmdzLicsXG4gICAgICBzaGFyazpcbiAgICAgICAgJ1NoYXJrIHNraW4gcmVkdWNlcyB1bmRlcndhdGVyIGRyYWdcdTIwMTRoZXJlIG91ciBidWlsZGluZyBuZWVkcyBuYXR1cmFsIHJpc2luZy1haXIgY29vbGluZyEnLFxuICAgICAgdGVybWl0ZTogJycsXG4gICAgICBsb3R1czpcbiAgICAgICAgJ0xvdHVzIGxlYXZlcyBzaGVkIHdhdGVyIGFuZCBkdXN0LCB3aGlsZSB3ZSBuZWVkIGEgYmx1ZXByaW50IGZvciBtb3ZpbmcgaG90IGFpciBvdXQgb2YgYSB0YWxsIGJ1aWxkaW5nLicsXG4gICAgfSxcbiAgICBtYXRjaFN1Y2Nlc3NNc2c6XG4gICAgICAnQXdlc29tZSBtYXRjaCEgVGVybWl0ZSBtb3VuZHMgdXNlIGNvb2wgbG93ZXIgdmVudHMgYW5kIHRhbGwgdGhlcm1hbCBjaGltbmV5cyB0byB2ZW50IHdhcm0gYWlyIDI0LzcuIE9wZW5pbmcgdGhlIFRoZXJtYWwgQWlyZmxvdyBMYWIhJyxcbiAgICB0ZWNoU3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RlY2hfdG93ZXIucG5nJyxcbiAgICB0ZWNoVGV4dHVyZUtleTogJ3RlY2hfdG93ZXInLFxuICAgIGJhZGdlVGl0bGU6ICdQYXNzaXZlIENvb2wgUGF0ZW50JyxcbiAgICBiYWRnZUltZ1BhdGg6ICdhc3NldHMvc3ByaXRlcy9iYWRnZV8yLnBuZycsXG4gICAgYmFkZ2VTdW1tYXJ5OlxuICAgICAgJ1lvdXIgcGFzc2l2ZSBjb252ZWN0aW9uIGNoaW1uZXkgY29vbGVkIHRoZSBlbnRpcmUgdG93ZXIgd2l0aG91dCB0dXJuaW5nIG9uIGhlYXZ5IGFpciBjb25kaXRpb25pbmchJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1JlYWwtV29ybGQgSW1wYWN0OiBBcmNoaXRlY3QgTWljayBQZWFyY2Ugc3R1ZGllZCB0ZXJtaXRlIG1vdW5kcyB0byBkZXNpZ24gdGhlIEVhc3RnYXRlIENlbnRyZSBpbiBIYXJhcmUsIFppbWJhYndlXHUyMDE0YSBodWdlIG1hbGwgYW5kIG9mZmljZSBidWlsZGluZyB3aXRoIE5PIGNvbnZlbnRpb25hbCBhaXIgY29uZGl0aW9uaW5nIHRoYXQgdXNlcyA5MCUgbGVzcyBjb29saW5nIGVuZXJneSEnLFxuICAgIGludHJvQ29uY2VwdElkOiAnY29udmVjdGlvbicsXG4gICAgdHVubmVsQ29uY2VwdElkOiAnY29udmVjdGlvbicsXG4gICAgcGFyYW0xOiB7XG4gICAgICBsYWJlbDogJ0xvd2VyIFZlbnQgUmF0aW8nLFxuICAgICAgdW5pdDogJyUnLFxuICAgICAgbWluOiAxMCxcbiAgICAgIG1heDogOTAsXG4gICAgICBzdGVwOiAyLFxuICAgICAgaW5pdGlhbDogMTgsXG4gICAgICB0YXJnZXRNaW46IDUyLFxuICAgICAgdGFyZ2V0TWF4OiA3NCxcbiAgICAgIGlkZWFsOiA2NCxcbiAgICB9LFxuICAgIHBhcmFtMjoge1xuICAgICAgbGFiZWw6ICdDaGltbmV5IEhlaWdodCcsXG4gICAgICB1bml0OiAnIG0nLFxuICAgICAgbWluOiA0LFxuICAgICAgbWF4OiAyNCxcbiAgICAgIHN0ZXA6IDEsXG4gICAgICBpbml0aWFsOiA2LFxuICAgICAgdGFyZ2V0TWluOiAxNixcbiAgICAgIHRhcmdldE1heDogMjIsXG4gICAgICBpZGVhbDogMTksXG4gICAgfSxcbiAgICBldmFsdWF0ZSh2ZW50UGN0OiBudW1iZXIsIGNoaW1uZXlNOiBudW1iZXIpOiBUdW5uZWxSZXN1bHQge1xuICAgICAgY29uc3QgdmVudFNjb3JlID0gY2xvc2VuZXNzKHZlbnRQY3QsIDY0LCA1Mik7XG4gICAgICBjb25zdCBjaGltU2NvcmUgPSBjbG9zZW5lc3MoY2hpbW5leU0sIDE5LCAxNSk7XG4gICAgICBjb25zdCBlZmYgPSBjbGFtcDAxKHZlbnRTY29yZSAqIDAuNDggKyBjaGltU2NvcmUgKiAwLjUyKTtcblxuICAgICAgY29uc3QgdGVtcEMgPSBNYXRoLnJvdW5kKCgzNi41IC0gZWZmICogMTUuMCkgKiAxMCkgLyAxMDtcbiAgICAgIGNvbnN0IGFjVXNlUGN0ID0gTWF0aC5yb3VuZCg5MiAtIGVmZiAqIDkwKTtcblxuICAgICAgY29uc3QgdGVtcE9rID0gdGVtcEMgPD0gMjMuNTtcbiAgICAgIGNvbnN0IGFjT2sgPSBhY1VzZVBjdCA8PSAxNDtcbiAgICAgIGNvbnN0IGFsbEluVGFyZ2V0ID0gdGVtcE9rICYmIGFjT2s7XG5cbiAgICAgIGxldCBkaWFnbm9zdGljVGlwID0gJ0Nvb2wgY29udmVjdGlvbiBhY3RpdmUhIENsaWNrIFJ1biBQYXRlbnQgVGVzdCEnO1xuICAgICAgaWYgKCFhbGxJblRhcmdldCkge1xuICAgICAgICBpZiAoY2hpbW5leU0gPCAxNikge1xuICAgICAgICAgIGRpYWdub3N0aWNUaXAgPSAnVGlwOiBSYWlzZSB0aGUgQ2hpbW5leSBIZWlnaHQgdG8gc3RyZW5ndGhlbiB1cHdhcmQgd2FybS1haXIgcHVsbC4nO1xuICAgICAgICB9IGVsc2UgaWYgKHZlbnRQY3QgPCA1Mikge1xuICAgICAgICAgIGRpYWdub3N0aWNUaXAgPSAnVGlwOiBPcGVuIHRoZSBMb3dlciBWZW50cyB3aWRlciBzbyBjb29sIGZyZXNoIGFpciBjYW4gZW50ZXIuJztcbiAgICAgICAgfSBlbHNlIGlmICh2ZW50UGN0ID4gNzQpIHtcbiAgICAgICAgICBkaWFnbm9zdGljVGlwID0gJ1RpcDogTmFycm93IHRoZSBMb3dlciBWZW50cyBzbGlnaHRseSB0byBrZWVwIGFpcmZsb3cgYnJpc2suJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBkaWFnbm9zdGljVGlwID0gJ1RpcDogQmFsYW5jZSBjaGltbmV5IGhlaWdodCBhbmQgdmVudCByYXRpbyB0byBkcm9wIGJlbG93IDIzLjVcdTAwQjBDLic7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgbWV0cmljMToge1xuICAgICAgICAgIGxhYmVsOiAnSW5kb29yIFRlbXAnLFxuICAgICAgICAgIHVuaXQ6ICdcdTAwQjBDJyxcbiAgICAgICAgICB2YWx1ZTogdGVtcEMsXG4gICAgICAgICAgbWluOiAxOCxcbiAgICAgICAgICBtYXg6IDM4LFxuICAgICAgICAgIHRhcmdldFRleHQ6ICdUYXJnZXQ6IFx1MjI2NCAyMy41XHUwMEIwQycsXG4gICAgICAgICAgaW5UYXJnZXQ6IHRlbXBPayxcbiAgICAgICAgICBxdWFsaXR5OiBjbGFtcDAxKCgzNi41IC0gdGVtcEMpIC8gMTUpLFxuICAgICAgICB9LFxuICAgICAgICBtZXRyaWMyOiB7XG4gICAgICAgICAgbGFiZWw6ICdBQyBFbmVyZ3kgTmVlZCcsXG4gICAgICAgICAgdW5pdDogJyUnLFxuICAgICAgICAgIHZhbHVlOiBhY1VzZVBjdCxcbiAgICAgICAgICBtaW46IDAsXG4gICAgICAgICAgbWF4OiAxMDAsXG4gICAgICAgICAgdGFyZ2V0VGV4dDogJ1RhcmdldDogXHUyMjY0IDE0JScsXG4gICAgICAgICAgaW5UYXJnZXQ6IGFjT2ssXG4gICAgICAgICAgcXVhbGl0eTogY2xhbXAwMSgoOTIgLSBhY1VzZVBjdCkgLyA4OCksXG4gICAgICAgIH0sXG4gICAgICAgIGFsbEluVGFyZ2V0LFxuICAgICAgICBlZmZpY2llbmN5OiBlZmYsXG4gICAgICAgIGRpYWdub3N0aWNUaXAsXG4gICAgICB9O1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICBpZDogJ3NvbGFyJyxcbiAgICB0aXRsZTogJ1NlbGYtQ2xlYW5pbmcgU29sYXIgUGFuZWwnLFxuICAgIGxhYk5hbWU6ICdSYWluICYgRHJvcGxldCBMYWInLFxuICAgIGJvdHRsZW5lY2tUaXRsZTogJ0R1c3QgJiBXYXRlci1TcG90IEJ1aWxkdXAnLFxuICAgIGJvdHRsZW5lY2tEZXNjOlxuICAgICAgJ0R1c3QgYW5kIG11ZGR5IHJhaW4gc3BvdHMgY29hdCByb29mdG9wIHNvbGFyIHBhbmVscywgYmxvY2tpbmcgc3VubGlnaHQgYW5kIGN1dHRpbmcgY2xlYW4gZWxlY3RyaWNpdHkgb3V0cHV0IHVubGVzcyBjcmV3cyBzY3J1YiB0aGVtIGNvbnN0YW50bHkhJyxcbiAgICBib3R0bGVuZWNrR29hbDpcbiAgICAgICdHb2FsOiBQaWNrIGEgcGxhbnQgc3VyZmFjZSB0aGF0IG1ha2VzIHJhaW5kcm9wcyBiZWFkIGludG8gc3BoZXJlcyBhbmQgd2FzaCBkaXJ0IGF3YXkgYXV0b21hdGljYWxseS4nLFxuICAgIGNvcnJlY3RCaW86ICdsb3R1cycsXG4gICAgd3JvbmdIaW50czoge1xuICAgICAga2luZ2Zpc2hlcjpcbiAgICAgICAgJ0tpbmdmaXNoZXJzIGRpdmUgY2xlYW5seSwgYnV0IHdlIG5lZWQgYSBtaWNyb3Njb3BpYyBzdXJmYWNlIGNvYXRpbmcgdGhhdCBtYWtlcyB3YXRlciByb2xsIGRpcnQgb2ZmIGdsYXNzLicsXG4gICAgICBzaGFyazpcbiAgICAgICAgJ1NoYXJrIHNraW4gaGVscHMgdW5kZXJ3YXRlciBzd2ltbWluZzsgaGVyZSB3ZSB3YW50IHJhaW53YXRlciBpbiBhaXIgdG8gYmVhZCB1cCBhbmQgc3dlZXAgYXdheSBkdXN0IScsXG4gICAgICB0ZXJtaXRlOlxuICAgICAgICAnVGVybWl0ZSBtb3VuZHMgcmVndWxhdGUgYWlyZmxvdyBhbmQgaGVhdCwgbm90IHNlbGYtY2xlYW5pbmcgd2F0ZXIgZHJvcGxldHMuJyxcbiAgICAgIGxvdHVzOiAnJyxcbiAgICB9LFxuICAgIG1hdGNoU3VjY2Vzc01zZzpcbiAgICAgICdOYWlsZWQgaXQhIExvdHVzIGxlYXZlcyB1c2UgbWljcm9zY29waWMgd2F4eSBidW1wcyBzbyByYWluZHJvcHMgc3RheSByb3VuZCBhbmQgc3dlZXAgZHVzdCByaWdodCBvZmYuIE9wZW5pbmcgdGhlIFJhaW4gJiBEcm9wbGV0IExhYiEnLFxuICAgIHRlY2hTcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdGVjaF9zb2xhci5wbmcnLFxuICAgIHRlY2hUZXh0dXJlS2V5OiAndGVjaF9zb2xhcicsXG4gICAgYmFkZ2VUaXRsZTogJ05hbm8tQ2xlYW4gUGF0ZW50JyxcbiAgICBiYWRnZUltZ1BhdGg6ICdhc3NldHMvc3ByaXRlcy9iYWRnZV8zLnBuZycsXG4gICAgYmFkZ2VTdW1tYXJ5OlxuICAgICAgJ1lvdXIgaHlkcm9waG9iaWMgbG90dXMgY29hdGluZyB0dXJuZWQgZXZlcnkgcmFpbnN0b3JtIGludG8gYW4gYXV0b21hdGljIHNvbGFyIHBhbmVsIHdhc2ghJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1JlYWwtV29ybGQgSW1wYWN0OiBMb3R1cy1pbnNwaXJlZCBoeWRyb3Bob2JpYyBuYW5vLWNvYXRpbmdzIGFyZSB1c2VkIG9uIHJlYWwgc29sYXIgZmFybXMsIHNreXNjcmFwZXIgZ2xhc3MsIGFuZCBlY28tcGFpbnRzXHUyMDE0a2VlcGluZyBwYW5lbHMgZ2xlYW1pbmcgY2xlYW4gd2l0aG91dCBoYXJzaCBzb2FwcyBvciB3YXN0ZWQgd2F0ZXIhJyxcbiAgICBpbnRyb0NvbmNlcHRJZDogJ2h5ZHJvcGhvYmljJyxcbiAgICB0dW5uZWxDb25jZXB0SWQ6ICdoeWRyb3Bob2JpYycsXG4gICAgcGFyYW0xOiB7XG4gICAgICBsYWJlbDogJ05hbm8tQnVtcCBTcGFjaW5nJyxcbiAgICAgIHVuaXQ6ICcgbm0nLFxuICAgICAgbWluOiA1MCxcbiAgICAgIG1heDogNTAwLFxuICAgICAgc3RlcDogMTAsXG4gICAgICBpbml0aWFsOiA0MzAsXG4gICAgICB0YXJnZXRNaW46IDE0MCxcbiAgICAgIHRhcmdldE1heDogMjQwLFxuICAgICAgaWRlYWw6IDE5MCxcbiAgICB9LFxuICAgIHBhcmFtMjoge1xuICAgICAgbGFiZWw6ICdQYW5lbCBUaWx0IEFuZ2xlJyxcbiAgICAgIHVuaXQ6ICdcdTAwQjAnLFxuICAgICAgbWluOiA1LFxuICAgICAgbWF4OiA2MCxcbiAgICAgIHN0ZXA6IDEsXG4gICAgICBpbml0aWFsOiA4LFxuICAgICAgdGFyZ2V0TWluOiAyOCxcbiAgICAgIHRhcmdldE1heDogNDQsXG4gICAgICBpZGVhbDogMzUsXG4gICAgfSxcbiAgICBldmFsdWF0ZShidW1wTm06IG51bWJlciwgdGlsdERlZzogbnVtYmVyKTogVHVubmVsUmVzdWx0IHtcbiAgICAgIGNvbnN0IGJ1bXBTY29yZSA9IGNsb3NlbmVzcyhidW1wTm0sIDE5MCwgMjYwKTtcbiAgICAgIGNvbnN0IHRpbHRTY29yZSA9IGNsb3NlbmVzcyh0aWx0RGVnLCAzNSwgMzApO1xuICAgICAgY29uc3QgZWZmID0gY2xhbXAwMShidW1wU2NvcmUgKiAwLjU1ICsgdGlsdFNjb3JlICogMC40NSk7XG5cbiAgICAgIGNvbnN0IGR1c3RQY3QgPSBNYXRoLnJvdW5kKDc0IC0gZWZmICogNjgpO1xuICAgICAgY29uc3QgcG93ZXJQY3QgPSBNYXRoLnJvdW5kKDQ2ICsgZWZmICogNTIpO1xuXG4gICAgICBjb25zdCBkdXN0T2sgPSBkdXN0UGN0IDw9IDE0O1xuICAgICAgY29uc3QgcG93ZXJPayA9IHBvd2VyUGN0ID49IDkwO1xuICAgICAgY29uc3QgYWxsSW5UYXJnZXQgPSBkdXN0T2sgJiYgcG93ZXJPaztcblxuICAgICAgbGV0IGRpYWdub3N0aWNUaXAgPSAnU2VsZi1jbGVhbmluZyBhY3RpdmUhIENsaWNrIFJ1biBQYXRlbnQgVGVzdCEnO1xuICAgICAgaWYgKCFhbGxJblRhcmdldCkge1xuICAgICAgICBpZiAoYnVtcE5tID4gMjQwKSB7XG4gICAgICAgICAgZGlhZ25vc3RpY1RpcCA9ICdUaXA6IE1ha2UgTmFuby1CdW1wIFNwYWNpbmcgdGlnaHRlciBzbyBkcm9wbGV0cyBzdGF5IHJvdW5kLic7XG4gICAgICAgIH0gZWxzZSBpZiAoYnVtcE5tIDwgMTQwKSB7XG4gICAgICAgICAgZGlhZ25vc3RpY1RpcCA9ICdUaXA6IFNsaWdodGx5IHdpZGVuIE5hbm8tQnVtcCBTcGFjaW5nIGZvciBwZWFrIGxvdHVzIGJlYWRpbmcuJztcbiAgICAgICAgfSBlbHNlIGlmICh0aWx0RGVnIDwgMjgpIHtcbiAgICAgICAgICBkaWFnbm9zdGljVGlwID0gJ1RpcDogVGlsdCB0aGUgcGFuZWwgc3RlZXBlciBzbyB3YXRlciBiZWFkcyByb2xsIGRpcnQgcmlnaHQgb2ZmLic7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZGlhZ25vc3RpY1RpcCA9ICdUaXA6IExvd2VyIHRoZSB0aWx0IHNsaWdodGx5IHNvIHRoZSBwYW5lbCBzdGlsbCBjYXRjaGVzIGRpcmVjdCBzdW4hJztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4ge1xuICAgICAgICBtZXRyaWMxOiB7XG4gICAgICAgICAgbGFiZWw6ICdTdXJmYWNlIER1c3QnLFxuICAgICAgICAgIHVuaXQ6ICclJyxcbiAgICAgICAgICB2YWx1ZTogZHVzdFBjdCxcbiAgICAgICAgICBtaW46IDAsXG4gICAgICAgICAgbWF4OiA4MCxcbiAgICAgICAgICB0YXJnZXRUZXh0OiAnVGFyZ2V0OiBcdTIyNjQgMTQlJyxcbiAgICAgICAgICBpblRhcmdldDogZHVzdE9rLFxuICAgICAgICAgIHF1YWxpdHk6IGNsYW1wMDEoKDc0IC0gZHVzdFBjdCkgLyA2NiksXG4gICAgICAgIH0sXG4gICAgICAgIG1ldHJpYzI6IHtcbiAgICAgICAgICBsYWJlbDogJ1NvbGFyIFBvd2VyJyxcbiAgICAgICAgICB1bml0OiAnJScsXG4gICAgICAgICAgdmFsdWU6IHBvd2VyUGN0LFxuICAgICAgICAgIG1pbjogNDAsXG4gICAgICAgICAgbWF4OiAxMDAsXG4gICAgICAgICAgdGFyZ2V0VGV4dDogJ1RhcmdldDogXHUyMjY1IDkwJScsXG4gICAgICAgICAgaW5UYXJnZXQ6IHBvd2VyT2ssXG4gICAgICAgICAgcXVhbGl0eTogY2xhbXAwMSgocG93ZXJQY3QgLSA0NikgLyA1MCksXG4gICAgICAgIH0sXG4gICAgICAgIGFsbEluVGFyZ2V0LFxuICAgICAgICBlZmZpY2llbmN5OiBlZmYsXG4gICAgICAgIGRpYWdub3N0aWNUaXAsXG4gICAgICB9O1xuICAgIH0sXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vbGFiX2JnbS5tcDMnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfc2xpZGVyX3RpY2sud2F2JyxcbiAgcG9wdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcHVwLndhdicsXG4gIG1hdGNoT2s6ICdhc3NldHMvYXVkaW8vc2Z4X21hdGNoX29rLndhdicsXG4gIG1hdGNoRXJyOiAnYXNzZXRzL2F1ZGlvL3NmeF9tYXRjaF9lcnIud2F2JyxcbiAgd2hvb3NoOiAnYXNzZXRzL2F1ZGlvL3NmeF90dW5uZWxfd2hvb3NoLndhdicsXG4gIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2JhZGdlX2ZhbmZhcmUud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlZDogaW5pdGlhbE11dGVkLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICduYXR1cmVzX2JsdWVwcmludF9sYWJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHVubG9ja0FuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoVFJBQ0tTKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlUaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC4zNSwgbWluR2FwTXM6IDU1LCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwbGF5UG9wdXAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncG9wdXAnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgfVxuXG4gIHBsYXlNYXRjaE9rKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ21hdGNoT2snLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgfVxuXG4gIHBsYXlNYXRjaEVycigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdtYXRjaEVycicsIHsgdm9sdW1lOiAwLjcgfSk7XG4gIH1cblxuICBwbGF5V2hvb3NoKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3dob29zaCcsIHsgdm9sdW1lOiAwLjY1LCBtaW5HYXBNczogMjUwIH0pO1xuICB9XG5cbiAgcGxheUZhbmZhcmUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZmFuZmFyZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tZ3Iuc2V0TXV0ZWQobXV0ZWQpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBNaXNzaW9uSWQsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ25hdHVyZXNfYmx1ZXByaW50X2xhYl92MSc7XG5cbmNvbnN0IFZBTElEX01JU1NJT05TOiBTZXQ8TWlzc2lvbklkPiA9IG5ldyBTZXQoWyd0cmFpbicsICdzaGlwJywgJ3Rvd2VyJywgJ3NvbGFyJ10pO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgZWFybmVkQmFkZ2VzOiBbXSxcbiAgdW5sb2NrZWRNaXNzaW9uczogWzBdLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICB0dXRvcmlhbERvbmU6IGZhbHNlLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZExhYlNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IGVhcm5lZCA9IEFycmF5LmlzQXJyYXkocmF3LmVhcm5lZEJhZGdlcylcbiAgICA/IHJhdy5lYXJuZWRCYWRnZXMuZmlsdGVyKChpZCk6IGlkIGlzIE1pc3Npb25JZCA9PiBWQUxJRF9NSVNTSU9OUy5oYXMoaWQgYXMgTWlzc2lvbklkKSlcbiAgICA6IFtdO1xuICBjb25zdCB1bmxvY2tlZFJhdyA9IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkTWlzc2lvbnMpXG4gICAgPyByYXcudW5sb2NrZWRNaXNzaW9ucy5maWx0ZXIoKG4pOiBuIGlzIG51bWJlciA9PiBOdW1iZXIuaXNGaW5pdGUobikgJiYgbiA+PSAwICYmIG4gPD0gMylcbiAgICA6IFswXTtcbiAgaWYgKCF1bmxvY2tlZFJhdy5pbmNsdWRlcygwKSkgdW5sb2NrZWRSYXcudW5zaGlmdCgwKTtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgZWFybmVkQmFkZ2VzOiBBcnJheS5mcm9tKG5ldyBTZXQoZWFybmVkKSksXG4gICAgdW5sb2NrZWRNaXNzaW9uczogQXJyYXkuZnJvbShuZXcgU2V0KHVubG9ja2VkUmF3KSkuc29ydCgoYSwgYikgPT4gYSAtIGIpLFxuICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyYXcuc2VlbkNvbmNlcHRzKVxuICAgICAgPyByYXcuc2VlbkNvbmNlcHRzLmZpbHRlcigocyk6IHMgaXMgc3RyaW5nID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgdHV0b3JpYWxEb25lOiBCb29sZWFuKHJhdy50dXRvcmlhbERvbmUpLFxuICAgIG11dGVkOiBCb29sZWFuKHJhdy5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0TGFiU2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZExhYkF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXRTbmFwc2hvdCgpIH0pLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gIH0pO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgTGFiUGhhc2UsIE1pc3Npb25JZCwgVHVubmVsUmVzdWx0IH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgTUlTU0lPTlMgfSBmcm9tICcuLi9kYXRhL21pc3Npb25zJztcblxuaW50ZXJmYWNlIEZsb3dQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGxhbmU6IG51bWJlcjtcbiAgaGVhdDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHVzdFNwZWNrIHtcbiAgdTogbnVtYmVyOyAvLyAwLi4xIGFsb25nIHBhbmVsXG4gIHY6IG51bWJlcjsgLy8gb2Zmc2V0IGZyb20gcGFuZWwgc3VyZmFjZVxuICBhY3RpdmU6IGJvb2xlYW47XG4gIHN3ZXB0OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSYWluRHJvcCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBvblBhbmVsOiBib29sZWFuO1xuICB1OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQnVyc3RTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbXVsYXRpb25TdGF0ZVZpZXcge1xuICBwaGFzZTogTGFiUGhhc2U7XG4gIG1pc3Npb25JbmRleDogbnVtYmVyO1xuICBtaXNzaW9uSWQ6IE1pc3Npb25JZDtcbiAgcGFyYW0xOiBudW1iZXI7XG4gIHBhcmFtMjogbnVtYmVyO1xuICByZXN1bHQ6IFR1bm5lbFJlc3VsdDtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ0ltYWdlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpdGxlQmlvU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpdGxlVGVjaFNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0dW5uZWxQcm90b1Nwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0dW5uZWxCaW9SZWZTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZnhHcmFwaGljcz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R3JhcGhpY3M/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSB2aWV3U3RhdGU6IFNpbXVsYXRpb25TdGF0ZVZpZXcgPSB7XG4gICAgcGhhc2U6ICd0aXRsZScsXG4gICAgbWlzc2lvbkluZGV4OiAwLFxuICAgIG1pc3Npb25JZDogJ3RyYWluJyxcbiAgICBwYXJhbTE6IE1JU1NJT05TWzBdLnBhcmFtMS5pbml0aWFsLFxuICAgIHBhcmFtMjogTUlTU0lPTlNbMF0ucGFyYW0yLmluaXRpYWwsXG4gICAgcmVzdWx0OiBNSVNTSU9OU1swXS5ldmFsdWF0ZShNSVNTSU9OU1swXS5wYXJhbTEuaW5pdGlhbCwgTUlTU0lPTlNbMF0ucGFyYW0yLmluaXRpYWwpLFxuICB9O1xuXG4gIHByaXZhdGUgZmxvd1BhcnRpY2xlczogRmxvd1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBkdXN0U3BlY2tzOiBEdXN0U3BlY2tbXSA9IFtdO1xuICBwcml2YXRlIHJhaW5Ecm9wczogUmFpbkRyb3BbXSA9IFtdO1xuICBwcml2YXRlIGJ1cnN0U3BhcmtzOiBCdXJzdFNwYXJrW10gPSBbXTtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVQaGFzZSA9IDA7XG4gIHByaXZhdGUgc3RhZ2VSZWN0ID0geyB4OiA0MCwgeTogMTIwLCB3OiA4MDAsIGg6IDM2MCB9O1xuICBwcml2YXRlIG9uUmVhZHlDYj86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIHNldE9uUmVhZHkoY2I6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uUmVhZHlDYiA9IGNiO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0dWRpb19iZycsICdhc3NldHMvYmFja2dyb3VuZHMvc3R1ZGlvX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmlvX2tpbmdmaXNoZXInLCAnYXNzZXRzL3Nwcml0ZXMvYmlvX2tpbmdmaXNoZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiaW9fc2hhcmsnLCAnYXNzZXRzL3Nwcml0ZXMvYmlvX3NoYXJrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmlvX3Rlcm1pdGVfbW91bmQnLCAnYXNzZXRzL3Nwcml0ZXMvYmlvX3Rlcm1pdGVfbW91bmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiaW9fbG90dXNfbGVhZicsICdhc3NldHMvc3ByaXRlcy9iaW9fbG90dXNfbGVhZi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RlY2hfdHJhaW4nLCAnYXNzZXRzL3Nwcml0ZXMvdGVjaF90cmFpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RlY2hfc2hpcCcsICdhc3NldHMvc3ByaXRlcy90ZWNoX3NoaXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0ZWNoX3Rvd2VyJywgJ2Fzc2V0cy9zcHJpdGVzL3RlY2hfdG93ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0ZWNoX3NvbGFyJywgJ2Fzc2V0cy9zcHJpdGVzL3RlY2hfc29sYXIucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLnNob2Nrd2F2ZVBoYXNlID0gMDtcbiAgICB0aGlzLmJ1cnN0U3BhcmtzID0gW107XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3R1ZGlvX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy50aXRsZUJpb1Nwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2Jpb19raW5nZmlzaGVyJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy50aXRsZVRlY2hTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd0ZWNoX3RyYWluJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLnR1bm5lbEJpb1JlZlNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2Jpb19raW5nZmlzaGVyJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoOSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMudHVubmVsUHJvdG9TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd0ZWNoX3RyYWluJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLm92ZXJsYXlHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuXG4gICAgdGhpcy5pbml0UGFydGljbGVzKCk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNTcHJpdGVzVG9QaGFzZSgpO1xuICAgIHRoaXMub25SZWFkeUNiPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFBhcnRpY2xlcygpOiB2b2lkIHtcbiAgICB0aGlzLmZsb3dQYXJ0aWNsZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY0OyBpKyspIHtcbiAgICAgIGNvbnN0IGxhbmUgPSAoaSAlIDgpIC8gNztcbiAgICAgIHRoaXMuZmxvd1BhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogbGFuZSxcbiAgICAgICAgdng6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNpemU6IDIuMiArIChpICUgMykgKiAwLjksXG4gICAgICAgIGxhbmUsXG4gICAgICAgIGhlYXQ6IE1hdGgucmFuZG9tKCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmR1c3RTcGVja3MgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdFNwZWNrcy5wdXNoKHtcbiAgICAgICAgdTogMC4wOCArIChpIC8gMjgpICogMC44NCxcbiAgICAgICAgdjogKGkgJSAzIC0gMSkgKiA0LFxuICAgICAgICBhY3RpdmU6IHRydWUsXG4gICAgICAgIHN3ZXB0OiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5yYWluRHJvcHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIyOyBpKyspIHtcbiAgICAgIHRoaXMucmFpbkRyb3BzLnB1c2goe1xuICAgICAgICB4OiAwLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuNyxcbiAgICAgICAgeTogLU1hdGgucmFuZG9tKCksXG4gICAgICAgIHZ4OiAwLFxuICAgICAgICB2eTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBvblBhbmVsOiBmYWxzZSxcbiAgICAgICAgdTogMCxcbiAgICAgICAgcmFkaXVzOiA0ICsgKGkgJSAzKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHNldFNpbXVsYXRpb25TdGF0ZShuZXh0OiBTaW11bGF0aW9uU3RhdGVWaWV3KTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbkNoYW5nZWQgPSB0aGlzLnZpZXdTdGF0ZS5taXNzaW9uSWQgIT09IG5leHQubWlzc2lvbklkO1xuICAgIHRoaXMudmlld1N0YXRlID0gbmV4dDtcbiAgICBpZiAobWlzc2lvbkNoYW5nZWQpIHtcbiAgICAgIHRoaXMucmVzZXREdXN0KCk7XG4gICAgfVxuICAgIHRoaXMuc3luY1Nwcml0ZXNUb1BoYXNlKCk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldER1c3QoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHVzdFNwZWNrcykge1xuICAgICAgZC5hY3RpdmUgPSB0cnVlO1xuICAgICAgZC5zd2VwdCA9IDA7XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlckNlbGVicmF0aW9uQnVyc3QoKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLnNjYWxlLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjQ1O1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbMHgzOGJkZjgsIDB4MzRkMzk5LCAweGZiYmYyNCwgMHhmZmZmZmYsIDB4NjBhNWZhXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gNDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI7XG4gICAgICBjb25zdCBzcGQgPSAxMjAgKyBNYXRoLnJhbmRvbSgpICogMjQwO1xuICAgICAgdGhpcy5idXJzdFNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogY3gsXG4gICAgICAgIHk6IGN5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSA2MCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgICAgY29sb3I6IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgICAgc2l6ZTogMy41ICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNTcHJpdGVzVG9QaGFzZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGl0bGVCaW9TcHJpdGUgfHwgIXRoaXMudGl0bGVUZWNoU3ByaXRlIHx8ICF0aGlzLnR1bm5lbFByb3RvU3ByaXRlIHx8ICF0aGlzLnR1bm5lbEJpb1JlZlNwcml0ZSkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBpc1RpdGxlID0gdGhpcy52aWV3U3RhdGUucGhhc2UgPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNUdW5uZWwgPSB0aGlzLnZpZXdTdGF0ZS5waGFzZSA9PT0gJ3R1bm5lbCcgfHwgdGhpcy52aWV3U3RhdGUucGhhc2UgPT09ICd2aWN0b3J5JztcblxuICAgIHRoaXMudGl0bGVCaW9TcHJpdGUuc2V0VmlzaWJsZShpc1RpdGxlKTtcbiAgICB0aGlzLnRpdGxlVGVjaFNwcml0ZS5zZXRWaXNpYmxlKGlzVGl0bGUpO1xuICAgIHRoaXMudHVubmVsUHJvdG9TcHJpdGUuc2V0VmlzaWJsZShpc1R1bm5lbCk7XG4gICAgdGhpcy50dW5uZWxCaW9SZWZTcHJpdGUuc2V0VmlzaWJsZShpc1R1bm5lbCk7XG5cbiAgICBpZiAoaXNUdW5uZWwpIHtcbiAgICAgIGNvbnN0IG1pc3Npb24gPSBNSVNTSU9OU1t0aGlzLnZpZXdTdGF0ZS5taXNzaW9uSW5kZXhdO1xuICAgICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKG1pc3Npb24udGVjaFRleHR1cmVLZXkpKSB7XG4gICAgICAgIHRoaXMudHVubmVsUHJvdG9TcHJpdGUuc2V0VGV4dHVyZShtaXNzaW9uLnRlY2hUZXh0dXJlS2V5KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGJpb0tleSA9XG4gICAgICAgIG1pc3Npb24uY29ycmVjdEJpbyA9PT0gJ2tpbmdmaXNoZXInXG4gICAgICAgICAgPyAnYmlvX2tpbmdmaXNoZXInXG4gICAgICAgICAgOiBtaXNzaW9uLmNvcnJlY3RCaW8gPT09ICdzaGFyaydcbiAgICAgICAgICAgID8gJ2Jpb19zaGFyaydcbiAgICAgICAgICAgIDogbWlzc2lvbi5jb3JyZWN0QmlvID09PSAndGVybWl0ZSdcbiAgICAgICAgICAgICAgPyAnYmlvX3Rlcm1pdGVfbW91bmQnXG4gICAgICAgICAgICAgIDogJ2Jpb19sb3R1c19sZWFmJztcbiAgICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cyhiaW9LZXkpKSB7XG4gICAgICAgIHRoaXMudHVubmVsQmlvUmVmU3ByaXRlLnNldFRleHR1cmUoYmlvS2V5KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG4gICAgY29uc3Qgc2FmZVcgPSBNYXRoLm1heCgzMjAsIHcpO1xuICAgIGNvbnN0IHNhZmVIID0gTWF0aC5tYXgoMjQwLCBoKTtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgc2VhbWxlc3NseVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChzYWZlVyAvIDIwNDgsIHNhZmVIIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHNhZmVXICogMC41LCBzYWZlSCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBUaXRsZSBoZXJvIHNwcml0ZXMgZnJhbWluZyBsZWZ0ICYgcmlnaHQgb2YgY2VudGVyIGNhcmRcbiAgICBpZiAodGhpcy50aXRsZUJpb1Nwcml0ZSAmJiB0aGlzLnRpdGxlVGVjaFNwcml0ZSkge1xuICAgICAgY29uc3QgY29tcGFjdCA9IHNhZmVXIDwgNzYwO1xuICAgICAgY29uc3QgYmlvU2NhbGUgPSBjb21wYWN0ID8gTWF0aC5taW4oc2FmZVcgKiAwLjM0IC8gNTEyLCAwLjQyKSA6IE1hdGgubWluKHNhZmVXICogMC4yMiAvIDUxMiwgMC41Nik7XG4gICAgICBjb25zdCB0ZWNoU2NhbGUgPSBjb21wYWN0ID8gTWF0aC5taW4oc2FmZVcgKiAwLjQ0IC8gNTEyLCAwLjQ2KSA6IE1hdGgubWluKHNhZmVXICogMC4zMiAvIDUxMiwgMC43Mik7XG4gICAgICB0aGlzLnRpdGxlQmlvU3ByaXRlXG4gICAgICAgIC5zZXRTY2FsZShiaW9TY2FsZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKGNvbXBhY3QgPyBzYWZlVyAqIDAuMiA6IHNhZmVXICogMC4xNiwgY29tcGFjdCA/IHNhZmVIICogMC4xNiA6IHNhZmVIICogMC41Mik7XG4gICAgICB0aGlzLnRpdGxlVGVjaFNwcml0ZVxuICAgICAgICAuc2V0U2NhbGUodGVjaFNjYWxlKVxuICAgICAgICAuc2V0UG9zaXRpb24oY29tcGFjdCA/IHNhZmVXICogMC43OCA6IHNhZmVXICogMC44MywgY29tcGFjdCA/IHNhZmVIICogMC44NiA6IHNhZmVIICogMC41NCk7XG4gICAgfVxuXG4gICAgLy8gQ29tcHV0ZSBjbGVhbiBzYWZlIHN0YWdlIHJlY3QgZm9yIFZpcnR1YWwgVHVubmVsIHNpbXVsYXRpb24gZnJvbSBhY3R1YWwgRE9NIGJvdW5kc1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBzYWZlSCA+IHNhZmVXICogMS4wNTtcbiAgICBjb25zdCBpc1Nob3J0ID0gc2FmZUggPCA0NjA7XG4gICAgbGV0IHRvcFJlc2VydmUgPSBpc1Nob3J0ID8gMTI4IDogaXNQb3J0cmFpdCA/IDE5NSA6IDE3ODtcbiAgICBsZXQgYm90dG9tUmVzZXJ2ZSA9IGlzU2hvcnQgPyAxMDUgOiBpc1BvcnRyYWl0ID8gMjE1IDogMTI0O1xuXG4gICAgY29uc3QgZ2F1Z2VzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHVubmVsLXRvcC1nYXVnZXMnKTtcbiAgICBjb25zdCBjb250cm9sc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1bm5lbC1jb250cm9scycpO1xuICAgIGlmIChnYXVnZXNFbCAmJiAhZ2F1Z2VzRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgY29uc3QgciA9IGdhdWdlc0VsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHIuaGVpZ2h0ID4gMCkge1xuICAgICAgICB0b3BSZXNlcnZlID0gTWF0aC5jZWlsKHIuYm90dG9tICsgMTApO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoY29udHJvbHNFbCAmJiAhY29udHJvbHNFbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICBjb25zdCByID0gY29udHJvbHNFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmIChyLmhlaWdodCA+IDApIHtcbiAgICAgICAgYm90dG9tUmVzZXJ2ZSA9IE1hdGguY2VpbChzYWZlSCAtIHIudG9wICsgMTApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHNpZGVQYWQgPSBNYXRoLm1heCgxNiwgTWF0aC5taW4oNDgsIHNhZmVXICogMC4wNCkpO1xuXG4gICAgY29uc3Qgc3RhZ2VXID0gTWF0aC5tYXgoMjQwLCBzYWZlVyAtIHNpZGVQYWQgKiAyKTtcbiAgICBjb25zdCBzdGFnZUggPSBNYXRoLm1heCgxMzAsIHNhZmVIIC0gdG9wUmVzZXJ2ZSAtIGJvdHRvbVJlc2VydmUpO1xuICAgIHRoaXMuc3RhZ2VSZWN0ID0ge1xuICAgICAgeDogKHNhZmVXIC0gc3RhZ2VXKSAqIDAuNSxcbiAgICAgIHk6IHRvcFJlc2VydmUsXG4gICAgICB3OiBzdGFnZVcsXG4gICAgICBoOiBzdGFnZUgsXG4gICAgfTtcblxuICAgIHRoaXMubGF5b3V0VHVubmVsU3ByaXRlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRUdW5uZWxTcHJpdGVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50dW5uZWxQcm90b1Nwcml0ZSB8fCAhdGhpcy50dW5uZWxCaW9SZWZTcHJpdGUpIHJldHVybjtcbiAgICBjb25zdCB7IHgsIHksIHcsIGggfSA9IHRoaXMuc3RhZ2VSZWN0O1xuICAgIGNvbnN0IGN4ID0geCArIHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSB5ICsgaCAqIDAuNTI7XG4gICAgY29uc3QgaWQgPSB0aGlzLnZpZXdTdGF0ZS5taXNzaW9uSWQ7XG5cbiAgICAvLyBTbWFsbCBiaW9sb2dpY2FsIGluc3BpcmF0aW9uIHdhdGVybWFyayBiYWRnZSBpbiB0b3AtbGVmdCBvZiBjaGFtYmVyXG4gICAgY29uc3QgcmVmTWF4ID0gTWF0aC5taW4odyAqIDAuMTQsIGggKiAwLjI4LCA5Mik7XG4gICAgY29uc3QgcmVmVGV4VyA9IHRoaXMudHVubmVsQmlvUmVmU3ByaXRlLndpZHRoIHx8IDI1NjtcbiAgICBjb25zdCByZWZUZXhIID0gdGhpcy50dW5uZWxCaW9SZWZTcHJpdGUuaGVpZ2h0IHx8IDI1NjtcbiAgICBjb25zdCByZWZTY2FsZSA9IE1hdGgubWluKHJlZk1heCAvIHJlZlRleFcsIHJlZk1heCAvIHJlZlRleEgpO1xuICAgIHRoaXMudHVubmVsQmlvUmVmU3ByaXRlXG4gICAgICAuc2V0U2NhbGUocmVmU2NhbGUpXG4gICAgICAuc2V0UG9zaXRpb24oeCArIHJlZk1heCAqIDAuNjUgKyAxMCwgeSArIHJlZk1heCAqIDAuNTUgKyAxMClcbiAgICAgIC5zZXRBbHBoYSgwLjkyKTtcblxuICAgIHRoaXMudHVubmVsUHJvdG9TcHJpdGUuc2V0Um90YXRpb24oMCk7XG5cbiAgICBpZiAoaWQgPT09ICd0cmFpbicpIHtcbiAgICAgIGNvbnN0IHRhcmdldFcgPSBNYXRoLm1pbih3ICogMC41MiwgaCAqIDEuOSk7XG4gICAgICBjb25zdCBzYyA9IHRhcmdldFcgLyA1MTI7XG4gICAgICB0aGlzLnR1bm5lbFByb3RvU3ByaXRlLnNldFNjYWxlKHNjKS5zZXRQb3NpdGlvbihjeCAtIHcgKiAwLjA2LCBjeSArIGggKiAwLjA4KTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAnc2hpcCcpIHtcbiAgICAgIGNvbnN0IHRhcmdldFcgPSBNYXRoLm1pbih3ICogMC41NiwgaCAqIDEuNSk7XG4gICAgICBjb25zdCBzYyA9IHRhcmdldFcgLyA1MTI7XG4gICAgICB0aGlzLnR1bm5lbFByb3RvU3ByaXRlLnNldFNjYWxlKHNjKS5zZXRQb3NpdGlvbihjeCAtIHcgKiAwLjA0LCBjeSArIGggKiAwLjAyKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAndG93ZXInKSB7XG4gICAgICBjb25zdCB0YXJnZXRIID0gTWF0aC5taW4oaCAqIDAuNzIsIHcgKiAwLjQyKTtcbiAgICAgIGNvbnN0IHNjID0gdGFyZ2V0SCAvIDUxMjtcbiAgICAgIHRoaXMudHVubmVsUHJvdG9TcHJpdGUuc2V0U2NhbGUoc2MpLnNldFBvc2l0aW9uKGN4LCB5ICsgaCAtIHRhcmdldEggKiAwLjQ4IC0gMTApO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICdzb2xhcicpIHtcbiAgICAgIGNvbnN0IHRhcmdldFcgPSBNYXRoLm1pbih3ICogMC40NCwgaCAqIDEuMTUpO1xuICAgICAgY29uc3Qgc2MgPSB0YXJnZXRXIC8gNTEyO1xuICAgICAgY29uc3QgdGlsdFJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKHRoaXMudmlld1N0YXRlLnBhcmFtMiAtIDIyKTtcbiAgICAgIHRoaXMudHVubmVsUHJvdG9TcHJpdGVcbiAgICAgICAgLnNldFNjYWxlKHNjKVxuICAgICAgICAuc2V0UG9zaXRpb24oY3ggLSB3ICogMC4wNCwgY3kgKyBoICogMC4wNClcbiAgICAgICAgLnNldFJvdGF0aW9uKHRpbHRSYWQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgZHRTZWNvbmRzKSk7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIHRoaXMuc2hvY2t3YXZlUGhhc2UgKz0gZHQgKiAoMi40ICsgKDEgLSB0aGlzLnZpZXdTdGF0ZS5yZXN1bHQuZWZmaWNpZW5jeSkgKiAzLjApO1xuXG4gICAgLy8gR2VudGxlIHRpdGxlIGZsb2F0XG4gICAgaWYgKHRoaXMudmlld1N0YXRlLnBoYXNlID09PSAndGl0bGUnICYmIHRoaXMudGl0bGVCaW9TcHJpdGUgJiYgdGhpcy50aXRsZVRlY2hTcHJpdGUpIHtcbiAgICAgIHRoaXMudGl0bGVCaW9TcHJpdGUueSArPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjEpICogMC4xODtcbiAgICAgIHRoaXMudGl0bGVUZWNoU3ByaXRlLnkgKz0gTWF0aC5jb3ModGhpcy5zaW1UaW1lICogMS43KSAqIDAuMTQ7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNlbGVicmF0aW9uIHNwYXJrc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1cnN0U3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5idXJzdFNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eSArPSAyNjAgKiBkdDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuYnVyc3RTcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnZpZXdTdGF0ZS5waGFzZSA9PT0gJ3R1bm5lbCcgfHwgdGhpcy52aWV3U3RhdGUucGhhc2UgPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy51cGRhdGVUdW5uZWxQYXJ0aWNsZXMoZHQpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdW5uZWxQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVmZiA9IHRoaXMudmlld1N0YXRlLnJlc3VsdC5lZmZpY2llbmN5O1xuICAgIGNvbnN0IGlkID0gdGhpcy52aWV3U3RhdGUubWlzc2lvbklkO1xuXG4gICAgaWYgKGlkID09PSAndHJhaW4nIHx8IGlkID09PSAnc2hpcCcpIHtcbiAgICAgIGNvbnN0IHNwZWVkTXVsdCA9IGlkID09PSAndHJhaW4nID8gMC42NSArIGVmZiAqIDAuNTUgOiAwLjM1ICsgZWZmICogMC40NTtcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmZsb3dQYXJ0aWNsZXMpIHtcbiAgICAgICAgcC54IC09IHAudnggKiBzcGVlZE11bHQgKiBkdDtcbiAgICAgICAgaWYgKHAueCA8IDApIHtcbiAgICAgICAgICBwLnggKz0gMTtcbiAgICAgICAgICBwLnBoYXNlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gJ3Rvd2VyJykge1xuICAgICAgY29uc3QgcmlzZVNwZWVkID0gMC4xNiArIGVmZiAqIDAuNTU7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5mbG93UGFydGljbGVzKSB7XG4gICAgICAgIHAueSAtPSByaXNlU3BlZWQgKiAoMC43ICsgcC52eCkgKiBkdDtcbiAgICAgICAgaWYgKHAueSA8IDApIHtcbiAgICAgICAgICBwLnkgKz0gMTtcbiAgICAgICAgICBwLnggPSAwLjMyICsgTWF0aC5yYW5kb20oKSAqIDAuMzY7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGlkID09PSAnc29sYXInKSB7XG4gICAgICBjb25zdCB0aWx0Tm9ybSA9ICh0aGlzLnZpZXdTdGF0ZS5wYXJhbTIgLSA1KSAvIDU1O1xuICAgICAgZm9yIChjb25zdCBkcm9wIG9mIHRoaXMucmFpbkRyb3BzKSB7XG4gICAgICAgIGlmICghZHJvcC5vblBhbmVsKSB7XG4gICAgICAgICAgZHJvcC55ICs9IGRyb3AudnkgKiBkdCAqIDEuMjU7XG4gICAgICAgICAgaWYgKGRyb3AueSA+PSAwLjQyKSB7XG4gICAgICAgICAgICBkcm9wLm9uUGFuZWwgPSB0cnVlO1xuICAgICAgICAgICAgZHJvcC51ID0gTWF0aC5tYXgoMC4wNSwgTWF0aC5taW4oMC44NSwgKGRyb3AueCAtIDAuMjUpIC8gMC41KSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJvbGxpbmcgc3BlZWQgZGVwZW5kcyBvbiBoeWRyb3Bob2JpY2l0eSAoZWZmKSBhbmQgdGlsdCBhbmdsZVxuICAgICAgICAgIGNvbnN0IHJvbGxTcGVlZCA9ICgwLjEyICsgZWZmICogMC44NSkgKiAoMC4zNSArIHRpbHROb3JtICogMS4yKTtcbiAgICAgICAgICBkcm9wLnUgKz0gcm9sbFNwZWVkICogZHQ7XG4gICAgICAgICAgLy8gU3dlZXAgZHVzdCBzcGVja3MgaWYgaHlkcm9waG9iaWMgZW5vdWdoXG4gICAgICAgICAgaWYgKGVmZiA+IDAuNTUpIHtcbiAgICAgICAgICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmR1c3RTcGVja3MpIHtcbiAgICAgICAgICAgICAgaWYgKGQuYWN0aXZlICYmIE1hdGguYWJzKGQudSAtIGRyb3AudSkgPCAwLjA2KSB7XG4gICAgICAgICAgICAgICAgZC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoZHJvcC51ID4gMS4wOCkge1xuICAgICAgICAgICAgZHJvcC5vblBhbmVsID0gZmFsc2U7XG4gICAgICAgICAgICBkcm9wLnkgPSAtMC4xIC0gTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgICAgICAgIGRyb3AueCA9IDAuMjYgKyBNYXRoLnJhbmRvbSgpICogMC40NDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIC8vIFNsb3dseSByZS1kZXBvc2l0IGR1c3QgaWYgZWZmaWNpZW5jeSBpcyBsb3cgc28gc3R1ZGVudHMgc2VlIGJ1aWxkdXAgdnMgY2xlYW5pbmdcbiAgICAgIGNvbnN0IHRhcmdldENsZWFuUmF0aW8gPSBlZmY7XG4gICAgICBjb25zdCBhY3RpdmVDb3VudCA9IHRoaXMuZHVzdFNwZWNrcy5maWx0ZXIoKGQpID0+IGQuYWN0aXZlKS5sZW5ndGg7XG4gICAgICBjb25zdCBkZXNpcmVkQWN0aXZlID0gTWF0aC5yb3VuZCgoMSAtIHRhcmdldENsZWFuUmF0aW8pICogdGhpcy5kdXN0U3BlY2tzLmxlbmd0aCk7XG4gICAgICBpZiAoYWN0aXZlQ291bnQgPCBkZXNpcmVkQWN0aXZlICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDQpIHtcbiAgICAgICAgY29uc3QgaW5hY3RpdmUgPSB0aGlzLmR1c3RTcGVja3MuZmluZCgoZCkgPT4gIWQuYWN0aXZlKTtcbiAgICAgICAgaWYgKGluYWN0aXZlKSBpbmFjdGl2ZS5hY3RpdmUgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChhY3RpdmVDb3VudCA+IGRlc2lyZWRBY3RpdmUgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogNikge1xuICAgICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmR1c3RTcGVja3MuZmluZCgoZCkgPT4gZC5hY3RpdmUpO1xuICAgICAgICBpZiAoYWN0aXZlKSBhY3RpdmUuYWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBmeCA9IHRoaXMuZnhHcmFwaGljcztcbiAgICBjb25zdCBvdiA9IHRoaXMub3ZlcmxheUdyYXBoaWNzO1xuICAgIGlmICghZnggfHwgIW92KSByZXR1cm47XG5cbiAgICBmeC5jbGVhcigpO1xuICAgIG92LmNsZWFyKCk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBpZiAodGhpcy52aWV3U3RhdGUucGhhc2UgPT09ICd0aXRsZScgfHwgdGhpcy52aWV3U3RhdGUucGhhc2UgPT09ICdtYXRjaCcpIHtcbiAgICAgIC8vIFN1YnRsZSBhbmltYXRlZCBibHVlcHJpbnQgc3RyZWFtbGluZXMgZ2xpZGluZyBhY3Jvc3MgdGhlIHN0dWRpbyBiYWNrZ3JvdW5kXG4gICAgICBmeC5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuMjQpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYmFzZVkgPSBoICogKDAuMTYgKyBpICogMC4xNCk7XG4gICAgICAgIGZ4LmJlZ2luUGF0aCgpO1xuICAgICAgICBmb3IgKGxldCBzeCA9IDA7IHN4IDw9IHc7IHN4ICs9IDM2KSB7XG4gICAgICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHN4ICogMC4wMDggLSB0aGlzLnNpbVRpbWUgKiAxLjggKyBpICogMS4xKSAqIDE0O1xuICAgICAgICAgIGlmIChzeCA9PT0gMCkgZngubW92ZVRvKHN4LCBiYXNlWSArIHdhdmUpO1xuICAgICAgICAgIGVsc2UgZngubGluZVRvKHN4LCBiYXNlWSArIHdhdmUpO1xuICAgICAgICB9XG4gICAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMudmlld1N0YXRlLnBoYXNlID09PSAndHVubmVsJyB8fCB0aGlzLnZpZXdTdGF0ZS5waGFzZSA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnJlbmRlclR1bm5lbENoYW1iZXIoZngsIG92KTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgY2VsZWJyYXRpb24gc3BhcmtzIG9uIHRvcFxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmJ1cnN0U3BhcmtzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgb3YuZmlsbFN0eWxlKHMuY29sb3IsIGFscGhhKTtcbiAgICAgIG92LmZpbGxDaXJjbGUocy54LCBzLnksIHMuc2l6ZSAqIGFscGhhICsgMSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdW5uZWxDaGFtYmVyKFxuICAgIGZ4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgb3Y6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLnN0YWdlUmVjdDtcbiAgICBjb25zdCBlZmYgPSB0aGlzLnZpZXdTdGF0ZS5yZXN1bHQuZWZmaWNpZW5jeTtcbiAgICBjb25zdCBpblRhcmdldCA9IHRoaXMudmlld1N0YXRlLnJlc3VsdC5hbGxJblRhcmdldDtcbiAgICBjb25zdCBpZCA9IHRoaXMudmlld1N0YXRlLm1pc3Npb25JZDtcblxuICAgIC8vIENoYW1iZXIgYmFja2Ryb3AgcGxhdGVcbiAgICBjb25zdCBiZ0hleCA9XG4gICAgICBpZCA9PT0gJ3NoaXAnID8gMHgwODJmNDkgOiBpZCA9PT0gJ3Rvd2VyJyA/IDB4MGYyOTQyIDogaWQgPT09ICdzb2xhcicgPyAweDBjMmQ0OCA6IDB4MGIyNDQ3O1xuICAgIGZ4LmZpbGxTdHlsZShiZ0hleCwgMC44Nik7XG4gICAgZnguZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIDE2KTtcblxuICAgIC8vIEZpbmUgYmx1ZXByaW50IGdyaWQgaW5zaWRlIGNoYW1iZXJcbiAgICBmeC5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuMTMpO1xuICAgIGNvbnN0IHN0ZXAgPSAzMjtcbiAgICBmb3IgKGxldCBneCA9IHggKyBzdGVwOyBneCA8IHggKyB3OyBneCArPSBzdGVwKSB7XG4gICAgICBmeC5saW5lQmV0d2VlbihneCwgeSArIDYsIGd4LCB5ICsgaCAtIDYpO1xuICAgIH1cbiAgICBmb3IgKGxldCBneSA9IHkgKyBzdGVwOyBneSA8IHkgKyBoOyBneSArPSBzdGVwKSB7XG4gICAgICBmeC5saW5lQmV0d2Vlbih4ICsgNiwgZ3ksIHggKyB3IC0gNiwgZ3kpO1xuICAgIH1cblxuICAgIC8vIENoYW1iZXIgZnJhbWUgYm9yZGVyIChnbG93cyBlbWVyYWxkIHdoZW4gaW4gdGFyZ2V0IHpvbmUpXG4gICAgb3YubGluZVN0eWxlKDMsIGluVGFyZ2V0ID8gMHgzNGQzOTkgOiAweDM4YmRmOCwgMC45Mik7XG4gICAgb3Yuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMTYpO1xuXG4gICAgLy8gQmlvbG9naWNhbCByZWZlcmVuY2UgZnJhbWUgaW4gdG9wLWxlZnRcbiAgICBjb25zdCByZWZCb3ggPSBNYXRoLm1pbih3ICogMC4xNCwgaCAqIDAuMjgsIDkyKSArIDE0O1xuICAgIGZ4LmZpbGxTdHlsZSgweDE1NDM3YSwgMC44NSk7XG4gICAgZnguZmlsbFJvdW5kZWRSZWN0KHggKyA4LCB5ICsgOCwgcmVmQm94LCByZWZCb3gsIDEwKTtcbiAgICBvdi5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC43KTtcbiAgICBvdi5zdHJva2VSb3VuZGVkUmVjdCh4ICsgOCwgeSArIDgsIHJlZkJveCwgcmVmQm94LCAxMCk7XG5cbiAgICBpZiAoaWQgPT09ICd0cmFpbicpIHtcbiAgICAgIHRoaXMucmVuZGVyV2luZFR1bm5lbChmeCwgb3YsIGVmZik7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gJ3NoaXAnKSB7XG4gICAgICB0aGlzLnJlbmRlcldhdGVyVHVubmVsKGZ4LCBvdiwgZWZmKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAndG93ZXInKSB7XG4gICAgICB0aGlzLnJlbmRlclRoZXJtYWxMYWIoZngsIG92LCBlZmYpO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICdzb2xhcicpIHtcbiAgICAgIHRoaXMucmVuZGVyUmFpbkxhYihmeCwgb3YsIGVmZik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXaW5kVHVubmVsKFxuICAgIGZ4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgb3Y6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBlZmY6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLnN0YWdlUmVjdDtcbiAgICBjb25zdCBwcm90byA9IHRoaXMudHVubmVsUHJvdG9TcHJpdGU7XG4gICAgaWYgKCFwcm90bykgcmV0dXJuO1xuXG4gICAgLy8gVHJhY2sgcmFpbCB1bmRlciBidWxsZXQgdHJhaW5cbiAgICBjb25zdCByYWlsWSA9IHByb3RvLnkgKyBwcm90by5kaXNwbGF5SGVpZ2h0ICogMC40NztcbiAgICBmeC5saW5lU3R5bGUoNCwgMHg2NDc0OGIsIDAuOSk7XG4gICAgZngubGluZUJldHdlZW4oeCArIDE0LCByYWlsWSwgeCArIHcgLSAxNCwgcmFpbFkpO1xuICAgIGZ4LmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC41NSk7XG4gICAgZngubGluZUJldHdlZW4oeCArIDE0LCByYWlsWSArIDUsIHggKyB3IC0gMTQsIHJhaWxZICsgNSk7XG5cbiAgICAvLyBEeW5hbWljIGJsdWVwcmludCBub3NlIGNvbmUgZXh0ZW5kaW5nIGZyb20gdHJhaW4gZnJvbnRcbiAgICBjb25zdCBub3NlQmFzZVggPSBwcm90by54ICsgcHJvdG8uZGlzcGxheVdpZHRoICogMC4zNDtcbiAgICBjb25zdCBub3NlVG9wWSA9IHByb3RvLnkgLSBwcm90by5kaXNwbGF5SGVpZ2h0ICogMC4zNDtcbiAgICBjb25zdCBub3NlQm90WSA9IHByb3RvLnkgKyBwcm90by5kaXNwbGF5SGVpZ2h0ICogMC4zODtcbiAgICBjb25zdCBsZW5Ob3JtID0gKHRoaXMudmlld1N0YXRlLnBhcmFtMSAtIDIpIC8gMTQ7IC8vIDAuLjFcbiAgICBjb25zdCBhbmdOb3JtID0gKHRoaXMudmlld1N0YXRlLnBhcmFtMiAtIDEwKSAvIDQ1OyAvLyAwIChzaGFycCkgLi4gMSAoYmx1bnQpXG5cbiAgICBjb25zdCBjb25lTGVuUHggPSAoMjQgKyBsZW5Ob3JtICogTWF0aC5taW4oMTMwLCB3ICogMC4yMikpO1xuICAgIGNvbnN0IHRpcFggPSBNYXRoLm1pbih4ICsgdyAtIDI0LCBub3NlQmFzZVggKyBjb25lTGVuUHgpO1xuICAgIGNvbnN0IHRpcFkgPSBub3NlQm90WSAtIChub3NlQm90WSAtIG5vc2VUb3BZKSAqICgwLjE4ICsgYW5nTm9ybSAqIDAuMzUpO1xuXG4gICAgb3YuZmlsbFN0eWxlKGVmZiA+IDAuNzIgPyAweDM0ZDM5OSA6IDB4MzhiZGY4LCAwLjI2KTtcbiAgICBvdi5saW5lU3R5bGUoMi41LCBlZmYgPiAwLjcyID8gMHgzNGQzOTkgOiAweDdkZDNmYywgMC45NSk7XG4gICAgb3YuYmVnaW5QYXRoKCk7XG4gICAgb3YubW92ZVRvKG5vc2VCYXNlWCwgbm9zZVRvcFkpO1xuICAgIG92LmxpbmVUbyh0aXBYLCB0aXBZKTtcbiAgICBvdi5saW5lVG8obm9zZUJhc2VYLCBub3NlQm90WSk7XG4gICAgb3YuY2xvc2VQYXRoKCk7XG4gICAgb3YuZmlsbFBhdGgoKTtcbiAgICBvdi5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBTaG9ja3dhdmUgcHJlc3N1cmUgcmluZ3MgYWhlYWQgb2Ygbm9zZSB3aGVuIG5vaXNlL2RyYWcgaXMgaGlnaFxuICAgIGNvbnN0IHNob2NrSW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgMSAtIGVmZiAqIDEuMTUpO1xuICAgIGlmIChzaG9ja0ludGVuc2l0eSA+IDAuMDYpIHtcbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgMzsgcisrKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gKHRoaXMuc2hvY2t3YXZlUGhhc2UgKyByICogMC45KSAlIDIuNztcbiAgICAgICAgY29uc3QgcmFkID0gMTQgKyBwdWxzZSAqICg0MiArIHNob2NrSW50ZW5zaXR5ICogNDQpO1xuICAgICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsICgxIC0gcHVsc2UgLyAyLjcpICogc2hvY2tJbnRlbnNpdHkgKiAwLjkpO1xuICAgICAgICBvdi5saW5lU3R5bGUoMy41LCBzaG9ja0ludGVuc2l0eSA+IDAuNDUgPyAweGVmNDQ0NCA6IDB4ZjU5ZTBiLCBhbHBoYSk7XG4gICAgICAgIG92LmJlZ2luUGF0aCgpO1xuICAgICAgICBvdi5hcmModGlwWCArIDYsIHRpcFksIHJhZCwgLU1hdGguUEkgKiAwLjQyLCBNYXRoLlBJICogMC40MiwgZmFsc2UpO1xuICAgICAgICBvdi5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZWQgd2luZC1zcGVlZCBzdHJlYW1saW5lc1xuICAgIGNvbnN0IHN0cmVhbUNvbG9yID0gZWZmID4gMC43NCA/IDB4MzRkMzk5IDogZWZmID4gMC40OCA/IDB4MzhiZGY4IDogMHhmYmJmMjQ7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuZmxvd1BhcnRpY2xlcykge1xuICAgICAgY29uc3QgcHggPSB4ICsgMTIgKyBwLnggKiAodyAtIDI0KTtcbiAgICAgIGxldCBweSA9IHkgKyAxOCArIHAubGFuZSAqIChoIC0gMzYpO1xuICAgICAgLy8gRGVmbGVjdCBzbW9vdGhseSBhcm91bmQgbm9zZS90cmFpbiBib2R5XG4gICAgICBjb25zdCBkeCA9IHB4IC0gdGlwWDtcbiAgICAgIGNvbnN0IGR5ID0gcHkgLSBwcm90by55O1xuICAgICAgaWYgKGR4IDwgNTAgJiYgZHggPiAtcHJvdG8uZGlzcGxheVdpZHRoICogMC43NSAmJiBNYXRoLmFicyhkeSkgPCBwcm90by5kaXNwbGF5SGVpZ2h0ICogMC44NSkge1xuICAgICAgICBjb25zdCBwdXNoID0gKDEgLSBNYXRoLmFicyhkeSkgLyAocHJvdG8uZGlzcGxheUhlaWdodCAqIDAuODUpKSAqIChwcm90by5kaXNwbGF5SGVpZ2h0ICogMC41NSk7XG4gICAgICAgIHB5ICs9IGR5IDwgMCA/IC1wdXNoIDogcHVzaCAqIDAuNDU7XG4gICAgICB9XG4gICAgICAvLyBBZGQgdHVyYnVsZW50IGZsdXR0ZXIgd2hlbiBlZmZpY2llbmN5IGlzIGxvd1xuICAgICAgY29uc3QgdHVyYiA9ICgxIC0gZWZmKSAqIDE0ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTAgKyBwLnBoYXNlICsgcHggKiAwLjA1KTtcbiAgICAgIGNvbnN0IGxpbmVMZW4gPSAyMiArIGVmZiAqIDM4O1xuICAgICAgb3YubGluZVN0eWxlKHAuc2l6ZSAqIDAuODUsIHN0cmVhbUNvbG9yLCAwLjY1KTtcbiAgICAgIG92LmxpbmVCZXR3ZWVuKHB4LCBweSArIHR1cmIsIHB4ICsgbGluZUxlbiwgcHkgKyB0dXJiICogMC42KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldhdGVyVHVubmVsKFxuICAgIGZ4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgb3Y6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBlZmY6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLnN0YWdlUmVjdDtcbiAgICBjb25zdCBwcm90byA9IHRoaXMudHVubmVsUHJvdG9TcHJpdGU7XG4gICAgaWYgKCFwcm90bykgcmV0dXJuO1xuXG4gICAgLy8gV2F0ZXJsaW5lIHN1cmZhY2Ugc2hpbW1lclxuICAgIGNvbnN0IHdhdGVyWSA9IHByb3RvLnkgKyBwcm90by5kaXNwbGF5SGVpZ2h0ICogMC4xMjtcbiAgICBmeC5maWxsU3R5bGUoMHgwMjg0YzcsIDAuMjQpO1xuICAgIGZ4LmZpbGxSZWN0KHggKyA0LCB3YXRlclksIHcgLSA4LCB5ICsgaCAtIHdhdGVyWSAtIDQpO1xuICAgIG92LmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC42NSk7XG4gICAgb3YubGluZUJldHdlZW4oeCArIDEwLCB3YXRlclksIHggKyB3IC0gMTAsIHdhdGVyWSk7XG5cbiAgICAvLyBBbmltYXRlZCBsYW1pbmFyIHZzIHR1cmJ1bGVudCB3YXRlciBzdHJlYW1saW5lc1xuICAgIGNvbnN0IGZsb3dDb2wgPSBlZmYgPiAwLjc0ID8gMHgzNGQzOTkgOiBlZmYgPiAwLjQ4ID8gMHgzOGJkZjggOiAweGY5NzMxNjtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5mbG93UGFydGljbGVzKSB7XG4gICAgICBjb25zdCBweCA9IHggKyAxMiArIHAueCAqICh3IC0gMjQpO1xuICAgICAgY29uc3QgcHkgPSB3YXRlclkgKyAxMCArIHAubGFuZSAqIE1hdGgubWF4KDI0LCB5ICsgaCAtIHdhdGVyWSAtIDIyKTtcbiAgICAgIGNvbnN0IHN3aXJsQW1wID0gKDEgLSBlZmYpICogMTg7XG4gICAgICBjb25zdCBkeSA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDggKyBwLnBoYXNlICsgcHggKiAwLjA0KSAqIHN3aXJsQW1wO1xuICAgICAgY29uc3Qgc2VnTGVuID0gMjAgKyBlZmYgKiAzNjtcbiAgICAgIG92LmxpbmVTdHlsZSgyLjIsIGZsb3dDb2wsIDAuNzIpO1xuICAgICAgb3YubGluZUJldHdlZW4ocHgsIHB5ICsgZHksIHB4ICsgc2VnTGVuLCBweSAtIGR5ICogMC40KTtcblxuICAgICAgLy8gRHJhdyB0dXJidWxlbnQgdm9ydGV4IGVkZGllcyB3aGVuIGRyYWcgaXMgaGlnaFxuICAgICAgaWYgKGVmZiA8IDAuNjIgJiYgcC5sYW5lID4gMC4yNSAmJiBwLmxhbmUgPCAwLjc1ICYmIHAuc2l6ZSA+IDMpIHtcbiAgICAgICAgb3YubGluZVN0eWxlKDEuNiwgMHhmOTczMTYsICgwLjY1IC0gZWZmKSAqIDAuOSk7XG4gICAgICAgIG92LnN0cm9rZUNpcmNsZShweCwgcHkgKyBkeSwgNiArICgxIC0gZWZmKSAqIDcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE1hZ25pZmllZCBTaGFyay1Ta2luIFJpYmxldCBNaWNyb3Njb3BlIEluc2V0ICh0b3AtcmlnaHQgb2YgY2hhbWJlcilcbiAgICBjb25zdCBpbnNldFIgPSBNYXRoLm1pbig0NiwgaCAqIDAuMjIpO1xuICAgIGNvbnN0IGl4ID0geCArIHcgLSBpbnNldFIgLSAxNjtcbiAgICBjb25zdCBpeSA9IHkgKyBpbnNldFIgKyAxNDtcbiAgICBvdi5maWxsU3R5bGUoMHgwODJmNDksIDAuOTIpO1xuICAgIG92LmZpbGxDaXJjbGUoaXgsIGl5LCBpbnNldFIpO1xuICAgIG92LmxpbmVTdHlsZSgyLjUsIGVmZiA+IDAuNzIgPyAweDM0ZDM5OSA6IDB4MzhiZGY4LCAwLjk1KTtcbiAgICBvdi5zdHJva2VDaXJjbGUoaXgsIGl5LCBpbnNldFIpO1xuXG4gICAgLy8gRHJhdyBkeW5hbWljIFYtcmlibGV0IGNyb3NzLXNlY3Rpb24gYmFzZWQgb24gcGFyYW0xIChzcGFjaW5nKSAmIHBhcmFtMiAoZGVwdGgpXG4gICAgY29uc3Qgc3BOb3JtID0gKHRoaXMudmlld1N0YXRlLnBhcmFtMSAtIDIwKSAvIDE2MDsgLy8gMC4uMVxuICAgIGNvbnN0IGRwTm9ybSA9ICh0aGlzLnZpZXdTdGF0ZS5wYXJhbTIgLSAxMCkgLyA5MDsgLy8gMC4uMVxuICAgIGNvbnN0IHRvb3RoVyA9IDggKyBzcE5vcm0gKiAxNjtcbiAgICBjb25zdCB0b290aEggPSA2ICsgZHBOb3JtICogMjA7XG4gICAgY29uc3QgYmFzZVkgPSBpeSArIGluc2V0UiAqIDAuMzI7XG4gICAgb3YubGluZVN0eWxlKDIuMiwgZWZmID4gMC43MiA/IDB4MzRkMzk5IDogMHg3ZGQzZmMsIDAuOTUpO1xuICAgIG92LmJlZ2luUGF0aCgpO1xuICAgIGxldCBzdGFydGVkID0gZmFsc2U7XG4gICAgZm9yIChsZXQgdHggPSBpeCAtIGluc2V0UiAqIDAuNzI7IHR4IDw9IGl4ICsgaW5zZXRSICogMC43MjsgdHggKz0gdG9vdGhXKSB7XG4gICAgICBpZiAoIXN0YXJ0ZWQpIHtcbiAgICAgICAgb3YubW92ZVRvKHR4LCBiYXNlWSk7XG4gICAgICAgIHN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgb3YubGluZVRvKHR4LCBiYXNlWSk7XG4gICAgICB9XG4gICAgICBvdi5saW5lVG8odHggKyB0b290aFcgKiAwLjUsIGJhc2VZIC0gdG9vdGhIKTtcbiAgICAgIG92LmxpbmVUbyh0eCArIHRvb3RoVywgYmFzZVkpO1xuICAgIH1cbiAgICBvdi5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRoZXJtYWxMYWIoXG4gICAgZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBvdjogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGVmZjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHksIHcsIGggfSA9IHRoaXMuc3RhZ2VSZWN0O1xuICAgIGNvbnN0IHByb3RvID0gdGhpcy50dW5uZWxQcm90b1Nwcml0ZTtcbiAgICBpZiAoIXByb3RvKSByZXR1cm47XG5cbiAgICAvLyBHcm91bmQgbGluZVxuICAgIGNvbnN0IGdyb3VuZFkgPSB5ICsgaCAtIDEwO1xuICAgIGZ4LmxpbmVTdHlsZSgzLCAweDY0NzQ4YiwgMC45KTtcbiAgICBmeC5saW5lQmV0d2Vlbih4ICsgMTIsIGdyb3VuZFksIHggKyB3IC0gMTIsIGdyb3VuZFkpO1xuXG4gICAgLy8gRHluYW1pYyBSb29mdG9wIENoaW1uZXkgRXh0ZW5zaW9uIGJhc2VkIG9uIHBhcmFtMiAoNC4uMjQgbSlcbiAgICBjb25zdCBjaGltTm9ybSA9ICh0aGlzLnZpZXdTdGF0ZS5wYXJhbTIgLSA0KSAvIDIwO1xuICAgIGNvbnN0IGNoaW1IID0gMTIgKyBjaGltTm9ybSAqIE1hdGgubWluKDYyLCBoICogMC4yNCk7XG4gICAgY29uc3QgY2hpbVcgPSBNYXRoLm1heCgyNCwgcHJvdG8uZGlzcGxheVdpZHRoICogMC4zNCk7XG4gICAgY29uc3Qgcm9vZlkgPSBwcm90by55IC0gcHJvdG8uZGlzcGxheUhlaWdodCAqIDAuMjU7XG4gICAgb3YuZmlsbFN0eWxlKDB4MWUzYTVmLCAwLjkpO1xuICAgIG92LmxpbmVTdHlsZSgyLjUsIGVmZiA+IDAuNyA/IDB4MzRkMzk5IDogMHgzOGJkZjgsIDAuOTUpO1xuICAgIG92LmZpbGxSZWN0KHByb3RvLnggLSBjaGltVyAqIDAuNSwgcm9vZlkgLSBjaGltSCwgY2hpbVcsIGNoaW1IICsgNik7XG4gICAgb3Yuc3Ryb2tlUmVjdChwcm90by54IC0gY2hpbVcgKiAwLjUsIHJvb2ZZIC0gY2hpbUgsIGNoaW1XLCBjaGltSCArIDYpO1xuXG4gICAgLy8gRHluYW1pYyBMb3dlciBJbnRha2UgVmVudHMgYmFzZWQgb24gcGFyYW0xICgxMC4uOTAlKVxuICAgIGNvbnN0IHZlbnROb3JtID0gKHRoaXMudmlld1N0YXRlLnBhcmFtMSAtIDEwKSAvIDgwO1xuICAgIGNvbnN0IHZlbnRIID0gMTAgKyB2ZW50Tm9ybSAqIDI4O1xuICAgIGNvbnN0IHZlbnRZID0gZ3JvdW5kWSAtIHZlbnRIIC0gNjtcbiAgICBjb25zdCBsZWZ0VmVudFggPSBwcm90by54IC0gcHJvdG8uZGlzcGxheVdpZHRoICogMC41NDtcbiAgICBjb25zdCByaWdodFZlbnRYID0gcHJvdG8ueCArIHByb3RvLmRpc3BsYXlXaWR0aCAqIDAuNTQ7XG4gICAgb3YuZmlsbFN0eWxlKDB4MzhiZGY4LCAwLjQ1ICsgdmVudE5vcm0gKiAwLjQpO1xuICAgIG92LmZpbGxSb3VuZGVkUmVjdChsZWZ0VmVudFggLSAxMCwgdmVudFksIDE4LCB2ZW50SCwgNCk7XG4gICAgb3YuZmlsbFJvdW5kZWRSZWN0KHJpZ2h0VmVudFggLSA4LCB2ZW50WSwgMTgsIHZlbnRILCA0KTtcblxuICAgIC8vIFJpc2luZyBDb252ZWN0aW9uIEFpcmZsb3cgUGx1bWVzIChjb29sIGN5YW4gZW50ZXJpbmcgYm90dG9tLCB3YXJtIGFtYmVyIHJpc2luZyBvdXQgY2hpbW5leSEpXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuZmxvd1BhcnRpY2xlcykge1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSAxIC0gcC55OyAvLyAwIGF0IGJvdHRvbSwgMSBhdCB0b3BcbiAgICAgIGNvbnN0IHB4ID0gcHJvdG8ueCArIChwLnggLSAwLjUpICogcHJvdG8uZGlzcGxheVdpZHRoICogKDEuMiAtIHByb2dyZXNzICogMC43NSk7XG4gICAgICBjb25zdCBweSA9IGdyb3VuZFkgLSBwcm9ncmVzcyAqIChwcm90by5kaXNwbGF5SGVpZ2h0ICsgY2hpbUggKyAxOCk7XG4gICAgICBpZiAocHkgPCB5ICsgOCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGlzQ29vbEludGFrZSA9IHByb2dyZXNzIDwgMC4yODtcbiAgICAgIGNvbnN0IGNvbCA9IGlzQ29vbEludGFrZVxuICAgICAgICA/IDB4MzhiZGY4XG4gICAgICAgIDogZWZmID4gMC43XG4gICAgICAgICAgPyAweDM0ZDM5OVxuICAgICAgICAgIDogZWZmID4gMC40NVxuICAgICAgICAgICAgPyAweGZiYmYyNFxuICAgICAgICAgICAgOiAweGVmNDQ0NDtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA0ICsgcC5waGFzZSArIHByb2dyZXNzICogNikgKiA4O1xuICAgICAgb3YubGluZVN0eWxlKDIuNCwgY29sLCAwLjc1KTtcbiAgICAgIG92LmxpbmVCZXR3ZWVuKHB4ICsgc3dheSwgcHkgKyAxMiwgcHggKyBzd2F5ICogMC41LCBweSAtIDYpO1xuICAgICAgb3YuZmlsbFN0eWxlKGNvbCwgMC44NSk7XG4gICAgICBvdi5maWxsQ2lyY2xlKHB4ICsgc3dheSAqIDAuNSwgcHkgLSA2LCAyLjQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUmFpbkxhYihcbiAgICBmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIG92OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgZWZmOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHsgeCwgeSwgdywgaCB9ID0gdGhpcy5zdGFnZVJlY3Q7XG4gICAgY29uc3QgcHJvdG8gPSB0aGlzLnR1bm5lbFByb3RvU3ByaXRlO1xuICAgIGlmICghcHJvdG8pIHJldHVybjtcblxuICAgIC8vIExpdmUgdGlsdCBhbmdsZVxuICAgIGNvbnN0IHRpbHRSYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCh0aGlzLnZpZXdTdGF0ZS5wYXJhbTIgLSAyMik7XG4gICAgcHJvdG8uc2V0Um90YXRpb24odGlsdFJhZCk7XG5cbiAgICAvLyBHb2xkZW4gc29sYXIgYmVhbXMgYnJpZ2h0ZW5pbmcgYXMgcGFuZWwgZ2V0cyBjbGVhbmVyIVxuICAgIGNvbnN0IHN1bkFscGhhID0gMC4wOCArIGVmZiAqIDAuMjQ7XG4gICAgZnguZmlsbFN0eWxlKDB4ZmJiZjI0LCBzdW5BbHBoYSk7XG4gICAgZnguZmlsbFRyaWFuZ2xlKHggKyB3IC0gMTgsIHkgKyAxMCwgcHJvdG8ueCAtIHByb3RvLmRpc3BsYXlXaWR0aCAqIDAuMzUsIHByb3RvLnksIHByb3RvLnggKyBwcm90by5kaXNwbGF5V2lkdGggKiAwLjQsIHByb3RvLnkpO1xuXG4gICAgLy8gQ29tcHV0ZSBwYW5lbCB0b3Atc3VyZmFjZSBzZWdtZW50IGluIHdvcmxkIGNvb3JkcyBmb3IgZHVzdCAmIHJvbGxpbmcgYmVhZHNcbiAgICBjb25zdCBoYWxmU3BhbiA9IHByb3RvLmRpc3BsYXlXaWR0aCAqIDAuMzg7XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3ModGlsdFJhZCk7XG4gICAgY29uc3Qgc2luID0gTWF0aC5zaW4odGlsdFJhZCk7XG4gICAgY29uc3Qgc3VyZk9mZlkgPSAtcHJvdG8uZGlzcGxheUhlaWdodCAqIDAuMjQ7XG4gICAgY29uc3QgcFN0YXJ0WCA9IHByb3RvLnggLSBoYWxmU3BhbiAqIGNvcyAtIHN1cmZPZmZZICogc2luO1xuICAgIGNvbnN0IHBTdGFydFkgPSBwcm90by55IC0gaGFsZlNwYW4gKiBzaW4gKyBzdXJmT2ZmWSAqIGNvcztcbiAgICBjb25zdCBwRW5kWCA9IHByb3RvLnggKyBoYWxmU3BhbiAqIGNvcyAtIHN1cmZPZmZZICogc2luO1xuICAgIGNvbnN0IHBFbmRZID0gcHJvdG8ueSArIGhhbGZTcGFuICogc2luICsgc3VyZk9mZlkgKiBjb3M7XG5cbiAgICAvLyBEdXN0IHNwZWNrcyBjbGluZ2luZyB0byBwYW5lbCBzdXJmYWNlXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHVzdFNwZWNrcykge1xuICAgICAgaWYgKCFkLmFjdGl2ZSkgY29udGludWU7XG4gICAgICBjb25zdCBkeCA9IFBoYXNlci5NYXRoLkxpbmVhcihwU3RhcnRYLCBwRW5kWCwgZC51KTtcbiAgICAgIGNvbnN0IGR5ID0gUGhhc2VyLk1hdGguTGluZWFyKHBTdGFydFksIHBFbmRZLCBkLnUpICsgZC52O1xuICAgICAgb3YuZmlsbFN0eWxlKDB4ZDk3NzA2LCAwLjg4KTtcbiAgICAgIG92LmZpbGxDaXJjbGUoZHgsIGR5LCAzLjIpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIHJhaW5kcm9wcyAoZmxhdCBzbXVkZ2VzIHdoZW4gbm90IGh5ZHJvcGhvYmljLCBjcmlzcCByb2xsaW5nIHNwaGVyZXMgd2hlbiBoeWRyb3Bob2JpYyEpXG4gICAgZm9yIChjb25zdCBkcm9wIG9mIHRoaXMucmFpbkRyb3BzKSB7XG4gICAgICBpZiAoIWRyb3Aub25QYW5lbCkge1xuICAgICAgICBjb25zdCByeCA9IHggKyBkcm9wLnggKiB3O1xuICAgICAgICBjb25zdCByeSA9IHkgKyBkcm9wLnkgKiBoO1xuICAgICAgICBpZiAocnkgPiB5ICsgOCAmJiByeSA8IHkgKyBoIC0gOCkge1xuICAgICAgICAgIG92LmxpbmVTdHlsZSgyLCAweDdkZDNmYywgMC43OCk7XG4gICAgICAgICAgb3YubGluZUJldHdlZW4ocngsIHJ5IC0gOSwgcnggKyAyLCByeSArIDMpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBieCA9IFBoYXNlci5NYXRoLkxpbmVhcihwU3RhcnRYLCBwRW5kWCwgZHJvcC51KTtcbiAgICAgICAgY29uc3QgYnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocFN0YXJ0WSwgcEVuZFksIGRyb3AudSkgLSA1O1xuICAgICAgICBpZiAoZWZmID4gMC41NSkge1xuICAgICAgICAgIC8vIENyaXNwIHJvdW5kIGh5ZHJvcGhvYmljIGxvdHVzIGJlYWRcbiAgICAgICAgICBvdi5maWxsU3R5bGUoMHgzOGJkZjgsIDAuOTIpO1xuICAgICAgICAgIG92LmZpbGxDaXJjbGUoYngsIGJ5LCBkcm9wLnJhZGl1cyArIDEuNSk7XG4gICAgICAgICAgb3YuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjg1KTtcbiAgICAgICAgICBvdi5maWxsQ2lyY2xlKGJ4IC0gMS41LCBieSAtIDEuNSwgMS44KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBGbGF0dGVuZWQgd2V0IHB1ZGRsZSBzdHJlYWtcbiAgICAgICAgICBvdi5maWxsU3R5bGUoMHgwZWE1ZTksIDAuNTUpO1xuICAgICAgICAgIG92LmZpbGxFbGxpcHNlKGJ4LCBieSArIDIsIGRyb3AucmFkaXVzICogMy40LCBkcm9wLnJhZGl1cyAqIDEuMSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNYWduaWZpZWQgTG90dXMgTmFuby1CdW1wIFN1cmZhY2UgSW5zZXQgKHRvcC1yaWdodCBvZiBjaGFtYmVyKVxuICAgIGNvbnN0IGluc2V0UiA9IE1hdGgubWluKDQ2LCBoICogMC4yMik7XG4gICAgY29uc3QgaXggPSB4ICsgdyAtIGluc2V0UiAtIDE2O1xuICAgIGNvbnN0IGl5ID0geSArIGluc2V0UiArIDE0O1xuICAgIG92LmZpbGxTdHlsZSgweDBjMmQ0OCwgMC45Mik7XG4gICAgb3YuZmlsbENpcmNsZShpeCwgaXksIGluc2V0Uik7XG4gICAgb3YubGluZVN0eWxlKDIuNSwgZWZmID4gMC43MiA/IDB4MzRkMzk5IDogMHgzOGJkZjgsIDAuOTUpO1xuICAgIG92LnN0cm9rZUNpcmNsZShpeCwgaXksIGluc2V0Uik7XG5cbiAgICBjb25zdCBidW1wTm9ybSA9ICh0aGlzLnZpZXdTdGF0ZS5wYXJhbTEgLSA1MCkgLyA0NTA7XG4gICAgY29uc3Qgc3RlcFB4ID0gNyArIGJ1bXBOb3JtICogMTQ7XG4gICAgY29uc3QgZmxvb3JZID0gaXkgKyBpbnNldFIgKiAwLjM2O1xuICAgIG92LmZpbGxTdHlsZSgweDEwYjk4MSwgMC45KTtcbiAgICBmb3IgKGxldCBieCA9IGl4IC0gaW5zZXRSICogMC42ODsgYnggPD0gaXggKyBpbnNldFIgKiAwLjY4OyBieCArPSBzdGVwUHgpIHtcbiAgICAgIG92LmZpbGxDaXJjbGUoYngsIGZsb29yWSwgMy4yKTtcbiAgICB9XG4gICAgLy8gU2FtcGxlIGRyb3BsZXQgc2l0dGluZyBvbiBuYW5vLWJ1bXBzIChyb3VuZGVyIGF0IGhpZ2ggZWZmaWNpZW5jeSEpXG4gICAgY29uc3QgZHJvcFJ4ID0gMTggLSBlZmYgKiA2O1xuICAgIGNvbnN0IGRyb3BSeSA9IDggKyBlZmYgKiA2O1xuICAgIG92LmZpbGxTdHlsZSgweDM4YmRmOCwgMC44NSk7XG4gICAgb3YuZmlsbEVsbGlwc2UoaXgsIGZsb29yWSAtIGRyb3BSeSAqIDAuODUsIGRyb3BSeCAqIDIsIGRyb3BSeSAqIDIpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQklPX1NQRUNJTUVOUywgQ09OQ0VQVFMsIE1JU1NJT05TIH0gZnJvbSAnLi4vZGF0YS9taXNzaW9ucyc7XG5pbXBvcnQgdHlwZSB7IEJpb0lkLCBMYWJQaGFzZSwgTWlzc2lvbkNvbmZpZywgU2F2ZURhdGEsIFR1bm5lbFJlc3VsdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBMYWJVSUNhbGxiYWNrcyB7XG4gIG9uRW50ZXJMYWI6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0QmlvOiAoYmlvSWQ6IEJpb0lkKSA9PiB2b2lkO1xuICBvblBhcmFtc0NoYW5nZTogKHAxOiBudW1iZXIsIHAyOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uUnVuUGF0ZW50VGVzdDogKCkgPT4gdm9pZDtcbiAgb25OZXh0TWlzc2lvbjogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXlNaXNzaW9uOiAobWlzc2lvbkluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25EaXNtaXNzQ29uY2VwdDogKGNvbmNlcHRJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvblVpQ2xpY2s6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJVSSB7XG4gIHByaXZhdGUgY2I6IExhYlVJQ2FsbGJhY2tzO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRNaXNzaW9uVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLXRhZycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZE1pc3Npb25OYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLW5hbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQYXRlbnRzQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBhdGVudHMtY291bnQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlSWNvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWljb24nKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFN0ZXBQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXBpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRTdGVwVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtYXRjaFBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hdGNoLXBhbmVsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmlvQ2FyZHNDb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmlvLWNhcmRzLWNvbnRhaW5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1hdGNoQm90dGxlbmVja1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hdGNoLWJvdHRsZW5lY2stdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYXRjaFRlY2hJbWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWF0Y2gtdGVjaC1pbWcnKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIG1hdGNoQm90dGxlbmVja0Rlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWF0Y2gtYm90dGxlbmVjay1kZXNjJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWF0Y2hCb3R0bGVuZWNrR29hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXRjaC1ib3R0bGVuZWNrLWdvYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYXRjaEZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hdGNoLWZlZWRiYWNrJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dW5uZWxHYXVnZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHVubmVsLXRvcC1nYXVnZXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYXVnZTFDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLTEtY2FyZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhdWdlMUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLTEtbGFiZWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYXVnZTFWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtMS12YWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYXVnZTFGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLTEtZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhdWdlMVRhcmdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS0xLXRhcmdldCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhdWdlMkNhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtMi1jYXJkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2F1Z2UyTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtMi1sYWJlbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhdWdlMlZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS0yLXZhbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhdWdlMkZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtMi1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2F1Z2UyVGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLTItdGFyZ2V0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dW5uZWxDb250cm9scyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dW5uZWwtY29udHJvbHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXIxTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLTEtbGFiZWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXIxVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci0xLXZhbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlcjEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLTEnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlcjJMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItMi1sYWJlbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlcjJWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLTItdmFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItMicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGF0ZW50VGVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF0ZW50LXRlc3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0dW5uZWxUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHVubmVsLXRpcCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0RXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWV5ZWJyb3cnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRFeGFtcGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZXhhbXBsZScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcGF0ZW50TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGF0ZW50LW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGF0ZW50TW9kYWxJbWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGF0ZW50LW1vZGFsLWltZycpIGFzIEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgcGF0ZW50TW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXRlbnQtbW9kYWwtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXRlbnRNb2RhbFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGF0ZW50LW1vZGFsLXN1bW1hcnknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXRlbnRNb2RhbEZhY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGF0ZW50LW1vZGFsLWZhY3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QYXRlbnROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXRlbnQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY2FiaW5ldE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhYmluZXQtbW9kYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYWJpbmV0R3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWJpbmV0LWdyaWQnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY3VycmVudE1pc3Npb246IE1pc3Npb25Db25maWcgPSBNSVNTSU9OU1swXTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IExhYlVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0TW9kYWxPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpPy5jbGFzc0xpc3QudG9nZ2xlKCdtb2RhbC1vcGVuJywgb3Blbik7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25FbnRlckxhYigpKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdGVudHMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYWJpbmV0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNldE1vZGFsT3Blbih0cnVlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2FiaW5ldC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNhYmluZXRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2V0TW9kYWxPcGVuKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zZXRNb2RhbE9wZW4odHJ1ZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2V0TW9kYWxPcGVuKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGlkID0gdGhpcy5hY3RpdmVDb25jZXB0SWQ7XG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHRJZCA9IG51bGw7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2V0TW9kYWxPcGVuKGZhbHNlKTtcbiAgICAgIGlmIChpZCkgdGhpcy5jYi5vbkRpc21pc3NDb25jZXB0KGlkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyMS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QYXJhbXNDaGFuZ2UocGFyc2VGbG9hdCh0aGlzLnNsaWRlcjEudmFsdWUpLCBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyMi52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXIyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBhcmFtc0NoYW5nZShwYXJzZUZsb2F0KHRoaXMuc2xpZGVyMS52YWx1ZSksIHBhcnNlRmxvYXQodGhpcy5zbGlkZXIyLnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBhdGVudFRlc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUnVuUGF0ZW50VGVzdCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXRlbnQtcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMucGF0ZW50TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNldE1vZGFsT3BlbihmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBhdGVudE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBhdGVudE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zZXRNb2RhbE9wZW4oZmFsc2UpO1xuICAgICAgdGhpcy5jYi5vbk5leHRNaXNzaW9uKCk7XG4gICAgfSk7XG4gIH1cblxuICBzZXRSZWFkeShyZWFkeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSAhcmVhZHk7XG4gIH1cblxuICB1cGRhdGVNdXRlSWNvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUljb24uaW5uZXJIVE1MID0gbXV0ZWQgPyAnJiN4MUY1MDc7JyA6ICcmI3gxRjUwQTsnO1xuICB9XG5cbiAgc2V0UGhhc2UocGhhc2U6IExhYlBoYXNlLCBtaXNzaW9uOiBNaXNzaW9uQ29uZmlnLCBzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudE1pc3Npb24gPSBtaXNzaW9uO1xuICAgIGNvbnN0IGlzVGl0bGUgPSBwaGFzZSA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc01hdGNoID0gcGhhc2UgPT09ICdtYXRjaCc7XG4gICAgY29uc3QgaXNUdW5uZWwgPSBwaGFzZSA9PT0gJ3R1bm5lbCcgfHwgcGhhc2UgPT09ICd2aWN0b3J5JztcblxuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMubWF0Y2hQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNNYXRjaCk7XG4gICAgdGhpcy50dW5uZWxHYXVnZXMuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVHVubmVsKTtcbiAgICB0aGlzLnR1bm5lbENvbnRyb2xzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1R1bm5lbCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLXNwYWNlcicpPy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUdW5uZWwpO1xuXG4gICAgdGhpcy5odWRNaXNzaW9uVGFnLnRleHRDb250ZW50ID0gYE0ke21pc3Npb24uaW5kZXggKyAxfS80YDtcbiAgICB0aGlzLmh1ZE1pc3Npb25OYW1lLnRleHRDb250ZW50ID0gbWlzc2lvbi50aXRsZTtcbiAgICB0aGlzLmh1ZFBhdGVudHNDb3VudC50ZXh0Q29udGVudCA9IGAke3NhdmUuZWFybmVkQmFkZ2VzLmxlbmd0aH0vNGA7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBvbmJvYXJkaW5nIHR1dG9yaWFsIGJhciBkdXJpbmcgTWlzc2lvbiAxIHVudGlsIHR1dG9yaWFsRG9uZVxuICAgIGNvbnN0IHNob3dUdXRvcmlhbCA9ICFpc1RpdGxlICYmICFzYXZlLnR1dG9yaWFsRG9uZSAmJiBtaXNzaW9uLmluZGV4ID09PSAwO1xuICAgIHRoaXMudHV0b3JpYWxCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dUdXRvcmlhbCk7XG4gICAgaWYgKHNob3dUdXRvcmlhbCkge1xuICAgICAgaWYgKGlzTWF0Y2gpIHtcbiAgICAgICAgdGhpcy50dXRTdGVwUGlsbC50ZXh0Q29udGVudCA9ICdTVEVQIDEvMyc7XG4gICAgICAgIHRoaXMudHV0U3RlcFRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdSZWFkIHRoZSBlbmdpbmVlcmluZyBib3R0bGVuZWNrLCB0aGVuIHRhcCB0aGUgbWF0Y2hpbmcgbmF0dXJlIGJsdWVwcmludCEnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50dXRTdGVwUGlsbC50ZXh0Q29udGVudCA9ICdTVEVQIDIvMyc7XG4gICAgICAgIHRoaXMudHV0U3RlcFRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdTbGlkZSB0aGUgY29udHJvbHMgdW50aWwgYm90aCBnYXVnZXMgdHVybiBncmVlbiwgdGhlbiBjbGljayBSdW4gUGF0ZW50IFRlc3QhJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoaXNNYXRjaCkge1xuICAgICAgdGhpcy5yZW5kZXJNYXRjaFBhbmVsKG1pc3Npb24pO1xuICAgIH0gZWxzZSBpZiAoaXNUdW5uZWwpIHtcbiAgICAgIHRoaXMuY29uZmlndXJlU2xpZGVycyhtaXNzaW9uKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclBhdGVudENhYmluZXQoc2F2ZSk7XG4gICAgdGhpcy5yZW5kZXJHbG9zc2FyeShzYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWF0Y2hQYW5lbChtaXNzaW9uOiBNaXNzaW9uQ29uZmlnKTogdm9pZCB7XG4gICAgdGhpcy5tYXRjaEJvdHRsZW5lY2tUaXRsZS50ZXh0Q29udGVudCA9IG1pc3Npb24uYm90dGxlbmVja1RpdGxlO1xuICAgIHRoaXMubWF0Y2hUZWNoSW1nLnNyYyA9IG1pc3Npb24udGVjaFNwcml0ZVBhdGg7XG4gICAgdGhpcy5tYXRjaEJvdHRsZW5lY2tEZXNjLnRleHRDb250ZW50ID0gbWlzc2lvbi5ib3R0bGVuZWNrRGVzYztcbiAgICB0aGlzLm1hdGNoQm90dGxlbmVja0dvYWwudGV4dENvbnRlbnQgPSBtaXNzaW9uLmJvdHRsZW5lY2tHb2FsO1xuICAgIHRoaXMubWF0Y2hGZWVkYmFjay5jbGFzc05hbWUgPSAnbWF0Y2gtZmVlZGJhY2snO1xuICAgIHRoaXMubWF0Y2hGZWVkYmFjay50ZXh0Q29udGVudCA9XG4gICAgICAnVGFwIGEgbmF0dXJlIGJsdWVwcmludCBvbiB0aGUgbGVmdCB0byBtYXRjaCB0aGlzIGNsZWFuLXRlY2ggY2hhbGxlbmdlISc7XG5cbiAgICB0aGlzLmJpb0NhcmRzQ29udGFpbmVyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgYmlvIG9mIEJJT19TUEVDSU1FTlMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYmlvLWNhcmQnO1xuICAgICAgYnRuLmRhdGFzZXQuYmlvSWQgPSBiaW8uaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8aW1nIHNyYz1cIiR7YmlvLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtiaW8ubmFtZX1cIiAvPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImJpby1jYXJkLW5hbWVcIj4ke2Jpby5uYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJiaW8tY2FyZC10cmFpdFwiPiR7YmlvLnNob3J0VHJhaXR9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TZWxlY3RCaW8oYmlvLmlkKSk7XG4gICAgICB0aGlzLmJpb0NhcmRzQ29udGFpbmVyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgc2hvd01hdGNoUmVzdWx0KGJpb0lkOiBCaW9JZCwgY29ycmVjdDogYm9vbGVhbiwgbWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZHMgPSB0aGlzLmJpb0NhcmRzQ29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYmlvLWNhcmQnKTtcbiAgICBjYXJkcy5mb3JFYWNoKChjKSA9PiB7XG4gICAgICBjLmNsYXNzTGlzdC5yZW1vdmUoJ3dyb25nJywgJ2NvcnJlY3QnKTtcbiAgICAgIGlmIChjLmRhdGFzZXQuYmlvSWQgPT09IGJpb0lkKSB7XG4gICAgICAgIGMuY2xhc3NMaXN0LmFkZChjb3JyZWN0ID8gJ2NvcnJlY3QnIDogJ3dyb25nJyk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5tYXRjaEZlZWRiYWNrLmNsYXNzTmFtZSA9IGBtYXRjaC1mZWVkYmFjayAke2NvcnJlY3QgPyAnc3VjY2VzcycgOiAnaGludCd9YDtcbiAgICB0aGlzLm1hdGNoRmVlZGJhY2sudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICB9XG5cbiAgcHJpdmF0ZSBjb25maWd1cmVTbGlkZXJzKG1pc3Npb246IE1pc3Npb25Db25maWcpOiB2b2lkIHtcbiAgICBjb25zdCBwMSA9IG1pc3Npb24ucGFyYW0xO1xuICAgIGNvbnN0IHAyID0gbWlzc2lvbi5wYXJhbTI7XG5cbiAgICB0aGlzLnNsaWRlcjFMYWJlbC50ZXh0Q29udGVudCA9IHAxLmxhYmVsO1xuICAgIHRoaXMuc2xpZGVyMS5taW4gPSBTdHJpbmcocDEubWluKTtcbiAgICB0aGlzLnNsaWRlcjEubWF4ID0gU3RyaW5nKHAxLm1heCk7XG4gICAgdGhpcy5zbGlkZXIxLnN0ZXAgPSBTdHJpbmcocDEuc3RlcCk7XG4gICAgdGhpcy5zbGlkZXIxLnZhbHVlID0gU3RyaW5nKHAxLmluaXRpYWwpO1xuXG4gICAgdGhpcy5zbGlkZXIyTGFiZWwudGV4dENvbnRlbnQgPSBwMi5sYWJlbDtcbiAgICB0aGlzLnNsaWRlcjIubWluID0gU3RyaW5nKHAyLm1pbik7XG4gICAgdGhpcy5zbGlkZXIyLm1heCA9IFN0cmluZyhwMi5tYXgpO1xuICAgIHRoaXMuc2xpZGVyMi5zdGVwID0gU3RyaW5nKHAyLnN0ZXApO1xuICAgIHRoaXMuc2xpZGVyMi52YWx1ZSA9IFN0cmluZyhwMi5pbml0aWFsKTtcbiAgfVxuXG4gIHN5bmNUdW5uZWxUZWxlbWV0cnkocDE6IG51bWJlciwgcDI6IG51bWJlciwgcmVzOiBUdW5uZWxSZXN1bHQsIHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuY3VycmVudE1pc3Npb247XG4gICAgdGhpcy5zbGlkZXIxLnZhbHVlID0gU3RyaW5nKHAxKTtcbiAgICB0aGlzLnNsaWRlcjIudmFsdWUgPSBTdHJpbmcocDIpO1xuICAgIHRoaXMuc2xpZGVyMVZhbC50ZXh0Q29udGVudCA9IGAke3AxfSR7bS5wYXJhbTEudW5pdH1gO1xuICAgIHRoaXMuc2xpZGVyMlZhbC50ZXh0Q29udGVudCA9IGAke3AyfSR7bS5wYXJhbTIudW5pdH1gO1xuXG4gICAgdGhpcy51cGRhdGVHYXVnZShcbiAgICAgIHRoaXMuZ2F1Z2UxQ2FyZCxcbiAgICAgIHRoaXMuZ2F1Z2UxTGFiZWwsXG4gICAgICB0aGlzLmdhdWdlMVZhbCxcbiAgICAgIHRoaXMuZ2F1Z2UxRmlsbCxcbiAgICAgIHRoaXMuZ2F1Z2UxVGFyZ2V0LFxuICAgICAgcmVzLm1ldHJpYzEsXG4gICAgKTtcbiAgICB0aGlzLnVwZGF0ZUdhdWdlKFxuICAgICAgdGhpcy5nYXVnZTJDYXJkLFxuICAgICAgdGhpcy5nYXVnZTJMYWJlbCxcbiAgICAgIHRoaXMuZ2F1Z2UyVmFsLFxuICAgICAgdGhpcy5nYXVnZTJGaWxsLFxuICAgICAgdGhpcy5nYXVnZTJUYXJnZXQsXG4gICAgICByZXMubWV0cmljMixcbiAgICApO1xuXG4gICAgdGhpcy5idG5QYXRlbnRUZXN0LmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5LXB1bHNlJywgcmVzLmFsbEluVGFyZ2V0KTtcbiAgICB0aGlzLnR1bm5lbFRpcC50ZXh0Q29udGVudCA9IHJlcy5kaWFnbm9zdGljVGlwO1xuXG4gICAgaWYgKCFzYXZlLnR1dG9yaWFsRG9uZSAmJiBtLmluZGV4ID09PSAwKSB7XG4gICAgICBpZiAocmVzLmFsbEluVGFyZ2V0KSB7XG4gICAgICAgIHRoaXMudHV0U3RlcFBpbGwudGV4dENvbnRlbnQgPSAnU1RFUCAzLzMnO1xuICAgICAgICB0aGlzLnR1dFN0ZXBUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgICAnQm90aCBnYXVnZXMgYXJlIGluIHRoZSBncmVlbiB0YXJnZXQgem9uZSEgQ2xpY2sgUnVuIFBhdGVudCBUZXN0IHRvIGNsYWltIHlvdXIgUGF0ZW50IEJhZGdlISc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnR1dFN0ZXBQaWxsLnRleHRDb250ZW50ID0gJ1NURVAgMi8zJztcbiAgICAgICAgdGhpcy50dXRTdGVwVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ0FkanVzdCB0aGUgc2xpZGVycyBiZWxvdyBhbmQgd2F0Y2ggdGhlIGxpdmUgd2luZCBzdHJlYW1saW5lcyAmIGdhdWdlcyB0dXJuIGdyZWVuISc7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVHYXVnZShcbiAgICBjYXJkOiBIVE1MRWxlbWVudCxcbiAgICBsYWJlbEVsOiBIVE1MRWxlbWVudCxcbiAgICB2YWxFbDogSFRNTEVsZW1lbnQsXG4gICAgZmlsbEVsOiBIVE1MRWxlbWVudCxcbiAgICB0YXJnZXRFbDogSFRNTEVsZW1lbnQsXG4gICAgbWV0cmljOiBUdW5uZWxSZXN1bHRbJ21ldHJpYzEnXSxcbiAgKTogdm9pZCB7XG4gICAgbGFiZWxFbC50ZXh0Q29udGVudCA9IG1ldHJpYy5sYWJlbDtcbiAgICB2YWxFbC50ZXh0Q29udGVudCA9IGAke21ldHJpYy52YWx1ZX0ke21ldHJpYy51bml0fWA7XG4gICAgdGFyZ2V0RWwudGV4dENvbnRlbnQgPSBtZXRyaWMudGFyZ2V0VGV4dDtcbiAgICBjYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2luLXRhcmdldCcsIG1ldHJpYy5pblRhcmdldCk7XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCg2LCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQobWV0cmljLnF1YWxpdHkgKiAxMDApKSk7XG4gICAgZmlsbEVsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIGZpbGxFbC5jbGFzc05hbWUgPSAnZ2F1Z2UtZmlsbCc7XG4gICAgaWYgKCFtZXRyaWMuaW5UYXJnZXQpIHtcbiAgICAgIGZpbGxFbC5jbGFzc0xpc3QuYWRkKG1ldHJpYy5xdWFsaXR5IDwgMC40NSA/ICdiYWQnIDogJ3dhcm4nKTtcbiAgICB9XG4gIH1cblxuICBzaG93Q29uY2VwdENhcmQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBlbnRyeSA9IENPTkNFUFRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gY29uY2VwdElkO1xuICAgIHRoaXMuY29uY2VwdEV5ZWJyb3cudGV4dENvbnRlbnQgPSBlbnRyeS5leWVicm93O1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gZW50cnkudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGVudHJ5LmRlZmluaXRpb247XG4gICAgdGhpcy5jb25jZXB0RXhhbXBsZS50ZXh0Q29udGVudCA9IGVudHJ5LnJlYWxXb3JsZEV4YW1wbGU7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRNb2RhbE9wZW4odHJ1ZSk7XG4gIH1cblxuICBzaG93UGF0ZW50QXdhcmRlZChtaXNzaW9uOiBNaXNzaW9uQ29uZmlnLCBhbGxDb21wbGV0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF0ZW50TW9kYWxJbWcuc3JjID0gbWlzc2lvbi5iYWRnZUltZ1BhdGg7XG4gICAgdGhpcy5wYXRlbnRNb2RhbFRpdGxlLnRleHRDb250ZW50ID0gbWlzc2lvbi5iYWRnZVRpdGxlO1xuICAgIHRoaXMucGF0ZW50TW9kYWxTdW1tYXJ5LnRleHRDb250ZW50ID0gbWlzc2lvbi5iYWRnZVN1bW1hcnk7XG4gICAgdGhpcy5wYXRlbnRNb2RhbEZhY3QudGV4dENvbnRlbnQgPSBtaXNzaW9uLnJlYWxXb3JsZEZhY3Q7XG4gICAgdGhpcy5idG5QYXRlbnROZXh0LnRleHRDb250ZW50ID0gYWxsQ29tcGxldGVcbiAgICAgID8gJ1ZpZXcgQWxsIDQgUGF0ZW50cydcbiAgICAgIDogYE1pc3Npb24gJHttaXNzaW9uLmluZGV4ICsgMn0gXHUyMTkyYDtcbiAgICB0aGlzLnBhdGVudE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2V0TW9kYWxPcGVuKHRydWUpO1xuICB9XG5cbiAgb3BlblBhdGVudENhYmluZXQoKTogdm9pZCB7XG4gICAgdGhpcy5jYWJpbmV0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRNb2RhbE9wZW4odHJ1ZSk7XG4gIH1cblxuICBjbG9zZU1vZGFscygpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNhYmluZXRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5wYXRlbnRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHRJZCA9IG51bGw7XG4gICAgdGhpcy5zZXRNb2RhbE9wZW4oZmFsc2UpO1xuICB9XG5cbiAgcmVuZGVyUGF0ZW50Q2FiaW5ldChzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuY2FiaW5ldEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBtIG9mIE1JU1NJT05TKSB7XG4gICAgICBjb25zdCBlYXJuZWQgPSBzYXZlLmVhcm5lZEJhZGdlcy5pbmNsdWRlcyhtLmlkKTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gc2F2ZS51bmxvY2tlZE1pc3Npb25zLmluY2x1ZGVzKG0uaW5kZXgpIHx8IGVhcm5lZDtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gYGNhYmluZXQtaXRlbSAke2Vhcm5lZCA/ICdlYXJuZWQnIDogdW5sb2NrZWQgPyAnJyA6ICdsb2NrZWQnfWA7XG4gICAgICBpdGVtLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGltZyBzcmM9XCIke20uYmFkZ2VJbWdQYXRofVwiIGFsdD1cIiR7bS5iYWRnZVRpdGxlfVwiIC8+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYWJpbmV0LW5hbWVcIj4ke20uYmFkZ2VUaXRsZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNhYmluZXQtc3ViXCI+JHtlYXJuZWQgPyAnUGF0ZW50IEVhcm5lZCBcdTI3MTMnIDogdW5sb2NrZWQgPyBtLnRpdGxlIDogJ0xvY2tlZCd9PC9kaXY+XG4gICAgICBgO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjYWJpbmV0LXBsYXktYnRuJztcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICF1bmxvY2tlZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGVhcm5lZCA/ICdSZXBsYXkgTGFiJyA6IHVubG9ja2VkID8gJ1BsYXkgTWlzc2lvbicgOiAnTG9ja2VkJztcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYWJpbmV0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuc2V0TW9kYWxPcGVuKGZhbHNlKTtcbiAgICAgICAgdGhpcy5jYi5vblJlcGxheU1pc3Npb24obS5pbmRleCk7XG4gICAgICB9KTtcbiAgICAgIGl0ZW0uYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMuY2FiaW5ldEdyaWQuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyR2xvc3Nhcnkoc2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBhbGxJZHMgPSBPYmplY3Qua2V5cyhDT05DRVBUUyk7XG4gICAgZm9yIChjb25zdCBpZCBvZiBhbGxJZHMpIHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbaWRdO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBzYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkgfHwgaWQgPT09ICdiaW9taW1pY3J5JztcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBlbC5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBlbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtlbnRyeS50aXRsZX0ke3VubG9ja2VkID8gJycgOiAnIChVcGNvbWluZyknfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtlbnRyeS5kZWZpbml0aW9ufTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGVsKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDRVosTUFBTSxnQkFBK0I7QUFBQSxJQUMxQztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLFlBQVk7QUFBQSxNQUNaLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLElBQ2Q7QUFBQSxFQUNGO0FBRU8sTUFBTSxXQUF5QztBQUFBLElBQ3BELFlBQVk7QUFBQSxNQUNWLElBQUk7QUFBQSxNQUNKLFNBQVM7QUFBQSxNQUNULE9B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
