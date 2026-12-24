import type { Simulation, SimulationStepContext } from '../types';

interface Car {
  theta: number; // angle on ring road [0, 2*PI)
  speed: number; // angular speed (rad/s)
  braking: number; // 0..1 intensity
  manualBrakeTimer: number;
  trail: number[]; // recent theta positions
}

const CAR_COUNT = 24;
const FREE_FLOW_SPEED = 0.84; // rad/s
const CAR_ARC_LEN = 0.085; // physical car length in radians

export class TrafficSim implements Simulation {
  public readonly id = 'traffic' as const;

  private cars: Car[] = [];
  private width = 1280;
  private height = 720;
  private harmony = 0.48;
  private pulseRing = 0;
  private brakeRipple: { x: number; y: number; r: number; a: number } | null = null;

  public init(width: number, height: number): void {
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
    this.spawnCars();
  }

  public resize(width: number, height: number): void {
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
  }

  public reset(): void {
    this.spawnCars();
  }

  public triggerAction(action: string): void {
    if (action === 'tapBrake' && this.cars.length > 0) {
      const idx = Math.floor(Math.random() * this.cars.length);
      this.cars[idx].manualBrakeTimer = 0.85;
      const { cx, cy, radius } = this.getRoadGeometry();
      const th = this.cars[idx].theta;
      this.brakeRipple = {
        x: cx + Math.cos(th) * radius,
        y: cy + Math.sin(th) * radius,
        r: 14,
        a: 1,
      };
    }
  }

  private getRoadGeometry(): { cx: number; cy: number; radius: number } {
    // Shift slightly left on wide screens so the right-hand control panel never obscures the ring
    const shiftX = this.width >= 900 ? -115 : 0;
    const cx = this.width * 0.5 + shiftX;
    const cy = this.height * 0.52;
    const maxR = Math.min(this.width - (this.width >= 900 ? 340 : 60), this.height - 150) * 0.44;
    const radius = Math.max(92, Math.min(245, maxR));
    return { cx, cy, radius };
  }

  private spawnCars(): void {
    this.cars = [];
    for (let i = 0; i < CAR_COUNT; i++) {
      const baseTheta = (i / CAR_COUNT) * Math.PI * 2;
      // Add a tiny initial cluster perturbation so a phantom jam can naturally emerge when following distance is low
      const wobble = i === 0 ? 0.05 : (Math.random() - 0.5) * 0.015;
      const speed = i < 3 ? FREE_FLOW_SPEED * 0.45 : FREE_FLOW_SPEED * (0.85 + Math.random() * 0.12);
      this.cars.push({
        theta: (baseTheta + wobble + Math.PI * 2) % (Math.PI * 2),
        speed,
        braking: i < 3 ? 0.7 : 0,
        manualBrakeTimer: 0,
        trail: [],
      });
    }
  }

