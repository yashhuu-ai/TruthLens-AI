import { useState } from "react";
import {
  Download,
  Printer,
  ExternalLink,
  Calendar,
  MapPin,
  Layers,
  Info,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Globe,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import type { VerificationReport } from "../types";
import { getVerdictStyle, SafeImage, CheckStatusText } from "./VerdictHelpers";
import { exportReportPdf } from "../lib/pdfExport";

interface ReportViewProps {
  report: VerificationReport;
  onClose?: () => void;
  isModal?: boolean;
}

export function ReportView({ report, onClose, isModal = false }: ReportViewProps) {
  const [imageViewMode, setImageViewMode] = useState<"original" | "ela">("original");
  const vs = getVerdictStyle(report.verdict);
  const VerdictIcon = vs.Icon;

  const loc = [report.city, report.state, report.country].filter(Boolean).join(", ") || "Not specified";

  const content = (
    <div className="space-y-6 text-slate-200">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-blue-500/15">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
            <span className={report.sourceType === "LIVE_AI" ? "text-sky-400 font-medium" : "text-amber-400 font-medium"}>
              {report.sourceType === "LIVE_AI" ? "Live Gemini AI Verification" : "Archived Demo Sample (Simulated)"}
            </span>
            <span aria-hidden="true">·</span>
            <span>{report.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{new Date(report.createdAt).toLocaleString()}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">{report.headline}</h2>
          <p className="text-sm text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Location claimed: {loc}</span>
            <span>Date claimed: {report.incidentDate || "Not specified"}</span>
            <span>
              Live web search: {report.liveSearchConnected ? "Connected" : "Not connected"}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 no-print">
          <button
            onClick={() => exportReportPdf(report)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          {onClose && (
            <button
              onClick={onClose}
              aria-label="Close report"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Verdict Hero Panel */}
      <div className={`rounded-xl p-5 border ${vs.border} ${vs.bg}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <VerdictIcon className={`w-8 h-8 shrink-0 mt-0.5 ${vs.text}`} />
            <div className="space-y-1">
              <p className="text-xs text-slate-400 font-medium">Final AI Verdict</p>
              <h3 className={`text-2xl font-bold tracking-tight ${vs.text}`}>{vs.label}</h3>
              <p className="text-sm text-slate-200 leading-relaxed max-w-3xl">{report.explanation}</p>
            </div>
          </div>

          <div className="md:text-right shrink-0 space-y-1 md:pl-6 md:border-l md:border-white/10">
            <p className="text-xs text-slate-400">Calibrated Confidence</p>
            <p className="text-3xl font-bold font-mono tabular-nums text-white">{report.confidenceScore}%</p>
            <div className="w-full md:w-36 h-1.5 bg-slate-900/70 rounded-full overflow-hidden md:ml-auto">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(5, Math.min(100, report.confidenceScore))}%`, backgroundColor: vs.hex }}
              />
            </div>
          </div>
        </div>
        <p className="mt-4 pt-3 border-t border-white/10 text-xs text-slate-300 leading-relaxed">
          Confidence basis: {report.confidenceRationale}
        </p>
      </div>

      {/* Image + Vision Summary Grid (if multimodal) */}
      {report.type === "multimodal" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 glass-panel rounded-xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-blue-500/15">
              <span className="text-xs font-medium text-slate-300">
                {imageViewMode === "ela" ? "Error Level Analysis Map" : "Submitted Image"}
              </span>
              {report.cvMetrics?.elaDataUrl && (
                <div className="flex items-center gap-1 bg-slate-900/80 p-0.5 rounded-md no-print">
                  <button
                    onClick={() => setImageViewMode("original")}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer transition-colors ${
                      imageViewMode === "original" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Original
                  </button>
                  <button
                    onClick={() => setImageViewMode("ela")}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer transition-colors ${
                      imageViewMode === "ela" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    ELA Map
                  </button>
                </div>
              )}
            </div>
            <div className="aspect-[4/3] bg-slate-950 relative overflow-hidden">
              <SafeImage
                src={imageViewMode === "ela" && report.cvMetrics?.elaDataUrl ? report.cvMetrics.elaDataUrl : report.imagePreviewUrl}
                alt={report.headline}
                className="w-full h-full object-contain bg-slate-950"
              />
            </div>
            {report.cvMetrics && (
              <div className="px-4 py-3 text-xs text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-blue-500/10 font-mono tabular-nums">
                <span>{report.cvMetrics.width}×{report.cvMetrics.height}px</span>
                <span aria-hidden="true">·</span>
                <span>{report.cvMetrics.format}</span>
                <span aria-hidden="true">·</span>
                <span>{report.cvMetrics.fileSizeLabel}</span>
                <span aria-hidden="true">·</span>
                <span>Quality: {report.cvMetrics.qualityLabel}</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 glass-panel rounded-xl p-5 flex flex-col justify-between gap-4">
            {report.visionAnalysis ? (
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-white mb-1.5">Computer Vision Inspection</h4>
                  <p className="text-sm text-slate-300 leading-relaxed">{report.visionAnalysis.sceneDescription}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="text-slate-400 mb-1">Detected Objects & Scenes</p>
                    <p className="text-slate-200 leading-relaxed">
                      {report.visionAnalysis.detectedObjects.join(" · ") || "None identified"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 mb-1">Visible Text (OCR)</p>
                    <p className="text-slate-200 font-mono leading-relaxed">
                      {report.visionAnalysis.visibleTextOcr.join(" · ") || "No legible text visible"}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-blue-500/10 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Manipulation Indicator Assessment</span>
                    <span className="font-semibold text-sky-300">{report.visionAnalysis.manipulationRiskLevel}</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{report.visionAnalysis.manipulationAssessment}</p>
                  <p className="text-slate-400 flex items-start gap-1.5 pt-1">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-blue-400" />
                    <span>{report.visionAnalysis.limitations}</span>
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">No vision analysis attached to this report.</p>
            )}

            {report.cvMetrics && report.cvMetrics.dominantColors.length > 0 && (
              <div className="pt-3 border-t border-blue-500/10">
                <p className="text-xs text-slate-400 mb-2">Dominant Color Distribution</p>
                <div className="flex h-3 rounded overflow-hidden">
                  {report.cvMetrics.dominantColors.map((c, i) => (
                    <div
                      key={i}
                      style={{ width: `${c.percentage}%`, backgroundColor: c.hex }}
                      title={`${c.hex} (${c.percentage}%)`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[11px] font-mono text-slate-400 tabular-nums">
                  {report.cvMetrics.dominantColors.map((c, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs border border-white/15" style={{ backgroundColor: c.hex }} />
                      {c.hex} ({c.percentage}%)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Three Verification Dimensions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              Temporal Verification
            </span>
          </div>
          <CheckStatusText status={report.temporalVerification.status} />
          <p className="text-xs text-slate-300 leading-relaxed">{report.temporalVerification.summary}</p>
          <div className="pt-2 border-t border-blue-500/10 text-[11px] text-slate-400 space-y-0.5 tabular-nums">
            <p>Claimed: {report.temporalVerification.claimedDate}</p>
            <p>Observed: {report.temporalVerification.observedDates}</p>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              Geographical Verification
            </span>
          </div>
          <CheckStatusText status={report.geographicalVerification.status} />
          <p className="text-xs text-slate-300 leading-relaxed">{report.geographicalVerification.summary}</p>
          <div className="pt-2 border-t border-blue-500/10 text-[11px] text-slate-400 space-y-0.5">
            <p>Claimed: {report.geographicalVerification.claimedLocation}</p>
            <p>Observed: {report.geographicalVerification.observedLocation}</p>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              Contextual Verification
            </span>
          </div>
          <CheckStatusText status={report.contextualVerification.status} />
          <p className="text-xs text-slate-300 leading-relaxed">{report.contextualVerification.summary}</p>
          <div className="pt-2 border-t border-blue-500/10 text-[11px] text-slate-400">
            <p>{report.contextualVerification.alignmentNotes}</p>
          </div>
        </div>
      </div>

      {/* Supporting vs Contradicting + Inconsistencies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel rounded-xl p-4 space-y-2.5">
          <h4 className="text-sm font-semibold text-emerald-400 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Supporting Points
          </h4>
          {report.supportingEvidence.length > 0 ? (
            <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
              {report.supportingEvidence.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">No strong supporting evidence identified.</p>
          )}
        </div>

        <div className="glass-panel rounded-xl p-4 space-y-2.5">
          <h4 className="text-sm font-semibold text-rose-400 inline-flex items-center gap-1.5">
            <XCircle className="w-4 h-4" />
            Contradicting Points & Discrepancies
          </h4>
          {report.contradictingEvidence.length > 0 || report.detectedInconsistencies.length > 0 ? (
            <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
              {report.contradictingEvidence.map((item, i) => (
                <li key={`c-${i}`}>{item}</li>
              ))}
              {report.detectedInconsistencies.map((item, i) => (
                <li key={`i-${i}`} className="text-amber-200/90">{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">No major contradictions flagged.</p>
          )}
        </div>
      </div>

      {/* NLP Claim Extraction & Entities */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-white">NLP Claim Extraction & Named Entities</h4>
          <span className="text-xs text-slate-400">
            Tone / Sentiment: <span className="text-slate-200 font-medium">{report.claimExtraction.sentiment}</span>
          </span>
        </div>
        <p className="text-sm text-slate-200 font-medium">{report.claimExtraction.mainClaim}</p>
        <p className="text-xs text-slate-400 leading-relaxed">{report.claimExtraction.contextSummary}</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-blue-500/10 text-xs">
          {[
            { label: "People", values: report.claimExtraction.entities.people },
            { label: "Organizations", values: report.claimExtraction.entities.organizations },
            { label: "Locations", values: report.claimExtraction.entities.locations },
            { label: "Dates", values: report.claimExtraction.entities.dates },
            { label: "Events", values: report.claimExtraction.entities.events },
            { label: "Key Numbers", values: report.claimExtraction.entities.numbers },
          ].map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="text-slate-400 font-medium">{group.label}</p>
              <p className="text-slate-200 leading-snug">
                {group.values.length > 0 ? group.values.join(", ") : "None detected"}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-blue-500/10 text-xs text-slate-400">
          Keywords: <span className="text-sky-300">{report.claimExtraction.keywords.join(" · ") || "None"}</span>
        </div>
      </div>

      {/* Histogram + EXIF row */}
      {(report.cvMetrics?.histogram || report.exif) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {report.cvMetrics?.histogram && (
            <div className="glass-panel rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h4 className="font-semibold text-white">RGB Luminance Histogram</h4>
                <span className="font-mono text-slate-400 tabular-nums">
                  Sharpness {report.cvMetrics.sharpnessScore}/100
                </span>
              </div>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={report.cvMetrics.histogram} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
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
            </div>
          )}

          {report.exif && (
            <div className="glass-panel rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-semibold text-white">EXIF Metadata Inspector</h4>
              {!report.exif.available ? (
                <p className="text-xs text-amber-200/90 leading-relaxed">{report.exif.message}</p>
              ) : (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <div>
                    <dt className="text-slate-400">Camera</dt>
                    <dd className="text-slate-200">{[report.exif.make, report.exif.model].filter(Boolean).join(" ") || "Not recorded"}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Original Date</dt>
                    <dd className="text-slate-200 font-mono tabular-nums">{report.exif.dateTimeOriginal || "Not recorded"}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Modified Date</dt>
                    <dd className="text-slate-200 font-mono tabular-nums">{report.exif.modifyDate || "Not recorded"}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Software</dt>
                    <dd className="text-slate-200">{report.exif.software || "Not recorded"}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-400">GPS Coordinates</dt>
                    <dd className="text-slate-200 font-mono tabular-nums">
                      {report.exif.gps
                        ? `${report.exif.gps.latitude.toFixed(6)}, ${report.exif.gps.longitude.toFixed(6)}`
                        : "Not embedded in file"}
                    </dd>
                  </div>
                </dl>
              )}
              {report.exif.flags.length > 0 && (
                <ul className="pt-2 border-t border-blue-500/10 space-y-1 text-[11px] text-slate-400">
                  {report.exif.flags.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Web Evidence Sources */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-white inline-flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-400" />
            Retrieved Web Evidence Sources
          </h4>
          <span className="text-xs text-slate-400">
            {report.liveSearchConnected
              ? `${report.evidenceAssessments.length} verified citation${report.evidenceAssessments.length === 1 ? "" : "s"}`
              : "Live evidence retrieval not connected"}
          </span>
        </div>

        {!report.liveSearchConnected ? (
          <div className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3.5 leading-relaxed">
            {report.searchError
              ? `Live Google Search grounding was unavailable during this run: ${report.searchError}`
              : "Live evidence retrieval is not connected for this record. TruthLens AI never fabricates articles, publication dates, or links."}
          </div>
        ) : report.evidenceAssessments.length === 0 ? (
          <p className="text-xs text-slate-400">
            Live search ran, but no directly attributable external URLs were returned for this claim.
          </p>
        ) : (
          <div className="divide-y divide-blue-500/10">
            {report.evidenceAssessments.map((src, i) => (
              <div key={i} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                    <span className="text-slate-200 font-medium">{src.sourceName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{src.credibilityTier}</span>
                    <span aria-hidden="true">·</span>
                    <span>{src.publicationDate}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        src.stance === "Supports"
                          ? "text-emerald-400 font-medium"
                          : src.stance === "Contradicts"
                            ? "text-rose-400 font-medium"
                            : "text-sky-300 font-medium"
                      }
                    >
                      {src.stance}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-white">{src.headline}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{src.summary}</p>
                </div>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap shrink-0"
                >
                  Open Source
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Limitations */}
      <div className="glass-subtle rounded-xl p-4 space-y-2">
        <h4 className="text-xs font-semibold text-slate-300 inline-flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          Analysis Limitations & Methodology Notes
        </h4>
        <ul className="space-y-1 text-xs text-slate-400 leading-relaxed list-disc pl-4">
          {report.limitations.map((lim, i) => (
            <li key={i}>{lim}</li>
          ))}
        </ul>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 sm:p-6">
        <div className="w-full max-w-5xl bg-[#070D19] border border-blue-500/25 rounded-2xl p-5 sm:p-7 my-4 shadow-2xl">
          {content}
        </div>
      </div>
    );
  }

  return content;
}
