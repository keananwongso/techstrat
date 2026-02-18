/**
 * Simulator
 *
 * Client-side simulation engine that advances depot state every tick.
 * Each tick simulates ~5 minutes of depot operations.
 *
 * TODO: In production, all state mutations would come from real-time
 * data feeds:
 * - Telematics: ViriCiti/Geotab API for bus SoC, temp, location
 * - CMS: OCPP MeterValues for charger kW and session status
 * - SCADA: OPC UA reads for grid load, transformer temp, breaker status
 */

import { useDepotStore } from "@/store/useDepotStore";
import { BATTERY_CAPACITY_KWH, RANGE_PER_SOC } from "./data";
import { runAgentPipeline } from "@/agents/ManagerAgent";
import { generateId } from "@/lib/format";
import type { Alert, Bus, Charger, GridState } from "@/agents/types";

const SIM_MINUTES_PER_TICK = 5;

export function simulatorTick(): void {
  const state = useDepotStore.getState();
  const { buses, chargers, grids, schedule } = state;

  // ---- 1. Update SoC for charging buses ----
  // TODO: Replace with real-time telematics SoC data (CAN/J1939 via vendor API)
  const updatedBuses: Bus[] = buses.map((bus) => {
    if (bus.status !== "charging" || !bus.assignedChargerId) return bus;

    const charger = chargers.find((c) => c.chargerId === bus.assignedChargerId);
    if (!charger || charger.status !== "charging") return bus;

    // Energy added: charger kW * simulated minutes / 60
    const energyAddedKWh = (charger.currentkW * SIM_MINUTES_PER_TICK) / 60;
    const socIncrease = (energyAddedKWh / BATTERY_CAPACITY_KWH) * 100;
    const newSoc = Math.min(100, bus.socPct + socIncrease);

    const fullyCharged = newSoc >= 98;
    const newHistory = [...bus.socHistory.slice(-19), Math.round(newSoc)];

    // Slight temperature fluctuation while charging
    const tempDelta = fullyCharged ? -1 : (Math.random() * 1 - 0.3);
    const newTemp = Math.max(20, Math.min(50, bus.temperatureC + tempDelta));

    return {
      ...bus,
      socPct: Math.round(newSoc * 10) / 10,
      estRangeKm: Math.round(newSoc * RANGE_PER_SOC),
      socHistory: newHistory,
      temperatureC: Math.round(newTemp * 10) / 10,
      status: fullyCharged ? ("ready" as const) : bus.status,
      assignedChargerId: fullyCharged ? null : bus.assignedChargerId,
      gateNumber: fullyCharged
        ? [1, 2, 3, 4, 5][Math.floor(Math.random() * 5)]
        : bus.gateNumber,
    };
  });

  // ---- 2. Update chargers based on bus state changes ----
  // TODO: Replace with CMS OCPP StatusNotification and MeterValues
  const updatedChargers: Charger[] = chargers.map((charger) => {
    if (charger.status === "faulted" || charger.status === "offline") return charger;

    if (charger.status === "charging" && charger.connectedBusId) {
      const bus = updatedBuses.find((b) => b.busId === charger.connectedBusId);
      if (!bus || bus.status !== "charging") {
        return {
          ...charger,
          status: "available" as const,
          connectedBusId: null,
          currentkW: 0,
          utilizationPct: 0,
        };
      }
      // Taper charging above 80% SoC
      const taper = bus.socPct > 80 ? Math.max(0.3, 1 - (bus.socPct - 80) / 40) : 1.0;
      const newkW = Math.round(charger.maxkW * taper);
      return {
        ...charger,
        currentkW: newkW,
        utilizationPct: Math.round((newkW / charger.maxkW) * 100),
      };
    }

    return charger;
  });

  // ---- 3. Recalculate grid load per depot ----
  // TODO: Replace with SCADA read via OPC UA to get real site load
  const updatedGrids: GridState[] = grids.map((grid) => {
    const depotChargers = updatedChargers.filter((c) => c.depotId === grid.depotId);
    const totalLoadKW = depotChargers.reduce((sum, c) => sum + c.currentkW, 0);
    const chargingMW = totalLoadKW / 1000;
    // Base building load ~0.3 MW
    const totalMW = Math.round((chargingMW + 0.3) * 100) / 100;
    const newHistory = [...grid.loadHistory.slice(-19), totalMW];

    // Transformer temp correlates with load ratio
    const loadRatio = totalMW / grid.siteLimitMW;
    const tempBase = 45 + loadRatio * 25;
    const tempNoise = Math.random() * 2 - 1;
    const newTemp = Math.round(tempBase + tempNoise);

    return {
      ...grid,
      currentLoadMW: totalMW,
      loadHistory: newHistory,
      transformerTempC: newTemp,
      peakDemandMW: Math.max(grid.peakDemandMW, totalMW),
    };
  });

  // ---- 4. CMS logic: throttle if load > 85% of site limit ----
  // TODO: Replace with CMS smart charging profile management (OCPP SetChargingProfile)
  for (const grid of updatedGrids) {
    if (grid.currentLoadMW > grid.siteLimitMW * 0.85) {
      const targetMW = grid.siteLimitMW * 0.8;
      const ratio = targetMW / grid.currentLoadMW;
      for (const c of updatedChargers) {
        if (c.depotId === grid.depotId && c.status === "charging") {
          c.currentkW = Math.round(c.currentkW * ratio);
          c.utilizationPct = Math.round((c.currentkW / c.maxkW) * 100);
        }
      }
      // Recalc after throttle
      const newLoad = updatedChargers
        .filter((c) => c.depotId === grid.depotId)
        .reduce((sum, c) => sum + c.currentkW, 0) / 1000 + 0.3;
      grid.currentLoadMW = Math.round(newLoad * 100) / 100;
    }
  }

  // ---- 5. Random fault injection (~5% per tick) ----
  const newAlerts: Alert[] = [];
  if (Math.random() < 0.05) {
    const faultScenarios = [
      {
        type: "charger-fault" as const,
        severity: "warning" as const,
        msgFn: (id: string) => `${id} communication intermittent — retrying`,
      },
      {
        type: "thermal" as const,
        severity: "warning" as const,
        msgFn: (id: string) => `${id} battery temperature trending upward`,
      },
      {
        type: "soh-degraded" as const,
        severity: "info" as const,
        msgFn: (id: string) => `${id} SoH trending below fleet average`,
      },
    ];
    const scenario = faultScenarios[Math.floor(Math.random() * faultScenarios.length)];
    const randomBus = updatedBuses[Math.floor(Math.random() * updatedBuses.length)];
    newAlerts.push({
      alertId: generateId("ALT"),
      depotId: randomBus.depotId,
      severity: scenario.severity,
      type: scenario.type,
      busId: randomBus.busId,
      chargerId: null,
      message: scenario.msgFn(randomBus.busId),
      createdAt: Date.now(),
      acknowledged: false,
    });
  }

  // ---- 6. Occasionally generate SoC-based alerts ----
  for (const bus of updatedBuses) {
    if (bus.socPct < 20 && bus.status !== "maintenance" && Math.random() < 0.02) {
      newAlerts.push({
        alertId: generateId("ALT"),
        depotId: bus.depotId,
        severity: "critical",
        type: "soc-low",
        busId: bus.busId,
        chargerId: null,
        message: `${bus.busId} SoC critically low at ${Math.round(bus.socPct)}%`,
        createdAt: Date.now(),
        acknowledged: false,
      });
    }
  }

  // ---- 7. Run agent pipeline (every tick) ----
  const recommendations = runAgentPipeline(
    updatedBuses,
    updatedChargers,
    updatedGrids,
    schedule
  );

  // ---- 8. Commit all state updates ----
  useDepotStore.setState({
    buses: updatedBuses,
    chargers: updatedChargers,
    grids: updatedGrids,
  });

  for (const alert of newAlerts) {
    useDepotStore.getState().addAlert(alert);
  }

  if (recommendations.length > 0) {
    useDepotStore.getState().addActions(recommendations);
  }

  // Clean up old completed actions
  useDepotStore.getState().clearOldCompleted();
  useDepotStore.getState().incrementTick();
}
