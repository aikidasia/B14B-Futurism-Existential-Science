import type { ConceptEntry } from '../types';

export const CONCEPTS: Record<string, ConceptEntry> = {
  critical_temp: {
    id: 'critical_temp',
    title: 'Critical Temperature (Tc)',
    plainSummary:
      'Every real superconductor has a tipping point called its Critical Temperature (Tc). Above Tc, tiny vibrating atoms bump into moving electrons, creating electrical resistance and wasted heat. Below Tc, electrons team up into smooth "Cooper Pairs" and glide with literally 0.000 Ohms of resistance!',
    realWorldConnection:
      'Real-World Link: Liquid Nitrogen (77 K, about -196°C) is as cheap as milk, while Liquid Helium (4 K) is rare and expensive. Finding superconductors with a higher Tc makes zero-loss power grids affordable!',
  },
  meissner: {
    id: 'meissner',
    title: 'The Meissner Effect & Maglev',
    plainSummary:
      'When a superconductor drops below Tc inside a magnetic field, it actively pushes magnetic field lines out of its interior! That magnetic push—called the Meissner Effect—creates a frictionless cushion that locks a Maglev carriage floating in mid-air.',
    realWorldConnection:
      'Real-World Link: Superconducting Maglev trains in Japan float above their guideways with zero wheel friction, gliding quietly at over 500 km/h (310 mph)!',
  },
  quench: {
    id: 'quench',
    title: 'Thermal Overload (Quench!)',
    plainSummary:
      'If a superconductor gets too warm (above Tc), faces too strong a magnetic field (above Hc), or cools so violently that thermal stability crashes, it suddenly snaps back to normal resistance. All that stored magnetic energy flashes into heat—a "Quench!"',
    realWorldConnection:
      'Real-World Link: Hospital MRI machines and fusion magnets have dedicated quench-protection vents and steady cooling rates so a sudden warm spot never damages the coils.',
  },
  skepticism: {
    id: 'skepticism',
    title: 'Scientific Replication & Hype',
    plainSummary:
      'Big headlines sometimes claim a "room-temperature superconductor" has been discovered—which would change the world overnight! Before celebrating, physicists run a strict Replication Checklist: does resistance truly drop to 0.000 Ω, and does the sample show full Meissner levitation? Partial magnetic tilting is NOT enough.',
    realWorldConnection:
      'Real-World Link: Independent labs around the world test viral claims step by step. Debunking a false claim is a huge win for science—it keeps research focused on real breakthroughs!',
  },
  peer_review: {
    id: 'peer_review',
    title: 'Peer Review & Journal Publication',
    plainSummary:
      'Once you replicate experiments cleanly, other scientists review your measurements and methods. Publishing peer-reviewed findings proves your lab can be trusted—unlocking funding for stronger MRI-Grade and Fusion-Grade magnetic rigs!',
    realWorldConnection:
      'Real-World Link: Peer review is how modern physics builds reliable knowledge—every Nobel-winning superconductor discovery passed independent replication first.',
  },
  coolants: {
    id: 'coolants',
    title: 'Liquid Nitrogen vs. Liquid Helium',
    plainSummary:
      'Liquid Nitrogen (LN₂) chills samples down to 77 Kelvin—cold enough for ceramic superconductors like YBCO. Metallic alloys like Niobium-Titanium need Liquid Helium (LHe), which reaches an ultra-frigid 4 Kelvin (just 4 degrees above absolute zero!).',
    realWorldConnection:
      'Real-World Link: Cooling cost is the biggest hurdle to zero-loss power lines. Engineers pick the warmest coolant that still keeps their wire safely below Tc.',
  },
};

export const CONCEPT_LIST: ConceptEntry[] = Object.values(CONCEPTS);
