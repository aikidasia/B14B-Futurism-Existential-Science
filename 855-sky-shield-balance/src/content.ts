import type { ConceptCard, ConceptId, OutcomeSummary, SimState, TutorialStep } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    step: 1,
    total: 4,
    title: 'Explore the Sky Layers',
    body: 'Look at the cutaway lab view: sunlight streams down from Space, passes through the Stratosphere and Troposphere, and warms Earth’s land and Ocean.',
    highlight: 'layers',
    cta: 'Next: Balance Scale',
  },
  {
    step: 2,
    total: 4,
    title: 'Two Tools on the Balance Scale',
    body: 'Left side: Emissions Cuts (clean energy) slowly lowers CO₂ for good. Right side: Aerosol Shield reflects sunlight fast like a volcano—but it is only a temporary shade.',
    highlight: 'balance',
    cta: 'Next: Live Gauges',
  },
  {
    step: 3,
    total: 4,
    title: 'Watch All Four Gauges',
    body: 'Global Temp is only one clue! Keep an eye on Ocean pH (coral health), Monsoon Rain stability, and Program Funding. Aerosols cool the air, but cannot stop CO₂ from souring the ocean.',
    highlight: 'gauges',
    cta: 'Next: Your Mission',
  },
  {
    step: 4,
    total: 4,
    title: 'Mission: Safe Landing by 2100',
    body: 'Use the Aerosol Shield only as a gentle, temporary bridge while you ramp up Emissions Cuts. Once CO₂ stabilizes, slowly lower aerosols to zero—stopping too fast triggers Termination Shock!',
    highlight: 'mission',
    cta: 'Start Simulation',
  },
];

export const CONCEPT_CARDS: Record<ConceptId, ConceptCard> = {
  stratospheric_aerosols: {
    id: 'stratospheric_aerosols',
    badge: 'NEW CONCEPT · SOLAR REFLECTION',
    title: 'Stratospheric Aerosol Shield',
    accent: 'cyan',
    summary:
      'High-altitude research jets release tiny reflective sulfate droplets into the stratosphere (~20 km up). Just like a big volcanic eruption such as Mount Pinatubo, this bright mist bounces part of the Sun’s energy back into space.',
    keyFact:
      'Aerosols cool Earth within a few years—much faster than waiting for CO₂ to drop—but they fade away unless planes keep spraying.',
    tip: 'Treat aerosols as a temporary emergency umbrella while you build clean energy.',
  },
  ocean_acidification: {
    id: 'ocean_acidification',
    badge: 'WARNING · HIDDEN CO₂ EFFECT',
    title: 'Ocean Acidification',
    accent: 'amber',
    summary:
      'Even when the Aerosol Shield keeps air temperatures cool, carbon dioxide (CO₂) is still building up in the sky and dissolving into seawater. Extra CO₂ lowers ocean pH, making water more acidic.',
    keyFact:
      'More acidic seawater makes it harder for corals, oysters, and sea creatures to build shells—causing coral reefs to fade and bleach.',
    tip: 'Raise Emissions Cuts! Only cutting CO₂ protects ocean pH.',
  },
  monsoon_shifts: {
    id: 'monsoon_shifts',
    badge: 'SIDE EFFECT · RAINFALL PATTERNS',
    title: 'Monsoon Rainfall Shifts',
    accent: 'amber',
    summary:
      'Heavy aerosol spraying cools some parts of Earth differently than others. That shifts tropical winds and pushes seasonal monsoon rain belts off course.',
    keyFact:
      'When monsoon rains weaken or arrive at the wrong time, billions of people face droughts, heatwaves, or sudden floods.',
    tip: 'Keep the Aerosol Shield moderate (below ~45%) so rainfall stays steady.',
  },
  termination_shock: {
    id: 'termination_shock',
    badge: 'CRITICAL RISK · SUDDEN SHUTOFF',
    title: 'Termination Shock!',
    accent: 'rose',
    summary:
      'Spraying stopped abruptly while CO₂ was still high! Because sulfate particles wash out of the sky within a couple of years, all the hidden heat trapped by CO₂ rushes back at once.',
    keyFact:
      'Global temperature can jump several times faster than normal warming—giving ecosystems, crops, and cities almost no time to adapt.',
    tip: 'Never rely on heavy aerosols without strong Emissions Cuts, and always phase aerosols down slowly!',
  },
  safe_bridge: {
    id: 'safe_bridge',
    badge: 'MILESTONE · CLEAN TRANSITION',
    title: 'Ready to Phase Out the Shield',
    accent: 'emerald',
    summary:
      'Great work! Your strong Emissions Cuts are bending the CO₂ curve downward. Because clean energy is now doing the heavy lifting, Earth does not need a heavy aerosol umbrella forever.',
    keyFact:
      'Slowly stepping down the Aerosol Shield (about 10–15% at a time) lets the climate adjust smoothly with zero Termination Shock.',
    tip: 'Gradually lower Aerosol Shield toward 0% to earn a Safe Landing!',
  },
};

