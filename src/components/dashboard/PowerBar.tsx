"use client";

import { useDepotStore, selectGridForDepot, selectChargersForDepot } from "@/store/useDepotStore";
import { useShallow } from "zustand/react/shallow";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { Zap, Thermometer, ShieldCheck, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export function PowerBar() {
  const grid = useDepotStore(selectGridForDepot);
  const chargers = useDepotStore(useShallow(selectChargersForDepot));

  if (!grid) return null;

  const loadRatio = grid.currentLoadMW / grid.siteLimitMW;
  const loadPct = Math.round(loadRatio * 100);
  const activeChargers = chargers.filter((c) => c.status === "charging").length;
  const totalPowerkW = chargers.reduce((sum, c) => sum + c.currentkW, 0);

  const historyData = grid.loadHistory.map((val, i) => ({ i, load: val }));

  return (
    <footer className="border-t border-border/50 bg-card/30 px-4 py-2">
      <div className="flex items-center justify-between gap-4">
        {/* Power Budget */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              Power
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-lg font-bold tabular-nums",
                loadPct > 80 ? "text-red-400" :
                loadPct > 60 ? "text-yellow-400" : "text-emerald-400"
              )}
            >
              {grid.currentLoadMW.toFixed(2)}
            </span>
            <span className="text-xs text-muted-foreground">
              / {grid.siteLimitMW} MW
            </span>
          </div>

          {/* Load bar */}
          <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                loadPct > 80 ? "bg-red-500" :
                loadPct > 60 ? "bg-yellow-500" : "bg-emerald-500"
              )}
              style={{ width: `${Math.min(100, loadPct)}%` }}
            />
          </div>
          <span className={cn(
            "text-xs tabular-nums font-medium",
            loadPct > 80 ? "text-red-400" :
            loadPct > 60 ? "text-yellow-400" : "text-emerald-400"
          )}>
            {loadPct}%
          </span>
        </div>

        {/* Grid Load Sparkline */}
        <div className="flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-muted-foreground" />
          <div className="w-32 h-8">
            {/* TODO: Replace with SCADA read via OPC UA to get real site load & alarms */}
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historyData}>
                <Line
                  type="monotone"
                  dataKey="load"
                  stroke={loadPct > 80 ? "#f87171" : loadPct > 60 ? "#facc15" : "#34d399"}
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <span className="text-[9px] text-muted-foreground">60 min</span>
        </div>

        {/* Transformer + Breaker */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Thermometer className="h-3.5 w-3.5 text-muted-foreground" />
            <span className={cn(
              "text-xs tabular-nums font-medium",
              grid.transformerTempC > 70 ? "text-red-400" :
              grid.transformerTempC > 60 ? "text-yellow-400" : "text-foreground"
            )}>
              {grid.transformerTempC}°C
            </span>
            <span className="text-[9px] text-muted-foreground">Xfmr</span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className={cn(
              "h-2 w-2 rounded-full",
              grid.breakerStatus === "closed" ? "bg-emerald-400" : "bg-red-400"
            )} />
            <span className="text-[9px] text-muted-foreground">Breaker</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs tabular-nums">{activeChargers}</span>
            <span className="text-[9px] text-muted-foreground">chargers</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs tabular-nums">{Math.round(totalPowerkW)}</span>
            <span className="text-[9px] text-muted-foreground">kW total</span>
          </div>
        </div>

        {/* SCADA Source + Safety */}
        <div className="flex items-center gap-2">
          <span className="text-[8px] text-muted-foreground/50">
            SCADA/OT — Mock
          </span>
          <div className="flex items-center gap-1 text-[9px] text-yellow-400/70">
            <ShieldCheck className="h-3 w-3" />
            <span className="hidden xl:inline">All control actions require operator approval</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
