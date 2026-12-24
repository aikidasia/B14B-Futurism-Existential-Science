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

  // ../tmp/pf-build-phaser-shim-jWdZHk/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jWdZHk/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/DeskScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/events.ts
  var deskEvents = new eventemitter3_default();

  // src/scenes/DeskScene.ts
  var DeskScene = class extends import_phaser.default.Scene {
    bg;
    powerMeter;
    powerGlow;
    powerNeedle;
    powerLabel;
    goldSeal;
    redStamp;
    scannerUnit;
    consultantBadge;
    scanBeam;
    pressureVignette;
    dustMotes = [];
    currentPower = 50;
    displayedPower = 50;
    pressureMode = "none";
    elapsed = 0;
    meterOrigin = { x: 110, y: 260, radius: 52 };
    goldHome = { x: 1160, y: 240 };
    redHome = { x: 1160, y: 420 };
    scannerHome = { x: 115, y: 120 };
    consultantHome = { x: 115, y: 440 };
    constructor() {
      super({ key: "DeskScene" });
    }
    preload() {
      this.load.image("desk_surface", "assets/backgrounds/desk_surface.png");
      this.load.image("gold_seal", "assets/sprites/gold_seal.png");
      this.load.image("red_stamp", "assets/sprites/red_stamp.png");
      this.load.image("scanner_unit", "assets/sprites/scanner_unit.png");
      this.load.image("consultant_badge", "assets/sprites/consultant_badge.png");
      this.load.image("power_meter", "assets/sprites/power_meter.png");
    }
    create() {
      this.currentPower = 50;
      this.displayedPower = 50;
      this.pressureMode = "none";
      this.elapsed = 0;
      this.dustMotes = [];
      this.bg = this.add.image(0, 0, "desk_surface").setOrigin(0.5, 0.5).setDepth(0);
      for (let i = 0; i < 20; i++) {
        const dot = this.add.circle(
          import_phaser.default.Math.Between(40, Math.max(200, this.scale.width - 40)),
          import_phaser.default.Math.Between(40, Math.max(200, this.scale.height - 40)),
          import_phaser.default.Math.FloatBetween(1.4, 3),
          16771509,
          0.18
        ).setDepth(1);
        this.dustMotes.push({
          dot,
          vx: import_phaser.default.Math.FloatBetween(-6, 6),
          vy: import_phaser.default.Math.FloatBetween(-4, 4),
          baseAlpha: import_phaser.default.Math.FloatBetween(0.08, 0.24),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.powerGlow = this.add.circle(0, 0, 74, 3728062, 0.22).setDepth(2);
      this.powerMeter = this.add.image(0, 0, "power_meter").setOrigin(0.5, 0.5).setDepth(3);
      this.powerNeedle = this.add.graphics().setDepth(4);
      this.powerLabel = this.add.text(0, 0, "POWER\n50%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#f8f2e4",
        align: "center",
        stroke: "#101824",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(5);
      this.scannerUnit = this.add.image(0, 0, "scanner_unit").setOrigin(0.5, 0.5).setDepth(3).setAlpha(0.5);
      this.consultantBadge = this.add.image(0, 0, "consultant_badge").setOrigin(0.5, 0.5).setDepth(3).setAlpha(0.95);
      this.goldSeal = this.add.image(0, 0, "gold_seal").setOrigin(0.5, 0.5).setDepth(6);
      this.redStamp = this.add.image(0, 0, "red_stamp").setOrigin(0.5, 0.5).setDepth(6);
      this.scanBeam = this.add.rectangle(0, 0, 560, 8, 3728062, 0).setOrigin(0.5, 0.5).setDepth(8);
      this.pressureVignette = this.add.graphics().setDepth(9);
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      const onPaperLoaded = (paper, scannerLevel) => {
        this.currentPower = paper.statisticalPower;
        if (scannerLevel > 0) {
          this.scannerUnit.setAlpha(1);
          this.triggerScannerSweep();
        }
      };
      const onPowerUpdate = (power) => {
        this.currentPower = power;
      };
      const onVerdictStamped = (payload) => {
        this.animateVerdictStamp(payload.verdict, payload.correct);
      };
      const onPressureChanged = (ev) => {
        this.pressureMode = ev;
        if (ev === "none") {
          this.pressureVignette.clear();
        }
      };
      const onScannerPulse = () => {
        this.scannerUnit.setAlpha(1);
        this.triggerScannerSweep();
      };
      const onConsultantUsed = () => {
        this.consultantBadge.setAlpha(1);
        this.tweens.add({
          targets: this.consultantBadge,
          scaleX: this.consultantBadge.scaleX * 1.24,
          scaleY: this.consultantBadge.scaleY * 1.24,
          duration: 180,
          yoyo: true,
          ease: "Back.easeOut"
        });
        this.spawnBurst(this.consultantBadge.x, this.consultantBadge.y, 7259903, 12);
      };
      this.scale.on("resize", onResize);
      deskEvents.on("paper:loaded", onPaperLoaded);
      deskEvents.on("power:update", onPowerUpdate);
      deskEvents.on("verdict:stamped", onVerdictStamped);
      deskEvents.on("pressure:changed", onPressureChanged);
      deskEvents.on("scanner:pulse", onScannerPulse);
      deskEvents.on("consultant:used", onConsultantUsed);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        deskEvents.off("paper:loaded", onPaperLoaded);
        deskEvents.off("power:update", onPowerUpdate);
        deskEvents.off("verdict:stamped", onVerdictStamped);
        deskEvents.off("pressure:changed", onPressureChanged);
        deskEvents.off("scanner:pulse", onScannerPulse);
        deskEvents.off("consultant:used", onConsultantUsed);
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.elapsed += dt;
      this.displayedPower += (this.currentPower - this.displayedPower) * Math.min(1, dt * 6);
      this.drawPowerMeterOverlay();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.dustMotes) {
        m.dot.x += m.vx * dt;
        m.dot.y += m.vy * dt;
        if (m.dot.x < 0) m.dot.x = w;
        if (m.dot.x > w) m.dot.x = 0;
        if (m.dot.y < 0) m.dot.y = h;
        if (m.dot.y > h) m.dot.y = 0;
        m.dot.alpha = m.baseAlpha + Math.sin(this.elapsed * 1.8 + m.phase) * 0.06;
      }
      if (this.pressureMode !== "none") {
        const pulse = 0.2 + Math.sin(this.elapsed * 5.2) * 0.12;
        const color = this.pressureMode === "viral_hype" ? 15222844 : 15046180;
        this.pressureVignette.clear();
        this.pressureVignette.lineStyle(12, color, pulse);
        this.pressureVignette.strokeRect(6, 6, Math.max(10, w - 12), Math.max(10, h - 12));
      }
    }
    layout(w, h) {
      if (!this.bg) return;
      const scaleX = w / this.bg.width;
      const scaleY = h / this.bg.height;
      const cover = Math.max(scaleX, scaleY);
      this.bg.setPosition(w / 2, h / 2).setScale(cover);
      const wideDesk = w >= 940 && h >= 520;
      const propScale = wideDesk ? Math.min(0.56, w / 2250) : Math.min(0.36, w / 1600);
      if (wideDesk) {
        this.meterOrigin = { x: Math.max(92, w * 0.1), y: h * 0.44, radius: 74 * (propScale / 0.5) };
        this.scannerHome = { x: Math.max(96, w * 0.1), y: h * 0.21 };
        this.consultantHome = { x: Math.max(96, w * 0.1), y: h * 0.72 };
        this.goldHome = { x: Math.min(w - 94, w * 0.9), y: h * 0.36 };
        this.redHome = { x: Math.min(w - 94, w * 0.9), y: h * 0.64 };
        this.powerMeter.setVisible(true);
        this.powerGlow.setVisible(true);
        this.powerNeedle.setVisible(true);
        this.powerLabel.setVisible(true);
        this.scannerUnit.setVisible(true);
        this.consultantBadge.setVisible(true);
        this.goldSeal.setVisible(true);
        this.redStamp.setVisible(true);
      } else {
        this.meterOrigin = { x: 56, y: h - 120, radius: 34 };
        this.scannerHome = { x: w * 0.25, y: 84 };
        this.consultantHome = { x: w * 0.75, y: 84 };
        this.goldHome = { x: w - 52, y: h - 120 };
        this.redHome = { x: w - 52, y: h - 190 };
        const showCompactProps = w >= 520;
        this.powerMeter.setVisible(showCompactProps);
        this.powerGlow.setVisible(showCompactProps);
        this.powerNeedle.setVisible(showCompactProps);
        this.powerLabel.setVisible(showCompactProps);
        this.scannerUnit.setVisible(false);
        this.consultantBadge.setVisible(false);
        this.goldSeal.setVisible(showCompactProps);
        this.redStamp.setVisible(showCompactProps);
      }
      this.powerMeter.setPosition(this.meterOrigin.x, this.meterOrigin.y).setScale(propScale);
      this.powerGlow.setPosition(this.meterOrigin.x, this.meterOrigin.y).setScale(propScale / 0.52);
      this.powerLabel.setPosition(this.meterOrigin.x, this.meterOrigin.y + 84 * propScale * 1.7);
      this.scannerUnit.setPosition(this.scannerHome.x, this.scannerHome.y).setScale(propScale * 0.95);
      this.consultantBadge.setPosition(this.consultantHome.x, this.consultantHome.y).setScale(propScale * 0.85);
      this.goldSeal.setPosition(this.goldHome.x, this.goldHome.y).setScale(propScale * 0.92);
      this.redStamp.setPosition(this.redHome.x, this.redHome.y).setScale(propScale * 0.92);
      this.scanBeam.setPosition(w / 2, h * 0.25).setDisplaySize(Math.min(640, w * 0.78), 10);
      this.drawPowerMeterOverlay();
    }
    drawPowerMeterOverlay() {
      if (!this.powerNeedle || !this.powerMeter.visible) return;
      const p = import_phaser.default.Math.Clamp(this.displayedPower, 0, 100);
      const color = p >= 80 ? 3728062 : p >= 50 ? 16042075 : 15222844;
      const pulse = 0.16 + Math.sin(this.elapsed * 3.4) * 0.08;
      this.powerGlow.setFillStyle(color, pulse);
      const angle = Math.PI - p / 100 * Math.PI;
      const cx = this.meterOrigin.x;
      const cy = this.meterOrigin.y + 8 * (this.powerMeter.scaleX / 0.5);
      const len = 64 * this.powerMeter.scaleX;
      this.powerNeedle.clear();
      this.powerNeedle.lineStyle(4, 1451062, 0.95);
      this.powerNeedle.beginPath();
      this.powerNeedle.moveTo(cx, cy);
      this.powerNeedle.lineTo(cx + Math.cos(angle) * len, cy - Math.sin(angle) * len);
      this.powerNeedle.strokePath();
      this.powerNeedle.fillStyle(14263352, 1);
      this.powerNeedle.fillCircle(cx, cy, 6 * (this.powerMeter.scaleX / 0.5));
      this.powerLabel.setText(`POWER ${Math.round(p)}%`);
      this.powerLabel.setColor(p >= 80 ? "#5cf2d2" : p >= 50 ? "#ffd77a" : "#ff8c85");
    }
    triggerScannerSweep() {
      const h = this.scale.height;
      this.scanBeam.setY(h * 0.22).setAlpha(0.75);
      this.tweens.killTweensOf(this.scanBeam);
      this.tweens.add({
        targets: this.scanBeam,
        y: h * 0.76,
        alpha: 0,
        duration: 620,
        ease: "Sine.easeInOut"
      });
    }
    animateVerdictStamp(verdict, correct) {
      const cx = this.scale.width / 2;
      const cy = this.scale.height / 2;
      const isGold = verdict === "gold_seal";
      const isReject = verdict.startsWith("reject");
      const sprite = isGold ? this.goldSeal : this.redStamp;
      const home = isGold ? this.goldHome : this.redHome;
      const burstColor = !correct ? 16734802 : isGold ? 16042075 : isReject ? 14698050 : 5945318;
      this.spawnBurst(cx, cy, burstColor, correct ? 18 : 10);
      if (sprite.visible) {
        this.tweens.killTweensOf(sprite);
        const baseScale = sprite.scaleX;
        this.tweens.add({
          targets: sprite,
          x: cx,
          y: cy,
          scaleX: baseScale * 1.15,
          scaleY: baseScale * 1.15,
          duration: 160,
          ease: "Cubic.easeOut",
          onComplete: () => {
            this.cameras.main.shake(120, correct ? 4e-3 : 7e-3);
            this.tweens.add({
              targets: sprite,
              x: home.x,
              y: home.y,
              scaleX: baseScale,
              scaleY: baseScale,
              duration: 280,
              delay: 110,
              ease: "Back.easeOut"
            });
          }
        });
      }
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.2, 0.2);
        const dist = import_phaser.default.Math.FloatBetween(38, 120);
        const p = this.add.circle(x, y, import_phaser.default.Math.FloatBetween(3, 6), color, 0.95).setDepth(10);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.2,
          duration: import_phaser.default.Math.Between(360, 620),
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
  };

  // src/data/concepts.ts
  var CONCEPTS = {
    sample_size: {
      id: "sample_size",
      badge: "Core Concept",
      title: "Sample Size (n) & Statistical Power",
      plainSummary: "Sample size (n) is how many people or trials were tested. A tiny study of 12 people can swing wildly by pure luck\u2014just like flipping a coin 4 times and getting all heads!",
      realWorldLink: "Watch the glowing Statistical Power Meter on your desk. Large samples (usually n \u2265 200) push the meter into emerald green so true effects stand out from noise.",
      tip: "If n is tiny (under 40) and Power is in the red, Flag / Reject as an Underpowered Tiny Trial."
    },
    p_hacking: {
      id: "p_hacking",
      badge: "Red Flag",
      title: "P-Hacking & Cherry-Picking",
      plainSummary: 'A p-value under 0.05 means a result has less than a 1-in-20 chance of happening by luck. So if a team tests 20 random things\u2014like jellybeans or chocolate\u20141 will look "significant" by pure chance!',
      realWorldLink: 'Real headline traps like "Chocolate Cures Everything!" often come from testing dozens of variables and only bragging about the one lucky hit.',
      tip: "Check the Variables Tested grid! Many gray misses + 1 lucky p < 0.05 without pre-registration = Flag as P-Hacking."
    },
    file_drawer: {
      id: "file_drawer",
      badge: "Red Flag",
      title: "File Drawer Bias (Publication Bias)",
      plainSummary: 'Imagine a lab runs 8 experiments: 7 show no effect and get locked away in a "file drawer," while only the 1 exciting result gets sent to the journal. Readers never see the full story!',
      realWorldLink: "In medicine and education, hiding boring negative trials makes weak treatments look way more effective than they really are.",
      tip: "If the File Drawer Check reveals hidden negative trials, Flag / Reject for File Drawer Bias."
    },
    prereg_replication: {
      id: "prereg_replication",
      badge: "Science Superpower",
      title: "Pre-Registration & Independent Replication",
      plainSummary: "Pre-registration means scientists write down their exact plan BEFORE looking at the data, so they cannot move the goalposts. Independent replication means another lab runs the same test and gets the same result.",
      realWorldLink: 'A promising, well-powered study is not "bad"\u2014it just needs Pre-Registration or Independent Replication before earning the Replicated Gold Seal!',
      tip: 'Use "Request Action" when a study has a solid sample and clean variables, but is missing Pre-Registration or Independent Replication.'
    },
    funding_panic: {
      id: "funding_panic",
      badge: "Desk Pressure Event",
      title: "Funding Deadline Panic!",
      plainSummary: "Major research grants close this week! Labs are rushing manuscripts to your desk, giving you a countdown timer on each audit.",
      realWorldLink: 'In real academia, "publish or perish" grant deadlines can pressure researchers to rush small or messy studies\u2014making careful editors even more essential.',
      tip: "Stay calm! Scan Sample Size, Variables Tested, and File Drawer first before the timer runs out."
    },
    viral_hype: {
      id: "viral_hype",
      badge: "Desk Pressure Event",
      title: "Viral Media Hype!",
      plainSummary: "A flashy miracle headline just went viral online! Sensational submissions are flooding your inbox under tight deadlines.",
      realWorldLink: "Clickbait headlines travel faster than careful science. Your job is to separate real replicated discoveries from viral noise.",
      tip: "Do not let exciting headlines fool you\u2014check the evidence table every time!"
    },
    scanner_upgrade: {
      id: "scanner_upgrade",
      badge: "Editorial Tool",
      title: "Automated Statistical Scanner",
      plainSummary: "Your new desktop Scanner automatically sweeps every incoming manuscript and highlights red flags like tiny sample sizes or suspiciously high variable counts.",
      realWorldLink: "Real meta-science journals use automated screening tools (like StatCheck) to catch statistical errors before peer review.",
      tip: 'Watch for the crimson "SCANNER FLAG" tags right on the evidence tiles!'
    },
    consultant_upgrade: {
      id: "consultant_upgrade",
      badge: "Editorial Tool",
      title: "Expert Consultant Badge",
      plainSummary: "Not sure about a tricky paper? Click your Expert Consultant Badge to invite a friendly peer reviewer to inspect the evidence and give you a plain-language tip.",
      realWorldLink: "Independent peer reviewers help journal editors spot subtle flaws and verify strong methods.",
      tip: "Your Consultant charges recharge at the start of every new editorial day."
    }
  };
  var CONCEPT_ORDER = [
    "sample_size",
    "p_hacking",
    "file_drawer",
    "prereg_replication",
    "funding_panic",
    "viral_hype",
    "scanner_upgrade",
    "consultant_upgrade"
  ];

  // src/data/papers.ts
  function makeVars(total, luckyIndex, luckyP, labels) {
    const defaultNames = [
      "Focus",
      "Mood",
      "Sleep",
      "Memory",
      "Speed",
      "Calm",
      "Energy",
      "Grip",
      "Math",
      "Reading",
      "Pitch",
      "Posture",
      "Blink",
      "Pulse",
      "Balance",
      "Reflex",
      "Recall",
      "Logic",
      "Stamina",
      "Vocab",
      "Tone",
      "Sight",
      "Humor",
      "Pace"
    ];
    const cells = [];
    for (let i = 0; i < total; i++) {
      const label = labels?.[i] ?? defaultNames[i % defaultNames.length];
      if (i === luckyIndex) {
        cells.push({ label, pValue: luckyP, significant: true });
      } else {
        const p = Number((0.18 + i * 37 % 68 / 100).toFixed(2));
        cells.push({ label, pValue: p, significant: false });
      }
    }
    return cells;
  }
  var CAMPAIGN_DAYS = [
    // DAY 1: Interactive Tutorial + Core Concepts
    {
      day: 1,
      title: "Day 1: Welcome to The Replication Desk",
      subtitle: "Learn to spot strong replicated science vs. p-hacked noise and tiny trials.",
      pressure: "none",
      secondsPerPaper: 0,
      papers: [
        {
          id: "d1_p1",
          headline: "Daily 20-Minute Walk Improves Teen Sleep Quality",
          authors: "Dr. Maya Lin & Sleep Health Consortium",
          section: "Health & Sleep",
          summary: "Students tracked over 8 weeks fell asleep 14 minutes faster on average after adding an afternoon walk.",
          sampleSize: 1240,
          statisticalPower: 96,
          pValue: 2e-3,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 2e-3, ["Sleep Onset"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 2,
          correctVerdict: "gold_seal",
          explanation: "Large sample (n = 1,240), pre-registered single goal, zero hidden trials, and replicated by 2 independent labs. Textbook Replicated Gold Seal!",
          consultantHint: "Every check is green: huge sample, pre-registered plan, and confirmed by 2 other labs. Award the Replicated Gold Seal!",
          introConcept: "sample_size",
          tutorialGuide: {
            focusBox: "sample",
            prompt: 'TUTORIAL STEP 1: Check Sample Size (n = 1,240) and the glowing emerald Power Meter (96%). Pre-Registered, 1 variable, and replicated by 2 labs\u2014tap "Gold Seal" below!'
          }
        },
        {
          id: "d1_p2",
          headline: "Dark Chocolate Cures Everything! (Boosts Focus 400%)",
          authors: "SweetTooth Institute Press Release",
          section: "Nutrition Hype",
          summary: "Authors measured 20 unrelated traits after eating one chocolate square and highlighted the single trait that dipped below p < 0.05.",
          sampleSize: 82,
          statisticalPower: 52,
          pValue: 0.04,
          preRegistered: false,
          variablesTested: 20,
          variableCells: makeVars(20, 13, 0.04),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_phacking",
          explanation: "Classic P-Hacking! Testing 20 random variables without pre-registration almost guarantees 1 lucky p < 0.05 hit by pure chance.",
          consultantHint: "Look at the 20-variable grid: 19 misses and just 1 lucky p = 0.04 without pre-registration. Flag it as P-Hacking!",
          introConcept: "p_hacking",
          tutorialGuide: {
            focusBox: "variables",
            prompt: 'TUTORIAL STEP 2: Spot the P-Hacking! They tested 20 variables until 1 hit p = 0.04 by luck. Tap "Flag / Reject" \u2192 "P-Hacking"!'
          }
        },
        {
          id: "d1_p3",
          headline: "Video Games Boost Math Scores 500% Overnight!",
          authors: "Arcade Labs Pilot Note",
          section: "Education Tech",
          summary: "A single after-school club of 11 students played a puzzle game for one evening and scored higher on a short quiz.",
          sampleSize: 11,
          statisticalPower: 16,
          pValue: 0.045,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 0.045, ["Quiz Score"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_underpowered",
          explanation: "With only n = 11 students and 16% statistical power, results bounce wildly by luck. Always reject underpowered tiny trials making huge claims!",
          consultantHint: "Look at the red Power Meter: n = 11 is far too small to support a 500% claim. Flag as Underpowered Tiny Trial.",
          tutorialGuide: {
            focusBox: "sample",
            prompt: 'TUTORIAL STEP 3: Only n = 11 people were tested (16% Power in the red zone!). Tap "Flag / Reject" \u2192 "Tiny Trial"!'
          }
        },
        {
          id: "d1_p4",
          headline: "Handwritten Class Notes Beat Verbatim Typing for Concept Recall",
          authors: "Prof. Elena Gomez & Learning Network",
          section: "Cognitive Science",
          summary: "Across three independent universities, students who summarized ideas by hand answered conceptual questions 11% more accurately.",
          sampleSize: 890,
          statisticalPower: 91,
          pValue: 4e-3,
          preRegistered: true,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 4e-3, ["Concept Recall", "Fact Recall"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 3,
          correctVerdict: "gold_seal",
          explanation: "Strong sample size (n = 890), pre-registered design, clean p = 0.004, transparent reporting, and 3 independent replications!",
          consultantHint: "Solid across every metric\u2014large sample, pre-registered, and replicated by 3 labs. Award the Replicated Gold Seal."
        }
      ]
    },
    // DAY 2: File Drawer Bias & Requesting Replication / Pre-Registration
    {
      day: 2,
      title: "Day 2: File Drawers & Peer Requests",
      subtitle: "Catch hidden negative results and guide promising studies toward replication.",
      pressure: "none",
      secondsPerPaper: 0,
      papers: [
        {
          id: "d2_p1",
          headline: "Blue-Light Desk Stickers Eliminate All Exam Stress!",
          authors: "CalmGlow Gadgets Research",
          section: "Consumer Wellness",
          summary: 'Submitted one positive classroom survey while keeping 7 earlier "no-effect" classroom tests unpublished in the lab cabinet.',
          sampleSize: 260,
          statisticalPower: 74,
          pValue: 0.03,
          preRegistered: false,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 0.03, ["Calm Score", "Heart Rate"]),
          hiddenNegativeTrials: 7,
          replicatedLabs: 0,
          correctVerdict: "reject_filedrawer",
          explanation: "File Drawer Bias! Hiding 7 negative trials while publishing only the 1 positive outcome distorts the true evidence.",
          consultantHint: "Check the File Drawer audit: 7 negative trials were hidden! Flag this for File Drawer Bias.",
          introConcept: "file_drawer"
        },
        {
          id: "d2_p2",
          headline: "Starting High School 45 Minutes Later Lifts Attendance by 8%",
          authors: "Dr. Omar Hassan, Metro Education Lab",
          section: "Public Policy",
          summary: "A clean, pre-registered district trial with 980 students showed higher attendance, though no other city has replicated it yet.",
          sampleSize: 980,
          statisticalPower: 93,
          pValue: 6e-3,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 6e-3, ["Attendance"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "request_replication",
          explanation: "This study has a great sample and pre-registration, so do not reject it! Request Independent Replication so another team verifies the result.",
          consultantHint: "Everything is clean and pre-registered, but it is still from a single lab (0 replications). Request Independent Replication!",
          introConcept: "prereg_replication"
        },
        {
          id: "d2_p3",
          headline: "Spaced Flashcard Reviews Outperform Night-Before Cramming",
          authors: "Midwest Middle-School Study Group",
          section: "Learning Science",
          summary: "420 students showed stronger 2-week history retention with spaced flashcards, but the team did not pre-register their analysis plan first.",
          sampleSize: 420,
          statisticalPower: 84,
          pValue: 9e-3,
          preRegistered: false,
          variablesTested: 3,
          variableCells: makeVars(3, 0, 9e-3, ["2-Wk Recall", "Quiz Speed", "Confidence"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 1,
          correctVerdict: "request_prereg",
          explanation: "Promising sample (n = 420) and clean data without p-hacking, but exploratory without pre-registration. Request a Pre-Registered confirmatory trial!",
          consultantHint: "Good sample and no file drawer or p-hacking\u2014it is just missing Pre-Registration. Tap Request Action \u2192 Pre-Registration."
        },
        {
          id: "d2_p4",
          headline: "Acoustic Classroom Panels Improve Reading Comprehension in Noisy Wings",
          authors: "Nordic & Pacific Acoustics Consortium",
          section: "School Environment",
          summary: "Four independent school districts tested sound-absorbing panels under a pre-registered protocol with 1,520 students.",
          sampleSize: 1520,
          statisticalPower: 97,
          pValue: 1e-3,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 1e-3, ["Reading Score"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 4,
          correctVerdict: "gold_seal",
          explanation: "Huge sample (n = 1,520), pre-registered, transparent, and replicated across 4 independent districts. Deserves the Replicated Gold Seal!",
          consultantHint: "Zero flaws and 4 independent replications. Stamp it with the Replicated Gold Seal!"
        }
      ]
    },
    // DAY 3: Funding Deadline Panic!
    {
      day: 3,
      title: "Day 3: Funding Deadline Panic!",
      subtitle: "Grant deadlines trigger a countdown timer. Stay sharp under pressure!",
      pressure: "funding_panic",
      secondsPerPaper: 34,
      papers: [
        {
          id: "d3_p1",
          headline: "Mint Chewing Gum Doubles Geometry Speed!",
          authors: "QuickGrant Behavioral Lab",
          section: "Cognition",
          summary: "Rushed before grant cutoffs: tested 18 flavors and quiz sub-scores until spearmint + triangle speed hit p = 0.048.",
          sampleSize: 95,
          statisticalPower: 56,
          pValue: 0.048,
          preRegistered: false,
          variablesTested: 18,
          variableCells: makeVars(18, 9, 0.048),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_phacking",
          explanation: "18 variables tested without pre-registration and a barely-lucky p = 0.048. Classic p-hacking under grant pressure!",
          consultantHint: "18 variables tested with only 1 borderline p = 0.048 hit. Reject for P-Hacking!",
          introConcept: "funding_panic"
        },
        {
          id: "d3_p2",
          headline: "Green Schoolyards Lower Afternoon Heat & Boost Outdoor Play",
          authors: "Urban Ecology Multi-Lab",
          section: "Environmental Science",
          summary: "Pre-registered study across 34 schools (n = 1,850) replicated in two climate zones with all temperature logs published.",
          sampleSize: 1850,
          statisticalPower: 98,
          pValue: 1e-3,
          preRegistered: true,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 1e-3, ["Play Minutes", "Shade Temp"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 2,
          correctVerdict: "gold_seal",
          explanation: "High power, pre-registered, zero hidden trials, and independently replicated. Gold Seal approved!",
          consultantHint: "Everything checks out cleanly with n = 1,850 and 2 replications. Gold Seal!"
        },
        {
          id: "d3_p3",
          headline: "Magnetic Wristbands Prevent All Sports Sprains!",
          authors: "ProBand Athletics Dept.",
          section: "Sports Medicine",
          summary: "Reported one small tournament victory while locking 5 zero-effect season datasets in their internal archive.",
          sampleSize: 210,
          statisticalPower: 70,
          pValue: 0.036,
          preRegistered: false,
          variablesTested: 2,
          variableCells: makeVars(2, 1, 0.036, ["Speed", "Sprains"]),
          hiddenNegativeTrials: 5,
          replicatedLabs: 0,
          correctVerdict: "reject_filedrawer",
          explanation: "5 hidden negative trials in the file drawer! Reject for File Drawer Bias.",
          consultantHint: "Look at the File Drawer box\u20145 negative datasets were hidden from review."
        },
        {
          id: "d3_p4",
          headline: "10-Minute Morning Stretching Cuts Backpack Shoulder Strain",
          authors: "Dr. Priya Nair, Youth Ergonomics",
          section: "Physical Health",
          summary: "Well-powered pre-registered trial (n = 640) with clean outcome reporting, awaiting a second independent lab.",
          sampleSize: 640,
          statisticalPower: 88,
          pValue: 7e-3,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 7e-3, ["Strain Index"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "request_replication",
          explanation: "Strong pre-registered single-lab study\u2014request Independent Replication before awarding the Gold Seal.",
          consultantHint: "Clean and well-powered, just needs a second lab to confirm. Request Independent Replication."
        },
        {
          id: "d3_p5",
          headline: "Classical Violin Reverses Jet Lag in 15 Minutes!",
          authors: "Harmony Pilot Note",
          section: "Chronobiology",
          summary: "Tested only 14 travelers after one weekend flight; statistical power is just 19%.",
          sampleSize: 14,
          statisticalPower: 19,
          pValue: 0.041,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 0.041, ["Alertness"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_underpowered",
          explanation: "n = 14 is way too tiny to draw conclusions (19% power). Flag as Underpowered Tiny Trial.",
          consultantHint: "Check the Power Meter\u2014only 14 participants! Reject as Underpowered Tiny Trial."
        }
      ]
    },
    // DAY 4: Viral Media Hype!
    {
      day: 4,
      title: "Day 4: Viral Media Hype!",
      subtitle: "Clickbait headlines are trending everywhere. Audit fast and protect truth!",
      pressure: "viral_hype",
      secondsPerPaper: 28,
      papers: [
        {
          id: "d4_p1",
          headline: "Neon Socks Make Sprinters 30% Faster\u2014Going Viral!",
          authors: "TrendTrack Sports Blog",
          section: "Viral Claims",
          summary: "Tested 22 sock colors, shoe laces, and warmups without pre-registration until neon lime hit p = 0.044.",
          sampleSize: 76,
          statisticalPower: 48,
          pValue: 0.044,
          preRegistered: false,
          variablesTested: 22,
          variableCells: makeVars(22, 17, 0.044),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_phacking",
          explanation: "22 variables tested without pre-registration\u2014textbook viral p-hacking!",
          consultantHint: "22 variables tested with only 1 lucky hit! Flag as P-Hacking.",
          introConcept: "viral_hype"
        },
        {
          id: "d4_p2",
          headline: "Alkaline Sparkling Water Raises IQ by 25 Points!",
          authors: "FizzBrain Labs",
          section: "Viral Claims",
          summary: "Submitted one small positive club trial while hiding 9 null trials in their corporate file drawer.",
          sampleSize: 190,
          statisticalPower: 68,
          pValue: 0.039,
          preRegistered: false,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 0.039, ["Logic Test", "Memory"]),
          hiddenNegativeTrials: 9,
          replicatedLabs: 0,
          correctVerdict: "reject_filedrawer",
          explanation: "9 hidden negative trials! That is massive File Drawer Bias.",
          consultantHint: "9 unpublished null studies are sitting in the File Drawer. Reject for File Drawer Bias!"
        },
        {
          id: "d4_p3",
          headline: "Peer Tutoring Pairs Boost 7th-Grade Fraction Mastery",
          authors: "Dr. Samira Patel & Math Equity Team",
          section: "Education",
          summary: "Large exploratory dataset (n = 540) with 2 clean outcomes and zero hidden trials, but not pre-registered yet.",
          sampleSize: 540,
          statisticalPower: 87,
          pValue: 5e-3,
          preRegistered: false,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 5e-3, ["Fractions", "Confidence"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 1,
          correctVerdict: "request_prereg",
          explanation: "Good sample and honest reporting, just needs Pre-Registration to lock in the hypothesis before confirmation.",
          consultantHint: "No p-hacking and no hidden trials\u2014only Pre-Registration is missing. Request Pre-Registration!"
        },
        {
          id: "d4_p4",
          headline: "Cinnamon Tea Guarantees Zero Winter Colds!",
          authors: "SpiceClub Micro-Trial",
          section: "Viral Wellness",
          summary: "Tracked just 16 volunteers over two weeks; power meter sits deep in the red at 21%.",
          sampleSize: 16,
          statisticalPower: 21,
          pValue: 0.047,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 0.047, ["Cold Days"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_underpowered",
          explanation: "Only n = 16 participants cannot prove immunity to colds. Reject as Underpowered Tiny Trial.",
          consultantHint: "Tiny sample (n = 16) and red 21% Power Meter. Flag as Underpowered Tiny Trial!"
        },
        {
          id: "d4_p5",
          headline: "Structured Recess Games Improve Afternoon Classroom Focus",
          authors: "Global Child Development Network",
          section: "Child Development",
          summary: "Pre-registered study with n = 2,100 students replicated independently across 5 countries with full open data.",
          sampleSize: 2100,
          statisticalPower: 99,
          pValue: 1e-3,
          preRegistered: true,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 1e-3, ["Focus Task", "Mood"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 5,
          correctVerdict: "gold_seal",
          explanation: "Gold-standard meta-science: n = 2,100, pre-registered, open data, and 5 independent replications!",
          consultantHint: "99% Power and 5 independent replications\u2014award the Replicated Gold Seal!"
        }
      ]
    },
    // DAY 5: Chief Editor's Grand Audit
    {
      day: 5,
      title: "Day 5: Chief Editor Grand Audit",
      subtitle: "Mixed pressure shift! Prove your mastery of the scientific method.",
      pressure: "funding_panic",
      secondsPerPaper: 26,
      papers: [
        {
          id: "d5_p1",
          headline: "Community Tree Planting Cuts Neighborhood Asthma Visits",
          authors: "Public Health Open Replication Project",
          section: "Public Health",
          summary: "Pre-registered 3-city study (n = 3,400) independently replicated by 3 municipal health boards with open datasets.",
          sampleSize: 3400,
          statisticalPower: 99,
          pValue: 1e-3,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 1e-3, ["Clinic Visits"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 3,
          correctVerdict: "gold_seal",
          explanation: "Massive sample, pre-registered, open reporting, and 3 independent replications. Replicated Gold Seal!",
          consultantHint: "A shining example of open science. Award the Replicated Gold Seal!"
        },
        {
          id: "d5_p2",
          headline: "Lavender Pencils Boost Essay Creativity 300%!",
          authors: "AromaDesk Syndicate",
          section: "Viral Claims",
          summary: 'Measured 20 essay features without pre-registration; only "adjective count" crossed p = 0.046.',
          sampleSize: 88,
          statisticalPower: 51,
          pValue: 0.046,
          preRegistered: false,
          variablesTested: 20,
          variableCells: makeVars(20, 6, 0.046),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_phacking",
          explanation: "20 variables dredged for one lucky p = 0.046. Reject for P-Hacking!",
          consultantHint: "20 variables tested and not pre-registered\u2014classic P-Hacking."
        },
        {
          id: "d5_p3",
          headline: "Bilingual Storytime Accelerates Preschool Vocabulary Growth",
          authors: "Dr. Clara Chen, Early Literacy Lab",
          section: "Linguistics",
          summary: "Pre-registered trial with n = 710 families and clean results, awaiting a second independent research group.",
          sampleSize: 710,
          statisticalPower: 90,
          pValue: 4e-3,
          preRegistered: true,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 4e-3, ["Vocab Size", "Listening"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "request_replication",
          explanation: "Well-powered and pre-registered, just needs Independent Replication from another lab.",
          consultantHint: "Everything is strong except 0 independent replications. Request Independent Replication!"
        },
        {
          id: "d5_p4",
          headline: "Titanium Water Bottles Double Swim Endurance!",
          authors: "HydroMetal Marketing Lab",
          section: "Sports Tech",
          summary: "Submitted one swim-meet win while hiding 6 unpublished pool trials that showed zero difference.",
          sampleSize: 230,
          statisticalPower: 72,
          pValue: 0.032,
          preRegistered: false,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 0.032, ["Lap Time", "Recovery"]),
          hiddenNegativeTrials: 6,
          replicatedLabs: 0,
          correctVerdict: "reject_filedrawer",
          explanation: "6 hidden negative trials in the file drawer! Reject for File Drawer Bias.",
          consultantHint: "6 negative trials were hidden away. Flag for File Drawer Bias!"
        },
        {
          id: "d5_p5",
          headline: "Standing Desks Triple Reading Speed in One Day!",
          authors: "QuickPosture Pilot",
          section: "Ergonomics",
          summary: "Only n = 15 students participated in a single afternoon test (Power: 20%).",
          sampleSize: 15,
          statisticalPower: 20,
          pValue: 0.043,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 0.043, ["Words/Min"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_underpowered",
          explanation: "n = 15 is severely underpowered (20%). Flag as Underpowered Tiny Trial.",
          consultantHint: "Tiny sample size of 15 and red Power Meter. Reject as Underpowered Tiny Trial!"
        }
      ]
    }
  ];
  function buildDayConfig(day) {
    if (day <= CAMPAIGN_DAYS.length) {
      return CAMPAIGN_DAYS[day - 1];
    }
    const pressure = day % 2 === 0 ? "viral_hype" : "funding_panic";
    const secondsPerPaper = Math.max(18, 28 - (day - 5) * 2);
    const archetypes = [
      "gold_seal",
      "reject_phacking",
      "reject_filedrawer",
      "reject_underpowered",
      "request_replication",
      "request_prereg"
    ];
    const topics = [
      "Solar Roof Tiles Cool Classrooms",
      "Oatmeal Breakfast Steadiness in Science Lab",
      "Hologram Notebooks Boost Spelling 400%",
      "Quiet Library Zones Aid Essay Focus",
      "Berry Smoothies Double Chess Elo",
      "Outdoor Sketching Lifts Botany Recall"
    ];
    const papers = [];
    for (let i = 0; i < 5; i++) {
      const verdict = archetypes[(day * 3 + i) % archetypes.length];
      const topic = topics[(day + i) % topics.length];
      const baseId = `d${day}_p${i + 1}`;
      if (verdict === "gold_seal") {
        papers.push({
          id: baseId,
          headline: `${topic}: Multi-Lab Open Trial`,
          authors: "Open Science Collaborative",
          section: "Verified Meta-Science",
          summary: "Pre-registered, well-powered study independently replicated across multiple institutions.",
          sampleSize: 950 + i * 180,
          statisticalPower: 94,
          pValue: 2e-3,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 2e-3, ["Primary Outcome"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 2 + i % 3,
          correctVerdict: "gold_seal",
          explanation: "Large sample, pre-registered, no hidden trials, and independently replicated!",
          consultantHint: "All statistical and replication criteria pass. Award the Gold Seal!"
        });
      } else if (verdict === "reject_phacking") {
        papers.push({
          id: baseId,
          headline: `Miracle Claim: ${topic} by 350%!`,
          authors: "ClickMetrics Lab",
          section: "Trending Hype",
          summary: "Tested 20 variables without pre-registration and promoted the single lucky p = 0.04 hit.",
          sampleSize: 80,
          statisticalPower: 50,
          pValue: 0.042,
          preRegistered: false,
          variablesTested: 20,
          variableCells: makeVars(20, (day + i * 5) % 20, 0.042),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_phacking",
          explanation: "20 variables tested without pre-registration\u2014textbook P-Hacking!",
          consultantHint: "Look at the 20-variable matrix: 19 misses and 1 lucky p < 0.05."
        });
      } else if (verdict === "reject_filedrawer") {
        papers.push({
          id: baseId,
          headline: `Breakthrough: ${topic} Every Single Time!`,
          authors: "Selective Press Institute",
          section: "Consumer Claims",
          summary: "Published one positive test while locking 6 null studies away in the file drawer.",
          sampleSize: 240,
          statisticalPower: 73,
          pValue: 0.034,
          preRegistered: false,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 0.034, ["Score", "Time"]),
          hiddenNegativeTrials: 6,
          replicatedLabs: 0,
          correctVerdict: "reject_filedrawer",
          explanation: "6 hidden negative trials found\u2014File Drawer Bias!",
          consultantHint: "Check the File Drawer audit: 6 negative studies were hidden."
        });
      } else if (verdict === "reject_underpowered") {
        papers.push({
          id: baseId,
          headline: `Shocking Pilot: ${topic} Instantly!`,
          authors: "MicroSample Notes",
          section: "Pilot Reports",
          summary: "Only 13 participants were tested in a single afternoon session.",
          sampleSize: 13,
          statisticalPower: 18,
          pValue: 0.044,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 0.044, ["Outcome"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "reject_underpowered",
          explanation: "Tiny sample (n = 13) with 18% statistical power. Reject as Underpowered Tiny Trial.",
          consultantHint: "Sample size n = 13 is far too small\u2014red Power Meter!"
        });
      } else if (verdict === "request_replication") {
        papers.push({
          id: baseId,
          headline: `Promising Trial: ${topic}`,
          authors: "Regional University Team",
          section: "Applied Science",
          summary: "Pre-registered with n = 720 and clean data, awaiting confirmation from a second lab.",
          sampleSize: 720,
          statisticalPower: 90,
          pValue: 5e-3,
          preRegistered: true,
          variablesTested: 1,
          variableCells: makeVars(1, 0, 5e-3, ["Primary Metric"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 0,
          correctVerdict: "request_replication",
          explanation: "Strong single-lab study\u2014request Independent Replication!",
          consultantHint: "Solid sample and pre-registered, just needs a second independent lab."
        });
      } else {
        papers.push({
          id: baseId,
          headline: `Exploratory Study: ${topic}`,
          authors: "Civic Learning Collective",
          section: "Exploratory Science",
          summary: "Healthy sample (n = 480) and honest reporting, but not pre-registered yet.",
          sampleSize: 480,
          statisticalPower: 85,
          pValue: 8e-3,
          preRegistered: false,
          variablesTested: 2,
          variableCells: makeVars(2, 0, 8e-3, ["Primary", "Secondary"]),
          hiddenNegativeTrials: 0,
          replicatedLabs: 1,
          correctVerdict: "request_prereg",
          explanation: "Good sample and clean data, just missing Pre-Registration. Request Pre-Registration!",
          consultantHint: "Only Pre-Registration is missing\u2014ask them to pre-register a confirmatory test."
        });
      }
    }
    return {
      day,
      title: `Day ${day}: Endless Editorial Shift`,
      subtitle: "High-speed meta-science auditing under live press pressure.",
      pressure,
      secondsPerPaper,
      papers
    };
  }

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

  // src/systems/audio.ts
  var SoundController = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.62,
        muteStorageKey: "replication_desk_muted",
        defaultSfxMinGapMs: 45
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load({
          bgm: "assets/audio/bgm_desk.mp3",
          paper: "assets/audio/sfx_paper.wav",
          stamp_gold: "assets/audio/sfx_stamp_gold.wav",
          stamp_reject: "assets/audio/sfx_stamp_reject.wav",
          stamp_revise: "assets/audio/sfx_stamp_revise.wav",
          scanner: "assets/audio/sfx_scanner.wav",
          alert: "assets/audio/sfx_alert.wav",
          click: "assets/audio/sfx_click.wav",
          error: "assets/audio/sfx_error.wav",
          fanfare: "assets/audio/sfx_fanfare.wav"
        }).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    play(key, rate = 1) {
      if (!this.loaded) return;
      this.audio.playSfx(key, { volume: 0.7, rate, jitter: 0.04 });
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var sound = new SoundController();

  // src/systems/storage.ts
  var STORAGE_KEY = "replication_desk_progress_v1";
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    highestDay: 1,
    seenConcepts: []
  };
  async function loadProgress() {
    const raw = await loadState(STORAGE_KEY, DEFAULT_PROGRESS);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_PROGRESS, seenConcepts: [] };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Number(raw.bestStreak) : 0,
      highestDay: Number.isFinite(raw.highestDay) ? Math.max(1, Number(raw.highestDay)) : 1,
      seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : []
    };
  }
  async function persistProgress(progress) {
    await saveState(STORAGE_KEY, progress);
  }

  // src/ui/DeskUI.ts
  var VERDICT_LABELS = {
    gold_seal: "Award Replicated Gold Seal",
    reject_phacking: "Flag: P-Hacking / Cherry-Picking",
    reject_filedrawer: "Flag: File Drawer Bias",
    reject_underpowered: "Flag: Underpowered Tiny Trial",
    request_replication: "Request Independent Replication",
    request_prereg: "Request Pre-Registration"
  };
  var DeskUI = class {
    root;
    state;
    progress = {
      schemaVersion: 1,
      highScore: 0,
      bestStreak: 0,
      highestDay: 1,
      seenConcepts: []
    };
    currentDayConfig = buildDayConfig(1);
    currentPaper = null;
    openSubMenu = "none";
    consultantRevealed = false;
    modalBlocking = false;
    awaitingNextPaper = false;
    keydownHandler;
    // Cached DOM references
    titleScreen;
    hudBar;
    pressureBanner;
    pressureText;
    timerFill;
    timerDigits;
    tutorialBanner;
    manuscriptCard;
    actionDock;
    subActions;
    modalBackdrop;
    modalCard;
    constructor(root) {
      this.root = root;
      this.state = {
        screen: "title",
        day: 1,
        score: 0,
        credibility: 0,
        integrity: 100,
        maxIntegrity: 100,
        streak: 0,
        bestStreak: 0,
        paperIndex: 0,
        papersInDay: 4,
        currentPaperId: null,
        currentPower: 50,
        pressureEvent: "none",
        timerRemaining: 0,
        timerMax: 0,
        upgrades: {
          scannerLevel: 0,
          consultantMax: 1,
          consultantCharges: 1
        },
        tutorialActive: true,
        muted: sound.isMuted(),
        paused: false,
        player: {
          auditedCount: 0,
          correctCount: 0
        }
      };
      this.buildDOM();
      this.keydownHandler = (e) => this.handleKeydown(e);
      window.addEventListener("keydown", this.keydownHandler);
      loadProgress().then((saved) => {
        this.progress = saved;
        this.state.bestStreak = Math.max(this.state.bestStreak, saved.bestStreak);
        this.updateTitleHighScore();
      });
    }
    getState() {
      return this.state;
    }
    setPaused(paused) {
      this.state.paused = paused;
    }
    tick(dtSeconds) {
      if (this.state.screen !== "playing" || this.state.paused || this.modalBlocking || this.awaitingNextPaper) {
        return;
      }
      if (this.state.timerMax > 0 && this.state.timerRemaining > 0) {
        this.state.timerRemaining = Math.max(0, this.state.timerRemaining - dtSeconds);
        this.updateTimerUI();
        if (this.state.timerRemaining <= 0) {
          this.handleTimeout();
        }
      }
    }
    startNewGame(skipTutorial = false) {
      sound.unlockAndStartBgm();
      sound.play("paper");
      this.state.screen = "playing";
      this.state.day = 1;
      this.state.score = 0;
      this.state.credibility = 0;
      this.state.integrity = 100;
      this.state.streak = 0;
      this.state.tutorialActive = !skipTutorial;
      this.state.upgrades = {
        scannerLevel: 0,
        consultantMax: 1,
        consultantCharges: 1
      };
      this.state.player = { auditedCount: 0, correctCount: 0 };
      this.titleScreen.classList.add("hidden");
      this.hudBar.classList.add("visible");
      this.actionDock.classList.add("visible");
      this.loadDay(1);
    }
    submitVerdict(verdict) {
      if (this.state.screen !== "playing" || !this.currentPaper || this.awaitingNextPaper || this.modalBlocking) {
        return;
      }
      sound.unlockAndStartBgm();
      this.openSubMenu = "none";
      this.renderSubActions();
      const paper = this.currentPaper;
      const correct = verdict === paper.correctVerdict;
      this.state.player.auditedCount += 1;
      this.awaitingNextPaper = true;
      deskEvents.emit("verdict:stamped", { verdict, correct });
      if (correct) {
        this.state.player.correctCount += 1;
        this.state.streak += 1;
        this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
        const streakBonus = Math.min(4, this.state.streak - 1) * 15;
        const speedBonus = this.state.timerMax > 0 ? Math.round(this.state.timerRemaining / this.state.timerMax * 35) : 0;
        const earned = 100 + streakBonus + speedBonus;
        this.state.score += earned;
        this.state.credibility += 45 + Math.min(30, (this.state.streak - 1) * 10);
        if (verdict === "gold_seal") {
          sound.play("stamp_gold");
        } else if (verdict.startsWith("reject")) {
          sound.play("stamp_reject");
        } else {
          sound.play("stamp_revise");
        }
        navigator.vibrate?.(15);
        this.showFeedbackModal(true, earned, paper, verdict);
      } else {
        this.state.streak = 0;
        this.state.integrity = Math.max(0, this.state.integrity - 25);
        sound.play("error");
        navigator.vibrate?.([20, 30, 20]);
        this.showFeedbackModal(false, 0, paper, verdict);
      }
      this.saveLifetimeStats();
      this.renderHUD();
    }
    handleTimeout() {
      if (!this.currentPaper || this.awaitingNextPaper) return;
      this.awaitingNextPaper = true;
      this.state.player.auditedCount += 1;
      this.state.streak = 0;
      this.state.integrity = Math.max(0, this.state.integrity - 20);
      sound.play("error");
      this.renderHUD();
      this.showModal(
        `
      <div><span class="feedback-badge wrong">Deadline Missed!</span></div>
      <h3 style="margin:0;font-size:21px;color:#121a26;">Press Deadline Expired</h3>
      <p style="margin:0;font-size:15px;line-height:1.45;">
        The paper went to press without your audit, costing <strong>-20 Journal Integrity</strong>.
      </p>
      <p style="margin:0;font-size:14.5px;line-height:1.4;background:#f4ebd4;padding:10px;border-radius:8px;">
        <strong>Correct Editorial Call:</strong> ${VERDICT_LABELS[this.currentPaper.correctVerdict]}<br/>
        ${this.currentPaper.explanation}
      </p>
      <div style="display:flex;justify-content:flex-end;">
        <button class="primary-cta" id="btn-next-paper">Next Paper</button>
      </div>
      `,
        () => {
          const btn = this.modalCard.querySelector("#btn-next-paper");
          btn?.addEventListener("click", () => {
            sound.play("click");
            this.closeModal();
            this.advanceAfterPaper();
          });
        }
      );
    }
    loadDay(day) {
      this.state.day = day;
      this.currentDayConfig = buildDayConfig(day);
      this.state.paperIndex = 0;
      this.state.papersInDay = this.currentDayConfig.papers.length;
      this.state.pressureEvent = this.currentDayConfig.pressure;
      this.state.upgrades.consultantCharges = this.state.upgrades.consultantMax;
      this.awaitingNextPaper = false;
      deskEvents.emit("pressure:changed", this.state.pressureEvent);
      if (this.state.pressureEvent !== "none") {
        sound.play("alert");
      }
      this.renderPressureBanner();
      this.loadPaper(0);
    }
    loadPaper(index) {
      const paper = this.currentDayConfig.papers[index];
      if (!paper) {
        this.finishDay();
        return;
      }
      this.currentPaper = paper;
      this.state.paperIndex = index;
      this.state.currentPaperId = paper.id;
      this.state.currentPower = paper.statisticalPower;
      this.state.timerMax = this.currentDayConfig.secondsPerPaper;
      this.state.timerRemaining = this.currentDayConfig.secondsPerPaper;
      this.consultantRevealed = false;
      this.openSubMenu = "none";
      this.awaitingNextPaper = false;
      sound.play("paper");
      if (this.state.upgrades.scannerLevel > 0) {
        sound.play("scanner", 1.05);
      }
      deskEvents.emit("paper:loaded", paper, this.state.upgrades.scannerLevel);
      deskEvents.emit("power:update", paper.statisticalPower);
      this.renderHUD();
      this.renderManuscript(paper);
      this.renderSubActions();
      this.updateTimerUI();
      if (paper.introConcept && !this.hasSeenConcept(paper.introConcept)) {
        this.markConceptSeen(paper.introConcept);
        this.showConceptModal(paper.introConcept);
      }
    }
    advanceAfterPaper() {
      this.awaitingNextPaper = false;
      if (this.state.integrity <= 0) {
        this.triggerGameOver();
        return;
      }
      const nextIdx = this.state.paperIndex + 1;
      if (nextIdx >= this.currentDayConfig.papers.length) {
        this.finishDay();
      } else {
        this.loadPaper(nextIdx);
      }
    }
    finishDay() {
      this.state.screen = "day_complete";
      this.currentPaper = null;
      this.state.currentPaperId = null;
      this.manuscriptCard.classList.remove("visible");
      this.tutorialBanner.classList.remove("visible");
      this.actionDock.classList.remove("visible");
      this.pressureBanner.classList.remove("active");
      deskEvents.emit("pressure:changed", "none");
      deskEvents.emit("day:cleared", this.state.day);
      sound.play("fanfare");
      this.progress.highestDay = Math.max(this.progress.highestDay, this.state.day + 1);
      this.saveLifetimeStats();
      this.showUpgradeDeskModal();
    }
    triggerGameOver() {
      this.state.screen = "gameover";
      this.currentPaper = null;
      this.state.currentPaperId = null;
      this.manuscriptCard.classList.remove("visible");
      this.tutorialBanner.classList.remove("visible");
      this.actionDock.classList.remove("visible");
      this.pressureBanner.classList.remove("active");
      deskEvents.emit("pressure:changed", "none");
      const acc = this.state.player.auditedCount > 0 ? Math.round(this.state.player.correctCount / this.state.player.auditedCount * 100) : 0;
      this.showModal(
        `
      <div><span class="feedback-badge wrong">Journal Suspended</span></div>
      <h2 style="margin:0;font-size:26px;color:#121a26;">Editorial Integrity Depleted</h2>
      <p style="margin:0;font-size:15px;line-height:1.45;">
        Too many flawed papers slipped through\u2014or solid studies were wrongly blocked\u2014on Day ${this.state.day}.
        Good science takes careful evidence checks!
      </p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
        <div class="ev-box"><span class="ev-label">Score</span><span class="ev-val mono">${this.state.score}</span></div>
        <div class="ev-box"><span class="ev-label">Accuracy</span><span class="ev-val mono">${acc}%</span></div>
        <div class="ev-box"><span class="ev-label">Best Streak</span><span class="ev-val mono">${this.state.bestStreak}</span></div>
      </div>
      <div class="cta-row">
        <button class="primary-cta" id="btn-restart-game">Play Again</button>
      </div>
      `,
        () => {
          this.modalCard.querySelector("#btn-restart-game")?.addEventListener("click", () => {
            sound.play("click");
            this.closeModal();
            this.startNewGame(true);
          });
        }
      );
    }
    showUpgradeDeskModal() {
      const nextDay = this.state.day + 1;
      const scanCost = this.state.upgrades.scannerLevel === 0 ? 120 : 200;
      const canBuyScan = this.state.upgrades.scannerLevel < 2 && this.state.credibility >= scanCost;
      const consultCost = 110;
      const canBuyConsult = this.state.upgrades.consultantMax < 3 && this.state.credibility >= consultCost;
      const healCost = 80;
      const canHeal = this.state.integrity < this.state.maxIntegrity && this.state.credibility >= healCost;
      const victoryNote = this.state.day === 5 ? `<div style="background:#d5f5ec;border:1.5px solid #1fa88a;border-radius:8px;padding:10px;font-size:14.5px;color:#0e5c4a;">
             <strong>Chief Editor Promotion Earned!</strong> You completed all 5 Campaign Days. Continue into Endless Shifts to chase a new high score!
           </div>` : "";
      this.showModal(
        `
      <div><span class="feedback-badge correct">Day ${this.state.day} Complete</span></div>
      <h2 style="margin:0;font-size:24px;color:#121a26;">Editorial Upgrade Desk</h2>
      ${victoryNote}
      <p style="margin:0;font-size:14.5px;color:#39465a;">
        Spend <strong>Research Credibility</strong> (<span class="mono" style="color:#a36a0c;">${this.state.credibility} pts</span>) to equip real-world meta-science tools before Day ${nextDay}.
      </p>

      <div class="upgrade-item">
        <div class="upgrade-info">
          <h4>Automated Statistical Scanner (Lv.${this.state.upgrades.scannerLevel}/2)</h4>
          <p>${this.state.upgrades.scannerLevel === 0 ? "Auto-flags tiny sample sizes (n < 40) and high variable counts." : this.state.upgrades.scannerLevel === 1 ? "Upgrade Lv.2: Also flags File Drawer anomalies and missing Pre-Registration." : "Fully upgraded! Sweeps every incoming manuscript automatically."}</p>
        </div>
        <button class="sub-btn" id="btn-buy-scan" ${!canBuyScan ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ""}>
          ${this.state.upgrades.scannerLevel >= 2 ? "Maxed" : `${scanCost} pts`}
        </button>
      </div>

      <div class="upgrade-item">
        <div class="upgrade-info">
          <h4>Expert Consultant Badge (${this.state.upgrades.consultantMax}/3 per day)</h4>
          <p>Adds +1 daily peer-reviewer callout to inspect tricky submissions.</p>
        </div>
        <button class="sub-btn" id="btn-buy-consult" ${!canBuyConsult ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ""}>
          ${this.state.upgrades.consultantMax >= 3 ? "Maxed" : `${consultCost} pts`}
        </button>
      </div>

      <div class="upgrade-item">
        <div class="upgrade-info">
          <h4>Peer Audit Repair (+25 Integrity)</h4>
          <p>Current Journal Integrity: <strong>${this.state.integrity}/${this.state.maxIntegrity}</strong></p>
        </div>
        <button class="sub-btn" id="btn-buy-heal" ${!canHeal ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ""}>
          ${this.state.integrity >= this.state.maxIntegrity ? "Full" : `${healCost} pts`}
        </button>
      </div>

      <div style="display:flex;justify-content:flex-end;margin-top:4px;">
        <button class="primary-cta" id="btn-start-next-day">Start Day ${nextDay}</button>
      </div>
      `,
        () => {
          this.modalCard.querySelector("#btn-buy-scan")?.addEventListener("click", () => {
            if (!canBuyScan) return;
            this.state.credibility -= scanCost;
            this.state.upgrades.scannerLevel += 1;
            sound.play("scanner");
            deskEvents.emit("scanner:pulse");
            this.renderHUD();
            if (!this.hasSeenConcept("scanner_upgrade")) {
              this.markConceptSeen("scanner_upgrade");
              this.showConceptModal("scanner_upgrade", () => this.showUpgradeDeskModal());
            } else {
              this.showUpgradeDeskModal();
            }
          });
          this.modalCard.querySelector("#btn-buy-consult")?.addEventListener("click", () => {
            if (!canBuyConsult) return;
            this.state.credibility -= consultCost;
            this.state.upgrades.consultantMax += 1;
            sound.play("stamp_revise");
            deskEvents.emit("consultant:used");
            this.renderHUD();
            if (!this.hasSeenConcept("consultant_upgrade")) {
              this.markConceptSeen("consultant_upgrade");
              this.showConceptModal("consultant_upgrade", () => this.showUpgradeDeskModal());
            } else {
              this.showUpgradeDeskModal();
            }
          });
          this.modalCard.querySelector("#btn-buy-heal")?.addEventListener("click", () => {
            if (!canHeal) return;
            this.state.credibility -= healCost;
            this.state.integrity = Math.min(this.state.maxIntegrity, this.state.integrity + 25);
            sound.play("stamp_gold");
            this.renderHUD();
            this.showUpgradeDeskModal();
          });
          this.modalCard.querySelector("#btn-start-next-day")?.addEventListener("click", () => {
            sound.play("click");
            this.closeModal();
            this.state.screen = "playing";
            this.actionDock.classList.add("visible");
            this.loadDay(nextDay);
          });
        }
      );
    }
    showFeedbackModal(correct, earned, paper, chosen) {
      const badge = correct ? `<span class="feedback-badge correct">Spot-On Audit! +${earned} Score</span>` : `<span class="feedback-badge wrong">Audit Flaw Missed (-25 Integrity)</span>`;
      const chosenNote = correct ? "" : `<p style="margin:0;font-size:14px;color:#7a211e;">You chose: <strong>${VERDICT_LABELS[chosen]}</strong><br/>Expected: <strong>${VERDICT_LABELS[paper.correctVerdict]}</strong></p>`;
      this.showModal(
        `
      <div>${badge}</div>
      <h3 style="margin:0;font-size:20px;color:#121a26;">${paper.headline}</h3>
      ${chosenNote}
      <p style="margin:0;font-size:15px;line-height:1.45;background:#f3ead5;padding:11px 12px;border-radius:8px;border-left:4px solid ${correct ? "#1fa88a" : "#c83e3b"};">
        ${paper.explanation}
      </p>
      <div style="display:flex;justify-content:flex-end;">
        <button class="primary-cta" id="btn-continue-audit">Continue</button>
      </div>
      `,
        () => {
          this.modalCard.querySelector("#btn-continue-audit")?.addEventListener("click", () => {
            sound.play("click");
            this.closeModal();
            this.advanceAfterPaper();
          });
        }
      );
    }
    showConceptModal(id, onDone) {
      const c = CONCEPTS[id];
      this.showModal(
        `
      <div><span class="paper-tag">${c.badge}</span></div>
      <h2 style="margin:0;font-size:23px;color:#121a26;">${c.title}</h2>
      <p style="margin:0;font-size:15.5px;line-height:1.45;">${c.plainSummary}</p>
      <p style="margin:0;font-size:14.5px;line-height:1.42;color:#2b3b4e;background:#eef5f2;padding:10px 12px;border-radius:8px;border-left:4px solid #1fa88a;">
        <strong>Real-World Science:</strong> ${c.realWorldLink}
      </p>
      <p style="margin:0;font-size:14px;line-height:1.38;color:#6e4406;background:#fdf3d7;padding:9px 12px;border-radius:8px;">
        <strong>Desk Tip:</strong> ${c.tip}
      </p>
      <div style="display:flex;justify-content:flex-end;">
        <button class="primary-cta" id="btn-got-it">Got It!</button>
      </div>
      `,
        () => {
          this.modalCard.querySelector("#btn-got-it")?.addEventListener("click", () => {
            sound.play("click");
            this.closeModal();
            onDone?.();
          });
        }
      );
    }
    showFieldGuideModal() {
      const items = CONCEPT_ORDER.map((id) => {
        const c = CONCEPTS[id];
        return `
        <div class="ev-box" style="gap:5px;">
          <div class="ev-label"><span>${c.title}</span><span class="paper-tag">${c.badge}</span></div>
          <div style="font-size:13.5px;line-height:1.38;color:#233042;">${c.plainSummary}</div>
          <div style="font-size:12.5px;color:#6c450a;"><strong>Tip:</strong> ${c.tip}</div>
        </div>
      `;
      }).join("");
      this.showModal(
        `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h2 style="margin:0;font-size:22px;color:#121a26;">Meta-Science Field Guide</h2>
        <button class="sub-btn" id="btn-close-guide">Close</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">${items}</div>
      `,
        () => {
          this.modalCard.querySelector("#btn-close-guide")?.addEventListener("click", () => {
            sound.play("click");
            this.closeModal();
          });
        }
      );
    }
    buildDOM() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      const hintCopy = isTouch ? "Tap a paper\u2019s evidence tiles and press a stamp below." : "Click stamps below or press keys [1] Gold Seal, [2] Reject, [3] Request.";
      this.root.innerHTML = `
      <!-- Top HUD -->
      <div class="hud-bar pointer-auto" id="hud-bar" style="opacity:0;">
        <div class="hud-group">
          <div class="hud-pill">
            <span class="hud-label">Day</span>
            <span class="hud-value" id="hud-day">1</span>
          </div>
          <div class="hud-pill">
            <span class="hud-label">Queue</span>
            <span class="hud-value" id="hud-queue">1/4</span>
          </div>
          <div class="hud-pill">
            <span class="hud-label">Integrity</span>
            <div class="integrity-bar"><div class="integrity-fill" id="hud-integrity-fill" style="width:100%;"></div></div>
            <span class="hud-value" id="hud-integrity-val">100</span>
          </div>
          <div class="hud-pill">
            <span class="hud-label">Streak</span>
            <span class="hud-value" id="hud-streak">0</span>
          </div>
          <div class="hud-pill">
            <span class="hud-label">Score</span>
            <span class="hud-value" id="hud-score">0</span>
          </div>
        </div>
        <div class="hud-group">
          <button class="hud-btn" id="btn-field-guide" title="Plain-Language Science Guide">Guide</button>
          <button class="hud-btn" id="btn-mute" title="Toggle Sound">${this.state.muted ? "Muted" : "Audio"}</button>
        </div>
      </div>

      <!-- Dynamic Pressure Event Banner -->
      <div class="pressure-banner pointer-auto" id="pressure-banner">
        <span id="pressure-text" style="font-weight:700;font-size:14px;"></span>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="timer-track"><div class="timer-fill" id="timer-fill" style="width:100%;"></div></div>
          <span class="mono" id="timer-digits" style="font-size:13px;min-width:34px;">30s</span>
        </div>
      </div>

      <!-- Center Desk Workspace -->
      <div class="workspace-wrap">
        <div class="manuscript-card pointer-auto" id="manuscript-card"></div>
      </div>

      <!-- Bottom Editorial Stamp Dock -->
      <div class="action-dock pointer-auto" id="action-dock">
        <div class="tutorial-banner" id="tutorial-banner"></div>
        <div class="sub-actions" id="sub-actions"></div>
        <div class="main-actions">
          <button class="verdict-btn gold" id="btn-verdict-gold">\u2605 Gold Seal</button>
          <button class="verdict-btn reject" id="btn-verdict-reject">\u2715 Flag / Reject</button>
          <button class="verdict-btn revise" id="btn-verdict-revise">\u21BB Request Action</button>
        </div>
      </div>

      <!-- Title Overlay (Over Live Desk Canvas) -->
      <div class="title-screen" id="title-screen">
        <div class="title-plaque">
          <div class="title-kicker">Meta-Science Editorial Audit</div>
          <h1 class="title-main">The Replication Desk</h1>
          <p class="title-sub">
            Audit incoming research headlines! Catch p-hacked cherry-picking, hidden file drawers,
            and tiny trials before awarding the <strong>Replicated Gold Seal</strong>.
          </p>
          <div style="font-size:13.5px;color:#b8c7d9;">${hintCopy}</div>
          <div id="title-highscore" class="mono" style="font-size:13px;color:#f4c85b;display:none;"></div>
          <div class="cta-row">
            <button class="primary-cta" id="btn-start-play">Start Editing</button>
            <button class="secondary-cta" id="btn-skip-tutorial">Skip Tutorial</button>
          </div>
        </div>
      </div>

      <!-- Shared Modal Backdrop -->
      <div class="overlay-backdrop" id="modal-backdrop">
        <div class="modal-card" id="modal-card"></div>
      </div>
    `;
      this.titleScreen = this.root.querySelector("#title-screen");
      this.hudBar = this.root.querySelector("#hud-bar");
      this.pressureBanner = this.root.querySelector("#pressure-banner");
      this.pressureText = this.root.querySelector("#pressure-text");
      this.timerFill = this.root.querySelector("#timer-fill");
      this.timerDigits = this.root.querySelector("#timer-digits");
      this.tutorialBanner = this.root.querySelector("#tutorial-banner");
      this.manuscriptCard = this.root.querySelector("#manuscript-card");
      this.actionDock = this.root.querySelector("#action-dock");
      this.subActions = this.root.querySelector("#sub-actions");
      this.modalBackdrop = this.root.querySelector("#modal-backdrop");
      this.modalCard = this.root.querySelector("#modal-card");
      this.root.querySelector("#btn-start-play")?.addEventListener("click", () => {
        this.startNewGame(false);
      });
      this.root.querySelector("#btn-skip-tutorial")?.addEventListener("click", () => {
        this.startNewGame(true);
      });
      this.root.querySelector("#btn-field-guide")?.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.play("click");
        this.showFieldGuideModal();
      });
      this.root.querySelector("#btn-mute")?.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        this.state.muted = sound.toggleMute();
        const btn = this.root.querySelector("#btn-mute");
        if (btn) btn.textContent = this.state.muted ? "Muted" : "Audio";
      });
      this.root.querySelector("#btn-verdict-gold")?.addEventListener("click", () => {
        this.submitVerdict("gold_seal");
      });
      this.root.querySelector("#btn-verdict-reject")?.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.play("click");
        this.openSubMenu = this.openSubMenu === "reject" ? "none" : "reject";
        this.renderSubActions();
      });
      this.root.querySelector("#btn-verdict-revise")?.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.play("click");
        this.openSubMenu = this.openSubMenu === "revise" ? "none" : "revise";
        this.renderSubActions();
      });
    }
    renderHUD() {
      const dayEl = this.root.querySelector("#hud-day");
      const queueEl = this.root.querySelector("#hud-queue");
      const intFill = this.root.querySelector("#hud-integrity-fill");
      const intVal = this.root.querySelector("#hud-integrity-val");
      const streakEl = this.root.querySelector("#hud-streak");
      const scoreEl = this.root.querySelector("#hud-score");
      if (dayEl) dayEl.textContent = String(this.state.day);
      if (queueEl) queueEl.textContent = `${this.state.paperIndex + 1}/${this.state.papersInDay}`;
      if (intVal) intVal.textContent = String(this.state.integrity);
      if (intFill) {
        intFill.style.width = `${this.state.integrity}%`;
        intFill.style.background = this.state.integrity >= 60 ? "linear-gradient(90deg, #1fa88a, #38e2be)" : this.state.integrity >= 30 ? "linear-gradient(90deg, #df8b28, #f4c85b)" : "linear-gradient(90deg, #b42b28, #e8554f)";
      }
      if (streakEl) streakEl.textContent = `${this.state.streak}x`;
      if (scoreEl) scoreEl.textContent = String(this.state.score);
      const consultBtn = this.root.querySelector("#btn-ask-consultant");
      if (consultBtn) {
        consultBtn.textContent = `Hint (${this.state.upgrades.consultantCharges})`;
        consultBtn.disabled = this.state.upgrades.consultantCharges <= 0 || this.consultantRevealed || !this.currentPaper;
        consultBtn.style.opacity = consultBtn.disabled ? "0.48" : "1";
      }
    }
    renderPressureBanner() {
      if (this.state.pressureEvent === "none") {
        this.pressureBanner.classList.remove("active");
        return;
      }
      this.pressureBanner.classList.add("active");
      this.pressureText.textContent = this.state.pressureEvent === "funding_panic" ? "\u26A1 FUNDING DEADLINE PANIC \u2014 Fast Audit Timer Active!" : "\u{1F525} VIRAL MEDIA HYPE \u2014 Clickbait Surge Under Deadline!";
    }
    updateTimerUI() {
      if (this.state.timerMax <= 0) return;
      const pct = Math.max(0, Math.min(100, this.state.timerRemaining / this.state.timerMax * 100));
      this.timerFill.style.width = `${pct}%`;
      this.timerDigits.textContent = `${Math.ceil(this.state.timerRemaining)}s`;
    }
    renderManuscript(paper) {
      this.manuscriptCard.classList.add("visible");
      const scanLv = this.state.upgrades.scannerLevel;
      const flagSample = scanLv >= 1 && paper.sampleSize < 40;
      const flagVars = scanLv >= 1 && paper.variablesTested >= 10 && !paper.preRegistered;
      const flagDrawer = scanLv >= 2 && paper.hiddenNegativeTrials > 0;
      const flagPrereg = scanLv >= 2 && !paper.preRegistered && paper.variablesTested < 10;
      const powerColor = paper.statisticalPower >= 80 ? "#1fa88a" : paper.statisticalPower >= 50 ? "#df8b28" : "#c83e3b";
      const sampleClass = paper.sampleSize >= 200 ? "good" : paper.sampleSize >= 50 ? "warn" : "bad";
      const varsClass = paper.variablesTested <= 3 ? "good" : paper.variablesTested <= 6 ? "warn" : "bad";
      const drawerClass = paper.hiddenNegativeTrials === 0 ? "good" : "bad";
      const repClass = paper.replicatedLabs >= 1 ? "good" : "warn";
      const focus = this.state.tutorialActive ? paper.tutorialGuide?.focusBox : void 0;
      const varCellsHtml = paper.variablesTested > 1 ? `<div class="var-matrix">${paper.variableCells.map(
        (c) => `<span class="var-dot ${c.significant ? paper.variablesTested >= 10 ? "hit" : "clean-hit" : ""}">${c.label}: p=${c.pValue.toFixed(paper.pValue < 0.01 && c.significant ? 3 : 2)}</span>`
      ).join("")}</div>` : "";
      this.manuscriptCard.innerHTML = `
      <div class="paper-meta">
        <span class="paper-tag">${paper.section}</span>
        <span>${paper.authors}</span>
        <span class="mono">Reported p = ${paper.pValue}</span>
      </div>
      <h2 class="paper-headline">${paper.headline}</h2>
      <p class="paper-summary">${paper.summary}</p>

      <div class="evidence-grid">
        <div class="ev-box ${focus === "sample" ? "tutorial-focus" : ""} ${flagSample ? "scanner-flagged" : ""}">
          <div class="ev-label">
            <span>Sample Size & Power</span>
            ${flagSample ? '<span class="scanner-chip">SCANNER FLAG</span>' : ""}
          </div>
          <div class="ev-val ${sampleClass}">
            <span class="mono">n = ${paper.sampleSize.toLocaleString()}</span>
            <span class="mono">${paper.statisticalPower}% Power</span>
          </div>
          <div class="power-inline">
            <div class="power-track">
              <div class="power-fill" style="width:${paper.statisticalPower}%;background:${powerColor};"></div>
            </div>
          </div>
        </div>

        <div class="ev-box ${flagPrereg ? "scanner-flagged" : ""}">
          <div class="ev-label">
            <span>Pre-Registration</span>
            ${flagPrereg ? '<span class="scanner-chip">SCANNER FLAG</span>' : ""}
          </div>
          <div class="ev-val ${paper.preRegistered ? "good" : "warn"}">
            ${paper.preRegistered ? "\u2713 Locked Before Data" : "\u26A0 Not Pre-Registered"}
          </div>
        </div>

        <div class="ev-box ${focus === "drawer" ? "tutorial-focus" : ""} ${flagDrawer ? "scanner-flagged" : ""}">
          <div class="ev-label">
            <span>File Drawer Audit</span>
            ${flagDrawer ? '<span class="scanner-chip">SCANNER FLAG</span>' : ""}
          </div>
          <div class="ev-val ${drawerClass}">
            ${paper.hiddenNegativeTrials === 0 ? "\u2713 All Trials Reported" : `\u26A0 ${paper.hiddenNegativeTrials} Hidden Negative Trials!`}
          </div>
        </div>

        <div class="ev-box ${focus === "replication" ? "tutorial-focus" : ""}">
          <div class="ev-label"><span>Independent Replication</span></div>
          <div class="ev-val ${repClass}">
            ${paper.replicatedLabs > 0 ? `\u2713 Confirmed (${paper.replicatedLabs} ${paper.replicatedLabs === 1 ? "Lab" : "Labs"})` : "\u25CB Single Lab Only (0 Reps)"}
          </div>
        </div>

        <div class="ev-box wide ${focus === "variables" ? "tutorial-focus" : ""} ${flagVars ? "scanner-flagged" : ""}">
          <div class="ev-label">
            <span>Variables Tested (${paper.variablesTested})</span>
            ${flagVars ? '<span class="scanner-chip">SCANNER FLAG</span>' : ""}
          </div>
          <div class="ev-val ${varsClass}">
            ${paper.variablesTested >= 10 ? `\u26A0 ${paper.variablesTested} Variables Tested \u2192 1 Lucky p < 0.05` : `${paper.variablesTested} Focused ${paper.variablesTested === 1 ? "Variable" : "Variables"} Tested`}
          </div>
          ${varCellsHtml}
        </div>
      </div>

      <div class="consultant-note ${this.consultantRevealed ? "visible" : ""}" id="consultant-note">
        <strong>Peer Reviewer Tip:</strong> ${paper.consultantHint}
      </div>
    `;
      if (this.state.tutorialActive && paper.tutorialGuide) {
        this.tutorialBanner.classList.add("visible");
        this.tutorialBanner.innerHTML = `<span>${paper.tutorialGuide.prompt}</span>`;
      } else {
        this.tutorialBanner.classList.remove("visible");
      }
    }
    renderSubActions() {
      if (this.openSubMenu === "none") {
        this.subActions.classList.remove("visible");
        this.subActions.innerHTML = "";
        return;
      }
      this.subActions.classList.add("visible");
      if (this.openSubMenu === "reject") {
        this.subActions.innerHTML = `
        <button class="sub-btn danger" data-verdict="reject_phacking">P-Hacking / Cherry-Picking</button>
        <button class="sub-btn danger" data-verdict="reject_filedrawer">File Drawer Bias</button>
        <button class="sub-btn danger" data-verdict="reject_underpowered">Underpowered Tiny Trial</button>
      `;
      } else {
        this.subActions.innerHTML = `
        <button class="sub-btn" data-verdict="request_replication">Request Independent Replication</button>
        <button class="sub-btn" data-verdict="request_prereg">Request Pre-Registration</button>
      `;
      }
      this.subActions.querySelectorAll("[data-verdict]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const verdict = btn.dataset.verdict;
          this.submitVerdict(verdict);
        });
      });
    }
    showModal(html, onBind) {
      this.modalBlocking = true;
      this.modalCard.innerHTML = html;
      this.modalBackdrop.classList.add("visible");
      onBind?.();
    }
    closeModal() {
      this.modalBlocking = false;
      this.modalBackdrop.classList.remove("visible");
      this.modalCard.innerHTML = "";
    }
    hasSeenConcept(id) {
      return this.progress.seenConcepts.includes(id);
    }
    markConceptSeen(id) {
      if (!this.progress.seenConcepts.includes(id)) {
        this.progress.seenConcepts.push(id);
        this.saveLifetimeStats();
      }
    }
    saveLifetimeStats() {
      this.progress.highScore = Math.max(this.progress.highScore, this.state.score);
      this.progress.bestStreak = Math.max(this.progress.bestStreak, this.state.bestStreak);
      persistProgress(this.progress).catch(() => {
      });
    }
    updateTitleHighScore() {
      const el = this.root.querySelector("#title-highscore");
      if (el && this.progress.highScore > 0) {
        el.style.display = "block";
        el.textContent = `Best Score: ${this.progress.highScore}  \u2022  Best Streak: ${this.progress.bestStreak}x`;
      }
    }
    handleKeydown(e) {
      if (this.state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startNewGame(false);
        return;
      }
      if (this.modalBlocking && (e.key === "Enter" || e.key === " ")) {
        const primary = this.modalCard.querySelector(".primary-cta");
        if (primary) {
          e.preventDefault();
          primary.click();
        }
        return;
      }
      if (this.state.screen !== "playing" || this.modalBlocking || this.awaitingNextPaper) return;
      if (e.key === "1") {
        this.submitVerdict("gold_seal");
      } else if (e.key === "2") {
        this.openSubMenu = this.openSubMenu === "reject" ? "none" : "reject";
        this.renderSubActions();
      } else if (e.key === "3") {
        this.openSubMenu = this.openSubMenu === "revise" ? "none" : "revise";
        this.renderSubActions();
      }
    }
  };

  // src/main.ts
  function bootGame() {
    const container = document.getElementById("game-root");
    const uiRoot = document.getElementById("ui-layer");
    if (!container || !uiRoot) return;
    const ui = new DeskUI(uiRoot);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#14221c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [DeskScene]
    });
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1e3, 0.1);
      lastTime = now;
      ui.tick(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return ui.getState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          ui.tick(dt);
        }
      },
      pause() {
        ui.setPaused(true);
        phaserGame.scene.pause("DeskScene");
      },
      resume() {
        ui.setPaused(false);
        phaserGame.scene.resume("DeskScene");
      },
      start(skipTutorial = false) {
        ui.startNewGame(skipTutorial);
      },
      submitVerdict(verdict) {
        ui.submitVerdict(verdict);
      }
    };
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(bootGame);
  } else {
    bootGame();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWpXZFpIay9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0Rlc2tTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zeXN0ZW1zL2V2ZW50cy50cyIsICIuLi9zcmMvZGF0YS9jb25jZXB0cy50cyIsICIuLi9zcmMvZGF0YS9wYXBlcnMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3VpL0Rlc2tVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRGVza1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRGVza1NjZW5lJztcbmltcG9ydCB7IERlc2tVSSB9IGZyb20gJy4vdWkvRGVza1VJJztcbmltcG9ydCB0eXBlIHsgVmVyZGljdElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGJvb3RHYW1lKCk6IHZvaWQge1xuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1yb290Jyk7XG4gIGNvbnN0IHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpO1xuICBpZiAoIWNvbnRhaW5lciB8fCAhdWlSb290KSByZXR1cm47XG5cbiAgY29uc3QgdWkgPSBuZXcgRGVza1VJKHVpUm9vdCk7XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxNDIyMWMnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtEZXNrU2NlbmVdLFxuICB9KTtcblxuICAvLyBEcml2ZSBVSSBjb3VudGRvd24gdGltZXJzIGNsZWFubHkgZnJvbSBSQUZcbiAgbGV0IGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGNvbnN0IGxvb3AgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSBsYXN0VGltZSkgLyAxMDAwLCAwLjEpO1xuICAgIGxhc3RUaW1lID0gbm93O1xuICAgIHVpLnRpY2soZHQpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGYtaW5zcGVjdCAvIHBmLXBsYXl0ZXN0XG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB1aS5nZXRTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHVpLnRpY2soZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICB1aS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnBhdXNlKCdEZXNrU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHVpLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnJlc3VtZSgnRGVza1NjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydChza2lwVHV0b3JpYWwgPSBmYWxzZSkge1xuICAgICAgdWkuc3RhcnROZXdHYW1lKHNraXBUdXRvcmlhbCk7XG4gICAgfSxcbiAgICBzdWJtaXRWZXJkaWN0KHZlcmRpY3Q6IFZlcmRpY3RJZCkge1xuICAgICAgdWkuc3VibWl0VmVyZGljdCh2ZXJkaWN0KTtcbiAgICB9LFxuICB9O1xufVxuXG5pZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihib290R2FtZSk7XG59IGVsc2Uge1xuICBib290R2FtZSgpO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGRlc2tFdmVudHMgfSBmcm9tICcuLi9zeXN0ZW1zL2V2ZW50cyc7XG5pbXBvcnQgdHlwZSB7IFBhcGVyU3VibWlzc2lvbiwgUHJlc3N1cmVFdmVudFR5cGUsIFZlcmRpY3RJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIERlc2tTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcG93ZXJNZXRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwb3dlckdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIHBvd2VyTmVlZGxlITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBvd2VyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGdvbGRTZWFsITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJlZFN0YW1wITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNjYW5uZXJVbml0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNvbnN1bHRhbnRCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzY2FuQmVhbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcHJlc3N1cmVWaWduZXR0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGR1c3RNb3RlczogQXJyYXk8e1xuICAgIGRvdDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgICB2eDogbnVtYmVyO1xuICAgIHZ5OiBudW1iZXI7XG4gICAgYmFzZUFscGhhOiBudW1iZXI7XG4gICAgcGhhc2U6IG51bWJlcjtcbiAgfT4gPSBbXTtcblxuICBwcml2YXRlIGN1cnJlbnRQb3dlciA9IDUwO1xuICBwcml2YXRlIGRpc3BsYXllZFBvd2VyID0gNTA7XG4gIHByaXZhdGUgcHJlc3N1cmVNb2RlOiBQcmVzc3VyZUV2ZW50VHlwZSA9ICdub25lJztcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBwcml2YXRlIG1ldGVyT3JpZ2luID0geyB4OiAxMTAsIHk6IDI2MCwgcmFkaXVzOiA1MiB9O1xuICBwcml2YXRlIGdvbGRIb21lID0geyB4OiAxMTYwLCB5OiAyNDAgfTtcbiAgcHJpdmF0ZSByZWRIb21lID0geyB4OiAxMTYwLCB5OiA0MjAgfTtcbiAgcHJpdmF0ZSBzY2FubmVySG9tZSA9IHsgeDogMTE1LCB5OiAxMjAgfTtcbiAgcHJpdmF0ZSBjb25zdWx0YW50SG9tZSA9IHsgeDogMTE1LCB5OiA0NDAgfTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Rlc2tTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rlc2tfc3VyZmFjZScsICdhc3NldHMvYmFja2dyb3VuZHMvZGVza19zdXJmYWNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ29sZF9zZWFsJywgJ2Fzc2V0cy9zcHJpdGVzL2dvbGRfc2VhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlZF9zdGFtcCcsICdhc3NldHMvc3ByaXRlcy9yZWRfc3RhbXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzY2FubmVyX3VuaXQnLCAnYXNzZXRzL3Nwcml0ZXMvc2Nhbm5lcl91bml0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29uc3VsdGFudF9iYWRnZScsICdhc3NldHMvc3ByaXRlcy9jb25zdWx0YW50X2JhZGdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncG93ZXJfbWV0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvcG93ZXJfbWV0ZXIucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFBvd2VyID0gNTA7XG4gICAgdGhpcy5kaXNwbGF5ZWRQb3dlciA9IDUwO1xuICAgIHRoaXMucHJlc3N1cmVNb2RlID0gJ25vbmUnO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVza19zdXJmYWNlJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIGxhbXAgZHVzdCBtb3Rlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjA7IGkrKykge1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDQwLCBNYXRoLm1heCgyMDAsIHRoaXMuc2NhbGUud2lkdGggLSA0MCkpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIE1hdGgubWF4KDIwMCwgdGhpcy5zY2FsZS5oZWlnaHQgLSA0MCkpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjQsIDMuMCksXG4gICAgICAgICAgMHhmZmU5YjUsXG4gICAgICAgICAgMC4xOCxcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMSk7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgZG90LFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC02LCA2KSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNCwgNCksXG4gICAgICAgIGJhc2VBbHBoYTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMDgsIDAuMjQpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEdsb3dpbmcgU3RhdGlzdGljYWwgUG93ZXIgTWV0ZXIgYXNzZW1ibHlcbiAgICB0aGlzLnBvd2VyR2xvdyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA3NCwgMHgzOGUyYmUsIDAuMjIpLnNldERlcHRoKDIpO1xuICAgIHRoaXMucG93ZXJNZXRlciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwb3dlcl9tZXRlcicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5wb3dlck5lZWRsZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5wb3dlckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQT1dFUlxcbjUwJScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZjhmMmU0JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBzdHJva2U6ICcjMTAxODI0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBEZXNrIHRvb2xzICYgc3RhbXBzXG4gICAgdGhpcy5zY2FubmVyVW5pdCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NjYW5uZXJfdW5pdCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDMpXG4gICAgICAuc2V0QWxwaGEoMC41KTtcbiAgICB0aGlzLmNvbnN1bHRhbnRCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2NvbnN1bHRhbnRfYmFkZ2UnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzKVxuICAgICAgLnNldEFscGhhKDAuOTUpO1xuICAgIHRoaXMuZ29sZFNlYWwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ29sZF9zZWFsJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnJlZFN0YW1wID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JlZF9zdGFtcCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBTY2FubmVyIGxhc2VyIGJlYW1cbiAgICB0aGlzLnNjYW5CZWFtID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNTYwLCA4LCAweDM4ZTJiZSwgMClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBQcmVzc3VyZSBldmVudCB2aWduZXR0ZSBib3JkZXJcbiAgICB0aGlzLnByZXNzdXJlVmlnbmV0dGUgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gRXZlbnQgYmluZGluZ3NcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICBjb25zdCBvblBhcGVyTG9hZGVkID0gKHBhcGVyOiBQYXBlclN1Ym1pc3Npb24sIHNjYW5uZXJMZXZlbDogbnVtYmVyKSA9PiB7XG4gICAgICB0aGlzLmN1cnJlbnRQb3dlciA9IHBhcGVyLnN0YXRpc3RpY2FsUG93ZXI7XG4gICAgICBpZiAoc2Nhbm5lckxldmVsID4gMCkge1xuICAgICAgICB0aGlzLnNjYW5uZXJVbml0LnNldEFscGhhKDEpO1xuICAgICAgICB0aGlzLnRyaWdnZXJTY2FubmVyU3dlZXAoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGNvbnN0IG9uUG93ZXJVcGRhdGUgPSAocG93ZXI6IG51bWJlcikgPT4ge1xuICAgICAgdGhpcy5jdXJyZW50UG93ZXIgPSBwb3dlcjtcbiAgICB9O1xuICAgIGNvbnN0IG9uVmVyZGljdFN0YW1wZWQgPSAocGF5bG9hZDogeyB2ZXJkaWN0OiBWZXJkaWN0SWQ7IGNvcnJlY3Q6IGJvb2xlYW4gfSkgPT4ge1xuICAgICAgdGhpcy5hbmltYXRlVmVyZGljdFN0YW1wKHBheWxvYWQudmVyZGljdCwgcGF5bG9hZC5jb3JyZWN0KTtcbiAgICB9O1xuICAgIGNvbnN0IG9uUHJlc3N1cmVDaGFuZ2VkID0gKGV2OiBQcmVzc3VyZUV2ZW50VHlwZSkgPT4ge1xuICAgICAgdGhpcy5wcmVzc3VyZU1vZGUgPSBldjtcbiAgICAgIGlmIChldiA9PT0gJ25vbmUnKSB7XG4gICAgICAgIHRoaXMucHJlc3N1cmVWaWduZXR0ZS5jbGVhcigpO1xuICAgICAgfVxuICAgIH07XG4gICAgY29uc3Qgb25TY2FubmVyUHVsc2UgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNjYW5uZXJVbml0LnNldEFscGhhKDEpO1xuICAgICAgdGhpcy50cmlnZ2VyU2Nhbm5lclN3ZWVwKCk7XG4gICAgfTtcbiAgICBjb25zdCBvbkNvbnN1bHRhbnRVc2VkID0gKCkgPT4ge1xuICAgICAgdGhpcy5jb25zdWx0YW50QmFkZ2Uuc2V0QWxwaGEoMSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmNvbnN1bHRhbnRCYWRnZSxcbiAgICAgICAgc2NhbGVYOiB0aGlzLmNvbnN1bHRhbnRCYWRnZS5zY2FsZVggKiAxLjI0LFxuICAgICAgICBzY2FsZVk6IHRoaXMuY29uc3VsdGFudEJhZGdlLnNjYWxlWSAqIDEuMjQsXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5jb25zdWx0YW50QmFkZ2UueCwgdGhpcy5jb25zdWx0YW50QmFkZ2UueSwgMHg2ZWM2ZmYsIDEyKTtcbiAgICB9O1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIGRlc2tFdmVudHMub24oJ3BhcGVyOmxvYWRlZCcsIG9uUGFwZXJMb2FkZWQpO1xuICAgIGRlc2tFdmVudHMub24oJ3Bvd2VyOnVwZGF0ZScsIG9uUG93ZXJVcGRhdGUpO1xuICAgIGRlc2tFdmVudHMub24oJ3ZlcmRpY3Q6c3RhbXBlZCcsIG9uVmVyZGljdFN0YW1wZWQpO1xuICAgIGRlc2tFdmVudHMub24oJ3ByZXNzdXJlOmNoYW5nZWQnLCBvblByZXNzdXJlQ2hhbmdlZCk7XG4gICAgZGVza0V2ZW50cy5vbignc2Nhbm5lcjpwdWxzZScsIG9uU2Nhbm5lclB1bHNlKTtcbiAgICBkZXNrRXZlbnRzLm9uKCdjb25zdWx0YW50OnVzZWQnLCBvbkNvbnN1bHRhbnRVc2VkKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIGRlc2tFdmVudHMub2ZmKCdwYXBlcjpsb2FkZWQnLCBvblBhcGVyTG9hZGVkKTtcbiAgICAgIGRlc2tFdmVudHMub2ZmKCdwb3dlcjp1cGRhdGUnLCBvblBvd2VyVXBkYXRlKTtcbiAgICAgIGRlc2tFdmVudHMub2ZmKCd2ZXJkaWN0OnN0YW1wZWQnLCBvblZlcmRpY3RTdGFtcGVkKTtcbiAgICAgIGRlc2tFdmVudHMub2ZmKCdwcmVzc3VyZTpjaGFuZ2VkJywgb25QcmVzc3VyZUNoYW5nZWQpO1xuICAgICAgZGVza0V2ZW50cy5vZmYoJ3NjYW5uZXI6cHVsc2UnLCBvblNjYW5uZXJQdWxzZSk7XG4gICAgICBkZXNrRXZlbnRzLm9mZignY29uc3VsdGFudDp1c2VkJywgb25Db25zdWx0YW50VXNlZCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBTbW9vdGhseSBpbnRlcnBvbGF0ZSBzdGF0aXN0aWNhbCBwb3dlciBuZWVkbGVcbiAgICB0aGlzLmRpc3BsYXllZFBvd2VyICs9ICh0aGlzLmN1cnJlbnRQb3dlciAtIHRoaXMuZGlzcGxheWVkUG93ZXIpICogTWF0aC5taW4oMSwgZHQgKiA2KTtcbiAgICB0aGlzLmRyYXdQb3dlck1ldGVyT3ZlcmxheSgpO1xuXG4gICAgLy8gR2VudGxlIGR1c3QgbW90ZXMgZHJpZnRcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBtLmRvdC54ICs9IG0udnggKiBkdDtcbiAgICAgIG0uZG90LnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0uZG90LnggPCAwKSBtLmRvdC54ID0gdztcbiAgICAgIGlmIChtLmRvdC54ID4gdykgbS5kb3QueCA9IDA7XG4gICAgICBpZiAobS5kb3QueSA8IDApIG0uZG90LnkgPSBoO1xuICAgICAgaWYgKG0uZG90LnkgPiBoKSBtLmRvdC55ID0gMDtcbiAgICAgIG0uZG90LmFscGhhID0gbS5iYXNlQWxwaGEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjggKyBtLnBoYXNlKSAqIDAuMDY7XG4gICAgfVxuXG4gICAgLy8gRHluYW1pYyBwcmVzc3VyZSB2aWduZXR0ZSBwdWxzZVxuICAgIGlmICh0aGlzLnByZXNzdXJlTW9kZSAhPT0gJ25vbmUnKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUuMikgKiAwLjEyO1xuICAgICAgY29uc3QgY29sb3IgPSB0aGlzLnByZXNzdXJlTW9kZSA9PT0gJ3ZpcmFsX2h5cGUnID8gMHhlODQ4M2MgOiAweGU1OTYyNDtcbiAgICAgIHRoaXMucHJlc3N1cmVWaWduZXR0ZS5jbGVhcigpO1xuICAgICAgdGhpcy5wcmVzc3VyZVZpZ25ldHRlLmxpbmVTdHlsZSgxMiwgY29sb3IsIHB1bHNlKTtcbiAgICAgIHRoaXMucHJlc3N1cmVWaWduZXR0ZS5zdHJva2VSZWN0KDYsIDYsIE1hdGgubWF4KDEwLCB3IC0gMTIpLCBNYXRoLm1heCgxMCwgaCAtIDEyKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmcpIHJldHVybjtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgc2VhbWxlc3NseVxuICAgIGNvbnN0IHNjYWxlWCA9IHcgLyB0aGlzLmJnLndpZHRoO1xuICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmJnLmhlaWdodDtcbiAgICBjb25zdCBjb3ZlciA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoY292ZXIpO1xuXG4gICAgY29uc3Qgd2lkZURlc2sgPSB3ID49IDk0MCAmJiBoID49IDUyMDtcbiAgICBjb25zdCBwcm9wU2NhbGUgPSB3aWRlRGVzayA/IE1hdGgubWluKDAuNTYsIHcgLyAyMjUwKSA6IE1hdGgubWluKDAuMzYsIHcgLyAxNjAwKTtcblxuICAgIGlmICh3aWRlRGVzaykge1xuICAgICAgdGhpcy5tZXRlck9yaWdpbiA9IHsgeDogTWF0aC5tYXgoOTIsIHcgKiAwLjEpLCB5OiBoICogMC40NCwgcmFkaXVzOiA3NCAqIChwcm9wU2NhbGUgLyAwLjUpIH07XG4gICAgICB0aGlzLnNjYW5uZXJIb21lID0geyB4OiBNYXRoLm1heCg5NiwgdyAqIDAuMSksIHk6IGggKiAwLjIxIH07XG4gICAgICB0aGlzLmNvbnN1bHRhbnRIb21lID0geyB4OiBNYXRoLm1heCg5NiwgdyAqIDAuMSksIHk6IGggKiAwLjcyIH07XG4gICAgICB0aGlzLmdvbGRIb21lID0geyB4OiBNYXRoLm1pbih3IC0gOTQsIHcgKiAwLjkpLCB5OiBoICogMC4zNiB9O1xuICAgICAgdGhpcy5yZWRIb21lID0geyB4OiBNYXRoLm1pbih3IC0gOTQsIHcgKiAwLjkpLCB5OiBoICogMC42NCB9O1xuICAgICAgdGhpcy5wb3dlck1ldGVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnBvd2VyR2xvdy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5wb3dlck5lZWRsZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5wb3dlckxhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnNjYW5uZXJVbml0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmNvbnN1bHRhbnRCYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5nb2xkU2VhbC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5yZWRTdGFtcC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDb21wYWN0L21vYmlsZSBsYXlvdXQ6IGtlZXAgcHJvcHMgc3VidGxlIGluIGNvcm5lcnMgc28gbWFudXNjcmlwdCBjYXJkIHN0YXlzIGNsZWFyXG4gICAgICB0aGlzLm1ldGVyT3JpZ2luID0geyB4OiA1NiwgeTogaCAtIDEyMCwgcmFkaXVzOiAzNCB9O1xuICAgICAgdGhpcy5zY2FubmVySG9tZSA9IHsgeDogdyAqIDAuMjUsIHk6IDg0IH07XG4gICAgICB0aGlzLmNvbnN1bHRhbnRIb21lID0geyB4OiB3ICogMC43NSwgeTogODQgfTtcbiAgICAgIHRoaXMuZ29sZEhvbWUgPSB7IHg6IHcgLSA1MiwgeTogaCAtIDEyMCB9O1xuICAgICAgdGhpcy5yZWRIb21lID0geyB4OiB3IC0gNTIsIHk6IGggLSAxOTAgfTtcbiAgICAgIGNvbnN0IHNob3dDb21wYWN0UHJvcHMgPSB3ID49IDUyMDtcbiAgICAgIHRoaXMucG93ZXJNZXRlci5zZXRWaXNpYmxlKHNob3dDb21wYWN0UHJvcHMpO1xuICAgICAgdGhpcy5wb3dlckdsb3cuc2V0VmlzaWJsZShzaG93Q29tcGFjdFByb3BzKTtcbiAgICAgIHRoaXMucG93ZXJOZWVkbGUuc2V0VmlzaWJsZShzaG93Q29tcGFjdFByb3BzKTtcbiAgICAgIHRoaXMucG93ZXJMYWJlbC5zZXRWaXNpYmxlKHNob3dDb21wYWN0UHJvcHMpO1xuICAgICAgdGhpcy5zY2FubmVyVW5pdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuY29uc3VsdGFudEJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5nb2xkU2VhbC5zZXRWaXNpYmxlKHNob3dDb21wYWN0UHJvcHMpO1xuICAgICAgdGhpcy5yZWRTdGFtcC5zZXRWaXNpYmxlKHNob3dDb21wYWN0UHJvcHMpO1xuICAgIH1cblxuICAgIHRoaXMucG93ZXJNZXRlci5zZXRQb3NpdGlvbih0aGlzLm1ldGVyT3JpZ2luLngsIHRoaXMubWV0ZXJPcmlnaW4ueSkuc2V0U2NhbGUocHJvcFNjYWxlKTtcbiAgICB0aGlzLnBvd2VyR2xvdy5zZXRQb3NpdGlvbih0aGlzLm1ldGVyT3JpZ2luLngsIHRoaXMubWV0ZXJPcmlnaW4ueSkuc2V0U2NhbGUocHJvcFNjYWxlIC8gMC41Mik7XG4gICAgdGhpcy5wb3dlckxhYmVsLnNldFBvc2l0aW9uKHRoaXMubWV0ZXJPcmlnaW4ueCwgdGhpcy5tZXRlck9yaWdpbi55ICsgODQgKiBwcm9wU2NhbGUgKiAxLjcpO1xuXG4gICAgdGhpcy5zY2FubmVyVW5pdC5zZXRQb3NpdGlvbih0aGlzLnNjYW5uZXJIb21lLngsIHRoaXMuc2Nhbm5lckhvbWUueSkuc2V0U2NhbGUocHJvcFNjYWxlICogMC45NSk7XG4gICAgdGhpcy5jb25zdWx0YW50QmFkZ2Uuc2V0UG9zaXRpb24odGhpcy5jb25zdWx0YW50SG9tZS54LCB0aGlzLmNvbnN1bHRhbnRIb21lLnkpLnNldFNjYWxlKHByb3BTY2FsZSAqIDAuODUpO1xuICAgIHRoaXMuZ29sZFNlYWwuc2V0UG9zaXRpb24odGhpcy5nb2xkSG9tZS54LCB0aGlzLmdvbGRIb21lLnkpLnNldFNjYWxlKHByb3BTY2FsZSAqIDAuOTIpO1xuICAgIHRoaXMucmVkU3RhbXAuc2V0UG9zaXRpb24odGhpcy5yZWRIb21lLngsIHRoaXMucmVkSG9tZS55KS5zZXRTY2FsZShwcm9wU2NhbGUgKiAwLjkyKTtcbiAgICB0aGlzLnNjYW5CZWFtLnNldFBvc2l0aW9uKHcgLyAyLCBoICogMC4yNSkuc2V0RGlzcGxheVNpemUoTWF0aC5taW4oNjQwLCB3ICogMC43OCksIDEwKTtcblxuICAgIHRoaXMuZHJhd1Bvd2VyTWV0ZXJPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQb3dlck1ldGVyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucG93ZXJOZWVkbGUgfHwgIXRoaXMucG93ZXJNZXRlci52aXNpYmxlKSByZXR1cm47XG5cbiAgICBjb25zdCBwID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5kaXNwbGF5ZWRQb3dlciwgMCwgMTAwKTtcbiAgICBjb25zdCBjb2xvciA9IHAgPj0gODAgPyAweDM4ZTJiZSA6IHAgPj0gNTAgPyAweGY0Yzg1YiA6IDB4ZTg0ODNjO1xuICAgIGNvbnN0IHB1bHNlID0gMC4xNiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuNCkgKiAwLjA4O1xuICAgIHRoaXMucG93ZXJHbG93LnNldEZpbGxTdHlsZShjb2xvciwgcHVsc2UpO1xuXG4gICAgLy8gU2VtaWNpcmNsZSBuZWVkbGUgZnJvbSBQSSAobGVmdCwgMCUpIHRvIDAgKHJpZ2h0LCAxMDAlKVxuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5QSSAtIChwIC8gMTAwKSAqIE1hdGguUEk7XG4gICAgY29uc3QgY3ggPSB0aGlzLm1ldGVyT3JpZ2luLng7XG4gICAgY29uc3QgY3kgPSB0aGlzLm1ldGVyT3JpZ2luLnkgKyA4ICogKHRoaXMucG93ZXJNZXRlci5zY2FsZVggLyAwLjUpO1xuICAgIGNvbnN0IGxlbiA9IDY0ICogdGhpcy5wb3dlck1ldGVyLnNjYWxlWDtcblxuICAgIHRoaXMucG93ZXJOZWVkbGUuY2xlYXIoKTtcbiAgICB0aGlzLnBvd2VyTmVlZGxlLmxpbmVTdHlsZSg0LCAweDE2MjQzNiwgMC45NSk7XG4gICAgdGhpcy5wb3dlck5lZWRsZS5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnBvd2VyTmVlZGxlLm1vdmVUbyhjeCwgY3kpO1xuICAgIHRoaXMucG93ZXJOZWVkbGUubGluZVRvKGN4ICsgTWF0aC5jb3MoYW5nbGUpICogbGVuLCBjeSAtIE1hdGguc2luKGFuZ2xlKSAqIGxlbik7XG4gICAgdGhpcy5wb3dlck5lZWRsZS5zdHJva2VQYXRoKCk7XG5cbiAgICB0aGlzLnBvd2VyTmVlZGxlLmZpbGxTdHlsZSgweGQ5YTQzOCwgMSk7XG4gICAgdGhpcy5wb3dlck5lZWRsZS5maWxsQ2lyY2xlKGN4LCBjeSwgNiAqICh0aGlzLnBvd2VyTWV0ZXIuc2NhbGVYIC8gMC41KSk7XG5cbiAgICB0aGlzLnBvd2VyTGFiZWwuc2V0VGV4dChgUE9XRVIgJHtNYXRoLnJvdW5kKHApfSVgKTtcbiAgICB0aGlzLnBvd2VyTGFiZWwuc2V0Q29sb3IocCA+PSA4MCA/ICcjNWNmMmQyJyA6IHAgPj0gNTAgPyAnI2ZmZDc3YScgOiAnI2ZmOGM4NScpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU2Nhbm5lclN3ZWVwKCk6IHZvaWQge1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLnNjYW5CZWFtLnNldFkoaCAqIDAuMjIpLnNldEFscGhhKDAuNzUpO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnNjYW5CZWFtKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5zY2FuQmVhbSxcbiAgICAgIHk6IGggKiAwLjc2LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYW5pbWF0ZVZlcmRpY3RTdGFtcCh2ZXJkaWN0OiBWZXJkaWN0SWQsIGNvcnJlY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuc2NhbGUud2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5zY2FsZS5oZWlnaHQgLyAyO1xuICAgIGNvbnN0IGlzR29sZCA9IHZlcmRpY3QgPT09ICdnb2xkX3NlYWwnO1xuICAgIGNvbnN0IGlzUmVqZWN0ID0gdmVyZGljdC5zdGFydHNXaXRoKCdyZWplY3QnKTtcbiAgICBjb25zdCBzcHJpdGUgPSBpc0dvbGQgPyB0aGlzLmdvbGRTZWFsIDogdGhpcy5yZWRTdGFtcDtcbiAgICBjb25zdCBob21lID0gaXNHb2xkID8gdGhpcy5nb2xkSG9tZSA6IHRoaXMucmVkSG9tZTtcblxuICAgIGNvbnN0IGJ1cnN0Q29sb3IgPSAhY29ycmVjdCA/IDB4ZmY1YTUyIDogaXNHb2xkID8gMHhmNGM4NWIgOiBpc1JlamVjdCA/IDB4ZTA0NjQyIDogMHg1YWI3ZTY7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KGN4LCBjeSwgYnVyc3RDb2xvciwgY29ycmVjdCA/IDE4IDogMTApO1xuXG4gICAgaWYgKHNwcml0ZS52aXNpYmxlKSB7XG4gICAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2Yoc3ByaXRlKTtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHNwcml0ZS5zY2FsZVg7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcHJpdGUsXG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgc2NhbGVYOiBiYXNlU2NhbGUgKiAxLjE1LFxuICAgICAgICBzY2FsZVk6IGJhc2VTY2FsZSAqIDEuMTUsXG4gICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgY29ycmVjdCA/IDAuMDA0IDogMC4wMDcpO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBzcHJpdGUsXG4gICAgICAgICAgICB4OiBob21lLngsXG4gICAgICAgICAgICB5OiBob21lLnksXG4gICAgICAgICAgICBzY2FsZVg6IGJhc2VTY2FsZSxcbiAgICAgICAgICAgIHNjYWxlWTogYmFzZVNjYWxlLFxuICAgICAgICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgICAgICAgIGRlbGF5OiAxMTAsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjIsIDAuMik7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDM4LCAxMjApO1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMywgNiksIGNvbG9yLCAwLjk1KS5zZXREZXB0aCgxMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4yLFxuICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2VlbigzNjAsIDYyMCksXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUgeyBQYXBlclN1Ym1pc3Npb24sIFByZXNzdXJlRXZlbnRUeXBlLCBWZXJkaWN0SWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGVza0V2ZW50cyB7XG4gICdwYXBlcjpsb2FkZWQnOiAocGFwZXI6IFBhcGVyU3VibWlzc2lvbiwgc2Nhbm5lckxldmVsOiBudW1iZXIpID0+IHZvaWQ7XG4gICd2ZXJkaWN0OnN0YW1wZWQnOiAocGF5bG9hZDogeyB2ZXJkaWN0OiBWZXJkaWN0SWQ7IGNvcnJlY3Q6IGJvb2xlYW4gfSkgPT4gdm9pZDtcbiAgJ3ByZXNzdXJlOmNoYW5nZWQnOiAoZXZlbnQ6IFByZXNzdXJlRXZlbnRUeXBlKSA9PiB2b2lkO1xuICAnc2Nhbm5lcjpwdWxzZSc6ICgpID0+IHZvaWQ7XG4gICdjb25zdWx0YW50OnVzZWQnOiAoKSA9PiB2b2lkO1xuICAncG93ZXI6dXBkYXRlJzogKHBvd2VyOiBudW1iZXIpID0+IHZvaWQ7XG4gICdkYXk6Y2xlYXJlZCc6IChkYXk6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IGRlc2tFdmVudHMgPSBuZXcgRXZlbnRFbWl0dGVyPERlc2tFdmVudHM+KCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29uY2VwdEVudHJ5IHtcbiAgaWQ6IENvbmNlcHRJZDtcbiAgYmFkZ2U6IHN0cmluZztcbiAgdGl0bGU6IHN0cmluZztcbiAgcGxhaW5TdW1tYXJ5OiBzdHJpbmc7XG4gIHJlYWxXb3JsZExpbms6IHN0cmluZztcbiAgdGlwOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdEVudHJ5PiA9IHtcbiAgc2FtcGxlX3NpemU6IHtcbiAgICBpZDogJ3NhbXBsZV9zaXplJyxcbiAgICBiYWRnZTogJ0NvcmUgQ29uY2VwdCcsXG4gICAgdGl0bGU6ICdTYW1wbGUgU2l6ZSAobikgJiBTdGF0aXN0aWNhbCBQb3dlcicsXG4gICAgcGxhaW5TdW1tYXJ5OlxuICAgICAgJ1NhbXBsZSBzaXplIChuKSBpcyBob3cgbWFueSBwZW9wbGUgb3IgdHJpYWxzIHdlcmUgdGVzdGVkLiBBIHRpbnkgc3R1ZHkgb2YgMTIgcGVvcGxlIGNhbiBzd2luZyB3aWxkbHkgYnkgcHVyZSBsdWNrXHUyMDE0anVzdCBsaWtlIGZsaXBwaW5nIGEgY29pbiA0IHRpbWVzIGFuZCBnZXR0aW5nIGFsbCBoZWFkcyEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnV2F0Y2ggdGhlIGdsb3dpbmcgU3RhdGlzdGljYWwgUG93ZXIgTWV0ZXIgb24geW91ciBkZXNrLiBMYXJnZSBzYW1wbGVzICh1c3VhbGx5IG4gXHUyMjY1IDIwMCkgcHVzaCB0aGUgbWV0ZXIgaW50byBlbWVyYWxkIGdyZWVuIHNvIHRydWUgZWZmZWN0cyBzdGFuZCBvdXQgZnJvbSBub2lzZS4nLFxuICAgIHRpcDogJ0lmIG4gaXMgdGlueSAodW5kZXIgNDApIGFuZCBQb3dlciBpcyBpbiB0aGUgcmVkLCBGbGFnIC8gUmVqZWN0IGFzIGFuIFVuZGVycG93ZXJlZCBUaW55IFRyaWFsLicsXG4gIH0sXG4gIHBfaGFja2luZzoge1xuICAgIGlkOiAncF9oYWNraW5nJyxcbiAgICBiYWRnZTogJ1JlZCBGbGFnJyxcbiAgICB0aXRsZTogJ1AtSGFja2luZyAmIENoZXJyeS1QaWNraW5nJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnQSBwLXZhbHVlIHVuZGVyIDAuMDUgbWVhbnMgYSByZXN1bHQgaGFzIGxlc3MgdGhhbiBhIDEtaW4tMjAgY2hhbmNlIG9mIGhhcHBlbmluZyBieSBsdWNrLiBTbyBpZiBhIHRlYW0gdGVzdHMgMjAgcmFuZG9tIHRoaW5nc1x1MjAxNGxpa2UgamVsbHliZWFucyBvciBjaG9jb2xhdGVcdTIwMTQxIHdpbGwgbG9vayBcInNpZ25pZmljYW50XCIgYnkgcHVyZSBjaGFuY2UhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwgaGVhZGxpbmUgdHJhcHMgbGlrZSBcIkNob2NvbGF0ZSBDdXJlcyBFdmVyeXRoaW5nIVwiIG9mdGVuIGNvbWUgZnJvbSB0ZXN0aW5nIGRvemVucyBvZiB2YXJpYWJsZXMgYW5kIG9ubHkgYnJhZ2dpbmcgYWJvdXQgdGhlIG9uZSBsdWNreSBoaXQuJyxcbiAgICB0aXA6ICdDaGVjayB0aGUgVmFyaWFibGVzIFRlc3RlZCBncmlkISBNYW55IGdyYXkgbWlzc2VzICsgMSBsdWNreSBwIDwgMC4wNSB3aXRob3V0IHByZS1yZWdpc3RyYXRpb24gPSBGbGFnIGFzIFAtSGFja2luZy4nLFxuICB9LFxuICBmaWxlX2RyYXdlcjoge1xuICAgIGlkOiAnZmlsZV9kcmF3ZXInLFxuICAgIGJhZGdlOiAnUmVkIEZsYWcnLFxuICAgIHRpdGxlOiAnRmlsZSBEcmF3ZXIgQmlhcyAoUHVibGljYXRpb24gQmlhcyknLFxuICAgIHBsYWluU3VtbWFyeTpcbiAgICAgICdJbWFnaW5lIGEgbGFiIHJ1bnMgOCBleHBlcmltZW50czogNyBzaG93IG5vIGVmZmVjdCBhbmQgZ2V0IGxvY2tlZCBhd2F5IGluIGEgXCJmaWxlIGRyYXdlcixcIiB3aGlsZSBvbmx5IHRoZSAxIGV4Y2l0aW5nIHJlc3VsdCBnZXRzIHNlbnQgdG8gdGhlIGpvdXJuYWwuIFJlYWRlcnMgbmV2ZXIgc2VlIHRoZSBmdWxsIHN0b3J5IScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdJbiBtZWRpY2luZSBhbmQgZWR1Y2F0aW9uLCBoaWRpbmcgYm9yaW5nIG5lZ2F0aXZlIHRyaWFscyBtYWtlcyB3ZWFrIHRyZWF0bWVudHMgbG9vayB3YXkgbW9yZSBlZmZlY3RpdmUgdGhhbiB0aGV5IHJlYWxseSBhcmUuJyxcbiAgICB0aXA6ICdJZiB0aGUgRmlsZSBEcmF3ZXIgQ2hlY2sgcmV2ZWFscyBoaWRkZW4gbmVnYXRpdmUgdHJpYWxzLCBGbGFnIC8gUmVqZWN0IGZvciBGaWxlIERyYXdlciBCaWFzLicsXG4gIH0sXG4gIHByZXJlZ19yZXBsaWNhdGlvbjoge1xuICAgIGlkOiAncHJlcmVnX3JlcGxpY2F0aW9uJyxcbiAgICBiYWRnZTogJ1NjaWVuY2UgU3VwZXJwb3dlcicsXG4gICAgdGl0bGU6ICdQcmUtUmVnaXN0cmF0aW9uICYgSW5kZXBlbmRlbnQgUmVwbGljYXRpb24nLFxuICAgIHBsYWluU3VtbWFyeTpcbiAgICAgICdQcmUtcmVnaXN0cmF0aW9uIG1lYW5zIHNjaWVudGlzdHMgd3JpdGUgZG93biB0aGVpciBleGFjdCBwbGFuIEJFRk9SRSBsb29raW5nIGF0IHRoZSBkYXRhLCBzbyB0aGV5IGNhbm5vdCBtb3ZlIHRoZSBnb2FscG9zdHMuIEluZGVwZW5kZW50IHJlcGxpY2F0aW9uIG1lYW5zIGFub3RoZXIgbGFiIHJ1bnMgdGhlIHNhbWUgdGVzdCBhbmQgZ2V0cyB0aGUgc2FtZSByZXN1bHQuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0EgcHJvbWlzaW5nLCB3ZWxsLXBvd2VyZWQgc3R1ZHkgaXMgbm90IFwiYmFkXCJcdTIwMTRpdCBqdXN0IG5lZWRzIFByZS1SZWdpc3RyYXRpb24gb3IgSW5kZXBlbmRlbnQgUmVwbGljYXRpb24gYmVmb3JlIGVhcm5pbmcgdGhlIFJlcGxpY2F0ZWQgR29sZCBTZWFsIScsXG4gICAgdGlwOiAnVXNlIFwiUmVxdWVzdCBBY3Rpb25cIiB3aGVuIGEgc3R1ZHkgaGFzIGEgc29saWQgc2FtcGxlIGFuZCBjbGVhbiB2YXJpYWJsZXMsIGJ1dCBpcyBtaXNzaW5nIFByZS1SZWdpc3RyYXRpb24gb3IgSW5kZXBlbmRlbnQgUmVwbGljYXRpb24uJyxcbiAgfSxcbiAgZnVuZGluZ19wYW5pYzoge1xuICAgIGlkOiAnZnVuZGluZ19wYW5pYycsXG4gICAgYmFkZ2U6ICdEZXNrIFByZXNzdXJlIEV2ZW50JyxcbiAgICB0aXRsZTogJ0Z1bmRpbmcgRGVhZGxpbmUgUGFuaWMhJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnTWFqb3IgcmVzZWFyY2ggZ3JhbnRzIGNsb3NlIHRoaXMgd2VlayEgTGFicyBhcmUgcnVzaGluZyBtYW51c2NyaXB0cyB0byB5b3VyIGRlc2ssIGdpdmluZyB5b3UgYSBjb3VudGRvd24gdGltZXIgb24gZWFjaCBhdWRpdC4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnSW4gcmVhbCBhY2FkZW1pYSwgXCJwdWJsaXNoIG9yIHBlcmlzaFwiIGdyYW50IGRlYWRsaW5lcyBjYW4gcHJlc3N1cmUgcmVzZWFyY2hlcnMgdG8gcnVzaCBzbWFsbCBvciBtZXNzeSBzdHVkaWVzXHUyMDE0bWFraW5nIGNhcmVmdWwgZWRpdG9ycyBldmVuIG1vcmUgZXNzZW50aWFsLicsXG4gICAgdGlwOiAnU3RheSBjYWxtISBTY2FuIFNhbXBsZSBTaXplLCBWYXJpYWJsZXMgVGVzdGVkLCBhbmQgRmlsZSBEcmF3ZXIgZmlyc3QgYmVmb3JlIHRoZSB0aW1lciBydW5zIG91dC4nLFxuICB9LFxuICB2aXJhbF9oeXBlOiB7XG4gICAgaWQ6ICd2aXJhbF9oeXBlJyxcbiAgICBiYWRnZTogJ0Rlc2sgUHJlc3N1cmUgRXZlbnQnLFxuICAgIHRpdGxlOiAnVmlyYWwgTWVkaWEgSHlwZSEnLFxuICAgIHBsYWluU3VtbWFyeTpcbiAgICAgICdBIGZsYXNoeSBtaXJhY2xlIGhlYWRsaW5lIGp1c3Qgd2VudCB2aXJhbCBvbmxpbmUhIFNlbnNhdGlvbmFsIHN1Ym1pc3Npb25zIGFyZSBmbG9vZGluZyB5b3VyIGluYm94IHVuZGVyIHRpZ2h0IGRlYWRsaW5lcy4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnQ2xpY2tiYWl0IGhlYWRsaW5lcyB0cmF2ZWwgZmFzdGVyIHRoYW4gY2FyZWZ1bCBzY2llbmNlLiBZb3VyIGpvYiBpcyB0byBzZXBhcmF0ZSByZWFsIHJlcGxpY2F0ZWQgZGlzY292ZXJpZXMgZnJvbSB2aXJhbCBub2lzZS4nLFxuICAgIHRpcDogJ0RvIG5vdCBsZXQgZXhjaXRpbmcgaGVhZGxpbmVzIGZvb2wgeW91XHUyMDE0Y2hlY2sgdGhlIGV2aWRlbmNlIHRhYmxlIGV2ZXJ5IHRpbWUhJyxcbiAgfSxcbiAgc2Nhbm5lcl91cGdyYWRlOiB7XG4gICAgaWQ6ICdzY2FubmVyX3VwZ3JhZGUnLFxuICAgIGJhZGdlOiAnRWRpdG9yaWFsIFRvb2wnLFxuICAgIHRpdGxlOiAnQXV0b21hdGVkIFN0YXRpc3RpY2FsIFNjYW5uZXInLFxuICAgIHBsYWluU3VtbWFyeTpcbiAgICAgICdZb3VyIG5ldyBkZXNrdG9wIFNjYW5uZXIgYXV0b21hdGljYWxseSBzd2VlcHMgZXZlcnkgaW5jb21pbmcgbWFudXNjcmlwdCBhbmQgaGlnaGxpZ2h0cyByZWQgZmxhZ3MgbGlrZSB0aW55IHNhbXBsZSBzaXplcyBvciBzdXNwaWNpb3VzbHkgaGlnaCB2YXJpYWJsZSBjb3VudHMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwgbWV0YS1zY2llbmNlIGpvdXJuYWxzIHVzZSBhdXRvbWF0ZWQgc2NyZWVuaW5nIHRvb2xzIChsaWtlIFN0YXRDaGVjaykgdG8gY2F0Y2ggc3RhdGlzdGljYWwgZXJyb3JzIGJlZm9yZSBwZWVyIHJldmlldy4nLFxuICAgIHRpcDogJ1dhdGNoIGZvciB0aGUgY3JpbXNvbiBcIlNDQU5ORVIgRkxBR1wiIHRhZ3MgcmlnaHQgb24gdGhlIGV2aWRlbmNlIHRpbGVzIScsXG4gIH0sXG4gIGNvbnN1bHRhbnRfdXBncmFkZToge1xuICAgIGlkOiAnY29uc3VsdGFudF91cGdyYWRlJyxcbiAgICBiYWRnZTogJ0VkaXRvcmlhbCBUb29sJyxcbiAgICB0aXRsZTogJ0V4cGVydCBDb25zdWx0YW50IEJhZGdlJyxcbiAgICBwbGFpblN1bW1hcnk6XG4gICAgICAnTm90IHN1cmUgYWJvdXQgYSB0cmlja3kgcGFwZXI/IENsaWNrIHlvdXIgRXhwZXJ0IENvbnN1bHRhbnQgQmFkZ2UgdG8gaW52aXRlIGEgZnJpZW5kbHkgcGVlciByZXZpZXdlciB0byBpbnNwZWN0IHRoZSBldmlkZW5jZSBhbmQgZ2l2ZSB5b3UgYSBwbGFpbi1sYW5ndWFnZSB0aXAuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0luZGVwZW5kZW50IHBlZXIgcmV2aWV3ZXJzIGhlbHAgam91cm5hbCBlZGl0b3JzIHNwb3Qgc3VidGxlIGZsYXdzIGFuZCB2ZXJpZnkgc3Ryb25nIG1ldGhvZHMuJyxcbiAgICB0aXA6ICdZb3VyIENvbnN1bHRhbnQgY2hhcmdlcyByZWNoYXJnZSBhdCB0aGUgc3RhcnQgb2YgZXZlcnkgbmV3IGVkaXRvcmlhbCBkYXkuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX09SREVSOiBDb25jZXB0SWRbXSA9IFtcbiAgJ3NhbXBsZV9zaXplJyxcbiAgJ3BfaGFja2luZycsXG4gICdmaWxlX2RyYXdlcicsXG4gICdwcmVyZWdfcmVwbGljYXRpb24nLFxuICAnZnVuZGluZ19wYW5pYycsXG4gICd2aXJhbF9oeXBlJyxcbiAgJ3NjYW5uZXJfdXBncmFkZScsXG4gICdjb25zdWx0YW50X3VwZ3JhZGUnLFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7IFBhcGVyU3VibWlzc2lvbiwgVmFyaWFibGVUZXN0Q2VsbCwgVmVyZGljdElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5mdW5jdGlvbiBtYWtlVmFycyhcbiAgdG90YWw6IG51bWJlcixcbiAgbHVja3lJbmRleDogbnVtYmVyLFxuICBsdWNreVA6IG51bWJlcixcbiAgbGFiZWxzPzogc3RyaW5nW10sXG4pOiBWYXJpYWJsZVRlc3RDZWxsW10ge1xuICBjb25zdCBkZWZhdWx0TmFtZXMgPSBbXG4gICAgJ0ZvY3VzJywgJ01vb2QnLCAnU2xlZXAnLCAnTWVtb3J5JywgJ1NwZWVkJywgJ0NhbG0nLCAnRW5lcmd5JywgJ0dyaXAnLFxuICAgICdNYXRoJywgJ1JlYWRpbmcnLCAnUGl0Y2gnLCAnUG9zdHVyZScsICdCbGluaycsICdQdWxzZScsICdCYWxhbmNlJyxcbiAgICAnUmVmbGV4JywgJ1JlY2FsbCcsICdMb2dpYycsICdTdGFtaW5hJywgJ1ZvY2FiJywgJ1RvbmUnLCAnU2lnaHQnLCAnSHVtb3InLCAnUGFjZScsXG4gIF07XG4gIGNvbnN0IGNlbGxzOiBWYXJpYWJsZVRlc3RDZWxsW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b3RhbDsgaSsrKSB7XG4gICAgY29uc3QgbGFiZWwgPSBsYWJlbHM/LltpXSA/PyBkZWZhdWx0TmFtZXNbaSAlIGRlZmF1bHROYW1lcy5sZW5ndGhdO1xuICAgIGlmIChpID09PSBsdWNreUluZGV4KSB7XG4gICAgICBjZWxscy5wdXNoKHsgbGFiZWwsIHBWYWx1ZTogbHVja3lQLCBzaWduaWZpY2FudDogdHJ1ZSB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcCA9IE51bWJlcigoMC4xOCArICgoaSAqIDM3KSAlIDY4KSAvIDEwMCkudG9GaXhlZCgyKSk7XG4gICAgICBjZWxscy5wdXNoKHsgbGFiZWwsIHBWYWx1ZTogcCwgc2lnbmlmaWNhbnQ6IGZhbHNlIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gY2VsbHM7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGF5Q29uZmlnIHtcbiAgZGF5OiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIHByZXNzdXJlOiAnbm9uZScgfCAnZnVuZGluZ19wYW5pYycgfCAndmlyYWxfaHlwZSc7XG4gIHNlY29uZHNQZXJQYXBlcjogbnVtYmVyOyAvLyAwID0gbm8gdGltZXJcbiAgcGFwZXJzOiBQYXBlclN1Ym1pc3Npb25bXTtcbn1cblxuZXhwb3J0IGNvbnN0IENBTVBBSUdOX0RBWVM6IERheUNvbmZpZ1tdID0gW1xuICAvLyBEQVkgMTogSW50ZXJhY3RpdmUgVHV0b3JpYWwgKyBDb3JlIENvbmNlcHRzXG4gIHtcbiAgICBkYXk6IDEsXG4gICAgdGl0bGU6ICdEYXkgMTogV2VsY29tZSB0byBUaGUgUmVwbGljYXRpb24gRGVzaycsXG4gICAgc3VidGl0bGU6ICdMZWFybiB0byBzcG90IHN0cm9uZyByZXBsaWNhdGVkIHNjaWVuY2UgdnMuIHAtaGFja2VkIG5vaXNlIGFuZCB0aW55IHRyaWFscy4nLFxuICAgIHByZXNzdXJlOiAnbm9uZScsXG4gICAgc2Vjb25kc1BlclBhcGVyOiAwLFxuICAgIHBhcGVyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2QxX3AxJyxcbiAgICAgICAgaGVhZGxpbmU6ICdEYWlseSAyMC1NaW51dGUgV2FsayBJbXByb3ZlcyBUZWVuIFNsZWVwIFF1YWxpdHknLFxuICAgICAgICBhdXRob3JzOiAnRHIuIE1heWEgTGluICYgU2xlZXAgSGVhbHRoIENvbnNvcnRpdW0nLFxuICAgICAgICBzZWN0aW9uOiAnSGVhbHRoICYgU2xlZXAnLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdTdHVkZW50cyB0cmFja2VkIG92ZXIgOCB3ZWVrcyBmZWxsIGFzbGVlcCAxNCBtaW51dGVzIGZhc3RlciBvbiBhdmVyYWdlIGFmdGVyIGFkZGluZyBhbiBhZnRlcm5vb24gd2Fsay4nLFxuICAgICAgICBzYW1wbGVTaXplOiAxMjQwLFxuICAgICAgICBzdGF0aXN0aWNhbFBvd2VyOiA5NixcbiAgICAgICAgcFZhbHVlOiAwLjAwMixcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogdHJ1ZSxcbiAgICAgICAgdmFyaWFibGVzVGVzdGVkOiAxLFxuICAgICAgICB2YXJpYWJsZUNlbGxzOiBtYWtlVmFycygxLCAwLCAwLjAwMiwgWydTbGVlcCBPbnNldCddKSxcbiAgICAgICAgaGlkZGVuTmVnYXRpdmVUcmlhbHM6IDAsXG4gICAgICAgIHJlcGxpY2F0ZWRMYWJzOiAyLFxuICAgICAgICBjb3JyZWN0VmVyZGljdDogJ2dvbGRfc2VhbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdMYXJnZSBzYW1wbGUgKG4gPSAxLDI0MCksIHByZS1yZWdpc3RlcmVkIHNpbmdsZSBnb2FsLCB6ZXJvIGhpZGRlbiB0cmlhbHMsIGFuZCByZXBsaWNhdGVkIGJ5IDIgaW5kZXBlbmRlbnQgbGFicy4gVGV4dGJvb2sgUmVwbGljYXRlZCBHb2xkIFNlYWwhJyxcbiAgICAgICAgY29uc3VsdGFudEhpbnQ6XG4gICAgICAgICAgJ0V2ZXJ5IGNoZWNrIGlzIGdyZWVuOiBodWdlIHNhbXBsZSwgcHJlLXJlZ2lzdGVyZWQgcGxhbiwgYW5kIGNvbmZpcm1lZCBieSAyIG90aGVyIGxhYnMuIEF3YXJkIHRoZSBSZXBsaWNhdGVkIEdvbGQgU2VhbCEnLFxuICAgICAgICBpbnRyb0NvbmNlcHQ6ICdzYW1wbGVfc2l6ZScsXG4gICAgICAgIHR1dG9yaWFsR3VpZGU6IHtcbiAgICAgICAgICBmb2N1c0JveDogJ3NhbXBsZScsXG4gICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgJ1RVVE9SSUFMIFNURVAgMTogQ2hlY2sgU2FtcGxlIFNpemUgKG4gPSAxLDI0MCkgYW5kIHRoZSBnbG93aW5nIGVtZXJhbGQgUG93ZXIgTWV0ZXIgKDk2JSkuIFByZS1SZWdpc3RlcmVkLCAxIHZhcmlhYmxlLCBhbmQgcmVwbGljYXRlZCBieSAyIGxhYnNcdTIwMTR0YXAgXCJHb2xkIFNlYWxcIiBiZWxvdyEnLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkMV9wMicsXG4gICAgICAgIGhlYWRsaW5lOiAnRGFyayBDaG9jb2xhdGUgQ3VyZXMgRXZlcnl0aGluZyEgKEJvb3N0cyBGb2N1cyA0MDAlKScsXG4gICAgICAgIGF1dGhvcnM6ICdTd2VldFRvb3RoIEluc3RpdHV0ZSBQcmVzcyBSZWxlYXNlJyxcbiAgICAgICAgc2VjdGlvbjogJ051dHJpdGlvbiBIeXBlJyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnQXV0aG9ycyBtZWFzdXJlZCAyMCB1bnJlbGF0ZWQgdHJhaXRzIGFmdGVyIGVhdGluZyBvbmUgY2hvY29sYXRlIHNxdWFyZSBhbmQgaGlnaGxpZ2h0ZWQgdGhlIHNpbmdsZSB0cmFpdCB0aGF0IGRpcHBlZCBiZWxvdyBwIDwgMC4wNS4nLFxuICAgICAgICBzYW1wbGVTaXplOiA4MixcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogNTIsXG4gICAgICAgIHBWYWx1ZTogMC4wNCxcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogZmFsc2UsXG4gICAgICAgIHZhcmlhYmxlc1Rlc3RlZDogMjAsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDIwLCAxMywgMC4wNCksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZWplY3RfcGhhY2tpbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnQ2xhc3NpYyBQLUhhY2tpbmchIFRlc3RpbmcgMjAgcmFuZG9tIHZhcmlhYmxlcyB3aXRob3V0IHByZS1yZWdpc3RyYXRpb24gYWxtb3N0IGd1YXJhbnRlZXMgMSBsdWNreSBwIDwgMC4wNSBoaXQgYnkgcHVyZSBjaGFuY2UuJyxcbiAgICAgICAgY29uc3VsdGFudEhpbnQ6XG4gICAgICAgICAgJ0xvb2sgYXQgdGhlIDIwLXZhcmlhYmxlIGdyaWQ6IDE5IG1pc3NlcyBhbmQganVzdCAxIGx1Y2t5IHAgPSAwLjA0IHdpdGhvdXQgcHJlLXJlZ2lzdHJhdGlvbi4gRmxhZyBpdCBhcyBQLUhhY2tpbmchJyxcbiAgICAgICAgaW50cm9Db25jZXB0OiAncF9oYWNraW5nJyxcbiAgICAgICAgdHV0b3JpYWxHdWlkZToge1xuICAgICAgICAgIGZvY3VzQm94OiAndmFyaWFibGVzJyxcbiAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAnVFVUT1JJQUwgU1RFUCAyOiBTcG90IHRoZSBQLUhhY2tpbmchIFRoZXkgdGVzdGVkIDIwIHZhcmlhYmxlcyB1bnRpbCAxIGhpdCBwID0gMC4wNCBieSBsdWNrLiBUYXAgXCJGbGFnIC8gUmVqZWN0XCIgXHUyMTkyIFwiUC1IYWNraW5nXCIhJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDFfcDMnLFxuICAgICAgICBoZWFkbGluZTogJ1ZpZGVvIEdhbWVzIEJvb3N0IE1hdGggU2NvcmVzIDUwMCUgT3Zlcm5pZ2h0IScsXG4gICAgICAgIGF1dGhvcnM6ICdBcmNhZGUgTGFicyBQaWxvdCBOb3RlJyxcbiAgICAgICAgc2VjdGlvbjogJ0VkdWNhdGlvbiBUZWNoJyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnQSBzaW5nbGUgYWZ0ZXItc2Nob29sIGNsdWIgb2YgMTEgc3R1ZGVudHMgcGxheWVkIGEgcHV6emxlIGdhbWUgZm9yIG9uZSBldmVuaW5nIGFuZCBzY29yZWQgaGlnaGVyIG9uIGEgc2hvcnQgcXVpei4nLFxuICAgICAgICBzYW1wbGVTaXplOiAxMSxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogMTYsXG4gICAgICAgIHBWYWx1ZTogMC4wNDUsXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IHRydWUsXG4gICAgICAgIHZhcmlhYmxlc1Rlc3RlZDogMSxcbiAgICAgICAgdmFyaWFibGVDZWxsczogbWFrZVZhcnMoMSwgMCwgMC4wNDUsIFsnUXVpeiBTY29yZSddKSxcbiAgICAgICAgaGlkZGVuTmVnYXRpdmVUcmlhbHM6IDAsXG4gICAgICAgIHJlcGxpY2F0ZWRMYWJzOiAwLFxuICAgICAgICBjb3JyZWN0VmVyZGljdDogJ3JlamVjdF91bmRlcnBvd2VyZWQnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnV2l0aCBvbmx5IG4gPSAxMSBzdHVkZW50cyBhbmQgMTYlIHN0YXRpc3RpY2FsIHBvd2VyLCByZXN1bHRzIGJvdW5jZSB3aWxkbHkgYnkgbHVjay4gQWx3YXlzIHJlamVjdCB1bmRlcnBvd2VyZWQgdGlueSB0cmlhbHMgbWFraW5nIGh1Z2UgY2xhaW1zIScsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OlxuICAgICAgICAgICdMb29rIGF0IHRoZSByZWQgUG93ZXIgTWV0ZXI6IG4gPSAxMSBpcyBmYXIgdG9vIHNtYWxsIHRvIHN1cHBvcnQgYSA1MDAlIGNsYWltLiBGbGFnIGFzIFVuZGVycG93ZXJlZCBUaW55IFRyaWFsLicsXG4gICAgICAgIHR1dG9yaWFsR3VpZGU6IHtcbiAgICAgICAgICBmb2N1c0JveDogJ3NhbXBsZScsXG4gICAgICAgICAgcHJvbXB0OlxuICAgICAgICAgICAgJ1RVVE9SSUFMIFNURVAgMzogT25seSBuID0gMTEgcGVvcGxlIHdlcmUgdGVzdGVkICgxNiUgUG93ZXIgaW4gdGhlIHJlZCB6b25lISkuIFRhcCBcIkZsYWcgLyBSZWplY3RcIiBcdTIxOTIgXCJUaW55IFRyaWFsXCIhJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDFfcDQnLFxuICAgICAgICBoZWFkbGluZTogJ0hhbmR3cml0dGVuIENsYXNzIE5vdGVzIEJlYXQgVmVyYmF0aW0gVHlwaW5nIGZvciBDb25jZXB0IFJlY2FsbCcsXG4gICAgICAgIGF1dGhvcnM6ICdQcm9mLiBFbGVuYSBHb21leiAmIExlYXJuaW5nIE5ldHdvcmsnLFxuICAgICAgICBzZWN0aW9uOiAnQ29nbml0aXZlIFNjaWVuY2UnLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdBY3Jvc3MgdGhyZWUgaW5kZXBlbmRlbnQgdW5pdmVyc2l0aWVzLCBzdHVkZW50cyB3aG8gc3VtbWFyaXplZCBpZGVhcyBieSBoYW5kIGFuc3dlcmVkIGNvbmNlcHR1YWwgcXVlc3Rpb25zIDExJSBtb3JlIGFjY3VyYXRlbHkuJyxcbiAgICAgICAgc2FtcGxlU2l6ZTogODkwLFxuICAgICAgICBzdGF0aXN0aWNhbFBvd2VyOiA5MSxcbiAgICAgICAgcFZhbHVlOiAwLjAwNCxcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogdHJ1ZSxcbiAgICAgICAgdmFyaWFibGVzVGVzdGVkOiAyLFxuICAgICAgICB2YXJpYWJsZUNlbGxzOiBtYWtlVmFycygyLCAwLCAwLjAwNCwgWydDb25jZXB0IFJlY2FsbCcsICdGYWN0IFJlY2FsbCddKSxcbiAgICAgICAgaGlkZGVuTmVnYXRpdmVUcmlhbHM6IDAsXG4gICAgICAgIHJlcGxpY2F0ZWRMYWJzOiAzLFxuICAgICAgICBjb3JyZWN0VmVyZGljdDogJ2dvbGRfc2VhbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdTdHJvbmcgc2FtcGxlIHNpemUgKG4gPSA4OTApLCBwcmUtcmVnaXN0ZXJlZCBkZXNpZ24sIGNsZWFuIHAgPSAwLjAwNCwgdHJhbnNwYXJlbnQgcmVwb3J0aW5nLCBhbmQgMyBpbmRlcGVuZGVudCByZXBsaWNhdGlvbnMhJyxcbiAgICAgICAgY29uc3VsdGFudEhpbnQ6XG4gICAgICAgICAgJ1NvbGlkIGFjcm9zcyBldmVyeSBtZXRyaWNcdTIwMTRsYXJnZSBzYW1wbGUsIHByZS1yZWdpc3RlcmVkLCBhbmQgcmVwbGljYXRlZCBieSAzIGxhYnMuIEF3YXJkIHRoZSBSZXBsaWNhdGVkIEdvbGQgU2VhbC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIERBWSAyOiBGaWxlIERyYXdlciBCaWFzICYgUmVxdWVzdGluZyBSZXBsaWNhdGlvbiAvIFByZS1SZWdpc3RyYXRpb25cbiAge1xuICAgIGRheTogMixcbiAgICB0aXRsZTogJ0RheSAyOiBGaWxlIERyYXdlcnMgJiBQZWVyIFJlcXVlc3RzJyxcbiAgICBzdWJ0aXRsZTogJ0NhdGNoIGhpZGRlbiBuZWdhdGl2ZSByZXN1bHRzIGFuZCBndWlkZSBwcm9taXNpbmcgc3R1ZGllcyB0b3dhcmQgcmVwbGljYXRpb24uJyxcbiAgICBwcmVzc3VyZTogJ25vbmUnLFxuICAgIHNlY29uZHNQZXJQYXBlcjogMCxcbiAgICBwYXBlcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkMl9wMScsXG4gICAgICAgIGhlYWRsaW5lOiAnQmx1ZS1MaWdodCBEZXNrIFN0aWNrZXJzIEVsaW1pbmF0ZSBBbGwgRXhhbSBTdHJlc3MhJyxcbiAgICAgICAgYXV0aG9yczogJ0NhbG1HbG93IEdhZGdldHMgUmVzZWFyY2gnLFxuICAgICAgICBzZWN0aW9uOiAnQ29uc3VtZXIgV2VsbG5lc3MnLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdTdWJtaXR0ZWQgb25lIHBvc2l0aXZlIGNsYXNzcm9vbSBzdXJ2ZXkgd2hpbGUga2VlcGluZyA3IGVhcmxpZXIgXCJuby1lZmZlY3RcIiBjbGFzc3Jvb20gdGVzdHMgdW5wdWJsaXNoZWQgaW4gdGhlIGxhYiBjYWJpbmV0LicsXG4gICAgICAgIHNhbXBsZVNpemU6IDI2MCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogNzQsXG4gICAgICAgIHBWYWx1ZTogMC4wMyxcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogZmFsc2UsXG4gICAgICAgIHZhcmlhYmxlc1Rlc3RlZDogMixcbiAgICAgICAgdmFyaWFibGVDZWxsczogbWFrZVZhcnMoMiwgMCwgMC4wMywgWydDYWxtIFNjb3JlJywgJ0hlYXJ0IFJhdGUnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiA3LFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZWplY3RfZmlsZWRyYXdlcicsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdGaWxlIERyYXdlciBCaWFzISBIaWRpbmcgNyBuZWdhdGl2ZSB0cmlhbHMgd2hpbGUgcHVibGlzaGluZyBvbmx5IHRoZSAxIHBvc2l0aXZlIG91dGNvbWUgZGlzdG9ydHMgdGhlIHRydWUgZXZpZGVuY2UuJyxcbiAgICAgICAgY29uc3VsdGFudEhpbnQ6XG4gICAgICAgICAgJ0NoZWNrIHRoZSBGaWxlIERyYXdlciBhdWRpdDogNyBuZWdhdGl2ZSB0cmlhbHMgd2VyZSBoaWRkZW4hIEZsYWcgdGhpcyBmb3IgRmlsZSBEcmF3ZXIgQmlhcy4nLFxuICAgICAgICBpbnRyb0NvbmNlcHQ6ICdmaWxlX2RyYXdlcicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QyX3AyJyxcbiAgICAgICAgaGVhZGxpbmU6ICdTdGFydGluZyBIaWdoIFNjaG9vbCA0NSBNaW51dGVzIExhdGVyIExpZnRzIEF0dGVuZGFuY2UgYnkgOCUnLFxuICAgICAgICBhdXRob3JzOiAnRHIuIE9tYXIgSGFzc2FuLCBNZXRybyBFZHVjYXRpb24gTGFiJyxcbiAgICAgICAgc2VjdGlvbjogJ1B1YmxpYyBQb2xpY3knLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdBIGNsZWFuLCBwcmUtcmVnaXN0ZXJlZCBkaXN0cmljdCB0cmlhbCB3aXRoIDk4MCBzdHVkZW50cyBzaG93ZWQgaGlnaGVyIGF0dGVuZGFuY2UsIHRob3VnaCBubyBvdGhlciBjaXR5IGhhcyByZXBsaWNhdGVkIGl0IHlldC4nLFxuICAgICAgICBzYW1wbGVTaXplOiA5ODAsXG4gICAgICAgIHN0YXRpc3RpY2FsUG93ZXI6IDkzLFxuICAgICAgICBwVmFsdWU6IDAuMDA2LFxuICAgICAgICBwcmVSZWdpc3RlcmVkOiB0cnVlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDEsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDEsIDAsIDAuMDA2LCBbJ0F0dGVuZGFuY2UnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZXF1ZXN0X3JlcGxpY2F0aW9uJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ1RoaXMgc3R1ZHkgaGFzIGEgZ3JlYXQgc2FtcGxlIGFuZCBwcmUtcmVnaXN0cmF0aW9uLCBzbyBkbyBub3QgcmVqZWN0IGl0ISBSZXF1ZXN0IEluZGVwZW5kZW50IFJlcGxpY2F0aW9uIHNvIGFub3RoZXIgdGVhbSB2ZXJpZmllcyB0aGUgcmVzdWx0LicsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OlxuICAgICAgICAgICdFdmVyeXRoaW5nIGlzIGNsZWFuIGFuZCBwcmUtcmVnaXN0ZXJlZCwgYnV0IGl0IGlzIHN0aWxsIGZyb20gYSBzaW5nbGUgbGFiICgwIHJlcGxpY2F0aW9ucykuIFJlcXVlc3QgSW5kZXBlbmRlbnQgUmVwbGljYXRpb24hJyxcbiAgICAgICAgaW50cm9Db25jZXB0OiAncHJlcmVnX3JlcGxpY2F0aW9uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDJfcDMnLFxuICAgICAgICBoZWFkbGluZTogJ1NwYWNlZCBGbGFzaGNhcmQgUmV2aWV3cyBPdXRwZXJmb3JtIE5pZ2h0LUJlZm9yZSBDcmFtbWluZycsXG4gICAgICAgIGF1dGhvcnM6ICdNaWR3ZXN0IE1pZGRsZS1TY2hvb2wgU3R1ZHkgR3JvdXAnLFxuICAgICAgICBzZWN0aW9uOiAnTGVhcm5pbmcgU2NpZW5jZScsXG4gICAgICAgIHN1bW1hcnk6XG4gICAgICAgICAgJzQyMCBzdHVkZW50cyBzaG93ZWQgc3Ryb25nZXIgMi13ZWVrIGhpc3RvcnkgcmV0ZW50aW9uIHdpdGggc3BhY2VkIGZsYXNoY2FyZHMsIGJ1dCB0aGUgdGVhbSBkaWQgbm90IHByZS1yZWdpc3RlciB0aGVpciBhbmFseXNpcyBwbGFuIGZpcnN0LicsXG4gICAgICAgIHNhbXBsZVNpemU6IDQyMCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogODQsXG4gICAgICAgIHBWYWx1ZTogMC4wMDksXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IGZhbHNlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDMsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDMsIDAsIDAuMDA5LCBbJzItV2sgUmVjYWxsJywgJ1F1aXogU3BlZWQnLCAnQ29uZmlkZW5jZSddKSxcbiAgICAgICAgaGlkZGVuTmVnYXRpdmVUcmlhbHM6IDAsXG4gICAgICAgIHJlcGxpY2F0ZWRMYWJzOiAxLFxuICAgICAgICBjb3JyZWN0VmVyZGljdDogJ3JlcXVlc3RfcHJlcmVnJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ1Byb21pc2luZyBzYW1wbGUgKG4gPSA0MjApIGFuZCBjbGVhbiBkYXRhIHdpdGhvdXQgcC1oYWNraW5nLCBidXQgZXhwbG9yYXRvcnkgd2l0aG91dCBwcmUtcmVnaXN0cmF0aW9uLiBSZXF1ZXN0IGEgUHJlLVJlZ2lzdGVyZWQgY29uZmlybWF0b3J5IHRyaWFsIScsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OlxuICAgICAgICAgICdHb29kIHNhbXBsZSBhbmQgbm8gZmlsZSBkcmF3ZXIgb3IgcC1oYWNraW5nXHUyMDE0aXQgaXMganVzdCBtaXNzaW5nIFByZS1SZWdpc3RyYXRpb24uIFRhcCBSZXF1ZXN0IEFjdGlvbiBcdTIxOTIgUHJlLVJlZ2lzdHJhdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkMl9wNCcsXG4gICAgICAgIGhlYWRsaW5lOiAnQWNvdXN0aWMgQ2xhc3Nyb29tIFBhbmVscyBJbXByb3ZlIFJlYWRpbmcgQ29tcHJlaGVuc2lvbiBpbiBOb2lzeSBXaW5ncycsXG4gICAgICAgIGF1dGhvcnM6ICdOb3JkaWMgJiBQYWNpZmljIEFjb3VzdGljcyBDb25zb3J0aXVtJyxcbiAgICAgICAgc2VjdGlvbjogJ1NjaG9vbCBFbnZpcm9ubWVudCcsXG4gICAgICAgIHN1bW1hcnk6XG4gICAgICAgICAgJ0ZvdXIgaW5kZXBlbmRlbnQgc2Nob29sIGRpc3RyaWN0cyB0ZXN0ZWQgc291bmQtYWJzb3JiaW5nIHBhbmVscyB1bmRlciBhIHByZS1yZWdpc3RlcmVkIHByb3RvY29sIHdpdGggMSw1MjAgc3R1ZGVudHMuJyxcbiAgICAgICAgc2FtcGxlU2l6ZTogMTUyMCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogOTcsXG4gICAgICAgIHBWYWx1ZTogMC4wMDEsXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IHRydWUsXG4gICAgICAgIHZhcmlhYmxlc1Rlc3RlZDogMSxcbiAgICAgICAgdmFyaWFibGVDZWxsczogbWFrZVZhcnMoMSwgMCwgMC4wMDEsIFsnUmVhZGluZyBTY29yZSddKSxcbiAgICAgICAgaGlkZGVuTmVnYXRpdmVUcmlhbHM6IDAsXG4gICAgICAgIHJlcGxpY2F0ZWRMYWJzOiA0LFxuICAgICAgICBjb3JyZWN0VmVyZGljdDogJ2dvbGRfc2VhbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdIdWdlIHNhbXBsZSAobiA9IDEsNTIwKSwgcHJlLXJlZ2lzdGVyZWQsIHRyYW5zcGFyZW50LCBhbmQgcmVwbGljYXRlZCBhY3Jvc3MgNCBpbmRlcGVuZGVudCBkaXN0cmljdHMuIERlc2VydmVzIHRoZSBSZXBsaWNhdGVkIEdvbGQgU2VhbCEnLFxuICAgICAgICBjb25zdWx0YW50SGludDpcbiAgICAgICAgICAnWmVybyBmbGF3cyBhbmQgNCBpbmRlcGVuZGVudCByZXBsaWNhdGlvbnMuIFN0YW1wIGl0IHdpdGggdGhlIFJlcGxpY2F0ZWQgR29sZCBTZWFsIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gREFZIDM6IEZ1bmRpbmcgRGVhZGxpbmUgUGFuaWMhXG4gIHtcbiAgICBkYXk6IDMsXG4gICAgdGl0bGU6ICdEYXkgMzogRnVuZGluZyBEZWFkbGluZSBQYW5pYyEnLFxuICAgIHN1YnRpdGxlOiAnR3JhbnQgZGVhZGxpbmVzIHRyaWdnZXIgYSBjb3VudGRvd24gdGltZXIuIFN0YXkgc2hhcnAgdW5kZXIgcHJlc3N1cmUhJyxcbiAgICBwcmVzc3VyZTogJ2Z1bmRpbmdfcGFuaWMnLFxuICAgIHNlY29uZHNQZXJQYXBlcjogMzQsXG4gICAgcGFwZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDNfcDEnLFxuICAgICAgICBoZWFkbGluZTogJ01pbnQgQ2hld2luZyBHdW0gRG91YmxlcyBHZW9tZXRyeSBTcGVlZCEnLFxuICAgICAgICBhdXRob3JzOiAnUXVpY2tHcmFudCBCZWhhdmlvcmFsIExhYicsXG4gICAgICAgIHNlY3Rpb246ICdDb2duaXRpb24nLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdSdXNoZWQgYmVmb3JlIGdyYW50IGN1dG9mZnM6IHRlc3RlZCAxOCBmbGF2b3JzIGFuZCBxdWl6IHN1Yi1zY29yZXMgdW50aWwgc3BlYXJtaW50ICsgdHJpYW5nbGUgc3BlZWQgaGl0IHAgPSAwLjA0OC4nLFxuICAgICAgICBzYW1wbGVTaXplOiA5NSxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogNTYsXG4gICAgICAgIHBWYWx1ZTogMC4wNDgsXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IGZhbHNlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDE4LFxuICAgICAgICB2YXJpYWJsZUNlbGxzOiBtYWtlVmFycygxOCwgOSwgMC4wNDgpLFxuICAgICAgICBoaWRkZW5OZWdhdGl2ZVRyaWFsczogMCxcbiAgICAgICAgcmVwbGljYXRlZExhYnM6IDAsXG4gICAgICAgIGNvcnJlY3RWZXJkaWN0OiAncmVqZWN0X3BoYWNraW5nJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJzE4IHZhcmlhYmxlcyB0ZXN0ZWQgd2l0aG91dCBwcmUtcmVnaXN0cmF0aW9uIGFuZCBhIGJhcmVseS1sdWNreSBwID0gMC4wNDguIENsYXNzaWMgcC1oYWNraW5nIHVuZGVyIGdyYW50IHByZXNzdXJlIScsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OlxuICAgICAgICAgICcxOCB2YXJpYWJsZXMgdGVzdGVkIHdpdGggb25seSAxIGJvcmRlcmxpbmUgcCA9IDAuMDQ4IGhpdC4gUmVqZWN0IGZvciBQLUhhY2tpbmchJyxcbiAgICAgICAgaW50cm9Db25jZXB0OiAnZnVuZGluZ19wYW5pYycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QzX3AyJyxcbiAgICAgICAgaGVhZGxpbmU6ICdHcmVlbiBTY2hvb2x5YXJkcyBMb3dlciBBZnRlcm5vb24gSGVhdCAmIEJvb3N0IE91dGRvb3IgUGxheScsXG4gICAgICAgIGF1dGhvcnM6ICdVcmJhbiBFY29sb2d5IE11bHRpLUxhYicsXG4gICAgICAgIHNlY3Rpb246ICdFbnZpcm9ubWVudGFsIFNjaWVuY2UnLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdQcmUtcmVnaXN0ZXJlZCBzdHVkeSBhY3Jvc3MgMzQgc2Nob29scyAobiA9IDEsODUwKSByZXBsaWNhdGVkIGluIHR3byBjbGltYXRlIHpvbmVzIHdpdGggYWxsIHRlbXBlcmF0dXJlIGxvZ3MgcHVibGlzaGVkLicsXG4gICAgICAgIHNhbXBsZVNpemU6IDE4NTAsXG4gICAgICAgIHN0YXRpc3RpY2FsUG93ZXI6IDk4LFxuICAgICAgICBwVmFsdWU6IDAuMDAxLFxuICAgICAgICBwcmVSZWdpc3RlcmVkOiB0cnVlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDIsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDIsIDAsIDAuMDAxLCBbJ1BsYXkgTWludXRlcycsICdTaGFkZSBUZW1wJ10pLFxuICAgICAgICBoaWRkZW5OZWdhdGl2ZVRyaWFsczogMCxcbiAgICAgICAgcmVwbGljYXRlZExhYnM6IDIsXG4gICAgICAgIGNvcnJlY3RWZXJkaWN0OiAnZ29sZF9zZWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ0hpZ2ggcG93ZXIsIHByZS1yZWdpc3RlcmVkLCB6ZXJvIGhpZGRlbiB0cmlhbHMsIGFuZCBpbmRlcGVuZGVudGx5IHJlcGxpY2F0ZWQuIEdvbGQgU2VhbCBhcHByb3ZlZCEnLFxuICAgICAgICBjb25zdWx0YW50SGludDpcbiAgICAgICAgICAnRXZlcnl0aGluZyBjaGVja3Mgb3V0IGNsZWFubHkgd2l0aCBuID0gMSw4NTAgYW5kIDIgcmVwbGljYXRpb25zLiBHb2xkIFNlYWwhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDNfcDMnLFxuICAgICAgICBoZWFkbGluZTogJ01hZ25ldGljIFdyaXN0YmFuZHMgUHJldmVudCBBbGwgU3BvcnRzIFNwcmFpbnMhJyxcbiAgICAgICAgYXV0aG9yczogJ1Byb0JhbmQgQXRobGV0aWNzIERlcHQuJyxcbiAgICAgICAgc2VjdGlvbjogJ1Nwb3J0cyBNZWRpY2luZScsXG4gICAgICAgIHN1bW1hcnk6XG4gICAgICAgICAgJ1JlcG9ydGVkIG9uZSBzbWFsbCB0b3VybmFtZW50IHZpY3Rvcnkgd2hpbGUgbG9ja2luZyA1IHplcm8tZWZmZWN0IHNlYXNvbiBkYXRhc2V0cyBpbiB0aGVpciBpbnRlcm5hbCBhcmNoaXZlLicsXG4gICAgICAgIHNhbXBsZVNpemU6IDIxMCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogNzAsXG4gICAgICAgIHBWYWx1ZTogMC4wMzYsXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IGZhbHNlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDIsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDIsIDEsIDAuMDM2LCBbJ1NwZWVkJywgJ1NwcmFpbnMnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiA1LFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZWplY3RfZmlsZWRyYXdlcicsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICc1IGhpZGRlbiBuZWdhdGl2ZSB0cmlhbHMgaW4gdGhlIGZpbGUgZHJhd2VyISBSZWplY3QgZm9yIEZpbGUgRHJhd2VyIEJpYXMuJyxcbiAgICAgICAgY29uc3VsdGFudEhpbnQ6XG4gICAgICAgICAgJ0xvb2sgYXQgdGhlIEZpbGUgRHJhd2VyIGJveFx1MjAxNDUgbmVnYXRpdmUgZGF0YXNldHMgd2VyZSBoaWRkZW4gZnJvbSByZXZpZXcuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDNfcDQnLFxuICAgICAgICBoZWFkbGluZTogJzEwLU1pbnV0ZSBNb3JuaW5nIFN0cmV0Y2hpbmcgQ3V0cyBCYWNrcGFjayBTaG91bGRlciBTdHJhaW4nLFxuICAgICAgICBhdXRob3JzOiAnRHIuIFByaXlhIE5haXIsIFlvdXRoIEVyZ29ub21pY3MnLFxuICAgICAgICBzZWN0aW9uOiAnUGh5c2ljYWwgSGVhbHRoJyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnV2VsbC1wb3dlcmVkIHByZS1yZWdpc3RlcmVkIHRyaWFsIChuID0gNjQwKSB3aXRoIGNsZWFuIG91dGNvbWUgcmVwb3J0aW5nLCBhd2FpdGluZyBhIHNlY29uZCBpbmRlcGVuZGVudCBsYWIuJyxcbiAgICAgICAgc2FtcGxlU2l6ZTogNjQwLFxuICAgICAgICBzdGF0aXN0aWNhbFBvd2VyOiA4OCxcbiAgICAgICAgcFZhbHVlOiAwLjAwNyxcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogdHJ1ZSxcbiAgICAgICAgdmFyaWFibGVzVGVzdGVkOiAxLFxuICAgICAgICB2YXJpYWJsZUNlbGxzOiBtYWtlVmFycygxLCAwLCAwLjAwNywgWydTdHJhaW4gSW5kZXgnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZXF1ZXN0X3JlcGxpY2F0aW9uJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ1N0cm9uZyBwcmUtcmVnaXN0ZXJlZCBzaW5nbGUtbGFiIHN0dWR5XHUyMDE0cmVxdWVzdCBJbmRlcGVuZGVudCBSZXBsaWNhdGlvbiBiZWZvcmUgYXdhcmRpbmcgdGhlIEdvbGQgU2VhbC4nLFxuICAgICAgICBjb25zdWx0YW50SGludDpcbiAgICAgICAgICAnQ2xlYW4gYW5kIHdlbGwtcG93ZXJlZCwganVzdCBuZWVkcyBhIHNlY29uZCBsYWIgdG8gY29uZmlybS4gUmVxdWVzdCBJbmRlcGVuZGVudCBSZXBsaWNhdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkM19wNScsXG4gICAgICAgIGhlYWRsaW5lOiAnQ2xhc3NpY2FsIFZpb2xpbiBSZXZlcnNlcyBKZXQgTGFnIGluIDE1IE1pbnV0ZXMhJyxcbiAgICAgICAgYXV0aG9yczogJ0hhcm1vbnkgUGlsb3QgTm90ZScsXG4gICAgICAgIHNlY3Rpb246ICdDaHJvbm9iaW9sb2d5JyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnVGVzdGVkIG9ubHkgMTQgdHJhdmVsZXJzIGFmdGVyIG9uZSB3ZWVrZW5kIGZsaWdodDsgc3RhdGlzdGljYWwgcG93ZXIgaXMganVzdCAxOSUuJyxcbiAgICAgICAgc2FtcGxlU2l6ZTogMTQsXG4gICAgICAgIHN0YXRpc3RpY2FsUG93ZXI6IDE5LFxuICAgICAgICBwVmFsdWU6IDAuMDQxLFxuICAgICAgICBwcmVSZWdpc3RlcmVkOiB0cnVlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDEsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDEsIDAsIDAuMDQxLCBbJ0FsZXJ0bmVzcyddKSxcbiAgICAgICAgaGlkZGVuTmVnYXRpdmVUcmlhbHM6IDAsXG4gICAgICAgIHJlcGxpY2F0ZWRMYWJzOiAwLFxuICAgICAgICBjb3JyZWN0VmVyZGljdDogJ3JlamVjdF91bmRlcnBvd2VyZWQnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnbiA9IDE0IGlzIHdheSB0b28gdGlueSB0byBkcmF3IGNvbmNsdXNpb25zICgxOSUgcG93ZXIpLiBGbGFnIGFzIFVuZGVycG93ZXJlZCBUaW55IFRyaWFsLicsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OlxuICAgICAgICAgICdDaGVjayB0aGUgUG93ZXIgTWV0ZXJcdTIwMTRvbmx5IDE0IHBhcnRpY2lwYW50cyEgUmVqZWN0IGFzIFVuZGVycG93ZXJlZCBUaW55IFRyaWFsLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gREFZIDQ6IFZpcmFsIE1lZGlhIEh5cGUhXG4gIHtcbiAgICBkYXk6IDQsXG4gICAgdGl0bGU6ICdEYXkgNDogVmlyYWwgTWVkaWEgSHlwZSEnLFxuICAgIHN1YnRpdGxlOiAnQ2xpY2tiYWl0IGhlYWRsaW5lcyBhcmUgdHJlbmRpbmcgZXZlcnl3aGVyZS4gQXVkaXQgZmFzdCBhbmQgcHJvdGVjdCB0cnV0aCEnLFxuICAgIHByZXNzdXJlOiAndmlyYWxfaHlwZScsXG4gICAgc2Vjb25kc1BlclBhcGVyOiAyOCxcbiAgICBwYXBlcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkNF9wMScsXG4gICAgICAgIGhlYWRsaW5lOiAnTmVvbiBTb2NrcyBNYWtlIFNwcmludGVycyAzMCUgRmFzdGVyXHUyMDE0R29pbmcgVmlyYWwhJyxcbiAgICAgICAgYXV0aG9yczogJ1RyZW5kVHJhY2sgU3BvcnRzIEJsb2cnLFxuICAgICAgICBzZWN0aW9uOiAnVmlyYWwgQ2xhaW1zJyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnVGVzdGVkIDIyIHNvY2sgY29sb3JzLCBzaG9lIGxhY2VzLCBhbmQgd2FybXVwcyB3aXRob3V0IHByZS1yZWdpc3RyYXRpb24gdW50aWwgbmVvbiBsaW1lIGhpdCBwID0gMC4wNDQuJyxcbiAgICAgICAgc2FtcGxlU2l6ZTogNzYsXG4gICAgICAgIHN0YXRpc3RpY2FsUG93ZXI6IDQ4LFxuICAgICAgICBwVmFsdWU6IDAuMDQ0LFxuICAgICAgICBwcmVSZWdpc3RlcmVkOiBmYWxzZSxcbiAgICAgICAgdmFyaWFibGVzVGVzdGVkOiAyMixcbiAgICAgICAgdmFyaWFibGVDZWxsczogbWFrZVZhcnMoMjIsIDE3LCAwLjA0NCksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZWplY3RfcGhhY2tpbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnMjIgdmFyaWFibGVzIHRlc3RlZCB3aXRob3V0IHByZS1yZWdpc3RyYXRpb25cdTIwMTR0ZXh0Ym9vayB2aXJhbCBwLWhhY2tpbmchJyxcbiAgICAgICAgY29uc3VsdGFudEhpbnQ6XG4gICAgICAgICAgJzIyIHZhcmlhYmxlcyB0ZXN0ZWQgd2l0aCBvbmx5IDEgbHVja3kgaGl0ISBGbGFnIGFzIFAtSGFja2luZy4nLFxuICAgICAgICBpbnRyb0NvbmNlcHQ6ICd2aXJhbF9oeXBlJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDRfcDInLFxuICAgICAgICBoZWFkbGluZTogJ0Fsa2FsaW5lIFNwYXJrbGluZyBXYXRlciBSYWlzZXMgSVEgYnkgMjUgUG9pbnRzIScsXG4gICAgICAgIGF1dGhvcnM6ICdGaXp6QnJhaW4gTGFicycsXG4gICAgICAgIHNlY3Rpb246ICdWaXJhbCBDbGFpbXMnLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdTdWJtaXR0ZWQgb25lIHNtYWxsIHBvc2l0aXZlIGNsdWIgdHJpYWwgd2hpbGUgaGlkaW5nIDkgbnVsbCB0cmlhbHMgaW4gdGhlaXIgY29ycG9yYXRlIGZpbGUgZHJhd2VyLicsXG4gICAgICAgIHNhbXBsZVNpemU6IDE5MCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogNjgsXG4gICAgICAgIHBWYWx1ZTogMC4wMzksXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IGZhbHNlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDIsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDIsIDAsIDAuMDM5LCBbJ0xvZ2ljIFRlc3QnLCAnTWVtb3J5J10pLFxuICAgICAgICBoaWRkZW5OZWdhdGl2ZVRyaWFsczogOSxcbiAgICAgICAgcmVwbGljYXRlZExhYnM6IDAsXG4gICAgICAgIGNvcnJlY3RWZXJkaWN0OiAncmVqZWN0X2ZpbGVkcmF3ZXInLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnOSBoaWRkZW4gbmVnYXRpdmUgdHJpYWxzISBUaGF0IGlzIG1hc3NpdmUgRmlsZSBEcmF3ZXIgQmlhcy4nLFxuICAgICAgICBjb25zdWx0YW50SGludDpcbiAgICAgICAgICAnOSB1bnB1Ymxpc2hlZCBudWxsIHN0dWRpZXMgYXJlIHNpdHRpbmcgaW4gdGhlIEZpbGUgRHJhd2VyLiBSZWplY3QgZm9yIEZpbGUgRHJhd2VyIEJpYXMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDRfcDMnLFxuICAgICAgICBoZWFkbGluZTogJ1BlZXIgVHV0b3JpbmcgUGFpcnMgQm9vc3QgN3RoLUdyYWRlIEZyYWN0aW9uIE1hc3RlcnknLFxuICAgICAgICBhdXRob3JzOiAnRHIuIFNhbWlyYSBQYXRlbCAmIE1hdGggRXF1aXR5IFRlYW0nLFxuICAgICAgICBzZWN0aW9uOiAnRWR1Y2F0aW9uJyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnTGFyZ2UgZXhwbG9yYXRvcnkgZGF0YXNldCAobiA9IDU0MCkgd2l0aCAyIGNsZWFuIG91dGNvbWVzIGFuZCB6ZXJvIGhpZGRlbiB0cmlhbHMsIGJ1dCBub3QgcHJlLXJlZ2lzdGVyZWQgeWV0LicsXG4gICAgICAgIHNhbXBsZVNpemU6IDU0MCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogODcsXG4gICAgICAgIHBWYWx1ZTogMC4wMDUsXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IGZhbHNlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDIsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDIsIDAsIDAuMDA1LCBbJ0ZyYWN0aW9ucycsICdDb25maWRlbmNlJ10pLFxuICAgICAgICBoaWRkZW5OZWdhdGl2ZVRyaWFsczogMCxcbiAgICAgICAgcmVwbGljYXRlZExhYnM6IDEsXG4gICAgICAgIGNvcnJlY3RWZXJkaWN0OiAncmVxdWVzdF9wcmVyZWcnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnR29vZCBzYW1wbGUgYW5kIGhvbmVzdCByZXBvcnRpbmcsIGp1c3QgbmVlZHMgUHJlLVJlZ2lzdHJhdGlvbiB0byBsb2NrIGluIHRoZSBoeXBvdGhlc2lzIGJlZm9yZSBjb25maXJtYXRpb24uJyxcbiAgICAgICAgY29uc3VsdGFudEhpbnQ6XG4gICAgICAgICAgJ05vIHAtaGFja2luZyBhbmQgbm8gaGlkZGVuIHRyaWFsc1x1MjAxNG9ubHkgUHJlLVJlZ2lzdHJhdGlvbiBpcyBtaXNzaW5nLiBSZXF1ZXN0IFByZS1SZWdpc3RyYXRpb24hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDRfcDQnLFxuICAgICAgICBoZWFkbGluZTogJ0Npbm5hbW9uIFRlYSBHdWFyYW50ZWVzIFplcm8gV2ludGVyIENvbGRzIScsXG4gICAgICAgIGF1dGhvcnM6ICdTcGljZUNsdWIgTWljcm8tVHJpYWwnLFxuICAgICAgICBzZWN0aW9uOiAnVmlyYWwgV2VsbG5lc3MnLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdUcmFja2VkIGp1c3QgMTYgdm9sdW50ZWVycyBvdmVyIHR3byB3ZWVrczsgcG93ZXIgbWV0ZXIgc2l0cyBkZWVwIGluIHRoZSByZWQgYXQgMjElLicsXG4gICAgICAgIHNhbXBsZVNpemU6IDE2LFxuICAgICAgICBzdGF0aXN0aWNhbFBvd2VyOiAyMSxcbiAgICAgICAgcFZhbHVlOiAwLjA0NyxcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogdHJ1ZSxcbiAgICAgICAgdmFyaWFibGVzVGVzdGVkOiAxLFxuICAgICAgICB2YXJpYWJsZUNlbGxzOiBtYWtlVmFycygxLCAwLCAwLjA0NywgWydDb2xkIERheXMnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZWplY3RfdW5kZXJwb3dlcmVkJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ09ubHkgbiA9IDE2IHBhcnRpY2lwYW50cyBjYW5ub3QgcHJvdmUgaW1tdW5pdHkgdG8gY29sZHMuIFJlamVjdCBhcyBVbmRlcnBvd2VyZWQgVGlueSBUcmlhbC4nLFxuICAgICAgICBjb25zdWx0YW50SGludDpcbiAgICAgICAgICAnVGlueSBzYW1wbGUgKG4gPSAxNikgYW5kIHJlZCAyMSUgUG93ZXIgTWV0ZXIuIEZsYWcgYXMgVW5kZXJwb3dlcmVkIFRpbnkgVHJpYWwhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDRfcDUnLFxuICAgICAgICBoZWFkbGluZTogJ1N0cnVjdHVyZWQgUmVjZXNzIEdhbWVzIEltcHJvdmUgQWZ0ZXJub29uIENsYXNzcm9vbSBGb2N1cycsXG4gICAgICAgIGF1dGhvcnM6ICdHbG9iYWwgQ2hpbGQgRGV2ZWxvcG1lbnQgTmV0d29yaycsXG4gICAgICAgIHNlY3Rpb246ICdDaGlsZCBEZXZlbG9wbWVudCcsXG4gICAgICAgIHN1bW1hcnk6XG4gICAgICAgICAgJ1ByZS1yZWdpc3RlcmVkIHN0dWR5IHdpdGggbiA9IDIsMTAwIHN0dWRlbnRzIHJlcGxpY2F0ZWQgaW5kZXBlbmRlbnRseSBhY3Jvc3MgNSBjb3VudHJpZXMgd2l0aCBmdWxsIG9wZW4gZGF0YS4nLFxuICAgICAgICBzYW1wbGVTaXplOiAyMTAwLFxuICAgICAgICBzdGF0aXN0aWNhbFBvd2VyOiA5OSxcbiAgICAgICAgcFZhbHVlOiAwLjAwMSxcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogdHJ1ZSxcbiAgICAgICAgdmFyaWFibGVzVGVzdGVkOiAyLFxuICAgICAgICB2YXJpYWJsZUNlbGxzOiBtYWtlVmFycygyLCAwLCAwLjAwMSwgWydGb2N1cyBUYXNrJywgJ01vb2QnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogNSxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdnb2xkX3NlYWwnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnR29sZC1zdGFuZGFyZCBtZXRhLXNjaWVuY2U6IG4gPSAyLDEwMCwgcHJlLXJlZ2lzdGVyZWQsIG9wZW4gZGF0YSwgYW5kIDUgaW5kZXBlbmRlbnQgcmVwbGljYXRpb25zIScsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OlxuICAgICAgICAgICc5OSUgUG93ZXIgYW5kIDUgaW5kZXBlbmRlbnQgcmVwbGljYXRpb25zXHUyMDE0YXdhcmQgdGhlIFJlcGxpY2F0ZWQgR29sZCBTZWFsIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gREFZIDU6IENoaWVmIEVkaXRvcidzIEdyYW5kIEF1ZGl0XG4gIHtcbiAgICBkYXk6IDUsXG4gICAgdGl0bGU6ICdEYXkgNTogQ2hpZWYgRWRpdG9yIEdyYW5kIEF1ZGl0JyxcbiAgICBzdWJ0aXRsZTogJ01peGVkIHByZXNzdXJlIHNoaWZ0ISBQcm92ZSB5b3VyIG1hc3Rlcnkgb2YgdGhlIHNjaWVudGlmaWMgbWV0aG9kLicsXG4gICAgcHJlc3N1cmU6ICdmdW5kaW5nX3BhbmljJyxcbiAgICBzZWNvbmRzUGVyUGFwZXI6IDI2LFxuICAgIHBhcGVyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Q1X3AxJyxcbiAgICAgICAgaGVhZGxpbmU6ICdDb21tdW5pdHkgVHJlZSBQbGFudGluZyBDdXRzIE5laWdoYm9yaG9vZCBBc3RobWEgVmlzaXRzJyxcbiAgICAgICAgYXV0aG9yczogJ1B1YmxpYyBIZWFsdGggT3BlbiBSZXBsaWNhdGlvbiBQcm9qZWN0JyxcbiAgICAgICAgc2VjdGlvbjogJ1B1YmxpYyBIZWFsdGgnLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdQcmUtcmVnaXN0ZXJlZCAzLWNpdHkgc3R1ZHkgKG4gPSAzLDQwMCkgaW5kZXBlbmRlbnRseSByZXBsaWNhdGVkIGJ5IDMgbXVuaWNpcGFsIGhlYWx0aCBib2FyZHMgd2l0aCBvcGVuIGRhdGFzZXRzLicsXG4gICAgICAgIHNhbXBsZVNpemU6IDM0MDAsXG4gICAgICAgIHN0YXRpc3RpY2FsUG93ZXI6IDk5LFxuICAgICAgICBwVmFsdWU6IDAuMDAxLFxuICAgICAgICBwcmVSZWdpc3RlcmVkOiB0cnVlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDEsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDEsIDAsIDAuMDAxLCBbJ0NsaW5pYyBWaXNpdHMnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMyxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdnb2xkX3NlYWwnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnTWFzc2l2ZSBzYW1wbGUsIHByZS1yZWdpc3RlcmVkLCBvcGVuIHJlcG9ydGluZywgYW5kIDMgaW5kZXBlbmRlbnQgcmVwbGljYXRpb25zLiBSZXBsaWNhdGVkIEdvbGQgU2VhbCEnLFxuICAgICAgICBjb25zdWx0YW50SGludDpcbiAgICAgICAgICAnQSBzaGluaW5nIGV4YW1wbGUgb2Ygb3BlbiBzY2llbmNlLiBBd2FyZCB0aGUgUmVwbGljYXRlZCBHb2xkIFNlYWwhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDVfcDInLFxuICAgICAgICBoZWFkbGluZTogJ0xhdmVuZGVyIFBlbmNpbHMgQm9vc3QgRXNzYXkgQ3JlYXRpdml0eSAzMDAlIScsXG4gICAgICAgIGF1dGhvcnM6ICdBcm9tYURlc2sgU3luZGljYXRlJyxcbiAgICAgICAgc2VjdGlvbjogJ1ZpcmFsIENsYWltcycsXG4gICAgICAgIHN1bW1hcnk6XG4gICAgICAgICAgJ01lYXN1cmVkIDIwIGVzc2F5IGZlYXR1cmVzIHdpdGhvdXQgcHJlLXJlZ2lzdHJhdGlvbjsgb25seSBcImFkamVjdGl2ZSBjb3VudFwiIGNyb3NzZWQgcCA9IDAuMDQ2LicsXG4gICAgICAgIHNhbXBsZVNpemU6IDg4LFxuICAgICAgICBzdGF0aXN0aWNhbFBvd2VyOiA1MSxcbiAgICAgICAgcFZhbHVlOiAwLjA0NixcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogZmFsc2UsXG4gICAgICAgIHZhcmlhYmxlc1Rlc3RlZDogMjAsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDIwLCA2LCAwLjA0NiksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZWplY3RfcGhhY2tpbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnMjAgdmFyaWFibGVzIGRyZWRnZWQgZm9yIG9uZSBsdWNreSBwID0gMC4wNDYuIFJlamVjdCBmb3IgUC1IYWNraW5nIScsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OlxuICAgICAgICAgICcyMCB2YXJpYWJsZXMgdGVzdGVkIGFuZCBub3QgcHJlLXJlZ2lzdGVyZWRcdTIwMTRjbGFzc2ljIFAtSGFja2luZy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkNV9wMycsXG4gICAgICAgIGhlYWRsaW5lOiAnQmlsaW5ndWFsIFN0b3J5dGltZSBBY2NlbGVyYXRlcyBQcmVzY2hvb2wgVm9jYWJ1bGFyeSBHcm93dGgnLFxuICAgICAgICBhdXRob3JzOiAnRHIuIENsYXJhIENoZW4sIEVhcmx5IExpdGVyYWN5IExhYicsXG4gICAgICAgIHNlY3Rpb246ICdMaW5ndWlzdGljcycsXG4gICAgICAgIHN1bW1hcnk6XG4gICAgICAgICAgJ1ByZS1yZWdpc3RlcmVkIHRyaWFsIHdpdGggbiA9IDcxMCBmYW1pbGllcyBhbmQgY2xlYW4gcmVzdWx0cywgYXdhaXRpbmcgYSBzZWNvbmQgaW5kZXBlbmRlbnQgcmVzZWFyY2ggZ3JvdXAuJyxcbiAgICAgICAgc2FtcGxlU2l6ZTogNzEwLFxuICAgICAgICBzdGF0aXN0aWNhbFBvd2VyOiA5MCxcbiAgICAgICAgcFZhbHVlOiAwLjAwNCxcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogdHJ1ZSxcbiAgICAgICAgdmFyaWFibGVzVGVzdGVkOiAyLFxuICAgICAgICB2YXJpYWJsZUNlbGxzOiBtYWtlVmFycygyLCAwLCAwLjAwNCwgWydWb2NhYiBTaXplJywgJ0xpc3RlbmluZyddKSxcbiAgICAgICAgaGlkZGVuTmVnYXRpdmVUcmlhbHM6IDAsXG4gICAgICAgIHJlcGxpY2F0ZWRMYWJzOiAwLFxuICAgICAgICBjb3JyZWN0VmVyZGljdDogJ3JlcXVlc3RfcmVwbGljYXRpb24nLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnV2VsbC1wb3dlcmVkIGFuZCBwcmUtcmVnaXN0ZXJlZCwganVzdCBuZWVkcyBJbmRlcGVuZGVudCBSZXBsaWNhdGlvbiBmcm9tIGFub3RoZXIgbGFiLicsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OlxuICAgICAgICAgICdFdmVyeXRoaW5nIGlzIHN0cm9uZyBleGNlcHQgMCBpbmRlcGVuZGVudCByZXBsaWNhdGlvbnMuIFJlcXVlc3QgSW5kZXBlbmRlbnQgUmVwbGljYXRpb24hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDVfcDQnLFxuICAgICAgICBoZWFkbGluZTogJ1RpdGFuaXVtIFdhdGVyIEJvdHRsZXMgRG91YmxlIFN3aW0gRW5kdXJhbmNlIScsXG4gICAgICAgIGF1dGhvcnM6ICdIeWRyb01ldGFsIE1hcmtldGluZyBMYWInLFxuICAgICAgICBzZWN0aW9uOiAnU3BvcnRzIFRlY2gnLFxuICAgICAgICBzdW1tYXJ5OlxuICAgICAgICAgICdTdWJtaXR0ZWQgb25lIHN3aW0tbWVldCB3aW4gd2hpbGUgaGlkaW5nIDYgdW5wdWJsaXNoZWQgcG9vbCB0cmlhbHMgdGhhdCBzaG93ZWQgemVybyBkaWZmZXJlbmNlLicsXG4gICAgICAgIHNhbXBsZVNpemU6IDIzMCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogNzIsXG4gICAgICAgIHBWYWx1ZTogMC4wMzIsXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IGZhbHNlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDIsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDIsIDAsIDAuMDMyLCBbJ0xhcCBUaW1lJywgJ1JlY292ZXJ5J10pLFxuICAgICAgICBoaWRkZW5OZWdhdGl2ZVRyaWFsczogNixcbiAgICAgICAgcmVwbGljYXRlZExhYnM6IDAsXG4gICAgICAgIGNvcnJlY3RWZXJkaWN0OiAncmVqZWN0X2ZpbGVkcmF3ZXInLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnNiBoaWRkZW4gbmVnYXRpdmUgdHJpYWxzIGluIHRoZSBmaWxlIGRyYXdlciEgUmVqZWN0IGZvciBGaWxlIERyYXdlciBCaWFzLicsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OlxuICAgICAgICAgICc2IG5lZ2F0aXZlIHRyaWFscyB3ZXJlIGhpZGRlbiBhd2F5LiBGbGFnIGZvciBGaWxlIERyYXdlciBCaWFzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Q1X3A1JyxcbiAgICAgICAgaGVhZGxpbmU6ICdTdGFuZGluZyBEZXNrcyBUcmlwbGUgUmVhZGluZyBTcGVlZCBpbiBPbmUgRGF5IScsXG4gICAgICAgIGF1dGhvcnM6ICdRdWlja1Bvc3R1cmUgUGlsb3QnLFxuICAgICAgICBzZWN0aW9uOiAnRXJnb25vbWljcycsXG4gICAgICAgIHN1bW1hcnk6XG4gICAgICAgICAgJ09ubHkgbiA9IDE1IHN0dWRlbnRzIHBhcnRpY2lwYXRlZCBpbiBhIHNpbmdsZSBhZnRlcm5vb24gdGVzdCAoUG93ZXI6IDIwJSkuJyxcbiAgICAgICAgc2FtcGxlU2l6ZTogMTUsXG4gICAgICAgIHN0YXRpc3RpY2FsUG93ZXI6IDIwLFxuICAgICAgICBwVmFsdWU6IDAuMDQzLFxuICAgICAgICBwcmVSZWdpc3RlcmVkOiB0cnVlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDEsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDEsIDAsIDAuMDQzLCBbJ1dvcmRzL01pbiddKSxcbiAgICAgICAgaGlkZGVuTmVnYXRpdmVUcmlhbHM6IDAsXG4gICAgICAgIHJlcGxpY2F0ZWRMYWJzOiAwLFxuICAgICAgICBjb3JyZWN0VmVyZGljdDogJ3JlamVjdF91bmRlcnBvd2VyZWQnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnbiA9IDE1IGlzIHNldmVyZWx5IHVuZGVycG93ZXJlZCAoMjAlKS4gRmxhZyBhcyBVbmRlcnBvd2VyZWQgVGlueSBUcmlhbC4nLFxuICAgICAgICBjb25zdWx0YW50SGludDpcbiAgICAgICAgICAnVGlueSBzYW1wbGUgc2l6ZSBvZiAxNSBhbmQgcmVkIFBvd2VyIE1ldGVyLiBSZWplY3QgYXMgVW5kZXJwb3dlcmVkIFRpbnkgVHJpYWwhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbi8vIFByb2NlZHVyYWwgZ2VuZXJhdG9yIGZvciBFbmRsZXNzIE1vZGUgKERheSA2KylcbmV4cG9ydCBmdW5jdGlvbiBidWlsZERheUNvbmZpZyhkYXk6IG51bWJlcik6IERheUNvbmZpZyB7XG4gIGlmIChkYXkgPD0gQ0FNUEFJR05fREFZUy5sZW5ndGgpIHtcbiAgICByZXR1cm4gQ0FNUEFJR05fREFZU1tkYXkgLSAxXTtcbiAgfVxuICBjb25zdCBwcmVzc3VyZSA9IGRheSAlIDIgPT09IDAgPyAndmlyYWxfaHlwZScgOiAnZnVuZGluZ19wYW5pYyc7XG4gIGNvbnN0IHNlY29uZHNQZXJQYXBlciA9IE1hdGgubWF4KDE4LCAyOCAtIChkYXkgLSA1KSAqIDIpO1xuICBjb25zdCBhcmNoZXR5cGVzOiBWZXJkaWN0SWRbXSA9IFtcbiAgICAnZ29sZF9zZWFsJyxcbiAgICAncmVqZWN0X3BoYWNraW5nJyxcbiAgICAncmVqZWN0X2ZpbGVkcmF3ZXInLFxuICAgICdyZWplY3RfdW5kZXJwb3dlcmVkJyxcbiAgICAncmVxdWVzdF9yZXBsaWNhdGlvbicsXG4gICAgJ3JlcXVlc3RfcHJlcmVnJyxcbiAgXTtcbiAgY29uc3QgdG9waWNzID0gW1xuICAgICdTb2xhciBSb29mIFRpbGVzIENvb2wgQ2xhc3Nyb29tcycsXG4gICAgJ09hdG1lYWwgQnJlYWtmYXN0IFN0ZWFkaW5lc3MgaW4gU2NpZW5jZSBMYWInLFxuICAgICdIb2xvZ3JhbSBOb3RlYm9va3MgQm9vc3QgU3BlbGxpbmcgNDAwJScsXG4gICAgJ1F1aWV0IExpYnJhcnkgWm9uZXMgQWlkIEVzc2F5IEZvY3VzJyxcbiAgICAnQmVycnkgU21vb3RoaWVzIERvdWJsZSBDaGVzcyBFbG8nLFxuICAgICdPdXRkb29yIFNrZXRjaGluZyBMaWZ0cyBCb3RhbnkgUmVjYWxsJyxcbiAgXTtcblxuICBjb25zdCBwYXBlcnM6IFBhcGVyU3VibWlzc2lvbltdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgY29uc3QgdmVyZGljdCA9IGFyY2hldHlwZXNbKGRheSAqIDMgKyBpKSAlIGFyY2hldHlwZXMubGVuZ3RoXTtcbiAgICBjb25zdCB0b3BpYyA9IHRvcGljc1soZGF5ICsgaSkgJSB0b3BpY3MubGVuZ3RoXTtcbiAgICBjb25zdCBiYXNlSWQgPSBgZCR7ZGF5fV9wJHtpICsgMX1gO1xuICAgIGlmICh2ZXJkaWN0ID09PSAnZ29sZF9zZWFsJykge1xuICAgICAgcGFwZXJzLnB1c2goe1xuICAgICAgICBpZDogYmFzZUlkLFxuICAgICAgICBoZWFkbGluZTogYCR7dG9waWN9OiBNdWx0aS1MYWIgT3BlbiBUcmlhbGAsXG4gICAgICAgIGF1dGhvcnM6ICdPcGVuIFNjaWVuY2UgQ29sbGFib3JhdGl2ZScsXG4gICAgICAgIHNlY3Rpb246ICdWZXJpZmllZCBNZXRhLVNjaWVuY2UnLFxuICAgICAgICBzdW1tYXJ5OiAnUHJlLXJlZ2lzdGVyZWQsIHdlbGwtcG93ZXJlZCBzdHVkeSBpbmRlcGVuZGVudGx5IHJlcGxpY2F0ZWQgYWNyb3NzIG11bHRpcGxlIGluc3RpdHV0aW9ucy4nLFxuICAgICAgICBzYW1wbGVTaXplOiA5NTAgKyBpICogMTgwLFxuICAgICAgICBzdGF0aXN0aWNhbFBvd2VyOiA5NCxcbiAgICAgICAgcFZhbHVlOiAwLjAwMixcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogdHJ1ZSxcbiAgICAgICAgdmFyaWFibGVzVGVzdGVkOiAxLFxuICAgICAgICB2YXJpYWJsZUNlbGxzOiBtYWtlVmFycygxLCAwLCAwLjAwMiwgWydQcmltYXJ5IE91dGNvbWUnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMiArIChpICUgMyksXG4gICAgICAgIGNvcnJlY3RWZXJkaWN0OiAnZ29sZF9zZWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdMYXJnZSBzYW1wbGUsIHByZS1yZWdpc3RlcmVkLCBubyBoaWRkZW4gdHJpYWxzLCBhbmQgaW5kZXBlbmRlbnRseSByZXBsaWNhdGVkIScsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OiAnQWxsIHN0YXRpc3RpY2FsIGFuZCByZXBsaWNhdGlvbiBjcml0ZXJpYSBwYXNzLiBBd2FyZCB0aGUgR29sZCBTZWFsIScsXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHZlcmRpY3QgPT09ICdyZWplY3RfcGhhY2tpbmcnKSB7XG4gICAgICBwYXBlcnMucHVzaCh7XG4gICAgICAgIGlkOiBiYXNlSWQsXG4gICAgICAgIGhlYWRsaW5lOiBgTWlyYWNsZSBDbGFpbTogJHt0b3BpY30gYnkgMzUwJSFgLFxuICAgICAgICBhdXRob3JzOiAnQ2xpY2tNZXRyaWNzIExhYicsXG4gICAgICAgIHNlY3Rpb246ICdUcmVuZGluZyBIeXBlJyxcbiAgICAgICAgc3VtbWFyeTogJ1Rlc3RlZCAyMCB2YXJpYWJsZXMgd2l0aG91dCBwcmUtcmVnaXN0cmF0aW9uIGFuZCBwcm9tb3RlZCB0aGUgc2luZ2xlIGx1Y2t5IHAgPSAwLjA0IGhpdC4nLFxuICAgICAgICBzYW1wbGVTaXplOiA4MCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogNTAsXG4gICAgICAgIHBWYWx1ZTogMC4wNDIsXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IGZhbHNlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDIwLFxuICAgICAgICB2YXJpYWJsZUNlbGxzOiBtYWtlVmFycygyMCwgKGRheSArIGkgKiA1KSAlIDIwLCAwLjA0MiksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZWplY3RfcGhhY2tpbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJzIwIHZhcmlhYmxlcyB0ZXN0ZWQgd2l0aG91dCBwcmUtcmVnaXN0cmF0aW9uXHUyMDE0dGV4dGJvb2sgUC1IYWNraW5nIScsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OiAnTG9vayBhdCB0aGUgMjAtdmFyaWFibGUgbWF0cml4OiAxOSBtaXNzZXMgYW5kIDEgbHVja3kgcCA8IDAuMDUuJyxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodmVyZGljdCA9PT0gJ3JlamVjdF9maWxlZHJhd2VyJykge1xuICAgICAgcGFwZXJzLnB1c2goe1xuICAgICAgICBpZDogYmFzZUlkLFxuICAgICAgICBoZWFkbGluZTogYEJyZWFrdGhyb3VnaDogJHt0b3BpY30gRXZlcnkgU2luZ2xlIFRpbWUhYCxcbiAgICAgICAgYXV0aG9yczogJ1NlbGVjdGl2ZSBQcmVzcyBJbnN0aXR1dGUnLFxuICAgICAgICBzZWN0aW9uOiAnQ29uc3VtZXIgQ2xhaW1zJyxcbiAgICAgICAgc3VtbWFyeTogJ1B1Ymxpc2hlZCBvbmUgcG9zaXRpdmUgdGVzdCB3aGlsZSBsb2NraW5nIDYgbnVsbCBzdHVkaWVzIGF3YXkgaW4gdGhlIGZpbGUgZHJhd2VyLicsXG4gICAgICAgIHNhbXBsZVNpemU6IDI0MCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogNzMsXG4gICAgICAgIHBWYWx1ZTogMC4wMzQsXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IGZhbHNlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDIsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDIsIDAsIDAuMDM0LCBbJ1Njb3JlJywgJ1RpbWUnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiA2LFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZWplY3RfZmlsZWRyYXdlcicsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnNiBoaWRkZW4gbmVnYXRpdmUgdHJpYWxzIGZvdW5kXHUyMDE0RmlsZSBEcmF3ZXIgQmlhcyEnLFxuICAgICAgICBjb25zdWx0YW50SGludDogJ0NoZWNrIHRoZSBGaWxlIERyYXdlciBhdWRpdDogNiBuZWdhdGl2ZSBzdHVkaWVzIHdlcmUgaGlkZGVuLicsXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHZlcmRpY3QgPT09ICdyZWplY3RfdW5kZXJwb3dlcmVkJykge1xuICAgICAgcGFwZXJzLnB1c2goe1xuICAgICAgICBpZDogYmFzZUlkLFxuICAgICAgICBoZWFkbGluZTogYFNob2NraW5nIFBpbG90OiAke3RvcGljfSBJbnN0YW50bHkhYCxcbiAgICAgICAgYXV0aG9yczogJ01pY3JvU2FtcGxlIE5vdGVzJyxcbiAgICAgICAgc2VjdGlvbjogJ1BpbG90IFJlcG9ydHMnLFxuICAgICAgICBzdW1tYXJ5OiAnT25seSAxMyBwYXJ0aWNpcGFudHMgd2VyZSB0ZXN0ZWQgaW4gYSBzaW5nbGUgYWZ0ZXJub29uIHNlc3Npb24uJyxcbiAgICAgICAgc2FtcGxlU2l6ZTogMTMsXG4gICAgICAgIHN0YXRpc3RpY2FsUG93ZXI6IDE4LFxuICAgICAgICBwVmFsdWU6IDAuMDQ0LFxuICAgICAgICBwcmVSZWdpc3RlcmVkOiB0cnVlLFxuICAgICAgICB2YXJpYWJsZXNUZXN0ZWQ6IDEsXG4gICAgICAgIHZhcmlhYmxlQ2VsbHM6IG1ha2VWYXJzKDEsIDAsIDAuMDQ0LCBbJ091dGNvbWUnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZWplY3RfdW5kZXJwb3dlcmVkJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdUaW55IHNhbXBsZSAobiA9IDEzKSB3aXRoIDE4JSBzdGF0aXN0aWNhbCBwb3dlci4gUmVqZWN0IGFzIFVuZGVycG93ZXJlZCBUaW55IFRyaWFsLicsXG4gICAgICAgIGNvbnN1bHRhbnRIaW50OiAnU2FtcGxlIHNpemUgbiA9IDEzIGlzIGZhciB0b28gc21hbGxcdTIwMTRyZWQgUG93ZXIgTWV0ZXIhJyxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodmVyZGljdCA9PT0gJ3JlcXVlc3RfcmVwbGljYXRpb24nKSB7XG4gICAgICBwYXBlcnMucHVzaCh7XG4gICAgICAgIGlkOiBiYXNlSWQsXG4gICAgICAgIGhlYWRsaW5lOiBgUHJvbWlzaW5nIFRyaWFsOiAke3RvcGljfWAsXG4gICAgICAgIGF1dGhvcnM6ICdSZWdpb25hbCBVbml2ZXJzaXR5IFRlYW0nLFxuICAgICAgICBzZWN0aW9uOiAnQXBwbGllZCBTY2llbmNlJyxcbiAgICAgICAgc3VtbWFyeTogJ1ByZS1yZWdpc3RlcmVkIHdpdGggbiA9IDcyMCBhbmQgY2xlYW4gZGF0YSwgYXdhaXRpbmcgY29uZmlybWF0aW9uIGZyb20gYSBzZWNvbmQgbGFiLicsXG4gICAgICAgIHNhbXBsZVNpemU6IDcyMCxcbiAgICAgICAgc3RhdGlzdGljYWxQb3dlcjogOTAsXG4gICAgICAgIHBWYWx1ZTogMC4wMDUsXG4gICAgICAgIHByZVJlZ2lzdGVyZWQ6IHRydWUsXG4gICAgICAgIHZhcmlhYmxlc1Rlc3RlZDogMSxcbiAgICAgICAgdmFyaWFibGVDZWxsczogbWFrZVZhcnMoMSwgMCwgMC4wMDUsIFsnUHJpbWFyeSBNZXRyaWMnXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMCxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZXF1ZXN0X3JlcGxpY2F0aW9uJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdTdHJvbmcgc2luZ2xlLWxhYiBzdHVkeVx1MjAxNHJlcXVlc3QgSW5kZXBlbmRlbnQgUmVwbGljYXRpb24hJyxcbiAgICAgICAgY29uc3VsdGFudEhpbnQ6ICdTb2xpZCBzYW1wbGUgYW5kIHByZS1yZWdpc3RlcmVkLCBqdXN0IG5lZWRzIGEgc2Vjb25kIGluZGVwZW5kZW50IGxhYi4nLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBhcGVycy5wdXNoKHtcbiAgICAgICAgaWQ6IGJhc2VJZCxcbiAgICAgICAgaGVhZGxpbmU6IGBFeHBsb3JhdG9yeSBTdHVkeTogJHt0b3BpY31gLFxuICAgICAgICBhdXRob3JzOiAnQ2l2aWMgTGVhcm5pbmcgQ29sbGVjdGl2ZScsXG4gICAgICAgIHNlY3Rpb246ICdFeHBsb3JhdG9yeSBTY2llbmNlJyxcbiAgICAgICAgc3VtbWFyeTogJ0hlYWx0aHkgc2FtcGxlIChuID0gNDgwKSBhbmQgaG9uZXN0IHJlcG9ydGluZywgYnV0IG5vdCBwcmUtcmVnaXN0ZXJlZCB5ZXQuJyxcbiAgICAgICAgc2FtcGxlU2l6ZTogNDgwLFxuICAgICAgICBzdGF0aXN0aWNhbFBvd2VyOiA4NSxcbiAgICAgICAgcFZhbHVlOiAwLjAwOCxcbiAgICAgICAgcHJlUmVnaXN0ZXJlZDogZmFsc2UsXG4gICAgICAgIHZhcmlhYmxlc1Rlc3RlZDogMixcbiAgICAgICAgdmFyaWFibGVDZWxsczogbWFrZVZhcnMoMiwgMCwgMC4wMDgsIFsnUHJpbWFyeScsICdTZWNvbmRhcnknXSksXG4gICAgICAgIGhpZGRlbk5lZ2F0aXZlVHJpYWxzOiAwLFxuICAgICAgICByZXBsaWNhdGVkTGFiczogMSxcbiAgICAgICAgY29ycmVjdFZlcmRpY3Q6ICdyZXF1ZXN0X3ByZXJlZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnR29vZCBzYW1wbGUgYW5kIGNsZWFuIGRhdGEsIGp1c3QgbWlzc2luZyBQcmUtUmVnaXN0cmF0aW9uLiBSZXF1ZXN0IFByZS1SZWdpc3RyYXRpb24hJyxcbiAgICAgICAgY29uc3VsdGFudEhpbnQ6ICdPbmx5IFByZS1SZWdpc3RyYXRpb24gaXMgbWlzc2luZ1x1MjAxNGFzayB0aGVtIHRvIHByZS1yZWdpc3RlciBhIGNvbmZpcm1hdG9yeSB0ZXN0LicsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGRheSxcbiAgICB0aXRsZTogYERheSAke2RheX06IEVuZGxlc3MgRWRpdG9yaWFsIFNoaWZ0YCxcbiAgICBzdWJ0aXRsZTogJ0hpZ2gtc3BlZWQgbWV0YS1zY2llbmNlIGF1ZGl0aW5nIHVuZGVyIGxpdmUgcHJlc3MgcHJlc3N1cmUuJyxcbiAgICBwcmVzc3VyZSxcbiAgICBzZWNvbmRzUGVyUGFwZXIsXG4gICAgcGFwZXJzLFxuICB9O1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncGFwZXInXG4gIHwgJ3N0YW1wX2dvbGQnXG4gIHwgJ3N0YW1wX3JlamVjdCdcbiAgfCAnc3RhbXBfcmV2aXNlJ1xuICB8ICdzY2FubmVyJ1xuICB8ICdhbGVydCdcbiAgfCAnY2xpY2snXG4gIHwgJ2Vycm9yJ1xuICB8ICdmYW5mYXJlJztcblxuY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNjIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3JlcGxpY2F0aW9uX2Rlc2tfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMuYXVkaW9cbiAgICAgICAgLmxvYWQoe1xuICAgICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fZGVzay5tcDMnLFxuICAgICAgICAgIHBhcGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXBlci53YXYnLFxuICAgICAgICAgIHN0YW1wX2dvbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wX2dvbGQud2F2JyxcbiAgICAgICAgICBzdGFtcF9yZWplY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wX3JlamVjdC53YXYnLFxuICAgICAgICAgIHN0YW1wX3JldmlzZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhbXBfcmV2aXNlLndhdicsXG4gICAgICAgICAgc2Nhbm5lcjogJ2Fzc2V0cy9hdWRpby9zZnhfc2Nhbm5lci53YXYnLFxuICAgICAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxuICAgICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgICAgIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICAgICAgICAgIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhbmZhcmUud2F2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBHcmFjZWZ1bCBmYWxsYmFjayBpZiBhdWRpbyB1bmF2YWlsYWJsZSBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyB2b2x1bWU6IDAuNywgcmF0ZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZENvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIFNhdmVkUHJvZ3Jlc3MgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3JlcGxpY2F0aW9uX2Rlc2tfcHJvZ3Jlc3NfdjEnO1xuXG5jb25zdCBERUZBVUxUX1BST0dSRVNTOiBTYXZlZFByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIGhpZ2hlc3REYXk6IDEsXG4gIHNlZW5Db25jZXB0czogW10sXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8U2F2ZWRQcm9ncmVzcz4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlZFByb2dyZXNzPj4oU1RPUkFHRV9LRVksIERFRkFVTFRfUFJPR1JFU1MpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfUFJPR1JFU1MsIHNlZW5Db25jZXB0czogW10gfTtcbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBOdW1iZXIocmF3LmhpZ2hTY29yZSkgOiAwLFxuICAgIGJlc3RTdHJlYWs6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFN0cmVhaykgPyBOdW1iZXIocmF3LmJlc3RTdHJlYWspIDogMCxcbiAgICBoaWdoZXN0RGF5OiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hlc3REYXkpID8gTWF0aC5tYXgoMSwgTnVtYmVyKHJhdy5oaWdoZXN0RGF5KSkgOiAxLFxuICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyYXcuc2VlbkNvbmNlcHRzKSA/IChyYXcuc2VlbkNvbmNlcHRzIGFzIENvbmNlcHRJZFtdKSA6IFtdLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFByb2dyZXNzKHByb2dyZXNzOiBTYXZlZFByb2dyZXNzKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgcHJvZ3Jlc3MpO1xufVxuIiwgImltcG9ydCB7IENPTkNFUFRTLCBDT05DRVBUX09SREVSIH0gZnJvbSAnLi4vZGF0YS9jb25jZXB0cyc7XG5pbXBvcnQgeyBidWlsZERheUNvbmZpZywgdHlwZSBEYXlDb25maWcgfSBmcm9tICcuLi9kYXRhL3BhcGVycyc7XG5pbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgZGVza0V2ZW50cyB9IGZyb20gJy4uL3N5c3RlbXMvZXZlbnRzJztcbmltcG9ydCB7IGxvYWRQcm9ncmVzcywgcGVyc2lzdFByb2dyZXNzIH0gZnJvbSAnLi4vc3lzdGVtcy9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHtcbiAgQ29uY2VwdElkLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGFwZXJTdWJtaXNzaW9uLFxuICBTYXZlZFByb2dyZXNzLFxuICBWZXJkaWN0SWQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgVkVSRElDVF9MQUJFTFM6IFJlY29yZDxWZXJkaWN0SWQsIHN0cmluZz4gPSB7XG4gIGdvbGRfc2VhbDogJ0F3YXJkIFJlcGxpY2F0ZWQgR29sZCBTZWFsJyxcbiAgcmVqZWN0X3BoYWNraW5nOiAnRmxhZzogUC1IYWNraW5nIC8gQ2hlcnJ5LVBpY2tpbmcnLFxuICByZWplY3RfZmlsZWRyYXdlcjogJ0ZsYWc6IEZpbGUgRHJhd2VyIEJpYXMnLFxuICByZWplY3RfdW5kZXJwb3dlcmVkOiAnRmxhZzogVW5kZXJwb3dlcmVkIFRpbnkgVHJpYWwnLFxuICByZXF1ZXN0X3JlcGxpY2F0aW9uOiAnUmVxdWVzdCBJbmRlcGVuZGVudCBSZXBsaWNhdGlvbicsXG4gIHJlcXVlc3RfcHJlcmVnOiAnUmVxdWVzdCBQcmUtUmVnaXN0cmF0aW9uJyxcbn07XG5cbmV4cG9ydCBjbGFzcyBEZXNrVUkge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdDtcbiAgcHJpdmF0ZSBwcm9ncmVzczogU2F2ZWRQcm9ncmVzcyA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogMCxcbiAgICBiZXN0U3RyZWFrOiAwLFxuICAgIGhpZ2hlc3REYXk6IDEsXG4gICAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgfTtcblxuICBwcml2YXRlIGN1cnJlbnREYXlDb25maWc6IERheUNvbmZpZyA9IGJ1aWxkRGF5Q29uZmlnKDEpO1xuICBwcml2YXRlIGN1cnJlbnRQYXBlcjogUGFwZXJTdWJtaXNzaW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgb3BlblN1Yk1lbnU6ICdub25lJyB8ICdyZWplY3QnIHwgJ3JldmlzZScgPSAnbm9uZSc7XG4gIHByaXZhdGUgY29uc3VsdGFudFJldmVhbGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kYWxCbG9ja2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGF3YWl0aW5nTmV4dFBhcGVyID0gZmFsc2U7XG4gIHByaXZhdGUga2V5ZG93bkhhbmRsZXI6IChlOiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHRpdGxlU2NyZWVuITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQmFyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJlc3N1cmVCYW5uZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcmVzc3VyZVRleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aW1lckZpbGwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aW1lckRpZ2l0cyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWFudXNjcmlwdENhcmQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhY3Rpb25Eb2NrITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3ViQWN0aW9ucyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENhcmQhOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3Rvcihyb290OiBIVE1MRWxlbWVudCkge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIGRheTogMSxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgY3JlZGliaWxpdHk6IDAsXG4gICAgICBpbnRlZ3JpdHk6IDEwMCxcbiAgICAgIG1heEludGVncml0eTogMTAwLFxuICAgICAgc3RyZWFrOiAwLFxuICAgICAgYmVzdFN0cmVhazogMCxcbiAgICAgIHBhcGVySW5kZXg6IDAsXG4gICAgICBwYXBlcnNJbkRheTogNCxcbiAgICAgIGN1cnJlbnRQYXBlcklkOiBudWxsLFxuICAgICAgY3VycmVudFBvd2VyOiA1MCxcbiAgICAgIHByZXNzdXJlRXZlbnQ6ICdub25lJyxcbiAgICAgIHRpbWVyUmVtYWluaW5nOiAwLFxuICAgICAgdGltZXJNYXg6IDAsXG4gICAgICB1cGdyYWRlczoge1xuICAgICAgICBzY2FubmVyTGV2ZWw6IDAsXG4gICAgICAgIGNvbnN1bHRhbnRNYXg6IDEsXG4gICAgICAgIGNvbnN1bHRhbnRDaGFyZ2VzOiAxLFxuICAgICAgfSxcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiB0cnVlLFxuICAgICAgbXV0ZWQ6IHNvdW5kLmlzTXV0ZWQoKSxcbiAgICAgIHBhdXNlZDogZmFsc2UsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgYXVkaXRlZENvdW50OiAwLFxuICAgICAgICBjb3JyZWN0Q291bnQ6IDAsXG4gICAgICB9LFxuICAgIH07XG5cbiAgICB0aGlzLmJ1aWxkRE9NKCk7XG4gICAgdGhpcy5rZXlkb3duSGFuZGxlciA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB0aGlzLmhhbmRsZUtleWRvd24oZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleWRvd25IYW5kbGVyKTtcblxuICAgIGxvYWRQcm9ncmVzcygpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICB0aGlzLnByb2dyZXNzID0gc2F2ZWQ7XG4gICAgICB0aGlzLnN0YXRlLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnN0YXRlLmJlc3RTdHJlYWssIHNhdmVkLmJlc3RTdHJlYWspO1xuICAgICAgdGhpcy51cGRhdGVUaXRsZUhpZ2hTY29yZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4gdGhpcy5zdGF0ZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSBwYXVzZWQ7XG4gIH1cblxuICBwdWJsaWMgdGljayhkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHxcbiAgICAgIHRoaXMuc3RhdGUucGF1c2VkIHx8XG4gICAgICB0aGlzLm1vZGFsQmxvY2tpbmcgfHxcbiAgICAgIHRoaXMuYXdhaXRpbmdOZXh0UGFwZXJcbiAgICApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdGUudGltZXJNYXggPiAwICYmIHRoaXMuc3RhdGUudGltZXJSZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLnN0YXRlLnRpbWVyUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS50aW1lclJlbWFpbmluZyAtIGR0U2Vjb25kcyk7XG4gICAgICB0aGlzLnVwZGF0ZVRpbWVyVUkoKTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnRpbWVyUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5oYW5kbGVUaW1lb3V0KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZShza2lwVHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc291bmQucGxheSgncGFwZXInKTtcblxuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUuZGF5ID0gMTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0YXRlLmNyZWRpYmlsaXR5ID0gMDtcbiAgICB0aGlzLnN0YXRlLmludGVncml0eSA9IDEwMDtcbiAgICB0aGlzLnN0YXRlLnN0cmVhayA9IDA7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSA9ICFza2lwVHV0b3JpYWw7XG4gICAgdGhpcy5zdGF0ZS51cGdyYWRlcyA9IHtcbiAgICAgIHNjYW5uZXJMZXZlbDogMCxcbiAgICAgIGNvbnN1bHRhbnRNYXg6IDEsXG4gICAgICBjb25zdWx0YW50Q2hhcmdlczogMSxcbiAgICB9O1xuICAgIHRoaXMuc3RhdGUucGxheWVyID0geyBhdWRpdGVkQ291bnQ6IDAsIGNvcnJlY3RDb3VudDogMCB9O1xuXG4gICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5hY3Rpb25Eb2NrLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmxvYWREYXkoMSk7XG4gIH1cblxuICBwdWJsaWMgc3VibWl0VmVyZGljdCh2ZXJkaWN0OiBWZXJkaWN0SWQpOiB2b2lkIHtcbiAgICBpZiAoXG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8XG4gICAgICAhdGhpcy5jdXJyZW50UGFwZXIgfHxcbiAgICAgIHRoaXMuYXdhaXRpbmdOZXh0UGFwZXIgfHxcbiAgICAgIHRoaXMubW9kYWxCbG9ja2luZ1xuICAgICkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5vcGVuU3ViTWVudSA9ICdub25lJztcbiAgICB0aGlzLnJlbmRlclN1YkFjdGlvbnMoKTtcblxuICAgIGNvbnN0IHBhcGVyID0gdGhpcy5jdXJyZW50UGFwZXI7XG4gICAgY29uc3QgY29ycmVjdCA9IHZlcmRpY3QgPT09IHBhcGVyLmNvcnJlY3RWZXJkaWN0O1xuICAgIHRoaXMuc3RhdGUucGxheWVyLmF1ZGl0ZWRDb3VudCArPSAxO1xuICAgIHRoaXMuYXdhaXRpbmdOZXh0UGFwZXIgPSB0cnVlO1xuXG4gICAgZGVza0V2ZW50cy5lbWl0KCd2ZXJkaWN0OnN0YW1wZWQnLCB7IHZlcmRpY3QsIGNvcnJlY3QgfSk7XG5cbiAgICBpZiAoY29ycmVjdCkge1xuICAgICAgdGhpcy5zdGF0ZS5wbGF5ZXIuY29ycmVjdENvdW50ICs9IDE7XG4gICAgICB0aGlzLnN0YXRlLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zdGF0ZS5iZXN0U3RyZWFrLCB0aGlzLnN0YXRlLnN0cmVhayk7XG4gICAgICBjb25zdCBzdHJlYWtCb251cyA9IE1hdGgubWluKDQsIHRoaXMuc3RhdGUuc3RyZWFrIC0gMSkgKiAxNTtcbiAgICAgIGNvbnN0IHNwZWVkQm9udXMgPVxuICAgICAgICB0aGlzLnN0YXRlLnRpbWVyTWF4ID4gMFxuICAgICAgICAgID8gTWF0aC5yb3VuZCgodGhpcy5zdGF0ZS50aW1lclJlbWFpbmluZyAvIHRoaXMuc3RhdGUudGltZXJNYXgpICogMzUpXG4gICAgICAgICAgOiAwO1xuICAgICAgY29uc3QgZWFybmVkID0gMTAwICsgc3RyZWFrQm9udXMgKyBzcGVlZEJvbnVzO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBlYXJuZWQ7XG4gICAgICB0aGlzLnN0YXRlLmNyZWRpYmlsaXR5ICs9IDQ1ICsgTWF0aC5taW4oMzAsICh0aGlzLnN0YXRlLnN0cmVhayAtIDEpICogMTApO1xuXG4gICAgICBpZiAodmVyZGljdCA9PT0gJ2dvbGRfc2VhbCcpIHtcbiAgICAgICAgc291bmQucGxheSgnc3RhbXBfZ29sZCcpO1xuICAgICAgfSBlbHNlIGlmICh2ZXJkaWN0LnN0YXJ0c1dpdGgoJ3JlamVjdCcpKSB7XG4gICAgICAgIHNvdW5kLnBsYXkoJ3N0YW1wX3JlamVjdCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQucGxheSgnc3RhbXBfcmV2aXNlJyk7XG4gICAgICB9XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcblxuICAgICAgdGhpcy5zaG93RmVlZGJhY2tNb2RhbCh0cnVlLCBlYXJuZWQsIHBhcGVyLCB2ZXJkaWN0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5zdGF0ZS5pbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmludGVncml0eSAtIDI1KTtcbiAgICAgIHNvdW5kLnBsYXkoJ2Vycm9yJyk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyMCwgMzAsIDIwXSk7XG5cbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrTW9kYWwoZmFsc2UsIDAsIHBhcGVyLCB2ZXJkaWN0KTtcbiAgICB9XG5cbiAgICB0aGlzLnNhdmVMaWZldGltZVN0YXRzKCk7XG4gICAgdGhpcy5yZW5kZXJIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVGltZW91dCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudFBhcGVyIHx8IHRoaXMuYXdhaXRpbmdOZXh0UGFwZXIpIHJldHVybjtcbiAgICB0aGlzLmF3YWl0aW5nTmV4dFBhcGVyID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLnBsYXllci5hdWRpdGVkQ291bnQgKz0gMTtcbiAgICB0aGlzLnN0YXRlLnN0cmVhayA9IDA7XG4gICAgdGhpcy5zdGF0ZS5pbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmludGVncml0eSAtIDIwKTtcbiAgICBzb3VuZC5wbGF5KCdlcnJvcicpO1xuICAgIHRoaXMucmVuZGVySFVEKCk7XG5cbiAgICB0aGlzLnNob3dNb2RhbChcbiAgICAgIGBcbiAgICAgIDxkaXY+PHNwYW4gY2xhc3M9XCJmZWVkYmFjay1iYWRnZSB3cm9uZ1wiPkRlYWRsaW5lIE1pc3NlZCE8L3NwYW4+PC9kaXY+XG4gICAgICA8aDMgc3R5bGU9XCJtYXJnaW46MDtmb250LXNpemU6MjFweDtjb2xvcjojMTIxYTI2O1wiPlByZXNzIERlYWRsaW5lIEV4cGlyZWQ8L2gzPlxuICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MDtmb250LXNpemU6MTVweDtsaW5lLWhlaWdodDoxLjQ1O1wiPlxuICAgICAgICBUaGUgcGFwZXIgd2VudCB0byBwcmVzcyB3aXRob3V0IHlvdXIgYXVkaXQsIGNvc3RpbmcgPHN0cm9uZz4tMjAgSm91cm5hbCBJbnRlZ3JpdHk8L3N0cm9uZz4uXG4gICAgICA8L3A+XG4gICAgICA8cCBzdHlsZT1cIm1hcmdpbjowO2ZvbnQtc2l6ZToxNC41cHg7bGluZS1oZWlnaHQ6MS40O2JhY2tncm91bmQ6I2Y0ZWJkNDtwYWRkaW5nOjEwcHg7Ym9yZGVyLXJhZGl1czo4cHg7XCI+XG4gICAgICAgIDxzdHJvbmc+Q29ycmVjdCBFZGl0b3JpYWwgQ2FsbDo8L3N0cm9uZz4gJHtWRVJESUNUX0xBQkVMU1t0aGlzLmN1cnJlbnRQYXBlci5jb3JyZWN0VmVyZGljdF19PGJyLz5cbiAgICAgICAgJHt0aGlzLmN1cnJlbnRQYXBlci5leHBsYW5hdGlvbn1cbiAgICAgIDwvcD5cbiAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImJ0bi1uZXh0LXBhcGVyXCI+TmV4dCBQYXBlcjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICAgKCkgPT4ge1xuICAgICAgICBjb25zdCBidG4gPSB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjYnRuLW5leHQtcGFwZXInKTtcbiAgICAgICAgYnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZUFmdGVyUGFwZXIoKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGxvYWREYXkoZGF5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmRheSA9IGRheTtcbiAgICB0aGlzLmN1cnJlbnREYXlDb25maWcgPSBidWlsZERheUNvbmZpZyhkYXkpO1xuICAgIHRoaXMuc3RhdGUucGFwZXJJbmRleCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5wYXBlcnNJbkRheSA9IHRoaXMuY3VycmVudERheUNvbmZpZy5wYXBlcnMubGVuZ3RoO1xuICAgIHRoaXMuc3RhdGUucHJlc3N1cmVFdmVudCA9IHRoaXMuY3VycmVudERheUNvbmZpZy5wcmVzc3VyZTtcbiAgICB0aGlzLnN0YXRlLnVwZ3JhZGVzLmNvbnN1bHRhbnRDaGFyZ2VzID0gdGhpcy5zdGF0ZS51cGdyYWRlcy5jb25zdWx0YW50TWF4O1xuICAgIHRoaXMuYXdhaXRpbmdOZXh0UGFwZXIgPSBmYWxzZTtcblxuICAgIGRlc2tFdmVudHMuZW1pdCgncHJlc3N1cmU6Y2hhbmdlZCcsIHRoaXMuc3RhdGUucHJlc3N1cmVFdmVudCk7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5wcmVzc3VyZUV2ZW50ICE9PSAnbm9uZScpIHtcbiAgICAgIHNvdW5kLnBsYXkoJ2FsZXJ0Jyk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJQcmVzc3VyZUJhbm5lcigpO1xuICAgIHRoaXMubG9hZFBhcGVyKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkUGFwZXIoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhcGVyID0gdGhpcy5jdXJyZW50RGF5Q29uZmlnLnBhcGVyc1tpbmRleF07XG4gICAgaWYgKCFwYXBlcikge1xuICAgICAgdGhpcy5maW5pc2hEYXkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmN1cnJlbnRQYXBlciA9IHBhcGVyO1xuICAgIHRoaXMuc3RhdGUucGFwZXJJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuc3RhdGUuY3VycmVudFBhcGVySWQgPSBwYXBlci5pZDtcbiAgICB0aGlzLnN0YXRlLmN1cnJlbnRQb3dlciA9IHBhcGVyLnN0YXRpc3RpY2FsUG93ZXI7XG4gICAgdGhpcy5zdGF0ZS50aW1lck1heCA9IHRoaXMuY3VycmVudERheUNvbmZpZy5zZWNvbmRzUGVyUGFwZXI7XG4gICAgdGhpcy5zdGF0ZS50aW1lclJlbWFpbmluZyA9IHRoaXMuY3VycmVudERheUNvbmZpZy5zZWNvbmRzUGVyUGFwZXI7XG4gICAgdGhpcy5jb25zdWx0YW50UmV2ZWFsZWQgPSBmYWxzZTtcbiAgICB0aGlzLm9wZW5TdWJNZW51ID0gJ25vbmUnO1xuICAgIHRoaXMuYXdhaXRpbmdOZXh0UGFwZXIgPSBmYWxzZTtcblxuICAgIHNvdW5kLnBsYXkoJ3BhcGVyJyk7XG4gICAgaWYgKHRoaXMuc3RhdGUudXBncmFkZXMuc2Nhbm5lckxldmVsID4gMCkge1xuICAgICAgc291bmQucGxheSgnc2Nhbm5lcicsIDEuMDUpO1xuICAgIH1cblxuICAgIGRlc2tFdmVudHMuZW1pdCgncGFwZXI6bG9hZGVkJywgcGFwZXIsIHRoaXMuc3RhdGUudXBncmFkZXMuc2Nhbm5lckxldmVsKTtcbiAgICBkZXNrRXZlbnRzLmVtaXQoJ3Bvd2VyOnVwZGF0ZScsIHBhcGVyLnN0YXRpc3RpY2FsUG93ZXIpO1xuXG4gICAgdGhpcy5yZW5kZXJIVUQoKTtcbiAgICB0aGlzLnJlbmRlck1hbnVzY3JpcHQocGFwZXIpO1xuICAgIHRoaXMucmVuZGVyU3ViQWN0aW9ucygpO1xuICAgIHRoaXMudXBkYXRlVGltZXJVSSgpO1xuXG4gICAgLy8gQXV0by10cmlnZ2VyIHBsYWluLWxhbmd1YWdlIEstMTIgY29uY2VwdCBwb3B1cCBvbiBmaXJzdCBlbmNvdW50ZXJcbiAgICBpZiAocGFwZXIuaW50cm9Db25jZXB0ICYmICF0aGlzLmhhc1NlZW5Db25jZXB0KHBhcGVyLmludHJvQ29uY2VwdCkpIHtcbiAgICAgIHRoaXMubWFya0NvbmNlcHRTZWVuKHBhcGVyLmludHJvQ29uY2VwdCk7XG4gICAgICB0aGlzLnNob3dDb25jZXB0TW9kYWwocGFwZXIuaW50cm9Db25jZXB0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VBZnRlclBhcGVyKCk6IHZvaWQge1xuICAgIHRoaXMuYXdhaXRpbmdOZXh0UGFwZXIgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5zdGF0ZS5pbnRlZ3JpdHkgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgbmV4dElkeCA9IHRoaXMuc3RhdGUucGFwZXJJbmRleCArIDE7XG4gICAgaWYgKG5leHRJZHggPj0gdGhpcy5jdXJyZW50RGF5Q29uZmlnLnBhcGVycy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZmluaXNoRGF5KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubG9hZFBhcGVyKG5leHRJZHgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoRGF5KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2RheV9jb21wbGV0ZSc7XG4gICAgdGhpcy5jdXJyZW50UGFwZXIgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuY3VycmVudFBhcGVySWQgPSBudWxsO1xuICAgIHRoaXMubWFudXNjcmlwdENhcmQuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuYWN0aW9uRG9jay5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5wcmVzc3VyZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICBkZXNrRXZlbnRzLmVtaXQoJ3ByZXNzdXJlOmNoYW5nZWQnLCAnbm9uZScpO1xuICAgIGRlc2tFdmVudHMuZW1pdCgnZGF5OmNsZWFyZWQnLCB0aGlzLnN0YXRlLmRheSk7XG4gICAgc291bmQucGxheSgnZmFuZmFyZScpO1xuXG4gICAgdGhpcy5wcm9ncmVzcy5oaWdoZXN0RGF5ID0gTWF0aC5tYXgodGhpcy5wcm9ncmVzcy5oaWdoZXN0RGF5LCB0aGlzLnN0YXRlLmRheSArIDEpO1xuICAgIHRoaXMuc2F2ZUxpZmV0aW1lU3RhdHMoKTtcblxuICAgIHRoaXMuc2hvd1VwZ3JhZGVEZXNrTW9kYWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmN1cnJlbnRQYXBlciA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5jdXJyZW50UGFwZXJJZCA9IG51bGw7XG4gICAgdGhpcy5tYW51c2NyaXB0Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5hY3Rpb25Eb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLnByZXNzdXJlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIGRlc2tFdmVudHMuZW1pdCgncHJlc3N1cmU6Y2hhbmdlZCcsICdub25lJyk7XG5cbiAgICBjb25zdCBhY2MgPVxuICAgICAgdGhpcy5zdGF0ZS5wbGF5ZXIuYXVkaXRlZENvdW50ID4gMFxuICAgICAgICA/IE1hdGgucm91bmQoKHRoaXMuc3RhdGUucGxheWVyLmNvcnJlY3RDb3VudCAvIHRoaXMuc3RhdGUucGxheWVyLmF1ZGl0ZWRDb3VudCkgKiAxMDApXG4gICAgICAgIDogMDtcblxuICAgIHRoaXMuc2hvd01vZGFsKFxuICAgICAgYFxuICAgICAgPGRpdj48c3BhbiBjbGFzcz1cImZlZWRiYWNrLWJhZGdlIHdyb25nXCI+Sm91cm5hbCBTdXNwZW5kZWQ8L3NwYW4+PC9kaXY+XG4gICAgICA8aDIgc3R5bGU9XCJtYXJnaW46MDtmb250LXNpemU6MjZweDtjb2xvcjojMTIxYTI2O1wiPkVkaXRvcmlhbCBJbnRlZ3JpdHkgRGVwbGV0ZWQ8L2gyPlxuICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MDtmb250LXNpemU6MTVweDtsaW5lLWhlaWdodDoxLjQ1O1wiPlxuICAgICAgICBUb28gbWFueSBmbGF3ZWQgcGFwZXJzIHNsaXBwZWQgdGhyb3VnaFx1MjAxNG9yIHNvbGlkIHN0dWRpZXMgd2VyZSB3cm9uZ2x5IGJsb2NrZWRcdTIwMTRvbiBEYXkgJHt0aGlzLnN0YXRlLmRheX0uXG4gICAgICAgIEdvb2Qgc2NpZW5jZSB0YWtlcyBjYXJlZnVsIGV2aWRlbmNlIGNoZWNrcyFcbiAgICAgIDwvcD5cbiAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdCgzLDFmcik7Z2FwOjhweDt0ZXh0LWFsaWduOmNlbnRlcjtcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImV2LWJveFwiPjxzcGFuIGNsYXNzPVwiZXYtbGFiZWxcIj5TY29yZTwvc3Bhbj48c3BhbiBjbGFzcz1cImV2LXZhbCBtb25vXCI+JHt0aGlzLnN0YXRlLnNjb3JlfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImV2LWJveFwiPjxzcGFuIGNsYXNzPVwiZXYtbGFiZWxcIj5BY2N1cmFjeTwvc3Bhbj48c3BhbiBjbGFzcz1cImV2LXZhbCBtb25vXCI+JHthY2N9JTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImV2LWJveFwiPjxzcGFuIGNsYXNzPVwiZXYtbGFiZWxcIj5CZXN0IFN0cmVhazwvc3Bhbj48c3BhbiBjbGFzcz1cImV2LXZhbCBtb25vXCI+JHt0aGlzLnN0YXRlLmJlc3RTdHJlYWt9PC9zcGFuPjwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY3RhLXJvd1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImJ0bi1yZXN0YXJ0LWdhbWVcIj5QbGF5IEFnYWluPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIGAsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3IoJyNidG4tcmVzdGFydC1nYW1lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgICAgdGhpcy5zdGFydE5ld0dhbWUodHJ1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VXBncmFkZURlc2tNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0RGF5ID0gdGhpcy5zdGF0ZS5kYXkgKyAxO1xuICAgIGNvbnN0IHNjYW5Db3N0ID0gdGhpcy5zdGF0ZS51cGdyYWRlcy5zY2FubmVyTGV2ZWwgPT09IDAgPyAxMjAgOiAyMDA7XG4gICAgY29uc3QgY2FuQnV5U2NhbiA9XG4gICAgICB0aGlzLnN0YXRlLnVwZ3JhZGVzLnNjYW5uZXJMZXZlbCA8IDIgJiYgdGhpcy5zdGF0ZS5jcmVkaWJpbGl0eSA+PSBzY2FuQ29zdDtcbiAgICBjb25zdCBjb25zdWx0Q29zdCA9IDExMDtcbiAgICBjb25zdCBjYW5CdXlDb25zdWx0ID1cbiAgICAgIHRoaXMuc3RhdGUudXBncmFkZXMuY29uc3VsdGFudE1heCA8IDMgJiYgdGhpcy5zdGF0ZS5jcmVkaWJpbGl0eSA+PSBjb25zdWx0Q29zdDtcbiAgICBjb25zdCBoZWFsQ29zdCA9IDgwO1xuICAgIGNvbnN0IGNhbkhlYWwgPSB0aGlzLnN0YXRlLmludGVncml0eSA8IHRoaXMuc3RhdGUubWF4SW50ZWdyaXR5ICYmIHRoaXMuc3RhdGUuY3JlZGliaWxpdHkgPj0gaGVhbENvc3Q7XG5cbiAgICBjb25zdCB2aWN0b3J5Tm90ZSA9XG4gICAgICB0aGlzLnN0YXRlLmRheSA9PT0gNVxuICAgICAgICA/IGA8ZGl2IHN0eWxlPVwiYmFja2dyb3VuZDojZDVmNWVjO2JvcmRlcjoxLjVweCBzb2xpZCAjMWZhODhhO2JvcmRlci1yYWRpdXM6OHB4O3BhZGRpbmc6MTBweDtmb250LXNpemU6MTQuNXB4O2NvbG9yOiMwZTVjNGE7XCI+XG4gICAgICAgICAgICAgPHN0cm9uZz5DaGllZiBFZGl0b3IgUHJvbW90aW9uIEVhcm5lZCE8L3N0cm9uZz4gWW91IGNvbXBsZXRlZCBhbGwgNSBDYW1wYWlnbiBEYXlzLiBDb250aW51ZSBpbnRvIEVuZGxlc3MgU2hpZnRzIHRvIGNoYXNlIGEgbmV3IGhpZ2ggc2NvcmUhXG4gICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgOiAnJztcblxuICAgIHRoaXMuc2hvd01vZGFsKFxuICAgICAgYFxuICAgICAgPGRpdj48c3BhbiBjbGFzcz1cImZlZWRiYWNrLWJhZGdlIGNvcnJlY3RcIj5EYXkgJHt0aGlzLnN0YXRlLmRheX0gQ29tcGxldGU8L3NwYW4+PC9kaXY+XG4gICAgICA8aDIgc3R5bGU9XCJtYXJnaW46MDtmb250LXNpemU6MjRweDtjb2xvcjojMTIxYTI2O1wiPkVkaXRvcmlhbCBVcGdyYWRlIERlc2s8L2gyPlxuICAgICAgJHt2aWN0b3J5Tm90ZX1cbiAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjA7Zm9udC1zaXplOjE0LjVweDtjb2xvcjojMzk0NjVhO1wiPlxuICAgICAgICBTcGVuZCA8c3Ryb25nPlJlc2VhcmNoIENyZWRpYmlsaXR5PC9zdHJvbmc+ICg8c3BhbiBjbGFzcz1cIm1vbm9cIiBzdHlsZT1cImNvbG9yOiNhMzZhMGM7XCI+JHt0aGlzLnN0YXRlLmNyZWRpYmlsaXR5fSBwdHM8L3NwYW4+KSB0byBlcXVpcCByZWFsLXdvcmxkIG1ldGEtc2NpZW5jZSB0b29scyBiZWZvcmUgRGF5ICR7bmV4dERheX0uXG4gICAgICA8L3A+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWl0ZW1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtaW5mb1wiPlxuICAgICAgICAgIDxoND5BdXRvbWF0ZWQgU3RhdGlzdGljYWwgU2Nhbm5lciAoTHYuJHt0aGlzLnN0YXRlLnVwZ3JhZGVzLnNjYW5uZXJMZXZlbH0vMik8L2g0PlxuICAgICAgICAgIDxwPiR7XG4gICAgICAgICAgICB0aGlzLnN0YXRlLnVwZ3JhZGVzLnNjYW5uZXJMZXZlbCA9PT0gMFxuICAgICAgICAgICAgICA/ICdBdXRvLWZsYWdzIHRpbnkgc2FtcGxlIHNpemVzIChuIDwgNDApIGFuZCBoaWdoIHZhcmlhYmxlIGNvdW50cy4nXG4gICAgICAgICAgICAgIDogdGhpcy5zdGF0ZS51cGdyYWRlcy5zY2FubmVyTGV2ZWwgPT09IDFcbiAgICAgICAgICAgICAgICA/ICdVcGdyYWRlIEx2LjI6IEFsc28gZmxhZ3MgRmlsZSBEcmF3ZXIgYW5vbWFsaWVzIGFuZCBtaXNzaW5nIFByZS1SZWdpc3RyYXRpb24uJ1xuICAgICAgICAgICAgICAgIDogJ0Z1bGx5IHVwZ3JhZGVkISBTd2VlcHMgZXZlcnkgaW5jb21pbmcgbWFudXNjcmlwdCBhdXRvbWF0aWNhbGx5LidcbiAgICAgICAgICB9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN1Yi1idG5cIiBpZD1cImJ0bi1idXktc2NhblwiICR7IWNhbkJ1eVNjYW4gPyAnZGlzYWJsZWQgc3R5bGU9XCJvcGFjaXR5OjAuNDU7Y3Vyc29yOm5vdC1hbGxvd2VkO1wiJyA6ICcnfT5cbiAgICAgICAgICAke3RoaXMuc3RhdGUudXBncmFkZXMuc2Nhbm5lckxldmVsID49IDIgPyAnTWF4ZWQnIDogYCR7c2NhbkNvc3R9IHB0c2B9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWl0ZW1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtaW5mb1wiPlxuICAgICAgICAgIDxoND5FeHBlcnQgQ29uc3VsdGFudCBCYWRnZSAoJHt0aGlzLnN0YXRlLnVwZ3JhZGVzLmNvbnN1bHRhbnRNYXh9LzMgcGVyIGRheSk8L2g0PlxuICAgICAgICAgIDxwPkFkZHMgKzEgZGFpbHkgcGVlci1yZXZpZXdlciBjYWxsb3V0IHRvIGluc3BlY3QgdHJpY2t5IHN1Ym1pc3Npb25zLjwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJzdWItYnRuXCIgaWQ9XCJidG4tYnV5LWNvbnN1bHRcIiAkeyFjYW5CdXlDb25zdWx0ID8gJ2Rpc2FibGVkIHN0eWxlPVwib3BhY2l0eTowLjQ1O2N1cnNvcjpub3QtYWxsb3dlZDtcIicgOiAnJ30+XG4gICAgICAgICAgJHt0aGlzLnN0YXRlLnVwZ3JhZGVzLmNvbnN1bHRhbnRNYXggPj0gMyA/ICdNYXhlZCcgOiBgJHtjb25zdWx0Q29zdH0gcHRzYH1cbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtaXRlbVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1pbmZvXCI+XG4gICAgICAgICAgPGg0PlBlZXIgQXVkaXQgUmVwYWlyICgrMjUgSW50ZWdyaXR5KTwvaDQ+XG4gICAgICAgICAgPHA+Q3VycmVudCBKb3VybmFsIEludGVncml0eTogPHN0cm9uZz4ke3RoaXMuc3RhdGUuaW50ZWdyaXR5fS8ke3RoaXMuc3RhdGUubWF4SW50ZWdyaXR5fTwvc3Ryb25nPjwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJzdWItYnRuXCIgaWQ9XCJidG4tYnV5LWhlYWxcIiAkeyFjYW5IZWFsID8gJ2Rpc2FibGVkIHN0eWxlPVwib3BhY2l0eTowLjQ1O2N1cnNvcjpub3QtYWxsb3dlZDtcIicgOiAnJ30+XG4gICAgICAgICAgJHt0aGlzLnN0YXRlLmludGVncml0eSA+PSB0aGlzLnN0YXRlLm1heEludGVncml0eSA/ICdGdWxsJyA6IGAke2hlYWxDb3N0fSBwdHNgfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpmbGV4LWVuZDttYXJnaW4tdG9wOjRweDtcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tc3RhcnQtbmV4dC1kYXlcIj5TdGFydCBEYXkgJHtuZXh0RGF5fTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjYnRuLWJ1eS1zY2FuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGlmICghY2FuQnV5U2NhbikgcmV0dXJuO1xuICAgICAgICAgIHRoaXMuc3RhdGUuY3JlZGliaWxpdHkgLT0gc2NhbkNvc3Q7XG4gICAgICAgICAgdGhpcy5zdGF0ZS51cGdyYWRlcy5zY2FubmVyTGV2ZWwgKz0gMTtcbiAgICAgICAgICBzb3VuZC5wbGF5KCdzY2FubmVyJyk7XG4gICAgICAgICAgZGVza0V2ZW50cy5lbWl0KCdzY2FubmVyOnB1bHNlJyk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJIVUQoKTtcbiAgICAgICAgICBpZiAoIXRoaXMuaGFzU2VlbkNvbmNlcHQoJ3NjYW5uZXJfdXBncmFkZScpKSB7XG4gICAgICAgICAgICB0aGlzLm1hcmtDb25jZXB0U2Vlbignc2Nhbm5lcl91cGdyYWRlJyk7XG4gICAgICAgICAgICB0aGlzLnNob3dDb25jZXB0TW9kYWwoJ3NjYW5uZXJfdXBncmFkZScsICgpID0+IHRoaXMuc2hvd1VwZ3JhZGVEZXNrTW9kYWwoKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuc2hvd1VwZ3JhZGVEZXNrTW9kYWwoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3IoJyNidG4tYnV5LWNvbnN1bHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKCFjYW5CdXlDb25zdWx0KSByZXR1cm47XG4gICAgICAgICAgdGhpcy5zdGF0ZS5jcmVkaWJpbGl0eSAtPSBjb25zdWx0Q29zdDtcbiAgICAgICAgICB0aGlzLnN0YXRlLnVwZ3JhZGVzLmNvbnN1bHRhbnRNYXggKz0gMTtcbiAgICAgICAgICBzb3VuZC5wbGF5KCdzdGFtcF9yZXZpc2UnKTtcbiAgICAgICAgICBkZXNrRXZlbnRzLmVtaXQoJ2NvbnN1bHRhbnQ6dXNlZCcpO1xuICAgICAgICAgIHRoaXMucmVuZGVySFVEKCk7XG4gICAgICAgICAgaWYgKCF0aGlzLmhhc1NlZW5Db25jZXB0KCdjb25zdWx0YW50X3VwZ3JhZGUnKSkge1xuICAgICAgICAgICAgdGhpcy5tYXJrQ29uY2VwdFNlZW4oJ2NvbnN1bHRhbnRfdXBncmFkZScpO1xuICAgICAgICAgICAgdGhpcy5zaG93Q29uY2VwdE1vZGFsKCdjb25zdWx0YW50X3VwZ3JhZGUnLCAoKSA9PiB0aGlzLnNob3dVcGdyYWRlRGVza01vZGFsKCkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnNob3dVcGdyYWRlRGVza01vZGFsKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjYnRuLWJ1eS1oZWFsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGlmICghY2FuSGVhbCkgcmV0dXJuO1xuICAgICAgICAgIHRoaXMuc3RhdGUuY3JlZGliaWxpdHkgLT0gaGVhbENvc3Q7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5pbnRlZ3JpdHkgPSBNYXRoLm1pbih0aGlzLnN0YXRlLm1heEludGVncml0eSwgdGhpcy5zdGF0ZS5pbnRlZ3JpdHkgKyAyNSk7XG4gICAgICAgICAgc291bmQucGxheSgnc3RhbXBfZ29sZCcpO1xuICAgICAgICAgIHRoaXMucmVuZGVySFVEKCk7XG4gICAgICAgICAgdGhpcy5zaG93VXBncmFkZURlc2tNb2RhbCgpO1xuICAgICAgICB9KTtcblxuICAgICAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjYnRuLXN0YXJ0LW5leHQtZGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgICAgdGhpcy5hY3Rpb25Eb2NrLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgICAgICB0aGlzLmxvYWREYXkobmV4dERheSk7XG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2tNb2RhbChcbiAgICBjb3JyZWN0OiBib29sZWFuLFxuICAgIGVhcm5lZDogbnVtYmVyLFxuICAgIHBhcGVyOiBQYXBlclN1Ym1pc3Npb24sXG4gICAgY2hvc2VuOiBWZXJkaWN0SWQsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJhZGdlID0gY29ycmVjdFxuICAgICAgPyBgPHNwYW4gY2xhc3M9XCJmZWVkYmFjay1iYWRnZSBjb3JyZWN0XCI+U3BvdC1PbiBBdWRpdCEgKyR7ZWFybmVkfSBTY29yZTwvc3Bhbj5gXG4gICAgICA6IGA8c3BhbiBjbGFzcz1cImZlZWRiYWNrLWJhZGdlIHdyb25nXCI+QXVkaXQgRmxhdyBNaXNzZWQgKC0yNSBJbnRlZ3JpdHkpPC9zcGFuPmA7XG5cbiAgICBjb25zdCBjaG9zZW5Ob3RlID0gY29ycmVjdFxuICAgICAgPyAnJ1xuICAgICAgOiBgPHAgc3R5bGU9XCJtYXJnaW46MDtmb250LXNpemU6MTRweDtjb2xvcjojN2EyMTFlO1wiPllvdSBjaG9zZTogPHN0cm9uZz4ke1ZFUkRJQ1RfTEFCRUxTW2Nob3Nlbl19PC9zdHJvbmc+PGJyLz5FeHBlY3RlZDogPHN0cm9uZz4ke1ZFUkRJQ1RfTEFCRUxTW3BhcGVyLmNvcnJlY3RWZXJkaWN0XX08L3N0cm9uZz48L3A+YDtcblxuICAgIHRoaXMuc2hvd01vZGFsKFxuICAgICAgYFxuICAgICAgPGRpdj4ke2JhZGdlfTwvZGl2PlxuICAgICAgPGgzIHN0eWxlPVwibWFyZ2luOjA7Zm9udC1zaXplOjIwcHg7Y29sb3I6IzEyMWEyNjtcIj4ke3BhcGVyLmhlYWRsaW5lfTwvaDM+XG4gICAgICAke2Nob3Nlbk5vdGV9XG4gICAgICA8cCBzdHlsZT1cIm1hcmdpbjowO2ZvbnQtc2l6ZToxNXB4O2xpbmUtaGVpZ2h0OjEuNDU7YmFja2dyb3VuZDojZjNlYWQ1O3BhZGRpbmc6MTFweCAxMnB4O2JvcmRlci1yYWRpdXM6OHB4O2JvcmRlci1sZWZ0OjRweCBzb2xpZCAke2NvcnJlY3QgPyAnIzFmYTg4YScgOiAnI2M4M2UzYid9O1wiPlxuICAgICAgICAke3BhcGVyLmV4cGxhbmF0aW9ufVxuICAgICAgPC9wPlxuICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7XCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLWNvbnRpbnVlLWF1ZGl0XCI+Q29udGludWU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgYCxcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvcignI2J0bi1jb250aW51ZS1hdWRpdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZUFmdGVyUGFwZXIoKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNob3dDb25jZXB0TW9kYWwoaWQ6IENvbmNlcHRJZCwgb25Eb25lPzogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSBDT05DRVBUU1tpZF07XG4gICAgdGhpcy5zaG93TW9kYWwoXG4gICAgICBgXG4gICAgICA8ZGl2PjxzcGFuIGNsYXNzPVwicGFwZXItdGFnXCI+JHtjLmJhZGdlfTwvc3Bhbj48L2Rpdj5cbiAgICAgIDxoMiBzdHlsZT1cIm1hcmdpbjowO2ZvbnQtc2l6ZToyM3B4O2NvbG9yOiMxMjFhMjY7XCI+JHtjLnRpdGxlfTwvaDI+XG4gICAgICA8cCBzdHlsZT1cIm1hcmdpbjowO2ZvbnQtc2l6ZToxNS41cHg7bGluZS1oZWlnaHQ6MS40NTtcIj4ke2MucGxhaW5TdW1tYXJ5fTwvcD5cbiAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjA7Zm9udC1zaXplOjE0LjVweDtsaW5lLWhlaWdodDoxLjQyO2NvbG9yOiMyYjNiNGU7YmFja2dyb3VuZDojZWVmNWYyO3BhZGRpbmc6MTBweCAxMnB4O2JvcmRlci1yYWRpdXM6OHB4O2JvcmRlci1sZWZ0OjRweCBzb2xpZCAjMWZhODhhO1wiPlxuICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgU2NpZW5jZTo8L3N0cm9uZz4gJHtjLnJlYWxXb3JsZExpbmt9XG4gICAgICA8L3A+XG4gICAgICA8cCBzdHlsZT1cIm1hcmdpbjowO2ZvbnQtc2l6ZToxNHB4O2xpbmUtaGVpZ2h0OjEuMzg7Y29sb3I6IzZlNDQwNjtiYWNrZ3JvdW5kOiNmZGYzZDc7cGFkZGluZzo5cHggMTJweDtib3JkZXItcmFkaXVzOjhweDtcIj5cbiAgICAgICAgPHN0cm9uZz5EZXNrIFRpcDo8L3N0cm9uZz4gJHtjLnRpcH1cbiAgICAgIDwvcD5cbiAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImJ0bi1nb3QtaXRcIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIGAsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3IoJyNidG4tZ290LWl0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgICAgb25Eb25lPy4oKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGaWVsZEd1aWRlTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbXMgPSBDT05DRVBUX09SREVSLm1hcCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IGMgPSBDT05DRVBUU1tpZF07XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXYtYm94XCIgc3R5bGU9XCJnYXA6NXB4O1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJldi1sYWJlbFwiPjxzcGFuPiR7Yy50aXRsZX08L3NwYW4+PHNwYW4gY2xhc3M9XCJwYXBlci10YWdcIj4ke2MuYmFkZ2V9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTMuNXB4O2xpbmUtaGVpZ2h0OjEuMzg7Y29sb3I6IzIzMzA0MjtcIj4ke2MucGxhaW5TdW1tYXJ5fTwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTIuNXB4O2NvbG9yOiM2YzQ1MGE7XCI+PHN0cm9uZz5UaXA6PC9zdHJvbmc+ICR7Yy50aXB9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMuc2hvd01vZGFsKFxuICAgICAgYFxuICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXI7XCI+XG4gICAgICAgIDxoMiBzdHlsZT1cIm1hcmdpbjowO2ZvbnQtc2l6ZToyMnB4O2NvbG9yOiMxMjFhMjY7XCI+TWV0YS1TY2llbmNlIEZpZWxkIEd1aWRlPC9oMj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN1Yi1idG5cIiBpZD1cImJ0bi1jbG9zZS1ndWlkZVwiPkNsb3NlPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7ZmxleC1kaXJlY3Rpb246Y29sdW1uO2dhcDo4cHg7XCI+JHtpdGVtc308L2Rpdj5cbiAgICAgIGAsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3IoJyNidG4tY2xvc2UtZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRE9NKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgaGludENvcHkgPSBpc1RvdWNoXG4gICAgICA/ICdUYXAgYSBwYXBlclx1MjAxOXMgZXZpZGVuY2UgdGlsZXMgYW5kIHByZXNzIGEgc3RhbXAgYmVsb3cuJ1xuICAgICAgOiAnQ2xpY2sgc3RhbXBzIGJlbG93IG9yIHByZXNzIGtleXMgWzFdIEdvbGQgU2VhbCwgWzJdIFJlamVjdCwgWzNdIFJlcXVlc3QuJztcblxuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8IS0tIFRvcCBIVUQgLS0+XG4gICAgICA8ZGl2IGNsYXNzPVwiaHVkLWJhciBwb2ludGVyLWF1dG9cIiBpZD1cImh1ZC1iYXJcIiBzdHlsZT1cIm9wYWNpdHk6MDtcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtbGFiZWxcIj5EYXk8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC12YWx1ZVwiIGlkPVwiaHVkLWRheVwiPjE8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1waWxsXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1sYWJlbFwiPlF1ZXVlPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtdmFsdWVcIiBpZD1cImh1ZC1xdWV1ZVwiPjEvNDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBpbGxcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWxhYmVsXCI+SW50ZWdyaXR5PC9zcGFuPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImludGVncml0eS1iYXJcIj48ZGl2IGNsYXNzPVwiaW50ZWdyaXR5LWZpbGxcIiBpZD1cImh1ZC1pbnRlZ3JpdHktZmlsbFwiIHN0eWxlPVwid2lkdGg6MTAwJTtcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXZhbHVlXCIgaWQ9XCJodWQtaW50ZWdyaXR5LXZhbFwiPjEwMDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBpbGxcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWxhYmVsXCI+U3RyZWFrPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtdmFsdWVcIiBpZD1cImh1ZC1zdHJlYWtcIj4wPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtbGFiZWxcIj5TY29yZTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXZhbHVlXCIgaWQ9XCJodWQtc2NvcmVcIj4wPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cFwiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuXCIgaWQ9XCJidG4tZmllbGQtZ3VpZGVcIiB0aXRsZT1cIlBsYWluLUxhbmd1YWdlIFNjaWVuY2UgR3VpZGVcIj5HdWlkZTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuXCIgaWQ9XCJidG4tbXV0ZVwiIHRpdGxlPVwiVG9nZ2xlIFNvdW5kXCI+JHt0aGlzLnN0YXRlLm11dGVkID8gJ011dGVkJyA6ICdBdWRpbyd9PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDwhLS0gRHluYW1pYyBQcmVzc3VyZSBFdmVudCBCYW5uZXIgLS0+XG4gICAgICA8ZGl2IGNsYXNzPVwicHJlc3N1cmUtYmFubmVyIHBvaW50ZXItYXV0b1wiIGlkPVwicHJlc3N1cmUtYmFubmVyXCI+XG4gICAgICAgIDxzcGFuIGlkPVwicHJlc3N1cmUtdGV4dFwiIHN0eWxlPVwiZm9udC13ZWlnaHQ6NzAwO2ZvbnQtc2l6ZToxNHB4O1wiPjwvc3Bhbj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjhweDtcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGltZXItdHJhY2tcIj48ZGl2IGNsYXNzPVwidGltZXItZmlsbFwiIGlkPVwidGltZXItZmlsbFwiIHN0eWxlPVwid2lkdGg6MTAwJTtcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vbm9cIiBpZD1cInRpbWVyLWRpZ2l0c1wiIHN0eWxlPVwiZm9udC1zaXplOjEzcHg7bWluLXdpZHRoOjM0cHg7XCI+MzBzPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8IS0tIENlbnRlciBEZXNrIFdvcmtzcGFjZSAtLT5cbiAgICAgIDxkaXYgY2xhc3M9XCJ3b3Jrc3BhY2Utd3JhcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWFudXNjcmlwdC1jYXJkIHBvaW50ZXItYXV0b1wiIGlkPVwibWFudXNjcmlwdC1jYXJkXCI+PC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBCb3R0b20gRWRpdG9yaWFsIFN0YW1wIERvY2sgLS0+XG4gICAgICA8ZGl2IGNsYXNzPVwiYWN0aW9uLWRvY2sgcG9pbnRlci1hdXRvXCIgaWQ9XCJhY3Rpb24tZG9ja1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtYmFubmVyXCIgaWQ9XCJ0dXRvcmlhbC1iYW5uZXJcIj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1Yi1hY3Rpb25zXCIgaWQ9XCJzdWItYWN0aW9uc1wiPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWFpbi1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInZlcmRpY3QtYnRuIGdvbGRcIiBpZD1cImJ0bi12ZXJkaWN0LWdvbGRcIj5cdTI2MDUgR29sZCBTZWFsPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInZlcmRpY3QtYnRuIHJlamVjdFwiIGlkPVwiYnRuLXZlcmRpY3QtcmVqZWN0XCI+XHUyNzE1IEZsYWcgLyBSZWplY3Q8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidmVyZGljdC1idG4gcmV2aXNlXCIgaWQ9XCJidG4tdmVyZGljdC1yZXZpc2VcIj5cdTIxQkIgUmVxdWVzdCBBY3Rpb248L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBUaXRsZSBPdmVybGF5IChPdmVyIExpdmUgRGVzayBDYW52YXMpIC0tPlxuICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXNjcmVlblwiIGlkPVwidGl0bGUtc2NyZWVuXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1wbGFxdWVcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUta2lja2VyXCI+TWV0YS1TY2llbmNlIEVkaXRvcmlhbCBBdWRpdDwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLW1haW5cIj5UaGUgUmVwbGljYXRpb24gRGVzazwvaDE+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJcIj5cbiAgICAgICAgICAgIEF1ZGl0IGluY29taW5nIHJlc2VhcmNoIGhlYWRsaW5lcyEgQ2F0Y2ggcC1oYWNrZWQgY2hlcnJ5LXBpY2tpbmcsIGhpZGRlbiBmaWxlIGRyYXdlcnMsXG4gICAgICAgICAgICBhbmQgdGlueSB0cmlhbHMgYmVmb3JlIGF3YXJkaW5nIHRoZSA8c3Ryb25nPlJlcGxpY2F0ZWQgR29sZCBTZWFsPC9zdHJvbmc+LlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEzLjVweDtjb2xvcjojYjhjN2Q5O1wiPiR7aGludENvcHl9PC9kaXY+XG4gICAgICAgICAgPGRpdiBpZD1cInRpdGxlLWhpZ2hzY29yZVwiIGNsYXNzPVwibW9ub1wiIHN0eWxlPVwiZm9udC1zaXplOjEzcHg7Y29sb3I6I2Y0Yzg1YjtkaXNwbGF5Om5vbmU7XCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImN0YS1yb3dcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLXN0YXJ0LXBsYXlcIj5TdGFydCBFZGl0aW5nPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWN0YVwiIGlkPVwiYnRuLXNraXAtdHV0b3JpYWxcIj5Ta2lwIFR1dG9yaWFsPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDwhLS0gU2hhcmVkIE1vZGFsIEJhY2tkcm9wIC0tPlxuICAgICAgPGRpdiBjbGFzcz1cIm92ZXJsYXktYmFja2Ryb3BcIiBpZD1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCIgaWQ9XCJtb2RhbC1jYXJkXCI+PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy50aXRsZVNjcmVlbiA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjdGl0bGUtc2NyZWVuJykhO1xuICAgIHRoaXMuaHVkQmFyID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtYmFyJykhO1xuICAgIHRoaXMucHJlc3N1cmVCYW5uZXIgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3ByZXNzdXJlLWJhbm5lcicpITtcbiAgICB0aGlzLnByZXNzdXJlVGV4dCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjcHJlc3N1cmUtdGV4dCcpITtcbiAgICB0aGlzLnRpbWVyRmlsbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjdGltZXItZmlsbCcpITtcbiAgICB0aGlzLnRpbWVyRGlnaXRzID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0aW1lci1kaWdpdHMnKSE7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lciA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjdHV0b3JpYWwtYmFubmVyJykhO1xuICAgIHRoaXMubWFudXNjcmlwdENhcmQgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI21hbnVzY3JpcHQtY2FyZCcpITtcbiAgICB0aGlzLmFjdGlvbkRvY2sgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2FjdGlvbi1kb2NrJykhO1xuICAgIHRoaXMuc3ViQWN0aW9ucyA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc3ViLWFjdGlvbnMnKSE7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC1iYWNrZHJvcCcpITtcbiAgICB0aGlzLm1vZGFsQ2FyZCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjbW9kYWwtY2FyZCcpITtcblxuICAgIC8vIEJpbmQgc3RhdGljIGNvbnRyb2xzXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3RhcnQtcGxheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKGZhbHNlKTtcbiAgICB9KTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1za2lwLXR1dG9yaWFsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydE5ld0dhbWUodHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tZmllbGQtZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2hvd0ZpZWxkR3VpZGVNb2RhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGF0ZS5tdXRlZCA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUnKTtcbiAgICAgIGlmIChidG4pIGJ0bi50ZXh0Q29udGVudCA9IHRoaXMuc3RhdGUubXV0ZWQgPyAnTXV0ZWQnIDogJ0F1ZGlvJztcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXZlcmRpY3QtZ29sZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3VibWl0VmVyZGljdCgnZ29sZF9zZWFsJyk7XG4gICAgfSk7XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tdmVyZGljdC1yZWplY3QnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlblN1Yk1lbnUgPSB0aGlzLm9wZW5TdWJNZW51ID09PSAncmVqZWN0JyA/ICdub25lJyA6ICdyZWplY3QnO1xuICAgICAgdGhpcy5yZW5kZXJTdWJBY3Rpb25zKCk7XG4gICAgfSk7XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tdmVyZGljdC1yZXZpc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlblN1Yk1lbnUgPSB0aGlzLm9wZW5TdWJNZW51ID09PSAncmV2aXNlJyA/ICdub25lJyA6ICdyZXZpc2UnO1xuICAgICAgdGhpcy5yZW5kZXJTdWJBY3Rpb25zKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhVRCgpOiB2b2lkIHtcbiAgICBjb25zdCBkYXlFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaHVkLWRheScpO1xuICAgIGNvbnN0IHF1ZXVlRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1xdWV1ZScpO1xuICAgIGNvbnN0IGludEZpbGwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1pbnRlZ3JpdHktZmlsbCcpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBjb25zdCBpbnRWYWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1pbnRlZ3JpdHktdmFsJyk7XG4gICAgY29uc3Qgc3RyZWFrRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1zdHJlYWsnKTtcbiAgICBjb25zdCBzY29yZUVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtc2NvcmUnKTtcblxuICAgIGlmIChkYXlFbCkgZGF5RWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGF0ZS5kYXkpO1xuICAgIGlmIChxdWV1ZUVsKSBxdWV1ZUVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5zdGF0ZS5wYXBlckluZGV4ICsgMX0vJHt0aGlzLnN0YXRlLnBhcGVyc0luRGF5fWA7XG4gICAgaWYgKGludFZhbCkgaW50VmFsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc3RhdGUuaW50ZWdyaXR5KTtcbiAgICBpZiAoaW50RmlsbCkge1xuICAgICAgaW50RmlsbC5zdHlsZS53aWR0aCA9IGAke3RoaXMuc3RhdGUuaW50ZWdyaXR5fSVgO1xuICAgICAgaW50RmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgICAgdGhpcy5zdGF0ZS5pbnRlZ3JpdHkgPj0gNjBcbiAgICAgICAgICA/ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMxZmE4OGEsICMzOGUyYmUpJ1xuICAgICAgICAgIDogdGhpcy5zdGF0ZS5pbnRlZ3JpdHkgPj0gMzBcbiAgICAgICAgICAgID8gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2RmOGIyOCwgI2Y0Yzg1YiknXG4gICAgICAgICAgICA6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNiNDJiMjgsICNlODU1NGYpJztcbiAgICB9XG4gICAgaWYgKHN0cmVha0VsKSBzdHJlYWtFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RhdGUuc3RyZWFrfXhgO1xuICAgIGlmIChzY29yZUVsKSBzY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc3RhdGUuc2NvcmUpO1xuXG4gICAgY29uc3QgY29uc3VsdEJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWFzay1jb25zdWx0YW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChjb25zdWx0QnRuKSB7XG4gICAgICBjb25zdWx0QnRuLnRleHRDb250ZW50ID0gYEhpbnQgKCR7dGhpcy5zdGF0ZS51cGdyYWRlcy5jb25zdWx0YW50Q2hhcmdlc30pYDtcbiAgICAgIGNvbnN1bHRCdG4uZGlzYWJsZWQgPVxuICAgICAgICB0aGlzLnN0YXRlLnVwZ3JhZGVzLmNvbnN1bHRhbnRDaGFyZ2VzIDw9IDAgfHwgdGhpcy5jb25zdWx0YW50UmV2ZWFsZWQgfHwgIXRoaXMuY3VycmVudFBhcGVyO1xuICAgICAgY29uc3VsdEJ0bi5zdHlsZS5vcGFjaXR5ID0gY29uc3VsdEJ0bi5kaXNhYmxlZCA/ICcwLjQ4JyA6ICcxJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclByZXNzdXJlQmFubmVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnByZXNzdXJlRXZlbnQgPT09ICdub25lJykge1xuICAgICAgdGhpcy5wcmVzc3VyZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5wcmVzc3VyZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB0aGlzLnByZXNzdXJlVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnN0YXRlLnByZXNzdXJlRXZlbnQgPT09ICdmdW5kaW5nX3BhbmljJ1xuICAgICAgICA/ICdcdTI2QTEgRlVORElORyBERUFETElORSBQQU5JQyBcdTIwMTQgRmFzdCBBdWRpdCBUaW1lciBBY3RpdmUhJ1xuICAgICAgICA6ICdcdUQ4M0RcdUREMjUgVklSQUwgTUVESUEgSFlQRSBcdTIwMTQgQ2xpY2tiYWl0IFN1cmdlIFVuZGVyIERlYWRsaW5lISc7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpbWVyVUkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUudGltZXJNYXggPD0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKHRoaXMuc3RhdGUudGltZXJSZW1haW5pbmcgLyB0aGlzLnN0YXRlLnRpbWVyTWF4KSAqIDEwMCkpO1xuICAgIHRoaXMudGltZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIHRoaXMudGltZXJEaWdpdHMudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwodGhpcy5zdGF0ZS50aW1lclJlbWFpbmluZyl9c2A7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1hbnVzY3JpcHQocGFwZXI6IFBhcGVyU3VibWlzc2lvbik6IHZvaWQge1xuICAgIHRoaXMubWFudXNjcmlwdENhcmQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuXG4gICAgY29uc3Qgc2Nhbkx2ID0gdGhpcy5zdGF0ZS51cGdyYWRlcy5zY2FubmVyTGV2ZWw7XG4gICAgY29uc3QgZmxhZ1NhbXBsZSA9IHNjYW5MdiA+PSAxICYmIHBhcGVyLnNhbXBsZVNpemUgPCA0MDtcbiAgICBjb25zdCBmbGFnVmFycyA9IHNjYW5MdiA+PSAxICYmIHBhcGVyLnZhcmlhYmxlc1Rlc3RlZCA+PSAxMCAmJiAhcGFwZXIucHJlUmVnaXN0ZXJlZDtcbiAgICBjb25zdCBmbGFnRHJhd2VyID0gc2Nhbkx2ID49IDIgJiYgcGFwZXIuaGlkZGVuTmVnYXRpdmVUcmlhbHMgPiAwO1xuICAgIGNvbnN0IGZsYWdQcmVyZWcgPSBzY2FuTHYgPj0gMiAmJiAhcGFwZXIucHJlUmVnaXN0ZXJlZCAmJiBwYXBlci52YXJpYWJsZXNUZXN0ZWQgPCAxMDtcblxuICAgIGNvbnN0IHBvd2VyQ29sb3IgPVxuICAgICAgcGFwZXIuc3RhdGlzdGljYWxQb3dlciA+PSA4MFxuICAgICAgICA/ICcjMWZhODhhJ1xuICAgICAgICA6IHBhcGVyLnN0YXRpc3RpY2FsUG93ZXIgPj0gNTBcbiAgICAgICAgICA/ICcjZGY4YjI4J1xuICAgICAgICAgIDogJyNjODNlM2InO1xuXG4gICAgY29uc3Qgc2FtcGxlQ2xhc3MgPVxuICAgICAgcGFwZXIuc2FtcGxlU2l6ZSA+PSAyMDAgPyAnZ29vZCcgOiBwYXBlci5zYW1wbGVTaXplID49IDUwID8gJ3dhcm4nIDogJ2JhZCc7XG4gICAgY29uc3QgdmFyc0NsYXNzID1cbiAgICAgIHBhcGVyLnZhcmlhYmxlc1Rlc3RlZCA8PSAzID8gJ2dvb2QnIDogcGFwZXIudmFyaWFibGVzVGVzdGVkIDw9IDYgPyAnd2FybicgOiAnYmFkJztcbiAgICBjb25zdCBkcmF3ZXJDbGFzcyA9IHBhcGVyLmhpZGRlbk5lZ2F0aXZlVHJpYWxzID09PSAwID8gJ2dvb2QnIDogJ2JhZCc7XG4gICAgY29uc3QgcmVwQ2xhc3MgPSBwYXBlci5yZXBsaWNhdGVkTGFicyA+PSAxID8gJ2dvb2QnIDogJ3dhcm4nO1xuXG4gICAgY29uc3QgZm9jdXMgPSB0aGlzLnN0YXRlLnR1dG9yaWFsQWN0aXZlID8gcGFwZXIudHV0b3JpYWxHdWlkZT8uZm9jdXNCb3ggOiB1bmRlZmluZWQ7XG5cbiAgICBjb25zdCB2YXJDZWxsc0h0bWwgPVxuICAgICAgcGFwZXIudmFyaWFibGVzVGVzdGVkID4gMVxuICAgICAgICA/IGA8ZGl2IGNsYXNzPVwidmFyLW1hdHJpeFwiPiR7cGFwZXIudmFyaWFibGVDZWxsc1xuICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgKGMpID0+XG4gICAgICAgICAgICAgICAgYDxzcGFuIGNsYXNzPVwidmFyLWRvdCAke1xuICAgICAgICAgICAgICAgICAgYy5zaWduaWZpY2FudCA/IChwYXBlci52YXJpYWJsZXNUZXN0ZWQgPj0gMTAgPyAnaGl0JyA6ICdjbGVhbi1oaXQnKSA6ICcnXG4gICAgICAgICAgICAgICAgfVwiPiR7Yy5sYWJlbH06IHA9JHtjLnBWYWx1ZS50b0ZpeGVkKHBhcGVyLnBWYWx1ZSA8IDAuMDEgJiYgYy5zaWduaWZpY2FudCA/IDMgOiAyKX08L3NwYW4+YCxcbiAgICAgICAgICAgIClcbiAgICAgICAgICAgIC5qb2luKCcnKX08L2Rpdj5gXG4gICAgICAgIDogJyc7XG5cbiAgICB0aGlzLm1hbnVzY3JpcHRDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJwYXBlci1tZXRhXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwicGFwZXItdGFnXCI+JHtwYXBlci5zZWN0aW9ufTwvc3Bhbj5cbiAgICAgICAgPHNwYW4+JHtwYXBlci5hdXRob3JzfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCI+UmVwb3J0ZWQgcCA9ICR7cGFwZXIucFZhbHVlfTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwicGFwZXItaGVhZGxpbmVcIj4ke3BhcGVyLmhlYWRsaW5lfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cInBhcGVyLXN1bW1hcnlcIj4ke3BhcGVyLnN1bW1hcnl9PC9wPlxuXG4gICAgICA8ZGl2IGNsYXNzPVwiZXZpZGVuY2UtZ3JpZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXYtYm94ICR7Zm9jdXMgPT09ICdzYW1wbGUnID8gJ3R1dG9yaWFsLWZvY3VzJyA6ICcnfSAke2ZsYWdTYW1wbGUgPyAnc2Nhbm5lci1mbGFnZ2VkJyA6ICcnfVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJldi1sYWJlbFwiPlxuICAgICAgICAgICAgPHNwYW4+U2FtcGxlIFNpemUgJiBQb3dlcjwvc3Bhbj5cbiAgICAgICAgICAgICR7ZmxhZ1NhbXBsZSA/ICc8c3BhbiBjbGFzcz1cInNjYW5uZXItY2hpcFwiPlNDQU5ORVIgRkxBRzwvc3Bhbj4nIDogJyd9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImV2LXZhbCAke3NhbXBsZUNsYXNzfVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCI+biA9ICR7cGFwZXIuc2FtcGxlU2l6ZS50b0xvY2FsZVN0cmluZygpfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW9ub1wiPiR7cGFwZXIuc3RhdGlzdGljYWxQb3dlcn0lIFBvd2VyPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb3dlci1pbmxpbmVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb3dlci10cmFja1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG93ZXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtwYXBlci5zdGF0aXN0aWNhbFBvd2VyfSU7YmFja2dyb3VuZDoke3Bvd2VyQ29sb3J9O1wiPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJldi1ib3ggJHtmbGFnUHJlcmVnID8gJ3NjYW5uZXItZmxhZ2dlZCcgOiAnJ31cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXYtbGFiZWxcIj5cbiAgICAgICAgICAgIDxzcGFuPlByZS1SZWdpc3RyYXRpb248L3NwYW4+XG4gICAgICAgICAgICAke2ZsYWdQcmVyZWcgPyAnPHNwYW4gY2xhc3M9XCJzY2FubmVyLWNoaXBcIj5TQ0FOTkVSIEZMQUc8L3NwYW4+JyA6ICcnfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJldi12YWwgJHtwYXBlci5wcmVSZWdpc3RlcmVkID8gJ2dvb2QnIDogJ3dhcm4nfVwiPlxuICAgICAgICAgICAgJHtwYXBlci5wcmVSZWdpc3RlcmVkID8gJ1x1MjcxMyBMb2NrZWQgQmVmb3JlIERhdGEnIDogJ1x1MjZBMCBOb3QgUHJlLVJlZ2lzdGVyZWQnfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXYtYm94ICR7Zm9jdXMgPT09ICdkcmF3ZXInID8gJ3R1dG9yaWFsLWZvY3VzJyA6ICcnfSAke2ZsYWdEcmF3ZXIgPyAnc2Nhbm5lci1mbGFnZ2VkJyA6ICcnfVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJldi1sYWJlbFwiPlxuICAgICAgICAgICAgPHNwYW4+RmlsZSBEcmF3ZXIgQXVkaXQ8L3NwYW4+XG4gICAgICAgICAgICAke2ZsYWdEcmF3ZXIgPyAnPHNwYW4gY2xhc3M9XCJzY2FubmVyLWNoaXBcIj5TQ0FOTkVSIEZMQUc8L3NwYW4+JyA6ICcnfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJldi12YWwgJHtkcmF3ZXJDbGFzc31cIj5cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgIHBhcGVyLmhpZGRlbk5lZ2F0aXZlVHJpYWxzID09PSAwXG4gICAgICAgICAgICAgICAgPyAnXHUyNzEzIEFsbCBUcmlhbHMgUmVwb3J0ZWQnXG4gICAgICAgICAgICAgICAgOiBgXHUyNkEwICR7cGFwZXIuaGlkZGVuTmVnYXRpdmVUcmlhbHN9IEhpZGRlbiBOZWdhdGl2ZSBUcmlhbHMhYFxuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXYtYm94ICR7Zm9jdXMgPT09ICdyZXBsaWNhdGlvbicgPyAndHV0b3JpYWwtZm9jdXMnIDogJyd9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImV2LWxhYmVsXCI+PHNwYW4+SW5kZXBlbmRlbnQgUmVwbGljYXRpb248L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImV2LXZhbCAke3JlcENsYXNzfVwiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgcGFwZXIucmVwbGljYXRlZExhYnMgPiAwXG4gICAgICAgICAgICAgICAgPyBgXHUyNzEzIENvbmZpcm1lZCAoJHtwYXBlci5yZXBsaWNhdGVkTGFic30gJHtwYXBlci5yZXBsaWNhdGVkTGFicyA9PT0gMSA/ICdMYWInIDogJ0xhYnMnfSlgXG4gICAgICAgICAgICAgICAgOiAnXHUyNUNCIFNpbmdsZSBMYWIgT25seSAoMCBSZXBzKSdcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImV2LWJveCB3aWRlICR7Zm9jdXMgPT09ICd2YXJpYWJsZXMnID8gJ3R1dG9yaWFsLWZvY3VzJyA6ICcnfSAke2ZsYWdWYXJzID8gJ3NjYW5uZXItZmxhZ2dlZCcgOiAnJ31cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXYtbGFiZWxcIj5cbiAgICAgICAgICAgIDxzcGFuPlZhcmlhYmxlcyBUZXN0ZWQgKCR7cGFwZXIudmFyaWFibGVzVGVzdGVkfSk8L3NwYW4+XG4gICAgICAgICAgICAke2ZsYWdWYXJzID8gJzxzcGFuIGNsYXNzPVwic2Nhbm5lci1jaGlwXCI+U0NBTk5FUiBGTEFHPC9zcGFuPicgOiAnJ31cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXYtdmFsICR7dmFyc0NsYXNzfVwiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgcGFwZXIudmFyaWFibGVzVGVzdGVkID49IDEwXG4gICAgICAgICAgICAgICAgPyBgXHUyNkEwICR7cGFwZXIudmFyaWFibGVzVGVzdGVkfSBWYXJpYWJsZXMgVGVzdGVkIFx1MjE5MiAxIEx1Y2t5IHAgPCAwLjA1YFxuICAgICAgICAgICAgICAgIDogYCR7cGFwZXIudmFyaWFibGVzVGVzdGVkfSBGb2N1c2VkICR7cGFwZXIudmFyaWFibGVzVGVzdGVkID09PSAxID8gJ1ZhcmlhYmxlJyA6ICdWYXJpYWJsZXMnfSBUZXN0ZWRgXG4gICAgICAgICAgICB9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHt2YXJDZWxsc0h0bWx9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJjb25zdWx0YW50LW5vdGUgJHt0aGlzLmNvbnN1bHRhbnRSZXZlYWxlZCA/ICd2aXNpYmxlJyA6ICcnfVwiIGlkPVwiY29uc3VsdGFudC1ub3RlXCI+XG4gICAgICAgIDxzdHJvbmc+UGVlciBSZXZpZXdlciBUaXA6PC9zdHJvbmc+ICR7cGFwZXIuY29uc3VsdGFudEhpbnR9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxBY3RpdmUgJiYgcGFwZXIudHV0b3JpYWxHdWlkZSkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmlubmVySFRNTCA9IGA8c3Bhbj4ke3BhcGVyLnR1dG9yaWFsR3VpZGUucHJvbXB0fTwvc3Bhbj5gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN1YkFjdGlvbnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMub3BlblN1Yk1lbnUgPT09ICdub25lJykge1xuICAgICAgdGhpcy5zdWJBY3Rpb25zLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuc3ViQWN0aW9ucy5pbm5lckhUTUwgPSAnJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnN1YkFjdGlvbnMuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLm9wZW5TdWJNZW51ID09PSAncmVqZWN0Jykge1xuICAgICAgdGhpcy5zdWJBY3Rpb25zLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN1Yi1idG4gZGFuZ2VyXCIgZGF0YS12ZXJkaWN0PVwicmVqZWN0X3BoYWNraW5nXCI+UC1IYWNraW5nIC8gQ2hlcnJ5LVBpY2tpbmc8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN1Yi1idG4gZGFuZ2VyXCIgZGF0YS12ZXJkaWN0PVwicmVqZWN0X2ZpbGVkcmF3ZXJcIj5GaWxlIERyYXdlciBCaWFzPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJzdWItYnRuIGRhbmdlclwiIGRhdGEtdmVyZGljdD1cInJlamVjdF91bmRlcnBvd2VyZWRcIj5VbmRlcnBvd2VyZWQgVGlueSBUcmlhbDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdWJBY3Rpb25zLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN1Yi1idG5cIiBkYXRhLXZlcmRpY3Q9XCJyZXF1ZXN0X3JlcGxpY2F0aW9uXCI+UmVxdWVzdCBJbmRlcGVuZGVudCBSZXBsaWNhdGlvbjwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3ViLWJ0blwiIGRhdGEtdmVyZGljdD1cInJlcXVlc3RfcHJlcmVnXCI+UmVxdWVzdCBQcmUtUmVnaXN0cmF0aW9uPC9idXR0b24+XG4gICAgICBgO1xuICAgIH1cblxuICAgIHRoaXMuc3ViQWN0aW9ucy5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdmVyZGljdF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdmVyZGljdCA9IGJ0bi5kYXRhc2V0LnZlcmRpY3QgYXMgVmVyZGljdElkO1xuICAgICAgICB0aGlzLnN1Ym1pdFZlcmRpY3QodmVyZGljdCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd01vZGFsKGh0bWw6IHN0cmluZywgb25CaW5kPzogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxCbG9ja2luZyA9IHRydWU7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gaHRtbDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIG9uQmluZD8uKCk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEJsb2NraW5nID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSAnJztcbiAgfVxuXG4gIHByaXZhdGUgaGFzU2VlbkNvbmNlcHQoaWQ6IENvbmNlcHRJZCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnByb2dyZXNzLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCk7XG4gIH1cblxuICBwcml2YXRlIG1hcmtDb25jZXB0U2VlbihpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnByb2dyZXNzLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3Muc2VlbkNvbmNlcHRzLnB1c2goaWQpO1xuICAgICAgdGhpcy5zYXZlTGlmZXRpbWVTdGF0cygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2F2ZUxpZmV0aW1lU3RhdHMoKTogdm9pZCB7XG4gICAgdGhpcy5wcm9ncmVzcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnByb2dyZXNzLmhpZ2hTY29yZSwgdGhpcy5zdGF0ZS5zY29yZSk7XG4gICAgdGhpcy5wcm9ncmVzcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5wcm9ncmVzcy5iZXN0U3RyZWFrLCB0aGlzLnN0YXRlLmJlc3RTdHJlYWspO1xuICAgIHBlcnNpc3RQcm9ncmVzcyh0aGlzLnByb2dyZXNzKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpdGxlSGlnaFNjb3JlKCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0aXRsZS1oaWdoc2NvcmUnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKGVsICYmIHRoaXMucHJvZ3Jlc3MuaGlnaFNjb3JlID4gMCkge1xuICAgICAgZWwuc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgICBlbC50ZXh0Q29udGVudCA9IGBCZXN0IFNjb3JlOiAke3RoaXMucHJvZ3Jlc3MuaGlnaFNjb3JlfSAgXHUyMDIyICBCZXN0IFN0cmVhazogJHt0aGlzLnByb2dyZXNzLmJlc3RTdHJlYWt9eGA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlkb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLm1vZGFsQmxvY2tpbmcgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBjb25zdCBwcmltYXJ5ID0gdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oJy5wcmltYXJ5LWN0YScpO1xuICAgICAgaWYgKHByaW1hcnkpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBwcmltYXJ5LmNsaWNrKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxCbG9ja2luZyB8fCB0aGlzLmF3YWl0aW5nTmV4dFBhcGVyKSByZXR1cm47XG5cbiAgICBpZiAoZS5rZXkgPT09ICcxJykge1xuICAgICAgdGhpcy5zdWJtaXRWZXJkaWN0KCdnb2xkX3NlYWwnKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgIHRoaXMub3BlblN1Yk1lbnUgPSB0aGlzLm9wZW5TdWJNZW51ID09PSAncmVqZWN0JyA/ICdub25lJyA6ICdyZWplY3QnO1xuICAgICAgdGhpcy5yZW5kZXJTdWJBY3Rpb25zKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB7XG4gICAgICB0aGlzLm9wZW5TdWJNZW51ID0gdGhpcy5vcGVuU3ViTWVudSA9PT0gJ3JldmlzZScgPyAnbm9uZScgOiAncmV2aXNlJztcbiAgICAgIHRoaXMucmVuZGVyU3ViQWN0aW9ucygpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFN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LFVBQU0sYUFBYSxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLE1BQ2pDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPO0FBQUEsTUFDZCxRQUFRLE9BQU87QUFBQSxNQUNmLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsU0FBUztBQUFBLElBQ25CLENBQUM7QUFHRCxRQUFJLFdBQVcsWUFBWSxJQUFJO0FBQy9CLFVBQU0sT0FBTyxDQUFDLFFBQWdCO0FBQzVCLFlBQU0sS0FBSyxLQUFLLEtBQUssTUFBTSxZQUFZLEtBQU0sR0FBRztBQUNoRCxpQkFBVztBQUNYLFNBQUcsS0FBSyxFQUFFO0FBQ1YsNEJBQXNCLElBQUk7QUFBQSxJQUM1QjtBQUNBLDBCQUFzQixJQUFJO0FBRzFCLGVBQVcsUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUM3RCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLEdBQUcsU0FBUztBQUFBLE1BQ3JCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxJQUFJLENBQUM7QUFDbkQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGFBQUcsS0FBSyxFQUFFO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixXQUFHLFVBQVUsSUFBSTtBQUNqQixtQkFBVyxNQUFNLE1BQU0sV0FBVztBQUFBLE1BQ3BDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsV0FBRyxVQUFVLEtBQUs7QUFDbEIsbUJBQVcsTUFBTSxPQUFPLFdBQVc7QUFBQSxNQUNyQztBQUFBLE1BQ0EsTUFBTSxlQUFlLE9BQU87QUFDMUIsV0FBRyxhQUFhLFlBQVk7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsY0FBYyxTQUFvQjtBQUNoQyxXQUFHLGNBQWMsT0FBTztBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxhQUFTLE1BQU0sTUFBTSxLQUFLLFFBQVE7QUFBQSxFQUNwQyxPQUFPO0FBQ0wsYUFBUztBQUFBLEVBQ1g7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
