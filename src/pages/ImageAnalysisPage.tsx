import { useRef, useState } from "react";
import { UploadCloud, Loader2, ScanEye, AlertCircle, Info, CopyCheck } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import type { CvMetrics, VerificationReport, VisionAnalysis } from "../types";
import { analyzeImageCV, createThumbnailDataUrl, fileToDataUrl } from "../lib/cvAnalysis";

interface ImageAnalysisPageProps {
  existingReports: VerificationReport[];
}

export function ImageAnalysisPage({ existingReports }: ImageAnalysisPageProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [cvMetrics, setCvMetrics] = useState<CvMetrics | null>(null);
  const [vision, setVision] = useState<VisionAnalysis | null>(null);
  const [viewMode, setViewMode] = useState<"original" | "ela">("original");
  const [loadingCv, setLoadingCv] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (selected: File | null) => {
    setError(null);
    setVision(null);
    if (!selected) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(selected.type.toLowerCase())) {
      setError("Please upload a JPG, JPEG, PNG, or WEBP image.");
      return;
    }
    setLoadingCv(true);
    try {
      const dataUrl = await fileToDataUrl(selected);
      setFile(selected);
      setPreview(dataUrl);
      const metrics = await analyzeImageCV(dataUrl, { type: selected.type, size: selected.size }, existingReports);
      setCvMetrics(metrics);
      setViewMode("original");
    } catch (err: any) {
      setError(err?.message || "Could not analyze image pixels.");
    } finally {
      setLoadingCv(false);
    }
  };

  const runDeepVisionAi = async () => {
    if (!file || !preview || !cvMetrics) return;
    setLoadingAi(true);
    setError(null);
    try {
      const payloadImage = await createThumbnailDataUrl(preview, 1280);
      const res = await fetch("/api/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: payloadImage,
          mimeType: file.type,
          fileName: file.name,
          cvMetrics: {
            width: cvMetrics.width,
            height: cvMetrics.height,
            sharpnessScore: cvMetrics.sharpnessScore,
            avgBrightness: cvMetrics.avgBrightness,
            elaMeanDiff: cvMetrics.elaMeanDiff,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Vision AI inspection failed.");
      setVision(data.visionAnalysis);
    } catch (err: any) {
      setError(err?.message || "Failed to run AI visual inspection.");
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">Computer Vision & Image Analysis</h1>
        <p className="text-sm text-slate-400 max-w-3xl">
          Inspect dimensions, format, color distribution, sharpness, Error Level Analysis (ELA) compression anomalies, perceptual hash duplicate matches, and optional multimodal AI scene inspection.
        </p>
      </div>

      {/* Dropzone bar */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0] || null);
        }}
        className="glass-panel rounded-xl p-6 border-2 border-dashed border-blue-500/25 hover:border-blue-400/50 transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <UploadCloud className="w-8 h-8 text-blue-400 shrink-0" />
          <div>
            <p className="text-sm font-medium text-white">
              {file ? `Loaded: ${file.name}` : "Drop an image or click to inspect"}
            </p>
            <p className="text-xs text-slate-400">
              Instant local pixel analysis (Canvas CV) · Optional Gemini visual scene analysis
            </p>
          </div>
        </div>
        <button
          type="button"
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          {file ? "Choose Another Image" : "Select Image"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] || null)}
        />
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-500/12 border border-rose-500/30 text-xs text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {loadingCv && (
        <div className="glass-panel rounded-xl p-10 text-center space-y-2">
          <Loader2 className="w-6 h-6 animate-spin text-blue-400 mx-auto" />
          <p className="text-sm text-slate-300">Computing RGB histograms, sharpness variance, perceptual hash, and ELA map…</p>
        </div>
      )}

      {cvMetrics && preview && !loadingCv && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Image / ELA viewer */}
            <div className="lg:col-span-6 glass-panel rounded-xl overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 border-b border-blue-500/15">
                <span className="text-xs font-semibold text-white">
                  {viewMode === "ela" ? "Error Level Analysis (JPEG Q=75 Delta)" : "Original Image Preview"}
                </span>
                <div className="flex items-center gap-1 bg-slate-900/80 p-0.5 rounded-md">
                  <button
                    onClick={() => setViewMode("original")}
                    className={`px-3 py-1 text-xs font-medium rounded cursor-pointer ${
                      viewMode === "original" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Original
                  </button>
                  <button
                    onClick={() => setViewMode("ela")}
                    className={`px-3 py-1 text-xs font-medium rounded cursor-pointer ${
                      viewMode === "ela" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    ELA Map
                  </button>
                </div>
              </div>
              <div className="aspect-[4/3] bg-slate-950 flex-1 overflow-hidden">
                <img
                  src={viewMode === "ela" && cvMetrics.elaDataUrl ? cvMetrics.elaDataUrl : preview}
                  alt={file?.name || "Inspection view"}
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="px-4 py-2.5 text-[11px] text-slate-400 border-t border-blue-500/10 leading-relaxed">
                Bright cyan/white regions in the ELA map show areas with higher JPEG recompression variance (common along sharp edges, text overlays, or edited regions). Uniform noise indicates consistent compression history.
              </p>
            </div>

            {/* Technical Specs + Histogram */}
            <div className="lg:col-span-6 space-y-5 flex flex-col">
              <div className="glass-panel rounded-xl p-5 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-slate-400">Dimensions</p>
                  <p className="text-white font-mono tabular-nums mt-0.5 text-sm font-semibold">
                    {cvMetrics.width} × {cvMetrics.height}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Aspect / Format</p>
                  <p className="text-white font-mono mt-0.5 text-sm font-semibold">
                    {cvMetrics.aspectRatio} · {cvMetrics.format}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">File Size</p>
                  <p className="text-white font-mono tabular-nums mt-0.5 text-sm font-semibold">
                    {cvMetrics.fileSizeLabel}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Image Quality</p>
                  <p className="text-sky-300 font-semibold mt-0.5 text-sm">
                    {cvMetrics.qualityLabel} ({cvMetrics.sharpnessScore}/100)
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Brightness / Contrast</p>
                  <p className="text-white font-mono tabular-nums mt-0.5 text-sm font-semibold">
                    {cvMetrics.avgBrightness} / {cvMetrics.contrastStdDev}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">ELA Mean Diff</p>
                  <p className="text-white font-mono tabular-nums mt-0.5 text-sm font-semibold">
                    {cvMetrics.elaMeanDiff ?? 0}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-3 pt-2 border-t border-blue-500/10">
                  <p className="text-slate-400 mb-1">Perceptual Difference Hash (dHash)</p>
                  <p className="font-mono text-sky-300 text-xs">{cvMetrics.perceptualHash}</p>
                </div>
              </div>

              <div className="glass-panel rounded-xl p-5 flex-1 flex flex-col">
                <h3 className="text-xs font-semibold text-white mb-3">RGB Color Distribution Histogram</h3>
                <div className="h-44 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={cvMetrics.histogram} margin={{ top: 4, right: 6, left: -22, bottom: 0 }}>
                      <XAxis dataKey="bucket" stroke="#475569" tick={{ fontSize: 10, fill: "#64748b" }} />
                      <YAxis stroke="#475569" tick={{ fontSize: 10, fill: "#64748b" }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0a1222", borderColor: "rgba(59,130,246,0.3)", fontSize: "11px" }}
                      />
                      <Area type="monotone" dataKey="r" stroke="#ef4444" fill="#ef4444" fillOpacity={0.14} strokeWidth={1.5} name="Red %" />
                      <Area type="monotone" dataKey="g" stroke="#10b981" fill="#10b981" fillOpacity={0.14} strokeWidth={1.5} name="Green %" />
                      <Area type="monotone" dataKey="b" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.18} strokeWidth={1.5} name="Blue %" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 pt-3 border-t border-blue-500/10">
                  <div className="flex h-2.5 rounded overflow-hidden">
                    {cvMetrics.dominantColors.map((c, i) => (
                      <div key={i} style={{ width: `${c.percentage}%`, backgroundColor: c.hex }} />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[11px] font-mono text-slate-400 tabular-nums">
                    {cvMetrics.dominantColors.map((c, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs border border-white/15" style={{ backgroundColor: c.hex }} />
                        {c.hex} ({c.percentage}%)
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Duplicate detection against history */}
          <div className="glass-panel rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-white inline-flex items-center gap-2">
                <CopyCheck className="w-4 h-4 text-blue-400" />
                Local Perceptual Duplicate Check
              </h3>
              {cvMetrics.duplicateMatches && cvMetrics.duplicateMatches.length > 0 ? (
                <ul className="text-xs text-amber-300 space-y-0.5">
                  {cvMetrics.duplicateMatches.map((m) => (
                    <li key={m.id}>
                      Possible visual match ({m.similarity}% similarity, Hamming distance {m.hammingDistance}): "{m.headline}"
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">
                  No near-duplicate images found in your local verification history (dHash Hamming threshold ≤ 12).
                </p>
              )}
            </div>

            <button
              onClick={runDeepVisionAi}
              disabled={loadingAi}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loadingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanEye className="w-4 h-4" />}
              {loadingAi ? "Running Vision AI…" : "Run Deep AI Visual Inspection"}
            </button>
          </div>

          {/* Gemini Deep Vision Results */}
          {vision && (
            <div className="glass-panel rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">Multimodal AI Visual Inspection Findings</h3>
                <span className="text-xs font-semibold text-sky-300">
                  Manipulation Risk Indicator: {vision.manipulationRiskLevel}
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{vision.sceneDescription}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-blue-500/10 text-xs">
                <div className="space-y-1">
                  <p className="text-slate-400 font-medium">Detected Objects & Elements</p>
                  <p className="text-slate-200">{vision.detectedObjects.join(" · ") || "None listed"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 font-medium">Visible Text (OCR)</p>
                  <p className="text-slate-200 font-mono">{vision.visibleTextOcr.join(" · ") || "No legible text"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 font-medium">Geographical Visual Clues</p>
                  <p className="text-slate-200">{vision.geographicalClues.join(" · ") || "None strong"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 font-medium">Temporal / Seasonal Clues</p>
                  <p className="text-slate-200">{vision.temporalClues.join(" · ") || "None strong"}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-blue-500/10 space-y-2 text-xs">
                <p className="text-slate-300 leading-relaxed">{vision.manipulationAssessment}</p>
                <p className="text-slate-400 inline-flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-blue-400" />
                  <span>{vision.limitations}</span>
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
