/* eslint-disable react-refresh/only-export-components */
import React, { useRef, useState } from 'react';
import { Building2, ChevronDown, Crown, Eraser, Lock, Palette, RotateCcw, ShieldCheck, Upload, X } from 'lucide-react';

export const DEFAULT_AGENCY_BRAND = {
  enabled: true,
  agencyName: 'AURELIA & VANCE LUXURY ADVISORY',
  tagline: 'Global Brand Architecture & Digital Retainer Ops',
  email: 'partners@aureliavance.ch',
  website: 'aureliavance.ch',
  accentColor: '#D4AF37',
  logoDataUrl: '',
};

const ACCENT_PRESETS = [
  { label: '18K Gold', hex: '#D4AF37' },
  { label: 'Emerald', hex: '#10B981' },
  { label: 'Platinum', hex: '#CBD5E1' },
  { label: 'Sapphire', hex: '#38BDF8' },
  { label: 'Crimson', hex: '#F43F5E' },
];

export function WhiteLabelAgencyBar({
  brand = DEFAULT_AGENCY_BRAND,
  onChange,
  isProUnlocked = false,
  isAdmin = false,
  openLicenseModal,
  onCustomizeClick,
  onClearAgency,
  lockCustomBranding = false,
  className = '',
}) {
  const [expanded, setExpanded] = useState(false);
  const logoInputRef = useRef(null);
  const agencyNameInputRef = useRef(null);
  const isBrandingLocked = Boolean(lockCustomBranding && !isProUnlocked);

  const update = (patch) => {
    if (isBrandingLocked) {
      openLicenseModal?.();
      return;
    }
    onChange?.({ ...brand, ...patch });
  };

  const isCustomCleared = !brand.agencyName && !brand.tagline && !brand.email && !brand.logoDataUrl;
  const activeAccent = brand.enabled && brand.accentColor ? brand.accentColor : '#D4AF37';
  const isCustomBrandActive = Boolean(
    brand.enabled &&
      !isCustomCleared &&
      (Boolean(brand.logoDataUrl) ||
        (brand.agencyName || '').trim() !== DEFAULT_AGENCY_BRAND.agencyName ||
        (brand.tagline || '').trim() !== DEFAULT_AGENCY_BRAND.tagline ||
        (brand.email || '').trim() !== DEFAULT_AGENCY_BRAND.email ||
        (brand.accentColor || '#D4AF37').toLowerCase() !== DEFAULT_AGENCY_BRAND.accentColor.toLowerCase())
  );

  const handleClearForCustomAgency = () => {
    if (isBrandingLocked) {
      openLicenseModal?.();
      return;
    }
    update({
      enabled: true,
      agencyName: '',
      tagline: '',
      email: '',
      website: '',
      logoDataUrl: '',
    });
    if (typeof onClearAgency === 'function') {
      onClearAgency();
      return;
    }
    if (typeof onCustomizeClick === 'function') {
      onCustomizeClick();
      return;
    }
    setExpanded(true);
    setTimeout(() => agencyNameInputRef.current?.focus(), 60);
  };

  const handleRestoreDemo = () => {
    onChange?.({ ...DEFAULT_AGENCY_BRAND });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        update({ logoDataUrl: reader.result, enabled: true });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div
      className={`rounded-2xl border bg-[#0d1119]/95 overflow-hidden min-w-0 transition-colors ${className}`}
      style={{
        borderColor: brand.enabled
          ? isCustomBrandActive
            ? `${activeAccent}88`
            : `${activeAccent}45`
          : 'rgba(255,255,255,0.1)',
      }}
    >
      {brand.enabled && (
        <div
          className="h-0.5 w-full"
          style={{ background: `linear-gradient(90deg, ${activeAccent}, ${activeAccent}33 70%, transparent)` }}
        />
      )}
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
        <div className="flex items-center gap-3 min-w-0">
          {/* Toggle switch */}
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(brand.enabled)}
            onClick={() => (isBrandingLocked ? openLicenseModal?.() : update({ enabled: !brand.enabled }))}
            title={isBrandingLocked ? 'Unlock White-Label Pass ($1,990) to customize agency branding' : 'Toggle White-Label header'}
            className={`relative w-10 h-5 rounded-full transition-colors shrink-0 cursor-pointer border ${
              isBrandingLocked
                ? 'bg-amber-500/15 border-amber-400/40 opacity-75'
                : brand.enabled
                  ? 'bg-emerald-500/30 border-emerald-400/60'
                  : 'bg-white/10 border-white/15'
            }`}
          >
            <span
              className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                brand.enabled ? 'translate-x-5 bg-emerald-400' : 'translate-x-0.5 bg-zinc-400'
              }`}
            />
          </button>

          {/* Preview badge */}
          <div className="flex items-center gap-2.5 min-w-0">
            {brand.logoDataUrl ? (
              <img
                src={brand.logoDataUrl}
                alt={brand.agencyName || 'Agency logo'}
                className="h-7 w-7 rounded-lg object-contain bg-black/50 border border-white/10 p-0.5 shrink-0"
              />
            ) : (
              <span
                className="h-7 w-7 rounded-lg flex items-center justify-center border border-white/15 shrink-0"
                style={{ backgroundColor: `${brand.accentColor || '#D4AF37'}22`, color: brand.accentColor || '#D4AF37' }}
              >
                <Building2 className="w-4 h-4" />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-black uppercase tracking-wider text-white truncate">
                  {brand.enabled
                    ? brand.agencyName || 'Custom Agency Mode — Enter Name & Logo'
                    : 'White-Label Header Off'}
                </span>
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                  style={{ backgroundColor: activeAccent }}
                  title={`Active accent color: ${activeAccent}`}
                />
                {isCustomBrandActive && (
                  <span
                    data-v10-custom-brand-badge="true"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0 border"
                    style={{
                      backgroundColor: `${activeAccent}22`,
                      borderColor: `${activeAccent}80`,
                      color: activeAccent,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: activeAccent }}
                    />
                    <span>Custom Brand Active{brand.logoDataUrl ? ' · Logo' : ''}</span>
                  </span>
                )}
                {isProUnlocked ? (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[9px] font-black uppercase tracking-wider shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    {isAdmin ? 'Admin White-Label' : 'White-Label Active'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={openLicenseModal}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 hover:bg-amber-400 text-amber-300 hover:text-black border border-amber-400/40 text-[9px] font-black uppercase tracking-wider transition-colors shrink-0 cursor-pointer"
                  >
                    <Crown className="w-3 h-3" />
                    Unlock White-Label Pass
                  </button>
                )}
              </div>
              <div className="text-[10px] text-zinc-400 truncate">
                {brand.enabled
                  ? isCustomCleared
                    ? 'Enter your Agency Name & Upload Logo below — injected directly into the exported PDF header'
                    : `${brand.tagline || 'Client-facing white-label branding'} · ${brand.email || 'agency@domain.com'}`
                  : 'Enable to inject your custom Agency Name, Logo & Accent Color into UI and Vector PDFs'}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          <button
            type="button"
            data-v10-clear-agency-btn="true"
            onClick={handleClearForCustomAgency}
            title={
              isBrandingLocked
                ? 'Unlock White-Label Pass ($1,990) to clear demo agency & apply your own logo'
                : 'Clear demo fields to type your own agency name, tagline, email, and logo'
            }
            className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
              isBrandingLocked
                ? 'bg-white/5 hover:bg-amber-500/15 border-amber-400/35 text-amber-200/90'
                : 'bg-amber-500/10 hover:bg-amber-400 hover:text-black border-amber-400/35 text-amber-200'
            }`}
          >
            {isBrandingLocked ? <Lock className="w-3 h-3 text-amber-400" /> : <Eraser className="w-3 h-3" />}
            <span>Clear / Custom Agency</span>
          </button>

          {isCustomCleared && !isBrandingLocked && (
            <button
              type="button"
              onClick={handleRestoreDemo}
              title="Restore default demo agency branding"
              className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-white flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Demo</span>
            </button>
          )}

          <button
            type="button"
            data-v10-customize-whitelabel-btn="true"
            onClick={() => {
              if (isBrandingLocked) {
                openLicenseModal?.();
                return;
              }
              if (typeof onCustomizeClick === 'function') {
                onCustomizeClick();
              } else {
                setExpanded((v) => !v);
              }
            }}
            className={`px-3.5 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer shadow-sm ${
              isBrandingLocked
                ? 'bg-amber-500/15 hover:bg-amber-400 hover:text-black border-amber-400/50 text-amber-200'
                : expanded
                  ? 'bg-amber-400 text-black border-amber-300'
                  : isCustomBrandActive
                    ? 'bg-emerald-500/15 hover:bg-emerald-400 hover:text-black border-emerald-400/55 text-emerald-200'
                    : 'bg-amber-500/15 hover:bg-amber-400 hover:text-black border-amber-400/50 text-amber-200'
            }`}
          >
            {isBrandingLocked ? (
              <>
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>WHITE-LABEL · Customize Branding</span>
              </>
            ) : (
              <>
                <Palette className={`w-3.5 h-3.5 ${expanded ? 'text-black' : ''}`} />
                <span>
                  {typeof onCustomizeClick === 'function'
                    ? isCustomBrandActive
                      ? 'Edit Custom White-Label'
                      : 'Customize White-Label'
                    : expanded
                      ? 'Hide Branding Panel'
                      : isCustomBrandActive
                        ? 'Edit Custom White-Label'
                        : 'Customize White-Label'}
                </span>
                {typeof onCustomizeClick !== 'function' && (
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                )}
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && !isBrandingLocked && typeof onCustomizeClick !== 'function' && (
        <div className="px-4 py-3.5 border-t border-amber-400/25 bg-black/35 space-y-3">
          {isCustomCleared && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200">
              <span>
                <strong>Custom Agency Identity Ready:</strong> Enter your Agency Name, Contact Email &amp; upload your Logo — it will appear in the top bar and exported Vector PDF header.
              </span>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>Upload Agency Logo</span>
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Agency Name</span>
            <input
              ref={agencyNameInputRef}
              type="text"
              value={brand.agencyName || ''}
              onChange={(e) => update({ agencyName: e.target.value, enabled: true })}
              placeholder="Your Agency Name (e.g. Apex Creative Studio)"
              className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-amber-400/30 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 outline-none"
            />
          </label>

          <label className="block min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Tagline / Division</span>
            <input
              type="text"
              value={brand.tagline || ''}
              onChange={(e) => update({ tagline: e.target.value, enabled: true })}
              placeholder="Brand Architecture & Creative Ops"
              className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 outline-none"
            />
          </label>

          <label className="block min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Agency Contact Email</span>
            <input
              type="email"
              value={brand.email || ''}
              onChange={(e) => update({ email: e.target.value, enabled: true })}
              placeholder="hello@youragency.com"
              className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 outline-none"
            />
          </label>

          <div className="flex flex-col justify-between gap-2 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Logo &amp; Accent Color</span>
            <div className="flex items-center gap-2 flex-wrap">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-400 hover:text-black border border-amber-400/40 text-[10px] font-black text-amber-200 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>{brand.logoDataUrl ? 'Replace Logo' : 'Upload Logo'}</span>
              </button>
              {brand.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => update({ logoDataUrl: '' })}
                  title="Remove logo"
                  className="p-1.5 rounded-lg bg-red-500/15 text-red-300 hover:bg-red-500/25 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
              <div className="flex items-center gap-1 ml-auto">
                {ACCENT_PRESETS.map((p) => (
                  <button
                    key={p.hex}
                    type="button"
                    title={p.label}
                    onClick={() => update({ accentColor: p.hex })}
                    className={`w-5 h-5 rounded-full border cursor-pointer ${
                      brand.accentColor?.toLowerCase() === p.hex.toLowerCase()
                        ? 'border-white scale-110'
                        : 'border-white/25'
                    }`}
                    style={{ backgroundColor: p.hex }}
                  />
                ))}
                <input
                  type="color"
                  value={brand.accentColor || '#D4AF37'}
                  onChange={(e) => update({ accentColor: e.target.value })}
                  className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                  title="Custom accent hex"
                />
              </div>
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Helper for consistent luxury white-label PDF header bands across all V10 Agency Studios.
 */
export function drawAgencyPdfHeader(pdf, brand, { title, subtitle, docRef, logoJpeg, isProUnlocked = false }) {
  const accent = brand?.enabled && brand?.accentColor ? brand.accentColor : '#D4AF37';
  const agencyTitle = brand?.enabled && brand?.agencyName ? brand.agencyName : 'V10 ENTERPRISE AGENCY SUITE';
  const agencySub = brand?.enabled && brand?.tagline ? brand.tagline : 'Zero-Server B2B Production & Operations';

  // Obsidian header banner
  pdf.rect(0, 0, pdf.width, 92, { fill: '#090b10' });
  pdf.rect(0, 90, pdf.width, 2.5, { fill: accent });

  let textX = 40;
  if (logoJpeg?.bytes && brand?.enabled) {
    const maxLogoW = 54;
    const maxLogoH = 44;
    const natW = logoJpeg.width || maxLogoW;
    const natH = logoJpeg.height || maxLogoH;
    const scale = Math.min(maxLogoW / natW, maxLogoH / natH);
    const drawW = Math.max(12, natW * scale);
    const drawH = Math.max(12, natH * scale);
    const drawY = 22 + (maxLogoH - drawH) / 2;
    pdf.addJpegImage(logoJpeg, 40, drawY, drawW, drawH);
    textX = 40 + drawW + 12;
  }

  pdf.text(agencyTitle.toUpperCase(), textX, 34, { size: 11, font: 'F2', color: accent });
  pdf.text(agencySub, textX, 49, { size: 8.5, font: 'F1', color: '#9ca3af' });
  pdf.text(title, textX, 72, { size: 16, font: 'F2', color: '#ffffff' });

  if (docRef) {
    pdf.text(docRef, pdf.width - 40, 34, { size: 8.5, font: 'F2', color: '#e5e7eb', align: 'right' });
  }
  if (subtitle) {
    pdf.text(subtitle, pdf.width - 40, 50, { size: 8, font: 'F1', color: '#9ca3af', align: 'right' });
  }
  const dateStr = new Date().toISOString().slice(0, 10);
  pdf.text(`ISSUED: ${dateStr}`, pdf.width - 40, 68, { size: 8, font: 'F1', color: accent, align: 'right' });

  // Footer band
  pdf.line(40, pdf.height - 40, pdf.width - 40, pdf.height - 40, { stroke: '#e5e7eb', lineWidth: 0.6 });
  const footerLeft = isProUnlocked && brand?.enabled
    ? `${agencyTitle}  |  ${brand.email || 'info@aitoolsprosmart.com'}  |  CONFIDENTIAL B2B DELIVERABLE`
    : 'V10 Enterprise Agency Ops Suite  |  aitoolsprosmart.com  |  Unlock White-Label Pass for Unbranded Export';
  pdf.text(footerLeft, 40, pdf.height - 24, { size: 7.5, font: 'F1', color: '#6b7280' });
  pdf.text(`Page ${pdf.pages.length}`, pdf.width - 40, pdf.height - 24, { size: 7.5, font: 'F2', color: '#374151', align: 'right' });
}
