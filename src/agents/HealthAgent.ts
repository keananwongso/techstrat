/**
 * HealthAgent
 *
 * Objective: Minimize failure risk by flagging buses with degraded
 * battery health, elevated temperatures, or high maintenance risk.
 *
 * TODO: Replace with predictive maintenance model consuming real
 * telematics data (CAN/J1939 via ViriCiti/Geotab) and CMMS work
 * order history (Maximo/SAP PM API).
 */

import type { Bus, RecommendedAction } from "./types";
import { generateId } from "@/lib/format";

export function runHealthAgent(buses: Bus[]): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  for (const bus of buses) {
    if (bus.status === "in-service") continue; // Can't act on in-service buses

    // --- Rule 1: SoH below 80% → ground for inspection ---
    if (bus.sohPct < 80 && bus.status !== "maintenance") {
      // TODO: Replace with CMMS API (Maximo/SAP PM) to create inspection work order
      actions.push({
        actionId: generateId("ACT"),
        depotId: bus.depotId,
        actionType: "ground-bus",
        agentSource: "health",
        entityIds: [bus.busId],
        justification: `${bus.busId} SoH at ${bus.sohPct}% — below safe operating threshold (80%). Ground for battery cell inspection.`,
        costImpact: "negative",
        reliabilityImpact: "positive",
        priority: 2,
        status: "proposed",
        createdAt: Date.now(),
        resolvedAt: null,
      });
    }

    // --- Rule 2: High maintenance risk score → schedule maintenance ---
    if (bus.maintenanceRiskScore > 65 && bus.status !== "maintenance") {
      // TODO: Replace with CMMS API to create preventive maintenance work order
      actions.push({
        actionId: generateId("ACT"),
        depotId: bus.depotId,
        actionType: "dispatch-maintenance",
        agentSource: "health",
        entityIds: [bus.busId],
        justification: `${bus.busId} maintenance risk score ${bus.maintenanceRiskScore}/100. Schedule preventive maintenance to avoid in-service failure.`,
        costImpact: "negative",
        reliabilityImpact: "positive",
        priority: 3,
        status: "proposed",
        createdAt: Date.now(),
        resolvedAt: null,
      });
    }

    // --- Rule 3: Battery temperature > 40°C while charging → defer charge ---
    if (bus.temperatureC > 40 && bus.status === "charging") {
      // TODO: Replace with CMS API to pause charging session (OCPP RemoteStopTransaction)
      actions.push({
        actionId: generateId("ACT"),
        depotId: bus.depotId,
        actionType: "defer-charge",
        agentSource: "health",
        entityIds: [bus.busId],
        justification: `${bus.busId} battery at ${bus.temperatureC}°C while charging — exceeds thermal limit. Pause charging to allow cooldown.`,
        costImpact: "neutral",
        reliabilityImpact: "positive",
        priority: 2,
        status: "proposed",
        createdAt: Date.now(),
        resolvedAt: null,
      });
    }
  }

  return actions;
}
