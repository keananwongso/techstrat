/**
 * Mock Data for DepotOS
 *
 * This file provides factory functions for realistic initial state.
 * Bus IDs follow TransLink's electric fleet numbering (E40xxx).
 * Route names are real TransLink routes.
 *
 * TODO: Replace mock data with real-time feeds from:
 * - Telematics: ViriCiti/Geotab API (CAN/J1939 data)
 * - CMS: Charger vendor API or OCPP smart charging profiles
 * - SCADA/OT: OPC UA / Modbus historian reads
 * - Scheduling: GIRO/Trapeze export (GTFS-like or vendor API)
 * - Maintenance: CMMS API (Maximo/SAP PM)
 */

import type {
  Bus,
  Charger,
  GridState,
  ScheduleBlock,
  Alert,
  DepotId,
} from "@/agents/types";

export const BATTERY_CAPACITY_KWH = 440;
export const RANGE_PER_SOC = 3.2; // ~320km at 100%

export const DEPOTS: Record<DepotId, string> = {
  marpole: "Marpole Transit Centre",
  poco: "Port Coquitlam Transit Centre",
};

// Generate deterministic SoC history (no Math.random — avoids SSR/client hydration mismatch)
function genSocHistory(current: number): number[] {
  const start = Math.max(0, current - 12);
  const history: number[] = [];
  for (let i = 0; i < 20; i++) {
    const progress = i / 19;
    // Slight zigzag using deterministic sin-based noise
    const noise = Math.sin(i * 1.3 + current * 0.07) * 1.5;
    const val = start + (current - start) * progress + noise;
    history.push(Math.round(Math.max(0, Math.min(100, val))));
  }
  history[19] = Math.round(current);
  return history;
}

// Fixed epoch offset so alerts always show consistent "X min ago" on initial load
// (actual timestamps are assigned at runtime — using 0 here for SSR stability,
//  overwritten by client-side simulator after hydration)
const INIT_TS = 0;

