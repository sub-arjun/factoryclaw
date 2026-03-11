/**
 * Wire Sizing Tool — determine proper wire gauge per NEC Table 310.16,
 * with voltage drop calculations and conduit fill.
 */
import { Type } from "@sinclair/typebox";

type ConductorEntry = {
  awg: string;
  ampacity60C: number;
  ampacity75C: number;
  ampacity90C: number;
  /** Resistance in ohms per 1000ft (copper) */
  resistance: number;
  /** Area in circular mils */
  circularMils: number;
  /** Typical cost per foot for THHN copper */
  costPerFt: number;
};

/** NEC Table 310.16 — copper conductors at 30C ambient */
const CONDUCTOR_TABLE: ConductorEntry[] = [
  { awg: "14", ampacity60C: 15, ampacity75C: 20, ampacity90C: 25, resistance: 3.14, circularMils: 4110, costPerFt: 0.20 },
  { awg: "12", ampacity60C: 20, ampacity75C: 25, ampacity90C: 30, resistance: 1.98, circularMils: 6530, costPerFt: 0.30 },
  { awg: "10", ampacity60C: 30, ampacity75C: 35, ampacity90C: 40, resistance: 1.24, circularMils: 10380, costPerFt: 0.50 },
  { awg: "8", ampacity60C: 40, ampacity75C: 50, ampacity90C: 55, resistance: 0.778, circularMils: 16510, costPerFt: 0.90 },
  { awg: "6", ampacity60C: 55, ampacity75C: 65, ampacity90C: 75, resistance: 0.491, circularMils: 26240, costPerFt: 1.00 },
  { awg: "4", ampacity60C: 70, ampacity75C: 85, ampacity90C: 95, resistance: 0.308, circularMils: 41740, costPerFt: 1.60 },
  { awg: "3", ampacity60C: 85, ampacity75C: 100, ampacity90C: 115, resistance: 0.245, circularMils: 52620, costPerFt: 2.00 },
  { awg: "2", ampacity60C: 95, ampacity75C: 115, ampacity90C: 130, resistance: 0.194, circularMils: 66360, costPerFt: 2.50 },
  { awg: "1", ampacity60C: 110, ampacity75C: 130, ampacity90C: 145, resistance: 0.154, circularMils: 83690, costPerFt: 3.20 },
  { awg: "1/0", ampacity60C: 125, ampacity75C: 150, ampacity90C: 170, resistance: 0.122, circularMils: 105600, costPerFt: 3.80 },
  { awg: "2/0", ampacity60C: 145, ampacity75C: 175, ampacity90C: 195, resistance: 0.0967, circularMils: 133100, costPerFt: 4.80 },
  { awg: "3/0", ampacity60C: 165, ampacity75C: 200, ampacity90C: 225, resistance: 0.0766, circularMils: 167800, costPerFt: 6.00 },
  { awg: "4/0", ampacity60C: 195, ampacity75C: 230, ampacity90C: 260, resistance: 0.0608, circularMils: 211600, costPerFt: 7.50 },
  { awg: "250", ampacity60C: 215, ampacity75C: 255, ampacity90C: 290, resistance: 0.0515, circularMils: 250000, costPerFt: 9.00 },
  { awg: "300", ampacity60C: 240, ampacity75C: 285, ampacity90C: 320, resistance: 0.0429, circularMils: 300000, costPerFt: 10.50 },
  { awg: "350", ampacity60C: 260, ampacity75C: 310, ampacity90C: 350, resistance: 0.0367, circularMils: 350000, costPerFt: 12.00 },
  { awg: "500", ampacity60C: 320, ampacity75C: 380, ampacity90C: 430, resistance: 0.0258, circularMils: 500000, costPerFt: 17.00 },
];

function selectWire(
  amps: number,
  tempRating: 60 | 75 | 90,
  continuous: boolean,
): ConductorEntry | undefined {
  const adjustedAmps = continuous ? amps * 1.25 : amps;
  const key =
    tempRating === 60 ? "ampacity60C" : tempRating === 75 ? "ampacity75C" : "ampacity90C";

  for (const entry of CONDUCTOR_TABLE) {
    if (entry[key] >= adjustedAmps) return entry;
  }
  return undefined;
}

