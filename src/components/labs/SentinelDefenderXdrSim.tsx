import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Code2,
  Database,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Workflow,
  Zap,
} from 'lucide-react';
import { playClick, playError, playPacket, playSuccess } from '../../utils/sound';

interface SentinelDefenderXdrSimProps {
  onCompleteLab?: () => void;
}

type PortalTab = 'kql' | 'incident' | 'analytic' | 'soar';

type KqlTableName =
  | 'SigninLogs'
  | 'DeviceProcessEvents'
  | 'DeviceNetworkEvents'
  | 'EmailEvents';

type LogRow = Record<string, string | number>;

const KQL_TABLES: Record<KqlTableName, LogRow[]> = {
  SigninLogs: [
    {
      TimeGenerated: '2026-12-01T08:12:04Z',
      UserPrincipalName: 'claire.dupont@cyberland.fr',
      IPAddress: '185.220.101.47',
      Location: 'RU',
      AppDisplayName: 'Microsoft Office 365',
      ResultType: '50126',
      Status: 'FailedPassword',
    },
    {
      TimeGenerated: '2026-12-01T08:12:19Z',
      UserPrincipalName: 'marc.lefevre@cyberland.fr',
      IPAddress: '185.220.101.47',
      Location: 'RU',
      AppDisplayName: 'Microsoft Office 365',
      ResultType: '50126',
      Status: 'FailedPassword',
    },
    {
      TimeGenerated: '2026-12-01T08:12:34Z',
      UserPrincipalName: 'julie.martin@cyberland.fr',
      IPAddress: '185.220.101.47',
      Location: 'RU',
      AppDisplayName: 'Microsoft Office 365',
      ResultType: '50126',
      Status: 'FailedPassword',
    },
    {
      TimeGenerated: '2026-12-01T08:14:02Z',
      UserPrincipalName: 'claire.dupont@cyberland.fr',
      IPAddress: '185.220.101.47',
      Location: 'RU',
      AppDisplayName: 'Microsoft Exchange Online',
      ResultType: '0',
      Status: 'Success (AiTM Session Replay)',
    },
    {
      TimeGenerated: '2026-12-01T08:15:11Z',
      UserPrincipalName: 'admin.soc@cyberland.fr',
      IPAddress: '81.64.22.10',
      Location: 'FR',
      AppDisplayName: 'Azure Portal',
      ResultType: '0',
      Status: 'Success (MFA FIDO2)',
    },
    {
      TimeGenerated: '2026-12-01T08:18:45Z',
      UserPrincipalName: 'paul.bernard@cyberland.fr',
      IPAddress: '81.64.22.10',
      Location: 'FR',
      AppDisplayName: 'Microsoft Teams',
      ResultType: '0',
      Status: 'Success',
    },
  ],
  EmailEvents: [
    {
      TimeGenerated: '2026-12-01T08:10:12Z',
      RecipientEmailAddress: 'claire.dupont@cyberland.fr',
      SenderFromAddress: 'billing@pay-verify-eu.xyz',
      Subject: 'URGENT: Facture impayée Q4 - Action immédiate',
      DeliveryAction: 'Delivered',
      AttachmentName: 'Facture_Urgente_Q4.docm',
      ThreatTypes: 'Phish',
    },
    {
      TimeGenerated: '2026-12-01T08:11:03Z',
      RecipientEmailAddress: 'marc.lefevre@cyberland.fr',
      SenderFromAddress: 'billing@pay-verify-eu.xyz',
      Subject: 'URGENT: Facture impayée Q4 - Action immédiate',
      DeliveryAction: 'Blocked',
      AttachmentName: 'Facture_Urgente_Q4.docm',
      ThreatTypes: 'Phish',
    },
    {
      TimeGenerated: '2026-12-01T08:16:22Z',
      RecipientEmailAddress: 'rh@cyberland.fr',
      SenderFromAddress: 'no-reply@urssaf.fr',
      Subject: 'Attestation mensuelle disponible',
      DeliveryAction: 'Delivered',
      AttachmentName: 'none',
      ThreatTypes: 'None',
    },
  ],
  DeviceProcessEvents: [
    {
      TimeGenerated: '2026-12-01T08:15:08Z',
      DeviceName: 'WKS-FIN-04',
      AccountName: 'claire.dupont',
      InitiatingProcessFileName: 'WINWORD.EXE',
      FileName: 'powershell.exe',
      ProcessCommandLine:
        'powershell.exe -nop -w hidden -enc JABjAD0ATgBlAHcALQBPAGIAagBlAGMAdAA=',
      SHA256: '9f86d081884c7d659a2feaa0c55ad015',
    },
    {
      TimeGenerated: '2026-12-01T08:15:42Z',
      DeviceName: 'WKS-FIN-04',
      AccountName: 'claire.dupont',
      InitiatingProcessFileName: 'powershell.exe',
      FileName: 'nltest.exe',
      ProcessCommandLine: 'nltest.exe /dclist:corp.cyberland.local',
      SHA256: '4b227777d4dd1fc61c6f884f48641d02',
    },
    {
      TimeGenerated: '2026-12-01T08:16:05Z',
      DeviceName: 'WKS-FIN-04',
      AccountName: 'claire.dupont',
      InitiatingProcessFileName: 'powershell.exe',
      FileName: 'whoami.exe',
      ProcessCommandLine: 'whoami.exe /all',
      SHA256: 'e3b0c44298fc1c149afbf4c8996fb924',
    },
    {
      TimeGenerated: '2026-12-01T08:17:10Z',
      DeviceName: 'WKS-DEV-02',
      AccountName: 'paul.bernard',
      InitiatingProcessFileName: 'explorer.exe',
      FileName: 'code.exe',
      ProcessCommandLine: 'code.exe --folder-uri file:///C:/repo/app',
      SHA256: '11a8cc02b4990fe123772e90123abcde',
    },
    {
      TimeGenerated: '2026-12-01T08:19:00Z',
      DeviceName: 'SRV-APP-01',
      AccountName: 'SYSTEM',
      InitiatingProcessFileName: 'services.exe',
      FileName: 'MsMpEng.exe',
      ProcessCommandLine: 'MsMpEng.exe --realtime-scan',
      SHA256: '7c4a8d09ca3762af61e59520943dc264',
    },
  ],
  DeviceNetworkEvents: [
    {
      TimeGenerated: '2026-12-01T08:15:19Z',
      DeviceName: 'WKS-FIN-04',
      InitiatingProcessFileName: 'powershell.exe',
      RemoteIP: '185.220.101.47',
      RemotePort: 443,
      RemoteUrl: 'cdn-sync-drop.xyz',
      ActionType: 'ConnectionSuccess',
    },
    {
      TimeGenerated: '2026-12-01T08:16:40Z',
      DeviceName: 'WKS-FIN-04',
      InitiatingProcessFileName: 'powershell.exe',
      RemoteIP: '185.220.101.47',
      RemotePort: 8443,
      RemoteUrl: 'exfil-vault.cdn-sync-drop.xyz',
      ActionType: 'ConnectionSuccess',
    },
    {
      TimeGenerated: '2026-12-01T08:17:55Z',
      DeviceName: 'WKS-DEV-02',
      InitiatingProcessFileName: 'msedge.exe',
      RemoteIP: '52.96.165.130',
      RemotePort: 443,
      RemoteUrl: 'outlook.office365.com',
      ActionType: 'ConnectionSuccess',
    },
    {
      TimeGenerated: '2026-12-01T08:18:10Z',
      DeviceName: 'SRV-APP-01',
      InitiatingProcessFileName: 'nginx.exe',
      RemoteIP: '10.30.0.50',
      RemotePort: 5432,
      RemoteUrl: 'postgres.internal.local',
      ActionType: 'ConnectionSuccess',
    },
  ],
};

