export type EditorialStatus =
  | "idea"
  | "draft"
  | "ai_review"
  | "approved"
  | "published"
  | "quarantine"
  | "refresh";

export type ReviewStatus = "pending" | "approved" | "rejected";

export type Blog = {
  slug: string;
  name: string;
  tagline: string;
  niche: string;
  description: string;
  audience: string;
  accent: string;
  priority: "alta" | "media";
  cadence: string;
  monetization: string[];
  categories: string[];
  recurringTopics: string[];
  sources: string[];
  editorId: string;
};

export type Editor = {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar: string;
  expertise: string[];
};

export type SourceRef = {
  title: string;
  url: string;
  publisher: string;
};

export type AffiliateBlock = {
  store: string;
  label: string;
  url: string;
  note: string;
};

export type ProductPick = {
  name: string;
  bestFor: string;
  price: string;
  store: string;
  pros: string[];
  cons: string[];
  url: string;
  image?: string;
};

export type Article = {
  slug: string;
  blog: string;
  status: EditorialStatus;
  seoTitle: string;
  discoverTitle: string;
  metaDescription: string;
  category: string;
  editorId?: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  heroImage: string;
  summary: string;
  readMinutes: number;
  content: string[];
  faqs: { question: string; answer: string }[];
  sources: SourceRef[];
  affiliates?: AffiliateBlock[];
  productPicks?: ProductPick[];
  schemaType: "Article" | "Review" | "FAQPage" | "Product";
  reviewScore?: number;
  reviewNotes?: string[];
  reviewStatus?: ReviewStatus;
  generatedBy?: "human" | "ai";
  automationRunId?: string;
  sourceSignals?: string[];
  qualityChecklist?: {
    hasSources: boolean;
    hasLocalContext: boolean;
    hasAffiliateDisclosure: boolean;
    isUseful: boolean;
    isNotClickbait: boolean;
    isNotBoring: boolean;
  };
};

export type EditorialIdea = {
  title: string;
  blog: string;
  category: string;
  angle: string;
  demand: number;
  buyingIntent: number;
  freshness: number;
  competitionGap: number;
  affiliatePotential: number;
  discoverPotential: number;
};

export type SourceSignal = {
  id: string;
  title: string;
  url: string;
  publisher: string;
  blog: string;
  category: string;
  traffic?: string;
  score: number;
  reason: string;
  capturedAt: string;
};

export type ReviewResult = {
  overallScore: number;
  boringScore: number;
  clickbaitRisk: number;
  factualRisk: number;
  decision: "approve" | "rewrite" | "reject";
  notes: string[];
};

export type AutomationRun = {
  id: string;
  startedAt: string;
  finishedAt: string;
  mode: "manual" | "cron";
  created: number;
  published: number;
  quarantined: number;
  errors: string[];
};

export type AutomationState = {
  date: string;
  counts: Record<string, number>;
};

export type BlogMetric = {
  blog: string;
  week: string;
  impressions: number;
  clicks: number;
  affiliateRevenue: number;
  adsenseRevenue: number;
  decision: "scale" | "keep" | "pause";
};
