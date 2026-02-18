"use client";

import { useDepotStore, selectSelectedBus, selectAlertsForDepot, selectChargersForDepot } from "@/store/useDepotStore";
import { useShallow } from "zustand/react/shallow";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  BatteryCharging,
  Thermometer,
  Gauge,
  Activity,
  AlertTriangle,
  Wrench,
  Route,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { relativeTime, severityColor } from "@/lib/format";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";

export function BusDetailPanel() {
  const bus = useDepotStore(selectSelectedBus);
  const busDetailOpen = useDepotStore((s) => s.busDetailOpen);
  const setBusDetailOpen = useDepotStore((s) => s.setBusDetailOpen);
  const alerts = useDepotStore(useShallow(selectAlertsForDepot));
  const chargers = useDepotStore(useShallow(selectChargersForDepot));

  if (!bus) return null;

  const busAlerts = alerts.filter((a) => a.busId === bus.busId);
  const charger = bus.assignedChargerId
    ? chargers.find((c) => c.chargerId === bus.assignedChargerId)
    : null;

  const socData = bus.socHistory.map((soc, i) => ({ i, soc }));

  const statusColors: Record<string, string> = {
    ready: "bg-emerald-500",
    charging: "bg-blue-500",
    "in-service": "bg-cyan-500",
    "in-depot": "bg-slate-500",
    maintenance: "bg-orange-500",
  };

  return (
    <Sheet open={busDetailOpen} onOpenChange={setBusDetailOpen}>
      <SheetContent className="w-[380px] sm:w-[420px] bg-card border-border">
        <SheetHeader className="pb-2">
          <div className="flex items-center gap-2">
            <SheetTitle className="text-lg font-mono">{bus.busId}</SheetTitle>
            <Badge className={cn("text-[10px]", statusColors[bus.status])}>
              {bus.status.replace("-", " ").toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{bus.type}</p>
        </SheetHeader>

        <div className="h-[calc(100vh-120px)] overflow-y-auto pr-3">
          <div className="space-y-4 pb-6">
            {/* SoC Gauge */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <BatteryCharging className="h-3.5 w-3.5" /> State of Charge
                </span>
                <span
                  className={cn(
                    "text-2xl font-bold tabular-nums",
                    bus.socPct >= 80 ? "text-emerald-400" :
                    bus.socPct >= 40 ? "text-yellow-400" : "text-red-400"
                  )}
                >
                  {Math.round(bus.socPct)}%
                </span>
              </div>
              <Progress
                value={bus.socPct}
                className="h-3"
              />
            </div>

            {/* SoC Sparkline */}
            <div className="rounded-md border border-border/40 p-2">
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">
                SoC History (last 20 readings)
              </p>
              <ResponsiveContainer width="100%" height={50}>
                <LineChart data={socData}>
                  <YAxis domain={[0, 100]} hide />
                  <Line
                    type="monotone"
                    dataKey="soc"
                    stroke={
                      bus.socPct >= 80 ? "#34d399" :
                      bus.socPct >= 40 ? "#facc15" : "#f87171"
                    }
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <Separator />

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <StatItem
                icon={<Activity className="h-3.5 w-3.5" />}
                label="Battery Health (SoH)"
                value={`${bus.sohPct}%`}
                color={bus.sohPct >= 85 ? "text-emerald-400" : bus.sohPct >= 75 ? "text-yellow-400" : "text-red-400"}
              />
              <StatItem
                icon={<Gauge className="h-3.5 w-3.5" />}
                label="Est. Range"
                value={`${bus.estRangeKm} km`}
              />
              <StatItem
                icon={<Thermometer className="h-3.5 w-3.5" />}
                label="Battery Temp"
                value={`${bus.temperatureC}°C`}
                color={bus.temperatureC > 40 ? "text-red-400" : bus.temperatureC > 35 ? "text-yellow-400" : "text-foreground"}
              />
              <StatItem
                icon={<Wrench className="h-3.5 w-3.5" />}
                label="Maint. Risk"
                value={`${bus.maintenanceRiskScore}/100`}
                color={bus.maintenanceRiskScore > 65 ? "text-red-400" : bus.maintenanceRiskScore > 40 ? "text-yellow-400" : "text-foreground"}
              />
            </div>

            {/* Charging Info */}
            {charger && (
              <>
                <Separator />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Currently Charging</p>
                  <div className="rounded-md border border-blue-500/30 bg-blue-500/5 p-2 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Charger</span>
                      <span className="font-mono">{charger.chargerId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Power</span>
                      <span className="font-mono">{charger.currentkW} / {charger.maxkW} kW</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Location</span>
                      <span>{charger.location}</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Last Trip */}
            {bus.lastTrip && (
              <>
                <Separator />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Route className="h-3.5 w-3.5" /> Last Trip
                  </p>
                  <p className="text-sm">Route {bus.lastTrip}</p>
                </div>
              </>
            )}

            {/* Bus Alerts */}
            {busAlerts.length > 0 && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" /> Alerts ({busAlerts.length})
                  </p>
                  {busAlerts.slice(0, 5).map((alert) => (
                    <div
                      key={alert.alertId}
                      className="rounded border border-border/40 p-2 text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant={alert.severity === "critical" ? "destructive" : "outline"} className="text-[9px] h-4">
                          {alert.severity.toUpperCase()}
                        </Badge>
                        <span className="text-[9px] text-muted-foreground">
                          {relativeTime(alert.createdAt)}
                        </span>
                      </div>
                      <p className={severityColor(alert.severity)}>{alert.message}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Data Source Notice */}
            <div className="text-[9px] text-muted-foreground/60 mt-4 space-y-0.5">
              <p>Data sources: Telemetry (ViriCiti/Geotab), CMS, CMMS — Mock</p>
              <p>TODO: Replace with real telematics API (CAN/J1939)</p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function StatItem({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="space-y-0.5">
      <p className="text-[9px] text-muted-foreground flex items-center gap-1">
        {icon} {label}
      </p>
      <p className={cn("text-sm font-semibold tabular-nums", color)}>
        {value}
      </p>
    </div>
  );
}
