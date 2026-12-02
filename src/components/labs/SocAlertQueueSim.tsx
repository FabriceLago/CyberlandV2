import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileSearch,
  Globe,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { playClick, playError, playSuccess } from '../../utils/sound';

interface SocAlertQueueSimProps {
  onCompleteLab?: () => void;
}

interface ThreatIntelRecord {
  indicator: string;
  type: 'IP' | 'Domaine' | 'Hash SHA256';
  verdict: 'Malveillant' | 'Suspect' | 'Légitime';
  score: string;
  asnOrSource: string;
  summary: string;
  tags: string[];
}

interface SocAlertTicket {
  id: string;
  timestamp: string;
  severity: 'Critique' | 'Haute' | 'Moyenne';
  ruleName: string;
  mitreId: string;
  host: string;
  user: string;
  sourceIp: string;
  destination: string;
  hash?: string;
  processTree: string[];
  rawLogs: string[];
  playbookSteps: string[];
  groundTruth: 'true_positive' | 'false_positive';
  requiresIsolation: boolean;
  explanation: string;
  xpReward: number;
}

const THREAT_INTEL_DB: Record<string, ThreatIntelRecord> = {
  '185.220.101.47': {
    indicator: '185.220.101.47',
    type: 'IP',
    verdict: 'Malveillant',
    score: '64 / 94 moteurs · AbuseIPDB 100%',
    asnOrSource: 'AS205100 · Exit Node / Infrastructure C2 connue',
    summary: 'Relais activement utilisé par des campagnes Cobalt Strike / Sliver C2 et téléchargement PowerShell.',
    tags: ['C2-Beacon', 'Tor-Exit', 'PowerShell-Dropper'],
  },
  'cdn-update-telemetry.xyz': {
    indicator: 'cdn-update-telemetry.xyz',
    type: 'Domaine',
    verdict: 'Malveillant',
    score: '41 / 90 moteurs · Créé il y a 3 jours',
    asnOrSource: 'Registrar Namecheap · Certificat Let’s Encrypt récent',
    summary: 'Domaine typosquatté servant des payloads encodés en Base64 (stage2.ps1).',
    tags: ['Newly-Registered', 'Malware-Staging'],
  },
  '10.20.4.15': {
    indicator: '10.20.4.15',
    type: 'IP',
    verdict: 'Légitime',
    score: '0 / 94 moteurs · Actif interne autorisé',
    asnOrSource: 'CMDB interne · SRV-NESSUS-01 (VLAN SecOps)',
    summary: 'Scanner de vulnérabilités officiel de l’entreprise — fenêtre de scan hebdomadaire approuvée (CHG-2026-412).',
    tags: ['Internal-Asset', 'Approved-Scanner', 'CMDB-Verified'],
  },
  '10.10.2.88': {
    indicator: '10.10.2.88',
    type: 'IP',
    verdict: 'Suspect',
    score: 'Poste interne compromis probable',
    asnOrSource: 'CMDB interne · WKS-COMPTA-14 (VLAN Utilisateurs)',
    summary: 'Poste comptabilité demandant 42 tickets Kerberos TGS (RC4 0x17) en 9 secondes : comportement anormal de Kerberoasting.',
    tags: ['Lateral-Recon', 'Kerberoasting', 'Anomalous-TGS'],
  },
  '198.51.100.24': {
    indicator: '198.51.100.24',
    type: 'IP',
    verdict: 'Légitime',
    score: '0 / 94 moteurs · Partenaire B2B référencé',
    asnOrSource: 'OVHcloud FR · Passerelle SFTP Coffre-Fort Comptable',
    summary: 'Serveur SFTP officiel de l’expert-comptable autorisé dans la politique pare-feu (Ticket RITM-8810).',
    tags: ['Trusted-Partner', 'Scheduled-SFTP'],
  },
  '91.214.124.78': {
    indicator: '91.214.124.78',
    type: 'IP',
    verdict: 'Malveillant',
    score: '53 / 94 moteurs · Infrastructure AiTM Evilginx',
    asnOrSource: 'AS49870 · VPS offshore signalé pour vol de cookies M365',
    summary: 'Proxy inverse AiTM (Adversary-in-the-Middle) capturant les jetons de session Entra ID après MFA.',
    tags: ['AiTM-Phishing', 'Session-Hijack', 'M365-Abuse'],
  },
  'login-microsoftonline-auth.co': {
    indicator: 'login-microsoftonline-auth.co',
    type: 'Domaine',
    verdict: 'Malveillant',
    score: '58 / 90 moteurs · Phishing M365 confirmé',
    asnOrSource: 'Créé il y a 18 heures · Hébergé sur 91.214.124.78',
    summary: 'Clone de portail Entra ID volant les cookies ESTSAUTHPERSISTENT.',
    tags: ['Phishing', 'Evilginx2', 'Credential-Harvest'],
  },
  'e3b0c44298fc1c149afbf4c8996fb924': {
    indicator: 'e3b0c44298fc1c149afbf4c8996fb924',
    type: 'Hash SHA256',
    verdict: 'Malveillant',
    score: '49 / 72 moteurs · Trojan.PowerShell.Dropper',
    asnOrSource: 'Sandbox ThreatGrid · Déclenche connexion C2 185.220.101.47',
    summary: 'Chargeur PowerShell obfusqué téléchargeant un implant mémoire.',
    tags: ['Dropper', 'Memory-Injection'],
  },
};

