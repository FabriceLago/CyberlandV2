import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EASE_SWISS } from './MotionPrimitives';
import { ConceptualFlowAnimation } from './ConceptualFlowAnimation';
import { COURSE_ANIMATIONS } from '../data/courseAnimationsData';
import { useLanguage } from '../i18n/LanguageContext';
import { playClick, playPacket } from '../utils/sound';

interface IslandAnimationPlayerProps {
  islandId: number;
  defaultSpeechRate?: number;
  ctaLabel?: string;
  onStartGame: () => void;
}

const SPEEDS = [0.8, 1, 1.25] as const;

export const IslandAnimationPlayer: React.FC<IslandAnimationPlayerProps> = ({
  islandId,
  defaultSpeechRate = 1,
  ctaLabel = 'Passer au mini-jeu',
  onStartGame,
}) => {
  const { lang, meta, t, translateDynamic } = useLanguage();
  const diagram = COURSE_ANIMATIONS[islandId] ?? COURSE_ANIMATIONS[1];
  const stages = diagram.stages;

  const [step, setStep] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [loopEnabled, setLoopEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(() =>
    defaultSpeechRate <= 0.85 ? 0.8 : defaultSpeechRate >= 1.15 ? 1.25 : 1
  );

  // Reset cleanly when switching course
  useEffect(() => {
    setStep(0);
    setCycleKey((k) => k + 1);
    setIsPlaying(true);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [islandId]);

  // Smooth choreographed progression mirroring the reference video rhythm:
  // Steps 0..3 advance every ~2.6s (adjusted by speed), Step 4 holds ~4.4s so the learner
  // absorbs the full causal system before looping cleanly back to Step 0.
  useEffect(() => {
    if (!isPlaying) return;
    const baseMs = step === stages.length - 1 ? 4600 : 2800;
    const delayMs = Math.round(baseMs / speed);

    const timer = window.setTimeout(() => {
      if (step < stages.length - 1) {
        playPacket();
        setStep((s) => s + 1);
      } else if (loopEnabled) {
        setStep(0);
        setCycleKey((k) => k + 1);
      } else {
        setIsPlaying(false);
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, step, stages.length, loopEnabled, speed]);

  // Optional voice-over synced to the active stage in the selected learning language
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (!voiceEnabled) return;

    const current = stages[step];
    if (!current) return;
    let cancelled = false;
    const rawSpeech = `${current.title}. ${current.caption}`;

    const speakText = (spoken: string) => {
      if (cancelled) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.lang = meta.speechLang;
      utterance.rate = speed;
      const voices = window.speechSynthesis.getVoices();
      const langPrefix = meta.speechLang.split('-')[0].toLowerCase();
      const matchedVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
      window.speechSynthesis.speak(utterance);
    };

    if (lang === 'fr') {
      speakText(rawSpeech);
    } else {
      void translateDynamic(rawSpeech).then(speakText);
    }

    return () => {
      cancelled = true;
      window.speechSynthesis.cancel();
    };
  }, [voiceEnabled, step, stages, speed, lang, meta.speechLang, translateDynamic]);

  const currentStage = stages[step] ?? stages[0];

  const handleSelectStage = (idx: number) => {
    playClick();
    if (idx < step) {
      setCycleKey((k) => k + 1);
    }
    setStep(idx);
  };

  const handlePrev = () => {
    playClick();
    if (step > 0) {
      setStep((s) => s - 1);
      setCycleKey((k) => k + 1);
    }
  };

  const handleNext = () => {
    playClick();
    if (step < stages.length - 1) {
      setStep((s) => s + 1);
    } else {
      setStep(0);
      setCycleKey((k) => k + 1);
    }
  };

  const handleReplay = () => {
    playClick();
    setStep(0);
    setCycleKey((k) => k + 1);
    setIsPlaying(true);
  };

  const handleCycleSpeed = () => {
    playClick();
    setSpeed((curr) => {
      const idx = SPEEDS.indexOf(curr);
      return SPEEDS[(idx + 1) % SPEEDS.length];
    });
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
      {/* Top Editorial Bar */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono font-semibold text-sky-700 dark:text-cyan-400 tabular-nums">
              {t('anim.stepLabel', { step: step + 1, total: stages.length })}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t('anim.schemaLabel')}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{speed}×</span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 truncate">
            {currentStage.title}
          </h2>
        </div>

        {/* Transport Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playClick();
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-sky-600 hover:bg-sky-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            {isPlaying ? t('anim.pause') : t('anim.play')}
          </button>

          <button
            type="button"
            onClick={handlePrev}
            disabled={step === 0}
            aria-label="Étape précédente"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Étape suivante"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="Rejouer l'animation depuis le début"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCycleSpeed}
            aria-label="Changer la vitesse de lecture"
            className="px-2.5 py-2 text-xs font-mono font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors tabular-nums whitespace-nowrap shrink-0"
          >
            {speed}×
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              setLoopEnabled((v) => !v);
            }}
            aria-label={loopEnabled ? 'Désactiver la lecture en boucle' : 'Activer la lecture en boucle'}
            className={`p-2 rounded-lg border transition-colors ${
              loopEnabled
                ? 'border-sky-400 dark:border-cyan-500/60 bg-sky-50 dark:bg-cyan-950/40 text-sky-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              setVoiceEnabled((v) => !v);
            }}
            aria-label={voiceEnabled ? 'Couper la voix off' : 'Activer la voix off française'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              voiceEnabled
                ? 'border-sky-400 dark:border-cyan-500/60 bg-sky-50 dark:bg-cyan-950/40 text-sky-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {voiceEnabled ? t('anim.voiceOn') : t('anim.voiceOff')}
          </button>
        </div>
      </div>

      {/* Main Progressive Diagram Canvas */}
      <div className="p-4 sm:p-6 bg-slate-50/70 dark:bg-slate-950/50 space-y-5">
        <ConceptualFlowAnimation
          diagram={diagram}
          activeStage={step}
          cycleKey={cycleKey}
          onSelectStage={handleSelectStage}
        />

        {/* Interactive 5-Stage Storyboard Selector */}
        <div
          role="tablist"
          aria-label="Étapes du schéma animé"
          className="grid grid-cols-2 sm:grid-cols-5 gap-2"
        >
          {stages.map((st, idx) => {
            const isCurrent = idx === step;
            const isRevealed = idx <= step;
            return (
              <button
                key={st.title}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => handleSelectStage(idx)}
                className={`text-left px-3 py-2.5 rounded-xl border transition-colors ${
                  isCurrent
                    ? 'bg-white dark:bg-slate-900 border-sky-500 dark:border-cyan-400 text-slate-900 dark:text-slate-100 shadow-sm'
                    : isRevealed
                      ? 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      : 'bg-slate-100/70 dark:bg-slate-900/30 border-slate-200/70 dark:border-slate-800/70 text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-mono font-semibold tabular-nums">
                  <span className={isCurrent ? 'text-sky-700 dark:text-cyan-400' : ''}>
                    0{idx + 1}
                  </span>
                  <span className="h-1 flex-1 mx-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <span
                      className={`block h-full transition-all duration-300 ${
                        isRevealed ? 'w-full bg-sky-600 dark:bg-cyan-400' : 'w-0'
                      }`}
                    />
                  </span>
                </div>
                <div className="text-xs font-semibold truncate mt-1">
                  {st.title.replace(/^\d+\.\s*/, '')}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Pedagogical Caption & Primary Next Step */}
      <div className="px-5 sm:px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${islandId}-${step}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE_SWISS }}
            className="space-y-1 max-w-3xl"
          >
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              {currentStage.caption}
            </p>
            <p className="text-xs text-sky-800 dark:text-cyan-300 font-medium">
              À retenir : {currentStage.conceptNote}
            </p>
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          onClick={() => {
            playClick();
            onStartGame();
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
        >
          {ctaLabel}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
