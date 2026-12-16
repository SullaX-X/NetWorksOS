import { MissionMeta } from '../types';

export interface CourseTrack {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  missions: MissionMeta[];
}

export interface RoadmapProject {
  code: string;
  title: string;
  status: 'done' | 'pending';
  note: string;
}

export const MISSIONS: MissionMeta[] = [
  // === ТРЕК 1: СЕТИ (NET-1 .. NET-4) ===
  {
    id: 'net1-binary',
    project: 'NET-1',
    labKind: 'net_calc',
    subLabId: 'binary',
    title: 'NET-1.1 — Бинарный IPv4',
    subtitle: 'Перевод адресов в 32-битную двоичную нотацию (октеты по 8 бит)',
    handbookTopic: 'net1-ip-vlsm',
    difficulty: 'base',
  },
  {
    id: 'net1-vlsm',
    project: 'NET-1',
    labKind: 'net_calc',
    subLabId: 'vlsm',
    title: 'NET-1.2 — Подсети CIDR / VLSM',
    subtitle: 'Расчет масок подсетей по формуле 2^n - 2 (5, 24, 50 хостов)',
    handbookTopic: 'net1-ip-vlsm',
    difficulty: 'base',
  },
  {
    id: 'net1-mcast-arp',
    project: 'NET-1',
    labKind: 'net_calc',
    subLabId: 'mcast-arp',
    title: 'NET-1.3 — Multicast MAC и ARP',
    subtitle: 'Маппинг 224.0.0.0/4 в 01:00:5e, Broadcast, ARP и Gratuitous ARP',
    handbookTopic: 'net1-ip-vlsm',
    difficulty: 'base',
  },
  // База Cisco IOS
  {
    id: 'cisco-ch1',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 1,
    title: 'База 1 — Изоляция VLAN 10',
    subtitle: 'Знакомство с Cisco CLI: enable, conf t, vlan 10, access-порты',
    handbookTopic: 'vlan',
    difficulty: 'base',
  },
  {
    id: 'cisco-ch2',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 2,
    title: 'База 2 — Trunk и VLAN 20',
    subtitle: 'Магистраль между коммутаторами и разделение отделов',
    handbookTopic: 'trunk',
    difficulty: 'base',
  },
  {
    id: 'cisco-ch3',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 3,
    title: 'База 3 — Петли и STP (PVST)',
    subtitle: 'Остановка широковещательного шторма протоколом Spanning Tree',
    handbookTopic: 'stp',
    difficulty: 'base',
  },
  {
    id: 'cisco-ch4',
    project: 'NET-2',
    labKind: 'cisco',
    chapterId: 4,
    title: 'База 4 — Статика R1–R2',
    subtitle: 'Двусторонняя статическая маршрутизация (ip route)',
    handbookTopic: 'static-routing',
    difficulty: 'base',
  },
  {
    id: 'cisco-ch5',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 5,
    title: 'База 5 — Базовый OSPF',
    subtitle: 'Анонсирование сетей в Area 0 (wildcard-маски)',
    handbookTopic: 'ospf',
    difficulty: 'mid',
  },
  {
    id: 'cisco-ch6',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 6,
    title: 'База 6 — Фильтрация ACL',
    subtitle: 'Ограничение доступа к серверу через access-list',
    handbookTopic: 'acl',
    difficulty: 'mid',
  },
  {
    id: 'cisco-ch7',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 7,
    title: 'База 7 — Выход в сеть (NAT/PAT)',
    subtitle: 'Настройка ip nat inside/outside и overload',
    handbookTopic: 'nat',
    difficulty: 'mid',
  },
  // NET-2: Статика и прикладные сервисы
  {
    id: 'net2-static',
    project: 'NET-2',
    labKind: 'cisco',
    chapterId: 12,
    title: 'NET-2.1 — Цепочка R1–R2–R3',
    subtitle: 'Статическая маршрутизация 172.16.10.0/24 ↔ 172.16.20.0/24',
    handbookTopic: 'static-routing',
    difficulty: 'base',
  },
  {
    id: 'net2-services',
    project: 'NET-2',
    labKind: 'cisco',
    chapterId: 13,
    title: 'NET-2.2 — NTP, DNS (Loopback) и DHCP',
    subtitle: 'Синхронизация времени, ip dns server + corp.lab и пул DORA',
    handbookTopic: 'net2-services',
    difficulty: 'mid',
  },
  {
    id: 'net2-ssh',
    project: 'NET-2',
    labKind: 'cisco',
    chapterId: 14,
    title: 'NET-2.3 — SSH, RSA и VTY',
    subtitle: 'Безопасный доступ вместо Telnet: domain-name, RSA 1024, transport input ssh',
    handbookTopic: 'net2-services',
    difficulty: 'mid',
  },
  // NET-3: Продвинутый L2/L3
  {
    id: 'cisco-ch8',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 8,
    title: 'NET-3.1 — Защищенный VLAN и Trunk',
    subtitle: 'Cisco 3745: format flash:, dot1q, native vlan 999, nonegotiate',
    handbookTopic: 'advanced-vlan',
    difficulty: 'mid',
  },
  {
    id: 'cisco-ch9',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 9,
    title: 'NET-3.2 — EtherChannel (Port-Channel 1)',
    subtitle: 'Агрегирование fa1/14–15 через interface range и Po1 trunk',
    handbookTopic: 'advanced-etherchannel',
    difficulty: 'mid',
  },
  {
    id: 'cisco-ch10',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 10,
    title: 'NET-3.3 — OSPF /30 + Loopback + MD5',
    subtitle: 'Защита маршрутизации от подделки LSA ключами MD5',
    handbookTopic: 'advanced-ospf',
    difficulty: 'hard',
  },
  {
    id: 'cisco-ch11',
    project: 'NET-3',
    labKind: 'cisco',
    chapterId: 11,
    title: 'NET-3.4 — Отказоустойчивый шлюз (HSRP)',
    subtitle: 'Active/Standby VIP 192.168.100.254, priority 110 и preempt',
    handbookTopic: 'advanced-hsrp',
    difficulty: 'hard',
  },
  // NET-4: Анализ трафика и Scapy
  {
    id: 'net4-smb',
    project: 'NET-4',
    labKind: 'packet_lab',
    subLabId: 'smb',
    title: 'NET-4.1 — Wireshark: SMB 3.1.1 & Endianness',
    subtitle: 'Разбор hex-дампа NTLMSSP, Big/Little-Endian, Session ID и MAC',
    handbookTopic: 'net4-forensics',
    difficulty: 'mid',
  },
  {
    id: 'net4-revshell',
    project: 'NET-4',
    labKind: 'packet_lab',
    subLabId: 'revshell',
    title: 'NET-4.2 — Поиск Reverse Shell в pcapng',
    subtitle: 'Расследование TCP-потока и извлечение команд атакующего',
    handbookTopic: 'net4-forensics',
    difficulty: 'mid',
  },
  {
    id: 'net4-scapy',
    project: 'NET-4',
    labKind: 'packet_lab',
    subLabId: 'scapy',
    title: 'NET-4.3 — Конструктор пакетов Scapy',
    subtitle: 'Сборка L3/L4 пакета IP/TCP/Raw для 127.0.0.1:9999',
    handbookTopic: 'net4-forensics',
    difficulty: 'base',
  },

  // === ТРЕК 2: LINUX И ЗАЩИТА ОС (SYS-1) ===
  {
    id: 'sys1-recon-dac',
    project: 'SYS-1',
    labKind: 'linux_lab',
    subLabId: 'recon-dac',
    title: 'SYS-1.1 — Bash Recon, DAC (chmod) и sudoers',
    subtitle: 'Симулятор Linux: сбор инфо, 750 vs 770 vs 777, setgid, sudoers.d',
    handbookTopic: 'sys1-linux',
    difficulty: 'mid',
  },
  {
    id: 'sys1-monitoring',
    project: 'SYS-1',
    labKind: 'linux_lab',
    subLabId: 'monitoring',
    title: 'SYS-1.2 — Мониторинг: logwatch + cron + Postfix',
    subtitle: 'Отладка cron и Postfix main.cf (SASL/TLS-релей, без заглушек)',
    handbookTopic: 'sys1-linux',
    difficulty: 'mid',
  },
  {
    id: 'sys1-hardening',
    project: 'SYS-1',
    labKind: 'linux_lab',
    subLabId: 'hardening',
    title: 'SYS-1.3 — Hardening SSH + iptables / ip6tables',
    subtitle: 'Include order (first-match-wins), ключи Ed25519 и тест-пакеты firewall',
    handbookTopic: 'sys1-linux',
    difficulty: 'hard',
  },

  // === ТРЕК 3: КРИПТОГРАФИЯ (CRY-1 & CRY-2) ===
  {
    id: 'cry1-encoding',
    project: 'CRY-1',
    labKind: 'crypto_lab',
    subLabId: 'encoding',
    title: 'CRY-1.1 — Конвейер кодировок (ASCII / UTF-8 / Base64)',
    subtitle: 'Мини-CyberChef: декодирование байтов и проверка граничных ошибок',
    handbookTopic: 'cry1-crypto-intro',
    difficulty: 'base',
  },
  {
    id: 'cry1-xor',
    project: 'CRY-1',
    labKind: 'crypto_lab',
    subLabId: 'xor',
    title: 'CRY-1.2 — XOR, битовые ловушки и инволюция',
    subtitle: 'Побитовый XOR, Many-Time Pad и рекурсивный каскадный шифр',
    handbookTopic: 'cry1-crypto-intro',
    difficulty: 'mid',
  },
  {
    id: 'cry1-hash',
    project: 'CRY-1',
    labKind: 'crypto_lab',
    subLabId: 'hash',
    title: 'CRY-1.3 — SHA-512, соль, лавинный эффект и словарь',
    subtitle: 'Анализ хешей в браузере и перебор без радужных таблиц',
    handbookTopic: 'cry1-crypto-intro',
    difficulty: 'base',
  },
  {
    id: 'cry2-des-ecb',
    project: 'CRY-2',
    labKind: 'crypto_lab',
    subLabId: 'des-ecb',
    title: 'CRY-2.1 — DES-ECB Codebook атака',
    subtitle: 'Детерминированность блоков 8 байт и взлом подстановкой словаря',
    handbookTopic: 'cry2-symmetric',
    difficulty: 'mid',
  },
  {
    id: 'cry2-rc4',
    project: 'CRY-2',
    labKind: 'crypto_lab',
    subLabId: 'rc4',
    title: 'CRY-2.2 — Потоковый шифр RC4 (Поиск багов KSA/PRGA)',
    subtitle: 'Почему % 255 и S[i]+S[i] ломают шифр и как расшифровать текст',
    handbookTopic: 'cry2-symmetric',
    difficulty: 'hard',
  },
  {
    id: 'cry2-modes',
    project: 'CRY-2',
    labKind: 'crypto_lab',
    subLabId: 'modes',
    title: 'CRY-2.3 — Режимы ECB / CBC / CFB / OFB / CTR',
    subtitle: 'Симулятор bit-flipping и определение режима по исходному коду',
    handbookTopic: 'cry2-symmetric',
    difficulty: 'mid',
  },
  {
    id: 'cry2-aes-chacha',
    project: 'CRY-2',
    labKind: 'crypto_lab',
    subLabId: 'aes-chacha',
    title: 'CRY-2.4 — AES-CBC (слабый ключ) и ChaCha20 (PRNG)',
    subtitle: 'Восстановление блока 2 без IV (ECB) и перебор timestamp-seed для nonce',
    handbookTopic: 'cry2-symmetric',
    difficulty: 'hard',
  },
];

