import { useMemo, useState } from "react";
import { Search, Trash2, RotateCcw, FileText, Eye } from "lucide-react";
import type { VerdictType, VerificationReport } from "../types";
import { VerdictInline, SafeImage } from "../components/VerdictHelpers";

interface HistoryPageProps {
  reports: VerificationReport[];
  onSelectReport: (report: VerificationReport) => void;
  onDeleteReport: (id: string) => void;
  onResetDemos: () => void;
}

const FILTERS: Array<"ALL" | VerdictType> = [
  "ALL",
  "TRUE",
  "MISLEADING",
  "FALSE",
  "INSUFFICIENT EVIDENCE",
];

export function HistoryPage({
  reports,
  onSelectReport,
  onDeleteReport,
  onResetDemos,
}: HistoryPageProps) {
  const [query, setQuery] = useState("");
  const [verdictFilter, setVerdictFilter] = useState<"ALL" | VerdictType>("ALL");
  const [sourceFilter, setSourceFilter] = useState<"ALL" | "LIVE_AI" | "DEMO_SAMPLE">("ALL");

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (verdictFilter !== "ALL" && r.verdict !== verdictFilter) return false;
      if (sourceFilter !== "ALL" && r.sourceType !== sourceFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        r.headline.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q)
      );
    });
  }, [reports, query, verdictFilter, sourceFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white tracking-tight">Verification History</h1>
          <p className="text-sm text-slate-400">
            Search, filter, open, export, or remove locally stored verification reports.
          </p>
        </div>

        <button
          onClick={onResetDemos}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-900/80 border border-slate-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restore Demo Cases
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headlines, categories, or locations…"
            className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-blue-500/15 overflow-x-auto">
            {FILTERS.map((v) => (
              <button
                key={v}
                onClick={() => setVerdictFilter(v)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  verdictFilter === v ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {v === "ALL" ? "All" : v === "INSUFFICIENT EVIDENCE" ? "Insufficient" : v}
              </button>
            ))}
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as any)}
            aria-label="Filter by source type"
            className="rounded-lg bg-slate-950/80 border border-blue-500/20 px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
          >
            <option value="ALL" className="bg-slate-950">All Sources</option>
            <option value="LIVE_AI" className="bg-slate-950">Live AI Only</option>
            <option value="DEMO_SAMPLE" className="bg-slate-950">Demo Samples Only</option>
          </select>
        </div>
      </div>

      {/* Table / List */}
      <div className="glass-panel rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2 text-slate-400">
            <p className="text-sm">No reports match your current filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-blue-500/15 text-[11px] font-semibold text-slate-400">
                  <th className="py-3 px-4">Report</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Verdict</th>
                  <th className="py-3 px-4 text-right">Confidence</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-500/10 text-xs">
                {filtered.map((report) => (
                  <tr key={report.id} className="hover:bg-blue-500/5 transition-colors">
                    <td className="py-3 px-4 max-w-md">
                      <button
                        onClick={() => onSelectReport(report)}
                        className="flex items-center gap-3 text-left cursor-pointer group min-w-0"
                      >
                        <div className="w-12 h-9 rounded overflow-hidden border border-slate-800 bg-slate-900 shrink-0">
                          {report.type === "multimodal" ? (
                            <SafeImage src={report.imagePreviewUrl} alt={report.headline} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-500">
                              <FileText className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-slate-100 font-medium truncate group-hover:text-sky-300 transition-colors">
                            {report.headline}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                            {new Date(report.createdAt).toLocaleDateString()} · {report.city || report.country || "Global"}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={report.sourceType === "LIVE_AI" ? "text-sky-400 font-medium" : "text-amber-400 font-medium"}>
                        {report.sourceType === "LIVE_AI" ? "Live AI" : "Demo Sample"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300 whitespace-nowrap">{report.category}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <VerdictInline verdict={report.verdict} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-white font-medium whitespace-nowrap">
                      {report.confidenceScore}%
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onSelectReport(report)}
                          aria-label="Open report"
                          className="p-1.5 text-slate-400 hover:text-sky-300 hover:bg-blue-500/10 rounded transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteReport(report.id)}
                          aria-label="Delete report"
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
