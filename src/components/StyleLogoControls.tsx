import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, Crop, Search, ShieldCheck, Upload, X } from 'lucide-react';
import { LogoCropMode, processUploadedLogoImage } from '../lib/imageCrop';
import { LOGO_ICON_CATEGORIES, LogoIconCategory } from '../lib/websiteIcons';
import {
  ErrorCorrectionLevel,
  EyeStyle,
  LogoFrameShape,
  LogoMode,
  ModuleShape,
  PRESET_LOGO_ICONS,
  QrStyleConfig,
} from '../lib/qrEngine';

interface StyleLogoControlsProps {
  style: QrStyleConfig;
  onStyleChange: (next: QrStyleConfig) => void;
  fgColor: string;
  ecc: ErrorCorrectionLevel;
  onBoostEcc: (nextEcc: ErrorCorrectionLevel) => void;
  printSizeMm: number;
  logoOcclusionPct: number;
  eccCapacityPct: number;
  logoEccSafe: boolean;
}

const MODULE_SHAPES: Array<{ id: ModuleShape; label: string }> = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'dots', label: 'Dots' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'bars-v', label: 'V-Bars' },
  { id: 'bars-h', label: 'H-Bars' },
];

const EYE_STYLES: Array<{ id: EyeStyle; label: string }> = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'leaf', label: 'Leaf' },
];

const LOGO_MODES: Array<{ id: LogoMode; label: string }> = [
  { id: 'none', label: 'No Logo' },
  { id: 'monogram', label: 'Monogram' },
  { id: 'icon', label: 'Vector Icon' },
  { id: 'upload', label: 'Upload Image' },
];

const FRAME_SHAPES: Array<{ id: LogoFrameShape; label: string }> = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
];

const EYE_ACCENT_SWATCHES = [
  { label: 'Swiss Cobalt', hex: '#1E40AF' },
  { label: 'Vermilion', hex: '#B91C1C' },
  { label: 'Teal Ink', hex: '#0F766E' },
];

function ModuleShapeGlyph({ shape }: { shape: ModuleShape }) {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      {shape === 'square' && (
        <>
          <rect x="2" y="2" width="7" height="7" />
          <rect x="11" y="2" width="7" height="7" />
          <rect x="2" y="11" width="7" height="7" />
          <rect x="11" y="11" width="7" height="7" />
        </>
      )}
      {shape === 'rounded' && (
        <>
          <rect x="2" y="2" width="7" height="7" rx="2" />
          <rect x="11" y="2" width="7" height="7" rx="2" />
          <rect x="2" y="11" width="7" height="7" rx="2" />
          <rect x="11" y="11" width="7" height="7" rx="2" />
        </>
      )}
      {shape === 'dots' && (
        <>
          <circle cx="5.5" cy="5.5" r="3.4" />
          <circle cx="14.5" cy="5.5" r="3.4" />
          <circle cx="5.5" cy="14.5" r="3.4" />
          <circle cx="14.5" cy="14.5" r="3.4" />
        </>
      )}
      {shape === 'diamond' && (
        <>
          <path d="M5.5 1.8L9.2 5.5L5.5 9.2L1.8 5.5Z" />
          <path d="M14.5 1.8L18.2 5.5L14.5 9.2L10.8 5.5Z" />
          <path d="M5.5 10.8L9.2 14.5L5.5 18.2L1.8 14.5Z" />
          <path d="M14.5 10.8L18.2 14.5L14.5 18.2L10.8 14.5Z" />
        </>
      )}
      {shape === 'bars-v' && (
        <>
          <rect x="2.5" y="2" width="5.5" height="16" rx="2.75" />
          <rect x="12" y="2" width="5.5" height="8" rx="2.75" />
          <rect x="12" y="12" width="5.5" height="6" rx="2.75" />
        </>
      )}
      {shape === 'bars-h' && (
        <>
          <rect x="2" y="2.5" width="16" height="5.5" rx="2.75" />
          <rect x="2" y="12" width="8" height="5.5" rx="2.75" />
          <rect x="12" y="12" width="6" height="5.5" rx="2.75" />
        </>
      )}
    </svg>
  );
}

