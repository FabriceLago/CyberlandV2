import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Binary,
  BookOpen,
  Brain,
  Bug,
  Check,
  Cloud,
  CloudCog,
  CloudOff,
  Code2,
  Container,
  Cpu,
  Crosshair,
  Database,
  Factory,
  FileKey2,
  FileSearch,
  Flag,
  Flame,
  FolderTree,
  Gauge,
  GitBranch,
  Globe,
  Globe2,
  HardDrive,
  KeyRound,
  Lock,
  MailCheck,
  MailWarning,
  MonitorCheck,
  Network,
  Radar,
  Repeat2,
  Router,
  Scale,
  ScanSearch,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Terminal,
  TerminalSquare,
  Timer,
  Trophy,
  WifiOff,
} from 'lucide-react';
import { PacketSimulatorView } from './PacketSimulatorView';
import { CloudArchitectLab } from './labs/CloudArchitectLab';
import { IpSubnetLab } from './labs/IpSubnetLab';
import { AntiDdosGame } from './labs/AntiDdosGame';
import { NetworkTerminalLab } from './labs/NetworkTerminalLab';
import { BandwidthCalculatorLab } from './labs/BandwidthCalculatorLab';
import { DynamicRoutingLab } from './labs/DynamicRoutingLab';
import { DhcpNatLab } from './labs/DhcpNatLab';
import { HttpApiInspectorLab } from './labs/HttpApiInspectorLab';
import { PasswordEntropyLab } from './labs/PasswordEntropyLab';
import { WiresharkTcpdumpLab } from './labs/WiresharkTcpdumpLab';
import { AzureMonitorLab } from './labs/AzureMonitorLab';
import { CrisisResponseLab } from './labs/CrisisResponseLab';
import { NetworkArchitectSandboxLab } from './labs/NetworkArchitectSandboxLab';
import { SqlInjectionLab } from './labs/SqlInjectionLab';
import { LiveAttackLab } from './labs/LiveAttackLab';
import { SpeedrunCompletionResult, SpeedrunModeLab } from './labs/SpeedrunModeLab';
import { NmapAuditLab } from './labs/NmapAuditLab';
import { LinuxAdminLab } from './labs/LinuxAdminLab';
import { BackupPraLab } from './labs/BackupPraLab';
import { CtfGuidedLab } from './labs/CtfGuidedLab';
import { JwtTlsAuditorLab } from './labs/JwtTlsAuditorLab';
import { DockerHardeningLab } from './labs/DockerHardeningLab';
import { SocSurvivalLab } from './labs/SocSurvivalLab';
import { VpnConfigLiveLab } from './labs/VpnConfigLiveLab';
import { ServerConfigLiveLab } from './labs/ServerConfigLiveLab';
import { ExpertAdvancedLiveLab } from './labs/ExpertAdvancedLiveLab';
import { InteractiveTopologyLab } from './labs/InteractiveTopologyLab';
import { ServerDbAuthLab } from './labs/ServerDbAuthLab';
import { SocLiveMonitoringLab } from './labs/SocLiveMonitoringLab';
import { NetworkSnifferLab } from './labs/NetworkSnifferLab';
import { RealTestEnvironmentLab } from './labs/RealTestEnvironmentLab';
import { FullIncidentChainLab } from './labs/FullIncidentChainLab';
import { CiscoIosRouterSim } from './labs/CiscoIosRouterSim';
import { FirewallRuleEngineSim } from './labs/FirewallRuleEngineSim';
import { TlsPkiHandshakeSim } from './labs/TlsPkiHandshakeSim';
import { K8sClusterSim } from './labs/K8sClusterSim';
import { WazuhSiemXdrSim } from './labs/WazuhSiemXdrSim';
import { SentinelDefenderXdrSim } from './labs/SentinelDefenderXdrSim';
import { SocAlertQueueSim } from './labs/SocAlertQueueSim';
import { ActiveDirectoryBloodHoundSim } from './labs/ActiveDirectoryBloodHoundSim';
import { PcapWiresharkSim } from './labs/PcapWiresharkSim';
import { ExternalSimulatorsHub } from './labs/ExternalSimulatorsHub';
import { LabAnimationGuide } from './labs/LabAnimationGuide';
import type { LabWalkthroughId } from '../data/labWalkthroughAnimationsData';
import { AdvancedLabId } from '../data/advancedCoursesData';
import { NEXT_GEN_LAB_IDS } from '../data/nextGenCoursesData';
import { CyberAttackId } from '../data/cyberAttackSimulations';
import { EASE_SWISS } from './MotionPrimitives';
import { ISLAND } from './ArchipelagoMap';
import { useLanguage } from '../i18n/LanguageContext';
import { playClick } from '../utils/sound';

