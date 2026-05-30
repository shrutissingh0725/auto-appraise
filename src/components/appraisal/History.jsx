import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { TEMPLATES } from '../../data/seedData.js';
import { getScoreColor, getScoreLabel } from '../../utils/scoreCalculator.js';
import { ScoreRing, StatusBadge, ProgressBar, EmptyState, Badge } from '../common/UI.jsx';

function generateFeedback(user, appraisal) {
  const tpl = TEMPLATES[user.role] || [];
  const secScores = tpl.map(sec => {
    const vals = appraisal.sections?.[sec.id] || [];
    const avg = vals.length ? vals.reduce((a,b)=>a+Number(b||0),0)/vals.length : 0;
    return { ...sec, avg };
  });

  const best = secScores.slice().sort((a,b)=>b.avg-a.avg).slice(0,2);
  const worst = secScores.slice().sort((a,b)=>a.avg-b.avg).slice(0,2);
  const score = appraisal.score;

  const overallText = score >= 85
    ? `Outstanding performance! ${user.name.split(' ')[0]} has demonstrated exceptional dedication and results across all key areas.`
    : score >= 70
    ? `Strong overall performance with consistent delivery across most sections. A few targeted improvements can take results to the next level.`
    : score >= 55
    ? `Solid foundation with some areas performing well, while others need focused attention over the next cycle.`
    : `This appraisal highlights specific growth opportunities. With structured effort in the priority areas below, significant improvement is achievable.`;

  const improvements = {
    teaching:    'Focus on incorporating student feedback into lesson planning. Consider adopting more active-learning techniques and tracking student outcomes systematically.',
    research:    'Aim to collaborate on at least one cross-institutional research project. Prioritize journals with higher impact factors for upcoming submissions.',
    service:     'Take on a visible leadership role in at least one institutional committee. Volunteer for cross-departmental initiatives to build broader influence.',
    profdev:     'Create a structured 90-day learning plan targeting a certification or skill directly applicable to your role.',
    performance: 'Improve task tracking with a project management tool. Document processes to reduce rework and improve handoff quality.',
    support:     'Reduce average response time by setting priority SLAs. Proactively reach out to repeat-issue users for root-cause resolution.',
    innovation:  'Dedicate 10% of work time to experimenting with new tools or approaches. Share findings monthly with the team.',
    collab:      'Schedule regular knowledge-sharing sessions. Create or contribute to internal documentation to scale your expertise.',
    coreduties:  'Introduce checklists for recurring tasks to improve accuracy. Review workflows quarterly for bottlenecks.',
    comm:        'Standardise reporting templates. Practice concise written summaries for cross-department communication.',
    compliance:  'Schedule quarterly internal audits and document any deviations immediately. Stay current with policy updates.',
    initiative:  'Identify one process problem per quarter and propose a solution with measurable outcomes.',
  };

  return { overallText, best, worst, improvements };
}

