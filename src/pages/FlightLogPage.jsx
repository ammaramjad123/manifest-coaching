import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle, AlertCircle, Lock, ChevronDown, Send } from 'lucide-react';
import { ENDPOINT, SECTIONS } from '../config/flightLog';

const DRAFT_KEY = 'manifest-flight-log-draft';
const MAX_LEN = 10000;

const inputClass =
  'w-full px-4 py-3 rounded-xl border bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c09050]/30 transition-colors font-[system-ui]';

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function WelcomeGuide() {
  const [open, setOpen] = useState(true);
  return (
    <div className="mb-8 rounded-2xl border border-[#c09050]/25 bg-[#c09050]/5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
        aria-expanded={open}
      >
        <span className="font-bold text-black">How to complete your Flight Navigation Log</span>
        <ChevronDown className={`w-5 h-5 text-[#c09050] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-5 text-gray-700 text-[15px] leading-relaxed space-y-4 [&_strong]:text-gray-900">
          <p>
            Your life experiences have helped shape the person you are today. This log is an opportunity to look back at your journey,
            recognize what has supported you, and identify experiences that may still influence how you navigate life today.
          </p>
          <p>For each stage of your life, from childhood through the present, record the moments that stand out to you:</p>
          <div className="space-y-3">
            <div>
              <p className="font-bold text-gray-900">💨 Tailwinds: the people, experiences and moments that helped you move forward</p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li><strong>Supportive connections:</strong> family, friends, mentors, teachers, partners or colleagues who helped you feel safe, understood or valued.</li>
                <li><strong>Rest and meaningful experiences:</strong> holidays, celebrations, travel, traditions, meaningful firsts, hobbies and restorative time.</li>
                <li><strong>Growth and milestones:</strong> educational, professional, financial, athletic or creative achievements, personal breakthroughs, spiritual support and steps toward recovery or change.</li>
              </ul>
            </div>
            <div>
              <p className="font-bold text-gray-900">⛈️ Storm Cells: the challenges that made the journey more difficult</p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li><strong>Major stressors:</strong> bullying, discrimination, coercion, workplace conflict, social rejection, community violence, displacement or sudden career disruption.</li>
                <li><strong>Overload and instability:</strong> financial strain, frequent moves, unstable living or work environments, family conflict, heavy caregiving, or always having to be the responsible one.</li>
                <li><strong>Major disruptions and losses:</strong> grief, separation, divorce, custody changes, serious illness, hospitalization, violence, abuse, neglect, pregnancy loss, adoption or foster care, addiction, incarceration, abandonment or housing instability.</li>
              </ul>
            </div>
          </div>
          <p>
            You do not need to write a detailed story. A few words, a brief description, or an approximate age is enough. There are no right
            or wrong answers, so include what feels important and move at a pace that feels manageable.
          </p>
          <p className="rounded-xl bg-white border border-gray-200 px-4 py-3">
            ☁️ <strong>A note from your Co-Pilot:</strong> you are not expected to revisit every difficult experience or share details before
            you feel ready. If a life stage or experience feels too difficult to describe right now, simply write <strong>Cloud Cover</strong>.
            We can decide together whether and when it is helpful to explore further during coaching.
          </p>
        </div>
      )}
    </div>
  );
}

function Field({ q, value, error, onChange }) {
  const id = `fl-${q.key}`;
  const border = error ? 'border-red-400' : 'border-gray-300 focus:border-[#c09050]';
  let control;
  if (q.type === 'paragraph') {
    control = (
      <textarea id={id} rows={5} maxLength={MAX_LEN} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} ${border} resize-y min-h-[130px]`} />
    );
  } else if (q.type === 'select') {
    control = (
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} ${border}`}>
        <option value="">Choose one</option>
        {q.options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    );
  } else {
    control = (
      <input
        id={id}
        type={q.type === 'email' ? 'email' : 'text'}
        autoComplete={q.autoComplete}
        maxLength={300}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} ${border}`}
      />
    );
  }
  return (
    <div>
      <label htmlFor={id} className="block font-semibold text-gray-900 leading-snug">
        {q.label}
        {q.required ? <span className="text-[#c09050]"> *</span> : <span className="font-normal text-gray-400"> (optional)</span>}
      </label>
      {q.hint && <p className="mt-1 text-sm text-gray-500 leading-relaxed">{q.hint}</p>}
      <div className="mt-3">{control}</div>
      <div className="mt-1.5 flex items-center justify-between gap-3 min-h-[20px]">
        {error ? (
          <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="w-4 h-4" />{error}</p>
        ) : <span />}
        {q.naShortcut && !value && (
          <button type="button" onClick={() => onChange('N/A')} className="text-sm text-[#c09050] hover:underline shrink-0">
            Nothing to add (N/A)
          </button>
        )}
      </div>
    </div>
  );
}

