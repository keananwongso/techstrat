# DepotOS — TransLink Electric Bus Depot Mission Control

A unified real-time dashboard for managing TransLink's electric bus depot operations. Integrates Telemetry, SCADA, CMS, Scheduling, and Predictive Maintenance with a multi-agent AI pipeline that proposes actions requiring human approval.

> **Demo Application** — Built for the TransLink TechStrat case competition. All data is simulated with a client-side simulator.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

## Production Build

```bash
npm run build
npm start
```

## Deploy

No secrets or database required. Deploy directly to:

- **Vercel**: `npx vercel` or connect your GitHub repo
- **Netlify**: `npm run build` then deploy the `.next` output

## Tech Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS v4** with custom dark ops-center theme
- **shadcn/ui** for professional components (Card, Badge, Table, Dialog, Tabs, Sheet, etc.)
- **Zustand** for client-side state management
- **Recharts** for sparkline charts
- **lucide-react** for icons

## Architecture

```
┌─────────────────── Header ───────────────────┐
├─────────────────── KPI Row ──────────────────┤
├─────────────────── Filter Bar ───────────────┤
├──── Schedule ────┬── Depot Map ──┬─ Alerts/ ─┤
│   (left col)     │  (center)     │  Actions  │
│                  │               │ (right)   │
│                  │               ├───────────┤
│                  │               │  Exec Q   │
├──────────────── Power Bar ───────────────────┤
└──────────────────────────────────────────────┘
```

### Pages

- `/` — Main dashboard with real-time fleet monitoring
- `/systems` — Data flow architecture and system integration details

### Multi-Agent Pipeline

Three specialized agents propose actions, orchestrated by a Manager:

1. **SchedulerAgent** — Ensures buses are assigned and charged for upcoming blocks
2. **PowerAgent** — Keeps grid load under site limit, reduces demand peaks
3. **HealthAgent** — Flags battery degradation, thermal issues, maintenance needs

The **ManagerAgent** merges proposals, resolves conflicts (pullout > safety > cost), and produces final recommended actions. All OT-affecting actions require human operator approval.

### Mock Data

- 2 depots: Marpole (15 buses, 12 chargers) and Port Coquitlam (12 buses, 10 chargers)
- 20 schedule blocks with real TransLink route names
- 8+ initial alerts
- Simulator ticks every 4 seconds, simulating 5 minutes of depot time per tick

### Key Files

```
src/
├── app/
│   ├── page.tsx              # Main dashboard
│   ├── systems/page.tsx      # Data flow architecture
│   └── layout.tsx            # Root layout (dark theme)
├── agents/
│   ├── types.ts              # All TypeScript interfaces
│   ├── SchedulerAgent.ts     # Schedule optimization agent
│   ├── PowerAgent.ts         # Grid load management agent
│   ├── HealthAgent.ts        # Predictive maintenance agent
│   └── ManagerAgent.ts       # Orchestrator
├── components/
│   ├── dashboard/            # All dashboard UI components
│   ├── systems/              # Systems page components
│   └── ui/                   # shadcn/ui components
├── mock/
│   ├── data.ts               # Initial state factory functions
│   └── simulator.ts          # Tick function (runs every 4s)
├── store/
│   └── useDepotStore.ts      # Zustand state store
└── lib/
    ├── format.ts             # Formatting helpers
    └── utils.ts              # cn() utility
```

## Real-World Integration Points

The codebase includes `TODO` comments marking where mock data would be replaced with real integrations:

| System | Protocol | Example |
|--------|----------|---------|
| Telematics | CAN/J1939 via vendor API | ViriCiti / Geotab REST API |
| CMS/Chargers | OCPP 1.6/2.0.1 | SetChargingProfile, RemoteStartTransaction |
| SCADA/OT | OPC UA / Modbus TCP | Real-time grid load, transformer temp |
| Scheduling | Vendor export/API | GIRO/Trapeze block feed |
| Maintenance | CMMS REST API | Maximo/SAP PM work orders |

## Human-in-the-Loop

All control actions that would affect OT/SCADA systems (charger setpoints, load shedding, bus grounding) require explicit operator approval through a confirmation dialog. Actions flow through an Execution Queue with status tracking (Proposed → Approved → Executing → Completed).
