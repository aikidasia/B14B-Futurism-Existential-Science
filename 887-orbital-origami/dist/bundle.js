// src/main.ts
import * as THREE4 from "three";

// src/concepts.ts
var MISSIONS = {
  telescope: {
    id: "telescope",
    code: "MISSION 01 \u2022 HELIOS-65",
    name: "6.5m Space Telescope Mirror",
    shortName: "6.5m Mirror",
    unfoldedSpanMeters: 6.5,
    studioSpanUnits: 4.8,
    fairingBayDiameterM: 4.6,
    fairingBayHeightM: 5.2,
    defaultCols: 2,
    defaultRows: 2,
    defaultAlphaDeg: 68,
    defaultKawasakiOffsetDeg: 6,
    defaultFoldProgress: 0.25,
    description: "Pack a 6.5-meter gold-coated segmented space telescope mirror inside a 5-meter rocket fairing (4.6m usable bay)."
  },
  sail: {
    id: "sail",
    code: "MISSION 02 \u2022 AETHER-100",
    name: "100m Deep-Space Solar Sail",
    shortName: "100m Solar Sail",
    unfoldedSpanMeters: 100,
    studioSpanUnits: 5.6,
    fairingBayDiameterM: 4.6,
    fairingBayHeightM: 5.2,
    defaultCols: 4,
    defaultRows: 4,
    defaultAlphaDeg: 64,
    defaultKawasakiOffsetDeg: -8,
    defaultFoldProgress: 0.2,
    description: "Compress a massive 100-meter reflective solar sail into the same 5-meter rocket fairing using high-density Miura-Ori creases."
  }
};
var CONCEPTS = {
  welcome: {
    id: "welcome",
    tag: "STEP 1 \u2022 THE ENGINEERING CHALLENGE",
    title: "How Do You Fit a Giant Spacecraft in a Rocket?",
    body: "A giant space telescope mirror is 6.5 meters wide\u2014bigger than a school bus! Yet the nose cone of our rocket (called a fairing) only has 4.6 meters of usable space inside. Aerospace engineers borrow ancient Japanese origami math to fold rigid gold panels flat without breaking them.",
    tip: "Your Goal: Fix the crease math, fold the spacecraft compactly, pass the 5m Fairing Fit Test, and unfurl it in orbit!"
  },
  miura_ori: {
    id: "miura_ori",
    tag: "STEP 2 \u2022 MIURA-ORI FOLDING",
    title: "What Is Miura-Ori?",
    body: "Invented by astrophysicist Koryo Miura, Miura-Ori divides a flat surface into a zig-zag grid of identical parallelograms. Unlike an ordinary map that folds one direction at a time, Miura-Ori shrinks in length AND width simultaneously when you push two opposite corners together.",
    tip: "Try dragging the Fold Compression slider and choosing a denser Crease Grid (like 4\xD74 or 6\xD76) to pack the panels smaller!"
  },
  kawasaki: {
    id: "kawasaki",
    tag: "STEP 3 \u2022 KAWASAKI\u2019S THEOREM",
    title: "The 180\xB0 Rule for Flat Folding",
    body: "For a folded sheet to lie completely flat without tearing or jamming, every interior crease intersection must obey Kawasaki\u2019s Theorem: the alternating angles around the corner must add up to exactly 180\xB0 (\u03B8\u2081 + \u03B8\u2083 = 180\xB0).",
    tip: "Right now your Vertex Balance is slightly skewed! Slide Vertex Balance until \u03B8\u2081 + \u03B8\u2083 = 180.0\xB0 and watch the red stress vanish."
  },
  xray_stress: {
    id: "xray_stress",
    tag: "STEP 4 \u2022 X-RAY STRESS SCAN",
    title: "Spotting Hidden Structural Strain",
    body: "Real deployable-structures engineers run stress simulations before launching. Turn on X-Ray mode anytime to see through the gold panels: cool cyan and green creases mean smooth, safe motion; glowing RED lines warn you where panels are binding or colliding.",
    tip: "You can also tap lines on the 2D Crease Blueprint to flip Mountain and Valley folds\u2014see what happens when you break the pattern!"
  },
  fairing_envelope: {
    id: "fairing_envelope",
    tag: "LAUNCH SAFETY \u2022 ROCKET FAIRING",
    title: "Avoiding a Fairing Crunch",
    body: "The rocket fairing protects delicate gold mirrors from supersonic air during liftoff. If your folded spacecraft is even a few centimeters too wide, tall, or stressed, the fairing walls will crush it during integration\u2014a catastrophic Fairing Crunch!",
    tip: "Keep Packed Diameter under 4.60m, Height under 5.20m, and Kawasaki Stress at LOW before launching."
  },
  single_dof: {
    id: "single_dof",
    tag: "ORBITAL MECHANICS \u2022 1-DOF DEPLOYMENT",
    title: "One Motor Pull to Unfurl Everything",
    body: "Motors are heavy and can freeze in deep space. Because Miura-Ori has a Single Degree of Freedom (1-DOF), every hinge is mechanically linked\u2014pulling just ONE actuator motor smoothly unfolds the entire mirror array in perfect synchronization!",
    tip: "Hold the Actuator Motor button (or Spacebar) until deployment reaches 100% and locks into orbit."
  },
  solar_sail: {
    id: "solar_sail",
    tag: "MISSION 02 \u2022 100m SOLAR SAIL",
    title: "Sailing on Pure Sunlight",
    body: "A solar sail uses ultra-thin reflective gold film to catch gentle pressure from photons of sunlight\u2014no rocket fuel needed! Packing a 100-meter sail (longer than a football field) into a 5-meter fairing requires a high-density 6\xD76 Miura-Ori crease pattern and perfect 180\xB0 Kawasaki balance.",
    tip: "Switch to a 6\xD76 crease grid, align Kawasaki to 180\xB0, and compress tightly to fit the 4.60m bay!"
  }
};
var ONBOARDING_SEQUENCE = [
  "welcome",
  "miura_ori",
  "kawasaki",
  "xray_stress"
];

// src/origamiMath.ts
var DEG2RAD = Math.PI / 180;
function solveMiuraOri(params, mission) {
  const cols = Math.max(2, Math.min(8, Math.round(params.cols)));
  const rows = Math.max(2, Math.min(8, Math.round(params.rows)));
  const alphaDeg = Math.max(50, Math.min(82, params.alphaDeg));
  const alpha = alphaDeg * DEG2RAD;
  const kawasakiOffsetDeg = Math.max(-12, Math.min(12, params.kawasakiOffsetDeg));
  const foldProgress = Math.max(0, Math.min(1, params.foldProgress));
  const theta = foldProgress * (Math.PI * 0.465);
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const sinA = Math.sin(alpha);
  const tanA = Math.tan(alpha);
  const a = mission.studioSpanUnits / cols;
  const b = mission.studioSpanUnits * 0.92 / (rows * sinA);
  const L = a * Math.sqrt(Math.max(1e-6, 1 - sinT * sinT * sinA * sinA));
  const H = a * sinT * sinA;
  const denom = Math.sqrt(1 + cosT * cosT * tanA * tanA);
  const V = b / denom;
  const S = b * cosT * tanA / denom;
  const kawasakiSumDeg = 180 + kawasakiOffsetDeg * 2;
  const kawasakiErrorRatio = Math.min(1, Math.abs(kawasakiOffsetDeg) / 10);
  const kawasakiValid = Math.abs(kawasakiOffsetDeg) <= 0.75;
  const maekawaValid = params.flippedCreases.size === 0;
  const nx = cols + 1;
  const ny = rows + 1;
  const vertices = new Float32Array(nx * ny * 3);
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  const warpAmp = kawasakiErrorRatio * foldProgress * 0.42;
  for (let j = 0; j < ny; j++) {
    const zigParity = j % 2;
    for (let i = 0; i < nx; i++) {
      const ridgeParity = i % 2;
      let x = i * L + zigParity * V;
      let y = ridgeParity * H;
      let z = j * S;
      if (warpAmp > 1e-3) {
        const sign = (i + j) % 2 === 0 ? 1 : -1;
        const distFromCenter = Math.hypot(i - cols * 0.5, j - rows * 0.5);
        y += sign * warpAmp * (0.35 + 0.18 * distFromCenter);
        x += kawasakiOffsetDeg * 0.012 * foldProgress * (j - rows * 0.5);
      }
      const idx = (j * nx + i) * 3;
      vertices[idx] = x;
      vertices[idx + 1] = y;
      vertices[idx + 2] = z;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
  }
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  for (let k = 0; k < vertices.length; k += 3) {
    vertices[k] -= cx;
    vertices[k + 1] -= minY;
    vertices[k + 2] -= cz;
  }
  const studioWidth = maxX - minX;
  const studioDepth = maxZ - minZ;
  const studioHeight = maxY - minY;
  const studioRadius = Math.hypot(studioWidth * 0.5, studioDepth * 0.5);
  const creases = [];
  let maxStress = 0;
  const kawasakiStress = Math.min(1, kawasakiErrorRatio * (0.25 + 0.95 * foldProgress));
  const getUV = (i, j) => {
    const zigShift = j % 2 * (0.32 * Math.cos(alpha));
    const u = (i + zigShift) / (cols + 0.35);
    const v = j / rows;
    return [u, v];
  };
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < cols; i++) {
      const id = `h_${i}_${j}`;
      const isBorder = j === 0 || j === rows;
      const baseMountain = (i + j) % 2 === 0;
      const isFlipped = !isBorder && params.flippedCreases.has(id);
      const isMountain = isFlipped ? !baseMountain : baseMountain;
      let stress = 0;
      if (!isBorder) {
        stress = Math.max(kawasakiStress, isFlipped ? 0.55 + 0.45 * foldProgress : 0);
      } else {
        stress = kawasakiStress * 0.35;
      }
      if (stress > maxStress) maxStress = stress;
      const idx1 = (j * nx + i) * 3;
      const idx2 = (j * nx + (i + 1)) * 3;
      const [u1, v1] = getUV(i, j);
      const [u2, v2] = getUV(i + 1, j);
      creases.push({
        id,
        x1: vertices[idx1],
        y1: vertices[idx1 + 1],
        z1: vertices[idx1 + 2],
        x2: vertices[idx2],
        y2: vertices[idx2 + 1],
        z2: vertices[idx2 + 2],
        u1,
        v1,
        u2,
        v2,
        isMountain,
        isBorder,
        isFlipped,
        stress
      });
    }
  }
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < rows; j++) {
      const id = `v_${i}_${j}`;
      const isBorder = i === 0 || i === cols;
      const baseMountain = i % 2 === 1;
      const isFlipped = !isBorder && params.flippedCreases.has(id);
      const isMountain = isFlipped ? !baseMountain : baseMountain;
      let stress = 0;
      if (!isBorder) {
        stress = Math.max(kawasakiStress, isFlipped ? 0.55 + 0.45 * foldProgress : 0);
      } else {
        stress = kawasakiStress * 0.35;
      }
      if (stress > maxStress) maxStress = stress;
      const idx1 = (j * nx + i) * 3;
      const idx2 = ((j + 1) * nx + i) * 3;
      const [u1, v1] = getUV(i, j);
      const [u2, v2] = getUV(i, j + 1);
      creases.push({
        id,
        x1: vertices[idx1],
        y1: vertices[idx1 + 1],
        z1: vertices[idx1 + 2],
        x2: vertices[idx2],
        y2: vertices[idx2 + 1],
        z2: vertices[idx2 + 2],
        u1,
        v1,
        u2,
        v2,
        isMountain,
        isBorder,
        isFlipped,
        stress
      });
    }
  }
  const meterScale = mission.unfoldedSpanMeters / mission.studioSpanUnits;
  const rawDiamM = Math.hypot(studioWidth, studioDepth) * meterScale;
  const rawHeightM = Math.max(0.35, studioHeight * meterScale);
  let packedDiameterM = rawDiamM;
  let packedHeightM = rawHeightM;
  if (mission.id === "sail") {
    const densityFactor = cols * rows / 36;
    const packRatio = (studioWidth / mission.studioSpanUnits + studioDepth / mission.studioSpanUnits) * 0.5;
    const pleatCompression = 1 / (1 + foldProgress * densityFactor * 16.5);
    packedDiameterM = Math.max(2.1, mission.unfoldedSpanMeters * packRatio * pleatCompression * 0.85);
    packedHeightM = Math.max(1.2, Math.min(8.5, mission.unfoldedSpanMeters / (cols * 3.8) * (0.25 + 0.75 * foldProgress) * (1.25 - 0.35 * densityFactor)));
  } else {
    const densityBonus = cols >= 4 && rows >= 4 ? 0.78 : 1.08;
    packedDiameterM = Math.max(1.8, rawDiamM * 0.74 * densityBonus);
    packedHeightM = Math.max(0.6, rawHeightM * 0.88);
  }
  if (!kawasakiValid || !maekawaValid) {
    packedDiameterM += 0.35 * maxStress;
  }
  const compressionPercent = Math.max(
    0,
    Math.min(99, Math.round((1 - packedDiameterM / mission.unfoldedSpanMeters) * 100))
  );
  return {
    vertices,
    cols,
    rows,
    creases,
    kawasakiSumDeg,
    kawasakiValid,
    maekawaValid,
    maxStress,
    packedDiameterM,
    packedHeightM,
    studioRadius,
    studioHeight,
    compressionPercent
  };
}
function evaluateFairingFit(solution, mission) {
  const fitsDiameter = solution.packedDiameterM <= mission.fairingBayDiameterM;
  const fitsHeight = solution.packedHeightM <= mission.fairingBayHeightM;
  const stressSafe = solution.kawasakiValid && solution.maekawaValid && solution.maxStress < 0.25;
  const passed = fitsDiameter && fitsHeight && stressSafe;
  let reason = "Clean clearance inside the 5.0m rocket fairing! Ready for orbital launch.";
  if (!stressSafe) {
    if (!solution.kawasakiValid) {
      reason = `FAIRING CRUNCH! Kawasaki's Theorem violated (\u03B8\u2081+\u03B8\u2083 = ${solution.kawasakiSumDeg.toFixed(1)}\xB0 instead of 180\xB0). Binding panels jammed against the fairing wall!`;
    } else {
      reason = "FAIRING CRUNCH! Flipped Mountain/Valley creases broke flat-foldability and caused panels to collide!";
    }
  } else if (!fitsDiameter) {
    reason = `FAIRING CRUNCH! Packed diameter (${solution.packedDiameterM.toFixed(2)}m) exceeds the ${mission.fairingBayDiameterM.toFixed(2)}m fairing bay. Increase Fold Compression or Crease Grid Density!`;
  } else if (!fitsHeight) {
    reason = `FAIRING CRUNCH! Packed height (${solution.packedHeightM.toFixed(2)}m) exceeds the ${mission.fairingBayHeightM.toFixed(2)}m fairing bay. Adjust Miura Angle (\u03B1) or increase Grid Density!`;
  }
  return {
    fitsDiameter,
    fitsHeight,
    stressSafe,
    passed,
    packedDiameterM: solution.packedDiameterM,
    packedHeightM: solution.packedHeightM,
    reason
  };
}

// src/sceneManager.ts
import * as THREE3 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// src/origamiMesh.ts
import * as THREE from "three";
var MAX_CREASES = 220;
var MAX_VERTICES_SPHERES = 100;
var OrigamiMeshBuilder = class {
  group = new THREE.Group();
  topMesh;
  bottomMesh;
  topGeo;
  bottomGeo;
  goldMat;
  slateMat;
  xrayMat;
  creaseInstanced;
  creaseMat;
  stressNodesInstanced;
  stressNodeMat;
  xrayMode = false;
  pulseTime = 0;
  lastSolution = null;
  dummyObj = new THREE.Object3D();
  upVec = new THREE.Vector3(0, 1, 0);
  dirVec = new THREE.Vector3();
  midVec = new THREE.Vector3();
  p1 = new THREE.Vector3();
  p2 = new THREE.Vector3();
  tmpColor = new THREE.Color();
  constructor(goldTex, slateTex) {
    this.group.name = "OrigamiSpacecraftArray";
    this.goldMat = new THREE.MeshStandardMaterial({
      map: goldTex,
      color: new THREE.Color("#ffd66b"),
      metalness: 0.86,
      roughness: 0.29,
      side: THREE.FrontSide
    });
    this.slateMat = new THREE.MeshStandardMaterial({
      map: slateTex,
      color: new THREE.Color("#7ca3cc"),
      metalness: 0.45,
      roughness: 0.44,
      side: THREE.FrontSide
    });
    this.xrayMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2572b8"),
      emissive: new THREE.Color("#134678"),
      emissiveIntensity: 0.55,
      metalness: 0.15,
      roughness: 0.25,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this.topGeo = new THREE.BufferGeometry();
    this.bottomGeo = new THREE.BufferGeometry();
    const seedPos = new Float32Array([0, 0, 0, 0.1, 0, 0, 0, 0, 0.1]);
    const seedUv = new Float32Array([0, 0, 1, 0, 0, 1]);
    this.topGeo.setAttribute("position", new THREE.BufferAttribute(seedPos, 3));
    this.topGeo.setAttribute("uv", new THREE.BufferAttribute(seedUv, 2));
    this.topGeo.computeVertexNormals();
    this.bottomGeo.setAttribute("position", new THREE.BufferAttribute(seedPos.slice(), 3));
    this.bottomGeo.setAttribute("uv", new THREE.BufferAttribute(seedUv.slice(), 2));
    this.bottomGeo.computeVertexNormals();
    this.topMesh = new THREE.Mesh(this.topGeo, this.goldMat);
    this.topMesh.castShadow = true;
    this.topMesh.receiveShadow = true;
    this.bottomMesh = new THREE.Mesh(this.bottomGeo, this.slateMat);
    this.bottomMesh.castShadow = true;
    this.bottomMesh.receiveShadow = true;
    this.group.add(this.topMesh, this.bottomMesh);
    const cylGeo = new THREE.CylinderGeometry(0.017, 0.017, 1, 6, 1);
    this.creaseMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff")
    });
    this.creaseInstanced = new THREE.InstancedMesh(cylGeo, this.creaseMat, MAX_CREASES);
    this.creaseInstanced.count = 0;
    this.creaseInstanced.frustumCulled = false;
    const initMat = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < MAX_CREASES; i++) {
      this.creaseInstanced.setMatrixAt(i, initMat);
      this.creaseInstanced.setColorAt(i, new THREE.Color("#38d6f5"));
    }
    this.creaseInstanced.instanceMatrix.needsUpdate = true;
    if (this.creaseInstanced.instanceColor) {
      this.creaseInstanced.instanceColor.needsUpdate = true;
    }
    this.group.add(this.creaseInstanced);
    const sphereGeo = new THREE.SphereGeometry(0.06, 10, 8);
    this.stressNodeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff")
    });
    this.stressNodesInstanced = new THREE.InstancedMesh(
      sphereGeo,
      this.stressNodeMat,
      MAX_VERTICES_SPHERES
    );
    this.stressNodesInstanced.count = 0;
    this.stressNodesInstanced.frustumCulled = false;
    for (let i = 0; i < MAX_VERTICES_SPHERES; i++) {
      this.stressNodesInstanced.setMatrixAt(i, initMat);
      this.stressNodesInstanced.setColorAt(i, new THREE.Color("#34d399"));
    }
    this.stressNodesInstanced.instanceMatrix.needsUpdate = true;
    if (this.stressNodesInstanced.instanceColor) {
      this.stressNodesInstanced.instanceColor.needsUpdate = true;
    }
    this.group.add(this.stressNodesInstanced);
  }
  setXrayMode(enabled) {
    if (this.xrayMode === enabled) return;
    this.xrayMode = enabled;
    this.topMesh.material = enabled ? this.xrayMat : this.goldMat;
    this.bottomMesh.visible = !enabled;
    if (this.lastSolution) {
      this.updateColors(this.lastSolution);
    }
  }
  getXrayMode() {
    return this.xrayMode;
  }
  updateFromSolution(solution) {
    this.lastSolution = solution;
    const { vertices, cols, rows, creases } = solution;
    const nx = cols + 1;
    const quadCount = cols * rows;
    const triVertCount = quadCount * 6;
    const topPositions = new Float32Array(triVertCount * 3);
    const topUvs = new Float32Array(triVertCount * 2);
    const botPositions = new Float32Array(triVertCount * 3);
    const botUvs = new Float32Array(triVertCount * 2);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const d = new THREE.Vector3();
    const ab = new THREE.Vector3();
    const ac = new THREE.Vector3();
    const norm = new THREE.Vector3();
    const halfThick = 0.011;
    let ptr = 0;
    let uvPtr = 0;
    const readV = (i, j, out) => {
      const idx = (j * nx + i) * 3;
      out.set(vertices[idx], vertices[idx + 1], vertices[idx + 2]);
    };
    const writeTri = (arr, uvArr, v0, v1, v2, uv0, uv1, uv2, offset, pIdx, uIdx) => {
      arr[pIdx] = v0.x + offset.x;
      arr[pIdx + 1] = v0.y + offset.y;
      arr[pIdx + 2] = v0.z + offset.z;
      arr[pIdx + 3] = v1.x + offset.x;
      arr[pIdx + 4] = v1.y + offset.y;
      arr[pIdx + 5] = v1.z + offset.z;
      arr[pIdx + 6] = v2.x + offset.x;
      arr[pIdx + 7] = v2.y + offset.y;
      arr[pIdx + 8] = v2.z + offset.z;
      uvArr[uIdx] = uv0[0];
      uvArr[uIdx + 1] = uv0[1];
      uvArr[uIdx + 2] = uv1[0];
      uvArr[uIdx + 3] = uv1[1];
      uvArr[uIdx + 4] = uv2[0];
      uvArr[uIdx + 5] = uv2[1];
    };
    const posOffset = new THREE.Vector3();
    const negOffset = new THREE.Vector3();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        readV(i, j, a);
        readV(i + 1, j, b);
        readV(i + 1, j + 1, c);
        readV(i, j + 1, d);
        ab.subVectors(d, a);
        ac.subVectors(b, a);
        norm.crossVectors(ab, ac).normalize();
        posOffset.copy(norm).multiplyScalar(halfThick);
        negOffset.copy(norm).multiplyScalar(-halfThick);
        writeTri(topPositions, topUvs, a, d, c, [0, 0], [0, 1], [1, 1], posOffset, ptr, uvPtr);
        writeTri(
          topPositions,
          topUvs,
          a,
          c,
          b,
          [0, 0],
          [1, 1],
          [1, 0],
          posOffset,
          ptr + 9,
          uvPtr + 6
        );
        writeTri(botPositions, botUvs, a, c, d, [0, 0], [1, 1], [0, 1], negOffset, ptr, uvPtr);
        writeTri(
          botPositions,
          botUvs,
          a,
          b,
          c,
          [0, 0],
          [1, 0],
          [1, 1],
          negOffset,
          ptr + 9,
          uvPtr + 6
        );
        ptr += 18;
        uvPtr += 12;
      }
    }
    this.topGeo.setAttribute("position", new THREE.BufferAttribute(topPositions, 3));
    this.topGeo.setAttribute("uv", new THREE.BufferAttribute(topUvs, 2));
    this.topGeo.computeVertexNormals();
    this.topGeo.computeBoundingSphere();
    this.bottomGeo.setAttribute("position", new THREE.BufferAttribute(botPositions, 3));
    this.bottomGeo.setAttribute("uv", new THREE.BufferAttribute(botUvs, 2));
    this.bottomGeo.computeVertexNormals();
    this.bottomGeo.computeBoundingSphere();
    const count = Math.min(creases.length, MAX_CREASES);
    this.creaseInstanced.count = count;
    for (let k = 0; k < count; k++) {
      const seg = creases[k];
      this.p1.set(seg.x1, seg.y1, seg.z1);
      this.p2.set(seg.x2, seg.y2, seg.z2);
      this.dirVec.subVectors(this.p2, this.p1);
      const len = this.dirVec.length();
      if (len < 1e-5) {
        this.dummyObj.scale.set(0, 0, 0);
      } else {
        this.midVec.addVectors(this.p1, this.p2).multiplyScalar(0.5);
        this.dummyObj.position.copy(this.midVec);
        this.dummyObj.quaternion.setFromUnitVectors(this.upVec, this.dirVec.normalize());
        const thickness = this.xrayMode ? seg.stress > 0.25 ? 1.85 : 1.35 : seg.stress > 0.35 ? 1.45 : 0.85;
        this.dummyObj.scale.set(thickness, len, thickness);
      }
      this.dummyObj.updateMatrix();
      this.creaseInstanced.setMatrixAt(k, this.dummyObj.matrix);
    }
    this.creaseInstanced.instanceMatrix.needsUpdate = true;
    let nodeIdx = 0;
    const showNodes = this.xrayMode || solution.maxStress > 0.25;
    if (showNodes) {
      for (let j = 1; j < rows; j++) {
        for (let i = 1; i < cols; i++) {
          if (nodeIdx >= MAX_VERTICES_SPHERES) break;
          const idx = (j * nx + i) * 3;
          this.dummyObj.position.set(vertices[idx], vertices[idx + 1], vertices[idx + 2]);
          this.dummyObj.quaternion.identity();
          const s = solution.kawasakiValid && solution.maekawaValid ? 0.85 : 1.35;
          this.dummyObj.scale.set(s, s, s);
          this.dummyObj.updateMatrix();
          this.stressNodesInstanced.setMatrixAt(nodeIdx, this.dummyObj.matrix);
          nodeIdx++;
        }
      }
    }
    this.stressNodesInstanced.count = nodeIdx;
    this.stressNodesInstanced.instanceMatrix.needsUpdate = true;
    this.updateColors(solution);
  }
  tick(dt) {
    this.pulseTime += dt;
    if (this.lastSolution && (this.xrayMode || this.lastSolution.maxStress > 0.25)) {
      this.updateColors(this.lastSolution);
    }
  }
  updateColors(solution) {
    const pulse = 0.72 + 0.28 * Math.sin(this.pulseTime * 7.5);
    const count = Math.min(solution.creases.length, MAX_CREASES);
    for (let k = 0; k < count; k++) {
      const seg = solution.creases[k];
      if (seg.stress > 0.25) {
        this.tmpColor.setRGB(1 * pulse + 0.15, 0.14 * (1 - seg.stress * 0.5), 0.18);
      } else if (this.xrayMode) {
        if (seg.isBorder) {
          this.tmpColor.set("#58a6ff");
        } else if (seg.isMountain) {
          this.tmpColor.set("#34d399");
        } else {
          this.tmpColor.set("#38d6f5");
        }
      } else {
        if (seg.isBorder) {
          this.tmpColor.set("#d8b25a");
        } else if (seg.isMountain) {
          this.tmpColor.set("#f5c85c");
        } else {
          this.tmpColor.set("#38d6f5");
        }
      }
      this.creaseInstanced.setColorAt(k, this.tmpColor);
    }
    if (this.creaseInstanced.instanceColor) {
      this.creaseInstanced.instanceColor.needsUpdate = true;
    }
    const nodeColor = solution.kawasakiValid && solution.maekawaValid ? new THREE.Color("#34d399") : new THREE.Color(1 * pulse + 0.15, 0.12, 0.18);
    for (let n = 0; n < this.stressNodesInstanced.count; n++) {
      this.stressNodesInstanced.setColorAt(n, nodeColor);
    }
    if (this.stressNodesInstanced.instanceColor) {
      this.stressNodesInstanced.instanceColor.needsUpdate = true;
    }
  }
};

