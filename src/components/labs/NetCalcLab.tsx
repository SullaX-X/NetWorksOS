import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Binary, Network, Shuffle, CheckCircle2, AlertCircle, Radio } from 'lucide-react';
import { soundManager } from '../../utils/audio';

const SUB_TABS = [
  { id: 'cbs1-binary', label: '1. Бинарный IPv4' },
  { id: 'cbs1-vlsm', label: '2. Подсети VLSM' },
  { id: 'cbs1-mcast-arp', label: '3. Multicast MAC & ARP' },
];

const toBin8 = (n: number) => n.toString(2).padStart(8, '0');
const ipToBinary = (ip: string) => ip.split('.').map((o) => toBin8(Number(o))).join('.');
const ipToMulticastMac = (ip: string) => {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4) return 'invalid';
  const b2 = (parts[1] & 0x7f).toString(16).padStart(2, '0');
  const b3 = parts[2].toString(16).padStart(2, '0');
  const b4 = parts[3].toString(16).padStart(2, '0');
  return `01:00:5e:${b2}:${b3}:${b4}`;
};

export default function NetCalcLab() {
  const { activeMissionId, selectMission, markMissionComplete, completedMissions } = useGameStore();
  const currentTab = SUB_TABS.some((t) => t.id === activeMissionId) ? activeMissionId : 'cbs1-binary';

  // --- Binary IPv4 state ---
  const [targetIp, setTargetIp] = useState('178.101.89.7');
  const [binInput1, setBinInput1] = useState('');
  const [binInput2, setBinInput2] = useState('');
  const [interactiveOctet, setInteractiveOctet] = useState(178);
  const [binFeedback, setBinFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // --- VLSM state ---
  const [vlsmMode, setVlsmMode] = useState<'cbs1' | 'random'>('cbs1');
  const [segHosts, setSegHosts] = useState<[number, number, number]>([3, 16, 32]);
  const [maskAns, setMaskAns] = useState<[string, string, string]>(['', '', '']);
  const [vlsmFeedback, setVlsmFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // --- Multicast & ARP state ---
  const [mcastIp, setMcastIp] = useState('224.1.1.1');
  const [mcastMacAns, setMcastMacAns] = useState('');
  const [arpReqMac, setArpReqMac] = useState('');
  const [arpStormAns, setArpStormAns] = useState('l2-loop');
  const [mcastFeedback, setMcastFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const toggleBit = (bitIndex: number) => {
    const bitVal = 1 << (7 - bitIndex);
    setInteractiveOctet((prev) => prev ^ bitVal);
  };

  const generateRandomIp = () => {
    const octets = Array.from({ length: 4 }, () => Math.floor(Math.random() * 254) + 1);
    setTargetIp(octets.join('.'));
    setBinInput1('');
    setBinFeedback(null);
  };

  const checkBinaryMission = () => {
    const expected1 = ipToBinary(targetIp);
    const clean1 = binInput1.trim().replace(/\s+/g, '');
    if (targetIp === '178.101.89.7') {
      const expected2 = ipToBinary('201.57.153.161');
      const clean2 = binInput2.trim().replace(/\s+/g, '');
      if (clean1 === expected1 && clean2 === expected2) {
        soundManager.playSuccessChime();
        markMissionComplete('cbs1-binary');
        setBinFeedback({ ok: true, msg: 'Верно! Оба адреса CbS1 переведены точно, ведущие нули в октетах (00000111) на месте.' });
      } else {
        soundManager.playErrorBeep();
        setBinFeedback({ ok: false, msg: `Проверьте разряды (каждый октет = ровно 8 бит через точку). Подсказка для 178.101.89.7: ${expected1}` });
      }
    } else {
      if (clean1 === expected1) {
        soundManager.playSuccessChime();
        markMissionComplete('cbs1-binary');
        setBinFeedback({ ok: true, msg: `Отлично! ${targetIp} = ${expected1}` });
      } else {
        soundManager.playErrorBeep();
        setBinFeedback({ ok: false, msg: `Несовпадение. Ожидалось: ${expected1}` });
      }
    }
  };

  const calcMinPrefix = (hosts: number) => {
    let n = 2;
    while ((1 << n) - 2 < hosts) n++;
    return 32 - n;
  };

  const generateRandomVlsm = () => {
    setVlsmMode('random');
    setSegHosts([
      Math.floor(Math.random() * 10) + 2,
      Math.floor(Math.random() * 40) + 15,
      Math.floor(Math.random() * 100) + 50,
    ]);
    setMaskAns(['', '', '']);
    setVlsmFeedback(null);
  };

  const checkVlsm = () => {
    const expected = segHosts.map((h) => `/${calcMinPrefix(h)}`);
    const userNorm = maskAns.map((m) => {
      const s = m.trim();
      return s.startsWith('/') ? s : `/${s}`;
    });
    const allOk = expected.every((exp, idx) => userNorm[idx] === exp);
    if (allOk) {
      soundManager.playSuccessChime();
      markMissionComplete('cbs1-vlsm');
      setVlsmFeedback({
        ok: true,
        msg: `Супер! Оптимальные маски: ${expected.join(', ')}. Помните: 2^n - 2 (сеть и broadcast вычитаются).`,
      });
    } else {
      soundManager.playErrorBeep();
      setVlsmFeedback({
        ok: false,
        msg: `Есть ошибка. Для ${segHosts[0]} хостов нужно ${expected[0]}, для ${segHosts[1]} → ${expected[1]}, для ${segHosts[2]} → ${expected[2]}.`,
      });
    }
  };

  const checkMcastArp = () => {
    const expectedMac = ipToMulticastMac(mcastIp);
    const normMcast = mcastMacAns.trim().toLowerCase();
    const normArp = arpReqMac.trim().toLowerCase();
    if (normMcast === expectedMac && normArp === 'ff:ff:ff:ff:ff:ff' && arpStormAns === 'l2-loop') {
      soundManager.playSuccessChime();
      markMissionComplete('cbs1-mcast-arp');
      setMcastFeedback({
        ok: true,
        msg: `Верно! ${mcastIp} → ${expectedMac} (23 младших бита), ARP Request → FF:FF:FF:FF:FF:FF, петля без STP вызывает Broadcast Storm.`,
      });
    } else {
      soundManager.playErrorBeep();
      setMcastFeedback({
        ok: false,
        msg: `Проверьте ответы: для ${mcastIp} ожидается ${expectedMac}, ARP Request шлется на FF:FF:FF:FF:FF:FF, а Broadcast Storm возникает из-за L2-петли без STP.`,
      });
    }
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-50 dark:bg-[#020617] p-6 custom-scrollbar">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Sub-navigation */}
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
          <span className="text-[11px] font-mono text-slate-500 px-2">Модуль CbS1 — Основы сетей Ч.1</span>
        </div>

        {/* === TAB 1: BINARY === */}
        {currentTab === 'cbs1-binary' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Binary className="w-5 h-5 text-indigo-500" />
                  Интерактивный конструктор октета (8 бит)
                </h2>
                <span className="font-mono text-lg font-black text-indigo-600 dark:text-indigo-400">{interactiveOctet}</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Кликайте по битам, чтобы увидеть, как складывается десятичное значение октета:
              </p>
              <div className="grid grid-cols-8 gap-2">
                {[128, 64, 32, 16, 8, 4, 2, 1].map((weight, idx) => {
                  const isOn = Boolean((interactiveOctet >> (7 - idx)) & 1);
                  return (
                    <button
                      key={weight}
                      onClick={() => toggleBit(idx)}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        isOn
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                          : 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      <div className="text-[10px] opacity-75">{weight}</div>
                      <div className="text-base font-mono font-bold">{isOn ? '1' : '0'}</div>
                    </button>
                  );
                })}
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900/70 font-mono text-xs flex justify-between">
                <span>Двоичный вид: {toBin8(interactiveOctet)}</span>
                <span>Hex: 0x{interactiveOctet.toString(16).padStart(2, '0').toUpperCase()}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Практика CbS1: IPv4 → Binary</h2>
                <button
                  onClick={generateRandomIp}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-xs font-semibold flex items-center gap-1.5 border border-slate-300 dark:border-slate-700"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Случайный IP
                </button>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1 font-mono">Адрес 1: {targetIp}</label>
                  <input
                    value={binInput1}
                    onChange={(e) => setBinInput1(e.target.value)}
                    placeholder="xxxxxxxx.xxxxxxxx.xxxxxxxx.xxxxxxxx"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
                  />
                </div>
                {targetIp === '178.101.89.7' && (
                  <div>
                    <label className="block font-semibold mb-1 font-mono">Адрес 2 (из ТЗ CbS1): 201.57.153.161</label>
                    <input
                      value={binInput2}
                      onChange={(e) => setBinInput2(e.target.value)}
                      placeholder="xxxxxxxx.xxxxxxxx.xxxxxxxx.xxxxxxxx"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
                    />
                  </div>
                )}
                <button
                  onClick={checkBinaryMission}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-colors"
                >
                  Проверить двоичную запись
                </button>
                {binFeedback && (
                  <div
                    className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                      binFeedback.ok
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {binFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                    <span>{binFeedback.msg}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* === TAB 2: VLSM === */}
        {currentTab === 'cbs1-vlsm' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Network className="w-5 h-5 text-indigo-500" />
                  Расчет масок подсетей (CIDR / VLSM)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Формула: <code className="font-mono text-indigo-500">2^n - 2 &gt;= требуемые хосты</code>, где длина маски = <code>32 - n</code>.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setVlsmMode('cbs1');
                    setSegHosts([3, 16, 32]);
                    setMaskAns(['', '', '']);
                    setVlsmFeedback(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    vlsmMode === 'cbs1' ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-400 text-indigo-600 dark:text-indigo-300' : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  Кейс CbS1 (3, 16, 32)
                </button>
                <button
                  onClick={generateRandomVlsm}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Сгенерировать новую задачу
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['Технологический сегмент', 'Серверный сегмент', 'Пользовательский сегмент'].map((label, idx) => (
                <div key={label} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200">{label}</div>
                  <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono">{segHosts[idx]} машин</div>
                  <input
                    value={maskAns[idx]}
                    onChange={(e) => {
                      const next: [string, string, string] = [...maskAns] as [string, string, string];
                      next[idx] = e.target.value;
                      setMaskAns(next);
                    }}
                    placeholder="Напр. /29"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
                  />
                </div>
              ))}
            </div>

            <button
              onClick={checkVlsm}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md"
            >
              Проверить расчет VLSM
            </button>

            {vlsmFeedback && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  vlsmFeedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                }`}
              >
                {vlsmFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{vlsmFeedback.msg}</span>
              </div>
            )}
          </div>
        )}

        {/* === TAB 3: MULTICAST & ARP === */}
        {currentTab === 'cbs1-mcast-arp' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Radio className="w-5 h-5 text-indigo-500" />
                Multicast IPv4 → L2 MAC и защита от L2-атак (ARP / Broadcast Storm)
              </h2>
              <button
                onClick={() => {
                  const a = 224 + Math.floor(Math.random() * 15);
                  const b = Math.floor(Math.random() * 255);
                  const c = Math.floor(Math.random() * 255);
                  const d = Math.floor(Math.random() * 254) + 1;
                  setMcastIp(`${a}.${b}.${c}.${d}`);
                  setMcastMacAns('');
                  setMcastFeedback(null);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 flex items-center gap-1.5"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Новый Multicast IP
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold">1. Multicast MAC для {mcastIp}</div>
                <p className="text-slate-500">Префикс <code>01:00:5e</code> + 23 младших бита IP (2-й октет &amp; 0x7f).</p>
                <input
                  value={mcastMacAns}
                  onChange={(e) => setMcastMacAns(e.target.value)}
                  placeholder="01:00:5e:xx:xx:xx"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold">2. Destination MAC в ARP Request</div>
                <p className="text-slate-500">На какой L2-адрес уходит первый ARP-запрос (Broadcast)?</p>
                <input
                  value={arpReqMac}
                  onChange={(e) => setArpReqMac(e.target.value)}
                  placeholder="XX:XX:XX:XX:XX:XX"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold">3. Долг понимания: Broadcast Storm</div>
                <p className="text-slate-500">Главная причина широковещательного шторма в L2-сети?</p>
                <select
                  value={arpStormAns}
                  onChange={(e) => setArpStormAns(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="l2-loop">Избыточная L2-петля между коммутаторами без STP</option>
                  <option value="dns-ttl">Слишком маленький TTL в DNS-записях</option>
                  <option value="rsa-key">Короткий RSA-ключ на VTY</option>
                </select>
              </div>
            </div>

            <button
              onClick={checkMcastArp}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md"
            >
              Проверить задание
            </button>

            {mcastFeedback && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  mcastFeedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                }`}
              >
                {mcastFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{mcastFeedback.msg}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
