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

  // ../tmp/pf-build-phaser-shim-FjlK8L/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-FjlK8L/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PAD_SLOTS = {
    prevention: [
      { nx: 0.27, ny: 0.24 },
      { nx: 0.21, ny: 0.26 },
      { nx: 0.33, ny: 0.26 },
      { nx: 0.24, ny: 0.31 },
      { nx: 0.3, ny: 0.31 }
    ],
    scrubber: [
      { nx: 0.73, ny: 0.23 },
      { nx: 0.67, ny: 0.28 },
      { nx: 0.79, ny: 0.28 }
    ],
    weathering: [
      { nx: 0.27, ny: 0.68 },
      { nx: 0.21, ny: 0.74 },
      { nx: 0.33, ny: 0.74 }
    ],
    dac: [
      { nx: 0.73, ny: 0.68 },
      { nx: 0.67, ny: 0.74 },
      { nx: 0.79, ny: 0.74 },
      { nx: 0.73, ny: 0.79 }
    ],
    turbine: [
      { nx: 0.5, ny: 0.14 },
      { nx: 0.44, ny: 0.16 },
      { nx: 0.56, ny: 0.16 },
      { nx: 0.9, ny: 0.43 },
      { nx: 0.9, ny: 0.55 },
      { nx: 0.4, ny: 0.12 },
      { nx: 0.6, ny: 0.12 },
      { nx: 0.94, ny: 0.49 }
    ]
  };
  var SPRITE_KEYS = {
    turbine: "clean_turbine",
    prevention: "prevention_hub",
    scrubber: "scrubber_tower",
    weathering: "rock_weathering",
    dac: "dac_fan_array"
  };
  var LabScene = class extends import_phaser.default.Scene {
    sim;
    bg;
    worldLayer;
    fxGraphics;
    scaleGraphics;
    dirtyPlant;
    padSprites = {
      turbine: [],
      prevention: [],
      scrubber: [],
      weathering: [],
      dac: []
    };
    padLabels = [];
    scaleLeftText;
    scaleRightText;
    scaleStatusText;
    dirtyBadge;
    freezeBadge;
    bgRect = { x: 0, y: 0, w: 1280, h: 720, scale: 1 };
    currentBeamAngle = -0.26;
    targetBeamAngle = -0.26;
    animTime = 0;
    particles = [];
    particleEmitTimer = 0;
    resizeHandler;
    stateHandler;
    builtHandler;
    shortCircuitHandler;
    constructor() {
      super({ key: "LabScene" });
    }
    init(data) {
      if (data?.sim) {
        this.sim = data.sim;
      }
      this.padSprites = {
        turbine: [],
        prevention: [],
        scrubber: [],
        weathering: [],
        dac: []
      };
      this.padLabels = [];
      this.particles = [];
      this.currentBeamAngle = -0.26;
      this.targetBeamAngle = -0.26;
      this.animTime = 0;
    }
    preload() {
      this.load.image("lab_bg", "assets/backgrounds/lab_bg.png");
      this.load.image("dac_fan_array", "assets/sprites/dac_fan_array.png");
      this.load.image("clean_turbine", "assets/sprites/clean_turbine.png");
      this.load.image("prevention_hub", "assets/sprites/prevention_hub.png");
      this.load.image("scrubber_tower", "assets/sprites/scrubber_tower.png");
      this.load.image("rock_weathering", "assets/sprites/rock_weathering.png");
      this.load.image("dirty_coal_plant", "assets/sprites/dirty_coal_plant.png");
    }
    create() {
      if (!this.sim) {
        this.sim = this.registry.get("sim");
      }
      this.cameras.main.setBackgroundColor("#162c3d");
      this.bg = this.add.image(0, 0, "lab_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.worldLayer = this.add.container(0, 0).setDepth(5);
      this.fxGraphics = this.add.graphics().setDepth(15);
      this.scaleGraphics = this.add.graphics().setDepth(20);
      this.dirtyPlant = this.add.image(0, 0, "dirty_coal_plant").setOrigin(0.5, 0.6).setDepth(8);
      this.dirtyPlant.setAlpha(0.45);
      this.dirtyBadge = this.add.text(0, 0, "DIRTY BACKUP\n+18 Mt CO2!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#fff1f2",
        backgroundColor: "#be123c",
        padding: { x: 6, y: 3 },
        align: "center"
      }).setOrigin(0.5).setDepth(25).setVisible(false);
      this.freezeBadge = this.add.text(0, 0, "PERMIT FREEZE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#fef3c7",
        backgroundColor: "#b45309",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5).setDepth(25).setVisible(false);
      const zoneNames = [
        { label: "PREVENTION HUB", nx: 0.27, ny: 0.16, color: "#86efac" },
        { label: "SMOKESTACK SCRUBBERS", nx: 0.73, ny: 0.16, color: "#67e8f9" },
        { label: "ROCK WEATHERING", nx: 0.27, ny: 0.62, color: "#6ee7b7" },
        { label: "DAC FAN ARRAY (420 ppm)", nx: 0.73, ny: 0.62, color: "#2dd4bf" }
      ];
      for (const z of zoneNames) {
        const txt = this.add.text(0, 0, z.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          color: z.color,
          backgroundColor: "rgba(12, 26, 40, 0.78)",
          padding: { x: 7, y: 3 }
        }).setOrigin(0.5).setDepth(18);
        txt.setData("nx", z.nx);
        txt.setData("ny", z.ny);
        this.padLabels.push(txt);
      }
      this.scaleLeftText = this.add.text(0, 0, "100 Mt\nEMISSIONS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#fde68a",
        align: "center",
        stroke: "#0f172a",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(24);
      this.scaleRightText = this.add.text(0, 0, "0 Mt\nCUT / REMOVED", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#5eead4",
        align: "center",
        stroke: "#0f172a",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(24);
      this.scaleStatusText = this.add.text(0, 0, "NET CO2: +100 Mt/yr", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#ffffff",
        backgroundColor: "rgba(15, 28, 42, 0.88)",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5).setDepth(24);
      this.stateHandler = (snap) => this.syncWorldToState(snap);
      this.builtHandler = (id, count) => this.onUnitBuilt(id, count);
      this.shortCircuitHandler = () => this.onShortCircuitFlash();
      this.sim.on("stateChanged", this.stateHandler);
      this.sim.on("built", this.builtHandler);
      this.sim.on("shortCircuit", this.shortCircuitHandler);
      this.resizeHandler = (gameSize) => this.layoutWorld(gameSize.width, gameSize.height);
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.stateHandler) this.sim.off("stateChanged", this.stateHandler);
        if (this.builtHandler) this.sim.off("built", this.builtHandler);
        if (this.shortCircuitHandler) this.sim.off("shortCircuit", this.shortCircuitHandler);
      });
      this.layoutWorld(this.scale.width, this.scale.height);
      this.syncWorldToState(this.sim.getSnapshot());
    }
    toWorld(nx, ny) {
      return {
        x: this.bgRect.x + (nx - 0.5) * this.bgRect.w,
        y: this.bgRect.y + (ny - 0.5) * this.bgRect.h
      };
    }
    layoutWorld(width, height) {
      const isPortrait = height > width;
      const topPad = isPortrait ? 92 : 64;
      const bottomPad = isPortrait ? 186 : 164;
      const availH = Math.max(220, height - topPad - bottomPad);
      const imgW = 2048;
      const imgH = 1024;
      const centerX = width * 0.5;
      const centerY = topPad + availH * 0.5;
      const offsetY = Math.abs(centerY - height * 0.5);
      const minScaleW = width / imgW;
      const minScaleH = (height + offsetY * 2 + 8) / imgH;
      const bgScale = Math.max(minScaleW, minScaleH);
      this.bg.setPosition(centerX, centerY);
      this.bg.setScale(bgScale);
      const dispW = imgW * bgScale;
      const dispH = imgH * bgScale;
      this.bgRect = {
        x: centerX,
        y: centerY,
        w: dispW,
        h: dispH,
        scale: Math.min(width / 1280, height / 720)
      };
      const playScale = Math.max(0.55, Math.min(1.1, this.bgRect.scale));
      const dirtyPos = this.toWorld(0.11, 0.5);
      this.dirtyPlant.setPosition(dirtyPos.x, dirtyPos.y);
      this.dirtyPlant.setScale(Math.max(0.24, 0.36 * playScale));
      this.dirtyBadge.setPosition(dirtyPos.x, dirtyPos.y - 46 * playScale);
      const freezePos = this.toWorld(0.5, 0.14);
      this.freezeBadge.setPosition(freezePos.x, freezePos.y);
      for (const lbl of this.padLabels) {
        const p = this.toWorld(lbl.getData("nx"), lbl.getData("ny"));
        lbl.setPosition(p.x, p.y);
        lbl.setFontSize(Math.max(10, Math.round(12 * Math.min(1.05, playScale))));
      }
      this.repositionPadSprites();
    }
    repositionPadSprites() {
      const baseSpriteScale = Math.max(0.2, 0.34 * this.bgRect.scale);
      Object.keys(this.padSprites).forEach((id) => {
        const list = this.padSprites[id];
        const slots = PAD_SLOTS[id];
        list.forEach((spr, idx) => {
          const slot = slots[idx % slots.length];
          const pos = this.toWorld(slot.nx, slot.ny);
          spr.setPosition(pos.x, pos.y);
          spr.setScale(id === "turbine" ? baseSpriteScale * 0.95 : baseSpriteScale);
          spr.setDepth(6 + Math.round(slot.ny * 10));
        });
      });
    }
    syncWorldToState(snap) {
      Object.keys(this.padSprites).forEach((id) => {
        const targetCount = snap.counts[id];
        const list = this.padSprites[id];
        while (list.length < targetCount) {
          const spr = this.add.image(0, 0, SPRITE_KEYS[id]).setOrigin(0.5, 0.62);
          list.push(spr);
        }
        while (list.length > targetCount) {
          const removed = list.pop();
          removed?.destroy();
        }
      });
      this.repositionPadSprites();
      const shortActive = snap.shortCircuitTimer > 0;
      this.dirtyPlant.setAlpha(shortActive ? 1 : 0.42);
      if (shortActive) {
        this.dirtyPlant.setTint(16750950);
      } else {
        this.dirtyPlant.clearTint();
      }
      this.dirtyBadge.setVisible(shortActive);
      this.freezeBadge.setVisible(snap.permitFreezeTimer > 0);
      const clampedNet = import_phaser.default.Math.Clamp(snap.netCO2, -25, 100);
      this.targetBeamAngle = -(clampedNet / 100) * 0.28;
      const totalCutAndRemoval = Math.max(0, snap.baselineEmissions - snap.netCO2 + snap.dirtyBackupCO2);
      this.scaleLeftText.setText(`${snap.totalEmissions} Mt
EMISSIONS`);
      this.scaleRightText.setText(`${totalCutAndRemoval} Mt
CUT / REMOVED`);
      if (snap.netCO2 <= 0 && !shortActive) {
        this.scaleStatusText.setText(
          snap.netCO2 === 0 ? `NET ZERO! HOLD ${Math.max(0, 5 - snap.netZeroHoldSeconds).toFixed(1)}s` : `NET NEGATIVE (${snap.netCO2} Mt)!`
        );
        this.scaleStatusText.setBackgroundColor("rgba(6, 95, 70, 0.92)");
        this.scaleStatusText.setColor("#a7f3d0");
      } else if (shortActive) {
        this.scaleStatusText.setText(`GRID SHORT-CIRCUIT! +${snap.netCO2} Mt`);
        this.scaleStatusText.setBackgroundColor("rgba(159, 18, 57, 0.92)");
        this.scaleStatusText.setColor("#ffe4e6");
      } else {
        this.scaleStatusText.setText(`NET CO2: +${snap.netCO2} Mt/yr`);
        this.scaleStatusText.setBackgroundColor("rgba(15, 28, 42, 0.88)");
        this.scaleStatusText.setColor("#fde68a");
      }
    }
    onUnitBuilt(id, count) {
      const slots = PAD_SLOTS[id];
      const slot = slots[(count - 1) % slots.length];
      const pos = this.toWorld(slot.nx, slot.ny);
      const list = this.padSprites[id];
      const spr = list[list.length - 1];
      if (spr) {
        const targetScale = spr.scaleX;
        spr.setScale(targetScale * 0.35);
        this.tweens.add({
          targets: spr,
          scaleX: targetScale,
          scaleY: targetScale,
          duration: 280,
          ease: "Back.easeOut"
        });
      }
      const labelMap = {
        turbine: "+10 MW CLEAN",
        prevention: "-12 Mt CO2",
        scrubber: "-10 Mt CO2",
        weathering: "-4 Mt +6% TRUST",
        dac: "-5 Mt (10 MW!)"
      };
      this.spawnFloatingText(pos.x, pos.y - 24, labelMap[id], id === "dac" ? "#2dd4bf" : "#86efac");
    }
    onShortCircuitFlash() {
      this.cameras.main.shake(220, 5e-3);
      const pos = this.toWorld(0.09, 0.45);
      this.spawnFloatingText(pos.x, pos.y, "GRID OVERLOAD!", "#fda4af");
    }
    spawnFloatingText(x, y, message, color) {
      const t = this.add.text(x, y, message, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color,
        stroke: "#0f172a",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(30);
      this.tweens.add({
        targets: t,
        y: y - 42,
        alpha: 0,
        duration: 1100,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.animTime += dt;
      if (this.sim) {
        this.sim.step(dt);
      }
      this.currentBeamAngle += (this.targetBeamAngle - this.currentBeamAngle) * Math.min(1, dt * 6);
      const snap = this.sim.getSnapshot();
      this.drawWorldFX(snap, dt);
      this.drawBalanceScale(snap);
    }
    drawWorldFX(snap, dt) {
      const g = this.fxGraphics;
      g.clear();
      const center = this.toWorld(0.5, 0.49);
      const s = this.bgRect.scale;
      const turbineHub = this.toWorld(0.5, 0.16);
      const lineColor = snap.shortCircuitTimer > 0 ? 16007006 : 3003583;
      g.lineStyle(Math.max(2, 3 * s), lineColor, snap.shortCircuitTimer > 0 ? 0.65 : 0.35);
      g.beginPath();
      g.moveTo(turbineHub.x, turbineHub.y);
      g.lineTo(center.x, center.y);
      g.strokePath();
      const pulseT = this.animTime * (snap.shortCircuitTimer > 0 ? 2.4 : 0.9) % 1;
      const px = import_phaser.default.Math.Linear(turbineHub.x, center.x, pulseT);
      const py = import_phaser.default.Math.Linear(turbineHub.y, center.y, pulseT);
      g.fillStyle(snap.shortCircuitTimer > 0 ? 16622767 : 6220500, 0.9);
      g.fillCircle(px, py, Math.max(3, 5 * s));
      const dacPowered = snap.shortCircuitTimer <= 0;
      const fanSpeed = dacPowered ? 7.5 : 0.6;
      for (const dacSpr of this.padSprites.dac) {
        const r = Math.max(7, 13 * s);
        const offsets = [
          { dx: -14 * s, dy: -6 * s },
          { dx: 14 * s, dy: -6 * s }
        ];
        for (const off of offsets) {
          const fx = dacSpr.x + off.dx;
          const fy = dacSpr.y + off.dy;
          g.lineStyle(2, dacPowered ? 6220500 : 6583435, 0.85);
          for (let b = 0; b < 3; b++) {
            const ang = this.animTime * fanSpeed + b * Math.PI * 2 / 3;
            g.beginPath();
            g.moveTo(fx, fy);
            g.lineTo(fx + Math.cos(ang) * r, fy + Math.sin(ang) * r);
            g.strokePath();
          }
        }
      }
      for (const turb of this.padSprites.turbine) {
        const rx = turb.x - 2 * s;
        const ry = turb.y - 26 * s;
        const r = Math.max(8, 14 * s);
        g.lineStyle(2, 3718648, 0.75);
        for (let b = 0; b < 3; b++) {
          const ang = this.animTime * 4.2 + b * Math.PI * 2 / 3;
          g.beginPath();
          g.moveTo(rx, ry);
          g.lineTo(rx + Math.cos(ang) * r, ry + Math.sin(ang) * r);
          g.strokePath();
        }
      }
      this.particleEmitTimer += dt;
      if (this.particleEmitTimer >= 0.14 && this.particles.length < 48) {
        this.particleEmitTimer = 0;
        if (snap.shortCircuitTimer > 0) {
          const dp = this.toWorld(0.09, 0.44);
          this.particles.push({
            x: dp.x + (Math.random() - 0.5) * 18,
            y: dp.y,
            vx: (Math.random() - 0.5) * 14,
            vy: -26 - Math.random() * 14,
            life: 0,
            maxLife: 1.2,
            color: Math.random() > 0.3 ? 6583435 : 16096779,
            radius: Math.max(4, 7 * s)
          });
        }
        if (this.padSprites.dac.length > 0 && dacPowered) {
          const target = this.padSprites.dac[Math.floor(Math.random() * this.padSprites.dac.length)];
          const angle = Math.random() * Math.PI * 2;
          const dist = 36 * s;
          this.particles.push({
            x: target.x + Math.cos(angle) * dist,
            y: target.y + Math.sin(angle) * dist,
            vx: -Math.cos(angle) * 32 * s,
            vy: -Math.sin(angle) * 32 * s,
            life: 0,
            maxLife: 0.9,
            color: 3003583,
            radius: Math.max(2.5, 4 * s)
          });
        }
        if (this.padSprites.weathering.length > 0) {
          const w = this.padSprites.weathering[Math.floor(Math.random() * this.padSprites.weathering.length)];
          this.particles.push({
            x: w.x + (Math.random() - 0.5) * 34 * s,
            y: w.y + (Math.random() - 0.5) * 20 * s,
            vx: 0,
            vy: -14 * s,
            life: 0,
            maxLife: 1,
            color: 7268279,
            radius: Math.max(2, 3.5 * s)
          });
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        g.fillStyle(p.color, alpha * 0.85);
        g.fillCircle(p.x, p.y, p.radius);
      }
    }
    drawBalanceScale(snap) {
      const g = this.scaleGraphics;
      g.clear();
      const center = this.toWorld(0.5, 0.5);
      const s = Math.max(0.52, Math.min(1.15, this.bgRect.scale));
      const beamHalf = 112 * s;
      const pivotY = center.y - 6 * s;
      const isNetZero = snap.netCO2 <= 0 && snap.shortCircuitTimer <= 0;
      const ringColor = isNetZero ? 2278750 : snap.shortCircuitTimer > 0 ? 16007006 : 1357990;
      g.lineStyle(3 * s, ringColor, 0.55);
      g.strokeEllipse(center.x, center.y + 18 * s, 260 * s, 96 * s);
      g.fillStyle(990250, 0.94);
      g.fillRoundedRect(center.x - 42 * s, pivotY + 34 * s, 84 * s, 18 * s, 7 * s);
      g.lineStyle(2, 3003583, 0.8);
      g.strokeRoundedRect(center.x - 42 * s, pivotY + 34 * s, 84 * s, 18 * s, 7 * s);
      g.fillStyle(1981010, 1);
      g.beginPath();
      g.moveTo(center.x, pivotY - 4 * s);
      g.lineTo(center.x - 24 * s, pivotY + 36 * s);
      g.lineTo(center.x + 24 * s, pivotY + 36 * s);
      g.closePath();
      g.fillPath();
      g.lineStyle(2, 6220500, 0.9);
      g.strokePath();
      const cos = Math.cos(this.currentBeamAngle);
      const sin = Math.sin(this.currentBeamAngle);
      const leftX = center.x - cos * beamHalf;
      const leftY = pivotY - sin * beamHalf;
      const rightX = center.x + cos * beamHalf;
      const rightY = pivotY + sin * beamHalf;
      g.lineStyle(7 * s, 990250, 0.95);
      g.beginPath();
      g.moveTo(leftX, leftY);
      g.lineTo(rightX, rightY);
      g.strokePath();
      g.lineStyle(4 * s, isNetZero ? 4906624 : 3003583, 1);
      g.beginPath();
      g.moveTo(leftX, leftY);
      g.lineTo(rightX, rightY);
      g.strokePath();
      g.fillStyle(isNetZero ? 2278750 : 1357990, 1);
      g.fillCircle(center.x, pivotY, 10 * s);
      g.lineStyle(2, 16777215, 0.9);
      g.strokeCircle(center.x, pivotY, 10 * s);
      const panDrop = 34 * s;
      const panW = 74 * s;
      g.lineStyle(2, 16498468, 0.85);
      g.beginPath();
      g.moveTo(leftX, leftY);
      g.lineTo(leftX - panW * 0.35, leftY + panDrop);
      g.moveTo(leftX, leftY);
      g.lineTo(leftX + panW * 0.35, leftY + panDrop);
      g.strokePath();
      g.fillStyle(snap.shortCircuitTimer > 0 ? 10424889 : 7877903, 0.92);
      g.fillRoundedRect(leftX - panW * 0.5, leftY + panDrop, panW, 14 * s, 6 * s);
      g.lineStyle(2, 16498468, 0.95);
      g.strokeRoundedRect(leftX - panW * 0.5, leftY + panDrop, panW, 14 * s, 6 * s);
      const emissionBalls = Math.min(6, Math.ceil(snap.totalEmissions / 20));
      for (let i = 0; i < emissionBalls; i++) {
        const bx = leftX + (i % 3 - 1) * 16 * s;
        const by = leftY + panDrop - 7 * s - Math.floor(i / 3) * 12 * s;
        g.fillStyle(snap.shortCircuitTimer > 0 ? 16007006 : 16096779, 0.9);
        g.fillCircle(bx, by, 6 * s);
      }
      g.lineStyle(2, 3003583, 0.85);
      g.beginPath();
      g.moveTo(rightX, rightY);
      g.lineTo(rightX - panW * 0.35, rightY + panDrop);
      g.moveTo(rightX, rightY);
      g.lineTo(rightX + panW * 0.35, rightY + panDrop);
      g.strokePath();
      g.fillStyle(413243, 0.92);
      g.fillRoundedRect(rightX - panW * 0.5, rightY + panDrop, panW, 14 * s, 6 * s);
      g.lineStyle(2, 3003583, 0.95);
      g.strokeRoundedRect(rightX - panW * 0.5, rightY + panDrop, panW, 14 * s, 6 * s);
      const cutTotal = Math.max(0, snap.baselineEmissions - snap.netCO2 + snap.dirtyBackupCO2);
      const cleanBalls = Math.min(6, Math.ceil(cutTotal / 20));
      for (let i = 0; i < cleanBalls; i++) {
        const bx = rightX + (i % 3 - 1) * 16 * s;
        const by = rightY + panDrop - 7 * s - Math.floor(i / 3) * 12 * s;
        g.fillStyle(3003583, 0.92);
        g.fillCircle(bx, by, 6 * s);
      }
      this.scaleLeftText.setPosition(leftX, leftY + panDrop + 30 * s);
      this.scaleRightText.setPosition(rightX, rightY + panDrop + 30 * s);
      this.scaleStatusText.setPosition(center.x, pivotY - 38 * s);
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
  var LabAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.55,
        muteStorageKey: "carbon_balance_lab_muted",
        defaultSfxMinGapMs: 50
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_lab.mp3",
        build: "assets/audio/sfx_build.wav",
        fan: "assets/audio/sfx_fan_hum.wav",
        balance: "assets/audio/sfx_balance.wav",
        short_circuit: "assets/audio/sfx_short_circuit.wav",
        permit_freeze: "assets/audio/sfx_permit_freeze.wav",
        popup: "assets/audio/sfx_popup.wav",
        refund: "assets/audio/sfx_refund.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    playBuild(isFan = false) {
      this.audio.playSfx("build", { volume: 0.6, jitter: 0.05 });
      if (isFan) {
        this.audio.playSfx("fan", { volume: 0.42, jitter: 0.04 });
      }
    }
    playRefund() {
      this.audio.playSfx("refund", { volume: 0.5 });
    }
    playBalance() {
      this.audio.playSfx("balance", { volume: 0.6 });
    }
    playShortCircuit() {
      this.audio.playSfx("short_circuit", { volume: 0.68 });
    }
    playPermitFreeze() {
      this.audio.playSfx("permit_freeze", { volume: 0.62 });
    }
    playPopup() {
      this.audio.playSfx("popup", { volume: 0.48 });
    }
    playVictory() {
      this.audio.playSfx("victory", { volume: 0.72 });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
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

  // src/config/climateData.ts
  var BUILDABLES = [
    {
      id: "turbine",
      name: "Clean Energy Fan",
      shortName: "Clean Power",
      tagline: "Wind + solar micro-grid (+10 MW)",
      buildCost: 25,
      costPerTon: 0,
      energyMW: -10,
      co2Reduction: 0,
      category: "power",
      maxUnits: 8,
      trustBonusOnBuild: 1,
      barColor: "#38bdf8",
      costBarPct: 12,
      energyBarPct: 10
    },
    {
      id: "prevention",
      name: "Emissions Prevention",
      shortName: "Prevent CO2",
      tagline: "Clean grid & heat pumps (-12 Mt)",
      buildCost: 20,
      costPerTon: 30,
      energyMW: 0.5,
      co2Reduction: 12,
      category: "prevent",
      maxUnits: 5,
      trustBonusOnBuild: 4,
      barColor: "#22c55e",
      costBarPct: 10,
      energyBarPct: 6
    },
    {
      id: "scrubber",
      name: "Point-Source Scrubber",
      shortName: "Smokestack",
      tagline: "Captures 12% flue CO2 (-10 Mt)",
      buildCost: 35,
      costPerTon: 85,
      energyMW: 1.5,
      co2Reduction: 10,
      category: "point",
      maxUnits: 3,
      trustBonusOnBuild: 2,
      barColor: "#06b6d4",
      costBarPct: 24,
      energyBarPct: 18
    },
    {
      id: "weathering",
      name: "Rock Weathering",
      shortName: "Basalt Soil",
      tagline: "Crushed basalt locks CO2 (-4 Mt)",
      buildCost: 40,
      costPerTon: 120,
      energyMW: 0.5,
      co2Reduction: 4,
      category: "removal",
      maxUnits: 3,
      trustBonusOnBuild: 6,
      barColor: "#10b981",
      costBarPct: 34,
      energyBarPct: 10,
      unlockRequirement: "Build 2 Prevention or Scrubber units to unlock"
    },
    {
      id: "dac",
      name: "Direct Air Capture",
      shortName: "DAC Fan Array",
      tagline: "420 ppm thin air (-5 Mt, 10 MW!)",
      buildCost: 65,
      costPerTon: 450,
      energyMW: 10,
      co2Reduction: 5,
      category: "removal",
      maxUnits: 4,
      trustBonusOnBuild: 0,
      barColor: "#f43f5e",
      costBarPct: 100,
      energyBarPct: 100
    }
  ];
  var BUILDABLE_MAP = Object.fromEntries(
    BUILDABLES.map((b) => [b.id, b])
  );
  var TUTORIAL_STEPS = [
    {
      index: 0,
      title: "Welcome to Carbon Balance Lab!",
      body: "Look at the central Balance Scale. The left side holds CO2 Emissions (100 Mt/yr). Your goal is to balance the scale to Net Zero (0 Mt) before Year 2050!"
    },
    {
      index: 1,
      title: "Compare Thermodynamic Cost Bars",
      body: "Each card below shows $/ton CO2 and MW Energy. Stopping CO2 at the source costs ~$30/ton, while Direct Air Capture (pulling 420 ppm from thin air) costs ~$450/ton and 20x more energy!"
    },
    {
      index: 2,
      title: "Step 1: Prevent Bulk Emissions First",
      body: "Smart climate engineers always cut cheap, easy emissions first. Try building your first Emissions Prevention hub now!",
      highlightCard: "prevention",
      waitForBuild: "prevention",
      actionHint: 'Tap "Build $20M" on Emissions Prevention below.'
    },
    {
      index: 3,
      title: "Step 2: Power Your Clean Grid",
      body: "Every capture machine needs Clean Energy (MW). If demand exceeds clean supply, the grid short-circuits and buys dirty coal backup! Build a Clean Energy Fan to grow your surplus.",
      highlightCard: "turbine",
      waitForBuild: "turbine",
      actionHint: 'Tap "Build $25M" on Clean Energy Fan below.'
    },
    {
      index: 4,
      title: "You Are Ready to Lead!",
      body: "Use Prevention & Smokestack Scrubbers for the first 90% of emissions, unlock Rock Weathering, and save the turquoise Direct Air Capture fans for the stubborn final 10% residual CO2!"
    }
  ];
  var CONCEPT_POPUPS = {
    first_scrubber: {
      id: "first_scrubber",
      kicker: "New System Active",
      title: "Point-Source Smokestack Capture",
      body: "Industrial exhaust contains about 10-15% CO2\u2014more than 250 times more concentrated than open air! Capturing it right at the smokestack takes much less energy than fishing it back out of the sky.",
      callout: 'Plain-English Tip: "Point-Source" means catching pollution at a single pipe or chimney before it spreads into the atmosphere.',
      tone: "info"
    },
    unlock_weathering: {
      id: "unlock_weathering",
      kicker: "Research Unlocked!",
      title: "Enhanced Rock Weathering",
      body: "Spreading finely crushed volcanic basalt rock on farmland speeds up a natural geological reaction that turns atmospheric CO2 into stable minerals\u2014while helping crops grow!",
      callout: "Co-Benefit: Rock Weathering uses very little electricity and boosts Community Trust (+6%) by improving local soil health.",
      tone: "good"
    },
    residual_zone: {
      id: "residual_zone",
      kicker: "Final 10% Milestone!",
      title: "Time for Residual Cleanup (DAC)",
      body: 'Great engineering! You have cleared all preventable and smokestack emissions. Only 10 Mt of "Residual Emissions" (from planes, shipping, and agriculture) remain.',
      callout: "This is the exact job Direct Air Capture (DAC) was built for! Power your turquoise DAC fans with surplus Clean Energy to reach Net Zero.",
      tone: "good"
    },
    first_short_circuit: {
      id: "first_short_circuit",
      kicker: "Grid Overload Alert!",
      title: "Grid Short-Circuit & Dirty Backup",
      body: "Your capture machines demanded more electricity (MW) than your Clean Energy Fans could supply! The grid short-circuited and automatically switched on a Dirty Coal Backup generator.",
      callout: "Recovery: Build more Clean Energy Fans (+10 MW) or remove (-) a power-hungry DAC fan so clean power stays ahead of demand.",
      tone: "danger"
    },
    first_permit_freeze: {
      id: "first_permit_freeze",
      kicker: "Community Action!",
      title: "Permit Freeze on New Turbines",
      body: "Community Trust dropped below 35%! Local residents paused new construction permits for Clean Energy Fans until they see responsible climate choices.",
      callout: "How to Rebuild Trust: Avoid dirty backup power, build Emissions Prevention or Rock Weathering, and wait a few seconds for trust to recover above 45%.",
      tone: "warn"
    },
    early_dac_warning: {
      id: "early_dac_warning",
      kicker: "Thermodynamic Reality Check!",
      title: "Why Not Use DAC for Everything?",
      body: "Open air is only 0.04% CO2 (420 parts per million). Pulling dilute CO2 out of thin air takes ~20x more energy per ton than preventing emissions at the source!",
      callout: "Community Pushback: Running expensive DAC fans while high-pollution sources remain unfixed lowers Community Trust. Cut bulk emissions first!",
      tone: "warn"
    }
  };
  var GLOSSARY_TERMS = [
    {
      term: "420 ppm (0.04% CO2)",
      definition: "Parts per million. Out of every 1,000,000 air molecules, only about 420 are CO2. That is why pulling CO2 from open air requires moving massive volumes of air through big fans."
    },
    {
      term: "Thermodynamic Cost",
      definition: "The minimum energy required by physics to separate mixed gases. Separating dilute CO2 from open air takes roughly 20x more energy than stopping it at a power plant."
    },
    {
      term: "Emissions Prevention",
      definition: "Stopping CO2 from being created in the first place using clean electricity, heat pumps, and efficiency. Always the cheapest ($/ton) and fastest climate tool."
    },
    {
      term: "Point-Source Capture",
      definition: "Scrubbers mounted directly on factory smokestacks where CO2 is concentrated (~12%), making capture much easier than open air."
    },
    {
      term: "Enhanced Rock Weathering",
      definition: "Spreading crushed volcanic rock (basalt) on fields so rain and CO2 naturally react into safe limestone-like minerals while enriching soil."
    },
    {
      term: "Direct Air Capture (DAC)",
      definition: "Turquoise fan arrays that pull ambient air across chemical filters to remove CO2. Vital for cleaning up the last 5-10% residual emissions\u2014only when powered by surplus clean energy."
    },
    {
      term: "Residual Emissions & Net Zero",
      definition: "The hardest-to-eliminate 5-10% of CO2 (like long-haul flights and farming). Net Zero happens when removals completely balance any remaining emissions."
    }
  ];

  // src/systems/simulation.ts
  var START_YEAR = 2026;
  var END_YEAR = 2050;
  var SECONDS_PER_YEAR = 7.5;
  var GRANT_INTERVAL_S = 10;
  var BASE_GRANT_M = 45;
  var BASELINE_EMISSIONS = 100;
  var RESIDUAL_FLOOR = 10;
  var BASE_CLEAN_SUPPLY_MW = 18;
  var NET_ZERO_HOLD_TARGET = 5;
  var ClimateSimulation = class extends eventemitter3_default {
    screen = "title";
    won = false;
    paused = false;
    elapsedSeconds = 0;
    budget = 320;
    grantTimer = 0;
    shortCircuitTimer = 0;
    shortCircuitCount = 0;
    permitFreezeTimer = 0;
    permitFreezeCount = 0;
    communityTrust = 75;
    netZeroHoldSeconds = 0;
    wasNetZero = false;
    weatheringUnlocked = false;
    greenwashWarning = false;
    counts = {
      turbine: 1,
      prevention: 0,
      scrubber: 0,
      weathering: 0,
      dac: 0
    };
    tutorialActive = false;
    tutorialStep = 0;
    activePopupId = null;
    seenPopups = /* @__PURE__ */ new Set();
    totalSpendOnCarbon = 0;
    totalTonsAddressed = 0;
    startNewGame(skipTutorial = false) {
      this.screen = "playing";
      this.won = false;
      this.paused = false;
      this.elapsedSeconds = 0;
      this.budget = 320;
      this.grantTimer = 0;
      this.shortCircuitTimer = 0;
      this.shortCircuitCount = 0;
      this.permitFreezeTimer = 0;
      this.permitFreezeCount = 0;
      this.communityTrust = 75;
      this.netZeroHoldSeconds = 0;
      this.wasNetZero = false;
      this.weatheringUnlocked = false;
      this.greenwashWarning = false;
      this.counts = {
        turbine: 1,
        prevention: 0,
        scrubber: 0,
        weathering: 0,
        dac: 0
      };
      this.tutorialActive = !skipTutorial;
      this.tutorialStep = 0;
      this.activePopupId = null;
      this.seenPopups.clear();
      this.totalSpendOnCarbon = 0;
      this.totalTonsAddressed = 0;
      this.emitState();
    }
    setPaused(p) {
      this.paused = p;
      this.emitState();
    }
    advanceTutorial() {
      if (!this.tutorialActive) return;
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep++;
      } else {
        this.tutorialActive = false;
      }
      this.emitState();
    }
    skipTutorial() {
      this.tutorialActive = false;
      this.emitState();
    }
    dismissPopup() {
      if (this.activePopupId) {
        this.activePopupId = null;
        this.emitState();
      }
    }
    triggerPopup(id) {
      if (this.seenPopups.has(id)) return;
      const popup = CONCEPT_POPUPS[id];
      if (!popup) return;
      this.seenPopups.add(id);
      this.activePopupId = id;
      this.emit("popup", popup);
      this.emitState();
    }
    canBuild(id) {
      if (this.screen !== "playing") return { ok: false, reason: "Not playing" };
      const cfg = BUILDABLE_MAP[id];
      if (!cfg) return { ok: false, reason: "Unknown" };
      if (id === "weathering" && !this.weatheringUnlocked) {
        return { ok: false, reason: "Locked" };
      }
      if (id === "turbine" && this.permitFreezeTimer > 0) {
        return { ok: false, reason: "Permit Freeze" };
      }
      if (this.counts[id] >= cfg.maxUnits) {
        return { ok: false, reason: "Max Built" };
      }
      if (this.budget < cfg.buildCost) {
        return { ok: false, reason: "Need $" + cfg.buildCost + "M" };
      }
      return { ok: true };
    }
    build(id) {
      const check = this.canBuild(id);
      if (!check.ok) return false;
      const cfg = BUILDABLE_MAP[id];
      this.budget -= cfg.buildCost;
      this.counts[id] += 1;
      if (cfg.trustBonusOnBuild > 0) {
        this.communityTrust = Math.min(100, this.communityTrust + cfg.trustBonusOnBuild);
      }
      if (cfg.co2Reduction > 0) {
        this.totalSpendOnCarbon += cfg.costPerTon * cfg.co2Reduction;
        this.totalTonsAddressed += cfg.co2Reduction;
      }
      this.emit("built", id, this.counts[id]);
      if (this.tutorialActive) {
        const step = TUTORIAL_STEPS[this.tutorialStep];
        if (step?.waitForBuild === id) {
          this.advanceTutorial();
        }
      }
      if (!this.weatheringUnlocked && this.counts.prevention + this.counts.scrubber >= 2) {
        this.weatheringUnlocked = true;
        this.triggerPopup("unlock_weathering");
      }
      if (id === "scrubber" && this.counts.scrubber === 1) {
        this.triggerPopup("first_scrubber");
      }
      const preventableLeft = this.getPreventableRemaining();
      if (id === "dac" && preventableLeft > 40) {
        this.communityTrust = Math.max(0, this.communityTrust - 12);
        this.triggerPopup("early_dac_warning");
      }
      if (preventableLeft <= 0 && !this.seenPopups.has("residual_zone")) {
        this.triggerPopup("residual_zone");
      }
      this.checkGridOverload();
      this.checkTrustPermitFreeze();
      this.emitState();
      return true;
    }
    refund(id) {
      if (this.screen !== "playing") return false;
      if (id === "turbine" && this.counts.turbine <= 0) return false;
      if (this.counts[id] <= 0) return false;
      const cfg = BUILDABLE_MAP[id];
      this.counts[id] -= 1;
      this.budget += Math.round(cfg.buildCost * 0.5);
      this.emit("refunded", id, this.counts[id]);
      this.checkGridOverload();
      this.emitState();
      return true;
    }
    getCleanSupplyMW() {
      const base = BASE_CLEAN_SUPPLY_MW + (this.counts.turbine - 1) * 10;
      return this.shortCircuitTimer > 0 ? Math.round(base * 0.75) : base;
    }
    getPowerDemandMW() {
      return this.counts.prevention * BUILDABLE_MAP.prevention.energyMW + this.counts.scrubber * BUILDABLE_MAP.scrubber.energyMW + this.counts.weathering * BUILDABLE_MAP.weathering.energyMW + this.counts.dac * BUILDABLE_MAP.dac.energyMW;
    }
    getPreventableRemaining() {
      const prevented = this.counts.prevention * BUILDABLE_MAP.prevention.co2Reduction + this.counts.scrubber * BUILDABLE_MAP.scrubber.co2Reduction;
      return Math.max(0, BASELINE_EMISSIONS - RESIDUAL_FLOOR - prevented);
    }
    checkGridOverload() {
      const rawSupply = BASE_CLEAN_SUPPLY_MW + (this.counts.turbine - 1) * 10;
      const demand = this.getPowerDemandMW();
      if (demand > rawSupply && this.shortCircuitTimer <= 0) {
        this.shortCircuitTimer = 8;
        this.shortCircuitCount += 1;
        this.communityTrust = Math.max(0, this.communityTrust - 16);
        this.emit("shortCircuit");
        this.triggerPopup("first_short_circuit");
      }
    }
    checkTrustPermitFreeze() {
      if (this.communityTrust < 35 && this.permitFreezeTimer <= 0) {
        this.permitFreezeTimer = 10;
        this.permitFreezeCount += 1;
        this.emit("permitFreeze");
        this.triggerPopup("first_permit_freeze");
      }
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.paused) return;
      if (this.activePopupId !== null) return;
      const dt = Math.min(Math.max(dtSeconds, 0), 0.25);
      this.elapsedSeconds += dt;
      this.grantTimer += dt;
      if (this.grantTimer >= GRANT_INTERVAL_S) {
        this.grantTimer -= GRANT_INTERVAL_S;
        const trustMultiplier = 0.75 + this.communityTrust / 100 * 0.5;
        this.budget += Math.round(BASE_GRANT_M * trustMultiplier);
      }
      if (this.shortCircuitTimer > 0) {
        this.shortCircuitTimer = Math.max(0, this.shortCircuitTimer - dt);
        if (this.shortCircuitTimer === 0) {
          this.checkGridOverload();
        }
      } else {
        this.checkGridOverload();
      }
      const preventableLeft = this.getPreventableRemaining();
      this.greenwashWarning = this.counts.dac > 0 && preventableLeft > 40;
      if (this.greenwashWarning) {
        this.communityTrust = Math.max(0, this.communityTrust - 2.2 * dt);
      } else if (this.shortCircuitTimer <= 0) {
        this.communityTrust = Math.min(100, this.communityTrust + 1.4 * dt);
      }
      if (this.permitFreezeTimer > 0) {
        this.permitFreezeTimer = Math.max(0, this.permitFreezeTimer - dt);
        if (this.communityTrust >= 48) {
          this.permitFreezeTimer = 0;
        }
      } else {
        this.checkTrustPermitFreeze();
      }
      const snap = this.getSnapshot();
      if (snap.netCO2 <= 0 && this.shortCircuitTimer <= 0) {
        if (!this.wasNetZero) {
          this.wasNetZero = true;
          this.emit("netZeroReached");
        }
        this.netZeroHoldSeconds += dt;
        if (this.netZeroHoldSeconds >= NET_ZERO_HOLD_TARGET) {
          this.screen = "gameover";
          this.won = true;
          const finalSnap = this.getSnapshot();
          this.emit("stateChanged", finalSnap);
          this.emit("ended", true, finalSnap);
          return;
        }
      } else {
        this.netZeroHoldSeconds = Math.max(0, this.netZeroHoldSeconds - dt * 1.5);
        if (snap.netCO2 > 0) this.wasNetZero = false;
      }
      if (snap.year >= END_YEAR) {
        this.screen = "gameover";
        this.won = snap.netCO2 <= 0 && this.shortCircuitTimer <= 0;
        const finalSnap = this.getSnapshot();
        this.emit("stateChanged", finalSnap);
        this.emit("ended", this.won, finalSnap);
        return;
      }
      this.emitState();
    }
    getSnapshot() {
      const preventableRemaining = this.getPreventableRemaining();
      const dirtyBackupCO2 = this.shortCircuitTimer > 0 ? 18 : 0;
      const totalEmissions = preventableRemaining + RESIDUAL_FLOOR + dirtyBackupCO2;
      const totalRemoval = this.counts.weathering * BUILDABLE_MAP.weathering.co2Reduction + this.counts.dac * BUILDABLE_MAP.dac.co2Reduction;
      const netCO2 = totalEmissions - totalRemoval;
      const cleanSupplyMW = this.getCleanSupplyMW();
      const powerDemandMW = Math.round(this.getPowerDemandMW() * 10) / 10;
      const year = Math.min(END_YEAR, START_YEAR + Math.floor(this.elapsedSeconds / SECONDS_PER_YEAR));
      const avgCostPerTon = this.totalTonsAddressed > 0 ? Math.round(this.totalSpendOnCarbon / this.totalTonsAddressed) : 0;
      const reducedTons = Math.max(0, BASELINE_EMISSIONS - netCO2);
      const efficiencyBonus = avgCostPerTon > 0 ? Math.max(0, 260 - avgCostPerTon) * 2 : 0;
      const score = Math.max(
        0,
        Math.round(
          reducedTons * 10 + this.communityTrust * 3 + efficiencyBonus - this.shortCircuitCount * 80 - this.permitFreezeCount * 60 + (this.won ? 500 : 0)
        )
      );
      return {
        screen: this.screen,
        won: this.won,
        score,
        lives: Math.max(0, Math.round(this.communityTrust)),
        year,
        elapsedSeconds: Math.round(this.elapsedSeconds * 10) / 10,
        budget: this.budget,
        grantProgress: this.grantTimer / GRANT_INTERVAL_S,
        cleanSupplyMW,
        powerDemandMW,
        shortCircuitTimer: Math.round(this.shortCircuitTimer * 10) / 10,
        dirtyBackupCO2,
        communityTrust: Math.round(this.communityTrust),
        permitFreezeTimer: Math.round(this.permitFreezeTimer * 10) / 10,
        greenwashWarning: this.greenwashWarning,
        baselineEmissions: BASELINE_EMISSIONS,
        residualFloor: RESIDUAL_FLOOR,
        totalEmissions,
        totalRemoval,
        netCO2,
        netZeroHoldSeconds: Math.round(this.netZeroHoldSeconds * 10) / 10,
        weatheringUnlocked: this.weatheringUnlocked,
        counts: { ...this.counts },
        avgCostPerTon,
        shortCircuitCount: this.shortCircuitCount,
        permitFreezeCount: this.permitFreezeCount,
        tutorialActive: this.tutorialActive,
        tutorialStep: this.tutorialStep,
        activePopupId: this.activePopupId,
        paused: this.paused,
        player: {
          budget: this.budget,
          trust: Math.round(this.communityTrust),
          netCO2
        }
      };
    }
    emitState() {
      this.emit("stateChanged", this.getSnapshot());
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    sim;
    audio;
    cards = /* @__PURE__ */ new Map();
    // DOM Elements
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    bottomDeck = document.getElementById("bottom-deck");
    statusBanner = document.getElementById("status-banner");
    chipNetCo2 = document.getElementById("chip-netco2");
    valNetCo2 = document.getElementById("val-netco2");
    lblPhase = document.getElementById("lbl-phase");
    chipPower = document.getElementById("chip-power");
    valPower = document.getElementById("val-power");
    lblPowerStatus = document.getElementById("lbl-power-status");
    barPower = document.getElementById("bar-power");
    valBudget = document.getElementById("val-budget");
    barGrant = document.getElementById("bar-grant");
    chipTrust = document.getElementById("chip-trust");
    valTrust = document.getElementById("val-trust");
    lblTrustStatus = document.getElementById("lbl-trust-status");
    barTrust = document.getElementById("bar-trust");
    valYear = document.getElementById("val-year");
    btnMute = document.getElementById("btn-mute");
    btnVocab = document.getElementById("btn-vocab");
    // Tutorial
    tutCard = document.getElementById("tutorial-card");
    tutStepBadge = document.getElementById("tut-step-badge");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutHint = document.getElementById("tut-action-hint");
    btnTutNext = document.getElementById("btn-tut-next");
    btnTutSkip = document.getElementById("btn-tut-skip");
    // Concept Modal
    conceptModal = document.getElementById("concept-modal");
    conceptBox = document.getElementById("concept-box");
    conceptKicker = document.getElementById("concept-kicker");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptCallout = document.getElementById("concept-callout");
    btnConceptOk = document.getElementById("btn-concept-ok");
    // Glossary Modal
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    // End Modal
    endModal = document.getElementById("end-modal");
    endBox = document.getElementById("end-box");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endSummary = document.getElementById("end-summary");
    endStats = document.getElementById("end-stats");
    endTakeaway = document.getElementById("end-takeaway");
    btnPlayAgain = document.getElementById("btn-play-again");
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.buildDeckCards();
      this.populateGlossary();
      this.bindEvents();
      this.updateMuteLabel();
    }
    buildDeckCards() {
      this.bottomDeck.innerHTML = "";
      for (const cfg of BUILDABLES) {
        const card = document.createElement("div");
        card.className = "method-card";
        card.dataset.id = cfg.id;
        const costText = cfg.id === "turbine" ? "Supply: +10 MW" : `$${cfg.costPerTon}/ton CO2`;
        const energyText = cfg.id === "turbine" ? "0 CO2 (Clean)" : `${cfg.energyMW} MW`;
        card.innerHTML = `
        <div class="method-head">
          <div class="method-name">${cfg.name}</div>
          <span class="method-count">0/${cfg.maxUnits}</span>
        </div>
        <div class="method-tag">${cfg.tagline}</div>
        <div class="thermo-bars">
          <div class="thermo-row">
            <div class="thermo-meta"><span>${cfg.id === "turbine" ? "Output" : "Cost/ton"}</span><span>${costText}</span></div>
            <div class="thermo-track"><div class="thermo-fill" style="width:${cfg.costBarPct}%;background:${cfg.barColor};"></div></div>
          </div>
          <div class="thermo-row">
            <div class="thermo-meta"><span>${cfg.id === "turbine" ? "Emissions" : "Energy"}</span><span>${energyText}</span></div>
            <div class="thermo-track"><div class="thermo-fill" style="width:${cfg.energyBarPct}%;background:${cfg.id === "dac" ? "#f43f5e" : "#38bdf8"};"></div></div>
          </div>
        </div>
        <div class="method-controls">
          <button class="build-btn" type="button">Build $${cfg.buildCost}M</button>
          <button class="refund-btn" type="button" title="Decommission (50% refund)">-</button>
        </div>
      `;
        const countEl = card.querySelector(".method-count");
        const tagEl = card.querySelector(".method-tag");
        const buildBtn = card.querySelector(".build-btn");
        const refundBtn = card.querySelector(".refund-btn");
        buildBtn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.sim.build(cfg.id);
        });
        refundBtn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.sim.refund(cfg.id);
        });
        this.bottomDeck.appendChild(card);
        this.cards.set(cfg.id, {
          root: card,
          count: countEl,
          buildBtn,
          refundBtn,
          tag: tagEl
        });
      }
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const item of GLOSSARY_TERMS) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `<div class="glossary-term">${item.term}</div><div class="glossary-def">${item.definition}</div>`;
        this.glossaryList.appendChild(div);
      }
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start-game");
      const quickStartBtn = document.getElementById("btn-quick-start");
      startBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPopup();
        this.startRun(false);
      });
      quickStartBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playBuild(false);
        this.startRun(true);
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPopup();
        this.sim.advanceTutorial();
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.sim.skipTutorial();
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.dismissPopup();
      });
      this.btnVocab.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPopup();
        this.sim.setPaused(true);
        this.glossaryModal.classList.remove("hidden");
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.glossaryModal.classList.add("hidden");
        this.sim.setPaused(false);
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playBuild(false);
        this.endModal.classList.add("hidden");
        this.startRun(true);
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startRun(false);
        } else if (e.key === "Escape") {
          if (!this.glossaryModal.classList.contains("hidden")) {
            this.glossaryModal.classList.add("hidden");
            this.sim.setPaused(false);
          } else if (this.sim.getSnapshot().activePopupId) {
            this.sim.dismissPopup();
          }
        }
      });
      this.sim.on("stateChanged", (snap) => this.render(snap));
      this.sim.on("built", (id) => this.audio.playBuild(id === "dac" || id === "turbine"));
      this.sim.on("refunded", () => this.audio.playRefund());
      this.sim.on("shortCircuit", () => this.audio.playShortCircuit());
      this.sim.on("permitFreeze", () => this.audio.playPermitFreeze());
      this.sim.on("netZeroReached", () => this.audio.playBalance());
      this.sim.on("popup", (popup) => {
        this.audio.playPopup();
        this.showConceptPopup(popup);
      });
      this.sim.on("ended", (won, snap) => {
        if (won) this.audio.playVictory();
        else this.audio.playPermitFreeze();
        this.showEndModal(won, snap);
      });
    }
    startRun(skipTutorial) {
      this.titleOverlay.classList.add("hidden");
      this.endModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.sim.startNewGame(skipTutorial);
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
    }
    showConceptPopup(popup) {
      this.conceptBox.className = "modal-box";
      if (popup.tone === "warn") this.conceptBox.classList.add("modal-warn");
      if (popup.tone === "danger") this.conceptBox.classList.add("modal-danger");
      if (popup.tone === "good") this.conceptBox.classList.add("modal-good");
      this.conceptKicker.textContent = popup.kicker;
      this.conceptTitle.textContent = popup.title;
      this.conceptBody.textContent = popup.body;
      this.conceptCallout.textContent = popup.callout;
      this.conceptModal.classList.remove("hidden");
    }
    showEndModal(won, snap) {
      this.endBox.className = won ? "modal-box modal-good" : "modal-box modal-warn";
      this.endKicker.textContent = won ? "Climate Goal Achieved!" : "2050 Climate Deadline Reached";
      this.endTitle.textContent = won ? "Net Zero Balanced!" : "Keep Refining Your Strategy";
      this.endSummary.textContent = won ? `Outstanding work, Engineer! You balanced the carbon fulcrum in Year ${snap.year} with clean renewable power and kept residual emissions under control.` : `Year 2050 arrived with ${snap.netCO2} Mt CO2/yr remaining. Try prioritizing low-cost Emissions Prevention and Smokestack Scrubbers before turning on energy-heavy Direct Air Capture.`;
      const costLabel = snap.avgCostPerTon > 0 ? `$${snap.avgCostPerTon}/t` : "--";
      this.endStats.innerHTML = `
      <div class="report-stat"><div class="report-stat-label">Final Score</div><div class="report-stat-val">${snap.score}</div></div>
      <div class="report-stat"><div class="report-stat-label">Avg Cost / Ton</div><div class="report-stat-val">${costLabel}</div></div>
      <div class="report-stat"><div class="report-stat-label">Community Trust</div><div class="report-stat-val">${snap.communityTrust}%</div></div>
      <div class="report-stat"><div class="report-stat-label">Grid Overloads</div><div class="report-stat-val">${snap.shortCircuitCount}</div></div>
    `;
      this.endTakeaway.textContent = "Key Takeaway: Pulling 420 ppm (0.04%) CO2 from thin air takes ~20x more energy than preventing emissions at the source\u2014making Direct Air Capture a vital cleanup tool for the final 5-10% residual emissions, never an excuse to keep burning fossil fuels.";
      this.endModal.classList.remove("hidden");
    }
    render(snap) {
      if (snap.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.uiRoot.classList.add("hidden");
        return;
      }
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      if (snap.activePopupId && CONCEPT_POPUPS[snap.activePopupId]) {
        if (this.conceptModal.classList.contains("hidden")) {
          this.showConceptPopup(CONCEPT_POPUPS[snap.activePopupId]);
        }
      } else {
        this.conceptModal.classList.add("hidden");
      }
      const netPrefix = snap.netCO2 > 0 ? "+" : "";
      this.valNetCo2.textContent = `${netPrefix}${snap.netCO2} Mt`;
      this.chipNetCo2.className = "stat-chip";
      if (snap.netCO2 <= 0 && snap.shortCircuitTimer <= 0) {
        this.chipNetCo2.classList.add("good");
        this.lblPhase.textContent = "Net Zero!";
      } else if (snap.totalEmissions <= snap.residualFloor + 1 && snap.shortCircuitTimer <= 0) {
        this.chipNetCo2.classList.add("warn");
        this.lblPhase.textContent = "Last 10%";
      } else {
        this.lblPhase.textContent = "Bulk Cut";
      }
      this.valPower.textContent = `${snap.powerDemandMW} / ${snap.cleanSupplyMW} MW`;
      const powerRatio = snap.cleanSupplyMW > 0 ? Math.min(100, snap.powerDemandMW / snap.cleanSupplyMW * 100) : 100;
      this.barPower.style.width = `${powerRatio}%`;
      this.chipPower.className = "stat-chip";
      if (snap.shortCircuitTimer > 0) {
        this.chipPower.classList.add("danger");
        this.lblPowerStatus.textContent = `SHORT ${snap.shortCircuitTimer.toFixed(0)}s`;
        this.barPower.style.background = "#f43f5e";
      } else if (powerRatio > 85) {
        this.chipPower.classList.add("warn");
        this.lblPowerStatus.textContent = "Tight";
        this.barPower.style.background = "#f59e0b";
      } else {
        this.lblPowerStatus.textContent = "Clean";
        this.barPower.style.background = "#2dd4bf";
      }
      this.valBudget.textContent = `$${snap.budget}M`;
      this.barGrant.style.width = `${Math.round(snap.grantProgress * 100)}%`;
      this.valTrust.textContent = `${snap.communityTrust}%`;
      this.barTrust.style.width = `${snap.communityTrust}%`;
      this.chipTrust.className = "stat-chip";
      if (snap.permitFreezeTimer > 0) {
        this.chipTrust.classList.add("warn");
        this.lblTrustStatus.textContent = `FREEZE ${snap.permitFreezeTimer.toFixed(0)}s`;
        this.barTrust.style.background = "#f59e0b";
      } else if (snap.communityTrust < 45) {
        this.chipTrust.classList.add("danger");
        this.lblTrustStatus.textContent = "Low";
        this.barTrust.style.background = "#f43f5e";
      } else {
        this.lblTrustStatus.textContent = "High";
        this.barTrust.style.background = "#22c55e";
      }
      this.valYear.textContent = `Year ${snap.year}`;
      if (snap.shortCircuitTimer > 0) {
        this.statusBanner.className = "alert-danger";
        this.statusBanner.textContent = `GRID SHORT-CIRCUIT (${snap.shortCircuitTimer.toFixed(1)}s): Dirty Coal Backup +18 Mt CO2! Add Clean Power or pause DAC.`;
      } else if (snap.permitFreezeTimer > 0) {
        this.statusBanner.className = "alert-warn";
        this.statusBanner.textContent = `PERMIT FREEZE (${snap.permitFreezeTimer.toFixed(1)}s): Low Trust pauses new Clean Energy Fans. Build Prevention or Rock Weathering!`;
      } else if (snap.greenwashWarning) {
        this.statusBanner.className = "alert-warn";
        this.statusBanner.textContent = `TRUST DROPPING: DAC is running while bulk emissions remain high! Cut source emissions first.`;
      } else if (snap.netCO2 <= 0) {
        const rem = Math.max(0, 5 - snap.netZeroHoldSeconds).toFixed(1);
        this.statusBanner.className = "alert-good";
        this.statusBanner.textContent = `NET ZERO BALANCED! Stabilizing atmospheric cleanup... (${rem}s)`;
      } else {
        this.statusBanner.className = "hidden";
      }
      const activeStep = snap.tutorialActive ? TUTORIAL_STEPS[snap.tutorialStep] : void 0;
      for (const cfg of BUILDABLES) {
        const refs = this.cards.get(cfg.id);
        if (!refs) continue;
        const count = snap.counts[cfg.id];
        refs.count.textContent = `${count}/${cfg.maxUnits}`;
        const check = this.sim.canBuild(cfg.id);
        refs.buildBtn.disabled = !check.ok;
        refs.refundBtn.disabled = count <= 0;
        if (cfg.id === "weathering" && !snap.weatheringUnlocked) {
          refs.root.classList.add("locked");
          refs.buildBtn.textContent = "Locked (2 Cuts)";
        } else {
          refs.root.classList.remove("locked");
          if (!check.ok && check.reason) {
            refs.buildBtn.textContent = check.reason;
          } else {
            refs.buildBtn.textContent = `Build $${cfg.buildCost}M`;
          }
        }
        if (activeStep?.highlightCard === cfg.id) {
          refs.root.classList.add("tutorial-highlight");
        } else {
          refs.root.classList.remove("tutorial-highlight");
        }
      }
      if (snap.tutorialActive && !snap.activePopupId && snap.screen === "playing") {
        const step = TUTORIAL_STEPS[snap.tutorialStep];
        this.tutStepBadge.textContent = `Step ${snap.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
        this.tutTitle.textContent = step.title;
        this.tutBody.textContent = step.body;
        if (step.actionHint) {
          this.tutHint.textContent = step.actionHint;
          this.tutHint.classList.remove("hidden");
        } else {
          this.tutHint.classList.add("hidden");
        }
        this.btnTutNext.textContent = snap.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Engineering!" : step.waitForBuild ? "Next Step" : "Next";
        this.tutCard.classList.remove("hidden");
      } else {
        this.tutCard.classList.add("hidden");
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const sim = new ClimateSimulation();
    const audio = new LabAudio();
    void audio.preload();
    const hud = new HudController(sim, audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#162c3d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [LabScene]
    });
    game.registry.set("sim", sim);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
          sim.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.setPaused(false);
        });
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
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      start(skipTutorial = false) {
        hud.startRun(skipTutorial);
      },
      build(id) {
        return sim.build(id);
      },
      refund(id) {
        return sim.refund(id);
      },
      dismissPopup() {
        sim.dismissPopup();
      },
      skipTutorial() {
        sim.skipTutorial();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUZqbEs4TC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpb01hbmFnZXIudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvY29uZmlnL2NsaW1hdGVEYXRhLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpL2h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExhYlNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTGFiU2NlbmUnO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL3N5c3RlbXMvYXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7IENsaW1hdGVTaW11bGF0aW9uIH0gZnJvbSAnLi9zeXN0ZW1zL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvaHVkQ29udHJvbGxlcic7XG5pbXBvcnQgdHlwZSB7IEJ1aWxkYWJsZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBDbGltYXRlU2ltdWxhdGlvbigpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIGF1ZGlvKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxNjJjM2QnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtMYWJTY2VuZV0sXG4gIH0pO1xuXG4gIGdhbWUucmVnaXN0cnkuc2V0KCdzaW0nLCBzaW0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzaW0uc2V0UGF1c2VkKHRydWUpO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIHNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBEZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGYtaW5zcGVjdCAvIHBmLXBsYXl0ZXN0XG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjEpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnQoc2tpcFR1dG9yaWFsID0gZmFsc2UpIHtcbiAgICAgIGh1ZC5zdGFydFJ1bihza2lwVHV0b3JpYWwpO1xuICAgIH0sXG4gICAgYnVpbGQoaWQ6IEJ1aWxkYWJsZUlkKSB7XG4gICAgICByZXR1cm4gc2ltLmJ1aWxkKGlkKTtcbiAgICB9LFxuICAgIHJlZnVuZChpZDogQnVpbGRhYmxlSWQpIHtcbiAgICAgIHJldHVybiBzaW0ucmVmdW5kKGlkKTtcbiAgICB9LFxuICAgIGRpc21pc3NQb3B1cCgpIHtcbiAgICAgIHNpbS5kaXNtaXNzUG9wdXAoKTtcbiAgICB9LFxuICAgIHNraXBUdXRvcmlhbCgpIHtcbiAgICAgIHNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IENsaW1hdGVTaW11bGF0aW9uIH0gZnJvbSAnLi4vc3lzdGVtcy9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgQnVpbGRhYmxlSWQsIFNpbVN0YXRlU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBQYWRTbG90IHtcbiAgbng6IG51bWJlcjsgLy8gbm9ybWFsaXplZCAwLi4xIG9uIGJhY2tncm91bmQgaW1hZ2VcbiAgbnk6IG51bWJlcjtcbn1cblxuY29uc3QgUEFEX1NMT1RTOiBSZWNvcmQ8QnVpbGRhYmxlSWQsIFBhZFNsb3RbXT4gPSB7XG4gIHByZXZlbnRpb246IFtcbiAgICB7IG54OiAwLjI3LCBueTogMC4yNCB9LFxuICAgIHsgbng6IDAuMjEsIG55OiAwLjI2IH0sXG4gICAgeyBueDogMC4zMywgbnk6IDAuMjYgfSxcbiAgICB7IG54OiAwLjI0LCBueTogMC4zMSB9LFxuICAgIHsgbng6IDAuMzAsIG55OiAwLjMxIH0sXG4gIF0sXG4gIHNjcnViYmVyOiBbXG4gICAgeyBueDogMC43Mywgbnk6IDAuMjMgfSxcbiAgICB7IG54OiAwLjY3LCBueTogMC4yOCB9LFxuICAgIHsgbng6IDAuNzksIG55OiAwLjI4IH0sXG4gIF0sXG4gIHdlYXRoZXJpbmc6IFtcbiAgICB7IG54OiAwLjI3LCBueTogMC42OCB9LFxuICAgIHsgbng6IDAuMjEsIG55OiAwLjc0IH0sXG4gICAgeyBueDogMC4zMywgbnk6IDAuNzQgfSxcbiAgXSxcbiAgZGFjOiBbXG4gICAgeyBueDogMC43Mywgbnk6IDAuNjggfSxcbiAgICB7IG54OiAwLjY3LCBueTogMC43NCB9LFxuICAgIHsgbng6IDAuNzksIG55OiAwLjc0IH0sXG4gICAgeyBueDogMC43Mywgbnk6IDAuNzkgfSxcbiAgXSxcbiAgdHVyYmluZTogW1xuICAgIHsgbng6IDAuNTAsIG55OiAwLjE0IH0sXG4gICAgeyBueDogMC40NCwgbnk6IDAuMTYgfSxcbiAgICB7IG54OiAwLjU2LCBueTogMC4xNiB9LFxuICAgIHsgbng6IDAuOTAsIG55OiAwLjQzIH0sXG4gICAgeyBueDogMC45MCwgbnk6IDAuNTUgfSxcbiAgICB7IG54OiAwLjQwLCBueTogMC4xMiB9LFxuICAgIHsgbng6IDAuNjAsIG55OiAwLjEyIH0sXG4gICAgeyBueDogMC45NCwgbnk6IDAuNDkgfSxcbiAgXSxcbn07XG5cbmNvbnN0IFNQUklURV9LRVlTOiBSZWNvcmQ8QnVpbGRhYmxlSWQsIHN0cmluZz4gPSB7XG4gIHR1cmJpbmU6ICdjbGVhbl90dXJiaW5lJyxcbiAgcHJldmVudGlvbjogJ3ByZXZlbnRpb25faHViJyxcbiAgc2NydWJiZXI6ICdzY3J1YmJlcl90b3dlcicsXG4gIHdlYXRoZXJpbmc6ICdyb2NrX3dlYXRoZXJpbmcnLFxuICBkYWM6ICdkYWNfZmFuX2FycmF5Jyxcbn07XG5cbmludGVyZmFjZSBQYXJ0aWNsZURvdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogQ2xpbWF0ZVNpbXVsYXRpb247XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd29ybGRMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzY2FsZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRpcnR5UGxhbnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBwYWRTcHJpdGVzOiBSZWNvcmQ8QnVpbGRhYmxlSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdPiA9IHtcbiAgICB0dXJiaW5lOiBbXSxcbiAgICBwcmV2ZW50aW9uOiBbXSxcbiAgICBzY3J1YmJlcjogW10sXG4gICAgd2VhdGhlcmluZzogW10sXG4gICAgZGFjOiBbXSxcbiAgfTtcblxuICBwcml2YXRlIHBhZExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHNjYWxlTGVmdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY2FsZVJpZ2h0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjYWxlU3RhdHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRpcnR5QmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmcmVlemVCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgYmdSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiAxMjgwLCBoOiA3MjAsIHNjYWxlOiAxIH07XG4gIHByaXZhdGUgY3VycmVudEJlYW1BbmdsZSA9IC0wLjI2O1xuICBwcml2YXRlIHRhcmdldEJlYW1BbmdsZSA9IC0wLjI2O1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlRG90W10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZUVtaXRUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIHN0YXRlSGFuZGxlcj86IChzbmFwOiBTaW1TdGF0ZVNuYXBzaG90KSA9PiB2b2lkO1xuICBwcml2YXRlIGJ1aWx0SGFuZGxlcj86IChpZDogQnVpbGRhYmxlSWQsIGNvdW50OiBudW1iZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgc2hvcnRDaXJjdWl0SGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdMYWJTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhOiB7IHNpbT86IENsaW1hdGVTaW11bGF0aW9uIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uc2ltKSB7XG4gICAgICB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIH1cbiAgICB0aGlzLnBhZFNwcml0ZXMgPSB7XG4gICAgICB0dXJiaW5lOiBbXSxcbiAgICAgIHByZXZlbnRpb246IFtdLFxuICAgICAgc2NydWJiZXI6IFtdLFxuICAgICAgd2VhdGhlcmluZzogW10sXG4gICAgICBkYWM6IFtdLFxuICAgIH07XG4gICAgdGhpcy5wYWRMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuY3VycmVudEJlYW1BbmdsZSA9IC0wLjI2O1xuICAgIHRoaXMudGFyZ2V0QmVhbUFuZ2xlID0gLTAuMjY7XG4gICAgdGhpcy5hbmltVGltZSA9IDA7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGFjX2Zhbl9hcnJheScsICdhc3NldHMvc3ByaXRlcy9kYWNfZmFuX2FycmF5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2xlYW5fdHVyYmluZScsICdhc3NldHMvc3ByaXRlcy9jbGVhbl90dXJiaW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJldmVudGlvbl9odWInLCAnYXNzZXRzL3Nwcml0ZXMvcHJldmVudGlvbl9odWIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzY3J1YmJlcl90b3dlcicsICdhc3NldHMvc3ByaXRlcy9zY3J1YmJlcl90b3dlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvY2tfd2VhdGhlcmluZycsICdhc3NldHMvc3ByaXRlcy9yb2NrX3dlYXRoZXJpbmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaXJ0eV9jb2FsX3BsYW50JywgJ2Fzc2V0cy9zcHJpdGVzL2RpcnR5X2NvYWxfcGxhbnQucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuc2ltID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NpbScpIGFzIENsaW1hdGVTaW11bGF0aW9uO1xuICAgIH1cblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzE2MmMzZCcpO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMud29ybGRMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLnNjYWxlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcblxuICAgIC8vIERpcnR5IGJhY2t1cCBjb2FsIHBsYW50IG9uIHRoZSBsZWZ0IHBhdGh3YXlcbiAgICB0aGlzLmRpcnR5UGxhbnQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGlydHlfY29hbF9wbGFudCcpLnNldE9yaWdpbigwLjUsIDAuNikuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5kaXJ0eVBsYW50LnNldEFscGhhKDAuNDUpO1xuXG4gICAgdGhpcy5kaXJ0eUJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdESVJUWSBCQUNLVVBcXG4rMTggTXQgQ08yIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmMWYyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2JlMTIzYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmZyZWV6ZUJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQRVJNSVQgRlJFRVpFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYzYzcnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjYjQ1MzA5JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA3LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBab25lIGxhYmVscyBvbiB0aGUgNCBoZXhhZ29uYWwgcGFkc1xuICAgIGNvbnN0IHpvbmVOYW1lczogQXJyYXk8eyBsYWJlbDogc3RyaW5nOyBueDogbnVtYmVyOyBueTogbnVtYmVyOyBjb2xvcjogc3RyaW5nIH0+ID0gW1xuICAgICAgeyBsYWJlbDogJ1BSRVZFTlRJT04gSFVCJywgbng6IDAuMjcsIG55OiAwLjE2LCBjb2xvcjogJyM4NmVmYWMnIH0sXG4gICAgICB7IGxhYmVsOiAnU01PS0VTVEFDSyBTQ1JVQkJFUlMnLCBueDogMC43Mywgbnk6IDAuMTYsIGNvbG9yOiAnIzY3ZThmOScgfSxcbiAgICAgIHsgbGFiZWw6ICdST0NLIFdFQVRIRVJJTkcnLCBueDogMC4yNywgbnk6IDAuNjIsIGNvbG9yOiAnIzZlZTdiNycgfSxcbiAgICAgIHsgbGFiZWw6ICdEQUMgRkFOIEFSUkFZICg0MjAgcHBtKScsIG54OiAwLjczLCBueTogMC42MiwgY29sb3I6ICcjMmRkNGJmJyB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCB6IG9mIHpvbmVOYW1lcykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgei5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogei5jb2xvcixcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDEyLCAyNiwgNDAsIDAuNzgpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDcsIHk6IDMgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxOCk7XG4gICAgICB0eHQuc2V0RGF0YSgnbngnLCB6Lm54KTtcbiAgICAgIHR4dC5zZXREYXRhKCdueScsIHoubnkpO1xuICAgICAgdGhpcy5wYWRMYWJlbHMucHVzaCh0eHQpO1xuICAgIH1cblxuICAgIC8vIEJhbGFuY2UgU2NhbGUgVGV4dHNcbiAgICB0aGlzLnNjYWxlTGVmdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzEwMCBNdFxcbkVNSVNTSU9OUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBzdHJva2U6ICcjMGYxNzJhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI0KTtcblxuICAgIHRoaXMuc2NhbGVSaWdodFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAgTXRcXG5DVVQgLyBSRU1PVkVEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM1ZWVhZDQnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjQpO1xuXG4gICAgdGhpcy5zY2FsZVN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ05FVCBDTzI6ICsxMDAgTXQveXInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTUsIDI4LCA0MiwgMC44OCknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjQpO1xuXG4gICAgLy8gQmluZCBzaW11bGF0aW9uIGV2ZW50c1xuICAgIHRoaXMuc3RhdGVIYW5kbGVyID0gKHNuYXApID0+IHRoaXMuc3luY1dvcmxkVG9TdGF0ZShzbmFwKTtcbiAgICB0aGlzLmJ1aWx0SGFuZGxlciA9IChpZCwgY291bnQpID0+IHRoaXMub25Vbml0QnVpbHQoaWQsIGNvdW50KTtcbiAgICB0aGlzLnNob3J0Q2lyY3VpdEhhbmRsZXIgPSAoKSA9PiB0aGlzLm9uU2hvcnRDaXJjdWl0Rmxhc2goKTtcblxuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlSGFuZGxlcik7XG4gICAgdGhpcy5zaW0ub24oJ2J1aWx0JywgdGhpcy5idWlsdEhhbmRsZXIpO1xuICAgIHRoaXMuc2ltLm9uKCdzaG9ydENpcmN1aXQnLCB0aGlzLnNob3J0Q2lyY3VpdEhhbmRsZXIpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplKSA9PiB0aGlzLmxheW91dFdvcmxkKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgaWYgKHRoaXMuc3RhdGVIYW5kbGVyKSB0aGlzLnNpbS5vZmYoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGVIYW5kbGVyKTtcbiAgICAgIGlmICh0aGlzLmJ1aWx0SGFuZGxlcikgdGhpcy5zaW0ub2ZmKCdidWlsdCcsIHRoaXMuYnVpbHRIYW5kbGVyKTtcbiAgICAgIGlmICh0aGlzLnNob3J0Q2lyY3VpdEhhbmRsZXIpIHRoaXMuc2ltLm9mZignc2hvcnRDaXJjdWl0JywgdGhpcy5zaG9ydENpcmN1aXRIYW5kbGVyKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0V29ybGQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc3luY1dvcmxkVG9TdGF0ZSh0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9Xb3JsZChueDogbnVtYmVyLCBueTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5iZ1JlY3QueCArIChueCAtIDAuNSkgKiB0aGlzLmJnUmVjdC53LFxuICAgICAgeTogdGhpcy5iZ1JlY3QueSArIChueSAtIDAuNSkgKiB0aGlzLmJnUmVjdC5oLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGxheW91dFdvcmxkKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGhlaWdodCA+IHdpZHRoO1xuICAgIGNvbnN0IHRvcFBhZCA9IGlzUG9ydHJhaXQgPyA5MiA6IDY0O1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IGlzUG9ydHJhaXQgPyAxODYgOiAxNjQ7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjIwLCBoZWlnaHQgLSB0b3BQYWQgLSBib3R0b21QYWQpO1xuXG4gICAgY29uc3QgaW1nVyA9IDIwNDg7XG4gICAgY29uc3QgaW1nSCA9IDEwMjQ7XG5cbiAgICAvLyBQb3NpdGlvbiB0aGUgY2VudHJhbCBjb3VydHlhcmQgaW4gdGhlIG1pZGRsZSBvZiB0aGUgdW5vYnN0cnVjdGVkIHBsYXkgYXJlYVxuICAgIGNvbnN0IGNlbnRlclggPSB3aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXJZID0gdG9wUGFkICsgYXZhaWxIICogMC41O1xuICAgIGNvbnN0IG9mZnNldFkgPSBNYXRoLmFicyhjZW50ZXJZIC0gaGVpZ2h0ICogMC41KTtcblxuICAgIC8vIEVuc3VyZSBiYWNrZ3JvdW5kIGNvdmVycyAxMDAlIG9mIHRoZSB2aWV3cG9ydCB3aXRoIHplcm8gZGFyayBzdHJpcHMgdG9wIG9yIGJvdHRvbVxuICAgIGNvbnN0IG1pblNjYWxlVyA9IHdpZHRoIC8gaW1nVztcbiAgICBjb25zdCBtaW5TY2FsZUggPSAoaGVpZ2h0ICsgb2Zmc2V0WSAqIDIgKyA4KSAvIGltZ0g7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KG1pblNjYWxlVywgbWluU2NhbGVIKTtcblxuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24oY2VudGVyWCwgY2VudGVyWSk7XG4gICAgdGhpcy5iZy5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIGNvbnN0IGRpc3BXID0gaW1nVyAqIGJnU2NhbGU7XG4gICAgY29uc3QgZGlzcEggPSBpbWdIICogYmdTY2FsZTtcblxuICAgIHRoaXMuYmdSZWN0ID0ge1xuICAgICAgeDogY2VudGVyWCxcbiAgICAgIHk6IGNlbnRlclksXG4gICAgICB3OiBkaXNwVyxcbiAgICAgIGg6IGRpc3BILFxuICAgICAgc2NhbGU6IE1hdGgubWluKHdpZHRoIC8gMTI4MCwgaGVpZ2h0IC8gNzIwKSxcbiAgICB9O1xuXG4gICAgY29uc3QgcGxheVNjYWxlID0gTWF0aC5tYXgoMC41NSwgTWF0aC5taW4oMS4xLCB0aGlzLmJnUmVjdC5zY2FsZSkpO1xuXG4gICAgLy8gUG9zaXRpb24gZGlydHkgYmFja3VwIGNvYWwgcGxhbnQgb24gdGhlIGxlZnQgcGF0aHdheVxuICAgIGNvbnN0IGRpcnR5UG9zID0gdGhpcy50b1dvcmxkKDAuMTEsIDAuNTApO1xuICAgIHRoaXMuZGlydHlQbGFudC5zZXRQb3NpdGlvbihkaXJ0eVBvcy54LCBkaXJ0eVBvcy55KTtcbiAgICB0aGlzLmRpcnR5UGxhbnQuc2V0U2NhbGUoTWF0aC5tYXgoMC4yNCwgMC4zNiAqIHBsYXlTY2FsZSkpO1xuICAgIHRoaXMuZGlydHlCYWRnZS5zZXRQb3NpdGlvbihkaXJ0eVBvcy54LCBkaXJ0eVBvcy55IC0gNDYgKiBwbGF5U2NhbGUpO1xuXG4gICAgY29uc3QgZnJlZXplUG9zID0gdGhpcy50b1dvcmxkKDAuNTAsIDAuMTQpO1xuICAgIHRoaXMuZnJlZXplQmFkZ2Uuc2V0UG9zaXRpb24oZnJlZXplUG9zLngsIGZyZWV6ZVBvcy55KTtcblxuICAgIC8vIFBvc2l0aW9uIHpvbmUgbGFiZWxzIHJpZ2h0IGFib3ZlL2JlbG93IGVhY2ggaGV4YWdvbmFsIHBhZFxuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMucGFkTGFiZWxzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy50b1dvcmxkKGxibC5nZXREYXRhKCdueCcpLCBsYmwuZ2V0RGF0YSgnbnknKSk7XG4gICAgICBsYmwuc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuICAgICAgbGJsLnNldEZvbnRTaXplKE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKDEyICogTWF0aC5taW4oMS4wNSwgcGxheVNjYWxlKSkpKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlcG9zaXRpb25QYWRTcHJpdGVzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlcG9zaXRpb25QYWRTcHJpdGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VTcHJpdGVTY2FsZSA9IE1hdGgubWF4KDAuMiwgMC4zNCAqIHRoaXMuYmdSZWN0LnNjYWxlKTtcbiAgICAoT2JqZWN0LmtleXModGhpcy5wYWRTcHJpdGVzKSBhcyBCdWlsZGFibGVJZFtdKS5mb3JFYWNoKChpZCkgPT4ge1xuICAgICAgY29uc3QgbGlzdCA9IHRoaXMucGFkU3ByaXRlc1tpZF07XG4gICAgICBjb25zdCBzbG90cyA9IFBBRF9TTE9UU1tpZF07XG4gICAgICBsaXN0LmZvckVhY2goKHNwciwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSBzbG90c1tpZHggJSBzbG90cy5sZW5ndGhdO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLnRvV29ybGQoc2xvdC5ueCwgc2xvdC5ueSk7XG4gICAgICAgIHNwci5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgICBzcHIuc2V0U2NhbGUoaWQgPT09ICd0dXJiaW5lJyA/IGJhc2VTcHJpdGVTY2FsZSAqIDAuOTUgOiBiYXNlU3ByaXRlU2NhbGUpO1xuICAgICAgICBzcHIuc2V0RGVwdGgoNiArIE1hdGgucm91bmQoc2xvdC5ueSAqIDEwKSk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dvcmxkVG9TdGF0ZShzbmFwOiBTaW1TdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgKE9iamVjdC5rZXlzKHRoaXMucGFkU3ByaXRlcykgYXMgQnVpbGRhYmxlSWRbXSkuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldENvdW50ID0gc25hcC5jb3VudHNbaWRdO1xuICAgICAgY29uc3QgbGlzdCA9IHRoaXMucGFkU3ByaXRlc1tpZF07XG4gICAgICB3aGlsZSAobGlzdC5sZW5ndGggPCB0YXJnZXRDb3VudCkge1xuICAgICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBTUFJJVEVfS0VZU1tpZF0pLnNldE9yaWdpbigwLjUsIDAuNjIpO1xuICAgICAgICBsaXN0LnB1c2goc3ByKTtcbiAgICAgIH1cbiAgICAgIHdoaWxlIChsaXN0Lmxlbmd0aCA+IHRhcmdldENvdW50KSB7XG4gICAgICAgIGNvbnN0IHJlbW92ZWQgPSBsaXN0LnBvcCgpO1xuICAgICAgICByZW1vdmVkPy5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5yZXBvc2l0aW9uUGFkU3ByaXRlcygpO1xuXG4gICAgLy8gVXBkYXRlIGRpcnR5IGNvYWwgcGxhbnQgdmlzdWFsXG4gICAgY29uc3Qgc2hvcnRBY3RpdmUgPSBzbmFwLnNob3J0Q2lyY3VpdFRpbWVyID4gMDtcbiAgICB0aGlzLmRpcnR5UGxhbnQuc2V0QWxwaGEoc2hvcnRBY3RpdmUgPyAxLjAgOiAwLjQyKTtcbiAgICBpZiAoc2hvcnRBY3RpdmUpIHtcbiAgICAgIHRoaXMuZGlydHlQbGFudC5zZXRUaW50KDB4ZmY5OTY2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kaXJ0eVBsYW50LmNsZWFyVGludCgpO1xuICAgIH1cbiAgICB0aGlzLmRpcnR5QmFkZ2Uuc2V0VmlzaWJsZShzaG9ydEFjdGl2ZSk7XG4gICAgdGhpcy5mcmVlemVCYWRnZS5zZXRWaXNpYmxlKHNuYXAucGVybWl0RnJlZXplVGltZXIgPiAwKTtcblxuICAgIC8vIFVwZGF0ZSBiYWxhbmNlIHNjYWxlIHRhcmdldCBhbmdsZVxuICAgIC8vIE5ldCBDTzIgPSArMTAwIC0+IC0wLjI4IHJhZCAoaGVhdnkgbGVmdCk7IE5ldCBDTzIgPSAwIC0+IDAgcmFkIChiYWxhbmNlZCEpOyBOZXQgQ08yIDwgMCAtPiArMC4xMiByYWRcbiAgICBjb25zdCBjbGFtcGVkTmV0ID0gUGhhc2VyLk1hdGguQ2xhbXAoc25hcC5uZXRDTzIsIC0yNSwgMTAwKTtcbiAgICB0aGlzLnRhcmdldEJlYW1BbmdsZSA9IC0oY2xhbXBlZE5ldCAvIDEwMCkgKiAwLjI4O1xuXG4gICAgY29uc3QgdG90YWxDdXRBbmRSZW1vdmFsID0gTWF0aC5tYXgoMCwgc25hcC5iYXNlbGluZUVtaXNzaW9ucyAtIHNuYXAubmV0Q08yICsgc25hcC5kaXJ0eUJhY2t1cENPMik7XG4gICAgdGhpcy5zY2FsZUxlZnRUZXh0LnNldFRleHQoYCR7c25hcC50b3RhbEVtaXNzaW9uc30gTXRcXG5FTUlTU0lPTlNgKTtcbiAgICB0aGlzLnNjYWxlUmlnaHRUZXh0LnNldFRleHQoYCR7dG90YWxDdXRBbmRSZW1vdmFsfSBNdFxcbkNVVCAvIFJFTU9WRURgKTtcblxuICAgIGlmIChzbmFwLm5ldENPMiA8PSAwICYmICFzaG9ydEFjdGl2ZSkge1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuc2V0VGV4dChcbiAgICAgICAgc25hcC5uZXRDTzIgPT09IDBcbiAgICAgICAgICA/IGBORVQgWkVSTyEgSE9MRCAke01hdGgubWF4KDAsIDUgLSBzbmFwLm5ldFplcm9Ib2xkU2Vjb25kcykudG9GaXhlZCgxKX1zYFxuICAgICAgICAgIDogYE5FVCBORUdBVElWRSAoJHtzbmFwLm5ldENPMn0gTXQpIWAsXG4gICAgICApO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuc2V0QmFja2dyb3VuZENvbG9yKCdyZ2JhKDYsIDk1LCA3MCwgMC45MiknKTtcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXNUZXh0LnNldENvbG9yKCcjYTdmM2QwJyk7XG4gICAgfSBlbHNlIGlmIChzaG9ydEFjdGl2ZSkge1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuc2V0VGV4dChgR1JJRCBTSE9SVC1DSVJDVUlUISArJHtzbmFwLm5ldENPMn0gTXRgKTtcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXNUZXh0LnNldEJhY2tncm91bmRDb2xvcigncmdiYSgxNTksIDE4LCA1NywgMC45MiknKTtcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXNUZXh0LnNldENvbG9yKCcjZmZlNGU2Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NhbGVTdGF0dXNUZXh0LnNldFRleHQoYE5FVCBDTzI6ICske3NuYXAubmV0Q08yfSBNdC95cmApO1xuICAgICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuc2V0QmFja2dyb3VuZENvbG9yKCdyZ2JhKDE1LCAyOCwgNDIsIDAuODgpJyk7XG4gICAgICB0aGlzLnNjYWxlU3RhdHVzVGV4dC5zZXRDb2xvcignI2ZkZTY4YScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Vbml0QnVpbHQoaWQ6IEJ1aWxkYWJsZUlkLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdHMgPSBQQURfU0xPVFNbaWRdO1xuICAgIGNvbnN0IHNsb3QgPSBzbG90c1soY291bnQgLSAxKSAlIHNsb3RzLmxlbmd0aF07XG4gICAgY29uc3QgcG9zID0gdGhpcy50b1dvcmxkKHNsb3QubngsIHNsb3QubnkpO1xuXG4gICAgY29uc3QgbGlzdCA9IHRoaXMucGFkU3ByaXRlc1tpZF07XG4gICAgY29uc3Qgc3ByID0gbGlzdFtsaXN0Lmxlbmd0aCAtIDFdO1xuICAgIGlmIChzcHIpIHtcbiAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gc3ByLnNjYWxlWDtcbiAgICAgIHNwci5zZXRTY2FsZSh0YXJnZXRTY2FsZSAqIDAuMzUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3ByLFxuICAgICAgICBzY2FsZVg6IHRhcmdldFNjYWxlLFxuICAgICAgICBzY2FsZVk6IHRhcmdldFNjYWxlLFxuICAgICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGxhYmVsTWFwOiBSZWNvcmQ8QnVpbGRhYmxlSWQsIHN0cmluZz4gPSB7XG4gICAgICB0dXJiaW5lOiAnKzEwIE1XIENMRUFOJyxcbiAgICAgIHByZXZlbnRpb246ICctMTIgTXQgQ08yJyxcbiAgICAgIHNjcnViYmVyOiAnLTEwIE10IENPMicsXG4gICAgICB3ZWF0aGVyaW5nOiAnLTQgTXQgKzYlIFRSVVNUJyxcbiAgICAgIGRhYzogJy01IE10ICgxMCBNVyEpJyxcbiAgICB9O1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocG9zLngsIHBvcy55IC0gMjQsIGxhYmVsTWFwW2lkXSwgaWQgPT09ICdkYWMnID8gJyMyZGQ0YmYnIDogJyM4NmVmYWMnKTtcbiAgfVxuXG4gIHByaXZhdGUgb25TaG9ydENpcmN1aXRGbGFzaCgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA1KTtcbiAgICBjb25zdCBwb3MgPSB0aGlzLnRvV29ybGQoMC4wOSwgMC40NSk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwb3MueCwgcG9zLnksICdHUklEIE9WRVJMT0FEIScsICcjZmRhNGFmJyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtZXNzYWdlOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIG1lc3NhZ2UsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHQsXG4gICAgICB5OiB5IC0gNDIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMTAwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gQWR2YW5jZSBzaW11bGF0aW9uIGR1cmluZyBsaXZlIHBsYXlcbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgIH1cblxuICAgIC8vIFNtb290aGx5IHNwcmluZy1kYW1wIHRoZSBiYWxhbmNlIHNjYWxlIGJlYW1cbiAgICB0aGlzLmN1cnJlbnRCZWFtQW5nbGUgKz0gKHRoaXMudGFyZ2V0QmVhbUFuZ2xlIC0gdGhpcy5jdXJyZW50QmVhbUFuZ2xlKSAqIE1hdGgubWluKDEsIGR0ICogNik7XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLmRyYXdXb3JsZEZYKHNuYXAsIGR0KTtcbiAgICB0aGlzLmRyYXdCYWxhbmNlU2NhbGUoc25hcCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdXb3JsZEZYKHNuYXA6IFNpbVN0YXRlU25hcHNob3QsIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGNlbnRlciA9IHRoaXMudG9Xb3JsZCgwLjUsIDAuNDkpO1xuICAgIGNvbnN0IHMgPSB0aGlzLmJnUmVjdC5zY2FsZTtcblxuICAgIC8vIERyYXcgc3VidGxlIGVuZXJneSBjb25kdWl0cyBmcm9tIENsZWFuIEVuZXJneSBUdXJiaW5lIHpvbmUgdG8gY2VudGVyICYgYWN0aXZlIHBhZHNcbiAgICBjb25zdCB0dXJiaW5lSHViID0gdGhpcy50b1dvcmxkKDAuNSwgMC4xNik7XG4gICAgY29uc3QgbGluZUNvbG9yID0gc25hcC5zaG9ydENpcmN1aXRUaW1lciA+IDAgPyAweGY0M2Y1ZSA6IDB4MmRkNGJmO1xuICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDIsIDMgKiBzKSwgbGluZUNvbG9yLCBzbmFwLnNob3J0Q2lyY3VpdFRpbWVyID4gMCA/IDAuNjUgOiAwLjM1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHR1cmJpbmVIdWIueCwgdHVyYmluZUh1Yi55KTtcbiAgICBnLmxpbmVUbyhjZW50ZXIueCwgY2VudGVyLnkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQW5pbWF0ZWQgZW5lcmd5IHB1bHNlIGRvdCB0cmF2ZWxpbmcgZG93biBjb25kdWl0XG4gICAgY29uc3QgcHVsc2VUID0gKHRoaXMuYW5pbVRpbWUgKiAoc25hcC5zaG9ydENpcmN1aXRUaW1lciA+IDAgPyAyLjQgOiAwLjkpKSAlIDE7XG4gICAgY29uc3QgcHggPSBQaGFzZXIuTWF0aC5MaW5lYXIodHVyYmluZUh1Yi54LCBjZW50ZXIueCwgcHVsc2VUKTtcbiAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcih0dXJiaW5lSHViLnksIGNlbnRlci55LCBwdWxzZVQpO1xuICAgIGcuZmlsbFN0eWxlKHNuYXAuc2hvcnRDaXJjdWl0VGltZXIgPiAwID8gMHhmZGE0YWYgOiAweDVlZWFkNCwgMC45KTtcbiAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCBNYXRoLm1heCgzLCA1ICogcykpO1xuXG4gICAgLy8gU3Bpbm5pbmcgdHVycXVvaXNlIHJvdG9yIG92ZXJsYXlzIG9uIGVhY2ggREFDIGZhbiBhcnJheSFcbiAgICBjb25zdCBkYWNQb3dlcmVkID0gc25hcC5zaG9ydENpcmN1aXRUaW1lciA8PSAwO1xuICAgIGNvbnN0IGZhblNwZWVkID0gZGFjUG93ZXJlZCA/IDcuNSA6IDAuNjtcbiAgICBmb3IgKGNvbnN0IGRhY1NwciBvZiB0aGlzLnBhZFNwcml0ZXMuZGFjKSB7XG4gICAgICBjb25zdCByID0gTWF0aC5tYXgoNywgMTMgKiBzKTtcbiAgICAgIGNvbnN0IG9mZnNldHMgPSBbXG4gICAgICAgIHsgZHg6IC0xNCAqIHMsIGR5OiAtNiAqIHMgfSxcbiAgICAgICAgeyBkeDogMTQgKiBzLCBkeTogLTYgKiBzIH0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBvZmYgb2Ygb2Zmc2V0cykge1xuICAgICAgICBjb25zdCBmeCA9IGRhY1Nwci54ICsgb2ZmLmR4O1xuICAgICAgICBjb25zdCBmeSA9IGRhY1Nwci55ICsgb2ZmLmR5O1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCBkYWNQb3dlcmVkID8gMHg1ZWVhZDQgOiAweDY0NzQ4YiwgMC44NSk7XG4gICAgICAgIGZvciAobGV0IGIgPSAwOyBiIDwgMzsgYisrKSB7XG4gICAgICAgICAgY29uc3QgYW5nID0gdGhpcy5hbmltVGltZSAqIGZhblNwZWVkICsgKGIgKiBNYXRoLlBJICogMikgLyAzO1xuICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZy5tb3ZlVG8oZngsIGZ5KTtcbiAgICAgICAgICBnLmxpbmVUbyhmeCArIE1hdGguY29zKGFuZykgKiByLCBmeSArIE1hdGguc2luKGFuZykgKiByKTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBzcGlubmluZyBoaWdobGlnaHQgcmluZyBvbiBDbGVhbiBFbmVyZ3kgVHVyYmluZXNcbiAgICBmb3IgKGNvbnN0IHR1cmIgb2YgdGhpcy5wYWRTcHJpdGVzLnR1cmJpbmUpIHtcbiAgICAgIGNvbnN0IHJ4ID0gdHVyYi54IC0gMiAqIHM7XG4gICAgICBjb25zdCByeSA9IHR1cmIueSAtIDI2ICogcztcbiAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCg4LCAxNCAqIHMpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuNzUpO1xuICAgICAgZm9yIChsZXQgYiA9IDA7IGIgPCAzOyBiKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gdGhpcy5hbmltVGltZSAqIDQuMiArIChiICogTWF0aC5QSSAqIDIpIC8gMztcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocngsIHJ5KTtcbiAgICAgICAgZy5saW5lVG8ocnggKyBNYXRoLmNvcyhhbmcpICogciwgcnkgKyBNYXRoLnNpbihhbmcpICogcik7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEVtaXQgYW1iaWVudCBwYXJ0aWNsZXMgKENPMiBhaXIgc3VjdGlvbiBpbnRvIERBQywgY2xlYW4gc3RlYW0gb24gc2NydWJiZXJzLCBiYXNhbHQgc3BhcmtsZXMsIGRpcnR5IHNtb2tlKVxuICAgIHRoaXMucGFydGljbGVFbWl0VGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMucGFydGljbGVFbWl0VGltZXIgPj0gMC4xNCAmJiB0aGlzLnBhcnRpY2xlcy5sZW5ndGggPCA0OCkge1xuICAgICAgdGhpcy5wYXJ0aWNsZUVtaXRUaW1lciA9IDA7XG4gICAgICBpZiAoc25hcC5zaG9ydENpcmN1aXRUaW1lciA+IDApIHtcbiAgICAgICAgY29uc3QgZHAgPSB0aGlzLnRvV29ybGQoMC4wOSwgMC40NCk7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IGRwLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgICB5OiBkcC55LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgICB2eTogLTI2IC0gTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMS4yLFxuICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC4zID8gMHg2NDc0OGIgOiAweGY1OWUwYixcbiAgICAgICAgICByYWRpdXM6IE1hdGgubWF4KDQsIDcgKiBzKSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5wYWRTcHJpdGVzLmRhYy5sZW5ndGggPiAwICYmIGRhY1Bvd2VyZWQpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5wYWRTcHJpdGVzLmRhY1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB0aGlzLnBhZFNwcml0ZXMuZGFjLmxlbmd0aCldO1xuICAgICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgZGlzdCA9IDM2ICogcztcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogdGFyZ2V0LnggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICAgIHk6IHRhcmdldC55ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCxcbiAgICAgICAgICB2eDogLU1hdGguY29zKGFuZ2xlKSAqIDMyICogcyxcbiAgICAgICAgICB2eTogLU1hdGguc2luKGFuZ2xlKSAqIDMyICogcyxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuOSxcbiAgICAgICAgICBjb2xvcjogMHgyZGQ0YmYsXG4gICAgICAgICAgcmFkaXVzOiBNYXRoLm1heCgyLjUsIDQgKiBzKSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5wYWRTcHJpdGVzLndlYXRoZXJpbmcubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCB3ID0gdGhpcy5wYWRTcHJpdGVzLndlYXRoZXJpbmdbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogdGhpcy5wYWRTcHJpdGVzLndlYXRoZXJpbmcubGVuZ3RoKV07XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHcueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM0ICogcyxcbiAgICAgICAgICB5OiB3LnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCAqIHMsXG4gICAgICAgICAgdng6IDAsXG4gICAgICAgICAgdnk6IC0xNCAqIHMsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAxLjAsXG4gICAgICAgICAgY29sb3I6IDB4NmVlN2I3LFxuICAgICAgICAgIHJhZGl1czogTWF0aC5tYXgoMiwgMy41ICogcyksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSAmIHJlbmRlciBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIGcuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhICogMC44NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAucmFkaXVzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWxhbmNlU2NhbGUoc25hcDogU2ltU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnNjYWxlR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgY2VudGVyID0gdGhpcy50b1dvcmxkKDAuNSwgMC41MCk7XG4gICAgY29uc3QgcyA9IE1hdGgubWF4KDAuNTIsIE1hdGgubWluKDEuMTUsIHRoaXMuYmdSZWN0LnNjYWxlKSk7XG4gICAgY29uc3QgYmVhbUhhbGYgPSAxMTIgKiBzO1xuICAgIGNvbnN0IHBpdm90WSA9IGNlbnRlci55IC0gNiAqIHM7XG5cbiAgICAvLyBTaGFkb3cgJiBjZW50cmFsIG92YWwgZ2xvdyByaW5nXG4gICAgY29uc3QgaXNOZXRaZXJvID0gc25hcC5uZXRDTzIgPD0gMCAmJiBzbmFwLnNob3J0Q2lyY3VpdFRpbWVyIDw9IDA7XG4gICAgY29uc3QgcmluZ0NvbG9yID0gaXNOZXRaZXJvID8gMHgyMmM1NWUgOiBzbmFwLnNob3J0Q2lyY3VpdFRpbWVyID4gMCA/IDB4ZjQzZjVlIDogMHgxNGI4YTY7XG4gICAgZy5saW5lU3R5bGUoMyAqIHMsIHJpbmdDb2xvciwgMC41NSk7XG4gICAgZy5zdHJva2VFbGxpcHNlKGNlbnRlci54LCBjZW50ZXIueSArIDE4ICogcywgMjYwICogcywgOTYgKiBzKTtcblxuICAgIC8vIEZ1bGNydW0gcGVkZXN0YWwgYmFzZVxuICAgIGcuZmlsbFN0eWxlKDB4MGYxYzJhLCAwLjk0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjZW50ZXIueCAtIDQyICogcywgcGl2b3RZICsgMzQgKiBzLCA4NCAqIHMsIDE4ICogcywgNyAqIHMpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MmRkNGJmLCAwLjgpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY2VudGVyLnggLSA0MiAqIHMsIHBpdm90WSArIDM0ICogcywgODQgKiBzLCAxOCAqIHMsIDcgKiBzKTtcblxuICAgIC8vIEZ1bGNydW0gdHJpYW5nbGUgcGlsbGFyXG4gICAgZy5maWxsU3R5bGUoMHgxZTNhNTIsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oY2VudGVyLngsIHBpdm90WSAtIDQgKiBzKTtcbiAgICBnLmxpbmVUbyhjZW50ZXIueCAtIDI0ICogcywgcGl2b3RZICsgMzYgKiBzKTtcbiAgICBnLmxpbmVUbyhjZW50ZXIueCArIDI0ICogcywgcGl2b3RZICsgMzYgKiBzKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDVlZWFkNCwgMC45KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFRpbHRpbmcgYmFsYW5jZSBiZWFtIGVuZHBvaW50c1xuICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKHRoaXMuY3VycmVudEJlYW1BbmdsZSk7XG4gICAgY29uc3Qgc2luID0gTWF0aC5zaW4odGhpcy5jdXJyZW50QmVhbUFuZ2xlKTtcbiAgICBjb25zdCBsZWZ0WCA9IGNlbnRlci54IC0gY29zICogYmVhbUhhbGY7XG4gICAgY29uc3QgbGVmdFkgPSBwaXZvdFkgLSBzaW4gKiBiZWFtSGFsZjtcbiAgICBjb25zdCByaWdodFggPSBjZW50ZXIueCArIGNvcyAqIGJlYW1IYWxmO1xuICAgIGNvbnN0IHJpZ2h0WSA9IHBpdm90WSArIHNpbiAqIGJlYW1IYWxmO1xuXG4gICAgLy8gQmVhbSBiYXJcbiAgICBnLmxpbmVTdHlsZSg3ICogcywgMHgwZjFjMmEsIDAuOTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8obGVmdFgsIGxlZnRZKTtcbiAgICBnLmxpbmVUbyhyaWdodFgsIHJpZ2h0WSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBnLmxpbmVTdHlsZSg0ICogcywgaXNOZXRaZXJvID8gMHg0YWRlODAgOiAweDJkZDRiZiwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhsZWZ0WCwgbGVmdFkpO1xuICAgIGcubGluZVRvKHJpZ2h0WCwgcmlnaHRZKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFBpdm90IGh1YiBjaXJjbGVcbiAgICBnLmZpbGxTdHlsZShpc05ldFplcm8gPyAweDIyYzU1ZSA6IDB4MTRiOGE2LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY2VudGVyLngsIHBpdm90WSwgMTAgKiBzKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC45KTtcbiAgICBnLnN0cm9rZUNpcmNsZShjZW50ZXIueCwgcGl2b3RZLCAxMCAqIHMpO1xuXG4gICAgLy8gSGFuZ2luZyBjaGFpbnMgJiBwYW5zXG4gICAgY29uc3QgcGFuRHJvcCA9IDM0ICogcztcbiAgICBjb25zdCBwYW5XID0gNzQgKiBzO1xuXG4gICAgLy8gTGVmdCBQYW4gKEVtaXNzaW9ucyAtIEFtYmVyL0NvcmFsKVxuICAgIGcubGluZVN0eWxlKDIsIDB4ZmJiZjI0LCAwLjg1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGxlZnRYLCBsZWZ0WSk7XG4gICAgZy5saW5lVG8obGVmdFggLSBwYW5XICogMC4zNSwgbGVmdFkgKyBwYW5Ecm9wKTtcbiAgICBnLm1vdmVUbyhsZWZ0WCwgbGVmdFkpO1xuICAgIGcubGluZVRvKGxlZnRYICsgcGFuVyAqIDAuMzUsIGxlZnRZICsgcGFuRHJvcCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBnLmZpbGxTdHlsZShzbmFwLnNob3J0Q2lyY3VpdFRpbWVyID4gMCA/IDB4OWYxMjM5IDogMHg3ODM1MGYsIDAuOTIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnRYIC0gcGFuVyAqIDAuNSwgbGVmdFkgKyBwYW5Ecm9wLCBwYW5XLCAxNCAqIHMsIDYgKiBzKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGZiYmYyNCwgMC45NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0WCAtIHBhblcgKiAwLjUsIGxlZnRZICsgcGFuRHJvcCwgcGFuVywgMTQgKiBzLCA2ICogcyk7XG5cbiAgICAvLyBWaXN1YWwgQ08yIGJ1YmJsZXMgc3RhY2tlZCBvbiBsZWZ0IHBhbiBwcm9wb3J0aW9uYWwgdG8gZW1pc3Npb25zXG4gICAgY29uc3QgZW1pc3Npb25CYWxscyA9IE1hdGgubWluKDYsIE1hdGguY2VpbChzbmFwLnRvdGFsRW1pc3Npb25zIC8gMjApKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGVtaXNzaW9uQmFsbHM7IGkrKykge1xuICAgICAgY29uc3QgYnggPSBsZWZ0WCArICgoaSAlIDMpIC0gMSkgKiAxNiAqIHM7XG4gICAgICBjb25zdCBieSA9IGxlZnRZICsgcGFuRHJvcCAtIDcgKiBzIC0gTWF0aC5mbG9vcihpIC8gMykgKiAxMiAqIHM7XG4gICAgICBnLmZpbGxTdHlsZShzbmFwLnNob3J0Q2lyY3VpdFRpbWVyID4gMCA/IDB4ZjQzZjVlIDogMHhmNTllMGIsIDAuOSk7XG4gICAgICBnLmZpbGxDaXJjbGUoYngsIGJ5LCA2ICogcyk7XG4gICAgfVxuXG4gICAgLy8gUmlnaHQgUGFuIChSZWR1Y3Rpb24gJiBSZW1vdmFsIC0gVHVycXVvaXNlL0VtZXJhbGQpXG4gICAgZy5saW5lU3R5bGUoMiwgMHgyZGQ0YmYsIDAuODUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocmlnaHRYLCByaWdodFkpO1xuICAgIGcubGluZVRvKHJpZ2h0WCAtIHBhblcgKiAwLjM1LCByaWdodFkgKyBwYW5Ecm9wKTtcbiAgICBnLm1vdmVUbyhyaWdodFgsIHJpZ2h0WSk7XG4gICAgZy5saW5lVG8ocmlnaHRYICsgcGFuVyAqIDAuMzUsIHJpZ2h0WSArIHBhbkRyb3ApO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5maWxsU3R5bGUoMHgwNjRlM2IsIDAuOTIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJpZ2h0WCAtIHBhblcgKiAwLjUsIHJpZ2h0WSArIHBhbkRyb3AsIHBhblcsIDE0ICogcywgNiAqIHMpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MmRkNGJmLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHJpZ2h0WCAtIHBhblcgKiAwLjUsIHJpZ2h0WSArIHBhbkRyb3AsIHBhblcsIDE0ICogcywgNiAqIHMpO1xuXG4gICAgY29uc3QgY3V0VG90YWwgPSBNYXRoLm1heCgwLCBzbmFwLmJhc2VsaW5lRW1pc3Npb25zIC0gc25hcC5uZXRDTzIgKyBzbmFwLmRpcnR5QmFja3VwQ08yKTtcbiAgICBjb25zdCBjbGVhbkJhbGxzID0gTWF0aC5taW4oNiwgTWF0aC5jZWlsKGN1dFRvdGFsIC8gMjApKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNsZWFuQmFsbHM7IGkrKykge1xuICAgICAgY29uc3QgYnggPSByaWdodFggKyAoKGkgJSAzKSAtIDEpICogMTYgKiBzO1xuICAgICAgY29uc3QgYnkgPSByaWdodFkgKyBwYW5Ecm9wIC0gNyAqIHMgLSBNYXRoLmZsb29yKGkgLyAzKSAqIDEyICogcztcbiAgICAgIGcuZmlsbFN0eWxlKDB4MmRkNGJmLCAwLjkyKTtcbiAgICAgIGcuZmlsbENpcmNsZShieCwgYnksIDYgKiBzKTtcbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiBwYW4gbGFiZWxzICYgc3RhdHVzIHBpbGwgY2xlYW5seVxuICAgIHRoaXMuc2NhbGVMZWZ0VGV4dC5zZXRQb3NpdGlvbihsZWZ0WCwgbGVmdFkgKyBwYW5Ecm9wICsgMzAgKiBzKTtcbiAgICB0aGlzLnNjYWxlUmlnaHRUZXh0LnNldFBvc2l0aW9uKHJpZ2h0WCwgcmlnaHRZICsgcGFuRHJvcCArIDMwICogcyk7XG4gICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuc2V0UG9zaXRpb24oY2VudGVyLngsIHBpdm90WSAtIDM4ICogcyk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2FyYm9uX2JhbGFuY2VfbGFiX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMycsXG4gICAgICBidWlsZDogJ2Fzc2V0cy9hdWRpby9zZnhfYnVpbGQud2F2JyxcbiAgICAgIGZhbjogJ2Fzc2V0cy9hdWRpby9zZnhfZmFuX2h1bS53YXYnLFxuICAgICAgYmFsYW5jZTogJ2Fzc2V0cy9hdWRpby9zZnhfYmFsYW5jZS53YXYnLFxuICAgICAgc2hvcnRfY2lyY3VpdDogJ2Fzc2V0cy9hdWRpby9zZnhfc2hvcnRfY2lyY3VpdC53YXYnLFxuICAgICAgcGVybWl0X2ZyZWV6ZTogJ2Fzc2V0cy9hdWRpby9zZnhfcGVybWl0X2ZyZWV6ZS53YXYnLFxuICAgICAgcG9wdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcHVwLndhdicsXG4gICAgICByZWZ1bmQ6ICdhc3NldHMvYXVkaW8vc2Z4X3JlZnVuZC53YXYnLFxuICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUJ1aWxkKGlzRmFuID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2J1aWxkJywgeyB2b2x1bWU6IDAuNiwgaml0dGVyOiAwLjA1IH0pO1xuICAgIGlmIChpc0Zhbikge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYW4nLCB7IHZvbHVtZTogMC40Miwgaml0dGVyOiAwLjA0IH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5UmVmdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmVmdW5kJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QmFsYW5jZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JhbGFuY2UnLCB7IHZvbHVtZTogMC42IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTaG9ydENpcmN1aXQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzaG9ydF9jaXJjdWl0JywgeyB2b2x1bWU6IDAuNjggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBlcm1pdEZyZWV6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3Blcm1pdF9mcmVlemUnLCB7IHZvbHVtZTogMC42MiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UG9wdXAoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwb3B1cCcsIHsgdm9sdW1lOiAwLjQ4IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndmljdG9yeScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IEJ1aWxkYWJsZUNvbmZpZywgQ29uY2VwdFBvcHVwLCBHbG9zc2FyeVRlcm0sIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJVSUxEQUJMRVM6IEJ1aWxkYWJsZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICd0dXJiaW5lJyxcbiAgICBuYW1lOiAnQ2xlYW4gRW5lcmd5IEZhbicsXG4gICAgc2hvcnROYW1lOiAnQ2xlYW4gUG93ZXInLFxuICAgIHRhZ2xpbmU6ICdXaW5kICsgc29sYXIgbWljcm8tZ3JpZCAoKzEwIE1XKScsXG4gICAgYnVpbGRDb3N0OiAyNSxcbiAgICBjb3N0UGVyVG9uOiAwLFxuICAgIGVuZXJneU1XOiAtMTAsXG4gICAgY28yUmVkdWN0aW9uOiAwLFxuICAgIGNhdGVnb3J5OiAncG93ZXInLFxuICAgIG1heFVuaXRzOiA4LFxuICAgIHRydXN0Qm9udXNPbkJ1aWxkOiAxLFxuICAgIGJhckNvbG9yOiAnIzM4YmRmOCcsXG4gICAgY29zdEJhclBjdDogMTIsXG4gICAgZW5lcmd5QmFyUGN0OiAxMCxcbiAgfSxcbiAge1xuICAgIGlkOiAncHJldmVudGlvbicsXG4gICAgbmFtZTogJ0VtaXNzaW9ucyBQcmV2ZW50aW9uJyxcbiAgICBzaG9ydE5hbWU6ICdQcmV2ZW50IENPMicsXG4gICAgdGFnbGluZTogJ0NsZWFuIGdyaWQgJiBoZWF0IHB1bXBzICgtMTIgTXQpJyxcbiAgICBidWlsZENvc3Q6IDIwLFxuICAgIGNvc3RQZXJUb246IDMwLFxuICAgIGVuZXJneU1XOiAwLjUsXG4gICAgY28yUmVkdWN0aW9uOiAxMixcbiAgICBjYXRlZ29yeTogJ3ByZXZlbnQnLFxuICAgIG1heFVuaXRzOiA1LFxuICAgIHRydXN0Qm9udXNPbkJ1aWxkOiA0LFxuICAgIGJhckNvbG9yOiAnIzIyYzU1ZScsXG4gICAgY29zdEJhclBjdDogMTAsXG4gICAgZW5lcmd5QmFyUGN0OiA2LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzY3J1YmJlcicsXG4gICAgbmFtZTogJ1BvaW50LVNvdXJjZSBTY3J1YmJlcicsXG4gICAgc2hvcnROYW1lOiAnU21va2VzdGFjaycsXG4gICAgdGFnbGluZTogJ0NhcHR1cmVzIDEyJSBmbHVlIENPMiAoLTEwIE10KScsXG4gICAgYnVpbGRDb3N0OiAzNSxcbiAgICBjb3N0UGVyVG9uOiA4NSxcbiAgICBlbmVyZ3lNVzogMS41LFxuICAgIGNvMlJlZHVjdGlvbjogMTAsXG4gICAgY2F0ZWdvcnk6ICdwb2ludCcsXG4gICAgbWF4VW5pdHM6IDMsXG4gICAgdHJ1c3RCb251c09uQnVpbGQ6IDIsXG4gICAgYmFyQ29sb3I6ICcjMDZiNmQ0JyxcbiAgICBjb3N0QmFyUGN0OiAyNCxcbiAgICBlbmVyZ3lCYXJQY3Q6IDE4LFxuICB9LFxuICB7XG4gICAgaWQ6ICd3ZWF0aGVyaW5nJyxcbiAgICBuYW1lOiAnUm9jayBXZWF0aGVyaW5nJyxcbiAgICBzaG9ydE5hbWU6ICdCYXNhbHQgU29pbCcsXG4gICAgdGFnbGluZTogJ0NydXNoZWQgYmFzYWx0IGxvY2tzIENPMiAoLTQgTXQpJyxcbiAgICBidWlsZENvc3Q6IDQwLFxuICAgIGNvc3RQZXJUb246IDEyMCxcbiAgICBlbmVyZ3lNVzogMC41LFxuICAgIGNvMlJlZHVjdGlvbjogNCxcbiAgICBjYXRlZ29yeTogJ3JlbW92YWwnLFxuICAgIG1heFVuaXRzOiAzLFxuICAgIHRydXN0Qm9udXNPbkJ1aWxkOiA2LFxuICAgIGJhckNvbG9yOiAnIzEwYjk4MScsXG4gICAgY29zdEJhclBjdDogMzQsXG4gICAgZW5lcmd5QmFyUGN0OiAxMCxcbiAgICB1bmxvY2tSZXF1aXJlbWVudDogJ0J1aWxkIDIgUHJldmVudGlvbiBvciBTY3J1YmJlciB1bml0cyB0byB1bmxvY2snLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkYWMnLFxuICAgIG5hbWU6ICdEaXJlY3QgQWlyIENhcHR1cmUnLFxuICAgIHNob3J0TmFtZTogJ0RBQyBGYW4gQXJyYXknLFxuICAgIHRhZ2xpbmU6ICc0MjAgcHBtIHRoaW4gYWlyICgtNSBNdCwgMTAgTVchKScsXG4gICAgYnVpbGRDb3N0OiA2NSxcbiAgICBjb3N0UGVyVG9uOiA0NTAsXG4gICAgZW5lcmd5TVc6IDEwLjAsXG4gICAgY28yUmVkdWN0aW9uOiA1LFxuICAgIGNhdGVnb3J5OiAncmVtb3ZhbCcsXG4gICAgbWF4VW5pdHM6IDQsXG4gICAgdHJ1c3RCb251c09uQnVpbGQ6IDAsXG4gICAgYmFyQ29sb3I6ICcjZjQzZjVlJyxcbiAgICBjb3N0QmFyUGN0OiAxMDAsXG4gICAgZW5lcmd5QmFyUGN0OiAxMDAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQlVJTERBQkxFX01BUDogUmVjb3JkPHN0cmluZywgQnVpbGRhYmxlQ29uZmlnPiA9IE9iamVjdC5mcm9tRW50cmllcyhcbiAgQlVJTERBQkxFUy5tYXAoKGIpID0+IFtiLmlkLCBiXSksXG4pO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIENhcmJvbiBCYWxhbmNlIExhYiEnLFxuICAgIGJvZHk6ICdMb29rIGF0IHRoZSBjZW50cmFsIEJhbGFuY2UgU2NhbGUuIFRoZSBsZWZ0IHNpZGUgaG9sZHMgQ08yIEVtaXNzaW9ucyAoMTAwIE10L3lyKS4gWW91ciBnb2FsIGlzIHRvIGJhbGFuY2UgdGhlIHNjYWxlIHRvIE5ldCBaZXJvICgwIE10KSBiZWZvcmUgWWVhciAyMDUwIScsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICB0aXRsZTogJ0NvbXBhcmUgVGhlcm1vZHluYW1pYyBDb3N0IEJhcnMnLFxuICAgIGJvZHk6ICdFYWNoIGNhcmQgYmVsb3cgc2hvd3MgJC90b24gQ08yIGFuZCBNVyBFbmVyZ3kuIFN0b3BwaW5nIENPMiBhdCB0aGUgc291cmNlIGNvc3RzIH4kMzAvdG9uLCB3aGlsZSBEaXJlY3QgQWlyIENhcHR1cmUgKHB1bGxpbmcgNDIwIHBwbSBmcm9tIHRoaW4gYWlyKSBjb3N0cyB+JDQ1MC90b24gYW5kIDIweCBtb3JlIGVuZXJneSEnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgdGl0bGU6ICdTdGVwIDE6IFByZXZlbnQgQnVsayBFbWlzc2lvbnMgRmlyc3QnLFxuICAgIGJvZHk6ICdTbWFydCBjbGltYXRlIGVuZ2luZWVycyBhbHdheXMgY3V0IGNoZWFwLCBlYXN5IGVtaXNzaW9ucyBmaXJzdC4gVHJ5IGJ1aWxkaW5nIHlvdXIgZmlyc3QgRW1pc3Npb25zIFByZXZlbnRpb24gaHViIG5vdyEnLFxuICAgIGhpZ2hsaWdodENhcmQ6ICdwcmV2ZW50aW9uJyxcbiAgICB3YWl0Rm9yQnVpbGQ6ICdwcmV2ZW50aW9uJyxcbiAgICBhY3Rpb25IaW50OiAnVGFwIFwiQnVpbGQgJDIwTVwiIG9uIEVtaXNzaW9ucyBQcmV2ZW50aW9uIGJlbG93LicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICB0aXRsZTogJ1N0ZXAgMjogUG93ZXIgWW91ciBDbGVhbiBHcmlkJyxcbiAgICBib2R5OiAnRXZlcnkgY2FwdHVyZSBtYWNoaW5lIG5lZWRzIENsZWFuIEVuZXJneSAoTVcpLiBJZiBkZW1hbmQgZXhjZWVkcyBjbGVhbiBzdXBwbHksIHRoZSBncmlkIHNob3J0LWNpcmN1aXRzIGFuZCBidXlzIGRpcnR5IGNvYWwgYmFja3VwISBCdWlsZCBhIENsZWFuIEVuZXJneSBGYW4gdG8gZ3JvdyB5b3VyIHN1cnBsdXMuJyxcbiAgICBoaWdobGlnaHRDYXJkOiAndHVyYmluZScsXG4gICAgd2FpdEZvckJ1aWxkOiAndHVyYmluZScsXG4gICAgYWN0aW9uSGludDogJ1RhcCBcIkJ1aWxkICQyNU1cIiBvbiBDbGVhbiBFbmVyZ3kgRmFuIGJlbG93LicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogNCxcbiAgICB0aXRsZTogJ1lvdSBBcmUgUmVhZHkgdG8gTGVhZCEnLFxuICAgIGJvZHk6ICdVc2UgUHJldmVudGlvbiAmIFNtb2tlc3RhY2sgU2NydWJiZXJzIGZvciB0aGUgZmlyc3QgOTAlIG9mIGVtaXNzaW9ucywgdW5sb2NrIFJvY2sgV2VhdGhlcmluZywgYW5kIHNhdmUgdGhlIHR1cnF1b2lzZSBEaXJlY3QgQWlyIENhcHR1cmUgZmFucyBmb3IgdGhlIHN0dWJib3JuIGZpbmFsIDEwJSByZXNpZHVhbCBDTzIhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgZmlyc3Rfc2NydWJiZXI6IHtcbiAgICBpZDogJ2ZpcnN0X3NjcnViYmVyJyxcbiAgICBraWNrZXI6ICdOZXcgU3lzdGVtIEFjdGl2ZScsXG4gICAgdGl0bGU6ICdQb2ludC1Tb3VyY2UgU21va2VzdGFjayBDYXB0dXJlJyxcbiAgICBib2R5OiAnSW5kdXN0cmlhbCBleGhhdXN0IGNvbnRhaW5zIGFib3V0IDEwLTE1JSBDTzJcdTIwMTRtb3JlIHRoYW4gMjUwIHRpbWVzIG1vcmUgY29uY2VudHJhdGVkIHRoYW4gb3BlbiBhaXIhIENhcHR1cmluZyBpdCByaWdodCBhdCB0aGUgc21va2VzdGFjayB0YWtlcyBtdWNoIGxlc3MgZW5lcmd5IHRoYW4gZmlzaGluZyBpdCBiYWNrIG91dCBvZiB0aGUgc2t5LicsXG4gICAgY2FsbG91dDogJ1BsYWluLUVuZ2xpc2ggVGlwOiBcIlBvaW50LVNvdXJjZVwiIG1lYW5zIGNhdGNoaW5nIHBvbGx1dGlvbiBhdCBhIHNpbmdsZSBwaXBlIG9yIGNoaW1uZXkgYmVmb3JlIGl0IHNwcmVhZHMgaW50byB0aGUgYXRtb3NwaGVyZS4nLFxuICAgIHRvbmU6ICdpbmZvJyxcbiAgfSxcbiAgdW5sb2NrX3dlYXRoZXJpbmc6IHtcbiAgICBpZDogJ3VubG9ja193ZWF0aGVyaW5nJyxcbiAgICBraWNrZXI6ICdSZXNlYXJjaCBVbmxvY2tlZCEnLFxuICAgIHRpdGxlOiAnRW5oYW5jZWQgUm9jayBXZWF0aGVyaW5nJyxcbiAgICBib2R5OiAnU3ByZWFkaW5nIGZpbmVseSBjcnVzaGVkIHZvbGNhbmljIGJhc2FsdCByb2NrIG9uIGZhcm1sYW5kIHNwZWVkcyB1cCBhIG5hdHVyYWwgZ2VvbG9naWNhbCByZWFjdGlvbiB0aGF0IHR1cm5zIGF0bW9zcGhlcmljIENPMiBpbnRvIHN0YWJsZSBtaW5lcmFsc1x1MjAxNHdoaWxlIGhlbHBpbmcgY3JvcHMgZ3JvdyEnLFxuICAgIGNhbGxvdXQ6ICdDby1CZW5lZml0OiBSb2NrIFdlYXRoZXJpbmcgdXNlcyB2ZXJ5IGxpdHRsZSBlbGVjdHJpY2l0eSBhbmQgYm9vc3RzIENvbW11bml0eSBUcnVzdCAoKzYlKSBieSBpbXByb3ZpbmcgbG9jYWwgc29pbCBoZWFsdGguJyxcbiAgICB0b25lOiAnZ29vZCcsXG4gIH0sXG4gIHJlc2lkdWFsX3pvbmU6IHtcbiAgICBpZDogJ3Jlc2lkdWFsX3pvbmUnLFxuICAgIGtpY2tlcjogJ0ZpbmFsIDEwJSBNaWxlc3RvbmUhJyxcbiAgICB0aXRsZTogJ1RpbWUgZm9yIFJlc2lkdWFsIENsZWFudXAgKERBQyknLFxuICAgIGJvZHk6ICdHcmVhdCBlbmdpbmVlcmluZyEgWW91IGhhdmUgY2xlYXJlZCBhbGwgcHJldmVudGFibGUgYW5kIHNtb2tlc3RhY2sgZW1pc3Npb25zLiBPbmx5IDEwIE10IG9mIFwiUmVzaWR1YWwgRW1pc3Npb25zXCIgKGZyb20gcGxhbmVzLCBzaGlwcGluZywgYW5kIGFncmljdWx0dXJlKSByZW1haW4uJyxcbiAgICBjYWxsb3V0OiAnVGhpcyBpcyB0aGUgZXhhY3Qgam9iIERpcmVjdCBBaXIgQ2FwdHVyZSAoREFDKSB3YXMgYnVpbHQgZm9yISBQb3dlciB5b3VyIHR1cnF1b2lzZSBEQUMgZmFucyB3aXRoIHN1cnBsdXMgQ2xlYW4gRW5lcmd5IHRvIHJlYWNoIE5ldCBaZXJvLicsXG4gICAgdG9uZTogJ2dvb2QnLFxuICB9LFxuICBmaXJzdF9zaG9ydF9jaXJjdWl0OiB7XG4gICAgaWQ6ICdmaXJzdF9zaG9ydF9jaXJjdWl0JyxcbiAgICBraWNrZXI6ICdHcmlkIE92ZXJsb2FkIEFsZXJ0IScsXG4gICAgdGl0bGU6ICdHcmlkIFNob3J0LUNpcmN1aXQgJiBEaXJ0eSBCYWNrdXAnLFxuICAgIGJvZHk6ICdZb3VyIGNhcHR1cmUgbWFjaGluZXMgZGVtYW5kZWQgbW9yZSBlbGVjdHJpY2l0eSAoTVcpIHRoYW4geW91ciBDbGVhbiBFbmVyZ3kgRmFucyBjb3VsZCBzdXBwbHkhIFRoZSBncmlkIHNob3J0LWNpcmN1aXRlZCBhbmQgYXV0b21hdGljYWxseSBzd2l0Y2hlZCBvbiBhIERpcnR5IENvYWwgQmFja3VwIGdlbmVyYXRvci4nLFxuICAgIGNhbGxvdXQ6ICdSZWNvdmVyeTogQnVpbGQgbW9yZSBDbGVhbiBFbmVyZ3kgRmFucyAoKzEwIE1XKSBvciByZW1vdmUgKC0pIGEgcG93ZXItaHVuZ3J5IERBQyBmYW4gc28gY2xlYW4gcG93ZXIgc3RheXMgYWhlYWQgb2YgZGVtYW5kLicsXG4gICAgdG9uZTogJ2RhbmdlcicsXG4gIH0sXG4gIGZpcnN0X3Blcm1pdF9mcmVlemU6IHtcbiAgICBpZDogJ2ZpcnN0X3Blcm1pdF9mcmVlemUnLFxuICAgIGtpY2tlcjogJ0NvbW11bml0eSBBY3Rpb24hJyxcbiAgICB0aXRsZTogJ1Blcm1pdCBGcmVlemUgb24gTmV3IFR1cmJpbmVzJyxcbiAgICBib2R5OiAnQ29tbXVuaXR5IFRydXN0IGRyb3BwZWQgYmVsb3cgMzUlISBMb2NhbCByZXNpZGVudHMgcGF1c2VkIG5ldyBjb25zdHJ1Y3Rpb24gcGVybWl0cyBmb3IgQ2xlYW4gRW5lcmd5IEZhbnMgdW50aWwgdGhleSBzZWUgcmVzcG9uc2libGUgY2xpbWF0ZSBjaG9pY2VzLicsXG4gICAgY2FsbG91dDogJ0hvdyB0byBSZWJ1aWxkIFRydXN0OiBBdm9pZCBkaXJ0eSBiYWNrdXAgcG93ZXIsIGJ1aWxkIEVtaXNzaW9ucyBQcmV2ZW50aW9uIG9yIFJvY2sgV2VhdGhlcmluZywgYW5kIHdhaXQgYSBmZXcgc2Vjb25kcyBmb3IgdHJ1c3QgdG8gcmVjb3ZlciBhYm92ZSA0NSUuJyxcbiAgICB0b25lOiAnd2FybicsXG4gIH0sXG4gIGVhcmx5X2RhY193YXJuaW5nOiB7XG4gICAgaWQ6ICdlYXJseV9kYWNfd2FybmluZycsXG4gICAga2lja2VyOiAnVGhlcm1vZHluYW1pYyBSZWFsaXR5IENoZWNrIScsXG4gICAgdGl0bGU6ICdXaHkgTm90IFVzZSBEQUMgZm9yIEV2ZXJ5dGhpbmc/JyxcbiAgICBib2R5OiAnT3BlbiBhaXIgaXMgb25seSAwLjA0JSBDTzIgKDQyMCBwYXJ0cyBwZXIgbWlsbGlvbikuIFB1bGxpbmcgZGlsdXRlIENPMiBvdXQgb2YgdGhpbiBhaXIgdGFrZXMgfjIweCBtb3JlIGVuZXJneSBwZXIgdG9uIHRoYW4gcHJldmVudGluZyBlbWlzc2lvbnMgYXQgdGhlIHNvdXJjZSEnLFxuICAgIGNhbGxvdXQ6ICdDb21tdW5pdHkgUHVzaGJhY2s6IFJ1bm5pbmcgZXhwZW5zaXZlIERBQyBmYW5zIHdoaWxlIGhpZ2gtcG9sbHV0aW9uIHNvdXJjZXMgcmVtYWluIHVuZml4ZWQgbG93ZXJzIENvbW11bml0eSBUcnVzdC4gQ3V0IGJ1bGsgZW1pc3Npb25zIGZpcnN0IScsXG4gICAgdG9uZTogJ3dhcm4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX1RFUk1TOiBHbG9zc2FyeVRlcm1bXSA9IFtcbiAge1xuICAgIHRlcm06ICc0MjAgcHBtICgwLjA0JSBDTzIpJyxcbiAgICBkZWZpbml0aW9uOiAnUGFydHMgcGVyIG1pbGxpb24uIE91dCBvZiBldmVyeSAxLDAwMCwwMDAgYWlyIG1vbGVjdWxlcywgb25seSBhYm91dCA0MjAgYXJlIENPMi4gVGhhdCBpcyB3aHkgcHVsbGluZyBDTzIgZnJvbSBvcGVuIGFpciByZXF1aXJlcyBtb3ZpbmcgbWFzc2l2ZSB2b2x1bWVzIG9mIGFpciB0aHJvdWdoIGJpZyBmYW5zLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVGhlcm1vZHluYW1pYyBDb3N0JyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIG1pbmltdW0gZW5lcmd5IHJlcXVpcmVkIGJ5IHBoeXNpY3MgdG8gc2VwYXJhdGUgbWl4ZWQgZ2FzZXMuIFNlcGFyYXRpbmcgZGlsdXRlIENPMiBmcm9tIG9wZW4gYWlyIHRha2VzIHJvdWdobHkgMjB4IG1vcmUgZW5lcmd5IHRoYW4gc3RvcHBpbmcgaXQgYXQgYSBwb3dlciBwbGFudC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VtaXNzaW9ucyBQcmV2ZW50aW9uJyxcbiAgICBkZWZpbml0aW9uOiAnU3RvcHBpbmcgQ08yIGZyb20gYmVpbmcgY3JlYXRlZCBpbiB0aGUgZmlyc3QgcGxhY2UgdXNpbmcgY2xlYW4gZWxlY3RyaWNpdHksIGhlYXQgcHVtcHMsIGFuZCBlZmZpY2llbmN5LiBBbHdheXMgdGhlIGNoZWFwZXN0ICgkL3RvbikgYW5kIGZhc3Rlc3QgY2xpbWF0ZSB0b29sLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUG9pbnQtU291cmNlIENhcHR1cmUnLFxuICAgIGRlZmluaXRpb246ICdTY3J1YmJlcnMgbW91bnRlZCBkaXJlY3RseSBvbiBmYWN0b3J5IHNtb2tlc3RhY2tzIHdoZXJlIENPMiBpcyBjb25jZW50cmF0ZWQgKH4xMiUpLCBtYWtpbmcgY2FwdHVyZSBtdWNoIGVhc2llciB0aGFuIG9wZW4gYWlyLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRW5oYW5jZWQgUm9jayBXZWF0aGVyaW5nJyxcbiAgICBkZWZpbml0aW9uOiAnU3ByZWFkaW5nIGNydXNoZWQgdm9sY2FuaWMgcm9jayAoYmFzYWx0KSBvbiBmaWVsZHMgc28gcmFpbiBhbmQgQ08yIG5hdHVyYWxseSByZWFjdCBpbnRvIHNhZmUgbGltZXN0b25lLWxpa2UgbWluZXJhbHMgd2hpbGUgZW5yaWNoaW5nIHNvaWwuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdEaXJlY3QgQWlyIENhcHR1cmUgKERBQyknLFxuICAgIGRlZmluaXRpb246ICdUdXJxdW9pc2UgZmFuIGFycmF5cyB0aGF0IHB1bGwgYW1iaWVudCBhaXIgYWNyb3NzIGNoZW1pY2FsIGZpbHRlcnMgdG8gcmVtb3ZlIENPMi4gVml0YWwgZm9yIGNsZWFuaW5nIHVwIHRoZSBsYXN0IDUtMTAlIHJlc2lkdWFsIGVtaXNzaW9uc1x1MjAxNG9ubHkgd2hlbiBwb3dlcmVkIGJ5IHN1cnBsdXMgY2xlYW4gZW5lcmd5LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUmVzaWR1YWwgRW1pc3Npb25zICYgTmV0IFplcm8nLFxuICAgIGRlZmluaXRpb246ICdUaGUgaGFyZGVzdC10by1lbGltaW5hdGUgNS0xMCUgb2YgQ08yIChsaWtlIGxvbmctaGF1bCBmbGlnaHRzIGFuZCBmYXJtaW5nKS4gTmV0IFplcm8gaGFwcGVucyB3aGVuIHJlbW92YWxzIGNvbXBsZXRlbHkgYmFsYW5jZSBhbnkgcmVtYWluaW5nIGVtaXNzaW9ucy4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgQlVJTERBQkxFX01BUCwgQ09OQ0VQVF9QT1BVUFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi4vY29uZmlnL2NsaW1hdGVEYXRhJztcbmltcG9ydCB0eXBlIHsgQnVpbGRhYmxlSWQsIENvbmNlcHRQb3B1cCwgU2NyZWVuU3RhdGUsIFNpbVN0YXRlU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgc3RhdGVDaGFuZ2VkOiAoc25hcHNob3Q6IFNpbVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIGJ1aWx0OiAoaWQ6IEJ1aWxkYWJsZUlkLCBjb3VudDogbnVtYmVyKSA9PiB2b2lkO1xuICByZWZ1bmRlZDogKGlkOiBCdWlsZGFibGVJZCwgY291bnQ6IG51bWJlcikgPT4gdm9pZDtcbiAgc2hvcnRDaXJjdWl0OiAoKSA9PiB2b2lkO1xuICBwZXJtaXRGcmVlemU6ICgpID0+IHZvaWQ7XG4gIHBvcHVwOiAocG9wdXA6IENvbmNlcHRQb3B1cCkgPT4gdm9pZDtcbiAgbmV0WmVyb1JlYWNoZWQ6ICgpID0+IHZvaWQ7XG4gIGVuZGVkOiAod29uOiBib29sZWFuLCBzbmFwc2hvdDogU2ltU3RhdGVTbmFwc2hvdCkgPT4gdm9pZDtcbn1cblxuY29uc3QgU1RBUlRfWUVBUiA9IDIwMjY7XG5jb25zdCBFTkRfWUVBUiA9IDIwNTA7XG5jb25zdCBTRUNPTkRTX1BFUl9ZRUFSID0gNy41OyAvLyAyNCB5ZWFycyAqIDcuNXMgPSAxODBzIGZ1bGwgcnVuXG5jb25zdCBHUkFOVF9JTlRFUlZBTF9TID0gMTAuMDtcbmNvbnN0IEJBU0VfR1JBTlRfTSA9IDQ1O1xuY29uc3QgQkFTRUxJTkVfRU1JU1NJT05TID0gMTAwOyAvLyA5MCBNdCBwcmV2ZW50YWJsZS9wb2ludC1zb3VyY2UgKyAxMCBNdCByZXNpZHVhbCBmbG9vclxuY29uc3QgUkVTSURVQUxfRkxPT1IgPSAxMDtcbmNvbnN0IEJBU0VfQ0xFQU5fU1VQUExZX01XID0gMTg7XG5jb25zdCBORVRfWkVST19IT0xEX1RBUkdFVCA9IDUuMDtcblxuZXhwb3J0IGNsYXNzIENsaW1hdGVTaW11bGF0aW9uIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyB3b24gPSBmYWxzZTtcbiAgcHVibGljIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgZWxhcHNlZFNlY29uZHMgPSAwO1xuICBwcml2YXRlIGJ1ZGdldCA9IDMyMDtcbiAgcHJpdmF0ZSBncmFudFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaG9ydENpcmN1aXRUaW1lciA9IDA7XG4gIHByaXZhdGUgc2hvcnRDaXJjdWl0Q291bnQgPSAwO1xuICBwcml2YXRlIHBlcm1pdEZyZWV6ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwZXJtaXRGcmVlemVDb3VudCA9IDA7XG4gIHByaXZhdGUgY29tbXVuaXR5VHJ1c3QgPSA3NTtcbiAgcHJpdmF0ZSBuZXRaZXJvSG9sZFNlY29uZHMgPSAwO1xuICBwcml2YXRlIHdhc05ldFplcm8gPSBmYWxzZTtcbiAgcHJpdmF0ZSB3ZWF0aGVyaW5nVW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBncmVlbndhc2hXYXJuaW5nID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBjb3VudHM6IFJlY29yZDxCdWlsZGFibGVJZCwgbnVtYmVyPiA9IHtcbiAgICB0dXJiaW5lOiAxLFxuICAgIHByZXZlbnRpb246IDAsXG4gICAgc2NydWJiZXI6IDAsXG4gICAgd2VhdGhlcmluZzogMCxcbiAgICBkYWM6IDAsXG4gIH07XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlUG9wdXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VlblBvcHVwcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHRvdGFsU3BlbmRPbkNhcmJvbiA9IDA7XG4gIHByaXZhdGUgdG90YWxUb25zQWRkcmVzc2VkID0gMDtcblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy53b24gPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZFNlY29uZHMgPSAwO1xuICAgIHRoaXMuYnVkZ2V0ID0gMzIwO1xuICAgIHRoaXMuZ3JhbnRUaW1lciA9IDA7XG4gICAgdGhpcy5zaG9ydENpcmN1aXRUaW1lciA9IDA7XG4gICAgdGhpcy5zaG9ydENpcmN1aXRDb3VudCA9IDA7XG4gICAgdGhpcy5wZXJtaXRGcmVlemVUaW1lciA9IDA7XG4gICAgdGhpcy5wZXJtaXRGcmVlemVDb3VudCA9IDA7XG4gICAgdGhpcy5jb21tdW5pdHlUcnVzdCA9IDc1O1xuICAgIHRoaXMubmV0WmVyb0hvbGRTZWNvbmRzID0gMDtcbiAgICB0aGlzLndhc05ldFplcm8gPSBmYWxzZTtcbiAgICB0aGlzLndlYXRoZXJpbmdVbmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMuZ3JlZW53YXNoV2FybmluZyA9IGZhbHNlO1xuICAgIHRoaXMuY291bnRzID0ge1xuICAgICAgdHVyYmluZTogMSxcbiAgICAgIHByZXZlbnRpb246IDAsXG4gICAgICBzY3J1YmJlcjogMCxcbiAgICAgIHdlYXRoZXJpbmc6IDAsXG4gICAgICBkYWM6IDAsXG4gICAgfTtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gIXNraXBUdXRvcmlhbDtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5hY3RpdmVQb3B1cElkID0gbnVsbDtcbiAgICB0aGlzLnNlZW5Qb3B1cHMuY2xlYXIoKTtcbiAgICB0aGlzLnRvdGFsU3BlbmRPbkNhcmJvbiA9IDA7XG4gICAgdGhpcy50b3RhbFRvbnNBZGRyZXNzZWQgPSAwO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsQWN0aXZlKSByZXR1cm47XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXArKztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzUG9wdXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlUG9wdXBJZCkge1xuICAgICAgdGhpcy5hY3RpdmVQb3B1cElkID0gbnVsbDtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUG9wdXAoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Qb3B1cHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIGNvbnN0IHBvcHVwID0gQ09OQ0VQVF9QT1BVUFNbaWRdO1xuICAgIGlmICghcG9wdXApIHJldHVybjtcbiAgICB0aGlzLnNlZW5Qb3B1cHMuYWRkKGlkKTtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwSWQgPSBpZDtcbiAgICB0aGlzLmVtaXQoJ3BvcHVwJywgcG9wdXApO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgY2FuQnVpbGQoaWQ6IEJ1aWxkYWJsZUlkKTogeyBvazogYm9vbGVhbjsgcmVhc29uPzogc3RyaW5nIH0ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ05vdCBwbGF5aW5nJyB9O1xuICAgIGNvbnN0IGNmZyA9IEJVSUxEQUJMRV9NQVBbaWRdO1xuICAgIGlmICghY2ZnKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1Vua25vd24nIH07XG4gICAgaWYgKGlkID09PSAnd2VhdGhlcmluZycgJiYgIXRoaXMud2VhdGhlcmluZ1VubG9ja2VkKSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ0xvY2tlZCcgfTtcbiAgICB9XG4gICAgaWYgKGlkID09PSAndHVyYmluZScgJiYgdGhpcy5wZXJtaXRGcmVlemVUaW1lciA+IDApIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnUGVybWl0IEZyZWV6ZScgfTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY291bnRzW2lkXSA+PSBjZmcubWF4VW5pdHMpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnTWF4IEJ1aWx0JyB9O1xuICAgIH1cbiAgICBpZiAodGhpcy5idWRnZXQgPCBjZmcuYnVpbGRDb3N0KSB7XG4gICAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ05lZWQgJCcgKyBjZmcuYnVpbGRDb3N0ICsgJ00nIH07XG4gICAgfVxuICAgIHJldHVybiB7IG9rOiB0cnVlIH07XG4gIH1cblxuICBwdWJsaWMgYnVpbGQoaWQ6IEJ1aWxkYWJsZUlkKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY2hlY2sgPSB0aGlzLmNhbkJ1aWxkKGlkKTtcbiAgICBpZiAoIWNoZWNrLm9rKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBjZmcgPSBCVUlMREFCTEVfTUFQW2lkXTtcbiAgICB0aGlzLmJ1ZGdldCAtPSBjZmcuYnVpbGRDb3N0O1xuICAgIHRoaXMuY291bnRzW2lkXSArPSAxO1xuXG4gICAgaWYgKGNmZy50cnVzdEJvbnVzT25CdWlsZCA+IDApIHtcbiAgICAgIHRoaXMuY29tbXVuaXR5VHJ1c3QgPSBNYXRoLm1pbigxMDAsIHRoaXMuY29tbXVuaXR5VHJ1c3QgKyBjZmcudHJ1c3RCb251c09uQnVpbGQpO1xuICAgIH1cblxuICAgIGlmIChjZmcuY28yUmVkdWN0aW9uID4gMCkge1xuICAgICAgdGhpcy50b3RhbFNwZW5kT25DYXJib24gKz0gY2ZnLmNvc3RQZXJUb24gKiBjZmcuY28yUmVkdWN0aW9uO1xuICAgICAgdGhpcy50b3RhbFRvbnNBZGRyZXNzZWQgKz0gY2ZnLmNvMlJlZHVjdGlvbjtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ2J1aWx0JywgaWQsIHRoaXMuY291bnRzW2lkXSk7XG5cbiAgICAvLyBDaGVjayB0dXRvcmlhbCBpbnRlcmFjdGl2ZSBidWlsZCBzdGVwXG4gICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgICBpZiAoc3RlcD8ud2FpdEZvckJ1aWxkID09PSBpZCkge1xuICAgICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVubG9jayBFbmhhbmNlZCBSb2NrIFdlYXRoZXJpbmcgYWZ0ZXIgMiBQcmV2ZW50aW9uIG9yIFNjcnViYmVyIGJ1aWxkc1xuICAgIGlmICghdGhpcy53ZWF0aGVyaW5nVW5sb2NrZWQgJiYgdGhpcy5jb3VudHMucHJldmVudGlvbiArIHRoaXMuY291bnRzLnNjcnViYmVyID49IDIpIHtcbiAgICAgIHRoaXMud2VhdGhlcmluZ1VubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMudHJpZ2dlclBvcHVwKCd1bmxvY2tfd2VhdGhlcmluZycpO1xuICAgIH1cblxuICAgIC8vIEZpcnN0IHBvaW50LXNvdXJjZSBzY3J1YmJlciBleHBsYW5hdGlvblxuICAgIGlmIChpZCA9PT0gJ3NjcnViYmVyJyAmJiB0aGlzLmNvdW50cy5zY3J1YmJlciA9PT0gMSkge1xuICAgICAgdGhpcy50cmlnZ2VyUG9wdXAoJ2ZpcnN0X3NjcnViYmVyJyk7XG4gICAgfVxuXG4gICAgLy8gRWFybHkgREFDIHdhcm5pbmcgaWYgcHJldmVudGFibGUgZW1pc3Npb25zIGFyZSBzdGlsbCBoaWdoICg+NDAgTXQgbGVmdClcbiAgICBjb25zdCBwcmV2ZW50YWJsZUxlZnQgPSB0aGlzLmdldFByZXZlbnRhYmxlUmVtYWluaW5nKCk7XG4gICAgaWYgKGlkID09PSAnZGFjJyAmJiBwcmV2ZW50YWJsZUxlZnQgPiA0MCkge1xuICAgICAgdGhpcy5jb21tdW5pdHlUcnVzdCA9IE1hdGgubWF4KDAsIHRoaXMuY29tbXVuaXR5VHJ1c3QgLSAxMik7XG4gICAgICB0aGlzLnRyaWdnZXJQb3B1cCgnZWFybHlfZGFjX3dhcm5pbmcnKTtcbiAgICB9XG5cbiAgICAvLyBSZXNpZHVhbCB6b25lIG1pbGVzdG9uZSB3aGVuIHByZXZlbnRhYmxlICYgc2NydWJiZXIgZW1pc3Npb25zIGFyZSBjbGVhcmVkXG4gICAgaWYgKHByZXZlbnRhYmxlTGVmdCA8PSAwICYmICF0aGlzLnNlZW5Qb3B1cHMuaGFzKCdyZXNpZHVhbF96b25lJykpIHtcbiAgICAgIHRoaXMudHJpZ2dlclBvcHVwKCdyZXNpZHVhbF96b25lJyk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaW1tZWRpYXRlIGdyaWQgb3ZlcmxvYWQgLT4gc2hvcnQgY2lyY3VpdFxuICAgIHRoaXMuY2hlY2tHcmlkT3ZlcmxvYWQoKTtcbiAgICB0aGlzLmNoZWNrVHJ1c3RQZXJtaXRGcmVlemUoKTtcblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVmdW5kKGlkOiBCdWlsZGFibGVJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGlkID09PSAndHVyYmluZScgJiYgdGhpcy5jb3VudHMudHVyYmluZSA8PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuY291bnRzW2lkXSA8PSAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBjZmcgPSBCVUlMREFCTEVfTUFQW2lkXTtcbiAgICB0aGlzLmNvdW50c1tpZF0gLT0gMTtcbiAgICB0aGlzLmJ1ZGdldCArPSBNYXRoLnJvdW5kKGNmZy5idWlsZENvc3QgKiAwLjUpO1xuICAgIHRoaXMuZW1pdCgncmVmdW5kZWQnLCBpZCwgdGhpcy5jb3VudHNbaWRdKTtcbiAgICB0aGlzLmNoZWNrR3JpZE92ZXJsb2FkKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q2xlYW5TdXBwbHlNVygpOiBudW1iZXIge1xuICAgIGNvbnN0IGJhc2UgPSBCQVNFX0NMRUFOX1NVUFBMWV9NVyArICh0aGlzLmNvdW50cy50dXJiaW5lIC0gMSkgKiAxMDtcbiAgICAvLyBEdXJpbmcgc2hvcnQgY2lyY3VpdCwgZWZmZWN0aXZlIGNsZWFuIGdyaWQgY2FwYWNpdHkgdGVtcG9yYXJpbHkgZGlwcyBieSAyNSVcbiAgICByZXR1cm4gdGhpcy5zaG9ydENpcmN1aXRUaW1lciA+IDAgPyBNYXRoLnJvdW5kKGJhc2UgKiAwLjc1KSA6IGJhc2U7XG4gIH1cblxuICBwcml2YXRlIGdldFBvd2VyRGVtYW5kTVcoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gKFxuICAgICAgdGhpcy5jb3VudHMucHJldmVudGlvbiAqIEJVSUxEQUJMRV9NQVAucHJldmVudGlvbi5lbmVyZ3lNVyArXG4gICAgICB0aGlzLmNvdW50cy5zY3J1YmJlciAqIEJVSUxEQUJMRV9NQVAuc2NydWJiZXIuZW5lcmd5TVcgK1xuICAgICAgdGhpcy5jb3VudHMud2VhdGhlcmluZyAqIEJVSUxEQUJMRV9NQVAud2VhdGhlcmluZy5lbmVyZ3lNVyArXG4gICAgICB0aGlzLmNvdW50cy5kYWMgKiBCVUlMREFCTEVfTUFQLmRhYy5lbmVyZ3lNV1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGdldFByZXZlbnRhYmxlUmVtYWluaW5nKCk6IG51bWJlciB7XG4gICAgY29uc3QgcHJldmVudGVkID1cbiAgICAgIHRoaXMuY291bnRzLnByZXZlbnRpb24gKiBCVUlMREFCTEVfTUFQLnByZXZlbnRpb24uY28yUmVkdWN0aW9uICtcbiAgICAgIHRoaXMuY291bnRzLnNjcnViYmVyICogQlVJTERBQkxFX01BUC5zY3J1YmJlci5jbzJSZWR1Y3Rpb247XG4gICAgcmV0dXJuIE1hdGgubWF4KDAsIEJBU0VMSU5FX0VNSVNTSU9OUyAtIFJFU0lEVUFMX0ZMT09SIC0gcHJldmVudGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tHcmlkT3ZlcmxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcmF3U3VwcGx5ID0gQkFTRV9DTEVBTl9TVVBQTFlfTVcgKyAodGhpcy5jb3VudHMudHVyYmluZSAtIDEpICogMTA7XG4gICAgY29uc3QgZGVtYW5kID0gdGhpcy5nZXRQb3dlckRlbWFuZE1XKCk7XG4gICAgaWYgKGRlbWFuZCA+IHJhd1N1cHBseSAmJiB0aGlzLnNob3J0Q2lyY3VpdFRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuc2hvcnRDaXJjdWl0VGltZXIgPSA4LjA7XG4gICAgICB0aGlzLnNob3J0Q2lyY3VpdENvdW50ICs9IDE7XG4gICAgICB0aGlzLmNvbW11bml0eVRydXN0ID0gTWF0aC5tYXgoMCwgdGhpcy5jb21tdW5pdHlUcnVzdCAtIDE2KTtcbiAgICAgIHRoaXMuZW1pdCgnc2hvcnRDaXJjdWl0Jyk7XG4gICAgICB0aGlzLnRyaWdnZXJQb3B1cCgnZmlyc3Rfc2hvcnRfY2lyY3VpdCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tUcnVzdFBlcm1pdEZyZWV6ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jb21tdW5pdHlUcnVzdCA8IDM1ICYmIHRoaXMucGVybWl0RnJlZXplVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5wZXJtaXRGcmVlemVUaW1lciA9IDEwLjA7XG4gICAgICB0aGlzLnBlcm1pdEZyZWV6ZUNvdW50ICs9IDE7XG4gICAgICB0aGlzLmVtaXQoJ3Blcm1pdEZyZWV6ZScpO1xuICAgICAgdGhpcy50cmlnZ2VyUG9wdXAoJ2ZpcnN0X3Blcm1pdF9mcmVlemUnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgLy8gUGF1c2Ugc2ltdWxhdGlvbiBjbG9jayB3aGlsZSBhbiBlZHVjYXRpb25hbCBjb25jZXB0IG1vZGFsIGlzIG9wZW5cbiAgICBpZiAodGhpcy5hY3RpdmVQb3B1cElkICE9PSBudWxsKSByZXR1cm47XG5cbiAgICBjb25zdCBkdCA9IE1hdGgubWluKE1hdGgubWF4KGR0U2Vjb25kcywgMCksIDAuMjUpO1xuICAgIHRoaXMuZWxhcHNlZFNlY29uZHMgKz0gZHQ7XG5cbiAgICAvLyBHcmFudCBpbmNvbWUgY3ljbGVcbiAgICB0aGlzLmdyYW50VGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMuZ3JhbnRUaW1lciA+PSBHUkFOVF9JTlRFUlZBTF9TKSB7XG4gICAgICB0aGlzLmdyYW50VGltZXIgLT0gR1JBTlRfSU5URVJWQUxfUztcbiAgICAgIGNvbnN0IHRydXN0TXVsdGlwbGllciA9IDAuNzUgKyAodGhpcy5jb21tdW5pdHlUcnVzdCAvIDEwMCkgKiAwLjU7XG4gICAgICB0aGlzLmJ1ZGdldCArPSBNYXRoLnJvdW5kKEJBU0VfR1JBTlRfTSAqIHRydXN0TXVsdGlwbGllcik7XG4gICAgfVxuXG4gICAgLy8gU2hvcnQtY2lyY3VpdCB0aW1lciAmIGNvbnRpbnVvdXMgb3ZlcmxvYWQgY2hlY2tcbiAgICBpZiAodGhpcy5zaG9ydENpcmN1aXRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc2hvcnRDaXJjdWl0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNob3J0Q2lyY3VpdFRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuc2hvcnRDaXJjdWl0VGltZXIgPT09IDApIHtcbiAgICAgICAgdGhpcy5jaGVja0dyaWRPdmVybG9hZCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNoZWNrR3JpZE92ZXJsb2FkKCk7XG4gICAgfVxuXG4gICAgLy8gR3JlZW53YXNoaW5nIHRydXN0IGRyYWluIGlmIERBQyBpcyBydW5uaW5nIHdoaWxlIHByZXZlbnRhYmxlIGVtaXNzaW9ucyA+IDQwIE10XG4gICAgY29uc3QgcHJldmVudGFibGVMZWZ0ID0gdGhpcy5nZXRQcmV2ZW50YWJsZVJlbWFpbmluZygpO1xuICAgIHRoaXMuZ3JlZW53YXNoV2FybmluZyA9IHRoaXMuY291bnRzLmRhYyA+IDAgJiYgcHJldmVudGFibGVMZWZ0ID4gNDA7XG4gICAgaWYgKHRoaXMuZ3JlZW53YXNoV2FybmluZykge1xuICAgICAgdGhpcy5jb21tdW5pdHlUcnVzdCA9IE1hdGgubWF4KDAsIHRoaXMuY29tbXVuaXR5VHJ1c3QgLSAyLjIgKiBkdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNob3J0Q2lyY3VpdFRpbWVyIDw9IDApIHtcbiAgICAgIC8vIFN0ZWFkeSB0cnVzdCByZWNvdmVyeSB3aGVuIG9wZXJhdGluZyBjbGVhbmx5XG4gICAgICB0aGlzLmNvbW11bml0eVRydXN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLmNvbW11bml0eVRydXN0ICsgMS40ICogZHQpO1xuICAgIH1cblxuICAgIC8vIFBlcm1pdCBmcmVlemUgdGltZXJcbiAgICBpZiAodGhpcy5wZXJtaXRGcmVlemVUaW1lciA+IDApIHtcbiAgICAgIHRoaXMucGVybWl0RnJlZXplVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnBlcm1pdEZyZWV6ZVRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuY29tbXVuaXR5VHJ1c3QgPj0gNDgpIHtcbiAgICAgICAgdGhpcy5wZXJtaXRGcmVlemVUaW1lciA9IDA7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2hlY2tUcnVzdFBlcm1pdEZyZWV6ZSgpO1xuICAgIH1cblxuICAgIC8vIE5ldCBaZXJvIHRyYWNraW5nXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuZ2V0U25hcHNob3QoKTtcbiAgICBpZiAoc25hcC5uZXRDTzIgPD0gMCAmJiB0aGlzLnNob3J0Q2lyY3VpdFRpbWVyIDw9IDApIHtcbiAgICAgIGlmICghdGhpcy53YXNOZXRaZXJvKSB7XG4gICAgICAgIHRoaXMud2FzTmV0WmVybyA9IHRydWU7XG4gICAgICAgIHRoaXMuZW1pdCgnbmV0WmVyb1JlYWNoZWQnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMubmV0WmVyb0hvbGRTZWNvbmRzICs9IGR0O1xuICAgICAgaWYgKHRoaXMubmV0WmVyb0hvbGRTZWNvbmRzID49IE5FVF9aRVJPX0hPTERfVEFSR0VUKSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgdGhpcy53b24gPSB0cnVlO1xuICAgICAgICBjb25zdCBmaW5hbFNuYXAgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgZmluYWxTbmFwKTtcbiAgICAgICAgdGhpcy5lbWl0KCdlbmRlZCcsIHRydWUsIGZpbmFsU25hcCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5uZXRaZXJvSG9sZFNlY29uZHMgPSBNYXRoLm1heCgwLCB0aGlzLm5ldFplcm9Ib2xkU2Vjb25kcyAtIGR0ICogMS41KTtcbiAgICAgIGlmIChzbmFwLm5ldENPMiA+IDApIHRoaXMud2FzTmV0WmVybyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIDIwNTAgRGVhZGxpbmUgY2hlY2tcbiAgICBpZiAoc25hcC55ZWFyID49IEVORF9ZRUFSKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLndvbiA9IHNuYXAubmV0Q08yIDw9IDAgJiYgdGhpcy5zaG9ydENpcmN1aXRUaW1lciA8PSAwO1xuICAgICAgY29uc3QgZmluYWxTbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCBmaW5hbFNuYXApO1xuICAgICAgdGhpcy5lbWl0KCdlbmRlZCcsIHRoaXMud29uLCBmaW5hbFNuYXApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogU2ltU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgcHJldmVudGFibGVSZW1haW5pbmcgPSB0aGlzLmdldFByZXZlbnRhYmxlUmVtYWluaW5nKCk7XG4gICAgY29uc3QgZGlydHlCYWNrdXBDTzIgPSB0aGlzLnNob3J0Q2lyY3VpdFRpbWVyID4gMCA/IDE4IDogMDtcbiAgICBjb25zdCB0b3RhbEVtaXNzaW9ucyA9IHByZXZlbnRhYmxlUmVtYWluaW5nICsgUkVTSURVQUxfRkxPT1IgKyBkaXJ0eUJhY2t1cENPMjtcblxuICAgIGNvbnN0IHRvdGFsUmVtb3ZhbCA9XG4gICAgICB0aGlzLmNvdW50cy53ZWF0aGVyaW5nICogQlVJTERBQkxFX01BUC53ZWF0aGVyaW5nLmNvMlJlZHVjdGlvbiArXG4gICAgICB0aGlzLmNvdW50cy5kYWMgKiBCVUlMREFCTEVfTUFQLmRhYy5jbzJSZWR1Y3Rpb247XG5cbiAgICBjb25zdCBuZXRDTzIgPSB0b3RhbEVtaXNzaW9ucyAtIHRvdGFsUmVtb3ZhbDtcbiAgICBjb25zdCBjbGVhblN1cHBseU1XID0gdGhpcy5nZXRDbGVhblN1cHBseU1XKCk7XG4gICAgY29uc3QgcG93ZXJEZW1hbmRNVyA9IE1hdGgucm91bmQodGhpcy5nZXRQb3dlckRlbWFuZE1XKCkgKiAxMCkgLyAxMDtcbiAgICBjb25zdCB5ZWFyID0gTWF0aC5taW4oRU5EX1lFQVIsIFNUQVJUX1lFQVIgKyBNYXRoLmZsb29yKHRoaXMuZWxhcHNlZFNlY29uZHMgLyBTRUNPTkRTX1BFUl9ZRUFSKSk7XG4gICAgY29uc3QgYXZnQ29zdFBlclRvbiA9XG4gICAgICB0aGlzLnRvdGFsVG9uc0FkZHJlc3NlZCA+IDBcbiAgICAgICAgPyBNYXRoLnJvdW5kKHRoaXMudG90YWxTcGVuZE9uQ2FyYm9uIC8gdGhpcy50b3RhbFRvbnNBZGRyZXNzZWQpXG4gICAgICAgIDogMDtcblxuICAgIC8vIFNjb3JlIHJld2FyZHMgQ08yIHJlZHVjdGlvbiwgaGlnaCB0cnVzdCwgbG93ICQvdG9uLCBhbmQgemVybyBzaG9ydC1jaXJjdWl0c1xuICAgIGNvbnN0IHJlZHVjZWRUb25zID0gTWF0aC5tYXgoMCwgQkFTRUxJTkVfRU1JU1NJT05TIC0gbmV0Q08yKTtcbiAgICBjb25zdCBlZmZpY2llbmN5Qm9udXMgPSBhdmdDb3N0UGVyVG9uID4gMCA/IE1hdGgubWF4KDAsIDI2MCAtIGF2Z0Nvc3RQZXJUb24pICogMiA6IDA7XG4gICAgY29uc3Qgc2NvcmUgPSBNYXRoLm1heChcbiAgICAgIDAsXG4gICAgICBNYXRoLnJvdW5kKFxuICAgICAgICByZWR1Y2VkVG9ucyAqIDEwICtcbiAgICAgICAgICB0aGlzLmNvbW11bml0eVRydXN0ICogMyArXG4gICAgICAgICAgZWZmaWNpZW5jeUJvbnVzIC1cbiAgICAgICAgICB0aGlzLnNob3J0Q2lyY3VpdENvdW50ICogODAgLVxuICAgICAgICAgIHRoaXMucGVybWl0RnJlZXplQ291bnQgKiA2MCArXG4gICAgICAgICAgKHRoaXMud29uID8gNTAwIDogMCksXG4gICAgICApLFxuICAgICk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHdvbjogdGhpcy53b24sXG4gICAgICBzY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHRoaXMuY29tbXVuaXR5VHJ1c3QpKSxcbiAgICAgIHllYXIsXG4gICAgICBlbGFwc2VkU2Vjb25kczogTWF0aC5yb3VuZCh0aGlzLmVsYXBzZWRTZWNvbmRzICogMTApIC8gMTAsXG4gICAgICBidWRnZXQ6IHRoaXMuYnVkZ2V0LFxuICAgICAgZ3JhbnRQcm9ncmVzczogdGhpcy5ncmFudFRpbWVyIC8gR1JBTlRfSU5URVJWQUxfUyxcbiAgICAgIGNsZWFuU3VwcGx5TVcsXG4gICAgICBwb3dlckRlbWFuZE1XLFxuICAgICAgc2hvcnRDaXJjdWl0VGltZXI6IE1hdGgucm91bmQodGhpcy5zaG9ydENpcmN1aXRUaW1lciAqIDEwKSAvIDEwLFxuICAgICAgZGlydHlCYWNrdXBDTzIsXG4gICAgICBjb21tdW5pdHlUcnVzdDogTWF0aC5yb3VuZCh0aGlzLmNvbW11bml0eVRydXN0KSxcbiAgICAgIHBlcm1pdEZyZWV6ZVRpbWVyOiBNYXRoLnJvdW5kKHRoaXMucGVybWl0RnJlZXplVGltZXIgKiAxMCkgLyAxMCxcbiAgICAgIGdyZWVud2FzaFdhcm5pbmc6IHRoaXMuZ3JlZW53YXNoV2FybmluZyxcbiAgICAgIGJhc2VsaW5lRW1pc3Npb25zOiBCQVNFTElORV9FTUlTU0lPTlMsXG4gICAgICByZXNpZHVhbEZsb29yOiBSRVNJRFVBTF9GTE9PUixcbiAgICAgIHRvdGFsRW1pc3Npb25zLFxuICAgICAgdG90YWxSZW1vdmFsLFxuICAgICAgbmV0Q08yLFxuICAgICAgbmV0WmVyb0hvbGRTZWNvbmRzOiBNYXRoLnJvdW5kKHRoaXMubmV0WmVyb0hvbGRTZWNvbmRzICogMTApIC8gMTAsXG4gICAgICB3ZWF0aGVyaW5nVW5sb2NrZWQ6IHRoaXMud2VhdGhlcmluZ1VubG9ja2VkLFxuICAgICAgY291bnRzOiB7IC4uLnRoaXMuY291bnRzIH0sXG4gICAgICBhdmdDb3N0UGVyVG9uLFxuICAgICAgc2hvcnRDaXJjdWl0Q291bnQ6IHRoaXMuc2hvcnRDaXJjdWl0Q291bnQsXG4gICAgICBwZXJtaXRGcmVlemVDb3VudDogdGhpcy5wZXJtaXRGcmVlemVDb3VudCxcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiB0aGlzLnR1dG9yaWFsQWN0aXZlLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIGFjdGl2ZVBvcHVwSWQ6IHRoaXMuYWN0aXZlUG9wdXBJZCxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgYnVkZ2V0OiB0aGlzLmJ1ZGdldCxcbiAgICAgICAgdHJ1c3Q6IE1hdGgucm91bmQodGhpcy5jb21tdW5pdHlUcnVzdCksXG4gICAgICAgIG5ldENPMixcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJVSUxEQUJMRVMsIENPTkNFUFRfUE9QVVBTLCBHTE9TU0FSWV9URVJNUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9jb25maWcvY2xpbWF0ZURhdGEnO1xuaW1wb3J0IHR5cGUgeyBMYWJBdWRpbyB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW9NYW5hZ2VyJztcbmltcG9ydCB0eXBlIHsgQ2xpbWF0ZVNpbXVsYXRpb24gfSBmcm9tICcuLi9zeXN0ZW1zL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBCdWlsZGFibGVJZCwgQ29uY2VwdFBvcHVwLCBTaW1TdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ2FyZFJlZnMge1xuICByb290OiBIVE1MRGl2RWxlbWVudDtcbiAgY291bnQ6IEhUTUxTcGFuRWxlbWVudDtcbiAgYnVpbGRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICByZWZ1bmRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICB0YWc6IEhUTUxEaXZFbGVtZW50O1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2ltOiBDbGltYXRlU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogTGFiQXVkaW87XG4gIHByaXZhdGUgY2FyZHMgPSBuZXcgTWFwPEJ1aWxkYWJsZUlkLCBDYXJkUmVmcz4oKTtcblxuICAvLyBET00gRWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYm90dG9tRGVjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tZGVjaycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtYmFubmVyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjaGlwTmV0Q28yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtbmV0Y28yJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsTmV0Q28yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1uZXRjbzInKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBsYmxQaGFzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtcGhhc2UnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjaGlwUG93ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hpcC1wb3dlcicpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHZhbFBvd2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1wb3dlcicpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGxibFBvd2VyU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1wb3dlci1zdGF0dXMnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyUG93ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXBvd2VyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2YWxCdWRnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJ1ZGdldCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGJhckdyYW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1ncmFudCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIHByaXZhdGUgY2hpcFRydXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtdHJ1c3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxUcnVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdHJ1c3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBsYmxUcnVzdFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtdHJ1c3Qtc3RhdHVzJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGJhclRydXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci10cnVzdCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIHByaXZhdGUgdmFsWWVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwteWVhcicpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Wb2NhYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdm9jYWInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBUdXRvcmlhbFxuICBwcml2YXRlIHR1dENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtY2FyZCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHR1dFN0ZXBCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1iYWRnZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSBhcyBIVE1MSGVhZGluZ0VsZW1lbnQ7XG4gIHByaXZhdGUgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50O1xuICBwcml2YXRlIHR1dEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWFjdGlvbi1oaW50JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXRTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIENvbmNlcHQgTW9kYWxcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib3gnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0S2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQta2lja2VyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSBhcyBIVE1MSGVhZGluZ0VsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdENhbGxvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1jYWxsb3V0JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29uY2VwdE9rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gR2xvc3NhcnkgTW9kYWxcbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIEVuZCBNb2RhbFxuICBwcml2YXRlIGVuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVuZEJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYm94JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1raWNrZXInKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSBhcyBIVE1MSGVhZGluZ0VsZW1lbnQ7XG4gIHByaXZhdGUgZW5kU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3VtbWFyeScpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50O1xuICBwcml2YXRlIGVuZFN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdGF0cycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVuZFRha2Vhd2F5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10YWtlYXdheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGJ0blBsYXlBZ2FpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogQ2xpbWF0ZVNpbXVsYXRpb24sIGF1ZGlvOiBMYWJBdWRpbykge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIHRoaXMuYnVpbGREZWNrQ2FyZHMoKTtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERlY2tDYXJkcygpOiB2b2lkIHtcbiAgICB0aGlzLmJvdHRvbURlY2suaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjZmcgb2YgQlVJTERBQkxFUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnbWV0aG9kLWNhcmQnO1xuICAgICAgY2FyZC5kYXRhc2V0LmlkID0gY2ZnLmlkO1xuXG4gICAgICBjb25zdCBjb3N0VGV4dCA9IGNmZy5pZCA9PT0gJ3R1cmJpbmUnID8gJ1N1cHBseTogKzEwIE1XJyA6IGAkJHtjZmcuY29zdFBlclRvbn0vdG9uIENPMmA7XG4gICAgICBjb25zdCBlbmVyZ3lUZXh0ID0gY2ZnLmlkID09PSAndHVyYmluZScgPyAnMCBDTzIgKENsZWFuKScgOiBgJHtjZmcuZW5lcmd5TVd9IE1XYDtcblxuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRob2QtaGVhZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRob2QtbmFtZVwiPiR7Y2ZnLm5hbWV9PC9kaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRob2QtY291bnRcIj4wLyR7Y2ZnLm1heFVuaXRzfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRob2QtdGFnXCI+JHtjZmcudGFnbGluZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRoZXJtby1iYXJzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRoZXJtby1yb3dcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aGVybW8tbWV0YVwiPjxzcGFuPiR7Y2ZnLmlkID09PSAndHVyYmluZScgPyAnT3V0cHV0JyA6ICdDb3N0L3Rvbid9PC9zcGFuPjxzcGFuPiR7Y29zdFRleHR9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRoZXJtby10cmFja1wiPjxkaXYgY2xhc3M9XCJ0aGVybW8tZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtjZmcuY29zdEJhclBjdH0lO2JhY2tncm91bmQ6JHtjZmcuYmFyQ29sb3J9O1wiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aGVybW8tcm93XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGhlcm1vLW1ldGFcIj48c3Bhbj4ke2NmZy5pZCA9PT0gJ3R1cmJpbmUnID8gJ0VtaXNzaW9ucycgOiAnRW5lcmd5J308L3NwYW4+PHNwYW4+JHtlbmVyZ3lUZXh0fTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aGVybW8tdHJhY2tcIj48ZGl2IGNsYXNzPVwidGhlcm1vLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7Y2ZnLmVuZXJneUJhclBjdH0lO2JhY2tncm91bmQ6JHtjZmcuaWQgPT09ICdkYWMnID8gJyNmNDNmNWUnIDogJyMzOGJkZjgnfTtcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRob2QtY29udHJvbHNcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnVpbGQtYnRuXCIgdHlwZT1cImJ1dHRvblwiPkJ1aWxkICQke2NmZy5idWlsZENvc3R9TTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJyZWZ1bmQtYnRuXCIgdHlwZT1cImJ1dHRvblwiIHRpdGxlPVwiRGVjb21taXNzaW9uICg1MCUgcmVmdW5kKVwiPi08L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBjb3VudEVsID0gY2FyZC5xdWVyeVNlbGVjdG9yKCcubWV0aG9kLWNvdW50JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICAgICAgY29uc3QgdGFnRWwgPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJy5tZXRob2QtdGFnJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gICAgICBjb25zdCBidWlsZEJ0biA9IGNhcmQucXVlcnlTZWxlY3RvcignLmJ1aWxkLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgICAgY29uc3QgcmVmdW5kQnRuID0gY2FyZC5xdWVyeVNlbGVjdG9yKCcucmVmdW5kLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgICBidWlsZEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNpbS5idWlsZChjZmcuaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIHJlZnVuZEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNpbS5yZWZ1bmQoY2ZnLmlkKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmJvdHRvbURlY2suYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgICB0aGlzLmNhcmRzLnNldChjZmcuaWQsIHtcbiAgICAgICAgcm9vdDogY2FyZCxcbiAgICAgICAgY291bnQ6IGNvdW50RWwsXG4gICAgICAgIGJ1aWxkQnRuLFxuICAgICAgICByZWZ1bmRCdG4sXG4gICAgICAgIHRhZzogdGFnRWwsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIEdMT1NTQVJZX1RFUk1TKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtpdGVtLnRlcm19PC9kaXY+PGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7aXRlbS5kZWZpbml0aW9ufTwvZGl2PmA7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIGNvbnN0IHF1aWNrU3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXF1aWNrLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBvcHVwKCk7XG4gICAgICB0aGlzLnN0YXJ0UnVuKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHF1aWNrU3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCdWlsZChmYWxzZSk7XG4gICAgICB0aGlzLnN0YXJ0UnVuKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UG9wdXAoKTtcbiAgICAgIHRoaXMuc2ltLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLmRpc21pc3NQb3B1cCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Wb2NhYi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBvcHVwKCk7XG4gICAgICB0aGlzLnNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QbGF5QWdhaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCdWlsZChmYWxzZSk7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zdGFydFJ1bih0cnVlKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0czogRW50ZXIvU3BhY2Ugb24gdGl0bGUgc3RhcnRzIGdhbWU7IEVzYyBjbG9zZXMgZ2xvc3NhcnkvcG9wdXBcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zdGFydFJ1bihmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICBpZiAoIXRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICAgIHRoaXMuc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zaW0uZ2V0U25hcHNob3QoKS5hY3RpdmVQb3B1cElkKSB7XG4gICAgICAgICAgdGhpcy5zaW0uZGlzbWlzc1BvcHVwKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNpbXVsYXRpb24gTGlzdGVuZXJzXG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsIChzbmFwKSA9PiB0aGlzLnJlbmRlcihzbmFwKSk7XG4gICAgdGhpcy5zaW0ub24oJ2J1aWx0JywgKGlkKSA9PiB0aGlzLmF1ZGlvLnBsYXlCdWlsZChpZCA9PT0gJ2RhYycgfHwgaWQgPT09ICd0dXJiaW5lJykpO1xuICAgIHRoaXMuc2ltLm9uKCdyZWZ1bmRlZCcsICgpID0+IHRoaXMuYXVkaW8ucGxheVJlZnVuZCgpKTtcbiAgICB0aGlzLnNpbS5vbignc2hvcnRDaXJjdWl0JywgKCkgPT4gdGhpcy5hdWRpby5wbGF5U2hvcnRDaXJjdWl0KCkpO1xuICAgIHRoaXMuc2ltLm9uKCdwZXJtaXRGcmVlemUnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlQZXJtaXRGcmVlemUoKSk7XG4gICAgdGhpcy5zaW0ub24oJ25ldFplcm9SZWFjaGVkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5QmFsYW5jZSgpKTtcbiAgICB0aGlzLnNpbS5vbigncG9wdXAnLCAocG9wdXApID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBvcHVwKCk7XG4gICAgICB0aGlzLnNob3dDb25jZXB0UG9wdXAocG9wdXApO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdlbmRlZCcsICh3b24sIHNuYXApID0+IHtcbiAgICAgIGlmICh3b24pIHRoaXMuYXVkaW8ucGxheVZpY3RvcnkoKTtcbiAgICAgIGVsc2UgdGhpcy5hdWRpby5wbGF5UGVybWl0RnJlZXplKCk7XG4gICAgICB0aGlzLnNob3dFbmRNb2RhbCh3b24sIHNuYXApO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0UnVuKHNraXBUdXRvcmlhbDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZShza2lwVHV0b3JpYWwpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHRQb3B1cChwb3B1cDogQ29uY2VwdFBvcHVwKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0Qm94LmNsYXNzTmFtZSA9ICdtb2RhbC1ib3gnO1xuICAgIGlmIChwb3B1cC50b25lID09PSAnd2FybicpIHRoaXMuY29uY2VwdEJveC5jbGFzc0xpc3QuYWRkKCdtb2RhbC13YXJuJyk7XG4gICAgaWYgKHBvcHVwLnRvbmUgPT09ICdkYW5nZXInKSB0aGlzLmNvbmNlcHRCb3guY2xhc3NMaXN0LmFkZCgnbW9kYWwtZGFuZ2VyJyk7XG4gICAgaWYgKHBvcHVwLnRvbmUgPT09ICdnb29kJykgdGhpcy5jb25jZXB0Qm94LmNsYXNzTGlzdC5hZGQoJ21vZGFsLWdvb2QnKTtcblxuICAgIHRoaXMuY29uY2VwdEtpY2tlci50ZXh0Q29udGVudCA9IHBvcHVwLmtpY2tlcjtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IHBvcHVwLnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBwb3B1cC5ib2R5O1xuICAgIHRoaXMuY29uY2VwdENhbGxvdXQudGV4dENvbnRlbnQgPSBwb3B1cC5jYWxsb3V0O1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RW5kTW9kYWwod29uOiBib29sZWFuLCBzbmFwOiBTaW1TdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5lbmRCb3guY2xhc3NOYW1lID0gd29uID8gJ21vZGFsLWJveCBtb2RhbC1nb29kJyA6ICdtb2RhbC1ib3ggbW9kYWwtd2Fybic7XG4gICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSB3b24gPyAnQ2xpbWF0ZSBHb2FsIEFjaGlldmVkIScgOiAnMjA1MCBDbGltYXRlIERlYWRsaW5lIFJlYWNoZWQnO1xuICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSB3b24gPyAnTmV0IFplcm8gQmFsYW5jZWQhJyA6ICdLZWVwIFJlZmluaW5nIFlvdXIgU3RyYXRlZ3knO1xuICAgIHRoaXMuZW5kU3VtbWFyeS50ZXh0Q29udGVudCA9IHdvblxuICAgICAgPyBgT3V0c3RhbmRpbmcgd29yaywgRW5naW5lZXIhIFlvdSBiYWxhbmNlZCB0aGUgY2FyYm9uIGZ1bGNydW0gaW4gWWVhciAke3NuYXAueWVhcn0gd2l0aCBjbGVhbiByZW5ld2FibGUgcG93ZXIgYW5kIGtlcHQgcmVzaWR1YWwgZW1pc3Npb25zIHVuZGVyIGNvbnRyb2wuYFxuICAgICAgOiBgWWVhciAyMDUwIGFycml2ZWQgd2l0aCAke3NuYXAubmV0Q08yfSBNdCBDTzIveXIgcmVtYWluaW5nLiBUcnkgcHJpb3JpdGl6aW5nIGxvdy1jb3N0IEVtaXNzaW9ucyBQcmV2ZW50aW9uIGFuZCBTbW9rZXN0YWNrIFNjcnViYmVycyBiZWZvcmUgdHVybmluZyBvbiBlbmVyZ3ktaGVhdnkgRGlyZWN0IEFpciBDYXB0dXJlLmA7XG5cbiAgICBjb25zdCBjb3N0TGFiZWwgPSBzbmFwLmF2Z0Nvc3RQZXJUb24gPiAwID8gYCQke3NuYXAuYXZnQ29zdFBlclRvbn0vdGAgOiAnLS0nO1xuICAgIHRoaXMuZW5kU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+PGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LWxhYmVsXCI+RmluYWwgU2NvcmU8L2Rpdj48ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtdmFsXCI+JHtzbmFwLnNjb3JlfTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0XCI+PGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LWxhYmVsXCI+QXZnIENvc3QgLyBUb248L2Rpdj48ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtdmFsXCI+JHtjb3N0TGFiZWx9PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj48ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtbGFiZWxcIj5Db21tdW5pdHkgVHJ1c3Q8L2Rpdj48ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtdmFsXCI+JHtzbmFwLmNvbW11bml0eVRydXN0fSU8L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPjxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdC1sYWJlbFwiPkdyaWQgT3ZlcmxvYWRzPC9kaXY+PGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LXZhbFwiPiR7c25hcC5zaG9ydENpcmN1aXRDb3VudH08L2Rpdj48L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5lbmRUYWtlYXdheS50ZXh0Q29udGVudCA9XG4gICAgICAnS2V5IFRha2Vhd2F5OiBQdWxsaW5nIDQyMCBwcG0gKDAuMDQlKSBDTzIgZnJvbSB0aGluIGFpciB0YWtlcyB+MjB4IG1vcmUgZW5lcmd5IHRoYW4gcHJldmVudGluZyBlbWlzc2lvbnMgYXQgdGhlIHNvdXJjZVx1MjAxNG1ha2luZyBEaXJlY3QgQWlyIENhcHR1cmUgYSB2aXRhbCBjbGVhbnVwIHRvb2wgZm9yIHRoZSBmaW5hbCA1LTEwJSByZXNpZHVhbCBlbWlzc2lvbnMsIG5ldmVyIGFuIGV4Y3VzZSB0byBrZWVwIGJ1cm5pbmcgZm9zc2lsIGZ1ZWxzLic7XG5cbiAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoc25hcDogU2ltU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIFRpdGxlIHZzIEdhbWVwbGF5IHZpc2liaWxpdHlcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICAvLyBTeW5jIENvbmNlcHQgTW9kYWwgdmlzaWJpbGl0eVxuICAgIGlmIChzbmFwLmFjdGl2ZVBvcHVwSWQgJiYgQ09OQ0VQVF9QT1BVUFNbc25hcC5hY3RpdmVQb3B1cElkXSkge1xuICAgICAgaWYgKHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgdGhpcy5zaG93Q29uY2VwdFBvcHVwKENPTkNFUFRfUE9QVVBTW3NuYXAuYWN0aXZlUG9wdXBJZF0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBOZXQgQ08yIENoaXBcbiAgICBjb25zdCBuZXRQcmVmaXggPSBzbmFwLm5ldENPMiA+IDAgPyAnKycgOiAnJztcbiAgICB0aGlzLnZhbE5ldENvMi50ZXh0Q29udGVudCA9IGAke25ldFByZWZpeH0ke3NuYXAubmV0Q08yfSBNdGA7XG4gICAgdGhpcy5jaGlwTmV0Q28yLmNsYXNzTmFtZSA9ICdzdGF0LWNoaXAnO1xuICAgIGlmIChzbmFwLm5ldENPMiA8PSAwICYmIHNuYXAuc2hvcnRDaXJjdWl0VGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5jaGlwTmV0Q28yLmNsYXNzTGlzdC5hZGQoJ2dvb2QnKTtcbiAgICAgIHRoaXMubGJsUGhhc2UudGV4dENvbnRlbnQgPSAnTmV0IFplcm8hJztcbiAgICB9IGVsc2UgaWYgKHNuYXAudG90YWxFbWlzc2lvbnMgPD0gc25hcC5yZXNpZHVhbEZsb29yICsgMSAmJiBzbmFwLnNob3J0Q2lyY3VpdFRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuY2hpcE5ldENvMi5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgICB0aGlzLmxibFBoYXNlLnRleHRDb250ZW50ID0gJ0xhc3QgMTAlJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYmxQaGFzZS50ZXh0Q29udGVudCA9ICdCdWxrIEN1dCc7XG4gICAgfVxuXG4gICAgLy8gQ2xlYW4gUG93ZXIgQ2hpcFxuICAgIHRoaXMudmFsUG93ZXIudGV4dENvbnRlbnQgPSBgJHtzbmFwLnBvd2VyRGVtYW5kTVd9IC8gJHtzbmFwLmNsZWFuU3VwcGx5TVd9IE1XYDtcbiAgICBjb25zdCBwb3dlclJhdGlvID0gc25hcC5jbGVhblN1cHBseU1XID4gMCA/IE1hdGgubWluKDEwMCwgKHNuYXAucG93ZXJEZW1hbmRNVyAvIHNuYXAuY2xlYW5TdXBwbHlNVykgKiAxMDApIDogMTAwO1xuICAgIHRoaXMuYmFyUG93ZXIuc3R5bGUud2lkdGggPSBgJHtwb3dlclJhdGlvfSVgO1xuICAgIHRoaXMuY2hpcFBvd2VyLmNsYXNzTmFtZSA9ICdzdGF0LWNoaXAnO1xuICAgIGlmIChzbmFwLnNob3J0Q2lyY3VpdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jaGlwUG93ZXIuY2xhc3NMaXN0LmFkZCgnZGFuZ2VyJyk7XG4gICAgICB0aGlzLmxibFBvd2VyU3RhdHVzLnRleHRDb250ZW50ID0gYFNIT1JUICR7c25hcC5zaG9ydENpcmN1aXRUaW1lci50b0ZpeGVkKDApfXNgO1xuICAgICAgdGhpcy5iYXJQb3dlci5zdHlsZS5iYWNrZ3JvdW5kID0gJyNmNDNmNWUnO1xuICAgIH0gZWxzZSBpZiAocG93ZXJSYXRpbyA+IDg1KSB7XG4gICAgICB0aGlzLmNoaXBQb3dlci5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgICB0aGlzLmxibFBvd2VyU3RhdHVzLnRleHRDb250ZW50ID0gJ1RpZ2h0JztcbiAgICAgIHRoaXMuYmFyUG93ZXIuc3R5bGUuYmFja2dyb3VuZCA9ICcjZjU5ZTBiJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYmxQb3dlclN0YXR1cy50ZXh0Q29udGVudCA9ICdDbGVhbic7XG4gICAgICB0aGlzLmJhclBvd2VyLnN0eWxlLmJhY2tncm91bmQgPSAnIzJkZDRiZic7XG4gICAgfVxuXG4gICAgLy8gQnVkZ2V0IENoaXBcbiAgICB0aGlzLnZhbEJ1ZGdldC50ZXh0Q29udGVudCA9IGAkJHtzbmFwLmJ1ZGdldH1NYDtcbiAgICB0aGlzLmJhckdyYW50LnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChzbmFwLmdyYW50UHJvZ3Jlc3MgKiAxMDApfSVgO1xuXG4gICAgLy8gQ29tbXVuaXR5IFRydXN0IENoaXBcbiAgICB0aGlzLnZhbFRydXN0LnRleHRDb250ZW50ID0gYCR7c25hcC5jb21tdW5pdHlUcnVzdH0lYDtcbiAgICB0aGlzLmJhclRydXN0LnN0eWxlLndpZHRoID0gYCR7c25hcC5jb21tdW5pdHlUcnVzdH0lYDtcbiAgICB0aGlzLmNoaXBUcnVzdC5jbGFzc05hbWUgPSAnc3RhdC1jaGlwJztcbiAgICBpZiAoc25hcC5wZXJtaXRGcmVlemVUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuY2hpcFRydXN0LmNsYXNzTGlzdC5hZGQoJ3dhcm4nKTtcbiAgICAgIHRoaXMubGJsVHJ1c3RTdGF0dXMudGV4dENvbnRlbnQgPSBgRlJFRVpFICR7c25hcC5wZXJtaXRGcmVlemVUaW1lci50b0ZpeGVkKDApfXNgO1xuICAgICAgdGhpcy5iYXJUcnVzdC5zdHlsZS5iYWNrZ3JvdW5kID0gJyNmNTllMGInO1xuICAgIH0gZWxzZSBpZiAoc25hcC5jb21tdW5pdHlUcnVzdCA8IDQ1KSB7XG4gICAgICB0aGlzLmNoaXBUcnVzdC5jbGFzc0xpc3QuYWRkKCdkYW5nZXInKTtcbiAgICAgIHRoaXMubGJsVHJ1c3RTdGF0dXMudGV4dENvbnRlbnQgPSAnTG93JztcbiAgICAgIHRoaXMuYmFyVHJ1c3Quc3R5bGUuYmFja2dyb3VuZCA9ICcjZjQzZjVlJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYmxUcnVzdFN0YXR1cy50ZXh0Q29udGVudCA9ICdIaWdoJztcbiAgICAgIHRoaXMuYmFyVHJ1c3Quc3R5bGUuYmFja2dyb3VuZCA9ICcjMjJjNTVlJztcbiAgICB9XG5cbiAgICAvLyBZZWFyIENoaXBcbiAgICB0aGlzLnZhbFllYXIudGV4dENvbnRlbnQgPSBgWWVhciAke3NuYXAueWVhcn1gO1xuXG4gICAgLy8gU3RhdHVzIEJhbm5lclxuICAgIGlmIChzbmFwLnNob3J0Q2lyY3VpdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NOYW1lID0gJ2FsZXJ0LWRhbmdlcic7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci50ZXh0Q29udGVudCA9IGBHUklEIFNIT1JULUNJUkNVSVQgKCR7c25hcC5zaG9ydENpcmN1aXRUaW1lci50b0ZpeGVkKDEpfXMpOiBEaXJ0eSBDb2FsIEJhY2t1cCArMTggTXQgQ08yISBBZGQgQ2xlYW4gUG93ZXIgb3IgcGF1c2UgREFDLmA7XG4gICAgfSBlbHNlIGlmIChzbmFwLnBlcm1pdEZyZWV6ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NOYW1lID0gJ2FsZXJ0LXdhcm4nO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIudGV4dENvbnRlbnQgPSBgUEVSTUlUIEZSRUVaRSAoJHtzbmFwLnBlcm1pdEZyZWV6ZVRpbWVyLnRvRml4ZWQoMSl9cyk6IExvdyBUcnVzdCBwYXVzZXMgbmV3IENsZWFuIEVuZXJneSBGYW5zLiBCdWlsZCBQcmV2ZW50aW9uIG9yIFJvY2sgV2VhdGhlcmluZyFgO1xuICAgIH0gZWxzZSBpZiAoc25hcC5ncmVlbndhc2hXYXJuaW5nKSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc05hbWUgPSAnYWxlcnQtd2Fybic7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci50ZXh0Q29udGVudCA9IGBUUlVTVCBEUk9QUElORzogREFDIGlzIHJ1bm5pbmcgd2hpbGUgYnVsayBlbWlzc2lvbnMgcmVtYWluIGhpZ2ghIEN1dCBzb3VyY2UgZW1pc3Npb25zIGZpcnN0LmA7XG4gICAgfSBlbHNlIGlmIChzbmFwLm5ldENPMiA8PSAwKSB7XG4gICAgICBjb25zdCByZW0gPSBNYXRoLm1heCgwLCA1IC0gc25hcC5uZXRaZXJvSG9sZFNlY29uZHMpLnRvRml4ZWQoMSk7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc05hbWUgPSAnYWxlcnQtZ29vZCc7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci50ZXh0Q29udGVudCA9IGBORVQgWkVSTyBCQUxBTkNFRCEgU3RhYmlsaXppbmcgYXRtb3NwaGVyaWMgY2xlYW51cC4uLiAoJHtyZW19cylgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc05hbWUgPSAnaGlkZGVuJztcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgRW5naW5lZXJpbmcgRGVjayBDYXJkc1xuICAgIGNvbnN0IGFjdGl2ZVN0ZXAgPSBzbmFwLnR1dG9yaWFsQWN0aXZlID8gVFVUT1JJQUxfU1RFUFNbc25hcC50dXRvcmlhbFN0ZXBdIDogdW5kZWZpbmVkO1xuICAgIGZvciAoY29uc3QgY2ZnIG9mIEJVSUxEQUJMRVMpIHtcbiAgICAgIGNvbnN0IHJlZnMgPSB0aGlzLmNhcmRzLmdldChjZmcuaWQpO1xuICAgICAgaWYgKCFyZWZzKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgY291bnQgPSBzbmFwLmNvdW50c1tjZmcuaWRdO1xuICAgICAgcmVmcy5jb3VudC50ZXh0Q29udGVudCA9IGAke2NvdW50fS8ke2NmZy5tYXhVbml0c31gO1xuXG4gICAgICBjb25zdCBjaGVjayA9IHRoaXMuc2ltLmNhbkJ1aWxkKGNmZy5pZCk7XG4gICAgICByZWZzLmJ1aWxkQnRuLmRpc2FibGVkID0gIWNoZWNrLm9rO1xuICAgICAgcmVmcy5yZWZ1bmRCdG4uZGlzYWJsZWQgPSBjb3VudCA8PSAwO1xuXG4gICAgICBpZiAoY2ZnLmlkID09PSAnd2VhdGhlcmluZycgJiYgIXNuYXAud2VhdGhlcmluZ1VubG9ja2VkKSB7XG4gICAgICAgIHJlZnMucm9vdC5jbGFzc0xpc3QuYWRkKCdsb2NrZWQnKTtcbiAgICAgICAgcmVmcy5idWlsZEJ0bi50ZXh0Q29udGVudCA9ICdMb2NrZWQgKDIgQ3V0cyknO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmVmcy5yb290LmNsYXNzTGlzdC5yZW1vdmUoJ2xvY2tlZCcpO1xuICAgICAgICBpZiAoIWNoZWNrLm9rICYmIGNoZWNrLnJlYXNvbikge1xuICAgICAgICAgIHJlZnMuYnVpbGRCdG4udGV4dENvbnRlbnQgPSBjaGVjay5yZWFzb247XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmVmcy5idWlsZEJ0bi50ZXh0Q29udGVudCA9IGBCdWlsZCAkJHtjZmcuYnVpbGRDb3N0fU1gO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChhY3RpdmVTdGVwPy5oaWdobGlnaHRDYXJkID09PSBjZmcuaWQpIHtcbiAgICAgICAgcmVmcy5yb290LmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLWhpZ2hsaWdodCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmVmcy5yb290LmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLWhpZ2hsaWdodCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFR1dG9yaWFsIFdpemFyZCBDYXJkXG4gICAgaWYgKHNuYXAudHV0b3JpYWxBY3RpdmUgJiYgIXNuYXAuYWN0aXZlUG9wdXBJZCAmJiBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc25hcC50dXRvcmlhbFN0ZXBdO1xuICAgICAgdGhpcy50dXRTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBgU3RlcCAke3NuYXAudHV0b3JpYWxTdGVwICsgMX0gb2YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuXG4gICAgICBpZiAoc3RlcC5hY3Rpb25IaW50KSB7XG4gICAgICAgIHRoaXMudHV0SGludC50ZXh0Q29udGVudCA9IHN0ZXAuYWN0aW9uSGludDtcbiAgICAgICAgdGhpcy50dXRIaW50LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50dXRIaW50LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMVxuICAgICAgICAgID8gJ1N0YXJ0IEVuZ2luZWVyaW5nISdcbiAgICAgICAgICA6IHN0ZXAud2FpdEZvckJ1aWxkXG4gICAgICAgICAgICA/ICdOZXh0IFN0ZXAnXG4gICAgICAgICAgICA6ICdOZXh0JztcbiAgICAgIHRoaXMudHV0Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxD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QUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxVQUFVLElBQUk7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksVUFBVSxLQUFLO0FBQUEsTUFDckI7QUFBQSxNQUNBLE1BQU0sZUFBZSxPQUFPO0FBQzFCLFlBQUksU0FBUyxZQUFZO0FBQUEsTUFDM0I7QUFBQSxNQUNBLE1BQU0sSUFBaUI7QUFDckIsZUFBTyxJQUFJLE1BQU0sRUFBRTtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxPQUFPLElBQWlCO0FBQ3RCLGVBQU8sSUFBSSxPQUFPLEVBQUU7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsZUFBZTtBQUNiLFlBQUksYUFBYTtBQUFBLE1BQ25CO0FBQUEsTUFDQSxlQUFlO0FBQ2IsWUFBSSxhQUFhO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
