import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWA';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'card'
            ? 'w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-[#5F7A6A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#4C6355] active:scale-[0.98] transition whitespace-nowrap'
            : 'min-h-[44px] flex items-center gap-1.5 rounded-xl bg-[#5F7A6A] px-3 py-2 text-xs font-medium text-white hover:bg-[#4C6355] active:scale-[0.98] transition whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Installer l’app</span>
      </button>
    );
  }

  if (isIOS || variant === 'card') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'card'
              ? 'w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm font-medium text-[#2C302E] hover:bg-[#F2EDE6] active:scale-[0.98] transition whitespace-nowrap'
              : 'min-h-[44px] flex items-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-white px-3 py-2 text-xs font-medium text-[#2C302E] hover:bg-[#FAF8F5] active:scale-[0.98] transition whitespace-nowrap shrink-0'
          }
        >
          <Share className="w-3.5 h-3.5 text-[#5F7A6A] shrink-0" />
          <span>Ajouter à l’iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C302E]/40 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-serif text-lg font-medium text-[#2C302E]">
                  Installer sur iPhone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fermer"
                  className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#2C302E]/60 hover:text-[#2C302E]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#2C302E]/85">
                <li>
                  1. Touchez le bouton <strong>Partager</strong> dans la barre Safari (carré avec flèche vers le haut).
                </li>
                <li>
                  2. Faites défiler et touchez <strong>Sur l’écran d’accueil</strong>.
                </li>
                <li>
                  3. Confirmez avec <strong>Ajouter</strong> pour utiliser Ma Bulle Fleurie comme une app native.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#5F7A6A] py-2.5 text-sm font-medium text-white hover:bg-[#4C6355] transition"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