export function createInitialBuses(): Bus[] {
  const buses: Bus[] = [
    // ---- Marpole Transit Centre (15 buses) ----
    {
      busId: "E40101", depotId: "marpole", type: "BYD-K9M",
      socPct: 92, sohPct: 97, estRangeKm: 294, status: "ready",
      lastTrip: "49", assignedChargerId: null, gateNumber: 1,
      maintenanceRiskScore: 8, temperatureC: 28, socHistory: genSocHistory(92),
    },
    {
      busId: "E40102", depotId: "marpole", type: "BYD-K9M",
      socPct: 45, sohPct: 95, estRangeKm: 144, status: "charging",
      lastTrip: "R4", assignedChargerId: "MRP-C01", gateNumber: null,
      maintenanceRiskScore: 12, temperatureC: 33, socHistory: genSocHistory(45),
    },
    {
      busId: "E40103", depotId: "marpole", type: "Nova-LFSe",
      socPct: 78, sohPct: 92, estRangeKm: 250, status: "ready",
      lastTrip: "99 B-Line", assignedChargerId: null, gateNumber: 2,
      maintenanceRiskScore: 15, temperatureC: 27, socHistory: genSocHistory(78),
    },
    {
      busId: "E40104", depotId: "marpole", type: "Nova-LFSe",
      socPct: 23, sohPct: 88, estRangeKm: 74, status: "charging",
      lastTrip: "33", assignedChargerId: "MRP-C02", gateNumber: null,
      maintenanceRiskScore: 35, temperatureC: 36, socHistory: genSocHistory(23),
    },
    {
      busId: "E40105", depotId: "marpole", type: "BYD-K9M",
      socPct: 100, sohPct: 96, estRangeKm: 320, status: "ready",
      lastTrip: "100", assignedChargerId: null, gateNumber: 3,
      maintenanceRiskScore: 5, temperatureC: 25, socHistory: genSocHistory(100),
    },
    {
      busId: "E40106", depotId: "marpole", type: "NF-XDE60",
      socPct: 61, sohPct: 91, estRangeKm: 195, status: "in-depot",
      lastTrip: "25", assignedChargerId: null, gateNumber: null,
      maintenanceRiskScore: 22, temperatureC: 29, socHistory: genSocHistory(61),
    },
    {
      busId: "E40107", depotId: "marpole", type: "BYD-K9M",
      socPct: 38, sohPct: 85, estRangeKm: 122, status: "charging",
      lastTrip: "R5", assignedChargerId: "MRP-C03", gateNumber: null,
      maintenanceRiskScore: 45, temperatureC: 35, socHistory: genSocHistory(38),
    },
    {
      busId: "E40108", depotId: "marpole", type: "Nova-LFSe",
      socPct: 85, sohPct: 94, estRangeKm: 272, status: "in-service",
      lastTrip: "49", assignedChargerId: null, gateNumber: null,
      maintenanceRiskScore: 10, temperatureC: 31, socHistory: genSocHistory(85),
    },
    {
      busId: "E40109", depotId: "marpole", type: "BYD-K9M",
      socPct: 15, sohPct: 78, estRangeKm: 48, status: "maintenance",
      lastTrip: "17", assignedChargerId: null, gateNumber: null,
      maintenanceRiskScore: 82, temperatureC: 42, socHistory: genSocHistory(15),
    },
    {
      busId: "E40110", depotId: "marpole", type: "Nova-LFSe",
      socPct: 72, sohPct: 93, estRangeKm: 230, status: "ready",
      lastTrip: "100", assignedChargerId: null, gateNumber: 4,
      maintenanceRiskScore: 18, temperatureC: 28, socHistory: genSocHistory(72),
    },
    {
      busId: "E40111", depotId: "marpole", type: "BYD-K9M",
      socPct: 55, sohPct: 90, estRangeKm: 176, status: "charging",
      lastTrip: "20", assignedChargerId: "MRP-C04", gateNumber: null,
      maintenanceRiskScore: 20, temperatureC: 32, socHistory: genSocHistory(55),
    },
    {
      busId: "E40112", depotId: "marpole", type: "NF-XDE60",
      socPct: 88, sohPct: 96, estRangeKm: 282, status: "ready",
      lastTrip: "2", assignedChargerId: null, gateNumber: 5,
      maintenanceRiskScore: 7, temperatureC: 26, socHistory: genSocHistory(88),
    },
    {
      busId: "E40113", depotId: "marpole", type: "BYD-K9M",
      socPct: 30, sohPct: 82, estRangeKm: 96, status: "in-depot",
      lastTrip: "3", assignedChargerId: null, gateNumber: null,
      maintenanceRiskScore: 55, temperatureC: 30, socHistory: genSocHistory(30),
    },
    {
      busId: "E40114", depotId: "marpole", type: "Nova-LFSe",
      socPct: 67, sohPct: 89, estRangeKm: 214, status: "in-service",
      lastTrip: "R4", assignedChargerId: null, gateNumber: null,
      maintenanceRiskScore: 25, temperatureC: 33, socHistory: genSocHistory(67),
    },
    {
      busId: "E40115", depotId: "marpole", type: "BYD-K9M",
      socPct: 50, sohPct: 91, estRangeKm: 160, status: "charging",
      lastTrip: "33", assignedChargerId: "MRP-C05", gateNumber: null,
      maintenanceRiskScore: 14, temperatureC: 34, socHistory: genSocHistory(50),
    },

    // ---- Port Coquitlam Transit Centre (12 buses) ----
    {
      busId: "E40201", depotId: "poco", type: "Nova-LFSe",
      socPct: 95, sohPct: 98, estRangeKm: 304, status: "ready",
      lastTrip: "160", assignedChargerId: null, gateNumber: 1,
      maintenanceRiskScore: 3, temperatureC: 26, socHistory: genSocHistory(95),
    },
    {
      busId: "E40202", depotId: "poco", type: "BYD-K9M",
      socPct: 42, sohPct: 94, estRangeKm: 134, status: "charging",
      lastTrip: "169", assignedChargerId: "PCO-C01", gateNumber: null,
      maintenanceRiskScore: 16, temperatureC: 34, socHistory: genSocHistory(42),
    },
    {
      busId: "E40203", depotId: "poco", type: "NF-XDE60",
      socPct: 81, sohPct: 93, estRangeKm: 259, status: "ready",
      lastTrip: "159", assignedChargerId: null, gateNumber: 2,
      maintenanceRiskScore: 11, temperatureC: 27, socHistory: genSocHistory(81),
    },
    {
      busId: "E40204", depotId: "poco", type: "BYD-K9M",
      socPct: 28, sohPct: 87, estRangeKm: 90, status: "charging",
      lastTrip: "171", assignedChargerId: "PCO-C02", gateNumber: null,
      maintenanceRiskScore: 40, temperatureC: 37, socHistory: genSocHistory(28),
    },
    {
      busId: "E40205", depotId: "poco", type: "Nova-LFSe",
      socPct: 90, sohPct: 95, estRangeKm: 288, status: "in-service",
      lastTrip: "173", assignedChargerId: null, gateNumber: null,
      maintenanceRiskScore: 9, temperatureC: 30, socHistory: genSocHistory(90),
    },
    {
      busId: "E40206", depotId: "poco", type: "BYD-K9M",
      socPct: 65, sohPct: 90, estRangeKm: 208, status: "ready",
      lastTrip: "174", assignedChargerId: null, gateNumber: 3,
      maintenanceRiskScore: 19, temperatureC: 28, socHistory: genSocHistory(65),
    },
    {
      busId: "E40207", depotId: "poco", type: "NF-XDE60",
      socPct: 53, sohPct: 88, estRangeKm: 170, status: "charging",
      lastTrip: "188", assignedChargerId: "PCO-C03", gateNumber: null,
      maintenanceRiskScore: 60, temperatureC: 35, socHistory: genSocHistory(53),
    },
    {
      busId: "E40208", depotId: "poco", type: "Nova-LFSe",
      socPct: 76, sohPct: 92, estRangeKm: 243, status: "in-depot",
      lastTrip: "160", assignedChargerId: null, gateNumber: null,
      maintenanceRiskScore: 13, temperatureC: 27, socHistory: genSocHistory(76),
    },
    {
      busId: "E40209", depotId: "poco", type: "BYD-K9M",
      socPct: 18, sohPct: 79, estRangeKm: 58, status: "maintenance",
      lastTrip: "169", assignedChargerId: null, gateNumber: null,
      maintenanceRiskScore: 78, temperatureC: 40, socHistory: genSocHistory(18),
    },
    {
      busId: "E40210", depotId: "poco", type: "Nova-LFSe",
      socPct: 83, sohPct: 96, estRangeKm: 266, status: "ready",
      lastTrip: "159", assignedChargerId: null, gateNumber: 4,
      maintenanceRiskScore: 6, temperatureC: 25, socHistory: genSocHistory(83),
    },
    {
      busId: "E40211", depotId: "poco", type: "BYD-K9M",
      socPct: 47, sohPct: 91, estRangeKm: 150, status: "charging",
      lastTrip: "171", assignedChargerId: "PCO-C04", gateNumber: null,
      maintenanceRiskScore: 23, temperatureC: 33, socHistory: genSocHistory(47),
    },
    {
      busId: "E40212", depotId: "poco", type: "NF-XDE60",
      socPct: 70, sohPct: 89, estRangeKm: 224, status: "in-service",
      lastTrip: "173", assignedChargerId: null, gateNumber: null,
      maintenanceRiskScore: 30, temperatureC: 31, socHistory: genSocHistory(70),
    },
  ];

  return buses;
}

