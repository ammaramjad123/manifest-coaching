import { forwardRef, useEffect, useRef, useState } from 'react';

// EKG-style lifeline for the heARTbeat Lifeline (clinical clients).
// The line runs flat along the baseline; each experience makes a heartbeat:
// Highs spike up, Hurts dip down (height = strength 1-5), Steady periods are a
// small bump on the baseline. Stages run left to right, ending at today.

const LINE = '#be123c';
const COLORS = { tail: '#15803d', clear: '#64748b', storm: '#b91c1c' };
const NAMES = { tail: '🟢 High', clear: '⚪ Steady', storm: '🔴 Hurt' };
const CLOUD_D = 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z';
const HEART_D = 'M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.2 0 3.6 1.2 4.3 2.4.7-1.2 2.1-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z';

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

const EKGChart = forwardRef(function EKGChart({ waypoints, entries, clouds = [], compact = false }, svgRef) {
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
  const right = L + band * n;

  const xFor = (age) => {
    let i = waypoints.findIndex((w) => age >= w.from && age <= w.to);
    if (i === -1) i = age < (waypoints[0]?.from ?? 0) ? 0 : n - 1;
    const w = waypoints[i] || { from: 0, to: 1 };
    const t = w.to > w.from ? (age - w.from) / (w.to - w.from) : 0.5;
    return L + band * (i + 0.12 + 0.76 * Math.min(1, Math.max(0, t)));
  };

  const pts = entries
    .filter((e) => Number.isFinite(Number(e.age)) && e.age !== '' && (e.text || '').trim())
    .map((e) => ({ ...e, v: e.kind === 'clear' ? 0 : (e.kind === 'tail' ? 1 : -1) * (Number(e.strength) || 3) }))
    .sort((a, b) => a.age - b.age);
  // Each beat needs about 20px; beats that share an age are nudged apart.
  let lastX = -Infinity;
  pts.forEach((p) => {
    p.x = Math.min(right - 10, Math.max(xFor(Number(p.age)), lastX + 20));
    p.y = p.v === 0 ? mid - 9 : mid - (p.v / 5) * amp;
    lastX = p.x;
  });

  // The trace: flat baseline, with a heartbeat shape at each experience.
  let d = `M${L},${mid}`;
  pts.forEach((p) => {
    const s = p.v > 0 ? 1 : -1;
    if (p.v === 0) {
      d += ` L${p.x - 8},${mid} Q${p.x},${mid - 18} ${p.x + 8},${mid}`;
    } else {
      d += ` L${p.x - 9},${mid} L${p.x - 5},${mid + s * 6} L${p.x},${p.y} L${p.x + 5},${mid + s * 9} L${p.x + 9},${mid}`;
    }
  });
  d += ` L${right},${mid}`;

  const sel = pts.find((p) => p.id === selected);
  const gridLines = [];
  for (let x = L; x <= right; x += 12) gridLines.push(<line key={`gx${x}`} x1={x} x2={x} y1={T - 6} y2={H - B + 6} stroke={(x - L) % 60 === 0 ? '#fbd5db' : '#fdecef'} strokeWidth="1" />);
  for (let y = mid % 12; y <= H - B + 6; y += 12) if (y >= T - 6) gridLines.push(<line key={`gy${y}`} x1={L} x2={right} y1={y} y2={y} stroke={Math.abs(y - mid) % 60 === 0 ? '#fbd5db' : '#fdecef'} strokeWidth="1" />);

  return (
    <div ref={boxRef} className="w-full">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="heARTbeat lifeline chart of life experiences"
        style={{ display: 'block', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }}
      >
        <rect x="0" y="0" width={W} height={H} fill="#ffffff" />
        <rect x={L} y={T - 6} width={band * n} height={H - B - T + 12} fill="#fffafb" />
        {gridLines}

        {waypoints.map((w, i) => {
          const x0 = L + band * i;
          return (
            <g key={w.key}>
              {i > 0 && <line x1={x0} x2={x0} y1={T - 6} y2={H - B + 6} stroke="#f3a9b5" strokeDasharray="3 5" />}
              <text x={x0 + band / 2} y={H - B + 22} textAnchor="middle" fontSize={narrow ? 12 : 13} fontWeight="800" fill="#111">
                {narrow ? w.letter : `${w.letter} · ${w.name}`}
              </text>
              <text x={x0 + band / 2} y={H - B + (narrow ? 36 : 38)} textAnchor="middle" fontSize="10.5" fill="#6b7280">
                {w.from === 0 ? `0–${w.to}` : w.to === w.from ? `${w.from}` : `${w.from}–${w.to}`}
              </text>
            </g>
          );
        })}

        <text x={L + 6} y={T + 8} fontSize="11" fontWeight="700" fill={COLORS.tail}>▲ THE HIGHS</text>
        <text x={L + 6} y={H - B - 4} fontSize="11" fontWeight="700" fill={COLORS.storm}>▼ THE HURTS</text>

        {clouds.map((key) => {
          const i = waypoints.findIndex((w) => w.key === key);
          if (i === -1) return null;
          const cx = L + band * (i + 0.5);
          return (
            <g key={`cloud-${key}`} transform={`translate(${cx - 14},${mid + 14}) scale(1.15)`} opacity="0.85">
              <path d={CLOUD_D} fill="#ffffff" stroke="#9ca3af" strokeWidth="1.4" strokeLinejoin="round" />
              <text x="12" y="31" textAnchor="middle" fontSize="8" fill="#6b7280">Not ready yet</text>
            </g>
          );
        })}

        <path d={d} fill="none" stroke={LINE} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />

        {pts.map((p) => {
          const isSel = p.id === selected;
          const color = COLORS[p.kind] || COLORS.storm;
          return (
            <g key={p.id} onClick={() => setSelected(isSel ? null : p.id)} style={{ cursor: 'pointer' }}>
              <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
              {isSel && <circle cx={p.x} cy={p.y} r="11" fill="none" stroke={color} strokeWidth="2" opacity="0.5" />}
              <circle cx={p.x} cy={p.y} r={isSel ? 7 : 5.5} fill={color} stroke="#fff" strokeWidth="2" />
              <title>{`${p.label || `Age ${p.age}`}: ${p.text}`}</title>
            </g>
          );
        })}

        {/* Today: a heart at the end of the line */}
        <g transform={`translate(${right - 2},${mid - 11})`}>
          <path d={HEART_D} fill={LINE} />
        </g>
        <text x={right + 10} y={mid + 24} textAnchor="middle" fontSize="10" fontWeight="700" fill="#111" letterSpacing="0.5">TODAY</text>

        {!pts.length && (
          <text x={W / 2} y={mid - 24} textAnchor="middle" fontSize="13" fill="#9ca3af">
            Your lifeline appears here as you add experiences
          </text>
        )}
      </svg>

      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 font-[system-ui]">
        <span><span className="inline-block w-2.5 h-2.5 rounded-full align-[-1px] mr-1.5" style={{ background: COLORS.tail }} />Highs above the line</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded-full align-[-1px] mr-1.5" style={{ background: COLORS.clear }} />Steady on the baseline</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded-full align-[-1px] mr-1.5" style={{ background: COLORS.storm }} />Hurts below the line</span>
      </p>

      {pts.length > 0 && (
        <div className="mt-2 min-h-[44px] rounded-xl bg-gray-50 border border-gray-100 px-3 py-2 text-sm text-gray-700 font-[system-ui]">
          {sel ? (
            <span>
              <b className={{ tail: 'text-green-700', clear: 'text-slate-600', storm: 'text-red-700' }[sel.kind]}>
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

export default EKGChart;
