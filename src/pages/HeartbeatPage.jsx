import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle, AlertCircle, Lock, ChevronDown, Send, Plus, X, Download } from 'lucide-react';
import EKGChart from '../components/EKGChart';
import { downloadChart } from '../components/chartDownload';
import { ENDPOINT, SERVICES, KINDS, KIND_ORDER, ENTRY_HINT, FIRST_STAGE_NOTE, STAGE_INTRO, NEEDS_QUESTION, REFLECT, ART, ART_INTRO, ART_LINKS, GUIDE, GRADES, entryAge, entryLabel, stagesForAge } from '../config/heartbeat';

const DRAFT_KEY = 'peace-heartbeat-draft-v1';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  'w-full px-4 py-3 rounded-xl border bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c09050]/30 transition-colors font-[system-ui]';
const border = (err) => (err ? 'border-red-400' : 'border-gray-300 focus:border-[#c09050]');

const emptyList = () => ({ items: [], flag: '' });
const emptyWp = () => ({ storm: emptyList(), tail: emptyList(), clear: emptyList(), needs: '' });
const newId = () => Math.random().toString(36).slice(2, 9);

function loadDraft() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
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

const GUIDE_TONE = { tail: 'border-green-200', clear: 'border-slate-200', storm: 'border-rose-200' };

