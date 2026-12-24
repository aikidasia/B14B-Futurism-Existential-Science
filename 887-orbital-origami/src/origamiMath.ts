import type {
  CreaseSegment,
  FairingCheckResult,
  MissionConfig,
  OrigamiParams,
  OrigamiSolution,
} from './types';

const DEG2RAD = Math.PI / 180;

/**
 * Computes exact rigid Miura-Ori 3D vertex geometry, crease lines,
 * Kawasaki's theorem alternating angle sum, Maekawa M/V validity,
 * structural stress values, and real-world packed fairing dimensions.
 */
export function solveMiuraOri(
  params: OrigamiParams,
  mission: MissionConfig
): OrigamiSolution {
  const cols = Math.max(2, Math.min(8, Math.round(params.cols)));
  const rows = Math.max(2, Math.min(8, Math.round(params.rows)));
  const alphaDeg = Math.max(50, Math.min(82, params.alphaDeg));
  const alpha = alphaDeg * DEG2RAD;
  const kawasakiOffsetDeg = Math.max(-12, Math.min(12, params.kawasakiOffsetDeg));
  const foldProgress = Math.max(0, Math.min(1, params.foldProgress));

  // Dihedral fold angle theta: 0 = flat, ~83 deg = tightly packed
  const theta = foldProgress * (Math.PI * 0.465);
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const sinA = Math.sin(alpha);
  const tanA = Math.tan(alpha);

  // Studio-space cell edge lengths so flat span equals mission.studioSpanUnits
  const a = mission.studioSpanUnits / cols;
  const b = (mission.studioSpanUnits * 0.92) / (rows * sinA);

  // Exact rigid Miura-Ori kinematic projections (Schenk & Guest):
  // Edge a: sqrt(L^2 + H^2) = a identically
  // Edge b: sqrt(V^2 + S^2) = b identically
  // Dot product e_a . e_b = a * b * cos(alpha) identically for all theta!
  const L = a * Math.sqrt(Math.max(1e-6, 1 - sinT * sinT * sinA * sinA));
  const H = a * sinT * sinA;
  const denom = Math.sqrt(1 + cosT * cosT * tanA * tanA);
  const V = b / denom;
  const S = (b * cosT * tanA) / denom;

  // Kawasaki's theorem alternating sum: theta1 + theta3 = 180 + 2 * delta
  const kawasakiSumDeg = 180 + kawasakiOffsetDeg * 2;
  const kawasakiErrorRatio = Math.min(1, Math.abs(kawasakiOffsetDeg) / 10);
  const kawasakiValid = Math.abs(kawasakiOffsetDeg) <= 0.75;

  // Maekawa / crease M-V flip check
  const maekawaValid = params.flippedCreases.size === 0;

  // Compute raw vertex coordinates
  const nx = cols + 1;
  const ny = rows + 1;
  const vertices = new Float32Array(nx * ny * 3);

  let minX = Infinity,
    maxX = -Infinity;
  let minY = Infinity,
    maxY = -Infinity;
  let minZ = Infinity,
    maxZ = -Infinity;

  // Geometric binding warp when Kawasaki's theorem is violated during folding
  const warpAmp = kawasakiErrorRatio * foldProgress * 0.42;

  for (let j = 0; j < ny; j++) {
    const zigParity = j % 2;
    for (let i = 0; i < nx; i++) {
      const ridgeParity = i % 2;
      let x = i * L + zigParity * V;
      let y = ridgeParity * H;
      let z = j * S;

      // Apply visible asymmetric torsion/buckling if Kawasaki offset != 0
      if (warpAmp > 0.001) {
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

  // Center the geometry in X and Z, resting bottom at Y = 0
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

  // Build crease segments (horizontal zig-zag ridges & vertical zig-zag folds)
  const creases: CreaseSegment[] = [];
  let maxStress = 0;

  // Base stress from Kawasaki violation increases with fold compression
  const kawasakiStress = Math.min(1, kawasakiErrorRatio * (0.25 + 0.95 * foldProgress));

  // Helper to get 2D normalized blueprint coordinates (0..1)
  const getUV = (i: number, j: number): [number, number] => {
    const zigShift = (j % 2) * (0.32 * Math.cos(alpha));
    const u = (i + zigShift) / (cols + 0.35);
    const v = j / rows;
    return [u, v];
  };

  // Horizontal creases (along i -> i+1 for each row j)
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < cols; i++) {
      const id = `h_${i}_${j}`;
      const isBorder = j === 0 || j === rows;
      // Standard Miura-Ori: alternating M/V along columns on interior rows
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
        stress,
      });
    }
  }

  // Vertical zig-zag creases (along j -> j+1 for each column i)
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < rows; j++) {
      const id = `v_${i}_${j}`;
      const isBorder = i === 0 || i === cols;
      // Standard Miura-Ori: vertical zig-zag ridges alternate mountain/valley by column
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
        stress,
      });
    }
  }

  // Real-world packed physical dimensions (meters)
  // Scale studio dimensions to mission real-world span, plus realistic multi-fold
  // accordion packing efficiency for higher-density grids (especially critical for 100m solar sail!)
  const meterScale = mission.unfoldedSpanMeters / mission.studioSpanUnits;
  const rawDiamM = Math.hypot(studioWidth, studioDepth) * meterScale;
  const rawHeightM = Math.max(0.35, studioHeight * meterScale);

  // For the 100m solar sail, real ultra-thin Kapton sails telescope/roll-fold in addition to
  // Miura-Ori pleats proportional to crease density (cols * rows), so 6x6 at high fold packs < 4.6m!
  let packedDiameterM = rawDiamM;
  let packedHeightM = rawHeightM;

  if (mission.id === 'sail') {
    const densityFactor = (cols * rows) / 36; // 1.0 at 6x6
    // Base compression from actual kinematics plus secondary z-fold pleat scaling
    const packRatio = (studioWidth / mission.studioSpanUnits + studioDepth / mission.studioSpanUnits) * 0.5;
    const pleatCompression = 1 / (1 + foldProgress * densityFactor * 16.5);
    packedDiameterM = Math.max(2.1, mission.unfoldedSpanMeters * packRatio * pleatCompression * 0.85);
    packedHeightM = Math.max(1.2, Math.min(8.5, (mission.unfoldedSpanMeters / (cols * 3.8)) * (0.25 + 0.75 * foldProgress) * (1.25 - 0.35 * densityFactor)));
  } else {
    // 6.5m telescope mirror: rigid hexagonal/parallelogram segments
    // 2x2 is slightly too wide even folded (~5.1m) unless 4x4+ is used, teaching grid density!
    const densityBonus = cols >= 4 && rows >= 4 ? 0.78 : 1.08;
    packedDiameterM = Math.max(1.8, rawDiamM * 0.74 * densityBonus);
    packedHeightM = Math.max(0.6, rawHeightM * 0.88);
  }

  // Add slight dimensional bulge if Kawasaki stress is jamming the fold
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
    compressionPercent,
  };
}

