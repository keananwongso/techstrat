"use client";

import { useDepotStore, selectAllBusesForDepot, selectChargersForDepot } from "@/store/useDepotStore";
import { useShallow } from "zustand/react/shallow";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Plug, BatteryCharging, Wrench, Bus, ArrowUpRight } from "lucide-react";

// Layout: Charger bays in rows, then parking/staging area
// We render a grid-based depot view rather than raw SVG for easier responsiveness

export function DepotMap() {
  const buses = useDepotStore(useShallow(selectAllBusesForDepot));
  const chargers = useDepotStore(useShallow(selectChargersForDepot));
  const selectedBusId = useDepotStore((s) => s.selectedBusId);
  const selectBus = useDepotStore((s) => s.selectBus);

  // Separate buses by category
  const chargingBuses = buses.filter((b) => b.status === "charging");
  const depotBuses = buses.filter(
    (b) => b.status === "ready" || b.status === "in-depot" || b.status === "maintenance"
  );
  const inServiceBuses = buses.filter((b) => b.status === "in-service");

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/30">
        <div>
          <h2 className="text-sm font-semibold">Real-Time Fleet & Yard</h2>
          <p className="text-[9px] text-muted-foreground">
            {/* TODO: Replace with telematics vendor API (ViriCiti/Geotab) for real-time CAN/J1939 data */}
            Telemetry (ViriCiti/Geotab) — Mock · CMS — Mock
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Legend />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-3 space-y-4">
          {/* Gate Lanes */}
          <div>
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">
              Departure Gates
            </div>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((gate) => {
                const busAtGate = depotBuses.find(
                  (b) => b.gateNumber === gate && b.status === "ready"
                );
                return (
                  <div
                    key={gate}
                    className={cn(
                      "flex-1 h-14 rounded border border-dashed flex flex-col items-center justify-center gap-0.5 transition-colors",
                      busAtGate
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : "border-border/40 bg-card/30"
                    )}
                  >
                    <span className="text-[9px] text-muted-foreground">
                      Gate {gate}
                    </span>
                    {busAtGate && (
                      <button
                        className="text-[10px] font-mono font-medium hover:underline"
                        onClick={() => selectBus(busAtGate.busId)}
                      >
                        {busAtGate.busId}
                      </button>
                    )}
                    {busAtGate && (
                      <ArrowUpRight className="h-2.5 w-2.5 text-emerald-400" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Charger Bays */}
          <div>
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5 flex items-center gap-1">
              <Plug className="h-3 w-3" /> Charger Bays
            </div>
            <div className="grid grid-cols-4 gap-2">
              {chargers.map((charger) => {
                const connectedBus = charger.connectedBusId
                  ? buses.find((b) => b.busId === charger.connectedBusId)
                  : null;
                const isSelected = connectedBus?.busId === selectedBusId;

                return (
                  <div
                    key={charger.chargerId}
                    className={cn(
                      "rounded-md border p-2 transition-all cursor-pointer min-h-[72px]",
                      charger.status === "charging" && "border-blue-500/40 bg-blue-500/5",
                      charger.status === "available" && "border-border/40 bg-card/30",
                      charger.status === "faulted" && "border-red-500/40 bg-red-500/5",
                      charger.status === "offline" && "border-border/20 bg-card/10 opacity-50",
                      isSelected && "ring-1 ring-primary"
                    )}
                    onClick={() => connectedBus && selectBus(connectedBus.busId)}
                  >
                    {/* Charger header */}
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] font-mono text-muted-foreground">
                        {charger.chargerId}
                      </span>
                      <ChargerStatusDot status={charger.status} />
                    </div>

                    {connectedBus ? (
                      <div className="space-y-0.5">
                        <div className="text-[11px] font-mono font-medium">
                          {connectedBus.busId}
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all",
                                connectedBus.socPct >= 80 ? "bg-emerald-500" :
                                connectedBus.socPct >= 40 ? "bg-yellow-500" : "bg-red-500"
                              )}
                              style={{ width: `${connectedBus.socPct}%` }}
                            />
                          </div>
                          <span className={cn(
                            "text-[10px] font-bold tabular-nums",
                            connectedBus.socPct >= 80 ? "text-emerald-400" :
                            connectedBus.socPct >= 40 ? "text-yellow-400" : "text-red-400"
                          )}>
                            {Math.round(connectedBus.socPct)}%
                          </span>
                        </div>
                        <div className="text-[9px] text-muted-foreground flex items-center gap-0.5">
                          <BatteryCharging className="h-2.5 w-2.5" />
                          {charger.currentkW} / {charger.maxkW} kW
                        </div>
                      </div>
                    ) : (
                      <div className="text-[10px] text-muted-foreground italic">
                        {charger.status === "faulted" ? "FAULTED" :
                         charger.status === "offline" ? "OFFLINE" : "Available"}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Parking / Staging Area */}
          <div>
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5 flex items-center gap-1">
              <Bus className="h-3 w-3" /> Parking & Staging
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {depotBuses
                .filter((b) => !b.gateNumber || b.status !== "ready")
                .map((bus) => {
                  const isSelected = bus.busId === selectedBusId;
                  return (
                    <button
                      key={bus.busId}
                      className={cn(
                        "rounded border p-1.5 text-left transition-all",
                        bus.status === "maintenance"
                          ? "border-orange-500/40 bg-orange-500/5"
                          : "border-border/40 bg-card/30",
                        isSelected && "ring-1 ring-primary"
                      )}
                      onClick={() => selectBus(bus.busId)}
                    >
                      <div className="text-[10px] font-mono font-medium">{bus.busId}</div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              bus.socPct >= 80 ? "bg-emerald-500" :
                              bus.socPct >= 40 ? "bg-yellow-500" : "bg-red-500"
                            )}
                            style={{ width: `${bus.socPct}%` }}
                          />
                        </div>
                        <span className={cn(
                          "text-[9px] tabular-nums font-bold",
                          bus.socPct >= 80 ? "text-emerald-400" :
                          bus.socPct >= 40 ? "text-yellow-400" : "text-red-400"
                        )}>
                          {Math.round(bus.socPct)}%
                        </span>
                      </div>
                      {bus.status === "maintenance" && (
                        <div className="flex items-center gap-0.5 mt-0.5 text-[8px] text-orange-400">
                          <Wrench className="h-2.5 w-2.5" />
                          Maint.
                        </div>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* In Service (Out) */}
          {inServiceBuses.length > 0 && (
            <div>
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">
                In Service (En Route)
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {inServiceBuses.map((bus) => (
                  <button
                    key={bus.busId}
                    className="rounded border border-border/30 bg-card/20 px-2 py-1 text-[10px] font-mono hover:bg-card/40 transition-colors"
                    onClick={() => selectBus(bus.busId)}
                  >
                    {bus.busId}
                    <span className="text-muted-foreground ml-1">
                      Rt. {bus.lastTrip}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ChargerStatusDot({ status }: { status: string }) {
  return (
    <div
      className={cn(
        "h-2 w-2 rounded-full",
        status === "charging" && "bg-blue-400 animate-pulse-slow",
        status === "available" && "bg-emerald-400",
        status === "faulted" && "bg-red-400",
        status === "offline" && "bg-gray-500"
      )}
    />
  );
}

function Legend() {
  return (
    <div className="flex items-center gap-2">
      {[
        { color: "bg-emerald-400", label: ">80%" },
        { color: "bg-yellow-400", label: "40-80%" },
        { color: "bg-red-400", label: "<40%" },
      ].map(({ color, label }) => (
        <div key={label} className="flex items-center gap-1">
          <div className={`h-2 w-2 rounded-full ${color}`} />
          <span className="text-[9px] text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}
