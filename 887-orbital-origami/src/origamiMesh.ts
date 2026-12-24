import * as THREE from 'three';
import type { OrigamiSolution } from './types';

const MAX_CREASES = 220;
const MAX_VERTICES_SPHERES = 100;

export class OrigamiMeshBuilder {
  public readonly group = new THREE.Group();

  private topMesh: THREE.Mesh;
  private bottomMesh: THREE.Mesh;
  private topGeo: THREE.BufferGeometry;
  private bottomGeo: THREE.BufferGeometry;

  private goldMat: THREE.MeshStandardMaterial;
  private slateMat: THREE.MeshStandardMaterial;
  private xrayMat: THREE.MeshStandardMaterial;

  private creaseInstanced: THREE.InstancedMesh;
  private creaseMat: THREE.MeshBasicMaterial;

  private stressNodesInstanced: THREE.InstancedMesh;
  private stressNodeMat: THREE.MeshBasicMaterial;

  private xrayMode = false;
  private pulseTime = 0;
  private lastSolution: OrigamiSolution | null = null;

  private dummyObj = new THREE.Object3D();
  private upVec = new THREE.Vector3(0, 1, 0);
  private dirVec = new THREE.Vector3();
  private midVec = new THREE.Vector3();
  private p1 = new THREE.Vector3();
  private p2 = new THREE.Vector3();
  private tmpColor = new THREE.Color();