function calculateVoltageDrop(
  amps: number,
  distanceFt: number,
  resistance: number,
  voltage: number,
  phases: 1 | 3,
): { dropVolts: number; dropPercent: number; acceptable: boolean } {
  // VD = (2 x I x R x L) / 1000 for single-phase
  // VD = (1.732 x I x R x L) / 1000 for three-phase
  const factor = phases === 1 ? 2 : 1.732;
  const dropVolts = Math.round(((factor * amps * resistance * distanceFt) / 1000) * 100) / 100;
  const dropPercent = Math.round((dropVolts / voltage) * 10000) / 100;
  // NEC recommends max 3% for branch circuits, 5% total (branch + feeder)
  return {
    dropVolts,
    dropPercent,
    acceptable: dropPercent <= 3,
  };
}

export function createWireSizingTool() {
  return {
    name: "wire_sizing",
    label: "Wire Sizing Calculator",
    description: [
      "Determine proper wire gauge per NEC Table 310.16, calculate voltage drop,",
      "and recommend wire type for a given circuit.",
      "",
      "Actions:",
      "- 'size': Recommend wire gauge for a given load",
      "- 'voltage_drop': Calculate voltage drop for a specific wire and distance",
      "- 'table': Show the full NEC 310.16 ampacity table",
    ].join("\n"),
    parameters: Type.Object({
      action: Type.String({ description: "Action: size | voltage_drop | table" }),
      amps: Type.Optional(Type.Number({ description: "Circuit amperage (load amps)" })),
      voltage: Type.Optional(Type.Number({ description: "Circuit voltage (120 or 240). Default: 240" })),
      distance_ft: Type.Optional(Type.Number({ description: "One-way wire run distance in feet" })),
      continuous: Type.Optional(
        Type.Boolean({ description: "Is this a continuous load (>3 hours)? Applies 125% factor. Default: false" }),
      ),
      phases: Type.Optional(Type.Number({ description: "1 for single-phase, 3 for three-phase. Default: 1" })),
      temp_rating: Type.Optional(
        Type.Number({ description: "Conductor temperature rating: 60, 75, or 90. Default: 75 (most common)" }),
      ),
      wire_awg: Type.Optional(
        Type.String({ description: "Specific wire AWG to check (e.g. '6', '2/0', '4/0')" }),
      ),
      num_conductors: Type.Optional(
        Type.Number({ description: "Number of current-carrying conductors in raceway (for derating). Default: 3" }),
      ),
    }),

    async execute(_id: string, params: Record<string, unknown>) {
      const action = String(params.action ?? "").trim();

      if (action === "table") {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              title: "NEC Table 310.16 — Copper Conductors at 30°C Ambient",
              note: "Ampacities for not more than 3 current-carrying conductors in raceway or cable",
              columns: ["AWG/kcmil", "60°C (TW, UF)", "75°C (THW, THWN, XHHW)", "90°C (THHN, XHHW-2)"],
              conductors: CONDUCTOR_TABLE.map((c) => ({
                awg: c.awg,
                ampacity60C: c.ampacity60C,
                ampacity75C: c.ampacity75C,
                ampacity90C: c.ampacity90C,
                resistancePerKft: c.resistance,
              })),
              necRef: "NEC 310.16, 310.15(C)(1) for derating",
            }, null, 2),
          }],
        };
      }

      if (action === "size") {
        const amps = typeof params.amps === "number" ? params.amps : 0;
        if (amps <= 0) throw new Error("amps required for size action");

        const voltage = typeof params.voltage === "number" ? params.voltage : 240;
        const continuous = params.continuous === true;
        const tempRating = (typeof params.temp_rating === "number" ? params.temp_rating : 75) as 60 | 75 | 90;
        const distance = typeof params.distance_ft === "number" ? params.distance_ft : 0;
        const phases = (typeof params.phases === "number" ? params.phases : 1) as 1 | 3;
        const numConductors = typeof params.num_conductors === "number" ? params.num_conductors : 3;

        // Derating factor for more than 3 conductors
        let deratingFactor = 1.0;
        if (numConductors > 3 && numConductors <= 6) deratingFactor = 0.8;
        else if (numConductors > 6 && numConductors <= 9) deratingFactor = 0.7;
        else if (numConductors > 9 && numConductors <= 20) deratingFactor = 0.5;
        else if (numConductors > 20) deratingFactor = 0.45;

        const effectiveAmps = continuous ? amps * 1.25 : amps;
        const derated = deratingFactor < 1 ? effectiveAmps / deratingFactor : effectiveAmps;

        // Find minimum wire size
        const wire = selectWire(derated / (continuous ? 1.25 : 1), tempRating, continuous);

        if (!wire) {
          return {
            content: [{
              type: "text",
              text: JSON.stringify({
                error: `No standard wire size found for ${amps}A${continuous ? " (continuous)" : ""}. Load may require parallel conductors.`,
              }, null, 2),
            }],
          };
        }

        // Check voltage drop if distance provided
        let vdrop = undefined;
        let upsizedWire = undefined;
        if (distance > 0) {
          vdrop = calculateVoltageDrop(amps, distance, wire.resistance, voltage, phases);
          // If voltage drop is too high, find a wire that meets 3%
          if (!vdrop.acceptable) {
            for (const candidate of CONDUCTOR_TABLE) {
              const candidateVd = calculateVoltageDrop(amps, distance, candidate.resistance, voltage, phases);
              const key = tempRating === 60 ? "ampacity60C" : tempRating === 75 ? "ampacity75C" : "ampacity90C";
              if (candidateVd.acceptable && candidate[key] >= effectiveAmps) {
                upsizedWire = {
                  awg: candidate.awg,
                  reason: "Upsized for voltage drop",
                  voltageDrop: candidateVd,
                  costPerFt: candidate.costPerFt,
                };
                break;
              }
            }
          }
        }

        const result: Record<string, unknown> = {
          load: `${amps}A at ${voltage}V${continuous ? " (continuous)" : ""}`,
          adjustedAmps: Math.round(effectiveAmps * 10) / 10,
          temperatureRating: `${tempRating}°C`,
          derating: numConductors > 3
            ? { numConductors, factor: deratingFactor, note: `NEC 310.15(C)(1)` }
            : "N/A (3 or fewer conductors)",
          recommendedWire: {
            awg: `${wire.awg} AWG`,
            ampacity: tempRating === 60 ? wire.ampacity60C : tempRating === 75 ? wire.ampacity75C : wire.ampacity90C,
            costPerFt: wire.costPerFt,
          },
          necRef: "NEC Table 310.16",
        };

        if (vdrop) {
          result.voltageDrop = {
            distance: `${distance} ft one-way`,
            drop: `${vdrop.dropVolts}V (${vdrop.dropPercent}%)`,
            acceptable: vdrop.acceptable,
            limit: "3% recommended (NEC 210.19(A) Informational Note No. 4)",
          };
        }

        if (upsizedWire) {
          result.upsizedForVoltageDrop = upsizedWire;
        }

        // Wire type recommendation
        const wattage = amps * voltage;
        const wireType = voltage <= 120 && amps <= 20
          ? `14/2 or 12/2 NM-B (Romex) for residential`
          : amps <= 30 && voltage <= 240
            ? `10/2 or 10/3 NM-B for 240V circuit`
            : `${wire.awg} AWG THHN in conduit`;

        result.suggestedWireType = wireType;
        result.notes = [
          continuous ? "Continuous load: 125% factor applied per NEC 210.19(A)(1)" : "",
          "NM-B cable: use 60°C column for ampacity even though rated 90°C",
          "THHN in conduit: use 75°C column for most terminal connections",
          distance > 100 ? "Long run: voltage drop is a significant factor" : "",
        ].filter(Boolean);

        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      if (action === "voltage_drop") {
        const amps = typeof params.amps === "number" ? params.amps : 0;
        const distance = typeof params.distance_ft === "number" ? params.distance_ft : 0;
        const voltage = typeof params.voltage === "number" ? params.voltage : 240;
        const phases = (typeof params.phases === "number" ? params.phases : 1) as 1 | 3;
        const wireAwg = String(params.wire_awg ?? "").trim();

        if (amps <= 0) throw new Error("amps required");
        if (distance <= 0) throw new Error("distance_ft required");

        const results = [];
        const targetWires = wireAwg
          ? CONDUCTOR_TABLE.filter((c) => c.awg === wireAwg)
          : CONDUCTOR_TABLE;

        if (wireAwg && targetWires.length === 0) {
          throw new Error(`Wire AWG '${wireAwg}' not found. Valid: ${CONDUCTOR_TABLE.map((c) => c.awg).join(", ")}`);
        }

        for (const wire of targetWires) {
          const vd = calculateVoltageDrop(amps, distance, wire.resistance, voltage, phases);
          results.push({
            awg: wire.awg,
            dropVolts: vd.dropVolts,
            dropPercent: vd.dropPercent,
            acceptable: vd.acceptable,
          });
        }

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              load: `${amps}A at ${voltage}V, ${distance}ft one-way, ${phases}-phase`,
              maxRecommended: "3% (branch circuit), 5% (feeder + branch total)",
              results: wireAwg ? results : results.filter((r) => r.dropPercent <= 5),
            }, null, 2),
          }],
        };
      }

      throw new Error("Unknown action. Valid: size, voltage_drop, table");
    },
  };
}
