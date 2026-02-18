"use client";

import { useState } from "react";
import { useDepotStore, selectActionsForDepot } from "@/store/useDepotStore";
import { useShallow } from "zustand/react/shallow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Zap,
  ArrowRightLeft,
  BatteryCharging,
  ShieldAlert,
  Wrench,
  Gauge,
  CheckCircle2,
  ThumbsDown,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { actionTypeLabel, relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { RecommendedAction } from "@/agents/types";

const ACTION_ICONS: Record<string, React.ReactNode> = {
  "assign-charger": <BatteryCharging className="h-3.5 w-3.5" />,
  "throttle-charger": <Gauge className="h-3.5 w-3.5" />,
  "swap-bus": <ArrowRightLeft className="h-3.5 w-3.5" />,
  "defer-charge": <Zap className="h-3.5 w-3.5" />,
  "ground-bus": <ShieldAlert className="h-3.5 w-3.5" />,
  "dispatch-maintenance": <Wrench className="h-3.5 w-3.5" />,
  "shed-load": <Gauge className="h-3.5 w-3.5" />,
  "approve-pullout": <CheckCircle2 className="h-3.5 w-3.5" />,
};

const AGENT_COLORS: Record<string, string> = {
  scheduler: "bg-blue-500/20 text-blue-400",
  power: "bg-orange-500/20 text-orange-400",
  health: "bg-emerald-500/20 text-emerald-400",
  manager: "bg-purple-500/20 text-purple-400",
};

function ImpactIndicator({ impact, label }: { impact: string; label: string }) {
  return (
    <div className="flex items-center gap-0.5 text-[9px]">
      <span className="text-muted-foreground">{label}:</span>
      {impact === "positive" && <TrendingUp className="h-3 w-3 text-emerald-400" />}
      {impact === "negative" && <TrendingDown className="h-3 w-3 text-red-400" />}
      {impact === "neutral" && <Minus className="h-3 w-3 text-muted-foreground" />}
    </div>
  );
}

export function ActionsPanel() {
  const actions = useDepotStore(useShallow(selectActionsForDepot));
  const updateActionStatus = useDepotStore((s) => s.updateActionStatus);
  const [approveDialogAction, setApproveDialogAction] = useState<RecommendedAction | null>(null);

  const proposedActions = actions.filter((a) => a.status === "proposed");

  const handleApprove = (action: RecommendedAction) => {
    // IMPORTANT: Human-in-the-loop — all actions affecting OT/SCADA require operator approval
    // TODO: Replace with CMS API call to set charger power (e.g., OCPP SetChargingProfile)
    // TODO: Replace with SCADA write via OPC UA for grid control actions
    updateActionStatus(action.actionId, "approved");

    // Simulate execution delay
    setTimeout(() => {
      updateActionStatus(action.actionId, "executing");
    }, 1500);
    setTimeout(() => {
      updateActionStatus(action.actionId, "completed");
    }, 4000);

    setApproveDialogAction(null);
  };

  const handleReject = (action: RecommendedAction) => {
    updateActionStatus(action.actionId, "rejected");
    setApproveDialogAction(null);
  };

  return (
    <>
      <div className="h-full overflow-y-auto">
        <div className="p-2 space-y-1.5">
          {proposedActions.length === 0 && (
            <div className="text-xs text-muted-foreground text-center py-8">
              No pending actions — agents are monitoring
            </div>
          )}
          {proposedActions.map((action) => (
            <div
              key={action.actionId}
              className="rounded-md border border-border/40 p-2 space-y-1.5"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {ACTION_ICONS[action.actionType] || <Zap className="h-3.5 w-3.5" />}
                  <span className="text-[11px] font-medium">
                    {actionTypeLabel(action.actionType)}
                  </span>
                </div>
                <Badge className={cn("text-[8px] h-4 px-1.5", AGENT_COLORS[action.agentSource])}>
                  {action.agentSource}
                </Badge>
              </div>

              {/* Entities */}
              <div className="flex items-center gap-1 flex-wrap">
                {action.entityIds.map((id) => (
                  <Badge key={id} variant="outline" className="text-[9px] h-4 font-mono">
                    {id}
                  </Badge>
                ))}
              </div>

              {/* Justification */}
              <p className="text-[10px] text-muted-foreground leading-snug">
                {action.justification}
              </p>

              {/* Impact + Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ImpactIndicator impact={action.costImpact} label="Cost" />
                  <ImpactIndicator impact={action.reliabilityImpact} label="Reliability" />
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-[10px] px-2 text-muted-foreground"
                    onClick={() => handleReject(action)}
                  >
                    <ThumbsDown className="h-3 w-3 mr-0.5" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    className="h-6 text-[10px] px-2"
                    onClick={() => setApproveDialogAction(action)}
                  >
                    <CheckCircle2 className="h-3 w-3 mr-0.5" />
                    Approve
                  </Button>
                </div>
              </div>

              <div className="text-[8px] text-muted-foreground/50">
                {relativeTime(action.createdAt)} · Priority {action.priority}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Approval Dialog — Human-in-the-Loop */}
      <Dialog
        open={approveDialogAction !== null}
        onOpenChange={(open) => !open && setApproveDialogAction(null)}
      >
        {approveDialogAction && (
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {ACTION_ICONS[approveDialogAction.actionType]}
                Approve: {actionTypeLabel(approveDialogAction.actionType)}
              </DialogTitle>
              <DialogDescription>
                This action requires operator approval before execution.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                  What will happen
                </p>
                <p className="text-sm">{approveDialogAction.justification}</p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                  Affected entities
                </p>
                <div className="flex gap-1 flex-wrap">
                  {approveDialogAction.entityIds.map((id) => (
                    <Badge key={id} variant="outline" className="font-mono">
                      {id}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <ImpactIndicator impact={approveDialogAction.costImpact} label="Cost Impact" />
                <ImpactIndicator impact={approveDialogAction.reliabilityImpact} label="Reliability Impact" />
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                  Data sources used
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Telemetry (ViriCiti/Geotab), CMS (OCPP), SCADA/OT, Schedule (GIRO/Trapeze) — Mock
                </p>
              </div>

              <div className="rounded border border-yellow-500/30 bg-yellow-500/5 p-2">
                <p className="text-[10px] text-yellow-400">
                  Safety Notice: This action will be queued for execution. No direct control of OT/SCADA systems is performed without operator approval.
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => handleReject(approveDialogAction)}
              >
                Reject
              </Button>
              <Button onClick={() => handleApprove(approveDialogAction)}>
                Approve & Execute
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
