import type { AtmosphereReport, YearProjection } from './types';

/**
 * Computes stratospheric black-carbon soot atmospheric & crop-yield impacts.
 * Grounded in published climate-model relationships:
 * - Black carbon in the stratosphere absorbs sunlight and heats the upper air,
 *   stabilizing the plume so rain cannot wash it out for ~5-10 years.
 * - Even 5-15 Tg (regional exchange) cuts sunlight 8-22% and sharply reduces
 *   mid-latitude grain harvests; 150 Tg causes severe multi-year crop collapse.
 */
export function computeAtmosphere(rawSootTg: number): AtmosphereReport {
  const sootTg = Math.max(0, Math.min(150, Math.round(rawSootTg)));

  // Optical depth saturates nonlinearly (Beer-Lambert attenuation)
  const sunlightReductionPct = Math.round(
    (1 - Math.exp(-0.0088 * sootTg)) * 96
  );

  // Global mean surface cooling (°C)
  const tempDropC = Number(
    ((1 - Math.exp(-0.0115 * sootTg)) * 11.2).toFixed(1)
  );

  // Global staple grain harvest (% of baseline) — sensitive to cooling + low light
  const cropLoss = Math.min(
    92,
    Math.round((1 - Math.exp(-0.0155 * sootTg)) * 95)
  );
  const cropYieldPct = Math.max(8, 100 - cropLoss);

  let severityLabel = 'Normal Climate';
  let severityColor = '#2dd4bf';
  if (sootTg >= 80) {
    severityLabel = 'Severe Nuclear Winter';
    severityColor = '#ef4444';
  } else if (sootTg >= 30) {
    severityLabel = 'Global Food Crisis';
    severityColor = '#f97316';
  } else if (sootTg >= 8) {
    severityLabel = 'Regional Harvest Shock';
    severityColor = '#f59e0b';
  } else if (sootTg > 0) {
    severityLabel = 'Minor Aerosol Haze';
    severityColor = '#38bdf8';
  }

  // 10-year stratospheric persistence projection (e-folding ~4.6 years)
  const timeline: YearProjection[] = [];
  for (let year = 1; year <= 10; year++) {
    const decay = Math.exp(-(year - 1) / 4.6);
    const ySoot = sootTg * decay;
    const ySun = Math.round((1 - Math.exp(-0.0088 * ySoot)) * 96);
    const yLoss = Math.min(92, Math.round((1 - Math.exp(-0.0155 * ySoot)) * 95));
    timeline.push({
      year,
      sootTg: Number(ySoot.toFixed(1)),
      sunlightLossPct: ySun,
      cropYieldPct: Math.max(8, 100 - yLoss),
    });
  }

  return {
    sootTg,
    sunlightReductionPct,
    tempDropC,
    cropYieldPct,
    severityLabel,
    severityColor,
    timeline,
  };
}
