import React, { useState } from 'react';
import {
  Activity,
  Binary,
  CloudCog,
  Container,
  FolderTree,
  HardDrive,
  KeyRound,
  MailWarning,
  MonitorCheck,
  Network,
  Radar,
  ScanSearch,
  Server,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  FileKey2,
} from 'lucide-react';
import type { LabWalkthroughId } from '../data/labWalkthroughAnimationsData';
import type { CyberAttackId } from '../data/cyberAttackSimulations';
import { LabAnimationGuide } from './labs/LabAnimationGuide';
import { PacketSimulatorView } from './PacketSimulatorView';
import { IpSubnetLab } from './labs/IpSubnetLab';
import { NmapAuditLab } from './labs/NmapAuditLab';
import { CloudArchitectLab } from './labs/CloudArchitectLab';
import { AntiDdosGame } from './labs/AntiDdosGame';
import { BackupPraLab } from './labs/BackupPraLab';
import { InteractiveTopologyLab } from './labs/InteractiveTopologyLab';
import { NetworkSnifferLab } from './labs/NetworkSnifferLab';
import { DockerHardeningLab } from './labs/DockerHardeningLab';
import { LiveAttackLab } from './labs/LiveAttackLab';
import { PasswordEntropyLab } from './labs/PasswordEntropyLab';
import { RealTestEnvironmentLab } from './labs/RealTestEnvironmentLab';
import { WiresharkTcpdumpLab } from './labs/WiresharkTcpdumpLab';
import { AzureMonitorLab } from './labs/AzureMonitorLab';
import { ExpertAdvancedLiveLab } from './labs/ExpertAdvancedLiveLab';
import { SocLiveMonitoringLab } from './labs/SocLiveMonitoringLab';
import { ServerDbAuthLab } from './labs/ServerDbAuthLab';
import { NetworkArchitectSandboxLab } from './labs/NetworkArchitectSandboxLab';
import { NetworkTerminalLab } from './labs/NetworkTerminalLab';
import { JwtTlsAuditorLab } from './labs/JwtTlsAuditorLab';

export interface EmbeddedCourseLabMeta {
  labId: LabWalkthroughId;
  tabLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const EMBEDDED_COURSE_LABS: Record<number, EmbeddedCourseLabMeta> = {
  1: { labId: 'packet', tabLabel: '4. Lab Paquets live', icon: Activity },
  2: { labId: 'ip', tabLabel: '4. Lab IP & CIDR', icon: Binary },
  3: { labId: 'nmap', tabLabel: '4. Lab Nmap & Ports', icon: ScanSearch },
  4: { labId: 'architect', tabLabel: '4. Lab Architecte Cloud', icon: CloudCog },
  5: { labId: 'ddos', tabLabel: '4. Lab Résilience DDoS', icon: ShieldAlert },
  6: { labId: 'backup', tabLabel: '4. Lab PRA & Sobriété', icon: HardDrive },
  7: { labId: 'topology', tabLabel: '4. Lab Topologie live', icon: Network },
  8: { labId: 'sniffer', tabLabel: '4. Lab Dissection OSI', icon: Radar },
  9: { labId: 'dockersec', tabLabel: '4. Lab Docker live', icon: Container },
  10: { labId: 'phishing', tabLabel: '4. Lab Phishing / AiTM', icon: MailWarning },
  11: { labId: 'password', tabLabel: '4. Lab Crypto & Hachage', icon: KeyRound },
  12: { labId: 'realtestbed', tabLabel: '4. Lab Banc CI/CD live', icon: Server },
  13: { labId: 'wireshark', tabLabel: '4. Lab Wireshark live', icon: Radar },
  14: { labId: 'azure', tabLabel: '4. Lab Azure Monitor', icon: MonitorCheck },
  15: { labId: 'admastery', tabLabel: '4. Lab Active Directory', icon: FolderTree },
  16: { labId: 'monitoring', tabLabel: '4. Lab SOC Monitoring', icon: ShieldCheck },
  17: { labId: 'authz', tabLabel: '4. Lab Zero Trust Services', icon: ShieldAlert },
  20: { labId: 'sandbox', tabLabel: '4. Lab Switch & VLANs', icon: Network },
  21: { labId: 'terminal', tabLabel: '4. Lab Terminal Réseau', icon: Terminal },
  22: { labId: 'jwttls', tabLabel: '4. Lab Auditeur JWT/TLS', icon: FileKey2 },
};

interface CourseEmbeddedLiveLabProps {
  islandId: number;
  onAwardLabXp?: (xp: number) => void;
}

export const CourseEmbeddedLiveLab: React.FC<CourseEmbeddedLiveLabProps> = ({
  islandId,
  onAwardLabXp,
}) => {
  const [neutralizedAttacks, setNeutralizedAttacks] = useState<CyberAttackId[]>([]);
  const meta = EMBEDDED_COURSE_LABS[islandId];

  if (!meta) return null;

  const handleNeutralize = (attackId: CyberAttackId) => {
    setNeutralizedAttacks((prev) => {
      if (prev.includes(attackId)) return prev;
      onAwardLabXp?.(90);
      return [...prev, attackId];
    });
  };

  return (
    <section className="space-y-5">
      <LabAnimationGuide labId={meta.labId} />

      {islandId === 1 && <PacketSimulatorView />}
      {islandId === 2 && <IpSubnetLab />}
      {islandId === 3 && <NmapAuditLab onAuditComplete={() => onAwardLabXp?.(75)} />}
      {islandId === 4 && <CloudArchitectLab />}
      {islandId === 5 && <AntiDdosGame onWinBonusXp={() => onAwardLabXp?.(85)} />}
      {islandId === 6 && <BackupPraLab />}
      {islandId === 7 && (
        <InteractiveTopologyLab onCompleteChallenges={() => onAwardLabXp?.(100)} />
      )}
      {islandId === 8 && (
        <NetworkSnifferLab onCompleteChallenges={() => onAwardLabXp?.(95)} />
      )}
      {islandId === 9 && <DockerHardeningLab onHardened={() => onAwardLabXp?.(85)} />}
      {islandId === 10 && (
        <LiveAttackLab
          attackId="phishing"
          neutralizedIds={neutralizedAttacks}
          onNeutralizeAttack={handleNeutralize}
          onSelectAttack={() => undefined}
        />
      )}
      {islandId === 11 && <PasswordEntropyLab />}
      {islandId === 12 && (
        <RealTestEnvironmentLab onCompleteProbe={() => onAwardLabXp?.(100)} />
      )}
      {islandId === 13 && <WiresharkTcpdumpLab />}
      {islandId === 14 && <AzureMonitorLab />}
      {islandId === 15 && (
        <ExpertAdvancedLiveLab
          labId="admastery"
          onCompleteLab={() => onAwardLabXp?.(100)}
        />
      )}
      {islandId === 16 && (
        <SocLiveMonitoringLab onCompleteInvestigation={(xp) => onAwardLabXp?.(xp)} />
      )}
      {islandId === 17 && (
        <ServerDbAuthLab onCompleteHardening={() => onAwardLabXp?.(100)} />
      )}
      {islandId === 20 && <NetworkArchitectSandboxLab />}
      {islandId === 21 && (
        <NetworkTerminalLab onCompleteMissions={() => onAwardLabXp?.(90)} />
      )}
      {islandId === 22 && <JwtTlsAuditorLab onCompleteAudit={() => onAwardLabXp?.(85)} />}
    </section>
  );
};