export default function History() {
  const { currentUser, appraisals } = useApp();
  const myAppraisals = appraisals.filter(a => a.userId === currentUser.id).sort((a,b)=>b.year-a.year);
  const [selected, setSelected] = useState(null);

  const feedback = selected ? generateFeedback(currentUser, selected) : null;
  const tpl = TEMPLATES[currentUser.role] || [];

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>Appraisal History</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Your complete appraisal records with performance feedback</p>
      </div>

      {myAppraisals.length === 0 && (
        <EmptyState icon="📭" title="No appraisals yet" sub="Your submitted appraisals will appear here." />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1.1fr' : '1fr', gap: 22 }}>
        {/* List */}
        <div>
          {myAppraisals.map(a => (
            <div key={a.id}
              className="card"
              onClick={() => setSelected(prev => prev?.id === a.id ? null : a)}
              style={{ padding: 22, marginBottom: 14, cursor: 'pointer', border: `1.5px solid ${selected?.id === a.id ? 'var(--navy)' : 'var(--border)'}`, transition: 'all 0.18s' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>FY {a.year}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                    {a.submittedAt ? `Submitted: ${new Date(a.submittedAt).toLocaleDateString('en-IN')}` : 'Draft'}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                  <ScoreRing score={a.score} size={70} />
                  <StatusBadge status={a.status} />
                </div>
              </div>

              {/* Section bars */}
              {tpl.map(sec => {
                const vals = a.sections?.[sec.id] || [];
                const avg = vals.length ? Math.round(vals.reduce((x,b)=>x+Number(b||0),0)/vals.length * 10) : 0;
                return (
                  <div key={sec.id} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-sub)', marginBottom: 4 }}>
                      <span>{sec.label}</span><span style={{ fontWeight: 700 }}>{avg}</span>
                    </div>
                    <ProgressBar value={avg} max={100} />
                  </div>
                );
              })}

              {a.managerComment && (
                <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--navy-pale)', borderRadius: 10, fontSize: 13, color: 'var(--navy)', borderLeft: '3px solid var(--navy)' }}>
                  <span style={{ fontWeight: 700 }}>Manager: </span>{a.managerComment}
                </div>
              )}

              <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
                <button
                  onClick={e => { e.stopPropagation(); setSelected(prev => prev?.id === a.id ? null : a); }}
                  className={`btn btn-sm ${selected?.id === a.id ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {selected?.id === a.id ? '✕ Close Feedback' : '📊 View Feedback'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Feedback Panel */}
        {selected && feedback && (
          <div className="card fade-up" style={{ padding: 26, height: 'fit-content', position: 'sticky', top: 80 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 17, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>📊 Performance Feedback</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>FY {selected.year} · {getScoreLabel(selected.score)}</div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: 'var(--text-muted)', lineHeight: 1 }}>×</button>
            </div>

            {/* Overall */}
            <div style={{ padding: 16, background: 'var(--navy-pale)', borderRadius: 12, marginBottom: 20, borderLeft: '4px solid var(--navy)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--navy)', marginBottom: 6 }}>Overall Assessment</div>
              <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.6, margin: 0 }}>{feedback.overallText}</p>
            </div>

            {/* Strengths */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={{ background: 'var(--green-light)', borderRadius: 6, padding: '2px 8px', fontSize: 11 }}>✅ STRENGTHS</span>
              </div>
              {feedback.best.map((sec, i) => (
                <div key={i} style={{ padding: '10px 14px', background: 'var(--green-light)', borderRadius: 10, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 13 }}>
                    {sec.avg.toFixed(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>{sec.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Average score: {sec.avg.toFixed(1)}/10 · Weight: {sec.weight}%</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Areas to improve */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--amber)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={{ background: 'var(--amber-light)', borderRadius: 6, padding: '2px 8px', fontSize: 11 }}>🎯 AREAS TO IMPROVE</span>
              </div>
              {feedback.worst.map((sec, i) => (
                <div key={i} style={{ padding: '12px 14px', background: 'var(--amber-light)', borderRadius: 10, marginBottom: 10, borderLeft: '3px solid var(--amber)' }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 4 }}>{sec.label} <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>· {sec.avg.toFixed(1)}/10</span></div>
                  <p style={{ fontSize: 13, color: 'var(--text-sub)', lineHeight: 1.6, margin: 0 }}>
                    {feedback.improvements[sec.id] || 'Focus on consistent delivery and seek feedback from peers and supervisors to identify specific improvement areas.'}
                  </p>
                </div>
              ))}
            </div>

            {/* Closing */}
            <div style={{ padding: '14px 16px', background: 'var(--bg)', borderRadius: 10, fontSize: 13, color: 'var(--text-sub)', lineHeight: 1.6, fontStyle: 'italic', borderLeft: '3px solid var(--accent)' }}>
              💡 Keep building on your strengths and address the improvement areas systematically in the next cycle. Consistent growth over time is what defines excellence.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
