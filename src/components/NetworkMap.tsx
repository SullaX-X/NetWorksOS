import React, { useMemo, useState, useEffect } from 'react';
import { ReactFlow, Controls, Node, Edge, Position, Handle } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useGameStore } from '../store/useGameStore';
import { chapters } from '../data/chapters';
import DeviceInspector from './DeviceInspector';
import { Router, Server, Monitor, CircleDot, Lightbulb, X, SlidersHorizontal, Radio, CheckCircle2, ArrowRight } from 'lucide-react';
import { cn } from '../utils';

const CustomNode = ({ data, selected }: any) => {
  const { id, type, name, isOnline, ports, ip, isCliActive, badges, onInspect } = data;
  const Icon = type === 'router' ? Router : type === 'switch' ? Server : Monitor;

  return (
    <div
      className={cn(
        'w-36 min-h-[9rem] rounded-2xl flex flex-col items-center justify-center p-2 transition-all relative bg-white/95 dark:bg-[#0a0f1d]/95 backdrop-blur-md select-none group',
        isOnline
          ? 'border-2 border-emerald-500/80 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
          : 'border-2 border-slate-300 dark:border-slate-700 shadow-[0_0_15px_rgba(71,85,105,0.2)]',
        isCliActive && 'ring-4 ring-indigo-500/60 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-900 shadow-[0_0_25px_rgba(99,102,241,0.5)] scale-105',
        selected && !isCliActive && 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-900'
      )}
    >
      {ports &&
        ports.map((port: any) => (
          <React.Fragment key={port.id}>
            <Handle id={port.id} type="source" position={Position.Top} className="!opacity-0 !w-1 !h-1 absolute" style={{ top: '50%', left: '50%' }} />
            <Handle id={port.id} type="target" position={Position.Top} className="!opacity-0 !w-1 !h-1 absolute" style={{ top: '50%', left: '50%' }} />
          </React.Fragment>
        ))}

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

      {isCliActive && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-indigo-600 text-[8px] font-black tracking-widest text-white uppercase shadow-md flex items-center gap-1 whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          CLI ACTIVE
        </div>
      )}

      <div className={cn('p-2 rounded-xl mt-1', isOnline ? 'text-emerald-500 bg-emerald-500/10' : 'text-slate-400 bg-slate-500/10')}>
        <Icon className="w-7 h-7" />
      </div>

      <span className="text-[11px] font-bold text-slate-900 dark:text-white uppercase text-center leading-tight px-1 font-mono mt-1 truncate max-w-full">
        {name}
      </span>

      {ip && <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-full">{ip}</span>}

      {badges?.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1 mt-1">
          {badges.map((b: string) => (
            <span key={b} className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30">
              {b}
            </span>
          ))}
        </div>
      )}

      <div
        className={cn(
          'px-2 py-0.5 rounded-full text-[8px] font-black tracking-wider mt-1 border',
          isOnline
            ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
            : 'bg-slate-100 dark:bg-slate-900/50 text-slate-500 border-slate-300 dark:border-slate-700/50'
        )}
      >
        {isOnline ? 'ONLINE' : 'OFFLINE'}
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
    activePing,
    activeMissionId,
    completedMissions,
    advanceChapter,
  } = useGameStore();

  const [isPlanOpen, setIsPlanOpen] = useState(false);

  useEffect(() => {
    setIsPlanOpen(false);
  }, [currentChapter]);

  const isMissionCompleted = completedMissions.includes(activeMissionId);

  const nodes: Node[] = useMemo(() => {
    return devices.map((d) => {
      let isOnline = true;
      if (d.type === 'pc') {
        const cable = cables.find((c) => c.target === d.id);
        if (cable) {
          const switchDev = devices.find((sd) => sd.id === cable.source);
          if (switchDev) {
            const sPort = switchDev.ports[cable.sourcePort];
            if (sPort?.state === 'down') isOnline = false;
          }
        } else {
          isOnline = false;
        }
      }

      const badges: string[] = [];
      if (d.ports['po1']) badges.push('Po1');
      if (d.ports['lo0']?.ip) badges.push(`Lo0:${d.ports['lo0'].ip}`);
      if (d.dnsServer) badges.push('DNS');
      if (d.ntpMaster) badges.push('NTP');
      if ((d.dhcpPools?.length || 0) > 0) badges.push('DHCP');
      if ((d.rsaKeyBits || 0) >= 1024 && d.vty?.transportInput === 'ssh') badges.push('SSH');
      const hsrpPort = Object.values(d.ports).find((p) => p.hsrp?.vip);
      if (hsrpPort?.hsrp) badges.push(hsrpPort.hsrp.priority > 100 ? 'HSRP Active' : 'HSRP Standby');

      return {
        id: d.id,
        type: 'custom',
        position: d.position,
        data: {
          id: d.id,
          type: d.type,
          name: d.hostname || d.name,
          ip: d.ip,
          isOnline,
          badges,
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
      const sourceDev = devices.find((d) => d.id === c.source);
      const targetDev = devices.find((d) => d.id === c.target);

      const isDark = theme === 'dark';
      let strokeColor = isDark ? '#334155' : '#94a3b8';
      let strokeWidth = 2;
      let animated = false;
      let dashArray: string | undefined = undefined;

      const isCableInvolvedInPing =
        activePing &&
        ((c.source === activePing.fromId && c.target === activePing.toId) ||
          (c.source === activePing.toId && c.target === activePing.fromId) ||
          c.source === activePing.fromId ||
          c.target === activePing.fromId ||
          c.source === activePing.toId ||
          c.target === activePing.toId);

      if (sourceDev && targetDev) {
        const sPort = sourceDev.ports[c.sourcePort];
        const tPort = targetDev.ports[c.targetPort];

        if (sPort?.state === 'down' || tPort?.state === 'down') {
          strokeColor = isDark ? '#475569' : '#cbd5e1';
          strokeWidth = 2;
        } else if (c.state === 'blocked') {
          strokeColor = isDark ? '#f97316' : '#ea580c';
          strokeWidth = 3;
        } else {
          dashArray = '5 5';
          if (sPort?.channelGroup || tPort?.channelGroup) {
            strokeColor = isDark ? '#06b6d4' : '#0891b2';
            strokeWidth = 3.5;
            dashArray = undefined;
            animated = true;
          } else if (sPort?.mode === 'trunk' || tPort?.mode === 'trunk') {
            strokeColor = isDark ? '#f59e0b' : '#d97706';
            strokeWidth = 3;
            dashArray = undefined;
            animated = true;
          } else if (sPort?.vlan === 10) {
            strokeColor = isDark ? '#3b82f6' : '#2563eb';
            animated = true;
          } else if (sPort?.vlan === 20) {
            strokeColor = isDark ? '#8b5cf6' : '#7c3aed';
            animated = true;
          } else {
            strokeColor = isDark ? '#10b981' : '#059669';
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
        animated,
        label: isCableInvolvedInPing ? '⚡ ICMP ECHO' : c.sourcePort,
        labelStyle: {
          fill: isCableInvolvedInPing ? (activePing.success ? '#06b6d4' : '#f43f5e') : isDark ? strokeColor : '#475569',
          fontWeight: 800,
          fontSize: 10,
          fontFamily: 'monospace',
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

  const inspectedDevice = devices.find((d) => d.id === inspectedDeviceId);

  return (
    <div id="tour-network-map" className="w-full h-full bg-transparent relative overflow-hidden">
      {activePing && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none animate-in fade-in slide-in-from-top-4 duration-200">
          <div
            className={`px-4 py-2 rounded-full border shadow-2xl flex items-center gap-2 backdrop-blur-md text-xs font-bold font-mono tracking-wide ${
              activePing.success
                ? 'bg-cyan-950/90 text-cyan-300 border-cyan-500/50 shadow-cyan-500/20'
                : 'bg-rose-950/90 text-rose-300 border-rose-500/50 shadow-rose-500/20'
            }`}
          >
            <Radio className="w-4 h-4 animate-spin" />
            <span>
              ICMP ECHO: {activePing.fromId.toUpperCase()} → {activePing.targetName}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-black/40">{activePing.success ? '100% SUCCESS' : 'DROP / UNREACHABLE'}</span>
          </div>
        </div>
      )}

      {isMissionCompleted && (
        <div className="absolute top-6 right-6 z-20 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-emerald-600/95 text-white shadow-xl border border-emerald-400/60 backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="text-xs font-bold">Миссия пройдена!</span>
          <button
            onClick={advanceChapter}
            className="px-2.5 py-1 rounded-lg bg-white text-emerald-700 hover:bg-emerald-50 text-xs font-bold flex items-center gap-1 transition-colors"
          >
            <span>Дальше</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {chapters.find((c) => c.id === currentChapter)?.actionPlan && (
        <div className="absolute top-6 left-6 z-10 pointer-events-auto">
          {!isPlanOpen ? (
            <button
              onClick={() => setIsPlanOpen(true)}
              className="flex items-center gap-2 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 hover:border-indigo-500/50 rounded-xl shadow-xl p-3 transition-all text-indigo-700 dark:text-indigo-300"
            >
              <div className="p-1.5 bg-indigo-500/20 rounded-md">
                <Lightbulb className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider">План действий</span>
            </button>
          ) : (
            <div className="w-80 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 rounded-xl shadow-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-slate-300 dark:border-slate-700/50 pb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-500/20 rounded-md">
                    <CircleDot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">План действий</h3>
                </div>
                <button onClick={() => setIsPlanOpen(false)} className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
                {chapters
                  .find((c) => c.id === currentChapter)
                  ?.actionPlan?.map((plan, i) => (
                    <div key={i} className="flex gap-2 text-xs">
                      <div className="w-5 h-5 shrink-0 rounded bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 mt-0.5">
                        {i + 1}
                      </div>
                      <div className="flex flex-col gap-1 w-full">
                        <span className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{plan.step}</span>
                        {plan.cmd && (
                          <div className="bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800/80 p-2 rounded-md mt-1 w-full overflow-hidden">
                            <code className="text-emerald-600 dark:text-emerald-400 text-[10px] font-mono whitespace-pre-line leading-relaxed">
                              {plan.cmd}
                            </code>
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

      {inspectedDevice && <DeviceInspector device={inspectedDevice} onClose={() => setInspectedDeviceId(null)} />}

      <div id="tour-map-anchor" className="absolute top-1/2 left-1/2 w-1 h-1 pointer-events-none" />

      <ReactFlow
        key={currentChapter}
        colorMode={theme === 'dark' ? 'dark' : 'light'}
        style={{ backgroundColor: 'transparent' }}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => selectDevice(node.id)}
        onNodeDoubleClick={(_, node) => setInspectedDeviceId(node.id)}
        onPaneClick={() => selectDevice(null)}
        onNodesChange={onNodesChange}
        fitView
        className="touch-none"
        proOptions={{ hideAttribution: true }}
      >
        <Controls position="bottom-right" />
      </ReactFlow>

      <div className="absolute bottom-6 left-6 flex flex-wrap gap-2 pointer-events-none z-10">
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">UP (Link)</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <div className="w-2 h-2 rounded-full bg-amber-500" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">TRUNK / STP</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <div className="w-2 h-2 rounded-full bg-cyan-500" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">EtherChannel</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">VLAN 10</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-[10px] backdrop-blur-xs shadow-xs">
          <div className="w-2 h-2 rounded-full bg-purple-500" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">VLAN 20</span>
        </div>
      </div>
    </div>
  );
}
