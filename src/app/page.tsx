"use client";

import { Header } from "@/components/dashboard/Header";
import { KpiRow } from "@/components/dashboard/KpiRow";
import { FilterBar } from "@/components/dashboard/FilterBar";
import { ScheduleList } from "@/components/dashboard/ScheduleList";
import { DepotMap } from "@/components/dashboard/DepotMap";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { ActionsPanel } from "@/components/dashboard/ActionsPanel";
import { ExecutionQueue } from "@/components/dashboard/ExecutionQueue";
import { PowerBar } from "@/components/dashboard/PowerBar";
import { BusDetailPanel } from "@/components/dashboard/BusDetailPanel";
import { useDepotStore } from "@/store/useDepotStore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Bot } from "lucide-react";

export default function DashboardPage() {
  const activeRightTab = useDepotStore((s) => s.activeRightTab);
  const setActiveRightTab = useDepotStore((s) => s.setActiveRightTab);

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />
      <KpiRow />
      <FilterBar />

      {/* Main 3-column layout */}
      <div className="flex-1 grid grid-cols-12 gap-2 px-4 pb-2 overflow-hidden min-h-0">
        {/* LEFT: Operational Plan (Schedule) */}
        <div className="col-span-3 overflow-hidden flex flex-col rounded-md border border-border/40 bg-card/30">
          <ScheduleList />
        </div>

        {/* CENTER: Real-Time Fleet & Yard */}
        <div className="col-span-6 overflow-hidden flex flex-col rounded-md border border-border/40 bg-card/30">
          <DepotMap />
        </div>

        {/* RIGHT: AI / Agent Actions & Alerts */}
        <div className="col-span-3 overflow-hidden flex flex-col rounded-md border border-border/40 bg-card/30">
          <Tabs
            value={activeRightTab}
            onValueChange={(v) => setActiveRightTab(v as "alerts" | "actions")}
            className="flex flex-col flex-1 overflow-hidden"
          >
            <TabsList className="w-full justify-start rounded-none border-b border-border/30 bg-transparent px-2 pt-1 h-auto">
              <TabsTrigger
                value="alerts"
                className="text-[10px] h-7 gap-1 data-[state=active]:bg-secondary"
              >
                <AlertTriangle className="h-3 w-3" />
                Alerts
              </TabsTrigger>
              <TabsTrigger
                value="actions"
                className="text-[10px] h-7 gap-1 data-[state=active]:bg-secondary"
              >
                <Bot className="h-3 w-3" />
                AI Actions
              </TabsTrigger>
            </TabsList>
            <TabsContent value="alerts" className="flex-1 overflow-hidden m-0">
              <AlertsPanel />
            </TabsContent>
            <TabsContent value="actions" className="flex-1 overflow-hidden m-0">
              <ActionsPanel />
            </TabsContent>
          </Tabs>
          <ExecutionQueue />
        </div>
      </div>

      <PowerBar />
      <BusDetailPanel />
    </div>
  );
}
