import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BarrierGrade, BarrierId, CameraPreset } from './types';

interface BarrierMeshSlot {
  group: THREE.Group;
  targetY: number;
  startY: number;
  animT: number;
  installed: boolean;
  grade: BarrierGrade;
  materials: THREE.MeshStandardMaterial[];
}

export class VaultScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;

  private readonly canvas: HTMLCanvasElement;
  private readonly loader = new GLTFLoader();
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();

  private bedrockGroup = new THREE.Group();
  private barriers = new Map<BarrierId, BarrierMeshSlot>();
  private shaftHitMesh!: THREE.Mesh;
  private highlightRing!: THREE.Mesh;
  private seismicRing!: THREE.Mesh;
  private breachRing!: THREE.Mesh;
  private waterParticles!: THREE.Points;
  private waterBasePositions!: Float32Array;
  private dustParticles!: THREE.Points;
  private dustVelocities!: Float32Array;
  private dustLife = 0;

  private glassGlowMaterials: THREE.MeshStandardMaterial[] = [];
  private copperMaterials: THREE.MeshStandardMaterial[] = [];
  private bentoniteMaterials: THREE.MeshStandardMaterial[] = [];

  private currentPreset: CameraPreset = 'cutaway';
  private cameraTargetPos = new THREE.Vector3(0.4, 5.2, 11.4);
  private cameraTargetLook = new THREE.Vector3(0, 3.6, -0.5);
  private transitioningCamera = false;
  private titleOrbit = true;
  private time = 0;
  private shakeIntensity = 0;
  private waterFlowStrength = 0;
  private seismicWaveStrength = 0;
  private radiationLevel = 1.0;
  private breached = false;

  private keysHeld = new Set<string>();
  private onShaftClickCallback: (() => void) | null = null;
  private pointerDownPos = { x: 0, y: 0 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c1622);
    this.scene.fog = new THREE.FogExp2(0x0c1622, 0.022);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(44, w / Math.max(1, h), 0.1, 100);
    this.camera.position.copy(this.cameraTargetPos);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.copy(this.cameraTargetLook);
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 17.5;
    this.controls.minPolarAngle = 0.35;
    this.controls.maxPolarAngle = Math.PI * 0.62;
    this.controls.minAzimuthAngle = -Math.PI * 0.48;
    this.controls.maxAzimuthAngle = Math.PI * 0.48;

    this.setupLights();
    this.setupBackdropStrata();
    this.setupInteractiveHelpers();
    this.setupParticles();
    this.bindInput();
    this.resize();
  }

  private setupLights(): void {
    // High cavern fill so deep bedrock cutaway is crisp and brightly readable
    const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x3b4858, 1.55);
    this.scene.add(hemi);

    const keyDir = new THREE.DirectionalLight(0xfff4e2, 2.4);
    keyDir.position.set(7.5, 13, 10);
    keyDir.castShadow = true;
    keyDir.shadow.mapSize.set(1024, 1024);
    keyDir.shadow.camera.left = -9;
    keyDir.shadow.camera.right = 9;
    keyDir.shadow.camera.top = 10;
    keyDir.shadow.camera.bottom = -4;
    keyDir.shadow.camera.near = 1;
    keyDir.shadow.camera.far = 32;
    keyDir.shadow.bias = -0.0005;
    this.scene.add(keyDir);

    // Subtle cool geological rim light from the left cutaway side
    const rim = new THREE.DirectionalLight(0x6ad4ff, 1.05);
    rim.position.set(-8, 5, 4);
    this.scene.add(rim);

    // Warm underground work-lamp PointLight inside deposition tunnel (kept always visible!)
    const tunnelLight = new THREE.PointLight(0xffdfb0, 14, 16, 1.6);
    tunnelLight.position.set(0, 7.1, 0.2);
    this.scene.add(tunnelLight);

    // Subtle shaft interior fill light so vitrified glass & copper sheen pop
    const shaftLight = new THREE.PointLight(0x9be8ff, 7, 10, 1.5);
    shaftLight.position.set(0, 2.8, 1.9);
    this.scene.add(shaftLight);
  }

  private setupBackdropStrata(): void {
    // Deep granite laboratory floor plinth beneath the cutaway block
    const floorGeo = new THREE.PlaneGeometry(46, 46);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x132030,
      roughness: 0.92,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Subtle technical elevation grid on floor
    const grid = new THREE.GridHelper(32, 32, 0x2a4a66, 0x182b3e);
    grid.position.y = 0.0;
    this.scene.add(grid);
  }

  private setupInteractiveHelpers(): void {
    // Invisible raycast cylinder inside the deposition shaft for click/tap-to-install
    const hitGeo = new THREE.CylinderGeometry(1.42, 1.42, 4.7, 20);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    this.shaftHitMesh = new THREE.Mesh(hitGeo, hitMat);
    this.shaftHitMesh.position.set(0, 2.9, 0);
    this.scene.add(this.shaftHitMesh);

    // Glowing placement ring at top of shaft
    const ringGeo = new THREE.RingGeometry(1.26, 1.44, 36, 1, 0, Math.PI * 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
    });
    this.highlightRing = new THREE.Mesh(ringGeo, ringMat);
    this.highlightRing.rotation.x = -Math.PI / 2;
    this.highlightRing.position.set(0, 5.23, 0);
    this.scene.add(this.highlightRing);

    // Seismic shockwave expanding torus ring
    const seisGeo = new THREE.TorusGeometry(1.6, 0.09, 12, 48);
    const seisMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.0,
    });
    this.seismicRing = new THREE.Mesh(seisGeo, seisMat);
    this.seismicRing.rotation.x = Math.PI / 2;
    this.seismicRing.position.set(0, 2.7, 0);
    this.scene.add(this.seismicRing);

    // Breach alert ring around cask
    const breachGeo = new THREE.TorusGeometry(0.86, 0.06, 10, 36);
    const breachMat = new THREE.MeshBasicMaterial({
      color: 0xf87171,
      transparent: true,
      opacity: 0.0,
    });
    this.breachRing = new THREE.Mesh(breachGeo, breachMat);
    this.breachRing.rotation.x = Math.PI / 2;
    this.breachRing.position.set(0, 2.5, 0);
    this.scene.add(this.breachRing);
  }

  private setupParticles(): void {
    // Groundwater seepage cyan particles approaching from left & right granite fractures
    const count = 160;
    const positions = new Float32Array(count * 3);
    this.waterBasePositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (1.45 + Math.random() * 3.8);
      const y = 0.8 + Math.random() * 4.2;
      const z = -0.3 + Math.random() * 0.9;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      this.waterBasePositions[i * 3] = x;
      this.waterBasePositions[i * 3 + 1] = y;
      this.waterBasePositions[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.14,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.waterParticles = new THREE.Points(geo, mat);
    this.scene.add(this.waterParticles);

    // Placement dust / spark burst particles
    const dCount = 48;
    const dPos = new Float32Array(dCount * 3);
    this.dustVelocities = new Float32Array(dCount * 3);
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    const dMat = new THREE.PointsMaterial({
      color: 0xfde68a,
      size: 0.12,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    this.dustParticles = new THREE.Points(dGeo, dMat);
    this.scene.add(this.dustParticles);
  }

  async loadAssets(): Promise<void> {
    const [bedrock, glass, copper, bentonite, granite] = await Promise.all([
      this.loader.loadAsync('assets/models/bedrock_vault.glb'),
      this.loader.loadAsync('assets/models/glass_matrix.glb'),
      this.loader.loadAsync('assets/models/copper_cask.glb'),
      this.loader.loadAsync('assets/models/bentonite_buffer.glb'),
      this.loader.loadAsync('assets/models/granite_cap.glb'),
    ]);

    this.prepModel(bedrock.scene, true, true);
    this.bedrockGroup.add(bedrock.scene);
    this.scene.add(this.bedrockGroup);

    // Register the 4 placeable multi-barrier layers aligned inside the deposition shaft (floor y = 0.62)
    this.registerBarrier('glass', glass.scene, 1.06);
    this.registerBarrier('copper', copper.scene, 0.94);
    this.registerBarrier('bentonite', bentonite.scene, 0.62);
    this.registerBarrier('granite', granite.scene, 4.74);

    // Collect key materials for dynamic visual feedback (radiation decay, swelling, breach glow)
    this.barriers.get('glass')?.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        if (obj.material.name.includes('Glass')) {
          this.glassGlowMaterials.push(obj.material);
        }
      }
    });
    this.barriers.get('copper')?.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        if (obj.material.name.includes('Copper')) {
          this.copperMaterials.push(obj.material);
        }
      }
    });
    this.barriers.get('bentonite')?.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        this.bentoniteMaterials.push(obj.material);
      }
    });
  }

  private prepModel(root: THREE.Object3D, castShadow: boolean, receiveShadow: boolean): void {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
      }
    });
  }

  private registerBarrier(id: BarrierId, root: THREE.Object3D, targetY: number): void {
    this.prepModel(root, true, true);
    const group = new THREE.Group();
    group.add(root);
    group.visible = false;
    group.position.set(0, targetY + 4.0, 0);
    this.scene.add(group);

    const materials: THREE.MeshStandardMaterial[] = [];
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        materials.push(obj.material);
      }
    });

    this.barriers.set(id, {
      group,
      targetY,
      startY: targetY + 4.2,
      animT: 1,
      installed: false,
      grade: 'standard',
      materials,
    });
  }

  setOnShaftClick(cb: () => void): void {
    this.onShaftClickCallback = cb;
  }

  setTitleMode(isTitle: boolean): void {
    this.titleOrbit = isTitle;
    if (!isTitle) {
      this.setCameraPreset('cutaway');
    }
  }

  setCameraPreset(preset: CameraPreset): void {
    this.currentPreset = preset;
    this.transitioningCamera = true;
    if (preset === 'cutaway') {
      this.cameraTargetPos.set(0.4, 5.2, 12.2);
      this.cameraTargetLook.set(0, 3.85, -0.4);
    } else if (preset === 'tunnel') {
      // First-person geological engineer perspective inside the underground deposition tunnel
      this.cameraTargetPos.set(-4.0, 6.55, 0.9);
      this.cameraTargetLook.set(0.4, 5.5, -0.9);
    } else {
      // Close-up cutaway inspection of the copper cask & bentonite clay buffer
      this.cameraTargetPos.set(1.6, 3.1, 5.6);
      this.cameraTargetLook.set(0, 2.7, -0.2);
    }
  }

  getCameraPreset(): CameraPreset {
    return this.currentPreset;
  }

  installBarrier(id: BarrierId, grade: BarrierGrade, animate = true): void {
    const slot = this.barriers.get(id);
    if (!slot) return;
    slot.installed = true;
    slot.grade = grade;
    slot.group.visible = true;

    // Slight visual reinforcement scale/sheen cue for reinforced grade
    const reinforcementScale = grade === 'reinforced' ? 1.03 : 1.0;
    slot.group.scale.set(reinforcementScale, 1.0, reinforcementScale);

    if (animate) {
      slot.animT = 0;
      slot.group.position.y = slot.startY;
      this.triggerPlacementBurst(slot.targetY + 0.6);
    } else {
      slot.animT = 1;
      slot.group.position.y = slot.targetY;
    }
  }

  removeBarrier(id: BarrierId): void {
    const slot = this.barriers.get(id);
    if (!slot) return;
    slot.installed = false;
    slot.group.visible = false;
  }

  clearAllBarriers(): void {
    for (const id of this.barriers.keys()) {
      this.removeBarrier(id);
    }
    this.resetSimulationVisuals();
  }

  resetSimulationVisuals(): void {
    this.waterFlowStrength = 0;
    this.seismicWaveStrength = 0;
    this.shakeIntensity = 0;
    this.radiationLevel = 1.0;
    this.breached = false;
    (this.breachRing.material as THREE.MeshBasicMaterial).opacity = 0;
    (this.seismicRing.material as THREE.MeshBasicMaterial).opacity = 0;
    (this.waterParticles.material as THREE.PointsMaterial).opacity = 0;
    this.bedrockGroup.position.set(0, 0, 0);
    for (const m of this.copperMaterials) {
      m.emissive.setHex(0x000000);
      m.emissiveIntensity = 0;
    }
    for (const m of this.bentoniteMaterials) {
      m.emissive.setHex(0x000000);
      m.emissiveIntensity = 0;
    }
    this.updateGlassRadiationGlow(1.0);
  }

  applySimulationVisuals(params: {
    radiationPct: number;
    groundwaterActive: boolean;
    seismicPulse: number;
    hasBentonite: boolean;
    breached: boolean;
  }): void {
    this.radiationLevel = Math.max(0.02, params.radiationPct / 100);
    this.waterFlowStrength = params.groundwaterActive ? 1.0 : 0.0;
    this.seismicWaveStrength = params.seismicPulse;
    this.breached = params.breached;
    this.shakeIntensity = params.seismicPulse * (params.hasBentonite ? 0.08 : 0.16);

    this.updateGlassRadiationGlow(this.radiationLevel);

    // Bentonite swells slightly & glows soft amber-green when absorbing seismic shockwaves or water
    const bentSlot = this.barriers.get('bentonite');
    if (bentSlot && bentSlot.installed) {
      const swell = 1.0 + (params.groundwaterActive ? 0.025 : 0) + params.seismicPulse * 0.03;
      const baseScale = bentSlot.grade === 'reinforced' ? 1.03 : 1.0;
      bentSlot.group.scale.set(baseScale * swell, 1.0, baseScale * swell);
      for (const m of this.bentoniteMaterials) {
        if (params.seismicPulse > 0.1) {
          m.emissive.setHex(0x34d399);
          m.emissiveIntensity = params.seismicPulse * 0.55;
        } else if (params.groundwaterActive) {
          m.emissive.setHex(0x1e6078);
          m.emissiveIntensity = 0.22;
        } else {
          m.emissive.setHex(0x000000);
          m.emissiveIntensity = 0;
        }
      }
    }

    // Copper breach red warning glow
    for (const m of this.copperMaterials) {
      if (params.breached) {
        m.emissive.setHex(0xef4444);
        m.emissiveIntensity = 0.85;
      } else {
        m.emissive.setHex(0x000000);
        m.emissiveIntensity = 0;
      }
    }
  }

  private updateGlassRadiationGlow(level01: number): void {
    for (const m of this.glassGlowMaterials) {
      m.emissive.setRGB(0.15 + 0.25 * level01, 0.85 * level01 + 0.08, 0.62 * level01 + 0.08);
      m.emissiveIntensity = 0.12 + 1.25 * level01;
    }
  }

  private triggerPlacementBurst(y: number): void {
    this.dustLife = 0.7;
    const posAttr = this.dustParticles.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.4 + Math.random() * 0.9;
      posAttr.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r * 0.5);
      this.dustVelocities[i * 3] = Math.cos(a) * (0.6 + Math.random() * 1.1);
      this.dustVelocities[i * 3 + 1] = 0.8 + Math.random() * 1.6;
      this.dustVelocities[i * 3 + 2] = Math.sin(a) * (0.4 + Math.random() * 0.8);
    }
    posAttr.needsUpdate = true;
  }

  private bindInput(): void {
    window.addEventListener('keydown', (e) => {
      this.keysHeld.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keysHeld.delete(e.code);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.transitioningCamera = false;
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8 || this.titleOrbit) return;

      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObject(this.shaftHitMesh, false);
      if (hits.length > 0 && this.onShaftClickCallback) {
        this.onShaftClickCallback();
      }
    });
  }

  update(dt: number): void {
    this.time += dt;

    // 1. Animate lowering barriers
    for (const slot of this.barriers.values()) {
      if (slot.installed && slot.animT < 1) {
        slot.animT = Math.min(1, slot.animT + dt * 2.2);
        const ease = 1 - Math.pow(1 - slot.animT, 3);
        slot.group.position.y = THREE.MathUtils.lerp(slot.startY, slot.targetY, ease);
      }
    }

    // 2. Pulse highlight ring when vault is incomplete
    const allInstalled =
      this.barriers.get('glass')?.installed &&
      this.barriers.get('copper')?.installed &&
      this.barriers.get('bentonite')?.installed &&
      this.barriers.get('granite')?.installed;
    const ringMat = this.highlightRing.material as THREE.MeshBasicMaterial;
    ringMat.opacity = this.titleOrbit || allInstalled ? 0.0 : 0.35 + 0.3 * Math.sin(this.time * 4.0);

    // 3. Seismic wave visual + bedrock micro-shake
    const seisMat = this.seismicRing.material as THREE.MeshBasicMaterial;
    if (this.seismicWaveStrength > 0.02) {
      seisMat.opacity = this.seismicWaveStrength * 0.85;
      const s = 1.0 + (1.0 - this.seismicWaveStrength) * 2.4;
      this.seismicRing.scale.set(s, s, 1);
      this.bedrockGroup.position.x = Math.sin(this.time * 48) * this.shakeIntensity;
      this.bedrockGroup.position.y = Math.cos(this.time * 39) * this.shakeIntensity * 0.5;
    } else {
      seisMat.opacity = 0;
      this.bedrockGroup.position.set(0, 0, 0);
    }

    // 4. Breach alert ring pulse
    const breachMat = this.breachRing.material as THREE.MeshBasicMaterial;
    if (this.breached) {
      breachMat.opacity = 0.55 + 0.4 * Math.sin(this.time * 8);
    } else {
      breachMat.opacity = 0;
    }

    // 5. Groundwater seepage particles
    const wMat = this.waterParticles.material as THREE.PointsMaterial;
    if (this.waterFlowStrength > 0.01) {
      wMat.opacity = 0.78;
      const posAttr = this.waterParticles.geometry.getAttribute('position') as THREE.BufferAttribute;
      const hasBentonite = Boolean(this.barriers.get('bentonite')?.installed);
      const stopRadius = hasBentonite ? 1.38 : 0.45;
      for (let i = 0; i < posAttr.count; i++) {
        let x = posAttr.getX(i);
        const side = Math.sign(this.waterBasePositions[i * 3]);
        x -= side * dt * 1.45;
        if (Math.abs(x) < stopRadius) {
          x = side * (2.6 + Math.random() * 2.5);
        }
        const y = this.waterBasePositions[i * 3 + 1] + Math.sin(this.time * 3 + i) * 0.08;
        posAttr.setXYZ(i, x, y, this.waterBasePositions[i * 3 + 2]);
      }
      posAttr.needsUpdate = true;
    } else {
      wMat.opacity = 0;
    }

    // 6. Placement dust particles
    const dMat = this.dustParticles.material as THREE.PointsMaterial;
    if (this.dustLife > 0) {
      this.dustLife = Math.max(0, this.dustLife - dt);
      dMat.opacity = this.dustLife / 0.7;
      const posAttr = this.dustParticles.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        posAttr.setXYZ(
          i,
          posAttr.getX(i) + this.dustVelocities[i * 3] * dt,
          posAttr.getY(i) + this.dustVelocities[i * 3 + 1] * dt,
          posAttr.getZ(i) + this.dustVelocities[i * 3 + 2] * dt
        );
      }
      posAttr.needsUpdate = true;
    } else {
      dMat.opacity = 0;
    }

    // 7. Camera motion (gentle title orbit, preset lerp, or WASD/gamepad inspection)
    if (this.titleOrbit) {
      const angle = Math.sin(this.time * 0.25) * 0.42;
      this.camera.position.set(Math.sin(angle) * 11.4, 5.2, Math.cos(angle) * 11.4);
      this.controls.target.set(0, 3.8, -0.5);
    } else if (this.transitioningCamera) {
      const alpha = Math.min(1, dt * 5.0);
      this.camera.position.lerp(this.cameraTargetPos, alpha);
      this.controls.target.lerp(this.cameraTargetLook, alpha);
      if (this.camera.position.distanceTo(this.cameraTargetPos) < 0.05) {
        this.transitioningCamera = false;
      }
    } else {
      this.applyKeyboardAndGamepadCamera(dt);
    }

    this.controls.update();
  }

  private applyKeyboardAndGamepadCamera(dt: number): void {
    let moveX = 0;
    let moveY = 0;
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) moveX -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) moveX += 1;
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) moveY += 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) moveY -= 1;

    // Hardware gamepad support (left stick pans/orbits camera)
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      if (Math.abs(gp.axes[0] ?? 0) > 0.2) moveX += gp.axes[0];
      if (Math.abs(gp.axes[1] ?? 0) > 0.2) moveY -= gp.axes[1];
    }

    if (moveX !== 0 || moveY !== 0) {
      const speed = 3.2 * dt;
      this.controls.target.x = THREE.MathUtils.clamp(this.controls.target.x + moveX * speed, -3.5, 3.5);
      this.controls.target.y = THREE.MathUtils.clamp(this.controls.target.y + moveY * speed, 1.5, 6.8);
    }
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  resize(): void {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
}