  public step(ctx: SimulationStepContext): void {
    const dt = Math.min(ctx.dt, 0.04);
    this.pulseRing += dt;

    const followingNorm = (ctx.rules.following ?? 26) / 100;
    const reactionNorm = (ctx.rules.reaction ?? 34) / 100;
    const accelNorm = (ctx.rules.acceleration ?? 55) / 100;

    // Handle click/tap on a car to tap its brakes
    if (ctx.pointer.justClicked) {
      const { cx, cy, radius } = this.getRoadGeometry();
      let bestIdx = -1;
      let bestDist = 48;
      for (let i = 0; i < this.cars.length; i++) {
        const c = this.cars[i];
        const x = cx + Math.cos(c.theta) * radius;
        const y = cy + Math.sin(c.theta) * radius;
        const d = Math.hypot(ctx.pointer.x - x, ctx.pointer.y - y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        this.cars[bestIdx].manualBrakeTimer = 0.85;
        const th = this.cars[bestIdx].theta;
        this.brakeRipple = {
          x: cx + Math.cos(th) * radius,
          y: cy + Math.sin(th) * radius,
          r: 12,
          a: 1,
        };
      }
    }

    // Desired buffer gap & driver responsiveness
    const minGap = 0.045 + followingNorm * 0.075;
    const safeHeadway = 0.12 + followingNorm * 0.16;
    const reactionRate = 1.6 + reactionNorm * 7.2;
    const maxAccel = 0.22 + accelNorm * 0.62;
    const jitter = (1 - reactionNorm) * 0.035;

    let speedSum = 0;
    const nextSpeeds = new Float32Array(this.cars.length);

    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      const leader = this.cars[(i + 1) % this.cars.length];

      // Distance along counter-clockwise ring (increasing theta)
      let gap = leader.theta - car.theta - CAR_ARC_LEN;
      if (gap < -Math.PI) gap += Math.PI * 2;
      if (gap < 0) gap += Math.PI * 2;
      gap = Math.max(0.005, gap);

      // Compute optimal velocity function (OVM / IDM hybrid)
      let targetSpeed = FREE_FLOW_SPEED;
      if (gap < minGap) {
        targetSpeed = 0.01;
      } else if (gap < safeHeadway + minGap) {
        const ratio = (gap - minGap) / safeHeadway;
        // S-curve: sharper when following distance is low
        const smooth = ratio * ratio * (3 - 2 * ratio);
        targetSpeed = FREE_FLOW_SPEED * smooth;
      }

      // Over-reaction braking when closing in fast on a slower leader with sluggish reaction
      const closingSpeed = car.speed - leader.speed;
      if (closingSpeed > 0.04 && gap < safeHeadway * 1.4) {
        const panic = (1.35 - reactionNorm * 0.85) * closingSpeed * 1.65;
        targetSpeed = Math.max(0, targetSpeed - panic);
      }

      if (car.manualBrakeTimer > 0) {
        car.manualBrakeTimer -= dt;
        targetSpeed = 0.02;
      }

      // Apply asymmetric acceleration / braking
      const diff = targetSpeed - car.speed;
      let accel = 0;
      if (diff < 0) {
        accel = diff * reactionRate * 1.45;
        car.braking = Math.min(1, car.braking + dt * 6);
      } else {
        accel = Math.min(maxAccel, diff * (0.9 + accelNorm * 2.2));
        car.braking = Math.max(0, car.braking - dt * 3.5);
      }

      // Tiny human wobble when reaction speed is low
      if (jitter > 0.005 && car.speed > 0.25) {
        accel += (Math.random() - 0.5) * jitter;
      }

      nextSpeeds[i] = Math.max(0, Math.min(FREE_FLOW_SPEED * 1.05, car.speed + accel * dt));
    }

    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      const leader = this.cars[(i + 1) % this.cars.length];
      car.speed = nextSpeeds[i];
      car.theta = (car.theta + car.speed * dt) % (Math.PI * 2);

      // Hard non-overlap guard
      let gapAfter = leader.theta - car.theta - CAR_ARC_LEN;
      if (gapAfter < -Math.PI) gapAfter += Math.PI * 2;
      if (gapAfter < 0.008 && gapAfter > -0.5) {
        car.theta = (leader.theta - CAR_ARC_LEN - 0.008 + Math.PI * 2) % (Math.PI * 2);
        car.speed = Math.min(car.speed, leader.speed * 0.9);
        car.braking = 1;
      }

      car.trail.push(car.theta);
      if (car.trail.length > 8) car.trail.shift();

      speedSum += car.speed / FREE_FLOW_SPEED;
    }

    const avgFlow = speedSum / Math.max(1, this.cars.length);
    this.harmony += (avgFlow - this.harmony) * Math.min(1, dt * 3.0);

