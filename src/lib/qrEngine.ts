import qrcode from 'qrcode-generator';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
export type PayloadMode = 'url' | 'vcard' | 'wifi' | 'email' | 'text';
export type EncodingType = 'Numeric' | 'Alphanumeric' | 'Byte';
export type ReadabilityGrade = 'optimal' | 'safe' | 'precision' | 'critical';

export type ModuleShape = 'square' | 'rounded' | 'dots' | 'diamond' | 'bars-v' | 'bars-h';
export type EyeStyle = 'square' | 'rounded' | 'circle' | 'leaf';
export type LogoMode = 'none' | 'monogram' | 'icon' | 'upload';
export type LogoFrameShape = 'square' | 'rounded' | 'circle';
export type PresetLogoIconId =
  | 'briefcase'
  | 'globe'
  | 'mail'
  | 'camera'
  | 'code'
  | 'compass'
  | 'sparkles'
  | 'layers';

export interface LogoConfig {
  mode: LogoMode;
  sizePct: number; // 14..28% of code area
  paddingModules: number; // 0..1.5 modules
  frameShape: LogoFrameShape;
  showBorder: boolean;
  monogramText: string;
  monogramBgColor: string;
  monogramFgColor: string;
  iconId: PresetLogoIconId;
  uploadedDataUrl: string;
  uploadCropMode?: 'auto-center' | 'fill-square';
}

export interface QrStyleConfig {
  moduleShape: ModuleShape;
  eyeStyle: EyeStyle;
  eyeColor: string | null; // null = inherit fgColor
  logo: LogoConfig;
}

export interface VCardFields {
  firstName: string;
  lastName: string;
  title: string;
  phone: string;
  email: string;
  url: string;
}

