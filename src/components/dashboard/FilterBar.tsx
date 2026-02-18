"use client";

import { useDepotStore } from "@/store/useDepotStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { BusStatus } from "@/agents/types";
import { X } from "lucide-react";

const STATUS_OPTIONS: { value: BusStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ready", label: "Ready" },
  { value: "charging", label: "Charging" },
  { value: "in-depot", label: "In Depot" },
  { value: "maintenance", label: "Maintenance" },
  { value: "in-service", label: "In Service" },
];

const SOC_OPTIONS: { value: "all" | "low" | "mid" | "high"; label: string; color: string }[] = [
  { value: "all", label: "All SoC", color: "" },
  { value: "low", label: "< 40%", color: "text-red-400" },
  { value: "mid", label: "40–80%", color: "text-yellow-400" },
  { value: "high", label: "> 80%", color: "text-emerald-400" },
];

export function FilterBar() {
  const statusFilter = useDepotStore((s) => s.statusFilter);
  const socFilter = useDepotStore((s) => s.socFilter);
  const setStatusFilter = useDepotStore((s) => s.setStatusFilter);
  const setSocFilter = useDepotStore((s) => s.setSocFilter);

  const hasFilters = statusFilter !== "all" || socFilter !== "all";

  return (
    <div className="flex items-center gap-2 px-4 py-1.5 border-b border-border/30">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mr-1">
        Filter
      </span>

      {/* Status filters */}
      <div className="flex items-center gap-1">
        {STATUS_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            variant={statusFilter === opt.value ? "default" : "ghost"}
            size="sm"
            className="h-6 text-[10px] px-2"
            onClick={() => setStatusFilter(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      <div className="w-px h-4 bg-border mx-1" />

      {/* SoC filters */}
      <div className="flex items-center gap-1">
        {SOC_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            variant={socFilter === opt.value ? "default" : "ghost"}
            size="sm"
            className={`h-6 text-[10px] px-2 ${opt.color}`}
            onClick={() => setSocFilter(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      {hasFilters && (
        <>
          <div className="w-px h-4 bg-border mx-1" />
          <Button
            variant="ghost"
            size="sm"
            className="h-6 text-[10px] px-2 text-muted-foreground"
            onClick={() => {
              setStatusFilter("all");
              setSocFilter("all");
            }}
          >
            <X className="h-3 w-3 mr-1" />
            Clear
          </Button>
          <Badge variant="outline" className="text-[10px] h-5">
            Filtered
          </Badge>
        </>
      )}
    </div>
  );
}
