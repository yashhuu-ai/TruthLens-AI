import type { VerificationReport } from "../types";

const STORAGE_KEY = "truthlens_ai_reports_v1";

// Clearly labeled archived demonstration samples so the dashboard and analytics
// render meaningfully on first load while honestly separating demo samples from live AI analyses.
const DEMO_SAMPLES: VerificationReport[] = [
  {
    id: "demo-flood-01",
    createdAt: "2026-12-18T14:22:00.000Z",
    type: "multimodal",
    sourceType: "DEMO_SAMPLE",
    liveSearchConnected: false,
    imagePreviewUrl: "/src/assets/images/sample_flood_street_1797962857374.jpg",
    fileName: "demo_monsoon_street.jpg",
    headline: "Severe overnight cloudburst submerges central Kolkata avenue this morning",
    context: "Archived demonstration case illustrating how an older authentic monsoon photograph can be recycled with a newer date caption.",
    country: "India",
    state: "West Bengal",
    city: "Kolkata",
    incidentDate: "2026-12-18",
    category: "Natural Disasters",
    exif: {
      available: false,
      message: "EXIF metadata not available. The original capture date and location cannot be independently confirmed from this file.",
      flags: ["Demo Sample: EXIF headers stripped during illustration packaging."],
      rawCount: 0,
    },
    visionAnalysis: {
      sceneDescription: "Urban commercial street flooded after heavy rainfall at dusk, showing submerged vehicle tires, pedestrian traffic carrying umbrellas, and lit storefronts along heritage-style masonry buildings.",
      detectedObjects: ["Submerged cars", "Public bus", "Auto-rickshaws", "Pedestrians with umbrellas", "Storefront signage", "Traffic signals"],
      visibleTextOcr: ["ROY BROTHERS", "BOOK STALL", "TEA SHOP"],
      environmentAndWeather: "Overcast monsoon sky, reflective standing water, active twilight lighting.",
      geographicalClues: ["Bengali script signage visible on shop fascia", "Classic black-and-yellow urban taxi style", "Colonial-era commercial architecture"],
      temporalClues: ["Winter cloudbursts of this intensity are atypical for Kolkata in mid-December; scene strongly resembles peak monsoon conditions (July–September)."],
      visualInconsistencies: ["No clear splicing or cloning artifacts detected in visual inspection."],
      manipulationAssessment: "Image pixels appear internally consistent with a documentary photograph; the primary concern is potential temporal misattribution rather than digital manipulation.",
      manipulationRiskLevel: "Low",
      imageQualityNotes: "Balanced twilight exposure with slight motion blur consistent with handheld low-light photography.",
      limitations: "Archived demonstration analysis. Run a live verification to invoke multimodal AI and real-time Google Search grounding.",
    },
    claimExtraction: {
      mainClaim: "A severe overnight cloudburst flooded a central Kolkata avenue on December 18, 2026.",
      contextSummary: "Breaking weather claim pairing a flooded street image with a winter date.",
      keywords: ["cloudburst", "flood", "Kolkata", "submerged", "overnight"],
      sentiment: "Alarmist / Urgent",
      entities: {
        people: [],
        organizations: [],
        locations: ["Kolkata", "West Bengal", "India"],
        dates: ["2026-12-18"],
        events: ["Overnight cloudburst flooding"],
        numbers: [],
      },
      searchQueries: ["Kolkata severe cloudburst December 2026", "Kolkata flooded avenue Roy Brothers book stall"],
    },
    evidenceAssessments: [],
    temporalVerification: {
      status: "Discrepancy Found",
      summary: "Demonstration case: visual monsoon cues conflict with the claimed December winter date. EXIF timestamps are unavailable.",
      claimedDate: "2026-12-18",
      observedDates: "No EXIF timestamp present; visual seasonal cues resemble July–September monsoon.",
    },
    geographicalVerification: {
      status: "Consistent",
      summary: "Visual clues (regional script signage, vehicle models, architecture) align consistently with Kolkata, West Bengal.",
      claimedLocation: "Kolkata, West Bengal, India",
      observedLocation: "Kolkata regional indicators observed visually",
    },
    contextualVerification: {
      status: "Discrepancy Found",
      summary: "Caption presents the photograph as a breaking December 2026 event despite lacking corroborating live meteorological evidence in this archived demo.",
      alignmentNotes: "Authentic-looking image paired with potentially outdated temporal framing.",
    },
    verdict: "MISLEADING",
    confidenceScore: 71,
    confidenceRationale: "Illustrative demo score reflecting a seasonal mismatch combined with absent EXIF timestamps (not derived from live web search).",
    explanation: "Demonstration Sample: This case shows how TruthLens AI flags recycled/outdated captions. While the geographical setting aligns with Kolkata, heavy monsoon-style inundation paired with a mid-December claim raises a temporal discrepancy.",
    supportingEvidence: ["Geographical indicators visually match Kolkata, West Bengal."],
    contradictingEvidence: ["Heavy monsoon appearance conflicts with typical mid-December dry winter weather."],
    detectedInconsistencies: ["Temporal mismatch between claimed winter date and visible monsoon conditions.", "Missing EXIF capture timestamp."],
    limitations: ["This is a pre-loaded Demonstration Sample (Simulated — No Live Search). Upload an image in Verify an Image to run live Gemini analysis."],
    patternTag: "Outdated / Recycled Photo",
  },
  {
    id: "demo-solar-02",
    createdAt: "2026-12-16T09:10:00.000Z",
    type: "multimodal",
    sourceType: "DEMO_SAMPLE",
    liveSearchConnected: false,
    imagePreviewUrl: "/src/assets/images/sample_satellite_solar_1797962857407.jpg",
    fileName: "demo_solar_array.jpg",
    headline: "Utility-scale solar photovoltaic installation operating across arid desert terrain",
    context: "Archived demonstration case showing how TruthLens AI handles factual, descriptive imagery without sensationalized claims.",
    country: "India",
    state: "Rajasthan",
    city: "Bhadla Region",
    incidentDate: "2026-12-10",
    category: "Environment",
    exif: {
      available: false,
      message: "EXIF metadata not available. The original capture date and location cannot be independently confirmed from this file.",
      flags: ["Demo Sample: No GPS coordinates embedded in sample image."],
      rawCount: 0,
    },
    visionAnalysis: {
      sceneDescription: "High-altitude aerial view of structured dark-blue photovoltaic solar panel arrays deployed across rolling arid desert hills connected by service roads and substation infrastructure.",
      detectedObjects: ["Solar panel arrays", "Access roads", "Inverter stations", "Arid hills"],
      visibleTextOcr: [],
      environmentAndWeather: "Clear late-afternoon sunlight, dry scrubland desert terrain, minimal cloud cover.",
      geographicalClues: ["Arid desert foothills compatible with large-scale solar parks in several global regions."],
      temporalClues: ["No specific calendar-year indicators visible in the landscape."],
      visualInconsistencies: ["Uniform shadow geometry consistent across panel rows and hill contours."],
      manipulationAssessment: "No obvious visual splicing or shadow inconsistencies observed. Appearance alone cannot prove provenance.",
      manipulationRiskLevel: "Low",
      imageQualityNotes: "Sharp aerial perspective with balanced dynamic range.",
      limitations: "Archived demonstration analysis. Live satellite cross-matching requires external search integration.",
    },
    claimExtraction: {
      mainClaim: "A utility-scale solar photovoltaic array is operating across arid desert terrain.",
      contextSummary: "Straightforward descriptive caption about renewable energy infrastructure.",
      keywords: ["solar", "photovoltaic", "utility-scale", "arid", "desert"],
      sentiment: "Neutral",
      entities: {
        people: [],
        organizations: [],
        locations: ["Bhadla Region", "Rajasthan", "India"],
        dates: ["2026-12-10"],
        events: ["Solar power plant operation"],
        numbers: [],
      },
      searchQueries: ["Rajasthan solar park aerial view", "utility scale solar array Bhadla"],
    },
    evidenceAssessments: [],
    temporalVerification: {
      status: "Unverified",
      summary: "Demonstration case: no specific breaking-news date conflict found, though exact capture date cannot be confirmed without EXIF.",
      claimedDate: "2026-12-10",
      observedDates: "No EXIF timestamp present.",
    },
    geographicalVerification: {
      status: "Unverified",
      summary: "Arid foothills are plausible for multiple desert solar regions globally; exact GPS site verification requires metadata or satellite comparison.",
      claimedLocation: "Bhadla Region, Rajasthan, India",
      observedLocation: "Unconfirmed arid terrain",
    },
    contextualVerification: {
      status: "Consistent",
      summary: "Visual content directly matches the descriptive claim of a large-scale solar installation in arid terrain.",
      alignmentNotes: "High semantic alignment between image and caption.",
    },
    verdict: "TRUE",
    confidenceScore: 76,
    confidenceRationale: "Illustrative demo score reflecting strong visual-caption alignment on a non-sensationalized descriptive claim (no live web search).",
    explanation: "Demonstration Sample: The visual scene directly and accurately depicts what the caption describes. Because no GPS metadata is embedded, exact site attribution should be treated with appropriate caution.",
    supportingEvidence: ["Aerial photograph clearly depicts utility-scale photovoltaic infrastructure in arid terrain."],
    contradictingEvidence: [],
    detectedInconsistencies: ["Exact geographical site cannot be confirmed solely from visual terrain without GPS metadata."],
    limitations: ["This is a pre-loaded Demonstration Sample (Simulated — No Live Search)."],
    patternTag: "Verified Visual Alignment",
  },
  {
    id: "demo-smoke-03",
    createdAt: "2026-12-12T18:45:00.000Z",
    type: "multimodal",
    sourceType: "DEMO_SAMPLE",
    liveSearchConnected: false,
    imagePreviewUrl: "/src/assets/images/sample_city_smoke_1797962856478.jpg",
    fileName: "demo_skyline_smoke.jpg",
    headline: "Massive industrial explosion destroys downtown skyscraper district tonight",
    context: "Archived demonstration case illustrating exaggerated captions attached to distant smoke/haze imagery.",
    country: "United States",
    state: "California",
    city: "Los Angeles",
    incidentDate: "2026-12-12",
    category: "Accidents",
    exif: {
      available: false,
      message: "EXIF metadata not available. The original capture date and location cannot be independently confirmed from this file.",
      flags: ["Demo Sample: No camera metadata available."],
      rawCount: 0,
    },
    visionAnalysis: {
      sceneDescription: "Telephoto dusk skyline shot showing intact high-rise office buildings with a large plume of gray-brown smoke rising from terrain behind the skyline rather than from destroyed towers.",
      detectedObjects: ["City skyline towers", "Highway traffic", "Distant smoke plume", "Low haze layer"],
      visibleTextOcr: [],
      environmentAndWeather: "Warm orange dusk haze, calm lighting across intact downtown buildings.",
      geographicalClues: ["Skyline profile resembles a major North American metropolitan basin."],
      temporalClues: ["Normal evening commuter traffic visible on foreground freeway."],
      visualInconsistencies: ["Smoke originates well behind the skyline silhouette, contradicting claims of skyscraper destruction."],
      manipulationAssessment: "No obvious splicing anomalies detected in pixels; discrepancy lies in the claim text exaggerating the visual scene.",
      manipulationRiskLevel: "Low",
      imageQualityNotes: "Telephoto compression visually brings the distant plume closer to the towers.",
      limitations: "Archived demonstration analysis. Live news verification requires Google Search grounding.",
    },
    claimExtraction: {
      mainClaim: "A massive industrial explosion destroyed the downtown skyscraper district on December 12, 2026.",
      contextSummary: "Sensationalized disaster claim paired with telephoto smoke plume image.",
      keywords: ["explosion", "destroys", "downtown", "skyscraper", "smoke"],
      sentiment: "Sensationalized",
      entities: {
        people: [],
        organizations: [],
        locations: ["Los Angeles", "California", "United States"],
        dates: ["2026-12-12"],
        events: ["Alleged downtown industrial explosion"],
        numbers: [],
      },
      searchQueries: ["Los Angeles downtown skyscraper explosion December 2026", "LA skyline smoke plume wildfire"],
    },
    evidenceAssessments: [],
    temporalVerification: {
      status: "Unverified",
      summary: "No EXIF timestamp is present to independently verify the capture date.",
      claimedDate: "2026-12-12",
      observedDates: "Unavailable",
    },
    geographicalVerification: {
      status: "Consistent",
      summary: "Urban basin and highway layout are broadly consistent with a major U.S. metropolitan skyline.",
      claimedLocation: "Los Angeles, California, United States",
      observedLocation: "Metropolitan skyline basin",
    },
    contextualVerification: {
      status: "Discrepancy Found",
      summary: "The claim states downtown skyscrapers were destroyed, yet all visible towers remain intact and traffic flows normally; the plume rises in the distance behind the district.",
      alignmentNotes: "Telephoto perspective compression may exaggerate proximity between smoke and skyline.",
    },
    verdict: "FALSE",
    confidenceScore: 81,
    confidenceRationale: "Illustrative demo score based on direct visual contradiction between intact skyscrapers and claim of destruction (no live web search).",
    explanation: "Demonstration Sample: Visual inspection directly contradicts the sensationalized claim that the downtown skyscraper district was destroyed. All skyline structures appear intact, and the smoke originates behind the buildings.",
    supportingEvidence: [],
    contradictingEvidence: ["All visible downtown skyscrapers remain structurally intact.", "Commuter traffic moves normally with no visible emergency cordon."],
    detectedInconsistencies: ["Direct visual contradiction: smoke plume sits behind the skyline rather than erupting from destroyed buildings.", "Sensationalized language ('destroys') unsupported by visual evidence."],
    limitations: ["This is a pre-loaded Demonstration Sample (Simulated — No Live Search)."],
    patternTag: "Exaggerated / Sensationalized Caption",
  },
  {
    id: "demo-health-04",
    createdAt: "2026-12-09T11:15:00.000Z",
    type: "text-only",
    sourceType: "DEMO_SAMPLE",
    liveSearchConnected: false,
    headline: "New unverified viral message claims drinking boiled lemon water cures all viral infections in 24 hours",
    context: "Archived demonstration case showing text-only claim extraction on health misinformation.",
    country: "Global / Multiple",
    state: "",
    city: "",
    incidentDate: "2026-12-09",
    category: "Health",
    claimExtraction: {
      mainClaim: "Drinking boiled lemon water cures all viral infections within 24 hours.",
      contextSummary: "Broad medical cure claim lacking clinical citation or named health authority.",
      keywords: ["boiled", "lemon water", "cures", "viral infections", "24 hours"],
      sentiment: "Sensationalized",
      entities: {
        people: [],
        organizations: [],
        locations: [],
        dates: ["2026-12-09"],
        events: [],
        numbers: ["24 hours"],
      },
      searchQueries: ["boiled lemon water cure viral infections fact check"],
    },
    evidenceAssessments: [],
    temporalVerification: {
      status: "Unverified",
      summary: "Evergreen health rumor with no specific verified incident date.",
      claimedDate: "2026-12-09",
      observedDates: "No live search attached to archived demo sample.",
    },
    geographicalVerification: {
      status: "Unverified",
      summary: "Circulated globally across messaging apps without a single origin location.",
      claimedLocation: "Global / Multiple",
      observedLocation: "Not applicable",
    },
    contextualVerification: {
      status: "Discrepancy Found",
      summary: "Absolute medical claims ('cures all viral infections in 24 hours') lack scientific plausibility and require official health authority verification.",
      alignmentNotes: "Text-only claim — run live Text Verification to retrieve real WHO / CDC / fact-checker links.",
    },
    verdict: "INSUFFICIENT EVIDENCE",
    confidenceScore: 42,
    confidenceRationale: "Demo sample intentionally marked with modest confidence to emphasize that live clinical evidence retrieval was not executed for this archived record.",
    explanation: "Demonstration Sample: Broad 'miracle cure' health claims require verification against official medical bodies such as WHO, CDC, or peer-reviewed studies. Run this claim through live Text Verification to fetch real search citations.",
    supportingEvidence: [],
    contradictingEvidence: ["No peer-reviewed evidence supports a universal 24-hour cure for viral infections via lemon water."],
    detectedInconsistencies: ["Missing institutional attribution or clinical citation."],
    limitations: ["This is a pre-loaded Demonstration Sample (Simulated — No Live Search)."],
    patternTag: "Unverified Health Claim",
  },
];

export function loadReports(): VerificationReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_SAMPLES));
      return DEMO_SAMPLES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEMO_SAMPLES;
    return parsed as VerificationReport[];
  } catch {
    return DEMO_SAMPLES;
  }
}

export function saveReports(reports: VerificationReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // If localStorage hits quota due to large images, trim previews from oldest entries
    const trimmed = reports.map((r, i) =>
      i >= 5 && r.sourceType !== "DEMO_SAMPLE" ? { ...r, imagePreviewUrl: undefined } : r
    );
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore unrecoverable storage quota errors silently
    }
  }
}

export function addReport(report: VerificationReport): VerificationReport[] {
  const existing = loadReports();
  const next = [report, ...existing];
  saveReports(next);
  return next;
}

export function deleteReport(id: string): VerificationReport[] {
  const existing = loadReports();
  const next = existing.filter((r) => r.id !== id);
  saveReports(next);
  return next;
}

export function resetToDemoSamples(): VerificationReport[] {
  saveReports(DEMO_SAMPLES);
  return DEMO_SAMPLES;
}
