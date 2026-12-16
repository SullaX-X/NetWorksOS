export type DeviceType = 'router' | 'switch' | 'pc';

export type LabKind = 'cisco' | 'net_calc' | 'packet_lab' | 'linux_lab' | 'crypto_lab';

export type ProjectCode =
  | 'NET-1'
  | 'NET-2'
  | 'NET-3'
  | 'NET-4'
  | 'SYS-1'
  | 'SYS-2'
  | 'CRY-1'
  | 'CRY-2';

export interface MissionMeta {
  id: string;
  project: ProjectCode;
  labKind: LabKind;
  chapterId?: number;
  subLabId?: string;
  title: string;
  subtitle: string;
  handbookTopic: string;
  difficulty: 'base' | 'mid' | 'hard';
}

export interface Port {
  id: string;
  name: string;
  state: 'up' | 'down';
  vlan?: number;
  mode?: 'access' | 'trunk';
  encapsulation?: 'dot1q';
  nativeVlan?: number;
  allowedVlans?: string;
  nonegotiate?: boolean;
  channelGroup?: number;
  channelMode?: 'on' | 'active' | 'passive';
  ip?: string;
  mask?: string;
  speed?: string;
  duplex?: 'auto' | 'full' | 'half';
  mac?: string;
  aclIn?: string;
  aclOut?: string;
  nat?: 'inside' | 'outside';
  ospfMd5Key?: { id: number; key: string };
  hsrp?: { group: number; vip: string; priority: number; preempt: boolean };
  igmpGroup?: string;
}

export interface Device {
  id: string;
  type: DeviceType;
  name: string;
  hostname?: string;
  domainName?: string;
  ports: Record<string, Port>;
  position: { x: number; y: number };
  model?: string;
  ip?: string;
  mac?: string;
  stpMode?: string;
  routes?: Array<{ network: string; mask: string; nextHop: string }>;
  ospfNetworks?: string[];
  ospfAreaAuth?: Record<number, 'md5'>;
  acls?: string[];
  natPools?: string[];
  vlans?: number[];
  vlanNames?: Record<number, string>;
  flashFormatted?: boolean;
  users?: Array<{ username: string; privilege?: number; secret: string }>;
  rsaKeyBits?: number;
  vty?: { loginLocal?: boolean; transportInput?: string };
  dnsServer?: boolean;
  dnsHosts?: Record<string, string>;
  nameServer?: string;
  ntpMaster?: number;
  ntpServer?: string;
  dhcpExcluded?: string[];
  dhcpPools?: Array<{
    name: string;
    network?: string;
    mask?: string;
    defaultRouter?: string;
    dnsServer?: string;
    excludedBeforeCreate?: boolean;
  }>;
  sshAttempted?: boolean;
}

export interface Cable {
  id: string;
  source: string; // Device ID
  target: string; // Device ID
  sourcePort: string;
  targetPort: string;
  state: 'up' | 'down' | 'blocked';
}

export interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'system' | 'success' | 'error';
  text: string;
}

export type CLIMode =
  | 'exec'
  | 'priv'
  | 'config'
  | 'config-vlan'
  | 'config-if'
  | 'config-if-range'
  | 'config-router'
  | 'config-dhcp'
  | 'config-line';

export interface ActivePing {
  fromId: string;
  toId: string;
  success: boolean;
  id: string;
  targetName: string;
}

export interface GameState {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  activeLab: LabKind;
  activeMissionId: string;
  completedMissions: string[];
  currentChapter: number;
  maxChapterUnlocked: number;
  uptime: number;
  ticket: string;
  ticketGoal: string;
  tutorialStep: number;
  devices: Device[];
  cables: Cable[];
  terminalHistory: TerminalLine[];
  commandHistory: string[];
  selectedDevice: string | null;
  inspectedDeviceId: string | null;
  activePing: ActivePing | null;
  cliMode: CLIMode;
  cliContext: string | null;
  cliRangePorts: string[];

  selectDevice: (id: string | null) => void;
  setInspectedDeviceId: (id: string | null) => void;
  triggerPing: (fromDevId: string, targetNameOrIp: string) => boolean;
  updateDevicePosition: (id: string, position: { x: number; y: number }) => void;
  processCommand: (command: string) => void;
  appendTerminal: (type: TerminalLine['type'], text: string) => void;
  checkWinCondition: () => void;
  advanceChapter: () => void;
  loadChapter: (chapter: number) => void;
  selectMission: (missionId: string) => void;
  markMissionComplete: (missionId: string) => void;
  resetProgress: () => void;
  resetUptime: () => void;
}
