/**
 * TEMPORARY DEVELOPMENT ADAPTER
 * --------------------------------------------------------------------------
 * Used ONLY when the Express.js + MySQL backend at http://localhost:5000/api
 * is unreachable AND NEXT_PUBLIC_ENABLE_DEV_ADAPTER !== "false".
 *
 * Replace / remove once the live Express backend endpoints documented in
 * API_CONTRACT.md are running. Never claims live backend persistence, live
 * payment settlement, or live FASHN VTON try-on generation.
 */

import type {
  AccountNotification,
  AnnouncementItem,
  AvailableFilterOptions,
  BodyMeasurements,
  CustomerAddress,
  CustomerProfile,
  FaqItem,
  FittingRecommendationRequest,
  FittingRecommendationResponse,
  FitZoneStatus,
  GarmentFitProfile,
  GarmentSize,
  HomepagePayload,
  LoyaltyTransaction,
  MegaMenuItem,
  OrderRecord,
  Product,
  ProductFiltersState,
  ProductReview,
  ReturnRequestRecord,
  SizeRecommendationEntry,
  ZoneFitResult,
} from "@/types/api";
import { inToCm } from "@/utils/format";

function makeVariants(
  baseSku: string,
  productPrice: number,
  compareAtPrice: number | undefined,
  colours: { name: string; slug: string; hex: string }[],
  sizes: GarmentSize[],
) {
  const variants = [];
  for (const c of colours) {
    for (const s of sizes) {
      const lowStock = s === "XS" || s === "XXL";
      variants.push({
        id: `${baseSku}-${c.slug}-${s}`.toLowerCase(),
        sku: `${baseSku}-${c.slug.slice(0, 3).toUpperCase()}-${s === "ONE SIZE" ? "OS" : s}`,
        colourName: c.name,
        colourSlug: c.slug,
        colourHex: c.hex,
        size: s,
        stock: lowStock ? 4 : 18,
        price: productPrice,
        compareAtPrice,
      });
    }
  }
  return variants;
}

const STANDARD_WOMEN_CHART = [
  { size: "XS" as GarmentSize, chestCm: "78–83", waistCm: "60–65", hipCm: "86–91", inseamCm: "68" },
  { size: "S" as GarmentSize, chestCm: "84–89", waistCm: "66–71", hipCm: "92–97", inseamCm: "69" },
  { size: "M" as GarmentSize, chestCm: "90–96", waistCm: "72–78", hipCm: "98–104", inseamCm: "70" },
  { size: "L" as GarmentSize, chestCm: "97–104", waistCm: "79–86", hipCm: "105–112", inseamCm: "71" },
  { size: "XL" as GarmentSize, chestCm: "105–112", waistCm: "87–95", hipCm: "113–120", inseamCm: "71" },
];

const STANDARD_MEN_CHART = [
  { size: "S" as GarmentSize, chestCm: "91–96", waistCm: "76–81", hipCm: "91–96", shoulderCm: "44" },
  { size: "M" as GarmentSize, chestCm: "97–102", waistCm: "82–87", hipCm: "97–102", shoulderCm: "46" },
  { size: "L" as GarmentSize, chestCm: "103–109", waistCm: "88–94", hipCm: "103–109", shoulderCm: "48" },
  { size: "XL" as GarmentSize, chestCm: "110–116", waistCm: "95–101", hipCm: "110–116", shoulderCm: "50" },
  { size: "XXL" as GarmentSize, chestCm: "117–124", waistCm: "102–109", hipCm: "117–124", shoulderCm: "52" },
];

