"use client";

import { useCallback, useEffect, useState } from "react";

// ── Traffic signal loading screen ────────────────────────────────────────────

function TrafficSignal({ phase }: { phase: 0 | 1 | 2 }) {
  const dim = "rgba(255,255,255,0.15)";
  const red      = phase === 0 ? "#FF3B30" : dim;
  const redGlow  = phase === 0 ? "drop-shadow(0 0 10px #FF3B30)" : "none";
  const yellow     = phase === 1 ? "#FFD60A" : dim;
  const yellowGlow = phase === 1 ? "drop-shadow(0 0 10px #FFD60A)" : "none";
  const green      = phase === 2 ? "#34C759" : dim;
  const greenGlow  = phase === 2 ? "drop-shadow(0 0 10px #34C759)" : "none";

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
    const t = setTimeout(() => setPhase((p) => ((p + 1) % 3) as 0 | 1 | 2), durations[phase]);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 transition-opacity duration-500"
      style={{ background: "#8B1D2C", opacity: visible ? 1 : 0, pointerEvents: visible ? "all" : "none" }}
    >
      <TrafficSignal phase={phase} />
      <p className="text-white text-sm font-semibold tracking-widest uppercase opacity-80">Loading…</p>
    </div>
  );
}

// ── KH chevron mark ──────────────────────────────────────────────────────────

function KHMark({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 60 48" width={size} height={size * 0.8} aria-hidden="true">
      <polyline points="2,4 18,24 2,44"  fill="none" stroke="#6D6E71" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="18,4 34,24 18,44" fill="none" stroke="#6D6E71" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="34,4 50,24 34,44" fill="none" stroke="#8B1D2C" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Drop zone card ────────────────────────────────────────────────────────────

interface UploadedFile { name: string; size: number; }

interface DropZoneProps {
  accept: string;
  label: string;
  description: string;
  accentColor: string;
  stepNumber: number;
  icon: React.ReactNode;
  file: UploadedFile | null;
  onFile: (file: File) => void;
}

function DropZone({ accept, label, description, accentColor, stepNumber, icon, file, onFile }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) onFile(dropped);
  }, [onFile]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (picked) onFile(picked);
  }, [onFile]);

  const active = dragging || hovered;

  return (
    <label
      className="flex flex-col w-full rounded-3xl cursor-pointer overflow-hidden transition-all duration-200"
      style={{
        boxShadow: active
          ? `0 12px 40px rgba(0,0,0,0.12), 0 0 0 2px ${accentColor}`
          : "0 2px 8px rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.06)",
        transform: active ? "translateY(-3px)" : "none",
        background: dragging ? "#fdf2f4" : "white",
      }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <input type="file" accept={accept} className="sr-only" onChange={handleChange} />

      {/* Colored top accent bar */}
      <div className="h-1.5 w-full" style={{ background: accentColor }} />

      <div className="flex flex-col items-center gap-4 p-8">
        {/* Step badge */}
        <div className="self-start">
          <span
            className="text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full"
            style={{ background: `${accentColor}18`, color: accentColor }}
          >
            Step {stepNumber}
          </span>
        </div>

        {/* Icon circle */}
        <div
          className="flex items-center justify-center w-20 h-20 rounded-full transition-colors duration-200"
          style={{ background: file ? `${accentColor}15` : "#f4f4f5", color: file ? accentColor : "#9ca3af" }}
        >
          {icon}
        </div>

        {/* Text */}
        {file ? (
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <svg width="14" height="14" viewBox="0 0 16 16" fill={accentColor}><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.03 5.03-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06l.97.97 2.97-2.97a.75.75 0 0 1 1.06 1.06z"/></svg>
              <span className="text-sm font-semibold" style={{ color: accentColor }}>File ready</span>
            </div>
            <p className="font-medium text-zinc-800 text-sm truncate max-w-[200px]">{file.name}</p>
            <p className="text-xs mt-0.5 text-zinc-400">{(file.size / 1024).toFixed(1)} KB</p>
            <p className="text-xs mt-2 font-medium" style={{ color: accentColor }}>Click to replace</p>
          </div>
        ) : (
          <div className="text-center">
            <p className="font-semibold text-zinc-800">{label}</p>
            <p className="text-sm mt-1 text-zinc-500">{description}</p>
            <p className="text-xs mt-3 text-zinc-400">Drag & drop or click to browse</p>
          </div>
        )}
      </div>
    </label>
  );
}

// ── File type icons ──────────────────────────────────────────────────────────

const DxfIcon = () => (
  <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="8" y="4" width="32" height="40" rx="3" />
    <path d="M28 4v10h12" />
    <path d="M14 22h8M14 28h6M14 34h10" />
    <path d="M30 26l4 4-4 4M38 26l-4 4 4 4" />
  </svg>
);

const PdfIcon = () => (
  <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="8" y="4" width="32" height="40" rx="3" />
    <path d="M28 4v10h12" />
    <path d="M14 22h8a3 3 0 0 1 0 6h-8v-6z" />
    <path d="M28 22h4a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3h-4" />
    <path d="M38 22v6M14 34h6M17 31v6" />
  </svg>
);

// ── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [dxfFile, setDxfFile] = useState<UploadedFile | null>(null);
  const [pdfFile, setPdfFile] = useState<UploadedFile | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(t);
  }, []);

  const handleDxf = (f: File) => setDxfFile({ name: f.name, size: f.size });
  const handlePdf = (f: File) => setPdfFile({ name: f.name, size: f.size });

  const filesLoaded = (dxfFile ? 1 : 0) + (pdfFile ? 1 : 0);
  const bothLoaded = filesLoaded === 2;

  return (
    <>
      <LoadingOverlay visible={loading} />

      <div
        className="flex flex-col min-h-screen"
        style={{ background: "linear-gradient(160deg, #f5f3f2 0%, #ede9e8 50%, #e8e4e3 100%)" }}
      >
        {/* Sticky frosted-glass header */}
        <header
          className="sticky top-0 z-40 w-full px-8 py-4 flex items-center justify-between"
          style={{
            background: "rgba(255,255,255,0.80)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(139,29,44,0.10)",
            boxShadow: "0 1px 24px rgba(0,0,0,0.06)",
          }}
        >
          <div className="flex items-center gap-3">
            <KHMark size={38} />
            <div>
              <div className="leading-none">
                <span className="font-bold text-xl" style={{ color: "#8B1D2C" }}>Kimley</span>
                <span className="font-bold text-xl mx-0.5" style={{ color: "#6D6E71" }}>»</span>
                <span className="font-bold text-xl" style={{ color: "#8B1D2C" }}>Horn</span>
              </div>
              <p className="text-xs tracking-widest uppercase mt-0.5" style={{ color: "#6D6E71" }}>Traffic Study Tool</p>
            </div>
          </div>
          {/* Progress pills */}
          <div className="flex items-center gap-2">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="h-1.5 w-10 rounded-full transition-all duration-500"
                style={{ background: i < filesLoaded ? "#8B1D2C" : "#d1d5db" }}
              />
            ))}
            <span className="text-xs ml-2 font-semibold tabular-nums" style={{ color: "#6D6E71" }}>{filesLoaded}/2</span>
          </div>
        </header>

        {/* Hero banner — no decorative lines */}
        <div
          className="relative w-full overflow-hidden px-8 py-16 flex flex-col items-center text-center"
          style={{ background: "linear-gradient(135deg, #8B1D2C 0%, #5c1220 100%)" }}
        >
          {/* Subtle radial glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse 70% 80% at 50% 120%, rgba(255,255,255,0.08) 0%, transparent 70%)" }}
            aria-hidden="true"
          />
          <p className="fade-up fade-up-1 text-xs font-bold tracking-[0.25em] uppercase mb-3" style={{ color: "rgba(255,255,255,0.55)" }}>
            Kimley-Horn · Traffic Engineering
          </p>
          <h1 className="fade-up fade-up-2 text-4xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
            Traffic Study Analysis
          </h1>
          <p className="fade-up fade-up-3 mt-4 text-base max-w-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.7)" }}>
            Upload your AutoCAD drawing and PDF report to begin.
          </p>
        </div>

        {/* Upload cards */}
        <main className="flex flex-1 flex-col items-center px-6 py-12">
          <div className="w-full max-w-3xl">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="fade-up fade-up-3">
                <DropZone
                  accept=".dxf"
                  label="AutoCAD Drawing"
                  description="DXF file from AutoCAD"
                  accentColor="#8B1D2C"
                  stepNumber={1}
                  icon={<DxfIcon />}
                  file={dxfFile}
                  onFile={handleDxf}
                />
              </div>
              <div className="fade-up fade-up-4">
                <DropZone
                  accept=".pdf"
                  label="PDF Report"
                  description="Traffic study PDF document"
                  accentColor="#6D6E71"
                  stepNumber={2}
                  icon={<PdfIcon />}
                  file={pdfFile}
                  onFile={handlePdf}
                />
              </div>
            </div>

            {/* Continue button */}
            <div className={`mt-8 flex justify-center transition-all duration-500 ${bothLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"}`}>
              <button
                className="px-12 py-4 rounded-2xl text-white font-semibold text-base tracking-wide transition-all duration-200 hover:scale-105 active:scale-100"
                style={{
                  background: "linear-gradient(135deg, #8B1D2C, #5c1220)",
                  boxShadow: "0 4px 24px rgba(139,29,44,0.35)",
                }}
              >
                Continue to Analysis →
              </button>
            </div>

            {/* Helper text */}
            {!bothLoaded && (
              <p className="mt-6 text-center text-sm" style={{ color: "#9ca3af" }}>
                {filesLoaded === 0 ? "Upload both files to continue." : "One more file to go."}
              </p>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer
          className="w-full py-5 text-center text-xs"
          style={{
            color: "#9ca3af",
            borderTop: "1px solid rgba(0,0,0,0.06)",
            background: "rgba(255,255,255,0.5)",
          }}
        >
          © {new Date().getFullYear()} Kimley-Horn and Associates, Inc. · All rights reserved.
        </footer>
      </div>
    </>
  );
}
