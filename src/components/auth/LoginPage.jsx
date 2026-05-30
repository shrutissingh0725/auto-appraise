import { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { SEED_USERS } from '../../data/seedData.js';
import { Spinner } from '../common/UI.jsx';
import { store } from '../../utils/storage.js';

function generate6() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/* ─── Step 1: Credentials (original UI, untouched) ─── */
function CredentialsStep({ onSuccess }) {
  const { verifyCredentials, showToast } = useApp();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleLogin = async () => {
    if (!email || !password) { showToast('Please fill in all fields', 'error'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const user = verifyCredentials(email, password);
    if (!user) { showToast('Invalid email or password', 'error'); setLoading(false); return; }
    // Generate OTP and store it
    const code = generate6();
    const pending = store.get('sas_2fa_pending', {});
    pending[user.id] = { code, expires: Date.now() + 5 * 60 * 1000 };
    store.set('sas_2fa_pending', pending);
    setLoading(false);
    // In a real app this would be emailed/SMSed. For demo we show it as a toast.
    showToast(`Your 2FA code: ${code}`, 'success');
    onSuccess(user);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: '100%', maxWidth: 880, background: 'var(--surface)', borderRadius: 22, overflow: 'hidden', boxShadow: '0 24px 80px rgba(27,43,107,0.13)' }}>

        {/* Left – Navy Panel (original, unchanged) */}
        <div style={{ background: 'linear-gradient(160deg, var(--navy) 0%, var(--navy-dark) 100%)', padding: '48px 40px', color: '#fff', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
          <div style={{ position: 'absolute', bottom: -40, left: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 44 }}>
            <div style={{ width: 46, height: 46, borderRadius: 13, background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>A</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>AutoAppraise</div>
              <div style={{ fontSize: 11, opacity: 0.6 }}>SOES Self-Appraisal Portal</div>
            </div>
          </div>

          <h2 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 12px', lineHeight: 1.25, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            Your Annual Appraisal,<br />Streamlined.
          </h2>
          <p style={{ opacity: 0.75, fontSize: 14, lineHeight: 1.7, marginBottom: 36 }}>
            Structured reviews, live score tracking, manager workflows — all in one place.
          </p>

          <div style={{ background: 'rgba(255,255,255,0.09)', borderRadius: 14, padding: 18, backdropFilter: 'blur(4px)' }}>
            <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7 }}>
              Demo Accounts · Password: <span style={{ fontFamily: 'monospace' }}>password123</span>
            </div>
            {SEED_USERS.map(u => (
              <button
                key={u.id}
                onClick={() => { setEmail(u.email); setPassword('password123'); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', textAlign: 'left', padding: '9px 11px',
                  borderRadius: 10, border: 'none', cursor: 'pointer', marginBottom: 4,
                  background: email === u.email ? 'rgba(255,255,255,0.22)' : 'transparent',
                  color: '#fff', transition: 'background 0.15s',
                }}
              >
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                  {u.name.split(' ').slice(0,2).map(w=>w[0]).join('')}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                  <div style={{ fontSize: 11, opacity: 0.6 }}>{u.role} · {u.level}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right – Form Panel (original, unchanged) */}
        <div style={{ padding: '52px 48px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h3 style={{ fontWeight: 800, fontSize: 23, color: 'var(--text)', marginBottom: 6, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Sign in to your account</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 34 }}>Select a demo account on the left, or enter credentials manually.</p>

          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 7 }}>Email Address</label>
            <input className="input-field" type="email" value={email} placeholder="you@soes.edu" onChange={e => setEmail(e.target.value)} />
          </div>
          <div style={{ marginBottom: 28 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 7 }}>Password</label>
            <input className="input-field" type="password" value={password} placeholder="Enter password" onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} />
          </div>

          <button className="btn btn-primary" onClick={handleLogin} disabled={loading} style={{ justifyContent: 'center', padding: '13px', fontSize: 15, fontWeight: 700, gap: 10 }}>
            {loading ? <Spinner size={18} color="#fff" /> : null}
            {loading ? 'Signing in…' : 'Continue →'}
          </button>

          <p style={{ marginTop: 24, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
            School of Engineering Sciences · Performance Management System
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Step 2: 2FA verification ─── */
function TwoFAStep({ user, onBack }) {
  const { completeLogin, showToast } = useApp();
  const [digits, setDigits]   = useState(['','','','','','']);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const refs = useRef([]);

  // Countdown timer for resend
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  const focus = (i) => refs.current[i]?.focus();

  const handleDigit = (i, val) => {
    const v = val.replace(/\D/, '').slice(-1);
    const next = [...digits]; next[i] = v; setDigits(next);
    if (v && i < 5) focus(i + 1);
  };

  const handleKey = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) { focus(i - 1); }
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    const next = Array(6).fill('');
    text.split('').forEach((c, i) => { next[i] = c; });
    setDigits(next);
    focus(Math.min(text.length, 5));
    e.preventDefault();
  };

  const verify = async () => {
    const code = digits.join('');
    if (code.length < 6) { setError('Please enter all 6 digits.'); return; }
    setLoading(true); setError('');
    await new Promise(r => setTimeout(r, 400));
    const pending = store.get('sas_2fa_pending', {});
    const entry   = pending[user.id];
    if (!entry || Date.now() > entry.expires) {
      setError('Code expired. Please request a new one.'); setLoading(false); return;
    }
    if (entry.code !== code) {
      setError('Invalid code. Try again.'); setLoading(false); return;
    }
    // Clean up
    delete pending[user.id];
    store.set('sas_2fa_pending', pending);
    setLoading(false);
    completeLogin(user);
  };

  const resend = () => {
    const code = generate6();
    const pending = store.get('sas_2fa_pending', {});
    pending[user.id] = { code, expires: Date.now() + 5 * 60 * 1000 };
    store.set('sas_2fa_pending', pending);
    setResendTimer(60);
    setDigits(['','','','','','']);
    setError('');
    showToast(`New code: ${code}`, 'success');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: '100%', maxWidth: 880, background: 'var(--surface)', borderRadius: 22, overflow: 'hidden', boxShadow: '0 24px 80px rgba(27,43,107,0.13)' }}>

        {/* Left – same navy branding */}
        <div style={{ background: 'linear-gradient(160deg, var(--navy) 0%, var(--navy-dark) 100%)', padding: '48px 40px', color: '#fff', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
          <div style={{ position: 'absolute', bottom: -40, left: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

          <div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, marginBottom: 28 }}>🔐</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 12px', lineHeight: 1.3, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            Two-Factor<br />Authentication
          </h2>
          <p style={{ opacity: 0.75, fontSize: 14, lineHeight: 1.7 }}>
            An extra layer of security for your appraisal account. A 6-digit code has been generated.
          </p>
          <div style={{ marginTop: 32, padding: '14px 18px', background: 'rgba(255,255,255,0.09)', borderRadius: 12 }}>
            <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 4 }}>Signed in as</div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{user.name}</div>
            <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>{user.email}</div>
          </div>
        </div>

        {/* Right – OTP form */}
        <div style={{ padding: '52px 48px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h3 style={{ fontWeight: 800, fontSize: 23, color: 'var(--text)', marginBottom: 6, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Enter verification code</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 32 }}>
            Check the toast notification for your 6-digit code.<br />
            <span style={{ fontSize: 12 }}>(In production this would be sent via email/SMS)</span>
          </p>

          {/* 6 digit boxes */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 28 }} onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={el => refs.current[i] = el}
                type="text" inputMode="numeric" maxLength={1} value={d}
                onChange={e => handleDigit(i, e.target.value)}
                onKeyDown={e => handleKey(i, e)}
                style={{
                  width: 48, height: 56, textAlign: 'center', fontSize: 22, fontWeight: 700,
                  borderRadius: 10, border: `2px solid ${d ? 'var(--navy)' : 'var(--border)'}`,
                  background: 'var(--surface)', color: 'var(--text)', outline: 'none',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = d ? 'var(--navy)' : 'var(--border)'}
              />
            ))}
          </div>

          {error && (
            <div style={{ marginBottom: 16, padding: '10px 14px', background: 'var(--red-light)', borderRadius: 8, fontSize: 13, color: 'var(--red)', fontWeight: 600 }}>
              {error}
            </div>
          )}

          <button className="btn btn-primary" onClick={verify} disabled={loading || digits.join('').length < 6}
            style={{ justifyContent: 'center', padding: '13px', fontSize: 15, fontWeight: 700, gap: 10, marginBottom: 16 }}>
            {loading ? <Spinner size={18} color="#fff" /> : null}
            {loading ? 'Verifying…' : 'Verify & Sign In →'}
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}>
              ← Back to login
            </button>
            <button
              onClick={resend} disabled={resendTimer > 0}
              style={{ background: 'none', border: 'none', color: resendTimer > 0 ? 'var(--text-muted)' : 'var(--accent)', fontSize: 13, cursor: resendTimer > 0 ? 'default' : 'pointer', fontWeight: 600 }}
            >
              {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend code'}
            </button>
          </div>

          <p style={{ marginTop: 24, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
            School of Engineering Sciences · Performance Management System
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Main export: orchestrates both steps ─── */
export default function LoginPage() {
  const [step, setStep]           = useState('credentials'); // 'credentials' | '2fa'
  const [pendingUser, setPending] = useState(null);

  if (step === '2fa' && pendingUser) {
    return <TwoFAStep user={pendingUser} onBack={() => { setStep('credentials'); setPending(null); }} />;
  }
  return <CredentialsStep onSuccess={(user) => { setPending(user); setStep('2fa'); }} />;
}