export const DEV_PRODUCTS: Product[] = [
  {
    id: "wf-p-001",
    slug: "quiet-sculpt-high-rise-legging",
    sku: "WF-W-LG-001",
    name: "Quiet Sculpt High-Rise Legging",
    subtitle: "25\" · Double-Knit Interlock · Zero Seam Front",
    gender: "women",
    category: "Leggings",
    categorySlug: "leggings",
    collection: "Sculpt Series",
    collectionSlug: "sculpt",
    activity: ["pilates", "studio", "training"],
    price: 4290,
    compareAtPrice: 4990,
    discountPercent: 14,
    currency: "INR",
    badges: ["Best Seller", "Sale"],
    fit: "Sculpt",
    fitNotes: "High-waisted architectural compression with stay-put waistband that does not roll during deep flexion.",
    modelInfo: "Model is 175 cm / 5'9\", waist 64 cm, wearing size S.",
    rating: 4.9,
    reviewCount: 184,
    description:
      "Engineered from our signature matte Italian interlock, the Quiet Sculpt High-Rise Legging delivers composed support without shine or restriction. Designed with a clean bonded waist, concealed back pocket, and articulated thigh panelling that moves seamlessly from reformer to street.",
    highlights: [
      "Zero front rise seam for a clean minimalist silhouette",
      "Brushed matte finish with four-way high-recovery compression",
      "Squat-proof high-density 240 GSM interlock knit",
      "Laser-bonded waistband pocket fits a card or studio key",
    ],
    fabric: {
      name: "WF-INTERLOCK™ 240",
      composition: "72% Recycled Polyamide, 28% Lycra® Elastane",
      weightGsm: 240,
      stretch: "4-Way High Recovery",
      compression: "High",
      moistureWicking: true,
      breathabilityRating: 92,
      description:
        "Tightly milled double-knit interlock engineered for sculpting hold, cool handfeel, and zero sheen under harsh studio lights.",
    },
    washingInstructions: [
      "Machine wash cold (30°C) inside out on gentle cycle",
      "Wash with similar dark neutral colours",
      "Do not use fabric softeners or bleach",
      "Line dry in shade; do not tumble dry or iron",
    ],
    colours: [
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-w-legging-black.jpg",
        hoverImage: "/images/prod-w-legging-detail.jpg",
      },
      {
        name: "Espresso",
        slug: "espresso",
        hex: "#463730",
        image: "/images/prod-w-legging-espresso.jpg",
        hoverImage: "/images/prod-w-set-espresso.jpg",
      },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: makeVariants(
      "WF-W-LG-001",
      4290,
      4990,
      [
        { name: "Obsidian", slug: "obsidian", hex: "#161616" },
        { name: "Espresso", slug: "espresso", hex: "#463730" },
      ],
      ["XS", "S", "M", "L", "XL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-w-legging-black.jpg", alt: "Quiet Sculpt High-Rise Legging in Obsidian front", colourSlug: "obsidian" },
      { id: "m2", type: "image", url: "/images/prod-w-legging-detail.jpg", alt: "Quiet Sculpt High-Rise Legging seam detail", colourSlug: "obsidian" },
      { id: "m3", type: "image", url: "/images/prod-w-legging-espresso.jpg", alt: "Quiet Sculpt High-Rise Legging in Espresso", colourSlug: "espresso" },
      { id: "m4", type: "image", url: "/images/prod-w-set-espresso.jpg", alt: "Styled Quiet Sculpt set in studio", colourSlug: "espresso" },
    ],
    sizeChart: STANDARD_WOMEN_CHART,
    inStock: true,
    isBestSeller: true,
    isFeatured: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: true,
    completeTheLookSlugs: ["poise-strappy-longline-bra", "architect-track-shell-jacket", "transit-matte-duffle-38l"],
    relatedSlugs: ["espresso-studio-sculpt-set", "form-cropped-racer-tank"],
  },
  {
    id: "wf-p-002",
    slug: "poise-strappy-longline-bra",
    sku: "WF-W-BR-002",
    name: "Poise Strappy Longline Bra",
    subtitle: "Medium Support · Sculpted Cross-Back Straps",
    gender: "women",
    category: "Sports Bras",
    categorySlug: "sports-bras",
    collection: "Sculpt Series",
    collectionSlug: "sculpt",
    activity: ["pilates", "studio", "training"],
    price: 2790,
    currency: "INR",
    badges: ["New Arrival", "Best Seller"],
    fit: "Compression",
    fitNotes: "Longline hem offers extra stability around the ribcage. True to size for medium support.",
    modelInfo: "Model is 176 cm / 5'9\", bust 83 cm, wearing size S.",
    rating: 4.8,
    reviewCount: 129,
    description:
      "Framed by slender architectural cross-back straps, the Poise Strappy Longline Bra balances quiet poise with reliable studio support. Removable sculpted pads and brushed interior elastic eliminate pinch points.",
    highlights: [
      "Extended longline band for composed coverage",
      "Removable breathable micro-perforated cups",
      "Sweat-wicking brushed interior lining",
      "Chafe-free flatlock seams throughout",
    ],
    fabric: {
      name: "WF-INTERLOCK™ 240",
      composition: "72% Recycled Polyamide, 28% Lycra® Elastane",
      weightGsm: 240,
      stretch: "4-Way High Recovery",
      compression: "Medium",
      moistureWicking: true,
      breathabilityRating: 94,
      description: "Matte buttery interlock engineered to hold its shape wash after wash.",
    },
    washingInstructions: [
      "Remove cups before washing cold on delicate cycle",
      "Wash inside a garment bag with similar tones",
      "Lay flat to dry in shade",
    ],
    colours: [
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-w-bra-black.jpg",
        hoverImage: "/images/prod-w-tank-black.jpg",
      },
      {
        name: "Espresso",
        slug: "espresso",
        hex: "#463730",
        image: "/images/prod-w-bra-espresso.jpg",
        hoverImage: "/images/prod-w-set-espresso.jpg",
      },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: makeVariants(
      "WF-W-BR-002",
      2790,
      undefined,
      [
        { name: "Obsidian", slug: "obsidian", hex: "#161616" },
        { name: "Espresso", slug: "espresso", hex: "#463730" },
      ],
      ["XS", "S", "M", "L", "XL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-w-bra-black.jpg", alt: "Poise Strappy Longline Bra in Obsidian back detail", colourSlug: "obsidian" },
      { id: "m2", type: "image", url: "/images/prod-w-tank-black.jpg", alt: "Poise Bra styled front view", colourSlug: "obsidian" },
      { id: "m3", type: "image", url: "/images/prod-w-bra-espresso.jpg", alt: "Poise Bra in Espresso", colourSlug: "espresso" },
    ],
    sizeChart: STANDARD_WOMEN_CHART,
    inStock: true,
    isNewArrival: true,
    isBestSeller: true,
    isFeatured: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: true,
    completeTheLookSlugs: ["quiet-sculpt-high-rise-legging", "transit-matte-duffle-38l"],
    relatedSlugs: ["form-cropped-racer-tank", "espresso-studio-sculpt-set"],
  },
  {
    id: "wf-p-003",
    slug: "espresso-studio-sculpt-set",
    sku: "WF-W-ST-003",
    name: "Espresso Studio Two-Piece Set",
    subtitle: "Curated Pairing · Longline Bra + 25\" Legging",
    gender: "women",
    category: "Sets",
    categorySlug: "sets",
    collection: "Espresso Capsule",
    collectionSlug: "espresso-capsule",
    activity: ["pilates", "studio", "recovery"],
    price: 6490,
    compareAtPrice: 7480,
    discountPercent: 13,
    currency: "INR",
    badges: ["Limited", "New Arrival"],
    fit: "Sculpt",
    fitNotes: "Matched compression across top and bottom. Select your usual studio size.",
    modelInfo: "Model is 174 cm / 5'8\", wearing size S.",
    rating: 4.9,
    reviewCount: 74,
    description:
      "Our limited Espresso Capsule pairs the sculptural Studio Longline Bra with the High-Rise 25\" Legging in a warm, saturated mineral brown dyed for tonal depth and calm movement.",
    highlights: [
      "Complete matched studio uniform with bundle savings",
      "Deep matte mineral-dyed espresso finish",
      "Zero transparency under high stretch",
      "Presented in reusable organic cotton garment dust bag",
    ],
    fabric: {
      name: "WF-INTERLOCK™ 240",
      composition: "72% Recycled Polyamide, 28% Lycra® Elastane",
      weightGsm: 240,
      stretch: "4-Way High Recovery",
      compression: "Medium",
      moistureWicking: true,
      breathabilityRating: 93,
      description: "Silky matte second-skin interlock tuned for fluid movement.",
    },
    washingInstructions: [
      "Cold gentle wash inside out",
      "Wash separately first wash due to rich mineral dye",
      "Air dry flat away from direct heat",
    ],
    colours: [
      {
        name: "Espresso",
        slug: "espresso",
        hex: "#463730",
        image: "/images/prod-w-set-espresso.jpg",
        hoverImage: "/images/prod-w-legging-espresso.jpg",
      },
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-w-legging-black.jpg",
        hoverImage: "/images/prod-w-bra-black.jpg",
      },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: makeVariants(
      "WF-W-ST-003",
      6490,
      7480,
      [
        { name: "Espresso", slug: "espresso", hex: "#463730" },
        { name: "Obsidian", slug: "obsidian", hex: "#161616" },
      ],
      ["XS", "S", "M", "L", "XL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-w-set-espresso.jpg", alt: "Espresso Studio Two-Piece Set full look", colourSlug: "espresso" },
      { id: "m2", type: "image", url: "/images/prod-w-bra-espresso.jpg", alt: "Espresso Studio Set top detail", colourSlug: "espresso" },
      { id: "m3", type: "image", url: "/images/prod-w-legging-espresso.jpg", alt: "Espresso Studio Set legging detail", colourSlug: "espresso" },
    ],
    sizeChart: STANDARD_WOMEN_CHART,
    inStock: true,
    isNewArrival: true,
    isFeatured: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: true,
    completeTheLookSlugs: ["architect-track-shell-jacket", "transit-matte-duffle-38l"],
    relatedSlugs: ["quiet-sculpt-high-rise-legging", "poise-strappy-longline-bra"],
  },
  {
    id: "wf-p-004",
    slug: "monolith-half-zip-pullover",
    sku: "WF-M-OW-004",
    name: "Monolith Half-Zip Pullover",
    subtitle: "Weather-Shielded Woven · Concealed Placket",
    gender: "men",
    category: "Outerwear",
    categorySlug: "outerwear",
    collection: "Concrete Collection",
    collectionSlug: "concrete",
    activity: ["training", "travel", "running"],
    price: 5890,
    currency: "INR",
    badges: ["New Arrival", "Core"],
    fit: "Relaxed",
    fitNotes: "Structured architectural shoulder with room to layer a compression tee underneath.",
    modelInfo: "Model is 186 cm / 6'1\", chest 100 cm, wearing size L.",
    rating: 4.9,
    reviewCount: 91,
    description:
      "Tailored with brutalist restraint, the Monolith Half-Zip Pullover pairs a DWR matte stretch-woven shell with a concealed magnetic placket and articulated raglan sleeves for unrestricted warm-up and commute mobility.",
    highlights: [
      "PFC-free water-repellent Japanese nylon weave",
      "Concealed quarter-zip with soft chin guard",
      "Hidden zippered side hand pockets",
      "Bonded low-profile collar holds clean structure",
    ],
    fabric: {
      name: "WF-SHIELD™ 165",
      composition: "88% Recycled Nylon, 12% Elastane",
      weightGsm: 165,
      stretch: "4-Way Medium",
      compression: "None",
      moistureWicking: true,
      breathabilityRating: 88,
      description: "Featherweight wind-resistant double weave with dry matte handfeel.",
    },
    washingInstructions: [
      "Close all zippers before cold gentle wash",
      "Do not use fabric softener (preserves DWR coating)",
      "Hang dry in shade",
    ],
    colours: [
      {
        name: "Limestone",
        slug: "limestone",
        hex: "#B8B2A7",
        image: "/images/prod-m-pullover-stone.jpg",
        hoverImage: "/images/prod-m-trouser-obsidian.jpg",
      },
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-m-windbreaker.jpg",
        hoverImage: "/images/activity-run.jpg",
      },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    variants: makeVariants(
      "WF-M-OW-004",
      5890,
      undefined,
      [
        { name: "Limestone", slug: "limestone", hex: "#B8B2A7" },
        { name: "Obsidian", slug: "obsidian", hex: "#161616" },
      ],
      ["S", "M", "L", "XL", "XXL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-m-pullover-stone.jpg", alt: "Monolith Half-Zip Pullover in Limestone", colourSlug: "limestone" },
      { id: "m2", type: "image", url: "/images/hero-main.jpg", alt: "Concrete Collection editorial styling", colourSlug: "limestone" },
      { id: "m3", type: "image", url: "/images/prod-m-windbreaker.jpg", alt: "Monolith Pullover Obsidian alternative", colourSlug: "obsidian" },
    ],
    sizeChart: STANDARD_MEN_CHART,
    inStock: true,
    isNewArrival: true,
    isBestSeller: true,
    isFeatured: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: true,
    completeTheLookSlugs: ["kinetic-tapered-tech-trouser", "transit-matte-duffle-38l"],
    relatedSlugs: ["strider-shell-windbreaker", "architect-track-shell-jacket"],
  },
  {
    id: "wf-p-005",
    slug: "kinetic-tapered-tech-trouser",
    sku: "WF-M-BT-005",
    name: "Kinetic Tapered Tech Trouser",
    subtitle: "4-Way Stretch · Tailored Athletic Taper",
    gender: "men",
    category: "Bottoms",
    categorySlug: "bottoms",
    collection: "Concrete Collection",
    collectionSlug: "concrete",
    activity: ["training", "travel", "recovery"],
    price: 4990,
    compareAtPrice: 5690,
    discountPercent: 12,
    currency: "INR",
    badges: ["Best Seller", "Sale"],
    fit: "Fitted",
    fitNotes: "Streamlined through thigh with refined taper to ankle. Gusseted crotch adds mobility.",
    modelInfo: "Model is 186 cm / 6'1\", waist 81 cm, wearing size M.",
    rating: 4.8,
    reviewCount: 142,
    description:
      "Built for athletes who reject sloppy silhouettes. The Kinetic Tapered Tech Trouser merges technical four-way stretch woven recovery with clean sartorial pocket construction.",
    highlights: [
      "Hidden zip security pocket inside right hip",
      "Internal matte braided drawcord",
      "Abrasion-resistant quiet matte weave",
      "Laser-perforated rear yoke for airflow",
    ],
    fabric: {
      name: "WF-MOVE™ 190",
      composition: "86% Recycled Polyamide, 14% Elastane",
      weightGsm: 190,
      stretch: "4-Way High Recovery",
      compression: "None",
      moistureWicking: true,
      breathabilityRating: 90,
      description: "Crisp technical twill engineered to resist bagging at the knees.",
    },
    washingInstructions: [
      "Machine wash cold with like colours",
      "Do not bleach or iron",
      "Tumble dry low or line dry",
    ],
    colours: [
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-m-trouser-obsidian.jpg",
        hoverImage: "/images/prod-m-pullover-stone.jpg",
      },
      {
        name: "Limestone",
        slug: "limestone",
        hex: "#B8B2A7",
        image: "/images/prod-w-pant-stone.jpg",
        hoverImage: "/images/prod-m-trouser-obsidian.jpg",
      },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    variants: makeVariants(
      "WF-M-BT-005",
      4990,
      5690,
      [
        { name: "Obsidian", slug: "obsidian", hex: "#161616" },
        { name: "Limestone", slug: "limestone", hex: "#B8B2A7" },
      ],
      ["S", "M", "L", "XL", "XXL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-m-trouser-obsidian.jpg", alt: "Kinetic Tapered Tech Trouser in Obsidian", colourSlug: "obsidian" },
      { id: "m2", type: "image", url: "/images/prod-m-pullover-stone.jpg", alt: "Kinetic Trouser paired with Monolith Half-Zip", colourSlug: "obsidian" },
      { id: "m3", type: "image", url: "/images/prod-w-pant-stone.jpg", alt: "Limestone technical trouser fabric detail", colourSlug: "limestone" },
    ],
    sizeChart: STANDARD_MEN_CHART,
    inStock: true,
    isBestSeller: true,
    isFeatured: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: false,
    completeTheLookSlugs: ["monolith-half-zip-pullover", "transit-matte-duffle-38l"],
    relatedSlugs: ["tempo-7in-run-short", "strider-shell-windbreaker"],
  },
  {
    id: "wf-p-006",
    slug: "architect-track-shell-jacket",
    sku: "WF-W-OW-006",
    name: "Architect Track Shell Jacket",
    subtitle: "Stand Collar · Full Two-Way Matte Zip",
    gender: "women",
    category: "Outerwear",
    categorySlug: "outerwear",
    collection: "Concrete Collection",
    collectionSlug: "concrete",
    activity: ["running", "travel", "studio"],
    price: 5690,
    currency: "INR",
    badges: ["New Arrival", "Core"],
    fit: "Fitted",
    fitNotes: "Tailored torso with clean raglan sleeve seam. Size up for relaxed layering.",
    modelInfo: "Model is 175 cm / 5'9\", wearing size S.",
    rating: 4.9,
    reviewCount: 68,
    description:
      "A razor-clean studio-to-street outer layer cut with a high stand collar, concealed welt zip pockets, and whisper-quiet matte stretch shell that sheds wind and light mist.",
    highlights: [
      "Two-way matte YKK® AquaGuard front zipper",
      "Wind-blocking high stand collar",
      "Ergonomic curved cuff finish",
      "Internal media drop-in pocket",
    ],
    fabric: {
      name: "WF-SHIELD™ 165",
      composition: "88% Recycled Nylon, 12% Elastane",
      weightGsm: 165,
      stretch: "4-Way Medium",
      compression: "None",
      moistureWicking: true,
      breathabilityRating: 89,
      description: "Matte weather-resistant stretch nylon with soft brushed interior backing.",
    },
    washingInstructions: [
      "Cold gentle wash with zipped front",
      "Avoid fabric softeners",
      "Line dry in shade",
    ],
    colours: [
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-w-jacket-black.jpg",
        hoverImage: "/images/hero-main.jpg",
      },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: makeVariants(
      "WF-W-OW-006",
      5690,
      undefined,
      [{ name: "Obsidian", slug: "obsidian", hex: "#161616" }],
      ["XS", "S", "M", "L", "XL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-w-jacket-black.jpg", alt: "Architect Track Shell Jacket front", colourSlug: "obsidian" },
      { id: "m2", type: "image", url: "/images/hero-main.jpg", alt: "Architect Jacket campaign view", colourSlug: "obsidian" },
    ],
    sizeChart: STANDARD_WOMEN_CHART,
    inStock: true,
    isNewArrival: true,
    isFeatured: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: true,
    completeTheLookSlugs: ["quiet-sculpt-high-rise-legging", "transit-matte-duffle-38l"],
    relatedSlugs: ["monolith-half-zip-pullover", "strider-shell-windbreaker"],
  },
  {
    id: "wf-p-007",
    slug: "strider-shell-windbreaker",
    sku: "WF-M-OW-007",
    name: "Strider Ultralight Windbreaker",
    subtitle: "Packable 118g · Laser Back Ventilation",
    gender: "men",
    category: "Outerwear",
    categorySlug: "outerwear",
    collection: "Pace Lab",
    collectionSlug: "pace-lab",
    activity: ["running", "training"],
    price: 5490,
    currency: "INR",
    badges: ["Best Seller"],
    fit: "Fitted",
    fitNotes: "Streamlined athletic cut calibrated for high-cadence running with zero flap.",
    modelInfo: "Model is 184 cm / 6'0\", wearing size M.",
    rating: 4.9,
    reviewCount: 112,
    description:
      "Weighing just 118 grams, the Strider Ultralight Windbreaker disappears into its chest pocket between dawn intervals. Designed with micro-laser back vents and tonal reflective heel-line detailing.",
    highlights: [
      "Packs cleanly into its own chest pocket",
      "Articulated hood stays secure in headwinds",
      "Laser-cut underarm and upper back exhaust vents",
      "PFC-free wind and drizzle barrier",
    ],
    fabric: {
      name: "WF-AERO™ 68",
      composition: "100% Recycled Ripstop Nylon",
      weightGsm: 68,
      stretch: "Mechanical 2-Way",
      compression: "None",
      moistureWicking: true,
      breathabilityRating: 96,
      description: "Japanese featherweight ripstop weave with quiet matte finish.",
    },
    washingInstructions: [
      "Hand wash cold or gentle mesh-bag cycle",
      "Air dry flat; dries in under 45 minutes",
    ],
    colours: [
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-m-windbreaker.jpg",
        hoverImage: "/images/activity-run.jpg",
      },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    variants: makeVariants(
      "WF-M-OW-007",
      5490,
      undefined,
      [{ name: "Obsidian", slug: "obsidian", hex: "#161616" }],
      ["S", "M", "L", "XL", "XXL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-m-windbreaker.jpg", alt: "Strider Ultralight Windbreaker close view", colourSlug: "obsidian" },
      { id: "m2", type: "image", url: "/images/activity-run.jpg", alt: "Strider Windbreaker in motion", colourSlug: "obsidian" },
    ],
    sizeChart: STANDARD_MEN_CHART,
    inStock: true,
    isBestSeller: true,
    isFeatured: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: true,
    completeTheLookSlugs: ["tempo-7in-run-short", "transit-matte-duffle-38l"],
    relatedSlugs: ["monolith-half-zip-pullover", "architect-track-shell-jacket"],
  },
  {
    id: "wf-p-008",
    slug: "tempo-7in-run-short",
    sku: "WF-M-SH-008",
    name: "Tempo 7\" Lined Run Short",
    subtitle: "Bonded Hem · Bounce-Free Phone Sleeve",
    gender: "men",
    category: "Shorts",
    categorySlug: "shorts",
    collection: "Pace Lab",
    collectionSlug: "pace-lab",
    activity: ["running", "training"],
    price: 3290,
    currency: "INR",
    badges: ["Core", "Best Seller"],
    fit: "Fitted",
    fitNotes: "7-inch athletic inseam with breathable anti-chafe compression liner.",
    modelInfo: "Model is 184 cm / 6'0\", waist 80 cm, wearing size M.",
    rating: 4.8,
    reviewCount: 156,
    description:
      "Cut for uninterrupted stride mechanics. Features a laser-bonded split hem, ultra-light perforated outer shell, and internal compression liner equipped with a zero-bounce smartphone tunnel.",
    highlights: [
      "Integrated moisture-wicking antimicrobial liner",
      "Laser-cut split side hem prevents thigh tug",
      "Concealed rear waistband zip pocket",
      "Featherlight quick-dry outer woven",
    ],
    fabric: {
      name: "WF-AERO™ 88",
      composition: "88% Recycled Polyester, 12% Elastane",
      weightGsm: 88,
      stretch: "4-Way Medium",
      compression: "Light",
      moistureWicking: true,
      breathabilityRating: 97,
      description: "Perforated featherweight shell paired with cooling compression liner.",
    },
    washingInstructions: [
      "Cold gentle machine wash",
      "Do not bleach or iron",
      "Line dry",
    ],
    colours: [
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-m-short-obsidian.jpg",
        hoverImage: "/images/activity-run.jpg",
      },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    variants: makeVariants(
      "WF-M-SH-008",
      3290,
      undefined,
      [{ name: "Obsidian", slug: "obsidian", hex: "#161616" }],
      ["S", "M", "L", "XL", "XXL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-m-short-obsidian.jpg", alt: "Tempo 7 inch Run Short detail", colourSlug: "obsidian" },
      { id: "m2", type: "image", url: "/images/activity-run.jpg", alt: "Tempo Run Short in action", colourSlug: "obsidian" },
    ],
    sizeChart: STANDARD_MEN_CHART,
    inStock: true,
    isBestSeller: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: false,
    completeTheLookSlugs: ["strider-shell-windbreaker", "transit-matte-duffle-38l"],
    relatedSlugs: ["kinetic-tapered-tech-trouser"],
  },
  {
    id: "wf-p-009",
    slug: "form-cropped-racer-tank",
    sku: "WF-W-TP-009",
    name: "Form Cropped Racer Tank",
    subtitle: "Integrated Shelf Bra · Matte Ribbed Finish",
    gender: "women",
    category: "Tops",
    categorySlug: "tops",
    collection: "Sculpt Series",
    collectionSlug: "sculpt",
    activity: ["pilates", "studio", "training"],
    price: 2990,
    currency: "INR",
    badges: ["New Arrival"],
    fit: "Sculpt",
    fitNotes: "Meets seamlessly at the top of high-rise WE FIVE leggings.",
    modelInfo: "Model is 175 cm / 5'9\", wearing size S.",
    rating: 4.8,
    reviewCount: 83,
    description:
      "A high-neckline cropped silhouette sculpted to move with zero gapping during inversions or strength circuits. Built with an internal brushed support shelf and whisper-quiet flat seams.",
    highlights: [
      "Built-in shelf bra with removable moulded cups",
      "Higher crew neckline for confident inversions",
      "Soft matte interlock resists pilling",
    ],
    fabric: {
      name: "WF-INTERLOCK™ 240",
      composition: "72% Recycled Polyamide, 28% Lycra® Elastane",
      weightGsm: 240,
      stretch: "4-Way High Recovery",
      compression: "Medium",
      moistureWicking: true,
      breathabilityRating: 93,
      description: "Smooth double-knit interlock engineered for sculpting poise.",
    },
    washingInstructions: [
      "Cold gentle wash with similar colours",
      "Remove cups prior to washing",
      "Lay flat to dry",
    ],
    colours: [
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-w-tank-black.jpg",
        hoverImage: "/images/prod-w-legging-black.jpg",
      },
      {
        name: "Espresso",
        slug: "espresso",
        hex: "#463730",
        image: "/images/prod-w-bra-espresso.jpg",
        hoverImage: "/images/prod-w-set-espresso.jpg",
      },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: makeVariants(
      "WF-W-TP-009",
      2990,
      undefined,
      [
        { name: "Obsidian", slug: "obsidian", hex: "#161616" },
        { name: "Espresso", slug: "espresso", hex: "#463730" },
      ],
      ["XS", "S", "M", "L", "XL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-w-tank-black.jpg", alt: "Form Cropped Racer Tank in Obsidian", colourSlug: "obsidian" },
      { id: "m2", type: "image", url: "/images/prod-w-legging-black.jpg", alt: "Form Cropped Racer Tank styled", colourSlug: "obsidian" },
      { id: "m3", type: "image", url: "/images/prod-w-bra-espresso.jpg", alt: "Form Cropped Racer Tank in Espresso", colourSlug: "espresso" },
    ],
    sizeChart: STANDARD_WOMEN_CHART,
    inStock: true,
    isNewArrival: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: true,
    completeTheLookSlugs: ["quiet-sculpt-high-rise-legging", "transit-matte-duffle-38l"],
    relatedSlugs: ["poise-strappy-longline-bra", "espresso-studio-sculpt-set"],
  },
  {
    id: "wf-p-010",
    slug: "transit-matte-duffle-38l",
    sku: "WF-AC-BG-010",
    name: "Transit Matte Duffle 38L",
    subtitle: "Ballistic Recycled Nylon · Ventilated Shoe Chamber",
    gender: "accessories",
    category: "Bags",
    categorySlug: "bags",
    collection: "Transit Essentials",
    collectionSlug: "transit",
    activity: ["travel", "training", "studio"],
    price: 6990,
    currency: "INR",
    badges: ["Core", "Best Seller"],
    fit: "Relaxed",
    fitNotes: "Cabin-friendly 38L volume: 52 × 28 × 26 cm.",
    modelInfo: "Dimensions: 52 cm W × 28 cm H × 26 cm D. Weight: 920 g.",
    rating: 4.9,
    reviewCount: 98,
    description:
      "Architectural utility for studio mornings and weekend departures. Crafted from weatherproof matte Cordura®-grade recycled nylon with tonal anodized hardware, padded 16\" laptop vault, and isolated shoe garage.",
    highlights: [
      "Waterproof matte recycled ballistic nylon shell",
      "Separate ventilated footwear compartment",
      "Tonal matte metal zippers and reinforced base",
      "Detachable cushioned shoulder strap & luggage pass-through",
    ],
    fabric: {
      name: "WF-BALLISTIC™ 420D",
      composition: "100% Recycled Ballistic Nylon with PU Backing",
      weightGsm: 420,
      stretch: "Structured",
      compression: "None",
      moistureWicking: false,
      breathabilityRating: 60,
      description: "Abrasion-resistant matte architectural shell built for daily transit.",
    },
    washingInstructions: [
      "Spot clean with damp cloth and mild soap",
      "Air dry open away from direct sunlight",
    ],
    colours: [
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-acc-bag.jpg",
        hoverImage: "/images/prod-acc-bag-detail.jpg",
      },
    ],
    sizes: ["ONE SIZE"],
    variants: makeVariants(
      "WF-AC-BG-010",
      6990,
      undefined,
      [{ name: "Obsidian", slug: "obsidian", hex: "#161616" }],
      ["ONE SIZE"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-acc-bag.jpg", alt: "Transit Matte Duffle 38L on limestone plinth", colourSlug: "obsidian" },
      { id: "m2", type: "image", url: "/images/prod-acc-bag-detail.jpg", alt: "Transit Matte Duffle 38L hardware detail", colourSlug: "obsidian" },
    ],
    sizeChart: [{ size: "ONE SIZE", chestCm: "52 cm W", waistCm: "28 cm H", hipCm: "26 cm D" }],
    inStock: true,
    isFeatured: true,
    isBestSeller: true,
    supportsFittingAssistant: false,
    supportsVirtualTryOn: false,
    relatedSlugs: ["monolith-half-zip-pullover", "quiet-sculpt-high-rise-legging"],
  },
  {
    id: "wf-p-011",
    slug: "limestone-tailored-wide-trouser",
    sku: "WF-W-BT-011",
    name: "Limestone Studio Commute Pant",
    subtitle: "Woven Stretch · High-Waist Straight Leg",
    gender: "women",
    category: "Bottoms",
    categorySlug: "bottoms",
    collection: "Concrete Collection",
    collectionSlug: "concrete",
    activity: ["travel", "recovery", "studio"],
    price: 4690,
    currency: "INR",
    badges: ["New Arrival"],
    fit: "Relaxed",
    fitNotes: "Relaxed straight leg with sculpted flat waistband.",
    modelInfo: "Model is 175 cm / 5'9\", wearing size S.",
    rating: 4.8,
    reviewCount: 46,
    description:
      "Designed to layer effortlessly over training wear or carry you straight into the workday. Cut from dry-touch four-way stretch limestone woven fabric with discreet articulated knees.",
    highlights: [
      "Crease-resistant packable woven fabric",
      "Deep bonded slash pockets",
      "Clean straight silhouette with hidden internal cinch",
    ],
    fabric: {
      name: "WF-MOVE™ 190",
      composition: "86% Recycled Polyamide, 14% Elastane",
      weightGsm: 190,
      stretch: "4-Way High Recovery",
      compression: "None",
      moistureWicking: true,
      breathabilityRating: 91,
      description: "Smooth mineral-matte weave engineered for all-day recovery and travel.",
    },
    washingInstructions: ["Cold gentle wash", "Hang dry; low steam optional"],
    colours: [
      {
        name: "Limestone",
        slug: "limestone",
        hex: "#B8B2A7",
        image: "/images/prod-w-pant-stone.jpg",
        hoverImage: "/images/prod-w-jacket-black.jpg",
      },
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-m-trouser-obsidian.jpg",
        hoverImage: "/images/prod-w-pant-stone.jpg",
      },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: makeVariants(
      "WF-W-BT-011",
      4690,
      undefined,
      [
        { name: "Limestone", slug: "limestone", hex: "#B8B2A7" },
        { name: "Obsidian", slug: "obsidian", hex: "#161616" },
      ],
      ["XS", "S", "M", "L", "XL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-w-pant-stone.jpg", alt: "Limestone Studio Commute Pant", colourSlug: "limestone" },
      { id: "m2", type: "image", url: "/images/prod-w-jacket-black.jpg", alt: "Styled with Architect Shell Jacket", colourSlug: "limestone" },
    ],
    sizeChart: STANDARD_WOMEN_CHART,
    inStock: true,
    isNewArrival: true,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: false,
    completeTheLookSlugs: ["architect-track-shell-jacket", "transit-matte-duffle-38l"],
    relatedSlugs: ["quiet-sculpt-high-rise-legging", "kinetic-tapered-tech-trouser"],
  },
  {
    id: "wf-p-012",
    slug: "studio-sculpt-espresso-bra",
    sku: "WF-W-BR-012",
    name: "Studio Sculpt Scoop Bra",
    subtitle: "Light–Medium Support · Mineral Espresso",
    gender: "women",
    category: "Sports Bras",
    categorySlug: "sports-bras",
    collection: "Espresso Capsule",
    collectionSlug: "espresso-capsule",
    activity: ["pilates", "studio", "recovery"],
    price: 2590,
    compareAtPrice: 2990,
    discountPercent: 13,
    currency: "INR",
    badges: ["Limited", "Sale"],
    fit: "Sculpt",
    fitNotes: "Gentle sculpting neckline tailored for low-to-medium impact movement.",
    modelInfo: "Model is 174 cm / 5'8\", wearing size S.",
    rating: 4.9,
    reviewCount: 61,
    description:
      "Clean scoop lines and wide supportive shoulder bands define our softest espresso bra, engineered to feel weightless through mindful mobility, Pilates, and long travel days.",
    highlights: [
      "Brushed cloud-soft interior edge binding",
      "Removable quick-dry modesty cups",
      "Zero bounce during core and studio flow",
    ],
    fabric: {
      name: "WF-INTERLOCK™ 240",
      composition: "72% Recycled Polyamide, 28% Lycra® Elastane",
      weightGsm: 240,
      stretch: "4-Way High Recovery",
      compression: "Light",
      moistureWicking: true,
      breathabilityRating: 95,
      description: "Feather-soft matte interlock with lasting shape retention.",
    },
    washingInstructions: ["Cold wash inside laundry bag", "Dry flat in shade"],
    colours: [
      {
        name: "Espresso",
        slug: "espresso",
        hex: "#463730",
        image: "/images/prod-w-bra-espresso.jpg",
        hoverImage: "/images/prod-w-set-espresso.jpg",
      },
      {
        name: "Obsidian",
        slug: "obsidian",
        hex: "#161616",
        image: "/images/prod-w-bra-black.jpg",
        hoverImage: "/images/prod-w-tank-black.jpg",
      },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: makeVariants(
      "WF-W-BR-012",
      2590,
      2990,
      [
        { name: "Espresso", slug: "espresso", hex: "#463730" },
        { name: "Obsidian", slug: "obsidian", hex: "#161616" },
      ],
      ["XS", "S", "M", "L", "XL"],
    ),
    media: [
      { id: "m1", type: "image", url: "/images/prod-w-bra-espresso.jpg", alt: "Studio Sculpt Scoop Bra in Espresso", colourSlug: "espresso" },
      { id: "m2", type: "image", url: "/images/prod-w-set-espresso.jpg", alt: "Styled with Espresso Leggings", colourSlug: "espresso" },
    ],
    sizeChart: STANDARD_WOMEN_CHART,
    inStock: true,
    isFeatured: false,
    supportsFittingAssistant: true,
    supportsVirtualTryOn: true,
    completeTheLookSlugs: ["quiet-sculpt-high-rise-legging"],
    relatedSlugs: ["poise-strappy-longline-bra", "espresso-studio-sculpt-set"],
  },
];

export const DEV_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: "ann-1",
    text: "Complimentary express shipping on orders above ₹3,999 — Use code QUIET10 for 10% off your first order",
    href: "/shop",
    code: "QUIET10",
  },
  {
    id: "ann-2",
    text: "New: Interactive AI Size Assistant with live body fit mapping — Find your exact WE FIVE fit",
    href: "/ai-size-assistant",
  },
  {
    id: "ann-3",
    text: "Espresso Studio Capsule — Limited restock available now",
    href: "/collections/women?collection=espresso-capsule",
  },
];

