import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useBranding, DEFAULTS, BrandingState, shade } from '../context/BrandingContext';
import { logout, getUsername } from '../lib/api';

// ── Constants ─────────────────────────────────────────────────────────────────

const SWATCHES = {
  primary: ['#004158', '#1B2A4A', '#15394D', '#2D2A2B', '#5B2333', '#1F5C45'],
  accent:  ['#42859E', '#EC7700', '#B8BE14', '#592C82', '#005F7F', '#77787B'],
  danger:  ['#A20C33', '#C62828', '#B7791F', '#7A1FA2', '#404041'],
  loadBg:  ['#004158', '#002D3E', '#2D2A2B', '#1B2A4A', '#000000'],
};

const FONTS = [
  { label: "Helvetica Neue (Kimley-Horn default)", value: "'Helvetica Neue', Helvetica, Arial, sans-serif" },
  { label: "Arial",                                value: "Arial, Helvetica, sans-serif" },
  { label: "Georgia (editorial serif)",            value: "Georgia, 'Times New Roman', serif" },
  { label: "System UI",                            value: "system-ui, -apple-system, sans-serif" },
  { label: "Verdana",                              value: "Verdana, Geneva, sans-serif" },
  { label: "Tahoma",                              value: "Tahoma, sans-serif" },
];

const TABS = ['General', 'Branding', 'Account', 'Security', 'Notifications'];

// ── Helpers ───────────────────────────────────────────────────────────────────

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = e => res(e.target!.result as string);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Card({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#fff', border: '1px solid var(--kh-grey-25)', borderRadius: 4, boxShadow: '0 1px 2px rgba(45,42,43,0.06)', padding: '22px 24px', marginBottom: 18 }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 3px', color: 'var(--kh-grey-97)' }}>{title}</h2>
      <p style={{ fontSize: 13, color: 'var(--kh-grey-65)', margin: '0 0 18px' }}>{hint}</p>
      {children}
    </div>
  );
}

function LogoSlot({ label, dark, src, onUpload, onReset }: {
  label: string; dark?: boolean; src: string;
  onUpload: (f: File) => void; onReset: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setOver(false);
    const f = e.dataTransfer.files[0]; if (f) onUpload(f);
  }

  return (
    <div style={{ flex: '1 1 200px' }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--kh-grey-83)', marginBottom: 7 }}>{label}</div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={handleDrop}
        style={{ position: 'relative', border: `1.5px dashed ${over ? 'var(--kh-dark-blue)' : 'var(--kh-grey-25)'}`, borderRadius: 4, height: 88, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden', background: dark ? 'var(--kh-dark-blue)' : '#fff', transition: 'border-color 160ms, background 160ms' }}
      >
        <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) onUpload(f); }} />
        <img src={src} alt="" style={{ maxHeight: 44, maxWidth: '84%', width: 'auto' }} />
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button onClick={() => inputRef.current?.click()} style={{ appearance: 'none', background: 'none', border: 0, cursor: 'pointer', fontFamily: 'var(--kh-font)', fontSize: 12, fontWeight: 600, color: 'var(--kh-dark-blue)', padding: 0 }}>Replace</button>
        <button onClick={onReset} style={{ appearance: 'none', background: 'none', border: 0, cursor: 'pointer', fontFamily: 'var(--kh-font)', fontSize: 12, fontWeight: 600, color: 'var(--kh-grey-65)', padding: 0 }}>Reset</button>
      </div>
    </div>
  );
}

