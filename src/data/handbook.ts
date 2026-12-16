export interface HandbookTopic {
  id: string;
  categoryId: string;
  title: string;
  content: string;
}

export interface HandbookCategory {
  id: string;
  title: string;
  icon: string; // just a string for lucide-react mapping if needed, or we just render them
}

export const handbookCategories: HandbookCategory[] = [
  { id: 'basics', title: 'Основы Cisco IOS', icon: 'Terminal' },
  { id: 'switching', title: 'Коммутация (L2)', icon: 'Network' },
  { id: 'routing', title: 'Маршрутизация (L3)', icon: 'Route' },
  { id: 'services', title: 'Сетевые сервисы', icon: 'Server' },
  { id: 'security', title: 'Безопасность', icon: 'Shield' },
  { id: 'troubleshooting', title: 'Диагностика', icon: 'Stethoscope' },
  { id: 'advanced', title: 'Практикум сетей', icon: 'TerminalSquare' },
  { id: 'cyber-track', title: 'База знаний (Сети, Linux, Крипто)', icon: 'Lock' }
];

export const handbookData: HandbookTopic[] = [
  // BASICS
  {
    id: 'cli-modes',
    categoryId: 'basics',
    title: 'Режимы CLI и навигация',
    content: `# Режимы командной строки (CLI)
Cisco IOS использует иерархическую структуру команд. Доступные команды зависят от текущего режима.

## 1. Пользовательский режим (User EXEC Mode)
- **Приглашение:** \`Router>\`
- **Описание:** Режим "только для чтения". Доступно ограниченное количество команд (\`ping\`, базовые \`show\`).
- **Переход в привилегированный режим:** \`enable\`

## 2. Привилегированный режим (Privileged EXEC Mode)
- **Приглашение:** \`Router#\`
- **Описание:** Полный доступ к просмотру состояния устройства, перезагрузке, сохранению конфигурации.
- **Переход в глобальный режим:** \`configure terminal\`
- **Возврат назад:** \`disable\` или \`exit\`

## 3. Глобальный режим конфигурации (Global Configuration Mode)
- **Приглашение:** \`Router(config)#\`
- **Описание:** Настройки, влияющие на устройство в целом (имя хоста, пароли, маршруты).
- **Переход к настройке порта:** \`interface FastEthernet 0/1\` (или \`int fa0/1\`)
- **Возврат назад:** \`exit\` (на один уровень) или \`end\` (сразу в привилегированный)

## 4. Режим конфигурации интерфейса (Interface Configuration Mode)
- **Приглашение:** \`Router(config-if)#\`
- **Описание:** Настройки конкретного порта (IP-адреса, скорость, дуплекс, VLAN).

---
**💡 Лайфхак:** Вы можете сокращать команды! Например, \`conf t\` вместо \`configure terminal\`, \`sh run\` вместо \`show running-config\`. Клавиша **Tab** автоматически дополняет команду. Символ **?** показывает список доступных команд в данном контексте.`
  },
  {
    id: 'basic-setup',
    categoryId: 'basics',
    title: 'Базовая настройка устройства',
    content: `# Базовая настройка
Перед вводом устройства в эксплуатацию необходимо задать ему имя и настроить пароли для безопасности.

## Задание имени устройства (Hostname)
Имя помогает идентифицировать устройство в сети и в логах.
\`\`\`bash
Router# configure terminal
Router(config)# hostname R1-CORE
R1-CORE(config)#
\`\`\`

## Настройка паролей
**Пароль на привилегированный режим (enable secret):**
Хранится в зашифрованном виде (в отличие от \`enable password\`).
\`\`\`bash
R1-CORE(config)# enable secret mySecretPass
\`\`\`

**Пароль на консольное подключение (Console):**
Запрашивается при подключении через консольный кабель.
\`\`\`bash
R1-CORE(config)# line console 0
R1-CORE(config-line)# password cisco
R1-CORE(config-line)# login
R1-CORE(config-line)# exit
\`\`\`

## Сохранение конфигурации
По умолчанию все изменения применяются сразу (в \`running-config\`, ОЗУ), но **исчезают при перезагрузке**. Чтобы их сохранить на постоянную память (NVRAM, \`startup-config\`), введите в привилегированном режиме:
\`\`\`bash
R1-CORE# write memory
\`\`\`
*(Или классический вариант: \`copy running-config startup-config\`)*`
  },
  
  // SWITCHING
  {
    id: 'port-management',
    categoryId: 'switching',
    title: 'Управление портами',
    content: `# Управление портами

По умолчанию порты на коммутаторах **включены**, а на маршрутизаторах - **выключены** административно.

## Включение и выключение портов
- **Выключить порт**: \`shutdown\` (или \`shut\`)
- **Включить порт**: \`no shutdown\` (или \`no shut\`)

### Пример: Включение порта на маршрутизаторе
\`\`\`bash
Router> enable
Router# configure terminal
Router(config)# interface gigabitEthernet 0/0
Router(config-if)# no shutdown
\`\`\`

## Добавление описания (Description)
Описание портов крайне важно для администрирования. Оно помогает понять, куда идет кабель.
\`\`\`bash
Switch(config)# interface fa0/1
Switch(config-if)# description Link to SRV-DB-01
\`\`\`

## Настройка скорости и дуплекса
Обычно согласовывается автоматически (auto-negotiation), но иногда требуется жесткая настройка:
\`\`\`bash
Switch(config)# interface fa0/1
Switch(config-if)# speed 100
Switch(config-if)# duplex full
\`\`\``
  },
  {
    id: 'vlan',
    categoryId: 'switching',
    title: 'Виртуальные сети (VLAN)',
    content: `# Виртуальные локальные сети (VLAN)

**VLAN** позволяет логически разделить один физический коммутатор на несколько независимых широковещательных доменов.

## Зачем нужны VLAN?
- **Безопасность**: изоляция трафика разных отделов (Бухгалтерия не видит трафик Разработчиков).
- **Производительность**: уменьшение размера широковещательного домена (меньше ARP-запросов и мусорного трафика).

## 1. Создание VLAN
\`\`\`bash
Switch(config)# vlan 10
Switch(config-vlan)# name DEVELOPERS
Switch(config-vlan)# exit

Switch(config)# vlan 20
Switch(config-vlan)# name MANAGERS
\`\`\`

## 2. Привязка порта к VLAN (Access Mode)
Режим доступа (access) используется для подключения конечных устройств (ПК, серверы). Порт в режиме access пропускает только нетегированный трафик одной VLAN.

\`\`\`bash
Switch(config)# interface fa0/1
Switch(config-if)# switchport mode access
Switch(config-if)# switchport access vlan 10
\`\`\`

## 3. Массовая настройка портов (Range)
Если нужно настроить сразу несколько портов:
\`\`\`bash
Switch(config)# interface range fa0/2 - 10
Switch(config-if-range)# switchport mode access
Switch(config-if-range)# switchport access vlan 20
\`\`\``
  },
  {
    id: 'trunk',
    categoryId: 'switching',
    title: 'Магистральные каналы (Trunk)',
    content: `# Trunk-порты (Магистральные каналы)

Когда у вас есть несколько VLAN, распределенных между двумя коммутаторами, вам нужно передавать трафик всех этих VLAN по одному кабелю. Для этого используется режим **Trunk**.

## Как работает Trunk
Вместо того, чтобы пускать только одну VLAN, Trunk-порт пропускает трафик нескольких VLAN, добавляя к каждому кадру специальную метку стандарта **802.1Q** (тегирование). Соседний коммутатор считывает метку и понимает, к какой VLAN относится пакет.

## Настройка Trunk-порта
\`\`\`bash
Switch(config)# interface g0/1
Switch(config-if)# switchport mode trunk
\`\`\`
*(Обычно Trunk настраивается на uplink-портах между коммутаторами или роутерами)*

## Ограничение VLAN в транке (Allowed VLANs)
По умолчанию trunk пропускает **все** VLAN. В целях безопасности рекомендуется разрешать только нужные:
\`\`\`bash
Switch(config-if)# switchport trunk allowed vlan 10,20,99
\`\`\`
Чтобы добавить VLAN к уже существующему списку:
\`\`\`bash
Switch(config-if)# switchport trunk allowed vlan add 30
\`\`\``
  },
  {
    id: 'stp',
    categoryId: 'switching',
    title: 'Протокол STP',
    content: `# Spanning Tree Protocol (STP)

**STP (802.1D)** — это протокол канального уровня, который предотвращает образование петель (loops) в Ethernet-сетях с избыточными связями.

Если соединить коммутаторы кольцом без STP, возникнет **широковещательный шторм** (broadcast storm), который положит сеть за доли секунды.

## Как работает STP
STP автоматически выбирает главный коммутатор — **Root Bridge**. Все остальные коммутаторы строят к нему кратчайшие пути. Избыточные (запасные) линки принудительно блокируются (переводятся в состояние Blocking). Если основной линк падает, заблокированный автоматически включается (переходит в Forwarding).

## Включение и режимы STP
Современные коммутаторы поддерживают несколько версий протокола (RSTP, MSTP). В Cisco по умолчанию используется версия **PVST/PVST+** (Per-VLAN Spanning Tree), которая строит отдельное дерево для каждого VLAN.
Для принудительного включения режима PVST введите:
\`\`\`bash
Switch(config)# spanning-tree mode pvst
\`\`\`

## Настройка Root Bridge
Выбор Root Bridge основан на приоритете (по умолчанию 32768). Чем меньше приоритет, тем больше шансов стать Root.

Сделать коммутатор главным для VLAN 10 и 20:
\`\`\`bash
Switch(config)# spanning-tree vlan 10,20 root primary
\`\`\`
Или вручную задать приоритет (должен быть кратен 4096):
\`\`\`bash
Switch(config)# spanning-tree vlan 10 priority 4096
\`\`\`

## PortFast (Для конечных устройств)
По умолчанию порт при включении переходит в рабочее состояние (Forwarding) около 30-50 секунд (из-за проверок STP). Для портов, к которым подключены ПК (где петля невозможна), эту задержку можно отключить:
\`\`\`bash
Switch(config)# interface fa0/1
Switch(config-if)# spanning-tree portfast
\`\`\``
  },

  // ROUTING
  {
    id: 'ip-addressing',
    categoryId: 'routing',
    title: 'IP-адресация интерфейсов',
    content: `# IP-адресация

Маршрутизаторы работают на 3 уровне модели OSI. Чтобы маршрутизатор мог принимать пакеты и маршрутизировать их, каждый его интерфейс должен иметь IP-адрес.

## Настройка физического интерфейса
\`\`\`bash
Router(config)# interface gigabitEthernet 0/0
Router(config-if)# ip address 192.168.1.1 255.255.255.0
Router(config-if)# no shutdown
\`\`\`

## Router-on-a-Stick (Маршрутизация между VLAN)
Если у вас один физический линк до коммутатора (настроенный как Trunk), но нужно маршрутизировать несколько VLAN, используются **сабинтерфейсы (подынтерфейсы)**.

\`\`\`bash
! Сначала включаем основной физический интерфейс
Router(config)# interface g0/0
Router(config-if)# no shutdown

! Настраиваем сабинтерфейс для VLAN 10
Router(config)# interface g0/0.10
Router(config-subif)# encapsulation dot1Q 10
Router(config-subif)# ip address 192.168.10.1 255.255.255.0

! Настраиваем сабинтерфейс для VLAN 20
Router(config)# interface g0/0.20
Router(config-subif)# encapsulation dot1Q 20
Router(config-subif)# ip address 192.168.20.1 255.255.255.0
\`\`\``
  },
  {
    id: 'static-routing',
    categoryId: 'routing',
    title: 'Статическая маршрутизация',
    content: `# Статическая маршрутизация

Если сеть не подключена напрямую к маршрутизатору, он не знает, как до неё добраться, и отбрасывает пакет. Вы можете прописать путь вручную.

**Синтаксис:**
\`ip route [сеть_назначения] [маска_подсети] [IP_следующего_узла (next-hop)]\`

## Пример статического маршрута
Мы хотим сказать маршрутизатору: "Чтобы попасть в сеть 10.0.0.0/24, отправляй пакеты на соседний маршрутизатор 192.168.2.2".
\`\`\`bash
Router(config)# ip route 10.0.0.0 255.255.255.0 192.168.2.2
\`\`\`

## Маршрут по умолчанию (Default Route)
Это маршрут "последней надежды". Если маршрутизатор не нашел в таблице маршрутизации конкретного пути для пакета (например, пакет идет в интернет), он отправит его по маршруту по умолчанию.
Сеть назначения и маска в данном случае обозначаются нулями (\`0.0.0.0 0.0.0.0\`).

\`\`\`bash
Router(config)# ip route 0.0.0.0 0.0.0.0 172.16.1.1
\`\`\`
В этом примере весь неизвестный трафик отправляется провайдеру на адрес 172.16.1.1.`
  },
  {
    id: 'ospf',
    categoryId: 'routing',
    title: 'Динамическая маршрутизация (OSPF)',
    content: `# OSPF (Open Shortest Path First)

**OSPF** — это протокол динамической маршрутизации состояния каналов (Link-State). Маршрутизаторы обмениваются информацией о подключенных сетях и автоматически строят карту сети, вычисляя кратчайшие маршруты алгоритмом Дейкстры.

## Настройка OSPF
Для настройки OSPF нужно:
1. Включить процесс OSPF с идентификатором процесса (Process ID, локальный для роутера).
2. Объявить сети, которые будут участвовать в OSPF, указав **wildcard mask** (обратную маску) и зону (Area).

\`\`\`bash
Router(config)# router ospf 1
! Объявляем сеть 192.168.1.0/24 в зоне 0 (Backbone Area)
Router(config-router)# network 192.168.1.0 0.0.0.255 area 0
! Объявляем сеть 10.0.0.0/8 в зоне 0
Router(config-router)# network 10.0.0.0 0.255.255.255 area 0
\`\`\`

## Проверка работы OSPF
- \`show ip ospf neighbor\` - проверка соседства (должно быть состояние FULL).
- \`show ip route ospf\` - просмотр маршрутов, полученных только по OSPF.`
  },

  // SERVICES
  {
    id: 'dhcp',
    categoryId: 'services',
    title: 'DHCP Сервер',
    content: `# Настройка DHCP сервера

Маршрутизатор Cisco может выступать в роли DHCP-сервера для раздачи IP-адресов ПК и другим устройствам в сети.

## Шаги настройки:
1. Исключить адреса, которые не должны выдаваться (например, адреса серверов и самого шлюза).
2. Создать пул (пул адресов).
3. Задать параметры пула (сеть, шлюз по умолчанию, DNS).

\`\`\`bash
! 1. Исключаем первые 10 адресов и сам шлюз
Router(config)# ip dhcp excluded-address 192.168.1.1 192.168.1.10

! 2. Создаем пул с именем LAN_POOL
Router(config)# ip dhcp pool LAN_POOL

! 3. Задаем параметры пула
Router(dhcp-config)# network 192.168.1.0 255.255.255.0
Router(dhcp-config)# default-router 192.168.1.1
Router(dhcp-config)# dns-server 8.8.8.8
\`\`\`

## DHCP Relay (ip helper-address)
Если DHCP сервер находится в другой сети (за маршрутизатором), широковещательные запросы от ПК не пройдут через роутер. Чтобы роутер пересылал их напрямую серверу, используется \`ip helper-address\`:
\`\`\`bash
Router(config)# interface g0/0
Router(config-if)# ip helper-address 10.0.0.100
\`\`\``
  },
  {
    id: 'nat',
    categoryId: 'services',
    title: 'NAT (Трансляция адресов)',
    content: `# NAT (Network Address Translation)

**NAT** используется для преобразования "серых" (частных) IP-адресов локальной сети в "белые" (публичные) адреса для выхода в интернет. 
Самый частый сценарий - **PAT** (NAT Overload), когда целая сеть прячется за одним внешним IP-адресом.

## Настройка NAT Overload (PAT)

1. **Определить внутренние и внешние интерфейсы:**
\`\`\`bash
! Внутренний интерфейс (смотрит в локалку)
Router(config)# interface g0/0
Router(config-if)# ip nat inside

! Внешний интерфейс (смотрит в интернет)
Router(config)# interface g0/1
Router(config-if)# ip nat outside
\`\`\`

2. **Создать список доступа (ACL), разрешающий трафик из локалки:**
\`\`\`bash
Router(config)# access-list 1 permit 192.168.1.0 0.0.0.255
\`\`\`

3. **Связать ACL с внешним интерфейсом для перегрузки (overload):**
\`\`\`bash
Router(config)# ip nat inside source list 1 interface g0/1 overload
\`\`\`

## Проверка NAT
- \`show ip nat translations\` - посмотреть текущие трансляции (кто куда подключен).
- \`show ip nat statistics\` - статистика работы NAT.`
  },

  // SECURITY
  {
    id: 'acl',
    categoryId: 'security',
    title: 'Списки контроля доступа (ACL)',
    content: `# Списки контроля доступа (ACL)

**ACL** позволяют фильтровать трафик (разрешать или запрещать) на основе IP-адресов, протоколов и портов.

## Стандартные ACL (1-99)
Фильтруют **только** по IP-адресу источника (Source IP).
\`\`\`bash
! Запретить хосту 192.168.1.5 доступ куда-либо
Router(config)# access-list 10 deny 192.168.1.5
! Разрешить всем остальным (по умолчанию в конце ACL стоит невидимый deny any)
Router(config)# access-list 10 permit any
\`\`\`

## Расширенные ACL (100-199)
Фильтруют по Source IP, Destination IP, протоколам (TCP/UDP) и портам.
\`\`\`bash
! Разрешить только веб-трафик (80 порт) из подсети 192.168.1.0 к серверу 10.0.0.5
Router(config)# access-list 101 permit tcp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 80

! Разрешить пинги (ICMP) к серверу
Router(config)# access-list 101 permit icmp any host 10.0.0.5

! Все остальное будет заблокировано неявным правилом "deny ip any any" в конце!
\`\`\`

## Применение ACL к интерфейсу
Созданный ACL не работает, пока его не привязать к интерфейсу в нужном направлении (\`in\` - входящий трафик на роутер, \`out\` - исходящий от роутера).
\`\`\`bash
Router(config)# interface g0/0
Router(config-if)# ip access-group 101 in
\`\`\``
  },
  {
    id: 'port-security',
    categoryId: 'security',
    title: 'Port Security',
    content: `# Port Security

Функция коммутаторов, позволяющая ограничить, какие MAC-адреса могут подключаться к определенному порту. Это защита от подключения неавторизованных устройств или от атак переполнения MAC-таблицы (MAC flooding).

## Настройка Port Security
\`\`\`bash
Switch(config)# interface fa0/1
! Переводим порт в access (Port Security не работает на динамических транках)
Switch(config-if)# switchport mode access

! Включаем саму функцию
Switch(config-if)# switchport port-security

! Ограничиваем количество MAC-адресов на порту (например, 2)
Switch(config-if)# switchport port-security maximum 2

! Изучать MAC-адреса динамически и "приклеивать" их в конфиг (sticky)
Switch(config-if)# switchport port-security mac-address sticky

! Что делать при нарушении (shutdown - выключить порт, restrict - сбросить пакеты и кинуть лог)
Switch(config-if)# switchport port-security violation restrict
\`\`\`

## Восстановление порта
Если выставлен режим \`violation shutdown\` и произошло нарушение, порт перейдет в состояние **err-disabled**. Чтобы его поднять, администратор должен зайти на порт и выполнить:
\`\`\`bash
Switch(config-if)# shutdown
Switch(config-if)# no shutdown
\`\`\``
  },

  // TROUBLESHOOTING
  {
    id: 'show-commands',
    categoryId: 'troubleshooting',
    title: 'Команды диагностики (show)',
    content: `# Базовые команды диагностики

В Cisco IOS команды семейства \`show\` (выполняются в привилегированном режиме) — это глаза администратора.

## Топ-5 самых важных команд

1. \`show running-config\` (или \`sh run\`)
Показывает всю текущую конфигурацию устройства.

2. \`show ip interface brief\` (или \`sh ip int br\`)
Самая частая команда. Выводит таблицу всех интерфейсов, их IP-адреса и статус (Up/Down).
- **Status: administratively down** — порт выключен командой \`shutdown\`.
- **Status: down, Protocol: down** — нет физического линка (кабель не подключен).
- **Status: up, Protocol: up** — порт работает нормально.

3. \`show ip route\` (или \`sh ip route\`)
Таблица маршрутизации. Показывает известные роутеру сети.
- **C** - подключено напрямую
- **S** - статика
- **O** - OSPF

4. \`show vlan\` (или \`sh vlan\`)
Для коммутаторов. Показывает список VLAN и порты в режиме access, привязанные к ним.

5. \`show interfaces trunk\` (или \`sh int trunk\`)
Для коммутаторов. Показывает все магистральные (trunk) порты и разрешенные на них VLAN.`
  },
  {
    id: 'ping-traceroute',
    categoryId: 'troubleshooting',
    title: 'Утилиты Ping и Traceroute',
    content: `# Утилиты проверки доступности

## Ping
Отправляет ICMP Echo Request пакеты для проверки доступности узла на уровне L3.

\`\`\`bash
Router# ping 8.8.8.8

Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 8.8.8.8, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms
\`\`\`

**Расшифровка символов вывода ping:**
- \`!\` — Успешный ответ (Echo Reply получен).
- \`.\` — Время ожидания истекло (Timeout). Пакет потерялся.
- \`U\` — Destination Unreachable (Узел или сеть недоступна). Маршрутизатор где-то по пути не знает, куда отправить пакет.

## Traceroute
Показывает путь (через какие маршрутизаторы) проходит пакет до цели. Очень полезно для поиска места обрыва сети.

\`\`\`bash
Router# traceroute 8.8.8.8

Type escape sequence to abort.
Tracing the route to 8.8.8.8

  1 192.168.1.1 2 msec 1 msec 1 msec
  2 10.0.0.2 4 msec 3 msec 3 msec
  3 8.8.8.8 10 msec 12 msec 9 msec
\`\`\``
  }
,

  // ADVANCED DETECTIVE
  {
    id: 'advanced-vlan',
    categoryId: 'advanced',
    title: 'Лаба 1: Сегментация VLAN и Trunk',
    content: `# Лаба 1: Сегментация VLAN и защищенный Trunk

🎯 **Миссия (Зачем мы это делаем?)**
В реальном офисе бухгалтеры, программисты и гости сидят на одном этаже и подключены к одним и тем же коммутаторам. Но ради безопасности их трафик не должен пересекаться. Покупать каждому отделу отдельный свитч — дорого. Мы используем технологию VLAN (Virtual LAN), чтобы программно "распилить" один физический свитч на несколько независимых виртуальных.

🧠 **Теория: Под капотом VLAN и Trunk**
- **Access-порт (Порт доступа):** К нему подключается обычный ПК. Трафик идет без меток.
- **Trunk-порт (Магистраль):** Кабель между двумя свитчами. Чтобы свитч понял, какому VLAN принадлежит пролетающий пакет, в каждый кадр врезается специальная метка — Тег 802.1Q.
- **Уязвимость (VLAN Hopping):** Если не настроить транк жестко, хакер может отправить двойной тег и проникнуть из гостевой сети в сеть администраторов. Мы закроем эту дыру, отключив "Native VLAN 1".

🛠 **Топология**
- 2 коммутатора: SW1 и SW2. (В GNS3 используем роутеры Cisco 3745 с модулем NM-16ESW).
- 4 компьютера: PC1 и PC2 подключены к SW1. PC3 и PC4 подключены к SW2.
- VLAN 10: PC1 и PC3.
- VLAN 20: PC2 и PC4.

💻 **Практика и Разбор команд**

**Шаг 1. Форматирование памяти (Специфика оборудования)**
У старых свитчей база VLAN хранится на флеш-памяти (отдельный файл vlan.dat).

\`\`\`bash
Switch# format flash:
# Что это: Форматирует виртуальную флешку роутера. Без этого свитч выдаст ошибку "NV storage failure" при попытке сохранить VLAN.
\`\`\`

**Шаг 2. Создание VLAN**

\`\`\`bash
Switch# vlan database
# Что это: Переход в режим редактирования базы данных виртуальных сетей.
Switch(vlan)# vlan 10 name SALES
Switch(vlan)# vlan 20 name IT
Switch(vlan)# vlan 999 name TRASH
# Что это: Мы создаем сети 10 и 20 для работы, а сеть 999 - как "мусорную корзину" для защиты от хакеров.
Switch(vlan)# exit
\`\`\`

**Шаг 3. Настройка портов доступа (Access)**

\`\`\`bash
Switch# configure terminal
Switch(config)# interface FastEthernet1/1
Switch(config-if)# switchport mode access
# Что это: Жестко говорим порту: "Ты смотришь в обычный компьютер. Никаких тегов и сложных протоколов".
Switch(config-if)# switchport access vlan 10
# Что это: Привязываем порт к сети SALES. Теперь все пакеты от ПК1 получают невидимую метку "10".
Switch(config-if)# no shutdown
\`\`\`

**Шаг 4. Настройка Магистрали (Trunk) и Безопасности**

\`\`\`bash
Switch(config)# interface FastEthernet1/15
Switch(config-if)# switchport trunk encapsulation dot1q
# Что это: Включаем стандарт тегирования 802.1Q (добавление 4 байт в заголовок кадра).
Switch(config-if)# switchport mode trunk
# Что это: Включаем режим магистрали. Теперь порт пропускает все VLAN'ы.
Switch(config-if)# switchport trunk native vlan 999
# Что это (Кибербезопасность): По умолчанию нетегированный трафик попадает в VLAN 1. Хакеры используют это для атаки. Мы перенаправляем весь "бесхозный" трафик в мусорный VLAN 999.
\`\`\`

✅ **Проверка**
Пинг от PC1 (VLAN 10) должен успешно проходить до PC3 (VLAN 10) через магистраль. Пинг от PC1 до PC2 (VLAN 20) работать не должен.`
  },
  {
    id: 'advanced-etherchannel',
    categoryId: 'advanced',
    title: 'Лаба 2: Агрегирование каналов (EtherChannel)',
    content: `# Лаба 2: Агрегирование каналов (EtherChannel)

🎯 **Миссия (Зачем мы это делаем?)**
Один кабель между свитчами — это "Единая точка отказа" (SPOF) и ограничение по скорости (например, 100 Мбит/с). Если мы просто воткнем второй кабель, сработает защитный протокол STP (Spanning Tree) и заблокирует его, чтобы не было петли. Решение: EtherChannel (Агрегирование каналов). Мы программно "склеим" два провода в один. Скорость станет 200 Мбит/с, а если один провод порвется, сеть продолжит работать без перерыва.

🛠 **Топология**
Берем топологию из Мини-проекта 1 и соединяем SW1 и SW2 вторым кабелем.

💻 **Практика и Разбор команд**

\`\`\`bash
Switch(config)# default interface FastEthernet1/15
# Что это: Сбрасываем старые настройки транка с порта, чтобы начать с чистого листа.

Switch(config)# interface range FastEthernet1/14 - 15
# Что это: Команда "range" позволяет применять настройки сразу к нескольким портам. Экономит время инженера.
Switch(config-if-range)# channel-group 1 mode on
# Что это: Главная магия. Мы объединяем физические порты 14 и 15 в виртуальную группу "Port-channel 1". Режим "on" означает жесткое включение (без протоколов согласования PAgP/LACP).
Switch(config-if-range)# no shutdown
Switch(config-if-range)# exit

Switch(config)# interface Port-channel 1
# Что это: Теперь мы заходим в созданный ВИРТУАЛЬНЫЙ интерфейс. 
Switch(config-if)# switchport trunk encapsulation dot1q
Switch(config-if)# switchport mode trunk
# Почему здесь: Любые настройки (Trunk, VLAN) теперь нужно применять только к виртуальному Port-channel. Физические порты наследуют эти настройки автоматически!
\`\`\`

✅ **Проверка**
Команда \`show etherchannel summary\`. В выводе должна быть группа 1 с флагами SU (S = Layer2, U = In Use).`
  },
  {
    id: 'advanced-ospf',
    categoryId: 'advanced',
    title: 'Лаба 3: OSPF и MD5-аутентификация',
    content: `# Лаба 3: Динамическая маршрутизация (OSPF & MD5)

🎯 **Миссия (Зачем мы это делаем?)**
Статическая маршрутизация (когда мы прописываем каждый маршрут руками) отлично работает для 3-5 роутеров. А если их 500? Если где-то трактор порвал кабель, админ должен вручную переписывать таблицы. OSPF (Open Shortest Path First) — это протокол автоматического построения маршрутов. Роутеры общаются друг с другом, рисуют в уме карту всех проводов и с помощью алгоритма Дейкстры за доли секунды находят кратчайший путь. Порвался кабель? OSPF сам найдет обходной маршрут.

🧠 **Теория: Wildcard-маски и Аутентификация**
В OSPF используются "обратные маски" (Wildcard). Вместо 255.255.255.0 пишется 0.0.0.255. Ноль означает "строго совпадает", 255 означает "любое значение".
Также мы внедрим защиту: роутеры будут общаться только при совпадении секретного ключа MD5, чтобы хакер не мог подключить свой роутер и внедрить ложные маршруты.

🛠 **Топология**
Цепочка из 3 маршрутизаторов (R1-R2-R3). На R1 и R3 создаем виртуальные интерфейсы Loopback0 для независимых подсетей.

💻 **Практика и Разбор команд**

**Шаг 1. Настройка интерфейсов и паролей (На примере R1)**

\`\`\`bash
Router(config)# interface FastEthernet0/0
Router(config-if)# ip address 10.0.12.1 255.255.255.252
# Что это: Маска /30 (.252 на конце). Идеальна для линка между двумя роутерами, так как содержит ровно 2 свободных адреса. Защищает от пустой траты IP-адресов.
Router(config-if)# ip ospf message-digest-key 1 md5 LabOspfKey7
# Что это (Кибербезопасность): Привязываем к порту криптографический ключ (ID=1) на алгоритме MD5 с паролем "LabOspfKey7".
Router(config-if)# no shutdown

Router(config)# interface Loopback0
Router(config-if)# ip address 192.168.10.1 255.255.255.0
# Что это: Виртуальный интерфейс (Петля). Он никогда не падает физически, поэтому используется как самый стабильный адрес для маршрутизации.
\`\`\`

**Шаг 2. Запуск процесса OSPF**

\`\`\`bash
Router(config)# router ospf 1
# Что это: Запускаем движок динамической маршрутизации. "1" - это Process ID (идентификатор процесса на самом роутере).
Router(config-router)# network 10.0.12.0 0.0.0.3 area 0
Router(config-router)# network 192.168.10.0 0.0.0.255 area 0
# Что это: Команда network НЕ передает этот адрес соседям. Она говорит роутеру: "Найди у себя интерфейсы, чьи IP подпадают под эти сети, и включи на них OSPF". 
# "Area 0" - Магистральная зона (Backbone). Сердцевина OSPF, куда стекаются все маршруты.
Router(config-router)# area 0 authentication message-digest
# Что это: Мы приказываем OSPF не верить никому в Зоне 0, если у пакета нет правильного хэша от пароля MD5.
\`\`\`

✅ **Проверка**
Введи \`show ip route\`. Ты должен увидеть букву **O** (OSPF) рядом с сетями соседей. Пинг от Loopback первого роутера к третьему должен пройти!`
  },
  {
    id: 'advanced-hsrp',
    categoryId: 'advanced',
    title: 'Лаба 4: Отказоустойчивый шлюз (HSRP)',
    content: `# Лаба 4: Отказоустойчивый шлюз (HSRP)

🎯 **Миссия (Зачем мы это делаем?)**
Представь сервер банка. У него прописан шлюз (Default Gateway) — IP-адрес роутера, через который сервер ходит в Интернет. Если этот роутер сгорит, сервер "ослепнет". Технология HSRP (Hot Standby Router Protocol) позволяет поставить ДВА роутера. Мы даем им один ОБЩИЙ виртуальный IP-адрес (VIP). Сервер банка обращается к виртуальному IP. Один роутер работает (Active), второй спит и наблюдает (Standby). Если первый сгорает, второй за секунду забирает виртуальный IP себе. Сервер даже не замечает поломки!

🛠 **Топология**
2 роутера (R1 и R2) и 1 ПК подключены к одному обычному коммутатору (звездой).
- IP ПК: 192.168.100.10 (Шлюз: .254)
- IP R1: 192.168.100.1
- IP R2: 192.168.100.2
- Виртуальный IP (VIP): 192.168.100.254

💻 **Практика и Разбор команд**

**Настройка Главного (Active) маршрутизатора R1:**

\`\`\`bash
R1(config)# interface FastEthernet0/0
R1(config-if)# ip address 192.168.100.1 255.255.255.0
 
R1(config-if)# standby 1 ip 192.168.100.254
# Что это: Привязываем порт к HSRP группе 1 и задаем общий Виртуальный IP-адрес (именно его мы пишем на компьютерах как шлюз).
 
R1(config-if)# standby 1 priority 110
# Что это: Выборы лидера. По умолчанию у всех приоритет 100. У кого больше — тот и Active (выполняет работу). Устанавливая 110, мы гарантируем, что R1 будет главным.
 
R1(config-if)# standby 1 preempt
# Что это: Право перехвата власти. Если R1 перезагрузится, R2 станет Active. Но когда R1 включится обратно, благодаря команде "preempt" он скажет: "Я вернулся, мой приоритет выше, отдавай виртуальный IP обратно". Без этой команды R1 останется в Standby.
\`\`\`

**Настройка Запасного (Standby) маршрутизатора R2:**

\`\`\`bash
R2(config)# interface FastEthernet0/0
R2(config-if)# ip address 192.168.100.2 255.255.255.0
R2(config-if)# standby 1 ip 192.168.100.254
# Приоритет не пишем, остается 100. Он становится запасным.
\`\`\`

✅ **Проверка**
1. На ПК запускаем бесконечный пинг до шлюза: \`ping 192.168.100.254 -t\`.
2. Заходим на R1 и выключаем порт: \`interface f0/0 -> shutdown\`.
3. Пинг на ПК "заикнется" на 1-2 секунды, а затем пойдет дальше. Зайди на R2, введи \`show standby\` и увидишь, что он забрал статус Active! Отказоустойчивость доказана.`
  },
  {
    id: 'net1-ip-vlsm',
    categoryId: 'cyber-track',
    title: 'NET-1: IPv4, VLSM, Multicast и ARP',
    content: `# Основы сетей (NET-1): Адресация и L2/L3

## 1. Бинарный IPv4 (4 октета по 8 бит)
Каждый октет представляет число от \`0\` до \`255\`. Веса бит: \`128, 64, 32, 16, 8, 4, 2, 1\`.
Пример: \`192.168.42.19\` = \`11000000.10101000.00101010.00010011\` (важно дополнять ведущие нули до 8 бит!).

## 2. Расчет подсетей VLSM
Формула полезных хостов: \`2^n - 2\`, где \`n\` — биты под хосты (минус 2 уходит на Network ID и Broadcast).
- 5 машин -> \`2^3 - 2 = 6\` -> \`n = 3\` -> маска \`/29\` (\`255.255.255.248\`).
- 24 машины -> \`2^4 - 2 = 14\` (мало!), берем \`2^5 - 2 = 30\` -> \`/27\` (\`255.255.255.224\`).
- 50 машин -> \`2^5 - 2 = 30\` (мало!), берем \`2^6 - 2 = 62\` -> \`/26\` (\`255.255.255.192\`).

## 3. Multicast IPv4 -> MAC
Диапазон Multicast IPv4: \`224.0.0.0/4\`. При отображении на Ethernet MAC берется префикс \`01:00:5e\`, 25-й бит всегда \`0\`, а младшие **23 бита** IP копируются в MAC:
\`239.10.20.30\` -> \`01:00:5e:0a:14:1e\`.

## 4. ARP и Gratuitous ARP
- **ARP Request** уходит на широковещательный MAC \`FF:FF:FF:FF:FF:FF\`.
- **ARP Reply** приходит напрямую (Unicast) с MAC-адресом целевого узла.
- **Gratuitous ARP** — бесплатное объявление «мой IP соответствует моему MAC» (полезно для проверки дублей IP и HSRP failover, но используется атакующими в **ARP Spoofing / MITM**).`
  },
  {
    id: 'net2-services',
    categoryId: 'cyber-track',
    title: 'NET-2: NTP, DNS (Loopback), DHCP и SSH',
    content: `# Прикладные протоколы (NET-2)

## 1. NTP (UDP порт 123)
Синхронизация часов критична для логов SOC, TLS-сертификатов и Kerberos. В пакете передается 64-битный **Transmit Timestamp**.

## 2. DNS (UDP/TCP порт 53) и Loopback
DNS вешают на логический интерфейс \`Loopback0\`, потому что физические порты могут упасть, а Loopback всегда \`UP\`.
Имя \`corp.lab\` в DNS-пакете кодируется в формате меток (length-prefixed labels): \`[4]corp[3]lab[0]\`, тип \`A\`, класс \`IN (0x0001)\`.

## 3. DHCP (UDP порты 67/68) — DORA
1. **D**iscover (клиент шлет Broadcast на \`255.255.255.255\`)
2. **O**ffer (сервер предлагает IP)
3. **R**equest (клиент подтверждает выбор)
4. **A**cknowledge (сервер фиксирует аренду)
**Важно:** \`ip dhcp excluded-address\` на Cisco нужно вводить **ДО** \`ip dhcp pool\`.

## 4. SSH (TCP 22) против Telnet (TCP 23)
Telnet передает логин и пароль открытым текстом. Для SSH на Cisco:
\`\`\`bash
hostname GW-SSH
ip domain-name netlab.internal
username netops privilege 15 secret LabPass99
crypto key generate rsa 1024
line vty 0 4
 login local
 transport input ssh
\`\`\`
*(Без \`hostname\` и \`ip domain-name\` RSA-ключ не сгенерируется!)*`
  },
  {
    id: 'net4-forensics',
    categoryId: 'cyber-track',
    title: 'NET-4: Анализ трафика, Endianness и Scapy',
    content: `# Анализ трафика и Scapy (NET-4)

## 1. Big-Endian vs Little-Endian
- **Big-Endian (Network Byte Order):** старший байт идет первым (IPv4, TCP, EtherType). \`0x0311\` выглядит в дампе как \`03 11\`.
- **Little-Endian (Intel / SMB / NTLMSSP):** младший байт идет первым! Диалект SMB \`0x0311\` в hex-дампе записан как \`11 03\`, а Session ID \`0x0000419F2C0000A4\` как \`a4 00 00 2c 9f 41 00 00\`.

## 2. Reverse Shell в дампе
В отличие от Bind Shell (когда атакующий коннектится к жертве), при **Reverse Shell** жертва сама открывает исходящий TCP-сеанс на IP атакующего. В фильтрах SOC это выглядит как аномальное исходящее соединение, внутри которого видны команды (\`id\`, \`uname -a\`, \`whoami\`, \`cat /etc/passwd\`).

## 3. Генерация пакетов в Scapy
\`\`\`python
from scapy.all import IP, TCP, Raw, send
pkt = IP(dst="127.0.0.1") / TCP(dport=9999) / Raw(load="...")
send(pkt) # L3 отправка (sendp() работает на L2)
\`\`\``
  },
  {
    id: 'sys1-linux',
    categoryId: 'cyber-track',
    title: 'SYS-1: Linux Hardening, DAC, Postfix и iptables',
    content: `# Защита сервера Linux (SYS-1)

## 1. Права DAC: ловушка 770 vs 750 и /var
- \`chmod 770\` дает группе \`rwx\` — участники группы могут **удалять** чужие файлы в директории! Для чтения без удаления нужно \`750\` (+ \`setgid\` \`2750\` для наследования группы).
- \`chmod 777 /var\` в продакшене опасен (symlink/race-уязвимости); \`NOPASSWD: ALL\` в \`sudoers.d\` нарушает принцип наименьших привилегий. Проверяйте синтаксис через \`visudo -cf\`.

## 2. SSH Hardening (\`sshd_config\`)
- В OpenSSH действует правило **first-match-wins**! Если \`Include /etc/ssh/sshd_config.d/*.conf\` стоит на 1-й строке, файл cloud-init может перезаписать \`PasswordAuthentication no\`. Проверяйте реальный конфиг командой \`sshd -T\`.
- Используйте ключи \`ed25519\`, отключайте \`X11Forwarding no\` и \`PermitRootLogin no\`.

## 3. Postfix + Cron + Logwatch
- Без \`relayhost\`, \`smtp_sasl_auth_enable = yes\` и \`smtp_tls_security_level = encrypt\` при \`inet_interfaces = loopback-only\` почта наружу не уйдет.
- В \`crontab\` нужен \`--output mail\` и обязательный перенос строки \`\\n\` в конце файла.

## 4. Firewall (\`iptables\` и \`ip6tables\`)
Нельзя просто блокировать \`-p tcp --dport 80 -j DROP\` на \`*\`: это отрежет локальный \`127.0.0.1\` (\`-i lo -j ACCEPT\`) и оставит открытым IPv6 (\`ip6tables\`).`
  },
  {
    id: 'cry1-crypto-intro',
    categoryId: 'cyber-track',
    title: 'CRY-1: Кодировки, XOR, Хеши и Инволюции',
    content: `# Введение в криптографию (CRY-1)

## 1. Кодировки (не шифрование!)
- **ASCII** — 7-битная таблица (латиница, цифры).
- **UTF-8** — переменная длина (1–4 байта; кириллица занимает по 2 байта, например \`0xd0 0x9a\` = \`К\`).
- **Base64** — бинарно-текстовое представление по 6 бит на символ (\`=\` — padding).

## 2. Алгебра XOR и инволюции
Свойства: \`A XOR A = 0\`, \`A XOR 0 = A\`, \`(A XOR B) XOR A = B\`.
Если шифрование \`E(P)\` сводится к посимвольному XOR с детерминированной маской \`M_i\`, зависящей только от индекса и ключа, то \`E\` является **инволюцией**: \`E(E(P)) = P\`.

## 3. Хеш-функции и Соль
- Хеш односторонний и обладает **лавинным эффектом** (~50% бит меняется при изменении 1 бита входа).
- Длины: MD5 = 32 hex (128 бит), SHA-1 = 40 hex (160 бит), SHA-256 = 64 hex (256 бит), SHA-512 = 128 hex (512 бит).
- **Радужные таблицы** ломаются случайной **солью** (уникальной на каждого пользователя); в продакшене для паролей используют медленные KDF (Argon2id, bcrypt, PBKDF2).`
  },
  {
    id: 'cry2-symmetric',
    categoryId: 'cyber-track',
    title: 'CRY-2: Блочные режимы, RC4, AES и ChaCha20',
    content: `# Симметричная криптография (CRY-2)

## 1. DES-ECB и утечка паттернов
В режиме **ECB** одинаковые блоки (8 байт для DES, 16 байт для AES) всегда дают одинаковый шифртекст. Это позволяет проводить **атаку словарем блоков (Codebook)**.

## 2. Режимы работы блочных шифров
- **ECB:** \`C_i = E_K(P_i)\` — утечка структуры, блоки независимы.
- **CBC:** \`C_i = E_K(P_i XOR C_{i-1})\` — при расшифровке \`P_i = D_K(C_i) XOR C_{i-1}\`. Поэтому даже без IV можно расшифровать блок 2 через **ECB + XOR с \`C_1\`**!
- **CFB:** \`C_i = P_i XOR E_K(C_{i-1})\`
- **OFB:** \`O_i = E_K(O_{i-1}), C_i = P_i XOR O_i\` (потоковый режим, расшифровка = шифрованию).
- **CTR:** \`C_i = P_i XOR E_K(Nonce || Counter_i)\` — параллельный, но критически боится **повтора Nonce**!

## 3. Уязвимости потоковых шифров (RC4 / ChaCha20)
- **RC4:** ошибки в KSA (\`% 255\` вместо \`% 256\`) или PRGA (\`S[i]+S[i]\` вместо \`S[i]+S[j]\`) искажают гамму.
- **Повтор Nonce / слабый PRNG:** \`random.seed(int(time.time()))\` (Mersenne Twister) предсказуем; перебор секунд эпохи восстанавливает nonce. Для криптографии используйте только CSPRNG (\`secrets\` / \`os.urandom\`).`
  }
];
