import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { SEED_USERS, TEMPLATES } from '../../data/seedData.js';
import { Avatar, StatusBadge, ScoreRing, ProgressBar, EmptyState, Badge } from '../common/UI.jsx';
import { getScoreColor, getScoreLabel } from '../../utils/scoreCalculator.js';

export default function ReviewPanel() {
  const { appraisals, updateAppraisalStatus, showToast } = useApp();
  const [selected, setSelected]   = useState(null);
  const [comment, setComment]     = useState('');
  const [filter, setFilter]       = useState('submitted');

  const filtered = appraisals.filter(a => filter === 'all' ? true : a.status === filter)
    .sort((a,b) => new Date(b.submittedAt||0) - new Date(a.submittedAt||0));

  const act = (id, status) => {
    if (status === 'revision' && !comment.trim()) { showToast('Please add a comment for revision', 'error'); return; }
    updateAppraisalStatus(id, status, comment);
    setSelected(null);
    setComment('');
  };

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>Review Panel</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Review, approve, or request revisions on employee appraisals</p>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[
          { key: 'submitted', label: 'Pending', count: appraisals.filter(a=>a.status==='submitted').length },
          { key: 'approved',  label: 'Approved', count: appraisals.filter(a=>a.status==='approved').length },
          { key: 'revision',  label: 'Revision', count: appraisals.filter(a=>a.status==='revision').length },
          { key: 'rejected',  label: 'Rejected', count: appraisals.filter(a=>a.status==='rejected').length },
          { key: 'all',       label: 'All', count: appraisals.length },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-ghost'}`}
          >
            {f.label} {f.count > 0 && <span style={{ background: filter===f.key?'rgba(255,255,255,0.25)':'var(--border)', borderRadius: 99, padding: '1px 7px', fontSize: 11 }}>{f.count}</span>}
          </button>
        ))}
      </div>

      {filtered.length === 0 && <EmptyState icon="✅" title="Nothing here" sub={`No appraisals with status "${filter}"`} />}

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1.1fr' : '1fr', gap: 20 }}>
        {/* List */}
        <div>
          {filtered.map(a => {
            const u = SEED_USERS.find(x => x.id === a.userId);
            return (
              <div key={a.id}
                className="card"
                style={{ padding: 20, marginBottom: 12, cursor: 'pointer', border: `1.5px solid ${selected?.id === a.id ? 'var(--navy)' : 'var(--border)'}`, transition: 'all 0.15s' }}
                onClick={() => { setSelected(prev => prev?.id===a.id?null:a); setComment(''); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <Avatar name={u?.name || '?'} size={44} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{u?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u?.role} · {u?.dept} · FY {a.year}</div>
                    {a.submittedAt && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Submitted: {new Date(a.submittedAt).toLocaleDateString('en-IN')}</div>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                      <span style={{ fontSize: 24, fontWeight: 800, color: getScoreColor(a.score), fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{a.score}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>/100</span>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        {selected && (() => {
          const u = SEED_USERS.find(x => x.id === selected.userId);
          const tpl = TEMPLATES[u?.role] || [];
          return (
            <div className="card fade-up" style={{ padding: 26, height: 'fit-content', position: 'sticky', top: 80 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar name={u?.name||'?'} size={44} />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{u?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u?.role} · {u?.dept}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                  <ScoreRing score={selected.score} size={68} />
                  <div style={{ fontSize: 12, color: getScoreColor(selected.score), fontWeight: 600 }}>{getScoreLabel(selected.score)}</div>
                </div>
              </div>

              {/* Section breakdown */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--text-muted)', marginBottom: 12 }}>Section Breakdown</div>
                {tpl.map(sec => {
                  const vals = selected.sections?.[sec.id] || [];
                  const avg = vals.length ? vals.reduce((a,b)=>a+Number(b||0),0)/vals.length : 0;
                  const pct = avg * 10;
                  return (
                    <div key={sec.id} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                        <span style={{ color: 'var(--text-sub)' }}>{sec.label} <span style={{ color: 'var(--text-muted)' }}>({sec.weight}%)</span></span>
                        <span style={{ fontWeight: 700, color: 'var(--text)' }}>{avg.toFixed(1)}/10</span>
                      </div>
                      <ProgressBar value={pct} max={100} />
                    </div>
                  );
                })}
              </div>

              {/* Employee comments */}
              {selected.comments && (
                <div style={{ padding: '12px 14px', background: 'var(--bg)', borderRadius: 10, fontSize: 13, color: 'var(--text-sub)', marginBottom: 18, borderLeft: '3px solid var(--accent)' }}>
                  <div style={{ fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, color: 'var(--text-muted)', marginBottom: 4 }}>Employee Comments</div>
                  {selected.comments}
                </div>
              )}

              {/* Review comment */}
              {selected.status !== 'approved' && selected.status !== 'rejected' && (
                <>
                  <div style={{ marginBottom: 8 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 7 }}>Your Review Comment</label>
                    <textarea
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="Add feedback for the employee…"
                      className="input-field"
                      style={{ minHeight: 80, resize: 'vertical' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-success" onClick={() => act(selected.id, 'approved')}>✅ Approve</button>
                    <button className="btn btn-danger"  onClick={() => act(selected.id, 'revision')}>🔁 Request Revision</button>
                    <button className="btn btn-danger"  onClick={() => act(selected.id, 'rejected')} style={{ background: '#7f1d1d', borderColor: '#7f1d1d' }}>❌ Reject</button>
                  </div>
                </>
              )}

              {selected.status === 'approved' && (
                <div style={{ padding: '12px 14px', background: 'var(--green-light)', borderRadius: 10, fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>
                  ✅ This appraisal has been approved.
                </div>
              )}

              {selected.status === 'rejected' && (
                <div style={{ padding: '12px 14px', background: '#fee2e2', borderRadius: 10, fontSize: 13, color: '#991b1b', fontWeight: 600 }}>
                  ❌ This appraisal has been rejected.
                </div>
              )}

              {selected.managerComment && (
                <div style={{ marginTop: 14, padding: '12px 14px', background: 'var(--navy-pale)', borderRadius: 10, fontSize: 13, color: 'var(--navy)', borderLeft: '3px solid var(--navy)' }}>
                  <div style={{ fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Previous Comment</div>
                  {selected.managerComment}
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
