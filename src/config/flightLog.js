// MANIFEST Flight Navigation Log (coaching clients): content and settings for /flight-log.
// Wording follows Ayana's Google Form (updated 10 Dec 2026).
//
// ENDPOINT is the web app URL of the "MANIFEST Intake" Apps Script in Ayana's
// Google account. While it is empty the page runs as a demo: clients can fill
// it in and see their flight path, but nothing is sent or stored anywhere.

export const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw7TUX_uS4NTXS--wrY0qfEE7-RjL0mgBC05cE2BMUlliNY32w0W2yb1uVMC3Ar0zdp_Q/exec';

export const SERVICES = ['MANIFEST Coaching', 'MANIFEST Intensive', 'bARTer Balance', 'Other'];

// Life stages (Ayana, 11 Dec 2026: same age groups for both assessments).
// "to" of the last one is replaced by the client's current age.
// Keep in step with Schema.gs in the Apps Script projects.
export const WAYPOINTS = [
  { key: 'a', letter: 'A', name: 'Departure', emoji: '🛫', from: 0, to: 12, range: 'Formative Years: Conception to 12' },
  { key: 'b', letter: 'B', name: 'Identity Shift', emoji: '⚡', from: 13, to: 19, range: 'Ages 13 to 19' },
  { key: 'c', letter: 'C', name: 'Emerging Adult', emoji: '⚡', from: 20, to: 29, range: 'Ages 20 to 29' },
  { key: 'd', letter: 'D', name: 'Power Years', emoji: '🛸', from: 30, to: 39, range: 'Ages 30 to 39' },
  { key: 'e', letter: 'E', name: 'Wisdom & Transition', emoji: '🛸', from: 40, to: 49, range: 'Ages 40 to 49' },
  { key: 'f', letter: 'F', name: 'Cruising Altitude', emoji: '🛸', from: 50, to: 59, range: 'Ages 50 to 59' },
  { key: 'g', letter: 'G', name: 'The Vantage Point', emoji: '🛸', from: 60, to: 110, range: 'Ages 60 and up' },
];

/** The stage an age belongs to, or undefined. */
export function stageForAge(age) {
  return WAYPOINTS.find((w) => age >= w.from && age <= w.to);
}

export const WAYPOINT_INTRO =
  'Include what you know, believe, recall, or were told. Think back to this season of your life. Consider the experiences and meaningful moments that stand out to you.';

// Order matches Ayana's form: Storm Cells, Tailwinds, Clear Skies.
// Tailwinds plot above the line, Clear Skies on it, Storm Cells below it.
export const KIND_ORDER = ['storm', 'tail', 'clear'];

export const KINDS = {
  storm: {
    label: 'Storm Cells',
    sub: 'Hurdles / Friction',
    emoji: '⛈️',
    question: 'What difficult, stressful, or challenging experiences do you remember during this period of your life?',
    add: 'Add a Storm Cell',
    strength: 'How hard did it hit?',
    sign: -1,
    cloud: true,
  },
  tail: {
    label: 'Tailwinds',
    sub: 'Wins / Peaks',
    emoji: '💨',
    question: 'What positive experiences, accomplishments, relationships, or meaningful moments supported you during this period of your life?',
    add: 'Add a Tailwind',
    strength: 'How much did it lift you?',
    sign: 1,
  },
  clear: {
    label: 'Clear Skies',
    sub: 'Steady / Neutral Periods',
    emoji: '☀️',
    question:
      'Were there periods during this stage of life when things felt relatively steady, familiar, or predictable? Consider everyday routines, supportive surroundings, familiar relationships, or times when life felt more manageable. These periods do not have to be perfect or problem-free.',
    add: 'Add a Clear Skies period',
    sign: 0,
  },
};

export const ENTRY_HINT =
  'For each one, add your approximate age, grade, or year and a few words. Brief reminders are enough.';

export const NEEDS_QUESTION =
  'Looking back at this season of your life, what support, changes, or boundaries did you need most to feel safe, supported, and steady?';

