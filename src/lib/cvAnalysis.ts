import type { CvMetrics, HistogramBin, VerificationReport } from "../types";

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function computeAspectRatio(w: number, h: number): string {
  if (!w || !h) return "Unknown";
  const d = gcd(w, h);
  const rw = Math.round(w / d);
  const rh = Math.round(h / d);
  if (rw > 32 || rh > 32) {
    return `${(w / h).toFixed(2)}:1`;
  }
  return `${rw}:${rh}`;
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
  );
}

function rgbToSaturation(r: number, g: number, b: number): number {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  if (max === 0) return 0;
  return ((max - min) / max) * 100;
}

export function hammingDistanceHex(h1: string, h2: string): number {
  if (!h1 || !h2 || h1.length !== h2.length) return 64;
  let dist = 0;
  for (let i = 0; i < h1.length; i++) {
    const x = parseInt(h1[i], 16) ^ parseInt(h2[i], 16);
    dist += (x & 1) + ((x >> 1) & 1) + ((x >> 2) & 1) + ((x >> 3) & 1);
  }
  return dist;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image for computer vision analysis."));
    img.src = src;
  });
}

function computeDHash(img: HTMLImageElement): string {
  const canvas = document.createElement("canvas");
  canvas.width = 9;
  canvas.height = 8;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "0000000000000000";
  ctx.drawImage(img, 0, 0, 9, 8);
  const data = ctx.getImageData(0, 0, 9, 8).data;
  let bits = "";
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const i1 = (y * 9 + x) * 4;
      const i2 = (y * 9 + x + 1) * 4;
      const g1 = 0.299 * data[i1] + 0.587 * data[i1 + 1] + 0.114 * data[i1 + 2];
      const g2 = 0.299 * data[i2] + 0.587 * data[i2 + 1] + 0.114 * data[i2 + 2];
      bits += g1 > g2 ? "1" : "0";
    }
  }
  let hex = "";
  for (let i = 0; i < 64; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

async function computeEla(
  img: HTMLImageElement
): Promise<{ dataUrl: string; meanDiff: number; highVarianceRatio: number }> {
  const maxDim = 480;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const origCanvas = document.createElement("canvas");
  origCanvas.width = w;
  origCanvas.height = h;
  const origCtx = origCanvas.getContext("2d");
  if (!origCtx) return { dataUrl: "", meanDiff: 0, highVarianceRatio: 0 };

  origCtx.drawImage(img, 0, 0, w, h);
  const origData = origCtx.getImageData(0, 0, w, h);

  // Re-compress at 75% JPEG quality
  const resavedUrl = origCanvas.toDataURL("image/jpeg", 0.75);
  const resavedImg = await loadImage(resavedUrl);

  const compCanvas = document.createElement("canvas");
  compCanvas.width = w;
  compCanvas.height = h;
  const compCtx = compCanvas.getContext("2d");
  if (!compCtx) return { dataUrl: "", meanDiff: 0, highVarianceRatio: 0 };
  compCtx.drawImage(resavedImg, 0, 0, w, h);
  const compData = compCtx.getImageData(0, 0, w, h);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext("2d");
  if (!outCtx) return { dataUrl: "", meanDiff: 0, highVarianceRatio: 0 };
  const outImg = outCtx.createImageData(w, h);

  const amplification = 12;
  let totalDiff = 0;
  let highCount = 0;
  const pixelCount = w * h;

  for (let i = 0; i < origData.data.length; i += 4) {
    const dr = Math.abs(origData.data[i] - compData.data[i]);
    const dg = Math.abs(origData.data[i + 1] - compData.data[i + 1]);
    const db = Math.abs(origData.data[i + 2] - compData.data[i + 2]);
    const avg = (dr + dg + db) / 3;
    totalDiff += avg;
    if (avg > 12) highCount++;

    // Render with electric blue -> cyan -> bright white heatmap for forensic clarity
    const v = Math.min(255, avg * amplification);
    outImg.data[i] = Math.round(Math.max(0, v - 120) * 1.8); // R spikes at high error
    outImg.data[i + 1] = Math.round(v * 0.78); // G
    outImg.data[i + 2] = Math.round(Math.min(255, 22 + v * 1.15)); // B base
    outImg.data[i + 3] = 255;
  }

  outCtx.putImageData(outImg, 0, 0);
  return {
    dataUrl: outCanvas.toDataURL("image/png"),
    meanDiff: Number((totalDiff / pixelCount).toFixed(2)),
    highVarianceRatio: Number(((highCount / pixelCount) * 100).toFixed(1)),
  };
}

export async function analyzeImageCV(
  imageDataUrl: string,
  fileMeta: { type: string; size: number },
  existingReports: VerificationReport[] = []
): Promise<CvMetrics> {
  const img = await loadImage(imageDataUrl);
  const naturalW = img.naturalWidth;
  const naturalH = img.naturalHeight;

  // Downsample for fast pixel statistics & sharpness
  const sampleMax = 240;
  const scale = Math.min(1, sampleMax / Math.max(naturalW, naturalH));
  const sw = Math.max(16, Math.round(naturalW * scale));
  const sh = Math.max(16, Math.round(naturalH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable for image analysis.");
  }
  ctx.drawImage(img, 0, 0, sw, sh);
  const pixels = ctx.getImageData(0, 0, sw, sh).data;

  const numBins = 32;
  const rBins = new Array<number>(numBins).fill(0);
  const gBins = new Array<number>(numBins).fill(0);
  const bBins = new Array<number>(numBins).fill(0);
  const lBins = new Array<number>(numBins).fill(0);

  let lumaSum = 0;
  let satSum = 0;
  const gray = new Float32Array(sw * sh);
  const colorBuckets = new Map<string, { r: number; g: number; b: number; count: number }>();

  const totalPixels = sw * sh;
  for (let i = 0; i < totalPixels; i++) {
    const idx = i * 4;
    const r = pixels[idx];
    const g = pixels[idx + 1];
    const b = pixels[idx + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = luma;
    lumaSum += luma;
    satSum += rgbToSaturation(r, g, b);

    rBins[Math.min(numBins - 1, Math.floor(r / 8))]++;
    gBins[Math.min(numBins - 1, Math.floor(g / 8))]++;
    bBins[Math.min(numBins - 1, Math.floor(b / 8))]++;
    lBins[Math.min(numBins - 1, Math.floor(luma / 8))]++;

    // Quantize to 32-step grid for dominant colors
    const qr = Math.floor(r / 32) * 32;
    const qg = Math.floor(g / 32) * 32;
    const qb = Math.floor(b / 32) * 32;
    const key = `${qr}-${qg}-${qb}`;
    const existing = colorBuckets.get(key);
    if (existing) {
      existing.r += r;
      existing.g += g;
      existing.b += b;
      existing.count++;
    } else {
      colorBuckets.set(key, { r, g, b, count: 1 });
    }
  }

  const avgBrightness = lumaSum / totalPixels;
  let varSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    const d = gray[i] - avgBrightness;
    varSum += d * d;
  }
  const contrastStdDev = Math.sqrt(varSum / totalPixels);

  // Laplacian sharpness variance
  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const c = gray[y * sw + x];
      const lap =
        gray[(y - 1) * sw + x] +
        gray[(y + 1) * sw + x] +
        gray[y * sw + x - 1] +
        gray[y * sw + x + 1] -
        4 * c;
      lapSum += lap;
      lapSqSum += lap * lap;
      lapCount++;
    }
  }
  const lapMean = lapSum / Math.max(1, lapCount);
  const lapVariance = lapSqSum / Math.max(1, lapCount) - lapMean * lapMean;
  const sharpnessScore = Math.round(Math.min(100, Math.max(0, (Math.sqrt(Math.max(0, lapVariance)) / 36) * 100)));

  let qualityLabel: "High" | "Moderate" | "Low" = "Moderate";
  const megapixels = (naturalW * naturalH) / 1_000_000;
  if (megapixels >= 0.9 && sharpnessScore >= 40 && contrastStdDev >= 35) {
    qualityLabel = "High";
  } else if (megapixels < 0.25 || sharpnessScore < 20) {
    qualityLabel = "Low";
  }

  const histogram: HistogramBin[] = Array.from({ length: numBins }, (_, i) => ({
    bucket: i * 8,
    r: Number(((rBins[i] / totalPixels) * 100).toFixed(2)),
    g: Number(((gBins[i] / totalPixels) * 100).toFixed(2)),
    b: Number(((bBins[i] / totalPixels) * 100).toFixed(2)),
    luma: Number(((lBins[i] / totalPixels) * 100).toFixed(2)),
  }));

  const dominantColors = Array.from(colorBuckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((c) => ({
      hex: rgbToHex(c.r / c.count, c.g / c.count, c.b / c.count),
      percentage: Number(((c.count / totalPixels) * 100).toFixed(1)),
    }));

  const perceptualHash = computeDHash(img);
  const ela = await computeEla(img);

  // Check duplicate/near-duplicate images against saved history using dHash Hamming distance
  const duplicateMatches = existingReports
    .filter((r) => Boolean(r.cvMetrics?.perceptualHash))
    .map((r) => {
      const dist = hammingDistanceHex(perceptualHash, r.cvMetrics!.perceptualHash);
      const similarity = Math.round(((64 - dist) / 64) * 100);
      return { id: r.id, headline: r.headline, hammingDistance: dist, similarity };
    })
    .filter((m) => m.hammingDistance <= 12)
    .sort((a, b) => a.hammingDistance - b.hammingDistance)
    .slice(0, 3);

  const cleanFormat = fileMeta.type.replace(/^image\//, "").toUpperCase();

  return {
    width: naturalW,
    height: naturalH,
    aspectRatio: computeAspectRatio(naturalW, naturalH),
    format: cleanFormat === "JPEG" ? "JPG / JPEG" : cleanFormat,
    fileSizeBytes: fileMeta.size,
    fileSizeLabel: formatBytes(fileMeta.size),
    avgBrightness: Math.round(avgBrightness),
    contrastStdDev: Math.round(contrastStdDev),
    avgSaturation: Math.round(satSum / totalPixels),
    sharpnessScore,
    qualityLabel,
    dominantColors,
    histogram,
    perceptualHash,
    elaDataUrl: ela.dataUrl,
    elaMeanDiff: ela.meanDiff,
    elaHighVarianceRatio: ela.highVarianceRatio,
    duplicateMatches,
  };
}

export async function createThumbnailDataUrl(imageDataUrl: string, maxWidth = 640): Promise<string> {
  try {
    const img = await loadImage(imageDataUrl);
    const scale = Math.min(1, maxWidth / img.naturalWidth);
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return imageDataUrl;
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.78);
  } catch {
    return imageDataUrl;
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}
