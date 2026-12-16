import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Search, ShieldAlert, Code2, CheckCircle2, AlertCircle, Eye } from 'lucide-react';
import { soundManager } from '../../utils/audio';

const SUB_TABS = [
  { id: 'cbs4-smb', label: '1. SMB 3.1.1 & Endianness' },
  { id: 'cbs4-revshell', label: '2. Поиск Reverse Shell' },
  { id: 'cbs4-scapy', label: '3. Конструктор Scapy' },
];

const SMB_PACKETS = [
  {
    no: 1,
    time: '0.0000',
    src: '192.168.100.168',
    dst: '10.160.67.244',
    proto: 'SMB2',
    info: 'Negotiate Protocol Request',
    layers: [
      'Ethernet II, Src: 52:55:00:d1:44:45, Dst: 52:54:00:07:03:2d',
      'IPv4, Src: 192.168.100.168, Dst: 10.160.67.244 (Big-Endian)',
      'TCP, Src Port: 51422, Dst Port: 445 (0x01bd Big-Endian)',
      'SMB2 Negotiate Request — Dialects: 0x0202, 0x0210, 0x0300, 0x0311',
    ],
    hexHighlight: '02 02 10 02 00 03 11 03  (Little-Endian диалекты)',
  },
  {
    no: 2,
    time: '0.0014',
    src: '10.160.67.244',
    dst: '192.168.100.168',
    proto: 'SMB2',
    info: 'Negotiate Protocol Response (Dialect 0x0311)',
    layers: [
      'Ethernet II, Src: 52:54:00:07:03:2d, Dst: 52:55:00:d1:44:45',
      'SMB2 Header (64 bytes, Little-Endian)',
      'Selected DialectRevision: 0x0311 (SMB 3.1.1) — в дампе байты: 11 03',
    ],
    hexHighlight: 'fe 53 4d 42 40 00 00 00 ... 11 03 00 00',
  },
  {
    no: 4,
    time: '0.0041',
    src: '192.168.100.168',
    dst: '10.160.67.244',
    proto: 'SMB2',
    info: 'Session Setup Request, NTLMSSP_AUTH, User: \\administrator',
    layers: [
      'SMB2 Header: SessionId = 0x0000281CAC000069 (Little-Endian: 69 00 00 ac 1c 28 00 00)',
      'NTLMSSP AUTHENTICATE: UserName = administrator',
    ],
    hexHighlight: '69 00 00 ac 1c 28 00 00  | SessionId LE -> 0x0000281CAC000069',
  },
];

const TRAFFIC_PACKETS = [
  { no: 1, src: '192.168.1.10', dst: '8.8.8.8', proto: 'DNS', port: 53, info: 'Standard query A update.steelcat.local' },
  { no: 2, src: '192.168.1.101', dst: '192.168.1.100', proto: 'TCP', port: 4444, info: '[SYN] Seq=0 -> Подозрительный исходящий порт 4444' },
  { no: 3, src: '192.168.1.100', dst: '192.168.1.101', proto: 'TCP', port: 4444, info: '[SYN, ACK] Seq=0 Ack=1' },
  { no: 4, src: '192.168.1.100', dst: '192.168.1.101', proto: 'TCP', port: 4444, info: '[PSH, ACK] Payload: id; uname -a; whoami' },
  { no: 5, src: '192.168.1.101', dst: '192.168.1.100', proto: 'TCP', port: 4444, info: '[PSH, ACK] Payload: uid=1000(alexey) ...' },
  { no: 6, src: '192.168.1.100', dst: '192.168.1.101', proto: 'TCP', port: 4444, info: '[PSH, ACK] Payload: ls -la /etc; cat /etc/passwd' },
];

