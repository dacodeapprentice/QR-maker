import React from 'react';
import { ArrowDownRight, AlertCircle } from 'lucide-react';
import {
  EmailFields,
  EncodingType,
  OptimizationSuggestion,
  PayloadMode,
  VCardFields,
  WifiFields,
} from '../lib/qrEngine';

interface PayloadEditorProps {
  mode: PayloadMode;
  onModeChange: (mode: PayloadMode) => void;
  rawText: string;
  onRawTextChange: (val: string) => void;
  vcard: VCardFields;
  onVcardChange: (next: VCardFields) => void;
  wifi: WifiFields;
  onWifiChange: (next: WifiFields) => void;
  email: EmailFields;
  onEmailChange: (next: EmailFields) => void;
  effectivePayload: string;
  encodingType: EncodingType;
  suggestions: OptimizationSuggestion[];
  onApplySuggestion: (nextValue: string) => void;
}

const MODES: Array<{ id: PayloadMode; label: string }> = [
  { id: 'url', label: 'Short URL' },
  { id: 'vcard', label: 'vCard' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'email', label: 'Email' },
  { id: 'text', label: 'Text' },
];

const TRACKING_PARAM_REGEX =
  /^(utm_[a-z0-9_]+|fbclid|gclid|yclid|mc_cid|mc_eid|igshid|si|ref|source|usp|_ga|_gl)$/i;

interface ExampleFormat {
  label: string;
  value: string;
}

