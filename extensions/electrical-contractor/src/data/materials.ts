/**
 * Electrical materials catalog with typical contractor pricing.
 * Prices are mid-range US market estimates (2024-2025). Actual prices vary
 * by region, supplier, and market conditions. Contractors should update
 * these values to match their local supplier pricing.
 */

export type MaterialUnit = "each" | "ft" | "box" | "roll" | "pair" | "set" | "bag";

export type MaterialEntry = {
  id: string;
  name: string;
  category: string;
  unit: MaterialUnit;
  /** Contractor cost (before markup) */
  cost: number;
  /** Suggested retail/customer price */
  retail: number;
  description: string;
  /** NEC article references if applicable */
  necRefs?: string[];
};

// ---------------------------------------------------------------------------
// Wire & Cable
// ---------------------------------------------------------------------------

export const WIRE_CATALOG: MaterialEntry[] = [
  // NM-B (Romex) - Residential
  {
    id: "nm-14-2",
    name: '14/2 NM-B (Romex)',
    category: "wire",
    unit: "ft",
    cost: 0.35,
    retail: 0.55,
    description: "14 AWG, 2 conductor + ground, 15A circuits (lighting, general outlets)",
    necRefs: ["334.10", "210.3", "240.4(D)"],
  },
  {
    id: "nm-12-2",
    name: '12/2 NM-B (Romex)',
    category: "wire",
    unit: "ft",
    cost: 0.45,
    retail: 0.70,
    description: "12 AWG, 2 conductor + ground, 20A circuits (kitchen, bath, garage outlets)",
    necRefs: ["334.10", "210.11(C)(3)", "210.52(B)"],
  },
  {
    id: "nm-12-3",
    name: '12/3 NM-B (Romex)',
    category: "wire",
    unit: "ft",
    cost: 0.70,
    retail: 1.05,
    description: "12 AWG, 3 conductor + ground, shared neutral or 240V 20A circuits",
    necRefs: ["334.10"],
  },
  {
    id: "nm-10-2",
    name: '10/2 NM-B (Romex)',
    category: "wire",
    unit: "ft",
    cost: 0.85,
    retail: 1.30,
    description: "10 AWG, 2 conductor + ground, 30A circuits (dryers, water heaters)",
    necRefs: ["334.10", "240.4(D)"],
  },
  {
    id: "nm-10-3",
    name: '10/3 NM-B (Romex)',
    category: "wire",
    unit: "ft",
    cost: 1.20,
    retail: 1.80,
    description: "10 AWG, 3 conductor + ground, 30A 240V circuits (dryer, EV charger)",
    necRefs: ["334.10"],
  },
  {
    id: "nm-8-3",
    name: '8/3 NM-B (Romex)',
    category: "wire",
    unit: "ft",
    cost: 2.40,
    retail: 3.60,
    description: "8 AWG, 3 conductor + ground, 40A circuits (range, cooktop)",
    necRefs: ["334.10"],
  },
  {
    id: "nm-6-3",
    name: '6/3 NM-B (Romex)',
    category: "wire",
    unit: "ft",
    cost: 3.50,
    retail: 5.25,
    description: "6 AWG, 3 conductor + ground, 50A circuits (range, EV charger)",
    necRefs: ["334.10"],
  },
  // THHN/THWN (individual conductors in conduit)
  {
    id: "thhn-6",
    name: "6 AWG THHN",
    category: "wire",
    unit: "ft",
    cost: 1.00,
    retail: 1.50,
    description: "6 AWG THHN copper, 55A in conduit (sub-panel feeds, large appliances)",
    necRefs: ["310.16"],
  },
  {
    id: "thhn-4",
    name: "4 AWG THHN",
    category: "wire",
    unit: "ft",
    cost: 1.60,
    retail: 2.40,
    description: "4 AWG THHN copper, 70A in conduit",
    necRefs: ["310.16"],
  },
  {
    id: "thhn-2",
    name: "2 AWG THHN",
    category: "wire",
    unit: "ft",
    cost: 2.50,
    retail: 3.75,
    description: "2 AWG THHN copper, 95A in conduit",
    necRefs: ["310.16"],
  },
  {
    id: "thhn-1-0",
    name: "1/0 AWG THHN",
    category: "wire",
    unit: "ft",
    cost: 3.80,
    retail: 5.70,
    description: "1/0 AWG THHN copper, 125A in conduit (100A sub-panels after derating)",
    necRefs: ["310.16"],
  },
  {
    id: "thhn-2-0",
    name: "2/0 AWG THHN",
    category: "wire",
    unit: "ft",
    cost: 4.80,
    retail: 7.20,
    description: "2/0 AWG THHN copper, 145A in conduit",
    necRefs: ["310.16"],
  },
  {
    id: "thhn-4-0",
    name: "4/0 AWG THHN",
    category: "wire",
    unit: "ft",
    cost: 7.50,
    retail: 11.25,
    description: "4/0 AWG THHN copper, 195A in conduit (200A service entrances)",
    necRefs: ["310.16"],
  },
  // SER Cable (Service Entrance)
  {
    id: "ser-4-4-4-6",
    name: "4/4/4/6 SER Cable",
    category: "wire",
    unit: "ft",
    cost: 5.50,
    retail: 8.25,
    description: "Service entrance cable, 100A rated",
    necRefs: ["338.10"],
  },
  {
    id: "ser-2-2-2-4",
    name: "2/2/2/4 SER Cable",
    category: "wire",
    unit: "ft",
    cost: 7.80,
    retail: 11.70,
    description: "Service entrance cable, 125A rated",
    necRefs: ["338.10"],
  },
  // EV Charging specific
  {
    id: "ev-6-3-uf",
    name: "6/3 UF-B Cable",
    category: "wire",
    unit: "ft",
    cost: 4.20,
    retail: 6.30,
    description: "Underground feeder, 50A, for outdoor/buried EV charger runs",
    necRefs: ["340.10"],
  },
];

