/**
 * NEC 2023 code reference data for common residential/commercial electrical work.
 * This is a simplified reference — always consult the full NEC codebook and
 * local amendments for authoritative guidance.
 */

export type NecArticle = {
  article: string;
  title: string;
  summary: string;
  /** Key requirements for quoting/estimating */
  requirements: string[];
  /** Common applications */
  applications: string[];
  /** Cost impact notes */
  costImpact?: string;
};

export const NEC_ARTICLES: NecArticle[] = [
  // ----- Branch Circuits (Article 210) -----
  {
    article: "210.8",
    title: "GFCI Protection",
    summary: "Ground-fault circuit-interrupter protection requirements for personnel.",
    requirements: [
      "Bathrooms: all 125V 15A/20A outlets require GFCI",
      "Kitchens: all countertop outlets within 6ft of sink require GFCI",
      "Garages and accessory buildings: all 125V 15A/20A outlets",
      "Outdoors: all 125V 15A/20A and 250V outlets",
      "Crawl spaces and unfinished basements: all 125V 15A/20A outlets",
      "Laundry areas: all 125V 15A/20A outlets within 6ft of sink",
      "NEC 2023 expanded: indoor damp/wet locations, elevator pits, boathouses",
      "Kitchen dishwasher outlet (NEC 2023): GFCI required",
      "Sump pump: GFCI required (NEC 2023 removed exception for dedicated equipment)",
    ],
    applications: [
      "Bathroom outlet installs",
      "Kitchen remodels",
      "Outdoor outlet installs",
      "Garage wiring",
      "Pool/spa equipment",
    ],
    costImpact: "GFCI outlets cost $14-25 each vs $1.50-3 for standard. GFCI breakers cost $40-62 each.",
  },
  {
    article: "210.12",
    title: "AFCI Protection",
    summary: "Arc-fault circuit-interrupter protection requirements.",
    requirements: [
      "Required in: kitchens, family rooms, dining rooms, living rooms, parlors, libraries, dens, bedrooms, sunrooms, recreation rooms, closets, hallways, laundry areas, similar rooms/areas",
      "Applies to all 120V 15A and 20A branch circuits",
      "NEC 2023: expanded to include kitchens and laundry areas",
      "Can use AFCI breaker or AFCI outlet (first in circuit)",
      "Combination-type AFCI required (series + parallel arc detection)",
    ],
    applications: [
      "Any new circuit in habitable spaces",
      "Panel upgrades (new circuits must comply)",
      "Kitchen circuit additions",
      "Bedroom circuit work",
    ],
    costImpact: "AFCI breakers cost $35-58 each vs $6-7 for standard. Dual-function AFCI/GFCI breakers cost $45-75.",
  },
  {
    article: "210.52",
    title: "Dwelling Unit Receptacle Outlets",
    summary: "Minimum required receptacle outlet locations and spacing in dwelling units.",
    requirements: [
      "General: no point along wall line more than 6ft from an outlet (12ft max between outlets)",
      "Kitchen countertop: outlet every 4ft of countertop, GFCI protected",
      "Kitchen: at least two 20A small-appliance branch circuits",
      "Bathroom: at least one outlet within 3ft of each basin",
      "Garage: at least one outlet in each car bay",
      "Outdoors: at least two outlets, one front, one back (NEC 2023)",
      "Laundry: dedicated 20A circuit",
      "Hallways 10ft+: at least one outlet",
      "Foyers: outlet required if over 60 sq ft",
    ],
    applications: [
      "New construction rough-in",
      "Remodel permit inspections",
      "Adding outlets to meet code",
    ],
    costImpact: "Adding outlets: $150-300 each in existing walls (old-work), $75-150 in new construction.",
  },
  // ----- Service & Feeders -----
  {
    article: "220",
    title: "Branch-Circuit, Feeder, and Service Load Calculations",
    summary: "Methods for calculating electrical loads to size services, feeders, and branch circuits.",
    requirements: [
      "Standard method (220.40-220.60): itemize all loads, apply demand factors",
      "Optional method for dwelling (220.82): simplified calculation for existing dwellings",
      "General lighting: 3 VA per sq ft of floor area",
      "Small appliance circuits: 1,500 VA per circuit (min 2 required)",
      "Laundry circuit: 1,500 VA",
      "First 10kVA at 100%, remainder at 40% (standard method demand factor for general loads)",
      "A/C and heat: use larger of the two, not both (220.60)",
      "EV charger load: add at nameplate (or use NEC 625 for managed charging)",
    ],
    applications: [
      "Panel upgrade sizing",
      "Service upgrade sizing",
      "Adding large loads (EV, hot tub, etc.)",
    ],
  },
  {
    article: "230",
    title: "Services",
    summary: "Requirements for electrical service installations.",
    requirements: [
      "Service entrance conductors sized per 230.42 (based on load calc)",
      "Service disconnect required, max 6 throws (or single main breaker)",
      "Service disconnect accessible and nearest point of entrance",
      "Working space: 3ft clear in front of panel, 30in wide, 6.5ft headroom (110.26)",
      "Service grounding per Article 250",
    ],
    applications: [
      "Service upgrades (100A to 200A)",
      "New service installations",
      "Meter base replacement",
    ],
    costImpact: "Service upgrade 100A→200A typically $2,000-4,500 depending on utility requirements.",
  },
  // ----- Grounding & Bonding -----
  {
    article: "250",
    title: "Grounding and Bonding",
    summary: "Requirements for grounding and bonding of electrical systems.",
    requirements: [
      "Two grounding electrodes required (rod + water pipe, or two rods 6ft apart) per 250.52",
      "Grounding electrode conductor sized per Table 250.66",
      "Equipment grounding conductor required in all circuits",
      "Bonding of metal water pipes within 5ft of entrance",
      "Supplemental grounding electrode if single rod exceeds 25 ohms",
      "GEC: #8 copper for 100A service, #4 copper for 200A service",
    ],
    applications: [
      "All service work",
      "Panel installations",
      "Ground rod installations",
      "Bonding water/gas pipes",
    ],
  },
  // ----- Wiring Methods -----
  {
    article: "310.16",
    title: "Conductor Ampacity (Table 310.16)",
    summary: "Allowable ampacities of insulated conductors at 30C ambient in raceway/cable.",
    requirements: [
      "14 AWG copper: 15A (60C column)",
      "12 AWG copper: 20A (60C column)",
      "10 AWG copper: 30A",
      "8 AWG copper: 40A",
      "6 AWG copper: 55A",
      "4 AWG copper: 70A",
      "3 AWG copper: 85A",
      "2 AWG copper: 95A",
      "1 AWG copper: 110A",
      "1/0 AWG copper: 125A",
      "2/0 AWG copper: 145A",
      "3/0 AWG copper: 165A",
      "4/0 AWG copper: 195A",
      "Apply derating for >3 current-carrying conductors in raceway (310.15(C)(1))",
      "Apply temperature correction for ambient temps above 30C",
    ],
    applications: [
      "Wire sizing for any circuit",
      "Panel feeder sizing",
      "EV charger circuit sizing",
    ],
  },
  {
    article: "334",
    title: "NM-B Cable (Romex)",
    summary: "Installation requirements for nonmetallic-sheathed cable.",
    requirements: [
      "Permitted in one- and two-family dwellings, multifamily up to 3 floors",
      "Not permitted in commercial buildings (generally)",
      "Must be protected where exposed to physical damage",
      "Support every 4.5ft and within 12in of boxes",
      "Not permitted in conduit (typically use THHN instead)",
      "Temperature rating: 90C but ampacity limited to 60C column",
    ],
    applications: [
      "Residential wiring (most common)",
      "In-wall runs",
      "Attic and crawl space runs",
    ],
  },
  // ----- EV Charging -----
  {
    article: "625",
    title: "Electric Vehicle Charging System",
    summary: "Requirements for electric vehicle supply equipment (EVSE) installations.",
    requirements: [
      "EVSE circuit = 125% of max load for continuous loads (625.41)",
      "Example: 40A charger needs 50A circuit (40A x 1.25)",
      "Example: 48A charger needs 60A circuit (48A x 1.25)",
      "Listed EVSE equipment required",
      "GFCI protection per manufacturer requirements",
      "Disconnect within sight or lockable",
      "NEC 2023: load management systems allowed to reduce service capacity needs (625.42)",
      "Ventilation required for indoor installations (if not listed for indoor use)",
    ],
    applications: [
      "Level 2 EV charger installations",
      "NEMA 14-50 outlet installations for EVs",
      "Multi-unit dwelling EV infrastructure",
    ],
    costImpact: "EV charger install: $800-2,500+ depending on panel capacity and run distance.",
  },
  // ----- Surge Protection -----
  {
    article: "242.2",
    title: "Surge Protection (SPD)",
    summary: "NEC 2020/2023 requires surge protective devices on dwelling unit services.",
    requirements: [
      "Type 1 or Type 2 SPD required at service equipment for all dwelling units",
      "Added in NEC 2020, retained in 2023",
      "SPD must be listed (UL 1449)",
      "Must be installed at or within the service disconnect",
    ],
    applications: [
      "All new panel installations",
      "Service upgrades",
      "Panel replacements",
    ],
    costImpact: "Whole-house SPD: $60-100 material + $75-150 labor to install at panel.",
  },
  // ----- Smoke Detectors -----
  {
    article: "760",
    title: "Fire Alarm Systems (Smoke Detectors)",
    summary: "Installation requirements for fire alarm and smoke detection wiring.",
    requirements: [
      "Hardwired interconnected smoke detectors required in new construction",
      "Required locations: every bedroom, outside each sleeping area, every level",
      "CO detectors required where fuel-burning appliances or attached garages exist",
      "Interconnected so all alarm when one detects",
      "Battery backup required",
      "IRC R314 / local codes may have additional requirements",
    ],
    applications: [
      "New construction",
      "Remodels with permit",
      "Smoke detector replacements (upgrade to hardwired)",
    ],
  },
  // ----- Working Space -----
  {
    article: "110.26",
    title: "Working Space Around Electrical Equipment",
    summary: "Clear working space requirements around panels and electrical equipment.",
    requirements: [
      "Depth: 3ft minimum clear in front of panel (0-150V)",
      "Width: 30in minimum or width of equipment, whichever is greater",
      "Height: 6.5ft minimum",
      "Panel must not be in bathrooms (dwelling units, NEC 2023 clarification)",
      "Dedicated space above panel to ceiling or 6ft above, whichever is lower",
      "No storage in working space",
    ],
    applications: [
      "Panel location planning",
      "Inspection prep",
      "Code violation remediation",
    ],
  },
  // ----- Tamper-Resistant Receptacles -----
  {
    article: "406.12",
    title: "Tamper-Resistant Receptacles",
    summary: "Requirements for tamper-resistant receptacles in dwelling units.",
    requirements: [
      "All 15A and 20A 125V receptacles in dwelling units must be tamper-resistant",
      "Applies to replacements in accessible locations",
      "Some exceptions for dedicated appliance outlets not readily accessible",
    ],
    applications: [
      "All outlet installations in homes",
      "Outlet replacements during renovation",
    ],
    costImpact: "Minimal cost difference: TR outlets are $1.50-3 vs $1-2 for non-TR.",
  },
];

const articleIndex = new Map<string, NecArticle>();
for (const a of NEC_ARTICLES) {
  articleIndex.set(a.article, a);
}

export function lookupArticle(article: string): NecArticle | undefined {
  return articleIndex.get(article);
}

export function searchArticles(query: string): NecArticle[] {
  const q = query.toLowerCase();
  return NEC_ARTICLES.filter(
    (a) =>
      a.article.toLowerCase().includes(q) ||
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.requirements.some((r) => r.toLowerCase().includes(q)) ||
      a.applications.some((app) => app.toLowerCase().includes(q)),
  );
}
