import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { Volume2, VolumeX, Trash2, HelpCircle, ArrowUp, ArrowDown, Send } from 'lucide-react';
import { soundManager } from '../utils/audio';

const highlightSyntax = (text: string) => {
  if (!text) return null;
  const keywords = ['interface', 'int', 'vlan', 'switchport', 'access', 'show', 'sh', 'ip', 'route', 'ping', 'do'];
  const actions = ['enable', 'en', 'configure', 'conf', 'shutdown', 'shut', 'no', 'exit', 'help', 'clear', 'cls', 'wr'];
  const args = ['terminal', 't', 'fa0/1', 'fa0/2', 'fa0/3', 'fa0/4', '10', '20', 'trunk', 'mode', 'brief', 'br'];

  return text.split(/(\s+)/).map((word, index) => {
    if (!word.trim()) return <span key={index}>{word}</span>;
    let colorClass = 'text-slate-900 dark:text-slate-100';
    const lower = word.toLowerCase();
    if (keywords.includes(lower)) colorClass = 'text-cyan-700 dark:text-cyan-400 font-semibold';
    else if (actions.includes(lower)) colorClass = 'text-fuchsia-700 dark:text-fuchsia-400 font-semibold';
    else if (args.includes(lower) || !isNaN(Number(lower))) colorClass = 'text-amber-700 dark:text-amber-300 font-semibold';
    return <span key={index} className={colorClass}>{word}</span>;
  });
};

const getQuickShortcuts = (mode: string) => {
  switch (mode) {
    case 'exec':
      return ['enable', 'ping', 'help', 'clear'];
    case 'priv':
      return ['conf t', 'sh ip int br', 'sh vlan', 'sh run', 'sh mac-address-table', 'wr', 'exit'];
    case 'config':
      return ['interface fa0/1', 'interface fa0/2', 'vlan 10', 'vlan 20', 'do sh ip int br', 'do sh run', 'exit'];
    case 'config-vlan':
      return ['name VLAN10', 'exit'];
    case 'config-if':
      return ['no shut', 'shut', 'switchport mode access', 'switchport access vlan 10', 'switchport mode trunk', 'do sh run', 'exit'];
    case 'config-router':
      return ['network 10.0.0.0 0.0.0.255 area 0', 'exit'];
    default:
      return ['enable', 'help'];
  }
};

