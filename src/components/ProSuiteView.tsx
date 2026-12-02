import React, { useEffect, useState } from 'react';
import {
  Award,
  Calendar,
  FileText,
  Flag,
  Layers,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { CtfArenaPanel } from './pro/CtfArenaPanel';
import { WarRoomPanel } from './pro/WarRoomPanel';
import { ArchitectureStudioPanel } from './pro/ArchitectureStudioPanel';
import { IncidentReportGeneratorPanel } from './pro/IncidentReportGeneratorPanel';
import { CertificationRadarPanel } from './pro/CertificationRadarPanel';
import { InstructorCohortPanel } from './pro/InstructorCohortPanel';
import { WeeklyLeaguesPanel } from './pro/WeeklyLeaguesPanel';
import { playClick } from '../utils/sound';

export type ProSuiteTab =
  | 'ctf'
  | 'warroom'
  | 'architecture'
  | 'reports'
  | 'certifications'
  | 'cohort'
  | 'leagues';

interface ProSuiteViewProps {
  initialTab?: ProSuiteTab;
  learnerName: string;
  completedIslands: number[];
  completedMissionIds: string[];
  completedImmersionDays: number[];
  capturedFlagIds: string[];
  bestExamScore: number | null;
  bestSocSurvivalScore: number;
  totalXp: number;
  dailyStreak: number;
  onCaptureFlag: (flagId: string, xp: number) => void;
  onCompleteWarRoom: (score: number, xpEarned: number, contained: boolean) => void;
  onAwardXp: (xp: number) => void;
  onOpenIsland: (islandId: number) => void;
}

const SUITE_TABS: { id: ProSuiteTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'ctf', label: 'Arène CTF', icon: Flag },
  { id: 'warroom', label: 'Salle de Crise', icon: ShieldAlert },
  { id: 'architecture', label: 'Studio Réseau', icon: Layers },
  { id: 'reports', label: 'Rapports SOC', icon: FileText },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'cohort', label: 'Espace Formateur', icon: Users },
  { id: 'leagues', label: 'Défi Hebdo & Ligues', icon: Calendar },
];

export const ProSuiteView: React.FC<ProSuiteViewProps> = ({
  initialTab = 'ctf',
  learnerName,
  completedIslands,
  completedMissionIds,
  completedImmersionDays,
  capturedFlagIds,
  bestExamScore,
  bestSocSurvivalScore,
  totalXp,
  dailyStreak,
  onCaptureFlag,
  onCompleteWarRoom,
  onAwardXp,
  onOpenIsland,
}) => {
  const [activeTab, setActiveTab] = useState<ProSuiteTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-8">
      {/* Top Section Header */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-[#0369A1] dark:text-sky-400 font-semibold">
            Centre Opérationnel Pro · 7 modules d’entraînement avancé
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            Arène Pro &amp; Outils Métier
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl">
            Entraînez-vous sur des chaînes d’attaque CTF, gérez une crise SOC en temps réel, concevez des architectures Zero Trust, préparez vos certifications et générez des livrables professionnels.
          </p>
        </div>

        {/* Clean Segmented Tab Bar */}
        <div
          role="tablist"
          aria-label="Modules de l'Arène Pro"
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08]"
        >
          {SUITE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playClick();
                  setActiveTab(tab.id);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#0F1626] text-[#0369A1] dark:text-sky-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Panel */}
      <div>
        {activeTab === 'ctf' && (
          <CtfArenaPanel
            capturedFlagIds={capturedFlagIds}
            onCaptureFlag={onCaptureFlag}
            onOpenIsland={onOpenIsland}
          />
        )}

        {activeTab === 'warroom' && (
          <WarRoomPanel
            bestScore={bestSocSurvivalScore}
            onCompleteSession={onCompleteWarRoom}
          />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureStudioPanel onAwardXp={onAwardXp} />
        )}

        {activeTab === 'reports' && (
          <IncidentReportGeneratorPanel
            learnerName={learnerName}
            completedMissionIds={completedMissionIds}
            capturedFlagIds={capturedFlagIds}
            completedImmersionDays={completedImmersionDays}
          />
        )}

        {activeTab === 'certifications' && (
          <CertificationRadarPanel
            completedIslands={completedIslands}
            bestExamScore={bestExamScore}
            onOpenIsland={onOpenIsland}
            onAwardXp={onAwardXp}
          />
        )}

        {activeTab === 'cohort' && (
          <InstructorCohortPanel
            currentLearnerName={learnerName}
            currentCompletedIslands={completedIslands}
            currentTotalXp={totalXp}
            currentBestExamScore={bestExamScore}
          />
        )}

        {activeTab === 'leagues' && (
          <WeeklyLeaguesPanel
            totalXp={totalXp}
            dailyStreak={dailyStreak}
            ctfFlagsCount={capturedFlagIds.length}
            onAwardXp={onAwardXp}
            onOpenIsland={onOpenIsland}
          />
        )}
      </div>
    </div>
  );
};
