import { forwardRef, useEffect, useRef, useState } from 'react';

// heARTbeat Lifeline chart, drawn like an EKG report (Ayana's design notes + "My Life Line" PDF):
// Y axis = emotional impact (High/Positive, Neutral, Low/Difficult), X axis = the neutral baseline
// labelled with the age groups. Each experience is a heartbeat (P wave, QRS, T wave): Highs spike
// up, Hurts dip down (height = strength 1-5), Steady periods are a soft bump on the baseline.

const TRACE = '#1f2937';
const COLORS = { tail: '#15803d', clear: '#64748b', storm: '#b91c1c' };
const NAMES = { tail: '🟢 High', clear: '⚪ Steady', storm: '🔴 Hurt' };
const CLOUD_D = 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z';
const HEART_D = 'M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.2 0 3.6 1.2 4.3 2.4.7-1.2 2.1-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z';
const BEAT = 46; // width of one full heartbeat in px, before squeezing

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

const EKGChart = forwardRef(function EKGChart({ waypoints, entries, clouds = [], compact = false, name = '' }, svgRef) {
  const boxRef = useRef(null);
  const W = useWidth(boxRef);
  const [selected, setSelected] = useState(null);

  const narrow = W < 520;
  const header = !compact;
  const headH = header ? (narrow ? 50 : 40) : 0;
  const H = headH + (compact ? Math.round(Math.min(300, Math.max(230, W * 0.58))) : Math.round(Math.min(420, Math.max(290, W * 0.5))));
  const L = narrow ? 46 : 100; // room for the Y axis labels
  const R = 34;
  const T = headH + 20;
  const B = narrow ? 50 : 56;
  const right = W - R;
  const bottom = H - B;
  const n = Math.max(1, waypoints.length);
  const band = (right - L) / n;
  const mid = T + (bottom - T) / 2;
  const amp = ((bottom - T) / 2) * 0.84;

  const xFor = (age) => {
    let i = waypoints.findIndex((w) => age >= w.from && age <= w.to);
    if (i === -1) i = age < (waypoints[0]?.from ?? 0) ? 0 : n - 1;
    const w = waypoints[i] || { from: 0, to: 1 };
    const t = w.to > w.from ? (age - w.from) / (w.to - w.from) : 0.5;
    return L + band * (i + 0.15 + 0.7 * Math.min(1, Math.max(0, t)));
  };

  const pts = entries
    .filter((e) => Number.isFinite(Number(e.age)) && e.age !== '' && (e.text || '').trim())
    .map((e) => ({ ...e, v: e.kind === 'clear' ? 0 : (e.kind === 'tail' ? 1 : -1) * (Number(e.strength) || 3) }))
    .sort((a, b) => a.age - b.age);
  // Squeeze the beats when there are many, so they always fit; nudge beats that share an age apart.
  const k = Math.max(0.28, Math.min(1, (right - L - 12) / Math.max(1, pts.length * BEAT)));
  const gap = BEAT * k;
  const minX = L + 22 * k;
  const maxX = right - 22 * k;
  let lastX = -Infinity;
  pts.forEach((p) => {
    p.x = Math.max(xFor(Number(p.age)), lastX + gap, minX);
    p.y = p.v === 0 ? mid - 8 : mid - (p.v / 5) * amp;
    lastX = p.x;
  });
  let limit = maxX;
  for (let i = pts.length - 1; i >= 0; i--) {
    pts[i].x = Math.min(pts[i].x, limit);
    limit = pts[i].x - gap;
  }
  if (pts.length && pts[0].x < minX) {
    const step = pts.length > 1 ? (maxX - minX) / (pts.length - 1) : 0;
    pts.forEach((p, i) => { p.x = minX + step * i; });
  }

  // The trace: flat baseline, with a P-QRS-T heartbeat at each experience.
  let d = `M${L},${mid}`;
  pts.forEach((p) => {
    const x = p.x;
    if (p.v === 0) {
      d += ` L${x - 13 * k},${mid} Q${x},${mid - 16} ${x + 13 * k},${mid}`;
      return;
    }
    const s = p.v > 0 ? 1 : -1;
    d += ` L${x - 22 * k},${mid} Q${x - 17 * k},${mid - 7} ${x - 12 * k},${mid}`; // P wave
    d += ` L${x - 6 * k},${mid} L${x - 4 * k},${mid + s * 5} L${x},${p.y} L${x + 4 * k},${mid + s * 9} L${x + 7 * k},${mid}`; // Q R S
    d += ` L${x + 9 * k},${mid} Q${x + 15 * k},${mid - s * 9} ${x + 21 * k},${mid}`; // T wave
  });
  d += ` L${right},${mid}`;

  // EKG paper: small boxes, with a darker line every fifth box.
  const SM = narrow ? 8 : 10;
  const grid = [];
  for (let i = 0, x = L; x <= right + 0.5; i++, x += SM) grid.push(<line key={`gx${i}`} x1={x} x2={x} y1={T - 8} y2={bottom + 8} stroke={i % 5 === 0 ? '#f5b5bf' : '#fde4e8'} strokeWidth={i % 5 === 0 ? 1 : 0.8} />);
  for (let i = 0; mid + i * SM <= bottom + 8; i++) {
    [mid + i * SM, mid - i * SM].forEach((y, j) => {
      if (y < T - 8 || (i === 0 && j === 1)) return;
      grid.push(<line key={`gy${i}-${j}`} x1={L} x2={right} y1={y} y2={y} stroke={i % 5 === 0 ? '#f5b5bf' : '#fde4e8'} strokeWidth={i % 5 === 0 ? 1 : 0.8} />);
    });
  }

  const sel = pts.find((p) => p.id === selected);
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const halo = { paintOrder: 'stroke', stroke: '#fff7f8', strokeWidth: 3, strokeLinejoin: 'round' };

  return (
    <div ref={boxRef} className="w-full">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="heARTbeat lifeline: an EKG-style chart of life experiences"
        style={{ display: 'block', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }}
      >
        <rect x="0" y="0" width={W} height={H} fill="#ffffff" />

        {header && (
          <g>
            <text x="4" y="16" fontSize={narrow ? 13 : 14} fontWeight="900" fill="#111" letterSpacing="0.5">MY HEARTBEAT LIFELINE</text>
            <text x="4" y="31" fontSize="10" fontWeight="700" fill="#6b7280" letterSpacing="0.8">LIFETIME EXPERIENCE TRACE</text>
            <text x={narrow ? 4 : W - 4} y={narrow ? 45 : 16} textAnchor={narrow ? 'start' : 'end'} fontSize="11" fill="#374151">
              {name ? `Name: ${name.length > 32 ? `${name.slice(0, 31)}…` : name}\u00A0\u00A0·\u00A0\u00A0` : ''}Date: {today}
            </text>
            <line x1="0" x2={W} y1={headH - 3} y2={headH - 3} stroke="#4c4a6e" strokeWidth="1.5" />
          </g>
        )}

        {/* EKG paper */}
        <rect x={L} y={T - 8} width={right - L} height={bottom - T + 16} fill="#fff7f8" />
        {grid}

        {/* stage dividers and names */}
        {waypoints.map((w, i) => {
          const x0 = L + band * i;
          return (
            <g key={w.key}>
              {i > 0 && <line x1={x0} x2={x0} y1={T - 8} y2={bottom + 8} stroke="#cbd5e1" strokeWidth="1" />}
              <text x={x0 + band / 2} y={bottom + 22} textAnchor="middle" fontSize={narrow ? 11.5 : 12.5} fontWeight="800" fill="#111">
                {band >= 150 ? `${w.letter} · ${w.name}` : w.letter}
              </text>
              {band < 150 && band >= 78 && (
                <text x={x0 + band / 2} y={bottom + 34} textAnchor="middle" fontSize="9" fill="#4b5563">
                  {w.name.length * 4.5 > band - 4 ? `${w.name.slice(0, Math.max(4, Math.floor((band - 8) / 4.5)))}…` : w.name}
                </text>
              )}
            </g>
          );
        })}
        <text x={L + (right - L) / 2} y={bottom + (narrow ? 42 : 48)} textAnchor="middle" fontSize="10" fontStyle="italic" fill="#6b7280" letterSpacing="0.6">AGE / LIFE STAGE →</text>

        {/* Y axis: emotional impact */}
        <line x1={L} x2={L} y1={bottom + 8} y2={T - 14} stroke="#4c4a6e" strokeWidth="1.6" />
        <path d={`M${L - 4},${T - 8} L${L},${T - 16} L${L + 4},${T - 8}`} fill="none" stroke="#4c4a6e" strokeWidth="1.6" />
        <text x={L - 6} y={T + 2} textAnchor="end" fontSize={narrow ? 8.5 : 9.5} fontWeight="700" fill={COLORS.tail}>{narrow ? 'HIGH' : 'HIGH / POSITIVE'}</text>
        <text x={L - 6} y={mid + 3} textAnchor="end" fontSize={narrow ? 8.5 : 9.5} fontWeight="700" fill="#4c4a6e">NEUTRAL</text>
        <text x={L - 6} y={bottom + 2} textAnchor="end" fontSize={narrow ? 8.5 : 9.5} fontWeight="700" fill={COLORS.storm}>{narrow ? 'LOW' : 'LOW / DIFFICULT'}</text>
        {!narrow && (
          <text x="12" y={mid} textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b7280" letterSpacing="1" transform={`rotate(-90 12 ${mid})`}>EMOTIONAL IMPACT</text>
        )}

        {/* X axis: the neutral baseline, labelled with the age groups */}
        <line x1={L} x2={right} y1={mid} y2={mid} stroke="#4c4a6e" strokeWidth="1.4" />

        {clouds.map((key) => {
          const i = waypoints.findIndex((w) => w.key === key);
          if (i === -1) return null;
          const cx = L + band * (i + 0.5);
          return (
            <g key={`cloud-${key}`} transform={`translate(${cx - 14},${mid + 20}) scale(1.15)`} opacity="0.85">
              <path d={CLOUD_D} fill="#ffffff" stroke="#9ca3af" strokeWidth="1.4" strokeLinejoin="round" />
              <text x="12" y="31" textAnchor="middle" fontSize="8" fill="#6b7280">Not ready yet</text>
            </g>
          );
        })}

        <path d={d} fill="none" stroke={TRACE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {waypoints.map((w, i) => (
          <text key={`age-${w.key}`} x={L + band * i + band / 2} y={mid + 15} textAnchor="middle" fontSize={narrow ? 8.5 : 10} fill="#4c4a6e" style={halo}>
            {w.from === 0 ? `0–${w.to}` : w.to === w.from ? `${w.from}` : `${w.from}–${w.to}`}
          </text>
        ))}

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
        <g transform={`translate(${right - 1},${mid - 11})`}>
          <path d={HEART_D} fill="#be123c" />
        </g>
        <text x={right + 11} y={mid + 24} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#111" letterSpacing="0.5">TODAY</text>

        {!pts.length && (
          <text x={L + (right - L) / 2} y={mid - 26} textAnchor="middle" fontSize="13" fill="#9ca3af" style={halo}>
            Your lifeline appears here as you add experiences
          </text>
        )}
      </svg>

      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 font-[system-ui]">
        <span><span className="inline-block w-2.5 h-2.5 rounded-full align-[-1px] mr-1.5" style={{ background: COLORS.tail }} />Highs: peaks above the line</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded-full align-[-1px] mr-1.5" style={{ background: COLORS.clear }} />Steady: on the baseline</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded-full align-[-1px] mr-1.5" style={{ background: COLORS.storm }} />Hurts: dips below the line</span>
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
