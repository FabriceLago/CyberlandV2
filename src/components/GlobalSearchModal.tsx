import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bug,
  Compass,
  FileSearch,
  FileText,
  Flame,
  Search,
  Share2,
  TerminalSquare,
  X,
} from 'lucide-react';
import {
  DEBUG_TICKETS,
  getNumberedCourseName,
  GLOSSARY_TERMS,
  ISLANDS,
  CareerTrack,
} from '../data/courseData';
import { PRO_MISSIONS } from '../data/proMissionsData';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getAllSearchableNamesForCourse,
  getLocalizedCourseInfo,
} from '../i18n/courseTranslations';
import { LabTab } from './LabsHubView';
import { AppRoute } from './Header';
import { ProSuiteTab } from './ProSuiteView';
import { playClick } from '../utils/sound';
import { ModalDialog } from './ModalDialog';

type SearchCategory = 'all' | 'courses' | 'labs' | 'missions' | 'glossary' | 'tools';

interface SearchEntry {
  id: string;
  category: Exclude<SearchCategory, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  keywords: string;
  action: () => void;
}

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTrackId: CareerTrack['id'];
  completedIslands: number[];
  onOpenIsland: (islandId: number) => void;
  onOpenLab: (lab: LabTab) => void;
  onOpenMission: (missionId?: string) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenPlacement: () => void;
  onOpenDailyChallenge: () => void;
  onOpenPassport: () => void;
  onOpenCheatsheet: () => void;
  onOpenCertificate: () => void;
  onOpenExam: () => void;
  onOpenProSuite?: (tab?: ProSuiteTab) => void;
}

