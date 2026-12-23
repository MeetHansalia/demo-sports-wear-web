export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: ApiMeta;
  /** True only when returned by the clearly isolated preview adapter */
  __adapterMode?: "preview";
}

export interface ApiErrorShape {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export type Gender = "women" | "men" | "unisex" | "accessories";
export type ProductBadge =
  | "New Arrival"
  | "Best Seller"
  | "Limited"
  | "Core"
  | "Sale";
export type FitType = "Compression" | "Sculpt" | "Fitted" | "Relaxed" | "Oversized";
export type GarmentSize = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "ONE SIZE";

export interface ProductColourOption {
  name: string;
  slug: string;
  hex: string;
  image: string;
  hoverImage?: string;
}

export interface ProductMedia {
  id: string;
  type: "image" | "video";
  url: string;
  alt: string;
  colourSlug?: string;
  poster?: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  colourName: string;
  colourSlug: string;
  colourHex: string;
  size: GarmentSize;
  stock: number;
  price: number;
  compareAtPrice?: number;
}

export interface FabricSpec {
  name: string;
  composition: string;
  weightGsm: number;
  stretch: "4-Way High Recovery" | "4-Way Medium" | "Mechanical 2-Way" | "Structured";
  compression: "Light" | "Medium" | "High" | "None";
  moistureWicking: boolean;
  breathabilityRating: number;
  description: string;
}

export interface SizeChartRow {
  size: GarmentSize;
  chestCm: string;
  waistCm: string;
  hipCm: string;
  shoulderCm?: string;
  inseamCm?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  gender: Gender;
  category: string;
  categorySlug: string;
  collection: string;
  collectionSlug: string;
  activity: string[];
  price: number;
  compareAtPrice?: number;
  discountPercent?: number;
  currency: "INR" | "USD";
  badges: ProductBadge[];
  fit: FitType;
  fitNotes: string;
  modelInfo: string;
  rating: number;
  reviewCount: number;
  description: string;
  highlights: string[];
  fabric: FabricSpec;
  washingInstructions: string[];
  colours: ProductColourOption[];
  sizes: GarmentSize[];
  variants: ProductVariant[];
  media: ProductMedia[];
  sizeChart: SizeChartRow[];
  inStock: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  supportsFittingAssistant?: boolean;
  supportsVirtualTryOn?: boolean;
  completeTheLookSlugs?: string[];
  relatedSlugs?: string[];
}

export interface ProductFiltersState {
  gender?: string;
  category?: string;
  collection?: string;
  activity?: string;
  colour?: string;
  size?: string;
  fit?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  badge?: string;
  q?: string;
  sort?: "featured" | "newest" | "price_asc" | "price_desc" | "best_selling";
  page?: number;
  limit?: number;
}

export interface AvailableFilterOptions {
  genders: { label: string; value: string; count: number }[];
  categories: { label: string; value: string; count: number }[];
  colours: { name: string; slug: string; hex: string; count: number }[];
  sizes: { value: GarmentSize; count: number }[];
  fits: { value: FitType; count: number }[];
  priceRange: { min: number; max: number };
}

export interface ProductReview {
  id: string;
  author: string;
  verified: boolean;
  rating: number;
  title: string;
  comment: string;
  sizePurchased: GarmentSize;
  fitFeedback: "Runs Small" | "True to Size" | "Runs Large";
  createdAt: string;
  helpfulCount: number;
}

export interface AnnouncementItem {
  id: string;
  text: string;
  href?: string;
  code?: string;
}

export interface MegaMenuColumn {
  title: string;
  links: { label: string; href: string; badge?: string }[];
}

export interface MegaMenuItem {
  key: string;
  label: string;
  href: string;
  columns: MegaMenuColumn[];
  featured: { title: string; subtitle: string; image: string; href: string }[];
}

export interface HeroBanner {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  image: string;
  mobileImage?: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}

export interface CollectionCard {
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
  itemCount: number;
}

export interface ActivityTile {
  slug: string;
  name: string;
  description: string;
  image: string;
  href: string;
}

export interface ColourTile {
  name: string;
  slug: string;
  hex: string;
  tagline: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  city: string;
  quote: string;
  productName: string;
  rating: number;
}

export interface SocialPost {
  id: string;
  handle: string;
  image: string;
  caption: string;
  productTag: string;
  href: string;
}

export interface HomepagePayload {
  hero: HeroBanner;
  secondaryBanners: HeroBanner[];
  featuredCollections: CollectionCard[];
  activities: ActivityTile[];
  colourPalette: ColourTile[];
  fabricHighlights: {
    id: string;
    code: string;
    name: string;
    summary: string;
    metrics: { label: string; value: number }[];
  }[];
  brandStory: {
    kicker: string;
    title: string;
    paragraphs: string[];
    image: string;
    stats: { value: string; label: string }[];
  };
  testimonials: Testimonial[];
  socialGallery: SocialPost[];
  newArrivals: Product[];
  bestSellers: Product[];
  featuredProducts: Product[];
}

export interface FaqItem {
  id: string;
  category: "Orders & Shipping" | "Sizing & Fit" | "Returns & Exchanges" | "Fabrics & Care" | "Membership";
  question: string;
  answer: string;
}

/* ---------- Cart ---------- */

export interface CartItem {
  id: string;
  productId: string;
  productSlug: string;
  variantId: string;
  sku: string;
  name: string;
  image: string;
  colourName: string;
  colourSlug: string;
  colourHex: string;
  size: GarmentSize;
  availableSizes: GarmentSize[];
  availableColours: { name: string; slug: string; hex: string }[];
  unitPrice: number;
  compareAtPrice?: number;
  quantity: number;
  maxStock: number;
}

export interface CartSummary {
  items: CartItem[];
  couponCode: string | null;
  couponDescription?: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  freeShippingThreshold: number;
  taxAmount: number;
  taxRatePercent: number;
  total: number;
  itemCount: number;
  currency: "INR";
  syncedWithBackend: boolean;
}

/* ---------- Fitting & AI Size Assistant ---------- */

export type MeasurementUnit = "cm" | "in";
export type PreferredFit = "snug" | "regular" | "relaxed";
export type FitZoneStatus =
  | "too_tight"
  | "tight"
  | "just_right"
  | "slightly_loose"
  | "too_loose";

export interface BodyMeasurements {
  height: number;
  weight: number; // kg or lbs depending on unit toggle label
  chest: number;
  waist: number;
  hip: number;
  shoulder: number;
}

export interface GarmentMeasurementRow {
  size: GarmentSize;
  shoulderCm: number;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  lengthCm: number;
}

export interface GarmentFitProfile {
  productId: string;
  productSlug: string;
  productName: string;
  gender: Gender;
  category: string;
  fit: FitType;
  stretchLabel: string;
  fabricNote: string;
  image: string;
  categorySlug?: string;
  supportsVirtualTryOn?: boolean;
  sizes: GarmentMeasurementRow[];
}

export interface ZoneFitResult {
  zone: "shoulders" | "chest" | "waist" | "hips";
  label: string;
  status: FitZoneStatus;
  deltaCm: number;
  note: string;
}

export interface SizeRecommendationEntry {
  size: GarmentSize;
  overallStatus: FitZoneStatus;
  matchScore: number; // 0-100
  zones: ZoneFitResult[];
}

export interface FittingRecommendationRequest {
  productId: string;
  unit: MeasurementUnit;
  preferredFit: PreferredFit;
  measurements: BodyMeasurements;
}

export interface FittingRecommendationResponse {
  productId: string;
  recommendedSize: GarmentSize;
  confidence: number;
  summary: string;
  sizeEvaluations: SizeRecommendationEntry[];
  source: "backend_api" | "preview_adapter";
  calculatedAt: string;
}

export interface VirtualTryOnStatus {
  jobId?: string;
  status: "idle" | "queued" | "processing" | "completed" | "integration_pending" | "failed";
  provider: "FASHN VTON v1.5";
  message: string;
  resultImageUrl?: string;
}

export interface TryOnEngineStatus {
  ready: boolean;
  loading: boolean;
  device: string;
  cuda: boolean;
  message: string;
}

/* ---------- Customer, Orders & Loyalty ---------- */

export interface CustomerProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  genderPreference?: "women" | "men" | "all";
  memberSince: string;
  tier: "Founding" | "Core" | "Apex" | "Private";
  loyaltyPoints: number;
}

