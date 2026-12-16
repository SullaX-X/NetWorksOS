import { create } from 'zustand';
import { GameState, Device, TerminalLine } from '../types';
import { chapters } from '../data/chapters';
import { MISSIONS, getMissionById, getMissionByChapter } from '../data/curriculum';
import { soundManager } from '../utils/audio';
import { evaluateChapterWin, evaluatePing, executeCiscoCommand } from '../engine/ciscoEngine';

let terminalIdCounter = 0;
const genId = () => (++terminalIdCounter).toString();

const PROGRESS_STORAGE_KEY = 'cybersec-odyssey-progress-v1';

function loadCompletedMissions(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCompletedMissions(missions: string[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(missions));
  } catch {
    // ignore quota/private mode errors
  }
}

export function enrichDevices(devs: Device[]): Device[] {
  return devs.map((d) => {
    let model = d.model || 'Cisco Standard Device';
    let ip = d.ip;
    let mac = d.mac;

    if (d.type === 'switch') {
      model =
        d.id === 'sw1'
          ? 'Cisco 3745 EtherSwitch (NM-16ESW)'
          : d.id === 'sw2'
          ? 'Cisco Catalyst 2960-Plus'
          : 'Cisco Catalyst 3560-CX';
      ip = ip || (d.id === 'sw1' ? '192.168.1.254' : d.id === 'sw2' ? '192.168.1.253' : '192.168.1.252');
      mac = mac || `00:1E:BD:44:${d.id.toUpperCase().padStart(2, '0')}:01`;
    } else if (d.type === 'router') {
      model = d.id === 'r_edge' ? 'Cisco ISR 4451-X Security Router' : 'Cisco 3745 IOS Router';
      ip = ip || (d.id === 'r1' ? '10.0.0.1' : d.id === 'r2' ? '10.0.0.2' : d.id === 'r3' ? '10.0.0.3' : '203.0.113.1');
      mac = mac || `00:0C:29:7A:${d.id.toUpperCase().padStart(2, '0')}:FE`;
    } else if (d.type === 'pc') {
      model = 'VPCS / Workstation';
      if (!ip) {
        if (d.name.includes('DEV-01') || d.id === 'pc1') ip = '192.168.10.11';
        else if (d.name.includes('DEV-02') || d.id === 'pc2') ip = '192.168.10.12';
        else if (d.name.includes('HR-01') || d.id === 'pc3') ip = '192.168.20.11';
        else if (d.name.includes('HR-02') || d.id === 'pc4') ip = '192.168.20.12';
        else ip = `192.168.1.${10 + (parseInt(d.id.replace(/\D/g, ''), 10) || 1)}`;
      }
      mac = mac || `F4:D4:88:29:${d.id.toUpperCase().padStart(2, '0')}:A1`;
    }

    const updatedPorts = { ...d.ports };
    Object.entries(updatedPorts).forEach(([key, p]) => {
      const speed = p.speed || (key.startsWith('g') ? '1000 Mbps' : '100 Mbps');
      const duplex = p.duplex || 'full';
      const portMac = p.mac || `${mac}:${key.replace('/', '')}`;
      updatedPorts[key] = {
        ...p,
        speed,
        duplex,
        mac: portMac,
      };
    });

    return {
      ...d,
      model,
      ip,
      mac,
      ports: updatedPorts,
    };
  });
}

