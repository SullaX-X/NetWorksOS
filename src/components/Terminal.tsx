import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { TerminalSquare } from 'lucide-react';

const highlightSyntax = (text: string) => {
  if (!text) return null;
  const keywords = ['interface', 'int', 'vlan', 'switchport', 'access', 'show'];
  const actions = ['enable', 'en', 'configure', 'conf', 'shutdown', 'shut', 'no', 'exit', 'help'];
  const args = ['terminal', 't', 'fa0/1', 'fa0/2', 'fa0/3', 'fa0/4', '10', '20'];

  return text.split(/(\s+)/).map((word, index) => {
    if (!word.trim()) return <span key={index}>{word}</span>;
    let colorClass = 'text-slate-900 dark:text-slate-100';
    const lower = word.toLowerCase();
    if (keywords.includes(lower)) colorClass = 'text-cyan-700 dark:text-cyan-400';
    else if (actions.includes(lower)) colorClass = 'text-fuchsia-700 dark:text-fuchsia-400';
    else if (args.includes(lower) || !isNaN(Number(lower))) colorClass = 'text-amber-700 dark:text-amber-300';
    return <span key={index} className={colorClass}>{word}</span>;
  });
};

export default function Terminal() {
  const { terminalHistory, processCommand, selectedDevice, cliMode, cliContext, devices, appendTerminal } = useGameStore();
  const [input, setInput] = useState('');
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
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === '?') {
      e.preventDefault();
      if (!selectedDevice) return;
      
      const cmdsByMode: Record<string, string[]> = {
        'exec': ['enable', 'ping', 'traceroute', 'format flash:', 'vlan database', 'help'],
        'priv': ['configure terminal', 'show vlan', 'show interfaces', 'show interfaces trunk', 'show running-config', 'show ip interface brief', 'show ip route', 'format flash:', 'vlan database', 'exit', 'help', 'ping', 'traceroute', 'write memory'],
        'config': ['interface fastEthernet 0/1', 'interface fastEthernet 0/2', 'interface fastEthernet 0/3', 'interface fastEthernet 0/4', 'interface fastEthernet 0/24', 'interface gigabitEthernet 0/0', 'interface gigabitEthernet 0/1', 'interface range', 'vlan 10', 'vlan 20', 'vlan 30', 'vlan 40', 'spanning-tree mode pvst', 'spanning-tree vlan 1 root primary', 'spanning-tree vlan 1 priority 4096', 'ip route', 'router ospf', 'ip dhcp pool', 'access-list', 'hostname', 'enable secret', 'line console 0', 'exit'],
        'config-vlan': ['name', 'exit'],
        'config-if': ['switchport mode access', 'switchport mode trunk', 'switchport access vlan', 'switchport trunk allowed vlan', 'switchport trunk native vlan', 'switchport trunk encapsulation dot1q', 'switchport port-security', 'channel-group', 'spanning-tree portfast', 'spanning-tree mode pvst', 'no shutdown', 'shutdown', 'ip address', 'description', 'speed', 'duplex', 'ip access-group', 'ip nat inside', 'ip nat outside', 'exit'],
        'config-router': ['network', 'default-information originate', 'exit']
      };

      const available = cmdsByMode[cliMode] || [];
      const current = input.toLowerCase();
      
      appendTerminal('input', `${prompt} ${input}?`);
      
      const matches = available.filter(c => c.startsWith(current));
      
      if (matches.length > 0) {
        const nextWords = Array.from(new Set(matches.map(m => {
          const rem = m.substring(current.length);
          if (rem.startsWith(' ')) {
             return rem.trim().split(' ')[0];
          }
          const space = rem.indexOf(' ');
          return space !== -1 ? rem.substring(0, space) : rem;
        }))).filter(Boolean);
        
        appendTerminal('output', nextWords.join('  '));
      } else {
        appendTerminal('output', '% Unrecognized command');
      }
    } else if (e.key === 'Enter') {
      if (!selectedDevice) {
        appendTerminal('error', 'Ошибка: Сначала выберите устройство на карте.');
      } else {
        processCommand(input);
      }
      setInput('');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (!selectedDevice || !input) return;

            const cmdsByMode: Record<string, string[]> = {
        'exec': ['enable', 'ping', 'traceroute', 'format flash:', 'vlan database', 'help'],
        'priv': ['configure terminal', 'show vlan', 'show interfaces', 'show interfaces trunk', 'show running-config', 'show ip interface brief', 'show ip route', 'format flash:', 'vlan database', 'exit', 'help', 'ping', 'traceroute', 'write memory'],
        'config': ['interface fastEthernet 0/1', 'interface fastEthernet 0/2', 'interface fastEthernet 0/3', 'interface fastEthernet 0/4', 'interface fastEthernet 0/24', 'interface gigabitEthernet 0/0', 'interface gigabitEthernet 0/1', 'interface range', 'vlan 10', 'vlan 20', 'vlan 30', 'vlan 40', 'spanning-tree mode pvst', 'spanning-tree vlan 1 root primary', 'spanning-tree vlan 1 priority 4096', 'ip route', 'router ospf', 'ip dhcp pool', 'access-list', 'hostname', 'enable secret', 'line console 0', 'exit'],
        'config-vlan': ['name', 'exit'],
        'config-if': ['switchport mode access', 'switchport mode trunk', 'switchport access vlan', 'switchport trunk allowed vlan', 'switchport trunk native vlan', 'switchport trunk encapsulation dot1q', 'switchport port-security', 'channel-group', 'spanning-tree portfast', 'spanning-tree mode pvst', 'no shutdown', 'shutdown', 'ip address', 'description', 'speed', 'duplex', 'ip access-group', 'ip nat inside', 'ip nat outside', 'exit'],
        'config-router': ['network', 'default-information originate', 'exit']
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
          const remainingToComplete = prefix.substring(current.length);
          const nextSpaceIdx = remainingToComplete.indexOf(' ');
          
          if (nextSpaceIdx !== -1) {
            // Дополняем только до следующего пробела (включая его)
            setInput(input + remainingToComplete.substring(0, nextSpaceIdx + 1));
          } else {
            // Конец известного префикса
            let added = remainingToComplete;
            if (matches.length === 1 && matches[0] === prefix) {
              added += ' ';
            }
            setInput(input + added);
          }
        } else if (matches.length > 1) {
          // Показываем варианты следующего слова
          const nextWords = Array.from(new Set(matches.map(m => {
            const rem = m.substring(current.length);
            const space = rem.indexOf(' ');
            return space !== -1 ? m.substring(0, current.length + space) : m;
          })));
          appendTerminal('output', nextWords.join('  '));
        }
      }
    }
  };



  return (
    <div 
      id="tour-terminal" className="relative w-full h-full bg-slate-50 dark:bg-[#020617] flex flex-col font-mono text-sm shadow-inner cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      <div id="tour-terminal-anchor" className="absolute top-[30%] left-1/2 w-1 h-1 pointer-events-none" />
      <div className="h-10 bg-white dark:bg-[#0f172a] px-4 flex items-center justify-between shrink-0 border-b border-slate-300 dark:border-slate-800">
        <div className="flex gap-2 w-24">
          <div className="w-3 h-3 rounded-full bg-rose-500/80 border border-rose-500"></div>
          <div className="w-3 h-3 rounded-full bg-amber-500/80 border border-amber-500"></div>
          <div className="w-3 h-3 rounded-full bg-emerald-500/80 border border-emerald-500"></div>
        </div>
        <span className="text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-widest flex-1 text-center text-[10px]">
          Консоль терминала {dev ? `— ${dev.name}` : ''}
        </span>
        <div className="w-24 text-right">
          {dev ? (
            <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[10px] uppercase tracking-widest">Connected</span>
          ) : (
            <span className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">Offline</span>
          )}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 text-slate-700 dark:text-slate-300 space-y-1.5 leading-relaxed tracking-wide">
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
              {line.type === 'error' && <span className="text-rose-400">{line.text}</span>}
              {line.type === 'success' && <span className="text-emerald-600 dark:text-emerald-400 font-bold">{line.text}</span>}
            </div>
          );
        })}
        <div ref={endOfHistoryRef} />
      </div>

      <div className="min-h-[3.5rem] pb-4 flex items-center px-6 bg-transparent shrink-0">
        <div className="flex items-center gap-2 w-full">
          <span className={dev ? "text-indigo-600 dark:text-indigo-400 font-bold whitespace-nowrap" : "text-slate-500 font-bold whitespace-nowrap"}>
            {prompt}
          </span>
          <div className="relative flex-1 h-6 flex items-center">
            <div className="absolute inset-0 pointer-events-none whitespace-pre font-mono flex items-center">
              {input ? highlightSyntax(input) : (
                <span className="text-slate-700">{dev ? "" : "Выберите устройство на карте..."}</span>
              )}
            </div>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full h-full bg-transparent text-transparent caret-slate-900 dark:caret-slate-100 outline-none font-mono m-0 p-0 border-none leading-none"
              autoFocus
              autoComplete="off"
              spellCheck="false"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
