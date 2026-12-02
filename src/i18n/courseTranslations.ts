import {
  AnalystLearningPhase,
  CareerTrack,
  getShortCourseName,
  IslandModule,
} from '../data/courseData';
import { AppLanguage } from './types';
import {
  COURSE_TRANSLATIONS_PART_1,
  LocalizedCourseEntry,
  NonFrLang,
} from './courseTranslationsPart1';
import { COURSE_TRANSLATIONS_PART_2 } from './courseTranslationsPart2';

export type { LocalizedCourseEntry };

const ALL_COURSE_TRANSLATIONS: Record<number, Record<NonFrLang, LocalizedCourseEntry>> = {
  ...COURSE_TRANSLATIONS_PART_1,
  ...COURSE_TRANSLATIONS_PART_2,
};

interface LocalizedTrackEntry {
  label: string;
  certificateTitle: string;
  description: string;
}

const TRACK_TRANSLATIONS: Record<CareerTrack['id'], Record<NonFrLang, LocalizedTrackEntry>> = {
  all: {
    en: {
      label: 'Full Analyst Curriculum (43 Courses)',
      certificateTitle: 'Full-Stack Network, Cloud & SOC Analyst',
      description:
        'Recommended 6-phase path: networking foundations, Linux/Windows/AD/Entra ID/Proxmox, crypto/API/OWASP/AI security, Cloud/K8s/Backups/Observability, SOC (EDR, Sentinel, Suricata, Purple AD), and expert tracks (NIS 2, OT/SCADA).',
    },
    es: {
      label: 'Currículo Completo de Analista (43 cursos)',
      certificateTitle: 'Analista Full-Stack de Redes, Cloud y SOC',
      description:
        'Ruta recomendada en 6 niveles: fundamentos de red, Linux/Windows/AD/Entra ID/Proxmox, criptografía/API/OWASP/IA, Cloud/K8s/Backups/Observabilidad, SOC (EDR, Sentinel, Suricata, Purple AD) y especialidades (NIS 2, OT/SCADA).',
    },
    de: {
      label: 'Komplettes Analysten-Programm (43 Kurse)',
      certificateTitle: 'Full-Stack Netzwerk-, Cloud- & SOC-Analyst',
      description:
        'Empfohlener 6-Stufen-Pfad: Netzwerkgrundlagen, Linux/Windows/AD/Entra ID/Proxmox, Krypto/API/OWASP/KI, Cloud/K8s/Backups/Observability, SOC (EDR, Sentinel, Suricata, Purple AD) sowie NIS 2 & OT/SCADA.',
    },
    ar: {
      label: 'المنهج الكامل للمحلل (43 دورة)',
      certificateTitle: 'محلل متكامل للشبكات والسحابة ومركز SOC',
      description:
        'مسار موصى به من 6 مراحل: أساسيات الشبكات، أنظمة Linux وWindows وAD وEntra ID وProxmox، التشفير وAPI وOWASP وأمن الذكاء الاصطناعي، السحابة وKubernetes وSOC (Sentinel وSuricata وEDR) والتخصصات المتقدمة.',
    },
  },
  'soc-cyber': {
    en: {
      label: 'SOC & Cybersecurity Analyst',
      certificateTitle: 'SOC & Cyber Defense Analyst',
      description:
        'Targeted SOC analyst progression: protocols, VLAN/VPN, Linux, Windows/AD/Entra ID, crypto, API, OWASP Web, AI/LLM Security, Wireshark, Suricata, Sentinel, EDR/Sysmon, AD Purple Team, immutable backups, DMARC, Sigma/YARA, DFIR, NIS 2, and OT/SCADA.',
    },
    es: {
      label: 'Analista SOC y Ciberseguridad',
      certificateTitle: 'Analista SOC y Ciberdefensa',
      description:
        'Progresión orientada a SOC: protocolos, VLAN/VPN, Linux, Windows/AD/Entra ID, criptografía, API, OWASP Web, Seguridad IA, Wireshark, Suricata, Sentinel, EDR/Sysmon, Purple Team AD, copias inmutables, DMARC, Sigma/YARA, DFIR, NIS 2 y OT/SCADA.',
    },
    de: {
      label: 'SOC- & Cybersicherheits-Analyst',
      certificateTitle: 'SOC- & Cyber-Defense-Analyst',
      description:
        'Gezielter SOC-Lernpfad: Protokolle, VLAN/VPN, Linux, Windows/AD/Entra ID, Krypto, API, OWASP Web, KI-Sicherheit, Wireshark, Suricata, Sentinel, EDR/Sysmon, Purple Team AD, Backups, DMARC, Sigma/YARA, DFIR, NIS 2 und OT/SCADA.',
    },
    ar: {
      label: 'محلل SOC والأمن السيبراني',
      certificateTitle: 'محلل عمليات أمنية SOC والدفاع السيبراني',
      description:
        'مسار متخصص لمحلل SOC: البروتوكولات وVLAN/VPN ولينكس وWindows/AD/Entra ID والتشفير وOWASP وأمن الذكاء الاصطناعي وWireshark وSuricata وSentinel وEDR وDFIR وSigma/YARA وNIS 2.',
    },
  },
  network: {
    en: {
      label: 'Network Analyst & Engineer',
      certificateTitle: 'Network Infrastructure & Security Engineer',
      description:
        'Signals, topologies, OSI, IP/DNS, IPv6, TCP/UDP, VLAN/WPA3, VPN/NAT, DMZ firewalls, Proxmox virtual networking, Wireshark, Suricata IDS/IPS, email DNS, OSPF/BGP/RPKI/SD-WAN, and industrial OT/Purdue networks.',
    },
    es: {
      label: 'Analista e Ingeniero de Redes',
      certificateTitle: 'Ingeniero de Infraestructura y Seguridad de Redes',
      description:
        'Señales, topologías, OSI, IP/DNS, IPv6, TCP/UDP, VLAN/WPA3, VPN/NAT, firewalls DMZ, redes virtuales Proxmox, Wireshark, Suricata IDS/IPS, DNS de correo, OSPF/BGP/RPKI/SD-WAN y redes industriales OT/Purdue.',
    },
    de: {
      label: 'Netzwerk-Analyst & Ingenieur',
      certificateTitle: 'Netzwerkinfrastruktur- & Sicherheitsingenieur',
      description:
        'Signale, Topologien, OSI, IP/DNS, IPv6, TCP/UDP, VLAN/WPA3, VPN/NAT, DMZ-Firewalls, Proxmox-Netze, Wireshark, Suricata IDS/IPS, Mail-DNS, OSPF/BGP/RPKI/SD-WAN und industrielle OT/Purdue-Netze.',
    },
    ar: {
      label: 'محلل ومهندس شبكات',
      certificateTitle: 'مهندس البنية التحتية وأمن الشبكات',
      description:
        'الإشارات والطبولوجيا وOSI وIP/DNS وIPv6 وTCP/UDP وVLAN/WPA3 وVPN/NAT وجدران الحماية وWireshark وSuricata وتوجيه OSPF/BGP/RPKI/SD-WAN والشبكات الصناعية OT.',
    },
  },
  'cloud-win': {
    en: {
      label: 'Cloud & Systems Engineer',
      certificateTitle: 'Cloud, Systems & DevSecOps Engineer',
      description:
        'Linux administration, Windows Server, Active Directory, Entra ID/M365, Proxmox VE, API/JWT, AI/LLM security, Cloud, Docker, Kubernetes, CI/CD, immutable backups, Prometheus/Grafana/Loki, Azure Monitor, Sentinel, Terraform/Ansible, and Cloud IAM.',
    },
    es: {
      label: 'Ingeniero Cloud y Sistemas',
      certificateTitle: 'Ingeniero Cloud, Sistemas y DevSecOps',
      description:
        'Linux completo, Windows Server, Active Directory, Entra ID/M365, Proxmox VE, API/JWT, Seguridad IA, Cloud, Docker, Kubernetes, CI/CD, backups inmutables, Prometheus/Grafana/Loki, Azure Monitor, Sentinel, Terraform/Ansible e IAM Cloud.',
    },
    de: {
      label: 'Cloud- & System-Ingenieur',
      certificateTitle: 'Cloud-, System- & DevSecOps-Ingenieur',
      description:
        'Linux-Admin, Windows Server, Active Directory, Entra ID/M365, Proxmox VE, API/JWT, KI-Sicherheit, Cloud, Docker, Kubernetes, CI/CD, Backups, Prometheus/Grafana/Loki, Azure Monitor, Sentinel, Terraform/Ansible und Cloud-IAM.',
    },
    ar: {
      label: 'مهندس السحابة والأنظمة',
      certificateTitle: 'مهندس السحابة والأنظمة وDevSecOps',
      description:
        'إدارة لينكس وWindows Server وActive Directory وEntra ID وProxmox VE وDocker وKubernetes وCI/CD والنسخ الاحتياطي الثابت وPrometheus/Grafana وAzure Monitor وTerraform/Ansible وIAM السحابي.',
    },
  },
};

