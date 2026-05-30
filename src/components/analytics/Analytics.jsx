import { useApp } from '../../context/AppContext.jsx';
import { SEED_USERS } from '../../data/seedData.js';
import { getScoreColor, getScoreLabel } from '../../utils/scoreCalculator.js';
import { StatusBadge, Badge, Avatar } from '../common/UI.jsx';

export default function Analytics() {
  const { appraisals } = useApp();

  // By dept
  const byDept = {};
  appraisals.forEach(a => {
    const u = SEED_USERS.find(x => x.id === a.userId);
    if (!u) return;
    if (!byDept[u.dept]) byDept[u.dept] = [];
    byDept[u.dept].push(a.score);
  });
  const deptData = Object.entries(byDept).map(([dept, scores]) => ({
    dept, avg: Math.round(scores.reduce((a,b)=>a+b,0)/scores.length), count: scores.length,
  })).sort((a,b)=>b.avg-a.avg);

  // By role
  const byRole = {};
  appraisals.forEach(a => {
    const u = SEED_USERS.find(x => x.id === a.userId);
    if (!u) return;
    if (!byRole[u.role]) byRole[u.role] = [];
    byRole[u.role].push(a.score);
  });
  const roleData = Object.entries(byRole).map(([role, scores]) => ({
    role, avg: Math.round(scores.reduce((a,b)=>a+b,0)/scores.length), count: scores.length,
  }));

  const statuses = ['draft','submitted','approved','revision'];
  const statusCounts = statuses.map(s => ({ s, n: appraisals.filter(a=>a.status===s).length }));
  const total = appraisals.length;

  const top = [...appraisals].sort((a,b)=>b.score-a.score).slice(0,5);

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>Analytics Overview</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Institution-wide appraisal statistics for FY 2024-25</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Appraisals', value: total, icon: '📋', color: 'var(--navy)', bg: 'var(--navy-pale)' },
          { label: 'Approved', value: appraisals.filter(a=>a.status==='approved').length, icon: '✅', color: 'var(--green)', bg: 'var(--green-light)' },
          { label: 'Pending Review', value: appraisals.filter(a=>a.status==='submitted').length, icon: '⏳', color: 'var(--amber)', bg: 'var(--amber-light)' },
          { label: 'Avg Institution Score', value: total ? Math.round(appraisals.reduce((a,b)=>a+b.score,0)/total) : '—', icon: '◈', color: 'var(--accent)', bg: 'var(--accent-light)' },
        ].map((s,i) => (
          <div key={i} className="card fade-up" style={{ padding: '20px 22px', animationDelay: `${i*0.07}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{s.icon}</div>
            </div>
            <div style={{ fontSize: 30, fontWeight: 800, color: s.color, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Dept performance */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)', marginBottom: 18, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Performance by Department</div>
          {deptData.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No data available yet.</div>}
          {deptData.map((d, i) => (
            <div key={d.dept} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: 'var(--text-sub)' }}>{d.dept} <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>({d.count} appraisal{d.count!==1?'s':''})</span></span>
                <span style={{ fontWeight: 700, color: getScoreColor(d.avg) }}>{d.avg}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${d.avg}%`, background: `linear-gradient(90deg, var(--navy), var(--accent))` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Status distribution */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)', marginBottom: 18, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Status Distribution</div>
          {statusCounts.map(({ s, n }) => {
            const pct = total ? Math.round((n/total)*100) : 0;
            const colorMap = { draft: 'var(--text-muted)', submitted: 'var(--amber)', approved: 'var(--green)', revision: 'var(--red)' };
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <StatusBadge status={s} />
                <div style={{ flex: 1 }}>
                  <div className="progress-bar" style={{ height: 5 }}>
                    <div className="progress-fill" style={{ width: `${pct}%`, background: colorMap[s] }} />
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)', minWidth: 20, textAlign: 'right' }}>{n}</div>
              </div>
            );
          })}
          {total === 0 && <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No appraisals submitted yet.</div>}
        </div>
      </div>

      {/* Top performers */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)', marginBottom: 18, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Top Performers</div>
        {top.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No data available.</div>}
        <table className="data-table">
          <thead>
            <tr><th>#</th><th>Employee</th><th>Role</th><th>Score</th><th>Rating</th><th>Status</th></tr>
          </thead>
          <tbody>
            {top.map((a,i) => {
              const u = SEED_USERS.find(x=>x.id===a.userId);
              return (
                <tr key={a.id}>
                  <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{i+1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar name={u?.name||'?'} size={32} />
                      <span style={{ fontWeight: 500 }}>{u?.name}</span>
                    </div>
                  </td>
                  <td><Badge label={u?.role||'—'} variant="navy" /></td>
                  <td style={{ fontWeight: 800, fontSize: 16, color: getScoreColor(a.score), fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{a.score}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-sub)', fontSize: 13 }}>{getScoreLabel(a.score)}</td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