export const DEV_MEGA_MENU: MegaMenuItem[] = [
  {
    key: "women",
    label: "Women",
    href: "/collections/women",
    columns: [
      {
        title: "Shop by Category",
        links: [
          { label: "All Women's", href: "/collections/women" },
          { label: "Leggings", href: "/category/leggings?gender=women", badge: "Core" },
          { label: "Sports Bras", href: "/category/sports-bras?gender=women" },
          { label: "Tops & Tanks", href: "/category/tops?gender=women" },
          { label: "Outerwear", href: "/category/outerwear?gender=women", badge: "New" },
          { label: "Matching Sets", href: "/category/sets?gender=women" },
          { label: "Bottoms & Commute", href: "/category/bottoms?gender=women" },
        ],
      },
      {
        title: "Featured Capsules",
        links: [
          { label: "New Arrivals", href: "/shop?gender=women&sort=newest" },
          { label: "Best Sellers", href: "/shop?gender=women&sort=best_selling" },
          { label: "Sculpt Series", href: "/shop?gender=women&collection=sculpt" },
          { label: "Espresso Capsule", href: "/shop?gender=women&collection=espresso-capsule", badge: "Limited" },
        ],
      },
      {
        title: "By Activity",
        links: [
          { label: "Pilates & Mobility", href: "/shop?gender=women&activity=pilates" },
          { label: "Studio & Strength", href: "/shop?gender=women&activity=studio" },
          { label: "Running", href: "/shop?gender=women&activity=running" },
          { label: "Travel & Recovery", href: "/shop?gender=women&activity=recovery" },
        ],
      },
    ],
    featured: [
      {
        title: "Espresso Capsule",
        subtitle: "Sculpted warmth in matte interlock",
        image: "/images/prod-w-set-espresso.jpg",
        href: "/products/espresso-studio-sculpt-set",
      },
      {
        title: "Architect Outerwear",
        subtitle: "Minimal wind-blocking studio layers",
        image: "/images/prod-w-jacket-black.jpg",
        href: "/products/architect-track-shell-jacket",
      },
    ],
  },
  {
    key: "men",
    label: "Men",
    href: "/collections/men",
    columns: [
      {
        title: "Shop by Category",
        links: [
          { label: "All Men's", href: "/collections/men" },
          { label: "Outerwear & Pullovers", href: "/category/outerwear?gender=men", badge: "New" },
          { label: "Tech Trousers", href: "/category/bottoms?gender=men" },
          { label: "Running Shorts", href: "/category/shorts?gender=men", badge: "Core" },
        ],
      },
      {
        title: "Featured Capsules",
        links: [
          { label: "New Arrivals", href: "/shop?gender=men&sort=newest" },
          { label: "Best Sellers", href: "/shop?gender=men&sort=best_selling" },
          { label: "Concrete Collection", href: "/shop?gender=men&collection=concrete" },
          { label: "Pace Lab", href: "/shop?gender=men&collection=pace-lab" },
        ],
      },
      {
        title: "By Activity",
        links: [
          { label: "Running & Pace", href: "/shop?gender=men&activity=running" },
          { label: "Strength Training", href: "/shop?gender=men&activity=training" },
          { label: "Travel & Commute", href: "/shop?gender=men&activity=travel" },
        ],
      },
    ],
    featured: [
      {
        title: "Concrete Collection",
        subtitle: "Monolith Half-Zip in Limestone",
        image: "/images/prod-m-pullover-stone.jpg",
        href: "/products/monolith-half-zip-pullover",
      },
      {
        title: "Pace Lab",
        subtitle: "118g Strider Windbreaker",
        image: "/images/activity-run.jpg",
        href: "/products/strider-shell-windbreaker",
      },
    ],
  },
  {
    key: "accessories",
    label: "Accessories",
    href: "/category/bags",
    columns: [
      {
        title: "Carry & Transit",
        links: [
          { label: "Gym & Travel Duffles", href: "/category/bags", badge: "Core" },
          { label: "All Accessories", href: "/shop?gender=accessories" },
        ],
      },
      {
        title: "Tools & Services",
        links: [
          { label: "AI Size Assistant", href: "/ai-size-assistant", badge: "Beta" },
          { label: "Fabric Guide", href: "/fabric-guide" },
          { label: "Size Guide", href: "/size-guide" },
        ],
      },
    ],
    featured: [
      {
        title: "Transit Matte Duffle 38L",
        subtitle: "Recycled ballistic nylon utility",
        image: "/images/prod-acc-bag.jpg",
        href: "/products/transit-matte-duffle-38l",
      },
    ],
  },
];

