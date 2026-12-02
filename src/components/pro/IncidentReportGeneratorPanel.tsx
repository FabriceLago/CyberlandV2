import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Printer } from 'lucide-react';
import { PRO_MISSIONS } from '../../data/proMissionsData';
import { sanitizeFilenameSlug } from '../../utils/safeExport';
import { playClick, playSuccess } from '../../utils/sound';

interface IncidentReportGeneratorPanelProps {
  learnerName: string;
  completedMissionIds: string[];
  capturedFlagIds: string[];
  completedImmersionDays: number[];
}

export const IncidentReportGeneratorPanel: React.FC<IncidentReportGeneratorPanelProps> = ({
  learnerName,
  completedMissionIds,
  capturedFlagIds,
  completedImmersionDays,
}) => {
  const [selectedMissionId, setSelectedMissionId] = useState<string>(
    completedMissionIds[0] ?? PRO_MISSIONS[0]?.id ?? 'custom'
  );
  const [analystName, setAnalystName] = useState(learnerName || 'Analyste SOC');
  const [organization, setOrganization] = useState('Cyberland Enterprise SOC');
  const [severity, setSeverity] = useState<'Critique (P1)' | 'Élevée (P2)' | 'Moyenne (P3)'>('Critique (P1)');
  const [executiveSummary, setExecutiveSummary] = useState(
    'Détection précoce d’une tentative d’intrusion corrélée via SIEM et EDR. Confinement appliqué en moins de 15 minutes sans exfiltration confirmée ni interruption des services critiques.'
  );
  const [iocs, setIocs] = useState(
    '- IP source suspecte : 185.220.101.42\n- Domaine C2 bloqué : exfil-drop.bad-tld.xyz\n- Hash SHA-256 : 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
  );
  const [mitreTags, setMitreTags] = useState(
    'T1566 (Phishing), T1059.001 (PowerShell), T1078 (Valid Accounts), T1486 (Data Encrypted for Impact)'
  );
  const [remediations, setRemediations] = useState(
    '1. Isolation réseau EDR du poste compromis et collecte mémoire RAM.\n2. Révocation immédiate des jetons Entra ID / Kerberos.\n3. Déploiement règle Suricata drop + durcissement MFA FIDO2.\n4. Alerte précoce NIS 2 (< 24h) et revue des sauvegardes immuables 3-2-1-1-0.'
  );
  const [copied, setCopied] = useState(false);

  const selectedMission = useMemo(
    () => PRO_MISSIONS.find((m) => m.id === selectedMissionId) ?? null,
    [selectedMissionId]
  );

  const handleApplyMissionTemplate = (missionId: string) => {
    playClick();
    setSelectedMissionId(missionId);
    const m = PRO_MISSIONS.find((item) => item.id === missionId);
    if (!m) return;
    setOrganization(m.organization);
    setSeverity(m.severity.startsWith('P1') ? 'Critique (P1)' : 'Élevée (P2)');
    setExecutiveSummary(
      `Investigation SOC menée sur le ticket ${m.ticketId} (« ${m.title} » · ${m.domain}). ${m.summary} Cause racine : ${m.postMortem.rootCause}`
    );
    if (m.postMortem.keyIocs.length > 0) {
      setIocs(m.postMortem.keyIocs.map((ioc) => `- ${ioc}`).join('\n'));
    }
    if (m.mitreTechniques.length > 0) {
      setMitreTags(m.mitreTechniques.map((t) => `${t.id} (${t.name})`).join(', '));
    }
    const recommended = m.remediationActions.filter((a) => a.isRecommended);
    if (recommended.length > 0) {
      setRemediations(
        recommended.map((a, idx) => `${idx + 1}. [${a.category}] ${a.label}`).join('\n')
      );
    }
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  const markdownReport = useMemo(() => {
    const title = selectedMission ? selectedMission.title : 'Rapport d’Incident & Playbook SOC';
    return [
      `# Rapport d’Incident SOC — ${title}`,
      ``,
      `- **Analyste responsable** : ${analystName.trim() || 'Analyste SOC'}`,
      `- **Organisation** : ${organization.trim() || 'Cyberland SOC'}`,
      `- **Date** : ${todayIso}`,
      `- **Criticité** : ${severity}`,
      `- **Références vérifiées Cyberland** : ${completedMissionIds.length} missions SOC · ${completedImmersionDays.length}/5 jours d’immersion · ${capturedFlagIds.length} flags CTF`,
      ``,
      `## 1. Résumé exécutif`,
      executiveSummary.trim(),
      ``,
      `## 2. Chronologie synthétique (T0 → Confinement)`,
      `- **T+00 min** : Alerte SIEM/EDR déclenchée et prise en charge par l’analyste.`,
      `- **T+05 min** : Triage, corrélation des journaux réseau/endpoints et qualification de l’incident.`,
      `- **T+12 min** : Confinement ciblé (isolation poste, blocage IOCs, révocation sessions).`,
      `- **T+25 min** : Vérification des sauvegardes immuables et plan de remédiation durable.`,
      ``,
      `## 3. Indicateurs de compromission (IOCs)`,
      iocs.trim(),
      ``,
      `## 4. Mapping MITRE ATT&CK`,
      mitreTags.trim(),
      ``,
      `## 5. Actions de confinement, remédiation & conformité NIS 2`,
      remediations.trim(),
      ``,
      `---`,
      `*Généré avec Cyberland — Portfolio Opérationnel Réseaux, Cloud & SOC*`,
    ].join('\n');
  }, [
    selectedMission,
    analystName,
    organization,
    todayIso,
    severity,
    completedMissionIds.length,
    completedImmersionDays.length,
    capturedFlagIds.length,
    executiveSummary,
    iocs,
    mitreTags,
    remediations,
  ]);

  const handleCopyMarkdown = async () => {
    playSuccess();
    try {
      await navigator.clipboard.writeText(markdownReport);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadMarkdown = () => {
    playSuccess();
    const blob = new Blob([markdownReport], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = sanitizeFilenameSlug(selectedMission?.id ?? 'incident-soc', 'incident-soc');
    a.download = `rapport-soc-${slug}-${todayIso}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    playClick();
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Portfolio Recruteur · Export Markdown (GitHub / Notion) &amp; Impression PDF
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Générateur de Rapports d’Incident &amp; Playbooks SOC
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Transformez vos missions SOC, immersions et défis CTF en rapports professionnels structurés (IOCs, MITRE ATT&amp;CK, chronologie, NIS 2) prêts à publier sur votre portfolio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copié' : 'Copier Markdown'}
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg text-white bg-[#0284C7] hover:bg-[#0369A1]"
          >
            <Download className="w-3.5 h-3.5" />
            Télécharger .md
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimer / PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editor Form */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="report-mission" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Modèle issu d’une mission SOC
            </label>
            <select
              id="report-mission"
              value={selectedMissionId}
              onChange={(e) => handleApplyMissionTemplate(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-white dark:bg-[#0F1626] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
            >
              {PRO_MISSIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {completedMissionIds.includes(m.id) ? '✓ ' : ''}
                  {m.title} ({m.domain})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="report-analyst" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Analyste
              </label>
              <input
                id="report-analyst"
                type="text"
                value={analystName}
                onChange={(e) => setAnalystName(e.target.value)}
                maxLength={64}
                className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#0F1626] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="report-severity" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Criticité
              </label>
              <select
                id="report-severity"
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as 'Critique (P1)' | 'Élevée (P2)' | 'Moyenne (P3)')
                }
                className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#0F1626] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
              >
                <option value="Critique (P1)">Critique (P1)</option>
                <option value="Élevée (P2)">Élevée (P2)</option>
                <option value="Moyenne (P3)">Moyenne (P3)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="report-org" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Organisation / Client
            </label>
            <input
              id="report-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              maxLength={80}
              className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#0F1626] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="report-summary" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Résumé exécutif
            </label>
            <textarea
              id="report-summary"
              rows={3}
              value={executiveSummary}
              onChange={(e) => setExecutiveSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#0F1626] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="report-iocs" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Indicateurs de compromission (IOCs)
            </label>
            <textarea
              id="report-iocs"
              rows={3}
              value={iocs}
              onChange={(e) => setIocs(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0F1626] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="report-mitre" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Techniques MITRE ATT&amp;CK
            </label>
            <input
              id="report-mitre"
              type="text"
              value={mitreTags}
              onChange={(e) => setMitreTags(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-[#0F1626] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="report-remed" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Plan de confinement &amp; remédiation
            </label>
            <textarea
              id="report-remed"
              rows={4}
              value={remediations}
              onChange={(e) => setRemediations(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#0F1626] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Live Document Preview */}
        <div className="lg:col-span-6">
          <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#0284C7]" />
                Aperçu Markdown prêt à exporter
              </span>
              <span>{todayIso}</span>
            </div>
            <pre className="p-5 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[620px] overflow-y-auto">
              {markdownReport}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