// ---------------------------------------------------------------------------
// Panels & Breakers
// ---------------------------------------------------------------------------

export const PANEL_CATALOG: MaterialEntry[] = [
  // Main Panels
  {
    id: "panel-100a-20",
    name: "100A Main Breaker Panel (20-space)",
    category: "panel",
    unit: "each",
    cost: 120,
    retail: 180,
    description: "100A main breaker load center, 20 spaces/40 circuits",
    necRefs: ["408.36"],
  },
  {
    id: "panel-200a-30",
    name: "200A Main Breaker Panel (30-space)",
    category: "panel",
    unit: "each",
    cost: 180,
    retail: 270,
    description: "200A main breaker load center, 30 spaces/60 circuits",
    necRefs: ["408.36"],
  },
  {
    id: "panel-200a-40",
    name: "200A Main Breaker Panel (40-space)",
    category: "panel",
    unit: "each",
    cost: 250,
    retail: 375,
    description: "200A main breaker load center, 40 spaces/80 circuits",
    necRefs: ["408.36"],
  },
  {
    id: "panel-200a-42",
    name: "200A Main Breaker Panel (42-space)",
    category: "panel",
    unit: "each",
    cost: 320,
    retail: 480,
    description: "200A main breaker load center, 42 spaces/84 circuits, commercial grade",
    necRefs: ["408.36"],
  },
  // Sub-panels
  {
    id: "subpanel-60a-12",
    name: "60A Sub-Panel (12-space)",
    category: "panel",
    unit: "each",
    cost: 70,
    retail: 105,
    description: "60A main lug sub-panel, 12 spaces/24 circuits",
    necRefs: ["408.36"],
  },
  {
    id: "subpanel-100a-20",
    name: "100A Sub-Panel (20-space)",
    category: "panel",
    unit: "each",
    cost: 100,
    retail: 150,
    description: "100A main lug sub-panel, 20 spaces/40 circuits",
    necRefs: ["408.36"],
  },
  // Breakers
  {
    id: "breaker-1p-15",
    name: "15A Single-Pole Breaker",
    category: "breaker",
    unit: "each",
    cost: 6,
    retail: 12,
    description: "15A 120V single-pole circuit breaker",
    necRefs: ["240.4(D)"],
  },
  {
    id: "breaker-1p-20",
    name: "20A Single-Pole Breaker",
    category: "breaker",
    unit: "each",
    cost: 7,
    retail: 14,
    description: "20A 120V single-pole circuit breaker",
    necRefs: ["240.4(D)"],
  },
  {
    id: "breaker-2p-30",
    name: "30A Double-Pole Breaker",
    category: "breaker",
    unit: "each",
    cost: 14,
    retail: 28,
    description: "30A 240V double-pole circuit breaker",
  },
  {
    id: "breaker-2p-40",
    name: "40A Double-Pole Breaker",
    category: "breaker",
    unit: "each",
    cost: 16,
    retail: 28,
    description: "40A 240V double-pole circuit breaker",
  },
  {
    id: "breaker-2p-50",
    name: "50A Double-Pole Breaker",
    category: "breaker",
    unit: "each",
    cost: 18,
    retail: 32,
    description: "50A 240V double-pole circuit breaker",
  },
  // AFCI Breakers (NEC 210.12 required)
  {
    id: "breaker-afci-15",
    name: "15A AFCI Breaker",
    category: "breaker",
    unit: "each",
    cost: 35,
    retail: 55,
    description: "15A combination AFCI breaker, required by NEC 210.12 for most habitable rooms",
    necRefs: ["210.12"],
  },
  {
    id: "breaker-afci-20",
    name: "20A AFCI Breaker",
    category: "breaker",
    unit: "each",
    cost: 38,
    retail: 58,
    description: "20A combination AFCI breaker",
    necRefs: ["210.12"],
  },
  // GFCI Breakers
  {
    id: "breaker-gfci-20",
    name: "20A GFCI Breaker",
    category: "breaker",
    unit: "each",
    cost: 40,
    retail: 62,
    description: "20A GFCI circuit breaker for wet locations",
    necRefs: ["210.8"],
  },
  // Dual-Function AFCI/GFCI
  {
    id: "breaker-df-15",
    name: "15A Dual-Function (AFCI/GFCI) Breaker",
    category: "breaker",
    unit: "each",
    cost: 45,
    retail: 70,
    description: "15A combination AFCI+GFCI breaker",
    necRefs: ["210.8", "210.12"],
  },
  {
    id: "breaker-df-20",
    name: "20A Dual-Function (AFCI/GFCI) Breaker",
    category: "breaker",
    unit: "each",
    cost: 48,
    retail: 75,
    description: "20A combination AFCI+GFCI breaker",
    necRefs: ["210.8", "210.12"],
  },
  // EV / Large circuit breakers
  {
    id: "breaker-2p-60-ev",
    name: "60A Double-Pole Breaker (EV/Sub-panel)",
    category: "breaker",
    unit: "each",
    cost: 22,
    retail: 38,
    description: "60A 240V breaker for EV chargers or sub-panel feeds",
  },
];