const handleTutorial = (get: () => GameState, set: (partial: Partial<GameState>) => void, action: string, cmd?: string) => {
  const state = get();
  const step = state.tutorialStep;
  const chapter = state.currentChapter;
  let nextStep = step;
  let msg = '';

  if (chapter === 1) {
    if (step === 0 && action === 'select' && cmd === 'sw1') {
      nextStep = 1;
      msg = '🤖 Обучение [1/8]: Вы подключились к консоли коммутатора. Введите `enable` (или `en`).';
    } else if (step === 1 && action === 'mode' && cmd === 'priv') {
      nextStep = 2;
      msg = '🤖 Обучение [2/8]: Вы в привилегированном режиме (#). Войдите в конфигурацию: `configure terminal` (или `conf t`).';
    } else if (step === 2 && action === 'mode' && cmd === 'config') {
      nextStep = 3;
      msg = '🤖 Обучение [3/8]: Создайте изолированную сеть для разработчиков: `vlan 10`.';
    } else if (step === 3 && action === 'mode' && cmd === 'config-vlan') {
      nextStep = 4;
      msg = '🤖 Обучение [4/8]: VLAN 10 создан! Вернитесь назад командой `exit`.';
    } else if (step === 4 && action === 'mode' && cmd === 'config') {
      nextStep = 5;
      msg = '🤖 Обучение [5/8]: Перейдите к порту первого разработчика: `interface fa0/1`.';
    } else if (step === 5 && action === 'mode' && cmd === 'config-if' && state.cliContext === 'fa0/1') {
      nextStep = 6;
      msg = '🤖 Обучение [6/8]: Порт административно выключен. Поднимите его: `no shutdown` (или `no shut`).';
    } else if (step === 6 && action === 'cmd' && cmd === 'no shutdown') {
      nextStep = 7;
      msg = '🤖 Обучение [7/8]: Линк поднялся! Теперь привяжите порт к VLAN 10: `switchport access vlan 10`.';
    } else if (step === 7 && action === 'cmd' && cmd === 'vlan10') {
      nextStep = 8;
      msg = '🤖 Обучение [8/8]: Отлично! Теперь самостоятельно настройте порт `fa0/2` (no shut + VLAN 10).';
    }
  } else if (chapter === 8) {
    if (step === 0 && action === 'answer') {
      nextStep = 1;
      msg =
        '🤖 Наставник-Сетевик: Верно! Плоская сеть позволяет снифферу видеть чужой трафик. VLAN логически делит коммутатор на изолированные L2-сегменты.\n\nШаг 1: На старых Cisco база vlan.dat хранится на флеш-памяти. Выбери SW1 и введи `format flash:`';
    } else if (step === 1 && action === 'cmd' && cmd === 'format flash:' && state.selectedDevice === 'sw1') {
      nextStep = 2;
      msg =
        '🤖 Наставник-Сетевик: Отлично! Теперь зайди в `vlan database` и создай:\n`vlan 10 name DETECTIVES`\n`vlan 20 name INTERNS`\n`vlan 999 name BLACK_HOLE`';
    } else if (step === 2 && action === 'vlan_created' && cmd === 'sw1') {
      const dev = state.devices.find((d) => d.id === 'sw1');
      if (dev?.vlans?.includes(10) && dev.vlans.includes(20) && dev.vlans.includes(999)) {
        nextStep = 3;
        msg =
          '🤖 Наставник-Сетевик: VLAN созданы! Зайди в `conf t`, настрой `fa1/1` (access vlan 10 + no shut) и `fa1/2` (access vlan 20 + no shut).';
      }
    } else if (step === 3 && action === 'port_vlan' && cmd === 'sw1_fa1/1_10') {
      nextStep = 4;
      msg = '🤖 Наставник-Сетевик: Порт детективов готов! Теперь настрой `fa1/2` в VLAN 20.';
    } else if (step === 4 && action === 'port_vlan' && cmd === 'sw1_fa1/2_20') {
      nextStep = 5;
      msg =
        '🤖 Наставник-Сетевик: Теперь настрой защищенный Trunk на `fa1/15`: `switchport trunk encapsulation dot1q`, `switchport mode trunk`, `switchport trunk native vlan 999`, `switchport nonegotiate`, `no shut`.';
    } else if (step === 5 && action === 'trunk_native' && cmd === 'sw1_fa1/15_999') {
      nextStep = 6;
      msg = '🤖 Наставник-Сетевик: SW1 готов! Повтори настройку на SW2 (VLAN 10/20/999, access порты и защищенный trunk fa1/15).';
    }
  }

  if (nextStep !== step) {
    set({ tutorialStep: nextStep });
    setTimeout(() => {
      get().appendTerminal('system', msg);
    }, 300);
  }
};

const getInitialTheme = (): 'dark' | 'light' => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
};

const initialChapter = chapters[1];
const initialMission = getMissionByChapter(1) || MISSIONS[0];