// src/shaderWarmup.ts
import * as THREE2 from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  composer,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE2.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE2.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  const prevTarget = renderer.getRenderTarget();
  const usesOffscreenPass = composer !== void 0 && composer.passes.filter((pass) => pass.enabled).length > 1;
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE2.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE2.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    if (usesOffscreenPass && composer) {
      renderer.setRenderTarget(composer.readBuffer);
    }
    await renderer.compileAsync(scene, camera);
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/sceneManager.ts
var SceneManager = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE3.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE3.SRGBColorSpace;
    this.renderer.toneMapping = THREE3.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE3.PCFShadowMap;
    this.scene = new THREE3.Scene();
    this.scene.background = this.studioBgColor;
    this.scene.fog = new THREE3.FogExp2("#132238", 0.012);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    this.camera = new THREE3.PerspectiveCamera(44, w / Math.max(1, h), 0.1, 240);
    this.camera.position.copy(this.targetCamPos);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 18;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.target.copy(this.targetLookAt);
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    const bloom = new UnrealBloomPass(new THREE3.Vector2(w * 0.5, h * 0.5), 0.18, 0.38, 0.94);
    this.composer.addPass(bloom);
    this.composer.addPass(new OutputPass());
    this.setupLights();
    this.scene.add(this.studioGroup, this.fairingGroup, this.orbitGroup, this.spacecraftMount);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
  canvas;
  renderer;
  scene;
  camera;
  controls;
  composer;
  origami;
  studioGroup = new THREE3.Group();
  fairingGroup = new THREE3.Group();
  orbitGroup = new THREE3.Group();
  spacecraftMount = new THREE3.Group();
  busModel = null;
  pedestalModel = null;
  fairingBaseModel = null;
  fairingShellMat;
  fairingRings = [];
  crunchRing;
  crunchRingMat;
  earthMesh;
  launchPlume;
  launchPlumeMat;
  studioBgColor = new THREE3.Color("#132238");
  orbitEnvTex = null;
  targetCamPos = new THREE3.Vector3(5.6, 4.4, 6.2);
  targetLookAt = new THREE3.Vector3(0, 1, 0);
  camLerpTimer = 0;
  shakeTimer = 0;
  shakeIntensity = 0;
  elapsed = 0;
  texturesToWarm = [];
  setupLights() {
    const hemi = new THREE3.HemisphereLight("#c4dcff", "#1b2b44", 1.25);
    this.scene.add(hemi);
    const key = new THREE3.DirectionalLight("#fff4de", 2.4);
    key.position.set(7.5, 11, 6.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 32;
    const d = 7.5;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -5e-4;
    this.scene.add(key);
    const rim = new THREE3.DirectionalLight("#4ec8ff", 0.85);
    rim.position.set(-8, 5.5, -7);
    this.scene.add(rim);
  }
  async initAssets() {
    const texLoader = new THREE3.TextureLoader();
    const gltfLoader = new GLTFLoader();
    const [goldTex, slateTex, earthTex, pedestalGltf, busGltf, fairingGltf] = await Promise.all([
      texLoader.loadAsync("assets/textures/gold_mirror_albedo.jpg"),
      texLoader.loadAsync("assets/textures/slate_backing_albedo.jpg"),
      texLoader.loadAsync("assets/textures/earth_horizon.jpg"),
      gltfLoader.loadAsync("assets/models/cleanroom_pedestal.glb"),
      gltfLoader.loadAsync("assets/models/spacecraft_bus.glb"),
      gltfLoader.loadAsync("assets/models/fairing_base.glb")
    ]);
    goldTex.colorSpace = THREE3.SRGBColorSpace;
    goldTex.wrapS = goldTex.wrapT = THREE3.RepeatWrapping;
    slateTex.colorSpace = THREE3.SRGBColorSpace;
    slateTex.wrapS = slateTex.wrapT = THREE3.RepeatWrapping;
    earthTex.colorSpace = THREE3.SRGBColorSpace;
    earthTex.mapping = THREE3.EquirectangularReflectionMapping;
    this.orbitEnvTex = earthTex;
    const pmrem = new THREE3.PMREMGenerator(this.renderer);
    const envRT = pmrem.fromEquirectangular(earthTex);
    this.scene.environment = envRT.texture;
    this.scene.environmentIntensity = 0.65;
    pmrem.dispose();
    this.texturesToWarm.push(goldTex, slateTex, earthTex);
    this.origami = new OrigamiMeshBuilder(goldTex, slateTex);
    this.spacecraftMount.add(this.origami.group);
    this.busModel = busGltf.scene;
    this.busModel.traverse((o) => {
      if (o instanceof THREE3.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.busModel.position.set(0, -0.78, 0);
    this.spacecraftMount.add(this.busModel);
    this.pedestalModel = pedestalGltf.scene;
    this.pedestalModel.traverse((o) => {
      if (o instanceof THREE3.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.studioGroup.add(this.pedestalModel);
    this.buildStudioCleanroomFloor();
    this.fairingBaseModel = fairingGltf.scene;
    this.fairingBaseModel.traverse((o) => {
      if (o instanceof THREE3.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.fairingGroup.add(this.fairingBaseModel);
    this.buildTranslucentFairing();
    this.fairingGroup.visible = false;
    this.buildOrbitalVista(earthTex);
    this.orbitGroup.visible = false;
    this.resize();
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer,
      textures: this.texturesToWarm
    });
  }
  buildStudioCleanroomFloor() {
    const floorGeo = new THREE3.CircleGeometry(24, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE3.MeshStandardMaterial({
      color: "#101d33",
      metalness: 0.3,
      roughness: 0.72
    });
    const floor = new THREE3.Mesh(floorGeo, floorMat);
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    this.studioGroup.add(floor);
    const grid = new THREE3.GridHelper(28, 28, "#2b4b75", "#172844");
    grid.position.y = 5e-3;
    this.studioGroup.add(grid);
    const shadowGeo = new THREE3.PlaneGeometry(6.4, 6.4);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE3.ShaderMaterial({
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
      `
    });
    const contact = new THREE3.Mesh(shadowGeo, shadowMat);
    contact.position.y = 0.01;
    this.studioGroup.add(contact);
  }
  buildTranslucentFairing() {
    const bayRadius = 2.3;
    const bayHeight = 5;
    this.fairingShellMat = new THREE3.MeshPhysicalMaterial({
      color: new THREE3.Color("#6ec8ff"),
      emissive: new THREE3.Color("#134678"),
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.16,
      roughness: 0.15,
      metalness: 0.1,
      side: THREE3.DoubleSide,
      depthWrite: false
    });
    const cylGeo = new THREE3.CylinderGeometry(bayRadius, bayRadius, bayHeight, 36, 1, true);
    const cyl = new THREE3.Mesh(cylGeo, this.fairingShellMat);
    cyl.position.y = 0.55 + bayHeight * 0.5;
    this.fairingGroup.add(cyl);
    const coneGeo = new THREE3.ConeGeometry(bayRadius, 2.2, 36, 1, true);
    const cone = new THREE3.Mesh(coneGeo, this.fairingShellMat);
    cone.position.y = 0.55 + bayHeight + 1.1;
    this.fairingGroup.add(cone);
    const ringMat = new THREE3.MeshBasicMaterial({
      color: "#38d6f5",
      transparent: true,
      opacity: 0.65
    });
    for (let i = 0; i < 4; i++) {
      const rMesh = new THREE3.Mesh(new THREE3.TorusGeometry(bayRadius + 0.02, 0.028, 8, 48), ringMat.clone());
      rMesh.rotation.x = Math.PI / 2;
      rMesh.position.y = 0.75 + i * 1.55;
      this.fairingRings.push(rMesh);
      this.fairingGroup.add(rMesh);
    }
    this.crunchRingMat = new THREE3.MeshBasicMaterial({
      color: "#ff2b40",
      transparent: true,
      opacity: 0
    });
    this.crunchRing = new THREE3.Mesh(
      new THREE3.TorusGeometry(bayRadius + 0.08, 0.09, 12, 48),
      this.crunchRingMat
    );
    this.crunchRing.rotation.x = Math.PI / 2;
    this.crunchRing.position.y = 2.4;
    this.fairingGroup.add(this.crunchRing);
    const plumeGeo = new THREE3.ConeGeometry(1.4, 4.5, 20);
    plumeGeo.rotateX(Math.PI);
    this.launchPlumeMat = new THREE3.MeshBasicMaterial({
      color: "#ffbe55",
      transparent: true,
      opacity: 0
    });
    this.launchPlume = new THREE3.Mesh(plumeGeo, this.launchPlumeMat);
    this.launchPlume.position.y = -2.3;
    this.fairingGroup.add(this.launchPlume);
  }
  buildOrbitalVista(earthTex) {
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
    const starGeo = new THREE3.BufferGeometry();
    starGeo.setAttribute("position", new THREE3.BufferAttribute(starPos, 3));
    const starMat = new THREE3.PointsMaterial({
      color: "#e8f4ff",
      size: 0.35,
      sizeAttenuation: true
    });
    const stars = new THREE3.Points(starGeo, starMat);
    this.orbitGroup.add(stars);
    const earthGeo = new THREE3.SphereGeometry(28, 48, 32);
    const earthMat = new THREE3.MeshStandardMaterial({
      map: earthTex,
      color: "#6bb8ff",
      roughness: 0.7,
      metalness: 0.05,
      emissive: "#0e3668",
      emissiveIntensity: 0.45
    });
    this.earthMesh = new THREE3.Mesh(earthGeo, earthMat);
    this.earthMesh.position.set(0, -31.5, -8);
    this.orbitGroup.add(this.earthMesh);
    const atmoGeo = new THREE3.SphereGeometry(28.7, 48, 32);
    const atmoMat = new THREE3.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE3.BackSide,
      blending: THREE3.AdditiveBlending,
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
      `
    });
    const atmo = new THREE3.Mesh(atmoGeo, atmoMat);
    atmo.position.copy(this.earthMesh.position);
    this.orbitGroup.add(atmo);
  }
  setPhaseVisuals(phase) {
    const isOrbit = phase === "orbit" || phase === "mission_complete";
    const isFairing = phase === "fairing_test" || phase === "launching";
    this.studioGroup.visible = !isOrbit && !isFairing;
    this.fairingGroup.visible = isFairing;
    this.orbitGroup.visible = isOrbit;
    if (isOrbit && this.orbitEnvTex) {
      this.scene.background = this.orbitEnvTex;
      if (this.scene.fog instanceof THREE3.FogExp2) this.scene.fog.density = 2e-4;
    } else {
      this.scene.background = this.studioBgColor;
      if (this.scene.fog instanceof THREE3.FogExp2) this.scene.fog.density = 0.014;
    }
    this.setFairingFeedback("neutral");
    this.launchPlumeMat.opacity = 0;
    this.fairingGroup.position.set(0, 0, 0);
    if (phase === "title") {
      this.animateCameraTo(new THREE3.Vector3(5.6, 4.2, 6.2), new THREE3.Vector3(0, 1.1, 0));
      this.spacecraftMount.position.set(0, 1.18, 0);
      this.spacecraftMount.rotation.set(0, 0, 0);
      this.controls.maxPolarAngle = Math.PI * 0.48;
    } else if (phase === "studio") {
      this.animateCameraTo(new THREE3.Vector3(4.8, 4.1, 5.8), new THREE3.Vector3(0.45, 1.1, 0));
      this.spacecraftMount.position.set(0, 1.18, 0);
      this.spacecraftMount.rotation.set(0, 0, 0);
      this.controls.maxPolarAngle = Math.PI * 0.48;
    } else if (phase === "fairing_test") {
      this.animateCameraTo(new THREE3.Vector3(6.8, 4.8, 7.6), new THREE3.Vector3(0, 2.7, 0));
      this.spacecraftMount.position.set(0, 6.6, 0);
      this.spacecraftMount.rotation.set(0, 0, 0);
      this.controls.maxPolarAngle = Math.PI * 0.49;
    } else if (phase === "launching") {
      this.animateCameraTo(new THREE3.Vector3(8.5, 4, 9.5), new THREE3.Vector3(0, 3.8, 0));
    } else if (phase === "orbit") {
      this.animateCameraTo(new THREE3.Vector3(5.2, 4, 6.2), new THREE3.Vector3(0, 0.3, 0));
      this.spacecraftMount.position.set(0, 0.5, 0);
      this.spacecraftMount.rotation.set(0.18, 0, 0);
      this.controls.maxPolarAngle = Math.PI * 0.85;
    }
  }
  setFairingFeedback(state) {
    const ringHex = state === "crunch" ? "#ff2b40" : state === "pass" ? "#34d399" : "#38d6f5";
    const shellHex = state === "crunch" ? "#ff3b4f" : state === "pass" ? "#34d399" : "#6ec8ff";
    this.fairingShellMat.color.set(shellHex);
    this.fairingShellMat.opacity = state === "crunch" ? 0.28 : 0.16;
    for (const r of this.fairingRings) {
      r.material.color.set(ringHex);
    }
    this.crunchRingMat.opacity = state === "crunch" ? 0.92 : 0;
  }
  triggerCrunchShake() {
    this.shakeTimer = 0.55;
    this.shakeIntensity = 0.24;
  }
  setFairingDropProgress(t) {
    const y = THREE3.MathUtils.lerp(6.6, 1.4, THREE3.MathUtils.smoothstep(t, 0, 1));
    this.spacecraftMount.position.y = y;
    this.crunchRing.position.y = y + 0.5;
  }
  setLaunchProgress(t) {
    const lift = t * t * 18;
    this.fairingGroup.position.y = lift;
    this.spacecraftMount.position.y = 1.4 + lift;
    this.launchPlumeMat.opacity = Math.min(0.9, t * 2.5);
    const flick = 0.9 + Math.sin(this.elapsed * 45) * 0.15;
    this.launchPlume.scale.set(flick, 1 + t * 0.8, flick);
  }
  updateOrigami(solution) {
    this.origami.updateFromSolution(solution);
  }
  animateCameraTo(pos, lookAt) {
    this.targetCamPos.copy(pos);
    this.targetLookAt.copy(lookAt);
    this.camLerpTimer = 0.9;
  }
  tick(dt, phase) {
    this.elapsed += dt;
    this.origami.tick(dt);
    if (phase === "title") {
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
  resize() {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 54 : 44;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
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

// src/audioManager.ts
var GameAudio = class {
  audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: "orbital_origami_muted",
    defaultSfxMinGapMs: 70
  });
  loaded = false;
  bgmStarted = false;
  async preload() {
    if (this.loaded) return;
    await this.audio.load({
      bgm: "assets/audio/space_ambient.mp3",
      ui_click: "assets/audio/ui_click.wav",
      fold_click: "assets/audio/fold_click.wav",
      stress_hum: "assets/audio/stress_hum.wav",
      fairing_crunch: "assets/audio/fairing_crunch.wav",
      fairing_lock: "assets/audio/fairing_lock.wav",
      rocket_launch: "assets/audio/rocket_launch.wav",
      actuator_whir: "assets/audio/actuator_whir.wav",
      deploy_success: "assets/audio/deploy_success.wav"
    });
    this.loaded = true;
  }
  unlockAndStartBgm() {
    this.audio.unlock();
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }
  play(key, opts) {
    if (!this.loaded) return;
    this.audio.playSfx(key, opts);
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

// src/uiManager.ts
var UIManager = class {
  constructor(cb) {
    this.cb = cb;
    this.bindEvents();
  }
  cb;
  titleOverlay = document.getElementById("title-overlay");
  btnStart = document.getElementById("btn-start");
  topHud = document.getElementById("top-hud");
  studioPanel = document.getElementById("studio-panel");
  fairingPanel = document.getElementById("fairing-panel");
  orbitPanel = document.getElementById("orbit-panel");
  guideModal = document.getElementById("guide-modal");
  cameraHint = document.getElementById("camera-hint");
  btnMissionTelescope = document.getElementById("btn-mission-telescope");
  btnMissionSail = document.getElementById("btn-mission-sail");
  chipKawasaki = document.getElementById("chip-kawasaki");
  hudKawasakiVal = document.getElementById("hud-kawasaki-val");
  chipDiameter = document.getElementById("chip-diameter");
  hudDiameterVal = document.getElementById("hud-diameter-val");
  chipStress = document.getElementById("chip-stress");
  hudStressVal = document.getElementById("hud-stress-val");
  btnXray = document.getElementById("btn-xray");
  btnGuide = document.getElementById("btn-guide");
  btnMute = document.getElementById("btn-mute");
  btnToggleDrawer = document.getElementById("btn-toggle-drawer");
  panelKicker = document.getElementById("panel-mission-kicker");
  panelTitle = document.getElementById("panel-mission-title");
  sliderFold = document.getElementById("slider-fold");
  valFold = document.getElementById("val-fold");
  sliderKawasaki = document.getElementById("slider-kawasaki");
  valKawasaki = document.getElementById("val-kawasaki");
  captionKawasaki = document.getElementById("caption-kawasaki");
  sliderAlpha = document.getElementById("slider-alpha");
  valAlpha = document.getElementById("val-alpha");
  valGrid = document.getElementById("val-grid");
  gridBtns = Array.from(document.querySelectorAll(".grid-btn"));
  creaseSvg = document.getElementById("crease-svg");
  btnFixCreases = document.getElementById("btn-fix-creases");
  btnTestFairing = document.getElementById("btn-test-fairing");
  fairingTitle = document.getElementById("fairing-title");
  fairingDesc = document.getElementById("fairing-desc");
  fairingDiam = document.getElementById("fairing-diam");
  fairingHeight = document.getElementById("fairing-height");
  fairingStress = document.getElementById("fairing-stress");
  fairingActions = document.getElementById("fairing-actions");
  btnBackStudio = document.getElementById("btn-back-studio");
  orbitKicker = document.getElementById("orbit-kicker");
  orbitTitle = document.getElementById("orbit-title");
  orbitDesc = document.getElementById("orbit-desc");
  orbitProgressVal = document.getElementById("orbit-progress-val");
  orbitProgressFill = document.getElementById("orbit-progress-fill");
  orbitControls = document.getElementById("orbit-controls");
  btnActuatorPull = document.getElementById("btn-actuator-pull");
  orbitCompleteActions = document.getElementById("orbit-complete-actions");
  orbitScoreSummary = document.getElementById("orbit-score-summary");
  btnNextMission = document.getElementById("btn-next-mission");
  btnOrbitStudio = document.getElementById("btn-orbit-studio");
  guideTag = document.getElementById("guide-tag");
  guideStep = document.getElementById("guide-step");
  guideTitle = document.getElementById("guide-title");
  guideBody = document.getElementById("guide-body");
  guideTip = document.getElementById("guide-tip");
  btnGuideSkip = document.getElementById("btn-guide-skip");
  btnGuideNext = document.getElementById("btn-guide-next");
  modalQueue = [];
  modalIndex = 0;
  seenConcepts = /* @__PURE__ */ new Set();
  bindEvents() {
    this.btnStart.addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onStart();
    });
    this.btnMissionTelescope.addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onMissionChange("telescope");
    });
    this.btnMissionSail.addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onMissionChange("sail");
    });
    this.sliderFold.addEventListener("input", () => {
      this.cb.onParamsChange({ foldProgress: Number(this.sliderFold.value) / 100 });
    });
    this.sliderKawasaki.addEventListener("input", () => {
      this.cb.onParamsChange({ kawasakiOffsetDeg: Number(this.sliderKawasaki.value) });
    });
    this.sliderAlpha.addEventListener("input", () => {
      this.cb.onParamsChange({ alphaDeg: Number(this.sliderAlpha.value) });
    });
    for (const btn of this.gridBtns) {
      btn.addEventListener("click", () => {
        this.cb.onUiClick();
        const cols = Number(btn.dataset.cols || 4);
        const rows = Number(btn.dataset.rows || 4);
        this.cb.onParamsChange({ cols, rows });
      });
    }
    this.btnFixCreases.addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onResetCreases();
    });
    this.btnXray.addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onToggleXray();
    });
    this.btnGuide.addEventListener("click", () => {
      this.cb.onUiClick();
      this.openTutorialSequence(ONBOARDING_SEQUENCE, true);
    });
    this.btnMute.addEventListener("click", () => {
      this.cb.onToggleMute();
    });
    this.btnToggleDrawer.addEventListener("click", () => {
      this.cb.onUiClick();
      const collapsed = this.studioPanel.classList.toggle("collapsed");
      this.btnToggleDrawer.textContent = collapsed ? "Controls \u25B4" : "Controls \u25BE";
    });
    this.btnTestFairing.addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onStartFairingTest();
    });
    this.btnBackStudio.addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onBackToStudio();
    });
    const startPull = (e) => {
      e.preventDefault();
      this.btnActuatorPull.classList.add("pulling");
      this.cb.onActuatorHoldChange(true);
    };
    const stopPull = () => {
      this.btnActuatorPull.classList.remove("pulling");
      this.cb.onActuatorHoldChange(false);
    };
    this.btnActuatorPull.addEventListener("pointerdown", startPull);
    window.addEventListener("pointerup", stopPull);
    window.addEventListener("pointercancel", stopPull);
    this.btnNextMission.addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onNextMission();
    });
    this.btnOrbitStudio.addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onBackToStudio();
    });
    this.btnGuideSkip.addEventListener("click", () => {
      this.cb.onUiClick();
      this.closeModal();
    });
    this.btnGuideNext.addEventListener("click", () => {
      this.cb.onUiClick();
      this.modalIndex++;
      if (this.modalIndex < this.modalQueue.length) {
        this.renderCurrentModal();
      } else {
        this.closeModal();
      }
    });
  }
  setReady() {
    this.btnStart.disabled = false;
    this.btnStart.setAttribute("data-gate", "ready");
    this.btnStart.textContent = "Start Engineering";
  }
  setMuteIcon(muted) {
    this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
  }
  setXrayButton(enabled) {
    this.btnXray.setAttribute("aria-pressed", enabled ? "true" : "false");
  }
  setPhase(phase, missionId) {
    this.titleOverlay.classList.toggle("hidden", phase !== "title");
    this.topHud.classList.toggle("hidden", phase === "title");
    this.studioPanel.classList.toggle("hidden", phase !== "studio");
    this.fairingPanel.classList.toggle(
      "hidden",
      phase !== "fairing_test" && phase !== "launching"
    );
    this.orbitPanel.classList.toggle(
      "hidden",
      phase !== "orbit" && phase !== "mission_complete"
    );
    this.cameraHint.classList.toggle("hidden", phase === "title");
    this.btnMissionTelescope.classList.toggle("active", missionId === "telescope");
    this.btnMissionSail.classList.toggle("active", missionId === "sail");
    const mission = MISSIONS[missionId];
    this.panelKicker.textContent = mission.code;
    this.panelTitle.textContent = mission.name;
    if (phase === "studio") {
      const compact = window.innerWidth <= 900 || window.innerHeight <= 460;
      this.studioPanel.classList.toggle("collapsed", compact);
      this.btnToggleDrawer.textContent = compact ? "Controls \u25B4" : "Controls \u25BE";
    }
    if (phase === "orbit") {
      this.orbitPanel.classList.remove("success");
      this.orbitKicker.textContent = `${mission.code} \u2022 1-DOF ACTUATOR READY`;
      this.orbitTitle.textContent = `Deploy ${mission.shortName}`;
      this.orbitDesc.innerHTML = "Hold the <strong>Single Actuator Motor Pull</strong> button (or Spacebar) to unfurl all gold panels together in one smooth motion.";
      this.orbitControls.classList.remove("hidden");
      this.orbitCompleteActions.classList.add("hidden");
    }
  }
  syncControls(params, solution, missionId) {
    const mission = MISSIONS[missionId];
    this.sliderFold.value = String(Math.round(params.foldProgress * 100));
    this.valFold.textContent = `${Math.round(params.foldProgress * 100)}%`;
    this.sliderKawasaki.value = String(params.kawasakiOffsetDeg);
    this.valKawasaki.textContent = `\u03B8\u2081+\u03B8\u2083 = ${solution.kawasakiSumDeg.toFixed(1)}\xB0`;
    this.valKawasaki.classList.toggle("ok", solution.kawasakiValid);
    this.valKawasaki.classList.toggle("err", !solution.kawasakiValid);
    this.captionKawasaki.textContent = solution.kawasakiValid ? "Kawasaki\u2019s Theorem satisfied! Alternating vertex angles sum to 180\xB0." : "Skewed! Slide until \u03B8\u2081+\u03B8\u2083 equals 180.0\xB0 to eliminate binding stress.";
    this.sliderAlpha.value = String(params.alphaDeg);
    this.valAlpha.textContent = `${params.alphaDeg}\xB0`;
    this.valGrid.textContent = `${params.cols}\xD7${params.rows}`;
    for (const btn of this.gridBtns) {
      const match = Number(btn.dataset.cols) === params.cols && Number(btn.dataset.rows) === params.rows;
      btn.classList.toggle("active", match);
    }
    this.hudKawasakiVal.textContent = `${solution.kawasakiSumDeg.toFixed(1)}\xB0`;
    this.chipKawasaki.classList.toggle("ok", solution.kawasakiValid);
    this.chipKawasaki.classList.toggle("warn", !solution.kawasakiValid);
    const fitsDiam = solution.packedDiameterM <= mission.fairingBayDiameterM;
    this.hudDiameterVal.textContent = `${solution.packedDiameterM.toFixed(2)}m / ${mission.fairingBayDiameterM.toFixed(2)}m`;
    this.chipDiameter.classList.toggle("ok", fitsDiam);
    this.chipDiameter.classList.toggle("warn", !fitsDiam);
    const stressLow = solution.maxStress < 0.25;
    this.hudStressVal.textContent = stressLow ? "LOW" : solution.maxStress > 0.65 ? "CRITICAL" : "HIGH";
    this.chipStress.classList.toggle("ok", stressLow);
    this.chipStress.classList.toggle("warn", !stressLow);
    this.renderCreaseBlueprint(solution);
  }
  renderCreaseBlueprint(solution) {
    const svg = this.creaseSvg;
    svg.innerHTML = "";
    const ns = "http://www.w3.org/2000/svg";
    const padX = 16;
    const padY = 12;
    const w = 240 - padX * 2;
    const h = 120 - padY * 2;
    for (const seg of solution.creases) {
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", (padX + seg.u1 * w).toFixed(1));
      line.setAttribute("y1", (padY + seg.v1 * h).toFixed(1));
      line.setAttribute("x2", (padX + seg.u2 * w).toFixed(1));
      line.setAttribute("y2", (padY + seg.v2 * h).toFixed(1));
      let stroke = seg.isMountain ? "#f5c85c" : "#38d6f5";
      if (seg.isBorder) stroke = "rgba(158, 180, 207, 0.55)";
      if (seg.stress > 0.25) stroke = "#ff4757";
      line.setAttribute("stroke", stroke);
      line.setAttribute("stroke-width", seg.isBorder ? "1.8" : seg.isFlipped ? "3.4" : "2.4");
      if (!seg.isBorder && !seg.isMountain) {
        line.setAttribute("stroke-dasharray", "4 3");
      }
      if (!seg.isBorder) {
        line.style.cursor = "pointer";
        const hit = document.createElementNS(ns, "line");
        hit.setAttribute("x1", (padX + seg.u1 * w).toFixed(1));
        hit.setAttribute("y1", (padY + seg.v1 * h).toFixed(1));
        hit.setAttribute("x2", (padX + seg.u2 * w).toFixed(1));
        hit.setAttribute("y2", (padY + seg.v2 * h).toFixed(1));
        hit.setAttribute("stroke", "transparent");
        hit.setAttribute("stroke-width", "12");
        hit.style.cursor = "pointer";
        hit.addEventListener("click", () => {
          this.cb.onUiClick();
          this.cb.onToggleCreaseFlip(seg.id);
        });
        svg.appendChild(line);
        svg.appendChild(hit);
      } else {
        svg.appendChild(line);
      }
    }
  }
  updateFairingStatus(state, result, missionId) {
    const mission = MISSIONS[missionId];
    this.fairingPanel.classList.toggle("crunch", state === "crunch");
    this.fairingPanel.classList.toggle("success", state === "pass" || state === "launching");
    this.fairingDiam.textContent = `${result.packedDiameterM.toFixed(2)}m / ${mission.fairingBayDiameterM.toFixed(2)}m`;
    this.fairingDiam.className = `metric-val ${result.fitsDiameter ? "ok" : "err"}`;
    this.fairingHeight.textContent = `${result.packedHeightM.toFixed(2)}m / ${mission.fairingBayHeightM.toFixed(2)}m`;
    this.fairingHeight.className = `metric-val ${result.fitsHeight ? "ok" : "err"}`;
    this.fairingStress.textContent = result.stressSafe ? "VALID" : "STRESS JAM";
    this.fairingStress.className = `metric-val ${result.stressSafe ? "ok" : "err"}`;
    if (state === "lowering") {
      this.fairingTitle.textContent = "Lowering Into 5m Rocket Fairing...";
      this.fairingDesc.textContent = "Scanning packed volume envelope and crease structural integrity.";
      this.fairingActions.classList.add("hidden");
    } else if (state === "crunch") {
      this.fairingTitle.textContent = "FAIRING CRUNCH \u2014 LAUNCH ABORTED!";
      this.fairingDesc.textContent = result.reason;
      this.fairingActions.classList.remove("hidden");
    } else if (state === "pass") {
      this.fairingTitle.textContent = "FAIRING FIT VERIFIED!";
      this.fairingDesc.textContent = "Zero interference and zero Kawasaki stress. Fairing latches locked\u2014initiating launch!";
      this.fairingActions.classList.add("hidden");
    } else {
      this.fairingTitle.textContent = "LIFTOFF \u2014 ASCENDING TO ORBIT!";
      this.fairingDesc.textContent = "Payload fairing protecting folded gold array through max-Q ascent...";
      this.fairingActions.classList.add("hidden");
    }
  }
  updateOrbitProgress(progress) {
    const pct = Math.round(progress * 100);
    this.orbitProgressVal.textContent = `${pct}%`;
    this.orbitProgressFill.style.width = `${pct}%`;
  }
  showOrbitComplete(missionId, score, compressionPercent) {
    const mission = MISSIONS[missionId];
    this.orbitPanel.classList.add("success");
    this.orbitKicker.textContent = `${mission.code} \u2022 STRUCTURAL LOCK CONFIRMED`;
    this.orbitTitle.textContent = "ORBITAL DEPLOYMENT COMPLETE!";
    this.orbitDesc.textContent = missionId === "telescope" ? "All gold mirror segments locked into precision optical alignment with a single actuator pull!" : "The 100-meter solar sail is fully unfurled and catching sunlight photons across deep space!";
    this.orbitControls.classList.add("hidden");
    this.orbitCompleteActions.classList.remove("hidden");
    this.orbitScoreSummary.textContent = `PACKING EFFICIENCY: ${compressionPercent}% REDUCTION \u2022 MISSION SCORE: ${score}`;
    this.btnNextMission.textContent = missionId === "telescope" ? "Next: 100m Solar Sail \u2192" : "Replay 6.5m Telescope Mirror";
  }
  openTutorialSequence(concepts, force = false) {
    const list = force ? concepts : concepts.filter((c) => !this.seenConcepts.has(c));
    if (list.length === 0) return;
    this.modalQueue = [...list];
    this.modalIndex = 0;
    this.renderCurrentModal();
    this.guideModal.classList.remove("hidden");
    this.cameraHint.classList.add("hidden");
  }
  showConceptOnce(id) {
    if (this.seenConcepts.has(id)) return;
    this.openTutorialSequence([id], false);
  }
  renderCurrentModal() {
    const id = this.modalQueue[this.modalIndex];
    this.seenConcepts.add(id);
    const info = CONCEPTS[id];
    this.guideTag.textContent = info.tag;
    this.guideStep.textContent = this.modalQueue.length > 1 ? `${this.modalIndex + 1} / ${this.modalQueue.length}` : "GUIDE";
    this.guideTitle.textContent = info.title;
    this.guideBody.textContent = info.body;
    this.guideTip.textContent = info.tip;
    const isLast = this.modalIndex >= this.modalQueue.length - 1;
    this.btnGuideNext.textContent = isLast ? "Got It!" : "Next \u2192";
    this.btnGuideSkip.classList.toggle("hidden", this.modalQueue.length <= 1);
  }
  closeModal() {
    this.guideModal.classList.add("hidden");
    this.modalQueue = [];
    this.cameraHint.classList.remove("hidden");
  }
};

