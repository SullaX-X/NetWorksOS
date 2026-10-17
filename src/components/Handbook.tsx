import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighterOriginal } from 'react-syntax-highlighter';
const SyntaxHighlighter = SyntaxHighlighterOriginal as any;
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { handbookData, handbookCategories } from '../data/handbook';
import { Book, ChevronRight, ChevronDown, Terminal, Network, Route, Server, Shield, Stethoscope, TerminalSquare } from 'lucide-react';
import { cn } from '../utils';

interface HandbookProps {
  initialTopicId?: string | null;
}

const IconMap: Record<string, any> = {
  Terminal, Network, Route, Server, Shield, Stethoscope
};

export default function Handbook({ initialTopicId }: HandbookProps) {
  const [activeTopicId, setActiveTopicId] = useState<string>(initialTopicId || handbookData[0].id);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(
    handbookCategories.map(c => c.id) // all expanded by default
  );

  const activeTopic = handbookData.find(t => t.id === activeTopicId) || handbookData[0];

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  return (
    <div className="flex flex-col md:flex-row h-full min-h-0">
      {/* Sidebar for navigation */}
      <div className="w-full md:w-72 border-r border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] overflow-y-auto shrink-0 flex flex-col">
        <div className="p-5 border-b border-slate-300 dark:border-slate-800/80 shrink-0 bg-white dark:bg-[#0f172a]/50">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest flex items-center gap-3">
            <Book className="w-5 h-5 text-indigo-600 dark:text-indigo-400 drop-shadow-[0_0_8px_rgba(129,140,248,0.5)]" />
            База знаний
          </h3>
          <p className="text-xs text-slate-500 mt-2 font-mono">Cisco IOS Reference Guide</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 custom-scrollbar">
          {handbookCategories.map((category) => {
            const isExpanded = expandedCategories.includes(category.id);
            const topics = handbookData.filter(t => t.categoryId === category.id);
            const Icon = IconMap[category.icon] || Book;
            const hasActiveTopic = topics.some(t => t.id === activeTopicId);
            
            return (
              <div key={category.id} className="flex flex-col mb-1">
                <button
                  onClick={() => toggleCategory(category.id)}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg transition-colors group",
                    hasActiveTopic ? "bg-indigo-900/10" : "bg-slate-200 dark:bg-slate-800/40"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={cn(
                      "p-1.5 rounded-md transition-colors",
                      hasActiveTopic ? "bg-indigo-500/20 text-indigo-600 dark:text-indigo-400" : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:text-slate-300"
                    )}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={cn(
                      "text-sm font-semibold tracking-wide",
                      hasActiveTopic ? "text-indigo-700 dark:text-indigo-300" : "text-slate-700 dark:text-slate-300"
                    )}>
                      {category.title}
                    </span>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  )}
                </button>
                
                {isExpanded && (
                  <div className="mt-1 ml-4 pl-3 border-l border-slate-300 dark:border-slate-800 flex flex-col gap-1 py-1">
                    {topics.map((topic) => {
                      const isActive = activeTopicId === topic.id;
                      return (
                        <button
                          key={topic.id}
                          onClick={() => setActiveTopicId(topic.id)}
                          className={cn(
                            "flex items-center justify-between p-2 text-left text-sm rounded-md transition-all relative overflow-hidden",
                            isActive 
                              ? "bg-indigo-500 dark:bg-indigo-600/10 text-indigo-700 dark:text-indigo-300" 
                              : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 bg-slate-200 dark:bg-slate-800/30"
                          )}
                        >
                          {isActive && (
                            <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                          )}
                          <span className={cn(
                            "truncate pr-2 font-medium",
                            isActive ? "font-semibold" : ""
                          )}>
                            {topic.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-slate-50 dark:bg-[#020617] overflow-y-auto min-h-0 p-8 custom-scrollbar">
        <div className="max-w-4xl mx-auto prose dark:prose-invert prose-slate max-w-none
          prose-pre:bg-[#0f172a] prose-pre:border prose-pre:border-slate-800 prose-pre:shadow-md
          prose-headings:font-bold prose-headings:tracking-tight 
          prose-h1:text-3xl prose-h1:text-slate-900 dark:prose-h1:text-indigo-100 prose-h1:border-b prose-h1:border-slate-200 dark:prose-h1:border-slate-800 prose-h1:pb-4
          prose-h2:text-2xl prose-h2:text-slate-800 dark:prose-h2:text-slate-200 prose-h2:mt-8
          prose-h3:text-lg prose-h3:text-indigo-700 dark:prose-h3:text-indigo-300
          prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-p:leading-relaxed
          prose-li:text-slate-700 dark:prose-li:text-slate-300
          prose-a:text-indigo-600 dark:prose-a:text-indigo-400 hover:prose-a:text-indigo-700 dark:hover:prose-a:text-indigo-300
          
          marker:text-indigo-500"
        >
          <ReactMarkdown
            components={{
              code(props) {
                const {children, className, node, ...rest} = props
                const match = /language-(\w+)/.exec(className || '')
                return match ? (
                  <SyntaxHighlighter
                    {...rest}
                    PreTag="div"
                    children={String(children).replace(/\n$/, '')}
                    language={match[1]}
                    style={vscDarkPlus}
                    customStyle={{
                      margin: 0,
                      background: 'transparent',
                      fontSize: '0.875rem',
                      lineHeight: '1.5',
                    }}
                  />
                ) : (
                  <code {...rest} className={cn("text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 px-1.5 py-0.5 rounded", className)}>
                    {children}
                  </code>
                )
              }
            }}
          >
            {activeTopic.content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