export type LabCategory = 'simulators' | 'monitoring' | 'speedrun' | 'attacks' | 'tools';

interface LabsHubViewProps {
  initialTarget: { category?: LabCategory; lab?: LabTab };
  onWinDdosXp: () => void;
  onCompleteTerminalMissions?: () => void;
  onContainCrisis?: () => void;
  onMasterSqli?: () => void;
  onNeutralizeCyberAttack?: (attackId: CyberAttackId) => void;
  onCompleteTopology?: () => void;
  onAwardLabXp?: (xp: number) => void;
  onCaptureCtfFlag?: (flagId: string, xp: number) => void;
  bestSocSurvivalScore?: number;
  onFinishSocSurvival?: (score: number, xpEarned: number) => void;
  bestSpeedrunByCircuit?: Record<string, number>;
  xpBoostMultiplier?: number;
  xpBoostRemainingSec?: number;
  onCompleteSpeedrun?: (result: SpeedrunCompletionResult) => void;
  onOpenCheatsheet?: () => void;
}

export type LabTab =
  | CyberAttackId
  | 'ddos'
  | 'sqli'
  | 'crisis'
  | 'sandbox'
  | 'packet'
  | 'wireshark'
  | 'azure'
  | 'terminal'
  | 'dhcp'
  | 'http'
  | 'password'
  | 'bandwidth'
  | 'routing'
  | 'architect'
  | 'ip'
  | 'nmap'
  | 'linux'
  | 'backup'
  | 'ctf'
  | 'survival'
  | 'jwttls'
  | 'dockersec'
  | 'vpnconfig'
  | 'serverconfig'
  | 'topology'
  | 'sniffer'
  | 'authz'
  | 'realtestbed'
  | 'incidentchain'
  | 'ciscoios'
  | 'firewallsim'
  | 'tlshandshake'
  | 'k8scluster'
  | 'wazuhsim'
  | 'sentinelxdr'
  | 'socqueue'
  | 'adbloodhound'
  | 'pcapanalyzer'
  | 'extsims'
  | AdvancedLabId;

const ADVANCED_LAB_IDS: AdvancedLabId[] = [
  'emailsec',
  'sigmayara',
  'dfir',
  'iac',
  'iamcloud',
  'bgprouting',
  'linuxadmin',
  'winserver',
  'admastery',
  'sentinel',
  'suricata',
  'wazuh',
  ...NEXT_GEN_LAB_IDS,
];

function isAdvancedLabId(id: LabEntryId): id is AdvancedLabId {
  return (ADVANCED_LAB_IDS as string[]).includes(id);
}

const CYBER_ATTACK_IDS: CyberAttackId[] = [
  'xss',
  'mitm',
  'ransomware',
  'bruteforce',
  'phishing',
  'dns',
  'ssrf',
  'csrf',
];

function isCyberAttackId(id: LabEntryId): id is CyberAttackId {
  return (CYBER_ATTACK_IDS as string[]).includes(id);
}

type LabEntryId = LabTab | 'monitoring' | 'speedrun';
type LabTheme = 'soc' | 'attacks' | 'network' | 'systems' | 'cloud' | 'challenges';
type LabIcon = React.ComponentType<{ className?: string }>;

const THEMES: { id: LabTheme; icon: LabIcon }[] = [
  { id: 'soc', icon: Radar },
  { id: 'attacks', icon: Bug },
  { id: 'network', icon: Network },
  { id: 'systems', icon: Server },
  { id: 'cloud', icon: Cloud },
  { id: 'challenges', icon: Trophy },
];