export interface CustomerAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
}

export interface OrderTimelineEvent {
  label: string;
  description: string;
  timestamp: string;
  completed: boolean;
}

export interface OrderItem {
  productId: string;
  productSlug: string;
  name: string;
  image: string;
  colourName: string;
  size: GarmentSize;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  status: "Pending Payment" | "Confirmed" | "Packed" | "Shipped" | "Out for Delivery" | "Delivered" | "Cancelled" | "Preview Only";
  paymentMethod: "COD" | "RAZORPAY" | "UPI" | "CARD" | "NETBANKING" | "WALLET";
  paymentStatus: "Pending" | "Paid" | "Demo Simulated";
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  taxAmount: number;
  total: number;
  shippingAddress: Omit<CustomerAddress, "id" | "isDefault" | "label">;
  deliveryMethodName: string;
  trackingCode?: string;
  estimatedDelivery: string;
  timeline: OrderTimelineEvent[];
  persistedToBackend: boolean;
}

export interface ReturnRequestRecord {
  id: string;
  orderNumber: string;
  type: "Return" | "Exchange";
  itemName: string;
  reason: string;
  status: "Requested" | "Approved" | "Picked Up" | "Refunded" | "Exchanged";
  refundAmount?: number;
  exchangeSize?: GarmentSize;
  createdAt: string;
}

export interface LoyaltyTransaction {
  id: string;
  description: string;
  points: number;
  type: "earned" | "redeemed";
  date: string;
}

export interface AccountNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  category: "order" | "drop" | "reward" | "fit";
}