interface KqlResult {
  table: string;
  rows: LogRow[];
  columns: string[];
  error?: string;
  elapsedMs: number;
}

function unquote(v: string): string {
  const s = v.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function evaluateSingleCondition(row: LogRow, cond: string): boolean {
  const trimmed = cond.trim();
  if (!trimmed) return true;

  // Support TimeGenerated >= ago(...) as always true on our recent simulation window
  if (/^TimeGenerated\s*(>=|>)\s*ago\(/i.test(trimmed)) return true;

  // Match "col in (v1, v2)"
  const inMatch = trimmed.match(/^(\w+)\s+(!?in~?)\s*\(([^)]+)\)$/i);
  if (inMatch) {
    const [, col, op, listStr] = inMatch;
    const actual = String(row[col] ?? '').toLowerCase();
    const values = listStr.split(',').map((item) => unquote(item).toLowerCase());
    const found = values.includes(actual);
    return op.startsWith('!') ? !found : found;
  }

  // Binary operators
  const binMatch = trimmed.match(
    /^(\w+)\s*(==|=~|!=|!~|>=|<=|>|<|!has|has|!contains|contains|startswith)\s*(.+)$/i
  );
  if (!binMatch) return true;

  const [, col, opRaw, rhsRaw] = binMatch;
  const op = opRaw.toLowerCase();
  const rhs = unquote(rhsRaw);
  const rawVal = row[col];
  const actualStr = String(rawVal ?? '');
  const actualLower = actualStr.toLowerCase();
  const rhsLower = rhs.toLowerCase();

  if (op === '==' || op === '=~') return actualLower === rhsLower;
  if (op === '!=' || op === '!~') return actualLower !== rhsLower;
  if (op === 'has' || op === 'contains') return actualLower.includes(rhsLower);
  if (op === '!has' || op === '!contains') return !actualLower.includes(rhsLower);
  if (op === 'startswith') return actualLower.startsWith(rhsLower);

  const numA = Number(rawVal);
  const numB = Number(rhs);
  if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
    if (op === '>=') return numA >= numB;
    if (op === '<=') return numA <= numB;
    if (op === '>') return numA > numB;
    if (op === '<') return numA < numB;
  }
  return true;
}

