import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL = "gemini-helium";

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function normalizeMime(mime: string): string {
  const clean = mime.toLowerCase().trim();
  if (clean === "image/jpg") return "image/jpeg";
  return clean;
}

function extractUrlCitations(interaction: any): Array<{ url: string; title: string }> {
  const seen = new Set<string>();
  const sources: Array<{ url: string; title: string }> = [];
  for (const step of interaction?.steps ?? []) {
    if (step?.type === "model_output") {
      for (const block of step?.content ?? []) {
        if (block?.type === "text") {
          for (const ann of block?.annotations ?? []) {
            if (ann?.type === "url_citation" && typeof ann.url === "string" && ann.url.startsWith("http")) {
              if (!seen.has(ann.url)) {
                seen.add(ann.url);
                let hostTitle = ann.title;
                if (!hostTitle) {
                  try {
                    hostTitle = new URL(ann.url).hostname.replace(/^www\./, "");
                  } catch {
                    hostTitle = "Web Source";
                  }
                }
                sources.push({ url: ann.url, title: String(hostTitle) });
              }
            }
          }
        }
      }
    }
  }
  return sources;
}

function parseJsonSafe<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1)) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

function formatApiError(err: any): { status: number; message: string } {
  const raw = String(err?.message || err || "Unknown server error");
  if (raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID") || raw.includes("401") || raw.includes("403")) {
    return {
      status: 401,
      message: "Gemini API key is invalid or unauthorized. Please check Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "API rate limit or quota exceeded. Please wait a moment and try again.",
    };
  }
  return {
    status: 500,
    message: raw.length > 260 ? raw.slice(0, 260) + "..." : raw,
  };
}

function stripDataUrl(dataUrl: string): string {
  const idx = dataUrl.indexOf("base64,");
  if (idx !== -1) return dataUrl.slice(idx + 7);
  return dataUrl;
}

const VISION_AND_NLP_SCHEMA = {
  type: "object",
  properties: {
    visionAnalysis: {
      type: "object",
      properties: {
        sceneDescription: { type: "string" },
        detectedObjects: { type: "array", items: { type: "string" } },
        visibleTextOcr: { type: "array", items: { type: "string" } },
        environmentAndWeather: { type: "string" },
        geographicalClues: { type: "array", items: { type: "string" } },
        temporalClues: { type: "array", items: { type: "string" } },
        visualInconsistencies: { type: "array", items: { type: "string" } },
        manipulationAssessment: { type: "string" },
        manipulationRiskLevel: { type: "string", enum: ["Low", "Moderate", "Elevated", "Inconclusive"] },
        imageQualityNotes: { type: "string" },
        limitations: { type: "string" },
      },
      required: [
        "sceneDescription",
        "detectedObjects",
        "visibleTextOcr",
        "environmentAndWeather",
        "geographicalClues",
        "temporalClues",
        "visualInconsistencies",
        "manipulationAssessment",
        "manipulationRiskLevel",
        "imageQualityNotes",
        "limitations",
      ],
    },
    claimExtraction: {
      type: "object",
      properties: {
        mainClaim: { type: "string" },
        contextSummary: { type: "string" },
        keywords: { type: "array", items: { type: "string" } },
        sentiment: { type: "string", enum: ["Neutral", "Alarmist / Urgent", "Positive", "Negative", "Sensationalized"] },
        entities: {
          type: "object",
          properties: {
            people: { type: "array", items: { type: "string" } },
            organizations: { type: "array", items: { type: "string" } },
            locations: { type: "array", items: { type: "string" } },
            dates: { type: "array", items: { type: "string" } },
            events: { type: "array", items: { type: "string" } },
            numbers: { type: "array", items: { type: "string" } },
          },
          required: ["people", "organizations", "locations", "dates", "events", "numbers"],
        },
        searchQueries: { type: "array", items: { type: "string" } },
      },
      required: ["mainClaim", "contextSummary", "keywords", "sentiment", "entities", "searchQueries"],
    },
  },
  required: ["visionAnalysis", "claimExtraction"],
};

