import { create } from "zustand";
import type {
  Bus,
  Charger,
  GridState,
  ScheduleBlock,
  Alert,
  RecommendedAction,
  DepotId,
  ActionStatus,
  BusStatus,
} from "@/agents/types";
import {
  createInitialBuses,
  createInitialChargers,
  createInitialGrid,
  createInitialSchedule,
  createInitialAlerts,
} from "@/mock/data";

export interface DepotState {
  // ---- Entity state ----
  buses: Bus[];
  chargers: Charger[];
  grids: GridState[];
  schedule: ScheduleBlock[];
  alerts: Alert[];
  actions: RecommendedAction[];

  // ---- UI state ----
  selectedDepot: DepotId;
  selectedBusId: string | null;
  busDetailOpen: boolean;
  activeRightTab: "alerts" | "actions";
  simRunning: boolean;
  tickCount: number;

  // ---- Filters ----
  statusFilter: BusStatus | "all";
  socFilter: "all" | "low" | "mid" | "high"; // <40, 40-80, >80

  // ---- Entity mutators ----
  setBuses: (buses: Bus[]) => void;
  setChargers: (chargers: Charger[]) => void;
  setGrids: (grids: GridState[]) => void;
  setSchedule: (schedule: ScheduleBlock[]) => void;

  // ---- Alert / Action mutators ----
  addAlert: (alert: Alert) => void;
  acknowledgeAlert: (alertId: string) => void;
  addActions: (actions: RecommendedAction[]) => void;
  updateActionStatus: (actionId: string, status: ActionStatus) => void;
  clearOldCompleted: () => void;

  // ---- UI mutators ----
  setSelectedDepot: (depot: DepotId) => void;
  selectBus: (busId: string | null) => void;
  setBusDetailOpen: (open: boolean) => void;
  setActiveRightTab: (tab: "alerts" | "actions") => void;
  toggleSim: () => void;
  incrementTick: () => void;
  setStatusFilter: (filter: BusStatus | "all") => void;
  setSocFilter: (filter: "all" | "low" | "mid" | "high") => void;
}

export const useDepotStore = create<DepotState>()((set, get) => ({
  // Initial state from mock data factories
  buses: createInitialBuses(),
  chargers: createInitialChargers(),
  grids: createInitialGrid(),
  schedule: createInitialSchedule(),
  alerts: createInitialAlerts(),
  actions: [],

  selectedDepot: "marpole",
  selectedBusId: null,
  busDetailOpen: false,
  activeRightTab: "alerts",
  simRunning: true,
  tickCount: 0,

  statusFilter: "all",
  socFilter: "all",

  // -- Entity mutators --
  setBuses: (buses) => set({ buses }),
  setChargers: (chargers) => set({ chargers }),
  setGrids: (grids) => set({ grids }),
  setSchedule: (schedule) => set({ schedule }),

  // -- Alert / Action mutators --
  addAlert: (alert) =>
    set((s) => ({ alerts: [alert, ...s.alerts].slice(0, 50) })),

  acknowledgeAlert: (alertId) =>
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.alertId === alertId ? { ...a, acknowledged: true } : a
      ),
    })),

  addActions: (newActions) =>
    set((s) => {
      // Deduplicate: don't add actions with same entityIds and actionType that already exist as proposed
      const existing = new Set(
        s.actions
          .filter((a) => a.status === "proposed")
          .map((a) => `${a.actionType}:${a.entityIds.sort().join(",")}`)
      );
      const unique = newActions.filter(
        (a) => !existing.has(`${a.actionType}:${a.entityIds.sort().join(",")}`)
      );
      return { actions: [...unique, ...s.actions] };
    }),

  updateActionStatus: (actionId, status) =>
    set((s) => ({
      actions: s.actions.map((a) =>
        a.actionId === actionId
          ? { ...a, status, resolvedAt: status === "completed" ? Date.now() : a.resolvedAt }
          : a
      ),
    })),

  clearOldCompleted: () =>
    set((s) => ({
      actions: s.actions.filter(
        (a) => a.status !== "completed" || (a.resolvedAt && Date.now() - a.resolvedAt < 30000)
      ),
    })),

  // -- UI mutators --
  setSelectedDepot: (depot) => set({ selectedDepot: depot }),

  selectBus: (busId) =>
    set({ selectedBusId: busId, busDetailOpen: busId !== null }),

  setBusDetailOpen: (open) =>
    set((s) => ({
      busDetailOpen: open,
      selectedBusId: open ? s.selectedBusId : null,
    })),

  setActiveRightTab: (tab) => set({ activeRightTab: tab }),
  toggleSim: () => set((s) => ({ simRunning: !s.simRunning })),
  incrementTick: () => set((s) => ({ tickCount: s.tickCount + 1 })),
  setStatusFilter: (filter) => set({ statusFilter: filter }),
  setSocFilter: (filter) => set({ socFilter: filter }),
}));

// ---- Selector helpers ----

export const selectBusesForDepot = (state: DepotState) => {
  let buses = state.buses.filter((b) => b.depotId === state.selectedDepot);
  if (state.statusFilter !== "all") {
    buses = buses.filter((b) => b.status === state.statusFilter);
  }
  if (state.socFilter !== "all") {
    buses = buses.filter((b) => {
      if (state.socFilter === "low") return b.socPct < 40;
      if (state.socFilter === "mid") return b.socPct >= 40 && b.socPct < 80;
      return b.socPct >= 80;
    });
  }
  return buses;
};

export const selectAllBusesForDepot = (state: DepotState) =>
  state.buses.filter((b) => b.depotId === state.selectedDepot);

export const selectChargersForDepot = (state: DepotState) =>
  state.chargers.filter((c) => c.depotId === state.selectedDepot);

export const selectGridForDepot = (state: DepotState) =>
  state.grids.find((g) => g.depotId === state.selectedDepot)!;

export const selectScheduleForDepot = (state: DepotState) =>
  state.schedule
    .filter((s) => s.depotId === state.selectedDepot)
    .sort((a, b) => a.departTime.localeCompare(b.departTime));

export const selectAlertsForDepot = (state: DepotState) =>
  state.alerts.filter((a) => a.depotId === state.selectedDepot);

export const selectActionsForDepot = (state: DepotState) =>
  state.actions.filter((a) => a.depotId === state.selectedDepot);

export const selectSelectedBus = (state: DepotState) =>
  state.buses.find((b) => b.busId === state.selectedBusId) ?? null;