export interface WifiFields {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

export interface EmailFields {
  to: string;
  subject: string;
}

export interface QrRenderConfig {
  payload: string;
  ecc: ErrorCorrectionLevel;
  quietZone: number; // 0..4 modules
  printSizeMm: number; // 6..60 mm
  inkTrimPct: number; // 0..20% Bar-Width Reduction
  fgColor: string;
  bgColor: string;
  transparentBg: boolean;
  style: QrStyleConfig;
}

export interface PrintMetrics {
  moduleCount: number;
  version: number;
  totalUnits: number;
  modulePitchMm: number;
  codeAreaMm: number;
  quietZoneMm: number;
  contrastRatio: number;
  encodingType: EncodingType;
  readability: ReadabilityGrade;
  readabilityLabel: string;
  readabilityDetail: string;
  minPrinterDpi: number;
  dotsPerModuleAt300Dpi: number;
  dotsPerModuleAt600Dpi: number;
  logoOcclusionPct: number;
  eccCapacityPct: number;
  logoEccSafe: boolean;
}

export interface OptimizationSuggestion {
  id: string;
  label: string;
  description: string;
  nextValue: string;
  currentVersion: number;
  nextVersion: number;
  moduleDelta: number;
  caution?: string;
}

export interface QrResult {
  ok: true;
  matrix: boolean[][];
  svgMarkup: string;
  svgExportMarkup: string;
  metrics: PrintMetrics;
}

export interface QrErrorResult {
  ok: false;
  error: string;
}

export const DEFAULT_LOGO_CONFIG: LogoConfig = {
  mode: 'none',
  sizePct: 20,
  paddingModules: 0.6,
  frameShape: 'rounded',
  showBorder: false,
  monogramText: 'SM',
  monogramBgColor: '#111214',
  monogramFgColor: '#FFFFFF',
  iconId: 'briefcase',
  uploadedDataUrl: '',
  uploadCropMode: 'auto-center',
};

export const DEFAULT_STYLE_CONFIG: QrStyleConfig = {
  moduleShape: 'square',
  eyeStyle: 'square',
  eyeColor: null,
  logo: DEFAULT_LOGO_CONFIG,
};

const ECC_RECOVERY_PCT: Record<ErrorCorrectionLevel, number> = {
  L: 7,
  M: 15,
  Q: 25,
  H: 30,
};

// Clean single-color 24x24 Lucide-aligned vector paths for crisp SVG logo embedding
export const PRESET_LOGO_ICONS: Array<{ id: PresetLogoIconId; label: string; paths: string[] }> = [
  {
    id: 'briefcase',
    label: 'Portfolio',
    paths: [
      'M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16',
      'M2 6h20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',
    ],
  },
  {
    id: 'globe',
    label: 'Web',
    paths: [
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
      'M2 12h20',
      'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20z',
    ],
  },
  {
    id: 'mail',
    label: 'Email',
    paths: [
      'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
      'M22 6l-10 7L2 6',
    ],
  },
  {
    id: 'camera',
    label: 'Photo',
    paths: [
      'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z',
      'M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    ],
  },
  {
    id: 'code',
    label: 'Code',
    paths: ['M16 18l6-6-6-6', 'M8 6l-6 6 6 6'],
  },
  {
    id: 'compass',
    label: 'Studio',
    paths: [
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
      'M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z',
    ],
  },
  {
    id: 'sparkles',
    label: 'Creative',
    paths: [
      'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z',
    ],
  },
  {
    id: 'layers',
    label: 'Design',
    paths: [
      'M12 2L2 7l10 5 10-5-10-5z',
      'M2 17l10 5 10-5',
      'M2 12l10 5 10-5',
    ],
  },
];

const ALPHANUMERIC_REGEX = /^[0-9A-Z $%*+\-./:]+$/;
const NUMERIC_REGEX = /^[0-9]+$/;

export function detectEncodingType(text: string): EncodingType {
  if (!text) return 'Byte';
  if (NUMERIC_REGEX.test(text)) return 'Numeric';
  if (ALPHANUMERIC_REGEX.test(text)) return 'Alphanumeric';
  return 'Byte';
}

export function buildVCardPayload(v: VCardFields): string {
  const fn = [v.firstName.trim(), v.lastName.trim()].filter(Boolean).join(' ');
  const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
  if (v.lastName.trim() || v.firstName.trim()) {
    lines.push(`N:${v.lastName.trim()};${v.firstName.trim()};;;`);
  }
  if (fn) lines.push(`FN:${fn}`);
  if (v.title.trim()) lines.push(`TITLE:${v.title.trim()}`);
  if (v.phone.trim()) lines.push(`TEL:${v.phone.trim()}`);
  if (v.email.trim()) lines.push(`EMAIL:${v.email.trim()}`);
  if (v.url.trim()) lines.push(`URL:${v.url.trim()}`);
  lines.push('END:VCARD');
  return lines.join('\n');
}

export function buildWifiPayload(w: WifiFields): string {
  const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
  const parts = [
    `WIFI:T:${w.encryption}`,
    `S:${esc(w.ssid)}`,
    w.encryption !== 'nopass' ? `P:${esc(w.password)}` : '',
    w.hidden ? 'H:true' : '',
    ';',
  ].filter(Boolean);
  return parts.join(';') + ';';
}

export function buildEmailPayload(e: EmailFields): string {
  const to = e.to.trim();
  const subject = e.subject.trim();
  if (!to) return '';
  if (!subject) return `mailto:${to}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const num = parseInt(clean.padEnd(6, '0').slice(0, 6), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(hexToRgb(fgHex));
  const l2 = relativeLuminance(hexToRgb(bgHex));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getQrVersion(moduleCount: number): number {
  return Math.round((moduleCount - 17) / 4);
}

function isFinderCell(r: number, c: number, count: number): boolean {
  if (r < 7 && c < 7) return true; // Top-left
  if (r < 7 && c >= count - 7) return true; // Top-right
  if (r >= count - 7 && c < 7) return true; // Bottom-left
  return false;
}

function hasActiveLogo(logo: LogoConfig): boolean {
  if (logo.mode === 'none') return false;
  if (logo.mode === 'monogram') return logo.monogramText.trim().length > 0;
  if (logo.mode === 'upload') return logo.uploadedDataUrl.length > 0;
  return true;
}

function isInsideLogoCutout(r: number, c: number, count: number, logo: LogoConfig): boolean {
  if (!hasActiveLogo(logo)) return false;
  const center = count / 2;
  const logoUnits = count * (logo.sizePct / 100);
  const cutoutHalf = logoUnits / 2 + logo.paddingModules;
  const mx = c + 0.5;
  const my = r + 0.5;
  const dx = Math.abs(mx - center);
  const dy = Math.abs(my - center);

  if (logo.frameShape === 'circle') {
    return dx * dx + dy * dy <= cutoutHalf * cutoutHalf;
  }
  return dx <= cutoutHalf && dy <= cutoutHalf;
}

const fmt = (n: number) => Number(n.toFixed(4)).toString();

function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const cr = Math.min(r, w / 2, h / 2);
  if (cr <= 0.001) return `M${fmt(x)},${fmt(y)}h${fmt(w)}v${fmt(h)}h-${fmt(w)}z`;
  return (
    `M${fmt(x + cr)},${fmt(y)}` +
    `h${fmt(w - 2 * cr)}` +
    `a${fmt(cr)},${fmt(cr)} 0 0 1 ${fmt(cr)},${fmt(cr)}` +
    `v${fmt(h - 2 * cr)}` +
    `a${fmt(cr)},${fmt(cr)} 0 0 1 -${fmt(cr)},${fmt(cr)}` +
    `h-${fmt(w - 2 * cr)}` +
    `a${fmt(cr)},${fmt(cr)} 0 0 1 -${fmt(cr)},-${fmt(cr)}` +
    `v-${fmt(h - 2 * cr)}` +
    `a${fmt(cr)},${fmt(cr)} 0 0 1 ${fmt(cr)},-${fmt(cr)}z`
  );
}

/**
 * Leaf path with selective rounded corners: [tl, tr, br, bl]
 */
function customCornerRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  radii: [number, number, number, number]
): string {
  const [tl, tr, br, bl] = radii.map((r) => Math.min(r, w / 2, h / 2));
  const arc = (rx: number, sweepX: number, sweepY: number) =>
    rx > 0.001 ? `a${fmt(rx)},${fmt(rx)} 0 0 1 ${fmt(sweepX)},${fmt(sweepY)}` : '';

  return (
    `M${fmt(x + tl)},${fmt(y)}` +
    `h${fmt(w - tl - tr)}` +
    (tr > 0.001 ? arc(tr, tr, tr) : '') +
    `v${fmt(h - tr - br)}` +
    (br > 0.001 ? arc(br, -br, br) : '') +
    `h-${fmt(w - br - bl)}` +
    (bl > 0.001 ? arc(bl, -bl, -bl) : '') +
    `v-${fmt(h - bl - tl)}` +
    (tl > 0.001 ? arc(tl, tl, -tl) : '') +
    `z`
  );
}

function circlePath(cx: number, cy: number, r: number): string {
  return `M${fmt(cx - r)},${fmt(cy)}a${fmt(r)},${fmt(r)} 0 1 0 ${fmt(2 * r)},0a${fmt(r)},${fmt(r)} 0 1 0 -${fmt(2 * r)},0z`;
}

/**
 * Generates vector path for all non-finder data modules (or full matrix if square + uniform color + no logo)
 */
function buildDataModulesPath(
  matrix: boolean[][],
  margin: number,
  inkTrimPct: number,
  style: QrStyleConfig,
  excludeFinders: boolean
): string {
  const count = matrix.length;
  const trim = Math.max(0, Math.min(0.28, inkTrimPct / 100));
  const halfTrim = trim / 2;

  const isCellActive = (r: number, c: number) => {
    if (r < 0 || r >= count || c < 0 || c >= count) return false;
    if (!matrix[r][c]) return false;
    if (excludeFinders && isFinderCell(r, c, count)) return false;
    if (isInsideLogoCutout(r, c, count, style.logo)) return false;
    return true;
  };

  if (style.moduleShape === 'square') {
    if (trim === 0) {
      const parts: string[] = [];
      for (let r = 0; r < count; r++) {
        let c = 0;
        while (c < count) {
          if (isCellActive(r, c)) {
            const start = c;
            while (c < count && isCellActive(r, c)) c++;
            const len = c - start;
            parts.push(`M${start + margin},${r + margin}h${len}v1h-${len}z`);
          } else {
            c++;
          }
        }
      }
      return parts.join('');
    }

    const parts: string[] = [];
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (!isCellActive(r, c)) continue;
        const x1 = (isCellActive(r, c - 1) ? c : c + halfTrim) + margin;
        const x2 = (isCellActive(r, c + 1) ? c + 1 : c + 1 - halfTrim) + margin;
        const y1 = (isCellActive(r - 1, c) ? r : r + halfTrim) + margin;
        const y2 = (isCellActive(r + 1, c) ? r + 1 : r + 1 - halfTrim) + margin;
        const w = x2 - x1;
        const h = y2 - y1;
        if (w > 0 && h > 0) {
          parts.push(`M${fmt(x1)},${fmt(y1)}h${fmt(w)}v${fmt(h)}h-${fmt(w)}z`);
        }
      }
    }
    return parts.join('');
  }

  if (style.moduleShape === 'bars-h') {
    const parts: string[] = [];
    const vPad = Math.max(0.08, halfTrim + 0.08);
    const hPad = halfTrim;
    for (let r = 0; r < count; r++) {
      let c = 0;
      while (c < count) {
        if (isCellActive(r, c)) {
          const start = c;
          while (c < count && isCellActive(r, c)) c++;
          const len = c - start;
          const x = start + margin + hPad;
          const y = r + margin + vPad;
          const w = len - hPad * 2;
          const h = 1 - vPad * 2;
          if (w > 0 && h > 0) {
            parts.push(roundedRectPath(x, y, w, h, h / 2));
          }
        } else {
          c++;
        }
      }
    }
    return parts.join('');
  }

  if (style.moduleShape === 'bars-v') {
    const parts: string[] = [];
    const hPad = Math.max(0.08, halfTrim + 0.08);
    const vPad = halfTrim;
    for (let c = 0; c < count; c++) {
      let r = 0;
      while (r < count) {
        if (isCellActive(r, c)) {
          const start = r;
          while (r < count && isCellActive(r, c)) r++;
          const len = r - start;
          const x = c + margin + hPad;
          const y = start + margin + vPad;
          const w = 1 - hPad * 2;
          const h = len - vPad * 2;
          if (w > 0 && h > 0) {
            parts.push(roundedRectPath(x, y, w, h, w / 2));
          }
        } else {
          r++;
        }
      }
    }
    return parts.join('');
  }

  const parts: string[] = [];
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!isCellActive(r, c)) continue;
      const x = c + margin;
      const y = r + margin;

      if (style.moduleShape === 'dots') {
        const radius = Math.max(0.18, 0.44 - halfTrim * 0.7);
        parts.push(circlePath(x + 0.5, y + 0.5, radius));
      } else if (style.moduleShape === 'rounded') {
        const inset = Math.max(0.03, halfTrim);
        const size = 1 - inset * 2;
        parts.push(roundedRectPath(x + inset, y + inset, size, size, size * 0.28));
      } else if (style.moduleShape === 'diamond') {
        const cx = x + 0.5;
        const cy = y + 0.5;
        const reach = Math.max(0.24, 0.48 - halfTrim * 0.65);
        parts.push(
          `M${fmt(cx)},${fmt(cy - reach)}L${fmt(cx + reach)},${fmt(cy)}L${fmt(cx)},${fmt(cy + reach)}L${fmt(cx - reach)},${fmt(cy)}z`
        );
      }
    }
  }
  return parts.join('');
}

function buildSingleFinderEyePath(
  ox: number,
  oy: number,
  eyeStyle: EyeStyle,
  inkTrimPct: number,
  cornerPosition: 'tl' | 'tr' | 'bl'
): string {
  const trim = Math.max(0, Math.min(0.28, inkTrimPct / 100));
  const halfTrim = trim / 2;

  if (eyeStyle === 'circle') {
    const cx = ox + 3.5;
    const cy = oy + 3.5;
    const outerR = 3.5 - halfTrim;
    const innerHoleR = 2.5 + halfTrim;
    const coreR = 1.5 - halfTrim;
    return `${circlePath(cx, cy, outerR)}${circlePath(cx, cy, innerHoleR)}${circlePath(cx, cy, coreR)}`;
  }

  if (eyeStyle === 'rounded') {
    const outer = roundedRectPath(
      ox + halfTrim,
      oy + halfTrim,
      7 - trim,
      7 - trim,
      1.75
    );
    const hole = roundedRectPath(
      ox + 1 - halfTrim,
      oy + 1 - halfTrim,
      5 + trim,
      5 + trim,
      1.05
    );
    const core = roundedRectPath(
      ox + 2 + halfTrim,
      oy + 2 + halfTrim,
      3 - trim,
      3 - trim,
      0.85
    );
    return `${outer}${hole}${core}`;
  }

  if (eyeStyle === 'leaf') {
    // Inner-facing corner stays crisp (0 radius), outer three corners rounded
    const outerRadii: [number, number, number, number] =
      cornerPosition === 'tl'
        ? [2.1, 2.1, 0.2, 2.1]
        : cornerPosition === 'tr'
          ? [2.1, 2.1, 2.1, 0.2]
          : [2.1, 0.2, 2.1, 2.1];
    const holeRadii: [number, number, number, number] =
      cornerPosition === 'tl'
        ? [1.3, 1.3, 0.1, 1.3]
        : cornerPosition === 'tr'
          ? [1.3, 1.3, 1.3, 0.1]
          : [1.3, 0.1, 1.3, 1.3];
    const coreRadii: [number, number, number, number] =
      cornerPosition === 'tl'
        ? [1.0, 1.0, 0.1, 1.0]
        : cornerPosition === 'tr'
          ? [1.0, 1.0, 1.0, 0.1]
          : [1.0, 0.1, 1.0, 1.0];

    const outer = customCornerRectPath(ox + halfTrim, oy + halfTrim, 7 - trim, 7 - trim, outerRadii);
    const hole = customCornerRectPath(ox + 1 - halfTrim, oy + 1 - halfTrim, 5 + trim, 5 + trim, holeRadii);
    const core = customCornerRectPath(ox + 2 + halfTrim, oy + 2 + halfTrim, 3 - trim, 3 - trim, coreRadii);
    return `${outer}${hole}${core}`;
  }

  // Standard sharp square finder eye
  const outer = roundedRectPath(ox + halfTrim, oy + halfTrim, 7 - trim, 7 - trim, 0);
  const hole = roundedRectPath(ox + 1 - halfTrim, oy + 1 - halfTrim, 5 + trim, 5 + trim, 0);
  const core = roundedRectPath(ox + 2 + halfTrim, oy + 2 + halfTrim, 3 - trim, 3 - trim, 0);
  return `${outer}${hole}${core}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildCenterLogoSvg(
  count: number,
  margin: number,
  fgColor: string,
  bgColor: string,
  transparentBg: boolean,
  logo: LogoConfig,
  sizeMmSeed: number,
  trimSeed: number
): string {
  if (!hasActiveLogo(logo)) return '';

  const center = margin + count / 2;
  const logoUnits = count * (logo.sizePct / 100);
  const x = center - logoUnits / 2;
  const y = center - logoUnits / 2;
  const radius =
    logo.frameShape === 'circle'
      ? logoUnits / 2
      : logo.frameShape === 'rounded'
        ? logoUnits * 0.2
        : 0;

  const elements: string[] = [];

  // Optional clean border frame around logo zone
  if (logo.showBorder && logo.mode !== 'monogram') {
    const fill = transparentBg ? 'none' : bgColor;
    if (logo.frameShape === 'circle') {
      elements.push(
        `<circle cx="${fmt(center)}" cy="${fmt(center)}" r="${fmt(logoUnits / 2)}" fill="${fill}" stroke="${fgColor}" stroke-width="${fmt(Math.max(0.18, logoUnits * 0.045))}"/>`
      );
    } else {
      elements.push(
        `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(logoUnits)}" height="${fmt(logoUnits)}" rx="${fmt(radius)}" fill="${fill}" stroke="${fgColor}" stroke-width="${fmt(Math.max(0.18, logoUnits * 0.045))}"/>`
      );
    }
  }

  if (logo.mode === 'monogram') {
    const label = escapeXml(logo.monogramText.trim().slice(0, 3).toUpperCase());
    const fontSize = label.length === 1 ? logoUnits * 0.56 : label.length === 2 ? logoUnits * 0.44 : logoUnits * 0.34;
    if (logo.frameShape === 'circle') {
      elements.push(
        `<circle cx="${fmt(center)}" cy="${fmt(center)}" r="${fmt(logoUnits / 2)}" fill="${logo.monogramBgColor}"/>`
      );
    } else {
      elements.push(
        `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(logoUnits)}" height="${fmt(logoUnits)}" rx="${fmt(radius)}" fill="${logo.monogramBgColor}"/>`
      );
    }
    elements.push(
      `<text x="${fmt(center)}" y="${fmt(center + fontSize * 0.35)}" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="${fmt(fontSize)}" fill="${logo.monogramFgColor}">${label}</text>`
    );
  } else if (logo.mode === 'icon') {
    const preset = PRESET_LOGO_ICONS.find((p) => p.id === logo.iconId) ?? PRESET_LOGO_ICONS[0];
    const innerPad = logoUnits * 0.2;
    const iconBox = logoUnits - innerPad * 2;
    const scale = iconBox / 24;
    const ix = x + innerPad;
    const iy = y + innerPad;
    const pathsMarkup = preset.paths
      .map(
        (d) =>
          `<path d="${d}" fill="none" stroke="${fgColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`
      )
      .join('');
    elements.push(
      `<g transform="translate(${fmt(ix)},${fmt(iy)}) scale(${fmt(scale)})">${pathsMarkup}</g>`
    );
  } else if (logo.mode === 'upload' && logo.uploadedDataUrl) {
    const innerPad = logo.showBorder ? logoUnits * 0.14 : 0;
    const imgSize = logoUnits - innerPad * 2;
    const imgX = x + innerPad;
    const imgY = y + innerPad;
    const clipId = `qr-logo-clip-${logo.frameShape}-${Math.round(sizeMmSeed * 10)}-${trimSeed}`;
    const clipElem =
      logo.frameShape === 'circle'
        ? `<clipPath id="${clipId}"><circle cx="${fmt(center)}" cy="${fmt(center)}" r="${fmt(imgSize / 2)}"/></clipPath>`
        : logo.frameShape === 'rounded'
          ? `<clipPath id="${clipId}"><rect x="${fmt(imgX)}" y="${fmt(imgY)}" width="${fmt(imgSize)}" height="${fmt(imgSize)}" rx="${fmt(imgSize * 0.18)}"/></clipPath>`
          : '';
    if (clipElem) elements.push(`<defs>${clipElem}</defs>`);
    const clipAttr = clipElem ? ` clip-path="url(#${clipId})"` : '';
    elements.push(
      `<image href="${escapeXml(logo.uploadedDataUrl)}" x="${fmt(imgX)}" y="${fmt(imgY)}" width="${fmt(imgSize)}" height="${fmt(imgSize)}" preserveAspectRatio="xMidYMid slice"${clipAttr}/>`
    );
  }

  return elements.join('');
}

export function createSvgString(
  matrix: boolean[][],
  config: Pick<
    QrRenderConfig,
    'quietZone' | 'inkTrimPct' | 'fgColor' | 'bgColor' | 'transparentBg' | 'printSizeMm' | 'style'
  >,
  physicalUnits: boolean
): string {
  const count = matrix.length;
  const totalUnits = count + config.quietZone * 2;
  const style = config.style;
  const eyeColor = style.eyeColor || config.fgColor;
  const customEyes = style.eyeStyle !== 'square' || eyeColor !== config.fgColor;
  const customData = style.moduleShape !== 'square';
  const separateFinders = customEyes || customData;

  const dataPath = buildDataModulesPath(
    matrix,
    config.quietZone,
    config.inkTrimPct,
    style,
    separateFinders
  );

  let eyesPathMarkup = '';
  if (separateFinders) {
    const tl = buildSingleFinderEyePath(config.quietZone, config.quietZone, style.eyeStyle, config.inkTrimPct, 'tl');
    const tr = buildSingleFinderEyePath(
      config.quietZone + count - 7,
      config.quietZone,
      style.eyeStyle,
      config.inkTrimPct,
      'tr'
    );
    const bl = buildSingleFinderEyePath(
      config.quietZone,
      config.quietZone + count - 7,
      style.eyeStyle,
      config.inkTrimPct,
      'bl'
    );
    eyesPathMarkup = `<path d="${tl}${tr}${bl}" fill="${eyeColor}" fill-rule="evenodd"/>`;
  }

  const bgRect = config.transparentBg
    ? ''
    : `<rect width="${totalUnits}" height="${totalUnits}" fill="${config.bgColor}"/>`;

  const sizeAttrs = physicalUnits
    ? `width="${config.printSizeMm}mm" height="${config.printSizeMm}mm"`
    : `width="100%" height="100%"`;

  const useCrispEdges =
    style.moduleShape === 'square' &&
    style.eyeStyle === 'square' &&
    !hasActiveLogo(style.logo);

  const shapeRendering = useCrispEdges ? 'shape-rendering="crispEdges"' : 'shape-rendering="geometricPrecision"';

  const logoMarkup = buildCenterLogoSvg(
    count,
    config.quietZone,
    config.fgColor,
    config.bgColor,
    config.transparentBg,
    style.logo,
    config.printSizeMm,
    config.inkTrimPct
  );

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalUnits} ${totalUnits}" ${sizeAttrs} ${shapeRendering}>`,
    bgRect,
    `<path d="${dataPath}" fill="${config.fgColor}"/>`,
    eyesPathMarkup,
    logoMarkup,
    `</svg>`,
  ].join('');
}

function classifyReadability(modulePitchMm: number): {
  grade: ReadabilityGrade;
  label: string;
  detail: string;
  minDpi: number;
} {
  if (modulePitchMm >= 0.4) {
    return {
      grade: 'optimal',
      label: 'Optimal Print Pitch',
      detail: 'Scans effortlessly across home inkjets, office lasers, and older smartphone cameras.',
      minDpi: 300,
    };
  }
  if (modulePitchMm >= 0.28) {
    return {
      grade: 'safe',
      label: 'Standard Print-Safe',
      detail: 'Clean on 300+ DPI laser or commercial print on smooth uncoated CV paper.',
      minDpi: 300,
    };
  }
  if (modulePitchMm >= 0.21) {
    return {
      grade: 'precision',
      label: 'Micro-Print Precision',
      detail: 'Requires 600+ DPI print, crisp matte/coated stock, and 6–12% ink-bleed trim.',
      minDpi: 600,
    };
  }
  return {
    grade: 'critical',
    label: 'Below Safe Print Limit',
    detail: 'Squares are too small for standard paper fiber. Increase print size or shorten payload.',
    minDpi: 1200,
  };
}

export function generateQrCode(config: QrRenderConfig): QrResult | QrErrorResult {
  const text = config.payload.trim();
  if (!text) {
    return { ok: false, error: 'Enter a URL, contact card, or text to generate your QR code.' };
  }

  try {
    const qr = qrcode(0, config.ecc);
    qr.addData(text);
    qr.make();

    const moduleCount = qr.getModuleCount();
    const matrix: boolean[][] = [];
    for (let r = 0; r < moduleCount; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < moduleCount; c++) {
        row.push(qr.isDark(r, c));
      }
      matrix.push(row);
    }

    const version = getQrVersion(moduleCount);
    const totalUnits = moduleCount + config.quietZone * 2;
    const modulePitchMm = config.printSizeMm / totalUnits;
    const codeAreaMm = modulePitchMm * moduleCount;
    const quietZoneMm = modulePitchMm * config.quietZone;

    // Estimate occluded data area ratio vs ECC recovery budget
    let occludedCount = 0;
    let totalDataAreaCount = 0;
    const activeLogo = hasActiveLogo(config.style.logo);
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (isFinderCell(r, c, moduleCount)) continue;
        totalDataAreaCount++;
        if (activeLogo && isInsideLogoCutout(r, c, moduleCount, config.style.logo)) {
          occludedCount++;
        }
      }
    }
    const logoOcclusionPct =
      activeLogo && totalDataAreaCount > 0 ? (occludedCount / totalDataAreaCount) * 100 : 0;
    const eccCapacityPct = ECC_RECOVERY_PCT[config.ecc];
    // Leave at least a modest margin below theoretical max recovery because format/timing info adds overhead
    const logoEccSafe = !activeLogo || logoOcclusionPct <= eccCapacityPct * 0.85;

    const effectiveBg = config.transparentBg ? '#FFFFFF' : config.bgColor;
    const contrastRatio = computeContrastRatio(config.fgColor, effectiveBg);
    const encodingType = detectEncodingType(text);
    const readabilityInfo = classifyReadability(modulePitchMm);

    const dotsPerModuleAt300Dpi = (modulePitchMm / 25.4) * 300;
    const dotsPerModuleAt600Dpi = (modulePitchMm / 25.4) * 600;

    return {
      ok: true,
      matrix,
      svgMarkup: createSvgString(matrix, config, false),
      svgExportMarkup: createSvgString(matrix, config, true),
      metrics: {
        moduleCount,
        version,
        totalUnits,
        modulePitchMm,
        codeAreaMm,
        quietZoneMm,
        contrastRatio,
        encodingType,
        readability: readabilityInfo.grade,
        readabilityLabel: readabilityInfo.label,
        readabilityDetail: readabilityInfo.detail,
        minPrinterDpi: readabilityInfo.minDpi,
        dotsPerModuleAt300Dpi,
        dotsPerModuleAt600Dpi,
        logoOcclusionPct,
        eccCapacityPct,
        logoEccSafe,
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Payload exceeds maximum QR capacity. Shorten the text or reduce Error Correction.',
    };
  }
}

