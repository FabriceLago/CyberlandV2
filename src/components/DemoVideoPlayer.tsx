import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  SkipBack,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DEMO_CHAPTERS,
  DemoChapter,
  formatTimecode,
  getChapterAtTime,
  TOTAL_DEMO_DURATION_SEC,
} from '../data/demoVideoData';
import { DEMO_VIDEO_ANIMATIONS } from '../data/courseAnimationsData';
import { ConceptualFlowAnimation } from './ConceptualFlowAnimation';
import { AppRoute } from './Header';
import { EASE_SWISS } from './MotionPrimitives';
import { useLanguage } from '../i18n/LanguageContext';
import { playClick, playSuccess } from '../utils/sound';
import { ModalDialog } from './ModalDialog';

interface DemoVideoPlayerProps {
  onNavigate?: (route: AppRoute) => void;
  onOpenIsland?: (islandId: number) => void;
  onCloseModal?: () => void;
  autoPlay?: boolean;
}

const SPEEDS = [1, 1.25, 1.5] as const;

export const DemoVideoPlayer: React.FC<DemoVideoPlayerProps> = ({
  onNavigate,
  onOpenIsland,
  onCloseModal,
  autoPlay = false,
}) => {
  const { lang, meta, translateDynamic } = useLanguage();
  const [currentSec, setCurrentSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scriptCopied, setScriptCopied] = useState(false);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const spokenChapterIdRef = useRef<string | null>(null);
  const lastTickRef = useRef<number | null>(null);

  const activeChapter = useMemo(() => getChapterAtTime(currentSec), [currentSec]);
  const chapterElapsed = Math.max(0, currentSec - activeChapter.startSec);
  const chapterProgress = Math.min(1, chapterElapsed / activeChapter.durationSec);

  const activeCaption = useMemo(() => {
    let text = activeChapter.captions[0]?.text ?? '';
    for (const cue of activeChapter.captions) {
      if (chapterElapsed >= cue.offsetSec) {
        text = cue.text;
      }
    }
    return text;
  }, [activeChapter, chapterElapsed]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakChapter = useCallback(
    (chapter: DemoChapter, rate: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();

      const speakText = (spoken: string) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(spoken);
        utterance.lang = meta.speechLang;
        utterance.rate = rate;
        const voices = window.speechSynthesis.getVoices();
        const langPrefix = meta.speechLang.split('-')[0].toLowerCase();
        const matchedVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
        window.speechSynthesis.speak(utterance);
      };

      if (lang === 'fr') {
        speakText(chapter.narration);
      } else {
        void translateDynamic(chapter.narration).then(speakText);
      }
    },
    [lang, meta.speechLang, translateDynamic]
  );

  // Playback timer driving the exact 00:00 -> 05:00 timeline
  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = performance.now();
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const prev = lastTickRef.current ?? now;
      lastTickRef.current = now;
      const deltaSec = ((now - prev) / 1000) * speed;

      setCurrentSec((curr) => {
        const next = curr + deltaSec;
        if (next >= TOTAL_DEMO_DURATION_SEC) {
          setIsPlaying(false);
          return TOTAL_DEMO_DURATION_SEC;
        }
        return next;
      });
    }, 100);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isPlaying, speed]);

  // Synchronized French voice-over when entering a chapter while playing
  useEffect(() => {
    if (!isPlaying || !voiceEnabled) {
      stopSpeech();
      spokenChapterIdRef.current = null;
      return;
    }

    if (spokenChapterIdRef.current !== activeChapter.id) {
      spokenChapterIdRef.current = activeChapter.id;
      speakChapter(activeChapter, speed);
    }
  }, [activeChapter, isPlaying, voiceEnabled, speed, speakChapter, stopSpeech]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  // Listen to fullscreen exit
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleTogglePlay = () => {
    playClick();
    if (currentSec >= TOTAL_DEMO_DURATION_SEC) {
      setCurrentSec(0);
      spokenChapterIdRef.current = null;
      setIsPlaying(true);
      return;
    }
    setIsPlaying((p) => !p);
  };

  const handleJumpToChapter = (chapter: DemoChapter) => {
    playClick();
    spokenChapterIdRef.current = null;
    setCurrentSec(chapter.startSec);
    if (!isPlaying) {
      setIsPlaying(true);
    }
  };

  const handlePrevChapter = () => {
    const prevIdx = Math.max(0, activeChapter.index - 2);
    handleJumpToChapter(DEMO_CHAPTERS[prevIdx]);
  };

  const handleNextChapter = () => {
    const nextIdx = Math.min(DEMO_CHAPTERS.length - 1, activeChapter.index);
    handleJumpToChapter(DEMO_CHAPTERS[nextIdx]);
  };

  const handleRestart = () => {
    playClick();
    spokenChapterIdRef.current = null;
    setCurrentSec(0);
    setIsPlaying(true);
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    spokenChapterIdRef.current = null;
    setCurrentSec(val);
  };

  const handleToggleFullscreen = async () => {
    playClick();
    const el = stageContainerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen restrictions in embedded iframes
    }
  };

  const handleDownloadScript = () => {
    playSuccess();
    const lines = [
      '# Vidéo Démo Cyberland — Fonctionnement & Utilisation (05:00)',
      '',
      'Durée totale : 05:00 (300 secondes) · 8 chapitres chronométrés',
      '',
      ...DEMO_CHAPTERS.flatMap((ch) => [
        `## ${ch.index}. ${ch.title} (${ch.timecodeLabel})`,
        '',
        `**Voix off :**`,
        `« ${ch.narration} »`,
        '',
        '**Points montrés à l’écran :**',
        ...ch.highlights.map((h) => `- ${h}`),
        '',
      ]),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cyberland-video-demo-5min-script.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setScriptCopied(true);
    window.setTimeout(() => setScriptCopied(false), 2500);
  };

  const handleTryChapterFeature = () => {
    playClick();
    stopSpeech();
    setIsPlaying(false);
    if (activeChapter.targetRoute === 'island' && activeChapter.targetIslandId && onOpenIsland) {
      onOpenIsland(activeChapter.targetIslandId);
    } else if (onNavigate) {
      onNavigate(activeChapter.targetRoute);
    }
    onCloseModal?.();
  };

  const progressPct = (currentSec / TOTAL_DEMO_DURATION_SEC) * 100;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white dark:bg-slate-900 overflow-hidden shadow-xl">
      {/* Top Bar */}
      <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#070D19] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-sky-700 dark:bg-cyan-500/20 border border-sky-600 dark:border-cyan-400/40 text-white dark:text-cyan-300 flex items-center justify-center shrink-0">
            <Play className="w-4 h-4 fill-current" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
              Démo Vidéo Interactive · Fonctionnement &amp; Utilisation (05:00)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              8 chapitres animés avec voix off française synchronisée, sous-titres et accès direct aux outils
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadScript}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
          >
            {scriptCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Download className="w-3.5 h-3.5" />}
            {scriptCopied ? 'Script téléchargé' : 'Script 5 min (.md)'}
          </button>
          {onCloseModal && (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setIsPlaying(false);
                onCloseModal();
              }}
              aria-label="Fermer la vidéo démo"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Split: 16:9 Stage (Left 8 cols) + Chapter Guide (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Broadcast Stage + Scrubber + Transport Controls */}
        <div ref={stageContainerRef} className="lg:col-span-8 bg-[#060B16] flex flex-col">
          {/* 16:9 Animated Screen */}
          <div className="relative aspect-video w-full overflow-hidden bg-[#070E1D] select-none">
            {/* Subtle SOC Grid Backdrop */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(56,189,248,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.09) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />

            {/* Top HUD inside Video Frame */}
            <div className="relative z-10 px-4 sm:px-6 pt-3.5 pb-2 flex items-center justify-between text-[11px] font-mono text-slate-300">
              <div className="flex items-center gap-2 min-w-0">
                <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="font-bold text-white">CYBERLAND DÉMO</span>
                <span className="text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="text-cyan-300 truncate">
                  Chapitre {activeChapter.index}/8 — {activeChapter.shortLabel}
                </span>
              </div>
              <span className="tabular-nums text-slate-400 shrink-0">
                {formatTimecode(currentSec)} / 05:00
              </span>
            </div>

            {/* Animated Scene Content */}
            <div className="relative z-10 px-4 sm:px-8 pb-16 pt-2 h-[calc(100%-44px)] flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeChapter.id}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.28, ease: EASE_SWISS }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <DemoAnimatedScene
                    chapterId={activeChapter.id}
                    chapterProgress={chapterProgress}
                    isPlaying={isPlaying}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Click-to-Play Overlay when paused at 00:00 */}
            {!isPlaying && currentSec === 0 && (
              <button
                type="button"
                onClick={handleTogglePlay}
                className="absolute inset-0 z-20 bg-slate-950/50 hover:bg-slate-950/35 transition-colors flex flex-col items-center justify-center gap-3 group"
              >
                <span className="w-16 h-16 rounded-full bg-cyan-400 group-hover:scale-105 transition-transform text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                </span>
                <span className="text-sm font-bold text-white">
                  Lancer la démo complète (05:00)
                </span>
                <span className="text-xs text-slate-300">
                  Narration française synchronisée + schémas interactifs
                </span>
              </button>
            )}

            {/* Synchronized Subtitles Overlay */}
            {showCaptions && (
              <div className="absolute inset-x-4 sm:inset-x-10 bottom-3 z-20 pointer-events-none flex justify-center">
                <div className="px-4 py-2 rounded-lg bg-slate-950/88 border border-slate-700/70 text-center max-w-2xl shadow-lg">
                  <p className="text-xs sm:text-sm text-slate-100 leading-snug font-medium">
                    {activeCaption}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Timeline Scrubber with Chapter Markers */}
          <div className="px-4 pt-3 pb-1 bg-[#091020] border-t border-slate-800/90 space-y-1.5">
            <div className="relative h-5 flex items-center">
              {/* Background Track */}
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden relative">
                <div
                  className="h-full bg-cyan-400 transition-[width] duration-100"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Chapter Divider Ticks */}
              {DEMO_CHAPTERS.slice(1).map((ch) => (
                <span
                  key={ch.id}
                  aria-hidden="true"
                  style={{ left: `${(ch.startSec / TOTAL_DEMO_DURATION_SEC) * 100}%` }}
                  className="absolute top-1.5 bottom-1.5 w-0.5 bg-slate-950/90 pointer-events-none"
                />
              ))}

              {/* Accessible Range Input */}
              <input
                type="range"
                min={0}
                max={TOTAL_DEMO_DURATION_SEC}
                step={0.5}
                value={currentSec}
                onChange={handleScrub}
                aria-label="Position dans la vidéo démo de 5 minutes"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            {/* Video Transport Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Mettre en pause' : 'Lire la démo'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold transition-colors"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  {isPlaying ? 'Pause' : currentSec >= TOTAL_DEMO_DURATION_SEC ? 'Revoir' : 'Lire'}
                </button>
                <button
                  type="button"
                  onClick={handlePrevChapter}
                  title="Chapitre précédent"
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextChapter}
                  title="Chapitre suivant"
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  title="Recommencer à 00:00"
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono tabular-nums text-slate-300 pl-1">
                  {formatTimecode(currentSec)} / 05:00
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setVoiceEnabled((v) => !v);
                  }}
                  title={voiceEnabled ? 'Couper la voix off' : 'Activer la voix off'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors ${
                    voiceEnabled
                      ? 'bg-slate-800 border-cyan-500/40 text-cyan-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">Voix off</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setShowCaptions((c) => !c);
                  }}
                  title="Afficher ou masquer les sous-titres"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors ${
                    showCaptions
                      ? 'bg-slate-800 border-cyan-500/40 text-cyan-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  <Subtitles className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">CC</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    const nextIdx = (SPEEDS.indexOf(speed) + 1) % SPEEDS.length;
                    setSpeed(SPEEDS[nextIdx]);
                    spokenChapterIdRef.current = null;
                  }}
                  title="Vitesse de lecture"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 font-mono font-semibold text-slate-200 tabular-nums transition-colors"
                >
                  {speed}x
                </button>

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  title="Plein écran"
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: 8-Chapter Playlist & Active Takeaways */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between">
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white">
                Sommaire de la démo (05:00)
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {activeChapter.index} / {DEMO_CHAPTERS.length}
              </span>
            </div>

            <div className="space-y-1.5 max-h-[260px] lg:max-h-[290px] overflow-y-auto pr-1">
              {DEMO_CHAPTERS.map((ch) => {
                const isCurrent = ch.id === activeChapter.id;
                const isPast = currentSec >= ch.startSec + ch.durationSec;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleJumpToChapter(ch)}
                    className={`w-full text-left px-3 py-2 rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                      isCurrent
                        ? 'bg-sky-50 dark:bg-cyan-950/50 border-sky-500 dark:border-cyan-500/60 text-sky-950 dark:text-cyan-100'
                        : 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span
                        className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                          isPast
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : isCurrent
                              ? 'text-sky-700 dark:text-cyan-300'
                              : 'text-slate-400'
                        }`}
                      >
                        {isPast ? '✓' : String(ch.index).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-semibold truncate">{ch.shortLabel}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {formatTimecode(ch.startSec)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chapter Details & Direct Action */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 space-y-3">
            <div>
              <div className="text-[11px] font-mono font-semibold text-sky-700 dark:text-cyan-400">
                {activeChapter.timecodeLabel} · Chapitre {activeChapter.index}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {activeChapter.title}
              </h3>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {activeChapter.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {(onNavigate || onOpenIsland) && (
              <button
                type="button"
                onClick={handleTryChapterFeature}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 text-xs font-bold transition-colors"
              >
                {activeChapter.actionLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface DemoAnimatedSceneProps {
  chapterId: string;
  chapterProgress: number;
  isPlaying: boolean;
}

const DemoAnimatedScene: React.FC<DemoAnimatedSceneProps> = ({
  chapterId,
  chapterProgress,
}) => {
  const diagram = DEMO_VIDEO_ANIMATIONS[chapterId] ?? DEMO_VIDEO_ANIMATIONS.welcome;
  const activeStage = Math.min(4, Math.floor(chapterProgress * 5));

  return (
    <div className="w-full max-w-2xl">
      <ConceptualFlowAnimation
        diagram={diagram}
        activeStage={activeStage}
        compact
        forceDark
      />
    </div>
  );
};

interface DemoVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenIsland: (islandId: number) => void;
}

export const DemoVideoModal: React.FC<DemoVideoModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenIsland,
}) => {
  if (!isOpen) return null;

  return (
    <ModalDialog
      onClose={onClose}
      aria-label="Vidéo démo interactive Cyberland de 5 minutes"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-6xl my-auto">
        <DemoVideoPlayer
          autoPlay
          onNavigate={onNavigate}
          onOpenIsland={onOpenIsland}
          onCloseModal={onClose}
        />
      </div>
    </ModalDialog>
  );
};
