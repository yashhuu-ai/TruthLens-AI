import { jsPDF } from "jspdf";
import type { VerificationReport } from "../types";

export function exportReportPdf(report: VerificationReport): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  const addHeading = (text: string) => {
    ensureSpace(32);
    y += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(37, 99, 235);
    doc.text(text.toUpperCase(), margin, y);
    y += 5;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.75);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addBody = (text: string, size = 9.5, color: [number, number, number] = [30, 41, 59], bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text || "—", maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(size + 5);
      doc.text(line, margin, y);
      y += size + 4;
    }
  };

  // Header Banner
  doc.setFillColor(7, 13, 25);
  doc.rect(0, 0, pageWidth, 88, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("TruthLens AI", margin, 40);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text("Multimodal Misinformation Detection & Image Verification Report", margin, 58);
  doc.setFontSize(8.5);
  doc.setTextColor(96, 165, 250);
  doc.text(
    `${report.sourceType === "LIVE_AI" ? "LIVE GEMINI AI ANALYSIS" : "ARCHIVED DEMONSTRATION SAMPLE (SIMULATED)"}  |  ID: ${report.id}`,
    margin,
    74
  );

  y = 112;

  // Verdict Summary Box
  const verdictColor: [number, number, number] =
    report.verdict === "TRUE"
      ? [16, 185, 129]
      : report.verdict === "MISLEADING"
        ? [217, 119, 6]
        : report.verdict === "FALSE"
          ? [220, 38, 38]
          : [100, 116, 139];

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(verdictColor[0], verdictColor[1], verdictColor[2]);
  doc.setLineWidth(1.2);
  doc.roundedRect(margin, y, maxWidth, 64, 4, 4, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(verdictColor[0], verdictColor[1], verdictColor[2]);
  doc.text(`VERDICT: ${report.verdict}`, margin + 14, y + 26);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`Calibrated Confidence: ${report.confidenceScore}%`, margin + 14, y + 46);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${new Date(report.createdAt).toLocaleString()}`, pageWidth - margin - 14, y + 26, { align: "right" });
  doc.text(
    `Live Web Search: ${report.liveSearchConnected ? "Connected" : "Not Connected"}`,
    pageWidth - margin - 14,
    y + 46,
    { align: "right" }
  );
  y += 80;

  // Embedded image preview if base64 JPEG/PNG
  if (report.imagePreviewUrl && report.imagePreviewUrl.startsWith("data:image/")) {
    try {
      ensureSpace(165);
      const format = report.imagePreviewUrl.startsWith("data:image/png") ? "PNG" : "JPEG";
      doc.addImage(report.imagePreviewUrl, format, margin, y, 220, 140);
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Submitted File: ${report.fileName || "uploaded_image"}`, margin + 236, y + 20);
      if (report.cvMetrics) {
        doc.text(`Dimensions: ${report.cvMetrics.width} x ${report.cvMetrics.height} px`, margin + 236, y + 36);
        doc.text(`Format: ${report.cvMetrics.format}  |  Size: ${report.cvMetrics.fileSizeLabel}`, margin + 236, y + 52);
        doc.text(`Quality: ${report.cvMetrics.qualityLabel} (Sharpness ${report.cvMetrics.sharpnessScore}/100)`, margin + 236, y + 68);
        doc.text(`Perceptual Hash: ${report.cvMetrics.perceptualHash}`, margin + 236, y + 84);
      }
      y += 156;
    } catch {
      // Skip image embedding if format incompatible
    }
  }

  addHeading("Submitted Claim & Context");
  addBody(report.headline, 11, [15, 23, 42], true);
  if (report.context) addBody(`Context: ${report.context}`);
  const loc = [report.city, report.state, report.country].filter(Boolean).join(", ") || "Not specified";
  addBody(`Location: ${loc}   |   Claimed Date: ${report.incidentDate || "Not specified"}   |   Category: ${report.category}`, 9, [71, 85, 105]);

  addHeading("Explainable AI Decision Summary");
  addBody(report.explanation);
  y += 4;
  addBody(`Confidence Rationale: ${report.confidenceRationale}`, 9, [71, 85, 105]);

  addHeading("NLP Claim Extraction");
  addBody(`Main Claim: ${report.claimExtraction.mainClaim}`, 9.5, [15, 23, 42], true);
  addBody(`Sentiment / Tone: ${report.claimExtraction.sentiment}   |   Keywords: ${report.claimExtraction.keywords.join(", ") || "None"}`);
  const ent = report.claimExtraction.entities;
  addBody(
    `Entities — People: ${ent.people.join(", ") || "None"} | Orgs: ${ent.organizations.join(", ") || "None"} | Locations: ${ent.locations.join(", ") || "None"} | Dates: ${ent.dates.join(", ") || "None"}`
  );

  if (report.visionAnalysis) {
    addHeading("Computer Vision Findings");
    addBody(report.visionAnalysis.sceneDescription);
    addBody(`Detected Objects: ${report.visionAnalysis.detectedObjects.join(", ") || "None"}`);
    if (report.visionAnalysis.visibleTextOcr.length > 0) {
      addBody(`Visible Text (OCR): ${report.visionAnalysis.visibleTextOcr.join(" | ")}`);
    }
    addBody(`Manipulation Assessment (${report.visionAnalysis.manipulationRiskLevel}): ${report.visionAnalysis.manipulationAssessment}`);
    addBody(`CV Model Limitations: ${report.visionAnalysis.limitations}`, 8.5, [100, 116, 139]);
  }

  if (report.exif) {
    addHeading("EXIF Metadata Findings");
    if (!report.exif.available) {
      addBody(report.exif.message);
    } else {
      addBody(
        `Camera: ${[report.exif.make, report.exif.model].filter(Boolean).join(" ") || "Unknown"}  |  Original Date: ${report.exif.dateTimeOriginal || "Unavailable"}  |  Software: ${report.exif.software || "Not recorded"}`
      );
      addBody(
        `GPS: ${report.exif.gps ? `${report.exif.gps.latitude.toFixed(5)}, ${report.exif.gps.longitude.toFixed(5)}` : "Not available"}`
      );
    }
    for (const flag of report.exif.flags) {
      addBody(`• ${flag}`, 9, [71, 85, 105]);
    }
  }

  addHeading("Temporal, Geographical & Contextual Verification");
  addBody(`Temporal [${report.temporalVerification.status}]: ${report.temporalVerification.summary}`);
  addBody(`Geographical [${report.geographicalVerification.status}]: ${report.geographicalVerification.summary}`);
  addBody(`Contextual [${report.contextualVerification.status}]: ${report.contextualVerification.summary}`);

  addHeading("Evidence Sources");
  if (report.evidenceAssessments.length === 0) {
    addBody("No live verified web citations attached to this report.");
  } else {
    for (const src of report.evidenceAssessments) {
      addBody(`[${src.stance} · ${src.credibilityTier}] ${src.sourceName} — ${src.headline} (${src.publicationDate})`, 9.5, [15, 23, 42], true);
      addBody(src.summary, 9, [51, 65, 85]);
      addBody(src.url, 8, [37, 99, 235]);
      y += 4;
    }
  }

  addHeading("Detected Inconsistencies & Limitations");
  for (const item of report.detectedInconsistencies) {
    addBody(`• ${item}`, 9, [153, 27, 27]);
  }
  for (const lim of report.limitations) {
    addBody(`• Limitation: ${lim}`, 8.5, [100, 116, 139]);
  }

  doc.save(`TruthLens_Report_${report.id}.pdf`);
}
