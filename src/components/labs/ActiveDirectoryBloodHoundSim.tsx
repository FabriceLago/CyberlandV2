import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FolderTree,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { playClick, playError, playSuccess } from '../../utils/sound';

interface ActiveDirectoryBloodHoundSimProps {
  onCompleteLab?: () => void;
}

interface AdNode {
  id: string;
  label: string;
  type: 'User' | 'Group' | 'Computer' | 'GPO' | 'DC';
  x: number;
  y: number;
  tier: 'Tier 2' | 'Tier 1' | 'Tier 0';
  details: string;
  attributes: string[];
}

interface AdEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  scenarioId: 'kerberoast' | 'pth' | 'dcsync';
  remediationId: string;
}

interface WindowsEventEntry {
  eventId: number;
  time: string;
  host: string;
  account: string;
  scenarioId: 'kerberoast' | 'pth' | 'dcsync';
  severity: 'Critique' | 'Haute' | 'Info';
  summary: string;
  raw: string;
}

interface RemediationAction {
  id: string;
  scenarioId: 'kerberoast' | 'pth' | 'dcsync';
  title: string;
  command: string;
  impact: string;
}

const AD_NODES: AdNode[] = [
  {
    id: 'j.dupont',
    label: 'j.dupont',
    type: 'User',
    x: 90,
    y: 165,
    tier: 'Tier 2',
    details: 'Compte utilisateur standard compromis via phishing initial sur WKS-07.',
    attributes: ['memberOf: Helpdesk_L1', 'AdminCount: 0', 'PwdLastSet: 2026-01-12'],
  },
  {
    id: 'wks07',
    label: 'WKS-07',
    type: 'Computer',
    x: 245,
    y: 75,
    tier: 'Tier 2',
    details: 'Poste de travail Windows 11 avec session locale d’un administrateur serveur.',
    attributes: ['OS: Windows 11 24H2', 'CredentialGuard: Disabled', 'SMB Signing: Optional'],
  },
  {
    id: 'svc_sql',
    label: 'svc_sql_backup',
    type: 'User',
    x: 245,
    y: 255,
    tier: 'Tier 1',
    details: 'Compte de service doté d’un SPN (MSSQLSvc/srv-sql01:1433) et chiffrement RC4 autorisé.',
    attributes: ['SPN: MSSQLSvc/srv-sql01:1433', 'msDS-SupportedEncryptionTypes: RC4 (0x4)', 'AdminCount: 1'],
  },
  {
    id: 'helpdesk_grp',
    label: 'Helpdesk_Admins',
    type: 'Group',
    x: 425,
    y: 165,
    tier: 'Tier 1',
    details: 'Groupe support disposant par erreur de droits GenericAll / WriteDacl hérités.',
    attributes: ['ACL: WriteDacl sur corp.cyberland.local', 'Members: 6 comptes'],
  },
  {
    id: 'srv_app02',
    label: 'SRV-APP02',
    type: 'Computer',
    x: 425,
    y: 65,
    tier: 'Tier 1',
    details: 'Serveur applicatif configuré en Unconstrained Delegation (Kerberos TGT en mémoire).',
    attributes: ['TrustedForDelegation: True', 'LocalAdmin: Helpdesk_Admins'],
  },
  {
    id: 'dc01',
    label: 'DC01.corp.local',
    type: 'DC',
    x: 615,
    y: 165,
    tier: 'Tier 0',
    details: 'Contrôleur de domaine principal hébergeant NTDS.dit et le compte krbtgt.',
    attributes: ['Role: PDC Emulator', 'Domain Functional Level: 2022', 'Tier 0 Critical Asset'],
  },
];

