import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Container,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import { playClick, playError, playPacket, playSuccess } from '../../utils/sound';

interface K8sClusterSimProps {
  onCompleteLab?: () => void;
}

interface K8sDeployment {
  name: string;
  namespace: 'ingress-dmz' | 'app-prod' | 'data-secure';
  replicas: number;
  image: string;
  runAsNonRoot: boolean;
  readOnlyFs: boolean;
  port: number;
}

interface K8sState {
  deployments: K8sDeployment[];
  defaultDenyIngress: boolean;
  allowIngressToFront: boolean;
  allowFrontToApi: boolean;
  allowApiToDb: boolean;
  lateralProbeBlockedVerified: boolean;
}

function initialK8sState(): K8sState {
  return {
    deployments: [
      {
        name: 'ingress-gw',
        namespace: 'ingress-dmz',
        replicas: 2,
        image: 'envoyproxy/envoy:v1.31',
        runAsNonRoot: true,
        readOnlyFs: true,
        port: 443,
      },
      {
        name: 'web-front',
        namespace: 'app-prod',
        replicas: 2,
        image: 'cyberland/web-front:2.4',
        runAsNonRoot: true,
        readOnlyFs: false,
        port: 8080,
      },
      {
        name: 'api-core',
        namespace: 'app-prod',
        replicas: 1,
        image: 'cyberland/api-core:3.1',
        runAsNonRoot: false,
        readOnlyFs: false,
        port: 3000,
      },
      {
        name: 'postgres-db',
        namespace: 'data-secure',
        replicas: 1,
        image: 'postgres:16-alpine',
        runAsNonRoot: true,
        readOnlyFs: false,
        port: 5432,
      },
    ],
    defaultDenyIngress: false,
    allowIngressToFront: true,
    allowFrontToApi: true,
    allowApiToDb: true,
    lateralProbeBlockedVerified: false,
  };
}

interface TrafficProbe {
  id: string;
  label: string;
  from: string;
  to: string;
  port: number;
  expectedAllow: boolean;
}

const TRAFFIC_PROBES: TrafficProbe[] = [
  {
    id: 'p-ing-front',
    label: 'Ingress GW → web-front:8080',
    from: 'ingress-gw',
    to: 'web-front',
    port: 8080,
    expectedAllow: true,
  },
  {
    id: 'p-front-api',
    label: 'web-front → api-core:3000',
    from: 'web-front',
    to: 'api-core',
    port: 3000,
    expectedAllow: true,
  },
  {
    id: 'p-api-db',
    label: 'api-core → postgres-db:5432',
    from: 'api-core',
    to: 'postgres-db',
    port: 5432,
    expectedAllow: true,
  },
  {
    id: 'p-lateral-db',
    label: 'Mouvement latéral : web-front (compromis) → postgres-db:5432',
    from: 'web-front',
    to: 'postgres-db',
    port: 5432,
    expectedAllow: false,
  },
];

function evaluateProbe(state: K8sState, probe: TrafficProbe): boolean {
  if (!state.defaultDenyIngress) {
    // Flat cluster network: everything can talk to everything
    return true;
  }
  if (probe.from === 'ingress-gw' && probe.to === 'web-front') return state.allowIngressToFront;
  if (probe.from === 'web-front' && probe.to === 'api-core') return state.allowFrontToApi;
  if (probe.from === 'api-core' && probe.to === 'postgres-db') return state.allowApiToDb;
  return false;
}

const KUBECTL_QUICK_CMDS = [
  'kubectl get pods -A',
  'kubectl get netpol -A',
  'kubectl scale deployment api-core --replicas=3',
  'kubectl apply -f netpol-zero-trust.yaml',
  'kubectl apply -f pod-security-hardening.yaml',
  'kubectl describe pod api-core',
];

