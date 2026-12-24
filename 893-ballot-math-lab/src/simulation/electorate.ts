import { CandidateId, ElectorateParams, Voter } from '../types';

/** Mulberry32 deterministic PRNG so electorate experiments are reproducible */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CANDIDATES: CandidateId[] = ['A', 'B', 'C', 'D'];

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Generates 100 voters with realistic, transparent preference profiles.
 * - Candidate A: Passionate divisive extreme (~28-36% 1st choice, hated by others)
 * - Candidate B: Broad consensus bridge (strong 1st or 2nd choice for ~70-85%)
 * - Candidate C: Quiet/niche favorite (loves C, likes B 2nd, dislikes A)
 * - Candidate D: Friendly spoiler (loves D, likes B 2nd, dislikes A)
 *
 * `spoilerSplit` (0..100) controls how much moderate voters split across B, C, D.
 * `polarization` (0..100) controls how sharply polarized voters score A vs B/C/D.
 */
export function generateElectorate(params: ElectorateParams): Voter[] {
  const rng = createRng(params.seed);
  const split = clamp(params.spoilerSplit, 0, 100) / 100;
  const polar = clamp(params.polarization, 0, 100) / 100;

  // Cluster sizes summing to 100:
  // When spoilerSplit is high (~0.78), A gets ~34, B gets ~24, C gets ~21, D gets ~21 -> A wins FPTP!
  // When spoilerSplit is low (~0.15), B consolidates ~44, A gets ~32, C gets ~12, D gets ~12 -> B wins even FPTP!
  const extremeCount = Math.round(28 + polar * 8); // 28..36
  const remaining = 100 - extremeCount;
  const consensusShare = 0.66 - split * 0.38; // 0.66 down to 0.28
  const consensusCount = Math.max(14, Math.round(remaining * consensusShare));
  const rest = remaining - consensusCount;
  const quietCount = Math.floor(rest / 2);
  const familyCount = rest - quietCount;

  const clusters: Array<{
    type: Voter['cluster'];
    count: number;
    cx: number;
    cy: number;
  }> = [
    { type: 'extreme', count: extremeCount, cx: 0.19, cy: 0.5 },
    { type: 'consensus', count: consensusCount, cx: 0.45, cy: 0.48 },
    { type: 'quiet', count: quietCount, cx: 0.71, cy: 0.31 },
    { type: 'family', count: familyCount, cx: 0.72, cy: 0.7 },
  ];

  const voters: Voter[] = [];
  let id = 1;

  for (const c of clusters) {
    // Arrange voters in a neat organic grid inside their cluster region
    const cols = Math.max(3, Math.ceil(Math.sqrt(c.count * 1.25)));
    const rows = Math.ceil(c.count / cols);

    for (let i = 0; i < c.count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const jitterX = (rng() - 0.5) * 0.018;
      const jitterY = (rng() - 0.5) * 0.024;
      const spanX = c.type === 'extreme' ? 0.22 : 0.21;
      const spanY = c.type === 'quiet' || c.type === 'family' ? 0.27 : 0.56;

      const normCol = cols > 1 ? col / (cols - 1) - 0.5 : 0;
      const normRow = rows > 1 ? row / (rows - 1) - 0.5 : 0;

      const homeX = clamp(c.cx + normCol * spanX + jitterX, 0.06, 0.94);
      const homeY = clamp(c.cy + normRow * spanY + jitterY, 0.12, 0.88);

      const utilities = buildUtilities(c.type, polar, rng);
      const ranking = [...CANDIDATES].sort(
        (x, y) => utilities[y] - utilities[x]
      ) as [CandidateId, CandidateId, CandidateId, CandidateId];

      const approvals = CANDIDATES.filter((cand) => utilities[cand] >= 55);
      // Ensure every voter approves at least their 1st choice
      if (approvals.length === 0) {
        approvals.push(ranking[0]);
      }

      voters.push({
        id: id++,
        cluster: c.type,
        homeX,
        homeY,
        utilities,
        ranking,
        approvals,
      });
    }
  }

  return voters;
}

function buildUtilities(
  cluster: Voter['cluster'],
  polar: number,
  rng: () => number
): Record<CandidateId, number> {
  const n = () => (rng() - 0.5) * 14;
  // Base utilities by cluster:
  // Higher polarization lowers cross-camp scores for A while keeping B as the warm bridge.
  if (cluster === 'extreme') {
    return {
      A: clamp(Math.round(92 + n() * 0.5), 78, 100),
      B: clamp(Math.round(56 - polar * 22 + n() * 1.4), 18, 74),
      C: clamp(Math.round(28 - polar * 14 + n()), 4, 48),
      D: clamp(Math.round(38 - polar * 12 + n()), 8, 56),
    };
  }
  if (cluster === 'consensus') {
    return {
      A: clamp(Math.round(26 - polar * 18 + n()), 2, 46),
      B: clamp(Math.round(92 + n() * 0.5), 80, 100),
      C: clamp(Math.round(67 + n()), 48, 82),
      D: clamp(Math.round(68 + n()), 48, 82),
    };
  }
  if (cluster === 'quiet') {
    return {
      A: clamp(Math.round(18 - polar * 14 + n()), 0, 36),
      B: clamp(Math.round(75 + n() * 0.7), 60, 86),
      C: clamp(Math.round(93 + n() * 0.4), 84, 100),
      D: clamp(Math.round(52 + n()), 32, 70),
    };
  }
  // family / spoiler cluster
  return {
    A: clamp(Math.round(24 - polar * 16 + n()), 2, 42),
    B: clamp(Math.round(76 + n() * 0.7), 61, 86),
    C: clamp(Math.round(54 + n()), 34, 72),
    D: clamp(Math.round(93 + n() * 0.4), 84, 100),
  };
}
