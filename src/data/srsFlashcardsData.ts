export interface SrsFlashcard {
  id: string;
  deckId: 'ports' | 'kql' | 'wazuh' | 'ad' | 'linux-net' | 'mitre';
  courseId: number;
  front: string;
  back: string;
  example?: string;
}

export interface SrsDeckMeta {
  id: SrsFlashcard['deckId'];
  title: string;
  subtitle: string;
  courseIds: number[];
}

export interface SrsCardProgress {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number; // epoch ms
}

export type SrsRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export const SRS_DECKS: SrsDeckMeta[] = [
  {
    id: 'ports',
    title: 'Ports TCP/UDP & Réseau',
    subtitle: 'OSI, TCP/UDP, DNS, DHCP, TLS, CIDR & VLAN',
    courseIds: [1, 3, 5, 7, 10],
  },
  {
    id: 'kql',
    title: 'KQL, Sentinel & Defender XDR',
    subtitle: 'Opérateurs KQL, tables SecurityEvent, SigninLogs, DeviceProcessEvents',
    courseIds: [32],
  },
  {
    id: 'wazuh',
    title: 'Wazuh SIEM & XDR',
    subtitle: 'Agents 1514/1515, decoders, rules XML, FIM, SCA & Active Response',
    courseIds: [44],
  },
  {
    id: 'ad',
    title: 'Active Directory & Windows Events',
    subtitle: 'Event IDs 4624/4672/4768/4769/4662, Kerberoasting, DCSync, Tiering',
    courseIds: [31, 38],
  },
  {
    id: 'linux-net',
    title: 'Linux, Pare-feu & Cisco IOS',
    subtitle: 'Commandes CLI, systemd, iptables/nftables, ACL & OSPF/BGP',
    courseIds: [13, 28, 29],
  },
  {
    id: 'mitre',
    title: 'MITRE ATT&CK & Incident Response',
    subtitle: 'Tactiques TA0001–TA0040, Sigma, YARA, DFIR & confinement SOC',
    courseIds: [24, 33, 35],
  },
];

