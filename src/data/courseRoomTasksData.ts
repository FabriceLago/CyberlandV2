import { ISLANDS } from './courseData';
import { ADVANCED_COURSE_GUIDES } from './advancedCoursesData';

export interface RoomTaskItem {
  id: string;
  taskNumber: number;
  title: string;
  question: string;
  placeholder: string;
  acceptedAnswers: string[];
  hint1: string;
  hint2: string;
  xpReward: number;
  /** Optional quick-choice chips if the learner wants structured format guidance */
  formatExample?: string;
}

const CUSTOM_ROOM_TASKS: Record<number, RoomTaskItem[]> = {
  32: [
    {
      id: 'c32-t1',
      taskNumber: 1,
      title: 'Tâche 1 · Identifier l’IP source du Password Spraying (SigninLogs)',
      question:
        'Dans le simulateur Sentinel/Defender XDR (table SigninLogs), quelle adresse IP publique mène le Password Spraying puis réussit une connexion sur claire.dupont@cyberland.fr ?',
      placeholder: 'Ex. 185.x.x.x',
      acceptedAnswers: ['185.220.101.47'],
      hint1: 'Exécutez le modèle KQL « 1. Password Spraying (SigninLogs) » dans l’onglet Advanced Hunting.',
      hint2: 'L’adresse IP commence par 185.220.101.__ (elle réapparaît ensuite comme serveur C2).',
      xpReward: 25,
      formatExample: 'IPv4 (xxx.xxx.xxx.xxx)',
    },
    {
      id: 'c32-t2',
      taskNumber: 2,
      title: 'Tâche 2 · Table Defender XDR des processus PowerShell encodés',
      question:
        'Quelle table KQL de Microsoft Defender for Endpoint permet de chasser l’exécution de « powershell.exe -enc » lancé depuis WINWORD.EXE ?',
      placeholder: 'Nom exact de la table KQL',
      acceptedAnswers: ['deviceprocessevents'],
      hint1: 'Son nom commence par Device... et trace les créations de processus.',
      hint2: 'Réponse attendue : DeviceProcessEvents.',
      xpReward: 25,
      formatExample: 'Table KQL Defender XDR',
    },
    {
      id: 'c32-t3',
      taskNumber: 3,
      title: 'Tâche 3 · Nom du poste compromis à isoler en EDR (INC-4082)',
      question:
        'Quel est le nom exact de la machine Windows compromise dans l’incident unifié INC-4082 qu’il faut placer en Full Isolation EDR ?',
      placeholder: 'Ex. WKS-...',
      acceptedAnswers: ['wks-fin-04'],
      hint1: 'Consultez la table DeviceProcessEvents ou l’onglet 2 (Incident INC-4082 & Defender XDR).',
      hint2: 'C’est un poste de l’équipe Finance : WKS-FIN-04.',
      xpReward: 25,
      formatExample: 'Hostname (XXX-XXX-00)',
    },
    {
      id: 'c32-t4',
      taskNumber: 4,
      title: 'Tâche 4 · Classification finale SOC de l’incident confirmé',
      question:
        'Une fois le Playbook SOAR Logic App exécuté sur une intrusion confirmée, quelle classification Sentinel exacte faut-il sélectionner à la clôture ?',
      placeholder: 'Ex. TruePositive',
      acceptedAnswers: ['truepositive', 'true positive', 'truepositive - compromised'],
      hint1: 'Une attaque réelle confirmée n’est ni FalsePositive ni BenignPositive.',
      hint2: 'Réponse attendue : TruePositive.',
      xpReward: 25,
      formatExample: 'Classification Sentinel',
    },
  ],
  44: [
    {
      id: 'c44-t1',
      taskNumber: 1,
      title: 'Tâche 1 · Outil CLI pour valider local_rules.xml sans redémarrer',
      question:
        'Quel binaire Wazuh exécute-t-on pour tester un log brut contre les decoders et local_rules.xml avant tout redémarrage du Manager ?',
      placeholder: 'Nom de la commande',
      acceptedAnswers: ['wazuh-logtest', '/var/ossec/bin/wazuh-logtest'],
      hint1: 'Il se trouve dans /var/ossec/bin/ et son nom se termine par -logtest.',
      hint2: 'Réponse attendue : wazuh-logtest.',
      xpReward: 25,
      formatExample: 'Commande CLI Wazuh',
    },
    {
      id: 'c44-t2',
      taskNumber: 2,
      title: 'Tâche 2 · Chemin du webshell détecté par FIM (syscheck)',
      question:
        'Dans le simulateur Wazuh (onglet FIM & SCA), quel chemin complet de fichier PHP malveillant a été créé sur SRV-WEB-DMZ ?',
      placeholder: '/var/www/...',
      acceptedAnswers: ['/var/www/html/shell.php', 'shell.php'],
      hint1: 'Ouvrez l’onglet 3 (FIM & SCA) ou l’alerte Rule 554 (level 13).',
      hint2: 'Il se trouve dans /var/www/html/ et s’appelle shell.php.',
      xpReward: 25,
      formatExample: 'Chemin absolu Linux',
    },
    {
      id: 'c44-t3',
      taskNumber: 3,
      title: 'Tâche 3 · Identifiant de la règle personnalisée SSH Brute Force',
      question:
        'Quel ID de règle XML (plage personnalisée ≥ 100000) corrèle 6 échecs SSH en 60 secondes dans le simulateur Wazuh ?',
      placeholder: 'Ex. 100xxx',
      acceptedAnswers: ['100105'],
      hint1: 'Regardez le bloc <rule id="..."> dans l’onglet 2 (local_rules.xml).',
      hint2: 'L’identifiant exact est 100105 (level 12, MITRE T1110).',
      xpReward: 25,
      formatExample: 'Nombre à 6 chiffres',
    },
    {
      id: 'c44-t4',
      taskNumber: 4,
      title: 'Tâche 4 · Commande Active Response qui bannit l’IP via iptables',
      question:
        'Quel nom d’exécutable Active Response configuré dans ossec.conf permet de bloquer automatiquement l’IP attaquante sur le pare-feu Linux ?',
      placeholder: 'Ex. firewall-...',
      acceptedAnswers: ['firewall-drop'],
      hint1: 'Il s’agit de la commande standard Wazuh pour insérer une règle DROP dans iptables.',
      hint2: 'Réponse attendue : firewall-drop.',
      xpReward: 25,
      formatExample: 'Nom de commande ossec.conf',
    },
  ],
  33: [
    {
      id: 'c33-t1',
      taskNumber: 1,
      title: 'Tâche 1 · Valider la syntaxe suricata.yaml & local.rules',
      question: 'Quelle commande vérifie la validité de toutes les règles Suricata avant rechargement ?',
      placeholder: 'Ex. suricata ...',
      acceptedAnswers: ['suricata -t', 'suricata -t -c /etc/suricata/suricata.yaml'],
      hint1: 'Elle utilise l’option de test -T.',
      hint2: 'Réponse attendue : suricata -T.',
      xpReward: 20,
    },
    {
      id: 'c33-t2',
      taskNumber: 2,
      title: 'Tâche 2 · Action IPS Inline pour bloquer un paquet',
      question: 'Quel mot-clé remplace « alert » en début de règle Suricata pour bloquer le trafic en mode IPS inline ?',
      placeholder: 'alert / drop / pass',
      acceptedAnswers: ['drop'],
      hint1: 'En mode IDS on utilise alert ; en mode IPS on détruit silencieusement le paquet.',
      hint2: 'Réponse attendue : drop.',
      xpReward: 20,
    },
    {
      id: 'c33-t3',
      taskNumber: 3,
      title: 'Tâche 3 · Champ de pivot unique dans eve.json',
      question: 'Quel champ JSON relie l’alerte, la requête DNS, TLS et HTTP d’une même session dans eve.json ?',
      placeholder: 'Ex. flow_...',
      acceptedAnswers: ['flow_id'],
      hint1: 'C’est l’identifiant numérique unique du flux réseau.',
      hint2: 'Réponse attendue : flow_id.',
      xpReward: 20,
    },
  ],
  13: [
    {
      id: 'c13-t1',
      taskNumber: 1,
      title: 'Tâche 1 · Filtre Wireshark sur une adresse IP source ou destination',
      question: 'Quel filtre d’affichage Wireshark isole tout le trafic lié à l’IP 192.168.1.50 ?',
      placeholder: 'ip.addr == ...',
      acceptedAnswers: ['ip.addr == 192.168.1.50', 'ip.addr==192.168.1.50'],
      hint1: 'Utilisez le champ ip.addr suivi de ==.',
      hint2: 'Réponse attendue : ip.addr == 192.168.1.50.',
      xpReward: 20,
    },
    {
      id: 'c13-t2',
      taskNumber: 2,
      title: 'Tâche 2 · Port par défaut du protocole DNS',
      question: 'Sur quel numéro de port UDP/TCP standard les requêtes DNS circulent-elles ?',
      placeholder: 'Numéro de port',
      acceptedAnswers: ['53'],
      hint1: 'C’est un port well-known inférieur à 100.',
      hint2: 'Réponse attendue : 53.',
      xpReward: 20,
    },
    {
      id: 'c13-t3',
      taskNumber: 3,
      title: 'Tâche 3 · Séquence du 3-Way Handshake TCP',
      question: 'Quels sont les 3 drapeaux échangés dans l’ordre lors de l’établissement d’une session TCP ?',
      placeholder: 'SYN, ..., ...',
      acceptedAnswers: ['syn, syn-ack, ack', 'syn syn-ack ack', 'syn/syn-ack/ack', 'syn -> syn-ack -> ack'],
      hint1: 'Le client initie avec SYN, le serveur répond avec SYN-ACK.',
      hint2: 'Réponse attendue : SYN, SYN-ACK, ACK.',
      xpReward: 20,
    },
  ],
  31: [
    {
      id: 'c31-t1',
      taskNumber: 1,
      title: 'Tâche 1 · Protocole d’authentification par tickets dans Active Directory',
      question: 'Quel protocole d’authentification (port 88) utilise TGT et TGS dans Active Directory ?',
      placeholder: 'Nom du protocole',
      acceptedAnswers: ['kerberos'],
      hint1: 'Son nom vient du chien à trois têtes de la mythologie.',
      hint2: 'Réponse attendue : Kerberos.',
      xpReward: 20,
    },
    {
      id: 'c31-t2',
      taskNumber: 2,
      title: 'Tâche 2 · Niveau de Tier réservé aux Contrôleurs de Domaine',
      question: 'Dans le modèle Active Directory Tiering, à quel Tier appartiennent les Domain Controllers et Domain Admins ?',
      placeholder: 'Tier ?',
      acceptedAnswers: ['tier 0', 'tier0', '0'],
      hint1: 'C’est le niveau le plus critique au sommet de la pyramide.',
      hint2: 'Réponse attendue : Tier 0.',
      xpReward: 20,
    },
    {
      id: 'c31-t3',
      taskNumber: 3,
      title: 'Tâche 3 · Solution Microsoft de rotation des mots de passe admin locaux',
      question: 'Quel acronyme désigne la fonctionnalité Windows qui génère un mot de passe administrateur local unique par poste ?',
      placeholder: '4 lettres',
      acceptedAnswers: ['laps', 'windows laps'],
      hint1: 'Local Administrator Password Solution.',
      hint2: 'Réponse attendue : LAPS.',
      xpReward: 20,
    },
  ],
  34: [
    {
      id: 'c34-t1',
      taskNumber: 1,
      title: 'Tâche 1 · Event ID Sysmon de création de processus',
      question: 'Quel Event ID Sysmon enregistre chaque lancement de processus avec sa ligne de commande et son parent ?',
      placeholder: 'Chiffre',
      acceptedAnswers: ['1', 'event id 1', 'id 1'],
      hint1: 'C’est le tout premier Event ID de Sysmon.',
      hint2: 'Réponse attendue : 1.',
      xpReward: 20,
    },
    {
      id: 'c34-t2',
      taskNumber: 2,
      title: 'Tâche 2 · Processus Windows ciblé pour le dump d’identifiants',
      question: 'Quel processus système critique Windows (surveillé par Sysmon Event ID 10) stocke les secrets d’authentification en mémoire ?',
      placeholder: 'Nom du processus',
      acceptedAnswers: ['lsass', 'lsass.exe'],
      hint1: 'Local Security Authority Subsystem Service.',
      hint2: 'Réponse attendue : lsass.exe.',
      xpReward: 20,
    },
    {
      id: 'c34-t3',
      taskNumber: 3,
      title: 'Tâche 3 · Event ID Sysmon des requêtes DNS',
      question: 'Quel Event ID Sysmon trace les résolutions DNS effectuées par chaque processus ?',
      placeholder: 'Nombre',
      acceptedAnswers: ['22', 'event id 22', 'id 22'],
      hint1: 'Il se situe entre 20 et 25.',
      hint2: 'Réponse attendue : 22.',
      xpReward: 20,
    },
  ],
  36: [
    {
      id: 'c36-t1',
      taskNumber: 1,
      title: 'Tâche 1 · IP des métadonnées Cloud ciblée par SSRF',
      question: 'Quelle adresse IP link-local (IMDS) est la cible classique d’une faille SSRF dans le Cloud ?',
      placeholder: '169.254.x.x',
      acceptedAnswers: ['169.254.169.254'],
      hint1: 'C’est une adresse de la plage APIPA 169.254.0.0/16.',
      hint2: 'Réponse attendue : 169.254.169.254.',
      xpReward: 20,
    },
    {
      id: 'c36-t2',
      taskNumber: 2,
      title: 'Tâche 2 · Attribut de cookie qui empêche le vol via XSS',
      question: 'Quel drapeau de cookie empêche JavaScript (document.cookie) de lire le jeton de session ?',
      placeholder: 'Attribut Set-Cookie',
      acceptedAnswers: ['httponly'],
      hint1: 'Il indique que le cookie ne transite que via HTTP et jamais dans le DOM JS.',
      hint2: 'Réponse attendue : HttpOnly.',
      xpReward: 20,
    },
    {
      id: 'c36-t3',
      taskNumber: 3,
      title: 'Tâche 3 · Défense définitive contre les injections SQL',
      question: 'Quelle technique côté serveur sépare le code SQL des données utilisateur via des paramètres liés (?) ?',
      placeholder: 'Ex. Requête préparée / Prepared Statement',
      acceptedAnswers: ['requete preparee', 'requetes preparees', 'prepared statement', 'prepared statements', 'requete parametree', 'requetes parametrees'],
      hint1: 'On parle de requête préparée ou paramétrée.',
      hint2: 'Réponse attendue : Requête préparée (ou Prepared Statement).',
      xpReward: 20,
    },
  ],
};

