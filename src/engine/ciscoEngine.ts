import { Cable, CLIMode, Device, Port, TerminalLine } from '../types';

export interface EngineState {
  currentChapter: number;
  devices: Device[];
  cables: Cable[];
  selectedDeviceId: string;
  cliMode: CLIMode;
  cliContext: string | null;
  cliRangePorts: string[];
}

export interface EngineOutputLine {
  type: TerminalLine['type'];
  text: string;
}

export interface EngineStepResult {
  devices: Device[];
  cables: Cable[];
  cliMode: CLIMode;
  cliContext: string | null;
  cliRangePorts: string[];
  outputs: EngineOutputLine[];
  tutorialEvents: Array<{ action: string; cmd?: string }>;
  playPortSound?: boolean;
  shouldCheckWin?: boolean;
  clearTerminal?: boolean;
  pingTarget?: string;
}

export interface PingEvalResult {
  connected: boolean;
  reason: string;
  resolvedTargetName?: string;
}

export interface WinEvalResult {
  won: boolean;
  successMessages?: EngineOutputLine[];
  updatedCables?: Cable[];
}

/** Normalize Cisco interface names like `f0/0`, `fastethernet 1/14`, `lo0`, `po1` */
export function normalizeInterfaceName(raw: string, existingPorts?: Record<string, Port>): string {
  const s = raw.toLowerCase().replace(/\s+/g, '');
  let normalized = s
    .replace(/^fastethernet/, 'fa')
    .replace(/^gigabitethernet/, 'g')
    .replace(/^loopback/, 'lo')
    .replace(/^port-channel/, 'po');

  if (/^f\d/.test(normalized) && !normalized.startsWith('fa')) {
    normalized = normalized.replace(/^f/, 'fa');
  }
  if (/^fa0\d$/.test(normalized)) {
    normalized = normalized.replace(/^fa0(\d)$/, 'fa0/$1');
  }
  if (/^g0\d$/.test(normalized)) {
    normalized = normalized.replace(/^g0(\d)$/, 'g0/$1');
  }

  if (existingPorts && existingPorts[normalized]) return normalized;

  // Match `f0/0` <-> `fa0/0` across chapters that use either short prefix
  if (existingPorts) {
    if (normalized.startsWith('fa')) {
      const shortF = normalized.replace(/^fa/, 'f');
      if (existingPorts[shortF]) return shortF;
    } else if (normalized.startsWith('f')) {
      const longFa = normalized.replace(/^f/, 'fa');
      if (existingPorts[longFa]) return longFa;
    }
  }
  return normalized;
}

/** Parse `interface range fa1/14 - 15` or `fa0/1, fa0/2` */
export function parseInterfaceRange(rawRange: string, existingPorts: Record<string, Port>): string[] {
  const cleaned = rawRange
    .toLowerCase()
    .replace(/^range\s+/, '')
    .trim();

  // Pattern: `<prefix><slot>/<start> - <end>`
  const rangeMatch = cleaned.match(/^([a-z-]+)\s*(\d+)\s*\/\s*(\d+)\s*-\s*(\d+)$/);
  if (rangeMatch) {
    const prefix = normalizeInterfaceName(`${rangeMatch[1]}${rangeMatch[2]}/${rangeMatch[3]}`, existingPorts);
    const baseMatch = prefix.match(/^([a-z-]+\d+\/)(\d+)$/);
    const start = parseInt(rangeMatch[3], 10);
    const end = parseInt(rangeMatch[4], 10);
    if (baseMatch && !isNaN(start) && !isNaN(end) && end >= start && end - start <= 24) {
      const out: string[] = [];
      for (let i = start; i <= end; i++) {
        out.push(`${baseMatch[1]}${i}`);
      }
      return out;
    }
  }

  // Comma-separated fallback
  return cleaned
    .split(',')
    .map((part) => normalizeInterfaceName(part.trim(), existingPorts))
    .filter(Boolean);
}

function cloneDevices(devices: Device[]): Device[] {
  return JSON.parse(JSON.stringify(devices));
}

function cloneCables(cables: Cable[]): Cable[] {
  return JSON.parse(JSON.stringify(cables));
}

function ensurePort(dev: Device, portId: string): Port {
  if (!dev.ports[portId]) {
    let fullName = portId;
    if (portId.startsWith('po')) {
      fullName = `Port-channel${portId.slice(2)}`;
    } else if (portId.startsWith('lo')) {
      fullName = `Loopback${portId.slice(2)}`;
    } else if (portId.startsWith('fa') || portId.startsWith('f')) {
      fullName = `FastEthernet${portId.replace(/^fa?/, '')}`;
    } else if (portId.startsWith('g')) {
      fullName = `GigabitEthernet${portId.slice(1)}`;
    }
    dev.ports[portId] = {
      id: portId,
      name: fullName,
      state: portId.startsWith('lo') ? 'up' : 'down',
      speed: portId.startsWith('g') ? '1000 Mbps' : '100 Mbps',
      duplex: 'full',
    };
  }
  return dev.ports[portId];
}

function syncPortChannelState(dev: Device, groupNum: number) {
  const poId = `po${groupNum}`;
  const poPort = ensurePort(dev, poId);
  const members = Object.values(dev.ports).filter((p) => p.channelGroup === groupNum);
  const anyUp = members.some((p) => p.state === 'up');
  if (anyUp) {
    poPort.state = 'up';
  }
}

export function getEffectiveRoutes(dev: Device, allDevices: Device[], chapter: number): Array<{ code: string; prefix: string; via: string; iface?: string }> {
  const routes: Array<{ code: string; prefix: string; via: string; iface?: string }> = [];

  Object.values(dev.ports).forEach((p) => {
    if (p.ip && p.state === 'up') {
      const octets = p.ip.split('.');
      if (octets.length === 4) {
        const net = p.mask === '255.255.255.252'
          ? `${octets[0]}.${octets[1]}.${octets[2]}.${parseInt(octets[3], 10) & 252}/30`
          : `${octets[0]}.${octets[1]}.${octets[2]}.0/24`;
        routes.push({ code: 'C', prefix: net, via: 'directly connected', iface: p.name });
        routes.push({ code: 'L', prefix: `${p.ip}/32`, via: 'directly connected', iface: p.name });
      }
    }
  });

  (dev.routes || []).forEach((r) => {
    const cidr = r.mask === '255.255.255.252' ? '/30' : r.mask === '0.0.0.0' ? '/0' : '/24';
    routes.push({ code: 'S', prefix: `${r.network}${cidr}`, via: `[1/0] via ${r.nextHop}` });
  });

  const hasOspf = (dev.ospfNetworks || []).length > 0;
  if (hasOspf) {
    allDevices.forEach((other) => {
      if (other.id === dev.id || other.type !== 'router' || !(other.ospfNetworks || []).length) return;
      if (chapter === 10 && !hasValidOspfMd5WithAll(allDevices)) return;
      const lo = other.ports['lo0'];
      if (lo?.ip) {
        const oct = lo.ip.split('.');
        routes.push({
          code: 'O',
          prefix: `${oct[0]}.${oct[1]}.${oct[2]}.0/24`,
          via: `[110/2] via neighbor`,
        });
      }
      Object.values(other.ports).forEach((p) => {
        if (p.ip && p.state === 'up' && !p.id.startsWith('lo')) {
          const oct = p.ip.split('.');
          const cidr = p.mask === '255.255.255.252' ? '/30' : '/24';
          const net = p.mask === '255.255.255.252'
            ? `${oct[0]}.${oct[1]}.${oct[2]}.${parseInt(oct[3], 10) & 252}${cidr}`
            : `${oct[0]}.${oct[1]}.${oct[2]}.0${cidr}`;
          if (!routes.some((existing) => existing.prefix === net)) {
            routes.push({ code: 'O', prefix: net, via: `[110/2] via ${p.ip}` });
          }
        }
      });
    });
  }

  return routes;
}

function hasValidOspfMd5WithAll(devices: Device[]): boolean {
  const r1 = devices.find((d) => d.id === 'r1');
  const r2 = devices.find((d) => d.id === 'r2');
  const r3 = devices.find((d) => d.id === 'r3');
  if (!r1 || !r2 || !r3) return false;
  const authOk =
    r1.ospfAreaAuth?.[0] === 'md5' &&
    r2.ospfAreaAuth?.[0] === 'md5' &&
    r3.ospfAreaAuth?.[0] === 'md5';
  if (!authOk) return false;
  const k12a = r1.ports['f0/0']?.ospfMd5Key?.key;
  const k12b = r2.ports['f0/0']?.ospfMd5Key?.key;
  const k23a = r2.ports['f0/1']?.ospfMd5Key?.key;
  const k23b = r3.ports['f0/0']?.ospfMd5Key?.key;
  return Boolean(k12a && k12a === k12b && k23a && k23a === k23b);
}

