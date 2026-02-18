/**
 * ManagerAgent (Orchestrator)
 *
 * Merges proposals from SchedulerAgent, PowerAgent, and HealthAgent.
 * Resolves conflicts using priority hierarchy:
 *   1. Avoid missing pull-out (schedule readiness)
 *   2. Safety / maintenance risk
 *   3. Energy cost / peak optimization
 *
 * IMPORTANT: Any action affecting chargers/power is gated behind
 * human operator approval. No autonomous control of OT/SCADA systems.
 *
 * TODO: In production, this would be a more sophisticated multi-objective
 * optimizer, potentially using constraint programming or an LLM-based
 * reasoning layer for complex trade-off decisions.
 */

import type {
  Bus,
  Charger,
  GridState,
  ScheduleBlock,
  RecommendedAction,
} from "./types";
import { runSchedulerAgent } from "./SchedulerAgent";
import { runPowerAgent } from "./PowerAgent";
import { runHealthAgent } from "./HealthAgent";

export function runAgentPipeline(
  buses: Bus[],
  chargers: Charger[],
  grids: GridState[],
  schedule: ScheduleBlock[]
): RecommendedAction[] {
  // ---- Collect proposals from all agents ----
  const schedulerActions = runSchedulerAgent(buses, chargers, schedule);
  const powerActions = runPowerAgent(chargers, grids);
  const healthActions = runHealthAgent(buses);

  let all = [...schedulerActions, ...powerActions, ...healthActions];

  // ---- Conflict resolution ----
  // If the same entity appears in multiple actions, keep the highest priority (lowest number)
  const entityBestPriority = new Map<string, number>();

  // First pass: record best priority per entity
  for (const action of all) {
    for (const entityId of action.entityIds) {
      const existing = entityBestPriority.get(entityId);
      if (existing === undefined || action.priority < existing) {
        entityBestPriority.set(entityId, action.priority);
      }
    }
  }

  // Second pass: filter — keep action only if at least one of its entities
  // has this action as the best priority
  all = all.filter((action) =>
    action.entityIds.some(
      (entityId) => entityBestPriority.get(entityId) === action.priority
    )
  );

  // Sort by priority (1 = highest)
  all.sort((a, b) => a.priority - b.priority);

  // Cap at 5 actions per cycle to avoid UI flooding
  return all.slice(0, 5);
}
