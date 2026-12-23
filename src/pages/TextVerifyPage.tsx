import { useState } from "react";
import { Loader2, SearchCheck, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  COUNTRIES,
  VERIFICATION_CATEGORIES,
  type VerificationCategory,
  type VerificationReport,
} from "../types";
import { ReportView } from "../components/ReportDetailModal";

interface TextVerifyPageProps {
  onSaveReport: (report: VerificationReport) => void;
}

export function TextVerifyPage({ onSaveReport }: TextVerifyPageProps) {
  const [headline, setHeadline] = useState("");
  const [context, setContext] = useState("");
  const [country, setCountry] = useState("Global / Multiple");
  const [stateRegion, setStateRegion] = useState("");
  const [city, setCity] = useState("");
  const [incidentDate, setIncidentDate] = useState("");
  const [category, setCategory] = useState<VerificationCategory>("General News");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultReport, setResultReport] = useState<VerificationReport | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!headline.trim()) {
      setError("Please enter a headline, viral message, or news claim to verify.");
      return;
    }

    setLoading(true);
    setResultReport(null);

    try {
      const response = await fetch("/api/analyze-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: headline.trim(),
          context: context.trim(),
          country,
          state: stateRegion.trim(),
          city: city.trim(),
          incidentDate,
          category,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Text verification failed.");
      }

      const newReport: VerificationReport = {
        id: `txt-${Date.now()}`,
        createdAt: new Date().toISOString(),
        type: "text-only",
        sourceType: "LIVE_AI",
        liveSearchConnected: Boolean(data.liveSearchConnected),
        searchError: data.searchError || null,
        headline: headline.trim(),
        context: context.trim(),
        country,
        state: stateRegion.trim(),
        city: city.trim(),
        incidentDate,
        category,
        claimExtraction: data.claimExtraction,
        groundedSummary: data.groundedSummary,
        evidenceAssessments: data.evidenceAssessments || [],
        temporalVerification: data.temporalVerification,
        geographicalVerification: data.geographicalVerification,
        contextualVerification: data.contextualVerification,
        verdict: data.verdict,
        confidenceScore: Number(data.confidenceScore) || 45,
        confidenceRationale: data.confidenceRationale || "Calibrated from available live search evidence.",
        explanation: data.explanation,
        supportingEvidence: data.supportingEvidence || [],
        contradictingEvidence: data.contradictingEvidence || [],
        detectedInconsistencies: data.detectedInconsistencies || [],
        limitations: data.limitations || [
          "Text-only verification relies on retrieved web reporting and cannot inspect accompanying visual media.",
        ],
        patternTag:
          data.verdict === "FALSE"
            ? "False Text Claim"
            : data.verdict === "MISLEADING"
              ? "Misleading Framing"
              : data.verdict === "TRUE"
                ? "Verified Reporting"
                : "Insufficient Evidence",
      };

      onSaveReport(newReport);
      setResultReport(newReport);
    } catch (err: any) {
      setError(err?.message || "Failed to verify text claim.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">Text & Claim Verification</h1>
        <p className="text-sm text-slate-400 max-w-3xl">
          Run NLP claim extraction, named entity recognition, tone analysis, and live Google Search evidence grounding on any news headline, quote, or forwarded message.
        </p>
      </div>

      {!resultReport ? (
        <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 max-w-4xl space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="text-headline" className="block text-xs font-medium text-slate-300">
              Headline, Viral Message, or News Claim *
            </label>
            <textarea
              id="text-headline"
              rows={3}
              required
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Paste the exact claim, social media caption, or news headline to analyze and fact-check..."
              className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-4 py-3 text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="text-context" className="block text-xs font-medium text-slate-300">
              Supporting Context (Optional)
            </label>
            <textarea
              id="text-context"
              rows={2}
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Add sender details, platform source, or extra background..."
              className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-4 py-2.5 text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="text-country" className="block text-xs font-medium text-slate-300">
                Country
              </label>
              <select
                id="text-country"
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
              <label htmlFor="text-city" className="block text-xs font-medium text-slate-300">
                City / Region
              </label>
              <input
                id="text-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="text-date" className="block text-xs font-medium text-slate-300">
                Claimed Date
              </label>
              <input
                id="text-date"
                type="date"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3 py-2.5 text-sm text-white font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="text-cat" className="block text-xs font-medium text-slate-300">
                Category
              </label>
              <select
                id="text-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as VerificationCategory)}
                className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none px-3 py-2.5 text-sm text-white"
              >
                {VERIFICATION_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-slate-950">
                    {c}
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

          <div className="flex items-center justify-between gap-4 pt-1">
            <span className="text-xs text-slate-400">
              Includes NLP entity extraction, sentiment analysis & live Google Search citations.
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <SearchCheck className="w-4 h-4" />}
              {loading ? "Extracting & Checking…" : "Verify Claim"}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4 no-print">
            <span className="text-xs text-emerald-400 font-medium inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Text verification saved to history
            </span>
            <button
              onClick={() => {
                setResultReport(null);
                setHeadline("");
                setContext("");
              }}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Verify Another Claim
            </button>
          </div>
          <ReportView report={resultReport} />
        </div>
      )}
    </div>
  );
}
