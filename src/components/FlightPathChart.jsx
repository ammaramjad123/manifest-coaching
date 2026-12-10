import { forwardRef, useEffect, useRef, useState } from 'react';

// Flight path chart for the MANIFEST Flight Navigation Log.
// Each experience is a dot in its life stage: Tailwinds above the neutral line,
// Storm Cells below it, height = strength (1-5). A dotted route joins them from
// Departure to today, where the plane is (the "Current Vector").

const GOLD = '#c09050';
const STORM = '#4b5563';
const CLEAR = '#38a3d6';
const COLORS = { tail: GOLD, clear: CLEAR, storm: STORM };
const NAMES = { tail: '💨 Tailwind', clear: '☀️ Clear Skies', storm: '⛈️ Storm Cell' };
const PLANE_D =
  'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z';
const PIN_D = 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0';
const CLOUD_D = 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z';

function useWidth(ref) {
  const [w, setW] = useState(640);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

const FlightPathChart = forwardRef(function FlightPathChart({ waypoints, entries, clouds = [], compact = false }, svgRef) {
  const boxRef = useRef(null);
  const W = useWidth(boxRef);
  const [selected, setSelected] = useState(null);

  const narrow = W < 520;
  const H = compact ? Math.round(Math.min(300, Math.max(220, W * 0.55))) : Math.round(Math.min(420, Math.max(280, W * 0.5)));
  const L = 18;
  const R = 40;
  const T = 30;
  const B = narrow ? 44 : 52;
  const n = Math.max(1, waypoints.length);
  const band = (W - L - R) / n;
  const mid = T + (H - T - B) / 2;
  const amp = ((H - T - B) / 2) * 0.86;

  const xFor = (age) => {
    let i = waypoints.findIndex((w) => age >= w.from && age <= w.to);
    if (i === -1) i = age < (waypoints[0]?.from ?? 0) ? 0 : n - 1;
    const w = waypoints[i] || { from: 0, to: 1 };
    const t = w.to > w.from ? (age - w.from) / (w.to - w.from) : 0.5;
    return L + band * (i + 0.1 + 0.8 * Math.min(1, Math.max(0, t)));
  };
  const yFor = (v) => mid - (v / 5) * amp;

  const pts = entries
    .filter((e) => Number.isFinite(Number(e.age)) && e.age !== '' && (e.text || '').trim())
    .map((e) => ({ ...e, v: e.kind === 'clear' ? 0 : (e.kind === 'tail' ? 1 : -1) * (Number(e.strength) || 3) }))
    .sort((a, b) => a.age - b.age);
  // Nudge points that share an age so they don't sit on top of each other.
  let lastX = -Infinity;
  pts.forEach((p) => {
    p.x = Math.max(xFor(Number(p.age)), lastX + 12);
    p.y = yFor(p.v);
    lastX = p.x;
  });

  const start = { x: L, y: mid };
  const end = { x: L + band * n, y: mid };
  const route = [start, ...pts, end];
  let d = `M${start.x},${start.y}`;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1];
    const b = route[i];
    const mx = a.x + (b.x - a.x) / 2;
    d += ` C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`;
  }

  const sel = pts.find((p) => p.id === selected);

  return (
    <div ref={boxRef} className="w-full">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Flight path chart of life experiences"
        style={{ display: 'block', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }}
      >
        <defs>
          <linearGradient id="fp-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbf3e4" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
          <linearGradient id="fp-storm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#eef0f3" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill="#ffffff" />
        <rect x={L} y={T - 6} width={band * n} height={mid - T + 6} fill="url(#fp-sky)" />
        <rect x={L} y={mid} width={band * n} height={H - B - mid + 6} fill="url(#fp-storm)" />

        {waypoints.map((w, i) => {
          const x0 = L + band * i;
          return (
            <g key={w.key}>
              {i > 0 && <line x1={x0} x2={x0} y1={T - 6} y2={H - B + 6} stroke="#e5e7eb" strokeDasharray="3 5" />}
              <text x={x0 + band / 2} y={H - B + 22} textAnchor="middle" fontSize={narrow ? 12 : 13} fontWeight="800" fill="#111">
                {narrow ? w.letter : `${w.letter} · ${w.name}`}
              </text>
              <text x={x0 + band / 2} y={H - B + (narrow ? 36 : 38)} textAnchor="middle" fontSize="10.5" fill="#6b7280">
                {w.from === 0 ? `0–${w.to}` : w.to === w.from ? `${w.from}` : `${w.from}–${w.to}`}
              </text>
            </g>
          );
        })}

        <text x={L + 6} y={T + 8} fontSize="11" fontWeight="700" fill={GOLD}>💨 TAILWINDS</text>
        <text x={L + 6} y={H - B - 4} fontSize="11" fontWeight="700" fill={STORM}>⛈️ STORM CELLS</text>
        <text x={L + band * n - 6} y={mid - 7} textAnchor="end" fontSize="10" fontWeight="700" fill={CLEAR}>☀️ CLEAR SKIES</text>

        <line x1={L} x2={L + band * n} y1={mid} y2={mid} stroke="#9ca3af" strokeWidth="1" strokeDasharray="6 5" />

        {clouds.map((key) => {
          const i = waypoints.findIndex((w) => w.key === key);
          if (i === -1) return null;
          const cx = L + band * (i + 0.5);
          return (
            <g key={`cloud-${key}`} transform={`translate(${cx - 14},${mid - 40}) scale(1.15)`} opacity="0.85">
              <path d={CLOUD_D} fill="#ffffff" stroke="#9ca3af" strokeWidth="1.4" strokeLinejoin="round" />
              <text x="12" y="31" textAnchor="middle" fontSize="8" fill="#6b7280">Cloud Cover</text>
            </g>
          );
        })}

        <path d={d} fill="none" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0.1 7" />

        {/* Departure pin */}
        <g transform={`translate(${start.x - 10},${start.y - 24}) scale(0.85)`}>
          <path d={PIN_D} fill="#fff" stroke="#b45309" strokeWidth="2" />
          <circle cx="12" cy="10" r="3" fill="#b45309" />
        </g>

        {pts.map((p) => {
          const isSel = p.id === selected;
          const color = COLORS[p.kind] || STORM;
          return (
            <g key={p.id} onClick={() => setSelected(isSel ? null : p.id)} style={{ cursor: 'pointer' }}>
              <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
              {isSel && <circle cx={p.x} cy={p.y} r="12" fill="none" stroke={color} strokeWidth="2" opacity="0.5" />}
              <circle cx={p.x} cy={p.y} r={isSel ? 8 : 6.5} fill={color} stroke="#fff" strokeWidth="2" />
              <title>{`${p.label || `Age ${p.age}`}: ${p.text}`}</title>
            </g>
          );
        })}

        {/* The plane: today, the Current Vector */}
        <g transform={`translate(${end.x - 4},${end.y - 14}) rotate(45 12 12)`}>
          <path d={PLANE_D} fill="#111" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
        <text x={end.x + 8} y={end.y + 24} textAnchor="middle" fontSize="10" fontWeight="700" fill="#111" letterSpacing="0.5">TODAY</text>

        {!pts.length && (
          <text x={W / 2} y={mid - 16} textAnchor="middle" fontSize="13" fill="#9ca3af">
            Your flight path appears here as you add experiences
          </text>
        )}
      </svg>

      {pts.length > 0 && (
        <div className="mt-2 min-h-[44px] rounded-xl bg-gray-50 border border-gray-100 px-3 py-2 text-sm text-gray-700 font-[system-ui]">
          {sel ? (
            <span>
              <b className={{ tail: 'text-[#a0742f]', clear: 'text-sky-700', storm: 'text-gray-700' }[sel.kind]}>
                {NAMES[sel.kind]} · {sel.label || `age ${sel.age}`}{sel.kind === 'clear' ? '' : ` · strength ${Math.abs(sel.v)}/5`}
              </b>
              <br />
              {sel.text}
            </span>
          ) : (
            <span className="text-gray-400">Tap a dot to see that moment.</span>
          )}
        </div>
      )}
    </div>
  );
});

export default FlightPathChart;
