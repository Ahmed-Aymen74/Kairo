export type Locale = "en" | "ar";
export type UserRole = "customer" | "staff" | "admin";
export type ProductStatus = "draft" | "active" | "archived";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";
export type PaymentMethod = "cod" | "card" | "wallet" | "instapay";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type CouponType = "percent" | "fixed";
export type ReturnStatus = "requested" | "approved" | "rejected" | "completed";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  passwordHash: string;
  role: UserRole;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  loyaltyPoints: number;
  notifyDrops: boolean;
  notifyOrders: boolean;
  notifyMarketing: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  loyaltyPoints: number;
  notifyDrops: boolean;
  notifyOrders: boolean;
  notifyMarketing: boolean;
  createdAt: string;
}

export interface SessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  device: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AddressRecord {
  id: string;
  userId: string;
  label?: string;
  governorate: string;
  city: string;
  street: string;
  building: string;
  phone: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRecord {
  id: string;
  nameEn: string;
  nameAr: string;
  slug: string;
  parentId?: string | null;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariantRecord {
  id: string;
  productId: string;
  size: string;
  color: string;
  colorHex: string;
  sku: string;
  price: number; // piasters
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImageRecord {
  id: string;
  productId: string;
  color?: string | null;
  url: string;
  altText: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRecord {
  id: string;
  categoryId: string;
  nameEn: string;
  nameAr: string;
  slug: string;
  descriptionEn: string;
  descriptionAr: string;
  fabricEn?: string;
  fabricAr?: string;
  fitNoteEn?: string;
  fitNoteAr?: string;
  basePrice: number; // piasters
  status: ProductStatus;
  featured: boolean;
  bestseller: boolean;
  dropTag?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductWithDetails extends ProductRecord {
  category?: CategoryRecord;
  variants: ProductVariantRecord[];
  images: ProductImageRecord[];
  avgRating: number;
  reviewCount: number;
}

export interface CartRecord {
  id: string;
  userId?: string | null;
  guestToken?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemRecord {
  id: string;
  cartId: string;
  variantId: string;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemView {
  id: string;
  variantId: string;
  productId: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  imageUrl: string;
  size: string;
  color: string;
  colorHex: string;
  sku: string;
  unitPrice: number;
  stock: number;
  quantity: number;
}

export interface WishlistItemRecord {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CouponRecord {
  id: string;
  code: string;
  type: CouponType;
  value: number; // percent (1-100) or piasters
  minOrder: number; // piasters
  usageLimit?: number | null;
  usedCount: number;
  startsAt: string;
  endsAt: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressSnapshot {
  fullName: string;
  phone: string;
  governorate: string;
  city: string;
  street: string;
  building: string;
}

export interface OrderItemRecord {
  id: string;
  orderId: string;
  variantId: string;
  productId: string;
  nameSnapshot: string;
  skuSnapshot: string;
  size: string;
  color: string;
  imageUrl: string;
  unitPrice: number; // piasters
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  method: PaymentMethod;
  providerReference?: string | null;
  amount: number; // piasters
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ShipmentRecord {
  id: string;
  orderId: string;
  courier: string;
  trackingNumber?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReturnRecord {
  id: string;
  orderItemId: string;
  orderNumber: string;
  userId?: string | null;
  reason: string;
  status: ReturnStatus;
  refundAmount: number; // piasters
  createdAt: string;
  updatedAt: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId?: string | null;
  email: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  addressSnapshot: AddressSnapshot;
  couponId?: string | null;
  couponCode?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderWithDetails extends OrderRecord {
  items: OrderItemRecord[];
  payments: PaymentRecord[];
  shipments: ShipmentRecord[];
}

export interface ShippingZoneRecord {
  id: string;
  governorate: string;
  governorateAr: string;
  fee: number; // piasters
  estimatedDays: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewRecord {
  id: string;
  userId: string;
  userName: string;
  productId: string;
  rating: number;
  comment: string;
  photoUrl?: string | null;
  approved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  consentAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockAlertRecord {
  id: string;
  variantId: string;
  email: string;
  notifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId?: string | null;
  actorName?: string;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface DropRecord {
  id: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  slug: string;
  releaseAt: string;
  imageUrl: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BannerRecord {
  id: string;
  textEn: string;
  textAr: string;
  href?: string | null;
  active: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface LookbookSlide {
  id: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  imageUrl: string;
  hotspots: Array<{
    x: number; // %
    y: number; // %
    productSlug: string;
    labelEn: string;
    labelAr: string;
  }>;
}

export interface DatabaseShape {
  users: UserRecord[];
  sessions: SessionRecord[];
  addresses: AddressRecord[];
  categories: CategoryRecord[];
  products: ProductRecord[];
  variants: ProductVariantRecord[];
  images: ProductImageRecord[];
  carts: CartRecord[];
  cartItems: CartItemRecord[];
  wishlistItems: WishlistItemRecord[];
  coupons: CouponRecord[];
  orders: OrderRecord[];
  orderItems: OrderItemRecord[];
  payments: PaymentRecord[];
  shipments: ShipmentRecord[];
  returns: ReturnRecord[];
  shippingZones: ShippingZoneRecord[];
  reviews: ReviewRecord[];
  newsletterSubscribers: NewsletterSubscriberRecord[];
  stockAlerts: StockAlertRecord[];
  auditLogs: AuditLogRecord[];
  drops: DropRecord[];
  banners: BannerRecord[];
}
