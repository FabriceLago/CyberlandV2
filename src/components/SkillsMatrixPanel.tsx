import React, { useMemo } from 'react';
import { ArrowRight, Crosshair, Layers, ShieldCheck } from 'lucide-react';
import { getShortCourseName, ISLANDS } from '../data/courseData';
import { playClick } from '../utils/sound';

interface SkillsMatrixPanelProps {
  completedIslands: number[];
  completedTasksByIsland: Record<number, string[]>;
  completedMissionIds: string[];
  ctfCapturedFlagIds: string[];
  onOpenIsland: (islandId: number) => void;
}

interface SkillDomainSpec {
  id: string;
  name: string;
  roleAlignment: string;
  islandIds: number[];
}

interface MitreTacticSpec {
  tacticId: string;
  name: string;
  frenchLabel: string;
  techniques: string;
  islandIds: number[];
}

const SKILL_DOMAINS: SkillDomainSpec[] = [
  {
    id: 'network',
    name: 'Réseau & Protocoles',
    roleAlignment: 'Ingénieur Réseau · CCNA',
    islandIds: [1, 2, 3, 7, 8, 18, 20, 21, 28],
  },
  {
    id: 'systems',
    name: 'Systèmes Linux, Windows & AD',
    roleAlignment: 'Admin Systèmes · SysAdmin',
    islandIds: [15, 19, 29, 30, 31, 39],
  },
  {
    id: 'siem-soc',
    name: 'SIEM, Detection Engineering & SOC',
    roleAlignment: 'Analyste SOC L1/L2 · SC-200',
    islandIds: [13, 14, 16, 24, 32, 33, 44],
  },
  {
    id: 'edr-dfir',
    name: 'EDR, Hunting & Forensics (DFIR)',
    roleAlignment: 'Incident Responder · BTL1',
    islandIds: [25, 34, 38, 40],
  },
  {
    id: 'cloud-k8s',
    name: 'Cloud, Conteneurs & DevSecOps',
    roleAlignment: 'Cloud & Kubernetes · CKA/CKS',
    islandIds: [4, 5, 6, 9, 12, 17, 26, 41],
  },
  {
    id: 'appsec-ai',
    name: 'AppSec, Pentest Web & Sécurité IA',
    roleAlignment: 'Pentester · AppSec OWASP',
    islandIds: [22, 36, 37],
  },
  {
    id: 'iam-crypto',
    name: 'Identité (Entra ID), Crypto & Email',
    roleAlignment: 'Architecte Zero Trust',
    islandIds: [10, 11, 23, 27, 35],
  },
  {
    id: 'grc-ot',
    name: 'Gouvernance NIS 2 & Industrie OT',
    roleAlignment: 'RSSI · GRC & SCADA',
    islandIds: [42, 43],
  },
];

