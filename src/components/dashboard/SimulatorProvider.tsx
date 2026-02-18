"use client";

import { useEffect, useRef } from "react";
import { useDepotStore } from "@/store/useDepotStore";
import { simulatorTick } from "@/mock/simulator";

const TICK_MS = 4000;

export function SimulatorProvider({ children }: { children: React.ReactNode }) {
  const simRunning = useDepotStore((s) => s.simRunning);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fix initial alert timestamps and schedule times after client hydration
  // This avoids SSR/client mismatch from Date.now() in mock data factories
  useEffect(() => {
    const now = Date.now();
    // Patch alert timestamps to be relative to current time
    useDepotStore.setState((s) => ({
      alerts: s.alerts.map((alert, i) => ({
        ...alert,
        // Space alerts out by 5-60 minutes ago based on index
        createdAt: now - (i + 1) * 180000,
      })),
    }));

    // Patch schedule times to be relative to current time
    const nowDate = new Date();
    const addMin = (offsetMin: number): string => {
      const d = new Date(nowDate.getTime() + offsetMin * 60000);
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    };
    const addMinReturn = (offsetMin: number): string => {
      const d = new Date(nowDate.getTime() + (offsetMin + 360) * 60000);
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    };
    // Offsets matching the original schedule (same order as createInitialSchedule)
    const offsets = [20, 35, 50, 65, 80, 95, 130, 160, 25, 40, 55, 70, 90, 110, 200, 230, 260, 210, 240, 270];
    useDepotStore.setState((s) => ({
      schedule: s.schedule.map((block, i) => ({
        ...block,
        departTime: addMin(offsets[i] ?? 20),
        returnTime: addMinReturn(offsets[i] ?? 20),
      })),
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once after mount

  useEffect(() => {
    if (simRunning) {
      simulatorTick();
      intervalRef.current = setInterval(simulatorTick, TICK_MS);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [simRunning]);

  return <>{children}</>;
}
