import { Device, Cable } from '../types';

export interface ChapterData {
  id: number;
  ticket: string;
  ticketGoal: string;
  startMessage?: string;
  actionPlan?: { step: string; cmd?: string }[];
  devices: Device[];
  cables: Cable[];
}

export const chapters: ChapterData[] = [
  {
    id: 0,
    ticket: '',
    ticketGoal: '',
    devices: [],
    cables: [],
  },
  {
    id: 1,
    ticket: 'INC-010: Подключение разработчиков',
    ticketGoal: 'Настройте VLAN 10 на портах fa0/1 и fa0/2 для изоляции трафика разработчиков.',
    startMessage:
      'Добро пожаловать в Network Odyssey!\nВаша первая задача - подключить двух новых разработчиков в изолированную сеть VLAN 10 на коммутаторе SW-CORE-01.',
    actionPlan: [
      { step: 'Создайте VLAN 10', cmd: 'enable\nconfigure terminal\nvlan 10\nexit' },
      { step: 'Назначьте порт fa0/1 в VLAN 10', cmd: 'interface fa0/1\nswitchport mode access\nswitchport access vlan 10\nno shutdown' },
      { step: 'Назначьте порт fa0/2 в VLAN 10', cmd: 'interface fa0/2\nswitchport mode access\nswitchport access vlan 10\nno shutdown' },
    ],
    devices: [
      {
        id: 'sw1',
        type: 'switch',
        name: 'SW-CORE-01',
        position: { x: 300, y: 80 },
        ports: {
          'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'down' },
          'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'down' },
          'fa0/3': { id: 'fa0/3', name: 'FastEthernet0/3', state: 'down' },
          'fa0/4': { id: 'fa0/4', name: 'FastEthernet0/4', state: 'down' },
        },
      },
      { id: 'pc1', type: 'pc', name: 'PC-DEV-01', position: { x: 50, y: 300 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-DEV-02', position: { x: 220, y: 300 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc3', type: 'pc', name: 'PC-HR-01', position: { x: 380, y: 300 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc4', type: 'pc', name: 'PC-HR-02', position: { x: 550, y: 300 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'pc1', sourcePort: 'fa0/1', targetPort: 'eth0', state: 'down' },
      { id: 'c2', source: 'sw1', target: 'pc2', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'down' },
      { id: 'c3', source: 'sw1', target: 'pc3', sourcePort: 'fa0/3', targetPort: 'eth0', state: 'down' },
      { id: 'c4', source: 'sw1', target: 'pc4', sourcePort: 'fa0/4', targetPort: 'eth0', state: 'down' },
    ],
  },
  {
    id: 2,
    ticket: 'INC-015: Магистраль для HR',
    ticketGoal: 'Настроить Trunk между коммутаторами и VLAN 20 для HR',
    startMessage:
      'Отдел HR расширяется на второй этаж. Настройте Trunk-соединение между коммутаторами и выделите VLAN 20 для PC-HR-01 и PC-HR-02.',
    actionPlan: [
      { step: 'Настройте транк на SW-CORE-01 (fa0/24)', cmd: 'enable\nconf t\ninterface fa0/24\nswitchport mode trunk\nno shutdown' },
      { step: 'Настройте транк на SW-ACCESS-01 (fa0/24)', cmd: 'enable\nconf t\ninterface fa0/24\nswitchport mode trunk\nno shutdown' },
      {
        step: 'Создайте VLAN 20 на SW-ACCESS-01 и назначьте порты HR',
        cmd: 'vlan 20\nexit\nint fa0/1\nswitchport mode access\nswitchport access vlan 20\nexit\nint fa0/2\nswitchport mode access\nswitchport access vlan 20',
      },
    ],
    devices: [
      {
        id: 'sw1',
        type: 'switch',
        name: 'SW-CORE-01',
        position: { x: 150, y: 80 },
        vlans: [1, 10, 20],
        ports: {
          'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up', mode: 'access', vlan: 10 },
          'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up', mode: 'access', vlan: 10 },
          'fa0/24': { id: 'fa0/24', name: 'FastEthernet0/24', state: 'down' },
        },
      },
      {
        id: 'sw2',
        type: 'switch',
        name: 'SW-ACCESS-01',
        position: { x: 450, y: 80 },
        ports: {
          'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up', mode: 'access', vlan: 1 },
          'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up', mode: 'access', vlan: 1 },
          'fa0/24': { id: 'fa0/24', name: 'FastEthernet0/24', state: 'down' },
        },
      },
      { id: 'pc1', type: 'pc', name: 'PC-DEV-01', position: { x: 50, y: 300 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-DEV-02', position: { x: 200, y: 300 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc3', type: 'pc', name: 'PC-HR-01', position: { x: 400, y: 300 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc4', type: 'pc', name: 'PC-HR-02', position: { x: 550, y: 300 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'pc1', sourcePort: 'fa0/1', targetPort: 'eth0', state: 'up' },
      { id: 'c2', source: 'sw1', target: 'pc2', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
      { id: 'c3', source: 'sw2', target: 'pc3', sourcePort: 'fa0/1', targetPort: 'eth0', state: 'up' },
      { id: 'c4', source: 'sw2', target: 'pc4', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
      { id: 'c_trunk', source: 'sw1', target: 'sw2', sourcePort: 'fa0/24', targetPort: 'fa0/24', state: 'down' },
    ],
  },
  {
    id: 3,
    ticket: 'INC-021: Шторм бродкастов',
    ticketGoal: 'Настроить Spanning Tree Protocol (PVST) на всех коммутаторах кольца',
    startMessage:
      'Внимание! Обнаружена петля коммутации (L2 Loop). Сеть парализована широковещательным штормом. Включите STP (spanning-tree mode pvst) на всех трех коммутаторах.',
    actionPlan: [
      { step: 'На SW-CORE-01, SW-ACCESS-01 и SW-ACCESS-02: включите PVST', cmd: 'enable\nconf t\nspanning-tree mode pvst' },
    ],
    devices: [
      {
        id: 'sw1',
        type: 'switch',
        name: 'SW-CORE-01',
        position: { x: 300, y: 50 },
        ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' } },
      },
      {
        id: 'sw2',
        type: 'switch',
        name: 'SW-ACCESS-01',
        position: { x: 150, y: 200 },
        ports: {
          'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' },
          'fa0/3': { id: 'fa0/3', name: 'FastEthernet0/3', state: 'up' },
          'fa0/10': { id: 'fa0/10', name: 'FastEthernet0/10', state: 'up' },
        },
      },
      {
        id: 'sw3',
        type: 'switch',
        name: 'SW-ACCESS-02',
        position: { x: 450, y: 200 },
        ports: {
          'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' },
          'fa0/3': { id: 'fa0/3', name: 'FastEthernet0/3', state: 'up' },
          'fa0/11': { id: 'fa0/11', name: 'FastEthernet0/11', state: 'up' },
        },
      },
      { id: 'pc1', type: 'pc', name: 'PC-1', position: { x: 150, y: 350 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-2', position: { x: 450, y: 350 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'sw2', sourcePort: 'fa0/1', targetPort: 'fa0/1', state: 'up' },
      { id: 'c2', source: 'sw1', target: 'sw3', sourcePort: 'fa0/2', targetPort: 'fa0/2', state: 'up' },
      { id: 'c3', source: 'sw2', target: 'sw3', sourcePort: 'fa0/3', targetPort: 'fa0/3', state: 'up' },
      { id: 'c4', source: 'sw2', target: 'pc1', sourcePort: 'fa0/10', targetPort: 'eth0', state: 'up' },
      { id: 'c5', source: 'sw3', target: 'pc2', sourcePort: 'fa0/11', targetPort: 'eth0', state: 'up' },
    ],
  },
  {
    id: 4,
    ticket: 'INC-030: Связь между филиалами',
    ticketGoal: 'Настроить статические маршруты между роутерами R1 и R2 и поднять g0/0',
    startMessage:
      'Два филиала не видят друг друга. Настройте статические маршруты (ip route) и поднимите магистраль g0/0, чтобы сети 192.168.1.0/24 и 192.168.2.0/24 могли обмениваться пакетами.',
    actionPlan: [
      { step: 'На R1: Добавьте маршрут к сети 192.168.2.0 и поднимите g0/0', cmd: 'enable\nconf t\nip route 192.168.2.0 255.255.255.0 10.0.0.2\ninterface g0/0\nno shutdown' },
      { step: 'На R2: Добавьте маршрут к сети 192.168.1.0 и поднимите g0/0', cmd: 'enable\nconf t\nip route 192.168.1.0 255.255.255.0 10.0.0.1\ninterface g0/0\nno shutdown' },
    ],
    devices: [
      {
        id: 'r1',
        type: 'router',
        name: 'R1',
        position: { x: 200, y: 150 },
        ports: {
          'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'down', ip: '10.0.0.1', mask: '255.255.255.0' },
          'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up', ip: '192.168.1.1', mask: '255.255.255.0' },
        },
      },
      {
        id: 'r2',
        type: 'router',
        name: 'R2',
        position: { x: 450, y: 150 },
        ports: {
          'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'down', ip: '10.0.0.2', mask: '255.255.255.0' },
          'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up', ip: '192.168.2.1', mask: '255.255.255.0' },
        },
      },
      {
        id: 'sw1',
        type: 'switch',
        name: 'SW1',
        position: { x: 100, y: 250 },
        ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' } },
      },
      {
        id: 'sw2',
        type: 'switch',
        name: 'SW2',
        position: { x: 550, y: 250 },
        ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' } },
      },
      { id: 'pc1', type: 'pc', name: 'PC-1', ip: '192.168.1.10', position: { x: 100, y: 350 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-2', ip: '192.168.2.10', position: { x: 550, y: 350 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'r2', sourcePort: 'g0/0', targetPort: 'g0/0', state: 'down' },
      { id: 'c2', source: 'r1', target: 'sw1', sourcePort: 'g0/1', targetPort: 'fa0/1', state: 'up' },
      { id: 'c3', source: 'r2', target: 'sw2', sourcePort: 'g0/1', targetPort: 'fa0/1', state: 'up' },
      { id: 'c4', source: 'sw1', target: 'pc1', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
      { id: 'c5', source: 'sw2', target: 'pc2', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
    ],
  },
  {
    id: 5,
    ticket: 'INC-040: Масштабное расширение',
    ticketGoal: 'Настроить динамическую маршрутизацию OSPF',
    startMessage:
      'Статические маршруты больше не справляются. Запустите OSPF на всех трех маршрутизаторах (Process ID: 1, Area 0).',
    actionPlan: [
      { step: 'На R1, R2, R3: Запустите OSPF и анонсируйте сети', cmd: 'enable\nconf t\nrouter ospf 1\nnetwork 10.0.0.0 0.0.255.255 area 0' },
    ],
    devices: [
      {
        id: 'r1',
        type: 'router',
        name: 'R1',
        position: { x: 300, y: 50 },
        ports: {
          'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up', ip: '10.0.1.1', mask: '255.255.255.252' },
          'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up', ip: '10.0.2.1', mask: '255.255.255.252' },
        },
      },
      {
        id: 'r2',
        type: 'router',
        name: 'R2',
        position: { x: 150, y: 250 },
        ports: {
          'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up', ip: '10.0.1.2', mask: '255.255.255.252' },
          'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up', ip: '10.0.3.1', mask: '255.255.255.252' },
        },
      },
      {
        id: 'r3',
        type: 'router',
        name: 'R3',
        position: { x: 450, y: 250 },
        ports: {
          'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up', ip: '10.0.2.2', mask: '255.255.255.252' },
          'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up', ip: '10.0.3.2', mask: '255.255.255.252' },
        },
      },
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'r2', sourcePort: 'g0/0', targetPort: 'g0/0', state: 'up' },
      { id: 'c2', source: 'r1', target: 'r3', sourcePort: 'g0/1', targetPort: 'g0/0', state: 'up' },
      { id: 'c3', source: 'r2', target: 'r3', sourcePort: 'g0/1', targetPort: 'g0/1', state: 'up' },
    ],
  },
  {
    id: 6,
    ticket: 'INC-055: Блокировка доступа',
    ticketGoal: 'Настроить ACL: Разрешить доступ к серверу только с PC-1',
    startMessage:
      'Служба безопасности требует заблокировать доступ к секретному серверу. Используйте ACL на R-CORE, чтобы пускать только админа (PC-1 — 192.168.1.10) и блокировать PC-2.',
    actionPlan: [
      { step: 'Создайте ACL на R-CORE', cmd: 'enable\nconf t\naccess-list 10 permit 192.168.1.10\naccess-list 10 deny any' },
      { step: 'Примените ACL к интерфейсу g0/1', cmd: 'interface g0/1\nip access-group 10 out' },
    ],
    devices: [
      {
        id: 'r1',
        type: 'router',
        name: 'R-CORE',
        position: { x: 300, y: 150 },
        ports: {
          'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up', ip: '192.168.1.1', mask: '255.255.255.0' },
          'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up', ip: '10.10.0.1', mask: '255.255.255.0' },
        },
      },
      {
        id: 'sw1',
        type: 'switch',
        name: 'SW1',
        position: { x: 150, y: 250 },
        ports: {
          'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' },
          'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' },
          'fa0/3': { id: 'fa0/3', name: 'FastEthernet0/3', state: 'up' },
        },
      },
      { id: 'pc1', type: 'pc', name: 'PC-1', ip: '192.168.1.10', position: { x: 50, y: 350 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC-2', ip: '192.168.1.20', position: { x: 250, y: 350 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'srv', type: 'pc', name: 'SERVER', ip: '10.10.0.10', position: { x: 500, y: 150 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'sw1', sourcePort: 'g0/0', targetPort: 'fa0/1', state: 'up' },
      { id: 'c2', source: 'r1', target: 'srv', sourcePort: 'g0/1', targetPort: 'eth0', state: 'up' },
      { id: 'c3', source: 'sw1', target: 'pc1', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
      { id: 'c4', source: 'sw1', target: 'pc2', sourcePort: 'fa0/3', targetPort: 'eth0', state: 'up' },
    ],
  },
  {
    id: 7,
    ticket: 'INC-070: Выход в Интернет (NAT)',
    ticketGoal: 'Настроить трансляцию адресов (NAT) на пограничном роутере R-EDGE.',
    startMessage: 'Офис не может выйти в Интернет. Настройте NAT Overload (PAT) на R-EDGE, чтобы скрыть внутреннюю сеть 192.168.1.0/24 за внешним IP-адресом.',
    actionPlan: [
      { step: 'Укажите внутренний и внешний интерфейсы', cmd: 'enable\nconf t\nint g0/1\nip nat inside\nint g0/0\nip nat outside\nexit' },
      { step: 'Настройте список доступа и пул NAT', cmd: 'access-list 1 permit 192.168.1.0 0.0.0.255\nip nat inside source list 1 interface g0/0 overload' },
    ],
    devices: [
      {
        id: 'r_edge',
        type: 'router',
        name: 'R-EDGE',
        position: { x: 300, y: 150 },
        ports: {
          'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up', ip: '203.0.113.2', mask: '255.255.255.252' },
          'g0/1': { id: 'g0/1', name: 'GigabitEthernet0/1', state: 'up', ip: '192.168.1.1', mask: '255.255.255.0' },
        },
      },
      {
        id: 'isp',
        type: 'router',
        name: 'ISP',
        position: { x: 550, y: 150 },
        ports: { 'g0/0': { id: 'g0/0', name: 'GigabitEthernet0/0', state: 'up', ip: '203.0.113.1', mask: '255.255.255.252' } },
      },
      {
        id: 'sw1',
        type: 'switch',
        name: 'SW-LAN',
        position: { x: 150, y: 250 },
        ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up' }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up' } },
      },
      { id: 'pc1', type: 'pc', name: 'PC-1', ip: '192.168.1.10', position: { x: 150, y: 350 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'r_edge', target: 'isp', sourcePort: 'g0/0', targetPort: 'g0/0', state: 'up' },
      { id: 'c2', source: 'r_edge', target: 'sw1', sourcePort: 'g0/1', targetPort: 'fa0/1', state: 'up' },
      { id: 'c3', source: 'sw1', target: 'pc1', sourcePort: 'fa0/2', targetPort: 'eth0', state: 'up' },
    ],
  },
  {
    id: 8,
    ticket: 'INC-080: Иллюзия пространства (VLAN Hopping & Trunk)',
    ticketGoal: 'Создать VLAN 10, 20, 999. Настроить access-порты и защищенный Trunk (dot1q, native 999, nonegotiate).',
    startMessage:
      '🤖 Наставник-Сетевик: В нашем здании на одном этаже работают детективы и стажеры. Сейчас все они подключены к одному коммутатору. Если стажер запустит сниффер (Wireshark), он перехватит секретные данные детективов, потому что сеть "плоская".\n\nВопрос: Почему оставлять всех в одной "плоской" сети опасно, и в чем выгода VLAN вместо покупки отдельного коммутатора? (Напиши свой ответ или введи команду)',
    actionPlan: [
      { step: 'На SW1: Отформатируйте флеш-память (специфика Cisco 3745).', cmd: 'format flash:' },
      { step: 'На SW1: Создайте VLAN 10 (DETECTIVES), 20 (INTERNS) и 999 (BLACK_HOLE).', cmd: 'vlan database\nvlan 10 name DETECTIVES\nvlan 20 name INTERNS\nvlan 999 name BLACK_HOLE\nexit' },
      { step: 'На SW1: Настройте access-порты fa1/1 (VLAN 10) и fa1/2 (VLAN 20).', cmd: 'conf t\nint fa1/1\nswitchport mode access\nswitchport access vlan 10\nno shut\nint fa1/2\nswitchport mode access\nswitchport access vlan 20\nno shut' },
      { step: 'На SW1: Защитите Trunk fa1/15 от VLAN Hopping (dot1q + native 999 + nonegotiate).', cmd: 'int fa1/15\nswitchport trunk encapsulation dot1q\nswitchport mode trunk\nswitchport trunk native vlan 999\nswitchport nonegotiate\nno shut' },
      { step: 'На SW2: Повторите те же настройки (VLAN 10/20/999, access fa1/1 и fa1/2, защищенный trunk fa1/15).', cmd: '' },
    ],
    devices: [
      {
        id: 'sw1',
        type: 'switch',
        name: 'SW1',
        position: { x: 200, y: 150 },
        ports: {
          'fa1/1': { id: 'fa1/1', name: 'FastEthernet1/1', state: 'down' },
          'fa1/2': { id: 'fa1/2', name: 'FastEthernet1/2', state: 'down' },
          'fa1/15': { id: 'fa1/15', name: 'FastEthernet1/15', state: 'down' },
        },
      },
      {
        id: 'sw2',
        type: 'switch',
        name: 'SW2',
        position: { x: 500, y: 150 },
        ports: {
          'fa1/1': { id: 'fa1/1', name: 'FastEthernet1/1', state: 'down' },
          'fa1/2': { id: 'fa1/2', name: 'FastEthernet1/2', state: 'down' },
          'fa1/15': { id: 'fa1/15', name: 'FastEthernet1/15', state: 'down' },
        },
      },
      { id: 'pc1', type: 'pc', name: 'PC1-DETECTIVE', ip: '192.168.10.11', position: { x: 50, y: 50 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC2-INTERN', ip: '192.168.20.11', position: { x: 50, y: 250 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc3', type: 'pc', name: 'PC3-DETECTIVE', ip: '192.168.10.12', position: { x: 650, y: 50 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc4', type: 'pc', name: 'PC4-INTERN', ip: '192.168.20.12', position: { x: 650, y: 250 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'sw2', sourcePort: 'fa1/15', targetPort: 'fa1/15', state: 'down' },
      { id: 'c2', source: 'sw1', target: 'pc1', sourcePort: 'fa1/1', targetPort: 'eth0', state: 'down' },
      { id: 'c3', source: 'sw1', target: 'pc2', sourcePort: 'fa1/2', targetPort: 'eth0', state: 'down' },
      { id: 'c4', source: 'sw2', target: 'pc3', sourcePort: 'fa1/1', targetPort: 'eth0', state: 'down' },
      { id: 'c5', source: 'sw2', target: 'pc4', sourcePort: 'fa1/2', targetPort: 'eth0', state: 'down' },
    ],
  },
  {
    id: 9,
    ticket: 'INC-090: Толстая труба (EtherChannel)',
    ticketGoal: 'Объединить fa1/14 и fa1/15 в channel-group 1 и настроить trunk на Port-channel 1 (SW1 и SW2).',
    startMessage:
      'Подключитесь к SW1 и SW2. Агрегируйте физические порты fa1/14 и fa1/15 в Port-Channel 1 (mode on) и настройте Trunk (dot1q) на виртуальном интерфейсе port-channel 1.',
    actionPlan: [
      { step: 'На SW1: Объедините порты fa1/14 и fa1/15 в группу 1.', cmd: 'enable\nconf t\ninterface range fa1/14 - 15\nchannel-group 1 mode on\nno shut\nexit' },
      { step: 'На SW1: Настройте trunk на виртуальном интерфейсе port-channel 1.', cmd: 'interface port-channel 1\nswitchport trunk encapsulation dot1q\nswitchport mode trunk\nno shut' },
      { step: 'На SW2: Повторите те же настройки для fa1/14–15 и port-channel 1.', cmd: 'enable\nconf t\ninterface range fa1/14 - 15\nchannel-group 1 mode on\nno shut\nexit\ninterface port-channel 1\nswitchport trunk encapsulation dot1q\nswitchport mode trunk\nno shut' },
    ],
    devices: [
      {
        id: 'sw1',
        type: 'switch',
        name: 'SW1',
        position: { x: 200, y: 150 },
        ports: {
          'fa1/14': { id: 'fa1/14', name: 'FastEthernet1/14', state: 'down' },
          'fa1/15': { id: 'fa1/15', name: 'FastEthernet1/15', state: 'down' },
        },
      },
      {
        id: 'sw2',
        type: 'switch',
        name: 'SW2',
        position: { x: 500, y: 150 },
        ports: {
          'fa1/14': { id: 'fa1/14', name: 'FastEthernet1/14', state: 'down' },
          'fa1/15': { id: 'fa1/15', name: 'FastEthernet1/15', state: 'down' },
        },
      },
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'sw2', sourcePort: 'fa1/14', targetPort: 'fa1/14', state: 'down' },
      { id: 'c2', source: 'sw1', target: 'sw2', sourcePort: 'fa1/15', targetPort: 'fa1/15', state: 'down' },
    ],
  },
  {
    id: 10,
    ticket: 'INC-100: Живая карта сети (OSPF & MD5)',
    ticketGoal: 'Настроить IP (/30 + Loopback), запустить OSPF Area 0 и включить MD5-аутентификацию (ключ cisco123) на R1, R2, R3.',
    startMessage:
      'Постройте цепочку R1–R2–R3 с транзитными масками /30 (10.0.12.0/30 и 10.0.23.0/30), свободными подсетями Loopback0 на R1 (192.168.1.1) и R3 (192.168.3.1), и защитите Area 0 ключом MD5 "cisco123".',
    actionPlan: [
      {
        step: 'На R1: Настройте f0/0 (/30), Loopback0, ключ MD5 и OSPF Area 0.',
        cmd: 'enable\nconf t\nint f0/0\nip address 10.0.12.1 255.255.255.252\nip ospf message-digest-key 1 md5 cisco123\nno shut\nint lo0\nip address 192.168.1.1 255.255.255.0\nexit\nrouter ospf 1\nnetwork 10.0.12.0 0.0.0.3 area 0\nnetwork 192.168.1.0 0.0.0.255 area 0\narea 0 authentication message-digest',
      },
      {
        step: 'На R2: Настройте оба транзитных порта f0/0 (10.0.12.2) и f0/1 (10.0.23.1) с MD5 и OSPF.',
        cmd: 'enable\nconf t\nint f0/0\nip address 10.0.12.2 255.255.255.252\nip ospf message-digest-key 1 md5 cisco123\nno shut\nint f0/1\nip address 10.0.23.1 255.255.255.252\nip ospf message-digest-key 1 md5 cisco123\nno shut\nexit\nrouter ospf 1\nnetwork 10.0.12.0 0.0.0.3 area 0\nnetwork 10.0.23.0 0.0.0.3 area 0\narea 0 authentication message-digest',
      },
      {
        step: 'На R3: Настройте f0/0 (10.0.23.2), Loopback0 (192.168.3.1), ключ MD5 и OSPF Area 0.',
        cmd: 'enable\nconf t\nint f0/0\nip address 10.0.23.2 255.255.255.252\nip ospf message-digest-key 1 md5 cisco123\nno shut\nint lo0\nip address 192.168.3.1 255.255.255.0\nexit\nrouter ospf 1\nnetwork 10.0.23.0 0.0.0.3 area 0\nnetwork 192.168.3.0 0.0.0.255 area 0\narea 0 authentication message-digest',
      },
    ],
    devices: [
      {
        id: 'r1',
        type: 'router',
        name: 'R1',
        position: { x: 150, y: 150 },
        ports: {
          'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' },
          lo0: { id: 'lo0', name: 'Loopback0', state: 'up' },
        },
      },
      {
        id: 'r2',
        type: 'router',
        name: 'R2',
        position: { x: 350, y: 150 },
        ports: {
          'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' },
          'f0/1': { id: 'f0/1', name: 'FastEthernet0/1', state: 'down' },
        },
      },
      {
        id: 'r3',
        type: 'router',
        name: 'R3',
        position: { x: 550, y: 150 },
        ports: {
          'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' },
          lo0: { id: 'lo0', name: 'Loopback0', state: 'up' },
        },
      },
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'r2', sourcePort: 'f0/0', targetPort: 'f0/0', state: 'down' },
      { id: 'c2', source: 'r2', target: 'r3', sourcePort: 'f0/1', targetPort: 'f0/0', state: 'down' },
    ],
  },
  {
    id: 11,
    ticket: 'INC-110: Бессмертный Шлюз (HSRP)',
    ticketGoal: 'Настроить отказоустойчивый шлюз 192.168.100.254 между R1 (Active, priority 110, preempt) и R2 (Standby).',
    startMessage: 'Обеспечьте бесперебойный доступ ПК к виртуальному шлюзу 192.168.100.254 с помощью протокола HSRP.',
    actionPlan: [
      {
        step: 'На R1 (Active): Задайте IP 192.168.100.1, VIP .254, priority 110 и preempt.',
        cmd: 'enable\nconf t\nint f0/0\nip address 192.168.100.1 255.255.255.0\nstandby 1 ip 192.168.100.254\nstandby 1 priority 110\nstandby 1 preempt\nno shut',
      },
      {
        step: 'На R2 (Standby): Задайте IP 192.168.100.2 и VIP .254 (priority по умолчанию 100).',
        cmd: 'enable\nconf t\nint f0/0\nip address 192.168.100.2 255.255.255.0\nstandby 1 ip 192.168.100.254\nno shut',
      },
    ],
    devices: [
      {
        id: 'r1',
        type: 'router',
        name: 'R1',
        position: { x: 250, y: 100 },
        ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' } },
      },
      {
        id: 'r2',
        type: 'router',
        name: 'R2',
        position: { x: 450, y: 100 },
        ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' } },
      },
      {
        id: 'sw1',
        type: 'switch',
        name: 'SW',
        position: { x: 350, y: 250 },
        ports: {
          'f0/1': { id: 'f0/1', name: 'FastEthernet0/1', state: 'up' },
          'f0/2': { id: 'f0/2', name: 'FastEthernet0/2', state: 'up' },
          'f0/3': { id: 'f0/3', name: 'FastEthernet0/3', state: 'up' },
        },
      },
      { id: 'pc1', type: 'pc', name: 'PC1-BANK', ip: '192.168.100.10', position: { x: 350, y: 350 }, ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } } },
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'sw1', sourcePort: 'f0/0', targetPort: 'f0/1', state: 'down' },
      { id: 'c2', source: 'r2', target: 'sw1', sourcePort: 'f0/0', targetPort: 'f0/2', state: 'down' },
      { id: 'c3', source: 'sw1', target: 'pc1', sourcePort: 'f0/3', targetPort: 'eth0', state: 'up' },
    ],
  },
  // === CbS2: ПРИКЛАДНЫЕ ПОДАРКИ (Главы 12, 13, 14) ===
  {
    id: 12,
    ticket: 'CbS2-01: Цепочка статических маршрутов (R1–R2–R3)',
    ticketGoal: 'Поднять линки 10.10.10.0/24 и 10.10.20.0/24 и прописать встречные ip route на R1 и R3.',
    startMessage:
      'ТЗ CbS2 Задание 1: Соберите сквозную связь между цепочкой R1—R2—R3. R1 не знает про сеть 10.10.20.0/24, а R3 не знает про 10.10.10.0/24. Настройте статику и проверьте ping R1 -> R3!',
    actionPlan: [
      { step: 'На R1: Поднимите f0/0 и пропишите маршрут до 10.10.20.0/24 через R2 (10.10.10.2).', cmd: 'enable\nconf t\nint f0/0\nno shut\nexit\nip route 10.10.20.0 255.255.255.0 10.10.10.2' },
      { step: 'На R2: Поднимите оба транзитных порта f0/0 и f0/1.', cmd: 'enable\nconf t\nint f0/0\nno shut\nint f0/1\nno shut' },
      { step: 'На R3: Поднимите f0/0 и пропишите обратный маршрут до 10.10.10.0/24 через R2 (10.10.20.1).', cmd: 'enable\nconf t\nint f0/0\nno shut\nexit\nip route 10.10.10.0 255.255.255.0 10.10.20.1' },
    ],
    devices: [
      {
        id: 'r1',
        type: 'router',
        name: 'R1',
        position: { x: 120, y: 160 },
        ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down', ip: '10.10.10.1', mask: '255.255.255.0' } },
      },
      {
        id: 'r2',
        type: 'router',
        name: 'R2',
        position: { x: 350, y: 160 },
        ports: {
          'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down', ip: '10.10.10.2', mask: '255.255.255.0' },
          'f0/1': { id: 'f0/1', name: 'FastEthernet0/1', state: 'down', ip: '10.10.20.1', mask: '255.255.255.0' },
        },
      },
      {
        id: 'r3',
        type: 'router',
        name: 'R3',
        position: { x: 580, y: 160 },
        ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down', ip: '10.10.20.2', mask: '255.255.255.0' } },
      },
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'r2', sourcePort: 'f0/0', targetPort: 'f0/0', state: 'down' },
      { id: 'c2', source: 'r2', target: 'r3', sourcePort: 'f0/1', targetPort: 'f0/0', state: 'down' },
    ],
  },
  {
    id: 13,
    ticket: 'CbS2-02: Сетевые службы — NTP, DNS (Loopback) и DHCP',
    ticketGoal: 'На R1 поднять NTP master, DNS (my.site на Loopback0) и DHCP-пул (с excluded-address ДО pool); на R2 указать NTP и DNS.',
    startMessage:
      'ТЗ CbS2 Задания 2–4: Настройте на R1 три ключевых прикладных сервиса: NTP (UDP 123), DNS (UDP 53 на неубиваемом Loopback0) и DHCP (UDP 67/68, DORA). На R2 укажите R1 как NTP-сервер и DNS-сервер.',
    actionPlan: [
      { step: 'На R1 (NTP + Loopback + DNS): включите ntp master, создайте lo0 и запись my.site.', cmd: 'enable\nconf t\nntp master 1\nint lo0\nip address 1.1.1.1 255.255.255.0\nexit\nip dns server\nip host my.site 1.1.1.1' },
      { step: 'На R1 (DHCP DORA): сначала исключите шлюз (excluded-address), затем создайте пул 10.10.30.0/24.', cmd: 'ip dhcp excluded-address 10.10.30.1\nip dhcp pool VPC_POOL\nnetwork 10.10.30.0 255.255.255.0\ndefault-router 10.10.30.1\nexit' },
      { step: 'На R2 (Клиент): укажите R1 как NTP-сервер и DNS-сервер.', cmd: 'enable\nconf t\nntp server 10.10.10.1\nip name-server 10.10.10.1' },
    ],
    devices: [
      {
        id: 'r1',
        type: 'router',
        name: 'R1-SRV',
        position: { x: 240, y: 120 },
        ports: {
          'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'up', ip: '10.10.10.1', mask: '255.255.255.0' },
          'f0/1': { id: 'f0/1', name: 'FastEthernet0/1', state: 'up', ip: '10.10.30.1', mask: '255.255.255.0' },
          lo0: { id: 'lo0', name: 'Loopback0', state: 'up' },
        },
      },
      {
        id: 'r2',
        type: 'router',
        name: 'R2-CLIENT',
        position: { x: 520, y: 120 },
        ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'up', ip: '10.10.10.2', mask: '255.255.255.0' } },
      },
      {
        id: 'pc1',
        type: 'pc',
        name: 'VPC-DHCP',
        ip: 'DHCP (ожидание DORA)',
        position: { x: 240, y: 310 },
        ports: { eth0: { id: 'eth0', name: 'eth0', state: 'up' } },
      },
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'r2', sourcePort: 'f0/0', targetPort: 'f0/0', state: 'up' },
      { id: 'c2', source: 'r1', target: 'pc1', sourcePort: 'f0/1', targetPort: 'eth0', state: 'up' },
    ],
  },
  {
    id: 14,
    ticket: 'CbS2-03: Безопасный доступ — SSH, RSA и VTY',
    ticketGoal: 'Настроить на R1-SSH: hostname, ip domain-name, пользователя admin, RSA-ключи и line vty 0 4 (transport input ssh).',
    startMessage:
      'ТЗ CbS2 Задание 5: Telnet передает пароли в открытом виде. Настройте на R1-SSH защищенный доступ по SSH (TCP 22). Помните подводный камень Cisco: без hostname и ip domain-name генерация RSA-ключей не сработает!',
    actionPlan: [
      { step: 'Задайте имя, домен и локального пользователя admin.', cmd: 'enable\nconf t\nhostname R1-SSH\nip domain-name school21.local\nusername admin privilege 15 secret s21pass' },
      { step: 'Сгенерируйте RSA-ключи (1024 бит).', cmd: 'crypto key generate rsa 1024' },
      { step: 'Настройте VTY линии только на SSH (без Telnet).', cmd: 'line vty 0 4\nlogin local\ntransport input ssh\nexit' },
    ],
    devices: [
      {
        id: 'r1',
        type: 'router',
        name: 'Router',
        position: { x: 220, y: 160 },
        ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'up', ip: '10.10.10.1', mask: '255.255.255.0' } },
      },
      {
        id: 'r2',
        type: 'router',
        name: 'R2-ADMIN',
        position: { x: 500, y: 160 },
        ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'up', ip: '10.10.10.2', mask: '255.255.255.0' } },
      },
    ],
    cables: [{ id: 'c1', source: 'r1', target: 'r2', sourcePort: 'f0/0', targetPort: 'f0/0', state: 'up' }],
  },
];