function runKqlQuery(rawQuery: string): KqlResult {
  const start = performance.now();
  const cleanedLines = rawQuery
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, '').trim())
    .filter(Boolean);

  if (cleanedLines.length === 0) {
    return {
      table: '',
      rows: [],
      columns: [],
      error: 'Saisissez une table KQL (SigninLogs, DeviceProcessEvents, DeviceNetworkEvents, EmailEvents).',
      elapsedMs: 1,
    };
  }

  const full = cleanedLines.join(' ');
  const stages = full
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const first = stages[0];
  let rows: LogRow[] = [];
  let tableLabel = first;

  if (/^union\s+/i.test(first)) {
    const names = first
      .replace(/^union\s+(isfuzzy=true\s+)?/i, '')
      .split(',')
      .map((n) => n.trim());
    const valid = names.filter((n): n is KqlTableName => n in KQL_TABLES);
    if (valid.length === 0) {
      return {
        table: first,
        rows: [],
        columns: [],
        error: `Tables inconnues dans union. Disponibles : ${Object.keys(KQL_TABLES).join(', ')}.`,
        elapsedMs: 2,
      };
    }
    rows = valid.flatMap((t) => KQL_TABLES[t].map((r) => ({ Table: t, ...r })));
    tableLabel = `union(${valid.join(', ')})`;
  } else {
    const matchedTable = (Object.keys(KQL_TABLES) as KqlTableName[]).find(
      (t) => t.toLowerCase() === first.toLowerCase()
    );
    if (!matchedTable) {
      return {
        table: first,
        rows: [],
        columns: [],
        error: `Table "${first}" introuvable. Utilisez : SigninLogs, DeviceProcessEvents, DeviceNetworkEvents ou EmailEvents.`,
        elapsedMs: 2,
      };
    }
    tableLabel = matchedTable;
    rows = KQL_TABLES[matchedTable].map((r) => ({ ...r }));
  }

  for (let i = 1; i < stages.length; i++) {
    const st = stages[i];

    if (/^where\s+/i.test(st)) {
      const expr = st.replace(/^where\s+/i, '');
      const orClauses = expr.split(/\s+or\s+/i);
      rows = rows.filter((row) =>
        orClauses.some((orPart) => {
          const andClauses = orPart.split(/\s+and\s+/i);
          return andClauses.every((c) => evaluateSingleCondition(row, c));
        })
      );
    } else if (/^summarize\s+/i.test(st)) {
      const expr = st.replace(/^summarize\s+/i, '');
      const [aggPart, byPart] = expr.split(/\s+by\s+/i);
      const groupField = byPart
        ? byPart
            .split(',')[0]
            .replace(/bin\([^)]+\)/i, '')
            .trim()
        : '';

      const groups = new Map<string, LogRow[]>();
      rows.forEach((r) => {
        const key = groupField ? String(r[groupField] ?? '(vide)') : '__all__';
        const arr = groups.get(key) ?? [];
        arr.push(r);
        groups.set(key, arr);
      });

      const aggSpecs = aggPart
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const summarized: LogRow[] = [];
      groups.forEach((groupRows, key) => {
        const outRow: LogRow = {};
        if (groupField) outRow[groupField] = key;
        aggSpecs.forEach((spec) => {
          const aliasMatch = spec.match(/^(\w+)\s*=\s*(.+)$/);
          const alias = aliasMatch ? aliasMatch[1] : spec;
          const fn = (aliasMatch ? aliasMatch[2] : spec).trim();
          const dcountMatch = fn.match(/^dcount\((\w+)\)$/i);
          const setMatch = fn.match(/^make_set\((\w+)/i);
          if (/^count\(\)$/i.test(fn)) {
            outRow[alias] = groupRows.length;
          } else if (dcountMatch) {
            const field = dcountMatch[1];
            outRow[alias] = new Set(groupRows.map((g) => String(g[field] ?? ''))).size;
          } else if (setMatch) {
            const field = setMatch[1];
            outRow[alias] = Array.from(
              new Set(groupRows.map((g) => String(g[field] ?? '')))
            ).join(', ');
          } else {
            outRow[alias] = groupRows.length;
          }
        });
        summarized.push(outRow);
      });
      rows = summarized;
    } else if (/^project\s+/i.test(st)) {
      const cols = st
        .replace(/^project\s+/i, '')
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      rows = rows.map((r) => {
        const next: LogRow = {};
        cols.forEach((c) => {
          next[c] = r[c] ?? '';
        });
        return next;
      });
    } else if (/^(sort|order)\s+by\s+/i.test(st)) {
      const m = st.match(/^(?:sort|order)\s+by\s+(\w+)(?:\s+(asc|desc))?/i);
      if (m) {
        const [, field, dir] = m;
        const factor = (dir ?? 'desc').toLowerCase() === 'asc' ? 1 : -1;
        rows = [...rows].sort((a, b) => {
          const va = a[field] ?? '';
          const vb = b[field] ?? '';
          if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor;
          return String(va).localeCompare(String(vb)) * factor;
        });
      }
    } else if (/^(take|limit)\s+(\d+)/i.test(st)) {
      const m = st.match(/^(?:take|limit)\s+(\d+)/i);
      if (m) rows = rows.slice(0, Number(m[1]));
    }
  }

  const columns =
    rows.length > 0
      ? Array.from(new Set(rows.flatMap((r) => Object.keys(r))))
      : Object.keys(KQL_TABLES[tableLabel as KqlTableName]?.[0] ?? {});

  const elapsedMs = Math.max(4, Math.round((performance.now() - start) * 10 + 11));
  return { table: tableLabel, rows, columns, elapsedMs };
}

