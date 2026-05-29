import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSubmissions, saveSubmission, logout, getUsername, type Submission } from '../lib/api';

// ── Traffic signal ────────────────────────────────────────────────────────────

function TrafficSignal({ phase }: { phase: 0 | 1 | 2 }) {
  const dim = 'rgba(255,255,255,0.15)';
  const red       = phase === 0 ? '#FF3B30' : dim;
  const redGlow   = phase === 0 ? 'drop-shadow(0 0 10px #FF3B30)' : 'none';
  const yellow    = phase === 1 ? '#FFD60A' : dim;
  const yellowGlow = phase === 1 ? 'drop-shadow(0 0 10px #FFD60A)' : 'none';
  const green     = phase === 2 ? '#34C759' : dim;
  const greenGlow = phase === 2 ? 'drop-shadow(0 0 10px #34C759)' : 'none';
  return (
    <svg viewBox="0 0 100 220" width="90" height="198" aria-hidden="true">
      <rect x="44" y="190" width="12" height="30" rx="4" fill="rgba(255,255,255,0.4)" />
      <rect x="18" y="10" width="64" height="178" rx="12" fill="rgba(0,0,0,0.5)" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
      <rect x="22" y="30"  width="56" height="8" rx="3" fill="rgba(0,0,0,0.4)" />
      <rect x="22" y="90"  width="56" height="8" rx="3" fill="rgba(0,0,0,0.4)" />
      <rect x="22" y="150" width="56" height="8" rx="3" fill="rgba(0,0,0,0.4)" />
      <circle cx="50" cy="52"  r="22" fill={red}    style={{ filter: redGlow }} />
      <circle cx="50" cy="112" r="22" fill={yellow}  style={{ filter: yellowGlow }} />
      <circle cx="50" cy="172" r="22" fill={green}   style={{ filter: greenGlow }} />
    </svg>
  );
}

function LoadingOverlay({ visible }: { visible: boolean }) {
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  useEffect(() => {
    const durations: Record<number, number> = { 0: 800, 1: 500, 2: 700 };
    const t = setTimeout(() => setPhase(p => ((p + 1) % 3) as 0 | 1 | 2), durations[phase]);
    return () => clearTimeout(t);
  }, [phase]);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, background: '#8B1D2C', opacity: visible ? 1 : 0, pointerEvents: visible ? 'all' : 'none', transition: 'opacity 0.5s' }}>
      <TrafficSignal phase={phase} />
      <p style={{ color: 'white', fontSize: 13, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.8 }}>Loading…</p>
    </div>
  );
}

// ── KH mark ───────────────────────────────────────────────────────────────────

