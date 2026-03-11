/**
 * Labor rate calculations for electrical contractors.
 *
 * Labor billing involves much more than the technician's hourly wage.
 * The "burdened" rate includes payroll taxes, insurance, benefits, and
 * overhead, which typically doubles the base wage or more.
 */

export type LaborTier = "apprentice" | "journeyman" | "master" | "foreman";

export type LaborRate = {
  tier: LaborTier;
  label: string;
  /** Average base hourly wage (pre-burden) */
  baseWage: number;
  /** Typical burdened cost to the company (wage + taxes + insurance + benefits) */
  burdenedCost: number;
  /** Typical billing rate to customer */
  billingRate: number;
  description: string;
};

/** Default labor rates — US national averages. Override per region. */
export const DEFAULT_LABOR_RATES: LaborRate[] = [
  {
    tier: "apprentice",
    label: "Apprentice Electrician",
    baseWage: 18,
    burdenedCost: 28,
    billingRate: 65,
    description: "1st-4th year apprentice, works under journeyman supervision",
  },
  {
    tier: "journeyman",
    label: "Journeyman Electrician",
    baseWage: 32,
    burdenedCost: 52,
    billingRate: 105,
    description: "Licensed journeyman electrician, can work independently",
  },
  {
    tier: "master",
    label: "Master Electrician",
    baseWage: 42,
    burdenedCost: 65,
    billingRate: 135,
    description: "Master electrician, can pull permits and supervise",
  },
  {
    tier: "foreman",
    label: "Foreman / Lead",
    baseWage: 38,
    burdenedCost: 60,
    billingRate: 120,
    description: "Job site lead, coordinates crew and materials",
  },
];

/**
 * Overhead and profit calculation factors.
 */
export type OverheadFactors = {
  /** Payroll burden: FICA (7.65%) + FUTA + SUTA + workers comp + health insurance */
  laborBurdenPercent: number;
  /** Company overhead: truck, tools, office, admin, insurance, marketing */
  overheadPercent: number;
  /** Target net profit margin */
  profitPercent: number;
  /** Material markup percentage */
  materialMarkupPercent: number;
};

export const DEFAULT_OVERHEAD: OverheadFactors = {
  laborBurdenPercent: 35,
  overheadPercent: 25,
  profitPercent: 15,
  materialMarkupPercent: 35,
};

export const CONSERVATIVE_OVERHEAD: OverheadFactors = {
  laborBurdenPercent: 30,
  overheadPercent: 20,
  profitPercent: 10,
  materialMarkupPercent: 25,
};

export const PREMIUM_OVERHEAD: OverheadFactors = {
  laborBurdenPercent: 40,
  overheadPercent: 30,
  profitPercent: 20,
  materialMarkupPercent: 50,
};

export function calculateLaborCost(
  hours: number,
  tier: LaborTier = "journeyman",
  rates: LaborRate[] = DEFAULT_LABOR_RATES,
): { billingAmount: number; costToCompany: number; rate: LaborRate } {
  const rate = rates.find((r) => r.tier === tier) ?? rates[1]!;
  return {
    billingAmount: Math.round(hours * rate.billingRate * 100) / 100,
    costToCompany: Math.round(hours * rate.burdenedCost * 100) / 100,
    rate,
  };
}

export function calculateMaterialCost(
  rawCost: number,
  markupPercent: number = DEFAULT_OVERHEAD.materialMarkupPercent,
): { retailPrice: number; markup: number; rawCost: number } {
  const markup = Math.round(rawCost * (markupPercent / 100) * 100) / 100;
  return {
    retailPrice: Math.round((rawCost + markup) * 100) / 100,
    markup,
    rawCost,
  };
}

export function calculateJobPrice(params: {
  laborHours: number;
  laborTier?: LaborTier;
  materialCost: number;
  permitCost?: number;
  additionalCosts?: number;
  overhead?: OverheadFactors;
  laborRates?: LaborRate[];
}): {
  laborTotal: number;
  materialsTotal: number;
  permitTotal: number;
  additionalTotal: number;
  subtotal: number;
  overhead: number;
  profit: number;
  totalPrice: number;
  costBreakdown: {
    laborCostToCompany: number;
    materialCostRaw: number;
    totalCostToCompany: number;
    grossMarginPercent: number;
  };
} {
  const oh = params.overhead ?? DEFAULT_OVERHEAD;
  const labor = calculateLaborCost(params.laborHours, params.laborTier, params.laborRates);
  const materials = calculateMaterialCost(params.materialCost, oh.materialMarkupPercent);
  const permit = params.permitCost ?? 0;
  const additional = params.additionalCosts ?? 0;

  const laborTotal = labor.billingAmount;
  const materialsTotal = materials.retailPrice;
  const subtotal = laborTotal + materialsTotal + permit + additional;

  const overheadAmount = Math.round(subtotal * (oh.overheadPercent / 100) * 100) / 100;
  const profitAmount = Math.round((subtotal + overheadAmount) * (oh.profitPercent / 100) * 100) / 100;
  const totalPrice = Math.round((subtotal + overheadAmount + profitAmount) * 100) / 100;

  const totalCostToCompany = labor.costToCompany + materials.rawCost + permit + additional;
  const grossMarginPercent =
    totalPrice > 0
      ? Math.round(((totalPrice - totalCostToCompany) / totalPrice) * 10000) / 100
      : 0;

  return {
    laborTotal,
    materialsTotal,
    permitTotal: permit,
    additionalTotal: additional,
    subtotal,
    overhead: overheadAmount,
    profit: profitAmount,
    totalPrice,
    costBreakdown: {
      laborCostToCompany: labor.costToCompany,
      materialCostRaw: materials.rawCost,
      totalCostToCompany,
      grossMarginPercent,
    },
  };
}