const KQL_TEMPLATES: { label: string; query: string }[] = [
  {
    label: '1. Password Spraying (SigninLogs)',
    query: `SigninLogs
| where ResultType != "0"
| summarize FailedAttempts = count(), TargetedUsers = dcount(UserPrincipalName) by IPAddress
| sort by FailedAttempts desc`,
  },
  {
    label: '2. Session compromise AiTM (SigninLogs)',
    query: `SigninLogs
| where IPAddress == "185.220.101.47" and ResultType == "0"
| project TimeGenerated, UserPrincipalName, IPAddress, Location, Status`,
  },
  {
    label: '3. PowerShell depuis Word (Defender XDR)',
    query: `DeviceProcessEvents
| where InitiatingProcessFileName == "WINWORD.EXE" or FileName == "powershell.exe"
| project TimeGenerated, DeviceName, AccountName, InitiatingProcessFileName, ProcessCommandLine`,
  },
  {
    label: '4. Flux C2 sortants (DeviceNetworkEvents)',
    query: `DeviceNetworkEvents
| where InitiatingProcessFileName == "powershell.exe"
| project TimeGenerated, DeviceName, RemoteIP, RemotePort, RemoteUrl`,
  },
  {
    label: '5. Phishing initial (EmailEvents)',
    query: `EmailEvents
| where ThreatTypes == "Phish"
| project TimeGenerated, RecipientEmailAddress, SenderFromAddress, DeliveryAction, AttachmentName`,
  },
];

