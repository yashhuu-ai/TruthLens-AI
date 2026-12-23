import { Eye, FileSearch, BrainCircuit, Globe, Layers, ShieldAlert } from "lucide-react";
import { TruthLensLogo } from "../components/Logo";

const PILLARS = [
  {
    icon: Eye,
    title: "01. Computer Vision Forensics",
    desc: "Extracts dimensions, color distributions, sharpness variance (Laplacian focus metric), Error Level Analysis (ELA) JPEG compression difference maps, perceptual difference hashes (dHash) for duplicate checks, and multimodal AI visual scene analysis.",
  },
  {
    icon: FileSearch,
    title: "02. EXIF Metadata Analysis",
    desc: "Parses embedded TIFF, EXIF, XMP, and GPS headers locally inside the browser to surface camera make/model, original capture dates, modification gaps, editing software, and coordinates while respecting that stripped metadata is common on social platforms.",
  },
  {
    icon: BrainCircuit,
    title: "03. Natural Language Processing",
    desc: "Performs claim extraction, context summarization, keyword identification, sentiment/sensationalism screening, and Named Entity Recognition covering people, organizations, locations, dates, events, and key quantitative figures.",
  },
  {
    icon: Globe,
    title: "04. Live Web Evidence Retrieval",
    desc: "Queries real-time Google Search grounding on the backend to locate authoritative reporting from newsrooms, government announcements, institutional bodies, and fact-checkers. Every displayed URL is strictly filtered against real returned citations.",
  },
  {
    icon: Layers,
    title: "05. Multimodal Reasoning",
    desc: "Cross-checks three independent verification axes—Temporal (dates), Geographical (locations & GPS), and Contextual (image vs. caption alignment)—so a single minor anomaly never triggers a false accusation.",
  },
  {
    icon: ShieldAlert,
    title: "06. Explainable Artificial Intelligence",
    desc: "Generates transparent verdicts (TRUE, MISLEADING, FALSE, INSUFFICIENT EVIDENCE) paired with calibrated confidence rationales, supporting vs. contradicting evidence, explicit limitations, and exportable PDF reports.",
  },
];

export function AboutPage() {
  return (
    <div className="space-y-8 max-w-5xl">
      <div className="glass-panel rounded-2xl p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <TruthLensLogo className="w-16 h-16 shrink-0" />
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">About TruthLens AI</h1>
          <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
            TruthLens AI is a B.Tech Artificial Intelligence and Data Science research platform designed to detect image-based misinformation, outdated recycled photographs, misleading captions, and unverified viral claims through transparent, multi-stage reasoning.
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Six Integrated Intelligence Pillars</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="glass-panel rounded-xl p-5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-sky-400 shrink-0" />
                  <h3 className="text-sm font-semibold text-white">{pillar.title}</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="glass-panel rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-white">Transparency, Ethics & Model Limitations</h2>
        <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
          <li>
            <strong>No Definitive AI-Generated Claims from Appearance Alone:</strong> Modern generative media and natural compression artifacts can closely resemble one another. TruthLens AI flags risk indicators and visual clues rather than asserting absolute forgery.
          </li>
          <li>
            <strong>Missing Metadata ≠ Misinformation:</strong> Major social media platforms and messaging apps routinely strip EXIF headers on upload. Absent metadata simply limits independent timestamp/GPS confirmation.
          </li>
          <li>
            <strong>Live AI vs. Archived Demo Samples:</strong> Pre-loaded demonstration cases on first load are explicitly marked <em>Archived Demo Sample (Simulated)</em> with zero fabricated search links. Every live verification invokes real multimodal AI and live Google Search grounding on the server.
          </li>
          <li>
            <strong>Strict Zero-Fabrication Citation Policy:</strong> External evidence URLs rendered in reports and the Evidence Explorer are strictly restricted to real citations returned verbatim from Google Search grounding.
          </li>
        </ul>
      </section>

      <section className="glass-subtle rounded-xl p-5 text-xs text-slate-400 leading-relaxed space-y-1.5">
        <p className="text-slate-200 font-semibold">Technology Architecture</p>
        <p>
          React 19 · TypeScript · Tailwind CSS v4 · Express.js Backend Proxy · Gemini Multimodal & Google Search Grounding · Client-Side Canvas Computer Vision & ELA · exifr Metadata Parser · Recharts Visualizations · jsPDF Export · Local Browser Persistence.
        </p>
      </section>
    </div>
  );
}
