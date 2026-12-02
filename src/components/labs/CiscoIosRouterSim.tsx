import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Play,
  RotateCcw,
  Terminal,
  Zap,
} from 'lucide-react';
import { playClick, playError, playPacket, playSuccess } from '../../utils/sound';

interface CiscoIosRouterSimProps {
  onCompleteLab?: () => void;
}

type IosMode = 'user' | 'priv' | 'config' | 'if' | 'vlan';

interface SwitchInterface {
  name: string;
  short: string;
  adminUp: boolean;
  mode: 'access' | 'trunk' | 'routed';
  accessVlan: number;
  ip?: string;
  mask?: string;
  peerLabel: string;
}

interface StaticRoute {
  network: string;
  mask: string;
  nextHop: string;
}

interface SwitchState {
  hostname: string;
  mode: IosMode;
  activeIf: string | null;
  activeVlan: number | null;
  vlans: Record<number, string>;
  interfaces: Record<string, SwitchInterface>;
  routes: StaticRoute[];
  pingSuccess: boolean;
}

function createInitialState(): SwitchState {
  return {
    hostname: 'SW-CORE-01',
    mode: 'user',
    activeIf: null,
    activeVlan: null,
    vlans: {
      1: 'default',
    },
    interfaces: {
      'Gi0/1': {
        name: 'GigabitEthernet0/1',
        short: 'Gi0/1',
        adminUp: false,
        mode: 'access',
        accessVlan: 1,
        peerLabel: 'PC-COMPTA (192.168.10.10)',
      },
      'Gi0/2': {
        name: 'GigabitEthernet0/2',
        short: 'Gi0/2',
        adminUp: true,
        mode: 'access',
        accessVlan: 1,
        peerLabel: 'PC-RH (192.168.20.10)',
      },
      'Gi0/3': {
        name: 'GigabitEthernet0/3',
        short: 'Gi0/3',
        adminUp: true,
        mode: 'access',
        accessVlan: 1,
        peerLabel: 'IMPRIMANTE-LAN',
      },
      'Gi0/24': {
        name: 'GigabitEthernet0/24',
        short: 'Gi0/24',
        adminUp: false,
        mode: 'access',
        accessVlan: 1,
        peerLabel: 'UPLINK RTR-EDGE (10.0.0.1)',
      },
      Vlan10: {
        name: 'Vlan10',
        short: 'Vlan10',
        adminUp: false,
        mode: 'routed',
        accessVlan: 10,
        peerLabel: 'SVI Passerelle VLAN 10',
      },
      Vlan20: {
        name: 'Vlan20',
        short: 'Vlan20',
        adminUp: false,
        mode: 'routed',
        accessVlan: 20,
        peerLabel: 'SVI Passerelle VLAN 20',
      },
    },
    routes: [],
    pingSuccess: false,
  };
}

function normalizeInterfaceKey(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, '');
  if (cleaned === 'gi0/1' || cleaned === 'gigabitethernet0/1' || cleaned === 'g0/1') return 'Gi0/1';
  if (cleaned === 'gi0/2' || cleaned === 'gigabitethernet0/2' || cleaned === 'g0/2') return 'Gi0/2';
  if (cleaned === 'gi0/3' || cleaned === 'gigabitethernet0/3' || cleaned === 'g0/3') return 'Gi0/3';
  if (cleaned === 'gi0/24' || cleaned === 'gigabitethernet0/24' || cleaned === 'g0/24') return 'Gi0/24';
  if (cleaned === 'vlan10' || cleaned === 'vl10') return 'Vlan10';
  if (cleaned === 'vlan20' || cleaned === 'vl20') return 'Vlan20';
  return null;
}

function isValidIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

function getPrompt(state: SwitchState): string {
  switch (state.mode) {
    case 'user':
      return `${state.hostname}>`;
    case 'priv':
      return `${state.hostname}#`;
    case 'config':
      return `${state.hostname}(config)#`;
    case 'if':
      return `${state.hostname}(config-if)#`;
    case 'vlan':
      return `${state.hostname}(config-vlan)#`;
  }
}

