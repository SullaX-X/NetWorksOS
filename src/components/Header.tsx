import { useState, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { Activity, BookOpen, Network, ShieldCheck, Lock, ChevronRight, CheckCircle2, LockKeyhole, Route, X, PlayCircle, BookMarked, GraduationCap, Sun, Moon } from 'lucide-react';
import Handbook from './Handbook';

// Structured glossary definition
const COURSE_MODULES = [
  {
    id: 'module-1',
    title: 'Уровень 1: Основы коммутации',
    description: 'Изучите основы работы коммутаторов уровня доступа, создание изолированных широковещательных доменов и устранение петель.',
    icon: Network,
    chapters: [
      { id: 1, title: 'Глава 1: Базовая настройка и VLAN' },
      { id: 2, title: 'Глава 2: Trunk-порты и Inter-VLAN' },
      { id: 3, title: 'Глава 3: Spanning Tree Protocol (STP)' },
    ]
  },
  {
    id: 'module-2',
    title: 'Уровень 2: Маршрутизация',
    description: 'Настройте обмен трафиком между различными сетями с помощью статических маршрутов и протоколов динамической маршрутизации.',
    icon: Route,
    chapters: [
      { id: 4, title: 'Глава 4: Статическая маршрутизация' },
      { id: 5, title: 'Глава 5: Динамическая маршрутизация (OSPF)' },
    ]
  },
  {
    id: 'module-3',
    title: 'Уровень 3: Безопасность и службы',
    description: 'Защитите периметр сети с помощью списков контроля доступа и настройте службы трансляции адресов.',
    icon: ShieldCheck,
    chapters: [
      { id: 6, title: 'Глава 6: Списки контроля доступа (ACL)' },
      { id: 7, title: 'Глава 7: NAT и службы (DHCP, DNS)' },
    ]
  },
  {
    id: 'module-4',
    title: 'Уровень 4: Продвинутый сетевой детектив',
    description: 'Основы сетей. Часть 3. Практические мини-проекты: VLAN Hopping, EtherChannel, OSPF и отказоустойчивость HSRP.',
    icon: GraduationCap,
    chapters: [
      { id: 8, title: 'Мини-проект 1: Иллюзия пространства' },
      { id: 9, title: 'Мини-проект 2: Толстая труба' },
      { id: 10, title: 'Мини-проект 3: Живая карта сети' },
      { id: 11, title: 'Мини-проект 4: Бессмертный Шлюз' },
    ]
  }
];

export default function Header() {
  const { currentChapter, maxChapterUnlocked, loadChapter, uptime, ticket, ticketGoal, theme, toggleTheme } = useGameStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'levels' | 'handbook'>('levels');
  const [handbookTopic, setHandbookTopic] = useState<string | null>(null);

  // Prevent scrolling on body when modal is open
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

      const getTopicForChapter = (chapter: number) => {
    if (chapter === 1) return 'vlan';
    if (chapter === 2) return 'trunk';
    if (chapter === 3) return 'stp';
    if (chapter === 4) return 'static-routing';
    if (chapter === 5) return 'ospf';
    if (chapter === 6) return 'acl';
    if (chapter === 7) return 'nat';
    if (chapter === 8) return 'advanced-vlan';
    if (chapter === 9) return 'advanced-etherchannel';
    if (chapter === 10) return 'advanced-ospf';
    if (chapter === 11) return 'advanced-hsrp';
    return 'cli-modes';
  };

  const openHandbook = () => {
    setHandbookTopic(getTopicForChapter(currentChapter));
    setModalTab('handbook');
    setIsModalOpen(true);
  };
  const getChapterStatus = (chapterId: number) => {
    if (chapterId === currentChapter) return 'active';
    if (chapterId <= (maxChapterUnlocked || 1)) return 'completed';
    return 'locked';
  };

  return (
    <>
      <header className="h-24 bg-white dark:bg-[#0f172a] border-b border-slate-300 dark:border-slate-800 flex items-center px-6 justify-between shrink-0 shadow-2xl z-10">
        <div>
          <div 
            className="group flex items-center gap-4 cursor-pointer bg-slate-100/50 hover:bg-slate-200/50 border border-slate-200 hover:border-indigo-300 dark:border-transparent dark:hover:border-indigo-500/50 dark:bg-slate-800/50 dark:hover:bg-slate-800 shadow-sm hover:shadow-md dark:shadow-none p-2 -ml-2 rounded-xl transition-all hover:-translate-y-0.5 active:translate-y-0"
            id="tour-course-progress" onClick={() => setIsModalOpen(true)}
          >
            <div className="w-10 h-10 bg-indigo-500 dark:bg-indigo-600 rounded-lg flex items-center justify-center border border-indigo-400 shrink-0 shadow-[0_0_15px_rgba(79,70,229,0.3)]">
              <Activity className="w-5 h-5 text-slate-900 dark:text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white uppercase flex items-center gap-2">
                Network Odyssey
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <BookOpen className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-mono tracking-widest uppercase font-bold group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors">
                  Программа курса (Глава {currentChapter})
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button onClick={toggleTheme} className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-white transition-colors border border-slate-300 dark:border-slate-700">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <div id="tour-uptime" className="flex flex-col items-end">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Аптайм</span>
            <span className={`font-mono text-lg font-bold leading-tight ${uptime < 100 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {uptime.toFixed(2)}%
            </span>
          </div>
          <div className="w-[450px] h-[72px] bg-slate-100 dark:bg-slate-900/50 rounded border border-slate-300 dark:border-slate-700/50 flex overflow-hidden">
          <div id="tour-task" className="flex-1 p-2 overflow-y-auto custom-scrollbar flex flex-col gap-1 pr-2">
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <strong className="text-indigo-600 dark:text-indigo-400">ЗАДАЧА:</strong> {ticket}
            </p>
            <p className="text-[11px] leading-relaxed text-indigo-700 dark:text-indigo-300 font-mono">
              {ticketGoal}
            </p>
            <button onClick={openHandbook} className="group mt-2 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 hover:border-indigo-300 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 dark:border-indigo-500/20 dark:hover:border-indigo-500/40 text-[10px] text-indigo-700 dark:text-indigo-300 rounded-md flex items-center gap-1.5 w-fit transition-all font-semibold shadow-sm">
              <BookOpen className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>Читать теорию по этой теме</span>
              <ChevronRight className="w-3 h-3 -ml-0.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
          <button 
            id="tour-handbook" onClick={openHandbook}
            className="w-[84px] shrink-0 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-600/20 dark:hover:bg-indigo-600/40 text-indigo-700 dark:text-indigo-300 flex flex-col items-center justify-center gap-1 transition-colors border-l border-indigo-500/30"
          >
            <BookMarked className="w-4 h-4" />
            <span className="text-[9px] uppercase tracking-wider font-bold">Справка</span>
          </button>
        </div>
        </div>
      </header>

      {/* Full Screen Course Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 dark:bg-[#020617]/80 backdrop-blur-sm p-4 md:p-8">
          <div 
            className="bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 shadow-2xl rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col min-h-0 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0f172a] shrink-0">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-wider">Карьера инженера</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Обучение и справочные материалы</p>
                  </div>
                </div>
                
                {/* Tabs */}
                <div className="hidden md:flex bg-slate-100 dark:bg-slate-900 rounded-lg p-1 border border-slate-300 dark:border-slate-800 ml-8">
                  <button
                    onClick={() => setModalTab('levels')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                      modalTab === 'levels' 
                        ? 'bg-indigo-500 text-white shadow-md' 
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    Уровни
                  </button>
                  <button
                    onClick={() => setModalTab('handbook')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                      modalTab === 'handbook' 
                        ? 'bg-indigo-500 text-white shadow-md' 
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <BookMarked className="w-4 h-4" />
                    Справочник
                  </button>
                </div>
              </div>
              
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-2 bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all shadow-sm"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            {/* Modal Content - Modules Grid */}
            {modalTab === 'levels' ? (
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-slate-50 dark:bg-[#020617]/50 min-h-0">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {COURSE_MODULES.map((module) => {
                  const Icon = module.icon;
                  return (
                    <div key={module.id} className="flex flex-col bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-800 rounded-xl overflow-hidden shadow-lg">
                      {/* Module Header */}
                      <div className="p-5 border-b border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/50 relative overflow-hidden">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
                        <div className="flex items-center gap-3 mb-3 relative z-10">
                          <div className="p-2 bg-slate-200 dark:bg-slate-800 rounded-lg shadow-inner">
                            <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          </div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider leading-tight">{module.title}</h3>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed relative z-10">{module.description}</p>
                      </div>
                      
                      {/* Module Chapters */}
                      <div className="flex flex-col p-3 gap-1">
                        {module.chapters.map((chapter) => {
                          const status = getChapterStatus(chapter.id);
                          return (
                            <button
                              key={chapter.id}
                              className={`flex items-center justify-between p-3 text-left text-sm rounded-lg transition-all border
                                ${status === 'active' ? 'cursor-pointer bg-indigo-100 dark:bg-indigo-600/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300 shadow-[inset_0_0_15px_rgba(79,70,229,0.1)] hover:bg-indigo-200 dark:hover:bg-indigo-600/20' : ''}
                                ${status === 'completed' ? 'cursor-pointer bg-transparent border-transparent text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-slate-800/50 hover:bg-slate-300 dark:hover:bg-slate-700' : ''}
                                ${status === 'locked' ? 'bg-transparent border-transparent text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-70' : ''}
                              `}
                              disabled={status === 'locked'}
                              onClick={() => {
                                if (status === 'completed' || status === 'active') {
                                  loadChapter(chapter.id);
                                  setIsModalOpen(false);
                                }
                              }}
                            >
                              <span className="truncate pr-4 font-medium">{chapter.title}</span>
                              {status === 'completed' && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                              {status === 'active' && <PlayCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                              {status === 'locked' && <LockKeyhole className="w-4 h-4 text-slate-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            ) : (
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
