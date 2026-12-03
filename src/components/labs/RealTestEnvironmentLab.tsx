import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Container,
  Copy,
  Download,
  Globe,
  KeyRound,
  Lock,
  Play,
  Radar,
  RefreshCw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  Zap,
} from 'lucide-react';
import { auth } from '../../firebase';
import { sanitizeCsvCell, sanitizeFilenameSlug } from '../../utils/safeExport';
import { playClick } from '../../utils/sound';

interface RealTestEnvironmentLabProps {
  onCompleteProbe?: () => void;
}

type TestbedTab = 'network' | 'api' | 'waf' | 'telemetry' | 'docker';

interface TestbedTelemetryEvent {
  id: string;
  timestamp: string;
  flowId: number;
  category: 'DNS' | 'TLS' | 'API_AUTHZ' | 'RATE_LIMIT' | 'WAF_IPS' | 'CRYPTO';
  method: string;
  path: string;
  target: string;
  statusCode: number;
  verdict: 'ALLOW' | 'ALERT' | 'BLOCK' | 'ERROR';
  ruleSid?: number;
  summary: string;
  latencyMs: number;
}

interface DnsResult {
  domain: string;
  latencyMs: number;
  records: {
    a: string[];
    aaaa: string[];
    mx: string[];
    txt: string[];
    spf: string[];
    dmarc: string[];
  };
}

interface TlsResult {
  domain: string;
  latencyMs: number;
  tls: {
    protocol: string | null;
    cipher: string;
    authorized: boolean;
    authorizationError: string | null;
    subjectCN: string;
    issuerO: string;
    issuerCN: string;
    validFrom: string;
    validTo: string;
    fingerprint256: string;
    resolvedIp: string;
  };
}

interface ApiRecordResponse {
  httpStatus: number;
  latencyMs: number;
  ok: boolean;
  defenseMode?: string;
  bolaExposed?: boolean;
  error?: string;
  message?: string;
  record?: {
    id: string;
    ownerId: string;
    client: string;
    amountEur: number;
    status: string;
    confidentialNote: string;
  };
}

interface RateLimitHit {
  index: number;
  httpStatus: number;
  retryAfter: string | null;
  latencyMs: number;
  message: string;
}

interface WafProbeResult {
  httpStatus: number;
  latencyMs: number;
  mode: 'ips' | 'ids';
  verdict: 'ALLOW' | 'ALERT' | 'BLOCK';
  matchedRules: { sid: number; category: string; label: string }[];
  eveRecord: Record<string, unknown>;
}

const DOMAIN_PRESETS = ['google.com', 'cloudflare.com', 'github.com', 'wikipedia.org'];

const WAF_PRESETS: {
  id: string;
  label: string;
  method: string;
  uri: string;
  userAgent: string;
  payload: string;
}[] = [
  {
    id: 'benign',
    label: 'Trafic sain',
    method: 'GET',
    uri: '/api/v1/courses?island=sentinel',
    userAgent: 'Mozilla/5.0 (Cyberland-Check)',
    payload: '',
  },
  {
    id: 'sqli',
    label: 'SQLi UNION',
    method: 'GET',
    uri: '/api/v1/search?q=1%20UNION%20SELECT%20username,password%20FROM%20users',
    userAgent: 'Mozilla/5.0',
    payload: 'id=1 OR 1=1',
  },
  {
    id: 'sqlmap',
    label: 'Scanner sqlmap',
    method: 'GET',
    uri: '/api/v1/login',
    userAgent: 'sqlmap/1.8.4#stable (https://sqlmap.org)',
    payload: '',
  },
  {
    id: 'xss',
    label: 'XSS <script>',
    method: 'POST',
    uri: '/api/v1/comments',
    userAgent: 'Mozilla/5.0',
    payload: '{"comment":"<script>fetch(\'https://evil.test\')</script>"}',
  },
  {
    id: 'lfi',
    label: 'Path Traversal',
    method: 'GET',
    uri: '/api/v1/download?file=../../../../etc/passwd',
    userAgent: 'curl/8.6.0',
    payload: '',
  },
  {
    id: 'cmdi',
    label: 'Cmd Injection',
    method: 'POST',
    uri: '/api/v1/diag/ping',
    userAgent: 'curl/8.6.0',
    payload: '{"host":"8.8.8.8; whoami"}',
  },
];

const DOCKER_COMPOSE_YAML = `# Environnement Réel de Test Isolé — L'Archipel de Cyberland
# Réseau interne privé (172.28.0.0/24) · Exposition strictement sur 127.0.0.1
services:
  juice-shop:
    image: bkimminich/juice-shop:latest
    container_name: cyberland-target-app
    restart: unless-stopped
    networks:
      cyberland_lab:
        ipv4_address: 172.28.0.10
    security_opt:
      - no-new-privileges:true
    cap_drop:
      - ALL

  nginx-waf:
    image: nginx:1.27-alpine
    container_name: cyberland-reverse-proxy
    depends_on:
      - juice-shop
    ports:
      - "127.0.0.1:8080:80"
    networks:
      cyberland_lab:
        ipv4_address: 172.28.0.20

  suricata:
    image: jasonish/suricata:7.0
    container_name: cyberland-suricata-ids
    network_mode: "service:nginx-waf"
    cap_add:
      - NET_ADMIN
      - NET_RAW
    volumes:
      - ./local.rules:/etc/suricata/rules/local.rules:ro
      - ./logs:/var/log/suricata
    command: -i eth0 -S /etc/suricata/rules/local.rules

networks:
  cyberland_lab:
    driver: bridge
    ipam:
      config:
        - subnet: 172.28.0.0/24
`;