export const K8sClusterSim: React.FC<K8sClusterSimProps> = ({ onCompleteLab }) => {
  const [cluster, setCluster] = useState<K8sState>(() => initialK8sState());
  const [cmdInput, setCmdInput] = useState('');
  const [awarded, setAwarded] = useState(false);
  const [terminalLines, setTerminalLines] = useState<{ text: string; tone?: 'ok' | 'err' | 'info' }[]>([
    {
      text: 'Cluster Kubernetes v1.31 (context: prod-eu-west) prêt. Tapez une commande kubectl ou utilisez les contrôles ci-dessous.',
      tone: 'info',
    },
  ]);
  const [lastProbeMsg, setLastProbeMsg] = useState<string | null>(null);

  const apiDep = cluster.deployments.find((d) => d.name === 'api-core')!;

  const objectives = useMemo(() => {
    const lateralBlocked = !evaluateProbe(cluster, TRAFFIC_PROBES[3]);
    const legitFlowsOk =
      evaluateProbe(cluster, TRAFFIC_PROBES[0]) &&
      evaluateProbe(cluster, TRAFFIC_PROBES[1]) &&
      evaluateProbe(cluster, TRAFFIC_PROBES[2]);

    return [
      {
        id: 'scale',
        label: 'Assurer la haute disponibilité : scaler api-core à au moins 2 réplicas',
        done: apiDep.replicas >= 2,
      },
      {
        id: 'deny',
        label: 'Activer la NetworkPolicy default-deny-ingress sur le cluster',
        done: cluster.defaultDenyIngress,
      },
      {
        id: 'segment',
        label: 'Maintenir les 3 flux légitimes tout en bloquant web-front → postgres-db',
        done: legitFlowsOk && lateralBlocked,
      },
      {
        id: 'nonroot',
        label: 'Durcir le SecurityContext d’api-core (runAsNonRoot + readOnlyRootFilesystem)',
        done: apiDep.runAsNonRoot && apiDep.readOnlyFs,
      },
      {
        id: 'probe',
        label: 'Exécuter la sonde de mouvement latéral et confirmer son blocage (DROP)',
        done: cluster.lateralProbeBlockedVerified && lateralBlocked,
      },
    ];
  }, [cluster, apiDep]);

  const completedCount = objectives.filter((o) => o.done).length;

  const checkAward = (next: K8sState) => {
    const api = next.deployments.find((d) => d.name === 'api-core')!;
    const lateralBlocked = !evaluateProbe(next, TRAFFIC_PROBES[3]);
    const legitFlowsOk =
      evaluateProbe(next, TRAFFIC_PROBES[0]) &&
      evaluateProbe(next, TRAFFIC_PROBES[1]) &&
      evaluateProbe(next, TRAFFIC_PROBES[2]);
    const allOk =
      api.replicas >= 2 &&
      next.defaultDenyIngress &&
      legitFlowsOk &&
      lateralBlocked &&
      api.runAsNonRoot &&
      api.readOnlyFs &&
      next.lateralProbeBlockedVerified;

    if (allOk && !awarded) {
      setAwarded(true);
      playSuccess();
      onCompleteLab?.();
    }
  };

  const updateCluster = (updater: (prev: K8sState) => K8sState) => {
    setCluster((prev) => {
      const next = updater(prev);
      checkAward(next);
      return next;
    });
  };

  const runKubectl = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    playClick();

    const lower = cmd.toLowerCase();
    let out = '';
    let tone: 'ok' | 'err' | 'info' = 'info';

    if (lower === 'help' || lower === 'kubectl') {
      out = [
        'Commandes kubectl supportées :',
        '  kubectl get pods -A',
        '  kubectl get netpol -A',
        '  kubectl describe pod api-core',
        '  kubectl scale deployment api-core --replicas=3',
        '  kubectl apply -f netpol-zero-trust.yaml',
        '  kubectl apply -f pod-security-hardening.yaml',
      ].join('\n');
    } else if (lower.startsWith('kubectl get pods')) {
      const rows: string[] = ['NAMESPACE     NAME                      READY   STATUS    SECURITY'];
      cluster.deployments.forEach((d) => {
        for (let i = 1; i <= d.replicas; i++) {
          rows.push(
            `${d.namespace.padEnd(13)} ${(d.name + '-' + i).padEnd(25)} 1/1     Running   ${
              d.runAsNonRoot ? 'non-root' : 'ROOT (!)'
            }`
          );
        }
      });
      out = rows.join('\n');
    } else if (lower.startsWith('kubectl get netpol')) {
      if (!cluster.defaultDenyIngress) {
        out = 'No resources found across namespaces (réseau plat : tous les pods communiquent librement !)';
        tone = 'err';
      } else {
        out = [
          'NAMESPACE     NAME                   POD-SELECTOR',
          'app-prod      default-deny-ingress   <all>',
          'data-secure   default-deny-ingress   <all>',
          ...(cluster.allowApiToDb ? ['data-secure   allow-api-to-postgres  app=postgres-db'] : []),
        ].join('\n');
        tone = 'ok';
      }
    } else if (lower.startsWith('kubectl scale deployment')) {
      const match = lower.match(/deployment\s+([\w-]+)\s+--replicas=(\d+)/);
      if (!match) {
        out = 'Usage : kubectl scale deployment api-core --replicas=3';
        tone = 'err';
      } else {
        const [, depName, repStr] = match;
        const count = Math.max(1, Math.min(5, Number(repStr)));
        const found = cluster.deployments.some((d) => d.name === depName);
        if (!found) {
          out = `Error from server (NotFound): deployments.apps "${depName}" not found`;
          tone = 'err';
        } else {
          updateCluster((prev) => ({
            ...prev,
            deployments: prev.deployments.map((d) =>
              d.name === depName ? { ...d, replicas: count } : d
            ),
          }));
          out = `deployment.apps/${depName} scaled to ${count} replica(s)`;
          tone = 'ok';
        }
      }
    } else if (lower.includes('netpol-zero-trust.yaml')) {
      updateCluster((prev) => ({
        ...prev,
        defaultDenyIngress: true,
        allowIngressToFront: true,
        allowFrontToApi: true,
        allowApiToDb: true,
      }));
      out = [
        'networkpolicy.networking.k8s.io/default-deny-ingress configured',
        'networkpolicy.networking.k8s.io/allow-api-to-postgres configured',
      ].join('\n');
      tone = 'ok';
    } else if (lower.includes('pod-security-hardening.yaml')) {
      updateCluster((prev) => ({
        ...prev,
        deployments: prev.deployments.map((d) => ({
          ...d,
          runAsNonRoot: true,
          readOnlyFs: true,
        })),
      }));
      out = 'deployment.apps/api-core patched (runAsNonRoot: true, readOnlyRootFilesystem: true)';
      tone = 'ok';
    } else if (lower.startsWith('kubectl describe pod')) {
      const targetName = cmd.split(/\s+/)[3] ?? 'api-core';
      const dep = cluster.deployments.find((d) => targetName.startsWith(d.name)) ?? apiDep;
      out = [
        `Name:           ${dep.name}-1`,
        `Namespace:      ${dep.namespace}`,
        `Image:          ${dep.image}`,
        `Port:           ${dep.port}/TCP`,
        `SecurityContext:`,
        `  runAsNonRoot:           ${dep.runAsNonRoot}`,
        `  readOnlyRootFilesystem: ${dep.readOnlyFs}`,
      ].join('\n');
    } else {
      playError();
      out = `Commande non reconnue : "${cmd}". Tapez "help" pour la liste des commandes kubectl.`;
      tone = 'err';
    }

    setTerminalLines((prev) => [...prev, { text: `$ ${cmd}`, tone: 'info' }, { text: out, tone }]);
    setCmdInput('');
  };

  const handleTestProbe = (probe: TrafficProbe) => {
    playPacket();
    const allowed = evaluateProbe(cluster, probe);
    const isExpected = allowed === probe.expectedAllow;
    if (probe.id === 'p-lateral-db' && !allowed) {
      updateCluster((prev) => ({ ...prev, lateralProbeBlockedVerified: true }));
      playSuccess();
    } else if (!isExpected) {
      playError();
    }

    setLastProbeMsg(
      `${probe.label} → ${allowed ? 'AUTORISÉ (TCP 200/Connected)' : 'BLOQUÉ par NetworkPolicy (DROP)'}${
        isExpected ? ' · Conforme' : ' · À CORRIGER !'
      }`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
            Cloud-Native &amp; DevSecOps · Kubernetes CKA/CKS · {completedCount}/{objectives.length} objectifs validés
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Simulateur Cluster Kubernetes &amp; NetworkPolicies
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Pilotez un cluster 3 namespaces via <code className="font-mono">kubectl</code>, durcissez les SecurityContexts, déployez le cloisonnement Zero Trust et bloquez un mouvement latéral vers PostgreSQL.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            setCluster(initialK8sState());
            setLastProbeMsg(null);
            setTerminalLines([{ text: 'Cluster réinitialisé à l’état initial.', tone: 'info' }]);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05] w-fit"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Réinitialiser le cluster
        </button>
      </div>

      {/* Live Cluster Topology Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['ingress-dmz', 'app-prod', 'data-secure'] as const).map((ns) => {
          const deps = cluster.deployments.filter((d) => d.namespace === ns);
          return (
            <div
              key={ns}
              className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-white/[0.06]">
                <span className="font-mono text-xs font-bold text-action-deep dark:text-action">
                  ns/{ns}
                </span>
                <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                  {cluster.defaultDenyIngress ? 'NetPol: Zero Trust' : 'NetPol: Flat (Ouvert)'}
                </span>
              </div>

              <div className="space-y-2.5">
                {deps.map((dep) => (
                  <div
                    key={dep.name}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                        <Container className="w-3.5 h-3.5 text-action-deep" />
                        {dep.name}
                      </span>
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                        {dep.replicas} pod{dep.replicas > 1 ? 's' : ''} · :{dep.port}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                      {dep.runAsNonRoot ? 'non-root ✓' : 'ROOT ⚠'} ·{' '}
                      {dep.readOnlyFs ? 'RO-FS ✓' : 'RW-FS'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Split: kubectl + Traffic Probes & Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive kubectl Terminal */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-[#070D19] text-slate-100 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="inline-flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-action" />
                kubectl · prod-eu-west
              </span>
              <span>YAML &amp; CLI temps réel</span>
            </div>

            <div className="p-4 h-[260px] overflow-y-auto font-mono text-xs space-y-2 leading-relaxed">
              {terminalLines.map((l, i) => (
                <pre
                  key={i}
                  className={`whitespace-pre-wrap break-words font-mono ${
                    l.tone === 'ok'
                      ? 'text-emerald-400'
                      : l.tone === 'err'
                        ? 'text-rose-400'
                        : 'text-slate-200'
                  }`}
                >
                  {l.text}
                </pre>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runKubectl(cmdInput);
              }}
              className="px-4 py-3 border-t border-white/10 flex items-center gap-2 bg-[#0A1324]"
            >
              <span className="font-mono text-xs text-action shrink-0">$</span>
              <input
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                placeholder="Ex: kubectl scale deployment api-core --replicas=3"
                className="flex-1 min-w-0 bg-transparent font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none"
                aria-label="Commande kubectl"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-action-deep hover:bg-teal-800"
              >
                <Play className="w-3 h-3" />
                Lancer
              </button>
            </form>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {KUBECTL_QUICK_CMDS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => runKubectl(c)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-500/15 hover:text-action-deep dark:hover:text-action"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Probes + Checklist */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Sondes réseau inter-pods
            </h3>
            <div className="space-y-2">
              {TRAFFIC_PROBES.map((probe) => {
                const allowed = evaluateProbe(cluster, probe);
                const ok = allowed === probe.expectedAllow;
                return (
                  <button
                    key={probe.id}
                    type="button"
                    onClick={() => handleTestProbe(probe)}
                    className="w-full text-left px-3 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04] flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {probe.label}
                    </span>
                    <span
                      className={`font-mono text-xs font-bold shrink-0 inline-flex items-center gap-1 ${
                        ok
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {allowed ? 'ALLOW' : 'DROP'}
                    </span>
                  </button>
                );
              })}
            </div>
            {lastProbeMsg && (
              <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] font-mono text-xs text-slate-700 dark:text-slate-200">
                {lastProbeMsg}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Objectifs Durcissement CKS
              </h3>
              <span className="font-mono text-xs font-semibold text-amber-700 dark:text-reward tabular-nums">
                {completedCount}/{objectives.length}
              </span>
            </div>
            <div className="space-y-2.5">
              {objectives.map((obj) => (
                <div key={obj.id} className="flex items-start gap-2 text-xs">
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
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-reward/10 border border-amber-300 dark:border-reward/40 text-xs text-amber-900 dark:text-reward flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Cluster Kubernetes durci !</strong> +150 XP attribués.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
