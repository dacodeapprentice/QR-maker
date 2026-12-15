import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { ErrorCorrectionLevel } from '../lib/qrEngine';

interface PrintControlsProps {
  printSizeMm: number;
  onPrintSizeChange: (mm: number) => void;
  ecc: ErrorCorrectionLevel;
  onEccChange: (ecc: ErrorCorrectionLevel) => void;
  quietZone: number;
  onQuietZoneChange: (modules: number) => void;
  inkTrimPct: number;
  onInkTrimChange: (pct: number) => void;
  fgColor: string;
  onFgColorChange: (hex: string) => void;
  bgColor: string;
  onBgColorChange: (hex: string) => void;
  transparentBg: boolean;
  onTransparentBgChange: (transparent: boolean) => void;
  contrastRatio: number;
  modulePitchMm: number;
}

const ECC_OPTIONS: Array<{ value: ErrorCorrectionLevel; label: string; hint: string }> = [
  { value: 'L', label: 'L · 7%', hint: 'Largest squares' },
  { value: 'M', label: 'M · 15%', hint: 'Balanced' },
  { value: 'Q', label: 'Q · 25%', hint: 'High recovery' },
  { value: 'H', label: 'H · 30%', hint: 'Densest grid' },
];

const INK_SWATCHES = [
  { label: 'Pure Black', hex: '#000000' },
  { label: 'Rich Charcoal', hex: '#18181B' },
  { label: 'Archival Navy', hex: '#0F2547' },
  { label: 'Forest Ink', hex: '#0D3324' },
];

