import { useMemo, useState } from "react";
import { Globe, ExternalLink, Search } from "lucide-react";
import type { EvidenceSource, VerificationReport } from "../types";

interface EvidenceExplorerPageProps {
  reports: VerificationReport[];
  onSelectReport: (report: VerificationReport) => void;
}

interface FlattenedEvidence extends EvidenceSource {
  reportId: string;
  reportHeadline: string;
  reportVerdict: string;
  reportDate: string;
}

export function EvidenceExplorerPage({ reports, onSelectReport }: EvidenceExplorerPageProps) {
  const [query, setQuery] = useState("");
  const [stanceFilter, setStanceFilter] = useState<"ALL" | "Supports" | "Contradicts" | "Context Only">("ALL");

  const allEvidence = useMemo<FlattenedEvidence[]>(() => {
    const items: FlattenedEvidence[] = [];
    for (const r of reports) {
      for (const e of r.evidenceAssessments || []) {
        items.push({
          ...e,
          reportId: r.id,
          reportHeadline: r.headline,
          reportVerdict: r.verdict,
          reportDate: r.createdAt,
        });
      }
    }
    return items;
  }, [reports]);

  const filtered = useMemo(() => {
    return allEvidence.filter((item) => {
      if (stanceFilter !== "ALL" && item.stance !== stanceFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        item.headline.toLowerCase().includes(q) ||
        item.sourceName.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.reportHeadline.toLowerCase().includes(q)
      );
    });
  }, [allEvidence, query, stanceFilter]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">Evidence Explorer</h1>
        <p className="text-sm text-slate-400 max-w-3xl">
          Browse every authentic web citation retrieved via live Google Search grounding during your verifications. TruthLens AI never fabricates articles, URLs, or publication dates.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sources, headlines, or claims…"
            className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 focus:border-blue-400 focus:outline-none pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-blue-500/15 overflow-x-auto">
          {(["ALL", "Supports", "Contradicts", "Context Only"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStanceFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                stanceFilter === st ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {st === "ALL" ? "All Evidence" : st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-xl p-10 text-center space-y-3">
          <Globe className="w-9 h-9 text-blue-400/60 mx-auto" />
          <h2 className="text-base font-semibold text-white">No Live Evidence Citations Yet</h2>
          <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
            Archived demonstration samples intentionally contain zero fabricated links. Run a live investigation in <strong>Verify an Image</strong> or <strong>Text Verification</strong> to retrieve real Google Search grounded articles from news outlets, government sites, and fact-checkers.
          </p>
        </div>
      ) : (
        <div className="glass-panel rounded-xl divide-y divide-blue-500/10">
          {filtered.map((item, idx) => (
            <div key={`${item.reportId}-${idx}`} className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                  <span className="text-slate-100 font-semibold">{item.sourceName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.credibilityTier}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.publicationDate}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      item.stance === "Supports"
                        ? "text-emerald-400 font-medium"
                        : item.stance === "Contradicts"
                          ? "text-rose-400 font-medium"
                          : "text-sky-300 font-medium"
                    }
                  >
                    {item.stance}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-white">{item.headline}</h3>
                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">{item.summary}</p>
                <div className="pt-1 text-[11px] text-slate-400">
                  Linked claim:{" "}
                  <button
                    onClick={() => {
                      const found = reports.find((r) => r.id === item.reportId);
                      if (found) onSelectReport(found);
                    }}
                    className="text-sky-400 hover:text-sky-300 hover:underline cursor-pointer text-left"
                  >
                    {item.reportHeadline}
                  </button>
                </div>
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-sky-300 hover:text-white bg-blue-500/10 hover:bg-blue-600 border border-blue-500/25 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Open Original
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
