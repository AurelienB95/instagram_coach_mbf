import { pickOfflineTemplate } from '../data/offlineTemplates';
import {
  AISettings,
  MarketEvent,
  PlannedPost,
  PostFormat,
  PostObjective,
  PublishedPost,
  StructuredPostProposal,
} from '../types';

const GEMINI_PRIORITY_MODELS = [
  { id: 'gemini-4-hydrogen', label: 'Gemini Hydrogen' },
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
] as const;

const OPENAI_MODEL = 'gpt-4o-mini';

export interface CoachRequestContext {
  userMessage: string;
  historyInRam: Array<{ role: 'user' | 'assistant'; text: string }>;
  brandDNA: string;
  publishedHistory: PublishedPost[];
  plannedPosts: PlannedPost[];
  markets: MarketEvent[];
  settings: AISettings;
}

export interface CoachResponseResult {
  replyText: string;
  proposal?: StructuredPostProposal;
  sourceLabel: string;
  activeGeminiModel?: string;
}

function buildSystemInstruction(
  brandDNA: string,
  publishedHistory: PublishedPost[],
  plannedPosts: PlannedPost[],
  markets: MarketEvent[]
): string {
  const last10 = publishedHistory.slice(0, 10);
  const historySummary =
    last10.length > 0
      ? last10
          .map(
            (p, i) =>
              `${i + 1}. [${p.publishedAt}] ${p.format} (${p.objective}) - "${p.theme}" -> Ressenti: ${p.feeling}${p.note ? ` (${p.note})` : ''}`
          )
          .join('\n')
      : 'Aucun post publié enregistré pour le moment.';

  const upcomingPosts = plannedPosts.slice(0, 5);
  const plannedSummary =
    upcomingPosts.length > 0
      ? upcomingPosts
          .map((p) => `- ${p.date}: ${p.format} (${p.objective}) — ${p.title}`)
          .join('\n')
      : 'Aucun post planifié dans les prochains jours.';

  const upcomingMarkets = markets.slice(0, 3);
  const marketsSummary =
    upcomingMarkets.length > 0
      ? upcomingMarkets
          .map((m) => `- ${m.eventDate}: ${m.name} à ${m.location} (Produits: ${m.featuredProducts})`)
          .join('\n')
      : 'Aucun marché enregistré.';

  return `Tu es le coach Instagram personnel et bienveillant de "Ma Bulle Fleurie" (@mabullefleurie).
Tu parles en français, de manière chaleureuse, concrète, simple et sans jargon technique (la créatrice travaille souvent sur son iPhone entre deux bouquets).

=== ADN & DIAGNOSTIC DE LA PAGE ===
${brandDNA}

=== 10 DERNIERS POSTS PUBLIÉS & RESSENTIS ===
${historySummary}

=== PROCHAINS POSTS / MARCHÉS AU PLANNING ===
${plannedSummary}
${marketsSummary}

=== RÈGLE DE FORMATAGE OBLIGATOIRE QUAND TU PROPOSES UN POST ===
Chaque fois que tu proposes une idée de publication (Story, Reel ou Carrousel), termine ta réponse par un bloc JSON structuré exactement entouré des balises [POST_CARD] et [/POST_CARD] comme ceci :
[POST_CARD]
{
  "format": "Reel",
  "objective": "Coulisses",
  "title": "Titre court du post",
  "visualIdea": "Description concrète de la photo ou vidéo à filmer en 5-8s",
  "caption": "Légende complète prête à copier-coller avec sauts de ligne naturels",
  "hashtags": "#mabullefleurie #fleurssechees ...",
  "algoTip": "Une astuce courte pour l'algorithme ou l'engagement local"
}
[/POST_CARD]
Valeurs autorisées pour "format" : "Story", "Reel", "Carrousel".
Valeurs autorisées pour "objective" : "Coulisses", "Produit", "Preuve sociale", "Qui suis-je".
Si l'utilisatrice demande uniquement un bilan ou un conseil sans création de fiche post, tu peux répondre naturellement sans bloc [POST_CARD].`;
}

function normalizeFormat(val: unknown): PostFormat {
  if (val === 'Story' || val === 'Reel' || val === 'Carrousel') return val;
  return 'Reel';
}

function normalizeObjective(val: unknown): PostObjective {
  if (
    val === 'Coulisses' ||
    val === 'Produit' ||
    val === 'Preuve sociale' ||
    val === 'Qui suis-je'
  ) {
    return val;
  }
  return 'Coulisses';
}