  constructor(goldTex: THREE.Texture, slateTex: THREE.Texture) {
    this.group.name = 'OrigamiSpacecraftArray';

    this.goldMat = new THREE.MeshStandardMaterial({
      map: goldTex,
      color: new THREE.Color('#ffd66b'),
      metalness: 0.86,
      roughness: 0.29,
      side: THREE.FrontSide,
    });

    this.slateMat = new THREE.MeshStandardMaterial({
      map: slateTex,
      color: new THREE.Color('#7ca3cc'),
      metalness: 0.45,
      roughness: 0.44,
      side: THREE.FrontSide,
    });

    this.xrayMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2572b8'),
      emissive: new THREE.Color('#134678'),
      emissiveIntensity: 0.55,
      metalness: 0.15,
      roughness: 0.25,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    this.topGeo = new THREE.BufferGeometry();
    this.bottomGeo = new THREE.BufferGeometry();

    // Seed initial dummy triangle so shader warm-up compiles cleanly
    const seedPos = new Float32Array([0, 0, 0, 0.1, 0, 0, 0, 0, 0.1]);
    const seedUv = new Float32Array([0, 0, 1, 0, 0, 1]);
    this.topGeo.setAttribute('position', new THREE.BufferAttribute(seedPos, 3));
    this.topGeo.setAttribute('uv', new THREE.BufferAttribute(seedUv, 2));
    this.topGeo.computeVertexNormals();

    this.bottomGeo.setAttribute('position', new THREE.BufferAttribute(seedPos.slice(), 3));
    this.bottomGeo.setAttribute('uv', new THREE.BufferAttribute(seedUv.slice(), 2));
    this.bottomGeo.computeVertexNormals();

    this.topMesh = new THREE.Mesh(this.topGeo, this.goldMat);
    this.topMesh.castShadow = true;
    this.topMesh.receiveShadow = true;

    this.bottomMesh = new THREE.Mesh(this.bottomGeo, this.slateMat);
    this.bottomMesh.castShadow = true;
    this.bottomMesh.receiveShadow = true;

    this.group.add(this.topMesh, this.bottomMesh);

    // Instanced crease tubes (MeshBasicMaterial preserves pure per-instance gold/cyan/red colors)
    const cylGeo = new THREE.CylinderGeometry(0.017, 0.017, 1, 6, 1);
    this.creaseMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffffff'),
    });
    this.creaseInstanced = new THREE.InstancedMesh(cylGeo, this.creaseMat, MAX_CREASES);
    this.creaseInstanced.count = 0;
    this.creaseInstanced.frustumCulled = false;
    const initMat = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < MAX_CREASES; i++) {
      this.creaseInstanced.setMatrixAt(i, initMat);
      this.creaseInstanced.setColorAt(i, new THREE.Color('#38d6f5'));
    }
    this.creaseInstanced.instanceMatrix.needsUpdate = true;
    if (this.creaseInstanced.instanceColor) {
      this.creaseInstanced.instanceColor.needsUpdate = true;
    }
    this.group.add(this.creaseInstanced);

    // Instanced vertex stress hotspot spheres
    const sphereGeo = new THREE.SphereGeometry(0.06, 10, 8);
    this.stressNodeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffffff'),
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
      this.stressNodesInstanced.setColorAt(i, new THREE.Color('#34d399'));
    }
    this.stressNodesInstanced.instanceMatrix.needsUpdate = true;
    if (this.stressNodesInstanced.instanceColor) {
      this.stressNodesInstanced.instanceColor.needsUpdate = true;
    }
    this.group.add(this.stressNodesInstanced);
  }

  public setXrayMode(enabled: boolean): void {
    if (this.xrayMode === enabled) return;
    this.xrayMode = enabled;
    this.topMesh.material = enabled ? this.xrayMat : this.goldMat;
    this.bottomMesh.visible = !enabled;
    if (this.lastSolution) {
      this.updateColors(this.lastSolution);
    }
  }

  public getXrayMode(): boolean {
    return this.xrayMode;
  }

  public updateFromSolution(solution: OrigamiSolution): void {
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

    const readV = (i: number, j: number, out: THREE.Vector3) => {
      const idx = (j * nx + i) * 3;
      out.set(vertices[idx], vertices[idx + 1], vertices[idx + 2]);
    };

    const writeTri = (
      arr: Float32Array,
      uvArr: Float32Array,
      v0: THREE.Vector3,
      v1: THREE.Vector3,
      v2: THREE.Vector3,
      uv0: [number, number],
      uv1: [number, number],
      uv2: [number, number],
      offset: THREE.Vector3,
      pIdx: number,
      uIdx: number
    ) => {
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

        // Compute outward face normal (+Y side when flat)
        ab.subVectors(d, a);
        ac.subVectors(b, a);
        norm.crossVectors(ab, ac).normalize();

        posOffset.copy(norm).multiplyScalar(halfThick);
        negOffset.copy(norm).multiplyScalar(-halfThick);

        // Top gold face (counter-clockwise when viewed from +Y): (a, d, c) and (a, c, b)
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

        // Bottom slate-blue backing face (reversed winding)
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

    this.topGeo.setAttribute('position', new THREE.BufferAttribute(topPositions, 3));
    this.topGeo.setAttribute('uv', new THREE.BufferAttribute(topUvs, 2));
    this.topGeo.computeVertexNormals();
    this.topGeo.computeBoundingSphere();

    this.bottomGeo.setAttribute('position', new THREE.BufferAttribute(botPositions, 3));
    this.bottomGeo.setAttribute('uv', new THREE.BufferAttribute(botUvs, 2));
    this.bottomGeo.computeVertexNormals();
    this.bottomGeo.computeBoundingSphere();

    // Update crease tubes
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
        const thickness = this.xrayMode
          ? seg.stress > 0.25
            ? 1.85
            : 1.35
          : seg.stress > 0.35
            ? 1.45
            : 0.85;
        this.dummyObj.scale.set(thickness, len, thickness);
      }
      this.dummyObj.updateMatrix();
      this.creaseInstanced.setMatrixAt(k, this.dummyObj.matrix);
    }
    this.creaseInstanced.instanceMatrix.needsUpdate = true;

    // Update interior Kawasaki vertex spheres (shown in X-Ray mode or when stressed)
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

  public tick(dt: number): void {
    this.pulseTime += dt;
    if (this.lastSolution && (this.xrayMode || this.lastSolution.maxStress > 0.25)) {
      this.updateColors(this.lastSolution);
    }
  }

  private updateColors(solution: OrigamiSolution): void {
    const pulse = 0.72 + 0.28 * Math.sin(this.pulseTime * 7.5);
    const count = Math.min(solution.creases.length, MAX_CREASES);

    for (let k = 0; k < count; k++) {
      const seg = solution.creases[k];
      if (seg.stress > 0.25) {
        // Glowing red stress highlight!
        this.tmpColor.setRGB(1.0 * pulse + 0.15, 0.14 * (1 - seg.stress * 0.5), 0.18);
      } else if (this.xrayMode) {
        // Cool cyan/emerald safe X-Ray glow
        if (seg.isBorder) {
          this.tmpColor.set('#58a6ff');
        } else if (seg.isMountain) {
          this.tmpColor.set('#34d399');
        } else {
          this.tmpColor.set('#38d6f5');
        }
      } else {
        // Normal studio metallic-gold & slate-blue geometric origami aesthetic
        if (seg.isBorder) {
          this.tmpColor.set('#d8b25a');
        } else if (seg.isMountain) {
          this.tmpColor.set('#f5c85c');
        } else {
          this.tmpColor.set('#38d6f5');
        }
      }
      this.creaseInstanced.setColorAt(k, this.tmpColor);
    }
    if (this.creaseInstanced.instanceColor) {
      this.creaseInstanced.instanceColor.needsUpdate = true;
    }

    const nodeColor =
      solution.kawasakiValid && solution.maekawaValid
        ? new THREE.Color('#34d399')
        : new THREE.Color(1.0 * pulse + 0.15, 0.12, 0.18);
    for (let n = 0; n < this.stressNodesInstanced.count; n++) {
      this.stressNodesInstanced.setColorAt(n, nodeColor);
    }
    if (this.stressNodesInstanced.instanceColor) {
      this.stressNodesInstanced.instanceColor.needsUpdate = true;
    }
  }
}
