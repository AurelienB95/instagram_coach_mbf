import { StructuredPostProposal } from '../types';

export interface OfflineTemplate extends StructuredPostProposal {
  keywords: string[];
}

export const OFFLINE_TEMPLATES: OfflineTemplate[] = [
  {
    keywords: ['atelier', '2 min', 'rapide', 'matin', 'creation', 'cours'],
    format: 'Reel',
    objective: 'Coulisses',
    title: '6 secondes sur l’établi fleuri',
    visualIdea:
      'Plan fixe en lumière naturelle du matin : vos mains qui nouent un ruban de lin autour d’un bouquet d’avoine, lagurus et immortelles (6 secondes, sans montage complexe).',
    caption:
      'Petite pause douceur à l’atelier entre deux commandes.\nIci, chaque brin est choisi à la main pour garder ses couleurs des mois durant.\n\nLequel de ces tons naturels préféreriez-vous chez vous ? Dites-le-moi en commentaire.',
    hashtags:
      '#mabullefleurie #fleurssechees #atelierfloral #faitmainfrance #ardeche #drome #decorationnaturelle #artisanatfrancais',
    algoTip: 'Ajoutez un audio tendance doux à 10 % de volume et géolocalisez Saint-Péray ou Valence.',
  },
  {
    keywords: ['bouquet', 'creation', 'en cours', 'commande', 'personnalise'],
    format: 'Reel',
    objective: 'Produit',
    title: 'Zoom texture sur le bouquet du jour',
    visualIdea:
      'Lent mouvement de caméra de bas en haut sur le bouquet posé sur une table en bois clair ou contre un mur lin (7 secondes).',
    caption:
      'Le bouquet du jour vient tout juste de prendre forme sur la table de l’atelier.\nEntre épis dorés, eucalyptus stabilisé et touches terracotta, il apporte une chaleur douce qui ne fanera pas.\n\nEnvie d’une composition sur-mesure aux couleurs de votre intérieur ? Écrivez-moi en message privé.',
    hashtags:
      '#mabullefleurie #bouquetfleurssechees #fleuristeardeche #valentinedrome #decoartisanale #cadeaupersonnalise #fleursdurables',
    algoTip: 'Écrivez 3 mots simples directement sur la vidéo ("Fait main en Ardèche") pour capter l’attention dès la première seconde.',
  },
  {
    keywords: ['qui suis-je', 'presentation', 'creatrice', 'portrait', 'histoire'],
    format: 'Carrousel',
    objective: 'Qui suis-je',
    title: 'La créatrice derrière Ma Bulle Fleurie',
    visualIdea:
      'Slide 1 : Portrait souriant en atelier avec une couronne dans les mains. Slide 2 : Gros plan sur les mains qui tressent. Slide 3 : Étagère de bottes de fleurs suspendues.',
    caption:
      'On prend rarement le temps de se présenter par ici !\nMoi c’est votre fleuriste derrière Ma Bulle Fleurie, installée entre Ardèche et Drôme.\n\nCe que j’aime par-dessus tout : composer des pièces poétiques en fleurs séchées qui traversent les saisons, à offrir ou à garder près de soi.\n\nEt vous, vous êtes plutôt couronne murale ou cloche fleurie ? 🌿',
    hashtags:
      '#mabullefleurie #portraitdecreateur #ardeche #guilherandgranges #saintperay #valence #fleurssechees #artisanatlocal',
    algoTip: 'Les visages humains en Slide 1 génèrent en moyenne +35 % d’interactions locales.',
  },
  {
    keywords: ['couronne', 'murale', 'porte', 'cerceau', 'laiton'],
    format: 'Carrousel',
    objective: 'Produit',
    title: 'Détails d’une couronne murale asymétrique',
    visualIdea:
      'Slide 1 : Couronne accrochée sur un mur clair. Slide 2 : Zoom sur les fleurs d’immortelle et phalaris. Slide 3 : Aperçu de l’anneau doré dans une pièce de vie.',
    caption:
      'Une couronne murale pour habiller un mur tout en légèreté.\nComposée brin par brin sur un anneau fin, elle se glisse aussi bien dans une entrée que dans une chambre.\n\nVous la verriez plutôt au-dessus d’un buffet ou près d’un miroir ?',
    hashtags:
      '#mabullefleurie #couronnefleurie #couronnefleurssechees #decomurale #faitmainardeche #decobohème #fleursstabilisees',
    algoTip: 'Posez une question binaire en fin de légende pour stimuler les commentaires rapides.',
  },
  {
    keywords: ['cloche', 'cadeau', 'verre', 'fete', 'anniversaire'],
    format: 'Story',
    objective: 'Produit',
    title: 'Sous cloche : un souvenir qui dure',
    visualIdea:
      'Photo prise de 3/4 près d’une fenêtre pour laisser passer la lumière à travers le verre de la cloche fleurie.',
    caption:
      'Sous sa cloche de verre, cette composition est protégée de la poussière et garde son éclat des années.\nUne jolie attention personnalisable avec un petit mot calligraphié.',
    hashtags:
      '#mabullefleurie #clochefleurie #ideecadeau #fleurssechees #artisanatdrome #cadeaufaitmain',
    algoTip: 'Ajoutez un sticker Sondage en Story ("Pour offrir / Pour chez moi") pour booster la portée.',
  },
  {
    keywords: ['marche', 'stand', 'createurs', 'valence', 'saint-peray', 'local'],
    format: 'Story',
    objective: 'Coulisses',
    title: 'Préparatifs de caisse avant le marché',
    visualIdea:
      'Photo vue de dessus de vos étiquettes kraft, rubans et créations prêtes à être emballées dans les caisses.',
    caption:
      'Les caisses se remplissent doucement à l’atelier !\nJe prépare une sélection toute fraîche de cloches, bouquets et mini-couronnes pour notre prochain rendez-vous local.\n\nQui passe me faire un petit coucou ce week-end ? ✨',
    hashtags:
      '#mabullefleurie #marchedecreateurs #ardeche #drome #saintperay #valence #consommerlocal',
    algoTip: 'Utilisez le sticker Lieu avec le nom exact de la commune du marché.',
  },
  {
    keywords: ['bilan', 'avis', 'client', 'merci', 'preuve', 'retour'],
    format: 'Story',
    objective: 'Preuve sociale',
    title: 'Un mot doux reçu après commande',
    visualIdea:
      'Fond photo flouté d’un bouquet avec la capture du message client recadrée proprement au centre.',
    caption:
      'Lire vos retours quand vous déballez vos colis, c’est ce qui donne tout son sens à mes journées d’atelier.\nMerci infiniment pour votre confiance et vos photos chez vous !',
    hashtags:
      '#mabullefleurie #avisclient #merci #artisanatfrancais #fleurssechees #faitmain',
    algoTip: 'Enchaînez cette Story avec un lien ou sticker Question "Une envie spéciale ?".',
  },
  {
    keywords: ['emballage', 'colis', 'papier', 'soie', 'atelier'],
    format: 'Reel',
    objective: 'Coulisses',
    title: 'Emballer une création avec soin',
    visualIdea:
      'Vidéo rapide (6s) en accéléré léger : papier de soie, ficelle de jute et petit brin de lavande ou gypsophile glissé sous le nœud.',
    caption:
      'Avant de partir rejoindre votre salon, chaque création est emmitouflée avec douceur (et un petit brin glissé en surprise).\n\nPrête pour le départ depuis l’Ardèche !',
    hashtags:
      '#mabullefleurie #preparerlescommandes #smallbusinessfrance #fleurssechees #ardeche',
    algoTip: 'Les vidéos ASMR d’emballage fonctionnent très bien sans voix, avec juste le bruit du papier.',
  },
  {
    keywords: ['couleur', 'palette', 'inspiration', 'saison', 'automne', 'hiver', 'printemps'],
    format: 'Carrousel',
    objective: 'Coulisses',
    title: 'La palette végétale de la semaine',
    visualIdea:
      'Slide 1 : 4 à 5 bottes de fleurs alignées par dégradé de couleurs sur fond lin. Slide 2 : Le bouquet fini issu de ces teintes.',
    caption:
      'Les nuances qui m’inspirent cette semaine à l’atelier : sauge, lin, terracotta et touche dorée.\nC’est fou comme assembler les tiges brutes révèle déjà l’ambiance du bouquet final.\n\nQuelle teinte vous attire en premier ?',
    hashtags:
      '#mabullefleurie #palettecouleurs #fleurssechees #inspirationdeco #artisanatardeche',
    algoTip: 'Invitez à enregistrer le post ("Enregistrez cette palette pour votre future déco").',
  },
  {
    keywords: ['entretien', 'conseil', 'poussiere', 'soleil', 'astuce', 'durer'],
    format: 'Carrousel',
    objective: 'Preuve sociale',
    title: '3 gestes simples pour garder vos fleurs séchées des années',
    visualIdea:
      'Slide 1 : Titre clair sur photo d’un bouquet lumineux. Slide 2 : Éviter le soleil direct. Slide 3 : Pas d’eau, et un léger souffle froid au sèche-cheveux.',
    caption:
      'On me demande souvent sur les marchés : « Mais comment on entretient un bouquet sec ? »\nVoici mes 3 réflexes tout simples pour préserver leurs couleurs pendant des années :\n1. À l’abri de l’humidité.\n2. Loin d’une vitre en plein soleil.\n3. Un petit coup de sèche-cheveux air froid à 30 cm pour la poussière.\n\nPensez à enregistrer ce mémo pour plus tard !',
    hashtags:
      '#mabullefleurie #conseilfleurssechees #astucedeco #fleursdurables #bouquetsec #ardeche',
    algoTip: 'Les carrousels "mémo / astuce" génèrent beaucoup d’enregistrements, un signal très fort pour l’algorithme.',
  },
  {
    keywords: ['soliflore', 'vase', 'mini', 'bureau', 'table'],
    format: 'Story',
    objective: 'Produit',
    title: 'Mini bouquet & soliflore sur un coin de bureau',
    visualIdea:
      'Photo lumineuse d’un petit soliflore en céramique ou verre posé près d’un carnet et d’une tasse.',
    caption:
      'Il suffit parfois de trois tiges bien choisies pour réveiller un coin de bureau ou une table de chevet.\nLes mini-bouquets sont disponibles à l’atelier et sur mes prochains marchés !',
    hashtags:
      '#mabullefleurie #minibouquet #soliflore #decobureau #fleurssechees #saintperay',
    algoTip: 'Utilisez le sticker Curseur emoji (😍) pour mesurer l’intérêt en un tap.',
  },
  {
    keywords: ['mariage', 'evenement', 'table', 'centre', 'peigne', 'accessoire'],
    format: 'Carrousel',
    objective: 'Produit',
    title: 'Fleurs séchées pour vos jolis jours',
    visualIdea:
      'Slide 1 : Peigne fleuri ou boutonnière posé sur du lin froissé. Slide 2 : Détail des fleurs stabilisées.',
    caption:
      'Pour un mariage, un baptême ou un dîner en famille, les fleurs séchées ont cet avantage précieux : on peut les préparer à l’avance sans stress, et chacun garde son souvenir après la fête.\n\nVous avez un événement prévu dans les prochains mois en Ardèche ou Drôme ?',
    hashtags:
      '#mabullefleurie #mariageardeche #mariagedrome #peignefleuri #fleursstabilisees #bouquetmariee',
    algoTip: 'Taguez la région (#ardeche #drome #valence) pour toucher les futurs mariés locaux.',
  },
  {
    keywords: ['guilherand', 'saint-peray', 'valence', 'ardeche', 'drome', 'local'],
    format: 'Story',
    objective: 'Qui suis-je',
    title: 'Ancrage local entre Rhône et collines',
    visualIdea:
      'Courte vidéo face fenêtre ou photo de votre table de travail avec lumière du Rhône en arrière-plan.',
    caption:
      'Créer ici, entre Guilherand-Granges, Saint-Péray et Valence, c’est ce qui nourrit mon envie de circuits courts et de rencontres vraies sur les marchés.\nMerci à toutes les personnes du coin qui soutiennent l’artisanat local !',
    hashtags:
      '#mabullefleurie #guilherandgranges #saintperay #valence #ardechedrome #createurlocal',
    algoTip: 'Ajoutez la localisation exacte de votre ville en sticker visible.',
  },
  {
    keywords: ['commande', 'personnalisation', 'prenom', 'carte', 'cadeau'],
    format: 'Story',
    objective: 'Preuve sociale',
    title: 'Le détail du mot personnalisé',
    visualIdea:
      'Gros plan sur une petite étiquette en papier texturé avec ficelle de lin posée à côté d’un bouquet.',
    caption:
      'Chaque commande cadeau peut partir avec votre petit mot écrit à la main.\nParce que ce sont les petits détails qui font les beaux souvenirs.',
    hashtags:
      '#mabullefleurie #cadeauunique #faitmain #fleurssechees #petiteattention',
    algoTip: 'Proposez un sticker "Lien" ou "DM moi" si quelqu’un cherche un cadeau de dernière minute.',
  },
  {
    keywords: ['reel', 'tendance', 'avant', 'apres', 'transformation'],
    format: 'Reel',
    objective: 'Coulisses',
    title: 'Avant / Après : de la botte brute à la couronne',
    visualIdea:
      '2 plans simples : 2 secondes sur les tiges posées à plat sur la table, puis 4 secondes sur la couronne terminée tenue à la main.',
    caption:
      'Tout commence toujours avec quelques bottes posées en vrac sur l’établi… et beaucoup de patience.\nVoici la transformation du jour en 6 secondes chrono !\n\nVous aimez voir les coulisses de fabrication ?',
    hashtags:
      '#mabullefleurie #avantapres #reelatelier #couronnefleurie #fleurssechees #artisanat',
    algoTip: 'Gardez une transition nette pile au changement de mesure de la musique.',
  },
  {
    keywords: ['stock', 'piece unique', 'derniere', 'disponible'],
    format: 'Story',
    objective: 'Produit',
    title: 'Pièce unique disponible aujourd’hui',
    visualIdea:
      'Photo nette en format vertical 9:16 sur fond neutre pour laisser de la place au texte en haut et en bas.',
    caption:
      'Cette pièce unique vient d’être terminée et n’attend que son nouveau foyer.\nDisponible en remise en main propre secteur Valence / Saint-Péray ou par envoi soigné.',
    hashtags:
      '#mabullefleurie #pieceunique #disponible #fleurssechees #ardeche #valence',
    algoTip: 'Indiquez clairement "1 seule pièce disponible — MP pour réserver".',
  },
  {
    keywords: ['eucalyptus', 'lavande', 'gypsophile', 'immortelle', 'matiere'],
    format: 'Carrousel',
    objective: 'Coulisses',
    title: 'Zoom sur une fleur chouchou de l’atelier',
    visualIdea:
      'Macro sur la texture de l’immortelle ou de l’eucalyptus stabilisé, puis photo dans un bouquet.',
    caption:
      'Focus matière aujourd’hui : j’ai un faible particulier pour cette variété qui apporte tout de suite du relief et de la douceur.\nSa tenue dans le temps est incroyable et sa texture accroche merveilleusement la lumière.',
    hashtags:
      '#mabullefleurie #fleursstabilisees #botanique #fleurssechees #decointerieur',
    algoTip: 'Partagez ce post en Story juste après publication avec un sticker Sondage.',
  },
  {
    keywords: ['pause', 'cafe', 'the', 'ambiance', 'douceur'],
    format: 'Story',
    objective: 'Qui suis-je',
    title: 'Instant thé et fleurs à l’atelier',
    visualIdea:
      'Votre tasse posée à côté de vos ciseaux de fleuriste et quelques brins coupés.',
    caption:
      'Pause de mi-journée à l’atelier avant d’attaquer les commandes de l’après-midi.\nBelle journée douce par ici ! ☕🌿',
    hashtags:
      '#mabullefleurie #viedatelier #artisane #ardeche #slowlife',
    algoTip: 'Les Stories spontanées de vie quotidienne créent du lien sans pression de mise en scène.',
  },
  {
    keywords: ['noel', 'fetes', 'hiver', 'centre de table', 'hiver'],
    format: 'Carrousel',
    objective: 'Produit',
    title: 'Décoration de table naturelle et durable',
    visualIdea:
      'Centre de table fleuri avec bougie douce et touches naturelles sur nappe en lin.',
    caption:
      'Une table chaleureuse qui reste belle bien après le repas.\nNos compositions de saison mêlent feuillages stabilisés et fleurs séchées aux tons doux pour illuminer vos moments partagés.',
    hashtags:
      '#mabullefleurie #artdelatable #decodesaison #fleurssechees #ardeche #drome',
    algoTip: 'Publiez en fin de journée (18h-20h) quand les gens cherchent de l’inspiration déco.',
  },
  {
    keywords: ['printemps', 'ete', 'lumiere', 'soleil', 'champetre'],
    format: 'Reel',
    objective: 'Produit',
    title: 'Esprit champêtre en lumière dorée',
    visualIdea:
      'Filmez un bouquet tenu près d’une fenêtre en fin d’après-midi pour capturer les ombres douces sur le mur.',
    caption:
      'La lumière de fin de journée sur les épis séchés… rien de plus poétique.\nUn air de campagne doux à garder toute l’année dans le salon.',
    hashtags:
      '#mabullefleurie #champetre #bouquetnaturel #fleurssechees #lumieredoree #ardeche',
    algoTip: 'Les vidéos courtes (5-7s) sont souvent rejouées en boucle, ce qui augmente la rétention.',
  },
  {
    keywords: ['faq', 'question', 'delai', 'livraison', 'remise'],
    format: 'Story',
    objective: 'Preuve sociale',
    title: 'Comment commander une création ?',
    visualIdea:
      'Fond photo épuré d’un coin de l’atelier avec 3 lignes claires à l’écran : 1. Choisir vos tons · 2. Je compose · 3. Retrait local 07/26 ou envoi.',
    caption:
      'Petit rappel simple pour commander :\n1. Dites-moi vos couleurs et votre budget en MP.\n2. Je vous envoie une photo de validation avant envoi.\n3. Retrait gratuit vers Saint-Péray / Valence ou Colissimo soigné.',
    hashtags:
      '#mabullefleurie #surmesure #commandeinsta #saintperay #valence #ardeche',
    algoTip: 'Enregistrez cette Story à la Une "Commander" juste après.',
  },
  {
    keywords: ['erreur', 'coulisses', 'realite', 'atelier', 'desordre'],
    format: 'Story',
    objective: 'Qui suis-je',
    title: 'L’envers du décor (vraie table d’atelier)',
    visualIdea:
      'Photo authentique de la table couverte de tiges coupées après une grosse session de création.',
    caption:
      'Ce que vous ne voyez pas toujours derrière les jolies photos : l’état de la table après trois couronnes d’affilée !\nMais c’est souvent dans ce joyeux bazar que naissent les plus belles idées.',
    hashtags:
      '#mabullefleurie #enversdudecor #artisane #viedecreatrice #ardeche',
    algoTip: 'L’authenticité sans filtre génère beaucoup de réponses en DM.',
  },
  {
    keywords: ['merci', 'abonne', 'communaute', 'marche', 'rencontre'],
    format: 'Reel',
    objective: 'Preuve sociale',
    title: 'Merci pour vos sourires et vos visites',
    visualIdea:
      'Séquence de 2-3 plans courts : un sourire, un bouquet emballé tendu à une cliente, le stand rangé en fin de journée.',
    caption:
      'Merci à toutes les personnes croisées récemment et à vous qui suivez l’aventure ici.\nChaque échange, chaque sourire et chaque partage fait grandir ce petit atelier artisanal.',
    hashtags:
      '#mabullefleurie #merci #communaute #artisanatlocal #ardechedrome',
    algoTip: 'Répondez à chaque commentaire dans l’heure suivant la publication.',
  },
  {
    keywords: ['duo', 'coffret', 'mere', 'fete', 'cadeau'],
    format: 'Carrousel',
    objective: 'Produit',
    title: 'Duo bougie & mini-bouquet séché',
    visualIdea:
      'Slide 1 : Mise en scène du duo prêt à offrir. Slide 2 : Zoom sur les pétales et le packaging.',
    caption:
      'L’idée cadeau toute prête qui fait toujours plaisir : un petit bouquet lumineux accompagné d’une touche cocooning.\nParfait pour remercier une maîtresse, une amie ou simplement faire plaisir sans raison.',
    hashtags:
      '#mabullefleurie #ideecadeau #coffretfleuri #fleurssechees #faitmainfrance',
    algoTip: 'Ajoutez un appel à l’action clair : "Dites-moi en MP si vous voulez réserver le vôtre".',
  },
  {
    keywords: ['rangement', 'sechage', 'botte', 'suspension'],
    format: 'Reel',
    objective: 'Coulisses',
    title: 'Le séchage naturel des bottes',
    visualIdea:
      'Plan lent vers le plafond ou le mur où sèchent les bottes tête en bas (5 secondes).',
    caption:
      'Patience et air sec : le secret pour conserver la finesse des pétales et la tenue des tiges sans artifice.\nChez Ma Bulle Fleurie, on prend le temps de la nature.',
    hashtags:
      '#mabullefleurie #sechagefleurs #naturel #atelierfleurs #ardeche',
    algoTip: 'Ajoutez un texte court : "Pourquoi tête en bas ? Pour des tiges bien droites !"',
  },
  {
    keywords: ['weekend', 'samedi', 'dimanche', 'salon', 'deco'],
    format: 'Story',
    objective: 'Produit',
    title: 'Douceur du week-end à la maison',
    visualIdea:
      'Photo d’un bouquet posé sur une console ou table basse avec lumière naturelle.',
    caption:
      'Bon week-end à tous ! Rien de tel qu’une touche florale naturelle pour apaiser l’atmosphère de la maison.\nProfitez bien de vos proches.',
    hashtags:
      '#mabullefleurie #weekenddoux #decodujour #fleurssechees #interieurcosy',
    algoTip: 'Les Stories du dimanche matin ont souvent un très bon taux de lecture complète.',
  },
  {
    keywords: ['personnalise', 'lettre', 'initiale', 'bebe', 'chambre'],
    format: 'Carrousel',
    objective: 'Produit',
    title: 'Couronne fleurie pour chambre d’enfant',
    visualIdea:
      'Slide 1 : Couronne aux tons doux (lin, vieux rose ou sauge) sur fond clair. Slide 2 : Zoom sur les rubans et textures douces.',
    caption:
      'Une création toute en tendresse imaginée pour décorer une chambre de bébé ou d’enfant.\nDes tons apaisants, légers et durables qui accompagnent les années sans jamais faner.',
    hashtags:
      '#mabullefleurie #chambrebebe #couronneprenom #cadeaunaissance #fleurssechees #faitmain',
    algoTip: 'Encouragez le partage en Story ("À envoyer à une future maman").',
  },
  {
    keywords: ['marche', 'j-1', 'demain', 'horaires', 'stand'],
    format: 'Story',
    objective: 'Coulisses',
    title: 'Rendez-vous demain sur place !',
    visualIdea:
      'Photo souriante avec une création phare + texte clair sur l’image : Lieu, Horaires et "Venez me voir !".',
    caption:
      'C’est demain ! Je serai installée dès le matin avec toutes mes nouveautés en fleurs séchées.\nSi vous passez dans le coin, arrêtez-vous discuter fleurs quelques minutes — j’ai hâte de vous rencontrer en vrai !',
    hashtags:
      '#mabullefleurie #demainmarche #rdvlocal #ardeche #drome #createurs',
    algoTip: 'Utilisez le sticker Compte à rebours pour que les abonnés activent le rappel.',
  },
];

export function pickOfflineTemplate(
  userQuery: string,
  recentThemes: string[] = []
): OfflineTemplate {
  const q = userQuery.toLowerCase();
  let bestMatch: OfflineTemplate | null = null;
  let bestScore = -1;

  for (const tpl of OFFLINE_TEMPLATES) {
    let score = 0;
    for (const kw of tpl.keywords) {
      if (q.includes(kw)) score += 3;
    }
    if (q.includes(tpl.format.toLowerCase())) score += 2;
    if (q.includes(tpl.objective.toLowerCase())) score += 2;
    // Évite de reproposer exactement un titre déjà publié récemment
    if (recentThemes.some((t) => t.toLowerCase().includes(tpl.title.toLowerCase()))) {
      score -= 4;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = tpl;
    }
  }

  if (bestMatch && bestScore > 0) {
    return bestMatch;
  }

  const unused = OFFLINE_TEMPLATES.filter(
    (tpl) => !recentThemes.some((t) => t.toLowerCase().includes(tpl.title.toLowerCase()))
  );
  const pool = unused.length > 0 ? unused : OFFLINE_TEMPLATES;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx];
}
