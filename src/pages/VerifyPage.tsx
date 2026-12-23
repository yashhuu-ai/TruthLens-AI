import { useRef, useState } from "react";
import { UploadCloud, Loader2, Trash2, AlertCircle, ShieldCheck, CheckCircle2 } from "lucide-react";
import {
  COUNTRIES,
  VERIFICATION_CATEGORIES,
  type VerificationCategory,
  type VerificationReport,
} from "../types";
import { analyzeImageCV, createThumbnailDataUrl, fileToDataUrl } from "../lib/cvAnalysis";
import { extractExifMetadata } from "../lib/exifExtractor";
import { ReportView } from "../components/ReportDetailModal";

interface VerifyPageProps {
  existingReports: VerificationReport[];
  onSaveReport: (report: VerificationReport) => void;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const PIPELINE_STEPS = [
  "Extracting EXIF metadata headers",
  "Running computer vision pixel, sharpness & ELA analysis",
  "Running multimodal AI scene inspection & NLP claim extraction",
  "Searching live web evidence via Google Search grounding",
  "Synthesizing temporal, geographical & contextual verdict",
];

export function VerifyPage({ existingReports, onSaveReport }: VerifyPageProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  const [headline, setHeadline] = useState("");
  const [context, setContext] = useState("");
  const [country, setCountry] = useState("India");
  const [stateRegion, setStateRegion] = useState("");
  const [city, setCity] = useState("");
  const [incidentDate, setIncidentDate] = useState("");
  const [category, setCategory] = useState<VerificationCategory>("General News");

  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [resultReport, setResultReport] = useState<VerificationReport | null>(null);

  const handleSelectedFile = async (selected: File | null) => {
    setError(null);
    if (!selected) return;
    if (!ACCEPTED_TYPES.includes(selected.type.toLowerCase())) {
      setError("Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.");
      return;
    }
    if (selected.size > 12 * 1024 * 1024) {
      setError("Image file exceeds 12 MB limit. Please upload a smaller file.");
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(selected);
      setFile(selected);
      setImagePreview(dataUrl);
      setResultReport(null);
    } catch {
      setError("Failed to read the selected image file.");
    }
  };

  const clearImage = () => {
    setFile(null);
    setImagePreview("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!file || !imagePreview) {
      setError("Please upload an image before starting multimodal verification.");
      return;
    }
    if (!headline.trim()) {
      setError("Please enter a news headline or caption associated with the image.");
      return;
    }

    setLoading(true);
    setResultReport(null);
    setActiveStep(0);

    try {
      const locationStr = [city, stateRegion, country].filter(Boolean).join(", ");
      const exif = await extractExifMetadata(file, incidentDate, locationStr);

      setActiveStep(1);
      const cvMetrics = await analyzeImageCV(imagePreview, { type: file.type, size: file.size }, existingReports);

      setActiveStep(2);
      const payloadImage = await createThumbnailDataUrl(imagePreview, 1280);
      const progressTimer1 = window.setTimeout(() => setActiveStep(3), 3800);
      const progressTimer2 = window.setTimeout(() => setActiveStep(4), 9000);

      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: payloadImage,
          mimeType: file.type,
          fileName: file.name,
          headline: headline.trim(),
          context: context.trim(),
          country,
          state: stateRegion.trim(),
          city: city.trim(),
          incidentDate,
          category,
          exif,
          cvMetrics: {
            width: cvMetrics.width,
            height: cvMetrics.height,
            format: cvMetrics.format,
            fileSizeLabel: cvMetrics.fileSizeLabel,
            sharpnessScore: cvMetrics.sharpnessScore,
            qualityLabel: cvMetrics.qualityLabel,
            avgBrightness: cvMetrics.avgBrightness,
            elaMeanDiff: cvMetrics.elaMeanDiff,
            elaHighVarianceRatio: cvMetrics.elaHighVarianceRatio,
            duplicateMatches: cvMetrics.duplicateMatches?.length || 0,
          },
        }),
      });

      window.clearTimeout(progressTimer1);
      window.clearTimeout(progressTimer2);

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Verification request failed.");
      }

      const savedThumb = await createThumbnailDataUrl(imagePreview, 520);

      const newReport: VerificationReport = {
        id: `live-${Date.now()}`,
        createdAt: new Date().toISOString(),
        type: "multimodal",
        sourceType: "LIVE_AI",
        liveSearchConnected: Boolean(data.liveSearchConnected),
        searchError: data.searchError || null,
        imagePreviewUrl: savedThumb,
        fileName: file.name,
        headline: headline.trim(),
        context: context.trim(),
        country,
        state: stateRegion.trim(),
        city: city.trim(),
        incidentDate,
        category,
        cvMetrics,
        exif,
        visionAnalysis: data.visionAnalysis,
        claimExtraction: data.claimExtraction,
        groundedSummary: data.groundedSummary,
        evidenceAssessments: data.evidenceAssessments || [],
        temporalVerification: data.temporalVerification,
        geographicalVerification: data.geographicalVerification,
        contextualVerification: data.contextualVerification,
        verdict: data.verdict,
        confidenceScore: Number(data.confidenceScore) || 50,
        confidenceRationale: data.confidenceRationale || "Derived from available visual, EXIF, and retrieved evidence.",
        explanation: data.explanation,
        supportingEvidence: data.supportingEvidence || [],
        contradictingEvidence: data.contradictingEvidence || [],
        detectedInconsistencies: data.detectedInconsistencies || [],
        limitations: data.limitations || [
          "Visual appearance alone cannot definitively prove whether an image is AI-generated or doctored.",
        ],
        patternTag:
          data.verdict === "MISLEADING"
            ? "Outdated / Recycled Photo"
            : data.verdict === "FALSE"
              ? "Contradicted Claim"
              : data.verdict === "TRUE"
                ? "Verified Alignment"
                : "Insufficient Evidence",
      };

      onSaveReport(newReport);
      setResultReport(newReport);
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred during verification.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">Multimodal Image & Claim Verification</h1>
        <p className="text-sm text-slate-400 max-w-3xl">
          Upload an image alongside its caption, claimed location, and date. TruthLens AI inspects EXIF metadata, pixel quality, visual cues, named entities, and live web evidence together.
        </p>
      </div>

      {!resultReport ? (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Upload Zone */}
          <div className="xl:col-span-5 glass-panel rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">1. Upload Image</h2>

            {!imagePreview ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const dropped = e.dataTransfer.files?.[0] || null;
                  handleSelectedFile(dropped);
                }}
                onClick={() => inputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer min-h-[260px] flex flex-col items-center justify-center gap-3 ${
                  dragging
                    ? "border-sky-400 bg-blue-500/12"
                    : "border-blue-500/25 hover:border-blue-400/50 bg-slate-950/50"
                }`}
              >
                <UploadCloud className="w-10 h-10 text-blue-400" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-white">Drag & drop an image here</p>
                  <p className="text-xs text-slate-400">or click to browse your device</p>
                </div>
                <p className="text-[11px] text-slate-500 font-mono">JPG · JPEG · PNG · WEBP (max 12 MB)</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border border-blue-500/20 relative">
                  <img
                    src={imagePreview}
                    alt="Uploaded preview"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300 truncate font-mono">{file?.name}</span>
                  <button
                    type="button"
                    onClick={clearImage}
                    className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            )}

            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleSelectedFile(e.target.files?.[0] || null)}
            />

            <p className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-blue-500/10">
              Note: Original unedited camera files retain EXIF timestamps and GPS coordinates. Images downloaded from messaging or social platforms typically have metadata stripped automatically.
            </p>
          </div>

          {/* Claim Form */}
          <div className="xl:col-span-7 glass-panel rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">2. Associated Claim & Context</h2>

            <div className="space-y-1.5">
              <label htmlFor="verify-headline" className="block text-xs font-medium text-slate-300">
                News Headline or Caption *
              </label>
              <textarea
                id="verify-headline"
                rows={2}
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Example: Severe flooding submerged the main highway in Mumbai today morning..."
                className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="verify-context" className="block text-xs font-medium text-slate-300">
                Additional Information or Context
              </label>
              <textarea
                id="verify-context"
                rows={2}
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Optional: Where did you see this image? Any claims about who shared it or what happened?"
                className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1.5">
                <label htmlFor="verify-country" className="block text-xs font-medium text-slate-300">
                  Country
                </label>
                <select
                  id="verify-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3 py-2.5 text-sm text-white"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c} className="bg-slate-950">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="verify-state" className="block text-xs font-medium text-slate-300">
                  State / Province
                </label>
                <input
                  id="verify-state"
                  type="text"
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  placeholder="e.g., Maharashtra"
                  className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="verify-city" className="block text-xs font-medium text-slate-300">
                  City / Location
                </label>
                <input
                  id="verify-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Mumbai"
                  className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label htmlFor="verify-date" className="block text-xs font-medium text-slate-300">
                  Claimed Incident Date
                </label>
                <input
                  id="verify-date"
                  type="date"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3 py-2.5 text-sm text-white font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="verify-category" className="block text-xs font-medium text-slate-300">
                  Information Category
                </label>
                <select
                  id="verify-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VerificationCategory)}
                  className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3 py-2.5 text-sm text-white"
                >
                  {VERIFICATION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-950">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-500/12 border border-rose-500/30 text-xs text-rose-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {loading && (
              <div className="p-4 rounded-xl bg-blue-950/40 border border-blue-500/25 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running Multimodal Verification Pipeline…
                </div>
                <div className="space-y-1.5">
                  {PIPELINE_STEPS.map((step, i) => (
                    <div
                      key={step}
                      className={`flex items-center gap-2 text-xs ${
                        i < activeStep
                          ? "text-emerald-400"
                          : i === activeStep
                            ? "text-white font-medium"
                            : "text-slate-500"
                      }`}
                    >
                      {i < activeStep ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : i === activeStep ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 inline-flex items-center justify-center font-mono text-[10px]">
                          {i + 1}
                        </span>
                      )}
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                {loading ? "Analyzing Image & Claim…" : "Analyze & Verify"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4 no-print">
            <span className="text-xs text-emerald-400 font-medium inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Report generated and saved to Verification History
            </span>
            <button
              onClick={() => {
                setResultReport(null);
                setHeadline("");
                setContext("");
                clearImage();
              }}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Verify Another Image
            </button>
          </div>
          <ReportView report={resultReport} />
        </div>
      )}
    </div>
  );
}
