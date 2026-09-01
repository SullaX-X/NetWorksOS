import React, { useMemo, useState, useEffect } from 'react';
import { ReactFlow, Background, Controls, Node, Edge, Position, Handle } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useGameStore } from '../store/useGameStore';
import { chapters } from '../data/chapters';
import { Router, Server, Monitor, CircleDot, Lightbulb, X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

// Custom Node Component
const CustomNode = ({ data, selected }: any) => {
  const { type, name, isOnline, ports } = data;
  
  const Icon = type === 'router' ? Router : type === 'switch' ? Server : Monitor;
  
  return (
    <div className={cn(
      "w-28 h-32 rounded-xl flex flex-col items-center justify-center gap-2 transition-all relative bg-white dark:bg-[#0a0a0a]",
      isOnline 
        ? "border-2 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]" 
        : "border-2 border-slate-300 dark:border-slate-600 shadow-[0_0_20px_rgba(71,85,105,0.3)]",
      selected && "ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-900 scale-105"
    )}>
      {ports && ports.map((port: any) => {
        return (
          <React.Fragment key={port.id}>
            <Handle 
              id={port.id}
              type="source" 
              position={Position.Top} 
              className="!opacity-0 !w-1 !h-1 absolute"
              style={{ top: '50%', left: '50%' }}
            />
            <Handle 
              id={port.id}
              type="target" 
              position={Position.Top} 
              className="!opacity-0 !w-1 !h-1 absolute"
              style={{ top: '50%', left: '50%' }}
            />
          </React.Fragment>
        );
      })}
      
      <div className={cn(
        "p-2 rounded-lg",
        isOnline ? "text-emerald-500" : "text-slate-500"
      )}>
        <Icon className="w-8 h-8" />
      </div>
      
      <span className="text-xs font-bold text-slate-900 dark:text-white uppercase text-center leading-tight px-1">
        {name}
      </span>
      
      <div className={cn(
        "px-2 py-0.5 rounded text-[9px] font-bold tracking-wider mt-1 border",
        isOnline ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-500 border-emerald-200 dark:border-emerald-900/50" : "bg-slate-100 dark:bg-slate-900/50 text-slate-500 border-slate-300 dark:border-slate-700/50"
      )}>
        {isOnline ? "ONLINE" : "OFFLINE"}
      </div>
    </div>
  );
};

const nodeTypes = { custom: CustomNode };

export default function NetworkMap() {
  const { theme, currentChapter, devices, cables, selectedDevice, selectDevice, updateDevicePosition } = useGameStore();
  const [isPlanOpen, setIsPlanOpen] = useState(false);
  
  useEffect(() => {
    setIsPlanOpen(false);
  }, [currentChapter]);

  const nodes: Node[] = useMemo(() => {
    return devices.map((d) => {
      // Determine if node is online
      let isOnline = true;
      if (d.type === 'pc') {
        const cable = cables.find(c => c.target === d.id);
        if (cable) {
          const switchDev = devices.find(sd => sd.id === cable.source);
          if (switchDev) {
            const sPort = switchDev.ports[cable.sourcePort];
            if (sPort?.state === 'down') isOnline = false;
          }
        } else {
          isOnline = false;
        }
      }
      
      return {
        id: d.id,
        type: 'custom',
        position: d.position,
        data: { type: d.type, name: d.name, isOnline, ports: Object.values(d.ports) },
        selected: d.id === selectedDevice,
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
      };
    });
  }, [devices, cables, selectedDevice]);

  const edges: Edge[] = useMemo(() => {
    return cables.map((c) => {
      // Determine link color based on port states and vlans
      const sourceDev = devices.find(d => d.id === c.source);
      const targetDev = devices.find(d => d.id === c.target);
      
      const isDark = theme === 'dark';
      let strokeColor = isDark ? '#334155' : '#94a3b8';
      let strokeWidth = 2;
      let animated = false;
      let dashArray = undefined;

      if (sourceDev && targetDev) {
        const sPort = sourceDev.ports[c.sourcePort];
        const tPort = targetDev.ports[c.targetPort];

        if (sPort?.state === 'down' || tPort?.state === 'down') {
           strokeColor = isDark ? '#475569' : '#cbd5e1';
           strokeWidth = 2;
           // user wanted something grey/solid or grey/dashed? We can keep it dashed or solid, screenshot is solid red for offline, but our prompt asked for grey. Let's just make it grey. I'll make it solid grey to match offline PC.
           dashArray = undefined; 
        } else {
          dashArray = '5 5'; // Always dashed when active
          // If it's up, determine color by VLAN or default green
          if (sPort?.mode === 'trunk' || tPort?.mode === 'trunk') {
             strokeColor = isDark ? '#f59e0b' : '#d97706'; // amber-500 / amber-600
             strokeWidth = 3;
             dashArray = undefined;
             animated = true;
          }
          else if (sPort?.vlan === 10) {
             strokeColor = isDark ? '#3b82f6' : '#2563eb'; // blue-500 / blue-600
             animated = true;
          }
          else if (sPort?.vlan === 20) {
             strokeColor = isDark ? '#8b5cf6' : '#7c3aed'; // purple-500 / purple-600
             animated = true;
          }
          else {
             strokeColor = isDark ? '#10b981' : '#059669'; // emerald-500 / emerald-600
             animated = true;
          }
        }
      }

      return {
        id: c.id,
        source: c.source,
        target: c.target,
        sourceHandle: c.sourcePort,
        targetHandle: c.targetPort,
        type: 'straight',
        animated: animated,
        label: c.sourcePort,
        labelStyle: { fill: isDark ? strokeColor : '#475569', fontWeight: 700, fontSize: 10, fontFamily: 'monospace' },
        labelBgStyle: { fill: isDark ? '#0a0a0a' : '#f8fafc', fillOpacity: 0.8 },
        labelBgPadding: [4, 2],
        labelBgBorderRadius: 4,
        style: dashArray ? { stroke: strokeColor, strokeWidth, strokeDasharray: dashArray } : { stroke: strokeColor, strokeWidth },
      };
    });
  }, [cables, devices, theme]);

  const onNodesChange = (changes: any) => {
    changes.forEach((change: any) => {
      if (change.type === 'position' && change.position) {
        updateDevicePosition(change.id, change.position);
      }
    });
  };

  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    selectDevice(node.id);
  };

  const onPaneClick = () => {
    selectDevice(null);
  };

  return (
    <div id="tour-network-map" className="w-full h-full bg-transparent relative">
      {chapters[currentChapter]?.actionPlan && chapters[currentChapter].actionPlan.length > 0 && (
        <div className="absolute top-6 left-6 z-10 pointer-events-auto">
          {!isPlanOpen ? (
            <button
              onClick={() => setIsPlanOpen(true)}
              className="flex items-center gap-2 bg-white dark:bg-[#0f172a]/95 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 hover:border-indigo-500/50 rounded-xl shadow-2xl p-3 transition-all text-indigo-700 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-indigo-200"
            >
              <div className="p-1.5 bg-indigo-500/20 rounded-md">
                <Lightbulb className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider">Нужна подсказка?</span>
            </button>
          ) : (
            <div className="w-80 bg-white dark:bg-[#0f172a]/95 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 rounded-xl shadow-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-slate-300 dark:border-slate-700/50 pb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-500/20 rounded-md">
                    <CircleDot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">План действий</h3>
                </div>
                <button onClick={() => setIsPlanOpen(false)} className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-white transition-colors p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
          <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
            {chapters[currentChapter].actionPlan.map((plan, i) => (
              <div key={i} className="flex gap-2 text-xs">
                <div className="w-5 h-5 shrink-0 rounded bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 mt-0.5">
                  {i + 1}
                </div>
                <div className="flex flex-col gap-1 w-full">
                  <span className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{plan.step}</span>
                  {plan.cmd && (
                    <div className="bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800/80 p-2 rounded-md mt-1 w-full overflow-hidden">
                      <code className="text-emerald-600 dark:text-emerald-400 text-[10px] font-mono whitespace-pre-line leading-relaxed">{plan.cmd}</code>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
            </div>
          )}
        </div>
      )}
      <div id="tour-map-anchor" className="absolute top-1/2 left-1/2 w-1 h-1 pointer-events-none" />
      <ReactFlow colorMode={theme === "dark" ? "dark" : "light"} style={{ backgroundColor: "transparent" }}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onNodesChange={onNodesChange}
        fitView
        className="touch-none"
        proOptions={{ hideAttribution: true }}
      >
        <Controls position="bottom-right" />
      </ReactFlow>

      <div className="absolute bottom-6 left-6 flex flex-wrap gap-3 pointer-events-none z-10">
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-full text-[10px]">
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
          <span className="text-slate-600 dark:text-slate-400">АКТИВЕН</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-full text-[10px]">
          <div className="w-2 h-2 rounded-full bg-slate-500"></div>
          <span className="text-slate-600 dark:text-slate-400">ОТКЛЮЧЕН</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-full text-[10px]">
          <div className="w-2 h-2 rounded-full bg-amber-500"></div>
          <span className="text-slate-600 dark:text-slate-400">STP БЛОК</span>
        </div>
      </div>
    </div>
  );
}
