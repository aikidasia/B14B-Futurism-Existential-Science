import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OrigamiMeshBuilder } from './origamiMesh';
import { warmupShaders } from './shaderWarmup';
import type { GamePhase, OrigamiSolution } from './types';

export class SceneManager {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly controls: OrbitControls;
  public readonly composer: EffectComposer;
  public origami!: OrigamiMeshBuilder;

  private studioGroup = new THREE.Group();
  private fairingGroup = new THREE.Group();
  private orbitGroup = new THREE.Group();
  private spacecraftMount = new THREE.Group();

  private busModel: THREE.Object3D | null = null;
  private pedestalModel: THREE.Object3D | null = null;
  private fairingBaseModel: THREE.Object3D | null = null;

  private fairingShellMat!: THREE.MeshPhysicalMaterial;
  private fairingRings: THREE.Mesh[] = [];
  private crunchRing!: THREE.Mesh;
  private crunchRingMat!: THREE.MeshBasicMaterial;
  private earthMesh!: THREE.Mesh;
  private launchPlume!: THREE.Mesh;
  private launchPlumeMat!: THREE.MeshBasicMaterial;

  private studioBgColor = new THREE.Color('#132238');
  private orbitEnvTex: THREE.Texture | null = null;

  private targetCamPos = new THREE.Vector3(5.6, 4.4, 6.2);
  private targetLookAt = new THREE.Vector3(0, 1.0, 0);
  private camLerpTimer = 0;

  private shakeTimer = 0;
  private shakeIntensity = 0;
  private elapsed = 0;

  private texturesToWarm: THREE.Texture[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = this.studioBgColor;
    this.scene.fog = new THREE.FogExp2('#132238', 0.012);

    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(44, w / Math.max(1, h), 0.1, 240);
    this.camera.position.copy(this.targetCamPos);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 18.0;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.target.copy(this.targetLookAt);

    // Post-processing: RenderPass -> selective UnrealBloomPass -> OutputPass
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(w * 0.5, h * 0.5), 0.18, 0.38, 0.94);
    this.composer.addPass(bloom);
    this.composer.addPass(new OutputPass());