function EyeStyleGlyph({ eyeStyle }: { eyeStyle: EyeStyle }) {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
      {eyeStyle === 'square' && (
        <>
          <rect x="2" y="2" width="16" height="16" strokeWidth="2.4" />
          <rect x="7" y="7" width="6" height="6" fill="currentColor" stroke="none" />
        </>
      )}
      {eyeStyle === 'rounded' && (
        <>
          <rect x="2" y="2" width="16" height="16" rx="4" strokeWidth="2.4" />
          <rect x="7" y="7" width="6" height="6" rx="1.5" fill="currentColor" stroke="none" />
        </>
      )}
      {eyeStyle === 'circle' && (
        <>
          <circle cx="10" cy="10" r="8" strokeWidth="2.4" />
          <circle cx="10" cy="10" r="3.4" fill="currentColor" stroke="none" />
        </>
      )}
      {eyeStyle === 'leaf' && (
        <>
          <path
            d="M7 2H13A5 5 0 0 1 18 7V17A1 1 0 0 1 17 18H7A5 5 0 0 1 2 13V7A5 5 0 0 1 7 2Z"
            strokeWidth="2.4"
          />
          <path
            d="M8.5 7H11.5A1.5 1.5 0 0 1 13 8.5V12.5A0.5 0.5 0 0 1 12.5 13H8.5A1.5 1.5 0 0 1 7 11.5V8.5A1.5 1.5 0 0 1 8.5 7Z"
            fill="currentColor"
            stroke="none"
          />
        </>
      )}
    </svg>
  );
}