export const DEV_HOMEPAGE: HomepagePayload = {
  hero: {
    id: "hero-primary",
    kicker: "AUTUMN / WINTER ARCHIVE · DROP 04",
    title: "Quiet Power Within.",
    subtitle:
      "Architectural technical sportswear engineered for composure in motion. Zero visual noise. Total structural support.",
    image: "/images/hero-main.jpg",
    primaryCta: { label: "Shop New Arrivals", href: "/shop?sort=newest" },
    secondaryCta: { label: "Explore AI Fit Guide", href: "/ai-size-assistant" },
  },
  secondaryBanners: [
    {
      id: "banner-espresso",
      kicker: "LIMITED STUDIO RELEASE",
      title: "The Espresso Capsule",
      subtitle: "Deep mineral-dyed Italian interlock tuned for Pilates, strength, and calm repetition.",
      image: "/images/hero-women.jpg",
      primaryCta: { label: "Shop Women's Capsule", href: "/collections/women?collection=espresso-capsule" },
      secondaryCta: { label: "Discover Fabric Tech", href: "/fabric-guide" },
    },
  ],
  featuredCollections: [
    {
      slug: "concrete",
      title: "Concrete Collection",
      subtitle: "Weather-shielded outer layers & tailored tech trousers",
      image: "/images/prod-m-pullover-stone.jpg",
      href: "/shop?collection=concrete",
      itemCount: 4,
    },
    {
      slug: "sculpt",
      title: "Sculpt Series",
      subtitle: "Zero-seam matte interlock essentials",
      image: "/images/prod-w-legging-black.jpg",
      href: "/shop?collection=sculpt",
      itemCount: 3,
    },
    {
      slug: "espresso-capsule",
      title: "Espresso Capsule",
      subtitle: "Tonal mineral warmth for mindful studio movement",
      image: "/images/prod-w-set-espresso.jpg",
      href: "/shop?collection=espresso-capsule",
      itemCount: 2,
    },
    {
      slug: "pace-lab",
      title: "Pace Lab",
      subtitle: "Featherweight running systems built under 120g",
      image: "/images/activity-run.jpg",
      href: "/shop?collection=pace-lab",
      itemCount: 2,
    },
  ],
  activities: [
    {
      slug: "running",
      name: "Running",
      description: "Ultralight shells & anti-chafe split shorts engineered for cadence.",
      image: "/images/activity-run.jpg",
      href: "/shop?activity=running",
    },
    {
      slug: "pilates",
      name: "Pilates & Mobility",
      description: "Second-skin matte compression with unrestricted spinal rotation.",
      image: "/images/prod-w-set-espresso.jpg",
      href: "/shop?activity=pilates",
    },
    {
      slug: "training",
      name: "Strength & Studio",
      description: "Stay-put waistbands and structured warm-up silhouettes.",
      image: "/images/prod-w-legging-black.jpg",
      href: "/shop?activity=training",
    },
    {
      slug: "travel",
      name: "Commute & Recovery",
      description: "Architectural woven layers and ballistic nylon transit bags.",
      image: "/images/prod-acc-bag.jpg",
      href: "/shop?activity=travel",
    },
  ],
  colourPalette: [
    { name: "Obsidian", slug: "obsidian", hex: "#161616", tagline: "Matte light-absorbing black" },
    { name: "Espresso", slug: "espresso", hex: "#463730", tagline: "Warm mineral studio brown" },
    { name: "Limestone", slug: "limestone", hex: "#B8B2A7", tagline: "Architectural raw stone neutral" },
  ],
  fabricHighlights: [
    {
      id: "fab-1",
      code: "WF-INTERLOCK™ 240",
      name: "Sculpting Double-Knit Interlock",
      summary: "Zero-sheen Italian recycled polyamide milled at 240 GSM for squat-proof poise and cool four-way snapback.",
      metrics: [
        { label: "Recovery", value: 96 },
        { label: "Breathability", value: 92 },
        { label: "Compression", value: 88 },
      ],
    },
    {
      id: "fab-2",
      code: "WF-SHIELD™ 165",
      name: "Weather-Shielded Matte Weave",
      summary: "Silent PFC-free water-repellent Japanese nylon designed for urban wind resistance without plastic crinkle.",
      metrics: [
        { label: "Wind Block", value: 94 },
        { label: "Mobility", value: 90 },
        { label: "Durability", value: 93 },
      ],
    },
    {
      id: "fab-3",
      code: "WF-AERO™ 68",
      name: "Featherweight Ripstop Shell",
      summary: "68 GSM micro-perforated technical shell engineered to disappear into its pocket on long dawn runs.",
      metrics: [
        { label: "Breathability", value: 97 },
        { label: "Lightness", value: 98 },
        { label: "Dry Speed", value: 95 },
      ],
    },
  ],
  brandStory: {
    kicker: "OUR PHILOSOPHY",
    title: "Discipline needs no volume.",
    paragraphs: [
      "WE FIVE was born from a simple conviction: serious athletic apparel should calm the eye and sharpen the mind. No loud slogans, no disposable neon trends — only architectural lines, custom-milled matte fabrics, and uncompromising anatomical fit.",
      "Every silhouette is wear-tested across 50+ training hours before entering our numbered archive, backed by our garment-level AI Size Assistant so your gear arrives feeling tailored from day one.",
    ],
    image: "/images/brand-story.jpg",
    stats: [
      { value: "72%", label: "Recycled Technical Yarns" },
      { value: "50+", label: "Wear-Test Hours / Style" },
      { value: "4.9", label: "Average Verified Rating" },
    ],
  },
  testimonials: [
    {
      id: "t-1",
      name: "Ananya Kapoor",
      role: "Pilates Instructor",
      city: "Mumbai",
      quote: "The Quiet Sculpt leggings genuinely stay invisible during movement—zero shiny sheen, zero waistband roll, and the espresso shade looks extraordinary in natural light.",
      productName: "Quiet Sculpt High-Rise Legging",
      rating: 5,
    },
    {
      id: "t-2",
      name: "Rohan Mehta",
      role: "Architect & Marathoner",
      city: "Bengaluru",
      quote: "Finally a sportswear label that respects restraint. The Monolith Half-Zip travels straight from airport security to an evening studio session without a single crease.",
      productName: "Monolith Half-Zip Pullover",
      rating: 5,
    },
    {
      id: "t-3",
      name: "Maya Nair",
      role: "Strength Coach",
      city: "Delhi",
      quote: "I used the AI Size Assistant before ordering and switched from M to S for a snugger studio feel. The zone breakdown on waist and hips matched the actual garment to the millimetre.",
      productName: "Espresso Studio Two-Piece Set",
      rating: 5,
    },
  ],
  socialGallery: [
    { id: "s1", handle: "@wefivesportswear", image: "/images/prod-w-legging-black.jpg", caption: "Quiet mornings. Sharp focus.", productTag: "Quiet Sculpt Legging", href: "/products/quiet-sculpt-high-rise-legging" },
    { id: "s2", handle: "@wefivesportswear", image: "/images/activity-run.jpg", caption: "05:30 concrete intervals.", productTag: "Strider Windbreaker", href: "/products/strider-shell-windbreaker" },
    { id: "s3", handle: "@wefivesportswear", image: "/images/prod-w-bra-black.jpg", caption: "Engineered cross-back tension.", productTag: "Poise Longline Bra", href: "/products/poise-strappy-longline-bra" },
    { id: "s4", handle: "@wefivesportswear", image: "/images/prod-acc-bag.jpg", caption: "Transit Matte 38L on limestone.", productTag: "Transit Matte Duffle", href: "/products/transit-matte-duffle-38l" },
  ],
  newArrivals: DEV_PRODUCTS.filter((p) => p.isNewArrival).slice(0, 4),
  bestSellers: DEV_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4),
  featuredProducts: DEV_PRODUCTS.filter((p) => p.isFeatured).slice(0, 6),
};