export const useGameStore = create<GameState>((set, get) => ({
  theme: getInitialTheme(),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  soundEnabled: true,
  toggleSound: () => {
    set((state) => {
      const next = !state.soundEnabled;
      soundManager.setMuted(!next);
      return { soundEnabled: next };
    });
  },
  activeLab: 'cisco',
  activeMissionId: initialMission.id,
  completedMissions: loadCompletedMissions(),
  currentChapter: 1,
  maxChapterUnlocked: 14,
  uptime: 100.0,
  ticket: initialChapter.ticket,
  ticketGoal: initialChapter.ticketGoal,
  tutorialStep: 0,
  devices: enrichDevices(JSON.parse(JSON.stringify(initialChapter.devices))),
  cables: JSON.parse(JSON.stringify(initialChapter.cables)),
  terminalHistory: [{ id: genId(), type: 'system', text: initialChapter.startMessage || '' }],
  commandHistory: [],
  selectedDevice: null,
  inspectedDeviceId: null,
  activePing: null,
  cliMode: 'exec',
  cliContext: null,
  cliRangePorts: [],

  setInspectedDeviceId: (id) => set({ inspectedDeviceId: id }),

  updateDevicePosition: (id, position) => {
    set((state) => ({
      devices: state.devices.map((d) => (d.id === id ? { ...d, position } : d)),
    }));
  },

  selectDevice: (id) => {
    set({ selectedDevice: id, cliMode: 'exec', cliContext: null, cliRangePorts: [] });
    const { devices, appendTerminal } = get();
    if (id) {
      const dev = devices.find((d) => d.id === id);
      if (dev) {
        appendTerminal('system', `Подключение к консоли ${dev.hostname || dev.name}... (${dev.model || dev.type})`);
        handleTutorial(get, set, 'select', id);
      }
    }
  },

  appendTerminal: (type, text) => {
    if (type === 'error') soundManager.playErrorBeep();
    else if (type === 'success') soundManager.playSuccessChime();

    set((state) => ({
      terminalHistory: [...state.terminalHistory, { id: genId(), type, text }],
    }));
  },

  resetUptime: () => set({ uptime: 100 }),

  markMissionComplete: (missionId) => {
    const { completedMissions } = get();
    if (!completedMissions.includes(missionId)) {
      const next = [...completedMissions, missionId];
      saveCompletedMissions(next);
      set({ completedMissions: next });
    }
  },

  resetProgress: () => {
    saveCompletedMissions([]);
    set({ completedMissions: [] });
  },

  selectMission: (missionId) => {
    const meta = getMissionById(missionId);
    if (!meta) return;

    if (meta.labKind === 'cisco' && meta.chapterId) {
      get().loadChapter(meta.chapterId);
      set({ activeLab: 'cisco', activeMissionId: meta.id });
    } else {
      set({
        activeLab: meta.labKind,
        activeMissionId: meta.id,
        ticket: meta.title,
        ticketGoal: meta.subtitle,
        inspectedDeviceId: null,
        selectedDevice: null,
        activePing: null,
      });
    }
  },

  advanceChapter: () => {
    const { activeMissionId } = get();
    const currentIdx = MISSIONS.findIndex((m) => m.id === activeMissionId);
    if (currentIdx !== -1 && currentIdx + 1 < MISSIONS.length) {
      get().selectMission(MISSIONS[currentIdx + 1].id);
    } else {
      get().appendTerminal('system', 'Поздравляем! Вы прошли все доступные миссии платформы!');
    }
  },

  loadChapter: (chapterNum) => {
    const ch = chapters.find((c) => c.id === chapterNum);
    if (!ch) return;
    const mission = getMissionByChapter(chapterNum);
    set({
      activeLab: 'cisco',
      activeMissionId: mission ? mission.id : `cisco-ch${chapterNum}`,
      currentChapter: chapterNum,
      tutorialStep: 0,
      ticket: ch.ticket,
      ticketGoal: ch.ticketGoal,
      devices: enrichDevices(JSON.parse(JSON.stringify(ch.devices))),
      cables: JSON.parse(JSON.stringify(ch.cables)),
      terminalHistory: [{ id: genId(), type: 'system', text: ch.startMessage || '' }],
      selectedDevice: null,
      inspectedDeviceId: null,
      activePing: null,
      cliMode: 'exec',
      cliContext: null,
      cliRangePorts: [],
    });
  },

  triggerPing: (fromDevId, targetNameOrIp) => {
    const { devices, cables, appendTerminal, checkWinCondition, currentChapter } = get();
    const fromDev = devices.find((d) => d.id === fromDevId);
    if (!fromDev) {
      appendTerminal('error', '% Устройство источника не найдено.');
      return false;
    }

    const clean = targetNameOrIp.trim().toLowerCase();
    const toDev = devices.find(
      (d) =>
        d.id.toLowerCase() === clean ||
        d.name.toLowerCase() === clean ||
        d.hostname?.toLowerCase() === clean ||
        d.ip?.toLowerCase() === clean ||
        Object.values(d.ports).some((p) => p.ip?.toLowerCase() === clean)
    );

    const evalRes = evaluatePing(currentChapter, devices, cables, fromDevId, targetNameOrIp);
    const pingTargetDisplay = evalRes.resolvedTargetName || toDev?.ip || targetNameOrIp;

    appendTerminal('input', `ping ${targetNameOrIp}`);
    appendTerminal(
      'output',
      `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${pingTargetDisplay}, timeout is 2 seconds:`
    );

    const pingId = String(Date.now());
    if (toDev) {
      set({
        activePing: {
          fromId: fromDev.id,
          toId: toDev.id,
          success: evalRes.connected,
          id: pingId,
          targetName: toDev.hostname || toDev.name,
        },
      });
    }

    soundManager.playPingPulse(evalRes.connected);

    setTimeout(() => {
      if (evalRes.connected) {
        appendTerminal(
          'output',
          `!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms (${evalRes.reason})`
        );
      } else {
        appendTerminal('error', `.....\nSuccess rate is 0 percent (0/5) — ${evalRes.reason}`);
      }
      checkWinCondition();
    }, 350);

    setTimeout(() => {
      const current = get().activePing;
      if (current && current.id === pingId) {
        set({ activePing: null });
      }
    }, 3200);

    return evalRes.connected;
  },

  checkWinCondition: () => {
    const { currentChapter, devices, cables, appendTerminal, activeMissionId, completedMissions, markMissionComplete } = get();
    const res = evaluateChapterWin(currentChapter, devices, cables);
    if (!res.won) return;

    if (res.updatedCables) {
      set({ cables: res.updatedCables });
    }

    const alreadyWon = completedMissions.includes(activeMissionId);
    markMissionComplete(activeMissionId);

    if (!alreadyWon) {
      res.successMessages?.forEach((m) => appendTerminal(m.type, m.text));
    }
  },

  processCommand: (command) => {
    const {
      selectedDevice,
      cliMode,
      cliContext,
      cliRangePorts,
      devices,
      cables,
      appendTerminal,
      checkWinCondition,
      currentChapter,
      tutorialStep,
      triggerPing,
    } = get();

    if (!selectedDevice) {
      appendTerminal('error', 'Устройство не выбрано. Выберите устройство на карте.');
      return;
    }

    const dev = devices.find((d) => d.id === selectedDevice);
    if (!dev) return;

    const devDisplay = dev.hostname || dev.name;
    let prompt = `${devDisplay}>`;
    if (cliMode === 'priv') prompt = `${devDisplay}#`;
    else if (cliMode === 'config') prompt = `${devDisplay}(config)#`;
    else if (cliMode === 'config-vlan') prompt = `${devDisplay}(config-vlan)#`;
    else if (cliMode === 'config-if') prompt = `${devDisplay}(config-if)#`;
    else if (cliMode === 'config-if-range') prompt = `${devDisplay}(config-if-range)#`;
    else if (cliMode === 'config-router') prompt = `${devDisplay}(config-router)#`;
    else if (cliMode === 'config-dhcp') prompt = `${devDisplay}(dhcp-config)#`;
    else if (cliMode === 'config-line') prompt = `${devDisplay}(config-line)#`;

    appendTerminal('input', `${prompt} ${command}`);

    set((state) => ({
      commandHistory: [command, ...state.commandHistory.filter((c) => c !== command)].slice(0, 50),
    }));

    const cmd = command.trim();
    if (!cmd) return;
    const lowerCmd = cmd.toLowerCase();

    if (currentChapter === 8 && tutorialStep === 0) {
      handleTutorial(get, set, 'answer', lowerCmd);
      if (!['enable', 'en', 'format flash:', 'vlan database', 'conf t', 'configure terminal'].includes(lowerCmd)) {
        return;
      }
    }

    const stepResult = executeCiscoCommand(cmd, {
      currentChapter,
      devices,
      cables,
      selectedDeviceId: selectedDevice,
      cliMode,
      cliContext,
      cliRangePorts,
    });

    if (stepResult.clearTerminal) {
      set({ terminalHistory: [] });
      return;
    }

    if (stepResult.pingTarget) {
      triggerPing(dev.id, stepResult.pingTarget);
      return;
    }

    set({
      devices: stepResult.devices,
      cables: stepResult.cables,
      cliMode: stepResult.cliMode,
      cliContext: stepResult.cliContext,
      cliRangePorts: stepResult.cliRangePorts,
    });

    if (stepResult.playPortSound) {
      soundManager.playPortStateChange();
    }

    stepResult.outputs.forEach((out) => appendTerminal(out.type, out.text));
    stepResult.tutorialEvents.forEach((ev) => handleTutorial(get, set, ev.action, ev.cmd));

    if (stepResult.shouldCheckWin) {
      checkWinCondition();
    }
  },
}));
