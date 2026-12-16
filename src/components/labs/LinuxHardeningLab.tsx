import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Shield, Terminal, Mail, CheckCircle2, AlertCircle, Lock } from 'lucide-react';
import { soundManager } from '../../utils/audio';

const SUB_TABS = [
  { id: 'sys1-recon-dac', label: '1. Bash Recon & DAC / sudoers' },
  { id: 'sys1-monitoring', label: '2. Logwatch + Cron + Postfix' },
  { id: 'sys1-hardening', label: '3. SSH + iptables / ip6tables' },
];

export default function LinuxHardeningLab() {
  const { activeMissionId, selectMission, markMissionComplete, completedMissions } = useGameStore();
  const currentTab = SUB_TABS.some((t) => t.id === activeMissionId) ? activeMissionId : 'sys1-recon-dac';

  const [chmodMode, setChmodMode] = useState<'770' | '750' | '2750' | '777'>('770');
  const [sudoMethod, setSudoMethod] = useState<'overwrite' | 'dropin'>('dropin');
  const [tarValid, setTarValid] = useState(false);
  const [shellLog, setShellLog] = useState<string[]>([
    'root@srv-lab:~# # Выполните инвентаризацию системы и проверьте права DAC',
  ]);
  const [dacFeedback, setDacFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [cronLine, setCronLine] = useState('0 0 * * * /usr/sbin/logwatch --detail High --range yesterday --mailto ops@example.local');
  const [cronTrailingNl, setCronTrailingNl] = useState(false);
  const [relayHost, setRelayHost] = useState('');
  const [saslAuth, setSaslAuth] = useState(false);
  const [tlsLevel, setTlsLevel] = useState<'none' | 'encrypt'>('none');
  const [monFeedback, setMonFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [sshIncludeFix, setSshIncludeFix] = useState(false);
  const [sshPubkey, setSshPubkey] = useState('ssh-ed25519 AAAA... (замените заглушку на реальный ключ) ...ops@server');
  const [allowLoopback, setAllowLoopback] = useState(false);
  const [dropExt80, setDropExt80] = useState(true);
  const [dropIpv6, setDropIpv6] = useState(false);
  const [probes, setProbes] = useState<Array<{ label: string; pass: boolean; detail: string }>>([]);
  const [hardFeedback, setHardFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const runShellSnippet = (cmd: string, out: string) => {
    setShellLog((prev) => [...prev, `root@srv-lab:~# ${cmd}`, out]);
    if (cmd.includes('audit_bundle.tar.gz')) setTarValid(true);
  };

  const verifyDac = () => {
    if ((chmodMode === '750' || chmodMode === '2750') && sudoMethod === 'dropin' && tarValid) {
      soundManager.playSuccessChime();
      markMissionComplete('sys1-recon-dac');
      setDacFeedback({
        ok: true,
        msg: 'Отлично! В отличие от 770 (rwxrwx---, позволяющего удалять чужие файлы), 750/2750 дает группе только чтение+вход (r-x), drop-in /etc/sudoers.d/ops_admins защищает от затирания, а архив собран корректно.',
      });
    } else {
      soundManager.playErrorBeep();
      const hints: string[] = [];
      if (!tarValid) hints.push('сначала соберите архив audit_bundle.tar.gz кнопкой в мини-терминале');
      if (chmodMode !== '750' && chmodMode !== '2750') hints.push('выберите безопасный режим 750 или 2750 для группы (без права удаления чужих файлов)');
      if (sudoMethod !== 'dropin') hints.push('никогда не перезаписывайте /etc/sudoers через >');
      setDacFeedback({ ok: false, msg: `Доработайте: ${hints.join('; ')}.` });
    }
  };

  const verifyMonitoring = () => {
    const hasSchedule = cronLine.trim().startsWith('0 0 * * *');
    const hasOutputMail = cronLine.includes('--output mail');
    const realEmail = !cronLine.includes('ops@example.local') && cronLine.includes('@');
    const postfixOk = Boolean(relayHost.trim()) && saslAuth && tlsLevel === 'encrypt';

    if (hasSchedule && hasOutputMail && realEmail && cronTrailingNl && postfixOk) {
      soundManager.playSuccessChime();
      markMissionComplete('sys1-monitoring');
      setMonFeedback({
        ok: true,
        msg: 'Конфигурация рабочая! Письмо в 00:00 пройдет через TLS/SASL relayhost, --output mail передаст отчет, а завершающий \\n не даст cron проигнорировать задачу.',
      });
    } else {
      soundManager.playErrorBeep();
      const errs: string[] = [];
      if (!hasSchedule) errs.push('расписание должно быть 0 0 * * * (00:00)');
      if (!hasOutputMail) errs.push('добавьте --output mail в crontab');
      if (!realEmail) errs.push('замените заглушку ops@example.local на реальный email');
      if (!cronTrailingNl) errs.push('включите финальный перенос строки \\n (требование Vixie cron)');
      if (!postfixOk) errs.push('настройте relayhost + SASL + smtp_tls_security_level=encrypt');
      setMonFeedback({ ok: false, msg: `Найдены проблемы: ${errs.join('; ')}.` });
    }
  };

  const runSecurityProbes = () => {
    const keyValid =
      (sshPubkey.trim().startsWith('ssh-ed25519 ') || sshPubkey.trim().startsWith('ssh-rsa ')) &&
      !sshPubkey.includes('замените') &&
      !sshPubkey.includes('...') &&
      sshPubkey.trim().length > 40;

    const results = [
      {
        label: '1. Внешний HTTP (IPv4 :80)',
        pass: dropExt80,
        detail: dropExt80 ? 'DROP — порт 80/tcp закрыт снаружи' : 'FAIL — порт 80 открыт',
      },
      {
        label: '2. Внешний HTTP (IPv6 :80)',
        pass: dropIpv6,
        detail: dropIpv6 ? 'DROP — ip6tables закрыл [::]:80' : 'BYPASS — трафик прошел по IPv6!',
      },
      {
        label: '3. Локальный curl 127.0.0.1:80 (loopback)',
        pass: allowLoopback,
        detail: allowLoopback ? 'ACCEPT (-i lo) — локальный сервис работает' : 'BROKEN — правило * режет даже 127.0.0.1!',
      },
      {
        label: '4. SSH вход по паролю (cloud-init override check)',
        pass: sshIncludeFix,
        detail: sshIncludeFix ? 'REJECT — PasswordAuthentication no действует до Include / sshd -T OK' : 'FAIL — drop-in в Include перебил PasswordAuthentication no!',
      },
      {
        label: '5. SSH вход по публичному ключу',
        pass: keyValid,
        detail: keyValid ? 'ACCEPT — валидный ключ Ed25519/RSA' : 'FAIL — в authorized_keys заглушка или битый формат!',
      },
    ];

    setProbes(results);
    if (results.every((r) => r.pass)) {
      soundManager.playSuccessChime();
      markMissionComplete('sys1-hardening');
      setHardFeedback({ ok: true, msg: 'Все 5 проверок безопасности пройдены! Сервер защищен.' });
    } else {
      soundManager.playErrorBeep();
      setHardFeedback({ ok: false, msg: 'Часть зондов провалилась — устраните красные уязвимости.' });
    }
  };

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
          <span className="text-[11px] font-mono text-slate-500 px-2">Модуль SYS-1 — Защита сервера Linux</span>
        </div>

        {currentTab === 'sys1-recon-dac' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-950 text-slate-200 border border-slate-800 rounded-2xl p-5 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-400 flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  Сбор сведений о системе и архивация
                </span>
                {tarValid && <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">audit_bundle.tar.gz OK</span>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => runShellSnippet('uname -a && ss -tulpn', 'Linux srv-lab 6.1.0-amd64 | LISTEN 0.0.0.0:22 sshd, 0.0.0.0:80 apache2')}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px]"
                >
                  uname + ss -tulpn
                </button>
                <button
                  onClick={() => runShellSnippet('apt-get install -y htop tree && dpkg -l > sysinfo.txt', 'Installed htop, tree. Saved packages & processes to ./sysinfo.txt')}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px]"
                >
                  htop + tree + sysinfo
                </button>
                <button
                  onClick={() => runShellSnippet('tar -czf audit_bundle.tar.gz sysinfo.txt', 'sysinfo.txt -> audit_bundle.tar.gz (реальный сжатый архив)')}
                  className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px]"
                >
                  tar -czf audit_bundle.tar.gz
                </button>
              </div>
              <div className="h-44 overflow-y-auto bg-black/50 p-3 rounded-xl border border-slate-800 space-y-1">
                {shellLog.map((l, i) => (
                  <div key={i} className={l.startsWith('root@') ? 'text-cyan-400' : 'text-slate-300'}>
                    {l}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-xs shadow-sm">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Lock className="w-5 h-5 text-indigo-500" />
                Матрица прав DAC (/home/analyst_lead) и sudoers
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">chmod для /home/analyst_*</label>
                  <select
                    value={chmodMode}
                    onChange={(e) => setChmodMode(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                  >
                    <option value="770">770 (rwxrwx---) — группа может удалять!</option>
                    <option value="750">750 (rwxr-x---) — группа читает (rx)</option>
                    <option value="2750">2750 (rwxr-s---) — setgid + rx</option>
                    <option value="777">777 (rwxrwxrwx) — открыто всем</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Настройка sudoers</label>
                  <select
                    value={sudoMethod}
                    onChange={(e) => setSudoMethod(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                  >
                    <option value="dropin">/etc/sudoers.d/ops_admins + visudo -cf</option>
                    <option value="overwrite">&gt; /etc/sudoers (удалит весь файл!)</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900/70 space-y-1.5 font-mono text-[11px]">
                <div className="font-bold text-slate-600 dark:text-slate-300">Симуляция доступа к файлам analyst_lead:</div>
                <div>• analyst_lead (Owner): Чтение / Запись / Удаление — ДА</div>
                <div className={chmodMode === '770' || chmodMode === '777' ? 'text-rose-500 font-bold' : 'text-emerald-600 dark:text-emerald-400 font-bold'}>
                  • analyst_a (Group sec_analysts): {chmodMode === '770' || chmodMode === '777' ? 'Чтение + МОЖЕТ УДАЛИТЬ чужой файл! (rwx)' : 'Только чтение и вход (r-x)'}
                </div>
                <div className={chmodMode === '777' ? 'text-rose-500 font-bold' : 'text-emerald-600 dark:text-emerald-400'}>
                  • ops_user (Others): {chmodMode === '777' ? 'ПОЛНЫЙ ДОСТУП (уязвимость!)' : 'Нет доступа (---)'}
                </div>
              </div>

              <button onClick={verifyDac} className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
                Проверить настройки DAC и архив
              </button>
              {dacFeedback && (
                <div
                  className={`p-3 rounded-xl border flex items-start gap-2 ${
                    dacFeedback.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {dacFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{dacFeedback.msg}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {currentTab === 'sys1-monitoring' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Mail className="w-5 h-5 text-indigo-500" />
              Отладка crontab и Postfix main.cf для отправки отчетов logwatch
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-3">
                <label className="block font-bold">Строка в crontab (00:00 ежедневно, макс. детализация)</label>
                <input
                  value={cronLine}
                  onChange={(e) => setCronLine(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={cronTrailingNl} onChange={(e) => setCronTrailingNl(e.target.checked)} />
                  <span>Добавить завершающий перенос строки (\n) для Vixie cron</span>
                </label>
              </div>
              <div className="space-y-3">
                <label className="block font-bold">Postfix main.cf (внешний SMTP-релей)</label>
                <input
                  value={relayHost}
                  onChange={(e) => setRelayHost(e.target.value)}
                  placeholder="relayhost = [smtp.example.org]:587"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={saslAuth} onChange={(e) => setSaslAuth(e.target.checked)} />
                    <span>smtp_sasl_auth_enable = yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tlsLevel === 'encrypt'}
                      onChange={(e) => setTlsLevel(e.target.checked ? 'encrypt' : 'none')}
                    />
                    <span>smtp_tls_security_level = encrypt</span>
                  </label>
                </div>
              </div>
            </div>
            <button onClick={verifyMonitoring} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
              Протестировать отправку отчета в 00:00
            </button>
            {monFeedback && (
              <div
                className={`p-3 rounded-xl border flex items-start gap-2 ${
                  monFeedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                }`}
              >
                {monFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{monFeedback.msg}</span>
              </div>
            )}
          </div>
        )}

        {currentTab === 'sys1-hardening' && (
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm text-xs">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-500" />
              Аудит sshd_config, authorized_keys и iptables / ip6tables
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-3">
                <label className="block font-bold">authorized_keys (замените заглушку на реальный ключ)</label>
                <textarea
                  rows={2}
                  value={sshPubkey}
                  onChange={(e) => setSshPubkey(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={sshIncludeFix} onChange={(e) => setSshIncludeFix(e.target.checked)} />
                  <span>Проверить `sshd -T`: убрать `PasswordAuthentication yes` из `sshd_config.d/*.conf` (first-match-wins)</span>
                </label>
              </div>
              <div className="space-y-2.5">
                <div className="font-bold">Правила межсетевого экрана:</div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={dropExt80} onChange={(e) => setDropExt80(e.target.checked)} />
                  <span>iptables -A INPUT -p tcp --dport 80 -j DROP (блокировать порт 80 IPv4)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={allowLoopback} onChange={(e) => setAllowLoopback(e.target.checked)} />
                  <span>iptables -I INPUT 1 -i lo -j ACCEPT (не ломать localhost 127.0.0.1!)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={dropIpv6} onChange={(e) => setDropIpv6(e.target.checked)} />
                  <span>ip6tables -A INPUT -p tcp --dport 80 -j DROP (закрыть обход по IPv6!)</span>
                </label>
              </div>
            </div>

            <button onClick={runSecurityProbes} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
              Запустить тест-пакеты и аудит SSH
            </button>

            {probes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {probes.map((p) => (
                  <div
                    key={p.label}
                    className={`p-3 rounded-xl border ${
                      p.pass
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    <div className="font-bold">{p.label}</div>
                    <div className="font-mono text-[11px]">{p.detail}</div>
                  </div>
                ))}
              </div>
            )}

            {hardFeedback && (
              <div
                className={`p-3 rounded-xl border flex items-start gap-2 ${
                  hardFeedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-700 dark:text-rose-300'
                }`}
              >
                {hardFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{hardFeedback.msg}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