export const COURSE_TRACKS: CourseTrack[] = [
  {
    id: 'track-net-base',
    title: '1. Сети: База, IPv4/VLSM и Сервисы',
    subtitle: 'Двоичная адресация, VLSM, ARP/Multicast, базовая коммутация, статика, NTP/DNS/DHCP, SSH',
    badge: 'NET-1..2',
    missions: MISSIONS.filter(
      (m) => m.project === 'NET-1' || m.project === 'NET-2' || (m.chapterId !== undefined && m.chapterId <= 7)
    ),
  },
  {
    id: 'track-net-adv',
    title: '2. Сети: Продвинутый L2/L3 и Форензика',
    subtitle: 'VLAN Hopping, EtherChannel, OSPF+MD5, HSRP, Wireshark SMB/NTLMSSP, Reverse Shell, Scapy',
    badge: 'NET-3..4',
    missions: MISSIONS.filter(
      (m) =>
        (m.project === 'NET-3' && m.chapterId !== undefined && m.chapterId >= 8) || m.project === 'NET-4'
    ),
  },
  {
    id: 'track-linux',
    title: '3. Linux и Защита сервера',
    subtitle: 'Bash-аудит, права DAC/sudoers, мониторинг logwatch/Postfix/cron, SSH и iptables',
    badge: 'SYS-1',
    missions: MISSIONS.filter((m) => m.project === 'SYS-1'),
  },
  {
    id: 'track-crypto',
    title: '4. Криптография: База и Симметрика',
    subtitle: 'Кодировки, XOR-инволюции, SHA-512/соль, DES-ECB, RC4, режимы AES и ChaCha20 PRNG',
    badge: 'CRY-1..2',
    missions: MISSIONS.filter((m) => m.project === 'CRY-1' || m.project === 'CRY-2'),
  },
];

