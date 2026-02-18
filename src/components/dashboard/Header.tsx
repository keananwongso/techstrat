"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDepotStore } from "@/store/useDepotStore";
import { DEPOTS } from "@/mock/data";
import { Button } from "@/components/ui/button";
import {
  Activity,
  Pause,
  Play,
  Layers,
  Zap,
} from "lucide-react";
import type { DepotId } from "@/agents/types";

export function Header() {
  const selectedDepot = useDepotStore((s) => s.selectedDepot);
  const setSelectedDepot = useDepotStore((s) => s.setSelectedDepot);
  const simRunning = useDepotStore((s) => s.simRunning);
  const toggleSim = useDepotStore((s) => s.toggleSim);
  const tickCount = useDepotStore((s) => s.tickCount);

  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString("en-CA", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/50 backdrop-blur-sm">
      {/* Left: Logo + Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          <span className="text-lg font-bold tracking-tight">DepotOS</span>
        </div>
        <span className="text-xs text-muted-foreground hidden sm:inline">
          Mission Control
        </span>
        <span className="text-[10px] text-muted-foreground/60 hidden md:inline">
          TransLink (Demo)
        </span>
      </div>

      {/* Center: Depot Selector */}
      <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-0.5">
        {(Object.keys(DEPOTS) as DepotId[]).map((id) => (
          <Button
            key={id}
            variant={selectedDepot === id ? "default" : "ghost"}
            size="sm"
            className="h-7 text-xs px-3"
            onClick={() => setSelectedDepot(id)}
          >
            {id === "marpole" ? "Marpole" : "PoCo"}
          </Button>
        ))}
      </div>

      {/* Right: Sim controls, clock, nav */}
      <div className="flex items-center gap-3">
        {/* Sim status */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div
              className={`h-2 w-2 rounded-full ${
                simRunning
                  ? "bg-emerald-400 animate-pulse-slow"
                  : "bg-red-400"
              }`}
            />
            <span className="text-[10px] text-muted-foreground font-mono">
              {simRunning ? "LIVE" : "PAUSED"}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            onClick={toggleSim}
          >
            {simRunning ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>

        {/* Tick counter */}
        <span className="text-[10px] text-muted-foreground font-mono tabular-nums hidden lg:inline">
          T+{tickCount}
        </span>

        {/* Clock */}
        <div className="flex items-center gap-1.5 text-sm font-mono tabular-nums">
          <Activity className="h-3.5 w-3.5 text-muted-foreground" />
          {time}
        </div>

        {/* Nav */}
        <Link href="/systems">
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1.5">
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Systems</span>
          </Button>
        </Link>
      </div>
    </header>
  );
}
