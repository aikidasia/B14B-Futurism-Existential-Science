import { ConceptPopup } from './types';

export interface GlossaryTerm {
  id: string;
  term: string;
  shortDef: string;
  realWorld: string;
}

export const GLOSSARY_TERMS: Record<string, GlossaryTerm> = {
  ubi: {
    id: 'ubi',
    term: 'Universal Basic Income (UBI)',
    shortDef: 'A regular, no-strings-attached cash payment given to every resident each month so nobody falls into extreme poverty.',
    realWorld: 'Real-world link: Tested in city pilots like Stockton, California and Finland to study health, jobs, and stability.'
  },
  carbon: {
    id: 'carbon',
    term: 'Carbon Dividend',
    shortDef: 'A fee charged on pollution and carbon emissions, with the money returned to fund public programs like UBI while cleaning the air.',
    realWorld: 'Real-world link: Canada and Switzerland collect carbon fees and rebate funds back to households.'
  },
  lvt: {
    id: 'lvt',
    term: 'Land-Value Tax (LVT)',
    shortDef: 'A tax on the underlying value of land itself—not the buildings on it. It discourages hoarding empty lots and helps keep rents fair.',
    realWorld: 'Real-world link: Used in parts of Pennsylvania, Estonia, and Singapore to encourage housing construction.'
  },
  vat: {
    id: 'vat',
    term: 'Value-Added Tax (VAT)',
    shortDef: 'A small sales tax collected at each step of making and selling goods. It raises steady revenue, but high rates make everyday shopping pricier.',
    realWorld: 'Real-world link: Over 170 countries use VAT to fund public healthcare, schools, and social safety nets.'
  },
  poverty: {
    id: 'poverty',
    term: 'Poverty Rate',
    shortDef: 'The percentage of city households who do not have enough income to afford basic food, housing, and healthcare.',
    realWorld: 'Real-world link: Lowering child and family poverty strongly improves school performance and lifelong health.'
  },
  inflation: {
    id: 'inflation',
    term: 'Inflation',
    shortDef: 'How fast everyday prices rise over a year. Around 2% is healthy; above 5% means paychecks buy less at the grocery store.',
    realWorld: 'Real-world link: If cash spending grows faster than local shops can supply goods, prices climb.'
  },
  rents: {
    id: 'rents',
    term: 'Housing Rents',
    shortDef: 'The average monthly cost to rent a city apartment. If rents jump faster than income, families feel squeezed.',
    realWorld: 'Real-world link: Land-value taxes and new home building help stop UBI cash from simply going to landlords.'
  },
  startups: {
    id: 'startups',
    term: 'Small-Business Startups',
    shortDef: 'Local bakeries, workshops, and studios launched by residents. A steady cash floor helps entrepreneurs take creative risks.',
    realWorld: 'Real-world link: When neighbors have steady spending money, local main-street businesses thrive.'
  },
  health: {
    id: 'health',
    term: 'Public Health & Wellbeing',
    shortDef: 'A 0–100 measure of how healthy, rested, and stress-free residents are—boosted by low poverty, clean air, and green parks.',
    realWorld: 'Real-world link: Financial security and walkable green spaces both reduce stress and hospital visits.'
  },
  surplus: {
    id: 'surplus',
    term: 'Fiscal Surplus & Green Spaces',
    shortDef: 'When city tax revenue exceeds expenses! In Prosperity Pilot, healthy surpluses fund new community parks and gardens.',
    realWorld: 'Real-world link: Cities invest budget surpluses into public parks, libraries, and transit upgrades.'
  },
  approval: {
    id: 'approval',
    term: 'Voter Approval',
    shortDef: 'How much residents trust your economic plan. You need 60%+ at Years 3, 6, and 9 to win Voter Referendums without compromises.',
    realWorld: 'Real-world link: Even great economic ideas need public trust and democratic consent to stay funded.'
  }
};

