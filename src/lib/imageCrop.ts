export type LogoCropMode = 'auto-center' | 'fill-square';

export interface ProcessedLogoResult {
  dataUrl: string;
  sourceWidth: number;
  sourceHeight: number;
  trimmedMargins: boolean;
}

/**
 * Ensures SVG data URLs lacking explicit pixel dimensions render at crisp 512px
 * instead of browser-default 300x150 before raster/bounds analysis.
 */
function normalizeSvgDataUrl(dataUrl: string): string {
  if (!dataUrl.startsWith('data:image/svg+xml')) return dataUrl;
  try {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return dataUrl;
    const header = dataUrl.slice(0, commaIdx);
    const body = dataUrl.slice(commaIdx + 1);
    const isBase64 = header.includes(';base64');
    const svgText = isBase64 ? atob(body) : decodeURIComponent(body);

    const hasWidth = /<svg[^>]*\bwidth\s*=/i.test(svgText);
    const hasHeight = /<svg[^>]*\bheight\s*=/i.test(svgText);
    if (hasWidth && hasHeight) return dataUrl;

    const patched = svgText.replace(/<svg\b([^>]*)>/i, (_m, attrs: string) => {
      const cleaned = attrs
        .replace(/\bwidth\s*=\s*["'][^"']*["']/gi, '')
        .replace(/\bheight\s*=\s*["'][^"']*["']/gi, '');
      return `<svg${cleaned} width="512" height="512">`;
    });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(patched)}`;
  } catch {
    return dataUrl;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode uploaded image.'));
    img.src = normalizeSvgDataUrl(src);
  });
}

function rgbDist(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function detectContentBounds(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): {
  bx: number;
  by: number;
  bw: number;
  bh: number;
  bgFill: string | null;
  trimmed: boolean;
} {
  const { data } = ctx.getImageData(0, 0, w, h);

  const sample = (x: number, y: number): [number, number, number, number] => {
    const idx = (y * w + x) * 4;
    return [data[idx], data[idx + 1], data[idx + 2], data[idx + 3]];
  };

  const corners = [
    sample(0, 0),
    sample(w - 1, 0),
    sample(0, h - 1),
    sample(w - 1, h - 1),
  ];

  const hasTransparentCorners = corners.some((c) => c[3] < 24);

  let bgColor: [number, number, number] | null = null;
  if (!hasTransparentCorners) {
    const c0: [number, number, number] = [corners[0][0], corners[0][1], corners[0][2]];
    const uniformCorners = corners.every(
      (c) => c[3] >= 235 && rgbDist([c[0], c[1], c[2]], c0) < 30
    );
    if (uniformCorners) {
      bgColor = c0;
    }
  }

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      let isContent = false;
      if (hasTransparentCorners) {
        isContent = a > 12;
      } else if (bgColor) {
        isContent = a > 12 && rgbDist([r, g, b], bgColor) > 34;
      } else {
        isContent = true;
      }

      if (isContent) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return {
      bx: 0,
      by: 0,
      bw: w,
      bh: h,
      bgFill: bgColor ? `rgb(${bgColor[0]},${bgColor[1]},${bgColor[2]})` : null,
      trimmed: false,
    };
  }

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const trimmed = bw < w * 0.97 || bh < h * 0.97;

  return {
    bx: minX,
    by: minY,
    bw,
    bh,
    bgFill: bgColor ? `rgb(${bgColor[0]},${bgColor[1]},${bgColor[2]})` : null,
    trimmed,
  };
}

/**
 * Automatically trims blank margins, preserves full artwork aspect ratio,
 * and centers the uploaded logo inside a crisp 512x512 1:1 PNG.
 */
export async function processUploadedLogoImage(
  sourceDataUrl: string,
  cropMode: LogoCropMode
): Promise<ProcessedLogoResult> {
  const img = await loadImage(sourceDataUrl);
  const srcW = Math.max(1, img.naturalWidth || 512);
  const srcH = Math.max(1, img.naturalHeight || 512);

  const probeScale = Math.min(1, 512 / Math.max(srcW, srcH));
  const probeW = Math.max(1, Math.round(srcW * probeScale));
  const probeH = Math.max(1, Math.round(srcH * probeScale));

  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = probeW;
  probeCanvas.height = probeH;
  const probeCtx = probeCanvas.getContext('2d');
  if (!probeCtx) {
    return { dataUrl: sourceDataUrl, sourceWidth: srcW, sourceHeight: srcH, trimmedMargins: false };
  }
  probeCtx.drawImage(img, 0, 0, probeW, probeH);

  const bounds = detectContentBounds(probeCtx, probeW, probeH);

  // Add a 1-pixel safety pad in source space so anti-aliased edge pixels are never clipped
  const padPx = 1 / probeScale;
  const bx = Math.max(0, bounds.bx / probeScale - padPx);
  const by = Math.max(0, bounds.by / probeScale - padPx);
  const bw = Math.min(srcW - bx, bounds.bw / probeScale + padPx * 2);
  const bh = Math.min(srcH - by, bounds.bh / probeScale + padPx * 2);

  const OUT_SIZE = 512;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = OUT_SIZE;
  outCanvas.height = OUT_SIZE;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) {
    return { dataUrl: sourceDataUrl, sourceWidth: srcW, sourceHeight: srcH, trimmedMargins: false };
  }

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';

  if (bounds.bgFill) {
    outCtx.fillStyle = bounds.bgFill;
    outCtx.fillRect(0, 0, OUT_SIZE, OUT_SIZE);
  } else {
    outCtx.clearRect(0, 0, OUT_SIZE, OUT_SIZE);
  }

  if (cropMode === 'fill-square') {
    const side = Math.min(bw, bh);
    const sx = bx + (bw - side) / 2;
    const sy = by + (bh - side) / 2;
    outCtx.drawImage(img, sx, sy, side, side, 0, 0, OUT_SIZE, OUT_SIZE);
  } else {
    // Fit the entire trimmed logo proportionally, dead-centered in 512x512
    const fitScale = Math.min(OUT_SIZE / bw, OUT_SIZE / bh);
    const drawW = bw * fitScale;
    const drawH = bh * fitScale;
    const dx = (OUT_SIZE - drawW) / 2;
    const dy = (OUT_SIZE - drawH) / 2;
    outCtx.drawImage(img, bx, by, bw, bh, dx, dy, drawW, drawH);
  }

  return {
    dataUrl: outCanvas.toDataURL('image/png'),
    sourceWidth: srcW,
    sourceHeight: srcH,
    trimmedMargins: bounds.trimmed,
  };
}
