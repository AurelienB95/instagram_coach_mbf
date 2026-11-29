import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Edit3,
  Send,
  Sparkles,
  Trash2,
  BookmarkPlus,
} from 'lucide-react';
import { askCoachAI } from '../services/aiService';
import { exportToCalendar } from '../services/icsExporter';
import { addDaysISO, formatShortFrenchDate, getTodayISO } from '../services/promptAdvisor';
import {
  AISettings,
  ChatMessage,
  MarketEvent,
  PlannedPost,
  PublishedPost,
  SmartPromptSuggestion,
  StructuredPostProposal,
} from '../types';

interface CoachViewProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  smartSuggestion: SmartPromptSuggestion;
  brandDNA: string;
  publishedHistory: PublishedPost[];
  plannedPosts: PlannedPost[];
  markets: MarketEvent[];
  aiSettings: AISettings;
  onUpdateActiveGeminiModel: (modelId: string) => void;
  onSaveProposalToToday: (proposal: StructuredPostProposal, date: string) => void;
  onNavigateToToday: () => void;
}

const STARTER_PROMPTS = [
  {
    label: 'J’ai 2 min en atelier',
    prompt:
      'J’ai 2 minutes en atelier devant ma table de création : propose-moi un Reel ultra court et facile à filmer tout de suite.',
  },
  {
    label: 'Idée pour un bouquet en cours',
    prompt:
      'Je suis en train de composer un bouquet en fleurs séchées : donne-moi une idée visuelle et une légende poétique pour le mettre en valeur.',
  },
  {
    label: 'Faire un post Qui suis-je',
    prompt:
      'Aide-moi à créer un post chaleureux « Qui suis-je » pour humaniser @mabullefleurie et parler de mon savoir-faire en Ardèche/Drôme.',
  },
  {
    label: 'Bilan de mes derniers posts',
    prompt:
      'Fais-moi un bilan simple de mes derniers posts publiés et dis-moi quel type de contenu publier ensuite pour progresser.',
  },
];

