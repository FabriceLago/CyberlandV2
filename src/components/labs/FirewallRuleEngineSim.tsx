import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { playClick, playError, playPacket, playSuccess } from '../../utils/sound';

interface FirewallRuleEngineSimProps {
  onCompleteLab?: () => void;
}

type FwAction = 'ALLOW' | 'DENY';
type FwProto = 'TCP' | 'UDP' | 'ICMP' | 'ANY';
type FwDirection = 'INBOUND' | 'INTERNAL';

interface FirewallRule {
  id: string;
  enabled: boolean;
  action: FwAction;
  direction: FwDirection;
  srcCidr: string;
  dstCidr: string;
  proto: FwProto;
  port: string; // 'ANY' or number string
  log: boolean;
  comment: string;
}

interface TestPacket {
  id: string;
  label: string;
  direction: FwDirection;
  srcIp: string;
  dstIp: string;
  proto: Exclude<FwProto, 'ANY'>;
  port: number;
}

interface EvaluationResult {
  action: FwAction;
  matchedRuleId: string | null;
  matchedRuleIndex: number | null;
  logged: boolean;
  steps: { ruleId: string; index: number; matched: boolean; reason: string }[];
}

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let val = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    val = (val << 8) | n;
  }
  return val >>> 0;
}

function matchesCidr(ip: string, cidr: string): boolean {
  const clean = cidr.trim().toUpperCase();
  if (clean === 'ANY' || clean === '0.0.0.0/0') return true;
  const [netStr, prefixStr] = clean.split('/');
  const ipInt = ipToInt(ip);
  const netInt = ipToInt(netStr);
  if (ipInt === null || netInt === null) return false;
  const prefix = prefixStr === undefined ? 32 : Number(prefixStr);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return false;
  if (prefix === 0) return true;
  const mask = (~0 << (32 - prefix)) >>> 0;
  return (ipInt & mask) === (netInt & mask);
}

function evaluatePacket(rules: FirewallRule[], pkt: TestPacket): EvaluationResult {
  const steps: EvaluationResult['steps'] = [];
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    if (!r.enabled) {
      steps.push({ ruleId: r.id, index: i + 1, matched: false, reason: 'Règle désactivée' });
      continue;
    }
    const dirOk = r.direction === pkt.direction;
    const srcOk = matchesCidr(pkt.srcIp, r.srcCidr);
    const dstOk = matchesCidr(pkt.dstIp, r.dstCidr);
    const protoOk = r.proto === 'ANY' || r.proto === pkt.proto;
    const portOk =
      r.port.trim().toUpperCase() === 'ANY' ||
      pkt.proto === 'ICMP' ||
      Number(r.port) === pkt.port;

    if (dirOk && srcOk && dstOk && protoOk && portOk) {
      steps.push({
        ruleId: r.id,
        index: i + 1,
        matched: true,
        reason: `Correspondance → ${r.action}${r.log ? ' + LOG' : ''}`,
      });
      return {
        action: r.action,
        matchedRuleId: r.id,
        matchedRuleIndex: i + 1,
        logged: r.log,
        steps,
      };
    }

    const mismatch: string[] = [];
    if (!dirOk) mismatch.push('direction');
    if (!srcOk) mismatch.push('source');
    if (!dstOk) mismatch.push('destination');
    if (!protoOk) mismatch.push('protocole');
    if (!portOk) mismatch.push('port');
    steps.push({
      ruleId: r.id,
      index: i + 1,
      matched: false,
      reason: `Non pertinent (${mismatch.join(', ')})`,
    });
  }

  return {
    action: 'DENY',
    matchedRuleId: null,
    matchedRuleIndex: null,
    logged: true,
    steps,
  };
}

const VULNERABLE_PRESET: FirewallRule[] = [
  {
    id: 'r-any-in',
    enabled: true,
    action: 'ALLOW',
    direction: 'INBOUND',
    srcCidr: '0.0.0.0/0',
    dstCidr: '10.10.0.0/24',
    proto: 'ANY',
    port: 'ANY',
    log: false,
    comment: 'Temporaire : tout ouvrir vers DMZ (DANGEREUX)',
  },
  {
    id: 'r-dmz-lan',
    enabled: true,
    action: 'ALLOW',
    direction: 'INTERNAL',
    srcCidr: '10.10.0.0/24',
    dstCidr: '10.20.0.0/24',
    proto: 'TCP',
    port: '3389',
    log: false,
    comment: 'RDP ouvert depuis DMZ vers LAN Admin',
  },
];

