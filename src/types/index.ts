export type PostFormat = 'Story' | 'Reel' | 'Carrousel';

export type PostObjective = 'Coulisses' | 'Produit' | 'Preuve sociale' | 'Qui suis-je';

export type FeelingRating = 'Moyen' | 'Bien' | 'Top';

export type AIProvider = 'gemini' | 'openai';

export interface StructuredPostProposal {
  format: PostFormat;
  objective: PostObjective;
  title: string;
  visualIdea: string;
  caption: string;
  hashtags: string;
  algoTip: string;
}

export interface PlannedPost {
  id: string;
  date: string; // YYYY-MM-DD
  format: PostFormat;
  objective: PostObjective;
  title: string;
  visualIdea: string;
  caption: string;
  hashtags: string;
  algoTip: string;
  marketId?: string;
  marketStepLabel?: string; // ex: "J-7", "Jour J"
  createdAt: string;
}

export interface PublishedPost {
  id: string;
  publishedAt: string; // YYYY-MM-DD
  format: PostFormat;
  objective: PostObjective;
  theme: string;
  caption: string;
  hashtags?: string;
  feeling: FeelingRating;
  note?: string;
}

export interface MarketEvent {
  id: string;
  name: string;
  location: string;
  eventDate: string; // YYYY-MM-DD
  featuredProducts: string;
  createdAt: string;
}

export interface AISettings {
  provider: AIProvider;
  geminiApiKey: string;
  openaiApiKey: string;
  lastActiveGeminiModel?: string;
}

/** Messages stockés uniquement en mémoire vive (RAM), jamais sur disque */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  proposal?: StructuredPostProposal;
  sourceLabel?: string; // ex: "Gemini Hydrogen", "Gemini 2.5 Flash", "Hors-ligne"
  timestamp: number;
}

export interface SmartPromptSuggestion {
  contextReason: string;
  badgeText: string;
  promptText: string;
  targetDate: string;
}

export interface OneDriveBackupPayload {
  app: 'mabullefleurie-coach';
  version: number;
  exportedAt: string;
  brandDNA: string;
  plannedPosts: PlannedPost[];
  markets: MarketEvent[];
  publishedHistory: PublishedPost[];
}
