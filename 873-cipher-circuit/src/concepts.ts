import type { ConceptId } from './types';

export interface ConceptDefinition {
  id: ConceptId;
  badge: string;
  title: string;
  accent: string;
  summary: string;
  realWorld: string;
  tip: string;
}

export const CONCEPTS: Record<ConceptId, ConceptDefinition> = {
  routing: {
    id: 'routing',
    badge: 'NETWORK BASICS',
    title: 'Circuit Routing & Data Packets',
    accent: '#34d399',
    summary:
      'Every message, bank transfer, or hospital record travels across the internet in small digital envelopes called packets. Rotating circuit pipes connects a source to its destination so civic data arrives safely.',
    realWorld:
      'Just like mail trucks following roads, your phone and computer send packets through routers to reach friends, banks, and schools.',
    tip: 'Click or tap any pipe tile to rotate it 90° and connect the path.',
  },
  e2ee: {
    id: 'e2ee',
    badge: 'PRIVACY SHIELD',
    title: 'Zero-Knowledge Encryption (E2EE)',
    accent: '#10b981',
    summary:
      'End-to-End Encryption scrambles a packet with math so only the sender and receiver hold the keys to read it. Even the network carrying the packet has "zero knowledge" of what is inside.',
    realWorld:
      'Private messaging apps, online banking, and medical portals use encryption so hackers on public Wi-Fi cannot read your private info.',
    tip: 'Place a Zero-Knowledge Lock (E2EE) on your pipe path to turn amber plaintext packets into emerald encrypted packets!',
  },
  warrant: {
    id: 'warrant',
    badge: 'LEGAL PROCESS',
    title: 'Targeted Legal Warrant',
    accent: '#38bdf8',
    summary:
      'A Targeted Legal Warrant is a specific, court-approved request to inspect one narrow case or metadata stream for a limited time—without breaking encryption for everyone else.',
    realWorld:
      'In real life, judges sign focused warrants for a specific account or address rather than giving police a master key to every home in the city.',
    tip: 'Place a Warrant Proxy on the requested stream to fulfill court orders safely while keeping Zero-Knowledge Encryption intact!',
  },
  backdoor: {
    id: 'backdoor',
    badge: 'SYSTEMIC RISK',
    title: 'The "Good-Guys-Only" Backdoor Myth',
    accent: '#f97316',
    summary:
      'A Universal Backdoor builds a secret master lockpick into encryption so authorities can open any packet easily. Mathematically, though, any structural lockpick can also be found and exploited by criminals!',
    realWorld:
      'Security experts warn that weak master keys in phones or banking networks eventually leak, exposing millions of innocent citizens at once.',
    tip: 'Avoid routing civic traffic through Backdoor hubs—Rogue Interceptors can crack them and trigger cascading breaches!',
  },
  interceptor: {
    id: 'interceptor',
    badge: 'THREAT ALERT',
    title: 'Rogue Interceptor',
    accent: '#fb7185',
    summary:
      'Rogue Interceptors are hostile actors who scan networks for unencrypted packets or Universal Backdoors. When they find a weakness, they steal data and spread breaches across connected pipes.',
    realWorld:
      'Data thieves and cyber-attackers constantly probe public networks and centralized databases looking for unencrypted traffic or leaked keys.',
    tip: 'Keep packets emerald (Encrypted) so Rogue Interceptors bounce off harmlessly!',
  },
  pattern_flag: {
    id: 'pattern_flag',
    badge: 'ACTIVE DEFENSE',
    title: 'Pattern Flag (Anomaly Detection)',
    accent: '#c084fc',
    summary:
      'Before a breach explodes, hostile sniffing leaves behind unusual traffic patterns—called anomalies. Dropping a Pattern Flag on a flickering tile exposes hidden interceptors early.',
    realWorld:
      'Real security teams use automated monitoring tools to spot weird spikes in network traffic and stop intruders before data is stolen.',
    tip: 'Select Pattern Flag and click/tap any violet-flickering pipe to expose and repel a sneaky interceptor!',
  },
  quarantine: {
    id: 'quarantine',
    badge: 'CONTAINMENT',
    title: 'Automatic Quarantine',
    accent: '#22d3ee',
    summary:
      'When a node turns crimson from a breach, infection can spread to neighboring pipes like dominoes. Triggering Automatic Quarantine seals off that single node so the rest of the city stays safe while it cleans itself.',
    realWorld:
      'Hospitals and banks isolate infected computers from their main network immediately so a single virus cannot shut down the whole building.',
    tip: 'Select Quarantine and click/tap any pulsing red breached tile to stop the breach from spreading!',
  },
};