export function executeShowCommand(cmd: string, dev: Device, allDevices: Device[], chapter: number): EngineOutputLine[] {
  const lower = cmd.toLowerCase().trim();

  if (lower === 'show vlan' || lower === 'sh vlan' || lower === 'show vlan brief' || lower === 'sh vlan br') {
    const knownVlans = Array.from(new Set([1, ...(dev.vlans || [])])).sort((a, b) => a - b);
    let out = 'VLAN Name                             Status    Ports\n';
    out += '---- -------------------------------- --------- -------------------------------\n';
    knownVlans.forEach((vId) => {
      const defaultName =
        vId === 1
          ? 'default'
          : vId === 999
          ? 'BLACK_HOLE'
          : dev.vlanNames?.[vId] || `VLAN${String(vId).padStart(4, '0')}`;
      const portsInVlan = Object.values(dev.ports)
        .filter((p) => p.mode !== 'trunk' && (p.vlan || 1) === vId && !p.id.startsWith('po'))
        .map((p) => p.id)
        .join(', ');
      out += `${String(vId).padEnd(5, ' ')}${defaultName.padEnd(33, ' ')}active    ${portsInVlan}\n`;
    });
    return [{ type: 'output', text: out.trimEnd() }];
  }

  if (lower === 'show interfaces trunk' || lower === 'sh int trunk') {
    const trunks = Object.values(dev.ports).filter((p) => p.mode === 'trunk');
    if (trunks.length === 0) {
      return [{ type: 'output', text: 'No trunk ports configured.' }];
    }
    let out = 'Port        Mode         Encapsulation  Status        Native vlan\n';
    trunks.forEach((p) => {
      const enc = p.encapsulation === 'dot1q' ? '802.1q' : 'n-isl/auto';
      const st = p.state === 'up' ? 'trunking' : 'not-trunking';
      out += `${p.id.padEnd(12, ' ')}${(p.nonegotiate ? 'on(no-dtp)' : 'on').padEnd(13, ' ')}${enc.padEnd(15, ' ')}${st.padEnd(14, ' ')}${p.nativeVlan || 1}\n`;
    });
    return [{ type: 'output', text: out.trimEnd() }];
  }

  if (lower === 'show etherchannel summary' || lower === 'sh etherchannel summary') {
    const groups = new Map<number, Port[]>();
    Object.values(dev.ports).forEach((p) => {
      if (p.channelGroup) {
        const list = groups.get(p.channelGroup) || [];
        list.push(p);
        groups.set(p.channelGroup, list);
      }
    });
    if (groups.size === 0) {
      return [{ type: 'output', text: 'No EtherChannels configured.' }];
    }
    let out = 'Group  Port-channel  Protocol    Ports\n------+-------------+-----------+-----------------------------------------------\n';
    groups.forEach((members, grp) => {
      const po = dev.ports[`po${grp}`];
      const flag = po?.state === 'up' ? '(SU)' : '(SD)';
      const portStr = members.map((m) => `${m.id}(${m.state === 'up' ? 'P' : 'D'})`).join(' ');
      out += `${String(grp).padEnd(7, ' ')}${`Po${grp}${flag}`.padEnd(14, ' ')}${(members[0]?.channelMode || 'on').padEnd(12, ' ')}${portStr}\n`;
    });
    return [{ type: 'output', text: out.trimEnd() }];
  }

  if (lower === 'show running-config' || lower === 'show run' || lower === 'sh run') {
    let out = `Building configuration...\n\n!\nhostname ${dev.hostname || dev.name}\n`;
    if (dev.domainName) out += `ip domain-name ${dev.domainName}\n`;
    if (dev.dnsServer) out += `ip dns server\n`;
    if (dev.dnsHosts) {
      Object.entries(dev.dnsHosts).forEach(([host, ip]) => {
        out += `ip host ${host} ${ip}\n`;
      });
    }
    if (dev.ntpMaster) out += `ntp master ${dev.ntpMaster}\n`;
    if (dev.ntpServer) out += `ntp server ${dev.ntpServer}\n`;
    if (dev.dhcpExcluded?.length) {
      dev.dhcpExcluded.forEach((ex) => {
        out += `ip dhcp excluded-address ${ex}\n`;
      });
    }
    (dev.dhcpPools || []).forEach((pool) => {
      out += `ip dhcp pool ${pool.name}\n`;
      if (pool.network) out += ` network ${pool.network} ${pool.mask || '255.255.255.0'}\n`;
      if (pool.defaultRouter) out += ` default-router ${pool.defaultRouter}\n`;
    });
    if (dev.stpMode) out += `spanning-tree mode ${dev.stpMode}\n`;
    out += `!`;

    Object.values(dev.ports).forEach((port) => {
      out += `\ninterface ${port.name}`;
      if (port.ip) out += `\n ip address ${port.ip} ${port.mask || '255.255.255.0'}`;
      if (port.encapsulation === 'dot1q') out += `\n switchport trunk encapsulation dot1q`;
      if (port.mode === 'access') {
        out += `\n switchport mode access`;
        if (port.vlan && port.vlan !== 1) out += `\n switchport access vlan ${port.vlan}`;
      } else if (port.mode === 'trunk') {
        out += `\n switchport mode trunk`;
        if (port.nativeVlan) out += `\n switchport trunk native vlan ${port.nativeVlan}`;
        if (port.nonegotiate) out += `\n switchport nonegotiate`;
      }
      if (port.channelGroup) out += `\n channel-group ${port.channelGroup} mode ${port.channelMode || 'on'}`;
      if (port.ospfMd5Key) out += `\n ip ospf message-digest-key ${port.ospfMd5Key.id} md5 ${port.ospfMd5Key.key}`;
      if (port.hsrp) {
        out += `\n standby ${port.hsrp.group} ip ${port.hsrp.vip}`;
        if (port.hsrp.priority !== 100) out += `\n standby ${port.hsrp.group} priority ${port.hsrp.priority}`;
        if (port.hsrp.preempt) out += `\n standby ${port.hsrp.group} preempt`;
      }
      if (port.nat) out += `\n ip nat ${port.nat}`;
      if (port.aclIn) out += `\n ${port.aclIn}`;
      if (port.aclOut) out += `\n ${port.aclOut}`;
      if (port.state === 'down') out += `\n shutdown`;
      out += `\n!`;
    });

    (dev.routes || []).forEach((r) => {
      out += `\nip route ${r.network} ${r.mask} ${r.nextHop}`;
    });
    if ((dev.ospfNetworks || []).length) {
      out += `\nrouter ospf 1`;
      if (dev.ospfAreaAuth?.[0] === 'md5') out += `\n area 0 authentication message-digest`;
      dev.ospfNetworks?.forEach((n) => {
        out += `\n ${n}`;
      });
    }
    if (dev.vty) {
      out += `\nline vty 0 4`;
      if (dev.vty.loginLocal) out += `\n login local`;
      if (dev.vty.transportInput) out += `\n transport input ${dev.vty.transportInput}`;
    }
    out += `\nend`;
    return [{ type: 'output', text: out }];
  }

  if (lower === 'show ip interface brief' || lower === 'sh ip int brief' || lower === 'show ip int br' || lower === 'sh ip int br') {
    let out = 'Interface              IP-Address      OK? Method Status                Protocol\n';
    Object.values(dev.ports).forEach((port) => {
      const status = port.state === 'up' ? 'up                    ' : 'administratively down ';
      const proto = port.state === 'up' ? 'up      ' : 'down    ';
      const name = port.name.length > 22 ? port.name.substring(0, 22) : port.name.padEnd(22, ' ');
      const ip = (port.ip || 'unassigned').padEnd(15, ' ');
      out += `${name} ${ip} YES manual ${status} ${proto}\n`;
    });
    return [{ type: 'output', text: out.trimEnd() }];
  }

  if (lower === 'show ip route' || lower === 'sh ip route') {
    if (dev.type !== 'router') {
      return [
        {
          type: 'output',
          text: 'Default gateway is not set\n\nHost               Gateway           Last Use    Total Uses  Interface\nICMP redirect cache is empty',
        },
      ];
    }
    const routes = getEffectiveRoutes(dev, allDevices, chapter);
    let out =
      'Codes: L - local, C - connected, S - static, R - RIP, B - BGP, O - OSPF\n\nGateway of last resort is not set\n';
    if (routes.length === 0) {
      out += '\n% No active routes (interfaces are down or unconfigured)';
    } else {
      routes.forEach((r) => {
        out += `\n${r.code.padEnd(8, ' ')}${r.prefix.padEnd(19, ' ')} ${r.via}${r.iface ? `, ${r.iface}` : ''}`;
      });
    }
    return [{ type: 'output', text: out }];
  }

  if (lower === 'show ip ospf neighbor' || lower === 'sh ip ospf neighbor') {
    if (dev.type !== 'router' || !(dev.ospfNetworks || []).length) {
      return [{ type: 'output', text: '% OSPF process not active on this router.' }];
    }
    if (chapter === 10 && !hasValidOspfMd5WithAll(allDevices)) {
      return [
        {
          type: 'output',
          text: 'Neighbor ID     Pri   State           Dead Time   Address         Interface\n% Authentication mismatch or neighbor link down — FULL state NOT reached!',
        },
      ];
    }
    const peers = allDevices.filter((d) => d.id !== dev.id && d.type === 'router' && (d.ospfNetworks || []).length > 0);
    let out = 'Neighbor ID     Pri   State           Dead Time   Address         Interface\n';
    peers.forEach((p, idx) => {
      const peerIp = Object.values(p.ports).find((pt) => pt.ip && !pt.id.startsWith('lo'))?.ip || p.ip || `10.0.0.${idx + 1}`;
      out += `${peerIp.padEnd(16, ' ')}1     FULL/  -        00:00:34    ${peerIp.padEnd(16, ' ')}FastEthernet0/0\n`;
    });
    return [{ type: 'output', text: out.trimEnd() }];
  }

  if (lower === 'show standby' || lower === 'sh standby' || lower === 'show standby brief' || lower === 'sh standby br') {
    const hsrpPort = Object.values(dev.ports).find((p) => p.hsrp);
    if (!hsrpPort?.hsrp) {
      return [{ type: 'output', text: '% Standby groups not configured.' }];
    }
    const role = hsrpPort.hsrp.priority > 100 ? 'Active' : 'Standby';
    return [
      {
        type: 'output',
        text: `${hsrpPort.name} - Group ${hsrpPort.hsrp.group}\n  State is ${role}\n  Virtual IP address is ${hsrpPort.hsrp.vip}\n  Preemption ${hsrpPort.hsrp.preempt ? 'enabled' : 'disabled'}\n  Priority is ${hsrpPort.hsrp.priority}`,
      },
    ];
  }

  if (lower === 'show ntp status' || lower === 'sh ntp status') {
    if (dev.ntpMaster) {
      return [{ type: 'output', text: `Clock is synchronized, stratum ${dev.ntpMaster}, reference is .LOCL.` }];
    }
    if (dev.ntpServer) {
      const srv = allDevices.find((d) => d.id === 'r1');
      if (srv?.ntpMaster) {
        return [{ type: 'output', text: `Clock is synchronized, stratum ${srv.ntpMaster + 1}, reference is ${dev.ntpServer} (UDP/123)` }];
      }
      return [{ type: 'output', text: `Clock is unsynchronized, stratum 16, no reference clock` }];
    }
    return [{ type: 'output', text: 'Clock is unsynchronized, stratum 16, no reference clock' }];
  }

  if (lower === 'show ip dhcp binding' || lower === 'sh ip dhcp binding') {
    if (!(dev.dhcpPools || []).length) {
      return [{ type: 'output', text: 'No DHCP pools configured.' }];
    }
    return [
      {
        type: 'output',
        text: 'IP address       Client-ID/Hardware address     Lease expiration        Type\n172.16.30.2      0050.7966.6801                 Infinite                Automatic (DORA)',
      },
    ];
  }

  if (lower.includes('mac address-table') || lower.includes('mac-address-table')) {
    let out = '          Mac Address Table\n-------------------------------------------\nVlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n';
    Object.entries(dev.ports).forEach(([pId, port]) => {
      if (port.state === 'up' && !pId.startsWith('po')) {
        const v = port.vlan || 1;
        const mac = port.mac || `001e.bd44.${pId.replace('/', '')}`;
        out += `${String(v).padEnd(8, ' ')}${mac.padEnd(18, ' ')}DYNAMIC     ${port.name}\n`;
      }
    });
    return [{ type: 'output', text: out.trimEnd() }];
  }

  if (lower === 'show version' || lower === 'sh ver') {
    return [
      {
        type: 'output',
        text: `Cisco IOS Software, ${dev.model || 'Cisco 3745'} Software, Version 15.2(2)E\nBase ethernet MAC Address: ${dev.mac || '00:1E:BD:44:A1:01'}\nConfiguration register is 0x2102`,
      },
    ];
  }

  if (lower === 'show interfaces' || lower === 'sh int' || lower === 'show interfaces status' || lower === 'sh int status') {
    let out = 'Port      Name               Status       Vlan       Duplex  Speed Type\n';
    Object.entries(dev.ports).forEach(([pId, port]) => {
      const pName = pId.padEnd(10, ' ');
      const status = port.state === 'up' ? 'connected   ' : 'disabled    ';
      const vlan = port.mode === 'trunk' ? 'trunk     ' : String(port.vlan || 1).padEnd(10, ' ');
      out += `${pName}                    ${status} ${vlan} a-full  a-100 10/100BaseTX\n`;
    });
    return [{ type: 'output', text: out.trimEnd() }];
  }

  if (lower === 'write memory' || lower === 'wr' || lower === 'copy run start') {
    return [{ type: 'output', text: 'Building configuration...\n[OK]' }];
  }

  return [{ type: 'error', text: `% Invalid input detected at '^' marker: ${cmd}` }];
}

