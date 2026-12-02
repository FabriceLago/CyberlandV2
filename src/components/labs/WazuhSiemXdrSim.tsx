import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Code2,
  FileSearch,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import { playClick, playError, playPacket, playSuccess } from '../../utils/sound';

interface WazuhSiemXdrSimProps {
  onCompleteLab?: () => void;
}

type WazuhSubTab = 'alerts' | 'rules' | 'fim' | 'response';

interface WazuhAlert {
  id: string;
  timestamp: string;
  agent: string;
  agentIp: string;
  ruleId: string;
  level: number;
  mitre: string;
  srcIp: string;
  category: 'SSH' | 'Web/SQLi' | 'FIM' | 'Endpoint/EDR';
  description: string;
  rawLog: string;
  malicious: boolean;
}

interface FimEvent {
  id: string;
  agent: string;
  path: string;
  event: 'added' | 'modified';
  sha256Before: string;
  sha256After: string;
  owner: string;
  suspicious: boolean;
  note: string;
}

interface ScaControl {
  id: string;
  cisId: string;
  title: string;
  remediationCmd: string;
  passed: boolean;
}

const INITIAL_ALERTS: WazuhAlert[] = [
  {
    id: 'wz-1',
    timestamp: '2026-11-30T11:42:08Z',
    agent: 'SRV-WEB-DMZ',
    agentIp: '10.10.0.18',
    ruleId: '5763',
    level: 12,
    mitre: 'T1110.001 (Brute Force)',
    srcIp: '185.220.101.47',
    category: 'SSH',
    description: 'sshd: brute force trying to get access to the system (24 échecs en 30s).',
    rawLog:
      'Nov 30 11:42:08 srv-web-dmz sshd[8821]: Failed password for invalid user admin from 185.220.101.47 port 52418 ssh2',
    malicious: true,
  },
  {
    id: 'wz-2',
    timestamp: '2026-11-30T11:43:19Z',
    agent: 'SRV-WEB-DMZ',
    agentIp: '10.10.0.18',
    ruleId: '31103',
    level: 12,
    mitre: 'T1190 (Exploit Public-Facing App)',
    srcIp: '185.220.101.47',
    category: 'Web/SQLi',
    description: 'SQL injection attempt détectée sur /api/v1/login (UNION SELECT).',
    rawLog:
      '185.220.101.47 - - [30/Nov/2026:11:43:19 +0000] "GET /api/v1/login?user=admin%27%20UNION%20SELECT%201,password%20FROM%20users-- HTTP/1.1" 500 412',
    malicious: true,
  },
  {
    id: 'wz-3',
    timestamp: '2026-11-30T11:44:02Z',
    agent: 'SRV-WEB-DMZ',
    agentIp: '10.10.0.18',
    ruleId: '554',
    level: 13,
    mitre: 'T1505.003 (Web Shell)',
    srcIp: '10.10.0.18',
    category: 'FIM',
    description: 'syscheck: Nouveau fichier suspect créé dans /var/www/html/shell.php.',
    rawLog:
      'wazuh-syscheckd: File "/var/www/html/shell.php" added (uid=33 www-data, sha256=e3b0c442...9f1a)',
    malicious: true,
  },
  {
    id: 'wz-4',
    timestamp: '2026-11-30T11:45:11Z',
    agent: 'WKS-FIN-04',
    agentIp: '10.20.4.55',
    ruleId: '91816',
    level: 12,
    mitre: 'T1059.001 (PowerShell)',
    srcIp: '10.20.4.55',
    category: 'Endpoint/EDR',
    description: 'Sysmon EventID 1 : PowerShell lancé avec -EncodedCommand depuis WINWORD.EXE.',
    rawLog:
      'EventID=1 ParentImage="C:\\Program Files\\Microsoft Office\\WINWORD.EXE" Image="powershell.exe" CommandLine="powershell -nop -w hidden -enc JABjAD0A..."',
    malicious: true,
  },
  {
    id: 'wz-5',
    timestamp: '2026-11-30T11:46:40Z',
    agent: 'DC-CORP-01',
    agentIp: '10.30.0.10',
    ruleId: '60106',
    level: 3,
    mitre: 'Légitime',
    srcIp: '10.20.1.12',
    category: 'Endpoint/EDR',
    description: 'Windows logon success (compte svc-backup en fenêtre de maintenance).',
    rawLog:
      'EventID=4624 TargetUserName="svc-backup" LogonType=3 IpAddress="10.20.1.12" AuthenticationPackageName="Kerberos"',
    malicious: false,
  },
];