export default function PacketForensicsLab() {
  const { activeMissionId, selectMission, markMissionComplete, completedMissions } = useGameStore();
  const currentTab = SUB_TABS.some((t) => t.id === activeMissionId) ? activeMissionId : 'cbs4-smb';

  // --- SMB state ---
  const [selectedSmbIdx, setSelectedSmbIdx] = useState(1);
  const [smbDialect, setSmbDialect] = useState('');
  const [smbSession, setSmbSession] = useState('');
  const [smbUser, setSmbUser] = useState('');
  const [smbFeedback, setSmbFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // --- RevShell state ---
  const [filterProto, setFilterProto] = useState<'ALL' | 'TCP' | 'DNS'>('ALL');
  const [showStream, setShowStream] = useState(false);
  const [victimIp, setVictimIp] = useState('');
  const [attackerIp, setAttackerIp] = useState('');
  const [missingFix, setMissingFix] = useState('uname -a');
  const [revFeedback, setRevFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // --- Scapy state ---
  const [dstIp, setDstIp] = useState('127.0.0.1');
  const [dstPort, setDstPort] = useState('12345');
  const [payloadText, setPayloadText] = useState("Dear Steel Cat! This is no attack, it's my humster Pinkie you should track");
  const [scapyMode, setScapyMode] = useState<'send' | 'sendp'>('send');
  const [scapyFeedback, setScapyFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const checkSmb = () => {
    const dOk = smbDialect.toLowerCase().includes('3.1.1') || smbDialect.toLowerCase().includes('0x0311');
    const sOk = smbSession.toLowerCase().replace(/^0x/, '') === '0000281cac000069' || smbSession.toLowerCase().includes('281cac000069');
    const uOk = smbUser.trim().toLowerCase() === 'administrator';
    if (dOk && sOk && uOk) {
      soundManager.playSuccessChime();
      markMissionComplete('cbs4-smb');
      setSmbFeedback({
        ok: true,
        msg: 'Точно! Диалект 0x0311 (SMB 3.1.1, байты 11 03 в Little-Endian), Session ID 0x0000281CAC000069, учетка administrator.',
      });
    } else {
      soundManager.playErrorBeep();
      setSmbFeedback({
        ok: false,
        msg: 'Проверьте значения в пакетах #2 и #4: обратите внимание на обратный порядок байт (Little-Endian) в полях SMB2!',
      });
    }
  };

  const checkRevShell = () => {
    if (victimIp.trim() === '192.168.1.101' && attackerIp.trim() === '192.168.1.100' && missingFix === 'uname -a') {
      soundManager.playSuccessChime();
      markMissionComplete('cbs4-revshell');
      setRevFeedback({
        ok: true,
        msg: 'Верно! Жертва (192.168.1.101) инициировала TCP-подключение на атакующего (192.168.1.100:4444). Команда — uname -a.',
      });
    } else {
      soundManager.playErrorBeep();
      setRevFeedback({
        ok: false,
        msg: 'Посмотрите на пакет #2 [SYN]: кто инициирует TCP-подключение — тот жертва, а куда идет SYN — атакующий.',
      });
    }
  };

  const checkScapy = () => {
    const exactPayload = "Dear Steel Cat! This is no attack, it's my humster Pinkie you should track";
    if (dstIp.trim() === '127.0.0.1' && dstPort.trim() === '12345' && payloadText === exactPayload && scapyMode === 'send') {
      soundManager.playSuccessChime();
      markMissionComplete('cbs4-scapy');
      setScapyFeedback({
        ok: true,
        msg: 'Пакет отправлен! send() работает на L3 (IP), корректно собирая IP(dst="127.0.0.1")/TCP(dport=12345)/Raw(...).',
      });
    } else {
      soundManager.playErrorBeep();
      setScapyFeedback({
        ok: false,
        msg: 'Проверьте IP (127.0.0.1), порт (12345), точный текст сообщения Пинки и функцию L3-отправки send().',
      });
    }
  };

  const filteredPackets = TRAFFIC_PACKETS.filter((p) => filterProto === 'ALL' || p.proto === filterProto);

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-50 dark:bg-[#020617] p-6 custom-scrollbar">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {SUB_TABS.map((tab) => {
              const done = completedMissions.includes(tab.id);
              const active = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => selectMission(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{tab.label}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>
          <span className="text-[11px] font-mono text-slate-500 px-2">Модуль CbS4 — Анализ трафика и Scapy</span>
        </div>

        {/* === TAB 1: SMB & ENDIANNESS === */}
        {currentTab === 'cbs4-smb' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Search className="w-5 h-5 text-indigo-500" />
                Инспектор дампа task1.pcap (Wireshark Simulator)
              </h2>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-500">
                    <tr>
                      <th className="p-2">No.</th>
                      <th className="p-2">Source</th>
                      <th className="p-2">Destination</th>
                      <th className="p-2">Proto</th>
                      <th className="p-2">Info</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SMB_PACKETS.map((p, idx) => (
                      <tr
                        key={p.no}
                        onClick={() => setSelectedSmbIdx(idx)}
                        className={`cursor-pointer border-t border-slate-200 dark:border-slate-800 ${
                          selectedSmbIdx === idx ? 'bg-indigo-50 dark:bg-indigo-950/60' : 'hover:bg-slate-50 dark:hover:bg-slate-900/50'
                        }`}
                      >
                        <td className="p-2">{p.no}</td>
                        <td className="p-2">{p.src}</td>
                        <td className="p-2">{p.dst}</td>
                        <td className="p-2 font-bold text-indigo-500">{p.proto}</td>
                        <td className="p-2">{p.info}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs font-mono">
                <div className="text-[10px] uppercase font-bold text-slate-400">Декодер уровней OSI (Пакет #{SMB_PACKETS[selectedSmbIdx].no})</div>
                {SMB_PACKETS[selectedSmbIdx].layers.map((l) => (
                  <div key={l} className="text-slate-700 dark:text-slate-300">
                    ▸ {l}
                  </div>
                ))}
                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-amber-600 dark:text-amber-400 font-bold">
                  HEX-срез: {SMB_PACKETS[selectedSmbIdx].hexHighlight}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm text-xs">
              <h3 className="font-bold text-sm">Отчет криминалиста (CbS4 Task 1)</h3>
              <div>
                <label className="block font-semibold mb-1">Версия SMB-диалекта (hex или имя)</label>
                <input
                  value={smbDialect}
                  onChange={(e) => setSmbDialect(e.target.value)}
                  placeholder="Напр. 0x0311 (SMB 3.1.1)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Session ID (Big-Endian запись)</label>
                <input
                  value={smbSession}
                  onChange={(e) => setSmbSession(e.target.value)}
                  placeholder="0x0000281CAC000069"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Учетная запись NTLMSSP</label>
                <input
                  value={smbUser}
                  onChange={(e) => setSmbUser(e.target.value)}
                  placeholder="username"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <button onClick={checkSmb} className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
                Проверить отчет
              </button>
              {smbFeedback && (
                <div
                  className={`p-3 rounded-xl border flex items-start gap-2 ${
                    smbFeedback.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {smbFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{smbFeedback.msg}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* === TAB 2: REVERSE SHELL === */}
        {currentTab === 'cbs4-revshell' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-500" />
                  Дамп some_troubled_traffic.pcapng
                </h2>
                <div className="flex gap-1.5 text-xs">
                  {(['ALL', 'TCP', 'DNS'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilterProto(f)}
                      className={`px-2.5 py-1 rounded-lg font-mono font-bold ${
                        filterProto === f ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                  <button
                    onClick={() => setShowStream(!showStream)}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30 font-semibold flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Follow TCP Stream
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-500">
                    <tr>
                      <th className="p-2">No.</th>
                      <th className="p-2">Source</th>
                      <th className="p-2">Destination</th>
                      <th className="p-2">Proto</th>
                      <th className="p-2">Info</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPackets.map((p) => (
                      <tr key={p.no} className="border-t border-slate-200 dark:border-slate-800">
                        <td className="p-2">{p.no}</td>
                        <td className="p-2">{p.src}</td>
                        <td className="p-2">{p.dst}</td>
                        <td className="p-2 font-bold">{p.proto}</td>
                        <td className="p-2">{p.info}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {showStream && (
                <div className="p-4 rounded-xl bg-slate-950 text-emerald-400 font-mono text-xs border border-slate-800 space-y-1">
                  <div className="text-slate-400 text-[10px] uppercase">TCP Stream (192.168.1.101 ↔ 192.168.1.100:4444)</div>
                  <div>$ id</div>
                  <div className="text-slate-300">uid=1000(alexey) gid=1000(alexey)</div>
                  <div>$ uname -a</div>
                  <div className="text-slate-300">Linux steel-cat 6.1.0-kali9-amd64 #1 SMP x86_64 GNU/Linux</div>
                  <div>$ whoami</div>
                  <div className="text-slate-300">alexey</div>
                  <div>$ ls -la /etc</div>
                  <div>$ cat /etc/passwd</div>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm text-xs">
              <h3 className="font-bold text-sm">Ответы SOC-аналитика (CbS4 Task 2)</h3>
              <div>
                <label className="block font-semibold mb-1">IP жертвы (откуда инициирован SYN)</label>
                <input
                  value={victimIp}
                  onChange={(e) => setVictimIp(e.target.value)}
                  placeholder="192.168.x.x"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">IP атакующего (куда проброшен shell)</label>
                <input
                  value={attackerIp}
                  onChange={(e) => setAttackerIp(e.target.value)}
                  placeholder="192.168.x.x"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Исправить опечатку из answers.txt (вместо name -a):</label>
                <select
                  value={missingFix}
                  onChange={(e) => setMissingFix(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                >
                  <option value="name -a">name -a</option>
                  <option value="uname -a">uname -a</option>
                  <option value="hostname -i">hostname -i</option>
                </select>
              </div>
              <button onClick={checkRevShell} className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
                Подтвердить инцидент
              </button>
              {revFeedback && (
                <div
                  className={`p-3 rounded-xl border flex items-start gap-2 ${
                    revFeedback.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {revFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{revFeedback.msg}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* === TAB 3: SCAPY BUILDER === */}
        {currentTab === 'cbs4-scapy' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm text-xs">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Code2 className="w-5 h-5 text-indigo-500" />
                Конструктор Scapy-пакета (CbS4 Task 3)
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">IP(dst=...)</label>
                  <input
                    value={dstIp}
                    onChange={(e) => setDstIp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">TCP(dport=...)</label>
                  <input
                    value={dstPort}
                    onChange={(e) => setDstPort(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Raw(load=...)</label>
                <textarea
                  rows={2}
                  value={payloadText}
                  onChange={(e) => setPayloadText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Функция отправки в Scapy (L3 vs L2)</label>
                <select
                  value={scapyMode}
                  onChange={(e) => setScapyMode(e.target.value as 'send' | 'sendp')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                >
                  <option value="send">send(packet) — Уровень L3 (IP-маршрутизация ОС)</option>
                  <option value="sendp">sendp(packet) — Уровень L2 (нужен заголовок Ether())</option>
                </select>
              </div>
              <button onClick={checkScapy} className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
                Собрать и отправить пакет
              </button>
              {scapyFeedback && (
                <div
                  className={`p-3 rounded-xl border flex items-start gap-2 ${
                    scapyFeedback.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {scapyFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{scapyFeedback.msg}</span>
                </div>
              )}
            </div>

            <div className="bg-slate-950 text-slate-200 border border-slate-800 rounded-2xl p-5 font-mono text-xs space-y-4">
              <div className="text-[10px] uppercase tracking-wider text-indigo-400 font-bold">Генерируемый Python-код (main.py)</div>
              <pre className="text-emerald-400 whitespace-pre-wrap leading-relaxed">
{`from scapy.all import IP, TCP, Raw, ${scapyMode}

packet = (
    IP(dst="${dstIp}")
    / TCP(dport=${dstPort || 0})
    / Raw(load=${JSON.stringify(payloadText)})
)

${scapyMode}(packet)`}
              </pre>
              <div className="border-t border-slate-800 pt-3 text-[11px] text-slate-400 space-y-1">
                <div>• Размер Payload: {payloadText.length} байт</div>
                <div>• Заголовок IPv4: 20 байт (Protocol=6 TCP)</div>
                <div>• Заголовок TCP: 20 байт (Flags=SYN по умолчанию в Scapy!)</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