/** Real L2/L3 connectivity evaluator */
export function evaluatePing(
  chapter: number,
  devices: Device[],
  cables: Cable[],
  fromDevId: string,
  targetNameOrIp: string
): PingEvalResult {
  const fromDev = devices.find((d) => d.id === fromDevId);
  if (!fromDev) return { connected: false, reason: 'Источник не найден' };

  const clean = targetNameOrIp.trim().toLowerCase();

  // Special DNS test: `ping corp.lab`
  if (clean === 'corp.lab') {
    const dnsSrv = devices.find((d) => d.dnsServer && d.dnsHosts?.['corp.lab']);
    if (!dnsSrv) {
      return { connected: false, reason: 'DNS не разрешил имя corp.lab (включите ip dns server и ip host corp.lab)' };
    }
    if (!fromDev.nameServer && fromDev.id !== dnsSrv.id) {
      return { connected: false, reason: 'Клиент не знает DNS-сервер (настройте ip name-server)' };
    }
    return { connected: true, reason: `Resolved corp.lab -> ${dnsSrv.dnsHosts?.['corp.lab']}`, resolvedTargetName: 'corp.lab' };
  }

  const toDev = devices.find(
    (d) =>
      d.id.toLowerCase() === clean ||
      d.name.toLowerCase() === clean ||
      d.hostname?.toLowerCase() === clean ||
      d.ip?.toLowerCase() === clean ||
      Object.values(d.ports).some((p) => p.ip?.toLowerCase() === clean)
  );

  if (!toDev || toDev.id === fromDev.id) {
    return { connected: false, reason: 'Узел назначения не найден или совпадает с источником' };
  }

  // HSRP VIP check for Ch 11
  if (chapter === 11) {
    const r1 = devices.find((d) => d.id === 'r1');
    const r2 = devices.find((d) => d.id === 'r2');
    const activeOk =
      (r1?.ports['f0/0']?.state === 'up' && r1.ports['f0/0']?.hsrp?.vip === '192.168.100.254') ||
      (r2?.ports['f0/0']?.state === 'up' && r2.ports['f0/0']?.hsrp?.vip === '192.168.100.254');
    return {
      connected: Boolean(activeOk),
      reason: activeOk ? 'HSRP VIP 192.168.100.254 отвечает' : 'HSRP группа или интерфейсы роутеров выключены',
      resolvedTargetName: toDev.name,
    };
  }

  // Direct link check
  const directCable = cables.find(
    (c) => (c.source === fromDev.id && c.target === toDev.id) || (c.source === toDev.id && c.target === fromDev.id)
  );
  if (directCable) {
    if (directCable.state === 'blocked') {
      return { connected: false, reason: 'Порт заблокирован протоколом STP', resolvedTargetName: toDev.name };
    }
    const sPort = directCable.source === fromDev.id ? fromDev.ports[directCable.sourcePort] : toDev.ports[directCable.sourcePort];
    const tPort = directCable.target === toDev.id ? toDev.ports[directCable.targetPort] : fromDev.ports[directCable.targetPort];
    const ok = sPort?.state === 'up' && tPort?.state === 'up';
    return { connected: ok, reason: ok ? 'Прямой линк UP' : 'Один из портов линка выключен (shutdown)', resolvedTargetName: toDev.name };
  }

  // Switch-based L2 check (PC -> Switch -> [Switch] -> PC)
  const fromCable = cables.find((c) => c.source === fromDev.id || c.target === fromDev.id);
  const toCable = cables.find((c) => c.source === toDev.id || c.target === toDev.id);

  if (fromDev.type === 'pc' && toDev.type === 'pc' && fromCable && toCable) {
    const swId1 = fromCable.source === fromDev.id ? fromCable.target : fromCable.source;
    const swId2 = toCable.source === toDev.id ? toCable.target : toCable.source;
    const sw1 = devices.find((d) => d.id === swId1);
    const sw2 = devices.find((d) => d.id === swId2);

    if (sw1 && sw2 && sw1.id === sw2.id && sw1.type === 'switch') {
      const pFrom = sw1.ports[fromCable.source === sw1.id ? fromCable.sourcePort : fromCable.targetPort];
      const pTo = sw1.ports[toCable.source === sw1.id ? toCable.sourcePort : toCable.targetPort];
      if (pFrom?.state !== 'up' || pTo?.state !== 'up') {
        return { connected: false, reason: 'Порт коммутатора выключен', resolvedTargetName: toDev.name };
      }
      const v1 = pFrom.vlan || 1;
      const v2 = pTo.vlan || 1;
      if (v1 !== v2) {
        return { connected: false, reason: `Разные VLAN (${v1} != ${v2}) — L2 изоляция работает!`, resolvedTargetName: toDev.name };
      }
      return { connected: true, reason: `Одинаковый VLAN ${v1}`, resolvedTargetName: toDev.name };
    }

    // Cross-switch via Trunk (Ch 2, 8)
    if (sw1 && sw2 && sw1.type === 'switch' && sw2.type === 'switch' && (chapter === 2 || chapter === 8)) {
      const pFrom = sw1.ports[fromCable.source === sw1.id ? fromCable.sourcePort : fromCable.targetPort];
      const pTo = sw2.ports[toCable.source === sw2.id ? toCable.sourcePort : toCable.targetPort];
      if (pFrom?.state !== 'up' || pTo?.state !== 'up') {
        return { connected: false, reason: 'Access-порт выключен', resolvedTargetName: toDev.name };
      }
      const v1 = pFrom.vlan || 1;
      const v2 = pTo.vlan || 1;
      if (v1 !== v2) {
        return { connected: false, reason: `Изоляция VLAN: у отправителя VLAN ${v1}, у получателя VLAN ${v2}`, resolvedTargetName: toDev.name };
      }
      const trunkCable = cables.find(
        (c) => (c.source === sw1.id && c.target === sw2.id) || (c.source === sw2.id && c.target === sw1.id)
      );
      if (!trunkCable) return { connected: false, reason: 'Нет магистрали между коммутаторами', resolvedTargetName: toDev.name };
      const t1 = sw1.ports[trunkCable.source === sw1.id ? trunkCable.sourcePort : trunkCable.targetPort];
      const t2 = sw2.ports[trunkCable.source === sw2.id ? trunkCable.sourcePort : trunkCable.targetPort];
      if (t1?.state !== 'up' || t2?.state !== 'up' || t1.mode !== 'trunk' || t2.mode !== 'trunk') {
        return { connected: false, reason: 'Trunk между коммутаторами не настроен или выключен', resolvedTargetName: toDev.name };
      }
      if ((t1.nativeVlan || 1) !== (t2.nativeVlan || 1)) {
        return { connected: false, reason: 'Несовпадение Native VLAN на Trunk-линке', resolvedTargetName: toDev.name };
      }
      return { connected: true, reason: `Трафик прошел по Trunk в VLAN ${v1}`, resolvedTargetName: toDev.name };
    }
  }

  // L3 routing chapters
  if (chapter === 4) {
    const r1 = devices.find((d) => d.id === 'r1');
    const r2 = devices.find((d) => d.id === 'r2');
    const up = r1?.ports['g0/0']?.state === 'up' && r2?.ports['g0/0']?.state === 'up';
    const routes =
      Boolean(r1?.routes?.some((r) => r.network === '192.168.2.0')) &&
      Boolean(r2?.routes?.some((r) => r.network === '192.168.1.0'));
    return {
      connected: up && routes,
      reason: !up ? 'Порт g0/0 между R1 и R2 выключен' : !routes ? 'Нет встречных статических маршрутов (ip route)' : 'Статическая маршрутизация OK',
      resolvedTargetName: toDev.name,
    };
  }

  if (chapter === 12) {
    const r1 = devices.find((d) => d.id === 'r1');
    const r2 = devices.find((d) => d.id === 'r2');
    const r3 = devices.find((d) => d.id === 'r3');
    const up =
      r1?.ports['f0/0']?.state === 'up' &&
      r2?.ports['f0/0']?.state === 'up' &&
      r2?.ports['f0/1']?.state === 'up' &&
      r3?.ports['f0/0']?.state === 'up';
    const routes =
      Boolean(r1?.routes?.some((r) => r.network === '172.16.20.0')) &&
      Boolean(r3?.routes?.some((r) => r.network === '172.16.10.0'));
    return {
      connected: up && routes,
      reason: !up ? 'Не все интерфейсы в цепочке R1-R2-R3 подняты' : !routes ? 'Не настроены статические маршруты R1 <-> R3' : 'Маршрут R1-R2-R3 работает',
      resolvedTargetName: toDev.name,
    };
  }

  if (chapter === 5 || chapter === 10) {
    const routers = devices.filter((d) => d.type === 'router');
    const allOspf = routers.every((r) => (r.ospfNetworks || []).length > 0);
    const linksUp = routers.every((r) => Object.values(r.ports).filter((p) => !p.id.startsWith('lo')).every((p) => p.state === 'up'));
    if (chapter === 10) {
      const md5Ok = hasValidOspfMd5WithAll(devices);
      return {
        connected: allOspf && linksUp && md5Ok,
        reason: !linksUp ? 'Транзитные порты выключены' : !allOspf ? 'OSPF не запущен на всех роутерах' : !md5Ok ? 'Не настроена или не совпадает MD5-аутентификация Area 0' : 'OSPF MD5 FULL OK',
        resolvedTargetName: toDev.name,
      };
    }
    return {
      connected: allOspf && linksUp,
      reason: allOspf && linksUp ? 'OSPF маршрутизация сходится' : 'OSPF настроен не на всех маршрутизаторах',
      resolvedTargetName: toDev.name,
    };
  }

  if (chapter === 6) {
    const r1 = devices.find((d) => d.id === 'r1');
    const applied = Boolean(r1?.ports['g0/1']?.aclOut || r1?.ports['g0/1']?.aclIn || r1?.ports['g0/0']?.aclIn);
    if (applied && (fromDev.id === 'pc2' || toDev.id === 'pc2')) {
      return { connected: false, reason: 'Заблокировано правилом ACL (access-list 10 deny any)', resolvedTargetName: toDev.name };
    }
    return { connected: true, reason: 'Разрешено ACL', resolvedTargetName: toDev.name };
  }

  if (chapter === 7) {
    const rEdge = devices.find((d) => d.id === 'r_edge');
    const inside = Object.values(rEdge?.ports || {}).some((p) => p.nat === 'inside');
    const outside = Object.values(rEdge?.ports || {}).some((p) => p.nat === 'outside');
    const pool = (rEdge?.natPools || []).length > 0;
    const ok = inside && outside && pool;
    return {
      connected: ok,
      reason: ok ? 'NAT Overload транслировал адрес' : 'NAT не настроен (нужны inside, outside и overload)',
      resolvedTargetName: toDev.name,
    };
  }

  return { connected: false, reason: 'Маршрут до узла не найден', resolvedTargetName: toDev.name };
}

