import React, { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Copy,
  Download,
  Grid,
  Ruler,
  ScanLine,
  ShieldAlert,
  X,
} from 'lucide-react';
import { QrErrorResult, QrRenderConfig, QrResult, ReadabilityGrade } from '../lib/qrEngine';

export type PngResolutionMode = '300dpi' | '600dpi' | '1200px';
type ContextTemplate = 'cv' | 'card' | 'tag';

interface InspectionStageProps {
  mode: 'inspector' | 'context';
  onModeChange: (mode: 'inspector' | 'context') => void;
  config: QrRenderConfig;
  result: QrResult | QrErrorResult;
  pxPerMm: number;
  isCalibrated: boolean;
  onOpenCalibration: () => void;
  onDownloadSvg: () => void;
  onDownloadPng: (res: PngResolutionMode) => void;
  onCopySvg: () => void;
  onSavePreset: () => void;
  fileName: string;
  defaultFileStem: string;
  onFileNameChange: (name: string) => void;
}

function getGradeStyles(grade: ReadabilityGrade) {
  switch (grade) {
    case 'optimal':
      return {
        text: 'text-[#15803D] dark:text-[#4ADE80]',
        bg: 'bg-[#F0FDF4] dark:bg-[#052E16]/40 border-[#BBF7D0] dark:border-[#14532D]',
        Icon: CheckCircle2,
      };
    case 'safe':
      return {
        text: 'text-[#1E40AF] dark:text-[#60A5FA]',
        bg: 'bg-[#EFF6FF] dark:bg-[#172554]/40 border-[#BFDBFE] dark:border-[#1E3A8A]',
        Icon: ScanLine,
      };
    case 'precision':
      return {
        text: 'text-[#B45309] dark:text-[#FBBF24]',
        bg: 'bg-[#FFFBEB] dark:bg-[#451A03]/40 border-[#FDE68A] dark:border-[#78350F]',
        Icon: AlertTriangle,
      };
    case 'critical':
      return {
        text: 'text-[#B91C1C] dark:text-[#F87171]',
        bg: 'bg-[#FEF2F2] dark:bg-[#450A0A]/40 border-[#FECACA] dark:border-[#7F1D1D]',
        Icon: ShieldAlert,
      };
  }
}