const FINAL_VERDICT_SCHEMA = {
  type: "object",
  properties: {
    verdict: {
      type: "string",
      enum: ["TRUE", "MISLEADING", "FALSE", "INSUFFICIENT EVIDENCE"],
    },
    confidenceScore: { type: "integer" },
    confidenceRationale: { type: "string" },
    explanation: { type: "string" },
    supportingEvidence: { type: "array", items: { type: "string" } },
    contradictingEvidence: { type: "array", items: { type: "string" } },
    detectedInconsistencies: { type: "array", items: { type: "string" } },
    limitations: { type: "array", items: { type: "string" } },
    temporalVerification: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["Consistent", "Discrepancy Found", "Unverified"] },
        summary: { type: "string" },
        claimedDate: { type: "string" },
        observedDates: { type: "string" },
      },
      required: ["status", "summary", "claimedDate", "observedDates"],
    },
    geographicalVerification: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["Consistent", "Discrepancy Found", "Unverified"] },
        summary: { type: "string" },
        claimedLocation: { type: "string" },
        observedLocation: { type: "string" },
      },
      required: ["status", "summary", "claimedLocation", "observedLocation"],
    },
    contextualVerification: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["Consistent", "Discrepancy Found", "Unverified"] },
        summary: { type: "string" },
        alignmentNotes: { type: "string" },
      },
      required: ["status", "summary", "alignmentNotes"],
    },
    evidenceAssessments: {
      type: "array",
      items: {
        type: "object",
        properties: {
          url: { type: "string" },
          sourceName: { type: "string" },
          headline: { type: "string" },
          publicationDate: { type: "string" },
          summary: { type: "string" },
          credibilityTier: { type: "string", enum: ["Fact-Checker", "Official / Gov", "Major News", "Institutional", "Web Source"] },
          stance: { type: "string", enum: ["Supports", "Contradicts", "Context Only"] },
        },
        required: ["url", "sourceName", "headline", "publicationDate", "summary", "credibilityTier", "stance"],
      },
    },
  },
  required: [
    "verdict",
    "confidenceScore",
    "confidenceRationale",
    "explanation",
    "supportingEvidence",
    "contradictingEvidence",
    "detectedInconsistencies",
    "limitations",
    "temporalVerification",
    "geographicalVerification",
    "contextualVerification",
    "evidenceAssessments",
  ],
};

const TEXT_ONLY_EXTRACTION_SCHEMA = {
  type: "object",
  properties: {
    mainClaim: { type: "string" },
    contextSummary: { type: "string" },
    keywords: { type: "array", items: { type: "string" } },
    sentiment: { type: "string", enum: ["Neutral", "Alarmist / Urgent", "Positive", "Negative", "Sensationalized"] },
    entities: {
      type: "object",
      properties: {
        people: { type: "array", items: { type: "string" } },
        organizations: { type: "array", items: { type: "string" } },
        locations: { type: "array", items: { type: "string" } },
        dates: { type: "array", items: { type: "string" } },
        events: { type: "array", items: { type: "string" } },
        numbers: { type: "array", items: { type: "string" } },
      },
      required: ["people", "organizations", "locations", "dates", "events", "numbers"],
    },
    searchQueries: { type: "array", items: { type: "string" } },
  },
  required: ["mainClaim", "contextSummary", "keywords", "sentiment", "entities", "searchQueries"],
};

