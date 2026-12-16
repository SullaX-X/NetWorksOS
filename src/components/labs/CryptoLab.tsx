import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Lock, Binary, Hash, Grid, Cpu, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { soundManager } from '../../utils/audio';

const SUB_TABS = [
  { id: 'cbs7-encoding', label: 'CbS7.1 Кодировки' },
  { id: 'cbs7-xor', label: 'CbS7.2&4 XOR/Инволюция' },
  { id: 'cbs7-hash', label: 'CbS7.3 SHA-512/Соль' },
  { id: 'cbs8-des-ecb', label: 'CbS8.1 DES-ECB' },
  { id: 'cbs8-rc4', label: 'CbS8.2 Баги RC4' },
  { id: 'cbs8-modes', label: 'CbS8.4 Режимы AES' },
  { id: 'cbs8-aes-chacha', label: 'CbS8.3&5 AES/ChaCha20' },
];

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

async function digestHex(algo: 'SHA-1' | 'SHA-256' | 'SHA-512', text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest(algo, data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function runRc4(keyStr: string, hexCipher: string, buggyKsaMod255: boolean, buggyPrgaSelfSum: boolean): string {
  const key = Array.from(keyStr).map((c) => c.charCodeAt(0));
  const S = Array.from({ length: 256 }, (_, i) => i);
  let j = 0;
  const mod = buggyKsaMod255 ? 255 : 256;
  for (let i = 0; i < 256; i++) {
    j = (j + S[i] + key[i % key.length]) % mod;
    [S[i], S[j]] = [S[j], S[i]];
  }
  let i = 0;
  j = 0;
  const outBytes: number[] = [];
  for (let idx = 0; idx < hexCipher.length; idx += 2) {
    i = (i + 1) % 256;
    j = (j + S[i]) % 256;
    [S[i], S[j]] = [S[j], S[i]];
    const k = buggyPrgaSelfSum ? S[(S[i] + S[i]) % 256] : S[(S[i] + S[j]) % 256];
    const ctByte = parseInt(hexCipher.slice(idx, idx + 2), 16);
    outBytes.push(ctByte ^ k);
  }
  return outBytes.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join('');
}

function task4Cascade(input: string): string {
  const key = 'qwertyuioplkjhgfdsazlfmhkb';
  const chars = Array.from(input);
  for (let n = 0; n < chars.length; n++) {
    for (let i = n; i < chars.length; i++) {
      chars[i] = String.fromCharCode(chars[i].charCodeAt(0) ^ key.charCodeAt(i - n));
    }
  }
  return chars.join('');
}

export default function CryptoLab() {
  const { activeMissionId, selectMission, markMissionComplete, completedMissions } = useGameStore();
  const currentTab = SUB_TABS.some((t) => t.id === activeMissionId) ? activeMissionId : 'cbs7-encoding';

  // --- CbS7.1 Encoding ---
  const [encInput, setEncInput] = useState('Ехал Грека через реку');
  const [ansAscii, setAnsAscii] = useState('');
  const [ansUtf8, setAnsUtf8] = useState('');
  const [ansB64, setAnsB64] = useState('');
  const [encFb, setEncFb] = useState<{ ok: boolean; msg: string } | null>(null);

  // --- CbS7.2 & 4 XOR ---
  const [aiXorFix, setAiXorFix] = useState('0000');
  const [cascadeInput, setCascadeInput] = useState('"4Rj\x12(\\_^(,{\x00c\r,OS]e$j\x18,Dl');
  const [xorFb, setXorFb] = useState<{ ok: boolean; msg: string } | null>(null);

  // --- CbS7.3 Hash ---
  const [hashText1, setHashText1] = useState('Pa$$w0rd');
  const [hashText2, setHashText2] = useState('Pa$$w0rd!');
  const [h1, setH1] = useState('');
  const [h2, setH2] = useState('');
  const [crackedPwd, setCrackedPwd] = useState('');
  const [hashFb, setHashFb] = useState<{ ok: boolean; msg: string } | null>(null);

  // --- CbS8.1 DES-ECB ---
  const [ecbBlocks] = useState(['0c318c942012106f', '9093d54a405ab56f', 'ecf16b372ddb6122']);
  const [ecbAns, setEcbAns] = useState('');
  const [ecbFb, setEcbFb] = useState<{ ok: boolean; msg: string } | null>(null);

  // --- CbS8.2 RC4 ---
  const [rc4Mod255, setRc4Mod255] = useState(false);
  const [rc4SelfSum, setRc4SelfSum] = useState(false);
  const [rc4Fb, setRc4Fb] = useState<{ ok: boolean; msg: string } | null>(null);
  const rc4Cipher = '3F7307755A4336416DA27ED3CE1DE715387285E84CE3130EC0CD8F748CAA';
  const rc4Decoded = runRc4('Za1EDolzhrRdPAehiGHu82HXkPa92zpd1Ofg', rc4Cipher, rc4Mod255, rc4SelfSum);

  // --- CbS8.4 Modes ---
  const [flippedBlock1, setFlippedBlock1] = useState(false);
  const [modeAns, setModeAns] = useState(['ECB', 'CBC', 'CFB', 'OFB', 'CTR']);
  const [modesFb, setModesFb] = useState<{ ok: boolean; msg: string } | null>(null);

  // --- CbS8.3 & 5 AES & ChaCha ---
  const [aesModeUsed, setAesModeUsed] = useState('');
  const [chachaBugLines, setChachaBugLines] = useState('');
  const [aesChaFb, setAesChaFb] = useState<{ ok: boolean; msg: string } | null>(null);

  const checkEncodings = () => {
    const ok1 = ansAscii.trim() === 'School-21';
    const ok2 = ansUtf8.trim() === 'съешь ещё этих мягких французских булок, да выпей чаю';
    const ok3 = ansB64.trim() === '0JXRhdCw0Lsg0JPRgNC10LrQsCDRh9C10YDQtdC3INGA0LXQutGD';
    if (ok1 && ok2 && ok3) {
      soundManager.playSuccessChime();
      markMissionComplete('cbs7-encoding');
      setEncFb({ ok: true, msg: 'Безупречно! И обратите внимание: в п.2 на конце нет лишней точки.' });
    } else {
      soundManager.playErrorBeep();
      setEncFb({ ok: false, msg: 'Проверьте все 3 поля (в п.2 без точки в конце: "...да выпей чаю").' });
    }
  };

  const checkXor = () => {
    const cascadeResult = task4Cascade(cascadeInput);
    if (aiXorFix.trim() === '1111' && cascadeResult === 'S21{w45_17_cryp70_0r_wh47}') {
      soundManager.playSuccessChime();
      markMissionComplete('cbs7-xor');
      setXorFb({
        ok: true,
        msg: 'Верно! Ошибка ИИ (1010 XOR 0101 = 1111) поймана, а инволюция Task_4/crypto.py вернула флаг S21{w45_17_cryp70_0r_wh47}.',
      });
    } else {
      soundManager.playErrorBeep();
      setXorFb({ ok: false, msg: 'Исправьте ответ 1010 XOR 0101 на 1111 и расшифруйте шифртекст Task_4.' });
    }
  };

  const runHashBench = async () => {
    const d1 = await digestHex('SHA-512', hashText1);
    const d2 = await digestHex('SHA-512', hashText2);
    setH1(d1);
    setH2(d2);
    const target =
      'e239f67756bba3af660e4226c340183a9ca4bdc40038c0cfdea2fbaa59605be32548df2535e5a9f9ceedb12d9666c6fb153ada99830ed5cd84eb0c2c4d00260a';
    const wordlist = ['123456', 'admin', 'password', 'qwerty', 'Pa$$w0rd', 'school21'];
    for (const w of wordlist) {
      if ((await digestHex('SHA-512', w)) === target) {
        setCrackedPwd(w);
        soundManager.playSuccessChime();
        markMissionComplete('cbs7-hash');
        setHashFb({ ok: true, msg: `Словарь нашел пароль: ${w} (SHA-512, 128 hex символов). Сравните два хеша выше — лавинный эффект изменил все биты!` });
        return;
      }
    }
  };

  const checkEcb = () => {
    if (ecbAns.trim() === 'S21{are_you_sure_about_this_algo?}') {
      soundManager.playSuccessChime();
      markMissionComplete('cbs8-des-ecb');
      setEcbFb({ ok: true, msg: 'Верно! Каждый символ превращался в 8 одинаковых байт (a_letter * 8), и в режиме ECB словарь символов однозначно восстановил флаг.' });
    } else {
      soundManager.playErrorBeep();
      setEcbFb({ ok: false, msg: 'Подсказка: первые 3 блока (0c318c..., 9093d5..., ecf16b...) соответствуют "S", "2", "1" в решении CbS8 Task 1.' });
    }
  };

  const checkRc4 = () => {
    if (rc4Decoded.startsWith('S21{my_f4v0rit3_c1ph3r_i5_RC4}')) {
      soundManager.playSuccessChime();
      markMissionComplete('cbs8-rc4');
      setRc4Fb({ ok: true, msg: `Флаг расшифрован! В коде CbS8/task_2 оба бага (% 255 и c[(c[i]+c[i])%256]) были необходимы для совпадения гаммы.` });
    } else {
      soundManager.playErrorBeep();
      setRc4Fb({ ok: false, msg: 'Включите оба бага реализации RC4, чтобы воспроизвести нестандартную гамму из CbS8 Task 2.' });
    }
  };

  const checkModes = () => {
    const expected = ['ECB', 'CBC', 'CFB', 'OFB', 'CTR'];
    if (expected.every((m, i) => modeAns[i] === m)) {
      soundManager.playSuccessChime();
      markMissionComplete('cbs8-modes');
      setModesFb({ ok: true, msg: 'Все 5 режимов (ECB, CBC, CFB, OFB, CTR) определены безошибочно!' });
    } else {
      soundManager.playErrorBeep();
      setModesFb({ ok: false, msg: 'Сверьте цепочки: _1 без IV, _2 XOR до шифрования (CBC), _3 шифрует prev_C (CFB), _4 шифрует feedback (OFB), _5 счетчик (CTR).' });
    }
  };

  const checkAesCha = () => {
    const modeOk = aesModeUsed.trim().toUpperCase() === 'ECB';
    const lineOk = chachaBugLines.includes('9') && chachaBugLines.includes('12');
    if (modeOk && lineOk) {
      soundManager.playSuccessChime();
      markMissionComplete('cbs8-aes-chacha');
      setAesChaFb({
        ok: true,
        msg: 'Закрыли оба недочета из отчетов CbS8! Режим расшифровки блока 2 в Task 3 — ECB (+ XOR с C1), уязвимые строки в Task 5 — 9 (random.seed(int(time.time()))) и 12 (random.randint).',
      });
    } else {
      soundManager.playErrorBeep();
      setAesChaFb({ ok: false, msg: 'Укажите режим расшифровки (ECB) и обе строки ChaCha20 (9 и 12).' });
    }
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-50 dark:bg-[#020617] p-6 custom-scrollbar">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
          <div className="flex flex-wrap gap-1.5">
            {SUB_TABS.map((tab) => {
              const done = completedMissions.includes(tab.id);
              const active = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => selectMission(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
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
          <span className="text-[11px] font-mono text-slate-500 px-2">Модуль CbS7 &amp; CbS8 — Криптография</span>
        </div>

        {/* === CbS7.1 ENCODING === */}
        {currentTab === 'cbs7-encoding' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Binary className="w-5 h-5 text-indigo-500" />
                Мини-CyberChef: UTF-8 → Hex &amp; Base64
              </h2>
              <input
                value={encInput}
                onChange={(e) => setEncInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
              />
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono space-y-2 break-all">
                <div>
                  <strong>UTF-8 Hex:</strong>{' '}
                  {Array.from(new TextEncoder().encode(encInput))
                    .map((b) => b.toString(16).padStart(2, '0'))
                    .join(' ')}
                </div>
                <div>
                  <strong>Base64:</strong> {utf8ToBase64(encInput)}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-sm">Проверка задач CbS7 Task 1</h3>
              <input
                value={ansAscii}
                onChange={(e) => setAnsAscii(e.target.value)}
                placeholder="1. ASCII dec: 83 99 104 111 111 108 45 50 49"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
              />
              <input
                value={ansUtf8}
                onChange={(e) => setAnsUtf8(e.target.value)}
                placeholder="2. UTF-8 hex (проверьте отсутствие лишней точки!)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
              />
              <input
                value={ansB64}
                onChange={(e) => setAnsB64(e.target.value)}
                placeholder="3. Base64 для «Ехал Грека через реку»"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
              />
              <button onClick={checkEncodings} className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                Проверить кодировки
              </button>
              {encFb && (
                <div className={`p-3 rounded-xl border ${encFb.ok ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'}`}>
                  {encFb.msg}
                </div>
              )}
            </div>
          </div>
        )}

        {/* === CbS7.2 & 4 XOR === */}
        {currentTab === 'cbs7-xor' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Lock className="w-5 h-5 text-indigo-500" />
              Тренажер отлова ошибок ИИ + Инволюция Task_4/crypto.py
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold text-rose-500">Галлюцинация ИИ из ai_task2_dialogue.txt:</div>
                <p>ИИ заявил: <code>1010 XOR 0101 = 0000</code>. Какой правильный результат?</p>
                <input
                  value={aiXorFix}
                  onChange={(e) => setAiXorFix(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold">Каскад Task_4 (E(E(P)) = P):</div>
                <input
                  value={cascadeInput}
                  onChange={(e) => setCascadeInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
                <div className="p-2 rounded bg-slate-950 text-emerald-400 font-mono">Выход E(x): {task4Cascade(cascadeInput)}</div>
              </div>
            </div>
            <button onClick={checkXor} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
              Проверить XOR и инволюцию
            </button>
            {xorFb && (
              <div className={`p-3 rounded-xl border ${xorFb.ok ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'}`}>
                {xorFb.msg}
              </div>
            )}
          </div>
        )}

        {/* === CbS7.3 HASH === */}
        {currentTab === 'cbs7-hash' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Hash className="w-5 h-5 text-indigo-500" />
              Лавинный эффект SHA-512 и перебор по словарю (CbS7 Task 3)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input value={hashText1} onChange={(e) => setHashText1(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono" />
              <input value={hashText2} onChange={(e) => setHashText2(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono" />
            </div>
            <button onClick={runHashBench} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
              Вычислить SHA-512 и взломать целевой хеш
            </button>
            {h1 && (
              <div className="p-3 rounded-xl bg-slate-950 text-slate-300 font-mono text-[11px] space-y-1 break-all">
                <div><strong className="text-cyan-400">H1:</strong> {h1}</div>
                <div><strong className="text-amber-400">H2:</strong> {h2}</div>
                {crackedPwd && <div className="text-emerald-400 font-bold">Найден пароль из словаря: {crackedPwd}</div>}
              </div>
            )}
            {hashFb && <div className="p-3 rounded-xl border bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300">{hashFb.msg}</div>}
          </div>
        )}

        {/* === CbS8.1 DES-ECB === */}
        {currentTab === 'cbs8-des-ecb' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Grid className="w-5 h-5 text-indigo-500" />
              DES-ECB Codebook Attack (CbS8 Task 1)
            </h2>
            <p className="text-slate-500">
              В <code>crypto_alphabet.py</code> каждая буква повторяется 8 раз и шифруется DES в режиме ECB. Одинаковый блок = одинаковые 8 байт шифртекста:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono">
              {ecbBlocks.map((b, i) => (
                <div key={b} className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800">
                  <div className="text-slate-400">Блок #{i + 1} → символ «{['S', '2', '1'][i]}»</div>
                  <div className="text-indigo-600 dark:text-indigo-400 font-bold">{b}</div>
                </div>
              ))}
            </div>
            <input
              value={ecbAns}
              onChange={(e) => setEcbAns(e.target.value)}
              placeholder="Введите восстановленный флаг S21{...}"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            />
            <button onClick={checkEcb} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
              Проверить флаг
            </button>
            {ecbFb && (
              <div className={`p-3 rounded-xl border ${ecbFb.ok ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'}`}>
                {ecbFb.msg}
              </div>
            )}
          </div>
        )}

        {/* === CbS8.2 RC4 === */}
        {currentTab === 'cbs8-rc4' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-500" />
              Отладчик потокового шифра RC4 (CbS8 Task 2)
            </h2>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <input type="checkbox" checked={rc4Mod255} onChange={(e) => setRc4Mod255(e.target.checked)} />
                <span>Баг 1 (KSA): <code>% 255</code> вместо <code>% 256</code></span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <input type="checkbox" checked={rc4SelfSum} onChange={(e) => setRc4SelfSum(e.target.checked)} />
                <span>Баг 2 (PRGA): <code>S[(S[i]+S[i])%256]</code> вместо <code>S[i]+S[j]</code></span>
              </label>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 text-emerald-400 font-mono break-all">
              Результат расшифровки: {rc4Decoded}
            </div>
            <button onClick={checkRc4} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
              Зафиксировать найденные баги
            </button>
            {rc4Fb && (
              <div className={`p-3 rounded-xl border ${rc4Fb.ok ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'}`}>
                {rc4Fb.msg}
              </div>
            )}
          </div>
        )}

        {/* === CbS8.4 MODES === */}
        {currentTab === 'cbs8-modes' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">Симулятор Bit-Flipping + Классификация режимов (CbS8 Task 4)</h2>
              <button
                onClick={() => setFlippedBlock1(!flippedBlock1)}
                className={`px-3 py-1.5 rounded-lg font-bold border ${
                  flippedBlock1 ? 'bg-rose-600 text-white border-rose-500' : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                }`}
              >
                {flippedBlock1 ? 'Бит в блоке C1 искажен!' : 'Исказить 1 бит в блоке C1'}
              </button>
            </div>

            {flippedBlock1 && (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2 font-mono text-[11px]">
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30"><strong>ECB:</strong> P1 битый, P2 OK</div>
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30"><strong>CBC:</strong> P1 битый, в P2 инвертирован тот же бит!</div>
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30"><strong>CFB:</strong> в P1 битый бит, P2 битый целиком</div>
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30"><strong>OFB:</strong> в P1 битый 1 бит, P2 OK</div>
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30"><strong>CTR:</strong> в P1 битый 1 бит (malleable!), P2 OK</div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {['mode_1 (без IV)', 'mode_2 (XOR до шифр.)', 'mode_3 (шифр. prev_C)', 'mode_4 (шифр. feedback)', 'mode_5 (counter + 1)'].map((lbl, idx) => (
                <div key={lbl} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="font-mono font-bold">{lbl}</div>
                  <select
                    value={modeAns[idx]}
                    onChange={(e) => {
                      const next = [...modeAns];
                      next[idx] = e.target.value;
                      setModeAns(next);
                    }}
                    className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                  >
                    {['ECB', 'CBC', 'CFB', 'OFB', 'CTR'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <button onClick={checkModes} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
              Проверить классификацию
            </button>
            {modesFb && (
              <div className={`p-3 rounded-xl border ${modesFb.ok ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'}`}>
                {modesFb.msg}
              </div>
            )}
          </div>
        )}

        {/* === CbS8.3 & 5 AES & CHACHA20 === */}
        {currentTab === 'cbs8-aes-chacha' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-indigo-500" />
              Закрытие отчетов CbS8 Task 3 (AES-CBC) и Task 5 (ChaCha20)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold">Task 3 (4es.py): IV потерян, ключ Super_Secret_ + 3 байта (2^24)</div>
                <p className="text-slate-500">Какой режим нужен для расшифровки 2-го блока <code>S21&#123;good_job!1!&#125;</code> (по формуле <code>P2 = D_K(C2) XOR C1</code>)?</p>
                <input
                  value={aesModeUsed}
                  onChange={(e) => setAesModeUsed(e.target.value)}
                  placeholder="Напр. ECB"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold">Task 5 (crypto_crack.py): Уязвимые строки с Nonce</div>
                <p className="text-slate-500">В каких строках задан предсказуемый <code>random.seed(int(time.time()))</code> и <code>random.randint</code>?</p>
                <input
                  value={chachaBugLines}
                  onChange={(e) => setChachaBugLines(e.target.value)}
                  placeholder="Номера строк (напр. 9 и 12)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
              </div>
            </div>
            <button onClick={checkAesCha} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
              Проверить разбор атак
            </button>
            {aesChaFb && (
              <div className={`p-3 rounded-xl border ${aesChaFb.ok ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'}`}>
                {aesChaFb.msg}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
