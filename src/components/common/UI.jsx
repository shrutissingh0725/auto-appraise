import { useState } from 'react';
import { getScoreColor } from '../../utils/scoreCalculator.js';

/* ── Avatar ── */
export function Avatar({ name = '?', size = 38 }) {
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const hue = (name.charCodeAt(0) * 83 + name.charCodeAt(1) * 17) % 360;
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      background: `hsl(${hue},55%,88%)`, color: `hsl(${hue},55%,28%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: size * 0.37,
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    }}>
      {initials}
    </div>
  );
}

/* ── Badge ── */
export function Badge({ label, variant = 'default', size = 'md' }) {
  const map = {
    default:  { bg: 'var(--bg)',           color: 'var(--text-sub)' },
    navy:     { bg: 'var(--navy-pale)',     color: 'var(--navy)' },
    accent:   { bg: 'var(--accent-light)',  color: 'var(--accent)' },
    green:    { bg: 'var(--green-light)',   color: 'var(--green)' },
    amber:    { bg: 'var(--amber-light)',   color: 'var(--amber)' },
    red:      { bg: 'var(--red-light)',     color: 'var(--red)' },
    purple:   { bg: 'var(--purple-light)',  color: 'var(--purple)' },
  };
  const c = map[variant] || map.default;
  const pad = size === 'sm' ? '2px 8px' : '4px 11px';
  const fs  = size === 'sm' ? 11 : 12;
  return (
    <span className="badge" style={{ background: c.bg, color: c.color, padding: pad, fontSize: fs }}>
      {label}
    </span>
  );
}

/* ── Status Badge ── */
export function StatusBadge({ status }) {
  const map = {
    draft:     { label: 'Draft',     variant: 'default' },
    submitted: { label: 'Submitted', variant: 'amber' },
    approved:  { label: 'Approved',  variant: 'green' },
    revision:  { label: 'Revision',  variant: 'red' },
  };
  const c = map[status] || map.draft;
  return <Badge label={c.label} variant={c.variant} />;
}

/* ── Score Ring (SVG donut) ── */
export function ScoreRing({ score, size = 80 }) {
  const r = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = getScoreColor(score);
  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth={7} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={7}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div style={{ fontSize: size * 0.26, fontWeight: 800, color, fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>{score}</div>
        <div style={{ fontSize: size * 0.13, color: 'var(--text-muted)', fontWeight: 500 }}>/100</div>
      </div>
    </div>
  );
}

/* ── Progress Bar ── */
export function ProgressBar({ value, max = 10, color }) {
  const pct = Math.min(100, (value / max) * 100);
  const c = color || (pct >= 70 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--red)');
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${pct}%`, background: c }} />
    </div>
  );
}

/* ── Toast ── */
export function Toast({ toast }) {
  if (!toast) return null;
  const bg = toast.type === 'error' ? 'var(--red)' : toast.type === 'warning' ? 'var(--amber)' : 'var(--navy)';
  return (
    <div style={{
      position: 'fixed', bottom: 28, right: 28, zIndex: 9999,
      background: bg, color: '#fff', padding: '13px 22px',
      borderRadius: 12, fontSize: 14, fontWeight: 600,
      boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
      animation: 'toastIn 0.3s ease',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      maxWidth: 360,
    }}>
      {toast.msg}
    </div>
  );
}

/* ── Modal ── */
export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, fontSize: 18, color: 'var(--text)' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, color: 'var(--text-muted)', cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── Empty State ── */
export function EmptyState({ icon = '📭', title, sub, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-muted)' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>
      <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-sub)', marginBottom: 6 }}>{title}</div>
      {sub && <div style={{ fontSize: 14, marginBottom: 20 }}>{sub}</div>}
      {action}
    </div>
  );
}

/* ── Spinner ── */
export function Spinner({ size = 20, color = 'var(--navy)' }) {
  return (
    <div style={{
      width: size, height: size, border: `2.5px solid var(--border)`,
      borderTopColor: color, borderRadius: '50%',
      animation: 'spin 0.7s linear infinite', display: 'inline-block',
    }} />
  );
}
