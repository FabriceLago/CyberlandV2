import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  FileText,
  GraduationCap,
  Hexagon,
  Menu,
  Moon,
  PlayCircle,
  Search,
  Sun,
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

interface NavItem {
  labelKey: TranslationKey;
  route?: AppRoute;
  onOpen?: () => void;
}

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

  const navGroups: { labelKey: TranslationKey; routes: AppRoute[]; items: NavItem[] }[] = [
    {
      labelKey: 'nav.paths',
      routes: ['archipel', 'island'],
      items: [{ labelKey: 'nav.paths', route: 'archipel' }],
    },
    {
      labelKey: 'nav.practice',
      routes: ['simulateur', 'missions', 'immersion', 'defense', 'debug', 'prosuite', 'storyboards'],
      items: [
        { labelKey: 'nav.labs', route: 'simulateur' },
        { labelKey: 'nav.missions', route: 'missions' },
        { labelKey: 'nav.immersion', route: 'immersion' },
        { labelKey: 'nav.defense', route: 'defense' },
        { labelKey: 'nav.debug', route: 'debug' },
        { labelKey: 'nav.prosuite', route: 'prosuite' },
        { labelKey: 'nav.storyboards', route: 'storyboards' },
      ],
    },
    {
      labelKey: 'nav.assess',
      routes: ['quiz'],
      items: [
        { labelKey: 'nav.quizExam', route: 'quiz' },
        { labelKey: 'header.placementTest', onOpen: onOpenPlacement },
        { labelKey: 'header.dailyChallenge', onOpen: onOpenDailyChallenge },
      ],
    },
    {
      labelKey: 'nav.profileGroup',
      routes: ['dashboard', 'classement'],
      items: [
        { labelKey: 'nav.dashboard', route: 'dashboard' },
        { labelKey: isSignedIn ? 'nav.profile' : 'nav.leaderboard', route: 'classement' },
        { labelKey: 'header.passport', onOpen: onOpenPassport },
        { labelKey: 'header.certificate', onOpen: onOpenCertificate },
      ],
    },
  ];
  const activeGroup = navGroups.find((group) => group.routes.includes(activeRoute));

  const openItem = (item: NavItem) => {
    if (item.route) {
      handleNav(item.route);
      return;
    }
    playClick();
    setMobileMenuOpen(false);
    item.onOpen?.();
  };

  return (
    <>
    <header
      data-tour="tour-header"
      className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-[#070D19]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08]"
    >
      <div className="max-w-[1240px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Single-line Brand Wordmark (Cyber Navy + Electric Cyan Emblem) */}
        <button
          type="button"
          onClick={() => handleNav('archipel')}
          className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-[-0.025em] text-slate-900 dark:text-white hover:text-action-deep dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0"
        >
          <span className="w-7 h-7 rounded-lg bg-[#0A1324] dark:bg-teal-500/15 border border-teal-500/30 text-action inline-flex items-center justify-center shrink-0">
            <Hexagon className="w-4 h-4 fill-teal-400/20" />
          </span>
          Cyberland
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label={t('nav.mainLabel')}
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium"
        >
          {navGroups.map((group) => {
            const active = group === activeGroup;
            return (
              <button
                key={group.labelKey}
                type="button"
                onClick={() => openItem(group.items[0])}
                aria-current={
                  active ? (group.items[0].route === activeRoute ? 'page' : 'true') : undefined
                }
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-action-deep dark:text-action font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {t(group.labelKey)}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[21px] h-0.5 bg-action-deep dark:bg-action rounded-full"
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

          {/* The home and the dashboard have their own main button */}
          {activeRoute !== 'archipel' && activeRoute !== 'dashboard' && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              playClick();
              onOpenIsland(nextIslandId);
            }}
            title={`${t('header.openCourse')} : ${nextStepNumber ? `${String(nextStepNumber).padStart(2, '0')}. ` : ''}${lang === 'fr' ? getCourseName(nextIslandId) : nextCourseShortName}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 max-w-[175px] xl:max-w-[215px] tabular-nums"
          >
            <span className="sr-only sm:not-sr-only sm:truncate md:sr-only lg:not-sr-only lg:truncate">
              {nextStepNumber
                ? `${t('header.coursePrefix')} ${String(nextStepNumber).padStart(2, '0')}`
                : t('header.continue')}{' '}
              · {nextCourseShortName}
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </motion.button>
          )}

          <button
            type="button"
            onClick={() => {
              playClick();
              setMobileMenuOpen((v) => !v);
            }}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t('header.closeMenu') : t('header.openMenu')}
            className="xl:hidden p-2 -mr-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white dark:bg-[#0F1626] border-b border-slate-200 dark:border-white/[0.08] px-4 py-4 space-y-4 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto">
          {navGroups.map((group) => (
            <nav key={group.labelKey} aria-label={t(group.labelKey)}>
              {group.items.length > 1 && (
                <p className="px-3 pb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t(group.labelKey)}
                </p>
              )}
              <div className="grid grid-cols-2 gap-x-2">
                {group.items.map((item) => {
                  const active =
                    item.route === activeRoute ||
                    (item.route === 'archipel' && activeRoute === 'island');
                  return (
                    <button
                      key={item.labelKey}
                      type="button"
                      onClick={() => openItem(item)}
                      aria-current={item.route === activeRoute ? 'page' : active ? 'true' : undefined}
                      className={`px-3 py-2.5 rounded-lg text-start text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-teal-50 dark:bg-teal-500/15 text-action-deep dark:text-action'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      {t(item.labelKey)}
                    </button>
                  );
                })}
              </div>
            </nav>
          ))}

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
                <Search className="w-3.5 h-3.5 text-action-deep dark:text-action" />
                {t('header.search')}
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
                <PlayCircle className="w-3.5 h-3.5 text-action-deep" />
                {t('header.demo')}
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
                <FileText className="w-3.5 h-3.5 text-action-deep" />
                {t('header.cheatsheets')}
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
                    ? 'bg-teal-50 dark:bg-teal-500/15 text-action-deep dark:text-action'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                {t('header.guidedTour')}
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
                  <Moon className="w-3.5 h-3.5 text-action-deep" />
                )}
                {t(darkMode ? 'header.lightMode' : 'header.darkMode')}
              </button>
            )}
          </div>
        </div>
      )}
    </header>

    {/* Pages of the open group (below md they are in the drawer) */}
    {activeGroup && activeGroup.items.length > 1 && (
      <nav
        aria-label={t(activeGroup.labelKey)}
        className="hidden md:block bg-white dark:bg-[#0F1626] border-b border-slate-200/80 dark:border-white/[0.08]"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center gap-x-5 gap-y-1">
          {activeGroup.items.map((item) => {
            const active = item.route === activeRoute;
            return (
              <button
                key={item.labelKey}
                type="button"
                onClick={() => openItem(item)}
                aria-current={active ? 'page' : undefined}
                className={`py-1.5 text-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'text-action-deep dark:text-action font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {t(item.labelKey)}
              </button>
            );
          })}
        </div>
      </nav>
    )}
    </>
  );
};