const SOC_ALERTS: SocAlertTicket[] = [
  {
    id: 'SOC-901',
    timestamp: '09:14:22 UTC',
    severity: 'Critique',
    ruleName: 'PowerShell EncodedCommand lancé par WINWORD.EXE',
    mitreId: 'T1059.001',
    host: 'WKS-RH-04',
    user: 'm.bernard',
    sourceIp: '10.10.3.41',
    destination: '185.220.101.47 (cdn-update-telemetry.xyz)',
    hash: 'e3b0c44298fc1c149afbf4c8996fb924',
    processTree: [
      'explorer.exe (PID 2204)',
      '└─ WINWORD.EXE — "Facture_Urgente_2026.docm" (PID 6812)',
      '   └─ powershell.exe -NoP -W Hidden -EncodedCommand SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQA... (PID 7144)',
      '      └─ TCP SYN → 185.220.101.47:443 (SNI: cdn-update-telemetry.xyz)',
    ],
    rawLogs: [
      'Sysmon EventID=1 ParentImage=WINWORD.EXE Image=powershell.exe CommandLine="-NoP -W Hidden -enc ..."',
      'Sysmon EventID=3 Image=powershell.exe DestinationIp=185.220.101.47 DestinationPort=443',
      'DefenderEDR: Suspicious AMSI bypass attempt detected on WKS-RH-04 (SHA256=e3b0c44298fc1c149afbf4c8996fb924)',
    ],
    playbookSteps: [
      'Vérifier la chaîne parent → enfant (WINWORD.EXE → powershell.exe)',
      'Interroger la Threat Intel sur 185.220.101.47 ou cdn-update-telemetry.xyz',
      'Vérifier le hash SHA256 dans le moteur de réputation',
      'Isoler le poste WKS-RH-04 avant exécution du stage 2',
    ],
    groundTruth: 'true_positive',
    requiresIsolation: true,
    explanation:
      'Vrai Positif critique : macro Word déclenchant un PowerShell obfusqué vers un C2 confirmé (185.220.101.47 / cdn-update-telemetry.xyz). Isolation immédiate du poste requise.',
    xpReward: 40,
  },
  {
    id: 'SOC-902',
    timestamp: '09:18:05 UTC',
    severity: 'Moyenne',
    ruleName: 'Scan TCP SYN multi-ports détecté sur VLAN Serveurs',
    mitreId: 'T1046',
    host: 'SRV-WEB-02',
    user: 'svc_nessus_audit',
    sourceIp: '10.20.4.15',
    destination: '10.30.1.0/24 (Ports 22, 80, 443, 445, 3389)',
    processTree: [
      'nessusd (PID 1102) sur SRV-NESSUS-01 (10.20.4.15)',
      '└─ Audit planifié hebdomadaire — Change Ticket CHG-2026-412',
    ],
    rawLogs: [
      'Suricata SID 2010935: ET SCAN Potential SSH/RDP/SMB Scan src=10.20.4.15 dst=10.30.1.12',
      'CMDB Lookup: 10.20.4.15 = SRV-NESSUS-01 (Owner: Équipe SecOps, Fenêtre: Mardi 09:00-11:00 UTC)',
      'ServiceNow: CHG-2026-412 APPROVED "Weekly Internal Vulnerability Assessment"',
    ],
    playbookSteps: [
      'Vérifier l’IP source 10.20.4.15 dans la Threat Intel / CMDB',
      'Confirmer l’existence d’un ticket de changement approuvé (CHG-2026-412)',
      'Ne PAS isoler SRV-WEB-02 ni bloquer le scanner officiel',
      'Clôturer en Faux Positif et proposer une exclusion SIEM documentée',
    ],
    groundTruth: 'false_positive',
    requiresIsolation: false,
    explanation:
      'Faux Positif confirmé : 10.20.4.15 est le scanner Nessus interne (SRV-NESSUS-01) opérant dans une fenêtre de changement approuvée (CHG-2026-412).',
    xpReward: 35,
  },
  {
    id: 'SOC-903',
    timestamp: '09:24:49 UTC',
    severity: 'Haute',
    ruleName: 'Rafale de requêtes Kerberos TGS RC4 (Event ID 4769)',
    mitreId: 'T1558.003',
    host: 'WKS-COMPTA-14',
    user: 'l.moreau',
    sourceIp: '10.10.2.88',
    destination: 'DC01.corp.local (42 SPNs en 9 sec)',
    processTree: [
      'cmd.exe (PID 4120)',
      '└─ Rubeus.exe kerberoast /rc4opsec /outfile:hashes.txt (PID 4398)',
      '   └─ 42x KRB_TGS_REQ (TicketEncryptionType=0x17 RC4-HMAC)',
    ],
    rawLogs: [
      'WinSecurity EventID=4769 TargetUserName=l.moreau ServiceName=MSSQLSvc/srv-sql01:1433 TicketEncryptionType=0x17 IpAddress=10.10.2.88',
      'WinSecurity EventID=4769 ServiceName=HTTP/intranet.corp.local TicketEncryptionType=0x17 (42 events / 9s)',
      'EDR Telemetry: Unrecognized unsigned binary Rubeus.exe executed from C:\\Users\\Public\\',
    ],
    playbookSteps: [
      'Inspecter les Event IDs 4769 (chiffrement RC4 0x17 anormal)',
      'Vérifier l’IP interne 10.10.2.88 et le processus Rubeus.exe',
      'Isoler WKS-COMPTA-14 et révoquer la session de l.moreau',
      'Escalader pour rotation immédiate des mots de passe SPN ciblés',
    ],
    groundTruth: 'true_positive',
    requiresIsolation: true,
    explanation:
      'Vrai Positif : attaque Kerberoasting active depuis WKS-COMPTA-14 via Rubeus.exe (42 TGS en RC4 0x17). Isolation et rotation des comptes de service impératives.',
    xpReward: 40,
  },
  {
    id: 'SOC-904',
    timestamp: '09:31:12 UTC',
    severity: 'Moyenne',
    ruleName: 'Transfert SFTP sortant volumineux (1,4 Go)',
    mitreId: 'T1048',
    host: 'SRV-FINANCE-01',
    user: 'svc_compta_export',
    sourceIp: '10.30.2.20',
    destination: '198.51.100.24:22 (SFTP)',
    processTree: [
      'cron (PID 814) — tâche mensuelle clôture comptable',
      '└─ /opt/finance/export_fec_sftp.sh → sftp -i /etc/keys/partner.key 198.51.100.24',
    ],
    rawLogs: [
      'Firewall ALLOW TCP 10.30.2.20 -> 198.51.100.24:22 bytes_out=1482910200',
      'ThreatIntel/CMDB: 198.51.100.24 = Passerelle SFTP Cabinet Audit B2B (RITM-8810)',
      'File Integrity: export_fec_sftp.sh checksum matches signed Git repository commit',
    ],
    playbookSteps: [
      'Rechercher 198.51.100.24 dans la Threat Intel',
      'Vérifier la légitimité du compte svc_compta_export et du script cron',
      'Confirmer qu’aucune isolation n’est nécessaire',
      'Clôturer en Faux Positif (flux métier récurrent autorisé)',
    ],
    groundTruth: 'false_positive',
    requiresIsolation: false,
    explanation:
      'Faux Positif : export comptable mensuel chiffré via SFTP vers le serveur partenaire référencé (198.51.100.24, RITM-8810) par un script cron signé.',
    xpReward: 35,
  },
  {
    id: 'SOC-905',
    timestamp: '09:38:40 UTC',
    severity: 'Critique',
    ruleName: 'Voyage impossible Entra ID + Règle boîte de réception suspecte',
    mitreId: 'T1539',
    host: 'EntraID / M365 Cloud',
    user: 'c.dubois@cyberland.fr',
    sourceIp: '91.214.124.78',
    destination: 'login-microsoftonline-auth.co → Exchange Online',
    processTree: [
      '09:35:02 — Clic lien phishing : login-microsoftonline-auth.co (Evilginx2)',
      '09:36:18 — Connexion M365 réussie depuis 91.214.124.78 (Cookie MFA volé)',
      '09:37:55 — New-InboxRule "Archive_Auto" : Déplace tous les emails "Facture" vers RSS Feeds',
    ],
    rawLogs: [
      'EntraID SigninLogs: User=c.dubois IP=91.214.124.78 Location=Offshore_VPS RiskLevel=High (Paris -> Offshore en 4 min)',
      'UnifiedAuditLog: Operation=New-InboxRule Parameters="MarkAsRead=True, MoveToFolder=RSS Feeds, SubjectContains=Virement"',
      'ProxyLog: Referer=https://login-microsoftonline-auth.co/common/oauth2',
    ],
    playbookSteps: [
      'Vérifier 91.214.124.78 et login-microsoftonline-auth.co dans la Threat Intel',
      'Constater la règle de persistance Exchange (New-InboxRule)',
      'Activer le confinement (révocation des sessions Entra ID + suppression règle)',
      'Clôturer en Vrai Positif critique (compromission BEC / AiTM)',
    ],
    groundTruth: 'true_positive',
    requiresIsolation: true,
    explanation:
      'Vrai Positif critique : attaque phishing AiTM (Evilginx2) sur 91.214.124.78 avec vol de cookie de session MFA et création d’une règle de boîte de réception BEC.',
    xpReward: 45,
  },
];

