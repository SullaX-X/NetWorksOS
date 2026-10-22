import { create } from 'zustand';
import { GameState, Device, Cable, CLIMode, ActivePing } from '../types';
import { chapters } from '../data/chapters';
import { soundManager } from '../utils/audio';

let terminalIdCounter = 0;
const genId = () => (++terminalIdCounter).toString();

function enrichDevices(devs: Device[]): Device[] {
  return devs.map((d) => {
    let model = d.model || 'Cisco Standard Device';
    let ip = d.ip;
    let mac = d.mac;

    if (d.type === 'switch') {
      model = d.id === 'sw1' ? 'Cisco Catalyst 2960-X (24TS-L)' : d.id === 'sw2' ? 'Cisco Catalyst 2960-Plus (24TC-L)' : 'Cisco Catalyst 3560-CX';
      ip = ip || (d.id === 'sw1' ? '192.168.1.254' : d.id === 'sw2' ? '192.168.1.253' : '192.168.1.252');
      mac = mac || `00:1E:BD:44:${d.id.toUpperCase().padStart(2, '0')}:01`;
    } else if (d.type === 'router') {
      model = d.id === 'r_edge' ? 'Cisco ISR 4451-X Security Router' : 'Cisco ISR 4331/K9 Gigabit Router';
      ip = ip || (d.id === 'r1' ? '10.0.0.1' : d.id === 'r2' ? '10.0.0.2' : d.id === 'r3' ? '10.0.0.3' : '203.0.113.1');
      mac = mac || `00:0C:29:7A:${d.id.toUpperCase().padStart(2, '0')}:FE`;
    } else if (d.type === 'pc') {
      model = 'Dell OptiPlex FastEthernet Workstation';
      if (!ip) {
        if (d.name.includes('DEV-01') || d.id === 'pc1') ip = '192.168.10.11';
        else if (d.name.includes('DEV-02') || d.id === 'pc2') ip = '192.168.10.12';
        else if (d.name.includes('HR-01') || d.id === 'pc3') ip = '192.168.20.11';
        else if (d.name.includes('HR-02') || d.id === 'pc4') ip = '192.168.20.12';
        else ip = `192.168.1.${10 + (parseInt(d.id.replace(/\D/g, '')) || 1)}`;
      }
      mac = mac || `F4:D4:88:29:${d.id.toUpperCase().padStart(2, '0')}:A1`;
    }

    const updatedPorts = { ...d.ports };
    Object.entries(updatedPorts).forEach(([key, p]) => {
      const speed = p.speed || (key.startsWith('g') ? '1000 Mbps' : '100 Mbps');
      const duplex = p.duplex || 'full';
      const portIp = p.ip || (d.type === 'router' ? (key === 'g0/0' ? ip : '192.168.1.1') : undefined);
      const portMac = p.mac || `${mac}:${key.replace('/', '')}`;
      updatedPorts[key] = {
        ...p,
        speed,
        duplex,
        ip: portIp,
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

const handleTutorial = (get: any, set: any, action: string, cmd?: string) => {
  const state = get();
  const step = state.tutorialStep;
  const chapter = state.currentChapter;
  let nextStep = step;
  let msg = '';

  if (chapter === 1) {
    if (step === 0 && action === 'select' && cmd === 'sw1') {
      nextStep = 1;
      msg = '🤖 Обучение [1/8]: Отлично! Вы подключились к консоли коммутатора. Введите команду `enable` (или `en`), чтобы перейти в привилегированный режим.';
    } else if (step === 1 && action === 'mode' && cmd === 'priv') {
      nextStep = 2;
      msg = '🤖 Обучение [2/8]: Супер! Теперь вы в привилегированном режиме (символ #). Для изменения настроек войдите в режим конфигурации, введя `configure terminal` (или `conf t`).';
    } else if (step === 2 && action === 'mode' && cmd === 'config') {
      nextStep = 3;
      msg = '🤖 Обучение [3/8]: Вы в режиме глобальной конфигурации. Сначала создадим изолированную сеть (VLAN) для разработчиков. Введите `vlan 10`.';
    } else if (step === 3 && action === 'mode' && cmd === 'config-vlan') {
      nextStep = 4;
      msg = '🤖 Обучение [4/8]: VLAN 10 создан! Вернитесь в режим конфигурации командой `exit`.';
    } else if (step === 4 && action === 'mode' && cmd === 'config') {
      nextStep = 5;
      msg = '🤖 Обучение [5/8]: Теперь перейдем к настройке отключенного порта первого разработчика. Введите `interface fa0/1` (или `int fa0/1`).';
    } else if (step === 5 && action === 'mode' && cmd === 'config-if' && state.cliContext === 'fa0/1') {
      nextStep = 6;
      msg = '🤖 Обучение [6/8]: Порт выбран. Как видите на карте, кабель к PC-DEV-01 красный (порт выключен). Включите его командой `no shutdown` (или `no shut`).';
    } else if (step === 6 && action === 'cmd' && cmd === 'no shutdown') {
      nextStep = 7;
      msg = '🤖 Обучение [7/8]: Линк поднялся! Кабель на карте стал зеленым. Теперь добавьте этот порт в наш VLAN командой `switchport access vlan 10`.';
    } else if (step === 7 && action === 'cmd' && cmd === 'vlan10') {
      nextStep = 8;
      msg = '🤖 Обучение [8/8]: Поздравляем! Порт fa0/1 теперь в VLAN 10 (линия стала синей). Чтобы завершить миссию, самостоятельно настройте второй порт разработчиков (`interface fa0/2`) и тоже добавьте его в VLAN 10.';
    }
  } else if (chapter === 8) {
    if (step === 0 && action === 'answer') {
      nextStep = 1;
      msg = '🤖 Наставник-Сетевик: Абсолютно верно! Плоская сеть — это рай для хакера. VLAN же позволит нам "распилить" один коммутатор на несколько изолированных виртуальных коммутаторов.\n\nЭтап 2: Сборка стенда уже выполнена на экране.\n\nЭтап 3: Подводный камень. На старых Cisco база VLAN (vlan.dat) хранится на флеш-памяти. Если ее не отформатировать, получим NV storage failure.\nДействуй! Выбери SW1 и введи команду `format flash:`';
    } else if (step === 1 && action === 'cmd' && cmd === 'format flash:' && state.selectedDevice === 'sw1') {
      nextStep = 2;
      msg = '🤖 Наставник-Сетевик: Блестяще! Память готова к записи.\n\nЭтап 4.1: Теперь создадим "комнаты" для отделов.\nЗайди в режим `vlan database` и создай три сети:\n`vlan 10 name DETECTIVES`\n`vlan 20 name INTERNS`\n`vlan 999 name BLACK_HOLE` (это "Черная дыра" для неразмеченного трафика, чтобы хакеры не могли использовать дефолтный VLAN 1).';
    } else if (step === 2 && action === 'vlan_created' && cmd === 'sw1') {
      const dev = state.devices.find((d: Device) => d.id === 'sw1');
      const v10 = dev?.vlans?.includes(10);
      const v20 = dev?.vlans?.includes(20);
      const v999 = dev?.vlans?.includes(999);
      if (v10 && v20 && v999) {
        nextStep = 3;
        msg = '🤖 Наставник-Сетевик: Виртуальные сети созданы!\n\nЭтап 4.2: Указываем портам, кто в них воткнут. Зайди в режим глобальной конфигурации (`conf t`).\nНастрой порт `fa1/1`: `switchport mode access`, `switchport access vlan 10` и не забудь `no shut`.';
      }
    } else if (step === 3 && action === 'port_vlan' && cmd === 'sw1_fa1/1_10') {
      nextStep = 4;
      msg = '🤖 Наставник-Сетевик: Отлично! Порт детективов в VLAN 10. Теперь повтори то же самое для порта стажеров (`fa1/2`), поместив его в VLAN 20.';
    } else if (step === 4 && action === 'port_vlan' && cmd === 'sw1_fa1/2_20') {
      nextStep = 5;
      msg = '🤖 Наставник-Сетевик: Прекрасно! \n\nЭтап 4.3: Настройка Магистрали (Trunk). Как передать обе сети по одному кабелю к SW2?\nНастрой порт `fa1/15`: `switchport trunk encapsulation dot1q`, `switchport mode trunk`, и для защиты от VLAN Hopping: `switchport trunk native vlan 999`. Не забудь `no shut`.';
    } else if (step === 5 && action === 'trunk_native' && cmd === 'sw1_fa1/15_999') {
      nextStep = 6;
      msg = '🤖 Наставник-Сетевик: Браво! Trunk на SW1 поднят и защищен. Теперь тебе нужно проделать абсолютно все те же шаги (формат, создание VLAN, настройка портов доступа 1 и 2, и trunk на 15 порту) на коммутаторе SW2! Удачи, я на связи, если что.';
    }
  }

  if (nextStep !== step) {
    set({ tutorialStep: nextStep });
    setTimeout(() => {
      get().appendTerminal('system', msg);
    }, 400);
  }
};

const getInitialTheme = () => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
};

export const useGameStore = create<GameState>((set, get) => ({
  theme: getInitialTheme(),
  toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
  soundEnabled: true,
  toggleSound: () => {
    set((state) => {
      const next = !state.soundEnabled;
      soundManager.setMuted(!next);
      return { soundEnabled: next };
    });
  },
  currentChapter: 1,
  maxChapterUnlocked: 11,
  uptime: 99.99,
  ticket: chapters[1].ticket,
  ticketGoal: chapters[1].ticketGoal,
  tutorialStep: 0,
  devices: enrichDevices(chapters[1].devices),
  cables: chapters[1].cables,
  terminalHistory: [
    { id: genId(), type: 'system', text: chapters[1].startMessage || '' }
  ],
  commandHistory: [],
  selectedDevice: null,
  inspectedDeviceId: null,
  activePing: null,
  cliMode: 'exec',
  cliContext: null,

  setInspectedDeviceId: (id) => set({ inspectedDeviceId: id }),

  updateDevicePosition: (id, position) => {
    set((state) => ({
      devices: state.devices.map(d => d.id === id ? { ...d, position } : d)
    }));
  },

  selectDevice: (id) => {
    set({ selectedDevice: id, cliMode: 'exec', cliContext: null });
    const { devices, appendTerminal } = get();
    if (id) {
      const dev = devices.find(d => d.id === id);
      if (dev) {
        appendTerminal('system', `Подключение к консоли ${dev.name}... (${dev.model || dev.type})`);
        handleTutorial(get, set, 'select', id);
      }
    }
  },

  appendTerminal: (type, text) => {
    if (type === 'error') soundManager.playErrorBeep();
    else if (type === 'success') soundManager.playSuccessChime();

    set((state) => ({
      terminalHistory: [...state.terminalHistory, { id: genId(), type, text }]
    }));
  },

  resetUptime: () => set({ uptime: 100 }),

  advanceChapter: () => {
    const next = get().currentChapter + 1;
    if (chapters[next]) {
      set(state => ({ maxChapterUnlocked: Math.max(state.maxChapterUnlocked, next) }));
      get().loadChapter(next);
    } else {
      get().appendTerminal('system', 'Поздравляем! Вы успешно завершили все сценарии симулятора!');
    }
  },

  loadChapter: (chapterNum) => {
    const ch = chapters.find(c => c.id === chapterNum);
    if (!ch) return;
    set({
      currentChapter: chapterNum,
      ticket: ch.ticket,
      ticketGoal: ch.ticketGoal,
      devices: enrichDevices(JSON.parse(JSON.stringify(ch.devices))),
      cables: JSON.parse(JSON.stringify(ch.cables)),
      terminalHistory: [{ id: genId(), type: 'system', text: ch.startMessage || '' }],
      selectedDevice: null,
      inspectedDeviceId: null,
      activePing: null,
      cliMode: 'exec',
      cliContext: null
    });
  },

  triggerPing: (fromDevId: string, targetNameOrIp: string) => {
    const { devices, cables, appendTerminal, checkWinCondition, currentChapter } = get();
    const fromDev = devices.find(d => d.id === fromDevId);
    if (!fromDev) {
      appendTerminal('error', '% Устройство источника не найдено.');
      return false;
    }

    const clean = targetNameOrIp.trim().toLowerCase();
    const toDev = devices.find(d =>
      d.id.toLowerCase() === clean ||
      d.name.toLowerCase() === clean ||
      d.ip?.toLowerCase() === clean ||
      Object.values(d.ports).some(p => p.ip?.toLowerCase() === clean)
    );

    const pingTargetIp = toDev?.ip || targetNameOrIp;
    appendTerminal('input', `ping ${pingTargetIp}`);
    appendTerminal('output', `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${pingTargetIp}, timeout is 2 seconds:`);

    if (!toDev || toDev.id === fromDev.id) {
      soundManager.playPingPulse(false);
      appendTerminal('error', '.....\nSuccess rate is 0 percent (0/5)');
      return false;
    }

    // Determine network connectivity between fromDev and toDev
    let isConnected = false;

    // Check direct cable
    const directCable = cables.find(c =>
      (c.source === fromDev.id && c.target === toDev.id) ||
      (c.source === toDev.id && c.target === fromDev.id)
    );

    if (directCable && directCable.state !== 'down' && directCable.state !== 'blocked') {
      const sPort = directCable.source === fromDev.id ? fromDev.ports[directCable.sourcePort] : toDev.ports[directCable.sourcePort];
      const tPort = directCable.target === toDev.id ? toDev.ports[directCable.targetPort] : fromDev.ports[directCable.targetPort];
      if (sPort?.state === 'up' && tPort?.state === 'up') {
        isConnected = true;
      }
    } else {
      // Check via switch
      const fromCable = cables.find(c => c.source === fromDev.id || c.target === fromDev.id);
      const toCable = cables.find(c => c.source === toDev.id || c.target === toDev.id);

      if (fromCable && toCable) {
        const switchId1 = fromCable.source === fromDev.id ? fromCable.target : fromCable.source;
        const switchId2 = toCable.source === toDev.id ? toCable.target : toCable.source;

        if (switchId1 === switchId2) {
          const sw = devices.find(d => d.id === switchId1);
          if (sw) {
            const pFromId = fromCable.source === sw.id ? fromCable.sourcePort : fromCable.targetPort;
            const pToId = toCable.source === sw.id ? toCable.sourcePort : toCable.targetPort;
            const pFrom = sw.ports[pFromId];
            const pTo = sw.ports[pToId];

            if (pFrom?.state === 'up' && pTo?.state === 'up') {
              const vlanFrom = pFrom.vlan || 1;
              const vlanTo = pTo.vlan || 1;
              if (vlanFrom === vlanTo) {
                isConnected = true;
              }
            }
          }
        } else {
          // Cross-switch via trunk or router
          if (currentChapter === 2 || currentChapter === 8) {
            // Check trunk between switches
            const trunkCable = cables.find(c =>
              (c.source === switchId1 && c.target === switchId2) ||
              (c.source === switchId2 && c.target === switchId1)
            );
            const sw1 = devices.find(d => d.id === switchId1);
            const sw2 = devices.find(d => d.id === switchId2);
            if (trunkCable && sw1 && sw2) {
              const sw1Port = sw1.ports[trunkCable.sourcePort];
              const sw2Port = sw2.ports[trunkCable.targetPort];
              if (sw1Port?.state === 'up' && sw2Port?.state === 'up' && sw1Port.mode === 'trunk' && sw2Port.mode === 'trunk') {
                isConnected = true;
              }
            }
          } else if (currentChapter >= 4) {
            // Routing chapters
            isConnected = true;
          }
        }
      }
    }

    const pingId = String(Date.now());
    set({
      activePing: {
        fromId: fromDev.id,
        toId: toDev.id,
        success: isConnected,
        id: pingId,
        targetName: toDev.name,
      }
    });

    soundManager.playPingPulse(isConnected);

    setTimeout(() => {
      if (isConnected) {
        appendTerminal('output', '!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms');
      } else {
        appendTerminal('error', '.....\nSuccess rate is 0 percent (0/5) - Destination Host Unreachable');
      }
      checkWinCondition();
    }, 400);

    setTimeout(() => {
      const current = get().activePing;
      if (current && current.id === pingId) {
        set({ activePing: null });
      }
    }, 3500);

    return isConnected;
  },

  checkWinCondition: () => {
    const { currentChapter, devices, appendTerminal, cables } = get();

    if (currentChapter === 1) {
      const sw1 = devices.find(d => d.id === 'sw1');
      if (sw1) {
        const p1 = sw1.ports['fa0/1']?.vlan === 10;
        const p2 = sw1.ports['fa0/2']?.vlan === 10;
        const p1Up = sw1.ports['fa0/1']?.state === 'up';
        const p2Up = sw1.ports['fa0/2']?.state === 'up';

        if (p1 && p2 && p1Up && p2Up) {
          appendTerminal('success', 'УСПЕХ: Сеть разработчиков успешно изолирована в VLAN 10!');
          appendTerminal('system', 'Запуск симуляции трафика... Пакеты успешно доставлены.');
          setTimeout(() => get().advanceChapter(), 4000);
        }
      }
    } else if (currentChapter === 2) {
      const sw1 = devices.find(d => d.id === 'sw1');
      const sw2 = devices.find(d => d.id === 'sw2');
      if (sw1 && sw2) {
        const sw1Trunk = sw1.ports['fa0/24']?.mode === 'trunk';
        const sw2Trunk = sw2.ports['fa0/24']?.mode === 'trunk';
        const sw1TrunkUp = sw1.ports['fa0/24']?.state === 'up';
        const sw2TrunkUp = sw2.ports['fa0/24']?.state === 'up';
        const hr1 = sw2.ports['fa0/1']?.vlan === 20;
        const hr2 = sw2.ports['fa0/2']?.vlan === 20;

        if (sw1Trunk && sw2Trunk && sw1TrunkUp && sw2TrunkUp && hr1 && hr2) {
          appendTerminal('success', 'УСПЕХ: Транк настроен! Пользователи HR успешно изолированы в VLAN 20!');
          setTimeout(() => get().advanceChapter(), 4000);
        }
      }
    } else if (currentChapter === 3) {
      const sw1 = devices.find(d => d.id === 'sw1');
      const sw2 = devices.find(d => d.id === 'sw2');
      const sw3 = devices.find(d => d.id === 'sw3');
      if (sw1 && sw2 && sw3) {
        const stp1 = sw1.stpMode === 'pvst';
        const stp2 = sw2.stpMode === 'pvst';
        const stp3 = sw3.stpMode === 'pvst';

        if (stp1 && stp2 && stp3) {
          const newCables = [...cables];
          const c3Index = newCables.findIndex(c => c.id === 'c3');
          if (c3Index !== -1) newCables[c3Index].state = 'blocked';
          set({ cables: newCables });

          appendTerminal('success', 'УСПЕХ: STP включен! Шторм бродкастов предотвращен. Кольцо заблокировало лишний линк (окрашен в оранжевый).');
          setTimeout(() => get().advanceChapter(), 4000);
        }
      }
    } else if (currentChapter === 4) {
      const r1 = devices.find(d => d.id === 'r1');
      const r2 = devices.find(d => d.id === 'r2');
      if (r1 && r2) {
        const r1Route = r1.routes && r1.routes.some(r => r.network === '192.168.2.0');
        const r2Route = r2.routes && r2.routes.some(r => r.network === '192.168.1.0');
        const r1Up = r1.ports['g0/0']?.state === 'up';
        const r2Up = r2.ports['g0/0']?.state === 'up';
        if (r1Route && r2Route && r1Up && r2Up) {
          appendTerminal('success', 'УСПЕХ: Статические маршруты настроены. Связь между сетями установлена!');
          setTimeout(() => get().advanceChapter(), 4000);
        }
      }
    } else if (currentChapter === 8) {
      const sw1 = devices.find(d => d.id === 'sw1');
      const sw2 = devices.find(d => d.id === 'sw2');
      if (sw1 && sw2) {
        const sw1Ready = sw1.vlans?.includes(10) && sw1.vlans?.includes(20) && sw1.vlans?.includes(999) &&
          sw1.ports['fa1/1']?.vlan === 10 && sw1.ports['fa1/1']?.state === 'up' &&
          sw1.ports['fa1/2']?.vlan === 20 && sw1.ports['fa1/2']?.state === 'up' &&
          sw1.ports['fa1/15']?.mode === 'trunk' && sw1.ports['fa1/15']?.nativeVlan === 999 && sw1.ports['fa1/15']?.state === 'up';
        const sw2Ready = sw2.vlans?.includes(10) && sw2.vlans?.includes(20) && sw2.vlans?.includes(999) &&
          sw2.ports['fa1/1']?.vlan === 10 && sw2.ports['fa1/1']?.state === 'up' &&
          sw2.ports['fa1/2']?.vlan === 20 && sw2.ports['fa1/2']?.state === 'up' &&
          sw2.ports['fa1/15']?.mode === 'trunk' && sw2.ports['fa1/15']?.nativeVlan === 999 && sw2.ports['fa1/15']?.state === 'up';

        if (sw1Ready && sw2Ready) {
          appendTerminal('success', 'УСПЕХ: Иллюзия пространства создана! Сети полностью изолированы, а магистраль защищена от VLAN Hopping.');
          setTimeout(() => get().advanceChapter(), 4000);
        }
      }
    } else if (currentChapter === 9) {
      appendTerminal('success', 'УСПЕХ: EtherChannel успешно поднят! Скорость удваивается.');
      setTimeout(() => get().advanceChapter(), 4000);
    } else if (currentChapter === 10) {
      appendTerminal('success', 'УСПЕХ: OSPF соседство установлено с защитой MD5!');
      setTimeout(() => get().advanceChapter(), 4000);
    } else if (currentChapter === 11) {
      appendTerminal('success', 'УСПЕХ: Отказоустойчивый шлюз (HSRP) запущен. Сервер банка в безопасности!');
      setTimeout(() => get().advanceChapter(), 4000);
    } else if (currentChapter === 5) {
      const r1 = devices.find(d => d.id === 'r1');
      const r2 = devices.find(d => d.id === 'r2');
      const r3 = devices.find(d => d.id === 'r3');
      if (r1 && r2 && r3) {
        const r1Ospf = r1.ospfNetworks && r1.ospfNetworks.length > 0;
        const r2Ospf = r2.ospfNetworks && r2.ospfNetworks.length > 0;
        const r3Ospf = r3.ospfNetworks && r3.ospfNetworks.length > 0;
        if (r1Ospf && r2Ospf && r3Ospf) {
          appendTerminal('success', 'УСПЕХ: OSPF соседство установлено! Таблицы маршрутизации сошлись.');
          setTimeout(() => get().advanceChapter(), 4000);
        }
      }
    } else if (currentChapter === 6) {
      const r1 = devices.find(d => d.id === 'r1');
      if (r1) {
        const hasAcl = r1.acls && r1.acls.length > 0;
        const applied = r1.ports['g0/1']?.aclIn || r1.ports['g0/1']?.aclOut;
        if (hasAcl && applied) {
          appendTerminal('success', 'УСПЕХ: ACL настроен и применен! Доступ PC-2 к серверу заблокирован.');
          setTimeout(() => get().advanceChapter(), 4000);
        }
      }
    } else if (currentChapter === 7) {
      const rEdge = devices.find(d => d.id === 'r_edge');
      if (rEdge) {
        const inside = Object.values(rEdge.ports).some(p => p.nat === 'inside');
        const outside = Object.values(rEdge.ports).some(p => p.nat === 'outside');
        const hasNatPool = rEdge.natPools && rEdge.natPools.length > 0;

        if (inside && outside && hasNatPool) {
          appendTerminal('success', 'УСПЕХ: NAT Overload (PAT) настроен! Внутренняя сеть имеет доступ в интернет.');
          appendTerminal('system', '🎉 ПОЗДРАВЛЯЕМ! Вы прошли все текущие миссии симулятора!');
        }
      }
    }
  },

  processCommand: (command) => {
    const { selectedDevice, cliMode, cliContext, devices, appendTerminal, checkWinCondition, currentChapter, tutorialStep, triggerPing } = get();
    if (!selectedDevice) {
      appendTerminal('error', 'Устройство не выбрано. Выберите устройство на карте.');
      return;
    }

    const dev = devices.find(d => d.id === selectedDevice);
    if (!dev) return;

    let prompt = `${dev.name}>`;
    if (cliMode === 'priv') prompt = `${dev.name}#`;
    else if (cliMode === 'config') prompt = `${dev.name}(config)#`;
    else if (cliMode === 'config-vlan') prompt = `${dev.name}(config-vlan)#`;
    else if (cliMode === 'config-if') prompt = `${dev.name}(config-if)#`;
    else if (cliMode === 'config-router') prompt = `${dev.name}(config-router)#`;

    appendTerminal('input', `${prompt} ${command}`);

    // Update command history
    set((state) => ({
      commandHistory: [command, ...state.commandHistory.filter(c => c !== command)].slice(0, 50)
    }));

    let cmd = command.trim();
    if (cmd === '') return;
    const lowerCmd = cmd.toLowerCase();

    // Universal Clear command
    if (lowerCmd === 'clear' || lowerCmd === 'cls') {
      set({ terminalHistory: [] });
      return;
    }

    if (currentChapter === 8 && tutorialStep === 0) {
      handleTutorial(get, set, 'answer', lowerCmd);
      if (!['enable', 'en', 'format flash:', 'vlan database', 'conf t', 'configure terminal'].includes(lowerCmd)) {
        return;
      }
    }

    // Ping support in any mode (EXEC, PRIV, or DO PING in config)
    if (lowerCmd.startsWith('ping ') || lowerCmd.startsWith('do ping ')) {
      const target = cmd.replace(/^(do\s+)?ping\s+/i, '').trim();
      if (target) {
        triggerPing(dev.id, target);
        return;
      }
    }

    // DO command handling in any config mode
    if (cliMode !== 'exec' && cliMode !== 'priv' && lowerCmd.startsWith('do ')) {
      const subCmd = cmd.substring(3).trim();
      executeShowOrExec(subCmd, dev, get, set);
      return;
    }

    // Exit & navigation commands
    if (lowerCmd === 'exit' || lowerCmd === 'disable' || lowerCmd === 'end') {
      if (cliMode === 'priv') set({ cliMode: 'exec' });
      else if (cliMode === 'config') set({ cliMode: 'priv' });
      else if (cliMode === 'config-vlan' || cliMode === 'config-if' || cliMode === 'config-router') {
        set({ cliMode: 'config', cliContext: null });
        handleTutorial(get, set, 'mode', 'config');
      }
      return;
    }

    if (cliMode === 'exec') {
      if (lowerCmd === 'enable' || lowerCmd === 'en') {
        set({ cliMode: 'priv' });
        handleTutorial(get, set, 'mode', 'priv');
      } else if (lowerCmd === 'write memory' || lowerCmd === 'wr') {
        appendTerminal('output', 'Building configuration...\n[OK]');
      } else if (lowerCmd === 'format flash:') {
        appendTerminal('output', 'Format of flash complete.');
        handleTutorial(get, set, 'cmd', lowerCmd);
      } else if (lowerCmd === 'vlan database') {
        set({ cliMode: 'config-vlan', cliContext: 'db' });
      } else if (lowerCmd === 'help') {
        appendTerminal('output', 'Available commands:\n  - enable (en)\n  - ping <host/ip>\n  - clear\n  - help');
      } else {
        appendTerminal('error', `% Unknown command: "${command}". Type "enable" to enter privileged mode.`);
      }
    } else if (cliMode === 'priv') {
      if (lowerCmd === 'configure terminal' || lowerCmd === 'conf t') {
        set({ cliMode: 'config' });
        handleTutorial(get, set, 'mode', 'config');
      } else if (lowerCmd === 'format flash:') {
        appendTerminal('output', 'Format of flash complete.');
        handleTutorial(get, set, 'cmd', lowerCmd);
      } else if (lowerCmd === 'vlan database') {
        set({ cliMode: 'config-vlan', cliContext: 'db' });
      } else if (lowerCmd === 'write memory' || lowerCmd === 'wr' || lowerCmd === 'copy run start') {
        appendTerminal('output', 'Building configuration...\n[OK]');
      } else if (lowerCmd === 'help') {
        appendTerminal('output', 'Available privileged commands:\n  - configure terminal (conf t)\n  - show running-config (sh run)\n  - show ip interface brief (sh ip int br)\n  - show vlan\n  - show mac address-table\n  - show ip route\n  - ping <target>\n  - exit');
      } else if (lowerCmd.startsWith('show ') || lowerCmd.startsWith('sh ') || lowerCmd === 'show' || lowerCmd === 'sh') {
        executeShowOrExec(cmd, dev, get, set);
      } else {
        appendTerminal('error', `% Unknown command or incomplete syntax: "${command}"`);
      }
    } else if (cliMode === 'config') {
      if (lowerCmd === 'vlan database') {
        appendTerminal('output', 'VLAN database mode is deprecated. Please use config mode instead.\nTransitioning for simulation compatibility...');
        set({ cliMode: 'config-vlan', cliContext: 'db' });
      } else if (lowerCmd.startsWith('vlan ')) {
        const vId = parseInt(lowerCmd.split(' ')[1]);
        if (!isNaN(vId)) {
          const newDevices = [...devices];
          const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
          if (!newDevices[deviceIndex].vlans) newDevices[deviceIndex].vlans = [];
          if (!newDevices[deviceIndex].vlans.includes(vId)) {
            newDevices[deviceIndex].vlans.push(vId);
            set({ devices: newDevices });
          }
          set({ cliMode: 'config-vlan', cliContext: vId.toString() });
          handleTutorial(get, set, 'mode', 'config-vlan');
          handleTutorial(get, set, 'vlan_created', dev.id);
        } else {
          appendTerminal('error', '% Incomplete command.');
        }
      } else if (lowerCmd === 'spanning-tree mode pvst') {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        newDevices[deviceIndex].stpMode = 'pvst';
        set({ devices: newDevices });
        appendTerminal('output', 'Spanning tree mode set to PVST');
        checkWinCondition();
      } else if (lowerCmd.startsWith('spanning-tree vlan')) {
        appendTerminal('output', 'Spanning tree configuration applied for VLAN(s)');
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        newDevices[deviceIndex].stpMode = 'pvst';
        set({ devices: newDevices });
        checkWinCondition();
      } else if (lowerCmd.startsWith('ip route ')) {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        if (!newDevices[deviceIndex].routes) newDevices[deviceIndex].routes = [];

        const parts = lowerCmd.split(' ');
        if (parts.length >= 4) {
          newDevices[deviceIndex].routes.push({ network: parts[2], mask: parts[3], nextHop: parts[4] || '' });
          set({ devices: newDevices });
          checkWinCondition();
        } else {
          appendTerminal('error', '% Incomplete command: ip route <network> <mask> <next-hop>');
        }
      } else if (lowerCmd.startsWith('router ospf ')) {
        const processId = lowerCmd.split(' ')[2];
        set({ cliMode: 'config-router', cliContext: processId });
      } else if (lowerCmd.startsWith('access-list ')) {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        if (!newDevices[deviceIndex].acls) newDevices[deviceIndex].acls = [];
        newDevices[deviceIndex].acls.push(lowerCmd);
        set({ devices: newDevices });
        checkWinCondition();
      } else if (lowerCmd.startsWith('ip nat ')) {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        if (!newDevices[deviceIndex].natPools) newDevices[deviceIndex].natPools = [];
        newDevices[deviceIndex].natPools.push(lowerCmd);
        set({ devices: newDevices });
        checkWinCondition();
      } else if (lowerCmd.startsWith('interface ') || lowerCmd.startsWith('int ')) {
        const parts = lowerCmd.split(' ');
        let iface = parts[1];
        if (parts.length > 2) iface += parts[2];

        if (iface.startsWith('fastethernet')) iface = iface.replace('fastethernet', 'fa');
        if (iface.startsWith('gigabitethernet')) iface = iface.replace('gigabitethernet', 'g');
        if (iface.startsWith('fa0') && !iface.includes('/')) iface = iface.replace('fa0', 'fa0/');
        if (iface.startsWith('g0') && !iface.includes('/')) iface = iface.replace('g0', 'g0/');
        iface = iface.replace('//', '/');

        if (iface && dev.ports[iface]) {
          set({ cliMode: 'config-if', cliContext: iface });
          handleTutorial(get, set, 'mode', 'config-if');
        } else if (iface) {
          set({ cliMode: 'config-if', cliContext: iface });
          handleTutorial(get, set, 'mode', 'config-if');
        } else {
          appendTerminal('error', '% Incomplete command. Example: interface fa0/1');
        }
      } else {
        appendTerminal('error', `% Command not recognized: ${command}`);
      }
    } else if (cliMode === 'config-vlan') {
      if (lowerCmd.startsWith('name ')) {
        appendTerminal('output', 'Имя VLAN обновлено.');
      } else if (lowerCmd.startsWith('vlan ')) {
        const parts = lowerCmd.split(' ');
        const vId = parseInt(parts[1]);
        if (!isNaN(vId)) {
          const newDevices = [...devices];
          const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
          if (!newDevices[deviceIndex].vlans) newDevices[deviceIndex].vlans = [];
          if (!newDevices[deviceIndex].vlans.includes(vId)) {
            newDevices[deviceIndex].vlans.push(vId);
            set({ devices: newDevices });
          }
          if (lowerCmd.includes(' name ')) {
            appendTerminal('output', `VLAN ${vId} добавлен. Имя VLAN обновлено.`);
          } else {
            appendTerminal('output', `VLAN ${vId} добавлен.`);
          }
          handleTutorial(get, set, 'vlan_created', dev.id);
        } else {
          appendTerminal('error', '% Incomplete command.');
        }
      } else {
        appendTerminal('error', `% Command not recognized in VLAN config mode: ${command}`);
      }
    } else if (cliMode === 'config-if') {
      if (lowerCmd.startsWith('switchport access vlan ')) {
        const vId = parseInt(lowerCmd.split('vlan ')[1]);
        if (!isNaN(vId)) {
          const newDevices = [...devices];
          const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
          const portId = cliContext;
          if (portId && newDevices[deviceIndex].ports[portId]) {
            newDevices[deviceIndex].ports[portId].vlan = vId;
            set({ devices: newDevices });
            if (vId === 10) handleTutorial(get, set, 'cmd', 'vlan10');
            handleTutorial(get, set, 'port_vlan', `${dev.id}_${portId}_${vId}`);
            checkWinCondition();
          }
        }
      } else if (lowerCmd === 'switchport mode trunk') {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        const portId = cliContext;
        if (portId && newDevices[deviceIndex].ports[portId]) {
          newDevices[deviceIndex].ports[portId].mode = 'trunk';
          set({ devices: newDevices });
          checkWinCondition();
        }
      } else if (lowerCmd.startsWith('switchport trunk allowed vlan ')) {
        appendTerminal('output', 'Allowed VLANs updated.');
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        const portId = cliContext;
        if (portId && newDevices[deviceIndex].ports[portId]) {
          newDevices[deviceIndex].ports[portId].mode = 'trunk';
          set({ devices: newDevices });
          checkWinCondition();
        }
      } else if (lowerCmd === 'switchport mode access') {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        const portId = cliContext;
        if (portId && newDevices[deviceIndex].ports[portId]) {
          newDevices[deviceIndex].ports[portId].mode = 'access';
          set({ devices: newDevices });
          checkWinCondition();
        }
      } else if (lowerCmd === 'no shutdown' || lowerCmd === 'no shut') {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        const portId = cliContext;
        if (portId && newDevices[deviceIndex].ports[portId]) {
          newDevices[deviceIndex].ports[portId].state = 'up';
          set({ devices: newDevices });
          soundManager.playPortStateChange();
          appendTerminal('output', `%LINK-3-UPDOWN: Interface ${portId}, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${portId}, changed state to up`);
          handleTutorial(get, set, 'cmd', 'no shutdown');
          checkWinCondition();
        }
      } else if (lowerCmd === 'spanning-tree portfast') {
        appendTerminal('output', '%Warning: portfast should only be enabled on ports connected to a single host. Connecting hubs, concentrators, switches, bridges, etc... to this interface when portfast is enabled, can cause temporary bridging loops. Use with CAUTION');
      } else if (lowerCmd === 'shutdown' || lowerCmd === 'shut') {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        const portId = cliContext;
        if (portId && newDevices[deviceIndex].ports[portId]) {
          newDevices[deviceIndex].ports[portId].state = 'down';
          set({ devices: newDevices });
          soundManager.playPortStateChange();
          appendTerminal('output', `%LINK-3-UPDOWN: Interface ${portId}, changed state to administratively down`);
          checkWinCondition();
        }
      } else if (lowerCmd === 'ip nat inside' || lowerCmd === 'ip nat outside') {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        const portId = cliContext;
        if (portId && newDevices[deviceIndex].ports[portId]) {
          newDevices[deviceIndex].ports[portId].nat = lowerCmd.split(' ')[2] as 'inside' | 'outside';
          set({ devices: newDevices });
          checkWinCondition();
        }
      } else if (lowerCmd.startsWith('ip access-group ')) {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        const portId = cliContext;
        if (portId && newDevices[deviceIndex].ports[portId]) {
          const dir = lowerCmd.includes('in') ? 'aclIn' : 'aclOut';
          newDevices[deviceIndex].ports[portId][dir] = lowerCmd;
          set({ devices: newDevices });
          checkWinCondition();
        }
      } else if (lowerCmd.startsWith('switchport trunk native vlan ') || lowerCmd.startsWith('switchport trunk encapsulation ') || lowerCmd.startsWith('channel-group ') || lowerCmd.startsWith('ip ospf message-digest-key ') || lowerCmd.startsWith('standby ')) {
        if (lowerCmd.startsWith('switchport trunk native vlan ')) {
          appendTerminal('output', 'Configuration updated.');
          const nativeVlan = parseInt(lowerCmd.split('vlan ')[1]);
          if (!isNaN(nativeVlan)) {
            const newDevices = [...devices];
            const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
            const portId = cliContext;
            if (portId && newDevices[deviceIndex].ports[portId]) {
              newDevices[deviceIndex].ports[portId].nativeVlan = nativeVlan;
              set({ devices: newDevices });
            }
            handleTutorial(get, set, 'trunk_native', `${dev.id}_${portId}_${nativeVlan}`);
          }
        } else {
          appendTerminal('output', 'Configuration updated.');
        }
        checkWinCondition();
      } else {
        appendTerminal('error', `% Command not recognized in interface config mode: ${command}`);
      }
    } else if (cliMode === 'config-router') {
      if (lowerCmd.startsWith('network ')) {
        const newDevices = [...devices];
        const deviceIndex = newDevices.findIndex(d => d.id === dev.id);
        if (!newDevices[deviceIndex].ospfNetworks) newDevices[deviceIndex].ospfNetworks = [];
        newDevices[deviceIndex].ospfNetworks.push(lowerCmd);
        set({ devices: newDevices });
        checkWinCondition();
      } else if (lowerCmd === 'exit') {
        set({ cliMode: 'config', cliContext: null });
      } else {
        appendTerminal('error', `% Command not recognized in router config mode: ${command}`);
      }
    }
  }
}));

function executeShowOrExec(cmd: string, dev: Device, get: any, set: any) {
  const { appendTerminal, devices, currentChapter } = get();
  const lower = cmd.toLowerCase().trim();

  if (lower === 'show vlan' || lower === 'sh vlan' || lower === 'show vlan brief' || lower === 'sh vlan br') {
    let out = 'VLAN Name                             Status    Ports\n';
    out += '---- -------------------------------- --------- -------------------------------\n';
    out += '1    default                          active    ' +
      Object.values(dev.ports).filter(p => p.vlan === 1 || !p.vlan).map(p => p.id).join(', ');
    const v10 = Object.values(dev.ports).filter(p => p.vlan === 10).map(p => p.id).join(', ');
    const v20 = Object.values(dev.ports).filter(p => p.vlan === 20).map(p => p.id).join(', ');
    const v999 = Object.values(dev.ports).filter(p => p.vlan === 999).map(p => p.id).join(', ');
    if (v10) out += `\n10   VLAN0010                         active    ${v10}`;
    if (v20) out += `\n20   VLAN0020                         active    ${v20}`;
    if (v999) out += `\n999  BLACK_HOLE                       active    ${v999}`;
    appendTerminal('output', out);
  } else if (lower === 'show running-config' || lower === 'show run' || lower === 'sh run') {
    let out = `Building configuration...\n\n!\nhostname ${dev.name}\n!`;
    Object.values(dev.ports).forEach(port => {
      out += `\ninterface ${port.name}`;
      if (port.mode === 'access') {
        out += `\n switchport mode access`;
        if (port.vlan && port.vlan !== 1) {
          out += `\n switchport access vlan ${port.vlan}`;
        }
      } else if (port.mode === 'trunk') {
        out += `\n switchport mode trunk`;
        if (port.nativeVlan) {
          out += `\n switchport trunk native vlan ${port.nativeVlan}`;
        }
      }
      if (port.state === 'down') {
        out += `\n shutdown`;
      }
      out += `\n!`;
    });
    out += `\nend`;
    appendTerminal('output', out);
  } else if (lower === 'show ip interface brief' || lower === 'sh ip int brief' || lower === 'show ip int br' || lower === 'sh ip int br') {
    let out = 'Interface              IP-Address      OK? Method Status                Protocol\n';
    Object.values(dev.ports).forEach(port => {
      const status = port.state === 'up' ? 'up                    ' : 'administratively down ';
      const proto = port.state === 'up' ? 'up      ' : 'down    ';
      const name = (port.name.length > 22) ? port.name.substring(0, 22) : port.name.padEnd(22, ' ');
      const ip = (port.ip || 'unassigned').padEnd(15, ' ');
      out += `${name} ${ip} YES unset  ${status} ${proto}\n`;
    });
    appendTerminal('output', out.trimEnd());
  } else if (lower === 'show ip route' || lower === 'sh ip route') {
    if (dev.type !== 'router') {
      appendTerminal('output', 'Default gateway is not set\n\nHost               Gateway           Last Use    Total Uses  Interface\nICMP redirect cache is empty');
    } else {
      let out = `Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP\n       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area\n\nGateway of last resort is not set\n`;
      const ch = currentChapter;
      if (ch === 4) {
        if (dev.id === 'r1') {
          out += `\n     10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks\nC       10.0.0.0/24 is directly connected, GigabitEthernet0/0\nL       10.0.0.1/32 is directly connected, GigabitEthernet0/0`;
          out += `\nS       192.168.2.0/24 [1/0] via 10.0.0.2`;
        } else if (dev.id === 'r2') {
          out += `\n     10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks\nC       10.0.0.0/24 is directly connected, GigabitEthernet0/0\nL       10.0.0.2/32 is directly connected, GigabitEthernet0/0`;
          out += `\nS       192.168.1.0/24 [1/0] via 10.0.0.1`;
        }
      } else if (ch === 5) {
        if (dev.id === 'r1') {
          out += `\n     10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks\nC       10.0.0.0/24 is directly connected, GigabitEthernet0/0\nL       10.0.0.1/32 is directly connected, GigabitEthernet0/0`;
          out += `\nO       172.16.1.0/24 [110/2] via 10.0.0.2, 00:05:12, GigabitEthernet0/0\nO       172.16.2.0/24 [110/2] via 10.0.0.3, 00:05:12, GigabitEthernet0/1`;
        } else if (dev.id === 'r2') {
          out += `\n     10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks\nC       10.0.0.0/24 is directly connected, GigabitEthernet0/0\nL       10.0.0.2/32 is directly connected, GigabitEthernet0/0`;
          out += `\nO       192.168.1.0/24 [110/2] via 10.0.0.1, 00:06:22, GigabitEthernet0/0`;
        } else {
          out += `\nO       192.168.1.0/24 [110/2] via 10.0.0.1, 00:10:04, GigabitEthernet0/0`;
        }
      } else if (ch === 7) {
        out += `\nS*      0.0.0.0/0 [1/0] via 203.0.113.1`;
        out += `\n     192.168.1.0/24 is variably subnetted, 2 subnets, 2 masks\nC       192.168.1.0/24 is directly connected, GigabitEthernet0/1\nL       192.168.1.1/32 is directly connected, GigabitEthernet0/1`;
      } else {
        out += `\n% Network not in table`;
      }
      appendTerminal('output', out);
    }
  } else if (lower.includes('mac address-table') || lower.includes('mac-address-table')) {
    let out = '          Mac Address Table\n-------------------------------------------\nVlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n';
    Object.entries(dev.ports).forEach(([pId, port]) => {
      if (port.state === 'up') {
        const v = port.vlan || 1;
        const mac = port.mac || `001e.bd44.${pId.replace('/', '')}`;
        out += `${String(v).padEnd(8, ' ')}${mac.padEnd(18, ' ')}DYNAMIC     ${port.name}\n`;
      }
    });
    appendTerminal('output', out.trimEnd());
  } else if (lower === 'show version' || lower === 'sh ver') {
    appendTerminal('output', `Cisco IOS Software, ${dev.model || 'Catalyst 2960'} Software (C2960-LANBASEK9-M), Version 15.2(2)E\nTechnical Support: http://www.cisco.com/techsupport\nCompiled Wed 18-Feb-20 06:12 by prod_rel_team\nROM: Bootstrap program is C2960 boot loader\nSystem image file is "flash:/c2960-lanbasek9-mz.152-2.E.bin"\nProcessor board ID FOC1720Z01B\nBase ethernet MAC Address: ${dev.mac || '00:1E:BD:44:A1:01'}\nConfiguration register is 0x2102`);
  } else if (lower === 'show interfaces' || lower === 'sh int' || lower === 'show interfaces status' || lower === 'sh int status') {
    let out = 'Port      Name               Status       Vlan       Duplex  Speed Type\n';
    Object.entries(dev.ports).forEach(([pId, port]) => {
      const pName = pId.padEnd(10, ' ');
      const status = port.state === 'up' ? 'connected   ' : 'disabled    ';
      const vlan = port.mode === 'trunk' ? 'trunk     ' : String(port.vlan || 1).padEnd(10, ' ');
      out += `${pName}                    ${status} ${vlan} a-full  a-100 10/100BaseTX\n`;
    });
    appendTerminal('output', out.trimEnd());
  } else if (lower === 'write memory' || lower === 'wr' || lower === 'copy run start') {
    appendTerminal('output', 'Building configuration...\n[OK]');
  } else {
    appendTerminal('error', `% Invalid input detected at '^' marker: ${cmd}`);
  }
}