// ---------------------------------------------------------------------------
// Devices & Fixtures
// ---------------------------------------------------------------------------

export const DEVICE_CATALOG: MaterialEntry[] = [
  // Receptacles
  {
    id: "outlet-15a-tr",
    name: "15A Tamper-Resistant Outlet",
    category: "device",
    unit: "each",
    cost: 1.50,
    retail: 3.00,
    description: "Standard 15A 125V tamper-resistant duplex receptacle",
    necRefs: ["406.12"],
  },
  {
    id: "outlet-20a-tr",
    name: "20A Tamper-Resistant Outlet",
    category: "device",
    unit: "each",
    cost: 3.00,
    retail: 6.00,
    description: "20A 125V tamper-resistant duplex receptacle",
    necRefs: ["406.12"],
  },
  {
    id: "outlet-gfci-15",
    name: "15A GFCI Outlet",
    category: "device",
    unit: "each",
    cost: 14,
    retail: 22,
    description: "15A GFCI receptacle for kitchens, baths, garages, outdoors",
    necRefs: ["210.8"],
  },
  {
    id: "outlet-gfci-20",
    name: "20A GFCI Outlet",
    category: "device",
    unit: "each",
    cost: 16,
    retail: 25,
    description: "20A GFCI receptacle",
    necRefs: ["210.8"],
  },
  {
    id: "outlet-wr-gfci",
    name: "20A Weather-Resistant GFCI Outlet",
    category: "device",
    unit: "each",
    cost: 18,
    retail: 28,
    description: "20A weather-resistant GFCI for outdoor/damp locations",
    necRefs: ["210.8", "406.9"],
  },
  {
    id: "outlet-usb-tr",
    name: "15A USB-A/C Combo Outlet",
    category: "device",
    unit: "each",
    cost: 18,
    retail: 30,
    description: "15A outlet with USB-A and USB-C charging ports",
  },
  {
    id: "outlet-240v-50a",
    name: "50A 240V Range/EV Outlet (NEMA 14-50)",
    category: "device",
    unit: "each",
    cost: 15,
    retail: 25,
    description: "NEMA 14-50R receptacle for ranges, EV chargers, welders",
  },
  {
    id: "outlet-240v-30a",
    name: "30A 240V Dryer Outlet (NEMA 14-30)",
    category: "device",
    unit: "each",
    cost: 12,
    retail: 20,
    description: "NEMA 14-30R receptacle for dryers",
  },
  // Switches
  {
    id: "switch-single",
    name: "Single-Pole Switch",
    category: "device",
    unit: "each",
    cost: 1.50,
    retail: 3.00,
    description: "Standard single-pole toggle switch",
  },
  {
    id: "switch-3way",
    name: "3-Way Switch",
    category: "device",
    unit: "each",
    cost: 3.00,
    retail: 6.00,
    description: "3-way toggle switch for multi-location control",
  },
  {
    id: "switch-dimmer",
    name: "Dimmer Switch (LED Compatible)",
    category: "device",
    unit: "each",
    cost: 18,
    retail: 30,
    description: "LED-compatible dimmer switch, single-pole",
  },
  {
    id: "switch-smart",
    name: "Smart Switch (WiFi)",
    category: "device",
    unit: "each",
    cost: 25,
    retail: 45,
    description: "WiFi smart switch with app control, requires neutral wire",
  },
  // Boxes
  {
    id: "box-single-old",
    name: "Single-Gang Old-Work Box",
    category: "box",
    unit: "each",
    cost: 1.50,
    retail: 3.00,
    description: "Single-gang retrofit/remodel electrical box",
    necRefs: ["314.16"],
  },
  {
    id: "box-double-old",
    name: "Double-Gang Old-Work Box",
    category: "box",
    unit: "each",
    cost: 3.00,
    retail: 5.00,
    description: "Double-gang retrofit electrical box",
    necRefs: ["314.16"],
  },
  {
    id: "box-single-new",
    name: "Single-Gang New-Work Box",
    category: "box",
    unit: "each",
    cost: 0.50,
    retail: 1.00,
    description: "Single-gang nail-on box for new construction",
    necRefs: ["314.16"],
  },
  {
    id: "box-4in-sq",
    name: '4" Square Junction Box',
    category: "box",
    unit: "each",
    cost: 2.00,
    retail: 4.00,
    description: "4-inch square metal junction box with cover",
    necRefs: ["314.16", "314.28"],
  },
  // Covers & Plates
  {
    id: "cover-1g",
    name: "Single-Gang Wall Plate",
    category: "cover",
    unit: "each",
    cost: 0.50,
    retail: 1.50,
    description: "Standard single-gang wall plate, white",
  },
  {
    id: "cover-wp-bubble",
    name: "Weatherproof In-Use Cover",
    category: "cover",
    unit: "each",
    cost: 8,
    retail: 14,
    description: "Weatherproof bubble cover for outdoor receptacles, in-use rated",
    necRefs: ["406.9"],
  },
];

