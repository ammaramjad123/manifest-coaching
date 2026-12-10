// MANIFEST Flight Navigation Log (coaching clients): content and settings for /flight-log.
//
// ENDPOINT is the web app URL of the "MANIFEST Intake" Apps Script in Ayana's
// Google account. While it is empty the page runs as a demo: clients can fill
// it in and see their flight path, but nothing is sent or stored anywhere.

export const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw7TUX_uS4NTXS--wrY0qfEE7-RjL0mgBC05cE2BMUlliNY32w0W2yb1uVMC3Ar0zdp_Q/exec';

export const SERVICES = ['MANIFEST Coaching', 'MANIFEST Intensive', 'bARTer Balance', 'Other'];

// Life stages. "to" of the last one is replaced by the client's current age.
export const WAYPOINTS = [
  { key: 'a', letter: 'A', name: 'Departure', emoji: '🛫', from: 0, to: 12, range: 'Conception to 12', era: 'Formative Years' },
  { key: 'b', letter: 'B', name: 'Identity Shift', emoji: '⚡', from: 13, to: 18, range: 'Ages 13 to 18', era: 'Teen Years' },
  { key: 'c', letter: 'C', name: 'Emerging Adult', emoji: '⚡', from: 19, to: 29, range: 'Ages 19 to 29', era: 'En-Route' },
  { key: 'd', letter: 'D', name: 'Power Years', emoji: '🛸', from: 30, to: 40, range: 'Ages 30 to 40', era: 'En-Route' },
  { key: 'e', letter: 'E', name: 'Wisdom & Transition', emoji: '🛸', from: 41, to: 60, range: 'Ages 41 to 60', era: 'En-Route' },
  { key: 'f', letter: 'F', name: 'The Vantage Point', emoji: '🛸', from: 61, to: 110, range: 'Ages 61 and up', era: 'En-Route' },
];

export const KINDS = {
  tail: {
    label: 'Tailwinds',
    sub: 'Wins and peaks',
    emoji: '💨',
    help: 'Supportive people, meaningful moments, milestones and turning points that helped you move forward.',
    add: 'Add a Tailwind',
    strength: 'How much did it lift you?',
  },
  storm: {
    label: 'Storm Cells',
    sub: 'Hurdles and friction',
    emoji: '⛈️',
    help: 'Stressful transitions, losses, difficult relationships or periods that made the journey harder.',
    add: 'Add a Storm Cell',
    strength: 'How hard did it hit?',
  },
};

export const NEEDS_QUESTION =
  'Looking back at this season of your life, what support, changes, or boundaries did you need most to feel safe, supported, and steady?';

export const ZOOM = [
  {
    key: 'zoom_patterns',
    label:
      'Looking back across the different stages of your life, have you noticed any patterns that seem to repeat? Is there anything about your overall journey that you would like to bring to our attention before our session?',
    hint: 'For example: recurring situations that tend to create stress, familiar ways you respond when life gets difficult, or strengths and sources of support that help you find your footing again.',
  },
  { key: 'zoom_shaped', label: 'How have your early experiences shaped how you function as an adult today?' },
];

export const TRI = [
  {
    key: 'tri_first',
    label: '⏳ The First Friction (The First Hurdle)',
    hint: 'What is the earliest experience or period in your life that you can remember when you began struggling, feeling overwhelmed, or adapting your behavior to manage a difficult situation?',
  },
  {
    key: 'tri_worst',
    label: '🛑 The Worst Weather (The Most Difficult Hurdle)',
    hint: 'What experience, major disruption, or challenging period in your life has had the greatest impact on you and continues to influence how you think, feel, or respond today?',
  },
  {
    key: 'tri_present',
    label: '⚡ The Present Pressure (The Most Pressing Challenge)',
    hint: 'What current situation, relationship, responsibility, or life transition is creating the greatest stress or difficulty in your daily life right now?',
  },
];

/** The life stages that apply to someone of this age, with the last one ending at today. */
export function waypointsForAge(age) {
  const a = Number(age);
  if (!Number.isFinite(a) || a < 1) return [];
  return WAYPOINTS.filter((w) => w.from <= a).map((w) => (w.to >= a ? { ...w, to: a } : w));
}
