// heARTbeat Lifeline (clinical clients): content and settings for /heartbeat.
// Wording follows Ayana's Google Form "The Peace Practice HeARTbeat Lifeline" (Dec 2026).
// Age groups are the same as the Flight Log (Ayana, 11 Dec 2026), so the age, grade
// and year helpers are shared from flightLog.js. Keep in step with Schema.gs.
import { WAYPOINTS } from './flightLog';

export { ENDPOINT, GRADES, entryAge, entryLabel } from './flightLog';

export const SERVICES = ['Headway', 'ALMA', 'GROW', 'The Peace Practice Intensive', 'Immigration Assessment', 'Other'];

// Same keys and ages as the Flight Log stages, with clinical names.
const NAMES = {
  a: { name: 'Prenatal & Childhood', emoji: '👶', range: 'Conception to 12' },
  b: { name: 'Teen Years', emoji: '🎒' },
  c: { name: 'Emerging Adulthood', emoji: '🌱' },
  d: { name: 'Young Adulthood', emoji: '🌿' },
  e: { name: 'Middle Adulthood', emoji: '🌳' },
  f: { name: 'Midlife', emoji: '🍂' },
  g: { name: 'Later Life', emoji: '🌅' },
};
export const STAGES = WAYPOINTS.map((w) => ({ ...w, ...NAMES[w.key], range: NAMES[w.key].range || w.range }));

/** The stages that apply to someone of this age, with the last one ending at today. */
export function stagesForAge(age) {
  const a = Number(age);
  if (!Number.isFinite(a) || a < 1) return [];
  return STAGES.filter((w) => w.from <= a).map((w) => (w.to >= a ? { ...w, to: a } : w));
}
export function stageForAge(age) {
  return STAGES.find((w) => age >= w.from && age <= w.to);
}

export const FIRST_STAGE_NOTE = 'Include what you know, believe, recall, or were told.';
export const STAGE_INTRO = 'You do not need to provide the full story. A few words are enough to help you recognize and remember each experience.';

// Internal keys match the Flight Log so the intake and dashboard can share them:
// storm = Hurts (dips), tail = Highs (peaks), clear = Baseline. Order follows Ayana's form.
export const KIND_ORDER = ['storm', 'tail', 'clear'];

export const KINDS = {
  storm: {
    label: 'The Hurts',
    sub: '▼ Dips',
    emoji: '🔴',
    question: 'What difficult, painful, stressful, or distressing experiences stand out during this period of your life?',
    add: 'Add a hard moment',
    strength: 'How hard was it?',
    placeholder: 'e.g. Parents separated',
    sign: -1,
    cloud: true,
  },
  tail: {
    label: 'The Highs',
    sub: '▲ Peaks',
    emoji: '🟢',
    question: 'What positive, meaningful, supportive, or rewarding experiences stand out during this period of your life?',
    add: 'Add a positive moment',
    strength: 'How much did it lift you?',
    placeholder: 'e.g. Summers with my aunt',
    sign: 1,
  },
  clear: {
    label: 'The In-Between',
    sub: '● Baseline',
    emoji: '⚪',
    question:
      'Were there periods during this stage of life when things felt relatively stable, familiar, predictable, or ordinary? Consider everyday routines, supportive relationships, familiar surroundings, or periods when life felt relatively settled.',
    add: 'Add a steady period',
    placeholder: 'e.g. Settled routine at school',
    sign: 0,
  },
};

export const ENTRY_HINT = 'For each one, add your approximate age, grade, or year and a few words.';

export const NEEDS_QUESTION = 'What do you feel you needed most during this time, and from whom or where?';

export const REFLECT = [
  { key: 'hb_missing', label: 'Use the space below to include any experiences, details, or important moments you feel are missing from your HeARTbeat Lifeline.' },
  { key: 'hb_themes', label: 'Identify Themes: As you look across your life experiences, did you notice any recurring patterns involving relationships, behaviors, challenges, trauma, or personal strengths and resilience? If so, would you like to share?' },
  { key: 'hb_reflect', label: 'Reflect: How do you think your early life experiences may have influenced the way you think, feel, relate to others, or respond to situations in your adult life?' },
];

