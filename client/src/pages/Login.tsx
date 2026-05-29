import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../lib/api';
import { useBranding } from '../context/BrandingContext';

export default function Login() {
  const navigate = useNavigate();
  const { branding: b } = useBranding();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 16px', background: 'var(--kh-grey-10)', position: 'relative' }}>

      {/* Arrow watermark background */}
      <img src="/kh-arrow-mark.svg" aria-hidden="true" style={{ position: 'absolute', bottom: 40, right: 60, width: 260, opacity: 0.04, pointerEvents: 'none', userSelect: 'none' }} />

      <div style={{ width: '100%', maxWidth: 400, borderRadius: 'var(--kh-radius)', overflow: 'hidden', background: '#fff', border: '1px solid var(--kh-grey-25)', boxShadow: 'var(--kh-shadow-lg)', position: 'relative', zIndex: 1 }}>

        {/* Card header */}
        <div style={{ background: 'var(--kh-dark-blue)', padding: '36px 32px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <img src={b.icon} aria-hidden="true" style={{ position: 'absolute', right: -14, bottom: -18, width: 150, opacity: 0.10, pointerEvents: 'none' }} />
          <img src={b.logoDark} alt="Logo" style={{ height: 30, width: 'auto', position: 'relative', zIndex: 1 }} />
          <p style={{ marginTop: 18, color: 'rgba(255,255,255,0.62)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 700, position: 'relative', zIndex: 1 }}>
            {b.sub}
          </p>
        </div>

        {/* Form body */}
        <div style={{ padding: 32 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: 'var(--kh-grey-97)' }}>Sign in</h2>
          <p style={{ margin: '0 0 24px', fontSize: 14, color: 'var(--kh-grey-65)' }}>Enter your credentials to continue.</p>

          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '11px 14px', borderRadius: 'var(--kh-radius)', background: '#FBEAEE', color: 'var(--kh-red)', border: '1px solid #EBC5CF', fontSize: 13.5, marginBottom: 16 }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 10.5a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5zm.75-3.75a.75.75 0 0 1-1.5 0V5a.75.75 0 0 1 1.5 0v2.75z"/></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
              <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--kh-grey-83)' }}>Username</label>
              <input
                type="text" value={username} onChange={e => setUsername(e.target.value)}
                placeholder="Enter username" required autoComplete="username"
                style={{ fontFamily: 'var(--kh-font)', fontSize: 14, color: 'var(--kh-grey-97)', width: '100%', padding: '11px 14px', border: '1px solid var(--kh-grey-25)', borderRadius: 'var(--kh-radius)', background: '#fff', outline: 'none', transition: 'box-shadow 160ms' }}
                onFocus={e => (e.target.style.boxShadow = '0 0 0 3px var(--kh-focus-ring)')}
                onBlur={e => (e.target.style.boxShadow = 'none')}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
              <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--kh-grey-83)' }}>Password</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Enter password" required autoComplete="current-password"
                style={{ fontFamily: 'var(--kh-font)', fontSize: 14, color: 'var(--kh-grey-97)', width: '100%', padding: '11px 14px', border: '1px solid var(--kh-grey-25)', borderRadius: 'var(--kh-radius)', background: '#fff', outline: 'none', transition: 'box-shadow 160ms' }}
                onFocus={e => (e.target.style.boxShadow = '0 0 0 3px var(--kh-focus-ring)')}
                onBlur={e => (e.target.style.boxShadow = 'none')}
              />
            </div>

            <button
              type="submit" disabled={loading}
              style={{ width: '100%', marginTop: 6, fontFamily: 'var(--kh-font)', fontWeight: 600, fontSize: 14, letterSpacing: '0.01em', color: '#fff', background: loading ? 'var(--kh-blue)' : 'var(--kh-dark-blue)', border: 0, borderRadius: 'var(--kh-radius)', padding: '13px 0', cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 160ms' }}
              onMouseEnter={e => { if (!loading) (e.target as HTMLElement).style.background = 'var(--kh-dark-blue-deep)'; }}
              onMouseLeave={e => { if (!loading) (e.target as HTMLElement).style.background = 'var(--kh-dark-blue)'; }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>

      <p style={{ marginTop: 22, fontSize: 12, color: 'var(--kh-grey-65)' }}>{b.footer}</p>
    </div>
  );
}
