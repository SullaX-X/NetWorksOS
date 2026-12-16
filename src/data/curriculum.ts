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
  // === ТРЕК 1: СЕТИ (CbS1 - CbS4) ===
  {
    id: 'cbs1-binary',
    project: 'CbS1',
    labKind: 'net_calc',
    subLabId: 'binary',
    title: 'CbS1.1 — Бинарный IPv4',
    subtitle: 'Перевод адресов в 32-битную двоичную нотацию (октеты по 8 бит)',
    handbookTopic: 'cbs1-ip-vlsm',
    difficulty: 'base',
  },
  {
    id: 'cbs1-vlsm',
    project: 'CbS1',
    labKind: 'net_calc',
    subLabId: 'vlsm',
    title: 'CbS1.2 — Подсети CIDR / VLSM',
    subtitle: 'Расчет масок для сегментов (3, 16, 32 машины) по формуле 2^n - 2',
    handbookTopic: 'cbs1-ip-vlsm',
    difficulty: 'base',
  },
  {
    id: 'cbs1-mcast-arp',
    project: 'CbS1',
    labKind: 'net_calc',
    subLabId: 'mcast-arp',
    title: 'CbS1.3 — Multicast MAC и ARP',
    subtitle: 'Маппинг 224.0.0.0/4 в 01:00:5e, Broadcast, ARP и Gratuitous ARP',
    handbookTopic: 'cbs1-ip-vlsm',
    difficulty: 'base',
  },
  // База Cisco IOS (CCNA-фундамент перед CbS2/CbS3)
  {
    id: 'cisco-ch1',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 1,
    title: 'База 1 — Изоляция VLAN 10',
    subtitle: 'Знакомство с Cisco CLI: enable, conf t, vlan 10, access-порты',
    handbookTopic: 'vlan',
    difficulty: 'base',
  },
  {
    id: 'cisco-ch2',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 2,
    title: 'База 2 — Trunk и VLAN 20',
    subtitle: 'Магистраль между коммутаторами и разделение отделов',
    handbookTopic: 'trunk',
    difficulty: 'base',
  },
  {
    id: 'cisco-ch3',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 3,
    title: 'База 3 — Петли и STP (PVST)',
    subtitle: 'Остановка широковещательного шторма протоколом Spanning Tree',
    handbookTopic: 'stp',
    difficulty: 'base',
  },
  {
    id: 'cisco-ch4',
    project: 'CbS2',
    labKind: 'cisco',
    chapterId: 4,
    title: 'База 4 — Статика R1–R2',
    subtitle: 'Двусторонняя статическая маршрутизация (ip route)',
    handbookTopic: 'static-routing',
    difficulty: 'base',
  },
  {
    id: 'cisco-ch5',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 5,
    title: 'База 5 — Базовый OSPF',
    subtitle: 'Анонсирование сетей в Area 0 (wildcard-маски)',
    handbookTopic: 'ospf',
    difficulty: 'mid',
  },
  {
    id: 'cisco-ch6',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 6,
    title: 'База 6 — Фильтрация ACL',
    subtitle: 'Ограничение доступа к серверу через access-list',
    handbookTopic: 'acl',
    difficulty: 'mid',
  },
  {
    id: 'cisco-ch7',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 7,
    title: 'База 7 — Выход в сеть (NAT/PAT)',
    subtitle: 'Настройка ip nat inside/outside и overload',
    handbookTopic: 'nat',
    difficulty: 'mid',
  },
  // CbS2 (Прикладные подарки)
  {
    id: 'cbs2-static',
    project: 'CbS2',
    labKind: 'cisco',
    chapterId: 12,
    title: 'CbS2.1 — Цепочка R1–R2–R3',
    subtitle: 'Статическая маршрутизация 10.10.10.0/24 ↔ 10.10.20.0/24',
    handbookTopic: 'static-routing',
    difficulty: 'base',
  },
  {
    id: 'cbs2-services',
    project: 'CbS2',
    labKind: 'cisco',
    chapterId: 13,
    title: 'CbS2.2 — NTP, DNS (Loopback) и DHCP',
    subtitle: 'Синхронизация времени, ip dns server + my.site и пул DORA',
    handbookTopic: 'cbs2-services',
    difficulty: 'mid',
  },
  {
    id: 'cbs2-ssh',
    project: 'CbS2',
    labKind: 'cisco',
    chapterId: 14,
    title: 'CbS2.3 — SSH, RSA и VTY',
    subtitle: 'Безопасный доступ вместо Telnet: domain-name, RSA 1024, transport input ssh',
    handbookTopic: 'cbs2-services',
    difficulty: 'mid',
  },
  // CbS3 (Продвинутый сетевой детектив)
  {
    id: 'cisco-ch8',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 8,
    title: 'CbS3.1 — Защищенный VLAN и Trunk',
    subtitle: 'Cisco 3745: format flash:, dot1q, native vlan 999, nonegotiate',
    handbookTopic: 'advanced-vlan',
    difficulty: 'mid',
  },
  {
    id: 'cisco-ch9',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 9,
    title: 'CbS3.2 — EtherChannel (Port-Channel 1)',
    subtitle: 'Агрегирование fa1/14–15 через interface range и Po1 trunk',
    handbookTopic: 'advanced-etherchannel',
    difficulty: 'mid',
  },
  {
    id: 'cisco-ch10',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 10,
    title: 'CbS3.3 — OSPF /30 + Loopback + MD5',
    subtitle: 'Защита маршрутизации от подделки LSA ключами MD5',
    handbookTopic: 'advanced-ospf',
    difficulty: 'hard',
  },
  {
    id: 'cisco-ch11',
    project: 'CbS3',
    labKind: 'cisco',
    chapterId: 11,
    title: 'CbS3.4 — Бессмертный шлюз (HSRP)',
    subtitle: 'Active/Standby VIP 192.168.100.254, priority 110 и preempt',
    handbookTopic: 'advanced-hsrp',
    difficulty: 'hard',
  },
  // CbS4 (Стальная кошка)
  {
    id: 'cbs4-smb',
    project: 'CbS4',
    labKind: 'packet_lab',
    subLabId: 'smb',
    title: 'CbS4.1 — Wireshark: SMB 3.1.1 & Endianness',
    subtitle: 'Разбор hex-дампа NTLMSSP, Big/Little-Endian, Session ID и MAC',
    handbookTopic: 'cbs4-forensics',
    difficulty: 'mid',
  },
  {
    id: 'cbs4-revshell',
    project: 'CbS4',
    labKind: 'packet_lab',
    subLabId: 'revshell',
    title: 'CbS4.2 — Поиск Reverse Shell в pcapng',
    subtitle: 'Расследование TCP-потока и извлечение команд атакующего',
    handbookTopic: 'cbs4-forensics',
    difficulty: 'mid',
  },
  {
    id: 'cbs4-scapy',
    project: 'CbS4',
    labKind: 'packet_lab',
    subLabId: 'scapy',
    title: 'CbS4.3 — Конструктор пакетов Scapy',
    subtitle: 'Сборка L3/L4 пакета IP/TCP/Raw для 127.0.0.1:12345',
    handbookTopic: 'cbs4-forensics',
    difficulty: 'base',
  },

  // === ТРЕК 2: LINUX И ЗАЩИТА ОС (CbS5) ===
  {
    id: 'cbs5-recon-dac',
    project: 'CbS5',
    labKind: 'linux_lab',
    subLabId: 'recon-dac',
    title: 'CbS5.1–2 — Bash Recon, DAC (chmod) и sudoers',
    subtitle: 'Симулятор Linux: сбор инфо, 750 vs 770 vs 777, setgid, sudoers.d',
    handbookTopic: 'cbs5-linux',
    difficulty: 'mid',
  },
  {
    id: 'cbs5-monitoring',
    project: 'CbS5',
    labKind: 'linux_lab',
    subLabId: 'monitoring',
    title: 'CbS5.3 — Мониторинг: logwatch + cron + Postfix',
    subtitle: 'Отладка cron.txt и Postfix main.cf (SASL/TLS-релей, без заглушек)',
    handbookTopic: 'cbs5-linux',
    difficulty: 'mid',
  },
  {
    id: 'cbs5-hardening',
    project: 'CbS5',
    labKind: 'linux_lab',
    subLabId: 'hardening',
    title: 'CbS5.4 — Hardening SSH + iptables / ip6tables',
    subtitle: 'Include order (first-match-wins), ключи Ed25519 и тест-пакеты firewall',
    handbookTopic: 'cbs5-linux',
    difficulty: 'hard',
  },

  // === ТРЕК 3: КРИПТОГРАФИЯ (CbS7 - CbS8) ===
  {
    id: 'cbs7-encoding',
    project: 'CbS7',
    labKind: 'crypto_lab',
    subLabId: 'encoding',
    title: 'CbS7.1 — Конвейер кодировок (ASCII / UTF-8 / Base64)',
    subtitle: 'Мини-CyberChef: декодирование байтов и проверка граничных ошибок',
    handbookTopic: 'cbs7-crypto-intro',
    difficulty: 'base',
  },
  {
    id: 'cbs7-xor',
    project: 'CbS7',
    labKind: 'crypto_lab',
    subLabId: 'xor',
    title: 'CbS7.2 & 4 — XOR, отлов ошибок ИИ и инволюция',
    subtitle: 'Побитовый XOR, Many-Time Pad и рекурсивный шифр Task_4/crypto.py',
    handbookTopic: 'cbs7-crypto-intro',
    difficulty: 'mid',
  },
  {
    id: 'cbs7-hash',
    project: 'CbS7',
    labKind: 'crypto_lab',
    subLabId: 'hash',
    title: 'CbS7.3 — SHA-512, соль, лавинный эффект и словарь',
    subtitle: 'Анализ хешей в браузере и перебор без заглушек',
    handbookTopic: 'cbs7-crypto-intro',
    difficulty: 'base',
  },
  {
    id: 'cbs8-des-ecb',
    project: 'CbS8',
    labKind: 'crypto_lab',
    subLabId: 'des-ecb',
    title: 'CbS8.1 — DES-ECB Codebook атака',
    subtitle: 'Детерминированность блоков 8 байт и взлом подстановкой словаря',
    handbookTopic: 'cbs8-symmetric',
    difficulty: 'mid',
  },
  {
    id: 'cbs8-rc4',
    project: 'CbS8',
    labKind: 'crypto_lab',
    subLabId: 'rc4',
    title: 'CbS8.2 — Потоковый шифр RC4 (Поиск багов KSA/PRGA)',
    subtitle: 'Почему % 255 и S[i]+S[i] ломают шифр и как расшифровать флаг',
    handbookTopic: 'cbs8-symmetric',
    difficulty: 'hard',
  },
  {
    id: 'cbs8-modes',
    project: 'CbS8',
    labKind: 'crypto_lab',
    subLabId: 'modes',
    title: 'CbS8.4 — Режимы ECB / CBC / CFB / OFB / CTR',
    subtitle: 'Симулятор bit-flipping и определение режима по исходному коду',
    handbookTopic: 'cbs8-symmetric',
    difficulty: 'mid',
  },
  {
    id: 'cbs8-aes-chacha',
    project: 'CbS8',
    labKind: 'crypto_lab',
    subLabId: 'aes-chacha',
    title: 'CbS8.3 & 5 — AES-CBC (слабый ключ) и ChaCha20 (PRNG)',
    subtitle: 'Восстановление блока 2 без IV (ECB) и перебор timestamp-seed для nonce',
    handbookTopic: 'cbs8-symmetric',
    difficulty: 'hard',
  },
];