export const ZOOM = [
  {
    key: 'zoom_patterns',
    label:
      'Looking back across the different stages of your life, have you noticed any patterns that seem to repeat? Are there familiar challenges, ways of responding, or strengths that have shown up at different points along your journey? Is there anything about your overall journey or these patterns that you would like to bring to our attention before our session?',
    hint: 'For example: recurring situations in your personal or professional life that tend to create stress, familiar ways you respond when life gets difficult, or personal strengths and sources of support that help you find your footing again.',
  },
];

export const TRI_INTRO = [
  'Based on your Flight Navigation Lifeline Log, identify up to three experiences, recurring challenges, or areas of concern that you would most like to focus on during our upcoming coaching sessions.',
  'These are your priority coordinates: the areas of your journey that feel most important to address as you move forward.',
  'Depending on your needs and treatment goals, Accelerated Resolution Therapy (ART) and Sensation Awareness Focused Technique (SĀF-T™) techniques will be incorporated to help address distressing experiences, associated reactions, and difficult sensations.',
  'You do not need to explain or retell the full details of an experience in this form. Brief descriptions are enough to determine what is appropriate to explore and which approaches may be helpful.',
  'Identifying these coordinates does not mean all three must be addressed, or that they must be addressed in a particular order. Your work will be guided by your needs, readiness, and collaborative plan.',
];

export const TRI = [
  {
    key: 'tri_first',
    label: '⏳ The First Friction (The Earliest Hurdle)',
    hint: 'What is the earliest experience or challenge you remember that you feel may still influence you today?',
  },
  {
    key: 'tri_worst',
    label: '🛑 The Worst Weather (The Most Difficult Hurdle)',
    hint: 'What experience or period of your life stands out as the most difficult, painful, or challenging for you?',
  },
  {
    key: 'tri_present',
    label: '⚡ The Present Pressure (The Most Pressing Challenge)',
    hint: 'What experience, situation, or challenge is currently creating the greatest difficulty or affecting your life most today?',
  },
];

// "When" can be an age, a school grade or a calendar year. Grades map to their usual age.
export const GRADES = [
  { label: 'Pre-K', age: 4 },
  { label: 'Kindergarten', age: 5 },
  ...['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'].map((g, i) => ({ label: `${g} grade`, age: 6 + i })),
  ...['1st', '2nd', '3rd', '4th'].map((y, i) => ({ label: `College, ${y} year`, age: 18 + i })),
];

/** Approximate age for an entry, from its age, grade or year. Returns null when not set. */
export function entryAge(it, currentAge, stage) {
  const when = it.when || 'age';
  const val = it.val ?? it.age;
  if (val === '' || val == null) return null;
  let age;
  if (when === 'grade') age = GRADES.find((g) => g.label === val)?.age ?? null;
  else if (when === 'year') {
    const y = Number(val);
    if (!Number.isInteger(y) || y < 1900) return null;
    age = y - (new Date().getFullYear() - Number(currentAge));
  } else age = Number(val);
  if (age == null || !Number.isFinite(age)) return null;
  // A year is only accurate to about one year either way, so allow one year of slack at a stage's edges.
  if (when === 'year' && stage) {
    if (age === stage.from - 1) age = stage.from;
    if (age === stage.to + 1) age = stage.to;
  }
  return age;
}

/** How the entry's time is shown to Ayana: "Age 8", "3rd grade (about age 8)", "1998 (about age 10)". */
export function entryLabel(it, age) {
  const when = it.when || 'age';
  const val = it.val ?? it.age;
  if (when === 'grade') return `${val} (about age ${age})`;
  if (when === 'year') return `${val} (about age ${age})`;
  return `Age ${age}`;
}

/** The life stages that apply to someone of this age, with the last one ending at today. */
export function waypointsForAge(age) {
  const a = Number(age);
  if (!Number.isFinite(a) || a < 1) return [];
  return WAYPOINTS.filter((w) => w.from <= a).map((w) => (w.to >= a ? { ...w, to: a } : w));
}
