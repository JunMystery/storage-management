import {
  Server,
  Network,
  Cpu,
  HardDrive,
  Layers,
  Zap,
  Package,
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  LucideIcon,
} from 'lucide-react';

export function getCategoryIcon(category: string): LucideIcon {
  const c = (category || '').toLowerCase();
  if (c.includes('fiber') || c.includes('optic')) return Network;
  if (c.includes('transceiver') || c.includes('sfp')) return Zap;
  if (c.includes('copper') || c.includes('cable')) return Network;
  if (c.includes('drive') || c.includes('storage') || c.includes('ssd') || c.includes('hdd')) return HardDrive;
  if (c.includes('mount') || c.includes('rail')) return Layers;
  if (c.includes('pdu') || c.includes('power')) return Zap;
  if (c.includes('server') || c.includes('blade')) return Server;
  if (c.includes('cpu') || c.includes('memory') || c.includes('ram')) return Cpu;
  return Package;
}

export function getDeviceTypeIcon(deviceType: string): LucideIcon {
  const d = (deviceType || '').toLowerCase();
  if (d.includes('server') || d.includes('compute')) return Server;
  if (d.includes('switch') || d.includes('router') || d.includes('firewall')) return Network;
  if (d.includes('storage') || d.includes('san') || d.includes('nas')) return HardDrive;
  if (d.includes('pdu') || d.includes('ups') || d.includes('power')) return Zap;
  return Cpu;
}

export function getMovementIcon(movementType: string): LucideIcon {
  const m = (movementType || '').toLowerCase();
  if (m.includes('inbound') || m.includes('receive')) return ArrowDownLeft;
  if (m.includes('outbound') || m.includes('dispatch')) return ArrowUpRight;
  if (m.includes('relocate') || m.includes('mount') || m.includes('unmount')) return RefreshCw;
  return Activity;
}
