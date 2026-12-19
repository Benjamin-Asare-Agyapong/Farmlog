import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('worker');
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleWorkerLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.post('/worker/login', { username, pin });
      login(data.user, data.token);
      navigate('/worker');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/admin/register' : '/admin/login';
      const body = isRegister ? { email, password, name } : { email, password };
      const data = await api.post(endpoint, body);
      login(data.user, data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', background: '#F9FAFB' }}>
      <style>{`
        @media(min-width:768px){.login-brand{display:flex !important;}.login-mobile-brand{display:none !important;}.login-card-title{display:block !important;}}
        .pin-input{transition:all 0.2s ease;border:1.5px solid #E5E7EB;background:white;}
        .pin-input:focus{border-color:#059669;box-shadow:0 0 0 3px rgba(5,150,105,0.1);transform:scale(1.03);}
        .pin-input.filled{border-color:#059669;background:#ECFDF5;}
      `}</style>

      {/* Brand Panel */}
      <div className="login-brand" style={{
        display: 'none', flex: '1.1',
        background: 'linear-gradient(165deg, #064E3B 0%, #065F46 35%, #047857 100%)',
        position: 'relative', overflow: 'hidden',
        flexDirection: 'column', justifyContent: 'center', padding: '48px 56px',
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.04, backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        <div style={{ position: 'absolute', top: -100, right: -100, width: 320, height: 320, borderRadius: '50%', background: 'rgba(255,255,255,0.03)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,0.025)' }} />

        <div style={{ position: 'relative', maxWidth: 400 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'rgba(255,255,255,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.95rem', fontWeight: 800, color: 'white',
            }}>F</div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>FarmLog</span>
          </div>

          <h1 style={{
            color: 'white', fontSize: '2.4rem', fontWeight: 800,
            letterSpacing: '-0.04em', lineHeight: 1.1, marginBottom: 16,
          }}>
            Poultry farm<br />management,<br />simplified.
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.92rem', lineHeight: 1.7, marginBottom: 48, maxWidth: 340 }}>
            Track egg production, monitor bird health, and manage your team — all from one place.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              { n: '01', t: 'Real-time metrics', d: 'Dashboard with live egg counts, mortality, and feed usage.' },
              { n: '02', t: 'Works offline', d: 'Log data without internet. Auto-syncs when back online.' },
              { n: '03', t: 'Team tracking', d: 'Assign rooms to workers and monitor performance.' },
            ].map(item => (
              <div key={item.n} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <span style={{
                  fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', fontWeight: 700,
                  color: '#10B981', marginTop: 2,
                }}>{item.n}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'white', marginBottom: 2 }}>{item.t}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>{item.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Login Panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 20px' }}>
        <div className="login-mobile-brand" style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14, margin: '0 auto 16px',
            background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.2rem', fontWeight: 800, color: 'white',
            boxShadow: '0 4px 14px rgba(5,150,105,0.25)',
          }}>F</div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#111827' }}>FarmLog</h1>
          <p style={{ color: '#9CA3AF', fontSize: '0.82rem', fontWeight: 500, marginTop: 4 }}>
            Poultry Farm Management
          </p>
        </div>

        <div style={{
          background: 'white', borderRadius: 20, width: '100%', maxWidth: 400,
          padding: '32px 28px',
          boxShadow: '0 0 0 1px rgba(0,0,0,0.03), 0 2px 8px rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.06)',
        }}>
          <div className="login-card-title" style={{ marginBottom: 24, display: 'none' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#111827' }}>Welcome back</h2>
            <p style={{ fontSize: '0.85rem', color: '#9CA3AF', marginTop: 4 }}>Sign in to continue</p>
          </div>

          {/* Role Selector */}
          <div style={{
            display: 'flex', background: '#F3F4F6', borderRadius: 10, padding: 3, marginBottom: 28,
          }}>
            {['worker', 'admin'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                style={{
                  flex: 1, padding: '10px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
                  fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.2s ease',
                  fontFamily: 'inherit',
                  background: mode === m ? 'white' : 'transparent',
                  color: mode === m ? '#059669' : '#9CA3AF',
                  boxShadow: mode === m ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {m === 'worker' ? 'Worker' : 'Admin'}
              </button>
            ))}
          </div>

          {error && (
            <div style={{
              marginBottom: 20, padding: '11px 14px', borderRadius: 10,
              background: '#FEF2F2', border: '1px solid #FECACA', color: '#EF4444',
              fontSize: '0.84rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
              {error}
            </div>
          )}

          {mode === 'worker' ? (
            <form onSubmit={handleWorkerLogin}>
              <div className="form-group">
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Username</label>
                <input
                  type="text" value={username} onChange={e => setUsername(e.target.value)}
                  placeholder="Enter your username" required autoComplete="username"
                  style={{ height: 46, borderRadius: 10 }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.04em' }}>4-Digit PIN</label>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                  {[0,1,2,3].map(i => (
                    <input
                      key={i} type="password" inputMode="numeric" maxLength={1}
                      className={`pin-input${pin[i] ? ' filled' : ''}`}
                      value={pin[i] || ''}
                      style={{
                        width: 56, height: 60, textAlign: 'center', fontSize: '1.4rem',
                        fontWeight: 800, borderRadius: 12, padding: 0,
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                      onChange={e => {
                        const v = e.target.value.replace(/\D/g, '');
                        if (v.length <= 1) {
                          const newPin = pin.split(''); newPin[i] = v; setPin(newPin.join(''));
                          if (v && i < 3) {
                            const next = e.target.parentElement.nextElementSibling?.querySelector?.('input')
                              || e.target.parentElement.parentElement.children[i + 1]?.querySelector('input');
                            next?.focus();
                          }
                        }
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Backspace' && !pin[i] && i > 0) {
                          const prev = e.target.parentElement.previousElementSibling?.querySelector?.('input')
                            || e.target.parentElement.parentElement.children[i - 1]?.querySelector('input');
                          prev?.focus();
                        }
                      }}
                    />
                  ))}
                </div>
              </div>
              <button type="submit" className="btn-primary" disabled={loading || pin.length < 4} style={{ marginTop: 12, height: 48, borderRadius: 12, fontSize: '0.92rem' }}>
                {loading ? <><span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> Signing in...</> : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin}>
              {isRegister && (
                <div className="form-group">
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Full Name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required style={{ height: 46, borderRadius: 10 }} />
                </div>
              )}
              <div className="form-group">
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@yourfarm.com" required style={{ height: 46, borderRadius: 10 }} />
              </div>
              <div className="form-group">
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" required autoComplete="current-password" style={{ height: 46, borderRadius: 10 }} />
              </div>
              <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 12, height: 48, borderRadius: 12, fontSize: '0.92rem' }}>
                {loading ? <><span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> Please wait...</> : (isRegister ? 'Create Account' : 'Sign In')}
              </button>
              <p style={{ textAlign: 'center', marginTop: 16 }}>
                <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }}
                  style={{ background: 'none', padding: 0, color: '#059669', fontSize: '0.84rem', fontWeight: 600, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                  {isRegister ? 'Already have an account? Sign in' : 'First time? Create admin account'}
                </button>
              </p>
            </form>
          )}
        </div>

        <p style={{ color: '#D1D5DB', fontSize: '0.72rem', marginTop: 32, textAlign: 'center', fontWeight: 500 }}>
          FarmLog v2.0
        </p>
      </div>
    </div>
  );
}
