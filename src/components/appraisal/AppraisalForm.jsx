import { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { TEMPLATES } from '../../data/seedData.js';
import { calcScore, getScoreColor } from '../../utils/scoreCalculator.js';
import { ProgressBar, ScoreRing } from '../common/UI.jsx';

/* ─── Document Upload Panel ─── */
const ALLOWED = ['application/pdf','image/jpeg','image/jpg','image/png',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const MAX_MB = 5;

function DocIcon({ type }) {
  if (type.includes('pdf'))   return <>📄</>;
  if (type.includes('image')) return <>🖼️</>;
  return <>📝</>;
}

function DocumentsPanel({ docs, setDocs }) {
  const inputRef  = useRef();
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState(null); // { name, src }

  const process = (files) => {
    Array.from(files).forEach(file => {
      if (!ALLOWED.includes(file.type)) {
        alert(`"${file.name}" type not supported.`); return;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        alert(`"${file.name}" exceeds ${MAX_MB} MB.`); return;
      }
      const reader = new FileReader();
      reader.onload = e => {
        setDocs(prev => [...prev, {
          id: `doc_${Date.now()}_${Math.random()}`,
          name: file.name, type: file.type, size: file.size,
          dataUrl: e.target.result,
          addedAt: new Date().toISOString(),
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const remove = id => setDocs(prev => prev.filter(d => d.id !== id));
  const fmtSize = b => b > 1024*1024 ? `${(b/1024/1024).toFixed(1)} MB` : `${Math.round(b/1024)} KB`;

  return (
    <div style={{ padding: 28 }}>
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontWeight: 800, fontSize: 19, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Supporting Documents</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
          Upload certificates, publications, awards, or other supporting evidence · PDF, DOC, JPG, PNG · max {MAX_MB} MB each
        </div>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); process(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        style={{
          border: `2px dashed ${drag ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 12, padding: '36px 24px', textAlign: 'center', cursor: 'pointer',
          background: drag ? 'var(--accent-light)' : 'var(--bg)',
          transition: 'all 0.2s', marginBottom: 20,
        }}
      >
        <input ref={inputRef} type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          style={{ display: 'none' }} onChange={e => process(e.target.files)} />
        <div style={{ fontSize: 32, marginBottom: 10 }}>📎</div>
        <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text)', marginBottom: 4 }}>
          {drag ? 'Drop files here' : 'Click or drag files here'}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Supported: PDF, DOC, DOCX, JPG, PNG · Max {MAX_MB} MB per file
        </div>
      </div>

      {/* File list */}
      {docs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 14 }}>
          No documents uploaded yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {docs.map(doc => (
            <div key={doc.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 16px', background: 'var(--bg)', borderRadius: 10,
              border: '1px solid var(--border)',
            }}>
              <span style={{ fontSize: 22 }}><DocIcon type={doc.type} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {doc.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {fmtSize(doc.size)} · Added {new Date(doc.addedAt).toLocaleDateString('en-IN')}
                </div>
              </div>
              {doc.type.includes('image') && (
                <button className="btn btn-ghost btn-sm" onClick={() => setPreview(doc)} style={{ fontSize: 12 }}>Preview</button>
              )}
              <button
                onClick={() => remove(doc.id)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: '2px 6px', borderRadius: 6 }}
                title="Remove"
              >×</button>
            </div>
          ))}
        </div>
      )}

      {/* Image preview lightbox */}
      {preview && (
        <div
          className="modal-overlay"
          onClick={() => setPreview(null)}
        >
          <div className="modal-box" style={{ maxWidth: 700, padding: 0, overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>{preview.name}</span>
              <button onClick={() => setPreview(null)} style={{ background: 'none', border: 'none', fontSize: 22, color: 'var(--text-muted)', cursor: 'pointer', lineHeight: 1 }}>×</button>
            </div>
            <img src={preview.dataUrl} alt={preview.name} style={{ width: '100%', display: 'block' }} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main AppraisalForm (original UI + Documents tab) ─── */
export default function AppraisalForm() {
  const { currentUser, appraisals, saveAppraisal, showToast } = useApp();
  const tpl      = TEMPLATES[currentUser.role] || [];
  const year     = new Date().getFullYear();
  const existing = appraisals.filter(a => a.userId === currentUser.id).sort((a,b) => b.year - a.year)[0];

  const blankSections = () => {
    const s = {};
    tpl.forEach(sec => { s[sec.id] = Array(sec.metrics.length).fill(5); });
    return s;
  };

  const [sections, setSections] = useState(existing?.sections || blankSections());
  const [comments, setComments] = useState(existing?.comments || '');
  const [documents, setDocuments] = useState(existing?.documents || []);
  const [activeTab, setActiveTab] = useState(tpl[0]?.id || '');
  const [saving, setSaving] = useState(false);

  const DOCS_TAB = '__docs__';
  const allTabs  = [...tpl.map(s => s.id), DOCS_TAB];

  const score          = calcScore(sections, currentUser.role);
  const completedCount = tpl.filter(sec => (sections[sec.id] || []).some(v => Number(v) > 0)).length;

  // Auto-save draft every 15s
  useEffect(() => {
    const timer = setInterval(() => doSave('draft', true), 15000);
    return () => clearInterval(timer);
  }, [sections, comments, documents]);

  const setMetric = (secId, idx, val) => {
    const clamped = Math.min(10, Math.max(0, Number(val)));
    setSections(prev => {
      const arr = [...(prev[secId] || [])];
      arr[idx] = clamped;
      return { ...prev, [secId]: arr };
    });
  };

  const doSave = async (status, silent = false) => {
    setSaving(true);
    const appraisal = {
      id: existing?.id || `ap_${Date.now()}`,
      userId: currentUser.id,
      year, sections, comments, documents, score, status,
      submittedAt: status === 'submitted' ? new Date().toISOString() : existing?.submittedAt,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    saveAppraisal(appraisal);
    if (!silent) showToast(status === 'submitted' ? '✅ Appraisal submitted!' : '💾 Draft saved');
    setSaving(false);
  };

  const curSec = tpl.find(s => s.id === activeTab);
  const secVals = sections[activeTab] || Array(curSec?.metrics.length || 4).fill(5);

  return (
    <div className="fade-up">
      {/* ── Header (original) ── */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>Self-Appraisal System</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>FY {year} · {currentUser.role} Template · Auto-saves every 15 seconds</p>
      </div>

      {/* ── Header row (original) ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, marginBottom: 22 }}>
        <div className="card" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-sub)', marginBottom: 8 }}>
            <span>Sections completed</span>
            <span style={{ fontWeight: 700 }}>{completedCount} / {tpl.length}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${(completedCount/tpl.length)*100}%`, background: 'linear-gradient(90deg, var(--navy), var(--accent))' }} />
          </div>
          {/* Document count indicator */}
          {documents.length > 0 && (
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              📎 {documents.length} document{documents.length > 1 ? 's' : ''} attached
            </div>
          )}
        </div>
        <div className="card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <ScoreRing score={score} size={64} />
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Live Score</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: getScoreColor(score) }}>{score >= 75 ? 'Excellent' : score >= 50 ? 'Good' : 'Needs Work'}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '210px 1fr', gap: 20 }}>
        {/* ── Section tabs (original + Documents tab) ── */}
        <div className="card" style={{ padding: 12, height: 'fit-content' }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.7, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '4px 8px 10px' }}>Sections</div>
          {tpl.map(sec => {
            const vals  = sections[sec.id] || [];
            const filled = vals.some(v => Number(v) > 0);
            const avg   = filled ? (vals.reduce((a,b) => a + Number(b||0), 0) / vals.length).toFixed(1) : null;
            return (
              <button key={sec.id} onClick={() => setActiveTab(sec.id)}
                className={`nav-item${activeTab === sec.id ? ' active' : ''}`}
                style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2, padding: '10px 12px', marginBottom: 2 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                  <span style={{ fontSize: 14 }}>{filled ? '✅' : '⬜'}</span>
                  <span style={{ flex: 1, fontSize: 13 }}>{sec.label}</span>
                </div>
                <div style={{ paddingLeft: 22, fontSize: 11, opacity: 0.65 }}>
                  Weight: {sec.weight}% {avg ? `· Avg: ${avg}` : ''}
                </div>
              </button>
            );
          })}

          {/* Documents tab — added below existing sections */}
          <div style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 8 }}>
            <button
              onClick={() => setActiveTab(DOCS_TAB)}
              className={`nav-item${activeTab === DOCS_TAB ? ' active' : ''}`}
              style={{ padding: '10px 12px' }}
            >
              <span style={{ fontSize: 14 }}>📎</span>
              <span style={{ flex: 1, fontSize: 13 }}>Documents</span>
              {documents.length > 0 && (
                <span style={{ fontSize: 11, fontWeight: 700, background: activeTab === DOCS_TAB ? 'rgba(255,255,255,0.25)' : 'var(--navy-pale)', color: activeTab === DOCS_TAB ? '#fff' : 'var(--navy)', padding: '1px 7px', borderRadius: 99 }}>
                  {documents.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ── Main content area ── */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {activeTab === DOCS_TAB ? (
            // Documents panel
            <DocumentsPanel docs={documents} setDocs={setDocuments} />
          ) : curSec ? (
            // Original metric inputs (unchanged)
            <div style={{ padding: 28 }}>
              <div style={{ marginBottom: 26 }}>
                <div style={{ fontWeight: 800, fontSize: 19, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{curSec.label}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Rate each metric from 0–10 · Weight: {curSec.weight}% of total</div>
              </div>

              {curSec.metrics.map((m, i) => {
                const val   = Number(secVals[i] ?? 5);
                const pct   = val * 10;
                const color = pct >= 70 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--red)';
                return (
                  <div key={i} style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <label style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{m}</label>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                        <span style={{ fontSize: 22, fontWeight: 800, color, fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>{val.toFixed(1)}</span>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>/10</span>
                      </div>
                    </div>
                    <input type="range" min={0} max={10} step={0.5} value={val}
                      onChange={e => setMetric(activeTab, i, e.target.value)}
                      style={{ width: '100%', accentColor: color, cursor: 'pointer' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                      <span>Poor (0)</span><span>Average (5)</span><span>Excellent (10)</span>
                    </div>
                  </div>
                );
              })}

              {/* Comments on last section (original) */}
              {activeTab === tpl[tpl.length-1]?.id && (
                <div style={{ marginTop: 8 }}>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>
                    Additional Comments <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(optional)</span>
                  </label>
                  <textarea value={comments} onChange={e => setComments(e.target.value)}
                    placeholder="Share any achievements, challenges, or additional context..."
                    className="input-field" style={{ minHeight: 100, resize: 'vertical' }} />
                </div>
              )}

              {/* Buttons (original) */}
              <div style={{ display: 'flex', gap: 12, marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                <button className="btn btn-ghost" onClick={() => doSave('draft')} disabled={saving}>💾 Save Draft</button>
                <button className="btn btn-primary" onClick={() => doSave('submitted')} disabled={saving}>📤 Submit Appraisal</button>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                  {tpl.indexOf(curSec) > 0 && (
                    <button className="btn btn-ghost" onClick={() => setActiveTab(tpl[tpl.indexOf(curSec)-1].id)}>← Prev</button>
                  )}
                  {tpl.indexOf(curSec) < tpl.length-1 && (
                    <button className="btn btn-primary" onClick={() => setActiveTab(tpl[tpl.indexOf(curSec)+1].id)}>Next →</button>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