export const SentinelDefenderXdrSim: React.FC<SentinelDefenderXdrSimProps> = ({
  onCompleteLab,
}) => {
  const [portalTab, setPortalTab] = useState<PortalTab>('kql');
  const [queryText, setQueryText] = useState<string>(KQL_TEMPLATES[0].query);
  const [kqlResult, setKqlResult] = useState<KqlResult>(() =>
    runKqlQuery(KQL_TEMPLATES[0].query)
  );
  const [huntedIdentity, setHuntedIdentity] = useState(false);
  const [huntedEndpoint, setHuntedEndpoint] = useState(false);

  // Defender XDR containment state
  const [deviceIsolated, setDeviceIsolated] = useState(false);
  const [sessionRevoked, setSessionRevoked] = useState(false);
  const [emailPurged, setEmailPurged] = useState(false);
  const [iocBlocked, setIocBlocked] = useState(false);

  // Scheduled Analytic Rule state
  const [ruleName, setRuleName] = useState(
    'Sentinel — Détection PowerShell obfusqué issu de Office (Defender XDR)'
  );
  const [mapAccount, setMapAccount] = useState('AccountName');
  const [mapHost, setMapHost] = useState('DeviceName');
  const [mapIp, setMapIp] = useState('RemoteIP');
  const [mitreTactic, setMitreTactic] = useState('Execution · T1059.001');
  const [analyticDeployed, setAnalyticDeployed] = useState(false);
  const [analyticMsg, setAnalyticMsg] = useState<string | null>(null);

  // SOAR Playbook & Incident closure state
  const [pbRevoke, setPbRevoke] = useState(true);
  const [pbIsolate, setPbIsolate] = useState(true);
  const [pbNotify, setPbNotify] = useState(true);
  const [classification, setClassification] = useState<
    'TruePositive' | 'BenignPositive' | 'FalsePositive'
  >('TruePositive');
  const [soarLogs, setSoarLogs] = useState<string[]>([]);
  const [incidentClosed, setIncidentClosed] = useState(false);

  const [awarded, setAwarded] = useState(false);

  const objectives = useMemo(() => {
    const xdrContained = deviceIsolated && sessionRevoked && iocBlocked;
    return [
      {
        id: 'hunt-id',
        label: 'Exécuter une requête KQL sur SigninLogs qui expose l’IP 185.220.101.47',
        done: huntedIdentity,
      },
      {
        id: 'hunt-edr',
        label: 'Chasser PowerShell/WINWORD ou le C2 dans DeviceProcessEvents / DeviceNetworkEvents',
        done: huntedEndpoint,
      },
      {
        id: 'xdr-contain',
        label: 'Confiner INC-4082 dans Defender XDR (Isoler WKS-FIN-04 + Révoquer Entra ID + Bloquer IOC)',
        done: xdrContained,
      },
      {
        id: 'analytic-rule',
        label: 'Déployer la Scheduled Analytic Rule Sentinel avec Entity Mapping complet (Account/Host/IP)',
        done: analyticDeployed,
      },
      {
        id: 'soar-close',
        label: 'Exécuter le Playbook SOAR Logic App et clôturer INC-4082 en TruePositive',
        done: incidentClosed,
      },
    ];
  }, [
    huntedIdentity,
    huntedEndpoint,
    deviceIsolated,
    sessionRevoked,
    iocBlocked,
    analyticDeployed,
    incidentClosed,
  ]);

  const completedCount = objectives.filter((o) => o.done).length;

  const checkAward = (overrides: {
    huntedIdentity?: boolean;
    huntedEndpoint?: boolean;
    deviceIsolated?: boolean;
    sessionRevoked?: boolean;
    iocBlocked?: boolean;
    analyticDeployed?: boolean;
    incidentClosed?: boolean;
  }) => {
    const hId = overrides.huntedIdentity ?? huntedIdentity;
    const hEdr = overrides.huntedEndpoint ?? huntedEndpoint;
    const devIso = overrides.deviceIsolated ?? deviceIsolated;
    const sesRev = overrides.sessionRevoked ?? sessionRevoked;
    const iocBlk = overrides.iocBlocked ?? iocBlocked;
    const anDep = overrides.analyticDeployed ?? analyticDeployed;
    const incCls = overrides.incidentClosed ?? incidentClosed;

    if (hId && hEdr && devIso && sesRev && iocBlk && anDep && incCls && !awarded) {
      setAwarded(true);
      playSuccess();
      onCompleteLab?.();
    }
  };

  const handleRunKql = (overrideQuery?: string) => {
    const q = overrideQuery ?? queryText;
    if (overrideQuery !== undefined) setQueryText(overrideQuery);
    playPacket();
    const res = runKqlQuery(q);
    setKqlResult(res);
    if (res.error) {
      playError();
      return;
    }

    const serialized = JSON.stringify(res.rows);
    let nextHuntedId = huntedIdentity;
    let nextHuntedEdr = huntedEndpoint;

    if (
      res.table.toLowerCase().includes('signinlogs') &&
      res.rows.length > 0 &&
      serialized.includes('185.220.101.47')
    ) {
      nextHuntedId = true;
      setHuntedIdentity(true);
      playSuccess();
    }

    if (
      (res.table.toLowerCase().includes('deviceprocessevents') ||
        res.table.toLowerCase().includes('devicenetworkevents')) &&
      res.rows.length > 0 &&
      (serialized.includes('powershell.exe') || serialized.includes('cdn-sync-drop.xyz'))
    ) {
      nextHuntedEdr = true;
      setHuntedEndpoint(true);
      playSuccess();
    }

    checkAward({ huntedIdentity: nextHuntedId, huntedEndpoint: nextHuntedEdr });
  };

  const handleDeployAnalytic = () => {
    if (
      !ruleName.trim() ||
      mapAccount === 'none' ||
      mapHost === 'none' ||
      mapIp === 'none'
    ) {
      playError();
      setAnalyticMsg(
        'Entity Mapping incomplet : mappez impérativement Account, Host et IP pour permettre la corrélation Sentinel.'
      );
      return;
    }
    playSuccess();
    setAnalyticDeployed(true);
    setAnalyticMsg(
      `Règle "${ruleName}" déployée (Simulation 24h : 2 Vrais Positifs détectés sur WKS-FIN-04 · 0 Faux Positif · Entités mappées : ${mapAccount}, ${mapHost}, ${mapIp}).`
    );
    checkAward({ analyticDeployed: true });
  };

  const handleRunSoarAndClose = () => {
    if (!pbRevoke || !pbIsolate) {
      playError();
      setSoarLogs([
        '[ERREUR SOAR] Activez au minimum la révocation Entra ID et l’isolation EDR Defender dans le Playbook Logic App.',
      ]);
      return;
    }
    if (classification !== 'TruePositive') {
      playError();
      setSoarLogs([
        '[ERREUR CLÔTURE] L’incident INC-4082 est une compromission multi-étapes avérée (Phishing + AiTM + C2) : classifiez-le en TruePositive.',
      ]);
      return;
    }
    playSuccess();
    setIncidentClosed(true);
    setDeviceIsolated(true);
    setSessionRevoked(true);
    setIocBlocked(true);
    setSoarLogs([
      '[08:21:02] Trigger Logic App : Sentinel Incident INC-4082 (High Severity)',
      '[08:21:04] Microsoft Graph -> POST /users/claire.dupont/revokeSignInSessions (200 OK)',
      '[08:21:06] Defender for Endpoint API -> POST /machines/WKS-FIN-04/isolate (Full Isolation active)',
      pbNotify
        ? '[08:21:08] Microsoft Teams -> Adaptive Card publiée sur #soc-l2-incidents (MTTR: 9 min)'
        : '[08:21:08] Notification Teams ignorée',
      '[08:21:09] Sentinel Incident INC-4082 clôturé -> Classification: TruePositive (MultiStagedAttack).',
    ]);
    checkAward({
      deviceIsolated: true,
      sessionRevoked: true,
      iocBlocked: true,
      incidentClosed: true,
    });
  };

  const handleReset = () => {
    playClick();
    setQueryText(KQL_TEMPLATES[0].query);
    setKqlResult(runKqlQuery(KQL_TEMPLATES[0].query));
    setHuntedIdentity(false);
    setHuntedEndpoint(false);
    setDeviceIsolated(false);
    setSessionRevoked(false);
    setEmailPurged(false);
    setIocBlocked(false);
    setAnalyticDeployed(false);
    setAnalyticMsg(null);
    setSoarLogs([]);
    setIncidentClosed(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Microsoft Defender XDR + Sentinel · Moteur KQL Live · Préparation SC-200 · {completedCount}/{objectives.length} missions SOC validées
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Simulation Réelle Microsoft Sentinel, Defender XDR &amp; KQL
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Enquêtez sur un incident multi-étapes réel (<code className="font-mono">INC-4082</code> : Phishing → AiTM Entra ID → PowerShell C2) en exécutant de vraies requêtes KQL multi-tables, en confinant le poste dans Defender XDR et en automatisant le Playbook SOAR.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05] w-fit"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Réinitialiser la simulation
        </button>
      </div>

      {/* Unified Portal Tabs */}
      <div
        role="tablist"
        aria-label="Console Microsoft Sentinel et Defender XDR"
        className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] w-fit"
      >
        {(
          [
            { id: 'kql', label: '1. Advanced Hunting (KQL Live)', icon: Code2 },
            { id: 'incident', label: '2. Incident INC-4082 & Defender XDR', icon: ShieldAlert },
            { id: 'analytic', label: '3. Règle Sentinel & Entity Mapping', icon: Database },
            { id: 'soar', label: '4. Playbook SOAR & Clôture', icon: Workflow },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = portalTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                playClick();
                setPortalTab(tab.id);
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

      {/* Main Split: Workspace + SC-200 Objectives */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          {/* TAB 1: LIVE KQL ENGINE */}
          {portalTab === 'kql' && (
            <div className="space-y-4">
              {/* Schema Quick Strip */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="text-slate-500 dark:text-slate-400">Tables actives :</span>
                {(Object.keys(KQL_TABLES) as KqlTableName[]).map((tbl) => (
                  <button
                    key={tbl}
                    type="button"
                    onClick={() => handleRunKql(`${tbl}\n| take 10`)}
                    className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-500/15"
                  >
                    {tbl} ({KQL_TABLES[tbl].length})
                  </button>
                ))}
              </div>

              {/* KQL Editor */}
              <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-[#070D19] text-slate-100 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-action">
                    KQL Advanced Hunting · law-sentinel-prod
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRunKql()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-action-deep hover:bg-teal-800 text-white font-sans text-xs font-semibold"
                  >
                    <Play className="w-3 h-3" />
                    Exécuter la requête KQL
                  </button>
                </div>

                <textarea
                  rows={5}
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  aria-label="Éditeur de requête KQL"
                  className="w-full p-4 bg-transparent font-mono text-xs text-teal-100 focus:outline-none leading-relaxed"
                />

                <div className="px-4 py-2.5 border-t border-white/10 bg-[#0A1324] flex flex-wrap gap-1.5">
                  {KQL_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => handleRunKql(tpl.query)}
                      className="px-2.5 py-1 rounded bg-white/[0.07] hover:bg-teal-500/20 text-xs font-sans text-slate-200 transition-colors"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Query Output Table */}
              <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span>
                    Résultats : <strong className="text-slate-900 dark:text-white">{kqlResult.rows.length}</strong> ligne(s) · {kqlResult.table || '—'}
                  </span>
                  <span className="tabular-nums">{kqlResult.elapsedMs} ms</span>
                </div>

                {kqlResult.error ? (
                  <div className="p-4 text-xs font-mono text-rose-700 dark:text-rose-400">
                    {kqlResult.error}
                  </div>
                ) : kqlResult.rows.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-600 dark:text-slate-400">
                    Aucune ligne retournée pour ce filtre KQL.
                  </div>
                ) : (
                  <div tabIndex={0} className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-slate-50 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-white/[0.08]">
                        <tr>
                          {kqlResult.columns.map((col) => (
                            <th key={col} className="py-2 px-3 whitespace-nowrap">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                        {kqlResult.rows.map((r, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03]">
                            {kqlResult.columns.map((col) => {
                              const val = String(r[col] ?? '');
                              const isIoc =
                                val.includes('185.220.101.47') ||
                                val.includes('powershell.exe') ||
                                val.includes('cdn-sync-drop.xyz') ||
                                val.includes('Phish');
                              return (
                                <td
                                  key={col}
                                  className={`py-2 px-3 max-w-[260px] truncate ${
                                    isIoc
                                      ? 'text-rose-700 dark:text-rose-400 font-bold'
                                      : 'text-slate-700 dark:text-slate-200'
                                  }`}
                                  title={val}
                                >
                                  {val}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: DEFENDER XDR INCIDENT GRAPH & CONTAINMENT */}
          {portalTab === 'incident' && (
            <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.08]">
                <div>
                  <div className="text-xs font-mono text-rose-700 dark:text-rose-400 font-semibold">
                    INC-4082 · Sévérité Haute · Multi-Stage Attack (Defender XDR + Sentinel)
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Chaîne d’attaque corrélée &amp; Confinement Defender XDR
                  </h3>
                </div>
                <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                  {incidentClosed ? 'Statut : Clôturé (TruePositive)' : 'Statut : Actif'}
                </span>
              </div>

              {/* Attack Chain Graph */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {[
                  {
                    step: '1. Initial Access',
                    entity: 'Facture_Urgente_Q4.docm',
                    source: 'Defender for Office 365',
                    mitigated: emailPurged,
                  },
                  {
                    step: '2. Identity (AiTM)',
                    entity: 'claire.dupont@cyberland.fr',
                    source: 'Microsoft Entra ID',
                    mitigated: sessionRevoked,
                  },
                  {
                    step: '3. Execution EDR',
                    entity: 'WKS-FIN-04 · powershell.exe',
                    source: 'Defender for Endpoint',
                    mitigated: deviceIsolated,
                  },
                  {
                    step: '4. C2 Exfiltration',
                    entity: '185.220.101.47 / cdn-sync-drop.xyz',
                    source: 'Defender TI / Firewall',
                    mitigated: iocBlocked,
                  },
                ].map((node) => (
                  <div
                    key={node.step}
                    className={`p-3.5 rounded-lg border text-xs space-y-1 ${
                      node.mitigated
                        ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-500/10'
                        : 'border-rose-200 dark:border-rose-500/30 bg-rose-50/40 dark:bg-rose-500/[0.06]'
                    }`}
                  >
                    <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {node.step}
                    </div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white break-words">
                      {node.entity}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {node.source}
                    </div>
                    <div
                      className={`font-mono text-xs font-semibold pt-1 ${
                        node.mitigated
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {node.mitigated ? 'CONFINÉ ✓' : 'EXPOSÉ'}
                    </div>
                  </div>
                ))}
              </div>

              {/* Containment Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playSuccess();
                    setDeviceIsolated(true);
                    checkAward({ deviceIsolated: true });
                  }}
                  className={`p-3.5 rounded-lg border text-left text-xs transition-colors ${
                    deviceIsolated
                      ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-white/10 hover:border-action-deep'
                  }`}
                >
                  <div className="font-bold">
                    {deviceIsolated ? '✓ Poste WKS-FIN-04 isolé (Defender EDR)' : 'Isoler le poste WKS-FIN-04 (Full Isolation)'}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Coupe tout trafic réseau sauf le tunnel de télémétrie Defender XDR.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSuccess();
                    setSessionRevoked(true);
                    checkAward({ sessionRevoked: true });
                  }}
                  className={`p-3.5 rounded-lg border text-left text-xs transition-colors ${
                    sessionRevoked
                      ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-white/10 hover:border-action-deep'
                  }`}
                >
                  <div className="font-bold">
                    {sessionRevoked ? '✓ Jetons Entra ID révoqués' : 'Révoquer les sessions Entra ID (claire.dupont)'}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Invalide le cookie AiTM volé et force une ré-authentification MFA FIDO2.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSuccess();
                    setIocBlocked(true);
                    checkAward({ iocBlocked: true });
                  }}
                  className={`p-3.5 rounded-lg border text-left text-xs transition-colors ${
                    iocBlocked
                      ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-white/10 hover:border-action-deep'
                  }`}
                >
                  <div className="font-bold">
                    {iocBlocked ? '✓ IP 185.220.101.47 & SHA-256 bloqués' : 'Bloquer IOC C2 (185.220.101.47 & Hash)'}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Ajoute l’IP et le domaine dans Defender Custom Indicators (Block).
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSuccess();
                    setEmailPurged(true);
                  }}
                  className={`p-3.5 rounded-lg border text-left text-xs transition-colors ${
                    emailPurged
                      ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-white/10 hover:border-action-deep'
                  }`}
                >
                  <div className="font-bold">
                    {emailPurged ? '✓ Email de phishing purgé (ZAP)' : 'Purger l’email phishing (Soft-Delete ZAP)'}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Retire Facture_Urgente_Q4.docm de toutes les boîtes Exchange Online.
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: SCHEDULED ANALYTIC RULE & ENTITY MAPPING */}
          {portalTab === 'analytic' && (
            <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Créer une Scheduled Analytic Rule Microsoft Sentinel
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  L’Entity Mapping relie automatiquement les alertes Entra ID, Office 365 et Defender XDR au sein d’un seul incident corrélé.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nom de la règle analytique
                  </label>
                  <input
                    type="text"
                    value={ruleName}
                    aria-label="Nom de la règle analytique"
                    onChange={(e) => setRuleName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Entity · Account
                    </label>
                    <select
                      value={mapAccount}
                      aria-label="Entity · Account"
                      onChange={(e) => setMapAccount(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
                    >
                      <option value="AccountName">AccountName</option>
                      <option value="UserPrincipalName">UserPrincipalName</option>
                      <option value="none">(Non mappé)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Entity · Host
                    </label>
                    <select
                      value={mapHost}
                      aria-label="Entity · Host"
                      onChange={(e) => setMapHost(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
                    >
                      <option value="DeviceName">DeviceName</option>
                      <option value="none">(Non mappé)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Entity · IP
                    </label>
                    <select
                      value={mapIp}
                      aria-label="Entity · IP"
                      onChange={(e) => setMapIp(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
                    >
                      <option value="RemoteIP">RemoteIP</option>
                      <option value="IPAddress">IPAddress</option>
                      <option value="none">(Non mappé)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tactique &amp; Technique MITRE ATT&amp;CK
                  </label>
                  <select
                    value={mitreTactic}
                    aria-label="Tactique et technique MITRE"
                    onChange={(e) => setMitreTactic(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
                  >
                    <option value="Execution · T1059.001">Execution · T1059.001 (PowerShell)</option>
                    <option value="Credential Access · T1110.003">Credential Access · T1110.003 (Password Spraying)</option>
                    <option value="Command and Control · T1071.001">Command and Control · T1071.001 (Web Protocols)</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleDeployAnalytic}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-action-deep hover:bg-teal-800"
                >
                  <Zap className="w-3.5 h-3.5" />
                  Simuler sur 24h &amp; Déployer la règle Sentinel
                </button>

                {analyticMsg && (
                  <div
                    className={`p-3.5 rounded-lg border text-xs ${
                      analyticDeployed
                        ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                        : 'border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-300'
                    }`}
                  >
                    {analyticMsg}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: SOAR PLAYBOOK & INCIDENT CLOSURE */}
          {portalTab === 'soar' && (
            <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Playbook SOAR (Azure Logic App) &amp; Clôture de l’Incident INC-4082
              </h3>

              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-white/10">
                  <input
                    type="checkbox"
                    checked={pbRevoke}
                    onChange={(e) => setPbRevoke(e.target.checked)}
                  />
                  <span>Action 1 · Microsoft Graph : révoquer les jetons Entra ID (Managed Identity)</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-white/10">
                  <input
                    type="checkbox"
                    checked={pbIsolate}
                    onChange={(e) => setPbIsolate(e.target.checked)}
                  />
                  <span>Action 2 · Defender for Endpoint API : isoler automatiquement WKS-FIN-04</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-white/10">
                  <input
                    type="checkbox"
                    checked={pbNotify}
                    onChange={(e) => setPbNotify(e.target.checked)}
                  />
                  <span>Action 3 · Microsoft Teams : notifier le canal #soc-l2-incidents</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Classification de clôture Sentinel (INC-4082)
                </label>
                <select
                  value={classification}
                  aria-label="Classification de clôture Sentinel (INC-4082)"
                  onChange={(e) =>
                    setClassification(
                      e.target.value as 'TruePositive' | 'BenignPositive' | 'FalsePositive'
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
                >
                  <option value="TruePositive">TruePositive — MultiStagedAttack (Activité malveillante confirmée)</option>
                  <option value="BenignPositive">BenignPositive — Test autorisé / Pentest interne</option>
                  <option value="FalsePositive">FalsePositive — Erreur de détection</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleRunSoarAndClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-action-deep hover:bg-teal-800"
              >
                <Play className="w-3.5 h-3.5" />
                Exécuter le Playbook Logic App &amp; Clôturer INC-4082
              </button>

              {soarLogs.length > 0 && (
                <div className="p-4 rounded-lg bg-[#070D19] font-mono text-xs space-y-1 text-emerald-300">
                  {soarLogs.map((l, i) => (
                    <div
                      key={i}
                      className={l.includes('ERREUR') ? 'text-rose-400' : 'text-emerald-300'}
                    >
                      {l}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: SC-200 Mission Checklist */}
        <div className="lg:col-span-4">
          <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Objectifs SC-200 (Sentinel + XDR)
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
                  <strong>Incident INC-4082 maîtrisé de A à Z !</strong> +160 XP attribués (KQL, Defender XDR, Scheduled Rule &amp; SOAR).
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
