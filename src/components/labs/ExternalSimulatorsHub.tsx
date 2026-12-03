import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Terminal,
} from 'lucide-react';
import { sanitizeFilenameSlug } from '../../utils/safeExport';
import { playClick, playSuccess } from '../../utils/sound';

interface ExternalSimulatorsHubProps {
  onCompleteLab?: () => void;
}

type PlatformCategory = 'all' | 'network' | 'docker' | 'cyber';

interface ExternalSimKit {
  id: string;
  name: string;
  category: Exclude<PlatformCategory, 'all'>;
  categoryLabel: string;
  level: string;
  officialUrl: string;
  officialLabel: string;
  description: string;
  whenToUse: string;
  filename: string;
  fileMime: string;
  starterContent: string;
  checkpoints: string[];
}

const STORAGE_KEY = 'cyberland_external_sims_v1';

const EXTERNAL_SIM_KITS: ExternalSimKit[] = [
  {
    id: 'packet-tracer',
    name: 'Cisco Packet Tracer',
    category: 'network',
    categoryLabel: 'Réseau L2/L3 · CCNA',
    level: 'Débutant à Intermédiaire',
    officialUrl: 'https://www.netacad.com/cisco-packet-tracer',
    officialLabel: 'Ouvrir Cisco NetAcad',
    description:
      'Simulateur officiel Cisco gratuit (Windows, macOS, Linux) pour câbler des switches Catalyst, routeurs ISR, points d’accès Wi-Fi et serveurs DHCP/DNS/HTTP.',
    whenToUse:
      'Idéal pour pratiquer les cours Cyberland sur les VLANs 802.1Q, STP, Router-on-a-Stick, NAT/PAT, ACLs étendues et OSPF mono-zone.',
    filename: 'cyberland-packet-tracer-vlan-ospf.cfg',
    fileMime: 'text/plain;charset=utf-8',
    starterContent: `! Cyberland — Script de démarrage Cisco Packet Tracer (VLAN 10/20 + Trunk + OSPF)
! Topologie : 1 Switch 2960 (SW1) <-> 1 Routeur 2911 (R1) <-> 2 PCs (PC-COMPTA / PC-RH)
!
! === 1. CONFIGURATION SW1 (Cisco 2960) ===
enable
configure terminal
hostname SW1
vlan 10
 name COMPTA
vlan 20
 name RH
interface FastEthernet0/1
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
 no shutdown
interface FastEthernet0/2
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
 no shutdown
interface GigabitEthernet0/1
 switchport mode trunk
 switchport trunk allowed vlan 10,20
 no shutdown
end
write memory

! === 2. CONFIGURATION R1 (Router-on-a-Stick 2911) ===
enable
configure terminal
hostname R1
interface GigabitEthernet0/0
 no shutdown
interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
router ospf 1
 router-id 1.1.1.1
 network 192.168.10.0 0.0.0.255 area 0
 network 192.168.20.0 0.0.0.255 area 0
end
write memory
! Test final : ping 192.168.20.10 depuis PC-COMPTA (192.168.10.10 / GW 192.168.10.1)`,
    checkpoints: [
      'Installer Cisco Packet Tracer et créer la topologie 1 Routeur + 1 Switch + 2 PCs',
      'Appliquer la configuration VLAN 10/20 + Trunk 802.1Q sur le switch',
      'Vérifier le routage inter-VLAN via ping et inspecter les trames en mode Simulation',
    ],
  },
  {
    id: 'gns3-eveng',
    name: 'GNS3 & EVE-NG',
    category: 'network',
    categoryLabel: 'Émulation Réseau & Pare-feu Pro',
    level: 'Intermédiaire à Expert',
    officialUrl: 'https://www.gns3.com/',
    officialLabel: 'Ouvrir GNS3',
    description:
      'Émulateurs d’images réelles (FRRouting, pfSense/OPNsense, FortiGate VM, Arista cEOS, VyOS, Linux) avec capture Wireshark directe sur n’importe quel lien.',
    whenToUse:
      'Indispensable pour simuler BGP multi-AS, tunnels IPsec/WireGuard site-à-site, haute disponibilité VRRP/HSRP et pare-feu nouvelle génération.',
    filename: 'cyberland-gns3-frr-bgp-lab.txt',
    fileMime: 'text/plain;charset=utf-8',
    starterContent: `# Cyberland — Lab GNS3 / EVE-NG : Routage BGP + Firewall DMZ (FRRouting Linux)
# Topologie : [RTR-ISP AS65001] <---10.0.12.0/30---> [RTR-CORP AS65002] ---> [LAN 192.168.100.0/24]

# === Sur RTR-CORP (vtysh) ===
configure terminal
hostname RTR-CORP
interface eth0
 ip address 10.0.12.2/30
 no shutdown
interface eth1
 ip address 192.168.100.1/24
 no shutdown
router bgp 65002
 bgp router-id 2.2.2.2
 neighbor 10.0.12.1 remote-as 65001
 address-family ipv4 unicast
  network 192.168.100.0/24
 exit-address-family
end
write

# Commandes de vérification + capture Wireshark :
# show bgp summary
# show ip route bgp
# Lancer Wireshark sur le lien eth0 pour observer OPEN, KEEPALIVE et UPDATE BGP.`,
    checkpoints: [
      'Déployer 2 nœuds FRR (ou VyOS/Cisco) reliés en /30 dans GNS3 ou EVE-NG',
      'Établir une session eBGP (état Established dans show bgp summary)',
      'Capturer les paquets BGP TCP/179 dans Wireshark et vérifier l’annonce du préfixe',
    ],
  },
  {
    id: 'docker-dmz',
    name: 'Lab Docker · Architecture DMZ & Zero Trust',
    category: 'docker',
    categoryLabel: 'Conteneurs Locaux · Docker Compose',
    level: 'Tous niveaux',
    officialUrl: 'https://docs.docker.com/compose/',
    officialLabel: 'Documentation Docker Compose',
    description:
      'Déployez en 10 secondes sur votre PC une vraie architecture 3-tiers (Reverse Proxy Nginx + API + PostgreSQL) cloisonnée sur 2 réseaux Docker distincts (DMZ vs interne isolé).',
    whenToUse:
      'Parfait pour tester les règles de segmentation réseau, inspecter les sockets TCP, durcir les conteneurs en non-root et analyser les logs réels.',
    filename: 'docker-compose-cyberland-dmz.yml',
    fileMime: 'text/yaml;charset=utf-8',
    starterContent: `# Cyberland — Lab Docker Compose : Segmentation DMZ vs Base de données isolée
# Lancement : docker compose -f docker-compose-cyberland-dmz.yml up -d
# Nettoyage : docker compose -f docker-compose-cyberland-dmz.yml down -v

services:
  reverse-proxy:
    image: nginx:1.27-alpine
    container_name: cyberland-proxy
    ports:
      - "127.0.0.1:8080:80"
    networks:
      - dmz_net
    read_only: true
    tmpfs:
      - /var/cache/nginx
      - /var/run
    security_opt:
      - no-new-privileges:true

  api-service:
    image: hashicorp/http-echo:1.0
    container_name: cyberland-api
    command: ["-text=Cyberland API OK (segmentee DMZ + Data)", "-listen=:5678"]
    networks:
      - dmz_net
      - data_internal
    security_opt:
      - no-new-privileges:true

  postgres-db:
    image: postgres:16-alpine
    container_name: cyberland-db
    environment:
      POSTGRES_DB: cyberland_lab
      POSTGRES_USER: lab_admin
      POSTGRES_PASSWORD: ChangeMeLabOnly2026!
    networks:
      - data_internal
    security_opt:
      - no-new-privileges:true

networks:
  dmz_net:
    driver: bridge
  data_internal:
    driver: bridge
    internal: true # Bloque toute sortie Internet directe depuis la BDD`,
    checkpoints: [
      'Télécharger le fichier YAML et lancer docker compose up -d en local',
      'Vérifier que cyberland-proxy ne peut PAS pinger cyberland-db (isolation réseaux)',
      'Inspecter les conteneurs avec docker network inspect et docker stats',
    ],
  },
  {
    id: 'docker-appsec',
    name: 'Lab Docker · OWASP Juice Shop & Tests AppSec',
    category: 'docker',
    categoryLabel: 'AppSec & Pentest Web Local',
    level: 'Intermédiaire',
    officialUrl: 'https://owasp.org/www-project-juice-shop/',
    officialLabel: 'Projet OWASP Juice Shop',
    description:
      'Application volontairement vulnérable OWASP Top 10 exécutée uniquement en localhost (127.0.0.1) pour pratiquer SQLi, XSS, BOLA/IDOR et JWT en toute légalité.',
    whenToUse:
      'Complément direct des cours Cyberland AppSec/OWASP et des labs Burp Suite / DevTools.',
    filename: 'docker-compose-owasp-appsec.yml',
    fileMime: 'text/yaml;charset=utf-8',
    starterContent: `# Cyberland — Lab Local OWASP Juice Shop (strictement limité à 127.0.0.1)
# Lancement : docker compose -f docker-compose-owasp-appsec.yml up -d
# Accès navigateur : http://127.0.0.1:3005

services:
  juice-shop:
    image: bkimminich/juice-shop:latest
    container_name: cyberland-juiceshop
    ports:
      - "127.0.0.1:3005:3000" # Jamais exposé sur 0.0.0.0
    restart: "no"
    security_opt:
      - no-new-privileges:true`,
    checkpoints: [
      'Démarrer OWASP Juice Shop lié uniquement sur 127.0.0.1:3005',
      'Observer les requêtes API et jetons JWT dans l’onglet Réseau du navigateur',
      'Résoudre 2 défis OWASP (ex. Score Board & SQL Injection) puis arrêter le conteneur',
    ],
  },
  {
    id: 'wazuh-docker',
    name: 'Wazuh SIEM & XDR · Déploiement Single-Node Docker',
    category: 'docker',
    categoryLabel: 'SIEM / XDR Local · Wazuh 4.9',
    level: 'Intermédiaire à Avancé',
    officialUrl: 'https://documentation.wazuh.com/current/deployment-options/docker/single-node-deployment.html',
    officialLabel: 'Doc officielle Wazuh Docker',
    description:
      'Déployez un serveur Wazuh complet (Manager + Indexer + Dashboard) sur votre machine via Docker Compose, enrôlez un agent Linux/Windows et testez vos règles local_rules.xml.',
    whenToUse:
      'Complément direct du simulateur intégré Wazuh SIEM & XDR de Cyberland pour pratiquer sur de vrais agents et journaux système.',
    filename: 'cyberland-wazuh-single-node-quickstart.sh',
    fileMime: 'text/plain;charset=utf-8',
    starterContent: `#!/usr/bin/env bash
# Cyberland — Déploiement local Wazuh Single-Node (Docker Compose, prérequis: 4 Go RAM min.)
set -euo pipefail

# 1. Augmenter vm.max_map_count pour Wazuh Indexer (OpenSearch)
sudo sysctl -w vm.max_map_count=262144

# 2. Cloner le dépôt officiel wazuh-docker (v4.9.2)
git clone https://github.com/wazuh/wazuh-docker.git -b v4.9.2
cd wazuh-docker/single-node

# 3. Générer les certificats TLS internes
docker compose -f generate-indexer-certs.yml run --rm generator

# 4. Démarrer Manager + Indexer + Dashboard (https://127.0.0.1)
docker compose up -d

# 5. Tester une règle custom dans le conteneur Manager :
# docker exec -it single-node-wazuh.manager-1 /var/ossec/bin/wazuh-logtest`,
    checkpoints: [
      'Cloner wazuh-docker v4.9.2, générer les certificats et lancer docker compose up -d',
      'Ouvrir Wazuh Dashboard sur https://127.0.0.1 et vérifier le statut Manager/Indexer',
      'Tester un log SSH dans /var/ossec/bin/wazuh-logtest et inspecter les alertes FIM/SCA',
    ],
  },
  {
    id: 'tryhackme-cyberdefenders',
    name: 'TryHackMe, CyberDefenders & Home Lab SOC',
    category: 'cyber',
    categoryLabel: 'Plateformes SOC / DFIR / Red Team',
    level: 'Tous niveaux',
    officialUrl: 'https://tryhackme.com/',
    officialLabel: 'Ouvrir TryHackMe',
    description:
      'Machines virtuelles accessibles directement dans le navigateur (TryHackMe, Hack The Box Academy, CyberDefenders Blue Team) pour pratiquer sur de vrais systèmes Linux/Windows/SIEM.',
    whenToUse:
      'À utiliser en parallèle des paliers 4 à 6 de Cyberland (SOC L1/L2, DFIR, Active Directory et Pentest).',
    filename: 'cyberland-roadmap-plateformes-externes.md',
    fileMime: 'text/markdown;charset=utf-8',
    starterContent: `# Feuille de route Cyberland → Plateformes Externes (Blue Team & Red Team)

## 1. Fondamentaux Réseau & Linux (Paliers 1–2 Cyberland)
- TryHackMe : Pre-Security & Linux Fundamentals (Parts 1-3)
- OverTheWire : Bandit (niveaux 0 à 20 pour automatiser les réflexes SSH/Bash)

## 2. Défense SOC, SIEM & Analyse PCAP (Paliers 3–5 Cyberland)
- TryHackMe : SOC Level 1 Path (Splunk, Wazuh, Wireshark, Phishing Analysis)
- CyberDefenders : Blue Team Labs (analyse PCAP, Sysmon, Volatility DFIR)
- LetsDefend : Triage d'alertes SIEM et playbooks incidents réels

## 3. Pentest, Active Directory & Cloud (Palier 6 Cyberland)
- Hack The Box Academy : Introduction to Networking, Active Directory Enumeration
- Flaws.cloud / Flaws2.cloud : Sécurité IAM et misconfigurations AWS`,
    checkpoints: [
      'Télécharger la feuille de route correspondante à votre palier Cyberland',
      'Compléter une room réseau/Linux ou une investigation Blue Team externe',
      'Consigner vos IOCs et notes dans le Générateur de Rapports SOC (Arène Pro)',
    ],
  },
];