export default function Terminal() {
  const {
    terminalHistory,
    processCommand,
    selectedDevice,
    cliMode,
    devices,
    appendTerminal,
    commandHistory,
    soundEnabled,
    toggleSound
  } = useGameStore();

  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const endOfHistoryRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endOfHistoryRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalHistory]);

  const dev = devices.find(d => d.id === selectedDevice);
  let prompt = 'NetworkOS>';
  if (dev) {
    prompt = `${dev.name}>`;
    if (cliMode === 'priv') prompt = `${dev.name}#`;
    else if (cliMode === 'config') prompt = `${dev.name}(config)#`;
    else if (cliMode === 'config-vlan') prompt = `${dev.name}(config-vlan)#`;
    else if (cliMode === 'config-if') prompt = `${dev.name}(config-if)#`;
    else if (cliMode === 'config-router') prompt = `${dev.name}(config-router)#`;
  }

  const triggerContextualHelp = () => {
    if (!selectedDevice) {
      appendTerminal('error', '% Сначала выберите устройство на карте.');
      return;
    }

    const cmdsByMode: Record<string, string[]> = {
      'exec': ['enable', 'ping <ip>', 'clear', 'help'],
      'priv': ['configure terminal', 'show vlan', 'show interfaces', 'show interfaces trunk', 'show running-config', 'show ip interface brief', 'show mac address-table', 'show ip route', 'ping <target>', 'write memory', 'exit', 'clear'],
      'config': ['interface <port>', 'vlan <id>', 'spanning-tree mode pvst', 'ip route <net> <mask> <hop>', 'router ospf <id>', 'access-list', 'do <show cmd>', 'exit'],
      'config-vlan': ['name <vlan_name>', 'exit'],
      'config-if': ['switchport mode access', 'switchport mode trunk', 'switchport access vlan <id>', 'switchport trunk allowed vlan <id>', 'switchport trunk native vlan <id>', 'no shutdown', 'shutdown', 'do <show cmd>', 'exit'],
      'config-router': ['network <net> <wildcard> area <id>', 'exit']
    };

    const available = cmdsByMode[cliMode] || [];
    appendTerminal('input', `${prompt} ?`);
    appendTerminal('output', `Доступные команды в текущем режиме:\n  ` + available.join('\n  '));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIndex = historyIndex + 1 < commandHistory.length ? historyIndex + 1 : historyIndex;
      setHistoryIndex(nextIndex);
      setInput(commandHistory[nextIndex]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === '?') {
      e.preventDefault();
      triggerContextualHelp();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!selectedDevice) {
        appendTerminal('error', 'Ошибка: Сначала выберите устройство на карте.');
      } else {
        processCommand(input);
      }
      setInput('');
      setHistoryIndex(-1);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (!selectedDevice || !input) return;

      const cmdsByMode: Record<string, string[]> = {
        'exec': ['enable', 'ping', 'clear', 'help'],
        'priv': ['configure terminal', 'show vlan', 'show interfaces', 'show interfaces trunk', 'show running-config', 'show ip interface brief', 'show mac address-table', 'show ip route', 'ping', 'write memory', 'exit', 'clear'],
        'config': ['interface fastEthernet 0/1', 'interface fastEthernet 0/2', 'interface fastEthernet 0/3', 'interface fastEthernet 0/4', 'interface fastEthernet 0/24', 'interface gigabitEthernet 0/0', 'interface gigabitEthernet 0/1', 'vlan 10', 'vlan 20', 'spanning-tree mode pvst', 'ip route', 'router ospf', 'do show run', 'do show ip int br', 'exit'],
        'config-vlan': ['name', 'exit'],
        'config-if': ['switchport mode access', 'switchport mode trunk', 'switchport access vlan 10', 'switchport access vlan 20', 'switchport trunk native vlan', 'no shutdown', 'shutdown', 'do show run', 'exit'],
        'config-router': ['network', 'exit']
      };

      const available = cmdsByMode[cliMode] || [];
      const current = input.toLowerCase();
      const matches = available.filter(c => c.startsWith(current));

      if (matches.length > 0) {
        let prefix = matches[0];
        for (let i = 1; i < matches.length; i++) {
          let j = 0;
          while (j < prefix.length && j < matches[i].length && prefix[j] === matches[i][j]) {
            j++;
          }
          prefix = prefix.substring(0, j);
        }

        if (prefix.length > current.length) {
          setInput(prefix + (matches.length === 1 ? ' ' : ''));
        } else if (matches.length > 1) {
          appendTerminal('output', matches.join('  '));
        }
      }
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      soundManager.playKeyClick();
    }
  };

  const handleExecuteShortcut = (cmd: string) => {
    if (!selectedDevice) {
      appendTerminal('error', 'Ошибка: Сначала выберите устройство на карте.');
      return;
    }
    processCommand(cmd);
    inputRef.current?.focus();
  };

  const quickShortcuts = getQuickShortcuts(cliMode);

  return (
    <div 
      id="tour-terminal"
      className="relative w-full h-full bg-slate-50 dark:bg-[#020617] flex flex-col font-mono text-sm shadow-inner cursor-text select-text"
      onClick={() => inputRef.current?.focus()}
    >
      <div id="tour-terminal-anchor" className="absolute top-[30%] left-1/2 w-1 h-1 pointer-events-none" />
      
      {/* Terminal Title Bar */}
      <div className="h-10 bg-white dark:bg-[#0f172a] px-4 flex items-center justify-between shrink-0 border-b border-slate-200 dark:border-slate-800 select-none">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500/80 border border-rose-500"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80 border border-amber-500"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80 border border-emerald-500"></div>
          </div>
          <span className="text-slate-500 dark:text-slate-400 font-semibold tracking-wider text-[11px] ml-2">
            Cisco IOS Console {dev ? `— ${dev.name}` : ''}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleSound();
            }}
            title={soundEnabled ? 'Звук включен (кликните чтобы отключить)' : 'Звук выключен'}
            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-500" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              processCommand('clear');
            }}
            title="Очистить терминал"
            className="p-1 rounded text-slate-400 hover:text-rose-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <div className="text-right">
            {dev ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Connected
              </span>
            ) : (
              <span className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">
                Offline
              </span>
            )}
          </div>
        </div>
      </div>
      
      {/* Terminal History */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 text-slate-700 dark:text-slate-300 space-y-1.5 leading-relaxed tracking-wide font-mono text-xs">
        {terminalHistory.map((line) => {
          if (line.type === 'input') {
            const splitIndex = Math.max(line.text.indexOf('>'), line.text.indexOf('#'));
            if (splitIndex !== -1) {
              const p = line.text.substring(0, splitIndex + 1);
              const c = line.text.substring(splitIndex + 1);
              return (
                <div key={line.id} className="whitespace-pre-wrap">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">{p}</span>
                  {highlightSyntax(c)}
                </div>
              );
            }
          }
          return (
            <div key={line.id} className="whitespace-pre-wrap">
              {line.type === 'system' && <span className="text-slate-500 italic">{line.text}</span>}
              {line.type === 'input' && <span className="text-slate-900 dark:text-slate-100">{line.text}</span>}
              {line.type === 'output' && <span className="text-slate-700 dark:text-slate-300">{line.text}</span>}
              {line.type === 'error' && <span className="text-rose-500 font-semibold">{line.text}</span>}
              {line.type === 'success' && <span className="text-emerald-600 dark:text-emerald-400 font-bold">{line.text}</span>}
            </div>
          );
        })}
        <div ref={endOfHistoryRef} />
      </div>

      {/* Quick Cisco Snippets Drawer */}
      <div className="px-4 py-2 bg-slate-100/70 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto custom-scrollbar select-none">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
          Чипы:
        </span>
        <div className="flex items-center gap-1.5">
          {quickShortcuts.map((shortcut) => (
            <button
              key={shortcut}
              onClick={(e) => {
                e.stopPropagation();
                handleExecuteShortcut(shortcut);
              }}
              className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-300 dark:border-slate-700 text-[10px] font-mono shrink-0 shadow-2xs transition-all active:scale-95"
            >
              {shortcut}
            </button>
          ))}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            triggerContextualHelp();
          }}
          className="ml-auto px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 text-[10px] font-semibold shrink-0 flex items-center gap-1"
        >
          <HelpCircle className="w-3 h-3" />
          <span>? Справка</span>
        </button>
      </div>

      {/* Command Input Bar */}
      <div className="min-h-[3.2rem] px-5 py-2 flex items-center bg-white dark:bg-[#020617] border-t border-slate-200 dark:border-slate-800/60 shrink-0">
        <div className="flex items-center gap-2 w-full">
          <span className={dev ? "text-indigo-600 dark:text-indigo-400 font-bold whitespace-nowrap text-xs" : "text-slate-500 font-bold whitespace-nowrap text-xs"}>
            {prompt}
          </span>
          <div className="relative flex-1 h-6 flex items-center font-mono">
            <div className="absolute inset-0 pointer-events-none whitespace-pre flex items-center text-xs">
              {input ? highlightSyntax(input) : (
                <span className="text-slate-400 italic text-[11px]">
                  {dev ? 'Введите команду Cisco IOS (или нажмите Tab / ?)...' : 'Сначала выберите устройство на карте топологии...'}
                </span>
              )}
            </div>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full h-full bg-transparent text-transparent caret-indigo-600 dark:caret-indigo-400 outline-none font-mono m-0 p-0 border-none leading-none text-xs"
              autoFocus
              autoComplete="off"
              spellCheck="false"
            />
          </div>
          <button
            onClick={() => {
              if (input) {
                processCommand(input);
                setInput('');
              }
            }}
            disabled={!input.trim()}
            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-30 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
