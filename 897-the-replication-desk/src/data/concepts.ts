import type { ConceptId } from '../types';

export interface ConceptEntry {
  id: ConceptId;
  badge: string;
  title: string;
  plainSummary: string;
  realWorldLink: string;
  tip: string;
}

export const CONCEPTS: Record<ConceptId, ConceptEntry> = {
  sample_size: {
    id: 'sample_size',
    badge: 'Core Concept',
    title: 'Sample Size (n) & Statistical Power',
    plainSummary:
      'Sample size (n) is how many people or trials were tested. A tiny study of 12 people can swing wildly by pure luck—just like flipping a coin 4 times and getting all heads!',
    realWorldLink:
      'Watch the glowing Statistical Power Meter on your desk. Large samples (usually n ≥ 200) push the meter into emerald green so true effects stand out from noise.',
    tip: 'If n is tiny (under 40) and Power is in the red, Flag / Reject as an Underpowered Tiny Trial.',
  },
  p_hacking: {
    id: 'p_hacking',
    badge: 'Red Flag',
    title: 'P-Hacking & Cherry-Picking',
    plainSummary:
      'A p-value under 0.05 means a result has less than a 1-in-20 chance of happening by luck. So if a team tests 20 random things—like jellybeans or chocolate—1 will look "significant" by pure chance!',
    realWorldLink:
      'Real headline traps like "Chocolate Cures Everything!" often come from testing dozens of variables and only bragging about the one lucky hit.',
    tip: 'Check the Variables Tested grid! Many gray misses + 1 lucky p < 0.05 without pre-registration = Flag as P-Hacking.',
  },
  file_drawer: {
    id: 'file_drawer',
    badge: 'Red Flag',
    title: 'File Drawer Bias (Publication Bias)',
    plainSummary:
      'Imagine a lab runs 8 experiments: 7 show no effect and get locked away in a "file drawer," while only the 1 exciting result gets sent to the journal. Readers never see the full story!',
    realWorldLink:
      'In medicine and education, hiding boring negative trials makes weak treatments look way more effective than they really are.',
    tip: 'If the File Drawer Check reveals hidden negative trials, Flag / Reject for File Drawer Bias.',
  },
  prereg_replication: {
    id: 'prereg_replication',
    badge: 'Science Superpower',
    title: 'Pre-Registration & Independent Replication',
    plainSummary:
      'Pre-registration means scientists write down their exact plan BEFORE looking at the data, so they cannot move the goalposts. Independent replication means another lab runs the same test and gets the same result.',
    realWorldLink:
      'A promising, well-powered study is not "bad"—it just needs Pre-Registration or Independent Replication before earning the Replicated Gold Seal!',
    tip: 'Use "Request Action" when a study has a solid sample and clean variables, but is missing Pre-Registration or Independent Replication.',
  },
  funding_panic: {
    id: 'funding_panic',
    badge: 'Desk Pressure Event',
    title: 'Funding Deadline Panic!',
    plainSummary:
      'Major research grants close this week! Labs are rushing manuscripts to your desk, giving you a countdown timer on each audit.',
    realWorldLink:
      'In real academia, "publish or perish" grant deadlines can pressure researchers to rush small or messy studies—making careful editors even more essential.',
    tip: 'Stay calm! Scan Sample Size, Variables Tested, and File Drawer first before the timer runs out.',
  },
  viral_hype: {
    id: 'viral_hype',
    badge: 'Desk Pressure Event',
    title: 'Viral Media Hype!',
    plainSummary:
      'A flashy miracle headline just went viral online! Sensational submissions are flooding your inbox under tight deadlines.',
    realWorldLink:
      'Clickbait headlines travel faster than careful science. Your job is to separate real replicated discoveries from viral noise.',
    tip: 'Do not let exciting headlines fool you—check the evidence table every time!',
  },
  scanner_upgrade: {
    id: 'scanner_upgrade',
    badge: 'Editorial Tool',
    title: 'Automated Statistical Scanner',
    plainSummary:
      'Your new desktop Scanner automatically sweeps every incoming manuscript and highlights red flags like tiny sample sizes or suspiciously high variable counts.',
    realWorldLink:
      'Real meta-science journals use automated screening tools (like StatCheck) to catch statistical errors before peer review.',
    tip: 'Watch for the crimson "SCANNER FLAG" tags right on the evidence tiles!',
  },
  consultant_upgrade: {
    id: 'consultant_upgrade',
    badge: 'Editorial Tool',
    title: 'Expert Consultant Badge',
    plainSummary:
      'Not sure about a tricky paper? Click your Expert Consultant Badge to invite a friendly peer reviewer to inspect the evidence and give you a plain-language tip.',
    realWorldLink:
      'Independent peer reviewers help journal editors spot subtle flaws and verify strong methods.',
    tip: 'Your Consultant charges recharge at the start of every new editorial day.',
  },
};

export const CONCEPT_ORDER: ConceptId[] = [
  'sample_size',
  'p_hacking',
  'file_drawer',
  'prereg_replication',
  'funding_panic',
  'viral_hype',
  'scanner_upgrade',
  'consultant_upgrade',
];
