import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  FolderUp,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';
import { testAIConnection } from '../services/aiService';
import {
  DEFAULT_BRAND_DNA,
  exportPlanningToOneDrive,
  mergeImportedPlanning,
} from '../services/storage';
import { AIProvider, AISettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  aiSettings: AISettings;
  onSaveAISettings: (settings: AISettings) => void;
  brandDNA: string;
  onSaveBrandDNA: (dna: string) => void;
  onPlanningMerged: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  aiSettings,
  onSaveAISettings,
  brandDNA,
  onSaveBrandDNA,
  onPlanningMerged,
}) => {
  const [provider, setProvider] = useState<AIProvider>(aiSettings.provider);
  const [geminiKey, setGeminiKey] = useState(aiSettings.geminiApiKey);
  const [openaiKey, setOpenaiKey] = useState(aiSettings.openaiApiKey);
  const [showKey, setShowKey] = useState(false);
  const [dnaText, setDnaText] = useState(brandDNA);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [transferMsg, setTransferMsg] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const currentSettings: AISettings = {
    provider,
    geminiApiKey: geminiKey,
    openaiApiKey: openaiKey,
    lastActiveGeminiModel: aiSettings.lastActiveGeminiModel,
  };

  const handleSaveAll = () => {
    onSaveAISettings(currentSettings);
    onSaveBrandDNA(dnaText.trim() || DEFAULT_BRAND_DNA);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const handleTestConnection = async () => {
    onSaveAISettings(currentSettings);
    setTesting(true);
    setTestResult(null);
    const res = await testAIConnection(currentSettings);
    if (res.ok && res.activeModel && provider === 'gemini') {
      onSaveAISettings({
        ...currentSettings,
        lastActiveGeminiModel: res.activeModel,
      });
    }
    setTestResult({ ok: res.ok, message: res.message });
    setTesting(false);
  };

  const handleOneDriveExport = async () => {
    setTransferMsg(null);
    try {
      const mode = await exportPlanningToOneDrive();
      setTransferMsg(
        mode === 'shared'
          ? 'Fichier mabullefleurie-planning.json prêt à enregistrer dans OneDrive / Fichiers.'
          : 'Fichier mabullefleurie-planning.json téléchargé.'
      );
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setTransferMsg('Impossible de partager le fichier pour le moment.');
      }
    }
  };

  const handleOneDriveImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTransferMsg(null);
    try {
      const content = await file.text();
      const result = mergeImportedPlanning(content);
      setDnaText(result.brandDNA);
      onPlanningMerged();
      setTransferMsg(
        `Fusion réussie : ${result.addedPosts} post(s) et ${result.addedMarkets} marché(s) ajoutés (historique existant préservé).`
      );
    } catch {
      setTransferMsg('Ce fichier n’est pas une sauvegarde Ma Bulle Fleurie valide.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C302E]/45 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#FAF8F5] shadow-2xl max-h-[92vh] flex flex-col">
        {/* En-tête */}
        <div className="flex items-center justify-between border-b border-[#EAE4DA] bg-white px-5 py-4 rounded-t-3xl sm:rounded-t-2xl">
          <div>
            <h2 className="font-serif text-lg font-medium text-[#2C302E]">
              Réglages &amp; Sauvegarde
            </h2>
            <p className="text-xs text-[#2C302E]/60">
              Configuration isolée de l’application
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les réglages"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#2C302E]/60 hover:text-[#2C302E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corps scrollable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Section 1 : Moteur IA */}
          <section className="rounded-2xl bg-white p-4 shadow-[0_1px_8px_rgba(44,48,46,0.04)] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-base font-medium text-[#2C302E]">
                Moteur IA du Coach
              </h3>
              {aiSettings.lastActiveGeminiModel && provider === 'gemini' && (
                <span className="text-xs text-[#5F7A6A] font-medium">
                  Actif : {aiSettings.lastActiveGeminiModel}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setProvider('gemini');
                  setTestResult(null);
                }}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium transition ${
                  provider === 'gemini'
                    ? 'border-[#5F7A6A] bg-[#5F7A6A] text-white'
                    : 'border-[#EAE4DA] bg-[#FAF8F5] text-[#2C302E]'
                }`}
              >
                Google Gemini (Prioritaire)
              </button>
              <button
                type="button"
                onClick={() => {
                  setProvider('openai');
                  setTestResult(null);
                }}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium transition ${
                  provider === 'openai'
                    ? 'border-[#5F7A6A] bg-[#5F7A6A] text-white'
                    : 'border-[#EAE4DA] bg-[#FAF8F5] text-[#2C302E]'
                }`}
              >
                OpenAI ChatGPT
              </button>
            </div>

            {provider === 'gemini' ? (
              <div className="space-y-2">
                <label
                  htmlFor="gemini-key"
                  className="block text-xs font-medium text-[#2C302E]/75"
                >
                  Clé API Google Gemini (priorise Gemini Hydrogen si disponible)
                </label>
                <div className="relative flex items-center">
                  <input
                    id="gemini-key"
                    type={showKey ? 'text' : 'password'}
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder="Collez votre clé AIza..."
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] pl-3.5 pr-11 text-sm text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((v) => !v)}
                    aria-label={showKey ? 'Masquer la clé' : 'Afficher la clé'}
                    className="absolute right-1 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#2C302E]/50"
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-[#2C302E]/65">
                  <strong>Accès Google AI Plus :</strong> 1. Connectez-vous sur{' '}
                  <span className="underline">aistudio.google.com</span> avec votre compte Google (et associez votre offre si proposée dans Billing). 2. Cliquez sur <em>Get API key</em> et collez-la ici. Sans clé, le mode hors-ligne (28 trames atelier) reste actif.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <label
                  htmlFor="openai-key"
                  className="block text-xs font-medium text-[#2C302E]/75"
                >
                  Clé API OpenAI (gpt-4o-mini)
                </label>
                <div className="relative flex items-center">
                  <input
                    id="openai-key"
                    type={showKey ? 'text' : 'password'}
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    placeholder="Collez votre clé sk-..."
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] pl-3.5 pr-11 text-sm text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((v) => !v)}
                    aria-label={showKey ? 'Masquer la clé' : 'Afficher la clé'}
                    className="absolute right-1 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#2C302E]/50"
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={testing}
                onClick={handleTestConnection}
                className="min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-4 py-2 text-xs font-medium text-[#2C302E] hover:bg-[#F2EDE6] disabled:opacity-50 transition whitespace-nowrap"
              >
                {testing ? 'Test en cours…' : 'Tester la connexion'}
              </button>
              <button
                type="button"
                onClick={handleSaveAll}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#5F7A6A] px-4 py-2 text-xs font-medium text-white hover:bg-[#4C6355] transition whitespace-nowrap"
              >
                {savedFeedback ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Enregistré !</span>
                  </>
                ) : (
                  <span>Enregistrer les réglages</span>
                )}
              </button>
            </div>

            {testResult && (
              <p
                className={`text-xs leading-relaxed rounded-xl p-3 ${
                  testResult.ok
                    ? 'bg-[#5F7A6A]/10 text-[#2C302E]'
                    : 'bg-[#C97B63]/12 text-[#2C302E]'
                }`}
              >
                {testResult.message}
              </p>
            )}
          </section>

          {/* Section 2 : Socle ADN & Diagnostic */}
          <section className="rounded-2xl bg-white p-4 shadow-[0_1px_8px_rgba(44,48,46,0.04)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-base font-medium text-[#2C302E]">
                ADN &amp; Diagnostic de la page
              </h3>
              <button
                type="button"
                onClick={() => setDnaText(DEFAULT_BRAND_DNA)}
                className="min-h-[36px] inline-flex items-center gap-1 text-xs text-[#5F7A6A] hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Défaut</span>
              </button>
            </div>
            <textarea
              rows={5}
              value={dnaText}
              onChange={(e) => setDnaText(e.target.value)}
              className="w-full rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] p-3 text-xs leading-relaxed text-[#2C302E] focus:border-[#5F7A6A] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSaveAll}
              className="min-h-[44px] rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-4 py-2 text-xs font-medium text-[#2C302E] hover:bg-[#F2EDE6] transition"
            >
              Mettre à jour l’ADN
            </button>
          </section>

          {/* Section 3 : Passerelle OneDrive / Fichiers */}
          <section className="rounded-2xl bg-white p-4 shadow-[0_1px_8px_rgba(44,48,46,0.04)] space-y-3">
            <div>
              <h3 className="font-serif text-base font-medium text-[#2C302E]">
                Passerelle OneDrive / Fichiers
              </h3>
              <p className="text-xs text-[#2C302E]/65 mt-0.5">
                Sauvegardez ou fusionnez votre fichier mabullefleurie-planning.json sans écraser votre historique.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleOneDriveImport}
              className="hidden"
            />

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-[#EAE4DA] bg-[#FAF8F5] px-4 py-3 text-sm font-medium text-[#2C302E] hover:bg-[#F2EDE6] active:scale-[0.98] transition"
              >
                <FolderUp className="w-4 h-4 text-[#5F7A6A]" />
                <span>Charger un planning (OneDrive / Fichiers)</span>
              </button>

              <button
                type="button"
                onClick={handleOneDriveExport}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#5F7A6A] px-4 py-3 text-sm font-medium text-white hover:bg-[#4C6355] active:scale-[0.98] transition"
              >
                <Share2 className="w-4 h-4" />
                <span>Envoyer vers OneDrive (Sauvegarder)</span>
              </button>
            </div>

            {transferMsg && (
              <p className="text-xs rounded-xl bg-[#FAF8F5] border border-[#EAE4DA] p-3 text-[#2C302E]">
                {transferMsg}
              </p>
            )}
          </section>

          {/* Section 4 : Installation PWA */}
          <section className="rounded-2xl bg-white p-4 shadow-[0_1px_8px_rgba(44,48,46,0.04)] space-y-2.5">
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4 text-[#5F7A6A]" />
              <h3 className="font-serif text-base font-medium text-[#2C302E]">
                Application sur téléphone
              </h3>
            </div>
            <p className="text-xs text-[#2C302E]/65">
              Installez Ma Bulle Fleurie sur votre écran d’accueil pour l’utiliser en plein écran et hors-ligne.
            </p>
            <PWAInstallButton variant="card" />
          </section>
        </div>
      </div>
    </div>
  );
};
