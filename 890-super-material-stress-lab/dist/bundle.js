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

  // ../tmp/pf-build-phaser-shim-nmTAGR/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-nmTAGR/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/labData.ts
  var PROPERTY_META = {
    tensile: {
      name: "Tensile Strength",
      unit: "GPa*",
      shortDef: "Resists pulling apart"
    },
    toughness: {
      name: "Toughness",
      unit: "MJ/m\xB3*",
      shortDef: "Absorbs impacts without shattering"
    },
    density: {
      name: "Density",
      unit: "kg/m\xB3*",
      shortDef: "Weight for its size (lower = lighter)",
      lowerIsBetter: true
    },
    thermal: {
      name: "Thermal Insulation",
      unit: "R-Idx",
      shortDef: "Blocks extreme heat & cold"
    }
  };
  var MATERIALS = [
    {
      id: "aerogel",
      name: "Silica Aerogel",
      shortName: "Aerogel",
      cost: 45,
      spriteKey: "mat_aerogel",
      thumbPath: "assets/sprites/mat_aerogel.png",
      tagline: "99.8% trapped air \u2022 Ultra-light heat blocker",
      scienceFact: 'Silica Aerogel is nicknamed "frozen smoke." Its tiny air-filled glass pores block a 1,000\xB0C blowtorch flame just inches from a delicate flower!',
      base: { tensile: 24, toughness: 32, density: 8, thermal: 94 },
      min: { tensile: 12, toughness: 18, density: 4, thermal: 78 },
      max: { tensile: 42, toughness: 58, density: 24, thermal: 100 },
      conceptId: "aerogel_air"
    },
    {
      id: "spider_silk",
      name: "Spider Silk",
      shortName: "Spider Silk",
      cost: 60,
      spriteKey: "mat_spider_silk",
      thumbPath: "assets/sprites/mat_spider_silk.png",
      tagline: "Stretchy & super-tough \u2022 Absorbs huge shock",
      scienceFact: "Spider silk can stretch up to 40% of its length! That elastic stretch lets it absorb massive impact energy without snapping\u2014making it tougher than steel by weight.",
      base: { tensile: 76, toughness: 92, density: 24, thermal: 64 },
      min: { tensile: 60, toughness: 78, density: 16, thermal: 48 },
      max: { tensile: 92, toughness: 100, density: 38, thermal: 80 },
      conceptId: "strength_vs_toughness"
    },
    {
      id: "diamond",
      name: "Industrial Diamond",
      shortName: "Diamond",
      cost: 55,
      spriteKey: "mat_diamond",
      thumbPath: "assets/sprites/mat_diamond.png",
      tagline: "Ultra-hard & stiff \u2022 Brittle under impact!",
      scienceFact: "Diamond is the hardest natural material on Earth, so it resists scratches\u2014but it is very brittle (low toughness). Hit it with a sudden shock and it shatters along crystal planes!",
      brittle: true,
      base: { tensile: 84, toughness: 14, density: 72, thermal: 18 },
      min: { tensile: 68, toughness: 8, density: 62, thermal: 10 },
      max: { tensile: 96, toughness: 28, density: 84, thermal: 32 },
      conceptId: "strength_vs_toughness"
    },
    {
      id: "graphene",
      name: "Graphene Sheet",
      shortName: "Graphene",
      cost: 85,
      spriteKey: "mat_graphene",
      thumbPath: "assets/sprites/mat_graphene.png",
      tagline: "1-atom-thick carbon \u2022 Extreme tensile strength",
      scienceFact: "Graphene is a single honeycomb layer of carbon atoms\u2014about 200 times stronger than steel by weight while staying feather-light and flexible!",
      base: { tensile: 95, toughness: 76, density: 28, thermal: 58 },
      min: { tensile: 80, toughness: 62, density: 18, thermal: 42 },
      max: { tensile: 100, toughness: 90, density: 44, thermal: 78 },
      conceptId: "graphene_lattice"
    },
    {
      id: "carbon_fiber",
      name: "Carbon Fiber",
      shortName: "Carbon Fiber",
      cost: 70,
      spriteKey: "mat_carbon_fiber",
      thumbPath: "assets/sprites/mat_carbon_fiber.png",
      tagline: "Woven aerospace composite \u2022 Balanced & sturdy",
      scienceFact: "Carbon fiber weaves microscopic carbon filaments in resin. Engineers tune its weave angle to balance stiffness, impact toughness, and low weight for rockets and bridges.",
      base: { tensile: 82, toughness: 72, density: 34, thermal: 68 },
      min: { tensile: 66, toughness: 58, density: 22, thermal: 52 },
      max: { tensile: 94, toughness: 86, density: 48, thermal: 84 }
    }
  ];
  function getMaterialById(id) {
    return MATERIALS.find((m) => m.id === id);
  }
  var MISSIONS = [
    {
      id: "aerogel_flower",
      index: 0,
      title: "Aerogel Flame Shield",
      shortTitle: "1. Flame Shield",
      budget: 120,
      payloadName: "Lab Flower",
      briefing: "Protect a delicate hibiscus flower from a 1,000\xB0C blowtorch flame! Pick an ultra-light insulator and tune the thermal slider to pass.",
      realWorldContext: "NASA uses Silica Aerogel blankets to insulate Mars rover electronics from extreme temperature swings without adding heavy launch mass.",
      specs: [
        { prop: "thermal", op: "gte", target: 85, label: "Thermal Insulation \u2265 85" },
        { prop: "density", op: "lte", target: 25, label: "Density \u2264 25 (Ultra-Light)" }
      ],
      impactHazard: 15,
      heatIntensity: 55,
      recommendedHint: "Buy Silica Aerogel (45 CR) and keep Thermal Insulation high!",
      successFact: "Amazing! Silica Aerogel is 99.8% trapped air, which stops heat conduction so well that the flower stayed cool inches from the blowtorch!"
    },
    {
      id: "mars_suit",
      index: 1,
      title: "Mars Exploration Suit",
      shortTitle: "2. Mars Suit",
      budget: 160,
      payloadName: "Mars Visor",
      briefing: "Outfit an astronaut suit for Mars! It must block -80\xB0C Martian nights, stay lightweight for hiking, and resist sharp dust impacts.",
      realWorldContext: "Real planetary spacesuits layer lightweight aerogel or woven aramid/silk fibers so astronauts can bend their joints while staying insulated.",
      specs: [
        { prop: "thermal", op: "gte", target: 72, label: "Thermal Insulation \u2265 72" },
        { prop: "toughness", op: "gte", target: 58, label: "Toughness \u2265 58" },
        { prop: "density", op: "lte", target: 36, label: "Density \u2264 36 (Light)" }
      ],
      impactHazard: 55,
      heatIntensity: 72,
      recommendedHint: "Try Spider Silk (60 CR) or Carbon Fiber (70 CR) and tune Thermal Insulation up and Density down!",
      successFact: "Mission Ready! Balancing low density with high toughness and thermal insulation lets Mars explorers move freely and survive harsh dust storms.",
      introConceptId: "density_tradeoff"
    },
    {
      id: "spacecraft_shield",
      index: 2,
      title: "Orbital Spacecraft Shield",
      shortTitle: "3. Space Shield",
      budget: 210,
      payloadName: "Heat Tile",
      briefing: "Build a Whipple-style orbital shield that survives blazing re-entry heat AND high-speed micrometeoroid impacts without shattering!",
      realWorldContext: "Spacecraft shields combine ultra-strong carbon lattices with thermal insulation layers to absorb tiny space rocks moving faster than a bullet.",
      specs: [
        { prop: "tensile", op: "gte", target: 76, label: "Tensile Strength \u2265 76" },
        { prop: "toughness", op: "gte", target: 72, label: "Toughness \u2265 72" },
        { prop: "thermal", op: "gte", target: 72, label: "Thermal Insulation \u2265 72" }
      ],
      impactHazard: 82,
      heatIntensity: 88,
      recommendedHint: "Graphene Sheet (85 CR) or Carbon Fiber (70 CR) tuned for high Thermal Insulation & Toughness can pass. Beware brittle Diamond!",
      successFact: "Shield Certified! Your composite absorbed micrometeoroid shock and blocked re-entry plasma heat\u2014avoiding brittle fracture!"
    },
    {
      id: "bridge_cables",
      index: 3,
      title: "Mega-Span Bridge Cables",
      shortTitle: "4. Bridge Cables",
      budget: 250,
      payloadName: "Bridge Deck",
      briefing: "Engineer suspension cables for a 2-kilometer storm-proof bridge! They need huge pulling strength, high impact toughness, and manageable weight.",
      realWorldContext: "Long-span suspension bridges fail if cables are either too heavy (sagging under their own weight) or too brittle during sudden hurricane gusts.",
      specs: [
        { prop: "tensile", op: "gte", target: 86, label: "Tensile Strength \u2265 86" },
        { prop: "toughness", op: "gte", target: 82, label: "Toughness \u2265 82" },
        { prop: "density", op: "lte", target: 42, label: "Density \u2264 42" }
      ],
      impactHazard: 92,
      heatIntensity: 80,
      recommendedHint: "Spider Silk (60 CR) or Graphene Sheet (85 CR) tuned to peak Tensile Strength and Toughness will keep the bridge swaying safely!",
      successFact: "Chief Curator Status Achieved! High tensile strength holds the bridge up, while high toughness absorbs sudden hurricane gusts without snapping!"
    }
  ];
  var CONCEPTS = {
    strength_vs_toughness: {
      id: "strength_vs_toughness",
      kicker: "Core Physics Concept",
      title: "Strength vs. Stiffness vs. Toughness",
      body: "These three words sound similar, but engineers treat them very differently! <strong>Tensile Strength</strong> is how hard you can pull something before it breaks. <strong>Stiffness</strong> is how much it resists bending. <strong>Toughness</strong> is how much sudden impact energy it can soak up by stretching or flexing.",
      fact: "Real-World Example: Diamond is ultra-hard and stiff, yet it shatters if struck hard. Spider silk is flexible and stretchy, so it absorbs massive impact energy!"
    },
    aerogel_air: {
      id: "aerogel_air",
      kicker: "Super-Insulator Discovery",
      title: "99.8% Air: How Silica Aerogel Blocks Fire",
      body: "Heat travels easily through solid metal, but struggles to cross tiny pockets of trapped gas. Silica Aerogel is made of microscopic glass pores filled with <strong>99.8% air</strong>\u2014making it one of the lightest solids ever created.",
      fact: "Real-World Example: You can aim a 1,000\xB0C blowtorch at the bottom of a thin Silica Aerogel tile while a delicate flower rests safely on top!"
    },
    graphene_lattice: {
      id: "graphene_lattice",
      kicker: "Nanotechnology Discovery",
      title: "1-Atom-Thick Carbon Honeycomb",
      body: "<strong>Graphene</strong> is a single flat sheet of carbon atoms locked into hexagons\u2014just one atom thick! Those tight carbon-to-carbon bonds give it extraordinary <strong>Tensile Strength</strong> at a tiny fraction of steel\u2019s weight.",
      fact: "Real-World Example: Scientists originally isolated graphene from ordinary pencil graphite using sticky tape\u2014and won the Nobel Prize in Physics!"
    },
    thermal_flare: {
      id: "thermal_flare",
      kicker: "Lab Hazard Alert",
      title: "Sudden Blowtorch Thermal Flare Surges",
      body: "During live stress tests, pressure spikes in the plasma torch can trigger a <strong>Thermal Flare Surge</strong>! Chamber temperature climbs rapidly toward the danger zone.",
      fact: "How to React: Tap the glowing CRYO-VENT button (or press SPACE) as soon as the flare alert appears to blast cooling mist and protect your payload!"
    },
    density_tradeoff: {
      id: "density_tradeoff",
      kicker: "Engineering Trade-Off",
      title: "Why Density Matters in Space & Mars Suits",
      body: "<strong>Density</strong> measures how much mass is packed into a given size (like comparing a brick to a sponge). In aerospace engineering, lower density saves huge amounts of rocket fuel and keeps spacesuits nimble.",
      fact: "Real-World Example: Every extra kilogram launched to Mars costs tens of thousands of dollars in propellant\u2014so light, tough composites win!"
    }
  };
  var TUTORIAL_STEPS = [
    {
      kicker: "Interactive Tutorial \u2022 Step 1 of 3",
      title: "Welcome, Materials Curator!",
      body: "Your job is to match extreme super-materials to real engineering missions. Each mission gives you a fixed pool of <strong>Research Credits (CR)</strong> to buy candidate materials from the <strong>Material Vault</strong> on the bottom left.",
      fact: "Tip: Start Mission 1 by clicking <strong>Silica Aerogel (45 CR)</strong> to buy and mount it onto the 2D balance scale fulcrum!"
    },
    {
      kicker: "Interactive Tutorial \u2022 Step 2 of 3",
      title: "Tune the 4 Property Sliders",
      body: "Once a material is mounted on the scale, adjust the 4 sliders\u2014<strong>Tensile Strength</strong>, <strong>Toughness</strong>, <strong>Density</strong>, and <strong>Thermal Insulation</strong>\u2014to meet the green targets on the <strong>Mission Spec Sheet</strong>.",
      fact: "Watch the 2D Balance Scale! As your settings match the mission spec, the scale levels out and glows electric blue."
    },
    {
      kicker: "Interactive Tutorial \u2022 Step 3 of 3",
      title: "Run the Stress Test & Watch for Flares!",
      body: "Click <strong>RUN STRESS TEST</strong> to fire the blowtorch and drop the load! Mid-test, a sudden <strong>Thermal Flare Surge</strong> will spike the heat\u2014click <strong>CRYO-VENT</strong> (or press <strong>SPACE</strong>) to cool the chamber before the flower overheats!",
      fact: "Curious what happens if you test brittle Industrial Diamond under high impact? You can experiment anytime!"
    }
  ];

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LabScene = class extends import_phaser.default.Scene {
    bg;
    fulcrum;
    blowtorch;
    payloadSprite;
    materialSprite;
    beamContainer;
    beamGfx;
    leftPanContainer;
    rightPanContainer;
    leftPanGfx;
    rightPanGfx;
    fxGfx;
    hexGfx;
    leftLabel;
    rightLabel;
    currentState = null;
    currentMatId = null;
    elapsed = 0;
    beamAngleRad = 0;
    targetBeamAngleRad = 0;
    beamAngularVel = 0;
    stageScale = 1;
    pivotX = 640;
    pivotY = 300;
    beamHalfLen = 170;
    shards = [];
    cryoBursts = [];
    energyRings = [];
    motes = [];
    shatterActive = false;
    glowIntensity = 0;
    flameIntensity = 0;
    onReadyCallback;
    resizeHandler;
    constructor() {
      super({ key: "LabScene" });
    }
    setOnReady(cb) {
      this.onReadyCallback = cb;
    }
    preload() {
      this.load.image("lab_bg", "assets/backgrounds/lab_bg.png");
      this.load.image("fulcrum_rig", "assets/sprites/fulcrum_rig.png");
      this.load.image("blowtorch", "assets/sprites/blowtorch.png");
      this.load.image("payload_flower", "assets/sprites/payload_flower.png");
      this.load.image("mat_aerogel", "assets/sprites/mat_aerogel.png");
      this.load.image("mat_graphene", "assets/sprites/mat_graphene.png");
      this.load.image("mat_spider_silk", "assets/sprites/mat_spider_silk.png");
      this.load.image("mat_diamond", "assets/sprites/mat_diamond.png");
      this.load.image("mat_carbon_fiber", "assets/sprites/mat_carbon_fiber.png");
    }
    create() {
      this.elapsed = 0;
      this.beamAngleRad = 0;
      this.targetBeamAngleRad = 0;
      this.beamAngularVel = 0;
      this.shards = [];
      this.cryoBursts = [];
      this.energyRings = [];
      this.shatterActive = false;
      this.glowIntensity = 0;
      this.flameIntensity = 0;
      this.currentMatId = null;
      this.bg = this.add.image(0, 0, "lab_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.hexGfx = this.add.graphics().setDepth(1);
      this.motes = [];
      for (let i = 0; i < 24; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vy: 0.012 + Math.random() * 0.02,
          r: 1.5 + Math.random() * 2.5,
          alpha: 0.15 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.fulcrum = this.add.image(0, 0, "fulcrum_rig").setOrigin(0.5, 0.88).setDepth(5);
      this.blowtorch = this.add.image(0, 0, "blowtorch").setOrigin(0.5, 0.85).setDepth(7);
      this.beamContainer = this.add.container(0, 0).setDepth(6);
      this.beamGfx = this.add.graphics();
      this.beamContainer.add(this.beamGfx);
      this.leftPanContainer = this.add.container(0, 0).setDepth(8);
      this.leftPanGfx = this.add.graphics();
      this.materialSprite = this.add.image(0, -48, "mat_aerogel").setOrigin(0.5, 0.5).setVisible(false);
      this.leftLabel = this.add.text(0, 26, "SELECT MATERIAL", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#8fe8ff",
        backgroundColor: "rgba(7,18,30,0.82)",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5, 0.5);
      this.leftPanContainer.add([this.leftPanGfx, this.materialSprite, this.leftLabel]);
      this.rightPanContainer = this.add.container(0, 0).setDepth(8);
      this.rightPanGfx = this.add.graphics();
      this.payloadSprite = this.add.image(0, -46, "payload_flower").setOrigin(0.5, 0.5);
      this.rightLabel = this.add.text(0, 26, "LAB FLOWER", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd79a",
        backgroundColor: "rgba(7,18,30,0.82)",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5, 0.5);
      this.rightPanContainer.add([this.rightPanGfx, this.payloadSprite, this.rightLabel]);
      this.fxGfx = this.add.graphics().setDepth(12);
      this.layoutStage(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutStage(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      if (this.onReadyCallback) {
        this.onReadyCallback();
      }
    }
    syncState(state) {
      this.currentState = state;
      const mission = MISSIONS[state.missionIndex] || MISSIONS[0];
      if (this.rightLabel) {
        this.rightLabel.setText(mission.payloadName.toUpperCase());
      }
      if (state.selectedMaterial !== this.currentMatId) {
        this.currentMatId = state.selectedMaterial;
        this.shatterActive = false;
        if (this.materialSprite) {
          if (state.selectedMaterial) {
            const def = getMaterialById(state.selectedMaterial);
            if (def) {
              this.materialSprite.setTexture(def.spriteKey).setVisible(true).setAlpha(1);
              this.leftLabel.setText(def.shortName.toUpperCase());
              this.applySpecimenScale();
              this.beamAngularVel -= 0.7;
            }
          } else {
            this.materialSprite.setVisible(false);
            this.leftLabel.setText("SELECT MATERIAL");
          }
        }
      }
      if (state.testPhase === "idle") {
        this.shatterActive = false;
        if (this.materialSprite && state.selectedMaterial) {
          this.materialSprite.setVisible(true).setAlpha(1);
        }
      }
      this.targetBeamAngleRad = import_phaser.default.Math.DegToRad(state.balanceAngleDeg);
    }
    triggerShatterFX() {
      this.shatterActive = true;
      if (this.materialSprite) {
        this.materialSprite.setVisible(false);
      }
      const worldX = this.leftPanContainer.x;
      const worldY = this.leftPanContainer.y - 42 * this.stageScale;
      this.shards = [];
      for (let i = 0; i < 28; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 90 + Math.random() * 240;
        this.shards.push({
          x: worldX + (Math.random() - 0.5) * 30 * this.stageScale,
          y: worldY + (Math.random() - 0.5) * 30 * this.stageScale,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 120,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 14,
          size: (6 + Math.random() * 11) * this.stageScale,
          life: 0,
          maxLife: 1.2 + Math.random() * 0.6,
          color: i % 3 === 0 ? 16777215 : 12381951
        });
      }
      this.cameras.main.shake(220, 8e-3);
    }
    triggerCryoVentFX() {
      const startX = this.leftPanContainer.x;
      const startY = this.leftPanContainer.y - 44 * this.stageScale;
      for (let i = 0; i < 26; i++) {
        const ang = -Math.PI * 0.4 + Math.random() * Math.PI * 0.8;
        const spd = 110 + Math.random() * 200;
        this.cryoBursts.push({
          x: startX + (Math.random() - 0.5) * 60 * this.stageScale,
          y: startY + (Math.random() - 0.5) * 40 * this.stageScale,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          rot: 0,
          vrot: 0,
          size: (8 + Math.random() * 16) * this.stageScale,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.35,
          color: i % 2 === 0 ? 8319743 : 16777215
        });
      }
    }
    triggerSuccessGlowFX() {
      this.energyRings.push({ r: 16 * this.stageScale, maxR: 180 * this.stageScale, alpha: 0.95 });
      this.energyRings.push({ r: 6 * this.stageScale, maxR: 130 * this.stageScale, alpha: 0.85 });
    }
    applySpecimenScale() {
      if (!this.materialSprite || !this.currentMatId) return;
      const s = 0.34 * this.stageScale;
      this.materialSprite.setScale(s, s);
      this.materialSprite.setPosition(0, -44 * this.stageScale);
    }
    layoutStage(w, h) {
      if (!this.bg) return;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isCompact = w <= 680 || h <= 460;
      const topSafe = isCompact ? 56 : 74;
      const bottomConsoleH = isCompact ? 178 : w <= 960 ? 235 : 225;
      const usableH = Math.max(150, h - topSafe - bottomConsoleH);
      const stageCenterY = topSafe + usableH * 0.56;
      this.stageScale = import_phaser.default.Math.Clamp(Math.min(w / 820, usableH / 320), 0.52, 1.15);
      const benchY = stageCenterY + 96 * this.stageScale;
      this.pivotX = w * 0.54;
      this.pivotY = benchY - 102 * this.stageScale;
      this.beamHalfLen = 148 * this.stageScale;
      this.fulcrum.setPosition(this.pivotX, benchY).setScale(0.52 * this.stageScale);
      const torchX = this.pivotX - this.beamHalfLen - 122 * this.stageScale;
      const torchY = this.pivotY - 2 * this.stageScale;
      this.blowtorch.setPosition(Math.max(54 * this.stageScale, torchX), torchY).setScale(0.46 * this.stageScale);
      this.beamContainer.setPosition(this.pivotX, this.pivotY);
      this.redrawBeamAndPans();
      this.payloadSprite.setScale(0.35 * this.stageScale);
      this.payloadSprite.setPosition(0, -44 * this.stageScale);
      this.applySpecimenScale();
      this.leftLabel.setPosition(0, 24 * this.stageScale).setScale(Math.max(0.75, this.stageScale));
      this.rightLabel.setPosition(0, 24 * this.stageScale).setScale(Math.max(0.75, this.stageScale));
    }
    redrawBeamAndPans() {
      const s = this.stageScale;
      const half = this.beamHalfLen;
      this.beamGfx.clear();
      this.beamGfx.fillStyle(1452349, 0.96);
      this.beamGfx.lineStyle(2.5 * s, 6216703, 0.9);
      this.beamGfx.fillRoundedRect(-half - 10 * s, -7 * s, (half + 10 * s) * 2, 14 * s, 6 * s);
      this.beamGfx.strokeRoundedRect(-half - 10 * s, -7 * s, (half + 10 * s) * 2, 14 * s, 6 * s);
      this.beamGfx.fillStyle(3725823, 1);
      this.beamGfx.fillCircle(0, 0, 7 * s);
      this.beamGfx.fillStyle(662574, 1);
      this.beamGfx.fillCircle(0, 0, 3.5 * s);
      this.beamGfx.fillStyle(9431295, 1);
      this.beamGfx.fillCircle(-half, 0, 4.5 * s);
      this.beamGfx.fillCircle(half, 0, 4.5 * s);
      const drawPan = (g, accent) => {
        g.clear();
        g.lineStyle(2.5 * s, 10406112, 0.9);
        g.lineBetween(0, 0, 0, -4 * s);
        g.fillStyle(1189434, 0.94);
        g.lineStyle(2.2 * s, accent, 0.95);
        g.fillRoundedRect(-52 * s, -6 * s, 104 * s, 12 * s, 5 * s);
        g.strokeRoundedRect(-52 * s, -6 * s, 104 * s, 12 * s, 5 * s);
      };
      drawPan(this.leftPanGfx, 6216703);
      drawPan(this.rightPanGfx, 16761968);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepVisuals(dt);
    }
    stepVisuals(dt) {
      this.elapsed += dt;
      const s = this.stageScale;
      const state = this.currentState;
      let targetAngle = this.targetBeamAngleRad;
      if (!state || state.screen === "title") {
        targetAngle = Math.sin(this.elapsed * 1.1) * 0.07;
      } else if (state.testPhase === "testing" || state.testPhase === "flare") {
        targetAngle += Math.sin(this.elapsed * 16) * (state.flareActive ? 0.035 : 0.014);
      }
      const k = 38;
      const damping = 7.2;
      const acc = (targetAngle - this.beamAngleRad) * k - this.beamAngularVel * damping;
      this.beamAngularVel += acc * dt;
      this.beamAngleRad += this.beamAngularVel * dt;
      this.beamAngleRad = import_phaser.default.Math.Clamp(this.beamAngleRad, -0.34, 0.34);
      this.beamContainer.setRotation(this.beamAngleRad);
      const cosA = Math.cos(this.beamAngleRad);
      const sinA = Math.sin(this.beamAngleRad);
      const leftX = this.pivotX - cosA * this.beamHalfLen;
      const leftY = this.pivotY - sinA * this.beamHalfLen - 4 * s;
      const rightX = this.pivotX + cosA * this.beamHalfLen;
      const rightY = this.pivotY + sinA * this.beamHalfLen - 4 * s;
      this.leftPanContainer.setPosition(leftX, leftY);
      this.rightPanContainer.setPosition(rightX, rightY);
      if (this.materialSprite && this.materialSprite.visible && state) {
        const baseS = 0.34 * s;
        if (state.testPhase === "testing" || state.testPhase === "flare") {
          const stretchAmt = state.selectedMaterial === "spider_silk" ? 0.14 : state.selectedMaterial === "diamond" ? 0.015 : 0.06;
          const osc = Math.sin(this.elapsed * 18) * stretchAmt;
          this.materialSprite.setScale(baseS * (1 + osc), baseS * (1 - osc * 0.7));
        } else {
          this.materialSprite.setScale(baseS, baseS);
        }
      }
      const wantGlow = state?.testPhase === "passed" ? 1 : state && Math.abs(state.balanceAngleDeg) < 3 && state.selectedMaterial ? 0.38 : 0;
      this.glowIntensity += (wantGlow - this.glowIntensity) * Math.min(1, dt * 6);
      const wantFlame = state && (state.testPhase === "testing" || state.testPhase === "flare") ? state.flareActive ? 1.65 : 1 : 0;
      this.flameIntensity += (wantFlame - this.flameIntensity) * Math.min(1, dt * 10);
      this.drawAmbientLayer(dt);
      this.drawVfxLayer(dt, leftX, leftY, rightX, rightY);
    }
    drawAmbientLayer(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.hexGfx.clear();
      for (const m of this.motes) {
        m.y -= m.vy * dt;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        const px = m.x * w + Math.sin(this.elapsed * 1.3 + m.phase) * 14;
        const py = m.y * h;
        this.hexGfx.fillStyle(6216703, m.alpha);
        this.hexGfx.fillCircle(px, py, m.r);
      }
    }
    drawVfxLayer(dt, leftX, leftY, rightX, rightY) {
      const s = this.stageScale;
      this.fxGfx.clear();
      if (this.glowIntensity > 0.02) {
        const pulse = 0.85 + 0.15 * Math.sin(this.elapsed * 6);
        const specY = leftY - 44 * s;
        this.fxGfx.fillStyle(2003199, 0.18 * this.glowIntensity * pulse);
        this.fxGfx.fillCircle(leftX, specY, 72 * s);
        this.fxGfx.fillStyle(6216703, 0.22 * this.glowIntensity * pulse);
        this.fxGfx.fillCircle(leftX, specY, 46 * s);
        this.fxGfx.lineStyle(2.5 * s, 8319743, 0.65 * this.glowIntensity * pulse);
        this.fxGfx.strokeCircle(leftX, specY, 54 * s + Math.sin(this.elapsed * 4) * 5 * s);
        this.fxGfx.fillStyle(3725823, 0.25 * this.glowIntensity * pulse);
        this.fxGfx.fillCircle(this.pivotX, this.pivotY, 26 * s);
      }
      for (let i = this.energyRings.length - 1; i >= 0; i--) {
        const ring = this.energyRings[i];
        ring.r += 160 * s * dt;
        ring.alpha -= 0.9 * dt;
        if (ring.alpha <= 0 || ring.r >= ring.maxR) {
          this.energyRings.splice(i, 1);
          continue;
        }
        this.fxGfx.lineStyle(3.5 * s, 3725823, ring.alpha);
        this.fxGfx.strokeCircle(leftX, leftY - 44 * s, ring.r);
      }
      const postX = this.blowtorch.x - 16 * s;
      const postTopY = this.blowtorch.y - 6 * s;
      const postBotY = this.fulcrum.y + 8 * s;
      this.fxGfx.fillStyle(2637396, 0.95);
      this.fxGfx.lineStyle(2 * s, 7251657, 0.8);
      this.fxGfx.fillRoundedRect(postX - 7 * s, postTopY, 14 * s, Math.max(10, postBotY - postTopY), 3 * s);
      this.fxGfx.strokeRoundedRect(postX - 7 * s, postTopY, 14 * s, Math.max(10, postBotY - postTopY), 3 * s);
      this.fxGfx.fillRoundedRect(postX - 24 * s, postBotY - 10 * s, 48 * s, 10 * s, 3 * s);
      if (this.flameIntensity > 0.04) {
        const nozzleX = this.blowtorch.x + 56 * s;
        const nozzleY = this.blowtorch.y - 54 * s;
        const targetX = leftX - 26 * s;
        const jetLen = Math.max(46 * s, targetX - nozzleX);
        const isFlare = this.currentState?.flareActive ?? false;
        const flicker = 0.88 + 0.24 * Math.sin(this.elapsed * 42);
        const halfH = (isFlare ? 32 : 18) * s * this.flameIntensity * flicker;
        this.fxGfx.fillStyle(isFlare ? 16726832 : 16743204, isFlare ? 0.78 : 0.62);
        this.fxGfx.fillTriangle(
          nozzleX,
          nozzleY,
          nozzleX + jetLen * (isFlare ? 1.15 : 1.02),
          nozzleY - halfH,
          nozzleX + jetLen * (isFlare ? 1.15 : 1.02),
          nozzleY + halfH
        );
        this.fxGfx.fillStyle(16763207, 0.85);
        this.fxGfx.fillTriangle(
          nozzleX,
          nozzleY,
          nozzleX + jetLen * 0.86,
          nozzleY - halfH * 0.56,
          nozzleX + jetLen * 0.86,
          nozzleY + halfH * 0.56
        );
        this.fxGfx.fillStyle(14219519, 0.94);
        this.fxGfx.fillTriangle(
          nozzleX,
          nozzleY,
          nozzleX + jetLen * 0.54,
          nozzleY - halfH * 0.26,
          nozzleX + jetLen * 0.54,
          nozzleY + halfH * 0.26
        );
        const thermalVal = this.currentState?.sliders.thermal ?? 0;
        if (thermalVal >= 70 && !this.shatterActive) {
          this.fxGfx.lineStyle(3 * s, 6216703, 0.85);
          this.fxGfx.beginPath();
          this.fxGfx.arc(leftX - 18 * s, leftY - 44 * s, 38 * s, Math.PI * 0.65, Math.PI * 1.35, false);
          this.fxGfx.strokePath();
        }
        const temp = this.currentState?.chamberTempC ?? 22;
        if (temp > 95) {
          const heatAlpha = import_phaser.default.Math.Clamp((temp - 95) / 140, 0, 0.55);
          this.fxGfx.fillStyle(16729139, heatAlpha);
          this.fxGfx.fillCircle(rightX, rightY - 46 * s, 54 * s);
        }
      }
      for (let i = this.shards.length - 1; i >= 0; i--) {
        const p = this.shards[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.shards.splice(i, 1);
          continue;
        }
        p.vy += 460 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        const alpha = 1 - p.life / p.maxLife;
        this.fxGfx.fillStyle(p.color, alpha);
        const r = p.size;
        const x1 = p.x + Math.cos(p.rot) * r;
        const y1 = p.y + Math.sin(p.rot) * r;
        const x2 = p.x + Math.cos(p.rot + 2.2) * r * 0.7;
        const y2 = p.y + Math.sin(p.rot + 2.2) * r * 0.7;
        const x3 = p.x + Math.cos(p.rot + 4.3) * r * 0.85;
        const y3 = p.y + Math.sin(p.rot + 4.3) * r * 0.85;
        this.fxGfx.fillTriangle(x1, y1, x2, y2, x3, y3);
      }
      for (let i = this.cryoBursts.length - 1; i >= 0; i--) {
        const p = this.cryoBursts[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.cryoBursts.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = (1 - p.life / p.maxLife) * 0.75;
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillCircle(p.x, p.y, p.size * (1 + p.life * 0.8));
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

  // src/systems/audio.ts
  var SFX_TRACKS = {
    bgm: "assets/audio/lab_bgm.mp3",
    click: "assets/audio/sfx_click.wav",
    slider: "assets/audio/sfx_slider.wav",
    buy: "assets/audio/sfx_buy.wav",
    clink: "assets/audio/sfx_clink.wav",
    flare: "assets/audio/sfx_flare.wav",
    vent: "assets/audio/sfx_vent.wav",
    shatter: "assets/audio/sfx_shatter.wav",
    success: "assets/audio/sfx_success.wav"
  };
  var LabAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "super_material_lab_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.manager.load(SFX_TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    playClick() {
      this.manager.playSfx("click", { volume: 0.55, jitter: 0.05 });
    }
    playSlider() {
      this.manager.playSfx("slider", { volume: 0.35, minGapMs: 70, jitter: 0.08 });
    }
    playBuy() {
      this.manager.playSfx("buy", { volume: 0.7 });
    }
    playClink() {
      this.manager.playSfx("clink", { volume: 0.55, jitter: 0.06 });
    }
    playFlare() {
      this.manager.playSfx("flare", { volume: 0.8 });
    }
    playVent() {
      this.manager.playSfx("vent", { volume: 0.78 });
    }
    playShatter() {
      this.manager.playSfx("shatter", { volume: 0.85 });
    }
    playSuccess() {
      this.manager.playSfx("success", { volume: 0.8 });
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/ui/LabUI.ts
  var PROPERTY_ORDER = ["tensile", "toughness", "density", "thermal"];
  var LabUI = class {
    cb;
    titleOverlay;
    uiRoot;
    btnStart;
    hudMissionTag;
    hudMissionName;
    hudCredits;
    hudScore;
    btnMute;
    btnGlossary;
    hudTempVal;
    hudTempBar;
    hudBalanceVal;
    flareAlertWrap;
    btnCryoVent;
    materialListEl;
    slidersBoxEl;
    activeMatLabelEl;
    specListEl;
    specMatchCountEl;
    btnRunTest;
    graphCanvas;
    modalBackdrop;
    modalKicker;
    modalTitle;
    modalBody;
    modalActions;
    tutorialBanner;
    tutTextEl;
    btnTutNext;
    btnTutSkip;
    onTutNextCb = null;
    onTutSkipCb = null;
    sliderInputs = {};
    sliderValEls = {};
    sliderMarkEls = {};
    modalOpen = false;
    modalPrimaryAction = null;
    constructor(callbacks) {
      this.cb = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.uiRoot = document.getElementById("ui-root");
      this.btnStart = document.getElementById("btn-start-lab");
      this.hudMissionTag = document.getElementById("hud-mission-tag");
      this.hudMissionName = document.getElementById("hud-mission-name");
      this.hudCredits = document.getElementById("hud-credits");
      this.hudScore = document.getElementById("hud-score");
      this.btnMute = document.getElementById("btn-mute");
      this.btnGlossary = document.getElementById("btn-glossary");
      this.hudTempVal = document.getElementById("hud-temp-val");
      this.hudTempBar = document.getElementById("hud-temp-bar");
      this.hudBalanceVal = document.getElementById("hud-balance-val");
      this.flareAlertWrap = document.getElementById("flare-alert-wrap");
      this.btnCryoVent = document.getElementById("btn-cryo-vent");
      this.materialListEl = document.getElementById("material-list");
      this.slidersBoxEl = document.getElementById("sliders-box");
      this.activeMatLabelEl = document.getElementById("active-mat-label");
      this.specListEl = document.getElementById("spec-list");
      this.specMatchCountEl = document.getElementById("spec-match-count");
      this.btnRunTest = document.getElementById("btn-run-test");
      this.graphCanvas = document.getElementById("stress-graph-canvas");
      this.modalBackdrop = document.getElementById("modal-backdrop");
      this.modalKicker = document.getElementById("modal-kicker");
      this.modalTitle = document.getElementById("modal-title");
      this.modalBody = document.getElementById("modal-body");
      this.modalActions = document.getElementById("modal-actions");
      this.tutorialBanner = document.getElementById("tutorial-banner");
      this.tutTextEl = document.getElementById("tut-text");
      this.btnTutNext = document.getElementById("btn-tut-next");
      this.btnTutSkip = document.getElementById("btn-tut-skip");
      this.buildSlidersDOM();
      this.bindEvents();
    }
    setTutorialBanner(html, nextLabel, onNext, onSkip) {
      if (!html) {
        this.tutorialBanner.classList.remove("active");
        this.onTutNextCb = null;
        this.onTutSkipCb = null;
        return;
      }
      this.tutTextEl.innerHTML = html;
      this.btnTutNext.textContent = nextLabel;
      this.onTutNextCb = onNext;
      this.onTutSkipCb = onSkip;
      this.tutorialBanner.classList.add("active");
    }
    isModalOpen() {
      return this.modalOpen;
    }
    triggerPrimaryModalAction() {
      if (this.modalOpen && this.modalPrimaryAction) {
        this.modalPrimaryAction();
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.cb.onStartLab());
      this.btnRunTest.addEventListener("click", () => this.cb.onRunStressTest());
      this.btnCryoVent.addEventListener("click", () => this.cb.onCryoVent());
      this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
      this.btnGlossary.addEventListener("click", () => this.showGlossaryModal());
      this.btnTutNext.addEventListener("click", () => this.onTutNextCb?.());
      this.btnTutSkip.addEventListener("click", () => this.onTutSkipCb?.());
      const tabs = document.querySelectorAll(".mob-tab");
      tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          const targetId = tab.dataset.tab;
          tabs.forEach((t) => t.classList.toggle("active", t === tab));
          document.querySelectorAll(".console-col").forEach((col) => {
            col.classList.toggle("mob-active", col.id === targetId);
          });
        });
      });
    }
    buildSlidersDOM() {
      this.slidersBoxEl.innerHTML = "";
      for (const prop of PROPERTY_ORDER) {
        const meta = PROPERTY_META[prop];
        const row = document.createElement("div");
        row.className = "slider-row";
        const top = document.createElement("div");
        top.className = "slider-top";
        const lbl = document.createElement("span");
        lbl.className = "slider-label";
        lbl.textContent = meta.name;
        const val = document.createElement("span");
        val.className = "slider-val neutral";
        val.textContent = "--";
        top.append(lbl, val);
        const trackWrap = document.createElement("div");
        trackWrap.className = "slider-track-wrap";
        const mark = document.createElement("div");
        mark.className = "slider-target-mark";
        mark.style.display = "none";
        const input = document.createElement("input");
        input.type = "range";
        input.className = "lab-slider";
        input.min = "0";
        input.max = "100";
        input.value = "50";
        input.disabled = true;
        input.addEventListener("input", () => {
          this.cb.onSliderChange(prop, Number(input.value));
        });
        trackWrap.append(mark, input);
        const hint = document.createElement("div");
        hint.className = "slider-hint";
        hint.textContent = meta.shortDef;
        row.append(top, trackWrap, hint);
        this.slidersBoxEl.append(row);
        this.sliderInputs[prop] = input;
        this.sliderValEls[prop] = val;
        this.sliderMarkEls[prop] = mark;
      }
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Sound: OFF" : "Sound: ON";
    }
    render(state) {
      const isPlaying = state.screen !== "title";
      this.titleOverlay.classList.toggle("hidden", isPlaying);
      this.uiRoot.style.display = isPlaying ? "flex" : "none";
      if (!isPlaying) return;
      const mission = MISSIONS[state.missionIndex] || MISSIONS[0];
      this.hudMissionTag.textContent = `Mission ${mission.index + 1} of ${MISSIONS.length}`;
      this.hudMissionName.textContent = mission.title;
      this.hudCredits.textContent = `${state.credits} CR`;
      this.hudScore.textContent = `${state.score}`;
      const temp = Math.round(state.chamberTempC);
      const tempLabel = temp >= 165 ? `${temp}\xB0C (CRITICAL!)` : temp >= 95 ? `${temp}\xB0C (Heating)` : `${temp}\xB0C (Safe)`;
      this.hudTempVal.textContent = tempLabel;
      this.hudTempVal.style.color = temp >= 165 ? "#ff5566" : temp >= 95 ? "#ffb347" : "#5edbff";
      const pct = Math.min(100, Math.max(4, (temp - 20) / 220 * 100));
      this.hudTempBar.style.width = `${pct}%`;
      if (!state.selectedMaterial) {
        this.hudBalanceVal.textContent = "Mount a Material";
        this.hudBalanceVal.style.color = "#98bdd4";
      } else if (state.testPhase === "passed") {
        this.hudBalanceVal.textContent = "EQUILIBRIUM PASSED!";
        this.hudBalanceVal.style.color = "#38e59d";
      } else if (state.testPhase === "failed") {
        this.hudBalanceVal.textContent = "SPECIMEN FAILED";
        this.hudBalanceVal.style.color = "#ff5566";
      } else if (Math.abs(state.balanceAngleDeg) <= 3.5) {
        this.hudBalanceVal.textContent = "Balanced \u2022 Ready!";
        this.hudBalanceVal.style.color = "#38e59d";
      } else {
        const dir = state.balanceAngleDeg > 0 ? "Too Light" : "Heavy Load";
        this.hudBalanceVal.textContent = `${dir} (${Math.abs(Math.round(state.balanceAngleDeg))}\xB0)`;
        this.hudBalanceVal.style.color = "#ffb347";
      }
      this.flareAlertWrap.classList.toggle("active", state.flareActive);
      const isBusy = state.testPhase === "testing" || state.testPhase === "flare";
      this.materialListEl.innerHTML = "";
      for (const mat of MATERIALS) {
        const owned = state.ownedMaterials.includes(mat.id);
        const selected = state.selectedMaterial === mat.id;
        const canAfford = state.credits >= mat.cost;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mat-card";
        if (selected) btn.classList.add("selected");
        if (!owned) btn.classList.add("locked");
        if (!owned && !canAfford) btn.classList.add("unaffordable");
        btn.disabled = isBusy;
        btn.innerHTML = `
        <img class="mat-thumb" src="${mat.thumbPath}" alt="${mat.name}" />
        <div class="mat-info">
          <div class="mat-name">${mat.shortName}</div>
          <div class="mat-meta">
            ${owned ? `<span class="mat-owned">${selected ? "Mounted" : "Owned"}</span>` : `<span class="mat-cost">${mat.cost} CR</span>`}
            ${mat.brittle ? " \u2022 Brittle" : ""}
          </div>
        </div>
      `;
        btn.addEventListener("click", () => this.cb.onSelectOrBuyMaterial(mat.id));
        this.materialListEl.append(btn);
      }
      const matDef = getMaterialById(state.selectedMaterial);
      this.activeMatLabelEl.textContent = matDef ? matDef.name : "No Sample Mounted";
      for (const prop of PROPERTY_ORDER) {
        const input = this.sliderInputs[prop];
        const valEl = this.sliderValEls[prop];
        const markEl = this.sliderMarkEls[prop];
        const rule = mission.specs.find((r) => r.prop === prop);
        if (matDef) {
          input.disabled = isBusy;
          input.min = String(matDef.min[prop]);
          input.max = String(matDef.max[prop]);
          input.value = String(Math.round(state.sliders[prop]));
          const curVal = Math.round(state.sliders[prop]);
          if (rule) {
            const met = rule.op === "gte" ? curVal >= rule.target : curVal <= rule.target;
            valEl.textContent = `${curVal} (${rule.op === "gte" ? "\u2265" : "\u2264"}${rule.target})`;
            valEl.className = `slider-val ${met ? "ok" : "warn"}`;
            const span = Math.max(1, matDef.max[prop] - matDef.min[prop]);
            const ratio = (rule.target - matDef.min[prop]) / span;
            if (ratio >= 0 && ratio <= 1) {
              markEl.style.display = "block";
              markEl.style.left = `${ratio * 100}%`;
            } else {
              markEl.style.display = "none";
            }
          } else {
            valEl.textContent = `${curVal}`;
            valEl.className = "slider-val neutral";
            markEl.style.display = "none";
          }
        } else {
          input.disabled = true;
          input.min = "0";
          input.max = "100";
          input.value = "50";
          valEl.textContent = "--";
          valEl.className = "slider-val neutral";
          markEl.style.display = "none";
        }
      }
      this.specListEl.innerHTML = "";
      let metCount = 0;
      for (const rule of mission.specs) {
        const curVal = state.selectedMaterial ? Math.round(state.sliders[rule.prop]) : 0;
        const met = state.selectedMaterial !== null && (rule.op === "gte" ? curVal >= rule.target : curVal <= rule.target);
        if (met) metCount++;
        const item = document.createElement("div");
        item.className = `spec-item ${met ? "met" : "unmet"}`;
        item.innerHTML = `<span>${rule.label}</span><strong>${met ? "\u2713" : "\u2022"}</strong>`;
        this.specListEl.append(item);
      }
      this.specMatchCountEl.textContent = `${metCount}/${mission.specs.length} Met`;
      this.specMatchCountEl.style.color = metCount === mission.specs.length ? "#38e59d" : "#ffb347";
      this.btnRunTest.disabled = !state.selectedMaterial || isBusy;
      this.btnRunTest.textContent = isBusy ? `TESTING... ${Math.round(state.testProgress * 100)}%` : "RUN STRESS TEST";
      this.drawStressStrainGraph(state);
    }
    drawStressStrainGraph(state) {
      const ctx = this.graphCanvas.getContext("2d");
      if (!ctx) return;
      const w = this.graphCanvas.width;
      const h = this.graphCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(94, 219, 255, 0.14)";
      ctx.lineWidth = 1;
      for (let x = 24; x < w; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 4);
        ctx.lineTo(x, h - 6);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(152, 189, 212, 0.5)";
      ctx.beginPath();
      ctx.moveTo(14, 6);
      ctx.lineTo(14, h - 10);
      ctx.lineTo(w - 8, h - 10);
      ctx.stroke();
      ctx.fillStyle = "#98bdd4";
      ctx.font = 'bold 9px "Chakra Petch", sans-serif';
      ctx.fillText("STRESS-STRAIN", 20, 12);
      if (!state.selectedMaterial) return;
      const mat = getMaterialById(state.selectedMaterial);
      if (!mat) return;
      const strength = state.sliders.tensile / 100;
      const toughness = state.sliders.toughness / 100;
      const maxW = w - 34;
      const maxH = h - 20;
      const endX = 14 + Math.max(18, maxW * (mat.brittle ? 0.18 : 0.35 + toughness * 0.62));
      const peakY = h - 10 - Math.max(8, maxH * strength);
      ctx.fillStyle = mat.brittle ? "rgba(255, 85, 102, 0.22)" : "rgba(56, 217, 255, 0.22)";
      ctx.beginPath();
      ctx.moveTo(14, h - 10);
      ctx.quadraticCurveTo(14 + (endX - 14) * 0.35, peakY, endX, peakY + (mat.brittle ? 0 : 4));
      ctx.lineTo(endX, h - 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = mat.brittle ? "#ff6b7a" : "#38d9ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, h - 10);
      ctx.quadraticCurveTo(14 + (endX - 14) * 0.35, peakY, endX, peakY + (mat.brittle ? 0 : 4));
      ctx.stroke();
      ctx.fillStyle = mat.brittle ? "#ff5566" : "#38e59d";
      ctx.beginPath();
      ctx.arc(endX, peakY + (mat.brittle ? 0 : 4), 3, 0, Math.PI * 2);
      ctx.fill();
    }
    showModal(opts) {
      this.modalKicker.textContent = opts.kicker;
      this.modalTitle.textContent = opts.title;
      this.modalBody.innerHTML = opts.bodyHtml + (opts.factHtml ? `<div class="modal-fact">${opts.factHtml}</div>` : "");
      this.modalActions.innerHTML = "";
      this.modalPrimaryAction = null;
      opts.buttons.forEach((b) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = b.primary ? "btn-primary" : "btn-secondary";
        btn.textContent = b.label;
        btn.addEventListener("click", () => {
          b.onClick();
        });
        this.modalActions.append(btn);
        if (b.primary) {
          this.modalPrimaryAction = b.onClick;
        }
      });
      this.modalOpen = true;
      this.modalBackdrop.classList.add("open");
    }
    closeModal() {
      this.modalOpen = false;
      this.modalPrimaryAction = null;
      this.modalBackdrop.classList.remove("open");
    }
    showConceptPopup(concept, onClose) {
      this.showModal({
        kicker: concept.kicker,
        title: concept.title,
        bodyHtml: `<p>${concept.body}</p>`,
        factHtml: concept.fact,
        buttons: [
          {
            label: "Got It!",
            primary: true,
            onClick: () => {
              this.closeModal();
              onClose();
            }
          }
        ]
      });
    }
    showTestResultModal(result, isFinalMission, lowCredits, onRetry) {
      if (result.passed) {
        const btns = isFinalMission ? [
          {
            label: "Play Again",
            primary: true,
            onClick: () => {
              this.closeModal();
              this.cb.onRestartCampaign();
            }
          }
        ] : [
          {
            label: "Next Mission \u2192",
            primary: true,
            onClick: () => {
              this.closeModal();
              this.cb.onNextMission();
            }
          }
        ];
        this.showModal({
          kicker: isFinalMission ? "All Missions Complete!" : "Stress Test Passed!",
          title: result.reasonTitle,
          bodyHtml: `<p>${result.reasonBody}</p><p style="color:#38e59d;font-weight:700;">+${result.pointsEarned} Lab Score Earned!</p>`,
          factHtml: result.scienceNote,
          buttons: btns
        });
      } else {
        const btns = [
          {
            label: "Adjust & Retry",
            primary: true,
            onClick: () => {
              this.closeModal();
              onRetry();
            }
          }
        ];
        if (lowCredits) {
          btns.unshift({
            label: "Refund Mission Credits",
            primary: false,
            onClick: () => {
              this.closeModal();
              this.cb.onResetMissionCredits();
            }
          });
        }
        this.showModal({
          kicker: "Stress Test Failed \u2014 Learn & Iterate",
          title: result.reasonTitle,
          bodyHtml: `<p>${result.reasonBody}</p>`,
          factHtml: result.scienceNote,
          buttons: btns
        });
      }
    }
    showGlossaryModal() {
      const itemsHtml = Object.values(CONCEPTS).map(
        (c) => `
        <div class="glossary-item">
          <strong>${c.title}</strong>
          <div>${c.body}</div>
        </div>
      `
      ).join("");
      this.showModal({
        kicker: "K\u201312 Materials Science Reference",
        title: "Lab Concept Guide",
        bodyHtml: itemsHtml,
        buttons: [
          {
            label: "Back to Lab",
            primary: true,
            onClick: () => this.closeModal()
          }
        ]
      });
    }
  };

  // src/main.ts
  var LabController = class {
    state;
    scene;
    ui;
    audio;
    paused = false;
    sceneReady = false;
    bestScore = 0;
    flareTriggeredThisRun = false;
    shatterCheckedThisRun = false;
    lastGamepadVent = false;
    constructor(scene) {
      this.scene = scene;
      this.audio = new LabAudio();
      const firstMission = MISSIONS[0];
      this.state = {
        screen: "title",
        missionIndex: 0,
        credits: firstMission.budget,
        score: 0,
        lives: 3,
        ownedMaterials: [],
        selectedMaterial: null,
        sliders: { tensile: 50, toughness: 50, density: 50, thermal: 50 },
        testPhase: "idle",
        testProgress: 0,
        chamberTempC: 22,
        flareActive: false,
        flareVented: false,
        flareTimer: 0,
        balanceAngleDeg: 0,
        completedMissions: 0,
        seenConcepts: [],
        tutorialDone: false,
        player: {
          selectedMaterial: null,
          credits: firstMission.budget,
          mission: 1
        }
      };
      this.ui = new LabUI({
        onStartLab: () => this.startLab(),
        onSelectOrBuyMaterial: (id) => this.selectOrBuyMaterial(id),
        onSliderChange: (prop, val) => this.setSlider(prop, val),
        onRunStressTest: () => this.runStressTest(),
        onCryoVent: () => this.triggerCryoVent(),
        onToggleMute: () => {
          const muted = this.audio.toggleMute();
          this.ui.setMutedLabel(muted);
        },
        onResetMissionCredits: () => this.resetCurrentMissionCredits(),
        onNextMission: () => this.advanceMission(),
        onRestartCampaign: () => this.restartCampaign()
      });
      this.ui.setMutedLabel(this.audio.isMuted());
      this.bindKeyboard();
      this.hydrateSave();
      this.scene.setOnReady(() => {
        this.sceneReady = true;
        this.scene.syncState(this.state);
      });
    }
    async hydrateSave() {
      const saved = await loadState("super_material_lab_v1", {
        bestScore: 0,
        seenConcepts: []
      });
      this.bestScore = saved.bestScore || 0;
    }
    persistSave() {
      if (this.state.score > this.bestScore) {
        this.bestScore = this.state.score;
      }
      void saveState("super_material_lab_v1", {
        bestScore: this.bestScore,
        seenConcepts: this.state.seenConcepts
      });
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (e.code === "Space" || e.code === "Enter") {
          if (this.state.screen === "title") {
            e.preventDefault();
            this.startLab();
            return;
          }
          if (this.ui.isModalOpen()) {
            e.preventDefault();
            this.ui.triggerPrimaryModalAction();
            return;
          }
          if (this.state.flareActive) {
            e.preventDefault();
            this.triggerCryoVent();
            return;
          }
        }
        if (e.code === "KeyM" && !e.repeat) {
          const muted = this.audio.toggleMute();
          this.ui.setMutedLabel(muted);
        }
      });
    }
    startLab() {
      void this.audio.unlockAndStartBgm();
      this.audio.playClick();
      if (this.state.screen !== "title") return;
      this.state.screen = "playing";
      this.syncAll();
      if (!this.state.tutorialDone) {
        this.showTutorialStep(0);
      }
    }
    tutorialStepIdx = 0;
    skipTutorial() {
      this.state.tutorialDone = true;
      this.ui.setTutorialBanner(null, "", () => {
      }, () => {
      });
    }
    showTutorialStep(stepIdx) {
      this.tutorialStepIdx = stepIdx;
      const step = TUTORIAL_STEPS[stepIdx];
      if (!step) {
        this.skipTutorial();
        return;
      }
      const isLast = stepIdx === TUTORIAL_STEPS.length - 1;
      const compactMessages = [
        `<strong>Step 1/3:</strong> Spend Research Credits in the <strong>Material Vault</strong> below\u2014click <strong>Aerogel (45 CR)</strong> to mount it on the 2D balance scale!`,
        `<strong>Step 2/3:</strong> Adjust the <strong>4 Property Sliders</strong> to match the green <strong>Mission Spec Sheet</strong> targets and balance the fulcrum!`,
        `<strong>Step 3/3:</strong> Click <strong>RUN STRESS TEST</strong>! When a sudden <strong>Thermal Flare Surge</strong> erupts, tap <strong>CRYO-VENT (SPACE)</strong> before the flower overheats!`
      ];
      this.ui.setTutorialBanner(
        compactMessages[stepIdx] || step.body,
        isLast ? "Got It!" : "Next \u2192",
        () => {
          this.audio.playClick();
          if (isLast) {
            this.skipTutorial();
          } else {
            this.showTutorialStep(stepIdx + 1);
          }
        },
        () => {
          this.audio.playClick();
          this.skipTutorial();
        }
      );
    }
    maybeShowConcept(conceptId) {
      if (!conceptId) return;
      if (this.state.seenConcepts.includes(conceptId)) return;
      const def = CONCEPTS[conceptId];
      if (!def) return;
      this.state.seenConcepts.push(conceptId);
      this.ui.showConceptPopup(def, () => {
        this.audio.playClick();
      });
    }
    selectOrBuyMaterial(id) {
      if (this.state.testPhase === "testing" || this.state.testPhase === "flare") {
        return false;
      }
      const mat = getMaterialById(id);
      if (!mat) return false;
      const alreadyOwned = this.state.ownedMaterials.includes(id);
      if (!alreadyOwned) {
        if (this.state.credits < mat.cost) {
          this.audio.playClick();
          return false;
        }
        this.state.credits -= mat.cost;
        this.state.ownedMaterials.push(id);
        this.audio.playBuy();
      } else {
        this.audio.playClink();
      }
      this.state.selectedMaterial = id;
      this.state.sliders = { ...mat.base };
      this.state.testPhase = "idle";
      this.state.chamberTempC = 22;
      this.recomputeBalanceAngle();
      this.syncAll();
      if (!this.state.tutorialDone && this.tutorialStepIdx === 0) {
        this.showTutorialStep(1);
      } else if (this.state.tutorialDone && mat.conceptId) {
        this.maybeShowConcept(mat.conceptId);
      }
      return true;
    }
    setSlider(prop, value) {
      if (!this.state.selectedMaterial) return;
      if (this.state.testPhase === "testing" || this.state.testPhase === "flare") return;
      const mat = getMaterialById(this.state.selectedMaterial);
      if (!mat) return;
      const clamped = Math.max(mat.min[prop], Math.min(mat.max[prop], value));
      this.state.sliders[prop] = clamped;
      this.state.testPhase = "idle";
      this.audio.playSlider();
      this.recomputeBalanceAngle();
      this.syncAll();
    }
    recomputeBalanceAngle() {
      if (!this.state.selectedMaterial) {
        this.state.balanceAngleDeg = 0;
        return;
      }
      const mission = MISSIONS[this.state.missionIndex] || MISSIONS[0];
      let deficit = 0;
      for (const rule of mission.specs) {
        const val = this.state.sliders[rule.prop];
        if (rule.op === "gte" && val < rule.target) {
          deficit += (rule.target - val) * 0.42;
        } else if (rule.op === "lte" && val > rule.target) {
          deficit -= (val - rule.target) * 0.55;
        }
      }
      if (deficit === 0) {
        this.state.balanceAngleDeg = 0;
      } else {
        this.state.balanceAngleDeg = import_phaser2.default.Math.Clamp(deficit, -17, 17);
      }
    }
    runStressTest() {
      if (!this.state.selectedMaterial) return;
      if (this.state.testPhase === "testing" || this.state.testPhase === "flare") return;
      this.audio.playClink();
      this.state.testPhase = "testing";
      this.state.testProgress = 0;
      this.state.chamberTempC = 28;
      this.state.flareActive = false;
      this.state.flareVented = false;
      this.state.flareTimer = 0;
      this.flareTriggeredThisRun = false;
      this.shatterCheckedThisRun = false;
      this.syncAll();
    }
    triggerCryoVent() {
      if (!this.state.flareActive) return;
      this.state.flareActive = false;
      this.state.flareVented = true;
      this.state.testPhase = "testing";
      this.state.chamberTempC = Math.max(32, this.state.chamberTempC - 68);
      this.audio.playVent();
      if (this.sceneReady) {
        this.scene.triggerCryoVentFX();
      }
      this.syncAll();
    }
    resetCurrentMissionCredits() {
      const mission = MISSIONS[this.state.missionIndex] || MISSIONS[0];
      this.state.credits = mission.budget;
      this.state.ownedMaterials = [];
      this.state.selectedMaterial = null;
      this.state.testPhase = "idle";
      this.state.chamberTempC = 22;
      this.state.balanceAngleDeg = 0;
      this.audio.playClick();
      this.syncAll();
    }
    advanceMission() {
      if (this.state.missionIndex + 1 < MISSIONS.length) {
        this.state.missionIndex += 1;
        const nextM = MISSIONS[this.state.missionIndex];
        this.state.credits = nextM.budget;
        this.state.ownedMaterials = [];
        this.state.selectedMaterial = null;
        this.state.testPhase = "idle";
        this.state.chamberTempC = 22;
        this.state.balanceAngleDeg = 0;
        this.audio.playClick();
        this.syncAll();
        if (nextM.introConceptId) {
          this.maybeShowConcept(nextM.introConceptId);
        }
      }
    }
    restartCampaign() {
      const first = MISSIONS[0];
      this.state.screen = "playing";
      this.state.missionIndex = 0;
      this.state.credits = first.budget;
      this.state.score = 0;
      this.state.lives = 3;
      this.state.ownedMaterials = [];
      this.state.selectedMaterial = null;
      this.state.testPhase = "idle";
      this.state.testProgress = 0;
      this.state.chamberTempC = 22;
      this.state.flareActive = false;
      this.state.flareVented = false;
      this.state.balanceAngleDeg = 0;
      this.state.completedMissions = 0;
      this.audio.playClick();
      this.syncAll();
    }
    step(dt) {
      if (this.paused) return;
      this.pollGamepad();
      if (this.ui.isModalOpen()) {
        return;
      }
      if (this.state.testPhase === "testing" || this.state.testPhase === "flare") {
        const mission = MISSIONS[this.state.missionIndex] || MISSIONS[0];
        const mat = getMaterialById(this.state.selectedMaterial);
        const testDuration = 4.6;
        this.state.testProgress = Math.min(1, this.state.testProgress + dt / testDuration);
        if (!this.shatterCheckedThisRun && this.state.testProgress >= 0.3) {
          this.shatterCheckedThisRun = true;
          if (mat?.brittle && mission.impactHazard >= 50) {
            this.finishTest({
              passed: false,
              failureType: "shatter",
              reasonTitle: "Brittle Fracture \u2014 Specimen Shattered!",
              reasonBody: `${mat.name} cracked apart under the mission's sudden impact load!`,
              scienceNote: "Key Lesson: Diamond is ultra-hard and stiff, but has very low Toughness. For high-impact missions, choose a tough material like Spider Silk, Carbon Fiber, or Graphene that absorbs energy without shattering!",
              pointsEarned: 0
            });
            return;
          }
        }
        if (!this.flareTriggeredThisRun && this.state.testProgress >= 0.42) {
          this.flareTriggeredThisRun = true;
          this.state.flareActive = true;
          this.state.testPhase = "flare";
          this.state.flareTimer = 0;
          this.audio.playFlare();
          this.syncAll();
          this.maybeShowConcept("thermal_flare");
          return;
        }
        const insulationFactor = Math.max(0.12, 1.08 - this.state.sliders.thermal / 100);
        if (this.state.flareActive) {
          this.state.flareTimer += dt;
          const heatRate = (42 + mission.heatIntensity * 0.65) * insulationFactor;
          this.state.chamberTempC += heatRate * dt;
          if (this.state.chamberTempC >= 195) {
            this.finishTest({
              passed: false,
              failureType: "overheat",
              reasonTitle: `${mission.payloadName} Overheated!`,
              reasonBody: "The blowtorch Thermal Flare Surge pushed chamber heat past 195\xB0C before Cryo-Venting!",
              scienceNote: "Tip: Higher Thermal Insulation slows down heat transfer, giving you more time\u2014and tapping CRYO-VENT (or SPACE) as soon as the flare erupts cools the chamber immediately!",
              pointsEarned: 0
            });
            return;
          }
        } else {
          const steadyRate = (14 + mission.heatIntensity * 0.25) * insulationFactor;
          const targetTemp = 26 + steadyRate * 1.6;
          this.state.chamberTempC += (targetTemp - this.state.chamberTempC) * Math.min(1, dt * 2.2);
        }
        if (this.state.testProgress >= 1) {
          const failedSpecs = mission.specs.filter((rule) => {
            const v = Math.round(this.state.sliders[rule.prop]);
            return rule.op === "gte" ? v < rule.target : v > rule.target;
          });
          if (failedSpecs.length > 0) {
            const missedText = failedSpecs.map((s) => s.label).join(", ");
            this.finishTest({
              passed: false,
              failureType: "spec_fail",
              reasonTitle: "Mission Spec Threshold Not Met",
              reasonBody: `Your sample survived the test rig, but missed: ${missedText}.`,
              scienceNote: `Hint: ${mission.recommendedHint}`,
              pointsEarned: 0
            });
            return;
          }
          const flareBonus = this.state.flareVented ? 75 : 25;
          const creditBonus = this.state.credits;
          const earned = 200 + flareBonus + creditBonus;
          this.finishTest({
            passed: true,
            reasonTitle: `${mission.title} Certified!`,
            reasonBody: `${mat?.name ?? "Your material"} achieved balance equilibrium and passed all engineering stress specs!`,
            scienceNote: mission.successFact,
            pointsEarned: earned
          });
          return;
        }
        this.syncAll();
      }
    }
    finishTest(result) {
      this.state.flareActive = false;
      this.state.testPhase = result.passed ? "passed" : "failed";
      if (result.passed) {
        this.state.score += result.pointsEarned;
        this.state.completedMissions = Math.max(
          this.state.completedMissions,
          this.state.missionIndex + 1
        );
        this.audio.playSuccess();
        if (this.sceneReady) {
          this.scene.triggerSuccessGlowFX();
        }
        this.persistSave();
      } else {
        this.audio.playShatter();
        if (result.failureType === "shatter" && this.sceneReady) {
          this.scene.triggerShatterFX();
        }
      }
      const isFinalMission = this.state.missionIndex >= MISSIONS.length - 1;
      const lowCredits = this.state.credits < 45 && this.state.ownedMaterials.length < 3;
      this.syncAll();
      this.ui.showTestResultModal(result, isFinalMission, lowCredits, () => {
        this.state.testPhase = "idle";
        this.state.chamberTempC = 22;
        this.syncAll();
      });
    }
    pollGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads && pads[0];
      if (!pad) return;
      const aPressed = Boolean(pad.buttons[0]?.pressed);
      if (aPressed && !this.lastGamepadVent) {
        if (this.state.screen === "title") {
          this.startLab();
        } else if (this.ui.isModalOpen()) {
          this.ui.triggerPrimaryModalAction();
        } else if (this.state.flareActive) {
          this.triggerCryoVent();
        }
      }
      this.lastGamepadVent = aPressed;
    }
    syncAll() {
      this.state.player = {
        selectedMaterial: this.state.selectedMaterial,
        credits: this.state.credits,
        mission: this.state.missionIndex + 1
      };
      this.ui.render(this.state);
      if (this.sceneReady) {
        this.scene.syncState(this.state);
      }
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    sim(seconds) {
      const dt = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / dt));
      for (let i = 0; i < steps; i++) {
        this.step(dt);
        if (this.sceneReady) {
          this.scene.stepVisuals(dt);
        }
      }
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const labScene = new LabScene();
    const controller = new LabController(labScene);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#07121e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [labScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          controller.pause();
        });
        canvas.addEventListener("webglcontextrestored", () => {
          controller.resume();
        });
      }
    });
    game.events.on("step", (_time, delta) => {
      controller.step(Math.min(delta / 1e3, 0.05));
    });
    const handle = {
      state: controller.state,
      sim: (seconds) => controller.sim(seconds),
      pause: () => controller.pause(),
      resume: () => controller.resume(),
      startLab: () => controller.startLab(),
      selectOrBuyMaterial: (id) => controller.selectOrBuyMaterial(id),
      setSlider: (prop, value) => controller.setSlider(prop, value),
      runStressTest: () => controller.runStressTest(),
      triggerCryoVent: () => controller.triggerCryoVent(),
      skipTutorial: () => controller.skipTutorial()
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW5tVEFHUi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2RhdGEvbGFiRGF0YS50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3VpL0xhYlVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBBY3RpdmVUZXN0UmVzdWx0LFxuICBHYW1lSGFuZGxlLFxuICBMYWJTdGF0ZSxcbiAgTWF0ZXJpYWxJZCxcbiAgUHJvcGVydHlLZXlcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBDT05DRVBUUyxcbiAgZ2V0TWF0ZXJpYWxCeUlkLFxuICBNSVNTSU9OUyxcbiAgVFVUT1JJQUxfU1RFUFNcbn0gZnJvbSAnLi9kYXRhL2xhYkRhdGEnO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5pbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBMYWJVSSB9IGZyb20gJy4vdWkvTGFiVUknO1xuXG5pbnRlcmZhY2UgU2F2ZWRQcm9ncmVzcyB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBzZWVuQ29uY2VwdHM6IHN0cmluZ1tdO1xufVxuXG5jbGFzcyBMYWJDb250cm9sbGVyIHtcbiAgcHVibGljIHN0YXRlOiBMYWJTdGF0ZTtcbiAgcHJpdmF0ZSBzY2VuZTogTGFiU2NlbmU7XG4gIHByaXZhdGUgdWk6IExhYlVJO1xuICBwcml2YXRlIGF1ZGlvOiBMYWJBdWRpbztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY2VuZVJlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBmbGFyZVRyaWdnZXJlZFRoaXNSdW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaGF0dGVyQ2hlY2tlZFRoaXNSdW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZFZlbnQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogTGFiU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuXG4gICAgY29uc3QgZmlyc3RNaXNzaW9uID0gTUlTU0lPTlNbMF07XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIG1pc3Npb25JbmRleDogMCxcbiAgICAgIGNyZWRpdHM6IGZpcnN0TWlzc2lvbi5idWRnZXQsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgb3duZWRNYXRlcmlhbHM6IFtdLFxuICAgICAgc2VsZWN0ZWRNYXRlcmlhbDogbnVsbCxcbiAgICAgIHNsaWRlcnM6IHsgdGVuc2lsZTogNTAsIHRvdWdobmVzczogNTAsIGRlbnNpdHk6IDUwLCB0aGVybWFsOiA1MCB9LFxuICAgICAgdGVzdFBoYXNlOiAnaWRsZScsXG4gICAgICB0ZXN0UHJvZ3Jlc3M6IDAsXG4gICAgICBjaGFtYmVyVGVtcEM6IDIyLFxuICAgICAgZmxhcmVBY3RpdmU6IGZhbHNlLFxuICAgICAgZmxhcmVWZW50ZWQ6IGZhbHNlLFxuICAgICAgZmxhcmVUaW1lcjogMCxcbiAgICAgIGJhbGFuY2VBbmdsZURlZzogMCxcbiAgICAgIGNvbXBsZXRlZE1pc3Npb25zOiAwLFxuICAgICAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgICAgIHR1dG9yaWFsRG9uZTogZmFsc2UsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc2VsZWN0ZWRNYXRlcmlhbDogbnVsbCxcbiAgICAgICAgY3JlZGl0czogZmlyc3RNaXNzaW9uLmJ1ZGdldCxcbiAgICAgICAgbWlzc2lvbjogMVxuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLnVpID0gbmV3IExhYlVJKHtcbiAgICAgIG9uU3RhcnRMYWI6ICgpID0+IHRoaXMuc3RhcnRMYWIoKSxcbiAgICAgIG9uU2VsZWN0T3JCdXlNYXRlcmlhbDogKGlkKSA9PiB0aGlzLnNlbGVjdE9yQnV5TWF0ZXJpYWwoaWQpLFxuICAgICAgb25TbGlkZXJDaGFuZ2U6IChwcm9wLCB2YWwpID0+IHRoaXMuc2V0U2xpZGVyKHByb3AsIHZhbCksXG4gICAgICBvblJ1blN0cmVzc1Rlc3Q6ICgpID0+IHRoaXMucnVuU3RyZXNzVGVzdCgpLFxuICAgICAgb25DcnlvVmVudDogKCkgPT4gdGhpcy50cmlnZ2VyQ3J5b1ZlbnQoKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVpLnNldE11dGVkTGFiZWwobXV0ZWQpO1xuICAgICAgfSxcbiAgICAgIG9uUmVzZXRNaXNzaW9uQ3JlZGl0czogKCkgPT4gdGhpcy5yZXNldEN1cnJlbnRNaXNzaW9uQ3JlZGl0cygpLFxuICAgICAgb25OZXh0TWlzc2lvbjogKCkgPT4gdGhpcy5hZHZhbmNlTWlzc2lvbigpLFxuICAgICAgb25SZXN0YXJ0Q2FtcGFpZ246ICgpID0+IHRoaXMucmVzdGFydENhbXBhaWduKClcbiAgICB9KTtcblxuICAgIHRoaXMudWkuc2V0TXV0ZWRMYWJlbCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcbiAgICB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICB0aGlzLnNjZW5lLnNldE9uUmVhZHkoKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NlbmUuc3luY1N0YXRlKHRoaXMuc3RhdGUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPignc3VwZXJfbWF0ZXJpYWxfbGFiX3YxJywge1xuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgc2VlbkNvbmNlcHRzOiBbXVxuICAgIH0pO1xuICAgIHRoaXMuYmVzdFNjb3JlID0gc2F2ZWQuYmVzdFNjb3JlIHx8IDA7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zdGF0ZS5zY29yZTtcbiAgICB9XG4gICAgdm9pZCBzYXZlU3RhdGU8U2F2ZWRQcm9ncmVzcz4oJ3N1cGVyX21hdGVyaWFsX2xhYl92MScsIHtcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBzZWVuQ29uY2VwdHM6IHRoaXMuc3RhdGUuc2VlbkNvbmNlcHRzXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydExhYigpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy51aS5pc01vZGFsT3BlbigpKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMudWkudHJpZ2dlclByaW1hcnlNb2RhbEFjdGlvbigpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5zdGF0ZS5mbGFyZUFjdGl2ZSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDcnlvVmVudCgpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGUuY29kZSA9PT0gJ0tleU0nICYmICFlLnJlcGVhdCkge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVpLnNldE11dGVkTGFiZWwobXV0ZWQpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TGFiKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKSByZXR1cm47XG5cbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN5bmNBbGwoKTtcblxuICAgIGlmICghdGhpcy5zdGF0ZS50dXRvcmlhbERvbmUpIHtcbiAgICAgIHRoaXMuc2hvd1R1dG9yaWFsU3RlcCgwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHR1dG9yaWFsU3RlcElkeCA9IDA7XG5cbiAgcHVibGljIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgdGhpcy51aS5zZXRUdXRvcmlhbEJhbm5lcihudWxsLCAnJywgKCkgPT4ge30sICgpID0+IHt9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1R1dG9yaWFsU3RlcChzdGVwSWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcElkeCA9IHN0ZXBJZHg7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3N0ZXBJZHhdO1xuICAgIGlmICghc3RlcCkge1xuICAgICAgdGhpcy5za2lwVHV0b3JpYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgaXNMYXN0ID0gc3RlcElkeCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMTtcbiAgICBjb25zdCBjb21wYWN0TWVzc2FnZXMgPSBbXG4gICAgICBgPHN0cm9uZz5TdGVwIDEvMzo8L3N0cm9uZz4gU3BlbmQgUmVzZWFyY2ggQ3JlZGl0cyBpbiB0aGUgPHN0cm9uZz5NYXRlcmlhbCBWYXVsdDwvc3Ryb25nPiBiZWxvd1x1MjAxNGNsaWNrIDxzdHJvbmc+QWVyb2dlbCAoNDUgQ1IpPC9zdHJvbmc+IHRvIG1vdW50IGl0IG9uIHRoZSAyRCBiYWxhbmNlIHNjYWxlIWAsXG4gICAgICBgPHN0cm9uZz5TdGVwIDIvMzo8L3N0cm9uZz4gQWRqdXN0IHRoZSA8c3Ryb25nPjQgUHJvcGVydHkgU2xpZGVyczwvc3Ryb25nPiB0byBtYXRjaCB0aGUgZ3JlZW4gPHN0cm9uZz5NaXNzaW9uIFNwZWMgU2hlZXQ8L3N0cm9uZz4gdGFyZ2V0cyBhbmQgYmFsYW5jZSB0aGUgZnVsY3J1bSFgLFxuICAgICAgYDxzdHJvbmc+U3RlcCAzLzM6PC9zdHJvbmc+IENsaWNrIDxzdHJvbmc+UlVOIFNUUkVTUyBURVNUPC9zdHJvbmc+ISBXaGVuIGEgc3VkZGVuIDxzdHJvbmc+VGhlcm1hbCBGbGFyZSBTdXJnZTwvc3Ryb25nPiBlcnVwdHMsIHRhcCA8c3Ryb25nPkNSWU8tVkVOVCAoU1BBQ0UpPC9zdHJvbmc+IGJlZm9yZSB0aGUgZmxvd2VyIG92ZXJoZWF0cyFgXG4gICAgXTtcbiAgICB0aGlzLnVpLnNldFR1dG9yaWFsQmFubmVyKFxuICAgICAgY29tcGFjdE1lc3NhZ2VzW3N0ZXBJZHhdIHx8IHN0ZXAuYm9keSxcbiAgICAgIGlzTGFzdCA/ICdHb3QgSXQhJyA6ICdOZXh0IFx1MjE5MicsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIGlmIChpc0xhc3QpIHtcbiAgICAgICAgICB0aGlzLnNraXBUdXRvcmlhbCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2hvd1R1dG9yaWFsU3RlcChzdGVwSWR4ICsgMSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2tpcFR1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgbWF5YmVTaG93Q29uY2VwdChjb25jZXB0SWQ6IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuICAgIGlmICghY29uY2VwdElkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBjb25zdCBkZWYgPSBDT05DRVBUU1tjb25jZXB0SWRdO1xuICAgIGlmICghZGVmKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5zZWVuQ29uY2VwdHMucHVzaChjb25jZXB0SWQpO1xuICAgIHRoaXMudWkuc2hvd0NvbmNlcHRQb3B1cChkZWYsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0T3JCdXlNYXRlcmlhbChpZDogTWF0ZXJpYWxJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnRlc3RQaGFzZSA9PT0gJ3Rlc3RpbmcnIHx8IHRoaXMuc3RhdGUudGVzdFBoYXNlID09PSAnZmxhcmUnKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGNvbnN0IG1hdCA9IGdldE1hdGVyaWFsQnlJZChpZCk7XG4gICAgaWYgKCFtYXQpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGFscmVhZHlPd25lZCA9IHRoaXMuc3RhdGUub3duZWRNYXRlcmlhbHMuaW5jbHVkZXMoaWQpO1xuICAgIGlmICghYWxyZWFkeU93bmVkKSB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5jcmVkaXRzIDwgbWF0LmNvc3QpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgdGhpcy5zdGF0ZS5jcmVkaXRzIC09IG1hdC5jb3N0O1xuICAgICAgdGhpcy5zdGF0ZS5vd25lZE1hdGVyaWFscy5wdXNoKGlkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJ1eSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGluaygpO1xuICAgIH1cblxuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRNYXRlcmlhbCA9IGlkO1xuICAgIHRoaXMuc3RhdGUuc2xpZGVycyA9IHsgLi4ubWF0LmJhc2UgfTtcbiAgICB0aGlzLnN0YXRlLnRlc3RQaGFzZSA9ICdpZGxlJztcbiAgICB0aGlzLnN0YXRlLmNoYW1iZXJUZW1wQyA9IDIyO1xuICAgIHRoaXMucmVjb21wdXRlQmFsYW5jZUFuZ2xlKCk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG5cbiAgICAvLyBBdXRvLWFkdmFuY2UgaW50ZXJhY3RpdmUgdHV0b3JpYWwgZnJvbSBTdGVwIDEgLT4gU3RlcCAyIHdoZW4gZmlyc3QgbWF0ZXJpYWwgaXMgbW91bnRlZCFcbiAgICBpZiAoIXRoaXMuc3RhdGUudHV0b3JpYWxEb25lICYmIHRoaXMudHV0b3JpYWxTdGVwSWR4ID09PSAwKSB7XG4gICAgICB0aGlzLnNob3dUdXRvcmlhbFN0ZXAoMSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsRG9uZSAmJiBtYXQuY29uY2VwdElkKSB7XG4gICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQobWF0LmNvbmNlcHRJZCk7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNldFNsaWRlcihwcm9wOiBQcm9wZXJ0eUtleSwgdmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGF0ZS5zZWxlY3RlZE1hdGVyaWFsKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGUudGVzdFBoYXNlID09PSAndGVzdGluZycgfHwgdGhpcy5zdGF0ZS50ZXN0UGhhc2UgPT09ICdmbGFyZScpIHJldHVybjtcbiAgICBjb25zdCBtYXQgPSBnZXRNYXRlcmlhbEJ5SWQodGhpcy5zdGF0ZS5zZWxlY3RlZE1hdGVyaWFsKTtcbiAgICBpZiAoIW1hdCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KG1hdC5taW5bcHJvcF0sIE1hdGgubWluKG1hdC5tYXhbcHJvcF0sIHZhbHVlKSk7XG4gICAgdGhpcy5zdGF0ZS5zbGlkZXJzW3Byb3BdID0gY2xhbXBlZDtcbiAgICB0aGlzLnN0YXRlLnRlc3RQaGFzZSA9ICdpZGxlJztcbiAgICB0aGlzLmF1ZGlvLnBsYXlTbGlkZXIoKTtcbiAgICB0aGlzLnJlY29tcHV0ZUJhbGFuY2VBbmdsZSgpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVCYWxhbmNlQW5nbGUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLnNlbGVjdGVkTWF0ZXJpYWwpIHtcbiAgICAgIHRoaXMuc3RhdGUuYmFsYW5jZUFuZ2xlRGVnID0gMDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3RoaXMuc3RhdGUubWlzc2lvbkluZGV4XSB8fCBNSVNTSU9OU1swXTtcbiAgICAvLyBCYWxhbmNlIHNjYWxlIGFuZ2xlIHJlZmxlY3RzIGhvdyBjbG9zZSB0aGUgc3BlY2ltZW4ncyB0dW5lZCBwcm9wZXJ0aWVzIGFyZSB0byBtaXNzaW9uIGVxdWlsaWJyaXVtXG4gICAgbGV0IGRlZmljaXQgPSAwO1xuICAgIGZvciAoY29uc3QgcnVsZSBvZiBtaXNzaW9uLnNwZWNzKSB7XG4gICAgICBjb25zdCB2YWwgPSB0aGlzLnN0YXRlLnNsaWRlcnNbcnVsZS5wcm9wXTtcbiAgICAgIGlmIChydWxlLm9wID09PSAnZ3RlJyAmJiB2YWwgPCBydWxlLnRhcmdldCkge1xuICAgICAgICBkZWZpY2l0ICs9IChydWxlLnRhcmdldCAtIHZhbCkgKiAwLjQyO1xuICAgICAgfSBlbHNlIGlmIChydWxlLm9wID09PSAnbHRlJyAmJiB2YWwgPiBydWxlLnRhcmdldCkge1xuICAgICAgICBkZWZpY2l0IC09ICh2YWwgLSBydWxlLnRhcmdldCkgKiAwLjU1O1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBTbGlnaHQgZGVuc2l0eSBiaWFzIHNvIHVsdHJhLWxpZ2h0IGFlcm9nZWwgbGlmdHMgZ2VudGx5IHVubGVzcyB0dW5lZFxuICAgIGlmIChkZWZpY2l0ID09PSAwKSB7XG4gICAgICB0aGlzLnN0YXRlLmJhbGFuY2VBbmdsZURlZyA9IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUuYmFsYW5jZUFuZ2xlRGVnID0gUGhhc2VyLk1hdGguQ2xhbXAoZGVmaWNpdCwgLTE3LCAxNyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJ1blN0cmVzc1Rlc3QoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLnNlbGVjdGVkTWF0ZXJpYWwpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS50ZXN0UGhhc2UgPT09ICd0ZXN0aW5nJyB8fCB0aGlzLnN0YXRlLnRlc3RQaGFzZSA9PT0gJ2ZsYXJlJykgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpbmsoKTtcbiAgICB0aGlzLnN0YXRlLnRlc3RQaGFzZSA9ICd0ZXN0aW5nJztcbiAgICB0aGlzLnN0YXRlLnRlc3RQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5zdGF0ZS5jaGFtYmVyVGVtcEMgPSAyODtcbiAgICB0aGlzLnN0YXRlLmZsYXJlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5mbGFyZVZlbnRlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUuZmxhcmVUaW1lciA9IDA7XG4gICAgdGhpcy5mbGFyZVRyaWdnZXJlZFRoaXNSdW4gPSBmYWxzZTtcbiAgICB0aGlzLnNoYXR0ZXJDaGVja2VkVGhpc1J1biA9IGZhbHNlO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDcnlvVmVudCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUuZmxhcmVBY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLmZsYXJlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5mbGFyZVZlbnRlZCA9IHRydWU7XG4gICAgdGhpcy5zdGF0ZS50ZXN0UGhhc2UgPSAndGVzdGluZyc7XG4gICAgdGhpcy5zdGF0ZS5jaGFtYmVyVGVtcEMgPSBNYXRoLm1heCgzMiwgdGhpcy5zdGF0ZS5jaGFtYmVyVGVtcEMgLSA2OCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VmVudCgpO1xuICAgIGlmICh0aGlzLnNjZW5lUmVhZHkpIHtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlckNyeW9WZW50RlgoKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0Q3VycmVudE1pc3Npb25DcmVkaXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG1pc3Npb24gPSBNSVNTSU9OU1t0aGlzLnN0YXRlLm1pc3Npb25JbmRleF0gfHwgTUlTU0lPTlNbMF07XG4gICAgdGhpcy5zdGF0ZS5jcmVkaXRzID0gbWlzc2lvbi5idWRnZXQ7XG4gICAgdGhpcy5zdGF0ZS5vd25lZE1hdGVyaWFscyA9IFtdO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRNYXRlcmlhbCA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS50ZXN0UGhhc2UgPSAnaWRsZSc7XG4gICAgdGhpcy5zdGF0ZS5jaGFtYmVyVGVtcEMgPSAyMjtcbiAgICB0aGlzLnN0YXRlLmJhbGFuY2VBbmdsZURlZyA9IDA7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZU1pc3Npb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUubWlzc2lvbkluZGV4ICsgMSA8IE1JU1NJT05TLmxlbmd0aCkge1xuICAgICAgdGhpcy5zdGF0ZS5taXNzaW9uSW5kZXggKz0gMTtcbiAgICAgIGNvbnN0IG5leHRNID0gTUlTU0lPTlNbdGhpcy5zdGF0ZS5taXNzaW9uSW5kZXhdO1xuICAgICAgdGhpcy5zdGF0ZS5jcmVkaXRzID0gbmV4dE0uYnVkZ2V0O1xuICAgICAgdGhpcy5zdGF0ZS5vd25lZE1hdGVyaWFscyA9IFtdO1xuICAgICAgdGhpcy5zdGF0ZS5zZWxlY3RlZE1hdGVyaWFsID0gbnVsbDtcbiAgICAgIHRoaXMuc3RhdGUudGVzdFBoYXNlID0gJ2lkbGUnO1xuICAgICAgdGhpcy5zdGF0ZS5jaGFtYmVyVGVtcEMgPSAyMjtcbiAgICAgIHRoaXMuc3RhdGUuYmFsYW5jZUFuZ2xlRGVnID0gMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcblxuICAgICAgaWYgKG5leHRNLmludHJvQ29uY2VwdElkKSB7XG4gICAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdChuZXh0TS5pbnRyb0NvbmNlcHRJZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXN0YXJ0Q2FtcGFpZ24oKTogdm9pZCB7XG4gICAgY29uc3QgZmlyc3QgPSBNSVNTSU9OU1swXTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRlLm1pc3Npb25JbmRleCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5jcmVkaXRzID0gZmlyc3QuYnVkZ2V0O1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RhdGUubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RhdGUub3duZWRNYXRlcmlhbHMgPSBbXTtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkTWF0ZXJpYWwgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUudGVzdFBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMuc3RhdGUudGVzdFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnN0YXRlLmNoYW1iZXJUZW1wQyA9IDIyO1xuICAgIHRoaXMuc3RhdGUuZmxhcmVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmZsYXJlVmVudGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5iYWxhbmNlQW5nbGVEZWcgPSAwO1xuICAgIHRoaXMuc3RhdGUuY29tcGxldGVkTWlzc2lvbnMgPSAwO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG5cbiAgICAvLyBQYXVzZSBhY3RpdmUgc3RyZXNzLXRlc3QgdGltZXIgd2hpbGUgYSBtb2RhbCBleHBsYW5hdGlvbiBpcyBvcGVuIHNvIEstMTIgbGVhcm5lcnMgY2FuIHJlYWQgY2FsbWx5IVxuICAgIGlmICh0aGlzLnVpLmlzTW9kYWxPcGVuKCkpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS50ZXN0UGhhc2UgPT09ICd0ZXN0aW5nJyB8fCB0aGlzLnN0YXRlLnRlc3RQaGFzZSA9PT0gJ2ZsYXJlJykge1xuICAgICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3RoaXMuc3RhdGUubWlzc2lvbkluZGV4XSB8fCBNSVNTSU9OU1swXTtcbiAgICAgIGNvbnN0IG1hdCA9IGdldE1hdGVyaWFsQnlJZCh0aGlzLnN0YXRlLnNlbGVjdGVkTWF0ZXJpYWwpO1xuICAgICAgY29uc3QgdGVzdER1cmF0aW9uID0gNC42O1xuXG4gICAgICB0aGlzLnN0YXRlLnRlc3RQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuc3RhdGUudGVzdFByb2dyZXNzICsgZHQgLyB0ZXN0RHVyYXRpb24pO1xuXG4gICAgICAvLyAxLiBDaGVjayBCcml0dGxlIEltcGFjdCBTaGF0dGVyIGVhcmx5IGluIHRlc3QgKH4zMCUgcHJvZ3Jlc3MpXG4gICAgICBpZiAoIXRoaXMuc2hhdHRlckNoZWNrZWRUaGlzUnVuICYmIHRoaXMuc3RhdGUudGVzdFByb2dyZXNzID49IDAuMykge1xuICAgICAgICB0aGlzLnNoYXR0ZXJDaGVja2VkVGhpc1J1biA9IHRydWU7XG4gICAgICAgIGlmIChtYXQ/LmJyaXR0bGUgJiYgbWlzc2lvbi5pbXBhY3RIYXphcmQgPj0gNTApIHtcbiAgICAgICAgICB0aGlzLmZpbmlzaFRlc3Qoe1xuICAgICAgICAgICAgcGFzc2VkOiBmYWxzZSxcbiAgICAgICAgICAgIGZhaWx1cmVUeXBlOiAnc2hhdHRlcicsXG4gICAgICAgICAgICByZWFzb25UaXRsZTogJ0JyaXR0bGUgRnJhY3R1cmUgXHUyMDE0IFNwZWNpbWVuIFNoYXR0ZXJlZCEnLFxuICAgICAgICAgICAgcmVhc29uQm9keTogYCR7bWF0Lm5hbWV9IGNyYWNrZWQgYXBhcnQgdW5kZXIgdGhlIG1pc3Npb24ncyBzdWRkZW4gaW1wYWN0IGxvYWQhYCxcbiAgICAgICAgICAgIHNjaWVuY2VOb3RlOlxuICAgICAgICAgICAgICAnS2V5IExlc3NvbjogRGlhbW9uZCBpcyB1bHRyYS1oYXJkIGFuZCBzdGlmZiwgYnV0IGhhcyB2ZXJ5IGxvdyBUb3VnaG5lc3MuIEZvciBoaWdoLWltcGFjdCBtaXNzaW9ucywgY2hvb3NlIGEgdG91Z2ggbWF0ZXJpYWwgbGlrZSBTcGlkZXIgU2lsaywgQ2FyYm9uIEZpYmVyLCBvciBHcmFwaGVuZSB0aGF0IGFic29yYnMgZW5lcmd5IHdpdGhvdXQgc2hhdHRlcmluZyEnLFxuICAgICAgICAgICAgcG9pbnRzRWFybmVkOiAwXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIDIuIFRyaWdnZXIgU3VkZGVuIEJsb3d0b3JjaCBUaGVybWFsIEZsYXJlIFN1cmdlIGF0IH40MiUgcHJvZ3Jlc3MhXG4gICAgICBpZiAoIXRoaXMuZmxhcmVUcmlnZ2VyZWRUaGlzUnVuICYmIHRoaXMuc3RhdGUudGVzdFByb2dyZXNzID49IDAuNDIpIHtcbiAgICAgICAgdGhpcy5mbGFyZVRyaWdnZXJlZFRoaXNSdW4gPSB0cnVlO1xuICAgICAgICB0aGlzLnN0YXRlLmZsYXJlQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zdGF0ZS50ZXN0UGhhc2UgPSAnZmxhcmUnO1xuICAgICAgICB0aGlzLnN0YXRlLmZsYXJlVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlGbGFyZSgpO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgICAgLy8gRmlyc3QtdGltZSBjb25jZXB0IHBvcHVwIGV4cGxhaW5zIHRoZXJtYWwgZmxhcmUgc3VyZ2VzICh0aW1lciBwYXVzZXMgd2hpbGUgcmVhZGluZyEpXG4gICAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdCgndGhlcm1hbF9mbGFyZScpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIDMuIFRlbXBlcmF0dXJlIHBoeXNpY3NcbiAgICAgIGNvbnN0IGluc3VsYXRpb25GYWN0b3IgPSBNYXRoLm1heCgwLjEyLCAxLjA4IC0gdGhpcy5zdGF0ZS5zbGlkZXJzLnRoZXJtYWwgLyAxMDApO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuZmxhcmVBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5mbGFyZVRpbWVyICs9IGR0O1xuICAgICAgICBjb25zdCBoZWF0UmF0ZSA9ICg0MiArIG1pc3Npb24uaGVhdEludGVuc2l0eSAqIDAuNjUpICogaW5zdWxhdGlvbkZhY3RvcjtcbiAgICAgICAgdGhpcy5zdGF0ZS5jaGFtYmVyVGVtcEMgKz0gaGVhdFJhdGUgKiBkdDtcblxuICAgICAgICAvLyBJZiBwbGF5ZXIgZG9lc24ndCB2ZW50IGluIHRpbWUgYW5kIHBheWxvYWQgb3ZlcmhlYXRzIHBhc3QgMTk1XHUwMEIwQyAtPiBmYWlsIVxuICAgICAgICBpZiAodGhpcy5zdGF0ZS5jaGFtYmVyVGVtcEMgPj0gMTk1KSB7XG4gICAgICAgICAgdGhpcy5maW5pc2hUZXN0KHtcbiAgICAgICAgICAgIHBhc3NlZDogZmFsc2UsXG4gICAgICAgICAgICBmYWlsdXJlVHlwZTogJ292ZXJoZWF0JyxcbiAgICAgICAgICAgIHJlYXNvblRpdGxlOiBgJHttaXNzaW9uLnBheWxvYWROYW1lfSBPdmVyaGVhdGVkIWAsXG4gICAgICAgICAgICByZWFzb25Cb2R5OlxuICAgICAgICAgICAgICAnVGhlIGJsb3d0b3JjaCBUaGVybWFsIEZsYXJlIFN1cmdlIHB1c2hlZCBjaGFtYmVyIGhlYXQgcGFzdCAxOTVcdTAwQjBDIGJlZm9yZSBDcnlvLVZlbnRpbmchJyxcbiAgICAgICAgICAgIHNjaWVuY2VOb3RlOlxuICAgICAgICAgICAgICAnVGlwOiBIaWdoZXIgVGhlcm1hbCBJbnN1bGF0aW9uIHNsb3dzIGRvd24gaGVhdCB0cmFuc2ZlciwgZ2l2aW5nIHlvdSBtb3JlIHRpbWVcdTIwMTRhbmQgdGFwcGluZyBDUllPLVZFTlQgKG9yIFNQQUNFKSBhcyBzb29uIGFzIHRoZSBmbGFyZSBlcnVwdHMgY29vbHMgdGhlIGNoYW1iZXIgaW1tZWRpYXRlbHkhJyxcbiAgICAgICAgICAgIHBvaW50c0Vhcm5lZDogMFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc3RlYWR5UmF0ZSA9ICgxNCArIG1pc3Npb24uaGVhdEludGVuc2l0eSAqIDAuMjUpICogaW5zdWxhdGlvbkZhY3RvcjtcbiAgICAgICAgY29uc3QgdGFyZ2V0VGVtcCA9IDI2ICsgc3RlYWR5UmF0ZSAqIDEuNjtcbiAgICAgICAgdGhpcy5zdGF0ZS5jaGFtYmVyVGVtcEMgKz0gKHRhcmdldFRlbXAgLSB0aGlzLnN0YXRlLmNoYW1iZXJUZW1wQykgKiBNYXRoLm1pbigxLCBkdCAqIDIuMik7XG4gICAgICB9XG5cbiAgICAgIC8vIDQuIENvbXBsZXRlIHRlc3QgYXQgMTAwJSBwcm9ncmVzc1xuICAgICAgaWYgKHRoaXMuc3RhdGUudGVzdFByb2dyZXNzID49IDEpIHtcbiAgICAgICAgY29uc3QgZmFpbGVkU3BlY3MgPSBtaXNzaW9uLnNwZWNzLmZpbHRlcigocnVsZSkgPT4ge1xuICAgICAgICAgIGNvbnN0IHYgPSBNYXRoLnJvdW5kKHRoaXMuc3RhdGUuc2xpZGVyc1tydWxlLnByb3BdKTtcbiAgICAgICAgICByZXR1cm4gcnVsZS5vcCA9PT0gJ2d0ZScgPyB2IDwgcnVsZS50YXJnZXQgOiB2ID4gcnVsZS50YXJnZXQ7XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChmYWlsZWRTcGVjcy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgY29uc3QgbWlzc2VkVGV4dCA9IGZhaWxlZFNwZWNzLm1hcCgocykgPT4gcy5sYWJlbCkuam9pbignLCAnKTtcbiAgICAgICAgICB0aGlzLmZpbmlzaFRlc3Qoe1xuICAgICAgICAgICAgcGFzc2VkOiBmYWxzZSxcbiAgICAgICAgICAgIGZhaWx1cmVUeXBlOiAnc3BlY19mYWlsJyxcbiAgICAgICAgICAgIHJlYXNvblRpdGxlOiAnTWlzc2lvbiBTcGVjIFRocmVzaG9sZCBOb3QgTWV0JyxcbiAgICAgICAgICAgIHJlYXNvbkJvZHk6IGBZb3VyIHNhbXBsZSBzdXJ2aXZlZCB0aGUgdGVzdCByaWcsIGJ1dCBtaXNzZWQ6ICR7bWlzc2VkVGV4dH0uYCxcbiAgICAgICAgICAgIHNjaWVuY2VOb3RlOiBgSGludDogJHttaXNzaW9uLnJlY29tbWVuZGVkSGludH1gLFxuICAgICAgICAgICAgcG9pbnRzRWFybmVkOiAwXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUEFTU0VEIVxuICAgICAgICBjb25zdCBmbGFyZUJvbnVzID0gdGhpcy5zdGF0ZS5mbGFyZVZlbnRlZCA/IDc1IDogMjU7XG4gICAgICAgIGNvbnN0IGNyZWRpdEJvbnVzID0gdGhpcy5zdGF0ZS5jcmVkaXRzO1xuICAgICAgICBjb25zdCBlYXJuZWQgPSAyMDAgKyBmbGFyZUJvbnVzICsgY3JlZGl0Qm9udXM7XG4gICAgICAgIHRoaXMuZmluaXNoVGVzdCh7XG4gICAgICAgICAgcGFzc2VkOiB0cnVlLFxuICAgICAgICAgIHJlYXNvblRpdGxlOiBgJHttaXNzaW9uLnRpdGxlfSBDZXJ0aWZpZWQhYCxcbiAgICAgICAgICByZWFzb25Cb2R5OiBgJHttYXQ/Lm5hbWUgPz8gJ1lvdXIgbWF0ZXJpYWwnfSBhY2hpZXZlZCBiYWxhbmNlIGVxdWlsaWJyaXVtIGFuZCBwYXNzZWQgYWxsIGVuZ2luZWVyaW5nIHN0cmVzcyBzcGVjcyFgLFxuICAgICAgICAgIHNjaWVuY2VOb3RlOiBtaXNzaW9uLnN1Y2Nlc3NGYWN0LFxuICAgICAgICAgIHBvaW50c0Vhcm5lZDogZWFybmVkXG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoVGVzdChyZXN1bHQ6IEFjdGl2ZVRlc3RSZXN1bHQpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmZsYXJlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS50ZXN0UGhhc2UgPSByZXN1bHQucGFzc2VkID8gJ3Bhc3NlZCcgOiAnZmFpbGVkJztcblxuICAgIGlmIChyZXN1bHQucGFzc2VkKSB7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IHJlc3VsdC5wb2ludHNFYXJuZWQ7XG4gICAgICB0aGlzLnN0YXRlLmNvbXBsZXRlZE1pc3Npb25zID0gTWF0aC5tYXgoXG4gICAgICAgIHRoaXMuc3RhdGUuY29tcGxldGVkTWlzc2lvbnMsXG4gICAgICAgIHRoaXMuc3RhdGUubWlzc2lvbkluZGV4ICsgMVxuICAgICAgKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN1Y2Nlc3MoKTtcbiAgICAgIGlmICh0aGlzLnNjZW5lUmVhZHkpIHtcbiAgICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyU3VjY2Vzc0dsb3dGWCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTaGF0dGVyKCk7XG4gICAgICBpZiAocmVzdWx0LmZhaWx1cmVUeXBlID09PSAnc2hhdHRlcicgJiYgdGhpcy5zY2VuZVJlYWR5KSB7XG4gICAgICAgIHRoaXMuc2NlbmUudHJpZ2dlclNoYXR0ZXJGWCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGlzRmluYWxNaXNzaW9uID0gdGhpcy5zdGF0ZS5taXNzaW9uSW5kZXggPj0gTUlTU0lPTlMubGVuZ3RoIC0gMTtcbiAgICBjb25zdCBsb3dDcmVkaXRzID0gdGhpcy5zdGF0ZS5jcmVkaXRzIDwgNDUgJiYgdGhpcy5zdGF0ZS5vd25lZE1hdGVyaWFscy5sZW5ndGggPCAzO1xuXG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgdGhpcy51aS5zaG93VGVzdFJlc3VsdE1vZGFsKHJlc3VsdCwgaXNGaW5hbE1pc3Npb24sIGxvd0NyZWRpdHMsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhdGUudGVzdFBoYXNlID0gJ2lkbGUnO1xuICAgICAgdGhpcy5zdGF0ZS5jaGFtYmVyVGVtcEMgPSAyMjtcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzICYmIHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcbiAgICBjb25zdCBhUHJlc3NlZCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICAgIGlmIChhUHJlc3NlZCAmJiAhdGhpcy5sYXN0R2FtZXBhZFZlbnQpIHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0TGFiKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudWkuaXNNb2RhbE9wZW4oKSkge1xuICAgICAgICB0aGlzLnVpLnRyaWdnZXJQcmltYXJ5TW9kYWxBY3Rpb24oKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5mbGFyZUFjdGl2ZSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDcnlvVmVudCgpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmxhc3RHYW1lcGFkVmVudCA9IGFQcmVzc2VkO1xuICB9XG5cbiAgcHVibGljIHN5bmNBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIgPSB7XG4gICAgICBzZWxlY3RlZE1hdGVyaWFsOiB0aGlzLnN0YXRlLnNlbGVjdGVkTWF0ZXJpYWwsXG4gICAgICBjcmVkaXRzOiB0aGlzLnN0YXRlLmNyZWRpdHMsXG4gICAgICBtaXNzaW9uOiB0aGlzLnN0YXRlLm1pc3Npb25JbmRleCArIDFcbiAgICB9O1xuICAgIHRoaXMudWkucmVuZGVyKHRoaXMuc3RhdGUpO1xuICAgIGlmICh0aGlzLnNjZW5lUmVhZHkpIHtcbiAgICAgIHRoaXMuc2NlbmUuc3luY1N0YXRlKHRoaXMuc3RhdGUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gMSAvIDYwO1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gZHQpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICBpZiAodGhpcy5zY2VuZVJlYWR5KSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RlcFZpc3VhbHMoZHQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IGxhYlNjZW5lID0gbmV3IExhYlNjZW5lKCk7XG4gIGNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgTGFiQ29udHJvbGxlcihsYWJTY2VuZSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMjFlJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVJcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInXG4gICAgfSxcbiAgICBzY2VuZTogW2xhYlNjZW5lXVxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGNvbnRyb2xsZXIucGF1c2UoKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBjb250cm9sbGVyLnJlc3VtZSgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBEcml2ZSBzaW11bGF0aW9uIGxvb3Agc3luY2VkIHRvIFBoYXNlcidzIHN0ZXBcbiAgZ2FtZS5ldmVudHMub24oJ3N0ZXAnLCAoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcikgPT4ge1xuICAgIGNvbnRyb2xsZXIuc3RlcChNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpKTtcbiAgfSk7XG5cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIHN0YXRlOiBjb250cm9sbGVyLnN0YXRlLFxuICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4gY29udHJvbGxlci5zaW0oc2Vjb25kcyksXG4gICAgcGF1c2U6ICgpID0+IGNvbnRyb2xsZXIucGF1c2UoKSxcbiAgICByZXN1bWU6ICgpID0+IGNvbnRyb2xsZXIucmVzdW1lKCksXG4gICAgc3RhcnRMYWI6ICgpID0+IGNvbnRyb2xsZXIuc3RhcnRMYWIoKSxcbiAgICBzZWxlY3RPckJ1eU1hdGVyaWFsOiAoaWQ6IE1hdGVyaWFsSWQpID0+IGNvbnRyb2xsZXIuc2VsZWN0T3JCdXlNYXRlcmlhbChpZCksXG4gICAgc2V0U2xpZGVyOiAocHJvcDogUHJvcGVydHlLZXksIHZhbHVlOiBudW1iZXIpID0+IGNvbnRyb2xsZXIuc2V0U2xpZGVyKHByb3AsIHZhbHVlKSxcbiAgICBydW5TdHJlc3NUZXN0OiAoKSA9PiBjb250cm9sbGVyLnJ1blN0cmVzc1Rlc3QoKSxcbiAgICB0cmlnZ2VyQ3J5b1ZlbnQ6ICgpID0+IGNvbnRyb2xsZXIudHJpZ2dlckNyeW9WZW50KCksXG4gICAgc2tpcFR1dG9yaWFsOiAoKSA9PiBjb250cm9sbGVyLnNraXBUdXRvcmlhbCgpXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB7IENvbmNlcHREZWYsIE1hdGVyaWFsRGVmLCBNaXNzaW9uRGVmLCBQcm9wZXJ0eUtleSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBST1BFUlRZX01FVEE6IFJlY29yZDxcbiAgUHJvcGVydHlLZXksXG4gIHsgbmFtZTogc3RyaW5nOyB1bml0OiBzdHJpbmc7IHNob3J0RGVmOiBzdHJpbmc7IGxvd2VySXNCZXR0ZXI/OiBib29sZWFuIH1cbj4gPSB7XG4gIHRlbnNpbGU6IHtcbiAgICBuYW1lOiAnVGVuc2lsZSBTdHJlbmd0aCcsXG4gICAgdW5pdDogJ0dQYSonLFxuICAgIHNob3J0RGVmOiAnUmVzaXN0cyBwdWxsaW5nIGFwYXJ0J1xuICB9LFxuICB0b3VnaG5lc3M6IHtcbiAgICBuYW1lOiAnVG91Z2huZXNzJyxcbiAgICB1bml0OiAnTUovbVx1MDBCMyonLFxuICAgIHNob3J0RGVmOiAnQWJzb3JicyBpbXBhY3RzIHdpdGhvdXQgc2hhdHRlcmluZydcbiAgfSxcbiAgZGVuc2l0eToge1xuICAgIG5hbWU6ICdEZW5zaXR5JyxcbiAgICB1bml0OiAna2cvbVx1MDBCMyonLFxuICAgIHNob3J0RGVmOiAnV2VpZ2h0IGZvciBpdHMgc2l6ZSAobG93ZXIgPSBsaWdodGVyKScsXG4gICAgbG93ZXJJc0JldHRlcjogdHJ1ZVxuICB9LFxuICB0aGVybWFsOiB7XG4gICAgbmFtZTogJ1RoZXJtYWwgSW5zdWxhdGlvbicsXG4gICAgdW5pdDogJ1ItSWR4JyxcbiAgICBzaG9ydERlZjogJ0Jsb2NrcyBleHRyZW1lIGhlYXQgJiBjb2xkJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgTUFURVJJQUxTOiBNYXRlcmlhbERlZltdID0gW1xuICB7XG4gICAgaWQ6ICdhZXJvZ2VsJyxcbiAgICBuYW1lOiAnU2lsaWNhIEFlcm9nZWwnLFxuICAgIHNob3J0TmFtZTogJ0Flcm9nZWwnLFxuICAgIGNvc3Q6IDQ1LFxuICAgIHNwcml0ZUtleTogJ21hdF9hZXJvZ2VsJyxcbiAgICB0aHVtYlBhdGg6ICdhc3NldHMvc3ByaXRlcy9tYXRfYWVyb2dlbC5wbmcnLFxuICAgIHRhZ2xpbmU6ICc5OS44JSB0cmFwcGVkIGFpciBcdTIwMjIgVWx0cmEtbGlnaHQgaGVhdCBibG9ja2VyJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdTaWxpY2EgQWVyb2dlbCBpcyBuaWNrbmFtZWQgXCJmcm96ZW4gc21va2UuXCIgSXRzIHRpbnkgYWlyLWZpbGxlZCBnbGFzcyBwb3JlcyBibG9jayBhIDEsMDAwXHUwMEIwQyBibG93dG9yY2ggZmxhbWUganVzdCBpbmNoZXMgZnJvbSBhIGRlbGljYXRlIGZsb3dlciEnLFxuICAgIGJhc2U6IHsgdGVuc2lsZTogMjQsIHRvdWdobmVzczogMzIsIGRlbnNpdHk6IDgsIHRoZXJtYWw6IDk0IH0sXG4gICAgbWluOiB7IHRlbnNpbGU6IDEyLCB0b3VnaG5lc3M6IDE4LCBkZW5zaXR5OiA0LCB0aGVybWFsOiA3OCB9LFxuICAgIG1heDogeyB0ZW5zaWxlOiA0MiwgdG91Z2huZXNzOiA1OCwgZGVuc2l0eTogMjQsIHRoZXJtYWw6IDEwMCB9LFxuICAgIGNvbmNlcHRJZDogJ2Flcm9nZWxfYWlyJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdzcGlkZXJfc2lsaycsXG4gICAgbmFtZTogJ1NwaWRlciBTaWxrJyxcbiAgICBzaG9ydE5hbWU6ICdTcGlkZXIgU2lsaycsXG4gICAgY29zdDogNjAsXG4gICAgc3ByaXRlS2V5OiAnbWF0X3NwaWRlcl9zaWxrJyxcbiAgICB0aHVtYlBhdGg6ICdhc3NldHMvc3ByaXRlcy9tYXRfc3BpZGVyX3NpbGsucG5nJyxcbiAgICB0YWdsaW5lOiAnU3RyZXRjaHkgJiBzdXBlci10b3VnaCBcdTIwMjIgQWJzb3JicyBodWdlIHNob2NrJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdTcGlkZXIgc2lsayBjYW4gc3RyZXRjaCB1cCB0byA0MCUgb2YgaXRzIGxlbmd0aCEgVGhhdCBlbGFzdGljIHN0cmV0Y2ggbGV0cyBpdCBhYnNvcmIgbWFzc2l2ZSBpbXBhY3QgZW5lcmd5IHdpdGhvdXQgc25hcHBpbmdcdTIwMTRtYWtpbmcgaXQgdG91Z2hlciB0aGFuIHN0ZWVsIGJ5IHdlaWdodC4nLFxuICAgIGJhc2U6IHsgdGVuc2lsZTogNzYsIHRvdWdobmVzczogOTIsIGRlbnNpdHk6IDI0LCB0aGVybWFsOiA2NCB9LFxuICAgIG1pbjogeyB0ZW5zaWxlOiA2MCwgdG91Z2huZXNzOiA3OCwgZGVuc2l0eTogMTYsIHRoZXJtYWw6IDQ4IH0sXG4gICAgbWF4OiB7IHRlbnNpbGU6IDkyLCB0b3VnaG5lc3M6IDEwMCwgZGVuc2l0eTogMzgsIHRoZXJtYWw6IDgwIH0sXG4gICAgY29uY2VwdElkOiAnc3RyZW5ndGhfdnNfdG91Z2huZXNzJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdkaWFtb25kJyxcbiAgICBuYW1lOiAnSW5kdXN0cmlhbCBEaWFtb25kJyxcbiAgICBzaG9ydE5hbWU6ICdEaWFtb25kJyxcbiAgICBjb3N0OiA1NSxcbiAgICBzcHJpdGVLZXk6ICdtYXRfZGlhbW9uZCcsXG4gICAgdGh1bWJQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvbWF0X2RpYW1vbmQucG5nJyxcbiAgICB0YWdsaW5lOiAnVWx0cmEtaGFyZCAmIHN0aWZmIFx1MjAyMiBCcml0dGxlIHVuZGVyIGltcGFjdCEnLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0RpYW1vbmQgaXMgdGhlIGhhcmRlc3QgbmF0dXJhbCBtYXRlcmlhbCBvbiBFYXJ0aCwgc28gaXQgcmVzaXN0cyBzY3JhdGNoZXNcdTIwMTRidXQgaXQgaXMgdmVyeSBicml0dGxlIChsb3cgdG91Z2huZXNzKS4gSGl0IGl0IHdpdGggYSBzdWRkZW4gc2hvY2sgYW5kIGl0IHNoYXR0ZXJzIGFsb25nIGNyeXN0YWwgcGxhbmVzIScsXG4gICAgYnJpdHRsZTogdHJ1ZSxcbiAgICBiYXNlOiB7IHRlbnNpbGU6IDg0LCB0b3VnaG5lc3M6IDE0LCBkZW5zaXR5OiA3MiwgdGhlcm1hbDogMTggfSxcbiAgICBtaW46IHsgdGVuc2lsZTogNjgsIHRvdWdobmVzczogOCwgZGVuc2l0eTogNjIsIHRoZXJtYWw6IDEwIH0sXG4gICAgbWF4OiB7IHRlbnNpbGU6IDk2LCB0b3VnaG5lc3M6IDI4LCBkZW5zaXR5OiA4NCwgdGhlcm1hbDogMzIgfSxcbiAgICBjb25jZXB0SWQ6ICdzdHJlbmd0aF92c190b3VnaG5lc3MnXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dyYXBoZW5lJyxcbiAgICBuYW1lOiAnR3JhcGhlbmUgU2hlZXQnLFxuICAgIHNob3J0TmFtZTogJ0dyYXBoZW5lJyxcbiAgICBjb3N0OiA4NSxcbiAgICBzcHJpdGVLZXk6ICdtYXRfZ3JhcGhlbmUnLFxuICAgIHRodW1iUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL21hdF9ncmFwaGVuZS5wbmcnLFxuICAgIHRhZ2xpbmU6ICcxLWF0b20tdGhpY2sgY2FyYm9uIFx1MjAyMiBFeHRyZW1lIHRlbnNpbGUgc3RyZW5ndGgnLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0dyYXBoZW5lIGlzIGEgc2luZ2xlIGhvbmV5Y29tYiBsYXllciBvZiBjYXJib24gYXRvbXNcdTIwMTRhYm91dCAyMDAgdGltZXMgc3Ryb25nZXIgdGhhbiBzdGVlbCBieSB3ZWlnaHQgd2hpbGUgc3RheWluZyBmZWF0aGVyLWxpZ2h0IGFuZCBmbGV4aWJsZSEnLFxuICAgIGJhc2U6IHsgdGVuc2lsZTogOTUsIHRvdWdobmVzczogNzYsIGRlbnNpdHk6IDI4LCB0aGVybWFsOiA1OCB9LFxuICAgIG1pbjogeyB0ZW5zaWxlOiA4MCwgdG91Z2huZXNzOiA2MiwgZGVuc2l0eTogMTgsIHRoZXJtYWw6IDQyIH0sXG4gICAgbWF4OiB7IHRlbnNpbGU6IDEwMCwgdG91Z2huZXNzOiA5MCwgZGVuc2l0eTogNDQsIHRoZXJtYWw6IDc4IH0sXG4gICAgY29uY2VwdElkOiAnZ3JhcGhlbmVfbGF0dGljZSdcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyYm9uX2ZpYmVyJyxcbiAgICBuYW1lOiAnQ2FyYm9uIEZpYmVyJyxcbiAgICBzaG9ydE5hbWU6ICdDYXJib24gRmliZXInLFxuICAgIGNvc3Q6IDcwLFxuICAgIHNwcml0ZUtleTogJ21hdF9jYXJib25fZmliZXInLFxuICAgIHRodW1iUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL21hdF9jYXJib25fZmliZXIucG5nJyxcbiAgICB0YWdsaW5lOiAnV292ZW4gYWVyb3NwYWNlIGNvbXBvc2l0ZSBcdTIwMjIgQmFsYW5jZWQgJiBzdHVyZHknLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0NhcmJvbiBmaWJlciB3ZWF2ZXMgbWljcm9zY29waWMgY2FyYm9uIGZpbGFtZW50cyBpbiByZXNpbi4gRW5naW5lZXJzIHR1bmUgaXRzIHdlYXZlIGFuZ2xlIHRvIGJhbGFuY2Ugc3RpZmZuZXNzLCBpbXBhY3QgdG91Z2huZXNzLCBhbmQgbG93IHdlaWdodCBmb3Igcm9ja2V0cyBhbmQgYnJpZGdlcy4nLFxuICAgIGJhc2U6IHsgdGVuc2lsZTogODIsIHRvdWdobmVzczogNzIsIGRlbnNpdHk6IDM0LCB0aGVybWFsOiA2OCB9LFxuICAgIG1pbjogeyB0ZW5zaWxlOiA2NiwgdG91Z2huZXNzOiA1OCwgZGVuc2l0eTogMjIsIHRoZXJtYWw6IDUyIH0sXG4gICAgbWF4OiB7IHRlbnNpbGU6IDk0LCB0b3VnaG5lc3M6IDg2LCBkZW5zaXR5OiA0OCwgdGhlcm1hbDogODQgfVxuICB9XG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TWF0ZXJpYWxCeUlkKGlkOiBzdHJpbmcgfCBudWxsKTogTWF0ZXJpYWxEZWYgfCB1bmRlZmluZWQge1xuICByZXR1cm4gTUFURVJJQUxTLmZpbmQoKG0pID0+IG0uaWQgPT09IGlkKTtcbn1cblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBNaXNzaW9uRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2Flcm9nZWxfZmxvd2VyJyxcbiAgICBpbmRleDogMCxcbiAgICB0aXRsZTogJ0Flcm9nZWwgRmxhbWUgU2hpZWxkJyxcbiAgICBzaG9ydFRpdGxlOiAnMS4gRmxhbWUgU2hpZWxkJyxcbiAgICBidWRnZXQ6IDEyMCxcbiAgICBwYXlsb2FkTmFtZTogJ0xhYiBGbG93ZXInLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ1Byb3RlY3QgYSBkZWxpY2F0ZSBoaWJpc2N1cyBmbG93ZXIgZnJvbSBhIDEsMDAwXHUwMEIwQyBibG93dG9yY2ggZmxhbWUhIFBpY2sgYW4gdWx0cmEtbGlnaHQgaW5zdWxhdG9yIGFuZCB0dW5lIHRoZSB0aGVybWFsIHNsaWRlciB0byBwYXNzLicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdOQVNBIHVzZXMgU2lsaWNhIEFlcm9nZWwgYmxhbmtldHMgdG8gaW5zdWxhdGUgTWFycyByb3ZlciBlbGVjdHJvbmljcyBmcm9tIGV4dHJlbWUgdGVtcGVyYXR1cmUgc3dpbmdzIHdpdGhvdXQgYWRkaW5nIGhlYXZ5IGxhdW5jaCBtYXNzLicsXG4gICAgc3BlY3M6IFtcbiAgICAgIHsgcHJvcDogJ3RoZXJtYWwnLCBvcDogJ2d0ZScsIHRhcmdldDogODUsIGxhYmVsOiAnVGhlcm1hbCBJbnN1bGF0aW9uIFx1MjI2NSA4NScgfSxcbiAgICAgIHsgcHJvcDogJ2RlbnNpdHknLCBvcDogJ2x0ZScsIHRhcmdldDogMjUsIGxhYmVsOiAnRGVuc2l0eSBcdTIyNjQgMjUgKFVsdHJhLUxpZ2h0KScgfVxuICAgIF0sXG4gICAgaW1wYWN0SGF6YXJkOiAxNSxcbiAgICBoZWF0SW50ZW5zaXR5OiA1NSxcbiAgICByZWNvbW1lbmRlZEhpbnQ6ICdCdXkgU2lsaWNhIEFlcm9nZWwgKDQ1IENSKSBhbmQga2VlcCBUaGVybWFsIEluc3VsYXRpb24gaGlnaCEnLFxuICAgIHN1Y2Nlc3NGYWN0OlxuICAgICAgJ0FtYXppbmchIFNpbGljYSBBZXJvZ2VsIGlzIDk5LjglIHRyYXBwZWQgYWlyLCB3aGljaCBzdG9wcyBoZWF0IGNvbmR1Y3Rpb24gc28gd2VsbCB0aGF0IHRoZSBmbG93ZXIgc3RheWVkIGNvb2wgaW5jaGVzIGZyb20gdGhlIGJsb3d0b3JjaCEnXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hcnNfc3VpdCcsXG4gICAgaW5kZXg6IDEsXG4gICAgdGl0bGU6ICdNYXJzIEV4cGxvcmF0aW9uIFN1aXQnLFxuICAgIHNob3J0VGl0bGU6ICcyLiBNYXJzIFN1aXQnLFxuICAgIGJ1ZGdldDogMTYwLFxuICAgIHBheWxvYWROYW1lOiAnTWFycyBWaXNvcicsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnT3V0Zml0IGFuIGFzdHJvbmF1dCBzdWl0IGZvciBNYXJzISBJdCBtdXN0IGJsb2NrIC04MFx1MDBCMEMgTWFydGlhbiBuaWdodHMsIHN0YXkgbGlnaHR3ZWlnaHQgZm9yIGhpa2luZywgYW5kIHJlc2lzdCBzaGFycCBkdXN0IGltcGFjdHMuJyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ1JlYWwgcGxhbmV0YXJ5IHNwYWNlc3VpdHMgbGF5ZXIgbGlnaHR3ZWlnaHQgYWVyb2dlbCBvciB3b3ZlbiBhcmFtaWQvc2lsayBmaWJlcnMgc28gYXN0cm9uYXV0cyBjYW4gYmVuZCB0aGVpciBqb2ludHMgd2hpbGUgc3RheWluZyBpbnN1bGF0ZWQuJyxcbiAgICBzcGVjczogW1xuICAgICAgeyBwcm9wOiAndGhlcm1hbCcsIG9wOiAnZ3RlJywgdGFyZ2V0OiA3MiwgbGFiZWw6ICdUaGVybWFsIEluc3VsYXRpb24gXHUyMjY1IDcyJyB9LFxuICAgICAgeyBwcm9wOiAndG91Z2huZXNzJywgb3A6ICdndGUnLCB0YXJnZXQ6IDU4LCBsYWJlbDogJ1RvdWdobmVzcyBcdTIyNjUgNTgnIH0sXG4gICAgICB7IHByb3A6ICdkZW5zaXR5Jywgb3A6ICdsdGUnLCB0YXJnZXQ6IDM2LCBsYWJlbDogJ0RlbnNpdHkgXHUyMjY0IDM2IChMaWdodCknIH1cbiAgICBdLFxuICAgIGltcGFjdEhhemFyZDogNTUsXG4gICAgaGVhdEludGVuc2l0eTogNzIsXG4gICAgcmVjb21tZW5kZWRIaW50OlxuICAgICAgJ1RyeSBTcGlkZXIgU2lsayAoNjAgQ1IpIG9yIENhcmJvbiBGaWJlciAoNzAgQ1IpIGFuZCB0dW5lIFRoZXJtYWwgSW5zdWxhdGlvbiB1cCBhbmQgRGVuc2l0eSBkb3duIScsXG4gICAgc3VjY2Vzc0ZhY3Q6XG4gICAgICAnTWlzc2lvbiBSZWFkeSEgQmFsYW5jaW5nIGxvdyBkZW5zaXR5IHdpdGggaGlnaCB0b3VnaG5lc3MgYW5kIHRoZXJtYWwgaW5zdWxhdGlvbiBsZXRzIE1hcnMgZXhwbG9yZXJzIG1vdmUgZnJlZWx5IGFuZCBzdXJ2aXZlIGhhcnNoIGR1c3Qgc3Rvcm1zLicsXG4gICAgaW50cm9Db25jZXB0SWQ6ICdkZW5zaXR5X3RyYWRlb2ZmJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdzcGFjZWNyYWZ0X3NoaWVsZCcsXG4gICAgaW5kZXg6IDIsXG4gICAgdGl0bGU6ICdPcmJpdGFsIFNwYWNlY3JhZnQgU2hpZWxkJyxcbiAgICBzaG9ydFRpdGxlOiAnMy4gU3BhY2UgU2hpZWxkJyxcbiAgICBidWRnZXQ6IDIxMCxcbiAgICBwYXlsb2FkTmFtZTogJ0hlYXQgVGlsZScsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnQnVpbGQgYSBXaGlwcGxlLXN0eWxlIG9yYml0YWwgc2hpZWxkIHRoYXQgc3Vydml2ZXMgYmxhemluZyByZS1lbnRyeSBoZWF0IEFORCBoaWdoLXNwZWVkIG1pY3JvbWV0ZW9yb2lkIGltcGFjdHMgd2l0aG91dCBzaGF0dGVyaW5nIScsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdTcGFjZWNyYWZ0IHNoaWVsZHMgY29tYmluZSB1bHRyYS1zdHJvbmcgY2FyYm9uIGxhdHRpY2VzIHdpdGggdGhlcm1hbCBpbnN1bGF0aW9uIGxheWVycyB0byBhYnNvcmIgdGlueSBzcGFjZSByb2NrcyBtb3ZpbmcgZmFzdGVyIHRoYW4gYSBidWxsZXQuJyxcbiAgICBzcGVjczogW1xuICAgICAgeyBwcm9wOiAndGVuc2lsZScsIG9wOiAnZ3RlJywgdGFyZ2V0OiA3NiwgbGFiZWw6ICdUZW5zaWxlIFN0cmVuZ3RoIFx1MjI2NSA3NicgfSxcbiAgICAgIHsgcHJvcDogJ3RvdWdobmVzcycsIG9wOiAnZ3RlJywgdGFyZ2V0OiA3MiwgbGFiZWw6ICdUb3VnaG5lc3MgXHUyMjY1IDcyJyB9LFxuICAgICAgeyBwcm9wOiAndGhlcm1hbCcsIG9wOiAnZ3RlJywgdGFyZ2V0OiA3MiwgbGFiZWw6ICdUaGVybWFsIEluc3VsYXRpb24gXHUyMjY1IDcyJyB9XG4gICAgXSxcbiAgICBpbXBhY3RIYXphcmQ6IDgyLFxuICAgIGhlYXRJbnRlbnNpdHk6IDg4LFxuICAgIHJlY29tbWVuZGVkSGludDpcbiAgICAgICdHcmFwaGVuZSBTaGVldCAoODUgQ1IpIG9yIENhcmJvbiBGaWJlciAoNzAgQ1IpIHR1bmVkIGZvciBoaWdoIFRoZXJtYWwgSW5zdWxhdGlvbiAmIFRvdWdobmVzcyBjYW4gcGFzcy4gQmV3YXJlIGJyaXR0bGUgRGlhbW9uZCEnLFxuICAgIHN1Y2Nlc3NGYWN0OlxuICAgICAgJ1NoaWVsZCBDZXJ0aWZpZWQhIFlvdXIgY29tcG9zaXRlIGFic29yYmVkIG1pY3JvbWV0ZW9yb2lkIHNob2NrIGFuZCBibG9ja2VkIHJlLWVudHJ5IHBsYXNtYSBoZWF0XHUyMDE0YXZvaWRpbmcgYnJpdHRsZSBmcmFjdHVyZSEnXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JyaWRnZV9jYWJsZXMnLFxuICAgIGluZGV4OiAzLFxuICAgIHRpdGxlOiAnTWVnYS1TcGFuIEJyaWRnZSBDYWJsZXMnLFxuICAgIHNob3J0VGl0bGU6ICc0LiBCcmlkZ2UgQ2FibGVzJyxcbiAgICBidWRnZXQ6IDI1MCxcbiAgICBwYXlsb2FkTmFtZTogJ0JyaWRnZSBEZWNrJyxcbiAgICBicmllZmluZzpcbiAgICAgICdFbmdpbmVlciBzdXNwZW5zaW9uIGNhYmxlcyBmb3IgYSAyLWtpbG9tZXRlciBzdG9ybS1wcm9vZiBicmlkZ2UhIFRoZXkgbmVlZCBodWdlIHB1bGxpbmcgc3RyZW5ndGgsIGhpZ2ggaW1wYWN0IHRvdWdobmVzcywgYW5kIG1hbmFnZWFibGUgd2VpZ2h0LicsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdMb25nLXNwYW4gc3VzcGVuc2lvbiBicmlkZ2VzIGZhaWwgaWYgY2FibGVzIGFyZSBlaXRoZXIgdG9vIGhlYXZ5IChzYWdnaW5nIHVuZGVyIHRoZWlyIG93biB3ZWlnaHQpIG9yIHRvbyBicml0dGxlIGR1cmluZyBzdWRkZW4gaHVycmljYW5lIGd1c3RzLicsXG4gICAgc3BlY3M6IFtcbiAgICAgIHsgcHJvcDogJ3RlbnNpbGUnLCBvcDogJ2d0ZScsIHRhcmdldDogODYsIGxhYmVsOiAnVGVuc2lsZSBTdHJlbmd0aCBcdTIyNjUgODYnIH0sXG4gICAgICB7IHByb3A6ICd0b3VnaG5lc3MnLCBvcDogJ2d0ZScsIHRhcmdldDogODIsIGxhYmVsOiAnVG91Z2huZXNzIFx1MjI2NSA4MicgfSxcbiAgICAgIHsgcHJvcDogJ2RlbnNpdHknLCBvcDogJ2x0ZScsIHRhcmdldDogNDIsIGxhYmVsOiAnRGVuc2l0eSBcdTIyNjQgNDInIH1cbiAgICBdLFxuICAgIGltcGFjdEhhemFyZDogOTIsXG4gICAgaGVhdEludGVuc2l0eTogODAsXG4gICAgcmVjb21tZW5kZWRIaW50OlxuICAgICAgJ1NwaWRlciBTaWxrICg2MCBDUikgb3IgR3JhcGhlbmUgU2hlZXQgKDg1IENSKSB0dW5lZCB0byBwZWFrIFRlbnNpbGUgU3RyZW5ndGggYW5kIFRvdWdobmVzcyB3aWxsIGtlZXAgdGhlIGJyaWRnZSBzd2F5aW5nIHNhZmVseSEnLFxuICAgIHN1Y2Nlc3NGYWN0OlxuICAgICAgJ0NoaWVmIEN1cmF0b3IgU3RhdHVzIEFjaGlldmVkISBIaWdoIHRlbnNpbGUgc3RyZW5ndGggaG9sZHMgdGhlIGJyaWRnZSB1cCwgd2hpbGUgaGlnaCB0b3VnaG5lc3MgYWJzb3JicyBzdWRkZW4gaHVycmljYW5lIGd1c3RzIHdpdGhvdXQgc25hcHBpbmchJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHREZWY+ID0ge1xuICBzdHJlbmd0aF92c190b3VnaG5lc3M6IHtcbiAgICBpZDogJ3N0cmVuZ3RoX3ZzX3RvdWdobmVzcycsXG4gICAga2lja2VyOiAnQ29yZSBQaHlzaWNzIENvbmNlcHQnLFxuICAgIHRpdGxlOiAnU3RyZW5ndGggdnMuIFN0aWZmbmVzcyB2cy4gVG91Z2huZXNzJyxcbiAgICBib2R5OlxuICAgICAgJ1RoZXNlIHRocmVlIHdvcmRzIHNvdW5kIHNpbWlsYXIsIGJ1dCBlbmdpbmVlcnMgdHJlYXQgdGhlbSB2ZXJ5IGRpZmZlcmVudGx5ISA8c3Ryb25nPlRlbnNpbGUgU3RyZW5ndGg8L3N0cm9uZz4gaXMgaG93IGhhcmQgeW91IGNhbiBwdWxsIHNvbWV0aGluZyBiZWZvcmUgaXQgYnJlYWtzLiA8c3Ryb25nPlN0aWZmbmVzczwvc3Ryb25nPiBpcyBob3cgbXVjaCBpdCByZXNpc3RzIGJlbmRpbmcuIDxzdHJvbmc+VG91Z2huZXNzPC9zdHJvbmc+IGlzIGhvdyBtdWNoIHN1ZGRlbiBpbXBhY3QgZW5lcmd5IGl0IGNhbiBzb2FrIHVwIGJ5IHN0cmV0Y2hpbmcgb3IgZmxleGluZy4nLFxuICAgIGZhY3Q6XG4gICAgICAnUmVhbC1Xb3JsZCBFeGFtcGxlOiBEaWFtb25kIGlzIHVsdHJhLWhhcmQgYW5kIHN0aWZmLCB5ZXQgaXQgc2hhdHRlcnMgaWYgc3RydWNrIGhhcmQuIFNwaWRlciBzaWxrIGlzIGZsZXhpYmxlIGFuZCBzdHJldGNoeSwgc28gaXQgYWJzb3JicyBtYXNzaXZlIGltcGFjdCBlbmVyZ3khJ1xuICB9LFxuICBhZXJvZ2VsX2Fpcjoge1xuICAgIGlkOiAnYWVyb2dlbF9haXInLFxuICAgIGtpY2tlcjogJ1N1cGVyLUluc3VsYXRvciBEaXNjb3ZlcnknLFxuICAgIHRpdGxlOiAnOTkuOCUgQWlyOiBIb3cgU2lsaWNhIEFlcm9nZWwgQmxvY2tzIEZpcmUnLFxuICAgIGJvZHk6XG4gICAgICAnSGVhdCB0cmF2ZWxzIGVhc2lseSB0aHJvdWdoIHNvbGlkIG1ldGFsLCBidXQgc3RydWdnbGVzIHRvIGNyb3NzIHRpbnkgcG9ja2V0cyBvZiB0cmFwcGVkIGdhcy4gU2lsaWNhIEFlcm9nZWwgaXMgbWFkZSBvZiBtaWNyb3Njb3BpYyBnbGFzcyBwb3JlcyBmaWxsZWQgd2l0aCA8c3Ryb25nPjk5LjglIGFpcjwvc3Ryb25nPlx1MjAxNG1ha2luZyBpdCBvbmUgb2YgdGhlIGxpZ2h0ZXN0IHNvbGlkcyBldmVyIGNyZWF0ZWQuJyxcbiAgICBmYWN0OlxuICAgICAgJ1JlYWwtV29ybGQgRXhhbXBsZTogWW91IGNhbiBhaW0gYSAxLDAwMFx1MDBCMEMgYmxvd3RvcmNoIGF0IHRoZSBib3R0b20gb2YgYSB0aGluIFNpbGljYSBBZXJvZ2VsIHRpbGUgd2hpbGUgYSBkZWxpY2F0ZSBmbG93ZXIgcmVzdHMgc2FmZWx5IG9uIHRvcCEnXG4gIH0sXG4gIGdyYXBoZW5lX2xhdHRpY2U6IHtcbiAgICBpZDogJ2dyYXBoZW5lX2xhdHRpY2UnLFxuICAgIGtpY2tlcjogJ05hbm90ZWNobm9sb2d5IERpc2NvdmVyeScsXG4gICAgdGl0bGU6ICcxLUF0b20tVGhpY2sgQ2FyYm9uIEhvbmV5Y29tYicsXG4gICAgYm9keTpcbiAgICAgICc8c3Ryb25nPkdyYXBoZW5lPC9zdHJvbmc+IGlzIGEgc2luZ2xlIGZsYXQgc2hlZXQgb2YgY2FyYm9uIGF0b21zIGxvY2tlZCBpbnRvIGhleGFnb25zXHUyMDE0anVzdCBvbmUgYXRvbSB0aGljayEgVGhvc2UgdGlnaHQgY2FyYm9uLXRvLWNhcmJvbiBib25kcyBnaXZlIGl0IGV4dHJhb3JkaW5hcnkgPHN0cm9uZz5UZW5zaWxlIFN0cmVuZ3RoPC9zdHJvbmc+IGF0IGEgdGlueSBmcmFjdGlvbiBvZiBzdGVlbFx1MjAxOXMgd2VpZ2h0LicsXG4gICAgZmFjdDpcbiAgICAgICdSZWFsLVdvcmxkIEV4YW1wbGU6IFNjaWVudGlzdHMgb3JpZ2luYWxseSBpc29sYXRlZCBncmFwaGVuZSBmcm9tIG9yZGluYXJ5IHBlbmNpbCBncmFwaGl0ZSB1c2luZyBzdGlja3kgdGFwZVx1MjAxNGFuZCB3b24gdGhlIE5vYmVsIFByaXplIGluIFBoeXNpY3MhJ1xuICB9LFxuICB0aGVybWFsX2ZsYXJlOiB7XG4gICAgaWQ6ICd0aGVybWFsX2ZsYXJlJyxcbiAgICBraWNrZXI6ICdMYWIgSGF6YXJkIEFsZXJ0JyxcbiAgICB0aXRsZTogJ1N1ZGRlbiBCbG93dG9yY2ggVGhlcm1hbCBGbGFyZSBTdXJnZXMnLFxuICAgIGJvZHk6XG4gICAgICAnRHVyaW5nIGxpdmUgc3RyZXNzIHRlc3RzLCBwcmVzc3VyZSBzcGlrZXMgaW4gdGhlIHBsYXNtYSB0b3JjaCBjYW4gdHJpZ2dlciBhIDxzdHJvbmc+VGhlcm1hbCBGbGFyZSBTdXJnZTwvc3Ryb25nPiEgQ2hhbWJlciB0ZW1wZXJhdHVyZSBjbGltYnMgcmFwaWRseSB0b3dhcmQgdGhlIGRhbmdlciB6b25lLicsXG4gICAgZmFjdDpcbiAgICAgICdIb3cgdG8gUmVhY3Q6IFRhcCB0aGUgZ2xvd2luZyBDUllPLVZFTlQgYnV0dG9uIChvciBwcmVzcyBTUEFDRSkgYXMgc29vbiBhcyB0aGUgZmxhcmUgYWxlcnQgYXBwZWFycyB0byBibGFzdCBjb29saW5nIG1pc3QgYW5kIHByb3RlY3QgeW91ciBwYXlsb2FkISdcbiAgfSxcbiAgZGVuc2l0eV90cmFkZW9mZjoge1xuICAgIGlkOiAnZGVuc2l0eV90cmFkZW9mZicsXG4gICAga2lja2VyOiAnRW5naW5lZXJpbmcgVHJhZGUtT2ZmJyxcbiAgICB0aXRsZTogJ1doeSBEZW5zaXR5IE1hdHRlcnMgaW4gU3BhY2UgJiBNYXJzIFN1aXRzJyxcbiAgICBib2R5OlxuICAgICAgJzxzdHJvbmc+RGVuc2l0eTwvc3Ryb25nPiBtZWFzdXJlcyBob3cgbXVjaCBtYXNzIGlzIHBhY2tlZCBpbnRvIGEgZ2l2ZW4gc2l6ZSAobGlrZSBjb21wYXJpbmcgYSBicmljayB0byBhIHNwb25nZSkuIEluIGFlcm9zcGFjZSBlbmdpbmVlcmluZywgbG93ZXIgZGVuc2l0eSBzYXZlcyBodWdlIGFtb3VudHMgb2Ygcm9ja2V0IGZ1ZWwgYW5kIGtlZXBzIHNwYWNlc3VpdHMgbmltYmxlLicsXG4gICAgZmFjdDpcbiAgICAgICdSZWFsLVdvcmxkIEV4YW1wbGU6IEV2ZXJ5IGV4dHJhIGtpbG9ncmFtIGxhdW5jaGVkIHRvIE1hcnMgY29zdHMgdGVucyBvZiB0aG91c2FuZHMgb2YgZG9sbGFycyBpbiBwcm9wZWxsYW50XHUyMDE0c28gbGlnaHQsIHRvdWdoIGNvbXBvc2l0ZXMgd2luISdcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTID0gW1xuICB7XG4gICAga2lja2VyOiAnSW50ZXJhY3RpdmUgVHV0b3JpYWwgXHUyMDIyIFN0ZXAgMSBvZiAzJyxcbiAgICB0aXRsZTogJ1dlbGNvbWUsIE1hdGVyaWFscyBDdXJhdG9yIScsXG4gICAgYm9keTpcbiAgICAgICdZb3VyIGpvYiBpcyB0byBtYXRjaCBleHRyZW1lIHN1cGVyLW1hdGVyaWFscyB0byByZWFsIGVuZ2luZWVyaW5nIG1pc3Npb25zLiBFYWNoIG1pc3Npb24gZ2l2ZXMgeW91IGEgZml4ZWQgcG9vbCBvZiA8c3Ryb25nPlJlc2VhcmNoIENyZWRpdHMgKENSKTwvc3Ryb25nPiB0byBidXkgY2FuZGlkYXRlIG1hdGVyaWFscyBmcm9tIHRoZSA8c3Ryb25nPk1hdGVyaWFsIFZhdWx0PC9zdHJvbmc+IG9uIHRoZSBib3R0b20gbGVmdC4nLFxuICAgIGZhY3Q6XG4gICAgICAnVGlwOiBTdGFydCBNaXNzaW9uIDEgYnkgY2xpY2tpbmcgPHN0cm9uZz5TaWxpY2EgQWVyb2dlbCAoNDUgQ1IpPC9zdHJvbmc+IHRvIGJ1eSBhbmQgbW91bnQgaXQgb250byB0aGUgMkQgYmFsYW5jZSBzY2FsZSBmdWxjcnVtISdcbiAgfSxcbiAge1xuICAgIGtpY2tlcjogJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MjAyMiBTdGVwIDIgb2YgMycsXG4gICAgdGl0bGU6ICdUdW5lIHRoZSA0IFByb3BlcnR5IFNsaWRlcnMnLFxuICAgIGJvZHk6XG4gICAgICAnT25jZSBhIG1hdGVyaWFsIGlzIG1vdW50ZWQgb24gdGhlIHNjYWxlLCBhZGp1c3QgdGhlIDQgc2xpZGVyc1x1MjAxNDxzdHJvbmc+VGVuc2lsZSBTdHJlbmd0aDwvc3Ryb25nPiwgPHN0cm9uZz5Ub3VnaG5lc3M8L3N0cm9uZz4sIDxzdHJvbmc+RGVuc2l0eTwvc3Ryb25nPiwgYW5kIDxzdHJvbmc+VGhlcm1hbCBJbnN1bGF0aW9uPC9zdHJvbmc+XHUyMDE0dG8gbWVldCB0aGUgZ3JlZW4gdGFyZ2V0cyBvbiB0aGUgPHN0cm9uZz5NaXNzaW9uIFNwZWMgU2hlZXQ8L3N0cm9uZz4uJyxcbiAgICBmYWN0OlxuICAgICAgJ1dhdGNoIHRoZSAyRCBCYWxhbmNlIFNjYWxlISBBcyB5b3VyIHNldHRpbmdzIG1hdGNoIHRoZSBtaXNzaW9uIHNwZWMsIHRoZSBzY2FsZSBsZXZlbHMgb3V0IGFuZCBnbG93cyBlbGVjdHJpYyBibHVlLidcbiAgfSxcbiAge1xuICAgIGtpY2tlcjogJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MjAyMiBTdGVwIDMgb2YgMycsXG4gICAgdGl0bGU6ICdSdW4gdGhlIFN0cmVzcyBUZXN0ICYgV2F0Y2ggZm9yIEZsYXJlcyEnLFxuICAgIGJvZHk6XG4gICAgICAnQ2xpY2sgPHN0cm9uZz5SVU4gU1RSRVNTIFRFU1Q8L3N0cm9uZz4gdG8gZmlyZSB0aGUgYmxvd3RvcmNoIGFuZCBkcm9wIHRoZSBsb2FkISBNaWQtdGVzdCwgYSBzdWRkZW4gPHN0cm9uZz5UaGVybWFsIEZsYXJlIFN1cmdlPC9zdHJvbmc+IHdpbGwgc3Bpa2UgdGhlIGhlYXRcdTIwMTRjbGljayA8c3Ryb25nPkNSWU8tVkVOVDwvc3Ryb25nPiAob3IgcHJlc3MgPHN0cm9uZz5TUEFDRTwvc3Ryb25nPikgdG8gY29vbCB0aGUgY2hhbWJlciBiZWZvcmUgdGhlIGZsb3dlciBvdmVyaGVhdHMhJyxcbiAgICBmYWN0OlxuICAgICAgJ0N1cmlvdXMgd2hhdCBoYXBwZW5zIGlmIHlvdSB0ZXN0IGJyaXR0bGUgSW5kdXN0cmlhbCBEaWFtb25kIHVuZGVyIGhpZ2ggaW1wYWN0PyBZb3UgY2FuIGV4cGVyaW1lbnQgYW55dGltZSEnXG4gIH1cbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTGFiU3RhdGUsIE1hdGVyaWFsSWQgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRNYXRlcmlhbEJ5SWQsIE1JU1NJT05TIH0gZnJvbSAnLi4vZGF0YS9sYWJEYXRhJztcblxuaW50ZXJmYWNlIFNoYXJkUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcm90OiBudW1iZXI7XG4gIHZyb3Q6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFtYmllbnRNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmdWxjcnVtITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJsb3d0b3JjaCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwYXlsb2FkU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG1hdGVyaWFsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgYmVhbUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmVhbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsZWZ0UGFuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByaWdodFBhbkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGVmdFBhbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByaWdodFBhbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoZXhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBsZWZ0TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByaWdodExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBjdXJyZW50U3RhdGU6IExhYlN0YXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VycmVudE1hdElkOiBNYXRlcmlhbElkIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBiZWFtQW5nbGVSYWQgPSAwO1xuICBwcml2YXRlIHRhcmdldEJlYW1BbmdsZVJhZCA9IDA7XG4gIHByaXZhdGUgYmVhbUFuZ3VsYXJWZWwgPSAwO1xuXG4gIHByaXZhdGUgc3RhZ2VTY2FsZSA9IDE7XG4gIHByaXZhdGUgcGl2b3RYID0gNjQwO1xuICBwcml2YXRlIHBpdm90WSA9IDMwMDtcbiAgcHJpdmF0ZSBiZWFtSGFsZkxlbiA9IDE3MDtcblxuICBwcml2YXRlIHNoYXJkczogU2hhcmRQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgY3J5b0J1cnN0czogU2hhcmRQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgZW5lcmd5UmluZ3M6IHsgcjogbnVtYmVyOyBtYXhSOiBudW1iZXI7IGFscGhhOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgbW90ZXM6IEFtYmllbnRNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaGF0dGVyQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZ2xvd0ludGVuc2l0eSA9IDA7XG4gIHByaXZhdGUgZmxhbWVJbnRlbnNpdHkgPSAwO1xuXG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTGFiU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHNldE9uUmVhZHkoY2I6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjayA9IGNiO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Z1bGNydW1fcmlnJywgJ2Fzc2V0cy9zcHJpdGVzL2Z1bGNydW1fcmlnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmxvd3RvcmNoJywgJ2Fzc2V0cy9zcHJpdGVzL2Jsb3d0b3JjaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BheWxvYWRfZmxvd2VyJywgJ2Fzc2V0cy9zcHJpdGVzL3BheWxvYWRfZmxvd2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWF0X2Flcm9nZWwnLCAnYXNzZXRzL3Nwcml0ZXMvbWF0X2Flcm9nZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtYXRfZ3JhcGhlbmUnLCAnYXNzZXRzL3Nwcml0ZXMvbWF0X2dyYXBoZW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWF0X3NwaWRlcl9zaWxrJywgJ2Fzc2V0cy9zcHJpdGVzL21hdF9zcGlkZXJfc2lsay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hdF9kaWFtb25kJywgJ2Fzc2V0cy9zcHJpdGVzL21hdF9kaWFtb25kLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWF0X2NhcmJvbl9maWJlcicsICdhc3NldHMvc3ByaXRlcy9tYXRfY2FyYm9uX2ZpYmVyLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGZvciBjbGVhbiByZXN0YXJ0c1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5iZWFtQW5nbGVSYWQgPSAwO1xuICAgIHRoaXMudGFyZ2V0QmVhbUFuZ2xlUmFkID0gMDtcbiAgICB0aGlzLmJlYW1Bbmd1bGFyVmVsID0gMDtcbiAgICB0aGlzLnNoYXJkcyA9IFtdO1xuICAgIHRoaXMuY3J5b0J1cnN0cyA9IFtdO1xuICAgIHRoaXMuZW5lcmd5UmluZ3MgPSBbXTtcbiAgICB0aGlzLnNoYXR0ZXJBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmdsb3dJbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuZmxhbWVJbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuY3VycmVudE1hdElkID0gbnVsbDtcblxuICAgIC8vIDEuIEJhY2tncm91bmRcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xhYl9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBTdWJ0bGUgYW5pbWF0ZWQgZ3JhcGhlbmUgaGV4IGdyaWQgJiBhbWJpZW50IHBhcnRpY2xlcyBsYXllclxuICAgIHRoaXMuaGV4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB2eTogMC4wMTIgKyBNYXRoLnJhbmRvbSgpICogMC4wMixcbiAgICAgICAgcjogMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgYWxwaGE6IDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMlxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gRnVsY3J1bSBiYXNlIHN0YW5kXG4gICAgdGhpcy5mdWxjcnVtID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Z1bGNydW1fcmlnJykuc2V0T3JpZ2luKDAuNSwgMC44OCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyA0LiBCbG93dG9yY2ggcmlnIG9uIHRoZSBsZWZ0IHNpZGUgb2YgdGhlIGJlbmNoXG4gICAgdGhpcy5ibG93dG9yY2ggPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmxvd3RvcmNoJykuc2V0T3JpZ2luKDAuNSwgMC44NSkuc2V0RGVwdGgoNyk7XG5cbiAgICAvLyA1LiBSb3RhdGluZyBiYWxhbmNlIGJlYW0gY29udGFpbmVyXG4gICAgdGhpcy5iZWFtQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDYpO1xuICAgIHRoaXMuYmVhbUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5iZWFtQ29udGFpbmVyLmFkZCh0aGlzLmJlYW1HZngpO1xuXG4gICAgLy8gNi4gTGVmdCBwYW4gKE1hdGVyaWFsIFNwZWNpbWVuKSAtIHN0YXlzIHVwcmlnaHQgYXMgYmVhbSB0aWx0c1xuICAgIHRoaXMubGVmdFBhbkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLmxlZnRQYW5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubWF0ZXJpYWxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAtNDgsICdtYXRfYWVyb2dlbCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sZWZ0TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjYsICdTRUxFQ1QgTUFURVJJQUwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGZlOGZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg3LDE4LDMwLDAuODIpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA3LCB5OiAzIH1cbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxlZnRQYW5Db250YWluZXIuYWRkKFt0aGlzLmxlZnRQYW5HZngsIHRoaXMubWF0ZXJpYWxTcHJpdGUsIHRoaXMubGVmdExhYmVsXSk7XG5cbiAgICAvLyA3LiBSaWdodCBwYW4gKFByb3RlY3RlZCBQYXlsb2FkOiBGbG93ZXIgLyBNaXNzaW9uIFRhcmdldClcbiAgICB0aGlzLnJpZ2h0UGFuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgpO1xuICAgIHRoaXMucmlnaHRQYW5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucGF5bG9hZFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC00NiwgJ3BheWxvYWRfZmxvd2VyJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnJpZ2h0TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjYsICdMQUIgRkxPV0VSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDc5YScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNywxOCwzMCwwLjgyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNywgeTogMyB9XG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5yaWdodFBhbkNvbnRhaW5lci5hZGQoW3RoaXMucmlnaHRQYW5HZngsIHRoaXMucGF5bG9hZFNwcml0ZSwgdGhpcy5yaWdodExhYmVsXSk7XG5cbiAgICAvLyA4LiBEeW5hbWljIFZGWCBsYXllciAoYmxvd3RvcmNoIGZsYW1lLCBmbGFyZSBzdXJnZSwgc2hhdHRlciBzaGFyZHMsIGJsdWUgZW5lcmd5IGdsb3csIGNyeW8gbWlzdClcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLmxheW91dFN0YWdlKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTdGFnZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGlmICh0aGlzLm9uUmVhZHlDYWxsYmFjaykge1xuICAgICAgdGhpcy5vblJlYWR5Q2FsbGJhY2soKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luY1N0YXRlKHN0YXRlOiBMYWJTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFN0YXRlID0gc3RhdGU7XG5cbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbc3RhdGUubWlzc2lvbkluZGV4XSB8fCBNSVNTSU9OU1swXTtcbiAgICBpZiAodGhpcy5yaWdodExhYmVsKSB7XG4gICAgICB0aGlzLnJpZ2h0TGFiZWwuc2V0VGV4dChtaXNzaW9uLnBheWxvYWROYW1lLnRvVXBwZXJDYXNlKCkpO1xuICAgIH1cblxuICAgIGlmIChzdGF0ZS5zZWxlY3RlZE1hdGVyaWFsICE9PSB0aGlzLmN1cnJlbnRNYXRJZCkge1xuICAgICAgdGhpcy5jdXJyZW50TWF0SWQgPSBzdGF0ZS5zZWxlY3RlZE1hdGVyaWFsO1xuICAgICAgdGhpcy5zaGF0dGVyQWN0aXZlID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5tYXRlcmlhbFNwcml0ZSkge1xuICAgICAgICBpZiAoc3RhdGUuc2VsZWN0ZWRNYXRlcmlhbCkge1xuICAgICAgICAgIGNvbnN0IGRlZiA9IGdldE1hdGVyaWFsQnlJZChzdGF0ZS5zZWxlY3RlZE1hdGVyaWFsKTtcbiAgICAgICAgICBpZiAoZGVmKSB7XG4gICAgICAgICAgICB0aGlzLm1hdGVyaWFsU3ByaXRlLnNldFRleHR1cmUoZGVmLnNwcml0ZUtleSkuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKTtcbiAgICAgICAgICAgIHRoaXMubGVmdExhYmVsLnNldFRleHQoZGVmLnNob3J0TmFtZS50b1VwcGVyQ2FzZSgpKTtcbiAgICAgICAgICAgIHRoaXMuYXBwbHlTcGVjaW1lblNjYWxlKCk7XG4gICAgICAgICAgICAvLyBTbWFsbCBib3VuY2UgaW1wdWxzZSB3aGVuIG1vdW50aW5nXG4gICAgICAgICAgICB0aGlzLmJlYW1Bbmd1bGFyVmVsIC09IDAuNztcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5tYXRlcmlhbFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmxlZnRMYWJlbC5zZXRUZXh0KCdTRUxFQ1QgTUFURVJJQUwnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlc2V0IHNoYXR0ZXIgaWYgcmV0dXJuaW5nIHRvIGlkbGVcbiAgICBpZiAoc3RhdGUudGVzdFBoYXNlID09PSAnaWRsZScpIHtcbiAgICAgIHRoaXMuc2hhdHRlckFjdGl2ZSA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMubWF0ZXJpYWxTcHJpdGUgJiYgc3RhdGUuc2VsZWN0ZWRNYXRlcmlhbCkge1xuICAgICAgICB0aGlzLm1hdGVyaWFsU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy50YXJnZXRCZWFtQW5nbGVSYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChzdGF0ZS5iYWxhbmNlQW5nbGVEZWcpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTaGF0dGVyRlgoKTogdm9pZCB7XG4gICAgdGhpcy5zaGF0dGVyQWN0aXZlID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5tYXRlcmlhbFNwcml0ZSkge1xuICAgICAgdGhpcy5tYXRlcmlhbFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gICAgY29uc3Qgd29ybGRYID0gdGhpcy5sZWZ0UGFuQ29udGFpbmVyLng7XG4gICAgY29uc3Qgd29ybGRZID0gdGhpcy5sZWZ0UGFuQ29udGFpbmVyLnkgLSA0MiAqIHRoaXMuc3RhZ2VTY2FsZTtcbiAgICB0aGlzLnNoYXJkcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gOTAgKyBNYXRoLnJhbmRvbSgpICogMjQwO1xuICAgICAgdGhpcy5zaGFyZHMucHVzaCh7XG4gICAgICAgIHg6IHdvcmxkWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMwICogdGhpcy5zdGFnZVNjYWxlLFxuICAgICAgICB5OiB3b3JsZFkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMCAqIHRoaXMuc3RhZ2VTY2FsZSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gMTIwLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgc2l6ZTogKDYgKyBNYXRoLnJhbmRvbSgpICogMTEpICogdGhpcy5zdGFnZVNjYWxlLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMC42LFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyAweGZmZmZmZiA6IDB4YmNlZWZmXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwOCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNyeW9WZW50RlgoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5sZWZ0UGFuQ29udGFpbmVyLng7XG4gICAgY29uc3Qgc3RhcnRZID0gdGhpcy5sZWZ0UGFuQ29udGFpbmVyLnkgLSA0NCAqIHRoaXMuc3RhZ2VTY2FsZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IC1NYXRoLlBJICogMC40ICsgTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAwLjg7XG4gICAgICBjb25zdCBzcGQgPSAxMTAgKyBNYXRoLnJhbmRvbSgpICogMjAwO1xuICAgICAgdGhpcy5jcnlvQnVyc3RzLnB1c2goe1xuICAgICAgICB4OiBzdGFydFggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2MCAqIHRoaXMuc3RhZ2VTY2FsZSxcbiAgICAgICAgeTogc3RhcnRZICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDAgKiB0aGlzLnN0YWdlU2NhbGUsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDQwLFxuICAgICAgICByb3Q6IDAsXG4gICAgICAgIHZyb3Q6IDAsXG4gICAgICAgIHNpemU6ICg4ICsgTWF0aC5yYW5kb20oKSAqIDE2KSAqIHRoaXMuc3RhZ2VTY2FsZSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweDdlZjJmZiA6IDB4ZmZmZmZmXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclN1Y2Nlc3NHbG93RlgoKTogdm9pZCB7XG4gICAgdGhpcy5lbmVyZ3lSaW5ncy5wdXNoKHsgcjogMTYgKiB0aGlzLnN0YWdlU2NhbGUsIG1heFI6IDE4MCAqIHRoaXMuc3RhZ2VTY2FsZSwgYWxwaGE6IDAuOTUgfSk7XG4gICAgdGhpcy5lbmVyZ3lSaW5ncy5wdXNoKHsgcjogNiAqIHRoaXMuc3RhZ2VTY2FsZSwgbWF4UjogMTMwICogdGhpcy5zdGFnZVNjYWxlLCBhbHBoYTogMC44NSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlTcGVjaW1lblNjYWxlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5tYXRlcmlhbFNwcml0ZSB8fCAhdGhpcy5jdXJyZW50TWF0SWQpIHJldHVybjtcbiAgICAvLyBVbmlmb3JtIHNjYWxlIHNvIGRpYW1vbmQgKDEyOHgyNTYpIGFuZCBjdWJlIHNwZWNpbWVucyAoMjU2eDI1NikgbWF0Y2ggdmlzdWFsIGhlaWdodFxuICAgIGNvbnN0IHMgPSAwLjM0ICogdGhpcy5zdGFnZVNjYWxlO1xuICAgIHRoaXMubWF0ZXJpYWxTcHJpdGUuc2V0U2NhbGUocywgcyk7XG4gICAgdGhpcy5tYXRlcmlhbFNwcml0ZS5zZXRQb3NpdGlvbigwLCAtNDQgKiB0aGlzLnN0YWdlU2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTdGFnZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBSZXNlcnZlIHNwYWNlIGZvciB0b3AgSFVEICh+NjhweCkgYW5kIGJvdHRvbSBsYWIgY29uc29sZSAofjIxMHB4IGRlc2t0b3AsIH4xODVweCBtb2JpbGUpXG4gICAgY29uc3QgaXNDb21wYWN0ID0gdyA8PSA2ODAgfHwgaCA8PSA0NjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzQ29tcGFjdCA/IDU2IDogNzQ7XG4gICAgY29uc3QgYm90dG9tQ29uc29sZUggPSBpc0NvbXBhY3QgPyAxNzggOiB3IDw9IDk2MCA/IDIzNSA6IDIyNTtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMTUwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbUNvbnNvbGVIKTtcbiAgICBjb25zdCBzdGFnZUNlbnRlclkgPSB0b3BTYWZlICsgdXNhYmxlSCAqIDAuNTY7XG5cbiAgICAvLyBTY2FsZSByaWcgY2xlYW5seSB0byBmaXQgYm90aCB3aWR0aCBhbmQgdXNhYmxlIGhlaWdodFxuICAgIHRoaXMuc3RhZ2VTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHcgLyA4MjAsIHVzYWJsZUggLyAzMjApLCAwLjUyLCAxLjE1KTtcblxuICAgIGNvbnN0IGJlbmNoWSA9IHN0YWdlQ2VudGVyWSArIDk2ICogdGhpcy5zdGFnZVNjYWxlO1xuICAgIHRoaXMucGl2b3RYID0gdyAqIDAuNTQ7XG4gICAgdGhpcy5waXZvdFkgPSBiZW5jaFkgLSAxMDIgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgdGhpcy5iZWFtSGFsZkxlbiA9IDE0OCAqIHRoaXMuc3RhZ2VTY2FsZTtcblxuICAgIHRoaXMuZnVsY3J1bS5zZXRQb3NpdGlvbih0aGlzLnBpdm90WCwgYmVuY2hZKS5zZXRTY2FsZSgwLjUyICogdGhpcy5zdGFnZVNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIGJsb3d0b3JjaCBvbiB0aGUgbGVmdCBzaWRlIHJhaXNlZCBzbyBpdHMgYnJhc3MgZW1pdHRlciBhaW1zIHN0cmFpZ2h0IGF0IHRoZSBzcGVjaW1lbiBjZW50ZXJcbiAgICBjb25zdCB0b3JjaFggPSB0aGlzLnBpdm90WCAtIHRoaXMuYmVhbUhhbGZMZW4gLSAxMjIgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgY29uc3QgdG9yY2hZID0gdGhpcy5waXZvdFkgLSAyICogdGhpcy5zdGFnZVNjYWxlO1xuICAgIHRoaXMuYmxvd3RvcmNoLnNldFBvc2l0aW9uKE1hdGgubWF4KDU0ICogdGhpcy5zdGFnZVNjYWxlLCB0b3JjaFgpLCB0b3JjaFkpLnNldFNjYWxlKDAuNDYgKiB0aGlzLnN0YWdlU2NhbGUpO1xuXG4gICAgdGhpcy5iZWFtQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMucGl2b3RYLCB0aGlzLnBpdm90WSk7XG4gICAgdGhpcy5yZWRyYXdCZWFtQW5kUGFucygpO1xuXG4gICAgdGhpcy5wYXlsb2FkU3ByaXRlLnNldFNjYWxlKDAuMzUgKiB0aGlzLnN0YWdlU2NhbGUpO1xuICAgIHRoaXMucGF5bG9hZFNwcml0ZS5zZXRQb3NpdGlvbigwLCAtNDQgKiB0aGlzLnN0YWdlU2NhbGUpO1xuICAgIHRoaXMuYXBwbHlTcGVjaW1lblNjYWxlKCk7XG5cbiAgICB0aGlzLmxlZnRMYWJlbC5zZXRQb3NpdGlvbigwLCAyNCAqIHRoaXMuc3RhZ2VTY2FsZSkuc2V0U2NhbGUoTWF0aC5tYXgoMC43NSwgdGhpcy5zdGFnZVNjYWxlKSk7XG4gICAgdGhpcy5yaWdodExhYmVsLnNldFBvc2l0aW9uKDAsIDI0ICogdGhpcy5zdGFnZVNjYWxlKS5zZXRTY2FsZShNYXRoLm1heCgwLjc1LCB0aGlzLnN0YWdlU2NhbGUpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3QmVhbUFuZFBhbnMoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhZ2VTY2FsZTtcbiAgICBjb25zdCBoYWxmID0gdGhpcy5iZWFtSGFsZkxlbjtcblxuICAgIC8vIE1ldGFsbGljIHRpdGFuaXVtICYgY3lhbiBiZWFtXG4gICAgdGhpcy5iZWFtR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxTdHlsZSgweDE2MjkzZCwgMC45Nik7XG4gICAgdGhpcy5iZWFtR2Z4LmxpbmVTdHlsZSgyLjUgKiBzLCAweDVlZGJmZiwgMC45KTtcbiAgICB0aGlzLmJlYW1HZnguZmlsbFJvdW5kZWRSZWN0KC1oYWxmIC0gMTAgKiBzLCAtNyAqIHMsIChoYWxmICsgMTAgKiBzKSAqIDIsIDE0ICogcywgNiAqIHMpO1xuICAgIHRoaXMuYmVhbUdmeC5zdHJva2VSb3VuZGVkUmVjdCgtaGFsZiAtIDEwICogcywgLTcgKiBzLCAoaGFsZiArIDEwICogcykgKiAyLCAxNCAqIHMsIDYgKiBzKTtcblxuICAgIC8vIENlbnRlciBwaXZvdCByaW5nXG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxTdHlsZSgweDM4ZDlmZiwgMSk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxDaXJjbGUoMCwgMCwgNyAqIHMpO1xuICAgIHRoaXMuYmVhbUdmeC5maWxsU3R5bGUoMHgwYTFjMmUsIDEpO1xuICAgIHRoaXMuYmVhbUdmeC5maWxsQ2lyY2xlKDAsIDAsIDMuNSAqIHMpO1xuXG4gICAgLy8gRW5kIHBpbnNcbiAgICB0aGlzLmJlYW1HZnguZmlsbFN0eWxlKDB4OGZlOGZmLCAxKTtcbiAgICB0aGlzLmJlYW1HZnguZmlsbENpcmNsZSgtaGFsZiwgMCwgNC41ICogcyk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxDaXJjbGUoaGFsZiwgMCwgNC41ICogcyk7XG5cbiAgICAvLyBEcmF3IExlZnQgJiBSaWdodCBQYW5zXG4gICAgY29uc3QgZHJhd1BhbiA9IChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIGFjY2VudDogbnVtYmVyKSA9PiB7XG4gICAgICBnLmNsZWFyKCk7XG4gICAgICAvLyBTdXBwb3J0IHJvZCB1cCB0byBiZWFtIHBpblxuICAgICAgZy5saW5lU3R5bGUoMi41ICogcywgMHg5ZWM4ZTAsIDAuOSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKDAsIDAsIDAsIC00ICogcyk7XG4gICAgICAvLyBQYW4gdHJheVxuICAgICAgZy5maWxsU3R5bGUoMHgxMjI2M2EsIDAuOTQpO1xuICAgICAgZy5saW5lU3R5bGUoMi4yICogcywgYWNjZW50LCAwLjk1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC01MiAqIHMsIC02ICogcywgMTA0ICogcywgMTIgKiBzLCA1ICogcyk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC01MiAqIHMsIC02ICogcywgMTA0ICogcywgMTIgKiBzLCA1ICogcyk7XG4gICAgfTtcblxuICAgIGRyYXdQYW4odGhpcy5sZWZ0UGFuR2Z4LCAweDVlZGJmZik7XG4gICAgZHJhd1Bhbih0aGlzLnJpZ2h0UGFuR2Z4LCAweGZmYzQ3MCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwVmlzdWFscyhkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFZpc3VhbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcbiAgICBjb25zdCBzID0gdGhpcy5zdGFnZVNjYWxlO1xuICAgIGNvbnN0IHN0YXRlID0gdGhpcy5jdXJyZW50U3RhdGU7XG5cbiAgICAvLyBHZW50bGUgaWRsZSBicmVhdGhpbmcgb24gdGl0bGUgc2NyZWVuXG4gICAgbGV0IHRhcmdldEFuZ2xlID0gdGhpcy50YXJnZXRCZWFtQW5nbGVSYWQ7XG4gICAgaWYgKCFzdGF0ZSB8fCBzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRhcmdldEFuZ2xlID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS4xKSAqIDAuMDc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS50ZXN0UGhhc2UgPT09ICd0ZXN0aW5nJyB8fCBzdGF0ZS50ZXN0UGhhc2UgPT09ICdmbGFyZScpIHtcbiAgICAgIC8vIER5bmFtaWMgdmlicmF0aW9uICYgbG9hZCBvc2NpbGxhdGlvbiBkdXJpbmcgYWN0aXZlIHN0cmVzcyB0ZXN0XG4gICAgICB0YXJnZXRBbmdsZSArPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxNikgKiAoc3RhdGUuZmxhcmVBY3RpdmUgPyAwLjAzNSA6IDAuMDE0KTtcbiAgICB9XG5cbiAgICAvLyBTcHJpbmctZGFtcGVyIHBoeXNpY3Mgb24gdGhlIGJhbGFuY2UgYmVhbSBmdWxjcnVtXG4gICAgY29uc3QgayA9IDM4O1xuICAgIGNvbnN0IGRhbXBpbmcgPSA3LjI7XG4gICAgY29uc3QgYWNjID0gKHRhcmdldEFuZ2xlIC0gdGhpcy5iZWFtQW5nbGVSYWQpICogayAtIHRoaXMuYmVhbUFuZ3VsYXJWZWwgKiBkYW1waW5nO1xuICAgIHRoaXMuYmVhbUFuZ3VsYXJWZWwgKz0gYWNjICogZHQ7XG4gICAgdGhpcy5iZWFtQW5nbGVSYWQgKz0gdGhpcy5iZWFtQW5ndWxhclZlbCAqIGR0O1xuICAgIHRoaXMuYmVhbUFuZ2xlUmFkID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5iZWFtQW5nbGVSYWQsIC0wLjM0LCAwLjM0KTtcblxuICAgIHRoaXMuYmVhbUNvbnRhaW5lci5zZXRSb3RhdGlvbih0aGlzLmJlYW1BbmdsZVJhZCk7XG5cbiAgICAvLyBLZWVwIHBhbnMgdXByaWdodCBhdCB0aGUgYmVhbSBlbmRwb2ludHNcbiAgICBjb25zdCBjb3NBID0gTWF0aC5jb3ModGhpcy5iZWFtQW5nbGVSYWQpO1xuICAgIGNvbnN0IHNpbkEgPSBNYXRoLnNpbih0aGlzLmJlYW1BbmdsZVJhZCk7XG4gICAgY29uc3QgbGVmdFggPSB0aGlzLnBpdm90WCAtIGNvc0EgKiB0aGlzLmJlYW1IYWxmTGVuO1xuICAgIGNvbnN0IGxlZnRZID0gdGhpcy5waXZvdFkgLSBzaW5BICogdGhpcy5iZWFtSGFsZkxlbiAtIDQgKiBzO1xuICAgIGNvbnN0IHJpZ2h0WCA9IHRoaXMucGl2b3RYICsgY29zQSAqIHRoaXMuYmVhbUhhbGZMZW47XG4gICAgY29uc3QgcmlnaHRZID0gdGhpcy5waXZvdFkgKyBzaW5BICogdGhpcy5iZWFtSGFsZkxlbiAtIDQgKiBzO1xuXG4gICAgdGhpcy5sZWZ0UGFuQ29udGFpbmVyLnNldFBvc2l0aW9uKGxlZnRYLCBsZWZ0WSk7XG4gICAgdGhpcy5yaWdodFBhbkNvbnRhaW5lci5zZXRQb3NpdGlvbihyaWdodFgsIHJpZ2h0WSk7XG5cbiAgICAvLyBTcGVjaW1lbiByZWFsLXRpbWUgcGh5c2ljYWwgZGVmb3JtYXRpb24gKHN0cmV0Y2hpbmcvZmxleGluZylcbiAgICBpZiAodGhpcy5tYXRlcmlhbFNwcml0ZSAmJiB0aGlzLm1hdGVyaWFsU3ByaXRlLnZpc2libGUgJiYgc3RhdGUpIHtcbiAgICAgIGNvbnN0IGJhc2VTID0gMC4zNCAqIHM7XG4gICAgICBpZiAoc3RhdGUudGVzdFBoYXNlID09PSAndGVzdGluZycgfHwgc3RhdGUudGVzdFBoYXNlID09PSAnZmxhcmUnKSB7XG4gICAgICAgIGNvbnN0IHN0cmV0Y2hBbXQgPVxuICAgICAgICAgIHN0YXRlLnNlbGVjdGVkTWF0ZXJpYWwgPT09ICdzcGlkZXJfc2lsaydcbiAgICAgICAgICAgID8gMC4xNFxuICAgICAgICAgICAgOiBzdGF0ZS5zZWxlY3RlZE1hdGVyaWFsID09PSAnZGlhbW9uZCdcbiAgICAgICAgICAgICAgPyAwLjAxNVxuICAgICAgICAgICAgICA6IDAuMDY7XG4gICAgICAgIGNvbnN0IG9zYyA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDE4KSAqIHN0cmV0Y2hBbXQ7XG4gICAgICAgIHRoaXMubWF0ZXJpYWxTcHJpdGUuc2V0U2NhbGUoYmFzZVMgKiAoMSArIG9zYyksIGJhc2VTICogKDEgLSBvc2MgKiAwLjcpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubWF0ZXJpYWxTcHJpdGUuc2V0U2NhbGUoYmFzZVMsIGJhc2VTKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUYXJnZXQgZ2xvdyAmIGZsYW1lIGludGVuc2l0aWVzXG4gICAgY29uc3Qgd2FudEdsb3cgPSBzdGF0ZT8udGVzdFBoYXNlID09PSAncGFzc2VkJyA/IDEgOiBzdGF0ZSAmJiBNYXRoLmFicyhzdGF0ZS5iYWxhbmNlQW5nbGVEZWcpIDwgMyAmJiBzdGF0ZS5zZWxlY3RlZE1hdGVyaWFsID8gMC4zOCA6IDA7XG4gICAgdGhpcy5nbG93SW50ZW5zaXR5ICs9ICh3YW50R2xvdyAtIHRoaXMuZ2xvd0ludGVuc2l0eSkgKiBNYXRoLm1pbigxLCBkdCAqIDYpO1xuXG4gICAgY29uc3Qgd2FudEZsYW1lID0gc3RhdGUgJiYgKHN0YXRlLnRlc3RQaGFzZSA9PT0gJ3Rlc3RpbmcnIHx8IHN0YXRlLnRlc3RQaGFzZSA9PT0gJ2ZsYXJlJykgPyAoc3RhdGUuZmxhcmVBY3RpdmUgPyAxLjY1IDogMS4wKSA6IDA7XG4gICAgdGhpcy5mbGFtZUludGVuc2l0eSArPSAod2FudEZsYW1lIC0gdGhpcy5mbGFtZUludGVuc2l0eSkgKiBNYXRoLm1pbigxLCBkdCAqIDEwKTtcblxuICAgIHRoaXMuZHJhd0FtYmllbnRMYXllcihkdCk7XG4gICAgdGhpcy5kcmF3VmZ4TGF5ZXIoZHQsIGxlZnRYLCBsZWZ0WSwgcmlnaHRYLCByaWdodFkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QW1iaWVudExheWVyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgdGhpcy5oZXhHZnguY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSBmbG9hdGluZyBsYWJvcmF0b3J5IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueSAtPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS55IDwgLTAuMDUpIHtcbiAgICAgICAgbS55ID0gMS4wNTtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHB4ID0gbS54ICogdyArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuMyArIG0ucGhhc2UpICogMTQ7XG4gICAgICBjb25zdCBweSA9IG0ueSAqIGg7XG4gICAgICB0aGlzLmhleEdmeC5maWxsU3R5bGUoMHg1ZWRiZmYsIG0uYWxwaGEpO1xuICAgICAgdGhpcy5oZXhHZnguZmlsbENpcmNsZShweCwgcHksIG0ucik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VmZ4TGF5ZXIoZHQ6IG51bWJlciwgbGVmdFg6IG51bWJlciwgbGVmdFk6IG51bWJlciwgcmlnaHRYOiBudW1iZXIsIHJpZ2h0WTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhZ2VTY2FsZTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyAxLiBWaWJyYW50IGJsdWUgZW5lcmd5IGdsb3cgYXJvdW5kIHNwZWNpbWVuICYgZnVsY3J1bSB3aGVuIGJhbGFuY2VkL3Bhc3NlZFxuICAgIGlmICh0aGlzLmdsb3dJbnRlbnNpdHkgPiAwLjAyKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuODUgKyAwLjE1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNik7XG4gICAgICBjb25zdCBzcGVjWSA9IGxlZnRZIC0gNDQgKiBzO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHgxZTkwZmYsIDAuMTggKiB0aGlzLmdsb3dJbnRlbnNpdHkgKiBwdWxzZSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUobGVmdFgsIHNwZWNZLCA3MiAqIHMpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHg1ZWRiZmYsIDAuMjIgKiB0aGlzLmdsb3dJbnRlbnNpdHkgKiBwdWxzZSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUobGVmdFgsIHNwZWNZLCA0NiAqIHMpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMi41ICogcywgMHg3ZWYyZmYsIDAuNjUgKiB0aGlzLmdsb3dJbnRlbnNpdHkgKiBwdWxzZSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShsZWZ0WCwgc3BlY1ksIDU0ICogcyArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQpICogNSAqIHMpO1xuXG4gICAgICAvLyBGdWxjcnVtIHByaXNtIGVsZWN0cmljIGJsdWUgaGFsb1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHgzOGQ5ZmYsIDAuMjUgKiB0aGlzLmdsb3dJbnRlbnNpdHkgKiBwdWxzZSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUodGhpcy5waXZvdFgsIHRoaXMucGl2b3RZLCAyNiAqIHMpO1xuICAgIH1cblxuICAgIC8vIEV4cGFuZGluZyBibHVlIGVuZXJneSByZXNvbmFuY2UgcmluZ3Mgb24gdGVzdCBwYXNzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZW5lcmd5UmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmVuZXJneVJpbmdzW2ldO1xuICAgICAgcmluZy5yICs9IDE2MCAqIHMgKiBkdDtcbiAgICAgIHJpbmcuYWxwaGEgLT0gMC45ICogZHQ7XG4gICAgICBpZiAocmluZy5hbHBoYSA8PSAwIHx8IHJpbmcuciA+PSByaW5nLm1heFIpIHtcbiAgICAgICAgdGhpcy5lbmVyZ3lSaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMy41ICogcywgMHgzOGQ5ZmYsIHJpbmcuYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUobGVmdFgsIGxlZnRZIC0gNDQgKiBzLCByaW5nLnIpO1xuICAgIH1cblxuICAgIC8vIDIuIEJsb3d0b3JjaCBSaXNlciBQb3N0ICYgUGxhc21hIEZsYW1lIEpldCAvIFRoZXJtYWwgRmxhcmUgU3VyZ2VcbiAgICBjb25zdCBwb3N0WCA9IHRoaXMuYmxvd3RvcmNoLnggLSAxNiAqIHM7XG4gICAgY29uc3QgcG9zdFRvcFkgPSB0aGlzLmJsb3d0b3JjaC55IC0gNiAqIHM7XG4gICAgY29uc3QgcG9zdEJvdFkgPSB0aGlzLmZ1bGNydW0ueSArIDggKiBzO1xuICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4MjgzZTU0LCAwLjk1KTtcbiAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyICogcywgMHg2ZWE2YzksIDAuOCk7XG4gICAgdGhpcy5meEdmeC5maWxsUm91bmRlZFJlY3QocG9zdFggLSA3ICogcywgcG9zdFRvcFksIDE0ICogcywgTWF0aC5tYXgoMTAsIHBvc3RCb3RZIC0gcG9zdFRvcFkpLCAzICogcyk7XG4gICAgdGhpcy5meEdmeC5zdHJva2VSb3VuZGVkUmVjdChwb3N0WCAtIDcgKiBzLCBwb3N0VG9wWSwgMTQgKiBzLCBNYXRoLm1heCgxMCwgcG9zdEJvdFkgLSBwb3N0VG9wWSksIDMgKiBzKTtcbiAgICB0aGlzLmZ4R2Z4LmZpbGxSb3VuZGVkUmVjdChwb3N0WCAtIDI0ICogcywgcG9zdEJvdFkgLSAxMCAqIHMsIDQ4ICogcywgMTAgKiBzLCAzICogcyk7XG5cbiAgICBpZiAodGhpcy5mbGFtZUludGVuc2l0eSA+IDAuMDQpIHtcbiAgICAgIGNvbnN0IG5venpsZVggPSB0aGlzLmJsb3d0b3JjaC54ICsgNTYgKiBzO1xuICAgICAgY29uc3Qgbm96emxlWSA9IHRoaXMuYmxvd3RvcmNoLnkgLSA1NCAqIHM7XG4gICAgICBjb25zdCB0YXJnZXRYID0gbGVmdFggLSAyNiAqIHM7XG4gICAgICBjb25zdCBqZXRMZW4gPSBNYXRoLm1heCg0NiAqIHMsIHRhcmdldFggLSBub3p6bGVYKTtcbiAgICAgIGNvbnN0IGlzRmxhcmUgPSB0aGlzLmN1cnJlbnRTdGF0ZT8uZmxhcmVBY3RpdmUgPz8gZmFsc2U7XG4gICAgICBjb25zdCBmbGlja2VyID0gMC44OCArIDAuMjQgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0Mik7XG4gICAgICBjb25zdCBoYWxmSCA9IChpc0ZsYXJlID8gMzIgOiAxOCkgKiBzICogdGhpcy5mbGFtZUludGVuc2l0eSAqIGZsaWNrZXI7XG5cbiAgICAgIC8vIE91dGVyIGFtYmVyL3JlZCBmbGFyZSBwbHVtZVxuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoaXNGbGFyZSA/IDB4ZmYzYjMwIDogMHhmZjdiMjQsIGlzRmxhcmUgPyAwLjc4IDogMC42Mik7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgICAgbm96emxlWCxcbiAgICAgICAgbm96emxlWSxcbiAgICAgICAgbm96emxlWCArIGpldExlbiAqIChpc0ZsYXJlID8gMS4xNSA6IDEuMDIpLFxuICAgICAgICBub3p6bGVZIC0gaGFsZkgsXG4gICAgICAgIG5venpsZVggKyBqZXRMZW4gKiAoaXNGbGFyZSA/IDEuMTUgOiAxLjAyKSxcbiAgICAgICAgbm96emxlWSArIGhhbGZIXG4gICAgICApO1xuXG4gICAgICAvLyBNaWQgb3JhbmdlLWdvbGQgZmxhbWVcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZmZjOTQ3LCAwLjg1KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFRyaWFuZ2xlKFxuICAgICAgICBub3p6bGVYLFxuICAgICAgICBub3p6bGVZLFxuICAgICAgICBub3p6bGVYICsgamV0TGVuICogMC44NixcbiAgICAgICAgbm96emxlWSAtIGhhbGZIICogMC41NixcbiAgICAgICAgbm96emxlWCArIGpldExlbiAqIDAuODYsXG4gICAgICAgIG5venpsZVkgKyBoYWxmSCAqIDAuNTZcbiAgICAgICk7XG5cbiAgICAgIC8vIElubmVyIGJsdWUtd2hpdGUgcGxhc21hIGNvcmVcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZDhmOGZmLCAwLjk0KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFRyaWFuZ2xlKFxuICAgICAgICBub3p6bGVYLFxuICAgICAgICBub3p6bGVZLFxuICAgICAgICBub3p6bGVYICsgamV0TGVuICogMC41NCxcbiAgICAgICAgbm96emxlWSAtIGhhbGZIICogMC4yNixcbiAgICAgICAgbm96emxlWCArIGpldExlbiAqIDAuNTQsXG4gICAgICAgIG5venpsZVkgKyBoYWxmSCAqIDAuMjZcbiAgICAgICk7XG5cbiAgICAgIC8vIFRoZXJtYWwgYmFycmllciBzaGllbGQgYXJjIG9uIHRoZSByaWdodCBlZGdlIG9mIGhpZ2gtaW5zdWxhdGlvbiBtYXRlcmlhbCFcbiAgICAgIGNvbnN0IHRoZXJtYWxWYWwgPSB0aGlzLmN1cnJlbnRTdGF0ZT8uc2xpZGVycy50aGVybWFsID8/IDA7XG4gICAgICBpZiAodGhlcm1hbFZhbCA+PSA3MCAmJiAhdGhpcy5zaGF0dGVyQWN0aXZlKSB7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDMgKiBzLCAweDVlZGJmZiwgMC44NSk7XG4gICAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZnguYXJjKGxlZnRYIC0gMTggKiBzLCBsZWZ0WSAtIDQ0ICogcywgMzggKiBzLCBNYXRoLlBJICogMC42NSwgTWF0aC5QSSAqIDEuMzUsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEhlYXQgd2FybmluZyBnbG93IGFyb3VuZCByaWdodCBwYXlsb2FkIGlmIG92ZXJoZWF0aW5nXG4gICAgICBjb25zdCB0ZW1wID0gdGhpcy5jdXJyZW50U3RhdGU/LmNoYW1iZXJUZW1wQyA/PyAyMjtcbiAgICAgIGlmICh0ZW1wID4gOTUpIHtcbiAgICAgICAgY29uc3QgaGVhdEFscGhhID0gUGhhc2VyLk1hdGguQ2xhbXAoKHRlbXAgLSA5NSkgLyAxNDAsIDAsIDAuNTUpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGZmNDQzMywgaGVhdEFscGhhKTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHJpZ2h0WCwgcmlnaHRZIC0gNDYgKiBzLCA1NCAqIHMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFNoYXR0ZXIgQ3J5c3RhbGxpbmUgU2hhcmRzIChlLmcuIERpYW1vbmQgYnJpdHRsZSBmcmFjdHVyZSlcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zaGFyZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNoYXJkc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc2hhcmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZ5ICs9IDQ2MCAqIGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnJvdCArPSBwLnZyb3QgKiBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIGNvbnN0IHIgPSBwLnNpemU7XG4gICAgICBjb25zdCB4MSA9IHAueCArIE1hdGguY29zKHAucm90KSAqIHI7XG4gICAgICBjb25zdCB5MSA9IHAueSArIE1hdGguc2luKHAucm90KSAqIHI7XG4gICAgICBjb25zdCB4MiA9IHAueCArIE1hdGguY29zKHAucm90ICsgMi4yKSAqIHIgKiAwLjc7XG4gICAgICBjb25zdCB5MiA9IHAueSArIE1hdGguc2luKHAucm90ICsgMi4yKSAqIHIgKiAwLjc7XG4gICAgICBjb25zdCB4MyA9IHAueCArIE1hdGguY29zKHAucm90ICsgNC4zKSAqIHIgKiAwLjg1O1xuICAgICAgY29uc3QgeTMgPSBwLnkgKyBNYXRoLnNpbihwLnJvdCArIDQuMykgKiByICogMC44NTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFRyaWFuZ2xlKHgxLCB5MSwgeDIsIHkyLCB4MywgeTMpO1xuICAgIH1cblxuICAgIC8vIDQuIENyeW8tVmVudCBJY3kgQ29vbGluZyBNaXN0XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY3J5b0J1cnN0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuY3J5b0J1cnN0c1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuY3J5b0J1cnN0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcC5saWZlIC8gcC5tYXhMaWZlKSAqIDAuNzU7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgxICsgcC5saWZlICogMC44KSk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgU0ZYX1RSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2xhYl9iZ20ubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHNsaWRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfc2xpZGVyLndhdicsXG4gIGJ1eTogJ2Fzc2V0cy9hdWRpby9zZnhfYnV5LndhdicsXG4gIGNsaW5rOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGluay53YXYnLFxuICBmbGFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfZmxhcmUud2F2JyxcbiAgdmVudDogJ2Fzc2V0cy9hdWRpby9zZnhfdmVudC53YXYnLFxuICBzaGF0dGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaGF0dGVyLndhdicsXG4gIHN1Y2Nlc3M6ICdhc3NldHMvYXVkaW8vc2Z4X3N1Y2Nlc3Mud2F2J1xufTtcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3VwZXJfbWF0ZXJpYWxfbGFiX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDVcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyB1bmxvY2tBbmRTdGFydEJnbSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoU0ZYX1RSQUNLUyk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNsaWRlcigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc2xpZGVyJywgeyB2b2x1bWU6IDAuMzUsIG1pbkdhcE1zOiA3MCwgaml0dGVyOiAwLjA4IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlCdXkoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2J1eScsIHsgdm9sdW1lOiAwLjcgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaW5rKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjbGluaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZsYXJlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdmbGFyZScsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVZlbnQoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3ZlbnQnLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2hhdHRlcigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc2hhdHRlcicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTdWNjZXNzKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdzdWNjZXNzJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBBY3RpdmVUZXN0UmVzdWx0LFxuICBDb25jZXB0RGVmLFxuICBMYWJTdGF0ZSxcbiAgTWF0ZXJpYWxJZCxcbiAgUHJvcGVydHlLZXlcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgQ09OQ0VQVFMsXG4gIGdldE1hdGVyaWFsQnlJZCxcbiAgTUFURVJJQUxTLFxuICBNSVNTSU9OUyxcbiAgUFJPUEVSVFlfTUVUQVxufSBmcm9tICcuLi9kYXRhL2xhYkRhdGEnO1xuXG5leHBvcnQgaW50ZXJmYWNlIExhYlVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydExhYjogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RPckJ1eU1hdGVyaWFsOiAoaWQ6IE1hdGVyaWFsSWQpID0+IHZvaWQ7XG4gIG9uU2xpZGVyQ2hhbmdlOiAocHJvcDogUHJvcGVydHlLZXksIHZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uUnVuU3RyZXNzVGVzdDogKCkgPT4gdm9pZDtcbiAgb25DcnlvVmVudDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblJlc2V0TWlzc2lvbkNyZWRpdHM6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dE1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydENhbXBhaWduOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBQUk9QRVJUWV9PUkRFUjogUHJvcGVydHlLZXlbXSA9IFsndGVuc2lsZScsICd0b3VnaG5lc3MnLCAnZGVuc2l0eScsICd0aGVybWFsJ107XG5cbmV4cG9ydCBjbGFzcyBMYWJVSSB7XG4gIHByaXZhdGUgY2I6IExhYlVJQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB1aVJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRNaXNzaW9uVGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRNaXNzaW9uTmFtZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQ3JlZGl0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFRlbXBWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRlbXBCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJhbGFuY2VWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZsYXJlQWxlcnRXcmFwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DcnlvVmVudDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtYXRlcmlhbExpc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyc0JveEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhY3RpdmVNYXRMYWJlbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVjTGlzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVjTWF0Y2hDb3VudEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SdW5UZXN0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBncmFwaENhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtb2RhbEJhY2tkcm9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEtpY2tlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEFjdGlvbnM6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFRleHRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0TmV4dDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0U2tpcDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgb25UdXROZXh0Q2I6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG9uVHV0U2tpcENiOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHNsaWRlcklucHV0czogUGFydGlhbDxSZWNvcmQ8UHJvcGVydHlLZXksIEhUTUxJbnB1dEVsZW1lbnQ+PiA9IHt9O1xuICBwcml2YXRlIHNsaWRlclZhbEVsczogUGFydGlhbDxSZWNvcmQ8UHJvcGVydHlLZXksIEhUTUxFbGVtZW50Pj4gPSB7fTtcbiAgcHJpdmF0ZSBzbGlkZXJNYXJrRWxzOiBQYXJ0aWFsPFJlY29yZDxQcm9wZXJ0eUtleSwgSFRNTEVsZW1lbnQ+PiA9IHt9O1xuXG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kYWxQcmltYXJ5QWN0aW9uOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IExhYlVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy51aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgICB0aGlzLmJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1sYWInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmh1ZE1pc3Npb25UYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pc3Npb24tdGFnJykhO1xuICAgIHRoaXMuaHVkTWlzc2lvbk5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pc3Npb24tbmFtZScpITtcbiAgICB0aGlzLmh1ZENyZWRpdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNyZWRpdHMnKSE7XG4gICAgdGhpcy5odWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuaHVkVGVtcFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGVtcC12YWwnKSE7XG4gICAgdGhpcy5odWRUZW1wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10ZW1wLWJhcicpITtcbiAgICB0aGlzLmh1ZEJhbGFuY2VWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhbGFuY2UtdmFsJykhO1xuICAgIHRoaXMuZmxhcmVBbGVydFdyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxhcmUtYWxlcnQtd3JhcCcpITtcbiAgICB0aGlzLmJ0bkNyeW9WZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jcnlvLXZlbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubWF0ZXJpYWxMaXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWF0ZXJpYWwtbGlzdCcpITtcbiAgICB0aGlzLnNsaWRlcnNCb3hFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXJzLWJveCcpITtcbiAgICB0aGlzLmFjdGl2ZU1hdExhYmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0aXZlLW1hdC1sYWJlbCcpITtcbiAgICB0aGlzLnNwZWNMaXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1saXN0JykhO1xuICAgIHRoaXMuc3BlY01hdGNoQ291bnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjLW1hdGNoLWNvdW50JykhO1xuICAgIHRoaXMuYnRuUnVuVGVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcnVuLXRlc3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmdyYXBoQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0cmVzcy1ncmFwaC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpITtcbiAgICB0aGlzLm1vZGFsS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWtpY2tlcicpITtcbiAgICB0aGlzLm1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSE7XG4gICAgdGhpcy5tb2RhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYm9keScpITtcbiAgICB0aGlzLm1vZGFsQWN0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1hY3Rpb25zJykhO1xuXG4gICAgdGhpcy50dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gICAgdGhpcy50dXRUZXh0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRleHQnKSE7XG4gICAgdGhpcy5idG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYnVpbGRTbGlkZXJzRE9NKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VHV0b3JpYWxCYW5uZXIoXG4gICAgaHRtbDogc3RyaW5nIHwgbnVsbCxcbiAgICBuZXh0TGFiZWw6IHN0cmluZyxcbiAgICBvbk5leHQ6ICgpID0+IHZvaWQsXG4gICAgb25Ta2lwOiAoKSA9PiB2b2lkXG4gICk6IHZvaWQge1xuICAgIGlmICghaHRtbCkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMub25UdXROZXh0Q2IgPSBudWxsO1xuICAgICAgdGhpcy5vblR1dFNraXBDYiA9IG51bGw7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHV0VGV4dEVsLmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gbmV4dExhYmVsO1xuICAgIHRoaXMub25UdXROZXh0Q2IgPSBvbk5leHQ7XG4gICAgdGhpcy5vblR1dFNraXBDYiA9IG9uU2tpcDtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICB9XG5cbiAgcHVibGljIGlzTW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1vZGFsT3BlbjtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUHJpbWFyeU1vZGFsQWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGFsT3BlbiAmJiB0aGlzLm1vZGFsUHJpbWFyeUFjdGlvbikge1xuICAgICAgdGhpcy5tb2RhbFByaW1hcnlBY3Rpb24oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGFydExhYigpKTtcbiAgICB0aGlzLmJ0blJ1blRlc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUnVuU3RyZXNzVGVzdCgpKTtcbiAgICB0aGlzLmJ0bkNyeW9WZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkNyeW9WZW50KCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNob3dHbG9zc2FyeU1vZGFsKCkpO1xuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub25UdXROZXh0Q2I/LigpKTtcbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9uVHV0U2tpcENiPy4oKSk7XG5cbiAgICAvLyBNb2JpbGUgdGFiIHN3aXRjaGVyXG4gICAgY29uc3QgdGFicyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW9iLXRhYicpO1xuICAgIHRhYnMuZm9yRWFjaCgodGFiKSA9PiB7XG4gICAgICB0YWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHRhcmdldElkID0gdGFiLmRhdGFzZXQudGFiO1xuICAgICAgICB0YWJzLmZvckVhY2goKHQpID0+IHQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdCA9PT0gdGFiKSk7XG4gICAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5jb25zb2xlLWNvbCcpLmZvckVhY2goKGNvbCkgPT4ge1xuICAgICAgICAgIGNvbC5jbGFzc0xpc3QudG9nZ2xlKCdtb2ItYWN0aXZlJywgY29sLmlkID09PSB0YXJnZXRJZCk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2xpZGVyc0RPTSgpOiB2b2lkIHtcbiAgICB0aGlzLnNsaWRlcnNCb3hFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHByb3Agb2YgUFJPUEVSVFlfT1JERVIpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBQUk9QRVJUWV9NRVRBW3Byb3BdO1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3NsaWRlci1yb3cnO1xuXG4gICAgICBjb25zdCB0b3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRvcC5jbGFzc05hbWUgPSAnc2xpZGVyLXRvcCc7XG4gICAgICBjb25zdCBsYmwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBsYmwuY2xhc3NOYW1lID0gJ3NsaWRlci1sYWJlbCc7XG4gICAgICBsYmwudGV4dENvbnRlbnQgPSBtZXRhLm5hbWU7XG4gICAgICBjb25zdCB2YWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICB2YWwuY2xhc3NOYW1lID0gJ3NsaWRlci12YWwgbmV1dHJhbCc7XG4gICAgICB2YWwudGV4dENvbnRlbnQgPSAnLS0nO1xuICAgICAgdG9wLmFwcGVuZChsYmwsIHZhbCk7XG5cbiAgICAgIGNvbnN0IHRyYWNrV3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdHJhY2tXcmFwLmNsYXNzTmFtZSA9ICdzbGlkZXItdHJhY2std3JhcCc7XG4gICAgICBjb25zdCBtYXJrID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBtYXJrLmNsYXNzTmFtZSA9ICdzbGlkZXItdGFyZ2V0LW1hcmsnO1xuICAgICAgbWFyay5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuXG4gICAgICBjb25zdCBpbnB1dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2lucHV0Jyk7XG4gICAgICBpbnB1dC50eXBlID0gJ3JhbmdlJztcbiAgICAgIGlucHV0LmNsYXNzTmFtZSA9ICdsYWItc2xpZGVyJztcbiAgICAgIGlucHV0Lm1pbiA9ICcwJztcbiAgICAgIGlucHV0Lm1heCA9ICcxMDAnO1xuICAgICAgaW5wdXQudmFsdWUgPSAnNTAnO1xuICAgICAgaW5wdXQuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgaW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2Iub25TbGlkZXJDaGFuZ2UocHJvcCwgTnVtYmVyKGlucHV0LnZhbHVlKSk7XG4gICAgICB9KTtcblxuICAgICAgdHJhY2tXcmFwLmFwcGVuZChtYXJrLCBpbnB1dCk7XG5cbiAgICAgIGNvbnN0IGhpbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGhpbnQuY2xhc3NOYW1lID0gJ3NsaWRlci1oaW50JztcbiAgICAgIGhpbnQudGV4dENvbnRlbnQgPSBtZXRhLnNob3J0RGVmO1xuXG4gICAgICByb3cuYXBwZW5kKHRvcCwgdHJhY2tXcmFwLCBoaW50KTtcbiAgICAgIHRoaXMuc2xpZGVyc0JveEVsLmFwcGVuZChyb3cpO1xuXG4gICAgICB0aGlzLnNsaWRlcklucHV0c1twcm9wXSA9IGlucHV0O1xuICAgICAgdGhpcy5zbGlkZXJWYWxFbHNbcHJvcF0gPSB2YWw7XG4gICAgICB0aGlzLnNsaWRlck1hcmtFbHNbcHJvcF0gPSBtYXJrO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZExhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9GRicgOiAnU291bmQ6IE9OJztcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IExhYlN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzUGxheWluZyk7XG4gICAgdGhpcy51aVJvb3Quc3R5bGUuZGlzcGxheSA9IGlzUGxheWluZyA/ICdmbGV4JyA6ICdub25lJztcbiAgICBpZiAoIWlzUGxheWluZykgcmV0dXJuO1xuXG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3N0YXRlLm1pc3Npb25JbmRleF0gfHwgTUlTU0lPTlNbMF07XG4gICAgdGhpcy5odWRNaXNzaW9uVGFnLnRleHRDb250ZW50ID0gYE1pc3Npb24gJHttaXNzaW9uLmluZGV4ICsgMX0gb2YgJHtNSVNTSU9OUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZE1pc3Npb25OYW1lLnRleHRDb250ZW50ID0gbWlzc2lvbi50aXRsZTtcbiAgICB0aGlzLmh1ZENyZWRpdHMudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5jcmVkaXRzfSBDUmA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNjb3JlfWA7XG5cbiAgICAvLyBUaGVybWFsIHRlbGVtZXRyeVxuICAgIGNvbnN0IHRlbXAgPSBNYXRoLnJvdW5kKHN0YXRlLmNoYW1iZXJUZW1wQyk7XG4gICAgY29uc3QgdGVtcExhYmVsID1cbiAgICAgIHRlbXAgPj0gMTY1ID8gYCR7dGVtcH1cdTAwQjBDIChDUklUSUNBTCEpYCA6IHRlbXAgPj0gOTUgPyBgJHt0ZW1wfVx1MDBCMEMgKEhlYXRpbmcpYCA6IGAke3RlbXB9XHUwMEIwQyAoU2FmZSlgO1xuICAgIHRoaXMuaHVkVGVtcFZhbC50ZXh0Q29udGVudCA9IHRlbXBMYWJlbDtcbiAgICB0aGlzLmh1ZFRlbXBWYWwuc3R5bGUuY29sb3IgPVxuICAgICAgdGVtcCA+PSAxNjUgPyAnI2ZmNTU2NicgOiB0ZW1wID49IDk1ID8gJyNmZmIzNDcnIDogJyM1ZWRiZmYnO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoNCwgKCh0ZW1wIC0gMjApIC8gMjIwKSAqIDEwMCkpO1xuICAgIHRoaXMuaHVkVGVtcEJhci5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcblxuICAgIC8vIEJhbGFuY2UgcmVhZG91dFxuICAgIGlmICghc3RhdGUuc2VsZWN0ZWRNYXRlcmlhbCkge1xuICAgICAgdGhpcy5odWRCYWxhbmNlVmFsLnRleHRDb250ZW50ID0gJ01vdW50IGEgTWF0ZXJpYWwnO1xuICAgICAgdGhpcy5odWRCYWxhbmNlVmFsLnN0eWxlLmNvbG9yID0gJyM5OGJkZDQnO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUudGVzdFBoYXNlID09PSAncGFzc2VkJykge1xuICAgICAgdGhpcy5odWRCYWxhbmNlVmFsLnRleHRDb250ZW50ID0gJ0VRVUlMSUJSSVVNIFBBU1NFRCEnO1xuICAgICAgdGhpcy5odWRCYWxhbmNlVmFsLnN0eWxlLmNvbG9yID0gJyMzOGU1OWQnO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUudGVzdFBoYXNlID09PSAnZmFpbGVkJykge1xuICAgICAgdGhpcy5odWRCYWxhbmNlVmFsLnRleHRDb250ZW50ID0gJ1NQRUNJTUVOIEZBSUxFRCc7XG4gICAgICB0aGlzLmh1ZEJhbGFuY2VWYWwuc3R5bGUuY29sb3IgPSAnI2ZmNTU2Nic7XG4gICAgfSBlbHNlIGlmIChNYXRoLmFicyhzdGF0ZS5iYWxhbmNlQW5nbGVEZWcpIDw9IDMuNSkge1xuICAgICAgdGhpcy5odWRCYWxhbmNlVmFsLnRleHRDb250ZW50ID0gJ0JhbGFuY2VkIFx1MjAyMiBSZWFkeSEnO1xuICAgICAgdGhpcy5odWRCYWxhbmNlVmFsLnN0eWxlLmNvbG9yID0gJyMzOGU1OWQnO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBkaXIgPSBzdGF0ZS5iYWxhbmNlQW5nbGVEZWcgPiAwID8gJ1RvbyBMaWdodCcgOiAnSGVhdnkgTG9hZCc7XG4gICAgICB0aGlzLmh1ZEJhbGFuY2VWYWwudGV4dENvbnRlbnQgPSBgJHtkaXJ9ICgke01hdGguYWJzKE1hdGgucm91bmQoc3RhdGUuYmFsYW5jZUFuZ2xlRGVnKSl9XHUwMEIwKWA7XG4gICAgICB0aGlzLmh1ZEJhbGFuY2VWYWwuc3R5bGUuY29sb3IgPSAnI2ZmYjM0Nyc7XG4gICAgfVxuXG4gICAgLy8gRmxhcmUgcmVhY3Rpb24gYnV0dG9uXG4gICAgdGhpcy5mbGFyZUFsZXJ0V3JhcC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0ZS5mbGFyZUFjdGl2ZSk7XG5cbiAgICAvLyBSZW5kZXIgTWF0ZXJpYWwgVmF1bHRcbiAgICBjb25zdCBpc0J1c3kgPSBzdGF0ZS50ZXN0UGhhc2UgPT09ICd0ZXN0aW5nJyB8fCBzdGF0ZS50ZXN0UGhhc2UgPT09ICdmbGFyZSc7XG4gICAgdGhpcy5tYXRlcmlhbExpc3RFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG1hdCBvZiBNQVRFUklBTFMpIHtcbiAgICAgIGNvbnN0IG93bmVkID0gc3RhdGUub3duZWRNYXRlcmlhbHMuaW5jbHVkZXMobWF0LmlkKTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gc3RhdGUuc2VsZWN0ZWRNYXRlcmlhbCA9PT0gbWF0LmlkO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gc3RhdGUuY3JlZGl0cyA+PSBtYXQuY29zdDtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdtYXQtY2FyZCc7XG4gICAgICBpZiAoc2VsZWN0ZWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgaWYgKCFvd25lZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2xvY2tlZCcpO1xuICAgICAgaWYgKCFvd25lZCAmJiAhY2FuQWZmb3JkKSBidG4uY2xhc3NMaXN0LmFkZCgndW5hZmZvcmRhYmxlJyk7XG4gICAgICBidG4uZGlzYWJsZWQgPSBpc0J1c3k7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxpbWcgY2xhc3M9XCJtYXQtdGh1bWJcIiBzcmM9XCIke21hdC50aHVtYlBhdGh9XCIgYWx0PVwiJHttYXQubmFtZX1cIiAvPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWF0LWluZm9cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWF0LW5hbWVcIj4ke21hdC5zaG9ydE5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1hdC1tZXRhXCI+XG4gICAgICAgICAgICAke1xuICAgICAgICAgICAgICBvd25lZFxuICAgICAgICAgICAgICAgID8gYDxzcGFuIGNsYXNzPVwibWF0LW93bmVkXCI+JHtzZWxlY3RlZCA/ICdNb3VudGVkJyA6ICdPd25lZCd9PC9zcGFuPmBcbiAgICAgICAgICAgICAgICA6IGA8c3BhbiBjbGFzcz1cIm1hdC1jb3N0XCI+JHttYXQuY29zdH0gQ1I8L3NwYW4+YFxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgJHttYXQuYnJpdHRsZSA/ICcgXHUyMDIyIEJyaXR0bGUnIDogJyd9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TZWxlY3RPckJ1eU1hdGVyaWFsKG1hdC5pZCkpO1xuICAgICAgdGhpcy5tYXRlcmlhbExpc3RFbC5hcHBlbmQoYnRuKTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgU2xpZGVyc1xuICAgIGNvbnN0IG1hdERlZiA9IGdldE1hdGVyaWFsQnlJZChzdGF0ZS5zZWxlY3RlZE1hdGVyaWFsKTtcbiAgICB0aGlzLmFjdGl2ZU1hdExhYmVsRWwudGV4dENvbnRlbnQgPSBtYXREZWYgPyBtYXREZWYubmFtZSA6ICdObyBTYW1wbGUgTW91bnRlZCc7XG5cbiAgICBmb3IgKGNvbnN0IHByb3Agb2YgUFJPUEVSVFlfT1JERVIpIHtcbiAgICAgIGNvbnN0IGlucHV0ID0gdGhpcy5zbGlkZXJJbnB1dHNbcHJvcF0hO1xuICAgICAgY29uc3QgdmFsRWwgPSB0aGlzLnNsaWRlclZhbEVsc1twcm9wXSE7XG4gICAgICBjb25zdCBtYXJrRWwgPSB0aGlzLnNsaWRlck1hcmtFbHNbcHJvcF0hO1xuICAgICAgY29uc3QgcnVsZSA9IG1pc3Npb24uc3BlY3MuZmluZCgocikgPT4gci5wcm9wID09PSBwcm9wKTtcblxuICAgICAgaWYgKG1hdERlZikge1xuICAgICAgICBpbnB1dC5kaXNhYmxlZCA9IGlzQnVzeTtcbiAgICAgICAgaW5wdXQubWluID0gU3RyaW5nKG1hdERlZi5taW5bcHJvcF0pO1xuICAgICAgICBpbnB1dC5tYXggPSBTdHJpbmcobWF0RGVmLm1heFtwcm9wXSk7XG4gICAgICAgIGlucHV0LnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUuc2xpZGVyc1twcm9wXSkpO1xuICAgICAgICBjb25zdCBjdXJWYWwgPSBNYXRoLnJvdW5kKHN0YXRlLnNsaWRlcnNbcHJvcF0pO1xuXG4gICAgICAgIGlmIChydWxlKSB7XG4gICAgICAgICAgY29uc3QgbWV0ID0gcnVsZS5vcCA9PT0gJ2d0ZScgPyBjdXJWYWwgPj0gcnVsZS50YXJnZXQgOiBjdXJWYWwgPD0gcnVsZS50YXJnZXQ7XG4gICAgICAgICAgdmFsRWwudGV4dENvbnRlbnQgPSBgJHtjdXJWYWx9ICgke3J1bGUub3AgPT09ICdndGUnID8gJ1x1MjI2NScgOiAnXHUyMjY0J30ke3J1bGUudGFyZ2V0fSlgO1xuICAgICAgICAgIHZhbEVsLmNsYXNzTmFtZSA9IGBzbGlkZXItdmFsICR7bWV0ID8gJ29rJyA6ICd3YXJuJ31gO1xuXG4gICAgICAgICAgLy8gUG9zaXRpb24gZ3JlZW4gdGFyZ2V0IHRpY2sgYWxvbmcgc2xpZGVyIHJhbmdlXG4gICAgICAgICAgY29uc3Qgc3BhbiA9IE1hdGgubWF4KDEsIG1hdERlZi5tYXhbcHJvcF0gLSBtYXREZWYubWluW3Byb3BdKTtcbiAgICAgICAgICBjb25zdCByYXRpbyA9IChydWxlLnRhcmdldCAtIG1hdERlZi5taW5bcHJvcF0pIC8gc3BhbjtcbiAgICAgICAgICBpZiAocmF0aW8gPj0gMCAmJiByYXRpbyA8PSAxKSB7XG4gICAgICAgICAgICBtYXJrRWwuc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgICAgICAgICBtYXJrRWwuc3R5bGUubGVmdCA9IGAke3JhdGlvICogMTAwfSVgO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBtYXJrRWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFsRWwudGV4dENvbnRlbnQgPSBgJHtjdXJWYWx9YDtcbiAgICAgICAgICB2YWxFbC5jbGFzc05hbWUgPSAnc2xpZGVyLXZhbCBuZXV0cmFsJztcbiAgICAgICAgICBtYXJrRWwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaW5wdXQuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgICBpbnB1dC5taW4gPSAnMCc7XG4gICAgICAgIGlucHV0Lm1heCA9ICcxMDAnO1xuICAgICAgICBpbnB1dC52YWx1ZSA9ICc1MCc7XG4gICAgICAgIHZhbEVsLnRleHRDb250ZW50ID0gJy0tJztcbiAgICAgICAgdmFsRWwuY2xhc3NOYW1lID0gJ3NsaWRlci12YWwgbmV1dHJhbCc7XG4gICAgICAgIG1hcmtFbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlbmRlciBNaXNzaW9uIFNwZWMgU2hlZXRcbiAgICB0aGlzLnNwZWNMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgbGV0IG1ldENvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IHJ1bGUgb2YgbWlzc2lvbi5zcGVjcykge1xuICAgICAgY29uc3QgY3VyVmFsID0gc3RhdGUuc2VsZWN0ZWRNYXRlcmlhbCA/IE1hdGgucm91bmQoc3RhdGUuc2xpZGVyc1tydWxlLnByb3BdKSA6IDA7XG4gICAgICBjb25zdCBtZXQgPVxuICAgICAgICBzdGF0ZS5zZWxlY3RlZE1hdGVyaWFsICE9PSBudWxsICYmXG4gICAgICAgIChydWxlLm9wID09PSAnZ3RlJyA/IGN1clZhbCA+PSBydWxlLnRhcmdldCA6IGN1clZhbCA8PSBydWxlLnRhcmdldCk7XG4gICAgICBpZiAobWV0KSBtZXRDb3VudCsrO1xuXG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9IGBzcGVjLWl0ZW0gJHttZXQgPyAnbWV0JyA6ICd1bm1ldCd9YDtcbiAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYDxzcGFuPiR7cnVsZS5sYWJlbH08L3NwYW4+PHN0cm9uZz4ke21ldCA/ICdcdTI3MTMnIDogJ1x1MjAyMid9PC9zdHJvbmc+YDtcbiAgICAgIHRoaXMuc3BlY0xpc3RFbC5hcHBlbmQoaXRlbSk7XG4gICAgfVxuICAgIHRoaXMuc3BlY01hdGNoQ291bnRFbC50ZXh0Q29udGVudCA9IGAke21ldENvdW50fS8ke21pc3Npb24uc3BlY3MubGVuZ3RofSBNZXRgO1xuICAgIHRoaXMuc3BlY01hdGNoQ291bnRFbC5zdHlsZS5jb2xvciA9XG4gICAgICBtZXRDb3VudCA9PT0gbWlzc2lvbi5zcGVjcy5sZW5ndGggPyAnIzM4ZTU5ZCcgOiAnI2ZmYjM0Nyc7XG5cbiAgICAvLyBSdW4gYnV0dG9uIHN0YXRlXG4gICAgdGhpcy5idG5SdW5UZXN0LmRpc2FibGVkID0gIXN0YXRlLnNlbGVjdGVkTWF0ZXJpYWwgfHwgaXNCdXN5O1xuICAgIHRoaXMuYnRuUnVuVGVzdC50ZXh0Q29udGVudCA9IGlzQnVzeVxuICAgICAgPyBgVEVTVElORy4uLiAke01hdGgucm91bmQoc3RhdGUudGVzdFByb2dyZXNzICogMTAwKX0lYFxuICAgICAgOiAnUlVOIFNUUkVTUyBURVNUJztcblxuICAgIHRoaXMuZHJhd1N0cmVzc1N0cmFpbkdyYXBoKHN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0cmVzc1N0cmFpbkdyYXBoKHN0YXRlOiBMYWJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ3JhcGhDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLmdyYXBoQ2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmdyYXBoQ2FudmFzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gR3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDk0LCAyMTksIDI1NSwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IHggPSAyNDsgeCA8IHc7IHggKz0gMzYpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgNCk7XG4gICAgICBjdHgubGluZVRvKHgsIGggLSA2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBBeGVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTUyLCAxODksIDIxMiwgMC41KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMTQsIDYpO1xuICAgIGN0eC5saW5lVG8oMTQsIGggLSAxMCk7XG4gICAgY3R4LmxpbmVUbyh3IC0gOCwgaCAtIDEwKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyM5OGJkZDQnO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgOXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsVGV4dCgnU1RSRVNTLVNUUkFJTicsIDIwLCAxMik7XG5cbiAgICBpZiAoIXN0YXRlLnNlbGVjdGVkTWF0ZXJpYWwpIHJldHVybjtcbiAgICBjb25zdCBtYXQgPSBnZXRNYXRlcmlhbEJ5SWQoc3RhdGUuc2VsZWN0ZWRNYXRlcmlhbCk7XG4gICAgaWYgKCFtYXQpIHJldHVybjtcblxuICAgIGNvbnN0IHN0cmVuZ3RoID0gc3RhdGUuc2xpZGVycy50ZW5zaWxlIC8gMTAwO1xuICAgIGNvbnN0IHRvdWdobmVzcyA9IHN0YXRlLnNsaWRlcnMudG91Z2huZXNzIC8gMTAwO1xuXG4gICAgLy8gQ3VydmUgd2lkdGggcmVwcmVzZW50cyBzdHJhaW4gKHN0cmV0Y2gvdG91Z2huZXNzKSwgaGVpZ2h0IHJlcHJlc2VudHMgc3RyZXNzICh0ZW5zaWxlIHN0cmVuZ3RoKVxuICAgIGNvbnN0IG1heFcgPSB3IC0gMzQ7XG4gICAgY29uc3QgbWF4SCA9IGggLSAyMDtcbiAgICBjb25zdCBlbmRYID0gMTQgKyBNYXRoLm1heCgxOCwgbWF4VyAqIChtYXQuYnJpdHRsZSA/IDAuMTggOiAwLjM1ICsgdG91Z2huZXNzICogMC42MikpO1xuICAgIGNvbnN0IHBlYWtZID0gaCAtIDEwIC0gTWF0aC5tYXgoOCwgbWF4SCAqIHN0cmVuZ3RoKTtcblxuICAgIC8vIEFyZWEgdW5kZXIgY3VydmUgPSBUb3VnaG5lc3MhXG4gICAgY3R4LmZpbGxTdHlsZSA9IG1hdC5icml0dGxlID8gJ3JnYmEoMjU1LCA4NSwgMTAyLCAwLjIyKScgOiAncmdiYSg1NiwgMjE3LCAyNTUsIDAuMjIpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygxNCwgaCAtIDEwKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNCArIChlbmRYIC0gMTQpICogMC4zNSwgcGVha1ksIGVuZFgsIHBlYWtZICsgKG1hdC5icml0dGxlID8gMCA6IDQpKTtcbiAgICBjdHgubGluZVRvKGVuZFgsIGggLSAxMCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDdXJ2ZSBzdHJva2VcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBtYXQuYnJpdHRsZSA/ICcjZmY2YjdhJyA6ICcjMzhkOWZmJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygxNCwgaCAtIDEwKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNCArIChlbmRYIC0gMTQpICogMC4zNSwgcGVha1ksIGVuZFgsIHBlYWtZICsgKG1hdC5icml0dGxlID8gMCA6IDQpKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBGcmFjdHVyZSBkb3RcbiAgICBjdHguZmlsbFN0eWxlID0gbWF0LmJyaXR0bGUgPyAnI2ZmNTU2NicgOiAnIzM4ZTU5ZCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZW5kWCwgcGVha1kgKyAobWF0LmJyaXR0bGUgPyAwIDogNCksIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgcHVibGljIHNob3dNb2RhbChvcHRzOiB7XG4gICAga2lja2VyOiBzdHJpbmc7XG4gICAgdGl0bGU6IHN0cmluZztcbiAgICBib2R5SHRtbDogc3RyaW5nO1xuICAgIGZhY3RIdG1sPzogc3RyaW5nO1xuICAgIGJ1dHRvbnM6IHsgbGFiZWw6IHN0cmluZzsgcHJpbWFyeT86IGJvb2xlYW47IG9uQ2xpY2s6ICgpID0+IHZvaWQgfVtdO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEtpY2tlci50ZXh0Q29udGVudCA9IG9wdHMua2lja2VyO1xuICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IG9wdHMudGl0bGU7XG4gICAgdGhpcy5tb2RhbEJvZHkuaW5uZXJIVE1MID1cbiAgICAgIG9wdHMuYm9keUh0bWwgKyAob3B0cy5mYWN0SHRtbCA/IGA8ZGl2IGNsYXNzPVwibW9kYWwtZmFjdFwiPiR7b3B0cy5mYWN0SHRtbH08L2Rpdj5gIDogJycpO1xuXG4gICAgdGhpcy5tb2RhbEFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5tb2RhbFByaW1hcnlBY3Rpb24gPSBudWxsO1xuXG4gICAgb3B0cy5idXR0b25zLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBiLnByaW1hcnkgPyAnYnRuLXByaW1hcnknIDogJ2J0bi1zZWNvbmRhcnknO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYi5sYWJlbDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYi5vbkNsaWNrKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMubW9kYWxBY3Rpb25zLmFwcGVuZChidG4pO1xuICAgICAgaWYgKGIucHJpbWFyeSkge1xuICAgICAgICB0aGlzLm1vZGFsUHJpbWFyeUFjdGlvbiA9IGIub25DbGljaztcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsUHJpbWFyeUFjdGlvbiA9IG51bGw7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdFBvcHVwKGNvbmNlcHQ6IENvbmNlcHREZWYsIG9uQ2xvc2U6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNob3dNb2RhbCh7XG4gICAgICBraWNrZXI6IGNvbmNlcHQua2lja2VyLFxuICAgICAgdGl0bGU6IGNvbmNlcHQudGl0bGUsXG4gICAgICBib2R5SHRtbDogYDxwPiR7Y29uY2VwdC5ib2R5fTwvcD5gLFxuICAgICAgZmFjdEh0bWw6IGNvbmNlcHQuZmFjdCxcbiAgICAgIGJ1dHRvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGxhYmVsOiAnR290IEl0IScsXG4gICAgICAgICAgcHJpbWFyeTogdHJ1ZSxcbiAgICAgICAgICBvbkNsaWNrOiAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgICAgIG9uQ2xvc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIF1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGVzdFJlc3VsdE1vZGFsKFxuICAgIHJlc3VsdDogQWN0aXZlVGVzdFJlc3VsdCxcbiAgICBpc0ZpbmFsTWlzc2lvbjogYm9vbGVhbixcbiAgICBsb3dDcmVkaXRzOiBib29sZWFuLFxuICAgIG9uUmV0cnk6ICgpID0+IHZvaWRcbiAgKTogdm9pZCB7XG4gICAgaWYgKHJlc3VsdC5wYXNzZWQpIHtcbiAgICAgIGNvbnN0IGJ0bnMgPSBpc0ZpbmFsTWlzc2lvblxuICAgICAgICA/IFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgbGFiZWw6ICdQbGF5IEFnYWluJyxcbiAgICAgICAgICAgICAgcHJpbWFyeTogdHJ1ZSxcbiAgICAgICAgICAgICAgb25DbGljazogKCkgPT4ge1xuICAgICAgICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgICAgICAgIHRoaXMuY2Iub25SZXN0YXJ0Q2FtcGFpZ24oKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIF1cbiAgICAgICAgOiBbXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIGxhYmVsOiAnTmV4dCBNaXNzaW9uIFx1MjE5MicsXG4gICAgICAgICAgICAgIHByaW1hcnk6IHRydWUsXG4gICAgICAgICAgICAgIG9uQ2xpY2s6ICgpID0+IHtcbiAgICAgICAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgICAgICAgICB0aGlzLmNiLm9uTmV4dE1pc3Npb24oKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIF07XG5cbiAgICAgIHRoaXMuc2hvd01vZGFsKHtcbiAgICAgICAga2lja2VyOiBpc0ZpbmFsTWlzc2lvbiA/ICdBbGwgTWlzc2lvbnMgQ29tcGxldGUhJyA6ICdTdHJlc3MgVGVzdCBQYXNzZWQhJyxcbiAgICAgICAgdGl0bGU6IHJlc3VsdC5yZWFzb25UaXRsZSxcbiAgICAgICAgYm9keUh0bWw6IGA8cD4ke3Jlc3VsdC5yZWFzb25Cb2R5fTwvcD48cCBzdHlsZT1cImNvbG9yOiMzOGU1OWQ7Zm9udC13ZWlnaHQ6NzAwO1wiPiske3Jlc3VsdC5wb2ludHNFYXJuZWR9IExhYiBTY29yZSBFYXJuZWQhPC9wPmAsXG4gICAgICAgIGZhY3RIdG1sOiByZXN1bHQuc2NpZW5jZU5vdGUsXG4gICAgICAgIGJ1dHRvbnM6IGJ0bnNcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBidG5zOiB7IGxhYmVsOiBzdHJpbmc7IHByaW1hcnk/OiBib29sZWFuOyBvbkNsaWNrOiAoKSA9PiB2b2lkIH1bXSA9IFtcbiAgICAgICAge1xuICAgICAgICAgIGxhYmVsOiAnQWRqdXN0ICYgUmV0cnknLFxuICAgICAgICAgIHByaW1hcnk6IHRydWUsXG4gICAgICAgICAgb25DbGljazogKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgICAgICBvblJldHJ5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICBdO1xuICAgICAgaWYgKGxvd0NyZWRpdHMpIHtcbiAgICAgICAgYnRucy51bnNoaWZ0KHtcbiAgICAgICAgICBsYWJlbDogJ1JlZnVuZCBNaXNzaW9uIENyZWRpdHMnLFxuICAgICAgICAgIHByaW1hcnk6IGZhbHNlLFxuICAgICAgICAgIG9uQ2xpY2s6ICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgICAgdGhpcy5jYi5vblJlc2V0TWlzc2lvbkNyZWRpdHMoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5zaG93TW9kYWwoe1xuICAgICAgICBraWNrZXI6ICdTdHJlc3MgVGVzdCBGYWlsZWQgXHUyMDE0IExlYXJuICYgSXRlcmF0ZScsXG4gICAgICAgIHRpdGxlOiByZXN1bHQucmVhc29uVGl0bGUsXG4gICAgICAgIGJvZHlIdG1sOiBgPHA+JHtyZXN1bHQucmVhc29uQm9keX08L3A+YCxcbiAgICAgICAgZmFjdEh0bWw6IHJlc3VsdC5zY2llbmNlTm90ZSxcbiAgICAgICAgYnV0dG9uczogYnRuc1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dHbG9zc2FyeU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGl0ZW1zSHRtbCA9IE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpXG4gICAgICAubWFwKFxuICAgICAgICAoYykgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgIDxzdHJvbmc+JHtjLnRpdGxlfTwvc3Ryb25nPlxuICAgICAgICAgIDxkaXY+JHtjLmJvZHl9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5zaG93TW9kYWwoe1xuICAgICAga2lja2VyOiAnS1x1MjAxMzEyIE1hdGVyaWFscyBTY2llbmNlIFJlZmVyZW5jZScsXG4gICAgICB0aXRsZTogJ0xhYiBDb25jZXB0IEd1aWRlJyxcbiAgICAgIGJvZHlIdG1sOiBpdGVtc0h0bWwsXG4gICAgICBidXR0b25zOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBsYWJlbDogJ0JhY2sgdG8gTGFiJyxcbiAgICAgICAgICBwcmltYXJ5OiB0cnVlLFxuICAgICAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpXG4gICAgICAgIH1cbiAgICAgIF1cbiAgICB9KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENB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QyxDQUFDO0FBRUQsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLE9BQU8sV0FBVztBQUFBLE1BQ2xCLEtBQUssQ0FBQyxZQUFvQixXQUFXLElBQUksT0FBTztBQUFBLE1BQ2hELE9BQU8sTUFBTSxXQUFXLE1BQU07QUFBQSxNQUM5QixRQUFRLE1BQU0sV0FBVyxPQUFPO0FBQUEsTUFDaEMsVUFBVSxNQUFNLFdBQVcsU0FBUztBQUFBLE1BQ3BDLHFCQUFxQixDQUFDLE9BQW1CLFdBQVcsb0JBQW9CLEVBQUU7QUFBQSxNQUMxRSxXQUFXLENBQUMsTUFBbUIsVUFBa0IsV0FBVyxVQUFVLE1BQU0sS0FBSztBQUFBLE1BQ2pGLGVBQWUsTUFBTSxXQUFXLGNBQWM7QUFBQSxNQUM5QyxpQkFBaUIsTUFBTSxXQUFXLGdCQUFnQjtBQUFBLE1BQ2xELGNBQWMsTUFBTSxXQUFXLGFBQWE7QUFBQSxJQUM5QztBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