interface LocalizedPhaseEntry {
  title: string;
  subtitle: string;
  analystGoal: string;
}

const PHASE_TRANSLATIONS: Record<number, Record<NonFrLang, LocalizedPhaseEntry>> = {
  1: {
    en: {
      title: 'Phase 1 · Networking & Protocol Foundations',
      subtitle: 'Understand how packets move before analyzing or defending a network',
      analystGoal: 'Read topologies, locate OSI layers, resolve IP/DNS, and distinguish TCP/UDP.',
    },
    es: {
      title: 'Nivel 1 · Fundamentos de Red y Protocolos',
      subtitle: 'Comprende cómo circula un paquete antes de analizar o defender una red',
      analystGoal: 'Leer topologías, ubicar capas OSI, resolver IP/DNS y distinguir TCP/UDP.',
    },
    de: {
      title: 'Stufe 1 · Netzwerk- & Protokollgrundlagen',
      subtitle: 'Verstehe den Paketfluss, bevor du ein Netzwerk analysierst oder schützt',
      analystGoal: 'Topologien lesen, OSI-Schichten zuordnen, IP/DNS auflösen und TCP/UDP trennen.',
    },
    ar: {
      title: 'المرحلة 1 · أساسيات الشبكات والبروتوكولات',
      subtitle: 'افهم كيف تنتقل الحزم قبل تحليل الشبكة أو الدفاع عنها',
      analystGoal: 'قراءة الطبولوجيا وتحديد طبقات OSI وحل IP/DNS والتمييز بين TCP وUDP.',
    },
  },
  2: {
    en: {
      title: 'Phase 2 · Systems, Segmentation & Identity',
      subtitle: 'Master the real enterprise infrastructure an analyst must defend',
      analystGoal:
        'Master 802.1Q VLANs, VPN/NAT, Linux, Windows Server, Active Directory, Entra ID (M365), and Proxmox/KVM.',
    },
    es: {
      title: 'Nivel 2 · Sistemas, Segmentación e Identidad',
      subtitle: 'Domina la arquitectura empresarial real que debe proteger el analista',
      analystGoal:
        'Dominar VLAN 802.1Q, VPN/NAT, Linux, Windows Server, Active Directory, Entra ID y Proxmox/KVM.',
    },
    de: {
      title: 'Stufe 2 · Systeme, Segmentierung & Identität',
      subtitle: 'Beherrsche die reale Unternehmensarchitektur, die du absicherst',
      analystGoal:
        '802.1Q-VLANs, VPN/NAT, Linux, Windows Server, Active Directory, Entra ID und Proxmox/KVM beherrschen.',
    },
    ar: {
      title: 'المرحلة 2 · الأنظمة والعزل وإدارة الهوية',
      subtitle: 'أتقن البنية المؤسسية الحقيقية التي يتولى المحلل حمايتها',
      analystGoal:
        'إتقان شبكات VLAN 802.1Q وVPN/NAT ولينكس وWindows Server وActive Directory وEntra ID وProxmox.',
    },
  },
  3: {
    en: {
      title: 'Phase 3 · Cryptography, AppSec, APIs & AI Security',
      subtitle: 'Recognize modern attack vectors (Web, API, LLM) and verify trust',
      analystGoal:
        'Audit TLS/hashing, stop phishing/Zero Trust gaps, secure OAuth2/JWT, patch OWASP Top 10, and protect LLMs.',
    },
    es: {
      title: 'Nivel 3 · Criptografía, AppSec, APIs y Seguridad IA',
      subtitle: 'Reconoce vectores de ataque actuales (Web, API, LLM) y valida la confianza',
      analystGoal:
        'Auditar TLS/hashing, frenar phishing, asegurar OAuth2/JWT, corregir OWASP Top 10 y proteger LLMs.',
    },
    de: {
      title: 'Stufe 3 · Kryptografie, AppSec, APIs & KI-Sicherheit',
      subtitle: 'Erkenne moderne Angriffsvektoren (Web, API, LLM) und sichere Vertrauen ab',
      analystGoal:
        'TLS/Hashing prüfen, Phishing abwehren, OAuth2/JWT absichern, OWASP Top 10 beheben und LLMs schützen.',
    },
    ar: {
      title: 'المرحلة 3 · التشفير وأمن التطبيقات وAPI والذكاء الاصطناعي',
      subtitle: 'تعرّف على نواقل الهجوم الحديثة (الويب وAPI والنماذج اللغوية) وتحقق من الثقة',
      analystGoal:
        'تدقيق TLS والتجزئة وصد التصيد وتأمين OAuth2/JWT وإصلاح OWASP Top 10 وحماية أنظمة LLM.',
    },
  },
  4: {
    en: {
      title: 'Phase 4 · Cloud, Containers, Observability & Resilience',
      subtitle: 'Secure, monitor, and ransomware-proof modern Cloud infrastructure',
      analystGoal:
        'Master Cloud, Docker, Kubernetes, CI/CD, 3-2-1-1-0 immutable backups, and Prometheus/Grafana/Loki.',
    },
    es: {
      title: 'Nivel 4 · Cloud, Contenedores, Observabilidad y Resiliencia',
      subtitle: 'Asegura, supervisa y blinda contra ransomware las infraestructuras modernas',
      analystGoal:
        'Dominar Cloud, Docker, Kubernetes, CI/CD, backups inmutables 3-2-1-1-0 y Prometheus/Grafana/Loki.',
    },
    de: {
      title: 'Stufe 4 · Cloud, Container, Observability & Resilienz',
      subtitle: 'Moderne Infrastrukturen absichern, überwachen und vor Ransomware schützen',
      analystGoal:
        'Cloud, Docker, Kubernetes, CI/CD, 3-2-1-1-0-Backups sowie Prometheus/Grafana/Loki meistern.',
    },
    ar: {
      title: 'المرحلة 4 · السحابة والحاويات والمراقبة والمرونة',
      subtitle: 'أمّن البنية التحتية الحديثة وراقبها وحصّنها ضد هجمات الفدية',
      analystGoal:
        'إتقان السحابة وDocker وKubernetes وCI/CD والنسخ الاحتياطي الثابت وPrometheus/Grafana/Loki.',
    },
  },
  5: {
    en: {
      title: 'Phase 5 · Investigation, Endpoint EDR & SOC Response',
      subtitle: 'Operate in real-world conditions: capture, detect, hunt, and contain',
      analystGoal:
        'Dissect .pcap captures, write Suricata rules, run Sentinel, deploy EDR/Sysmon, and defend AD in Purple Team.',
    },
    es: {
      title: 'Nivel 5 · Investigación, Endpoint EDR y Respuesta SOC',
      subtitle: 'Actúa en condiciones reales: capturar, detectar, cazar y contener',
      analystGoal:
        'Analizar .pcap, redactar reglas Suricata, operar Sentinel, desplegar EDR/Sysmon y defender AD.',
    },
    de: {
      title: 'Stufe 5 · Analyse, Endpoint-EDR & SOC-Reaktion',
      subtitle: 'Unter Praxisbedingungen arbeiten: erfassen, erkennen, jagen und eindämmen',
      analystGoal:
        '.pcap-Dateien analysieren, Suricata-Regeln schreiben, Sentinel bedienen, EDR/Sysmon nutzen und AD schützen.',
    },
    ar: {
      title: 'المرحلة 5 · التحقيق وأنظمة EDR والاستجابة في SOC',
      subtitle: 'الانتقال إلى ظروف العمل الفعلية: الالتقاط والكشف والصيد والاحتواء',
      analystGoal:
        'تحليل ملفات .pcap وكتابة قواعد Suricata وتشغيل Sentinel ونشر EDR/Sysmon وحماية AD.',
    },
  },
  6: {
    en: {
      title: 'Phase 6 · Expert Specialization, GRC & Industrial OT',
      subtitle: 'Master advanced field skills, NIS 2 compliance, and industrial security',
      analystGoal:
        'Secure email, author Sigma/YARA, lead DFIR, automate IaC/IAM/BGP, steer NIS 2/ISO 27001, and segment OT/SCADA.',
    },
    es: {
      title: 'Nivel 6 · Especialización Experta, GRC e Industria OT',
      subtitle: 'Profundiza en competencias avanzadas, cumplimiento NIS 2 y seguridad industrial',
      analystGoal:
        'Asegurar correo, escribir Sigma/YARA, liderar DFIR, automatizar IaC/IAM/BGP, gestionar NIS 2 y aislar OT/SCADA.',
    },
    de: {
      title: 'Stufe 6 · Experten-Spezialisierung, GRC & Industrie-OT',
      subtitle: 'Fortgeschrittene Praxisfelder, NIS-2-Compliance und industrielle Sicherheit',
      analystGoal:
        'E-Mail absichern, Sigma/YARA schreiben, DFIR leiten, IaC/IAM/BGP automatisieren, NIS 2 steuern und OT/SCADA trennen.',
    },
    ar: {
      title: 'المرحلة 6 · التخصص الخبير والحوكمة والأمن الصناعي OT',
      subtitle: 'التعمق في المهارات الميدانية المتقدمة والامتثال لمعيار NIS 2 والأمن الصناعي',
      analystGoal:
        'تأمين البريد وكتابة Sigma/YARA وقيادة DFIR وأتمتة IaC/IAM/BGP وتطبيق NIS 2 وعزل OT/SCADA.',
    },
  },
};

