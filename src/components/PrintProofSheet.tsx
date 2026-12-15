import React from 'react';
import { Download, Printer } from 'lucide-react';
import { createSvgString, QrRenderConfig, QrResult } from '../lib/qrEngine';

interface PrintProofSheetProps {
  config: QrRenderConfig;
  result: QrResult;
  onDownloadProofSvg: (svgContent: string) => void;
}

const TEST_SIZES_MM = [9, 11, 13, 16];
const TEST_TRIMS_PCT = [0, 8, 14];

export const PrintProofSheet: React.FC<PrintProofSheetProps> = ({
  config,
  result,
  onDownloadProofSvg,
}) => {
  const buildFullProofSvg = () => {
    // A4 safe print width ~180mm x 210mm SVG sheet
    const colWidth = 42;
    const rowHeight = 42;
    const startX = 10;
    const startY = 34;

    const cells: string[] = [];
    TEST_TRIMS_PCT.forEach((trim, rIdx) => {
      TEST_SIZES_MM.forEach((sizeMm, cIdx) => {
        const x = startX + cIdx * colWidth;
        const y = startY + rIdx * rowHeight;
        const pitch = (sizeMm / result.metrics.totalUnits).toFixed(2);
        const qrSvg = createSvgString(
          result.matrix,
          { ...config, inkTrimPct: trim, printSizeMm: sizeMm },
          true
        );
        // Strip outer <svg ...> and embed as nested svg positioned in mm
        const inner = qrSvg
          .replace(/^<svg[^>]*>/, '')
          .replace(/<\/svg>$/, '');
        cells.push(
          `<svg x="${x}" y="${y}" width="${sizeMm}" height="${sizeMm}" viewBox="0 0 ${result.metrics.totalUnits} ${result.metrics.totalUnits}">${inner}</svg>`
        );
        cells.push(
          `<text x="${x}" y="${y + sizeMm + 4.5}" font-family="monospace" font-size="2.6" fill="#333333">${sizeMm}mm · BWR -${trim}% · ${pitch}mm/mod</text>`
        );
      });
    });

    const rulerY = startY + TEST_TRIMS_PCT.length * rowHeight + 8;
    const ticks: string[] = [];
    for (let mm = 0; mm <= 50; mm += 5) {
      const h = mm % 10 === 0 ? 4 : 2.2;
      ticks.push(`<line x1="${startX + mm}" y1="${rulerY}" x2="${startX + mm}" y2="${rulerY + h}" stroke="#000" stroke-width="0.25"/>`);
      if (mm % 10 === 0) {
        ticks.push(`<text x="${startX + mm}" y="${rulerY + 7.5}" font-family="monospace" font-size="2.5" text-anchor="middle" fill="#000">${mm}</text>`);
      }
    }

    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="185mm" height="185mm" viewBox="0 0 185 185">`,
      `<rect width="185" height="185" fill="#FFFFFF"/>`,
      `<text x="10" y="14" font-family="sans-serif" font-size="5" font-weight="bold" fill="#111111">MicroPrint QR — Paper &amp; Ink Calibration Sheet</text>`,
      `<text x="10" y="20" font-family="monospace" font-size="2.8" fill="#555555">Payload: ${config.payload.slice(0, 64).replace(/&/g, '&amp;').replace(/</g, '&lt;')} | ECC: ${config.ecc} | V${result.metrics.version} (${result.metrics.moduleCount}x${result.metrics.moduleCount})</text>`,
      `<text x="10" y="25" font-family="sans-serif" font-size="2.8" fill="#555555">Print at 100% scale (disable Fit to Page). Verify 50 mm ruler below before choosing your CV size.</text>`,
      ...cells,
      `<line x1="${startX}" y1="${rulerY}" x2="${startX + 50}" y2="${rulerY}" stroke="#000" stroke-width="0.3"/>`,
      ...ticks,
      `<text x="${startX + 54}" y="${rulerY + 3}" font-family="monospace" font-size="2.6" fill="#333333">50 mm Scale Check</text>`,
      `</svg>`,
    ].join('');
  };

  return (
    <div className="space-y-6">
      {/* Screen Controls */}
      <div className="no-print bg-white dark:bg-[#14161B] rounded-xl border border-[#E3E3DF] dark:border-[#24262D] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[#111214] dark:text-[#F4F4F2]">
            Paper &amp; Ink Calibration Proof Sheet
          </h2>
          <p className="text-xs text-[#62635E] dark:text-[#9A9CA2] max-w-xl">
            Print this sheet at 100% scale on your exact CV paper, then test scan each cell with your phone to pick the smallest size and ink-bleed trim that snaps into focus instantly.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onDownloadProofSvg(buildFullProofSvg())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] text-xs font-semibold text-[#111214] dark:text-[#F4F4F2] hover:bg-[#F6F6F4] dark:hover:bg-[#1D1F25] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Sheet SVG</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#111214] hover:bg-[#27292E] dark:bg-[#F4F4F2] dark:hover:bg-[#E2E2DE] text-white dark:text-[#111214] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print Test Sheet</span>
          </button>
        </div>
      </div>

      {/* Printable A4 Sheet Preview */}
      <div className="print-only-sheet bg-white text-[#111214] rounded-xl border border-[#E3E3DF] dark:border-[#24262D] p-6 sm:p-10 space-y-8">
        <div className="border-b border-[#E3E3DF] pb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="text-base font-bold tracking-tight">
              MicroPrint QR — Paper Calibration Matrix
            </h3>
            <p className="text-xs font-mono text-[#555752] mt-1 break-all">
              Payload: {config.payload} · ECC {config.ecc} · V{result.metrics.version} ({result.metrics.moduleCount}×{result.metrics.moduleCount}) · Quiet zone {config.quietZone} mod
            </p>
          </div>
          <div className="text-xs font-mono text-[#555752]">
            Print at 100% scale (no Fit-to-Page)
          </div>
        </div>

        <div className="space-y-6">
          {TEST_TRIMS_PCT.map((trim) => (
            <div key={trim} className="space-y-2.5">
              <div className="text-xs font-mono font-semibold text-[#333333] border-b border-[#F0F0EC] pb-1">
                Ink-Bleed Compensation: {trim === 0 ? '0% (No Trim / Coated Stock)' : `−${trim}% Bar-Width Reduction`}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-1">
                {TEST_SIZES_MM.map((sizeMm) => {
                  const svg = createSvgString(
                    result.matrix,
                    { ...config, inkTrimPct: trim, printSizeMm: sizeMm },
                    true
                  );
                  const pitch = (sizeMm / result.metrics.totalUnits).toFixed(2);
                  return (
                    <div key={sizeMm} className="flex flex-col items-start gap-2">
                      <div
                        style={{ width: `${sizeMm}mm`, height: `${sizeMm}mm` }}
                        className="qr-crisp border border-[#E5E5E0]"
                        dangerouslySetInnerHTML={{ __html: svg }}
                      />
                      <div className="text-[11px] font-mono text-[#4A4B47] tabular-nums leading-tight">
                        <div className="font-semibold text-[#111214]">{sizeMm} × {sizeMm} mm</div>
                        <div>{pitch} mm/mod</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Physical 50 mm Verification Ruler */}
        <div className="pt-4 border-t border-[#E3E3DF] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold">50 mm Print Scale Verification Ruler</div>
            <div className="text-[11px] text-[#555752]">
              Measure this bar with a physical ruler after printing. If it is not 50 mm, disable “Scale to Fit” in your print dialog.
            </div>
          </div>
          <div className="shrink-0">
            <div style={{ width: '50mm' }} className="border-t-2 border-black relative h-5">
              {[0, 10, 20, 30, 40, 50].map((mm) => (
                <div
                  key={mm}
                  style={{ left: `${mm}mm` }}
                  className="absolute top-0 h-2.5 border-l border-black"
                >
                  <span className="absolute top-2.5 -translate-x-1/2 text-[9px] font-mono">
                    {mm}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