const QUICK_SNIPPETS: { label: string; cmd: string }[] = [
  { label: 'enable', cmd: 'enable' },
  { label: 'conf t', cmd: 'configure terminal' },
  { label: 'vlan 10', cmd: 'vlan 10' },
  { label: 'name COMPTA', cmd: 'name COMPTA' },
  { label: 'vlan 20', cmd: 'vlan 20' },
  { label: 'name RH', cmd: 'name RH' },
  { label: 'int Gi0/1', cmd: 'interface Gi0/1' },
  { label: 'sw mode access', cmd: 'switchport mode access' },
  { label: 'sw access vlan 10', cmd: 'switchport access vlan 10' },
  { label: 'no shutdown', cmd: 'no shutdown' },
  { label: 'int Gi0/24', cmd: 'interface Gi0/24' },
  { label: 'sw mode trunk', cmd: 'switchport mode trunk' },
  { label: 'int Vlan10', cmd: 'interface Vlan10' },
  { label: 'ip addr SVI', cmd: 'ip address 192.168.10.1 255.255.255.0' },
  { label: 'ip route 0.0.0.0', cmd: 'ip route 0.0.0.0 0.0.0.0 10.0.0.1' },
  { label: 'end', cmd: 'end' },
  { label: 'show vlan brief', cmd: 'show vlan brief' },
  { label: 'show ip int br', cmd: 'show ip interface brief' },
  { label: 'ping 192.168.10.10', cmd: 'ping 192.168.10.10' },
];

