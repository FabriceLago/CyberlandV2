import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Layers,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  ARCH_PALETTE,
  ARCH_PRESETS,
  ARCH_ZONES,
  ArchNodeType,
  ArchZoneId,
  evaluateArchitecture,
  PlacedArchNode,
} from '../../data/proSuiteData';
import { playClick, playError, playSuccess, playVictory } from '../../utils/sound';

interface ArchitectureStudioPanelProps {
  onAwardXp: (xp: number) => void;
}

const STORAGE_KEY = 'cyberland_arch_studio_v1';

type PacketTestType = 'https' | 'sqli' | 'ransomware';

export const ArchitectureStudioPanel: React.FC<ArchitectureStudioPanelProps> = ({ onAwardXp }) => {
  const [nodes, setNodes] = useState<PlacedArchNode[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed as PlacedArchNode[];
      }
    } catch {
      // ignore storage errors
    }
    return ARCH_PRESETS.vulnerable;
  });

  const [targetZone, setTargetZone] = useState<ArchZoneId>('dmz');
  const [packetResult, setPacketResult] = useState<{
    test: PacketTestType;
    blocked: boolean;
    path: string[];
    summary: string;
  } | null>(null);
  const [rewardedHighScore, setRewardedHighScore] = useState(false);

  const persistNodes = (next: PlacedArchNode[]) => {
    setNodes(next);
    setPacketResult(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const audit = useMemo(() => evaluateArchitecture(nodes), [nodes]);

  const handleAddNode = (type: ArchNodeType) => {
    playClick();
    const id = `node-${type}-${Date.now().toString(36)}`;
    const next = [...nodes, { id, type, zone: targetZone }];
    persistNodes(next);

    const nextAudit = evaluateArchitecture(next);
    if (nextAudit.score >= 90 && !rewardedHighScore) {
      setRewardedHighScore(true);
      playVictory();
      onAwardXp(140);
    }
  };

  const handleRemoveNode = (id: string) => {
    playClick();
    persistNodes(nodes.filter((n) => n.id !== id));
  };

  const handleMoveNodeZone = (id: string, nextZone: ArchZoneId) => {
    playClick();
    const next = nodes.map((n) => (n.id === id ? { ...n, zone: nextZone } : n));
    persistNodes(next);
    const nextAudit = evaluateArchitecture(next);
    if (nextAudit.score >= 90 && !rewardedHighScore) {
      setRewardedHighScore(true);
      playVictory();
      onAwardXp(140);
    }
  };

  const handleRunPacketTest = (test: PacketTestType) => {
    const has = (t: ArchNodeType, z?: ArchZoneId) =>
      nodes.some((n) => n.type === t && (z ? n.zone === z : true));

    if (test === 'https') {
      const ok = has('web_server', 'dmz') && has('perimeter_fw');
      if (ok) playSuccess();
      else playError();
      setPacketResult({
        test,
        blocked: !ok,
        path: ['Internet', 'Pare-feu Périmétrique', 'WAF', 'Serveur Web DMZ'],
        summary: ok
          ? 'Trafic HTTPS légitime autorisé sur TCP/443 jusqu’au serveur Web en DMZ sans accès direct au LAN.'
          : 'Impossible de router proprement le trafic HTTPS : placez un Pare-feu Périmétrique et un Serveur Web en Zone 2 (DMZ).',
      });
      return;
    }

    if (test === 'sqli') {
      const blocked = has('waf', 'dmz') && !has('database', 'dmz') && !has('database', 'internet');
      if (blocked) playSuccess();
      else playError();
      setPacketResult({
        test,
        blocked,
        path: blocked
          ? ['Internet', 'WAF DMZ (BLOQUÉ · 403)']
          : ['Internet', 'Serveur Web', 'Base de Données (COMPROMISE)'],
        summary: blocked
          ? 'Attaque SQL Injection interceptée en couche 7 par le WAF avant d’atteindre la base de données isolée.'
          : 'Alerte : sans WAF en DMZ ou avec une base de données exposée en zone publique/DMZ, l’attaque SQLi compromet les données.',
      });
      return;
    }

    // Lateral ransomware movement
    const blocked = has('internal_fw') && has('edr') && has('immutable_backup');
    if (blocked) playSuccess();
    else playError();
    setPacketResult({
      test,
      blocked,
      path: blocked
        ? ['Poste LAN', 'EDR (ALERTE)', 'Pare-feu Interne (SMB BLOQUÉ)', 'Backup 3-2-1-1-0 (INTACT)']
        : ['Poste LAN', 'Active Directory', 'Serveurs & BDD (CHIFFRÉS)'],
      summary: blocked
        ? 'Mouvement latéral stoppé par la segmentation interne + EDR, et sauvegardes immuables intactes.'
        : 'Risque critique : ajoutez la segmentation interne, des agents EDR et une sauvegarde immuable 3-2-1-1-0 pour stopper le ransomware.',
    });
  };

  const handleExportJson = () => {
    playClick();
    const payload = {
      exportedAt: new Date().toISOString(),
      securityScore: audit.score,
      nodes,
      findings: audit.findings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cyberland-architecture-reseau.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const labelForType = (t: ArchNodeType) =>
    ARCH_PALETTE.find((p) => p.type === t)?.label ?? t;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Studio d’Architecture Réseau · 5 zones de sécurité · Audit automatique en direct
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Concevoir &amp; Auditer son Infrastructure Zero Trust
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Placez et déplacez vos équipements dans les 5 zones réseau, corrigez les failles détectées par l’auditeur automatique et simulez le trajet des flux légitimes ou malveillants.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              persistNodes(ARCH_PRESETS.vulnerable);
            }}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          >
            Infra vulnérable à corriger
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              persistNodes(ARCH_PRESETS.zerotrust);
            }}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          >
            Modèle Zero Trust
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              persistNodes([]);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Vider
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-white bg-[#0369A1] hover:bg-[#075985]"
          >
            <Download className="w-3.5 h-3.5" />
            Exporter JSON
          </button>
        </div>
      </div>

      {/* Component Palette */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#0284C7]" />
            Ajouter un composant dans :
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-white/[0.05] rounded-lg">
            {ARCH_ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => {
                  playClick();
                  setTargetZone(z.id);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  targetZone === z.id
                    ? 'bg-white dark:bg-[#0F1626] text-[#0369A1] dark:text-sky-400 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {z.label.replace(/^Zone \d · /, '')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {ARCH_PALETTE.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => handleAddNode(item.type)}
              className="text-start p-3 rounded-lg bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] hover:border-[#0284C7] dark:hover:border-sky-400 transition-colors group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {item.label}
                </span>
                <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0284C7] shrink-0" />
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {item.shortDesc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 5-Zone Architecture Canvas */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {ARCH_ZONES.map((zone) => {
          const zoneNodes = nodes.filter((n) => n.zone === zone.id);
          return (
            <div
              key={zone.id}
              className={`p-3.5 rounded-xl border min-h-[210px] flex flex-col gap-3 ${
                targetZone === zone.id
                  ? 'bg-sky-50/40 dark:bg-sky-500/[0.06] border-[#0284C7]/60'
                  : 'bg-white dark:bg-[#0F1626] border-slate-200/80 dark:border-white/[0.08]'
              }`}
            >
              <div className="pb-2 border-b border-slate-200/70 dark:border-white/[0.06]">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {zone.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {zone.subtitle}
                </div>
              </div>

              <div className="space-y-2 flex-1">
                {zoneNodes.length === 0 ? (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 italic">
                    Aucun composant placé
                  </p>
                ) : (
                  zoneNodes.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#070D19] border border-slate-200/80 dark:border-white/10 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                          {labelForType(n.type)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveNode(n.id)}
                          aria-label={`Supprimer ${labelForType(n.type)}`}
                          className="text-slate-400 hover:text-rose-500 p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <select
                        value={n.zone}
                        onChange={(e) =>
                          handleMoveNodeZone(n.id, e.target.value as ArchZoneId)
                        }
                        aria-label={`Zone pour ${labelForType(n.type)}`}
                        className="w-full text-[11px] px-2 py-1 rounded bg-white dark:bg-[#0F1626] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                      >
                        {ARCH_ZONES.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Packet Path Simulator + Live Auditor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Simulation de trafic
            </div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Tester la résilience de votre topologie
            </h3>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handleRunPacketTest('https')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#0284C7] text-slate-800 dark:text-slate-200 transition-colors"
            >
              <span>1. Requête HTTPS utilisateur légitime (TCP/443)</span>
              <Play className="w-3.5 h-3.5 text-[#0284C7]" />
            </button>
            <button
              type="button"
              onClick={() => handleRunPacketTest('sqli')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#0284C7] text-slate-800 dark:text-slate-200 transition-colors"
            >
              <span>2. Attaque SQL Injection depuis Internet</span>
              <Play className="w-3.5 h-3.5 text-amber-500" />
            </button>
            <button
              type="button"
              onClick={() => handleRunPacketTest('ransomware')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#0284C7] text-slate-800 dark:text-slate-200 transition-colors"
            >
              <span>3. Mouvement latéral Ransomware depuis le LAN</span>
              <Play className="w-3.5 h-3.5 text-rose-500" />
            </button>
          </div>

          {packetResult && (
            <div
              className={`p-3.5 rounded-lg border text-xs space-y-2 ${
                (packetResult.test === 'https' && !packetResult.blocked) ||
                (packetResult.test !== 'https' && packetResult.blocked)
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800/60 text-rose-900 dark:text-rose-200'
              }`}
            >
              <div className="font-mono font-semibold">
                {packetResult.path.join(' → ')}
              </div>
              <p className="leading-relaxed">{packetResult.summary}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Auditeur d’architecture automatique
              </div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Score de sécurité :{' '}
                <span
                  className={
                    audit.score >= 85
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : audit.score >= 60
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }
                >
                  {audit.score}/100
                </span>
              </h3>
            </div>
            {audit.score >= 90 && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                Zero Trust validé (+140 XP)
              </span>
            )}
          </div>

          <div className="divide-y divide-slate-200/70 dark:divide-white/[0.08]">
            {audit.findings.map((f) => (
              <div key={f.id} className="py-2.5 flex items-start gap-2.5">
                {f.severity === 'OK' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      f.severity === 'CRITIQUE'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  />
                )}
                <div className="space-y-0.5 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 me-1.5">
                      [{f.severity}]
                    </span>
                    {f.title}
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">{f.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