const AD_EDGES: AdEdge[] = [
  {
    id: 'e1',
    from: 'j.dupont',
    to: 'svc_sql',
    label: 'Kerberoast (RC4 0x17)',
    scenarioId: 'kerberoast',
    remediationId: 'rem_gmsa_aes',
  },
  {
    id: 'e2',
    from: 'svc_sql',
    to: 'helpdesk_grp',
    label: 'MemberOf',
    scenarioId: 'kerberoast',
    remediationId: 'rem_gmsa_aes',
  },
  {
    id: 'e3',
    from: 'j.dupont',
    to: 'wks07',
    label: 'AdminTo / LSASS',
    scenarioId: 'pth',
    remediationId: 'rem_credguard',
  },
  {
    id: 'e4',
    from: 'wks07',
    to: 'srv_app02',
    label: 'Pass-the-Hash (NTLM)',
    scenarioId: 'pth',
    remediationId: 'rem_credguard',
  },
  {
    id: 'e5',
    from: 'srv_app02',
    to: 'dc01',
    label: 'Unconstrained Deleg.',
    scenarioId: 'pth',
    remediationId: 'rem_credguard',
  },
  {
    id: 'e6',
    from: 'helpdesk_grp',
    to: 'dc01',
    label: 'WriteDacl → DCSync',
    scenarioId: 'dcsync',
    remediationId: 'rem_revoke_dcsync',
  },
];

const WINDOWS_EVENTS: WindowsEventEntry[] = [
  {
    eventId: 4769,
    time: '10:02:14',
    host: 'DC01.corp.local',
    account: 'j.dupont',
    scenarioId: 'kerberoast',
    severity: 'Critique',
    summary: 'Demande de ticket Kerberos TGS chiffré en RC4 (0x17) pour MSSQLSvc/srv-sql01',
    raw: 'EventID=4769 TargetUserName=j.dupont ServiceName=MSSQLSvc/srv-sql01:1433 TicketEncryptionType=0x17 TicketOptions=0x40810000',
  },
  {
    eventId: 4624,
    time: '10:06:31',
    host: 'SRV-APP02',
    account: 'adm_tier1',
    scenarioId: 'pth',
    severity: 'Haute',
    summary: 'Ouverture de session réseau NTLM (LogonType=3, KeyLength=0) depuis WKS-07',
    raw: 'EventID=4624 LogonType=3 AuthenticationPackageName=NTLM LmPackageName=NTLM V2 IpAddress=10.10.4.27 (Pass-the-Hash suspect)',
  },
  {
    eventId: 4672,
    time: '10:06:32',
    host: 'SRV-APP02',
    account: 'adm_tier1',
    scenarioId: 'pth',
    severity: 'Haute',
    summary: 'Privilèges spéciaux assignés (SeDebugPrivilege, SeImpersonatePrivilege)',
    raw: 'EventID=4672 SubjectUserName=adm_tier1 PrivilegeList="SeSecurityPrivilege SeDebugPrivilege SeTakeOwnershipPrivilege"',
  },
  {
    eventId: 4662,
    time: '10:11:08',
    host: 'DC01.corp.local',
    account: 'svc_sql_backup',
    scenarioId: 'dcsync',
    severity: 'Critique',
    summary: 'Réplication AD (DS-Replication-Get-Changes-All) depuis une IP non-DC !',
    raw: 'EventID=4662 ObjectType=domainDNS Properties="1131f6aa-9c07-11d1-f79f-00c04fc2dcd2; 1131f6ad-9c07-11d1-f79f-00c04fc2dcd2" (DCSync)',
  },
  {
    eventId: 4768,
    time: '10:12:01',
    host: 'DC01.corp.local',
    account: 'krbtgt',
    scenarioId: 'dcsync',
    severity: 'Info',
    summary: 'Émission TGT Kerberos normale (AES256-CTS-HMAC-SHA1-96 · 0x12)',
    raw: 'EventID=4768 TargetUserName=m.lefevre TicketEncryptionType=0x12 PreAuthType=2 Status=0x0',
  },
];

