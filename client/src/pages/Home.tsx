import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getSubmissions, saveSubmission, logout, getUsername, type Submission } from '../lib/api';
import { useBranding } from '../context/BrandingContext';

// ── Traffic signal loading ────────────────────────────────────────────────────

function TrafficSignal({ phase }: { phase: 0 | 1 | 2 }) {
  const dim = 'rgba(255,255,255,0.15)';
  const red       = phase === 0 ? '#FF3B30' : dim;
  const redGlow   = phase === 0 ? 'drop-shadow(0 0 10px #FF3B30)' : 'none';
  const yellow    = phase === 1 ? '#FFD60A' : dim;
  const yellowGlow = phase === 1 ? 'drop-shadow(0 0 10px #FFD60A)' : 'none';
  const green     = phase === 2 ? '#34C759' : dim;
  const greenGlow = phase === 2 ? 'drop-shadow(0 0 10px #34C759)' : 'none';
  return (
    <svg viewBox="0 0 100 220" width="84" height="185" aria-hidden="true">
      <rect x="44" y="190" width="12" height="30" rx="2" fill="rgba(255,255,255,0.40)" />
      <rect x="18" y="10" width="64" height="178" rx="6" fill="rgba(0,0,0,0.28)" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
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
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, background: 'var(--kh-dark-blue)', opacity: visible ? 1 : 0, pointerEvents: visible ? 'all' : 'none', transition: 'opacity 500ms cubic-bezier(0.2,0,0,1)' }}>
      <TrafficSignal phase={phase} />
      <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 700 }}>Loading…</p>
    </div>
  );
}

// ── Submissions drawer ────────────────────────────────────────────────────────

