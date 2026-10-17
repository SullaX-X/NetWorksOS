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
    cables: []
  },
  {
    id: 1,
    ticket: 'INC-010: Подключение разработчиков',
    ticketGoal: 'Настройте VLAN 10 на портах fa0/1 и fa0/2 для изоляции трафика разработчиков.',
    startMessage: 'Добро пожаловать в Network Odyssey!\nВаша первая задача - подключить двух новых разработчиков в изолированную сеть VLAN 10 на коммутаторе SW-CORE-01.',
    actionPlan: [
      { step: 'Создайте VLAN 10', cmd: 'enable\nconfigure terminal\nvlan 10\nexit' },
      { step: 'Назначьте порт fa0/1 в VLAN 10', cmd: 'interface fa0/1\nswitchport mode access\nswitchport access vlan 10\nno shutdown' },
      { step: 'Назначьте порт fa0/2 в VLAN 10', cmd: 'interface fa0/2\nswitchport mode access\nswitchport access vlan 10\nno shutdown' }
    ],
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
  {
    id: 2,
    ticket: 'INC-015: Магистраль для HR',
    ticketGoal: 'Настроить Trunk между коммутаторами и VLAN 20 для HR',
    startMessage: 'Отдел HR расширяется на второй этаж. Настройте Trunk-соединение между коммутаторами и выделите VLAN 20.',
    actionPlan: [
      { step: 'Настройте транк на SW-CORE-01 (fa0/24)', cmd: 'enable\nconf t\ninterface fa0/24\nswitchport mode trunk\nno shutdown' },
      { step: 'Настройте транк на SW-ACCESS-01 (fa0/24)', cmd: 'enable\nconf t\ninterface fa0/24\nswitchport mode trunk\nno shutdown' },
      { step: 'Создайте VLAN 20 и назначьте порты HR', cmd: 'vlan 20\nexit\nint fa0/1\nswitchport mode access\nswitchport access vlan 20\nexit\nint fa0/2\nswitchport mode access\nswitchport access vlan 20' }
    ],
    devices: [
      { id: 'sw1', type: 'switch', name: 'SW-CORE-01', position: { x: 150, y: 80 }, ports: { 'fa0/1': { id: 'fa0/1', name: 'FastEthernet0/1', state: 'up', vlan: 10 }, 'fa0/2': { id: 'fa0/2', name: 'FastEthernet0/2', state: 'up', vlan: 10 }, 'fa0/24': { id: 'fa0/24', name: 'FastEthernet0/24', state: 'down' } } },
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
  {
    id: 3,
    ticket: 'INC-021: Шторм бродкастов',
    ticketGoal: 'Настроить Spanning Tree Protocol (PVST) на всех коммутаторах кольца',
    startMessage: 'Внимание! Обнаружена петля коммутации. Сеть парализована бродкаст-штормом. Включите STP (Spanning Tree) на всех коммутаторах.',
    actionPlan: [
      { step: 'На каждом свитче: включите PVST', cmd: 'enable\nconf t\nspanning-tree mode pvst' }
    ],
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
  {
    id: 4,
    ticket: 'INC-030: Связь между филиалами',
    ticketGoal: 'Настроить статические маршруты между роутерами R1 и R2',
    startMessage: 'Два филиала не видят друг друга. Настройте статические маршруты (ip route), чтобы сети 192.168.1.0/24 и 192.168.2.0/24 могли обмениваться пакетами.',
    actionPlan: [
      { step: 'На R1: Добавьте маршрут к сети 192.168.2.0', cmd: 'enable\nconf t\nip route 192.168.2.0 255.255.255.0 10.0.0.2' },
      { step: 'На R2: Добавьте маршрут к сети 192.168.1.0', cmd: 'enable\nconf t\nip route 192.168.1.0 255.255.255.0 10.0.0.1' },
      { step: 'Поднимите порты g0/0', cmd: 'interface g0/0\nno shutdown' }
    ],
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
  {
    id: 5,
    ticket: 'INC-040: Масштабное расширение',
    ticketGoal: 'Настроить динамическую маршрутизацию OSPF',
    startMessage: 'Статические маршруты больше не справляются. Запустите OSPF на всех трех маршрутизаторах (Process ID: 1, Area 0).',
    actionPlan: [
      { step: 'На R1, R2, R3: Запустите OSPF и анонсируйте сети', cmd: 'router ospf 1\nnetwork 10.0.0.0 0.0.255.255 area 0' }
    ],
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
  {
    id: 6,
    ticket: 'INC-055: Блокировка доступа',
    ticketGoal: 'Настроить ACL: Разрешить доступ к серверу только с PC-1',
    startMessage: 'Служба безопасности требует заблокировать доступ к секретному серверу. Используйте ACL, чтобы пускать только админа (PC-1).',
    actionPlan: [
      { step: 'Создайте ACL на R-CORE', cmd: 'access-list 10 permit 192.168.1.10\naccess-list 10 deny any' },
      { step: 'Примените ACL к интерфейсу', cmd: 'interface g0/1\nip access-group 10 out' }
    ],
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
  {
    id: 7,
    ticket: 'INC-070: Выход в Интернет (NAT)',
    ticketGoal: 'Настроить трансляцию адресов (NAT) на пограничном роутере.',
    startMessage: 'Офис не может выйти в Интернет. Настройте NAT на R-EDGE, чтобы скрыть внутреннюю сеть за внешним IP-адресом.',
    actionPlan: [
      { step: 'Укажите внутренний и внешний интерфейсы', cmd: 'int g0/1\nip nat inside\nint g0/0\nip nat outside\nexit' },
      { step: 'Настройте список доступа и пул NAT', cmd: 'access-list 1 permit 192.168.1.0 0.0.0.255\nip nat inside source list 1 interface g0/0 overload' }
    ],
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
  },

  {
    id: 8,
    ticket: 'INC-080: Иллюзия пространства (VLAN Hopping & Trunk)',
    ticketGoal: 'Создать VLAN 10, 20 и 999. Настроить порты доступа и защищенный Trunk.',
    startMessage: '🤖 Наставник-Сетевик: В нашем здании на одном этаже работают детективы (отдел расследований) и стажеры. Сейчас все они подключены к одному коммутатору. Если стажер случайно запустит вирус или программу-сниффер (Wireshark), он перехватит секретные данные детективов, потому что сеть "плоская" — все пакеты летят всем. Наша миссия — программно разрубить этот коммутатор на две изолированные части, не покупая новое железо. Мы создадим VLAN (Virtual Local Area Network).\n\nВопрос: Как ты думаешь, почему оставить всех в одной "плоской" сети — это плохая идея с точки зрения безопасности, и в чем главная выгода использования именно VLAN вместо того, чтобы просто пойти в магазин и купить отдельный коммутатор для стажеров? (Напиши свой ответ)',
    actionPlan: [
      { step: 'На SW1: Отформатируйте флеш-память.', cmd: 'format flash:' },
      { step: 'На SW1: Создайте VLAN 10 (DETECTIVES), 20 (INTERNS) и 999 (BLACK_HOLE).', cmd: 'vlan database\nvlan 10 name DETECTIVES\nvlan 20 name INTERNS\nvlan 999 name BLACK_HOLE\nexit' },
      { step: 'На SW1: Настройте интерфейс fa1/1 в режим доступа VLAN 10.', cmd: 'conf t\ninterface fa1/1\nswitchport mode access\nswitchport access vlan 10\nno shut' },
      { step: 'На SW1: Настройте интерфейс fa1/2 в режим доступа VLAN 20.', cmd: 'interface fa1/2\nswitchport mode access\nswitchport access vlan 20\nno shut' },
      { step: 'На SW1: Настройте trunk на порту fa1/15, задайте native vlan 999.', cmd: 'interface fa1/15\nswitchport trunk encapsulation dot1q\nswitchport mode trunk\nswitchport trunk native vlan 999\nno shut' },
      { step: 'На SW2: Повторите те же настройки (format flash:, vlan database, access vlan 10/20, trunk native vlan 999).', cmd: '' }
    ],
    devices: [
      { id: 'sw1', type: 'switch', name: 'SW1', position: { x: 200, y: 150 }, ports: { 'fa1/1': { id: 'fa1/1', name: 'FastEthernet1/1', state: 'down' }, 'fa1/2': { id: 'fa1/2', name: 'FastEthernet1/2', state: 'down' }, 'fa1/15': { id: 'fa1/15', name: 'FastEthernet1/15', state: 'down' } } },
      { id: 'sw2', type: 'switch', name: 'SW2', position: { x: 500, y: 150 }, ports: { 'fa1/1': { id: 'fa1/1', name: 'FastEthernet1/1', state: 'down' }, 'fa1/2': { id: 'fa1/2', name: 'FastEthernet1/2', state: 'down' }, 'fa1/15': { id: 'fa1/15', name: 'FastEthernet1/15', state: 'down' } } },
      { id: 'pc1', type: 'pc', name: 'PC1-DETECTIVE', position: { x: 50, y: 50 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc2', type: 'pc', name: 'PC2-INTERN', position: { x: 50, y: 250 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc3', type: 'pc', name: 'PC3-DETECTIVE', position: { x: 650, y: 50 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } },
      { id: 'pc4', type: 'pc', name: 'PC4-INTERN', position: { x: 650, y: 250 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } }
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'sw2', sourcePort: 'fa1/15', targetPort: 'fa1/15', state: 'down' },
      { id: 'c2', source: 'sw1', target: 'pc1', sourcePort: 'fa1/1', targetPort: 'eth0', state: 'down' },
      { id: 'c3', source: 'sw1', target: 'pc2', sourcePort: 'fa1/2', targetPort: 'eth0', state: 'down' },
      { id: 'c4', source: 'sw2', target: 'pc3', sourcePort: 'fa1/1', targetPort: 'eth0', state: 'down' },
      { id: 'c5', source: 'sw2', target: 'pc4', sourcePort: 'fa1/2', targetPort: 'eth0', state: 'down' }
    ]
  },
  {
    id: 9,
    ticket: 'INC-090: Толстая труба (EtherChannel)',
    ticketGoal: 'Настроить агрегирование каналов (Port-Channel) между коммутаторами.',
    startMessage: 'Подключитесь к SW1 и SW2. Настройте EtherChannel между портами fa1/14 и fa1/15.',
    actionPlan: [
      { step: 'На SW1: Объедините порты fa1/14 и fa1/15 в группу 1.', cmd: 'conf t\ninterface range fa1/14 - 15\nchannel-group 1 mode on\nno shut\nexit' },
      { step: 'На SW1: Настройте trunk на виртуальном интерфейсе port-channel 1.', cmd: 'interface port-channel 1\nswitchport trunk encapsulation dot1q\nswitchport mode trunk' },
      { step: 'На SW2: Повторите настройку для портов fa1/14 и fa1/15 и port-channel 1.', cmd: '' }
    ],
    devices: [
      { id: 'sw1', type: 'switch', name: 'SW1', position: { x: 200, y: 150 }, ports: { 'fa1/14': { id: 'fa1/14', name: 'FastEthernet1/14', state: 'down' }, 'fa1/15': { id: 'fa1/15', name: 'FastEthernet1/15', state: 'down' } } },
      { id: 'sw2', type: 'switch', name: 'SW2', position: { x: 500, y: 150 }, ports: { 'fa1/14': { id: 'fa1/14', name: 'FastEthernet1/14', state: 'down' }, 'fa1/15': { id: 'fa1/15', name: 'FastEthernet1/15', state: 'down' } } },
    ],
    cables: [
      { id: 'c1', source: 'sw1', target: 'sw2', sourcePort: 'fa1/14', targetPort: 'fa1/14', state: 'down' },
      { id: 'c2', source: 'sw1', target: 'sw2', sourcePort: 'fa1/15', targetPort: 'fa1/15', state: 'down' }
    ]
  },
  {
    id: 10,
    ticket: 'INC-100: Живая карта сети (OSPF & MD5)',
    ticketGoal: 'Запустить OSPF на R1, R2, R3 и настроить аутентификацию MD5.',
    startMessage: 'Запустите динамическую маршрутизацию OSPF (процесс 1) в Area 0 с паролем cisco123.',
    actionPlan: [
      { step: 'На R1: Назначьте IP-адреса и пароль OSPF на порты.', cmd: 'conf t\ninterface f0/0\nip address 10.0.12.1 255.255.255.252\nip ospf message-digest-key 1 md5 cisco123\nno shut' },
      { step: 'На R1: Включите OSPF.', cmd: 'router ospf 1\nnetwork 10.0.12.0 0.0.0.3 area 0\narea 0 authentication message-digest' },
      { step: 'На R2: Настройте интерфейсы (f0/0 к R1 - 10.0.12.2, f0/1 к R3 - 10.0.23.1) и OSPF.', cmd: 'conf t\ninterface f0/0\nip address 10.0.12.2 255.255.255.252\nip ospf message-digest-key 1 md5 cisco123\nno shut\nexit\nrouter ospf 1\nnetwork 10.0.12.0 0.0.0.3 area 0\nnetwork 10.0.23.0 0.0.0.3 area 0\narea 0 authentication message-digest' },
      { step: 'На R3: Настройте интерфейс (f0/0 к R2 - 10.0.23.2) и OSPF.', cmd: '' }
    ],
    devices: [
      { id: 'r1', type: 'router', name: 'R1', position: { x: 150, y: 150 }, ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' } } },
      { id: 'r2', type: 'router', name: 'R2', position: { x: 350, y: 150 }, ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' }, 'f0/1': { id: 'f0/1', name: 'FastEthernet0/1', state: 'down' } } },
      { id: 'r3', type: 'router', name: 'R3', position: { x: 550, y: 150 }, ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' } } },
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'r2', sourcePort: 'f0/0', targetPort: 'f0/0', state: 'down' },
      { id: 'c2', source: 'r2', target: 'r3', sourcePort: 'f0/1', targetPort: 'f0/0', state: 'down' }
    ]
  },
  {
    id: 11,
    ticket: 'INC-110: Бессмертный Шлюз (HSRP)',
    ticketGoal: 'Настроить отказоустойчивый шлюз 192.168.100.254 между R1 и R2.',
    startMessage: 'Обеспечьте бесперебойный доступ ПК к шлюзу с помощью HSRP.',
    actionPlan: [
      { step: 'На R1 (Active): Настройте IP и HSRP группу 1 с виртуальным IP 192.168.100.254. Установите приоритет 110 и право перехвата (preempt).', cmd: 'conf t\ninterface f0/0\nip address 192.168.100.1 255.255.255.0\nstandby 1 ip 192.168.100.254\nstandby 1 priority 110\nstandby 1 preempt\nno shut' },
      { step: 'На R2 (Standby): Настройте IP и HSRP группу 1. Приоритет по умолчанию (100) сделает его запасным.', cmd: 'conf t\ninterface f0/0\nip address 192.168.100.2 255.255.255.0\nstandby 1 ip 192.168.100.254\nno shut' }
    ],
    devices: [
      { id: 'r1', type: 'router', name: 'R1', position: { x: 250, y: 100 }, ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' } } },
      { id: 'r2', type: 'router', name: 'R2', position: { x: 450, y: 100 }, ports: { 'f0/0': { id: 'f0/0', name: 'FastEthernet0/0', state: 'down' } } },
      { id: 'sw1', type: 'switch', name: 'SW', position: { x: 350, y: 250 }, ports: { 'f0/1': { id: 'f0/1', name: 'FastEthernet0/1', state: 'up' }, 'f0/2': { id: 'f0/2', name: 'FastEthernet0/2', state: 'up' }, 'f0/3': { id: 'f0/3', name: 'FastEthernet0/3', state: 'up' } } },
      { id: 'pc1', type: 'pc', name: 'PC1-BANK', position: { x: 350, y: 350 }, ports: { 'eth0': { id: 'eth0', name: 'eth0', state: 'up' } } }
    ],
    cables: [
      { id: 'c1', source: 'r1', target: 'sw1', sourcePort: 'f0/0', targetPort: 'f0/1', state: 'down' },
      { id: 'c2', source: 'r2', target: 'sw1', sourcePort: 'f0/0', targetPort: 'f0/2', state: 'down' },
      { id: 'c3', source: 'sw1', target: 'pc1', sourcePort: 'f0/3', targetPort: 'eth0', state: 'up' }
    ]
  }
];