export const CoachView: React.FC<CoachViewProps> = ({
  messages,
  setMessages,
  smartSuggestion,
  brandDNA,
  publishedHistory,
  plannedPosts,
  markets,
  aiSettings,
  onUpdateActiveGeminiModel,
  onSaveProposalToToday,
  onNavigateToToday,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [calendarOpenMsgId, setCalendarOpenMsgId] = useState<string | null>(null);
  const [calendarDate, setCalendarDate] = useState<string>(addDaysISO(getTodayISO(), 1));
  const [savedMsgIds, setSavedMsgIds] = useState<Record<string, boolean>>({});
  const [calendarDoneMsgIds, setCalendarDoneMsgIds] = useState<Record<string, boolean>>({});

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const res = await askCoachAI({
        userMessage: trimmed,
        historyInRam: messages.map((m) => ({ role: m.role, text: m.text })),
        brandDNA,
        publishedHistory,
        plannedPosts,
        markets,
        settings: aiSettings,
      });

      if (res.activeGeminiModel) {
        onUpdateActiveGeminiModel(res.activeGeminiModel);
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.replyText,
        proposal: res.proposal,
        sourceLabel: res.sourceLabel,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setCalendarOpenMsgId(null);
    setSavedMsgIds({});
    setCalendarDoneMsgIds({});
  };

  const handleExportProposalICS = (msgId: string, proposal: StructuredPostProposal) => {
    exportToCalendar({
      title: `[Insta · ${proposal.format}] ${proposal.title}`,
      date: calendarDate,
      visualIdea: proposal.visualIdea,
      caption: proposal.caption,
      hashtags: proposal.hashtags,
      algoTip: proposal.algoTip,
    });
    setCalendarDoneMsgIds((prev) => ({ ...prev, [msgId]: true }));
    setCalendarOpenMsgId(null);
  };

  const handleSaveToToday = (msgId: string, proposal: StructuredPostProposal) => {
    const targetDate = smartSuggestion.targetDate || getTodayISO();
    onSaveProposalToToday(proposal, targetDate);
    setSavedMsgIds((prev) => ({ ...prev, [msgId]: true }));
  };

  return (
    <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-[1fr_300px] lg:gap-6 lg:items-start">
      {/* Colonne principale : Conversation éphémère */}
      <div className="flex flex-col">
        {/* Barre contextuelle de discussion */}
        {messages.length > 0 && (
          <div className="mb-3 flex items-center justify-between border-b border-[#EAE4DA] pb-2.5">
            <span className="text-xs text-[#2C302E]/65">
              Discussion éphémère · Non enregistrée sur le téléphone
            </span>
            <button
              type="button"
              onClick={handleClearChat}
              className="min-h-[44px] flex items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#C97B63] hover:bg-[#C97B63]/10 transition whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Effacer</span>
            </button>
          </div>
        )}

        {/* État d'ouverture (Zéro message) */}
        {messages.length === 0 ? (
          <div className="space-y-5 py-2">
            <div className="space-y-1.5">
              <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#2C302E]">
                Quel post créons-nous aujourd’hui ?
              </h1>
              <p className="text-sm leading-relaxed text-[#2C302E]/70">
                Votre coach connaît votre univers @mabullefleurie et prépare votre prochaine idée sur mesure.
              </p>
            </div>

            {/* Carte Prompt Prêt à l'Emploi en 1 clic */}
            <section
              aria-label="Suggestion prête en 1 clic"
              className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(44,48,46,0.05)]"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F7A6A] font-medium">
                <span>{smartSuggestion.badgeText}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#2C302E]/60 font-normal">
                  {smartSuggestion.contextReason}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#2C302E] bg-[#FAF8F5] rounded-xl p-3.5 border border-[#EAE4DA]/80">
                « {smartSuggestion.promptText} »
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => sendMessage(smartSuggestion.promptText)}
                  className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#5F7A6A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#4C6355] active:scale-[0.98] transition whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Générer ce post en 1 clic</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInput(smartSuggestion.promptText);
                    inputRef.current?.focus();
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#EAE4DA] bg-white px-3.5 py-2.5 text-xs font-medium text-[#2C302E]/80 hover:bg-[#FAF8F5] transition whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Ajuster</span>
                </button>
              </div>
            </section>
          </div>
        ) : (
          /* Fil de conversation */
          <div className="space-y-4 pb-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
              >
                {msg.role === 'user' ? (
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#5F7A6A] px-4 py-3 text-sm leading-relaxed text-white shadow-xs">
                    {msg.text}
                  </div>
                ) : (
                  <div className="w-full space-y-3">
                    <div className="rounded-2xl rounded-bl-sm bg-white p-4 shadow-[0_2px_12px_rgba(44,48,46,0.04)]">
                      {msg.sourceLabel && (
                        <div className="mb-1.5 text-xs text-[#2C302E]/50">
                          Coach Ma Bulle Fleurie · {msg.sourceLabel}
                        </div>
                      )}
                      <p className="whitespace-pre-line text-sm leading-relaxed text-[#2C302E]">
                        {msg.text}
                      </p>

                      {msg.proposal && (
                        <div className="mt-4 border-t border-[#EAE4DA] pt-4 space-y-3">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F7A6A] font-medium">
                            <span>{msg.proposal.format}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#C97B63]">{msg.proposal.objective}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#2C302E] font-semibold">
                              {msg.proposal.title}
                            </span>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="text-xs font-medium text-[#2C302E]/60">
                                Idée visuelle
                              </span>
                              <p className="mt-0.5 text-[#2C302E]/90 leading-relaxed">
                                {msg.proposal.visualIdea}
                              </p>
                            </div>

                            <div className="rounded-xl bg-[#FAF8F5] p-3 border border-[#EAE4DA]/70">
                              <span className="text-xs font-medium text-[#2C302E]/60">
                                Légende proposée
                              </span>
                              <p className="mt-1 whitespace-pre-line text-sm text-[#2C302E] leading-relaxed">
                                {msg.proposal.caption}
                              </p>
                            </div>

                            <div>
                              <span className="text-xs font-medium text-[#2C302E]/60">
                                Hashtags
                              </span>
                              <p className="mt-0.5 text-xs leading-relaxed text-[#5F7A6A]">
                                {msg.proposal.hashtags}
                              </p>
                            </div>

                            {msg.proposal.algoTip && (
                              <p className="text-xs text-[#2C302E]/70">
                                <strong className="font-medium text-[#2C302E]">Astuce :</strong>{' '}
                                {msg.proposal.algoTip}
                              </p>
                            )}
                          </div>

                          {/* Actions directes sous la proposition */}
                          <div className="pt-2 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setCalendarDate(
                                  smartSuggestion.targetDate || addDaysISO(getTodayISO(), 1)
                                );
                                setCalendarOpenMsgId(
                                  calendarOpenMsgId === msg.id ? null : msg.id
                                );
                              }}
                              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#5F7A6A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#4C6355] active:scale-[0.98] transition whitespace-nowrap"
                            >
                              {calendarDoneMsgIds[msg.id] ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <CalendarPlus className="w-4 h-4" />
                              )}
                              <span>
                                {calendarDoneMsgIds[msg.id]
                                  ? 'Fichier .ics prêt'
                                  : 'Ajouter au Calendrier iPhone'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                savedMsgIds[msg.id]
                                  ? onNavigateToToday()
                                  : handleSaveToToday(msg.id, msg.proposal!)
                              }
                              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3.5 py-2 text-xs font-medium text-[#2C302E] hover:bg-[#F2EDE6] active:scale-[0.98] transition whitespace-nowrap"
                            >
                              {savedMsgIds[msg.id] ? (
                                <>
                                  <Check className="w-4 h-4 text-[#5F7A6A]" />
                                  <span>Voir dans Aujourd’hui</span>
                                </>
                              ) : (
                                <>
                                  <BookmarkPlus className="w-4 h-4 text-[#5F7A6A]" />
                                  <span>Enregistrer dans Aujourd’hui</span>
                                </>
                              )}
                            </button>
                          </div>

                          {/* Mini-sélecteur rapide de date (Journée entière, sans heure) */}
                          {calendarOpenMsgId === msg.id && (
                            <div className="mt-2 rounded-xl bg-[#FAF8F5] p-3 border border-[#EAE4DA] space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-[#2C302E]">
                                  Choisir le jour (événement journée entière)
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="date"
                                  value={calendarDate}
                                  onChange={(e) => setCalendarDate(e.target.value)}
                                  className="min-h-[44px] flex-1 rounded-xl border border-[#DCD5CA] bg-white px-3 text-sm text-[#2C302E] tabular-nums"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleExportProposalICS(msg.id, msg.proposal!)
                                  }
                                  className="min-h-[44px] rounded-xl bg-[#C97B63] px-4 py-2 text-xs font-medium text-white hover:bg-[#B86A53] transition whitespace-nowrap"
                                >
                                  Créer le rappel .ics
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(44,48,46,0.04)] text-sm text-[#2C302E]/65">
                Votre coach prépare une idée pour Ma Bulle Fleurie…
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}

        {/* Bulles d'amorce rapides + champ de saisie */}
        <div className="mt-3 space-y-2.5 pt-2 border-t border-[#EAE4DA]/70">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {STARTER_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={isLoading}
                onClick={() => sendMessage(item.prompt)}
                className="min-h-[40px] shrink-0 rounded-xl border border-[#E6DFD5] bg-white px-3.5 py-2 text-xs font-medium text-[#2C302E] hover:border-[#5F7A6A] hover:text-[#5F7A6A] active:scale-[0.98] transition whitespace-nowrap disabled:opacity-50"
              >
                {item.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-end gap-2 rounded-2xl bg-white p-2 shadow-[0_2px_12px_rgba(44,48,46,0.05)] border border-[#EAE4DA]"
          >
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="Décrivez un bouquet, une question, une envie…"
              className="w-full resize-none bg-transparent px-2.5 py-2 text-sm text-[#2C302E] placeholder:text-[#2C302E]/45 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Envoyer au coach"
              className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-[#5F7A6A] text-white hover:bg-[#4C6355] disabled:opacity-40 active:scale-[0.97] transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Panneau latéral discret sur grand écran (Desktop uniquement) */}
      <aside className="hidden lg:block space-y-4">
        <div className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(44,48,46,0.04)] space-y-3">
          <h2 className="font-serif text-base font-medium text-[#2C302E]">
            Mémoire active
          </h2>
          <div className="space-y-2 text-xs text-[#2C302E]/75">
            <div className="flex items-center justify-between py-1 border-b border-[#EAE4DA]/70">
              <span>Posts publiés enregistrés</span>
              <span className="font-semibold text-[#2C302E] tabular-nums">
                {publishedHistory.length}
              </span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-[#EAE4DA]/70">
              <span>Posts prévus au planning</span>
              <span className="font-semibold text-[#2C302E] tabular-nums">
                {plannedPosts.length}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span>Marchés suivis</span>
              <span className="font-semibold text-[#2C302E] tabular-nums">
                {markets.length}
              </span>
            </div>
          </div>
          {plannedPosts[0] && (
            <div className="pt-2 border-t border-[#EAE4DA] text-xs space-y-1">
              <div className="text-[#5F7A6A] font-medium">
                Prochain post · {formatShortFrenchDate(plannedPosts[0].date)}
              </div>
              <div className="text-[#2C302E] font-medium">{plannedPosts[0].title}</div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