/** Strict win condition check for every chapter 1..14 */
export function evaluateChapterWin(chapter: number, devices: Device[], cables: Cable[]): WinEvalResult {
  if (chapter === 1) {
    const sw1 = devices.find((d) => d.id === 'sw1');
    if (
      sw1 &&
      sw1.ports['fa0/1']?.vlan === 10 &&
      sw1.ports['fa0/2']?.vlan === 10 &&
      sw1.ports['fa0/1']?.state === 'up' &&
      sw1.ports['fa0/2']?.state === 'up'
    ) {
      return {
        won: true,
        successMessages: [
          { type: 'success', text: 'УСПЕХ: Сеть разработчиков успешно изолирована в VLAN 10!' },
          { type: 'system', text: 'Проверка L2: PC-DEV-01 и PC-DEV-02 в одном широковещательном домене.' },
        ],
      };
    }
  } else if (chapter === 2) {
    const sw1 = devices.find((d) => d.id === 'sw1');
    const sw2 = devices.find((d) => d.id === 'sw2');
    if (
      sw1 &&
      sw2 &&
      sw1.ports['fa0/24']?.mode === 'trunk' &&
      sw2.ports['fa0/24']?.mode === 'trunk' &&
      sw1.ports['fa0/24']?.state === 'up' &&
      sw2.ports['fa0/24']?.state === 'up' &&
      sw2.ports['fa0/1']?.vlan === 20 &&
      sw2.ports['fa0/2']?.vlan === 20
    ) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: Транк настроен! Пользователи HR изолированы в VLAN 20.' }],
      };
    }
  } else if (chapter === 3) {
    const sw1 = devices.find((d) => d.id === 'sw1');
    const sw2 = devices.find((d) => d.id === 'sw2');
    const sw3 = devices.find((d) => d.id === 'sw3');
    if (sw1?.stpMode === 'pvst' && sw2?.stpMode === 'pvst' && sw3?.stpMode === 'pvst') {
      const updatedCables = cloneCables(cables);
      const c3 = updatedCables.find((c) => c.id === 'c3');
      if (c3) c3.state = 'blocked';
      return {
        won: true,
        updatedCables,
        successMessages: [
          { type: 'success', text: 'УСПЕХ: STP (PVST) включен на всех коммутаторах! Петля разорвана (резервный линк в Blocking).' },
        ],
      };
    }
  } else if (chapter === 4) {
    const r1 = devices.find((d) => d.id === 'r1');
    const r2 = devices.find((d) => d.id === 'r2');
    if (
      r1?.routes?.some((r) => r.network === '192.168.2.0') &&
      r2?.routes?.some((r) => r.network === '192.168.1.0') &&
      r1.ports['g0/0']?.state === 'up' &&
      r2.ports['g0/0']?.state === 'up'
    ) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: Статические маршруты настроены и интерфейс g0/0 поднят!' }],
      };
    }
  } else if (chapter === 5) {
    const r1 = devices.find((d) => d.id === 'r1');
    const r2 = devices.find((d) => d.id === 'r2');
    const r3 = devices.find((d) => d.id === 'r3');
    if ((r1?.ospfNetworks?.length || 0) > 0 && (r2?.ospfNetworks?.length || 0) > 0 && (r3?.ospfNetworks?.length || 0) > 0) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: OSPF соседство установлено на всех трех маршрутизаторах!' }],
      };
    }
  } else if (chapter === 6) {
    const r1 = devices.find((d) => d.id === 'r1');
    const hasPermit = r1?.acls?.some((a) => a.includes('permit') && a.includes('192.168.1.10'));
    const hasDeny = r1?.acls?.some((a) => a.includes('deny'));
    const applied = Boolean(r1?.ports['g0/1']?.aclIn || r1?.ports['g0/1']?.aclOut);
    if (hasPermit && hasDeny && applied) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: ACL создан и применен к g0/1! Доступ с PC-2 заблокирован.' }],
      };
    }
  } else if (chapter === 7) {
    const rEdge = devices.find((d) => d.id === 'r_edge');
    const inside = Object.values(rEdge?.ports || {}).some((p) => p.nat === 'inside');
    const outside = Object.values(rEdge?.ports || {}).some((p) => p.nat === 'outside');
    const hasOverload = rEdge?.natPools?.some((p) => p.includes('overload'));
    if (inside && outside && hasOverload) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: NAT Overload (PAT) настроен! Внутренняя сеть выходит в интернет.' }],
      };
    }
  } else if (chapter === 8) {
    const sw1 = devices.find((d) => d.id === 'sw1');
    const sw2 = devices.find((d) => d.id === 'sw2');
    const checkSw = (sw?: Device) =>
      Boolean(
        sw &&
          sw.vlans?.includes(10) &&
          sw.vlans?.includes(20) &&
          sw.vlans?.includes(999) &&
          sw.ports['fa1/1']?.vlan === 10 &&
          sw.ports['fa1/1']?.state === 'up' &&
          sw.ports['fa1/2']?.vlan === 20 &&
          sw.ports['fa1/2']?.state === 'up' &&
          sw.ports['fa1/15']?.mode === 'trunk' &&
          sw.ports['fa1/15']?.encapsulation === 'dot1q' &&
          sw.ports['fa1/15']?.nativeVlan === 999 &&
          sw.ports['fa1/15']?.nonegotiate === true &&
          sw.ports['fa1/15']?.state === 'up'
      );
    if (checkSw(sw1) && checkSw(sw2)) {
      return {
        won: true,
        successMessages: [
          {
            type: 'success',
            text: 'УСПЕХ: Сети изолированы, 802.1Q + native vlan 999 + nonegotiate применены на обоих коммутаторах!',
          },
        ],
      };
    }
  } else if (chapter === 9) {
    const sw1 = devices.find((d) => d.id === 'sw1');
    const sw2 = devices.find((d) => d.id === 'sw2');
    const checkEc = (sw?: Device) =>
      Boolean(
        sw &&
          sw.ports['fa1/14']?.channelGroup === 1 &&
          sw.ports['fa1/15']?.channelGroup === 1 &&
          sw.ports['fa1/14']?.state === 'up' &&
          sw.ports['fa1/15']?.state === 'up' &&
          sw.ports['po1']?.mode === 'trunk' &&
          sw.ports['po1']?.encapsulation === 'dot1q'
      );
    if (checkEc(sw1) && checkEc(sw2)) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: EtherChannel Port-channel 1 (Trunk 802.1Q) поднят на SW1 и SW2!' }],
      };
    }
  } else if (chapter === 10) {
    const r1 = devices.find((d) => d.id === 'r1');
    const r2 = devices.find((d) => d.id === 'r2');
    const r3 = devices.find((d) => d.id === 'r3');
    const ipsOk =
      r1?.ports['f0/0']?.ip === '10.0.12.1' &&
      r1?.ports['f0/0']?.state === 'up' &&
      Boolean(r1?.ports['lo0']?.ip) &&
      r2?.ports['f0/0']?.ip === '10.0.12.2' &&
      r2?.ports['f0/0']?.state === 'up' &&
      r2?.ports['f0/1']?.ip === '10.0.23.1' &&
      r2?.ports['f0/1']?.state === 'up' &&
      r3?.ports['f0/0']?.ip === '10.0.23.2' &&
      r3?.ports['f0/0']?.state === 'up' &&
      Boolean(r3?.ports['lo0']?.ip);
    const ospfOk =
      (r1?.ospfNetworks?.length || 0) >= 2 &&
      (r2?.ospfNetworks?.length || 0) >= 2 &&
      (r3?.ospfNetworks?.length || 0) >= 2;
    if (ipsOk && ospfOk && hasValidOspfMd5WithAll(devices)) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: OSPF Area 0 полностью сошелся с MD5-аутентификацией и Loopback!' }],
      };
    }
  } else if (chapter === 11) {
    const r1 = devices.find((d) => d.id === 'r1');
    const r2 = devices.find((d) => d.id === 'r2');
    const r1Ok =
      r1?.ports['f0/0']?.state === 'up' &&
      r1?.ports['f0/0']?.ip === '192.168.100.1' &&
      r1?.ports['f0/0']?.hsrp?.vip === '192.168.100.254' &&
      (r1?.ports['f0/0']?.hsrp?.priority || 100) > 100 &&
      r1?.ports['f0/0']?.hsrp?.preempt === true;
    const r2Ok =
      r2?.ports['f0/0']?.state === 'up' &&
      r2?.ports['f0/0']?.ip === '192.168.100.2' &&
      r2?.ports['f0/0']?.hsrp?.vip === '192.168.100.254';
    if (r1Ok && r2Ok) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: HSRP Active (R1, prio 110 + preempt) и Standby (R2) настроены!' }],
      };
    }
  } else if (chapter === 12) {
    const r1 = devices.find((d) => d.id === 'r1');
    const r2 = devices.find((d) => d.id === 'r2');
    const r3 = devices.find((d) => d.id === 'r3');
    if (
      r1?.ports['f0/0']?.state === 'up' &&
      r2?.ports['f0/0']?.state === 'up' &&
      r2?.ports['f0/1']?.state === 'up' &&
      r3?.ports['f0/0']?.state === 'up' &&
      r1?.routes?.some((r) => r.network === '172.16.20.0') &&
      r3?.routes?.some((r) => r.network === '172.16.10.0')
    ) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: Цепочка R1–R2–R3 настроена! Пинг проходит в обе стороны.' }],
      };
    }
  } else if (chapter === 13) {
    const r1 = devices.find((d) => d.id === 'r1');
    const r2 = devices.find((d) => d.id === 'r2');
    const poolOk = r1?.dhcpPools?.some((p) => p.network === '172.16.30.0' && Boolean(p.defaultRouter) && p.excludedBeforeCreate);
    const servicesOk =
      Boolean(r1?.ntpMaster) &&
      Boolean(r1?.ports['lo0']?.ip) &&
      r1?.dnsServer === true &&
      Boolean(r1?.dnsHosts?.['corp.lab']) &&
      Boolean(poolOk) &&
      Boolean(r2?.ntpServer) &&
      Boolean(r2?.nameServer);
    if (servicesOk) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: NTP, DNS (corp.lab на Loopback0) и DHCP DORA настроены корректно!' }],
      };
    }
  } else if (chapter === 14) {
    const r1 = devices.find((d) => d.id === 'r1');
    const sshOk =
      Boolean(r1?.hostname && r1.hostname.toLowerCase() !== 'router') &&
      Boolean(r1?.domainName) &&
      (r1?.users?.length || 0) > 0 &&
      (r1?.rsaKeyBits || 0) >= 1024 &&
      r1?.vty?.loginLocal === true &&
      r1?.vty?.transportInput === 'ssh';
    if (sshOk) {
      return {
        won: true,
        successMessages: [{ type: 'success', text: 'УСПЕХ: SSH (RSA 1024 + VTY login local + transport input ssh) настроен!' }],
      };
    }
  }

  return { won: false };
}