export function createInitialChargers(): Charger[] {
  // TODO: Replace with CMS API to get real charger statuses (OCPP StatusNotification)
  const chargers: Charger[] = [
    // ---- Marpole (12 chargers) ----
    { chargerId: "MRP-C01", depotId: "marpole", location: "Bay A1", maxkW: 150, currentkW: 145, status: "charging", connectedBusId: "E40102", utilizationPct: 97 },
    { chargerId: "MRP-C02", depotId: "marpole", location: "Bay A2", maxkW: 150, currentkW: 150, status: "charging", connectedBusId: "E40104", utilizationPct: 100 },
    { chargerId: "MRP-C03", depotId: "marpole", location: "Bay A3", maxkW: 300, currentkW: 280, status: "charging", connectedBusId: "E40107", utilizationPct: 93 },
    { chargerId: "MRP-C04", depotId: "marpole", location: "Bay A4", maxkW: 300, currentkW: 290, status: "charging", connectedBusId: "E40111", utilizationPct: 97 },
    { chargerId: "MRP-C05", depotId: "marpole", location: "Bay B1", maxkW: 150, currentkW: 140, status: "charging", connectedBusId: "E40115", utilizationPct: 93 },
    { chargerId: "MRP-C06", depotId: "marpole", location: "Bay B2", maxkW: 150, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "MRP-C07", depotId: "marpole", location: "Bay B3", maxkW: 300, currentkW: 0, status: "faulted", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "MRP-C08", depotId: "marpole", location: "Bay B4", maxkW: 300, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "MRP-C09", depotId: "marpole", location: "Bay C1", maxkW: 150, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "MRP-C10", depotId: "marpole", location: "Bay C2", maxkW: 150, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "MRP-C11", depotId: "marpole", location: "Bay C3", maxkW: 300, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "MRP-C12", depotId: "marpole", location: "Bay C4", maxkW: 300, currentkW: 0, status: "offline", connectedBusId: null, utilizationPct: 0 },

    // ---- PoCo (10 chargers) ----
    { chargerId: "PCO-C01", depotId: "poco", location: "Bay A1", maxkW: 150, currentkW: 140, status: "charging", connectedBusId: "E40202", utilizationPct: 93 },
    { chargerId: "PCO-C02", depotId: "poco", location: "Bay A2", maxkW: 300, currentkW: 290, status: "charging", connectedBusId: "E40204", utilizationPct: 97 },
    { chargerId: "PCO-C03", depotId: "poco", location: "Bay A3", maxkW: 300, currentkW: 270, status: "charging", connectedBusId: "E40207", utilizationPct: 90 },
    { chargerId: "PCO-C04", depotId: "poco", location: "Bay A4", maxkW: 150, currentkW: 145, status: "charging", connectedBusId: "E40211", utilizationPct: 97 },
    { chargerId: "PCO-C05", depotId: "poco", location: "Bay B1", maxkW: 150, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "PCO-C06", depotId: "poco", location: "Bay B2", maxkW: 300, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "PCO-C07", depotId: "poco", location: "Bay B3", maxkW: 300, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "PCO-C08", depotId: "poco", location: "Bay B4", maxkW: 150, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "PCO-C09", depotId: "poco", location: "Bay C1", maxkW: 300, currentkW: 0, status: "available", connectedBusId: null, utilizationPct: 0 },
    { chargerId: "PCO-C10", depotId: "poco", location: "Bay C2", maxkW: 150, currentkW: 0, status: "offline", connectedBusId: null, utilizationPct: 0 },
  ];

  return chargers;
}

