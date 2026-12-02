import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Bug,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  Hexagon,
  Menu,
  Moon,
  PlayCircle,
  Search,
  Share2,
  ShieldAlert,
  Sun,
  Trophy,
  Video,
  X,
} from 'lucide-react';
import { getCourseName } from '../data/courseData';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalizedShortCourseName } from '../i18n/courseTranslations';
import { TranslationKey } from '../i18n/uiTranslations';
import { LanguageSelector } from './LanguageSelector';
import { PWAInstallButton } from './PWAInstallControls';
import { playClick } from '../utils/sound';

export type AppRoute =
  | 'dashboard'
  | 'archipel'
  | 'island'
  | 'defense'
  | 'immersion'
  | 'missions'
  | 'simulateur'
  | 'prosuite'
  | 'debug'
  | 'storyboards'
  | 'quiz'
  | 'classement';

interface HeaderProps {
  activeRoute: AppRoute;
  activeIslandId?: number;
  onNavigate: (route: AppRoute) => void;
  nextIslandId: number;
  nextStepNumber?: number;
  onOpenIsland: (islandId: number) => void;
  onOpenDemoVideo?: () => void;
  onOpenCheatsheet?: () => void;
  onOpenCertificate?: () => void;
  onOpenSearch?: () => void;
  onOpenPlacement?: () => void;
  onOpenDailyChallenge?: () => void;
  onOpenPassport?: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  learningTourActive?: boolean;
  onToggleLearningTour?: () => void;
  workspaceScope?: 'essential' | 'full';
  xpBoostMultiplier?: number;
  xpBoostRemainingSec?: number;
  isSignedIn?: boolean;
  userLabel?: string | null;
}

const PRIMARY_NAV_ITEMS: { id: AppRoute; labelKey: TranslationKey }[] = [
  { id: 'dashboard', labelKey: 'nav.dashboard' },
  { id: 'archipel', labelKey: 'nav.paths' },
  { id: 'immersion', labelKey: 'nav.immersion' },
  { id: 'missions', labelKey: 'nav.missions' },
  { id: 'simulateur', labelKey: 'nav.labs' },
  { id: 'prosuite', labelKey: 'nav.prosuite' },
  { id: 'quiz', labelKey: 'nav.exam' },
];