function buildExampleFormats(rawInput: string): ExampleFormat[] {
  const trimmed = rawInput.trim();
  if (!trimmed) return [];

  // Strip protocol & leading slashes
  let core = trimmed.replace(/^https?:\/\//i, '').replace(/^\/+/, '');
  if (!core || !/[./:]/.test(core)) return [];
  // Strip fragment (#...)
  const hashIdx = core.indexOf('#');
  if (hashIdx !== -1) core = core.slice(0, hashIdx);

  // Separate query string and strip tracking params
  const queryIdx = core.indexOf('?');
  let pathPart = queryIdx !== -1 ? core.slice(0, queryIdx) : core;
  const queryPart = queryIdx !== -1 ? core.slice(queryIdx + 1) : '';

  // Strip www. and lowercase host portion only (preserve path case)
  pathPart = pathPart.replace(/^www\./i, '');
  const slashIdx = pathPart.indexOf('/');
  if (slashIdx === -1) {
    pathPart = pathPart.toLowerCase();
  } else {
    const host = pathPart.slice(0, slashIdx).toLowerCase();
    const rest = pathPart.slice(slashIdx).replace(/\/+$/, '');
    pathPart = `${host}${rest}`;
  }

  let keptQuery = '';
  if (queryPart) {
    const kept = queryPart
      .split('&')
      .filter((pair) => {
        if (!pair) return false;
        const key = pair.split('=')[0] ?? '';
        return !TRACKING_PARAM_REGEX.test(key);
      });
    if (kept.length > 0) {
      keptQuery = `?${kept.join('&')}`;
    }
  }

  const cleanCore = `${pathPart}${keptQuery}`;
  if (!cleanCore || !/[a-z0-9]/i.test(cleanCore) || !/[./:]/.test(cleanCore)) {
    return [];
  }

  const candidates = [
    `https://${cleanCore}`,
    `http://${cleanCore}`,
    cleanCore,
    cleanCore.toUpperCase(),
  ];

  const seen = new Set<string>();
  const formats: ExampleFormat[] = [];
  for (const val of candidates) {
    if (!val || seen.has(val)) continue;
    seen.add(val);
    formats.push({ label: val, value: val });
  }
  return formats;
}

export const PayloadEditor: React.FC<PayloadEditorProps> = ({
  mode,
  onModeChange,
  rawText,
  onRawTextChange,
  vcard,
  onVcardChange,
  wifi,
  onWifiChange,
  email,
  onEmailChange,
  effectivePayload,
  encodingType,
  suggestions,
  onApplySuggestion,
}) => {
  const inputClass =
    'w-full rounded-lg border border-[#D8D8D4] dark:border-[#2C2F36] bg-[#FAF9F6] dark:bg-[#0D0E11] px-3.5 py-2.5 text-sm text-[#111214] dark:text-[#F4F4F2] placeholder:text-[#8E908B] focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent transition-shadow';

  const exampleFormats = React.useMemo(() => buildExampleFormats(rawText), [rawText]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F4F4F2]">
          01. Payload Source
        </h2>
        <div className="text-xs font-mono text-[#62635E] dark:text-[#9A9CA2] tabular-nums">
          {effectivePayload.length} chars · {encodingType} mode
        </div>
      </div>

      {/* Mode Switcher */}
      <div
        className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-[#EFEFED] dark:bg-[#1D1F25]"
        role="tablist"
        aria-label="Payload type"
      >
        {MODES.map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(item.id)}
              className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-[#2B2E37] text-[#111214] dark:text-[#F4F4F2] shadow-xs'
                  : 'text-[#62635E] dark:text-[#9A9CA2] hover:text-[#111214] dark:hover:text-[#F4F4F2]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Mode Inputs */}
      {mode === 'url' && (
        <div className="space-y-3">
          <div>
            <label htmlFor="qr-url-input" className="sr-only">
              Destination URL
            </label>
            <input
              id="qr-url-input"
              type="text"
              value={rawText}
              onChange={(e) => onRawTextChange(e.target.value)}
              placeholder="Paste or type any link (e.g. https://is.gd/61PEBL)"
              autoComplete="off"
              spellCheck={false}
              className={`${inputClass} font-mono`}
            />
          </div>

          {exampleFormats.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#62635E] dark:text-[#9A9CA2]">Example formats:</span>
              {exampleFormats.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  title={preset.value}
                  onClick={() => onRawTextChange(preset.value)}
                  className={`max-w-[260px] truncate text-xs font-mono px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rawText.trim() === preset.value
                      ? 'border-[#111214] dark:border-[#F4F4F2] bg-[#111214] dark:bg-[#F4F4F2] text-white dark:text-[#111214]'
                      : 'border-[#D8D8D4] dark:border-[#2C2F36] text-[#4A4B47] dark:text-[#C4C6CC] hover:border-[#9A9CA2]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="pt-3 border-t border-[#ECECE8] dark:border-[#24262D] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1E40AF] dark:text-[#60A5FA]">
                  Density reduction opportunities
                </span>
                <span className="text-xs text-[#62635E] dark:text-[#9A9CA2]">
                  Fewer modules = larger printed squares
                </span>
              </div>
              <div className="space-y-2">
                {suggestions.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 py-2 px-3 rounded-lg bg-[#F5F7FF] dark:bg-[#172033]/50 border border-[#DBE4FF] dark:border-[#24324D]"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#111214] dark:text-[#F4F4F2]">
                        <span>{s.label}</span>
                        <span className="font-mono text-[#1E40AF] dark:text-[#60A5FA] tabular-nums">
                          V{s.currentVersion} → V{s.nextVersion} (−{s.moduleDelta} rows)
                        </span>
                      </div>
                      <p className="text-xs text-[#555752] dark:text-[#A4A7AE]">
                        {s.description}
                      </p>
                      {s.caution && (
                        <p className="flex items-start gap-1.5 text-[11px] text-[#9A5B13] dark:text-[#FBBF24] pt-0.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{s.caution}</span>
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onApplySuggestion(s.nextValue)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-white dark:bg-[#222630] border border-[#C7D2FE] dark:border-[#33415C] text-xs font-medium text-[#1E40AF] dark:text-[#93C5FD] hover:bg-[#EEF2FF] dark:hover:bg-[#2A3142] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                    >
                      <span>Apply</span>
                      <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'vcard' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="vc-first" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
                First name
              </label>
              <input
                id="vc-first"
                type="text"
                value={vcard.firstName}
                onChange={(e) => onVcardChange({ ...vcard, firstName: e.target.value })}
                placeholder="Sofia"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="vc-last" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
                Last name
              </label>
              <input
                id="vc-last"
                type="text"
                value={vcard.lastName}
                onChange={(e) => onVcardChange({ ...vcard, lastName: e.target.value })}
                placeholder="Monteiro"
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="vc-phone" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
                Phone (optional)
              </label>
              <input
                id="vc-phone"
                type="tel"
                value={vcard.phone}
                onChange={(e) => onVcardChange({ ...vcard, phone: e.target.value })}
                placeholder="+351 912 345 678"
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label htmlFor="vc-email" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
                Email (optional)
              </label>
              <input
                id="vc-email"
                type="email"
                value={vcard.email}
                onChange={(e) => onVcardChange({ ...vcard, email: e.target.value })}
                placeholder="sofia@studio.pt"
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="vc-title" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
                Role (optional)
              </label>
              <input
                id="vc-title"
                type="text"
                value={vcard.title}
                onChange={(e) => onVcardChange({ ...vcard, title: e.target.value })}
                placeholder="Exhibition Designer"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="vc-url" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
                Portfolio URL (optional)
              </label>
              <input
                id="vc-url"
                type="text"
                value={vcard.url}
                onChange={(e) => onVcardChange({ ...vcard, url: e.target.value })}
                placeholder="https://is.gd/61PEBL"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
          <p className="text-xs text-[#62635E] dark:text-[#9A9CA2]">
            For CVs under 15 mm, a short URL linking to your hosted portfolio keeps the grid much sparser than an embedded vCard.
          </p>
        </div>
      )}

      {mode === 'wifi' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="wifi-ssid" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
                Network Name (SSID)
              </label>
              <input
                id="wifi-ssid"
                type="text"
                value={wifi.ssid}
                onChange={(e) => onWifiChange({ ...wifi, ssid: e.target.value })}
                placeholder="Studio_Guest"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="wifi-enc" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
                Security
              </label>
              <select
                id="wifi-enc"
                value={wifi.encryption}
                onChange={(e) =>
                  onWifiChange({ ...wifi, encryption: e.target.value as WifiFields['encryption'] })
                }
                className={`${inputClass} cursor-pointer`}
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (No Password)</option>
              </select>
            </div>
          </div>
          {wifi.encryption !== 'nopass' && (
            <div>
              <label htmlFor="wifi-pass" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
                Password
              </label>
              <input
                id="wifi-pass"
                type="text"
                value={wifi.password}
                onChange={(e) => onWifiChange({ ...wifi, password: e.target.value })}
                placeholder="Network password"
                className={`${inputClass} font-mono`}
              />
            </div>
          )}
        </div>
      )}

      {mode === 'email' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="email-to" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
              Recipient Email
            </label>
            <input
              id="email-to"
              type="email"
              value={email.to}
              onChange={(e) => onEmailChange({ ...email, to: e.target.value })}
              placeholder="hello@domain.com"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="email-subject" className="block text-xs font-medium text-[#62635E] dark:text-[#9A9CA2] mb-1">
              Subject (optional)
            </label>
            <input
              id="email-subject"
              type="text"
              value={email.subject}
              onChange={(e) => onEmailChange({ ...email, subject: e.target.value })}
              placeholder="Portfolio Inquiry"
              className={inputClass}
            />
          </div>
        </div>
      )}

      {mode === 'text' && (
        <div>
          <label htmlFor="qr-plain-text" className="sr-only">
            Plain text payload
          </label>
          <textarea
            id="qr-plain-text"
            rows={3}
            value={rawText}
            onChange={(e) => onRawTextChange(e.target.value)}
            placeholder="Enter compact text or numeric ID..."
            className={`${inputClass} font-mono resize-y`}
          />
        </div>
      )}
    </div>
  );
};
