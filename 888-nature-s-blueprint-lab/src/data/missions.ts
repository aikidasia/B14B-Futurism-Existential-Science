import type { BioSpecimen, ConceptEntry, MissionConfig, TunnelResult } from '../types';

export const BIO_SPECIMENS: BioSpecimen[] = [
  {
    id: 'kingfisher',
    name: 'Kingfisher Beak',
    shortTrait: 'Dives into water at high speed with almost zero splash.',
    spritePath: 'assets/sprites/bio_kingfisher.png',
    textureKey: 'bio_kingfisher',
  },
  {
    id: 'shark',
    name: 'Shark-Skin Riblets',
    shortTrait: 'Tiny grooved scales channel water smoothly past the body.',
    spritePath: 'assets/sprites/bio_shark.png',
    textureKey: 'bio_shark',
  },
  {
    id: 'termite',
    name: 'Termite Mound',
    shortTrait: 'Natural vents & chimneys keep the nest cool in desert heat.',
    spritePath: 'assets/sprites/bio_termite_mound.png',
    textureKey: 'bio_termite_mound',
  },
  {
    id: 'lotus',
    name: 'Lotus Leaf',
    shortTrait: 'Microscopic waxy bumps make water bead up and roll dirt away.',
    spritePath: 'assets/sprites/bio_lotus_leaf.png',
    textureKey: 'bio_lotus_leaf',
  },
];