function ColorRow({ label, role, colorKey, value, onChange }: {
  label: string; role: string; colorKey: keyof typeof SWATCHES;
  value: string; onChange: (v: string) => void;
}) {
  const [hex, setHex] = useState(value.toUpperCase());
  useEffect(() => setHex(value.toUpperCase()), [value]);

  function commitHex(raw: string) {
    const v = raw.startsWith('#') ? raw : '#' + raw;
    if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v);
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--kh-grey-10)' }}>
      <div style={{ width: 150, flexShrink: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--kh-grey-97)' }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--kh-grey-65)', marginTop: 1 }}>{role}</div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {SWATCHES[colorKey].map(c => (
          <span
            key={c}
            onClick={() => { onChange(c); setHex(c.toUpperCase()); }}
            style={{ width: 26, height: 26, borderRadius: 4, background: c, cursor: 'pointer', border: '1px solid rgba(0,0,0,0.12)', boxShadow: c.toLowerCase() === value.toLowerCase() ? '0 0 0 2px #fff, 0 0 0 4px var(--kh-dark-blue)' : 'none' }}
          />
        ))}
      </div>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 30, height: 30, borderRadius: 4, background: value, border: '1px solid var(--kh-grey-25)', flexShrink: 0, display: 'block' }} />
        <input
          type="text" maxLength={7} value={hex}
          onChange={e => setHex(e.target.value.toUpperCase())}
          onBlur={e => commitHex(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && commitHex((e.target as HTMLInputElement).value)}
          style={{ width: 96, fontFamily: 'var(--kh-font)', fontSize: 13, textTransform: 'uppercase', padding: '7px 9px', border: '1px solid var(--kh-grey-25)', borderRadius: 4, outline: 'none' }}
          onFocus={e => (e.target.style.boxShadow = '0 0 0 2px var(--kh-focus-ring)')}
          onBlur={e => { (e.target.style.boxShadow = 'none'); commitHex(e.target.value); }}
        />
      </div>
    </div>
  );
}

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <div onClick={() => onChange(!on)} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
      <span style={{ width: 40, height: 22, borderRadius: 999, background: on ? 'var(--kh-dark-blue)' : 'var(--kh-grey-25)', position: 'relative', transition: 'background 160ms', flexShrink: 0 }}>
        <span style={{ position: 'absolute', top: 2, left: on ? 20 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.2)', transition: 'left 160ms' }} />
      </span>
      <span style={{ fontSize: 13.5, color: 'var(--kh-grey-90)' }}>{label}</span>
    </div>
  );
}

// ── Live preview pane ─────────────────────────────────────────────────────────