const SURICATA_LOCAL_RULES = `# Règles Suricata locales — Banc d'essai Cyberland
alert http any any -> $HOME_NET any (msg:"CYBERLAND SQLi UNION SELECT"; flow:established,to_server; http.uri; content:"UNION"; nocase; content:"SELECT"; nocase; distance:0; classtype:web-application-attack; sid:1000042; rev:1;)
alert http any any -> $HOME_NET any (msg:"CYBERLAND Scanner sqlmap"; flow:established,to_server; http.user_agent; content:"sqlmap"; nocase; classtype:attempted-recon; sid:1000043; rev:1;)
alert http any any -> $HOME_NET any (msg:"CYBERLAND Path Traversal /etc/passwd"; flow:established,to_server; http.uri; content:"../"; content:"etc/passwd"; nocase; classtype:web-application-attack; sid:1000044; rev:1;)
alert http any any -> $HOME_NET any (msg:"CYBERLAND XSS Script Tag"; flow:established,to_server; http.request_body; content:"<script"; nocase; classtype:web-application-attack; sid:1000045; rev:1;)
`;

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function statusTone(code: number): string {
  if (code >= 200 && code < 300) {
    return 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70';
  }
  if (code === 429) {
    return 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/70';
  }
  return 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/70';
}

function verdictTone(verdict: TestbedTelemetryEvent['verdict']): string {
  switch (verdict) {
    case 'ALLOW':
      return 'text-emerald-700 dark:text-emerald-300';
    case 'ALERT':
      return 'text-amber-700 dark:text-amber-300';
    case 'BLOCK':
      return 'text-rose-700 dark:text-rose-300';
    default:
      return 'text-slate-600 dark:text-slate-400';
  }
}

