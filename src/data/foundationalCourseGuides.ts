export interface FoundationalGuideStep {
  stepTitle: string;
  explanation: string;
  code: string;
  accent: 'sky' | 'amber' | 'cyan' | 'violet' | 'emerald';
}

export interface FoundationalTroubleshootingTip {
  symptom: string;
  fix: string;
}

export interface FoundationalTableRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface FoundationalCourseGuide {
  islandId: number;
  kicker: string;
  heading: string;
  intro: string;
  labButtonLabel: string;
  steps: FoundationalGuideStep[];
  troubleshootingTitle: string;
  troubleshooting: FoundationalTroubleshootingTip[];
  tableTitle: string;
  tableHeaders: [string, string, string];
  tableRows: FoundationalTableRow[];
}

export const FOUNDATIONAL_COURSE_GUIDES: Record<number, FoundationalCourseGuide> = {
  3: {
    islandId: 3,
    kicker: 'Guide opérationnel · Protocoles, Ports & Pare-feu',
    heading: 'Maîtriser TCP/UDP, TLS 1.3 et le filtrage pare-feu pas à pas',
    intro:
      'Pour sécuriser un serveur ou diagnostiquer un service inaccessible, un administrateur vérifie toujours trois couches : le protocole de transport (TCP fiable ou UDP temps réel), le numéro de port ouvert en écoute et les règles du pare-feu.',
    labButtonLabel: 'Ouvrir le Lab Nmap & Ports',
    steps: [
      {
        stepTitle: '1. Inspecter les ports ouverts en écoute (ss / netstat)',
        explanation:
          'Avant d’ouvrir un pare-feu, vérifiez quels processus écoutent réellement en TCP (-t) ou UDP (-u) et sur quelles interfaces (0.0.0.0 = exposé, 127.0.0.1 = local uniquement).',
        code: `# Lister tous les ports TCP/UDP en écoute sans résolution DNS lente
sudo ss -tulnp

# Exemple de sortie saine :
# tcp LISTEN 0 511 0.0.0.0:443  users:(("nginx",pid=812))
# tcp LISTEN 0 128 127.0.0.1:5432 users:(("postgres",pid=604))`,
        accent: 'sky',
      },
      {
        stepTitle: '2. Vérifier une poignée de main TCP & un certificat HTTPS',
        explanation:
          'TCP établit une connexion en 3 temps (SYN → SYN-ACK → ACK). Avec curl ou openssl, on confirme en quelques secondes que le port 443 répond et que le chiffrement TLS 1.3 est actif.',
        code: `# Tester la négociation TLS et les en-têtes HTTP
curl -Iv --tlsv1.3 https://cyberland.gem

# Inspecter la chaîne de certificats X.509 sur le port 443
openssl s_client -connect cyberland.gem:443 -servername cyberland.gem </dev/null`,
        accent: 'emerald',
      },
      {
        stepTitle: '3. Appliquer un pare-feu Stateful (Deny by Default)',
        explanation:
          'Bloquez par défaut tout trafic entrant inconnu, n’ouvrez que les ports strictement nécessaires et fermez immédiatement les protocoles en clair (Telnet 23, FTP 21).',
        code: `sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 443/tcp comment 'HTTPS public'
sudo ufw deny 23/tcp comment 'Bloquer Telnet en clair'
sudo ufw enable && sudo ufw status numbered`,
        accent: 'cyan',
      },
      {
        stepTitle: '4. Auditer la surface d’exposition externe avec Nmap',
        explanation:
          'Depuis une machine externe autorisée, scannez vos propres ports pour confirmer qu’aucune base de données ni interface d’administration n’est visible sur Internet.',
        code: `# Scan SYN TCP des 1000 ports courants avec détection de version
nmap -sS -sV -Pn 203.0.113.10

# Vérifier qu'aucun port dangereux (23, 3389, 5432) n'apparaît "open"`,
        accent: 'amber',
      },
    ],
    troubleshootingTitle: 'Dépannage terrain : erreurs fréquentes de ports & pare-feu',
    troubleshooting: [
      {
        symptom: 'Connection refused (TCP RST immédiat)',
        fix: 'Le paquet atteint bien le serveur, mais aucun service n’écoute sur ce port. Vérifiez le démon (systemctl status) et l’adresse d’écoute via ss -tulnp.',
      },
      {
        symptom: 'Connection timed out (aucune réponse)',
        fix: 'Les paquets SYN sont probablement silencieux car supprimés (DROP) par un pare-feu intermédiaire ou un groupe de sécurité Cloud. Contrôlez ufw status et les ACL réseau.',
      },
      {
        symptom: 'Visioconférence qui fige ou saccade en TCP',
        fix: 'Les retransmissions TCP bloquent le flux temps réel (Head-of-Line Blocking). Basculez l’audio/vidéo sur UDP (ex. WebRTC / QUIC port 443/udp).',
      },
    ],
    tableTitle: 'Référentiel des protocoles & ports critiques à connaître',
    tableHeaders: ['Protocole / Port', 'Transport & Sécurité', 'Usage recommandé / Action pare-feu'],
    tableRows: [
      {
        col1: 'HTTPS (443)',
        col2: 'TCP (ou UDP/QUIC) · Chiffré TLS 1.3',
        col3: 'Navigation web & API sécurisées — Autoriser en entrée sur le frontal',
      },
      {
        col1: 'HTTP (80)',
        col2: 'TCP · En clair',
        col3: 'Redirection permanente 301 vers HTTPS 443 uniquement',
      },
      {
        col1: 'SSH (22) vs Telnet (23)',
        col2: 'TCP · SSH chiffré / Telnet en clair',
        col3: 'Restreindre SSH par IP + clés Ed25519 ; toujours bloquer Telnet (23)',
      },
      {
        col1: 'DNS (53)',
        col2: 'UDP (requêtes) / TCP (transferts)',
        col3: 'Résolution de noms — Ne jamais exposer un résolveur récursif ouvert sur Internet',
      },
      {
        col1: 'PostgreSQL (5432) / RDP (3389)',
        col2: 'TCP · Services internes sensibles',
        col3: 'Bloquer sur Internet ; accès exclusif par réseau privé ou VPN WireGuard',
      },
    ],
  },

  4: {
    islandId: 4,
    kicker: 'Guide opérationnel · Architecture Cloud & Élasticité',
    heading: 'Choisir IaaS / PaaS / SaaS et piloter l’Auto-Scaling Cloud',
    intro:
      'Migrer dans le Cloud ne signifie pas tout déplacer à l’identique : il faut choisir le bon modèle de responsabilité partagée, dimensionner l’élasticité automatique et garder la maîtrise de la facturation à l’usage.',
    labButtonLabel: 'Ouvrir le Lab Architecte Cloud',
    steps: [
      {
        stepTitle: '1. Définir la frontière de responsabilité partagée',
        explanation:
          'Quel que soit le fournisseur (Azure, AWS, GCP), vous restez toujours responsable de vos données, de vos identités (IAM/MFA) et des droits d’accès applicatifs.',
        code: `# Matrice rapide : qui gère quoi ?
On-Premise : Vous gérez 100 % (salle, matériel, OS, runtime, app, données)
IaaS (VM)  : Cloud = matériel & hyperviseur | Vous = OS, patchs, pare-feu, app
PaaS (App) : Cloud = matériel + OS + runtime | Vous = code & configuration
SaaS       : Cloud = tout le logiciel        | Vous = comptes, MFA & données`,
        accent: 'sky',
      },
      {
        stepTitle: '2. Configurer une règle d’Auto-Scaling horizontal',
        explanation:
          'L’élasticité horizontale (scale-out) ajoute des instances lors d’un pic CPU/requêtes et les supprime la nuit (scale-in) pour ne payer que la capacité réellement consommée.',
        code: `# Exemple Azure CLI : règle d'auto-scaling entre 2 et 8 instances
az monitor autoscale create --resource-group rg-cyberland \\
  --resource vmss-billetterie --min-count 2 --max-count 8 --count 2

az monitor autoscale rule create --resource-group rg-cyberland \\
  --autoscale-name vmss-billetterie --condition "Percentage CPU > 75 avg 5m" \\
  --scale out 2`,
        accent: 'emerald',
      },
      {
        stepTitle: '3. Isoler les ressources par réseau virtuel (VNet / VPC)',
        explanation:
          'Séparez toujours le sous-réseau public (Load Balancer) du sous-réseau privé (serveurs applicatifs et base de données managées sans IP publique).',
        code: `# Découpage CIDR type d'un VPC/VNet Cloud (10.20.0.0/16)
10.20.1.0/24  -> Subnet Public  (Load Balancer / NAT Gateway)
10.20.10.0/24 -> Subnet App     (Instances Auto-Scaling sans IP publique)
10.20.20.0/24 -> Subnet Data    (BDD managée PaaS, accès uniquement depuis App)`,
        accent: 'cyan',
      },
      {
        stepTitle: '4. Poser des garde-fous budgétaires (Alertes & Quotas)',
        explanation:
          'Sans plafond max-count ni alerte de budget, une boucle infinie ou une attaque DDoS applicative peut faire exploser la facture Cloud en quelques heures.',
        code: `# Toujours définir un budget mensuel + plafond strict d'instances
max_instances: 8          # Empêche un scale-out infini
budget_alert_thresholds:  [50%, 80%, 100%]
tagging_policy:           env=prod, owner=equipe-web, cost-center=billetterie`,
        accent: 'amber',
      },
    ],
    troubleshootingTitle: 'Pièges classiques lors d’une architecture Cloud',
    troubleshooting: [
      {
        symptom: 'Surcharge malgré l’Auto-Scaling activé',
        fix: 'Les nouvelles instances démarrent trop lentement (cold start) ou la base de données unique devient le goulot d’étranglement. Ajoutez un cache Redis et abaissez le seuil à 65-70 %.',
      },
      {
        symptom: 'Perte des sessions utilisateurs lors d’un scale-in',
        fix: 'L’application stockait les sessions en mémoire locale sur la VM. Externalisez l’état (stateless) dans Redis ou utilisez des jetons signés pour pouvoir détruire n’importe quelle instance.',
      },
      {
        symptom: 'Facture Cloud imprévue en fin de mois',
        fix: 'Vérifiez les IP publiques inutilisées, les disques non détachés et les coûts de sortie réseau (Egress). Activez les tags par projet et les alertes budgétaires automatiques.',
      },
    ],
    tableTitle: 'Comparatif des modèles de services Cloud',
    tableHeaders: ['Modèle', 'Exemples concrets', 'Avantages & Cas d’usage'],
    tableRows: [
      {
        col1: 'IaaS (Infrastructure)',
        col2: 'AWS EC2, Azure VM, Scaleway Instances',
        col3: 'Contrôle total de l’OS et du réseau ; idéal pour logiciels legacy ou personnalisés',
      },
      {
        col1: 'PaaS (Plateforme)',
        col2: 'Azure App Service, Cloud Run, RDS / Cloud SQL',
        col3: 'Zéro maintenance OS/patchs ; idéal pour déployer vite des API et bases managées',
      },
      {
        col1: 'SaaS (Logiciel)',
        col2: 'Microsoft 365, Google Workspace, Salesforce',
        col3: 'Prêt à l’emploi facturé à l’utilisateur ; aucune infrastructure à administrer',
      },
      {
        col1: 'Serverless (FaaS)',
        col2: 'AWS Lambda, Azure Functions, Cloud Functions',
        col3: 'Exécution à l’événement facturée à la milliseconde ; idéal pour tâches ponctuelles',
      },
    ],
  },

  5: {
    islandId: 5,
    kicker: 'Guide opérationnel · Haute Disponibilité, Multi-AZ & Anti-DDoS',
    heading: 'Concevoir une architecture résiliente sans point de défaillance unique',
    intro:
      'La haute disponibilité repose sur trois piliers : éliminer tout SPOF (Single Point of Failure), distribuer le trafic sur plusieurs zones indépendantes avec sondes de santé et absorber les attaques volumétriques DDoS.',
    labButtonLabel: 'Ouvrir le Lab Résilience DDoS',
    steps: [
      {
        stepTitle: '1. Déployer en Multi-AZ derrière un Load Balancer',
        explanation:
          'Chaque zone de disponibilité (AZ) possède son propre bâtiment, alimentation électrique et fibre. Le Load Balancer envoie un Health Check toutes les 5 s et retire instantanément tout nœud en panne.',
        code: `# Exemple de configuration upstream Nginx avec Health Checks passifs
upstream backend_cyberland {
  server 10.20.10.11:8080 max_fails=3 fail_timeout=15s; # Zone A
  server 10.20.10.21:8080 max_fails=3 fail_timeout=15s; # Zone B
  keepalive 32;
}`,
        accent: 'sky',
      },
      {
        stepTitle: '2. Limiter le débit et contrer le Flood L7 (Rate Limiting)',
        explanation:
          'Pour éviter qu’un botnet ne sature vos serveurs web, activez un Rate Limiting par IP source (HTTP 429) et placez un CDN/WAF Anycast en frontal.',
        code: `# Limitation de requêtes HTTP par IP dans Nginx
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=15r/s;

location /api/ {
  limit_req zone=api_limit burst=30 nodelay;
  limit_req_status 429;
  proxy_pass http://backend_cyberland;
}`,
        accent: 'emerald',
      },
      {
        stepTitle: '3. Activer SYN Cookies contre le SYN Flood (Couche 4)',
        explanation:
          'Côté noyau Linux, les SYN Cookies empêchent la saturation de la table de connexions demi-ouvertes lors d’un SYN Flood massif.',
        code: `# Durcissement noyau Linux (/etc/sysctl.d/99-ddos.conf)
net.ipv4.tcp_syncookies = 1
net.ipv4.tcp_max_syn_backlog = 4096
net.ipv4.tcp_synack_retries = 2
sudo sysctl --system`,
        accent: 'cyan',
      },
      {
        stepTitle: '4. Définir et tester ses objectifs RPO / RTO',
        explanation:
          'Une réplication synchrone Multi-AZ protège contre la panne d’un datacenter (RPO = 0), mais seule une sauvegarde hors-ligne/immuable protège contre un ransomware ou une suppression accidentelle.',
        code: `# Indicateurs contractuels de continuité d'activité
SLA 99,9 %   -> Max 8 h 45 min d'indisponibilité / an
SLA 99,99 %  -> Max 52 min d'indisponibilité / an (Multi-AZ obligatoire)
RPO (perte)  -> Ex. 15 min max de données perdues
RTO (reprise)-> Ex. 30 min max pour rétablir le service`,
        accent: 'amber',
      },
    ],
    troubleshootingTitle: 'Erreurs critiques qui cassent la Haute Disponibilité',
    troubleshooting: [
      {
        symptom: 'Panne totale alors que 2 serveurs web tournaient en Multi-AZ',
        fix: 'Vérifiez s’il reste un SPOF caché : une seule base de données sans réplica de secours, un seul NAT Gateway ou un certificat TLS expiré sur le Load Balancer.',
      },
      {
        symptom: 'Health Check vert alors que le site renvoie des erreurs 500',
        fix: 'La sonde testait seulement le port TCP ou une page statique. Créez un endpoint /healthz vérifiant aussi la connexion réelle à la base de données.',
      },
      {
        symptom: 'Origine toujours saturée malgré un WAF / CDN',
        fix: 'L’attaquant attaque directement l’IP réelle du serveur d’origine (bypass CDN). Restreignez le pare-feu d’origine pour n’accepter le port 443 QUE depuis les plages IP du CDN/WAF.',
      },
    ],
    tableTitle: 'Niveaux de SLA et architectures correspondantes',
    tableHeaders: ['Objectif SLA', 'Coupure max / an', 'Architecture minimale requise'],
    tableRows: [
      {
        col1: '99,0 % (2 neuf)',
        col2: '3 jours 15 heures',
        col3: 'Serveur unique + sauvegardes quotidiennes automatisées',
      },
      {
        col1: '99,9 % (3 neuf)',
        col2: '8 heures 45 min',
        col3: 'Load Balancer + 2 instances redondées + supervision alertée',
      },
      {
        col1: '99,99 % (4 neuf)',
        col2: '52 minutes',
        col3: 'Multi-AZ actif/actif + BDD répliquée + bascule automatique (Failover)',
      },
      {
        col1: '99,999 % (5 neuf)',
        col2: '5 minutes 15 sec',
        col3: 'Multi-régions géographique + routage DNS Anycast + Chaos Engineering',
      },
    ],
  },

  6: {
    islandId: 6,
    kicker: 'Guide opérationnel · FinOps, GreenOps & Sobriété Numérique',
    heading: 'Réduire coûts et empreinte carbone sans sacrifier la fiabilité',
    intro:
      'Le Cloud mal gouverné gaspille en moyenne 30 % de ses ressources (VM surdimensionnées, environnements de test allumés la nuit, snapshots orphelins). Le FinOps et le GreenOps avancent main dans la main.',
    labButtonLabel: 'Ouvrir le Lab PRA & Sobriété',
    steps: [
      {
        stepTitle: '1. Traquer les ressources zombies et disques orphelins',
        explanation:
          'Quand une VM est supprimée, son disque virtuel et son adresse IP publique restent souvent facturés. Auditez-les chaque semaine via CLI.',
        code: `# Exemple Azure CLI : lister les disques non attachés à aucune VM
az disk list --query "[?diskState=='Unattached'].{Nom:name,Go:diskSizeGb}" -o table

# Lister les adresses IP publiques inutilisées
az network public-ip list --query "[?ipConfiguration==null].name" -o table`,
        accent: 'emerald',
      },
      {
        stepTitle: '2. Automatiser l’extinction nocturne (Dev / Staging)',
        explanation:
          'Éteindre les environnements hors production de 19h à 8h et tout le week-end réduit immédiatement leur coût et leur consommation électrique d’environ 65 %.',
        code: `# Calcul d'impact sur un environnement de préproduction
168 h/semaine (24/7)  -> 100 % du coût et du CO2
55 h/semaine (lun-ven 8h-19h) -> -67 % d'économie immédiate !

# Planification type via Runbook / Lambda / Cron Cloud
0 19 * * 1-5  -> stop-nonprod-instances
0 8  * * 1-5  -> start-nonprod-instances`,
        accent: 'sky',
      },
      {
        stepTitle: '3. Appliquer des politiques de cycle de vie stockage',
        explanation:
          'Les logs et archives rarement consultés ne doivent pas rester sur du stockage SSD chaud coûteux. Basculez-les automatiquement vers Cool puis Archive.',
        code: `# Politique Lifecycle S3 / Azure Blob (JSON simplifié)
J+0  à J+30  -> Stockage Hot (accès fréquent, latence ms)
J+30 à J+90  -> Stockage Cool / Infrequent Access (-50 % coût)
J+90 à J+365 -> Stockage Archive / Glacier (-85 % coût)
> J+365      -> Purge automatique (respect RGPD & sobriété)`,
        accent: 'cyan',
      },
      {
        stepTitle: '4. Choisir une région bas carbone & pratiquer le Right-Sizing',
        explanation:
          'L’intensité carbone de l’électricité varie d’un facteur 10 entre régions (ex. France/Suède < 60 gCO2eq/kWh vs régions charbon > 500 gCO2eq/kWh). Ajustez aussi chaque VM à son pic réel.',
        code: `# Règle Right-Sizing basée sur 30 jours de métriques
Si CPU_max_p95 < 20 % et RAM_max < 40 % :
  -> Diviser la taille d'instance par 2 (ex. 8 vCPU -> 4 vCPU)
  -> Privilégier processeurs ARM (Graviton / Ampere) : jusqu'à -40 % énergie`,
        accent: 'amber',
      },
    ],
    troubleshootingTitle: 'Pièges fréquents en optimisation FinOps & GreenOps',
    troubleshooting: [
      {
        symptom: 'Frais de restauration énormes sur du stockage Archive',
        fix: 'Le stockage Archive est peu cher au Go mais facturé à la lecture. N’y placez que des données rarement relues (archives légales, backups long terme) et jamais des fichiers accédés chaque semaine.',
      },
      {
        symptom: 'Surcharge après un Right-Sizing trop agressif',
        fix: 'Ne dimensionnez jamais sur la moyenne CPU seule : regardez le 95e percentile (p95) sur un cycle métier complet (incluant fin de mois ou pics saisonniers).',
      },
      {
        symptom: 'Coûts cachés de transfert inter-régions',
        fix: 'Déplacer une base dans une région bas carbone tout en laissant les serveurs web dans une autre génère latence et frais réseau (Egress). Colocalisez les composants qui dialoguent fortement.',
      },
    ],
    tableTitle: 'Leviers d’impact FinOps & Éco-Cloud',
    tableHeaders: ['Levier', 'Gain coût / CO2 estimé', 'Mise en œuvre recommandée'],
    tableRows: [
      {
        col1: 'Extinction Dev / Test (nuit & WE)',
        col2: '-60 % à -70 %',
        col3: 'Scripts planifiés automatiques basés sur le tag env=dev',
      },
      {
        col1: 'Right-Sizing & CPU ARM',
        col2: '-25 % à -45 %',
        col3: 'Réduction de taille selon métriques p95 + migration ARM64',
      },
      {
        col1: 'Région bas carbone (ex. EU-West FR)',
        col2: 'Jusqu’à -80 % CO2',
        col3: 'Sélection d’une région alimentée majoritairement en énergie décarbonée',
      },
      {
        col1: 'Cycle de vie & purge orphelins',
        col2: '-30 % à -50 % stockage',
        col3: 'Passage automatique Hot → Cool → Archive + suppression disques détachés',
      },
    ],
  },

  8: {
    islandId: 8,
    kicker: 'Guide opérationnel · Modèle OSI & Diagnostic Couche par Couche',
    heading: 'Résoudre toute panne réseau grâce aux 7 couches OSI',
    intro:
      'Le modèle OSI n’est pas qu’une théorie d’examen : c’est la checklist de diagnostic universelle. En remontant méthodiquement de la couche 1 (câble) à la couche 7 (application), on isole n’importe quelle panne en moins de 2 minutes.',
    labButtonLabel: 'Ouvrir le Lab Dissection OSI',
    steps: [
      {
        stepTitle: '1. Vérifier Couche 1 (Physique) et Couche 2 (Liaison / MAC)',
        explanation:
          'Confirmez que l’interface réseau est UP (câble ou Wi-Fi branché) et que la table ARP résout bien l’adresse MAC de votre passerelle locale.',
        code: `# Couche 1 & 2 : état physique du lien et adresse MAC locale
ip link show eth0

# Couche 2 (ARP) : vérifier la résolution IP -> MAC sur le LAN
ip neigh show
# Exemple : 192.168.1.1 dev eth0 lladdr aa:bb:cc:11:22:33 REACHABLE`,
        accent: 'sky',
      },
      {
        stepTitle: '2. Vérifier Couche 3 (Réseau : IP & Routage)',
        explanation:
          'Contrôlez votre adresse IP/masque, votre route par défaut (passerelle) puis testez la joignabilité IP avec ping et traceroute.',
        code: `# Afficher IP et table de routage
ip -4 addr show eth0
ip route show

# Tester la passerelle puis une IP externe (sans dépendre du DNS)
ping -c 3 192.168.1.1
ping -c 3 1.1.1.1`,
        accent: 'emerald',
      },
      {
        stepTitle: '3. Vérifier Couche 4 (Transport : TCP/UDP & Ports)',
        explanation:
          'Si le ping IP fonctionne mais pas le service, testez l’ouverture du port TCP cible et observez l’état des sockets.',
        code: `# Tester l'ouverture exacte d'un port TCP (timeout 3s)
nc -zv -w 3 cyberland.gem 443

# Suivre les connexions TCP actives (ESTABLISHED, SYN_SENT, TIME_WAIT)
ss -tan`,
        accent: 'cyan',
      },
      {
        stepTitle: '4. Vérifier Couches 5–7 (TLS, DNS & Application HTTP)',
        explanation:
          'Terminez par la résolution DNS, la poignée de main TLS (Couche 6/7) et le code de réponse HTTP (200, 403, 502, 504).',
        code: `# Couche 7 : résolution DNS puis requête HTTP verbeuse
dig +short cyberland.gem A
curl -svo /dev/null https://cyberland.gem/api/status`,
        accent: 'violet',
      },
    ],
    troubleshootingTitle: 'Identifier instantanément la couche fautive',
    troubleshooting: [
      {
        symptom: 'NO-CARRIER sur ip link / Voyant switch éteint',
        fix: 'Panne Couche 1 (Physique) : câble RJ45 débranché/endommagé, SFP défectueux ou port switch administrativement désactivé (shutdown).',
      },
      {
        symptom: 'Ping 1.1.1.1 OK, mais navigateur affiche « DNS_PROBE_FINISHED »',
        fix: 'Les couches 1 à 3 fonctionnent ! Panne Couche 7 (DNS) : serveur DNS injoignable ou mal configuré dans /etc/resolv.conf ou DHCP.',
      },
      {
        symptom: 'Ping IP OK, mais timeout sur port 443',
        fix: 'Panne Couche 4 (Transport / Pare-feu) : le trafic ICMP passe mais le port TCP 443 est filtré par un pare-feu ou le service web est arrêté.',
      },
    ],
    tableTitle: 'Correspondance complète des 7 couches OSI',
    tableHeaders: ['Couche OSI', 'Unité (PDU) & Équipement', 'Protocoles & Exemples'],
    tableRows: [
      {
        col1: '7 · Application',
        col2: 'Données · Proxy / WAF',
        col3: 'HTTP/HTTPS, DNS, SSH, SMTP, SMB',
      },
      {
        col1: '5–6 · Session & Présentation',
        col2: 'Données · TLS / Encodage',
        col3: 'Chiffrement TLS 1.3, compression gzip/brotli, JSON/UTF-8',
      },
      {
        col1: '4 · Transport',
        col2: 'Segment / Datagramme · Pare-feu L4',
        col3: 'TCP (fiable, ports), UDP (rapide, temps réel), QUIC',
      },
      {
        col1: '3 · Réseau',
        col2: 'Paquet · Routeur',
        col3: 'IPv4, IPv6, ICMP (ping), routage OSPF / BGP',
      },
      {
        col1: '1–2 · Physique & Liaison',
        col2: 'Bits & Trame · Câble / Switch L2',
        col3: 'Ethernet, Wi-Fi 802.11, adresses MAC, ARP, VLAN 802.1Q',
      },
    ],
  },

  9: {
    islandId: 9,
    kicker: 'Guide opérationnel · Docker, Microservices & Durcissement',
    heading: 'Construire, exécuter et sécuriser des conteneurs Docker',
    intro:
      'Un conteneur isole un processus grâce aux namespaces et cgroups Linux sans démarrer d’OS complet. Bien configuré (image légère, utilisateur non-root, réseau privé), il accélère les déploiements tout en réduisant la surface d’attaque.',
    labButtonLabel: 'Ouvrir le Lab Docker live',
    steps: [
      {
        stepTitle: '1. Écrire un Dockerfile Multi-Stage sécurisé (non-root)',
        explanation:
          'Séparez l’étape de compilation de l’image finale minimale et exécutez toujours l’application avec un utilisateur sans privilèges.',
        code: `FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .

FROM node:22-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app ./
USER app
EXPOSE 3000
CMD ["node", "server.js"]`,
        accent: 'sky',
      },
      {
        stepTitle: '2. Construire, lancer et inspecter un conteneur',
        explanation:
          'Limitez la mémoire/CPU et vérifiez les journaux en direct sans jamais monter le socket Docker (/var/run/docker.sock) dans un conteneur applicatif.',
        code: `# Construire l'image taguée
docker build -t cyberland-api:1.0 .

# Lancer avec limites mémoire/CPU et système de fichiers en lecture seule
docker run -d --name api --memory=256m --cpus=0.5 \\
  --read-only -p 127.0.0.1:3000:3000 cyberland-api:1.0

# Suivre l'état et les logs
docker ps && docker logs -f --tail 50 api`,
        accent: 'emerald',
      },
      {
        stepTitle: '3. Orchestrer plusieurs microservices avec Docker Compose',
        explanation:
          'Isolez la base de données dans un réseau interne sans publier son port sur l’hôte, et reliez l’API par son nom de service DNS interne.',
        code: `services:
  api:
    image: cyberland-api:1.0
    ports: ["127.0.0.1:3000:3000"]
    networks: [front, back]
  db:
    image: postgres:16-alpine
    volumes: ["pgdata:/var/lib/postgresql/data"]
    networks: [back] # Jamais exposé sur l'hôte !
networks:
  front: {}
  back: { internal: true }`,
        accent: 'cyan',
      },
      {
        stepTitle: '4. Scanner les vulnérabilités (CVE) avant mise en prod',
        explanation:
          'Intégrez un scanner d’images (Trivy) pour détecter les paquets système vulnérables et les secrets oubliés avant de pousser sur le registre.',
        code: `# Scanner l'image Docker pour bloquer les CVE critiques
trivy image --severity HIGH,CRITICAL --exit-code 1 cyberland-api:1.0`,
        accent: 'amber',
      },
    ],
    troubleshootingTitle: 'Dépannage courant des conteneurs Docker',
    troubleshooting: [
      {
        symptom: 'Le conteneur s’arrête immédiatement (Exited 0 ou 1)',
        fix: 'Un conteneur vit tant que son processus principal (PID 1) reste au premier plan. Inspectez l’erreur exacte avec docker logs <nom> et évitez les démons en arrière-plan.',
      },
      {
        symptom: 'Données perdues après docker rm / mise à jour',
        fix: 'Le système de fichiers d’un conteneur est éphémère. Montez toujours un volume nommé (ex. pgdata:/var/lib/postgresql/data) pour tout état persistant.',
      },
      {
        symptom: 'L’API ne parvient pas à joindre PostgreSQL sur localhost',
        fix: 'Dans un conteneur, localhost désigne le conteneur lui-même ! Utilisez le nom du service Docker Compose (ex. db:5432) sur un réseau bridge partagé.',
      },
    ],
    tableTitle: 'Machine Virtuelle (VM) vs Conteneur Docker',
    tableHeaders: ['Critère', 'Machine Virtuelle (VM)', 'Conteneur (Docker)'],
    tableRows: [
      {
        col1: 'Noyau & Isolation',
        col2: 'OS complet par VM (isolation matérielle via hyperviseur)',
        col3: 'Partage le noyau Linux hôte (namespaces + cgroups)',
      },
      {
        col1: 'Temps de démarrage',
        col2: '30 secondes à 2 minutes',
        col3: 'Moins d’1 seconde',
      },
      {
        col1: 'Empreinte disque / RAM',
        col2: 'Plusieurs Go (OS invité complet)',
        col3: 'Quelques dizaines de Mo (couches partagées)',
      },
      {
        col1: 'Usage privilégié',
        col2: 'OS hétérogènes (Windows/Linux), isolation forte multi-tenant',
        col3: 'Microservices, CI/CD, portabilité dev → prod, Kubernetes',
      },
    ],
  },

  10: {
    islandId: 10,
    kicker: 'Guide opérationnel · Anti-Phishing, MFA & Zero Trust',
    heading: 'Déjouer l’ingénierie sociale et déployer le modèle Zero Trust',
    intro:
      'Plus de 80 % des compromissions débutent par un vol d’identifiants (phishing, AiTM, Wi-Fi piège). La défense moderne combine vigilance humaine, authentification FIDO2 résistante au phishing et architecture Zero Trust.',
    labButtonLabel: 'Ouvrir le Lab Phishing / AiTM',
    steps: [
      {
        stepTitle: '1. Inspecter un domaine suspect avant de cliquer',
        explanation:
          'Lisez toujours une URL de droite à gauche jusqu’au premier « / » : le vrai domaine se trouve juste avant l’extension (.fr, .com, .gem), jamais dans le sous-domaine.',
        code: `# Piège classique de sous-domaine trompeur :
https://cyberland.gem.login-securite.xyz/auth
        ^^^^^^^^^^^^^ ^^^^^^^^^^^^^^^^^^
        Sous-domaine  VRAI domaine contrôlé par l'attaquant !

# Vérification rapide d'enregistrement SPF/DMARC d'un domaine
dig +short TXT cyberland.gem
dig +short TXT _dmarc.cyberland.gem`,
        accent: 'amber',
      },
      {
        stepTitle: '2. Passer du MFA faible (SMS/Push) au MFA FIDO2 / Passkey',
        explanation:
          'Les proxys inverses AiTM (Adversary-in-the-Middle) volent les codes SMS/TOTP et le cookie de session. Seule une clé FIDO2/WebAuthn liée cryptographiquement au vrai domaine bloque l’AiTM.',
        code: `# Classement de résistance des facteurs MFA :
1. FIDO2 / WebAuthn / Passkey -> Résistant au phishing & AiTM (RECOMMANDÉ)
2. Number Matching (App Auth) -> Bloque la fatigue MFA (mais vulnérable AiTM)
3. TOTP 6 chiffres            -> Meilleur que SMS (mais vulnérable AiTM)
4. SMS / Appel vocal          -> Vulnérable SIM Swapping & interception`,
        accent: 'emerald',
      },
      {
        stepTitle: '3. Se protéger sur Wi-Fi public (Evil Twin & MitM)',
        explanation:
          'Un pirate peut diffuser un faux SSID (« Free_WiFi_Aeroport ») pour intercepter les flux ou injecter un faux portail captif. Privilégiez le partage 4G/5G ou un VPN Full-Tunnel.',
        code: `# Règles d'hygiène en mobilité :
- Désactiver la connexion automatique aux Wi-Fi ouverts
- Activer le VPN en Full-Tunnel (AllowedIPs = 0.0.0.0/0)
- Refuser toute alerte navigateur "Certificat invalide / HSTS"
- Utiliser DNS over HTTPS (DoH) pour chiffrer les requêtes DNS`,
        accent: 'cyan',
      },
      {
        stepTitle: '4. Appliquer les 3 principes du Zero Trust (NIST SP 800-207)',
        explanation:
          'Être connecté au câble Ethernet du bureau ne doit plus donner accès à tout le réseau interne : chaque requête est vérifiée en continu.',
        code: `# Les 3 piliers opérationnels Zero Trust :
1. Vérifier explicitement : Identité + MFA + Conformité du poste (EDR)
2. Moindre privilège      : Accès Just-In-Time (JIT) limité au strict rôle
3. Présumer la brèche     : Micro-segmentation réseau + chiffrement interne TLS`,
        accent: 'sky',
      },
    ],
    troubleshootingTitle: 'Réflexes d’urgence face à une attaque d’ingénierie sociale',
    troubleshooting: [
      {
        symptom: 'Notification MFA reçue sans tentative de connexion de votre part',
        fix: 'Attaque par fatigue MFA : un attaquant possède déjà votre mot de passe ! Refusez la demande, signalez au SOC et changez immédiatement votre mot de passe.',
      },
      {
        symptom: 'Un collaborateur a saisi ses identifiants sur un faux portail',
        fix: 'Ne vous contentez pas de changer le mot de passe : révoquez tous les jetons/sessions actifs (Refresh Tokens) et vérifiez l’absence de règles de transfert e-mail malveillantes.',
      },
      {
        symptom: 'Site malveillant affichant pourtant un cadenas HTTPS vert',
        fix: 'Un certificat Let’s Encrypt gratuit prouve uniquement que le tuyau est chiffré, pas que le site est légitime. Vérifiez toujours le nom de domaine exact.',
      },
    ],
    tableTitle: 'Comparatif des défenses contre le vol d’accès',
    tableHeaders: ['Menace', 'Mécanisme d’attaque', 'Contre-mesure efficace'],
    tableRows: [
      {
        col1: 'Phishing classique',
        col2: 'Faux e-mail urgent + domaine typo-squatté',
        col3: 'DMARC p=reject + formation + gestionnaire de mots de passe (ne remplit pas un faux domaine)',
      },
      {
        col1: 'Phishing AiTM (Proxy)',
        col2: 'Relaye le login et vole le cookie de session post-MFA',
        col3: 'Clés FIDO2 / Passkeys + accès conditionnel sur poste géré (Intune/EDR)',
      },
      {
        col1: 'Fatigue MFA',
        col2: 'Spam de notifications Push jusqu’à approbation par erreur',
        col3: 'Number Matching obligatoire + géolocalisation affichée + alerte SOC',
      },
      {
        col1: 'Wi-Fi Evil Twin',
        col2: 'Faux point d’accès ouvert interceptant le trafic',
        col3: 'Partage 4G/5G ou VPN WireGuard Full-Tunnel + HSTS activé',
      },
    ],
  },

  11: {
    islandId: 11,
    kicker: 'Guide opérationnel · Primitives Cryptographiques & TLS',
    heading: 'Choisir la bonne primitive (AES, Asymétrique, Hachage, Signature)',
    intro:
      'En cryptographie, utiliser le mauvais outil (ex. chiffrer des mots de passe au lieu de les hacher, ou utiliser SHA-256 sans sel) crée une faille grave. Voici les standards recommandés en production.',
    labButtonLabel: 'Ouvrir le Lab Crypto & Hachage',
    steps: [
      {
        stepTitle: '1. Chiffrement symétrique authentifié (AES-256-GCM / ChaCha20)',
        explanation:
          'Ultra-rapide et conçu pour les gros volumes (disques, bases, tunnels VPN). Le mode GCM garantit à la fois confidentialité et intégrité.',
        code: `# Chiffrer un fichier en AES-256-CBC + dérivation PBKDF2 avec OpenSSL
openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt \\
  -in rapport.pdf -out rapport.pdf.enc

# Déchiffrer avec la même clé secrète
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 \\
  -in rapport.pdf.enc -out rapport-restaure.pdf`,
        accent: 'sky',
      },
      {
        stepTitle: '2. Cryptographie asymétrique & Signature (Ed25519 / ECDSA)',
        explanation:
          'La clé publique est diffusée librement ; la clé privée reste secrète. Permet d’échanger une clé de session (ECDH) ou de signer des commits, binaires et certificats.',
        code: `# Générer une paire de clés moderne Ed25519
ssh-keygen -t ed25519 -C "admin@cyberland.gem" -f ~/.ssh/id_cyberland

# Vérifier l'empreinte d'un fichier téléchargé (intégrité SHA-256)
sha256sum cyberland-installer.tar.gz`,
        accent: 'emerald',
      },
      {
        stepTitle: '3. Hacher les mots de passe avec sel unique (Argon2id)',
        explanation:
          'Un mot de passe ne doit JAMAIS être chiffré (réversible) ni haché avec MD5/SHA-1/SHA-256 simple (trop rapides sur GPU). Utilisez Argon2id ou bcrypt avec un sel aléatoire par utilisateur.',
        code: `# Exemple de hash Argon2id stocké en base de données :
$argon2id$v=19$m=65536,t=3,p=4$c2FsdF91bmlxdWVfMTIz$8f9aK2...
# m=64 Mo RAM, t=3 itérations : résistant aux attaques GPU & tables arc-en-ciel`,
        accent: 'violet',
      },
      {
        stepTitle: '4. Comprendre le chiffrement hybride de TLS 1.3 (HTTPS)',
        explanation:
          'TLS combine le meilleur des deux mondes : asymétrique pour vérifier l’identité du serveur et négocier une clé éphémère (Perfect Forward Secrecy), puis symétrique AES-GCM pour tout le trafic.',
        code: `# Vérifier la version TLS et la suite cryptographique négociée
openssl s_client -connect cyberland.gem:443 -tls1_3 </dev/null 2>/dev/null \\
  | grep -E "Protocol|Cipher|Verify return code"`,
        accent: 'cyan',
      },
    ],
    troubleshootingTitle: 'Erreurs cryptographiques fatales à éviter absolument',
    troubleshooting: [
      {
        symptom: 'Mots de passe stockés avec SHA-256 sans sel',
        fix: 'Un GPU moderne teste des milliards de empreintes SHA-256 par seconde et deux utilisateurs ayant le même mot de passe auront le même hash. Migrez vers Argon2id ou bcrypt.',
      },
      {
        symptom: 'Clé privée commitée par erreur dans Git',
        fix: 'Supprimer le fichier dans un commit ultérieur ne suffit pas : l’historique Git conserve la clé. Révoquez immédiatement le certificat/clé, générez une nouvelle paire et purgez l’historique.',
      },
      {
        symptom: 'Erreur navigateur ERR_CERT_DATE_INVALID',
        fix: 'Le certificat TLS est expiré (ou l’horloge système du client est déréglée). Automatisez le renouvellement avec Certbot / ACME (Let’s Encrypt) et surveillez la date d’expiration à J-30.',
      },
    ],
    tableTitle: 'Quelle primitive cryptographique pour quel besoin ?',
    tableHeaders: ['Besoin métier', 'Algorithme recommandé', 'À bannir en production'],
    tableRows: [
      {
        col1: 'Chiffrer un disque / fichier / flux',
        col2: 'AES-256-GCM ou ChaCha20-Poly1305',
        col3: 'DES, 3DES, RC4, AES en mode ECB',
      },
      {
        col1: 'Stocker des mots de passe en base',
        col2: 'Argon2id (idéal) ou bcrypt / scrypt',
        col3: 'Texte clair, Base64, MD5, SHA-1, SHA-256 nu',
      },
      {
        col1: 'Signer un certificat / clé SSH / JWT',
        col2: 'Ed25519, ECDSA (P-256), RSA-2048/4096 (RS256)',
        col3: 'RSA-1024, signature SHA-1, JWT alg:none',
      },
      {
        col1: 'Vérifier l’intégrité d’un téléchargement',
        col2: 'SHA-256 ou SHA-512 (+ signature GPG)',
        col3: 'MD5 ou CRC32 pour un contrôle de sécurité',
      },
    ],
  },

  12: {
    islandId: 12,
    kicker: 'Guide opérationnel · Pipelines DevSecOps & Déploiement Sans Coupure',
    heading: 'Automatiser CI/CD, sécuriser le pipeline et réussir ses Rollbacks',
    intro:
      'Un pipeline CI/CD moderne transforme chaque commit validé en livraison reproductible et auditable. Il bloque automatiquement bugs et vulnérabilités avant la mise en production et garantit un retour arrière en quelques secondes.',
    labButtonLabel: 'Ouvrir le Lab Banc CI/CD live',
    steps: [
      {
        stepTitle: '1. Structurer un pipeline CI (Lint → Tests → SAST → Build)',
        explanation:
          'Chaque Pull Request déclenche automatiquement les vérifications : un seul échec (test unitaire, faille critique ou secret détecté) bloque la fusion sur main.',
        code: `# Exemple workflow GitHub Actions (.github/workflows/ci.yml)
jobs:
  verify-and-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run lint && npm test
      - run: docker build -t registry.gem/api:\${{ github.sha }} .
      - run: trivy image --exit-code 1 --severity CRITICAL registry.gem/api:\${{ github.sha }}`,
        accent: 'sky',
      },
      {
        stepTitle: '2. Protéger les secrets et la chaîne d’approvisionnement',
        explanation:
          'Ne stockez jamais de clés API dans le code source. Injectez les secrets via le coffre CI/CD (OIDC sans secret statique) et détectez les fuites dès le commit (gitleaks).',
        code: `# Bloquer tout secret avant même le push (hook pre-commit)
gitleaks detect --source . --verbose

# Dans le pipeline CD : authentification OIDC éphémère vers le Cloud
# (aucune clé AWS/Azure longue durée stockée dans le dépôt)`,
        accent: 'emerald',
      },
      {
        stepTitle: '3. Déployer progressivement en Canary (10 % → 50 % → 100 %)',
        explanation:
          'Exposez la nouvelle version à une petite fraction du trafic réel tout en surveillant taux d’erreurs HTTP 5xx et latence p95.',
        code: `# Routage pondéré progressif (ex. Nginx / Ingress Controller)
Étape 1 (Canary 10 %) : 90 % Blue (v1.4) | 10 % Green (v1.5) -> Observer 10 min
Étape 2 (Canary 50 %) : 50 % Blue (v1.4) | 50 % Green (v1.5) -> Vérifier métriques
Étape 3 (Promote)     : 100 % Green (v1.5) · Blue conservé 24h en secours`,
        accent: 'cyan',
      },
      {
        stepTitle: '4. Déclencher un Rollback instantané en cas d’anomalie',
        explanation:
          'Si le taux d’erreurs dépasse le seuil (ex. > 1 % HTTP 500), basculez aussitôt vers la révision précédente immuable sans attendre un nouveau build.',
        code: `# Rollback immédiat sur Kubernetes ou bascule Load Balancer Blue/Green
kubectl rollout undo deployment/cyberland-api
kubectl rollout status deployment/cyberland-api

# Ne jamais réutiliser le tag ":latest" — toujours versionner par SHA Git`,
        accent: 'amber',
      },
    ],
    troubleshootingTitle: 'Incidents fréquents en CI/CD et remèdes immédiats',
    troubleshooting: [
      {
        symptom: '« Ça marchait sur ma machine » mais échoue en CI',
        fix: 'Verrouillez exactement les versions (npm ci + package-lock.json + version Node/image Docker figée) pour garantir des builds 100 % déterministes.',
      },
      {
        symptom: 'Rollback cassé par une migration de base de données',
        fix: 'Appliquez le motif Expand-and-Contract : n’effacez jamais une colonne utilisée par la version Blue tant que la version Green n’est pas stabilisée à 100 %.',
      },
      {
        symptom: 'Pipeline trop lent (> 25 minutes) contourné par l’équipe',
        fix: 'Parallélisez lint, tests unitaires et scans de sécurité, et activez le cache des dépendances et des couches Docker.',
      },
    ],
    tableTitle: 'Comparatif des stratégies de déploiement CD',
    tableHeaders: ['Stratégie', 'Fonctionnement', 'Avantage & Limite'],
    tableRows: [
      {
        col1: 'Recreate',
        col2: 'Arrête l’ancienne version puis démarre la nouvelle',
        col3: 'Simple, mais provoque une coupure de service (à éviter en prod)',
      },
      {
        col1: 'Rolling Update',
        col2: 'Remplace les instances une par une progressivement',
        col3: 'Zéro coupure sans doubler le coût, mais Rollback plus lent',
      },
      {
        col1: 'Blue / Green',
        col2: 'Deux environnements complets ; bascule instantanée du routeur',
        col3: 'Rollback en 1 seconde, mais double temporairement l’infrastructure',
      },
      {
        col1: 'Canary',
        col2: 'Expose la nouveauté à 5–10 % des utilisateurs sous métriques',
        col3: 'Limite drastiquement le rayon d’impact d’un bug en production',
      },
    ],
  },
};
