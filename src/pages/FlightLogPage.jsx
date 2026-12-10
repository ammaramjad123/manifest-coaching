import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle, AlertCircle, Lock, ChevronDown, Send, Plus, X, Download } from 'lucide-react';
import FlightPathChart from '../components/FlightPathChart';
import { downloadChart } from '../components/chartDownload';
import { ENDPOINT, SERVICES, KINDS, KIND_ORDER, ENTRY_HINT, WAYPOINT_INTRO, NEEDS_QUESTION, ZOOM, TRI, TRI_INTRO, GRADES, entryAge, entryLabel, waypointsForAge, stageForAge } from '../config/flightLog';

const DRAFT_KEY = 'manifest-flight-log-draft-v3';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  'w-full px-4 py-3 rounded-xl border bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c09050]/30 transition-colors font-[system-ui]';
const border = (err) => (err ? 'border-red-400' : 'border-gray-300 focus:border-[#c09050]');

const emptyList = () => ({ items: [], flag: '' });
const emptyWp = () => ({ storm: emptyList(), tail: emptyList(), clear: emptyList(), needs: '' });
const newId = () => Math.random().toString(36).slice(2, 9);

// Drafts saved before the age groups changed (11 Dec 2026): move each entry into the stage its age now falls in.
const STAGES_VERSION = 2;
function migrateDraft(d) {
  if (!d?.a?.wp || d.stages === STAGES_VERSION) return d;
  const old = d.a.wp;
  const wp = {};
  Object.entries(old).forEach(([k, w]) => {
    wp[k] = { ...emptyWp(), needs: w?.needs || '' };
    KIND_ORDER.forEach((kind) => { wp[k][kind].flag = w?.[kind]?.flag || ''; });
  });
  Object.entries(old).forEach(([k, w]) =>
    KIND_ORDER.forEach((kind) =>
      (w?.[kind]?.items || []).forEach((it) => {
        const age = entryAge(it, d.a.age);
        const to = (age != null && stageForAge(age)?.key) || k;
        wp[to] ||= emptyWp();
        wp[to][kind].items.push(it);
        wp[to][kind].flag = '';
      }),
    ),
  );
  return { ...d, stages: STAGES_VERSION, a: { ...d.a, wp } };
}