export const StyleLogoControls: React.FC<StyleLogoControlsProps> = ({
  style,
  onStyleChange,
  fgColor,
  ecc,
  onBoostEcc,
  printSizeMm,
  logoOcclusionPct,
  eccCapacityPct,
  logoEccSafe,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [rawSourceUrl, setRawSourceUrl] = useState<string>('');
  const [uploadMeta, setUploadMeta] = useState<{ trimmed: boolean; dims: string } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [iconCategory, setIconCategory] = useState<LogoIconCategory | 'all'>('all');
  const [iconQuery, setIconQuery] = useState('');

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    return PRESET_LOGO_ICONS.filter((icon) => {
      if (iconCategory !== 'all' && icon.category !== iconCategory) return false;
      if (q && !icon.label.toLowerCase().includes(q) && !icon.id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [iconCategory, iconQuery]);

  const selectedIcon = useMemo(
    () => PRESET_LOGO_ICONS.find((p) => p.id === style.logo.iconId) ?? PRESET_LOGO_ICONS[0],
    [style.logo.iconId]
  );

  const updateLogo = (patch: Partial<QrStyleConfig['logo']>) => {
    onStyleChange({
      ...style,
      logo: { ...style.logo, ...patch },
    });
  };

  const cropMode: LogoCropMode = style.logo.uploadCropMode ?? 'auto-center';

  const applyCropToSource = async (srcUrl: string, mode: LogoCropMode) => {
    try {
      setUploadError(null);
      const processed = await processUploadedLogoImage(srcUrl, mode);
      setUploadMeta({
        trimmed: processed.trimmedMargins,
        dims: `${processed.sourceWidth}×${processed.sourceHeight}`,
      });
      updateLogo({
        mode: 'upload',
        uploadCropMode: mode,
        uploadedDataUrl: processed.dataUrl,
      });
    } catch {
      setUploadError('Could not process that image file. Try PNG, JPG, WebP, or SVG.');
    }
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setUploadError('Image exceeds 4 MB limit. Choose a smaller file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const srcUrl = reader.result;
        setRawSourceUrl(srcUrl);
        void applyCropToSource(srcUrl, cropMode);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCropModeSwitch = (nextMode: LogoCropMode) => {
    if (rawSourceUrl) {
      void applyCropToSource(rawSourceUrl, nextMode);
    } else if (style.logo.uploadedDataUrl) {
      void applyCropToSource(style.logo.uploadedDataUrl, nextMode);
    } else {
      updateLogo({ uploadCropMode: nextMode });
    }
  };

  const recommendedEcc: ErrorCorrectionLevel =
    logoOcclusionPct > 19 ? 'H' : logoOcclusionPct > 11 ? 'Q' : 'M';

  const activeLogo =
    style.logo.mode !== 'none' &&
    (style.logo.mode !== 'upload' || style.logo.uploadedDataUrl.length > 0) &&
    (style.logo.mode !== 'monogram' || style.logo.monogramText.trim().length > 0);

  return (
    <div className="space-y-6">
      {/* 07. Visual Pattern & Finder Eyes */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F4F4F2]">
            07. Module Geometry &amp; Corner Eyes
          </h2>
          {style.moduleShape !== 'square' && printSizeMm < 12 && (
            <span className="text-xs text-[#B45309] dark:text-[#FBBF24]">
              Square modules scan best below 12 mm
            </span>
          )}
        </div>

        {/* Data Modules */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[#62635E] dark:text-[#9A9CA2]">
            Data Module Shape
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {MODULE_SHAPES.map((m) => {
              const active = style.moduleShape === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onStyleChange({ ...style, moduleShape: m.id })}
                  className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#111214] dark:border-[#F4F4F2] bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                      : 'border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] text-[#111214] dark:text-[#F4F4F2] hover:border-[#9A9CA2]'
                  }`}
                >
                  <ModuleShapeGlyph shape={m.id} />
                  <span className="whitespace-nowrap">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Corner Finder Eyes & Accent Color */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start pt-1">
          <div className="sm:col-span-7 space-y-2">
            <div className="text-xs font-medium text-[#62635E] dark:text-[#9A9CA2]">
              Corner Finder Eye Style
            </div>
            <div className="grid grid-cols-4 gap-2">
              {EYE_STYLES.map((e) => {
                const active = style.eyeStyle === e.id;
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => onStyleChange({ ...style, eyeStyle: e.id })}
                    className={`flex flex-col items-center justify-center gap-1.5 py-2 px-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#111214] dark:border-[#F4F4F2] bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                        : 'border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] text-[#111214] dark:text-[#F4F4F2] hover:border-[#9A9CA2]'
                    }`}
                  >
                    <EyeStyleGlyph eyeStyle={e.id} />
                    <span className="whitespace-nowrap">{e.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#62635E] dark:text-[#9A9CA2]">
                Corner Eye Ink
              </span>
              {style.eyeColor && (
                <button
                  type="button"
                  onClick={() => onStyleChange({ ...style, eyeColor: null })}
                  className="text-[11px] font-medium text-[#1E40AF] dark:text-[#60A5FA] hover:underline cursor-pointer"
                >
                  Match body
                </button>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11]">
              <span className="text-xs font-mono text-[#111214] dark:text-[#F4F4F2]">
                {(style.eyeColor ?? fgColor).toUpperCase()}
              </span>
              <div className="flex items-center gap-1.5">
                {EYE_ACCENT_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.label}
                    aria-label={`Set corner eye color to ${sw.label}`}
                    onClick={() => onStyleChange({ ...style, eyeColor: sw.hex })}
                    style={{ backgroundColor: sw.hex }}
                    className={`w-5 h-5 rounded-sm border cursor-pointer ${
                      style.eyeColor?.toLowerCase() === sw.hex.toLowerCase()
                        ? 'ring-2 ring-offset-1 ring-[#1E40AF] border-white'
                        : 'border-[#D8D8D4] dark:border-[#3A3E48]'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom corner eye color"
                  value={style.eyeColor ?? fgColor}
                  onChange={(e) => onStyleChange({ ...style, eyeColor: e.target.value })}
                  className="w-6 h-6 rounded-sm border border-[#D8D8D4] dark:border-[#2C2F36] cursor-pointer bg-transparent p-0"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 08. Center Logo / Monogram */}
      <div className="pt-5 border-t border-[#ECECE8] dark:border-[#24262D] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F4F4F2]">
            08. Center Logo &amp; Emblem
          </h2>
          {activeLogo ? (
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-mono tabular-nums ${
                logoEccSafe
                  ? 'text-[#15803D] dark:text-[#4ADE80]'
                  : 'text-[#B45309] dark:text-[#FBBF24]'
              }`}
            >
              {logoEccSafe ? (
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                Covers {logoOcclusionPct.toFixed(1)}% · ECC {ecc} ({eccCapacityPct}%)
              </span>
            </span>
          ) : (
            <span className="text-xs text-[#62635E] dark:text-[#9A9CA2]">
              Optional vector mark or image
            </span>
          )}
        </div>

        {/* Logo Mode Tabs */}
        <div
          className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#EFEFED] dark:bg-[#1D1F25]"
          role="tablist"
          aria-label="Center logo mode"
        >
          {LOGO_MODES.map((m) => {
            const active = style.logo.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateLogo({ mode: m.id })}
                className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#2B2E37] text-[#111214] dark:text-[#F4F4F2] shadow-xs'
                    : 'text-[#62635E] dark:text-[#9A9CA2] hover:text-[#111214] dark:hover:text-[#F4F4F2]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Monogram Controls */}
        {style.logo.mode === 'monogram' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="logo-monogram-input"
                className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1"
              >
                Initials (1–3 chars)
              </label>
              <input
                id="logo-monogram-input"
                type="text"
                maxLength={3}
                value={style.logo.monogramText}
                onChange={(e) => updateLogo({ monogramText: e.target.value })}
                placeholder="SM"
                className="w-full rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] px-3 py-2 text-sm font-bold uppercase tracking-wider text-[#111214] dark:text-[#F4F4F2] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
              />
            </div>

            <div>
              <label
                htmlFor="monogram-bg-picker"
                className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1"
              >
                Badge Fill
              </label>
              <div className="flex items-center justify-between px-3 py-1.5 rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11]">
                <span className="text-xs font-mono text-[#111214] dark:text-[#F4F4F2]">
                  {style.logo.monogramBgColor.toUpperCase()}
                </span>
                <input
                  id="monogram-bg-picker"
                  type="color"
                  value={style.logo.monogramBgColor}
                  onChange={(e) => updateLogo({ monogramBgColor: e.target.value })}
                  className="w-6 h-6 rounded-sm border border-[#D8D8D4] dark:border-[#2C2F36] cursor-pointer bg-transparent p-0"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="monogram-fg-picker"
                className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1"
              >
                Letter Ink
              </label>
              <div className="flex items-center justify-between px-3 py-1.5 rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11]">
                <span className="text-xs font-mono text-[#111214] dark:text-[#F4F4F2]">
                  {style.logo.monogramFgColor.toUpperCase()}
                </span>
                <input
                  id="monogram-fg-picker"
                  type="color"
                  value={style.logo.monogramFgColor}
                  onChange={(e) => updateLogo({ monogramFgColor: e.target.value })}
                  className="w-6 h-6 rounded-sm border border-[#D8D8D4] dark:border-[#2C2F36] cursor-pointer bg-transparent p-0"
                />
              </div>
            </div>
          </div>
        )}

        {/* Vector Icon Picker */}
        {style.logo.mode === 'icon' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-3.5 h-3.5 text-[#767872] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={iconQuery}
                  onChange={(e) => setIconQuery(e.target.value)}
                  placeholder={`Search ${PRESET_LOGO_ICONS.length} official logos (Itch.io, Steam, LinkedIn...)`}
                  aria-label="Search website logos"
                  className="w-full rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] pl-8 pr-8 py-1.5 text-xs text-[#111214] dark:text-[#F4F4F2] placeholder:text-[#8E908B] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                />
                {iconQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setIconQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[#767872] hover:text-[#111214] dark:hover:text-[#F4F4F2] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {selectedIcon.brandHex && (
                <label className="inline-flex items-center gap-1.5 text-xs text-[#4A4B47] dark:text-[#C4C6CC] cursor-pointer select-none whitespace-nowrap shrink-0">
                  <input
                    type="checkbox"
                    checked={style.logo.iconUseBrandColor !== false}
                    onChange={(e) => updateLogo({ iconUseBrandColor: e.target.checked })}
                    className="rounded border-[#D8D8D4] accent-[#111214] dark:accent-[#F4F4F2]"
                  />
                  <span
                    className="w-2.5 h-2.5 rounded-xs border border-black/15 inline-block"
                    style={{ backgroundColor: selectedIcon.brandHex }}
                    aria-hidden="true"
                  />
                  <span>Original color</span>
                  <span className="font-mono text-[11px] text-[#767872] dark:text-[#8E9098]">
                    {selectedIcon.brandHex}
                  </span>
                </label>
              )}
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap items-center gap-1">
              {LOGO_ICON_CATEGORIES.map((cat) => {
                const active = iconCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setIconCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                        : 'bg-[#F2F2EF] dark:bg-[#1D1F25] text-[#62635E] dark:text-[#9A9CA2] hover:text-[#111214] dark:hover:text-[#F4F4F2]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {filteredIcons.length === 0 ? (
              <div className="py-6 text-center rounded-lg border border-dashed border-[#D8D8D4] dark:border-[#2C2F36] text-xs text-[#62635E] dark:text-[#9A9CA2]">
                No matching website logos. Try another name or upload your own SVG/PNG.
              </div>
            ) : (
              <div className="max-h-[244px] overflow-y-auto pr-1 grid grid-cols-4 sm:grid-cols-6 gap-2">
                {filteredIcons.map((icon) => {
                  const active = style.logo.iconId === icon.id;
                  const showBrandColor =
                    style.logo.iconUseBrandColor !== false && Boolean(icon.brandHex);
                  const isBrightBrand =
                    icon.brandHex === '#FFFC00' ||
                    icon.brandHex === '#FFDD00' ||
                    icon.brandHex === '#FFD21E' ||
                    icon.brandHex === '#F5C518' ||
                    icon.brandHex === '#CCFF00' ||
                    icon.brandHex === '#00FFDA' ||
                    icon.brandHex === '#53FC19';
                  return (
                    <button
                      key={icon.id}
                      type="button"
                      title={icon.brandHex ? `${icon.label} (${icon.brandHex})` : icon.label}
                      aria-label={`Select ${icon.label} logo`}
                      onClick={() => updateLogo({ iconId: icon.id })}
                      className={`flex flex-col items-center justify-center gap-1.5 py-2 px-1.5 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1E40AF] dark:border-[#60A5FA] bg-[#EFF6FF] dark:bg-[#172554]/45 text-[#111214] dark:text-[#F4F4F2] ring-1 ring-[#1E40AF] dark:ring-[#60A5FA]'
                          : 'border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] text-[#111214] dark:text-[#F4F4F2] hover:border-[#9A9CA2]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded flex items-center justify-center shrink-0 ${
                          showBrandColor ? 'bg-white border border-black/8' : ''
                        }`}
                      >
                        {icon.kind === 'fill' ? (
                          <svg
                            className="w-4 h-4 shrink-0"
                            viewBox={icon.viewBox}
                            fill={showBrandColor ? icon.brandHex : 'currentColor'}
                            stroke={showBrandColor && isBrightBrand ? '#111214' : 'none'}
                            strokeWidth={showBrandColor && isBrightBrand ? 0.9 : 0}
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            {icon.paths.map((d, i) => (
                              <path key={i} d={d} />
                            ))}
                          </svg>
                        ) : (
                          <svg
                            className="w-4 h-4 shrink-0"
                            viewBox={icon.viewBox}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            {icon.paths.map((d, i) => (
                              <path key={i} d={d} />
                            ))}
                          </svg>
                        )}
                      </span>
                      <span className="text-[10px] font-medium truncate max-w-full">
                        {icon.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Image / SVG Upload */}
        {style.logo.mode === 'upload' && (
          <div className="space-y-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                handleFileUpload(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            {style.logo.uploadedDataUrl ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11]">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={style.logo.uploadedDataUrl}
                      alt="Uploaded QR center logo"
                      className="w-10 h-10 rounded-md object-contain border border-[#D8D8D4] dark:border-[#2C2F36] bg-white shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#111214] dark:text-[#F4F4F2] flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" aria-hidden="true" />
                        <span>
                          {uploadMeta?.trimmed
                            ? 'Margins trimmed & centered (1:1)'
                            : 'Auto-cropped & centered (1:1)'}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-[#62635E] dark:text-[#9A9CA2] truncate tabular-nums">
                        {uploadMeta ? `Source ${uploadMeta.dims} → 512×512 centered` : 'Centered 1:1 embed'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-md border border-[#D8D8D4] dark:border-[#2C2F36] text-xs font-medium text-[#111214] dark:text-[#F4F4F2] hover:bg-white dark:hover:bg-[#1D1F25] cursor-pointer whitespace-nowrap"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      aria-label="Remove uploaded logo"
                      onClick={() => {
                        setRawSourceUrl('');
                        setUploadMeta(null);
                        setUploadError(null);
                        updateLogo({ uploadedDataUrl: '' });
                      }}
                      className="p-1.5 rounded-md text-[#62635E] hover:text-[#B91C1C] dark:hover:text-[#F87171] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Auto-Crop & Centering Mode */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#62635E] dark:text-[#9A9CA2]">
                    <Crop className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Auto-crop mode:</span>
                  </span>
                  <div className="inline-flex p-0.5 rounded-md bg-[#EFEFED] dark:bg-[#1D1F25]">
                    {(
                      [
                        { id: 'auto-center', label: 'Fit All · Center' },
                        { id: 'fill-square', label: '1:1 Fill Crop' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleCropModeSwitch(opt.id)}
                        className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          cropMode === opt.id
                            ? 'bg-white dark:bg-[#2B2E37] text-[#111214] dark:text-[#F4F4F2] shadow-xs'
                            : 'text-[#62635E] dark:text-[#9A9CA2] hover:text-[#111214] dark:hover:text-[#F4F4F2]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-5 px-4 rounded-lg border border-dashed border-[#BDBDB7] dark:border-[#3A3E48] bg-[#FAF9F6] dark:bg-[#0D0E11] hover:border-[#1E40AF] transition-colors flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#62635E] dark:text-[#9A9CA2]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#111214] dark:text-[#F4F4F2]">
                  Choose SVG, PNG, or JPG logo
                </span>
                <span className="text-[11px] text-[#62635E] dark:text-[#9A9CA2]">
                  Automatically trims margins, crops to 1:1, and centers inside the QR
                </span>
              </button>
            )}

            {uploadError && (
              <p className="text-xs text-[#B91C1C] dark:text-[#F87171]">{uploadError}</p>
            )}
          </div>
        )}

        {/* Shared Logo Sizing, Padding, and Frame Controls */}
        {style.logo.mode !== 'none' && (
          <div className="space-y-4 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="logo-size-slider" className="font-medium text-[#62635E] dark:text-[#9A9CA2]">
                    Logo Footprint
                  </label>
                  <span className="font-mono text-[#111214] dark:text-[#F4F4F2] tabular-nums">
                    {style.logo.sizePct}%
                  </span>
                </div>
                <input
                  id="logo-size-slider"
                  type="range"
                  min={14}
                  max={28}
                  step={1}
                  value={style.logo.sizePct}
                  onChange={(e) => updateLogo({ sizePct: parseInt(e.target.value, 10) })}
                  className="w-full studio-range"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="logo-pad-slider" className="font-medium text-[#62635E] dark:text-[#9A9CA2]">
                    Module Clearance
                  </label>
                  <span className="font-mono text-[#111214] dark:text-[#F4F4F2] tabular-nums">
                    {style.logo.paddingModules.toFixed(1)} mod
                  </span>
                </div>
                <input
                  id="logo-pad-slider"
                  type="range"
                  min={0}
                  max={1.4}
                  step={0.2}
                  value={style.logo.paddingModules}
                  onChange={(e) => updateLogo({ paddingModules: parseFloat(e.target.value) })}
                  className="w-full studio-range"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mr-1">
                  Cutout shape:
                </span>
                {FRAME_SHAPES.map((fs) => (
                  <button
                    key={fs.id}
                    type="button"
                    onClick={() => updateLogo({ frameShape: fs.id })}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      style.logo.frameShape === fs.id
                        ? 'border-[#111214] dark:border-[#F4F4F2] bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                        : 'border-[#D8D8D4] dark:border-[#2C2F36] text-[#555752] dark:text-[#A4A7AE]'
                    }`}
                  >
                    {fs.label}
                  </button>
                ))}
              </div>

              {style.logo.mode !== 'monogram' && (
                <label className="inline-flex items-center gap-1.5 text-xs text-[#4A4B47] dark:text-[#C4C6CC] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={style.logo.showBorder}
                    onChange={(e) => updateLogo({ showBorder: e.target.checked })}
                    className="rounded border-[#D8D8D4] accent-[#111214] dark:accent-[#F4F4F2]"
                  />
                  <span>Draw frame border</span>
                </label>
              )}
            </div>
          </div>
        )}

        {/* Logo Print Safety Guardrails */}
        {activeLogo && !logoEccSafe && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-[#FFFBEB] dark:bg-[#451A03]/40 border border-[#FDE68A] dark:border-[#78350F]">
            <div className="flex items-start gap-2 text-xs text-[#9A5B13] dark:text-[#FBBF24]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-semibold">Error correction too low for logo cutout.</span>{' '}
                Your logo removes ~{logoOcclusionPct.toFixed(1)}% of data modules while ECC {ecc} only recovers {eccCapacityPct}%.
              </div>
            </div>
            <button
              type="button"
              onClick={() => onBoostEcc(recommendedEcc)}
              className="px-3 py-1.5 rounded-md bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
            >
              Switch to ECC {recommendedEcc} ({recommendedEcc === 'M' ? '15%' : recommendedEcc === 'Q' ? '25%' : '30%'})
            </button>
          </div>
        )}

        {activeLogo && logoEccSafe && printSizeMm < 14 && (
          <p className="text-xs text-[#62635E] dark:text-[#9A9CA2]">
            Note: Center logos on prints under 14 mm reduce camera margin—test scan your printed Proof Sheet before final export.
          </p>
        )}
      </div>
    </div>
  );
};
