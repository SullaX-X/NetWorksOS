import React from 'react';
import Header from './components/Header';
import NetworkMap from './components/NetworkMap';
import Terminal from './components/Terminal';
import OnboardingTour from './components/OnboardingTour';
import NetCalcLab from './components/labs/NetCalcLab';
import PacketForensicsLab from './components/labs/PacketForensicsLab';
import LinuxHardeningLab from './components/labs/LinuxHardeningLab';
import CryptoLab from './components/labs/CryptoLab';
import { useGameStore } from './store/useGameStore';

export default function App() {
  const { theme, activeLab } = useGameStore();

  React.useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      useGameStore.setState({ theme: e.matches ? 'dark' : 'light' });
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const engineLabel =
    activeLab === 'cisco'
      ? 'Cisco IOS Engine v15.2 (L2/L3 Real Check)'
      : activeLab === 'net_calc'
      ? 'IPv4 / VLSM / Multicast Lab (NET-1)'
      : activeLab === 'packet_lab'
      ? 'Packet Forensics & Scapy Lab (NET-4)'
      : activeLab === 'linux_lab'
      ? 'Linux Hardening & Firewall Sandbox (SYS-1)'
      : 'Applied Cryptography Arena (CRY-1–CRY-2)';

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 font-sans">
      <OnboardingTour />
      <Header />
      <main className="flex-1 flex overflow-hidden">
        {activeLab === 'cisco' && (
          <>
            <section className="w-[60%] relative bg-slate-50 dark:bg-[#020617] border-r border-slate-300 dark:border-slate-800 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:32px_32px]">
              <NetworkMap />
            </section>
            <section className="w-[40%] h-full">
              <Terminal />
            </section>
          </>
        )}
        {activeLab === 'net_calc' && <NetCalcLab />}
        {activeLab === 'packet_lab' && <PacketForensicsLab />}
        {activeLab === 'linux_lab' && <LinuxHardeningLab />}
        {activeLab === 'crypto_lab' && <CryptoLab />}
      </main>
      <footer className="h-8 bg-slate-100 dark:bg-[#0f172a] border-t border-slate-200 dark:border-slate-800 flex items-center px-6 justify-between shrink-0 text-[10px] font-mono tracking-wider text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {engineLabel}
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline">
            {activeLab === 'cisco'
              ? 'Двойной клик на узел: инспектор портов, RIB и ICMP Ping'
              : 'Клик по названию приложения сверху: переключение между модулями'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {activeLab === 'cisco' && (
            <>
              <span className="hidden md:inline text-slate-400">[Tab] Дополнение</span>
              <span className="hidden md:inline text-slate-400">[↑/↓] История</span>
              <span className="hidden md:inline text-slate-400">[?] Команды</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">[Enter] Выполнить</span>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
