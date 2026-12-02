import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ConceptualFlowAnimation } from '../ConceptualFlowAnimation';
import { EASE_SWISS } from '../MotionPrimitives';
import {
  getLabWalkthroughGuide,
  LabWalkthroughId,
} from '../../data/labWalkthroughAnimationsData';
import { useLanguage } from '../../i18n/LanguageContext';
import { playClick, playPacket } from '../../utils/sound';

interface LabAnimationGuideProps {
  labId: LabWalkthroughId;
  defaultExpanded?: boolean;
}

const SPEEDS = [0.8, 1, 1.25] as const;

export const LabAnimationGuide: React.FC<LabAnimationGuideProps> = ({
  labId,
  defaultExpanded = true,
}) => {
  const { lang, meta, translateDynamic } = useLanguage();
  const guide = getLabWalkthroughGuide(labId);
  const stages = guide.diagram.stages;

  const [expanded, setExpanded] = useState(defaultExpanded);
  const [step, setStep] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [loopEnabled, setLoopEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [copiedExample, setCopiedExample] = useState(false);

  // Reset cleanly when switching lab
  useEffect(() => {
    setStep(0);
    setCycleKey((k) => k + 1);
    setIsPlaying(true);
    setCopiedExample(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [labId]);

  // Progressive 5-stage playback while expanded & playing
  useEffect(() => {
    if (!expanded || !isPlaying) return;
    const baseMs = step === stages.length - 1 ? 4600 : 2900;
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
  }, [expanded, isPlaying, step, stages.length, loopEnabled, speed]);

  // Optional localized voice-over synced to active stage
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (!voiceEnabled || !expanded) return;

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
  }, [voiceEnabled, expanded, step, stages, speed, lang, meta.speechLang, translateDynamic]);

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

  const handleCopyExample = async () => {
    playClick();
    try {
      await navigator.clipboard.writeText(guide.exampleAction);
      setCopiedExample(true);
      window.setTimeout(() => setCopiedExample(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <section
      aria-label={`Exemple animé : comment résoudre ${guide.labTitle}`}
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm"
    >
      {/* Always-visible editorial header strip */}
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono font-semibold text-action-deep dark:text-action">
              Exemple animé · Comment faire &amp; résoudre
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Étape {step + 1}/{stages.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{guide.labTitle}</span>
          </div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
            {guide.objective}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {expanded && (
            <>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setIsPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-action-deep hover:bg-teal-800 dark:bg-action dark:hover:bg-teal-200 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isPlaying ? 'Pause' : 'Lecture'}</span>
              </button>

              <button
                type="button"
                onClick={handlePrev}
                disabled={step === 0}
                aria-label="Étape précédente"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Étape suivante"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleReplay}
                aria-label="Rejouer la démonstration"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleCycleSpeed}
                aria-label="Changer la vitesse"
                className="px-2 py-1.5 text-xs font-mono font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap shrink-0"
              >
                {speed}×
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setLoopEnabled((v) => !v);
                }}
                aria-label={loopEnabled ? 'Désactiver la boucle' : 'Activer la boucle'}
                className={`p-1.5 rounded-lg border transition-colors ${
                  loopEnabled
                    ? 'border-teal-400 dark:border-teal-500/60 bg-teal-50 dark:bg-teal-950/40 text-action-deep dark:text-teal-300'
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
                aria-label={voiceEnabled ? 'Couper la voix off' : 'Activer la voix off'}
                className={`p-1.5 rounded-lg border transition-colors ${
                  voiceEnabled
                    ? 'border-teal-400 dark:border-teal-500/60 bg-teal-50 dark:bg-teal-950/40 text-action-deep dark:text-teal-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
            </>
          )}

          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => {
              playClick();
              setExpanded((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                <span>Réduire</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                <span>Voir l’animation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Two-Zone Interactive Walkthrough Stage */}
      {expanded && (
        <div className="p-4 sm:p-5 bg-slate-50/70 dark:bg-slate-950/50 space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
            {/* Left Zone (7 cols): Animated Progressive Conceptual Diagram */}
            <div className="xl:col-span-7 flex flex-col justify-center">
              <ConceptualFlowAnimation
                diagram={guide.diagram}
                activeStage={step}
                cycleKey={cycleKey}
                compact
                onSelectStage={handleSelectStage}
              />
            </div>

            {/* Right Zone (5 cols): Active Step Guidance + Concrete Worked Example */}
            <div className="xl:col-span-5 flex flex-col justify-between gap-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${labId}-${step}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: EASE_SWISS }}
                  className="space-y-2"
                >
                  <div className="text-xs font-mono font-semibold text-action-deep dark:text-action tabular-nums">
                    Pas à pas · 0{step + 1} / 0{stages.length}
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    {currentStage.title}
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentStage.caption}
                  </p>
                  <p className="text-xs text-teal-800 dark:text-teal-300 font-medium">
                    Point clé : {currentStage.conceptNote}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Concrete Worked Example (How to do & expected winning outcome) */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                      <Terminal className="w-3.5 h-3.5 text-action-deep dark:text-action shrink-0" />
                      <span>Exemple concret à reproduire</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyExample()}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-400 whitespace-nowrap shrink-0"
                    >
                      <Copy className="w-3 h-3 shrink-0" />
                      <span>{copiedExample ? 'Copié' : 'Copier'}</span>
                    </button>
                  </div>
                  <div className="rounded-lg bg-slate-950 text-teal-200 px-3 py-2 font-mono text-[11.5px] leading-relaxed break-words">
                    {guide.exampleAction}
                  </div>
                </div>

                <div className="flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    <strong className="font-semibold">Résultat attendu :</strong> {guide.expectedOutcome}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 5-Step Storyboard Bar */}
          <div
            role="tablist"
            aria-label="Étapes de résolution du laboratoire"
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
                  className={`text-left px-3 py-2 rounded-xl border transition-colors ${
                    isCurrent
                      ? 'bg-white dark:bg-slate-900 border-teal-500 dark:border-teal-400 text-slate-900 dark:text-slate-100 shadow-sm'
                      : isRevealed
                        ? 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                        : 'bg-slate-100/70 dark:bg-slate-900/30 border-slate-200/70 dark:border-slate-800/70 text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] font-mono font-semibold tabular-nums">
                    <span className={isCurrent ? 'text-action-deep dark:text-action' : ''}>
                      0{idx + 1}
                    </span>
                    <span className="h-1 flex-1 mx-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <span
                        className={`block h-full transition-all duration-300 ${
                          isRevealed ? 'w-full bg-action-deep dark:bg-action' : 'w-0'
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
      )}
    </section>
  );
};