function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function verifyRoomTaskAnswer(task: RoomTaskItem, input: string): boolean {
  const norm = normalizeAnswer(input);
  if (!norm) return false;
  return task.acceptedAnswers.some((ans) => normalizeAnswer(ans) === norm);
}

/**
 * Returns deterministic, course-authentic granular Room Tasks for ANY of the 44 courses.
 */
export function getRoomTasksForIsland(islandId: number): RoomTaskItem[] {
  if (CUSTOM_ROOM_TASKS[islandId]) {
    return CUSTOM_ROOM_TASKS[islandId];
  }

  const island = ISLANDS.find((i) => i.id === islandId);
  if (!island) return [];

  const guide = ADVANCED_COURSE_GUIDES[islandId];
  const takeaway0 = island.keyTakeaways[0];
  const takeaway1 = island.keyTakeaways[1];
  const primaryNotion = island.notions[0] ?? island.category;

  // Build 3 crisp, verifiable tasks grounded in the course's real concepts
  const cleanTerm0 = (takeaway0?.term ?? primaryNotion).split(/[(&/·:]/)[0].trim();
  const cleanTerm1 = (takeaway1?.term ?? island.notions[1] ?? island.badgeTitle)
    .split(/[(&/·:]/)[0]
    .trim();

  const tasks: RoomTaskItem[] = [
    {
      id: `c${islandId}-t1`,
      taskNumber: 1,
      title: `Tâche 1 · Notion clé du module`,
      question: takeaway0
        ? `Dans ce module, quel concept correspond à la définition suivante : « ${takeaway0.detail.slice(0, 145)}${takeaway0.detail.length > 145 ? '…' : ''} » ?`
        : `Quel est le concept central étudié dans le cours « ${island.title} » ?`,
      placeholder: 'Saisir le terme clé (voir Points clés du cours)',
      acceptedAnswers: Array.from(
        new Set([
          cleanTerm0,
          takeaway0?.term ?? primaryNotion,
          primaryNotion,
          ...cleanTerm0.split(' ').filter((w) => w.length >= 4),
        ])
      ),
      hint1: `Regardez le 1er point clé du cours (${island.notions[0] ?? island.category}).`,
      hint2: `Réponse attendue : ${cleanTerm0}.`,
      xpReward: 20,
      formatExample: `Mot-clé du cours`,
    },
    {
      id: `c${islandId}-t2`,
      taskNumber: 2,
      title: `Tâche 2 · Mécanisme opérationnel & défense`,
      question: takeaway1
        ? `Quel mécanisme ou bonne pratique répond à ce principe : « ${takeaway1.detail.slice(0, 145)}${takeaway1.detail.length > 145 ? '…' : ''} » ?`
        : `Quelle catégorie opérationnelle couvre ce module ?`,
      placeholder: 'Saisir le terme exact',
      acceptedAnswers: Array.from(
        new Set([
          cleanTerm1,
          takeaway1?.term ?? island.category,
          island.category,
          ...cleanTerm1.split(' ').filter((w) => w.length >= 4),
        ])
      ),
      hint1: `Consultez le 2e point clé ou les étapes pratiques du guide.`,
      hint2: `Réponse attendue : ${cleanTerm1}.`,
      xpReward: 20,
      formatExample: `Terme technique`,
    },
    {
      id: `c${islandId}-t3`,
      taskNumber: 3,
      title: `Tâche 3 · Validation terrain & Flag de fin de Room`,
      question: guide
        ? `Après avoir lu les ${guide.steps.length} étapes et pratiqué le labo associé, validez le flag de maîtrise de la room au format CYBERLAND{${island.slug}} :`
        : `Après avoir complété le schéma animé et la fiche du cours, saisissez le flag de validation au format CYBERLAND{${island.slug}} :`,
      placeholder: `CYBERLAND{${island.slug}}`,
      acceptedAnswers: [`cyberland{${island.slug}}`, island.slug],
      hint1: `Le flag suit la syntaxe CYBERLAND{slug-du-cours}.`,
      hint2: `Copiez exactement : CYBERLAND{${island.slug}}`,
      xpReward: 20,
      formatExample: 'CYBERLAND{...}',
    },
  ];

  return tasks;
}