export function getLocalizedShortCourseName(islandId: number, lang: AppLanguage): string {
  if (lang === 'fr') return getShortCourseName(islandId);
  return ALL_COURSE_TRANSLATIONS[islandId]?.[lang]?.shortName ?? getShortCourseName(islandId);
}

export function getLocalizedCourseInfo(
  island: IslandModule,
  lang: AppLanguage
): LocalizedCourseEntry {
  if (lang === 'fr') {
    const fallbackObjectives = island.keyTakeaways.slice(0, 3).map((k) => `${k.term} : ${k.detail}`);
    return {
      shortName: getShortCourseName(island.id),
      title: island.title,
      category: island.category,
      summary: island.summary,
      objectives: [
        fallbackObjectives[0] ?? island.notions[0] ?? island.subtitle,
        fallbackObjectives[1] ?? island.notions[1] ?? island.badgeDescription,
        fallbackObjectives[2] ?? island.notions[2] ?? island.gameTitle,
      ],
    };
  }
  const translated = ALL_COURSE_TRANSLATIONS[island.id]?.[lang];
  if (translated) return translated;
  return {
    shortName: getShortCourseName(island.id),
    title: island.title,
    category: island.category,
    summary: island.summary,
    objectives: [
      island.notions[0] ?? island.subtitle,
      island.notions[1] ?? island.badgeDescription,
      island.notions[2] ?? island.gameTitle,
    ],
  };
}

