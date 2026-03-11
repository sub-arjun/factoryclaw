/**
 * Material Estimator Tool — search materials, estimate quantities,
 * and calculate costs with markup.
 */
import { Type } from "@sinclair/typebox";
import {
  ALL_MATERIALS,
  lookupMaterial,
  searchMaterials,
  type MaterialEntry,
} from "../data/materials.js";
import { calculateMaterialCost, DEFAULT_OVERHEAD } from "../data/labor-rates.js";

export function createMaterialEstimatorTool() {
  return {
    name: "material_estimator",
    label: "Material Estimator",
    description: [
      "Search the electrical materials catalog, estimate quantities, and calculate costs.",
      "",
      "Actions:",
      "- 'search': Search materials by keyword (wire, breaker, panel, outlet, etc.)",
      "- 'lookup': Look up a specific material by ID",
      "- 'estimate': Calculate cost for a list of materials with quantities",
      "- 'list_categories': List all material categories",
      "",
      "Material categories: wire, panel, breaker, device, box, cover, lighting, safety, conduit, ev, generator, grounding, misc",
    ].join("\n"),
    parameters: Type.Object({
      action: Type.String({
        description: "Action: search | lookup | estimate | list_categories",
      }),
      query: Type.Optional(
        Type.String({ description: "Search query for materials (e.g. '12 AWG', 'GFCI', 'panel 200A')" }),
      ),
      material_id: Type.Optional(
        Type.String({ description: "Material ID for lookup (e.g. 'nm-12-2', 'panel-200a-40')" }),
      ),
      items: Type.Optional(
        Type.String({
          description:
            "JSON array of {id, quantity} for estimate. Example: [{\"id\":\"nm-12-2\",\"quantity\":100},{\"id\":\"breaker-afci-20\",\"quantity\":4}]",
        }),
      ),
      markup_percent: Type.Optional(
        Type.Number({ description: "Material markup percentage. Default: 35" }),
      ),
      waste_factor_percent: Type.Optional(
        Type.Number({ description: "Waste factor percentage to add to quantities. Default: 0. Typical: 10-15 for wire." }),
      ),
    }),

    async execute(_id: string, params: Record<string, unknown>) {
      const action = String(params.action ?? "").trim();
      const markupPct =
        typeof params.markup_percent === "number"
          ? params.markup_percent
          : DEFAULT_OVERHEAD.materialMarkupPercent;
      const wastePct =
        typeof params.waste_factor_percent === "number" ? params.waste_factor_percent : 0;

      if (action === "list_categories") {
        const categories = new Map<string, number>();
        for (const m of ALL_MATERIALS) {
          categories.set(m.category, (categories.get(m.category) ?? 0) + 1);
        }
        const result = Array.from(categories.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([cat, count]) => ({ category: cat, itemCount: count }));
        return {
          content: [{ type: "text", text: JSON.stringify({ categories: result }, null, 2) }],
        };
      }

      if (action === "search") {
        const query = String(params.query ?? "").trim();
        if (!query) throw new Error("query required for search action");
        const results = searchMaterials(query);
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              query,
              resultCount: results.length,
              results: results.map((m) => ({
                id: m.id,
                name: m.name,
                category: m.category,
                unit: m.unit,
                contractorCost: m.cost,
                retailPrice: m.retail,
                description: m.description,
                necRefs: m.necRefs,
              })),
            }, null, 2),
          }],
        };
      }

      if (action === "lookup") {
        const id = String(params.material_id ?? "").trim();
        if (!id) throw new Error("material_id required for lookup action");
        const mat = lookupMaterial(id);
        if (!mat) {
          const suggestions = searchMaterials(id);
          throw new Error(
            `Material '${id}' not found. ${
              suggestions.length > 0
                ? `Similar: ${suggestions.slice(0, 5).map((s) => `${s.id} (${s.name})`).join(", ")}`
                : ""
            }`,
          );
        }
        const pricing = calculateMaterialCost(mat.cost, markupPct);
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              ...mat,
              pricing: {
                contractorCost: mat.cost,
                markup: `${markupPct}%`,
                customerPrice: pricing.retailPrice,
                markupAmount: pricing.markup,
              },
            }, null, 2),
          }],
        };
      }

      if (action === "estimate") {
        const itemsRaw = String(params.items ?? "").trim();
        if (!itemsRaw) throw new Error("items required for estimate action (JSON array)");

        let items: Array<{ id: string; quantity: number }>;
        try {
          items = JSON.parse(itemsRaw);
        } catch {
          throw new Error("items must be valid JSON array of {id, quantity}");
        }

        if (!Array.isArray(items)) throw new Error("items must be an array");

        let totalContractorCost = 0;
        const lineItems = items.map((item) => {
          const mat = lookupMaterial(item.id);
          if (!mat) {
            return {
              id: item.id,
              name: "(not found)",
              quantity: item.quantity,
              adjustedQuantity: item.quantity,
              unitCost: 0,
              lineCost: 0,
              lineRetail: 0,
              error: `Material '${item.id}' not found in catalog`,
            };
          }
          const adjustedQty =
            wastePct > 0
              ? Math.ceil(item.quantity * (1 + wastePct / 100))
              : item.quantity;
          const lineCost = Math.round(mat.cost * adjustedQty * 100) / 100;
          totalContractorCost += lineCost;
          const lineRetail = calculateMaterialCost(lineCost, markupPct).retailPrice;
          return {
            id: mat.id,
            name: mat.name,
            quantity: item.quantity,
            adjustedQuantity: adjustedQty,
            unit: mat.unit,
            unitCost: mat.cost,
            lineCost,
            lineRetail,
          };
        });

        const totalRetail = calculateMaterialCost(totalContractorCost, markupPct).retailPrice;

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              lineItems,
              summary: {
                totalContractorCost,
                markup: `${markupPct}%`,
                wasteFactor: wastePct > 0 ? `${wastePct}%` : "none",
                totalCustomerPrice: totalRetail,
                totalMarkupAmount: Math.round((totalRetail - totalContractorCost) * 100) / 100,
              },
            }, null, 2),
          }],
        };
      }

      throw new Error("Unknown action. Valid: search, lookup, estimate, list_categories");
    },
  };
}