const FEATURED_LAB_ENTRIES: {
  id: LabTab;
  title: string;
  subtitle: string;
  keywords: string;
}[] = [
  {
    id: 'sentinelxdr',
    title: 'Simulateur Microsoft Sentinel, Defender XDR & KQL (SC-200)',
    subtitle: 'Console KQL multi-tables (SigninLogs, EmailEvents, DeviceProcessEvents, DeviceNetworkEvents), Incident INC-4082, Isolation EDR & Playbook SOAR',
    keywords: 'microsoft sentinel defender xdr kql advanced hunting siem soar sc-200 signinlogs deviceprocessevents devicenetworkevents emailevents edr isolation logic apps',
  },
  {
    id: 'wazuhsim',
    title: 'Simulateur Wazuh SIEM & XDR (Rules XML, FIM, SCA & Active Response)',
    subtitle: 'Console Wazuh interactive : alerts.json, local_rules.xml + wazuh-logtest, syscheck FIM, CIS SCA et firewall-drop',
    keywords: 'wazuh siem xdr ossec local_rules xml logtest fim syscheck sca cis active response firewall-drop soc',
  },
  {
    id: 'socqueue',
    title: 'File d’alertes SOC interactive (LetsDefend · Triage L1/L2)',
    subtitle: 'Take Ownership, chrono MTTR, Threat Intelligence (IP/Domaine/SHA256), playbooks, isolation EDR et verdict TP/FP',
    keywords: 'soc queue letsdefend triage alerte vrai positif faux positif threat intel mttr playbook edr isolation',
  },
  {
    id: 'adbloodhound',
    title: 'Simulateur Active Directory & BloodHound (Graphe d’attaque)',
    subtitle: 'Chemins d’escalade corp.cyberland.local, journaux 4769/4662/4672, Kerberoasting, Pass-the-Hash, DCSync et durcissement PowerShell/GPO',
    keywords: 'active directory bloodhound kerberoasting pass the hash dcsync delegation gpo tiering event 4769 4662 4624 powershell',
  },
  {
    id: 'pcapanalyzer',
    title: 'Inspecteur PCAP / Wireshark interactif (3 volets)',
    subtitle: 'Filtres d’affichage live (dns, http.request, tls.handshake.sni, tcp.stream), arbre protocolaire, hex/ASCII et Follow Stream',
    keywords: 'pcap wireshark tshark follow tcp stream dns exfiltration http tls sni smb2 hex ascii forensic',
  },
  {
    id: 'ciscoios',
    title: 'Simulateur Switch & Routeur Cisco IOS (CLI)',
    subtitle: 'Console IOS interactive : VLANs 802.1Q, Access/Trunk, SVI, routage statique et panneau ports',
    keywords: 'cisco ios switch routeur cli vlan trunk 802.1q svi ccna simulateur',
  },
  {
    id: 'firewallsim',
    title: 'Simulateur Pare-feu Stateful & Règles ACL',
    subtitle: 'Moteur CIDR First-Match-Wins, ordre des règles, injecteur de paquets et audit Zero Trust',
    keywords: 'pare-feu firewall stateful acl cidr regles allow deny nat simulateur',
  },
  {
    id: 'tlshandshake',
    title: 'Simulateur Handshake TLS 1.3 & PKI / X.509',
    subtitle: 'Négociation 1-RTT, chaîne de certificats, SAN, OCSP Stapling, HSTS et 4 pannes à réparer',
    keywords: 'tls ssl 1.3 pki x509 certificat ocsp hsts handshake https chiffrement simulateur',
  },
  {
    id: 'k8scluster',
    title: 'Simulateur Cluster Kubernetes & NetworkPolicies',
    subtitle: 'CLI kubectl, scaling HA, SecurityContext non-root et sondes anti-mouvement latéral',
    keywords: 'kubernetes k8s kubectl pods networkpolicy zero trust cka cks conteneur simulateur',
  },
  {
    id: 'extsims',
    title: 'Simulateurs Externes · Packet Tracer, GNS3, EVE-NG, Docker & TryHackMe',
    subtitle: 'Kits téléchargeables (.cfg, docker-compose.yml, roadmap SOC) pour pratiquer sur vos outils locaux',
    keywords: 'packet tracer cisco gns3 eve-ng docker compose tryhackme hackthebox cyberdefenders simulateur externe',
  },
  {
    id: 'topology',
    title: 'Topologie Réseau 2D Live',
    subtitle: 'Routeurs, tables de routage, pare-feu DMZ et transit de paquets',
    keywords: 'topologie routeur switch vlan dmz ping tracert routage 2d',
  },
  {
    id: 'suricata',
    title: 'Suricata IDS / IPS · Règles réseau',
    subtitle: 'Écriture de signatures alert/drop et inspection HTTP/TLS',
    keywords: 'suricata ids ips snort regles reseau drop alert signature',
  },
  {
    id: 'wireshark',
    title: 'Wireshark & tcpdump · Analyse PCAP',
    subtitle: 'Filtres de capture, handshake TCP, requêtes DNS et flux HTTP',
    keywords: 'wireshark tcpdump pcap trame paquet tcp udp dns capture',
  },
  {
    id: 'incidentchain',
    title: 'Incident Complet A → Z',
    subtitle: 'Détection, confinement, remédiation et rapport post-mortem',
    keywords: 'incident reponse crise soc confinement dfir post mortem',
  },
  {
    id: 'edrsysmon',
    title: 'EDR & Sysmon · Détection Endpoint',
    subtitle: 'Arbres de processus, EventID 1/3/11 et détection PowerShell obfusqué',
    keywords: 'edr sysmon endpoint windows powershell mitre attck detection',
  },
  {
    id: 'entraid',
    title: 'Microsoft Entra ID & Accès Conditionnel',
    subtitle: 'MFA FIDO2, PIM, protection AiTM et identités hybrides',
    keywords: 'entra id azure ad mfa fido2 conditional access identite zero trust',
  },
  {
    id: 'pentestweb',
    title: 'OWASP Top 10 & Pentest Web Live',
    subtitle: 'Correction BOLA, SQLi, SSRF, XSS et en-têtes CSP',
    keywords: 'owasp appsec pentest sqli xss bola idor ssrf api web securite',
  },
  {
    id: 'aisec',
    title: 'Sécurité IA & OWASP LLM Top 10',
    subtitle: 'Défense contre l’injection de prompt, RAG poisoning et fuite de données',
    keywords: 'ia llm prompt injection rag owasp ai agent securite',
  },
  {
    id: 'nmap',
    title: 'Nmap · Audit de ports & services',
    subtitle: 'Scan SYN, détection de versions et réduction de surface d’attaque',
    keywords: 'nmap scan port tcp udp audit surface attaque reseau',
  },
  {
    id: 'admastery',
    title: 'Active Directory · Kerberos & GPO',
    subtitle: 'Durcissement AD, Tiering, BloodHound et Kerberoasting',
    keywords: 'active directory ad kerberos ntlm gpo bloodhound controleur domaine',
  },
  {
    id: 'linuxadmin',
    title: 'Administration & Durcissement Linux',
    subtitle: 'systemd, permissions chmod/ACL, SSH, pare-feu ufw et journaux',
    keywords: 'linux ubuntu bash systemd journalctl ssh chmod acl ufw',
  },
  {
    id: 'dockersec',
    title: 'Durcissement Docker & Conteneurs',
    subtitle: 'Non-root, capabilities Linux, images minimales et scan CVE',
    keywords: 'docker conteneur dockerfile rootless capabilities devsecops',
  },
  {
    id: 'nis2grc',
    title: 'Conformité NIS 2 & Gouvernance GRC',
    subtitle: 'Notification 24h/72h ANSSI, analyse de risques et politiques',
    keywords: 'nis2 anssi grc conformite rgpd iso27001 gouvernance risque',
  },
  {
    id: 'otscada',
    title: 'Sécurité Industrielle OT / SCADA',
    subtitle: 'Modèle Purdue, Modbus/TCP, DMZ industrielle et diodes réseau',
    keywords: 'ot scada industriel purdue modbus plc automate usine',
  },
  {
    id: 'ctf',
    title: 'Capture The Flag (CTF) Guidé',
    subtitle: 'Épreuves pratiques multi-domaines avec validation de flags',
    keywords: 'ctf flag challenge pentest crypto web forensic',
  },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const FILTER_TABS: { id: SearchCategory; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'courses', label: 'Cours (44)' },
  { id: 'labs', label: 'Labos' },
  { id: 'missions', label: 'Missions & Debug' },
  { id: 'glossary', label: 'Lexique' },
  { id: 'tools', label: 'Outils' },
];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  selectedTrackId,
  completedIslands,
  onOpenIsland,
  onOpenLab,
  onOpenMission,
  onNavigate,
  onOpenPlacement,
  onOpenDailyChallenge,
  onOpenPassport,
  onOpenCheatsheet,
  onOpenCertificate,
  onOpenExam,
  onOpenProSuite,
}) => {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allEntries = useMemo<SearchEntry[]>(() => {
    const tools: SearchEntry[] = [
      {
        id: 'tool-placement',
        category: 'tools',
        categoryLabel: 'Outil · Orientation',
        title: 'Test de positionnement (2 min)',
        subtitle: 'Évaluez votre niveau sur 4 axes et générez un parcours sur-mesure',
        keywords: 'test positionnement diagnostic niveau orientation debutant parcours',
        action: () => {
          onClose();
          onOpenPlacement();
        },
      },
      {
        id: 'tool-daily',
        category: 'tools',
        categoryLabel: 'Outil · Quotidien',
        title: 'Défi Cyber du Jour & Série',
        subtitle: 'Micro-exercice de 2 min sur un log, une règle ou une commande réelle',
        keywords: 'defi jour daily streak serie quotidien challenge xp',
        action: () => {
          onClose();
          onOpenDailyChallenge();
        },
      },
      {
        id: 'tool-passport',
        category: 'tools',
        categoryLabel: 'Outil · Carrière',
        title: 'Passeport de compétences partageable',
        subtitle: 'Synthèse vérifiable de vos labos, domaines maîtrisés et lien recruteur',
        keywords: 'passeport competences portfolio cv linkedin recruteur partage profil',
        action: () => {
          onClose();
          onOpenPassport();
        },
      },
      {
        id: 'tool-exam',
        category: 'tools',
        categoryLabel: 'Outil · Certification',
        title: 'Examen Blanc Chronométré (/20)',
        subtitle: 'Test complet pour valider le diplôme d’Architecte Cyberland',
        keywords: 'examen blanc certification note 20 diplome',
        action: () => {
          onClose();
          onOpenExam();
        },
      },
      {
        id: 'tool-cheatsheet',
        category: 'tools',
        categoryLabel: 'Outil · Mémo',
        title: 'Anti-sèches & Ports / Commandes',
        subtitle: 'Ports TCP/UDP, masques CIDR, KQL, Suricata, Linux et Active Directory',
        keywords: 'anti seches cheatsheet ports cidr commandes memo tcpdump',
        action: () => {
          onClose();
          onOpenCheatsheet();
        },
      },
      {
        id: 'tool-certificate',
        category: 'tools',
        categoryLabel: 'Outil · Certification',
        title: 'Diplôme nominatif PDF / SVG',
        subtitle: 'Télécharger votre attestation de réussite Cyberland',
        keywords: 'diplome certificat pdf svg attestation',
        action: () => {
          onClose();
          onOpenCertificate();
        },
      },
      {
        id: 'tool-dashboard',
        category: 'tools',
        categoryLabel: 'Tableau de bord · Cockpit',
        title: 'Dashboard · Heatmap, SRS Flashcards, Certifs/Entretiens & Équipe SOC',
        subtitle: 'Révision espacée SM-2, examens blancs SC-200/Security+/CCNA/BTL1, entretien technique et cohortes Firestore',
        keywords: 'dashboard tableau de bord heatmap 90 jours mitre attck srs flashcards anki sm-2 certifs sc-200 btl1 entretien equipe classe cohorte firestore',
        action: () => {
          onClose();
          onNavigate('dashboard');
        },
      },
      {
        id: 'tool-immersion',
        category: 'tools',
        categoryLabel: 'Outil · Pratique',
        title: 'Immersion Pro 5 jours · Atelier Nord-Val',
        subtitle: 'Semaine guidée en PME avec tickets réels et lignes de CV',
        keywords: 'immersion pro 5 jours pme tickets cv metier',
        action: () => {
          onClose();
          onNavigate('immersion');
        },
      },
      {
        id: 'tool-defense',
        category: 'tools',
        categoryLabel: 'Outil · SOC Live',
        title: 'Mode Défense Live',
        subtitle: 'Repoussez des vagues d’alertes cyber sous contrainte de temps (SLA)',
        keywords: 'defense live sla alertes soc attaque temps reel',
        action: () => {
          onClose();
          onNavigate('defense');
        },
      },
      ...(onOpenProSuite
        ? [
            {
              id: 'tool-pro-ctf',
              category: 'tools' as const,
              categoryLabel: 'Arène Pro · CTF',
              title: 'Arène CTF Multi-Étapes (Kill-Chain)',
              subtitle: '5 challenges complets avec logs, YAML, PCAP, AD et capture de FLAG{...}',
              keywords: 'ctf flag arena kill chain web siem ad kubernetes forensic challenge',
              action: () => {
                onClose();
                onOpenProSuite('ctf');
              },
            },
            {
              id: 'tool-pro-warroom',
              category: 'tools' as const,
              categoryLabel: 'Arène Pro · War Room',
              title: 'Salle de Crise SOC en Temps Réel (War Room)',
              subtitle: 'Simulations chronométrées ransomware & fuite cloud avec débrief NIS 2 / RGPD',
              keywords: 'war room salle crise soc ransomware incident temps reel nis2 rgpd edr siem',
              action: () => {
                onClose();
                onOpenProSuite('warroom');
              },
            },
            {
              id: 'tool-pro-arch',
              category: 'tools' as const,
              categoryLabel: 'Arène Pro · Architecture',
              title: 'Studio d’Architecture Réseau Interactif',
              subtitle: 'Constructeur 5 zones, audit sécurité automatisé /100 et tests de flux d’attaque',
              keywords: 'studio architecture reseau zero trust dmz waf firewall bastion siem edr json',
              action: () => {
                onClose();
                onOpenProSuite('architecture');
              },
            },
            {
              id: 'tool-pro-reports',
              category: 'tools' as const,
              categoryLabel: 'Arène Pro · Portfolio',
              title: 'Générateur de Rapports d’Incident & Playbooks SOC',
              subtitle: 'Rédigez des livrables recruteur en Markdown (.md) ou PDF à partir de vos missions',
              keywords: 'rapport incident playbook soc markdown pdf portfolio recruteur post mortem ioc',
              action: () => {
                onClose();
                onOpenProSuite('reports');
              },
            },
            {
              id: 'tool-pro-certs',
              category: 'tools' as const,
              categoryLabel: 'Arène Pro · Certifications',
              title: 'Radar de Préparation aux Certifications Officielles',
              subtitle: 'Security+ SY0-701, CCNA 200-301, Microsoft SC-200, BTL1 et CKA/CKS',
              keywords: 'certification radar comptia security+ ccna sc-200 btl1 cka cks examen',
              action: () => {
                onClose();
                onOpenProSuite('certifications');
              },
            },
            {
              id: 'tool-pro-cohort',
              category: 'tools' as const,
              categoryLabel: 'Arène Pro · Formateur',
              title: 'Espace Formateur & Gestion de Cohorte',
              subtitle: 'Code classe partageable, assignation de parcours, matrice 6 paliers et export CSV',
              keywords: 'formateur classe cohorte ecole equipe csv matrice competences suivi',
              action: () => {
                onClose();
                onOpenProSuite('cohort');
              },
            },
            {
              id: 'tool-pro-leagues',
              category: 'tools' as const,
              categoryLabel: 'Arène Pro · Ligues',
              title: 'Défi Hebdomadaire & Ligues Communautaires',
              subtitle: 'Challenge sécurité rotatif chaque semaine ISO et progression Bronze à Grand Architecte',
              keywords: 'defi hebdomadaire ligues classement semaine challenge streak xp',
              action: () => {
                onClose();
                onOpenProSuite('leagues');
              },
            },
          ]
        : []),
    ];

    const courses: SearchEntry[] = ISLANDS.map((island) => {
      const done = completedIslands.includes(island.id);
      const numberedTitle = getNumberedCourseName(island, selectedTrackId);
      const localized = getLocalizedCourseInfo(island, lang);
      const multilingualKeywords = getAllSearchableNamesForCourse(island.id).join(' ');
      return {
        id: `course-${island.id}`,
        category: 'courses',
        categoryLabel: done
          ? `${t('search.courseType')} · ${localized.category} · ${t('home.completedBadge')}`
          : `${t('search.courseType')} · ${localized.category}`,
        title: lang === 'fr' ? numberedTitle : localized.title,
        subtitle: lang === 'fr' ? island.subtitle : localized.summary,
        keywords: `${numberedTitle} ${island.subtitle} ${island.category} ${island.summary} ${multilingualKeywords}`,
        action: () => {
          onClose();
          onOpenIsland(island.id);
        },
      };
    });

    const labs: SearchEntry[] = FEATURED_LAB_ENTRIES.map((lab) => ({
      id: `lab-${lab.id}`,
      category: 'labs',
      categoryLabel: 'Laboratoire interactif',
      title: lab.title,
      subtitle: lab.subtitle,
      keywords: `${lab.title} ${lab.subtitle} ${lab.keywords}`,
      action: () => {
        onClose();
        onOpenLab(lab.id);
      },
    }));

    const missions: SearchEntry[] = [
      ...PRO_MISSIONS.map((m) => ({
        id: `mission-${m.id}`,
        category: 'missions' as const,
        categoryLabel: `Mission SOC · ${m.severity}`,
        title: m.title,
        subtitle: m.summary,
        keywords: `${m.title} ${m.summary} ${m.organization} ${m.domain} ${m.ticketId} siem sigma ioc`,
        action: () => {
          onClose();
          onOpenMission(m.id);
        },
      })),
      ...DEBUG_TICKETS.map((t) => ({
        id: `debug-${t.id}`,
        category: 'missions' as const,
        categoryLabel: 'Ticket Debug Express',
        title: t.title,
        subtitle: t.symptom,
        keywords: `${t.title} ${t.symptom} debug ticket panne incident`,
        action: () => {
          onClose();
          onNavigate('debug');
        },
      })),
    ];

    const glossary: SearchEntry[] = GLOSSARY_TERMS.map((g) => ({
      id: `glossary-${g.id}`,
      category: 'glossary',
      categoryLabel: `Lexique · ${g.category}`,
      title: g.term,
      subtitle: g.definition,
      keywords: `${g.term} ${g.definition} ${g.example} ${g.category}`,
      action: () => {
        onClose();
        onOpenIsland(g.islandId);
      },
    }));

    return [...tools, ...courses, ...labs, ...missions, ...glossary];
  }, [
    lang,
    t,
    completedIslands,
    selectedTrackId,
    onClose,
    onOpenIsland,
    onOpenLab,
    onOpenMission,
    onNavigate,
    onOpenPlacement,
    onOpenDailyChallenge,
    onOpenPassport,
    onOpenCheatsheet,
    onOpenCertificate,
    onOpenExam,
    onOpenProSuite,
  ]);

  const results = useMemo(() => {
    const trimmed = normalizeText(query.trim());
    const pool = category === 'all' ? allEntries : allEntries.filter((e) => e.category === category);

    if (!trimmed) {
      return pool.slice(0, 14);
    }

    const tokens = trimmed.split(/\s+/).filter(Boolean);
    const scored: { entry: SearchEntry; score: number }[] = [];

    for (const entry of pool) {
      const normTitle = normalizeText(entry.title);
      const normSub = normalizeText(entry.subtitle);
      const normKey = normalizeText(entry.keywords);
      const hay = `${normTitle} ${normSub} ${normKey}`;

      if (!tokens.every((tok) => hay.includes(tok))) continue;

      let score = 1;
      if (normTitle.includes(trimmed)) score += 10;
      if (normTitle.startsWith(trimmed)) score += 6;
      if (normSub.includes(trimmed)) score += 4;
      if (entry.category === 'courses' || entry.category === 'labs') score += 2;
      scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 24).map((s) => s.entry);
  }, [allEntries, category, query]);

  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(timer);
    }
    setQuery('');
    setCategory('all');
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, category]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          results.length === 0 ? 0 : (prev - 1 + results.length) % results.length
        );
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        playClick();
        results[selectedIndex].action();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, results, selectedIndex]);

  if (!isOpen) return null;

  const renderCategoryIcon = (cat: SearchEntry['category'], id: string) => {
    if (id === 'tool-daily') return <Flame className="w-4 h-4 text-amber-500 shrink-0" />;
    if (id === 'tool-passport') return <Share2 className="w-4 h-4 text-emerald-500 shrink-0" />;
    if (id === 'tool-placement') return <Compass className="w-4 h-4 text-[#0369A1] dark:text-sky-400 shrink-0" />;
    if (id === 'tool-certificate') return <Award className="w-4 h-4 text-amber-500 shrink-0" />;
    if (id === 'tool-cheatsheet') return <FileText className="w-4 h-4 text-[#0369A1] dark:text-sky-400 shrink-0" />;
    if (cat === 'courses') return <BookOpen className="w-4 h-4 text-[#0369A1] dark:text-sky-400 shrink-0" />;
    if (cat === 'labs') return <TerminalSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
    if (cat === 'missions') return <FileSearch className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
    if (cat === 'glossary') return <Bug className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />;
    return <Compass className="w-4 h-4 text-[#0369A1] dark:text-sky-400 shrink-0" />;
  };

  return (
    <ModalDialog
      onClose={onClose}
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-start justify-center pt-[8vh] sm:pt-[11vh] px-4"
      aria-label="Recherche globale Cyberland"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[78vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-white/10">
          <Search className="w-5 h-5 text-[#0369A1] dark:text-sky-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search.placeholder')}
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white px-2 py-1"
            >
              Effacer
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la recherche"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.08] dark:text-slate-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Category Filter Segmented Bar */}
        <div className="px-4 sm:px-5 py-2.5 bg-slate-50/80 dark:bg-[#0A1324]/70 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center gap-1.5 overflow-x-auto">
          {FILTER_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  playClick();
                  setCategory(tab.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0369A1] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.06]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06]">
          {results.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Aucun résultat pour « {query} »
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Essayez un mot-clé technique : DNS, Kerberos, KQL, Suricata, Docker, NIS 2, OWASP ou VPN.
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    playClick();
                    item.action();
                  }}
                  className={`w-full text-left px-4 sm:px-5 py-3 flex items-center justify-between gap-4 transition-colors ${
                    active
                      ? 'bg-sky-50/90 dark:bg-sky-500/15'
                      : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className="mt-0.5">{renderCategoryIcon(item.category, item.id)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {item.categoryLabel}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      active
                        ? 'text-[#0369A1] dark:text-sky-400 translate-x-0.5'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer keyboard hints */}
        <div className="px-4 sm:px-5 py-2.5 bg-slate-50 dark:bg-[#0A1324] border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums">
            {results.length} résultat{results.length > 1 ? 's' : ''} affiché{results.length > 1 ? 's' : ''}
          </span>
          <span className="hidden sm:inline font-mono">
            ↑↓ naviguer · Entrée ouvrir · Échap fermer
          </span>
        </div>
      </div>
    </ModalDialog>
  );
};
