import { useState, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import {
  Activity,
  BookOpen,
  Network,
  ShieldCheck,
  ChevronRight,
  CheckCircle2,
  X,
  PlayCircle,
  BookMarked,
  GraduationCap,
  Sun,
  Moon,
  Lock,
  Terminal,
  Map,
  RotateCcw,
} from 'lucide-react';
import Handbook from './Handbook';
import { COURSE_TRACKS, MISSIONS, ROADMAP_MODULES, getMissionById } from '../data/curriculum';

const TRACK_ICONS = [Network, ShieldCheck, Terminal, Lock];

export default function Header() {
  const {
    activeMissionId,
    completedMissions,
    selectMission,
    resetProgress,
    uptime,
    ticket,
    ticketGoal,
    theme,
    toggleTheme,
  } = useGameStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'levels' | 'roadmap' | 'handbook'>('levels');
  const [handbookTopic, setHandbookTopic] = useState<string | null>(null);

  const currentMission = getMissionById(activeMissionId) || MISSIONS[0];

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isModalOpen]);

  const openHandbook = () => {
    setHandbookTopic(currentMission?.handbookTopic || 'cli-modes');
    setModalTab('handbook');
    setIsModalOpen(true);
  };

  return (
    <>
      <header className="h-24 bg-white dark:bg-[#0f172a] border-b border-slate-300 dark:border-slate-800 flex items-center px-6 justify-between shrink-0 shadow-2xl z-10">
        <div>
          <div
            className="group flex items-center gap-4 cursor-pointer bg-slate-100/50 hover:bg-slate-200/50 border border-slate-200 hover:border-indigo-300 dark:border-transparent dark:hover:border-indigo-500/50 dark:bg-slate-800/50 dark:hover:bg-slate-800 shadow-sm hover:shadow-md dark:shadow-none p-2 -ml-2 rounded-xl transition-all hover:-translate-y-0.5 active:translate-y-0"
            id="tour-course-progress"
            onClick={() => {
              setModalTab('levels');
              setIsModalOpen(true);
            }}
          >
            <div className="w-10 h-10 bg-indigo-500 dark:bg-indigo-600 rounded-lg flex items-center justify-center border border-indigo-400 shrink-0 shadow-[0_0_15px_rgba(79,70,229,0.3)]">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white uppercase flex items-center gap-2">
                CyberSec Odyssey
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 font-mono">
                  {currentMission.project}
                </span>
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <BookOpen className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-mono tracking-widest uppercase font-bold">
                  Платформа практики • {completedMissions.length}/{MISSIONS.length} пройдено
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <button
            onClick={toggleTheme}
            title="Переключить тему"
            className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-300 dark:border-slate-700"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <div id="tour-uptime" className="hidden lg:flex flex-col items-end">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Прогресс</span>
            <span className="font-mono text-lg font-bold leading-tight text-emerald-600 dark:text-emerald-400">
              {Math.round((completedMissions.length / MISSIONS.length) * 100)}%
            </span>
          </div>

          <div className="w-[460px] max-w-[42vw] h-[72px] bg-slate-100 dark:bg-slate-900/50 rounded border border-slate-300 dark:border-slate-700/50 flex overflow-hidden">
            <div id="tour-task" className="flex-1 p-2 overflow-y-auto custom-scrollbar flex flex-col gap-0.5 pr-2">
              <p className="text-xs leading-snug text-slate-700 dark:text-slate-300">
                <strong className="text-indigo-600 dark:text-indigo-400">МИССИЯ:</strong> {ticket}
              </p>
              <p className="text-[11px] leading-snug text-indigo-700 dark:text-indigo-300 font-mono">{ticketGoal}</p>
              <button
                onClick={openHandbook}
                className="group mt-1 px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 dark:border-indigo-500/20 text-[10px] text-indigo-700 dark:text-indigo-300 rounded flex items-center gap-1 w-fit transition-all font-semibold"
              >
                <BookOpen className="w-3 h-3" />
                <span>Теория по теме ({uptime.toFixed(0)}% SLA)</span>
                <ChevronRight className="w-3 h-3 opacity-70" />
              </button>
            </div>
            <button
              id="tour-handbook"
              onClick={openHandbook}
              className="w-[84px] shrink-0 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-600/20 dark:hover:bg-indigo-600/40 text-indigo-700 dark:text-indigo-300 flex flex-col items-center justify-center gap-1 transition-colors border-l border-indigo-500/30"
            >
              <BookMarked className="w-4 h-4" />
              <span className="text-[9px] uppercase tracking-wider font-bold">Справка</span>
            </button>
          </div>
        </div>
      </header>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 dark:bg-[#020617]/80 backdrop-blur-sm p-4 md:p-8"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 shadow-2xl rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col min-h-0 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0f172a] shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-wider">Учебный трек по кибербезопасности</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Выполнено {completedMissions.length} из {MISSIONS.length} интерактивных лабораторий (Сети, Linux, Криптография)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex bg-slate-100 dark:bg-slate-900 rounded-lg p-1 border border-slate-300 dark:border-slate-800">
                  <button
                    onClick={() => setModalTab('levels')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      modalTab === 'levels' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Лаборатории
                  </button>
                  <button
                    onClick={() => setModalTab('roadmap')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      modalTab === 'roadmap' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Map className="w-3.5 h-3.5" />
                    Дорожная карта
                  </button>
                  <button
                    onClick={() => setModalTab('handbook')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      modalTab === 'handbook' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    Справочник
                  </button>
                </div>

                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {modalTab === 'levels' && (
              <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-slate-50 dark:bg-[#020617]/50 min-h-0 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Все реализованные миссии открыты для изучения. Зеленая галочка ставится только после реальной проверки.</span>
                  <button
                    onClick={resetProgress}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center gap-1 text-slate-600 dark:text-slate-300"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Сбросить прогресс
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {COURSE_TRACKS.map((track, idx) => {
                    const Icon = TRACK_ICONS[idx % TRACK_ICONS.length];
                    return (
                      <div
                        key={track.id}
                        className="flex flex-col bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-800 rounded-xl overflow-hidden shadow-md"
                      >
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/50 flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-500/10 rounded-lg">
                              <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{track.title}</h3>
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{track.subtitle}</p>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 shrink-0">
                            {track.badge}
                          </span>
                        </div>

                        <div className="flex flex-col p-3 gap-1.5">
                          {track.missions.map((m) => {
                            const isActive = m.id === activeMissionId;
                            const isDone = completedMissions.includes(m.id);
                            return (
                              <button
                                key={m.id}
                                onClick={() => {
                                  selectMission(m.id);
                                  setIsModalOpen(false);
                                }}
                                className={`flex items-center justify-between p-3 text-left rounded-lg transition-all border ${
                                  isActive
                                    ? 'bg-indigo-100 dark:bg-indigo-600/15 border-indigo-500/40 text-indigo-700 dark:text-indigo-300'
                                    : 'bg-slate-50 dark:bg-slate-900/40 border-transparent hover:bg-slate-200/70 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                <div className="pr-3 min-w-0">
                                  <div className="text-xs font-bold truncate">{m.title}</div>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{m.subtitle}</div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                    {m.project}
                                  </span>
                                  {isDone ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                  ) : (
                                    <PlayCircle className={`w-4 h-4 ${isActive ? 'text-indigo-500' : 'text-slate-400'}`} />
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {modalTab === 'roadmap' && (
              <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-slate-50 dark:bg-[#020617]/50 min-h-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {ROADMAP_MODULES.map((proj) => (
                    <div
                      key={proj.code}
                      className={`p-4 rounded-xl border ${
                        proj.status === 'done'
                          ? 'bg-white dark:bg-[#0f172a] border-emerald-500/40'
                          : 'bg-slate-100/60 dark:bg-slate-900/40 border-slate-300 dark:border-slate-800 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono font-black text-xs text-indigo-600 dark:text-indigo-400">{proj.code}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            proj.status === 'done'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {proj.status === 'done' ? 'В платформе' : 'В планах'}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{proj.title}</div>
                      <div className="text-[11px] text-slate-500 mt-1">{proj.note}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {modalTab === 'handbook' && (
              <div className="flex-1 bg-slate-50 dark:bg-[#020617]/50 relative min-h-0">
                <div className="absolute inset-0">
                  <Handbook initialTopicId={handbookTopic} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
