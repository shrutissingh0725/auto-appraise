import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { Avatar, Badge } from './UI.jsx';

const NAV_ITEMS = {
  Employee: [
    { id: 'dashboard',    icon: '⊞',  label: 'Dashboard' },
    { id: 'appraisal',   icon: '✏️',  label: 'My Appraisal' },
    { id: 'history',     icon: '📋',  label: 'History' },
    { id: 'performance', icon: '📈',  label: 'Performance' },
    { id: 'goals',       icon: '🎯',  label: 'Goals' },
    { id: 'profile',     icon: '👤',  label: 'Profile' },
  ],
  Manager: [
    { id: 'dashboard',   icon: '⊞',  label: 'Dashboard' },
    { id: 'review',      icon: '🔍',  label: 'Review Panel' },
    { id: 'performance', icon: '📈',  label: 'Performance' },
    { id: 'goals',       icon: '🎯',  label: 'Goals' },
    { id: 'profile',     icon: '👤',  label: 'Profile' },
  ],
  HOD: [
    { id: 'dashboard',   icon: '⊞',  label: 'Dashboard' },
    { id: 'review',      icon: '🔍',  label: 'Review Panel' },
    { id: 'analytics',   icon: '📊',  label: 'Analytics' },
    { id: 'performance', icon: '📈',  label: 'Performance' },
    { id: 'goals',       icon: '🎯',  label: 'Goals' },
    { id: 'admin',       icon: '⚙️',  label: 'Admin' },
    { id: 'profile',     icon: '👤',  label: 'Profile' },
  ],
};

export function Sidebar() {
  const { currentUser, page, setPage, logout } = useApp();
  const items = NAV_ITEMS[currentUser.level] || NAV_ITEMS.Employee;

  return (
    <aside style={{
      width: 'var(--sidebar-width)', background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: 17,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}>A</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--navy)', letterSpacing: -0.4, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>AutoAppraise</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>FY 2024–25 Appraisal Cycle</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '14px 12px', overflowY: 'auto' }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.8, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '0 10px', marginBottom: 8 }}>Menu</div>
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`nav-item${page === item.id ? ' active' : ''}`}
          >
            <span style={{ fontSize: 16, lineHeight: 1 }}>{item.icon}</span>
            <span>{item.label}</span>
            {page === item.id && (
              <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.6)' }} />
            )}
          </button>
        ))}
      </nav>

      {/* User footer */}
      <div style={{ padding: '14px 12px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 10, background: 'var(--bg)', marginBottom: 8 }}>
          <Avatar name={currentUser.name} size={34} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentUser.name.split(' ').slice(0,2).join(' ')}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{currentUser.role} · {currentUser.level}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center', fontSize: 13, padding: '8px' }}
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}

export function TopBar() {
  const { currentUser, notifications, markNotificationsRead } = useApp();
  const [showNotifs, setShowNotifs] = useState(false);
  const unread = notifications.filter(n => !n.read).length;

  const pageTitle = {
    dashboard: 'Dashboard', appraisal: 'My Appraisal', history: 'History',
    review: 'Review Panel', analytics: 'Analytics', admin: 'Admin Panel',
    profile: 'Profile', performance: 'Performance Dashboard', goals: 'Goal Tracker',
  };
  const { page } = useApp();

  const toggle = () => {
    setShowNotifs(s => !s);
    if (!showNotifs) markNotificationsRead();
  };

  return (
    <header style={{
      height: 'var(--topbar-h)', background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 28px', position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div>
        <div style={{ fontWeight: 700, fontSize: 17, color: 'var(--text)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{pageTitle[page] || 'Dashboard'}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>FY 2024–25 Appraisal Cycle</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {/* Notification Bell */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={toggle}
            style={{
              width: 38, height: 38, borderRadius: 10, border: '1px solid var(--border)',
              background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, cursor: 'pointer', position: 'relative',
            }}
          >
            🔔
            {unread > 0 && (
              <span style={{
                position: 'absolute', top: -4, right: -4,
                width: 18, height: 18, borderRadius: '50%',
                background: 'var(--red)', color: '#fff',
                fontSize: 10, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '2px solid var(--surface)',
              }}>{unread > 9 ? '9+' : unread}</span>
            )}
          </button>
          {showNotifs && (
            <div style={{
              position: 'absolute', right: 0, top: 'calc(100% + 8px)',
              width: 320, background: 'var(--surface)',
              border: '1px solid var(--border)', borderRadius: 14,
              boxShadow: 'var(--shadow-md)', zIndex: 200, overflow: 'hidden',
              animation: 'fadeUp 0.2s ease',
            }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>
                Notifications
              </div>
              {notifications.length === 0 && (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>All caught up! ✅</div>
              )}
              {notifications.slice(0, 8).map((n, i) => (
                <div key={i} style={{
                  padding: '11px 16px', borderBottom: '1px solid var(--border)',
                  fontSize: 13, color: 'var(--text-sub)',
                  background: n.read ? 'transparent' : 'var(--navy-pale)',
                }}>
                  {n.msg}
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                    {new Date(n.ts).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User chip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px 6px 6px', borderRadius: 99, background: 'var(--bg)', border: '1px solid var(--border)' }}>
          <Avatar name={currentUser.name} size={30} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', lineHeight: 1.2 }}>{currentUser.name.split(' ').slice(0,2).join(' ')}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{currentUser.role} · {currentUser.level}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