export function extractProposalFromText(raw: string): {
  cleanText: string;
  proposal?: StructuredPostProposal;
} {
  const match = raw.match(/\[POST_CARD\]([\s\S]*?)\[\/POST_CARD\]/i);
  if (!match) {
    return { cleanText: raw.trim() };
  }

  const cleanText = raw.replace(match[0], '').trim();
  try {
    const jsonText = match[1]
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    if (parsed && typeof parsed.caption === 'string' && typeof parsed.visualIdea === 'string') {
      return {
        cleanText:
          cleanText || 'Voici une proposition prête à publier pour Ma Bulle Fleurie :',
        proposal: {
          format: normalizeFormat(parsed.format),
          objective: normalizeObjective(parsed.objective),
          title:
            typeof parsed.title === 'string' && parsed.title.trim()
              ? parsed.title.trim()
              : 'Idée de publication',
          visualIdea: parsed.visualIdea.trim(),
          caption: parsed.caption.trim(),
          hashtags:
            typeof parsed.hashtags === 'string'
              ? parsed.hashtags.trim()
              : '#mabullefleurie #fleurssechees #ardeche',
          algoTip:
            typeof parsed.algoTip === 'string' && parsed.algoTip.trim()
              ? parsed.algoTip.trim()
              : 'Ajoutez la localisation locale (07/26) pour toucher vos clientes voisines.',
        },
      };
    }
  } catch {
    // Si le JSON partiel est mal formé, on retourne le texte propre
  }

  return { cleanText: raw.replace(/\[\/?POST_CARD\]/gi, '').trim() };
}

async function callGeminiModel(
  modelId: string,
  apiKey: string,
  systemInstruction: string,
  historyInRam: Array<{ role: 'user' | 'assistant'; text: string }>,
  userMessage: string
): Promise<string> {
  const contents = [
    ...historyInRam.slice(-8).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.text }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelId
    )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents,
      }),
    }
  );

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    const err = new Error(`Gemini HTTP ${response.status}: ${errBody}`);
    (err as Error & { status?: number }).status = response.status;
    throw err;
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Réponse Gemini vide.');
  }
  return text;
}

