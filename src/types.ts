export type NavPage =
  | "dashboard"
  | "verify"
  | "text-verify"
  | "image-analysis"
  | "metadata"
  | "evidence"
  | "history"
  | "analytics"
  | "about";

export type VerdictType = "TRUE" | "MISLEADING" | "FALSE" | "INSUFFICIENT EVIDENCE";

export type VerificationCategory =
  | "Politics"
  | "Natural Disasters"
  | "Accidents"
  | "Health"
  | "Science and Technology"
  | "Crime and Safety"
  | "Environment"
  | "Social Media News"
  | "General News";

export const VERIFICATION_CATEGORIES: VerificationCategory[] = [
  "Politics",
  "Natural Disasters",
  "Accidents",
  "Health",
  "Science and Technology",
  "Crime and Safety",
  "Environment",
  "Social Media News",
  "General News",
];

export const COUNTRIES = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Japan",
  "Brazil",
  "Singapore",
  "United Arab Emirates",
  "Global / Multiple",
  "Other",
];

export interface HistogramBin {
  bucket: number;
  r: number;
  g: number;
  b: number;
  luma: number;
}

export interface CvMetrics {
  width: number;
  height: number;
  aspectRatio: string;
  format: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
  avgBrightness: number; // 0-255
  contrastStdDev: number; // 0-128
  avgSaturation: number; // 0-100
  sharpnessScore: number; // normalized 0-100
  qualityLabel: "High" | "Moderate" | "Low";
  dominantColors: Array<{ hex: string; percentage: number }>;
  histogram: HistogramBin[];
  perceptualHash: string;
  elaDataUrl?: string;
  elaMeanDiff?: number;
  elaHighVarianceRatio?: number;
  duplicateMatches?: Array<{ id: string; headline: string; hammingDistance: number; similarity: number }>;
}

export interface ExifData {
  available: boolean;
  message: string;
  make?: string;
  model?: string;
  dateTimeOriginal?: string;
  modifyDate?: string;
  software?: string;
  width?: number;
  height?: number;
  orientation?: string;
  iso?: number;
  exposureTime?: string;
  fNumber?: string;
  focalLength?: string;
  gps?: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  flags: string[];
  rawCount: number;
}

export interface VisionAnalysis {
  sceneDescription: string;
  detectedObjects: string[];
  visibleTextOcr: string[];
  environmentAndWeather: string;
  geographicalClues: string[];
  temporalClues: string[];
  visualInconsistencies: string[];
  manipulationAssessment: string;
  manipulationRiskLevel: "Low" | "Moderate" | "Elevated" | "Inconclusive";
  imageQualityNotes: string;
  limitations: string;
}

export interface ClaimExtraction {
  mainClaim: string;
  contextSummary: string;
  keywords: string[];
  sentiment: "Neutral" | "Alarmist / Urgent" | "Positive" | "Negative" | "Sensationalized";
  entities: {
    people: string[];
    organizations: string[];
    locations: string[];
    dates: string[];
    events: string[];
    numbers: string[];
  };
  searchQueries: string[];
}

export interface EvidenceSource {
  url: string;
  sourceName: string;
  headline: string;
  publicationDate: string;
  summary: string;
  credibilityTier: "Fact-Checker" | "Official / Gov" | "Major News" | "Institutional" | "Web Source";
  stance: "Supports" | "Contradicts" | "Context Only";
}

export interface TemporalVerification {
  status: "Consistent" | "Discrepancy Found" | "Unverified";
  summary: string;
  claimedDate: string;
  observedDates: string;
}

export interface GeographicalVerification {
  status: "Consistent" | "Discrepancy Found" | "Unverified";
  summary: string;
  claimedLocation: string;
  observedLocation: string;
}

export interface ContextualVerification {
  status: "Consistent" | "Discrepancy Found" | "Unverified";
  summary: string;
  alignmentNotes: string;
}

export interface VerificationReport {
  id: string;
  createdAt: string;
  type: "multimodal" | "text-only";
  sourceType: "LIVE_AI" | "DEMO_SAMPLE";
  liveSearchConnected: boolean;
  searchError?: string | null;
  imagePreviewUrl?: string;
  fileName?: string;
  headline: string;
  context: string;
  country: string;
  state: string;
  city: string;
  incidentDate: string;
  category: VerificationCategory;
  cvMetrics?: CvMetrics;
  exif?: ExifData;
  visionAnalysis?: VisionAnalysis;
  claimExtraction: ClaimExtraction;
  groundedSummary?: string;
  evidenceAssessments: EvidenceSource[];
  temporalVerification: TemporalVerification;
  geographicalVerification: GeographicalVerification;
  contextualVerification: ContextualVerification;
  verdict: VerdictType;
  confidenceScore: number;
  confidenceRationale: string;
  explanation: string;
  supportingEvidence: string[];
  contradictingEvidence: string[];
  detectedInconsistencies: string[];
  limitations: string[];
  patternTag?: string;
}

export interface ServerHealth {
  status: string;
  aiConfigured: boolean;
  liveSearchSupported: boolean;
  model: string;
  timestamp: string;
}