const REMEDIATIONS: RemediationAction[] = [
  {
    id: 'rem_gmsa_aes',
    scenarioId: 'kerberoast',
    title: '1. Bloquer Kerberoasting : Migrer svc_sql_backup en gMSA + AES256 uniquement',
    command:
      'Set-ADUser svc_sql_backup -KerberosEncryptionType AES256; New-ADServiceAccount -Name gmsa_sql -DNSHostName srv-sql01.corp.local',
    impact: 'Élimine le chiffrement RC4 (0x17) et génère un mot de passe 240 caractères renouvelé automatiquement.',
  },
  {
    id: 'rem_credguard',
    scenarioId: 'pth',
    title: '2. Bloquer Pass-the-Hash & Délégation : Protected Users + Credential Guard + Retirer Unconstrained Delegation',
    command:
      'Add-ADGroupMember "Protected Users" adm_tier1; Set-ADComputer SRV-APP02 -TrustedForDelegation $false',
    impact: 'Interdit NTLM et le stockage de hash/TGT réutilisables en mémoire LSASS sur WKS-07 et SRV-APP02.',
  },
  {
    id: 'rem_revoke_dcsync',
    scenarioId: 'dcsync',
    title: '3. Bloquer DCSync : Révoquer WriteDacl / GetChangesAll sur Helpdesk_Admins + Appliquer Modèle Tiering',
    command:
      'dsacls "DC=corp,DC=local" /R "CORP\\Helpdesk_Admins" /G "NT AUTHORITY\\ENTERPRISE DOMAIN CONTROLLERS:CA;Replicating Directory Changes All"',
    impact: 'Seuls les contrôleurs de domaine Tier 0 peuvent répliquer NTDS.dit ; chemin BloodHound vers DC01 rompu.',
  },
];