export function executeCiscoCommand(rawCommand: string, state: EngineState): EngineStepResult {
  const devices = cloneDevices(state.devices);
  const cables = cloneCables(state.cables);
  const devIndex = devices.findIndex((d) => d.id === state.selectedDeviceId);
  if (devIndex === -1) {
    return {
      devices,
      cables,
      cliMode: state.cliMode,
      cliContext: state.cliContext,
      cliRangePorts: state.cliRangePorts,
      outputs: [{ type: 'error', text: 'Устройство не выбрано.' }],
      tutorialEvents: [],
    };
  }

  const dev = devices[devIndex];
  const cmd = rawCommand.trim();
  const lower = cmd.toLowerCase();
  const outputs: EngineOutputLine[] = [];
  const tutorialEvents: Array<{ action: string; cmd?: string }> = [];
  let cliMode = state.cliMode;
  let cliContext = state.cliContext;
  let cliRangePorts = [...state.cliRangePorts];
  let playPortSound = false;
  let shouldCheckWin = false;

  if (!cmd) {
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents };
  }

  if (lower === 'clear' || lower === 'cls') {
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents, clearTerminal: true };
  }

  if (lower.startsWith('ping ') || lower.startsWith('do ping ')) {
    const target = cmd.replace(/^(do\s+)?ping\s+/i, '').trim();
    return {
      devices,
      cables,
      cliMode,
      cliContext,
      cliRangePorts,
      outputs,
      tutorialEvents,
      pingTarget: target,
    };
  }

  if (cliMode !== 'exec' && cliMode !== 'priv' && lower.startsWith('do ')) {
    const subCmd = cmd.substring(3).trim();
    return {
      devices,
      cables,
      cliMode,
      cliContext,
      cliRangePorts,
      outputs: executeShowCommand(subCmd, dev, devices, state.currentChapter),
      tutorialEvents,
    };
  }

  // `end` goes straight back to privileged EXEC; `exit` steps up 1 mode
  if (lower === 'end') {
    if (cliMode !== 'exec') {
      cliMode = 'priv';
      cliContext = null;
      cliRangePorts = [];
      tutorialEvents.push({ action: 'mode', cmd: 'priv' });
    }
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents };
  }

  if (lower === 'exit' || lower === 'disable') {
    if (cliMode === 'priv') {
      cliMode = 'exec';
      cliContext = null;
    } else if (cliMode === 'config') {
      cliMode = 'priv';
      cliContext = null;
    } else if (
      cliMode === 'config-vlan' ||
      cliMode === 'config-if' ||
      cliMode === 'config-if-range' ||
      cliMode === 'config-router' ||
      cliMode === 'config-dhcp' ||
      cliMode === 'config-line'
    ) {
      cliMode = 'config';
      cliContext = null;
      cliRangePorts = [];
      tutorialEvents.push({ action: 'mode', cmd: 'config' });
    }
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents };
  }

  // === EXEC MODE ===
  if (cliMode === 'exec') {
    if (lower === 'enable' || lower === 'en') {
      cliMode = 'priv';
      tutorialEvents.push({ action: 'mode', cmd: 'priv' });
    } else if (lower === 'write memory' || lower === 'wr') {
      outputs.push({ type: 'output', text: 'Building configuration...\n[OK]' });
    } else if (lower === 'format flash:') {
      dev.flashFormatted = true;
      outputs.push({ type: 'output', text: 'Format of flash complete.' });
      tutorialEvents.push({ action: 'cmd', cmd: 'format flash:' });
    } else if (lower === 'vlan database') {
      cliMode = 'config-vlan';
      cliContext = 'db';
    } else if (lower === 'help') {
      outputs.push({ type: 'output', text: 'Available commands:\n  enable (en)\n  ping <host/ip>\n  clear\n  help' });
    } else {
      outputs.push({ type: 'error', text: `% Unknown command: "${cmd}". Type "enable" to enter privileged mode.` });
    }
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents };
  }

  // === PRIV MODE ===
  if (cliMode === 'priv') {
    if (lower === 'configure terminal' || lower === 'conf t') {
      cliMode = 'config';
      tutorialEvents.push({ action: 'mode', cmd: 'config' });
    } else if (lower === 'format flash:') {
      dev.flashFormatted = true;
      outputs.push({ type: 'output', text: 'Format of flash complete.' });
      tutorialEvents.push({ action: 'cmd', cmd: 'format flash:' });
    } else if (lower === 'vlan database') {
      cliMode = 'config-vlan';
      cliContext = 'db';
    } else if (lower === 'help') {
      outputs.push({
        type: 'output',
        text: 'Privileged commands:\n  conf t, sh run, sh ip int br, sh vlan, sh int trunk, sh etherchannel summary, sh ip route, sh ip ospf neighbor, sh standby, sh ntp status, ping <ip>, wr',
      });
    } else if (lower.startsWith('show ') || lower.startsWith('sh ') || lower === 'write memory' || lower === 'wr' || lower === 'copy run start') {
      outputs.push(...executeShowCommand(cmd, dev, devices, state.currentChapter));
    } else {
      outputs.push({ type: 'error', text: `% Unknown command or incomplete syntax: "${cmd}"` });
    }
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents };
  }

  // === GLOBAL CONFIG ===
  if (cliMode === 'config') {
    if (lower === 'vlan database') {
      cliMode = 'config-vlan';
      cliContext = 'db';
      outputs.push({ type: 'output', text: 'Entering VLAN database mode...' });
    } else if (lower.startsWith('vlan ')) {
      const vId = parseInt(lower.split(/\s+/)[1], 10);
      if (!isNaN(vId)) {
        dev.vlans = dev.vlans || [];
        if (!dev.vlans.includes(vId)) dev.vlans.push(vId);
        cliMode = 'config-vlan';
        cliContext = String(vId);
        tutorialEvents.push({ action: 'mode', cmd: 'config-vlan' });
        tutorialEvents.push({ action: 'vlan_created', cmd: dev.id });
        shouldCheckWin = true;
      } else {
        outputs.push({ type: 'error', text: '% Incomplete command.' });
      }
    } else if (lower.startsWith('hostname ')) {
      const host = cmd.split(/\s+/)[1];
      if (host) {
        dev.hostname = host;
        dev.name = host;
        shouldCheckWin = true;
      }
    } else if (lower.startsWith('ip domain-name ') || lower.startsWith('ip domain name ')) {
      const dom = cmd.split(/\s+/).pop();
      if (dom) {
        dev.domainName = dom;
        shouldCheckWin = true;
      }
    } else if (lower.startsWith('username ')) {
      const parts = cmd.split(/\s+/);
      const username = parts[1];
      const privIdx = parts.findIndex((p) => p.toLowerCase() === 'privilege');
      const privilege = privIdx !== -1 ? parseInt(parts[privIdx + 1], 10) : 1;
      const secret = parts[parts.length - 1] || 'cisco';
      if (username) {
        dev.users = dev.users || [];
        dev.users.push({ username, privilege, secret });
        shouldCheckWin = true;
      }
    } else if (lower.startsWith('crypto key generate rsa')) {
      const host = (dev.hostname || dev.name).toLowerCase();
      if (host === 'router' || host === 'switch') {
        outputs.push({ type: 'error', text: '% Please define a hostname other than Router/Switch first!' });
      } else if (!dev.domainName) {
        outputs.push({ type: 'error', text: '% Please define a domain-name first (`ip domain-name ...`)!' });
      } else {
        const maybeBits = parseInt(lower.split(/\s+/).pop() || '', 10);
        const bits = !isNaN(maybeBits) && maybeBits >= 512 ? maybeBits : 1024;
        dev.rsaKeyBits = bits;
        outputs.push({
          type: 'output',
          text: `The name for the keys will be: ${dev.hostname || dev.name}.${dev.domainName}\n% Generating ${bits} bit RSA keys, keys will be non-exportable...\n[OK]`,
        });
        shouldCheckWin = true;
      }
    } else if (lower.startsWith('line vty')) {
      cliMode = 'config-line';
      cliContext = 'vty 0 4';
    } else if (lower === 'ip dns server') {
      dev.dnsServer = true;
      outputs.push({ type: 'output', text: 'DNS server service enabled.' });
      shouldCheckWin = true;
    } else if (lower.startsWith('ip host ')) {
      const parts = cmd.split(/\s+/);
      if (parts.length >= 4) {
        dev.dnsHosts = dev.dnsHosts || {};
        dev.dnsHosts[parts[2]] = parts[3];
        outputs.push({ type: 'output', text: `DNS host entry added: ${parts[2]} -> ${parts[3]}` });
        shouldCheckWin = true;
      } else {
        outputs.push({ type: 'error', text: '% Incomplete command: ip host <domain> <ip>' });
      }
    } else if (lower.startsWith('ip name-server ')) {
      const ns = cmd.split(/\s+/)[2];
      if (ns) {
        dev.nameServer = ns;
        shouldCheckWin = true;
      }
    } else if (lower.startsWith('ntp master')) {
      const stratum = parseInt(lower.split(/\s+/)[2] || '1', 10);
      dev.ntpMaster = isNaN(stratum) ? 1 : stratum;
      outputs.push({ type: 'output', text: `NTP master enabled (stratum ${dev.ntpMaster}).` });
      shouldCheckWin = true;
    } else if (lower.startsWith('ntp server ')) {
      const srv = cmd.split(/\s+/)[2];
      if (srv) {
        dev.ntpServer = srv;
        outputs.push({ type: 'output', text: `NTP server set to ${srv}.` });
        shouldCheckWin = true;
      }
    } else if (lower.startsWith('ip dhcp excluded-address ')) {
      const addrRange = cmd.replace(/^ip dhcp excluded-address\s+/i, '').trim();
      dev.dhcpExcluded = dev.dhcpExcluded || [];
      dev.dhcpExcluded.push(addrRange);
      shouldCheckWin = true;
    } else if (lower.startsWith('ip dhcp pool ')) {
      const name = cmd.split(/\s+/)[3];
      if (name) {
        dev.dhcpPools = dev.dhcpPools || [];
        const hasExcluded = (dev.dhcpExcluded || []).length > 0;
        if (!hasExcluded) {
          outputs.push({
            type: 'system',
            text: '⚠ Подсказка: `ip dhcp excluded-address` нужно задавать ДО `ip dhcp pool`, чтобы роутер не выдал свой IP!',
          });
        }
        dev.dhcpPools.push({ name, excludedBeforeCreate: hasExcluded });
        cliMode = 'config-dhcp';
        cliContext = name;
        shouldCheckWin = true;
      }
    } else if (lower === 'spanning-tree mode pvst' || lower.startsWith('spanning-tree vlan')) {
      dev.stpMode = 'pvst';
      outputs.push({ type: 'output', text: 'Spanning tree mode set to PVST.' });
      shouldCheckWin = true;
    } else if (lower.startsWith('ip route ')) {
      const parts = lower.split(/\s+/);
      if (parts.length >= 5) {
        dev.routes = dev.routes || [];
        dev.routes.push({ network: parts[2], mask: parts[3], nextHop: parts[4] });
        shouldCheckWin = true;
      } else {
        outputs.push({ type: 'error', text: '% Incomplete command: ip route <network> <mask> <next-hop>' });
      }
    } else if (lower.startsWith('router ospf ')) {
      const processId = lower.split(/\s+/)[2] || '1';
      cliMode = 'config-router';
      cliContext = processId;
    } else if (lower.startsWith('access-list ')) {
      dev.acls = dev.acls || [];
      dev.acls.push(lower);
      shouldCheckWin = true;
    } else if (lower.startsWith('ip nat ')) {
      dev.natPools = dev.natPools || [];
      dev.natPools.push(lower);
      shouldCheckWin = true;
    } else if (lower.startsWith('interface range ') || lower.startsWith('int range ')) {
      const rangeBody = cmd.replace(/^(interface|int)\s+range\s+/i, '').trim();
      const portList = parseInterfaceRange(rangeBody, dev.ports);
      if (portList.length === 0) {
        outputs.push({ type: 'error', text: '% Invalid interface range. Пример: interface range fa1/14 - 15' });
      } else {
        portList.forEach((pId) => ensurePort(dev, pId));
        cliMode = 'config-if-range';
        cliRangePorts = portList;
        cliContext = portList.join(',');
      }
    } else if (lower.startsWith('interface ') || lower.startsWith('int ')) {
      const rawIface = cmd.replace(/^(interface|int)\s+/i, '').trim();
      const iface = normalizeInterfaceName(rawIface, dev.ports);
      if (iface) {
        ensurePort(dev, iface);
        cliMode = 'config-if';
        cliContext = iface;
        cliRangePorts = [iface];
        tutorialEvents.push({ action: 'mode', cmd: 'config-if' });
      } else {
        outputs.push({ type: 'error', text: '% Incomplete command. Example: interface fa0/1' });
      }
    } else {
      outputs.push({ type: 'error', text: `% Command not recognized: ${cmd}` });
    }
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents, shouldCheckWin };
  }

  // === VLAN CONFIG ===
  if (cliMode === 'config-vlan') {
    if (lower.startsWith('name ')) {
      const vId = parseInt(cliContext || '', 10);
      const name = cmd.split(/\s+/)[1];
      if (!isNaN(vId) && name) {
        dev.vlanNames = dev.vlanNames || {};
        dev.vlanNames[vId] = name;
      }
      outputs.push({ type: 'output', text: 'Имя VLAN обновлено.' });
    } else if (lower.startsWith('vlan ')) {
      const parts = cmd.split(/\s+/);
      const vId = parseInt(parts[1], 10);
      if (!isNaN(vId)) {
        dev.vlans = dev.vlans || [];
        if (!dev.vlans.includes(vId)) dev.vlans.push(vId);
        const nameIdx = parts.findIndex((p) => p.toLowerCase() === 'name');
        if (nameIdx !== -1 && parts[nameIdx + 1]) {
          dev.vlanNames = dev.vlanNames || {};
          dev.vlanNames[vId] = parts[nameIdx + 1];
        }
        outputs.push({ type: 'output', text: `VLAN ${vId} добавлен.` });
        tutorialEvents.push({ action: 'vlan_created', cmd: dev.id });
        shouldCheckWin = true;
      } else {
        outputs.push({ type: 'error', text: '% Incomplete command.' });
      }
    } else {
      outputs.push({ type: 'error', text: `% Command not recognized in VLAN config mode: ${cmd}` });
    }
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents, shouldCheckWin };
  }

  // === INTERFACE & INTERFACE-RANGE CONFIG ===
  if (cliMode === 'config-if' || cliMode === 'config-if-range') {
    // Allow switching straight to another `interface ...` like real IOS!
    if (lower.startsWith('interface ') || lower.startsWith('int ')) {
      const rawIface = cmd.replace(/^(interface|int)\s+/i, '').trim();
      if (rawIface.toLowerCase().startsWith('range ')) {
        const portList = parseInterfaceRange(rawIface.replace(/^range\s+/i, ''), dev.ports);
        if (portList.length) {
          portList.forEach((pId) => ensurePort(dev, pId));
          cliMode = 'config-if-range';
          cliRangePorts = portList;
          cliContext = portList.join(',');
        }
      } else {
        const iface = normalizeInterfaceName(rawIface, dev.ports);
        ensurePort(dev, iface);
        cliMode = 'config-if';
        cliContext = iface;
        cliRangePorts = [iface];
        tutorialEvents.push({ action: 'mode', cmd: 'config-if' });
      }
      return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents };
    }

    const targetPortIds = cliRangePorts.length > 0 ? cliRangePorts : cliContext ? [cliContext] : [];
    const targetPorts = targetPortIds.map((id) => ensurePort(dev, id));

    if (lower.startsWith('ip address ')) {
      const parts = lower.split(/\s+/);
      if (parts.length >= 4) {
        targetPorts.forEach((p) => {
          p.ip = parts[2];
          p.mask = parts[3];
        });
        if (targetPortIds.length === 1 && targetPortIds[0] === 'f0/0') {
          dev.ip = parts[2];
        }
        shouldCheckWin = true;
      } else {
        outputs.push({ type: 'error', text: '% Incomplete command: ip address <ip> <mask>' });
      }
    } else if (lower.startsWith('switchport access vlan ')) {
      const vId = parseInt(lower.split(/\s+/).pop() || '', 10);
      if (!isNaN(vId)) {
        targetPorts.forEach((p) => {
          p.vlan = vId;
          p.mode = p.mode || 'access';
        });
        if (vId === 10) tutorialEvents.push({ action: 'cmd', cmd: 'vlan10' });
        targetPortIds.forEach((pId) => tutorialEvents.push({ action: 'port_vlan', cmd: `${dev.id}_${pId}_${vId}` }));
        shouldCheckWin = true;
      }
    } else if (lower === 'switchport mode trunk') {
      targetPorts.forEach((p) => {
        p.mode = 'trunk';
      });
      shouldCheckWin = true;
    } else if (lower === 'switchport trunk encapsulation dot1q') {
      targetPorts.forEach((p) => {
        p.encapsulation = 'dot1q';
      });
      shouldCheckWin = true;
    } else if (lower.startsWith('switchport trunk native vlan ')) {
      const nativeVlan = parseInt(lower.split(/\s+/).pop() || '', 10);
      if (!isNaN(nativeVlan)) {
        targetPorts.forEach((p) => {
          p.nativeVlan = nativeVlan;
        });
        targetPortIds.forEach((pId) => tutorialEvents.push({ action: 'trunk_native', cmd: `${dev.id}_${pId}_${nativeVlan}` }));
        shouldCheckWin = true;
      }
    } else if (lower === 'switchport nonegotiate') {
      targetPorts.forEach((p) => {
        p.nonegotiate = true;
      });
      shouldCheckWin = true;
    } else if (lower.startsWith('switchport trunk allowed vlan ')) {
      const allowed = cmd.replace(/^switchport trunk allowed vlan\s+/i, '').trim();
      targetPorts.forEach((p) => {
        p.mode = 'trunk';
        p.allowedVlans = allowed;
      });
      outputs.push({ type: 'output', text: 'Allowed VLANs updated.' });
      shouldCheckWin = true;
    } else if (lower === 'switchport mode access') {
      targetPorts.forEach((p) => {
        p.mode = 'access';
      });
      shouldCheckWin = true;
    } else if (lower.startsWith('channel-group ')) {
      const match = lower.match(/^channel-group\s+(\d+)\s+mode\s+(on|active|passive)/);
      if (match) {
        const grp = parseInt(match[1], 10);
        const mode = match[2] as 'on' | 'active' | 'passive';
        targetPorts.forEach((p) => {
          p.channelGroup = grp;
          p.channelMode = mode;
        });
        syncPortChannelState(dev, grp);
        outputs.push({ type: 'output', text: `Creating a port-channel interface Port-channel ${grp}` });
        shouldCheckWin = true;
      } else {
        outputs.push({ type: 'error', text: '% Syntax: channel-group <1-6> mode <on|active|passive>' });
      }
    } else if (lower.startsWith('ip ospf message-digest-key ')) {
      const parts = cmd.split(/\s+/);
      const keyId = parseInt(parts[3], 10);
      const keyStr = parts[5];
      if (!isNaN(keyId) && keyStr) {
        targetPorts.forEach((p) => {
          p.ospfMd5Key = { id: keyId, key: keyStr };
        });
        shouldCheckWin = true;
      } else {
        outputs.push({ type: 'error', text: '% Syntax: ip ospf message-digest-key <id> md5 <password>' });
      }
    } else if (lower.startsWith('standby ')) {
      const parts = lower.split(/\s+/);
      const grp = parseInt(parts[1], 10) || 1;
      const sub = parts[2];
      targetPorts.forEach((p) => {
        p.hsrp = p.hsrp || { group: grp, vip: '', priority: 100, preempt: false };
        if (sub === 'ip' && parts[3]) p.hsrp.vip = parts[3];
        else if (sub === 'priority' && parts[3]) p.hsrp.priority = parseInt(parts[3], 10) || 100;
        else if (sub === 'preempt') p.hsrp.preempt = true;
      });
      shouldCheckWin = true;
    } else if (lower === 'no shutdown' || lower === 'no shut') {
      targetPorts.forEach((p) => {
        p.state = 'up';
        if (p.channelGroup) syncPortChannelState(dev, p.channelGroup);
      });
      playPortSound = true;
      outputs.push({
        type: 'output',
        text: `%LINK-3-UPDOWN: Interface ${targetPortIds.join(', ')}, changed state to up`,
      });
      tutorialEvents.push({ action: 'cmd', cmd: 'no shutdown' });
      shouldCheckWin = true;
    } else if (lower === 'shutdown' || lower === 'shut') {
      targetPorts.forEach((p) => {
        p.state = 'down';
      });
      playPortSound = true;
      outputs.push({
        type: 'output',
        text: `%LINK-3-UPDOWN: Interface ${targetPortIds.join(', ')}, changed state to administratively down`,
      });
      shouldCheckWin = true;
    } else if (lower === 'ip nat inside' || lower === 'ip nat outside') {
      const dir = lower.split(/\s+/)[2] as 'inside' | 'outside';
      targetPorts.forEach((p) => {
        p.nat = dir;
      });
      shouldCheckWin = true;
    } else if (lower.startsWith('ip access-group ')) {
      const dir = lower.endsWith('in') ? 'aclIn' : 'aclOut';
      targetPorts.forEach((p) => {
        p[dir] = lower;
      });
      shouldCheckWin = true;
    } else if (lower === 'spanning-tree portfast') {
      outputs.push({ type: 'output', text: '%Warning: portfast enabled on host port.' });
    } else {
      outputs.push({ type: 'error', text: `% Command not recognized in interface config mode: ${cmd}` });
    }

    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents, playPortSound, shouldCheckWin };
  }

  // === ROUTER OSPF CONFIG ===
  if (cliMode === 'config-router') {
    if (lower.startsWith('network ')) {
      dev.ospfNetworks = dev.ospfNetworks || [];
      if (!dev.ospfNetworks.includes(lower)) dev.ospfNetworks.push(lower);
      shouldCheckWin = true;
    } else if (lower.startsWith('area ') && lower.includes('authentication message-digest')) {
      const areaNum = parseInt(lower.split(/\s+/)[1], 10) || 0;
      dev.ospfAreaAuth = dev.ospfAreaAuth || {};
      dev.ospfAreaAuth[areaNum] = 'md5';
      outputs.push({ type: 'output', text: `Area ${areaNum} MD5 authentication enabled.` });
      shouldCheckWin = true;
    } else {
      outputs.push({ type: 'error', text: `% Command not recognized in router config mode: ${cmd}` });
    }
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents, shouldCheckWin };
  }

  // === DHCP POOL CONFIG ===
  if (cliMode === 'config-dhcp') {
    const pool = dev.dhcpPools?.find((p) => p.name === cliContext);
    if (pool) {
      const parts = lower.split(/\s+/);
      if (lower.startsWith('network ') && parts.length >= 3) {
        pool.network = parts[1];
        pool.mask = parts[2] || '255.255.255.0';
        shouldCheckWin = true;
      } else if (lower.startsWith('default-router ') && parts[1]) {
        pool.defaultRouter = parts[1];
        shouldCheckWin = true;
      } else if (lower.startsWith('dns-server ') && parts[1]) {
        pool.dnsServer = parts[1];
        shouldCheckWin = true;
      } else {
        outputs.push({ type: 'error', text: `% Unknown DHCP pool command: ${cmd}` });
      }
    }
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents, shouldCheckWin };
  }

  // === LINE VTY CONFIG ===
  if (cliMode === 'config-line') {
    dev.vty = dev.vty || {};
    if (lower === 'login local') {
      dev.vty.loginLocal = true;
      shouldCheckWin = true;
    } else if (lower.startsWith('transport input ')) {
      dev.vty.transportInput = lower.replace('transport input ', '').trim();
      shouldCheckWin = true;
    } else {
      outputs.push({ type: 'error', text: `% Unknown line command: ${cmd}` });
    }
    return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents, shouldCheckWin };
  }

  return { devices, cables, cliMode, cliContext, cliRangePorts, outputs, tutorialEvents };
}