function tryGetVersion(text: string, ecc: ErrorCorrectionLevel): number | null {
  try {
    const qr = qrcode(0, ecc);
    qr.addData(text);
    qr.make();
    return getQrVersion(qr.getModuleCount());
  } catch {
    return null;
  }
}

export function analyzeUrlOptimizations(
  payload: string,
  ecc: ErrorCorrectionLevel
): OptimizationSuggestion[] {
  const trimmed = payload.trim();
  if (!trimmed) return [];
  const currentVersion = tryGetVersion(trimmed, ecc);
  if (currentVersion === null) return [];

  const suggestions: OptimizationSuggestion[] = [];
  const candidates: Array<{
    id: string;
    label: string;
    description: string;
    nextValue: string;
    caution?: string;
  }> = [];

  if (/^https:\/\//i.test(trimmed)) {
    candidates.push({
      id: 'strip-https',
      label: 'Use http:// prefix',
      description: 'Saves 1 character if your server redirects HTTP to HTTPS automatically.',
      nextValue: trimmed.replace(/^https:\/\//i, 'http://'),
    });
  }

  if (/^https?:\/\//i.test(trimmed)) {
    const bare = trimmed.replace(/^https?:\/\//i, '');
    candidates.push({
      id: 'bare-domain',
      label: 'Strip protocol (bare URL)',
      description: 'Modern iOS & Android cameras open bare domains, though some older scanners treat them as plain text.',
      nextValue: bare,
      caution: 'Test on older QR readers if broad compatibility is required.',
    });
  }

  if (trimmed !== trimmed.toUpperCase()) {
    const upper = trimmed.toUpperCase();
    candidates.push({
      id: 'uppercase-alphanumeric',
      label: 'Uppercase Alphanumeric mode',
      description: 'Switches QR encoding from 8-bit Byte to 5.5-bit Alphanumeric mode (~31% fewer bits).',
      nextValue: upper,
      caution: 'URL paths can be case-sensitive; test that the uppercase link resolves before printing.',
    });

    if (/^https?:\/\//i.test(trimmed)) {
      const bareUpper = trimmed.replace(/^https?:\/\//i, '').toUpperCase();
      if (bareUpper !== upper) {
        candidates.push({
          id: 'bare-uppercase',
          label: 'Bare + Uppercase ultra-compact',
          description: 'Combines protocol removal with 5.5-bit Alphanumeric encoding for minimum density.',
          nextValue: bareUpper,
          caution: 'Verify that both bare domain scanning and uppercase path routing work on your target shortlink.',
        });
      }
    }
  }

  for (const cand of candidates) {
    if (cand.nextValue === trimmed) continue;
    const nextVersion = tryGetVersion(cand.nextValue, ecc);
    if (nextVersion !== null && nextVersion < currentVersion) {
      suggestions.push({
        ...cand,
        currentVersion,
        nextVersion,
        moduleDelta: (currentVersion - nextVersion) * 4,
      });
    }
  }

  return suggestions;
}

export async function renderQrToPngBlob(
  matrix: boolean[][],
  config: Pick<
    QrRenderConfig,
    'quietZone' | 'inkTrimPct' | 'fgColor' | 'bgColor' | 'transparentBg' | 'printSizeMm' | 'style'
  >,
  pixelSize: number
): Promise<Blob> {
  const svg = createSvgString(matrix, config, false);
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = pixelSize;
      canvas.height = pixelSize;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.imageSmoothingEnabled =
        config.style.moduleShape !== 'square' || config.style.eyeStyle !== 'square';
      ctx.clearRect(0, 0, pixelSize, pixelSize);
      ctx.drawImage(img, 0, 0, pixelSize, pixelSize);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('PNG export failed'));
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('SVG rasterization failed'));
    };
    img.src = url;
  });
}
