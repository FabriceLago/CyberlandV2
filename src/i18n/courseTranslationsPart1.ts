import { AppLanguage } from './types';

export type NonFrLang = Exclude<AppLanguage, 'fr'>;

export interface LocalizedCourseEntry {
  shortName: string;
  title: string;
  category: string;
  summary: string;
  objectives: [string, string, string];
}

export const COURSE_TRANSLATIONS_PART_1: Record<
  number,
  Record<NonFrLang, LocalizedCourseEntry>
> = {
  1: {
    en: {
      shortName: 'Signals & Packets',
      title: '01. Signals, Binary & Packets',
      category: 'Fundamentals',
      summary:
        'Understand how binary bits travel across copper, fiber optics, and Wi-Fi as structured network packets.',
      objectives: [
        'Distinguish analog signals, binary bits, and packet encapsulation',
        'Compare Ethernet copper, fiber optics, and Wi-Fi radio propagation',
        'Trace how a message is split into packets and reassembled at arrival',
      ],
    },
    es: {
      shortName: 'Señales y Paquetes',
      title: '01. Señales, Binario y Paquetes',
      category: 'Fundamentos',
      summary:
        'Comprende cómo viajan los bits binarios por cobre, fibra óptica y Wi-Fi en forma de paquetes de red.',
      objectives: [
        'Diferenciar señales físicas, bits binarios y encapsulación de paquetes',
        'Comparar cable Ethernet, fibra óptica y ondas Wi-Fi',
        'Seguir cómo se divide y reensambla un mensaje en la red',
      ],
    },
    de: {
      shortName: 'Signale & Pakete',
      title: '01. Signale, Binärdaten & Pakete',
      category: 'Grundlagen',
      summary:
        'Verstehe, wie Binärbits über Kupfer, Glasfaser und WLAN als strukturierte Netzwerkpakete übertragen werden.',
      objectives: [
        'Physikalische Signale, Bits und Paket-Kapselung unterscheiden',
        'Ethernet-Kupfer, Glasfaser und WLAN vergleichen',
        'Verfolgen, wie Nachrichten in Pakete zerlegt und zusammengesetzt werden',
      ],
    },
    ar: {
      shortName: 'الإشارات والحزم',
      title: '01. الإشارات والبيانات الثنائية والحزم',
      category: 'الأساسيات',
      summary:
        'افهم كيف تنتقل البتات الثنائية عبر الكابلات النحاسية والألياف الضوئية والواي فاي في شكل حزم شبكية.',
      objectives: [
        'التمييز بين الإشارات الفيزيائية والبتات وتغليف الحزم',
        'المقارنة بين كابلات Ethernet والألياف الضوئية وشبكات Wi-Fi',
        'تتبع كيفية تقسيم الرسائل إلى حزم وإعادة تجميعها عند الوصول',
      ],
    },
  },
  2: {
    en: {
      shortName: 'IP, MAC & DNS',
      title: '02. Addressing: IP, MAC & DNS',
      category: 'Addressing',
      summary:
        'Master IPv4 addressing, physical MAC addresses, ARP resolution, and how DNS turns domain names into IPs.',
      objectives: [
        'Differentiate local MAC addresses (Layer 2) from routable IP addresses (Layer 3)',
        'Follow DNS recursive resolution and A/AAAA/CNAME records',
        'Diagnose subnet mask, default gateway, and ARP table issues',
      ],
    },
    es: {
      shortName: 'IP, MAC y DNS',
      title: '02. Direccionamiento: IP, MAC y DNS',
      category: 'Direccionamiento',
      summary:
        'Domina las direcciones IPv4, las direcciones físicas MAC, ARP y cómo el DNS traduce dominios a direcciones IP.',
      objectives: [
        'Distinguir dirección MAC local (Capa 2) de dirección IP enrutable (Capa 3)',
        'Seguir la resolución DNS recursiva y los registros A/AAAA/CNAME',
        'Diagnosticar errores de máscara, puerta de enlace y caché ARP',
      ],
    },
    de: {
      shortName: 'IP, MAC & DNS',
      title: '02. Adressierung: IP, MAC & DNS',
      category: 'Adressierung',
      summary:
        'Beherrsche IPv4-Adressen, physische MAC-Adressen, ARP-Auflösung und wie DNS Domainnamen in IP-Adressen übersetzt.',
      objectives: [
        'Lokale MAC-Adressen (Layer 2) von routbaren IP-Adressen (Layer 3) trennen',
        'Rekursive DNS-Auflösung sowie A/AAAA/CNAME-Einträge nachvollziehen',
        'Fehler bei Subnetzmaske, Gateway und ARP-Tabelle diagnostizieren',
      ],
    },
    ar: {
      shortName: 'عناوين IP وMAC وDNS',
      title: '02. العنونة: IP وMAC وDNS',
      category: 'العنونة',
      summary:
        'أتقن عناوين IPv4 وعناوين MAC الفيزيائية وبروتوكول ARP وكيفية ترجمة DNS لأسماء النطاقات إلى عناوين IP.',
      objectives: [
        'التمييز بين عنوان MAC المحلي (الطبقة 2) وعنوان IP القابل للتوجيه (الطبقة 3)',
        'تتبع الاستعلامات التكرارية في DNS وسجلات A/AAAA/CNAME',
        'تشخيص أعطال قناع الشبكة والبوابة الافتراضية وجدول ARP',
      ],
    },
  },
  3: {
    en: {
      shortName: 'TCP/UDP & Firewall',
      title: '03. TCP/UDP Ports & Firewall Rules',
      category: 'Security',
      summary:
        'Compare reliable TCP (3-way handshake) vs fast UDP, identify key service ports, and filter traffic with firewall rules.',
      objectives: [
        'Explain the TCP SYN / SYN-ACK / ACK handshake versus connectionless UDP',
        'Recognize critical ports (22 SSH, 53 DNS, 80/443 HTTP(S), 3389 RDP)',
        'Apply default-deny stateful firewall rules safely',
      ],
    },
    es: {
      shortName: 'TCP/UDP y Firewall',
      title: '03. Puertos TCP/UDP y Reglas de Firewall',
      category: 'Seguridad',
      summary:
        'Compara TCP fiable (3-way handshake) frente a UDP rápido, identifica puertos clave y filtra el tráfico con un firewall.',
      objectives: [
        'Explicar el handshake TCP (SYN, SYN-ACK, ACK) frente a UDP',
        'Reconocer puertos críticos (22 SSH, 53 DNS, 80/443 HTTP(S), 3389 RDP)',
        'Aplicar reglas stateful de firewall bajo principio de denegación por defecto',
      ],
    },
    de: {
      shortName: 'TCP/UDP & Firewall',
      title: '03. TCP/UDP-Ports & Firewall-Regeln',
      category: 'Sicherheit',
      summary:
        'Vergleiche zuverlässiges TCP (3-Way-Handshake) mit schnellem UDP, erkenne Standardports und filtere Verkehr per Firewall.',
      objectives: [
        'TCP-Handshake (SYN, SYN-ACK, ACK) von verbindungslosem UDP abgrenzen',
        'Wichtige Dienst-Ports erkennen (22 SSH, 53 DNS, 80/443 HTTP(S), 3389 RDP)',
        'Stateful-Firewall-Regeln nach dem Default-Deny-Prinzip anwenden',
      ],
    },
    ar: {
      shortName: 'TCP/UDP وجدار الحماية',
      title: '03. منافذ TCP/UDP وقواعد جدار الحماية',
      category: 'الأمن',
      summary:
        'قارن بين موثوقية TCP وسرعة UDP، وتعرّف على المنافذ الأساسية وطريقة تصفية حركة الشبكة عبر جدار الحماية.',
      objectives: [
        'شرح المصافحة الثلاثية في TCP مقارنة ببروتوكول UDP السريع',
        'التعرف على المنافذ الحيوية (22 SSH، 53 DNS، 80/443 HTTP(S)، 3389 RDP)',
        'تطبيق قواعد جدار الحماية Stateful بمبدأ المنع الافتراضي',
      ],
    },
  },
  4: {
    en: {
      shortName: 'Cloud (IaaS/PaaS/SaaS)',
      title: '04. Cloud Models (IaaS, PaaS, SaaS)',
      category: 'Cloud',
      summary:
        'Navigate Cloud computing service models, shared responsibility boundaries, and horizontal elasticity.',
      objectives: [
        'Distinguish On-Premises, IaaS, PaaS, and SaaS responsibilities',
        'Identify which security layers belong to the provider vs customer',
        'Choose the right Cloud architecture for scalability and cost control',
      ],
    },
    es: {
      shortName: 'Cloud (IaaS/PaaS/SaaS)',
      title: '04. Modelos Cloud (IaaS, PaaS, SaaS)',
      category: 'Cloud',
      summary:
        'Domina los modelos de servicio Cloud, el modelo de responsabilidad compartida y la elasticidad horizontal.',
      objectives: [
        'Diferenciar On-Premises, IaaS, PaaS y SaaS',
        'Identificar responsabilidades de seguridad entre proveedor y cliente',
        'Elegir la arquitectura Cloud adecuada según escalabilidad y costes',
      ],
    },
    de: {
      shortName: 'Cloud (IaaS/PaaS/SaaS)',
      title: '04. Cloud-Modelle (IaaS, PaaS, SaaS)',
      category: 'Cloud',
      summary:
        'Verstehe Cloud-Servicemodelle, das Shared-Responsibility-Modell und horizontale Skalierbarkeit.',
      objectives: [
        'On-Premises, IaaS, PaaS und SaaS klar voneinander abgrenzen',
        'Sicherheitsverantwortung zwischen Anbieter und Kunde zuordnen',
        'Die passende Cloud-Architektur für Elastizität und Budget wählen',
      ],
    },
    ar: {
      shortName: 'السحابة (IaaS/PaaS/SaaS)',
      title: '04. نماذج الحوسبة السحابية (IaaS/PaaS/SaaS)',
      category: 'السحابة',
      summary:
        'تعرّف على نماذج الخدمات السحابية ومبدأ المسؤولية المشتركة والتوسع الأفقي المرن.',
      objectives: [
        'التمييز بين الاستضافة المحلية ونماذج IaaS وPaaS وSaaS',
        'تحديد طبقات الأمان التي تقع على عاتق المزود مقابل العميل',
        'اختيار البنية السحابية المناسبة للتوسع والتحكم بالتكاليف',
      ],
    },
  },
  5: {
    en: {
      shortName: 'High Availability & DR',
      title: '05. High Availability, Load Balancing & DR',
      category: 'Resilience',
      summary:
        'Design resilient architectures using load balancers, multi-zone redundancy, RPO/RTO targets, and DDoS mitigation.',
      objectives: [
        'Eliminate Single Points of Failure (SPOF) with active-active redundancy',
        'Define concrete RPO and RTO objectives for Disaster Recovery',
        'Absorb traffic spikes using Layer 4/7 load balancing and auto-scaling',
      ],
    },
    es: {
      shortName: 'Alta Disponibilidad y DR',
      title: '05. Alta Disponibilidad, Balanceo y Recuperación',
      category: 'Resiliencia',
      summary:
        'Diseña arquitecturas resilientes con balanceadores de carga, redundancia multizona, métricas RPO/RTO y defensa DDoS.',
      objectives: [
        'Eliminar puntos únicos de fallo (SPOF) con redundancia activa',
        'Definir objetivos claros de RPO y RTO en un plan de recuperación',
        'Absorber picos de tráfico con balanceo de carga L4/L7 y autoescalado',
      ],
    },
    de: {
      shortName: 'Hochverfügbarkeit & DR',
      title: '05. Hochverfügbarkeit, Load Balancing & DR',
      category: 'Resilienz',
      summary:
        'Entwirf ausfallsichere Architekturen mit Load Balancern, Multi-Zone-Redundanz, RPO/RTO-Zielen und DDoS-Schutz.',
      objectives: [
        'Single Points of Failure (SPOF) durch Aktiv-Aktiv-Redundanz beseitigen',
        'Konkrete RPO- und RTO-Ziele für den Notfallplan festlegen',
        'Lastspitzen mit Layer-4/7-Load-Balancing und Auto-Scaling abfangen',
      ],
    },
    ar: {
      shortName: 'التوافر العالي والتعافي',
      title: '05. التوافر العالي وموازنة الأحمال والتعافي من الكوارث',
      category: 'المرونة',
      summary:
        'صمّم بنى تحتية مرنة باستخدام موازنات الأحمال والتكرار متعدد المناطق وأهداف RPO/RTO والحماية من هجمات DDoS.',
      objectives: [
        'إزالة نقاط الفشل الفردية (SPOF) عبر التكرار النشط',
        'تحديد أهداف RPO وRTO بوضوح لخطة استمرارية الأعمال',
        'امتصاص ذروة الحركة باستخدام موازنة الأحمال والتوسع التلقائي',
      ],
    },
  },
  6: {
    en: {
      shortName: 'Eco-Cloud & FinOps',
      title: '06. Green IT, Eco-Cloud & FinOps',
      category: 'Eco-Cloud',
      summary:
        'Optimize Cloud costs and carbon footprint through right-sizing, PUE metrics, serverless scaling, and FinOps governance.',
      objectives: [
        'Measure data center efficiency (PUE) and Cloud carbon footprint',
        'Eliminate idle resources via right-sizing and scheduled scaling',
        'Balance performance, financial cost (FinOps), and sustainability',
      ],
    },
    es: {
      shortName: 'Eco-Cloud y FinOps',
      title: '06. Green IT, Eco-Cloud y FinOps',
      category: 'Eco-Cloud',
      summary:
        'Optimiza los costes Cloud y la huella de carbono mediante right-sizing, PUE, arquitectura serverless y gobernanza FinOps.',
      objectives: [
        'Medir la eficiencia energética de centros de datos (PUE) y huella de carbono',
        'Eliminar recursos inactivos con right-sizing y escalado programado',
        'Equilibrar rendimiento, coste financiero (FinOps) y sostenibilidad',
      ],
    },
    de: {
      shortName: 'Eco-Cloud & FinOps',
      title: '06. Green IT, Eco-Cloud & FinOps',
      category: 'Eco-Cloud',
      summary:
        'Optimiere Cloud-Kosten und CO₂-Bilanz durch Right-Sizing, PUE-Kennzahlen, Serverless-Architekturen und FinOps.',
      objectives: [
        'Rechenzentrumseffizienz (PUE) und Cloud-CO₂-Fußabdruck bewerten',
        'Ungenutzte Ressourcen durch Right-Sizing und Zeitpläne abbauen',
        'Leistung, Cloud-Budget (FinOps) und Nachhaltigkeit in Einklang bringen',
      ],
    },
    ar: {
      shortName: 'السحابة الخضراء وFinOps',
      title: '06. السحابة المستدامة وإدارة التكاليف FinOps',
      category: 'الاستدامة السحابية',
      summary:
        'حسّن تكاليف السحابة والبصمة الكربونية عبر تحجيم الموارد ومؤشر PUE والحوسبة بدون خادم وحوكمة FinOps.',
      objectives: [
        'قياس كفاءة الطاقة في مراكز البيانات (PUE) والبصمة الكربونية',
        'تقليل الموارد المهدرة عبر التحجيم المناسب والتوسع المجدول',
        'الموازنة بين الأداء والتكلفة المالية والاستدامة البيئية',
      ],
    },
  },
  7: {
    en: {
      shortName: 'LAN, WAN & Topologies',
      title: '07. Network Types (PAN, LAN, MAN, WAN) & Topologies',
      category: 'Network Types',
      summary:
        'Explore network scales from Bluetooth PANs to intercontinental WANs and compare star, mesh, bus, and ring topologies.',
      objectives: [
        'Classify PAN, LAN, WLAN, MAN, and WAN networks by scope and latency',
        'Evaluate resilience trade-offs between star, ring, and mesh topologies',
        'Design fault-tolerant enterprise campus cabling layouts',
      ],
    },
    es: {
      shortName: 'LAN, WAN y Topologías',
      title: '07. Tipos de Redes (PAN, LAN, MAN, WAN) y Topologías',
      category: 'Tipos de red',
      summary:
        'Explora las escalas de red desde PAN hasta WAN intercontinentales y compara topologías en estrella, malla, bus y anillo.',
      objectives: [
        'Clasificar redes PAN, LAN, WLAN, MAN y WAN según alcance y latencia',
        'Evaluar la resiliencia de topologías en estrella, anillo y malla',
        'Diseñar topologías tolerantes a fallos para sedes empresariales',
      ],
    },
    de: {
      shortName: 'LAN, WAN & Topologien',
      title: '07. Netzwerktypen (PAN, LAN, MAN, WAN) & Topologien',
      category: 'Netzwerktypen',
      summary:
        'Erkunde Netzwerkgrößen von PAN bis WAN und vergleiche Stern-, Mesh-, Bus- und Ringtopologien.',
      objectives: [
        'PAN, LAN, WLAN, MAN und WAN nach Reichweite und Latenz einordnen',
        'Ausfallsicherheit von Stern-, Ring- und Mesh-Topologien bewerten',
        'Fehlertolerante Unternehmens-Topologien entwerfen',
      ],
    },
    ar: {
      shortName: 'LAN وWAN والطبولوجيا',
      title: '07. أنواع الشبكات (PAN/LAN/MAN/WAN) والطبولوجيا',
      category: 'أنواع الشبكات',
      summary:
        'استكشف نطاقات الشبكات من الشبكات الشخصية PAN إلى العالمية WAN وقارن بين طبولوجيا النجمة والشبكة المتداخلة والحلقة.',
      objectives: [
        'تصنيف شبكات PAN وLAN وWLAN وMAN وWAN حسب النطاق وزمن الاستجابة',
        'تقييم مرونة الطبولوجيا النجمية والحلقية والمتداخلة (Mesh)',
        'تصميم شبكات مؤسسية مقاومة للأعطال',
      ],
    },
  },
  8: {
    en: {
      shortName: 'OSI Model (7 Layers)',
      title: '08. The 7-Layer OSI & TCP/IP Model',
      category: 'OSI Model',
      summary:
        'Walk step-by-step down the 7 OSI layers from HTTPS application data to physical light pulses, and map OSI to TCP/IP.',
      objectives: [
        'Memorize all 7 OSI layers and their exact PDU names (Data, Segment, Packet, Frame, Bit)',
        'Map network devices (Hub, Switch, Router, Firewall) to their OSI layer',
        'Troubleshoot real incidents systematically from Layer 1 up to Layer 7',
      ],
    },
    es: {
      shortName: 'Modelo OSI (7 capas)',
      title: '08. El Modelo OSI de 7 Capas y TCP/IP',
      category: 'Modelo OSI',
      summary:
        'Recorre paso a paso las 7 capas del modelo OSI desde HTTPS hasta pulsos de luz y relaciónalo con el modelo TCP/IP.',
      objectives: [
        'Dominar las 7 capas OSI y sus unidades de datos (Datos, Segmento, Paquete, Trama, Bit)',
        'Ubicar cada equipo (Switch, Router, Firewall) en su capa exacta',
        'Diagnosticar incidentes de forma metódica desde la Capa 1 hasta la Capa 7',
      ],
    },
    de: {
      shortName: 'OSI-Modell (7 Schichten)',
      title: '08. Das 7-Schichten-OSI- & TCP/IP-Modell',
      category: 'OSI-Modell',
      summary:
        'Verfolge Daten durch alle 7 OSI-Schichten von HTTPS bis zum Lichtimpuls und ordne sie dem TCP/IP-Modell zu.',
      objectives: [
        'Alle 7 OSI-Schichten samt PDUs (Daten, Segment, Paket, Frame, Bit) beherrschen',
        'Netzwerkgeräte (Switch, Router, Firewall) exakt ihrer Schicht zuordnen',
        'Störungen systematisch von Layer 1 bis Layer 7 eingrenzen',
      ],
    },
    ar: {
      shortName: 'نموذج OSI (7 طبقات)',
      title: '08. نموذج OSI ذو الطبقات السبع وTCP/IP',
      category: 'نموذج OSI',
      summary:
        'تتبع رحلة البيانات عبر طبقات OSI السبع من تطبيقات HTTPS حتى النبضات الضوئية واربطها بنموذج TCP/IP.',
      objectives: [
        'إتقان طبقات OSI السبع ووحدات البيانات الخاصة بكل طبقة',
        'ربط أجهزة الشبكة (Switch وRouter وFirewall) بطبقاتها الصحيحة',
        'استكشاف الأعطال بمنهجية منظمة من الطبقة الأولى حتى السابعة',
      ],
    },
  },
  9: {
    en: {
      shortName: 'Docker Containers',
      title: '09. Docker Containers & Microservices',
      category: 'Containers',
      summary:
        'Understand why containers beat heavy VMs for microservices: Linux namespaces, cgroups, Dockerfiles, and image hardening.',
      objectives: [
        'Compare Virtual Machines vs Docker containers sharing the host kernel',
        'Build minimal, non-root, multi-stage Docker images safely',
        'Isolate container networks and persistent volumes in production',
      ],
    },
    es: {
      shortName: 'Contenedores Docker',
      title: '09. Contenedores Docker y Microservicios',
      category: 'Contenedores',
      summary:
        'Descubre cómo los contenedores superan a las máquinas virtuales en agilidad: namespaces, cgroups, Dockerfiles y seguridad de imágenes.',
      objectives: [
        'Comparar máquinas virtuales frente a contenedores Docker sobre el kernel',
        'Construir imágenes Docker mínimas, multi-etapa y sin usuario root',
        'Aislar redes de contenedores y volúmenes persistentes en producción',
      ],
    },
    de: {
      shortName: 'Docker-Container',
      title: '09. Docker-Container & Microservices',
      category: 'Container',
      summary:
        'Verstehe Linux-Namespaces, cgroups, Dockerfiles und warum Container Microservices sicher und leichtgewichtig isolieren.',
      objectives: [
        'Virtuelle Maschinen mit Docker-Containern auf gemeinsamem Kernel vergleichen',
        'Schlanke Multi-Stage-Docker-Images ohne Root-Rechte erstellen',
        'Container-Netzwerke und persistente Volumes sauber isolieren',
      ],
    },
    ar: {
      shortName: 'حاويات Docker',
      title: '09. حاويات Docker والخدمات المصغرة',
      category: 'الحاويات',
      summary:
        'افهم كيف تتفوق الحاويات على الأجهزة الافتراضية باستخدام namespaces وcgroups وتأمين صور Docker في الإنتاج.',
      objectives: [
        'المقارنة بين الأجهزة الافتراضية وحاويات Docker التي تتشارك نواة النظام',
        'بناء صور Docker خفيفة ومتعددة المراحل دون صلاحيات root',
        'عزل شبكات الحاويات ووحدات التخزين الدائمة بأمان',
      ],
    },
  },
  10: {
    en: {
      shortName: 'Phishing & Zero Trust',
      title: '10. Phishing Defense, MFA & Zero Trust',
      category: 'Cybersecurity',
      summary:
        'Spot lookalike phishing domains, neutralize social engineering, deploy phishing-resistant MFA, and apply Zero Trust principles.',
      objectives: [
        'Inspect email headers, typosquatting domains, and malicious links',
        'Enforce phishing-resistant MFA (FIDO2 / Passkeys) over SMS OTP',
        'Apply Zero Trust: verify explicitly, least privilege, assume breach',
      ],
    },
    es: {
      shortName: 'Phishing y Zero Trust',
      title: '10. Defensa contra Phishing, MFA y Zero Trust',
      category: 'Ciberseguridad',
      summary:
        'Detecta dominios falsificados, frena la ingeniería social, despliega MFA resistente al phishing y aplica la arquitectura Zero Trust.',
      objectives: [
        'Analizar cabeceras de correo, dominios suplantados y enlaces maliciosos',
        'Implementar MFA resistente al phishing (FIDO2 / Passkeys) frente a SMS',
        'Aplicar los pilares de Zero Trust: verificar siempre y mínimo privilegio',
      ],
    },
    de: {
      shortName: 'Phishing & Zero Trust',
      title: '10. Phishing-Abwehr, MFA & Zero Trust',
      category: 'Cybersicherheit',
      summary:
        'Erkenne gefälschte Domains, wehre Social Engineering ab, nutze Phishing-resistente MFA und setze Zero Trust um.',
      objectives: [
        'E-Mail-Header, Typosquatting-Domains und schädliche Links analysieren',
        'Phishing-resistente MFA (FIDO2 / Passkeys) statt SMS-Codes einsetzen',
        'Zero-Trust-Prinzipien anwenden: explizit prüfen, minimale Rechte, Assume Breach',
      ],
    },
    ar: {
      shortName: 'التصيد وZero Trust',
      title: '10. مكافحة التصيد والهندسة الاجتماعية وZero Trust',
      category: 'الأمن السيبراني',
      summary:
        'اكشف النطاقات المزيفة والهندسة الاجتماعية، وطبّق المصادقة المقاومة للتصيد ومبادئ الثقة الصفرية Zero Trust.',
      objectives: [
        'فحص ترويسات البريد والنطاقات المقلدة والروابط الخبيثة',
        'تفعيل المصادقة المقاومة للتصيد (FIDO2 / Passkeys) بدلاً من رسائل SMS',
        'تطبيق مبادئ الثقة الصفرية: التحقق الصريح وأقل صلاحية ممكنة',
      ],
    },
  },
  11: {
    en: {
      shortName: 'Cryptography & TLS',
      title: '11. Cryptography, Hashing & TLS 1.3',
      category: 'Cryptography',
      summary:
        'Learn when to use symmetric encryption (AES-GCM), asymmetric keys (RSA/ECDSA), SHA-256/Argon2 hashing, and TLS 1.3 certificates.',
      objectives: [
        'Differentiate symmetric encryption, asymmetric PKI, and one-way hashing',
        'Follow the TLS 1.3 handshake, X.509 certificate chain, and Forward Secrecy',
        'Choose modern algorithms (AES-256-GCM, Ed25519, Argon2id) and avoid MD5/SHA-1',
      ],
    },
    es: {
      shortName: 'Criptografía y TLS',
      title: '11. Criptografía, Hashing y TLS 1.3',
      category: 'Criptografía',
      summary:
        'Aprende cuándo usar cifrado simétrico (AES-GCM), clave pública (RSA/ECDSA), hashing seguro y certificados TLS 1.3.',
      objectives: [
        'Diferenciar cifrado simétrico, asimétrico PKI y funciones hash irreversibles',
        'Comprender el handshake TLS 1.3, certificados X.509 y Forward Secrecy',
        'Elegir algoritmos modernos (AES-256-GCM, Argon2id) y descartar MD5/SHA-1',
      ],
    },
    de: {
      shortName: 'Kryptografie & TLS',
      title: '11. Kryptografie, Hashing & TLS 1.3',
      category: 'Kryptografie',
      summary:
        'Verstehe symmetrische Verschlüsselung (AES-GCM), asymmetrische Schlüssel (PKI), sicheres Hashing und TLS-1.3-Zertifikate.',
      objectives: [
        'Symmetrische Verschlüsselung, asymmetrische PKI und Einweg-Hashing unterscheiden',
        'TLS-1.3-Handshake, X.509-Zertifikatskette und Forward Secrecy nachvollziehen',
        'Moderne Algorithmen (AES-256-GCM, Argon2id) wählen und MD5/SHA-1 vermeiden',
      ],
    },
    ar: {
      shortName: 'التشفير وTLS 1.3',
      title: '11. التشفير والتجزئة وبروتوكول TLS 1.3',
      category: 'التشفير',
      summary:
        'تعلّم متى تستخدم التشفير المتماثل AES-GCM والمفاتيح غير المتماثلة ودوال التجزئة الآمنة وشهادات TLS 1.3.',
      objectives: [
        'التمييز بين التشفير المتماثل وغير المتماثل ودوال التجزئة أحادية الاتجاه',
        'فهم مصافحة TLS 1.3 وسلسلة شهادات X.509 والسرية الأمامية',
        'اختيار الخوارزميات الحديثة (AES-256-GCM وArgon2id) وتجنب MD5/SHA-1',
      ],
    },
  },
  12: {
    en: {
      shortName: 'DevOps & CI/CD',
      title: '12. DevOps & DevSecOps CI/CD Pipelines',
      category: 'DevOps & CI/CD',
      summary:
        'Automate testing, SAST/SCA security gates, container builds, and zero-downtime blue/green deployments.',
      objectives: [
        'Structure a complete CI/CD pipeline: Build, Test, Security Scan, Deploy',
        'Integrate automated SAST, dependency scanning (SCA), and secret detection',
        'Deploy safely with Blue/Green, Canary rollouts, and instant rollbacks',
      ],
    },
    es: {
      shortName: 'DevOps y CI/CD',
      title: '12. Pipelines DevOps y DevSecOps CI/CD',
      category: 'DevOps y CI/CD',
      summary:
        'Automatiza pruebas, controles de seguridad SAST/SCA, construcción de contenedores y despliegues sin interrupción.',
      objectives: [
        'Diseñar un pipeline CI/CD completo: Build, Test, Security Scan y Deploy',
        'Integrar análisis SAST, revisión de dependencias (SCA) y detección de secretos',
        'Desplegar con seguridad usando Blue/Green, Canary y rollback inmediato',
      ],
    },
    de: {
      shortName: 'DevOps & CI/CD',
      title: '12. DevOps- & DevSecOps-CI/CD-Pipelines',
      category: 'DevOps & CI/CD',
      summary:
        'Automatisiere Tests, SAST/SCA-Sicherheitsprüfungen, Container-Builds und Zero-Downtime-Deployments.',
      objectives: [
        'Eine vollständige CI/CD-Pipeline aufbauen: Build, Test, Scan, Deploy',
        'SAST, Abhängigkeitsprüfungen (SCA) und Secret-Scanning einbinden',
        'Sicher per Blue/Green, Canary und schnellem Rollback ausrollen',
      ],
    },
    ar: {
      shortName: 'DevOps وCI/CD',
      title: '12. خطوط DevOps وDevSecOps CI/CD',
      category: 'DevOps وCI/CD',
      summary:
        'أتمت الاختبارات وفحوصات الأمان SAST/SCA وبناء الحاويات والنشر المستمر دون توقف الخدمة.',
      objectives: [
        'بناء خط CI/CD متكامل: البناء والاختبار والفحص الأمني والنشر',
        'دمج فحوصات SAST وSCA وكشف الأسرار المسربة تلقائياً',
        'تطبيق استراتيجيات Blue/Green وCanary والتراجع السريع عند الأعطال',
      ],
    },
  },
  13: {
    en: {
      shortName: 'Wireshark & tcpdump',
      title: '13. Packet Analysis (Wireshark & tcpdump)',
      category: 'Network Analysis',
      summary:
        'Capture live frames with libpcap/tcpdump, write precision Wireshark display filters, and spot anomalies in .pcap files.',
      objectives: [
        'Capture targeted traffic with tcpdump BPF filters without dropping packets',
        'Master Wireshark display filters (tcp.flags.syn, dns.qry.name, tls.handshake)',
        'Detect port scans, cleartext leaks, and suspicious beaconing in PCAP traces',
      ],
    },
    es: {
      shortName: 'Wireshark y tcpdump',
      title: '13. Análisis de Paquetes (Wireshark y tcpdump)',
      category: 'Análisis de red',
      summary:
        'Captura tramas con tcpdump/libpcap, domina los filtros de Wireshark e identifica anomalías en archivos .pcap.',
      objectives: [
        'Capturar tráfico específico con filtros BPF en tcpdump',
        'Dominar filtros de visualización en Wireshark (tcp, dns, tls, http)',
        'Detectar escaneos de puertos, credenciales en claro y beaconing en PCAP',
      ],
    },
    de: {
      shortName: 'Wireshark & tcpdump',
      title: '13. Paketanalyse (Wireshark & tcpdump)',
      category: 'Netzwerkanalyse',
      summary:
        'Zeichne Frames mit tcpdump auf, nutze präzise Wireshark-Anzeigefilter und erkenne Angriffe in .pcap-Dateien.',
      objectives: [
        'Gezielt Pakete mit tcpdump-BPF-Filtern erfassen',
        'Wireshark-Filter souverän anwenden (tcp.flags.syn, dns, tls.handshake)',
        'Portscans, Klartext-Lecks und verdächtiges Beaconing in PCAPs aufspüren',
      ],
    },
    ar: {
      shortName: 'Wireshark وtcpdump',
      title: '13. تحليل الحزم الشبكية (Wireshark وtcpdump)',
      category: 'تحليل الشبكات',
      summary:
        'التقط الحزم الحية باستخدام tcpdump، وأتقن مرشحات Wireshark لاكتشاف الهجمات والشذوذ داخل ملفات .pcap.',
      objectives: [
        'التقاط حركة الشبكة بدقة عبر مرشحات BPF في tcpdump',
        'إتقان مرشحات العرض في Wireshark لتحليل TCP وDNS وTLS',
        'اكتشاف فحص المنافذ وتسريب البيانات والاتصالات المشبوهة في ملفات PCAP',
      ],
    },
  },
  14: {
    en: {
      shortName: 'Azure Monitor',
      title: '14. Cloud Monitoring with Azure Monitor & KQL',
      category: 'Cloud Monitoring',
      summary:
        'Collect metrics and diagnostic logs in Log Analytics, write KQL queries, and trigger automated alerts across Cloud workloads.',
      objectives: [
        'Distinguish Azure Monitor Metrics, Activity Logs, and Log Analytics tables',
        'Write operational KQL queries (where, summarize, bin, render)',
        'Configure actionable alert rules and action groups without alert fatigue',
      ],
    },
    es: {
      shortName: 'Azure Monitor',
      title: '14. Supervisión Cloud con Azure Monitor y KQL',
      category: 'Supervisión Cloud',
      summary:
        'Recopila métricas y registros en Log Analytics, escribe consultas KQL y activa alertas automatizadas en la nube.',
      objectives: [
        'Diferenciar métricas, registros de actividad y tablas de Log Analytics',
        'Escribir consultas KQL operativas (where, summarize, bin)',
        'Configurar reglas de alerta precisas evitando la fatiga de alertas',
      ],
    },
    de: {
      shortName: 'Azure Monitor',
      title: '14. Cloud-Monitoring mit Azure Monitor & KQL',
      category: 'Cloud-Monitoring',
      summary:
        'Sammle Metriken und Diagnose-Logs in Log Analytics, schreibe KQL-Abfragen und automatisiere Cloud-Alarme.',
      objectives: [
        'Metriken, Aktivitätsprotokolle und Log-Analytics-Tabellen unterscheiden',
        'Praxisnahe KQL-Abfragen schreiben (where, summarize, bin)',
        'Präzise Alarmregeln ohne Alert-Fatigue einrichten',
      ],
    },
    ar: {
      shortName: 'Azure Monitor',
      title: '14. المراقبة السحابية عبر Azure Monitor وKQL',
      category: 'المراقبة السحابية',
      summary:
        'اجمع المقاييس وسجلات التشخيص في Log Analytics، واكتب استعلامات KQL لإنشاء تنبيهات آلية فعالة.',
      objectives: [
        'التمييز بين المقاييس وسجلات النشاط وجداول Log Analytics',
        'كتابة استعلامات KQL عملية (where وsummarize وbin)',
        'إعداد قواعد تنبيه دقيقة تقلل من إرهاق التنبيهات',
      ],
    },
  },
  15: {
    en: {
      shortName: 'Active Directory',
      title: '15. Active Directory & Kerberos Authentication',
      category: 'Windows Identity',
      summary:
        'Understand how Active Directory authenticates thousands of workstations securely using Kerberos TGT/TGS tickets and GPOs.',
      objectives: [
        'Trace the Kerberos AS-REQ, TGT, TGS-REQ, and service ticket flow',
        'Organize Organizational Units (OUs), Security Groups, and GPO inheritance',
        'Identify common AD security pitfalls (weak passwords, unconstrained delegation)',
      ],
    },
    es: {
      shortName: 'Active Directory',
      title: '15. Active Directory y Autenticación Kerberos',
      category: 'Identidad Windows',
      summary:
        'Comprende cómo Active Directory autentica miles de equipos sin enviar contraseñas por la red usando tickets Kerberos y GPO.',
      objectives: [
        'Seguir el flujo Kerberos completo: AS-REQ, TGT, TGS y acceso al servicio',
        'Estructurar Unidades Organizativas (OU), grupos y directivas GPO',
        'Identificar debilidades frecuentes en AD (delegación y contraseñas débiles)',
      ],
    },
    de: {
      shortName: 'Active Directory',
      title: '15. Active Directory & Kerberos-Authentifizierung',
      category: 'Windows-Identität',
      summary:
        'Verstehe, wie Active Directory tausende Clients über Kerberos-Tickets (TGT/TGS) und Gruppenrichtlinien (GPOs) absichert.',
      objectives: [
        'Den Kerberos-Ablauf (AS-REQ, TGT, TGS, Service-Ticket) nachvollziehen',
        'OUs, Sicherheitsgruppen und GPO-Vererbung sauber strukturieren',
        'Typische AD-Schwachstellen wie unsichere Delegation erkennen',
      ],
    },
    ar: {
      shortName: 'Active Directory',
      title: '15. دليل Active Directory ومصادقة Kerberos',
      category: 'هوية Windows',
      summary:
        'افهم كيف يوثّق Active Directory آلاف الأجهزة بأمان دون إرسال كلمات المرور عبر الشبكة باستخدام تذاكر Kerberos وسياسات GPO.',
      objectives: [
        'تتبع مسار مصادقة Kerberos عبر تذاكر TGT وTGS',
        'تنظيم الوحدات التنظيمية OU ومجموعات الأمان وسياسات GPO',
        'التعرف على الثغرات الشائعة في Active Directory وطرق الوقاية منها',
      ],
    },
  },
  16: {
    en: {
      shortName: 'SOC & SIEM',
      title: '16. Security Operations Center (SOC) & SIEM',
      category: 'SOC Defense',
      summary:
        'Step inside a live SOC: correlate millions of events in a SIEM, triage L1/L2/L3 alerts, map MITRE ATT&CK, and contain incidents.',
      objectives: [
        'Distinguish SOC L1 triage, L2 investigation, and L3 threat hunting roles',
        'Correlate multi-source logs in a SIEM to separate true positives from noise',
        'Execute incident containment and eradication mapped to MITRE ATT&CK',
      ],
    },
    es: {
      shortName: 'SOC y SIEM',
      title: '16. Centro de Operaciones de Seguridad (SOC) y SIEM',
      category: 'Defensa SOC',
      summary:
        'Entra en un SOC real: correlaciona millones de eventos en un SIEM, gestiona alertas L1/L2/L3 con MITRE ATT&CK y contiene incidentes.',
      objectives: [
        'Diferenciar las misiones de analistas SOC L1, L2 y L3',
        'Correlacionar registros en un SIEM para separar verdaderos positivos del ruido',
        'Ejecutar la contención de incidentes alineada con MITRE ATT&CK',
      ],
    },
    de: {
      shortName: 'SOC & SIEM',
      title: '16. Security Operations Center (SOC) & SIEM',
      category: 'SOC-Abwehr',
      summary:
        'Korreliere Millionen Ereignisse im SIEM, bearbeite L1/L2/L3-Alarme nach MITRE ATT&CK und dämme Angriffe ein.',
      objectives: [
        'Aufgaben von SOC L1 (Triage), L2 (Analyse) und L3 (Hunting) abgrenzen',
        'Logs aus mehreren Quellen im SIEM korrelieren und Fehlalarme filtern',
        'Vorfälle strukturiert nach MITRE ATT&CK eindämmen',
      ],
    },
    ar: {
      shortName: 'مركز SOC وSIEM',
      title: '16. مركز العمليات الأمنية (SOC) ونظام SIEM',
      category: 'دفاع SOC',
      summary:
        'اكتشف آلية عمل مركز SOC: ربط ملايين السجلات في SIEM وفرز التنبيهات في المستويات L1/L2/L3 واحتواء الحوادث وفق MITRE ATT&CK.',
      objectives: [
        'التمييز بين أدوار محللي SOC في المستويات L1 وL2 وL3',
        'ربط السجلات متعددة المصادر في SIEM لتمييز التهديدات الحقيقية عن الإنذارات الكاذبة',
        'تنفيذ خطوات الاحتواء والاستجابة وفق إطار MITRE ATT&CK',
      ],
    },
  },
  17: {
    en: {
      shortName: 'Kubernetes',
      title: '17. Kubernetes Orchestration & Cluster Security',
      category: 'Orchestration',
      summary:
        'Orchestrate resilient Pods, Deployments, Services, and Ingress across nodes while locking down RBAC and NetworkPolicies.',
      objectives: [
        'Understand Control Plane components (API Server, etcd, Scheduler, Kubelet)',
        'Deploy self-healing workloads with Deployments, Probes, and Services',
        'Enforce Pod security, least-privilege RBAC, and zero-trust NetworkPolicies',
      ],
    },
    es: {
      shortName: 'Kubernetes',
      title: '17. Orquestación Kubernetes y Seguridad de Clúster',
      category: 'Orquestación',
      summary:
        'Orquesta Pods, Deployments, Services e Ingress con alta disponibilidad asegurando RBAC y NetworkPolicies.',
      objectives: [
        'Comprender el Control Plane (API Server, etcd, Scheduler, Kubelet)',
        'Desplegar cargas resilientes con Deployments, sondas y Services',
        'Aplicar seguridad de Pods, RBAC de mínimo privilegio y NetworkPolicies',
      ],
    },
    de: {
      shortName: 'Kubernetes',
      title: '17. Kubernetes-Orchestrierung & Cluster-Sicherheit',
      category: 'Orchestrierung',
      summary:
        'Orchestriere Pods, Deployments, Services und Ingress über Knoten hinweg und härte RBAC sowie NetworkPolicies.',
      objectives: [
        'Control-Plane-Komponenten (API Server, etcd, Scheduler, Kubelet) verstehen',
        'Selbstheilende Workloads mit Deployments, Probes und Services betreiben',
        'Pod-Sicherheit, RBAC und NetworkPolicies strikt durchsetzen',
      ],
    },
    ar: {
      shortName: 'Kubernetes',
      title: '17. تنسيق الحاويات في Kubernetes وأمن العناقيد',
      category: 'التنسيق السحابي',
      summary:
        'نسّق الـ Pods والخدمات عبر العقد المتعددة مع تطبيق صلاحيات RBAC وسياسات الشبكة NetworkPolicies.',
      objectives: [
        'فهم مكونات لوحة التحكم (API Server وetcd وScheduler وKubelet)',
        'نشر تطبيقات ذاتية التعافي باستخدام Deployments وServices',
        'تشديد أمان Pods وتطبيق RBAC وسياسات الشبكة NetworkPolicies',
      ],
    },
  },
  18: {
    en: {
      shortName: 'WireGuard VPN & NAT',
      title: '18. VPN Engineering: WireGuard, Encapsulation & NAT',
      category: 'Advanced Networking',
      summary:
        'Go from encrypted tunneling theory to building a production Linux WireGuard VPN server with keypairs and NAT masquerading.',
      objectives: [
        'Generate Curve25519 keypairs and configure WireGuard peers and AllowedIPs',
        'Enable Linux IP forwarding and nftables/iptables NAT masquerading',
        'Distinguish Split-Tunnel vs Full-Tunnel VPN routing and verify handshake status',
      ],
    },
    es: {
      shortName: 'VPN WireGuard y NAT',
      title: '18. Curso VPN: Creación, Configuración WireGuard y NAT',
      category: 'Redes avanzadas',
      summary:
        'Desde el túnel cifrado hasta desplegar un servidor VPN WireGuard real en Linux con claves Curve25519 y NAT.',
      objectives: [
        'Generar pares de claves Curve25519 y configurar peers y AllowedIPs',
        'Activar IP forwarding y enmascaramiento NAT en Linux',
        'Comparar Split-Tunnel frente a Full-Tunnel y verificar el handshake',
      ],
    },
    de: {
      shortName: 'WireGuard VPN & NAT',
      title: '18. VPN-Praxis: WireGuard-Aufbau, Schlüssel & NAT',
      category: 'Erweiterte Netze',
      summary:
        'Von verschlüsselter Kapselung bis zum fertigen Linux-WireGuard-VPN-Server mit Curve25519-Schlüsseln und NAT.',
      objectives: [
        'Curve25519-Schlüsselpaare erzeugen sowie Peers und AllowedIPs konfigurieren',
        'IP-Forwarding und NAT-Masquerading unter Linux einrichten',
        'Split-Tunnel vs. Full-Tunnel unterscheiden und Handshakes prüfen',
      ],
    },
    ar: {
      shortName: 'VPN WireGuard وNAT',
      title: '18. هندسة VPN: إنشاء وإعداد WireGuard وNAT',
      category: 'الشبكات المتقدمة',
      summary:
        'من مبادئ التغليف المشفر حتى بناء خادم VPN WireGuard حقيقي على لينكس مع مفاتيح Curve25519 وترجمة NAT.',
      objectives: [
        'توليد مفاتيح Curve25519 وإعداد الأقران ونطاقات AllowedIPs',
        'تفعيل توجيه IP وترجمة NAT Masquerading على لينكس',
        'التمييز بين Split-Tunnel وFull-Tunnel والتحقق من حالة الاتصال',
      ],
    },
  },
  19: {
    en: {
      shortName: 'Linux Server & UFW',
      title: '19. Linux Server Hardening: SSH, Nginx TLS & UFW',
      category: 'Systems & Security',
      summary:
        'Provision and harden a production Linux server from scratch: SSH key-only auth, UFW firewall, Fail2ban, and Nginx HTTPS.',
      objectives: [
        'Lock down OpenSSH (disable root login & passwords, enforce Ed25519 keys)',
        'Configure UFW default-deny rules and Fail2ban brute-force jails',
        'Serve web apps behind Nginx reverse proxy with TLS 1.3 and security headers',
      ],
    },
    es: {
      shortName: 'Servidor Linux y UFW',
      title: '19. Servidor Linux Seguro: SSH, Nginx TLS y UFW',
      category: 'Sistemas y Seguridad',
      summary:
        'Aprovisiona y endurece un servidor Linux desde cero: acceso SSH por clave, firewall UFW, Fail2ban y Nginx con HTTPS.',
      objectives: [
        'Asegurar OpenSSH (desactivar root/contraseñas y exigir claves Ed25519)',
        'Configurar UFW con denegación por defecto y protección Fail2ban',
        'Publicar servicios tras un proxy inverso Nginx con TLS 1.3',
      ],
    },
    de: {
      shortName: 'Linux-Server & UFW',
      title: '19. Linux-Server-Härtung: SSH, Nginx TLS & UFW',
      category: 'Systeme & Sicherheit',
      summary:
        'Richte einen produktiven Linux-Server sicher ein: SSH-Schlüssel, UFW-Firewall, Fail2ban und Nginx mit HTTPS.',
      objectives: [
        'OpenSSH härten (Root-Login & Passwörter deaktivieren, Ed25519-Keys)',
        'UFW-Default-Deny-Regeln und Fail2ban gegen Brute-Force einrichten',
        'Webdienste hinter Nginx Reverse Proxy mit TLS 1.3 betreiben',
      ],
    },
    ar: {
      shortName: 'خادم لينكس وUFW',
      title: '19. تشديد خادم لينكس: SSH وNginx TLS وجدار UFW',
      category: 'الأنظمة والأمن',
      summary:
        'جهّز خادم لينكس للإنتاج من الصفر: مصادقة SSH بالمفاتيح وجدار UFW وحماية Fail2ban وخادم Nginx مع HTTPS.',
      objectives: [
        'تأمين OpenSSH بتعطيل دخول root وكلمات المرور واعتماد مفاتيح Ed25519',
        'إعداد جدار الحماية UFW بمبدأ المنع الافتراضي وتفعيل Fail2ban',
        'نشر التطبيقات خلف وكيل عكسي Nginx مع شهادة TLS 1.3 وترويسات أمنية',
      ],
    },
  },
  20: {
    en: {
      shortName: 'VLANs & WPA3 Wi-Fi',
      title: '20. Switching, 802.1Q VLANs & Enterprise WPA3 Wi-Fi',
      category: 'Advanced Networking',
      summary:
        'Segment flat corporate networks into isolated 802.1Q VLANs, configure trunk ports, and secure Wi-Fi with WPA3-Enterprise 802.1X.',
      objectives: [
        'Separate Users, Servers, Guest, and IoT traffic using 802.1Q VLAN tags',
        'Configure switch Access vs Trunk ports and inter-VLAN routing ACLs',
        'Secure enterprise wireless using WPA3-Enterprise (802.1X / RADIUS)',
      ],
    },
    es: {
      shortName: 'VLANs y Wi-Fi WPA3',
      title: '20. Switching, VLANs 802.1Q y Wi-Fi Empresarial WPA3',
      category: 'Redes avanzadas',
      summary:
        'Segmenta redes planas en VLANs 802.1Q aisladas, configura enlaces Trunk y protege el Wi-Fi corporativo con WPA3-Enterprise.',
      objectives: [
        'Aislar usuarios, servidores, invitados e IoT con etiquetas 802.1Q',
        'Configurar puertos Access y Trunk más ACL entre VLANs',
        'Proteger el Wi-Fi corporativo mediante WPA3-Enterprise y RADIUS 802.1X',
      ],
    },
    de: {
      shortName: 'VLANs & WPA3-WLAN',
      title: '20. Switching, 802.1Q-VLANs & Enterprise-WPA3',
      category: 'Erweiterte Netze',
      summary:
        'Segmentiere flache Netze mit 802.1Q-VLANs, konfiguriere Trunk-Ports und sichere WLAN mit WPA3-Enterprise (802.1X).',
      objectives: [
        'Clients, Server, Gäste und IoT über 802.1Q-VLAN-Tags trennen',
        'Access- und Trunk-Ports sowie Inter-VLAN-ACLs korrekt konfigurieren',
        'Unternehmens-WLAN mit WPA3-Enterprise und RADIUS (802.1X) absichern',
      ],
    },
    ar: {
      shortName: 'شبكات VLAN وWPA3',
      title: '20. التبديل وشبكات VLAN 802.1Q وواي فاي WPA3 المؤسسي',
      category: 'الشبكات المتقدمة',
      summary:
        'قسّم الشبكات المسطحة إلى شبكات VLAN 802.1Q معزولة وأمّن الشبكة اللاسلكية عبر WPA3-Enterprise و802.1X.',
      objectives: [
        'عزل المستخدمين والخوادم والضيوف وأجهزة IoT باستخدام وسوم 802.1Q',
        'إعداد منافذ Access وTrunk وقوائم التحكم ACL بين شبكات VLAN',
        'تأمين الشبكة اللاسلكية عبر WPA3-Enterprise وخادم RADIUS 802.1X',
      ],
    },
  },
  21: {
    en: {
      shortName: 'IPv6 & Transition',
      title: '21. IPv6 Architecture & IPv4/IPv6 Transition',
      category: 'Advanced Networking',
      summary:
        'Master 128-bit IPv6 notation, SLAAC/NDP autoconfiguration, Dual-Stack deployment, NAT64/DNS64, and IPv6 firewalling.',
      objectives: [
        'Compress and expand 128-bit IPv6 addresses (Global, ULA, Link-Local fe80::)',
        'Understand Neighbor Discovery Protocol (NDP) and SLAAC replacing ARP',
        'Plan Dual-Stack and NAT64 transitions without breaking IPv6 security rules',
      ],
    },
    es: {
      shortName: 'IPv6 y Transición',
      title: '21. Arquitectura IPv6 y Transición IPv4 / IPv6',
      category: 'Redes avanzadas',
      summary:
        'Domina la notación IPv6 de 128 bits, autoconfiguración SLAAC/NDP, despliegue Dual-Stack, NAT64 y seguridad en IPv6.',
      objectives: [
        'Comprimir e interpretar direcciones IPv6 (Global, ULA, Link-Local fe80::)',
        'Comprender NDP y SLAAC como evolución de ARP y DHCP',
        'Planificar la transición Dual-Stack y NAT64 manteniendo las reglas de firewall',
      ],
    },
    de: {
      shortName: 'IPv6 & Übergang',
      title: '21. IPv6-Architektur & IPv4/IPv6-Übergang',
      category: 'Erweiterte Netze',
      summary:
        'Beherrsche 128-Bit-IPv6-Notation, SLAAC/NDP-Autokonfiguration, Dual-Stack, NAT64 und IPv6-Firewalling.',
      objectives: [
        '128-Bit-IPv6-Adressen lesen und kürzen (Global, ULA, Link-Local fe80::)',
        'Neighbor Discovery (NDP) und SLAAC als Nachfolger von ARP verstehen',
        'Dual-Stack und NAT64 inklusive IPv6-Firewall-Regeln sauber umsetzen',
      ],
    },
    ar: {
      shortName: 'IPv6 والانتقال',
      title: '21. بنية IPv6 والانتقال من IPv4 إلى IPv6',
      category: 'الشبكات المتقدمة',
      summary:
        'أتقن عناوين IPv6 ذات 128 بت والتهيئة التلقائية SLAAC/NDP ونشر Dual-Stack وNAT64 وتأمين جدار IPv6.',
      objectives: [
        'قراءة واختصار عناوين IPv6 (العامة وULA والمحلية fe80::)',
        'فهم بروتوكول اكتشاف الجيران NDP وSLAAC كبديل متطور عن ARP',
        'تخطيط الانتقال عبر Dual-Stack وNAT64 مع الحفاظ على سياسات الحماية',
      ],
    },
  },
  22: {
    en: {
      shortName: 'API Security & JWT',
      title: '22. API Security, OAuth 2.0 (PKCE) & JWT',
      category: 'Systems & Security',
      summary:
        'Protect REST/GraphQL APIs with OAuth 2.0 + PKCE, strict JWT signature validation, rate limiting, and BOLA/IDOR defenses.',
      objectives: [
        'Deploy OAuth 2.0 Authorization Code + PKCE instead of legacy implicit flows',
        'Validate JWT alg/iss/aud/exp strictly server-side and block alg:none attacks',
        'Prevent OWASP API Top 10 flaws (BOLA/IDOR, Mass Assignment, Rate Limit abuse)',
      ],
    },
    es: {
      shortName: 'Seguridad API y JWT',
      title: '22. Seguridad de APIs, OAuth 2.0 (PKCE) y JWT',
      category: 'Sistemas y Seguridad',
      summary:
        'Protege APIs REST/GraphQL con OAuth 2.0 + PKCE, verificación estricta de firmas JWT, rate limiting y defensa contra BOLA/IDOR.',
      objectives: [
        'Desplegar OAuth 2.0 Authorization Code + PKCE de forma segura',
        'Validar JWT (alg, iss, aud, exp) en servidor bloqueando ataques alg:none',
        'Mitigar riesgos OWASP API Top 10 (BOLA/IDOR, abuso de cuotas)',
      ],
    },
    de: {
      shortName: 'API-Sicherheit & JWT',
      title: '22. API-Sicherheit, OAuth 2.0 (PKCE) & JWT',
      category: 'Systeme & Sicherheit',
      summary:
        'Schütze REST/GraphQL-APIs mit OAuth 2.0 + PKCE, strenger JWT-Signaturprüfung, Rate-Limiting und BOLA/IDOR-Abwehr.',
      objectives: [
        'OAuth 2.0 Authorization Code + PKCE statt veralteter Flows einsetzen',
        'JWT-Claims (alg, iss, aud, exp) serverseitig strikt prüfen',
        'OWASP-API-Top-10-Schwachstellen wie BOLA/IDOR gezielt verhindern',
      ],
    },
    ar: {
      shortName: 'أمن API وJWT',
      title: '22. أمن واجهات API وبروتوكول OAuth 2.0 وJWT',
      category: 'الأنظمة والأمن',
      summary:
        'احمِ واجهات REST وGraphQL باستخدام OAuth 2.0 مع PKCE والتحقق الصارم من توقيعات JWT ومنع ثغرات BOLA/IDOR.',
      objectives: [
        'تطبيق تدفق OAuth 2.0 Authorization Code مع PKCE بأمان',
        'التحقق الصارم من JWT على الخادم (alg وiss وaud وexp)',
        'منع ثغرات OWASP API Top 10 مثل BOLA/IDOR وإساءة استخدام الطلبات',
      ],
    },
  },
};
