import React from 'react';
import { RotateCcw, X } from 'lucide-react';

interface CalibrationModalProps {
  open: boolean;
  onClose: () => void;
  pxPerMm: number;
  onPxPerMmChange: (val: number) => void;
  onReset: () => void;
}

const CREDIT_CARD_WIDTH_MM = 85.6;

export const CalibrationModal: React.FC<CalibrationModalProps> = ({
  open,
  onClose,
  pxPerMm,
  onPxPerMmChange,
  onReset,
}) => {
  if (!open) return null;

  const cardWidthPx = CREDIT_CARD_WIDTH_MM * pxPerMm;
  const ppi = Math.round(pxPerMm * 25.4);

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E3E3DF] dark:border-[#2C2F36] bg-white dark:bg-[#14161B] p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="cal-title" className="text-base font-bold text-[#111214] dark:text-[#F4F4F2]">
              1:1 Physical Screen Calibration
            </h2>
            <p className="text-xs text-[#62635E] dark:text-[#9A9CA2] mt-1">
              Hold a standard credit/ID card (85.6 mm wide) or metric ruler against your screen and adjust until the guide matches physically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calibration"
            className="p-1.5 rounded-lg text-[#62635E] hover:text-[#111214] dark:hover:text-[#F4F4F2] hover:bg-[#F2F2EF] dark:hover:bg-[#1D1F25] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-4 flex flex-col items-center justify-center bg-[#FAF9F6] dark:bg-[#0D0E11] rounded-lg border border-[#E3E3DF] dark:border-[#24262D] overflow-x-auto">
          <div
            style={{ width: `${cardWidthPx}px`, height: `${53.98 * pxPerMm}px` }}
            className="rounded-lg border-2 border-[#1E40AF] bg-[#EFF6FF] dark:bg-[#172554]/50 flex flex-col items-center justify-center text-center px-3 shrink-0 transition-[width,height] duration-75"
          >
            <div className="text-xs font-semibold text-[#1E40AF] dark:text-[#93C5FD]">
              ISO/IEC 7810 ID-1 Card
            </div>
            <div className="text-xs font-mono text-[#1E40AF] dark:text-[#BFDBFE] tabular-nums mt-0.5">
              85.6 mm × 53.98 mm
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="cal-slider" className="font-medium text-[#111214] dark:text-[#F4F4F2]">
              Screen Density Scale
            </label>
            <span className="font-mono text-[#62635E] dark:text-[#9A9CA2] tabular-nums">
              {pxPerMm.toFixed(2)} px/mm ({ppi} PPI)
            </span>
          </div>
          <input
            id="cal-slider"
            type="range"
            min={2.6}
            max={6.2}
            step={0.02}
            value={pxPerMm}
            onChange={(e) => onPxPerMmChange(parseFloat(e.target.value))}
            className="w-full studio-range"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#ECECE8] dark:border-[#24262D]">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#62635E] hover:text-[#111214] dark:text-[#9A9CA2] dark:hover:text-[#F4F4F2] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset (96 DPI)</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214] text-xs font-semibold cursor-pointer"
          >
            Save &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