    if (this.brakeRipple) {
      this.brakeRipple.r += 95 * dt;
      this.brakeRipple.a -= 1.6 * dt;
      if (this.brakeRipple.a <= 0) this.brakeRipple = null;
    }
  }

  public render(
    canvasCtx: CanvasRenderingContext2D,
    _width: number,
    _height: number,
    showLinks: boolean,
  ): void {
    const { cx, cy, radius } = this.getRoadGeometry();

    canvasCtx.save();

    // Soft ambient radar rings in the center
    canvasCtx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    canvasCtx.lineWidth = 1;
    for (const mult of [0.52, 0.76, 1.24]) {
      canvasCtx.beginPath();
      canvasCtx.arc(cx, cy, radius * mult, 0, Math.PI * 2);
      canvasCtx.stroke();
    }

    // Ring road asphalt track
    canvasCtx.beginPath();
    canvasCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    canvasCtx.strokeStyle = 'rgba(30, 41, 59, 0.92)';
    canvasCtx.lineWidth = 38;
    canvasCtx.stroke();

    // Outer & inner glowing road edges
    canvasCtx.beginPath();
    canvasCtx.arc(cx, cy, radius + 19, 0, Math.PI * 2);
    canvasCtx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    canvasCtx.lineWidth = 1.5;
    canvasCtx.stroke();

    canvasCtx.beginPath();
    canvasCtx.arc(cx, cy, radius - 19, 0, Math.PI * 2);
    canvasCtx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    canvasCtx.lineWidth = 1.5;
    canvasCtx.stroke();

    // Dashed centerline
    canvasCtx.save();
    canvasCtx.setLineDash([10, 14]);
    canvasCtx.beginPath();
    canvasCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    canvasCtx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    canvasCtx.lineWidth = 1.5;
    canvasCtx.stroke();
    canvasCtx.restore();

    // Center telemetry badge on canvas
    canvasCtx.textAlign = 'center';
    canvasCtx.textBaseline = 'middle';
    canvasCtx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    canvasCtx.font = '700 26px "Chakra Petch", sans-serif';
    canvasCtx.fillText(`${Math.round(this.harmony * 100)}%`, cx, cy - 10);
    canvasCtx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    canvasCtx.font = '400 13px "Varela Round", sans-serif';
    canvasCtx.fillText(this.getStatusDetail(), cx, cy + 16);

    // Glowing leader-follower links along the ring
    if (showLinks) {
      for (let i = 0; i < this.cars.length; i++) {
        const car = this.cars[i];
        const leader = this.cars[(i + 1) % this.cars.length];
        let endTheta = leader.theta;
        if (endTheta < car.theta) endTheta += Math.PI * 2;
        if (endTheta - car.theta > 1.2) continue;

        const flowRatio = car.speed / FREE_FLOW_SPEED;
        const hue = 12 + flowRatio * 158; // coral-red (braking) -> emerald-cyan (smooth)
        canvasCtx.beginPath();
        canvasCtx.arc(cx, cy, radius, car.theta, endTheta);
        canvasCtx.strokeStyle = `hsla(${hue.toFixed(0)}, 92%, 62%, 0.52)`;
        canvasCtx.lineWidth = 2.5;
        canvasCtx.stroke();
      }
    }

    // Motion trails & geometric vehicles
    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      const flowRatio = Math.max(0, Math.min(1, car.speed / FREE_FLOW_SPEED));
      const hue = 8 + flowRatio * 165; // red-orange jam wave -> bright cyan-mint free flow

      // Flowing arc trail
      if (car.trail.length > 2) {
        const startT = car.trail[0];
        let endT = car.theta;
        if (endT < startT) endT += Math.PI * 2;
        if (endT - startT < 0.8) {
          canvasCtx.beginPath();
          canvasCtx.arc(cx, cy, radius, startT, endT);
          canvasCtx.strokeStyle = `hsla(${hue.toFixed(0)}, 90%, 62%, 0.26)`;
          canvasCtx.lineWidth = 6;
          canvasCtx.lineCap = 'round';
          canvasCtx.stroke();
        }
      }

      const x = cx + Math.cos(car.theta) * radius;
      const y = cy + Math.sin(car.theta) * radius;
      const tangent = car.theta + Math.PI * 0.5;

      canvasCtx.save();
      canvasCtx.translate(x, y);
      canvasCtx.rotate(tangent);

      // Soft braking halo when slowing down
      if (flowRatio < 0.45) {
        const glowAlpha = (0.45 - flowRatio) * 0.9;
        canvasCtx.beginPath();
        canvasCtx.arc(-6, 0, 11, 0, Math.PI * 2);
        canvasCtx.fillStyle = `rgba(251, 113, 133, ${glowAlpha.toFixed(2)})`;
        canvasCtx.fill();
      }

      // Sleek geometric vehicle capsule
      canvasCtx.fillStyle = `hsl(${hue.toFixed(0)}, 92%, 64%)`;
      canvasCtx.beginPath();
      canvasCtx.roundRect(-8, -4.5, 16, 9, 4);
      canvasCtx.fill();

      // Tiny bright headlight strip
      canvasCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      canvasCtx.fillRect(5.5, -2.5, 2, 5);

      canvasCtx.restore();
    }

    if (this.brakeRipple) {
      canvasCtx.beginPath();
      canvasCtx.arc(this.brakeRipple.x, this.brakeRipple.y, this.brakeRipple.r, 0, Math.PI * 2);
      canvasCtx.strokeStyle = `rgba(251, 113, 133, ${Math.max(0, this.brakeRipple.a)})`;
      canvasCtx.lineWidth = 2.2;
      canvasCtx.stroke();
    }

    canvasCtx.restore();
  }

  public getHarmony(): number {
    return Math.max(0, Math.min(1, this.harmony));
  }

  public getAgentCount(): number {
    return this.cars.length;
  }

  public getStatusDetail(): string {
    if (this.harmony > 0.78) return 'Smooth Free-Flow';
    if (this.harmony > 0.48) return 'Rippling Wave';
    return 'Phantom Jam!';
  }
}
