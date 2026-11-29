import { MarketEvent, PlannedPost, PublishedPost, SmartPromptSuggestion } from '../types';

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function formatShortFrenchDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function daysBetween(fromISO: string, toISO: string): number {
  const [y1, m1, d1] = fromISO.split('-').map(Number);
  const [y2, m2, d2] = toISO.split('-').map(Number);
  const a = Date.UTC(y1, m1 - 1, d1);
  const b = Date.UTC(y2, m2 - 1, d2);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

function getCurrentSeasonLabel(): string {
  const month = new Date().getMonth() + 1;
  if (month === 12 || month <= 2) return 'd’hiver et de fin d’année';
  if (month >= 3 && month <= 5) return 'de printemps';
  if (month >= 6 && month <= 8) return 'd’été';
  return 'd’automne';
}

/**
 * Calcule instantanément (0ms, hors-ligne) le meilleur prompt prêt à l'emploi
 * en croisant le calendrier (posts planifiés + marchés), la mémoire des publications et la date du jour.
 */
export function getDailySmartPrompt(
  plannedPosts: PlannedPost[],
  markets: MarketEvent[],
  publishedHistory: PublishedPost[]
): SmartPromptSuggestion {
  const today = getTodayISO();
  const tomorrow = addDaysISO(today, 1);

  // 1. Priorité au post prévu aujourd'hui ou dans les 2 prochains jours
  const dueSoon = plannedPosts.find((p) => {
    const diff = daysBetween(today, p.date);
    return diff >= 0 && diff <= 2;
  });

  if (dueSoon) {
    const diff = daysBetween(today, dueSoon.date);
    const whenText = diff === 0 ? 'prévu aujourd’hui' : diff === 1 ? 'prévu demain' : `dans ${diff} jours`;
    const market = dueSoon.marketId ? markets.find((m) => m.id === dueSoon.marketId) : undefined;
    const marketDetail = market ? ` pour ${market.name} (${market.location})` : '';

    return {
      badgeText: `Calendrier · ${dueSoon.format} ${whenText}`,
      contextReason: `${dueSoon.title}${marketDetail}`,
      targetDate: dueSoon.date,
      promptText: `Prépare-moi un ${dueSoon.format} (${dueSoon.objective}) ${whenText}${marketDetail} autour de "${dueSoon.title}". Base actuelle : "${dueSoon.visualIdea}". Rends la légende chaleureuse, naturelle et prête à poster.`,
    };
  }

  // 2. Sinon, vérifier un marché à venir dans les 10 prochains jours
  const upcomingMarket = markets.find((m) => {
    const diff = daysBetween(today, m.eventDate);
    return diff >= 0 && diff <= 10;
  });

  if (upcomingMarket) {
    const diff = daysBetween(today, upcomingMarket.eventDate);
    return {
      badgeText: `Marché dans ${diff} jour${diff > 1 ? 's' : ''}`,
      contextReason: `${upcomingMarket.name} · ${upcomingMarket.location}`,
      targetDate: today,
      promptText: `Je participe bientôt à "${upcomingMarket.name}" à ${upcomingMarket.location} (dans ${diff} jours) avec mes ${upcomingMarket.featuredProducts}. Crée-moi un Reel ou une Story rapide de coulisses pour donner envie aux habitants du coin de passer me voir.`,
    };
  }

  // 3. Si aucun historique publié : premier lancement guidé adapté à la saison
  if (publishedHistory.length === 0) {
    const season = getCurrentSeasonLabel();
    return {
      badgeText: 'Prêt en 1 clic · Idée du jour',
      contextReason: 'Premier post court en atelier pour ancrer la présence locale 07/26',
      targetDate: today,
      promptText: `Crée-moi un Reel très simple de 6 secondes à filmer aujourd’hui dans mon atelier en Ardèche/Drôme : mes mains en train de préparer une création ${season} en fleurs séchées, avec une légende humaine et engageante.`,
    };
  }

  // 4. Analyse de la mémoire des 10 derniers posts : varier les formats & capitaliser sur les "Top"
  const recent = publishedHistory.slice(0, 10);
  const hasRecentReel = recent.slice(0, 3).some((p) => p.format === 'Reel');
  const hasRecentQuiSuisJe = recent.some((p) => p.objective === 'Qui suis-je');
  const lastTop = recent.find((p) => p.feeling === 'Top');

  if (!hasRecentReel) {
    return {
      badgeText: 'Mémoire · Format Reel conseillé',
      contextReason: 'Aucun Reel parmi vos 3 derniers posts · Idéal pour toucher de nouveaux abonnés locaux',
      targetDate: tomorrow,
      promptText: `Mes derniers posts étaient surtout des ${recent[0].format}s. Propose-moi un Reel ultra-simple de 6 secondes à filmer en atelier aujourd’hui (couronne ou bouquet en cours) pour dynamiser la visibilité locale Ardèche/Drôme.`,
    };
  }

  if (!hasRecentQuiSuisJe) {
    return {
      badgeText: 'Mémoire · Lien humain conseillé',
      contextReason: 'Aucun post "Qui suis-je" récemment · Humaniser le compte',
      targetDate: tomorrow,
      promptText: `Je n’ai pas parlé de moi récemment. Prépare-moi un Carrousel ou une Story "Qui suis-je" chaleureux qui montre la créatrice derrière @mabullefleurie entre Guilherand-Granges, Saint-Péray et Valence.`,
    };
  }

  if (lastTop) {
    return {
      badgeText: `Mémoire · Suite à votre post Top`,
      contextReason: `Votre ${lastTop.format} "${lastTop.theme}" a eu un ressenti Top`,
      targetDate: tomorrow,
      promptText: `Mon post récent "${lastTop.theme}" (${lastTop.format}) a très bien fonctionné ! Propose-moi une nouvelle variation fraîche et naturelle dans le même esprit pour ma prochaine publication.`,
    };
  }

  const season = getCurrentSeasonLabel();
  return {
    badgeText: 'Mémoire + Saison · Idée prête',
    contextReason: `Nouvelle création ${season} adaptée à votre rythme`,
    targetDate: tomorrow,
    promptText: `Propose-moi une nouvelle idée de post ${season} (format court et facile à photographier) pour mettre en avant mon savoir-faire artisanal en fleurs séchées.`,
  };
}
