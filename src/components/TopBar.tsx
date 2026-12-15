import React from 'react';
import { Download } from 'lucide-react';

export type WorkspaceTab = 'inspector' | 'context' | 'proof';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenCalibration: () => void;
  onExportSvg: () => void;
  canExport: boolean;
  printSizeMm: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenCalibration,
  onExportSvg,
  canExport,
  printSizeMm,
}) => {
  const navBtnClass = (isActive: boolean) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] rounded-xs ${
      isActive
        ? 'text-[#111214] dark:text-[#F4F4F2] border-[#111214] dark:border-[#F4F4F2]'
        : 'text-[#62635E] dark:text-[#9A9CA2] border-transparent hover:text-[#111214] dark:hover:text-[#F4F4F2]'
    }`;

  return (
    <header className="no-print border-b border-[#E3E3DF] dark:border-[#24262D] bg-white dark:bg-[#14161B]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('inspector');
          }}
          className="text-base sm:text-lg font-bold tracking-tight text-[#111214] dark:text-[#F4F4F2] whitespace-nowrap shrink-0"
        >
          MicroPrint QR
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          <button
            type="button"
            onClick={() => onSelectTab('inspector')}
            className={navBtnClass(activeTab === 'inspector')}
          >
            Studio Inspector
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('context')}
            className={navBtnClass(activeTab === 'context')}
          >
            Paper Context
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('proof')}
            className={navBtnClass(activeTab === 'proof')}
          >
            Print Proof Sheet
          </button>
          <button
            type="button"
            onClick={onOpenCalibration}
            className={navBtnClass(false)}
          >
            Screen Calibration
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportSvg}
            disabled={!canExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111214] hover:bg-[#27292E] dark:bg-[#F4F4F2] dark:hover:bg-[#E2E2DE] text-white dark:text-[#111214] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export SVG ({printSizeMm} mm)</span>
          </button>
        </div>
      </div>
    </header>
  );
};
