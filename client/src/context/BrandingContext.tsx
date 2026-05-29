import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export interface BrandingState {
  logoDark: string;
  logoLight: string;
  icon: string;
  primary: string;
  accent: string;
  danger: string;
  loadBg: string;
  font: string;
  name: string;
  sub: string;
  eyebrow: string;
  footer: string;
  signal: boolean;
}

export const DEFAULTS: BrandingState = {
  logoDark:  '/kh-logo-reverse.svg',
  logoLight: '/kh-logo-full.svg',
  icon:      '/kh-arrow-mark.svg',
  primary:   '#004158',
  accent:    '#42859E',
  danger:    '#A20C33',
  loadBg:    '#004158',
  font:      "'Helvetica Neue', Helvetica, Arial, sans-serif",
  name:      'Traffic Study',
  sub:       'Analysis Tool',
  eyebrow:   'Kimley-Horn · Traffic Engineering',
  footer:    `© ${new Date().getFullYear()} Kimley-Horn and Associates, Inc. · All rights reserved.`,
  signal:    true,
};

const STORAGE_KEY = 'kh_branding';

export function shade(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3
    ? clean.split('').map(c => c + c).join('') : clean, 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + Math.round(255 * amount)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + Math.round(255 * amount)));
  const b = Math.min(255, Math.max(0, (num & 0xff) + Math.round(255 * amount)));
  return `#${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`;
}

function applyCssVars(b: BrandingState) {
  const r = document.documentElement.style;
  r.setProperty('--kh-dark-blue',      b.primary);
  r.setProperty('--kh-dark-blue-deep', shade(b.primary, -0.22));
  r.setProperty('--kh-blue-75',        b.accent);
  r.setProperty('--kh-red',            b.danger);
  r.setProperty('--kh-font',           b.font);
}

function loadFromStorage(): BrandingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULTS };
}

interface BrandingCtx {
  branding: BrandingState;
  saveBranding: (b: BrandingState) => void;
  resetBranding: () => void;
}

const Ctx = createContext<BrandingCtx>({
  branding: DEFAULTS,
  saveBranding: () => {},
  resetBranding: () => {},
});

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<BrandingState>(loadFromStorage);

  useEffect(() => { applyCssVars(branding); }, [branding]);

  function saveBranding(b: BrandingState) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(b));
    setBranding(b);
  }

  function resetBranding() {
    localStorage.removeItem(STORAGE_KEY);
    setBranding({ ...DEFAULTS });
  }

  return <Ctx.Provider value={{ branding, saveBranding, resetBranding }}>{children}</Ctx.Provider>;
}

export function useBranding() { return useContext(Ctx); }