export function getLocalizedTrackInfo(
  track: CareerTrack,
  lang: AppLanguage
): LocalizedTrackEntry {
  if (lang === 'fr') {
    return {
      label: track.label,
      certificateTitle: track.certificateTitle,
      description: track.description,
    };
  }
  return (
    TRACK_TRANSLATIONS[track.id]?.[lang] ?? {
      label: track.label,
      certificateTitle: track.certificateTitle,
      description: track.description,
    }
  );
}

export function getLocalizedPhaseInfo(
  phase: AnalystLearningPhase,
  lang: AppLanguage
): LocalizedPhaseEntry {
  if (lang === 'fr') {
    return {
      title: phase.title,
      subtitle: phase.subtitle,
      analystGoal: phase.analystGoal,
    };
  }
  return (
    PHASE_TRANSLATIONS[phase.phaseNumber]?.[lang] ?? {
      title: phase.title,
      subtitle: phase.subtitle,
      analystGoal: phase.analystGoal,
    }
  );
}

export function getAllSearchableNamesForCourse(islandId: number): string[] {
  const entry = ALL_COURSE_TRANSLATIONS[islandId];
  if (!entry) return [];
  return Object.values(entry).flatMap((v) => [v.shortName, v.title, v.category, v.summary]);
}

export function getCourseDictionaryValues(lang: AppLanguage): string[] {
  if (lang === 'fr') return [];
  const values: string[] = [];
  for (const byLang of Object.values(ALL_COURSE_TRANSLATIONS)) {
    const entry = byLang[lang];
    if (entry) {
      values.push(entry.shortName, entry.title, entry.category, entry.summary, ...entry.objectives);
    }
  }
  for (const byLang of Object.values(TRACK_TRANSLATIONS)) {
    const entry = byLang[lang];
    if (entry) {
      values.push(entry.label, entry.certificateTitle, entry.description);
    }
  }
  for (const byLang of Object.values(PHASE_TRANSLATIONS)) {
    const entry = byLang[lang];
    if (entry) {
      values.push(entry.title, entry.subtitle, entry.analystGoal);
    }
  }
  return values;
}
