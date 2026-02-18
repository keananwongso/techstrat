"use client";

import { useDepotStore, selectScheduleForDepot, selectAllBusesForDepot } from "@/store/useDepotStore";
import { useShallow } from "zustand/react/shallow";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, AlertTriangle, CheckCircle2 } from "lucide-react";
import { timeUntil } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ScheduleList() {
  const schedule = useDepotStore(useShallow(selectScheduleForDepot));
  const buses = useDepotStore(useShallow(selectAllBusesForDepot));
  const selectBus = useDepotStore((s) => s.selectBus);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/30">
        <div>
          <h2 className="text-sm font-semibold">Operational Plan</h2>
          <p className="text-[9px] text-muted-foreground">
            {/* TODO: Replace schedule blocks with GIRO/Trapeze export feed (GTFS-like or vendor API) */}
            Scheduling (GIRO/Trapeze) — Mock
          </p>
        </div>
        <Badge variant="outline" className="text-[10px] h-5">
          {schedule.length} blocks
        </Badge>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="p-2 space-y-1.5">
          {schedule.map((block) => {
            const assignedBus = block.assignedBusId
              ? buses.find((b) => b.busId === block.assignedBusId)
              : null;
            const isAtRisk = block.status === "at-risk";
            const isReady = block.status === "ready";
            const countdown = timeUntil(block.departTime);
            const hasDeparted = countdown === "Departed";

            return (
              <div
                key={block.blockId}
                className={cn(
                  "rounded-md border border-border/40 p-2.5 space-y-1.5 transition-colors",
                  isAtRisk && "border-yellow-500/40 bg-yellow-500/5",
                  hasDeparted && "opacity-40"
                )}
              >
                {/* Route + Time */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium truncate flex-1">
                    {block.routeName}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs font-mono tabular-nums">
                      {block.departTime}
                    </span>
                  </div>
                </div>

                {/* Countdown + Gate */}
                <div className="flex items-center justify-between text-[10px]">
                  <span className={cn(
                    "font-medium",
                    hasDeparted ? "text-muted-foreground" : countdown.startsWith("0") || countdown.length < 4 ? "text-yellow-400" : "text-muted-foreground"
                  )}>
                    {countdown}
                  </span>
                  <span className="text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-2.5 w-2.5" />
                    Gate {block.gate}
                  </span>
                </div>

                {/* Bus assignment */}
                <div className="flex items-center justify-between">
                  {assignedBus ? (
                    <button
                      className="flex items-center gap-1.5 text-[10px] hover:underline"
                      onClick={() => selectBus(assignedBus.busId)}
                    >
                      <span className="font-mono font-medium">
                        {assignedBus.busId}
                      </span>
                      <span
                        className={cn(
                          "font-bold tabular-nums",
                          assignedBus.socPct >= 80 ? "text-emerald-400" :
                          assignedBus.socPct >= 40 ? "text-yellow-400" : "text-red-400"
                        )}
                      >
                        {Math.round(assignedBus.socPct)}%
                      </span>
                    </button>
                  ) : (
                    <span className="text-[10px] text-muted-foreground italic">
                      Unassigned
                    </span>
                  )}

                  {/* Status */}
                  {isAtRisk && (
                    <Badge variant="outline" className="text-[9px] h-4 border-yellow-500/50 text-yellow-400 gap-0.5">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      At Risk
                    </Badge>
                  )}
                  {isReady && (
                    <Badge variant="outline" className="text-[9px] h-4 border-emerald-500/50 text-emerald-400 gap-0.5">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      Ready
                    </Badge>
                  )}
                  {block.status === "scheduled" && (
                    <Badge variant="secondary" className="text-[9px] h-4">
                      Scheduled
                    </Badge>
                  )}
                </div>

                {/* Energy requirement */}
                <div className="text-[9px] text-muted-foreground">
                  Req: {block.requiredEnergyKWh} kWh · Min SoC {block.minSocPctAtDeparture}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
