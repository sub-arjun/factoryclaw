/**
 * Electrical Load Calculator — NEC Article 220 standard and optional methods.
 * Determines service/panel size requirements.
 */
import { Type } from "@sinclair/typebox";

type LoadEntry = {
  description: string;
  watts: number;
  demandFactor?: number;
  demandWatts: number;
};

type LoadCalcResult = {
  method: string;
  entries: LoadEntry[];
  totalConnectedLoad: number;
  totalDemandLoad: number;
  demandAmps240: number;
  recommendedServiceSize: number;
  notes: string[];
};

const SERVICE_SIZES = [60, 100, 125, 150, 200, 320, 400];

function recommendServiceSize(amps: number): number {
  for (const size of SERVICE_SIZES) {
    if (size >= amps) return size;
  }
  return 400;
}

export function createLoadCalculatorTool() {
  return {
    name: "load_calculator",
    label: "Electrical Load Calculator",
    description: [
      "Calculate electrical load per NEC Article 220 to determine required service/panel size.",
      "",
      "Actions:",
      "- 'standard': NEC 220 Standard Method — itemize all loads with demand factors",
      "- 'optional': NEC 220.82 Optional Method for existing dwellings — simplified calculation",
      "- 'quick': Quick estimate based on square footage and major appliances",
      "- 'can_i_add': Check if an existing panel can support an additional load",
    ].join("\n"),
    parameters: Type.Object({
      action: Type.String({
        description: "Action: standard | optional | quick | can_i_add",
      }),
      square_footage: Type.Optional(
        Type.Number({ description: "Total heated/cooled square footage of dwelling" }),
      ),
      // Standard method inputs
      small_appliance_circuits: Type.Optional(
        Type.Number({ description: "Number of small appliance circuits (min 2 per NEC). Default: 2" }),
      ),
      laundry_circuits: Type.Optional(
        Type.Number({ description: "Number of laundry circuits. Default: 1" }),
      ),
      range_watts: Type.Optional(
        Type.Number({ description: "Electric range/oven nameplate watts (e.g. 12000 for typical range)" }),
      ),
      dryer_watts: Type.Optional(
        Type.Number({ description: "Electric dryer nameplate watts (e.g. 5000)" }),
      ),
      water_heater_watts: Type.Optional(
        Type.Number({ description: "Electric water heater nameplate watts (e.g. 4500)" }),
      ),
      ac_watts: Type.Optional(
        Type.Number({ description: "Air conditioning load in watts (compressor + fan)" }),
      ),
      heat_watts: Type.Optional(
        Type.Number({ description: "Electric heat load in watts (if applicable)" }),
      ),
      ev_charger_amps: Type.Optional(
        Type.Number({ description: "EV charger amperage (e.g. 40, 48)" }),
      ),
      other_loads_watts: Type.Optional(
        Type.Number({ description: "Other fixed loads in watts (hot tub, pool pump, well pump, etc.)" }),
      ),
      other_loads_description: Type.Optional(
        Type.String({ description: "Description of other loads" }),
      ),
      // can_i_add inputs
      existing_service_amps: Type.Optional(
        Type.Number({ description: "Existing service size in amps (e.g. 100, 200)" }),
      ),
      existing_load_amps: Type.Optional(
        Type.Number({ description: "Estimated current load in amps" }),
      ),
      new_load_watts: Type.Optional(
        Type.Number({ description: "New load to add in watts" }),
      ),
      new_load_description: Type.Optional(
        Type.String({ description: "Description of new load" }),
      ),
    }),

    async execute(_id: string, params: Record<string, unknown>) {
      const action = String(params.action ?? "").trim();
      const sqft = typeof params.square_footage === "number" ? params.square_footage : 0;

      if (action === "quick") {
        if (sqft <= 0) throw new Error("square_footage required for quick estimate");
        // Rule of thumb: 3-5 watts per sq ft for modern homes
        const baseFactor = 4; // watts per sq ft
        const baseLoad = sqft * baseFactor;
        const majorAppliances =
          (typeof params.range_watts === "number" ? params.range_watts : 0) +
          (typeof params.dryer_watts === "number" ? params.dryer_watts : 0) +
          (typeof params.water_heater_watts === "number" ? params.water_heater_watts : 0) +
          (typeof params.other_loads_watts === "number" ? params.other_loads_watts : 0);
        const acOrHeat = Math.max(
          typeof params.ac_watts === "number" ? params.ac_watts : 0,
          typeof params.heat_watts === "number" ? params.heat_watts : 0,
        );
        const evWatts =
          typeof params.ev_charger_amps === "number" ? params.ev_charger_amps * 240 : 0;

        const totalEstimate = baseLoad + majorAppliances * 0.6 + acOrHeat + evWatts;
        const amps = Math.round(totalEstimate / 240);
        const recommended = recommendServiceSize(amps);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              method: "quick_estimate",
              squareFootage: sqft,
              estimatedLoad: Math.round(totalEstimate),
              estimatedAmps240: amps,
              recommendedService: `${recommended}A`,
              note: "This is a rough estimate. Use 'standard' method for permit-quality calculations.",
              breakdown: {
                generalLoad: `${sqft} sq ft x ${baseFactor} W/sq ft = ${baseLoad}W`,
                majorAppliances: `${majorAppliances}W x 60% demand = ${Math.round(majorAppliances * 0.6)}W`,
                acOrHeat: `${acOrHeat}W (larger of A/C or heat)`,
                evCharger: evWatts > 0 ? `${evWatts}W` : "none",
              },
            }, null, 2),
          }],
        };
      }

      if (action === "standard") {
        if (sqft <= 0) throw new Error("square_footage required");
        const entries: LoadEntry[] = [];
        const notes: string[] = [];

        // General lighting: 3 VA/sq ft per NEC 220.12
        const generalLighting = sqft * 3;
        entries.push({
          description: `General lighting (${sqft} sq ft x 3 VA/sq ft)`,
          watts: generalLighting,
          demandWatts: generalLighting,
        });

        // Small appliance circuits: 1500 VA each, min 2
        const saCircuits = Math.max(
          typeof params.small_appliance_circuits === "number" ? params.small_appliance_circuits : 2,
          2,
        );
        const saLoad = saCircuits * 1500;
        entries.push({
          description: `Small appliance circuits (${saCircuits} x 1,500 VA)`,
          watts: saLoad,
          demandWatts: saLoad,
        });

        // Laundry circuit: 1500 VA each
        const laundryCircuits = Math.max(
          typeof params.laundry_circuits === "number" ? params.laundry_circuits : 1,
          1,
        );
        const laundryLoad = laundryCircuits * 1500;
        entries.push({
          description: `Laundry circuit(s) (${laundryCircuits} x 1,500 VA)`,
          watts: laundryLoad,
          demandWatts: laundryLoad,
        });

        // Apply demand factor to general + SA + laundry (NEC 220.42)
        const subtotal1 = generalLighting + saLoad + laundryLoad;
        let demandGeneral: number;
        if (subtotal1 <= 3000) {
          demandGeneral = subtotal1;
        } else {
          demandGeneral = 3000 + (subtotal1 - 3000) * 0.35;
        }
        // Replace the entries demand watts
        const combinedDemand = Math.round(demandGeneral);
        entries.push({
          description: `Demand factor applied: first 3,000 VA at 100%, remainder at 35%`,
          watts: 0,
          demandFactor: subtotal1 <= 3000 ? 1.0 : undefined,
          demandWatts: combinedDemand - subtotal1, // adjustment
        });
        notes.push(`General + SA + Laundry subtotal: ${subtotal1} VA → after demand: ${combinedDemand} VA`);

        let totalDemand = combinedDemand;

        // Range/oven (NEC 220.55 — Table 220.55 for single range up to 12kW = 8kW demand)
        const rangeWatts = typeof params.range_watts === "number" ? params.range_watts : 0;
        if (rangeWatts > 0) {
          let rangeDemand: number;
          if (rangeWatts <= 12000) {
            rangeDemand = 8000;
            notes.push(`Range ${rangeWatts}W ≤ 12kW: demand = 8kW per Table 220.55 Column C`);
          } else {
            rangeDemand = 8000 + (rangeWatts - 12000) * 0.05;
            notes.push(`Range ${rangeWatts}W > 12kW: 8kW + 5% of excess`);
          }
          entries.push({
            description: `Electric range (${rangeWatts}W nameplate)`,
            watts: rangeWatts,
            demandWatts: Math.round(rangeDemand),
          });
          totalDemand += Math.round(rangeDemand);
        }

        // Dryer (NEC 220.54 — 5000W or nameplate, whichever is larger)
        const dryerWatts = typeof params.dryer_watts === "number" ? params.dryer_watts : 0;
        if (dryerWatts > 0) {
          const dryerDemand = Math.max(dryerWatts, 5000);
          entries.push({
            description: `Electric dryer (${dryerWatts}W nameplate, min 5,000W)`,
            watts: dryerWatts,
            demandWatts: dryerDemand,
          });
          totalDemand += dryerDemand;
        }

        // Water heater (at nameplate, no demand factor for single unit)
        const whWatts = typeof params.water_heater_watts === "number" ? params.water_heater_watts : 0;
        if (whWatts > 0) {
          entries.push({
            description: `Water heater (${whWatts}W)`,
            watts: whWatts,
            demandFactor: 1.0,
            demandWatts: whWatts,
          });
          totalDemand += whWatts;
        }

        // A/C vs Heat — use larger, not both (NEC 220.60)
        const acWatts = typeof params.ac_watts === "number" ? params.ac_watts : 0;
        const heatWatts = typeof params.heat_watts === "number" ? params.heat_watts : 0;
        if (acWatts > 0 || heatWatts > 0) {
          if (acWatts >= heatWatts) {
            entries.push({
              description: `Air conditioning (${acWatts}W) — larger of A/C or heat per 220.60`,
              watts: acWatts,
              demandFactor: 1.0,
              demandWatts: acWatts,
            });
            totalDemand += acWatts;
          } else {
            // Electric heat at 65% demand for 4+ units (simplified)
            const heatDemand = heatWatts <= 10000 ? heatWatts : Math.round(heatWatts * 0.65);
            entries.push({
              description: `Electric heat (${heatWatts}W) — larger of A/C or heat per 220.60`,
              watts: heatWatts,
              demandFactor: heatWatts <= 10000 ? 1.0 : 0.65,
              demandWatts: heatDemand,
            });
            totalDemand += heatDemand;
          }
          notes.push(`A/C (${acWatts}W) vs Heat (${heatWatts}W): using larger per NEC 220.60`);
        }

        // EV charger — continuous load, use 125% for breaker sizing
        const evAmps = typeof params.ev_charger_amps === "number" ? params.ev_charger_amps : 0;
        if (evAmps > 0) {
          const evWatts = evAmps * 240;
          const evContinuous = Math.round(evWatts * 1.25);
          entries.push({
            description: `EV charger (${evAmps}A x 240V = ${evWatts}W, x1.25 continuous)`,
            watts: evWatts,
            demandFactor: 1.25,
            demandWatts: evContinuous,
          });
          totalDemand += evContinuous;
          notes.push(`EV charger is continuous load — 125% per NEC 625.41`);
        }

        // Other loads
        const otherWatts = typeof params.other_loads_watts === "number" ? params.other_loads_watts : 0;
        if (otherWatts > 0) {
          const desc = typeof params.other_loads_description === "string"
            ? params.other_loads_description
            : "Other fixed loads";
          entries.push({
            description: `${desc} (${otherWatts}W)`,
            watts: otherWatts,
            demandFactor: 1.0,
            demandWatts: otherWatts,
          });
          totalDemand += otherWatts;
        }

        const totalConnected = entries.reduce((sum, e) => sum + e.watts, 0);
        const demandAmps = Math.round(totalDemand / 240);
        const recommended = recommendServiceSize(demandAmps);

        const result: LoadCalcResult = {
          method: "NEC 220 Standard Method",
          entries,
          totalConnectedLoad: totalConnected,
          totalDemandLoad: Math.round(totalDemand),
          demandAmps240: demandAmps,
          recommendedServiceSize: recommended,
          notes: [
            ...notes,
            `Total demand: ${Math.round(totalDemand)} VA ÷ 240V = ${demandAmps}A`,
            `Recommended service: ${recommended}A`,
            recommended < demandAmps
              ? "WARNING: calculated load exceeds nearest standard service size"
              : "",
          ].filter(Boolean),
        };

        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      if (action === "optional") {
        if (sqft <= 0) throw new Error("square_footage required");
        const notes: string[] = [];

        // NEC 220.82 Optional Method
        // Total all loads at nameplate, then: first 10kVA at 100%, remainder at 40%
        const generalLighting = sqft * 3;
        const saCircuits = Math.max(
          typeof params.small_appliance_circuits === "number" ? params.small_appliance_circuits : 2,
          2,
        );
        const saLoad = saCircuits * 1500;
        const laundryLoad = 1500;

        const rangeWatts = typeof params.range_watts === "number" ? params.range_watts : 0;
        const dryerWatts = typeof params.dryer_watts === "number" ? params.dryer_watts : 0;
        const whWatts = typeof params.water_heater_watts === "number" ? params.water_heater_watts : 0;
        const otherWatts = typeof params.other_loads_watts === "number" ? params.other_loads_watts : 0;

        const allLoads =
          generalLighting + saLoad + laundryLoad + rangeWatts + dryerWatts + whWatts + otherWatts;

        // Apply optional method demand
        let demand: number;
        if (allLoads <= 10000) {
          demand = allLoads;
        } else {
          demand = 10000 + (allLoads - 10000) * 0.4;
        }

        // A/C or heat (use larger)
        const acWatts = typeof params.ac_watts === "number" ? params.ac_watts : 0;
        const heatWatts = typeof params.heat_watts === "number" ? params.heat_watts : 0;
        demand += Math.max(acWatts, heatWatts);

        // EV charger at 125%
        const evAmps = typeof params.ev_charger_amps === "number" ? params.ev_charger_amps : 0;
        if (evAmps > 0) {
          demand += evAmps * 240 * 1.25;
        }

        const demandAmps = Math.round(demand / 240);
        const recommended = recommendServiceSize(demandAmps);

        notes.push(
          `Total connected (excl A/C, heat, EV): ${allLoads} VA`,
          `First 10kVA at 100%, remainder at 40%: ${Math.round(allLoads <= 10000 ? allLoads : 10000 + (allLoads - 10000) * 0.4)} VA`,
          `A/C or heat (larger): ${Math.max(acWatts, heatWatts)} VA`,
          evAmps > 0 ? `EV charger: ${evAmps}A x 240V x 1.25 = ${Math.round(evAmps * 240 * 1.25)} VA` : "",
          `Total demand: ${Math.round(demand)} VA ÷ 240V = ${demandAmps}A`,
          `Recommended service: ${recommended}A`,
        );

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              method: "NEC 220.82 Optional Method",
              totalConnectedLoad: allLoads,
              totalDemandLoad: Math.round(demand),
              demandAmps240: demandAmps,
              recommendedServiceSize: recommended,
              notes: notes.filter(Boolean),
            }, null, 2),
          }],
        };
      }

      if (action === "can_i_add") {
        const serviceAmps =
          typeof params.existing_service_amps === "number" ? params.existing_service_amps : 0;
        const currentAmps =
          typeof params.existing_load_amps === "number" ? params.existing_load_amps : 0;
        const newWatts = typeof params.new_load_watts === "number" ? params.new_load_watts : 0;
        const newDesc =
          typeof params.new_load_description === "string" ? params.new_load_description : "New load";

        if (serviceAmps <= 0) throw new Error("existing_service_amps required");
        if (newWatts <= 0) throw new Error("new_load_watts required");

        const newAmps = Math.round(newWatts / 240);
        const totalAfterAdd = currentAmps + newAmps;
        const capacityPercent = Math.round((totalAfterAdd / serviceAmps) * 100);
        const safeThreshold = serviceAmps * 0.8; // 80% is typical safe loading

        const canAdd = totalAfterAdd <= safeThreshold;
        const upgradeNeeded = totalAfterAdd > serviceAmps;

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              existingService: `${serviceAmps}A`,
              estimatedCurrentLoad: `${currentAmps}A`,
              newLoad: `${newDesc}: ${newWatts}W = ${newAmps}A at 240V`,
              totalAfterAddition: `${totalAfterAdd}A`,
              capacityUsed: `${capacityPercent}%`,
              safeLoadingThreshold: `${Math.round(safeThreshold)}A (80% of ${serviceAmps}A)`,
              verdict: canAdd
                ? `YES — ${newDesc} can be added. Total ${totalAfterAdd}A is within safe limits.`
                : upgradeNeeded
                  ? `NO — Total ${totalAfterAdd}A exceeds ${serviceAmps}A service. Panel/service upgrade required.`
                  : `CAUTION — Total ${totalAfterAdd}A exceeds 80% threshold. A load calculation should be performed to confirm.`,
              recommendation: upgradeNeeded
                ? `Upgrade to at least ${recommendServiceSize(totalAfterAdd)}A service.`
                : !canAdd
                  ? "Perform detailed NEC 220 load calculation before adding this load."
                  : "Proceed with installation.",
            }, null, 2),
          }],
        };
      }

      throw new Error("Unknown action. Valid: standard, optional, quick, can_i_add");
    },
  };
}