const MITRE_TACTICS: MitreTacticSpec[] = [
  {
    tacticId: 'TA0001',
    name: 'Initial Access',
    frenchLabel: 'Accès Initial',
    techniques: 'T1566 Phishing · T1190 Exploit Public App · T1078 Valid Accounts',
    islandIds: [10, 23, 32, 35, 36],
  },
  {
    tacticId: 'TA0002',
    name: 'Execution',
    frenchLabel: 'Exécution',
    techniques: 'T1059.001 PowerShell · LOLBins · Prompt Injection',
    islandIds: [32, 34, 37, 44],
  },
  {
    tacticId: 'TA0003',
    name: 'Persistence',
    frenchLabel: 'Persistance',
    techniques: 'T1505.003 Web Shell · FIM syscheck · Scheduled Tasks',
    islandIds: [25, 29, 34, 44],
  },
  {
    tacticId: 'TA0004',
    name: 'Privilege Escalation',
    frenchLabel: 'Élévation Privilèges',
    techniques: 'T1548 sudoers · ACL AD WriteDacl · Container Root Escape',
    islandIds: [17, 29, 31, 38, 44],
  },
  {
    tacticId: 'TA0005',
    name: 'Defense Evasion',
    frenchLabel: 'Évasion de Défense',
    techniques: 'Obfuscation -enc · Désactivation logs · Bypass WAF',
    islandIds: [24, 33, 34, 36],
  },
  {
    tacticId: 'TA0006',
    name: 'Credential Access',
    frenchLabel: 'Accès Identifiants',
    techniques: 'T1110 Password Spray/Brute Force · Kerberoasting · LSASS · AiTM',
    islandIds: [11, 31, 32, 35, 38, 44],
  },
  {
    tacticId: 'TA0007',
    name: 'Discovery',
    frenchLabel: 'Découverte',
    techniques: 'Scan Nmap · BloodHound AD · Capture PCAP',
    islandIds: [13, 31, 38],
  },
  {
    tacticId: 'TA0008',
    name: 'Lateral Movement',
    frenchLabel: 'Mouvement Latéral',
    techniques: 'SMB/RDP · Pass-the-Hash · Pod-to-DB NetworkPolicy',
    islandIds: [17, 18, 20, 31, 38, 43],
  },
  {
    tacticId: 'TA0011',
    name: 'Command & Control',
    frenchLabel: 'Commande & Contrôle',
    techniques: 'Beacon HTTPS C2 · DNS Tunneling · Suricata EVE · DeviceNetworkEvents',
    islandIds: [13, 24, 32, 33, 44],
  },
  {
    tacticId: 'TA0040',
    name: 'Impact',
    frenchLabel: 'Impact & Résilience',
    techniques: 'Ransomware · DDoS · Backups Immuables 3-2-1-1-0 · PRA & NIS 2',
    islandIds: [5, 19, 40, 42, 43],
  },
];

