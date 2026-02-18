"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Database,
  Radio,
  Gauge,
  Calendar,
  Wrench,
  Monitor,
  ArrowRight,
  ShieldCheck,
  Bot,
  Users,
} from "lucide-react";

interface SystemCardProps {
  icon: React.ReactNode;
  name: string;
  description: string;
  protocol: string;
  endpoint: string;
  refreshRate: string;
  dataOwner: string;
  todo: string;
}

function SystemCard({
  icon,
  name,
  description,
  protocol,
  endpoint,
  refreshRate,
  dataOwner,
  todo,
}: SystemCardProps) {
  return (
    <Card className="bg-card/60 border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          {icon}
          {name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs">
        <p className="text-muted-foreground">{description}</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          <div>
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Protocol
            </span>
            <p className="font-mono text-[11px]">{protocol}</p>
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Refresh Rate
            </span>
            <p className="font-mono text-[11px]">{refreshRate}</p>
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Example Endpoint
            </span>
            <p className="font-mono text-[10px] text-primary break-all">
              {endpoint}
            </p>
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Data Ownership
            </span>
            <p className="text-[11px]">{dataOwner}</p>
          </div>
        </div>
        <div className="rounded border border-yellow-500/20 bg-yellow-500/5 p-2 text-[10px] text-yellow-400/80">
          TODO: {todo}
        </div>
      </CardContent>
    </Card>
  );
}

export function DataFlowDiagram() {
  return (
    <div className="space-y-8">
      {/* Architecture Flow */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Data Architecture</h2>

        {/* Flow Diagram */}
        <div className="flex items-center justify-center gap-3 flex-wrap py-4">
          {[
            { icon: <Radio className="h-4 w-4" />, label: "Telematics" },
            { icon: <Database className="h-4 w-4" />, label: "CMS/OCPP" },
            { icon: <Gauge className="h-4 w-4" />, label: "SCADA/OT" },
            { icon: <Calendar className="h-4 w-4" />, label: "Scheduling" },
            { icon: <Wrench className="h-4 w-4" />, label: "CMMS" },
          ].map((src, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="rounded-md border border-border/50 bg-card/60 px-3 py-2 flex items-center gap-2 text-xs">
                {src.icon}
                {src.label}
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
          ))}
          <div className="rounded-md border border-primary/50 bg-primary/10 px-4 py-2 flex items-center gap-2 text-xs font-medium">
            <Monitor className="h-4 w-4 text-primary" />
            DepotOS
          </div>
        </div>

        {/* Agent Pipeline */}
        <div className="flex items-center justify-center gap-3 flex-wrap py-2">
          <div className="rounded-md border border-border/50 bg-card/60 px-3 py-2 flex items-center gap-2 text-xs">
            <Monitor className="h-4 w-4" />
            Data Store
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <div className="rounded-md border border-blue-500/50 bg-blue-500/10 px-3 py-2 flex items-center gap-2 text-xs">
            <Bot className="h-4 w-4 text-blue-400" />
            Agent Pipeline
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <div className="rounded-md border border-yellow-500/50 bg-yellow-500/10 px-3 py-2 flex items-center gap-2 text-xs">
            <Users className="h-4 w-4 text-yellow-400" />
            Human Approval
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <div className="rounded-md border border-emerald-500/50 bg-emerald-500/10 px-3 py-2 flex items-center gap-2 text-xs">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Execution Queue
          </div>
        </div>
      </div>

      {/* System Cards */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Integrated Systems</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SystemCard
            icon={<Radio className="h-4 w-4 text-cyan-400" />}
            name="Fleet Telematics"
            description="Real-time vehicle data: SoC, SoH, location, speed, battery temperature, error codes from on-board diagnostics."
            protocol="CAN/J1939 via vendor REST API"
            endpoint="GET /api/v2/vehicles/{id}/telemetry"
            refreshRate="5–10 seconds"
            dataOwner="ViriCiti / Geotab"
            todo="Replace with telematics vendor API (ViriCiti/Geotab) for real-time CAN/J1939 data. Implement WebSocket for sub-second updates."
          />

          <SystemCard
            icon={<Database className="h-4 w-4 text-blue-400" />}
            name="Charge Management System (CMS)"
            description="Charger status, session data, energy delivery, smart charging profiles. Controls charging power allocation across the depot."
            protocol="OCPP 1.6/2.0.1 + vendor API"
            endpoint="POST /ocpp/SetChargingProfile"
            refreshRate="1–5 seconds (OCPP heartbeat)"
            dataOwner="Charger vendor (ABB/Siemens)"
            todo="Replace with CMS API to set charger power (OCPP SetChargingProfile for smart charging, RemoteStartTransaction for session control)."
          />

          <SystemCard
            icon={<Gauge className="h-4 w-4 text-orange-400" />}
            name="SCADA / OT"
            description="Site electrical infrastructure: grid load, transformer temperature, breaker status, power quality, demand metering."
            protocol="OPC UA / Modbus TCP + Historian"
            endpoint="opc.tcp://scada.depot/ns=2;s=Grid.Load"
            refreshRate="1 second (real-time)"
            dataOwner="Facilities / Electrical Eng."
            todo="Replace with SCADA read via OPC UA to get real site load & alarms. Implement historian integration for trend data."
          />

          <SystemCard
            icon={<Calendar className="h-4 w-4 text-purple-400" />}
            name="Scheduling System"
            description="Service blocks, pull-out/pull-in times, route assignments, driver schedules, gate assignments."
            protocol="Vendor export / REST API"
            endpoint="GET /api/blocks?depot=marpole&date=today"
            refreshRate="15 minutes / on-change"
            dataOwner="Scheduling (GIRO/Trapeze)"
            todo="Replace schedule blocks with GIRO/Trapeze export feed (GTFS-like or vendor API). Subscribe to real-time schedule changes."
          />

          <SystemCard
            icon={<Wrench className="h-4 w-4 text-emerald-400" />}
            name="Maintenance (CMMS)"
            description="Work orders, preventive maintenance schedules, fault history, parts inventory, failure mode analysis."
            protocol="REST API"
            endpoint="POST /api/workorders"
            refreshRate="On-demand / 30 minutes"
            dataOwner="Maintenance (Maximo/SAP PM)"
            todo="Replace with CMMS API (Maximo/SAP PM) for maintenance work orders. Integrate failure history for predictive models."
          />

          <SystemCard
            icon={<Bot className="h-4 w-4 text-primary" />}
            name="DepotOS Unified Dashboard"
            description="Aggregates all data sources into a single operational view. Multi-agent AI pipeline proposes actions with human-in-the-loop approval."
            protocol="Internal state (Zustand)"
            endpoint="N/A (client-side)"
            refreshRate="4 seconds (sim tick)"
            dataOwner="DepotOS Platform"
            todo="In production: implement data ingestion layer with message queue (Kafka/RabbitMQ) for reliable real-time data streaming."
          />
        </div>
      </div>

      {/* Agent Architecture */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Multi-Agent Pipeline</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-blue-500/5 border-blue-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-blue-400">SchedulerAgent</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground space-y-1">
              <p>Ensures upcoming blocks have buses assigned with sufficient SoC.</p>
              <p>Actions: Assign charger, swap bus, approve pull-out.</p>
              <Badge variant="outline" className="text-[9px]">Priority 1–2</Badge>
            </CardContent>
          </Card>

          <Card className="bg-orange-500/5 border-orange-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-orange-400">PowerAgent</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground space-y-1">
              <p>Keeps grid load under site limit and reduces demand peaks.</p>
              <p>Actions: Throttle charger, shed load, defer charging.</p>
              <Badge variant="outline" className="text-[9px]">Priority 1–3</Badge>
            </CardContent>
          </Card>

          <Card className="bg-emerald-500/5 border-emerald-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-emerald-400">HealthAgent</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground space-y-1">
              <p>Minimizes failure risk by monitoring battery health and temperature.</p>
              <p>Actions: Ground bus, dispatch maintenance, defer charge.</p>
              <Badge variant="outline" className="text-[9px]">Priority 2–3</Badge>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-primary">
              ManagerAgent (Orchestrator)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2">
            <p>
              Merges proposals from all agents, resolves conflicts using priority
              hierarchy, and produces the final recommended actions list.
            </p>
            <div>
              <p className="font-medium text-foreground">Priority Order:</p>
              <ol className="list-decimal list-inside space-y-0.5 mt-1">
                <li>Avoid missing pull-out (schedule readiness)</li>
                <li>Safety / maintenance risk</li>
                <li>Energy cost / peak optimization</li>
              </ol>
            </div>
            <div className="rounded border border-yellow-500/20 bg-yellow-500/5 p-2 text-yellow-400">
              All control actions are gated behind human operator approval. No autonomous control of OT/SCADA systems.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