const FIM_EVENTS: FimEvent[] = [
  {
    id: 'fim-webshell',
    agent: 'SRV-WEB-DMZ',
    path: '/var/www/html/shell.php',
    event: 'added',
    sha256Before: '(inexistant)',
    sha256After: '7a91f4c8d203...b4821e9f',
    owner: 'www-data:www-data (0644)',
    suspicious: true,
    note: 'Créé 43 secondes après la tentative SQLi : contient system($_GET["cmd"]). Webshell confirmé.',
  },
  {
    id: 'fim-sudoers',
    agent: 'SRV-WEB-DMZ',
    path: '/etc/sudoers.d/99-www',
    event: 'added',
    sha256Before: '(inexistant)',
    sha256After: '4c20aa9811fe...091ab332',
    owner: 'root:root (0440)',
    suspicious: true,
    note: 'Ajoute "www-data ALL=(ALL) NOPASSWD: ALL" — escalade de privilèges critique (MITRE T1548.003).',
  },
  {
    id: 'fim-nginx',
    agent: 'SRV-WEB-DMZ',
    path: '/etc/nginx/conf.d/tls.conf',
    event: 'modified',
    sha256Before: '11a8cc02...772e',
    sha256After: '9b44de19...883a',
    owner: 'root:root (0644)',
    suspicious: false,
    note: 'Ticket changement CHG-2026-884 : activation de TLS 1.3 et HSTS par l’équipe Infra.',
  },
];

const INITIAL_SCA: ScaControl[] = [
  {
    id: 'sca-1',
    cisId: 'CIS 5.2.8',
    title: 'Désactiver la connexion SSH directe en root (PermitRootLogin no)',
    remediationCmd: 'sed -i "s/^PermitRootLogin.*/PermitRootLogin no/" /etc/ssh/sshd_config && systemctl reload sshd',
    passed: false,
  },
  {
    id: 'sca-2',
    cisId: 'CIS 5.2.10',
    title: 'Désactiver l’authentification SSH par mot de passe (clés SSH / FIDO2 uniquement)',
    remediationCmd: 'echo "PasswordAuthentication no" >> /etc/ssh/sshd_config.d/hardening.conf && systemctl reload sshd',
    passed: false,
  },
  {
    id: 'sca-3',
    cisId: 'CIS 4.1.1',
    title: 'Activer le démon auditd pour journaliser les appels système (execve, sudoers)',
    remediationCmd: 'systemctl enable --now auditd',
    passed: false,
  },
  {
    id: 'sca-4',
    cisId: 'CIS 3.5.1',
    title: 'Pare-feu hôte UFW actif avec politique entrante par défaut DENY',
    remediationCmd: 'ufw default deny incoming && ufw allow 443/tcp && ufw enable',
    passed: true,
  },
];

const DEFAULT_LOCAL_RULES_XML = `<group name="cyberland,ssh,authentication_failures,">
  <rule id="100105" level="12" frequency="6" timeframe="60">
    <if_matched_sid>5710</if_matched_sid>
    <same_source_ip />
    <description>Cyberland SOC: Brute-force SSH ciblé (6+ échecs / 60s)</description>
    <mitre>
      <id>T1110</id>
    </mitre>
  </rule>
</group>`;

const SAMPLE_LOGTEST_LINE =
  'Nov 30 11:42:08 srv-web-dmz sshd[8821]: Failed password for invalid user admin from 185.220.101.47 port 52418 ssh2';

