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
      <div className="mb-6">
        {step.content}
      </div>
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-widest font-bold text-slate-500">
          Шаг {index + 1} / {size}
        </div>
        <div className="flex items-center gap-3">
          {index > 0 && (
            <button
              {...backProps}
              className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-white transition-colors"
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
  const { theme } = useGameStore();
  const isDark = theme === 'dark';

  useEffect(() => {
    // Check if the user has already seen the tour
    const hasSeenTour = localStorage.getItem('network-os-tour-v6');
    if (!hasSeenTour) {
      setTimeout(() => {
        setRun(true);
      }, 500);
    }
  }, []);

  const handleJoyrideCallback = (data: any) => {
    const { status } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setRun(false);
      localStorage.setItem('network-os-tour-v6', 'true');
    }
  };

  const steps: Step[] = [
    {
      target: 'body',
      placement: 'center',
      content: (
        <div className="text-left">
          <h2 className="text-2xl font-bold mb-3 text-slate-900 dark:text-white flex items-center gap-2">🚀 NetworkOS</h2>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Добро пожаловать в симулятор сетевого инженера! Здесь вам предстоит настраивать коммутаторы, маршрутизаторы и восстанавливать работу сети.
            Давайте проведем краткую экскурсию по интерфейсу.
          </p>
        </div>
      ),
      
    },
    {
      target: '#tour-task',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">Ваша задача</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">Здесь отображается текущее задание (тикет), которое нужно выполнить для прохождения уровня.</p>
        </div>
      ),
      
    },
    {
      target: '#tour-uptime',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">Аптайм сети</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">Показывает доступность серверов. Если вы отключите важный порт или сеть упадет, аптайм начнет снижаться! Держите его ближе к 100%.</p>
        </div>
      ),
      
    },
    {
      target: '#tour-handbook',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">Справочник инженера</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">Забыли команду? Кликните сюда, чтобы открыть базу знаний. В ней есть все необходимые шпаргалки и команды для Cisco IOS.</p>
        </div>
      ),
      
    },
    {
      target: '#tour-map-anchor',
      placement: 'right',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">Карта сети</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">Визуальное представление вашей сети. Кликайте на устройства (например, коммутатор SW-CORE-01), чтобы подключиться к их консоли.</p>
        </div>
      ),
      
    },
    {
      target: '#tour-terminal-anchor',
      placement: 'left',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">CLI Терминал</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">Ваш главный рабочий инструмент. После выбора устройства на карте вводите команды здесь, прямо как в реальной консоли!</p>
        </div>
      ),
      
    },
    {
      target: '#tour-course-progress',
      content: (
        <div className="text-left">
          <h3 className="font-bold mb-2 text-indigo-600 dark:text-indigo-400 text-lg">Уровни и навигация</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">Кликните по названию приложения или иконке книги, чтобы открыть меню выбора уровней и глав курса.</p>
        </div>
      ),
      
    }
  ];

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      
      tooltipComponent={CustomTooltip}
      onEvent={handleJoyrideCallback}
      styles={{ options: { arrowColor: isDark ? '#1e293b' : '#ffffff', overlayColor: isDark ? 'rgba(2, 6, 23, 0.85)' : 'rgba(255, 255, 255, 0.65)', zIndex: 1000 } } as any}
    />
  );
}