export const RealTestEnvironmentLab: React.FC<RealTestEnvironmentLabProps> = ({
  onCompleteProbe,
}) => {
  const [activeTab, setActiveTab] = useState<TestbedTab>('network');
  const [completedProbes, setCompletedProbes] = useState<string[]>([]);
  const [xpAwarded, setXpAwarded] = useState(false);

  // Network tab (DNS + TLS)
  const [domainInput, setDomainInput] = useState('cloudflare.com');
  const [dnsLoading, setDnsLoading] = useState(false);
  const [dnsError, setDnsError] = useState<string | null>(null);
  const [dnsResult, setDnsResult] = useState<DnsResult | null>(null);
  const [tlsLoading, setTlsLoading] = useState(false);
  const [tlsError, setTlsError] = useState<string | null>(null);
  const [tlsResult, setTlsResult] = useState<TlsResult | null>(null);

  // API / AuthZ / Crypto / Rate-Limit tab (lab JWT kept in memory only)
  const [labJwt, setLabJwt] = useState<string>('');
  const [labJwtRole, setLabJwtRole] = useState<'learner' | 'analyst'>('learner');
  const [cryptoInput, setCryptoInput] = useState('cyberland-audit-2026');
  const [shaDigest, setShaDigest] = useState<string | null>(null);
  const [jwtVerifyStatus, setJwtVerifyStatus] = useState<{
    ok: boolean;
    detail: string;
    httpStatus: number;
  } | null>(null);
  const [defenseMode, setDefenseMode] = useState<'hardened' | 'vulnerable'>('hardened');
  const [recordResult, setRecordResult] = useState<ApiRecordResponse | null>(null);
  const [recordLoading, setRecordLoading] = useState(false);
  const [burstRunning, setBurstRunning] = useState(false);
  const [burstHits, setBurstHits] = useState<RateLimitHit[]>([]);

  // WAF / Suricata tab
  const [wafMode, setWafMode] = useState<'ips' | 'ids'>('ips');
  const [wafMethod, setWafMethod] = useState('GET');
  const [wafUri, setWafUri] = useState(WAF_PRESETS[1].uri);
  const [wafUa, setWafUa] = useState(WAF_PRESETS[1].userAgent);
  const [wafPayload, setWafPayload] = useState(WAF_PRESETS[1].payload);
  const [wafLoading, setWafLoading] = useState(false);
  const [wafResult, setWafResult] = useState<WafProbeResult | null>(null);

  // Server Telemetry tab
  const [events, setEvents] = useState<TestbedTelemetryEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventFilter, setEventFilter] = useState('');

  // Docker tab copy state
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const registerProbe = useCallback(
    (probeKey: string) => {
      setCompletedProbes((prev) => {
        if (prev.includes(probeKey)) return prev;
        const next = [...prev, probeKey];
        if (next.length >= 3 && !xpAwarded) {
          setXpAwarded(true);
          onCompleteProbe?.();
        }
        return next;
      });
    },
    [onCompleteProbe, xpAwarded]
  );

  const fetchTelemetry = useCallback(async () => {
    setEventsLoading(true);
    try {
      const res = await fetch('/api/testbed/events');
      const data = (await res.json()) as { ok?: boolean; events?: TestbedTelemetryEvent[] };
      if (data.ok && Array.isArray(data.events)) {
        setEvents(data.events);
      }
    } catch {
      // Ignore transient network errors on background refresh
    } finally {
      setEventsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTelemetry();
  }, [fetchTelemetry]);

  const handleClearTelemetry = async () => {
    playClick();
    try {
      const headers: Record<string, string> = {
        'X-Requested-With': 'Cyberland-Testbed',
      };
      const idToken = await auth.currentUser?.getIdToken().catch(() => null);
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }
      const res = await fetch('/api/testbed/events', { method: 'DELETE', headers });
      if (res.ok) {
        setEvents([]);
      }
    } catch {
      // ignore
    }
  };

  // --- T1: Live DNS Lookup ---
  const runDnsLookup = async (targetDomain?: string) => {
    playClick();
    const target = (targetDomain ?? domainInput).trim();
    setDnsLoading(true);
    setDnsError(null);
    try {
      const res = await fetch('/api/testbed/dns-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: target }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setDnsResult(null);
        setDnsError(data.message || `HTTP ${res.status}`);
      } else {
        setDnsResult({
          domain: data.domain,
          latencyMs: data.latencyMs,
          records: data.records,
        });
        registerProbe('dns');
        void fetchTelemetry();
      }
    } catch {
      setDnsError('Erreur réseau lors de l’appel à /api/testbed/dns-lookup.');
    } finally {
      setDnsLoading(false);
    }
  };

  // --- T2: Live TLS X.509 Inspection ---
  const runTlsInspect = async (targetDomain?: string) => {
    playClick();
    const target = (targetDomain ?? domainInput).trim();
    setTlsLoading(true);
    setTlsError(null);
    try {
      const res = await fetch('/api/testbed/tls-inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: target }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setTlsResult(null);
        setTlsError(data.message || `HTTP ${res.status}`);
      } else {
        setTlsResult({
          domain: data.domain,
          latencyMs: data.latencyMs,
          tls: data.tls,
        });
        registerProbe('tls');
        void fetchTelemetry();
      }
    } catch {
      setTlsError('Erreur réseau lors de l’appel à /api/testbed/tls-inspect.');
    } finally {
      setTlsLoading(false);
    }
  };

  // --- T3: Crypto SHA-256 & JWT ---
  const runSha256 = async () => {
    playClick();
    try {
      const res = await fetch('/api/testbed/crypto-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sha256', input: cryptoInput }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setShaDigest(data.digest);
        registerProbe('crypto');
        void fetchTelemetry();
      }
    } catch {
      // ignore
    }
  };

  const issueLabJwt = async () => {
    playClick();
    try {
      const res = await fetch('/api/testbed/crypto-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'jwt-issue', role: labJwtRole }),
      });
      const data = await res.json();
      if (res.ok && data.ok && typeof data.token === 'string') {
        setLabJwt(data.token);
        setJwtVerifyStatus({
          ok: true,
          httpStatus: 200,
          detail: `Jeton signé HS256 émis pour sub=${data.sub} (role=${data.role}) en ${data.latencyMs} ms.`,
        });
        registerProbe('crypto');
        void fetchTelemetry();
      }
    } catch {
      // ignore
    }
  };

  const verifyCurrentJwt = async (tamper = false) => {
    playClick();
    if (!labJwt) {
      setJwtVerifyStatus({
        ok: false,
        httpStatus: 401,
        detail: 'Aucun jeton émis. Cliquez d’abord sur « Émettre un JWT labo ».',
      });
      return;
    }
    const candidate = tamper
      ? `${labJwt.slice(0, -4)}XXXX`
      : labJwt;
    try {
      const res = await fetch('/api/testbed/crypto-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'jwt-verify', token: candidate }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setJwtVerifyStatus({
          ok: true,
          httpStatus: res.status,
          detail: `Signature HS256 valide côté serveur (sub=${data.verification.sub}, role=${data.verification.role}).`,
        });
      } else {
        setJwtVerifyStatus({
          ok: false,
          httpStatus: res.status,
          detail: `Rejeté côté serveur (${data.verification?.error || 'INVALID_SIGNATURE'}) — toute altération invalide le HMAC.`,
        });
      }
      registerProbe('crypto');
      void fetchTelemetry();
    } catch {
      // ignore
    }
  };

  // --- T4: Live BOLA/IDOR Record Probe ---
  const fetchLabRecord = async (recordId: 'INV-101' | 'INV-102' | 'INV-103') => {
    playClick();
    setRecordLoading(true);
    const started = performance.now();
    try {
      const headers: Record<string, string> = {
        'X-Lab-Defense': defenseMode,
      };
      if (labJwt) {
        headers.Authorization = `Bearer ${labJwt}`;
      }
      const res = await fetch(`/api/testbed/records/${recordId}`, { headers });
      const data = await res.json();
      setRecordResult({
        httpStatus: res.status,
        latencyMs: data.latencyMs ?? Math.max(1, Math.round(performance.now() - started)),
        ok: Boolean(data.ok),
        defenseMode: data.defenseMode,
        bolaExposed: data.bolaExposed,
        error: data.error,
        message: data.message,
        record: data.record,
      });
      registerProbe('authz');
      void fetchTelemetry();
    } catch {
      setRecordResult({
        httpStatus: 500,
        latencyMs: 0,
        ok: false,
        message: 'Erreur réseau lors de la requête API.',
      });
    } finally {
      setRecordLoading(false);
    }
  };

  // --- T5: Live HTTP 429 Rate-Limit Burst ---
  const runRateLimitBurst = async () => {
    playClick();
    setBurstRunning(true);
    setBurstHits([]);
    const results: RateLimitHit[] = [];
    for (let i = 1; i <= 6; i += 1) {
      const started = performance.now();
      try {
        const res = await fetch('/api/testbed/ratelimit-probe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        const retryAfter = res.headers.get('retry-after');
        const data = await res.json().catch(() => ({}));
        results.push({
          index: i,
          httpStatus: res.status,
          retryAfter,
          latencyMs: Math.max(1, Math.round(performance.now() - started)),
          message:
            res.status === 429
              ? `HTTP 429 Too Many Requests${retryAfter ? ` · Retry-After: ${retryAfter}s` : ''}`
              : data.message || 'Acceptée',
        });
      } catch {
        results.push({
          index: i,
          httpStatus: 0,
          retryAfter: null,
          latencyMs: 0,
          message: 'Erreur réseau',
        });
      }
      setBurstHits([...results]);
    }
    registerProbe('ratelimit');
    void fetchTelemetry();
    setBurstRunning(false);
  };

  // --- T6: Live WAF / Suricata Probe ---
  const runWafProbe = async () => {
    playClick();
    setWafLoading(true);
    try {
      const res = await fetch('/api/testbed/waf-probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: wafMethod,
          uri: wafUri,
          userAgent: wafUa,
          payload: wafPayload,
          mode: wafMode,
        }),
      });
      const data = await res.json();
      setWafResult({
        httpStatus: res.status,
        latencyMs: data.latencyMs ?? 1,
        mode: data.mode ?? wafMode,
        verdict: data.verdict ?? 'ALLOW',
        matchedRules: Array.isArray(data.matchedRules) ? data.matchedRules : [],
        eveRecord: data.eveRecord ?? {},
      });
      registerProbe('waf');
      void fetchTelemetry();
    } finally {
      setWafLoading(false);
    }
  };

  const applyWafPreset = (preset: (typeof WAF_PRESETS)[number]) => {
    playClick();
    setWafMethod(preset.method);
    setWafUri(preset.uri);
    setWafUa(preset.userAgent);
    setWafPayload(preset.payload);
  };

  const filteredEvents = useMemo(() => {
    const q = eventFilter.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (e) =>
        e.category.toLowerCase().includes(q) ||
        e.target.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q) ||
        e.verdict.toLowerCase().includes(q) ||
        String(e.statusCode).includes(q)
    );
  }, [events, eventFilter]);

  const exportEventsCsv = () => {
    playClick();
    const header = ['timestamp', 'id', 'category', 'method', 'path', 'target', 'status', 'verdict', 'latency_ms', 'summary'];
    const rows = filteredEvents.map((e) =>
      [
        e.timestamp,
        e.id,
        e.category,
        e.method,
        e.path,
        e.target,
        e.statusCode,
        e.verdict,
        e.latencyMs,
        e.summary,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    );
    const filename = `${sanitizeFilenameSlug('cyberland-testbed-telemetry')}.csv`;
    triggerDownload(filename, [header.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  const exportEventsJson = () => {
    playClick();
    const filename = `${sanitizeFilenameSlug('cyberland-testbed-eve')}.json`;
    triggerDownload(filename, JSON.stringify(filteredEvents, null, 2), 'application/json;charset=utf-8');
  };

  const handleCopySnippet = async (name: string, text: string) => {
    playClick();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFile(name);
      window.setTimeout(() => setCopiedFile(null), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const tabItems: { id: TestbedTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'network', label: 'Réseau Live (DNS & TLS)', icon: Globe },
    { id: 'api', label: 'API Live (JWT, BOLA & 429)', icon: KeyRound },
    { id: 'waf', label: 'WAF / Suricata Serveur', icon: ShieldAlert },
    { id: 'telemetry', label: `Télémétrie Serveur (${events.length})`, icon: Activity },
    { id: 'docker', label: 'Pack Docker Local', icon: Container },
  ];

  return (
    <section className="space-y-6">
      {/* Header strip */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-action-deep dark:text-action">
              <Server className="w-4 h-4 shrink-0" />
              <span>EXÉCUTION SERVEUR RÉELLE · BACKEND EXPRESS (/api/testbed/*)</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              Environnement Réel de Test
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              Chaque commande de ce banc d’essai exécute de vraies opérations réseau, cryptographiques et HTTP sur le
              serveur Node.js actif (résolutions DNS publiques, poignées de main TLS X.509, signatures JWT, contrôle
              d’accès API, limiteur HTTP 429 et détection WAF/Suricata), dans un périmètre isolé et sécurisé.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-right">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Tests réels validés
              </div>
              <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-action">
                {Math.min(completedProbes.length, 3)} / 3
                {xpAwarded && (
                  <span className="ml-2 text-xs font-semibold text-amber-700 dark:text-reward">
                    +120 XP
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sub-navigation */}
        <div
          role="tablist"
          aria-label="Modules de l'environnement réel de test"
          className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-slate-200 dark:border-slate-800 pt-4"
        >
          {tabItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playClick();
                  setActiveTab(tab.id);
                  if (tab.id === 'telemetry') void fetchTelemetry();
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-action-deep text-white border-action-deep dark:bg-action dark:text-slate-950 dark:border-action'
                    : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-500/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: LIVE NETWORK (DNS & TLS X.509) */}
      {activeTab === 'network' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-end gap-3">
              <div className="flex-1 space-y-1.5">
                <label
                  htmlFor="testbed-domain-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                >
                  Domaine public cible (résolution serveur réelle)
                </label>
                <input
                  id="testbed-domain-input"
                  type="text"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder="ex. cloudflare.com"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={dnsLoading}
                  onClick={() => void runDnsLookup()}
                  className="inline-flex items-center gap-2 rounded-xl bg-action-deep hover:bg-teal-800 dark:bg-action dark:hover:bg-teal-300 text-white dark:text-slate-950 px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <Globe className="w-4 h-4 shrink-0" />
                  <span>{dnsLoading ? 'Résolution…' : 'Interroger DNS réel'}</span>
                </button>
                <button
                  type="button"
                  disabled={tlsLoading}
                  onClick={() => void runTlsInspect()}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>{tlsLoading ? 'Handshake 443…' : 'Inspecter TLS X.509'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Exemples rapides :</span>
              {DOMAIN_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    playClick();
                    setDomainInput(preset);
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-teal-400 whitespace-nowrap shrink-0"
                >
                  {preset}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setDomainInput('localhost');
                }}
                className="rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/30 px-2.5 py-1 font-mono text-xs text-rose-700 dark:text-rose-300 hover:border-rose-400 whitespace-nowrap shrink-0"
              >
                Tester blocage interne (localhost)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* DNS Panel */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-action-deep dark:text-action shrink-0" />
                  <span>Enregistrements DNS (A, AAAA, MX, SPF, DMARC)</span>
                </h3>
                {dnsResult && (
                  <span className="font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                    HTTP 200 · {dnsResult.latencyMs} ms
                  </span>
                )}
              </div>

              {dnsError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{dnsError}</span>
                </div>
              )}

              {!dnsResult && !dnsError && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Lancez une requête pour interroger les enregistrements réels via le résolveur DNS du serveur.
                </p>
              )}

              {dnsResult && (
                <div className="space-y-3 text-xs font-mono">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                      <div className="text-xs uppercase text-slate-600 dark:text-slate-400 mb-1">IPv4 (A)</div>
                      {dnsResult.records.a.length > 0 ? (
                        <ul className="space-y-1 text-slate-800 dark:text-slate-200">
                          {dnsResult.records.a.map((ip) => (
                            <li key={ip}>{ip}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-slate-400">Aucun</span>
                      )}
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                      <div className="text-xs uppercase text-slate-600 dark:text-slate-400 mb-1">IPv6 (AAAA)</div>
                      {dnsResult.records.aaaa.length > 0 ? (
                        <ul className="space-y-1 text-slate-800 dark:text-slate-200 break-all">
                          {dnsResult.records.aaaa.slice(0, 4).map((ip) => (
                            <li key={ip}>{ip}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-slate-400">Aucun</span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                    <div className="text-xs uppercase text-slate-600 dark:text-slate-400 mb-1">Serveurs Mail (MX)</div>
                    {dnsResult.records.mx.length > 0 ? (
                      <ul className="space-y-1 text-slate-800 dark:text-slate-200">
                        {dnsResult.records.mx.map((mx) => (
                          <li key={mx}>{mx}</li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-slate-400">Aucun MX publié</span>
                    )}
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                    <div>
                      <div className="text-xs uppercase text-slate-600 dark:text-slate-400">SPF</div>
                      <div className="text-slate-800 dark:text-slate-200 break-all">
                        {dnsResult.records.spf[0] || 'Non détecté'}
                      </div>
                    </div>
                    <div className="border-t border-slate-200 dark:border-slate-800 pt-2">
                      <div className="text-xs uppercase text-slate-600 dark:text-slate-400">DMARC (_dmarc.{dnsResult.domain})</div>
                      <div className="text-slate-800 dark:text-slate-200 break-all">
                        {dnsResult.records.dmarc[0] || 'Non détecté'}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* TLS X.509 Panel */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>Poignée de main TLS &amp; Certificat X.509 (Port 443)</span>
                </h3>
                {tlsResult && (
                  <span className="font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                    {tlsResult.tls.protocol || 'TLS'} · {tlsResult.latencyMs} ms
                  </span>
                )}
              </div>

              {tlsError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{tlsError}</span>
                </div>
              )}

              {!tlsResult && !tlsError && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Cliquez sur « Inspecter TLS X.509 » pour ouvrir une vraie session TLS 1.2/1.3 depuis le serveur et lire
                  le certificat présenté.
                </p>
              )}

              {tlsResult && (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                    <dt className="text-xs uppercase text-slate-600 dark:text-slate-400">Protocole &amp; Suite</dt>
                    <dd className="mt-1 text-slate-900 dark:text-slate-100 break-all">
                      {tlsResult.tls.protocol} · {tlsResult.tls.cipher}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                    <dt className="text-xs uppercase text-slate-600 dark:text-slate-400">Chaîne de confiance</dt>
                    <dd
                      className={`mt-1 font-semibold ${
                        tlsResult.tls.authorized
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {tlsResult.tls.authorized
                        ? 'Valide (CA reconnue)'
                        : `Non approuvé (${tlsResult.tls.authorizationError || 'ERR'})`}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                    <dt className="text-xs uppercase text-slate-600 dark:text-slate-400">Sujet (CN) &amp; IP</dt>
                    <dd className="mt-1 text-slate-900 dark:text-slate-100 break-all">
                      {tlsResult.tls.subjectCN} ({tlsResult.tls.resolvedIp})
                    </dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                    <dt className="text-xs uppercase text-slate-600 dark:text-slate-400">Autorité (CA)</dt>
                    <dd className="mt-1 text-slate-900 dark:text-slate-100 break-all">
                      {tlsResult.tls.issuerO} ({tlsResult.tls.issuerCN})
                    </dd>
                  </div>
                  <div className="sm:col-span-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                    <dt className="text-xs uppercase text-slate-600 dark:text-slate-400">Validité &amp; Empreinte SHA-256</dt>
                    <dd className="text-slate-800 dark:text-slate-200">
                      Du {tlsResult.tls.validFrom} au {tlsResult.tls.validTo}
                    </dd>
                    <dd className="text-xs text-slate-600 dark:text-slate-400 break-all">
                      {tlsResult.tls.fingerprint256}
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE API (JWT, BOLA/IDOR & HTTP 429) */}
      {activeTab === 'api' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Column 1: Server Crypto & Lab JWT */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-action-deep dark:text-action shrink-0" />
              <span>1. Identité JWT HS256 &amp; Crypto Serveur (Node.js)</span>
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Rôle du jeton de laboratoire"
                value={labJwtRole}
                onChange={(e) => setLabJwtRole(e.target.value === 'analyst' ? 'analyst' : 'learner')}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
              >
                <option value="learner">role: learner (lab-user-1)</option>
                <option value="analyst">role: analyst (lab-user-1)</option>
              </select>
              <button
                type="button"
                onClick={() => void issueLabJwt()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-action-deep hover:bg-teal-800 dark:bg-action dark:hover:bg-teal-300 text-white dark:text-slate-950 px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0"
              >
                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                <span>Émettre un JWT labo</span>
              </button>
              <button
                type="button"
                onClick={() => void verifyCurrentJwt(false)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-emerald-500 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                <span>Vérifier</span>
              </button>
              <button
                type="button"
                onClick={() => void verifyCurrentJwt(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap shrink-0"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Tester jeton falsifié</span>
              </button>
            </div>

            {labJwt && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 font-mono text-xs text-slate-700 dark:text-slate-300 break-all">
                <div className="text-xs uppercase text-slate-600 dark:text-slate-400 mb-1">
                  Jeton Bearer actif (en mémoire vive uniquement, clé isolée du compte utilisateur)
                </div>
                {labJwt}
              </div>
            )}

            {jwtVerifyStatus && (
              <div
                className={`rounded-xl border p-3 text-xs font-mono ${statusTone(jwtVerifyStatus.httpStatus)}`}
              >
                HTTP {jwtVerifyStatus.httpStatus} · {jwtVerifyStatus.detail}
              </div>
            )}

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Empreinte SHA-256 calculée côté serveur
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={cryptoInput}
                  onChange={(e) => setCryptoInput(e.target.value)}
                  aria-label="Texte à hacher en SHA-256"
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => void runSha256()}
                  className="rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0"
                >
                  Calculer SHA-256
                </button>
              </div>
              {shaDigest && (
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 font-mono text-xs text-slate-700 dark:text-action break-all">
                  {shaDigest}
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Live BOLA/IDOR + HTTP 429 Burst */}
          <div className="space-y-5">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>2. Test API réel : Contrôle d’appartenance (IDOR / BOLA)</span>
                </h3>
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-950 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setDefenseMode('hardened');
                    }}
                    className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap ${
                      defenseMode === 'hardened'
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Mode Durci (403)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setDefenseMode('vulnerable');
                    }}
                    className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap ${
                      defenseMode === 'vulnerable'
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Mode Vulnérable (Lab)
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                Votre jeton labo appartient à <code className="font-mono">lab-user-1</code> (facture{' '}
                <code className="font-mono">INV-101</code>). Essayez d’accéder à{' '}
                <code className="font-mono">INV-102</code> (compte tiers) dans les deux modes pour observer le vrai code
                HTTP renvoyé par le serveur Express.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {(['INV-101', 'INV-102', 'INV-103'] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    disabled={recordLoading}
                    onClick={() => void fetchLabRecord(id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-teal-500 px-3 py-2 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3 h-3 shrink-0" />
                    <span>GET /records/{id}</span>
                  </button>
                ))}
              </div>

              {recordResult && (
                <div className={`rounded-xl border p-3.5 space-y-2 text-xs font-mono ${statusTone(recordResult.httpStatus)}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold">
                      HTTP {recordResult.httpStatus}{' '}
                      {recordResult.bolaExposed ? '· FUITE IDOR EXPOSÉE' : recordResult.ok ? '· AUTORISÉ' : '· BLOQUÉ'}
                    </span>
                    <span className="tabular-nums">{recordResult.latencyMs} ms</span>
                  </div>
                  {recordResult.message && <p className="font-sans text-xs">{recordResult.message}</p>}
                  {recordResult.record && (
                    <pre tabIndex={0} className="rounded-lg bg-slate-950/90 text-slate-100 p-2.5 text-xs overflow-x-auto">
                      {JSON.stringify(recordResult.record, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>

            {/* Real HTTP 429 Rate Limiter test */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>3. Limiteur anti-rafale serveur (Seuil : 5 req / 15 s)</span>
                </h3>
                <button
                  type="button"
                  disabled={burstRunning}
                  onClick={() => void runRateLimitBurst()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>{burstRunning ? 'Envoi en cours…' : 'Envoyer rafale (6 requêtes)'}</span>
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Déclenche 6 requêtes POST successives vers <code className="font-mono">/api/testbed/ratelimit-probe</code>{' '}
                pour provoquer un véritable <code className="font-mono">HTTP 429 Too Many Requests</code> avec en-tête{' '}
                <code className="font-mono">Retry-After</code>.
              </p>

              {burstHits.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {burstHits.map((hit) => (
                    <div
                      key={hit.index}
                      className={`rounded-lg border px-3 py-2 font-mono text-xs flex items-center justify-between gap-2 ${statusTone(
                        hit.httpStatus
                      )}`}
                    >
                      <span>
                        #{hit.index} · HTTP {hit.httpStatus}
                        {hit.retryAfter ? ` (Retry-After: ${hit.retryAfter}s)` : ''}
                      </span>
                      <span className="tabular-nums">{hit.latencyMs} ms</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LIVE SERVER WAF / SURICATA INSPECTION */}
      {activeTab === 'waf' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Radar className="w-4 h-4 text-action-deep dark:text-action shrink-0" />
                <span>Forger une requête HTTP vers la sonde serveur</span>
              </h3>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-950 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setWafMode('ips');
                  }}
                  className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap ${
                    wafMode === 'ips' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  IPS Inline (Bloque 403)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setWafMode('ids');
                  }}
                  className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap ${
                    wafMode === 'ids' ? 'bg-amber-500 text-slate-950' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  IDS Passif (Alerte 200)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {WAF_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyWafPreset(preset)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-teal-400 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                <select
                  aria-label="Méthode HTTP"
                  value={wafMethod}
                  onChange={(e) => setWafMethod(e.target.value)}
                  className="col-span-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                </select>
                <input
                  type="text"
                  aria-label="URI HTTP"
                  value={wafUri}
                  onChange={(e) => setWafUri(e.target.value)}
                  className="col-span-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-mono uppercase text-slate-600 dark:text-slate-400">User-Agent</label>
                <input
                  type="text"
                  value={wafUa}
                  onChange={(e) => setWafUa(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-mono uppercase text-slate-600 dark:text-slate-400">Corps / Payload HTTP</label>
                <textarea
                  rows={3}
                  value={wafPayload}
                  onChange={(e) => setWafPayload(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <button
                type="button"
                disabled={wafLoading}
                onClick={() => void runWafProbe()}
                className="inline-flex items-center gap-2 rounded-xl bg-action-deep hover:bg-teal-800 dark:bg-action dark:hover:bg-teal-300 text-white dark:text-slate-950 px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5 shrink-0" />
                <span>{wafLoading ? 'Inspection serveur…' : 'Envoyer vers POST /api/testbed/waf-probe'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>Verdict serveur &amp; sortie EVE JSON</span>
              </h3>
              {wafResult && (
                <span className={`rounded-lg border px-2.5 py-0.5 font-mono text-xs font-bold ${statusTone(wafResult.httpStatus)}`}>
                  HTTP {wafResult.httpStatus} · {wafResult.verdict} · {wafResult.latencyMs} ms
                </span>
              )}
            </div>

            {!wafResult ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Envoyez une requête ci-contre pour observer l’inspection des signatures SID 1000042–1000045 en temps réel
                et récupérer l’événement <code className="font-mono">eve.json</code> généré par le serveur.
              </p>
            ) : (
              <div className="space-y-3">
                {wafResult.matchedRules.length > 0 ? (
                  <div className="space-y-1.5">
                    {wafResult.matchedRules.map((rule) => (
                      <div
                        key={rule.sid}
                        className="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs"
                      >
                        <div className="font-mono font-bold text-rose-700 dark:text-rose-300">
                          SID:{rule.sid} · {rule.category}
                        </div>
                        <div className="text-slate-700 dark:text-slate-300">{rule.label}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Aucune signature malveillante déclenchée — trafic autorisé.</span>
                  </div>
                )}

                <pre tabIndex={0} className="rounded-xl bg-slate-950 text-teal-200 p-3.5 font-mono text-xs overflow-x-auto max-h-80">
                  {JSON.stringify(wafResult.eveRecord, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: LIVE SERVER TELEMETRY */}
      {activeTab === 'telemetry' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <input
                type="text"
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                placeholder="Filtrer par catégorie (DNS, TLS, WAF_IPS), verdict (BLOCK), cible ou code HTTP…"
                className="w-full max-w-md rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  void fetchTelemetry();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${eventsLoading ? 'animate-spin' : ''}`} />
                <span>Actualiser</span>
              </button>
              <button
                type="button"
                disabled={filteredEvents.length === 0}
                onClick={exportEventsCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                disabled={filteredEvents.length === 0}
                onClick={exportEventsJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Export EVE JSON</span>
              </button>
              <button
                type="button"
                onClick={() => void handleClearTelemetry()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>Vider</span>
              </button>
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-400 py-6 text-center">
              Aucun événement serveur enregistré pour l’instant. Lancez un test DNS, TLS, API ou WAF dans les onglets
              précédents pour alimenter ce journal en direct.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-mono uppercase text-slate-600 dark:text-slate-400">
                    <th className="py-2 pr-3">Heure (UTC)</th>
                    <th className="py-2 pr-3">Module</th>
                    <th className="py-2 pr-3">HTTP</th>
                    <th className="py-2 pr-3">Verdict</th>
                    <th className="py-2 pr-3">Latence</th>
                    <th className="py-2">Détail serveur</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono">
                  {filteredEvents.map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/60">
                      <td className="py-2.5 pr-3 whitespace-nowrap text-slate-600 dark:text-slate-400 tabular-nums">
                        {ev.timestamp.slice(11, 19)}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap font-semibold text-slate-800 dark:text-slate-200">
                        {ev.category}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">{ev.statusCode}</td>
                      <td className={`py-2.5 pr-3 whitespace-nowrap font-bold ${verdictTone(ev.verdict)}`}>
                        {ev.verdict}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums text-slate-600 dark:text-slate-400">
                        {ev.latencyMs} ms
                      </td>
                      <td className="py-2.5 font-sans text-slate-700 dark:text-slate-300">{ev.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: ISOLATED LOCAL DOCKER LAB PACK */}
      {activeTab === 'docker' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Container className="w-4 h-4 text-action-deep dark:text-action shrink-0" />
              <span>Déployer un banc d’essai conteneurisé réel sur votre poste (100 % isolé)</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Pour aller plus loin avec de vrais paquets réseau, OWASP Juice Shop, Nginx et une sonde Suricata 7 complète
              en local, téléchargez ces deux fichiers dans un même dossier puis exécutez{' '}
              <code className="font-mono text-slate-900 dark:text-action">docker compose up -d</code>. Le proxy est lié
              exclusivement à <code className="font-mono">127.0.0.1:8080</code> (non exposé sur le réseau externe).
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  triggerDownload('docker-compose.yml', DOCKER_COMPOSE_YAML, 'text/yaml;charset=utf-8');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-action-deep hover:bg-teal-800 dark:bg-action dark:hover:bg-teal-300 text-white dark:text-slate-950 px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Télécharger docker-compose.yml</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  triggerDownload('local.rules', SURICATA_LOCAL_RULES, 'text/plain;charset=utf-8');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Télécharger local.rules (Suricata)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                  docker-compose.yml
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopySnippet('compose', DOCKER_COMPOSE_YAML)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>{copiedFile === 'compose' ? 'Copié' : 'Copier'}</span>
                </button>
              </div>
              <pre tabIndex={0} className="rounded-xl bg-slate-950 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto max-h-96">
                {DOCKER_COMPOSE_YAML}
              </pre>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                  local.rules (Suricata 7)
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopySnippet('rules', SURICATA_LOCAL_RULES)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>{copiedFile === 'rules' ? 'Copié' : 'Copier'}</span>
                </button>
              </div>
              <pre tabIndex={0} className="rounded-xl bg-slate-950 text-emerald-200 p-3.5 font-mono text-xs overflow-x-auto max-h-96">
                {SURICATA_LOCAL_RULES}
              </pre>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 font-mono text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <div className="text-slate-600 dark:text-slate-400"># Démarrage &amp; lecture en direct de eve.json :</div>
                <div>mkdir -p logs &amp;&amp; docker compose up -d</div>
                <div>tail -f logs/eve.json | jq &apos;select(.event_type==&quot;alert&quot;)&apos;</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
