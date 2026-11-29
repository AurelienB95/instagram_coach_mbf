import { useMemo, useState } from 'react';
import { CalendarDays, MessageCircle, Settings, Store, WifiOff } from 'lucide-react';
import { CoachView } from './components/CoachView';
import { MarketsView } from './components/MarketsView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SettingsModal } from './components/SettingsModal';
import { TodayView } from './components/TodayView';
import { useOnlineStatus } from './hooks/usePWA';
import { generateMarketRetroplanning } from './services/marketPlanner';
import { getDailySmartPrompt, getTodayISO } from './services/promptAdvisor';
import {
  loadAISettings,
  loadBrandDNA,
  loadMarkets,
  loadPlannedPosts,
  loadPublishedHistory,
  saveAISettings,
  saveBrandDNA,
  saveMarkets,
  savePlannedPosts,
  savePublishedHistory,
} from './services/storage';
import {
  AISettings,
  ChatMessage,
  FeelingRating,
  MarketEvent,
  PlannedPost,
  PublishedPost,
  StructuredPostProposal,
} from './types';

type ActiveTab = 'today' | 'markets' | 'coach';

export default function App() {
  // Ouverture par défaut sur le Coach IA avec prompt prêt en 1 clic
  const [activeTab, setActiveTab] = useState<ActiveTab>('coach');

  // Conversations 100% éphémères en mémoire vive (RAM uniquement, jamais persistées)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Données métier persistées localement (lancement vierge sans fausses données)
  const [brandDNA, setBrandDNA] = useState<string>(() => loadBrandDNA());
  const [plannedPosts, setPlannedPosts] = useState<PlannedPost[]>(() => loadPlannedPosts());
  const [publishedHistory, setPublishedHistory] = useState<PublishedPost[]>(() =>
    loadPublishedHistory()
  );
  const [markets, setMarkets] = useState<MarketEvent[]>(() => loadMarkets());
  const [aiSettings, setAISettings] = useState<AISettings>(() => loadAISettings());

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const isOnline = useOnlineStatus();

  // Prompt contextuel 1-clic calculé localement depuis la mémoire + le calendrier
  const smartSuggestion = useMemo(
    () => getDailySmartPrompt(plannedPosts, markets, publishedHistory),
    [plannedPosts, markets, publishedHistory]
  );

  const handleSaveProposalToToday = (proposal: StructuredPostProposal, date: string) => {
    const newPost: PlannedPost = {
      id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: date || getTodayISO(),
      format: proposal.format,
      objective: proposal.objective,
      title: proposal.title,
      visualIdea: proposal.visualIdea,
      caption: proposal.caption,
      hashtags: proposal.hashtags,
      algoTip: proposal.algoTip,
      createdAt: new Date().toISOString(),
    };
    const updated = [...plannedPosts, newPost].sort((a, b) => a.date.localeCompare(b.date));
    setPlannedPosts(updated);
    savePlannedPosts(updated);
  };

  const handleUpdatePlannedCaption = (id: string, caption: string) => {
    const updated = plannedPosts.map((p) => (p.id === id ? { ...p, caption } : p));
    setPlannedPosts(updated);
    savePlannedPosts(updated);
  };

  const handleDeletePlannedPost = (id: string) => {
    const updated = plannedPosts.filter((p) => p.id !== id);
    setPlannedPosts(updated);
    savePlannedPosts(updated);
  };

  const handleMarkPublished = (post: PlannedPost, feeling: FeelingRating, note: string) => {
    const entry: PublishedPost = {
      id: `pub-${Date.now()}`,
      publishedAt: getTodayISO(),
      format: post.format,
      objective: post.objective,
      theme: post.title,
      caption: post.caption,
      hashtags: post.hashtags,
      feeling,
      note: note || undefined,
    };

    const nextHistory = [entry, ...publishedHistory];
    const nextPlanned = plannedPosts.filter((p) => p.id !== post.id);
    setPublishedHistory(nextHistory);
    setPlannedPosts(nextPlanned);
    savePublishedHistory(nextHistory);
    savePlannedPosts(nextPlanned);
  };

  const handleAddFreePublishedPost = (entryData: Omit<PublishedPost, 'id'>) => {
    const entry: PublishedPost = {
      ...entryData,
      id: `free-${Date.now()}`,
    };
    const nextHistory = [entry, ...publishedHistory];
    setPublishedHistory(nextHistory);
    savePublishedHistory(nextHistory);
  };

  const handleReusePublishedPost = (entry: PublishedPost) => {
    const reused: PlannedPost = {
      id: `reuse-${Date.now()}`,
      date: getTodayISO(),
      format: entry.format,
      objective: entry.objective,
      title: `${entry.theme} (nouvelle version)`,
      visualIdea: 'Reprendre le cadrage de votre publication précédente avec une nouvelle lumière.',
      caption: entry.caption,
      hashtags:
        entry.hashtags || '#mabullefleurie #fleurssechees #ardeche #drome #faitmain',
      algoTip: 'Changez les 2 premiers mots d’accroche pour toucher de nouveaux abonnés.',
      createdAt: new Date().toISOString(),
    };
    const updated = [reused, ...plannedPosts].sort((a, b) => a.date.localeCompare(b.date));
    setPlannedPosts(updated);
    savePlannedPosts(updated);
    setActiveTab('today');
  };

  const handleCreateMarket = (marketData: Omit<MarketEvent, 'id' | 'createdAt'>) => {
    const newMarket: MarketEvent = {
      ...marketData,
      id: `m-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const generatedSteps = generateMarketRetroplanning(newMarket);
    const nextMarkets = [...markets, newMarket].sort((a, b) =>
      a.eventDate.localeCompare(b.eventDate)
    );
    const nextPlanned = [...plannedPosts, ...generatedSteps].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    setMarkets(nextMarkets);
    setPlannedPosts(nextPlanned);
    saveMarkets(nextMarkets);
    savePlannedPosts(nextPlanned);
  };

  const handleDeleteMarket = (marketId: string) => {
    const nextMarkets = markets.filter((m) => m.id !== marketId);
    const nextPlanned = plannedPosts.filter((p) => p.marketId !== marketId);
    setMarkets(nextMarkets);
    setPlannedPosts(nextPlanned);
    saveMarkets(nextMarkets);
    savePlannedPosts(nextPlanned);
  };

  const handleSaveAISettings = (next: AISettings) => {
    setAISettings(next);
    saveAISettings(next);
  };

  const handleUpdateActiveGeminiModel = (modelId: string) => {
    if (aiSettings.lastActiveGeminiModel === modelId) return;
    const updated = { ...aiSettings, lastActiveGeminiModel: modelId };
    setAISettings(updated);
    saveAISettings(updated);
  };

  const handleSaveBrandDNA = (dna: string) => {
    setBrandDNA(dna);
    saveBrandDNA(dna);
  };

  const handlePlanningMerged = () => {
    setPlannedPosts(loadPlannedPosts());
    setMarkets(loadMarkets());
    setPublishedHistory(loadPublishedHistory());
    setBrandDNA(loadBrandDNA());
  };

  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-[#2C302E] flex flex-col">
      {/* En-tête compact (<= 52px + safe-area) */}
      <header className="sticky top-0 z-30 border-b border-[#EAE4DA] bg-[#FAF8F5]/90 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-[52px] max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <span className="font-serif text-lg font-medium tracking-tight text-[#2C302E] whitespace-nowrap shrink-0">
            Ma Bulle Fleurie
          </span>

          {/* Navigation texte sur grand écran */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'today'
                  ? 'text-[#5F7A6A] underline underline-offset-8 decoration-2'
                  : 'text-[#2C302E]/65 hover:text-[#2C302E]'
              }`}
            >
              Aujourd’hui
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('markets')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'markets'
                  ? 'text-[#5F7A6A] underline underline-offset-8 decoration-2'
                  : 'text-[#2C302E]/65 hover:text-[#2C302E]'
              }`}
            >
              Marchés
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('coach')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'coach'
                  ? 'text-[#5F7A6A] underline underline-offset-8 decoration-2'
                  : 'text-[#2C302E]/65 hover:text-[#2C302E]'
              }`}
            >
              Coach IA
            </button>
          </nav>

          {/* Actions droites : bouton installation PWA discret + roue Réglages */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton variant="compact" />
            </div>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Ouvrir les réglages"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#2C302E]/75 hover:bg-white hover:text-[#2C302E] transition"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Indicateur discret uniquement lorsque le téléphone est hors-ligne */}
      {!isOnline && (
        <div className="bg-[#C97B63]/12 border-b border-[#C97B63]/25 px-4 py-2 text-center text-xs text-[#2C302E] flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 text-[#C97B63] shrink-0" />
          <span>Mode hors-ligne actif · Trames atelier et calendrier restent disponibles.</span>
        </div>
      )}

      {/* Contenu principal */}
      <main className="flex-1 px-4 sm:px-6 pt-5 pb-24 lg:pb-10">
        {activeTab === 'coach' && (
          <CoachView
            messages={chatMessages}
            setMessages={setChatMessages}
            smartSuggestion={smartSuggestion}
            brandDNA={brandDNA}
            publishedHistory={publishedHistory}
            plannedPosts={plannedPosts}
            markets={markets}
            aiSettings={aiSettings}
            onUpdateActiveGeminiModel={handleUpdateActiveGeminiModel}
            onSaveProposalToToday={handleSaveProposalToToday}
            onNavigateToToday={() => setActiveTab('today')}
          />
        )}

        {activeTab === 'today' && (
          <TodayView
            plannedPosts={plannedPosts}
            publishedHistory={publishedHistory}
            onUpdatePlannedCaption={handleUpdatePlannedCaption}
            onMarkPublished={handleMarkPublished}
            onDeletePlannedPost={handleDeletePlannedPost}
            onAddFreePublishedPost={handleAddFreePublishedPost}
            onReusePublishedPost={handleReusePublishedPost}
            onGoToCoach={() => setActiveTab('coach')}
            onGoToMarkets={() => setActiveTab('markets')}
          />
        )}

        {activeTab === 'markets' && (
          <MarketsView
            markets={markets}
            plannedPosts={plannedPosts}
            onCreateMarket={handleCreateMarket}
            onDeleteMarket={handleDeleteMarket}
            onGoToToday={() => setActiveTab('today')}
          />
        )}
      </main>

      {/* Barre de navigation iOS fixe en bas (3 onglets, mobile & tablette) */}
      <nav
        aria-label="Navigation principale"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#EAE4DA] bg-white/92 backdrop-blur-md pb-safe"
      >
        <div className="mx-auto grid h-[58px] max-w-lg grid-cols-3 items-center">
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition ${
              activeTab === 'today' ? 'text-[#5F7A6A]' : 'text-[#2C302E]/55'
            }`}
          >
            <CalendarDays className="w-[22px] h-[22px]" strokeWidth={activeTab === 'today' ? 2.2 : 1.75} />
            <span className="text-[11px] font-medium tracking-tight">Aujourd’hui</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('markets')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition ${
              activeTab === 'markets' ? 'text-[#5F7A6A]' : 'text-[#2C302E]/55'
            }`}
          >
            <Store className="w-[22px] h-[22px]" strokeWidth={activeTab === 'markets' ? 2.2 : 1.75} />
            <span className="text-[11px] font-medium tracking-tight">Marchés</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('coach')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition ${
              activeTab === 'coach' ? 'text-[#5F7A6A]' : 'text-[#2C302E]/55'
            }`}
          >
            <MessageCircle className="w-[22px] h-[22px]" strokeWidth={activeTab === 'coach' ? 2.2 : 1.75} />
            <span className="text-[11px] font-medium tracking-tight">Coach IA</span>
          </button>
        </div>
      </nav>

      {/* Panneau Réglages isolé */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        aiSettings={aiSettings}
        onSaveAISettings={handleSaveAISettings}
        brandDNA={brandDNA}
        onSaveBrandDNA={handleSaveBrandDNA}
        onPlanningMerged={handlePlanningMerged}
      />
    </div>
  );
}
