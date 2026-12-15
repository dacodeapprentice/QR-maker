import { useEffect, useMemo, useState } from 'react';
import { Check, Moon, Ruler, Sun, Trash2 } from 'lucide-react';
import {
  analyzeUrlOptimizations,
  buildEmailPayload,
  buildVCardPayload,
  buildWifiPayload,
  DEFAULT_STYLE_CONFIG,
  detectEncodingType,
  EmailFields,
  ErrorCorrectionLevel,
  generateQrCode,
  PayloadMode,
  QrRenderConfig,
  QrStyleConfig,
  renderQrToPngBlob,
  VCardFields,
  WifiFields,
} from './lib/qrEngine';
import { TopBar, WorkspaceTab } from './components/TopBar';
import { PayloadEditor } from './components/PayloadEditor';
import { PrintControls } from './components/PrintControls';
import { StyleLogoControls } from './components/StyleLogoControls';
import { InspectionStage, PngResolutionMode } from './components/InspectionStage';
import { PrintProofSheet } from './components/PrintProofSheet';
import { CalibrationModal } from './components/CalibrationModal';

const DEFAULT_PX_PER_MM = 96 / 25.4; // ~3.7795
const STORAGE_CALIBRATION_KEY = 'microprint_qr_px_per_mm';
const STORAGE_PROFILES_KEY = 'microprint_qr_saved_profiles';
const STORAGE_THEME_KEY = 'microprint_qr_theme';

interface SavedProfile {
  id: string;
  name: string;
  payload: string;
  ecc: ErrorCorrectionLevel;
  quietZone: number;
  printSizeMm: number;
  inkTrimPct: number;
  fgColor: string;
  bgColor: string;
  transparentBg: boolean;
  style?: QrStyleConfig;
  fileName?: string;
}

const TARGET_PRESETS = [
  { id: 'cv', label: 'CV Corner (12 mm)', sizeMm: 12, quietZone: 1, ecc: 'L' as ErrorCorrectionLevel, trim: 6 },
  { id: 'card', label: 'Business Card (15 mm)', sizeMm: 15, quietZone: 2, ecc: 'L' as ErrorCorrectionLevel, trim: 4 },
  { id: 'label', label: 'Exhibition Label (10 mm)', sizeMm: 10, quietZone: 1, ecc: 'L' as ErrorCorrectionLevel, trim: 10 },
  { id: 'micro', label: 'Micro Sticker (8 mm)', sizeMm: 8, quietZone: 1, ecc: 'L' as ErrorCorrectionLevel, trim: 12 },
];

