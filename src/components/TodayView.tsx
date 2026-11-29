import React, { useState } from 'react';
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  History,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { exportToCalendar } from '../services/icsExporter';
import { formatShortFrenchDate, getTodayISO } from '../services/promptAdvisor';
import {
  FeelingRating,
  PlannedPost,
  PostFormat,
  PostObjective,
  PublishedPost,
} from '../types';

interface TodayViewProps {
  plannedPosts: PlannedPost[];
  publishedHistory: PublishedPost[];
  onUpdatePlannedCaption: (id: string, caption: string) => void;
  onMarkPublished: (post: PlannedPost, feeling: FeelingRating, note: string) => void;
  onDeletePlannedPost: (id: string) => void;
  onAddFreePublishedPost: (entry: Omit<PublishedPost, 'id'>) => void;
  onReusePublishedPost: (entry: PublishedPost) => void;
  onGoToCoach: () => void;
  onGoToMarkets: () => void;
}

const FORMATS: PostFormat[] = ['Story', 'Reel', 'Carrousel'];
const OBJECTIVES: PostObjective[] = ['Coulisses', 'Produit', 'Preuve sociale', 'Qui suis-je'];

export const TodayView: React.FC<TodayViewProps> = ({
  plannedPosts,
  publishedHistory,
  onUpdatePlannedCaption,
  onMarkPublished,
  onDeletePlannedPost,
  onAddFreePublishedPost,
  onReusePublishedPost,
  onGoToCoach,
  onGoToMarkets,
}) => {
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'caption' | 'hashtags' | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [feeling, setFeeling] = useState<FeelingRating>('Bien');
  const [publishNote, setPublishNote] = useState('');

  // Modal post libre spontané
  const [showFreePostModal, setShowFreePostModal] = useState(false);
  const [freeFormat, setFreeFormat] = useState<PostFormat>('Story');
  const [freeObjective, setFreeObjective] = useState<PostObjective>('Coulisses');
  const [freeTheme, setFreeTheme] = useState('');
  const [freeCaption, setFreeCaption] = useState('');
  const [freeFeeling, setFreeFeeling] = useState<FeelingRating>('Bien');
  const [freeNote, setFreeNote] = useState('');

  // Vue historique discret
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const activePost =
    plannedPosts.find((p) => p.id === selectedPostId) || plannedPosts[0] || null;

  const handleCopy = async (text: string, field: 'caption' | 'hashtags') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Repli si presse-papiers restreint
    }
  };

  const handleConfirmPublish = () => {
    if (!activePost) return;
    onMarkPublished(activePost, feeling, publishNote.trim());
    setShowPublishModal(false);
    setFeeling('Bien');
    setPublishNote('');
    setSelectedPostId(null);
  };

  const handleSaveFreePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!freeTheme.trim()) return;
    onAddFreePublishedPost({
      publishedAt: getTodayISO(),
      format: freeFormat,
      objective: freeObjective,
      theme: freeTheme.trim(),
      caption: freeCaption.trim() || freeTheme.trim(),
      feeling: freeFeeling,
      note: freeNote.trim() || undefined,
    });
    setFreeTheme('');
    setFreeCaption('');
    setFreeNote('');
    setFreeFeeling('Bien');
    setShowFreePostModal(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-medium text-[#2C302E]">
            Aujourd’hui
          </h1>
          <p className="text-sm text-[#2C302E]/65">
            Votre publication du jour et votre journal d’activité
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHistoryModal(true)}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#EAE4DA] bg-white px-3.5 py-2 text-xs font-medium text-[#2C302E] hover:bg-[#FAF8F5] transition whitespace-nowrap"
        >
          <History className="w-4 h-4 text-[#5F7A6A]" />
          <span>Voir mes posts publiés</span>
          <span className="tabular-nums text-[#5F7A6A] font-semibold">
            ({publishedHistory.length})
          </span>
        </button>
      </div>

      {!activePost ? (
        /* État initial vide (aucun faux exemple imposé) */
        <section className="rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(44,48,46,0.04)] space-y-4">
          <h2 className="font-serif text-xl font-medium text-[#2C302E]">
            Aucune publication planifiée pour l’instant
          </h2>
          <p className="text-sm leading-relaxed text-[#2C302E]/70 max-w-xl">
            Créez votre premier post en un clic avec le Coach IA, générez le rétroplanning d’un marché ou notez simplement un post déjà publié sur Instagram.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={onGoToCoach}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#5F7A6A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#4C6355] transition whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Créer avec le Coach IA</span>
            </button>
            <button
              type="button"
              onClick={onGoToMarkets}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-4 py-2.5 text-sm font-medium text-[#2C302E] hover:bg-[#F2EDE6] transition whitespace-nowrap"
            >
              <span>Préparer un marché</span>
            </button>
          </div>
        </section>
      ) : (
        <div className="lg:grid lg:grid-cols-[1fr_300px] lg:gap-6 lg:items-start space-y-5 lg:space-y-0">
          {/* Fiche du jour ou prochaine publication */}
          <article className="rounded-2xl bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(44,48,46,0.05)] space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="text-[#5F7A6A]">{activePost.format}</span>
                  <span aria-hidden="true" className="text-[#2C302E]/30">·</span>
                  <span className="text-[#C97B63]">{activePost.objective}</span>
                  <span aria-hidden="true" className="text-[#2C302E]/30">·</span>
                  <span className="text-[#2C302E]/65 tabular-nums">
                    {activePost.date === getTodayISO()
                      ? 'Aujourd’hui'
                      : formatShortFrenchDate(activePost.date)}
                  </span>
                </div>
                <h2 className="font-serif text-xl font-medium text-[#2C302E]">
                  {activePost.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onDeletePlannedPost(activePost.id)}
                aria-label="Retirer ce post du planning"
                className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#2C302E]/40 hover:text-[#C97B63] transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Idée visuelle */}
            <div className="border-t border-[#EAE4DA] pt-4 space-y-1">
              <span className="text-xs font-medium text-[#2C302E]/60">
                Idée visuelle concrète
              </span>
              <p className="text-sm leading-relaxed text-[#2C302E]/90">
                {activePost.visualIdea}
              </p>
            </div>

            {/* Légende éditable au doigt */}
            <div className="border-t border-[#EAE4DA] pt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="today-caption"
                  className="text-xs font-medium text-[#2C302E]/60"
                >
                  Légende (modifiable directement)
                </label>
              </div>
              <textarea
                id="today-caption"
                rows={5}
                value={activePost.caption}
                onChange={(e) => onUpdatePlannedCaption(activePost.id, e.target.value)}
                className="w-full rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] p-3.5 text-sm leading-relaxed text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleCopy(activePost.caption, 'caption')}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#5F7A6A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#4C6355] active:scale-[0.98] transition whitespace-nowrap"
              >
                {copiedField === 'caption' ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copié !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copier le texte</span>
                  </>
                )}
              </button>
            </div>

            {/* Hashtags */}
            <div className="border-t border-[#EAE4DA] pt-4 space-y-2">
              <span className="text-xs font-medium text-[#2C302E]/60">Hashtags</span>
              <p className="text-xs leading-relaxed text-[#5F7A6A] select-all">
                {activePost.hashtags}
              </p>
              <button
                type="button"
                onClick={() => handleCopy(activePost.hashtags, 'hashtags')}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-4 py-2 text-xs font-medium text-[#2C302E] hover:bg-[#F2EDE6] transition whitespace-nowrap"
              >
                {copiedField === 'hashtags' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#5F7A6A]" />
                    <span>Hashtags copiés !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#5F7A6A]" />
                    <span>Copier les hashtags</span>
                  </>
                )}
              </button>
            </div>

            {/* Astuce algorithme */}
            {activePost.algoTip && (
              <div className="border-t border-[#EAE4DA] pt-4 text-xs leading-relaxed text-[#2C302E]/80">
                <span className="font-semibold text-[#C97B63]">Astuce algo du jour : </span>
                {activePost.algoTip}
              </div>
            )}

            {/* Actions principales */}
            <div className="border-t border-[#EAE4DA] pt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  exportToCalendar({
                    title: `[Insta · ${activePost.format}] ${activePost.title}`,
                    date: activePost.date,
                    visualIdea: activePost.visualIdea,
                    caption: activePost.caption,
                    hashtags: activePost.hashtags,
                    algoTip: activePost.algoTip,
                  })
                }
                className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE4DA] bg-white px-4 py-2.5 text-sm font-medium text-[#2C302E] hover:bg-[#FAF8F5] transition whitespace-nowrap"
              >
                <CalendarPlus className="w-4 h-4 text-[#5F7A6A]" />
                <span>Ajouter au Calendrier</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPublishModal(true)}
                className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#C97B63] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#B86A53] active:scale-[0.98] transition whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Marquer comme publié ✓</span>
              </button>
            </div>
          </article>

          {/* File d'attente à venir */}
          {plannedPosts.length > 1 && (
            <aside className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(44,48,46,0.04)] space-y-3">
              <h3 className="font-serif text-base font-medium text-[#2C302E]">
                À suivre au planning ({plannedPosts.length})
              </h3>
              <div className="divide-y divide-[#EAE4DA]">
                {plannedPosts.map((p) => {
                  const isCurrent = p.id === activePost.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPostId(p.id)}
                      className={`w-full min-h-[52px] py-2.5 text-left transition ${
                        isCurrent ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#5F7A6A] tabular-nums">
                          {formatShortFrenchDate(p.date)} · {p.format}
                        </span>
                        {isCurrent && (
                          <span className="text-[11px] font-medium text-[#C97B63]">
                            Affiché
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-sm font-medium text-[#2C302E]">
                        {p.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}
        </div>
      )}

      {/* Bouton secondaire en bas de l'écran : Post libre spontané */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setShowFreePostModal(true)}
          className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#5F7A6A]/50 bg-white/70 px-5 py-3 text-sm font-medium text-[#5F7A6A] hover:bg-white transition whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>J’ai publié un post libre sur Insta</span>
        </button>
      </div>

      {/* Modale ressenti lors de la validation "Marquer comme publié ✓" */}
      {showPublishModal && activePost && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C302E]/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <h3 className="font-serif text-lg font-medium text-[#2C302E]">
                Bravo ! Comment s’est passé ce post ?
              </h3>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                aria-label="Fermer"
                className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center text-[#2C302E]/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {([
                { value: 'Moyen', emoji: '😐', label: 'Moyen' },
                { value: 'Bien', emoji: '🙂', label: 'Bien' },
                { value: 'Top', emoji: '🤩', label: 'Top' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFeeling(opt.value)}
                  className={`min-h-[56px] rounded-xl border text-sm font-medium transition flex flex-col items-center justify-center gap-0.5 ${
                    feeling === opt.value
                      ? 'border-[#5F7A6A] bg-[#5F7A6A]/10 text-[#2C302E]'
                      : 'border-[#EAE4DA] bg-[#FAF8F5] text-[#2C302E]/75'
                  }`}
                >
                  <span className="text-lg">{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            <div>
              <label
                htmlFor="publish-note"
                className="block text-xs font-medium text-[#2C302E]/70 mb-1"
              >
                Note rapide (optionnel)
              </label>
              <input
                id="publish-note"
                type="text"
                value={publishNote}
                onChange={(e) => setPublishNote(e.target.value)}
                placeholder="Ex : Beaucoup de DM sur la couronne lin"
                className="w-full min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3.5 text-sm text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleConfirmPublish}
              className="w-full min-h-[44px] rounded-xl bg-[#5F7A6A] py-2.5 text-sm font-medium text-white hover:bg-[#4C6355] transition"
            >
              Enregistrer dans mon historique
            </button>
          </div>
        </div>
      )}

      {/* Modale post libre (10 secondes) */}
      {showFreePostModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C302E]/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveFreePost}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between">
              <h3 className="font-serif text-lg font-medium text-[#2C302E]">
                Déclarer un post spontané
              </h3>
              <button
                type="button"
                onClick={() => setShowFreePostModal(false)}
                aria-label="Fermer"
                className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center text-[#2C302E]/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#2C302E]/70 mb-1.5">
                Format
              </span>
              <div className="grid grid-cols-3 gap-2">
                {FORMATS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFreeFormat(f)}
                    className={`min-h-[44px] rounded-xl border text-xs font-medium transition ${
                      freeFormat === f
                        ? 'border-[#5F7A6A] bg-[#5F7A6A] text-white'
                        : 'border-[#EAE4DA] bg-[#FAF8F5] text-[#2C302E]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#2C302E]/70 mb-1.5">
                Objectif
              </span>
              <div className="grid grid-cols-2 gap-2">
                {OBJECTIVES.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setFreeObjective(o)}
                    className={`min-h-[44px] rounded-xl border text-xs font-medium transition ${
                      freeObjective === o
                        ? 'border-[#5F7A6A] bg-[#5F7A6A]/12 text-[#2C302E]'
                        : 'border-[#EAE4DA] bg-[#FAF8F5] text-[#2C302E]/75'
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="free-theme"
                className="block text-xs font-medium text-[#2C302E]/70 mb-1"
              >
                Thème ou création montrée *
              </label>
              <input
                id="free-theme"
                type="text"
                required
                value={freeTheme}
                onChange={(e) => setFreeTheme(e.target.value)}
                placeholder="Ex : Bouquet terracotta pour une cliente"
                className="w-full min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3.5 text-sm text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="free-caption"
                className="block text-xs font-medium text-[#2C302E]/70 mb-1"
              >
                Légende publiée (optionnel)
              </label>
              <textarea
                id="free-caption"
                rows={2}
                value={freeCaption}
                onChange={(e) => setFreeCaption(e.target.value)}
                placeholder="Collez ou résumez la légende utilisée"
                className="w-full rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] p-3 text-sm text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#2C302E]/70 mb-1.5">
                Ressenti
              </span>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { value: 'Moyen', emoji: '😐' },
                  { value: 'Bien', emoji: '🙂' },
                  { value: 'Top', emoji: '🤩' },
                ] as const).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFreeFeeling(opt.value)}
                    className={`min-h-[44px] rounded-xl border text-xs font-medium transition ${
                      freeFeeling === opt.value
                        ? 'border-[#5F7A6A] bg-[#5F7A6A]/12 text-[#2C302E]'
                        : 'border-[#EAE4DA] bg-[#FAF8F5] text-[#2C302E]/75'
                    }`}
                  >
                    {opt.emoji} {opt.value}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="free-note"
                className="block text-xs font-medium text-[#2C302E]/70 mb-1"
              >
                Note rapide (optionnel)
              </label>
              <input
                id="free-note"
                type="text"
                value={freeNote}
                onChange={(e) => setFreeNote(e.target.value)}
                placeholder="Ex : Bon retour en Story"
                className="w-full min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3.5 text-sm text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#5F7A6A] py-2.5 text-sm font-medium text-white hover:bg-[#4C6355] transition"
            >
              Enregistrer dans la mémoire
            </button>
          </form>
        </div>
      )}

      {/* Modale Historique des posts publiés */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C302E]/40 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#FAF8F5] shadow-xl max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#EAE4DA] bg-white px-5 py-4 rounded-t-3xl sm:rounded-t-2xl">
              <div>
                <h3 className="font-serif text-lg font-medium text-[#2C302E]">
                  Mes posts publiés
                </h3>
                <p className="text-xs text-[#2C302E]/60">
                  Les 10 derniers servent de mémoire au Coach IA
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                aria-label="Fermer l’historique"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#2C302E]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {publishedHistory.length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-center text-sm text-[#2C302E]/65">
                  Aucun post validé pour le moment. Dès que vous marquerez un post comme publié, il apparaîtra ici.
                </div>
              ) : (
                publishedHistory.map((item) => {
                  const emoji =
                    item.feeling === 'Top' ? '🤩' : item.feeling === 'Bien' ? '🙂' : '😐';
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white p-4 shadow-[0_1px_6px_rgba(44,48,46,0.04)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#5F7A6A] font-medium tabular-nums">
                          {formatShortFrenchDate(item.publishedAt)} · {item.format} · {item.objective}
                        </span>
                        <span className="font-medium text-[#2C302E]">
                          {emoji} {item.feeling}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-[#2C302E]">
                        {item.theme}
                      </div>
                      <p className="text-xs leading-relaxed text-[#2C302E]/75 line-clamp-3">
                        {item.caption}
                      </p>
                      {item.note && (
                        <p className="text-xs italic text-[#C97B63]">{item.note}</p>
                      )}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            onReusePublishedPost(item);
                            setShowHistoryModal(false);
                          }}
                          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#2C302E] hover:bg-[#F2EDE6] transition"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-[#5F7A6A]" />
                          <span>Réutiliser cette idée</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