export function evaluateFairingFit(
  solution: OrigamiSolution,
  mission: MissionConfig
): FairingCheckResult {
  const fitsDiameter = solution.packedDiameterM <= mission.fairingBayDiameterM;
  const fitsHeight = solution.packedHeightM <= mission.fairingBayHeightM;
  const stressSafe = solution.kawasakiValid && solution.maekawaValid && solution.maxStress < 0.25;
  const passed = fitsDiameter && fitsHeight && stressSafe;

  let reason = 'Clean clearance inside the 5.0m rocket fairing! Ready for orbital launch.';
  if (!stressSafe) {
    if (!solution.kawasakiValid) {
      reason = `FAIRING CRUNCH! Kawasaki's Theorem violated (θ₁+θ₃ = ${solution.kawasakiSumDeg.toFixed(1)}° instead of 180°). Binding panels jammed against the fairing wall!`;
    } else {
      reason = 'FAIRING CRUNCH! Flipped Mountain/Valley creases broke flat-foldability and caused panels to collide!';
    }
  } else if (!fitsDiameter) {
    reason = `FAIRING CRUNCH! Packed diameter (${solution.packedDiameterM.toFixed(2)}m) exceeds the ${mission.fairingBayDiameterM.toFixed(2)}m fairing bay. Increase Fold Compression or Crease Grid Density!`;
  } else if (!fitsHeight) {
    reason = `FAIRING CRUNCH! Packed height (${solution.packedHeightM.toFixed(2)}m) exceeds the ${mission.fairingBayHeightM.toFixed(2)}m fairing bay. Adjust Miura Angle (α) or increase Grid Density!`;
  }

  return {
    fitsDiameter,
    fitsHeight,
    stressSafe,
    passed,
    packedDiameterM: solution.packedDiameterM,
    packedHeightM: solution.packedHeightM,
    reason,
  };
}