export const WazuhSiemXdrSim: React.FC<WazuhSiemXdrSimProps> = ({ onCompleteLab }) => {
  const [subTab, setSubTab] = useState<WazuhSubTab>('alerts');
  const [minLevel, setMinLevel] = useState<number>(0);
  const [selectedAlertId, setSelectedAlertId] = useState<string>(INITIAL_ALERTS[0].id);
  const [blockedIps, setBlockedIps] = useState<string[]>([]);
  const [isolatedAgents, setIsolatedAgents] = useState<string[]>([]);

  // local_rules.xml + wazuh-logtest state
  const [rulesXml, setRulesXml] = useState<string>(DEFAULT_LOCAL_RULES_XML);
  const [logtestInput, setLogtestInput] = useState<string>(SAMPLE_LOGTEST_LINE);
  const [logtestOutput, setLogtestOutput] = useState<string | null>(null);
  const [ruleValidated, setRuleValidated] = useState(false);

  // FIM & SCA state
  const [quarantinedFimIds, setQuarantinedFimIds] = useState<string[]>([]);
  const [scaControls, setScaControls] = useState<ScaControl[]>(INITIAL_SCA);

  // Active Response state
  const [arEnabled, setArEnabled] = useState(false);
  const [arMinLevel, setArMinLevel] = useState(10);
  const [arTimeout, setArTimeout] = useState(600);
  const [arTestPassed, setArTestPassed] = useState(false);
  const [arLog, setArLog] = useState<string[]>([]);

  const [awarded, setAwarded] = useState(false);

  const visibleAlerts = useMemo(
    () => INITIAL_ALERTS.filter((a) => a.level >= minLevel),
    [minLevel]
  );

  const activeAlert =
    visibleAlerts.find((a) => a.id === selectedAlertId) ?? visibleAlerts[0] ?? INITIAL_ALERTS[0];

  const scaScore = useMemo(() => {
    const passed = scaControls.filter((c) => c.passed).length;
    return Math.round((passed / scaControls.length) * 100);
  }, [scaControls]);

  const objectives = useMemo(() => {
    const obj1 = blockedIps.includes('185.220.101.47');
    const obj2 = ruleValidated;
    const obj3 = quarantinedFimIds.includes('fim-webshell') || quarantinedFimIds.includes('fim-sudoers');
    const obj4 = scaScore >= 75;
    const obj5 = arEnabled && arTestPassed;

    return [
      {
        id: 'block-ip',
        label: 'Déclencher Active Response firewall-drop sur l’IP attaquante 185.220.101.47',
        done: obj1,
      },
      {
        id: 'logtest',
        label: 'Valider la règle corrélée 100105 (level 12 · T1110) dans wazuh-logtest',
        done: obj2,
      },
      {
        id: 'fim',
        label: 'Identifier et placer en quarantaine un fichier malveillant FIM (webshell ou sudoers)',
        done: obj3,
      },
      {
        id: 'sca',
        label: 'Corriger les contrôles CIS Benchmark (SCA) pour atteindre ≥ 75 % sur SRV-WEB-DMZ',
        done: obj4,
      },
      {
        id: 'ar-auto',
        label: 'Activer Active Response auto (ossec.conf) et tester le blocage d’une vague SSH',
        done: obj5,
      },
    ];
  }, [blockedIps, ruleValidated, quarantinedFimIds, scaScore, arEnabled, arTestPassed]);

  const completedCount = objectives.filter((o) => o.done).length;

  const tryAward = (next: {
    blockedIps?: string[];
    ruleValidated?: boolean;
    quarantinedFimIds?: string[];
    scaScore?: number;
    arEnabled?: boolean;
    arTestPassed?: boolean;
  }) => {
    const bIps = next.blockedIps ?? blockedIps;
    const rVal = next.ruleValidated ?? ruleValidated;
    const qFim = next.quarantinedFimIds ?? quarantinedFimIds;
    const sScore = next.scaScore ?? scaScore;
    const aEn = next.arEnabled ?? arEnabled;
    const aPass = next.arTestPassed ?? arTestPassed;

    const allOk =
      bIps.includes('185.220.101.47') &&
      rVal &&
      (qFim.includes('fim-webshell') || qFim.includes('fim-sudoers')) &&
      sScore >= 75 &&
      aEn &&
      aPass;

    if (allOk && !awarded) {
      setAwarded(true);
      playSuccess();
      onCompleteLab?.();
    }
  };

  const handleBlockIp = (ip: string) => {
    playPacket();
    if (!blockedIps.includes(ip)) {
      const nextIps = [...blockedIps, ip];
      setBlockedIps(nextIps);
      playSuccess();
      tryAward({ blockedIps: nextIps });
    }
  };

  const handleToggleIsolate = (agent: string) => {
    playClick();
    setIsolatedAgents((prev) =>
      prev.includes(agent) ? prev.filter((a) => a !== agent) : [...prev, agent]
    );
  };

  const handleRunLogtest = () => {
    playPacket();
    const hasRuleId = /id\s*=\s*["']100105["']/.test(rulesXml);
    const hasHighLevel = /level\s*=\s*["'](1[0-5])["']/.test(rulesXml);
    const hasIfMatched = /<if_matched_sid>\s*5710\s*<\/if_matched_sid>/.test(rulesXml);
    const hasMitre = /T1110/.test(rulesXml);
    const isSshFail = /sshd.*Failed password/i.test(logtestInput);

    if (!isSshFail) {
      playError();
      setLogtestOutput(
        [
          '**Phase 1: Completed pre-decoding.',
          `  full event: '${logtestInput}'`,
          '**Phase 2: Completed decoding.',
          '  No decoder matched (fournissez un log sshd Failed password).',
        ].join('\n')
      );
      return;
    }

    if (hasRuleId && hasHighLevel && hasIfMatched && hasMitre) {
      playSuccess();
      setRuleValidated(true);
      tryAward({ ruleValidated: true });
      setLogtestOutput(
        [
          'Starting wazuh-logtest v4.9.2',
          '**Phase 1: Completed pre-decoding.',
          "  full event: '" + logtestInput + "'",
          "  hostname: 'srv-web-dmz'",
          "  program_name: 'sshd'",
          '',
          '**Phase 2: Completed decoding.',
          "  name: 'sshd'",
          "  srcip: '185.220.101.47'",
          "  dstuser: 'admin'",
          '',
          '**Phase 3: Completed filtering (rules).',
          "  id: '100105'",
          "  level: '12'",
          "  description: 'Cyberland SOC: Brute-force SSH ciblé (6+ échecs / 60s)'",
          "  groups: '['cyberland', 'ssh', 'authentication_failures']'",
          "  mitre.id: '['T1110']'",
          '**Alert to be generated (level 12 >= alert_threshold).',
        ].join('\n')
      );
    } else {
      playError();
      setLogtestOutput(
        [
          '**Phase 1 & 2: Decoded as sshd (sid 5710, level 5).',
          '**Phase 3: Règle custom 100105 non déclenchée.',
          'Vérifiez que votre XML contient : id="100105", level="10..15", <if_matched_sid>5710</if_matched_sid> et <id>T1110</id>.',
        ].join('\n')
      );
    }
  };

  const handleQuarantineFim = (ev: FimEvent) => {
    if (!ev.suspicious) {
      playError();
      return;
    }
    playSuccess();
    const nextQ = quarantinedFimIds.includes(ev.id)
      ? quarantinedFimIds
      : [...quarantinedFimIds, ev.id];
    setQuarantinedFimIds(nextQ);
    tryAward({ quarantinedFimIds: nextQ });
  };

  const handleRemediateSca = (id: string) => {
    playSuccess();
    const nextControls = scaControls.map((c) => (c.id === id ? { ...c, passed: true } : c));
    setScaControls(nextControls);
    const nextScore = Math.round(
      (nextControls.filter((c) => c.passed).length / nextControls.length) * 100
    );
    tryAward({ scaScore: nextScore });
  };

  const handleSimulateArWave = () => {
    playPacket();
    const now = new Date().toISOString().slice(11, 19);
    if (arEnabled && arMinLevel <= 12) {
      playSuccess();
      setArTestPassed(true);
      const nextBlocked = blockedIps.includes('198.51.100.88')
        ? blockedIps
        : [...blockedIps, '198.51.100.88'];
      setBlockedIps(nextBlocked);
      setArLog((prev) => [
        `[${now}] [ALERT level=12 sid=100105] Brute-force SSH détecté depuis 198.51.100.88 sur SRV-WEB-DMZ`,
        `[${now}] [ACTIVE-RESPONSE] Exécution /var/ossec/active-response/bin/firewall-drop add - 198.51.100.88 (timeout=${arTimeout}s)`,
        `[${now}] [IPTABLES] DROP all -- 198.51.100.88 0.0.0.0/0 — Attaque neutralisée automatiquement.`,
        ...prev,
      ]);
      tryAward({ arTestPassed: true, blockedIps: nextBlocked });
    } else {
      playError();
      setArLog((prev) => [
        `[${now}] [ALERT level=12 sid=100105] Brute-force SSH depuis 198.51.100.88 — NON BLOQUÉ !`,
        `[${now}] [WARNING] Active Response est désactivée ou son seuil (${arMinLevel}) dépasse 12.`,
        ...prev,
      ]);
    }
  };

  const handleReset = () => {
    playClick();
    setBlockedIps([]);
    setIsolatedAgents([]);
    setRulesXml(DEFAULT_LOCAL_RULES_XML);
    setLogtestOutput(null);
    setRuleValidated(false);
    setQuarantinedFimIds([]);
    setScaControls(INITIAL_SCA);
    setArEnabled(false);
    setArMinLevel(10);
    setArTimeout(600);
    setArTestPassed(false);
    setArLog([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            SIEM &amp; XDR Open Source · Wazuh 4.9 · {completedCount}/{objectives.length} missions SOC validées
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Simulateur Wazuh SIEM &amp; XDR (Alertes, XML Rules, FIM/SCA &amp; Active Response)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Investiguez des alertes JSON Wazuh réelles, testez vos règles personnalisées <code className="font-mono">local_rules.xml</code> avec <code className="font-mono">wazuh-logtest</code>, traquez les altérations FIM (<code className="font-mono">syscheck</code>), durcissez vos audits CIS (SCA) et déclenchez Active Response.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05] w-fit"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Réinitialiser Wazuh
        </button>
      </div>

      {/* Wazuh Agent Fleet Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { name: 'SRV-WEB-DMZ', os: 'Ubuntu 24.04 · 10.10.0.18', sca: `${scaScore}%` },
          { name: 'WKS-FIN-04', os: 'Windows 11 · 10.20.4.55', sca: '68%' },
          { name: 'DC-CORP-01', os: 'Win Server 2022 · 10.30.0.10', sca: '91%' },
          { name: 'SRV-DB-01', os: 'Debian 12 · 10.30.0.50', sca: '89%' },
        ].map((ag) => {
          const isolated = isolatedAgents.includes(ag.name);
          return (
            <div
              key={ag.name}
              className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                  {ag.name}
                </span>
                <span
                  className={`font-mono text-xs font-semibold ${
                    isolated
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {isolated ? 'ISOLÉ' : 'ACTIF'}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{ag.os}</div>
              <div className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                Wazuh 4.9 · SCA {ag.sca}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sub-Tabs */}
      <div
        role="tablist"
        aria-label="Modules Wazuh"
        className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] w-fit"
      >
        {(
          [
            { id: 'alerts', label: '1. Alertes SIEM & Chasse', icon: ShieldAlert },
            { id: 'rules', label: '2. local_rules.xml & logtest', icon: Code2 },
            { id: 'fim', label: '3. FIM (syscheck) & Audit SCA', icon: FileSearch },
            { id: 'response', label: '4. Active Response (ossec.conf)', icon: Zap },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                playClick();
                setSubTab(tab.id);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-[#0F1626] text-action-deep dark:text-action shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Split: Active Wazuh Module + SOC Objectives */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          {/* TAB 1: ALERTS */}
          {subTab === 'alerts' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Filtrer par sévérité Wazuh (rule.level) :
                </span>
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/[0.05]">
                  {[
                    { val: 0, label: 'Toutes (5)' },
                    { val: 10, label: 'Élevées (≥ 10)' },
                    { val: 12, label: 'Critiques (≥ 12)' },
                  ].map((f) => (
                    <button
                      key={f.val}
                      type="button"
                      onClick={() => {
                        playClick();
                        setMinLevel(f.val);
                      }}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md ${
                        minLevel === f.val
                          ? 'bg-white dark:bg-[#0F1626] text-action-deep dark:text-action'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] overflow-hidden divide-y divide-slate-100 dark:divide-white/[0.06]">
                {visibleAlerts.map((al) => {
                  const selected = al.id === activeAlert.id;
                  const ipBlocked = blockedIps.includes(al.srcIp);
                  return (
                    <button
                      key={al.id}
                      type="button"
                      onClick={() => {
                        playClick();
                        setSelectedAlertId(al.id);
                      }}
                      className={`w-full text-left p-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                        selected
                          ? 'bg-teal-50/80 dark:bg-teal-500/15'
                          : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          rule.{al.ruleId} · level{' '}
                          <strong
                            className={
                              al.level >= 12
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-slate-700 dark:text-slate-300'
                            }
                          >
                            {al.level}
                          </strong>{' '}
                          · {al.agent} · {al.mitre}
                        </div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {al.description}
                        </div>
                      </div>
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-400 shrink-0">
                        {ipBlocked ? 'IP BLOQUÉE ✓' : al.srcIp}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Alert Inspector */}
              <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-[#070D19] text-slate-100 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-action">
                    alerts.json · rule.id={activeAlert.ruleId} (level {activeAlert.level})
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBlockIp(activeAlert.srcIp)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-sans text-xs font-semibold"
                    >
                      {blockedIps.includes(activeAlert.srcIp)
                        ? `firewall-drop actif (${activeAlert.srcIp})`
                        : `Active Response: firewall-drop ${activeAlert.srcIp}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleIsolate(activeAlert.agent)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 font-sans text-xs font-semibold"
                    >
                      {isolatedAgents.includes(activeAlert.agent)
                        ? `Lever l’isolation (${activeAlert.agent})`
                        : `Isoler l’agent ${activeAlert.agent}`}
                    </button>
                  </div>
                </div>
                <pre tabIndex={0} className="text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
                  {JSON.stringify(
                    {
                      timestamp: activeAlert.timestamp,
                      agent: { name: activeAlert.agent, ip: activeAlert.agentIp },
                      rule: {
                        id: activeAlert.ruleId,
                        level: activeAlert.level,
                        description: activeAlert.description,
                        mitre: activeAlert.mitre,
                      },
                      data: { srcip: activeAlert.srcIp },
                      full_log: activeAlert.rawLog,
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 2: LOCAL_RULES.XML & WAZUH-LOGTEST */}
          {subTab === 'rules' && (
            <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Éditeur <code className="font-mono break-all">/var/ossec/etc/rules/local_rules.xml</code> &amp; Testeur <code className="font-mono">wazuh-logtest</code>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Vérifiez la règle corrélée <code className="font-mono">id="100105"</code> (level 12, basée sur <code className="font-mono">5710</code> et taguée MITRE <code className="font-mono">T1110</code>) puis lancez <code className="font-mono">wazuh-logtest</code>.
                </p>
              </div>

              <textarea
                rows={9}
                value={rulesXml}
                onChange={(e) => setRulesXml(e.target.value)}
                aria-label="Contenu local_rules.xml"
                className="w-full p-3.5 rounded-lg bg-[#070D19] text-teal-200 font-mono text-xs border border-slate-700 leading-relaxed"
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Ligne de log brute soumise à <code className="font-mono">wazuh-logtest</code> :
                </label>
                <input
                  type="text"
                  value={logtestInput}
                  aria-label="Ligne de log brute soumise à wazuh-logtest"
                  onChange={(e) => setLogtestInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-300 dark:border-white/15 font-mono text-xs"
                />
              </div>

              <button
                type="button"
                onClick={handleRunLogtest}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-action-deep hover:bg-teal-800"
              >
                <Play className="w-3.5 h-3.5" />
                Exécuter /var/ossec/bin/wazuh-logtest
              </button>

              {logtestOutput && (
                <pre tabIndex={0} className="p-4 rounded-lg bg-[#070D19] text-emerald-300 font-mono text-xs overflow-x-auto leading-relaxed">
                  {logtestOutput}
                </pre>
              )}
            </div>
          )}

          {/* TAB 3: FIM & SCA */}
          {subTab === 'fim' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  File Integrity Monitoring (FIM · <code className="font-mono">syscheck</code>)
                </h3>
                <div className="space-y-3">
                  {FIM_EVENTS.map((ev) => {
                    const q = quarantinedFimIds.includes(ev.id);
                    return (
                      <div
                        key={ev.id}
                        className="p-3.5 rounded-lg border border-slate-200/80 dark:border-white/[0.08] space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                            {ev.path}
                          </span>
                          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                            {ev.event.toUpperCase()} · {ev.owner}
                          </span>
                        </div>
                        <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          SHA-256 : {ev.sha256Before} → {ev.sha256After}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{ev.note}</p>
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => handleQuarantineFim(ev)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              q
                                ? 'bg-emerald-700 text-white'
                                : ev.suspicious
                                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {q
                              ? 'Fichier mis en quarantaine ✓'
                              : ev.suspicious
                                ? 'Confirmer compromission & Quarantaine'
                                : 'Modification légitime (CHG validé)'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Audit Configuration Sécurité (SCA · CIS Ubuntu 24.04)
                  </h3>
                  <span className="font-mono text-xs font-bold text-action-deep dark:text-action tabular-nums">
                    Conformité : {scaScore} %
                  </span>
                </div>
                <div className="space-y-2.5">
                  {scaControls.map((ctrl) => (
                    <div
                      key={ctrl.id}
                      className="p-3 rounded-lg border border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">
                          {ctrl.cisId} · {ctrl.title}
                        </div>
                        <div className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate">
                          {ctrl.remediationCmd}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={ctrl.passed}
                        onClick={() => handleRemediateSca(ctrl.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                          ctrl.passed
                            ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-action-deep hover:bg-teal-800 text-white'
                        }`}
                      >
                        {ctrl.passed ? 'Conforme ✓' : 'Appliquer correctif'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ACTIVE RESPONSE */}
          {subTab === 'response' && (
            <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Configuration Active Response (<code className="font-mono">/var/ossec/etc/ossec.conf</code>)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 p-2.5 rounded-lg border border-slate-200 dark:border-white/10">
                  <input
                    type="checkbox"
                    checked={arEnabled}
                    onChange={(e) => {
                      playClick();
                      setArEnabled(e.target.checked);
                    }}
                  />
                  Activer firewall-drop auto
                </label>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Seuil rule.level minimal
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={15}
                    value={arMinLevel}
                    aria-label="Seuil rule.level minimal"
                    onChange={(e) => setArMinLevel(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Timeout blocage (sec)
                  </label>
                  <input
                    type="number"
                    min={60}
                    max={3600}
                    step={60}
                    value={arTimeout}
                    aria-label="Timeout blocage (sec)"
                    onChange={(e) => setArTimeout(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
                  />
                </div>
              </div>

              <pre tabIndex={0} className="p-3.5 rounded-lg bg-[#070D19] text-teal-200 font-mono text-xs overflow-x-auto">
{`<active-response>
  <disabled>${arEnabled ? 'no' : 'yes'}</disabled>
  <command>firewall-drop</command>
  <location>local</location>
  <level>${arMinLevel}</level>
  <timeout>${arTimeout}</timeout>
</active-response>`}
              </pre>

              <button
                type="button"
                onClick={handleSimulateArWave}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-action-deep hover:bg-teal-800"
              >
                <Terminal className="w-3.5 h-3.5" />
                Simuler une vague SSH brute-force (198.51.100.88)
              </button>

              {arLog.length > 0 && (
                <div className="p-3.5 rounded-lg bg-[#070D19] font-mono text-xs space-y-1 text-slate-200">
                  {arLog.slice(0, 6).map((line, i) => (
                    <div
                      key={i}
                      className={
                        line.includes('IPTABLES')
                          ? 'text-emerald-400'
                          : line.includes('WARNING') || line.includes('NON BLOQUÉ')
                            ? 'text-rose-400'
                            : 'text-slate-300'
                      }
                    >
                      {line}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: SOC Objectives Checklist */}
        <div className="lg:col-span-4">
          <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Missions Wazuh SOC
              </h3>
              <span className="font-mono text-xs font-semibold text-action-deep dark:text-action tabular-nums">
                {completedCount}/{objectives.length}
              </span>
            </div>

            <div className="space-y-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
              {objectives.map((obj) => (
                <div key={obj.id} className="pt-3 first:pt-0 flex items-start gap-2.5 text-xs">
                  {obj.done ? (
                    <CheckCircle2 className="w-4 h-4 text-amber-700 dark:text-reward shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                  )}
                  <span
                    className={
                      obj.done
                        ? 'text-amber-700 dark:text-reward font-medium'
                        : 'text-slate-700 dark:text-slate-300'
                    }
                  >
                    {obj.label}
                  </span>
                </div>
              ))}
            </div>

            {completedCount === objectives.length && (
              <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-reward/10 border border-amber-300 dark:border-reward/40 text-xs text-amber-900 dark:text-reward flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Plateforme Wazuh SIEM/XDR maîtrisée !</strong> +150 XP attribués.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
