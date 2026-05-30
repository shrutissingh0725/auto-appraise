import { useApp } from '../../context/AppContext.jsx';
import { TEMPLATES, SEED_USERS } from '../../data/seedData.js';
import { getScoreColor, getScoreLabel } from '../../utils/scoreCalculator.js';

/* ══════════════════════════════════════════════════════
   Pure-SVG chart primitives  (no external libs needed)
══════════════════════════════════════════════════════ */

/* Bar chart ── horizontal or vertical */
function BarChart({ bars, height = 160, showValues = true }) {
  const max = Math.max(...bars.map(b => b.value), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height }}>
      {bars.map((b, i) => {
        const barH = Math.max(4, Math.round((b.value / max) * (height - 30)));
        const color = b.color || 'var(--accent)';
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            {showValues && (
              <div style={{ fontSize: 11, fontWeight: 700, color, marginBottom: 4 }}>{b.value}</div>
            )}
            <div style={{ width: '100%', height: barH, background: color, borderRadius: '5px 5px 0 0', transition: 'height 0.6s ease', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, transparent 60%)' }} />
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 5, textAlign: 'center', lineHeight: 1.2 }}>{b.label}</div>
          </div>
        );
      })}
    </div>
  );
}

/* Donut / Pie chart */
function DonutChart({ segments, size = 130, centerLabel, centerValue }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = size / 2 - 12;
  const cx = size / 2, cy = size / 2;
  let angle = -Math.PI / 2;

  const paths = segments.map((seg) => {
    const sweep = (seg.value / total) * 2 * Math.PI;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    angle += sweep;
    const x2 = cx + r * Math.cos(angle);
    const y2 = cy + r * Math.sin(angle);
    const large = sweep > Math.PI ? 1 : 0;
    return { d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`, color: seg.color, label: seg.label, value: seg.value, pct: Math.round((seg.value/total)*100) };
  });

  const innerR = r * 0.58;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <svg width={size} height={size} style={{ flexShrink: 0 }}>
        {paths.map((p, i) => (
          <path key={i} d={p.d} fill={p.color} stroke="var(--surface)" strokeWidth={2} />
        ))}
        <circle cx={cx} cy={cy} r={innerR} fill="var(--surface)" />
        {centerValue !== undefined && (
          <>
            <text x={cx} y={cy - 5} textAnchor="middle" style={{ fontSize: 18, fontWeight: 800, fill: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{centerValue}</text>
            <text x={cx} y={cy + 13} textAnchor="middle" style={{ fontSize: 9, fill: 'var(--text-muted)' }}>{centerLabel}</text>
          </>
        )}
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {paths.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: p.color, flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'var(--text-sub)' }}>{p.label}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', marginLeft: 'auto' }}>{p.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Trend / Line chart */
function TrendChart({ points, width = 340, height = 120, color = 'var(--accent)' }) {
  if (points.length < 2) return <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, padding: '30px 0' }}>Submit more appraisals to see your trend.</div>;

  const pad = { t: 16, r: 12, b: 28, l: 32 };
  const iW  = width  - pad.l - pad.r;
  const iH  = height - pad.t - pad.b;
  const maxV = Math.max(...points.map(p => p.y), 100);
  const minV = Math.min(...points.map(p => p.y), 0);
  const range = maxV - minV || 1;

  const toX = (i) => pad.l + (i / (points.length - 1)) * iW;
  const toY = (v) => pad.t + iH - ((v - minV) / range) * iH;

  const lineD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(p.y)}`).join(' ');
  const areaD = lineD + ` L ${toX(points.length-1)} ${pad.t+iH} L ${pad.l} ${pad.t+iH} Z`;

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      {/* Y-axis ticks */}
      {[0, 0.5, 1].map((f, i) => {
        const v = Math.round(minV + f * range);
        const y = toY(v);
        return (
          <g key={i}>
            <line x1={pad.l} x2={pad.l + iW} y1={y} y2={y} stroke="var(--border)" strokeWidth={1} strokeDasharray="4 3" />
            <text x={pad.l - 5} y={y + 4} textAnchor="end" style={{ fontSize: 9, fill: 'var(--text-muted)' }}>{v}</text>
          </g>
        );
      })}
      {/* Area fill */}
      <path d={areaD} fill={color} opacity={0.1} />
      {/* Line */}
      <path d={lineD} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      {/* Data points */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={toX(i)} cy={toY(p.y)} r={4} fill={color} stroke="var(--surface)" strokeWidth={2} />
          <text x={toX(i)} y={pad.t + iH + 14} textAnchor="middle" style={{ fontSize: 9, fill: 'var(--text-muted)' }}>{p.label}</text>
        </g>
      ))}
    </svg>
  );
}