export const CONCEPTS: Record<string, ConceptEntry> = {
  biomimicry: {
    id: 'biomimicry',
    eyebrow: 'WELCOME TO THE LAB',
    title: 'What is Biomimicry?',
    definition:
      'Biomimicry means borrowing clever designs from plants, animals, and ecosystems to solve human engineering challenges. Nature has been testing designs for 3.8 billion years!',
    realWorldExample:
      'Example: Velcro was invented after an engineer noticed how prickly burdock plant burrs stuck to his dog’s fur on a hike.',
  },
  sonic_boom: {
    id: 'sonic_boom',
    eyebrow: 'WIND TUNNEL PHYSICS',
    title: 'Sonic Boom & Air Pressure Waves',
    definition:
      'When a blunt high-speed train rushes into a tight tunnel, it pushes a wall of squished air ahead of it. When that pressure wave bursts out the tunnel exit, it creates a loud thunderclap called a tunnel sonic boom!',
    realWorldExample:
      'A long, sleek kingfisher-shaped nose slices gently through air instead of pushing it—making trains quieter and saving electricity.',
  },
  drag: {
    id: 'drag',
    eyebrow: 'WATER TUNNEL PHYSICS',
    title: 'Fluid Drag & Laminar Flow',
    definition:
      'Drag is the invisible push-back that slows down ships and planes moving through water or air. Smooth, layered "laminar flow" glides fast, while swirling "turbulent eddies" waste fuel.',
    realWorldExample:
      'Shark skin isn’t smooth—it’s covered in tiny microscopic grooves (riblets) that stop tiny whirlpools from forming along the hull!',
  },
  convection: {
    id: 'convection',
    eyebrow: 'THERMAL AIRFLOW LAB',
    title: 'Convection & Passive Cooling',
    definition:
      'Warm air is lighter than cool air, so it naturally rises upward. Convection is this rising-warm, sinking-cool air loop. A tall chimney pulls hot air out the top while lower vents draw fresh cool air inside!',
    realWorldExample:
      'Termite mounds stay cool even in blazing sun—inspiring real zero-AC office towers that use up to 90% less cooling energy.',
  },
  hydrophobic: {
    id: 'hydrophobic',
    eyebrow: 'RAIN & DROPLET LAB',
    title: 'Hydrophobic Nano-Surfaces',
    definition:
      '"Hydrophobic" means water-fearing! Tiny microscopic bumps hold water droplets up on their tips like a bed of nails, so raindrops stay round, roll fast, and pick up dust particles as they go.',
    realWorldExample:
      'Lotus leaves stay spotless in muddy ponds—and lotus-inspired coatings help solar panels stay clean and generate more clean power.',
  },
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function closeness(val: number, ideal: number, span: number): number {
  return clamp01(1 - Math.abs(val - ideal) / span);
}

export const MISSIONS: MissionConfig[] = [
  {
    index: 0,
    id: 'train',
    title: 'Silent Bullet Train',
    labName: 'Virtual Wind Tunnel',
    bottleneckTitle: 'Tunnel Sonic Boom & Air Drag',
    bottleneckDesc:
      'Our new high-speed bullet train pushes a giant wave of compressed air through narrow tunnels—causing a loud thunderclap boom for nearby towns and wasting power!',
    bottleneckGoal:
      'Goal: Find a creature that moves smoothly from thin air into dense water without making a loud splash or shockwave.',
    correctBio: 'kingfisher',
    wrongHints: {
      kingfisher: '',
      shark:
        'Sharks are great at reducing underwater skin friction, but here we need a streamlined nose shape that slices cleanly through sudden pressure changes!',
      termite:
        'Termite mounds are masters of moving warm air inside buildings, not slicing through high-speed tunnel air.',
      lotus:
        'Lotus leaves repel water and dirt—super cool, but our bullet train needs an aerodynamic beak shape!',
    },
    matchSuccessMsg:
      'Spot on! The Kingfisher’s long, wedge-shaped beak slices from air into water with almost zero splash. Launching the Virtual Wind Tunnel!',
    techSpritePath: 'assets/sprites/tech_train.png',
    techTextureKey: 'tech_train',
    badgeTitle: 'Silent Transit Patent',
    badgeImgPath: 'assets/sprites/badge_0.png',
    badgeSummary:
      'Your streamlined kingfisher nose eliminated tunnel pressure waves and slashed aerodynamic drag!',
    realWorldFact:
      'Real-World Impact: Engineer Eiji Nakatsu (an avid birdwatcher) modeled the 500-Series high-speed train nose after the kingfisher’s beak—making it 10% faster, 15% more energy-efficient, and whisper-quiet!',
    introConceptId: 'biomimicry',
    tunnelConceptId: 'sonic_boom',
    param1: {
      label: 'Nose Cone Length',
      unit: 'm',
      min: 2,
      max: 16,
      step: 0.5,
      initial: 3.5,
      targetMin: 11.0,
      targetMax: 15.0,
      ideal: 13.5,
    },
    param2: {
      label: 'Beak Taper Angle',
      unit: '°',
      min: 10,
      max: 55,
      step: 1,
      initial: 46,
      targetMin: 14,
      targetMax: 24,
      ideal: 18,
    },
    evaluate(lengthM: number, angleDeg: number): TunnelResult {
      const lenScore = closeness(lengthM, 13.5, 11.5);
      const angScore = closeness(angleDeg, 18, 36);
      const eff = clamp01(lenScore * 0.52 + angScore * 0.48);

      const noiseDb = Math.round((102 - eff * 44) * 10) / 10;
      const dragPct = Math.round(82 - eff * 62);

      const noiseOk = noiseDb <= 65;
      const dragOk = dragPct <= 28;
      const allInTarget = noiseOk && dragOk;

      let diagnosticTip = 'Green zone reached! Click Run Patent Test!';
      if (!allInTarget) {
        if (lengthM < 11) {
          diagnosticTip = 'Tip: Make the Nose Cone longer so air parts gradually.';
        } else if (angleDeg > 24) {
          diagnosticTip = 'Tip: Lower the Beak Taper Angle for a sleeker point.';
        } else if (angleDeg < 14) {
          diagnosticTip = 'Tip: Slightly widen the taper angle for balanced airflow.';
        } else {
          diagnosticTip = 'Tip: Fine-tune length & angle to drop below 65 dB and 28% drag.';
        }
      }

      return {
        metric1: {
          label: 'Tunnel Noise',
          unit: ' dB',
          value: noiseDb,
          min: 55,
          max: 105,
          targetText: 'Target: ≤ 65 dB',
          inTarget: noiseOk,
          quality: clamp01((102 - noiseDb) / 42),
        },
        metric2: {
          label: 'Air Drag',
          unit: '%',
          value: dragPct,
          min: 15,
          max: 85,
          targetText: 'Target: ≤ 28%',
          inTarget: dragOk,
          quality: clamp01((82 - dragPct) / 60),
        },
        allInTarget,
        efficiency: eff,
        diagnosticTip,
      };
    },
  },
  {
    index: 1,
    id: 'ship',
    title: 'Fast Clean-Tech Ship Hull',
    labName: 'Virtual Water Tunnel',
    bottleneckTitle: 'Ship-Hull Water Drag',
    bottleneckDesc:
      'Tiny swirling whirlpools cling to smooth metal ship hulls, creating heavy water drag that slows clean-tech vessels and burns extra energy!',
    bottleneckGoal:
      'Goal: Match a fast ocean swimmer whose microscopic skin texture calms turbulent water.',
    correctBio: 'shark',
    wrongHints: {
      kingfisher:
        'Kingfishers excel at diving into water, but we need a hull surface texture that glides smoothly underwater for thousands of miles.',
      shark: '',
      termite:
        'Termite mounds manage desert air temperature rather than underwater friction.',
      lotus:
        'Lotus leaves keep dirt off dry surfaces, while fast ships need microscopic grooves that channel ocean currents.',
    },
    matchSuccessMsg:
      'Brilliant! Shark skin is covered in microscopic V-shaped riblets (dermal denticles) that guide water smoothly. Opening the Virtual Water Tunnel!',
    techSpritePath: 'assets/sprites/tech_ship.png',
    techTextureKey: 'tech_ship',
    badgeTitle: 'Hydro-Glide Patent',
    badgeImgPath: 'assets/sprites/badge_1.png',
    badgeSummary:
      'Your shark-skin riblet hull calmed turbulent eddies and boosted clean-tech fuel efficiency!',
    realWorldFact:
      'Real-World Impact: Shark-skin riblet films applied to real cargo ships and passenger airplanes cut drag by up to 8%, saving millions of liters of fuel and tons of CO₂ every year!',
    introConceptId: 'drag',
    tunnelConceptId: 'drag',
    param1: {
      label: 'Riblet Spacing',
      unit: ' µm',
      min: 20,
      max: 180,
      step: 5,
      initial: 160,
      targetMin: 65,
      targetMax: 105,
      ideal: 85,
    },
    param2: {
      label: 'Groove Depth',
      unit: ' µm',
      min: 10,
      max: 100,
      step: 2,
      initial: 86,
      targetMin: 36,
      targetMax: 58,
      ideal: 46,
    },
    evaluate(spacingUm: number, depthUm: number): TunnelResult {
      const spScore = closeness(spacingUm, 85, 90);
      const dpScore = closeness(depthUm, 46, 52);
      const eff = clamp01(spScore * 0.5 + dpScore * 0.5);

      const dragPct = Math.round(78 - eff * 58);
      const fuelPct = Math.round(52 + eff * 44);

      const dragOk = dragPct <= 26;
      const fuelOk = fuelPct >= 86;
      const allInTarget = dragOk && fuelOk;

      let diagnosticTip = 'Laminar flow locked! Click Run Patent Test!';
      if (!allInTarget) {
        if (spacingUm > 105) {
          diagnosticTip = 'Tip: Bring Riblet Spacing closer together to trap fewer eddies.';
        } else if (spacingUm < 65) {
          diagnosticTip = 'Tip: Space the riblets slightly wider so water glides freely.';
        } else if (depthUm > 58) {
          diagnosticTip = 'Tip: Reduce Groove Depth—deep channels create extra friction.';
        } else {
          diagnosticTip = 'Tip: Increase Groove Depth slightly to guide laminar streams.';
        }
      }

      return {
        metric1: {
          label: 'Water Drag',
          unit: '%',
          value: dragPct,
          min: 15,
          max: 80,
          targetText: 'Target: ≤ 26%',
          inTarget: dragOk,
          quality: clamp01((78 - dragPct) / 56),
        },
        metric2: {
          label: 'Fuel Efficiency',
          unit: '%',
          value: fuelPct,
          min: 50,
          max: 100,
          targetText: 'Target: ≥ 86%',
          inTarget: fuelOk,
          quality: clamp01((fuelPct - 52) / 44),
        },
        allInTarget,
        efficiency: eff,
        diagnosticTip,
      };
    },
  },
  {
    index: 2,
    id: 'tower',
    title: 'Zero-AC Cooling Tower',
    labName: 'Thermal Airflow Lab',
    bottleneckTitle: 'Building Overheating Without AC',
    bottleneckDesc:
      'Glass city buildings trap summer heat and burn massive electricity running air conditioners. Can we design a tower that cools itself naturally?',
    bottleneckGoal:
      'Goal: Pick a natural structure that uses vents and chimneys to stay cool in scorching heat.',
    correctBio: 'termite',
    wrongHints: {
      kingfisher:
        'Kingfishers have streamlined beaks for diving, not passive ventilation systems for hot buildings.',
      shark:
        'Shark skin reduces underwater drag—here our building needs natural rising-air cooling!',
      termite: '',
      lotus:
        'Lotus leaves shed water and dust, while we need a blueprint for moving hot air out of a tall building.',
    },
    matchSuccessMsg:
      'Awesome match! Termite mounds use cool lower vents and tall thermal chimneys to vent warm air 24/7. Opening the Thermal Airflow Lab!',
    techSpritePath: 'assets/sprites/tech_tower.png',
    techTextureKey: 'tech_tower',
    badgeTitle: 'Passive Cool Patent',
    badgeImgPath: 'assets/sprites/badge_2.png',
    badgeSummary:
      'Your passive convection chimney cooled the entire tower without turning on heavy air conditioning!',
    realWorldFact:
      'Real-World Impact: Architect Mick Pearce studied termite mounds to design the Eastgate Centre in Harare, Zimbabwe—a huge mall and office building with NO conventional air conditioning that uses 90% less cooling energy!',
    introConceptId: 'convection',
    tunnelConceptId: 'convection',
    param1: {
      label: 'Lower Vent Ratio',
      unit: '%',
      min: 10,
      max: 90,
      step: 2,
      initial: 18,
      targetMin: 52,
      targetMax: 74,
      ideal: 64,
    },
    param2: {
      label: 'Chimney Height',
      unit: ' m',
      min: 4,
      max: 24,
      step: 1,
      initial: 6,
      targetMin: 16,
      targetMax: 22,
      ideal: 19,
    },
    evaluate(ventPct: number, chimneyM: number): TunnelResult {
      const ventScore = closeness(ventPct, 64, 52);
      const chimScore = closeness(chimneyM, 19, 15);
      const eff = clamp01(ventScore * 0.48 + chimScore * 0.52);

      const tempC = Math.round((36.5 - eff * 15.0) * 10) / 10;
      const acUsePct = Math.round(92 - eff * 90);

      const tempOk = tempC <= 23.5;
      const acOk = acUsePct <= 14;
      const allInTarget = tempOk && acOk;

      let diagnosticTip = 'Cool convection active! Click Run Patent Test!';
      if (!allInTarget) {
        if (chimneyM < 16) {
          diagnosticTip = 'Tip: Raise the Chimney Height to strengthen upward warm-air pull.';
        } else if (ventPct < 52) {
          diagnosticTip = 'Tip: Open the Lower Vents wider so cool fresh air can enter.';
        } else if (ventPct > 74) {
          diagnosticTip = 'Tip: Narrow the Lower Vents slightly to keep airflow brisk.';
        } else {
          diagnosticTip = 'Tip: Balance chimney height and vent ratio to drop below 23.5°C.';
        }
      }

      return {
        metric1: {
          label: 'Indoor Temp',
          unit: '°C',
          value: tempC,
          min: 18,
          max: 38,
          targetText: 'Target: ≤ 23.5°C',
          inTarget: tempOk,
          quality: clamp01((36.5 - tempC) / 15),
        },
        metric2: {
          label: 'AC Energy Need',
          unit: '%',
          value: acUsePct,
          min: 0,
          max: 100,
          targetText: 'Target: ≤ 14%',
          inTarget: acOk,
          quality: clamp01((92 - acUsePct) / 88),
        },
        allInTarget,
        efficiency: eff,
        diagnosticTip,
      };
    },
  },
  {
    index: 3,
    id: 'solar',
    title: 'Self-Cleaning Solar Panel',
    labName: 'Rain & Droplet Lab',
    bottleneckTitle: 'Dust & Water-Spot Buildup',
    bottleneckDesc:
      'Dust and muddy rain spots coat rooftop solar panels, blocking sunlight and cutting clean electricity output unless crews scrub them constantly!',
    bottleneckGoal:
      'Goal: Pick a plant surface that makes raindrops bead into spheres and wash dirt away automatically.',
    correctBio: 'lotus',
    wrongHints: {
      kingfisher:
        'Kingfishers dive cleanly, but we need a microscopic surface coating that makes water roll dirt off glass.',
      shark:
        'Shark skin helps underwater swimming; here we want rainwater in air to bead up and sweep away dust!',
      termite:
        'Termite mounds regulate airflow and heat, not self-cleaning water droplets.',
      lotus: '',
    },
    matchSuccessMsg:
      'Nailed it! Lotus leaves use microscopic waxy bumps so raindrops stay round and sweep dust right off. Opening the Rain & Droplet Lab!',
    techSpritePath: 'assets/sprites/tech_solar.png',
    techTextureKey: 'tech_solar',
    badgeTitle: 'Nano-Clean Patent',
    badgeImgPath: 'assets/sprites/badge_3.png',
    badgeSummary:
      'Your hydrophobic lotus coating turned every rainstorm into an automatic solar panel wash!',
    realWorldFact:
      'Real-World Impact: Lotus-inspired hydrophobic nano-coatings are used on real solar farms, skyscraper glass, and eco-paints—keeping panels gleaming clean without harsh soaps or wasted water!',
    introConceptId: 'hydrophobic',
    tunnelConceptId: 'hydrophobic',
    param1: {
      label: 'Nano-Bump Spacing',
      unit: ' nm',
      min: 50,
      max: 500,
      step: 10,
      initial: 430,
      targetMin: 140,
      targetMax: 240,
      ideal: 190,
    },
    param2: {
      label: 'Panel Tilt Angle',
      unit: '°',
      min: 5,
      max: 60,
      step: 1,
      initial: 8,
      targetMin: 28,
      targetMax: 44,
      ideal: 35,
    },
    evaluate(bumpNm: number, tiltDeg: number): TunnelResult {
      const bumpScore = closeness(bumpNm, 190, 260);
      const tiltScore = closeness(tiltDeg, 35, 30);
      const eff = clamp01(bumpScore * 0.55 + tiltScore * 0.45);

      const dustPct = Math.round(74 - eff * 68);
      const powerPct = Math.round(46 + eff * 52);

      const dustOk = dustPct <= 14;
      const powerOk = powerPct >= 90;
      const allInTarget = dustOk && powerOk;

      let diagnosticTip = 'Self-cleaning active! Click Run Patent Test!';
      if (!allInTarget) {
        if (bumpNm > 240) {
          diagnosticTip = 'Tip: Make Nano-Bump Spacing tighter so droplets stay round.';
        } else if (bumpNm < 140) {
          diagnosticTip = 'Tip: Slightly widen Nano-Bump Spacing for peak lotus beading.';
        } else if (tiltDeg < 28) {
          diagnosticTip = 'Tip: Tilt the panel steeper so water beads roll dirt right off.';
        } else {
          diagnosticTip = 'Tip: Lower the tilt slightly so the panel still catches direct sun!';
        }
      }

      return {
        metric1: {
          label: 'Surface Dust',
          unit: '%',
          value: dustPct,
          min: 0,
          max: 80,
          targetText: 'Target: ≤ 14%',
          inTarget: dustOk,
          quality: clamp01((74 - dustPct) / 66),
        },
        metric2: {
          label: 'Solar Power',
          unit: '%',
          value: powerPct,
          min: 40,
          max: 100,
          targetText: 'Target: ≥ 90%',
          inTarget: powerOk,
          quality: clamp01((powerPct - 46) / 50),
        },
        allInTarget,
        efficiency: eff,
        diagnosticTip,
      };
    },
  },
];
