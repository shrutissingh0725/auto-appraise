import { useApp } from '../../context/AppContext.jsx';
import { ScoreRing, ProgressBar, StatusBadge, Badge, Avatar, EmptyState } from '../common/UI.jsx';
import { getScoreColor, getScoreLabel } from '../../utils/scoreCalculator.js';
import { SEED_USERS, TEMPLATES, APPRAISAL_CYCLE } from '../../data/seedData.js';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good day' : 'Good evening';
}

export default function Dashboard() {
  const { currentUser, appraisals, setPage } = useApp();
  const myAppraisals = appraisals.filter(a => a.userId === currentUser.id).sort((a,b) => b.year - a.year);
  const latest = myAppraisals[0];

  if (currentUser.level === 'Employee') return <EmployeeDashboard user={currentUser} latest={latest} myAppraisals={myAppraisals} setPage={setPage} />;
  return <ManagerDashboard user={currentUser} appraisals={appraisals} setPage={setPage} />;
}

function EmployeeDashboard({ user, latest, myAppraisals, setPage }) {
  const avgScore = myAppraisals.length ? Math.round(myAppraisals.reduce((a,b)=>a+b.score,0)/myAppraisals.length) : 0;
  const tpl = TEMPLATES[user.role] || [];

  return (
    <div className="fade-up">
      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)',
        borderRadius: 18, padding: '28px 32px', color: '#fff', marginBottom: 24,
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: -50, right: 80, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
        <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.65, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>
          FY 2024–25 APPRAISAL CYCLE
        </div>
        <h2 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 6px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
          {greeting()}, {user.name.split(' ')[0]} 👋
        </h2>
        <div style={{ opacity: 0.75, fontSize: 15 }}>{user.dept} · {user.role} {user.level}</div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }} className="stagger-1">
        {[
          { label: 'CURRENT SCORE', value: latest?.score ?? '—', suffix: latest ? '/100' : '', icon: '🎯', color: latest ? getScoreColor(latest.score) : 'var(--accent)', bg: 'var(--accent-light)' },
          { label: 'APPRAISALS FILED', value: myAppraisals.length, suffix: '', icon: '✏️', color: 'var(--green)', bg: 'var(--green-light)' },
          { label: 'AVERAGE SCORE', value: avgScore || '—', suffix: avgScore ? '/100' : '', icon: '◈', color: 'var(--navy)', bg: 'var(--navy-pale)' },
        ].map((s,i) => (
          <div key={i} className="card fade-up" style={{ padding: '22px 24px', animationDelay: `${i*0.06}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.7 }}>{s.label}</div>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{s.icon}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
              <span style={{ fontSize: 34, fontWeight: 800, color: s.color, fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>{s.value}</span>
              {s.suffix && <span style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}>{s.suffix}</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Latest Appraisal */}
        <div className="card fade-up stagger-2" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)', marginBottom: 20, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Latest Appraisal</div>
          {!latest ? (
            <EmptyState icon="📝" title="No appraisal yet" sub="Start your FY 2024-25 appraisal"
              action={<button className="btn btn-primary btn-sm" onClick={() => setPage('appraisal')}>Begin Appraisal →</button>} />
          ) : (
            <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 26, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 8 }}>FY {latest.year}</div>
                <StatusBadge status={latest.status} />
                <div style={{ marginTop: 20 }}>
                  {tpl.map(sec => {
                    const vals = latest.sections?.[sec.id] || [];
                    const avg = vals.length ? Math.round(vals.reduce((a,b)=>a+Number(b||0),0)/vals.length*10) : 0;
                    return (
                      <div key={sec.id} style={{ marginBottom: 14 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: 'var(--text-sub)' }}>
                          <span>{sec.label}</span>
                          <span style={{ fontWeight: 700, color: 'var(--text)' }}>{avg}</span>
                        </div>
                        <ProgressBar value={avg} max={100} />
                      </div>
                    );
                  })}
                </div>
                {latest.managerComment && (
                  <div style={{ marginTop: 16, padding: 12, background: 'var(--bg)', borderRadius: 10, fontSize: 13, color: 'var(--text-sub)', borderLeft: '3px solid var(--accent)' }}>
                    <div style={{ fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, color: 'var(--text-muted)', marginBottom: 4 }}>Manager Feedback</div>
                    {latest.managerComment}
                  </div>
                )}
              </div>
              <ScoreRing score={latest.score} size={90} />
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="card fade-up stagger-3" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)', marginBottom: 20, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Appraisal Timeline</div>
          {[
            { label: 'Submission Window', date: `${APPRAISAL_CYCLE.submission.start} – ${APPRAISAL_CYCLE.submission.end}`, done: true },
            { label: 'Manager Review', date: `${APPRAISAL_CYCLE.managerReview.start} – ${APPRAISAL_CYCLE.managerReview.end}`, done: false },
            { label: 'HOD Approval', date: `${APPRAISAL_CYCLE.hodApproval.start} – ${APPRAISAL_CYCLE.hodApproval.end}`, done: false },
          ].map((step, i) => (
            <div key={i} className="timeline-item">
              <div style={{
                width: 24, height: 24, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                background: step.done ? 'var(--navy)' : 'var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {step.done ? <span style={{ color: '#fff', fontSize: 12 }}>✓</span>
                  : <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--text-muted)' }} />}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: step.done ? 'var(--navy)' : 'var(--text-muted)' }}>{step.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{step.date}</div>
              </div>
            </div>
          ))}

          <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 10 }}>Quick Actions</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-sm" onClick={() => setPage('appraisal')}>✏️ Edit Appraisal</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage('history')}>📋 History</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ManagerDashboard({ user, appraisals, setPage }) {
  const pending   = appraisals.filter(a => a.status === 'submitted');
  const approved  = appraisals.filter(a => a.status === 'approved');
  const avgScore  = appraisals.length ? Math.round(appraisals.reduce((a,b)=>a+b.score,0)/appraisals.length) : 0;

  return (
    <div className="fade-up">
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)', borderRadius: 18, padding: '28px 32px', color: '#fff', marginBottom: 24, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.65, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>FY 2024–25 APPRAISAL CYCLE</div>
        <h2 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 6px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{greeting()}, {user.name.split(' ')[0]} 👋</h2>
        <div style={{ opacity: 0.75, fontSize: 15 }}>{user.dept} · {user.role} {user.level}</div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'PENDING REVIEW', value: pending.length, icon: '⏳', bg: 'var(--amber-light)', color: 'var(--amber)' },
          { label: 'APPROVED', value: approved.length, icon: '✅', bg: 'var(--green-light)', color: 'var(--green)' },
          { label: 'TOTAL SUBMITTED', value: appraisals.length, icon: '📋', bg: 'var(--navy-pale)', color: 'var(--navy)' },
          { label: 'AVG TEAM SCORE', value: avgScore || '—', icon: '◈', bg: 'var(--accent-light)', color: 'var(--accent)' },
        ].map((s,i) => (
          <div key={i} className="card fade-up" style={{ padding: '20px 22px', animationDelay: `${i*0.06}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.7 }}>{s.label}</div>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>{s.icon}</div>
            </div>
            <div style={{ fontSize: 30, fontWeight: 800, color: s.color, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Pending list */}
      <div className="card fade-up stagger-2" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Pending Reviews</div>
          <button className="btn btn-primary btn-sm" onClick={() => setPage('review')}>View All →</button>
        </div>
        {pending.length === 0 && <EmptyState icon="✅" title="All caught up!" sub="No pending reviews at this time." />}
        {pending.slice(0, 5).map(a => {
          const u = SEED_USERS.find(x => x.id === a.userId);
          return (
            <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <Avatar name={u?.name || '?'} size={40} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{u?.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u?.role} · FY {a.year}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: getScoreColor(a.score), fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{a.score}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>/ 100</div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setPage('review')}>Review</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