// ---------------------------------------------------------------------------
// Lighting
// ---------------------------------------------------------------------------

export const LIGHTING_CATALOG: MaterialEntry[] = [
  {
    id: "can-6in-ic",
    name: '6" IC-Rated Recessed Can',
    category: "lighting",
    unit: "each",
    cost: 12,
    retail: 22,
    description: "6-inch IC-rated new-construction recessed housing",
    necRefs: ["410.116"],
  },
  {
    id: "can-6in-remodel",
    name: '6" Remodel Recessed Can',
    category: "lighting",
    unit: "each",
    cost: 18,
    retail: 30,
    description: "6-inch remodel/retrofit recessed housing with clips",
  },
  {
    id: "led-trim-6in",
    name: '6" LED Recessed Trim/Module',
    category: "lighting",
    unit: "each",
    cost: 10,
    retail: 18,
    description: "Integrated LED trim for 6-inch recessed cans, dimmable",
  },
  {
    id: "led-wafer-6in",
    name: '6" LED Wafer Light (Ultra-Thin)',
    category: "lighting",
    unit: "each",
    cost: 14,
    retail: 24,
    description: "Ultra-thin LED wafer downlight, no housing needed, junction box mount",
  },
  {
    id: "fan-ceiling-std",
    name: "Ceiling Fan (Standard, customer-supplied fixture)",
    category: "lighting",
    unit: "each",
    cost: 0,
    retail: 0,
    description: "Customer-supplied ceiling fan, labor only for installation",
  },
  {
    id: "fan-box-brace",
    name: "Fan-Rated Box & Brace Kit",
    category: "lighting",
    unit: "each",
    cost: 18,
    retail: 30,
    description: "Fan-rated retrofit box with adjustable brace bar, rated 70lbs",
    necRefs: ["314.27"],
  },
  {
    id: "under-cab-led",
    name: "Under-Cabinet LED Strip (per linear ft)",
    category: "lighting",
    unit: "ft",
    cost: 4,
    retail: 8,
    description: "Hardwired LED under-cabinet light strip",
  },
  {
    id: "landscape-led",
    name: "LED Landscape Light Fixture",
    category: "lighting",
    unit: "each",
    cost: 25,
    retail: 45,
    description: "Low-voltage LED landscape path/spot light",
  },
  {
    id: "landscape-transformer",
    name: "Low-Voltage Landscape Transformer",
    category: "lighting",
    unit: "each",
    cost: 80,
    retail: 140,
    description: "300W low-voltage transformer for landscape lighting",
  },
];

