"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function KHMark({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 60 48" width={size} height={size * 0.8} aria-hidden="true">
      <polyline points="2,4 18,24 2,44"  fill="none" stroke="#6D6E71" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="18,4 34,24 18,44" fill="none" stroke="#6D6E71" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="34,4 50,24 34,44" fill="none" stroke="#8B1D2C" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        router.push('/');
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error ?? 'Login failed.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "linear-gradient(160deg, #f5f3f2 0%, #ede9e8 50%, #e8e4e3 100%)" }}
    >
      <div
        className="w-full max-w-sm rounded-3xl overflow-hidden"
        style={{ boxShadow: "0 4px 32px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)" }}
      >
        {/* Card header */}
        <div
          className="px-8 py-8 flex flex-col items-center text-center"
          style={{ background: "linear-gradient(135deg, #8B1D2C 0%, #5c1220 100%)" }}
        >
          <KHMark size={48} />
          <div className="mt-4">
            <div className="leading-none">
              <span className="font-bold text-2xl text-white">Kimley</span>
              <span className="font-bold text-2xl mx-1" style={{ color: "rgba(255,255,255,0.5)" }}>»</span>
              <span className="font-bold text-2xl text-white">Horn</span>
            </div>
            <p className="text-xs tracking-widest uppercase mt-1.5" style={{ color: "rgba(255,255,255,0.6)" }}>
              Traffic Study Tool
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white px-8 py-8">
          <h2 className="text-lg font-semibold text-zinc-900 mb-1">Sign in</h2>
          <p className="text-sm text-zinc-400 mb-6">Enter your credentials to continue.</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold tracking-wide uppercase" style={{ color: "#6D6E71" }}>
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
                autoComplete="username"
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                style={{
                  borderColor: "#e5e7eb",
                  background: "#fafafa",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#8B1D2C")}
                onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold tracking-wide uppercase" style={{ color: "#6D6E71" }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                style={{
                  borderColor: "#e5e7eb",
                  background: "#fafafa",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#8B1D2C")}
                onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm" style={{ background: "#fdf2f4", color: "#8B1D2C" }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 10.5a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5zm.75-3.75a.75.75 0 0 1-1.5 0V5a.75.75 0 0 1 1.5 0v2.75z"/>
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-white font-semibold text-sm tracking-wide transition-all hover:opacity-90 active:scale-95 disabled:opacity-60 mt-1"
              style={{
                background: "linear-gradient(135deg, #8B1D2C, #5c1220)",
                boxShadow: "0 4px 16px rgba(139,29,44,0.3)",
              }}
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>
        </div>
      </div>

      <p className="mt-6 text-xs text-zinc-400">
        © {new Date().getFullYear()} Kimley-Horn and Associates, Inc.
      </p>
    </div>
  );
}