async function callOpenAI(
  apiKey: string,
  systemInstruction: string,
  historyInRam: Array<{ role: 'user' | 'assistant'; text: string }>,
  userMessage: string
): Promise<string> {
  const messages = [
    { role: 'system', content: systemInstruction },
    ...historyInRam.slice(-8).map((msg) => ({
      role: msg.role,
      content: msg.text,
    })),
    { role: 'user', content: userMessage },
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages,
      temperature: 0.75,
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    throw new Error(`OpenAI HTTP ${response.status}: ${errBody}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error('Réponse OpenAI vide.');
  }
  return text;
}

function buildOfflineResponse(
  userMessage: string,
  publishedHistory: PublishedPost[],
  reasonLabel: string
): CoachResponseResult {
  const lower = userMessage.toLowerCase();

  if (lower.includes('bilan')) {
    const count = publishedHistory.length;
    if (count === 0) {
      const starter = pickOfflineTemplate('atelier 2 min', []);
      return {
        replyText:
          'Vous n’avez pas encore enregistré de post publié dans votre journal. Dès que vous cocherez vos publications ou déclarerez un post libre, je pourrai analyser ce qui fonctionne le mieux pour @mabullefleurie ! En attendant, voici une idée toute simple pour démarrer aujourd’hui :',
        proposal: starter,
        sourceLabel: reasonLabel,
      };
    }

    const tops = publishedHistory.filter((p) => p.feeling === 'Top').length;
    const formats = publishedHistory.reduce<Record<string, number>>((acc, p) => {
      acc[p.format] = (acc[p.format] || 0) + 1;
      return acc;
    }, {});
    const summaryParts = Object.entries(formats).map(([k, v]) => `${v} ${k}`);
    const nextSuggested = pickOfflineTemplate(
      formats.Reel ? 'bouquet' : 'atelier 2 min',
      publishedHistory.slice(0, 6).map((p) => p.theme)
    );

    return {
      replyText: `Petit bilan sur vos ${count} dernière(s) publication(s) (${summaryParts.join(', ')}) : vous avez obtenu ${tops} ressenti(s) « Top ». Pour garder une belle régularité en Ardèche/Drôme, voici une suggestion complémentaire prête à poster :`,
      proposal: nextSuggested,
      sourceLabel: reasonLabel,
    };
  }

  const tpl = pickOfflineTemplate(
    userMessage,
    publishedHistory.slice(0, 8).map((p) => p.theme)
  );
  return {
    replyText: `Voici une proposition tirée de votre bibliothèque atelier pour Ma Bulle Fleurie :`,
    proposal: tpl,
    sourceLabel: reasonLabel,
  };
}

export async function askCoachAI(ctx: CoachRequestContext): Promise<CoachResponseResult> {
  const { settings, brandDNA, publishedHistory, plannedPosts, markets, historyInRam, userMessage } =
    ctx;
  const systemInstruction = buildSystemInstruction(
    brandDNA,
    publishedHistory,
    plannedPosts,
    markets
  );

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  if (isOffline) {
    return buildOfflineResponse(userMessage, publishedHistory, 'Mode hors-ligne (trames atelier)');
  }

  if (settings.provider === 'gemini' && settings.geminiApiKey.trim().length > 0) {
    for (const model of GEMINI_PRIORITY_MODELS) {
      try {
        const raw = await callGeminiModel(
          model.id,
          settings.geminiApiKey,
          systemInstruction,
          historyInRam,
          userMessage
        );
        const { cleanText, proposal } = extractProposalFromText(raw);
        return {
          replyText: cleanText,
          proposal,
          sourceLabel: model.label,
          activeGeminiModel: model.id,
        };
      } catch (err) {
        const status = (err as Error & { status?: number }).status;
        // Si 404 ou modèle indisponible sur cette clé, on essaie le modèle Gemini suivant (gemini-2.5-flash)
        if (status === 404 || status === 400) {
          continue;
        }
        // En cas de coupure réseau ou erreur serveur, repli hors-ligne propre avec note explicative
        return buildOfflineResponse(
          userMessage,
          publishedHistory,
          'Mode secours hors-ligne (clé/réseau indisponible)'
        );
      }
    }
    return buildOfflineResponse(
      userMessage,
      publishedHistory,
      'Mode secours hors-ligne (vérifiez la clé Gemini)'
    );
  }

  if (settings.provider === 'openai' && settings.openaiApiKey.trim().length > 0) {
    try {
      const raw = await callOpenAI(
        settings.openaiApiKey,
        systemInstruction,
        historyInRam,
        userMessage
      );
      const { cleanText, proposal } = extractProposalFromText(raw);
      return {
        replyText: cleanText,
        proposal,
        sourceLabel: 'ChatGPT (gpt-4o-mini)',
      };
    } catch {
      return buildOfflineResponse(
        userMessage,
        publishedHistory,
        'Mode secours hors-ligne (vérifiez la clé OpenAI)'
      );
    }
  }

  return buildOfflineResponse(userMessage, publishedHistory, 'Bibliothèque atelier (sans clé API)');
}

export async function testAIConnection(settings: AISettings): Promise<{
  ok: boolean;
  message: string;
  activeModel?: string;
}> {
  if (settings.provider === 'gemini') {
    if (!settings.geminiApiKey.trim()) {
      return {
        ok: false,
        message: 'Veuillez coller votre clé API Google AI Studio avant de tester.',
      };
    }

    for (const model of GEMINI_PRIORITY_MODELS) {
      try {
        await callGeminiModel(
          model.id,
          settings.geminiApiKey,
          'Réponds uniquement par "OK".',
          [],
          'Test'
        );
        return {
          ok: true,
          activeModel: model.id,
          message:
            model.id === 'gemini-4-hydrogen'
              ? 'Connexion réussie avec Gemini Hydrogen (gemini-4-hydrogen) !'
              : 'Connexion réussie avec Gemini 2.5 Flash (repli automatique actif car Hydrogen n’est pas encore ouvert sur cette clé).',
        };
      } catch (err) {
        const status = (err as Error & { status?: number }).status;
        if (status === 404 || status === 400) {
          continue;
        }
        return {
          ok: false,
          message: `Échec de connexion Gemini (${status || 'réseau'}). Vérifiez votre clé API.`,
        };
      }
    }

    return {
      ok: false,
      message: 'Clé API Gemini invalide ou aucun modèle disponible.',
    };
  }

  if (!settings.openaiApiKey.trim()) {
    return {
      ok: false,
      message: 'Veuillez coller votre clé API OpenAI avant de tester.',
    };
  }

  try {
    await callOpenAI(settings.openaiApiKey, 'Réponds "OK".', [], 'Test');
    return {
      ok: true,
      activeModel: OPENAI_MODEL,
      message: 'Connexion réussie avec ChatGPT (gpt-4o-mini) !',
    };
  } catch {
    return {
      ok: false,
      message: 'Échec de connexion OpenAI. Vérifiez votre clé API.',
    };
  }
}