/** Quote type definitions */
export type QuoteType =
  | "flat_rate"
  | "time_and_material"
  | "not_to_exceed"
  | "cost_plus"
  | "tiered_options"
  | "competitive_bid"
  | "design_build"
  | "change_order"
  | "service_agreement"
  | "emergency";

export type QuoteTypeInfo = {
  type: QuoteType;
  name: string;
  description: string;
  bestFor: string[];
  prosForContractor: string[];
  prosForCustomer: string[];
  cons: string[];
};

export const QUOTE_TYPES: QuoteTypeInfo[] = [
  {
    type: "flat_rate",
    name: "Flat-Rate / Fixed-Price",
    description: "Single fixed price for the complete scope of work. Customer knows exactly what they'll pay.",
    bestFor: ["Residential service calls", "Common repeatable tasks", "Price-sensitive customers"],
    prosForContractor: ["Higher margins on efficient work", "Faster quoting from price book", "Rewards efficiency"],
    prosForCustomer: ["Price certainty", "Easy to compare bids", "No worry about slow technicians"],
    cons: ["Contractor absorbs risk if job takes longer", "Requires accurate scope definition"],
  },
  {
    type: "time_and_material",
    name: "Time & Material (T&M)",
    description: "Customer pays for actual time (hourly rate) plus materials at cost + markup.",
    bestFor: ["Troubleshooting", "Unknown scope work", "Commercial maintenance", "Emergency repairs"],
    prosForContractor: ["No risk of underestimating", "Paid for all time", "Flexible for scope changes"],
    prosForCustomer: ["Only pay for actual work", "Flexible scope", "Good for diagnostic work"],
    cons: ["No price certainty for customer", "Potential disputes over time", "Lower perceived value"],
  },
  {
    type: "not_to_exceed",
    name: "Not-To-Exceed (NTE)",
    description: "T&M with a maximum cap. Customer pays actual costs up to the NTE amount.",
    bestFor: ["Repairs with uncertain scope", "Insurance claims", "Property management"],
    prosForContractor: ["Flexibility for unknowns", "Customer trusts the cap", "Full margin if efficient"],
    prosForCustomer: ["Price protection ceiling", "May pay less than cap", "Good for uncertain repairs"],
    cons: ["Contractor bears risk at cap", "Must carefully set NTE amount"],
  },
  {
    type: "cost_plus",
    name: "Cost-Plus",
    description: "Actual costs (labor + materials) plus a fixed percentage markup. Full transparency.",
    bestFor: ["Trust-based relationships", "Large custom projects", "Ongoing commercial work"],
    prosForContractor: ["Guaranteed margin percentage", "No cost overrun risk", "Simple accounting"],
    prosForCustomer: ["Full cost transparency", "Fair pricing based on actuals"],
    cons: ["No incentive for efficiency", "Customer must verify costs", "Less common in residential"],
  },
  {
    type: "tiered_options",
    name: "Good / Better / Best (Tiered Options)",
    description: "3 options at different price points. Anchors the middle option as most popular.",
    bestFor: ["Residential service", "Upselling opportunities", "Maximizing average ticket"],
    prosForContractor: ["Higher average tickets", "Customer feels empowered", "Reduces price objections"],
    prosForCustomer: ["Choice and control", "Clear value differences", "Budget flexibility"],
    cons: ["More time to prepare", "Requires presentation training", "Can overwhelm some customers"],
  },
  {
    type: "competitive_bid",
    name: "Competitive / Sealed Bid",
    description: "Formal bid submitted against other contractors. Common for commercial/government work.",
    bestFor: ["Commercial projects", "Government/municipal work", "New construction"],
    prosForContractor: ["Access to large projects", "Reputation building", "Steady pipeline"],
    prosForCustomer: ["Competitive pricing", "Multiple options", "Formal scope and terms"],
    cons: ["Time-intensive preparation", "Low win rate (20-30%)", "Race to bottom on price"],
  },
  {
    type: "design_build",
    name: "Design-Build Proposal",
    description: "Contractor designs the electrical system and builds it in one contract.",
    bestFor: ["Custom homes", "Complex commercial", "Renovations without existing plans"],
    prosForContractor: ["Higher margins", "Control over specs", "Differentiation"],
    prosForCustomer: ["Single point of responsibility", "Faster timeline", "Tailored design"],
    cons: ["Requires design capability", "Higher proposal investment", "Hard to compare bids"],
  },
  {
    type: "change_order",
    name: "Change Order",
    description: "Additional work discovered or requested during an active job.",
    bestFor: ["Scope additions during jobs", "Discovered conditions", "Customer add-ons"],
    prosForContractor: ["Additional revenue", "Customer already committed", "Lower acquisition cost"],
    prosForCustomer: ["Address issues while contractor on-site", "Saves future service call"],
    cons: ["Can strain relationship if excessive", "Must document and get approval"],
  },
  {
    type: "service_agreement",
    name: "Service Agreement / Maintenance Contract",
    description: "Recurring annual/semi-annual inspection and maintenance contract.",
    bestFor: ["Recurring revenue", "Commercial properties", "Property management"],
    prosForContractor: ["Predictable revenue", "Customer loyalty", "Identifies future work"],
    prosForCustomer: ["Priority scheduling", "Repair discounts", "Proactive maintenance"],
    cons: ["Must deliver value to retain", "Administrative overhead"],
  },
  {
    type: "emergency",
    name: "Emergency / After-Hours Premium",
    description: "Premium-rate service for emergency issues outside normal hours. Typically 1.5-2x rates.",
    bestFor: ["Power outages", "Safety hazards", "Active electrical faults"],
    prosForContractor: ["Premium rates (1.5-2x)", "High close rate", "Builds reliability reputation"],
    prosForCustomer: ["Immediate resolution", "24/7 availability", "Safety and peace of mind"],
    cons: ["Technician overtime costs", "Customer may feel price pressure"],
  },
];