export const SRS_FLASHCARDS: SrsFlashcard[] = [
  // Ports & Réseau
  {
    id: 'p1',
    deckId: 'ports',
    courseId: 3,
    front: 'Quels ports TCP/UDP sont utilisés par DNS, SSH, HTTPS et SMB ?',
    back: 'DNS = 53 (UDP requêtes / TCP transferts de zone), SSH = 22/TCP, HTTPS = 443/TCP, SMB = 445/TCP.',
    example: 'ss -tulpn | grep -E ":(22|53|443|445)"',
  },
  {
    id: 'p2',
    deckId: 'ports',
    courseId: 5,
    front: 'Quelle est la séquence exacte du 3-Way Handshake TCP ?',
    back: 'Client → SYN → Serveur → SYN-ACK → Client → ACK (établissement de connexion fiable couche 4).',
  },
  {
    id: 'p3',
    deckId: 'ports',
    courseId: 7,
    front: 'Combien d’adresses IP hôtes utilisables contient un sous-réseau /26 ?',
    back: '62 hôtes utilisables (64 adresses totales : 2⁶ - 2, en retirant l’adresse réseau et le broadcast). Masque : 255.255.255.192.',
  },
  {
    id: 'p4',
    deckId: 'ports',
    courseId: 10,
    front: 'Quelle est la différence entre un port Access et un port Trunk (802.1Q) sur un switch ?',
    back: 'Access transporte un seul VLAN non tagué vers un poste ; Trunk transporte plusieurs VLANs simultanément avec un tag 802.1Q (4 octets).',
  },
  {
    id: 'p5',
    deckId: 'ports',
    courseId: 4,
    front: 'Quelles sont les 4 étapes de l’attribution d’une IP en DHCP (DORA) ?',
    back: 'Discover (broadcast client) → Offer (serveur) → Request (client) → Acknowledge (serveur). Ports UDP 67 (serveur) et 68 (client).',
  },
  {
    id: 'p6',
    deckId: 'ports',
    courseId: 14,
    front: 'Quel enregistrement DNS permet de valider l’expéditeur d’un email contre le spoofing ?',
    back: 'SPF (IP autorisées), DKIM (signature cryptographique du corps/en-têtes) et DMARC (politique p=reject/quarantine + alignement).',
  },

  // KQL & Sentinel
  {
    id: 'k1',
    deckId: 'kql',
    courseId: 32,
    front: 'Quelle table Microsoft Defender XDR contient les lancements de processus (ex. powershell.exe) ?',
    back: 'DeviceProcessEvents (colonnes clés : FileName, ProcessCommandLine, InitiatingProcessFileName, AccountName).',
    example: 'DeviceProcessEvents | where FileName =~ "powershell.exe" and ProcessCommandLine has "-enc"',
  },
  {
    id: 'k2',
    deckId: 'kql',
    courseId: 32,
    front: 'En KQL, quelle est la différence entre == et =~ ?',
    back: '== effectue une comparaison exacte sensible à la casse ; =~ effectue une comparaison insensible à la casse (recommandée pour les noms de processus Windows).',
  },
  {
    id: 'k3',
    deckId: 'kql',
    courseId: 32,
    front: 'Comment regrouper et compter des échecs de connexion par IP source sur une fenêtre de 10 minutes en KQL ?',
    back: 'Utiliser summarize count() by IPAddress, bin(TimeGenerated, 10m).',
    example: 'SigninLogs | where ResultType != "0" | summarize Fails=count() by IPAddress, bin(TimeGenerated, 10m) | where Fails >= 10',
  },
  {
    id: 'k4',
    deckId: 'kql',
    courseId: 32,
    front: 'Quelle table Microsoft Sentinel stocke les connexions Entra ID (voyage impossible, MFA, IP) ?',
    back: 'SigninLogs (et AADNonInteractiveUserSignInLogs pour les jetons/apps en arrière-plan).',
  },
  {
    id: 'k5',
    deckId: 'kql',
    courseId: 32,
    front: 'Comment enrichir une requête KQL avec les indicateurs de compromission (IoC) de Sentinel ?',
    back: 'Faire une jointure (join kind=inner) avec la table ThreatIntelligenceIndicator sur NetworkIP ou DomainName.',
  },
  {
    id: 'k6',
    deckId: 'kql',
    courseId: 32,
    front: 'Quel service Azure exécute les Playbooks SOAR automatisés de Microsoft Sentinel ?',
    back: 'Azure Logic Apps (déclenchés par une Automation Rule Sentinel pour isoler une machine Defender ou révoquer une session Entra ID).',
  },

  // Wazuh SIEM
  {
    id: 'w1',
    deckId: 'wazuh',
    courseId: 44,
    front: 'Quels ports réseau utilisent les agents Wazuh pour l’enrôlement et l’envoi d’événements ?',
    back: '1515/TCP pour l’enrôlement sécurisé (wazuh-authd) et 1514/TCP (ou UDP) pour la télémétrie chiffrée vers wazuh-remoted.',
  },
  {
    id: 'w2',
    deckId: 'wazuh',
    courseId: 44,
    front: 'Quel outil CLI Wazuh permet de tester un décodeur et une règle XML sur un log brut sans redémarrer le manager ?',
    back: 'wazuh-logtest (/var/ossec/bin/wazuh-logtest). Il affiche Phase 1 (pre-decoding), Phase 2 (decoding) et Phase 3 (rule matching).',
  },
  {
    id: 'w3',
    deckId: 'wazuh',
    courseId: 44,
    front: 'Dans quel fichier personnalise-t-on les règles de détection Wazuh afin qu’elles survivent aux mises à jour ?',
    back: '/var/ossec/etc/rules/local_rules.xml (avec des IDs personnalisés compris entre 100000 et 120000).',
  },
  {
    id: 'w4',
    deckId: 'wazuh',
    courseId: 44,
    front: 'À quoi sert le module Syscheck (FIM) dans Wazuh ?',
    back: 'File Integrity Monitoring : détecte en temps réel (realtime="yes" / whodata="yes") la création, modification ou suppression de fichiers critiques (/etc/passwd, /etc/ssh/sshd_config).',
  },
  {
    id: 'w5',
    deckId: 'wazuh',
    courseId: 44,
    front: 'Comment déclencher une règle de corrélation brute-force dans Wazuh (ex. 8 échecs en 60s) ?',
    back: 'Avec les attributs frequency="8" timeframe="60" et <if_matched_sid> pointant vers l’ID de la règle d’échec unitaire, combinés à <same_source_ip />.',
  },
  {
    id: 'w6',
    deckId: 'wazuh',
    courseId: 44,
    front: 'Quelle fonctionnalité Wazuh permet de bloquer automatiquement une IP attaquante via firewall-drop ?',
    back: 'Active Response (configurée dans ossec.conf avec <active-response>, commande firewall-drop, <rules_id> et <timeout>).',
  },

  // Active Directory & Windows Events
  {
    id: 'a1',
    deckId: 'ad',
    courseId: 31,
    front: 'Que signifient les Event IDs Windows Security 4624, 4625 et 4672 ?',
    back: '4624 = Ouverture de session réussie, 4625 = Échec d’ouverture de session, 4672 = Privilèges spéciaux assignés à une nouvelle session (Admin).',
  },
  {
    id: 'a2',
    deckId: 'ad',
    courseId: 38,
    front: 'Quel Event ID et quel type de chiffrement révèlent une attaque Kerberoasting ?',
    back: 'Event ID 4769 (Demande de ticket de service TGS) avec TicketEncryptionType = 0x17 (RC4-HMAC) en rafale vers des comptes SPN.',
  },
  {
    id: 'a3',
    deckId: 'ad',
    courseId: 38,
    front: 'Quel Event ID détecte une attaque DCSync sur un contrôleur de domaine ?',
    back: 'Event ID 4662 sur l’objet domaine avec les GUIDs étendus DS-Replication-Get-Changes (1131f6aa-...) et Get-Changes-All (1131f6ad-...) depuis un compte non-DC.',
  },
  {
    id: 'a4',
    deckId: 'ad',
    courseId: 31,
    front: 'Quel groupe Active Directory protège un compte admin contre NTLM, DES/RC4 et la mise en cache d’identifiants ?',
    back: 'Le groupe natif « Protected Users » (force Kerberos AES, durée TGT réduite à 4h, désactive la délégation).',
  },
  {
    id: 'a5',
    deckId: 'ad',
    courseId: 38,
    front: 'Pourquoi remplacer un compte de service SPN classique par un gMSA (Group Managed Service Account) ?',
    back: 'Le gMSA génère un mot de passe aléatoire de 240 caractères renouvelé automatiquement par AD tous les 30 jours, rendant le craquage hors-ligne (Kerberoasting) impossible.',
  },
  {
    id: 'a6',
    deckId: 'ad',
    courseId: 31,
    front: 'Quel principe fondamental impose le modèle de Tiering Active Directory (Tier 0 / 1 / 2) ?',
    back: 'Un administrateur Tier 0 (DC, AD, PKI, Entra Connect) ne doit JAMAIS ouvrir de session sur un serveur Tier 1 ou un poste Tier 2 afin d’empêcher le vol de credentials en mémoire LSASS.',
  },

  // Linux, Pare-feu & Cisco IOS
  {
    id: 'l1',
    deckId: 'linux-net',
    courseId: 29,
    front: 'Quelle commande Linux liste tous les ports TCP/UDP en écoute avec le PID du processus ?',
    back: 'ss -tulpn (remplaçant moderne de netstat -tulpn).',
  },
  {
    id: 'l2',
    deckId: 'linux-net',
    courseId: 29,
    front: 'Comment consulter les 50 dernières lignes de logs du service SSH via systemd ?',
    back: 'journalctl -u ssh -n 50 --no-pager (ou sshd selon la distribution).',
  },
  {
    id: 'l3',
    deckId: 'linux-net',
    courseId: 13,
    front: 'Comment fonctionne l’évaluation d’une ACL réseau ou d’une règle pare-feu ?',
    back: 'De haut en bas (First-Match Wins), avec un « implicit deny any any » invisible à la toute fin de la table.',
  },
  {
    id: 'l4',
    deckId: 'linux-net',
    courseId: 13,
    front: 'Quelle est la différence entre un pare-feu Stateless et Stateful ?',
    back: 'Stateful maintient une table d’états des connexions (NEW, ESTABLISHED, RELATED) et autorise automatiquement le trafic retour légitime sans ouvrir tous les ports éphémères.',
  },
  {
    id: 'l5',
    deckId: 'linux-net',
    courseId: 28,
    front: 'En Cisco IOS, quelle commande affiche la table de routage IPv4 et le protocole appris (O, B, S, C) ?',
    back: 'show ip route (C = Connected, S = Static, O = OSPF, B = BGP).',
  },
  {
    id: 'l6',
    deckId: 'linux-net',
    courseId: 28,
    front: 'À quoi sert RPKI (ROA) dans le routage BGP sur Internet ?',
    back: 'Empêcher le détournement de préfixes BGP (BGP Hijacking) en signant cryptographiquement quel AS est autorisé à annoncer un préfixe IP donné.',
  },

  // MITRE ATT&CK & IR
  {
    id: 'm1',
    deckId: 'mitre',
    courseId: 24,
    front: 'Dans quel ordre s’enchaînent les phases de réponse à incident NIST SP 800-61 ?',
    back: '1. Préparation → 2. Détection & Analyse → 3. Confinement, Éradication & Reprise → 4. Activités post-incident (REX).',
  },
  {
    id: 'm2',
    deckId: 'mitre',
    courseId: 33,
    front: 'Quelle est la différence entre une règle Sigma et une règle YARA ?',
    back: 'Sigma est un format YAML agnostique pour détecter des comportements dans des LOGS SIEM (converti en KQL/SPL/Lucene) ; YARA analyse des FICHIERS ou de la mémoire (malwares, chaînes binaires).',
  },
  {
    id: 'm3',
    deckId: 'mitre',
    courseId: 35,
    front: 'Lors d’un forensic DFIR sur une machine compromise allumée, que faut-il collecter en premier ?',
    back: 'Les données les plus volatiles (Order of Volatility RFC 3227) : mémoire RAM (dump mémoire), connexions réseau actives, processus en cours, avant le disque dur.',
  },
  {
    id: 'm4',
    deckId: 'mitre',
    courseId: 33,
    front: 'À quoi correspond la technique MITRE ATT&CK T1059.001 ?',
    back: 'Command and Scripting Interpreter: PowerShell (tactique TA0002 Execution).',
  },
  {
    id: 'm5',
    deckId: 'mitre',
    courseId: 37,
    front: 'Qu’est-ce qu’une attaque AiTM (Adversary-in-the-Middle) type Evilginx2 ?',
    back: 'Un proxy inverse malveillant qui relaie l’authentification MFA vers le vrai portail Microsoft/Google afin de dérober le cookie de session déjà authentifié.',
  },
  {
    id: 'm6',
    deckId: 'mitre',
    courseId: 39,
    front: 'Que signifie la règle de sauvegarde anti-ransomware 3-2-1-1-0 ?',
    back: '3 copies des données, sur 2 supports différents, 1 hors-site, 1 copie immuable / air-gapped (Object Lock WORM) et 0 erreur lors des tests de restauration.',
  },
];

