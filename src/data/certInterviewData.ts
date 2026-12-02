export interface CertExamQuestion {
  id: string;
  domain: string;
  courseId: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CertTrackDef {
  id: 'secplus' | 'sc200' | 'ccna' | 'btl1';
  code: string;
  title: string;
  vendor: string;
  passPercent: number;
  targetCourses: number[];
  summary: string;
  questions: CertExamQuestion[];
}

export interface InterviewQuestion {
  id: string;
  roleId: 'soc' | 'network' | 'cloud';
  courseId: number;
  difficulty: 'Junior' | 'Confirmé' | 'Senior';
  question: string;
  recruiterContext: string;
  expectedKeywords: { keyword: string; label: string }[];
  modelAnswer: string;
  proTip: string;
}

export const CERT_TRACKS: CertTrackDef[] = [
  {
    id: 'sc200',
    code: 'SC-200',
    title: 'Microsoft Security Operations Analyst',
    vendor: 'Microsoft',
    passPercent: 75,
    targetCourses: [32, 31, 33, 37, 44],
    summary: 'Microsoft Sentinel, KQL, Defender XDR, Entra ID Protection & Playbooks SOAR.',
    questions: [
      {
        id: 'sc200_1',
        domain: 'KQL & Hunting',
        courseId: 32,
        prompt:
          'Vous chassez un téléchargement PowerShell malveillant dans Defender XDR. Quelle requête KQL est la plus pertinente pour isoler powershell.exe lancé par WINWORD.EXE ?',
        options: [
          'DeviceProcessEvents | where FileName =~ "powershell.exe" and InitiatingProcessFileName =~ "winword.exe"',
          'SigninLogs | where AppDisplayName == "WINWORD.EXE" and ResultType == 0',
          'DeviceNetworkEvents | where LocalPort == 445 | summarize count()',
          'SecurityAlert | where ProviderName == "AzureFirewall"',
        ],
        correctIndex: 0,
        explanation:
          'DeviceProcessEvents journalise le processus enfant (FileName) et son parent (InitiatingProcessFileName). L’opérateur =~ évite les erreurs de casse Windows.',
      },
      {
        id: 'sc200_2',
        domain: 'Automatisation SOAR',
        courseId: 32,
        prompt:
          'Dans Microsoft Sentinel, quel composant associe un incident généré par une Analytics Rule à un Playbook Logic Apps pour isoler automatiquement un poste ?',
        options: [
          'Un Data Connector Syslog',
          'Une Automation Rule',
          'Un Workbook Azure Monitor',
          'Une table Watchlist statique',
        ],
        correctIndex: 1,
        explanation:
          'Une Automation Rule orchestre le triage automatique (assignation, sévérité, tags) et déclenche les Playbooks Azure Logic Apps.',
      },
      {
        id: 'sc200_3',
        domain: 'Entra ID & Identity',
        courseId: 37,
        prompt:
          'Un utilisateur valide son MFA sur un faux site AiTM (Evilginx2) et un attaquant réutilise son cookie de session. Quelle mesure Entra ID bloque le plus efficacement ce scénario ?',
        options: [
          'Autoriser uniquement les mots de passe complexes de 10 caractères',
          'Exiger une authentification FIDO2 / Passkey résistante au phishing + Conditional Access sur appareil conforme',
          'Désactiver SigninLogs pour limiter la latence',
          'Ouvrir le port 3389 uniquement en TCP',
        ],
        correctIndex: 1,
        explanation:
          'FIDO2/WebAuthn lie cryptographiquement l’authentification au nom de domaine légitime (origin-bound), empêchant le relais par un proxy AiTM.',
      },
      {
        id: 'sc200_4',
        domain: 'Active Directory & XDR',
        courseId: 31,
        prompt:
          'Defender for Identity remonte une alerte Kerberoasting (T1558.003). Quel Event ID Windows sur le contrôleur de domaine confirme une demande TGS en RC4 (0x17) ?',
        options: ['Event ID 4625', 'Event ID 4769', 'Event ID 4688', 'Event ID 1102'],
        correctIndex: 1,
        explanation:
          'L’Event ID 4769 (Kerberos service ticket requested) avec TicketEncryptionType=0x17 (RC4) signale une tentative de Kerberoasting.',
      },
    ],
  },
  {
    id: 'secplus',
    code: 'SY0-701',
    title: 'CompTIA Security+',
    vendor: 'CompTIA',
    passPercent: 75,
    targetCourses: [12, 13, 14, 15, 24, 39],
    summary: 'Menaces, cryptographie PKI, architecture Zero Trust, opérations SOC et gouvernance GRC.',
    questions: [
      {
        id: 'sec_1',
        domain: 'Architecture & Segmentation',
        courseId: 13,
        prompt:
          'Une entreprise souhaite exposer un serveur web public tout en empêchant tout accès direct à sa base de données interne en cas de compromission web. Quelle architecture choisir ?',
        options: [
          'Placer le serveur web et la BDD dans le même VLAN sans pare-feu',
          'Isoler le serveur web en DMZ et autoriser uniquement le port applicatif BDD vers le VLAN interne via pare-feu stateful',
          'Activer Telnet entre le serveur web et Internet',
          'Désactiver NAT sur le routeur de bordure',
        ],
        correctIndex: 1,
        explanation:
          'La DMZ (zone démilitarisée) crée un sas entre Internet et le LAN interne ; le pare-feu n’autorise que le flux strictement nécessaire vers la BDD.',
      },
      {
        id: 'sec_2',
        domain: 'Cryptographie & PKI',
        courseId: 15,
        prompt:
          'Lors d’une connexion TLS 1.3, quelle propriété garantit que la compromission future de la clé privée du serveur ne permettra pas de déchiffrer le trafic capturé aujourd’hui ?',
        options: [
          'Perfect Forward Secrecy (PFS) via échange de clés éphémères ECDHE',
          'L’utilisation d’un certificat auto-signé SHA-1',
          'La compression HTTP GZIP',
          'Le chiffrement symétrique ECB',
        ],
        correctIndex: 0,
        explanation:
          'TLS 1.3 impose exclusivement des échanges éphémères (ECDHE) assurant la confidentialité persistante (Forward Secrecy).',
      },
      {
        id: 'sec_3',
        domain: 'Résilience & Backups',
        courseId: 39,
        prompt:
          'Comment protéger efficacement les sauvegardes contre un ransomware disposant des identifiants d’un administrateur Windows ?',
        options: [
          'Stocker les sauvegardes sur un partage SMB ouvert en écriture',
          'Appliquer la règle 3-2-1-1-0 avec une copie immuable (WORM / Object Lock) hors domaine AD',
          'Compresser les sauvegardes en ZIP sans mot de passe',
          'Doubler la fréquence de sauvegarde sur le même disque RAID',
        ],
        correctIndex: 1,
        explanation:
          'L’immutabilité WORM hors domaine Active Directory empêche même un attaquant Domain Admin d’effacer ou chiffrer les backups.',
      },
      {
        id: 'sec_4',
        domain: 'Réponse à incident',
        courseId: 24,
        prompt:
          'Selon NIST SP 800-61, quelle étape suit immédiatement la « Détection & Analyse » d’un poste infecté par un malware actif ?',
        options: [
          'Confinement (Containment)',
          'Post-mortem (Lessons Learned)',
          'Mise à jour du plan de continuité annuel',
          'Formatage immédiat sans conserver de preuves',
        ],
        correctIndex: 0,
        explanation:
          'Le confinement (isolation réseau EDR/VLAN) stoppe la propagation latérale avant l’éradication et la reprise.',
      },
    ],
  },
  {
    id: 'ccna',
    code: '200-301',
    title: 'Cisco CCNA Routing & Switching',
    vendor: 'Cisco',
    passPercent: 75,
    targetCourses: [1, 5, 7, 10, 13, 28],
    summary: 'Adressage IPv4/CIDR, VLAN 802.1Q, routage OSPF/BGP, ACL Cisco IOS et sécurité L2.',
    questions: [
      {
        id: 'ccna_1',
        domain: 'Sous-réseaux IPv4',
        courseId: 7,
        prompt:
          'Quelle est l’adresse réseau et l’adresse de broadcast de l’hôte 192.168.40.77 /26 ?',
        options: [
          'Réseau : 192.168.40.0 — Broadcast : 192.168.40.255',
          'Réseau : 192.168.40.64 — Broadcast : 192.168.40.127',
          'Réseau : 192.168.40.64 — Broadcast : 192.168.40.95',
          'Réseau : 192.168.40.72 — Broadcast : 192.168.40.79',
        ],
        correctIndex: 1,
        explanation:
          'Un /26 a un pas de 64 (.0, .64, .128, .192). L’IP .77 appartient au bloc 192.168.40.64 – 192.168.40.127.',
      },
      {
        id: 'ccna_2',
        domain: 'Commutation VLAN',
        courseId: 10,
        prompt:
          'Deux switchs Cisco doivent transporter les VLANs 10, 20 et 30 sur un lien GigabitEthernet0/1. Quel mode configurer sur cette interface ?',
        options: [
          'switchport mode access',
          'switchport mode trunk (encapsulation dot1q)',
          'no switchport',
          'spanning-tree portfast',
        ],
        correctIndex: 1,
        explanation:
          'Un lien inter-switch multi-VLAN doit être configuré en Trunk IEEE 802.1Q pour taguer les trames par VLAN.',
      },
      {
        id: 'ccna_3',
        domain: 'Routage OSPF',
        courseId: 28,
        prompt:
          'Quelle est la distance administrative (AD) par défaut du protocole OSPF sur un routeur Cisco IOS ?',
        options: ['1 (Route statique)', '90 (EIGRP interne)', '110 (OSPF)', '120 (RIP)'],
        correctIndex: 2,
        explanation:
          'Distance administrative Cisco : Connected=0, Static=1, eBGP=20, EIGRP=90, OSPF=110, RIP=120.',
      },
      {
        id: 'ccna_4',
        domain: 'Sécurité ACL',
        courseId: 13,
        prompt:
          'Vous appliquez une ACL étendue Cisco avec une seule ligne « permit tcp any host 10.0.1.5 eq 443 » en entrée. Que devient le trafic DNS (UDP 53) ?',
        options: [
          'Autorisé par défaut',
          'Bloqué par le « implicit deny any any » en fin d’ACL',
          'Redirigé vers le VLAN 1',
          'Autorisé uniquement en IPv6',
        ],
        correctIndex: 1,
        explanation:
          'Toute ACL Cisco se termine par un refus implicite global (implicit deny any any) : tout flux non explicitement autorisé est rejeté.',
      },
    ],
  },
  {
    id: 'btl1',
    code: 'BTL1',
    title: 'Blue Team Level 1 (SOC Practical)',
    vendor: 'Security Blue Team',
    passPercent: 75,
    targetCourses: [24, 33, 34, 35, 44],
    summary: 'Phishing, SIEM Wazuh/Splunk, Forensic PCAP/Wireshark, DFIR et Threat Intelligence.',
    questions: [
      {
        id: 'btl_1',
        domain: 'Analyse PCAP',
        courseId: 35,
        prompt:
          'Dans Wireshark, quel filtre affiche uniquement les requêtes HTTP envoyées par un poste compromis (et non les réponses serveur) ?',
        options: ['http.request', 'http.response.code == 200', 'tcp.port == 53', 'arp.opcode == 1'],
        correctIndex: 0,
        explanation:
          'http.request filtre strictement les requêtes client (GET, POST, etc.) pour repérer un téléchargement de payload ou un C2.',
      },
      {
        id: 'btl_2',
        domain: 'SIEM Wazuh',
        courseId: 44,
        prompt:
          'Vous modifiez /var/ossec/etc/rules/local_rules.xml sur un manager Wazuh. Quel outil permet de valider immédiatement que votre règle matche un log réel ?',
        options: ['wazuh-logtest', 'iptables -L', 'nmap -sV', 'dig +trace'],
        correctIndex: 0,
        explanation:
          'wazuh-logtest simule les 3 phases du moteur Wazuh (pre-decoding, decoding, rule matching) sur un log collé en stdin.',
      },
      {
        id: 'btl_3',
        domain: 'Phishing & Email Sec',
        courseId: 25,
        prompt:
          'Dans l’en-tête d’un email suspect, quelle différence entre les champs « From: » et « Return-Path: » indique souvent du spoofing ?',
        options: [
          'Un domaine Return-Path inconnu accompagné d’un SPF=fail et DMARC=fail',
          'La présence d’un champ Date en UTC',
          'Un sujet contenant moins de 10 caractères',
          'Un chiffrement TLS entre serveurs SMTP',
        ],
        correctIndex: 0,
        explanation:
          'Un Return-Path (enveloppe SMTP) différent du From affiché, sans alignement SPF/DKIM/DMARC, est un marqueur classique de phishing.',
      },
      {
        id: 'btl_4',
        domain: 'Detection Engineering',
        courseId: 33,
        prompt:
          'Pourquoi les équipes SOC écrivent-elles leurs règles de détection en format Sigma plutôt que directement dans un seul langage SIEM ?',
        options: [
          'Pour pouvoir convertir une même logique YAML vers KQL (Sentinel), SPL (Splunk) ou OpenSearch (Wazuh)',
          'Parce que Sigma remplace le pare-feu réseau',
          'Pour chiffrer les disques durs',
          'Parce que Sigma fonctionne uniquement sur Cisco IOS',
        ],
        correctIndex: 0,
        explanation:
          'Sigma est le standard ouvert de règles de détection SIEM portables entre plateformes.',
      },
    ],
  },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'int_soc_1',
    roleId: 'soc',
    courseId: 32,
    difficulty: 'Junior',
    question:
      'Une alerte SIEM signale un lancement de powershell.exe avec -EncodedCommand depuis Word sur le poste de la comptabilité. Décrivez vos 5 premiers réflexes d’analyste SOC.',
    recruiterContext: 'Évalue votre méthodologie de triage SOC, votre capacité à vérifier avant d’agir et votre maîtrise du confinement.',
    expectedKeywords: [
      { keyword: 'base64', label: 'Décoder la commande Base64' },
      { keyword: 'isol', label: 'Isoler le poste (EDR / réseau)' },
      { keyword: 'ioc', label: 'Vérifier les IoC (IP/domaine/hash)' },
      { keyword: 'log', label: 'Corréler les logs SIEM/EDR' },
      { keyword: 'compte', label: 'Révoquer / vérifier le compte utilisateur' },
    ],
    modelAnswer:
      '1) Je prends en charge le ticket et je décode la chaîne Base64 de -EncodedCommand pour identifier la charge utile (URL C2, script). 2) Je vérifie les IoC (IP, domaine, hash SHA256) dans la Threat Intel (VirusTotal/AbuseIPDB). 3) Je corrèle dans le SIEM/EDR les connexions réseau sortantes et les mouvements latéraux éventuels du compte. 4) S’il s’agit d’un Vrai Positif, j’isole immédiatement le poste via l’EDR (Defender/Wazuh) sans l’éteindre afin de préserver la RAM. 5) Je révoque les sessions/mots de passe du compte compromis et j’escalade en Tier 2 avec une timeline complète.',
    proTip:
      'Mentionnez toujours de NE PAS éteindre le poste (pour préserver la mémoire RAM volatile) et de distinguer confinement vs éradication.',
  },
  {
    id: 'int_soc_2',
    roleId: 'soc',
    courseId: 38,
    difficulty: 'Confirmé',
    question:
      'Comment détectez-vous et remédiez-vous à une attaque Kerberoasting dans un environnement Active Directory ?',
    recruiterContext: 'Classique des entretiens SOC Tier 2 / Purple Team.',
    expectedKeywords: [
      { keyword: '4769', label: 'Event ID 4769 (TGS)' },
      { keyword: 'rc4', label: 'Chiffrement RC4 (0x17)' },
      { keyword: 'spn', label: 'Comptes de service avec SPN' },
      { keyword: 'gmsa', label: 'Migration gMSA / mot de passe long' },
      { keyword: 'aes', label: 'Forcer AES256' },
    ],
    modelAnswer:
      'Détection : je surveille l’Event ID Windows 4769 sur les contrôleurs de domaine pour repérer un utilisateur standard demandant de multiples tickets TGS avec TicketEncryptionType=0x17 (RC4-HMAC) sur des comptes de service dotés d’un SPN. Remédiation : migrer ces comptes de service vers des gMSA (mots de passe 240 caractères renouvelés automatiquement), imposer Kerberos AES256 uniquement, retirer les privilèges excessifs (Domain Admin) des comptes de service et faire tourner les mots de passe compromis.',
    proTip:
      'Citer spontanément « Event ID 4769 + 0x17 (RC4) + gMSA » fait immédiatement forte impression devant un recruteur SOC.',
  },
  {
    id: 'int_net_1',
    roleId: 'network',
    courseId: 13,
    difficulty: 'Junior',
    question:
      'Un utilisateur n’arrive plus à accéder à https://intranet.corp.local alors que le ping vers 8.8.8.8 fonctionne. Quelle démarche de diagnostic couche par couche (OSI) appliquez-vous ?',
    recruiterContext: 'Teste votre rigueur de troubleshooting réseau (DNS vs Routage vs Pare-feu vs TLS).',
    expectedKeywords: [
      { keyword: 'dns', label: 'Tester la résolution DNS (dig/nslookup)' },
      { keyword: 'route', label: 'Vérifier le routage / passerelle' },
      { keyword: '443', label: 'Tester le port TCP 443' },
      { keyword: 'pare-feu', label: 'Vérifier pare-feu / ACL' },
      { keyword: 'certificat', label: 'Vérifier TLS / certificat' },
    ],
    modelAnswer:
      'Le ping vers 8.8.8.8 prouve que les couches 1 à 3 vers Internet fonctionnent. Je teste donc : 1) Résolution DNS interne (`nslookup intranet.corp.local` / serveur DNS interne). 2) Routage interne vers l’IP résolue (`tracert`/`ip route`). 3) Connectivité TCP sur le port 443 (`Test-NetConnection -Port 443` ou `nc -zv`) pour détecter un blocage pare-feu/ACL. 4) Handshake TLS et validité du certificat ou statut HTTP côté serveur (`curl -vk`).',
    proTip:
      'Commencez toujours par déduire ce qui est DÉJÀ prouvé par l’énoncé (« le ping 8.8.8.8 valide L1–L3 ») : les recruteurs adorent cette approche analytique.',
  },
  {
    id: 'int_cloud_1',
    roleId: 'cloud',
    courseId: 27,
    difficulty: 'Confirmé',
    question:
      'Comment concevez-vous la gestion des identités et des secrets (IAM) dans un cloud Azure/AWS pour respecter le principe du moindre privilège ?',
    recruiterContext: 'Évalue votre maturité Cloud Security, RBAC, PIM et gestion des secrets.',
    expectedKeywords: [
      { keyword: 'rbac', label: 'RBAC / Moindre privilège' },
      { keyword: 'pim', label: 'Accès Just-in-Time (PIM)' },
      { keyword: 'managed', label: 'Managed Identity / IAM Role' },
      { keyword: 'vault', label: 'Key Vault / Secrets Manager' },
      { keyword: 'mfa', label: 'MFA + Conditional Access' },
    ],
    modelAnswer:
      'J’applique le RBAC au périmètre le plus fin (resource group / rôle précis) sans aucun rôle Owner permanent grâce à Entra PIM (élévation Just-in-Time avec approbation et MFA). Les applications utilisent des Managed Identities / IAM Roles plutôt que des clés statiques. Tous les secrets résident dans un Key Vault / Secrets Manager avec rotation automatique, accès audité et chiffrement KMS.',
    proTip:
      'Expliquez que le meilleur secret est celui qui n’existe pas (Managed Identity / OIDC workload identity federation).',
  },
];