function SubmissionsDrawer({ open, onClose, submissions }: { open: boolean; onClose: () => void; submissions: Submission[] }) {
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(0,0,0,0.40)', opacity: open ? 1 : 0, pointerEvents: open ? 'all' : 'none', transition: 'opacity 0.25s' }} />
      <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 50, width: 340, background: '#fff', borderLeft: '1px solid var(--kh-grey-25)', boxShadow: '-4px 0 24px rgba(0,0,0,0.10)', transform: open ? 'translateX(0)' : 'translateX(100%)', transition: 'transform 0.28s cubic-bezier(0.22,1,0.36,1)', display: 'flex', flexDirection: 'column' }}>

        {/* Panel header */}
        <div style={{ padding: '0 20px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--kh-grey-25)', background: 'var(--kh-dark-blue)', flexShrink: 0 }}>
          <div>
            <p style={{ fontWeight: 700, fontSize: 14, color: '#fff' }}>Past Submissions</p>
            <p style={{ fontSize: 11, color: 'var(--kh-blue-75)', marginTop: 1 }}>{submissions.length} {submissions.length === 1 ? 'record' : 'records'}</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 6, borderRadius: 'var(--kh-radius)' }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3l12 12M15 3L3 15"/></svg>
          </button>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {submissions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 24px', color: 'var(--kh-grey-65)' }}>
              <svg width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 10, opacity: 0.4 }}>
                <rect x="8" y="4" width="32" height="40" rx="2"/><path d="M28 4v10h12"/><path d="M14 22h20M14 30h14"/>
              </svg>
              <p style={{ fontSize: 14, fontWeight: 600 }}>No submissions yet</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Upload files and click Continue.</p>
            </div>
          ) : (
            submissions.map(s => (
              <div key={s.id} style={{ background: 'var(--kh-grey-10)', border: '1px solid var(--kh-grey-25)', borderRadius: 'var(--kh-radius)', padding: '12px 14px' }}>
                <p style={{ fontSize: 11, color: 'var(--kh-grey-65)', marginBottom: 8 }}>
                  {new Date(s.submitted_at).toLocaleString()}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--kh-dark-blue)', background: 'var(--kh-blue-10)', padding: '2px 6px', borderRadius: 2 }}>DXF</span>
                    <span style={{ fontSize: 13, color: 'var(--kh-grey-90)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.dxf_name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--kh-grey-65)', background: 'var(--kh-grey-10)', border: '1px solid var(--kh-grey-25)', padding: '2px 6px', borderRadius: 2 }}>PDF</span>
                    <span style={{ fontSize: 13, color: 'var(--kh-grey-90)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.pdf_name}</span>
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

// ── Drop zone card ────────────────────────────────────────────────────────────

interface FileInfo { name: string; size: number; }

function DropZone({ accept, label, description, stepNumber, icon, file, onFile }: {
  accept: string; label: string; description: string;
  stepNumber: number; icon: React.ReactNode; file: FileInfo | null; onFile: (f: File) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered]   = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0]; if (f) onFile(f);
  }, [onFile]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (f) onFile(f);
  }, [onFile]);

  const active = dragging || hovered;

  return (
    <label
      style={{ display: 'flex', flexDirection: 'column', background: dragging ? 'var(--kh-blue-10)' : '#fff', border: '1px solid var(--kh-grey-25)', borderTop: `4px solid ${file ? 'var(--kh-blue-75)' : 'var(--kh-dark-blue)'}`, borderRadius: 'var(--kh-radius)', overflow: 'hidden', cursor: 'pointer', boxShadow: active ? `0 0 0 2px var(--kh-dark-blue), var(--kh-shadow-md)` : 'var(--kh-shadow-sm)', transition: 'box-shadow 160ms, border-color 160ms' }}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <input type="file" accept={accept} className="sr-only" onChange={handleChange} />
      <div style={{ padding: '28px 24px 30px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>

        {/* Step badge */}
        <span style={{ alignSelf: 'flex-start', fontSize: 11, fontWeight: 700, letterSpacing: '0.10em', textTransform: 'uppercase', color: 'var(--kh-dark-blue)', background: 'var(--kh-blue-10)', padding: '4px 10px', borderRadius: 'var(--kh-radius)' }}>
          Step {stepNumber}
        </span>

        {/* Icon */}
        <span style={{ width: 76, height: 76, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: file ? 'var(--kh-blue-10)' : 'var(--kh-grey-10)', color: file ? 'var(--kh-dark-blue)' : 'var(--kh-grey-65)', transition: 'background 160ms, color 160ms' }}>
          {icon}
        </span>

        {/* Text */}
        {file ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 4, color: 'var(--kh-dark-blue)', fontWeight: 600, fontSize: 14 }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.03 5.03-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06l.97.97 2.97-2.97a.75.75 0 0 1 1.06 1.06z"/></svg>
              File ready
            </div>
            <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--kh-grey-90)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: '0 auto' }}>{file.name}</p>
            <p style={{ fontSize: 12, color: 'var(--kh-grey-65)', marginTop: 2 }}>{(file.size / 1024).toFixed(1)} KB</p>
            <p style={{ fontSize: 12, color: 'var(--kh-dark-blue)', marginTop: 10, fontWeight: 600 }}>Click to replace</p>
          </div>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--kh-grey-97)' }}>{label}</p>
            <p style={{ fontSize: 14, color: 'var(--kh-grey-65)', marginTop: 4 }}>{description}</p>
            <p style={{ fontSize: 12, color: 'var(--kh-grey-65)', marginTop: 12 }}>Drag & drop or click to browse</p>
          </div>
        )}
      </div>
    </label>
  );
}

const DxfIcon = () => (
  <svg width="38" height="38" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="8" y="4" width="32" height="40" rx="2"/><path d="M28 4v10h12"/>
    <path d="M14 22h8M14 28h6M14 34h10"/><path d="M30 26l4 4-4 4M38 26l-4 4 4 4"/>
  </svg>
);

const PdfIcon = () => (
  <svg width="38" height="38" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="8" y="4" width="32" height="40" rx="2"/><path d="M28 4v10h12"/>
    <path d="M14 22h8a3 3 0 0 1 0 6h-8v-6z"/><path d="M28 22h4a3 3 0 0 1 3 3a3 3 0 0 1-3 3h-4"/>
    <path d="M38 22v6M14 34h6M17 31v6"/>
  </svg>
);

// ── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const navigate = useNavigate();
  const { branding: b } = useBranding();
  const [loading, setLoading]         = useState(true);
  const [menuOpen, setMenuOpen]       = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [dxfFile, setDxfFile]         = useState<FileInfo | null>(null);
  const [pdfFile, setPdfFile]         = useState<FileInfo | null>(null);
  const [saving, setSaving]           = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1800);
    getSubmissions().then(setSubmissions).catch(console.error);
    return () => clearTimeout(t);
  }, []);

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

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--kh-grey-10)' }}>

        {/* Header */}
        <header style={{ position: 'sticky', top: 0, zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', height: 64, background: 'var(--kh-dark-blue)', borderBottom: '3px solid var(--kh-blue-75)' }}>
          {/* Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img src={b.logoDark} alt="Logo" style={{ height: 26, width: 'auto' }} />
            <span style={{ width: 1, height: 28, background: 'rgba(255,255,255,0.20)' }} />
            <span style={{ color: '#fff', fontSize: 13, fontWeight: 600, letterSpacing: '0.02em', lineHeight: 1.3 }}>
              {b.name}
              <small style={{ display: 'block', color: 'var(--kh-blue-75)', fontSize: 10.5, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, marginTop: 2 }}>{b.sub}</small>
            </span>
          </div>

          {/* Right controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Progress pips */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {[0, 1].map(i => (
                <span key={i} style={{ width: 36, height: 5, borderRadius: 999, background: i < filesLoaded ? 'var(--kh-blue-75)' : 'rgba(255,255,255,0.25)', transition: 'background 400ms' }} />
              ))}
              <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: 700, marginLeft: 6, fontVariantNumeric: 'tabular-nums' }}>{filesLoaded} / 2</span>
            </div>

            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen(true)}
              title="Past submissions"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.75)', display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'center', padding: '8px 6px', borderRadius: 'var(--kh-radius)', position: 'relative', transition: 'color 160ms' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.75)')}
            >
              <span style={{ display: 'block', width: 20, height: 2, borderRadius: 1, background: 'currentColor' }} />
              <span style={{ display: 'block', width: 20, height: 2, borderRadius: 1, background: 'currentColor' }} />
              <span style={{ display: 'block', width: 20, height: 2, borderRadius: 1, background: 'currentColor' }} />
              {submissions.length > 0 && (
                <span style={{ position: 'absolute', top: 6, right: 4, width: 7, height: 7, borderRadius: '50%', background: 'var(--kh-blue-75)', border: '1.5px solid var(--kh-dark-blue)' }} />
              )}
            </button>

            {/* Settings link */}
            <Link to="/settings" style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12, fontWeight: 600, textDecoration: 'none', padding: '6px 2px' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#fff')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.65)')}>
              Settings
            </Link>

            {/* Sign out */}
            <button
              onClick={() => { logout(); navigate('/login'); }}
              style={{ fontFamily: 'var(--kh-font)', fontWeight: 600, fontSize: 12, color: 'rgba(255,255,255,0.75)', background: 'none', border: '1px solid rgba(255,255,255,0.22)', borderRadius: 'var(--kh-radius)', padding: '6px 14px', cursor: 'pointer', transition: 'all 160ms', letterSpacing: '0.01em' }}
              onMouseEnter={e => { (e.currentTarget.style.color = '#fff'); (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)'); }}
              onMouseLeave={e => { (e.currentTarget.style.color = 'rgba(255,255,255,0.75)'); (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.22)'); }}
            >
              Sign out
            </button>
          </div>
        </header>

        {/* Hero */}
        <div style={{ position: 'relative', overflow: 'hidden', background: 'var(--kh-dark-blue)', color: '#fff', textAlign: 'center', padding: '56px 24px 60px' }}>
          <img src={b.icon} aria-hidden="true" style={{ position: 'absolute', right: '6%', top: '50%', transform: 'translateY(-50%)', width: 240, opacity: 0.07, pointerEvents: 'none' }} />
          <img src={b.icon} aria-hidden="true" style={{ position: 'absolute', left: '4%', top: '50%', transform: 'translateY(-50%)', width: 180, opacity: 0.05, pointerEvents: 'none' }} />
          <p className="fade-up fade-up-1" style={{ color: 'var(--kh-blue-75)', fontSize: 12, letterSpacing: '0.16em', textTransform: 'uppercase', fontWeight: 700, margin: '0 0 14px', position: 'relative', zIndex: 1 }}>
            {b.eyebrow}
          </p>
          <h1 className="fade-up fade-up-2" style={{ margin: 0, fontSize: 'clamp(28px, 5vw, 44px)', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1, position: 'relative', zIndex: 1 }}>
            Traffic Study Analysis
          </h1>
          <p className="fade-up fade-up-3" style={{ margin: '16px auto 0', maxWidth: 460, fontSize: 16, lineHeight: 1.5, color: 'rgba(255,255,255,0.78)', position: 'relative', zIndex: 1 }}>
            Upload your AutoCAD drawing and PDF report to begin.
          </p>
          {getUsername() && (
            <p className="fade-up fade-up-3" style={{ marginTop: 10, fontSize: 12, color: 'rgba(255,255,255,0.45)', position: 'relative', zIndex: 1 }}>
              Signed in as <strong style={{ color: 'rgba(255,255,255,0.65)' }}>{getUsername()}</strong>
            </p>
          )}
        </div>

        {/* Upload area */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '44px 24px 56px' }}>
          <div style={{ width: '100%', maxWidth: 760 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              <div className="fade-up fade-up-3">
                <DropZone accept=".dxf" label="AutoCAD Drawing" description="DXF file from AutoCAD" stepNumber={1} icon={<DxfIcon />} file={dxfFile} onFile={f => setDxfFile({ name: f.name, size: f.size })} />
              </div>
              <div className="fade-up fade-up-4">
                <DropZone accept=".pdf" label="PDF Report" description="Traffic study PDF document" stepNumber={2} icon={<PdfIcon />} file={pdfFile} onFile={f => setPdfFile({ name: f.name, size: f.size })} />
              </div>
            </div>

            {/* Continue */}
            <div style={{ marginTop: 28, display: 'flex', justifyContent: 'center', opacity: bothLoaded ? 1 : 0, transform: bothLoaded ? 'none' : 'translateY(8px)', pointerEvents: bothLoaded ? 'all' : 'none', transition: 'opacity 300ms, transform 300ms' }}>
              <button
                onClick={handleContinue}
                disabled={saving}
                style={{ fontFamily: 'var(--kh-font)', fontWeight: 600, fontSize: 15, letterSpacing: '0.01em', color: '#fff', background: saving ? 'var(--kh-blue)' : 'var(--kh-dark-blue)', border: 0, borderRadius: 'var(--kh-radius)', padding: '14px 36px', cursor: saving ? 'not-allowed' : 'pointer', transition: 'background 160ms, transform 120ms' }}
                onMouseEnter={e => { if (!saving) (e.currentTarget.style.background = 'var(--kh-dark-blue-deep)'); }}
                onMouseLeave={e => { if (!saving) (e.currentTarget.style.background = 'var(--kh-dark-blue)'); }}
                onMouseDown={e => (e.currentTarget.style.transform = 'translateY(1px)')}
                onMouseUp={e => (e.currentTarget.style.transform = 'none')}
              >
                {saving ? 'Saving…' : 'Continue to analysis →'}
              </button>
            </div>

            {!bothLoaded && (
              <p style={{ marginTop: 22, textAlign: 'center', fontSize: 14, color: 'var(--kh-grey-65)' }}>
                {filesLoaded === 0 ? 'Upload both files to continue.' : 'One more file to go.'}
              </p>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer style={{ padding: 18, textAlign: 'center', fontSize: 12, color: 'var(--kh-grey-65)', borderTop: '1px solid var(--kh-grey-25)', background: '#fff' }}>
          {b.footer}
        </footer>
      </div>
    </>
  );
}
