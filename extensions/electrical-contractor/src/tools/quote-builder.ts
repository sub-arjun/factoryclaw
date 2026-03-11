/**
 * Quote Builder Tool — generates Good/Better/Best tiered service quotes
 * from job templates or custom specifications.
 */
import { Type } from "@sinclair/typebox";
import { lookupMaterial, type MaterialEntry } from "../data/materials.js";
import {
  JOB_TEMPLATES,
  lookupTemplate,
  searchTemplates,
  type JobTemplate,
  type JobTier,
} from "../data/job-templates.js";
import {
  calculateJobPrice,
  DEFAULT_LABOR_RATES,
  DEFAULT_OVERHEAD,
  QUOTE_TYPES,
  QUOTING_WORKFLOW,
  type LaborTier,
  type OverheadFactors,
  type QuoteType,
} from "../data/labor-rates.js";

type QuoteLineItem = {
  material: string;
  quantity: number;
  unitCost: number;
  lineTotal: number;
  note?: string;
};

type TierQuote = {
  tier: string;
  label: string;
  description: string;
  materials: QuoteLineItem[];
  materialCostRaw: number;
  materialCostRetail: number;
  laborHours: number;
  laborCost: number;
  permitCost: number;
  additionalCosts: number;
  additionalNote?: string;
  totalPrice: number;
  grossMargin: number;
};

type FullQuote = {
  jobName: string;
  jobDescription: string;
  difficulty: string;
  permitRequired: boolean;
  necArticles: string[];
  surveyQuestions: string[];
  tiers: TierQuote[];
  priceFactors: string[];
  warranty: string;
  quoteType: string;
};

function buildTierQuote(
  tier: JobTier,
  template: JobTemplate,
  laborTier: LaborTier,
  overhead: OverheadFactors,
  permitCost: number,
): TierQuote {
  const materials: QuoteLineItem[] = [];
  let rawMaterialCost = 0;

  for (const item of tier.materials) {
    const mat = lookupMaterial(item.materialId);
    if (mat) {
      const lineTotal = Math.round(mat.cost * item.quantity * 100) / 100;
      rawMaterialCost += lineTotal;
      materials.push({
        material: mat.name,
        quantity: item.quantity,
        unitCost: mat.cost,
        lineTotal,
        note: item.note,
      });
    } else {
      materials.push({
        material: item.materialId,
        quantity: item.quantity,
        unitCost: 0,
        lineTotal: 0,
        note: item.note ?? "(material not in catalog)",
      });
    }
  }

  const pricing = calculateJobPrice({
    laborHours: tier.laborHours,
    laborTier,
    materialCost: rawMaterialCost,
    permitCost,
    additionalCosts: tier.additionalCosts,
    overhead,
  });

  return {
    tier: tier.tier,
    label: tier.label,
    description: tier.description,
    materials,
    materialCostRaw: rawMaterialCost,
    materialCostRetail: pricing.materialsTotal,
    laborHours: tier.laborHours,
    laborCost: pricing.laborTotal,
    permitCost: pricing.permitTotal,
    additionalCosts: pricing.additionalTotal,
    additionalNote: tier.additionalCostsNote,
    totalPrice: pricing.totalPrice,
    grossMargin: pricing.costBreakdown.grossMarginPercent,
  };
}