export const Header: React.FC<HeaderProps> = ({
  activeRoute,
  onNavigate,
  nextIslandId,
  nextStepNumber,
  onOpenIsland,
  onOpenDemoVideo,
  onOpenCheatsheet,
  onOpenCertificate,
  onOpenSearch,
  onOpenPlacement,
  onOpenDailyChallenge,
  onOpenPassport,
  darkMode = false,
  onToggleDarkMode,
  learningTourActive = false,
  onToggleLearningTour,
  isSignedIn = false,
}) => {
  const { lang, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const nextCourseShortName = getLocalizedShortCourseName(nextIslandId, lang);

  const handleNav = (route: AppRoute) => {
    playClick();
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <header
      data-tour="tour-header"
      className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-[#070D19]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08]"
    >
      <div className="max-w-[1240px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Single-line Brand Wordmark (Cyber Navy + Electric Cyan Emblem) */}
        <button
          type="button"
          onClick={() => handleNav('archipel')}
          className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-[-0.025em] text-slate-900 dark:text-white hover:text-[#0369A1] dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
        >
          <span className="w-7 h-7 rounded-lg bg-[#0A1324] dark:bg-sky-500/15 border border-sky-500/30 text-[#38BDF8] inline-flex items-center justify-center shrink-0">
            <Hexagon className="w-4 h-4 fill-sky-400/20" />
          </span>
          Cyberland
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Navigation principale"
          className="hidden xl:flex items-center gap-5 text-sm font-medium"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active =
              activeRoute === item.id ||
              (item.id === 'archipel' && activeRoute === 'island');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#0369A1] dark:text-sky-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {t(item.labelKey)}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[21px] h-0.5 bg-[#0284C7] dark:bg-sky-400 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Quiet Account Link + 1 Cyber Cyan Primary CTA */}
        <div className="flex items-center gap-2.5 lg:gap-3.5 shrink-0">
          {/* Also in the menu drawer: no room for it here below 360px */}
          <div className="max-[359px]:hidden">
            <LanguageSelector variant="compact" align="end" />
          </div>

          <button
            type="button"
            onClick={() => handleNav('classement')}
            className={`hidden xl:inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeRoute === 'classement'
                ? 'text-[#0369A1] dark:text-sky-400 font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {isSignedIn ? t('nav.profile') : t('nav.leaderboard')}
          </button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              playClick();
              onOpenIsland(nextIslandId);
            }}
            title={`${t('header.openCourse')} : ${nextStepNumber ? `${String(nextStepNumber).padStart(2, '0')}. ` : ''}${lang === 'fr' ? getCourseName(nextIslandId) : nextCourseShortName}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 max-w-[175px] xl:max-w-[215px] tabular-nums"
          >
            <span className="sr-only sm:not-sr-only sm:truncate">
              {nextStepNumber
                ? `${t('header.coursePrefix')} ${String(nextStepNumber).padStart(2, '0')}`
                : t('header.continue')}{' '}
              · {nextCourseShortName}
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </motion.button>

          <button
            type="button"
            onClick={() => {
              playClick();
              setMobileMenuOpen((v) => !v);
            }}
            aria-label={mobileMenuOpen ? t('header.closeMenu') : t('header.openMenu')}
            className="xl:hidden p-2 -mr-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white dark:bg-[#0F1626] border-b border-slate-200 dark:border-white/[0.08] px-4 py-4 space-y-4 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active =
                activeRoute === item.id ||
                (item.id === 'archipel' && activeRoute === 'island');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`px-3 py-2.5 rounded-lg text-left text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-sky-50 dark:bg-sky-500/15 text-[#0369A1] dark:text-sky-400'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  {t(item.labelKey)}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('defense')}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-left text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
            >
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />
              {t('nav.defense')}
            </button>
            <button
              type="button"
              onClick={() => handleNav('debug')}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-left text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
            >
              <Bug className="w-4 h-4 text-amber-500 shrink-0" />
              {t('nav.debug')}
            </button>
            <button
              type="button"
              onClick={() => handleNav('storyboards')}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-left text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
            >
              <Video className="w-4 h-4 text-[#0284C7] shrink-0" />
              {t('nav.storyboards')}
            </button>
            <button
              type="button"
              onClick={() => handleNav('classement')}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-left text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
            >
              <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
              {isSignedIn ? t('nav.profile') : t('nav.leaderboard')}
            </button>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center gap-2">
            <LanguageSelector variant="toolbar" align="start" />
            {onOpenSearch && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMobileMenuOpen(false);
                  onOpenSearch();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200"
              >
                <Search className="w-3.5 h-3.5 text-[#0369A1] dark:text-sky-400" />
                Recherche
              </button>
            )}
            {onOpenDailyChallenge && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMobileMenuOpen(false);
                  onOpenDailyChallenge();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200"
              >
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                Défi du jour
              </button>
            )}
            {onOpenPlacement && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMobileMenuOpen(false);
                  onOpenPlacement();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200"
              >
                <Compass className="w-3.5 h-3.5 text-[#0369A1] dark:text-sky-400" />
                Test niveau
              </button>
            )}
            {onOpenPassport && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMobileMenuOpen(false);
                  onOpenPassport();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200"
              >
                <Share2 className="w-3.5 h-3.5 text-emerald-500" />
                Passeport CV
              </button>
            )}
            <PWAInstallButton variant="mobile" />
            {onOpenDemoVideo && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMobileMenuOpen(false);
                  onOpenDemoVideo();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200"
              >
                <PlayCircle className="w-3.5 h-3.5 text-[#0284C7]" />
                Démo 5 min
              </button>
            )}
            {onOpenCheatsheet && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMobileMenuOpen(false);
                  onOpenCheatsheet();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200"
              >
                <FileText className="w-3.5 h-3.5 text-[#0284C7]" />
                Anti-sèches
              </button>
            )}
            {onOpenCertificate && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMobileMenuOpen(false);
                  onOpenCertificate();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200"
              >
                <Award className="w-3.5 h-3.5 text-amber-500" />
                Diplôme
              </button>
            )}
            {onToggleLearningTour && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMobileMenuOpen(false);
                  onToggleLearningTour();
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium ${
                  learningTourActive
                    ? 'bg-sky-50 dark:bg-sky-500/15 text-[#0369A1] dark:text-sky-400'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                Tutoriel
              </button>
            )}
            {onToggleDarkMode && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onToggleDarkMode();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200"
              >
                {darkMode ? (
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[#0284C7]" />
                )}
                {darkMode ? 'Clair' : 'Sombre'}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
