import { useApp } from '../../context/AppContext.jsx';
import { Avatar, Badge, ScoreRing, StatusBadge } from '../common/UI.jsx';
import { getScoreColor, getScoreLabel } from '../../utils/scoreCalculator.js';
import { TEMPLATES } from '../../data/seedData.js';

export default function ProfilePage() {
  const { currentUser, appraisals } = useApp();
  const myAppraisals = appraisals.filter(a => a.userId === currentUser.id).sort((a,b)=>b.year-a.year);
  const avgScore = myAppraisals.length
    ? Math.round(myAppraisals.reduce((a,b)=>a+b.score,0)/myAppraisals.length)
    : 0;
  const latest = myAppraisals[0];
  const tpl = TEMPLATES[currentUser.role] || [];

  return (
    <div className="fade-up" style={{ maxWidth: 720 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>My Profile</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Your personal information and performance overview</p>
      </div>

      {/* Profile card */}
      <div className="card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 24 }}>
          <Avatar name={currentUser.name} size={76} />
          <div>
            <h2 style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 6 }}>{currentUser.name}</h2>
            <div style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 10 }}>{currentUser.email}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Badge label={currentUser.role} variant="navy" />
              <Badge label={currentUser.level} variant={currentUser.level==='HOD'?'green':currentUser.level==='Manager'?'accent':'default'} />
              <Badge label={currentUser.dept} variant="default" />
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
          {[
            { label: 'Appraisals Filed', value: myAppraisals.length },
            { label: 'Avg Score', value: avgScore ? `${avgScore}%` : '—' },
            { label: 'Latest Status', value: latest?.status || '—' },
            { label: 'Department', value: currentUser.dept },
          ].map((s,i) => (
            <div key={i} style={{ textAlign: 'center', padding: '14px 10px', background: 'var(--bg)', borderRadius: 12 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Latest appraisal detail */}
      {latest && (
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Latest Appraisal · FY {latest.year}</div>
              <StatusBadge status={latest.status} />
            </div>
            <ScoreRing score={latest.score} size={80} />
          </div>

          {tpl.map(sec => {
            const vals = latest.sections?.[sec.id] || [];
            const avg = vals.length ? vals.reduce((a,b)=>a+Number(b||0),0)/vals.length : 0;
            const pct = avg * 10;
            return (
              <div key={sec.id} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                  <span style={{ color: 'var(--text-sub)' }}>{sec.label} <span style={{ color: 'var(--text-muted)' }}>({sec.weight}%)</span></span>
                  <span style={{ fontWeight: 700, color: getScoreColor(pct) }}>{avg.toFixed(1)}/10</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: getScoreColor(pct) }} />
                </div>
              </div>
            );
          })}

          {latest.managerComment && (
            <div style={{ marginTop: 16, padding: '12px 14px', background: 'var(--navy-pale)', borderRadius: 10, fontSize: 13, color: 'var(--navy)', borderLeft: '3px solid var(--navy)' }}>
              <div style={{ fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Manager Feedback</div>
              {latest.managerComment}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
