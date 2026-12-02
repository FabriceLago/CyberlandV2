import { LocalizedCourseEntry, NonFrLang } from './courseTranslationsPart1';

export const COURSE_TRANSLATIONS_PART_2: Record<
  number,
  Record<NonFrLang, LocalizedCourseEntry>
> = {
  23: {
    en: {
      shortName: 'SPF, DKIM & DMARC',
      title: '23. Email Security (SPF, DKIM, DMARC) & Header Forensics',
      category: 'SOC & Messaging',
      summary:
        'Stop domain spoofing and BEC attacks by deploying SPF, DKIM cryptographic signing, DMARC p=reject, and inspecting SMTP headers.',
      objectives: [
        'Write strict SPF records while respecting the 10-DNS-lookup limit',
        'Verify DKIM signatures and DMARC alignment (SPF/DKIM) toward p=reject',
        'Audit raw email Received and Authentication-Results headers to spot spoofing',
      ],
    },
    es: {
      shortName: 'SPF, DKIM y DMARC',
      title: '23. Seguridad de Correo (SPF, DKIM, DMARC) y Cabeceras',
      category: 'SOC y Mensajería',
      summary:
        'Detén la suplantación de dominios y el fraude BEC configurando SPF, firma DKIM, DMARC p=reject y analizando cabeceras SMTP.',
      objectives: [
        'Redactar registros SPF estrictos respetando el límite de 10 consultas DNS',
        'Validar firmas DKIM y alineación DMARC hasta la política p=reject',
        'Auditar cabeceras Received y Authentication-Results para detectar fraudes',
      ],
    },
    de: {
      shortName: 'SPF, DKIM & DMARC',
      title: '23. E-Mail-Sicherheit (SPF, DKIM, DMARC) & Header-Analyse',
      category: 'SOC & Messaging',
      summary:
        'Stoppe Domain-Spoofing und CEO-Fraud durch SPF, DKIM-Signaturen, DMARC p=reject und forensische SMTP-Header-Analyse.',
      objectives: [
        'Saubere SPF-Einträge innerhalb des 10-DNS-Lookup-Limits erstellen',
        'DKIM-Signaturen und DMARC-Alignment bis zur Richtlinie p=reject umsetzen',
        'Received- und Authentication-Results-Header auf Fälschungen prüfen',
      ],
    },
    ar: {
      shortName: 'SPF وDKIM وDMARC',
      title: '23. أمن البريد الإلكتروني (SPF وDKIM وDMARC) وتحليل الترويسات',
      category: 'SOC والبريد',
      summary:
        'أوقف انتحال النطاقات واحتيال البريد عبر إعداد SPF وتوقيع DKIM وسياسة DMARC p=reject وفحص ترويسات SMTP.',
      objectives: [
        'كتابة سجلات SPF دقيقة مع احترام حد 10 استعلامات DNS',
        'التحقق من توقيعات DKIM ومحاذاة DMARC وصولاً إلى p=reject',
        'تحليل ترويسات Received وAuthentication-Results لكشف الانتحال',
      ],
    },
  },
  24: {
    en: {
      shortName: 'Sigma, YARA & Hunting',
      title: '24. Threat Hunting, Sigma Rules & YARA Signatures',
      category: 'SOC & Threat Hunting',
      summary:
        'Move from reactive alert triage to proactive Threat Hunting: author portable Sigma SIEM rules and YARA malware signatures.',
      objectives: [
        'Build hypothesis-driven Threat Hunts using MITRE ATT&CK TTPs',
        'Author portable Sigma YAML detection rules convertible to Sentinel/Splunk/Elastic',
        'Write precision YARA signatures to classify malicious binaries and scripts',
      ],
    },
    es: {
      shortName: 'Sigma, YARA y Hunting',
      title: '24. Threat Hunting, Reglas Sigma y Firmas YARA',
      category: 'SOC y Threat Hunting',
      summary:
        'Pasa del análisis reactivo al Threat Hunting proactivo: diseña reglas Sigma portables para SIEM y firmas YARA contra malware.',
      objectives: [
        'Plantear hipótesis de caza de amenazas basadas en TTPs de MITRE ATT&CK',
        'Crear reglas Sigma en YAML portables a Sentinel, Splunk y Elastic',
        'Escribir reglas YARA precisas para clasificar binarios y scripts maliciosos',
      ],
    },
    de: {
      shortName: 'Sigma, YARA & Hunting',
      title: '24. Threat Hunting, Sigma-Regeln & YARA-Signaturen',
      category: 'SOC & Threat Hunting',
      summary:
        'Wechsle von reaktiver Triage zu proaktivem Threat Hunting: schreibe portable Sigma-SIEM-Regeln und YARA-Malware-Signaturen.',
      objectives: [
        'Hypothesengetriebenes Threat Hunting mit MITRE-ATT&CK-TTPs durchführen',
        'Portable Sigma-YAML-Regeln für Sentinel, Splunk und Elastic erstellen',
        'Präzise YARA-Signaturen zur Erkennung von Malware und Skripten schreiben',
      ],
    },
    ar: {
      shortName: 'Sigma وYARA والصيد',
      title: '24. صيد التهديدات وقواعد Sigma وتوقيعات YARA',
      category: 'SOC وصيد التهديدات',
      summary:
        'انتقل من الاستجابة السلبية إلى صيد التهديدات الاستباقي عبر كتابة قواعد Sigma المحمولة وتوقيعات YARA للبرمجيات الخبيثة.',
      objectives: [
        'بناء فرضيات صيد تهديدات بالاعتماد على تكتيكات MITRE ATT&CK',
        'كتابة قواعد Sigma بصيغة YAML قابلة للتحويل إلى Sentinel وSplunk وElastic',
        'تأليف قواعد YARA دقيقة لتصنيف الملفات والنصوص الخبيثة',
      ],
    },
  },
  25: {
    en: {
      shortName: 'Forensics & DFIR',
      title: '25. Digital Forensics & Incident Response (DFIR)',
      category: 'SOC & DFIR',
      summary:
        'Preserve volatile RAM/disk evidence following RFC 3227 order of volatility, maintain chain of custody, and reconstruct attack timelines.',
      objectives: [
        'Collect evidence strictly in RFC 3227 order of volatility with SHA-256 hashes',
        'Analyze memory dumps, Windows Event Logs, and persistence mechanisms',
        'Build an accurate Super-Timeline and execute clean containment without tipping off attackers',
      ],
    },
    es: {
      shortName: 'Forense y DFIR',
      title: '25. Informática Forense y Respuesta a Incidentes (DFIR)',
      category: 'SOC y DFIR',
      summary:
        'Preserva evidencias volátiles siguiendo el orden RFC 3227, mantén la cadena de custodia y reconstruye la línea temporal del ataque.',
      objectives: [
        'Recolectar evidencias según el orden de volatilidad RFC 3227 con hashes SHA-256',
        'Analizar volcados de memoria, registros de Windows y mecanismos de persistencia',
        'Reconstruir la línea temporal del incidente y contener sin alertar al atacante',
      ],
    },
    de: {
      shortName: 'Forensik & DFIR',
      title: '25. Digitale Forensik & Incident Response (DFIR)',
      category: 'SOC & DFIR',
      summary:
        'Sichere flüchtige Beweise nach RFC 3227, wahre die Beweiskette und rekonstruiere präzise Angriffs-Timelines.',
      objectives: [
        'Beweismittel nach RFC-3227-Volatilitätsreihenfolge mit SHA-256 sichern',
        'Speicherabbilder, Windows-Event-Logs und Persistenzmechanismen analysieren',
        'Angriffszeitlinien rekonstruieren und Vorfälle sauber eindämmen',
      ],
    },
    ar: {
      shortName: 'التحقيق الجنائي DFIR',
      title: '25. التحقيق الجنائي الرقمي والاستجابة للحوادث (DFIR)',
      category: 'SOC وDFIR',
      summary:
        'احفظ الأدلة المتطايرة وفق معيار RFC 3227 وحافظ على سلسلة الحيازة وأعد بناء الجدول الزمني للهجوم بدقة.',
      objectives: [
        'جمع الأدلة حسب ترتيب التطاير RFC 3227 مع توثيق البصمة SHA-256',
        'تحليل تفريغ الذاكرة وسجلات الأحداث وآليات الاستمرارية الخبيثة',
        'بناء خط زمني دقيق للهجوم وتنفيذ الاحتواء دون إتلاف الأدلة',
      ],
    },
  },
  26: {
    en: {
      shortName: 'Terraform & Ansible',
      title: '26. Infrastructure as Code (Terraform & Ansible)',
      category: 'Cloud & DevSecOps',
      summary:
        'Eliminate manual drift: declare reproducible Cloud infrastructure in Terraform HCL and automate OS hardening with Ansible.',
      objectives: [
        'Manage Terraform state safely (remote locked state, plan/apply workflow)',
        'Automate idempotent Linux/Windows configuration using Ansible playbooks',
        'Scan IaC templates for security misconfigurations before deployment (Checkov/tfsec)',
      ],
    },
    es: {
      shortName: 'Terraform y Ansible',
      title: '26. Infraestructura como Código (Terraform y Ansible)',
      category: 'Cloud y DevSecOps',
      summary:
        'Elimina errores manuales: define infraestructura Cloud reproducible con Terraform HCL y automatiza el hardening con Ansible.',
      objectives: [
        'Gestionar el estado remoto de Terraform con bloqueo y revisión de plan',
        'Automatizar configuraciones idempotentes mediante playbooks de Ansible',
        'Auditar plantillas IaC antes del despliegue para evitar errores de seguridad',
      ],
    },
    de: {
      shortName: 'Terraform & Ansible',
      title: '26. Infrastructure as Code (Terraform & Ansible)',
      category: 'Cloud & DevSecOps',
      summary:
        'Vermeide Konfigurationsdrift: beschreibe Cloud-Infrastruktur deklarativ in Terraform HCL und härte Server automatisiert mit Ansible.',
      objectives: [
        'Terraform Remote State mit Locking und Plan/Apply-Prüfung sicher verwalten',
        'Idempotente Server-Härtung mit Ansible-Playbooks automatisieren',
        'IaC-Vorlagen vor dem Rollout automatisiert auf Sicherheitsfehler prüfen',
      ],
    },
    ar: {
      shortName: 'Terraform وAnsible',
      title: '26. البنية التحتية ككود (Terraform وAnsible)',
      category: 'السحابة وDevSecOps',
      summary:
        'تخلّص من الأخطاء اليدوية عبر تعريف البنية السحابية باستخدام Terraform HCL وأتمتة تشديد الخوادم عبر Ansible.',
      objectives: [
        'إدارة ملف حالة Terraform عن بُعد مع القفل ومراجعة خطط التغيير',
        'أتمتة إعداد وتشديد الخوادم بطريقة قابلة للتكرار باستخدام Ansible',
        'فحص قوالب IaC أمنياً قبل النشر لمنع الأخطاء التكوينية',
      ],
    },
  },
  27: {
    en: {
      shortName: 'Cloud IAM & Secrets',
      title: '27. Cloud IAM, Least Privilege & Secrets Management',
      category: 'Cloud & Security',
      summary:
        'Identity is the new Cloud perimeter: replace wildcard IAM policies, eliminate hardcoded keys, and rotate secrets via Vault/KMS.',
      objectives: [
        'Audit overly permissive IAM policies (*:*) and apply strict least privilege',
        'Use short-lived Workload Identity / OIDC federation instead of static API keys',
        'Centralize secret encryption, auditing, and automatic rotation with KMS/Vault',
      ],
    },
    es: {
      shortName: 'IAM Cloud y Secretos',
      title: '27. IAM en la Nube, Mínimo Privilegio y Gestión de Secretos',
      category: 'Cloud y Seguridad',
      summary:
        'La identidad es el nuevo perímetro Cloud: elimina permisos comodín, claves estáticas y gestiona secretos con KMS y Vault.',
      objectives: [
        'Auditar políticas IAM permisivas (*:*) y aplicar mínimo privilegio',
        'Sustituir claves estáticas por federación OIDC y credenciales efímeras',
        'Centralizar el cifrado, auditoría y rotación automática de secretos',
      ],
    },
    de: {
      shortName: 'Cloud-IAM & Secrets',
      title: '27. Cloud-IAM, Least Privilege & Secrets Management',
      category: 'Cloud & Sicherheit',
      summary:
        'Identität ist der neue Cloud-Perimeter: ersetze Wildcard-IAM-Rechte, entferne statische Schlüssel und rotiere Secrets über KMS/Vault.',
      objectives: [
        'Überprivilegierte IAM-Policies (*:*) prüfen und auf Least Privilege reduzieren',
        'Kurzlebige OIDC/Workload-Identitäten statt statischer API-Keys nutzen',
        'Verschlüsselung, Audit und automatische Rotation in KMS/Vault zentralisieren',
      ],
    },
    ar: {
      shortName: 'IAM السحابي والأسرار',
      title: '27. إدارة الهوية السحابية IAM والأسرار',
      category: 'السحابة والأمن',
      summary:
        'أصبحت الهوية هي المحيط الأمني الجديد في السحابة: أزل صلاحيات Wildcard الخطرة وأدر الأسرار والمفاتيح عبر KMS وVault.',
      objectives: [
        'تدقيق سياسات IAM المفرطة (*:*) وتطبيق مبدأ أقل صلاحية',
        'استبدال المفاتيح الثابتة بهويات قصيرة الأجل وربط OIDC',
        'مركزة تشفير الأسرار ومراقبتها وتدويرها تلقائياً عبر Vault/KMS',
      ],
    },
  },
  28: {
    en: {
      shortName: 'OSPF, BGP & SD-WAN',
      title: '28. Enterprise Routing (OSPF, BGP, RPKI) & SD-WAN',
      category: 'Advanced Networking',
      summary:
        'Master core enterprise and Internet routing: OSPF areas and convergence, BGP peering with RPKI anti-hijacking, and SD-WAN overlays.',
      objectives: [
        'Configure OSPF multi-area routing and diagnose neighbor adjacency issues',
        'Control BGP route announcements (AS-Path, Local-Pref) and enforce RPKI ROAs',
        'Optimize multi-site connectivity with encrypted SD-WAN application steering',
      ],
    },
    es: {
      shortName: 'OSPF, BGP y SD-WAN',
      title: '28. Enrutamiento Avanzado (OSPF, BGP, RPKI) y SD-WAN',
      category: 'Redes avanzadas',
      summary:
        'Domina el núcleo de Internet y redes multisede: convergencia OSPF, sesiones BGP protegidas con RPKI y overlays SD-WAN.',
      objectives: [
        'Configurar áreas OSPF y diagnosticar adyacencias entre routers',
        'Controlar anuncios BGP (AS-Path, Local-Pref) y validar orígenes RPKI',
        'Optimizar enlaces entre sedes con SD-WAN cifrado e inteligente',
      ],
    },
    de: {
      shortName: 'OSPF, BGP & SD-WAN',
      title: '28. Erweitertes Routing (OSPF, BGP, RPKI) & SD-WAN',
      category: 'Erweiterte Netze',
      summary:
        'Beherrsche Unternehmens- und Internet-Routing: OSPF-Konvergenz, BGP-Peering mit RPKI gegen Route-Hijacking und SD-WAN.',
      objectives: [
        'OSPF-Bereiche konfigurieren und Nachbarschaftsprobleme analysieren',
        'BGP-Routen filtern (AS-Path, Local-Pref) und per RPKI absichern',
        'Standortvernetzung mit verschlüsseltem SD-WAN-Routing optimieren',
      ],
    },
    ar: {
      shortName: 'OSPF وBGP وSD-WAN',
      title: '28. التوجيه المتقدم (OSPF وBGP وRPKI) وSD-WAN',
      category: 'الشبكات المتقدمة',
      summary:
        'أتقن قلب الإنترنت والشبكات متعددة الفروع: تقارب OSPF وتصفية إعلانات BGP مع حماية RPKI وشبكات SD-WAN.',
      objectives: [
        'إعداد مناطق OSPF وتشخيص أعطال الجوار بين الموجهات',
        'التحكم في إعلانات BGP وحمايتها من الاختطاف عبر RPKI',
        'تحسين ربط الفروع عبر أنفاق SD-WAN المشفرة والتوجيه الذكي',
      ],
    },
  },
  29: {
    en: {
      shortName: 'Linux Administration',
      title: '29. Linux System Administration (Permissions, Systemd & LVM)',
      category: 'Linux Systems',
      summary:
        'Master day-to-day Linux production administration: sudo governance, POSIX/ACL permissions, systemd services, journalctl, and LVM storage.',
      objectives: [
        'Manage users, groups, sudoers policies, and chmod/chown/ACL permissions',
        'Control daemons with systemd units and investigate logs via journalctl',
        'Expand live disks safely with LVM (PV/VG/LV) and schedule cron/systemd timers',
      ],
    },
    es: {
      shortName: 'Administración Linux',
      title: '29. Administración de Sistemas Linux (Permisos, Systemd y LVM)',
      category: 'Sistemas Linux',
      summary:
        'Domina la administración diaria de servidores Linux: cuentas sudo, permisos POSIX/ACL, servicios systemd, journalctl y discos LVM.',
      objectives: [
        'Gestionar usuarios, grupos, sudoers y permisos chmod/chown/ACL',
        'Administrar servicios con systemd y analizar registros con journalctl',
        'Ampliar volúmenes en caliente con LVM y automatizar tareas programadas',
      ],
    },
    de: {
      shortName: 'Linux-Administration',
      title: '29. Linux-Systemadministration (Rechte, Systemd & LVM)',
      category: 'Linux-Systeme',
      summary:
        'Beherrsche den produktiven Linux-Betrieb: Sudo-Regeln, POSIX/ACL-Berechtigungen, systemd-Dienste, journalctl und LVM-Speicher.',
      objectives: [
        'Benutzer, Gruppen, sudoers sowie chmod/chown/ACL-Rechte sauber verwalten',
        'Dienste über systemd steuern und Protokolle mit journalctl auswerten',
        'Speicher flexibel mit LVM erweitern und Aufgaben automatisieren',
      ],
    },
    ar: {
      shortName: 'إدارة أنظمة لينكس',
      title: '29. إدارة أنظمة لينكس (الصلاحيات وSystemd وLVM)',
      category: 'أنظمة لينكس',
      summary:
        'أتقن الإدارة اليومية لخوادم لينكس في الإنتاج: صلاحيات sudo وPOSIX/ACL وخدمات systemd وسجلات journalctl وتخزين LVM.',
      objectives: [
        'إدارة المستخدمين والمجموعات وسياسات sudo وأذونات الملفات ACL',
        'التحكم في الخدمات عبر systemd وتحليل السجلات باستخدام journalctl',
        'توسيع الأقراص الحية بأمان باستخدام LVM وجدولة المهام',
      ],
    },
  },
  30: {
    en: {
      shortName: 'Windows Server',
      title: '30. Windows Server (DNS, DHCP, SMB, IIS & PowerShell)',
      category: 'Windows Systems',
      summary:
        'Deploy and manage enterprise Windows Server roles using PowerShell: networking, DNS/DHCP scopes, hardened SMB shares, and IIS.',
      objectives: [
        'Automate Windows Server network and role administration via PowerShell',
        'Configure DNS zones, DHCP failover scopes, and NTFS/SMB least-privilege shares',
        'Harden IIS, SMBv3 signing, and Windows Defender Firewall profiles',
      ],
    },
    es: {
      shortName: 'Windows Server',
      title: '30. Windows Server (DNS, DHCP, SMB, IIS y PowerShell)',
      category: 'Sistemas Windows',
      summary:
        'Despliega y administra roles empresariales de Windows Server con PowerShell: red, DNS, DHCP, recursos SMB seguros e IIS.',
      objectives: [
        'Automatizar la configuración de red y roles mediante PowerShell',
        'Configurar zonas DNS, ámbitos DHCP y permisos NTFS/SMB seguros',
        'Endurecer IIS, firma SMBv3 y perfiles del firewall de Windows',
      ],
    },
    de: {
      shortName: 'Windows Server',
      title: '30. Windows Server (DNS, DHCP, SMB, IIS & PowerShell)',
      category: 'Windows-Systeme',
      summary:
        'Betreibe Windows-Server-Rollen wie im Unternehmen per PowerShell: DNS, DHCP, gehärtete SMB-Freigaben und IIS.',
      objectives: [
        'Netzwerk und Serverrollen per PowerShell effizient automatisieren',
        'DNS-Zonen, DHCP-Bereiche sowie sichere NTFS/SMB-Freigaben einrichten',
        'IIS, SMBv3-Signierung und Windows-Firewall-Profile härten',
      ],
    },
    ar: {
      shortName: 'Windows Server',
      title: '30. خادم Windows Server (DNS وDHCP وSMB وIIS وPowerShell)',
      category: 'أنظمة Windows',
      summary:
        'انشر وأدر أدوار Windows Server المؤسسية عبر PowerShell: الشبكة وDNS وDHCP ومشاركات SMB المؤمّنة وخادم IIS.',
      objectives: [
        'أتمتة إعدادات الشبكة وأدوار الخادم باستخدام PowerShell',
        'إعداد مناطق DNS ونطاقات DHCP وصلاحيات NTFS/SMB الآمنة',
        'تشديد خادم IIS وتوقيع SMBv3 وملفات جدار حماية Windows',
      ],
    },
  },
  31: {
    en: {
      shortName: 'Full Active Directory',
      title: '31. Complete Active Directory (AD DS, AGDLP, GPO & LAPS)',
      category: 'Identity & AD',
      summary:
        'Build and secure an enterprise AD DS forest from promotion to production: OU design, AGDLP group nesting, hardened GPOs, and Windows LAPS.',
      objectives: [
        'Promote an AD DS Domain Controller and design a clean Tiered OU hierarchy',
        'Implement AGDLP role-based group nesting for maintainable permissions',
        'Deploy Windows LAPS and security baseline GPOs to stop lateral movement',
      ],
    },
    es: {
      shortName: 'Active Directory Completo',
      title: '31. Active Directory Completo (AD DS, AGDLP, GPO y LAPS)',
      category: 'Identidad y AD',
      summary:
        'Despliega y asegura un bosque AD DS completo: promoción de controladores, estructura OU/AGDLP, GPO de seguridad y Windows LAPS.',
      objectives: [
        'Promover un controlador de dominio AD DS y diseñar una jerarquía de OU limpia',
        'Aplicar el modelo AGDLP para gestionar permisos por roles',
        'Desplegar Windows LAPS y GPO de endurecimiento contra movimiento lateral',
      ],
    },
    de: {
      shortName: 'Active Directory Praxis',
      title: '31. Active Directory Komplett (AD DS, AGDLP, GPO & LAPS)',
      category: 'Identität & AD',
      summary:
        'Baue eine gehärtete AD-DS-Gesamtstruktur auf: DC-Promotion, OU/AGDLP-Konzept, Sicherheits-GPOs und Windows LAPS.',
      objectives: [
        'AD-DS-Domänencontroller bereitstellen und eine saubere OU-Struktur planen',
        'Berechtigungen wartbar nach dem AGDLP-Prinzip modellieren',
        'Windows LAPS und Sicherheits-GPOs gegen Lateral Movement ausrollen',
      ],
    },
    ar: {
      shortName: 'Active Directory الكامل',
      title: '31. التطبيق الكامل لـ Active Directory (AD DS وAGDLP وGPO وLAPS)',
      category: 'الهوية وAD',
      summary:
        'ابنِ غابة AD DS مؤسسية كاملة ومؤمّنة: ترقية متحكم النطاق وتصميم OU ونموذج AGDLP وسياسات GPO وWindows LAPS.',
      objectives: [
        'ترقية متحكم نطاق AD DS وتصميم بنية هرمية واضحة للوحدات التنظيمية',
        'تطبيق نموذج AGDLP لإدارة المجموعات والصلاحيات بكفاءة',
        'نشر Windows LAPS وسياسات GPO لمنع الحركة الجانبية للمهاجمين',
      ],
    },
  },
  32: {
    en: {
      shortName: 'Microsoft Sentinel',
      title: '32. Microsoft Sentinel (Cloud SIEM/SOAR, KQL & Playbooks)',
      category: 'Cloud SIEM & SOC',
      summary:
        'Operate Microsoft Sentinel end-to-end: ingest Entra ID, Defender, and Syslog/CEF connectors, author KQL analytics rules, and automate SOAR playbooks.',
      objectives: [
        'Connect multi-cloud & on-prem log sources cleanly into Sentinel',
        'Write KQL detection rules for brute-force, impossible travel, and token abuse',
        'Automate alert enrichment and user containment via Logic Apps SOAR playbooks',
      ],
    },
    es: {
      shortName: 'Microsoft Sentinel',
      title: '32. Microsoft Sentinel (SIEM/SOAR Cloud, KQL y Playbooks)',
      category: 'SOC y SIEM Cloud',
      summary:
        'Opera Microsoft Sentinel de principio a fin: conecta Entra ID, Defender y Syslog/CEF, redacta reglas KQL y automatiza playbooks SOAR.',
      objectives: [
        'Integrar conectores de registros Cloud y locales en Sentinel',
        'Escribir reglas analíticas KQL para detectar ataques de identidad y red',
        'Automatizar el enriquecimiento y la contención mediante playbooks SOAR',
      ],
    },
    de: {
      shortName: 'Microsoft Sentinel',
      title: '32. Microsoft Sentinel (Cloud SIEM/SOAR, KQL & Playbooks)',
      category: 'Cloud-SIEM & SOC',
      summary:
        'Betreibe Microsoft Sentinel End-to-End: Entra ID, Defender und Syslog/CEF anbinden, KQL-Regeln schreiben und SOAR-Playbooks automatisieren.',
      objectives: [
        'Datenkonnektoren für Cloud- und On-Prem-Logs in Sentinel anbinden',
        'KQL-Erkennungsregeln für Identitäts- und Netzwerkangriffe verfassen',
        'Reaktion und Anreicherung mit Logic-Apps-SOAR-Playbooks automatisieren',
      ],
    },
    ar: {
      shortName: 'Microsoft Sentinel',
      title: '32. منصة Microsoft Sentinel (SIEM/SOAR وKQL والأتمتة)',
      category: 'SIEM السحابي وSOC',
      summary:
        'أدر منصة Microsoft Sentinel بشكل متكامل: ربط Entra ID وDefender وSyslog، وكتابة قواعد KQL وأتمتة الاستجابة عبر Playbooks.',
      objectives: [
        'ربط مصادر السجلات السحابية والمحلية داخل Microsoft Sentinel',
        'كتابة قواعد كشف بلغة KQL لرصد هجمات الهوية والشبكة',
        'أتمتة إثراء التنبيهات وعزل الحسابات المخترقة عبر SOAR Playbooks',
      ],
    },
  },
  33: {
    en: {
      shortName: 'Suricata IDS/IPS',
      title: '33. Suricata Network IDS/IPS (Signatures, EVE JSON & Inline)',
      category: 'Network Detection',
      summary:
        'Deploy and tune Suricata IDS/IPS: configure suricata.yaml, write custom application-layer SID rules, parse EVE JSON, and switch safely to inline IPS.',
      objectives: [
        'Configure HOME_NET, af-packet, and EVE JSON telemetry in suricata.yaml',
        'Write custom Suricata alert/drop signatures with content, pcre, and flow keywords',
        'Tune noisy signatures before enabling inline IPS drop mode in production',
      ],
    },
    es: {
      shortName: 'Suricata IDS/IPS',
      title: '33. Suricata IDS/IPS de Red (Firmas SID, EVE JSON e Inline)',
      category: 'Detección de Red',
      summary:
        'Despliega y afina Suricata IDS/IPS: configura suricata.yaml, escribe firmas SID de capa aplicativa, analiza EVE JSON y pasa a modo IPS inline.',
      objectives: [
        'Configurar HOME_NET, af-packet y salida EVE JSON en suricata.yaml',
        'Redactar reglas Suricata alert/drop con content, flow y pcre',
        'Reducir falsos positivos antes de activar el bloqueo IPS inline',
      ],
    },
    de: {
      shortName: 'Suricata IDS/IPS',
      title: '33. Suricata Netzwerk-IDS/IPS (Signaturen, EVE JSON & Inline)',
      category: 'Netzwerkerkennung',
      summary:
        'Betreibe Suricata als IDS/IPS: konfiguriere suricata.yaml, schreibe eigene SID-Signaturen, werte EVE JSON aus und nutze den Inline-Modus.',
      objectives: [
        'HOME_NET, af-packet und EVE-JSON-Ausgabe in suricata.yaml einrichten',
        'Eigene Suricata-Regeln (alert/drop) mit content, flow und pcre verfassen',
        'Fehlalarme vor dem produktiven IPS-Inline-Betrieb sauber reduzieren',
      ],
    },
    ar: {
      shortName: 'Suricata IDS/IPS',
      title: '33. نظام Suricata لكشف ومنع التسلل (التوقيعات وEVE JSON)',
      category: 'كشف التسلل الشبكي',
      summary:
        'انشر واضبط نظام Suricata: إعداد suricata.yaml وكتابة توقيعات SID وتحليل سجلات EVE JSON والتشغيل في وضع الحجب Inline.',
      objectives: [
        'تهيئة HOME_NET ومخرجات EVE JSON في ملف suricata.yaml',
        'كتابة قواعد alert وdrop مخصصة باستخدام content وflow وpcre',
        'معايرة القواعد وتقليل الإنذارات الكاذبة قبل تفعيل وضع IPS Inline',
      ],
    },
  },
  34: {
    en: {
      shortName: 'EDR & Sysmon',
      title: '34. EDR, Sysmon & Endpoint Detection (Windows / Linux)',
      category: 'SOC & Endpoint',
      summary:
        'Complete the SOC visibility triad: configure Sysmon telemetry, spot LOLBins abuse (PowerShell, certutil, rundll32), and isolate compromised hosts.',
      objectives: [
        'Interpret critical Sysmon Event IDs (1 Process Create, 3 Network, 7 Image Load, 11 File)',
        'Detect living-off-the-land (LOLBins) and encoded PowerShell execution chains',
        'Execute endpoint isolation, live response triage, and process tree forensics',
      ],
    },
    es: {
      shortName: 'EDR y Sysmon',
      title: '34. EDR, Sysmon y Detección Endpoint (Windows / Linux)',
      category: 'SOC y Endpoint',
      summary:
        'Completa la tríada de visibilidad SOC: configura Sysmon, detecta abusos de LOLBins (PowerShell, certutil) y aísla equipos comprometidos.',
      objectives: [
        'Interpretar eventos clave de Sysmon (ID 1, 3, 7, 11, 22)',
        'Detectar técnicas Living-off-the-Land (LOLBins) y PowerShell ofuscado',
        'Aislar endpoints comprometidos y analizar el árbol de procesos',
      ],
    },
    de: {
      shortName: 'EDR & Sysmon',
      title: '34. EDR, Sysmon & Endpoint-Erkennung (Windows / Linux)',
      category: 'SOC & Endpoint',
      summary:
        'Vervollständige die SOC-Triade: Sysmon konfigurieren, LOLBins-Missbrauch (PowerShell, certutil) erkennen und kompromittierte Hosts isolieren.',
      objectives: [
        'Wichtige Sysmon-Event-IDs (1, 3, 7, 11, 22) sicher auswerten',
        'Living-off-the-Land-Techniken (LOLBins) und obfuskiertes PowerShell erkennen',
        'Endgeräte isolieren und Prozessbäume forensisch untersuchen',
      ],
    },
    ar: {
      shortName: 'EDR وSysmon',
      title: '34. أنظمة EDR وSysmon وكشف تهديدات الأجهزة الطرفية',
      category: 'SOC والأجهزة الطرفية',
      summary:
        'أكمل مثلث الرؤية في SOC: تهيئة Sysmon وكشف إساءة استخدام LOLBins مثل PowerShell وcertutil وعزل الأجهزة المخترقة.',
      objectives: [
        'تحليل معرفات أحداث Sysmon الأساسية (1 و3 و7 و11 و22)',
        'رصد تقنيات LOLBins وأوامر PowerShell المشفرة والمشبوهة',
        'تنفيذ عزل الجهاز المصاب وتحليل شجرة العمليات الجارية',
      ],
    },
  },
  35: {
    en: {
      shortName: 'Entra ID & M365',
      title: '35. Microsoft Entra ID (Azure AD) & M365 Security',
      category: 'Cloud Identity',
      summary:
        'Harden Microsoft Entra ID and Microsoft 365 with Conditional Access, phishing-resistant FIDO2 auth, PIM just-in-time admin, and OAuth consent governance.',
      objectives: [
        'Design Conditional Access policies blocking legacy auth and risky sign-ins',
        'Protect privileged roles with Privileged Identity Management (PIM) and FIDO2',
        'Detect illicit OAuth app consent grants and AitM session-cookie theft',
      ],
    },
    es: {
      shortName: 'Entra ID y M365',
      title: '35. Microsoft Entra ID (Azure AD) y Seguridad M365',
      category: 'Identidad Cloud',
      summary:
        'Protege Microsoft Entra ID y M365 con Acceso Condicional, MFA resistente al phishing, PIM just-in-time y control de aplicaciones OAuth.',
      objectives: [
        'Diseñar políticas de Acceso Condicional bloqueando autenticación heredada',
        'Proteger roles privilegiados con PIM y llaves FIDO2',
        'Detectar permisos OAuth maliciosos y robo de cookies de sesión (AitM)',
      ],
    },
    de: {
      shortName: 'Entra ID & M365',
      title: '35. Microsoft Entra ID (Azure AD) & M365-Sicherheit',
      category: 'Cloud-Identität',
      summary:
        'Härte Microsoft Entra ID und M365 mit Conditional Access, FIDO2-Authentifizierung, PIM Just-in-Time-Rechten und OAuth-Governance.',
      objectives: [
        'Conditional-Access-Richtlinien gegen Legacy-Auth und riskante Logins entwerfen',
        'Admin-Rollen mit PIM und Phishing-resistenter FIDO2-MFA absichern',
        'Missbräuchliche OAuth-App-Freigaben und Session-Hijacking (AitM) erkennen',
      ],
    },
    ar: {
      shortName: 'Entra ID وM365',
      title: '35. أمن Microsoft Entra ID وMicrosoft 365',
      category: 'الهوية السحابية',
      summary:
        'حصّن دليل Entra ID وبيئة M365 باستخدام الوصول الشرطي ومصادقة FIDO2 ونظام PIM وحوكمة أذونات تطبيقات OAuth.',
      objectives: [
        'تصميم سياسات الوصول الشرطي لحظر المصادقة القديمة وتسجيلات الدخول الخطرة',
        'حماية الحسابات المميزة عبر PIM ومفاتيح FIDO2 المقاومة للتصيد',
        'كشف أذونات تطبيقات OAuth الخبيثة وسرقة جلسات الدخول (AitM)',
      ],
    },
  },
  36: {
    en: {
      shortName: 'Web Pentest & OWASP',
      title: '36. Web Pentesting & OWASP Top 10 (XSS, SQLi, SSRF, CSRF)',
      category: 'Offensive Security',
      summary:
        'Adopt a structured web pentesting workflow: map endpoints, intercept HTTP requests, verify OWASP Top 10 vulnerabilities, and write durable patches.',
      objectives: [
        'Identify and fix Broken Access Control (IDOR), SQL Injection, and XSS',
        'Prevent SSRF against internal metadata services and CSRF on state-changing routes',
        'Translate pentest findings into parameterized queries, CSP, and server-side checks',
      ],
    },
    es: {
      shortName: 'Pentest Web y OWASP',
      title: '36. Pentest Web y OWASP Top 10 (XSS, SQLi, SSRF, CSRF)',
      category: 'Seguridad Ofensiva',
      summary:
        'Aplica una metodología profesional de pentest web: mapea endpoints, intercepta HTTP, detecta fallos OWASP Top 10 y aplica parches sólidos.',
      objectives: [
        'Identificar y corregir IDOR/Control de Acceso, inyección SQL y XSS',
        'Prevenir SSRF hacia metadatos internos y CSRF en acciones críticas',
        'Remediar con consultas parametrizadas, CSP y validaciones en servidor',
      ],
    },
    de: {
      shortName: 'Web-Pentest & OWASP',
      title: '36. Web-Pentesting & OWASP Top 10 (XSS, SQLi, SSRF, CSRF)',
      category: 'Offensive Sicherheit',
      summary:
        'Wende eine strukturierte Web-Pentest-Methodik an: Endpunkte kartieren, HTTP analysieren, OWASP-Top-10-Lücken prüfen und nachhaltig beheben.',
      objectives: [
        'Broken Access Control (IDOR), SQL-Injection und XSS erkennen und schließen',
        'SSRF gegen interne Metadatendienste sowie CSRF zuverlässig abwehren',
        'Funde mit Prepared Statements, CSP und serverseitigen Prüfungen beheben',
      ],
    },
    ar: {
      shortName: 'اختبار اختراق الويب OWASP',
      title: '36. اختبار اختراق الويب وثغرات OWASP Top 10',
      category: 'الأمن الهجومي',
      summary:
        'اتبع منهجية احترافية لاختبار اختراق تطبيقات الويب: فحص المسارات واعتراض طلبات HTTP واكتشاف ثغرات OWASP Top 10 وإصلاحها جذرياً.',
      objectives: [
        'اكتشاف وإصلاح ثغرات التحكم بالوصول IDOR وحقن SQL وXSS',
        'منع هجمات SSRF ضد الخدمات الداخلية وهجمات CSRF على العمليات الحساسة',
        'تطبيق الاستعلامات المعلّمة وسياسات CSP والتحقق الصارم على الخادم',
      ],
    },
  },
  37: {
    en: {
      shortName: 'AI & LLM Security',
      title: '37. AI & LLM Security (OWASP Top 10 for LLM)',
      category: 'AI Security',
      summary:
        'Protect AI apps and enterprise teams against emerging LLM threats: direct & indirect Prompt Injection, RAG data leakage, and unsafe tool invocation.',
      objectives: [
        'Defend against direct and indirect Prompt Injection across untrusted RAG documents',
        'Enforce least-privilege permissions and human approval for agent tool calls',
        'Prevent sensitive PII/secret disclosure and shadow AI data leaks',
      ],
    },
    es: {
      shortName: 'Seguridad IA y LLM',
      title: '37. Seguridad de la IA y LLM (OWASP Top 10 for LLM)',
      category: 'Seguridad IA',
      summary:
        'Protege aplicaciones de IA frente a los nuevos riesgos: Prompt Injection directa e indirecta, fugas de datos RAG y abuso de herramientas.',
      objectives: [
        'Mitigar inyecciones de prompt directas e indirectas en documentos RAG',
        'Aplicar mínimo privilegio y validación en la ejecución de herramientas por agentes',
        'Evitar fugas de datos confidenciales y uso no controlado de Shadow AI',
      ],
    },
    de: {
      shortName: 'KI- & LLM-Sicherheit',
      title: '37. KI- & LLM-Sicherheit (OWASP Top 10 for LLM)',
      category: 'KI-Sicherheit',
      summary:
        'Schütze KI-Anwendungen vor modernen LLM-Risiken: direkte und indirekte Prompt-Injection, RAG-Datenabfluss und unsichere Tool-Aufrufe.',
      objectives: [
        'Direkte und indirekte Prompt-Injection in RAG-Dokumenten abwehren',
        'Least Privilege und Freigaben für KI-Agenten-Tools durchsetzen',
        'Datenabfluss sensibler Informationen und Shadow-AI-Risiken verhindern',
      ],
    },
    ar: {
      shortName: 'أمن الذكاء الاصطناعي LLM',
      title: '37. أمن الذكاء الاصطناعي والنماذج اللغوية (OWASP for LLM)',
      category: 'أمن الذكاء الاصطناعي',
      summary:
        'احمِ تطبيقات الذكاء الاصطناعي والفرق من المخاطر الحديثة: حقن الأوامر Prompt Injection المباشر وغير المباشر وتسرب بيانات RAG.',
      objectives: [
        'الدفاع ضد حقن الأوامر المباشر وغير المباشر في مستندات RAG غير الموثوقة',
        'تطبيق أقل صلاحية وضوابط تحقق عند استدعاء الأدوات بواسطة الوكلاء',
        'منع تسرب البيانات الحساسة ومخاطر استخدام Shadow AI في المؤسسة',
      ],
    },
  },
  38: {
    en: {
      shortName: 'AD Pentest & Purple',
      title: '38. Active Directory Pentesting & Purple Team (BloodHound)',
      category: 'Purple Team & AD',
      summary:
        'Understand real-world AD attack paths (BloodHound, Kerberoasting, AS-REP Roasting, ADCS) and pair every attack with Tiering and SIEM detections.',
      objectives: [
        'Map hidden privilege escalation graphs in Active Directory with BloodHound',
        'Detect and block Kerberoasting, Pass-the-Hash, and Golden Ticket attacks',
        'Implement the Active Directory Tiering Model (Tier 0 / Tier 1 / Tier 2)',
      ],
    },
    es: {
      shortName: 'Pentest AD y Purple',
      title: '38. Pentest Active Directory y Purple Team (BloodHound)',
      category: 'Purple Team y AD',
      summary:
        'Comprende cómo progresa un atacante en Active Directory (BloodHound, Kerberoasting, ADCS) y construye defensas de Tiering y detección SIEM.',
      objectives: [
        'Identificar rutas ocultas de escalada de privilegios con BloodHound',
        'Detectar y bloquear Kerberoasting, Pass-the-Hash y Golden Tickets',
        'Implantar el modelo de separación por niveles (Tier 0 / Tier 1 / Tier 2)',
      ],
    },
    de: {
      shortName: 'AD-Pentest & Purple',
      title: '38. Active-Directory-Pentest & Purple Team (BloodHound)',
      category: 'Purple Team & AD',
      summary:
        'Verstehe reale AD-Angriffspfade (BloodHound, Kerberoasting, ADCS) und kombiniere sie mit AD-Tiering sowie SIEM-Erkennung.',
      objectives: [
        'Versteckte Eskalationspfade im Active Directory mit BloodHound aufdecken',
        'Kerberoasting, Pass-the-Hash und Golden-Ticket-Angriffe erkennen und blockieren',
        'Das Active-Directory-Tiering-Modell (Tier 0 / Tier 1 / Tier 2) umsetzen',
      ],
    },
    ar: {
      shortName: 'اختبار AD وPurple Team',
      title: '38. اختبار اختراق Active Directory وفريق Purple Team',
      category: 'Purple Team وAD',
      summary:
        'افهم مسارات الهجوم داخل Active Directory مثل BloodHound وKerberoasting واربط كل هجوم بنموذج Tiering وقواعد كشف SIEM.',
      objectives: [
        'رسم مسارات تصعيد الصلاحيات المخفية في AD باستخدام BloodHound',
        'رصد وصد هجمات Kerberoasting وPass-the-Hash وGolden Ticket',
        'تطبيق نموذج الطبقات الأمنية Tier 0 / Tier 1 / Tier 2 لعزل حسابات الإدارة',
      ],
    },
  },
  39: {
    en: {
      shortName: 'Proxmox & Hypervisors',
      title: '39. Virtualization & Hypervisors (Proxmox VE & KVM)',
      category: 'Systems & Virt.',
      summary:
        'Master enterprise virtualization: Proxmox VE/KVM architecture, VLAN-aware Linux bridges, snapshots, HA clustering, and hypervisor management isolation.',
      objectives: [
        'Configure Proxmox VE VLAN-aware bridges (vmbr0) and isolated management networks',
        'Manage KVM virtual machines, LXC containers, live migration, and ZFS snapshots',
        'Harden hypervisor interfaces against ransomware targeting virtualization hosts',
      ],
    },
    es: {
      shortName: 'Proxmox e Hipervisores',
      title: '39. Virtualización e Hipervisores (Proxmox VE y KVM)',
      category: 'Sistemas y Virt.',
      summary:
        'Domina la capa de virtualización empresarial: Proxmox VE/KVM, puentes VLAN, instantáneas, clústeres HA y aislamiento de gestión.',
      objectives: [
        'Configurar puentes VLAN en Proxmox VE (vmbr0) y red de gestión aislada',
        'Administrar VMs KVM, contenedores LXC, migración en vivo y snapshots ZFS',
        'Proteger los hipervisores contra ataques de ransomware dirigidos',
      ],
    },
    de: {
      shortName: 'Proxmox & Hypervisoren',
      title: '39. Virtualisierung & Hypervisoren (Proxmox VE & KVM)',
      category: 'Systeme & Virt.',
      summary:
        'Beherrsche Unternehmens-Virtualisierung: Proxmox VE/KVM, VLAN-fähige Bridges, Snapshots, HA-Cluster und Management-Isolierung.',
      objectives: [
        'VLAN-fähige Bridges (vmbr0) und isolierte Management-Netze einrichten',
        'KVM-VMs, LXC-Container, Live-Migration und ZFS-Snapshots verwalten',
        'Hypervisoren gezielt gegen Ransomware-Angriffe absichern',
      ],
    },
    ar: {
      shortName: 'Proxmox والمحاكاة الافتراضية',
      title: '39. المحاكاة الافتراضية وHypervisors (Proxmox VE وKVM)',
      category: 'الأنظمة والافتراضية',
      summary:
        'أتقن طبقة الخوادم الافتراضية المؤسسية: بنية Proxmox VE وKVM وجسور VLAN وعناقيد التوافر العالي وعزل شبكة الإدارة.',
      objectives: [
        'إعداد جسور الشبكة الداعمة لـ VLAN في Proxmox VE وعزل شبكة الإدارة',
        'إدارة أجهزة KVM وحاويات LXC والترحيل الحي ولقطات ZFS',
        'تشديد واجهات الـ Hypervisor ضد هجمات الفدية المستهدفة للبنية الافتراضية',
      ],
    },
  },
  40: {
    en: {
      shortName: 'Immutable Backups',
      title: '40. Immutable Backups & Anti-Ransomware Defense (3-2-1-1-0)',
      category: 'Resilience & DR',
      summary:
        'Engineer backups that survive even a Domain-Admin ransomware compromise using the 3-2-1-1-0 rule, S3 Object Lock WORM, and verified restore drills.',
      objectives: [
        'Apply the 3-2-1-1-0 backup rule with offline/immutable air-gapped copies',
        'Configure S3 Object Lock (Compliance mode) and isolated backup credentials',
        'Run automated restore verification drills to guarantee clean recovery (0 errors)',
      ],
    },
    es: {
      shortName: 'Backups Inmutables',
      title: '40. Copias Inmutables y Defensa Anti-Ransomware (3-2-1-1-0)',
      category: 'Resiliencia y DR',
      summary:
        'Diseña copias de seguridad capaces de resistir un ransomware con privilegios de administrador: regla 3-2-1-1-0, Object Lock WORM y pruebas de restauración.',
      objectives: [
        'Aplicar la regla 3-2-1-1-0 con copias inmutables y aisladas de la red',
        'Configurar S3 Object Lock (WORM) y credenciales independientes del dominio AD',
        'Ejecutar pruebas periódicas de restauración para garantizar 0 errores',
      ],
    },
    de: {
      shortName: 'Unveränderliche Backups',
      title: '40. Unveränderliche Backups & Anti-Ransomware (3-2-1-1-0)',
      category: 'Resilienz & DR',
      summary:
        'Entwirf Backup-Strategien, die selbst Ransomware mit Admin-Rechten überstehen: 3-2-1-1-0-Regel, S3 Object Lock WORM und regelmäßige Restore-Tests.',
      objectives: [
        'Die 3-2-1-1-0-Regel mit unveränderlichen und getrennten Kopien umsetzen',
        'S3 Object Lock (WORM) und vom AD getrennte Backup-Zugänge einrichten',
        'Wiederherstellungstests automatisieren, um fehlerfreie Recovery zu sichern',
      ],
    },
    ar: {
      shortName: 'النسخ الاحتياطي غير القابل للتعديل',
      title: '40. النسخ الاحتياطي الثابت والدفاع ضد الفدية (3-2-1-1-0)',
      category: 'المرونة والتعافي',
      summary:
        'صمّم استراتيجية نسخ احتياطي تصمد أمام هجمات الفدية حتى مع اختراق صلاحيات الإدارة باستخدام قاعدة 3-2-1-1-0 وقفل S3 Object Lock.',
      objectives: [
        'تطبيق قاعدة 3-2-1-1-0 مع نسخ ثابتة غير قابلة للتعديل ومعزولة',
        'إعداد قفل S3 Object Lock WORM وفصل حسابات النسخ الاحتياطي عن AD',
        'إجراء تدريبات استعادة دورية لضمان استرجاع سليم دون أخطاء',
      ],
    },
  },
  41: {
    en: {
      shortName: 'Prometheus & Grafana',
      title: '41. Open-Source Observability (Prometheus, Grafana & Loki)',
      category: 'Observability',
      summary:
        'Build a complete Open-Source observability stack: Prometheus metrics scraping & PromQL, Loki log aggregation, Grafana dashboards, and Alertmanager.',
      objectives: [
        'Unify the 3 pillars of observability: Metrics (Prometheus), Logs (Loki), Traces',
        'Write PromQL and LogQL queries to track SLOs, latency, and error budgets',
        'Configure Alertmanager routing and Grafana dashboards for fast root-cause analysis',
      ],
    },
    es: {
      shortName: 'Prometheus y Grafana',
      title: '41. Observabilidad Open-Source (Prometheus, Grafana y Loki)',
      category: 'Observabilidad',
      summary:
        'Despliega una pila de observabilidad completa: métricas Prometheus y PromQL, agregación de logs Loki, paneles Grafana y Alertmanager.',
      objectives: [
        'Combinar métricas (Prometheus), registros (Loki) y trazas en una vista unificada',
        'Escribir consultas PromQL y LogQL para seguir latencia, errores y SLOs',
        'Configurar Alertmanager y paneles Grafana para diagnóstico rápido',
      ],
    },
    de: {
      shortName: 'Prometheus & Grafana',
      title: '41. Open-Source-Observability (Prometheus, Grafana & Loki)',
      category: 'Observability',
      summary:
        'Baue einen vollständigen Observability-Stack auf: Prometheus-Metriken & PromQL, Loki-Logs, Grafana-Dashboards und Alertmanager.',
      objectives: [
        'Metriken (Prometheus), Logs (Loki) und Traces sinnvoll verknüpfen',
        'PromQL- und LogQL-Abfragen für Latenzen, Fehlerraten und SLOs schreiben',
        'Alertmanager und Grafana-Dashboards für schnelle Ursachenanalyse aufsetzen',
      ],
    },
    ar: {
      shortName: 'Prometheus وGrafana',
      title: '41. المراقبة مفتوحة المصدر (Prometheus وGrafana وLoki)',
      category: 'المراقبة والرصد',
      summary:
        'انشر حزمة مراقبة متكاملة: جمع المقاييس عبر Prometheus وPromQL وتجميع السجلات عبر Loki ولوحات Grafana والتنبيهات.',
      objectives: [
        'توحيد ركائز الرصد الثلاث: المقاييس والسجلات والتتبع',
        'كتابة استعلامات PromQL وLogQL لمتابعة الأداء ومعدلات الخطأ وSLOs',
        'إعداد Alertmanager ولوحات Grafana لتسريع تحليل أسباب الأعطال',
      ],
    },
  },
  42: {
    en: {
      shortName: 'NIS 2, ISO & EBIOS',
      title: '42. Cyber Governance, NIS 2, ISO 27001 & EBIOS RM',
      category: 'Governance & GRC',
      summary:
        'Bridge technical security and European governance: NIS 2 reporting deadlines (24h/72h), ISO 27001 ISMS controls, and EBIOS RM risk analysis.',
      objectives: [
        'Master NIS 2 obligations, essential/important entity scope, and 24h/72h incident reporting',
        'Structure an ISO 27001 Information Security Management System (ISMS) and Annex A',
        'Run risk assessments with EBIOS RM to prioritize security investments objectively',
      ],
    },
    es: {
      shortName: 'NIS 2, ISO y EBIOS',
      title: '42. Gobernanza Cyber, NIS 2, ISO 27001 y EBIOS RM',
      category: 'Gobernanza y GRC',
      summary:
        'Conecta técnica y gobernanza europea: obligaciones NIS 2 (notificación 24h/72h), SGSI ISO 27001 y análisis de riesgos EBIOS RM.',
      objectives: [
        'Dominar obligaciones NIS 2 y los plazos de notificación de incidentes (24h/72h)',
        'Estructurar un SGSI ISO 27001 y sus controles del Anexo A',
        'Priorizar medidas de seguridad mediante análisis de riesgos EBIOS RM',
      ],
    },
    de: {
      shortName: 'NIS 2, ISO & EBIOS',
      title: '42. Cyber-Governance, NIS 2, ISO 27001 & EBIOS RM',
      category: 'Governance & GRC',
      summary:
        'Verbinde Technik mit europäischer Governance: NIS-2-Meldefristen (24h/72h), ISO-27001-ISMS und Risikoanalyse nach EBIOS RM.',
      objectives: [
        'NIS-2-Pflichten und Meldefristen (24h Frühwarnung / 72h Meldung) beherrschen',
        'Ein ISO-27001-ISMS samt Annex-A-Maßnahmen strukturiert aufbauen',
        'Risikoanalysen mit EBIOS RM durchführen, um Schutzmaßnahmen zu priorisieren',
      ],
    },
    ar: {
      shortName: 'NIS 2 وISO وEBIOS',
      title: '42. حوكمة الأمن السيبراني (NIS 2 وISO 27001 وEBIOS RM)',
      category: 'الحوكمة وGRC',
      summary:
        'اربط الجانب التقني بالحوكمة والامتثال: متطلبات NIS 2 ومواعيد الإبلاغ (24/72 ساعة) ونظام ISO 27001 وتحليل المخاطر EBIOS RM.',
      objectives: [
        'إتقان التزامات توجيه NIS 2 ومواعيد الإبلاغ عن الحوادث خلال 24 و72 ساعة',
        'بناء نظام إدارة أمن المعلومات ISO 27001 وضوابط الملحق A',
        'إجراء تحليل المخاطر وفق منهجية EBIOS RM لترتيب أولويات الحماية',
      ],
    },
  },
  43: {
    en: {
      shortName: 'OT / SCADA & Purdue',
      title: '43. Industrial Security (OT / SCADA, IoT & Purdue Model)',
      category: 'OT / Industrial',
      summary:
        'Protect industrial networks and PLCs across factories, energy, and hospitals: Safety & Availability first, Purdue IT/OT DMZ, and passive monitoring.',
      objectives: [
        'Understand why OT prioritizes Safety & Availability over classic IT confidentiality',
        'Segment IT and OT cleanly using the Purdue Model (Levels 0–5) and Industrial DMZ',
        'Monitor Modbus/OPC-UA traffic passively without disrupting fragile PLCs',
      ],
    },
    es: {
      shortName: 'OT / SCADA y Purdue',
      title: '43. Seguridad Industrial (OT / SCADA, IoT y Modelo Purdue)',
      category: 'OT / Industrial',
      summary:
        'Protege redes industriales y autómatas PLC: prioridad Seguridad Física y Disponibilidad, DMZ IT/OT según Purdue y supervisión pasiva.',
      objectives: [
        'Comprender la prioridad de Seguridad Física y Disponibilidad en entornos OT',
        'Segmentar IT y OT con el Modelo Purdue (niveles 0 a 5) y DMZ industrial',
        'Supervisar protocolos Modbus/OPC-UA de forma pasiva sin alterar los PLC',
      ],
    },
    de: {
      shortName: 'OT / SCADA & Purdue',
      title: '43. Industrielle Sicherheit (OT / SCADA, IoT & Purdue-Modell)',
      category: 'OT / Industrie',
      summary:
        'Schütze industrielle Netze und SPS-Steuerungen: Safety & Verfügbarkeit vor Vertraulichkeit, Purdue-IT/OT-DMZ und passives Monitoring.',
      objectives: [
        'Verstehen, warum OT Betriebssicherheit und Verfügbarkeit priorisiert',
        'IT und OT nach dem Purdue-Modell (Level 0–5) über eine Industrie-DMZ trennen',
        'Modbus/OPC-UA passiv überwachen, ohne empfindliche SPSen zu stören',
      ],
    },
    ar: {
      shortName: 'OT / SCADA ونموذج Purdue',
      title: '43. الأمن الصناعي (OT / SCADA وإنترنت الأشياء ونموذج Purdue)',
      category: 'الأمن الصناعي OT',
      summary:
        'احمِ الشبكات الصناعية والمتحكمات البرمجية PLC: أولوية السلامة والتوافر، وعزل IT/OT عبر نموذج Purdue والمراقبة السلبية.',
      objectives: [
        'فهم أولوية السلامة التشغيلية والتوافر في البيئات الصناعية OT',
        'فصل شبكات IT عن OT عبر نموذج Purdue (المستويات 0–5) والمنطقة الصناعية DMZ',
        'مراقبة بروتوكولات Modbus وOPC-UA بشكل سلبي دون تعطيل أجهزة PLC',
      ],
    },
  },
};
