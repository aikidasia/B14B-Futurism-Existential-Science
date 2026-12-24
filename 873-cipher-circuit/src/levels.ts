import type { LevelConfig, TutorialStep } from './types';

export const LEVEL_1_TUTORIAL: TutorialStep[] = [
  {
    id: 'rotate_first',
    title: 'Step 1 of 3 — Connect the Circuit',
    instruction: 'Click the highlighted vertical pipe to rotate it 90° and open the path.',
    touchInstruction: 'Tap the highlighted vertical pipe to rotate it 90° and open the path.',
    highlightTile: { x: 2, y: 2 },
    highlightTool: 'rotate',
  },
  {
    id: 'place_e2ee',
    title: 'Step 2 of 3 — Add Zero-Knowledge Encryption',
    instruction: 'Select "E2EE Lock" below, then click the highlighted pipe to encrypt civic messages.',
    touchInstruction: 'Tap "E2EE Lock" below, then tap the highlighted pipe to encrypt civic messages.',
    highlightTile: { x: 3, y: 2 },
    highlightTool: 'e2ee',
  },
  {
    id: 'rotate_corner',
    title: 'Step 3 of 3 — Finish the Route',
    instruction: 'Select "Rotate" and click the bottom corner pipe to guide emerald packets to the Community Hub!',
    touchInstruction: 'Tap "Rotate" and tap the bottom corner pipe to guide emerald packets to the Community Hub!',
    highlightTile: { x: 4, y: 3 },
    highlightTool: 'rotate',
  },
];

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'First Cipher',
    subtitle: 'Basic Routing & Zero-Knowledge Encryption',
    briefing:
      'Connect Civic Chat to the Community Hub and add a Zero-Knowledge Lock so messages travel in encrypted emerald packets.',
    cols: 7,
    rows: 5,
    targetDeliveries: 6,
    targetWarrants: 0,
    spawnInterval: 2.0,
    interceptorInterval: 0,
    warrantInterval: 0,
    availableTools: ['rotate', 'pipe_straight', 'pipe_corner', 'e2ee'],
    initialConcepts: ['routing'],
    hasTutorial: true,
    presets: [
      { x: 0, y: 2, kind: 'source', rotation: 1, locked: true, stream: 'chat', label: 'Civic Chat' },
      { x: 1, y: 2, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 2, y: 2, kind: 'pipe', shape: 'straight', rotation: 1 }, // Needs 1 rotate
      { x: 3, y: 2, kind: 'pipe', shape: 'straight', rotation: 0 }, // Place E2EE here
      { x: 4, y: 2, kind: 'pipe', shape: 'corner', rotation: 1 }, // S-W
      { x: 4, y: 3, kind: 'pipe', shape: 'corner', rotation: 2 }, // W-N -> needs 1 rotate to N-E (rot 3)
      { x: 5, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 6, y: 3, kind: 'dest', rotation: 3, locked: true, stream: 'chat', label: 'Community Hub' },
      { x: 2, y: 0, kind: 'blocked', locked: true },
      { x: 5, y: 1, kind: 'blocked', locked: true },
    ],
  },
  {
    id: 2,
    name: 'The Backdoor Temptation',
    subtitle: 'Targeted Legal Warrants vs. Universal Backdoors',
    briefing:
      'A Universal Backdoor hub is wired in the center—it clears warrants fast, but Rogue Interceptors can exploit it! Route streams through E2EE Locks and a Targeted Warrant Proxy instead.',
    cols: 8,
    rows: 5,
    targetDeliveries: 10,
    targetWarrants: 2,
    spawnInterval: 2.2,
    interceptorInterval: 11.0,
    warrantInterval: 11.5,
    availableTools: ['rotate', 'pipe_straight', 'pipe_corner', 'pipe_tee', 'e2ee', 'warrant', 'backdoor', 'quarantine'],
    initialConcepts: ['warrant', 'backdoor'],
    presets: [
      { x: 0, y: 1, kind: 'source', rotation: 1, locked: true, stream: 'chat', label: 'Citizen Chat' },
      { x: 7, y: 1, kind: 'dest', rotation: 3, locked: true, stream: 'chat', label: 'Public Forum' },
      { x: 0, y: 3, kind: 'source', rotation: 1, locked: true, stream: 'bank', label: 'City Bank' },
      { x: 7, y: 3, kind: 'dest', rotation: 3, locked: true, stream: 'bank', label: 'Civic Vault' },

      // Top stream partially wired
      { x: 1, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 2, y: 1, kind: 'pipe', shape: 'straight', rotation: 1 },
      { x: 3, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 4, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 5, y: 1, kind: 'pipe', shape: 'straight', rotation: 1 },
      { x: 6, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },

      // Tempting Universal Backdoor hub in center
      { x: 3, y: 2, kind: 'backdoor', shape: 'cross', rotation: 0, label: 'Backdoor Hub' },

      // Bottom stream routed up toward backdoor unless player redirects!
      { x: 1, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 2, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 3, y: 3, kind: 'pipe', shape: 'tee', rotation: 2 },
      { x: 4, y: 3, kind: 'pipe', shape: 'straight', rotation: 1 },
      { x: 5, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 6, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
    ],
  },
  {
    id: 3,
    name: 'Breach Containment',
    subtitle: 'Rogue Interceptors, Pattern Flags & Automatic Quarantine',
    briefing:
      'Hostile interceptors are sniffing unencrypted banking and medical pipes! Use Pattern Flags to expose anomalies, Quarantine breached nodes, and upgrade routes with Zero-Knowledge Encryption.',
    cols: 8,
    rows: 5,
    targetDeliveries: 12,
    targetWarrants: 2,
    spawnInterval: 2.0,
    interceptorInterval: 8.5,
    warrantInterval: 13.0,
    availableTools: ['rotate', 'pipe_straight', 'pipe_corner', 'pipe_tee', 'e2ee', 'warrant', 'flag', 'quarantine'],
    initialConcepts: ['interceptor', 'pattern_flag'],
    presets: [
      { x: 0, y: 1, kind: 'source', rotation: 1, locked: true, stream: 'bank', label: 'City Bank' },
      { x: 7, y: 1, kind: 'dest', rotation: 3, locked: true, stream: 'bank', label: 'Reserve Vault' },
      { x: 0, y: 3, kind: 'source', rotation: 1, locked: true, stream: 'medical', label: 'Metro Clinic' },
      { x: 7, y: 3, kind: 'dest', rotation: 3, locked: true, stream: 'medical', label: 'Hospital DB' },

      // Existing unencrypted network with a legacy backdoor
      { x: 1, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 2, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 3, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 4, y: 1, kind: 'pipe', shape: 'tee', rotation: 0 },
      { x: 5, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 6, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },

      { x: 4, y: 2, kind: 'backdoor', shape: 'cross', rotation: 0, label: 'Legacy DB' },

      { x: 1, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 2, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 3, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 4, y: 3, kind: 'pipe', shape: 'tee', rotation: 2 },
      { x: 5, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 6, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },

      { x: 2, y: 2, kind: 'blocked', locked: true },
      { x: 6, y: 2, kind: 'blocked', locked: true },
    ],
  },
  {
    id: 4,
    name: 'Civic Network Architect',
    subtitle: 'Full Civic Network Defense',
    briefing:
      'Protect all three civic streams—Messages, Banking, and Medical Records—simultaneously! Balance Zero-Knowledge Encryption, Targeted Warrants, Pattern Flags, and Automatic Quarantines.',
    cols: 9,
    rows: 6,
    targetDeliveries: 16,
    targetWarrants: 3,
    spawnInterval: 2.3,
    interceptorInterval: 8.0,
    warrantInterval: 12.0,
    availableTools: ['rotate', 'pipe_straight', 'pipe_corner', 'pipe_tee', 'e2ee', 'warrant', 'flag', 'quarantine'],
    initialConcepts: [],
    presets: [
      { x: 0, y: 1, kind: 'source', rotation: 1, locked: true, stream: 'chat', label: 'Civic Chat' },
      { x: 8, y: 1, kind: 'dest', rotation: 3, locked: true, stream: 'chat', label: 'Public Hub' },

      { x: 0, y: 3, kind: 'source', rotation: 1, locked: true, stream: 'bank', label: 'City Bank' },
      { x: 8, y: 3, kind: 'dest', rotation: 3, locked: true, stream: 'bank', label: 'Reserve Vault' },

      { x: 0, y: 5, kind: 'source', rotation: 1, locked: true, stream: 'medical', label: 'Metro Clinic' },
      { x: 8, y: 5, kind: 'dest', rotation: 3, locked: true, stream: 'medical', label: 'Hospital DB' },

      // Pre-laid starter segments
      { x: 1, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 2, y: 1, kind: 'pipe', shape: 'straight', rotation: 1 },
      { x: 3, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 4, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 5, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 6, y: 1, kind: 'pipe', shape: 'straight', rotation: 1 },
      { x: 7, y: 1, kind: 'pipe', shape: 'straight', rotation: 0 },

      { x: 1, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 2, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 3, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 4, y: 3, kind: 'backdoor', shape: 'cross', rotation: 0, label: 'Legacy Hub' },
      { x: 5, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 6, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 7, y: 3, kind: 'pipe', shape: 'straight', rotation: 0 },

      { x: 1, y: 5, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 2, y: 5, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 3, y: 5, kind: 'pipe', shape: 'straight', rotation: 1 },
      { x: 4, y: 5, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 5, y: 5, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 6, y: 5, kind: 'pipe', shape: 'straight', rotation: 0 },
      { x: 7, y: 5, kind: 'pipe', shape: 'straight', rotation: 0 },

      { x: 3, y: 2, kind: 'blocked', locked: true },
      { x: 5, y: 4, kind: 'blocked', locked: true },
    ],
  },
];
