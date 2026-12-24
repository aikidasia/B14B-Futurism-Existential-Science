import type { GlossaryEntry, StageConfig } from '../types';

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Metamaterial',
    pronunciation: 'MET-uh-muh-TEER-ee-ul',
    simpleDef:
      'An engineered material whose special powers come from its tiny repeating geometric shape, not just what it is made of.',
    analogy:
      'Like how arranging bricks into an arch makes them hold up a bridge — the pattern creates new physics!',
  },
  {
    term: 'Wavelength (λ)',
    pronunciation: 'WAYV-length (lambda)',
    simpleDef:
      'The distance from one wave peak to the very next peak. Short wavelengths pack peaks tightly; long wavelengths stretch them far apart.',
    analogy:
      'Think of ripples on a pond: fast splashes make close ripples (short λ), while gentle swells make wide ripples (long λ).',
  },
  {
    term: 'Lattice Spacing (a)',
    pronunciation: 'LAT-iss SPAY-sing',
    simpleDef:
      'The distance between neighboring microscopic resonator rings in a metamaterial grid. For cloaking, it must be smaller than the incoming wave (around λ ÷ 4).',
    analogy:
      'Like tuning guitar frets to match a musical note — when the spacing matches the wave, the rings hum in harmony.',
  },
  {
    term: 'Negative Refractive Index (n < 0)',
    pronunciation: 'NEG-uh-tiv ree-FRAK-tiv IN-deks',
    simpleDef:
      'A rare optical property where waves bend the "wrong" way around a curve, allowing them to wrap smoothly around an object and rejoin behind it.',
    analogy:
      'Like water flowing smoothly around a smooth river pebble and coming back together downstream with no wake.',
  },
  {
    term: 'Dynamic Frequency Shift',
    simpleDef:
      'When an incoming wave changes its frequency and wavelength over time, requiring an adaptive cloak to re-tune its lattice spacing on the fly.',
    analogy:
      'Like adjusting your radio dial as a station drifts so the music stays crystal clear.',
  },
  {
    term: 'Wave Re-emergence',
    simpleDef:
      'How cleanly a wave continues on the far side of an object as if nothing was ever in its path — the true measure of invisibility!',
    analogy:
      'If a radar detector on the far side sees flat, undisturbed waves, the building in the middle is completely invisible to it.',
  },
];

