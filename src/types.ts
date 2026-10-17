export type DeviceType = 'router' | 'switch' | 'pc';

export interface Port {
  id: string;
  name: string;
  state: 'up' | 'down';
  vlan?: number;
  mode?: 'access' | 'trunk';
  nativeVlan?: number;
  aclIn?: string;
  aclOut?: string;
  nat?: 'inside' | 'outside';
}

export interface Device {
  id: string;
  type: DeviceType;
  name: string;
  ports: Record<string, Port>;
  position: { x: number; y: number };
  stpMode?: string;
  routes?: Array<{network: string, mask: string, nextHop: string}>;
  ospfNetworks?: string[];
  acls?: string[];
  natPools?: string[];
  vlans?: number[];
};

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

export type CLIMode = 'exec' | 'priv' | 'config' | 'config-vlan' | 'config-if' | 'config-router';

export interface GameState {
  theme: "dark" | "light";
  toggleTheme: () => void;
  currentChapter: number; maxChapterUnlocked: number;
  uptime: number;
  ticket: string;
  ticketGoal: string;
  tutorialStep: number;
  devices: Device[];
  cables: Cable[];
  terminalHistory: TerminalLine[];
  selectedDevice: string | null;
  cliMode: CLIMode;
  cliContext: string | null;

  selectDevice: (id: string | null) => void;
  updateDevicePosition: (id: string, position: { x: number; y: number }) => void;
  processCommand: (command: string) => void;
  appendTerminal: (type: TerminalLine['type'], text: string) => void;
  checkWinCondition: () => void;
  advanceChapter: () => void; loadChapter: (chapter: number) => void;
  resetUptime: () => void;
}
