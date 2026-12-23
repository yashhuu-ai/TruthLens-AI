import {
  ArrowRight,
  ShieldCheck,
  SearchCheck,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Image as ImageIcon,
  FileText,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";
import type { NavPage, ServerHealth, VerificationReport } from "../types";
import { VerdictInline, SafeImage } from "../components/VerdictHelpers";

interface DashboardPageProps {
  reports: VerificationReport[];
  health: ServerHealth | null;
  onNavigate: (page: NavPage) => void;
  onSelectReport: (report: VerificationReport) => void;
}

const VERDICT_COLORS = {
  TRUE: "#10B981",
  MISLEADING: "#F59E0B",
  FALSE: "#EF4444",
  "INSUFFICIENT EVIDENCE": "#64748B",
};

export function DashboardPage({ reports, health, onNavigate, onSelectReport }: DashboardPageProps) {
  const totalImages = reports.filter((r) => r.type === "multimodal").length;
  const totalClaims = reports.length;
  const trueCount = reports.filter((r) => r.verdict === "TRUE").length;
  const misleadingCount = reports.filter((r) => r.verdict === "MISLEADING").length;
  const falseCount = reports.filter((r) => r.verdict === "FALSE").length;
  const insufficientCount = reports.filter((r) => r.verdict === "INSUFFICIENT EVIDENCE").length;
  const liveCount = reports.filter((r) => r.sourceType === "LIVE_AI").length;
  const demoCount = reports.filter((r) => r.sourceType === "DEMO_SAMPLE").length;

  const pieData = [
    { name: "True", value: trueCount, color: VERDICT_COLORS.TRUE },
    { name: "Misleading", value: misleadingCount, color: VERDICT_COLORS.MISLEADING },
    { name: "False", value: falseCount, color: VERDICT_COLORS.FALSE },
    { name: "Insufficient", value: insufficientCount, color: VERDICT_COLORS["INSUFFICIENT EVIDENCE"] },
  ].filter((d) => d.value > 0);

  const categoryMap = new Map<string, number>();
  for (const r of reports) {
    categoryMap.set(r.category, (categoryMap.get(r.category) || 0) + 1);
  }
  const categoryData = Array.from(categoryMap.entries())
    .map(([category, count]) => ({
      category: category.length > 14 ? category.slice(0, 12) + "…" : category,
      fullCategory: category,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const recent = reports.slice(0, 5);

  const kpis = [
    { label: "Images Analysed", value: totalImages, icon: ImageIcon, tone: "text-sky-400" },
    { label: "Claims Verified", value: totalClaims, icon: SearchCheck, tone: "text-blue-400" },
    { label: "True Claims", value: trueCount, icon: ShieldCheck, tone: "text-emerald-400" },
    { label: "Misleading", value: misleadingCount, icon: AlertTriangle, tone: "text-amber-400" },
    { label: "False Claims", value: falseCount, icon: XCircle, tone: "text-rose-400" },
    { label: "Insufficient Evidence", value: insufficientCount, icon: HelpCircle, tone: "text-slate-300" },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Welcome Section */}
      <section className="relative rounded-2xl overflow-hidden border border-blue-500/20 min-h-[260px] flex items-center">
        <img
          src="/src/assets/images/truthlens_hero_banner_1797962854451.jpg"
          alt="Optical verification lens aperture"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#04070F] via-[#04070F]/88 to-[#04070F]/25" />

        <div className="relative z-10 p-7 sm:p-10 max-w-2xl space-y-4">
          <div className="text-xs text-sky-300 font-medium tracking-wide">
            Multimodal Misinformation Research Platform
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-white leading-[1.12] tracking-tight">
            Welcome to TruthLens AI
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            See Beyond the Image. Discover the Truth. Combine computer vision, EXIF metadata inspection, NLP claim extraction, and live web evidence retrieval in a single explainable workflow.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate("verify")}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow-lg shadow-blue-950/60 cursor-pointer whitespace-nowrap"
            >
              START VERIFICATION
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate("text-verify")}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-200 bg-slate-900/75 hover:bg-slate-800/85 border border-slate-700/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              Verify Text Claim
            </button>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="glass-panel rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400 leading-tight">{item.label}</span>
                <Icon className={`w-4 h-4 shrink-0 ${item.tone}`} />
              </div>
              <p className="text-2xl font-bold font-mono tabular-nums text-white">{item.value}</p>
            </div>
          );
        })}
      </section>

      {/* Data Source Transparency + AI Readiness Strip */}
      <section className="glass-subtle rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-300">
          <span>
            AI Engine:{" "}
            <strong className={health?.aiConfigured ? "text-emerald-400" : "text-amber-400"}>
              {health === null
                ? "Checking connection…"
                : health.aiConfigured
                  ? "Connected (Gemini Multimodal + Live Search)"
                  : "API key not configured"}
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-600">|</span>
          <span className="tabular-nums text-slate-400">
            Records: <span className="text-sky-300 font-medium">{liveCount} Live AI</span> ·{" "}
            <span className="text-amber-300 font-medium">{demoCount} Demo Samples</span>
          </span>
        </div>
        <button
          onClick={() => onNavigate("about")}
          className="text-sky-400 hover:text-sky-300 font-medium whitespace-nowrap cursor-pointer text-left sm:text-right"
        >
          View methodology & limits →
        </button>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-panel rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-white">Verdict Distribution</h2>
              <p className="text-xs text-slate-400">All stored reports (live + demo samples)</p>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">{totalClaims} total</span>
          </div>

          {pieData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500 min-h-[210px]">
              No verification records yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center flex-1">
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0a1222",
                        borderColor: "rgba(59,130,246,0.3)",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "#f1f5f9",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5 text-xs">
                {pieData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-mono tabular-nums text-white font-medium">
                      {item.value} ({Math.round((item.value / Math.max(1, totalClaims)) * 100)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 glass-panel rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-white">Category Breakdown</h2>
              <p className="text-xs text-slate-400">Volume of verified reports by topic</p>
            </div>
            <button
              onClick={() => onNavigate("analytics")}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap"
            >
              Full Analytics →
            </button>
          </div>
          <div className="h-[210px] flex-1">
            {categoryData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No category data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 8, right: 12, left: -18, bottom: 8 }}>
                  <XAxis dataKey="category" stroke="#475569" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <YAxis allowDecimals={false} stroke="#475569" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <Tooltip
                    cursor={{ fill: "rgba(59,130,246,0.08)" }}
                    contentStyle={{
                      backgroundColor: "#0a1222",
                      borderColor: "rgba(59,130,246,0.3)",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#f1f5f9",
                    }}
                  />
                  <Bar dataKey="count" name="Reports" fill="#3B82F6" radius={[5, 5, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* Recent Verification Activity */}
      <section className="glass-panel rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-blue-500/12">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Verification Activity</h2>
            <p className="text-xs text-slate-400">Select any entry to inspect the full explainable report</p>
          </div>
          <button
            onClick={() => onNavigate("history")}
            className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap"
          >
            View All History →
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-slate-400">No verification reports saved yet.</p>
            <button
              onClick={() => onNavigate("verify")}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
            >
              Start First Verification
            </button>
          </div>
        ) : (
          <div className="divide-y divide-blue-500/10">
            {recent.map((report) => (
              <button
                key={report.id}
                onClick={() => onSelectReport(report)}
                className="w-full text-left px-5 py-3.5 hover:bg-blue-500/5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-14 h-11 rounded-md overflow-hidden border border-slate-800 shrink-0 bg-slate-900">
                    {report.type === "multimodal" ? (
                      <SafeImage src={report.imagePreviewUrl} alt={report.headline} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500">
                        <FileText className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-medium text-slate-100 truncate">{report.headline}</p>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                      <span className={report.sourceType === "LIVE_AI" ? "text-sky-400" : "text-amber-400"}>
                        {report.sourceType === "LIVE_AI" ? "Live AI" : "Demo Sample"}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{report.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{report.country || "Global"}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                  <VerdictInline verdict={report.verdict} />
                  <span className="text-xs font-mono tabular-nums text-slate-400 w-10 text-right">
                    {report.confidenceScore}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