const IMAGE_ONLY_SCHEMA = {
  type: "object",
  properties: {
    sceneDescription: { type: "string" },
    detectedObjects: { type: "array", items: { type: "string" } },
    visibleTextOcr: { type: "array", items: { type: "string" } },
    environmentAndWeather: { type: "string" },
    geographicalClues: { type: "array", items: { type: "string" } },
    temporalClues: { type: "array", items: { type: "string" } },
    visualInconsistencies: { type: "array", items: { type: "string" } },
    manipulationAssessment: { type: "string" },
    manipulationRiskLevel: { type: "string", enum: ["Low", "Moderate", "Elevated", "Inconclusive"] },
    imageQualityNotes: { type: "string" },
    limitations: { type: "string" },
  },
  required: [
    "sceneDescription",
    "detectedObjects",
    "visibleTextOcr",
    "environmentAndWeather",
    "geographicalClues",
    "temporalClues",
    "visualInconsistencies",
    "manipulationAssessment",
    "manipulationRiskLevel",
    "imageQualityNotes",
    "limitations",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "20mb" }));

  app.get("/api/health", (_req, res) => {
    const aiConfigured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY");
    res.json({
      status: "ok",
      aiConfigured,
      liveSearchSupported: aiConfigured,
      model: MODEL,
      timestamp: new Date().toISOString(),
    });
  });

  app.post("/api/analyze-image", async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets." });
      return;
    }

    const { imageData, mimeType, fileName, cvMetrics } = req.body ?? {};
    if (!imageData || typeof imageData !== "string" || !mimeType || typeof mimeType !== "string") {
      res.status(400).json({ error: "Image data and MIME type are required." });
      return;
    }

    const normalizedMime = normalizeMime(mimeType);
    if (!ALLOWED_IMAGE_MIME.has(normalizedMime)) {
      res.status(400).json({ error: "Unsupported image format. Please upload JPG, JPEG, PNG, or WEBP." });
      return;
    }

    try {
      const base64 = stripDataUrl(imageData);
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          "You are TruthLens AI, an objective computer vision and digital media forensics assistant. " +
          "Carefully describe what is visibly present, transcribe any visible text/signage (OCR), note geographical or seasonal/temporal clues, " +
          "and note any observable visual anomalies (lighting direction, shadows, perspective, reflections, artifacts, splicing edges). " +
          "CRITICAL ETHICS RULE: Never claim an image is definitively AI-generated or doctored solely from visual appearance. " +
          "Always clearly state model limitations in the limitations field.",
        input: [
          { type: "image", mime_type: normalizedMime, data: base64 },
          {
            type: "text",
            text: `Analyze this image (${String(fileName || "uploaded image")}). Client-side CV stats: ${JSON.stringify(cvMetrics || {})}. Return structured JSON.`,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: IMAGE_ONLY_SCHEMA,
        },
      });

      const parsed = parseJsonSafe<any>(interaction.output_text, null);
      if (!parsed) {
        res.status(502).json({ error: "Model returned an unreadable analysis response. Please try again." });
        return;
      }
      res.json({ visionAnalysis: parsed, sourceType: "LIVE_AI" });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/analyze-text", async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets." });
      return;
    }

    const { headline, context, country, state, city, incidentDate, category } = req.body ?? {};
    const cleanHeadline = String(headline || "").trim();
    if (!cleanHeadline) {
      res.status(400).json({ error: "Please enter a news headline, claim, or caption to verify." });
      return;
    }

    const locationStr = [city, state, country].filter(Boolean).join(", ") || "Not specified";

    try {
      // Stage 1: NLP Claim Extraction & Entity Recognition
      const nlpInteraction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          "You are TruthLens AI's NLP Claim Extraction engine. Perform preprocessing, keyword extraction, named entity recognition " +
          "(people, organizations, locations, dates, events, important numbers), identify the core verifiable claim, summarize context, " +
          "classify tone/sentiment, and generate 2-3 concise web search queries for fact-checking.",
        input:
          `Headline/Claim: ${cleanHeadline}\n` +
          `Context: ${String(context || "None provided")}\n` +
          `Claimed Location: ${locationStr}\n` +
          `Claimed Date: ${String(incidentDate || "Not specified")}\n` +
          `Category: ${String(category || "General News")}`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: TEXT_ONLY_EXTRACTION_SCHEMA,
        },
      });

      const claimExtraction = parseJsonSafe<any>(nlpInteraction.output_text, null);
      if (!claimExtraction) {
        res.status(502).json({ error: "Could not parse NLP claim extraction output." });
        return;
      }

      // Stage 2: Live Web Evidence Retrieval using Google Search Grounding
      let liveSearchConnected = false;
      let groundedSummary = "";
      let realCitations: Array<{ url: string; title: string }> = [];
      let searchError: string | null = null;

      try {
        const searchInteraction = await ai.interactions.create({
          model: MODEL,
          store: false,
          tools: [{ type: "google_search" }],
          system_instruction:
            "You are a neutral fact-checking researcher. Use Google Search to locate authoritative evidence from reputable news outlets, " +
            "official government announcements, institutional sources, and established fact-checkers (e.g., Reuters, AP, BBC, Snopes, AltNews, PIB Fact Check, PolitiFact). " +
            "Report ONLY factual findings retrieved from search results with dates when explicitly stated. Never fabricate articles, dates, or URLs. " +
            "If no reliable reporting matches the claim, explicitly state that insufficient verifiable evidence was found.",
          input:
            `Investigate this claim:\n"${claimExtraction.mainClaim}"\n` +
            `Original headline: "${cleanHeadline}"\n` +
            `Location claimed: ${locationStr}\n` +
            `Date claimed: ${String(incidentDate || "Not specified")}\n` +
            `Suggested queries: ${(claimExtraction.searchQueries || []).join(" | ")}`,
        });
        liveSearchConnected = true;
        groundedSummary = searchInteraction.output_text?.trim() || "";
        realCitations = extractUrlCitations(searchInteraction);
      } catch (sErr: any) {
        searchError = String(sErr?.message || "Live Google Search grounding unavailable.");
      }

      // Stage 3: Structured Verdict Synthesis strictly grounded in Stage 1 + Stage 2
      const synthesisInteraction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          "You are TruthLens AI's Explainable Verdict Synthesizer. Produce a rigorous, honest JSON verdict.\n" +
          "ALLOWED VERDICTS: TRUE, MISLEADING, FALSE, INSUFFICIENT EVIDENCE.\n" +
          "STRICT ANTI-FABRICATION RULE: In evidenceAssessments, you may ONLY include URLs that appear verbatim in the PROVIDED CITATIONS list below. " +
          "If PROVIDED CITATIONS is empty, return an empty evidenceAssessments array. Never invent URLs, publication dates, or articles.\n" +
          "If publication date is not confirmed in the search summary, write 'Not stated'.\n" +
          "Set confidenceScore (15-95) calibrated honestly to evidence availability: if live evidence is sparse or missing, keep confidence modest (15-50) and prefer INSUFFICIENT EVIDENCE.",
        input:
          `CLAIM: ${cleanHeadline}\n` +
          `CORE CLAIM: ${claimExtraction.mainClaim}\n` +
          `CONTEXT: ${String(context || "None")}\n` +
          `CLAIMED LOCATION: ${locationStr}\n` +
          `CLAIMED DATE: ${String(incidentDate || "Not specified")}\n` +
          `CATEGORY: ${String(category || "General News")}\n` +
          `LIVE SEARCH STATUS: ${liveSearchConnected ? "Connected" : "Unavailable — " + (searchError || "Unknown")}\n` +
          `RETRIEVED SEARCH EVIDENCE SUMMARY:\n${groundedSummary || "No grounded evidence retrieved."}\n\n` +
          `PROVIDED CITATIONS (verbatim URLs only):\n${realCitations.length > 0 ? realCitations.map((c, i) => `${i + 1}. ${c.title} — ${c.url}`).join("\n") : "NONE"}\n\n` +
          `Synthesize the final structured verification report JSON.`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: FINAL_VERDICT_SCHEMA,
        },
      });

      const verdictData = parseJsonSafe<any>(synthesisInteraction.output_text, null);
      if (!verdictData) {
        res.status(502).json({ error: "Failed to synthesize structured verification verdict." });
        return;
      }

      // Filter evidenceAssessments strictly against realCitations so no URL can ever be hallucinated
      const allowedUrls = new Set(realCitations.map((c) => c.url));
      const verifiedEvidence = Array.isArray(verdictData.evidenceAssessments)
        ? verdictData.evidenceAssessments.filter((e: any) => typeof e?.url === "string" && allowedUrls.has(e.url))
        : [];

      // Include any remaining uncited real URLs so users can still inspect them
      const includedUrls = new Set(verifiedEvidence.map((e: any) => e.url));
      for (const c of realCitations) {
        if (!includedUrls.has(c.url)) {
          verifiedEvidence.push({
            url: c.url,
            sourceName: c.title,
            headline: c.title,
            publicationDate: "Not stated",
            summary: "Retrieved via live Google Search grounding during claim verification.",
            credibilityTier: "Web Source",
            stance: "Context Only",
          });
        }
      }

      res.json({
        sourceType: "LIVE_AI",
        liveSearchConnected,
        searchError,
        groundedSummary,
        claimExtraction,
        ...verdictData,
        evidenceAssessments: verifiedEvidence,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/verify", async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets." });
      return;
    }

    const {
      imageData,
      mimeType,
      fileName,
      headline,
      context,
      country,
      state,
      city,
      incidentDate,
      category,
      exif,
      cvMetrics,
    } = req.body ?? {};

    if (!imageData || typeof imageData !== "string" || !mimeType || typeof mimeType !== "string") {
      res.status(400).json({ error: "An uploaded image (JPG, JPEG, PNG, or WEBP) is required for multimodal verification." });
      return;
    }

    const normalizedMime = normalizeMime(mimeType);
    if (!ALLOWED_IMAGE_MIME.has(normalizedMime)) {
      res.status(400).json({ error: "Unsupported image format. Please upload JPG, JPEG, PNG, or WEBP." });
      return;
    }

    const cleanHeadline = String(headline || "").trim();
    if (!cleanHeadline) {
      res.status(400).json({ error: "Please enter a news headline or caption describing the image." });
      return;
    }

    const locationStr = [city, state, country].filter(Boolean).join(", ") || "Not specified";
    const base64 = stripDataUrl(imageData);

    try {
      // STAGE 1: Multimodal Computer Vision + NLP Claim Extraction
      const stage1 = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          "You are TruthLens AI, an objective multimodal misinformation verification system integrating Computer Vision and NLP.\n" +
          "Analyze the uploaded image TOGETHER with the submitted headline, context, claimed date, and claimed location.\n" +
          "1. Inspect the image objectively: scenes, objects, visible text/signage/license plates/landmarks (OCR), weather/lighting/seasonal clues, potential visual inconsistencies, and honest assessment of image manipulation indicators.\n" +
          "   IMPORTANT: Never declare an image is definitively AI-generated or doctored based only on visual appearance. Clearly note limitations.\n" +
          "2. Extract the main claim, context, keywords, sentiment, and named entities (people, organizations, locations, dates, events, numbers).\n" +
          "3. Provide 2-4 crisp search queries useful for verifying whether this event/claim is real, misdated, or misattributed.",
        input: [
          { type: "image", mime_type: normalizedMime, data: base64 },
          {
            type: "text",
            text:
              `Filename: ${String(fileName || "image")}\n` +
              `Submitted Headline / Caption: ${cleanHeadline}\n` +
              `Additional Context: ${String(context || "None provided")}\n` +
              `Claimed Location: ${locationStr}\n` +
              `Claimed Incident Date: ${String(incidentDate || "Not specified")}\n` +
              `Category: ${String(category || "General News")}\n` +
              `Extracted EXIF Summary: ${JSON.stringify(exif || { available: false })}\n` +
              `Client-Side CV Metrics: ${JSON.stringify(cvMetrics || {})}\n` +
              `Return the complete structured JSON analysis.`,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: VISION_AND_NLP_SCHEMA,
        },
      });

      const stage1Parsed = parseJsonSafe<any>(stage1.output_text, null);
      if (!stage1Parsed || !stage1Parsed.visionAnalysis || !stage1Parsed.claimExtraction) {
        res.status(502).json({ error: "Multimodal analysis returned an unreadable response. Please retry." });
        return;
      }

      const { visionAnalysis, claimExtraction } = stage1Parsed;

      // STAGE 2: Live Web Evidence Retrieval via Google Search Grounding
      let liveSearchConnected = false;
      let groundedSummary = "";
      let realCitations: Array<{ url: string; title: string }> = [];
      let searchError: string | null = null;

      try {
        const searchInteraction = await ai.interactions.create({
          model: MODEL,
          store: false,
          tools: [{ type: "google_search" }],
          system_instruction:
            "You are a neutral investigative fact-checker. Use Google Search to gather real, verifiable evidence from reputable news organizations, " +
            "official government/public announcements, institutional sources, and fact-checking organizations.\n" +
            "Check specifically for:\n" +
            "- Whether the claimed event actually happened on the claimed date and location.\n" +
            "- Whether an older photo or different incident is being recirculated with a misleading caption.\n" +
            "- Official advisories or debunks.\n" +
            "Never fabricate articles, links, or dates. State explicitly if evidence is insufficient.",
          input:
            `Fact-check this image-plus-caption claim:\n` +
            `Caption: "${cleanHeadline}"\n` +
            `Core Claim: "${claimExtraction.mainClaim}"\n` +
            `Claimed Date: ${String(incidentDate || "Not specified")}\n` +
            `Claimed Location: ${locationStr}\n` +
            `Category: ${String(category || "General News")}\n` +
            `Visual scene observed in image: ${visionAnalysis.sceneDescription}\n` +
            `Visible text / signage / OCR in image: ${(visionAnalysis.visibleTextOcr || []).join(", ") || "None"}\n` +
            `Visual geographical clues: ${(visionAnalysis.geographicalClues || []).join(", ") || "None"}\n` +
            `Search queries to investigate: ${(claimExtraction.searchQueries || []).join(" | ")}`,
        });

        liveSearchConnected = true;
        groundedSummary = searchInteraction.output_text?.trim() || "";
        realCitations = extractUrlCitations(searchInteraction);
      } catch (sErr: any) {
        searchError = String(sErr?.message || "Live Google Search grounding unavailable.");
      }

      // STAGE 3: Temporal, Geographical, Contextual & Final Explainable Verdict Synthesis
      const exifSummaryText = exif?.available
        ? `Make: ${exif.make || "N/A"}, Model: ${exif.model || "N/A"}, Capture Date: ${exif.dateTimeOriginal || "N/A"}, Modified: ${exif.modifyDate || "N/A"}, Software: ${exif.software || "N/A"}, GPS: ${exif.gps ? `${exif.gps.latitude.toFixed(5)}, ${exif.gps.longitude.toFixed(5)}` : "Not present"}, Flags: ${(exif.flags || []).join("; ") || "None"}`
        : "EXIF metadata not available. Do NOT treat missing metadata as proof of misinformation.";

      const stage3 = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          "You are TruthLens AI's Multimodal Reasoning & Explainable Verdict Engine.\n" +
          "Evaluate Temporal, Geographical, and Contextual verification independently.\n" +
          "VERDICT DEFINITIONS:\n" +
          "- TRUE: Available reliable evidence supports the claim and aligns with the image.\n" +
          "- MISLEADING: The image may be authentic, but its caption, date, location, or context is incorrect or recycled.\n" +
          "- FALSE: Reliable evidence directly contradicts the main claim.\n" +
          "- INSUFFICIENT EVIDENCE: Available metadata, visual clues, and retrieved evidence are not enough to reach a reliable conclusion.\n" +
          "RULES:\n" +
          "1. Missing EXIF metadata is NEVER proof of misinformation.\n" +
          "2. Do not conclude FALSE from a single minor discrepancy.\n" +
          "3. Calibrate confidenceScore (15-95) honestly to the actual strength of available evidence.\n" +
          "4. In evidenceAssessments, ONLY include URLs that appear verbatim in PROVIDED CITATIONS below. If NONE, output []. Never fabricate URLs, headlines, or dates.\n" +
          "5. Always state limitations clearly.",
        input:
          `SUBMITTED CAPTION: ${cleanHeadline}\n` +
          `ADDITIONAL CONTEXT: ${String(context || "None")}\n` +
          `CLAIMED DATE: ${String(incidentDate || "Not specified")}\n` +
          `CLAIMED LOCATION: ${locationStr}\n` +
          `CATEGORY: ${String(category || "General News")}\n\n` +
          `EXIF METADATA:\n${exifSummaryText}\n\n` +
          `VISION ANALYSIS:\n${JSON.stringify(visionAnalysis)}\n\n` +
          `NLP CLAIM EXTRACTION:\n${JSON.stringify(claimExtraction)}\n\n` +
          `CLIENT CV FORENSICS:\n${JSON.stringify(cvMetrics || {})}\n\n` +
          `LIVE WEB SEARCH STATUS: ${liveSearchConnected ? "Connected" : "Unavailable — " + (searchError || "Unknown")}\n` +
          `RETRIEVED SEARCH FINDINGS:\n${groundedSummary || "No grounded evidence retrieved."}\n\n` +
          `PROVIDED CITATIONS (verbatim URLs only):\n${realCitations.length > 0 ? realCitations.map((c, i) => `${i + 1}. ${c.title} — ${c.url}`).join("\n") : "NONE"}\n\n` +
          `Return the complete structured verdict JSON.`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: FINAL_VERDICT_SCHEMA,
        },
      });

      const verdictData = parseJsonSafe<any>(stage3.output_text, null);
      if (!verdictData) {
        res.status(502).json({ error: "Failed to synthesize final verification verdict." });
        return;
      }

      // Enforce strict URL allowlist matching actual search citations
      const allowedUrls = new Set(realCitations.map((c) => c.url));
      const verifiedEvidence = Array.isArray(verdictData.evidenceAssessments)
        ? verdictData.evidenceAssessments.filter((e: any) => typeof e?.url === "string" && allowedUrls.has(e.url))
        : [];

      const includedUrls = new Set(verifiedEvidence.map((e: any) => e.url));
      for (const c of realCitations) {
        if (!includedUrls.has(c.url)) {
          verifiedEvidence.push({
            url: c.url,
            sourceName: c.title,
            headline: c.title,
            publicationDate: "Not stated",
            summary: "Retrieved via live Google Search grounding during verification.",
            credibilityTier: "Web Source",
            stance: "Context Only",
          });
        }
      }

      res.json({
        sourceType: "LIVE_AI",
        liveSearchConnected,
        searchError,
        groundedSummary,
        visionAnalysis,
        claimExtraction,
        ...verdictData,
        evidenceAssessments: verifiedEvidence,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Vite middlewares in dev, static dist in production
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.use((req, res) => {
      if (req.path.startsWith("/api/")) {
        res.status(404).json({ error: "API route not found" });
        return;
      }
      const indexHtml = path.join(distPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build not found");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TruthLens AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
