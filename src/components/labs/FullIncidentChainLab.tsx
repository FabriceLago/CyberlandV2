import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Network,
  Play,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { sanitizeFilenameSlug } from '../../utils/safeExport';
import { playClick, playError, playSuccess, playVictory } from '../../utils/sound';

interface FullIncidentChainLabProps {
  onCompleteIncident?: (xp: number) => void;
}

type IncidentPhase = 1 | 2 | 3 | 4;

interface SiemLogRow {
  id: string;
  time: string;
  source: 'Microsoft Sentinel' | 'Suricata IPS' | 'Nginx WAF';
  severity: 'Critical' | 'High' | 'Info';
  srcIp: string;
  dstIp: string;
  sid?: number;
  summary: string;
  isAttack: boolean;
}

const SIEM_LOGS: SiemLogRow[] = [
  {
    id: 'LOG-01',
    time: '09:14:02 UTC',
    source: 'Nginx WAF',
    severity: 'Info',
    srcIp: '10.20.1.44',
    dstIp: '10.20.4.18',
    summary: 'GET /api/v1/health HTTP/1.1 → 200 OK (Sonde interne)',
    isAttack: false,
  },
  {
    id: 'LOG-02',
    time: '09:14:19 UTC',
    source: 'Suricata IPS',
    severity: 'Critical',
    srcIp: '185.220.101.47',
    dstIp: '10.20.4.18',
    sid: 1000042,
    summary: 'SQLi UNION SELECT sur /api/v1/export?id=1%20UNION%20SELECT (Mode IDS Passif : non bloqué)',
    isAttack: true,
  },
  {
    id: 'LOG-03',
    time: '09:14:41 UTC',
    source: 'Microsoft Sentinel',
    severity: 'High',
    srcIp: '10.20.4.18',
    dstIp: '185.220.101.47',
    summary: 'Processus enfant suspect curl/bash lancé par www-data sur srv-web-02 (10.20.4.18)',
    isAttack: true,
  },
  {
    id: 'LOG-04',
    time: '09:15:05 UTC',
    source: 'Suricata IPS',
    severity: 'Critical',
    srcIp: '10.20.4.18',
    dstIp: '185.220.101.47',
    sid: 1000088,
    summary: 'Exfiltration DNS suspecte (entropie élevée) vers c2-exfil.evil.test (TXT/A)',
    isAttack: true,
  },
  {
    id: 'LOG-05',
    time: '09:15:12 UTC',
    source: 'Microsoft Sentinel',
    severity: 'Info',
    srcIp: '10.20.2.10',
    dstIp: '10.20.4.18',
    summary: 'Connexion HTTPS légitime tableau de bord admin (MFA validé)',
    isAttack: false,
  },
];

interface SnifferFrame {
  no: number;
  time: string;
  src: string;
  dst: string;
  proto: 'TLSv1.3' | 'HTTP' | 'DNS';
  length: number;
  info: string;
  headers: string[];
  asciiPayload: string;
  isExfil: boolean;
}

