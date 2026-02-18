"use client";

import { useDepotStore, selectAllBusesForDepot, selectChargersForDepot, selectGridForDepot, selectScheduleForDepot, selectAlertsForDepot } from "@/store/useDepotStore";
import { useShallow } from "zustand/react/shallow";
import { Card, CardContent } from "@/components/ui/card";
import { Bus, BatteryCharging, Plug, Gauge, AlertTriangle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  color?: string;
  subtext?: string;
}

function KpiCard({ label, value, icon, color, subtext }: KpiCardProps) {
  return (
    <Card className="bg-card/60 border-border/50">
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              {label}
            </p>
            <p className={cn("text-2xl font-bold tabular-nums", color || "text-foreground")}>
              {value}
            </p>
            {subtext && (
              <p className="text-[10px] text-muted-foreground">{subtext}</p>
            )}
          </div>
          <div className="text-muted-foreground/50">{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export function KpiRow() {
  const buses = useDepotStore(useShallow(selectAllBusesForDepot));
  const chargers = useDepotStore(useShallow(selectChargersForDepot));
  const grid = useDepotStore(selectGridForDepot);
  const schedule = useDepotStore(useShallow(selectScheduleForDepot));
  const alerts = useDepotStore(useShallow(selectAlertsForDepot));

  // Fleet Ready
  const readyCount = buses.filter((b) => b.status === "ready").length;
  const totalBuses = buses.length;
  const readyPct = totalBuses > 0 ? (readyCount / totalBuses) * 100 : 0;

  // Avg SoC
  const avgSoc = totalBuses > 0
    ? buses.reduce((sum, b) => sum + b.socPct, 0) / totalBuses
    : 0;

  // Charger Utilization
  const chargingCount = chargers.filter((c) => c.status === "charging").length;
  const totalChargers = chargers.length;

  // Grid Load
  const loadPct = grid ? (grid.currentLoadMW / grid.siteLimitMW) * 100 : 0;

  // Active Alerts
  const criticalCount = alerts.filter((a) => a.severity === "critical" && !a.acknowledged).length;
  const activeAlertCount = alerts.filter((a) => !a.acknowledged).length;

  // Blocks At-Risk
  const atRiskCount = schedule.filter((s) => s.status === "at-risk").length;

  // Next pull-out
  const nextBlock = schedule.find((s) => s.status !== "departed");

  return (
    <div className="grid grid-cols-6 gap-2 px-4 py-2">
      <KpiCard
        label="Fleet Ready"
        value={`${readyCount}/${totalBuses}`}
        icon={<Bus className="h-5 w-5" />}
        color={readyPct >= 80 ? "text-emerald-400" : readyPct >= 60 ? "text-yellow-400" : "text-red-400"}
        subtext={`${Math.round(readyPct)}% available`}
      />
      <KpiCard
        label="Avg SoC"
        value={`${Math.round(avgSoc)}%`}
        icon={<BatteryCharging className="h-5 w-5" />}
        color={avgSoc >= 70 ? "text-emerald-400" : avgSoc >= 40 ? "text-yellow-400" : "text-red-400"}
      />
      <KpiCard
        label="Chargers Active"
        value={`${chargingCount}/${totalChargers}`}
        icon={<Plug className="h-5 w-5" />}
        subtext={`${totalChargers > 0 ? Math.round((chargingCount / totalChargers) * 100) : 0}% utilization`}
      />
      <KpiCard
        label="Grid Load"
        value={grid ? `${grid.currentLoadMW.toFixed(1)}` : "—"}
        icon={<Gauge className="h-5 w-5" />}
        color={loadPct > 80 ? "text-red-400" : loadPct > 60 ? "text-yellow-400" : "text-emerald-400"}
        subtext={grid ? `of ${grid.siteLimitMW} MW limit` : ""}
      />
      <KpiCard
        label="Active Alerts"
        value={`${activeAlertCount}`}
        icon={<AlertTriangle className="h-5 w-5" />}
        color={criticalCount > 0 ? "text-red-400" : activeAlertCount > 0 ? "text-yellow-400" : "text-emerald-400"}
        subtext={criticalCount > 0 ? `${criticalCount} critical` : "no critical"}
      />
      <KpiCard
        label="Next Pull-out"
        value={nextBlock ? nextBlock.departTime : "—"}
        icon={<Clock className="h-5 w-5" />}
        subtext={nextBlock ? `${nextBlock.routeName}` : ""}
        color={atRiskCount > 0 ? "text-yellow-400" : undefined}
      />
    </div>
  );
}
