import { MarketEvent, PlannedPost } from '../types';
import { addDaysISO } from './promptAdvisor';

function buildLocationTag(location: string): string {
  const clean = location
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
  return clean ? `#${clean}` : '#ardechedrome';
}

/**
 * Génère les 6 étapes clés du rétroplanning marché (J-7 à J+1)
 * calées sur la date de l'événement et prêtes pour Aujourd'hui & l'export .ics.
 */
export function generateMarketRetroplanning(
  market: MarketEvent
): PlannedPost[] {
  const locTag = buildLocationTag(market.location);
  const products = market.featuredProducts.trim() || 'couronnes murales, cloches fleuries et bouquets séchés';
  const baseTag = `#mabullefleurie #fleurssechees #marchedecreateurs ${locTag} #ardeche #drome #faitmain`;

  const steps: Array<{
    offsetDays: number;
    stepLabel: string;
    format: PlannedPost['format'];
    objective: PlannedPost['objective'];
    title: string;
    visualIdea: string;
    caption: string;
    algoTip: string;
  }> = [
    {
      offsetDays: -7,
      stepLabel: 'J-7',
      format: 'Carrousel',
      objective: 'Produit',
      title: `Annonce · ${market.name}`,
      visualIdea: `Slide 1 : Belle photo d'ensemble de vos ${products} avec texte clair "${market.name} — ${market.location}". Slide 2-3 : Gros plans sur 2 pièces phares qui seront sur le stand.`,
      caption: `Notez bien le rendez-vous ! Dans une semaine, je pose mes valises fleuries à ${market.location} pour ${market.name}.\n\nJ'y emmène mes dernières créations en fleurs séchées : ${products}.\nVenez choisir votre pièce coup de cœur en vrai !\n\nVous connaissez déjà ce marché ? Dites-le-moi en commentaire.`,
      algoTip: 'Taguez la ville et partagez le carrousel en Story avec le lieu.',
    },
    {
      offsetDays: -4,
      stepLabel: 'J-4',
      format: 'Story',
      objective: 'Coulisses',
      title: `Coulisses atelier · ${market.name}`,
      visualIdea: `Photo ou courte vidéo de votre table d'atelier avec les étiquettes kraft, les caisses de transport et vos ${products} en cours de finition.`,
      caption: `J-4 avant ${market.name} à ${market.location} ! À l'atelier, ça coupe, ça noue et ça prépare les caisses pour vous gâter ce week-end.`,
      algoTip: 'Ajoutez un sticker Sondage ("Vous préférez les tons doux ou terracotta ?").',
    },
    {
      offsetDays: -2,
      stepLabel: 'J-2',
      format: 'Reel',
      objective: 'Produit',
      title: `Zoom création · ${market.name}`,
      visualIdea: `Vidéo courte de 6 secondes (plan serré lumière naturelle) sur une pièce phare parmi vos ${products}, tenue à la main ou posée sur du lin.`,
      caption: `Aperçu d'une pièce unique qui sera disponible à ${market.location} pour ${market.name} !\nChaque brin est travaillé à la main pour garder sa douceur toute l'année.\n\nPassez la voir de près sur le stand !`,
      algoTip: 'Écrivez "À retrouver à ' + market.location + ' dans 2 jours" sur les 2 premières secondes.',
    },
    {
      offsetDays: -1,
      stepLabel: 'J-1',
      format: 'Story',
      objective: 'Coulisses',
      title: `Infos pratiques · Demain à ${market.location}`,
      visualIdea: `Photo souriante en atelier avec une création + texte bien lisible : Nom du marché, Lieu exact (${market.location}) et horaires d'ouverture.`,
      caption: `C'est demain ! Retrouvez Ma Bulle Fleurie à ${market.name} (${market.location}).\nPassez discuter fleurs séchées et découvrir toutes les nouveautés sur place !`,
      algoTip: 'Utilisez le sticker Lieu + un sticker Compte à rebours pour les rappels.',
    },
    {
      offsetDays: 0,
      stepLabel: 'Jour J',
      format: 'Story',
      objective: 'Preuve sociale',
      title: `En direct du stand · ${market.name}`,
      visualIdea: `Tour rapide de votre stand installé le matin (plan large accueillant + petit selfie souriant derrière vos fleurs).`,
      caption: `Le stand est prêt à ${market.location} pour ${market.name} !\nJe vous accueille toute la journée avec mes ${products}. À tout de suite ! 🌿`,
      algoTip: 'Mentionnez le compte organisateur du marché s’il a un profil Instagram pour être repartagée.',
    },
    {
      offsetDays: 1,
      stepLabel: 'J+1',
      format: 'Story',
      objective: 'Preuve sociale',
      title: `Merci · Retour de ${market.name}`,
      visualIdea: `Photo chaleureuse du stand en fin de journée ou d'un bouquet emballé pour une cliente, avec un grand "Merci !".`,
      caption: `Merci infiniment pour vos sourires, vos échanges et vos coups de cœur hier à ${market.name} (${market.location}) !\nSi vous avez manqué une pièce ou si vous avez une envie sur-mesure, ma messagerie reste ouverte par ici.`,
      algoTip: 'C’est le meilleur moment pour inviter les visiteurs rencontrés à s’abonner et activer la cloche.',
    },
  ];

  return steps.map((step, index) => ({
    id: `mkt-${market.id}-step-${index}`,
    date: addDaysISO(market.eventDate, step.offsetDays),
    format: step.format,
    objective: step.objective,
    title: `${step.stepLabel} · ${step.title}`,
    visualIdea: step.visualIdea,
    caption: step.caption,
    hashtags: baseTag,
    algoTip: step.algoTip,
    marketId: market.id,
    marketStepLabel: step.stepLabel,
    createdAt: new Date().toISOString(),
  }));
}
