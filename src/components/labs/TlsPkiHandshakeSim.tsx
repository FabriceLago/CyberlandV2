import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Play,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { playClick, playError, playPacket, playSuccess } from '../../utils/sound';

interface TlsPkiHandshakeSimProps {
  onCompleteLab?: () => void;
}

type TlsVersion = 'TLS 1.3' | 'TLS 1.2' | 'TLS 1.0';
type CertIssuer = 'trusted-ca' | 'self-signed';
type CertValidity = 'valid' | 'expired' | 'revoked';

interface TlsConfig {
  protocol: TlsVersion;
  hostnameRequested: string;
  certSan: string;
  issuer: CertIssuer;
  validity: CertValidity;
  hstsEnabled: boolean;
}

interface TlsIncident {
  id: string;
  title: string;
  symptom: string;
  initialConfig: TlsConfig;
}

const TLS_INCIDENTS: TlsIncident[] = [
  {
    id: 'inc-expired',
    title: 'Incident 1 · Certificat expiré en production',
    symptom: 'Les navigateurs affichent NET::ERR_CERT_DATE_INVALID sur api.cyberland.fr.',
    initialConfig: {
      protocol: 'TLS 1.3',
      hostnameRequested: 'api.cyberland.fr',
      certSan: 'api.cyberland.fr',
      issuer: 'trusted-ca',
      validity: 'expired',
      hstsEnabled: true,
    },
  },
  {
    id: 'inc-san',
    title: 'Incident 2 · Erreur de nom SAN / CN',
    symptom: 'Le serveur présente un certificat émis pour staging.cyberland.fr au lieu de api.cyberland.fr.',
    initialConfig: {
      protocol: 'TLS 1.3',
      hostnameRequested: 'api.cyberland.fr',
      certSan: 'staging.cyberland.fr',
      issuer: 'trusted-ca',
      validity: 'valid',
      hstsEnabled: true,
    },
  },
  {
    id: 'inc-selfsigned',
    title: 'Incident 3 · Certificat auto-signé non reconnu',
    symptom: 'Une autorité interne non présente dans le magasin racine déclenche ERR_CERT_AUTHORITY_INVALID.',
    initialConfig: {
      protocol: 'TLS 1.3',
      hostnameRequested: 'api.cyberland.fr',
      certSan: 'api.cyberland.fr',
      issuer: 'self-signed',
      validity: 'valid',
      hstsEnabled: false,
    },
  },
  {
    id: 'inc-downgrade',
    title: 'Incident 4 · Protocole TLS 1.0 obsolète & OCSP révoqué',
    symptom: 'L’audit ANSSI signale un protocole déprécié (TLS 1.0) et une clé privée révoquée via OCSP.',
    initialConfig: {
      protocol: 'TLS 1.0',
      hostnameRequested: 'api.cyberland.fr',
      certSan: 'api.cyberland.fr',
      issuer: 'trusted-ca',
      validity: 'revoked',
      hstsEnabled: false,
    },
  },
];

interface HandshakeStep {
  phase: string;
  direction: 'Client → Serveur' | 'Serveur → Client' | 'Client ↔ OCSP / CA' | 'Canal Chiffré';
  detail: string;
  status: 'ok' | 'fail' | 'skipped';
  alertCode?: string;
}

