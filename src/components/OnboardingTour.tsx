import { useState, useEffect } from 'react';
import { Joyride, Step, STATUS, TooltipRenderProps } from 'react-joyride';
import { X } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

const CustomTooltip = ({
  continuous,
  index,
  step,
  size,
  backProps,
  primaryProps,
  skipProps,
  tooltipProps,
  isLastStep,
}: TooltipRenderProps) => {
  return (
    <div
      {...tooltipProps}
      className="bg-white dark:bg-[#1e293b] shadow-[0_0_40px_rgba(79,70,229,0.4)] rounded-2xl p-6 w-[380px] max-w-[90vw] text-slate-800 dark:text-slate-200 font-sans relative"
    >
      <div className="mb-6">{step.content}</div>
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-widest font-bold text-slate-500">
          Шаг {index + 1} / {size}
        </div>
        <div className="flex items-center gap-3">
          {index > 0 && (
            <button
              {...backProps}
              className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Назад
            </button>
          )}
          <button
            {...primaryProps}
            className="px-5 py-2 text-xs font-bold bg-indigo-500 dark:bg-indigo-600 hover:bg-indigo-500 text-white rounded-md shadow-[0_4px_15px_rgba(79,70,229,0.4)] transition-all uppercase tracking-wider"
          >
            {continuous && !isLastStep ? 'Далее' : 'Начать'}
          </button>
        </div>
      </div>
      {!isLastStep && (
        <button
          {...skipProps}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded p-1 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default function OnboardingTour() {
  const [run, setRun] = useState(false);
  const { theme, activeLab } = useGameStore();
  const isDark = theme === 'dark';

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('cybersec-odyssey-tour-v2');
    if (!hasSeenTour && activeLab === 'cisco') {
      const t = setTimeout(() => setRun(true), 500);
      return () => clearTimeout(t);
    }
  }, [activeLab]);

  const handleJoyrideCallback = (data: any) => {
    const { status } = data;
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      setRun(false);
      localStorage.setItem('cybersec-odyssey-tour-v2', 'true');
    }
  };

  const steps: Step[] = [
    {
      target: 'body',
      placement: 'center',
      content: (
        <div className="text-left">
          <h2 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">🚀 CyberSec Odyssey (CbS1–CbS8)</h2>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Добро пожаловать в интерактивный тренажер по программе кибербезопасности Школы 21! Здесь собраны симулятор Cisco IOS, калькуляторы сетей, Wireshark-форензика, Linux Hardening и криптолаборатории.
          </p>
        </div>
      ),
    },
    {
      target: '#tour-course-progress',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">Выбор треков CbS1–CbS8</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Нажмите сюда, чтобы переключаться между всеми проектами (Сети, Linux, Криптография) и отслеживать реальный прогресс.
          </p>
        </div>
      ),
    },
    {
      target: '#tour-handbook',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">Справочник инженера</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Открывает конспект именно по текущей миссии — от команд Cisco IOS до Linux DAC и атак на шифры.
          </p>
        </div>
      ),
    },
    {
      target: '#tour-map-anchor',
      placement: 'right',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">Карта топологии</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Кликайте на устройства для подключения к консоли, а двойным кликом открывайте инспектор портов и таблицы маршрутизации.
          </p>
        </div>
      ),
    },
    {
      target: '#tour-terminal-anchor',
      placement: 'left',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">CLI Терминал</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Поддерживает Tab, справку ?, стрелки истории, interface range, Port-Channel, OSPF MD5, HSRP, DHCP и SSH!
          </p>
        </div>
      ),
    },
  ];

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      tooltipComponent={CustomTooltip}
      onEvent={handleJoyrideCallback}
      styles={
        {
          options: {
            arrowColor: isDark ? '#1e293b' : '#ffffff',
            overlayColor: isDark ? 'rgba(2, 6, 23, 0.85)' : 'rgba(255, 255, 255, 0.65)',
            zIndex: 1000,
          },
        } as any
      }
    />
  );
}