const LABS: { id: LabEntryId; theme: LabTheme; label: string; icon: LabIcon }[] = [
  { id: 'sentinelxdr', theme: 'soc', label: 'Microsoft Sentinel, Defender XDR & KQL', icon: ShieldCheck },
  { id: 'wazuhsim', theme: 'soc', label: 'Wazuh SIEM & XDR', icon: Radar },
  { id: 'socqueue', theme: 'soc', label: 'File d’alertes SOC (LetsDefend)', icon: Siren },
  { id: 'monitoring', theme: 'soc', label: 'SOC Live Monitoring', icon: Radar },
  { id: 'pcapanalyzer', theme: 'soc', label: 'Inspecteur PCAP / Wireshark', icon: Network },
  { id: 'incidentchain', theme: 'soc', label: 'Incident Complet A → Z (SOC)', icon: Siren },
  { id: 'sniffer', theme: 'soc', label: 'Network Sniffer (Mini-Wireshark)', icon: Radar },
  { id: 'suricata', theme: 'soc', label: 'Suricata Live (IDS/IPS & EVE JSON)', icon: Radar },
  { id: 'edrsysmon', theme: 'soc', label: 'P1 · EDR & Sysmon Endpoint', icon: ShieldCheck },
  { id: 'sigmayara', theme: 'soc', label: 'Sigma, YARA & Hunting', icon: Crosshair },
  { id: 'dfir', theme: 'soc', label: 'Forensics & DFIR', icon: FileSearch },
  { id: 'wireshark', theme: 'soc', label: 'Wireshark & tcpdump', icon: Radar },
  { id: 'azure', theme: 'soc', label: 'Azure Monitor', icon: MonitorCheck },
  { id: 'observability', theme: 'soc', label: 'P2 · Prometheus, Grafana & Loki', icon: Activity },
  { id: 'nis2grc', theme: 'soc', label: 'P3 · NIS 2, ISO 27001 & EBIOS RM', icon: Scale },
  { id: 'xss', theme: 'attacks', label: 'XSS & Cookie', icon: Bug },
  { id: 'mitm', theme: 'attacks', label: 'MitM / ARP', icon: WifiOff },
  { id: 'ransomware', theme: 'attacks', label: 'Ransomware', icon: Lock },
  { id: 'bruteforce', theme: 'attacks', label: 'Force Brute', icon: KeyRound },
  { id: 'phishing', theme: 'attacks', label: 'Phishing / AiTM', icon: MailWarning },
  { id: 'dns', theme: 'attacks', label: 'DNS Spoofing', icon: Globe },
  { id: 'ssrf', theme: 'attacks', label: 'SSRF Cloud', icon: CloudOff },
  { id: 'csrf', theme: 'attacks', label: 'Attaque CSRF', icon: Repeat2 },
  { id: 'ddos', theme: 'attacks', label: 'DDoS (Live)', icon: ShieldAlert },
  { id: 'sqli', theme: 'attacks', label: 'Injection SQL', icon: Database },
  { id: 'pentestweb', theme: 'attacks', label: 'P1 · Pentest Web OWASP Top 10', icon: Bug },
  { id: 'adpentest', theme: 'attacks', label: 'P2 · Pentest AD & Purple Team', icon: FolderTree },
  { id: 'adbloodhound', theme: 'attacks', label: 'Active Directory & BloodHound', icon: FolderTree },
  { id: 'nmap', theme: 'attacks', label: 'Nmap & Audit Ports', icon: ScanSearch },
  { id: 'aisec', theme: 'attacks', label: 'P1 · Sécurité IA & LLM (RAG)', icon: Brain },
  { id: 'password', theme: 'attacks', label: 'Mots de passe', icon: KeyRound },
  { id: 'ciscoios', theme: 'network', label: 'Switch & Routeur Cisco IOS', icon: Router },
  { id: 'firewallsim', theme: 'network', label: 'Pare-feu Stateful & ACL', icon: ShieldCheck },
  { id: 'tlshandshake', theme: 'network', label: 'Handshake TLS 1.3 & PKI', icon: Lock },
  { id: 'topology', theme: 'network', label: 'Topologie Interactive (Routeurs · Pare-feu · Paquets)', icon: Network },
  { id: 'vpnconfig', theme: 'network', label: 'VPN Live (Création & Config)', icon: Lock },
  { id: 'bgprouting', theme: 'network', label: 'OSPF, BGP, RPKI & SD-WAN', icon: Globe2 },
  { id: 'sandbox', theme: 'network', label: 'Bac à sable Réseau', icon: Network },
  { id: 'packet', theme: 'network', label: 'Simulateur paquets', icon: Activity },
  { id: 'dhcp', theme: 'network', label: 'DHCP & NAT', icon: Router },
  { id: 'http', theme: 'network', label: 'API / HTTP', icon: Globe },
  { id: 'bandwidth', theme: 'network', label: 'Débits (Bits/Octets)', icon: Gauge },
  { id: 'routing', theme: 'network', label: 'Routage Dynamique', icon: GitBranch },
  { id: 'ip', theme: 'network', label: 'Calculateur IP', icon: Binary },
  { id: 'extsims', theme: 'network', label: 'Simulateurs Externes (Packet Tracer, GNS3, Docker)', icon: Globe2 },
  { id: 'realtestbed', theme: 'systems', label: 'Environnement Réel de Test (Serveur Live)', icon: Server },
  { id: 'linuxadmin', theme: 'systems', label: 'Linux Live (Admin, Systemd & LVM)', icon: TerminalSquare },
  { id: 'winserver', theme: 'systems', label: 'Windows Server Live (DNS/DHCP/SMB)', icon: Server },
  { id: 'admastery', theme: 'systems', label: 'Active Directory Live (AD DS/GPO)', icon: FolderTree },
  { id: 'serverconfig', theme: 'systems', label: 'Serveur Live (Création & Config)', icon: Server },
  { id: 'authz', theme: 'systems', label: 'Contrôle d’Accès Serveur & BDD (AuthZ)', icon: ShieldAlert },
  { id: 'proxmox', theme: 'systems', label: 'P2 · Proxmox VE & Hyperviseurs', icon: Cpu },
  { id: 'immutbackup', theme: 'systems', label: 'P2 · Backups Immuables 3-2-1-1-0', icon: HardDrive },
  { id: 'backup', theme: 'systems', label: 'Sauvegarde & PRA (3-2-1)', icon: HardDrive },
  { id: 'linux', theme: 'systems', label: 'Admin Linux (chmod/cron)', icon: TerminalSquare },
  { id: 'terminal', theme: 'systems', label: 'CyberShell (Linux/PS)', icon: Terminal },
  { id: 'otscada', theme: 'systems', label: 'P3 · OT / SCADA & Modèle Purdue', icon: Factory },
  { id: 'emailsec', theme: 'systems', label: 'Messagerie SPF/DKIM/DMARC', icon: MailCheck },
  { id: 'k8scluster', theme: 'cloud', label: 'Cluster Kubernetes & NetPol', icon: Container },
  { id: 'entraid', theme: 'cloud', label: 'P1 · Entra ID & Sécurité M365', icon: KeyRound },
  { id: 'iac', theme: 'cloud', label: 'Terraform & Ansible (IaC)', icon: Code2 },
  { id: 'iamcloud', theme: 'cloud', label: 'IAM Cloud & Secrets', icon: KeyRound },
  { id: 'architect', theme: 'cloud', label: 'Architecte Cloud', icon: CloudCog },
  { id: 'dockersec', theme: 'cloud', label: 'Docker DevSecOps', icon: Container },
  { id: 'jwttls', theme: 'cloud', label: 'JWT & TLS X.509', icon: FileKey2 },
  { id: 'ctf', theme: 'challenges', label: 'CTF Guidé (5 Flags)', icon: Flag },
  { id: 'survival', theme: 'challenges', label: 'Survie SOC (Vagues)', icon: Flame },
  { id: 'crisis', theme: 'challenges', label: 'Crise Cyber Live', icon: Siren },
  { id: 'speedrun', theme: 'challenges', label: 'Mode Speedrun (×XP)', icon: Timer },
];