function loadChecked(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export const ExternalSimulatorsHub: React.FC<ExternalSimulatorsHubProps> = ({
  onCompleteLab,
}) => {
  const [filter, setFilter] = useState<PlatformCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(EXTERNAL_SIM_KITS[0].id);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => loadChecked());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [awarded, setAwarded] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // ignore quota errors
    }
  }, [checkedMap]);

  const visibleKits =
    filter === 'all'
      ? EXTERNAL_SIM_KITS
      : EXTERNAL_SIM_KITS.filter((k) => k.category === filter);

  const activeKit =
    visibleKits.find((k) => k.id === selectedId) ?? visibleKits[0] ?? EXTERNAL_SIM_KITS[0];

  const totalCheckpoints = EXTERNAL_SIM_KITS.reduce((sum, k) => sum + k.checkpoints.length, 0);
  const completedCheckpoints = Object.values(checkedMap).filter(Boolean).length;

  const toggleCheckpoint = (kitId: string, idx: number) => {
    playClick();
    const key = `${kitId}:${idx}`;
    setCheckedMap((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const kit = EXTERNAL_SIM_KITS.find((k) => k.id === kitId);
      if (kit && !awarded) {
        const kitComplete = kit.checkpoints.every((_, i) => Boolean(next[`${kitId}:${i}`]));
        if (kitComplete) {
          setAwarded(true);
          playSuccess();
          onCompleteLab?.();
        }
      }
      return next;
    });
  };

  const handleCopy = async (kit: ExternalSimKit) => {
    playSuccess();
    try {
      await navigator.clipboard.writeText(kit.starterContent);
      setCopiedId(kit.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownload = (kit: ExternalSimKit) => {
    playSuccess();
    const blob = new Blob([kit.starterContent], { type: kit.fileMime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const ext = kit.filename.includes('.') ? kit.filename.slice(kit.filename.lastIndexOf('.')) : '.txt';
    const base = kit.filename.replace(/\.[^.]+$/, '');
    a.download = `${sanitizeFilenameSlug(base, 'cyberland-lab')}${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
            Passerelle Simulateurs Externes · 6 kits téléchargeables · {completedCheckpoints}/{totalCheckpoints} étapes terrain validées
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Simulateurs Externes &amp; Kits Labs (Packet Tracer, GNS3, Wazuh, Docker, TryHackMe)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Prolongez les simulateurs intégrés Cyberland sur des outils professionnels locaux ou en ligne grâce à nos fichiers de démarrage prêts à l’emploi (<code className="font-mono">.cfg</code>, <code className="font-mono">docker-compose.yml</code>, feuilles de route).
          </p>
        </div>

        {/* Category Filter Segmented Control */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] w-fit">
          {(
            [
              { id: 'all', label: 'Tous (6)' },
              { id: 'network', label: 'Packet Tracer / GNS3' },
              { id: 'docker', label: 'Labs Docker & Wazuh' },
              { id: 'cyber', label: 'TryHackMe / SOC' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                playClick();
                setFilter(f.id);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filter === f.id
                  ? 'bg-white dark:bg-[#0F1626] text-action-deep dark:text-action shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Kit List + Starter Config & Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Platform Cards */}
        <div className="lg:col-span-5 space-y-2.5">
          {visibleKits.map((kit) => {
            const selected = kit.id === activeKit.id;
            const doneCount = kit.checkpoints.filter((_, i) =>
              Boolean(checkedMap[`${kit.id}:${i}`])
            ).length;
            return (
              <button
                key={kit.id}
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedId(kit.id);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors space-y-1.5 ${
                  selected
                    ? 'border-action-deep bg-teal-50/70 dark:bg-teal-500/10'
                    : 'border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] hover:border-slate-300 dark:hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-400">
                  <span>{kit.categoryLabel}</span>
                  <span className="tabular-nums">
                    {doneCount}/{kit.checkpoints.length}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{kit.name}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {kit.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right: Active Kit Workbench */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-mono text-action-deep dark:text-action">
                  {activeKit.categoryLabel} · {activeKit.level}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {activeKit.name}
                </h3>
              </div>

              <a
                href={activeKit.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-action-deep hover:bg-teal-800 shrink-0 w-fit"
              >
                <span>{activeKit.officialLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeKit.whenToUse}
            </p>

            {/* Downloadable Starter Kit File */}
            <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-[#070D19] text-slate-100 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="inline-flex items-center gap-2 text-action">
                  <Terminal className="w-3.5 h-3.5" />
                  {activeKit.filename}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeKit)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-slate-200 text-xs"
                  >
                    {copiedId === activeKit.id ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedId === activeKit.id ? 'Copié' : 'Copier'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(activeKit)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-action-deep hover:bg-teal-800 text-white text-xs"
                  >
                    <Download className="w-3 h-3" />
                    Télécharger
                  </button>
                </div>
              </div>
              <pre tabIndex={0} className="p-4 text-xs font-mono text-slate-200 overflow-x-auto max-h-[260px] leading-relaxed">
                {activeKit.starterContent}
              </pre>
            </div>

            {/* Terrain Validation Checklist */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <Layers className="w-3.5 h-3.5 text-action-deep" />
                  Validation pratique sur votre poste (sauvegarde locale +140 XP)
                </span>
              </div>
              <div className="space-y-2">
                {activeKit.checkpoints.map((cp, idx) => {
                  const done = Boolean(checkedMap[`${activeKit.id}:${idx}`]);
                  return (
                    <button
                      key={cp}
                      type="button"
                      onClick={() => toggleCheckpoint(activeKit.id, idx)}
                      className="w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200/70 dark:border-white/[0.06] hover:bg-slate-50 dark:hover:bg-white/[0.04] text-xs"
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-amber-700 dark:text-reward shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={
                          done
                            ? 'text-amber-700 dark:text-reward font-medium'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        {cp}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