/** The complete quoting workflow steps */
export type WorkflowStep = {
  step: number;
  phase: string;
  name: string;
  description: string;
  details: string[];
  duration?: string;
};

export const QUOTING_WORKFLOW: WorkflowStep[] = [
  {
    step: 1, phase: "Lead Intake", name: "Receive & Qualify Lead",
    description: "Capture customer information and qualify the opportunity.",
    details: [
      "Record customer name, address, phone, email",
      "Identify work type requested",
      "Ask qualifying questions (homeowner vs tenant, age of home, urgency)",
      "Check service area coverage",
      "Capture referral source",
    ],
    duration: "5-10 minutes",
  },
  {
    step: 2, phase: "Lead Intake", name: "Book Appointment",
    description: "Schedule the site visit or diagnostic appointment.",
    details: [
      "Check technician availability and route optimization",
      "Confirm window with customer",
      "Send confirmation with tech name and photo",
      "Set expectations: diagnostic fee, estimate process",
    ],
    duration: "5 minutes",
  },
  {
    step: 3, phase: "Site Assessment", name: "Dispatch Technician",
    description: "Assign and route the technician.",
    details: [
      "Assign based on skills, location, availability",
      "Send job details and customer history to tech",
      "Send customer 'on the way' notification with ETA",
    ],
  },
  {
    step: 4, phase: "Site Assessment", name: "On-Site Survey & Diagnostic",
    description: "Assess the site and gather information for the quote.",
    details: [
      "Inspect existing electrical system (panel, wiring type, condition)",
      "Take photos of panel, wiring, proposed locations",
      "Measure wire run distances",
      "Check panel capacity (spare spaces, available amperage)",
      "Identify code violations or safety issues",
      "Note access conditions (attic, crawl space, wall type)",
      "Discuss customer needs and priorities",
    ],
    duration: "30-90 minutes",
  },
  {
    step: 5, phase: "Estimating", name: "Material Takeoff",
    description: "List all materials required based on survey findings.",
    details: [
      "Determine wire type, gauge, and footage",
      "Count devices (outlets, switches, fixtures)",
      "Identify breaker types (standard, AFCI, GFCI, dual-function)",
      "List panel/sub-panel if applicable",
      "Include boxes, covers, connectors, consumables",
      "Apply NEC requirements (AFCI, GFCI, TR, surge protection)",
      "Add 10-15% waste factor",
    ],
    duration: "15-30 minutes",
  },
  {
    step: 6, phase: "Estimating", name: "Labor Estimation",
    description: "Estimate labor hours and crew composition.",
    details: [
      "Reference labor units database",
      "Apply site condition difficulty multipliers",
      "Account for travel, setup, cleanup",
      "Determine crew size",
      "Factor in inspection coordination time",
    ],
    duration: "10-20 minutes",
  },
  {
    step: 7, phase: "Estimating", name: "Calculate Total Price",
    description: "Combine costs, apply overhead, profit, and markup.",
    details: [
      "Sum material costs, apply markup (25-50%)",
      "Calculate labor (hours x burdened rate)",
      "Add permit fees and equipment rental",
      "Apply overhead percentage",
      "Apply profit margin",
      "Round to clean price point",
      "Sanity check against market rate",
    ],
    duration: "10-15 minutes",
  },
  {
    step: 8, phase: "Presentation", name: "Build & Present Options",
    description: "Create Good/Better/Best options and present to customer.",
    details: [
      "Structure 3 options with clear value differentiation",
      "Good: code minimum, solves immediate problem",
      "Better: exceeds code, adds convenience/safety (RECOMMENDED)",
      "Best: premium with future-proofing and smart features",
      "Present on-site if possible (highest close rate)",
      "Walk through each option explaining VALUE not just price",
      "Recommend 'Better' option (anchor the middle)",
    ],
    duration: "15-30 minutes",
  },
  {
    step: 9, phase: "Presentation", name: "Offer Financing",
    description: "Present financing for jobs over $1,000-2,000.",
    details: [
      "Present monthly payment instead of total",
      "Same-as-cash options (0% for 12-18 months)",
      "Low monthly payment options",
      "Customer applies on tablet for instant decision",
      "Financing increases average ticket 30-50%",
    ],
    duration: "5-10 minutes",
  },
  {
    step: 10, phase: "Closing", name: "Customer Approval & Signature",
    description: "Get formal approval and signed agreement.",
    details: [
      "Review selected option",
      "Confirm scope, timeline, price",
      "Collect digital signature",
      "Collect deposit (10-50% for large jobs)",
      "Set expectations for next steps",
    ],
    duration: "5-10 minutes",
  },
  {
    step: 11, phase: "Pre-Work", name: "Pull Permits",
    description: "Submit permit applications to local jurisdiction.",
    details: [
      "Determine permit requirements",
      "Submit application and pay fees",
      "Schedule inspection slots",
      "Turnaround: same-day to 2 weeks",
    ],
  },
  {
    step: 12, phase: "Pre-Work", name: "Order Materials & Schedule",
    description: "Order materials and schedule the installation.",
    details: [
      "Order from supplier (Graybar, Rexel, WESCO, local)",
      "Verify stock and delivery dates",
      "Schedule crew based on material/permit availability",
      "Confirm appointment with customer",
    ],
  },
  {
    step: 13, phase: "Execution", name: "Perform the Work",
    description: "Execute the installation per approved scope.",
    details: [
      "Protect customer property",
      "Review scope with customer before starting",
      "Run wire, install boxes, mount equipment",
      "Make connections, install devices/fixtures",
      "Test all circuits",
      "Document with photos",
      "Discuss change orders if issues arise",
    ],
  },
  {
    step: 14, phase: "Execution", name: "Handle Change Orders",
    description: "Price and approve additional work discovered during the job.",
    details: [
      "Identify additional work needed",
      "Explain with photos",
      "Present change order pricing",
      "Get written approval before proceeding",
    ],
  },
  {
    step: 15, phase: "Completion", name: "Inspection",
    description: "Schedule and pass electrical inspection.",
    details: [
      "Schedule with AHJ (authority having jurisdiction)",
      "Ensure work is accessible for inspection",
      "Be present for inspection",
      "Address corrections promptly",
      "Obtain signed inspection card",
    ],
  },
  {
    step: 16, phase: "Completion", name: "Final Walkthrough",
    description: "Review completed work with customer.",
    details: [
      "Walk through all completed work",
      "Demonstrate new equipment operation",
      "Show panel labeling",
      "Provide warranty information",
      "Get customer sign-off",
    ],
  },
  {
    step: 17, phase: "Payment", name: "Invoice & Collect Payment",
    description: "Generate final invoice and collect balance.",
    details: [
      "Generate invoice with change orders",
      "Apply deposit already collected",
      "Accept payment (check, card, ACH, financing)",
      "Provide receipt and documentation",
    ],
  },
  {
    step: 18, phase: "Follow-Up", name: "Follow-Up & Reviews",
    description: "Follow up and request reviews.",
    details: [
      "Send thank-you message (day of)",
      "Request Google/Yelp review (3-5 days later)",
      "Offer service agreement (30 days)",
      "Log job data for future reference",
    ],
  },
];