export const ROADMAP_MODULES: RoadmapProject[] = [
  { code: 'NET-1', title: 'Основы сетей Ч.1 (IPv4, VLSM, Multicast, ARP)', status: 'done', note: '3 лабы в тренажере' },
  { code: 'NET-2', title: 'Основы сетей Ч.2 (Static, NTP, DNS, DHCP, SSH)', status: 'done', note: '4 миссии в Cisco CLI' },
  { code: 'NET-3', title: 'Основы сетей Ч.3 (VLAN, EtherChannel, OSPF MD5, HSRP)', status: 'done', note: '4 миссии + база CCNA' },
  { code: 'NET-4', title: 'Анализ трафика (Wireshark, Endian, Reverse Shell, Scapy)', status: 'done', note: '3 форензик-лабы' },
  { code: 'SYS-1', title: 'Защита сервера Linux (DAC, sudoers, Postfix, SSH, iptables)', status: 'done', note: '3 Linux-лабы' },
  { code: 'SYS-2', title: 'Продвинутый Linux / Контейнеры и аудит ОС', status: 'pending', note: 'Слот готов к добавлению' },
  { code: 'CRY-1', title: 'Введение в криптографию (Кодировки, XOR, Хеши, Инволюции)', status: 'done', note: '3 крипто-лабы' },
  { code: 'CRY-2', title: 'Симметричная криптография (DES, RC4, AES, Режимы, ChaCha20)', status: 'done', note: '4 крипто-лабы' },
  ...Array.from({ length: 10 }, (_, idx) => ({
    code: `MOD-${String(9 + idx).padStart(2, '0')}`,
    title: `Модуль #${9 + idx} (Асимметрия / PKI / Web Security / Pentest / SOC)`,
    status: 'pending' as const,
    note: 'Зарезервировано в плане 18 модулей',
  })),
];

export function getMissionById(id: string): MissionMeta | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export function getMissionByChapter(chapterId: number): MissionMeta | undefined {
  return MISSIONS.find((m) => m.labKind === 'cisco' && m.chapterId === chapterId);
}