const SNIFFER_FRAMES: SnifferFrame[] = [
  {
    no: 141,
    time: '09:14:02.118',
    src: '10.20.1.44',
    dst: '10.20.4.18',
    proto: 'TLSv1.3',
    length: 512,
    info: 'Application Data · Healthcheck chiffré',
    headers: ['L2 Ethernet: aa:11:22:33:44:01 -> bb:cc:dd:ee:04:18', 'L3 IPv4: 10.20.1.44 -> 10.20.4.18', 'L4 TCP: 51822 -> 443 [ACK]'],
    asciiPayload: '[Flux chiffré TLS 1.3 · AEAD AES-256-GCM]',
    isExfil: false,
  },
  {
    no: 142,
    time: '09:14:19.402',
    src: '185.220.101.47',
    dst: '10.20.4.18',
    proto: 'HTTP',
    length: 694,
    info: 'GET /api/v1/export?id=1%20UNION%20SELECT%20table_name',
    headers: ['L3 IPv4: 185.220.101.47 -> 10.20.4.18', 'L4 TCP: 48219 -> 80 [PSH, ACK]', 'L7 HTTP: User-Agent: sqlmap/1.8'],
    asciiPayload: 'GET /api/v1/export?id=1 UNION SELECT table_name FROM information_schema.tables HTTP/1.1',
    isExfil: false,
  },
  {
    no: 143,
    time: '09:15:05.877',
    src: '10.20.4.18',
    dst: '185.220.101.47',
    proto: 'DNS',
    length: 148,
    info: 'Standard query A ZGF0YS1jbGllbnRz.c2-exfil.evil.test',
    headers: ['L3 IPv4: 10.20.4.18 -> 185.220.101.47', 'L4 UDP: 54911 -> 53', 'L7 DNS Query: ZGF0YS1jbGllbnRz.c2-exfil.evil.test (Type A)'],
    asciiPayload: 'Sous-domaine Base64 : ZGF0YS1jbGllbnRz  ==>  Décodé UTF-8 : "data-clients"',
    isExfil: true,
  },
  {
    no: 144,
    time: '09:15:12.011',
    src: '10.20.2.10',
    dst: '10.20.4.18',
    proto: 'TLSv1.3',
    length: 420,
    info: 'Client Hello (SNI: portal.cyberland.local)',
    headers: ['L3 IPv4: 10.20.2.10 -> 10.20.4.18', 'L4 TCP: 60120 -> 443 [PSH, ACK]'],
    asciiPayload: '[Session TLS 1.3 légitime · portal.cyberland.local]',
    isExfil: false,
  },
];

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const FullIncidentChainLab: React.FC<FullIncidentChainLabProps> = ({
  onCompleteIncident,
}) => {
  const [phase, setPhase] = useState<IncidentPhase>(1);
  const [completedPhases, setCompletedPhases] = useState<IncidentPhase[]>([]);
  const [xpAwarded, setXpAwarded] = useState(false);

  // Phase 1: SIEM / KQL detection
  const [kqlFilter, setKqlFilter] = useState('Severity == "Critical"');
  const [selectedHost, setSelectedHost] = useState('');
  const [selectedAttackerIp, setSelectedAttackerIp] = useState('');
  const [phase1Error, setPhase1Error] = useState<string | null>(null);

  // Phase 2: Network Sniffer PCAP
  const [selectedFrameNo, setSelectedFrameNo] = useState<number>(141);
  const [decodedExfilChoice, setDecodedExfilChoice] = useState('');
  const [phase2Error, setPhase2Error] = useState<string | null>(null);

  // Phase 3: Firewall & EDR Containment
  const [ruleBlockAttacker, setRuleBlockAttacker] = useState(false);
  const [ruleSinkholeDns, setRuleSinkholeDns] = useState(false);
  const [ruleIsolateHost, setRuleIsolateHost] = useState(false);
  const [ruleDropAllHttps, setRuleDropAllHttps] = useState(false);
  const [trafficTested, setTrafficTested] = useState(false);
  const [phase3Error, setPhase3Error] = useState<string | null>(null);

  // Phase 4: Post-Mortem Report
  const [analystNotes, setAnalystNotes] = useState(
    'Passer Suricata en mode IPS inline (drop SID 1000042/1000088), corriger /api/v1/export avec requêtes SQL préparées, et forcer la résolution DNS interne uniquement.'
  );
  const [exportedFormat, setExportedFormat] = useState<'md' | 'json' | null>(null);

  const filteredLogs = useMemo(() => {
    const q = kqlFilter.trim().toLowerCase();
    if (!q || q.includes('all')) return SIEM_LOGS;
    if (q.includes('critical')) return SIEM_LOGS.filter((l) => l.severity === 'Critical');
    if (q.includes('high')) return SIEM_LOGS.filter((l) => l.severity === 'Critical' || l.severity === 'High');
    if (q.includes('185.220')) return SIEM_LOGS.filter((l) => l.srcIp.includes('185.220') || l.dstIp.includes('185.220'));
    return SIEM_LOGS.filter(
      (l) =>
        l.summary.toLowerCase().includes(q) ||
        l.srcIp.includes(q) ||
        l.dstIp.includes(q) ||
        l.source.toLowerCase().includes(q)
    );
  }, [kqlFilter]);

  const activeFrame = SNIFFER_FRAMES.find((f) => f.no === selectedFrameNo) ?? SNIFFER_FRAMES[0];

  const markPhaseDone = (p: IncidentPhase) => {
    setCompletedPhases((prev) => (prev.includes(p) ? prev : [...prev, p]));
  };

  const handleValidatePhase1 = () => {
    if (selectedHost === '10.20.4.18' && selectedAttackerIp === '185.220.101.47') {
      playSuccess();
      setPhase1Error(null);
      markPhaseDone(1);
      setPhase(2);
    } else {
      playError();
      setPhase1Error(
        'Vérifiez les lignes Critical : l’IP externe attaquante est 185.220.101.47 et le serveur web interne compromis est 10.20.4.18.'
      );
    }
  };

  const handleValidatePhase2 = () => {
    if (selectedFrameNo === 143 && decodedExfilChoice === 'data-clients') {
      playSuccess();
      setPhase2Error(null);
      markPhaseDone(2);
      setPhase(3);
    } else {
      playError();
      setPhase2Error(
        'Sélectionnez la trame DNS #143 vers c2-exfil.evil.test et relevez la valeur Base64 décodée ("data-clients").'
      );
    }
  };

  const handleTestContainment = () => {
    setTrafficTested(true);
    if (ruleDropAllHttps) {
      playError();
      setPhase3Error(
        'Incident de production ! Bloquer tout le port 443 coupe les utilisateurs légitimes. Retirez cette règle trop large.'
      );
      return;
    }
    if (ruleBlockAttacker && ruleSinkholeDns && ruleIsolateHost) {
      playSuccess();
      setPhase3Error(null);
      markPhaseDone(3);
      setPhase(4);
      if (!xpAwarded) {
        setXpAwarded(true);
        playVictory();
        onCompleteIncident?.(150);
      }
    } else {
      playError();
      setPhase3Error(
        'Confinement incomplet : activez le blocage de 185.220.101.47, le sinkhole DNS de c2-exfil.evil.test et l’isolation EDR de srv-web-02.'
      );
    }
  };

  const incidentReportObject = useMemo(
    () => ({
      incidentId: 'INC-2026-MAREE-NOIRE',
      severity: 'CRITICAL',
      status: completedPhases.includes(3) ? 'CONTAINED_AND_RESOLVED' : 'IN_PROGRESS',
      mitreAttack: ['T1190 Exploit Public-Facing Application (SQLi)', 'T1048.003 Exfiltration Over Alternative Protocol (DNS)'],
      iocs: {
        attackerIp: '185.220.101.47',
        compromisedHost: 'srv-web-02 (10.20.4.18)',
        c2Domain: 'c2-exfil.evil.test',
        suricataSids: [1000042, 1000088],
        exfiltratedPayload: 'data-clients (Base64: ZGF0YS1jbGllbnRz)',
      },
      containmentActions: [
        'ACL Pare-feu : DROP 185.220.101.47 (Entrée + Sortie)',
        'DNS Sinkhole : blocage du domaine c2-exfil.evil.test',
        'EDR : isolation réseau de srv-web-02 + révocation des sessions actives',
        'Disponibilité : trafic HTTPS 443 légitime préservé sans coupure',
      ],
      recommendations: analystNotes.trim(),
      generatedAt: new Date().toISOString(),
    }),
    [completedPhases, analystNotes]
  );

  const handleExportReport = (format: 'md' | 'json') => {
    playSuccess();
    markPhaseDone(4);
    setExportedFormat(format);
    if (format === 'json') {
      downloadFile(
        `${sanitizeFilenameSlug('rapport-incident-maree-noire')}.json`,
        JSON.stringify(incidentReportObject, null, 2),
        'application/json;charset=utf-8'
      );
    } else {
      const md = [
        `# Rapport d'Incident SOC — ${incidentReportObject.incidentId}`,
        '',
        `- **Gravité :** ${incidentReportObject.severity}`,
        `- **Statut :** ${incidentReportObject.status}`,
        `- **Techniques MITRE ATT&CK :** ${incidentReportObject.mitreAttack.join(' · ')}`,
        '',
        '## Indicateurs de compromission (IOC)',
        `- IP attaquante / C2 : \`${incidentReportObject.iocs.attackerIp}\``,
        `- Hôte compromis : \`${incidentReportObject.iocs.compromisedHost}\``,
        `- Domaine d'exfiltration : \`${incidentReportObject.iocs.c2Domain}\``,
        `- Signatures Suricata : \`SID ${incidentReportObject.iocs.suricataSids.join(', ')}\``,
        `- Données exfiltrées détectées : \`${incidentReportObject.iocs.exfiltratedPayload}\``,
        '',
        '## Actions de confinement exécutées',
        ...incidentReportObject.containmentActions.map((a) => `- ${a}`),
        '',
        '## Recommandations de remédiation',
        incidentReportObject.recommendations,
      ].join('\n');
      downloadFile(
        `${sanitizeFilenameSlug('rapport-incident-maree-noire')}.md`,
        md,
        'text/markdown;charset=utf-8'
      );
    }
    window.setTimeout(() => setExportedFormat(null), 2500);
  };

  const phasesMeta: { id: IncidentPhase; title: string; tool: string }[] = [
    { id: 1, title: '1. Détection SIEM', tool: 'Sentinel KQL & Suricata' },
    { id: 2, title: '2. Analyse Paquets', tool: 'Network Sniffer PCAP' },
    { id: 3, title: '3. Confinement', tool: 'Pare-feu ACL & EDR' },
    { id: 4, title: '4. Rapport SOC', tool: 'Export Post-Mortem' },
  ];

  return (
    <section className="space-y-6">
      {/* Header & 4-Phase Stepper */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-action-deep dark:text-action">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>CHAÎNE D’INCIDENT COMPLÈTE DE A À Z · INC-2026-MAREE-NOIRE</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              Opération Marée Noire : SQLi → Exfiltration DNS → Confinement
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              Enchaînez les 4 étapes réelles d’un analyste SOC : détectez l’alerte dans Sentinel/Suricata, décodez la
              trame réseau exfiltrée, déployez les règles de confinement sans couper la production, puis exportez le
              rapport post-mortem.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-right shrink-0">
            <div className="text-xs font-mono uppercase text-slate-600 dark:text-slate-400">Progression chaîne</div>
            <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-teal-300">
              {completedPhases.length} / 4 phases
              {xpAwarded && <span className="ml-2 text-xs text-amber-700 dark:text-reward">+150 XP</span>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {phasesMeta.map((p) => {
            const done = completedPhases.includes(p.id);
            const active = phase === p.id;
            const locked = p.id > 1 && !completedPhases.includes((p.id - 1) as IncidentPhase) && !done;
            return (
              <button
                key={p.id}
                type="button"
                disabled={locked}
                onClick={() => {
                  playClick();
                  setPhase(p.id);
                }}
                className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-action-deep text-white border-action-deep dark:bg-action dark:text-slate-950 dark:border-action'
                    : done
                      ? 'bg-amber-50 dark:bg-reward/10 border-amber-300 dark:border-reward/40 text-amber-900 dark:text-reward'
                      : locked
                        ? 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 text-slate-400 opacity-60 cursor-not-allowed'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span>{p.title}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                </div>
                <div className={`text-xs mt-0.5 ${active ? 'opacity-90' : 'opacity-75'}`}>{p.tool}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* PHASE 1: SENTINEL KQL & SURICATA DETECTION */}
      {phase === 1 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Radar className="w-5 h-5 text-action-deep dark:text-action shrink-0" />
              <span>Phase 1 · Triage Microsoft Sentinel (KQL) &amp; Suricata</span>
            </h3>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {['Severity == "Critical"', 'Severity == "High"', '185.220.101.47', 'all'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    playClick();
                    setKqlFilter(preset);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-teal-500 whitespace-nowrap shrink-0"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-950 px-3.5 py-2.5 font-mono text-xs text-teal-300">
            <Terminal className="w-4 h-4 shrink-0 text-action" />
            <span className="text-slate-400 shrink-0">SecurityAlert | where</span>
            <input
              type="text"
              aria-label="Filtre KQL"
              value={kqlFilter}
              onChange={(e) => setKqlFilter(e.target.value)}
              className="flex-1 min-w-0 bg-transparent text-teal-200 focus:outline-none"
            />
          </div>

          <div tabIndex={0} className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-mono uppercase text-xs">
                <tr>
                  <th className="px-3.5 py-2.5">Heure</th>
                  <th className="px-3.5 py-2.5">Source</th>
                  <th className="px-3.5 py-2.5">Gravité</th>
                  <th className="px-3.5 py-2.5">Src → Dst</th>
                  <th className="px-3.5 py-2.5">Événement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="bg-white dark:bg-slate-900">
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-slate-600 dark:text-slate-400 tabular-nums">{log.time}</td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap font-semibold text-slate-800 dark:text-slate-200">
                      {log.source}
                    </td>
                    <td
                      className={`px-3.5 py-2.5 whitespace-nowrap font-bold ${
                        log.severity === 'Critical'
                          ? 'text-rose-700 dark:text-rose-400'
                          : log.severity === 'High'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {log.severity}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-action-deep dark:text-teal-300">
                      {log.srcIp} → {log.dstIp}
                    </td>
                    <td className="px-3.5 py-2.5 font-sans text-slate-700 dark:text-slate-300">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <label htmlFor="p1-attacker" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                1. Quelle est l’adresse IP externe de l’attaquant / C2 ?
              </label>
              <select
                id="p1-attacker"
                value={selectedAttackerIp}
                onChange={(e) => setSelectedAttackerIp(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="">-- Sélectionner l’IP attaquante --</option>
                <option value="10.20.1.44">10.20.1.44 (Sonde interne)</option>
                <option value="185.220.101.47">185.220.101.47 (Externe SQLi + C2)</option>
                <option value="10.20.2.10">10.20.2.10 (Poste admin MFA)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="p1-host" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                2. Quel serveur interne a été compromis ?
              </label>
              <select
                id="p1-host"
                value={selectedHost}
                onChange={(e) => setSelectedHost(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="">-- Sélectionner le serveur compromis --</option>
                <option value="10.20.4.18">10.20.4.18 (srv-web-02)</option>
                <option value="10.20.1.44">10.20.1.44 (probe-health)</option>
                <option value="10.20.2.10">10.20.2.10 (admin-workstation)</option>
              </select>
            </div>
          </div>

          {phase1Error && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{phase1Error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleValidatePhase1}
              className="inline-flex items-center gap-2 rounded-xl bg-action-deep hover:bg-teal-800 dark:bg-action dark:hover:bg-teal-300 text-white dark:text-slate-950 px-5 py-2.5 text-xs font-bold whitespace-nowrap shrink-0"
            >
              <span>Valider les IOC &amp; Ouvrir le Sniffer</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: NETWORK SNIFFER PCAP */}
      {phase === 2 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Network className="w-5 h-5 text-action-deep dark:text-action shrink-0" />
            <span>Phase 2 · Capture Réseau sur srv-web-02 (10.20.4.18)</span>
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs uppercase">
                  <tr>
                    <th className="px-3 py-2">No.</th>
                    <th className="px-3 py-2">Proto</th>
                    <th className="px-3 py-2">Src → Dst</th>
                    <th className="px-3 py-2">Info</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {SNIFFER_FRAMES.map((frame) => {
                    const selected = frame.no === selectedFrameNo;
                    return (
                      <tr
                        key={frame.no}
                        tabIndex={0}
                        aria-current={selected}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && e.target === e.currentTarget) e.currentTarget.click();
                        }}
                        onClick={() => {
                          playClick();
                          setSelectedFrameNo(frame.no);
                        }}
                        className={`cursor-pointer transition-colors ${
                          selected
                            ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-950 dark:text-teal-100'
                            : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <td className="px-3 py-2.5 tabular-nums font-bold">#{frame.no}</td>
                        <td className="px-3 py-2.5 font-semibold">{frame.proto}</td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          {frame.src} → {frame.dst}
                        </td>
                        <td className="px-3 py-2.5 font-sans">{frame.info}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-slate-950 text-slate-100 p-4 space-y-3 font-mono text-xs">
              <div className="text-action font-bold">
                Décodage Trame #{activeFrame.no} ({activeFrame.proto} · {activeFrame.length} octets)
              </div>
              <ul className="space-y-1 text-xs text-slate-300">
                {activeFrame.headers.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 text-xs text-emerald-300 break-words">
                {activeFrame.asciiPayload}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label htmlFor="p2-exfil" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Cliquez sur la trame d’exfiltration DNS puis identifiez la donnée exfiltrée en Base64 :
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <select
                id="p2-exfil"
                value={decodedExfilChoice}
                onChange={(e) => setDecodedExfilChoice(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="">-- Choisir le nom décodé --</option>
                <option value="health-ok">health-ok</option>
                <option value="data-clients">data-clients</option>
                <option value="portal-login">portal-login</option>
              </select>
              <button
                type="button"
                onClick={handleValidatePhase2}
                className="inline-flex items-center gap-2 rounded-xl bg-action-deep hover:bg-teal-800 dark:bg-action dark:hover:bg-teal-300 text-white dark:text-slate-950 px-5 py-2.5 text-xs font-bold text-start"
              >
                <span>Confirmer la preuve PCAP &amp; Passer au Pare-feu</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>

          {phase2Error && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{phase2Error}</span>
            </div>
          )}
        </div>
      )}

      {/* PHASE 3: FIREWALL & EDR CONTAINMENT */}
      {phase === 3 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>Phase 3 · Déployer le Confinement (Pare-feu ACL + DNS + EDR)</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Activez exactement les mesures qui stoppent l’attaquant et l’exfiltration tout en maintenant le service
            HTTPS légitime des clients en ligne.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              {
                id: 'fw-ip',
                checked: ruleBlockAttacker,
                toggle: () => setRuleBlockAttacker((v) => !v),
                title: 'ACL Pare-feu : DROP 185.220.101.47 (IN & OUT)',
                desc: 'Coupe immédiatement toute connexion entrante et sortante avec l’IP C2.',
              },
              {
                id: 'dns-sink',
                checked: ruleSinkholeDns,
                toggle: () => setRuleSinkholeDns((v) => !v),
                title: 'DNS Sinkhole : bloquer c2-exfil.evil.test',
                desc: 'Empêche toute nouvelle exfiltration par sous-domaine DNS.',
              },
              {
                id: 'edr-iso',
                checked: ruleIsolateHost,
                toggle: () => setRuleIsolateHost((v) => !v),
                title: 'EDR : isoler srv-web-02 (10.20.4.18) & révoquer sessions',
                desc: 'Stoppe les mouvements latéraux tout en gardant la RAM intacte pour le forensics.',
              },
              {
                id: 'fw-443',
                checked: ruleDropAllHttps,
                toggle: () => setRuleDropAllHttps((v) => !v),
                title: 'ACL Globale : DROP TCP 443 sur tout le réseau',
                desc: 'Attention : bloque également tous les clients légitimes du portail HTTPS.',
              },
            ].map((item) => (
              <label
                key={item.id}
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                  item.checked
                    ? 'bg-teal-50 dark:bg-teal-950/30 border-teal-500 dark:border-action'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                }`}
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => {
                    playClick();
                    item.toggle();
                  }}
                  className="mt-1 accent-action-deep"
                />
                <span className="space-y-0.5">
                  <span className="block font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400">{item.desc}</span>
                </span>
              </label>
            ))}
          </div>

          {trafficTested && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div
                className={`rounded-xl border p-3 ${
                  ruleBlockAttacker
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300'
                }`}
              >
                Trafic C2 185.220.101.47 : {ruleBlockAttacker ? 'DROP ✓' : 'PASSE ENCORE ✗'}
              </div>
              <div
                className={`rounded-xl border p-3 ${
                  ruleSinkholeDns
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300'
                }`}
              >
                Tunnel DNS exfil : {ruleSinkholeDns ? 'BLOQUÉ ✓' : 'FUITE ACTIVE ✗'}
              </div>
              <div
                className={`rounded-xl border p-3 ${
                  !ruleDropAllHttps
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300'
                }`}
              >
                Clients HTTPS 443 : {!ruleDropAllHttps ? 'EN LIGNE ✓' : 'COUPURE PROD ✗'}
              </div>
            </div>
          )}

          {phase3Error && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{phase3Error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleTestContainment}
              className="inline-flex items-center gap-2 rounded-xl bg-action-deep hover:bg-teal-800 text-white px-5 py-2.5 text-xs font-bold whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 shrink-0" />
              <span>Tester les règles &amp; Générer le rapport SOC</span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 4: POST-MORTEM REPORT EXPORT */}
      {phase === 4 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-action-deep dark:text-action shrink-0" />
              <span>Phase 4 · Rapport d’Incident Post-Mortem (Prêt à exporter)</span>
            </h3>
            <span className="font-mono text-xs font-bold text-amber-700 dark:text-reward">
              INCIDENT CONFINÉ · +150 XP
            </span>
          </div>

          <div className="space-y-2">
            <label htmlFor="p4-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Recommandations de remédiation durable (incluses dans l’export)
            </label>
            <textarea
              id="p4-notes"
              rows={3}
              value={analystNotes}
              onChange={(e) => setAnalystNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>

          <pre tabIndex={0} className="rounded-xl bg-slate-950 text-teal-200 p-4 font-mono text-xs overflow-x-auto max-h-72">
            {JSON.stringify(incidentReportObject, null, 2)}
          </pre>

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => handleExportReport('md')}
              className="inline-flex items-center gap-2 rounded-xl bg-action-deep hover:bg-teal-800 dark:bg-action dark:hover:bg-teal-300 text-white dark:text-slate-950 px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{exportedFormat === 'md' ? 'Rapport Markdown téléchargé' : 'Exporter Rapport (.md)'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportReport('json')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{exportedFormat === 'json' ? 'Export JSON téléchargé' : 'Exporter IOC / SIEM (.json)'}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
