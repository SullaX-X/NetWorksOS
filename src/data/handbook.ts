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
  { id: 'troubleshooting', title: 'Диагностика', icon: 'Stethoscope' }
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
];