export const COURSE_TRACKS: CourseTrack[] = [
  {
    id: 'track-net-base',
    title: '1. Сети: База + CbS1 и CbS2',
    subtitle: 'IPv4/VLSM, ARP/Multicast, базовая коммутация, статические маршруты, NTP/DNS/DHCP, SSH',
    badge: 'CbS1–CbS2',
    missions: MISSIONS.filter(
      (m) => m.project === 'CbS1' || m.project === 'CbS2' || (m.chapterId !== undefined && m.chapterId <= 7)
    ),
  },
  {
    id: 'track-net-adv',
    title: '2. Сети: CbS3 и CbS4 (Детектив и Трафик)',
    subtitle: 'VLAN Hopping, EtherChannel, OSPF+MD5, HSRP, Wireshark SMB/NTLMSSP, Reverse Shell, Scapy',
    badge: 'CbS3–CbS4',
    missions: MISSIONS.filter(
      (m) =>
        (m.project === 'CbS3' && m.chapterId !== undefined && m.chapterId >= 8) || m.project === 'CbS4'
    ),
  },
  {
    id: 'track-linux',
    title: '3. Linux и Защита сервера',
    subtitle: 'Bash-аудит, права DAC/sudoers, мониторинг logwatch/Postfix/cron, SSH и iptables',
    badge: 'CbS5',
    missions: MISSIONS.filter((m) => m.project === 'CbS5'),
  },
  {
    id: 'track-crypto',
    title: '4. Криптография: База и Симметрика',
    subtitle: 'Кодировки, XOR-инволюции, SHA-512/соль, DES-ECB, RC4, режимы AES и ChaCha20 PRNG',
    badge: 'CbS7–CbS8',
    missions: MISSIONS.filter((m) => m.project === 'CbS7' || m.project === 'CbS8'),
  },
];