export const InspectionStage: React.FC<InspectionStageProps> = ({
  mode,
  onModeChange,
  config,
  result,
  pxPerMm,
  isCalibrated,
  onOpenCalibration,
  onDownloadSvg,
  onDownloadPng,
  onCopySvg,
  onSavePreset,
  fileName,
  defaultFileStem,
  onFileNameChange,
}) => {
  const [showGrid, setShowGrid] = useState(false);
  const [showQuietGuide, setShowQuietGuide] = useState(true);
  const [pngRes, setPngRes] = useState<PngResolutionMode>('600dpi');
  const [contextTemplate, setContextTemplate] = useState<ContextTemplate>('cv');
  const [cvName, setCvName] = useState('Sofia Monteiro');
  const [cvRole, setCvRole] = useState('Exhibition & Portfolio');

  const displayCaption = config.payload.trim().replace(/^https?:\/\//i, '') || 'your-link.com';

  const getPngPixelCount = (res: PngResolutionMode) => {
    if (res === '1200px') return 1200;
    const dpi = res === '300dpi' ? 300 : 600;
    return Math.max(256, Math.round((config.printSizeMm / 25.4) * dpi));
  };

  return (
    <div className="bg-white dark:bg-[#14161B] rounded-xl border border-[#E3E3DF] dark:border-[#24262D] p-5 sm:p-6 space-y-5">
      {/* Stage Switcher + Unboxed Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECECE8] dark:border-[#24262D]">
        <div className="inline-flex p-1 rounded-lg bg-[#EFEFED] dark:bg-[#1D1F25]" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'inspector'}
            onClick={() => onModeChange('inspector')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'inspector'
                ? 'bg-white dark:bg-[#2B2E37] text-[#111214] dark:text-[#F4F4F2] shadow-xs'
                : 'text-[#62635E] dark:text-[#9A9CA2] hover:text-[#111214] dark:hover:text-[#F4F4F2]'
            }`}
          >
            Optical Inspector
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'context'}
            onClick={() => onModeChange('context')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'context'
                ? 'bg-white dark:bg-[#2B2E37] text-[#111214] dark:text-[#F4F4F2] shadow-xs'
                : 'text-[#62635E] dark:text-[#9A9CA2] hover:text-[#111214] dark:hover:text-[#F4F4F2]'
            }`}
          >
            1:1 Paper Context
          </button>
        </div>

        {result.ok && (
          <div className="text-xs font-mono text-[#62635E] dark:text-[#9A9CA2] tabular-nums">
            V{result.metrics.version} · {result.metrics.moduleCount}×{result.metrics.moduleCount} ·{' '}
            {result.metrics.modulePitchMm.toFixed(2)} mm/mod
          </div>
        )}
      </div>

      {/* Main Visual Area */}
      {!result.ok ? (
        <div className="py-16 px-4 text-center rounded-lg border border-dashed border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11]">
          <p className="text-sm font-medium text-[#62635E] dark:text-[#9A9CA2]">{result.error}</p>
        </div>
      ) : mode === 'inspector' ? (
        <div className="space-y-4">
          {/* Optical Overlay Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowGrid((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showGrid
                    ? 'border-[#111214] dark:border-[#F4F4F2] bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                    : 'border-[#D8D8D4] dark:border-[#2C2F36] text-[#555752] dark:text-[#A4A7AE] hover:border-[#9A9CA2]'
                }`}
              >
                <Grid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Module Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setShowQuietGuide((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showQuietGuide
                    ? 'border-[#111214] dark:border-[#F4F4F2] bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                    : 'border-[#D8D8D4] dark:border-[#2C2F36] text-[#555752] dark:text-[#A4A7AE] hover:border-[#9A9CA2]'
                }`}
              >
                <ScanLine className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Quiet Zone Frame</span>
              </button>
            </div>
            <span className="text-xs font-mono text-[#62635E] dark:text-[#9A9CA2] tabular-nums">
              {config.printSizeMm} × {config.printSizeMm} mm
            </span>
          </div>

          {/* Magnified Stage */}
          <div className="relative mx-auto w-full max-w-[290px] aspect-square rounded-lg border border-[#E3E3DF] dark:border-[#2C2F36] bg-[radial-gradient(#D8D8D4_1px,transparent_1px)] dark:bg-[radial-gradient(#262932_1px,transparent_1px)] [background-size:12px_12px] p-5 flex items-center justify-center">
            <div className="relative w-full h-full qr-crisp">
              <div
                className="w-full h-full"
                dangerouslySetInnerHTML={{ __html: result.svgMarkup }}
              />

              {/* Module Grid + Quiet Zone SVG Overlay */}
              {(showGrid || (showQuietGuide && config.quietZone > 0)) && (
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox={`0 0 ${result.metrics.totalUnits} ${result.metrics.totalUnits}`}
                >
                  {showGrid &&
                    Array.from({ length: result.metrics.totalUnits - 1 }).map((_, idx) => {
                      const pos = idx + 1;
                      return (
                        <g key={pos}>
                          <line
                            x1={pos}
                            y1={0}
                            x2={pos}
                            y2={result.metrics.totalUnits}
                            stroke="#2563EB"
                            strokeOpacity={0.22}
                            strokeWidth={0.05}
                          />
                          <line
                            x1={0}
                            y1={pos}
                            x2={result.metrics.totalUnits}
                            y2={pos}
                            stroke="#2563EB"
                            strokeOpacity={0.22}
                            strokeWidth={0.05}
                          />
                        </g>
                      );
                    })}
                  {showQuietGuide && config.quietZone > 0 && (
                    <rect
                      x={config.quietZone}
                      y={config.quietZone}
                      width={result.metrics.moduleCount}
                      height={result.metrics.moduleCount}
                      fill="none"
                      stroke="#DC2626"
                      strokeOpacity={0.65}
                      strokeWidth={0.12}
                      strokeDasharray="0.45 0.35"
                    />
                  )}
                </svg>
              )}
            </div>
          </div>

          {/* Readability & Print Telemetry Strip */}
          {(() => {
            const grade = getGradeStyles(result.metrics.readability);
            const StatusIcon = grade.Icon;
            return (
              <div className={`rounded-lg border p-3.5 space-y-2 ${grade.bg}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className={`flex items-center gap-2 text-xs font-semibold ${grade.text}`}>
                    <StatusIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{result.metrics.readabilityLabel}</span>
                  </div>
                  <span className="text-xs font-mono text-[#4A4B47] dark:text-[#C4C6CC] tabular-nums">
                    Min {result.metrics.minPrinterDpi} DPI
                  </span>
                </div>
                <p className="text-xs text-[#4A4B47] dark:text-[#C4C6CC] leading-relaxed">
                  {result.metrics.readabilityDetail}
                </p>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/10 dark:border-white/10 text-[11px] font-mono text-[#4A4B47] dark:text-[#C4C6CC] tabular-nums">
                  <div>
                    <div className="text-[#767872] dark:text-[#8E9098]">Pitch</div>
                    <div className="font-semibold text-[#111214] dark:text-[#F4F4F2]">
                      {result.metrics.modulePitchMm.toFixed(2)} mm
                    </div>
                  </div>
                  <div>
                    <div className="text-[#767872] dark:text-[#8E9098]">300 DPI</div>
                    <div className="font-semibold text-[#111214] dark:text-[#F4F4F2]">
                      {result.metrics.dotsPerModuleAt300Dpi.toFixed(1)} dots/mod
                    </div>
                  </div>
                  <div>
                    <div className="text-[#767872] dark:text-[#8E9098]">600 DPI</div>
                    <div className="font-semibold text-[#111214] dark:text-[#F4F4F2]">
                      {result.metrics.dotsPerModuleAt600Dpi.toFixed(1)} dots/mod
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {!result.metrics.logoEccSafe && (
            <div className="rounded-lg border border-[#FDE68A] dark:border-[#78350F] bg-[#FFFBEB] dark:bg-[#451A03]/40 px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#9A5B13] dark:text-[#FBBF24]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Center logo covers ~{result.metrics.logoOcclusionPct.toFixed(1)}% of data modules while ECC {config.ecc} recovers {result.metrics.eccCapacityPct}%. Boost Error Correction in section 08 before printing.
              </span>
            </div>
          )}
        </div>
      ) : (
        /* 1:1 Paper Context Mode */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'cv', label: 'CV Header' },
                  { id: 'card', label: 'Business Card' },
                  { id: 'tag', label: 'Wall Tag' },
                ] as const
              ).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setContextTemplate(tpl.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    contextTemplate === tpl.id
                      ? 'border-[#111214] dark:border-[#F4F4F2] bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                      : 'border-[#D8D8D4] dark:border-[#2C2F36] text-[#555752] dark:text-[#A4A7AE]'
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onOpenCalibration}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E40AF] dark:text-[#60A5FA] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isCalibrated ? 'Calibrated 1:1' : 'Calibrate Screen Ruler'}</span>
            </button>
          </div>

          {/* Paper Mockup Surface (Always crisp light paper) */}
          <div className="rounded-lg border border-[#E3E3DF] dark:border-[#2C2F36] bg-[#FAF9F6] p-5 text-[#111214]">
            {contextTemplate === 'cv' && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E3E3DF]">
                  <div className="min-w-0 space-y-1 flex-1">
                    <input
                      type="text"
                      value={cvName}
                      onChange={(e) => setCvName(e.target.value)}
                      aria-label="CV mockup name"
                      className="w-full bg-transparent text-base font-bold tracking-tight text-[#111214] focus:outline-none focus:bg-white px-1 -mx-1 rounded"
                    />
                    <input
                      type="text"
                      value={cvRole}
                      onChange={(e) => setCvRole(e.target.value)}
                      aria-label="CV mockup subtitle"
                      className="w-full bg-transparent text-xs text-[#62635E] focus:outline-none focus:bg-white px-1 -mx-1 rounded"
                    />
                    <div className="text-[11px] font-mono text-[#4A4B47] truncate pt-0.5">
                      {displayCaption}
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div
                      style={{
                        width: `${config.printSizeMm * pxPerMm}px`,
                        height: `${config.printSizeMm * pxPerMm}px`,
                      }}
                      className="qr-crisp shrink-0"
                      dangerouslySetInnerHTML={{ __html: result.svgMarkup }}
                    />
                    <span className="text-[10px] font-mono text-[#62635E] tabular-nums">
                      {config.printSizeMm} mm
                    </span>
                  </div>
                </div>

                {/* Multi-Size Physical Strip */}
                <div>
                  <div className="text-[11px] font-medium text-[#62635E] mb-2.5">
                    Physical size comparison ({isCalibrated ? 'Calibrated' : 'Standard 96 DPI'})
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    {[10, 12, 15, 18].map((mm) => (
                      <div key={mm} className="flex flex-col items-center gap-1">
                        <div
                          style={{
                            width: `${mm * pxPerMm}px`,
                            height: `${mm * pxPerMm}px`,
                          }}
                          className={`qr-crisp border ${
                            Math.abs(mm - config.printSizeMm) < 0.6
                              ? 'border-[#1E40AF]'
                              : 'border-[#E3E3DF]'
                          }`}
                          dangerouslySetInnerHTML={{ __html: result.svgMarkup }}
                        />
                        <span className="text-[10px] font-mono text-[#62635E] tabular-nums">
                          {mm} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {contextTemplate === 'card' && (
              <div className="flex flex-col items-center py-3">
                <div
                  style={{
                    width: `${Math.min(280, 85 * pxPerMm)}px`,
                    minHeight: `${Math.min(182, 55 * pxPerMm)}px`,
                  }}
                  className="bg-white border border-[#D8D8D4] shadow-xs p-4 flex flex-col justify-between"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#111214] truncate">{cvName}</div>
                      <div className="text-[11px] text-[#62635E] truncate">{cvRole}</div>
                    </div>
                    <div
                      style={{
                        width: `${config.printSizeMm * pxPerMm}px`,
                        height: `${config.printSizeMm * pxPerMm}px`,
                      }}
                      className="qr-crisp shrink-0"
                      dangerouslySetInnerHTML={{ __html: result.svgMarkup }}
                    />
                  </div>
                  <div className="text-[10px] font-mono text-[#62635E] truncate">
                    {displayCaption} · {config.printSizeMm} mm QR on 85×55 mm card
                  </div>
                </div>
              </div>
            )}

            {contextTemplate === 'tag' && (
              <div className="flex flex-col items-center py-4">
                <div className="bg-white border border-[#D8D8D4] shadow-xs px-4 py-3 flex items-center gap-3.5 max-w-[280px]">
                  <div
                    style={{
                      width: `${config.printSizeMm * pxPerMm}px`,
                      height: `${config.printSizeMm * pxPerMm}px`,
                    }}
                    className="qr-crisp shrink-0"
                    dangerouslySetInnerHTML={{ __html: result.svgMarkup }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111214] truncate">{cvName}</div>
                    <div className="text-[11px] text-[#62635E]">Scan for catalog &amp; notes</div>
                    <div className="text-[10px] font-mono text-[#62635E] truncate mt-0.5">
                      {displayCaption}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Export Controls */}
      <div className="pt-4 border-t border-[#ECECE8] dark:border-[#24262D] space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="export-filename-input"
              className="text-xs font-medium text-[#62635E] dark:text-[#9A9CA2]"
            >
              Export filename
            </label>
            <span className="text-[11px] font-mono text-[#767872] dark:text-[#8E9098]">
              .svg / .png added automatically
            </span>
          </div>
          <div className="relative flex items-center">
            <input
              id="export-filename-input"
              type="text"
              value={fileName}
              onChange={(e) => onFileNameChange(e.target.value)}
              placeholder={defaultFileStem}
              spellCheck={false}
              autoComplete="off"
              className="w-full rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] px-3 py-2 pr-8 text-xs font-mono text-[#111214] dark:text-[#F4F4F2] placeholder:text-[#8E908B] focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent"
            />
            {fileName.length > 0 && (
              <button
                type="button"
                aria-label="Reset filename to automatic"
                onClick={() => onFileNameChange('')}
                className="absolute right-2 p-1 rounded text-[#767872] hover:text-[#111214] dark:hover:text-[#F4F4F2] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!result.ok}
            onClick={onDownloadSvg}
            className="w-full py-2.5 px-4 rounded-lg bg-[#111214] hover:bg-[#27292E] dark:bg-[#F4F4F2] dark:hover:bg-[#E2E2DE] text-white dark:text-[#111214] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Vector SVG ({config.printSizeMm} mm)</span>
          </button>

          <div className="flex items-stretch gap-1.5">
            <button
              type="button"
              disabled={!result.ok}
              onClick={() => onDownloadPng(pngRes)}
              className="flex-1 py-2.5 px-3 rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-white dark:bg-[#1A1C23] hover:bg-[#F6F6F4] dark:hover:bg-[#22252E] text-[#111214] dark:text-[#F4F4F2] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PNG ({getPngPixelCount(pngRes)}px)</span>
            </button>
            <select
              aria-label="PNG resolution"
              value={pngRes}
              onChange={(e) => setPngRes(e.target.value as PngResolutionMode)}
              className="px-2 rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] text-xs font-mono text-[#111214] dark:text-[#F4F4F2] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
            >
              <option value="300dpi">300 DPI</option>
              <option value="600dpi">600 DPI</option>
              <option value="1200px">1200 px</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!result.ok}
            onClick={onCopySvg}
            className="py-2 px-3 rounded-lg text-xs font-medium text-[#4A4B47] dark:text-[#C4C6CC] hover:bg-[#F2F2EF] dark:hover:bg-[#1D1F25] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Copy SVG Code</span>
          </button>
          <button
            type="button"
            disabled={!result.ok}
            onClick={onSavePreset}
            className="py-2 px-3 rounded-lg text-xs font-medium text-[#4A4B47] dark:text-[#C4C6CC] hover:bg-[#F2F2EF] dark:hover:bg-[#1D1F25] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Snapshot</span>
          </button>
        </div>
      </div>
    </div>
  );
};