// ---------------------------------------------------------------------------
// Safety Devices
// ---------------------------------------------------------------------------

export const SAFETY_CATALOG: MaterialEntry[] = [
  {
    id: "smoke-hardwired",
    name: "Hardwired Smoke Detector",
    category: "safety",
    unit: "each",
    cost: 18,
    retail: 30,
    description: "Hardwired photoelectric smoke detector with battery backup",
    necRefs: ["760.41"],
  },
  {
    id: "combo-smoke-co",
    name: "Hardwired Smoke/CO Combo Detector",
    category: "safety",
    unit: "each",
    cost: 30,
    retail: 48,
    description: "Combination smoke and carbon monoxide detector, hardwired",
  },
  {
    id: "whole-house-spd",
    name: "Whole-House Surge Protector (Type 2 SPD)",
    category: "safety",
    unit: "each",
    cost: 60,
    retail: 100,
    description: "Type 2 surge protective device, mounts at panel",
    necRefs: ["242.2"],
  },
];

// ---------------------------------------------------------------------------
// Conduit & Fittings
// ---------------------------------------------------------------------------

export const CONDUIT_CATALOG: MaterialEntry[] = [
  {
    id: "emt-0.75",
    name: '3/4" EMT Conduit (10ft stick)',
    category: "conduit",
    unit: "each",
    cost: 4.50,
    retail: 8.00,
    description: "3/4-inch electrical metallic tubing, 10ft",
    necRefs: ["358.20"],
  },
  {
    id: "emt-1.0",
    name: '1" EMT Conduit (10ft stick)',
    category: "conduit",
    unit: "each",
    cost: 7.00,
    retail: 12.00,
    description: "1-inch EMT, 10ft",
    necRefs: ["358.20"],
  },
  {
    id: "pvc-0.75",
    name: '3/4" PVC Conduit (10ft stick)',
    category: "conduit",
    unit: "each",
    cost: 3.00,
    retail: 5.50,
    description: "3/4-inch schedule 40 PVC conduit, 10ft",
    necRefs: ["352.20"],
  },
  {
    id: "pvc-1.0",
    name: '1" PVC Conduit (10ft stick)',
    category: "conduit",
    unit: "each",
    cost: 4.50,
    retail: 7.50,
    description: "1-inch schedule 40 PVC conduit, 10ft",
    necRefs: ["352.20"],
  },
  {
    id: "lfmc-0.75",
    name: '3/4" Liquid-Tight Flex Conduit (per ft)',
    category: "conduit",
    unit: "ft",
    cost: 1.20,
    retail: 2.00,
    description: "3/4-inch liquid-tight flexible metallic conduit",
    necRefs: ["350.20"],
  },
];

// ---------------------------------------------------------------------------
// EV Charging Equipment
// ---------------------------------------------------------------------------

export const EV_CATALOG: MaterialEntry[] = [
  {
    id: "ev-nema-14-50-outlet",
    name: "NEMA 14-50 Outlet Install Kit",
    category: "ev",
    unit: "set",
    cost: 30,
    retail: 50,
    description: "NEMA 14-50R outlet + box + cover for Level 2 EV charging",
  },
  {
    id: "ev-charger-40a",
    name: "Level 2 EV Charger (40A, hardwired)",
    category: "ev",
    unit: "each",
    cost: 350,
    retail: 550,
    description: "40A Level 2 EVSE, hardwired installation, ~9.6kW",
  },
  {
    id: "ev-charger-48a",
    name: "Level 2 EV Charger (48A, hardwired)",
    category: "ev",
    unit: "each",
    cost: 500,
    retail: 750,
    description: "48A Level 2 EVSE, hardwired, ~11.5kW, WiFi-enabled",
  },
];

