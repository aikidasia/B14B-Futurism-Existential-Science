import {
  AlgorithmId,
  AlgorithmResult,
  AssemblyPhase,
  BallotTransfer,
  CandidateId,
  RcvRound,
  Voter,
} from '../types';
import { createRng } from './electorate';

const CANDIDATES: CandidateId[] = ['A', 'B', 'C', 'D'];

function emptyCounts(): Record<CandidateId, number> {
  return { A: 0, B: 0, C: 0, D: 0 };
}

function computeElectorateMetrics(voters: Voter[], winnerId: CandidateId) {
  const n = voters.length || 1;
  let totalRegret = 0;
  let broadSupport = 0;
  let firstChoice = 0;
  let stronglyUnhappy = 0;

  for (const v of voters) {
    const bestUtil = v.utilities[v.ranking[0]];
    const winUtil = v.utilities[winnerId];
    totalRegret += Math.max(0, bestUtil - winUtil);

    if (v.ranking[0] === winnerId) firstChoice++;
    if (
      v.ranking[0] === winnerId ||
      v.ranking[1] === winnerId ||
      v.approvals.includes(winnerId)
    ) {
      broadSupport++;
    }
    if (winUtil < 40) {
      stronglyUnhappy++;
    }
  }

  const voterRegret = Math.round(totalRegret / n);
  const broadSupportPct = Math.round((broadSupport / n) * 100);
  const firstChoicePct = Math.round((firstChoice / n) * 100);
  const polarizationScore = Math.round((stronglyUnhappy / n) * 100);
  const consensusScore = Math.max(
    0,
    Math.min(100, Math.round(broadSupportPct * 0.65 + (100 - voterRegret) * 0.35))
  );

  return {
    voterRegret,
    broadSupportPct,
    firstChoicePct,
    polarizationScore,
    consensusScore,
  };
}

/** 1. First-Past-The-Post (Plurality) */
export function runFptp(voters: Voter[]): AlgorithmResult {
  const counts = emptyCounts();
  for (const v of voters) {
    counts[v.ranking[0]]++;
  }

  const winnerId = [...CANDIDATES].sort((a, b) => counts[b] - counts[a])[0];
  const metrics = computeElectorateMetrics(voters, winnerId);
  const winningMetricPct = Math.round((counts[winnerId] / voters.length) * 100);

  const takeaway =
    winningMetricPct < 50
      ? `Won with only ${winningMetricPct}%! Over ${100 - winningMetricPct}% picked someone else, leaving ${metrics.polarizationScore}% strongly unhappy.`
      : `Won an outright ${winningMetricPct}% majority of 1st-choice votes.`;

  return {
    algorithm: 'fptp',
    winnerId,
    finalCounts: counts,
    maxCount: voters.length,
    winningMetricPct,
    ...metrics,
    takeaway,
  };
}

