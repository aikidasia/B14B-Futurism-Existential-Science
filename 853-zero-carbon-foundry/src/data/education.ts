import type { ConceptId, ConceptPopup, GlossaryEntry, TutorialStep } from '../types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    step: 1,
    title: 'Welcome, Decarbonization Engineer!',
    body: 'Solar panels and electric cars clean up power and roads—but Cement, Steel, Ammonia Fertilizer, and Jet Fuel release massive CO2 directly from chemical reactions! Your mission: upgrade all 4 foundry bays to 0t Chemical CO2.',
  },
  {
    step: 2,
    title: 'Run Batches & Meet Quality Specs',
    body: 'Select any bay on the foundry floor (or press 1–4) and click RUN BATCH to earn Capital ($). Watch the Structural Strength Spec: if a batch falls below spec, funding rewards are cut in half!',
  },
  {
    step: 3,
    title: 'Upgrade with Green Hydrogen (H2)',
    body: 'Upgrading kilns and smelters eliminates chemical CO2, but clean chemistry needs Green Hydrogen (H2). Open the H2 Market to buy H2 when solar/wind surpluses make prices cheap!',
  },
  {
    step: 4,
    title: 'Loans & Pipeline Security',
    body: 'If H2 prices spike, you can take a Short-Term Bank Loan (with interest repaid from future payouts). Watch the Pipeline Intake Valve on the right—fossil rivals may tamper with it unless you install Security Upgrades!',
  },
];

export const CONCEPT_POPUPS: Record<ConceptId, ConceptPopup> = {
  chemical_co2: {
    id: 'chemical_co2',
    badge: 'CHEMISTRY ALERT',
    title: 'Why Electricity Alone Isn’t Enough',
    summary:
      'Your first legacy batch emitted direct chemical CO2! Making cement heats limestone rock (releasing CO2 from the stone), and blast-furnace steel uses coal carbon to strip oxygen from iron ore.',
    realWorldLink:
      'Together, cement, steel, chemicals, and heavy transport create nearly 30% of global greenhouse emissions.',
    tip: 'Save up Capital ($) to upgrade this bay to clean chemistry—you will eliminate its chemical CO2!',
  },
  subpar_quality: {
    id: 'subpar_quality',
    badge: 'SPEC WARNING',
    title: 'Subpar Batch Quality Cut Your Funding!',
    summary:
      'That batch fell below the minimum Structural Strength Spec! Weak concrete can crack bridges and impure steel fails safety tests, so buyers paid a reduced reward.',
    realWorldLink:
      'Real engineers test every batch of concrete and steel for strength before certifying it for buildings or airplanes.',
    tip: 'Use Standard or Precision Spec mode, keep your H2 tank stocked, and clear any valve tampering before running batches.',
  },
  h2_market: {
    id: 'h2_market',
    badge: 'ENERGY MARKET',
    title: 'Green Hydrogen Pipeline Market',
    summary:
      'Green Hydrogen (H2) is made by splitting water (H2O) with renewable wind and solar electricity. Because sunny and windy hours change, pipeline H2 prices rise and fall!',
    realWorldLink:
      'Industrial plants store extra green hydrogen in high-pressure tanks during cheap renewable surpluses.',
    tip: 'Buy extra H2 when the market shows SURPLUS (green) and avoid big buys during PRICE SPIKES (amber/red)!',
  },
  bank_loan: {
    id: 'bank_loan',
    badge: 'FINANCE 101',
    title: 'Short-Term Bank Loans & Interest',
    summary:
      'A short-term loan gives you instant cash to buy H2 during a price spike or finish a key upgrade—but you pay back the principal PLUS interest.',
    realWorldLink:
      'While a loan is unpaid, 30%–35% of every future batch payout is automatically withheld until the balance reaches $0.',
    tip: 'Only borrow what you need to unlock higher-paying clean bays, then repay early when you have extra cash!',
  },
  rival_valve: {
    id: 'rival_valve',
    badge: 'PIPELINE ALERT!',
    title: 'Rival Interference at the Intake Valve!',
    summary:
      'A rival fossil-fuel conglomerate tampered with your H2 Pipeline Intake Valve! Low hydrogen pressure will ruin batch strength specs and raise H2 delivery costs.',
    realWorldLink:
      'Real industrial infrastructure uses armored physical locks and automated pressure sensors to protect clean-energy pipelines.',
    tip: 'Click the flashing Valve Station (or PURGE VALVE) right away, and install Security Upgrades to block future attacks!',
  },
  clean_upgrade: {
    id: 'clean_upgrade',
    badge: 'CLEAN TECH UNLOCKED',
    title: 'Zero-Carbon Chemistry Online!',
    summary:
      'Awesome engineering! Upgrading this bay replaced dirty fossil reactions with clean industrial chemistry—cutting CO2 emissions and boosting batch funding rewards.',
    realWorldLink:
      'Keep your Green Hydrogen tank supplied so your upgraded reactors run at peak structural strength.',
    tip: 'Upgrade all 4 bays to Tier 2 (0t CO2) to achieve Zero-Carbon Foundry Certification!',
  },
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Direct Chemical CO2',
    simpleMeaning:
      'Carbon dioxide created directly by a chemical reaction (like baking limestone or melting iron ore with coal), not just from burning fuel for electricity.',
    whyItMatters:
      'Even 100% solar electricity cannot stop chemical CO2—we have to redesign the chemical recipe itself.',
  },
  {
    term: 'Clinker (Portland Cement)',
    simpleMeaning:
      'Hard, marble-sized nodules made by baking crushed limestone in a 1,450°C kiln, then ground into gray cement powder.',
    whyItMatters:
      'Making clinker causes ~8% of global CO2. Low-clinker clay blends and mineral curing slash those emissions.',
  },
  {
    term: 'Green Hydrogen (H2)',
    simpleMeaning:
      'Clean hydrogen gas made by using renewable wind or solar electricity to split water (H2O) into hydrogen and oxygen.',
    whyItMatters:
      'Green H2 can replace coal in steelmaking, replace natural gas in fertilizer, and help synthesize clean jet fuel.',
  },
  {
    term: 'DRI & Electric Arc Furnace',
    simpleMeaning:
      'Direct Reduced Iron (DRI) uses green hydrogen to strip oxygen from iron ore (making steam instead of CO2), then an Electric Arc Furnace melts it into strong steel.',
    whyItMatters:
      'Replaces coal blast furnaces and cuts steelmaking CO2 by over 95%.',
  },
  {
    term: 'Haber-Bosch Ammonia',
    simpleMeaning:
      'The industrial process that combines nitrogen from air with hydrogen under high pressure to make ammonia (NH3) crop fertilizer.',
    whyItMatters:
      'Switching its hydrogen source from natural gas to green hydrogen feeds the world without fossil emissions.',
  },
  {
    term: 'Synthetic e-Fuel',
    simpleMeaning:
      'Liquid aviation fuel built by combining CO2 captured from the air with green hydrogen.',
    whyItMatters:
      'Lets long-distance airplanes fly using existing engines in a closed carbon loop.',
  },
  {
    term: 'Structural Strength Spec',
    simpleMeaning:
      'The minimum safety and durability score required for concrete, steel, fertilizer, or jet fuel before customers will pay full price.',
    whyItMatters:
      'Cutting corners or running out of H2 makes weak batches that earn reduced funding.',
  },
  {
    term: 'Loan Interest',
    simpleMeaning:
      'The extra fee charged by a bank for borrowing money now and paying it back later.',
    whyItMatters:
      'Smart loans help survive price spikes, but unpaid debt takes a bite out of every future payout.',
  },
];
