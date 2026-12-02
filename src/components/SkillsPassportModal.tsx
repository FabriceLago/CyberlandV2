import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Copy,
  Download,
  Printer,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ISLANDS } from '../data/courseData';
import { getHighestUnlockedBadge, EXPERTISE_BADGES } from '../data/expertiseBadges';
import { IMMERSION_DAYS } from '../data/proImmersionData';
import { PRO_MISSIONS } from '../data/proMissionsData';
import { PlacementProfileResult, SKILL_PILLAR_META, SkillPillar } from '../data/placementAndDailyData';
import { useLanguage } from '../i18n/LanguageContext';
import { sanitizeFilenameSlug, sanitizeXmlText } from '../utils/safeExport';
import { playClick } from '../utils/sound';

export interface PassportSnapshot {
  name: string;
  rank: string;
  totalXp: number;
  completedIslandsCount: number;
  totalIslandsCount: number;
  immersionDaysCount: number;
  missionsCount: number;
  bestExamScore: number | null;
  dailyStreak: number;
  ctfFlagsCount: number;
  solvedDebugCount: number;
  domainPct: Record<SkillPillar, number>;
  placementLevel: string | null;
  issuedAt: string;
  verificationCode: string;
  integrityVerified?: boolean;
}

interface SkillsPassportModalProps {
  isOpen: boolean;
  onClose: () => void;
  readOnlySnapshot?: PassportSnapshot | null;
  learnerName: string;
  completedIslands: number[];
  totalXp: number;
  bestExamScore: number | null;
  passedExamsCount: number;
  speedrunsCompleted: number;
  neutralizedAttacksCount: number;
  completedMissionsCount: number;
  completedImmersionDaysCount: number;
  dailyStreak: number;
  ctfFlagsCount: number;
  solvedDebugCount: number;
  placementProfile: PlacementProfileResult | null;
}

const PILLAR_KEYS: SkillPillar[] = ['network', 'systems', 'cloud', 'soc'];

function computeVerificationCode(name: string, xp: number, courses: number): string {
  const seed = `${name.trim().toUpperCase()}|${xp}|${courses}|CYBERLAND`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `CBL-${(hash >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 7)}`;
}