export const STAGES: StageConfig[] = [
  {
    id: 1,
    name: 'Microwave Stealth',
    subtitle: 'Interactive Tutorial · Radar Cloak',
    waveType: 'radar',
    waveLabel: 'Radar / Microwaves',
    unit: 'mm',
    coreSpriteKey: 'core_radar',
    coreName: 'Observatory Dome',
    accentHex: '#38f2ff',
    accentRgb: [56, 242, 255],
    baseWavelength: 24,
    spacingMin: 2.0,
    spacingMax: 12.0,
    spacingStep: 0.2,
    initialSpacing: 10.4,
    unlocksIndexControl: false,
    baseTargetIndex: -1.0,
    initialIndex: -1.0,
    spacingTolerance: 1.4,
    indexTolerance: 0.35,
    lockDurationSec: 4.5,
    damageRate: 0, // Tutorial is forgiving so learners can explore safely
    conceptPopups: [
      {
        id: 'intro_metamaterials',
        badge: 'NEW CONCEPT · METAMATERIALS',
        title: 'Bending Waves Instead of Blocking Them',
        summary:
          'Welcome, Architect! Radar microwaves are streaming toward our Observatory Dome. Normally, waves crash into a building and bounce back — revealing where it is.',
        plainLanguageTerm: 'Lattice Spacing (a)',
        plainLanguageDef:
          'Your hexagonal cloak is built from tiny repeating rings spaced apart by distance "a". To catch and steer a wave smoothly, set Lattice Spacing to one-quarter of the Wavelength (a = λ ÷ 4).',
        howToApply:
          'Watch the Wavelength readout (24 mm) and slide Lattice Spacing toward 6.0 mm until the hexagonal rings glow emerald and waves curve cleanly around the dome!',
      },
    ],
    insightCard: {
      id: 'insight_radar',
      stageId: 1,
      waveType: 'radar',
      title: 'Stealth Radar & Split-Ring Resonators',
      subtitle: 'Real-World Physics · Microwaves',
      realWorldExample:
        'In 2006, physicists built the first working microwave invisibility cloak using concentric rings of tiny copper circuit shapes smaller than a radar wavelength.',
      scienceFact:
        'Because the rings are smaller than the wave itself (sub-wavelength), microwaves treat the lattice like a smooth fluid that guides them around the hidden center.',
      everydayConnection:
        'Engineers use similar metamaterial panels to reduce stray radio interference around airport radar towers and satellite dishes.',
    },
  },
  {
    id: 2,
    name: 'Acoustic Shield',
    subtitle: 'Sound Wave Cloaking · Refractive Index',
    waveType: 'acoustic',
    waveLabel: 'Acoustic / Sound',
    unit: 'cm',
    coreSpriteKey: 'core_acoustic',
    coreName: 'Symphony Pavilion',
    accentHex: '#ffbe3b',
    accentRgb: [255, 190, 59],
    baseWavelength: 40,
    spacingMin: 4.0,
    spacingMax: 18.0,
    spacingStep: 0.2,
    initialSpacing: 5.2,
    unlocksIndexControl: true,
    baseTargetIndex: -1.2,
    initialIndex: 0.2,
    spacingTolerance: 1.5,
    indexTolerance: 0.28,
    lockDurationSec: 5.5,
    damageRate: 3.5,
    conceptPopups: [
      {
        id: 'intro_negative_index',
        badge: 'NEW SYSTEM · NEGATIVE REFRACTIVE INDEX',
        title: 'Steering Sound With Negative Refraction',
        summary:
          'Heavy city noise is heading straight for the Symphony Pavilion! Sound waves travel through air just like ripples, and we can bend them cleanly around the concert hall.',
        plainLanguageTerm: 'Negative Refractive Index (n < 0)',
        plainLanguageDef:
          'Ordinary materials like glass have a positive refractive index — they bend waves inward. A metamaterial tuned to a negative index bends waves outward around a curve so they rejoin undisturbed!',
        howToApply:
          'Tune BOTH Lattice Spacing (a = λ ÷ 4) and Refractive Index (n) until it reaches the negative target zone and the acoustic rings lock into harmony.',
      },
    ],
    insightCard: {
      id: 'insight_acoustic',
      stageId: 2,
      waveType: 'acoustic',
      title: 'Acoustic Cloaking & Quiet Zones',
      subtitle: 'Real-World Physics · Sound Waves',
      realWorldExample:
        'Acoustic metamaterials use arrays of tiny air chambers and perforated shells to bend loud low-frequency noise around sensitive spaces without thick concrete walls.',
      scienceFact:
        'Sound waves in air are much longer than light waves (centimeters to meters), making 3D-printed acoustic cloaks practical for labs and architecture.',
      everydayConnection:
        'Architects are testing acoustic metamaterial baffles to create peaceful quiet zones around hospitals, classrooms, and concert halls near busy highways.',
    },
  },
  {
    id: 3,
    name: 'Dynamic Shift',
    subtitle: 'Adaptive Tracking · Fluctuating Radar',
    waveType: 'radar',
    waveLabel: 'Sweeping Radar',
    unit: 'mm',
    coreSpriteKey: 'core_radar',
    coreName: 'Observatory Dome',
    accentHex: '#7c8cff',
    accentRgb: [124, 140, 255],
    baseWavelength: 28,
    spacingMin: 3.0,
    spacingMax: 12.0,
    spacingStep: 0.2,
    initialSpacing: 4.2,
    unlocksIndexControl: true,
    baseTargetIndex: -1.4,
    initialIndex: -0.5,
    spacingTolerance: 1.35,
    indexTolerance: 0.28,
    lockDurationSec: 6.5,
    damageRate: 5.5,
    dynamicShift: {
      periodSec: 11.0,
      wavelengthAmp: 7.0,
      indexAmp: 0.25,
    },
    conceptPopups: [
      {
        id: 'intro_dynamic_shift',
        badge: 'NEW CHALLENGE · DYNAMIC FREQUENCY SHIFTS',
        title: 'Tracking a Moving Wavelength',
        summary:
          'Real-world scanners rarely stay on one fixed frequency. This radar beam sweeps back and forth, stretching and shrinking its wavelength in real time!',
        plainLanguageTerm: 'Adaptive Metamaterial',
        plainLanguageDef:
          'An active cloak that continuously adjusts its resonator spacing and refractive index as incoming waves shift frequency.',
        howToApply:
          'Watch the live Wavelength meter and the moving emerald marker on your sliders. Glide Lattice Spacing smoothly to follow the wave until Cloak Lock reaches 100%!',
      },
    ],
    insightCard: {
      id: 'insight_adaptive',
      stageId: 3,
      waveType: 'radar',
      title: 'Adaptive & Programmable Cloaks',
      subtitle: 'Real-World Physics · Smart Lattices',
      realWorldExample:
        'Modern "metasurfaces" embed tiny voltage-controlled microchips into each hexagonal resonator so a computer can retune the cloak in microseconds.',
      scienceFact:
        'Fixed cloaks only work for a single narrow wavelength band. Active tuning lets one thin lattice adapt across many frequencies.',
      everydayConnection:
        'This same reconfigurable metasurface technology powers next-generation smart Wi-Fi antennas that focus wireless signals right to your classroom tablet.',
    },
  },
  {
    id: 4,
    name: 'Seismic Defense',
    subtitle: 'Earthquake Wave Shield · Civic Tower',
    waveType: 'seismic',
    waveLabel: 'Seismic / Earthquake',
    unit: 'm',
    coreSpriteKey: 'core_seismic',
    coreName: 'Civic Eco-Tower',
    accentHex: '#ff5a79',
    accentRgb: [255, 90, 121],
    baseWavelength: 64,
    spacingMin: 8.0,
    spacingMax: 26.0,
    spacingStep: 0.5,
    initialSpacing: 23.0,
    unlocksIndexControl: true,
    baseTargetIndex: -1.5,
    initialIndex: -0.3,
    spacingTolerance: 2.2,
    indexTolerance: 0.26,
    lockDurationSec: 7.0,
    damageRate: 7.0,
    dynamicShift: {
      periodSec: 13.0,
      wavelengthAmp: 12.0,
      indexAmp: 0.2,
    },
    conceptPopups: [
      {
        id: 'intro_seismic',
        badge: 'NEW WAVE TYPE · SEISMIC METAMATERIALS',
        title: 'Shielding Cities From Earthquake Waves',
        summary:
          'Massive seismic surface waves are rolling through the ground toward the Civic Eco-Tower! Here, your hexagonal lattice represents deep underground boreholes and resonant concrete columns.',
        plainLanguageTerm: 'Seismic Surface Wave',
        plainLanguageDef:
          'Low-frequency ground waves (tens of meters long!) that cause most building shaking during an earthquake. Deflecting them around a foundation protects everyone inside.',
        howToApply:
          'Notice the scale has jumped to meters (m)! Track the shifting seismic wavelength and keep the negative index tuned so the ground waves glide harmlessly past the tower.',
      },
    ],
    insightCard: {
      id: 'insight_seismic',
      stageId: 4,
      waveType: 'seismic',
      title: 'Earthquake Cloaks for Real Cities',
      subtitle: 'Real-World Physics · Civil Engineering',
      realWorldExample:
        'In 2012, civil engineers in France drilled a grid of 5-meter-deep boreholes in soil and proved they could deflect real seismic surface waves away from a test site!',
      scienceFact:
        'Even forests of evenly spaced trees can act as natural seismic metamaterials, vibrating in resonance to redirect ground tremors away from buildings.',
      everydayConnection:
        'Future hospitals, bridges, and clean-energy plants in earthquake zones could be ringed by buried seismic lattices to stay safe during major quakes.',
    },
  },
  {
    id: 5,
    name: 'Master Architect',
    subtitle: 'Multi-Harmonic Resonance · Final Exam',
    waveType: 'seismic',
    waveLabel: 'Multi-Band Surge',
    unit: 'm',
    coreSpriteKey: 'core_seismic',
    coreName: 'Civic Eco-Tower',
    accentHex: '#6effb8',
    accentRgb: [110, 255, 184],
    baseWavelength: 52,
    spacingMin: 6.0,
    spacingMax: 24.0,
    spacingStep: 0.4,
    initialSpacing: 7.2,
    unlocksIndexControl: true,
    baseTargetIndex: -1.6,
    initialIndex: 0.0,
    spacingTolerance: 1.9,
    indexTolerance: 0.24,
    lockDurationSec: 8.0,
    damageRate: 8.5,
    dynamicShift: {
      periodSec: 9.0,
      wavelengthAmp: 12.0,
      indexAmp: 0.35,
      secondaryPeriodSec: 4.3,
      secondaryWavelengthAmp: 4.5,
    },
    conceptPopups: [
      {
        id: 'intro_master',
        badge: 'FINAL CHALLENGE · MASTER ARCHITECT',
        title: 'Dual-Harmonic Resonance Control',
        summary:
          'This final test combines rapid multi-harmonic wavelength surges with shifting refractive index demands. Keep both Lattice Spacing and Negative Index locked in sync!',
        plainLanguageTerm: 'Transformation Optics',
        plainLanguageDef:
          'The mathematical blueprint that lets scientists design metamaterial cloaks for any wave — from microscopic light rays to giant ocean and earthquake waves.',
        howToApply:
          'Stay nimble on both controls (or use Arrow/WASD keys on desktop) to hold 85%+ wave re-emergence and earn your Master Architect Insight Card!',
      },
    ],
    insightCard: {
      id: 'insight_master',
      stageId: 5,
      waveType: 'seismic',
      title: 'The Future of Transformation Optics',
      subtitle: 'Real-World Physics · Wave Engineering',
      realWorldExample:
        'The exact same wave-bending math works across scales: nano-lattices for super-microscopes, sound shells for quiet drones, and coastal pillars that calm storm surges.',
      scienceFact:
        'Negative-index "superlenses" can focus light past the normal diffraction limit, letting scientists image tiny viruses and DNA strands directly.',
      everydayConnection:
        'Wave physics connects art, engineering, and safety — turning invisible ripples into tools that protect buildings, improve medicine, and power wireless tech.',
    },
  },
];