export interface TutorialStep {
  title: string;
  body: string;
  highlightSelector: string | null;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome, Chief City Economist!',
    body: 'Over the next 10 years, you will test whether a Universal Basic Income (UBI) can eliminate poverty and spark local businesses—without triggering runaway inflation or budget deficits.',
    highlightSelector: null
  },
  {
    title: '1. Set the UBI Cash Floor',
    body: 'Use the blue UBI slider to choose how much monthly cash each resident receives. Higher UBI slashes poverty and boosts local shops, but costs more city budget.',
    highlightSelector: '[data-tour="ubi"]'
  },
  {
    title: '2. Choose Your Tax Funding Mix',
    body: 'Fund your UBI using three real-world tools: Carbon Dividend (cleaner air), Land-Value Tax (curbs housing rents), and VAT (steady sales revenue, but high rates raise inflation). Tap any "?" button for plain-language definitions!',
    highlightSelector: '[data-tour="taxes"]'
  },
  {
    title: '3. Watch the City & Gauges React',
    body: 'Track Poverty, Inflation, Rents, Startups, Health, and Voter Approval here. Running a Fiscal Surplus unlocks new Green Space parks right on your city boulevard!',
    highlightSelector: '[data-tour="gauges"]'
  },
  {
    title: '4. Enact Budgets & Win Referendums',
    body: 'Click "Enact Year" to advance one year. Every 3 years (Years 3, 6, and 9), residents vote in a Referendum—keep Voter Approval at 60%+ or negotiate a compromise!',
    highlightSelector: '[data-tour="advance"]'
  }
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  surplus_park: {
    id: 'surplus_park',
    badge: 'Fiscal Surplus Bonus',
    badgeStyle: 'surplus',
    title: 'New Green Space Park Unlocked!',
    body: 'Because your city earned a healthy budget surplus (+$4M or more), the City Council funded a brand-new neighborhood park and community garden right on the boulevard!',
    tip: 'Real-World Economics: Green spaces permanently lift Public Health and Voter Approval—making your UBI program even stronger.'
  },
  inflation_warn: {
    id: 'inflation_warn',
    badge: 'Economic Alert',
    badgeStyle: 'warn',
    title: 'Inflation Is Heating Up!',
    body: 'Consumer prices are rising above 5% per year. When high VAT sales taxes or rapid UBI spending outpace local shop supply, everyday groceries and goods get more expensive.',
    tip: 'Policy Tip: Try trimming your VAT rate, relying more on Land-Value Tax, or letting small-business startups grow local supply.'
  },
  rent_warn: {
    id: 'rent_warn',
    badge: 'Housing Alert',
    badgeStyle: 'warn',
    title: 'Housing Rents Are Climbing!',
    body: 'Average monthly rents have crossed $1,600. Without land-value incentives, landlords can raise rents to capture residents\' new UBI stipends.',
    tip: 'Policy Tip: Raising the Land-Value Tax (LVT) discourages land speculation and helps keep apartments affordable.'
  },
  startup_boom: {
    id: 'startup_boom',
    badge: 'Policy Brief',
    badgeStyle: 'brief',
    title: 'Main-Street Startup Boom!',
    body: 'Over 70 local bakeries, craft studios, and neighborhood shops are thriving! With a reliable UBI cash floor, more residents feel safe launching small businesses—and neighbors can afford to shop locally.',
    tip: 'Real-World Economics: Growing startups broaden your city\'s tax base and help keep inflation calm.'
  },
  deficit_warn: {
    id: 'deficit_warn',
    badge: 'Ledger Alert',
    badgeStyle: 'warn',
    title: 'Municipal Treasury in Deficit',
    body: 'Your city\'s treasury reserve has dipped below $0M. Borrowing money adds annual interest costs and makes voters nervous about fiscal sustainability.',
    tip: 'Policy Tip: Check the Projected Balance in your Policy Control Desk and adjust taxes or UBI so revenue covers spending.'
  }
};
