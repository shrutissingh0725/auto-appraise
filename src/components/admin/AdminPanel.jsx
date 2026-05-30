import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { store } from '../../utils/storage.js';
import { SEED_USERS } from '../../data/seedData.js';
import { Avatar, Badge, Modal } from '../common/UI.jsx';

export default function AdminPanel() {
  const { showToast, appraisals } = useApp();
  const users = store.get('sas_users', SEED_USERS);
  const [showConfirm, setShowConfirm] = useState(false);

  const resetData = () => {
    store.set('sas_appraisals', []);
    store.set('sas_notifications', []);
    showToast('All appraisal data has been reset');
    setShowConfirm(false);
    setTimeout(() => window.location.reload(), 800);
  };

  const templateInfo = {
    Academic:       [{ l:'Teaching', w:30 }, { l:'Research', w:35 }, { l:'Service', w:20 }, { l:'Prof Dev', w:15 }],
    Technical:      [{ l:'Performance', w:35 }, { l:'Support', w:30 }, { l:'Innovation', w:20 }, { l:'Collaboration', w:15 }],
    Administrative: [{ l:'Core Duties', w:40 }, { l:'Communication', w:25 }, { l:'Compliance', w:20 }, { l:'Initiative', w:15 }],
  };

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontWeight: 800, fontSize: 22, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>Admin Panel</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Manage users, templates, and system data</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Users', value: users.length, icon: '👥' },
          { label: 'Employees', value: users.filter(u=>u.level==='Employee').length, icon: '👤' },
          { label: 'Appraisals', value: appraisals.length, icon: '📋' },
        ].map((s,i) => (
          <div key={i} className="card" style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--navy-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--navy)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{s.value}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)', marginBottom: 18, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>User Directory</div>
        <table className="data-table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Level</th><th>Dept</th></tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={u.name} size={32} />
                    <span style={{ fontWeight: 500 }}>{u.name}</span>
                  </div>
                </td>
                <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                <td><Badge label={u.role} variant="navy" /></td>
                <td><Badge label={u.level} variant={u.level==='HOD'?'green':u.level==='Manager'?'accent':'default'} /></td>
                <td style={{ color: 'var(--text-sub)' }}>{u.dept}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)', marginBottom: 18, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Appraisal Templates</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
          {Object.entries(templateInfo).map(([role, sections]) => (
            <div key={role} style={{ padding: 16, background: 'var(--bg)', borderRadius: 12, border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--navy)', marginBottom: 12 }}>
                <Badge label={role} variant="navy" size="sm" />
              </div>
              {sections.map(s => (
                <div key={s.l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text-sub)' }}>{s.l}</span>
                  <span style={{ fontWeight: 700, color: 'var(--navy)' }}>{s.w}%</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 24, border: '1.5px solid var(--red-light)' }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--red)', marginBottom: 6 }}>Danger Zone</div>
        <p style={{ fontSize: 14, color: 'var(--text-sub)', marginBottom: 16 }}>
          Permanently delete all appraisal records and notifications. User accounts will be preserved.
        </p>
        <button className="btn btn-danger" onClick={() => setShowConfirm(true)}>Reset All Appraisal Data</button>
      </div>

      <Modal open={showConfirm} onClose={() => setShowConfirm(false)} title="Confirm Reset">
        <p style={{ color: 'var(--text-sub)', fontSize: 15, marginBottom: 24 }}>
          Are you sure? This action <strong>cannot be undone</strong>.
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-danger" onClick={resetData}>Yes, Reset Everything</button>
          <button className="btn btn-ghost" onClick={() => setShowConfirm(false)}>Cancel</button>
        </div>
      </Modal>
    </div>
  );
}
