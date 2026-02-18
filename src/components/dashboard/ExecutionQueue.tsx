"use client";

import { useDepotStore, selectActionsForDepot } from "@/store/useDepotStore";
import { useShallow } from "zustand/react/shallow";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { actionTypeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ExecutionQueue() {
  const actions = useDepotStore(useShallow(selectActionsForDepot));

  const queuedActions = actions.filter(
    (a) =>
      a.status === "approved" ||
      a.status === "executing" ||
      a.status === "completed" ||
      a.status === "rejected"
  );

  if (queuedActions.length === 0) {
    return (
      <div className="border-t border-border/30">
        <div className="px-3 py-1.5">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
            Execution Queue
          </span>
        </div>
        <div className="text-[10px] text-muted-foreground text-center py-3">
          No actions queued
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-border/30 max-h-[180px] flex flex-col">
      <div className="px-3 py-1.5 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
          Execution Queue
        </span>
        <Badge variant="outline" className="text-[9px] h-4">
          {queuedActions.length}
        </Badge>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="px-2 pb-2 space-y-1">
          {queuedActions.slice(0, 8).map((action) => (
            <div
              key={action.actionId}
              className={cn(
                "flex items-center gap-2 rounded border border-border/30 px-2 py-1.5 text-[10px] transition-opacity",
                action.status === "completed" && "opacity-40"
              )}
            >
              {/* Status Icon */}
              {action.status === "approved" && (
                <Loader2 className="h-3 w-3 text-blue-400 animate-spin shrink-0" />
              )}
              {action.status === "executing" && (
                <Loader2 className="h-3 w-3 text-yellow-400 animate-spin shrink-0" />
              )}
              {action.status === "completed" && (
                <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
              )}
              {action.status === "rejected" && (
                <XCircle className="h-3 w-3 text-red-400 shrink-0" />
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <span className="font-medium truncate block">
                  {actionTypeLabel(action.actionType)}
                </span>
                <span className="text-muted-foreground truncate block">
                  {action.entityIds.join(", ")}
                </span>
              </div>

              {/* Status Badge */}
              <Badge
                variant="outline"
                className={cn(
                  "text-[8px] h-4 shrink-0",
                  action.status === "approved" && "border-blue-500/50 text-blue-400",
                  action.status === "executing" && "border-yellow-500/50 text-yellow-400",
                  action.status === "completed" && "border-emerald-500/50 text-emerald-400",
                  action.status === "rejected" && "border-red-500/50 text-red-400"
                )}
              >
                {action.status}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
