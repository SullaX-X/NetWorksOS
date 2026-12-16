import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { Router, Server, Monitor, X, Terminal, Radio, Network, CheckCircle2, AlertCircle, ArrowRight, Activity } from 'lucide-react';
import { Device } from '../types';
import { getEffectiveRoutes } from '../engine/ciscoEngine';

interface DeviceInspectorProps {
  device: Device;
  onClose: () => void;
}

export default function DeviceInspector({ device, onClose }: DeviceInspectorProps) {
  const { selectedDevice, selectDevice, devices, triggerPing, processCommand, currentChapter } = useGameStore();
  const [activeTab, setActiveTab] = useState<'interfaces' | 'tables' | 'ping'>('interfaces');
  const [pingTarget, setPingTarget] = useState<string>('');
  const [pingStatus, setPingStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');

  const isConsoleConnected = selectedDevice === device.id;
  const otherDevices = devices.filter((d) => d.id !== device.id);

  const Icon = device.type === 'router' ? Router : device.type === 'switch' ? Server : Monitor;
  const displayName = device.hostname || device.name;

  const handleConnectConsole = () => {
    selectDevice(device.id);
  };

  const handleConfigureInterface = (portId: string) => {
    if (!isConsoleConnected) {
      selectDevice(device.id);
    }
    // Read live state after selectDevice to avoid stale closure
    let mode = useGameStore.getState().cliMode;
    if (mode === 'exec') {
      processCommand('enable');
      mode = useGameStore.getState().cliMode;
    }
    if (mode === 'priv') {
      processCommand('configure terminal');
      mode = useGameStore.getState().cliMode;
    }
    if (mode !== 'config') {
      processCommand('end');
      processCommand('configure terminal');
    }
    processCommand(`interface ${portId}`);
  };

  const handleRunPing = (target: string) => {
    if (!target) return;
    setPingStatus('running');
    const success = triggerPing(device.id, target);
    setTimeout(() => {
      setPingStatus(success ? 'success' : 'failed');
    }, 450);
  };

  const dynamicRoutes = device.type === 'router' ? getEffectiveRoutes(device, devices, currentChapter) : [];

  return (
    <div className="absolute top-4 right-4 z-20 w-96 max-h-[85vh] flex flex-col bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden transition-all animate-in fade-in slide-in-from-right-4 duration-200">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between bg-slate-50/70 dark:bg-slate-900/60">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800/60 shadow-sm">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 dark:text-white text-base tracking-tight font-mono">{displayName}</h3>
              {isConsoleConnected ? (
                <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  CLI
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700 rounded-full">
                  {device.type}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[220px]">
              {device.model || 'Устройство сети'}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors"
          title="Закрыть панель"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Action Bar */}
      <div className="px-4 py-2.5 bg-slate-100/50 dark:bg-slate-900/30 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between text-xs">
        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-slate-400" />
          <span>
            IP: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{device.ip || 'Не назначен'}</strong>
          </span>
        </div>
        {!isConsoleConnected ? (
          <button
            onClick={handleConnectConsole}
            className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-xs shadow-sm transition-all active:scale-95"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>В консоль</span>
          </button>
        ) : (
          <span className="text-emerald-600 dark:text-emerald-400 text-[11px] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Активная сессия
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 text-xs font-semibold px-2">
        <button
          onClick={() => setActiveTab('interfaces')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
            activeTab === 'interfaces'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          Порты ({Object.keys(device.ports).length})
        </button>
        <button
          onClick={() => setActiveTab('tables')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
            activeTab === 'tables'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          {device.type === 'switch' ? 'Таблица MAC' : device.type === 'router' ? 'Маршруты' : 'ARP'}
        </button>
        <button
          onClick={() => setActiveTab('ping')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
            activeTab === 'ping'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          ICMP Ping
        </button>
      </div>

      {/* Content */}
      <div className="p-4 overflow-y-auto max-h-[50vh] custom-scrollbar text-xs">
        {activeTab === 'interfaces' && (
          <div className="space-y-2.5">
            {Object.entries(device.ports).map(([portId, port]) => {
              const isUp = port.state === 'up';
              const isTrunk = port.mode === 'trunk';
              const vlanId = port.vlan || 1;

              return (
                <div
                  key={portId}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs flex flex-col gap-2 hover:border-indigo-300 dark:hover:border-indigo-900/60 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${isUp ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-rose-500'}`} />
                      <span className="font-mono font-bold text-slate-900 dark:text-white text-xs">{port.name || portId}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        isUp
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50'
                          : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50'
                      }`}
                    >
                      {isUp ? 'UP' : 'ADMIN DOWN'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {device.type === 'switch' ? (
                      <>
                        <div>
                          Режим: <span className="font-semibold text-slate-700 dark:text-slate-300 capitalize">{port.mode || 'access'}</span>
                        </div>
                        <div>
                          {isTrunk ? (
                            <span>
                              Native: <span className="font-semibold text-amber-600 dark:text-amber-400">VLAN {port.nativeVlan || 1}</span>
                            </span>
                          ) : (
                            <span>
                              VLAN:{' '}
                              <span
                                className={`font-semibold ${
                                  vlanId === 10
                                    ? 'text-blue-600 dark:text-blue-400'
                                    : vlanId === 20
                                    ? 'text-purple-600 dark:text-purple-400'
                                    : 'text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                VLAN {vlanId}
                              </span>
                            </span>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="col-span-2 font-mono">
                          IP: <span className="font-semibold text-slate-700 dark:text-slate-200">{port.ip || 'unassigned'}</span>
                          {port.mask ? ` (${port.mask})` : ''}
                        </div>
                      </>
                    )}
                    {port.channelGroup && (
                      <div>
                        EtherChannel: <span className="font-semibold text-indigo-600 dark:text-indigo-400">Po{port.channelGroup}</span>
                      </div>
                    )}
                    {port.hsrp?.vip && (
                      <div>
                        HSRP VIP: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{port.hsrp.vip}</span>
                      </div>
                    )}
                    {port.ospfMd5Key && (
                      <div>
                        OSPF MD5: <span className="font-semibold text-amber-600 dark:text-amber-400">Key #{port.ospfMd5Key.id}</span>
                      </div>
                    )}
                    <div>
                      Скорость: <span className="font-semibold text-slate-700 dark:text-slate-300">{port.speed || '100 Mbps'}</span>
                    </div>
                  </div>

                  {device.type !== 'pc' && (
                    <div className="pt-1 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-end">
                      <button
                        onClick={() => handleConfigureInterface(portId)}
                        className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-semibold flex items-center gap-1 hover:underline"
                      >
                        Настроить в CLI <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'tables' && (
          <div className="space-y-3 font-mono text-[11px]">
            {device.type === 'switch' && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">MAC Address Table</span>
                  <span className="text-[10px] text-slate-400">Aging: 300s</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="grid grid-cols-4 font-bold text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-1 text-[10px]">
                    <span>VLAN</span>
                    <span>MAC-АДРЕС</span>
                    <span>ТИП</span>
                    <span className="text-right">ПОРТ</span>
                  </div>
                  {Object.entries(device.ports).map(([pId, p]) => {
                    if (p.state !== 'up' || pId.startsWith('po')) return null;
                    const v = p.vlan || 1;
                    const mac = p.mac || `001e.bd44.${pId.replace('/', '')}`;
                    return (
                      <div key={pId} className="grid grid-cols-4 text-slate-700 dark:text-slate-300 py-0.5">
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">{v}</span>
                        <span className="truncate">{mac}</span>
                        <span className="text-slate-500">DYNAMIC</span>
                        <span className="text-right font-semibold">{pId}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {device.type === 'router' && (
              <div>
                <span className="font-bold text-slate-700 dark:text-slate-300 block mb-2">IP Routing Table (RIB)</span>
                <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-[10px] text-slate-400 leading-tight">C - Connected, L - Local, S - Static, O - OSPF</div>
                  <div className="space-y-1 text-slate-700 dark:text-slate-300 border-t border-slate-200 dark:border-slate-800 pt-1.5">
                    {dynamicRoutes.length === 0 ? (
                      <div className="text-slate-500 italic">Нет активных маршрутов (поднимите интерфейсы)</div>
                    ) : (
                      dynamicRoutes.map((r, i) => (
                        <div key={i} className="flex items-center justify-between gap-2">
                          <span
                            className={`font-bold ${
                              r.code === 'C' || r.code === 'L'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : r.code === 'O'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-indigo-600 dark:text-indigo-400'
                            }`}
                          >
                            {r.code} {r.prefix}
                          </span>
                          <span className="text-slate-400 truncate text-[10px]">{r.iface || r.via}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {device.type === 'pc' && (
              <div>
                <span className="font-bold text-slate-700 dark:text-slate-300 block mb-2">Сетевой профиль хоста</span>
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800/60">
                    <span className="text-slate-500">IPv4 Address:</span>
                    <strong className="text-slate-800 dark:text-white">{device.ip}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800/60">
                    <span className="text-slate-500">Subnet Mask:</span>
                    <span className="text-slate-700 dark:text-slate-300">255.255.255.0</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800/60">
                    <span className="text-slate-500">Physical (MAC):</span>
                    <span className="text-slate-700 dark:text-slate-300">{device.mac}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Default Gateway:</span>
                    <span className="text-slate-700 dark:text-slate-300">{device.ip?.replace(/\.\d+$/, '.1') || '192.168.1.1'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'ping' && (
          <div className="space-y-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5">Проверить связь (ICMP Echo)</label>
              <p className="text-[11px] text-slate-500 mb-2">
                Отправляет эхо-запросы с устройства <strong>{displayName}</strong> по реальным правилам L2/L3 (VLAN, Trunk, Маршруты, ACL).
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="IP, имя или corp.lab"
                  value={pingTarget}
                  onChange={(e) => setPingTarget(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                />
                <button
                  onClick={() => handleRunPing(pingTarget)}
                  disabled={!pingTarget.trim()}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg font-semibold text-xs transition-colors flex items-center gap-1 shadow-xs"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Ping</span>
                </button>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                Быстрый выбор цели:
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {otherDevices.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      setPingTarget(d.name);
                      handleRunPing(d.name);
                    }}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 hover:bg-indigo-50 dark:bg-slate-900/60 dark:hover:bg-indigo-950/40 hover:border-indigo-300 dark:hover:border-indigo-700/60 transition-all text-left flex flex-col"
                  >
                    <span className="font-mono font-bold text-slate-800 dark:text-white truncate">{d.hostname || d.name}</span>
                    <span className="text-[10px] text-slate-500 truncate">{d.ip || d.type}</span>
                  </button>
                ))}
              </div>
            </div>

            {pingStatus !== 'idle' && (
              <div
                className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
                  pingStatus === 'running'
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-800 dark:text-amber-300'
                    : pingStatus === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-800 dark:text-rose-300'
                }`}
              >
                {pingStatus === 'running' && <Radio className="w-4 h-4 animate-spin" />}
                {pingStatus === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                {pingStatus === 'failed' && <AlertCircle className="w-4 h-4 text-rose-600" />}
                <div>
                  {pingStatus === 'running' && 'Передача ICMP пакетов...'}
                  {pingStatus === 'success' && 'Успешно: 5/5 эхо-ответов получено'}
                  {pingStatus === 'failed' && 'Пакет не дошел (см. причину в консоли)'}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
        <span className="font-mono truncate">MAC: {device.mac || '00:1E:BD:44:A1:01'}</span>
        <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
          <Network className="w-3 h-3 text-indigo-500" /> IOS 15.2
        </span>
      </div>
    </div>
  );
}
