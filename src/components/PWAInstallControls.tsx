import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { playClick } from '../utils/sound';
import { ModalDialog } from './ModalDialog';

interface PWAInstallButtonProps {
  variant?: 'toolbar' | 'hero' | 'mobile';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'toolbar' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    playClick();
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonClass =
    variant === 'hero'
      ? 'inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0'
      : variant === 'mobile'
      ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-teal-50 dark:bg-teal-500/15 text-action-deep dark:text-teal-400 whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-action-deep dark:text-teal-400 bg-teal-50/80 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 hover:border-action-deep rounded-lg transition-colors whitespace-nowrap shrink-0';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClass}>
        {isIOS ? (
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>
          {isInstallable
            ? 'Installer l’app (hors-ligne)'
            : isIOS
            ? 'Installer sur iOS'
            : 'App hors-ligne (PWA)'}
        </span>
      </button>

      {showGuide && (
        <ModalDialog
          onClose={() => setShowGuide(false)}
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          aria-label="Installer Cyberland hors-ligne"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-action-deep dark:text-teal-400">
                  Mode hors-ligne activé · PWA
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {isIOS ? 'Installer Cyberland sur iPhone / iPad' : 'Installer Cyberland sur votre appareil'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside leading-relaxed">
                <li>
                  Appuyez sur le bouton <strong className="text-slate-900 dark:text-white">Partager</strong> dans la barre Safari.
                </li>
                <li>
                  Faites défiler et sélectionnez{' '}
                  <strong className="text-slate-900 dark:text-white">Sur l’écran d’accueil</strong>.
                </li>
                <li>
                  Validez : Cyberland s’ouvre ensuite en plein écran et reste consultable hors-ligne.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside leading-relaxed">
                <li>
                  Ouvrez Cyberland dans son onglet dédié (Chrome, Edge ou Android) si vous êtes dans un aperçu intégré.
                </li>
                <li>
                  Cliquez sur l’icône <strong className="text-slate-900 dark:text-white">Installer Cyberland</strong> dans la barre d’adresse ou via le menu du navigateur.
                </li>
                <li>
                  Le service worker met déjà en cache les cours, flashcards et anti-sèches pour réviser sans connexion.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-lg bg-action-deep hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
            >
              Compris
            </button>
          </div>
        </ModalDialog>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#0A1324] border border-amber-400/40 px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>Mode hors-ligne — Cours et révisions servis depuis le cache local.</span>
    </div>
  );
};