const ZERO_TRUST_PRESET: FirewallRule[] = [
  {
    id: 'zt-https',
    enabled: true,
    action: 'ALLOW',
    direction: 'INBOUND',
    srcCidr: '0.0.0.0/0',
    dstCidr: '10.10.0.10/32',
    proto: 'TCP',
    port: '443',
    log: false,
    comment: 'Autoriser HTTPS public vers Reverse Proxy DMZ',
  },
  {
    id: 'zt-deny-admin',
    enabled: true,
    action: 'DENY',
    direction: 'INBOUND',
    srcCidr: '0.0.0.0/0',
    dstCidr: '10.10.0.0/24',
    proto: 'TCP',
    port: '22',
    log: true,
    comment: 'Bloquer & journaliser SSH depuis Internet',
  },
  {
    id: 'zt-api-db',
    enabled: true,
    action: 'ALLOW',
    direction: 'INTERNAL',
    srcCidr: '10.10.0.20/32',
    dstCidr: '10.30.0.50/32',
    proto: 'TCP',
    port: '5432',
    log: false,
    comment: 'Flux applicatif API → PostgreSQL uniquement',
  },
  {
    id: 'zt-deny-dmz-lan',
    enabled: true,
    action: 'DENY',
    direction: 'INTERNAL',
    srcCidr: '10.10.0.0/24',
    dstCidr: '10.20.0.0/24',
    proto: 'ANY',
    port: 'ANY',
    log: true,
    comment: 'Isoler DMZ du LAN Admin (anti mouvement latéral)',
  },
];

const QUICK_PACKETS: TestPacket[] = [
  {
    id: 'pkt-https',
    label: 'HTTPS Client → Reverse Proxy DMZ',
    direction: 'INBOUND',
    srcIp: '203.0.113.45',
    dstIp: '10.10.0.10',
    proto: 'TCP',
    port: 443,
  },
  {
    id: 'pkt-ssh',
    label: 'SSH Attaquant Internet → DMZ',
    direction: 'INBOUND',
    srcIp: '185.220.101.9',
    dstIp: '10.10.0.10',
    proto: 'TCP',
    port: 22,
  },
  {
    id: 'pkt-sql-ok',
    label: 'API Prod → PostgreSQL Data',
    direction: 'INTERNAL',
    srcIp: '10.10.0.20',
    dstIp: '10.30.0.50',
    proto: 'TCP',
    port: 5432,
  },
  {
    id: 'pkt-dmz-rdp',
    label: 'Serveur DMZ → RDP LAN Admin',
    direction: 'INTERNAL',
    srcIp: '10.10.0.10',
    dstIp: '10.20.0.15',
    proto: 'TCP',
    port: 3389,
  },
  {
    id: 'pkt-sql-bad',
    label: 'Internet → PostgreSQL direct',
    direction: 'INBOUND',
    srcIp: '198.51.100.77',
    dstIp: '10.30.0.50',
    proto: 'TCP',
    port: 5432,
  },
];

