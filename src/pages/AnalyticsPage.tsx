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
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import type { VerificationReport } from "../types";

interface AnalyticsPageProps {
  reports: VerificationReport[];
}

const VERDICT_COLORS: Record<string, string> = {
  TRUE: "#10B981",
  MISLEADING: "#F59E0B",
  FALSE: "#EF4444",
  "INSUFFICIENT EVIDENCE": "#64748B",
};

export function AnalyticsPage({ reports }: AnalyticsPageProps) {
  const verdictData = ["TRUE", "MISLEADING", "FALSE", "INSUFFICIENT EVIDENCE"].map((v) => ({
    name: v === "INSUFFICIENT EVIDENCE" ? "Insufficient" : v,
    value: reports.filter((r) => r.verdict === v).length,
    color: VERDICT_COLORS[v],
  })).filter((d) => d.value > 0);

  // Trend by date
  const dateMap = new Map<string, number>();
  for (const r of reports) {
    const key = r.createdAt.slice(0, 10);
    dateMap.set(key, (dateMap.get(key) || 0) + 1);
  }
  const trendData = Array.from(dateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date: date.slice(5), count }));

  // Category-wise
  const catMap = new Map<string, number>();
  for (const r of reports) {
    catMap.set(r.category, (catMap.get(r.category) || 0) + 1);
  }
  const categoryData = Array.from(catMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Country-wise
  const countryMap = new Map<string, number>();
  for (const r of reports) {
    const c = r.country || "Unspecified";
    countryMap.set(c, (countryMap.get(c) || 0) + 1);
  }
  const countryData = Array.from(countryMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Misinformation patterns
  const patternMap = new Map<string, number>();
  for (const r of reports) {
    const p = r.patternTag || "General Verification";
    patternMap.set(p, (patternMap.get(p) || 0) + 1);
  }
  const patternData = Array.from(patternMap.entries())
    .map(([pattern, count]) => ({ pattern, count }))
    .sort((a, b) => b.count - a.count);

  const avgConfidence =
    reports.length > 0
      ? Math.round(reports.reduce((acc, r) => acc + r.confidenceScore, 0) / reports.length)
      : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">Analytics & Insights</h1>
        <p className="text-sm text-slate-400">
          Aggregate verdict trends, regional distributions, category volume, and common misinformation patterns across all {reports.length} stored reports.
        </p>
      </div>

      {/* Top quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Total Reports</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-white">{reports.length}</p>
        </div>
        <div className="glass-panel rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Mean Confidence</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-sky-400">{avgConfidence}%</p>
        </div>
        <div className="glass-panel rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Live AI Analyses</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {reports.filter((r) => r.sourceType === "LIVE_AI").length}
          </p>
        </div>
        <div className="glass-panel rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Demo Samples</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-400">
            {reports.filter((r) => r.sourceType === "DEMO_SAMPLE").length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Verdict Pie */}
        <div className="lg:col-span-5 glass-panel rounded-xl p-5 flex flex-col">
          <h2 className="text-sm font-semibold text-white mb-4">Verdict Distribution</h2>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={verdictData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3} stroke="none">
                  {verdictData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#0a1222", borderColor: "rgba(59,130,246,0.3)", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs pt-2">
            {verdictData.map((d) => (
              <div key={d.name} className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: d.color }} />
                  {d.name}
                </span>
                <span className="font-mono tabular-nums text-white">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Trend Line */}
        <div className="lg:col-span-7 glass-panel rounded-xl p-5 flex flex-col">
          <h2 className="text-sm font-semibold text-white mb-4">Verification Trends (by Date)</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 16, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="date" stroke="#475569" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis allowDecimals={false} stroke="#475569" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip contentStyle={{ backgroundColor: "#0a1222", borderColor: "rgba(59,130,246,0.3)", fontSize: "12px" }} />
                <Line type="monotone" dataKey="count" stroke="#38BDF8" strokeWidth={2.5} dot={{ r: 4, fill: "#3B82F6" }} name="Verifications" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Category Bar */}
        <div className="glass-panel rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Category-wise Analysis</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 4, right: 16, left: 20, bottom: 4 }}>
                <XAxis type="number" allowDecimals={false} stroke="#475569" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis type="category" dataKey="name" width={110} stroke="#475569" tick={{ fontSize: 11, fill: "#cbd5e1" }} />
                <Tooltip contentStyle={{ backgroundColor: "#0a1222", borderColor: "rgba(59,130,246,0.3)", fontSize: "12px" }} />
                <Bar dataKey="count" fill="#2563EB" radius={[0, 5, 5, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Country Bar */}
        <div className="glass-panel rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Country-wise Analysis</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countryData} layout="vertical" margin={{ top: 4, right: 16, left: 20, bottom: 4 }}>
                <XAxis type="number" allowDecimals={false} stroke="#475569" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis type="category" dataKey="name" width={110} stroke="#475569" tick={{ fontSize: 11, fill: "#cbd5e1" }} />
                <Tooltip contentStyle={{ backgroundColor: "#0a1222", borderColor: "rgba(59,130,246,0.3)", fontSize: "12px" }} />
                <Bar dataKey="count" fill="#0EA5E9" radius={[0, 5, 5, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Common patterns */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white">Most Common Observed Patterns</h2>
        <div className="space-y-3">
          {patternData.map((item) => {
            const pct = Math.round((item.count / Math.max(1, reports.length)) * 100);
            return (
              <div key={item.pattern} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-medium">{item.pattern}</span>
                  <span className="font-mono tabular-nums text-slate-400">
                    {item.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 bg-slate-900/90 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
