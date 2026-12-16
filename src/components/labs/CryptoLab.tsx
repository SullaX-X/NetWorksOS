import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Lock, Binary, Hash, Grid, Cpu, KeyRound, CheckCircle2 } from 'lucide-react';
import { soundManager } from '../../utils/audio';

const SUB_TABS = [
  { id: 'cry1-encoding', label: 'CRY-1.1 Кодировки' },
  { id: 'cry1-xor', label: 'CRY-1.2 XOR/Инволюция' },
  { id: 'cry1-hash', label: 'CRY-1.3 SHA-512/Соль' },
  { id: 'cry2-des-ecb', label: 'CRY-2.1 DES-ECB' },
  { id: 'cry2-rc4', label: 'CRY-2.2 Баги RC4' },
  { id: 'cry2-modes', label: 'CRY-2.3 Режимы AES' },
  { id: 'cry2-aes-chacha', label: 'CRY-2.4 AES/ChaCha20' },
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

function xorCascadeInvolution(input: string): string {
  const key = 'mnbvcxzlkjhgfdsapoiuytrewq';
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
  const currentTab = SUB_TABS.some((t) => t.id === activeMissionId) ? activeMissionId : 'cry1-encoding';

  const [encInput, setEncInput] = useState('Криптография и сети');
  const [ansAscii, setAnsAscii] = useState('');
  const [ansUtf8, setAnsUtf8] = useState('');
  const [ansB64, setAnsB64] = useState('');
  const [encFb, setEncFb] = useState<{ ok: boolean; msg: string } | null>(null);

  const [xorTrapFix, setXorTrapFix] = useState('0000');
  const [cascadeInput, setCascadeInput] = useState('!B#l\f<\u0004E@u\u0005$\u001ec\u00115Du-jJy\f.\u0018f');
  const [xorFb, setXorFb] = useState<{ ok: boolean; msg: string } | null>(null);

  const [hashText1, setHashText1] = useState('N3tW0rk!26');
  const [hashText2, setHashText2] = useState('N3tW0rk!27');
  const [h1, setH1] = useState('');
  const [h2, setH2] = useState('');
  const [crackedPwd, setCrackedPwd] = useState('');
  const [hashFb, setHashFb] = useState<{ ok: boolean; msg: string } | null>(null);

  const [ecbBlocks] = useState(['a1f04e8b229c7103', '7d3c99b104e8a521', '55e210ca8b447f90']);
  const [ecbAns, setEcbAns] = useState('');
  const [ecbFb, setEcbFb] = useState<{ ok: boolean; msg: string } | null>(null);

  const [rc4Mod255, setRc4Mod255] = useState(false);
  const [rc4SelfSum, setRc4SelfSum] = useState(false);
  const [rc4Fb, setRc4Fb] = useState<{ ok: boolean; msg: string } | null>(null);
  const rc4Cipher = 'C33101A8F76ACC7046767364A3417EFECDBCA5EF906EC6F1735B';
  const rc4Decoded = runRc4('K7pQ9xM2vR4nL8wZ1cF6bH3jT5yD0sA', rc4Cipher, rc4Mod255, rc4SelfSum);

  const [flippedBlock1, setFlippedBlock1] = useState(false);
  const [modeAns, setModeAns] = useState(['ECB', 'CBC', 'CFB', 'OFB', 'CTR']);
  const [modesFb, setModesFb] = useState<{ ok: boolean; msg: string } | null>(null);

  const [aesModeUsed, setAesModeUsed] = useState('');
  const [chachaBugLines, setChachaBugLines] = useState('');
  const [aesChaFb, setAesChaFb] = useState<{ ok: boolean; msg: string } | null>(null);

  const checkEncodings = () => {
    const ok1 = ansAscii.trim() === 'NetLab-2026';
    const ok2 = ansUtf8.trim() === 'Кибербезопасность';
    const ok3 = ansB64.trim() === '0JrRgNC40L/RgtC+0LPRgNCw0YTQuNGPINC4INGB0LXRgtC4';
    if (ok1 && ok2 && ok3) {
      soundManager.playSuccessChime();
      markMissionComplete('cry1-encoding');
      setEncFb({ ok: true, msg: 'Безупречно! Все три кодировки (ASCII, многобайтный UTF-8 и Base64) декодированы точно.' });
    } else {
      soundManager.playErrorBeep();
      setEncFb({ ok: false, msg: 'Проверьте все 3 поля (используйте конвертер слева для проверки UTF-8 и Base64).' });
    }
  };

  const checkXor = () => {
    const cascadeResult = xorCascadeInvolution(cascadeInput);
    if (xorTrapFix.trim() === '1111' && cascadeResult === 'LAB{x0r_1nv0lut10n_m4st3r}') {
      soundManager.playSuccessChime();
      markMissionComplete('cry1-xor');
      setXorFb({
        ok: true,
        msg: 'Верно! 1010 XOR 0101 = 1111, а инволюция рекурсивного каскада вернула токен LAB{x0r_1nv0lut10n_m4st3r}.',
      });
    } else {
      soundManager.playErrorBeep();
      setXorFb({ ok: false, msg: 'Исправьте результат 1010 XOR 0101 на 1111 и проверьте каскадное дешифрование.' });
    }
  };

  const runHashBench = async () => {
    const d1 = await digestHex('SHA-512', hashText1);
    const d2 = await digestHex('SHA-512', hashText2);
    setH1(d1);
    setH2(d2);
    const target =
      'b4e0f402bf57b8c9a78963694ebbb515dd9aab0a8f7e15208a3563f7bbb2d805dd8b3b4b0ab7e8c755882a2d5d75b2cf874e9a23de88e505b077f63d62647aa8';
    const wordlist = ['123456', 'admin', 'password', 'qwerty', 'N3tW0rk!26', 'netlab'];
    for (const w of wordlist) {
      if ((await digestHex('SHA-512', w)) === target) {
        setCrackedPwd(w);
        soundManager.playSuccessChime();
        markMissionComplete('cry1-hash');
        setHashFb({
          ok: true,
          msg: `Словарь нашел пароль: ${w} (SHA-512, 128 hex символов). Сравните оба хеша — изменение 1 символа полностью меняет дайджест!`,
        });
        return;
      }
    }
  };

  const checkEcb = () => {
    if (ecbAns.trim() === 'LAB{ecb_l3aks_bl0ck_p4tt3rns}') {
      soundManager.playSuccessChime();
      markMissionComplete('cry2-des-ecb');
      setEcbFb({
        ok: true,
        msg: 'Верно! Когда блок шифруется детерминированно в ECB, таблица подстановки символов раскрывает текст без знания ключа.',
      });
    } else {
      soundManager.playErrorBeep();
      setEcbFb({ ok: false, msg: 'Подсказка: первые 3 блока соответствуют символам L, A, B, а полный токен — LAB{ecb_l3aks_bl0ck_p4tt3rns}.' });
    }
  };

  const checkRc4 = () => {
    if (rc4Decoded === 'LAB{rc4_ks4_prg4_d3bugg3d}') {
      soundManager.playSuccessChime();
      markMissionComplete('cry2-rc4');
      setRc4Fb({
        ok: true,
        msg: 'Токен расшифрован! Оба дефекта (модуль 255 в KSA и S[i]+S[i] в PRGA) воспроизвели нестандартную гамму.',
      });
    } else {
      soundManager.playErrorBeep();
      setRc4Fb({ ok: false, msg: 'Включите оба бага реализации RC4, чтобы получить читаемый токен LAB{...}.' });
    }
  };

  const checkModes = () => {
    const expected = ['ECB', 'CBC', 'CFB', 'OFB', 'CTR'];
    if (expected.every((m, i) => modeAns[i] === m)) {
      soundManager.playSuccessChime();
      markMissionComplete('cry2-modes');
      setModesFb({ ok: true, msg: 'Все 5 режимов (ECB, CBC, CFB, OFB, CTR) определены безошибочно!' });
    } else {
      soundManager.playErrorBeep();
      setModesFb({
        ok: false,
        msg: 'Сверьте цепочки: _1 без IV, _2 XOR до шифрования (CBC), _3 шифрует prev_C (CFB), _4 шифрует feedback (OFB), _5 счетчик (CTR).',
      });
    }
  };

  const checkAesCha = () => {
    const modeOk = aesModeUsed.trim().toUpperCase() === 'ECB';
    const lineOk = chachaBugLines.includes('4') && chachaBugLines.includes('7');
    if (modeOk && lineOk) {
      soundManager.playSuccessChime();
      markMissionComplete('cry2-aes-chacha');
      setAesChaFb({
        ok: true,
        msg: 'Верно! Для расшифровки 2-го блока без IV используется режим ECB (+ XOR с C1), а слабый PRNG в сниппете ChaCha20 находится в строках 4 и 7.',
      });
    } else {
      soundManager.playErrorBeep();
      setAesChaFb({ ok: false, msg: 'Укажите режим расшифровки (ECB) и номера уязвимых строк в коде ниже (4 и 7).' });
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
          <span className="text-[11px] font-mono text-slate-500 px-2">Модули CRY-1 &amp; CRY-2 — Криптография</span>
        </div>

        {currentTab === 'cry1-encoding' && (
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
                    .join('/')}
                </div>
                <div>
                  <strong>Base64:</strong> {utf8ToBase64(encInput)}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-sm">Практика кодирования (ASCII / UTF-8 / Base64)</h3>
              <input
                value={ansAscii}
                onChange={(e) => setAnsAscii(e.target.value)}
                placeholder="1. ASCII dec: 78 101 116 76 97 98 45 50 48 50 54"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
              />
              <input
                value={ansUtf8}
                onChange={(e) => setAnsUtf8(e.target.value)}
                placeholder="2. UTF-8 hex: d0/9a/d0/b8/d0/b1/.../d1/82/d1/8c"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
              />
              <input
                value={ansB64}
                onChange={(e) => setAnsB64(e.target.value)}
                placeholder="3. Base64 для «Криптография и сети»"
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

        {currentTab === 'cry1-xor' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Lock className="w-5 h-5 text-indigo-500" />
              Битовые ловушки XOR + Рекурсивная инволюция
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold text-rose-500">Типичная ошибка при ручном подсчете:</div>
                <p>В отчете указано <code>1010 XOR 0101 = 0000</code>. Какой правильный 4-битный результат?</p>
                <input
                  value={xorTrapFix}
                  onChange={(e) => setXorTrapFix(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold">Каскадный XOR (свойство E(E(P)) = P):</div>
                <input
                  value={cascadeInput}
                  onChange={(e) => setCascadeInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
                <div className="p-2 rounded bg-slate-950 text-emerald-400 font-mono">Выход E(x): {xorCascadeInvolution(cascadeInput)}</div>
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

        {currentTab === 'cry1-hash' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Hash className="w-5 h-5 text-indigo-500" />
              Лавинный эффект SHA-512 и перебор по словарю
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input value={hashText1} onChange={(e) => setHashText1(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono" />
              <input value={hashText2} onChange={(e) => setHashText2(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono" />
            </div>
            <button onClick={runHashBench} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
              Вычислить SHA-512 и подобрать пароль из словаря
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

        {currentTab === 'cry2-des-ecb' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Grid className="w-5 h-5 text-indigo-500" />
              DES-ECB Codebook Attack (утечка паттернов)
            </h2>
            <p className="text-slate-500">
              Если каждый символ дополнить до 8-байтного блока и зашифровать DES в режиме ECB, одинаковые блоки всегда дадут одинаковый шифртекст:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono">
              {ecbBlocks.map((b, i) => (
                <div key={b} className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800">
                  <div className="text-slate-400">Блок #{i + 1} → символ «{['L', 'A', 'B'][i]}»</div>
                  <div className="text-indigo-600 dark:text-indigo-400 font-bold">{b}</div>
                </div>
              ))}
            </div>
            <input
              value={ecbAns}
              onChange={(e) => setEcbAns(e.target.value)}
              placeholder="Введите токен LAB{ecb_l3aks_bl0ck_p4tt3rns}"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            />
            <button onClick={checkEcb} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
              Проверить токен
            </button>
            {ecbFb && (
              <div className={`p-3 rounded-xl border ${ecbFb.ok ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'}`}>
                {ecbFb.msg}
              </div>
            )}
          </div>
        )}

        {currentTab === 'cry2-rc4' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-500" />
              Отладчик потокового шифра RC4 (Поиск ошибок KSA / PRGA)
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

        {currentTab === 'cry2-modes' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">Симулятор Bit-Flipping + Классификация режимов блочных шифров</h2>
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

        {currentTab === 'cry2-aes-chacha' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-indigo-500" />
              Атаки на слабый ключ AES-CBC и предсказуемый PRNG в ChaCha20
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold">1. AES-CBC со слабым ключом (<code>LabKeyPrefix_</code> + 3 байта) и потерянным IV</div>
                <p className="text-slate-500">Какой режим нужен для расшифровки 2-го блока по формуле <code>P2 = D_K(C2) XOR C1</code>?</p>
                <input
                  value={aesModeUsed}
                  onChange={(e) => setAesModeUsed(e.target.value)}
                  placeholder="Напр. ECB"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold">2. Найдите две уязвимые строки в генерации Nonce:</div>
                <pre className="p-2.5 rounded-lg bg-slate-950 text-emerald-400 font-mono text-[11px] overflow-x-auto">
{`1: import random, struct, time
2: from Crypto.Cipher import ChaCha20
3: from Crypto.Random import get_random_bytes
4: random.seed(int(time.time()))
5: key = get_random_bytes(32)
6: msg = b"secret"
7: nonce = struct.pack("<Q", random.randint(1, 2**64 - 1))
8: ct = ChaCha20.new(key=key, nonce=nonce).encrypt(msg)`}
                </pre>
                <input
                  value={chachaBugLines}
                  onChange={(e) => setChachaBugLines(e.target.value)}
                  placeholder="Номера строк (напр. 4 и 7)"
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