export function createInitialGrid(): GridState[] {
  // TODO: Replace with SCADA read via OPC UA to get real site load & alarms
  return [
    {
      depotId: "marpole",
      currentLoadMW: 1.31, // sum of chargers + 0.3 base
      siteLimitMW: 3.0,
      transformerTempC: 58,
      breakerStatus: "closed",
      peakDemandMW: 2.1,
      loadHistory: [1.8, 1.9, 2.0, 2.1, 1.9, 1.7, 1.5, 1.4, 1.3, 1.2,
                     1.3, 1.4, 1.5, 1.6, 1.7, 1.5, 1.4, 1.3, 1.3, 1.31],
      alarms: [],
    },
    {
      depotId: "poco",
      currentLoadMW: 1.15,
      siteLimitMW: 2.5,
      transformerTempC: 52,
      breakerStatus: "closed",
      peakDemandMW: 1.8,
      loadHistory: [1.5, 1.6, 1.7, 1.8, 1.7, 1.5, 1.3, 1.2, 1.1, 1.0,
                     1.1, 1.2, 1.3, 1.2, 1.1, 1.1, 1.2, 1.15, 1.15, 1.15],
      alarms: [],
    },
  ];
}

export function createInitialSchedule(): ScheduleBlock[] {
  // TODO: Replace schedule blocks with GIRO/Trapeze export feed (GTFS-like or vendor API)
  // Fixed schedule times (relative to a fixed 06:00 AM base) for SSR/hydration stability.
  // In production, times would come from the scheduling system API.
  const addMin = (base: number, offsetMin: number): string => {
    const totalMin = base + offsetMin;
    const h = Math.floor(totalMin / 60) % 24;
    const m = totalMin % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };
  // Base: 06:00 AM = 360 minutes since midnight
  const BASE_MIN = 360;
  const t = (offsetMin: number): string => addMin(BASE_MIN, offsetMin);
  const r = (offsetMin: number): string => addMin(BASE_MIN, offsetMin + 360);

  return [
    // ---- Marpole blocks ----
    { blockId: "BLK-049-AM", depotId: "marpole", routeName: "49 Metrotown–UBC", departTime: t(20), returnTime: r(20), requiredEnergyKWh: 220, minSocPctAtDeparture: 80, gate: 1, assignedBusId: "E40101", status: "ready" },
    { blockId: "BLK-R4-AM", depotId: "marpole", routeName: "R4 Joyce–UBC", departTime: t(35), returnTime: r(35), requiredEnergyKWh: 260, minSocPctAtDeparture: 85, gate: 2, assignedBusId: "E40103", status: "ready" },
    { blockId: "BLK-R5-AM", depotId: "marpole", routeName: "R5 Hastings", departTime: t(50), returnTime: r(50), requiredEnergyKWh: 240, minSocPctAtDeparture: 80, gate: 3, assignedBusId: "E40105", status: "ready" },
    { blockId: "BLK-99B-AM", depotId: "marpole", routeName: "99 B-Line", departTime: t(65), returnTime: r(65), requiredEnergyKWh: 280, minSocPctAtDeparture: 85, gate: 4, assignedBusId: "E40110", status: "at-risk" },
    { blockId: "BLK-100-AM", depotId: "marpole", routeName: "100 22nd Stn", departTime: t(80), returnTime: r(80), requiredEnergyKWh: 180, minSocPctAtDeparture: 70, gate: 5, assignedBusId: "E40112", status: "ready" },
    { blockId: "BLK-033-AM", depotId: "marpole", routeName: "33 UBC–29th", departTime: t(95), returnTime: r(95), requiredEnergyKWh: 200, minSocPctAtDeparture: 75, gate: 1, assignedBusId: "E40106", status: "at-risk" },
    { blockId: "BLK-025-MD", depotId: "marpole", routeName: "25 Brentwood", departTime: t(130), returnTime: r(130), requiredEnergyKWh: 160, minSocPctAtDeparture: 70, gate: 2, assignedBusId: null, status: "scheduled" },
    { blockId: "BLK-017-MD", depotId: "marpole", routeName: "17 Oak–Dtwn", departTime: t(160), returnTime: r(160), requiredEnergyKWh: 150, minSocPctAtDeparture: 70, gate: 3, assignedBusId: null, status: "scheduled" },

    // ---- PoCo blocks ----
    { blockId: "BLK-160-AM", depotId: "poco", routeName: "160 PoCo Stn", departTime: t(25), returnTime: r(25), requiredEnergyKWh: 190, minSocPctAtDeparture: 75, gate: 1, assignedBusId: "E40201", status: "ready" },
    { blockId: "BLK-169-AM", depotId: "poco", routeName: "169 Coquitlam", departTime: t(40), returnTime: r(40), requiredEnergyKWh: 210, minSocPctAtDeparture: 80, gate: 2, assignedBusId: "E40203", status: "ready" },
    { blockId: "BLK-159-AM", depotId: "poco", routeName: "159 Port Moody", departTime: t(55), returnTime: r(55), requiredEnergyKWh: 170, minSocPctAtDeparture: 70, gate: 3, assignedBusId: "E40206", status: "at-risk" },
    { blockId: "BLK-171-AM", depotId: "poco", routeName: "171 Lougheed", departTime: t(70), returnTime: r(70), requiredEnergyKWh: 230, minSocPctAtDeparture: 80, gate: 4, assignedBusId: "E40210", status: "ready" },
    { blockId: "BLK-173-AM", depotId: "poco", routeName: "173 Westwood", departTime: t(90), returnTime: r(90), requiredEnergyKWh: 200, minSocPctAtDeparture: 75, gate: 1, assignedBusId: "E40208", status: "ready" },
    { blockId: "BLK-174-AM", depotId: "poco", routeName: "174 Maple Ridge", departTime: t(110), returnTime: r(110), requiredEnergyKWh: 250, minSocPctAtDeparture: 85, gate: 2, assignedBusId: null, status: "scheduled" },

    // ---- Midday blocks ----
    { blockId: "BLK-049-MD", depotId: "marpole", routeName: "49 Metrotown–UBC", departTime: t(200), returnTime: r(200), requiredEnergyKWh: 220, minSocPctAtDeparture: 80, gate: 1, assignedBusId: null, status: "scheduled" },
    { blockId: "BLK-R4-MD", depotId: "marpole", routeName: "R4 Joyce–UBC", departTime: t(230), returnTime: r(230), requiredEnergyKWh: 260, minSocPctAtDeparture: 85, gate: 2, assignedBusId: null, status: "scheduled" },
    { blockId: "BLK-002-MD", depotId: "marpole", routeName: "2 Macdonald", departTime: t(260), returnTime: r(260), requiredEnergyKWh: 140, minSocPctAtDeparture: 65, gate: 3, assignedBusId: null, status: "scheduled" },
    { blockId: "BLK-160-MD", depotId: "poco", routeName: "160 PoCo Stn", departTime: t(210), returnTime: r(210), requiredEnergyKWh: 190, minSocPctAtDeparture: 75, gate: 1, assignedBusId: null, status: "scheduled" },
    { blockId: "BLK-188-MD", depotId: "poco", routeName: "188 Coquitlam", departTime: t(240), returnTime: r(240), requiredEnergyKWh: 175, minSocPctAtDeparture: 70, gate: 3, assignedBusId: null, status: "scheduled" },
    { blockId: "BLK-169-MD", depotId: "poco", routeName: "169 Coquitlam", departTime: t(270), returnTime: r(270), requiredEnergyKWh: 210, minSocPctAtDeparture: 80, gate: 2, assignedBusId: null, status: "scheduled" },
  ];
}

