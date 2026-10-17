/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Header from './components/Header';
import NetworkMap from './components/NetworkMap';
import Terminal from './components/Terminal';
import OnboardingTour from './components/OnboardingTour';
import { useGameStore } from './store/useGameStore';

export default function App() {
  const { theme } = useGameStore();
  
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
  
  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 font-sans">
      <OnboardingTour />
      <Header />
      <main className="flex-1 flex overflow-hidden">
        <section className="w-[60%] relative bg-slate-50 dark:bg-[#020617] border-r border-slate-300 dark:border-slate-800 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:32px_32px]">
          <NetworkMap />
        </section>
        <section className="w-[40%] h-full">
          <Terminal />
        </section>
      </main>
      <footer className="h-8 bg-indigo-50 dark:bg-indigo-600 border-t border-indigo-100 dark:border-transparent flex items-center px-6 justify-between shrink-0 text-[10px] font-bold uppercase tracking-widest text-indigo-900 dark:text-white">
        <span>Статус симуляции: Активен</span>
        <span>Нажмите [ENTER] для выполнения команды</span>
      </footer>
    </div>
  );
}