export const PrintControls: React.FC<PrintControlsProps> = ({
  printSizeMm,
  onPrintSizeChange,
  ecc,
  onEccChange,
  quietZone,
  onQuietZoneChange,
  inkTrimPct,
  onInkTrimChange,
  fgColor,
  onFgColorChange,
  bgColor,
  onBgColorChange,
  transparentBg,
  onTransparentBgChange,
  contrastRatio,
  modulePitchMm,
}) => {
  const quietZoneMm = (quietZone * modulePitchMm).toFixed(2);
  const lowContrast = contrastRatio < 7;

  return (
    <div className="space-y-6">
      {/* Physical Size */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="print-size-slider" className="text-sm font-semibold text-[#111214] dark:text-[#F4F4F2]">
            02. Target Print Size
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={6}
              max={60}
              step={0.5}
              value={printSizeMm}
              aria-label="Target print size in millimeters"
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!Number.isNaN(v)) {
                  onPrintSizeChange(Math.max(6, Math.min(60, v)));
                }
              }}
              className="w-18 text-right font-mono text-xs px-2 py-1 rounded-md border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
            />
            <span className="text-xs font-mono text-[#62635E] dark:text-[#9A9CA2]">
              mm ({(printSizeMm / 10).toFixed(2)} cm)
            </span>
          </div>
        </div>

        <input
          id="print-size-slider"
          type="range"
          min={6}
          max={40}
          step={0.5}
          value={Math.min(40, printSizeMm)}
          onChange={(e) => onPrintSizeChange(parseFloat(e.target.value))}
          className="w-full studio-range"
        />

        <div className="flex justify-between text-[11px] font-mono text-[#767872] dark:text-[#8E9098] tabular-nums">
          <span>6 mm</span>
          <span>10 mm</span>
          <span>12 mm (CV)</span>
          <span>15 mm</span>
          <span>25 mm</span>
          <span>40 mm</span>
        </div>
      </div>

      {/* Error Correction */}
      <div className="pt-5 border-t border-[#ECECE8] dark:border-[#24262D] space-y-2.5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-semibold text-[#111214] dark:text-[#F4F4F2]">
            03. Error Correction Level
          </span>
          <span className="text-xs text-[#62635E] dark:text-[#9A9CA2]">
            L is recommended for flat paper
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ECC_OPTIONS.map((opt) => {
            const active = ecc === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onEccChange(opt.value)}
                className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#111214] dark:border-[#F4F4F2] bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                    : 'border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] text-[#111214] dark:text-[#F4F4F2] hover:border-[#9A9CA2]'
                }`}
              >
                <div className="text-xs font-mono font-semibold whitespace-nowrap">{opt.label}</div>
                <div
                  className={`text-[11px] mt-0.5 whitespace-nowrap ${
                    active ? 'text-[#D4D4D0] dark:text-[#4A4B47]' : 'text-[#62635E] dark:text-[#9A9CA2]'
                  }`}
                >
                  {opt.hint}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiet Zone & Ink-Bleed Compensation */}
      <div className="pt-5 border-t border-[#ECECE8] dark:border-[#24262D] grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Quiet Zone */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="quiet-zone-slider" className="text-sm font-semibold text-[#111214] dark:text-[#F4F4F2]">
              04. Quiet Zone
            </label>
            <span className="text-xs font-mono text-[#62635E] dark:text-[#9A9CA2] tabular-nums">
              {quietZone} mod ({quietZoneMm} mm)
            </span>
          </div>
          <input
            id="quiet-zone-slider"
            type="range"
            min={0}
            max={4}
            step={1}
            value={quietZone}
            onChange={(e) => onQuietZoneChange(parseInt(e.target.value, 10))}
            className="w-full studio-range"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#767872] dark:text-[#8E9098]">
            <span>0 (Paper margin)</span>
            <span>1</span>
            <span>2</span>
            <span>3</span>
            <span>4 (ISO)</span>
          </div>
        </div>

        {/* Ink-Bleed Compensation */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="ink-trim-slider" className="text-sm font-semibold text-[#111214] dark:text-[#F4F4F2]">
              05. Ink-Bleed Trim (BWR)
            </label>
            <span className="text-xs font-mono text-[#62635E] dark:text-[#9A9CA2] tabular-nums">
              {inkTrimPct === 0 ? '0% (Exact)' : `−${inkTrimPct}% edge`}
            </span>
          </div>
          <input
            id="ink-trim-slider"
            type="range"
            min={0}
            max={20}
            step={2}
            value={inkTrimPct}
            onChange={(e) => onInkTrimChange(parseInt(e.target.value, 10))}
            className="w-full studio-range"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#767872] dark:text-[#8E9098]">
            <span>0% Coated</span>
            <span>8% Laser</span>
            <span>14% Inkjet</span>
            <span>20% Heavy</span>
          </div>
        </div>
      </div>

      {/* Color & Contrast */}
      <div className="pt-5 border-t border-[#ECECE8] dark:border-[#24262D] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-[#111214] dark:text-[#F4F4F2]">
            06. Ink &amp; Paper Contrast
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-mono tabular-nums ${
              lowContrast
                ? 'text-[#B45309] dark:text-[#FBBF24]'
                : 'text-[#15803D] dark:text-[#4ADE80]'
            }`}
          >
            {lowContrast ? (
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {contrastRatio.toFixed(1)}:1 {lowContrast ? '· Increase contrast (7:1+ recommended)' : '· Print-safe contrast'}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Foreground */}
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11]">
            <div className="min-w-0">
              <label htmlFor="fg-ink-picker" className="block text-xs font-medium text-[#111214] dark:text-[#F4F4F2]">
                Foreground Ink
              </label>
              <span className="text-xs font-mono text-[#62635E] dark:text-[#9A9CA2]">
                {fgColor.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {INK_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  aria-label={`Select ${sw.label}`}
                  onClick={() => onFgColorChange(sw.hex)}
                  style={{ backgroundColor: sw.hex }}
                  className={`w-5 h-5 rounded-sm border cursor-pointer ${
                    fgColor.toLowerCase() === sw.hex.toLowerCase()
                      ? 'ring-2 ring-offset-1 ring-[#1E40AF] border-white'
                      : 'border-[#D8D8D4] dark:border-[#3A3E48]'
                  }`}
                />
              ))}
              <input
                id="fg-ink-picker"
                type="color"
                value={fgColor}
                onChange={(e) => onFgColorChange(e.target.value)}
                className="w-7 h-7 rounded-sm border border-[#D8D8D4] dark:border-[#2C2F36] cursor-pointer bg-transparent p-0"
              />
            </div>
          </div>

          {/* Background */}
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11]">
            <div className="min-w-0">
              <label htmlFor="bg-paper-picker" className="block text-xs font-medium text-[#111214] dark:text-[#F4F4F2]">
                Paper / Background
              </label>
              <span className="text-xs font-mono text-[#62635E] dark:text-[#9A9CA2]">
                {transparentBg ? 'Transparent' : bgColor.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <label className="inline-flex items-center gap-1.5 text-xs text-[#4A4B47] dark:text-[#C4C6CC] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={transparentBg}
                  onChange={(e) => onTransparentBgChange(e.target.checked)}
                  className="rounded border-[#D8D8D4] accent-[#111214] dark:accent-[#F4F4F2]"
                />
                <span>Clear</span>
              </label>
              <input
                id="bg-paper-picker"
                type="color"
                value={bgColor}
                disabled={transparentBg}
                onChange={(e) => onBgColorChange(e.target.value)}
                className={`w-7 h-7 rounded-sm border border-[#D8D8D4] dark:border-[#2C2F36] cursor-pointer bg-transparent p-0 ${
                  transparentBg ? 'opacity-35 cursor-not-allowed' : ''
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
