import React, { useState } from 'react';
import { CalendarPlus, MapPin, Plus, Trash2 } from 'lucide-react';
import { exportMultipleToCalendar, exportToCalendar } from '../services/icsExporter';
import { formatShortFrenchDate, getTodayISO } from '../services/promptAdvisor';
import { MarketEvent, PlannedPost } from '../types';

interface MarketsViewProps {
  markets: MarketEvent[];
  plannedPosts: PlannedPost[];
  onCreateMarket: (market: Omit<MarketEvent, 'id' | 'createdAt'>) => void;
  onDeleteMarket: (marketId: string) => void;
  onGoToToday: () => void;
}

export const MarketsView: React.FC<MarketsViewProps> = ({
  markets,
  plannedPosts,
  onCreateMarket,
  onDeleteMarket,
  onGoToToday,
}) => {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState(getTodayISO());
  const [featuredProducts, setFeaturedProducts] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim() || !eventDate) return;

    onCreateMarket({
      name: name.trim(),
      location: location.trim(),
      eventDate,
      featuredProducts:
        featuredProducts.trim() || 'Couronnes murales, cloches fleuries et bouquets séchés',
    });

    setName('');
    setLocation('');
    setFeaturedProducts('');
  };

  const handleExportAllMarketSteps = (market: MarketEvent, steps: PlannedPost[]) => {
    const slug = market.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    exportMultipleToCalendar(
      steps.map((step) => ({
        title: `[${market.name}] ${step.title}`,
        date: step.date,
        visualIdea: step.visualIdea,
        caption: step.caption,
        hashtags: step.hashtags,
        algoTip: step.algoTip,
      })),
      `retroplanning-${slug || 'marche'}.ics`
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-[#2C302E]">
          Marchés &amp; Événements
        </h1>
        <p className="text-sm text-[#2C302E]/65">
          Créez un rétroplanning complet de J-7 à J+1 en 4 champs
        </p>
      </div>

      <div className="lg:grid lg:grid-cols-[360px_1fr] lg:gap-6 lg:items-start space-y-6 lg:space-y-0">
        {/* Formulaire 4 champs */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(44,48,46,0.05)] space-y-4"
        >
          <h2 className="font-serif text-lg font-medium text-[#2C302E]">
            Nouveau marché local
          </h2>

          <div>
            <label
              htmlFor="market-name"
              className="block text-xs font-medium text-[#2C302E]/70 mb-1"
            >
              Nom de l’événement *
            </label>
            <input
              id="market-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex : Marché des Créateurs"
              className="w-full min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3.5 text-sm text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="market-location"
              className="block text-xs font-medium text-[#2C302E]/70 mb-1"
            >
              Ville / Lieu *
            </label>
            <input
              id="market-location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ex : Saint-Péray · Place de la Mairie"
              className="w-full min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3.5 text-sm text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="market-date"
              className="block text-xs font-medium text-[#2C302E]/70 mb-1"
            >
              Date de l’événement *
            </label>
            <input
              id="market-date"
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3.5 text-sm text-[#2C302E] tabular-nums focus:border-[#5F7A6A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="market-products"
              className="block text-xs font-medium text-[#2C302E]/70 mb-1"
            >
              Produits phares sur le stand
            </label>
            <input
              id="market-products"
              type="text"
              value={featuredProducts}
              onChange={(e) => setFeaturedProducts(e.target.value)}
              placeholder="Ex : Cloches fleuries, couronnes, mini-bouquets"
              className="w-full min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3.5 text-sm text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#5F7A6A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#4C6355] active:scale-[0.98] transition whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Générer les 6 étapes</span>
          </button>
        </form>

        {/* Liste des marchés & rétroplannings */}
        <div className="space-y-4">
          {markets.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(44,48,46,0.04)] space-y-2">
              <h2 className="font-serif text-lg font-medium text-[#2C302E]">
                Aucun marché programmé
              </h2>
              <p className="text-sm leading-relaxed text-[#2C302E]/70">
                Ajoutez votre prochain marché de créateurs en Ardèche ou Drôme : l’application créera automatiquement les 6 publications clés (de J-7 à J+1) et un fichier calendrier unique.
              </p>
            </div>
          ) : (
            markets.map((market) => {
              const steps = plannedPosts.filter((p) => p.marketId === market.id);
              return (
                <section
                  key={market.id}
                  className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(44,48,46,0.05)] space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F7A6A] font-medium tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {market.location}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShortFrenchDate(market.eventDate)}</span>
                      </div>
                      <h3 className="font-serif text-lg font-medium text-[#2C302E]">
                        {market.name}
                      </h3>
                      <p className="text-xs text-[#2C302E]/65">
                        {market.featuredProducts}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteMarket(market.id)}
                      aria-label={`Supprimer ${market.name}`}
                      className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#2C302E]/40 hover:text-[#C97B63] transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {steps.length > 0 && (
                    <>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleExportAllMarketSteps(market, steps)}
                          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#C97B63] px-4 py-2 text-xs font-medium text-white hover:bg-[#B86A53] active:scale-[0.98] transition whitespace-nowrap"
                        >
                          <CalendarPlus className="w-4 h-4" />
                          <span>Exporter les {steps.length} étapes (.ics unique)</span>
                        </button>
                        <button
                          type="button"
                          onClick={onGoToToday}
                          className="min-h-[44px] inline-flex items-center rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-3.5 py-2 text-xs font-medium text-[#2C302E] hover:bg-[#F2EDE6] transition whitespace-nowrap"
                        >
                          Voir dans Aujourd’hui
                        </button>
                      </div>

                      <div className="divide-y divide-[#EAE4DA] border-t border-[#EAE4DA]">
                        {steps.map((step) => (
                          <div
                            key={step.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <div className="text-xs text-[#5F7A6A] font-medium tabular-nums">
                                {formatShortFrenchDate(step.date)} · {step.format} · {step.objective}
                              </div>
                              <div className="truncate text-sm font-medium text-[#2C302E]">
                                {step.title}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                exportToCalendar({
                                  title: `[${market.name}] ${step.title}`,
                                  date: step.date,
                                  visualIdea: step.visualIdea,
                                  caption: step.caption,
                                  hashtags: step.hashtags,
                                  algoTip: step.algoTip,
                                })
                              }
                              aria-label={`Exporter ${step.title} vers le calendrier`}
                              className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-[#5F7A6A] hover:bg-[#5F7A6A]/10 transition"
                            >
                              <CalendarPlus className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