export function createInitialAlerts(): Alert[] {
  // Use fixed offsets (negative minutes) for SSR/hydration stability.
  // The simulator will add new alerts with real timestamps after mount.
  const now = INIT_TS;
  return [
    {
      alertId: "ALT-001", depotId: "marpole", severity: "critical", type: "soc-low",
      busId: "E40109", chargerId: null,
      message: "E40109 SoC at 15% — below minimum pullout threshold",
      createdAt: now - 300000, acknowledged: false,
    },
    {
      alertId: "ALT-002", depotId: "marpole", severity: "warning", type: "charger-fault",
      busId: null, chargerId: "MRP-C07",
      message: "MRP-C07 communication timeout — charger faulted",
      createdAt: now - 600000, acknowledged: false,
    },
    {
      alertId: "ALT-003", depotId: "marpole", severity: "warning", type: "soh-degraded",
      busId: "E40109", chargerId: null,
      message: "E40109 SoH at 78% — battery health below fleet avg, inspect cells",
      createdAt: now - 900000, acknowledged: false,
    },
    {
      alertId: "ALT-004", depotId: "marpole", severity: "info", type: "maintenance-due",
      busId: "E40113", chargerId: null,
      message: "E40113 scheduled preventive maintenance in 48h",
      createdAt: now - 1800000, acknowledged: false,
    },
    {
      alertId: "ALT-005", depotId: "marpole", severity: "warning", type: "thermal",
      busId: "E40109", chargerId: null,
      message: "E40109 battery temperature elevated (42°C) — monitor closely",
      createdAt: now - 120000, acknowledged: false,
    },
    {
      alertId: "ALT-006", depotId: "poco", severity: "critical", type: "soc-low",
      busId: "E40209", chargerId: null,
      message: "E40209 SoC at 18% — below minimum operating threshold",
      createdAt: now - 240000, acknowledged: false,
    },
    {
      alertId: "ALT-007", depotId: "poco", severity: "info", type: "maintenance-due",
      busId: "E40207", chargerId: null,
      message: "E40207 brake inspection due — schedule within 72h",
      createdAt: now - 3600000, acknowledged: false,
    },
    {
      alertId: "ALT-008", depotId: "poco", severity: "warning", type: "soc-low",
      busId: "E40204", chargerId: null,
      message: "E40204 SoC at 28% — charge before AM block assignment",
      createdAt: now - 180000, acknowledged: false,
    },
  ];
}
