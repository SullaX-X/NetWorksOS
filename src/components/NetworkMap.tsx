import React, { useMemo, useState, useEffect } from 'react';
import { ReactFlow, Controls, Node, Edge, Position, Handle } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useGameStore } from '../store/useGameStore';
import { chapters } from '../data/chapters';
import DeviceInspector from './DeviceInspector';
import { Router, Server, Monitor, CircleDot, Lightbulb, X, SlidersHorizontal, Radio } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

// Custom Node Component
const CustomNode = ({ data, selected }: any) => {
  const { id, type, name, isOnline, ports, ip, isCliActive, onInspect } = data;
  
  const Icon = type === 'router' ? Router : type === 'switch' ? Server : Monitor;
  
  return (
    <div className={cn(
      "w-32 h-36 rounded-2xl flex flex-col items-center justify-center p-2 transition-all relative bg-white/95 dark:bg-[#0a0f1d]/95 backdrop-blur-md select-none group",
      isOnline 
        ? "border-2 border-emerald-500/80 shadow-[0_0_20px_rgba(16,185,129,0.2)]" 
        : "border-2 border-slate-300 dark:border-slate-700 shadow-[0_0_15px_rgba(71,85,105,0.2)]",
      isCliActive && "ring-4 ring-indigo-500/60 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-900 shadow-[0_0_25px_rgba(99,102,241,0.5)] scale-105",
      selected && !isCliActive && "ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-900"
    )}>
      {/* Hidden ports handles */}
      {ports && ports.map((port: any) => (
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
      ))}

      {/* Inspect button overlay */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onInspect(id);
        }}
        title="Открыть инспектор устройства"
        className="absolute top-1.5 right-1.5 p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-all opacity-80 group-hover:opacity-100"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
      </button>

      {/* CLI Active Banner */}
      {isCliActive && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-indigo-600 text-[8px] font-black tracking-widest text-white uppercase shadow-md flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          CLI ACTIVE
        </div>
      )}
      
      <div className={cn(
        "p-2 rounded-xl mt-1",
        isOnline ? "text-emerald-500 bg-emerald-500/10" : "text-slate-400 bg-slate-500/10"
      )}>
        <Icon className="w-7 h-7" />
      </div>
      
      <span className="text-[11px] font-bold text-slate-900 dark:text-white uppercase text-center leading-tight px-1 font-mono mt-1 truncate max-w-full">
        {name}
      </span>

      {ip && (
        <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-full">
          {ip}
        </span>
      )}
      
      <div className={cn(
        "px-2 py-0.5 rounded-full text-[8px] font-black tracking-wider mt-1 border",
        isOnline 
          ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60" 
          : "bg-slate-100 dark:bg-slate-900/50 text-slate-500 border-slate-300 dark:border-slate-700/50"
      )}>
        {isOnline ? "ONLINE" : "OFFLINE"}
      </div>
    </div>
  );
};

const nodeTypes = { custom: CustomNode };

