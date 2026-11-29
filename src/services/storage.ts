import {
  AISettings,
  MarketEvent,
  OneDriveBackupPayload,
  PlannedPost,
  PublishedPost,
} from '../types';

export const DEFAULT_BRAND_DNA =
  'Compte artisanal de créations en fleurs séchées et stabilisées basé en Ardèche/Drôme (Guilherand-Granges / Saint-Péray / Valence). Univers doux, poétique, naturel et fait-main (couronnes murales, cloches fleuries, bouquets, cadeaux personnalisés, marchés de créateurs). Axes prioritaires de croissance : humaniser le compte (montrer la créatrice en atelier), multiplier les formats courts dynamiques (Reels 5-8s), ancrer la visibilité locale (07/26) et convertir les visiteurs des marchés en abonnés engagés.';

const KEYS = {
  DNA: 'mbf_brand_dna_v1',
  PLANNED: 'mbf_planned_posts_v1',
  HISTORY: 'mbf_published_history_v1',
  MARKETS: 'mbf_markets_v1',
  AI_SETTINGS: 'mbf_ai_settings_v1',
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadBrandDNA(): string {
  const saved = localStorage.getItem(KEYS.DNA);
  return saved && saved.trim().length > 0 ? saved : DEFAULT_BRAND_DNA;
}

export function saveBrandDNA(dna: string): void {
  localStorage.setItem(KEYS.DNA, dna);
}

export function loadPlannedPosts(): PlannedPost[] {
  const posts = safeParse<PlannedPost[]>(localStorage.getItem(KEYS.PLANNED), []);
  return [...posts].sort((a, b) => a.date.localeCompare(b.date));
}

export function savePlannedPosts(posts: PlannedPost[]): void {
  const sorted = [...posts].sort((a, b) => a.date.localeCompare(b.date));
  localStorage.setItem(KEYS.PLANNED, JSON.stringify(sorted));
}

export function loadPublishedHistory(): PublishedPost[] {
  const history = safeParse<PublishedPost[]>(localStorage.getItem(KEYS.HISTORY), []);
  return [...history].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function savePublishedHistory(history: PublishedPost[]): void {
  const sorted = [...history].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  localStorage.setItem(KEYS.HISTORY, JSON.stringify(sorted));
}

export function loadMarkets(): MarketEvent[] {
  const markets = safeParse<MarketEvent[]>(localStorage.getItem(KEYS.MARKETS), []);
  return [...markets].sort((a, b) => a.eventDate.localeCompare(b.eventDate));
}

export function saveMarkets(markets: MarketEvent[]): void {
  const sorted = [...markets].sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  localStorage.setItem(KEYS.MARKETS, JSON.stringify(sorted));
}

export function loadAISettings(): AISettings {
  return safeParse<AISettings>(localStorage.getItem(KEYS.AI_SETTINGS), {
    provider: 'gemini',
    geminiApiKey: '',
    openaiApiKey: '',
  });
}

export function saveAISettings(settings: AISettings): void {
  localStorage.setItem(KEYS.AI_SETTINGS, JSON.stringify(settings));
}

export function buildOneDrivePayload(): OneDriveBackupPayload {
  return {
    app: 'mabullefleurie-coach',
    version: 1,
    exportedAt: new Date().toISOString(),
    brandDNA: loadBrandDNA(),
    plannedPosts: loadPlannedPosts(),
    markets: loadMarkets(),
    publishedHistory: loadPublishedHistory(),
  };
}

/**
 * Exporte le planning complet en JSON via Web Share API (iOS / Android -> OneDrive / Fichiers)
 * avec repli automatique en téléchargement direct.
 */
export async function exportPlanningToOneDrive(): Promise<'shared' | 'downloaded'> {
  const payload = buildOneDrivePayload();
  const jsonString = JSON.stringify(payload, null, 2);
  const fileName = 'mabullefleurie-planning.json';
  const blob = new Blob([jsonString], { type: 'application/json' });
  const file = new File([blob], fileName, { type: 'application/json' });

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: 'Sauvegarde Ma Bulle Fleurie',
        text: 'Planning et mémoire Instagram Ma Bulle Fleurie',
        files: [file],
      });
      return 'shared';
    } catch (err) {
      // Si l'utilisatrice annule le partage, ne pas forcer un téléchargement indésirable
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}

export interface MergeImportResult {
  addedPosts: number;
  addedMarkets: number;
  addedHistory: number;
  plannedPosts: PlannedPost[];
  markets: MarketEvent[];
  publishedHistory: PublishedPost[];
  brandDNA: string;
}

/**
 * Fusionne un fichier JSON importé (OneDrive / Fichiers) sans écraser l'historique déjà publié.
 */
export function mergeImportedPlanning(rawJson: string): MergeImportResult {
  const parsed = JSON.parse(rawJson) as Partial<OneDriveBackupPayload>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Fichier JSON invalide.');
  }

  const currentPlanned = loadPlannedPosts();
  const currentMarkets = loadMarkets();
  const currentHistory = loadPublishedHistory();
  let currentDNA = loadBrandDNA();

  const existingPostIds = new Set(currentPlanned.map((p) => p.id));
  const incomingPlanned = Array.isArray(parsed.plannedPosts) ? parsed.plannedPosts : [];
  let addedPosts = 0;
  for (const post of incomingPlanned) {
    if (post && post.id && post.date && post.caption && !existingPostIds.has(post.id)) {
      currentPlanned.push(post);
      existingPostIds.add(post.id);
      addedPosts++;
    }
  }

  const existingMarketIds = new Set(currentMarkets.map((m) => m.id));
  const incomingMarkets = Array.isArray(parsed.markets) ? parsed.markets : [];
  let addedMarkets = 0;
  for (const market of incomingMarkets) {
    if (market && market.id && market.name && !existingMarketIds.has(market.id)) {
      currentMarkets.push(market);
      existingMarketIds.add(market.id);
      addedMarkets++;
    }
  }

  // Conserve intact l'historique local déjà validé ; ajoute uniquement les entrées absentes
  const existingHistoryIds = new Set(currentHistory.map((h) => h.id));
  const incomingHistory = Array.isArray(parsed.publishedHistory) ? parsed.publishedHistory : [];
  let addedHistory = 0;
  for (const item of incomingHistory) {
    if (item && item.id && item.publishedAt && !existingHistoryIds.has(item.id)) {
      currentHistory.push(item);
      existingHistoryIds.add(item.id);
      addedHistory++;
    }
  }

  if (
    typeof parsed.brandDNA === 'string' &&
    parsed.brandDNA.trim().length > 0 &&
    currentDNA === DEFAULT_BRAND_DNA
  ) {
    currentDNA = parsed.brandDNA;
    saveBrandDNA(currentDNA);
  }

  savePlannedPosts(currentPlanned);
  saveMarkets(currentMarkets);
  savePublishedHistory(currentHistory);

  return {
    addedPosts,
    addedMarkets,
    addedHistory,
    plannedPosts: loadPlannedPosts(),
    markets: loadMarkets(),
    publishedHistory: loadPublishedHistory(),
    brandDNA: currentDNA,
  };
}
