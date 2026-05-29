import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../lib/api';

function KHMark({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 60 48" width={size} height={size * 0.8} aria-hidden="true">
      <polyline points="2,4 18,24 2,44"  fill="none" stroke="#6D6E71" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="18,4 34,24 18,44" fill="none" stroke="#6D6E71" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="34,4 50,24 34,44" fill="none" stroke="#8B1D2C" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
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

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 16px', borderRadius: 12,
    border: '1.5px solid #e5e7eb', background: '#fafafa',
    fontSize: 14, outline: 'none', transition: 'border-color 0.15s',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'linear-gradient(160deg, #f5f3f2 0%, #ede9e8 50%, #e8e4e3 100%)' }}>
      <div style={{ width: '100%', maxWidth: 380, borderRadius: 24, overflow: 'hidden', boxShadow: '0 4px 32px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)' }}>

        {/* Header */}
        <div style={{ padding: '32px 32px 28px', background: 'linear-gradient(135deg, #8B1D2C 0%, #5c1220 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <KHMark size={48} />
          <div style={{ marginTop: 16 }}>
            <span style={{ fontWeight: 700, fontSize: 22, color: 'white' }}>Kimley</span>
            <span style={{ fontWeight: 700, fontSize: 22, color: 'rgba(255,255,255,0.4)', margin: '0 4px' }}>»</span>
            <span style={{ fontWeight: 700, fontSize: 22, color: 'white' }}>Horn</span>
            <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 6, color: 'rgba(255,255,255,0.55)' }}>
              Traffic Study Tool
            </p>
          </div>
        </div>

        {/* Form */}
        <div style={{ background: 'white', padding: '28px 32px 32px' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#111', marginBottom: 4 }}>Sign in</h2>
          <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 24 }}>Enter your credentials to continue.</p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6D6E71' }}>Username</label>
              <input
                type="text" value={username} onChange={e => setUsername(e.target.value)}
                placeholder="Enter username" required autoComplete="username"
                style={inputStyle}
                onFocus={e => (e.target.style.borderColor = '#8B1D2C')}
                onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6D6E71' }}>Password</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Enter password" required autoComplete="current-password"
                style={inputStyle}
                onFocus={e => (e.target.style.borderColor = '#8B1D2C')}
                onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
              />
            </div>

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, background: '#fdf2f4', color: '#8B1D2C', fontSize: 13 }}>
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 10.5a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5zm.75-3.75a.75.75 0 0 1-1.5 0V5a.75.75 0 0 1 1.5 0v2.75z"/></svg>
                {error}
              </div>
            )}

            <button
              type="submit" disabled={loading}
              style={{ width: '100%', padding: '14px', borderRadius: 12, border: 'none', color: 'white', fontWeight: 600, fontSize: 14, letterSpacing: '0.04em', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.65 : 1, marginTop: 4, background: 'linear-gradient(135deg, #8B1D2C, #5c1220)', boxShadow: '0 4px 16px rgba(139,29,44,0.3)', transition: 'opacity 0.15s' }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>

      <p style={{ marginTop: 24, fontSize: 12, color: '#9ca3af' }}>
        © {new Date().getFullYear()} Kimley-Horn and Associates, Inc.
      </p>
    </div>
  );
}