export const DEV_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Sizing & Fit",
    question: "How does the WE FIVE AI Size Assistant calculate my recommendation?",
    answer:
      "Your body measurements and preferred fit (Snug, Regular, or Relaxed) are submitted to our backend fitting engine and compared zone-by-zone against garment spec tables and fabric stretch recovery factors to score shoulders, chest, waist, and hips.",
  },
  {
    id: "faq-2",
    category: "Orders & Shipping",
    question: "Do you offer complimentary shipping?",
    answer:
      "Yes. All orders above ₹3,999 qualify for complimentary express delivery across India. Orders below ₹3,999 carry a flat ₹199 shipping fee.",
  },
  {
    id: "faq-3",
    category: "Returns & Exchanges",
    question: "What is your return and size exchange window?",
    answer:
      "Unworn items with original tags attached may be returned or exchanged within 30 days of delivery. Size exchanges are prioritized and free of charge.",
  },
  {
    id: "faq-4",
    category: "Fabrics & Care",
    question: "Why should I avoid fabric softeners on WE FIVE technical wear?",
    answer:
      "Fabric softeners coat synthetic micro-fibres, blocking moisture-wicking channels and breaking down four-way elastane recovery. Always wash cold and line dry in shade.",
  },
  {
    id: "faq-5",
    category: "Membership",
    question: "How do WE FIVE Loyalty Points work?",
    answer:
      "Every ₹100 spent earns 10 Quiet Points (15 for Apex members). Points unlock early archive drop access, complimentary tailoring, and checkout redemption vouchers.",
  },
];

