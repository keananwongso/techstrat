// DepotOS Type Definitions
// All shared types for the electric bus depot management system

// ---- Enums ----

export type DepotId = "marpole" | "poco";

export type BusStatus =
  | "ready"
  | "charging"
  | "in-service"
  | "in-depot"
  | "maintenance";

export type ChargerStatus = "available" | "charging" | "faulted" | "offline";

export type AlertSeverity = "critical" | "warning" | "info";

export type AlertType =
  | "soc-low"
  | "soh-degraded"
  | "charger-fault"
  | "grid-overload"
  | "missed-pullout"
  | "thermal"
  | "breaker-trip"
  | "maintenance-due";

export type ActionType =
  | "assign-charger"
  | "throttle-charger"
  | "swap-bus"
  | "defer-charge"
  | "ground-bus"
  | "dispatch-maintenance"
  | "shed-load"
  | "approve-pullout";

export type ActionStatus =
  | "proposed"
  | "approved"
  | "rejected"
  | "executing"
  | "completed";

export type BlockStatus = "scheduled" | "ready" | "departed" | "at-risk";

// ---- Core Entities ----

export interface Bus {
  busId: string; // e.g., "E40101"
  depotId: DepotId;
  type: "BYD-K9M" | "Nova-LFSe" | "NF-XDE60";
  socPct: number; // 0-100
  sohPct: number; // 0-100 (battery health)
  estRangeKm: number;
  status: BusStatus;
  lastTrip: string | null; // route name
  assignedChargerId: string | null;
  gateNumber: number | null;
  maintenanceRiskScore: number; // 0-100
  temperatureC: number; // battery temperature
  socHistory: number[]; // last 20 readings for sparkline
}

export interface Charger {
  chargerId: string; // e.g., "MRP-C01"
  depotId: DepotId;
  location: string; // bay description
  maxkW: number; // 150 or 300
  currentkW: number;
  status: ChargerStatus;
  connectedBusId: string | null;
  utilizationPct: number;
}

export interface GridState {
  depotId: DepotId;
  currentLoadMW: number;
  siteLimitMW: number;
  transformerTempC: number;
  breakerStatus: "closed" | "open" | "tripped";
  peakDemandMW: number;
  loadHistory: number[]; // last 20 readings for sparkline
  alarms: string[];
}

export interface ScheduleBlock {
  blockId: string; // e.g., "BLK-049-AM"
  depotId: DepotId;
  routeName: string; // e.g., "49 Metrotown-UBC"
  departTime: string; // HH:MM format
  returnTime: string;
  requiredEnergyKWh: number;
  minSocPctAtDeparture: number;
  gate: number;
  assignedBusId: string | null;
  status: BlockStatus;
}

export interface Alert {
  alertId: string;
  depotId: DepotId;
  severity: AlertSeverity;
  type: AlertType;
  busId: string | null;
  chargerId: string | null;
  message: string;
  createdAt: number; // timestamp
  acknowledged: boolean;
}

export interface RecommendedAction {
  actionId: string;
  depotId: DepotId;
  actionType: ActionType;
  agentSource: "scheduler" | "power" | "health" | "manager";
  entityIds: string[]; // bus/charger IDs involved
  justification: string;
  costImpact: "positive" | "neutral" | "negative";
  reliabilityImpact: "positive" | "neutral" | "negative";
  priority: number; // 1 (highest) - 5 (lowest)
  status: ActionStatus;
  createdAt: number;
  resolvedAt: number | null;
}
