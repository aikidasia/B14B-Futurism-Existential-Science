import {
  BudgetBreakdown,
  CityMetrics,
  ConceptPopup,
  PolicyConfig,
  PolicyReport,
  ReferendumEvent,
  SimulationState
} from './types';
import { CONCEPT_POPUPS } from './glossary';

export const INITIAL_POLICY: PolicyConfig = {
  ubiMonthly: 500,
  carbonRate: 30,
  lvtRate: 30,
  vatRate: 8
};

export const INITIAL_METRICS: CityMetrics = {
  povertyRate: 18.0,
  inflation: 2.2,
  housingRent: 1350,
  startups: 42,
  publicHealth: 64,
  annualBalance: 3.5,
  treasury: 18.0,
  voterApproval: 64,
  greenSpaces: 1
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

export function createInitialState(withTutorial = true): SimulationState {
  const policy = { ...INITIAL_POLICY };
  const metrics = { ...INITIAL_METRICS };
  const initialHeadline = 'Year 1: City Council launches the 10-Year Prosperity Pilot UBI experiment.';
  return {
    screen: 'title',
    year: 1,
    maxYears: 10,
    policy,
    metrics,
    previousMetrics: { ...metrics },
    history: [
      {
        year: 1,
        policy: { ...policy },
        metrics: { ...metrics },
        headline: initialHeadline
      }
    ],
    headline: initialHeadline,
    activeReferendum: null,
    pendingConcept: null,
    seenConcepts: [],
    tutorialActive: withTutorial,
    tutorialStep: 0,
    referendumsPassed: 0,
    ubiCap: null,
    report: null
  };
}

export function calculateBudget(policy: PolicyConfig, metrics: CityMetrics): BudgetBreakdown {
  const baseRevenue = round1(11.5 + metrics.startups * 0.16);
  // Carbon revenue tapers slightly above 75% as industry decarbonizes
  const effectiveCarbon = policy.carbonRate <= 75
    ? policy.carbonRate
    : 75 + (policy.carbonRate - 75) * 0.65;
  const carbonRevenue = round1(effectiveCarbon * 0.24);
  const lvtRevenue = round1(policy.lvtRate * 0.30);
  const consumptionMultiplier = 1 + (metrics.startups - 40) * 0.004 + (policy.ubiMonthly / 1500) * 0.12;
  const vatRevenue = round1(policy.vatRate * 2.15 * Math.max(0.85, consumptionMultiplier));

  const totalRevenue = round1(baseRevenue + carbonRevenue + lvtRevenue + vatRevenue);
  const baseServicesCost = 15.5;
  const ubiCost = round1((policy.ubiMonthly / 100) * 5.8);
  const debtService = metrics.treasury < 0 ? round1(Math.abs(metrics.treasury) * 0.08) : 0;
  const totalExpenses = round1(baseServicesCost + ubiCost + debtService);
  const projectedBalance = round1(totalRevenue - totalExpenses);

  return {
    baseRevenue,
    carbonRevenue,
    lvtRevenue,
    vatRevenue,
    totalRevenue,
    baseServicesCost,
    ubiCost,
    debtService,
    totalExpenses,
    projectedBalance
  };
}

function buildReferendum(state: SimulationState): ReferendumEvent {
  const approval = Math.round(state.metrics.voterApproval);
  const passedMandate = approval >= 60;

  if (passedMandate) {
    return {
      year: state.year,
      passedMandate: true,
      approvalAtVote: approval,
      title: `Year ${state.year} Voter Referendum — Mandate Approved!`,
      summary: `With ${approval}% public approval, voters enthusiastically endorsed your municipal UBI pilot! Choose how to invest your Civic Confidence Bonus:`,
      options: [
        {
          id: 'green_grant',
          title: 'Civic Green-Space Bond',
          description: 'Use public enthusiasm to build a new neighborhood park and boost community health immediately.',
          impactLabel: '+1 Green Space • +5 Health • +4 Approval',
          apply: (s) => {
            s.metrics.greenSpaces = Math.min(5, s.metrics.greenSpaces + 1);
            s.metrics.publicHealth = clamp(round1(s.metrics.publicHealth + 5), 0, 100);
            s.metrics.voterApproval = clamp(round1(s.metrics.voterApproval + 4), 0, 100);
            return `Year ${s.year} Referendum passed! Voters funded a brand-new Green Space park.`;
          }
        },
        {
          id: 'startup_grant',
          title: 'Main-Street Incubator Grant',
          description: 'Offer low-cost storefront leases to local entrepreneurs, expanding supply and calming prices.',
          impactLabel: '+12 Startups • -0.6% Inflation • +$4M Treasury',
          apply: (s) => {
            s.metrics.startups = clamp(Math.round(s.metrics.startups + 12), 10, 200);
            s.metrics.inflation = clamp(round1(s.metrics.inflation - 0.6), 0.5, 14);
            s.metrics.treasury = round1(s.metrics.treasury + 4);
            return `Year ${s.year} Referendum passed! Main-Street Incubator sparked 12 new startups.`;
          }
        }
      ]
    };
  }

  // Low approval (< 60%) forces a tax increment compromise!
  return {
    year: state.year,
    passedMandate: false,
    approvalAtVote: approval,
    title: `Year ${state.year} Voter Referendum — Compromise Required`,
    summary: `Voter Approval is ${approval}% (below the 60% mandate threshold). Residents are worried about costs and taxes. Negotiate a budget compromise to keep the pilot on track:`,
    options: [
      {
        id: 'vat_trim_cap',
        title: 'Tax Relief & UBI Cap Compromise',
        description: 'Cut VAT by 3% to ease grocery prices and accept a temporary $1,100/mo UBI ceiling to win back swing voters.',
        impactLabel: '-3% VAT • UBI Cap $1,100 • +9 Approval • -0.7% Inflation',
        apply: (s) => {
          s.policy.vatRate = Math.max(0, s.policy.vatRate - 3);
          s.ubiCap = 1100;
          if (s.policy.ubiMonthly > 1100) s.policy.ubiMonthly = 1100;
          s.metrics.voterApproval = clamp(round1(s.metrics.voterApproval + 9), 0, 100);
          s.metrics.inflation = clamp(round1(s.metrics.inflation - 0.7), 0.5, 14);
          return `Compromise passed: VAT trimmed by 3% and UBI capped at $1,100/mo to restore voter trust.`;
        }
      },
      {
        id: 'lvt_rent_pact',
        title: 'Fair Housing Land-Tax Pact',
        description: 'Raise Land-Value Tax by +10% and pass an anti-speculation pledge, lowering rents and steadying the budget.',
        impactLabel: '+10% LVT • -$90/mo Rent • +7 Approval',
        apply: (s) => {
          s.policy.lvtRate = Math.min(100, s.policy.lvtRate + 10);
          s.metrics.housingRent = clamp(Math.round(s.metrics.housingRent - 90), 900, 2400);
          s.metrics.voterApproval = clamp(round1(s.metrics.voterApproval + 7), 0, 100);
          return `Compromise passed: +10% LVT Fair Housing Pact brought apartment rents down!`;
        }
      },
      {
        id: 'push_through',
        title: 'Push Budget Through Unchanged',
        description: 'Refuse tax concessions and force an emergency council vote. Preserves full policy control, but triggers civic backlash.',
        impactLabel: 'No Policy Caps • -10 Approval • -$6M Emergency Cost',
        apply: (s) => {
          s.metrics.voterApproval = clamp(round1(s.metrics.voterApproval - 10), 0, 100);
          s.metrics.treasury = round1(s.metrics.treasury - 6);
          return `Emergency vote forced through—full policy control kept, but approval dropped sharply.`;
        }
      }
    ]
  };
}

export function computeFinalReport(state: SimulationState): PolicyReport {
  const m = state.metrics;
  const povertyDrop = round1(INITIAL_METRICS.povertyRate - m.povertyRate);
  const avgInflation = round1(
    state.history.reduce((acc, h) => acc + h.metrics.inflation, 0) / Math.max(1, state.history.length)
  );
  const startupGrowth = Math.round(m.startups - INITIAL_METRICS.startups);

  // Score components (0 - 100)
  const povertyScore = clamp((18 - m.povertyRate) * 2.1, 0, 30); // up to 30 pts
  const inflationPenalty = Math.max(0, Math.abs(avgInflation - 2.5) - 0.8) * 4.5;
  const inflationScore = clamp(20 - inflationPenalty, 0, 20); // up to 20 pts
  const healthScore = clamp((m.publicHealth - 45) * 0.4, 0, 18); // up to 18 pts
  const startupScore = clamp((m.startups - 35) * 0.22, 0, 14); // up to 14 pts
  const fiscalScore = m.treasury >= 0
    ? clamp(10 + Math.min(8, m.treasury * 0.25), 0, 18)
    : clamp(10 + m.treasury * 0.3, 0, 10); // up to 18 pts

  const totalScore = Math.round(clamp(povertyScore + inflationScore + healthScore + startupScore + fiscalScore, 15, 100));

  let grade = 'C';
  if (totalScore >= 92) grade = 'A+';
  else if (totalScore >= 85) grade = 'A';
  else if (totalScore >= 78) grade = 'B+';
  else if (totalScore >= 70) grade = 'B';
  else if (totalScore >= 60) grade = 'C+';
  else if (totalScore >= 50) grade = 'C';
  else grade = 'D';

  let archetype = 'Balanced Prosperity Architect';
  let summary = 'Your city found a thoughtful balance between lifting families out of poverty and keeping everyday prices steady.';

  if (m.greenSpaces >= 4 && m.publicHealth >= 78 && m.povertyRate <= 7.5) {
    archetype = 'Green Civic Pioneer';
    summary = 'Outstanding! By pairing a strong UBI floor with clean carbon dividends and fiscal surpluses, you built a thriving, lush city.';
  } else if (m.povertyRate <= 6.0 && avgInflation <= 3.6 && m.treasury >= 0) {
    archetype = 'Golden-Standard Economist';
    summary = 'Textbook municipal leadership! Extreme poverty plunged while inflation stayed calm and the city treasury remained solvent.';
  } else if (avgInflation > 5.0) {
    archetype = 'High-Velocity Spender';
    summary = 'Residents loved the generous cash floor, but rapid price inflation ate into family purchasing power. Try pairing UBI with LVT and lower VAT!';
  } else if (m.treasury < -10) {
    archetype = 'Deficit-Driven Reformer';
    summary = 'Your policies helped residents in the short term, but persistent budget deficits left the next council with heavy municipal debt.';
  } else if (m.startups >= 85) {
    archetype = 'Main-Street Catalyst';
    summary = 'Local entrepreneurship exploded under your watch, proving that a reliable cash floor can energize neighborhood small businesses!';
  }

  return {
    score: totalScore,
    grade,
    archetype,
    summary,
    povertyDrop,
    avgInflation,
    startupGrowth,
    finalHealth: Math.round(m.publicHealth),
    finalTreasury: round1(m.treasury),
    greenSpaces: m.greenSpaces,
    referendumsPassed: state.referendumsPassed
  };
}

export interface AdvanceResult {
  unlockedGreenSpace: boolean;
  triggeredReferendum: boolean;
  triggeredConcept: ConceptPopup | null;
  completedExperiment: boolean;
}

export function advanceSimulationYear(state: SimulationState): AdvanceResult {
  if (state.screen !== 'playing' || state.activeReferendum) {
    return {
      unlockedGreenSpace: false,
      triggeredReferendum: false,
      triggeredConcept: null,
      completedExperiment: false
    };
  }

  state.previousMetrics = { ...state.metrics };
  const p = state.policy;
  const prev = state.metrics;

  const budget = calculateBudget(p, prev);
  const annualBalance = budget.projectedBalance;
  const nextTreasury = round1(prev.treasury + annualBalance);

  // 1. Green Space unlock from healthy fiscal surplus (+$4M or more)
  let greenSpaces = prev.greenSpaces;
  let unlockedGreenSpace = false;
  if (annualBalance >= 4.0 && greenSpaces < 5) {
    greenSpaces += 1;
    unlockedGreenSpace = true;
  }

  // 2. Inflation (%)
  // Target equilibrium shifts with UBI demand, VAT pass-through, deficit pressure, offset by startups supply
  const ubiInflationPush = Math.max(0, (p.ubiMonthly - 600) / 300) * 1.15;
  const vatInflationPush = Math.max(0, p.vatRate - 6) * 0.22;
  const deficitPush = annualBalance < -5 ? Math.abs(annualBalance + 5) * 0.08 : 0;
  const supplyRelief = Math.max(0, (prev.startups - 42) * 0.025);
  const targetInflation = clamp(1.9 + ubiInflationPush + vatInflationPush + deficitPush - supplyRelief, 0.8, 12.5);
  const nextInflation = round1(prev.inflation + (targetInflation - prev.inflation) * 0.55);

  // 3. Housing Rents ($/mo)
  // UBI demand + inflation push rents up; LVT strongly stabilizes and reduces speculative rents
  const rentDemandPush = (p.ubiMonthly / 100) * 24 + Math.max(0, nextInflation - 2.2) * 38;
  const lvtStabilizer = p.lvtRate * 5.2;
  const targetRent = clamp(1340 + rentDemandPush - lvtStabilizer, 980, 2250);
  const nextRent = Math.round(prev.housingRent + (targetRent - prev.housingRent) * 0.45);

  // 4. Poverty Rate (%)
  // Strongly reduced by UBI, improved by startups, hurt by high inflation, high VAT, and high rents
  const ubiRelief = (p.ubiMonthly / 100) * 1.12;
  const rentBurden = Math.max(0, (nextRent - 1400) / 160);
  const inflationBurden = Math.max(0, nextInflation - 3.2) * 0.65;
  const vatRegressive = Math.max(0, p.vatRate - 10) * 0.18;
  const startupJobs = Math.max(0, (prev.startups - 42) * 0.05);
  const targetPoverty = clamp(18.5 - ubiRelief - startupJobs + rentBurden + inflationBurden + vatRegressive, 1.5, 30.0);
  const nextPoverty = round1(prev.povertyRate + (targetPoverty - prev.povertyRate) * 0.52);

  // 5. Small-Business Startups (count)
  // UBI boosts local demand & entrepreneurship; extreme carbon (>80%) or runaway inflation/rent dampens growth
  const ubiStartupBoost = Math.min(p.ubiMonthly, 1100) * 0.011;
  const inflationDrag = Math.max(0, nextInflation - 4.0) * 1.8;
  const carbonHeavyDrag = Math.max(0, p.carbonRate - 75) * 0.14;
  const rentCommercialDrag = Math.max(0, (nextRent - 1550) / 140);
  const startupDelta = Math.round(ubiStartupBoost - inflationDrag - carbonHeavyDrag - rentCommercialDrag - 1.2);
  const nextStartups = clamp(prev.startups + startupDelta, 18, 165);

  // 6. Public Health & Wellbeing (0 - 100)
  const povertyHealth = (18 - nextPoverty) * 1.45;
  const cleanAirBonus = p.carbonRate * 0.13;
  const parkBonus = greenSpaces * 3.4;
  const rentStress = Math.max(0, (nextRent - 1500) / 60);
  const deficitCut = nextTreasury < -12 ? Math.abs(nextTreasury + 12) * 0.35 : 0;
  const targetHealth = clamp(58 + povertyHealth + cleanAirBonus + parkBonus - rentStress - deficitCut, 25, 99);
  const nextHealth = round1(prev.publicHealth + (targetHealth - prev.publicHealth) * 0.5);

  // 7. Voter Approval (0 - 100%)
  const healthApproval = (nextHealth - 60) * 0.55;
  const povertyApproval = (18 - nextPoverty) * 0.75;
  const inflationPain = Math.max(0, nextInflation - 3.6) * 4.2;
  const rentPain = Math.max(0, (nextRent - 1480) / 55);
  const vatPain = Math.max(0, p.vatRate - 12) * 0.9;
  const parkJoy = greenSpaces * 1.8;
  const debtConcern = nextTreasury < 0 ? Math.min(12, Math.abs(nextTreasury) * 0.45) : 0;
  const targetApproval = clamp(
    56 + healthApproval + povertyApproval + parkJoy - inflationPain - rentPain - vatPain - debtConcern,
    18,
    98
  );
  const nextApproval = round1(prev.voterApproval + (targetApproval - prev.voterApproval) * 0.55);

  state.metrics = {
    povertyRate: nextPoverty,
    inflation: nextInflation,
    housingRent: nextRent,
    startups: nextStartups,
    publicHealth: nextHealth,
    annualBalance,
    treasury: nextTreasury,
    voterApproval: nextApproval,
    greenSpaces
  };

  // Craft a lively municipal headline for this year
  let headline = `Year ${state.year + 1}: Steady municipal progress across neighborhoods.`;
  if (unlockedGreenSpace) {
    headline = `Year ${state.year + 1}: Fiscal surplus (+$${annualBalance.toFixed(1)}M) funded a brand-new Green Space park!`;
  } else if (nextInflation > 5.0) {
    headline = `Year ${state.year + 1}: Shoppers report rising prices (${nextInflation.toFixed(1)}% inflation)—consider lowering VAT.`;
  } else if (nextRent > 1600) {
    headline = `Year ${state.year + 1}: Apartment rents hit $${nextRent}/mo—housing advocates urge a stronger Land-Value Tax.`;
  } else if (nextPoverty < prev.povertyRate - 1.2) {
    headline = `Year ${state.year + 1}: UBI floor lifted hundreds of families out of poverty (${nextPoverty.toFixed(1)}%).`;
  } else if (nextStartups > prev.startups + 5) {
    headline = `Year ${state.year + 1}: Neighborhood main street booms with ${nextStartups} active small businesses!`;
  } else if (nextTreasury < 0) {
    headline = `Year ${state.year + 1}: City treasury slipped into deficit ($${nextTreasury.toFixed(1)}M)—review tax balance.`;
  }

  state.year += 1;
  state.headline = headline;
  state.history.push({
    year: state.year,
    policy: { ...state.policy },
    metrics: { ...state.metrics },
    headline
  });

  // End of 10-year experiment?
  if (state.year >= state.maxYears) {
    state.screen = 'gameover';
    state.report = computeFinalReport(state);
    return {
      unlockedGreenSpace,
      triggeredReferendum: false,
      triggeredConcept: null,
      completedExperiment: true
    };
  }

  // Mid-term Voter Referendum at Years 3, 6, 9
  let triggeredReferendum = false;
  if (state.year === 3 || state.year === 6 || state.year === 9) {
    state.activeReferendum = buildReferendum(state);
    if (state.activeReferendum.passedMandate) {
      state.referendumsPassed += 1;
    }
    triggeredReferendum = true;
  }

  // Contextual educational popup (only if no referendum is blocking right now)
  let triggeredConcept: ConceptPopup | null = null;
  if (!triggeredReferendum) {
    const maybeTrigger = (id: string) => {
      if (!state.seenConcepts.includes(id) && !triggeredConcept) {
        state.seenConcepts.push(id);
        triggeredConcept = CONCEPT_POPUPS[id];
      }
    };
    if (unlockedGreenSpace) maybeTrigger('surplus_park');
    else if (nextInflation > 5.0) maybeTrigger('inflation_warn');
    else if (nextRent > 1600) maybeTrigger('rent_warn');
    else if (nextTreasury < 0) maybeTrigger('deficit_warn');
    else if (nextStartups >= 70) maybeTrigger('startup_boom');
  }

  state.pendingConcept = triggeredConcept;

  return {
    unlockedGreenSpace,
    triggeredReferendum,
    triggeredConcept,
    completedExperiment: false
  };
}