export function encodePassportSnapshot(snapshot: PassportSnapshot): string {
  const compact = {
    n: snapshot.name.slice(0, 48),
    r: snapshot.rank.slice(0, 56),
    x: snapshot.totalXp,
    c: snapshot.completedIslandsCount,
    t: snapshot.totalIslandsCount,
    i: snapshot.immersionDaysCount,
    m: snapshot.missionsCount,
    e: snapshot.bestExamScore,
    s: snapshot.dailyStreak,
    f: snapshot.ctfFlagsCount,
    d: snapshot.solvedDebugCount,
    p: [
      snapshot.domainPct.network,
      snapshot.domainPct.systems,
      snapshot.domainPct.cloud,
      snapshot.domainPct.soc,
    ],
    l: snapshot.placementLevel ? snapshot.placementLevel.slice(0, 56) : null,
    a: snapshot.issuedAt,
    v: snapshot.verificationCode,
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VERIFICATION_CODE_REGEX = /^CBL-[A-Z0-9]{4,12}$/;

export function decodePassportSnapshot(token: string): PassportSnapshot | null {
  try {
    if (!token || token.length > 1200) return null;
    const base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
    const binary = atob(base64 + pad);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const raw = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

    const pArr = Array.isArray(raw.p) ? raw.p : [0, 0, 0, 0];
    const clamp = (v: unknown, max: number) =>
      typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0;

    const name =
      typeof raw.n === 'string' && raw.n.trim() ? raw.n.trim().slice(0, 48) : 'Apprenant Cyberland';
    const rank =
      typeof raw.r === 'string' && raw.r.trim() ? raw.r.trim().slice(0, 56) : 'Explorateur Cyberland';
    const totalXp = clamp(raw.x, 100000);
    const completedIslandsCount = clamp(raw.c, 50);

    const rawIssuedAt = typeof raw.a === 'string' ? raw.a.trim() : '';
    const issuedAt = ISO_DATE_REGEX.test(rawIssuedAt)
      ? rawIssuedAt
      : new Date().toISOString().slice(0, 10);

    const rawCode = typeof raw.v === 'string' ? raw.v.trim().toUpperCase() : '';
    const validCodeFormat = VERIFICATION_CODE_REGEX.test(rawCode);
    const expectedCode = computeVerificationCode(name, totalXp, completedIslandsCount);
    const integrityVerified = validCodeFormat && rawCode === expectedCode;

    return {
      name,
      rank,
      totalXp,
      completedIslandsCount,
      totalIslandsCount: Math.max(1, clamp(raw.t, 50) || ISLANDS.length),
      immersionDaysCount: clamp(raw.i, 5),
      missionsCount: clamp(raw.m, 50),
      bestExamScore:
        typeof raw.e === 'number' && Number.isFinite(raw.e)
          ? Math.max(0, Math.min(20, Math.round(raw.e)))
          : null,
      dailyStreak: clamp(raw.s, 3650),
      ctfFlagsCount: clamp(raw.f, 100),
      solvedDebugCount: clamp(raw.d, 100),
      domainPct: {
        network: clamp(pArr[0], 100),
        systems: clamp(pArr[1], 100),
        cloud: clamp(pArr[2], 100),
        soc: clamp(pArr[3], 100),
      },
      placementLevel: typeof raw.l === 'string' ? raw.l.trim().slice(0, 56) || null : null,
      issuedAt,
      verificationCode: validCodeFormat ? rawCode : 'CBL-NONVERIF',
      integrityVerified,
    };
  } catch {
    return null;
  }
}

export const SkillsPassportModal: React.FC<SkillsPassportModalProps> = ({
  isOpen,
  onClose,
  readOnlySnapshot = null,
  learnerName,
  completedIslands,
  totalXp,
  bestExamScore,
  passedExamsCount,
  speedrunsCompleted,
  neutralizedAttacksCount,
  completedMissionsCount,
  completedImmersionDaysCount,
  dailyStreak,
  ctfFlagsCount,
  solvedDebugCount,
  placementProfile,
}) => {
  const { t } = useLanguage();
  const [copiedMode, setCopiedMode] = useState<'none' | 'link' | 'cv'>('none');

  const liveSnapshot = useMemo<PassportSnapshot>(() => {
    const highest = getHighestUnlockedBadge(
      totalXp,
      passedExamsCount,
      bestExamScore,
      speedrunsCompleted,
      neutralizedAttacksCount
    );

    const domainPct = {} as Record<SkillPillar, number>;
    for (const pillar of PILLAR_KEYS) {
      const ids = SKILL_PILLAR_META[pillar].islandIds;
      const done = ids.filter((id) => completedIslands.includes(id)).length;
      domainPct[pillar] = Math.round((done / Math.max(1, ids.length)) * 100);
    }

    return {
      name: learnerName.trim() || 'Architecte Explorateur',
      rank: highest ? highest.title : 'Explorateur Cyberland',
      totalXp,
      completedIslandsCount: completedIslands.length,
      totalIslandsCount: ISLANDS.length,
      immersionDaysCount: completedImmersionDaysCount,
      missionsCount: completedMissionsCount,
      bestExamScore,
      dailyStreak,
      ctfFlagsCount,
      solvedDebugCount,
      domainPct,
      placementLevel: placementProfile?.levelLabel ?? null,
      issuedAt: new Date().toISOString().slice(0, 10),
      verificationCode: computeVerificationCode(
        learnerName.trim() || 'Architecte Explorateur',
        totalXp,
        completedIslands.length
      ),
      integrityVerified: true,
    };
  }, [
    learnerName,
    completedIslands,
    totalXp,
    bestExamScore,
    passedExamsCount,
    speedrunsCompleted,
    neutralizedAttacksCount,
    completedMissionsCount,
    completedImmersionDaysCount,
    dailyStreak,
    ctfFlagsCount,
    solvedDebugCount,
    placementProfile,
  ]);

  const snapshot = readOnlySnapshot ?? liveSnapshot;
  const isReadOnly = Boolean(readOnlySnapshot);

  const unlockedBadgesCount = useMemo(() => {
    return EXPERTISE_BADGES.filter((b) => {
      const xpOk = snapshot.totalXp >= b.minXp;
      return xpOk;
    }).length;
  }, [snapshot.totalXp]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyShareLink = async () => {
    playClick();
    const token = encodePassportSnapshot(snapshot);
    const url = `${window.location.origin}${window.location.pathname}?passport=${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedMode('link');
      window.setTimeout(() => setCopiedMode('none'), 2400);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const copyCvSummary = async () => {
    playClick();
    const summary = [
      `Passeport de Compétences Cyberland — ${snapshot.name}`,
      `Rang : ${snapshot.rank} (${snapshot.totalXp.toLocaleString('fr-FR')} XP · Réf. ${snapshot.verificationCode})`,
      `• Cours validés : ${snapshot.completedIslandsCount}/${snapshot.totalIslandsCount} (Réseau ${snapshot.domainPct.network}% · Systèmes/AD ${snapshot.domainPct.systems}% · Cloud ${snapshot.domainPct.cloud}% · SOC/Cyber ${snapshot.domainPct.soc}%)`,
      `• Pratique terrain : ${snapshot.immersionDaysCount}/${IMMERSION_DAYS.length} jours d’Immersion Pro, ${snapshot.missionsCount}/${PRO_MISSIONS.length} missions SIEM/SOC, ${snapshot.solvedDebugCount} tickets Debug Express, ${snapshot.ctfFlagsCount} flags CTF`,
      snapshot.bestExamScore !== null
        ? `• Examen Blanc Cyberland : ${snapshot.bestExamScore}/20`
        : '• Examen Blanc Cyberland : en préparation',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedMode('cv');
      window.setTimeout(() => setCopiedMode('none'), 2400);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const downloadSvgPassport = () => {
    playClick();
    const safeName = sanitizeXmlText(snapshot.name);
    const safeRank = sanitizeXmlText(snapshot.rank);
    const safeCode = sanitizeXmlText(snapshot.verificationCode);
    const safeIssuedAt = sanitizeXmlText(snapshot.issuedAt);
    const safeFileSlug = sanitizeFilenameSlug(snapshot.verificationCode, 'passeport');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" rx="24" fill="#0A1324"/>
  <rect x="20" y="20" width="920" height="500" rx="16" fill="none" stroke="#38BDF8" stroke-opacity="0.28" stroke-width="2"/>
  <text x="52" y="72" fill="#38BDF8" font-family="monospace" font-size="14" font-weight="700">PASSEPORT DE COMPÉTENCES CYBERLAND · RÉF. ${safeCode}</text>
  <text x="52" y="122" fill="#FFFFFF" font-family="sans-serif" font-size="34" font-weight="700">${safeName}</text>
  <text x="52" y="156" fill="#94A3B8" font-family="sans-serif" font-size="18">${safeRank} · ${snapshot.totalXp} XP · Émis le ${safeIssuedAt}</text>
  <line x1="52" y1="184" x2="908" y2="184" stroke="#334155" stroke-width="1"/>
  <text x="52" y="226" fill="#CBD5E1" font-family="sans-serif" font-size="16" font-weight="700">Cours validés : ${snapshot.completedIslandsCount}/${snapshot.totalIslandsCount}</text>
  <text x="340" y="226" fill="#CBD5E1" font-family="sans-serif" font-size="16" font-weight="700">Missions SOC : ${snapshot.missionsCount}/${PRO_MISSIONS.length}</text>
  <text x="620" y="226" fill="#10B981" font-family="sans-serif" font-size="16" font-weight="700">Examen Blanc : ${snapshot.bestExamScore !== null ? `${snapshot.bestExamScore}/20` : 'En cours'}</text>
  ${PILLAR_KEYS.map((k, idx) => {
    const y = 285 + idx * 54;
    const pct = snapshot.domainPct[k];
    const safePillarLabel = sanitizeXmlText(SKILL_PILLAR_META[k].label);
    return `
  <text x="52" y="${y}" fill="#E2E8F0" font-family="sans-serif" font-size="15">${safePillarLabel}</text>
  <text x="860" y="${y}" fill="#38BDF8" font-family="monospace" font-size="15" font-weight="700" text-anchor="end">${pct}%</text>
  <rect x="52" y="${y + 10}" width="808" height="10" rx="5" fill="#1E293B"/>
  <rect x="52" y="${y + 10}" width="${Math.max(12, Math.round((808 * pct) / 100))}" height="10" rx="5" fill="${pct >= 75 ? '#10B981' : '#38BDF8'}"/>`;
  }).join('')}
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `passeport-cyberland-${safeFileSlug}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isIntegrityVerified = snapshot.integrityVerified !== false;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Passeport de compétences Cyberland"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Navy Identity Card */}
        <div className="bg-[#0A1324] text-white px-5 sm:px-7 py-5 border-b border-white/10">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div
                className={`flex flex-wrap items-center gap-2 text-xs font-mono ${
                  isReadOnly && !isIntegrityVerified ? 'text-amber-300' : 'text-sky-400'
                }`}
              >
                {isReadOnly && !isIntegrityVerified ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                <span>
                  {isReadOnly
                    ? isIntegrityVerified
                      ? t('passport.sharedVerified')
                      : t('passport.sharedUnverified')
                    : t('passport.title')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Réf. {snapshot.verificationCode}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight truncate">
                {snapshot.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                {snapshot.rank} · {snapshot.totalXp.toLocaleString('fr-FR')} XP · Mis à jour le{' '}
                {snapshot.issuedAt}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le passeport"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6">
          {/* Verified Proof Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Cours validés</p>
              <p className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {snapshot.completedIslandsCount}
                <span className="text-xs font-normal text-slate-500">/{snapshot.totalIslandsCount}</span>
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Immersion &amp; SOC</p>
              <p className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {snapshot.immersionDaysCount}j · {snapshot.missionsCount}m
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Examen Blanc</p>
              <p className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                {snapshot.bestExamScore !== null ? `${snapshot.bestExamScore}/20` : 'En cours'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Série &amp; CTF</p>
              <p className="font-mono text-xl font-bold text-[#0284C7] dark:text-sky-400 tabular-nums mt-0.5">
                {snapshot.dailyStreak}j · {snapshot.ctfFlagsCount}★
              </p>
            </div>
          </div>

          {/* 4-Domain Mastery Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Couverture des 4 domaines opérationnels
              </h3>
              {snapshot.placementLevel && (
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {snapshot.placementLevel}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {PILLAR_KEYS.map((pillar) => {
                const pct = snapshot.domainPct[pillar];
                return (
                  <div
                    key={pillar}
                    className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {SKILL_PILLAR_META[pillar].label}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-[#0284C7] dark:text-sky-400">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          pct >= 75 ? 'bg-emerald-500' : 'bg-[#0284C7] dark:bg-sky-400'
                        }`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Proof Line */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                {unlockedBadgesCount} badge{unlockedBadgesCount > 1 ? 's' : ''} d’expertise atteint
                {unlockedBadgesCount > 1 ? 's' : ''} · {snapshot.solvedDebugCount} ticket
                {snapshot.solvedDebugCount > 1 ? 's' : ''} Debug Express résolu
                {snapshot.solvedDebugCount > 1 ? 's' : ''}
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              Prêt pour CV, LinkedIn ou bilan formateur
            </span>
          </div>

          {/* Share & Export Controls */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {copiedMode === 'link' ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedMode === 'link' ? t('passport.linkCopied') : t('passport.copyLink')}</span>
            </button>

            <button
              type="button"
              onClick={copyCvSummary}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:border-[#0284C7] dark:hover:border-sky-400 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {copiedMode === 'cv' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span>{copiedMode === 'cv' ? t('passport.cvCopied') : t('passport.copyCv')}</span>
            </button>

            <button
              type="button"
              onClick={downloadSvgPassport}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:border-[#0284C7] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{t('passport.downloadSvg')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                window.print();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:border-[#0284C7] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>{t('passport.printPdf')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