    this.setupLights();
    this.scene.add(this.studioGroup, this.fairingGroup, this.orbitGroup, this.spacecraftMount);

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  private setupLights(): void {
    // Constant 3-point lighting rig (never toggled mid-game to avoid shader recompiles)
    const hemi = new THREE.HemisphereLight('#c4dcff', '#1b2b44', 1.25);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff4de', 2.4);
    key.position.set(7.5, 11.0, 6.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 32;
    const d = 7.5;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight('#4ec8ff', 0.85);
    rim.position.set(-8.0, 5.5, -7.0);
    this.scene.add(rim);
  }

  public async initAssets(): Promise<void> {
    const texLoader = new THREE.TextureLoader();
    const gltfLoader = new GLTFLoader();

    const [goldTex, slateTex, earthTex, pedestalGltf, busGltf, fairingGltf] = await Promise.all([
      texLoader.loadAsync('assets/textures/gold_mirror_albedo.jpg'),
      texLoader.loadAsync('assets/textures/slate_backing_albedo.jpg'),
      texLoader.loadAsync('assets/textures/earth_horizon.jpg'),
      gltfLoader.loadAsync('assets/models/cleanroom_pedestal.glb'),
      gltfLoader.loadAsync('assets/models/spacecraft_bus.glb'),
      gltfLoader.loadAsync('assets/models/fairing_base.glb'),
    ]);

    goldTex.colorSpace = THREE.SRGBColorSpace;
    goldTex.wrapS = goldTex.wrapT = THREE.RepeatWrapping;
    slateTex.colorSpace = THREE.SRGBColorSpace;
    slateTex.wrapS = slateTex.wrapT = THREE.RepeatWrapping;

    earthTex.colorSpace = THREE.SRGBColorSpace;
    earthTex.mapping = THREE.EquirectangularReflectionMapping;
    this.orbitEnvTex = earthTex;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envRT = pmrem.fromEquirectangular(earthTex);
    this.scene.environment = envRT.texture;
    this.scene.environmentIntensity = 0.65;
    pmrem.dispose();

    this.texturesToWarm.push(goldTex, slateTex, earthTex);

    // Origami dynamic spacecraft array
    this.origami = new OrigamiMeshBuilder(goldTex, slateTex);
    this.spacecraftMount.add(this.origami.group);

    // Spacecraft central actuator bus attached below the origami array
    this.busModel = busGltf.scene;
    this.busModel.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.busModel.position.set(0, -0.78, 0);
    this.spacecraftMount.add(this.busModel);

    // Studio cleanroom environment
    this.pedestalModel = pedestalGltf.scene;
    this.pedestalModel.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.studioGroup.add(this.pedestalModel);
    this.buildStudioCleanroomFloor();

    // Fairing test bay environment
    this.fairingBaseModel = fairingGltf.scene;
    this.fairingBaseModel.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.fairingGroup.add(this.fairingBaseModel);
    this.buildTranslucentFairing();
    this.fairingGroup.visible = false;

    // Orbital space environment
    this.buildOrbitalVista(earthTex);
    this.orbitGroup.visible = false;

    this.resize();
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer,
      textures: this.texturesToWarm,
    });
  }

  private buildStudioCleanroomFloor(): void {
    const floorGeo = new THREE.CircleGeometry(24, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#101d33',
      metalness: 0.3,
      roughness: 0.72,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    this.studioGroup.add(floor);

    const grid = new THREE.GridHelper(28, 28, '#2b4b75', '#172844');
    grid.position.y = 0.005;
    this.studioGroup.add(grid);

    // Subtle grounded contact shadow beneath pedestal
    const shadowGeo = new THREE.PlaneGeometry(6.4, 6.4);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      uniforms: { uOpacity: { value: 0.5 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float alpha = (1.0 - smoothstep(0.25, 1.0, d)) * uOpacity;
          gl_FragColor = vec4(0.02, 0.03, 0.06, alpha);
        }
      `,
    });
    const contact = new THREE.Mesh(shadowGeo, shadowMat);
    contact.position.y = 0.01;
    this.studioGroup.add(contact);
  }

  private buildTranslucentFairing(): void {
    // 5.0m rocket fairing (radius 2.3m usable bay = 4.6m diameter, 5.2m height)
    const bayRadius = 2.3;
    const bayHeight = 5.0;

    this.fairingShellMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#6ec8ff'),
      emissive: new THREE.Color('#134678'),
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.16,
      roughness: 0.15,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const cylGeo = new THREE.CylinderGeometry(bayRadius, bayRadius, bayHeight, 36, 1, true);
    const cyl = new THREE.Mesh(cylGeo, this.fairingShellMat);
    cyl.position.y = 0.55 + bayHeight * 0.5;
    this.fairingGroup.add(cyl);

    // Ogive nose cone cap
    const coneGeo = new THREE.ConeGeometry(bayRadius, 2.2, 36, 1, true);
    const cone = new THREE.Mesh(coneGeo, this.fairingShellMat);
    cone.position.y = 0.55 + bayHeight + 1.1;
    this.fairingGroup.add(cone);

    // Crisp structural tolerance rings
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#38d6f5',
      transparent: true,
      opacity: 0.65,
    });
    for (let i = 0; i < 4; i++) {
      const rMesh = new THREE.Mesh(new THREE.TorusGeometry(bayRadius + 0.02, 0.028, 8, 48), ringMat.clone());
      rMesh.rotation.x = Math.PI / 2;
      rMesh.position.y = 0.75 + i * 1.55;
      this.fairingRings.push(rMesh);
      this.fairingGroup.add(rMesh);
    }

    // Red fairing crunch impact ring (hidden unless crunch triggered)
    this.crunchRingMat = new THREE.MeshBasicMaterial({
      color: '#ff2b40',
      transparent: true,
      opacity: 0.0,
    });
    this.crunchRing = new THREE.Mesh(
      new THREE.TorusGeometry(bayRadius + 0.08, 0.09, 12, 48),
      this.crunchRingMat
    );
    this.crunchRing.rotation.x = Math.PI / 2;
    this.crunchRing.position.y = 2.4;
    this.fairingGroup.add(this.crunchRing);

    // Rocket launch exhaust plume beneath fairing base
    const plumeGeo = new THREE.ConeGeometry(1.4, 4.5, 20);
    plumeGeo.rotateX(Math.PI);
    this.launchPlumeMat = new THREE.MeshBasicMaterial({
      color: '#ffbe55',
      transparent: true,
      opacity: 0.0,
    });
    this.launchPlume = new THREE.Mesh(plumeGeo, this.launchPlumeMat);
    this.launchPlume.position.y = -2.3;
    this.fairingGroup.add(this.launchPlume);
  }

  private buildOrbitalVista(earthTex: THREE.Texture): void {
    // Crisp starfield points
    const starCount = 900;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 45 + Math.random() * 65;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#e8f4ff',
      size: 0.35,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    this.orbitGroup.add(stars);

    // Glowing curved Earth sphere far below the spacecraft
    const earthGeo = new THREE.SphereGeometry(28, 48, 32);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      color: '#6bb8ff',
      roughness: 0.7,
      metalness: 0.05,
      emissive: '#0e3668',
      emissiveIntensity: 0.45,
    });
    this.earthMesh = new THREE.Mesh(earthGeo, earthMat);
    this.earthMesh.position.set(0, -31.5, -8);
    this.orbitGroup.add(this.earthMesh);

    // Atmospheric Fresnel rim glow halo around Earth
    const atmoGeo = new THREE.SphereGeometry(28.7, 48, 32);
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(0.24, 0.68, 1.0, 1.0) * intensity * 1.4;
        }
      `,
    });
    const atmo = new THREE.Mesh(atmoGeo, atmoMat);
    atmo.position.copy(this.earthMesh.position);
    this.orbitGroup.add(atmo);
  }

  public setPhaseVisuals(phase: GamePhase): void {
    const isOrbit = phase === 'orbit' || phase === 'mission_complete';
    const isFairing = phase === 'fairing_test' || phase === 'launching';

    this.studioGroup.visible = !isOrbit && !isFairing;
    this.fairingGroup.visible = isFairing;
    this.orbitGroup.visible = isOrbit;

    if (isOrbit && this.orbitEnvTex) {
      this.scene.background = this.orbitEnvTex;
      if (this.scene.fog instanceof THREE.FogExp2) this.scene.fog.density = 0.0002;
    } else {
      this.scene.background = this.studioBgColor;
      if (this.scene.fog instanceof THREE.FogExp2) this.scene.fog.density = 0.014;
    }

    // Reset fairing feedback colors
    this.setFairingFeedback('neutral');
    this.launchPlumeMat.opacity = 0;
    this.fairingGroup.position.set(0, 0, 0);

    // Camera framing per phase
    if (phase === 'title') {
      this.animateCameraTo(new THREE.Vector3(5.6, 4.2, 6.2), new THREE.Vector3(0, 1.1, 0));
      this.spacecraftMount.position.set(0, 1.18, 0);
      this.spacecraftMount.rotation.set(0, 0, 0);
      this.controls.maxPolarAngle = Math.PI * 0.48;
    } else if (phase === 'studio') {
      this.animateCameraTo(new THREE.Vector3(4.8, 4.1, 5.8), new THREE.Vector3(0.45, 1.1, 0));
      this.spacecraftMount.position.set(0, 1.18, 0);
      this.spacecraftMount.rotation.set(0, 0, 0);
      this.controls.maxPolarAngle = Math.PI * 0.48;
    } else if (phase === 'fairing_test') {
      this.animateCameraTo(new THREE.Vector3(6.8, 4.8, 7.6), new THREE.Vector3(0, 2.7, 0));
      this.spacecraftMount.position.set(0, 6.6, 0);
      this.spacecraftMount.rotation.set(0, 0, 0);
      this.controls.maxPolarAngle = Math.PI * 0.49;
    } else if (phase === 'launching') {
      this.animateCameraTo(new THREE.Vector3(8.5, 4.0, 9.5), new THREE.Vector3(0, 3.8, 0));
    } else if (phase === 'orbit') {
      this.animateCameraTo(new THREE.Vector3(5.2, 4.0, 6.2), new THREE.Vector3(0, 0.3, 0));
      this.spacecraftMount.position.set(0, 0.5, 0);
      this.spacecraftMount.rotation.set(0.18, 0, 0);
      this.controls.maxPolarAngle = Math.PI * 0.85;
    }
  }

  public setFairingFeedback(state: 'neutral' | 'pass' | 'crunch'): void {
    const ringHex =
      state === 'crunch' ? '#ff2b40' : state === 'pass' ? '#34d399' : '#38d6f5';
    const shellHex =
      state === 'crunch' ? '#ff3b4f' : state === 'pass' ? '#34d399' : '#6ec8ff';

    this.fairingShellMat.color.set(shellHex);
    this.fairingShellMat.opacity = state === 'crunch' ? 0.28 : 0.16;
    for (const r of this.fairingRings) {
      (r.material as THREE.MeshBasicMaterial).color.set(ringHex);
    }
    this.crunchRingMat.opacity = state === 'crunch' ? 0.92 : 0.0;
  }

  public triggerCrunchShake(): void {
    this.shakeTimer = 0.55;
    this.shakeIntensity = 0.24;
  }

  public setFairingDropProgress(t: number): void {
    // Lowers folded spacecraft from y=6.6 down to payload adapter clamp at y=1.35
    const y = THREE.MathUtils.lerp(6.6, 1.4, THREE.MathUtils.smoothstep(t, 0, 1));
    this.spacecraftMount.position.y = y;
    this.crunchRing.position.y = y + 0.5;
  }

  public setLaunchProgress(t: number): void {
    const lift = t * t * 18.0;
    this.fairingGroup.position.y = lift;
    this.spacecraftMount.position.y = 1.4 + lift;
    this.launchPlumeMat.opacity = Math.min(0.9, t * 2.5);
    const flick = 0.9 + Math.sin(this.elapsed * 45) * 0.15;
    this.launchPlume.scale.set(flick, 1 + t * 0.8, flick);
  }

  public updateOrigami(solution: OrigamiSolution): void {
    this.origami.updateFromSolution(solution);
  }

  public animateCameraTo(pos: THREE.Vector3, lookAt: THREE.Vector3): void {
    this.targetCamPos.copy(pos);
    this.targetLookAt.copy(lookAt);
    this.camLerpTimer = 0.9;
  }

  public tick(dt: number, phase: GamePhase): void {
    this.elapsed += dt;
    this.origami.tick(dt);

    if (phase === 'title') {
      // Gentle showcase orbit on title screen
      const angle = this.elapsed * 0.22;
      this.camera.position.set(Math.cos(angle) * 6.8, 4.1, Math.sin(angle) * 6.8);
      this.controls.target.set(0, 1.15, 0);
    } else if (this.camLerpTimer > 0) {
      this.camLerpTimer = Math.max(0, this.camLerpTimer - dt);
      const alpha = Math.min(1, dt * 5.2);
      this.camera.position.lerp(this.targetCamPos, alpha);
      this.controls.target.lerp(this.targetLookAt, alpha);
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const mag = this.shakeIntensity * (this.shakeTimer / 0.55);
      this.camera.position.x += (Math.random() - 0.5) * mag;
      this.camera.position.y += (Math.random() - 0.5) * mag;
    }

    if (this.orbitGroup.visible && this.earthMesh) {
      this.earthMesh.rotation.y += dt * 0.015;
      this.spacecraftMount.rotation.y += dt * 0.08;
    }

    if (this.crunchRingMat.opacity > 0.05) {
      const pulse = 0.7 + 0.3 * Math.sin(this.elapsed * 14);
      this.crunchRingMat.opacity = pulse;
    }

    this.controls.update();
    this.composer.render();
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;

    this.camera.aspect = w / h;
    // Slight FOV widening on portrait phones so the full mirror stays framed
    this.camera.fov = w < h ? 54 : 44;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
  }
}