function Preview({ b }: { b: BrandingState }) {
  const deep = shade(b.primary, -0.22);
  return (
    <div style={{ position: 'sticky', top: 84 }}>
      <div style={{ background: '#fff', border: '1px solid var(--kh-grey-25)', borderRadius: 4, overflow: 'hidden', boxShadow: '0 1px 3px rgba(45,42,43,0.08), 0 2px 8px rgba(45,42,43,0.06)' }}>
        {/* Preview header bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px', borderBottom: '1px solid var(--kh-grey-10)' }}>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.10em', textTransform: 'uppercase', color: 'var(--kh-grey-65)' }}>Brand preview</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: b.primary }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: b.accent }} /> Live
          </span>
        </div>

        <div style={{ fontFamily: b.font }}>
          {/* Mini app header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', height: 46, background: b.primary, borderBottom: `3px solid ${b.accent}` }}>
            <img src={b.logoDark} alt="" style={{ height: 18, width: 'auto' }} />
            <span style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.22)' }} />
            <div>
              <div style={{ color: '#fff', fontSize: 11, fontWeight: 600 }}>{b.name}</div>
              <div style={{ color: b.accent, fontSize: 8.5, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 2 }}>{b.sub}</div>
            </div>
          </div>

          {/* Mini login */}
          <div style={{ padding: 18, background: 'var(--kh-grey-10)', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: 230, border: '1px solid var(--kh-grey-25)', borderRadius: 4, overflow: 'hidden', background: '#fff' }}>
              <div style={{ background: b.primary, padding: '18px 16px 16px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                <img src={b.icon} alt="" style={{ position: 'absolute', right: -8, bottom: -10, width: 70, opacity: 0.12 }} />
                <img src={b.logoDark} alt="" style={{ height: 20, width: 'auto', margin: '0 auto', position: 'relative', zIndex: 1 }} />
                <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, marginTop: 10, position: 'relative', zIndex: 1 }}>{b.sub}</div>
              </div>
              <div style={{ padding: 14 }}>
                <div style={{ height: 8, borderRadius: 3, background: 'var(--kh-grey-10)', marginBottom: 9, width: '60%' }} />
                <div style={{ height: 28, border: '1px solid var(--kh-grey-25)', borderRadius: 4, marginBottom: 9 }} />
                <div style={{ height: 28, border: '1px solid var(--kh-grey-25)', borderRadius: 4, marginBottom: 9 }} />
                <div style={{ height: 30, borderRadius: 4, background: b.primary, color: '#fff', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Sign in</div>
              </div>
            </div>
          </div>

          {/* Controls strip */}
          <div style={{ display: 'flex', gap: 12, padding: '14px 16px', borderTop: '1px solid var(--kh-grey-10)', alignItems: 'stretch' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--kh-grey-65)', marginBottom: 6 }}>Loading</div>
              <div style={{ height: 60, borderRadius: 4, background: b.loadBg, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                {b.signal && (
                  <svg width="20" height="44" viewBox="0 0 24 52" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="48" rx="3" fill="rgba(0,0,0,0.28)" stroke="rgba(255,255,255,0.3)" strokeWidth="1"/>
                    <circle cx="12" cy="13" r="5.5" fill="#E5392E"/>
                    <circle cx="12" cy="26" r="5.5" fill="rgba(255,255,255,0.18)"/>
                    <circle cx="12" cy="39" r="5.5" fill="rgba(255,255,255,0.18)"/>
                  </svg>
                )}
                <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 9, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Loading</span>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--kh-grey-65)', marginBottom: 6 }}>Controls</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {[['Primary', b.primary], ['Accent', b.accent], ['Danger', b.danger]].map(([lbl, bg]) => (
                  <div key={lbl} style={{ fontFamily: b.font, fontSize: 11, fontWeight: 600, padding: 8, borderRadius: 4, textAlign: 'center', background: bg as string, color: '#fff' }}>{lbl}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ padding: '11px 16px', borderTop: '1px solid var(--kh-grey-10)', fontSize: 10, color: 'var(--kh-grey-65)', textAlign: 'center' }}>{b.footer}</div>
        </div>
      </div>
      <p style={{ fontSize: 12, color: 'var(--kh-grey-65)', margin: '12px 2px 0', lineHeight: 1.5 }}>
        Changes preview instantly. Click <strong>Save changes</strong> to apply them across the app.
      </p>
    </div>
  );
}

// ── Settings page ─────────────────────────────────────────────────────────────

export default function Settings() {
  const navigate = useNavigate();
  const { branding, saveBranding, resetBranding } = useBranding();
  const [local, setLocal] = useState<BrandingState>({ ...branding });
  const [activeTab, setActiveTab] = useState('Branding');
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  function set<K extends keyof BrandingState>(key: K, val: BrandingState[K]) {
    setLocal(prev => ({ ...prev, [key]: val }));
    setDirty(true);
  }

  async function handleLogoUpload(key: 'logoDark' | 'logoLight' | 'icon', file: File) {
    const url = await readFileAsDataUrl(file);
    set(key, url);
  }

  function handleSave() {
    saveBranding(local);
    setDirty(false);
    clearTimeout(toastTimer.current);
    setToast(true);
    toastTimer.current = setTimeout(() => setToast(false), 2800);
  }

  function handleReset() {
    const fresh = { ...DEFAULTS };
    setLocal(fresh);
    resetBranding();
    setDirty(false);
  }

  const inputStyle: React.CSSProperties = { fontFamily: 'var(--kh-font)', fontSize: 14, color: 'var(--kh-grey-97)', padding: '10px 12px', border: '1px solid var(--kh-grey-25)', borderRadius: 4, background: '#fff', outline: 'none', width: '100%', transition: 'box-shadow 160ms' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--kh-grey-10)' }}>

      {/* Header */}
      <header style={{ position: 'sticky', top: 0, zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60, padding: '0 28px', background: 'var(--kh-dark-blue)', borderBottom: '3px solid var(--kh-blue-75)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
          <img src={local.logoDark} alt="Logo" style={{ height: 25, width: 'auto' }} />
          <span style={{ width: 1, height: 27, background: 'rgba(255,255,255,0.22)' }} />
          <div style={{ color: '#fff' }}>
            <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1 }}>{local.name}</div>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--kh-blue-75)', marginTop: 3 }}>{local.sub}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <Link to="/" style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>Upload</Link>
          <span style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>Settings</span>
          <div onClick={() => { logout(); navigate('/login'); }} style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            {getUsername().slice(0, 2).toUpperCase() || 'KH'}
          </div>
        </div>
      </header>

      {/* Page content */}
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '28px 28px 120px', width: '100%' }}>

        {/* Page heading */}
        <div style={{ marginBottom: 4 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: 0, color: 'var(--kh-grey-97)' }}>Settings</h1>
          <p style={{ fontSize: 14, color: 'var(--kh-grey-65)', margin: '6px 0 0' }}>Manage how the application looks and identifies itself.</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, margin: '22px 0 26px', borderBottom: '1px solid var(--kh-grey-25)' }}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ appearance: 'none', background: 'transparent', border: 0, cursor: 'pointer', fontFamily: 'var(--kh-font)', fontSize: 14, fontWeight: 600, color: activeTab === tab ? 'var(--kh-dark-blue)' : 'var(--kh-grey-65)', padding: '11px 16px', borderBottom: `2px solid ${activeTab === tab ? 'var(--kh-dark-blue)' : 'transparent'}`, marginBottom: -1, transition: 'color 160ms, border-color 160ms' }}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab !== 'Branding' ? (
          <div style={{ background: '#fff', border: '1px solid var(--kh-grey-25)', borderRadius: 4, padding: '48px 32px', textAlign: 'center', color: 'var(--kh-grey-65)' }}>
            <p style={{ fontSize: 15 }}>{activeTab} settings are not yet configured.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 392px', gap: 28, alignItems: 'start' }}>

            {/* ── FORM ── */}
            <div>

              {/* Logo & mark */}
              <Card title="Logo & mark" hint="Replace the wordmark shown in the header and sign-in screen, plus the app icon used as the favicon and watermark.">
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <LogoSlot label="Logo — on dark"  dark src={local.logoDark}  onUpload={f => handleLogoUpload('logoDark', f)}  onReset={() => set('logoDark',  DEFAULTS.logoDark)} />
                  <LogoSlot label="Logo — on light"       src={local.logoLight} onUpload={f => handleLogoUpload('logoLight', f)} onReset={() => set('logoLight', DEFAULTS.logoLight)} />
                </div>
                <div style={{ marginTop: 18 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--kh-grey-83)', marginBottom: 7 }}>App icon / mark</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <LogoSlot label="" src={local.icon} onUpload={f => handleLogoUpload('icon', f)} onReset={() => set('icon', DEFAULTS.icon)} />
                    <div>
                      <div style={{ fontSize: 13, color: 'var(--kh-grey-90)', fontWeight: 600 }}>Square mark</div>
                      <div style={{ fontSize: 12.5, color: 'var(--kh-grey-65)', marginTop: 2, maxWidth: 240 }}>Used for the favicon, sign-in watermark, and avatar placeholder. SVG or PNG, ideally square.</div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Brand colors */}
              <Card title="Brand colors" hint="The primary color drives the header, buttons, and links. Accent highlights secondary elements. Danger is used only for destructive actions and errors.">
                <ColorRow label="Primary" role="Header, buttons, links"  colorKey="primary" value={local.primary} onChange={v => set('primary', v)} />
                <ColorRow label="Accent"  role="Highlights, progress"    colorKey="accent"  value={local.accent}  onChange={v => set('accent', v)} />
                <div style={{ borderBottom: 0 }}>
                  <ColorRow label="Danger"  role="Errors, destructive only" colorKey="danger"  value={local.danger}  onChange={v => set('danger', v)} />
                </div>
              </Card>

              {/* Typeface */}
              <Card title="Typeface" hint="The font family used throughout the interface.">
                <select
                  value={local.font}
                  onChange={e => set('font', e.target.value)}
                  style={{ fontFamily: 'var(--kh-font)', fontSize: 14, color: 'var(--kh-grey-97)', padding: '10px 12px', border: '1px solid var(--kh-grey-25)', borderRadius: 4, background: '#fff', outline: 'none', width: '100%' }}
                >
                  {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
                <div style={{ marginTop: 16, padding: 16, background: 'var(--kh-grey-10)', borderRadius: 4, fontFamily: local.font }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--kh-grey-97)' }}>Traffic Study Analysis</div>
                  <div style={{ fontSize: 14, color: 'var(--kh-grey-83)', marginTop: 4 }}>Upload your AutoCAD drawing and PDF report to begin. The quick brown fox jumps over the lazy dog — 1234567890.</div>
                </div>
              </Card>

              {/* Naming & copy */}
              <Card title="Naming & copy" hint="The product name and supporting copy shown across the app.">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: '1 1 220px', minWidth: 0 }}>
                    <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--kh-grey-83)' }}>Product name</label>
                    <input type="text" style={inputStyle} value={local.name} onChange={e => set('name', e.target.value)}
                      onFocus={e => (e.target.style.boxShadow = '0 0 0 2px var(--kh-focus-ring)')} onBlur={e => (e.target.style.boxShadow = 'none')} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: '1 1 220px', minWidth: 0 }}>
                    <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--kh-grey-83)' }}>Subtitle</label>
                    <input type="text" style={inputStyle} value={local.sub} onChange={e => set('sub', e.target.value)}
                      onFocus={e => (e.target.style.boxShadow = '0 0 0 2px var(--kh-focus-ring)')} onBlur={e => (e.target.style.boxShadow = 'none')} />
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 16 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--kh-grey-83)' }}>Hero eyebrow</label>
                  <input type="text" style={inputStyle} value={local.eyebrow} onChange={e => set('eyebrow', e.target.value)}
                    onFocus={e => (e.target.style.boxShadow = '0 0 0 2px var(--kh-focus-ring)')} onBlur={e => (e.target.style.boxShadow = 'none')} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 16 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--kh-grey-83)' }}>Footer / legal line</label>
                  <input type="text" style={inputStyle} value={local.footer} onChange={e => set('footer', e.target.value)}
                    onFocus={e => (e.target.style.boxShadow = '0 0 0 2px var(--kh-focus-ring)')} onBlur={e => (e.target.style.boxShadow = 'none')} />
                </div>
              </Card>

              {/* Loading screen */}
              <Card title="Loading screen" hint="The full-screen splash shown while the app boots.">
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 16, borderBottom: '1px solid var(--kh-grey-10)' }}>
                  <div style={{ width: 150, flexShrink: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--kh-grey-97)' }}>Background</div>
                    <div style={{ fontSize: 12, color: 'var(--kh-grey-65)', marginTop: 1 }}>Defaults to primary</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {SWATCHES.loadBg.map(c => (
                      <span key={c} onClick={() => set('loadBg', c)} style={{ width: 26, height: 26, borderRadius: 4, background: c, cursor: 'pointer', border: '1px solid rgba(0,0,0,0.12)', boxShadow: c.toLowerCase() === local.loadBg.toLowerCase() ? '0 0 0 2px #fff, 0 0 0 4px var(--kh-dark-blue)' : 'none' }} />
                    ))}
                  </div>
                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 30, height: 30, borderRadius: 4, background: local.loadBg, border: '1px solid var(--kh-grey-25)', display: 'block' }} />
                    <input type="text" maxLength={7} defaultValue={local.loadBg.toUpperCase()}
                      onBlur={e => { const v = e.target.value; if (/^#[0-9a-fA-F]{6}$/.test(v)) set('loadBg', v); }}
                      style={{ width: 96, fontFamily: 'var(--kh-font)', fontSize: 13, textTransform: 'uppercase', padding: '7px 9px', border: '1px solid var(--kh-grey-25)', borderRadius: 4, outline: 'none' }}
                      onFocus={e => (e.target.style.boxShadow = '0 0 0 2px var(--kh-focus-ring)')} onBlur={e => (e.target.style.boxShadow = 'none')}
                    />
                  </div>
                </div>
                <div style={{ marginTop: 16 }}>
                  <Toggle on={local.signal} label="Show animated traffic-signal mark" onChange={v => set('signal', v)} />
                </div>
              </Card>

            </div>

            {/* ── PREVIEW ── */}
            <Preview b={local} />
          </div>
        )}
      </div>

      {/* Action bar */}
      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 40, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 28px', background: '#fff', borderTop: '1px solid var(--kh-grey-25)', boxShadow: '0 -2px 12px rgba(45,42,43,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--kh-grey-65)' }}>
          {dirty && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--kh-blue-75)', display: 'inline-block' }} />}
          {dirty ? 'Unsaved changes' : 'All changes saved'}
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={handleReset} style={{ appearance: 'none', cursor: 'pointer', fontFamily: 'var(--kh-font)', fontWeight: 600, fontSize: 14, padding: '11px 20px', borderRadius: 4, border: '1px solid var(--kh-grey-25)', background: '#fff', color: 'var(--kh-grey-83)', transition: 'background 160ms' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--kh-grey-10)')} onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
          Reset to Kimley-Horn defaults
        </button>
        <button onClick={handleSave} style={{ appearance: 'none', cursor: 'pointer', fontFamily: 'var(--kh-font)', fontWeight: 600, fontSize: 14, padding: '11px 20px', borderRadius: 4, border: '1px solid transparent', background: 'var(--kh-dark-blue)', color: '#fff', transition: 'background 160ms' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--kh-dark-blue-deep)')} onMouseLeave={e => (e.currentTarget.style.background = 'var(--kh-dark-blue)')}>
          Save changes
        </button>
      </div>

      {/* Toast */}
      <div style={{ position: 'fixed', bottom: 86, left: '50%', transform: `translateX(-50%) translateY(${toast ? 0 : 20}px)`, background: 'var(--kh-grey-97)', color: '#fff', fontSize: 13.5, fontWeight: 600, padding: '11px 20px', borderRadius: 4, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', opacity: toast ? 1 : 0, pointerEvents: 'none', transition: 'opacity 220ms, transform 220ms', zIndex: 50, display: 'flex', alignItems: 'center', gap: 9 }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.03 5.03-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06l.97.97 2.97-2.97a.75.75 0 0 1 1.06 1.06z"/></svg>
        Branding saved
      </div>
    </div>
  );
}
