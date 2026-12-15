export type LogoCropMode = 'auto-center' | 'fill-square';

export interface ProcessedLogoResult {
  dataUrl: string;
  sourceWidth: number;
  sourceHeight: number;
  trimmedMargins: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode uploaded image.'));
    img.src = src;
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

  const hasTransparentCorners = corners.some((c) => c[3] < 20);

  let bgColor: [number, number, number] | null = null;
  if (!hasTransparentCorners) {
    const c0: [number, number, number] = [corners[0][0], corners[0][1], corners[0][2]];
    const uniformCorners = corners.every(
      (c) => c[3] >= 240 && rgbDist([c[0], c[1], c[2]], c0) < 20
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
        isContent = a > 16;
      } else if (bgColor) {
        isContent = a > 16 && rgbDist([r, g, b], bgColor) > 26;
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
 * Automatically detects empty margins/backgrounds, crops, and centers any
 * uploaded logo into a crisp 512x512 1:1 PNG so it aligns identically across
 * SVG, PNG, Figma, Illustrator, and print PDF exports.
 */
export async function processUploadedLogoImage(
  sourceDataUrl: string,
  cropMode: LogoCropMode
): Promise<ProcessedLogoResult> {
  const img = await loadImage(sourceDataUrl);
  const srcW = Math.max(1, img.naturalWidth || 512);
  const srcH = Math.max(1, img.naturalHeight || 512);

  // Probe canvas capped at 512px for fast bounding-box detection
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

  // Map probe bounding box back to full natural image coordinates
  const bx = bounds.bx / probeScale;
  const by = bounds.by / probeScale;
  const bw = bounds.bw / probeScale;
  const bh = bounds.bh / probeScale;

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
    // Take centered 1:1 square from the detected content box
    const side = Math.min(bw, bh);
    const sx = bx + (bw - side) / 2;
    const sy = by + (bh - side) / 2;
    outCtx.drawImage(img, sx, sy, side, side, 0, 0, OUT_SIZE, OUT_SIZE);
  } else {
    // Auto-center fit: scale trimmed artwork proportionally into centered 1:1 canvas
    const inset = bounds.trimmed ? OUT_SIZE * 0.04 : 0;
    const maxDraw = OUT_SIZE - inset * 2;
    const fitScale = Math.min(maxDraw / bw, maxDraw / bh);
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