export const DEV_REVIEWS: Record<string, ProductReview[]> = {
  "quiet-sculpt-high-rise-legging": [
    {
      id: "r1",
      author: "Ananya K.",
      verified: true,
      rating: 5,
      title: "Zero roll, complete matte perfection",
      comment: "Wore these through a 60-minute reformer class followed by a client meeting. They never budge at the waist and have none of that synthetic shine.",
      sizePurchased: "S",
      fitFeedback: "True to Size",
      createdAt: "2026-11-12",
      helpfulCount: 24,
    },
    {
      id: "r2",
      author: "Diya M.",
      verified: true,
      rating: 5,
      title: "The espresso tone is stunning",
      comment: "Bought Obsidian first and returned for Espresso immediately. Compression feels architectural and calming.",
      sizePurchased: "M",
      fitFeedback: "True to Size",
      createdAt: "2026-11-28",
      helpfulCount: 15,
    },
  ],
};

export const DEV_GARMENT_FITS: GarmentFitProfile[] = [
  {
    productId: "wf-p-001",
    productSlug: "quiet-sculpt-high-rise-legging",
    productName: "Quiet Sculpt High-Rise Legging",
    gender: "women",
    category: "Leggings",
    fit: "Sculpt",
    stretchLabel: "High Recovery 4-Way Stretch (+8 cm allowance)",
    fabricNote: "WF-INTERLOCK™ 240 hugs securely without digging into the hip crest.",
    image: "/images/prod-w-legging-black.jpg",
    categorySlug: "leggings",
    supportsVirtualTryOn: true,
    sizes: [
      { size: "XS", shoulderCm: 36, chestCm: 80, waistCm: 63, hipCm: 88, lengthCm: 88 },
      { size: "S", shoulderCm: 38, chestCm: 86, waistCm: 69, hipCm: 94, lengthCm: 90 },
      { size: "M", shoulderCm: 40, chestCm: 93, waistCm: 75, hipCm: 101, lengthCm: 92 },
      { size: "L", shoulderCm: 42, chestCm: 101, waistCm: 83, hipCm: 109, lengthCm: 94 },
      { size: "XL", shoulderCm: 44, chestCm: 109, waistCm: 91, hipCm: 117, lengthCm: 95 },
    ],
  },
  {
    productId: "wf-p-002",
    productSlug: "poise-strappy-longline-bra",
    productName: "Poise Strappy Longline Bra",
    gender: "women",
    category: "Sports Bras",
    fit: "Compression",
    stretchLabel: "Medium-High Compression (+5 cm allowance)",
    fabricNote: "Longline ribcage band stabilises without pinching during studio flow.",
    image: "/images/prod-w-bra-black.jpg",
    categorySlug: "sports-bras",
    supportsVirtualTryOn: true,
    sizes: [
      { size: "XS", shoulderCm: 35, chestCm: 79, waistCm: 63, hipCm: 87, lengthCm: 31 },
      { size: "S", shoulderCm: 37, chestCm: 85, waistCm: 69, hipCm: 93, lengthCm: 32 },
      { size: "M", shoulderCm: 39, chestCm: 92, waistCm: 75, hipCm: 100, lengthCm: 33 },
      { size: "L", shoulderCm: 41, chestCm: 99, waistCm: 82, hipCm: 107, lengthCm: 34 },
      { size: "XL", shoulderCm: 43, chestCm: 107, waistCm: 90, hipCm: 115, lengthCm: 35 },
    ],
  },
  {
    productId: "wf-p-004",
    productSlug: "monolith-half-zip-pullover",
    productName: "Monolith Half-Zip Pullover",
    gender: "men",
    category: "Outerwear",
    fit: "Relaxed",
    stretchLabel: "Woven 4-Way Medium Stretch (+4 cm ease)",
    fabricNote: "Engineered with architectural shoulder drop for crisp layering over base tees.",
    image: "/images/prod-m-pullover-stone.jpg",
    categorySlug: "outerwear",
    supportsVirtualTryOn: false,
    sizes: [
      { size: "S", shoulderCm: 44, chestCm: 94, waistCm: 79, hipCm: 94, lengthCm: 68 },
      { size: "M", shoulderCm: 46, chestCm: 100, waistCm: 85, hipCm: 100, lengthCm: 70 },
      { size: "L", shoulderCm: 48, chestCm: 106, waistCm: 91, hipCm: 106, lengthCm: 72 },
      { size: "XL", shoulderCm: 50, chestCm: 113, waistCm: 98, hipCm: 113, lengthCm: 74 },
      { size: "XXL", shoulderCm: 52, chestCm: 120, waistCm: 105, hipCm: 120, lengthCm: 76 },
    ],
  },
  {
    productId: "wf-p-006",
    productSlug: "architect-track-shell-jacket",
    productName: "Architect Track Shell Jacket",
    gender: "women",
    category: "Outerwear",
    fit: "Fitted",
    stretchLabel: "Woven 4-Way Stretch (+3 cm ease)",
    fabricNote: "Clean raglan shoulder designed to frame close over fitted studio tanks.",
    image: "/images/prod-w-jacket-black.jpg",
    categorySlug: "outerwear",
    supportsVirtualTryOn: true,
    sizes: [
      { size: "XS", shoulderCm: 37, chestCm: 82, waistCm: 66, hipCm: 90, lengthCm: 58 },
      { size: "S", shoulderCm: 39, chestCm: 88, waistCm: 72, hipCm: 96, lengthCm: 60 },
      { size: "M", shoulderCm: 41, chestCm: 95, waistCm: 78, hipCm: 103, lengthCm: 62 },
      { size: "L", shoulderCm: 43, chestCm: 102, waistCm: 85, hipCm: 110, lengthCm: 64 },
      { size: "XL", shoulderCm: 45, chestCm: 110, waistCm: 93, hipCm: 118, lengthCm: 65 },
    ],
  },
  {
    productId: "wf-p-007",
    productSlug: "strider-shell-windbreaker",
    productName: "Strider Ultralight Windbreaker",
    gender: "men",
    category: "Outerwear",
    fit: "Fitted",
    stretchLabel: "Mechanical 2-Way Ripstop (+2 cm ease)",
    fabricNote: "Non-stretch ultralight shell — size up if wearing over a heavy hoodie.",
    image: "/images/prod-m-windbreaker.jpg",
    categorySlug: "outerwear",
    supportsVirtualTryOn: false,
    sizes: [
      { size: "S", shoulderCm: 43.5, chestCm: 93, waistCm: 78, hipCm: 93, lengthCm: 69 },
      { size: "M", shoulderCm: 45.5, chestCm: 99, waistCm: 84, hipCm: 99, lengthCm: 71 },
      { size: "L", shoulderCm: 47.5, chestCm: 105, waistCm: 90, hipCm: 105, lengthCm: 73 },
      { size: "XL", shoulderCm: 49.5, chestCm: 112, waistCm: 97, hipCm: 112, lengthCm: 75 },
      { size: "XXL", shoulderCm: 51.5, chestCm: 119, waistCm: 104, hipCm: 119, lengthCm: 77 },
    ],
  },
];

