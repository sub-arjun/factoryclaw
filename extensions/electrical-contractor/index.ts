/**
 * Electrical Service Contractor Plugin for OpenClaw
 *
 * Provides AI-powered tools for electrical service contractors:
 * - Service quote building with Good/Better/Best tiered options
 * - Material estimation and cost calculation
 * - NEC 2023 code reference lookup
 * - Electrical load calculations (NEC Article 220)
 * - Wire sizing with voltage drop analysis
 * - Job profitability analysis and pricing strategy
 *
 * Built-in data includes:
 * - 80+ electrical materials with contractor/retail pricing
 * - 13 NEC article references with requirements and cost impacts
 * - 8 complete job templates (panel upgrade, EV charger, rewire, lighting, etc.)
 * - 10 quote type definitions with pros/cons
 * - 18-step quoting workflow from lead intake to follow-up
 * - Labor rates for apprentice/journeyman/master/foreman tiers
 * - 3 overhead profiles (conservative/default/premium)
 */
import type { AnyAgentTool, OpenClawPluginApi } from "openclaw/plugin-sdk";

import { createQuoteBuilderTool } from "./src/tools/quote-builder.js";
import { createMaterialEstimatorTool } from "./src/tools/material-estimator.js";
import { createLoadCalculatorTool } from "./src/tools/load-calculator.js";
import { createWireSizingTool } from "./src/tools/wire-sizing.js";
import { createNecLookupTool } from "./src/tools/nec-lookup.js";
import { createJobProfitabilityTool } from "./src/tools/job-profitability.js";

export default function register(api: OpenClawPluginApi) {
  api.registerTool(createQuoteBuilderTool() as unknown as AnyAgentTool, {
    name: "quote_builder",
    optional: true,
  });

  api.registerTool(createMaterialEstimatorTool() as unknown as AnyAgentTool, {
    name: "material_estimator",
    optional: true,
  });

  api.registerTool(createLoadCalculatorTool() as unknown as AnyAgentTool, {
    name: "load_calculator",
    optional: true,
  });

  api.registerTool(createWireSizingTool() as unknown as AnyAgentTool, {
    name: "wire_sizing",
    optional: true,
  });

  api.registerTool(createNecLookupTool() as unknown as AnyAgentTool, {
    name: "nec_lookup",
    optional: true,
  });

  api.registerTool(createJobProfitabilityTool() as unknown as AnyAgentTool, {
    name: "job_profitability",
    optional: true,
  });

  api.logger.info(
    "Electrical contractor plugin loaded: quote_builder, material_estimator, load_calculator, wire_sizing, nec_lookup, job_profitability",
  );
}