export default function NetworkMap() {
  const {
    theme,
    currentChapter,
    devices,
    cables,
    selectedDevice,
    selectDevice,
    updateDevicePosition,
    inspectedDeviceId,
    setInspectedDeviceId,
    activePing
  } = useGameStore();

  const [isPlanOpen, setIsPlanOpen] = useState(false);
  
  useEffect(() => {
    setIsPlanOpen(false);
  }, [currentChapter]);

  const nodes: Node[] = useMemo(() => {
    return devices.map((d) => {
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
        data: {
          id: d.id,
          type: d.type,
          name: d.name,
          ip: d.ip,
          isOnline,
          ports: Object.values(d.ports),
          isCliActive: d.id === selectedDevice,
          onInspect: (id: string) => setInspectedDeviceId(id),
        },
        selected: d.id === selectedDevice,
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
      };
    });
  }, [devices, cables, selectedDevice, setInspectedDeviceId]);

  const edges: Edge[] = useMemo(() => {
    return cables.map((c) => {
      const sourceDev = devices.find(d => d.id === c.source);
      const targetDev = devices.find(d => d.id === c.target);
      
      const isDark = theme === 'dark';
      let strokeColor = isDark ? '#334155' : '#94a3b8';
      let strokeWidth = 2;
      let animated = false;
      let dashArray = undefined;

      // Check if this cable is currently transmitting an ICMP Ping
      const isCableInvolvedInPing = activePing && (
        (c.source === activePing.fromId && c.target === activePing.toId) ||
        (c.source === activePing.toId && c.target === activePing.fromId) ||
        (c.source === activePing.fromId) || (c.target === activePing.fromId) ||
        (c.source === activePing.toId) || (c.target === activePing.toId)
      );

      if (sourceDev && targetDev) {
        const sPort = sourceDev.ports[c.sourcePort];
        const tPort = targetDev.ports[c.targetPort];

        if (sPort?.state === 'down' || tPort?.state === 'down') {
          strokeColor = isDark ? '#475569' : '#cbd5e1';
          strokeWidth = 2;
          dashArray = undefined; 
        } else if (c.state === 'blocked') {
          strokeColor = isDark ? '#f97316' : '#ea580c'; // orange STP block
          strokeWidth = 3;
          dashArray = undefined; 
        } else {
          dashArray = '5 5';
          if (sPort?.mode === 'trunk' || tPort?.mode === 'trunk') {
            strokeColor = isDark ? '#f59e0b' : '#d97706'; // trunk amber
            strokeWidth = 3;
            dashArray = undefined;
            animated = true;
          } else if (sPort?.vlan === 10) {
            strokeColor = isDark ? '#3b82f6' : '#2563eb'; // blue-500
            animated = true;
          } else if (sPort?.vlan === 20) {
            strokeColor = isDark ? '#8b5cf6' : '#7c3aed'; // purple-500
            animated = true;
          } else {
            strokeColor = isDark ? '#10b981' : '#059669'; // emerald-500
            animated = true;
          }
        }
      }

      if (isCableInvolvedInPing) {
        strokeColor = activePing.success ? '#06b6d4' : '#f43f5e';
        strokeWidth = 4;
        animated = true;
      }

      return {
        id: c.id,
        source: c.source,
        target: c.target,
        sourceHandle: c.sourcePort,
        targetHandle: c.targetPort,
        type: 'straight',
        animated: animated,
        label: isCableInvolvedInPing ? `⚡ ICMP ECHO` : c.sourcePort,
        labelStyle: {
          fill: isCableInvolvedInPing ? (activePing.success ? '#06b6d4' : '#f43f5e') : (isDark ? strokeColor : '#475569'),
          fontWeight: 800,
          fontSize: 10,
          fontFamily: 'monospace'
        },
        labelBgStyle: { fill: isDark ? '#020617' : '#ffffff', fillOpacity: 0.9 },
        labelBgPadding: [4, 2],
        labelBgBorderRadius: 4,
        style: dashArray ? { stroke: strokeColor, strokeWidth, strokeDasharray: dashArray } : { stroke: strokeColor, strokeWidth },
      };
    });
  }, [cables, devices, theme, activePing]);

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

  const onNodeDoubleClick = (_: React.MouseEvent, node: Node) => {
    setInspectedDeviceId(node.id);
  };

  const onPaneClick = () => {
    selectDevice(null);
  };

  const inspectedDevice = devices.find(d => d.id === inspectedDeviceId);

  return (
    <div id="tour-network-map" className="w-full h-full bg-transparent relative overflow-hidden">
      {/* Active Ping Overlay Notification */}
      {activePing && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none animate-in fade-in slide-in-from-top-4 duration-200">
          <div className={`px-4 py-2 rounded-full border shadow-2xl flex items-center gap-2 backdrop-blur-md text-xs font-bold font-mono tracking-wide ${
            activePing.success
              ? 'bg-cyan-950/90 text-cyan-300 border-cyan-500/50 shadow-cyan-500/20'
              : 'bg-rose-950/90 text-rose-300 border-rose-500/50 shadow-rose-500/20'
          }`}>
            <Radio className="w-4 h-4 animate-spin" />
            <span>ICMP ECHO: {activePing.fromId.toUpperCase()} → {activePing.targetName}</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-black/40">
              {activePing.success ? '100% SUCCESS' : 'DROP / UNREACHABLE'}
            </span>
          </div>
        </div>
      )}

      {/* Action Plan Drawer */}
      {chapters[currentChapter]?.actionPlan && chapters[currentChapter].actionPlan.length > 0 && (
        <div className="absolute top-6 left-6 z-10 pointer-events-auto">
          {!isPlanOpen ? (
            <button
              onClick={() => setIsPlanOpen(true)}
              className="flex items-center gap-2 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 hover:border-indigo-500/50 rounded-xl shadow-xl p-3 transition-all text-indigo-700 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-indigo-200"
            >
              <div className="p-1.5 bg-indigo-500/20 rounded-md">
                <Lightbulb className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider">План действий</span>
            </button>
          ) : (
            <div className="w-80 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 rounded-xl shadow-2xl p-4 flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-150">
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

      {/* Device Inspector Modal / Sheet */}
      {inspectedDevice && (
        <DeviceInspector
          device={inspectedDevice}
          onClose={() => setInspectedDeviceId(null)}
        />
      )}

      <div id="tour-map-anchor" className="absolute top-1/2 left-1/2 w-1 h-1 pointer-events-none" />

      <ReactFlow
        colorMode={theme === "dark" ? "dark" : "light"}
        style={{ backgroundColor: "transparent" }}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        onPaneClick={onPaneClick}
        onNodesChange={onNodesChange}
        fitView
        className="touch-none"
        proOptions={{ hideAttribution: true }}
      >
        <Controls position="bottom-right" />
      </ReactFlow>

      {/* Topology Legend */}
      <div className="absolute bottom-6 left-6 flex flex-wrap gap-2 pointer-events-none z-10">
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
          <span className="text-slate-600 dark:text-slate-400 font-medium">UP (Link)</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <div className="w-2 h-2 rounded-full bg-amber-500"></div>
          <span className="text-slate-600 dark:text-slate-400 font-medium">TRUNK / STP</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          <span className="text-slate-600 dark:text-slate-400 font-medium">VLAN 10</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <div className="w-2 h-2 rounded-full bg-purple-500"></div>
          <span className="text-slate-600 dark:text-slate-400 font-medium">VLAN 20</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <span className="text-indigo-600 dark:text-indigo-400 font-bold">Двойной клик:</span>
          <span className="text-slate-600 dark:text-slate-400">Инспектор портов</span>
        </div>
      </div>
    </div>
  );
}