export const ART_INTRO = [
  'Looking back over your HeARTbeat Lifeline, consider the experiences or time periods you may want to explore further during your ART sessions. Depending on your needs, clinical assessment, and treatment goals, Accelerated Resolution Therapy (ART) and Sensation Awareness Focused Technique (SĀF-T™) will be incorporated into your sessions to help address distressing experiences, associated reactions, and difficult sensations.',
  'You do not need to explain or retell the full details of an experience. Brief descriptions are enough to help identify what may be appropriate to explore and which approaches may be helpful.',
  'Identifying these experiences does not mean all three must be addressed, or that they must be addressed in a particular order. Your treatment will be guided by your needs, readiness, and collaborative treatment plan.',
  'You remain in control of what you choose to share.',
];

export const ART = [
  { key: 'art_present', label: 'What is the experience or time period that currently causes you the most distress and that you would like to work through?' },
  { key: 'art_worst', label: 'What is the most difficult or painful experience or time period in your life that you would like to work through?' },
  { key: 'art_first', label: 'What is the earliest (first) experience or time period you can remember that you would like to work through?' },
];

export const ART_LINKS = [
  { label: 'ART Explained (Instagram)', href: 'https://www.instagram.com/p/DTYh3kIEaPr/' },
  { label: 'ART Explained 2 (Instagram)', href: 'https://www.instagram.com/p/DXIFGqFkRc9/' },
  { label: 'How the Brain Processes Information (video)', href: 'https://youtu.be/rg842qP83yc' },
];

// "Consider including" prompts from Ayana's form, shown in the welcome guide.
export const GUIDE = [
  {
    kind: 'tail',
    title: '🟢 Positive & Supportive Moments: The Highs (▲ Peaks)',
    intro: 'These are experiences that brought you joy, connection, accomplishment, growth, support, or a sense of emotional safety.',
    items: [
      'Moments of supportive connection, resilience, personal victories, or feeling safe and valued.',
      'Celebrations, traditions, holidays, vacations, travel, meaningful firsts, friendships, mentors, supportive teachers, healthy relationships, and community connections.',
      'Achievements in school, work, sports, or creative pursuits; spiritual or religious support; feeling a sense of belonging; being understood or appreciated; recovery milestones; and meaningful family reunions.',
    ],
  },
  {
    kind: 'clear',
    title: '⚪ Neutral & Steady Moments: The In-Between (● Baseline)',
    intro: 'These are periods when life felt relatively ordinary, stable, or consistent. They may not stand out as especially positive or difficult, but they are still part of your story. The baseline represents periods of relative steadiness, not necessarily times when everything was perfect or free from challenges.',
    items: [
      'Periods when daily routines felt predictable or manageable.',
      'Times when you felt relatively calm, settled, or emotionally steady.',
      'Stages of life when there were no major changes or events that stand out.',
      'Periods when you were simply moving through everyday life.',
      'Times when familiar relationships, routines, or surroundings provided a sense of consistency or support.',
    ],
  },
  {
    kind: 'storm',
    title: '🔴 Hard, Painful, or Stressful Moments: The Hurts (▼ Dips)',
    intro: 'These are experiences that brought emotional distress, uncertainty, loss, fear, or significant challenges. They may have affected your sense of safety, relationships, confidence, or overall well-being.',
    items: [
      'Periods of stress, major life changes, unexpected disruptions, or feeling overwhelmed.',
      'Medical events, hospitalizations, chronic illness, bullying, social rejection, discrimination, violence, abuse, neglect, or coercion.',
      "Addiction (your own or someone else's), incarceration, abandonment, adoption, foster care, unstable housing, homelessness, poverty, loss, grief, death, abortion, or miscarriage.",
      'Experiences involving feeling unsafe, neighborhood violence, separation, divorce, custody changes, frequent moves, religious or spiritual distress, war, migration, displacement, sibling conflict, or feeling responsible for others beyond your capacity.',
    ],
  },
];