interface ResolvedCase {
  verdict: 'true_positive' | 'false_positive';
  isolated: boolean;
  correct: boolean;
  mttrSec: number;
}

export const SocAlertQueueSim: React.FC<SocAlertQueueSimProps> = ({ onCompleteLab }) => {
  const [selectedId, setSelectedId] = useState<string>(SOC_ALERTS[0].id);
  const [ownedIds, setOwnedIds] = useState<Record<string, number>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<string, number[]>>({});
  const [isolatedHosts, setIsolatedHosts] = useState<Record<string, boolean>>({});
  const [resolved, setResolved] = useState<Record<string, ResolvedCase>>({});
  const [tiQuery, setTiQuery] = useState<string>('185.220.101.47');
  const [tiResult, setTiResult] = useState<ThreatIntelRecord | null>(null);
  const [tiNotFound, setTiNotFound] = useState<string | null>(null);
  const [verdictChoice, setVerdictChoice] = useState<'true_positive' | 'false_positive' | null>(null);
  const [analystNote, setAnalystNote] = useState<string>('');
  const [nowSec, setNowSec] = useState<number>(() => Math.floor(Date.now() / 1000));
  const [labCompletedAwarded, setLabCompletedAwarded] = useState(false);

  const selectedAlert = useMemo(
    () => SOC_ALERTS.find((a) => a.id === selectedId) ?? SOC_ALERTS[0],
    [selectedId]
  );

  useEffect(() => {
    const id = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const isOwned = Boolean(ownedIds[selectedAlert.id]);
  const caseResult = resolved[selectedAlert.id];
  const isIsolated = Boolean(isolatedHosts[selectedAlert.id]);
  const currentSteps = checkedSteps[selectedAlert.id] ?? [];

  const resolvedList = Object.values(resolved);
  const correctCount = resolvedList.filter((r) => r.correct).length;
  const accuracyPct =
    resolvedList.length > 0 ? Math.round((correctCount / resolvedList.length) * 100) : 100;
  const avgMttr =
    resolvedList.length > 0
      ? Math.round(resolvedList.reduce((sum, r) => sum + r.mttrSec, 0) / resolvedList.length)
      : 0;

  const handleSelectAlert = (alert: SocAlertTicket) => {
    playClick();
    setSelectedId(alert.id);
    setVerdictChoice(null);
    setAnalystNote('');
    setTiQuery(alert.sourceIp.startsWith('10.') && alert.destination.includes('185.220') ? '185.220.101.47' : alert.sourceIp);
    setTiResult(null);
    setTiNotFound(null);
  };

  const handleTakeOwnership = () => {
    playClick();
    setOwnedIds((prev) => ({ ...prev, [selectedAlert.id]: Math.floor(Date.now() / 1000) }));
  };

  const handleLookupThreatIntel = (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    playClick();
    const raw = (overrideQuery ?? tiQuery).trim().toLowerCase();
    if (!raw) return;
    setTiQuery(overrideQuery ?? tiQuery);
    const match = Object.values(THREAT_INTEL_DB).find(
      (rec) => rec.indicator.toLowerCase() === raw || raw.includes(rec.indicator.toLowerCase())
    );
    if (match) {
      setTiResult(match);
      setTiNotFound(null);
    } else {
      setTiResult(null);
      setTiNotFound(`Aucun IoC trouvé pour « ${raw} ». Essayez une IP, un domaine ou un hash présent dans les logs de l’alerte.`);
    }
  };

  const handleTogglePlaybookStep = (idx: number) => {
    playClick();
    setCheckedSteps((prev) => {
      const list = prev[selectedAlert.id] ?? [];
      return {
        ...prev,
        [selectedAlert.id]: list.includes(idx) ? list.filter((i) => i !== idx) : [...list, idx],
      };
    });
  };

  const handleToggleIsolation = () => {
    playClick();
    setIsolatedHosts((prev) => ({ ...prev, [selectedAlert.id]: !prev[selectedAlert.id] }));
  };

  const handleCloseCase = () => {
    if (!verdictChoice || caseResult) return;
    const startedAt = ownedIds[selectedAlert.id] ?? Math.floor(Date.now() / 1000);
    const mttrSec = Math.max(5, Math.floor(Date.now() / 1000) - startedAt);
    const verdictOk = verdictChoice === selectedAlert.groundTruth;
    const containmentOk = selectedAlert.requiresIsolation ? isIsolated : !isIsolated;
    const correct = verdictOk && containmentOk;

    if (correct) {
      playSuccess();
    } else {
      playError();
    }

    const nextResolved: Record<string, ResolvedCase> = {
      ...resolved,
      [selectedAlert.id]: {
        verdict: verdictChoice,
        isolated: isIsolated,
        correct,
        mttrSec,
      },
    };
    setResolved(nextResolved);

    const nextCorrectCount = Object.values(nextResolved).filter((r) => r.correct).length;
    if (nextCorrectCount >= 4 && !labCompletedAwarded) {
      setLabCompletedAwarded(true);
      onCompleteLab?.();
    }
  };

  const handleResetAll = () => {
    playClick();
    setOwnedIds({});
    setCheckedSteps({});
    setIsolatedHosts({});
    setResolved({});
    setVerdictChoice(null);
    setAnalystNote('');
    setTiResult(null);
    setTiNotFound(null);
  };

  const quickIocs = useMemo(() => {
    const list: string[] = [];
    if (selectedAlert.sourceIp) list.push(selectedAlert.sourceIp);
    Object.keys(THREAT_INTEL_DB).forEach((k) => {
      if (
        (selectedAlert.destination.includes(k) ||
          selectedAlert.hash === k ||
          selectedAlert.rawLogs.some((l) => l.includes(k))) &&
        !list.includes(k)
      ) {
        list.push(k);
      }
    });
    return list;
  }, [selectedAlert]);

  return (
    <div className="space-y-6">
      {/* Header & Live SOC Metrics */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono font-semibold text-action-deep dark:text-action">
            SOC Tier 1 / Tier 2 · File d’alertes &amp; Threat Intelligence
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            File d’alertes SOC interactive (Triage, IoC &amp; Playbooks)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Prenez en charge chaque alerte, enquêtez les IoC, appliquez le confinement si nécessaire et tranchez Vrai Positif vs Faux Positif.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 shrink-0">
          <div className="text-left">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">Traités</div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {resolvedList.length} / {SOC_ALERTS.length}
            </div>
          </div>
          <div className="text-left">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">Précision</div>
            <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {accuracyPct}%
            </div>
          </div>
          <div className="text-left">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">MTTR moyen</div>
            <div className="text-lg font-bold font-mono tabular-nums text-action-deep dark:text-action">
              {avgMttr > 0 ? `${avgMttr}s` : '—'}
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>
      </div>

      {/* Main 2-column SOC Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 4 cols: Alert Queue */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
              Boîte d’alertes SIEM ({SOC_ALERTS.length - resolvedList.length} ouvertes)
            </span>
            <span className="text-xs font-mono text-slate-600 dark:text-slate-400">SLA &lt; 15 min</span>
          </div>
          <div className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
            {SOC_ALERTS.map((alert) => {
              const active = alert.id === selectedAlert.id;
              const res = resolved[alert.id];
              const owned = Boolean(ownedIds[alert.id]);
              return (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => handleSelectAlert(alert)}
                  className={`w-full text-left p-4 transition-colors space-y-1.5 ${
                    active
                      ? 'bg-teal-50/80 dark:bg-teal-500/10 border-l-2 border-l-action-deep'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="font-bold text-slate-900 dark:text-white">{alert.id}</span>
                    <span
                      className={`font-semibold ${
                        alert.severity === 'Critique'
                          ? 'text-rose-700 dark:text-rose-400'
                          : alert.severity === 'Haute'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-sky-700 dark:text-sky-400'
                      }`}
                    >
                      {alert.severity} · {alert.mitreId}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {alert.ruleName}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
                    <span className="truncate">
                      {alert.host} · {alert.user}
                    </span>
                    {res ? (
                      <span
                        className={`font-bold shrink-0 ${
                          res.correct
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {res.correct ? 'Validé ✓' : 'À revoir'}
                      </span>
                    ) : owned ? (
                      <span className="text-amber-700 dark:text-amber-400 font-semibold shrink-0">
                        Assigné
                      </span>
                    ) : (
                      <span className="shrink-0">En attente</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right 8 cols: Investigation Workspace */}
        <section className="lg:col-span-8 space-y-5 min-w-0">
          {/* Case Header & Take Ownership */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-action-deep dark:text-action">{selectedAlert.id}</span>
                  <span>·</span>
                  <span>{selectedAlert.timestamp}</span>
                  <span>·</span>
                  <span>MITRE {selectedAlert.mitreId}</span>
                  <span>·</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    +{selectedAlert.xpReward} XP
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {selectedAlert.ruleName}
                </h3>
              </div>

              {!isOwned ? (
                <button
                  type="button"
                  onClick={handleTakeOwnership}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <UserCheck className="w-4 h-4" />
                  Prendre en charge le ticket
                </button>
              ) : (
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    {caseResult
                      ? `Clôturé en ${caseResult.mttrSec}s`
                      : `En cours · ${Math.max(0, nowSec - ownedIds[selectedAlert.id])}s`}
                  </span>
                </div>
              )}
            </div>

            {/* Key Entity Telemetry Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-200/70 dark:border-white/[0.06] text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400">Hôte / Actif</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedAlert.host}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Utilisateur</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedAlert.user}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">IP Source</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedAlert.sourceIp}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Destination</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 break-all">
                  {selectedAlert.destination}
                </div>
              </div>
            </div>

            {/* Process Tree & SIEM Logs */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-action-deep dark:text-action" />
                  Arbre de processus / Chronologie
                </div>
                <pre tabIndex={0} className="p-3.5 rounded-xl bg-slate-950 text-teal-200 text-xs font-mono overflow-x-auto leading-relaxed">
                  {selectedAlert.processTree.join('\n')}
                </pre>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FileSearch className="w-3.5 h-3.5 text-action-deep dark:text-action" />
                  Journaux SIEM / EDR bruts
                </div>
                <pre tabIndex={0} className="p-3.5 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap">
                  {selectedAlert.rawLogs.join('\n')}
                </pre>
              </div>
            </div>
          </div>

          {/* Threat Intelligence Lookup Engine */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-action-deep dark:text-action" />
                Console Threat Intelligence (VirusTotal · AbuseIPDB · CMDB)
              </h4>
              <div className="flex flex-wrap items-center gap-1.5">
                {quickIocs.map((ioc) => (
                  <button
                    key={ioc}
                    type="button"
                    onClick={() => handleLookupThreatIntel(undefined, ioc)}
                    className="px-2.5 py-1 text-xs font-mono font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/40 transition-colors"
                  >
                    Analyser {ioc.length > 22 ? `${ioc.slice(0, 18)}…` : ioc}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleLookupThreatIntel} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={tiQuery}
                aria-label="IP, domaine ou hash à analyser"
                onChange={(e) => setTiQuery(e.target.value)}
                placeholder="Collez une IP, un domaine ou un hash SHA256 à analyser..."
                className="flex-1 px-3.5 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-action-deep hover:bg-slate-800 dark:hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" />
                Vérifier l’IoC
              </button>
            </form>

            {tiResult && (
              <div
                className={`p-4 rounded-xl border text-xs space-y-2 ${
                  tiResult.verdict === 'Malveillant'
                    ? 'border-rose-300 dark:border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/25'
                    : tiResult.verdict === 'Suspect'
                      ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25'
                      : 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {tiResult.type} · {tiResult.indicator}
                  </span>
                  <span
                    className={`font-bold ${
                      tiResult.verdict === 'Malveillant'
                        ? 'text-rose-700 dark:text-rose-400'
                        : tiResult.verdict === 'Suspect'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {tiResult.verdict} — {tiResult.score}
                  </span>
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{tiResult.summary}</p>
                <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  {tiResult.asnOrSource} · Tags : {tiResult.tags.join(' · ')}
                </div>
              </div>
            )}

            {tiNotFound && (
              <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">{tiNotFound}</p>
            )}
          </div>

          {/* Playbook & Final Verdict */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Eye className="w-4 h-4 text-action-deep dark:text-action" />
                Playbook SOC &amp; Décision de clôture
              </h4>

              <button
                type="button"
                disabled={!isOwned || Boolean(caseResult)}
                onClick={handleToggleIsolation}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors disabled:opacity-50 ${
                  isIsolated
                    ? 'bg-rose-600 border-rose-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-rose-400'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {isIsolated ? `Actif confiné / isolé (${selectedAlert.host})` : `Isoler / Confiner ${selectedAlert.host}`}
              </button>
            </div>

            {!isOwned && (
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <Play className="w-3.5 h-3.5 text-action-deep shrink-0" />
                Cliquez d’abord sur « Prendre en charge le ticket » pour démarrer votre MTTR et activer les actions de réponse.
              </div>
            )}

            <div className="space-y-2">
              {selectedAlert.playbookSteps.map((step, idx) => {
                const checked = currentSteps.includes(idx);
                return (
                  <label
                    key={idx}
                    className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      disabled={!isOwned || Boolean(caseResult)}
                      checked={checked}
                      onChange={() => handleTogglePlaybookStep(idx)}
                      className="mt-0.5 rounded border-slate-300 text-action-deep focus:ring-teal-500"
                    />
                    <span className={checked ? 'line-through text-slate-400' : ''}>{step}</span>
                  </label>
                );
              })}
            </div>

            {/* Verdict Selector */}
            <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.06] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!isOwned || Boolean(caseResult)}
                  onClick={() => {
                    playClick();
                    setVerdictChoice('true_positive');
                  }}
                  className={`p-3 rounded-xl border text-left transition-colors disabled:opacity-50 ${
                    verdictChoice === 'true_positive'
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-900 dark:text-rose-200'
                      : 'border-slate-200 dark:border-slate-700 hover:border-rose-400 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                    Vrai Positif (True Positive)
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Activité malveillante confirmée — confinement et escalade requis.
                  </div>
                </button>

                <button
                  type="button"
                  disabled={!isOwned || Boolean(caseResult)}
                  onClick={() => {
                    playClick();
                    setVerdictChoice('false_positive');
                  }}
                  className={`p-3 rounded-xl border text-left transition-colors disabled:opacity-50 ${
                    verdictChoice === 'false_positive'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Faux Positif (False Positive)
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Activité métier ou sécurité autorisée — aucune isolation requise.
                  </div>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  disabled={!isOwned || Boolean(caseResult)}
                  value={analystNote}
                  aria-label="Note de clôture analyste"
                  onChange={(e) => setAnalystNote(e.target.value)}
                  placeholder="Note de clôture analyste (optionnel : ex. IP C2 confirmée, poste isolé)..."
                  className="flex-1 px-3.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50"
                />
                <button
                  type="button"
                  disabled={!isOwned || !verdictChoice || Boolean(caseResult)}
                  onClick={handleCloseCase}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-action-deep hover:bg-teal-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Clôturer le ticket
                </button>
              </div>
            </div>

            {/* Post-verdict Debrief */}
            {caseResult && (
              <div
                className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                  caseResult.correct
                    ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                    : 'border-rose-300 dark:border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  {caseResult.correct ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Décision exacte (+{selectedAlert.xpReward} XP) · MTTR {caseResult.mttrSec}s
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-500" />
                      Décision ou action de confinement incorrecte
                    </>
                  )}
                </div>
                <p className="leading-relaxed opacity-95">{selectedAlert.explanation}</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
