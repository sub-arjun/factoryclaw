/**
 * Job Profitability Tool — analyze job costs, margins, and profitability.
 * Helps contractors understand their true costs and optimize pricing.
 */
import { Type } from "@sinclair/typebox";
import {
  calculateJobPrice,
  calculateLaborCost,
  calculateMaterialCost,
  DEFAULT_LABOR_RATES,
  DEFAULT_OVERHEAD,
  CONSERVATIVE_OVERHEAD,
  PREMIUM_OVERHEAD,
  type LaborTier,
  type OverheadFactors,
} from "../data/labor-rates.js";

export function createJobProfitabilityTool() {
  return {
    name: "job_profitability",
    label: "Job Profitability Analyzer",
    description: [
      "Analyze job profitability, calculate margins, and compare pricing strategies.",
      "",
      "Actions:",
      "- 'analyze': Full profitability analysis for a job",
      "- 'compare_pricing': Compare flat-rate vs T&M vs cost-plus for same job",
      "- 'break_even': Calculate break-even point for a job",
      "- 'labor_rates': Show labor rate tiers and burdened costs",
      "- 'overhead_profiles': Show overhead factor profiles (conservative/default/premium)",
      "- 'monthly_target': Calculate monthly revenue target from annual goals",
    ].join("\n"),
    parameters: Type.Object({
      action: Type.String({
        description: "Action: analyze | compare_pricing | break_even | labor_rates | overhead_profiles | monthly_target",
      }),
      labor_hours: Type.Optional(Type.Number({ description: "Total labor hours for the job" })),
      labor_tier: Type.Optional(
        Type.String({ description: "Labor tier: apprentice | journeyman | master | foreman" }),
      ),
      material_cost: Type.Optional(
        Type.Number({ description: "Total material cost at contractor pricing" }),
      ),
      quoted_price: Type.Optional(
        Type.Number({ description: "Price quoted to customer (for profitability analysis)" }),
      ),
      permit_cost: Type.Optional(Type.Number({ description: "Permit cost" })),
      additional_costs: Type.Optional(Type.Number({ description: "Other costs (equipment rental, etc.)" })),
      material_markup_percent: Type.Optional(Type.Number({ description: "Material markup %. Default: 35" })),
      overhead_percent: Type.Optional(Type.Number({ description: "Overhead %. Default: 25" })),
      profit_percent: Type.Optional(Type.Number({ description: "Target profit %. Default: 15" })),
      // For monthly_target
      annual_revenue_target: Type.Optional(Type.Number({ description: "Annual revenue goal" })),
      num_technicians: Type.Optional(Type.Number({ description: "Number of technicians" })),
      working_days_per_year: Type.Optional(Type.Number({ description: "Working days per year. Default: 250" })),
      average_ticket: Type.Optional(Type.Number({ description: "Average ticket/invoice size" })),
      close_rate_percent: Type.Optional(Type.Number({ description: "Quote close/conversion rate %. Default: 60" })),
    }),

    async execute(_id: string, params: Record<string, unknown>) {
      const action = String(params.action ?? "").trim();

      if (action === "labor_rates") {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              rates: DEFAULT_LABOR_RATES,
              notes: [
                "Base wage: what the technician earns per hour",
                "Burdened cost: true cost to company (wage + FICA 7.65% + FUTA + SUTA + workers comp ~8% + benefits ~12%)",
                "Billing rate: what the customer is charged per labor hour",
                "The gap between burdened cost and billing rate covers overhead and profit",
              ],
            }, null, 2),
          }],
        };
      }

      if (action === "overhead_profiles") {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              profiles: {
                conservative: { ...CONSERVATIVE_OVERHEAD, description: "Low overhead shop, solo operator or small team, lower cost market" },
                default: { ...DEFAULT_OVERHEAD, description: "Typical mid-size electrical contractor with office, trucks, and moderate benefits" },
                premium: { ...PREMIUM_OVERHEAD, description: "Premium service company with high marketing spend, top benefits, new trucks" },
              },
              explanation: {
                laborBurdenPercent: "Added to base wage: payroll taxes (FICA 7.65%, FUTA, SUTA), workers comp (5-12%), health insurance, 401k, PTO",
                overheadPercent: "Applied to subtotal: truck payment/fuel/insurance, tools/equipment, office/rent, admin salary, liability insurance, marketing, software",
                profitPercent: "Target net profit on the job after all costs",
                materialMarkupPercent: "Markup on material cost to cover procurement, handling, and margin",
              },
            }, null, 2),
          }],
        };
      }

      if (action === "analyze") {
        const laborHours = typeof params.labor_hours === "number" ? params.labor_hours : 0;
        const materialCost = typeof params.material_cost === "number" ? params.material_cost : 0;
        const quotedPrice = typeof params.quoted_price === "number" ? params.quoted_price : 0;
        const laborTier = (String(params.labor_tier ?? "journeyman") as LaborTier) || "journeyman";

        if (laborHours <= 0 && materialCost <= 0) {
          throw new Error("At least labor_hours or material_cost required");
        }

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

        const pricing = calculateJobPrice({
          laborHours,
          laborTier,
          materialCost,
          permitCost: typeof params.permit_cost === "number" ? params.permit_cost : 0,
          additionalCosts: typeof params.additional_costs === "number" ? params.additional_costs : 0,
          overhead,
        });

        const result: Record<string, unknown> = {
          calculatedPrice: pricing.totalPrice,
          breakdown: {
            labor: `${laborHours}h x $${DEFAULT_LABOR_RATES.find((r) => r.tier === laborTier)?.billingRate ?? 105}/h = $${pricing.laborTotal}`,
            materials: `$${materialCost} + ${overhead.materialMarkupPercent}% markup = $${pricing.materialsTotal}`,
            permit: pricing.permitTotal > 0 ? `$${pricing.permitTotal}` : "N/A",
            additional: pricing.additionalTotal > 0 ? `$${pricing.additionalTotal}` : "N/A",
            subtotal: `$${pricing.subtotal}`,
            overhead: `$${pricing.overhead} (${overhead.overheadPercent}%)`,
            profit: `$${pricing.profit} (${overhead.profitPercent}%)`,
            total: `$${pricing.totalPrice}`,
          },
          costAnalysis: {
            totalCostToCompany: pricing.costBreakdown.totalCostToCompany,
            grossMarginPercent: pricing.costBreakdown.grossMarginPercent,
            grossProfit: Math.round((pricing.totalPrice - pricing.costBreakdown.totalCostToCompany) * 100) / 100,
            revenuePerLaborHour: laborHours > 0 ? Math.round((pricing.totalPrice / laborHours) * 100) / 100 : 0,
          },
        };

        if (quotedPrice > 0) {
          const actualGrossProfit = quotedPrice - pricing.costBreakdown.totalCostToCompany;
          const actualMargin = quotedPrice > 0
            ? Math.round((actualGrossProfit / quotedPrice) * 10000) / 100
            : 0;
          result.quotedPriceAnalysis = {
            quotedPrice,
            calculatedPrice: pricing.totalPrice,
            difference: Math.round((quotedPrice - pricing.totalPrice) * 100) / 100,
            actualGrossProfit: Math.round(actualGrossProfit * 100) / 100,
            actualGrossMargin: `${actualMargin}%`,
            verdict: actualMargin >= 40
              ? "Excellent margin"
              : actualMargin >= 30
                ? "Good margin"
                : actualMargin >= 20
                  ? "Acceptable margin"
                  : actualMargin >= 10
                    ? "Thin margin — consider increasing price"
                    : "WARNING: Very low or negative margin",
          };
        }

        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      if (action === "compare_pricing") {
        const laborHours = typeof params.labor_hours === "number" ? params.labor_hours : 0;
        const materialCost = typeof params.material_cost === "number" ? params.material_cost : 0;
        const laborTier = (String(params.labor_tier ?? "journeyman") as LaborTier) || "journeyman";

        if (laborHours <= 0) throw new Error("labor_hours required");

        const labor = calculateLaborCost(laborHours, laborTier);
        const matRetail = calculateMaterialCost(materialCost, DEFAULT_OVERHEAD.materialMarkupPercent);
        const permit = typeof params.permit_cost === "number" ? params.permit_cost : 0;

        // Flat rate (standard pricing with overhead + profit)
        const flatRate = calculateJobPrice({ laborHours, laborTier, materialCost, permitCost: permit });

        // T&M (hourly + materials at markup, no separate overhead/profit)
        const tmTotal = labor.billingAmount + matRetail.retailPrice + permit;

        // Cost-plus (actual costs + 20% markup on everything)
        const costPlusPercent = 20;
        const actualCosts = labor.costToCompany + materialCost + permit;
        const costPlusTotal = Math.round(actualCosts * (1 + costPlusPercent / 100) * 100) / 100;

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              jobDetails: {
                laborHours,
                laborTier,
                materialCost,
                permit,
              },
              comparisons: {
                flatRate: {
                  type: "Flat-Rate / Fixed-Price",
                  price: flatRate.totalPrice,
                  margin: `${flatRate.costBreakdown.grossMarginPercent}%`,
                  note: "Includes overhead and profit markup",
                },
                timeAndMaterial: {
                  type: "Time & Material",
                  price: tmTotal,
                  components: {
                    labor: `${laborHours}h x $${labor.rate.billingRate}/h = $${labor.billingAmount}`,
                    materials: `$${materialCost} + ${DEFAULT_OVERHEAD.materialMarkupPercent}% = $${matRetail.retailPrice}`,
                    permit: permit > 0 ? `$${permit}` : "N/A",
                  },
                  note: "Billing rate covers burden but no separate overhead/profit line",
                },
                costPlus: {
                  type: `Cost-Plus ${costPlusPercent}%`,
                  price: costPlusTotal,
                  actualCosts,
                  markup: Math.round(costPlusTotal - actualCosts),
                  note: "Transparent actual costs plus fixed percentage",
                },
              },
              recommendation: flatRate.totalPrice >= tmTotal
                ? "Flat-rate yields highest revenue. Present as tiered options for best close rate."
                : "T&M may yield more. Consider for troubleshooting/unknown scope work.",
            }, null, 2),
          }],
        };
      }

      if (action === "break_even") {
        const laborHours = typeof params.labor_hours === "number" ? params.labor_hours : 0;
        const materialCost = typeof params.material_cost === "number" ? params.material_cost : 0;
        const laborTier = (String(params.labor_tier ?? "journeyman") as LaborTier) || "journeyman";
        const permit = typeof params.permit_cost === "number" ? params.permit_cost : 0;
        const additional = typeof params.additional_costs === "number" ? params.additional_costs : 0;

        const labor = calculateLaborCost(laborHours, laborTier);
        const totalCost = labor.costToCompany + materialCost + permit + additional;

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              breakEvenPrice: Math.round(totalCost * 100) / 100,
              costBreakdown: {
                laborCost: labor.costToCompany,
                materialCost,
                permit,
                additional,
                total: Math.round(totalCost * 100) / 100,
              },
              targetPricing: {
                "10%_margin": Math.round(totalCost / 0.9 * 100) / 100,
                "20%_margin": Math.round(totalCost / 0.8 * 100) / 100,
                "30%_margin": Math.round(totalCost / 0.7 * 100) / 100,
                "40%_margin": Math.round(totalCost / 0.6 * 100) / 100,
                "50%_margin": Math.round(totalCost / 0.5 * 100) / 100,
              },
              note: "Target pricing = break-even / (1 - margin%). Industry average gross margin: 30-45%.",
            }, null, 2),
          }],
        };
      }

      if (action === "monthly_target") {
        const annual = typeof params.annual_revenue_target === "number" ? params.annual_revenue_target : 0;
        const techs = typeof params.num_technicians === "number" ? params.num_technicians : 1;
        const workDays = typeof params.working_days_per_year === "number" ? params.working_days_per_year : 250;
        const avgTicket = typeof params.average_ticket === "number" ? params.average_ticket : 0;
        const closeRate = typeof params.close_rate_percent === "number" ? params.close_rate_percent : 60;

        if (annual <= 0) throw new Error("annual_revenue_target required");

        const monthly = Math.round(annual / 12);
        const weekly = Math.round(annual / 52);
        const daily = Math.round(annual / workDays);
        const perTechDaily = Math.round(daily / techs);

        const result: Record<string, unknown> = {
          annualTarget: annual,
          monthlyTarget: monthly,
          weeklyTarget: weekly,
          dailyTarget: daily,
          perTechnicianDaily: perTechDaily,
          workingDays: workDays,
          technicians: techs,
        };

        if (avgTicket > 0) {
          const jobsNeeded = Math.ceil(annual / avgTicket);
          const quotesNeeded = Math.ceil(jobsNeeded / (closeRate / 100));
          result.jobMetrics = {
            averageTicket: avgTicket,
            closeRate: `${closeRate}%`,
            totalJobsNeeded: jobsNeeded,
            totalQuotesNeeded: quotesNeeded,
            jobsPerMonth: Math.round(jobsNeeded / 12),
            quotesPerMonth: Math.round(quotesNeeded / 12),
            quotesPerWeek: Math.round(quotesNeeded / 52),
            quotesPerTechPerDay: Math.round((quotesNeeded / workDays / techs) * 10) / 10,
          };
        }

        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      throw new Error("Unknown action. Valid: analyze, compare_pricing, break_even, labor_rates, overhead_profiles, monthly_target");
    },
  };
}
