/**
 * PowerAgent
 *
 * Objective: Keep grid load under site limit, reduce demand peaks,
 * and protect electrical infrastructure.
 *
 * TODO: Replace with real SCADA/OT integration via OPC UA for live
 * transformer readings and breaker statuses. CMS load management
 * should use OCPP smart charging profiles for proportional curtailment.
 */

import type { Charger, GridState, RecommendedAction } from "./types";
import { generateId } from "@/lib/format";

export function runPowerAgent(
  chargers: Charger[],
  grids: GridState[]
): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  for (const grid of grids) {
    const loadRatio = grid.currentLoadMW / grid.siteLimitMW;
    const depotChargers = chargers.filter(
      (c) => c.depotId === grid.depotId && c.status === "charging"
    );

    // --- Rule 1: Load exceeds 80% of site limit → propose throttling ---
    if (loadRatio > 0.8 && depotChargers.length > 0) {
      const targetMW = grid.siteLimitMW * 0.75;
      const reductionMW = grid.currentLoadMW - targetMW;

      // Throttle lower-power chargers first (preserve fast-charging critical buses)
      const chargersToThrottle = depotChargers
        .sort((a, b) => a.currentkW - b.currentkW)
        .slice(0, Math.ceil(depotChargers.length * 0.4));

      if (chargersToThrottle.length > 0) {
        // TODO: Replace with CMS API call to set charger power (OCPP SetChargingProfile)
        actions.push({
          actionId: generateId("ACT"),
          depotId: grid.depotId,
          actionType: "throttle-charger",
          agentSource: "power",
          entityIds: chargersToThrottle.map((c) => c.chargerId),
          justification: `Grid load at ${Math.round(loadRatio * 100)}% of site limit (${grid.currentLoadMW.toFixed(2)}/${grid.siteLimitMW} MW). Throttle ${chargersToThrottle.length} charger(s) to reduce ~${reductionMW.toFixed(2)} MW.`,
          costImpact: "positive",
          reliabilityImpact: "negative",
          priority: 2,
          status: "proposed",
          createdAt: Date.now(),
          resolvedAt: null,
        });
      }
    }

    // --- Rule 2: Transformer temp > 72°C → propose load shedding ---
    if (grid.transformerTempC > 72 && depotChargers.length > 0) {
      // TODO: Replace with SCADA read via OPC UA to get real transformer temperature
      actions.push({
        actionId: generateId("ACT"),
        depotId: grid.depotId,
        actionType: "shed-load",
        agentSource: "power",
        entityIds: depotChargers.slice(0, 2).map((c) => c.chargerId),
        justification: `Transformer temperature at ${grid.transformerTempC}°C — approaching thermal limit. Shed non-critical charging load.`,
        costImpact: "positive",
        reliabilityImpact: "negative",
        priority: 1,
        status: "proposed",
        createdAt: Date.now(),
        resolvedAt: null,
      });
    }

    // --- Rule 3: Approaching peak demand → propose deferral ---
    if (grid.currentLoadMW > grid.peakDemandMW * 0.95 && depotChargers.length > 2) {
      const deferCandidates = depotChargers
        .filter((c) => {
          const bus = chargers.find((ch) => ch.chargerId === c.chargerId);
          return bus && bus.currentkW < bus.maxkW * 0.5;
        })
        .slice(0, 1);

      if (deferCandidates.length > 0) {
        actions.push({
          actionId: generateId("ACT"),
          depotId: grid.depotId,
          actionType: "defer-charge",
          agentSource: "power",
          entityIds: deferCandidates.map((c) => c.connectedBusId!).filter(Boolean),
          justification: `Approaching peak demand (${grid.currentLoadMW.toFixed(2)} MW). Defer low-priority charging to reduce demand charges.`,
          costImpact: "positive",
          reliabilityImpact: "neutral",
          priority: 3,
          status: "proposed",
          createdAt: Date.now(),
          resolvedAt: null,
        });
      }
    }
  }

  return actions;
}