// ---------------------------------------------------------------------------
// Generator Equipment
// ---------------------------------------------------------------------------

export const GENERATOR_CATALOG: MaterialEntry[] = [
  {
    id: "xfer-manual-30a",
    name: "Manual Transfer Switch (30A, 10-circuit)",
    category: "generator",
    unit: "each",
    cost: 200,
    retail: 320,
    description: "30A manual transfer switch, 10 circuits",
    necRefs: ["702.4"],
  },
  {
    id: "xfer-auto-200a",
    name: "Automatic Transfer Switch (200A)",
    category: "generator",
    unit: "each",
    cost: 600,
    retail: 950,
    description: "200A automatic transfer switch for standby generators",
    necRefs: ["702.4"],
  },
  {
    id: "gen-inlet-30a",
    name: "30A Generator Inlet Box",
    category: "generator",
    unit: "each",
    cost: 40,
    retail: 65,
    description: "NEMA L14-30 flanged inlet for portable generator connection",
  },
  {
    id: "gen-cord-30a",
    name: "30A Generator Power Cord (25ft)",
    category: "generator",
    unit: "each",
    cost: 55,
    retail: 90,
    description: "25ft generator cord, L14-30P to L14-30R",
  },
];

// ---------------------------------------------------------------------------
// Miscellaneous
// ---------------------------------------------------------------------------

export const MISC_CATALOG: MaterialEntry[] = [
  {
    id: "wire-nuts-asst",
    name: "Wire Nut Assortment (box)",
    category: "misc",
    unit: "box",
    cost: 8,
    retail: 15,
    description: "Assorted wire connectors (yellow, red, tan)",
  },
  {
    id: "wago-221-asst",
    name: "Wago 221 Lever Nuts (50-pack)",
    category: "misc",
    unit: "box",
    cost: 25,
    retail: 40,
    description: "Wago 221 compact splice connectors, assorted 2/3/5 port",
  },
  {
    id: "staples-nm",
    name: "NM Cable Staples (box of 100)",
    category: "misc",
    unit: "box",
    cost: 6,
    retail: 10,
    description: "Plastic NM cable staples for securing Romex",
  },
  {
    id: "tape-electrical",
    name: "Electrical Tape (roll)",
    category: "misc",
    unit: "roll",
    cost: 2,
    retail: 4,
    description: "3/4-inch vinyl electrical tape, 66ft",
  },
  {
    id: "grounding-rod-8ft",
    name: '8ft Copper Grounding Rod',
    category: "grounding",
    unit: "each",
    cost: 18,
    retail: 30,
    description: "5/8-inch x 8ft copper-clad ground rod",
    necRefs: ["250.52(A)(5)"],
  },
  {
    id: "grounding-clamp",
    name: "Ground Rod Clamp",
    category: "grounding",
    unit: "each",
    cost: 4,
    retail: 8,
    description: "Acorn-style ground rod clamp",
    necRefs: ["250.70"],
  },
  {
    id: "ground-wire-6",
    name: "6 AWG Bare Copper Ground Wire",
    category: "wire",
    unit: "ft",
    cost: 0.60,
    retail: 1.00,
    description: "Bare copper ground wire for grounding electrode conductors",
    necRefs: ["250.66"],
  },
];

// ---------------------------------------------------------------------------
// Full catalog lookup
// ---------------------------------------------------------------------------

export const ALL_MATERIALS: MaterialEntry[] = [
  ...WIRE_CATALOG,
  ...PANEL_CATALOG,
  ...DEVICE_CATALOG,
  ...LIGHTING_CATALOG,
  ...SAFETY_CATALOG,
  ...CONDUIT_CATALOG,
  ...EV_CATALOG,
  ...GENERATOR_CATALOG,
  ...MISC_CATALOG,
];

const materialIndex = new Map<string, MaterialEntry>();
for (const m of ALL_MATERIALS) {
  materialIndex.set(m.id, m);
}

export function lookupMaterial(id: string): MaterialEntry | undefined {
  return materialIndex.get(id);
}

export function searchMaterials(query: string): MaterialEntry[] {
  const q = query.toLowerCase();
  return ALL_MATERIALS.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q),
  );
}