/** 2. Ranked-Choice Voting (Instant Runoff) */
export function runRcv(voters: Voter[]): AlgorithmResult {
  let active: CandidateId[] = [...CANDIDATES];
  const rounds: RcvRound[] = [];
  let winnerId: CandidateId = 'B';

  const currentChoice = new Map<number, CandidateId>();
  for (const v of voters) {
    currentChoice.set(v.id, v.ranking[0]);
  }

  for (let r = 1; r <= CANDIDATES.length; r++) {
    const counts = emptyCounts();
    for (const v of voters) {
      const choice = currentChoice.get(v.id)!;
      counts[choice]++;
    }

    const sortedActive = [...active].sort((a, b) => counts[b] - counts[a]);
    const leader = sortedActive[0];
    const majorityReached = counts[leader] > voters.length / 2 || active.length === 1;

    if (majorityReached) {
      winnerId = leader;
      rounds.push({
        roundNumber: r,
        counts,
        activeCandidates: [...active],
        eliminated: null,
        transfers: [],
        leader,
        majorityReached: true,
      });
      break;
    }

    // Eliminate lowest active candidate
    const eliminated = sortedActive[sortedActive.length - 1];
    const nextActive = active.filter((c) => c !== eliminated);
    const transfers: BallotTransfer[] = [];

    for (const v of voters) {
      if (currentChoice.get(v.id) === eliminated) {
        const nextChoice = v.ranking.find((c) => nextActive.includes(c));
        if (nextChoice) {
          transfers.push({ voterId: v.id, from: eliminated, to: nextChoice });
          currentChoice.set(v.id, nextChoice);
        }
      }
    }

    rounds.push({
      roundNumber: r,
      counts,
      activeCandidates: [...active],
      eliminated,
      transfers,
      leader,
      majorityReached: false,
    });

    active = nextActive;
  }

  const finalRound = rounds[rounds.length - 1];
  const metrics = computeElectorateMetrics(voters, winnerId);
  const winningMetricPct = Math.round(
    (finalRound.counts[winnerId] / voters.length) * 100
  );

  const takeaway =
    rounds.length > 1
      ? `After ${rounds.length} runoff rounds, backup choices lifted the winner to ${winningMetricPct}% majority and cut regret to ${metrics.voterRegret}%.`
      : `Won on the first round with ${winningMetricPct}% majority support.`;

  return {
    algorithm: 'rcv',
    winnerId,
    finalCounts: finalRound.counts,
    maxCount: voters.length,
    winningMetricPct,
    ...metrics,
    takeaway,
    rcvRounds: rounds,
  };
}

/** 3. Approval Voting */
export function runApproval(voters: Voter[]): AlgorithmResult {
  const counts = emptyCounts();
  for (const v of voters) {
    for (const cand of v.approvals) {
      counts[cand]++;
    }
  }

  const winnerId = [...CANDIDATES].sort((a, b) => counts[b] - counts[a])[0];
  const metrics = computeElectorateMetrics(voters, winnerId);
  const winningMetricPct = Math.round((counts[winnerId] / voters.length) * 100);

  const takeaway = `Approved by ${winningMetricPct}% of all voters! Letting neighbors check multiple good options eliminated the Spoiler Effect.`;

  return {
    algorithm: 'approval',
    winnerId,
    finalCounts: counts,
    maxCount: voters.length,
    winningMetricPct,
    ...metrics,
    takeaway,
  };
}

