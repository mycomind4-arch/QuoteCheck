/**
 * Trade knowledge base: what a complete quote for each trade should address, and
 * the questions a homeowner should ask. A "scope gap" is raised only when the
 * document says NOTHING about the topic, so it is a prompt to confirm, never an
 * accusation. Patterns are matched against the whole document text.
 */
import type { TradeKey } from "./types";

export interface ScopeExpectation {
  key: string;
  label: string;
  /** If ANY of these match the document, the topic is considered addressed. */
  addressed: RegExp;
  why: string;
  ask: string;
  severity: "high" | "medium" | "low";
}

export const TRADE_LABELS: Record<TradeKey, string> = {
  roofing: "Roofing",
  hvac: "HVAC",
  plumbing: "Plumbing",
  electrical: "Electrical",
  painting: "Painting",
  flooring: "Flooring",
  remodel: "Remodel / General",
  windows: "Windows & Doors",
  landscaping: "Landscaping & Hardscape",
  automotive: "Automotive Repair & Collision",
  commercial_services: "Commercial & Property Services",
  professional_services: "Professional & Technical Services",
  equipment: "Equipment & Installation",
  general: "General / Unclassified",
};

export const TRADE_DETECT: { key: TradeKey; re: RegExp; weight: number }[] = [
  {
    key: "roofing",
    re: /\b(roof(ing)?|shingle|underlayment|ridge\s+vent|flashing|tear-?off|soffit|fascia|gutter|squares?)\b/gi,
    weight: 1,
  },
  {
    key: "hvac",
    re: /\b(hvac|furnace|air\s*condition|a\/c|heat\s*pump|condenser|evaporator|ductwork?|thermostat|btu|seer|tonnage|refrigerant)\b/gi,
    weight: 1,
  },
  {
    key: "plumbing",
    re: /\b(plumb(ing|er)|water\s+heater|pipe|repipe|drain|sewer|faucet|toilet|fixture|shut-?off|pex|copper)\b/gi,
    weight: 1,
  },
  {
    key: "electrical",
    re: /\b(electric(al)?|panel|breaker|circuit|outlet|wiring|conduit|amp|gfci|subpanel|ev\s*charger)\b/gi,
    weight: 1,
  },
  {
    key: "painting",
    re: /\b(paint(ing)?|primer|prime|coats?|caulk|drywall\s+repair|sherwin|benjamin\s+moore|trim|sanding)\b/gi,
    weight: 1,
  },
  {
    key: "flooring",
    re: /\b(floor(ing)?|hardwood|laminate|vinyl\s+plank|lvp|tile|subfloor|underlayment|baseboard|carpet|grout)\b/gi,
    weight: 1,
  },
  {
    key: "windows",
    re: /\b(windows?|doors?|sliding\s+glass|low-?e|double-?pane|casement|sash|egress)\b/gi,
    weight: 0.8,
  },
  {
    key: "landscaping",
    re: /\b(landscap(e|ing)|paver|retaining\s+wall|sod|irrigation|mulch|hardscape|patio|sprinkler|turf)\b/gi,
    weight: 1,
  },
  {
    key: "remodel",
    re: /\b(remodel|renovat(e|ion)|cabinet|countertop|backsplash|addition|framing|demolition|bathroom|kitchen)\b/gi,
    weight: 0.9,
  },
  {
    key: "automotive",
    re: /\b(auto(motive)?|vehicle|collision|body\s+shop|transmission|brake(s)?|engine|diagnostic|alignment|paint\s+and\s+body|repair\s+order|vin)\b/gi,
    weight: 1,
  },
  {
    key: "commercial_services",
    re: /\b(commercial\s+(cleaning|maintenance|janitorial|landscaping)|janitorial|custodial|pest\s+control|property\s+maintenance|facility\s+services|groundskeeping|service\s+contract|monthly\s+service)\b/gi,
    weight: 1,
  },
  {
    key: "professional_services",
    re: /\b(consult(ing|ant)|professional\s+services|statement\s+of\s+work|implementation|managed\s+services|software\s+development|it\s+services|support\s+retainer|discovery\s+phase|deliverables)\b/gi,
    weight: 1,
  },
  {
    key: "equipment",
    re: /\b(equipment\s+(rental|installation|purchase)|machinery|generator|compressor|lift\s+equipment|commissioning|calibration|serial\s+number|warranty\s+coverage)\b/gi,
    weight: 1,
  },
];