export const FirewallRuleEngineSim: React.FC<FirewallRuleEngineSimProps> = ({
  onCompleteLab,
}) => {
  const [rules, setRules] = useState<FirewallRule[]>(VULNERABLE_PRESET);
  const [activePacket, setActivePacket] = useState<TestPacket>(QUICK_PACKETS[0]);
  const [lastEval, setLastEval] = useState<EvaluationResult>(() =>
    evaluatePacket(VULNERABLE_PRESET, QUICK_PACKETS[0])
  );
  const [connLog, setConnLog] = useState<
    { id: string; time: string; pkt: TestPacket; action: FwAction; ruleRef: string }[]
  >([]);
  const [awarded, setAwarded] = useState(false);

  // New rule draft state
  const [newAction, setNewAction] = useState<FwAction>('ALLOW');
  const [newDir, setNewDir] = useState<FwDirection>('INBOUND');
  const [newSrc, setNewSrc] = useState('0.0.0.0/0');
  const [newDst, setNewDst] = useState('10.10.0.10/32');
  const [newProto, setNewProto] = useState<FwProto>('TCP');
  const [newPort, setNewPort] = useState('443');
  const [newLog, setNewLog] = useState(true);
  const [newComment, setNewComment] = useState('');

  const complianceChecks = useMemo(() => {
    const httpsRes = evaluatePacket(rules, QUICK_PACKETS[0]);
    const sshRes = evaluatePacket(rules, QUICK_PACKETS[1]);
    const sqlOkRes = evaluatePacket(rules, QUICK_PACKETS[2]);
    const rdpRes = evaluatePacket(rules, QUICK_PACKETS[3]);
    const sqlBadRes = evaluatePacket(rules, QUICK_PACKETS[4]);

    return [
      {
        id: 'c-https',
        label: 'Autoriser HTTPS (TCP/443) d’Internet vers le Reverse Proxy (10.10.0.10)',
        pass: httpsRes.action === 'ALLOW',
      },
      {
        id: 'c-ssh',
        label: 'Bloquer SSH (TCP/22) depuis Internet vers la DMZ',
        pass: sshRes.action === 'DENY',
      },
      {
        id: 'c-sql-ok',
        label: 'Autoriser le flux interne API (10.10.0.20) → PostgreSQL (10.30.0.50:5432)',
        pass: sqlOkRes.action === 'ALLOW',
      },
      {
        id: 'c-rdp',
        label: 'Bloquer tout mouvement latéral RDP (3389) de la DMZ vers le LAN Admin (10.20.0.0/24)',
        pass: rdpRes.action === 'DENY',
      },
      {
        id: 'c-sql-bad',
        label: 'Bloquer tout accès direct Internet → PostgreSQL (10.30.0.50:5432)',
        pass: sqlBadRes.action === 'DENY',
      },
    ];
  }, [rules]);

  const passedChecks = complianceChecks.filter((c) => c.pass).length;

  const checkAwardForRules = (nextRules: FirewallRule[]) => {
    const ok =
      evaluatePacket(nextRules, QUICK_PACKETS[0]).action === 'ALLOW' &&
      evaluatePacket(nextRules, QUICK_PACKETS[1]).action === 'DENY' &&
      evaluatePacket(nextRules, QUICK_PACKETS[2]).action === 'ALLOW' &&
      evaluatePacket(nextRules, QUICK_PACKETS[3]).action === 'DENY' &&
      evaluatePacket(nextRules, QUICK_PACKETS[4]).action === 'DENY';
    if (ok && !awarded) {
      setAwarded(true);
      playSuccess();
      onCompleteLab?.();
    }
  };

  const updateRules = (updater: (prev: FirewallRule[]) => FirewallRule[]) => {
    setRules((prev) => {
      const next = updater(prev);
      setLastEval(evaluatePacket(next, activePacket));
      checkAwardForRules(next);
      return next;
    });
  };

  const handleRunPacket = (pkt: TestPacket) => {
    playPacket();
    setActivePacket(pkt);
    const res = evaluatePacket(rules, pkt);
    setLastEval(res);
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
      2,
      '0'
    )}:${String(now.getSeconds()).padStart(2, '0')}`;
    setConnLog((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time,
        pkt,
        action: res.action,
        ruleRef: res.matchedRuleIndex ? `Règle #${res.matchedRuleIndex}` : 'Implicit DENY ALL',
      },
      ...prev.slice(0, 9),
    ]);
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrc.trim() || !newDst.trim()) {
      playError();
      return;
    }
    playClick();
    const rule: FirewallRule = {
      id: `rule-${Date.now()}`,
      enabled: true,
      action: newAction,
      direction: newDir,
      srcCidr: newSrc.trim(),
      dstCidr: newDst.trim(),
      proto: newProto,
      port: newPort.trim() || 'ANY',
      log: newLog,
      comment: newComment.trim() || `${newAction} ${newProto}/${newPort || 'ANY'}`,
    };
    updateRules((prev) => [...prev, rule]);
    setNewComment('');
  };

  const moveRule = (index: number, delta: -1 | 1) => {
    playClick();
    updateRules((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
            Moteur Pare-feu Stateful · Évaluation First-Match-Wins · {passedChecks}/{complianceChecks.length} contrôles sécurité conformes
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Simulateur Pare-feu Stateful &amp; Règles ACL
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Éditez, réordonnez et testez vos règles CIDR/ports paquet par paquet. Observez l’impact de l’ordre des règles (masquage) et de la règle finale implicite <code className="font-mono">DENY ALL</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              updateRules(() => VULNERABLE_PRESET);
            }}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          >
            Politique permissive
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              updateRules(() => ZERO_TRUST_PRESET);
            }}
            className="px-3 py-2 text-xs font-semibold rounded-lg text-white bg-action-deep hover:bg-teal-800"
          >
            Modèle Zero Trust
          </button>
        </div>
      </div>

      {/* Rules Table */}
      <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400">
          <span>Table des règles (évaluée de haut en bas — première correspondance appliquée)</span>
          <span className="tabular-nums">{rules.length} règle(s) + Implicit DENY ALL</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 font-mono border-b border-slate-200/80 dark:border-white/[0.08]">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Flux</th>
                <th className="py-2.5 px-3">Source CIDR</th>
                <th className="py-2.5 px-3">Destination CIDR</th>
                <th className="py-2.5 px-3">Proto/Port</th>
                <th className="py-2.5 px-3">Commentaire</th>
                <th className="py-2.5 px-3 text-right">Ordre / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-mono">
              {rules.map((r, idx) => {
                const isMatched = lastEval.matchedRuleId === r.id;
                return (
                  <tr
                    key={r.id}
                    className={`${
                      isMatched
                        ? 'bg-teal-50/90 dark:bg-teal-500/15'
                        : !r.enabled
                          ? 'opacity-50'
                          : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 tabular-nums font-bold text-slate-700 dark:text-slate-200">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`font-bold ${
                          r.action === 'ALLOW'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {r.action}
                      </span>
                      {r.log && (
                        <span className="ml-1.5 text-xs text-slate-600 dark:text-slate-400">+LOG</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{r.direction}</td>
                    <td className="py-2.5 px-3 text-slate-900 dark:text-white">{r.srcCidr}</td>
                    <td className="py-2.5 px-3 text-slate-900 dark:text-white">{r.dstCidr}</td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-200">
                      {r.proto}/{r.port}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-slate-600 dark:text-slate-400 max-w-[220px] truncate">
                      {r.comment}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveRule(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Monter la règle"
                          className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRule(idx, 1)}
                          disabled={idx === rules.length - 1}
                          aria-label="Descendre la règle"
                          className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            updateRules((prev) =>
                              prev.map((item) =>
                                item.id === r.id ? { ...item, enabled: !item.enabled } : item
                              )
                            );
                          }}
                          className="px-2 py-1 text-xs font-sans font-semibold rounded border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10"
                        >
                          {r.enabled ? 'Actif' : 'Inactif'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            updateRules((prev) => prev.filter((item) => item.id !== r.id));
                          }}
                          aria-label="Supprimer la règle"
                          className="p-1 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* Implicit Deny Row */}
              <tr
                className={
                  lastEval.matchedRuleId === null
                    ? 'bg-rose-50/80 dark:bg-rose-500/15'
                    : 'bg-slate-50/70 dark:bg-white/[0.02]'
                }
              >
                <td className="py-2.5 px-3 text-slate-400">∞</td>
                <td className="py-2.5 px-3 font-bold text-rose-700 dark:text-rose-400">
                  DENY <span className="text-xs text-slate-600 dark:text-slate-400 font-normal">+LOG</span>
                </td>
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">ANY</td>
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">0.0.0.0/0</td>
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">0.0.0.0/0</td>
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">ANY/ANY</td>
                <td colSpan={2} className="py-2.5 px-3 font-sans text-slate-600 dark:text-slate-400 italic">
                  Règle implicite finale (tout flux non explicitement autorisé est bloqué)
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Add Rule Bar */}
        <form
          onSubmit={handleAddRule}
          className="p-4 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Action</label>
            <select
              value={newAction}
              aria-label="Action"
              onChange={(e) => setNewAction(e.target.value as FwAction)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
            >
              <option value="ALLOW">ALLOW</option>
              <option value="DENY">DENY</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Flux</label>
            <select
              value={newDir}
              aria-label="Flux"
              onChange={(e) => setNewDir(e.target.value as FwDirection)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
            >
              <option value="INBOUND">INBOUND</option>
              <option value="INTERNAL">INTERNAL</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Source CIDR</label>
            <input
              type="text"
              value={newSrc}
              aria-label="Source CIDR"
              onChange={(e) => setNewSrc(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Dest CIDR</label>
            <input
              type="text"
              value={newDst}
              aria-label="Dest CIDR"
              onChange={(e) => setNewDst(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Protocole</label>
            <select
              value={newProto}
              aria-label="Protocole"
              onChange={(e) => setNewProto(e.target.value as FwProto)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
            >
              <option value="TCP">TCP</option>
              <option value="UDP">UDP</option>
              <option value="ICMP">ICMP</option>
              <option value="ANY">ANY</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Port</label>
            <input
              type="text"
              value={newPort}
              aria-label="Port"
              onChange={(e) => setNewPort(e.target.value)}
              placeholder="443 ou ANY"
              className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Libellé</label>
            <input
              type="text"
              value={newComment}
              aria-label="Libellé"
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Ex: HTTPS DMZ"
              className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 shrink-0">
              <input
                type="checkbox"
                checked={newLog}
                onChange={(e) => setNewLog(e.target.checked)}
              />
              Log
            </label>
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg text-white bg-action-deep hover:bg-teal-800"
            >
              <Plus className="w-3.5 h-3.5" />
              Ajouter
            </button>
          </div>
        </form>
      </div>

      {/* Packet Blaster + Compliance Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Injecteur de paquets &amp; trace d’évaluation en direct
          </h3>

          <div className="flex flex-wrap gap-2">
            {QUICK_PACKETS.map((pkt) => {
              const selected = activePacket.id === pkt.id;
              return (
                <button
                  key={pkt.id}
                  type="button"
                  onClick={() => handleRunPacket(pkt)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    selected
                      ? 'bg-action-deep text-white'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10'
                  }`}
                >
                  <Play className="w-3 h-3" />
                  {pkt.label}
                </button>
              );
            })}
          </div>

          <div className="p-4 rounded-lg bg-[#070D19] text-slate-100 font-mono text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
              <span>
                Paquet : {activePacket.direction} · {activePacket.srcIp} → {activePacket.dstIp}{' '}
                ({activePacket.proto}/{activePacket.port})
              </span>
              <span
                className={`font-bold ${
                  lastEval.action === 'ALLOW' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                VERDICT : {lastEval.action}{' '}
                {lastEval.matchedRuleIndex
                  ? `(Règle #${lastEval.matchedRuleIndex})`
                  : '(Implicit DENY ALL)'}
              </span>
            </div>

            {lastEval.steps.map((s) => (
              <div
                key={s.ruleId}
                className={s.matched ? 'text-teal-300 font-semibold' : 'text-slate-400'}
              >
                Règle #{s.index} : {s.reason}
              </div>
            ))}
            {lastEval.matchedRuleId === null && (
              <div className="text-rose-400 font-semibold">
                Fin de table → Règle implicite DENY ALL + journalisation SIEM.
              </div>
            )}
          </div>

          {connLog.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Journal Stateful récent :
              </div>
              <div className="space-y-1 font-mono text-xs">
                {connLog.slice(0, 4).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300"
                  >
                    <span className="truncate">
                      [{entry.time}] {entry.pkt.srcIp} → {entry.pkt.dstIp}:{entry.pkt.port} ({entry.ruleRef})
                    </span>
                    <span
                      className={
                        entry.action === 'ALLOW'
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : 'text-rose-700 dark:text-rose-400 font-semibold'
                      }
                    >
                      {entry.action === 'ALLOW' ? 'ESTABLISHED' : 'DROPPED'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Security Policy Audit */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Audit de conformité Pare-feu
            </h3>
            <span className="font-mono text-xs font-semibold text-action-deep dark:text-action tabular-nums">
              {passedChecks}/{complianceChecks.length}
            </span>
          </div>

          <div className="space-y-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
            {complianceChecks.map((chk) => (
              <div key={chk.id} className="pt-3 first:pt-0 flex items-start gap-2.5 text-xs">
                {chk.pass ? (
                  <CheckCircle2 className="w-4 h-4 text-amber-700 dark:text-reward shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <span
                  className={
                    chk.pass
                      ? 'text-amber-700 dark:text-reward font-medium'
                      : 'text-slate-700 dark:text-slate-300'
                  }
                >
                  {chk.label}
                </span>
              </div>
            ))}
          </div>

          {passedChecks === complianceChecks.length ? (
            <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-reward/10 border border-amber-300 dark:border-reward/40 text-xs text-amber-900 dark:text-reward flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>Politique pare-feu durcie validée !</strong> +140 XP attribués. Tous les flux légitimes passent et les mouvements latéraux sont neutralisés.
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                Supprimez ou restreignez la règle <code className="font-mono">ALLOW ANY</code> vers la DMZ, autorisez uniquement HTTPS 443 et API→PostgreSQL 5432, et bloquez le RDP inter-zones.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