/** 4. Citizen Assembly (Stratified Sortition + 3-Phase Deliberation) */
export function runCitizenAssembly(
  voters: Voter[],
  seed: number
): AlgorithmResult {
  const rng = createRng(seed + 907);
  const assemblySize = 15;

  // Stratified random sample proportional to each cluster so the mini-public reflects the whole town
  const byCluster: Record<Voter['cluster'], Voter[]> = {
    extreme: [],
    consensus: [],
    quiet: [],
    family: [],
  };
  for (const v of voters) {
    byCluster[v.cluster].push(v);
  }

  const selected: Voter[] = [];
  const clusterKeys: Voter['cluster'][] = [
    'extreme',
    'consensus',
    'quiet',
    'family',
  ];

  // Pick proportional quota per cluster
  for (const ck of clusterKeys) {
    const pool = [...byCluster[ck]];
    const quota = Math.max(
      1,
      Math.round((pool.length / voters.length) * assemblySize)
    );
    for (let i = 0; i < quota && pool.length > 0 && selected.length < assemblySize; i++) {
      const idx = Math.floor(rng() * pool.length);
      selected.push(pool.splice(idx, 1)[0]);
    }
  }
  // Fill or trim to exact assemblySize
  const remainingPool = voters.filter((v) => !selected.includes(v));
  while (selected.length < assemblySize && remainingPool.length > 0) {
    const idx = Math.floor(rng() * remainingPool.length);
    selected.push(remainingPool.splice(idx, 1)[0]);
  }
  if (selected.length > assemblySize) {
    selected.length = assemblySize;
  }

  // Phase 1: Initial 1st choices of the 15 randomly drawn citizens
  const phase1Choices: Record<number, CandidateId> = {};
  const phase1Counts = emptyCounts();
  for (const v of selected) {
    phase1Choices[v.id] = v.ranking[0];
    phase1Counts[v.ranking[0]]++;
  }

  // Compute group-wide average utility for each candidate among the 15 members
  const avgUtil = emptyCounts();
  for (const c of CANDIDATES) {
    avgUtil[c] =
      selected.reduce((acc, v) => acc + v.utilities[c], 0) / selected.length;
  }
  const bridgeCandidate = [...CANDIDATES].sort(
    (a, b) => avgUtil[b] - avgUtil[a]
  )[0];

  // Phase 2: Listening & Trade-offs — members weight neighbors' needs (40% group utility, 60% personal)
  const phase2Choices: Record<number, CandidateId> = {};
  const phase2Counts = emptyCounts();
  for (const v of selected) {
    const blended = [...CANDIDATES].sort(
      (a, b) =>
        v.utilities[b] * 0.6 +
        avgUtil[b] * 0.4 -
        (v.utilities[a] * 0.6 + avgUtil[a] * 0.4)
    );
    phase2Choices[v.id] = blended[0];
    phase2Counts[blended[0]]++;
  }

  // Phase 3: Consensus Recommendation — supermajority convergence (30% personal, 70% shared good)
  const phase3Choices: Record<number, CandidateId> = {};
  const phase3Counts = emptyCounts();
  for (const v of selected) {
    const blended = [...CANDIDATES].sort(
      (a, b) =>
        v.utilities[b] * 0.32 +
        avgUtil[b] * 0.68 -
        (v.utilities[a] * 0.32 + avgUtil[a] * 0.68)
    );
    // Keep 1-2 staunch holdouts if their personal utility for bridge is very low, for realism
    const pick =
      v.utilities[bridgeCandidate] < 36 && rng() < 0.45
        ? v.ranking[0]
        : blended[0];
    phase3Choices[v.id] = pick;
    phase3Counts[pick]++;
  }

  const phases: AssemblyPhase[] = [
    {
      phaseNumber: 1,
      title: '1. Random Draw (Sortition)',
      description:
        '15 everyday neighbors are randomly selected to mirror the whole town.',
      memberChoices: phase1Choices,
      counts: phase1Counts,
    },
    {
      phaseNumber: 2,
      title: '2. Listening & Trade-offs',
      description:
        'Citizens hear each other’s needs and notice which plans work for everyone.',
      memberChoices: phase2Choices,
      counts: phase2Counts,
    },
    {
      phaseNumber: 3,
      title: '3. Shared Consensus',
      description:
        'The mini-public recommends a high-trust solution with supermajority support.',
      memberChoices: phase3Choices,
      counts: phase3Counts,
    },
  ];

  const winnerId = [...CANDIDATES].sort(
    (a, b) => phase3Counts[b] - phase3Counts[a]
  )[0];
  const metrics = computeElectorateMetrics(voters, winnerId);
  const winningMetricPct = Math.round(
    (phase3Counts[winnerId] / assemblySize) * 100
  );

  const takeaway = `${phase3Counts[winnerId]} of ${assemblySize} randomly drawn citizens (${winningMetricPct}%) converged on a consensus plan after listening together!`;

  return {
    algorithm: 'assembly',
    winnerId,
    finalCounts: phase3Counts,
    maxCount: assemblySize,
    winningMetricPct,
    ...metrics,
    takeaway,
    assemblyMemberIds: selected.map((v) => v.id),
    assemblyPhases: phases,
  };
}

export function runAlgorithm(
  algorithm: AlgorithmId,
  voters: Voter[],
  seed: number
): AlgorithmResult {
  switch (algorithm) {
    case 'fptp':
      return runFptp(voters);
    case 'rcv':
      return runRcv(voters);
    case 'approval':
      return runApproval(voters);
    case 'assembly':
      return runCitizenAssembly(voters, seed);
  }
}