export default function FlightLogPage() {
  const draft = useRef(loadDraft());
  const [answers, setAnswers] = useState(() => draft.current?.answers || {});
  const [step, setStep] = useState(() => Math.min(draft.current?.step || 0, SECTIONS.length - 1));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | failed
  const [honeypot, setHoneypot] = useState('');
  const topRef = useRef(null);

  const section = SECTIONS[step];
  const isLast = step === SECTIONS.length - 1;

  useEffect(() => {
    if (status === 'done') return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, step }));
    } catch {
      /* storage unavailable: the form still works, it just won't resume */
    }
  }, [answers, step, status]);

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const setAnswer = (key, val) => {
    setAnswers((a) => ({ ...a, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (sec) => {
    const errs = {};
    sec.questions.forEach((q) => {
      const v = (answers[q.key] || '').trim();
      if (q.required && !v) errs[q.key] = q.naShortcut ? 'Please add something, or type N/A.' : 'This question is required.';
      else if (q.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errs[q.key] = 'Please enter a valid email address.';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (!validate(section)) return;
    setStep((s) => s + 1);
    scrollTop();
  };

  const back = () => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
    scrollTop();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate(section)) return;
    for (let i = 0; i < SECTIONS.length; i++) {
      const missing = SECTIONS[i].questions.some((q) => q.required && !(answers[q.key] || '').trim());
      if (missing) {
        setStep(i);
        validate(SECTIONS[i]);
        scrollTop();
        return;
      }
    }
    if (!ENDPOINT) {
      setStatus('failed');
      return;
    }
    setStatus('sending');
    try {
      const payload = {};
      SECTIONS.forEach((s) => s.questions.forEach((q) => { payload[q.key] = (answers[q.key] || '').trim(); }));
      payload.website = honeypot;
      // text/plain keeps this a "simple" request, which Apps Script web apps accept cross-origin.
      const res = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(payload) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Submit failed');
      setStatus('done');
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      scrollTop();
    } catch {
      setStatus('failed');
    }
  };

  return (
    <>
      <title>Flight Navigation Log | MANIFEST | The Peace Practice</title>
      <meta name="robots" content="noindex, nofollow" />

      <div className="bg-white min-h-screen font-[system-ui]">
        <div className="bg-gradient-to-br from-black to-[#2a2016] pt-40 sm:pt-48 pb-12 sm:pb-14">
          <div className="max-w-3xl mx-auto px-5 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4a84b] mb-3">MANIFEST</p>
            <h1 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">✈️ Your Flight Navigation Log</h1>
            <p className="text-white/70 text-base max-w-xl mx-auto">
              A look back at your journey, to prepare for transformation.
            </p>
          </div>
        </div>

        <div ref={topRef} className="max-w-3xl mx-auto px-5 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-28">
          {status === 'done' ? (
            <div className="rounded-3xl border border-[#c09050]/25 bg-gradient-to-r from-[#c09050]/10 to-[#d4a84b]/10 p-8 sm:p-10 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-[#c09050] to-[#d4a84b] rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-black mb-3">Your log has been received</h2>
              <p className="text-gray-600 max-w-md mx-auto">
                Thank you for taking the time to reflect on your journey. Ayana will review it before your session.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              {/* Progress */}
              <div className="mb-8">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-semibold text-gray-900">Step {step + 1} of {SECTIONS.length}</span>
                  <span className="text-gray-500 truncate ml-3">{section.title}</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#c09050] to-[#d4a84b] transition-all duration-500"
                    style={{ width: `${((step + 1) / SECTIONS.length) * 100}%` }}
                  />
                </div>
              </div>

              {step === 0 && <WelcomeGuide />}

              <div className="rounded-3xl border border-gray-200 shadow-xl p-6 sm:p-8">
                <h2 className="text-2xl sm:text-3xl font-black text-black leading-tight">
                  <span className="mr-2" aria-hidden="true">{section.emoji}</span>
                  {section.title}
                </h2>
                {section.intro && <p className="mt-2 text-gray-600 leading-relaxed">{section.intro}</p>}

                <div className="mt-8 space-y-8">
                  {section.questions.map((q) => (
                    <Field key={q.key} q={q} value={answers[q.key] || ''} error={errors[q.key]} onChange={(v) => setAnswer(q.key, v)} />
                  ))}
                </div>

                {/* Spam trap: hidden from people, filled in by bots */}
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label>
                </div>

                {status === 'failed' && (
                  <p className="mt-6 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 flex gap-2">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    Something went wrong and your log was not sent. Your answers are still here. Please try again in a moment, or email partnership@thepeacepractice.me.
                  </p>
                )}

                <div className="mt-10 flex items-center justify-between gap-3">
                  {step > 0 ? (
                    <button type="button" onClick={back} className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50">
                      <ChevronLeft className="w-5 h-5" /> Back
                    </button>
                  ) : <span />}
                  {isLast ? (
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#c09050] to-[#d4a84b] text-white font-bold shadow-lg hover:shadow-xl disabled:opacity-60"
                    >
                      {status === 'sending' ? 'Sending...' : (<>Submit my log <Send className="w-4 h-4" /></>)}
                    </button>
                  ) : (
                    <button type="button" onClick={next} className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-black text-white font-bold hover:bg-gray-900">
                      Next <ChevronRight className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>

              <p className="mt-6 text-xs text-gray-500 flex items-start gap-2 leading-relaxed">
                <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                Your answers go privately to Ayana and are not published anywhere. Until you submit, a draft is kept in this browser so you can
                come back and finish later. If you are on a shared computer, please complete the log in one sitting.
              </p>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