export const SkillsMatrixPanel: React.FC<SkillsMatrixPanelProps> = ({
  completedIslands,
  completedTasksByIsland,
  completedMissionIds,
  ctfCapturedFlagIds,
  onOpenIsland,
}) => {
  const completedSet = useMemo(() => new Set(completedIslands), [completedIslands]);

  const totalTasksCompleted = useMemo(
    () =>
      Object.values(completedTasksByIsland).reduce((sum, list) => sum + list.length, 0),
    [completedTasksByIsland]
  );

  const domainMetrics = useMemo(() => {
    return SKILL_DOMAINS.map((domain) => {
      const doneCount = domain.islandIds.filter((id) => completedSet.has(id)).length;
      const inProgressCount = domain.islandIds.filter(
        (id) => !completedSet.has(id) && (completedTasksByIsland[id]?.length ?? 0) > 0
      ).length;
      // Give partial credit (30%) for in-progress rooms with tasks solved
      const weighted = doneCount + inProgressCount * 0.35;
      const pct = Math.min(100, Math.round((weighted / domain.islandIds.length) * 100));
      const nextIslandId =
        domain.islandIds.find((id) => !completedSet.has(id)) ?? domain.islandIds[0];
      return { ...domain, doneCount, inProgressCount, pct, nextIslandId };
    });
  }, [completedSet, completedTasksByIsland]);

  const mitreMetrics = useMemo(() => {
    return MITRE_TACTICS.map((tactic) => {
      const covered = tactic.islandIds.filter(
        (id) => completedSet.has(id) || (completedTasksByIsland[id]?.length ?? 0) > 0
      ).length;
      const pct = Math.round((covered / tactic.islandIds.length) * 100);
      const nextIslandId =
        tactic.islandIds.find((id) => !completedSet.has(id)) ?? tactic.islandIds[0];
      return { ...tactic, covered, pct, nextIslandId };
    });
  }, [completedSet, completedTasksByIsland]);

  const globalMasteryPct = Math.round(
    (completedIslands.length / Math.max(1, ISLANDS.length)) * 100
  );

  const mitreCoveredCount = mitreMetrics.filter((m) => m.pct > 0).length;

  return (
    <div className="space-y-8">
      {/* Executive summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] p-4">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Maîtrise Globale
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {globalMasteryPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {completedIslands.length} / {ISLANDS.length} cours validés
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] p-4">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Couverture MITRE ATT&amp;CK
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-action-deep dark:text-action tabular-nums">
            {mitreCoveredCount} / {MITRE_TACTICS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            tactiques Enterprise pratiquées
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] p-4">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Tâches &amp; Flags Rooms
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-700 dark:text-reward tabular-nums">
            {totalTasksCompleted + ctfCapturedFlagIds.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {totalTasksCompleted} tâches cours · {ctfCapturedFlagIds.length} flags CTF
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] p-4">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Missions SOC Terrain
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {completedMissionIds.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            investigations complètes validées
          </p>
        </div>
      </div>

      {/* Section 1: 8 Technical Competency Domains */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-action-deep dark:text-action">
              Skills Matrix · 8 domaines opérationnels
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-action-deep dark:text-action" />
              Matrice de Compétences par Métier
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {domainMetrics.map((dom) => (
            <div
              key={dom.id}
              className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {dom.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {dom.roleAlignment} · {dom.doneCount}/{dom.islandIds.length} cours
                      {dom.inProgressCount > 0 ? ` · ${dom.inProgressCount} en cours` : ''}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-bold text-action-deep dark:text-action tabular-nums shrink-0">
                    {dom.pct}%
                  </span>
                </div>

                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      dom.pct >= 80
                        ? 'bg-amber-400 dark:bg-reward'
                        : dom.pct >= 35
                          ? 'bg-action-deep dark:bg-action'
                          : 'bg-slate-400 dark:bg-slate-600'
                    }`}
                    style={{ width: `${Math.max(dom.pct, 2)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Prochaine étape :{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {getShortCourseName(dom.nextIslandId)}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onOpenIsland(dom.nextIslandId);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-action-deep dark:text-action hover:underline whitespace-nowrap shrink-0"
                >
                  Pratiquer
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: MITRE ATT&CK Enterprise Heatmap */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-action-deep dark:text-action">
              Cartographie Défensive · MITRE ATT&amp;CK Enterprise
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Crosshair className="w-5 h-5 text-action-deep dark:text-action" />
              Carte Thermique des 10 Tactiques ATT&amp;CK
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-200 dark:bg-slate-800 inline-block" />
              0%
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-teal-500/40 inline-block" />
              En cours
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 dark:bg-reward inline-block" />
              Maîtrisé (≥75%)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {mitreMetrics.map((tactic) => {
            const heatBorder =
              tactic.pct >= 75
                ? 'border-amber-500/60 bg-amber-400/[0.08] dark:border-reward/50 dark:bg-reward/[0.08]'
                : tactic.pct > 0
                  ? 'border-teal-500/40 bg-teal-500/[0.05] dark:bg-teal-500/[0.08]'
                  : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424]';

            return (
              <button
                key={tactic.tacticId}
                type="button"
                onClick={() => {
                  playClick();
                  onOpenIsland(tactic.nextIslandId);
                }}
                className={`text-left rounded-xl border p-4 transition-colors hover:border-action-deep dark:hover:border-teal-400 flex flex-col justify-between gap-3 ${heatBorder}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <span className="font-bold text-action-deep dark:text-action">
                      {tactic.tacticId}
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {tactic.pct}%
                    </span>
                  </div>
                  <p className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {tactic.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {tactic.frenchLabel}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200/60 dark:border-white/[0.06]">
                  <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 line-clamp-2">
                    {tactic.techniques}
                  </p>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    <span className="tabular-nums">
                      {tactic.covered}/{tactic.islandIds.length} modules
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-action-deep dark:text-action">
                      {tactic.pct >= 75 ? (
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-reward" />
                      ) : (
                        <>
                          Ouvrir <ArrowRight className="w-3 h-3" />
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