export const GLOSSARY_ITEMS: Array<{ term: string; definition: string }> = [
  {
    term: 'Stratosphere',
    definition:
      'The calm upper layer of air (~15–50 km high) above weather clouds. Tiny particles sprayed here stay aloft for 1–2 years.',
  },
  {
    term: 'Troposphere',
    definition:
      'The lowest layer of the atmosphere where we live and where clouds, storms, and monsoon rains form.',
  },
  {
    term: 'Emissions Cuts',
    definition:
      'Switching from fossil fuels to clean energy (solar, wind, efficiency) so less CO₂ enters the air.',
  },
  {
    term: 'Ocean pH',
    definition:
      'A scale measuring how acidic seawater is. Lower pH means more acidic water, which harms coral reefs and shellfish.',
  },
  {
    term: 'Monsoon',
    definition:
      'Seasonal winds that bring vital rainfall to farms and rivers across Asia, Africa, and the Americas.',
  },
  {
    term: 'Termination Shock',
    definition:
      'A sudden, rapid jump in global temperature if aerosol spraying stops abruptly while atmospheric CO₂ is still high.',
  },
];

export function buildOutcomeSummary(sim: SimState): OutcomeSummary {
  const tempStr = `+${sim.tempAnomaly.toFixed(2)}°C`;
  const phStr = `pH ${sim.oceanPh.toFixed(2)}`;
  const monsoonStr = `${Math.round(sim.monsoonStability)}%`;

  switch (sim.outcome) {
    case 'safe_landing':
      return {
        type: 'safe_landing',
        title: 'Safe Landing Achieved!',
        badge: 'MISSION SUCCESS',
        accent: 'emerald',
        headline: `By ${Math.floor(sim.year)}, you stabilized Earth at ${tempStr} with healthy oceans (${phStr}) and steady monsoons (${monsoonStr}).`,
        takeaways: [
          sim.usedAerosolBridge
            ? 'You used the Aerosol Shield wisely as a temporary bridge, then phased it out safely.'
            : 'You achieved clean decarbonization without even needing heavy aerosol intervention.',
          'Aggressive Emissions Cuts lowered CO₂, protecting coral reefs from ocean acidification.',
          'Gradual planning avoided Termination Shock and kept global rainfall stable.',
        ],
        score: sim.score,
      };

    case 'aerosol_trap':
      return {
        type: 'aerosol_trap',
        title: 'Reached 2100 — Stuck in the Aerosol Trap',
        badge: 'PARTIAL OUTCOME',
        accent: 'amber',
        headline: `Earth survived to 2100 (${tempStr}), but still depends on an active Aerosol Shield (${Math.round(sim.aerosolLevel)}%) or strained ecosystems.`,
        takeaways: [
          'Aerosols masked surface heat, but future generations would have to keep spraying forever to avoid Termination Shock.',
          `Final Ocean acidity reached ${phStr} and Monsoon stability ended at ${monsoonStr}.`,
          'Try ramping Emissions Cuts above 80% earlier so you can gently lower Aerosols to 0% before 2100.',
        ],
        score: sim.score,
      };

    case 'termination_shock_crisis':
      return {
        type: 'termination_shock_crisis',
        title: 'Termination Shock Crisis!',
        badge: 'CLIMATE EMERGENCY',
        accent: 'rose',
        headline: sim.fundingHalted
          ? `Program Funding ran out in ${Math.floor(sim.year)}, halting aerosol jets abruptly and unleashing a rapid temperature spike to ${tempStr}!`
          : `Stopping the Aerosol Shield suddenly in ${Math.floor(sim.year)} while CO₂ was still high caused temperatures to rocket to ${tempStr}!`,
        takeaways: [
          'Solar reflection only hides warming—it never removes CO₂ from the atmosphere.',
          'When spraying stops suddenly, decades of masked heat return in just a few years.',
          'Next run: keep Aerosol Shield moderate, cut Emissions early, and phase out aerosols slowly.',
        ],
        score: sim.score,
      };

    case 'ocean_crisis':
      return {
        type: 'ocean_crisis',
        title: 'Ocean Acidification Crisis',
        badge: 'ECOSYSTEM COLLAPSE',
        accent: 'rose',
        headline: `In ${Math.floor(sim.year)}, ocean acidity dropped to ${phStr}, causing widespread coral bleaching and marine food-web collapse.`,
        takeaways: [
          'Even if aerosols keep the thermometer cool, CO₂ still dissolves into the ocean.',
          'Stratospheric aerosols cannot fix ocean acidification—only cutting CO₂ emissions can.',
          'Next run: push Emissions Cuts high right away to protect ocean chemistry.',
        ],
        score: sim.score,
      };

    case 'monsoon_crisis':
      return {
        type: 'monsoon_crisis',
        title: 'Severe Monsoon Disruption',
        badge: 'RAINFALL CRISIS',
        accent: 'rose',
        headline: `In ${Math.floor(sim.year)}, heavy aerosol cooling pushed Monsoon Stability down to ${monsoonStr}, triggering severe regional droughts.`,
        takeaways: [
          'Over-using stratospheric aerosols alters global wind and rain belts.',
          'High aerosol levels also drain public support and funding needed to maintain the program.',
          'Next run: keep Aerosol Shield below 45% and lean on Emissions Cuts for lasting cooling.',
        ],
        score: sim.score,
      };

    default:
      return {
        type: 'heat_crisis',
        title: 'Runaway Warming Crisis',
        badge: 'CLIMATE EMERGENCY',
        accent: 'rose',
        headline: `In ${Math.floor(sim.year)}, global warming crossed ${tempStr}, overwhelming coastal ice, ecosystems, and communities.`,
        takeaways: [
          'Without strong Emissions Cuts, greenhouse gases keep trapping heat every decade.',
          'A small, temporary Aerosol Shield can buy time—but only if paired with rapid clean-energy cuts.',
          'Try raising Emissions Cuts to 75%+ early and using a gentle 20–35% Aerosol bridge if needed.',
        ],
        score: sim.score,
      };
  }
}