export const ROADMAP_18_PROJECTS: RoadmapProject[] = [
  { code: 'CbS1', title: 'Основы сетей. Ч.1 (IPv4, VLSM, Multicast, ARP)', status: 'done', note: '3 лабы в тренажере' },
  { code: 'CbS2', title: 'Основы сетей. Ч.2 (Static, NTP, DNS, DHCP, SSH)', status: 'done', note: '4 миссии в Cisco CLI' },
  { code: 'CbS3', title: 'Основы сетей. Ч.3 (VLAN, EtherChannel, OSPF MD5, HSRP)', status: 'done', note: '4 миссии + база CCNA' },
  { code: 'CbS4', title: 'Основы сетей. Ч.4 (Wireshark, Endian, Reverse Shell, Scapy)', status: 'done', note: '3 форензик-лабы' },
  { code: 'CbS5', title: 'Защита сервера Linux (DAC, sudoers, Postfix, SSH, iptables)', status: 'done', note: '3 Linux-лабы' },
  { code: 'CbS6', title: 'Проект 6 (ожидается загрузка репозитория)', status: 'pending', note: 'Слот готов к добавлению' },
  { code: 'CbS7', title: 'Введение в криптографию (Кодировки, XOR, Хеши, Инволюции)', status: 'done', note: '3 крипто-лабы' },
  { code: 'CbS8', title: 'Симметричная криптография (DES, RC4, AES, Режимы, ChaCha20)', status: 'done', note: '4 крипто-лабы' },
  ...Array.from({ length: 10 }, (_, idx) => ({
    code: `CbS${9 + idx}`,
    title: `Предстоящий модуль #${9 + idx} (Асимметрия / PKI / Web / Pentest / SOC)`,
    status: 'pending' as const,
    note: 'Зарезервировано в плане 18 проектов',
  })),
];

export function getMissionById(id: string): MissionMeta | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export function getMissionByChapter(chapterId: number): MissionMeta | undefined {
  return MISSIONS.find((m) => m.labKind === 'cisco' && m.chapterId === chapterId);
}
