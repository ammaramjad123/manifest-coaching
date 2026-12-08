// MANIFEST Flight Navigation Log: the questions shown on /flight-log.
//
// ENDPOINT is the web app URL of the "MANIFEST Intake" Apps Script in
// Ayana's Google account (Deploy > Web app, access "Anyone"). Answers go
// straight to her private Google Sheet. Nothing is stored on this website.
//
// The question keys below must match SECTIONS in the Apps Script files
// (Schema.gs). If you add, remove or rename a question, change both.

export const ENDPOINT = '';

const HINT =
  'Add the age, grade or year you recall, and a few words to describe each event. ' +
  'If you would rather not share, type CLOUD COVER. If there is nothing to add for this period, type N/A.';

const NEEDS =
  '🔒 Looking back at this season of your life, what support, changes, or boundaries did you need most to feel safe, supported, and steady?';

const waypoint = (key, title, emoji, ages) => ({
  key,
  title,
  emoji,
  intro: 'Include what you know, believe, recall, or were told.',
  questions: [
    { key: `${key}_storm`, label: `⛈️ Storm Cells (Hurdles/Friction): ${ages}`, hint: HINT, type: 'paragraph', required: true, naShortcut: true },
    { key: `${key}_tail`, label: `💨 Tailwinds (Wins/Peaks): ${ages}`, hint: HINT, type: 'paragraph', required: true, naShortcut: true },
    { key: `${key}_needs`, label: NEEDS, type: 'paragraph', required: false },
  ],
});

export const SERVICES = ['MANIFEST Coaching', 'MANIFEST Intensive', 'bARTer Balance', 'Other'];

export const SECTIONS = [
  {
    key: 'start',
    title: 'Before You Take Off',
    emoji: '✈️',
    intro: "Let's take a trip to prepare for transformation!",
    questions: [
      { key: 'name', label: 'Your full name', type: 'short', required: true, autoComplete: 'name' },
      { key: 'email', label: 'Your email address', type: 'email', required: true, autoComplete: 'email' },
      { key: 'service', label: 'Which service or program are you completing this form for?', type: 'select', options: SERVICES, required: true },
    ],
  },
  waypoint('a', 'Waypoint A: Departure', '🛫', 'Formative Years, Conception to 12 years old'),
  waypoint('b', 'Waypoint B: Identity Shift', '⚡', 'Ages 13 to 18'),
  waypoint('c', 'Waypoint C: Emerging Adult', '⚡', 'Ages 19 to 29'),
  waypoint('d', 'Waypoint D: Power Years', '🛸', 'Ages 30 to 40'),
  waypoint('e', 'Waypoint E: Wisdom & Transition', '🛸', 'Ages 41 to 60'),
  waypoint('f', 'Waypoint F: The Vantage Point', '🛸', 'Ages 61 and up'),
  {
    key: 'zoom',
    title: 'Zoom Out!',
    emoji: '🔭',
    intro: 'Your Flight Path: looking at the journey as a whole.',
    questions: [
      {
        key: 'zoom_patterns',
        label:
          'Looking back across the different stages of your life, have you noticed any patterns that seem to repeat? Are there familiar challenges, ways of responding, or strengths that have shown up at different points along your journey? Is there anything about your overall journey or these patterns that you would like to bring to our attention before our session?',
        hint: 'For example: recurring situations that tend to create stress, familiar ways you respond when life gets difficult, or personal strengths and sources of support that help you find your footing again.',
        type: 'paragraph',
        required: false,
      },
      { key: 'zoom_shaped', label: 'How have your early experiences shaped how you function as an adult today?', type: 'paragraph', required: false },
    ],
  },
  {
    key: 'tri',
    title: 'Your Tri-Hurdle Coordinates',
    emoji: '🧭',
    intro:
      'Based on your Flight Navigation Log, identify up to three experiences, recurring challenges, or areas of concern that you would most like to focus on during our upcoming sessions. Consider which experiences continue to affect you, create the greatest challenges, or influence how you navigate your life today.',
    questions: [
      {
        key: 'tri_first',
        label: '⏳ The First Friction (The First Hurdle)',
        hint: 'What is the earliest experience or period in your life that you can remember when you began struggling, feeling overwhelmed, or adapting your behavior to manage a difficult situation?',
        type: 'paragraph',
        required: true,
      },
      {
        key: 'tri_worst',
        label: '🛑 The Worst Weather (The Most Difficult Hurdle)',
        hint: 'What experience, major disruption, or challenging period in your life has had the greatest impact on you and continues to influence how you think, feel, or respond today?',
        type: 'paragraph',
        required: true,
      },
      {
        key: 'tri_present',
        label: '⚡ The Present Pressure (The Most Pressing Challenge)',
        hint: 'What current situation, relationship, responsibility, or life transition is creating the greatest stress or difficulty in your daily life right now?',
        type: 'paragraph',
        required: true,
      },
    ],
  },
];
