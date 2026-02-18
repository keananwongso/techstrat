import type { AlertSeverity } from "@/agents/types";

export function socColor(pct: number): string {
  if (pct >= 80) return "text-emerald-400";
  if (pct >= 40) return "text-yellow-400";
  return "text-red-400";
}

export function socBgColor(pct: number): string {
  if (pct >= 80) return "bg-emerald-500";
  if (pct >= 40) return "bg-yellow-500";
  return "bg-red-500";
}

export function socBgMuted(pct: number): string {
  if (pct >= 80) return "bg-emerald-500/20";
  if (pct >= 40) return "bg-yellow-500/20";
  return "bg-red-500/20";
}

export function socHex(pct: number): string {
  if (pct >= 80) return "#34d399";
  if (pct >= 40) return "#facc15";
  return "#f87171";
}

export function severityColor(s: AlertSeverity): string {
  if (s === "critical") return "text-red-400";
  if (s === "warning") return "text-yellow-400";
  return "text-blue-400";
}

export function severityBadgeVariant(
  s: AlertSeverity
): "destructive" | "outline" | "secondary" {
  if (s === "critical") return "destructive";
  if (s === "warning") return "outline";
  return "secondary";
}

export function formatMW(mw: number): string {
  return `${mw.toFixed(2)} MW`;
}

export function formatKW(kw: number): string {
  return `${Math.round(kw)} kW`;
}

export function formatPct(pct: number): string {
  return `${Math.round(pct)}%`;
}

export function timeUntil(departTime: string): string {
  const [h, m] = departTime.split(":").map(Number);
  const now = new Date();
  const dept = new Date();
  dept.setHours(h, m, 0, 0);
  const diffMs = dept.getTime() - now.getTime();
  if (diffMs < 0) return "Departed";
  const hours = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function relativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const secs = Math.floor(diffMs / 1000);
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  return `${hours}h ago`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function actionTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    "assign-charger": "Assign Charger",
    "throttle-charger": "Throttle Charger",
    "swap-bus": "Swap Bus",
    "defer-charge": "Defer Charging",
    "ground-bus": "Ground Bus",
    "dispatch-maintenance": "Dispatch Maintenance",
    "shed-load": "Shed Load",
    "approve-pullout": "Approve Pull-out",
  };
  return labels[type] || type;
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    ready: "Ready",
    charging: "Charging",
    "in-service": "In Service",
    "in-depot": "In Depot",
    maintenance: "Maintenance",
  };
  return labels[status] || status;
}