export const ActiveDirectoryBloodHoundSim: React.FC<ActiveDirectoryBloodHoundSimProps> = ({
  onCompleteLab,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('dc01');
  const [activeScenario, setActiveScenario] = useState<'all' | 'kerberoast' | 'pth' | 'dcsync'>('all');
  const [eventFilter, setEventFilter] = useState<number | 'all'>('all');
  const [appliedRemediations, setAppliedRemediations] = useState<string[]>([]);
  const [awarded, setAwarded] = useState(false);

  const selectedNode = useMemo(
    () => AD_NODES.find((n) => n.id === selectedNodeId) ?? AD_NODES[0],
    [selectedNodeId]
  );

  const filteredEvents = useMemo(() => {
    return WINDOWS_EVENTS.filter((ev) => {
      if (eventFilter !== 'all' && ev.eventId !== eventFilter) return false;
      if (activeScenario !== 'all' && ev.scenarioId !== activeScenario) return false;
      return true;
    });
  }, [eventFilter, activeScenario]);

  const allPathsSecured = appliedRemediations.length === REMEDIATIONS.length;

  const handleApplyRemediation = (remId: string) => {
    if (appliedRemediations.includes(remId)) {
      playError();
      return;
    }
    playSuccess();
    const next = [...appliedRemediations, remId];
    setAppliedRemediations(next);
    if (next.length === REMEDIATIONS.length && !awarded) {
      setAwarded(true);
      onCompleteLab?.();
    }
  };

  const handleReset = () => {
    playClick();
    setAppliedRemediations([]);
    setActiveScenario('all');
    setEventFilter('all');
    setSelectedNodeId('dc01');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono font-semibold text-action-deep dark:text-action">
            Purple Team AD · BloodHound + Windows Security Event Logs
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-action-deep dark:text-action" />
            Simulateur Active Directory &amp; Graphe BloodHound
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Explorez les chemins d’escalade vers Domain Admin, corrélez les Event IDs (4624, 4672, 4769, 4662) et appliquez le durcissement AD.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="text-left">
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400">Chemins bloqués</div>
            <div className="text-lg font-bold font-mono tabular-nums text-amber-700 dark:text-reward">
              {appliedRemediations.length} / {REMEDIATIONS.length}
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser AD
          </button>
        </div>
      </div>

      {/* Scenario Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          {(
            [
              { id: 'all', label: 'Tous les chemins (3)' },
              { id: 'kerberoast', label: 'Kerberoasting (4769)' },
              { id: 'pth', label: 'Pass-the-Hash & Délégation (4624)' },
              { id: 'dcsync', label: 'DCSync ACL Abuse (4662)' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playClick();
                setActiveScenario(item.id);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeScenario === item.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono text-slate-600 dark:text-slate-300">
          {allPathsSecured ? (
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">
              Domaine corp.cyberland.local sécurisé · Tier 0 isolé ✓
            </span>
          ) : (
            <span className="text-rose-700 dark:text-rose-400 font-semibold">
              {REMEDIATIONS.length - appliedRemediations.length} chemin(s) critique(s) actif(s) vers DC01
            </span>
          )}
        </div>
      </div>

      {/* Interactive BloodHound Graph + Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-12 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-slate-950 p-4 overflow-x-auto" tabIndex={0}>
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3 px-1">
            <span>BloodHound Attack Path · corp.cyberland.local</span>
            <span className="flex items-center gap-3">
              <span className="text-rose-400">━━ Chemin exploitable</span>
              <span className="text-emerald-400">╌╌ Chemin bloqué</span>
            </span>
          </div>
          <svg
            viewBox="0 0 700 320"
            className="w-full min-w-[840px] h-auto select-none"
            role="group"
            aria-label="Graphe interactif BloodHound des chemins d’escalade Active Directory"
          >
            <defs>
              <marker id="arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
              </marker>
              <marker id="arrow-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Tier background columns */}
            <rect x="18" y="16" width="145" height="288" rx="10" fill="#0f172a" stroke="#1e293b" />
            <text x="90" y="34" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
              TIER 2 · POSTES
            </text>
            <rect x="175" y="16" width="330" height="288" rx="10" fill="#0f172a" stroke="#1e293b" />
            <text x="340" y="34" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
              TIER 1 · SERVEURS &amp; GROUPES
            </text>
            <rect x="518" y="16" width="168" height="288" rx="10" fill="#171124" stroke="#3b1d54" />
            <text x="602" y="34" textAnchor="middle" fill="#f472b6" fontSize="10" fontFamily="monospace">
              TIER 0 · DOMAIN ADMIN
            </text>

            {/* Edges */}
            {AD_EDGES.map((edge) => {
              const from = AD_NODES.find((n) => n.id === edge.from)!;
              const to = AD_NODES.find((n) => n.id === edge.to)!;
              const blocked = appliedRemediations.includes(edge.remediationId);
              const dimmed = activeScenario !== 'all' && edge.scenarioId !== activeScenario;
              const mx = (from.x + to.x) / 2;
              const my = (from.y + to.y) / 2 - 8;
              return (
                <g key={edge.id} opacity={dimmed ? 0.2 : 1}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x - (to.x > from.x ? 30 : -30)}
                    y2={to.y}
                    stroke={blocked ? '#10b981' : '#f43f5e'}
                    strokeWidth={blocked ? 2 : 2.5}
                    strokeDasharray={blocked ? '6 4' : undefined}
                    markerEnd={blocked ? 'url(#arrow-green)' : 'url(#arrow-red)'}
                  />
                  <rect
                    x={mx - 66}
                    y={my - 10}
                    width="132"
                    height="16"
                    rx="4"
                    fill="#020617"
                    fillOpacity="0.9"
                  />
                  <text
                    x={mx}
                    y={my + 1}
                    textAnchor="middle"
                    fill={blocked ? '#6ee7b7' : '#fda4af'}
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {blocked ? 'BLOQUÉ ✓' : edge.label}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {AD_NODES.map((node) => {
              const active = node.id === selectedNodeId;
              const fill =
                node.type === 'DC'
                  ? '#7c2d12'
                  : node.type === 'Group'
                    ? '#1e3a8a'
                    : node.type === 'Computer'
                      ? '#134e4a'
                      : '#312e81';
              const stroke = active ? '#2dd4bf' : node.type === 'DC' ? '#fb923c' : '#64748b';
              return (
                <g
                  key={node.id}
                  role="button"
                  tabIndex={0}
                  aria-label={node.label}
                  aria-pressed={active}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return;
                    e.preventDefault();
                    playClick();
                    setSelectedNodeId(node.id);
                  }}
                  onClick={() => {
                    playClick();
                    setSelectedNodeId(node.id);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <circle cx={node.x} cy={node.y} r={active ? 27 : 23} fill={fill} stroke={stroke} strokeWidth={active ? 3 : 2} />
                  <text
                    x={node.x}
                    y={node.y + 3}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.type}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 38}
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="monospace"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Node Details */}
        <aside className="lg:col-span-12 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-action-deep dark:text-action">
              Objet AD · {selectedNode.type} · {selectedNode.tier}
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {selectedNode.label}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedNode.details}
            </p>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-slate-200/70 dark:border-white/[0.06]">
            <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400 uppercase">
              Attributs LDAP / ACL
            </div>
            {selectedNode.attributes.map((attr) => (
              <div
                key={attr}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 font-mono text-xs text-slate-700 dark:text-teal-200"
              >
                {attr}
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Bottom 2-column: Windows Event Logs + AD Hardening Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Windows Event Logs */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-action-deep dark:text-action" />
              Journaux Windows Security (DC01 &amp; SRV-APP02)
            </h3>
            <div className="flex flex-wrap items-center gap-1">
              {(['all', 4624, 4672, 4769, 4662, 4768] as const).map((eid) => (
                <button
                  key={String(eid)}
                  type="button"
                  onClick={() => {
                    playClick();
                    setEventFilter(eid);
                  }}
                  className={`px-2 py-1 text-xs font-mono font-semibold rounded-md transition-colors ${
                    eventFilter === eid
                      ? 'bg-action-deep text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {eid === 'all' ? 'Tous' : `ID ${eid}`}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredEvents.map((ev, idx) => (
              <div
                key={`${ev.eventId}-${idx}`}
                className="p-3.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-slate-900/60 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Event ID {ev.eventId} · {ev.host}
                  </span>
                  <span
                    className={`font-semibold ${
                      ev.severity === 'Critique'
                        ? 'text-rose-700 dark:text-rose-400'
                        : ev.severity === 'Haute'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {ev.severity} · {ev.time}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">{ev.summary}</p>
                <pre tabIndex={0} className="p-2.5 rounded-lg bg-slate-950 text-teal-200 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
                  {ev.raw}
                </pre>
              </div>
            ))}
          </div>
        </section>

        {/* AD Remediation Console */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-action-deep dark:text-action" />
              Console de durcissement Active Directory (PowerShell / GPO)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Exécutez chaque remédiation pour rompre les 3 chemins BloodHound vers DC01 et sécuriser le Tier 0.
            </p>
          </div>

          <div className="space-y-3">
            {REMEDIATIONS.map((rem) => {
              const done = appliedRemediations.includes(rem.id);
              return (
                <div
                  key={rem.id}
                  className={`p-4 rounded-xl border space-y-2.5 transition-colors ${
                    done
                      ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50/60 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {rem.title}
                    </div>
                    {done ? (
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Appliqué
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApplyRemediation(rem.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Durcir AD
                      </button>
                    )}
                  </div>
                  <pre tabIndex={0} className="p-2.5 rounded-lg bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
                    PS C:\&gt; {rem.command}
                  </pre>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{rem.impact}</p>
                </div>
              );
            })}
          </div>

          {allPathsSecured && (
            <div className="p-4 rounded-xl border border-amber-300 dark:border-reward/40 bg-amber-50 dark:bg-reward/10 text-xs text-amber-900 dark:text-reward flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-amber-700 dark:text-reward shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Audit Active Directory validé (+140 XP)</div>
                <p className="mt-0.5">
                  Tous les chemins BloodHound vers DC01 sont rompus : Kerberoasting (gMSA/AES256), Pass-the-Hash (Protected Users) et DCSync (ACL Tier 0).
                </p>
              </div>
            </div>
          )}

          {!allPathsSecured && (
            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
              Astuce : cliquez sur un nœud du graphe pour inspecter ses attributs LDAP et corrélez avec l’Event ID correspondant.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