export default function App() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('inspector');
  const [calibrationOpen, setCalibrationOpen] = useState(false);

  const [pxPerMm, setPxPerMm] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CALIBRATION_KEY);
      if (saved) {
        const parsed = parseFloat(saved);
        if (!Number.isNaN(parsed) && parsed >= 2.5 && parsed <= 6.5) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PX_PER_MM;
  });

  // Payload states
  const [payloadMode, setPayloadMode] = useState<PayloadMode>('url');
  const [rawText, setRawText] = useState('https://is.gd/61PEBL');
  const [vcard, setVcard] = useState<VCardFields>({
    firstName: 'Sofia',
    lastName: 'Monteiro',
    title: 'Exhibition Designer',
    phone: '',
    email: '',
    url: 'https://is.gd/61PEBL',
  });
  const [wifi, setWifi] = useState<WifiFields>({
    ssid: 'Studio_Guest',
    password: '',
    encryption: 'WPA',
    hidden: false,
  });
  const [email, setEmail] = useState<EmailFields>({
    to: '',
    subject: 'Portfolio Inquiry',
  });

  // Print engineering parameters
  const [printSizeMm, setPrintSizeMm] = useState(12);
  const [ecc, setEcc] = useState<ErrorCorrectionLevel>('L');
  const [quietZone, setQuietZone] = useState(1);
  const [inkTrimPct, setInkTrimPct] = useState(6);
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [transparentBg, setTransparentBg] = useState(false);
  const [style, setStyle] = useState<QrStyleConfig>(DEFAULT_STYLE_CONFIG);
  const [fileName, setFileName] = useState('');

  // Saved profiles
  const [profiles, setProfiles] = useState<SavedProfile[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CALIBRATION_KEY, pxPerMm.toString());
    } catch {
      // ignore
    }
  }, [pxPerMm]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles));
    } catch {
      // ignore
    }
  }, [profiles]);

  const effectivePayload = useMemo(() => {
    switch (payloadMode) {
      case 'url':
      case 'text':
        return rawText;
      case 'vcard':
        return buildVCardPayload(vcard);
      case 'wifi':
        return wifi.ssid.trim() ? buildWifiPayload(wifi) : '';
      case 'email':
        return buildEmailPayload(email);
    }
  }, [payloadMode, rawText, vcard, wifi, email]);

  const config: QrRenderConfig = useMemo(
    () => ({
      payload: effectivePayload,
      ecc,
      quietZone,
      printSizeMm,
      inkTrimPct,
      fgColor,
      bgColor,
      transparentBg,
      style,
    }),
    [effectivePayload, ecc, quietZone, printSizeMm, inkTrimPct, fgColor, bgColor, transparentBg, style]
  );

  const result = useMemo(() => generateQrCode(config), [config]);

  const urlSuggestions = useMemo(() => {
    if (payloadMode !== 'url') return [];
    return analyzeUrlOptimizations(rawText, ecc);
  }, [payloadMode, rawText, ecc]);

  const encodingType = useMemo(() => detectEncodingType(effectivePayload.trim()), [effectivePayload]);

  const isCalibrated = Math.abs(pxPerMm - DEFAULT_PX_PER_MM) > 0.03;

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const sanitizeFileStem = (raw: string): string => {
    return raw
      .trim()
      .replace(/\.(svg|png)$/i, '')
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, '-')
      .replace(/^\.+|\.+$/g, '')
      .trim();
  };

  const defaultFileStem = result.ok
    ? `microprint-qr-v${result.metrics.version}-${printSizeMm}mm`
    : `microprint-qr-${printSizeMm}mm`;

  const handleDownloadSvg = () => {
    if (!result.ok) return;
    const stem = sanitizeFileStem(fileName) || defaultFileStem;
    const outName = `${stem}.svg`;
    const blob = new Blob([result.svgExportMarkup], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, outName);
    showToast(`Exported ${outName}`);
  };

  const handleDownloadPng = async (resMode: PngResolutionMode) => {
    if (!result.ok) return;
    const px =
      resMode === '1200px'
        ? 1200
        : Math.max(256, Math.round((printSizeMm / 25.4) * (resMode === '300dpi' ? 300 : 600)));
    const customStem = sanitizeFileStem(fileName);
    const outName = customStem
      ? `${customStem}.png`
      : `microprint-qr-v${result.metrics.version}-${px}px.png`;
    try {
      const blob = await renderQrToPngBlob(result.matrix, config, px);
      triggerDownload(blob, outName);
      showToast(`Exported ${outName} (${px}×${px} px)`);
    } catch {
      showToast('Unable to rasterize PNG');
    }
  };

  const handleCopySvg = async () => {
    if (!result.ok) return;
    try {
      await navigator.clipboard.writeText(result.svgExportMarkup);
      showToast('Copied vector SVG markup');
    } catch {
      showToast('Clipboard permission denied');
    }
  };

  const handleSaveProfile = () => {
    if (!result.ok) return;
    const customStem = sanitizeFileStem(fileName);
    const shortName =
      customStem ||
      effectivePayload.trim().replace(/^https?:\/\//i, '').slice(0, 22) ||
      'QR Profile';
    const next: SavedProfile = {
      id: `${Date.now()}`,
      name: customStem ? shortName : `${shortName} · ${printSizeMm} mm`,
      payload: effectivePayload.trim(),
      ecc,
      quietZone,
      printSizeMm,
      inkTrimPct,
      fgColor,
      bgColor,
      transparentBg,
      style,
      fileName: customStem || undefined,
    };
    setProfiles((prev) => [next, ...prev].slice(0, 8));
    showToast('Saved profile to library');
  };

  const handleLoadProfile = (profile: SavedProfile) => {
    setPayloadMode(profile.payload.includes('\n') ? 'text' : 'url');
    setRawText(profile.payload);
    setEcc(profile.ecc);
    setQuietZone(profile.quietZone);
    setPrintSizeMm(profile.printSizeMm);
    setInkTrimPct(profile.inkTrimPct);
    setFgColor(profile.fgColor);
    setBgColor(profile.bgColor);
    setTransparentBg(profile.transparentBg);
    setStyle(profile.style ?? DEFAULT_STYLE_CONFIG);
    setFileName(profile.fileName ?? '');
    showToast(`Loaded "${profile.name}"`);
  };

  const handleApplyTargetPreset = (preset: (typeof TARGET_PRESETS)[number]) => {
    setPrintSizeMm(preset.sizeMm);
    setQuietZone(preset.quietZone);
    setEcc(preset.ecc);
    setInkTrimPct(preset.trim);
  };

  const handleDownloadProofSvg = (svgContent: string) => {
    const customStem = sanitizeFileStem(fileName);
    const outName = customStem
      ? `${customStem}-calibration-sheet.svg`
      : 'microprint-qr-calibration-sheet.svg';
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, outName);
    showToast(`Downloaded ${outName}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenCalibration={() => setCalibrationOpen(true)}
        onExportSvg={handleDownloadSvg}
        canExport={result.ok}
        printSizeMm={printSizeMm}
      />

      {/* Workspace Sub-Toolbar */}
      <div className="no-print border-b border-[#E3E3DF] dark:border-[#24262D] bg-[#FAF9F6] dark:bg-[#101216]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Mobile Tab Bar */}
          <div className="flex md:hidden items-center gap-1 overflow-x-auto pb-1 w-full">
            {(
              [
                { id: 'inspector', label: 'Inspector' },
                { id: 'context', label: '1:1 Context' },
                { id: 'proof', label: 'Proof Sheet' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                    : 'text-[#62635E] dark:text-[#9A9CA2]'
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCalibrationOpen(true)}
              className="px-3 py-1.5 rounded-md text-xs font-medium text-[#1E40AF] dark:text-[#60A5FA] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Calibrate
            </button>
          </div>

          {/* Print Footprint Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mr-1">
              Print target:
            </span>
            {TARGET_PRESETS.map((preset) => {
              const active =
                printSizeMm === preset.sizeMm &&
                quietZone === preset.quietZone &&
                inkTrimPct === preset.trim;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyTargetPreset(preset)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#111214] dark:border-[#F4F4F2] bg-white dark:bg-[#1E2129] text-[#111214] dark:text-[#F4F4F2]'
                      : 'border-[#E3E3DF] dark:border-[#24262D] text-[#555752] dark:text-[#9A9CA2] hover:border-[#BDBDB7] dark:hover:border-[#3A3E48]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Calibration Status & Theme Toggle */}
          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={() => setCalibrationOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#62635E] dark:text-[#9A9CA2] hover:text-[#111214] dark:hover:text-[#F4F4F2] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isCalibrated ? 'Screen calibrated' : 'Default 96 DPI'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light paper theme' : 'Switch to dark studio theme'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#D8D8D4] dark:border-[#2C2F36] bg-white dark:bg-[#16181F] text-xs font-medium text-[#111214] dark:text-[#F4F4F2] hover:bg-[#F2F2EF] dark:hover:bg-[#1F222B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {dark ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light Paper</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark Studio</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-8">
        {/* Intro Heading */}
        <div className="no-print max-w-2xl space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111214] dark:text-[#F4F4F2] [text-wrap:balance]">
            Engineered for crisp micro-printing on paper
          </h1>
          <p className="text-sm text-[#555752] dark:text-[#9A9CA2] leading-relaxed">
            Minimize QR module density, compensate for paper ink spread with Bar-Width Reduction, and export physical millimeter-scaled vector SVGs.
          </p>
        </div>

        {activeTab === 'proof' ? (
          result.ok ? (
            <PrintProofSheet
              config={config}
              result={result}
              onDownloadProofSvg={handleDownloadProofSvg}
            />
          ) : (
            <div className="bg-white dark:bg-[#14161B] rounded-xl border border-[#E3E3DF] dark:border-[#24262D] p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[#62635E] dark:text-[#9A9CA2]">
                {result.error}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('inspector')}
                className="px-4 py-2 rounded-lg bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214] text-xs font-semibold cursor-pointer"
              >
                Return to Studio Inspector
              </button>
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            {/* Left Column: Controls */}
            <section className="lg:col-span-7 bg-white dark:bg-[#14161B] rounded-xl border border-[#E3E3DF] dark:border-[#24262D] p-5 sm:p-7 space-y-6">
              <PayloadEditor
                mode={payloadMode}
                onModeChange={setPayloadMode}
                rawText={rawText}
                onRawTextChange={setRawText}
                vcard={vcard}
                onVcardChange={setVcard}
                wifi={wifi}
                onWifiChange={setWifi}
                email={email}
                onEmailChange={setEmail}
                effectivePayload={effectivePayload}
                encodingType={encodingType}
                suggestions={urlSuggestions}
                onApplySuggestion={(next) => {
                  setRawText(next);
                  showToast('Applied compact URL optimization');
                }}
              />

              <div className="pt-5 border-t border-[#ECECE8] dark:border-[#24262D]">
                <PrintControls
                  printSizeMm={printSizeMm}
                  onPrintSizeChange={setPrintSizeMm}
                  ecc={ecc}
                  onEccChange={setEcc}
                  quietZone={quietZone}
                  onQuietZoneChange={setQuietZone}
                  inkTrimPct={inkTrimPct}
                  onInkTrimChange={setInkTrimPct}
                  fgColor={fgColor}
                  onFgColorChange={setFgColor}
                  bgColor={bgColor}
                  onBgColorChange={setBgColor}
                  transparentBg={transparentBg}
                  onTransparentBgChange={setTransparentBg}
                  contrastRatio={result.ok ? result.metrics.contrastRatio : 21}
                  modulePitchMm={result.ok ? result.metrics.modulePitchMm : 0.5}
                />
              </div>

              <div className="pt-5 border-t border-[#ECECE8] dark:border-[#24262D]">
                <StyleLogoControls
                  style={style}
                  onStyleChange={setStyle}
                  fgColor={fgColor}
                  ecc={ecc}
                  onBoostEcc={(nextEcc) => {
                    setEcc(nextEcc);
                    showToast(`Switched Error Correction to ${nextEcc}`);
                  }}
                  printSizeMm={printSizeMm}
                  logoOcclusionPct={result.ok ? result.metrics.logoOcclusionPct : 0}
                  eccCapacityPct={result.ok ? result.metrics.eccCapacityPct : 7}
                  logoEccSafe={result.ok ? result.metrics.logoEccSafe : true}
                />
              </div>
            </section>

            {/* Right Column: Live Stage & Exports */}
            <section className="lg:col-span-5 lg:sticky lg:top-6 space-y-5">
              <InspectionStage
                mode={activeTab === 'context' ? 'context' : 'inspector'}
                onModeChange={(m) => setActiveTab(m)}
                config={config}
                result={result}
                pxPerMm={pxPerMm}
                isCalibrated={isCalibrated}
                onOpenCalibration={() => setCalibrationOpen(true)}
                onDownloadSvg={handleDownloadSvg}
                onDownloadPng={handleDownloadPng}
                onCopySvg={handleCopySvg}
                onSavePreset={handleSaveProfile}
                fileName={fileName}
                defaultFileStem={defaultFileStem}
                onFileNameChange={setFileName}
              />

              {/* Saved Profiles Strip */}
              <div className="bg-white dark:bg-[#14161B] rounded-xl border border-[#E3E3DF] dark:border-[#24262D] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-[#111214] dark:text-[#F4F4F2]">
                    Saved Print Profiles
                  </h2>
                  <span className="text-xs font-mono text-[#62635E] dark:text-[#9A9CA2] tabular-nums">
                    {profiles.length} / 8
                  </span>
                </div>

                {profiles.length === 0 ? (
                  <p className="text-xs text-[#62635E] dark:text-[#9A9CA2]">
                    Save configurations to compare sizes or switch quickly between CV and card layouts.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#ECECE8] dark:divide-[#24262D]">
                    {profiles.map((p) => (
                      <li key={p.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleLoadProfile(p)}
                          className="text-left min-w-0 flex-1 group cursor-pointer"
                        >
                          <div className="text-xs font-medium text-[#111214] dark:text-[#F4F4F2] group-hover:text-[#1E40AF] dark:group-hover:text-[#60A5FA] truncate">
                            {p.name}
                          </div>
                          <div className="text-[11px] font-mono text-[#62635E] dark:text-[#9A9CA2] tabular-nums">
                            ECC {p.ecc} · QZ {p.quietZone} · BWR −{p.inkTrimPct}%
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setProfiles((prev) => prev.filter((item) => item.id !== p.id))
                          }
                          aria-label={`Delete ${p.name}`}
                          className="p-1.5 rounded-md text-[#767872] hover:text-[#B91C1C] dark:hover:text-[#F87171] hover:bg-[#F6F6F4] dark:hover:bg-[#1D1F25] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Calibration Modal */}
      <CalibrationModal
        open={calibrationOpen}
        onClose={() => setCalibrationOpen(false)}
        pxPerMm={pxPerMm}
        onPxPerMmChange={setPxPerMm}
        onReset={() => setPxPerMm(DEFAULT_PX_PER_MM)}
      />

      {/* Non-blocking Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214] text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2"
        >
          <Check className="w-3.5 h-3.5 text-[#4ADE80] dark:text-[#15803D] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
