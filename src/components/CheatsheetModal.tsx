import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { playClick, playSuccess } from '../utils/sound';
import { ModalDialog } from './ModalDialog';

interface CheatsheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type CheatCategory = 'all' | 'ports' | 'cidr' | 'cli' | 'kql' | 'suricata' | 'http';

interface CheatEntry {
  id: string;
  category: Exclude<CheatCategory, 'all'>;
  title: string;
  snippet: string;
  note: string;
}

const CHEAT_TABS: { id: CheatCategory; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'ports', label: 'Ports TCP/UDP' },
  { id: 'cidr', label: 'CIDR & Masques' },
  { id: 'cli', label: 'Linux & PowerShell' },
  { id: 'kql', label: 'Sentinel KQL' },
  { id: 'suricata', label: 'Suricata IDS/IPS' },
  { id: 'http', label: 'HTTP & Mail' },
];

const CHEAT_ENTRIES: CheatEntry[] = [
  // Ports
  { id: 'p-22', category: 'ports', title: 'TCP 22 · SSH', snippet: 'ssh -i ~/.ssh/id_ed25519 admin@10.10.1.5', note: 'Administration chiffrée — désactiver root et mots de passe, restreindre via bastion/VPN.' },
  { id: 'p-23', category: 'ports', title: 'TCP 23 · Telnet (Danger)', snippet: 'ufw deny 23/tcp', note: 'Protocole en clair obsolète : à bloquer systématiquement sur tous les pare-feux.' },
  { id: 'p-53', category: 'ports', title: 'UDP/TCP 53 · DNS', snippet: 'dig +short A cloudflare.com && dig +short TXT _dmarc.cloudflare.com', note: 'Résolution nom ↔ IP (UDP 53 standard, TCP 53 transferts de zone & DNSSEC).' },
  { id: 'p-88', category: 'ports', title: 'TCP/UDP 88 · Kerberos AD', snippet: 'klist', note: 'KDC Active Directory (délivrance TGT/TGS) — horloge NTP synchronisée (< 5 min).' },
  { id: 'p-443', category: 'ports', title: 'TCP 443 · HTTPS / TLS 1.3', snippet: 'openssl s_client -connect cloudflare.com:443 -servername cloudflare.com', note: 'Transport web chiffré et authentifié par certificat X.509 (rediriger HTTP 80 → 443).' },
  { id: 'p-445', category: 'ports', title: 'TCP 445 · SMB (Interne)', snippet: 'Test-NetConnection -ComputerName srv-fic01 -Port 445', note: 'Partages fichiers Windows — ne jamais exposer sur Internet (cible ransomware).' },
  { id: 'p-51820', category: 'ports', title: 'UDP 51820 · WireGuard VPN', snippet: 'wg show', note: 'Tunnel VPN rapide par échange de clés publiques (AllowedIPs contrôle le routage).' },

  // CIDR
  { id: 'c-24', category: 'cidr', title: '/24 · 255.255.255.0', snippet: '254 hôtes utilisables · pas 1 sur le 3e octet (.0 → .255)', note: 'Réseau local classique (LAN d’étage ou VLAN standard).' },
  { id: 'c-25', category: 'cidr', title: '/25 · 255.255.255.128', snippet: '126 hôtes · blocs .0–.127 et .128–.255 (pas = 128)', note: 'Découpe un /24 en deux sous-réseaux égaux.' },
  { id: 'c-26', category: 'cidr', title: '/26 · 255.255.255.192', snippet: '62 hôtes · blocs .0, .64, .128, .192 (pas = 64)', note: '4 sous-réseaux de 62 machines (ex. 192.168.10.1 à .62, broadcast .63).' },
  { id: 'c-27', category: 'cidr', title: '/27 · 255.255.255.224', snippet: '30 hôtes · pas = 32 (.0, .32, .64, .96...)', note: 'Idéal pour une DMZ ou un petit VLAN serveurs.' },
  { id: 'c-28', category: 'cidr', title: '/28 · 255.255.255.240', snippet: '14 hôtes · pas = 16 (.0, .16, .32...)', note: 'Sous-réseau d’administration ou d’équipements réseau.' },
  { id: 'c-30', category: 'cidr', title: '/30 · 255.255.255.252', snippet: '2 hôtes · pas = 4 (.0 réseau, .1/.2 routeurs, .3 broadcast)', note: 'Liaison point-à-point entre deux routeurs sans gaspillage d’IP.' },

  // CLI Linux & PowerShell
  { id: 'cli-ss', category: 'cli', title: 'Ports en écoute (Linux)', snippet: 'ss -tulnp', note: 'Affiche tous les sockets TCP/UDP en écoute et le processus associé.' },
  { id: 'cli-journal', category: 'cli', title: 'Logs d’un service systemd', snippet: 'journalctl -xeu nginx --no-pager -n 30', note: 'Montre immédiatement la cause exacte d’un échec de démarrage.' },
  { id: 'cli-chmod', category: 'cli', title: 'Permissions clé SSH / script', snippet: 'chmod 600 ~/.ssh/id_ed25519 && chmod 750 deploy.sh', note: 'r=4, w=2, x=1 · Jamais chmod 777 en production.' },
  { id: 'cli-tcpdump', category: 'cli', title: 'Capture PCAP rapide', snippet: 'sudo tcpdump -i eth0 -nn port 53 or port 443 -w capture.pcap', note: '-nn désactive la résolution DNS/ports pour ne perdre aucun paquet.' },
  { id: 'cli-ps-gpo', category: 'cli', title: 'Forcer & auditer GPO (Windows)', snippet: 'gpupdate /force && gpresult /r', note: 'Applique les stratégies Active Directory et vérifie l’héritage effectif.' },
  { id: 'cli-ps-dns', category: 'cli', title: 'Ajouter un hôte DNS (PowerShell)', snippet: 'Add-DnsServerResourceRecordA -Name "app01" -ZoneName "corp.local" -IPv4Address "10.10.1.25"', note: 'Enregistrement A interne sur Windows Server DNS.' },

  // Sentinel KQL
  { id: 'kql-signin', category: 'kql', title: 'Brute-force Entra ID (SigninLogs)', snippet: 'SigninLogs | where TimeGenerated > ago(1h) and ResultType != 0 | summarize Echecs=count() by UserPrincipalName, IPAddress | where Echecs >= 5', note: 'Repère les rafales d’échecs d’authentification par compte et IP.' },
  { id: 'kql-4625', category: 'kql', title: 'Échecs Windows 4625 (SecurityEvent)', snippet: 'SecurityEvent | where EventID == 4625 | summarize count() by Account, Computer, IpAddress | top 10 by count_', note: 'EventID 4625 = échec de logon Windows · 4624 = succès · 4688 = création processus.' },
  { id: 'kql-fw', category: 'kql', title: 'Flux bloqués Pare-feu (CEF)', snippet: 'CommonSecurityLog | where DeviceAction == "Deny" | summarize Hits=count() by SourceIP, DestinationPort | sort by Hits desc', note: 'Identifie les scans de ports ou tentatives C2 bloquées en périphérie.' },

  // Suricata
  { id: 'sur-sqli', category: 'suricata', title: 'Règle IPS blocage SQLi', snippet: 'drop http any any -> $HOME_NET any (msg:"CYBERLAND SQLi"; flow:established,to_server; http.uri; content:"UNION"; nocase; content:"SELECT"; nocase; distance:0; sid:1000042; rev:1;)', note: 'Tester d’abord avec alert (IDS), puis basculer en drop (IPS inline).' },
  { id: 'sur-test', category: 'suricata', title: 'Valider la syntaxe Suricata', snippet: 'sudo suricata -T -c /etc/suricata/suricata.yaml -S /etc/suricata/rules/local.rules', note: 'Toujours tester avant rechargement pour éviter une erreur de démarrage.' },
  { id: 'sur-eve', category: 'suricata', title: 'Lire les alertes eve.json en direct', snippet: 'tail -f /var/log/suricata/eve.json | jq \'select(.event_type=="alert") | {ts:.timestamp, src:.src_ip, sig:.alert.signature}\'', note: 'Filtre uniquement les alertes structurées en temps réel.' },

  // HTTP & Mail Security
  { id: 'http-codes', category: 'http', title: 'Codes HTTP essentiels', snippet: '200 OK · 201 Created · 301 Redirect · 400 Bad Request · 401 Unauth · 403 Forbidden · 404 Not Found · 429 Rate Limit · 500 Server Error', note: '401 = identité absente/invalide · 403 = identité connue mais action interdite (AuthZ/WAF).' },
  { id: 'http-spf', category: 'http', title: 'SPF & DMARC stricts', snippet: 'v=spf1 include:_spf.domaine.fr -all  |  v=DMARC1; p=reject; rua=mailto:dmarc@domaine.fr', note: 'Empêche l’usurpation de votre domaine dans les campagnes de phishing.' },
  { id: 'http-cookie', category: 'http', title: 'Cookie de session durci', snippet: 'Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Strict; Path=/', note: 'HttpOnly bloque le vol XSS · Secure exige HTTPS · SameSite bloque CSRF.' },
];