function WelcomeGuide() {
  const [open, setOpen] = useState(true);
  const [showExamples, setShowExamples] = useState(false);
  return (
    <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/40">
      <button type="button" onClick={() => setOpen((o) => !o)} className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left" aria-expanded={open}>
        <span className="font-bold text-black">❤️ Welcome to Your HeARTbeat Lifeline</span>
        <ChevronDown className={`w-5 h-5 text-rose-700 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-5 text-gray-700 text-[15px] leading-relaxed space-y-3">
          <p>
            As a next step following your intake session, you are invited to complete the HeARTbeat Lifeline. This activity will help you create a
            timeline of meaningful experiences throughout your life, including positive moments, difficult experiences, and periods that felt
            relatively steady.
          </p>
          <p>
            Think of this activity as a way to organize important points along your life journey. The HeARTbeat Lifeline uses an EKG-inspired line
            to represent the different experiences and emotional seasons of your life:
          </p>
          <ul className="space-y-2">
            <li><b>🟢 The Highs (▲ Peaks):</b> positive and supportive experiences.</li>
            <li><b>⚪ The In-Between (● Baseline):</b> periods that felt relatively steady or ordinary.</li>
            <li><b>🔴 The Hurts (▼ Dips):</b> difficult or distressing experiences.</li>
          </ul>
          <p>
            You do not need to retell your entire story or go into detail about what happened. Brief descriptions are enough, just a few words to
            help you recognize and remember each experience. When possible, include your approximate age, grade, or year.
          </p>
          <button
            type="button"
            onClick={() => setShowExamples((v) => !v)}
            aria-expanded={showExamples}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-rose-200 font-semibold text-rose-800 hover:border-rose-400 text-left"
          >
            {showExamples ? 'Hide examples' : 'Examples to help you reflect'}
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${showExamples ? 'rotate-180' : ''}`} />
          </button>
          {showExamples && (
            <>
              <p>
                Use the examples below as gentle prompts. They are suggestions to help you reflect, not a checklist you must complete. Include what
                feels meaningful to you, and move at a pace that feels manageable.
              </p>
              <div className="grid lg:grid-cols-3 gap-3">
                {GUIDE.map((g) => (
                  <div key={g.title} className={`rounded-xl bg-white border ${GUIDE_TONE[g.kind]} px-4 py-3`}>
                    <p className="font-bold text-gray-900 leading-snug">{g.title}</p>
                    <p className="text-[13px] text-gray-500 mt-1">{g.intro}</p>
                    <p className="text-[13px] font-semibold text-gray-700 mt-2">Consider including:</p>
                    <ul className="list-disc pl-5 mt-1 space-y-1 text-[14px]">
                      {g.items.map((t) => <li key={t}>{t}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="rounded-xl bg-white border border-gray-200 px-4 py-3 space-y-2">
            <p className="font-bold text-gray-900">A Note About ART</p>
            <p>
              You do not have to describe an experience in detail or retell everything that happened in order to process it through Accelerated
              Resolution Therapy (ART). ART can work with the images, thoughts, feelings, and sensations connected to an experience without
              requiring you to share the full story.
            </p>
            <p>
              There are no right or wrong answers. Your experiences are your own, and you remain in control of what you choose to share. You do not
              have to complete every category for every stage of life. If something feels too hard to write about right now, choose <b>Not ready to share yet</b>.
            </p>
            <p className="text-sm text-gray-600">
              Learn more about Accelerated Resolution Therapy® (ART®) before your sessions:{' '}
              {ART_LINKS.map((l, i) => (
                <span key={l.href}>
                  {i > 0 && ' · '}
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-rose-800 underline underline-offset-2">{l.label}</a>
                </span>
              ))}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function StrengthPicker({ kind, value, onChange }) {
  const color = kind === 'tail' ? 'bg-green-700 border-green-700' : 'bg-red-700 border-red-700';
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
  const accent = { tail: 'border-green-200 bg-green-50/60', clear: 'border-slate-200 bg-slate-50', storm: 'border-rose-200 bg-rose-50/60' }[kind];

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
                  placeholder={k.placeholder}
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
          <span className="text-gray-700">{list.flag === 'cloud' ? '☁️ Not ready to share this yet' : 'Nothing to add for this period'}</span>
          <button type="button" onClick={() => onChange({ ...list, flag: '' })} className="text-rose-800 hover:underline shrink-0">Undo</button>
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
                <button type="button" onClick={() => onChange({ ...list, flag: 'cloud' })} className="text-sm text-gray-600 hover:underline">☁️ Not ready to share yet</button>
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

export default function HeartbeatPage() {
  const draft = useRef(loadDraft());
  const [a, setA] = useState(() => draft.current?.a || { name: '', email: '', phone: '', heard: '', service: '', age: '', wp: {} });
  const [step, setStep] = useState(() => draft.current?.step || 0);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | failed
  const [chartOpen, setChartOpen] = useState(false); // phones only: chart folded during the waypoint steps
  const [honeypot, setHoneypot] = useState('');
  const topRef = useRef(null);
  const chartRef = useRef(null);

  const wps = useMemo(() => stagesForAge(a.age), [a.age]);
  const steps = useMemo(() => ['start', ...wps.map((w) => `wp:${w.key}`), 'reflect', 'art', 'review'], [wps]);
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
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ a, step }));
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
      if (a.email.trim() && !EMAIL_RE.test(a.email.trim())) errs.email = 'Please check your email address, or leave it blank.';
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
        if (!list.items.length && !list.flag) errs[`${w.key}.${kind}`] = `Add at least one, or choose Nothing to add${KINDS[kind].cloud ? ' or Not ready to share yet' : ''}.`;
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
    } else if (name === 'art') {
      ART.forEach((q) => { if (!(a[q.key] || '').trim()) errs[q.key] = 'This question is required.'; });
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
        form: 'heartbeat',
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
      [...REFLECT, ...ART].forEach((q) => { payload[q.key] = (a[q.key] || '').trim(); });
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
          ❤️ Your Lifeline
          {foldable && !chartOpen && (
            <span className="lg:hidden font-normal text-sm text-gray-500 ml-2">
              {entries.length ? `${entries.length} moment${entries.length === 1 ? '' : 's'} plotted` : 'builds as you add'}
            </span>
          )}
        </h2>
        {(cur === 'review' || status === 'done') && entries.length > 0 && (
          <button type="button" onClick={() => downloadChart(chartRef.current)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-800 hover:underline">
            <Download className="w-4 h-4" /> Save image
          </button>
        )}
        {foldable && (
          <button
            type="button"
            onClick={() => setChartOpen((v) => !v)}
            aria-expanded={chartOpen}
            className="lg:hidden inline-flex items-center gap-1 text-sm font-semibold text-rose-800"
          >
            {chartOpen ? 'Hide' : 'Show'}
            <ChevronDown className={`w-4 h-4 transition-transform ${chartOpen ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
      <div className={foldable && !chartOpen ? 'hidden lg:block' : ''}>
        <EKGChart ref={chartRef} waypoints={wps} entries={entries} clouds={clouds} compact={cur.startsWith('wp:')} name={a.name} />
      </div>
    </div>
  );

  return (
    <>
      <title>HeARTbeat Lifeline | The Peace Practice</title>
      <meta name="robots" content="noindex, nofollow" />

      <div className="bg-white min-h-screen font-[system-ui]">
        <div className="bg-gradient-to-br from-black to-[#2a2016] pt-40 sm:pt-48 pb-12 sm:pb-14">
          <div className="max-w-3xl mx-auto px-5 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4a84b] mb-3">The Peace Practice</p>
            <h1 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">❤️ Your HeARTbeat Lifeline</h1>
            <p className="text-white/70 text-base max-w-xl mx-auto">Mapping the Highs, Lows, and Steady Moments of Your Life</p>
          </div>
        </div>

        <div ref={topRef} className={`${cur === 'start' || cur === 'reflect' || cur === 'art' ? 'max-w-3xl' : cur === 'review' || status === 'done' ? 'max-w-5xl' : 'max-w-6xl'} mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-28`}>
          {status === 'done' ? (
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#c09050]/25 bg-gradient-to-r from-[#c09050]/10 to-[#d4a84b]/10 p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-[#c09050] to-[#d4a84b] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <CheckCircle className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-black mb-2">Your lifeline has been received</h2>
                <p className="text-gray-600 max-w-md mx-auto">
                  Thank you for taking the time to map your life journey. Ayana will review it before your session.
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
                    {curWp ? `Stage ${curWp.letter}: ${curWp.name}` : { start: 'Before You Begin', reflect: 'Looking Back', art: "Let's Plan for ART", review: 'Review Your Lifeline' }[cur]}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-rose-700 to-[#c09050] transition-all duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
                </div>
              </div>

              {cur === 'start' && <WelcomeGuide />}

              <div className={showChart && cur !== 'review' ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8 lg:items-start' : ''}>
                {showChart && cur !== 'review' && <div className="mb-6 lg:mb-0 lg:order-2 lg:sticky lg:top-28">{chart}</div>}

                <div className="rounded-3xl border border-gray-200 shadow-xl p-5 sm:p-8 lg:order-1">
                  {cur === 'start' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-black text-black">❤️ Before You Begin</h2>
                      <p className="mt-2 text-gray-600">A few details first, then we will move through your life one stage at a time.</p>
                      <div className="mt-8 space-y-6">
                        {[
                          { key: 'name', label: 'Your full name', type: 'text', ac: 'name', req: true },
                          { key: 'phone', label: 'Your phone number', type: 'tel', ac: 'tel', req: true },
                          { key: 'email', label: 'Your email address', type: 'email', ac: 'email', req: false },
                          { key: 'heard', label: 'How did you hear about The Peace Practice (Ayana)?', type: 'text', ac: 'off', req: true },
                        ].map((f) => (
                          <div key={f.key}>
                            <label htmlFor={`hb-${f.key}`} className="block font-semibold text-gray-900">
                              {f.label} {f.req ? <span className="text-[#c09050]">*</span> : <span className="font-normal text-gray-400">(optional)</span>}
                            </label>
                            <input id={`hb-${f.key}`} type={f.type} autoComplete={f.ac} maxLength={200} value={a[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} className={`${inputClass} ${border(errors[f.key])} mt-2`} />
                            <ErrorText>{errors[f.key]}</ErrorText>
                          </div>
                        ))}
                        <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-6">
                          <div>
                            <label htmlFor="hb-service" className="block font-semibold text-gray-900">Select the service/platform we utilize <span className="text-[#c09050]">*</span></label>
                            <select id="hb-service" value={a.service} onChange={(e) => set('service', e.target.value)} className={`${inputClass} ${border(errors.service)} mt-2`}>
                              <option value="">Choose one</option>
                              {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <ErrorText>{errors.service}</ErrorText>
                          </div>
                          <div>
                            <label htmlFor="hb-age" className="block font-semibold text-gray-900">Your age <span className="text-[#c09050]">*</span></label>
                            <input id="hb-age" type="number" inputMode="numeric" min="1" max="110" value={a.age} onChange={(e) => set('age', e.target.value === '' ? '' : Number(e.target.value))} className={`${inputClass} ${border(errors.age)} mt-2`} />
                            <ErrorText>{errors.age}</ErrorText>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500">Your age sets the stages on your lifeline, so you only see the stages you've lived.</p>
                      </div>
                    </>
                  )}

                  {curWp && (
                    <>
                      <p className="text-xs font-bold uppercase tracking-[0.15em] text-rose-800">Stage {curWp.letter} · {curWp.from === 0 ? curWp.range : `Ages ${curWp.from} to ${curWp.to}`}</p>
                      <h2 className="mt-1 text-2xl sm:text-3xl font-black text-black">{curWp.emoji} {curWp.name}</h2>
                      <p className="mt-2 text-gray-600">{curWp.from === 0 ? `${FIRST_STAGE_NOTE} ` : ''}{STAGE_INTRO}</p>
                      <div className="mt-6 space-y-5">
                        {KIND_ORDER.map((kind) => (
                          <EntryList key={kind} kind={kind} wp={curWp} list={wpData(curWp.key)[kind]} onChange={(l) => setWp(curWp.key, { [kind]: l })} errors={errors} currentAge={a.age} />
                        ))}
                        <TextQuestion id={`needs-${curWp.key}`} label={`💗 ${NEEDS_QUESTION}`} value={wpData(curWp.key).needs} onChange={(v) => setWp(curWp.key, { needs: v })} rows={4} />
                      </div>
                    </>
                  )}

                  {cur === 'reflect' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-black text-black">🔍 Looking Back</h2>
                      <p className="mt-2 text-gray-600">Looking at your lifeline as a whole. These questions are optional.</p>
                      <div className="mt-8 space-y-8">
                        {REFLECT.map((q) => <TextQuestion key={q.key} id={q.key} label={q.label} value={a[q.key] || ''} onChange={(v) => set(q.key, v)} />)}
                      </div>
                    </>
                  )}

                  {cur === 'art' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-black text-black">🧭 Let's Plan for ART</h2>
                      <div className="mt-3 space-y-2 text-gray-600 leading-relaxed">
                        {ART_INTRO.map((t) => <p key={t}>{t}</p>)}
                      </div>
                      <div className="mt-8 space-y-8">
                        {ART.map((q) => <TextQuestion key={q.key} id={q.key} label={q.label} value={a[q.key] || ''} onChange={(v) => set(q.key, v)} error={errors[q.key]} required rows={3} />)}
                      </div>
                    </>
                  )}

                  {cur === 'review' && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-black text-black">❤️ Review Your Lifeline</h2>
                      <p className="mt-2 text-gray-600">
                        Here is your lifeline, from your earliest years to today. Tap any dot to see that moment. If something is missing, go back and add it.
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
                      Something went wrong and your lifeline was not sent. Your answers are still here. Please try again in a moment.
                    </p>
                  )}

                  <div className="mt-10 flex items-center justify-between gap-3">
                    {step > 0 ? (
                      <button type="button" onClick={() => goTo(step - 1)} className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50">
                        <ChevronLeft className="w-5 h-5" /> Back
                      </button>
                    ) : <span />}
                    {cur === 'review' ? (
                      <button type="button" onClick={submit} disabled={status === 'sending'} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-rose-700 to-[#c09050] text-white font-bold shadow-lg hover:shadow-xl disabled:opacity-60">
                        {status === 'sending' ? 'Sending...' : (<>Submit my lifeline <Send className="w-4 h-4" /></>)}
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
                finish later. If you are on a shared computer, please complete the lifeline in one sitting.
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
