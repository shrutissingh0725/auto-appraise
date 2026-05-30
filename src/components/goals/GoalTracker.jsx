import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { EmptyState, Modal, Badge } from '../common/UI.jsx';

const CATEGORIES = ['Teaching', 'Research', 'Publication', 'Project', 'Certification', 'Service', 'Personal', 'Other'];
const PRIORITIES  = ['High', 'Medium', 'Low'];

const PRIORITY_COLOR = { High: 'red', Medium: 'amber', Low: 'green' };

/* ─── Single goal card ─── */
function GoalCard({ goal, onEdit, onDelete, onUpdateProgress }) {
  const [progEdit, setProgEdit] = useState(false);
  const [progVal, setProgVal]   = useState(goal.progress);

  const deadline  = new Date(goal.deadline);
  const now       = new Date();
  const daysLeft  = Math.ceil((deadline - now) / (1000*60*60*24));
  const overdue   = daysLeft < 0 && goal.progress < 100;
  const dueSoon   = daysLeft >= 0 && daysLeft <= 7 && goal.progress < 100;
  const done      = goal.progress >= 100;

  const progressColor = done ? 'var(--green)' : overdue ? 'var(--red)' : goal.progress >= 60 ? 'var(--amber)' : 'var(--accent)';

  const saveProgress = () => {
    onUpdateProgress(goal.id, progVal);
    setProgEdit(false);
  };

  return (
    <div className="card" style={{ padding: 20, position: 'relative', overflow: 'hidden' }}>
      {/* Priority stripe */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: `var(--${PRIORITY_COLOR[goal.priority]})` }} />

      <div style={{ paddingLeft: 8 }}>
        {/* Top row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div style={{ flex: 1, marginRight: 12 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', marginBottom: 4 }}>{goal.title}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <Badge label={goal.category} variant="navy" size="sm" />
              <Badge label={goal.priority} variant={PRIORITY_COLOR[goal.priority]} size="sm" />
              {goal.semester && <Badge label={`${goal.semester} ${goal.year}`} variant="default" size="sm" />}
            </div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: progressColor, fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>{goal.progress}%</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>progress</div>
          </div>
        </div>

        {goal.description && (
          <div style={{ fontSize: 13, color: 'var(--text-sub)', marginBottom: 12, lineHeight: 1.5 }}>{goal.description}</div>
        )}

        {/* Progress bar */}
        <div style={{ marginBottom: 10 }}>
          <div style={{ height: 8, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${goal.progress}%`, background: progressColor, borderRadius: 99, transition: 'width 0.5s ease' }} />
          </div>
        </div>

        {/* Deadline + status */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontSize: 12 }}>
            {done ? (
              <span style={{ color: 'var(--green)', fontWeight: 700 }}>✅ Completed</span>
            ) : overdue ? (
              <span style={{ color: 'var(--red)', fontWeight: 700 }}>⚠️ Overdue by {Math.abs(daysLeft)} day{Math.abs(daysLeft)!==1?'s':''}</span>
            ) : dueSoon ? (
              <span style={{ color: 'var(--amber)', fontWeight: 700 }}>⏰ Due in {daysLeft} day{daysLeft!==1?'s':''}</span>
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>📅 Due {deadline.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            )}
          </div>
          {!done && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {Math.max(0, 100 - goal.progress)}% remaining
            </span>
          )}
        </div>

        {/* Inline progress editor */}
        {progEdit ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
            <input type="range" min={0} max={100} step={5} value={progVal}
              onChange={e => setProgVal(Number(e.target.value))}
              style={{ flex: 1, accentColor: 'var(--accent)' }} />
            <span style={{ fontWeight: 700, width: 36, color: 'var(--accent)', fontSize: 14 }}>{progVal}%</span>
            <button className="btn btn-primary btn-sm" onClick={saveProgress}>Save</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setProgEdit(false); setProgVal(goal.progress); }}>✕</button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setProgEdit(true)}>📊 Update Progress</button>
            <button className="btn btn-ghost btn-sm" onClick={() => onEdit(goal)}>✏️ Edit</button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => onDelete(goal.id)}
              style={{ color: 'var(--red)', borderColor: 'var(--red-light)' }}
            >🗑️ Delete</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Add / Edit modal ─── */
function GoalModal({ open, onClose, onSave, editGoal }) {
  const { currentUser } = useApp();
  const blank = { title: '', description: '', category: 'Teaching', priority: 'Medium', deadline: '', semester: 'Odd', year: new Date().getFullYear(), progress: 0 };
  const [form, setForm] = useState(blank);

  useEffect(() => {
    setForm(editGoal ? { ...editGoal } : blank);
  }, [editGoal, open]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.title.trim()) { alert('Goal title is required.'); return; }
    if (!form.deadline)     { alert('Deadline is required.'); return; }
    onSave({
      ...form,
      id: form.id || `goal_${Date.now()}`,
      userId: currentUser.id,
      createdAt: form.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editGoal ? 'Edit Goal' : 'Set New Goal'}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Goal Title *</label>
          <input className="input-field" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Publish 2 research papers" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Description</label>
          <textarea className="input-field" value={form.description} onChange={e => set('description', e.target.value)}
            placeholder="What do you want to achieve and how?" style={{ minHeight: 80, resize: 'vertical' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Category</label>
            <select className="input-field" value={form.category} onChange={e => set('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Priority</label>
            <select className="input-field" value={form.priority} onChange={e => set('priority', e.target.value)}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Semester</label>
            <select className="input-field" value={form.semester} onChange={e => set('semester', e.target.value)}>
              <option>Odd</option><option>Even</option><option>Annual</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Year</label>
            <select className="input-field" value={form.year} onChange={e => set('year', Number(e.target.value))}>
              {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Deadline *</label>
            <input type="date" className="input-field" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
          </div>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
            Initial Progress: <span style={{ color: 'var(--accent)' }}>{form.progress}%</span>
          </label>
          <input type="range" min={0} max={100} step={5} value={form.progress}
            onChange={e => set('progress', Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent)' }} />
        </div>
        <div style={{ display: 'flex', gap: 10, paddingTop: 8 }}>
          <button className="btn btn-primary" onClick={submit}>💾 {editGoal ? 'Update Goal' : 'Add Goal'}</button>
          <button className="btn btn-ghost"   onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Modal>
  );
}

/* ─── Reminder banner ─── */
function ReminderBanner({ goals }) {
  const urgent = goals.filter(g => {
    if (g.progress >= 100) return false;
    const days = Math.ceil((new Date(g.deadline) - new Date()) / (1000*60*60*24));
    return days >= 0 && days <= 7;
  });
  const overdue = goals.filter(g => g.progress < 100 && new Date(g.deadline) < new Date());

  if (!urgent.length && !overdue.length) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
      {overdue.length > 0 && (
        <div style={{ padding: '12px 16px', background: 'var(--red-light)', borderRadius: 10, border: '1px solid var(--red)', fontSize: 13, color: 'var(--red)', fontWeight: 600 }}>
          ⚠️ {overdue.length} goal{overdue.length>1?'s are':' is'} overdue: {overdue.map(g=>g.title).join(', ')}
        </div>
      )}
      {urgent.length > 0 && (
        <div style={{ padding: '12px 16px', background: 'var(--amber-light)', borderRadius: 10, border: '1px solid var(--amber)', fontSize: 13, color: 'var(--amber)', fontWeight: 600 }}>
          ⏰ Reminder: {urgent.length} goal{urgent.length>1?'s are':' is'} due within 7 days: {urgent.map(g=>g.title).join(', ')}
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ─── */
export default function GoalTracker() {
  const { currentUser, goals, saveGoal, deleteGoal, showToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editGoal,  setEditGoal]  = useState(null);
  const [filter, setFilter]       = useState('all'); // all | active | done | overdue

  const myGoals = goals.filter(g => g.userId === currentUser.id);

  const handleSave = (goal) => {
    saveGoal(goal);
    showToast(editGoal ? '✅ Goal updated!' : '🎯 Goal added!');
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this goal?')) return;
    deleteGoal(id);
    showToast('🗑️ Goal deleted');
  };

  const handleUpdateProgress = (id, progress) => {
    const goal = myGoals.find(g => g.id === id);
    if (!goal) return;
    saveGoal({ ...goal, progress, updatedAt: new Date().toISOString() });
    showToast(progress >= 100 ? '🎉 Goal completed!' : '📊 Progress updated!');
  };

  const openEdit = (goal) => { setEditGoal(goal); setModalOpen(true); };
  const openAdd  = ()     => { setEditGoal(null); setModalOpen(true); };

  const now = new Date();
  const filtered = myGoals.filter(g => {
    if (filter === 'done')    return g.progress >= 100;
    if (filter === 'overdue') return g.progress < 100 && new Date(g.deadline) < now;
    if (filter === 'active')  return g.progress < 100 && new Date(g.deadline) >= now;
    return true;
  }).sort((a,b) => new Date(a.deadline) - new Date(b.deadline));

  const stats = {
    total:    myGoals.length,
    done:     myGoals.filter(g => g.progress >= 100).length,
    active:   myGoals.filter(g => g.progress < 100 && new Date(g.deadline) >= now).length,
    overdue:  myGoals.filter(g => g.progress < 100 && new Date(g.deadline) < now).length,
    avgProg:  myGoals.length ? Math.round(myGoals.reduce((s,g)=>s+g.progress,0)/myGoals.length) : 0,
  };

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>Goal Tracker</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Set and track your semester / annual goals · FY 2024–25</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>＋ Add Goal</button>
      </div>

      {/* Reminders */}
      <ReminderBanner goals={myGoals} />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 22 }}>
        {[
          { label: 'TOTAL',      value: stats.total,   color: 'var(--navy)',  bg: 'var(--navy-pale)' },
          { label: 'ACTIVE',     value: stats.active,  color: 'var(--accent)', bg: 'var(--accent-light)' },
          { label: 'COMPLETED',  value: stats.done,    color: 'var(--green)', bg: 'var(--green-light)' },
          { label: 'OVERDUE',    value: stats.overdue, color: 'var(--red)',   bg: 'var(--red-light)' },
          { label: 'AVG PROGRESS', value: `${stats.avgProg}%`, color: 'var(--purple)', bg: 'var(--purple-light)' },
        ].map((s,i) => (
          <div key={i} className="card fade-up" style={{ padding: '16px 18px', animationDelay: `${i*0.04}s` }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Overall progress bar */}
      {myGoals.length > 0 && (
        <div className="card" style={{ padding: '14px 20px', marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-sub)', marginBottom: 8 }}>
            <span style={{ fontWeight: 600 }}>Overall Goal Completion</span>
            <span style={{ fontWeight: 700 }}>{stats.done} / {stats.total} goals</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${stats.total ? (stats.done/stats.total)*100 : 0}%`, background: 'linear-gradient(90deg, var(--green), var(--accent))' }} />
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        {[['all','All Goals'],['active','Active'],['done','Completed'],['overdue','Overdue']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)}
            className={filter === val ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}>
            {label}{val === 'overdue' && stats.overdue > 0 ? ` (${stats.overdue})` : ''}
          </button>
        ))}
      </div>

      {/* Goal cards */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="🎯"
            title={filter === 'all' ? 'No goals yet' : `No ${filter} goals`}
            sub={filter === 'all' ? 'Start by setting your goals for this semester or year.' : ''}
            action={filter === 'all' ? <button className="btn btn-primary btn-sm" onClick={openAdd}>＋ Add your first goal</button> : null}
          />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {filtered.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onEdit={openEdit}
              onDelete={handleDelete}
              onUpdateProgress={handleUpdateProgress}
            />
          ))}
        </div>
      )}

      <GoalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        editGoal={editGoal}
      />
    </div>
  );
}