const CHEATSHEET_MD = `# Carnet d'Anti-sèches Terrain — L'Archipel de Cyberland\n\n${CHEAT_ENTRIES.map(
  (e) => `## ${e.title}\n\`\`\`\n${e.snippet}\n\`\`\`\n${e.note}\n`
).join('\n')}`;

export const CheatsheetModal: React.FC<CheatsheetModalProps> = ({ isOpen, onClose }) => {
  const [category, setCategory] = useState<CheatCategory>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHEAT_ENTRIES.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.snippet.toLowerCase().includes(q) ||
        entry.note.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  if (!isOpen) return null;

  const handleCopy = async (id: string, text: string) => {
    playClick();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard restricted
    }
  };

  const handleDownloadMd = () => {
    playSuccess();
    const blob = new Blob([CHEATSHEET_MD], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'carnet-antiseches-cyberland.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <ModalDialog
      onClose={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      aria-labelledby="cheatsheet-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-5xl w-full p-5 sm:p-7 space-y-5 my-auto shadow-xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-sky-700 dark:text-cyan-400 shrink-0" />
            <div>
              <h2
                id="cheatsheet-title"
                className="font-display text-xl font-bold text-slate-900 dark:text-slate-100"
              >
                Carnet d&apos;Anti-sèches Terrain (Copiable en 1 clic)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ports · CIDR · Linux/PowerShell · Microsoft Sentinel KQL · Suricata · HTTP &amp; Sécurité
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            aria-label="Fermer"
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search + Category Filter Tabs */}
        <div className="space-y-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un port (443, 88), un masque (/26), une commande (tcpdump, KQL, drop)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {CHEAT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  playClick();
                  setCategory(tab.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                  category === tab.id
                    ? 'bg-sky-700 text-white border-sky-700 dark:bg-cyan-400 dark:text-slate-950 dark:border-cyan-400'
                    : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-sky-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Cards Grid */}
        <div className="flex-1 overflow-y-auto pr-1">
          {filteredEntries.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">
              Aucune fiche ne correspond à « {query} ».
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredEntries.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => void handleCopy(item.id, item.snippet)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap shrink-0"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                      ) : (
                        <Copy className="w-3 h-3 shrink-0" />
                      )}
                      <span>{copiedId === item.id ? 'Copié' : 'Copier'}</span>
                    </button>
                  </div>
                  <pre className="rounded-lg bg-slate-900 text-cyan-200 px-3 py-2 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap break-words">
                    {item.snippet}
                  </pre>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.note}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 shrink-0">
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {filteredEntries.length} / {CHEAT_ENTRIES.length} fiches affichées
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playClick();
                window.print();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Imprimer / PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadMd}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 dark:bg-cyan-400 dark:text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {downloaded ? <Check className="w-4 h-4 shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
              <span>{downloaded ? 'Carnet téléchargé (.md)' : 'Télécharger (.md)'}</span>
            </button>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
};
