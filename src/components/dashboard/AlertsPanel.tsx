"use client";

import { useDepotStore, selectAlertsForDepot } from "@/store/useDepotStore";
import { useShallow } from "zustand/react/shallow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, AlertTriangle, Info, AlertCircle } from "lucide-react";
import { relativeTime, severityBadgeVariant } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AlertsPanel() {
  const alerts = useDepotStore(useShallow(selectAlertsForDepot));
  const acknowledgeAlert = useDepotStore((s) => s.acknowledgeAlert);
  const selectBus = useDepotStore((s) => s.selectBus);

  const sortedAlerts = [...alerts].sort((a, b) => b.createdAt - a.createdAt);

  const SeverityIcon = ({ severity }: { severity: string }) => {
    if (severity === "critical") return <AlertCircle className="h-3 w-3 text-red-400" />;
    if (severity === "warning") return <AlertTriangle className="h-3 w-3 text-yellow-400" />;
    return <Info className="h-3 w-3 text-blue-400" />;
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-2 space-y-1.5">
        {sortedAlerts.length === 0 && (
          <div className="text-xs text-muted-foreground text-center py-8">
            No alerts for this depot
          </div>
        )}
        {sortedAlerts.map((alert) => (
          <div
            key={alert.alertId}
            className={cn(
              "rounded-md border border-border/40 p-2 space-y-1 transition-opacity",
              alert.acknowledged && "opacity-40"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <SeverityIcon severity={alert.severity} />
                <Badge
                  variant={severityBadgeVariant(alert.severity)}
                  className="text-[9px] h-4"
                >
                  {alert.severity.toUpperCase()}
                </Badge>
                {alert.type && (
                  <span className="text-[9px] text-muted-foreground">
                    {alert.type.replace("-", " ")}
                  </span>
                )}
              </div>
              <span className="text-[9px] text-muted-foreground tabular-nums">
                {relativeTime(alert.createdAt)}
              </span>
            </div>

            <p className="text-[11px] text-foreground/90 leading-snug">
              {alert.message}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {alert.busId && (
                  <button
                    className="text-[10px] font-mono text-primary hover:underline"
                    onClick={() => selectBus(alert.busId!)}
                  >
                    {alert.busId}
                  </button>
                )}
                {alert.chargerId && (
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {alert.chargerId}
                  </span>
                )}
              </div>
              {!alert.acknowledged && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 text-[9px] px-1.5 text-muted-foreground hover:text-foreground"
                  onClick={() => acknowledgeAlert(alert.alertId)}
                >
                  <Check className="h-3 w-3 mr-0.5" />
                  Ack
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