export const CiscoIosRouterSim: React.FC<CiscoIosRouterSimProps> = ({ onCompleteLab }) => {
  const [sw, setSw] = useState<SwitchState>(() => createInitialState());
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [awarded, setAwarded] = useState(false);
  const [lines, setLines] = useState<{ prompt?: string; text: string; tone?: 'ok' | 'err' | 'info' }[]>([
    {
      text: 'Cisco IOS XE Software — Switch L3 SW-CORE-01 (Simulateur Interactif Cyberland)',
      tone: 'info',
    },
    {
      text: 'Tapez "enable" puis "configure terminal" pour démarrer, ou "?" pour la liste des commandes.',
      tone: 'info',
    },
  ]);

  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  const objectives = useMemo(() => {
    const hasVlans = Boolean(sw.vlans[10] && sw.vlans[20]);
    const gi1 = sw.interfaces['Gi0/1'];
    const gi1Ok = Boolean(gi1?.adminUp && gi1.mode === 'access' && gi1.accessVlan === 10);
    const gi24 = sw.interfaces['Gi0/24'];
    const gi24Ok = Boolean(gi24?.adminUp && gi24.mode === 'trunk');
    const svi10 = sw.interfaces.Vlan10;
    const svi10Ok = Boolean(svi10?.adminUp && svi10.ip === '192.168.10.1');
    const hasDefaultRoute = sw.routes.some(
      (r) => r.network === '0.0.0.0' && r.mask === '0.0.0.0'
    );
    const routeAndPingOk = hasDefaultRoute && sw.pingSuccess;

    return [
      {
        id: 'vlans',
        label: 'Créer les VLAN 10 (COMPTA) et VLAN 20 (RH)',
        hint: 'conf t → vlan 10 → name COMPTA → vlan 20 → name RH',
        done: hasVlans,
      },
      {
        id: 'access',
        label: 'Affecter Gi0/1 au VLAN 10 en mode access et activer le port',
        hint: 'int Gi0/1 → switchport mode access → switchport access vlan 10 → no shutdown',
        done: gi1Ok,
      },
      {
        id: 'trunk',
        label: 'Configurer l’uplink Gi0/24 en Trunk 802.1Q et l’activer',
        hint: 'int Gi0/24 → switchport mode trunk → no shutdown',
        done: gi24Ok,
      },
      {
        id: 'svi',
        label: 'Configurer la passerelle SVI Vlan10 (192.168.10.1/24) et l’activer',
        hint: 'int Vlan10 → ip address 192.168.10.1 255.255.255.0 → no shutdown',
        done: svi10Ok,
      },
      {
        id: 'route-ping',
        label: 'Ajouter la route par défaut (0.0.0.0/0 → 10.0.0.1) et réussir ping 192.168.10.10',
        hint: 'ip route 0.0.0.0 0.0.0.0 10.0.0.1 → end → ping 192.168.10.10',
        done: routeAndPingOk,
      },
    ];
  }, [sw]);

  const completedCount = objectives.filter((o) => o.done).length;

  const checkAward = (nextState: SwitchState) => {
    const allDone =
      Boolean(nextState.vlans[10] && nextState.vlans[20]) &&
      Boolean(
        nextState.interfaces['Gi0/1']?.adminUp &&
          nextState.interfaces['Gi0/1']?.mode === 'access' &&
          nextState.interfaces['Gi0/1']?.accessVlan === 10
      ) &&
      Boolean(
        nextState.interfaces['Gi0/24']?.adminUp &&
          nextState.interfaces['Gi0/24']?.mode === 'trunk'
      ) &&
      Boolean(
        nextState.interfaces.Vlan10?.adminUp &&
          nextState.interfaces.Vlan10?.ip === '192.168.10.1'
      ) &&
      nextState.routes.some((r) => r.network === '0.0.0.0' && r.mask === '0.0.0.0') &&
      nextState.pingSuccess;

    if (allDone && !awarded) {
      setAwarded(true);
      playSuccess();
      onCompleteLab?.();
    }
  };

  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    const promptBefore = getPrompt(sw);
    if (!trimmed) {
      setLines((prev) => [...prev, { prompt: promptBefore, text: '' }]);
      return;
    }

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const rest = parts.slice(1);
    const fullLower = trimmed.toLowerCase();

    let next: SwitchState = {
      ...sw,
      vlans: { ...sw.vlans },
      interfaces: Object.fromEntries(
        Object.entries(sw.interfaces).map(([k, v]) => [k, { ...v }])
      ),
      routes: [...sw.routes],
    };
    const out: { text: string; tone?: 'ok' | 'err' | 'info' }[] = [];

    if (cmd === '?' || cmd === 'help') {
      out.push({
        tone: 'info',
        text: [
          'Commandes disponibles :',
          '  enable                          Passer en mode privilégié (#)',
          '  configure terminal (conf t)     Passer en configuration globale',
          '  hostname <NOM>                  Renommer l’équipement',
          '  vlan <ID> / name <NOM>          Créer et nommer un VLAN (ex: vlan 10)',
          '  interface <Gi0/1|Gi0/24|Vlan10> Entrer dans la configuration d’interface',
          '  switchport mode access|trunk    Définir le mode du port L2',
          '  switchport access vlan <ID>     Affecter un VLAN au port access',
          '  ip address <IP> <MASQUE>        Configurer une IP sur interface SVI',
          '  no shutdown / shutdown          Activer ou désactiver une interface',
          '  ip route <NET> <MASK> <NEXTHOP> Ajouter une route statique',
          '  show vlan brief | show ip interface brief | show ip route | show running-config',
          '  ping <IP>                       Tester la joignabilité ICMP',
          '  exit / end                      Remonter d’un niveau / retourner en mode #',
        ].join('\n'),
      });
    } else if (cmd === 'clear') {
      setLines([]);
      setInput('');
      return;
    } else if (cmd === 'en' || cmd === 'enable') {
      if (next.mode === 'user') {
        next.mode = 'priv';
        out.push({ text: 'Mode privilégié activé.', tone: 'ok' });
      } else {
        out.push({ text: 'Déjà en mode privilégié ou configuration.', tone: 'info' });
      }
    } else if (cmd === 'end') {
      if (next.mode !== 'user') {
        next.mode = 'priv';
        next.activeIf = null;
        next.activeVlan = null;
        out.push({ text: '%SYS-5-CONFIG_I: Configured from console by console', tone: 'info' });
      }
    } else if (cmd === 'exit') {
      if (next.mode === 'if' || next.mode === 'vlan') {
        next.mode = 'config';
        next.activeIf = null;
        next.activeVlan = null;
      } else if (next.mode === 'config') {
        next.mode = 'priv';
      } else if (next.mode === 'priv') {
        next.mode = 'user';
      }
    } else if (
      (cmd === 'conf' || cmd === 'configure') &&
      (!rest[0] || rest[0].toLowerCase().startsWith('t'))
    ) {
      if (next.mode === 'priv') {
        next.mode = 'config';
        out.push({ text: 'Enter configuration commands, one per line. End with "end".', tone: 'info' });
      } else if (next.mode === 'user') {
        out.push({ text: '% Commande refusée : passez d’abord en mode privilégié avec "enable".', tone: 'err' });
      } else {
        out.push({ text: 'Déjà en mode configuration.', tone: 'info' });
      }
    } else if (cmd === 'hostname' && rest[0]) {
      if (next.mode === 'config' || next.mode === 'if' || next.mode === 'vlan') {
        next.hostname = rest[0].slice(0, 20);
        out.push({ text: `Nom d’hôte défini sur ${next.hostname}.`, tone: 'ok' });
      } else {
        out.push({ text: '% Utilisez "configure terminal" avant hostname.', tone: 'err' });
      }
    } else if (cmd === 'vlan' && rest[0]) {
      if (next.mode === 'config' || next.mode === 'if' || next.mode === 'vlan') {
        const vid = Number(rest[0]);
        if (!Number.isInteger(vid) || vid < 2 || vid > 4094) {
          out.push({ text: '% ID VLAN invalide (2 à 4094).', tone: 'err' });
        } else {
          if (!next.vlans[vid]) {
            next.vlans[vid] = `VLAN${String(vid).padStart(4, '0')}`;
          }
          next.mode = 'vlan';
          next.activeVlan = vid;
          next.activeIf = null;
          out.push({ text: `VLAN ${vid} créé / sélectionné (${next.vlans[vid]}).`, tone: 'ok' });
        }
      } else {
        out.push({ text: '% Passez en mode configuration globale (conf t) pour créer un VLAN.', tone: 'err' });
      }
    } else if (cmd === 'name' && rest[0]) {
      if (next.mode === 'vlan' && next.activeVlan !== null) {
        next.vlans[next.activeVlan] = rest[0].slice(0, 24);
        out.push({ text: `VLAN ${next.activeVlan} renommé en ${next.vlans[next.activeVlan]}.`, tone: 'ok' });
      } else {
        out.push({ text: '% Entrez d’abord dans un VLAN (ex: vlan 10).', tone: 'err' });
      }
    } else if ((cmd === 'int' || cmd === 'interface') && rest[0]) {
      if (next.mode === 'config' || next.mode === 'if' || next.mode === 'vlan') {
        const ifKey = normalizeInterfaceKey(rest.join(''));
        if (!ifKey || !next.interfaces[ifKey]) {
          out.push({
            text: '% Interface inconnue. Essayez : Gi0/1, Gi0/2, Gi0/3, Gi0/24, Vlan10, Vlan20.',
            tone: 'err',
          });
        } else {
          next.mode = 'if';
          next.activeIf = ifKey;
          next.activeVlan = null;
          out.push({ text: `Configuration de l’interface ${next.interfaces[ifKey].name}.`, tone: 'info' });
        }
      } else {
        out.push({ text: '% Passez en mode configuration globale (conf t) d’abord.', tone: 'err' });
      }
    } else if (fullLower === 'no shutdown' || fullLower === 'no shut') {
      if (next.mode === 'if' && next.activeIf) {
        next.interfaces[next.activeIf].adminUp = true;
        out.push({
          text: `%LINK-3-UPDOWN: Interface ${next.interfaces[next.activeIf].name}, changed state to up`,
          tone: 'ok',
        });
      } else {
        out.push({ text: '% Entrez dans une interface (ex: interface Gi0/1) avant no shutdown.', tone: 'err' });
      }
    } else if (cmd === 'shutdown' || cmd === 'shut') {
      if (next.mode === 'if' && next.activeIf) {
        next.interfaces[next.activeIf].adminUp = false;
        out.push({
          text: `%LINK-5-CHANGED: Interface ${next.interfaces[next.activeIf].name}, changed state to administratively down`,
          tone: 'info',
        });
      } else {
        out.push({ text: '% Entrez dans une interface d’abord.', tone: 'err' });
      }
    } else if (
      (cmd === 'switchport' || cmd === 'sw') &&
      rest[0]?.toLowerCase() === 'mode' &&
      (rest[1]?.toLowerCase().startsWith('acc') || rest[1]?.toLowerCase().startsWith('tr'))
    ) {
      if (next.mode === 'if' && next.activeIf) {
        const iface = next.interfaces[next.activeIf];
        if (iface.mode === 'routed') {
          out.push({ text: '% Impossible : une interface SVI (Vlan10/20) est routée (L3).', tone: 'err' });
        } else {
          const isTrunk = rest[1].toLowerCase().startsWith('tr');
          iface.mode = isTrunk ? 'trunk' : 'access';
          out.push({
            text: isTrunk
              ? `${iface.short} configuré en Trunk 802.1Q (tous les VLANs autorisés).`
              : `${iface.short} configuré en mode Access.`,
            tone: 'ok',
          });
        }
      } else {
        out.push({ text: '% Entrez dans une interface physique (ex: int Gi0/1).', tone: 'err' });
      }
    } else if (
      (cmd === 'switchport' || cmd === 'sw') &&
      rest[0]?.toLowerCase().startsWith('acc') &&
      rest[1]?.toLowerCase() === 'vlan' &&
      rest[2]
    ) {
      if (next.mode === 'if' && next.activeIf) {
        const vid = Number(rest[2]);
        const iface = next.interfaces[next.activeIf];
        if (iface.mode === 'routed') {
          out.push({ text: '% Commande réservée aux ports switch L2.', tone: 'err' });
        } else if (!Number.isInteger(vid) || vid < 1 || vid > 4094) {
          out.push({ text: '% ID VLAN invalide.', tone: 'err' });
        } else {
          if (!next.vlans[vid]) {
            next.vlans[vid] = `VLAN${String(vid).padStart(4, '0')}`;
            out.push({ text: `% Access VLAN does not exist. Creating vlan ${vid}`, tone: 'info' });
          }
          iface.mode = 'access';
          iface.accessVlan = vid;
          out.push({ text: `${iface.short} affecté au VLAN ${vid} (${next.vlans[vid]}).`, tone: 'ok' });
        }
      } else {
        out.push({ text: '% Sélectionnez d’abord une interface (ex: int Gi0/1).', tone: 'err' });
      }
    } else if (cmd === 'ip' && rest[0]?.toLowerCase().startsWith('add') && rest[1] && rest[2]) {
      if (next.mode === 'if' && next.activeIf) {
        const ip = rest[1];
        const mask = rest[2];
        if (!isValidIpv4(ip) || !isValidIpv4(mask)) {
          out.push({ text: '% Adresse IPv4 ou masque invalide (ex: 192.168.10.1 255.255.255.0).', tone: 'err' });
        } else {
          next.interfaces[next.activeIf].ip = ip;
          next.interfaces[next.activeIf].mask = mask;
          out.push({
            text: `Adresse IP ${ip} ${mask} configurée sur ${next.interfaces[next.activeIf].short}.`,
            tone: 'ok',
          });
        }
      } else {
        out.push({ text: '% Entrez d’abord dans une interface SVI (ex: int Vlan10).', tone: 'err' });
      }
    } else if (cmd === 'ip' && rest[0]?.toLowerCase() === 'route' && rest[1] && rest[2] && rest[3]) {
      if (next.mode === 'config' || next.mode === 'if' || next.mode === 'vlan') {
        const [, network, mask, nextHop] = rest;
        if (!isValidIpv4(network) || !isValidIpv4(mask) || !isValidIpv4(nextHop)) {
          out.push({ text: '% Syntaxe attendue : ip route 0.0.0.0 0.0.0.0 10.0.0.1', tone: 'err' });
        } else {
          const exists = next.routes.some(
            (r) => r.network === network && r.mask === mask && r.nextHop === nextHop
          );
          if (!exists) {
            next.routes.push({ network, mask, nextHop });
          }
          out.push({ text: `Route statique ajoutée : ${network} ${mask} via ${nextHop}.`, tone: 'ok' });
        }
      } else {
        out.push({ text: '% Passez en mode configuration (conf t) pour ajouter une route.', tone: 'err' });
      }
    } else if (cmd === 'show' || cmd === 'sh' || (cmd === 'do' && (rest[0] === 'show' || rest[0] === 'sh'))) {
      const sub = (cmd === 'do' ? rest.slice(1) : rest).join(' ').toLowerCase();
      if (sub.startsWith('vlan')) {
        const rows = Object.entries(next.vlans)
          .sort(([a], [b]) => Number(a) - Number(b))
          .map(([id, name]) => {
            const vid = Number(id);
            const ports = Object.values(next.interfaces)
              .filter((i) => i.mode === 'access' && i.accessVlan === vid)
              .map((i) => i.short)
              .join(', ');
            return `${String(vid).padEnd(6)} ${name.padEnd(20)} active    ${ports}`;
          });
        out.push({
          tone: 'info',
          text: ['VLAN   Name                 Status    Ports', '----   -------------------- --------- ------------------------', ...rows].join('\n'),
        });
      } else if (sub.startsWith('ip int')) {
        const rows = Object.values(next.interfaces).map((i) => {
          const ipCol = (i.ip ?? 'unassigned').padEnd(16);
          const statusCol = (i.adminUp ? 'up' : 'administratively down').padEnd(22);
          const protoCol = i.adminUp ? 'up' : 'down';
          return `${i.short.padEnd(10)} ${ipCol} YES manual ${statusCol} ${protoCol}`;
        });
        out.push({
          tone: 'info',
          text: ['Interface  IP-Address       OK? Method Status                 Protocol', ...rows].join('\n'),
        });
      } else if (sub.startsWith('ip rou')) {
        const linesOut = ['Codes: C - connected, S - static, * - candidate default', ''];
        Object.values(next.interfaces).forEach((i) => {
          if (i.ip && i.adminUp) {
            linesOut.push(`C    ${i.ip}/24 is directly connected, ${i.short}`);
          }
        });
        next.routes.forEach((r) => {
          const flag = r.network === '0.0.0.0' ? 'S*' : 'S ';
          linesOut.push(`${flag}   ${r.network} ${r.mask} [1/0] via ${r.nextHop}`);
        });
        if (linesOut.length === 2) {
          linesOut.push('(Aucune route active — configurez une SVI ou ip route)');
        }
        out.push({ tone: 'info', text: linesOut.join('\n') });
      } else if (sub.startsWith('run')) {
        const cfg = [
          `hostname ${next.hostname}`,
          '!',
          ...Object.entries(next.vlans)
            .filter(([id]) => Number(id) !== 1)
            .map(([id, name]) => `vlan ${id}\n name ${name}`),
          '!',
          ...Object.values(next.interfaces).map((i) => {
            const linesIf = [`interface ${i.name}`];
            if (i.mode === 'trunk') linesIf.push(' switchport mode trunk');
            if (i.mode === 'access') {
              linesIf.push(' switchport mode access');
              linesIf.push(` switchport access vlan ${i.accessVlan}`);
            }
            if (i.ip && i.mask) linesIf.push(` ip address ${i.ip} ${i.mask}`);
            linesIf.push(i.adminUp ? ' no shutdown' : ' shutdown');
            return linesIf.join('\n');
          }),
          '!',
          ...next.routes.map((r) => `ip route ${r.network} ${r.mask} ${r.nextHop}`),
          'end',
        ];
        out.push({ tone: 'info', text: cfg.join('\n') });
      } else {
        out.push({
          text: '% Option show non reconnue. Essayez : show vlan brief, show ip interface brief, show ip route, show running-config.',
          tone: 'err',
        });
      }
    } else if (cmd === 'ping' && rest[0]) {
      const target = rest[0];
      playPacket();
      const gi1 = next.interfaces['Gi0/1'];
      const svi10 = next.interfaces.Vlan10;
      const canReachVlan10Host =
        target === '192.168.10.10' &&
        Boolean(next.vlans[10]) &&
        gi1.adminUp &&
        gi1.mode === 'access' &&
        gi1.accessVlan === 10 &&
        svi10.adminUp &&
        Boolean(svi10.ip?.startsWith('192.168.10.'));

      const canReachDefaultGw =
        target === '10.0.0.1' &&
        next.interfaces['Gi0/24'].adminUp &&
        next.interfaces['Gi0/24'].mode === 'trunk' &&
        next.routes.some((r) => r.nextHop === '10.0.0.1');

      if (canReachVlan10Host || canReachDefaultGw) {
        if (target === '192.168.10.10') {
          next.pingSuccess = true;
        }
        out.push({
          tone: 'ok',
          text: [
            `Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:`,
            '!!!!!',
            'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms',
          ].join('\n'),
        });
      } else {
        out.push({
          tone: 'err',
          text: [
            `Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:`,
            '.....',
            'Success rate is 0 percent (0/5)',
            target === '192.168.10.10'
              ? 'Indice : vérifiez que VLAN 10 existe, Gi0/1 est UP en access VLAN 10, et Vlan10 a l’IP 192.168.10.1 UP.'
              : 'Indice : vérifiez la route statique et l’état UP de l’interface uplink Gi0/24.',
          ].join('\n'),
        });
      }
    } else {
      playError();
      out.push({
        text: `% Invalid input detected at '^' marker ("${trimmed}"). Tapez "?" pour voir les commandes supportées.`,
        tone: 'err',
      });
    }

    setSw(next);
    setHistory((prev) => [trimmed, ...prev.slice(0, 39)]);
    setHistoryIdx(-1);
    setLines((prev) => [...prev, { prompt: promptBefore, text: trimmed }, ...out]);
    setInput('');
    checkAward(next);
    window.setTimeout(() => {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 20);
  };

  const handleReset = () => {
    playClick();
    setSw(createInitialState());
    setInput('');
    setLines([
      { text: 'Équipement redémarré (reload). Configuration remise à zéro.', tone: 'info' },
    ]);
  };

  const physicalPorts = ['Gi0/1', 'Gi0/2', 'Gi0/3', 'Gi0/24'].map((k) => sw.interfaces[k]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Simulateur Réseau L2/L3 · Cisco IOS CLI · {completedCount}/{objectives.length} objectifs validés
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Simulateur Switch &amp; Routeur Cisco IOS
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Configurez un vrai switch multicouche en ligne de commande : VLANs 802.1Q, ports Access/Trunk, passerelle SVI et routage statique avec panneau matériel réactif en direct.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05] w-fit"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Réinitialiser le switch
        </button>
      </div>

      {/* Live Hardware Front Panel Visualizer */}
      <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-[#0B1220] text-slate-100 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400">
          <span>CHÂSSIS {sw.hostname} · L3 MANAGED SWITCH</span>
          <span>
            VLANs actifs : {Object.entries(sw.vlans).map(([id, n]) => `${id} (${n})`).join(' · ')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {physicalPorts.map((port) => {
            const isSelected = sw.activeIf === port.short;
            return (
              <div
                key={port.short}
                className={`rounded-lg border p-3.5 transition-colors ${
                  isSelected
                    ? 'border-sky-400 bg-sky-500/10'
                    : port.adminUp
                      ? 'border-emerald-500/35 bg-white/[0.03]'
                      : 'border-white/10 bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-white">{port.short}</span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      port.adminUp ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {port.adminUp ? 'LINK UP' : 'ADMIN DOWN'}
                  </span>
                </div>
                <div className="mt-2 font-mono text-xs text-sky-300">
                  {port.mode === 'trunk' ? 'TRUNK 802.1Q' : `ACCESS · VLAN ${port.accessVlan}`}
                </div>
                <div className="mt-1 text-[11px] text-slate-400 truncate">{port.peerLabel}</div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs font-mono text-slate-300">
          <span>
            SVI Vlan10 :{' '}
            <strong className="text-white">
              {sw.interfaces.Vlan10.ip ?? 'unassigned'}
            </strong>{' '}
            ({sw.interfaces.Vlan10.adminUp ? 'UP' : 'DOWN'})
          </span>
          <span>
            Routes statiques :{' '}
            <strong className="text-white">
              {sw.routes.length > 0
                ? sw.routes.map((r) => `${r.network}/${r.mask} → ${r.nextHop}`).join(', ')
                : 'aucune'}
            </strong>
          </span>
        </div>
      </div>

      {/* Main Split: Terminal + Objectives */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive CLI */}
        <div className="lg:col-span-8 space-y-3">
          <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-[#070D19] text-slate-100 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="inline-flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-sky-400" />
                Console série · {getPrompt(sw)}
              </span>
              <span>↑↓ historique · Entrée exécuter</span>
            </div>

            <div className="p-4 h-[340px] overflow-y-auto font-mono text-xs space-y-2 leading-relaxed">
              {lines.map((line, i) => (
                <div key={i} className="whitespace-pre-wrap break-words">
                  {line.prompt !== undefined ? (
                    <div>
                      <span className="text-sky-400 font-semibold">{line.prompt} </span>
                      <span className="text-white">{line.text}</span>
                    </div>
                  ) : (
                    <div
                      className={
                        line.tone === 'ok'
                          ? 'text-emerald-400'
                          : line.tone === 'err'
                            ? 'text-rose-400'
                            : 'text-slate-300'
                      }
                    >
                      {line.text}
                    </div>
                  )}
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeCommand(input);
              }}
              className="px-4 py-3 border-t border-white/10 flex items-center gap-2 bg-[#0A1324]"
            >
              <span className="font-mono text-xs font-semibold text-sky-400 shrink-0">
                {getPrompt(sw)}
              </span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && history.length > 0) {
                    e.preventDefault();
                    const nextIdx = Math.min(history.length - 1, historyIdx + 1);
                    setHistoryIdx(nextIdx);
                    setInput(history[nextIdx]);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    const nextIdx = historyIdx - 1;
                    if (nextIdx < 0) {
                      setHistoryIdx(-1);
                      setInput('');
                    } else {
                      setHistoryIdx(nextIdx);
                      setInput(history[nextIdx]);
                    }
                  }
                }}
                placeholder="Saisissez une commande IOS (ex: enable, conf t, show vlan brief)…"
                className="flex-1 min-w-0 bg-transparent font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none"
                aria-label="Commande Cisco IOS"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] shrink-0"
              >
                <Play className="w-3 h-3" />
                Exécuter
              </button>
            </form>
          </div>

          {/* Quick Command Palette */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Commandes rapides (cliquez pour exécuter immédiatement) :
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SNIPPETS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    playClick();
                    executeCommand(s.cmd);
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-500/15 hover:text-[#0284C7] dark:hover:text-sky-300 transition-colors"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mission Checklist */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Cahier des charges CCNA
              </h3>
              <span className="font-mono text-xs font-semibold text-[#0284C7] dark:text-sky-400 tabular-nums">
                {completedCount}/{objectives.length}
              </span>
            </div>

            <div className="space-y-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
              {objectives.map((obj) => (
                <div key={obj.id} className="pt-3 first:pt-0 flex items-start gap-2.5">
                  {obj.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 min-w-0">
                    <div
                      className={`text-xs font-semibold leading-snug ${
                        obj.done
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {obj.label}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 break-words">
                      {obj.hint}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {completedCount === objectives.length && (
              <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                <Zap className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Switch L3 entièrement opérationnel !</strong> +150 XP attribués pour votre configuration VLAN, Trunk 802.1Q, SVI et routage.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
