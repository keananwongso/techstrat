/**
 * SchedulerAgent
 *
 * Objective: Ensure every upcoming schedule block has a bus assigned
 * with sufficient SoC to meet the route's energy requirement.
 *
 * TODO: Replace with real scheduling optimizer integrating GIRO/Trapeze
 * block data, factoring in driver availability and layover constraints.
 */

import type { Bus, Charger, ScheduleBlock, RecommendedAction } from "./types";
import { generateId } from "@/lib/format";

export function runSchedulerAgent(
  buses: Bus[],
  chargers: Charger[],
  schedule: ScheduleBlock[]
): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  for (const block of schedule) {
    if (block.status === "departed") continue;

    // --- Case 1: No bus assigned ---
    if (!block.assignedBusId) {
      const candidate = buses
        .filter(
          (b) =>
            b.depotId === block.depotId &&
            b.status === "ready" &&
            b.socPct >= block.minSocPctAtDeparture &&
            b.maintenanceRiskScore < 50
        )
        .sort((a, b) => b.socPct - a.socPct)[0];

      if (candidate) {
        actions.push({
          actionId: generateId("ACT"),
          depotId: block.depotId,
          actionType: "approve-pullout",
          agentSource: "scheduler",
          entityIds: [candidate.busId, block.blockId],
          justification: `Assign ${candidate.busId} (SoC ${Math.round(candidate.socPct)}%) to ${block.routeName} departing ${block.departTime}`,
          costImpact: "neutral",
          reliabilityImpact: "positive",
          priority: 2,
          status: "proposed",
          createdAt: Date.now(),
          resolvedAt: null,
        });
      }
      continue;
    }

    // --- Case 2: Assigned bus has insufficient SoC ---
    const assignedBus = buses.find((b) => b.busId === block.assignedBusId);
    if (!assignedBus) continue;

    if (assignedBus.socPct < block.minSocPctAtDeparture) {
      // Sub-case 2a: Bus not charging yet — try to assign a charger
      if (assignedBus.status !== "charging") {
        const availableCharger = chargers.find(
          (c) => c.depotId === block.depotId && c.status === "available"
        );

        if (availableCharger) {
          // TODO: Replace with CMS API call to initiate charging session (OCPP RemoteStartTransaction)
          actions.push({
            actionId: generateId("ACT"),
            depotId: block.depotId,
            actionType: "assign-charger",
            agentSource: "scheduler",
            entityIds: [assignedBus.busId, availableCharger.chargerId],
            justification: `${assignedBus.busId} needs ${block.minSocPctAtDeparture}% for ${block.routeName} at ${block.departTime}, currently at ${Math.round(assignedBus.socPct)}%. Assign to ${availableCharger.chargerId}.`,
            costImpact: "neutral",
            reliabilityImpact: "positive",
            priority: 1,
            status: "proposed",
            createdAt: Date.now(),
            resolvedAt: null,
          });
        } else {
          // Sub-case 2b: No charger available — try to swap with a ready bus
          const swapCandidate = buses.find(
            (b) =>
              b.depotId === block.depotId &&
              b.status === "ready" &&
              b.socPct >= block.minSocPctAtDeparture &&
              b.busId !== assignedBus.busId &&
              b.maintenanceRiskScore < 50
          );

          if (swapCandidate) {
            actions.push({
              actionId: generateId("ACT"),
              depotId: block.depotId,
              actionType: "swap-bus",
              agentSource: "scheduler",
              entityIds: [assignedBus.busId, swapCandidate.busId, block.blockId],
              justification: `Swap ${assignedBus.busId} (${Math.round(assignedBus.socPct)}%) → ${swapCandidate.busId} (${Math.round(swapCandidate.socPct)}%) for ${block.routeName}`,
              costImpact: "neutral",
              reliabilityImpact: "positive",
              priority: 1,
              status: "proposed",
              createdAt: Date.now(),
              resolvedAt: null,
            });
          }
        }
      }
    }
  }

  return actions;
}