function KHMark({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 60 48" width={size} height={size * 0.8} aria-hidden="true">
      <polyline points="2,4 18,24 2,44"  fill="none" stroke="#6D6E71" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="18,4 34,24 18,44" fill="none" stroke="#6D6E71" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="34,4 50,24 34,44" fill="none" stroke="#8B1D2C" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Hamburger drawer ─────────────────────────────────────────────────────────

function SubmissionsDrawer({ open, onClose, submissions }: { open: boolean; onClose: () => void; submissions: Submission[] }) {
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(0,0,0,0.35)', opacity: open ? 1 : 0, pointerEvents: open ? 'all' : 'none', transition: 'opacity 0.3s' }}
      />
      {/* Panel */}
      <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 50, width: 340, background: 'white', boxShadow: '-4px 0 32px rgba(0,0,0,0.12)', transform: open ? 'translateX(0)' : 'translateX(100%)', transition: 'transform 0.3s cubic-bezier(0.22,1,0.36,1)', display: 'flex', flexDirection: 'column' }}>

        {/* Panel header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontWeight: 700, fontSize: 16, color: '#111' }}>Past Submissions</h2>
            <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{submissions.length} {submissions.length === 1 ? 'submission' : 'submissions'}</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 8, color: '#6D6E71', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3l12 12M15 3L3 15"/></svg>
          </button>
        </div>

        {/* Submission list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {submissions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 24px', color: '#9ca3af' }}>
              <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 12, opacity: 0.4 }}>
                <rect x="8" y="4" width="32" height="40" rx="3"/><path d="M28 4v10h12"/><path d="M14 22h20M14 30h14"/>
              </svg>
              <p style={{ fontSize: 14 }}>No submissions yet.</p>
              <p style={{ fontSize: 12, marginTop: 4 }}>Upload files and click Continue.</p>
            </div>
          ) : (
            submissions.map(s => (
              <div key={s.id} style={{ background: '#fafafa', borderRadius: 14, padding: '14px 16px', border: '1px solid #f0f0f0' }}>
                <p style={{ fontSize: 11, color: '#9ca3af', marginBottom: 8 }}>
                  {new Date(s.submitted_at).toLocaleString()}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8B1D2C', background: 'rgba(139,29,44,0.08)', padding: '2px 7px', borderRadius: 4 }}>DXF</span>
                    <span style={{ fontSize: 13, color: '#374151', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.dxf_name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6D6E71', background: 'rgba(109,110,113,0.1)', padding: '2px 7px', borderRadius: 4 }}>PDF</span>
                    <span style={{ fontSize: 13, color: '#374151', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.pdf_name}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

// ── Drop zone ─────────────────────────────────────────────────────────────────

interface FileInfo { name: string; size: number; }

function DropZone({ accept, label, description, accentColor, stepNumber, icon, file, onFile }: {
  accept: string; label: string; description: string; accentColor: string;
  stepNumber: number; icon: React.ReactNode; file: FileInfo | null; onFile: (f: File) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered]   = useState(false);
  const active = dragging || hovered;

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0]; if (f) onFile(f);
  }, [onFile]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (f) onFile(f);
  }, [onFile]);

  return (
    <label
      style={{ display: 'flex', flexDirection: 'column', width: '100%', borderRadius: 24, cursor: 'pointer', overflow: 'hidden', transition: 'all 0.2s', background: dragging ? '#fdf2f4' : 'white', boxShadow: active ? `0 12px 40px rgba(0,0,0,0.12), 0 0 0 2px ${accentColor}` : '0 2px 8px rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.06)', transform: active ? 'translateY(-3px)' : 'none' }}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <input type="file" accept={accept} className="sr-only" onChange={handleChange} />
      <div style={{ height: 6, width: '100%', background: accentColor }} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: 32 }}>
        <div style={{ alignSelf: 'flex-start' }}>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', padding: '4px 12px', borderRadius: 999, background: `${accentColor}18`, color: accentColor }}>
            Step {stepNumber}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 80, height: 80, borderRadius: '50%', background: file ? `${accentColor}15` : '#f4f4f5', color: file ? accentColor : '#9ca3af', transition: 'all 0.2s' }}>
          {icon}
        </div>
        {file ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 4 }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill={accentColor}><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.03 5.03-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06l.97.97 2.97-2.97a.75.75 0 0 1 1.06 1.06z"/></svg>
              <span style={{ fontSize: 13, fontWeight: 600, color: accentColor }}>File ready</span>
            </div>
            <p style={{ fontSize: 13, fontWeight: 500, color: '#1f2937', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</p>
            <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{(file.size / 1024).toFixed(1)} KB</p>
            <p style={{ fontSize: 12, fontWeight: 500, color: accentColor, marginTop: 8 }}>Click to replace</p>
          </div>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 600, color: '#1f2937' }}>{label}</p>
            <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{description}</p>
            <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 12 }}>Drag & drop or click to browse</p>
          </div>
        )}
      </div>
    </label>
  );
}

const DxfIcon = () => (
  <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="8" y="4" width="32" height="40" rx="3"/><path d="M28 4v10h12"/>
    <path d="M14 22h8M14 28h6M14 34h10"/><path d="M30 26l4 4-4 4M38 26l-4 4 4 4"/>
  </svg>
);

const PdfIcon = () => (
  <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="8" y="4" width="32" height="40" rx="3"/><path d="M28 4v10h12"/>
    <path d="M14 22h8a3 3 0 0 1 0 6h-8v-6z"/><path d="M28 22h4a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3h-4"/>
    <path d="M38 22v6M14 34h6M17 31v6"/>
  </svg>
);

// ── Home page ─────────────────────────────────────────────────────────────────

export default function Home() {
  const navigate = useNavigate();
  const [loading, setLoading]       = useState(true);
  const [menuOpen, setMenuOpen]     = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [dxfFile, setDxfFile]       = useState<FileInfo | null>(null);
  const [pdfFile, setPdfFile]       = useState<FileInfo | null>(null);
  const [saving, setSaving]         = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1800);
    getSubmissions().then(setSubmissions).catch(console.error);
    return () => clearTimeout(t);
  }, []);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  async function handleContinue() {
    if (!dxfFile || !pdfFile) return;
    setSaving(true);
    try {
      await saveSubmission(dxfFile, pdfFile);
      const updated = await getSubmissions();
      setSubmissions(updated);
      setDxfFile(null);
      setPdfFile(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  const filesLoaded = (dxfFile ? 1 : 0) + (pdfFile ? 1 : 0);
  const bothLoaded  = filesLoaded === 2;

  return (
    <>
      <LoadingOverlay visible={loading} />
      <SubmissionsDrawer open={menuOpen} onClose={() => setMenuOpen(false)} submissions={submissions} />

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'linear-gradient(160deg, #f5f3f2 0%, #ede9e8 50%, #e8e4e3 100%)' }}>

        {/* Header */}
        <header style={{ position: 'sticky', top: 0, zIndex: 30, width: '100%', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.80)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(139,29,44,0.10)', boxShadow: '0 1px 24px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <KHMark size={38} />
            <div>
              <div style={{ lineHeight: 1 }}>
                <span style={{ fontWeight: 700, fontSize: 20, color: '#8B1D2C' }}>Kimley</span>
                <span style={{ fontWeight: 700, fontSize: 20, color: '#6D6E71', margin: '0 2px' }}>»</span>
                <span style={{ fontWeight: 700, fontSize: 20, color: '#8B1D2C' }}>Horn</span>
              </div>
              <p style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#6D6E71', marginTop: 2 }}>Traffic Study Tool</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Progress pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {[0, 1].map(i => (
                <div key={i} style={{ height: 6, width: 36, borderRadius: 999, background: i < filesLoaded ? '#8B1D2C' : '#d1d5db', transition: 'background 0.4s' }} />
              ))}
              <span style={{ fontSize: 11, fontWeight: 600, color: '#6D6E71', marginLeft: 4 }}>{filesLoaded}/2</span>
            </div>

            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen(true)}
              title="Past submissions"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, borderRadius: 10, color: '#6D6E71', display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'center', justifyContent: 'center', position: 'relative' }}
            >
              <span style={{ display: 'block', width: 22, height: 2, borderRadius: 2, background: 'currentColor' }} />
              <span style={{ display: 'block', width: 22, height: 2, borderRadius: 2, background: 'currentColor' }} />
              <span style={{ display: 'block', width: 22, height: 2, borderRadius: 2, background: 'currentColor' }} />
              {submissions.length > 0 && (
                <span style={{ position: 'absolute', top: 4, right: 4, width: 8, height: 8, borderRadius: '50%', background: '#8B1D2C', border: '2px solid white' }} />
              )}
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              style={{ background: 'none', border: '1.5px solid #e5e7eb', cursor: 'pointer', padding: '6px 14px', borderRadius: 8, color: '#6D6E71', fontSize: 12, fontWeight: 600, transition: 'all 0.15s' }}
              onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = '#8B1D2C'; (e.target as HTMLElement).style.color = '#8B1D2C'; }}
              onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = '#e5e7eb'; (e.target as HTMLElement).style.color = '#6D6E71'; }}
            >
              Sign out
            </button>
          </div>
        </header>

        {/* Hero */}
        <div style={{ position: 'relative', width: '100%', overflow: 'hidden', padding: '64px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', background: 'linear-gradient(135deg, #8B1D2C 0%, #5c1220 100%)' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 80% at 50% 120%, rgba(255,255,255,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <p className="fade-up fade-up-1" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', marginBottom: 12 }}>
            Kimley-Horn · Traffic Engineering
          </p>
          <h1 className="fade-up fade-up-2" style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 700, color: 'white', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
            Traffic Study Analysis
          </h1>
          <p className="fade-up fade-up-3" style={{ marginTop: 16, fontSize: 15, maxWidth: 360, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)' }}>
            Upload your AutoCAD drawing and PDF report to begin.
          </p>
          {getUsername() && (
            <p className="fade-up fade-up-3" style={{ marginTop: 10, fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>
              Signed in as <strong style={{ color: 'rgba(255,255,255,0.7)' }}>{getUsername()}</strong>
            </p>
          )}
        </div>

        {/* Upload cards */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px' }}>
          <div style={{ width: '100%', maxWidth: 720 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
              <div className="fade-up fade-up-3">
                <DropZone accept=".dxf" label="AutoCAD Drawing" description="DXF file from AutoCAD" accentColor="#8B1D2C" stepNumber={1} icon={<DxfIcon />} file={dxfFile} onFile={f => setDxfFile({ name: f.name, size: f.size })} />
              </div>
              <div className="fade-up fade-up-4">
                <DropZone accept=".pdf" label="PDF Report" description="Traffic study PDF document" accentColor="#6D6E71" stepNumber={2} icon={<PdfIcon />} file={pdfFile} onFile={f => setPdfFile({ name: f.name, size: f.size })} />
              </div>
            </div>

            {/* Continue button */}
            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'center', opacity: bothLoaded ? 1 : 0, transform: bothLoaded ? 'none' : 'translateY(8px)', pointerEvents: bothLoaded ? 'all' : 'none', transition: 'all 0.4s' }}>
              <button
                onClick={handleContinue}
                disabled={saving}
                style={{ padding: '14px 48px', borderRadius: 16, border: 'none', color: 'white', fontWeight: 600, fontSize: 15, letterSpacing: '0.03em', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, background: 'linear-gradient(135deg, #8B1D2C, #5c1220)', boxShadow: '0 4px 24px rgba(139,29,44,0.35)', transition: 'transform 0.15s', transform: 'scale(1)' }}
                onMouseEnter={e => !saving && ((e.target as HTMLElement).style.transform = 'scale(1.04)')}
                onMouseLeave={e => ((e.target as HTMLElement).style.transform = 'scale(1)')}
              >
                {saving ? 'Saving…' : 'Continue to Analysis →'}
              </button>
            </div>

            {!bothLoaded && (
              <p style={{ marginTop: 24, textAlign: 'center', fontSize: 13, color: '#9ca3af' }}>
                {filesLoaded === 0 ? 'Upload both files to continue.' : 'One more file to go.'}
              </p>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer style={{ width: '100%', padding: '20px', textAlign: 'center', fontSize: 12, color: '#9ca3af', borderTop: '1px solid rgba(0,0,0,0.06)', background: 'rgba(255,255,255,0.5)' }}>
          © {new Date().getFullYear()} Kimley-Horn and Associates, Inc. · All rights reserved.
        </footer>
      </div>
    </>
  );
}
