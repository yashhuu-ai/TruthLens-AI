import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ShieldCheck,
  FileText,
  ScanEye,
  FileSearch,
  Globe,
  History,
  BarChart3,
  Info,
  Menu,
  X,
} from "lucide-react";
import type { NavPage, ServerHealth, VerificationReport } from "./types";
import { addReport, deleteReport, loadReports, resetToDemoSamples } from "./lib/storage";
import { TruthLensLogo } from "./components/Logo";
import { ReportView } from "./components/ReportDetailModal";
import { DashboardPage } from "./pages/DashboardPage";
import { VerifyPage } from "./pages/VerifyPage";
import { TextVerifyPage } from "./pages/TextVerifyPage";
import { ImageAnalysisPage } from "./pages/ImageAnalysisPage";
import { MetadataInspectorPage } from "./pages/MetadataInspectorPage";
import { EvidenceExplorerPage } from "./pages/EvidenceExplorerPage";
import { HistoryPage } from "./pages/HistoryPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { AboutPage } from "./pages/AboutPage";

const NAV_ITEMS: Array<{ id: NavPage; label: string; icon: typeof LayoutDashboard }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "verify", label: "Verify an Image", icon: ShieldCheck },
  { id: "text-verify", label: "Text Verification", icon: FileText },
  { id: "image-analysis", label: "Image Analysis", icon: ScanEye },
  { id: "metadata", label: "Metadata Inspector", icon: FileSearch },
  { id: "evidence", label: "Evidence Explorer", icon: Globe },
  { id: "history", label: "Verification History", icon: History },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "about", label: "About the Project", icon: Info },
];

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>("dashboard");
  const [reports, setReports] = useState<VerificationReport[]>(() => loadReports());
  const [selectedReport, setSelectedReport] = useState<VerificationReport | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [health, setHealth] = useState<ServerHealth | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch(() => setHealth({ status: "offline", aiConfigured: false, liveSearchSupported: false, model: "", timestamp: "" }));
  }, []);

  const handleSaveReport = (report: VerificationReport) => {
    const updated = addReport(report);
    setReports(updated);
  };

  const handleDeleteReport = (id: string) => {
    const updated = deleteReport(id);
    setReports(updated);
    if (selectedReport?.id === id) {
      setSelectedReport(null);
    }
  };

  const handleResetDemos = () => {
    const updated = resetToDemoSamples();
    setReports(updated);
  };

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeNavObj = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-[#04070F] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 flex-col bg-[#060B16]/95 border-r border-blue-500/14 sticky top-0 h-screen no-print">
        <div className="px-5 py-5 border-b border-blue-500/12 flex items-center gap-3">
          <TruthLensLogo className="w-8 h-8 shrink-0" />
          <span className="font-bold text-lg tracking-tight text-white whitespace-nowrap" style={{ fontFamily: "var(--font-display)" }}>
            TruthLens AI
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-blue-600/20 text-sky-300 border border-blue-500/30"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-blue-500/12 text-[11px] text-slate-500 space-y-1">
          <p className="text-slate-400 font-medium">Research Edition</p>
          <p className="tabular-nums">{reports.length} stored report{reports.length === 1 ? "" : "s"}</p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-[#060B16] border-r border-blue-500/20 flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-blue-500/12 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <TruthLensLogo className="w-7 h-7" />
                <span className="font-bold text-base text-white" style={{ fontFamily: "var(--font-display)" }}>
                  TruthLens AI
                </span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-blue-600/20 text-sky-300 border border-blue-500/30"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Contextual Top Bar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-7 bg-[#04070F]/85 backdrop-blur-md border-b border-blue-500/12 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline">TruthLens AI</span>
              <span className="text-slate-600 hidden sm:inline">/</span>
              <span className="text-white font-semibold truncate">{activeNavObj.label}</span>
            </div>
          </div>

          <button
            onClick={() => handleNavigate("verify")}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Verification
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-[1440px] w-full mx-auto">
          {activePage === "dashboard" && (
            <DashboardPage
              reports={reports}
              health={health}
              onNavigate={handleNavigate}
              onSelectReport={setSelectedReport}
            />
          )}
          {activePage === "verify" && (
            <VerifyPage existingReports={reports} onSaveReport={handleSaveReport} />
          )}
          {activePage === "text-verify" && (
            <TextVerifyPage onSaveReport={handleSaveReport} />
          )}
          {activePage === "image-analysis" && (
            <ImageAnalysisPage existingReports={reports} />
          )}
          {activePage === "metadata" && <MetadataInspectorPage />}
          {activePage === "evidence" && (
            <EvidenceExplorerPage reports={reports} onSelectReport={setSelectedReport} />
          )}
          {activePage === "history" && (
            <HistoryPage
              reports={reports}
              onSelectReport={setSelectedReport}
              onDeleteReport={handleDeleteReport}
              onResetDemos={handleResetDemos}
            />
          )}
          {activePage === "analytics" && <AnalyticsPage reports={reports} />}
          {activePage === "about" && <AboutPage />}
        </main>
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <ReportView
          report={selectedReport}
          isModal
          onClose={() => setSelectedReport(null)}
        />
      )}
    </div>
  );
}