const COMMON: ScopeExpectation[] = [
  {
    key: "permits",
    label: "Permits & inspections",
    addressed: /\b(permits?|inspection|code\s+compliance)\b/i,
    why: "Unpermitted work can fail inspection, void insurance coverage, and block a future home sale.",
    ask: "Who pulls the permits and pays for them, and who schedules the inspections?",
    severity: "high",
  },
  {
    key: "warranty",
    label: "Workmanship warranty",
    addressed: /\b(warrant(y|ies)|guarantee[ds]?)\b/i,
    why: "Without a stated warranty, defects discovered later may be entirely your cost to fix.",
    ask: "What is the workmanship warranty (length, what it covers, who honors it) in writing?",
    severity: "high",
  },
  {
    key: "insurance",
    label: "Contractor insurance & license",
    addressed:
      /\b(licen[cs]ed|licen[cs]e\s*(no|#|number)?|insured|insurance|bonded|workers'?\s+comp|liability)\b/i,
    why: "If an uninsured worker is hurt on your property, you can be held liable.",
    ask: "Can you provide your license number and current certificates of liability and workers' compensation insurance?",
    severity: "high",
  },
  {
    key: "cleanup",
    label: "Cleanup & debris removal",
    addressed:
      /\b(clean-?up|debris|haul(ing)?|dispos(al|e)|dumpster|dump\s+fee|remov(al|e)\s+of)\b/i,
    why: "Hauling and disposal can add hundreds or thousands of dollars if not included.",
    ask: "Is cleanup and debris hauling included in this price?",
    severity: "medium",
  },
  {
    key: "start_end",
    label: "Start date & completion timeline",
    addressed:
      /\b(start(ing)?\s+date|begin|commence|completion\s+date|complete(d)?\s+(by|within)|estimated\s+(duration|timeline)|schedule[d]?\s+(for|to)|\d+\s*(business\s+)?(days?|weeks?)\b)/i,
    why: "No timeline means no leverage if the job drags on or the crew disappears for weeks.",
    ask: "What are the start and substantial-completion dates, and what happens if the job runs late?",
    severity: "medium",
  },
  {
    key: "change_orders",
    label: "Change-order process",
    addressed:
      /\b(change[\s-]*orders?|additional\s+work\s+(must|requires?|will)|written\s+approval)\b/i,
    why: "Without a written change-order process, 'extras' are how a quote quietly grows 20% or more.",
    ask: "How are changes priced and approved? Will every change be in writing before work proceeds?",
    severity: "medium",
  },
  {
    key: "payment_terms",
    label: "Payment terms",
    addressed:
      /\b(payment\s+(terms|schedule)|deposit|due\s+(at|upon|on)|net\s*\d+|milestone|balance\s+due)\b/i,
    why: "Vague payment terms make it easy to overpay before the work is done.",
    ask: "What is the payment schedule, and is the final payment tied to completion and a walkthrough?",
    severity: "medium",
  },
  {
    key: "validity",
    label: "Quote validity period",
    addressed:
      /\b(valid\s+(for|until|through)|expires?|good\s+for\s+\d+|quote\s+(is\s+)?valid|price\s+(is\s+)?(good|guaranteed|valid))\b/i,
    why: "Material prices move. Knowing how long this price holds helps you compare fairly.",
    ask: "How long is this price guaranteed?",
    severity: "low",
  },
];

export const TRADE_SCOPE: Record<TradeKey, ScopeExpectation[]> = {
  roofing: [
    {
      key: "decking",
      label: "Rotted decking replacement",
      addressed: /\b(deck(ing)?|plywood|osb|sheathing)\b/i,
      why: "Rotted roof decking is routinely discovered after tear-off and billed as an expensive extra, often per sheet.",
      ask: "What is the per-sheet price to replace damaged decking, and is any included?",
      severity: "high",
    },
    {
      key: "ice_water",
      label: "Ice & water shield",
      addressed: /\b(ice\s*(&|and)\s*water|ice\s+shield|self-?adhering|peel\s*(&|and)\s*stick)\b/i,
      why: "Code requires it in many climates at eaves and valleys. If it is not listed, it may not be installed.",
      ask: "Is ice & water shield included, and where is it installed?",
      severity: "medium",
    },
    {
      key: "flashing",
      label: "Flashing replacement",
      addressed: /\b(flashing|step\s+flash|counter-?flash|valley)\b/i,
      why: "Reused or missing flashing is the number one cause of new-roof leaks.",
      ask: "Will all flashing (chimney, walls, valleys, penetrations) be replaced?",
      severity: "high",
    },
    {
      key: "vents",
      label: "Ventilation",
      addressed: /\b(vent(s|ilation)?|ridge\s+vent|soffit\s+vent|baffle)\b/i,
      why: "Poor attic ventilation shortens shingle life and can void the manufacturer warranty.",
      ask: "What ventilation is included, and is it sized to code?",
      severity: "medium",
    },
    {
      key: "gutters",
      label: "Gutters / drip edge",
      addressed: /\b(gutter|drip\s+edge|downspout)\b/i,
      why: "Detaching and rehanging gutters is a common unlisted extra.",
      ask: "Is gutter detach/reset included?",
      severity: "low",
    },
    {
      key: "manufacturer_warranty",
      label: "Manufacturer material warranty",
      addressed: /\b(manufacturer|gaf|owens|certainteed|iko|tamko|lifetime|limited\s+warranty)\b/i,
      why: "Material warranties often require specific installation practices and registration.",
      ask: "Which manufacturer warranty applies, and who registers it?",
      severity: "low",
    },
  ],
  hvac: [
    {
      key: "load_calc",
      label: "Manual J load calculation",
      addressed: /\b(manual\s*j|load\s+calc(ulation)?|heat\s+(load|loss))\b/i,
      why: "Sizing by 'rule of thumb' leads to oversized, short-cycling equipment that wastes energy and wears out early.",
      ask: "Did you perform a Manual J load calculation to size this system?",
      severity: "high",
    },
    {
      key: "ductwork",
      label: "Ductwork inspection / modification",
      addressed: /\b(duct(work|s)?|plenum|register|return\s+air)\b/i,
      why: "New equipment on leaky or undersized ducts underperforms badly.",
      ask: "Are existing ducts inspected, sealed, or modified as part of this price?",
      severity: "high",
    },
    {
      key: "model_specs",
      label: "Equipment make, model & efficiency",
      addressed:
        /\b(seer2?|afue|hspf|model\s*(#|no|number)|carrier|trane|lennox|rheem|goodman|daikin|mitsubishi|bryant)\b/i,
      why: "Without exact models you cannot verify you are getting what you are paying for or compare bids fairly.",
      ask: "Please list the exact make, model numbers, and efficiency ratings.",
      severity: "high",
    },
    {
      key: "refrigerant",
      label: "Refrigerant line set & charge",
      addressed: /\b(refrigerant|line\s*set|lineset|r-?410a|r-?32|freon|evacuat)\b/i,
      why: "Line set replacement and proper evacuation affect system life.",
      ask: "Is the line set replaced, and is the system properly evacuated and charged?",
      severity: "medium",
    },
    {
      key: "thermostat",
      label: "Thermostat",
      addressed: /\b(thermostat|stat)\b/i,
      why: "Compatibility problems or a surprise charge for a new thermostat are common.",
      ask: "Is a compatible thermostat included?",
      severity: "low",
    },
    {
      key: "rebates",
      label: "Rebates & tax credits",
      addressed: /\b(rebate|tax\s+credit|incentive|25c|utility\s+program)\b/i,
      why: "Heat pumps and efficient systems may qualify for substantial credits and rebates.",
      ask: "Does this equipment qualify for rebates or federal tax credits, and who files the paperwork?",
      severity: "low",
    },
  ],
  plumbing: [
    {
      key: "shutoff",
      label: "Access & wall/floor repair",
      addressed: /\b(access|drywall|patch|repair\s+(wall|floor)|restor(e|ation)|finish(ing)?)\b/i,
      why: "Opening walls is often required but patching and painting are frequently excluded.",
      ask: "Who patches and paints any walls or floors that must be opened?",
      severity: "high",
    },
    {
      key: "pipe_material",
      label: "Pipe & fixture materials",
      addressed:
        /\b(pex|copper|cpvc|pvc|abs|brass|fixture\s+(allowance|model)|moen|delta|kohler)\b/i,
      why: "Material grade drives both durability and price.",
      ask: "What pipe materials and fixture models are included?",
      severity: "medium",
    },
    {
      key: "disposal_old",
      label: "Old fixture / heater disposal",
      addressed: /\b(dispos(al|e)|haul|remov(e|al))\b/i,
      why: "Disposal of an old water heater or fixture is a common surprise fee.",
      ask: "Is removal and disposal of old equipment included?",
      severity: "low",
    },
    {
      key: "code_upgrades",
      label: "Code-required upgrades",
      addressed:
        /\b(code|expansion\s+tank|prv|pressure\s+(reducing|regulator)|seismic\s+strap|vent(ing)?)\b/i,
      why: "Older homes often need upgrades (straps, expansion tank, venting) once inspected.",
      ask: "Are code-required upgrades included, or billed if discovered?",
      severity: "medium",
    },
  ],
  electrical: [
    {
      key: "panel_capacity",
      label: "Panel capacity / load calculation",
      addressed:
        /\b(load\s+calc|panel\s+(upgrade|capacity|size)|\d{2,3}\s*-?\s*amp|service\s+(upgrade|size))\b/i,
      why: "New circuits on an overloaded panel are a fire risk and fail inspection.",
      ask: "Has panel capacity been verified for the new load?",
      severity: "high",
    },
    {
      key: "arc_gfci",
      label: "AFCI/GFCI protection",
      addressed: /\b(afci|gfci|arc[\s-]fault|ground[\s-]fault)\b/i,
      why: "Current code requires AFCI/GFCI in many circuits; omitting them fails inspection.",
      ask: "Does this price include required AFCI/GFCI protection?",
      severity: "medium",
    },
    {
      key: "drywall_patch",
      label: "Drywall patching after wiring",
      addressed: /\b(drywall|patch|paint|finish(ing)?|restor(e|ation))\b/i,
      why: "Fishing wire through walls usually needs patching, which is often excluded.",
      ask: "Who patches and paints after the electrician is done?",
      severity: "medium",
    },
    {
      key: "utility_coord",
      label: "Utility coordination",
      addressed: /\b(utility|pge|sce|disconnect|reconnect|meter|service\s+drop)\b/i,
      why: "Service upgrades need utility disconnects and meter work that can delay and add cost.",
      ask: "Who coordinates the utility and are any fees extra?",
      severity: "medium",
    },
  ],
  painting: [
    {
      key: "prep",
      label: "Surface prep (scrape, sand, patch, prime)",
      addressed: /\b(prep(aration)?|scrape|sand(ing)?|patch|prime|primer|caulk|pressure\s+wash)\b/i,
      why: "Prep is 70% of a paint job. A quote with no prep described gets a thin, short-lived finish.",
      ask: "What prep is included: scraping, sanding, patching, caulking, priming?",
      severity: "high",
    },
    {
      key: "coats",
      label: "Number of coats",
      addressed: /\b(\d\s*coats?|two\s+coats?|one\s+coat|second\s+coat|(1|2|3)\s*-?\s*coat)\b/i,
      why: "One coat versus two is a large difference in both price and result.",
      ask: "How many finish coats, and is primer separate?",
      severity: "high",
    },
    {
      key: "paint_spec",
      label: "Paint brand & product line",
      addressed:
        /\b(sherwin|benjamin\s+moore|behr|valspar|ppg|dunn|kilz|duration|emerald|aura|regal|supreme)\b/i,
      why: "Builder-grade paint can cost a third as much as premium and looks it.",
      ask: "Which brand and product line will be used?",
      severity: "medium",
    },
    {
      key: "furniture",
      label: "Moving furniture & protection",
      addressed: /\b(furniture|mask(ing)?|cover(ing)?|drop\s*cloth|protect(ion)?)\b/i,
      why: "Who protects floors and furniture determines who pays if something gets damaged.",
      ask: "Who moves furniture, and how are floors and fixtures protected?",
      severity: "low",
    },
    {
      key: "lead",
      label: "Lead-safe practices (pre-1978 homes)",
      addressed: /\b(lead|rrp|epa\s+renovator|lead[\s-]safe)\b/i,
      why: "Federal law requires lead-safe work in pre-1978 homes. Non-compliant contractors expose you to liability.",
      ask: "If my home was built before 1978, are you EPA lead-safe certified?",
      severity: "low",
    },
  ],
  flooring: [
    {
      key: "subfloor",
      label: "Subfloor prep / leveling",
      addressed:
        /\b(sub-?floor|level(ing)?|self[\s-]level|moisture\s+(test|barrier)|underlayment)\b/i,
      why: "An uneven or damp subfloor ruins new flooring, and fixing it is a classic mid-job upcharge.",
      ask: "Is subfloor leveling and a moisture test included?",
      severity: "high",
    },
    {
      key: "removal",
      label: "Old flooring removal & disposal",
      addressed: /\b(remov(e|al)|tear-?out|haul|dispos(al|e)|demo(lition)?)\b/i,
      why: "Tear-out and disposal can run $1–$3 per square foot if excluded.",
      ask: "Is removal and disposal of the existing floor included?",
      severity: "medium",
    },
    {
      key: "trim",
      label: "Baseboards, transitions & thresholds",
      addressed: /\b(base(board)?|quarter[\s-]round|transition|threshold|reducer|trim|shoe)\b/i,
      why: "Trim reinstall and transitions are commonly left out.",
      ask: "Are baseboards, transitions, and thresholds included?",
      severity: "medium",
    },
    {
      key: "waste",
      label: "Material overage / waste factor",
      addressed: /\b(waste|overage|attic\s+stock|extra\s+(boxes|material)|10\s*%|15\s*%)\b/i,
      why: "Without an overage factor you can run short and be stuck with a mismatched dye lot.",
      ask: "What waste factor is included, and do I keep leftover material?",
      severity: "low",
    },
    {
      key: "furniture_move",
      label: "Moving furniture",
      addressed: /\b(furniture|move|moving)\b/i,
      why: "Furniture moving is often your responsibility unless stated.",
      ask: "Who moves furniture and appliances?",
      severity: "low",
    },
  ],
  remodel: [
    {
      key: "allowances",
      label: "Allowances (fixtures, tile, appliances)",
      addressed: /\b(allowance|selections?\s+(by|are)|owner[\s-]supplied|client[\s-]supplied)\b/i,
      why: "Low allowances are how a quote looks cheap. Your real selections then cost far more.",
      ask: "Which items are allowances, and are they realistic for the quality I want?",
      severity: "high",
    },
    {
      key: "demo_disposal",
      label: "Demolition & disposal",
      addressed: /\b(demo(lition)?|tear[\s-]?out|dumpster|haul|dispos(al|e))\b/i,
      why: "Demo and dumpster costs are large and frequently split out as an extra.",
      ask: "Are demolition and dumpster fees included?",
      severity: "medium",
    },
    {
      key: "hidden_conditions",
      label: "Hidden conditions (rot, asbestos, wiring)",
      addressed:
        /\b(hidden|unforeseen|concealed|unknown\s+conditions?|dry\s+rot|asbestos|mold|contingenc(y|ies))\b/i,
      why: "Opening walls reveals surprises. A quote that is silent on them gives you no pricing protection.",
      ask: "How will hidden conditions be priced if discovered?",
      severity: "high",
    },
    {
      key: "finishing",
      label: "Painting & finish work",
      addressed: /\b(paint(ing)?|prime|finish(es|ing)?|texture|trim\s+work)\b/i,
      why: "Paint and trim are often excluded, leaving you to hire a second trade.",
      ask: "Is painting and finish carpentry included?",
      severity: "medium",
    },
    {
      key: "electrical_plumbing",
      label: "Electrical & plumbing sub-trades",
      addressed:
        /\b(electric(al|ian)?|plumb(ing|er)|sub-?contract(or)?s?|licensed\s+(electrician|plumber))\b/i,
      why: "These trades are often 'by others' with separate prices, which understates the real total.",
      ask: "Are electrical and plumbing included, and by whom?",
      severity: "medium",
    },
    {
      key: "plans_dimensions",
      label: "Plans, dimensions & measurable scope",
      addressed:
        /\b(plans?|drawings?|dimensions?|square\s+feet|linear\s+feet|layout|elevations?)\b/i,
      why: "A remodel described only as a room name or broad allowance is difficult to price, compare, or enforce. Drawings and quantities help define exactly what is being built.",
      ask: "Can you attach the final plans, dimensions, finish schedule, and quantities that this price covers?",
      severity: "high",
    },
    {
      key: "wet_area_waterproofing",
      label: "Bathroom waterproofing & water testing",
      addressed:
        /\b(waterproof(ing|ed)?|shower\s+pan|pan\s+liner|membrane|flood\s+test|water\s+test|kerdi|redgard|hot\s+mop)\b/i,
      why: "A finished shower can look correct while hidden waterproofing is incomplete. The quote should identify the system and who is responsible for testing it.",
      ask: "For any shower or wet area, which waterproofing system is included, and is a pan or flood test documented before tile is installed?",
      severity: "high",
    },
    {
      key: "cabinet_spec",
      label: "Cabinet construction, finish & hardware",
      addressed:
        /\b(cabinet(s|ry)?|box\s+construction|plywood|particleboard|hinges?|drawer\s+slides?|soft[\s-]?close|finish\s+schedule)\b/i,
      why: "Cabinet prices vary substantially by box material, door construction, finish, hardware, and installation. A generic cabinet allowance does not define the product being supplied.",
      ask: "Please specify cabinet manufacturer or construction, box and door materials, finish, hardware, quantity, and installation inclusions.",
      severity: "medium",
    },
    {
      key: "countertop_spec",
      label: "Countertop material, thickness & fabrication",
      addressed:
        /\b(countertops?|quartz|granite|solid\s+surface|laminate|thickness|edge\s+profile|backsplash|sink\s+cutout)\b/i,
      why: "Material grade, thickness, edge profile, seams, cutouts, and backsplash treatment change both the finished result and price.",
      ask: "What countertop material, thickness, edge, cutouts, seams, backsplash, and square footage are included?",
      severity: "medium",
    },
    {
      key: "dust_protection",
      label: "Occupied-home protection & dust control",
      addressed:
        /\b(dust\s+(containment|barrier|control)|negative\s+air|floor\s+protection|zip\s+wall|containment|protect(ion)?\s+of\s+(furniture|floor|home))\b/i,
      why: "Demolition and remodeling can spread dust and damage occupied areas. Cleanup alone does not explain how the home is protected during work.",
      ask: "What dust barriers, floor protection, ventilation, daily cleanup, and protection of occupied rooms are included?",
      severity: "medium",
    },
    {
      key: "appliance_specs",
      label: "Appliance models & installation responsibility",
      addressed:
        /\b(appliance(s)?|range|refrigerator|dishwasher|microwave|hood|model\s+(number|no\.?|#)|owner[- ]supplied)\b/i,
      why: "Appliances may be excluded, owner-supplied, or included only as a low allowance. Delivery, hookup, trim kits, and disposal can also be separate.",
      ask: "List each appliance model or allowance and confirm delivery, installation, hookups, trim kits, and old-appliance removal.",
      severity: "low",
    },
  ],
  windows: [
    {
      key: "install_trim",
      label: "Interior/exterior trim & finishing",
      addressed: /\b(trim|casing|stool|apron|caulk|flash(ing)?|stucco|siding|finish(ing)?)\b/i,
      why: "Trim, stucco, and siding repair around new windows are common unlisted extras.",
      ask: "Who does interior trim and exterior finish repair?",
      severity: "high",
    },
    {
      key: "specs",
      label: "Glass & frame specifications",
      addressed:
        /\b(low-?e|u-?factor|shgc|argon|double[\s-]pane|triple[\s-]pane|vinyl|fiberglass|wood|clad|energy\s*star)\b/i,
      why: "Glass type and frame material determine energy savings and longevity.",
      ask: "What are the U-factor, SHGC, and frame material for each window?",
      severity: "medium",
    },
    {
      key: "lead_time",
      label: "Lead time",
      addressed: /\b(lead\s*time|weeks?|backorder|order(ing)?\s+time)\b/i,
      why: "Custom windows can take months and an open wall is no place to wait.",
      ask: "What is the lead time and what protects me from delays?",
      severity: "low",
    },
  ],
  landscaping: [
    {
      key: "base_prep",
      label: "Base preparation & compaction",
      addressed:
        /\b(base|compact(ion)?|gravel|aggregate|grade|grading|excavat(e|ion)|geotextile|fabric)\b/i,
      why: "Pavers and walls fail from poor base prep, and it is invisible once finished.",
      ask: "What base depth and compaction method is specified?",
      severity: "high",
    },
    {
      key: "drainage",
      label: "Drainage",
      addressed: /\b(drain(age)?|french\s+drain|slope|catch\s+basin|runoff|grade\s+away)\b/i,
      why: "Water pooling against the house causes foundation damage.",
      ask: "How is drainage handled?",
      severity: "high",
    },
    {
      key: "utility_locate",
      label: "Utility locate (811)",
      addressed:
        /\b(811|utility\s+locate|call\s+before\s+you\s+dig|dig\s+alert|underground\s+utilit)\b/i,
      why: "Hitting a utility line during digging is dangerous and expensive.",
      ask: "Who calls 811 before digging?",
      severity: "medium",
    },
    {
      key: "plant_warranty",
      label: "Plant replacement guarantee",
      addressed: /\b(plant\s+(warranty|guarantee)|replace\s+(dead|plants)|survival)\b/i,
      why: "Plants die. Without a guarantee, replacement is on you.",
      ask: "Are plants guaranteed, and for how long?",
      severity: "low",
    },
  ],
  automotive: [
    {
      key: "diagnostic_basis",
      label: "Diagnostic findings & repair basis",
      addressed:
        /\b(diagnostic|trouble\s+code|inspection\s+findings|cause\s+of\s+failure|test\s+results?)\b/i,
      why: "A repair estimate is easier to evaluate when it identifies the symptom, diagnostic result, and reason each repair is recommended.",
      ask: "Please provide the diagnostic findings and explain which repairs are required versus recommended.",
      severity: "high",
    },
    {
      key: "parts_type",
      label: "Parts type & condition",
      addressed: /\b(oem|aftermarket|remanufactured|used\s+part|reconditioned|part\s+number)\b/i,
      why: "New OEM, aftermarket, used, and remanufactured parts can differ in price and warranty.",
      ask: "Identify whether each part is OEM, aftermarket, used, or remanufactured, including its warranty.",
      severity: "medium",
    },
    {
      key: "labor_hours",
      label: "Labor hours & rate",
      addressed: /\b(labor\s+hours?|flat[- ]?rate|book\s+time|hourly\s+rate|shop\s+rate)\b/i,
      why: "A labor total without hours or a rate makes it difficult to understand how the estimate was built.",
      ask: "Show the labor hours or flat-rate operation and the shop labor rate for each major repair.",
      severity: "medium",
    },
    {
      key: "supplemental_damage",
      label: "Supplemental or hidden-damage process",
      addressed:
        /\b(supplement(al)?|hidden\s+damage|tear[- ]?down|additional\s+damage|change\s+estimate)\b/i,
      why: "Collision and mechanical work can reveal additional damage after disassembly; the approval process should be clear.",
      ask: "Will you stop and obtain written approval with a revised estimate before performing additional work?",
      severity: "high",
    },
  ],
  commercial_services: [
    {
      key: "service_frequency",
      label: "Service frequency & coverage",
      addressed:
        /\b(daily|weekly|biweekly|monthly|quarterly|annual(ly)?|per\s+visit|service\s+frequency|schedule)\b/i,
      why: "A recurring service price is only comparable when frequency, days, and included visits are defined.",
      ask: "List the service frequency, visit duration, days or hours covered, and any excluded visits.",
      severity: "high",
    },
    {
      key: "service_level",
      label: "Tasks, locations & service levels",
      addressed:
        /\b(task\s+list|scope\s+of\s+work|service\s+level|response\s+time|areas\s+covered|square\s+feet|work\s+order)\b/i,
      why: "Broad service labels can hide differences in task coverage, response times, and locations served.",
      ask: "Attach a site-by-site task list and define response times, service levels, and exclusions.",
      severity: "medium",
    },
    {
      key: "consumables",
      label: "Supplies, materials & consumables",
      addressed:
        /\b(consumables|supplies|chemicals|materials\s+provided|equipment\s+provided|customer[- ]supplied)\b/i,
      why: "Supplies and equipment may be included, capped, or billed separately from the service fee.",
      ask: "Confirm which supplies, consumables, and equipment are included and how replenishment is billed.",
      severity: "medium",
    },
    {
      key: "renewal_termination",
      label: "Renewal & termination terms",
      addressed:
        /\b(auto(matic)?\s+renew(al)?|renewal|termination|cancel(lation)?\s+(notice|fee)|notice\s+period)\b/i,
      why: "Recurring service proposals should make renewal, price changes, and cancellation rights visible.",
      ask: "State the initial term, renewal method, price-adjustment rules, and cancellation notice or fees.",
      severity: "medium",
    },
  ],
  professional_services: [
    {
      key: "deliverables_acceptance",
      label: "Defined deliverables & acceptance",
      addressed:
        /\b(deliverables?|acceptance\s+criteria|definition\s+of\s+done|final\s+handoff|milestones?)\b/i,
      why: "A service fee is difficult to evaluate without a concrete description of what will be delivered and when it is accepted.",
      ask: "List each deliverable, due date, review cycle, and objective acceptance criteria.",
      severity: "high",
    },
    {
      key: "hours_assumptions",
      label: "Hours, capacity & assumptions",
      addressed:
        /\b(hours?|days?|capacity|resource(s)?|staffing|assumptions|out\s+of\s+scope|not\s+to\s+exceed)\b/i,
      why: "Retainer and project proposals can expand when included capacity and out-of-scope work are not bounded.",
      ask: "Specify included hours or capacity, assumptions, overage rates, and the approval process for out-of-scope work.",
      severity: "medium",
    },
    {
      key: "ownership_handoff",
      label: "Work product ownership & handoff",
      addressed:
        /\b(ownership|intellectual\s+property|source\s+files?|credentials|handoff|license\s+to\s+use|work\s+product)\b/i,
      why: "The proposal should say what files, access, documentation, and usage rights transfer at completion.",
      ask: "Confirm ownership or usage rights and list the source files, documentation, credentials, and handoff materials provided.",
      severity: "medium",
    },
    {
      key: "dependencies",
      label: "Client dependencies & response obligations",
      addressed:
        /\b(client|customer)\s+(responsibilit|to\s+provide|must\s+provide)|dependencies|access\s+to|feedback\s+within|approval\s+within/i,
      why: "Client-side dependencies can affect deadlines and may create extra fees if responsibilities are unclear.",
      ask: "List required client inputs, access, decision-makers, and how delays affect schedule or fees.",
      severity: "low",
    },
  ],
  equipment: [
    {
      key: "equipment_spec",
      label: "Make, model & configuration",
      addressed:
        /\b(make|model|part\s+number|serial\s+number|specification|capacity|configuration)\b/i,
      why: "Equipment price and suitability depend on the exact model, configuration, and included accessories.",
      ask: "Provide manufacturer, model, configuration, included accessories, and the applicable specification sheet.",
      severity: "high",
    },
    {
      key: "delivery_install",
      label: "Delivery, installation & commissioning",
      addressed:
        /\b(delivery|freight|installation|commissioning|setup|start[- ]up|calibration|training)\b/i,
      why: "The purchase price may not include freight, setup, calibration, commissioning, or operator training.",
      ask: "Confirm delivery, unloading, installation, commissioning, calibration, and training responsibilities.",
      severity: "medium",
    },
    {
      key: "service_support",
      label: "Service, support & warranty coverage",
      addressed: /\b(warranty|service\s+plan|maintenance|support|response\s+time|spare\s+parts)\b/i,
      why: "Equipment downtime and warranty exclusions can materially change the total cost of ownership.",
      ask: "State warranty duration, covered components, exclusions, service response times, and parts availability.",
      severity: "medium",
    },
  ],
  general: [],
};

export function scopeFor(trade: TradeKey): ScopeExpectation[] {
  return [...(TRADE_SCOPE[trade] ?? []), ...COMMON];
}
