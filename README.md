# CyberSec Odyssey

Интерактивный браузерный тренажер по сетям, администрированию Linux и прикладной криптографии. Работает полностью на клиенте (SPA), без бэкенда.

Демо: https://sullax-x.github.io/NetWorksOS/

## Модули

- **NET-1 (Адресация):** бинарный перевод IPv4, расчет подсетей VLSM (`2^n - 2`), маппинг Multicast MAC (`01:00:5e:...`), ARP и Broadcast Storm.
- **NET-2 / NET-3 (Симулятор Cisco IOS):** 14 сценариев — VLAN, Trunk (802.1Q, native VLAN, `nonegotiate`), STP, EtherChannel (`Port-Channel`), статическая маршрутизация, OSPF с MD5-аутентификацией, ACL, NAT/PAT, HSRP, NTP, DNS (`Loopback0`), DHCP (DORA) и настройка SSH (RSA + VTY).
- **NET-4 (Анализ трафика):** инспектор пакетов SMB 3.1.1 / NTLMSSP (Big/Little-Endian), поиск Reverse Shell в TCP-потоке и конструктор пакетов Scapy.
- **SYS-1 (Linux Hardening):** права DAC (`750`/`2750` vs `770`/`777`), `sudoers.d`, отладка `crontab` + Postfix, аудит `sshd_config` и правил `iptables` / `ip6tables`.
- **CRY-1 / CRY-2 (Криптография):** кодировки (ASCII / UTF-8 / Base64), побитовый XOR и инволюции, лавинный эффект SHA-512, DES-ECB codebook, отладчик RC4 (KSA/PRGA), режимы ECB/CBC/CFB/OFB/CTR (bit-flipping), уязвимости AES-CBC и ChaCha20.

## Стек

- React 19, TypeScript, Vite 6
- `@xyflow/react` (интерактивная топология), Zustand (состояние и прогресс в `localStorage`)
- Tailwind CSS v4, `lucide-react`, Web Audio API

## Локальный запуск

Требуется Node.js 20+.

```bash
npm install
npm run dev      # дев-сервер на http://localhost:3000
npm run lint     # проверка типов (tsc --noEmit)
npm run build    # сборка в dist/
```

## Структура проекта

```text
src/
├── engine/ciscoEngine.ts      # Парсер Cisco IOS, L2/L3-маршрутизация и проверка заданий
├── data/
│   ├── chapters.ts            # Топологии и задания для Cisco CLI (главы 1–14)
│   ├── curriculum.ts          # Каталог модулей и дорожная карта
│   └── handbook.ts            # Встроенный справочник
├── components/
│   ├── NetworkMap.tsx         # Карта топологии (ReactFlow)
│   ├── Terminal.tsx           # CLI-терминал (Tab, история, ?)
│   ├── DeviceInspector.tsx    # Инспектор портов, RIB, MAC-таблицы и Ping
│   ├── Header.tsx             # Навигация по трекам и справочник
│   └── labs/                  # Модули NET-1, NET-4, SYS-1, CRY-1/CRY-2
└── store/useGameStore.ts      # Zustand-хранилище и сохранение прогресса
```