/* KPI Indicator chip */
function KPI({ label, value, threshold, unit = '' }) {
  const good  = value >= threshold;
  const color = good ? 'var(--green)' : 'var(--red)';
  const bg    = good ? 'var(--green-light)' : 'var(--red-light)';
  return (
    <div style={{ padding: '14px 16px', borderRadius: 12, background: bg, border: `1px solid ${color}22` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 12, color: 'var(--text-sub)', fontWeight: 600 }}>{label}</span>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color, fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>
        {value}{unit}
      </div>
      <div style={{ fontSize: 11, color: good ? 'var(--green)' : 'var(--red)', marginTop: 4, fontWeight: 600 }}>
        {good ? '▲ Good' : '▼ Needs Improvement'}
        <span style={{ color: 'var(--text-muted)', fontWeight: 400, marginLeft: 5 }}>target ≥ {threshold}{unit}</span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Main Page
══════════════════════════════════════════════════════ */
export default function PerformanceDashboard() {
  const { currentUser, appraisals } = useApp();
  const myAppraisals = appraisals
    .filter(a => a.userId === currentUser.id && a.status !== 'draft')
    .sort((a,b) => a.year - b.year);
  const latest = [...myAppraisals].reverse()[0];
  const tpl    = TEMPLATES[currentUser.role] || [];

  // Dept peers (same dept, same level=Employee)
  const deptPeers  = SEED_USERS.filter(u => u.dept === currentUser.dept && u.id !== currentUser.id);
  const peerAppraisals = appraisals.filter(a => deptPeers.some(u => u.id === a.userId) && a.status !== 'draft');
  const deptAvg = peerAppraisals.length
    ? Math.round(peerAppraisals.reduce((s,a) => s+a.score, 0) / peerAppraisals.length)
    : 68; // fallback demo value

  // My average
  const myAvg = myAppraisals.length ? Math.round(myAppraisals.reduce((s,a)=>s+a.score,0)/myAppraisals.length) : 0;

  // Monthly trend — use real appraisals + pad with simulated monthly data for demo
  const months = ['Aug','Sep','Oct','Nov','Dec','Jan'];
  const trendPoints = months.map((label, i) => {
    // Map appraisals roughly to months. For demo, simulate gentle growth around myAvg.
    const base  = myAvg || 65;
    const noise = [0, -3, 2, -1, 4, 5][i] || 0;
    const real  = i === months.length - 1 && latest ? latest.score : base + noise - 2;
    return { label, y: Math.max(0, Math.min(100, real)) };
  });

  // Section breakdown bars
  const sectionBars = tpl.map(sec => {
    const vals = latest?.sections?.[sec.id] || [];
    const avg  = vals.length ? Math.round(vals.reduce((a,b) => a+Number(b||0),0)/vals.length*10) : 0;
    return {
      label: sec.label.split(' ')[0],
      value: avg,
      color: avg >= 70 ? 'var(--green)' : avg >= 50 ? 'var(--amber)' : 'var(--red)',
    };
  });

  // Dept comparison bars
  const compBars = [
    { label: 'You', value: latest?.score || myAvg || 0, color: getScoreColor(latest?.score || myAvg || 0) },
    { label: 'Dept avg', value: deptAvg, color: 'var(--accent)' },
    { label: 'Target', value: 80, color: 'var(--purple)' },
  ];

  // Pie segments for appraisal status
  const submitted = appraisals.filter(a => a.userId === currentUser.id && a.status === 'submitted').length;
  const approved  = appraisals.filter(a => a.userId === currentUser.id && a.status === 'approved').length;
  const draft     = appraisals.filter(a => a.userId === currentUser.id && a.status === 'draft').length;
  const pieSegs   = [
    { label: 'Approved', value: approved || 1, color: 'var(--green)' },
    { label: 'Submitted', value: submitted || 1, color: 'var(--amber)' },
    { label: 'Draft', value: draft || 1, color: 'var(--text-muted)' },
  ];

  // KPIs
  const secScore = (id) => {
    const vals = latest?.sections?.[id] || [];
    return vals.length ? Math.round(vals.reduce((a,b)=>a+Number(b||0),0)/vals.length*10) : 0;
  };

  return (
    <div className="fade-up">
      {/* Page header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>
          Performance Dashboard
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          Visual analytics · FY 2024–25 · {currentUser.role} · {currentUser.dept}
        </p>
      </div>

      {/* ── Top stat row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 22 }}>
        {[
          { label: 'MY LATEST SCORE',  value: latest?.score ?? '—', suffix: '/100', color: getScoreColor(latest?.score||0), bg: 'var(--accent-light)' },
          { label: 'DEPT AVG',         value: deptAvg, suffix: '/100', color: 'var(--accent)', bg: 'var(--navy-pale)' },
          { label: 'VS DEPT AVG',      value: ((latest?.score||myAvg||0) - deptAvg > 0 ? '+' : '') + ((latest?.score||myAvg||0) - deptAvg), suffix: ' pts', color: (latest?.score||myAvg||0) >= deptAvg ? 'var(--green)' : 'var(--red)', bg: (latest?.score||myAvg||0) >= deptAvg ? 'var(--green-light)' : 'var(--red-light)' },
          { label: 'MY AVERAGE',       value: myAvg || '—', suffix: myAvg ? '/100' : '', color: 'var(--navy)', bg: 'var(--bg)' },
        ].map((s, i) => (
          <div key={i} className="card fade-up" style={{ padding: '18px 20px', animationDelay: `${i*0.05}s` }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>{s.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
              <span style={{ fontSize: 30, fontWeight: 800, color: s.color, fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>{s.value}</span>
              {s.suffix && <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{s.suffix}</span>}
            </div>
          </div>
        ))}
      </div>

      {/* ── Row 2: Trend + Bar chart ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Monthly Trend */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', marginBottom: 4, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            Monthly Performance Trend
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 18 }}>Aug 2024 – Jan 2025</div>
          <TrendChart points={trendPoints} color="var(--accent)" />
        </div>

        {/* Section Breakdown */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', marginBottom: 4, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            Section Scores
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 18 }}>
            {latest ? 'Based on latest appraisal' : 'No appraisal submitted yet'}
          </div>
          {sectionBars.every(b => b.value === 0)
            ? <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, padding: '30px 0' }}>Submit an appraisal to see section scores.</div>
            : <BarChart bars={sectionBars} height={160} />
          }
        </div>
      </div>

      {/* ── Row 3: Dept comparison + Pie ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Dept Comparison */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', marginBottom: 4, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            Department Comparison
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 18 }}>Your score vs department average vs target</div>
          <BarChart bars={compBars} height={160} />
          <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 10, background: (latest?.score||myAvg||0) >= deptAvg ? 'var(--green-light)' : 'var(--amber-light)', fontSize: 13, fontWeight: 600, color: (latest?.score||myAvg||0) >= deptAvg ? 'var(--green)' : 'var(--amber)' }}>
            {(latest?.score||myAvg||0) >= deptAvg
              ? `🏆 You are ${(latest?.score||myAvg||0) - deptAvg} points above the department average!`
              : `📈 ${deptAvg - (latest?.score||myAvg||0)} points below dept avg — keep going!`}
          </div>
        </div>

        {/* Pie chart */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', marginBottom: 4, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            Appraisal Status Distribution
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 22 }}>All your appraisals by status</div>
          <DonutChart
            segments={pieSegs}
            size={140}
            centerValue={myAppraisals.length}
            centerLabel="appraisals"
          />
        </div>
      </div>

      {/* ── Row 4: KPI Indicators ── */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', marginBottom: 4, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
          KPI Indicators
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 18 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginRight: 16 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
            Green = Good (at or above target)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--red)', display: 'inline-block' }} />
            Red = Needs Improvement (below target)
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <KPI label="Overall Score"     value={latest?.score  || myAvg || 0} threshold={70} unit="" />
          <KPI label="vs Dept Average"   value={latest?.score  || myAvg || 0} threshold={deptAvg} unit="" />
          {tpl.slice(0,2).map(sec => (
            <KPI key={sec.id} label={sec.label.split(' ').slice(0,2).join(' ')} value={secScore(sec.id)} threshold={70} unit="" />
          ))}
        </div>
        {/* All sections KPI table */}
        {latest && tpl.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>Section-wise KPIs</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {tpl.map(sec => {
                const v    = secScore(sec.id);
                const good = v >= 70;
                return (
                  <div key={sec.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, background: good ? 'var(--green-light)' : 'var(--red-light)' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: good ? 'var(--green)' : 'var(--red)', flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{sec.label}</span>
                    <span style={{ fontSize: 14, fontWeight: 800, color: good ? 'var(--green)' : 'var(--red)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{v}/100</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: good ? 'var(--green)' : 'var(--red)' }}>{good ? '✅ Good' : '⚠️ Improve'}</span>
                    <div style={{ width: 80 }}>
                      <div style={{ height: 6, borderRadius: 99, background: 'rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${v}%`, background: good ? 'var(--green)' : 'var(--red)', borderRadius: 99 }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