function simulateHandshake(cfg: TlsConfig): {
  steps: HandshakeStep[];
  success: boolean;
  grade: 'A+' | 'A' | 'F';
  summary: string;
} {
  const steps: HandshakeStep[] = [];
  let failed = false;

  // Step 1: ClientHello + Protocol negotiation
  if (cfg.protocol === 'TLS 1.0') {
    steps.push({
      phase: '1. ClientHello / Négociation protocole',
      direction: 'Client → Serveur',
      detail: 'Le serveur impose TLS 1.0 (déprécié RFC 8996, vulnérable BEAST/POODLE). Connexion refusée.',
      status: 'fail',
      alertCode: 'TLS_ALERT_PROTOCOL_VERSION (70)',
    });
    failed = true;
  } else {
    steps.push({
      phase: '1. ClientHello + KeyShare (X25519)',
      direction: 'Client → Serveur',
      detail: `SNI=${cfg.hostnameRequested} · Version négociée=${cfg.protocol} · Cipher=TLS_AES_256_GCM_SHA384`,
      status: 'ok',
    });
  }

  // Step 2: ServerHello + Key exchange
  steps.push({
    phase: '2. ServerHello + Échange de clés éphémères (PFS)',
    direction: 'Serveur → Client',
    detail: failed
      ? 'Étape non atteinte.'
      : 'Secret partagé ECDHE (X25519) dérivé via HKDF — Perfect Forward Secrecy garanti.',
    status: failed ? 'skipped' : 'ok',
  });

  // Step 3: Certificate Chain & Hostname Verification
  if (failed) {
    steps.push({
      phase: '3. Validation Chaîne X.509 & SAN',
      direction: 'Client ↔ OCSP / CA',
      detail: 'Étape non atteinte.',
      status: 'skipped',
    });
  } else if (cfg.issuer === 'self-signed') {
    steps.push({
      phase: '3. Validation Chaîne X.509 & SAN',
      direction: 'Client ↔ OCSP / CA',
      detail: 'Émetteur auto-signé absent du Root Trust Store du client.',
      status: 'fail',
      alertCode: 'TLS_ALERT_UNKNOWN_CA (48) · ERR_CERT_AUTHORITY_INVALID',
    });
    failed = true;
  } else if (cfg.certSan.trim().toLowerCase() !== cfg.hostnameRequested.trim().toLowerCase()) {
    steps.push({
      phase: '3. Validation Chaîne X.509 & SAN',
      direction: 'Client ↔ OCSP / CA',
      detail: `Incohérence SAN : hôte demandé "${cfg.hostnameRequested}" ≠ certificat "${cfg.certSan}".`,
      status: 'fail',
      alertCode: 'ERR_CERT_COMMON_NAME_INVALID',
    });
    failed = true;
  } else {
    steps.push({
      phase: '3. Validation Chaîne X.509 & SAN',
      direction: 'Client ↔ OCSP / CA',
      detail: `Chaîne vérifiée jusqu’à DigiCert Global Root G2 · SAN=${cfg.certSan} confirmé.`,
      status: 'ok',
    });
  }

  // Step 4: Validity & OCSP Stapling
  if (failed) {
    steps.push({
      phase: '4. Contrôle Date & Révocation OCSP Stapling',
      direction: 'Client ↔ OCSP / CA',
      detail: 'Étape non atteinte.',
      status: 'skipped',
    });
  } else if (cfg.validity === 'expired') {
    steps.push({
      phase: '4. Contrôle Date & Révocation OCSP Stapling',
      direction: 'Client ↔ OCSP / CA',
      detail: 'Date NotAfter dépassée : le certificat X.509 est expiré.',
      status: 'fail',
      alertCode: 'TLS_ALERT_CERTIFICATE_EXPIRED (45) · ERR_CERT_DATE_INVALID',
    });
    failed = true;
  } else if (cfg.validity === 'revoked') {
    steps.push({
      phase: '4. Contrôle Date & Révocation OCSP Stapling',
      direction: 'Client ↔ OCSP / CA',
      detail: 'Le répondeur OCSP indique que le numéro de série a été révoqué (clé compromise).',
      status: 'fail',
      alertCode: 'TLS_ALERT_CERTIFICATE_REVOKED (44) · ERR_CERT_REVOKED',
    });
    failed = true;
  } else {
    steps.push({
      phase: '4. Contrôle Date & Révocation OCSP Stapling',
      direction: 'Client ↔ OCSP / CA',
      detail: 'Certificat dans sa fenêtre de validité · Statut OCSP=GOOD (signé par la CA).',
      status: 'ok',
    });
  }

  // Step 5: Finished & Encrypted App Data
  if (failed) {
    steps.push({
      phase: '5. Finished & Données Applicatives Chiffrées',
      direction: 'Canal Chiffré',
      detail: 'Poignée de main interrompue : aucune donnée HTTP transmise.',
      status: 'skipped',
    });
    return {
      steps,
      success: false,
      grade: 'F',
      summary: 'Handshake TLS échoué : corrigez le défaut PKI ou protocole ci-contre puis relancez.',
    };
  }

  const grade: 'A+' | 'A' = cfg.protocol === 'TLS 1.3' && cfg.hstsEnabled ? 'A+' : 'A';
  steps.push({
    phase: '5. Finished & Données Applicatives (AES-256-GCM)',
    direction: 'Canal Chiffré',
    detail: `HTTP/2 200 OK sur canal chiffré ${cfg.protocol}${
      cfg.hstsEnabled ? ' · Strict-Transport-Security: max-age=31536000' : ' · (HSTS recommandé pour grade A+)'
    }`,
    status: 'ok',
  });

  return {
    steps,
    success: true,
    grade,
    summary:
      grade === 'A+'
        ? 'Canal TLS 1.3 + HSTS validé avec note A+ (1-RTT, PFS X25519, OCSP valide).'
        : 'Connexion chiffrée établie (note A). Passez en TLS 1.3 + HSTS pour le grade A+.',
  };
}