function loadDraft() {
  try {
    return migrateDraft(JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'));
  } catch {
    return null;
  }
}

function ErrorText({ children }) {
  if (!children) return null;
  return (
    <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
      <AlertCircle className="w-4 h-4 shrink-0" />
      {children}
    </p>
  );
}

const GUIDE_EXAMPLES = [
  {
    title: '🚀 Tailwinds: Examples of Positive and Supportive Experiences',
    intro: 'Use these examples to help identify experiences that supported your growth, well-being, or sense of direction.',
    tone: 'border-[#c09050]/25',
    items: [
      ['Supportive Connections', 'Relationships and communities where you felt safe, supported, understood, encouraged, or valued. Examples may include family members, friends, mentors, teachers, partners, or supportive colleagues.'],
      ['Rest and Meaningful Experiences', 'Experiences that brought enjoyment, renewal, connection, or a sense of possibility. Examples may include holidays, celebrations, travel, traditions, meaningful firsts, hobbies, and restorative time.'],
      ['Growth and Milestones', 'Accomplishments, opportunities, and turning points that helped you develop or move forward. Examples may include educational achievements, career advancements, business ventures, financial milestones, creative accomplishments, leadership experiences, personal breakthroughs, and meaningful steps toward change.'],
    ],
  },
  {
    title: '☀️ Clear Skies: Examples of Steady or Neutral Periods',
    intro: 'Use these examples to help identify seasons of life that felt relatively ordinary, consistent, or stable.',
    tone: 'border-sky-200',
    items: [
      [null, 'Everyday routines and familiar activities, relatively stable periods in your personal or professional life.'],
      [null, 'Ordinary seasons without a major event or transition, times when life felt consistent or predictable.'],
      [null, 'Periods when you were maintaining your usual responsibilities and routines, times when supportive people, familiar surroundings, or reliable routines contributed to a sense of stability.'],
    ],
    outro: 'These periods do not have to be perfect or problem-free to count.',
  },
  {
    title: '🌩️ Storm Cells: Examples of Challenges and Difficult Experiences',
    intro: 'Use these examples to help identify experiences that created stress, uncertainty, loss, or significant demands on you.',
    tone: 'border-gray-200',
    items: [
      ['Major Stressors', 'Experiences that left you feeling threatened, rejected, overwhelmed, or under pressure. Examples may include bullying, discrimination, difficult relationships, workplace conflict, professional disappointments, career transitions, business challenges, social rejection, or unexpected disruptions.'],
      ['Overload and Instability', 'Periods when responsibilities, circumstances, or demands exceeded the support or resources available to you. Examples may include financial strain, frequent moves, unstable living or work environments, family conflict, excessive caregiving responsibilities, demanding work environments, leadership pressures, job insecurity, or feeling that you always had to be the responsible one.'],
      ['Major Life Changes and Losses', 'Significant experiences that changed your sense of stability or direction. Examples may include grief, separation, divorce, custody changes, serious illness, hospitalization, violence, abuse, neglect, pregnancy loss, adoption or foster-care experiences, addiction affecting you or someone close to you, incarceration, abandonment, or housing instability.'],
    ],
  },
];

function WelcomeGuide() {
  const [open, setOpen] = useState(true);
  const [showExamples, setShowExamples] = useState(false);
  return (
    <div className="mb-6 rounded-2xl border border-[#c09050]/25 bg-[#c09050]/5">
      <button type="button" onClick={() => setOpen((o) => !o)} className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left" aria-expanded={open}>
        <span className="font-bold text-black">✈️ Welcome to Your Flight Navigation Log</span>
        <ChevronDown className={`w-5 h-5 text-[#c09050] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-5 text-gray-700 text-[15px] leading-relaxed space-y-3">
          <p>
            Your life experiences have helped shape the person you are today. This log is an opportunity to look back at your journey, recognize
            what has supported you, and identify experiences that may still influence how you navigate life today.
          </p>
          <p>
            Together, we'll look at important stages of your life and the significant moments along the way, called <b>Waypoints</b>. These
            Waypoints may represent positive experiences, challenging experiences, or periods of relative stability. As you reflect, you'll
            identify three kinds of experiences:
          </p>
          <ul className="space-y-2">
            <li><b>🚀 Tailwinds: Positive and Supportive Experiences.</b> People, relationships, accomplishments, opportunities, and meaningful moments that brought support, joy, confidence, connection, or growth into your life.</li>
            <li><b>☀️ Clear Skies: Steady or Neutral Periods.</b> Periods that may not stand out as particularly positive or difficult but are still meaningful parts of your journey. These may be seasons when life felt relatively stable, predictable, or ordinary. Recognizing these periods may help you identify sources of support, stability, and personal resources that have been part of your journey.</li>
            <li><b>🌩️ Storm Cells: Challenges and Difficult Experiences.</b> Challenges, losses, stressful transitions, or periods of uncertainty that required you to adapt, manage difficult circumstances, or carry more than felt manageable.</li>
          </ul>
          <p className="text-sm text-gray-600">
            On your flight path, Tailwinds appear above the line, Clear Skies on the line, and Storm Cells below it. A few words and an
            approximate age are enough, and there are no right or wrong answers.
          </p>
          <button
            type="button"
            onClick={() => setShowExamples((v) => !v)}
            aria-expanded={showExamples}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#c09050]/30 font-semibold text-[#8a5a12] hover:border-[#c09050] text-left"
          >
            {showExamples ? 'Hide' : 'How to complete your log, with examples'}
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${showExamples ? 'rotate-180' : ''}`} />
          </button>
          {showExamples && (
            <div className="space-y-3">
              <p className="font-bold text-gray-900">How to Complete Your Flight Navigation Log</p>
              <p>
                Think about the different stages of your life, from childhood through the present. For each stage, record meaningful Waypoints and
                identify whether they represent Tailwinds, Clear Skies, or Storm Cells. Consider experiences from your personal life, education, work,
                career, relationships, and other areas that have been meaningful to you.
              </p>
              <p>
                You do not need to write a detailed story or explain everything that happened. A few words, a brief description, and an approximate
                age, date, grade, or year are enough to help you identify the experience.
              </p>
              <p>
                There are no right or wrong answers. You do not have to identify something in all three categories for every age group. Include what
                feels important to you, and move at a pace that feels manageable.
              </p>
            </div>
          )}
          {showExamples && (
          <div className="grid lg:grid-cols-3 gap-3">
            {GUIDE_EXAMPLES.map((g) => (
              <div key={g.title} className={`rounded-xl bg-white border ${g.tone} px-4 py-3`}>
                <p className="font-bold text-gray-900 leading-snug">{g.title}</p>
                <p className="text-[13px] text-gray-500 mt-1">{g.intro}</p>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-[14px]">
                  {g.items.map(([b, t]) => (
                    <li key={t}>{b && <b>{b}: </b>}{t}</li>
                  ))}
                </ul>
                {g.outro && <p className="text-[13px] text-gray-500 mt-2">{g.outro}</p>}
              </div>
            ))}
          </div>
          )}
          <div className="rounded-xl bg-white border border-gray-200 px-4 py-3 space-y-2">
            <p className="font-bold text-gray-900">☁️ A Note from Your Co-Pilot</p>
            <p>
              You are not expected to revisit every difficult experience or share details before you feel ready. If a particular life stage or
              experience feels too difficult to describe right now, simply choose <b>Cloud Cover</b>.
            </p>
            <p>
              You remain in control of what you choose to share. This log is meant to help you recognize and organize meaningful moments along
              your journey, not to require you to explain or relive them.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function StrengthPicker({ kind, value, onChange }) {
  const color = kind === 'tail' ? 'bg-[#c09050] border-[#c09050]' : 'bg-gray-600 border-gray-600';
  return (
    <div className="flex items-center gap-1.5" role="radiogroup" aria-label={KINDS[kind].strength}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          className={`w-8 h-8 rounded-full border text-xs font-bold transition-colors ${n <= value ? `${color} text-white` : 'border-gray-300 text-gray-400 bg-white'}`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

function EntryList({ kind, wp, list, onChange, errors, currentAge }) {
  const k = KINDS[kind];
  const setItems = (items) => onChange({ ...list, items, flag: items.length ? '' : list.flag });
  const update = (id, patch) => setItems(list.items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const add = () => setItems([...list.items, { id: newId(), when: 'age', val: '', text: '', strength: kind === 'clear' ? 0 : 3 }]);
  const grades = GRADES.filter((g) => g.age >= wp.from && g.age <= wp.to);
  const birthYear = new Date().getFullYear() - Number(currentAge || 0);
  const remove = (id) => setItems(list.items.filter((it) => it.id !== id));
  const accent = { tail: 'border-[#c09050]/30 bg-[#fbf5ea]', clear: 'border-sky-200 bg-sky-50/60', storm: 'border-gray-200 bg-gray-50' }[kind];

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 ${accent}`}>
      <h3 className="font-bold text-gray-900 text-lg">
        {k.emoji} {k.label} <span className="font-normal text-gray-500 text-sm">({k.sub})</span>
      </h3>
      <p className="text-[15px] text-gray-700 mt-1 leading-relaxed">{k.question}</p>
      <p className="text-sm text-gray-500 mt-1">{ENTRY_HINT}</p>

      <div className="mt-4 space-y-3">
        {list.items.map((it, idx) => {
          const e = errors[`${wp.key}.${kind}.${it.id}`] || {};
          return (
            <div key={it.id} className="relative rounded-xl bg-white border border-gray-200 p-3 sm:p-4">
              <button type="button" onClick={() => remove(it.id)} className="absolute top-0.5 right-0.5 p-2 text-gray-400 hover:text-red-500" aria-label={`Remove ${k.label} ${idx + 1}`}>
                <X className="w-5 h-5" />
              </button>
              <div>
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-gray-600 mb-1 pr-8">When</span>
                  <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-2">
                    <select
                      aria-label="Age, grade or year"
                      value={it.when || 'age'}
                      onChange={(ev) => update(it.id, { when: ev.target.value, val: '' })}
                      className={`${inputClass} border-gray-300 focus:border-[#c09050] px-2 py-2`}
                    >
                      <option value="age">Age</option>
                      {grades.length > 0 && <option value="grade">Grade</option>}
                      <option value="year">Year</option>
                    </select>
                    {(it.when || 'age') === 'grade' ? (
                      <select
                        id={`when-${it.id}`}
                        aria-label="Grade"
                        value={it.val ?? ''}
                        onChange={(ev) => update(it.id, { val: ev.target.value })}
                        className={`${inputClass} ${border(e.age)} px-2 py-2 min-w-0`}
                      >
                        <option value="">Choose a grade</option>
                        {grades.map((g) => <option key={g.label} value={g.label}>{g.label}</option>)}
                      </select>
                    ) : (
                      <input
                        id={`when-${it.id}`}
                        aria-label={(it.when || 'age') === 'year' ? 'Year' : 'Age'}
                        type="number"
                        inputMode="numeric"
                        value={it.val ?? it.age ?? ''}
                        placeholder={(it.when || 'age') === 'year' ? `e.g. ${birthYear + Math.round((wp.from + wp.to) / 2)}` : `${wp.from} to ${wp.to}`}
                        onChange={(ev) => update(it.id, { val: ev.target.value === '' ? '' : Number(ev.target.value) })}
                        className={`${inputClass} ${border(e.age)} px-3 py-2 min-w-0`}
                      />
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <label className="block text-xs font-semibold text-gray-600 mb-1" htmlFor={`text-${it.id}`}>A few words</label>
                <input
                  id={`text-${it.id}`}
                  type="text"
                  maxLength={200}
                  value={it.text}
                  placeholder={{ tail: 'e.g. Summers with my aunt', clear: 'e.g. Settled routine at my first job', storm: 'e.g. Parents separated' }[kind]}
                  onChange={(ev) => update(it.id, { text: ev.target.value })}
                  className={`${inputClass} ${border(e.text)} px-3 py-2`}
                />
              </div>
              {k.strength && (
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="text-xs font-semibold text-gray-600">{k.strength}</span>
                  <StrengthPicker kind={kind} value={it.strength} onChange={(v) => update(it.id, { strength: v })} />
                </div>
              )}
              <ErrorText>{e.age || e.text}</ErrorText>
            </div>
          );
        })}
      </div>

      {list.flag ? (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white border border-gray-200 px-4 py-3 text-sm">
          <span className="text-gray-700">{list.flag === 'cloud' ? '☁️ Cloud Cover: not ready to share this yet' : 'Nothing to add for this period'}</span>
          <button type="button" onClick={() => onChange({ ...list, flag: '' })} className="text-[#a0742f] hover:underline shrink-0">Undo</button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={add} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-gray-300 font-semibold text-gray-800 hover:border-[#c09050]">
            <Plus className="w-4 h-4" /> {k.add}
          </button>
          {!list.items.length && (
            <>
              <button type="button" onClick={() => onChange({ ...list, flag: 'na' })} className="text-sm text-gray-600 hover:underline">Nothing to add</button>
              {k.cloud && (
                <button type="button" onClick={() => onChange({ ...list, flag: 'cloud' })} className="text-sm text-gray-600 hover:underline">☁️ Cloud Cover</button>
              )}
            </>
          )}
        </div>
      )}
      <ErrorText>{errors[`${wp.key}.${kind}`]}</ErrorText>
    </div>
  );
}

function TextQuestion({ id, label, hint, value, onChange, error, required, rows = 5 }) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold text-gray-900 leading-snug">
        {label}
        {required ? <span className="text-[#c09050]"> *</span> : <span className="font-normal text-gray-400"> (optional)</span>}
      </label>
      {hint && <p className="mt-1 text-sm text-gray-500 leading-relaxed">{hint}</p>}
      <textarea id={id} rows={rows} maxLength={10000} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} ${border(error)} mt-3 resize-y`} />
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export default function FlightLogPage() {
  const draft = useRef(loadDraft());
  const [a, setA] = useState(() => draft.current?.a || { name: '', email: '', phone: '', heard: '', service: '', age: '', wp: {} });
  const [step, setStep] = useState(() => draft.current?.step || 0);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | failed
  const [chartOpen, setChartOpen] = useState(false); // phones only: chart folded during the waypoint steps
  const [honeypot, setHoneypot] = useState('');
  const topRef = useRef(null);
  const chartRef = useRef(null);

  const wps = useMemo(() => waypointsForAge(a.age), [a.age]);
  const steps = useMemo(() => ['start', ...wps.map((w) => `wp:${w.key}`), 'zoom', 'tri', 'review'], [wps]);
  const cur = steps[Math.min(step, steps.length - 1)];
  const curWp = cur.startsWith('wp:') ? wps.find((w) => `wp:${w.key}` === cur) : null;
  const wpData = (key) => a.wp[key] || emptyWp();

  const entries = useMemo(
    () =>
      wps.flatMap((w) =>
        KIND_ORDER.flatMap((kind) =>
          wpData(w.key)[kind].items
            .map((it) => ({ ...it, kind, age: entryAge(it, a.age, w) }))
            .filter((it) => it.age != null && it.age >= w.from && it.age <= w.to)
            .map((it) => ({ ...it, label: entryLabel(it, it.age) })),
        ),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [a.wp, a.age, wps],
  );
  const clouds = wps.filter((w) => KIND_ORDER.some((k) => wpData(w.key)[k].flag === 'cloud')).map((w) => w.key);

  useEffect(() => {
    if (status === 'done') return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ a, step, stages: STAGES_VERSION }));
    } catch {
      /* storage unavailable: the form still works, it just won't resume */
    }
  }, [a, step, status]);

  // Editing a field clears its error message, so fixed answers never stay red.
  const clearErrors = (test) =>
    setErrors((e) => {
      const keys = Object.keys(e).filter(test);
      if (!keys.length) return e;
      const n = { ...e };
      keys.forEach((k) => delete n[k]);
      return n;
    });
  const set = (key, val) => {
    setA((s) => ({ ...s, [key]: val }));
    clearErrors((k) => k === key);
  };
  const setWp = (key, patch) => {
    setA((s) => ({ ...s, wp: { ...s.wp, [key]: { ...(s.wp[key] || emptyWp()), ...patch } } }));
    Object.keys(patch).forEach((kind) => clearErrors((k) => k === `${key}.${kind}` || k.startsWith(`${key}.${kind}.`)));
  };

  // If the client lowers their age after moving ahead, keep the step inside the route.
  useEffect(() => {
    if (step > steps.length - 1) setStep(steps.length - 1);
  }, [step, steps.length]);
  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const errorsFor = (name) => {
    const errs = {};
    if (name === 'start') {
      if (!a.name.trim()) errs.name = 'Please add your name.';
      if (!EMAIL_RE.test(a.email.trim())) errs.email = 'Please enter a valid email address.';
      if ((a.phone || '').replace(/\D/g, '').length < 7) errs.phone = 'Please enter your phone number.';
      if (!(a.heard || '').trim()) errs.heard = 'Please let us know.';
      if (!a.service) errs.service = 'Please choose one.';
      const age = Number(a.age);
      if (!Number.isInteger(age) || age < 1 || age > 110) errs.age = 'Please enter your age in years.';
    } else if (name.startsWith('wp:')) {
      const w = wps.find((x) => `wp:${x.key}` === name);
      if (!w) return errs;
      KIND_ORDER.forEach((kind) => {
        const list = wpData(w.key)[kind];
        if (!list.items.length && !list.flag) errs[`${w.key}.${kind}`] = `Add at least one, or choose Nothing to add${KINDS[kind].cloud ? ' or Cloud Cover' : ''}.`;
        list.items.forEach((it) => {
          const e = {};
          const when = it.when || 'age';
          const age = entryAge(it, a.age, w);
          if (age == null) e.age = when === 'grade' ? 'Choose a grade.' : when === 'year' ? 'Add the year, like 1998.' : 'Add the age.';
          else if (age < w.from || age > w.to) {
            e.age = when === 'year'
              ? `${it.val} would be about age ${age}. This stage covers ages ${w.from} to ${w.to}.`
              : `Age should be between ${w.from} and ${w.to}.`;
          }
          if (!it.text.trim()) e.text = 'Add a few words, or remove this one.';
          if (e.age || e.text) errs[`${w.key}.${kind}.${it.id}`] = e;
        });
      });
    } else if (name === 'tri') {
      TRI.forEach((q) => { if (!(a[q.key] || '').trim()) errs[q.key] = 'This question is required.'; });
    }
    return errs;
  };

  const goTo = (i) => {
    setErrors({});
    setStep(i);
    scrollTop();
  };

  const next = () => {
    const errs = errorsFor(cur);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    goTo(Math.min(step + 1, steps.length - 1));
  };

  const submit = async () => {
    for (let i = 0; i < steps.length; i++) {
      const errs = errorsFor(steps[i]);
      if (Object.keys(errs).length) {
        setStep(i);
        setErrors(errs);
        scrollTop();
        return;
      }
    }
    if (!ENDPOINT) {
      // Demo mode: nothing is sent anywhere.
      setStatus('done');
      scrollTop();
      return;
    }
    setStatus('sending');
    try {
      const payload = {
        form: 'flight-log',
        name: a.name.trim(),
        email: a.email.trim(),
        phone: (a.phone || '').trim(),
        heard: (a.heard || '').trim(),
        service: a.service,
        age: Number(a.age),
        waypoints: wps.map((w) => {
          const d = wpData(w.key);
          const pick = (l) => ({
            flag: l.flag,
            items: l.items.map((it) => {
              const age = entryAge(it, a.age, w);
              return { age, when: it.when || 'age', label: entryLabel(it, age), text: it.text.trim(), strength: it.strength };
            }),
          });
          return { key: w.key, name: w.name, storm: pick(d.storm), tail: pick(d.tail), clear: pick(d.clear || emptyList()), needs: d.needs.trim() };
        }),
        website: honeypot,
      };
      [...ZOOM, ...TRI].forEach((q) => { payload[q.key] = (a[q.key] || '').trim(); });
      let data;
      try {
        const res = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(payload) });
        data = await res.json();
      } catch (err) {
        // Google sometimes saves the log but the browser loses its reply on the way back.
        // If the device is online, the request went out, so treat it as received
        // (a repeat within 10 minutes is ignored by the intake script anyway).
        if (typeof navigator !== 'undefined' && navigator.onLine === false) throw err;
        data = { ok: true };
      }
      if (!data.ok) throw new Error(data.error || 'Submit failed');
      setStatus('done');
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      scrollTop();
    } catch {
      setStatus('failed');
    }
  };

  const showChart = cur.startsWith('wp:') || cur === 'review' || status === 'done';
  const foldable = cur.startsWith('wp:') && status !== 'done';
  const chart = (
    <div className="rounded-3xl border border-gray-200 bg-white shadow-xl p-4 sm:p-5">
      <div className={`flex items-center justify-between gap-3 ${foldable && !chartOpen ? 'lg:mb-3' : 'mb-3'}`}>
        <h2 className="font-black text-black text-lg">
          ✈️ Your Flight Path
          {foldable && !chartOpen && (
            <span className="lg:hidden font-normal text-sm text-gray-500 ml-2">
              {entries.length ? `${entries.length} moment${entries.length === 1 ? '' : 's'} plotted` : 'builds as you add'}
            </span>
          )}
        </h2>
        {(cur === 'review' || status === 'done') && entries.length > 0 && (
          <button type="button" onClick={() => downloadChart(chartRef.current)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#a0742f] hover:underline">
            <Download className="w-4 h-4" /> Save image
          </button>
        )}
        {foldable && (
          <button
            type="button"
            onClick={() => setChartOpen((v) => !v)}
            aria-expanded={chartOpen}
            className="lg:hidden inline-flex items-center gap-1 text-sm font-semibold text-[#a0742f]"
          >
            {chartOpen ? 'Hide' : 'Show'}
            <ChevronDown className={`w-4 h-4 transition-transform ${chartOpen ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
      <div className={foldable && !chartOpen ? 'hidden lg:block' : ''}>
        <FlightPathChart ref={chartRef} waypoints={wps} entries={entries} clouds={clouds} compact={cur.startsWith('wp:')} />
      </div>
    </div>
  );

  return (
    <>
      <title>Flight Navigation Log | MANIFEST | The Peace Practice</title>
      <meta name="robots" content="noindex, nofollow" />

      <div className="bg-white min-h-screen font-[system-ui]">
        <div className="bg-gradient-to-br from-black to-[#2a2016] pt-40 sm:pt-48 pb-12 sm:pb-14">
          <div className="max-w-3xl mx-auto px-5 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4a84b] mb-3">MANIFEST Coaching</p>
            <h1 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">✈️ Your Flight Navigation Log</h1>
            <p className="text-white/70 text-base max-w-xl mx-auto">Map where you've been, so we can chart where you're going.</p>
          </div>
        </div>

        <div ref={topRef} className={`${cur === 'start' || cur === 'zoom' || cur === 'tri' ? 'max-w-3xl' : cur === 'review' || status === 'done' ? 'max-w-5xl' : 'max-w-6xl'} mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-28`}>
          {status === 'done' ? (
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#c09050]/25 bg-gradient-to-r from-[#c09050]/10 to-[#d4a84b]/10 p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-[#c09050] to-[#d4a84b] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <CheckCircle className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-black mb-2">Your log has been received</h2>
                <p className="text-gray-600 max-w-md mx-auto">
                  Thank you for taking the time to map your journey. Ayana will review it before your session.
                </p>
                {!ENDPOINT && <p className="mt-3 text-xs text-gray-500">Demo version: nothing was sent or saved.</p>}
              </div>
              {chart}
            </div>
          ) : (
            <>
              <div className="mb-8">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-semibold text-gray-900">Step {step + 1} of {steps.length}</span>
                  <span className="text-gray-500 truncate ml-3">
                    {curWp ? `Waypoint ${curWp.letter}: ${curWp.name}` : { start: 'Before You Take Off', zoom: 'Zoom Out', tri: 'Tri-Hurdle Coordinates', review: 'Review Your Flight Path' }[cur]}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#c09050] to-[#d4a84b] transition-all duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
                </div>
              </div>

              {cur === 'start' && <WelcomeGuide />}

              <div className={showChart && cur !== 'review' ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8 lg:items-start' : ''}>
                {showChart && cur !== 'review' && <div className="mb-6 lg:mb-0 lg:order-2 lg:sticky lg:top-28">{chart}</div>}

                <div className="rounded-3xl border border-gray-200 shadow-xl p-5 sm:p-8 lg:order-1">
                  {cur === 'start' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-black text-black">✈️ Before You Take Off</h2>
                      <p className="mt-2 text-gray-600">Let's take a trip to prepare for transformation!</p>
                      <div className="mt-8 space-y-6">
                        {[
                          { key: 'name', label: 'Your full name', type: 'text', ac: 'name' },
                          { key: 'email', label: 'Your email address', type: 'email', ac: 'email' },
                          { key: 'phone', label: 'Your phone number', type: 'tel', ac: 'tel' },
                          { key: 'heard', label: 'How did you hear about The Peace Practice / MANIFEST Coaching (Ayana)?', type: 'text', ac: 'off' },
                        ].map((f) => (
                          <div key={f.key}>
                            <label htmlFor={`fl-${f.key}`} className="block font-semibold text-gray-900">{f.label} <span className="text-[#c09050]">*</span></label>
                            <input id={`fl-${f.key}`} type={f.type} autoComplete={f.ac} maxLength={200} value={a[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} className={`${inputClass} ${border(errors[f.key])} mt-2`} />
                            <ErrorText>{errors[f.key]}</ErrorText>
                          </div>
                        ))}
                        <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-6">
                          <div>
                            <label htmlFor="fl-service" className="block font-semibold text-gray-900">Which program is this for? <span className="text-[#c09050]">*</span></label>
                            <select id="fl-service" value={a.service} onChange={(e) => set('service', e.target.value)} className={`${inputClass} ${border(errors.service)} mt-2`}>
                              <option value="">Choose one</option>
                              {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <ErrorText>{errors.service}</ErrorText>
                          </div>
                          <div>
                            <label htmlFor="fl-age" className="block font-semibold text-gray-900">Your age <span className="text-[#c09050]">*</span></label>
                            <input id="fl-age" type="number" inputMode="numeric" min="1" max="110" value={a.age} onChange={(e) => set('age', e.target.value === '' ? '' : Number(e.target.value))} className={`${inputClass} ${border(errors.age)} mt-2`} />
                            <ErrorText>{errors.age}</ErrorText>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500">Your age sets the Waypoints on your route, so you only see the stages you've lived.</p>
                      </div>
                    </>
                  )}

                  {curWp && (
                    <>
                      <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#a0742f]">Waypoint {curWp.letter} · {curWp.from === 0 ? curWp.range : `Ages ${curWp.from} to ${curWp.to}`}</p>
                      <h2 className="mt-1 text-2xl sm:text-3xl font-black text-black">{curWp.emoji} {curWp.name}</h2>
                      <p className="mt-2 text-gray-600">{WAYPOINT_INTRO}</p>
                      <div className="mt-6 space-y-5">
                        {KIND_ORDER.map((kind) => (
                          <EntryList key={kind} kind={kind} wp={curWp} list={wpData(curWp.key)[kind]} onChange={(l) => setWp(curWp.key, { [kind]: l })} errors={errors} currentAge={a.age} />
                        ))}
                        <TextQuestion id={`needs-${curWp.key}`} label={`🔒 ${NEEDS_QUESTION}`} value={wpData(curWp.key).needs} onChange={(v) => setWp(curWp.key, { needs: v })} rows={4} />
                      </div>
                    </>
                  )}

                  {cur === 'zoom' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-black text-black">🔭 Zoom Out</h2>
                      <p className="mt-2 text-gray-600">✈️ Your Flight Path: Looking at the Journey as a Whole</p>
                      <div className="mt-8 space-y-8">
                        {ZOOM.map((q) => <TextQuestion key={q.key} id={q.key} label={q.label} hint={q.hint} value={a[q.key] || ''} onChange={(v) => set(q.key, v)} />)}
                      </div>
                    </>
                  )}

                  {cur === 'tri' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-black text-black">🧭 Your Tri-Hurdle Coordinates</h2>
                      <div className="mt-3 space-y-2 text-gray-600 leading-relaxed">
                        {TRI_INTRO.map((t) => <p key={t}>{t}</p>)}
                      </div>
                      <div className="mt-8 space-y-8">
                        {TRI.map((q) => <TextQuestion key={q.key} id={q.key} label={q.label} hint={q.hint} value={a[q.key] || ''} onChange={(v) => set(q.key, v)} error={errors[q.key]} required rows={2} />)}
                      </div>
                    </>
                  )}

                  {cur === 'review' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-black text-black">🗺️ Review Your Flight Path</h2>
                      <p className="mt-2 text-gray-600">
                        Here is your journey so far, from Departure to today. Tap any dot to see that moment. If something is missing, go back and add it.
                      </p>
                      <div className="mt-6">{chart}</div>
                    </>
                  )}

                  <div className="absolute -left-[9999px]" aria-hidden="true">
                    <label>Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label>
                  </div>

                  {status === 'failed' && (
                    <p className="mt-6 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 flex gap-2">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      Something went wrong and your log was not sent. Your answers are still here. Please try again in a moment.
                    </p>
                  )}

                  <div className="mt-10 flex items-center justify-between gap-3">
                    {step > 0 ? (
                      <button type="button" onClick={() => goTo(step - 1)} className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50">
                        <ChevronLeft className="w-5 h-5" /> Back
                      </button>
                    ) : <span />}
                    {cur === 'review' ? (
                      <button type="button" onClick={submit} disabled={status === 'sending'} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#c09050] to-[#d4a84b] text-white font-bold shadow-lg hover:shadow-xl disabled:opacity-60">
                        {status === 'sending' ? 'Sending...' : (<>Submit my log <Send className="w-4 h-4" /></>)}
                      </button>
                    ) : (
                      <button type="button" onClick={next} className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-black text-white font-bold hover:bg-gray-900">
                        Next <ChevronRight className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-6 text-xs text-gray-500 flex items-start gap-2 leading-relaxed max-w-3xl">
                <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                Your answers go privately to Ayana and are not published anywhere. Until you submit, a draft is kept in this browser so you can come back and
                finish later. If you are on a shared computer, please complete the log in one sitting.
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