const SRS_STORAGE_KEY = 'cyberland_srs_progress_v1';

export function loadSrsProgress(): Record<string, SrsCardProgress> {
  try {
    const raw = window.localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SrsCardProgress>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSrsProgress(progress: Record<string, SrsCardProgress>): void {
  try {
    window.localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota
  }
}

/** Standard SM-2 spaced repetition interval computation */
export function computeNextReview(
  current: SrsCardProgress | undefined,
  rating: SrsRating,
  nowMs: number = Date.now()
): SrsCardProgress {
  const prevEase = current?.easeFactor ?? 2.5;
  const prevInterval = current?.intervalDays ?? 0;
  const prevReps = current?.repetitions ?? 0;

  let repetitions = prevReps;
  let intervalDays = prevInterval;
  let easeFactor = prevEase;

  if (rating === 1) {
    // Again: review soon (10 minutes)
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, prevEase - 0.2);
    return {
      easeFactor,
      intervalDays,
      repetitions,
      nextReviewAt: nowMs + 10 * 60 * 1000,
    };
  }

  if (rating === 2) {
    // Hard
    repetitions = Math.max(1, prevReps);
    intervalDays = prevReps === 0 ? 1 : Math.max(1, Math.round(prevInterval * 1.2));
    easeFactor = Math.max(1.3, prevEase - 0.15);
  } else if (rating === 3) {
    // Good
    repetitions = prevReps + 1;
    if (prevReps === 0) intervalDays = 1;
    else if (prevReps === 1) intervalDays = 4;
    else intervalDays = Math.round(prevInterval * prevEase);
  } else {
    // Easy
    repetitions = prevReps + 1;
    if (prevReps === 0) intervalDays = 4;
    else intervalDays = Math.round(Math.max(4, prevInterval * prevEase * 1.3));
    easeFactor = Math.min(3.0, prevEase + 0.15);
  }

  return {
    easeFactor,
    intervalDays,
    repetitions,
    nextReviewAt: nowMs + intervalDays * 24 * 60 * 60 * 1000,
  };
}