export function queryDevProducts(filters: ProductFiltersState): {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} {
  let list = [...DEV_PRODUCTS];

  if (filters.gender && filters.gender !== "all") {
    list = list.filter((p) => p.gender === filters.gender);
  }
  if (filters.category) {
    const cat = filters.category.toLowerCase();
    list = list.filter((p) => p.categorySlug === cat || p.category.toLowerCase() === cat);
  }
  if (filters.collection) {
    const col = filters.collection.toLowerCase();
    list = list.filter((p) => p.collectionSlug === col);
  }
  if (filters.activity) {
    const act = filters.activity.toLowerCase();
    list = list.filter((p) => p.activity.includes(act));
  }
  if (filters.colour) {
    const col = filters.colour.toLowerCase();
    list = list.filter((p) => p.colours.some((c) => c.slug === col));
  }
  if (filters.size) {
    const sz = filters.size.toUpperCase();
    list = list.filter((p) => p.sizes.includes(sz as GarmentSize));
  }
  if (filters.fit) {
    const fit = filters.fit.toLowerCase();
    list = list.filter((p) => p.fit.toLowerCase() === fit);
  }
  if (typeof filters.minPrice === "number") {
    list = list.filter((p) => p.price >= filters.minPrice!);
  }
  if (typeof filters.maxPrice === "number") {
    list = list.filter((p) => p.price <= filters.maxPrice!);
  }
  if (filters.inStock) {
    list = list.filter((p) => p.inStock);
  }
  if (filters.badge) {
    const b = filters.badge.toLowerCase();
    list = list.filter((p) => p.badges.some((item) => item.toLowerCase() === b));
  }
  if (filters.q) {
    const q = filters.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }

  switch (filters.sort) {
    case "price_asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "newest":
      list.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
      break;
    case "best_selling":
      list.sort((a, b) => b.reviewCount - a.reviewCount);
      break;
    default:
      list.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
      break;
  }

  const page = Math.max(1, filters.page || 1);
  const limit = Math.max(1, filters.limit || 12);
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;

  return {
    items: list.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages,
  };
}

export function getDevFilterOptions(): AvailableFilterOptions {
  const prices = DEV_PRODUCTS.map((p) => p.price);
  const countBy = (arr: string[]) =>
    arr.reduce<Record<string, number>>((acc, val) => {
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    }, {});

  const genderCounts = countBy(DEV_PRODUCTS.map((p) => p.gender));
  const categoryCounts = countBy(DEV_PRODUCTS.map((p) => p.categorySlug));
  const fitCounts = countBy(DEV_PRODUCTS.map((p) => p.fit));

  const colourMap = new Map<string, { name: string; slug: string; hex: string; count: number }>();
  const sizeCounts: Record<string, number> = {};

  for (const p of DEV_PRODUCTS) {
    for (const c of p.colours) {
      const existing = colourMap.get(c.slug);
      if (existing) existing.count += 1;
      else colourMap.set(c.slug, { ...c, count: 1 });
    }
    for (const s of p.sizes) {
      sizeCounts[s] = (sizeCounts[s] || 0) + 1;
    }
  }

  const orderedSizes: GarmentSize[] = ["XS", "S", "M", "L", "XL", "XXL", "ONE SIZE"];

  return {
    genders: [
      { label: "Women", value: "women", count: genderCounts.women || 0 },
      { label: "Men", value: "men", count: genderCounts.men || 0 },
      { label: "Accessories", value: "accessories", count: genderCounts.accessories || 0 },
    ],
    categories: [
      { label: "Leggings", value: "leggings", count: categoryCounts.leggings || 0 },
      { label: "Sports Bras", value: "sports-bras", count: categoryCounts["sports-bras"] || 0 },
      { label: "Tops & Tanks", value: "tops", count: categoryCounts.tops || 0 },
      { label: "Sets", value: "sets", count: categoryCounts.sets || 0 },
      { label: "Outerwear", value: "outerwear", count: categoryCounts.outerwear || 0 },
      { label: "Bottoms", value: "bottoms", count: categoryCounts.bottoms || 0 },
      { label: "Shorts", value: "shorts", count: categoryCounts.shorts || 0 },
      { label: "Bags", value: "bags", count: categoryCounts.bags || 0 },
    ].filter((c) => c.count > 0),
    colours: Array.from(colourMap.values()),
    sizes: orderedSizes
      .filter((s) => sizeCounts[s])
      .map((s) => ({ value: s, count: sizeCounts[s] })),
    fits: (["Sculpt", "Compression", "Fitted", "Relaxed"] as const)
      .filter((f) => fitCounts[f])
      .map((f) => ({ value: f, count: fitCounts[f] })),
    priceRange: {
      min: Math.min(...prices),
      max: Math.max(...prices),
    },
  };
}

