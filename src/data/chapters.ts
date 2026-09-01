import { Device, Cable } from '../types';

export interface ChapterData {
  id: number;
  ticket: string;
  ticketGoal: string;
  actionPlan?: { step: string; cmd?: string }[];
  devices: Device[];
  cables: Cable[];
  startMessage: string;
}

export const chapters: Record<number, ChapterData> = {
  1: {
    id: 1,
    ticket: "Глава 1: Гаражный стартап (Обучение). Разработчики (PC-DEV) жалуются на отсутствие сети. Порт fa0/1 выключен. Вам нужно включить его и изолировать их трафик.",
    ticketGoal: "Цель: Включить fa0/1 и назначить порты fa0/1 и fa0/2 в VLAN 10.",
    actionPlan: [
      { step: "Подключитесь к коммутатору SW-CORE-01" },
      { step: "Перейдите в режим конфигурации", cmd: "enable \n configure terminal" },
      { step: "Создайте VLAN 10", cmd: "vlan 10" },
      { step: "Включите порт fa0/1", cmd: "interface fa0/1 \n no shutdown" },
      { step: "Добавьте fa0/1 в VLAN 10", cmd: "switchport mode access \n switchport access vlan 10" },
      { step: "Повторите для порта fa0/2", cmd: "interface fa0/2 \n switchport access vlan 10" }
    ],
    startMessage: 'Welcome to NetworkOS v1.0.0.\nType "help" to start.\n\n🤖 Обучение: Для начала кликните на коммутатор SW-CORE-01 на карте слева.',
    devices: [
      { id: 'sw1', type: 'switch', name: 'SW-CORE-01', position: { x: 300, y: 80 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'down' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'down' }, 'fa0/3': { id: 'fa0/3', name: 'FastEthernet0/3', state: 'down' }, 'fa0/4': { id: 'fa0/4', name: 'FastEthernet0/4', state: 'down' } } },
      { id: 'pc1', type: 'pc', name: 'PC-DEV-01', position: { x: 50, y: 300 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-DEV-02', position: { x: 220, y: 300 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc3', type: 'pc', name: 'PC-HR-01', position: { x: 380, y: 300 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc4', type: 'pc', name: 'PC-HR-02', position: { x: 550, y: 300 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'pc1', sourcePort: 'fa0/1', targetPort: 'eth0', state: 'down' },
      { id: 'c2', source: 'sw1', target: 'pc2', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'down' },
      { id: 'c3', source: 'sw1', target: 'pc3', sourcePort: 'fa0/3', targetPort: 'eth0', state: 'down' },
      { id: 'c4', source: 'sw1', target: 'pc4', sourcePort: 'fa0/4', targetPort: 'eth0', state: 'down' },
    ]
  },
  2: {
    id: 2,
    ticket: "Глава 2: Trunk-порты и Inter-VLAN. Компания растет, добавился новый коммутатор.",
    ticketGoal: "Цель: Настроить Trunk-порт fa0/24 между свитчами и перенести PC-HR в VLAN 20.",
    actionPlan: [
      { step: "Подключитесь к SW-CORE-01 и включите fa0/24", cmd: "interface fa0/24 \n no shutdown" },
      { step: "Настройте Trunk на SW-CORE-01", cmd: "switchport mode trunk" },
      { step: "Подключитесь к SW-ACCESS-01 и включите fa0/24", cmd: "interface fa0/24 \n no shutdown" },
      { step: "Настройте Trunk на SW-ACCESS-01", cmd: "switchport mode trunk" },
      { step: "Создайте VLAN 20 на SW-ACCESS-01", cmd: "vlan 20" },
      { step: "Добавьте порты HR в VLAN 20", cmd: "interface fa0/1 \n switchport access vlan 20 \n interface fa0/2 \n switchport access vlan 20" }
    ],
    startMessage: '🤖 Глава 2: Настройте порты на обоих коммутаторах.',
    devices: [
      { id: 'sw1', type: 'switch', name: 'SW-CORE-01', position: { x: 200, y: 80 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up', vlan: 10 }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up', vlan: 10 }, 'fa0/24': { id: 'fa0/24', name: 'FastEthernet0/24', state: 'down' } } },
      { id: 'sw2', type: 'switch', name: 'SW-ACCESS-01', position: { x: 450, y: 80 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' }, 'fa0/24': { id: 'fa0/24', name: 'FastEthernet0/24', state: 'down' } } },
      { id: 'pc1', type: 'pc', name: 'PC-DEV-01', position: { x: 50, y: 300 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-DEV-02', position: { x: 200, y: 300 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc3', type: 'pc', name: 'PC-HR-01', position: { x: 400, y: 300 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc4', type: 'pc', name: 'PC-HR-02', position: { x: 550, y: 300 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'pc1', sourcePort: 'fa0/1', targetPort: 'eth0', state: 'up' },
      { id: 'c2', source: 'sw1', target: 'pc2', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
      { id: 'c3', source: 'sw2', target: 'pc3', sourcePort: 'fa0/1', targetPort: 'eth0', state: 'up' },
      { id: 'c4', source: 'sw2', target: 'pc4', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
      { id: 'c_trunk', source: 'sw1', target: 'sw2', sourcePort: 'fa0/24', targetPort: 'fa0/24', state: 'down' }
    ]
  },
  3: {
    id: 3,
    ticket: "Глава 3: Spanning Tree Protocol (STP). Защита от петель.",
    ticketGoal: "Цель: У вас 3 коммутатора, соединенные в кольцо. Устраните шторм бродкастов.",
    actionPlan: [
      { step: "Подключитесь по очереди к каждому из 3-х коммутаторов (SW1, SW2, SW3)" },
      { step: "На каждом коммутаторе перейдите в режим конфигурации", cmd: "enable \n configure terminal" },
      { step: "Включите протокол Spanning Tree (PVST) для устранения петель", cmd: "spanning-tree mode pvst" }
    ],
    startMessage: '⚠️ ВНИМАНИЕ: Зафиксирован сетевой шторм! Сеть парализована. Включите STP.',
    devices: [
      { id: 'sw1', type: 'switch', name: 'SW-CORE-01', position: { x: 300, y: 50 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' } } },
      { id: 'sw2', type: 'switch', name: 'SW-ACCESS-01', position: { x: 150, y: 200 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/3': { id: 'fa0/3', name: 'FastEthernet0/3', state: 'up' }, 'fa0/10': { id: 'fa0/10', name: 'FastEthernet0/10', state: 'up' } } },
      { id: 'sw3', type: 'switch', name: 'SW-ACCESS-02', position: { x: 450, y: 200 }, ports: { 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' }, 'fa0/3': { id: 'fa0/3', name: 'FastEthernet0/3', state: 'up' }, 'fa0/11': { id: 'fa0/11', name: 'FastEthernet0/11', state: 'up' } } },
      { id: 'pc1', type: 'pc', name: 'PC-1', position: { x: 150, y: 350 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-2', position: { x: 450, y: 350 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } }
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'sw2', sourcePort: 'fa0/1', targetPort: 'fa0/1', state: 'up' },
      { id: 'c2', source: 'sw1', target: 'sw3', sourcePort: 'fa0/2', targetPort: 'fa0/2', state: 'up' },
      { id: 'c3', source: 'sw2', target: 'sw3', sourcePort: 'fa0/3', targetPort: 'fa0/3', state: 'up' },
      { id: 'c4', source: 'sw2', target: 'pc1', sourcePort: 'fa0/10', targetPort: 'eth0', state: 'up' },
      { id: 'c5', source: 'sw3', target: 'pc2', sourcePort: 'fa0/11', targetPort: 'eth0', state: 'up' }
    ]
  },
  4: {
    id: 4,
    ticket: "Глава 4: Статическая маршрутизация. Соединяем разные сети.",
    ticketGoal: "Цель: Настроить маршруты между R1 и R2.",
    actionPlan: [
      { step: "Подключитесь к R1 и включите интерфейс g0/0", cmd: "enable \n conf t \n interface g0/0 \n no shutdown" },
      { step: "Настройте маршрут до сети 192.168.1.0 (сеть за R2) через IP соседа (10.0.0.2)", cmd: "ip route 192.168.1.0 255.255.255.0 10.0.0.2" },
      { step: "Подключитесь к R2 и включите интерфейс g0/0", cmd: "enable \n conf t \n interface g0/0 \n no shutdown" },
      { step: "Настройте обратный маршрут до сети 192.168.2.0 (сеть за R1) через IP соседа (10.0.0.1)", cmd: "ip route 192.168.2.0 255.255.255.0 10.0.0.1" }
    ],
    startMessage: '🤖 Добро пожаловать на уровень маршрутизации.',
    devices: [
      { id: 'r1', type: 'router', name: 'R1', position: { x: 200, y: 150 }, ports: { 'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'down' }, 'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up' } } },
      { id: 'r2', type: 'router', name: 'R2', position: { x: 450, y: 150 }, ports: { 'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'down' }, 'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up' } } },
      { id: 'sw1', type: 'switch', name: 'SW1', position: { x: 100, y: 250 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' } } },
      { id: 'sw2', type: 'switch', name: 'SW2', position: { x: 550, y: 250 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' } } },
      { id: 'pc1', type: 'pc', name: 'PC-1', position: { x: 100, y: 350 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-2', position: { x: 550, y: 350 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } }
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'r2', sourcePort: 'g0/0', targetPort: 'g0/0', state: 'down' },
      { id: 'c2', source: 'r1', target: 'sw1', sourcePort: 'g0/1', targetPort: 'fa0/1', state: 'up' },
      { id: 'c3', source: 'r2', target: 'sw2', sourcePort: 'g0/1', targetPort: 'fa0/1', state: 'up' },
      { id: 'c4', source: 'sw1', target: 'pc1', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
      { id: 'c5', source: 'sw2', target: 'pc2', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' }
    ]
  },
  5: {
    id: 5,
    ticket: "Глава 5: OSPF. Динамическая маршрутизация.",
    ticketGoal: "Цель: Включите OSPF на R1, R2 и R3.",
    actionPlan: [
      { step: "Настройте OSPF на R1 для сетей 10.0.0.0 и 172.16.1.0", cmd: "router ospf 1 \n network 10.0.0.0 0.0.0.255 area 0 \n network 172.16.1.0 0.0.0.255 area 0" },
      { step: "Настройте OSPF на R2 для сетей 10.0.0.0 и 192.168.1.0", cmd: "router ospf 1 \n network 10.0.0.0 0.0.0.255 area 0 \n network 192.168.1.0 0.0.0.255 area 0" },
      { step: "Настройте OSPF на R3 для сетей 10.0.0.0 и 172.16.2.0", cmd: "router ospf 1 \n network 10.0.0.0 0.0.0.255 area 0 \n network 172.16.2.0 0.0.0.255 area 0" }
    ],
    startMessage: '🤖 Настройте OSPF процесс 1.',
    devices: [
      { id: 'r1', type: 'router', name: 'R1', position: { x: 300, y: 50 }, ports: { 'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up' }, 'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up' } } },
      { id: 'r2', type: 'router', name: 'R2', position: { x: 150, y: 250 }, ports: { 'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up' }, 'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up' } } },
      { id: 'r3', type: 'router', name: 'R3', position: { x: 450, y: 250 }, ports: { 'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up' }, 'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'r2', sourcePort: 'g0/0', targetPort: 'g0/0', state: 'up' },
      { id: 'c2', source: 'r1', target: 'r3', sourcePort: 'g0/1', targetPort: 'g0/0', state: 'up' },
      { id: 'c3', source: 'r2', target: 'r3', sourcePort: 'g0/1', targetPort: 'g0/1', state: 'up' }
    ]
  },
  6: {
    id: 6,
    ticket: "Глава 6: Списки контроля доступа (ACL). Безопасность.",
    ticketGoal: "Цель: Заблокировать доступ PC-2 к серверу.",
    actionPlan: [
      { step: "Создайте ACL на R1 для запрета трафика от PC-2 (192.168.1.50)", cmd: "access-list 100 deny ip host 192.168.1.50 any" },
      { step: "Разрешите остальной трафик в ACL", cmd: "access-list 100 permit ip any any" },
      { step: "Примените ACL на входящий интерфейс g0/1", cmd: "interface g0/1 \n ip access-group 100 in" }
    ],
    startMessage: '🤖 Настройте ACL.',
    devices: [
      { id: 'r1', type: 'router', name: 'R-CORE', position: { x: 300, y: 150 }, ports: { 'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up' }, 'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up' } } },
      { id: 'sw1', type: 'switch', name: 'SW1', position: { x: 150, y: 250 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' }, 'fa0/3': { id: 'fa0/3', name: 'FastEthernet0/3', state: 'up' } } },
      { id: 'pc1', type: 'pc', name: 'PC-1', position: { x: 50, y: 350 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-2', position: { x: 250, y: 350 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'srv', type: 'pc', name: 'SERVER', position: { x: 500, y: 150 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } }
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'sw1', sourcePort: 'g0/0', targetPort: 'fa0/1', state: 'up' },
      { id: 'c2', source: 'r1', target: 'srv', sourcePort: 'g0/1', targetPort: 'eth0', state: 'up' },
      { id: 'c3', source: 'sw1', target: 'pc1', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
      { id: 'c4', source: 'sw1', target: 'pc2', sourcePort: 'fa0/3', targetPort: 'eth0', state: 'up' }
    ]
  },
  7: {
    id: 7,
    ticket: "Глава 7: NAT и службы. Выход в интернет.",
    ticketGoal: "Цель: Настроить NAT (PAT) для доступа в интернет.",
    actionPlan: [
      { step: "Укажите на R-EDGE внутренний интерфейс", cmd: "interface g0/1 \n ip nat inside" },
      { step: "Укажите на R-EDGE внешний интерфейс", cmd: "interface g0/0 \n ip nat outside" },
      { step: "Разрешите трафик для NAT с помощью ACL", cmd: "access-list 1 permit any" },
      { step: "Включите трансляцию (PAT) на внешний интерфейс", cmd: "ip nat inside source list 1 interface g0/0 overload" }
    ],
    startMessage: '🤖 Настройте трансляцию адресов.',
    devices: [
      { id: 'r_edge', type: 'router', name: 'R-EDGE', position: { x: 300, y: 150 }, ports: { 'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up' }, 'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up' } } },
      { id: 'isp', type: 'router', name: 'ISP', position: { x: 550, y: 150 }, ports: { 'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up' } } },
      { id: 'sw1', type: 'switch', name: 'SW-LAN', position: { x: 150, y: 250 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' } } },
      { id: 'pc1', type: 'pc', name: 'PC-1', position: { x: 150, y: 350 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } }
    ],
    cables: [
      { id: 'c1', source: 'r_edge', target: 'isp', sourcePort: 'g0/0', targetPort: 'g0/0', state: 'up' },
      { id: 'c2', source: 'r_edge', target: 'sw1', sourcePort: 'g0/1', targetPort: 'fa0/1', state: 'up' },
      { id: 'c3', source: 'sw1', target: 'pc1', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' }
    ]
  }
};