export function createQuoteBuilderTool() {
  return {
    name: "quote_builder",
    label: "Service Quote Builder",
    description: [
      "Build electrical service quotes with Good/Better/Best tiered pricing.",
      "Can generate quotes from built-in job templates or from custom specifications.",
      "",
      "Available job templates: " + JOB_TEMPLATES.map((t) => `${t.id} (${t.name})`).join(", "),
      "",
      "Available quote types: " + QUOTE_TYPES.map((q) => `${q.type} (${q.name})`).join(", "),
      "",
      "Actions:",
      "- 'build_quote': Generate a tiered quote from a job template",
      "- 'list_templates': List all available job templates",
      "- 'list_quote_types': List all quote/bid types with pros/cons",
      "- 'show_workflow': Show the complete quoting process workflow",
      "- 'search_templates': Search templates by keyword",
    ].join("\n"),
    parameters: Type.Object({
      action: Type.String({
        description: "Action: build_quote | list_templates | list_quote_types | show_workflow | search_templates",
      }),
      template_id: Type.Optional(
        Type.String({ description: "Job template ID (e.g. 'panel-upgrade-100-200', 'ev-charger-level2')" }),
      ),
      search_query: Type.Optional(
        Type.String({ description: "Search query for templates or quote types" }),
      ),
      labor_tier: Type.Optional(
        Type.String({ description: "Labor tier: apprentice | journeyman | master | foreman. Default: journeyman" }),
      ),
      permit_cost: Type.Optional(
        Type.Number({ description: "Permit cost override. If not specified, uses midpoint of template range." }),
      ),
      material_markup_percent: Type.Optional(
        Type.Number({ description: "Material markup percentage override. Default: 35" }),
      ),
      overhead_percent: Type.Optional(
        Type.Number({ description: "Overhead percentage override. Default: 25" }),
      ),
      profit_percent: Type.Optional(
        Type.Number({ description: "Profit percentage override. Default: 15" }),
      ),
      customer_name: Type.Optional(
        Type.String({ description: "Customer name for the quote header" }),
      ),
      customer_address: Type.Optional(
        Type.String({ description: "Customer address for the quote header" }),
      ),
    }),

    async execute(_id: string, params: Record<string, unknown>) {
      const action = String(params.action ?? "").trim();

      if (action === "list_templates") {
        const templates = JOB_TEMPLATES.map((t) => ({
          id: t.id,
          name: t.name,
          category: t.category,
          difficulty: t.difficulty,
          permitRequired: t.permitRequired,
          tierCount: t.tiers.length,
        }));
        return {
          content: [{ type: "text", text: JSON.stringify({ templates }, null, 2) }],
        };
      }

      if (action === "list_quote_types") {
        return {
          content: [{ type: "text", text: JSON.stringify({ quoteTypes: QUOTE_TYPES }, null, 2) }],
        };
      }

      if (action === "show_workflow") {
        return {
          content: [{ type: "text", text: JSON.stringify({ workflow: QUOTING_WORKFLOW }, null, 2) }],
        };
      }

      if (action === "search_templates") {
        const query = String(params.search_query ?? "").trim();
        if (!query) throw new Error("search_query required for search_templates action");
        const results = searchTemplates(query);
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              query,
              results: results.map((t) => ({
                id: t.id,
                name: t.name,
                category: t.category,
                description: t.description,
              })),
            }, null, 2),
          }],
        };
      }

      if (action === "build_quote") {
        const templateId = String(params.template_id ?? "").trim();
        if (!templateId) throw new Error("template_id required for build_quote action");

        const template = lookupTemplate(templateId);
        if (!template) {
          const suggestions = searchTemplates(templateId);
          throw new Error(
            `Template '${templateId}' not found. ${
              suggestions.length > 0
                ? `Did you mean: ${suggestions.map((s) => s.id).join(", ")}?`
                : `Available: ${JOB_TEMPLATES.map((t) => t.id).join(", ")}`
            }`,
          );
        }

        const laborTier = (String(params.labor_tier ?? "journeyman").trim() as LaborTier) || "journeyman";

        const overhead: OverheadFactors = {
          ...DEFAULT_OVERHEAD,
          ...(typeof params.material_markup_percent === "number"
            ? { materialMarkupPercent: params.material_markup_percent }
            : {}),
          ...(typeof params.overhead_percent === "number"
            ? { overheadPercent: params.overhead_percent }
            : {}),
          ...(typeof params.profit_percent === "number"
            ? { profitPercent: params.profit_percent }
            : {}),
        };

        let permitCost = 0;
        if (typeof params.permit_cost === "number") {
          permitCost = params.permit_cost;
        } else if (template.permitCostRange) {
          permitCost = Math.round((template.permitCostRange[0] + template.permitCostRange[1]) / 2);
        }

        const tiers = template.tiers.map((t) =>
          buildTierQuote(t, template, laborTier, overhead, permitCost),
        );

        const quote: FullQuote = {
          jobName: template.name,
          jobDescription: template.description,
          difficulty: template.difficulty,
          permitRequired: template.permitRequired,
          necArticles: template.necArticles,
          surveyQuestions: template.surveySuestions,
          tiers,
          priceFactors: template.priceFactors,
          warranty: template.warranty,
          quoteType: "tiered_options",
        };

        // Build formatted summary
        const header = [
          "═══════════════════════════════════════════════════",
          `  SERVICE QUOTE: ${template.name.toUpperCase()}`,
          params.customer_name ? `  Customer: ${params.customer_name}` : "",
          params.customer_address ? `  Address: ${params.customer_address}` : "",
          `  Date: ${new Date().toLocaleDateString("en-US")}`,
          "═══════════════════════════════════════════════════",
        ]
          .filter(Boolean)
          .join("\n");

        const tierSummaries = tiers.map((t) => [
          `\n━━━ ${t.tier.toUpperCase()}: ${t.label} ━━━`,
          t.description,
          `  Materials: $${t.materialCostRetail.toFixed(2)}`,
          `  Labor (${t.laborHours}h): $${t.laborCost.toFixed(2)}`,
          t.permitCost > 0 ? `  Permit: $${t.permitCost.toFixed(2)}` : "",
          t.additionalCosts > 0
            ? `  Additional: $${t.additionalCosts.toFixed(2)} (${t.additionalNote ?? ""})`
            : "",
          `  ─────────────────────`,
          `  TOTAL: $${t.totalPrice.toFixed(2)}`,
          `  (Margin: ${t.grossMargin.toFixed(1)}%)`,
        ].filter(Boolean).join("\n"));

        const summary = [header, ...tierSummaries].join("\n");

        return {
          content: [{ type: "text", text: summary + "\n\n" + JSON.stringify(quote, null, 2) }],
        };
      }

      throw new Error(
        `Unknown action '${action}'. Valid actions: build_quote, list_templates, list_quote_types, show_workflow, search_templates`,
      );
    },
  };
}