// src/main.ts
var OrbitalOrigamiGame = class {
  sceneMgr;
  audio = new GameAudio();
  ui;
  phase = "title";
  missionId = "telescope";
  params;
  solution;
  lastFairingResult = null;
  fairingTimer = 0;
  launchTimer = 0;
  orbitDeployProgress = 0;
  packedCompressionPercent = 54;
  holdingActuator = false;
  score = 0;
  lives = 3;
  paused = false;
  titleBreathTime = 0;
  lastFoldSoundTime = 0;
  lastActuatorSoundTime = 0;
  timer = new THREE4.Timer();
  constructor() {
    const canvas = document.getElementById("game-canvas");
    this.sceneMgr = new SceneManager(canvas);
    const m = MISSIONS[this.missionId];
    this.params = {
      cols: m.defaultCols,
      rows: m.defaultRows,
      alphaDeg: m.defaultAlphaDeg,
      kawasakiOffsetDeg: m.defaultKawasakiOffsetDeg,
      foldProgress: m.defaultFoldProgress,
      flippedCreases: /* @__PURE__ */ new Set()
    };
    this.solution = solveMiuraOri(this.params, m);
    this.ui = new UIManager({
      onStart: () => this.startStudio(),
      onMissionChange: (id) => this.selectMission(id),
      onParamsChange: (p) => this.updateParams(p),
      onToggleCreaseFlip: (id) => this.toggleCreaseFlip(id),
      onResetCreases: () => this.resetCreases(),
      onToggleXray: () => this.toggleXray(),
      onToggleMute: () => this.toggleMute(),
      onStartFairingTest: () => this.startFairingTest(),
      onBackToStudio: () => this.returnToStudio(),
      onActuatorHoldChange: (holding) => {
        this.holdingActuator = holding;
      },
      onNextMission: () => this.nextMission(),
      onUiClick: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click", { volume: 0.45 });
      }
    });
    this.setupKeyboardAndResize();
    this.registerWindowHandle();
    void this.boot();
  }
  async boot() {
    await Promise.all([this.sceneMgr.initAssets(), this.audio.preload()]);
    this.ui.setMuteIcon(this.audio.isMuted());
    this.sceneMgr.updateOrigami(this.solution);
    this.sceneMgr.setPhaseVisuals("title");
    this.ui.setReady();
    requestAnimationFrame((t) => this.loop(t));
  }
  setupKeyboardAndResize() {
    window.addEventListener("resize", () => this.sceneMgr.resize());
    window.addEventListener("keydown", (e) => {
      if (this.phase === "orbit" && e.code === "Space") {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.holdingActuator = true;
      } else if (this.phase === "studio") {
        if (e.code === "KeyX") {
          this.toggleXray();
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.updateParams({ foldProgress: Math.min(1, this.params.foldProgress + 0.06) });
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.updateParams({ foldProgress: Math.max(0, this.params.foldProgress - 0.06) });
        } else if (e.code === "ArrowUp" || e.code === "KeyW") {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.updateParams({
            kawasakiOffsetDeg: Math.min(12, this.params.kawasakiOffsetDeg + 1)
          });
        } else if (e.code === "ArrowDown" || e.code === "KeyS") {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.updateParams({
            kawasakiOffsetDeg: Math.max(-12, this.params.kawasakiOffsetDeg - 1)
          });
        }
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "Space") {
        this.holdingActuator = false;
      }
    });
  }
  startStudio() {
    this.audio.unlockAndStartBgm();
    this.phase = "studio";
    this.sceneMgr.setPhaseVisuals("studio");
    this.ui.setPhase("studio", this.missionId);
    this.recomputeOrigami(false);
    this.ui.openTutorialSequence(ONBOARDING_SEQUENCE, false);
    this.syncWindowState();
  }
  selectMission(id) {
    this.missionId = id;
    const m = MISSIONS[id];
    this.params = {
      cols: m.defaultCols,
      rows: m.defaultRows,
      alphaDeg: m.defaultAlphaDeg,
      kawasakiOffsetDeg: m.defaultKawasakiOffsetDeg,
      foldProgress: m.defaultFoldProgress,
      flippedCreases: /* @__PURE__ */ new Set()
    };
    this.phase = "studio";
    this.sceneMgr.setPhaseVisuals("studio");
    this.ui.setPhase("studio", this.missionId);
    this.recomputeOrigami(false);
    if (id === "sail") {
      this.ui.showConceptOnce("solar_sail");
    }
    this.syncWindowState();
  }
  updateParams(partial) {
    const prevFold = this.params.foldProgress;
    const prevCols = this.params.cols;
    const prevRows = this.params.rows;
    if (partial.cols !== void 0) this.params.cols = partial.cols;
    if (partial.rows !== void 0) this.params.rows = partial.rows;
    if (partial.alphaDeg !== void 0) this.params.alphaDeg = partial.alphaDeg;
    if (partial.kawasakiOffsetDeg !== void 0) {
      this.params.kawasakiOffsetDeg = partial.kawasakiOffsetDeg;
    }
    if (partial.foldProgress !== void 0) this.params.foldProgress = partial.foldProgress;
    if (this.params.cols !== prevCols || this.params.rows !== prevRows) {
      this.params.flippedCreases.clear();
    }
    const foldDelta = Math.abs(this.params.foldProgress - prevFold);
    this.recomputeOrigami(foldDelta > 0.02);
  }
  toggleCreaseFlip(creaseId) {
    if (this.params.flippedCreases.has(creaseId)) {
      this.params.flippedCreases.delete(creaseId);
    } else {
      this.params.flippedCreases.add(creaseId);
    }
    this.recomputeOrigami(true);
    if (!this.solution.maekawaValid) {
      this.audio.play("stress_hum", { volume: 0.55 });
    }
  }
  resetCreases() {
    this.params.flippedCreases.clear();
    this.params.kawasakiOffsetDeg = 0;
    this.recomputeOrigami(true);
  }
  toggleXray() {
    const next = !this.sceneMgr.origami.getXrayMode();
    this.sceneMgr.origami.setXrayMode(next);
    this.ui.setXrayButton(next);
    if (next) {
      this.ui.showConceptOnce("xray_stress");
    }
    this.syncWindowState();
  }
  toggleMute() {
    const muted = this.audio.toggleMute();
    this.ui.setMuteIcon(muted);
  }
  recomputeOrigami(playSfx) {
    const m = MISSIONS[this.missionId];
    this.solution = solveMiuraOri(this.params, m);
    this.sceneMgr.updateOrigami(this.solution);
    this.ui.syncControls(this.params, this.solution, this.missionId);
    if (playSfx) {
      const now = performance.now();
      if (now - this.lastFoldSoundTime > 120) {
        this.lastFoldSoundTime = now;
        if (this.solution.maxStress > 0.55) {
          this.audio.play("stress_hum", { volume: 0.45 });
        } else {
          this.audio.play("fold_click", {
            volume: 0.45,
            rate: 0.9 + this.params.foldProgress * 0.35
          });
        }
      }
    }
    this.syncWindowState();
  }
  startFairingTest() {
    if (this.phase !== "studio" && this.phase !== "fairing_test") return;
    this.ui.closeModal();
    this.phase = "fairing_test";
    this.fairingTimer = 0;
    this.sceneMgr.setPhaseVisuals("fairing_test");
    this.ui.setPhase("fairing_test", this.missionId);
    const m = MISSIONS[this.missionId];
    this.lastFairingResult = evaluateFairingFit(this.solution, m);
    this.ui.updateFairingStatus("lowering", this.lastFairingResult, this.missionId);
    this.syncWindowState();
  }
  returnToStudio() {
    this.phase = "studio";
    this.holdingActuator = false;
    this.sceneMgr.setPhaseVisuals("studio");
    this.ui.setPhase("studio", this.missionId);
    this.recomputeOrigami(false);
    this.syncWindowState();
  }
  nextMission() {
    const nextId = this.missionId === "telescope" ? "sail" : "telescope";
    this.selectMission(nextId);
  }
  enterOrbit() {
    this.phase = "orbit";
    this.orbitDeployProgress = 0;
    this.holdingActuator = false;
    this.sceneMgr.origami.setXrayMode(false);
    this.ui.setXrayButton(false);
    const m = MISSIONS[this.missionId];
    const packedParams = {
      ...this.params,
      foldProgress: 0.96,
      kawasakiOffsetDeg: 0,
      flippedCreases: /* @__PURE__ */ new Set()
    };
    this.solution = solveMiuraOri(packedParams, m);
    this.sceneMgr.updateOrigami(this.solution);
    this.sceneMgr.setPhaseVisuals("orbit");
    this.ui.setPhase("orbit", this.missionId);
    this.ui.updateOrbitProgress(0);
    this.ui.showConceptOnce("single_dof");
    this.syncWindowState();
  }
  stepSimulation(dt) {
    if (this.paused) return;
    this.pollGamepad();
    if (this.phase === "title") {
      this.titleBreathTime += dt;
      const m = MISSIONS[this.missionId];
      const breatheFold = 0.38 + 0.34 * Math.sin(this.titleBreathTime * 0.9);
      const previewSol = solveMiuraOri(
        {
          cols: 4,
          rows: 4,
          alphaDeg: 68,
          kawasakiOffsetDeg: 0,
          foldProgress: breatheFold,
          flippedCreases: /* @__PURE__ */ new Set()
        },
        m
      );
      this.sceneMgr.updateOrigami(previewSol);
    } else if (this.phase === "fairing_test" && this.lastFairingResult) {
      const prevT = this.fairingTimer;
      this.fairingTimer += dt;
      const dropDuration = 1.45;
      const dropT = Math.min(1, this.fairingTimer / dropDuration);
      this.sceneMgr.setFairingDropProgress(dropT);
      if (prevT < dropDuration && this.fairingTimer >= dropDuration) {
        if (this.lastFairingResult.passed) {
          this.sceneMgr.setFairingFeedback("pass");
          this.ui.updateFairingStatus("pass", this.lastFairingResult, this.missionId);
          this.audio.play("fairing_lock", { volume: 0.75 });
        } else {
          this.sceneMgr.setFairingFeedback("crunch");
          this.sceneMgr.triggerCrunchShake();
          this.ui.updateFairingStatus("crunch", this.lastFairingResult, this.missionId);
          this.audio.play("fairing_crunch", { volume: 0.85 });
          this.ui.showConceptOnce("fairing_envelope");
        }
      }
      if (this.lastFairingResult.passed && this.fairingTimer >= dropDuration + 1.1) {
        this.phase = "launching";
        this.launchTimer = 0;
        this.sceneMgr.setPhaseVisuals("launching");
        this.sceneMgr.setFairingFeedback("pass");
        this.ui.updateFairingStatus("launching", this.lastFairingResult, this.missionId);
        this.audio.play("rocket_launch", { volume: 0.8 });
        this.syncWindowState();
      }
    } else if (this.phase === "launching") {
      this.launchTimer += dt;
      const launchDuration = 2;
      const t = Math.min(1, this.launchTimer / launchDuration);
      this.sceneMgr.setLaunchProgress(t);
      if (this.launchTimer >= launchDuration) {
        this.enterOrbit();
      }
    } else if (this.phase === "orbit") {
      if (this.holdingActuator && this.orbitDeployProgress < 1) {
        this.advanceActuator(dt * 0.34);
      }
    }
  }
  advanceActuator(delta) {
    if (this.phase !== "orbit") return;
    this.orbitDeployProgress = Math.max(0, Math.min(1, this.orbitDeployProgress + delta));
    const m = MISSIONS[this.missionId];
    const currentFold = (1 - this.orbitDeployProgress) * 0.96;
    const sol = solveMiuraOri(
      {
        ...this.params,
        foldProgress: currentFold,
        kawasakiOffsetDeg: 0,
        flippedCreases: /* @__PURE__ */ new Set()
      },
      m
    );
    this.solution = sol;
    this.sceneMgr.updateOrigami(sol);
    this.ui.updateOrbitProgress(this.orbitDeployProgress);
    const now = performance.now();
    if (now - this.lastActuatorSoundTime > 380 && this.orbitDeployProgress < 1) {
      this.lastActuatorSoundTime = now;
      this.audio.play("actuator_whir", {
        volume: 0.45,
        rate: 0.88 + this.orbitDeployProgress * 0.35
      });
    }
    if (this.orbitDeployProgress >= 1) {
      this.phase = "mission_complete";
      this.holdingActuator = false;
      const bonus = this.missionId === "sail" ? 1500 : 1e3;
      const efficiencyBonus = Math.round(this.packedCompressionPercent * 5);
      this.score += bonus + efficiencyBonus;
      this.audio.play("deploy_success", { volume: 0.85 });
      this.ui.showOrbitComplete(this.missionId, this.score, this.packedCompressionPercent);
    }
    this.syncWindowState();
  }
  pollGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      if (this.phase === "orbit") {
        const aPressed = pad.buttons[0]?.pressed || pad.buttons[7]?.pressed;
        if (aPressed) this.holdingActuator = true;
      }
    }
  }
  loop(time) {
    this.timer.update(time);
    const dt = Math.min(0.05, this.timer.getDelta());
    this.stepSimulation(dt);
    this.sceneMgr.tick(dt, this.phase);
    requestAnimationFrame((t) => this.loop(t));
  }
  registerWindowHandle() {
    window.game = {
      state: {
        screen: "title",
        phase: this.phase,
        mission: this.missionId,
        score: this.score,
        lives: this.lives,
        player: {
          foldProgress: this.params.foldProgress,
          alphaDeg: this.params.alphaDeg,
          kawasakiOffsetDeg: this.params.kawasakiOffsetDeg,
          cols: this.params.cols,
          rows: this.params.rows,
          xrayMode: false,
          kawasakiValid: this.solution.kawasakiValid,
          packedDiameterM: this.solution.packedDiameterM,
          orbitDeployProgress: this.orbitDeployProgress
        }
      },
      sim: (seconds) => {
        const step = 1 / 60;
        let rem = Math.max(0, seconds);
        while (rem > 1e-6) {
          const dt = Math.min(step, rem);
          this.stepSimulation(dt);
          rem -= dt;
        }
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      setParams: (partial) => this.updateParams(partial),
      startFairingTest: () => this.startFairingTest(),
      setMission: (id) => this.selectMission(id),
      pullActuator: (delta) => this.advanceActuator(delta)
    };
  }
  syncWindowState() {
    if (!window.game) return;
    window.game.state.screen = this.phase === "title" ? "title" : "playing";
    window.game.state.phase = this.phase;
    window.game.state.mission = this.missionId;
    window.game.state.score = this.score;
    window.game.state.lives = this.lives;
    window.game.state.player = {
      foldProgress: this.params.foldProgress,
      alphaDeg: this.params.alphaDeg,
      kawasakiOffsetDeg: this.params.kawasakiOffsetDeg,
      cols: this.params.cols,
      rows: this.params.rows,
      xrayMode: this.sceneMgr.origami?.getXrayMode() ?? false,
      kawasakiValid: this.solution.kawasakiValid,
      packedDiameterM: Number(this.solution.packedDiameterM.toFixed(2)),
      orbitDeployProgress: Number(this.orbitDeployProgress.toFixed(2))
    };
  }
};
new OrbitalOrigamiGame();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL2NvbmNlcHRzLnRzIiwgIi4uL3NyYy9vcmlnYW1pTWF0aC50cyIsICIuLi9zcmMvc2NlbmVNYW5hZ2VyLnRzIiwgIi4uL3NyYy9vcmlnYW1pTWVzaC50cyIsICIuLi9zcmMvc2hhZGVyV2FybXVwLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW9NYW5hZ2VyLnRzIiwgIi4uL3NyYy91aU1hbmFnZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE1JU1NJT05TLCBPTkJPQVJESU5HX1NFUVVFTkNFIH0gZnJvbSAnLi9jb25jZXB0cyc7XG5pbXBvcnQgeyBldmFsdWF0ZUZhaXJpbmdGaXQsIHNvbHZlTWl1cmFPcmkgfSBmcm9tICcuL29yaWdhbWlNYXRoJztcbmltcG9ydCB7IFNjZW5lTWFuYWdlciB9IGZyb20gJy4vc2NlbmVNYW5hZ2VyJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7IFVJTWFuYWdlciB9IGZyb20gJy4vdWlNYW5hZ2VyJztcbmltcG9ydCB0eXBlIHtcbiAgRmFpcmluZ0NoZWNrUmVzdWx0LFxuICBHYW1lUGhhc2UsXG4gIE1pc3Npb25JZCxcbiAgT3JpZ2FtaVBhcmFtcyxcbiAgT3JpZ2FtaVNvbHV0aW9uLFxufSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgT3JiaXRhbE9yaWdhbWlHYW1lIHtcbiAgcHJpdmF0ZSBzY2VuZU1ncjogU2NlbmVNYW5hZ2VyO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICBwcml2YXRlIHVpOiBVSU1hbmFnZXI7XG5cbiAgcHJpdmF0ZSBwaGFzZTogR2FtZVBoYXNlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBtaXNzaW9uSWQ6IE1pc3Npb25JZCA9ICd0ZWxlc2NvcGUnO1xuICBwcml2YXRlIHBhcmFtczogT3JpZ2FtaVBhcmFtcztcbiAgcHJpdmF0ZSBzb2x1dGlvbjogT3JpZ2FtaVNvbHV0aW9uO1xuICBwcml2YXRlIGxhc3RGYWlyaW5nUmVzdWx0OiBGYWlyaW5nQ2hlY2tSZXN1bHQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGZhaXJpbmdUaW1lciA9IDA7XG4gIHByaXZhdGUgbGF1bmNoVGltZXIgPSAwO1xuICBwcml2YXRlIG9yYml0RGVwbG95UHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIHBhY2tlZENvbXByZXNzaW9uUGVyY2VudCA9IDU0O1xuICBwcml2YXRlIGhvbGRpbmdBY3R1YXRvciA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGl0bGVCcmVhdGhUaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0Rm9sZFNvdW5kVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdEFjdHVhdG9yU291bmRUaW1lID0gMDtcbiAgcHJpdmF0ZSB0aW1lciA9IG5ldyBUSFJFRS5UaW1lcigpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuc2NlbmVNZ3IgPSBuZXcgU2NlbmVNYW5hZ2VyKGNhbnZhcyk7XG5cbiAgICBjb25zdCBtID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSWRdO1xuICAgIHRoaXMucGFyYW1zID0ge1xuICAgICAgY29sczogbS5kZWZhdWx0Q29scyxcbiAgICAgIHJvd3M6IG0uZGVmYXVsdFJvd3MsXG4gICAgICBhbHBoYURlZzogbS5kZWZhdWx0QWxwaGFEZWcsXG4gICAgICBrYXdhc2FraU9mZnNldERlZzogbS5kZWZhdWx0S2F3YXNha2lPZmZzZXREZWcsXG4gICAgICBmb2xkUHJvZ3Jlc3M6IG0uZGVmYXVsdEZvbGRQcm9ncmVzcyxcbiAgICAgIGZsaXBwZWRDcmVhc2VzOiBuZXcgU2V0PHN0cmluZz4oKSxcbiAgICB9O1xuICAgIHRoaXMuc29sdXRpb24gPSBzb2x2ZU1pdXJhT3JpKHRoaXMucGFyYW1zLCBtKTtcblxuICAgIHRoaXMudWkgPSBuZXcgVUlNYW5hZ2VyKHtcbiAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRTdHVkaW8oKSxcbiAgICAgIG9uTWlzc2lvbkNoYW5nZTogKGlkKSA9PiB0aGlzLnNlbGVjdE1pc3Npb24oaWQpLFxuICAgICAgb25QYXJhbXNDaGFuZ2U6IChwKSA9PiB0aGlzLnVwZGF0ZVBhcmFtcyhwKSxcbiAgICAgIG9uVG9nZ2xlQ3JlYXNlRmxpcDogKGlkKSA9PiB0aGlzLnRvZ2dsZUNyZWFzZUZsaXAoaWQpLFxuICAgICAgb25SZXNldENyZWFzZXM6ICgpID0+IHRoaXMucmVzZXRDcmVhc2VzKCksXG4gICAgICBvblRvZ2dsZVhyYXk6ICgpID0+IHRoaXMudG9nZ2xlWHJheSgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uU3RhcnRGYWlyaW5nVGVzdDogKCkgPT4gdGhpcy5zdGFydEZhaXJpbmdUZXN0KCksXG4gICAgICBvbkJhY2tUb1N0dWRpbzogKCkgPT4gdGhpcy5yZXR1cm5Ub1N0dWRpbygpLFxuICAgICAgb25BY3R1YXRvckhvbGRDaGFuZ2U6IChob2xkaW5nKSA9PiB7XG4gICAgICAgIHRoaXMuaG9sZGluZ0FjdHVhdG9yID0gaG9sZGluZztcbiAgICAgIH0sXG4gICAgICBvbk5leHRNaXNzaW9uOiAoKSA9PiB0aGlzLm5leHRNaXNzaW9uKCksXG4gICAgICBvblVpQ2xpY2s6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5zZXR1cEtleWJvYXJkQW5kUmVzaXplKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5ib290KCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoW3RoaXMuc2NlbmVNZ3IuaW5pdEFzc2V0cygpLCB0aGlzLmF1ZGlvLnByZWxvYWQoKV0pO1xuICAgIHRoaXMudWkuc2V0TXV0ZUljb24odGhpcy5hdWRpby5pc011dGVkKCkpO1xuICAgIHRoaXMuc2NlbmVNZ3IudXBkYXRlT3JpZ2FtaSh0aGlzLnNvbHV0aW9uKTtcbiAgICB0aGlzLnNjZW5lTWdyLnNldFBoYXNlVmlzdWFscygndGl0bGUnKTtcbiAgICB0aGlzLnVpLnNldFJlYWR5KCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEtleWJvYXJkQW5kUmVzaXplKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnNjZW5lTWdyLnJlc2l6ZSgpKTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnb3JiaXQnICYmIGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5ob2xkaW5nQWN0dWF0b3IgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc3R1ZGlvJykge1xuICAgICAgICBpZiAoZS5jb2RlID09PSAnS2V5WCcpIHtcbiAgICAgICAgICB0aGlzLnRvZ2dsZVhyYXkoKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy51cGRhdGVQYXJhbXMoeyBmb2xkUHJvZ3Jlc3M6IE1hdGgubWluKDEsIHRoaXMucGFyYW1zLmZvbGRQcm9ncmVzcyArIDAuMDYpIH0pO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5jb2RlID09PSAnS2V5QScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMudXBkYXRlUGFyYW1zKHsgZm9sZFByb2dyZXNzOiBNYXRoLm1heCgwLCB0aGlzLnBhcmFtcy5mb2xkUHJvZ3Jlc3MgLSAwLjA2KSB9KTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1VwJyB8fCBlLmNvZGUgPT09ICdLZXlXJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy51cGRhdGVQYXJhbXMoe1xuICAgICAgICAgICAga2F3YXNha2lPZmZzZXREZWc6IE1hdGgubWluKDEyLCB0aGlzLnBhcmFtcy5rYXdhc2FraU9mZnNldERlZyArIDEpLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZS5jb2RlID09PSAnS2V5UycpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMudXBkYXRlUGFyYW1zKHtcbiAgICAgICAgICAgIGthd2FzYWtpT2Zmc2V0RGVnOiBNYXRoLm1heCgtMTIsIHRoaXMucGFyYW1zLmthd2FzYWtpT2Zmc2V0RGVnIC0gMSksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXl1cCcsIChlKSA9PiB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIHRoaXMuaG9sZGluZ0FjdHVhdG9yID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0U3R1ZGlvKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnBoYXNlID0gJ3N0dWRpbyc7XG4gICAgdGhpcy5zY2VuZU1nci5zZXRQaGFzZVZpc3VhbHMoJ3N0dWRpbycpO1xuICAgIHRoaXMudWkuc2V0UGhhc2UoJ3N0dWRpbycsIHRoaXMubWlzc2lvbklkKTtcbiAgICB0aGlzLnJlY29tcHV0ZU9yaWdhbWkoZmFsc2UpO1xuICAgIHRoaXMudWkub3BlblR1dG9yaWFsU2VxdWVuY2UoT05CT0FSRElOR19TRVFVRU5DRSwgZmFsc2UpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdE1pc3Npb24oaWQ6IE1pc3Npb25JZCk6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbklkID0gaWQ7XG4gICAgY29uc3QgbSA9IE1JU1NJT05TW2lkXTtcbiAgICB0aGlzLnBhcmFtcyA9IHtcbiAgICAgIGNvbHM6IG0uZGVmYXVsdENvbHMsXG4gICAgICByb3dzOiBtLmRlZmF1bHRSb3dzLFxuICAgICAgYWxwaGFEZWc6IG0uZGVmYXVsdEFscGhhRGVnLFxuICAgICAga2F3YXNha2lPZmZzZXREZWc6IG0uZGVmYXVsdEthd2FzYWtpT2Zmc2V0RGVnLFxuICAgICAgZm9sZFByb2dyZXNzOiBtLmRlZmF1bHRGb2xkUHJvZ3Jlc3MsXG4gICAgICBmbGlwcGVkQ3JlYXNlczogbmV3IFNldDxzdHJpbmc+KCksXG4gICAgfTtcbiAgICB0aGlzLnBoYXNlID0gJ3N0dWRpbyc7XG4gICAgdGhpcy5zY2VuZU1nci5zZXRQaGFzZVZpc3VhbHMoJ3N0dWRpbycpO1xuICAgIHRoaXMudWkuc2V0UGhhc2UoJ3N0dWRpbycsIHRoaXMubWlzc2lvbklkKTtcbiAgICB0aGlzLnJlY29tcHV0ZU9yaWdhbWkoZmFsc2UpO1xuXG4gICAgaWYgKGlkID09PSAnc2FpbCcpIHtcbiAgICAgIHRoaXMudWkuc2hvd0NvbmNlcHRPbmNlKCdzb2xhcl9zYWlsJyk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcmFtcyhwYXJ0aWFsOiBQYXJ0aWFsPE9taXQ8T3JpZ2FtaVBhcmFtcywgJ2ZsaXBwZWRDcmVhc2VzJz4+KTogdm9pZCB7XG4gICAgY29uc3QgcHJldkZvbGQgPSB0aGlzLnBhcmFtcy5mb2xkUHJvZ3Jlc3M7XG4gICAgY29uc3QgcHJldkNvbHMgPSB0aGlzLnBhcmFtcy5jb2xzO1xuICAgIGNvbnN0IHByZXZSb3dzID0gdGhpcy5wYXJhbXMucm93cztcblxuICAgIGlmIChwYXJ0aWFsLmNvbHMgIT09IHVuZGVmaW5lZCkgdGhpcy5wYXJhbXMuY29scyA9IHBhcnRpYWwuY29scztcbiAgICBpZiAocGFydGlhbC5yb3dzICE9PSB1bmRlZmluZWQpIHRoaXMucGFyYW1zLnJvd3MgPSBwYXJ0aWFsLnJvd3M7XG4gICAgaWYgKHBhcnRpYWwuYWxwaGFEZWcgIT09IHVuZGVmaW5lZCkgdGhpcy5wYXJhbXMuYWxwaGFEZWcgPSBwYXJ0aWFsLmFscGhhRGVnO1xuICAgIGlmIChwYXJ0aWFsLmthd2FzYWtpT2Zmc2V0RGVnICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMucGFyYW1zLmthd2FzYWtpT2Zmc2V0RGVnID0gcGFydGlhbC5rYXdhc2FraU9mZnNldERlZztcbiAgICB9XG4gICAgaWYgKHBhcnRpYWwuZm9sZFByb2dyZXNzICE9PSB1bmRlZmluZWQpIHRoaXMucGFyYW1zLmZvbGRQcm9ncmVzcyA9IHBhcnRpYWwuZm9sZFByb2dyZXNzO1xuXG4gICAgaWYgKHRoaXMucGFyYW1zLmNvbHMgIT09IHByZXZDb2xzIHx8IHRoaXMucGFyYW1zLnJvd3MgIT09IHByZXZSb3dzKSB7XG4gICAgICB0aGlzLnBhcmFtcy5mbGlwcGVkQ3JlYXNlcy5jbGVhcigpO1xuICAgIH1cblxuICAgIGNvbnN0IGZvbGREZWx0YSA9IE1hdGguYWJzKHRoaXMucGFyYW1zLmZvbGRQcm9ncmVzcyAtIHByZXZGb2xkKTtcbiAgICB0aGlzLnJlY29tcHV0ZU9yaWdhbWkoZm9sZERlbHRhID4gMC4wMik7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUNyZWFzZUZsaXAoY3JlYXNlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhcmFtcy5mbGlwcGVkQ3JlYXNlcy5oYXMoY3JlYXNlSWQpKSB7XG4gICAgICB0aGlzLnBhcmFtcy5mbGlwcGVkQ3JlYXNlcy5kZWxldGUoY3JlYXNlSWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBhcmFtcy5mbGlwcGVkQ3JlYXNlcy5hZGQoY3JlYXNlSWQpO1xuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZU9yaWdhbWkodHJ1ZSk7XG4gICAgaWYgKCF0aGlzLnNvbHV0aW9uLm1hZWthd2FWYWxpZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdHJlc3NfaHVtJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldENyZWFzZXMoKTogdm9pZCB7XG4gICAgdGhpcy5wYXJhbXMuZmxpcHBlZENyZWFzZXMuY2xlYXIoKTtcbiAgICB0aGlzLnBhcmFtcy5rYXdhc2FraU9mZnNldERlZyA9IDA7XG4gICAgdGhpcy5yZWNvbXB1dGVPcmlnYW1pKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVYcmF5KCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5zY2VuZU1nci5vcmlnYW1pLmdldFhyYXlNb2RlKCk7XG4gICAgdGhpcy5zY2VuZU1nci5vcmlnYW1pLnNldFhyYXlNb2RlKG5leHQpO1xuICAgIHRoaXMudWkuc2V0WHJheUJ1dHRvbihuZXh0KTtcbiAgICBpZiAobmV4dCkge1xuICAgICAgdGhpcy51aS5zaG93Q29uY2VwdE9uY2UoJ3hyYXlfc3RyZXNzJyk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnVpLnNldE11dGVJY29uKG11dGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlT3JpZ2FtaShwbGF5U2Z4OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IE1JU1NJT05TW3RoaXMubWlzc2lvbklkXTtcbiAgICB0aGlzLnNvbHV0aW9uID0gc29sdmVNaXVyYU9yaSh0aGlzLnBhcmFtcywgbSk7XG4gICAgdGhpcy5zY2VuZU1nci51cGRhdGVPcmlnYW1pKHRoaXMuc29sdXRpb24pO1xuICAgIHRoaXMudWkuc3luY0NvbnRyb2xzKHRoaXMucGFyYW1zLCB0aGlzLnNvbHV0aW9uLCB0aGlzLm1pc3Npb25JZCk7XG5cbiAgICBpZiAocGxheVNmeCkge1xuICAgICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICBpZiAobm93IC0gdGhpcy5sYXN0Rm9sZFNvdW5kVGltZSA+IDEyMCkge1xuICAgICAgICB0aGlzLmxhc3RGb2xkU291bmRUaW1lID0gbm93O1xuICAgICAgICBpZiAodGhpcy5zb2x1dGlvbi5tYXhTdHJlc3MgPiAwLjU1KSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdHJlc3NfaHVtJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdmb2xkX2NsaWNrJywge1xuICAgICAgICAgICAgdm9sdW1lOiAwLjQ1LFxuICAgICAgICAgICAgcmF0ZTogMC45ICsgdGhpcy5wYXJhbXMuZm9sZFByb2dyZXNzICogMC4zNSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RmFpcmluZ1Rlc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdzdHVkaW8nICYmIHRoaXMucGhhc2UgIT09ICdmYWlyaW5nX3Rlc3QnKSByZXR1cm47XG4gICAgdGhpcy51aS5jbG9zZU1vZGFsKCk7XG4gICAgdGhpcy5waGFzZSA9ICdmYWlyaW5nX3Rlc3QnO1xuICAgIHRoaXMuZmFpcmluZ1RpbWVyID0gMDtcblxuICAgIC8vIEVuc3VyZSBYLVJheSBpcyBvZmYgZHVyaW5nIGZhaXJpbmcgdmlzdWFsIGNoZWNrIHVubGVzcyBzdHJlc3NlZFxuICAgIHRoaXMuc2NlbmVNZ3Iuc2V0UGhhc2VWaXN1YWxzKCdmYWlyaW5nX3Rlc3QnKTtcbiAgICB0aGlzLnVpLnNldFBoYXNlKCdmYWlyaW5nX3Rlc3QnLCB0aGlzLm1pc3Npb25JZCk7XG5cbiAgICBjb25zdCBtID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSWRdO1xuICAgIHRoaXMubGFzdEZhaXJpbmdSZXN1bHQgPSBldmFsdWF0ZUZhaXJpbmdGaXQodGhpcy5zb2x1dGlvbiwgbSk7XG4gICAgdGhpcy51aS51cGRhdGVGYWlyaW5nU3RhdHVzKCdsb3dlcmluZycsIHRoaXMubGFzdEZhaXJpbmdSZXN1bHQsIHRoaXMubWlzc2lvbklkKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXR1cm5Ub1N0dWRpbygpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3N0dWRpbyc7XG4gICAgdGhpcy5ob2xkaW5nQWN0dWF0b3IgPSBmYWxzZTtcbiAgICB0aGlzLnNjZW5lTWdyLnNldFBoYXNlVmlzdWFscygnc3R1ZGlvJyk7XG4gICAgdGhpcy51aS5zZXRQaGFzZSgnc3R1ZGlvJywgdGhpcy5taXNzaW9uSWQpO1xuICAgIHRoaXMucmVjb21wdXRlT3JpZ2FtaShmYWxzZSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbmV4dE1pc3Npb24oKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dElkOiBNaXNzaW9uSWQgPSB0aGlzLm1pc3Npb25JZCA9PT0gJ3RlbGVzY29wZScgPyAnc2FpbCcgOiAndGVsZXNjb3BlJztcbiAgICB0aGlzLnNlbGVjdE1pc3Npb24obmV4dElkKTtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJPcmJpdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ29yYml0JztcbiAgICB0aGlzLm9yYml0RGVwbG95UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuaG9sZGluZ0FjdHVhdG9yID0gZmFsc2U7XG4gICAgdGhpcy5zY2VuZU1nci5vcmlnYW1pLnNldFhyYXlNb2RlKGZhbHNlKTtcbiAgICB0aGlzLnVpLnNldFhyYXlCdXR0b24oZmFsc2UpO1xuXG4gICAgLy8gU3RhcnQgcGFja2VkIGluIG9yYml0LCB0aGVuIHVuZnVybCB0byAwIGZvbGRQcm9ncmVzcyB2aWEgc2luZ2xlIGFjdHVhdG9yIHB1bGwhXG4gICAgY29uc3QgbSA9IE1JU1NJT05TW3RoaXMubWlzc2lvbklkXTtcbiAgICBjb25zdCBwYWNrZWRQYXJhbXM6IE9yaWdhbWlQYXJhbXMgPSB7XG4gICAgICAuLi50aGlzLnBhcmFtcyxcbiAgICAgIGZvbGRQcm9ncmVzczogMC45NixcbiAgICAgIGthd2FzYWtpT2Zmc2V0RGVnOiAwLFxuICAgICAgZmxpcHBlZENyZWFzZXM6IG5ldyBTZXQoKSxcbiAgICB9O1xuICAgIHRoaXMuc29sdXRpb24gPSBzb2x2ZU1pdXJhT3JpKHBhY2tlZFBhcmFtcywgbSk7XG4gICAgdGhpcy5zY2VuZU1nci51cGRhdGVPcmlnYW1pKHRoaXMuc29sdXRpb24pO1xuICAgIHRoaXMuc2NlbmVNZ3Iuc2V0UGhhc2VWaXN1YWxzKCdvcmJpdCcpO1xuICAgIHRoaXMudWkuc2V0UGhhc2UoJ29yYml0JywgdGhpcy5taXNzaW9uSWQpO1xuICAgIHRoaXMudWkudXBkYXRlT3JiaXRQcm9ncmVzcygwKTtcbiAgICB0aGlzLnVpLnNob3dDb25jZXB0T25jZSgnc2luZ2xlX2RvZicpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIC8vIFBvbGwgaGFyZHdhcmUgZ2FtZXBhZCBpZiBjb25uZWN0ZWRcbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZUJyZWF0aFRpbWUgKz0gZHQ7XG4gICAgICBjb25zdCBtID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSWRdO1xuICAgICAgY29uc3QgYnJlYXRoZUZvbGQgPSAwLjM4ICsgMC4zNCAqIE1hdGguc2luKHRoaXMudGl0bGVCcmVhdGhUaW1lICogMC45KTtcbiAgICAgIGNvbnN0IHByZXZpZXdTb2wgPSBzb2x2ZU1pdXJhT3JpKFxuICAgICAgICB7XG4gICAgICAgICAgY29sczogNCxcbiAgICAgICAgICByb3dzOiA0LFxuICAgICAgICAgIGFscGhhRGVnOiA2OCxcbiAgICAgICAgICBrYXdhc2FraU9mZnNldERlZzogMCxcbiAgICAgICAgICBmb2xkUHJvZ3Jlc3M6IGJyZWF0aGVGb2xkLFxuICAgICAgICAgIGZsaXBwZWRDcmVhc2VzOiBuZXcgU2V0KCksXG4gICAgICAgIH0sXG4gICAgICAgIG1cbiAgICAgICk7XG4gICAgICB0aGlzLnNjZW5lTWdyLnVwZGF0ZU9yaWdhbWkocHJldmlld1NvbCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZmFpcmluZ190ZXN0JyAmJiB0aGlzLmxhc3RGYWlyaW5nUmVzdWx0KSB7XG4gICAgICBjb25zdCBwcmV2VCA9IHRoaXMuZmFpcmluZ1RpbWVyO1xuICAgICAgdGhpcy5mYWlyaW5nVGltZXIgKz0gZHQ7XG4gICAgICBjb25zdCBkcm9wRHVyYXRpb24gPSAxLjQ1O1xuICAgICAgY29uc3QgZHJvcFQgPSBNYXRoLm1pbigxLCB0aGlzLmZhaXJpbmdUaW1lciAvIGRyb3BEdXJhdGlvbik7XG4gICAgICB0aGlzLnNjZW5lTWdyLnNldEZhaXJpbmdEcm9wUHJvZ3Jlc3MoZHJvcFQpO1xuXG4gICAgICBpZiAocHJldlQgPCBkcm9wRHVyYXRpb24gJiYgdGhpcy5mYWlyaW5nVGltZXIgPj0gZHJvcER1cmF0aW9uKSB7XG4gICAgICAgIGlmICh0aGlzLmxhc3RGYWlyaW5nUmVzdWx0LnBhc3NlZCkge1xuICAgICAgICAgIHRoaXMuc2NlbmVNZ3Iuc2V0RmFpcmluZ0ZlZWRiYWNrKCdwYXNzJyk7XG4gICAgICAgICAgdGhpcy51aS51cGRhdGVGYWlyaW5nU3RhdHVzKCdwYXNzJywgdGhpcy5sYXN0RmFpcmluZ1Jlc3VsdCwgdGhpcy5taXNzaW9uSWQpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZmFpcmluZ19sb2NrJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zY2VuZU1nci5zZXRGYWlyaW5nRmVlZGJhY2soJ2NydW5jaCcpO1xuICAgICAgICAgIHRoaXMuc2NlbmVNZ3IudHJpZ2dlckNydW5jaFNoYWtlKCk7XG4gICAgICAgICAgdGhpcy51aS51cGRhdGVGYWlyaW5nU3RhdHVzKCdjcnVuY2gnLCB0aGlzLmxhc3RGYWlyaW5nUmVzdWx0LCB0aGlzLm1pc3Npb25JZCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdmYWlyaW5nX2NydW5jaCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgICAgIHRoaXMudWkuc2hvd0NvbmNlcHRPbmNlKCdmYWlyaW5nX2VudmVsb3BlJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgcGFzc2VkLCB0cmFuc2l0aW9uIHRvIHJvY2tldCBsYXVuY2ggYWZ0ZXIgMS4xcyBsb2NrIGNvbmZpcm1hdGlvblxuICAgICAgaWYgKHRoaXMubGFzdEZhaXJpbmdSZXN1bHQucGFzc2VkICYmIHRoaXMuZmFpcmluZ1RpbWVyID49IGRyb3BEdXJhdGlvbiArIDEuMSkge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ2xhdW5jaGluZyc7XG4gICAgICAgIHRoaXMubGF1bmNoVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnNjZW5lTWdyLnNldFBoYXNlVmlzdWFscygnbGF1bmNoaW5nJyk7XG4gICAgICAgIHRoaXMuc2NlbmVNZ3Iuc2V0RmFpcmluZ0ZlZWRiYWNrKCdwYXNzJyk7XG4gICAgICAgIHRoaXMudWkudXBkYXRlRmFpcmluZ1N0YXR1cygnbGF1bmNoaW5nJywgdGhpcy5sYXN0RmFpcmluZ1Jlc3VsdCwgdGhpcy5taXNzaW9uSWQpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3JvY2tldF9sYXVuY2gnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2xhdW5jaGluZycpIHtcbiAgICAgIHRoaXMubGF1bmNoVGltZXIgKz0gZHQ7XG4gICAgICBjb25zdCBsYXVuY2hEdXJhdGlvbiA9IDIuMDtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCB0aGlzLmxhdW5jaFRpbWVyIC8gbGF1bmNoRHVyYXRpb24pO1xuICAgICAgdGhpcy5zY2VuZU1nci5zZXRMYXVuY2hQcm9ncmVzcyh0KTtcbiAgICAgIGlmICh0aGlzLmxhdW5jaFRpbWVyID49IGxhdW5jaER1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuZW50ZXJPcmJpdCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ29yYml0Jykge1xuICAgICAgaWYgKHRoaXMuaG9sZGluZ0FjdHVhdG9yICYmIHRoaXMub3JiaXREZXBsb3lQcm9ncmVzcyA8IDEpIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlQWN0dWF0b3IoZHQgKiAwLjM0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZUFjdHVhdG9yKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ29yYml0JykgcmV0dXJuO1xuICAgIHRoaXMub3JiaXREZXBsb3lQcm9ncmVzcyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMub3JiaXREZXBsb3lQcm9ncmVzcyArIGRlbHRhKSk7XG4gICAgY29uc3QgbSA9IE1JU1NJT05TW3RoaXMubWlzc2lvbklkXTtcbiAgICBjb25zdCBjdXJyZW50Rm9sZCA9ICgxIC0gdGhpcy5vcmJpdERlcGxveVByb2dyZXNzKSAqIDAuOTY7XG4gICAgY29uc3Qgc29sID0gc29sdmVNaXVyYU9yaShcbiAgICAgIHtcbiAgICAgICAgLi4udGhpcy5wYXJhbXMsXG4gICAgICAgIGZvbGRQcm9ncmVzczogY3VycmVudEZvbGQsXG4gICAgICAgIGthd2FzYWtpT2Zmc2V0RGVnOiAwLFxuICAgICAgICBmbGlwcGVkQ3JlYXNlczogbmV3IFNldCgpLFxuICAgICAgfSxcbiAgICAgIG1cbiAgICApO1xuICAgIHRoaXMuc29sdXRpb24gPSBzb2w7XG4gICAgdGhpcy5zY2VuZU1nci51cGRhdGVPcmlnYW1pKHNvbCk7XG4gICAgdGhpcy51aS51cGRhdGVPcmJpdFByb2dyZXNzKHRoaXMub3JiaXREZXBsb3lQcm9ncmVzcyk7XG5cbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0QWN0dWF0b3JTb3VuZFRpbWUgPiAzODAgJiYgdGhpcy5vcmJpdERlcGxveVByb2dyZXNzIDwgMSkge1xuICAgICAgdGhpcy5sYXN0QWN0dWF0b3JTb3VuZFRpbWUgPSBub3c7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FjdHVhdG9yX3doaXInLCB7XG4gICAgICAgIHZvbHVtZTogMC40NSxcbiAgICAgICAgcmF0ZTogMC44OCArIHRoaXMub3JiaXREZXBsb3lQcm9ncmVzcyAqIDAuMzUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5vcmJpdERlcGxveVByb2dyZXNzID49IDEpIHtcbiAgICAgIHRoaXMucGhhc2UgPSAnbWlzc2lvbl9jb21wbGV0ZSc7XG4gICAgICB0aGlzLmhvbGRpbmdBY3R1YXRvciA9IGZhbHNlO1xuICAgICAgY29uc3QgYm9udXMgPSB0aGlzLm1pc3Npb25JZCA9PT0gJ3NhaWwnID8gMTUwMCA6IDEwMDA7XG4gICAgICBjb25zdCBlZmZpY2llbmN5Qm9udXMgPSBNYXRoLnJvdW5kKHRoaXMucGFja2VkQ29tcHJlc3Npb25QZXJjZW50ICogNSk7XG4gICAgICB0aGlzLnNjb3JlICs9IGJvbnVzICsgZWZmaWNpZW5jeUJvbnVzO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdkZXBsb3lfc3VjY2VzcycsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgdGhpcy51aS5zaG93T3JiaXRDb21wbGV0ZSh0aGlzLm1pc3Npb25JZCwgdGhpcy5zY29yZSwgdGhpcy5wYWNrZWRDb21wcmVzc2lvblBlcmNlbnQpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ29yYml0Jykge1xuICAgICAgICBjb25zdCBhUHJlc3NlZCA9IHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzddPy5wcmVzc2VkO1xuICAgICAgICBpZiAoYVByZXNzZWQpIHRoaXMuaG9sZGluZ0FjdHVhdG9yID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvb3AodGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lci51cGRhdGUodGltZSk7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCB0aGlzLnRpbWVyLmdldERlbHRhKCkpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMuc2NlbmVNZ3IudGljayhkdCwgdGhpcy5waGFzZSk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICAgIG1pc3Npb246IHRoaXMubWlzc2lvbklkLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIGZvbGRQcm9ncmVzczogdGhpcy5wYXJhbXMuZm9sZFByb2dyZXNzLFxuICAgICAgICAgIGFscGhhRGVnOiB0aGlzLnBhcmFtcy5hbHBoYURlZyxcbiAgICAgICAgICBrYXdhc2FraU9mZnNldERlZzogdGhpcy5wYXJhbXMua2F3YXNha2lPZmZzZXREZWcsXG4gICAgICAgICAgY29sczogdGhpcy5wYXJhbXMuY29scyxcbiAgICAgICAgICByb3dzOiB0aGlzLnBhcmFtcy5yb3dzLFxuICAgICAgICAgIHhyYXlNb2RlOiBmYWxzZSxcbiAgICAgICAgICBrYXdhc2FraVZhbGlkOiB0aGlzLnNvbHV0aW9uLmthd2FzYWtpVmFsaWQsXG4gICAgICAgICAgcGFja2VkRGlhbWV0ZXJNOiB0aGlzLnNvbHV0aW9uLnBhY2tlZERpYW1ldGVyTSxcbiAgICAgICAgICBvcmJpdERlcGxveVByb2dyZXNzOiB0aGlzLm9yYml0RGVwbG95UHJvZ3Jlc3MsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgICAgIGxldCByZW0gPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgICAgd2hpbGUgKHJlbSA+IDFlLTYpIHtcbiAgICAgICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbSk7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgICAgcmVtIC09IGR0O1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNldFBhcmFtczogKHBhcnRpYWwpID0+IHRoaXMudXBkYXRlUGFyYW1zKHBhcnRpYWwpLFxuICAgICAgc3RhcnRGYWlyaW5nVGVzdDogKCkgPT4gdGhpcy5zdGFydEZhaXJpbmdUZXN0KCksXG4gICAgICBzZXRNaXNzaW9uOiAoaWQpID0+IHRoaXMuc2VsZWN0TWlzc2lvbihpZCksXG4gICAgICBwdWxsQWN0dWF0b3I6IChkZWx0YSkgPT4gdGhpcy5hZHZhbmNlQWN0dWF0b3IoZGVsdGEpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5waGFzZSA9PT0gJ3RpdGxlJyA/ICd0aXRsZScgOiAncGxheWluZyc7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGhhc2UgPSB0aGlzLnBoYXNlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1pc3Npb24gPSB0aGlzLm1pc3Npb25JZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSB0aGlzLmxpdmVzO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXllciA9IHtcbiAgICAgIGZvbGRQcm9ncmVzczogdGhpcy5wYXJhbXMuZm9sZFByb2dyZXNzLFxuICAgICAgYWxwaGFEZWc6IHRoaXMucGFyYW1zLmFscGhhRGVnLFxuICAgICAga2F3YXNha2lPZmZzZXREZWc6IHRoaXMucGFyYW1zLmthd2FzYWtpT2Zmc2V0RGVnLFxuICAgICAgY29sczogdGhpcy5wYXJhbXMuY29scyxcbiAgICAgIHJvd3M6IHRoaXMucGFyYW1zLnJvd3MsXG4gICAgICB4cmF5TW9kZTogdGhpcy5zY2VuZU1nci5vcmlnYW1pPy5nZXRYcmF5TW9kZSgpID8/IGZhbHNlLFxuICAgICAga2F3YXNha2lWYWxpZDogdGhpcy5zb2x1dGlvbi5rYXdhc2FraVZhbGlkLFxuICAgICAgcGFja2VkRGlhbWV0ZXJNOiBOdW1iZXIodGhpcy5zb2x1dGlvbi5wYWNrZWREaWFtZXRlck0udG9GaXhlZCgyKSksXG4gICAgICBvcmJpdERlcGxveVByb2dyZXNzOiBOdW1iZXIodGhpcy5vcmJpdERlcGxveVByb2dyZXNzLnRvRml4ZWQoMikpLFxuICAgIH07XG4gIH1cbn1cblxubmV3IE9yYml0YWxPcmlnYW1pR2FtZSgpO1xuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdElkLCBNaXNzaW9uQ29uZmlnLCBNaXNzaW9uSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBSZWNvcmQ8TWlzc2lvbklkLCBNaXNzaW9uQ29uZmlnPiA9IHtcbiAgdGVsZXNjb3BlOiB7XG4gICAgaWQ6ICd0ZWxlc2NvcGUnLFxuICAgIGNvZGU6ICdNSVNTSU9OIDAxIFx1MjAyMiBIRUxJT1MtNjUnLFxuICAgIG5hbWU6ICc2LjVtIFNwYWNlIFRlbGVzY29wZSBNaXJyb3InLFxuICAgIHNob3J0TmFtZTogJzYuNW0gTWlycm9yJyxcbiAgICB1bmZvbGRlZFNwYW5NZXRlcnM6IDYuNSxcbiAgICBzdHVkaW9TcGFuVW5pdHM6IDQuOCxcbiAgICBmYWlyaW5nQmF5RGlhbWV0ZXJNOiA0LjYsXG4gICAgZmFpcmluZ0JheUhlaWdodE06IDUuMixcbiAgICBkZWZhdWx0Q29sczogMixcbiAgICBkZWZhdWx0Um93czogMixcbiAgICBkZWZhdWx0QWxwaGFEZWc6IDY4LFxuICAgIGRlZmF1bHRLYXdhc2FraU9mZnNldERlZzogNixcbiAgICBkZWZhdWx0Rm9sZFByb2dyZXNzOiAwLjI1LFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1BhY2sgYSA2LjUtbWV0ZXIgZ29sZC1jb2F0ZWQgc2VnbWVudGVkIHNwYWNlIHRlbGVzY29wZSBtaXJyb3IgaW5zaWRlIGEgNS1tZXRlciByb2NrZXQgZmFpcmluZyAoNC42bSB1c2FibGUgYmF5KS4nLFxuICB9LFxuICBzYWlsOiB7XG4gICAgaWQ6ICdzYWlsJyxcbiAgICBjb2RlOiAnTUlTU0lPTiAwMiBcdTIwMjIgQUVUSEVSLTEwMCcsXG4gICAgbmFtZTogJzEwMG0gRGVlcC1TcGFjZSBTb2xhciBTYWlsJyxcbiAgICBzaG9ydE5hbWU6ICcxMDBtIFNvbGFyIFNhaWwnLFxuICAgIHVuZm9sZGVkU3Bhbk1ldGVyczogMTAwLjAsXG4gICAgc3R1ZGlvU3BhblVuaXRzOiA1LjYsXG4gICAgZmFpcmluZ0JheURpYW1ldGVyTTogNC42LFxuICAgIGZhaXJpbmdCYXlIZWlnaHRNOiA1LjIsXG4gICAgZGVmYXVsdENvbHM6IDQsXG4gICAgZGVmYXVsdFJvd3M6IDQsXG4gICAgZGVmYXVsdEFscGhhRGVnOiA2NCxcbiAgICBkZWZhdWx0S2F3YXNha2lPZmZzZXREZWc6IC04LFxuICAgIGRlZmF1bHRGb2xkUHJvZ3Jlc3M6IDAuMixcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdDb21wcmVzcyBhIG1hc3NpdmUgMTAwLW1ldGVyIHJlZmxlY3RpdmUgc29sYXIgc2FpbCBpbnRvIHRoZSBzYW1lIDUtbWV0ZXIgcm9ja2V0IGZhaXJpbmcgdXNpbmcgaGlnaC1kZW5zaXR5IE1pdXJhLU9yaSBjcmVhc2VzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIENvbmNlcHREaWFsb2cge1xuICBpZDogQ29uY2VwdElkO1xuICB0YWc6IHN0cmluZztcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICB0aXA6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8Q29uY2VwdElkLCBDb25jZXB0RGlhbG9nPiA9IHtcbiAgd2VsY29tZToge1xuICAgIGlkOiAnd2VsY29tZScsXG4gICAgdGFnOiAnU1RFUCAxIFx1MjAyMiBUSEUgRU5HSU5FRVJJTkcgQ0hBTExFTkdFJyxcbiAgICB0aXRsZTogJ0hvdyBEbyBZb3UgRml0IGEgR2lhbnQgU3BhY2VjcmFmdCBpbiBhIFJvY2tldD8nLFxuICAgIGJvZHk6ICdBIGdpYW50IHNwYWNlIHRlbGVzY29wZSBtaXJyb3IgaXMgNi41IG1ldGVycyB3aWRlXHUyMDE0YmlnZ2VyIHRoYW4gYSBzY2hvb2wgYnVzISBZZXQgdGhlIG5vc2UgY29uZSBvZiBvdXIgcm9ja2V0IChjYWxsZWQgYSBmYWlyaW5nKSBvbmx5IGhhcyA0LjYgbWV0ZXJzIG9mIHVzYWJsZSBzcGFjZSBpbnNpZGUuIEFlcm9zcGFjZSBlbmdpbmVlcnMgYm9ycm93IGFuY2llbnQgSmFwYW5lc2Ugb3JpZ2FtaSBtYXRoIHRvIGZvbGQgcmlnaWQgZ29sZCBwYW5lbHMgZmxhdCB3aXRob3V0IGJyZWFraW5nIHRoZW0uJyxcbiAgICB0aXA6ICdZb3VyIEdvYWw6IEZpeCB0aGUgY3JlYXNlIG1hdGgsIGZvbGQgdGhlIHNwYWNlY3JhZnQgY29tcGFjdGx5LCBwYXNzIHRoZSA1bSBGYWlyaW5nIEZpdCBUZXN0LCBhbmQgdW5mdXJsIGl0IGluIG9yYml0IScsXG4gIH0sXG4gIG1pdXJhX29yaToge1xuICAgIGlkOiAnbWl1cmFfb3JpJyxcbiAgICB0YWc6ICdTVEVQIDIgXHUyMDIyIE1JVVJBLU9SSSBGT0xESU5HJyxcbiAgICB0aXRsZTogJ1doYXQgSXMgTWl1cmEtT3JpPycsXG4gICAgYm9keTogJ0ludmVudGVkIGJ5IGFzdHJvcGh5c2ljaXN0IEtvcnlvIE1pdXJhLCBNaXVyYS1PcmkgZGl2aWRlcyBhIGZsYXQgc3VyZmFjZSBpbnRvIGEgemlnLXphZyBncmlkIG9mIGlkZW50aWNhbCBwYXJhbGxlbG9ncmFtcy4gVW5saWtlIGFuIG9yZGluYXJ5IG1hcCB0aGF0IGZvbGRzIG9uZSBkaXJlY3Rpb24gYXQgYSB0aW1lLCBNaXVyYS1Pcmkgc2hyaW5rcyBpbiBsZW5ndGggQU5EIHdpZHRoIHNpbXVsdGFuZW91c2x5IHdoZW4geW91IHB1c2ggdHdvIG9wcG9zaXRlIGNvcm5lcnMgdG9nZXRoZXIuJyxcbiAgICB0aXA6ICdUcnkgZHJhZ2dpbmcgdGhlIEZvbGQgQ29tcHJlc3Npb24gc2xpZGVyIGFuZCBjaG9vc2luZyBhIGRlbnNlciBDcmVhc2UgR3JpZCAobGlrZSA0XHUwMEQ3NCBvciA2XHUwMEQ3NikgdG8gcGFjayB0aGUgcGFuZWxzIHNtYWxsZXIhJyxcbiAgfSxcbiAga2F3YXNha2k6IHtcbiAgICBpZDogJ2thd2FzYWtpJyxcbiAgICB0YWc6ICdTVEVQIDMgXHUyMDIyIEtBV0FTQUtJXHUyMDE5UyBUSEVPUkVNJyxcbiAgICB0aXRsZTogJ1RoZSAxODBcdTAwQjAgUnVsZSBmb3IgRmxhdCBGb2xkaW5nJyxcbiAgICBib2R5OiAnRm9yIGEgZm9sZGVkIHNoZWV0IHRvIGxpZSBjb21wbGV0ZWx5IGZsYXQgd2l0aG91dCB0ZWFyaW5nIG9yIGphbW1pbmcsIGV2ZXJ5IGludGVyaW9yIGNyZWFzZSBpbnRlcnNlY3Rpb24gbXVzdCBvYmV5IEthd2FzYWtpXHUyMDE5cyBUaGVvcmVtOiB0aGUgYWx0ZXJuYXRpbmcgYW5nbGVzIGFyb3VuZCB0aGUgY29ybmVyIG11c3QgYWRkIHVwIHRvIGV4YWN0bHkgMTgwXHUwMEIwIChcdTAzQjhcdTIwODEgKyBcdTAzQjhcdTIwODMgPSAxODBcdTAwQjApLicsXG4gICAgdGlwOiAnUmlnaHQgbm93IHlvdXIgVmVydGV4IEJhbGFuY2UgaXMgc2xpZ2h0bHkgc2tld2VkISBTbGlkZSBWZXJ0ZXggQmFsYW5jZSB1bnRpbCBcdTAzQjhcdTIwODEgKyBcdTAzQjhcdTIwODMgPSAxODAuMFx1MDBCMCBhbmQgd2F0Y2ggdGhlIHJlZCBzdHJlc3MgdmFuaXNoLicsXG4gIH0sXG4gIHhyYXlfc3RyZXNzOiB7XG4gICAgaWQ6ICd4cmF5X3N0cmVzcycsXG4gICAgdGFnOiAnU1RFUCA0IFx1MjAyMiBYLVJBWSBTVFJFU1MgU0NBTicsXG4gICAgdGl0bGU6ICdTcG90dGluZyBIaWRkZW4gU3RydWN0dXJhbCBTdHJhaW4nLFxuICAgIGJvZHk6ICdSZWFsIGRlcGxveWFibGUtc3RydWN0dXJlcyBlbmdpbmVlcnMgcnVuIHN0cmVzcyBzaW11bGF0aW9ucyBiZWZvcmUgbGF1bmNoaW5nLiBUdXJuIG9uIFgtUmF5IG1vZGUgYW55dGltZSB0byBzZWUgdGhyb3VnaCB0aGUgZ29sZCBwYW5lbHM6IGNvb2wgY3lhbiBhbmQgZ3JlZW4gY3JlYXNlcyBtZWFuIHNtb290aCwgc2FmZSBtb3Rpb247IGdsb3dpbmcgUkVEIGxpbmVzIHdhcm4geW91IHdoZXJlIHBhbmVscyBhcmUgYmluZGluZyBvciBjb2xsaWRpbmcuJyxcbiAgICB0aXA6ICdZb3UgY2FuIGFsc28gdGFwIGxpbmVzIG9uIHRoZSAyRCBDcmVhc2UgQmx1ZXByaW50IHRvIGZsaXAgTW91bnRhaW4gYW5kIFZhbGxleSBmb2xkc1x1MjAxNHNlZSB3aGF0IGhhcHBlbnMgd2hlbiB5b3UgYnJlYWsgdGhlIHBhdHRlcm4hJyxcbiAgfSxcbiAgZmFpcmluZ19lbnZlbG9wZToge1xuICAgIGlkOiAnZmFpcmluZ19lbnZlbG9wZScsXG4gICAgdGFnOiAnTEFVTkNIIFNBRkVUWSBcdTIwMjIgUk9DS0VUIEZBSVJJTkcnLFxuICAgIHRpdGxlOiAnQXZvaWRpbmcgYSBGYWlyaW5nIENydW5jaCcsXG4gICAgYm9keTogJ1RoZSByb2NrZXQgZmFpcmluZyBwcm90ZWN0cyBkZWxpY2F0ZSBnb2xkIG1pcnJvcnMgZnJvbSBzdXBlcnNvbmljIGFpciBkdXJpbmcgbGlmdG9mZi4gSWYgeW91ciBmb2xkZWQgc3BhY2VjcmFmdCBpcyBldmVuIGEgZmV3IGNlbnRpbWV0ZXJzIHRvbyB3aWRlLCB0YWxsLCBvciBzdHJlc3NlZCwgdGhlIGZhaXJpbmcgd2FsbHMgd2lsbCBjcnVzaCBpdCBkdXJpbmcgaW50ZWdyYXRpb25cdTIwMTRhIGNhdGFzdHJvcGhpYyBGYWlyaW5nIENydW5jaCEnLFxuICAgIHRpcDogJ0tlZXAgUGFja2VkIERpYW1ldGVyIHVuZGVyIDQuNjBtLCBIZWlnaHQgdW5kZXIgNS4yMG0sIGFuZCBLYXdhc2FraSBTdHJlc3MgYXQgTE9XIGJlZm9yZSBsYXVuY2hpbmcuJyxcbiAgfSxcbiAgc2luZ2xlX2RvZjoge1xuICAgIGlkOiAnc2luZ2xlX2RvZicsXG4gICAgdGFnOiAnT1JCSVRBTCBNRUNIQU5JQ1MgXHUyMDIyIDEtRE9GIERFUExPWU1FTlQnLFxuICAgIHRpdGxlOiAnT25lIE1vdG9yIFB1bGwgdG8gVW5mdXJsIEV2ZXJ5dGhpbmcnLFxuICAgIGJvZHk6ICdNb3RvcnMgYXJlIGhlYXZ5IGFuZCBjYW4gZnJlZXplIGluIGRlZXAgc3BhY2UuIEJlY2F1c2UgTWl1cmEtT3JpIGhhcyBhIFNpbmdsZSBEZWdyZWUgb2YgRnJlZWRvbSAoMS1ET0YpLCBldmVyeSBoaW5nZSBpcyBtZWNoYW5pY2FsbHkgbGlua2VkXHUyMDE0cHVsbGluZyBqdXN0IE9ORSBhY3R1YXRvciBtb3RvciBzbW9vdGhseSB1bmZvbGRzIHRoZSBlbnRpcmUgbWlycm9yIGFycmF5IGluIHBlcmZlY3Qgc3luY2hyb25pemF0aW9uIScsXG4gICAgdGlwOiAnSG9sZCB0aGUgQWN0dWF0b3IgTW90b3IgYnV0dG9uIChvciBTcGFjZWJhcikgdW50aWwgZGVwbG95bWVudCByZWFjaGVzIDEwMCUgYW5kIGxvY2tzIGludG8gb3JiaXQuJyxcbiAgfSxcbiAgc29sYXJfc2FpbDoge1xuICAgIGlkOiAnc29sYXJfc2FpbCcsXG4gICAgdGFnOiAnTUlTU0lPTiAwMiBcdTIwMjIgMTAwbSBTT0xBUiBTQUlMJyxcbiAgICB0aXRsZTogJ1NhaWxpbmcgb24gUHVyZSBTdW5saWdodCcsXG4gICAgYm9keTogJ0Egc29sYXIgc2FpbCB1c2VzIHVsdHJhLXRoaW4gcmVmbGVjdGl2ZSBnb2xkIGZpbG0gdG8gY2F0Y2ggZ2VudGxlIHByZXNzdXJlIGZyb20gcGhvdG9ucyBvZiBzdW5saWdodFx1MjAxNG5vIHJvY2tldCBmdWVsIG5lZWRlZCEgUGFja2luZyBhIDEwMC1tZXRlciBzYWlsIChsb25nZXIgdGhhbiBhIGZvb3RiYWxsIGZpZWxkKSBpbnRvIGEgNS1tZXRlciBmYWlyaW5nIHJlcXVpcmVzIGEgaGlnaC1kZW5zaXR5IDZcdTAwRDc2IE1pdXJhLU9yaSBjcmVhc2UgcGF0dGVybiBhbmQgcGVyZmVjdCAxODBcdTAwQjAgS2F3YXNha2kgYmFsYW5jZS4nLFxuICAgIHRpcDogJ1N3aXRjaCB0byBhIDZcdTAwRDc2IGNyZWFzZSBncmlkLCBhbGlnbiBLYXdhc2FraSB0byAxODBcdTAwQjAsIGFuZCBjb21wcmVzcyB0aWdodGx5IHRvIGZpdCB0aGUgNC42MG0gYmF5IScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgT05CT0FSRElOR19TRVFVRU5DRTogQ29uY2VwdElkW10gPSBbXG4gICd3ZWxjb21lJyxcbiAgJ21pdXJhX29yaScsXG4gICdrYXdhc2FraScsXG4gICd4cmF5X3N0cmVzcycsXG5dO1xuIiwgImltcG9ydCB0eXBlIHtcbiAgQ3JlYXNlU2VnbWVudCxcbiAgRmFpcmluZ0NoZWNrUmVzdWx0LFxuICBNaXNzaW9uQ29uZmlnLFxuICBPcmlnYW1pUGFyYW1zLFxuICBPcmlnYW1pU29sdXRpb24sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUcyUkFEID0gTWF0aC5QSSAvIDE4MDtcblxuLyoqXG4gKiBDb21wdXRlcyBleGFjdCByaWdpZCBNaXVyYS1PcmkgM0QgdmVydGV4IGdlb21ldHJ5LCBjcmVhc2UgbGluZXMsXG4gKiBLYXdhc2FraSdzIHRoZW9yZW0gYWx0ZXJuYXRpbmcgYW5nbGUgc3VtLCBNYWVrYXdhIE0vViB2YWxpZGl0eSxcbiAqIHN0cnVjdHVyYWwgc3RyZXNzIHZhbHVlcywgYW5kIHJlYWwtd29ybGQgcGFja2VkIGZhaXJpbmcgZGltZW5zaW9ucy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNvbHZlTWl1cmFPcmkoXG4gIHBhcmFtczogT3JpZ2FtaVBhcmFtcyxcbiAgbWlzc2lvbjogTWlzc2lvbkNvbmZpZ1xuKTogT3JpZ2FtaVNvbHV0aW9uIHtcbiAgY29uc3QgY29scyA9IE1hdGgubWF4KDIsIE1hdGgubWluKDgsIE1hdGgucm91bmQocGFyYW1zLmNvbHMpKSk7XG4gIGNvbnN0IHJvd3MgPSBNYXRoLm1heCgyLCBNYXRoLm1pbig4LCBNYXRoLnJvdW5kKHBhcmFtcy5yb3dzKSkpO1xuICBjb25zdCBhbHBoYURlZyA9IE1hdGgubWF4KDUwLCBNYXRoLm1pbig4MiwgcGFyYW1zLmFscGhhRGVnKSk7XG4gIGNvbnN0IGFscGhhID0gYWxwaGFEZWcgKiBERUcyUkFEO1xuICBjb25zdCBrYXdhc2FraU9mZnNldERlZyA9IE1hdGgubWF4KC0xMiwgTWF0aC5taW4oMTIsIHBhcmFtcy5rYXdhc2FraU9mZnNldERlZykpO1xuICBjb25zdCBmb2xkUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwYXJhbXMuZm9sZFByb2dyZXNzKSk7XG5cbiAgLy8gRGloZWRyYWwgZm9sZCBhbmdsZSB0aGV0YTogMCA9IGZsYXQsIH44MyBkZWcgPSB0aWdodGx5IHBhY2tlZFxuICBjb25zdCB0aGV0YSA9IGZvbGRQcm9ncmVzcyAqIChNYXRoLlBJICogMC40NjUpO1xuICBjb25zdCBzaW5UID0gTWF0aC5zaW4odGhldGEpO1xuICBjb25zdCBjb3NUID0gTWF0aC5jb3ModGhldGEpO1xuICBjb25zdCBzaW5BID0gTWF0aC5zaW4oYWxwaGEpO1xuICBjb25zdCB0YW5BID0gTWF0aC50YW4oYWxwaGEpO1xuXG4gIC8vIFN0dWRpby1zcGFjZSBjZWxsIGVkZ2UgbGVuZ3RocyBzbyBmbGF0IHNwYW4gZXF1YWxzIG1pc3Npb24uc3R1ZGlvU3BhblVuaXRzXG4gIGNvbnN0IGEgPSBtaXNzaW9uLnN0dWRpb1NwYW5Vbml0cyAvIGNvbHM7XG4gIGNvbnN0IGIgPSAobWlzc2lvbi5zdHVkaW9TcGFuVW5pdHMgKiAwLjkyKSAvIChyb3dzICogc2luQSk7XG5cbiAgLy8gRXhhY3QgcmlnaWQgTWl1cmEtT3JpIGtpbmVtYXRpYyBwcm9qZWN0aW9ucyAoU2NoZW5rICYgR3Vlc3QpOlxuICAvLyBFZGdlIGE6IHNxcnQoTF4yICsgSF4yKSA9IGEgaWRlbnRpY2FsbHlcbiAgLy8gRWRnZSBiOiBzcXJ0KFZeMiArIFNeMikgPSBiIGlkZW50aWNhbGx5XG4gIC8vIERvdCBwcm9kdWN0IGVfYSAuIGVfYiA9IGEgKiBiICogY29zKGFscGhhKSBpZGVudGljYWxseSBmb3IgYWxsIHRoZXRhIVxuICBjb25zdCBMID0gYSAqIE1hdGguc3FydChNYXRoLm1heCgxZS02LCAxIC0gc2luVCAqIHNpblQgKiBzaW5BICogc2luQSkpO1xuICBjb25zdCBIID0gYSAqIHNpblQgKiBzaW5BO1xuICBjb25zdCBkZW5vbSA9IE1hdGguc3FydCgxICsgY29zVCAqIGNvc1QgKiB0YW5BICogdGFuQSk7XG4gIGNvbnN0IFYgPSBiIC8gZGVub207XG4gIGNvbnN0IFMgPSAoYiAqIGNvc1QgKiB0YW5BKSAvIGRlbm9tO1xuXG4gIC8vIEthd2FzYWtpJ3MgdGhlb3JlbSBhbHRlcm5hdGluZyBzdW06IHRoZXRhMSArIHRoZXRhMyA9IDE4MCArIDIgKiBkZWx0YVxuICBjb25zdCBrYXdhc2FraVN1bURlZyA9IDE4MCArIGthd2FzYWtpT2Zmc2V0RGVnICogMjtcbiAgY29uc3Qga2F3YXNha2lFcnJvclJhdGlvID0gTWF0aC5taW4oMSwgTWF0aC5hYnMoa2F3YXNha2lPZmZzZXREZWcpIC8gMTApO1xuICBjb25zdCBrYXdhc2FraVZhbGlkID0gTWF0aC5hYnMoa2F3YXNha2lPZmZzZXREZWcpIDw9IDAuNzU7XG5cbiAgLy8gTWFla2F3YSAvIGNyZWFzZSBNLVYgZmxpcCBjaGVja1xuICBjb25zdCBtYWVrYXdhVmFsaWQgPSBwYXJhbXMuZmxpcHBlZENyZWFzZXMuc2l6ZSA9PT0gMDtcblxuICAvLyBDb21wdXRlIHJhdyB2ZXJ0ZXggY29vcmRpbmF0ZXNcbiAgY29uc3QgbnggPSBjb2xzICsgMTtcbiAgY29uc3QgbnkgPSByb3dzICsgMTtcbiAgY29uc3QgdmVydGljZXMgPSBuZXcgRmxvYXQzMkFycmF5KG54ICogbnkgKiAzKTtcblxuICBsZXQgbWluWCA9IEluZmluaXR5LFxuICAgIG1heFggPSAtSW5maW5pdHk7XG4gIGxldCBtaW5ZID0gSW5maW5pdHksXG4gICAgbWF4WSA9IC1JbmZpbml0eTtcbiAgbGV0IG1pblogPSBJbmZpbml0eSxcbiAgICBtYXhaID0gLUluZmluaXR5O1xuXG4gIC8vIEdlb21ldHJpYyBiaW5kaW5nIHdhcnAgd2hlbiBLYXdhc2FraSdzIHRoZW9yZW0gaXMgdmlvbGF0ZWQgZHVyaW5nIGZvbGRpbmdcbiAgY29uc3Qgd2FycEFtcCA9IGthd2FzYWtpRXJyb3JSYXRpbyAqIGZvbGRQcm9ncmVzcyAqIDAuNDI7XG5cbiAgZm9yIChsZXQgaiA9IDA7IGogPCBueTsgaisrKSB7XG4gICAgY29uc3QgemlnUGFyaXR5ID0gaiAlIDI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBueDsgaSsrKSB7XG4gICAgICBjb25zdCByaWRnZVBhcml0eSA9IGkgJSAyO1xuICAgICAgbGV0IHggPSBpICogTCArIHppZ1Bhcml0eSAqIFY7XG4gICAgICBsZXQgeSA9IHJpZGdlUGFyaXR5ICogSDtcbiAgICAgIGxldCB6ID0gaiAqIFM7XG5cbiAgICAgIC8vIEFwcGx5IHZpc2libGUgYXN5bW1ldHJpYyB0b3JzaW9uL2J1Y2tsaW5nIGlmIEthd2FzYWtpIG9mZnNldCAhPSAwXG4gICAgICBpZiAod2FycEFtcCA+IDAuMDAxKSB7XG4gICAgICAgIGNvbnN0IHNpZ24gPSAoaSArIGopICUgMiA9PT0gMCA/IDEgOiAtMTtcbiAgICAgICAgY29uc3QgZGlzdEZyb21DZW50ZXIgPSBNYXRoLmh5cG90KGkgLSBjb2xzICogMC41LCBqIC0gcm93cyAqIDAuNSk7XG4gICAgICAgIHkgKz0gc2lnbiAqIHdhcnBBbXAgKiAoMC4zNSArIDAuMTggKiBkaXN0RnJvbUNlbnRlcik7XG4gICAgICAgIHggKz0ga2F3YXNha2lPZmZzZXREZWcgKiAwLjAxMiAqIGZvbGRQcm9ncmVzcyAqIChqIC0gcm93cyAqIDAuNSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGlkeCA9IChqICogbnggKyBpKSAqIDM7XG4gICAgICB2ZXJ0aWNlc1tpZHhdID0geDtcbiAgICAgIHZlcnRpY2VzW2lkeCArIDFdID0geTtcbiAgICAgIHZlcnRpY2VzW2lkeCArIDJdID0gejtcblxuICAgICAgaWYgKHggPCBtaW5YKSBtaW5YID0geDtcbiAgICAgIGlmICh4ID4gbWF4WCkgbWF4WCA9IHg7XG4gICAgICBpZiAoeSA8IG1pblkpIG1pblkgPSB5O1xuICAgICAgaWYgKHkgPiBtYXhZKSBtYXhZID0geTtcbiAgICAgIGlmICh6IDwgbWluWikgbWluWiA9IHo7XG4gICAgICBpZiAoeiA+IG1heFopIG1heFogPSB6O1xuICAgIH1cbiAgfVxuXG4gIC8vIENlbnRlciB0aGUgZ2VvbWV0cnkgaW4gWCBhbmQgWiwgcmVzdGluZyBib3R0b20gYXQgWSA9IDBcbiAgY29uc3QgY3ggPSAobWluWCArIG1heFgpICogMC41O1xuICBjb25zdCBjeiA9IChtaW5aICsgbWF4WikgKiAwLjU7XG4gIGZvciAobGV0IGsgPSAwOyBrIDwgdmVydGljZXMubGVuZ3RoOyBrICs9IDMpIHtcbiAgICB2ZXJ0aWNlc1trXSAtPSBjeDtcbiAgICB2ZXJ0aWNlc1trICsgMV0gLT0gbWluWTtcbiAgICB2ZXJ0aWNlc1trICsgMl0gLT0gY3o7XG4gIH1cblxuICBjb25zdCBzdHVkaW9XaWR0aCA9IG1heFggLSBtaW5YO1xuICBjb25zdCBzdHVkaW9EZXB0aCA9IG1heFogLSBtaW5aO1xuICBjb25zdCBzdHVkaW9IZWlnaHQgPSBtYXhZIC0gbWluWTtcbiAgY29uc3Qgc3R1ZGlvUmFkaXVzID0gTWF0aC5oeXBvdChzdHVkaW9XaWR0aCAqIDAuNSwgc3R1ZGlvRGVwdGggKiAwLjUpO1xuXG4gIC8vIEJ1aWxkIGNyZWFzZSBzZWdtZW50cyAoaG9yaXpvbnRhbCB6aWctemFnIHJpZGdlcyAmIHZlcnRpY2FsIHppZy16YWcgZm9sZHMpXG4gIGNvbnN0IGNyZWFzZXM6IENyZWFzZVNlZ21lbnRbXSA9IFtdO1xuICBsZXQgbWF4U3RyZXNzID0gMDtcblxuICAvLyBCYXNlIHN0cmVzcyBmcm9tIEthd2FzYWtpIHZpb2xhdGlvbiBpbmNyZWFzZXMgd2l0aCBmb2xkIGNvbXByZXNzaW9uXG4gIGNvbnN0IGthd2FzYWtpU3RyZXNzID0gTWF0aC5taW4oMSwga2F3YXNha2lFcnJvclJhdGlvICogKDAuMjUgKyAwLjk1ICogZm9sZFByb2dyZXNzKSk7XG5cbiAgLy8gSGVscGVyIHRvIGdldCAyRCBub3JtYWxpemVkIGJsdWVwcmludCBjb29yZGluYXRlcyAoMC4uMSlcbiAgY29uc3QgZ2V0VVYgPSAoaTogbnVtYmVyLCBqOiBudW1iZXIpOiBbbnVtYmVyLCBudW1iZXJdID0+IHtcbiAgICBjb25zdCB6aWdTaGlmdCA9IChqICUgMikgKiAoMC4zMiAqIE1hdGguY29zKGFscGhhKSk7XG4gICAgY29uc3QgdSA9IChpICsgemlnU2hpZnQpIC8gKGNvbHMgKyAwLjM1KTtcbiAgICBjb25zdCB2ID0gaiAvIHJvd3M7XG4gICAgcmV0dXJuIFt1LCB2XTtcbiAgfTtcblxuICAvLyBIb3Jpem9udGFsIGNyZWFzZXMgKGFsb25nIGkgLT4gaSsxIGZvciBlYWNoIHJvdyBqKVxuICBmb3IgKGxldCBqID0gMDsgaiA8IG55OyBqKyspIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvbHM7IGkrKykge1xuICAgICAgY29uc3QgaWQgPSBgaF8ke2l9XyR7an1gO1xuICAgICAgY29uc3QgaXNCb3JkZXIgPSBqID09PSAwIHx8IGogPT09IHJvd3M7XG4gICAgICAvLyBTdGFuZGFyZCBNaXVyYS1Pcmk6IGFsdGVybmF0aW5nIE0vViBhbG9uZyBjb2x1bW5zIG9uIGludGVyaW9yIHJvd3NcbiAgICAgIGNvbnN0IGJhc2VNb3VudGFpbiA9IChpICsgaikgJSAyID09PSAwO1xuICAgICAgY29uc3QgaXNGbGlwcGVkID0gIWlzQm9yZGVyICYmIHBhcmFtcy5mbGlwcGVkQ3JlYXNlcy5oYXMoaWQpO1xuICAgICAgY29uc3QgaXNNb3VudGFpbiA9IGlzRmxpcHBlZCA/ICFiYXNlTW91bnRhaW4gOiBiYXNlTW91bnRhaW47XG5cbiAgICAgIGxldCBzdHJlc3MgPSAwO1xuICAgICAgaWYgKCFpc0JvcmRlcikge1xuICAgICAgICBzdHJlc3MgPSBNYXRoLm1heChrYXdhc2FraVN0cmVzcywgaXNGbGlwcGVkID8gMC41NSArIDAuNDUgKiBmb2xkUHJvZ3Jlc3MgOiAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN0cmVzcyA9IGthd2FzYWtpU3RyZXNzICogMC4zNTtcbiAgICAgIH1cbiAgICAgIGlmIChzdHJlc3MgPiBtYXhTdHJlc3MpIG1heFN0cmVzcyA9IHN0cmVzcztcblxuICAgICAgY29uc3QgaWR4MSA9IChqICogbnggKyBpKSAqIDM7XG4gICAgICBjb25zdCBpZHgyID0gKGogKiBueCArIChpICsgMSkpICogMztcbiAgICAgIGNvbnN0IFt1MSwgdjFdID0gZ2V0VVYoaSwgaik7XG4gICAgICBjb25zdCBbdTIsIHYyXSA9IGdldFVWKGkgKyAxLCBqKTtcblxuICAgICAgY3JlYXNlcy5wdXNoKHtcbiAgICAgICAgaWQsXG4gICAgICAgIHgxOiB2ZXJ0aWNlc1tpZHgxXSxcbiAgICAgICAgeTE6IHZlcnRpY2VzW2lkeDEgKyAxXSxcbiAgICAgICAgejE6IHZlcnRpY2VzW2lkeDEgKyAyXSxcbiAgICAgICAgeDI6IHZlcnRpY2VzW2lkeDJdLFxuICAgICAgICB5MjogdmVydGljZXNbaWR4MiArIDFdLFxuICAgICAgICB6MjogdmVydGljZXNbaWR4MiArIDJdLFxuICAgICAgICB1MSxcbiAgICAgICAgdjEsXG4gICAgICAgIHUyLFxuICAgICAgICB2MixcbiAgICAgICAgaXNNb3VudGFpbixcbiAgICAgICAgaXNCb3JkZXIsXG4gICAgICAgIGlzRmxpcHBlZCxcbiAgICAgICAgc3RyZXNzLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gVmVydGljYWwgemlnLXphZyBjcmVhc2VzIChhbG9uZyBqIC0+IGorMSBmb3IgZWFjaCBjb2x1bW4gaSlcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBueDsgaSsrKSB7XG4gICAgZm9yIChsZXQgaiA9IDA7IGogPCByb3dzOyBqKyspIHtcbiAgICAgIGNvbnN0IGlkID0gYHZfJHtpfV8ke2p9YDtcbiAgICAgIGNvbnN0IGlzQm9yZGVyID0gaSA9PT0gMCB8fCBpID09PSBjb2xzO1xuICAgICAgLy8gU3RhbmRhcmQgTWl1cmEtT3JpOiB2ZXJ0aWNhbCB6aWctemFnIHJpZGdlcyBhbHRlcm5hdGUgbW91bnRhaW4vdmFsbGV5IGJ5IGNvbHVtblxuICAgICAgY29uc3QgYmFzZU1vdW50YWluID0gaSAlIDIgPT09IDE7XG4gICAgICBjb25zdCBpc0ZsaXBwZWQgPSAhaXNCb3JkZXIgJiYgcGFyYW1zLmZsaXBwZWRDcmVhc2VzLmhhcyhpZCk7XG4gICAgICBjb25zdCBpc01vdW50YWluID0gaXNGbGlwcGVkID8gIWJhc2VNb3VudGFpbiA6IGJhc2VNb3VudGFpbjtcblxuICAgICAgbGV0IHN0cmVzcyA9IDA7XG4gICAgICBpZiAoIWlzQm9yZGVyKSB7XG4gICAgICAgIHN0cmVzcyA9IE1hdGgubWF4KGthd2FzYWtpU3RyZXNzLCBpc0ZsaXBwZWQgPyAwLjU1ICsgMC40NSAqIGZvbGRQcm9ncmVzcyA6IDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3RyZXNzID0ga2F3YXNha2lTdHJlc3MgKiAwLjM1O1xuICAgICAgfVxuICAgICAgaWYgKHN0cmVzcyA+IG1heFN0cmVzcykgbWF4U3RyZXNzID0gc3RyZXNzO1xuXG4gICAgICBjb25zdCBpZHgxID0gKGogKiBueCArIGkpICogMztcbiAgICAgIGNvbnN0IGlkeDIgPSAoKGogKyAxKSAqIG54ICsgaSkgKiAzO1xuICAgICAgY29uc3QgW3UxLCB2MV0gPSBnZXRVVihpLCBqKTtcbiAgICAgIGNvbnN0IFt1MiwgdjJdID0gZ2V0VVYoaSwgaiArIDEpO1xuXG4gICAgICBjcmVhc2VzLnB1c2goe1xuICAgICAgICBpZCxcbiAgICAgICAgeDE6IHZlcnRpY2VzW2lkeDFdLFxuICAgICAgICB5MTogdmVydGljZXNbaWR4MSArIDFdLFxuICAgICAgICB6MTogdmVydGljZXNbaWR4MSArIDJdLFxuICAgICAgICB4MjogdmVydGljZXNbaWR4Ml0sXG4gICAgICAgIHkyOiB2ZXJ0aWNlc1tpZHgyICsgMV0sXG4gICAgICAgIHoyOiB2ZXJ0aWNlc1tpZHgyICsgMl0sXG4gICAgICAgIHUxLFxuICAgICAgICB2MSxcbiAgICAgICAgdTIsXG4gICAgICAgIHYyLFxuICAgICAgICBpc01vdW50YWluLFxuICAgICAgICBpc0JvcmRlcixcbiAgICAgICAgaXNGbGlwcGVkLFxuICAgICAgICBzdHJlc3MsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyBSZWFsLXdvcmxkIHBhY2tlZCBwaHlzaWNhbCBkaW1lbnNpb25zIChtZXRlcnMpXG4gIC8vIFNjYWxlIHN0dWRpbyBkaW1lbnNpb25zIHRvIG1pc3Npb24gcmVhbC13b3JsZCBzcGFuLCBwbHVzIHJlYWxpc3RpYyBtdWx0aS1mb2xkXG4gIC8vIGFjY29yZGlvbiBwYWNraW5nIGVmZmljaWVuY3kgZm9yIGhpZ2hlci1kZW5zaXR5IGdyaWRzIChlc3BlY2lhbGx5IGNyaXRpY2FsIGZvciAxMDBtIHNvbGFyIHNhaWwhKVxuICBjb25zdCBtZXRlclNjYWxlID0gbWlzc2lvbi51bmZvbGRlZFNwYW5NZXRlcnMgLyBtaXNzaW9uLnN0dWRpb1NwYW5Vbml0cztcbiAgY29uc3QgcmF3RGlhbU0gPSBNYXRoLmh5cG90KHN0dWRpb1dpZHRoLCBzdHVkaW9EZXB0aCkgKiBtZXRlclNjYWxlO1xuICBjb25zdCByYXdIZWlnaHRNID0gTWF0aC5tYXgoMC4zNSwgc3R1ZGlvSGVpZ2h0ICogbWV0ZXJTY2FsZSk7XG5cbiAgLy8gRm9yIHRoZSAxMDBtIHNvbGFyIHNhaWwsIHJlYWwgdWx0cmEtdGhpbiBLYXB0b24gc2FpbHMgdGVsZXNjb3BlL3JvbGwtZm9sZCBpbiBhZGRpdGlvbiB0b1xuICAvLyBNaXVyYS1PcmkgcGxlYXRzIHByb3BvcnRpb25hbCB0byBjcmVhc2UgZGVuc2l0eSAoY29scyAqIHJvd3MpLCBzbyA2eDYgYXQgaGlnaCBmb2xkIHBhY2tzIDwgNC42bSFcbiAgbGV0IHBhY2tlZERpYW1ldGVyTSA9IHJhd0RpYW1NO1xuICBsZXQgcGFja2VkSGVpZ2h0TSA9IHJhd0hlaWdodE07XG5cbiAgaWYgKG1pc3Npb24uaWQgPT09ICdzYWlsJykge1xuICAgIGNvbnN0IGRlbnNpdHlGYWN0b3IgPSAoY29scyAqIHJvd3MpIC8gMzY7IC8vIDEuMCBhdCA2eDZcbiAgICAvLyBCYXNlIGNvbXByZXNzaW9uIGZyb20gYWN0dWFsIGtpbmVtYXRpY3MgcGx1cyBzZWNvbmRhcnkgei1mb2xkIHBsZWF0IHNjYWxpbmdcbiAgICBjb25zdCBwYWNrUmF0aW8gPSAoc3R1ZGlvV2lkdGggLyBtaXNzaW9uLnN0dWRpb1NwYW5Vbml0cyArIHN0dWRpb0RlcHRoIC8gbWlzc2lvbi5zdHVkaW9TcGFuVW5pdHMpICogMC41O1xuICAgIGNvbnN0IHBsZWF0Q29tcHJlc3Npb24gPSAxIC8gKDEgKyBmb2xkUHJvZ3Jlc3MgKiBkZW5zaXR5RmFjdG9yICogMTYuNSk7XG4gICAgcGFja2VkRGlhbWV0ZXJNID0gTWF0aC5tYXgoMi4xLCBtaXNzaW9uLnVuZm9sZGVkU3Bhbk1ldGVycyAqIHBhY2tSYXRpbyAqIHBsZWF0Q29tcHJlc3Npb24gKiAwLjg1KTtcbiAgICBwYWNrZWRIZWlnaHRNID0gTWF0aC5tYXgoMS4yLCBNYXRoLm1pbig4LjUsIChtaXNzaW9uLnVuZm9sZGVkU3Bhbk1ldGVycyAvIChjb2xzICogMy44KSkgKiAoMC4yNSArIDAuNzUgKiBmb2xkUHJvZ3Jlc3MpICogKDEuMjUgLSAwLjM1ICogZGVuc2l0eUZhY3RvcikpKTtcbiAgfSBlbHNlIHtcbiAgICAvLyA2LjVtIHRlbGVzY29wZSBtaXJyb3I6IHJpZ2lkIGhleGFnb25hbC9wYXJhbGxlbG9ncmFtIHNlZ21lbnRzXG4gICAgLy8gMngyIGlzIHNsaWdodGx5IHRvbyB3aWRlIGV2ZW4gZm9sZGVkICh+NS4xbSkgdW5sZXNzIDR4NCsgaXMgdXNlZCwgdGVhY2hpbmcgZ3JpZCBkZW5zaXR5IVxuICAgIGNvbnN0IGRlbnNpdHlCb251cyA9IGNvbHMgPj0gNCAmJiByb3dzID49IDQgPyAwLjc4IDogMS4wODtcbiAgICBwYWNrZWREaWFtZXRlck0gPSBNYXRoLm1heCgxLjgsIHJhd0RpYW1NICogMC43NCAqIGRlbnNpdHlCb251cyk7XG4gICAgcGFja2VkSGVpZ2h0TSA9IE1hdGgubWF4KDAuNiwgcmF3SGVpZ2h0TSAqIDAuODgpO1xuICB9XG5cbiAgLy8gQWRkIHNsaWdodCBkaW1lbnNpb25hbCBidWxnZSBpZiBLYXdhc2FraSBzdHJlc3MgaXMgamFtbWluZyB0aGUgZm9sZFxuICBpZiAoIWthd2FzYWtpVmFsaWQgfHwgIW1hZWthd2FWYWxpZCkge1xuICAgIHBhY2tlZERpYW1ldGVyTSArPSAwLjM1ICogbWF4U3RyZXNzO1xuICB9XG5cbiAgY29uc3QgY29tcHJlc3Npb25QZXJjZW50ID0gTWF0aC5tYXgoXG4gICAgMCxcbiAgICBNYXRoLm1pbig5OSwgTWF0aC5yb3VuZCgoMSAtIHBhY2tlZERpYW1ldGVyTSAvIG1pc3Npb24udW5mb2xkZWRTcGFuTWV0ZXJzKSAqIDEwMCkpXG4gICk7XG5cbiAgcmV0dXJuIHtcbiAgICB2ZXJ0aWNlcyxcbiAgICBjb2xzLFxuICAgIHJvd3MsXG4gICAgY3JlYXNlcyxcbiAgICBrYXdhc2FraVN1bURlZyxcbiAgICBrYXdhc2FraVZhbGlkLFxuICAgIG1hZWthd2FWYWxpZCxcbiAgICBtYXhTdHJlc3MsXG4gICAgcGFja2VkRGlhbWV0ZXJNLFxuICAgIHBhY2tlZEhlaWdodE0sXG4gICAgc3R1ZGlvUmFkaXVzLFxuICAgIHN0dWRpb0hlaWdodCxcbiAgICBjb21wcmVzc2lvblBlcmNlbnQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUZhaXJpbmdGaXQoXG4gIHNvbHV0aW9uOiBPcmlnYW1pU29sdXRpb24sXG4gIG1pc3Npb246IE1pc3Npb25Db25maWdcbik6IEZhaXJpbmdDaGVja1Jlc3VsdCB7XG4gIGNvbnN0IGZpdHNEaWFtZXRlciA9IHNvbHV0aW9uLnBhY2tlZERpYW1ldGVyTSA8PSBtaXNzaW9uLmZhaXJpbmdCYXlEaWFtZXRlck07XG4gIGNvbnN0IGZpdHNIZWlnaHQgPSBzb2x1dGlvbi5wYWNrZWRIZWlnaHRNIDw9IG1pc3Npb24uZmFpcmluZ0JheUhlaWdodE07XG4gIGNvbnN0IHN0cmVzc1NhZmUgPSBzb2x1dGlvbi5rYXdhc2FraVZhbGlkICYmIHNvbHV0aW9uLm1hZWthd2FWYWxpZCAmJiBzb2x1dGlvbi5tYXhTdHJlc3MgPCAwLjI1O1xuICBjb25zdCBwYXNzZWQgPSBmaXRzRGlhbWV0ZXIgJiYgZml0c0hlaWdodCAmJiBzdHJlc3NTYWZlO1xuXG4gIGxldCByZWFzb24gPSAnQ2xlYW4gY2xlYXJhbmNlIGluc2lkZSB0aGUgNS4wbSByb2NrZXQgZmFpcmluZyEgUmVhZHkgZm9yIG9yYml0YWwgbGF1bmNoLic7XG4gIGlmICghc3RyZXNzU2FmZSkge1xuICAgIGlmICghc29sdXRpb24ua2F3YXNha2lWYWxpZCkge1xuICAgICAgcmVhc29uID0gYEZBSVJJTkcgQ1JVTkNIISBLYXdhc2FraSdzIFRoZW9yZW0gdmlvbGF0ZWQgKFx1MDNCOFx1MjA4MStcdTAzQjhcdTIwODMgPSAke3NvbHV0aW9uLmthd2FzYWtpU3VtRGVnLnRvRml4ZWQoMSl9XHUwMEIwIGluc3RlYWQgb2YgMTgwXHUwMEIwKS4gQmluZGluZyBwYW5lbHMgamFtbWVkIGFnYWluc3QgdGhlIGZhaXJpbmcgd2FsbCFgO1xuICAgIH0gZWxzZSB7XG4gICAgICByZWFzb24gPSAnRkFJUklORyBDUlVOQ0ghIEZsaXBwZWQgTW91bnRhaW4vVmFsbGV5IGNyZWFzZXMgYnJva2UgZmxhdC1mb2xkYWJpbGl0eSBhbmQgY2F1c2VkIHBhbmVscyB0byBjb2xsaWRlISc7XG4gICAgfVxuICB9IGVsc2UgaWYgKCFmaXRzRGlhbWV0ZXIpIHtcbiAgICByZWFzb24gPSBgRkFJUklORyBDUlVOQ0ghIFBhY2tlZCBkaWFtZXRlciAoJHtzb2x1dGlvbi5wYWNrZWREaWFtZXRlck0udG9GaXhlZCgyKX1tKSBleGNlZWRzIHRoZSAke21pc3Npb24uZmFpcmluZ0JheURpYW1ldGVyTS50b0ZpeGVkKDIpfW0gZmFpcmluZyBiYXkuIEluY3JlYXNlIEZvbGQgQ29tcHJlc3Npb24gb3IgQ3JlYXNlIEdyaWQgRGVuc2l0eSFgO1xuICB9IGVsc2UgaWYgKCFmaXRzSGVpZ2h0KSB7XG4gICAgcmVhc29uID0gYEZBSVJJTkcgQ1JVTkNIISBQYWNrZWQgaGVpZ2h0ICgke3NvbHV0aW9uLnBhY2tlZEhlaWdodE0udG9GaXhlZCgyKX1tKSBleGNlZWRzIHRoZSAke21pc3Npb24uZmFpcmluZ0JheUhlaWdodE0udG9GaXhlZCgyKX1tIGZhaXJpbmcgYmF5LiBBZGp1c3QgTWl1cmEgQW5nbGUgKFx1MDNCMSkgb3IgaW5jcmVhc2UgR3JpZCBEZW5zaXR5IWA7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGZpdHNEaWFtZXRlcixcbiAgICBmaXRzSGVpZ2h0LFxuICAgIHN0cmVzc1NhZmUsXG4gICAgcGFzc2VkLFxuICAgIHBhY2tlZERpYW1ldGVyTTogc29sdXRpb24ucGFja2VkRGlhbWV0ZXJNLFxuICAgIHBhY2tlZEhlaWdodE06IHNvbHV0aW9uLnBhY2tlZEhlaWdodE0sXG4gICAgcmVhc29uLFxuICB9O1xufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yYml0Q29udHJvbHMgfSBmcm9tICd0aHJlZS9hZGRvbnMvY29udHJvbHMvT3JiaXRDb250cm9scy5qcyc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBFZmZlY3RDb21wb3NlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9FZmZlY3RDb21wb3Nlci5qcyc7XG5pbXBvcnQgeyBSZW5kZXJQYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL1JlbmRlclBhc3MuanMnO1xuaW1wb3J0IHsgVW5yZWFsQmxvb21QYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL1VucmVhbEJsb29tUGFzcy5qcyc7XG5pbXBvcnQgeyBPdXRwdXRQYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL091dHB1dFBhc3MuanMnO1xuaW1wb3J0IHsgT3JpZ2FtaU1lc2hCdWlsZGVyIH0gZnJvbSAnLi9vcmlnYW1pTWVzaCc7XG5pbXBvcnQgeyB3YXJtdXBTaGFkZXJzIH0gZnJvbSAnLi9zaGFkZXJXYXJtdXAnO1xuaW1wb3J0IHR5cGUgeyBHYW1lUGhhc2UsIE9yaWdhbWlTb2x1dGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgU2NlbmVNYW5hZ2VyIHtcbiAgcHVibGljIHJlYWRvbmx5IHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwdWJsaWMgcmVhZG9ubHkgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwdWJsaWMgcmVhZG9ubHkgY2FtZXJhOiBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYTtcbiAgcHVibGljIHJlYWRvbmx5IGNvbnRyb2xzOiBPcmJpdENvbnRyb2xzO1xuICBwdWJsaWMgcmVhZG9ubHkgY29tcG9zZXI6IEVmZmVjdENvbXBvc2VyO1xuICBwdWJsaWMgb3JpZ2FtaSE6IE9yaWdhbWlNZXNoQnVpbGRlcjtcblxuICBwcml2YXRlIHN0dWRpb0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgZmFpcmluZ0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgb3JiaXRHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBwcml2YXRlIHNwYWNlY3JhZnRNb3VudCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuXG4gIHByaXZhdGUgYnVzTW9kZWw6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGVkZXN0YWxNb2RlbDogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmYWlyaW5nQmFzZU1vZGVsOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgZmFpcmluZ1NoZWxsTWF0ITogVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWw7XG4gIHByaXZhdGUgZmFpcmluZ1JpbmdzOiBUSFJFRS5NZXNoW10gPSBbXTtcbiAgcHJpdmF0ZSBjcnVuY2hSaW5nITogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBjcnVuY2hSaW5nTWF0ITogVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gIHByaXZhdGUgZWFydGhNZXNoITogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBsYXVuY2hQbHVtZSE6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgbGF1bmNoUGx1bWVNYXQhOiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcblxuICBwcml2YXRlIHN0dWRpb0JnQ29sb3IgPSBuZXcgVEhSRUUuQ29sb3IoJyMxMzIyMzgnKTtcbiAgcHJpdmF0ZSBvcmJpdEVudlRleDogVEhSRUUuVGV4dHVyZSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgdGFyZ2V0Q2FtUG9zID0gbmV3IFRIUkVFLlZlY3RvcjMoNS42LCA0LjQsIDYuMik7XG4gIHByaXZhdGUgdGFyZ2V0TG9va0F0ID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMS4wLCAwKTtcbiAgcHJpdmF0ZSBjYW1MZXJwVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG4gIHByaXZhdGUgc2hha2VJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIHByaXZhdGUgdGV4dHVyZXNUb1dhcm06IFRIUkVFLlRleHR1cmVbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgVEhSRUUuV2ViR0xSZW5kZXJlcih7XG4gICAgICBjYW52YXMsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyxcbiAgICB9KTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFBpeGVsUmF0aW8oTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMS43NSkpO1xuICAgIHRoaXMucmVuZGVyZXIub3V0cHV0Q29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmcgPSBUSFJFRS5BQ0VTRmlsbWljVG9uZU1hcHBpbmc7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZ0V4cG9zdXJlID0gMS4wNDtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC5lbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC50eXBlID0gVEhSRUUuUENGU2hhZG93TWFwO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBUSFJFRS5TY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUuYmFja2dyb3VuZCA9IHRoaXMuc3R1ZGlvQmdDb2xvcjtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2dFeHAyKCcjMTMyMjM4JywgMC4wMTIpO1xuXG4gICAgY29uc3QgdyA9IGNhbnZhcy5jbGllbnRXaWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gY2FudmFzLmNsaWVudEhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoNDQsIHcgLyBNYXRoLm1heCgxLCBoKSwgMC4xLCAyNDApO1xuICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmNvcHkodGhpcy50YXJnZXRDYW1Qb3MpO1xuXG4gICAgdGhpcy5jb250cm9scyA9IG5ldyBPcmJpdENvbnRyb2xzKHRoaXMuY2FtZXJhLCBjYW52YXMpO1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlRGFtcGluZyA9IHRydWU7XG4gICAgdGhpcy5jb250cm9scy5kYW1waW5nRmFjdG9yID0gMC4wNztcbiAgICB0aGlzLmNvbnRyb2xzLm1pbkRpc3RhbmNlID0gMi42O1xuICAgIHRoaXMuY29udHJvbHMubWF4RGlzdGFuY2UgPSAxOC4wO1xuICAgIHRoaXMuY29udHJvbHMubWF4UG9sYXJBbmdsZSA9IE1hdGguUEkgKiAwLjQ5O1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LmNvcHkodGhpcy50YXJnZXRMb29rQXQpO1xuXG4gICAgLy8gUG9zdC1wcm9jZXNzaW5nOiBSZW5kZXJQYXNzIC0+IHNlbGVjdGl2ZSBVbnJlYWxCbG9vbVBhc3MgLT4gT3V0cHV0UGFzc1xuICAgIHRoaXMuY29tcG9zZXIgPSBuZXcgRWZmZWN0Q29tcG9zZXIodGhpcy5yZW5kZXJlcik7XG4gICAgdGhpcy5jb21wb3Nlci5hZGRQYXNzKG5ldyBSZW5kZXJQYXNzKHRoaXMuc2NlbmUsIHRoaXMuY2FtZXJhKSk7XG4gICAgY29uc3QgYmxvb20gPSBuZXcgVW5yZWFsQmxvb21QYXNzKG5ldyBUSFJFRS5WZWN0b3IyKHcgKiAwLjUsIGggKiAwLjUpLCAwLjE4LCAwLjM4LCAwLjk0KTtcbiAgICB0aGlzLmNvbXBvc2VyLmFkZFBhc3MoYmxvb20pO1xuICAgIHRoaXMuY29tcG9zZXIuYWRkUGFzcyhuZXcgT3V0cHV0UGFzcygpKTtcblxuICAgIHRoaXMuc2V0dXBMaWdodHMoKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnN0dWRpb0dyb3VwLCB0aGlzLmZhaXJpbmdHcm91cCwgdGhpcy5vcmJpdEdyb3VwLCB0aGlzLnNwYWNlY3JhZnRNb3VudCk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGlnaHRzKCk6IHZvaWQge1xuICAgIC8vIENvbnN0YW50IDMtcG9pbnQgbGlnaHRpbmcgcmlnIChuZXZlciB0b2dnbGVkIG1pZC1nYW1lIHRvIGF2b2lkIHNoYWRlciByZWNvbXBpbGVzKVxuICAgIGNvbnN0IGhlbWkgPSBuZXcgVEhSRUUuSGVtaXNwaGVyZUxpZ2h0KCcjYzRkY2ZmJywgJyMxYjJiNDQnLCAxLjI1KTtcbiAgICB0aGlzLnNjZW5lLmFkZChoZW1pKTtcblxuICAgIGNvbnN0IGtleSA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KCcjZmZmNGRlJywgMi40KTtcbiAgICBrZXkucG9zaXRpb24uc2V0KDcuNSwgMTEuMCwgNi41KTtcbiAgICBrZXkuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAga2V5LnNoYWRvdy5tYXBTaXplLnNldCgxMDI0LCAxMDI0KTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5uZWFyID0gMTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5mYXIgPSAzMjtcbiAgICBjb25zdCBkID0gNy41O1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLmxlZnQgPSAtZDtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5yaWdodCA9IGQ7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEudG9wID0gZDtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5ib3R0b20gPSAtZDtcbiAgICBrZXkuc2hhZG93LmJpYXMgPSAtMC4wMDA1O1xuICAgIHRoaXMuc2NlbmUuYWRkKGtleSk7XG5cbiAgICBjb25zdCByaW0gPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgnIzRlYzhmZicsIDAuODUpO1xuICAgIHJpbS5wb3NpdGlvbi5zZXQoLTguMCwgNS41LCAtNy4wKTtcbiAgICB0aGlzLnNjZW5lLmFkZChyaW0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXRBc3NldHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgdGV4TG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcbiAgICBjb25zdCBnbHRmTG9hZGVyID0gbmV3IEdMVEZMb2FkZXIoKTtcblxuICAgIGNvbnN0IFtnb2xkVGV4LCBzbGF0ZVRleCwgZWFydGhUZXgsIHBlZGVzdGFsR2x0ZiwgYnVzR2x0ZiwgZmFpcmluZ0dsdGZdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgdGV4TG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL3RleHR1cmVzL2dvbGRfbWlycm9yX2FsYmVkby5qcGcnKSxcbiAgICAgIHRleExvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy90ZXh0dXJlcy9zbGF0ZV9iYWNraW5nX2FsYmVkby5qcGcnKSxcbiAgICAgIHRleExvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy90ZXh0dXJlcy9lYXJ0aF9ob3Jpem9uLmpwZycpLFxuICAgICAgZ2x0ZkxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvY2xlYW5yb29tX3BlZGVzdGFsLmdsYicpLFxuICAgICAgZ2x0ZkxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvc3BhY2VjcmFmdF9idXMuZ2xiJyksXG4gICAgICBnbHRmTG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9mYWlyaW5nX2Jhc2UuZ2xiJyksXG4gICAgXSk7XG5cbiAgICBnb2xkVGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICBnb2xkVGV4LndyYXBTID0gZ29sZFRleC53cmFwVCA9IFRIUkVFLlJlcGVhdFdyYXBwaW5nO1xuICAgIHNsYXRlVGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICBzbGF0ZVRleC53cmFwUyA9IHNsYXRlVGV4LndyYXBUID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG5cbiAgICBlYXJ0aFRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgZWFydGhUZXgubWFwcGluZyA9IFRIUkVFLkVxdWlyZWN0YW5ndWxhclJlZmxlY3Rpb25NYXBwaW5nO1xuICAgIHRoaXMub3JiaXRFbnZUZXggPSBlYXJ0aFRleDtcblxuICAgIGNvbnN0IHBtcmVtID0gbmV3IFRIUkVFLlBNUkVNR2VuZXJhdG9yKHRoaXMucmVuZGVyZXIpO1xuICAgIGNvbnN0IGVudlJUID0gcG1yZW0uZnJvbUVxdWlyZWN0YW5ndWxhcihlYXJ0aFRleCk7XG4gICAgdGhpcy5zY2VuZS5lbnZpcm9ubWVudCA9IGVudlJULnRleHR1cmU7XG4gICAgdGhpcy5zY2VuZS5lbnZpcm9ubWVudEludGVuc2l0eSA9IDAuNjU7XG4gICAgcG1yZW0uZGlzcG9zZSgpO1xuXG4gICAgdGhpcy50ZXh0dXJlc1RvV2FybS5wdXNoKGdvbGRUZXgsIHNsYXRlVGV4LCBlYXJ0aFRleCk7XG5cbiAgICAvLyBPcmlnYW1pIGR5bmFtaWMgc3BhY2VjcmFmdCBhcnJheVxuICAgIHRoaXMub3JpZ2FtaSA9IG5ldyBPcmlnYW1pTWVzaEJ1aWxkZXIoZ29sZFRleCwgc2xhdGVUZXgpO1xuICAgIHRoaXMuc3BhY2VjcmFmdE1vdW50LmFkZCh0aGlzLm9yaWdhbWkuZ3JvdXApO1xuXG4gICAgLy8gU3BhY2VjcmFmdCBjZW50cmFsIGFjdHVhdG9yIGJ1cyBhdHRhY2hlZCBiZWxvdyB0aGUgb3JpZ2FtaSBhcnJheVxuICAgIHRoaXMuYnVzTW9kZWwgPSBidXNHbHRmLnNjZW5lO1xuICAgIHRoaXMuYnVzTW9kZWwudHJhdmVyc2UoKG8pID0+IHtcbiAgICAgIGlmIChvIGluc3RhbmNlb2YgVEhSRUUuTWVzaCkge1xuICAgICAgICBvLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICBvLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuYnVzTW9kZWwucG9zaXRpb24uc2V0KDAsIC0wLjc4LCAwKTtcbiAgICB0aGlzLnNwYWNlY3JhZnRNb3VudC5hZGQodGhpcy5idXNNb2RlbCk7XG5cbiAgICAvLyBTdHVkaW8gY2xlYW5yb29tIGVudmlyb25tZW50XG4gICAgdGhpcy5wZWRlc3RhbE1vZGVsID0gcGVkZXN0YWxHbHRmLnNjZW5lO1xuICAgIHRoaXMucGVkZXN0YWxNb2RlbC50cmF2ZXJzZSgobykgPT4ge1xuICAgICAgaWYgKG8gaW5zdGFuY2VvZiBUSFJFRS5NZXNoKSB7XG4gICAgICAgIG8uY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICAgIG8ucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5zdHVkaW9Hcm91cC5hZGQodGhpcy5wZWRlc3RhbE1vZGVsKTtcbiAgICB0aGlzLmJ1aWxkU3R1ZGlvQ2xlYW5yb29tRmxvb3IoKTtcblxuICAgIC8vIEZhaXJpbmcgdGVzdCBiYXkgZW52aXJvbm1lbnRcbiAgICB0aGlzLmZhaXJpbmdCYXNlTW9kZWwgPSBmYWlyaW5nR2x0Zi5zY2VuZTtcbiAgICB0aGlzLmZhaXJpbmdCYXNlTW9kZWwudHJhdmVyc2UoKG8pID0+IHtcbiAgICAgIGlmIChvIGluc3RhbmNlb2YgVEhSRUUuTWVzaCkge1xuICAgICAgICBvLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICBvLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuZmFpcmluZ0dyb3VwLmFkZCh0aGlzLmZhaXJpbmdCYXNlTW9kZWwpO1xuICAgIHRoaXMuYnVpbGRUcmFuc2x1Y2VudEZhaXJpbmcoKTtcbiAgICB0aGlzLmZhaXJpbmdHcm91cC52aXNpYmxlID0gZmFsc2U7XG5cbiAgICAvLyBPcmJpdGFsIHNwYWNlIGVudmlyb25tZW50XG4gICAgdGhpcy5idWlsZE9yYml0YWxWaXN0YShlYXJ0aFRleCk7XG4gICAgdGhpcy5vcmJpdEdyb3VwLnZpc2libGUgPSBmYWxzZTtcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgYXdhaXQgd2FybXVwU2hhZGVycyh7XG4gICAgICByZW5kZXJlcjogdGhpcy5yZW5kZXJlcixcbiAgICAgIHNjZW5lOiB0aGlzLnNjZW5lLFxuICAgICAgY2FtZXJhOiB0aGlzLmNhbWVyYSxcbiAgICAgIGNvbXBvc2VyOiB0aGlzLmNvbXBvc2VyLFxuICAgICAgdGV4dHVyZXM6IHRoaXMudGV4dHVyZXNUb1dhcm0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3R1ZGlvQ2xlYW5yb29tRmxvb3IoKTogdm9pZCB7XG4gICAgY29uc3QgZmxvb3JHZW8gPSBuZXcgVEhSRUUuQ2lyY2xlR2VvbWV0cnkoMjQsIDQ4KTtcbiAgICBmbG9vckdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgY29uc3QgZmxvb3JNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjMTAxZDMzJyxcbiAgICAgIG1ldGFsbmVzczogMC4zLFxuICAgICAgcm91Z2huZXNzOiAwLjcyLFxuICAgIH0pO1xuICAgIGNvbnN0IGZsb29yID0gbmV3IFRIUkVFLk1lc2goZmxvb3JHZW8sIGZsb29yTWF0KTtcbiAgICBmbG9vci5wb3NpdGlvbi55ID0gLTAuMDE7XG4gICAgZmxvb3IucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5zdHVkaW9Hcm91cC5hZGQoZmxvb3IpO1xuXG4gICAgY29uc3QgZ3JpZCA9IG5ldyBUSFJFRS5HcmlkSGVscGVyKDI4LCAyOCwgJyMyYjRiNzUnLCAnIzE3Mjg0NCcpO1xuICAgIGdyaWQucG9zaXRpb24ueSA9IDAuMDA1O1xuICAgIHRoaXMuc3R1ZGlvR3JvdXAuYWRkKGdyaWQpO1xuXG4gICAgLy8gU3VidGxlIGdyb3VuZGVkIGNvbnRhY3Qgc2hhZG93IGJlbmVhdGggcGVkZXN0YWxcbiAgICBjb25zdCBzaGFkb3dHZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSg2LjQsIDYuNCk7XG4gICAgc2hhZG93R2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCBzaGFkb3dNYXQgPSBuZXcgVEhSRUUuU2hhZGVyTWF0ZXJpYWwoe1xuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIHBvbHlnb25PZmZzZXQ6IHRydWUsXG4gICAgICBwb2x5Z29uT2Zmc2V0RmFjdG9yOiAtMSxcbiAgICAgIHVuaWZvcm1zOiB7IHVPcGFjaXR5OiB7IHZhbHVlOiAwLjUgfSB9LFxuICAgICAgdmVydGV4U2hhZGVyOiBgXG4gICAgICAgIHZhcnlpbmcgdmVjMiB2VXY7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICB2VXYgPSB1djtcbiAgICAgICAgICBnbF9Qb3NpdGlvbiA9IHByb2plY3Rpb25NYXRyaXggKiBtb2RlbFZpZXdNYXRyaXggKiB2ZWM0KHBvc2l0aW9uLCAxLjApO1xuICAgICAgICB9XG4gICAgICBgLFxuICAgICAgZnJhZ21lbnRTaGFkZXI6IGBcbiAgICAgICAgdW5pZm9ybSBmbG9hdCB1T3BhY2l0eTtcbiAgICAgICAgdmFyeWluZyB2ZWMyIHZVdjtcbiAgICAgICAgdm9pZCBtYWluKCkge1xuICAgICAgICAgIGZsb2F0IGQgPSBsZW5ndGgodlV2IC0gMC41KSAqIDIuMDtcbiAgICAgICAgICBmbG9hdCBhbHBoYSA9ICgxLjAgLSBzbW9vdGhzdGVwKDAuMjUsIDEuMCwgZCkpICogdU9wYWNpdHk7XG4gICAgICAgICAgZ2xfRnJhZ0NvbG9yID0gdmVjNCgwLjAyLCAwLjAzLCAwLjA2LCBhbHBoYSk7XG4gICAgICAgIH1cbiAgICAgIGAsXG4gICAgfSk7XG4gICAgY29uc3QgY29udGFjdCA9IG5ldyBUSFJFRS5NZXNoKHNoYWRvd0dlbywgc2hhZG93TWF0KTtcbiAgICBjb250YWN0LnBvc2l0aW9uLnkgPSAwLjAxO1xuICAgIHRoaXMuc3R1ZGlvR3JvdXAuYWRkKGNvbnRhY3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRyYW5zbHVjZW50RmFpcmluZygpOiB2b2lkIHtcbiAgICAvLyA1LjBtIHJvY2tldCBmYWlyaW5nIChyYWRpdXMgMi4zbSB1c2FibGUgYmF5ID0gNC42bSBkaWFtZXRlciwgNS4ybSBoZWlnaHQpXG4gICAgY29uc3QgYmF5UmFkaXVzID0gMi4zO1xuICAgIGNvbnN0IGJheUhlaWdodCA9IDUuMDtcblxuICAgIHRoaXMuZmFpcmluZ1NoZWxsTWF0ID0gbmV3IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IoJyM2ZWM4ZmYnKSxcbiAgICAgIGVtaXNzaXZlOiBuZXcgVEhSRUUuQ29sb3IoJyMxMzQ2NzgnKSxcbiAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjM1LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjE2LFxuICAgICAgcm91Z2huZXNzOiAwLjE1LFxuICAgICAgbWV0YWxuZXNzOiAwLjEsXG4gICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgfSk7XG5cbiAgICBjb25zdCBjeWxHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeShiYXlSYWRpdXMsIGJheVJhZGl1cywgYmF5SGVpZ2h0LCAzNiwgMSwgdHJ1ZSk7XG4gICAgY29uc3QgY3lsID0gbmV3IFRIUkVFLk1lc2goY3lsR2VvLCB0aGlzLmZhaXJpbmdTaGVsbE1hdCk7XG4gICAgY3lsLnBvc2l0aW9uLnkgPSAwLjU1ICsgYmF5SGVpZ2h0ICogMC41O1xuICAgIHRoaXMuZmFpcmluZ0dyb3VwLmFkZChjeWwpO1xuXG4gICAgLy8gT2dpdmUgbm9zZSBjb25lIGNhcFxuICAgIGNvbnN0IGNvbmVHZW8gPSBuZXcgVEhSRUUuQ29uZUdlb21ldHJ5KGJheVJhZGl1cywgMi4yLCAzNiwgMSwgdHJ1ZSk7XG4gICAgY29uc3QgY29uZSA9IG5ldyBUSFJFRS5NZXNoKGNvbmVHZW8sIHRoaXMuZmFpcmluZ1NoZWxsTWF0KTtcbiAgICBjb25lLnBvc2l0aW9uLnkgPSAwLjU1ICsgYmF5SGVpZ2h0ICsgMS4xO1xuICAgIHRoaXMuZmFpcmluZ0dyb3VwLmFkZChjb25lKTtcblxuICAgIC8vIENyaXNwIHN0cnVjdHVyYWwgdG9sZXJhbmNlIHJpbmdzXG4gICAgY29uc3QgcmluZ01hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyMzOGQ2ZjUnLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjY1LFxuICAgIH0pO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCByTWVzaCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Ub3J1c0dlb21ldHJ5KGJheVJhZGl1cyArIDAuMDIsIDAuMDI4LCA4LCA0OCksIHJpbmdNYXQuY2xvbmUoKSk7XG4gICAgICByTWVzaC5yb3RhdGlvbi54ID0gTWF0aC5QSSAvIDI7XG4gICAgICByTWVzaC5wb3NpdGlvbi55ID0gMC43NSArIGkgKiAxLjU1O1xuICAgICAgdGhpcy5mYWlyaW5nUmluZ3MucHVzaChyTWVzaCk7XG4gICAgICB0aGlzLmZhaXJpbmdHcm91cC5hZGQock1lc2gpO1xuICAgIH1cblxuICAgIC8vIFJlZCBmYWlyaW5nIGNydW5jaCBpbXBhY3QgcmluZyAoaGlkZGVuIHVubGVzcyBjcnVuY2ggdHJpZ2dlcmVkKVxuICAgIHRoaXMuY3J1bmNoUmluZ01hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyNmZjJiNDAnLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjAsXG4gICAgfSk7XG4gICAgdGhpcy5jcnVuY2hSaW5nID0gbmV3IFRIUkVFLk1lc2goXG4gICAgICBuZXcgVEhSRUUuVG9ydXNHZW9tZXRyeShiYXlSYWRpdXMgKyAwLjA4LCAwLjA5LCAxMiwgNDgpLFxuICAgICAgdGhpcy5jcnVuY2hSaW5nTWF0XG4gICAgKTtcbiAgICB0aGlzLmNydW5jaFJpbmcucm90YXRpb24ueCA9IE1hdGguUEkgLyAyO1xuICAgIHRoaXMuY3J1bmNoUmluZy5wb3NpdGlvbi55ID0gMi40O1xuICAgIHRoaXMuZmFpcmluZ0dyb3VwLmFkZCh0aGlzLmNydW5jaFJpbmcpO1xuXG4gICAgLy8gUm9ja2V0IGxhdW5jaCBleGhhdXN0IHBsdW1lIGJlbmVhdGggZmFpcmluZyBiYXNlXG4gICAgY29uc3QgcGx1bWVHZW8gPSBuZXcgVEhSRUUuQ29uZUdlb21ldHJ5KDEuNCwgNC41LCAyMCk7XG4gICAgcGx1bWVHZW8ucm90YXRlWChNYXRoLlBJKTtcbiAgICB0aGlzLmxhdW5jaFBsdW1lTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAnI2ZmYmU1NScsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuMCxcbiAgICB9KTtcbiAgICB0aGlzLmxhdW5jaFBsdW1lID0gbmV3IFRIUkVFLk1lc2gocGx1bWVHZW8sIHRoaXMubGF1bmNoUGx1bWVNYXQpO1xuICAgIHRoaXMubGF1bmNoUGx1bWUucG9zaXRpb24ueSA9IC0yLjM7XG4gICAgdGhpcy5mYWlyaW5nR3JvdXAuYWRkKHRoaXMubGF1bmNoUGx1bWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZE9yYml0YWxWaXN0YShlYXJ0aFRleDogVEhSRUUuVGV4dHVyZSk6IHZvaWQge1xuICAgIC8vIENyaXNwIHN0YXJmaWVsZCBwb2ludHNcbiAgICBjb25zdCBzdGFyQ291bnQgPSA5MDA7XG4gICAgY29uc3Qgc3RhclBvcyA9IG5ldyBGbG9hdDMyQXJyYXkoc3RhckNvdW50ICogMyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGFyQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgciA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDY1O1xuICAgICAgY29uc3QgdGhldGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBwaGkgPSBNYXRoLmFjb3MoMiAqIE1hdGgucmFuZG9tKCkgLSAxKTtcbiAgICAgIHN0YXJQb3NbaSAqIDNdID0gciAqIE1hdGguc2luKHBoaSkgKiBNYXRoLmNvcyh0aGV0YSk7XG4gICAgICBzdGFyUG9zW2kgKiAzICsgMV0gPSByICogTWF0aC5jb3MocGhpKTtcbiAgICAgIHN0YXJQb3NbaSAqIDMgKyAyXSA9IHIgKiBNYXRoLnNpbihwaGkpICogTWF0aC5zaW4odGhldGEpO1xuICAgIH1cbiAgICBjb25zdCBzdGFyR2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgc3Rhckdlby5zZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJywgbmV3IFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZShzdGFyUG9zLCAzKSk7XG4gICAgY29uc3Qgc3Rhck1hdCA9IG5ldyBUSFJFRS5Qb2ludHNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyNlOGY0ZmYnLFxuICAgICAgc2l6ZTogMC4zNSxcbiAgICAgIHNpemVBdHRlbnVhdGlvbjogdHJ1ZSxcbiAgICB9KTtcbiAgICBjb25zdCBzdGFycyA9IG5ldyBUSFJFRS5Qb2ludHMoc3Rhckdlbywgc3Rhck1hdCk7XG4gICAgdGhpcy5vcmJpdEdyb3VwLmFkZChzdGFycyk7XG5cbiAgICAvLyBHbG93aW5nIGN1cnZlZCBFYXJ0aCBzcGhlcmUgZmFyIGJlbG93IHRoZSBzcGFjZWNyYWZ0XG4gICAgY29uc3QgZWFydGhHZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMjgsIDQ4LCAzMik7XG4gICAgY29uc3QgZWFydGhNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBlYXJ0aFRleCxcbiAgICAgIGNvbG9yOiAnIzZiYjhmZicsXG4gICAgICByb3VnaG5lc3M6IDAuNyxcbiAgICAgIG1ldGFsbmVzczogMC4wNSxcbiAgICAgIGVtaXNzaXZlOiAnIzBlMzY2OCcsXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC40NSxcbiAgICB9KTtcbiAgICB0aGlzLmVhcnRoTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGVhcnRoR2VvLCBlYXJ0aE1hdCk7XG4gICAgdGhpcy5lYXJ0aE1lc2gucG9zaXRpb24uc2V0KDAsIC0zMS41LCAtOCk7XG4gICAgdGhpcy5vcmJpdEdyb3VwLmFkZCh0aGlzLmVhcnRoTWVzaCk7XG5cbiAgICAvLyBBdG1vc3BoZXJpYyBGcmVzbmVsIHJpbSBnbG93IGhhbG8gYXJvdW5kIEVhcnRoXG4gICAgY29uc3QgYXRtb0dlbyA9IG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgyOC43LCA0OCwgMzIpO1xuICAgIGNvbnN0IGF0bW9NYXQgPSBuZXcgVEhSRUUuU2hhZGVyTWF0ZXJpYWwoe1xuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIHNpZGU6IFRIUkVFLkJhY2tTaWRlLFxuICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgICB2ZXJ0ZXhTaGFkZXI6IGBcbiAgICAgICAgdmFyeWluZyB2ZWMzIHZOb3JtYWw7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICB2Tm9ybWFsID0gbm9ybWFsaXplKG5vcm1hbE1hdHJpeCAqIG5vcm1hbCk7XG4gICAgICAgICAgZ2xfUG9zaXRpb24gPSBwcm9qZWN0aW9uTWF0cml4ICogbW9kZWxWaWV3TWF0cml4ICogdmVjNChwb3NpdGlvbiwgMS4wKTtcbiAgICAgICAgfVxuICAgICAgYCxcbiAgICAgIGZyYWdtZW50U2hhZGVyOiBgXG4gICAgICAgIHZhcnlpbmcgdmVjMyB2Tm9ybWFsO1xuICAgICAgICB2b2lkIG1haW4oKSB7XG4gICAgICAgICAgZmxvYXQgaW50ZW5zaXR5ID0gcG93KDAuNjIgLSBkb3Qodk5vcm1hbCwgdmVjMygwLjAsIDAuMCwgMS4wKSksIDMuMik7XG4gICAgICAgICAgZ2xfRnJhZ0NvbG9yID0gdmVjNCgwLjI0LCAwLjY4LCAxLjAsIDEuMCkgKiBpbnRlbnNpdHkgKiAxLjQ7XG4gICAgICAgIH1cbiAgICAgIGAsXG4gICAgfSk7XG4gICAgY29uc3QgYXRtbyA9IG5ldyBUSFJFRS5NZXNoKGF0bW9HZW8sIGF0bW9NYXQpO1xuICAgIGF0bW8ucG9zaXRpb24uY29weSh0aGlzLmVhcnRoTWVzaC5wb3NpdGlvbik7XG4gICAgdGhpcy5vcmJpdEdyb3VwLmFkZChhdG1vKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQaGFzZVZpc3VhbHMocGhhc2U6IEdhbWVQaGFzZSk6IHZvaWQge1xuICAgIGNvbnN0IGlzT3JiaXQgPSBwaGFzZSA9PT0gJ29yYml0JyB8fCBwaGFzZSA9PT0gJ21pc3Npb25fY29tcGxldGUnO1xuICAgIGNvbnN0IGlzRmFpcmluZyA9IHBoYXNlID09PSAnZmFpcmluZ190ZXN0JyB8fCBwaGFzZSA9PT0gJ2xhdW5jaGluZyc7XG5cbiAgICB0aGlzLnN0dWRpb0dyb3VwLnZpc2libGUgPSAhaXNPcmJpdCAmJiAhaXNGYWlyaW5nO1xuICAgIHRoaXMuZmFpcmluZ0dyb3VwLnZpc2libGUgPSBpc0ZhaXJpbmc7XG4gICAgdGhpcy5vcmJpdEdyb3VwLnZpc2libGUgPSBpc09yYml0O1xuXG4gICAgaWYgKGlzT3JiaXQgJiYgdGhpcy5vcmJpdEVudlRleCkge1xuICAgICAgdGhpcy5zY2VuZS5iYWNrZ3JvdW5kID0gdGhpcy5vcmJpdEVudlRleDtcbiAgICAgIGlmICh0aGlzLnNjZW5lLmZvZyBpbnN0YW5jZW9mIFRIUkVFLkZvZ0V4cDIpIHRoaXMuc2NlbmUuZm9nLmRlbnNpdHkgPSAwLjAwMDI7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NlbmUuYmFja2dyb3VuZCA9IHRoaXMuc3R1ZGlvQmdDb2xvcjtcbiAgICAgIGlmICh0aGlzLnNjZW5lLmZvZyBpbnN0YW5jZW9mIFRIUkVFLkZvZ0V4cDIpIHRoaXMuc2NlbmUuZm9nLmRlbnNpdHkgPSAwLjAxNDtcbiAgICB9XG5cbiAgICAvLyBSZXNldCBmYWlyaW5nIGZlZWRiYWNrIGNvbG9yc1xuICAgIHRoaXMuc2V0RmFpcmluZ0ZlZWRiYWNrKCduZXV0cmFsJyk7XG4gICAgdGhpcy5sYXVuY2hQbHVtZU1hdC5vcGFjaXR5ID0gMDtcbiAgICB0aGlzLmZhaXJpbmdHcm91cC5wb3NpdGlvbi5zZXQoMCwgMCwgMCk7XG5cbiAgICAvLyBDYW1lcmEgZnJhbWluZyBwZXIgcGhhc2VcbiAgICBpZiAocGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYW5pbWF0ZUNhbWVyYVRvKG5ldyBUSFJFRS5WZWN0b3IzKDUuNiwgNC4yLCA2LjIpLCBuZXcgVEhSRUUuVmVjdG9yMygwLCAxLjEsIDApKTtcbiAgICAgIHRoaXMuc3BhY2VjcmFmdE1vdW50LnBvc2l0aW9uLnNldCgwLCAxLjE4LCAwKTtcbiAgICAgIHRoaXMuc3BhY2VjcmFmdE1vdW50LnJvdGF0aW9uLnNldCgwLCAwLCAwKTtcbiAgICAgIHRoaXMuY29udHJvbHMubWF4UG9sYXJBbmdsZSA9IE1hdGguUEkgKiAwLjQ4O1xuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdzdHVkaW8nKSB7XG4gICAgICB0aGlzLmFuaW1hdGVDYW1lcmFUbyhuZXcgVEhSRUUuVmVjdG9yMyg0LjgsIDQuMSwgNS44KSwgbmV3IFRIUkVFLlZlY3RvcjMoMC40NSwgMS4xLCAwKSk7XG4gICAgICB0aGlzLnNwYWNlY3JhZnRNb3VudC5wb3NpdGlvbi5zZXQoMCwgMS4xOCwgMCk7XG4gICAgICB0aGlzLnNwYWNlY3JhZnRNb3VudC5yb3RhdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgICB0aGlzLmNvbnRyb2xzLm1heFBvbGFyQW5nbGUgPSBNYXRoLlBJICogMC40ODtcbiAgICB9IGVsc2UgaWYgKHBoYXNlID09PSAnZmFpcmluZ190ZXN0Jykge1xuICAgICAgdGhpcy5hbmltYXRlQ2FtZXJhVG8obmV3IFRIUkVFLlZlY3RvcjMoNi44LCA0LjgsIDcuNiksIG5ldyBUSFJFRS5WZWN0b3IzKDAsIDIuNywgMCkpO1xuICAgICAgdGhpcy5zcGFjZWNyYWZ0TW91bnQucG9zaXRpb24uc2V0KDAsIDYuNiwgMCk7XG4gICAgICB0aGlzLnNwYWNlY3JhZnRNb3VudC5yb3RhdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgICB0aGlzLmNvbnRyb2xzLm1heFBvbGFyQW5nbGUgPSBNYXRoLlBJICogMC40OTtcbiAgICB9IGVsc2UgaWYgKHBoYXNlID09PSAnbGF1bmNoaW5nJykge1xuICAgICAgdGhpcy5hbmltYXRlQ2FtZXJhVG8obmV3IFRIUkVFLlZlY3RvcjMoOC41LCA0LjAsIDkuNSksIG5ldyBUSFJFRS5WZWN0b3IzKDAsIDMuOCwgMCkpO1xuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdvcmJpdCcpIHtcbiAgICAgIHRoaXMuYW5pbWF0ZUNhbWVyYVRvKG5ldyBUSFJFRS5WZWN0b3IzKDUuMiwgNC4wLCA2LjIpLCBuZXcgVEhSRUUuVmVjdG9yMygwLCAwLjMsIDApKTtcbiAgICAgIHRoaXMuc3BhY2VjcmFmdE1vdW50LnBvc2l0aW9uLnNldCgwLCAwLjUsIDApO1xuICAgICAgdGhpcy5zcGFjZWNyYWZ0TW91bnQucm90YXRpb24uc2V0KDAuMTgsIDAsIDApO1xuICAgICAgdGhpcy5jb250cm9scy5tYXhQb2xhckFuZ2xlID0gTWF0aC5QSSAqIDAuODU7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldEZhaXJpbmdGZWVkYmFjayhzdGF0ZTogJ25ldXRyYWwnIHwgJ3Bhc3MnIHwgJ2NydW5jaCcpOiB2b2lkIHtcbiAgICBjb25zdCByaW5nSGV4ID1cbiAgICAgIHN0YXRlID09PSAnY3J1bmNoJyA/ICcjZmYyYjQwJyA6IHN0YXRlID09PSAncGFzcycgPyAnIzM0ZDM5OScgOiAnIzM4ZDZmNSc7XG4gICAgY29uc3Qgc2hlbGxIZXggPVxuICAgICAgc3RhdGUgPT09ICdjcnVuY2gnID8gJyNmZjNiNGYnIDogc3RhdGUgPT09ICdwYXNzJyA/ICcjMzRkMzk5JyA6ICcjNmVjOGZmJztcblxuICAgIHRoaXMuZmFpcmluZ1NoZWxsTWF0LmNvbG9yLnNldChzaGVsbEhleCk7XG4gICAgdGhpcy5mYWlyaW5nU2hlbGxNYXQub3BhY2l0eSA9IHN0YXRlID09PSAnY3J1bmNoJyA/IDAuMjggOiAwLjE2O1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLmZhaXJpbmdSaW5ncykge1xuICAgICAgKHIubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwpLmNvbG9yLnNldChyaW5nSGV4KTtcbiAgICB9XG4gICAgdGhpcy5jcnVuY2hSaW5nTWF0Lm9wYWNpdHkgPSBzdGF0ZSA9PT0gJ2NydW5jaCcgPyAwLjkyIDogMC4wO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDcnVuY2hTaGFrZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjU1O1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAwLjI0O1xuICB9XG5cbiAgcHVibGljIHNldEZhaXJpbmdEcm9wUHJvZ3Jlc3ModDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gTG93ZXJzIGZvbGRlZCBzcGFjZWNyYWZ0IGZyb20geT02LjYgZG93biB0byBwYXlsb2FkIGFkYXB0ZXIgY2xhbXAgYXQgeT0xLjM1XG4gICAgY29uc3QgeSA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKDYuNiwgMS40LCBUSFJFRS5NYXRoVXRpbHMuc21vb3Roc3RlcCh0LCAwLCAxKSk7XG4gICAgdGhpcy5zcGFjZWNyYWZ0TW91bnQucG9zaXRpb24ueSA9IHk7XG4gICAgdGhpcy5jcnVuY2hSaW5nLnBvc2l0aW9uLnkgPSB5ICsgMC41O1xuICB9XG5cbiAgcHVibGljIHNldExhdW5jaFByb2dyZXNzKHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGxpZnQgPSB0ICogdCAqIDE4LjA7XG4gICAgdGhpcy5mYWlyaW5nR3JvdXAucG9zaXRpb24ueSA9IGxpZnQ7XG4gICAgdGhpcy5zcGFjZWNyYWZ0TW91bnQucG9zaXRpb24ueSA9IDEuNCArIGxpZnQ7XG4gICAgdGhpcy5sYXVuY2hQbHVtZU1hdC5vcGFjaXR5ID0gTWF0aC5taW4oMC45LCB0ICogMi41KTtcbiAgICBjb25zdCBmbGljayA9IDAuOSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQ1KSAqIDAuMTU7XG4gICAgdGhpcy5sYXVuY2hQbHVtZS5zY2FsZS5zZXQoZmxpY2ssIDEgKyB0ICogMC44LCBmbGljayk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlT3JpZ2FtaShzb2x1dGlvbjogT3JpZ2FtaVNvbHV0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5vcmlnYW1pLnVwZGF0ZUZyb21Tb2x1dGlvbihzb2x1dGlvbik7XG4gIH1cblxuICBwdWJsaWMgYW5pbWF0ZUNhbWVyYVRvKHBvczogVEhSRUUuVmVjdG9yMywgbG9va0F0OiBUSFJFRS5WZWN0b3IzKTogdm9pZCB7XG4gICAgdGhpcy50YXJnZXRDYW1Qb3MuY29weShwb3MpO1xuICAgIHRoaXMudGFyZ2V0TG9va0F0LmNvcHkobG9va0F0KTtcbiAgICB0aGlzLmNhbUxlcnBUaW1lciA9IDAuOTtcbiAgfVxuXG4gIHB1YmxpYyB0aWNrKGR0OiBudW1iZXIsIHBoYXNlOiBHYW1lUGhhc2UpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5vcmlnYW1pLnRpY2soZHQpO1xuXG4gICAgaWYgKHBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBHZW50bGUgc2hvd2Nhc2Ugb3JiaXQgb24gdGl0bGUgc2NyZWVuXG4gICAgICBjb25zdCBhbmdsZSA9IHRoaXMuZWxhcHNlZCAqIDAuMjI7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5zZXQoTWF0aC5jb3MoYW5nbGUpICogNi44LCA0LjEsIE1hdGguc2luKGFuZ2xlKSAqIDYuOCk7XG4gICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMCwgMS4xNSwgMCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmNhbUxlcnBUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuY2FtTGVycFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jYW1MZXJwVGltZXIgLSBkdCk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsIGR0ICogNS4yKTtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmxlcnAodGhpcy50YXJnZXRDYW1Qb3MsIGFscGhhKTtcbiAgICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LmxlcnAodGhpcy50YXJnZXRMb29rQXQsIGFscGhhKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gZHQpO1xuICAgICAgY29uc3QgbWFnID0gdGhpcy5zaGFrZUludGVuc2l0eSAqICh0aGlzLnNoYWtlVGltZXIgLyAwLjU1KTtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnggKz0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogbWFnO1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24ueSArPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWc7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMub3JiaXRHcm91cC52aXNpYmxlICYmIHRoaXMuZWFydGhNZXNoKSB7XG4gICAgICB0aGlzLmVhcnRoTWVzaC5yb3RhdGlvbi55ICs9IGR0ICogMC4wMTU7XG4gICAgICB0aGlzLnNwYWNlY3JhZnRNb3VudC5yb3RhdGlvbi55ICs9IGR0ICogMC4wODtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jcnVuY2hSaW5nTWF0Lm9wYWNpdHkgPiAwLjA1KSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNyArIDAuMyAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDE0KTtcbiAgICAgIHRoaXMuY3J1bmNoUmluZ01hdC5vcGFjaXR5ID0gcHVsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcbiAgICB0aGlzLmNvbXBvc2VyLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBwYXJlbnQgPSB0aGlzLmNhbnZhcy5wYXJlbnRFbGVtZW50O1xuICAgIGNvbnN0IHcgPSBwYXJlbnQgPyBwYXJlbnQuY2xpZW50V2lkdGggOiB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gcGFyZW50ID8gcGFyZW50LmNsaWVudEhlaWdodCA6IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICBpZiAodyA8PSAwIHx8IGggPD0gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5jYW1lcmEuYXNwZWN0ID0gdyAvIGg7XG4gICAgLy8gU2xpZ2h0IEZPViB3aWRlbmluZyBvbiBwb3J0cmFpdCBwaG9uZXMgc28gdGhlIGZ1bGwgbWlycm9yIHN0YXlzIGZyYW1lZFxuICAgIHRoaXMuY2FtZXJhLmZvdiA9IHcgPCBoID8gNTQgOiA0NDtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG5cbiAgICB0aGlzLnJlbmRlcmVyLnNldFNpemUodywgaCwgZmFsc2UpO1xuICAgIHRoaXMuY29tcG9zZXIuc2V0U2l6ZSh3LCBoKTtcbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB0eXBlIHsgT3JpZ2FtaVNvbHV0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IE1BWF9DUkVBU0VTID0gMjIwO1xuY29uc3QgTUFYX1ZFUlRJQ0VTX1NQSEVSRVMgPSAxMDA7XG5cbmV4cG9ydCBjbGFzcyBPcmlnYW1pTWVzaEJ1aWxkZXIge1xuICBwdWJsaWMgcmVhZG9ubHkgZ3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcblxuICBwcml2YXRlIHRvcE1lc2g6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgYm90dG9tTWVzaDogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSB0b3BHZW86IFRIUkVFLkJ1ZmZlckdlb21ldHJ5O1xuICBwcml2YXRlIGJvdHRvbUdlbzogVEhSRUUuQnVmZmVyR2VvbWV0cnk7XG5cbiAgcHJpdmF0ZSBnb2xkTWF0OiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbDtcbiAgcHJpdmF0ZSBzbGF0ZU1hdDogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gIHByaXZhdGUgeHJheU1hdDogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG5cbiAgcHJpdmF0ZSBjcmVhc2VJbnN0YW5jZWQ6IFRIUkVFLkluc3RhbmNlZE1lc2g7XG4gIHByaXZhdGUgY3JlYXNlTWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcblxuICBwcml2YXRlIHN0cmVzc05vZGVzSW5zdGFuY2VkOiBUSFJFRS5JbnN0YW5jZWRNZXNoO1xuICBwcml2YXRlIHN0cmVzc05vZGVNYXQ6IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuXG4gIHByaXZhdGUgeHJheU1vZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwdWxzZVRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3RTb2x1dGlvbjogT3JpZ2FtaVNvbHV0aW9uIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBkdW1teU9iaiA9IG5ldyBUSFJFRS5PYmplY3QzRCgpO1xuICBwcml2YXRlIHVwVmVjID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMSwgMCk7XG4gIHByaXZhdGUgZGlyVmVjID0gbmV3IFRIUkVFLlZlY3RvcjMoKTtcbiAgcHJpdmF0ZSBtaWRWZWMgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICBwcml2YXRlIHAxID0gbmV3IFRIUkVFLlZlY3RvcjMoKTtcbiAgcHJpdmF0ZSBwMiA9IG5ldyBUSFJFRS5WZWN0b3IzKCk7XG4gIHByaXZhdGUgdG1wQ29sb3IgPSBuZXcgVEhSRUUuQ29sb3IoKTtcblxuICBjb25zdHJ1Y3Rvcihnb2xkVGV4OiBUSFJFRS5UZXh0dXJlLCBzbGF0ZVRleDogVEhSRUUuVGV4dHVyZSkge1xuICAgIHRoaXMuZ3JvdXAubmFtZSA9ICdPcmlnYW1pU3BhY2VjcmFmdEFycmF5JztcblxuICAgIHRoaXMuZ29sZE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IGdvbGRUZXgsXG4gICAgICBjb2xvcjogbmV3IFRIUkVFLkNvbG9yKCcjZmZkNjZiJyksXG4gICAgICBtZXRhbG5lc3M6IDAuODYsXG4gICAgICByb3VnaG5lc3M6IDAuMjksXG4gICAgICBzaWRlOiBUSFJFRS5Gcm9udFNpZGUsXG4gICAgfSk7XG5cbiAgICB0aGlzLnNsYXRlTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogc2xhdGVUZXgsXG4gICAgICBjb2xvcjogbmV3IFRIUkVFLkNvbG9yKCcjN2NhM2NjJyksXG4gICAgICBtZXRhbG5lc3M6IDAuNDUsXG4gICAgICByb3VnaG5lc3M6IDAuNDQsXG4gICAgICBzaWRlOiBUSFJFRS5Gcm9udFNpZGUsXG4gICAgfSk7XG5cbiAgICB0aGlzLnhyYXlNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcignIzI1NzJiOCcpLFxuICAgICAgZW1pc3NpdmU6IG5ldyBUSFJFRS5Db2xvcignIzEzNDY3OCcpLFxuICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuNTUsXG4gICAgICBtZXRhbG5lc3M6IDAuMTUsXG4gICAgICByb3VnaG5lc3M6IDAuMjUsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuMjYsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgfSk7XG5cbiAgICB0aGlzLnRvcEdlbyA9IG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpO1xuICAgIHRoaXMuYm90dG9tR2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG5cbiAgICAvLyBTZWVkIGluaXRpYWwgZHVtbXkgdHJpYW5nbGUgc28gc2hhZGVyIHdhcm0tdXAgY29tcGlsZXMgY2xlYW5seVxuICAgIGNvbnN0IHNlZWRQb3MgPSBuZXcgRmxvYXQzMkFycmF5KFswLCAwLCAwLCAwLjEsIDAsIDAsIDAsIDAsIDAuMV0pO1xuICAgIGNvbnN0IHNlZWRVdiA9IG5ldyBGbG9hdDMyQXJyYXkoWzAsIDAsIDEsIDAsIDAsIDFdKTtcbiAgICB0aGlzLnRvcEdlby5zZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJywgbmV3IFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZShzZWVkUG9zLCAzKSk7XG4gICAgdGhpcy50b3BHZW8uc2V0QXR0cmlidXRlKCd1dicsIG5ldyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGUoc2VlZFV2LCAyKSk7XG4gICAgdGhpcy50b3BHZW8uY29tcHV0ZVZlcnRleE5vcm1hbHMoKTtcblxuICAgIHRoaXMuYm90dG9tR2VvLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKHNlZWRQb3Muc2xpY2UoKSwgMykpO1xuICAgIHRoaXMuYm90dG9tR2VvLnNldEF0dHJpYnV0ZSgndXYnLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKHNlZWRVdi5zbGljZSgpLCAyKSk7XG4gICAgdGhpcy5ib3R0b21HZW8uY29tcHV0ZVZlcnRleE5vcm1hbHMoKTtcblxuICAgIHRoaXMudG9wTWVzaCA9IG5ldyBUSFJFRS5NZXNoKHRoaXMudG9wR2VvLCB0aGlzLmdvbGRNYXQpO1xuICAgIHRoaXMudG9wTWVzaC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLnRvcE1lc2gucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG5cbiAgICB0aGlzLmJvdHRvbU1lc2ggPSBuZXcgVEhSRUUuTWVzaCh0aGlzLmJvdHRvbUdlbywgdGhpcy5zbGF0ZU1hdCk7XG4gICAgdGhpcy5ib3R0b21NZXNoLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuYm90dG9tTWVzaC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcblxuICAgIHRoaXMuZ3JvdXAuYWRkKHRoaXMudG9wTWVzaCwgdGhpcy5ib3R0b21NZXNoKTtcblxuICAgIC8vIEluc3RhbmNlZCBjcmVhc2UgdHViZXMgKE1lc2hCYXNpY01hdGVyaWFsIHByZXNlcnZlcyBwdXJlIHBlci1pbnN0YW5jZSBnb2xkL2N5YW4vcmVkIGNvbG9ycylcbiAgICBjb25zdCBjeWxHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjAxNywgMC4wMTcsIDEsIDYsIDEpO1xuICAgIHRoaXMuY3JlYXNlTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IoJyNmZmZmZmYnKSxcbiAgICB9KTtcbiAgICB0aGlzLmNyZWFzZUluc3RhbmNlZCA9IG5ldyBUSFJFRS5JbnN0YW5jZWRNZXNoKGN5bEdlbywgdGhpcy5jcmVhc2VNYXQsIE1BWF9DUkVBU0VTKTtcbiAgICB0aGlzLmNyZWFzZUluc3RhbmNlZC5jb3VudCA9IDA7XG4gICAgdGhpcy5jcmVhc2VJbnN0YW5jZWQuZnJ1c3R1bUN1bGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IGluaXRNYXQgPSBuZXcgVEhSRUUuTWF0cml4NCgpLm1ha2VTY2FsZSgwLCAwLCAwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1BWF9DUkVBU0VTOyBpKyspIHtcbiAgICAgIHRoaXMuY3JlYXNlSW5zdGFuY2VkLnNldE1hdHJpeEF0KGksIGluaXRNYXQpO1xuICAgICAgdGhpcy5jcmVhc2VJbnN0YW5jZWQuc2V0Q29sb3JBdChpLCBuZXcgVEhSRUUuQ29sb3IoJyMzOGQ2ZjUnKSk7XG4gICAgfVxuICAgIHRoaXMuY3JlYXNlSW5zdGFuY2VkLmluc3RhbmNlTWF0cml4Lm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5jcmVhc2VJbnN0YW5jZWQuaW5zdGFuY2VDb2xvcikge1xuICAgICAgdGhpcy5jcmVhc2VJbnN0YW5jZWQuaW5zdGFuY2VDb2xvci5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMuZ3JvdXAuYWRkKHRoaXMuY3JlYXNlSW5zdGFuY2VkKTtcblxuICAgIC8vIEluc3RhbmNlZCB2ZXJ0ZXggc3RyZXNzIGhvdHNwb3Qgc3BoZXJlc1xuICAgIGNvbnN0IHNwaGVyZUdlbyA9IG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgwLjA2LCAxMCwgOCk7XG4gICAgdGhpcy5zdHJlc3NOb2RlTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IoJyNmZmZmZmYnKSxcbiAgICB9KTtcbiAgICB0aGlzLnN0cmVzc05vZGVzSW5zdGFuY2VkID0gbmV3IFRIUkVFLkluc3RhbmNlZE1lc2goXG4gICAgICBzcGhlcmVHZW8sXG4gICAgICB0aGlzLnN0cmVzc05vZGVNYXQsXG4gICAgICBNQVhfVkVSVElDRVNfU1BIRVJFU1xuICAgICk7XG4gICAgdGhpcy5zdHJlc3NOb2Rlc0luc3RhbmNlZC5jb3VudCA9IDA7XG4gICAgdGhpcy5zdHJlc3NOb2Rlc0luc3RhbmNlZC5mcnVzdHVtQ3VsbGVkID0gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNQVhfVkVSVElDRVNfU1BIRVJFUzsgaSsrKSB7XG4gICAgICB0aGlzLnN0cmVzc05vZGVzSW5zdGFuY2VkLnNldE1hdHJpeEF0KGksIGluaXRNYXQpO1xuICAgICAgdGhpcy5zdHJlc3NOb2Rlc0luc3RhbmNlZC5zZXRDb2xvckF0KGksIG5ldyBUSFJFRS5Db2xvcignIzM0ZDM5OScpKTtcbiAgICB9XG4gICAgdGhpcy5zdHJlc3NOb2Rlc0luc3RhbmNlZC5pbnN0YW5jZU1hdHJpeC5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgaWYgKHRoaXMuc3RyZXNzTm9kZXNJbnN0YW5jZWQuaW5zdGFuY2VDb2xvcikge1xuICAgICAgdGhpcy5zdHJlc3NOb2Rlc0luc3RhbmNlZC5pbnN0YW5jZUNvbG9yLm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgICB9XG4gICAgdGhpcy5ncm91cC5hZGQodGhpcy5zdHJlc3NOb2Rlc0luc3RhbmNlZCk7XG4gIH1cblxuICBwdWJsaWMgc2V0WHJheU1vZGUoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnhyYXlNb2RlID09PSBlbmFibGVkKSByZXR1cm47XG4gICAgdGhpcy54cmF5TW9kZSA9IGVuYWJsZWQ7XG4gICAgdGhpcy50b3BNZXNoLm1hdGVyaWFsID0gZW5hYmxlZCA/IHRoaXMueHJheU1hdCA6IHRoaXMuZ29sZE1hdDtcbiAgICB0aGlzLmJvdHRvbU1lc2gudmlzaWJsZSA9ICFlbmFibGVkO1xuICAgIGlmICh0aGlzLmxhc3RTb2x1dGlvbikge1xuICAgICAgdGhpcy51cGRhdGVDb2xvcnModGhpcy5sYXN0U29sdXRpb24pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRYcmF5TW9kZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy54cmF5TW9kZTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVGcm9tU29sdXRpb24oc29sdXRpb246IE9yaWdhbWlTb2x1dGlvbik6IHZvaWQge1xuICAgIHRoaXMubGFzdFNvbHV0aW9uID0gc29sdXRpb247XG4gICAgY29uc3QgeyB2ZXJ0aWNlcywgY29scywgcm93cywgY3JlYXNlcyB9ID0gc29sdXRpb247XG4gICAgY29uc3QgbnggPSBjb2xzICsgMTtcbiAgICBjb25zdCBxdWFkQ291bnQgPSBjb2xzICogcm93cztcbiAgICBjb25zdCB0cmlWZXJ0Q291bnQgPSBxdWFkQ291bnQgKiA2O1xuXG4gICAgY29uc3QgdG9wUG9zaXRpb25zID0gbmV3IEZsb2F0MzJBcnJheSh0cmlWZXJ0Q291bnQgKiAzKTtcbiAgICBjb25zdCB0b3BVdnMgPSBuZXcgRmxvYXQzMkFycmF5KHRyaVZlcnRDb3VudCAqIDIpO1xuICAgIGNvbnN0IGJvdFBvc2l0aW9ucyA9IG5ldyBGbG9hdDMyQXJyYXkodHJpVmVydENvdW50ICogMyk7XG4gICAgY29uc3QgYm90VXZzID0gbmV3IEZsb2F0MzJBcnJheSh0cmlWZXJ0Q291bnQgKiAyKTtcblxuICAgIGNvbnN0IGEgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICAgIGNvbnN0IGIgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICAgIGNvbnN0IGMgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICAgIGNvbnN0IGQgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICAgIGNvbnN0IGFiID0gbmV3IFRIUkVFLlZlY3RvcjMoKTtcbiAgICBjb25zdCBhYyA9IG5ldyBUSFJFRS5WZWN0b3IzKCk7XG4gICAgY29uc3Qgbm9ybSA9IG5ldyBUSFJFRS5WZWN0b3IzKCk7XG5cbiAgICBjb25zdCBoYWxmVGhpY2sgPSAwLjAxMTtcbiAgICBsZXQgcHRyID0gMDtcbiAgICBsZXQgdXZQdHIgPSAwO1xuXG4gICAgY29uc3QgcmVhZFYgPSAoaTogbnVtYmVyLCBqOiBudW1iZXIsIG91dDogVEhSRUUuVmVjdG9yMykgPT4ge1xuICAgICAgY29uc3QgaWR4ID0gKGogKiBueCArIGkpICogMztcbiAgICAgIG91dC5zZXQodmVydGljZXNbaWR4XSwgdmVydGljZXNbaWR4ICsgMV0sIHZlcnRpY2VzW2lkeCArIDJdKTtcbiAgICB9O1xuXG4gICAgY29uc3Qgd3JpdGVUcmkgPSAoXG4gICAgICBhcnI6IEZsb2F0MzJBcnJheSxcbiAgICAgIHV2QXJyOiBGbG9hdDMyQXJyYXksXG4gICAgICB2MDogVEhSRUUuVmVjdG9yMyxcbiAgICAgIHYxOiBUSFJFRS5WZWN0b3IzLFxuICAgICAgdjI6IFRIUkVFLlZlY3RvcjMsXG4gICAgICB1djA6IFtudW1iZXIsIG51bWJlcl0sXG4gICAgICB1djE6IFtudW1iZXIsIG51bWJlcl0sXG4gICAgICB1djI6IFtudW1iZXIsIG51bWJlcl0sXG4gICAgICBvZmZzZXQ6IFRIUkVFLlZlY3RvcjMsXG4gICAgICBwSWR4OiBudW1iZXIsXG4gICAgICB1SWR4OiBudW1iZXJcbiAgICApID0+IHtcbiAgICAgIGFycltwSWR4XSA9IHYwLnggKyBvZmZzZXQueDtcbiAgICAgIGFycltwSWR4ICsgMV0gPSB2MC55ICsgb2Zmc2V0Lnk7XG4gICAgICBhcnJbcElkeCArIDJdID0gdjAueiArIG9mZnNldC56O1xuICAgICAgYXJyW3BJZHggKyAzXSA9IHYxLnggKyBvZmZzZXQueDtcbiAgICAgIGFycltwSWR4ICsgNF0gPSB2MS55ICsgb2Zmc2V0Lnk7XG4gICAgICBhcnJbcElkeCArIDVdID0gdjEueiArIG9mZnNldC56O1xuICAgICAgYXJyW3BJZHggKyA2XSA9IHYyLnggKyBvZmZzZXQueDtcbiAgICAgIGFycltwSWR4ICsgN10gPSB2Mi55ICsgb2Zmc2V0Lnk7XG4gICAgICBhcnJbcElkeCArIDhdID0gdjIueiArIG9mZnNldC56O1xuXG4gICAgICB1dkFyclt1SWR4XSA9IHV2MFswXTtcbiAgICAgIHV2QXJyW3VJZHggKyAxXSA9IHV2MFsxXTtcbiAgICAgIHV2QXJyW3VJZHggKyAyXSA9IHV2MVswXTtcbiAgICAgIHV2QXJyW3VJZHggKyAzXSA9IHV2MVsxXTtcbiAgICAgIHV2QXJyW3VJZHggKyA0XSA9IHV2MlswXTtcbiAgICAgIHV2QXJyW3VJZHggKyA1XSA9IHV2MlsxXTtcbiAgICB9O1xuXG4gICAgY29uc3QgcG9zT2Zmc2V0ID0gbmV3IFRIUkVFLlZlY3RvcjMoKTtcbiAgICBjb25zdCBuZWdPZmZzZXQgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuXG4gICAgZm9yIChsZXQgaiA9IDA7IGogPCByb3dzOyBqKyspIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY29sczsgaSsrKSB7XG4gICAgICAgIHJlYWRWKGksIGosIGEpO1xuICAgICAgICByZWFkVihpICsgMSwgaiwgYik7XG4gICAgICAgIHJlYWRWKGkgKyAxLCBqICsgMSwgYyk7XG4gICAgICAgIHJlYWRWKGksIGogKyAxLCBkKTtcblxuICAgICAgICAvLyBDb21wdXRlIG91dHdhcmQgZmFjZSBub3JtYWwgKCtZIHNpZGUgd2hlbiBmbGF0KVxuICAgICAgICBhYi5zdWJWZWN0b3JzKGQsIGEpO1xuICAgICAgICBhYy5zdWJWZWN0b3JzKGIsIGEpO1xuICAgICAgICBub3JtLmNyb3NzVmVjdG9ycyhhYiwgYWMpLm5vcm1hbGl6ZSgpO1xuXG4gICAgICAgIHBvc09mZnNldC5jb3B5KG5vcm0pLm11bHRpcGx5U2NhbGFyKGhhbGZUaGljayk7XG4gICAgICAgIG5lZ09mZnNldC5jb3B5KG5vcm0pLm11bHRpcGx5U2NhbGFyKC1oYWxmVGhpY2spO1xuXG4gICAgICAgIC8vIFRvcCBnb2xkIGZhY2UgKGNvdW50ZXItY2xvY2t3aXNlIHdoZW4gdmlld2VkIGZyb20gK1kpOiAoYSwgZCwgYykgYW5kIChhLCBjLCBiKVxuICAgICAgICB3cml0ZVRyaSh0b3BQb3NpdGlvbnMsIHRvcFV2cywgYSwgZCwgYywgWzAsIDBdLCBbMCwgMV0sIFsxLCAxXSwgcG9zT2Zmc2V0LCBwdHIsIHV2UHRyKTtcbiAgICAgICAgd3JpdGVUcmkoXG4gICAgICAgICAgdG9wUG9zaXRpb25zLFxuICAgICAgICAgIHRvcFV2cyxcbiAgICAgICAgICBhLFxuICAgICAgICAgIGMsXG4gICAgICAgICAgYixcbiAgICAgICAgICBbMCwgMF0sXG4gICAgICAgICAgWzEsIDFdLFxuICAgICAgICAgIFsxLCAwXSxcbiAgICAgICAgICBwb3NPZmZzZXQsXG4gICAgICAgICAgcHRyICsgOSxcbiAgICAgICAgICB1dlB0ciArIDZcbiAgICAgICAgKTtcblxuICAgICAgICAvLyBCb3R0b20gc2xhdGUtYmx1ZSBiYWNraW5nIGZhY2UgKHJldmVyc2VkIHdpbmRpbmcpXG4gICAgICAgIHdyaXRlVHJpKGJvdFBvc2l0aW9ucywgYm90VXZzLCBhLCBjLCBkLCBbMCwgMF0sIFsxLCAxXSwgWzAsIDFdLCBuZWdPZmZzZXQsIHB0ciwgdXZQdHIpO1xuICAgICAgICB3cml0ZVRyaShcbiAgICAgICAgICBib3RQb3NpdGlvbnMsXG4gICAgICAgICAgYm90VXZzLFxuICAgICAgICAgIGEsXG4gICAgICAgICAgYixcbiAgICAgICAgICBjLFxuICAgICAgICAgIFswLCAwXSxcbiAgICAgICAgICBbMSwgMF0sXG4gICAgICAgICAgWzEsIDFdLFxuICAgICAgICAgIG5lZ09mZnNldCxcbiAgICAgICAgICBwdHIgKyA5LFxuICAgICAgICAgIHV2UHRyICsgNlxuICAgICAgICApO1xuXG4gICAgICAgIHB0ciArPSAxODtcbiAgICAgICAgdXZQdHIgKz0gMTI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy50b3BHZW8uc2V0QXR0cmlidXRlKCdwb3NpdGlvbicsIG5ldyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGUodG9wUG9zaXRpb25zLCAzKSk7XG4gICAgdGhpcy50b3BHZW8uc2V0QXR0cmlidXRlKCd1dicsIG5ldyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGUodG9wVXZzLCAyKSk7XG4gICAgdGhpcy50b3BHZW8uY29tcHV0ZVZlcnRleE5vcm1hbHMoKTtcbiAgICB0aGlzLnRvcEdlby5jb21wdXRlQm91bmRpbmdTcGhlcmUoKTtcblxuICAgIHRoaXMuYm90dG9tR2VvLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKGJvdFBvc2l0aW9ucywgMykpO1xuICAgIHRoaXMuYm90dG9tR2VvLnNldEF0dHJpYnV0ZSgndXYnLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKGJvdFV2cywgMikpO1xuICAgIHRoaXMuYm90dG9tR2VvLmNvbXB1dGVWZXJ0ZXhOb3JtYWxzKCk7XG4gICAgdGhpcy5ib3R0b21HZW8uY29tcHV0ZUJvdW5kaW5nU3BoZXJlKCk7XG5cbiAgICAvLyBVcGRhdGUgY3JlYXNlIHR1YmVzXG4gICAgY29uc3QgY291bnQgPSBNYXRoLm1pbihjcmVhc2VzLmxlbmd0aCwgTUFYX0NSRUFTRVMpO1xuICAgIHRoaXMuY3JlYXNlSW5zdGFuY2VkLmNvdW50ID0gY291bnQ7XG5cbiAgICBmb3IgKGxldCBrID0gMDsgayA8IGNvdW50OyBrKyspIHtcbiAgICAgIGNvbnN0IHNlZyA9IGNyZWFzZXNba107XG4gICAgICB0aGlzLnAxLnNldChzZWcueDEsIHNlZy55MSwgc2VnLnoxKTtcbiAgICAgIHRoaXMucDIuc2V0KHNlZy54Miwgc2VnLnkyLCBzZWcuejIpO1xuICAgICAgdGhpcy5kaXJWZWMuc3ViVmVjdG9ycyh0aGlzLnAyLCB0aGlzLnAxKTtcbiAgICAgIGNvbnN0IGxlbiA9IHRoaXMuZGlyVmVjLmxlbmd0aCgpO1xuICAgICAgaWYgKGxlbiA8IDFlLTUpIHtcbiAgICAgICAgdGhpcy5kdW1teU9iai5zY2FsZS5zZXQoMCwgMCwgMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm1pZFZlYy5hZGRWZWN0b3JzKHRoaXMucDEsIHRoaXMucDIpLm11bHRpcGx5U2NhbGFyKDAuNSk7XG4gICAgICAgIHRoaXMuZHVtbXlPYmoucG9zaXRpb24uY29weSh0aGlzLm1pZFZlYyk7XG4gICAgICAgIHRoaXMuZHVtbXlPYmoucXVhdGVybmlvbi5zZXRGcm9tVW5pdFZlY3RvcnModGhpcy51cFZlYywgdGhpcy5kaXJWZWMubm9ybWFsaXplKCkpO1xuICAgICAgICBjb25zdCB0aGlja25lc3MgPSB0aGlzLnhyYXlNb2RlXG4gICAgICAgICAgPyBzZWcuc3RyZXNzID4gMC4yNVxuICAgICAgICAgICAgPyAxLjg1XG4gICAgICAgICAgICA6IDEuMzVcbiAgICAgICAgICA6IHNlZy5zdHJlc3MgPiAwLjM1XG4gICAgICAgICAgICA/IDEuNDVcbiAgICAgICAgICAgIDogMC44NTtcbiAgICAgICAgdGhpcy5kdW1teU9iai5zY2FsZS5zZXQodGhpY2tuZXNzLCBsZW4sIHRoaWNrbmVzcyk7XG4gICAgICB9XG4gICAgICB0aGlzLmR1bW15T2JqLnVwZGF0ZU1hdHJpeCgpO1xuICAgICAgdGhpcy5jcmVhc2VJbnN0YW5jZWQuc2V0TWF0cml4QXQoaywgdGhpcy5kdW1teU9iai5tYXRyaXgpO1xuICAgIH1cbiAgICB0aGlzLmNyZWFzZUluc3RhbmNlZC5pbnN0YW5jZU1hdHJpeC5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cbiAgICAvLyBVcGRhdGUgaW50ZXJpb3IgS2F3YXNha2kgdmVydGV4IHNwaGVyZXMgKHNob3duIGluIFgtUmF5IG1vZGUgb3Igd2hlbiBzdHJlc3NlZClcbiAgICBsZXQgbm9kZUlkeCA9IDA7XG4gICAgY29uc3Qgc2hvd05vZGVzID0gdGhpcy54cmF5TW9kZSB8fCBzb2x1dGlvbi5tYXhTdHJlc3MgPiAwLjI1O1xuICAgIGlmIChzaG93Tm9kZXMpIHtcbiAgICAgIGZvciAobGV0IGogPSAxOyBqIDwgcm93czsgaisrKSB7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgY29sczsgaSsrKSB7XG4gICAgICAgICAgaWYgKG5vZGVJZHggPj0gTUFYX1ZFUlRJQ0VTX1NQSEVSRVMpIGJyZWFrO1xuICAgICAgICAgIGNvbnN0IGlkeCA9IChqICogbnggKyBpKSAqIDM7XG4gICAgICAgICAgdGhpcy5kdW1teU9iai5wb3NpdGlvbi5zZXQodmVydGljZXNbaWR4XSwgdmVydGljZXNbaWR4ICsgMV0sIHZlcnRpY2VzW2lkeCArIDJdKTtcbiAgICAgICAgICB0aGlzLmR1bW15T2JqLnF1YXRlcm5pb24uaWRlbnRpdHkoKTtcbiAgICAgICAgICBjb25zdCBzID0gc29sdXRpb24ua2F3YXNha2lWYWxpZCAmJiBzb2x1dGlvbi5tYWVrYXdhVmFsaWQgPyAwLjg1IDogMS4zNTtcbiAgICAgICAgICB0aGlzLmR1bW15T2JqLnNjYWxlLnNldChzLCBzLCBzKTtcbiAgICAgICAgICB0aGlzLmR1bW15T2JqLnVwZGF0ZU1hdHJpeCgpO1xuICAgICAgICAgIHRoaXMuc3RyZXNzTm9kZXNJbnN0YW5jZWQuc2V0TWF0cml4QXQobm9kZUlkeCwgdGhpcy5kdW1teU9iai5tYXRyaXgpO1xuICAgICAgICAgIG5vZGVJZHgrKztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnN0cmVzc05vZGVzSW5zdGFuY2VkLmNvdW50ID0gbm9kZUlkeDtcbiAgICB0aGlzLnN0cmVzc05vZGVzSW5zdGFuY2VkLmluc3RhbmNlTWF0cml4Lm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuICAgIHRoaXMudXBkYXRlQ29sb3JzKHNvbHV0aW9uKTtcbiAgfVxuXG4gIHB1YmxpYyB0aWNrKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlVGltZSArPSBkdDtcbiAgICBpZiAodGhpcy5sYXN0U29sdXRpb24gJiYgKHRoaXMueHJheU1vZGUgfHwgdGhpcy5sYXN0U29sdXRpb24ubWF4U3RyZXNzID4gMC4yNSkpIHtcbiAgICAgIHRoaXMudXBkYXRlQ29sb3JzKHRoaXMubGFzdFNvbHV0aW9uKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNvbG9ycyhzb2x1dGlvbjogT3JpZ2FtaVNvbHV0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgcHVsc2UgPSAwLjcyICsgMC4yOCAqIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogNy41KTtcbiAgICBjb25zdCBjb3VudCA9IE1hdGgubWluKHNvbHV0aW9uLmNyZWFzZXMubGVuZ3RoLCBNQVhfQ1JFQVNFUyk7XG5cbiAgICBmb3IgKGxldCBrID0gMDsgayA8IGNvdW50OyBrKyspIHtcbiAgICAgIGNvbnN0IHNlZyA9IHNvbHV0aW9uLmNyZWFzZXNba107XG4gICAgICBpZiAoc2VnLnN0cmVzcyA+IDAuMjUpIHtcbiAgICAgICAgLy8gR2xvd2luZyByZWQgc3RyZXNzIGhpZ2hsaWdodCFcbiAgICAgICAgdGhpcy50bXBDb2xvci5zZXRSR0IoMS4wICogcHVsc2UgKyAwLjE1LCAwLjE0ICogKDEgLSBzZWcuc3RyZXNzICogMC41KSwgMC4xOCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMueHJheU1vZGUpIHtcbiAgICAgICAgLy8gQ29vbCBjeWFuL2VtZXJhbGQgc2FmZSBYLVJheSBnbG93XG4gICAgICAgIGlmIChzZWcuaXNCb3JkZXIpIHtcbiAgICAgICAgICB0aGlzLnRtcENvbG9yLnNldCgnIzU4YTZmZicpO1xuICAgICAgICB9IGVsc2UgaWYgKHNlZy5pc01vdW50YWluKSB7XG4gICAgICAgICAgdGhpcy50bXBDb2xvci5zZXQoJyMzNGQzOTknKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRtcENvbG9yLnNldCgnIzM4ZDZmNScpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBOb3JtYWwgc3R1ZGlvIG1ldGFsbGljLWdvbGQgJiBzbGF0ZS1ibHVlIGdlb21ldHJpYyBvcmlnYW1pIGFlc3RoZXRpY1xuICAgICAgICBpZiAoc2VnLmlzQm9yZGVyKSB7XG4gICAgICAgICAgdGhpcy50bXBDb2xvci5zZXQoJyNkOGIyNWEnKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWcuaXNNb3VudGFpbikge1xuICAgICAgICAgIHRoaXMudG1wQ29sb3Iuc2V0KCcjZjVjODVjJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy50bXBDb2xvci5zZXQoJyMzOGQ2ZjUnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5jcmVhc2VJbnN0YW5jZWQuc2V0Q29sb3JBdChrLCB0aGlzLnRtcENvbG9yKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY3JlYXNlSW5zdGFuY2VkLmluc3RhbmNlQ29sb3IpIHtcbiAgICAgIHRoaXMuY3JlYXNlSW5zdGFuY2VkLmluc3RhbmNlQ29sb3IubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgIH1cblxuICAgIGNvbnN0IG5vZGVDb2xvciA9XG4gICAgICBzb2x1dGlvbi5rYXdhc2FraVZhbGlkICYmIHNvbHV0aW9uLm1hZWthd2FWYWxpZFxuICAgICAgICA/IG5ldyBUSFJFRS5Db2xvcignIzM0ZDM5OScpXG4gICAgICAgIDogbmV3IFRIUkVFLkNvbG9yKDEuMCAqIHB1bHNlICsgMC4xNSwgMC4xMiwgMC4xOCk7XG4gICAgZm9yIChsZXQgbiA9IDA7IG4gPCB0aGlzLnN0cmVzc05vZGVzSW5zdGFuY2VkLmNvdW50OyBuKyspIHtcbiAgICAgIHRoaXMuc3RyZXNzTm9kZXNJbnN0YW5jZWQuc2V0Q29sb3JBdChuLCBub2RlQ29sb3IpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zdHJlc3NOb2Rlc0luc3RhbmNlZC5pbnN0YW5jZUNvbG9yKSB7XG4gICAgICB0aGlzLnN0cmVzc05vZGVzSW5zdGFuY2VkLmluc3RhbmNlQ29sb3IubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB0eXBlIHsgRWZmZWN0Q29tcG9zZXIgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvRWZmZWN0Q29tcG9zZXIuanMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdhcm11cE9wdGlvbnMge1xuICByZW5kZXJlcjogVEhSRUUuV2ViR0xSZW5kZXJlcjtcbiAgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBjYW1lcmE6IFRIUkVFLkNhbWVyYTtcbiAgY29tcG9zZXI/OiBFZmZlY3RDb21wb3NlcjtcbiAgZGVmZXJyZWRPYmplY3RzPzogVEhSRUUuT2JqZWN0M0RbXTtcbiAgdGV4dHVyZXM/OiBUSFJFRS5UZXh0dXJlW107XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiB3YXJtdXBTaGFkZXJzKHtcbiAgcmVuZGVyZXIsXG4gIHNjZW5lLFxuICBjYW1lcmEsXG4gIGNvbXBvc2VyLFxuICBkZWZlcnJlZE9iamVjdHMgPSBbXSxcbiAgdGV4dHVyZXMgPSBbXSxcbn06IFdhcm11cE9wdGlvbnMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2F2ZWRTdGF0ZTogQXJyYXk8e1xuICAgIG9iajogVEhSRUUuT2JqZWN0M0Q7XG4gICAgdmlzaWJsZTogYm9vbGVhbjtcbiAgICBmcnVzdHVtQ3VsbGVkOiBib29sZWFuO1xuICB9PiA9IFtdO1xuXG4gIGNvbnN0IGxpdmVWaXNpYmxlTGlnaHRzID0gbmV3IFNldDxUSFJFRS5MaWdodD4oKTtcbiAgc2NlbmUudHJhdmVyc2VWaXNpYmxlKChvYmopID0+IHtcbiAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIGxpdmVWaXNpYmxlTGlnaHRzLmFkZChvYmopO1xuICB9KTtcblxuICBjb25zdCBzdGFnaW5nR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgc3RhZ2luZ0dyb3VwLm5hbWUgPSAnX1NoYWRlcldhcm11cFN0YWdpbmcnO1xuICBmb3IgKGNvbnN0IG9iaiBvZiBkZWZlcnJlZE9iamVjdHMpIHtcbiAgICBpZiAoIW9iai5wYXJlbnQpIHN0YWdpbmdHcm91cC5hZGQob2JqKTtcbiAgfVxuICBpZiAoc3RhZ2luZ0dyb3VwLmNoaWxkcmVuLmxlbmd0aCA+IDApIHNjZW5lLmFkZChzdGFnaW5nR3JvdXApO1xuXG4gIGNvbnN0IHByZXZUYXJnZXQgPSByZW5kZXJlci5nZXRSZW5kZXJUYXJnZXQoKTtcbiAgY29uc3QgdXNlc09mZnNjcmVlblBhc3MgPVxuICAgIGNvbXBvc2VyICE9PSB1bmRlZmluZWQgJiZcbiAgICBjb21wb3Nlci5wYXNzZXMuZmlsdGVyKChwYXNzKSA9PiBwYXNzLmVuYWJsZWQpLmxlbmd0aCA+IDE7XG5cbiAgdHJ5IHtcbiAgICBzY2VuZS50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIHtcbiAgICAgICAgaWYgKG9iai52aXNpYmxlICYmICFsaXZlVmlzaWJsZUxpZ2h0cy5oYXMob2JqKSkge1xuICAgICAgICAgIHNhdmVkU3RhdGUucHVzaCh7XG4gICAgICAgICAgICBvYmosXG4gICAgICAgICAgICB2aXNpYmxlOiBvYmoudmlzaWJsZSxcbiAgICAgICAgICAgIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIG9iai52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkNhbWVyYSkgcmV0dXJuO1xuICAgICAgaWYgKCFvYmoudmlzaWJsZSB8fCBvYmouZnJ1c3R1bUN1bGxlZCkge1xuICAgICAgICBzYXZlZFN0YXRlLnB1c2goe1xuICAgICAgICAgIG9iaixcbiAgICAgICAgICB2aXNpYmxlOiBvYmoudmlzaWJsZSxcbiAgICAgICAgICBmcnVzdHVtQ3VsbGVkOiBvYmouZnJ1c3R1bUN1bGxlZCxcbiAgICAgICAgfSk7XG4gICAgICAgIG9iai52aXNpYmxlID0gdHJ1ZTtcbiAgICAgICAgb2JqLmZydXN0dW1DdWxsZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgdGV4IG9mIHRleHR1cmVzKSByZW5kZXJlci5pbml0VGV4dHVyZSh0ZXgpO1xuXG4gICAgaWYgKHVzZXNPZmZzY3JlZW5QYXNzICYmIGNvbXBvc2VyKSB7XG4gICAgICByZW5kZXJlci5zZXRSZW5kZXJUYXJnZXQoY29tcG9zZXIucmVhZEJ1ZmZlcik7XG4gICAgfVxuICAgIGF3YWl0IHJlbmRlcmVyLmNvbXBpbGVBc3luYyhzY2VuZSwgY2FtZXJhKTtcbiAgICBpZiAodXNlc09mZnNjcmVlblBhc3MpIHJlbmRlcmVyLnNldFJlbmRlclRhcmdldChwcmV2VGFyZ2V0KTtcblxuICAgIGlmIChjb21wb3NlcikgY29tcG9zZXIucmVuZGVyKCk7XG4gICAgZWxzZSByZW5kZXJlci5yZW5kZXIoc2NlbmUsIGNhbWVyYSk7XG5cbiAgICBhd2FpdCBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHJlc29sdmUoKSkpO1xuICB9IGZpbmFsbHkge1xuICAgIGlmICh1c2VzT2Zmc2NyZWVuUGFzcykgcmVuZGVyZXIuc2V0UmVuZGVyVGFyZ2V0KHByZXZUYXJnZXQpO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2Ygc2F2ZWRTdGF0ZSkge1xuICAgICAgZW50cnkub2JqLnZpc2libGUgPSBlbnRyeS52aXNpYmxlO1xuICAgICAgZW50cnkub2JqLmZydXN0dW1DdWxsZWQgPSBlbnRyeS5mcnVzdHVtQ3VsbGVkO1xuICAgIH1cbiAgICBpZiAoc3RhZ2luZ0dyb3VwLnBhcmVudCkge1xuICAgICAgZm9yIChjb25zdCBjaGlsZCBvZiBbLi4uc3RhZ2luZ0dyb3VwLmNoaWxkcmVuXSkgc3RhZ2luZ0dyb3VwLnJlbW92ZShjaGlsZCk7XG4gICAgICBzY2VuZS5yZW1vdmUoc3RhZ2luZ0dyb3VwKTtcbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAndWlfY2xpY2snXG4gIHwgJ2ZvbGRfY2xpY2snXG4gIHwgJ3N0cmVzc19odW0nXG4gIHwgJ2ZhaXJpbmdfY3J1bmNoJ1xuICB8ICdmYWlyaW5nX2xvY2snXG4gIHwgJ3JvY2tldF9sYXVuY2gnXG4gIHwgJ2FjdHVhdG9yX3doaXInXG4gIHwgJ2RlcGxveV9zdWNjZXNzJztcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgIHNmeFZvbHVtZTogMC43MixcbiAgICBtdXRlU3RvcmFnZUtleTogJ29yYml0YWxfb3JpZ2FtaV9tdXRlZCcsXG4gICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgfSk7XG5cbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3NwYWNlX2FtYmllbnQubXAzJyxcbiAgICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICBmb2xkX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL2ZvbGRfY2xpY2sud2F2JyxcbiAgICAgIHN0cmVzc19odW06ICdhc3NldHMvYXVkaW8vc3RyZXNzX2h1bS53YXYnLFxuICAgICAgZmFpcmluZ19jcnVuY2g6ICdhc3NldHMvYXVkaW8vZmFpcmluZ19jcnVuY2gud2F2JyxcbiAgICAgIGZhaXJpbmdfbG9jazogJ2Fzc2V0cy9hdWRpby9mYWlyaW5nX2xvY2sud2F2JyxcbiAgICAgIHJvY2tldF9sYXVuY2g6ICdhc3NldHMvYXVkaW8vcm9ja2V0X2xhdW5jaC53YXYnLFxuICAgICAgYWN0dWF0b3Jfd2hpcjogJ2Fzc2V0cy9hdWRpby9hY3R1YXRvcl93aGlyLndhdicsXG4gICAgICBkZXBsb3lfc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9kZXBsb3lfc3VjY2Vzcy53YXYnLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlcjsgbWluR2FwTXM/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIE1JU1NJT05TLCBPTkJPQVJESU5HX1NFUVVFTkNFIH0gZnJvbSAnLi9jb25jZXB0cyc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRJZCxcbiAgRmFpcmluZ0NoZWNrUmVzdWx0LFxuICBHYW1lUGhhc2UsXG4gIE1pc3Npb25JZCxcbiAgT3JpZ2FtaVBhcmFtcyxcbiAgT3JpZ2FtaVNvbHV0aW9uLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uTWlzc2lvbkNoYW5nZTogKG1pc3Npb246IE1pc3Npb25JZCkgPT4gdm9pZDtcbiAgb25QYXJhbXNDaGFuZ2U6IChwYXJ0aWFsOiBQYXJ0aWFsPE9taXQ8T3JpZ2FtaVBhcmFtcywgJ2ZsaXBwZWRDcmVhc2VzJz4+KSA9PiB2b2lkO1xuICBvblRvZ2dsZUNyZWFzZUZsaXA6IChjcmVhc2VJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvblJlc2V0Q3JlYXNlczogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVYcmF5OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uU3RhcnRGYWlyaW5nVGVzdDogKCkgPT4gdm9pZDtcbiAgb25CYWNrVG9TdHVkaW86ICgpID0+IHZvaWQ7XG4gIG9uQWN0dWF0b3JIb2xkQ2hhbmdlOiAoaG9sZGluZzogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25OZXh0TWlzc2lvbjogKCkgPT4gdm9pZDtcbiAgb25VaUNsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgVUlNYW5hZ2VyIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgcHJpdmF0ZSBzdHVkaW9QYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHVkaW8tcGFuZWwnKSE7XG4gIHByaXZhdGUgZmFpcmluZ1BhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZhaXJpbmctcGFuZWwnKSE7XG4gIHByaXZhdGUgb3JiaXRQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmJpdC1wYW5lbCcpITtcbiAgcHJpdmF0ZSBndWlkZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLW1vZGFsJykhO1xuICBwcml2YXRlIGNhbWVyYUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FtZXJhLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSBidG5NaXNzaW9uVGVsZXNjb3BlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1taXNzaW9uLXRlbGVzY29wZScpITtcbiAgcHJpdmF0ZSBidG5NaXNzaW9uU2FpbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWlzc2lvbi1zYWlsJykhO1xuXG4gIHByaXZhdGUgY2hpcEthd2FzYWtpID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAta2F3YXNha2knKSE7XG4gIHByaXZhdGUgaHVkS2F3YXNha2lWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWthd2FzYWtpLXZhbCcpITtcbiAgcHJpdmF0ZSBjaGlwRGlhbWV0ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hpcC1kaWFtZXRlcicpITtcbiAgcHJpdmF0ZSBodWREaWFtZXRlclZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGlhbWV0ZXItdmFsJykhO1xuICBwcml2YXRlIGNoaXBTdHJlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hpcC1zdHJlc3MnKSE7XG4gIHByaXZhdGUgaHVkU3RyZXNzVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlc3MtdmFsJykhO1xuXG4gIHByaXZhdGUgYnRuWHJheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4teHJheScpITtcbiAgcHJpdmF0ZSBidG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBidG5Ub2dnbGVEcmF3ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvZ2dsZS1kcmF3ZXInKSE7XG5cbiAgcHJpdmF0ZSBwYW5lbEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1taXNzaW9uLWtpY2tlcicpITtcbiAgcHJpdmF0ZSBwYW5lbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLW1pc3Npb24tdGl0bGUnKSE7XG4gIHByaXZhdGUgc2xpZGVyRm9sZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItZm9sZCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsRm9sZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZm9sZCcpITtcbiAgcHJpdmF0ZSBzbGlkZXJLYXdhc2FraSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXIta2F3YXNha2knKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbEthd2FzYWtpID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1rYXdhc2FraScpITtcbiAgcHJpdmF0ZSBjYXB0aW9uS2F3YXNha2kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FwdGlvbi1rYXdhc2FraScpITtcbiAgcHJpdmF0ZSBzbGlkZXJBbHBoYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItYWxwaGEnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbEFscGhhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hbHBoYScpITtcbiAgcHJpdmF0ZSB2YWxHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1ncmlkJykhO1xuICBwcml2YXRlIGdyaWRCdG5zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmdyaWQtYnRuJykpO1xuICBwcml2YXRlIGNyZWFzZVN2ZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmVhc2Utc3ZnJykgYXMgdW5rbm93biBhcyBTVkdTVkdFbGVtZW50O1xuICBwcml2YXRlIGJ0bkZpeENyZWFzZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZpeC1jcmVhc2VzJykhO1xuICBwcml2YXRlIGJ0blRlc3RGYWlyaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10ZXN0LWZhaXJpbmcnKSE7XG5cbiAgcHJpdmF0ZSBmYWlyaW5nVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFpcmluZy10aXRsZScpITtcbiAgcHJpdmF0ZSBmYWlyaW5nRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmYWlyaW5nLWRlc2MnKSE7XG4gIHByaXZhdGUgZmFpcmluZ0RpYW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFpcmluZy1kaWFtJykhO1xuICBwcml2YXRlIGZhaXJpbmdIZWlnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFpcmluZy1oZWlnaHQnKSE7XG4gIHByaXZhdGUgZmFpcmluZ1N0cmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmYWlyaW5nLXN0cmVzcycpITtcbiAgcHJpdmF0ZSBmYWlyaW5nQWN0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmYWlyaW5nLWFjdGlvbnMnKSE7XG4gIHByaXZhdGUgYnRuQmFja1N0dWRpbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYmFjay1zdHVkaW8nKSE7XG5cbiAgcHJpdmF0ZSBvcmJpdEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmJpdC1raWNrZXInKSE7XG4gIHByaXZhdGUgb3JiaXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmJpdC10aXRsZScpITtcbiAgcHJpdmF0ZSBvcmJpdERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JiaXQtZGVzYycpITtcbiAgcHJpdmF0ZSBvcmJpdFByb2dyZXNzVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yYml0LXByb2dyZXNzLXZhbCcpITtcbiAgcHJpdmF0ZSBvcmJpdFByb2dyZXNzRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmJpdC1wcm9ncmVzcy1maWxsJykhO1xuICBwcml2YXRlIG9yYml0Q29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JiaXQtY29udHJvbHMnKSE7XG4gIHByaXZhdGUgYnRuQWN0dWF0b3JQdWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hY3R1YXRvci1wdWxsJykhO1xuICBwcml2YXRlIG9yYml0Q29tcGxldGVBY3Rpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yYml0LWNvbXBsZXRlLWFjdGlvbnMnKSE7XG4gIHByaXZhdGUgb3JiaXRTY29yZVN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JiaXQtc2NvcmUtc3VtbWFyeScpITtcbiAgcHJpdmF0ZSBidG5OZXh0TWlzc2lvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1taXNzaW9uJykhO1xuICBwcml2YXRlIGJ0bk9yYml0U3R1ZGlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1vcmJpdC1zdHVkaW8nKSE7XG5cbiAgcHJpdmF0ZSBndWlkZVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS10YWcnKSE7XG4gIHByaXZhdGUgZ3VpZGVTdGVwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLXN0ZXAnKSE7XG4gIHByaXZhdGUgZ3VpZGVUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS10aXRsZScpITtcbiAgcHJpdmF0ZSBndWlkZUJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtYm9keScpITtcbiAgcHJpdmF0ZSBndWlkZVRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS10aXAnKSE7XG4gIHByaXZhdGUgYnRuR3VpZGVTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZS1za2lwJykhO1xuICBwcml2YXRlIGJ0bkd1aWRlTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtbmV4dCcpITtcblxuICBwcml2YXRlIG1vZGFsUXVldWU6IENvbmNlcHRJZFtdID0gW107XG4gIHByaXZhdGUgbW9kYWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBjYjogVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NaXNzaW9uVGVsZXNjb3BlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25NaXNzaW9uQ2hhbmdlKCd0ZWxlc2NvcGUnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTWlzc2lvblNhaWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vbk1pc3Npb25DaGFuZ2UoJ3NhaWwnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyRm9sZC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QYXJhbXNDaGFuZ2UoeyBmb2xkUHJvZ3Jlc3M6IE51bWJlcih0aGlzLnNsaWRlckZvbGQudmFsdWUpIC8gMTAwIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJLYXdhc2FraS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QYXJhbXNDaGFuZ2UoeyBrYXdhc2FraU9mZnNldERlZzogTnVtYmVyKHRoaXMuc2xpZGVyS2F3YXNha2kudmFsdWUpIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJBbHBoYS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QYXJhbXNDaGFuZ2UoeyBhbHBoYURlZzogTnVtYmVyKHRoaXMuc2xpZGVyQWxwaGEudmFsdWUpIH0pO1xuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5ncmlkQnRucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgICBjb25zdCBjb2xzID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmNvbHMgfHwgNCk7XG4gICAgICAgIGNvbnN0IHJvd3MgPSBOdW1iZXIoYnRuLmRhdGFzZXQucm93cyB8fCA0KTtcbiAgICAgICAgdGhpcy5jYi5vblBhcmFtc0NoYW5nZSh7IGNvbHMsIHJvd3MgfSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0bkZpeENyZWFzZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblJlc2V0Q3JlYXNlcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5YcmF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25Ub2dnbGVYcmF5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsU2VxdWVuY2UoT05CT0FSRElOR19TRVFVRU5DRSwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ub2dnbGVEcmF3ZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgY29uc3QgY29sbGFwc2VkID0gdGhpcy5zdHVkaW9QYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdjb2xsYXBzZWQnKTtcbiAgICAgIHRoaXMuYnRuVG9nZ2xlRHJhd2VyLnRleHRDb250ZW50ID0gY29sbGFwc2VkID8gJ0NvbnRyb2xzIFx1MjVCNCcgOiAnQ29udHJvbHMgXHUyNUJFJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVGVzdEZhaXJpbmcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblN0YXJ0RmFpcmluZ1Rlc3QoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQmFja1N0dWRpby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uQmFja1RvU3R1ZGlvKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBzdGFydFB1bGwgPSAoZTogRXZlbnQpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuYnRuQWN0dWF0b3JQdWxsLmNsYXNzTGlzdC5hZGQoJ3B1bGxpbmcnKTtcbiAgICAgIHRoaXMuY2Iub25BY3R1YXRvckhvbGRDaGFuZ2UodHJ1ZSk7XG4gICAgfTtcbiAgICBjb25zdCBzdG9wUHVsbCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYnRuQWN0dWF0b3JQdWxsLmNsYXNzTGlzdC5yZW1vdmUoJ3B1bGxpbmcnKTtcbiAgICAgIHRoaXMuY2Iub25BY3R1YXRvckhvbGRDaGFuZ2UoZmFsc2UpO1xuICAgIH07XG4gICAgdGhpcy5idG5BY3R1YXRvclB1bGwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBzdGFydFB1bGwpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBzdG9wUHVsbCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBzdG9wUHVsbCk7XG5cbiAgICB0aGlzLmJ0bk5leHRNaXNzaW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25OZXh0TWlzc2lvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5PcmJpdFN0dWRpby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uQmFja1RvU3R1ZGlvKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlU2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGVOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMubW9kYWxJbmRleCsrO1xuICAgICAgaWYgKHRoaXMubW9kYWxJbmRleCA8IHRoaXMubW9kYWxRdWV1ZS5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJDdXJyZW50TW9kYWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFJlYWR5KCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ0blN0YXJ0LnNldEF0dHJpYnV0ZSgnZGF0YS1nYXRlJywgJ3JlYWR5Jyk7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBFbmdpbmVlcmluZyc7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZUljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgc2V0WHJheUJ1dHRvbihlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5YcmF5LnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgZW5hYmxlZCA/ICd0cnVlJyA6ICdmYWxzZScpO1xuICB9XG5cbiAgcHVibGljIHNldFBoYXNlKHBoYXNlOiBHYW1lUGhhc2UsIG1pc3Npb25JZDogTWlzc2lvbklkKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICd0aXRsZScpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlID09PSAndGl0bGUnKTtcbiAgICB0aGlzLnN0dWRpb1BhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAnc3R1ZGlvJyk7XG4gICAgdGhpcy5mYWlyaW5nUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdoaWRkZW4nLFxuICAgICAgcGhhc2UgIT09ICdmYWlyaW5nX3Rlc3QnICYmIHBoYXNlICE9PSAnbGF1bmNoaW5nJ1xuICAgICk7XG4gICAgdGhpcy5vcmJpdFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoXG4gICAgICAnaGlkZGVuJyxcbiAgICAgIHBoYXNlICE9PSAnb3JiaXQnICYmIHBoYXNlICE9PSAnbWlzc2lvbl9jb21wbGV0ZSdcbiAgICApO1xuICAgIHRoaXMuY2FtZXJhSGludC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSA9PT0gJ3RpdGxlJyk7XG5cbiAgICB0aGlzLmJ0bk1pc3Npb25UZWxlc2NvcGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgbWlzc2lvbklkID09PSAndGVsZXNjb3BlJyk7XG4gICAgdGhpcy5idG5NaXNzaW9uU2FpbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBtaXNzaW9uSWQgPT09ICdzYWlsJyk7XG5cbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbbWlzc2lvbklkXTtcbiAgICB0aGlzLnBhbmVsS2lja2VyLnRleHRDb250ZW50ID0gbWlzc2lvbi5jb2RlO1xuICAgIHRoaXMucGFuZWxUaXRsZS50ZXh0Q29udGVudCA9IG1pc3Npb24ubmFtZTtcblxuICAgIGlmIChwaGFzZSA9PT0gJ3N0dWRpbycpIHtcbiAgICAgIGNvbnN0IGNvbXBhY3QgPSB3aW5kb3cuaW5uZXJXaWR0aCA8PSA5MDAgfHwgd2luZG93LmlubmVySGVpZ2h0IDw9IDQ2MDtcbiAgICAgIHRoaXMuc3R1ZGlvUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnY29sbGFwc2VkJywgY29tcGFjdCk7XG4gICAgICB0aGlzLmJ0blRvZ2dsZURyYXdlci50ZXh0Q29udGVudCA9IGNvbXBhY3QgPyAnQ29udHJvbHMgXHUyNUI0JyA6ICdDb250cm9scyBcdTI1QkUnO1xuICAgIH1cblxuICAgIGlmIChwaGFzZSA9PT0gJ29yYml0Jykge1xuICAgICAgdGhpcy5vcmJpdFBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMub3JiaXRLaWNrZXIudGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLmNvZGV9IFx1MjAyMiAxLURPRiBBQ1RVQVRPUiBSRUFEWWA7XG4gICAgICB0aGlzLm9yYml0VGl0bGUudGV4dENvbnRlbnQgPSBgRGVwbG95ICR7bWlzc2lvbi5zaG9ydE5hbWV9YDtcbiAgICAgIHRoaXMub3JiaXREZXNjLmlubmVySFRNTCA9XG4gICAgICAgICdIb2xkIHRoZSA8c3Ryb25nPlNpbmdsZSBBY3R1YXRvciBNb3RvciBQdWxsPC9zdHJvbmc+IGJ1dHRvbiAob3IgU3BhY2ViYXIpIHRvIHVuZnVybCBhbGwgZ29sZCBwYW5lbHMgdG9nZXRoZXIgaW4gb25lIHNtb290aCBtb3Rpb24uJztcbiAgICAgIHRoaXMub3JiaXRDb250cm9scy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMub3JiaXRDb21wbGV0ZUFjdGlvbnMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN5bmNDb250cm9scyhwYXJhbXM6IE9yaWdhbWlQYXJhbXMsIHNvbHV0aW9uOiBPcmlnYW1pU29sdXRpb24sIG1pc3Npb25JZDogTWlzc2lvbklkKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW21pc3Npb25JZF07XG5cbiAgICB0aGlzLnNsaWRlckZvbGQudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChwYXJhbXMuZm9sZFByb2dyZXNzICogMTAwKSk7XG4gICAgdGhpcy52YWxGb2xkLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChwYXJhbXMuZm9sZFByb2dyZXNzICogMTAwKX0lYDtcblxuICAgIHRoaXMuc2xpZGVyS2F3YXNha2kudmFsdWUgPSBTdHJpbmcocGFyYW1zLmthd2FzYWtpT2Zmc2V0RGVnKTtcbiAgICB0aGlzLnZhbEthd2FzYWtpLnRleHRDb250ZW50ID0gYFx1MDNCOFx1MjA4MStcdTAzQjhcdTIwODMgPSAke3NvbHV0aW9uLmthd2FzYWtpU3VtRGVnLnRvRml4ZWQoMSl9XHUwMEIwYDtcbiAgICB0aGlzLnZhbEthd2FzYWtpLmNsYXNzTGlzdC50b2dnbGUoJ29rJywgc29sdXRpb24ua2F3YXNha2lWYWxpZCk7XG4gICAgdGhpcy52YWxLYXdhc2FraS5jbGFzc0xpc3QudG9nZ2xlKCdlcnInLCAhc29sdXRpb24ua2F3YXNha2lWYWxpZCk7XG4gICAgdGhpcy5jYXB0aW9uS2F3YXNha2kudGV4dENvbnRlbnQgPSBzb2x1dGlvbi5rYXdhc2FraVZhbGlkXG4gICAgICA/ICdLYXdhc2FraVx1MjAxOXMgVGhlb3JlbSBzYXRpc2ZpZWQhIEFsdGVybmF0aW5nIHZlcnRleCBhbmdsZXMgc3VtIHRvIDE4MFx1MDBCMC4nXG4gICAgICA6ICdTa2V3ZWQhIFNsaWRlIHVudGlsIFx1MDNCOFx1MjA4MStcdTAzQjhcdTIwODMgZXF1YWxzIDE4MC4wXHUwMEIwIHRvIGVsaW1pbmF0ZSBiaW5kaW5nIHN0cmVzcy4nO1xuXG4gICAgdGhpcy5zbGlkZXJBbHBoYS52YWx1ZSA9IFN0cmluZyhwYXJhbXMuYWxwaGFEZWcpO1xuICAgIHRoaXMudmFsQWxwaGEudGV4dENvbnRlbnQgPSBgJHtwYXJhbXMuYWxwaGFEZWd9XHUwMEIwYDtcblxuICAgIHRoaXMudmFsR3JpZC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5jb2xzfVx1MDBENyR7cGFyYW1zLnJvd3N9YDtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmdyaWRCdG5zKSB7XG4gICAgICBjb25zdCBtYXRjaCA9XG4gICAgICAgIE51bWJlcihidG4uZGF0YXNldC5jb2xzKSA9PT0gcGFyYW1zLmNvbHMgJiYgTnVtYmVyKGJ0bi5kYXRhc2V0LnJvd3MpID09PSBwYXJhbXMucm93cztcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBtYXRjaCk7XG4gICAgfVxuXG4gICAgLy8gVG9wIEhVRCB0ZWxlbWV0cnkgY2hpcHNcbiAgICB0aGlzLmh1ZEthd2FzYWtpVmFsLnRleHRDb250ZW50ID0gYCR7c29sdXRpb24ua2F3YXNha2lTdW1EZWcudG9GaXhlZCgxKX1cdTAwQjBgO1xuICAgIHRoaXMuY2hpcEthd2FzYWtpLmNsYXNzTGlzdC50b2dnbGUoJ29rJywgc29sdXRpb24ua2F3YXNha2lWYWxpZCk7XG4gICAgdGhpcy5jaGlwS2F3YXNha2kuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsICFzb2x1dGlvbi5rYXdhc2FraVZhbGlkKTtcblxuICAgIGNvbnN0IGZpdHNEaWFtID0gc29sdXRpb24ucGFja2VkRGlhbWV0ZXJNIDw9IG1pc3Npb24uZmFpcmluZ0JheURpYW1ldGVyTTtcbiAgICB0aGlzLmh1ZERpYW1ldGVyVmFsLnRleHRDb250ZW50ID0gYCR7c29sdXRpb24ucGFja2VkRGlhbWV0ZXJNLnRvRml4ZWQoMil9bSAvICR7bWlzc2lvbi5mYWlyaW5nQmF5RGlhbWV0ZXJNLnRvRml4ZWQoMil9bWA7XG4gICAgdGhpcy5jaGlwRGlhbWV0ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnb2snLCBmaXRzRGlhbSk7XG4gICAgdGhpcy5jaGlwRGlhbWV0ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsICFmaXRzRGlhbSk7XG5cbiAgICBjb25zdCBzdHJlc3NMb3cgPSBzb2x1dGlvbi5tYXhTdHJlc3MgPCAwLjI1O1xuICAgIHRoaXMuaHVkU3RyZXNzVmFsLnRleHRDb250ZW50ID0gc3RyZXNzTG93XG4gICAgICA/ICdMT1cnXG4gICAgICA6IHNvbHV0aW9uLm1heFN0cmVzcyA+IDAuNjVcbiAgICAgICAgPyAnQ1JJVElDQUwnXG4gICAgICAgIDogJ0hJR0gnO1xuICAgIHRoaXMuY2hpcFN0cmVzcy5jbGFzc0xpc3QudG9nZ2xlKCdvaycsIHN0cmVzc0xvdyk7XG4gICAgdGhpcy5jaGlwU3RyZXNzLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCAhc3RyZXNzTG93KTtcblxuICAgIHRoaXMucmVuZGVyQ3JlYXNlQmx1ZXByaW50KHNvbHV0aW9uKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ3JlYXNlQmx1ZXByaW50KHNvbHV0aW9uOiBPcmlnYW1pU29sdXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBzdmcgPSB0aGlzLmNyZWFzZVN2ZztcbiAgICBzdmcuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgbnMgPSAnaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnO1xuICAgIGNvbnN0IHBhZFggPSAxNjtcbiAgICBjb25zdCBwYWRZID0gMTI7XG4gICAgY29uc3QgdyA9IDI0MCAtIHBhZFggKiAyO1xuICAgIGNvbnN0IGggPSAxMjAgLSBwYWRZICogMjtcblxuICAgIGZvciAoY29uc3Qgc2VnIG9mIHNvbHV0aW9uLmNyZWFzZXMpIHtcbiAgICAgIGNvbnN0IGxpbmUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50TlMobnMsICdsaW5lJyk7XG4gICAgICBsaW5lLnNldEF0dHJpYnV0ZSgneDEnLCAocGFkWCArIHNlZy51MSAqIHcpLnRvRml4ZWQoMSkpO1xuICAgICAgbGluZS5zZXRBdHRyaWJ1dGUoJ3kxJywgKHBhZFkgKyBzZWcudjEgKiBoKS50b0ZpeGVkKDEpKTtcbiAgICAgIGxpbmUuc2V0QXR0cmlidXRlKCd4MicsIChwYWRYICsgc2VnLnUyICogdykudG9GaXhlZCgxKSk7XG4gICAgICBsaW5lLnNldEF0dHJpYnV0ZSgneTInLCAocGFkWSArIHNlZy52MiAqIGgpLnRvRml4ZWQoMSkpO1xuXG4gICAgICBsZXQgc3Ryb2tlID0gc2VnLmlzTW91bnRhaW4gPyAnI2Y1Yzg1YycgOiAnIzM4ZDZmNSc7XG4gICAgICBpZiAoc2VnLmlzQm9yZGVyKSBzdHJva2UgPSAncmdiYSgxNTgsIDE4MCwgMjA3LCAwLjU1KSc7XG4gICAgICBpZiAoc2VnLnN0cmVzcyA+IDAuMjUpIHN0cm9rZSA9ICcjZmY0NzU3JztcblxuICAgICAgbGluZS5zZXRBdHRyaWJ1dGUoJ3N0cm9rZScsIHN0cm9rZSk7XG4gICAgICBsaW5lLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLXdpZHRoJywgc2VnLmlzQm9yZGVyID8gJzEuOCcgOiBzZWcuaXNGbGlwcGVkID8gJzMuNCcgOiAnMi40Jyk7XG4gICAgICBpZiAoIXNlZy5pc0JvcmRlciAmJiAhc2VnLmlzTW91bnRhaW4pIHtcbiAgICAgICAgbGluZS5zZXRBdHRyaWJ1dGUoJ3N0cm9rZS1kYXNoYXJyYXknLCAnNCAzJyk7XG4gICAgICB9XG5cbiAgICAgIGlmICghc2VnLmlzQm9yZGVyKSB7XG4gICAgICAgIGxpbmUuc3R5bGUuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgICAgICAvLyBXaWRlciBpbnZpc2libGUgaGl0IHRhcmdldCBmb3IgZWFzeSB0YXBwaW5nIG9uIG1vYmlsZVxuICAgICAgICBjb25zdCBoaXQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50TlMobnMsICdsaW5lJyk7XG4gICAgICAgIGhpdC5zZXRBdHRyaWJ1dGUoJ3gxJywgKHBhZFggKyBzZWcudTEgKiB3KS50b0ZpeGVkKDEpKTtcbiAgICAgICAgaGl0LnNldEF0dHJpYnV0ZSgneTEnLCAocGFkWSArIHNlZy52MSAqIGgpLnRvRml4ZWQoMSkpO1xuICAgICAgICBoaXQuc2V0QXR0cmlidXRlKCd4MicsIChwYWRYICsgc2VnLnUyICogdykudG9GaXhlZCgxKSk7XG4gICAgICAgIGhpdC5zZXRBdHRyaWJ1dGUoJ3kyJywgKHBhZFkgKyBzZWcudjIgKiBoKS50b0ZpeGVkKDEpKTtcbiAgICAgICAgaGl0LnNldEF0dHJpYnV0ZSgnc3Ryb2tlJywgJ3RyYW5zcGFyZW50Jyk7XG4gICAgICAgIGhpdC5zZXRBdHRyaWJ1dGUoJ3N0cm9rZS13aWR0aCcsICcxMicpO1xuICAgICAgICBoaXQuc3R5bGUuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgICAgICBoaXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgICAgICB0aGlzLmNiLm9uVG9nZ2xlQ3JlYXNlRmxpcChzZWcuaWQpO1xuICAgICAgICB9KTtcbiAgICAgICAgc3ZnLmFwcGVuZENoaWxkKGxpbmUpO1xuICAgICAgICBzdmcuYXBwZW5kQ2hpbGQoaGl0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN2Zy5hcHBlbmRDaGlsZChsaW5lKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlRmFpcmluZ1N0YXR1cyhcbiAgICBzdGF0ZTogJ2xvd2VyaW5nJyB8ICdjcnVuY2gnIHwgJ3Bhc3MnIHwgJ2xhdW5jaGluZycsXG4gICAgcmVzdWx0OiBGYWlyaW5nQ2hlY2tSZXN1bHQsXG4gICAgbWlzc2lvbklkOiBNaXNzaW9uSWRcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW21pc3Npb25JZF07XG4gICAgdGhpcy5mYWlyaW5nUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnY3J1bmNoJywgc3RhdGUgPT09ICdjcnVuY2gnKTtcbiAgICB0aGlzLmZhaXJpbmdQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdzdWNjZXNzJywgc3RhdGUgPT09ICdwYXNzJyB8fCBzdGF0ZSA9PT0gJ2xhdW5jaGluZycpO1xuXG4gICAgdGhpcy5mYWlyaW5nRGlhbS50ZXh0Q29udGVudCA9IGAke3Jlc3VsdC5wYWNrZWREaWFtZXRlck0udG9GaXhlZCgyKX1tIC8gJHttaXNzaW9uLmZhaXJpbmdCYXlEaWFtZXRlck0udG9GaXhlZCgyKX1tYDtcbiAgICB0aGlzLmZhaXJpbmdEaWFtLmNsYXNzTmFtZSA9IGBtZXRyaWMtdmFsICR7cmVzdWx0LmZpdHNEaWFtZXRlciA/ICdvaycgOiAnZXJyJ31gO1xuXG4gICAgdGhpcy5mYWlyaW5nSGVpZ2h0LnRleHRDb250ZW50ID0gYCR7cmVzdWx0LnBhY2tlZEhlaWdodE0udG9GaXhlZCgyKX1tIC8gJHttaXNzaW9uLmZhaXJpbmdCYXlIZWlnaHRNLnRvRml4ZWQoMil9bWA7XG4gICAgdGhpcy5mYWlyaW5nSGVpZ2h0LmNsYXNzTmFtZSA9IGBtZXRyaWMtdmFsICR7cmVzdWx0LmZpdHNIZWlnaHQgPyAnb2snIDogJ2Vycid9YDtcblxuICAgIHRoaXMuZmFpcmluZ1N0cmVzcy50ZXh0Q29udGVudCA9IHJlc3VsdC5zdHJlc3NTYWZlID8gJ1ZBTElEJyA6ICdTVFJFU1MgSkFNJztcbiAgICB0aGlzLmZhaXJpbmdTdHJlc3MuY2xhc3NOYW1lID0gYG1ldHJpYy12YWwgJHtyZXN1bHQuc3RyZXNzU2FmZSA/ICdvaycgOiAnZXJyJ31gO1xuXG4gICAgaWYgKHN0YXRlID09PSAnbG93ZXJpbmcnKSB7XG4gICAgICB0aGlzLmZhaXJpbmdUaXRsZS50ZXh0Q29udGVudCA9ICdMb3dlcmluZyBJbnRvIDVtIFJvY2tldCBGYWlyaW5nLi4uJztcbiAgICAgIHRoaXMuZmFpcmluZ0Rlc2MudGV4dENvbnRlbnQgPVxuICAgICAgICAnU2Nhbm5pbmcgcGFja2VkIHZvbHVtZSBlbnZlbG9wZSBhbmQgY3JlYXNlIHN0cnVjdHVyYWwgaW50ZWdyaXR5Lic7XG4gICAgICB0aGlzLmZhaXJpbmdBY3Rpb25zLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUgPT09ICdjcnVuY2gnKSB7XG4gICAgICB0aGlzLmZhaXJpbmdUaXRsZS50ZXh0Q29udGVudCA9ICdGQUlSSU5HIENSVU5DSCBcdTIwMTQgTEFVTkNIIEFCT1JURUQhJztcbiAgICAgIHRoaXMuZmFpcmluZ0Rlc2MudGV4dENvbnRlbnQgPSByZXN1bHQucmVhc29uO1xuICAgICAgdGhpcy5mYWlyaW5nQWN0aW9ucy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlID09PSAncGFzcycpIHtcbiAgICAgIHRoaXMuZmFpcmluZ1RpdGxlLnRleHRDb250ZW50ID0gJ0ZBSVJJTkcgRklUIFZFUklGSUVEISc7XG4gICAgICB0aGlzLmZhaXJpbmdEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1plcm8gaW50ZXJmZXJlbmNlIGFuZCB6ZXJvIEthd2FzYWtpIHN0cmVzcy4gRmFpcmluZyBsYXRjaGVzIGxvY2tlZFx1MjAxNGluaXRpYXRpbmcgbGF1bmNoISc7XG4gICAgICB0aGlzLmZhaXJpbmdBY3Rpb25zLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZhaXJpbmdUaXRsZS50ZXh0Q29udGVudCA9ICdMSUZUT0ZGIFx1MjAxNCBBU0NFTkRJTkcgVE8gT1JCSVQhJztcbiAgICAgIHRoaXMuZmFpcmluZ0Rlc2MudGV4dENvbnRlbnQgPVxuICAgICAgICAnUGF5bG9hZCBmYWlyaW5nIHByb3RlY3RpbmcgZm9sZGVkIGdvbGQgYXJyYXkgdGhyb3VnaCBtYXgtUSBhc2NlbnQuLi4nO1xuICAgICAgdGhpcy5mYWlyaW5nQWN0aW9ucy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlT3JiaXRQcm9ncmVzcyhwcm9ncmVzczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChwcm9ncmVzcyAqIDEwMCk7XG4gICAgdGhpcy5vcmJpdFByb2dyZXNzVmFsLnRleHRDb250ZW50ID0gYCR7cGN0fSVgO1xuICAgIHRoaXMub3JiaXRQcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gIH1cblxuICBwdWJsaWMgc2hvd09yYml0Q29tcGxldGUobWlzc2lvbklkOiBNaXNzaW9uSWQsIHNjb3JlOiBudW1iZXIsIGNvbXByZXNzaW9uUGVyY2VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW21pc3Npb25JZF07XG4gICAgdGhpcy5vcmJpdFBhbmVsLmNsYXNzTGlzdC5hZGQoJ3N1Y2Nlc3MnKTtcbiAgICB0aGlzLm9yYml0S2lja2VyLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi5jb2RlfSBcdTIwMjIgU1RSVUNUVVJBTCBMT0NLIENPTkZJUk1FRGA7XG4gICAgdGhpcy5vcmJpdFRpdGxlLnRleHRDb250ZW50ID0gJ09SQklUQUwgREVQTE9ZTUVOVCBDT01QTEVURSEnO1xuICAgIHRoaXMub3JiaXREZXNjLnRleHRDb250ZW50ID1cbiAgICAgIG1pc3Npb25JZCA9PT0gJ3RlbGVzY29wZSdcbiAgICAgICAgPyAnQWxsIGdvbGQgbWlycm9yIHNlZ21lbnRzIGxvY2tlZCBpbnRvIHByZWNpc2lvbiBvcHRpY2FsIGFsaWdubWVudCB3aXRoIGEgc2luZ2xlIGFjdHVhdG9yIHB1bGwhJ1xuICAgICAgICA6ICdUaGUgMTAwLW1ldGVyIHNvbGFyIHNhaWwgaXMgZnVsbHkgdW5mdXJsZWQgYW5kIGNhdGNoaW5nIHN1bmxpZ2h0IHBob3RvbnMgYWNyb3NzIGRlZXAgc3BhY2UhJztcbiAgICB0aGlzLm9yYml0Q29udHJvbHMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5vcmJpdENvbXBsZXRlQWN0aW9ucy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLm9yYml0U2NvcmVTdW1tYXJ5LnRleHRDb250ZW50ID0gYFBBQ0tJTkcgRUZGSUNJRU5DWTogJHtjb21wcmVzc2lvblBlcmNlbnR9JSBSRURVQ1RJT04gXHUyMDIyIE1JU1NJT04gU0NPUkU6ICR7c2NvcmV9YDtcblxuICAgIHRoaXMuYnRuTmV4dE1pc3Npb24udGV4dENvbnRlbnQgPVxuICAgICAgbWlzc2lvbklkID09PSAndGVsZXNjb3BlJyA/ICdOZXh0OiAxMDBtIFNvbGFyIFNhaWwgXHUyMTkyJyA6ICdSZXBsYXkgNi41bSBUZWxlc2NvcGUgTWlycm9yJztcbiAgfVxuXG4gIHB1YmxpYyBvcGVuVHV0b3JpYWxTZXF1ZW5jZShjb25jZXB0czogQ29uY2VwdElkW10sIGZvcmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gZm9yY2UgPyBjb25jZXB0cyA6IGNvbmNlcHRzLmZpbHRlcigoYykgPT4gIXRoaXMuc2VlbkNvbmNlcHRzLmhhcyhjKSk7XG4gICAgaWYgKGxpc3QubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgdGhpcy5tb2RhbFF1ZXVlID0gWy4uLmxpc3RdO1xuICAgIHRoaXMubW9kYWxJbmRleCA9IDA7XG4gICAgdGhpcy5yZW5kZXJDdXJyZW50TW9kYWwoKTtcbiAgICB0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYW1lcmFIaW50LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dDb25jZXB0T25jZShpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLm9wZW5UdXRvcmlhbFNlcXVlbmNlKFtpZF0sIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ3VycmVudE1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGlkID0gdGhpcy5tb2RhbFF1ZXVlW3RoaXMubW9kYWxJbmRleF07XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGlkKTtcbiAgICBjb25zdCBpbmZvID0gQ09OQ0VQVFNbaWRdO1xuICAgIHRoaXMuZ3VpZGVUYWcudGV4dENvbnRlbnQgPSBpbmZvLnRhZztcbiAgICB0aGlzLmd1aWRlU3RlcC50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLm1vZGFsUXVldWUubGVuZ3RoID4gMSA/IGAke3RoaXMubW9kYWxJbmRleCArIDF9IC8gJHt0aGlzLm1vZGFsUXVldWUubGVuZ3RofWAgOiAnR1VJREUnO1xuICAgIHRoaXMuZ3VpZGVUaXRsZS50ZXh0Q29udGVudCA9IGluZm8udGl0bGU7XG4gICAgdGhpcy5ndWlkZUJvZHkudGV4dENvbnRlbnQgPSBpbmZvLmJvZHk7XG4gICAgdGhpcy5ndWlkZVRpcC50ZXh0Q29udGVudCA9IGluZm8udGlwO1xuXG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy5tb2RhbEluZGV4ID49IHRoaXMubW9kYWxRdWV1ZS5sZW5ndGggLSAxO1xuICAgIHRoaXMuYnRuR3VpZGVOZXh0LnRleHRDb250ZW50ID0gaXNMYXN0ID8gJ0dvdCBJdCEnIDogJ05leHQgXHUyMTkyJztcbiAgICB0aGlzLmJ0bkd1aWRlU2tpcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLm1vZGFsUXVldWUubGVuZ3RoIDw9IDEpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxRdWV1ZSA9IFtdO1xuICAgIHRoaXMuY2FtZXJhSGludC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUFBLFlBQVlBLFlBQVc7OztBQ0VoQixJQUFNLFdBQTZDO0FBQUEsRUFDeEQsV0FBVztBQUFBLElBQ1QsSUFBSTtBQUFBLElBQ0osTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sV0FBVztBQUFBLElBQ1gsb0JBQW9CO0FBQUEsSUFDcEIsaUJBQWlCO0FBQUEsSUFDakIscUJBQXFCO0FBQUEsSUFDckIsbUJBQW1CO0FBQUEsSUFDbkIsYUFBYTtBQUFBLElBQ2IsYUFBYTtBQUFBLElBQ2IsaUJBQWlCO0FBQUEsSUFDakIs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