export const TlsPkiHandshakeSim: React.FC<TlsPkiHandshakeSimProps> = ({ onCompleteLab }) => {
  const [activeIncidentIdx, setActiveIncidentIdx] = useState(0);
  const [config, setConfig] = useState<TlsConfig>(TLS_INCIDENTS[0].initialConfig);
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);
  const [hasTested, setHasTested] = useState(true);

  const incident = TLS_INCIDENTS[activeIncidentIdx];
  const result = useMemo(() => simulateHandshake(config), [config]);

  const handleSelectIncident = (idx: number) => {
    playClick();
    setActiveIncidentIdx(idx);
    setConfig(TLS_INCIDENTS[idx].initialConfig);
    setHasTested(true);
  };

  const handleRunHandshake = () => {
    playPacket();
    setHasTested(true);
    const evalNow = simulateHandshake(config);
    if (evalNow.success && evalNow.grade === 'A+') {
      playSuccess();
      setResolvedIds((prev) => {
        if (prev.includes(incident.id)) return prev;
        const next = [...prev, incident.id];
        if (next.length === TLS_INCIDENTS.length) {
          onCompleteLab?.();
        }
        return next;
      });
    } else if (!evalNow.success) {
      playError();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
            Cryptographie &amp; PKI · Handshake TLS 1.3 · {resolvedIds.length}/{TLS_INCIDENTS.length} incidents corrigés en grade A+
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Simulateur Handshake TLS 1.3 &amp; Chaîne PKI / X.509
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Injectez des pannes réelles (certificat expiré, erreur SAN, CA auto-signée, révocation OCSP, downgrade TLS 1.0) et observez précisément l’alerte TLS émise lors de la négociation.
          </p>
        </div>
      </div>

      {/* Incident Selector */}
      <div className="flex flex-wrap gap-2">
        {TLS_INCIDENTS.map((inc, idx) => {
          const active = idx === activeIncidentIdx;
          const done = resolvedIds.includes(inc.id);
          return (
            <button
              key={inc.id}
              type="button"
              onClick={() => handleSelectIncident(idx)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-action-deep text-white'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10'
              }`}
            >
              {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />}
              <span>{inc.title}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Panel */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-amber-700 dark:text-amber-400 font-semibold">
              Symptôme signalé
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {incident.symptom}
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Protocole TLS du serveur
              </label>
              <select
                value={config.protocol}
                aria-label="Protocole TLS du serveur"
                onChange={(e) => setConfig((c) => ({ ...c, protocol: e.target.value as TlsVersion }))}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
              >
                <option value="TLS 1.3">TLS 1.3 (Recommandé · 1-RTT · X25519)</option>
                <option value="TLS 1.2">TLS 1.2 (2-RTT · Compatible)</option>
                <option value="TLS 1.0">TLS 1.0 (Obsolète · Interdit ANSSI)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Champ SAN du certificat X.509 (Hôte attendu : {config.hostnameRequested})
              </label>
              <input
                type="text"
                value={config.certSan}
                aria-label="Champ SAN du certificat X.509"
                onChange={(e) => setConfig((c) => ({ ...c, certSan: e.target.value }))}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Autorité de Certification (Issuer)
              </label>
              <select
                value={config.issuer}
                aria-label="Autorité de Certification (Issuer)"
                onChange={(e) => setConfig((c) => ({ ...c, issuer: e.target.value as CertIssuer }))}
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
              >
                <option value="trusted-ca">CA Publique Approuvée (DigiCert / Let’s Encrypt)</option>
                <option value="self-signed">Certificat auto-signé inconnu</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Validité &amp; Statut OCSP
              </label>
              <select
                value={config.validity}
                aria-label="Validité et statut OCSP"
                onChange={(e) => setConfig((c) => ({ ...c, validity: e.target.value as CertValidity }))}
                className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/15"
              >
                <option value="valid">Valide · OCSP GOOD</option>
                <option value="expired">Expiré (NotAfter dépassé)</option>
                <option value="revoked">Révoqué (CRL / OCSP REVOKED)</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 pt-1">
              <input
                type="checkbox"
                checked={config.hstsEnabled}
                onChange={(e) => setConfig((c) => ({ ...c, hstsEnabled: e.target.checked }))}
              />
              Activer HSTS (Strict-Transport-Security · requis pour Grade A+)
            </label>
          </div>

          <button
            type="button"
            onClick={handleRunHandshake}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-action-deep hover:bg-teal-800"
          >
            <Play className="w-3.5 h-3.5" />
            Lancer le Handshake TLS &amp; Valider (Grade A+)
          </button>
        </div>

        {/* Live Handshake Sequence Trace */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.08]">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Lock className="w-4 h-4 text-action-deep" />
              Séquence Handshake · {config.hostnameRequested}:443
            </div>
            <div
              className={`font-mono text-sm font-bold ${
                result.grade === 'A+'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : result.grade === 'A'
                    ? 'text-sky-600 dark:text-sky-400'
                    : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              SSL Grade : {result.grade}
            </div>
          </div>

          {hasTested && (
            <div className="space-y-3">
              {result.steps.map((step) => (
                <div
                  key={step.phase}
                  className={`p-3.5 rounded-lg border text-xs space-y-1 ${
                    step.status === 'ok'
                      ? 'border-emerald-200/80 dark:border-emerald-500/25 bg-emerald-50/40 dark:bg-emerald-500/[0.06]'
                      : step.status === 'fail'
                        ? 'border-rose-300 dark:border-rose-500/40 bg-rose-50/70 dark:bg-rose-500/10'
                        : 'border-slate-200/70 dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                      {step.status === 'ok' && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      )}
                      {step.status === 'fail' && (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      )}
                      <span>{step.phase}</span>
                    </div>
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                      {step.direction}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {step.detail}
                  </p>
                  {step.alertCode && (
                    <div className="font-mono text-xs font-bold text-rose-700 dark:text-rose-400 pt-0.5">
                      {step.alertCode}
                    </div>
                  )}
                </div>
              ))}

              <div
                className={`p-3.5 rounded-lg border text-xs flex items-start gap-2 ${
                  result.grade === 'A+'
                    ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : 'border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300'
                }`}
              >
                {result.grade === 'A+' ? (
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{result.summary}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