/**
 * Preview-only fitting engine simulation placed strictly inside the temporary
 * development adapter so UI components contain ZERO fitting math.
 * Production calculates this exclusively inside Express + MySQL.
 */
function classifyDelta(deltaCm: number, preferenceOffset: number): FitZoneStatus {
  const adjusted = deltaCm - preferenceOffset;
  if (adjusted <= -7) return "too_tight";
  if (adjusted <= -2.5) return "tight";
  if (adjusted <= 3.5) return "just_right";
  if (adjusted <= 8.5) return "slightly_loose";
  return "too_loose";
}

function zoneNote(zone: string, status: FitZoneStatus): string {
  switch (status) {
    case "too_tight":
      return `Noticeable restriction across the ${zone}. Consider sizing up.`;
    case "tight":
      return `Close athletic hold at the ${zone}; suited to high compression preference.`;
    case "just_right":
      return `Balanced architectural ease across the ${zone}.`;
    case "slightly_loose":
      return `Relaxed room around the ${zone} for layering or comfort.`;
    case "too_loose":
      return `Excess volume around the ${zone}. Consider sizing down.`;
  }
}

export function previewFittingRecommendation(
  req: FittingRecommendationRequest,
): FittingRecommendationResponse {
  const profile =
    DEV_GARMENT_FITS.find((g) => g.productId === req.productId) || DEV_GARMENT_FITS[0];

  const toCm = (v: number) => (req.unit === "in" ? inToCm(v) : v);
  const chestCm = toCm(req.measurements.chest);
  const waistCm = toCm(req.measurements.waist);
  const hipCm = toCm(req.measurements.hip);
  const shoulderCm = toCm(req.measurements.shoulder);

  const prefOffset =
    req.preferredFit === "snug" ? -2.2 : req.preferredFit === "relaxed" ? 3.2 : 0;

  const evaluations: SizeRecommendationEntry[] = profile.sizes.map((row) => {
    const baseZones: ZoneFitResult[] = [
      {
        zone: "shoulders",
        label: "Shoulders",
        deltaCm: Math.round((row.shoulderCm - shoulderCm) * 10) / 10,
        status: classifyDelta(row.shoulderCm - shoulderCm, prefOffset * 0.45),
        note: "",
      },
      {
        zone: "chest",
        label: "Chest",
        deltaCm: Math.round((row.chestCm - chestCm) * 10) / 10,
        status: classifyDelta(row.chestCm - chestCm, prefOffset),
        note: "",
      },
      {
        zone: "waist",
        label: "Waist",
        deltaCm: Math.round((row.waistCm - waistCm) * 10) / 10,
        status: classifyDelta(row.waistCm - waistCm, prefOffset),
        note: "",
      },
      {
        zone: "hips",
        label: "Hips",
        deltaCm: Math.round((row.hipCm - hipCm) * 10) / 10,
        status: classifyDelta(row.hipCm - hipCm, prefOffset),
        note: "",
      },
    ];
    const zones: ZoneFitResult[] = baseZones.map((z) => ({
      ...z,
      note: zoneNote(z.label.toLowerCase(), z.status),
    }));

    const penalty = zones.reduce((acc, z) => acc + Math.abs(z.deltaCm - prefOffset), 0);
    const matchScore = Math.max(38, Math.min(99, Math.round(100 - penalty * 2.4)));
    const avgDelta = zones.reduce((acc, z) => acc + z.deltaCm, 0) / zones.length;
    const overallStatus = classifyDelta(avgDelta, prefOffset);

    return {
      size: row.size,
      overallStatus,
      matchScore,
      zones,
    };
  });

  const best = [...evaluations].sort((a, b) => b.matchScore - a.matchScore)[0];

  return {
    productId: profile.productId,
    recommendedSize: best.size,
    confidence: Math.min(96, Math.max(72, best.matchScore - 2)),
    summary: `Preview recommendation: Size ${best.size} aligns best with your ${req.preferredFit} preference for ${profile.productName}. Connect Express API at localhost:5000 for live garment-grading calculation.`,
    sizeEvaluations: evaluations,
    source: "preview_adapter",
    calculatedAt: new Date().toISOString(),
  };
}

export const DEV_SAMPLE_CUSTOMER: CustomerProfile = {
  id: "cust-preview-001",
  firstName: "Aarav",
  lastName: "Verma",
  email: "aarav@wefivedemo.com",
  phone: "+91 98200 11223",
  genderPreference: "all",
  memberSince: "2026-04-14",
  tier: "Apex",
  loyaltyPoints: 2450,
};

export const DEV_SAMPLE_ADDRESSES: CustomerAddress[] = [
  {
    id: "addr-1",
    label: "Home · Bandra West",
    fullName: "Aarav Verma",
    phone: "+91 98200 11223",
    line1: "402, Limestone Residency, Pali Hill",
    line2: "Near Carter Road Promenade",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
    country: "India",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Studio · BKC",
    fullName: "Aarav Verma",
    phone: "+91 98200 11223",
    line1: "Level 7, One BKC, G Block",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400051",
    country: "India",
    isDefault: false,
  },
];

export const DEV_SAMPLE_ORDERS: OrderRecord[] = [
  {
    orderNumber: "WF-2026-1048",
    createdAt: "2026-12-09T09:15:00Z",
    status: "Shipped",
    paymentMethod: "UPI",
    paymentStatus: "Demo Simulated",
    items: [
      {
        productId: "wf-p-004",
        productSlug: "monolith-half-zip-pullover",
        name: "Monolith Half-Zip Pullover",
        image: "/images/prod-m-pullover-stone.jpg",
        colourName: "Limestone",
        size: "L",
        quantity: 1,
        unitPrice: 5890,
      },
      {
        productId: "wf-p-005",
        productSlug: "kinetic-tapered-tech-trouser",
        name: "Kinetic Tapered Tech Trouser",
        image: "/images/prod-m-trouser-obsidian.jpg",
        colourName: "Obsidian",
        size: "M",
        quantity: 1,
        unitPrice: 4990,
      },
    ],
    subtotal: 10880,
    discountAmount: 1088,
    shippingFee: 0,
    taxAmount: 1175,
    total: 10967,
    shippingAddress: {
      fullName: "Aarav Verma",
      phone: "+91 98200 11223",
      line1: "402, Limestone Residency, Pali Hill",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
      country: "India",
    },
    deliveryMethodName: "Express Air Courier (2–3 business days)",
    trackingCode: "WFTRK908214IN",
    estimatedDelivery: "2026-12-21",
    timeline: [
      { label: "Order Confirmed", description: "Order registered for preview workflow", timestamp: "9 Dec, 09:15 AM", completed: true },
      { label: "Packed at Studio Hub", description: "Garments inspected & placed in cotton dust bags", timestamp: "10 Dec, 02:40 PM", completed: true },
      { label: "In Transit", description: "Departed Mumbai Central Sort Facility", timestamp: "11 Dec, 07:12 PM", completed: true },
      { label: "Out for Delivery", description: "Scheduled for doorstep handoff", timestamp: "Expected 21 Dec", completed: false },
    ],
    persistedToBackend: false,
  },
];

export const DEV_SAMPLE_RETURNS: ReturnRequestRecord[] = [
  {
    id: "RET-901",
    orderNumber: "WF-2026-0982",
    type: "Exchange",
    itemName: "Quiet Sculpt High-Rise Legging (Obsidian · M → S)",
    reason: "Prefer snugger studio compression",
    status: "Approved",
    exchangeSize: "S",
    createdAt: "2026-11-26",
  },
];

export const DEV_SAMPLE_LOYALTY: LoyaltyTransaction[] = [
  { id: "l1", description: "Order WF-2026-1048 — Apex 1.5x Earn", points: 1450, type: "earned", date: "2026-12-09" },
  { id: "l2", description: "Completed AI Fit Profile Bonus", points: 300, type: "earned", date: "2026-11-18" },
  { id: "l3", description: "Redeemed ₹500 Studio Voucher", points: -500, type: "redeemed", date: "2026-10-30" },
  { id: "l4", description: "Founding Member Welcome Credit", points: 1200, type: "earned", date: "2026-04-14" },
];

export const DEV_SAMPLE_NOTIFICATIONS: AccountNotification[] = [
  {
    id: "n1",
    title: "Your parcel is in transit",
    message: "Order WF-2026-1048 departed Mumbai Hub — expected delivery 21 Dec.",
    date: "2026-12-11",
    read: false,
    category: "order",
  },
  {
    id: "n2",
    title: "Early access unlocked: Espresso Capsule",
    message: "As an Apex member, you have 24-hour priority access to Drop 04 restocks.",
    date: "2026-12-08",
    read: false,
    category: "drop",
  },
  {
    id: "n3",
    title: "AI Fit Profile saved",
    message: "Your body measurement profile is ready for instant garment comparisons.",
    date: "2026-11-18",
    read: true,
    category: "fit",
  },
];

export const DEV_SAMPLE_MEASUREMENTS: BodyMeasurements = {
  height: 178,
  weight: 74,
  chest: 99,
  waist: 82,
  hip: 98,
  shoulder: 46,
};
