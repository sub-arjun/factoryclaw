/**
 * Job templates for common electrical service work.
 * Each template includes typical materials, labor hours, and pricing tiers
 * for Good/Better/Best quoting.
 */

export type LaborDifficulty = "easy" | "moderate" | "complex" | "advanced";

export type MaterialLineItem = {
  materialId: string;
  quantity: number;
  /** Override description if different from catalog */
  note?: string;
};

export type JobTier = {
  tier: "good" | "better" | "best";
  label: string;
  description: string;
  materials: MaterialLineItem[];
  laborHours: number;
  /** Additional flat costs (e.g., specialty equipment rental) */
  additionalCosts?: number;
  additionalCostsNote?: string;
};

export type JobTemplate = {
  id: string;
  name: string;
  category: string;
  description: string;
  difficulty: LaborDifficulty;
  /** Whether a permit is typically required */
  permitRequired: boolean;
  /** Typical permit cost range */
  permitCostRange?: [number, number];
  /** NEC articles that commonly apply */
  necArticles: string[];
  /** Key site survey questions */
  surveySuestions: string[];
  /** Good/Better/Best tiers */
  tiers: JobTier[];
  /** Factors that increase price */
  priceFactors: string[];
  /** Typical warranty offered */
  warranty: string;
};

export const JOB_TEMPLATES: JobTemplate[] = [
  // =========================================================================
  // PANEL UPGRADES
  // =========================================================================
  {
    id: "panel-upgrade-100-200",
    name: "Panel Upgrade: 100A to 200A",
    category: "panel",
    description: "Upgrade main electrical panel from 100A to 200A service, including new panel, breakers, and utility coordination.",
    difficulty: "advanced",
    permitRequired: true,
    permitCostRange: [75, 250],
    necArticles: ["230", "250", "408.36", "110.26", "242.2"],
    surveySuestions: [
      "Current panel brand and number of circuits in use?",
      "Meter base location — will utility need to upgrade meter?",
      "Distance from meter to panel location?",
      "Is the grounding electrode system adequate (two rods or rod + water pipe)?",
      "Are there any sub-panels fed from this panel?",
      "What is driving the upgrade (EV charger, addition, capacity)?",
      "Is the existing service entrance cable accessible?",
      "Working space clearance at panel location (3ft x 30in x 6.5ft)?",
    ],
    tiers: [
      {
        tier: "good",
        label: "Standard Upgrade",
        description: "200A panel with 30 spaces, standard breakers, basic surge protection. Meets code minimum.",
        materials: [
          { materialId: "panel-200a-30", quantity: 1 },
          { materialId: "breaker-1p-15", quantity: 6 },
          { materialId: "breaker-1p-20", quantity: 6 },
          { materialId: "breaker-afci-15", quantity: 4 },
          { materialId: "breaker-afci-20", quantity: 4 },
          { materialId: "breaker-2p-30", quantity: 2 },
          { materialId: "breaker-2p-50", quantity: 1 },
          { materialId: "ser-2-2-2-4", quantity: 15, note: "SER cable from meter to panel" },
          { materialId: "grounding-rod-8ft", quantity: 2 },
          { materialId: "grounding-clamp", quantity: 2 },
          { materialId: "ground-wire-6", quantity: 20 },
          { materialId: "whole-house-spd", quantity: 1 },
        ],
        laborHours: 8,
      },
      {
        tier: "better",
        label: "Enhanced Upgrade",
        description: "200A panel with 40 spaces (room for future circuits), AFCI/GFCI breakers where required, whole-house surge protection, labeled circuits.",
        materials: [
          { materialId: "panel-200a-40", quantity: 1 },
          { materialId: "breaker-1p-15", quantity: 4 },
          { materialId: "breaker-1p-20", quantity: 4 },
          { materialId: "breaker-afci-15", quantity: 6 },
          { materialId: "breaker-afci-20", quantity: 6 },
          { materialId: "breaker-df-20", quantity: 2, note: "Dual-function for kitchen/bath" },
          { materialId: "breaker-2p-30", quantity: 2 },
          { materialId: "breaker-2p-50", quantity: 1 },
          { materialId: "breaker-2p-60-ev", quantity: 1, note: "Spare for future EV" },
          { materialId: "ser-2-2-2-4", quantity: 15 },
          { materialId: "grounding-rod-8ft", quantity: 2 },
          { materialId: "grounding-clamp", quantity: 2 },
          { materialId: "ground-wire-6", quantity: 20 },
          { materialId: "whole-house-spd", quantity: 1 },
        ],
        laborHours: 10,
      },
      {
        tier: "best",
        label: "Premium Upgrade",
        description: "200A commercial-grade 42-space panel, all AFCI/GFCI where required, premium surge protection, EV-ready circuit, smart panel monitoring, comprehensive labeling.",
        materials: [
          { materialId: "panel-200a-42", quantity: 1 },
          { materialId: "breaker-afci-15", quantity: 8 },
          { materialId: "breaker-afci-20", quantity: 6 },
          { materialId: "breaker-df-15", quantity: 4 },
          { materialId: "breaker-df-20", quantity: 4 },
          { materialId: "breaker-2p-30", quantity: 2 },
          { materialId: "breaker-2p-50", quantity: 2 },
          { materialId: "breaker-2p-60-ev", quantity: 1, note: "EV-ready 60A circuit installed" },
          { materialId: "ser-2-2-2-4", quantity: 15 },
          { materialId: "grounding-rod-8ft", quantity: 2 },
          { materialId: "grounding-clamp", quantity: 2 },
          { materialId: "ground-wire-6", quantity: 25 },
          { materialId: "whole-house-spd", quantity: 1 },
        ],
        laborHours: 12,
        additionalCosts: 200,
        additionalCostsNote: "Smart panel monitor / energy monitoring module",
      },
    ],
    priceFactors: [
      "Utility meter upgrade required (+$200-500 utility fee)",
      "Meter-to-panel distance over 10ft (additional wire/conduit)",
      "Existing wiring deficiencies requiring correction",
      "Asbestos or other hazmat in existing panel area",
      "Outdoor vs indoor panel relocation",
      "Additional sub-panel feeds",
    ],
    warranty: "1-year workmanship warranty on labor; manufacturer warranty on panel and breakers",
  },

  // =========================================================================
  // EV CHARGER INSTALLATION
  // =========================================================================
  {
    id: "ev-charger-level2",
    name: "Level 2 EV Charger Installation",
    category: "ev",
    description: "Install a Level 2 (240V) EV charging station, including dedicated circuit from panel.",
    difficulty: "moderate",
    permitRequired: true,
    permitCostRange: [50, 150],
    necArticles: ["625", "210.8", "310.16", "240.4"],
    surveySuestions: [
      "Charger amperage? (32A/40A/48A — determines wire and breaker size)",
      "Hardwired or NEMA 14-50 plug-in?",
      "Distance from panel to charger location?",
      "Indoor (garage) or outdoor installation?",
      "Does the panel have spare capacity and spaces for a 40A-60A 240V breaker?",
      "Will the charger be wall-mounted or pedestal?",
      "Is the run through conditioned space, attic, or underground?",
      "Is a panel upgrade needed to support the additional load?",
    ],
    tiers: [
      {
        tier: "good",
        label: "NEMA 14-50 Outlet (Plug-in Ready)",
        description: "Install NEMA 14-50 outlet on dedicated 50A circuit. Customer uses their own portable EVSE or plug-in charger. Most flexible option.",
        materials: [
          { materialId: "outlet-240v-50a", quantity: 1 },
          { materialId: "breaker-2p-50", quantity: 1 },
          { materialId: "nm-6-3", quantity: 30, note: "30ft average run (adjust per site)" },
          { materialId: "box-single-old", quantity: 1 },
          { materialId: "cover-wp-bubble", quantity: 1, note: "If outdoor location" },
        ],
        laborHours: 3,
      },
      {
        tier: "better",
        label: "Hardwired 40A Charger",
        description: "Supply and install 40A hardwired Level 2 EVSE on 50A dedicated circuit. 9.6kW charging (~25 miles/hour).",
        materials: [
          { materialId: "ev-charger-40a", quantity: 1 },
          { materialId: "breaker-2p-50", quantity: 1 },
          { materialId: "nm-6-3", quantity: 30 },
          { materialId: "lfmc-0.75", quantity: 3, note: "Flex whip to charger" },
        ],
        laborHours: 4,
      },
      {
        tier: "best",
        label: "Hardwired 48A Smart Charger",
        description: "Premium 48A WiFi-enabled hardwired EVSE on 60A circuit. 11.5kW charging (~30 miles/hour), app scheduling, energy monitoring.",
        materials: [
          { materialId: "ev-charger-48a", quantity: 1 },
          { materialId: "breaker-2p-60-ev", quantity: 1 },
          { materialId: "thhn-6", quantity: 120, note: "4 conductors x 30ft in conduit" },
          { materialId: "emt-0.75", quantity: 3, note: "30ft of conduit run" },
          { materialId: "lfmc-0.75", quantity: 3 },
        ],
        laborHours: 5,
      },
    ],
    priceFactors: [
      "Panel upgrade needed if no capacity (+$2,000-4,500)",
      "Long wire runs over 30ft (additional wire cost per ft)",
      "Trenching for underground runs (+$15-30/ft)",
      "Concrete/masonry penetrations (+$50-200)",
      "Outdoor installation requiring weatherproof enclosure",
      "Permit and inspection fees vary by jurisdiction",
    ],
    warranty: "1-year workmanship; charger manufacturer warranty (typically 3-5 years)",
  },

  // =========================================================================
  // RECESSED LIGHTING
  // =========================================================================
  {
    id: "recessed-lighting",
    name: "Recessed Lighting Installation",
    category: "lighting",
    description: "Install LED recessed lights (can lights / pot lights) in existing or new ceilings.",
    difficulty: "moderate",
    permitRequired: true,
    permitCostRange: [50, 100],
    necArticles: ["210.12", "410.116", "314.27"],
    surveySuestions: [
      "How many lights needed? (Rule of thumb: 1 per 25 sq ft for general, 1 per 16 sq ft for task)",
      "Ceiling type? (Drywall, plaster, cathedral/vaulted, T-bar)",
      "Attic access above? (Affects labor significantly)",
      "Insulation type and depth? (IC-rated cans required if insulation contact)",
      "Existing circuit capacity or new circuit needed?",
      "Dimmer switch desired?",
      "Light color temperature preference? (2700K warm, 3000K neutral, 4000K cool)",
      "Any existing lights being replaced or is this new?",
    ],
    tiers: [
      {
        tier: "good",
        label: "LED Wafer Lights (4 lights)",
        description: "4 ultra-thin LED wafer downlights on existing circuit with standard switch. Budget-friendly, modern look.",
        materials: [
          { materialId: "led-wafer-6in", quantity: 4 },
          { materialId: "nm-14-2", quantity: 40 },
          { materialId: "breaker-afci-15", quantity: 1 },
          { materialId: "switch-single", quantity: 1 },
          { materialId: "box-single-old", quantity: 1 },
        ],
        laborHours: 4,
      },
      {
        tier: "better",
        label: "LED Recessed Cans + Dimmer (6 lights)",
        description: "6 IC-rated recessed housings with LED trim modules, new dedicated circuit, LED dimmer switch.",
        materials: [
          { materialId: "can-6in-remodel", quantity: 6 },
          { materialId: "led-trim-6in", quantity: 6 },
          { materialId: "nm-14-2", quantity: 60 },
          { materialId: "breaker-afci-15", quantity: 1 },
          { materialId: "switch-dimmer", quantity: 1 },
          { materialId: "box-single-old", quantity: 1 },
        ],
        laborHours: 6,
      },
      {
        tier: "best",
        label: "Premium Layout (8 lights + smart dimmer)",
        description: "8 recessed lights on dedicated circuit with smart dimmer, 3-way switching, and professional lighting layout.",
        materials: [
          { materialId: "can-6in-remodel", quantity: 8 },
          { materialId: "led-trim-6in", quantity: 8 },
          { materialId: "nm-14-2", quantity: 80 },
          { materialId: "breaker-afci-15", quantity: 1 },
          { materialId: "switch-smart", quantity: 1 },
          { materialId: "switch-3way", quantity: 1 },
          { materialId: "box-single-old", quantity: 2 },
        ],
        laborHours: 8,
      },
    ],
    priceFactors: [
      "No attic access (fishing wires through finished ceiling is 2-3x labor)",
      "Plaster ceilings (harder to cut, more patching)",
      "Vaulted/cathedral ceilings (scaffolding, longer runs)",
      "Additional lights beyond template count",
      "New circuit required (if existing is at capacity)",
      "Multiple switch locations (3-way/4-way)",
    ],
    warranty: "1-year workmanship; LED module warranty typically 5-10 years",
  },

  // =========================================================================
  // CEILING FAN INSTALLATION
  // =========================================================================
  {
    id: "ceiling-fan",
    name: "Ceiling Fan Installation",
    category: "lighting",
    description: "Install ceiling fan, including fan-rated box and wiring.",
    difficulty: "easy",
    permitRequired: false,
    necArticles: ["314.27", "422.18"],
    surveySuestions: [
      "Is there an existing light fixture or outlet at the location?",
      "Does the existing box support a fan (fan-rated)?",
      "Ceiling height? (min 7ft to blades, 8-9ft ideal)",
      "Ceiling type? (flat, sloped/vaulted)",
      "Customer supplying the fan or us?",
      "Separate switches for fan and light desired?",
    ],
    tiers: [
      {
        tier: "good",
        label: "Replace Existing Fixture with Fan",
        description: "Replace existing light with ceiling fan. Install fan-rated box if needed. Use existing switch.",
        materials: [
          { materialId: "fan-box-brace", quantity: 1 },
          { materialId: "fan-ceiling-std", quantity: 1, note: "Customer-supplied fan" },
        ],
        laborHours: 1.5,
      },
      {
        tier: "better",
        label: "New Fan with Dedicated Switch",
        description: "Install fan with fan-rated box, run new wire for separate fan/light switches.",
        materials: [
          { materialId: "fan-box-brace", quantity: 1 },
          { materialId: "fan-ceiling-std", quantity: 1 },
          { materialId: "nm-14-3", quantity: 25, note: "3-conductor for separate fan/light control" },
          { materialId: "switch-single", quantity: 2 },
          { materialId: "box-double-old", quantity: 1 },
        ],
        laborHours: 3,
      },
      {
        tier: "best",
        label: "New Location Fan Installation",
        description: "Install fan at new location with no existing wiring. New circuit, fan-rated box, separate switches.",
        materials: [
          { materialId: "fan-box-brace", quantity: 1 },
          { materialId: "fan-ceiling-std", quantity: 1 },
          { materialId: "nm-14-3", quantity: 40 },
          { materialId: "breaker-afci-15", quantity: 1 },
          { materialId: "switch-single", quantity: 2 },
          { materialId: "box-double-old", quantity: 1 },
          { materialId: "box-single-old", quantity: 1 },
        ],
        laborHours: 5,
      },
    ],
    priceFactors: [
      "Vaulted/sloped ceiling (angled mount adapter needed)",
      "Very high ceiling over 12ft (scaffolding/lift)",
      "No attic access above",
      "Heavy fan over 50lbs (additional bracing)",
    ],
    warranty: "1-year workmanship; fan manufacturer warranty",
  },

  // =========================================================================
  // OUTLET ADDITION
  // =========================================================================
  {
    id: "outlet-addition",
    name: "Outlet Addition/Installation",
    category: "general",
    description: "Add new electrical outlets to existing rooms.",
    difficulty: "moderate",
    permitRequired: true,
    permitCostRange: [50, 100],
    necArticles: ["210.52", "210.12", "210.8", "406.12"],
    surveySuestions: [
      "How many outlets needed?",
      "Location (which room/wall)?",
      "Purpose (general use, dedicated appliance, outdoor)?",
      "Will they be on an existing circuit or need new?",
      "Wall type (drywall, plaster, brick)?",
      "GFCI required (kitchen, bath, garage, outdoor)?",
    ],
    tiers: [
      {
        tier: "good",
        label: "Single Outlet (Extend Existing Circuit)",
        description: "Add one outlet by extending from a nearby existing outlet. Includes box, device, plate, wire.",
        materials: [
          { materialId: "outlet-15a-tr", quantity: 1 },
          { materialId: "box-single-old", quantity: 1 },
          { materialId: "cover-1g", quantity: 1 },
          { materialId: "nm-14-2", quantity: 15 },
        ],
        laborHours: 1.5,
      },
      {
        tier: "better",
        label: "Two Outlets on New Circuit",
        description: "Add two outlets on a new 20A dedicated circuit with AFCI breaker. Ideal for home office or workshop.",
        materials: [
          { materialId: "outlet-20a-tr", quantity: 2 },
          { materialId: "box-single-old", quantity: 2 },
          { materialId: "cover-1g", quantity: 2 },
          { materialId: "nm-12-2", quantity: 40 },
          { materialId: "breaker-afci-20", quantity: 1 },
        ],
        laborHours: 3,
      },
      {
        tier: "best",
        label: "Four Outlets + USB on Dedicated Circuit",
        description: "Four outlets including USB combo outlets on a new 20A dedicated circuit. Full room coverage.",
        materials: [
          { materialId: "outlet-20a-tr", quantity: 2 },
          { materialId: "outlet-usb-tr", quantity: 2 },
          { materialId: "box-single-old", quantity: 4 },
          { materialId: "cover-1g", quantity: 4 },
          { materialId: "nm-12-2", quantity: 70 },
          { materialId: "breaker-afci-20", quantity: 1 },
        ],
        laborHours: 5,
      },
    ],
    priceFactors: [
      "Plaster walls (harder to cut, fish wires)",
      "Concrete/masonry walls",
      "Long wire runs to panel",
      "GFCI outlets add $12-20 per outlet",
      "Floor outlets (additional labor and materials)",
      "Outdoor outlets (weatherproof box, in-use cover, GFCI)",
    ],
    warranty: "1-year workmanship",
  },

  // =========================================================================
  // GENERATOR INSTALLATION
  // =========================================================================
  {
    id: "generator-hookup",
    name: "Generator Connection Installation",
    category: "generator",
    description: "Install transfer switch and inlet for portable or standby generator connection.",
    difficulty: "advanced",
    permitRequired: true,
    permitCostRange: [75, 200],
    necArticles: ["702.4", "700", "250"],
    surveySuestions: [
      "Portable generator or standby (permanent)?",
      "Generator wattage/amperage?",
      "How many circuits to back up?",
      "Is there a preferred location for the inlet box?",
      "What critical loads need backup (fridge, furnace, well pump, sump)?",
      "Natural gas or propane available (for standby)?",
      "Panel capacity and spare spaces?",
    ],
    tiers: [
      {
        tier: "good",
        label: "Manual Transfer Switch (Portable Gen)",
        description: "Install 30A manual transfer switch (10 circuits) and outdoor inlet box for portable generator hookup.",
        materials: [
          { materialId: "xfer-manual-30a", quantity: 1 },
          { materialId: "gen-inlet-30a", quantity: 1 },
          { materialId: "gen-cord-30a", quantity: 1 },
          { materialId: "nm-10-3", quantity: 20, note: "Inlet to transfer switch" },
        ],
        laborHours: 5,
      },
      {
        tier: "better",
        label: "Interlock Kit + Inlet",
        description: "Generator interlock kit on main panel + inlet box. More circuits available than transfer switch. Requires manual breaker switching.",
        materials: [
          { materialId: "gen-inlet-30a", quantity: 1 },
          { materialId: "gen-cord-30a", quantity: 1 },
          { materialId: "nm-10-3", quantity: 20 },
          { materialId: "breaker-2p-30", quantity: 1, note: "Generator backfeed breaker" },
        ],
        laborHours: 4,
        additionalCosts: 100,
        additionalCostsNote: "Panel-specific interlock kit",
      },
      {
        tier: "best",
        label: "Automatic Transfer Switch (Standby Ready)",
        description: "200A automatic transfer switch for whole-house standby generator. Generator starts automatically on power loss.",
        materials: [
          { materialId: "xfer-auto-200a", quantity: 1 },
          { materialId: "thhn-4-0", quantity: 40, note: "4/0 feeders to ATS" },
          { materialId: "emt-1.0", quantity: 4, note: "Conduit run" },
        ],
        laborHours: 10,
        additionalCosts: 500,
        additionalCostsNote: "Concrete pad, gas connection materials (generator sold separately)",
      },
    ],
    priceFactors: [
      "Standby generator unit cost ($3,000-15,000 depending on size)",
      "Gas line extension for standby units",
      "Concrete pad for standby generator",
      "Long conduit runs from panel to inlet/generator",
      "Utility coordination and permits",
    ],
    warranty: "1-year workmanship; generator and transfer switch manufacturer warranties",
  },

  // =========================================================================
  // SMOKE/CO DETECTOR INSTALLATION
  // =========================================================================
  {
    id: "smoke-co-detectors",
    name: "Smoke & CO Detector Installation",
    category: "safety",
    description: "Install hardwired interconnected smoke and CO detectors per code requirements.",
    difficulty: "moderate",
    permitRequired: true,
    permitCostRange: [50, 75],
    necArticles: ["760"],
    surveySuestions: [
      "How many bedrooms?",
      "How many levels/floors?",
      "Any fuel-burning appliances or attached garage (CO required)?",
      "Existing hardwired detectors or battery-only?",
      "Attic access available?",
    ],
    tiers: [
      {
        tier: "good",
        label: "Code-Minimum Smoke Detectors",
        description: "Hardwired interconnected smoke detectors: one per bedroom + one outside sleeping area + one per level.",
        materials: [
          { materialId: "smoke-hardwired", quantity: 5, note: "Typical 3BR home: 3 bedroom + 1 hallway + 1 lower level" },
          { materialId: "nm-14-2", quantity: 60 },
          { materialId: "breaker-afci-15", quantity: 1 },
        ],
        laborHours: 4,
      },
      {
        tier: "better",
        label: "Smoke/CO Combo Detectors",
        description: "Hardwired interconnected smoke/CO combo detectors at all required locations.",
        materials: [
          { materialId: "combo-smoke-co", quantity: 5 },
          { materialId: "nm-14-2", quantity: 60 },
          { materialId: "breaker-afci-15", quantity: 1 },
        ],
        laborHours: 4,
      },
      {
        tier: "best",
        label: "Premium Coverage (Extra Locations)",
        description: "Smoke/CO combo detectors at all required locations PLUS kitchen, garage, and utility room. Maximum protection.",
        materials: [
          { materialId: "combo-smoke-co", quantity: 8 },
          { materialId: "nm-14-2", quantity: 100 },
          { materialId: "breaker-afci-15", quantity: 1 },
        ],
        laborHours: 6,
      },
    ],
    priceFactors: [
      "No attic access (fishing wires significantly harder)",
      "Additional floors/levels",
      "Plaster ceilings",
      "Interconnecting with existing hardwired system",
    ],
    warranty: "1-year workmanship; detector manufacturer warranty (typically 7-10 years)",
  },

  // =========================================================================
  // WHOLE-HOUSE REWIRE
  // =========================================================================
  {
    id: "whole-house-rewire",
    name: "Whole-House Rewire",
    category: "panel",
    description: "Complete rewiring of a home, replacing old wiring (knob-and-tube, aluminum, or degraded NM) with modern NM-B copper.",
    difficulty: "advanced",
    permitRequired: true,
    permitCostRange: [150, 500],
    necArticles: ["210.8", "210.12", "210.52", "220", "230", "250", "334", "406.12", "242.2"],
    surveySuestions: [
      "Square footage of home?",
      "Number of stories?",
      "Current wiring type (knob-and-tube, aluminum, old NM)?",
      "Number of bedrooms and bathrooms?",
      "Kitchen size and appliances?",
      "Will walls be open (during renovation) or closed?",
      "Is asbestos present?",
      "Is a panel upgrade included?",
      "Any additions or modifications to layout?",
    ],
    tiers: [
      {
        tier: "good",
        label: "Essential Rewire (~1,200 sq ft)",
        description: "Code-compliant rewire for a small home. New 200A panel, all new circuits, AFCI/GFCI where required. Walls must be accessible.",
        materials: [
          { materialId: "panel-200a-30", quantity: 1 },
          { materialId: "nm-14-2", quantity: 500 },
          { materialId: "nm-12-2", quantity: 300 },
          { materialId: "nm-10-3", quantity: 30 },
          { materialId: "breaker-afci-15", quantity: 8 },
          { materialId: "breaker-afci-20", quantity: 6 },
          { materialId: "breaker-df-20", quantity: 4 },
          { materialId: "breaker-2p-30", quantity: 2 },
          { materialId: "outlet-15a-tr", quantity: 30 },
          { materialId: "outlet-20a-tr", quantity: 8 },
          { materialId: "outlet-gfci-20", quantity: 6 },
          { materialId: "switch-single", quantity: 15 },
          { materialId: "switch-3way", quantity: 4 },
          { materialId: "box-single-new", quantity: 60 },
          { materialId: "cover-1g", quantity: 60 },
          { materialId: "smoke-hardwired", quantity: 5 },
          { materialId: "whole-house-spd", quantity: 1 },
          { materialId: "grounding-rod-8ft", quantity: 2 },
          { materialId: "grounding-clamp", quantity: 2 },
          { materialId: "ground-wire-6", quantity: 25 },
        ],
        laborHours: 40,
      },
      {
        tier: "better",
        label: "Standard Rewire (~1,800 sq ft)",
        description: "Full rewire for mid-size home. 200A 40-space panel, dedicated circuits for major appliances, EV-ready.",
        materials: [
          { materialId: "panel-200a-40", quantity: 1 },
          { materialId: "nm-14-2", quantity: 750 },
          { materialId: "nm-12-2", quantity: 450 },
          { materialId: "nm-10-3", quantity: 50 },
          { materialId: "nm-6-3", quantity: 30, note: "Range circuit" },
          { materialId: "breaker-afci-15", quantity: 10 },
          { materialId: "breaker-afci-20", quantity: 8 },
          { materialId: "breaker-df-20", quantity: 6 },
          { materialId: "breaker-2p-30", quantity: 2 },
          { materialId: "breaker-2p-50", quantity: 2 },
          { materialId: "breaker-2p-60-ev", quantity: 1 },
          { materialId: "outlet-15a-tr", quantity: 45 },
          { materialId: "outlet-20a-tr", quantity: 12 },
          { materialId: "outlet-gfci-20", quantity: 8 },
          { materialId: "outlet-usb-tr", quantity: 4 },
          { materialId: "outlet-240v-50a", quantity: 1 },
          { materialId: "outlet-240v-30a", quantity: 1 },
          { materialId: "switch-single", quantity: 20 },
          { materialId: "switch-3way", quantity: 6 },
          { materialId: "switch-dimmer", quantity: 4 },
          { materialId: "box-single-new", quantity: 90 },
          { materialId: "cover-1g", quantity: 90 },
          { materialId: "combo-smoke-co", quantity: 7 },
          { materialId: "whole-house-spd", quantity: 1 },
          { materialId: "grounding-rod-8ft", quantity: 2 },
          { materialId: "grounding-clamp", quantity: 2 },
          { materialId: "ground-wire-6", quantity: 30 },
        ],
        laborHours: 60,
      },
      {
        tier: "best",
        label: "Premium Rewire (~2,500 sq ft)",
        description: "Comprehensive rewire for larger home. 42-space panel, smart switches, USB outlets throughout, lighting design, EV-ready, home office circuits.",
        materials: [
          { materialId: "panel-200a-42", quantity: 1 },
          { materialId: "nm-14-2", quantity: 1000 },
          { materialId: "nm-12-2", quantity: 600 },
          { materialId: "nm-10-3", quantity: 60 },
          { materialId: "nm-6-3", quantity: 40 },
          { materialId: "nm-8-3", quantity: 30 },
          { materialId: "breaker-afci-15", quantity: 12 },
          { materialId: "breaker-afci-20", quantity: 10 },
          { materialId: "breaker-df-15", quantity: 6 },
          { materialId: "breaker-df-20", quantity: 8 },
          { materialId: "breaker-2p-30", quantity: 3 },
          { materialId: "breaker-2p-40", quantity: 1 },
          { materialId: "breaker-2p-50", quantity: 2 },
          { materialId: "breaker-2p-60-ev", quantity: 1 },
          { materialId: "outlet-15a-tr", quantity: 55 },
          { materialId: "outlet-20a-tr", quantity: 16 },
          { materialId: "outlet-gfci-20", quantity: 10 },
          { materialId: "outlet-usb-tr", quantity: 8 },
          { materialId: "outlet-240v-50a", quantity: 2 },
          { materialId: "outlet-240v-30a", quantity: 1 },
          { materialId: "switch-single", quantity: 20 },
          { materialId: "switch-3way", quantity: 8 },
          { materialId: "switch-dimmer", quantity: 6 },
          { materialId: "switch-smart", quantity: 6 },
          { materialId: "box-single-new", quantity: 120 },
          { materialId: "box-double-old", quantity: 10 },
          { materialId: "cover-1g", quantity: 120 },
          { materialId: "combo-smoke-co", quantity: 10 },
          { materialId: "whole-house-spd", quantity: 1 },
          { materialId: "grounding-rod-8ft", quantity: 2 },
          { materialId: "grounding-clamp", quantity: 2 },
          { materialId: "ground-wire-6", quantity: 35 },
        ],
        laborHours: 80,
        additionalCosts: 500,
        additionalCostsNote: "Smart panel monitor + dedicated home office circuit setup",
      },
    ],
    priceFactors: [
      "Walls closed (fishing wires 2-3x labor vs open walls)",
      "Multi-story homes (additional labor for vertical runs)",
      "Plaster/lathe walls",
      "Asbestos abatement required",
      "Large kitchens requiring more dedicated circuits",
      "Hot tub, pool, or spa circuits",
      "Detached garage or outbuilding feeds",
    ],
    warranty: "2-year workmanship warranty; lifetime on copper wiring",
  },

  // =========================================================================
  // HOT TUB / SPA WIRING
  // =========================================================================
  {
    id: "hot-tub-wiring",
    name: "Hot Tub / Spa Wiring",
    category: "specialty",
    description: "Install dedicated 240V circuit for hot tub or spa, including GFCI disconnect.",
    difficulty: "moderate",
    permitRequired: true,
    permitCostRange: [50, 150],
    necArticles: ["680", "210.8", "250"],
    surveySuestions: [
      "Hot tub amperage requirement? (most are 40A or 50A)",
      "Distance from panel to hot tub location?",
      "Is a GFCI disconnect already present?",
      "Indoor or outdoor hot tub?",
      "Does the panel have capacity for a 40-60A breaker?",
      "Will the wire run be underground, overhead, or through structure?",
    ],
    tiers: [
      {
        tier: "good",
        label: "Standard Hot Tub Circuit (40A, 25ft run)",
        description: "40A 240V GFCI circuit with disconnect for standard hot tubs up to 40A.",
        materials: [
          { materialId: "breaker-2p-50", quantity: 1 },
          { materialId: "nm-8-3", quantity: 25 },
          { materialId: "pvc-1.0", quantity: 3, note: "Conduit for exposed/outdoor section" },
        ],
        laborHours: 4,
        additionalCosts: 120,
        additionalCostsNote: "60A GFCI disconnect box",
      },
      {
        tier: "better",
        label: "Standard Hot Tub (50A, 40ft run)",
        description: "50A 240V circuit for larger hot tubs, moderate wire run, GFCI disconnect.",
        materials: [
          { materialId: "breaker-2p-60-ev", quantity: 1 },
          { materialId: "nm-6-3", quantity: 40 },
          { materialId: "pvc-1.0", quantity: 4 },
        ],
        laborHours: 5,
        additionalCosts: 150,
        additionalCostsNote: "60A GFCI disconnect box + weatherproof enclosure",
      },
      {
        tier: "best",
        label: "Premium Spa Installation (50A, long run)",
        description: "50A circuit with underground conduit run, premium GFCI disconnect, bonding, and all-weather installation.",
        materials: [
          { materialId: "breaker-2p-60-ev", quantity: 1 },
          { materialId: "thhn-6", quantity: 240, note: "4 conductors x 60ft" },
          { materialId: "pvc-1.0", quantity: 6 },
          { materialId: "grounding-rod-8ft", quantity: 1, note: "Supplemental ground per 680" },
          { materialId: "grounding-clamp", quantity: 1 },
        ],
        laborHours: 8,
        additionalCosts: 250,
        additionalCostsNote: "60A GFCI disconnect + trenching + bonding grid",
      },
    ],
    priceFactors: [
      "Trenching for underground runs (+$15-30/ft)",
      "Panel upgrade if no capacity",
      "Long wire runs increase material cost significantly",
      "Additional bonding requirements per NEC 680",
      "Concrete cutting or drilling",
    ],
    warranty: "1-year workmanship",
  },
];

const templateIndex = new Map<string, JobTemplate>();
for (const t of JOB_TEMPLATES) {
  templateIndex.set(t.id, t);
}

export function lookupTemplate(id: string): JobTemplate | undefined {
  return templateIndex.get(id);
}

export function searchTemplates(query: string): JobTemplate[] {
  const q = query.toLowerCase();
  return JOB_TEMPLATES.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q),
  );
}

export function listTemplatesByCategory(category: string): JobTemplate[] {
  return JOB_TEMPLATES.filter((t) => t.category === category);
}