// These two old ids open the same labs
const canonicalLab = (id: LabEntryId): LabEntryId =>
  id === 'sentinel' ? 'sentinelxdr' : id === 'wazuh' ? 'wazuhsim' : id;

const initialEntry = (category?: LabCategory, lab?: LabTab): LabEntryId | null =>
  lab
    ? canonicalLab(lab)
    : category === 'monitoring' || category === 'speedrun'
      ? category
      : null;

const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const LabsHubView: React.FC<LabsHubViewProps> = ({
  initialTarget,
  onWinDdosXp,
  onCompleteTerminalMissions,
  onContainCrisis,
  onMasterSqli,
  onNeutralizeCyberAttack,
  onCompleteTopology,
  onAwardLabXp,
  onCaptureCtfFlag,
  bestSocSurvivalScore = 0,
  onFinishSocSurvival,
  bestSpeedrunByCircuit = {},
  xpBoostMultiplier = 1,
  xpBoostRemainingSec = 0,
  onCompleteSpeedrun,
  onOpenCheatsheet,
}) => {
  const { t } = useLanguage();
  const [activeLab, setActiveLab] = useState<LabEntryId | null>(() =>
    initialEntry(initialTarget.category, initialTarget.lab)
  );
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState<LabTheme | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastLab = useRef(activeLab);
  const [neutralizedAttacks, setNeutralizedAttacks] = useState<CyberAttackId[]>([]);

  useEffect(() => {
    setActiveLab(initialEntry(initialTarget.category, initialTarget.lab));
  }, [initialTarget]);

  // Opening a lab moves the focus to its title; going back returns it to the lab in the list
  useEffect(() => {
    const previous = lastLab.current;
    lastLab.current = activeLab;
    if (previous === activeLab) return;
    if (activeLab) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      headingRef.current?.focus({ preventScroll: true });
    } else {
      document.getElementById(`lab-${previous}`)?.focus();
    }
  }, [activeLab]);

  const openLab = (id: LabEntryId | null) => {
    playClick();
    setActiveLab(id);
  };

  const words = normalize(query).split(/\s+/).filter(Boolean);
  const shown = LABS.filter((lab) => {
    const text = normalize(`${lab.label} ${lab.id} ${t(`labs.${lab.theme}`)}`);
    return (!theme || lab.theme === theme) && words.every((word) => text.includes(word));
  });
  const active = LABS.find((lab) => lab.id === activeLab);

  const handleNeutralize = (attackId: CyberAttackId) => {
    setNeutralizedAttacks((prev) => {
      if (prev.includes(attackId)) return prev;
      onNeutralizeCyberAttack?.(attackId);
      return [...prev, attackId];
    });
  };

  if (!activeLab) {
    return (
      <div className="space-y-8 pb-16">
        <section
          data-no-translate="true"
          className="rounded-2xl border border-night dark:border-white/[0.10] bg-night text-sea-text p-5 sm:p-8 space-y-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {t('labs.title')}
            </h1>
            {onOpenCheatsheet && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenCheatsheet();
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border border-sea-muted/40 text-sea-text hover:border-sea-text transition-colors focus-visible:outline-action"
              >
                <BookOpen className="w-4 h-4 shrink-0 text-action" />
                {t('header.cheatsheets')}
              </button>
            )}
          </div>

          <div className="relative max-w-xl">
            <Search
              aria-hidden="true"
              className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sea-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={t('labs.search')}
              placeholder={t('labs.search')}
              className="w-full ps-10 pe-4 py-3 text-base rounded-lg border border-sea-muted/60 bg-island text-white placeholder:text-sea-muted focus-visible:outline-2 focus-visible:outline-action"
            />
          </div>

          <div
            role="group"
            aria-label={t('labs.themes')}
            className="isolate grid items-start grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-5"
          >
            {THEMES.map(({ id, icon: Icon }, i) => {
              const selected = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    playClick();
                    setTheme(selected ? null : id);
                  }}
                  className="group relative rounded-xl p-1 text-center focus-visible:outline-action"
                >
                  {i > 0 && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block absolute end-1/2 w-full top-9 border-t-2 border-dashed border-sea-muted/50"
                    />
                  )}
                  <span className="relative z-10 mx-auto block w-[98px] h-16">
                    <svg
                      viewBox="0 0 98 64"
                      className="absolute inset-0 w-full h-full overflow-visible"
                      aria-hidden="true"
                    >
                      <path
                        d={ISLAND}
                        strokeWidth={selected ? 3 : 2}
                        className={`transition-colors ${
                          selected
                            ? 'fill-action stroke-action'
                            : 'fill-island stroke-sea-muted group-hover:stroke-action'
                        }`}
                      />
                    </svg>
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Icon className={`w-6 h-6 ${selected ? 'text-night' : 'text-sea-text'}`} />
                    </span>
                  </span>
                  <span
                    className={`relative z-10 mt-1.5 block text-sm font-semibold ${
                      selected ? 'text-action' : 'text-sea-text'
                    }`}
                  >
                    {t(`labs.${id}`)}{' '}
                    <span className="font-normal text-sea-muted tabular-nums">
                      {LABS.filter((lab) => lab.theme === id).length}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2" data-no-translate="true">
          <p role="status" className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            {shown.length > 0 ? t('labs.results', { n: shown.length }) : t('labs.none')}
          </p>
          {(theme || query) && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setTheme(null);
                setQuery('');
              }}
              className="py-1 text-sm font-semibold text-action-deep dark:text-action hover:underline"
            >
              {t('labs.clear')}
            </button>
          )}
        </div>

        {THEMES.map(({ id }) => {
          const labs = shown.filter((lab) => lab.theme === id);
          if (labs.length === 0) return null;
          return (
            <section key={id} className="space-y-3">
              <div
                data-no-translate="true"
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"
              >
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {t(`labs.${id}`)}
                </h2>
                {id === 'attacks' && neutralizedAttacks.length > 0 && (
                  <p className="text-sm text-amber-700 dark:text-reward tabular-nums">
                    {t('labs.neutralizedCount', {
                      n: neutralizedAttacks.length,
                      total: CYBER_ATTACK_IDS.length,
                    })}
                  </p>
                )}
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-slate-200 dark:border-white/[0.08]">
                {labs.map((lab) => {
                  const Icon = lab.icon;
                  const neutralized =
                    isCyberAttackId(lab.id) && neutralizedAttacks.includes(lab.id);
                  return (
                    <li key={lab.id} className="border-b border-slate-200 dark:border-white/[0.08]">
                      <button
                        id={`lab-${lab.id}`}
                        type="button"
                        onClick={() => openLab(lab.id)}
                        className="group flex w-full items-center gap-3 py-3 text-start"
                      >
                        <Icon className="w-5 h-5 shrink-0 text-action-deep dark:text-action" />
                        <span className="grow min-w-0 text-sm font-semibold text-slate-900 dark:text-white group-hover:underline">
                          {lab.label}
                        </span>
                        {neutralized && (
                          <span
                            data-no-translate="true"
                            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-700 dark:text-reward"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {t('labs.neutralized')}
                          </span>
                        )}
                        <ArrowRight className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 rtl:-scale-x-100" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="space-y-2 border-b border-slate-200 dark:border-white/[0.08] pb-4">
        <button
          type="button"
          data-no-translate="true"
          onClick={() => openLab(null)}
          className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-action-deep dark:text-action hover:underline"
        >
          <ArrowLeft className="w-4 h-4 shrink-0 rtl:-scale-x-100" />
          {t('labs.all')}
        </button>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white focus:outline-none"
          >
            {active?.label}
          </h1>
          {active && (
            <p data-no-translate="true" className="text-sm text-slate-600 dark:text-slate-300">
              {t(`labs.${active.theme}`)}
            </p>
          )}
        </div>
      </div>

      <motion.div
        key={activeLab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: EASE_SWISS }}
        className="space-y-6"
      >
        <LabAnimationGuide labId={activeLab as LabWalkthroughId} />

        {activeLab === 'monitoring' && (
          <SocLiveMonitoringLab
            onCompleteInvestigation={(xp) => onAwardLabXp?.(xp)}
          />
        )}

        {activeLab === 'speedrun' && (
          <SpeedrunModeLab
            bestSpeedrunByCircuit={bestSpeedrunByCircuit}
            xpBoostMultiplier={xpBoostMultiplier}
            xpBoostRemainingSec={xpBoostRemainingSec}
            onCompleteSpeedrun={(res) => onCompleteSpeedrun?.(res)}
          />
        )}

        {isCyberAttackId(activeLab) && (
          <LiveAttackLab
            key={activeLab}
            attackId={activeLab}
            neutralizedIds={neutralizedAttacks}
            onNeutralizeAttack={handleNeutralize}
            onSelectAttack={(nextId) => setActiveLab(nextId)}
          />
        )}

        {activeLab === 'sentinelxdr' && (
            <SentinelDefenderXdrSim onCompleteLab={() => onAwardLabXp?.(160)} />
          )}
        {activeLab === 'wazuhsim' && (
            <WazuhSiemXdrSim onCompleteLab={() => onAwardLabXp?.(150)} />
          )}
        {activeLab === 'socqueue' && (
          <SocAlertQueueSim onCompleteLab={() => onAwardLabXp?.(160)} />
        )}
        {activeLab === 'adbloodhound' && (
          <ActiveDirectoryBloodHoundSim onCompleteLab={() => onAwardLabXp?.(150)} />
        )}
        {activeLab === 'pcapanalyzer' && (
          <PcapWiresharkSim onCompleteLab={() => onAwardLabXp?.(140)} />
        )}
        {activeLab === 'ciscoios' && (
          <CiscoIosRouterSim onCompleteLab={() => onAwardLabXp?.(150)} />
        )}
        {activeLab === 'firewallsim' && (
          <FirewallRuleEngineSim onCompleteLab={() => onAwardLabXp?.(140)} />
        )}
        {activeLab === 'tlshandshake' && (
          <TlsPkiHandshakeSim onCompleteLab={() => onAwardLabXp?.(130)} />
        )}
        {activeLab === 'k8scluster' && (
          <K8sClusterSim onCompleteLab={() => onAwardLabXp?.(150)} />
        )}
        {activeLab === 'extsims' && (
          <ExternalSimulatorsHub onCompleteLab={() => onAwardLabXp?.(140)} />
        )}

        {activeLab === 'incidentchain' && (
          <FullIncidentChainLab onCompleteIncident={(xp) => onAwardLabXp?.(xp)} />
        )}
        {activeLab === 'realtestbed' && (
          <RealTestEnvironmentLab onCompleteProbe={() => onAwardLabXp?.(120)} />
        )}
        {activeLab === 'sniffer' && (
          <NetworkSnifferLab onCompleteChallenges={() => onAwardLabXp?.(100)} />
        )}
        {activeLab === 'authz' && (
          <ServerDbAuthLab onCompleteHardening={() => onAwardLabXp?.(120)} />
        )}
        {activeLab === 'topology' && (
          <InteractiveTopologyLab
            onCompleteChallenges={() => {
              onCompleteTopology?.();
              onAwardLabXp?.(120);
            }}
          />
        )}
        {activeLab === 'serverconfig' && (
          <ServerConfigLiveLab onCompleteLab={() => onAwardLabXp?.(100)} />
        )}
        {activeLab === 'vpnconfig' && (
          <VpnConfigLiveLab onCompleteLab={() => onAwardLabXp?.(95)} />
        )}
        {isAdvancedLabId(activeLab) && (
            <ExpertAdvancedLiveLab
              key={activeLab}
              labId={activeLab}
              onCompleteLab={() => onAwardLabXp?.(110)}
            />
          )}
        {activeLab === 'ctf' && (
          <CtfGuidedLab onCaptureFlag={onCaptureCtfFlag} />
        )}
        {activeLab === 'survival' && (
          <SocSurvivalLab
            bestScore={bestSocSurvivalScore}
            onFinishRun={onFinishSocSurvival}
          />
        )}
        {activeLab === 'jwttls' && (
          <JwtTlsAuditorLab onCompleteAudit={() => onAwardLabXp?.(80)} />
        )}
        {activeLab === 'dockersec' && (
          <DockerHardeningLab onHardened={() => onAwardLabXp?.(85)} />
        )}
        {activeLab === 'nmap' && (
          <NmapAuditLab onAuditComplete={() => onAwardLabXp?.(75)} />
        )}
        {activeLab === 'linux' && <LinuxAdminLab />}
        {activeLab === 'backup' && <BackupPraLab />}
        {activeLab === 'ddos' && <AntiDdosGame onWinBonusXp={onWinDdosXp} />}
        {activeLab === 'sqli' && <SqlInjectionLab onMasterSqli={onMasterSqli} />}
        {activeLab === 'crisis' && <CrisisResponseLab onContainCrisis={onContainCrisis} />}
        {activeLab === 'sandbox' && <NetworkArchitectSandboxLab />}
        {activeLab === 'packet' && <PacketSimulatorView />}
        {activeLab === 'wireshark' && <WiresharkTcpdumpLab />}
        {activeLab === 'azure' && <AzureMonitorLab />}
        {activeLab === 'terminal' && (
          <NetworkTerminalLab onCompleteMissions={onCompleteTerminalMissions} />
        )}
        {activeLab === 'dhcp' && <DhcpNatLab />}
        {activeLab === 'http' && <HttpApiInspectorLab />}
        {activeLab === 'password' && <PasswordEntropyLab />}
        {activeLab === 'bandwidth' && <BandwidthCalculatorLab />}
        {activeLab === 'routing' && <DynamicRoutingLab />}
        {activeLab === 'architect' && <CloudArchitectLab />}
        {activeLab === 'ip' && <IpSubnetLab />}
      </motion.div>
    </div>
  );
};
