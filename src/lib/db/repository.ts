import fs from "fs";
import path from "path";
import crypto from "crypto";
import type {
  AddressRecord,
  AddressSnapshot,
  BannerRecord,
  CartItemView,
  CouponRecord,
  DatabaseShape,
  DropRecord,
  OrderStatus,
  OrderWithDetails,
  PaymentMethod,
  ProductStatus,
  ProductWithDetails,
  SafeUser,
  ShippingZoneRecord,
  UserRecord,
  UserRole,
} from "@/lib/types";
import { BRAND } from "@/config/brand";
import { hashPassword, hashToken } from "@/lib/security/password";
import { toSafeUser } from "@/lib/security/auth";
import { buildSeedDatabase } from "@/lib/db/seed-data";
import { slugify } from "@/lib/format";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "kairo-db.json");

let cachedDb: DatabaseShape | null = null;
let initPromise: Promise<DatabaseShape> | null = null;

async function initializeDb(): Promise<DatabaseShape> {
  if (cachedDb) return cachedDb;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      cachedDb = JSON.parse(raw) as DatabaseShape;
      return cachedDb;
    }
    const adminHash = await hashPassword("Admin@1234");
    const customerHash = await hashPassword("Customer@1234");
    const seeded = buildSeedDatabase(adminHash, customerHash);
    saveDb(seeded);
    cachedDb = seeded;
    return seeded;
  })();

  return initPromise;
}

function saveDb(db: DatabaseShape) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_FILE);
  cachedDb = db;
}

function uid() {
  return crypto.randomUUID();
}

function nowIso() {
  return new Date().toISOString();
}

export async function getDb(): Promise<DatabaseShape> {
  return initializeDb();
}

function appendAudit(
  db: DatabaseShape,
  actorId: string | null,
  action: string,
  entity: string,
  entityId?: string | null,
  details?: Record<string, unknown>
) {
  const actor = actorId ? db.users.find((u) => u.id === actorId) : null;
  const ts = nowIso();
  db.auditLogs.unshift({
    id: uid(),
    actorId,
    actorName: actor?.name ?? "System",
    action,
    entity,
    entityId: entityId ?? null,
    details,
    createdAt: ts,
    updatedAt: ts,
  });
  if (db.auditLogs.length > 250) db.auditLogs = db.auditLogs.slice(0, 250);
}

// ---------- PRODUCTS ----------

function hydrateProduct(
  db: DatabaseShape,
  productId: string
): ProductWithDetails | null {
  const product = db.products.find((p) => p.id === productId);
  if (!product) return null;
  const category = db.categories.find((c) => c.id === product.categoryId);
  const variants = db.variants.filter((v) => v.productId === product.id);
  const images = db.images
    .filter((i) => i.productId === product.id)
    .sort((a, b) => a.position - b.position);
  const approvedReviews = db.reviews.filter(
    (r) => r.productId === product.id && r.approved
  );
  const avgRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((acc, r) => acc + r.rating, 0) /
        approvedReviews.length
      : 0;
  return {
    ...product,
    category,
    variants,
    images,
    avgRating,
    reviewCount: approvedReviews.length,
  };
}

export async function listProducts(opts?: {
  category?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  search?: string;
  drop?: string;
  featured?: boolean;
  bestseller?: boolean;
  status?: ProductStatus | "all";
  sort?: "featured" | "newest" | "price_asc" | "price_desc";
  limit?: number;
  offset?: number;
}): Promise<{ items: ProductWithDetails[]; total: number }> {
  const db = await getDb();
  const statusFilter = opts?.status ?? "active";
  let list = db.products
    .filter((p) => statusFilter === "all" || p.status === statusFilter)
    .map((p) => hydrateProduct(db, p.id)!)
    .filter(Boolean);

  if (opts?.category && opts.category !== "all") {
    const cat = db.categories.find(
      (c) => c.slug === opts.category || c.id === opts.category
    );
    list = list.filter((p) => p.categoryId === (cat?.id ?? opts.category));
  }
  if (opts?.drop) {
    const dropLower = opts.drop.toLowerCase();
    list = list.filter((p) => p.dropTag?.toLowerCase() === dropLower);
  }
  if (opts?.featured) list = list.filter((p) => p.featured);
  if (opts?.bestseller) list = list.filter((p) => p.bestseller);
  if (opts?.size) {
    list = list.filter((p) =>
      p.variants.some((v) => v.size.toLowerCase() === opts.size!.toLowerCase())
    );
  }
  if (opts?.color) {
    list = list.filter((p) =>
      p.variants.some((v) =>
        v.color.toLowerCase().includes(opts.color!.toLowerCase())
      )
    );
  }
  if (typeof opts?.minPrice === "number") {
    list = list.filter((p) => p.basePrice >= opts.minPrice!);
  }
  if (typeof opts?.maxPrice === "number") {
    list = list.filter((p) => p.basePrice <= opts.maxPrice!);
  }
  if (opts?.inStock) {
    list = list.filter((p) => p.variants.some((v) => v.stock > 0));
  }
  if (opts?.search) {
    const q = opts.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.nameEn.toLowerCase().includes(q) ||
        p.nameAr.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q) ||
        p.category?.nameEn.toLowerCase().includes(q) ||
        p.dropTag?.toLowerCase().includes(q)
    );
  }

  switch (opts?.sort) {
    case "price_asc":
      list.sort((a, b) => a.basePrice - b.basePrice);
      break;
    case "price_desc":
      list.sort((a, b) => b.basePrice - a.basePrice);
      break;
    case "newest":
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    default:
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  const total = list.length;
  const offset = opts?.offset ?? 0;
  const limit = opts?.limit ?? list.length;
  return { items: list.slice(offset, offset + limit), total };
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithDetails | null> {
  const db = await getDb();
  const product = db.products.find((p) => p.slug === slug);
  if (!product) return null;
  return hydrateProduct(db, product.id);
}

export async function listCategories() {
  const db = await getDb();
  return db.categories;
}

export async function listShippingZones(): Promise<ShippingZoneRecord[]> {
  const db = await getDb();
  return db.shippingZones;
}

export async function listActiveBanners(): Promise<BannerRecord[]> {
  const db = await getDb();
  return db.banners
    .filter((b) => b.active)
    .sort((a, b) => a.position - b.position);
}

export async function listActiveDrops(): Promise<DropRecord[]> {
  const db = await getDb();
  return db.drops.filter((d) => d.active);
}

// ---------- AUTH & USERS ----------

export async function findUserBySessionToken(
  rawToken: string | null
): Promise<SafeUser | null> {
  if (!rawToken) return null;
  const db = await getDb();
  const tokenHash = hashToken(rawToken);
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    db.sessions = db.sessions.filter((s) => s.id !== session.id);
    saveDb(db);
    return null;
  }
  const user = db.users.find((u) => u.id === session.userId);
  return user ? toSafeUser(user) : null;
}

export async function findUserByEmail(
  email: string
): Promise<UserRecord | null> {
  const db = await getDb();
  return (
    db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null
  );
}

export async function createUser(input: {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<SafeUser> {
  const db = await getDb();
  const existing = db.users.find(
    (u) => u.email.toLowerCase() === input.email.toLowerCase()
  );
  if (existing) throw new Error("An account with this email already exists.");
  const ts = nowIso();
  const user: UserRecord = {
    id: uid(),
    name: input.name.trim(),
    email: input.email.toLowerCase().trim(),
    phone: input.phone?.trim() || null,
    passwordHash: input.passwordHash,
    role: input.role ?? "customer",
    emailVerified: false,
    twoFactorEnabled: false,
    loyaltyPoints: 50, // welcome bonus
    notifyDrops: true,
    notifyOrders: true,
    notifyMarketing: false,
    createdAt: ts,
    updatedAt: ts,
  };
  db.users.push(user);
  appendAudit(db, user.id, "USER_REGISTERED", "user", user.id, {
    email: user.email,
  });
  saveDb(db);
  return toSafeUser(user);
}

export async function createSession(input: {
  userId: string;
  tokenHash: string;
  device: string;
  expiresAt: string;
}) {
  const db = await getDb();
  const ts = nowIso();
  db.sessions.push({
    id: uid(),
    userId: input.userId,
    tokenHash: input.tokenHash,
    device: input.device.slice(0, 120),
    expiresAt: input.expiresAt,
    createdAt: ts,
    updatedAt: ts,
  });
  saveDb(db);
}

export async function deleteSessionByToken(rawToken: string | null) {
  if (!rawToken) return;
  const db = await getDb();
  const hash = hashToken(rawToken);
  db.sessions = db.sessions.filter((s) => s.tokenHash !== hash);
  saveDb(db);
}

export async function deleteAllSessionsForUser(userId: string) {
  const db = await getDb();
  db.sessions = db.sessions.filter((s) => s.userId !== userId);
  saveDb(db);
}

export async function updateUserProfile(
  userId: string,
  patch: Partial<
    Pick<
      UserRecord,
      "name" | "phone" | "notifyDrops" | "notifyOrders" | "notifyMarketing"
    >
  >
): Promise<SafeUser | null> {
  const db = await getDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return null;
  if (typeof patch.name === "string" && patch.name.trim())
    user.name = patch.name.trim();
  if (typeof patch.phone === "string") user.phone = patch.phone.trim() || null;
  if (typeof patch.notifyDrops === "boolean")
    user.notifyDrops = patch.notifyDrops;
  if (typeof patch.notifyOrders === "boolean")
    user.notifyOrders = patch.notifyOrders;
  if (typeof patch.notifyMarketing === "boolean")
    user.notifyMarketing = patch.notifyMarketing;
  user.updatedAt = nowIso();
  saveDb(db);
  return toSafeUser(user);
}

export async function deleteUserAccount(userId: string): Promise<boolean> {
  const db = await getDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) return false;
  db.users.splice(idx, 1);
  db.sessions = db.sessions.filter((s) => s.userId !== userId);
  db.addresses = db.addresses.filter((a) => a.userId !== userId);
  db.wishlistItems = db.wishlistItems.filter((w) => w.userId !== userId);
  appendAudit(db, null, "USER_DELETED", "user", userId);
  saveDb(db);
  return true;
}

// ---------- ADDRESSES ----------

export async function listUserAddresses(userId: string) {
  const db = await getDb();
  return db.addresses.filter((a) => a.userId === userId);
}

export async function addUserAddress(
  userId: string,
  input: Omit<AddressRecord, "id" | "userId" | "createdAt" | "updatedAt">
) {
  const db = await getDb();
  const ts = nowIso();
  if (input.isDefault) {
    db.addresses
      .filter((a) => a.userId === userId)
      .forEach((a) => (a.isDefault = false));
  }
  const addr: AddressRecord = {
    ...input,
    id: uid(),
    userId,
    createdAt: ts,
    updatedAt: ts,
  };
  db.addresses.push(addr);
  saveDb(db);
  return addr;
}

export async function deleteUserAddress(userId: string, addressId: string) {
  const db = await getDb();
  db.addresses = db.addresses.filter(
    (a) => !(a.id === addressId && a.userId === userId)
  );
  saveDb(db);
}

// ---------- CART & MERGE ----------

function getOrCreateCart(
  db: DatabaseShape,
  userId: string | null,
  guestToken: string | null
) {
  if (userId) {
    let cart = db.carts.find((c) => c.userId === userId);
    if (!cart) {
      const ts = nowIso();
      cart = { id: uid(), userId, guestToken: null, createdAt: ts, updatedAt: ts };
      db.carts.push(cart);
    }
    return cart;
  }
  if (guestToken) {
    let cart = db.carts.find((c) => c.guestToken === guestToken);
    if (!cart) {
      const ts = nowIso();
      cart = { id: uid(), userId: null, guestToken, createdAt: ts, updatedAt: ts };
      db.carts.push(cart);
    }
    return cart;
  }
  return null;
}

function buildCartView(db: DatabaseShape, cartId: string | null): CartItemView[] {
  if (!cartId) return [];
  const items = db.cartItems.filter((ci) => ci.cartId === cartId);
  const views: CartItemView[] = [];
  for (const ci of items) {
    const variant = db.variants.find((v) => v.id === ci.variantId);
    if (!variant) continue;
    const product = db.products.find((p) => p.id === variant.productId);
    if (!product) continue;
    const img = db.images
      .filter((i) => i.productId === product.id)
      .sort((a, b) => a.position - b.position)[0];
    views.push({
      id: ci.id,
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      imageUrl: img?.url ?? "",
      size: variant.size,
      color: variant.color,
      colorHex: variant.colorHex,
      sku: variant.sku,
      unitPrice: variant.price,
      stock: variant.stock,
      quantity: ci.quantity,
    });
  }
  return views;
}

export async function getCart(userId: string | null, guestToken: string | null) {
  const db = await getDb();
  const cart = userId
    ? db.carts.find((c) => c.userId === userId)
    : guestToken
      ? db.carts.find((c) => c.guestToken === guestToken)
      : undefined;
  const items = buildCartView(db, cart?.id ?? null);
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  return { items, subtotal };
}

export async function addCartItem(
  userId: string | null,
  guestToken: string | null,
  variantId: string,
  quantity = 1
) {
  const db = await getDb();
  const variant = db.variants.find((v) => v.id === variantId);
  if (!variant) throw new Error("Variant not found.");
  if (variant.stock <= 0) throw new Error("This size is currently sold out.");

  const cart = getOrCreateCart(db, userId, guestToken);
  if (!cart) throw new Error("Unable to resolve cart.");

  const existing = db.cartItems.find(
    (ci) => ci.cartId === cart.id && ci.variantId === variantId
  );
  const nextQty = Math.min(variant.stock, (existing?.quantity ?? 0) + quantity);
  const ts = nowIso();
  if (existing) {
    existing.quantity = nextQty;
    existing.updatedAt = ts;
  } else {
    db.cartItems.push({
      id: uid(),
      cartId: cart.id,
      variantId,
      quantity: nextQty,
      createdAt: ts,
      updatedAt: ts,
    });
  }
  cart.updatedAt = ts;
  saveDb(db);
  return getCart(userId, guestToken);
}

export async function updateCartItemQty(
  userId: string | null,
  guestToken: string | null,
  itemId: string,
  quantity: number
) {
  const db = await getDb();
  const cart = userId
    ? db.carts.find((c) => c.userId === userId)
    : guestToken
      ? db.carts.find((c) => c.guestToken === guestToken)
      : undefined;
  if (!cart) return { items: [], subtotal: 0 };

  if (quantity <= 0) {
    db.cartItems = db.cartItems.filter(
      (ci) => !(ci.id === itemId && ci.cartId === cart.id)
    );
  } else {
    const item = db.cartItems.find(
      (ci) => ci.id === itemId && ci.cartId === cart.id
    );
    if (item) {
      const variant = db.variants.find((v) => v.id === item.variantId);
      item.quantity = Math.min(variant?.stock ?? quantity, quantity);
      item.updatedAt = nowIso();
    }
  }
  saveDb(db);
  return getCart(userId, guestToken);
}

export async function mergeGuestCartIntoUser(
  guestToken: string | null,
  userId: string
) {
  if (!guestToken) return;
  const db = await getDb();
  const guestCart = db.carts.find((c) => c.guestToken === guestToken);
  if (!guestCart) return;
  const userCart = getOrCreateCart(db, userId, null)!;
  const guestItems = db.cartItems.filter((ci) => ci.cartId === guestCart.id);
  for (const gi of guestItems) {
    const variant = db.variants.find((v) => v.id === gi.variantId);
    const existing = db.cartItems.find(
      (ci) => ci.cartId === userCart.id && ci.variantId === gi.variantId
    );
    if (existing) {
      existing.quantity = Math.min(
        variant?.stock ?? 99,
        existing.quantity + gi.quantity
      );
      existing.updatedAt = nowIso();
    } else {
      db.cartItems.push({
        ...gi,
        id: uid(),
        cartId: userCart.id,
        updatedAt: nowIso(),
      });
    }
  }
  db.cartItems = db.cartItems.filter((ci) => ci.cartId !== guestCart.id);
  db.carts = db.carts.filter((c) => c.id !== guestCart.id);
  saveDb(db);
}

// ---------- WISHLIST ----------

export async function listWishlistProducts(userId: string) {
  const db = await getDb();
  const ids = db.wishlistItems
    .filter((w) => w.userId === userId)
    .map((w) => w.productId);
  return ids.map((id) => hydrateProduct(db, id)).filter(Boolean) as ProductWithDetails[];
}

export async function toggleWishlistItem(userId: string, productId: string) {
  const db = await getDb();
  const idx = db.wishlistItems.findIndex(
    (w) => w.userId === userId && w.productId === productId
  );
  if (idx >= 0) {
    db.wishlistItems.splice(idx, 1);
    saveDb(db);
    return { saved: false };
  }
  const ts = nowIso();
  db.wishlistItems.push({
    id: uid(),
    userId,
    productId,
    createdAt: ts,
    updatedAt: ts,
  });
  saveDb(db);
  return { saved: true };
}

// ---------- COUPONS ----------

export async function validateCouponCode(code: string, subtotal: number) {
  const db = await getDb();
  const normalized = code.trim().toUpperCase();
  const coupon = db.coupons.find(
    (c) => c.code.toUpperCase() === normalized && c.active
  );
  if (!coupon) return { valid: false as const, error: "Invalid promo code." };
  const now = Date.now();
  if (now < new Date(coupon.startsAt).getTime() || now > new Date(coupon.endsAt).getTime()) {
    return { valid: false as const, error: "Promo code has expired." };
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false as const, error: "Promo code usage limit reached." };
  }
  if (subtotal < coupon.minOrder) {
    return {
      valid: false as const,
      error: `Minimum order of EGP ${Math.round(coupon.minOrder / 100)} required.`,
    };
  }
  const discount =
    coupon.type === "percent"
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.min(subtotal, coupon.value);
  return { valid: true as const, coupon, discount };
}

// ---------- ORDERS (TRANSACTIONAL STOCK CHECK) ----------

function hydrateOrder(db: DatabaseShape, orderId: string): OrderWithDetails | null {
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return null;
  return {
    ...order,
    items: db.orderItems.filter((oi) => oi.orderId === order.id),
    payments: db.payments.filter((p) => p.orderId === order.id),
    shipments: db.shipments.filter((s) => s.orderId === order.id),
  };
}

export async function createOrder(input: {
  userId: string | null;
  guestToken: string | null;
  email: string;
  address: AddressSnapshot;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  notes?: string;
}): Promise<OrderWithDetails> {
  const db = await getDb();
  const cart = input.userId
    ? db.carts.find((c) => c.userId === input.userId)
    : input.guestToken
      ? db.carts.find((c) => c.guestToken === input.guestToken)
      : undefined;
  const cartItems = cart
    ? db.cartItems.filter((ci) => ci.cartId === cart.id)
    : [];
  if (cartItems.length === 0) {
    throw new Error("Your bag is empty.");
  }

  // Verify stock atomically before decrementing
  const preparedItems: Array<{
    variantId: string;
    productId: string;
    nameSnapshot: string;
    skuSnapshot: string;
    size: string;
    color: string;
    imageUrl: string;
    unitPrice: number;
    quantity: number;
  }> = [];

  for (const ci of cartItems) {
    const variant = db.variants.find((v) => v.id === ci.variantId);
    if (!variant) throw new Error("One of the items in your bag is no longer available.");
    if (variant.stock < ci.quantity) {
      throw new Error(
        `Insufficient stock for SKU ${variant.sku}. Only ${variant.stock} left.`
      );
    }
    const product = db.products.find((p) => p.id === variant.productId)!;
    const img = db.images
      .filter((i) => i.productId === product.id)
      .sort((a, b) => a.position - b.position)[0];
    preparedItems.push({
      variantId: variant.id,
      productId: product.id,
      nameSnapshot: product.nameEn,
      skuSnapshot: variant.sku,
      size: variant.size,
      color: variant.color,
      imageUrl: img?.url ?? "",
      unitPrice: variant.price,
      quantity: ci.quantity,
    });
  }

  const subtotal = preparedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  let discount = 0;
  let couponId: string | null = null;
  let appliedCouponCode: string | null = null;
  if (input.couponCode) {
    const res = await validateCouponCode(input.couponCode, subtotal);
    if (res.valid) {
      discount = res.discount;
      couponId = res.coupon.id;
      appliedCouponCode = res.coupon.code;
      const c = db.coupons.find((cp) => cp.id === res.coupon.id);
      if (c) c.usedCount += 1;
    }
  }

  const zone = db.shippingZones.find(
    (z) => z.governorate.toLowerCase() === input.address.governorate.toLowerCase()
  );
  const shippingFee =
    subtotal - discount >= BRAND.freeShippingThresholdPiasters
      ? 0
      : zone?.fee ?? 9000;
  const total = Math.max(0, subtotal - discount + shippingFee);

  const ts = nowIso();
  const orderNumber = `KRO-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const orderId = uid();

  // Decrement stock
  for (const item of preparedItems) {
    const variant = db.variants.find((v) => v.id === item.variantId)!;
    variant.stock -= item.quantity;
    variant.updatedAt = ts;
  }

  db.orders.unshift({
    id: orderId,
    orderNumber,
    userId: input.userId,
    email: input.email.toLowerCase().trim(),
    status: "pending",
    subtotal,
    discount,
    shippingFee,
    total,
    addressSnapshot: input.address,
    couponId,
    couponCode: appliedCouponCode,
    notes: input.notes ?? null,
    createdAt: ts,
    updatedAt: ts,
  });

  for (const item of preparedItems) {
    db.orderItems.push({
      id: uid(),
      orderId,
      ...item,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  db.payments.push({
    id: uid(),
    orderId,
    method: input.paymentMethod,
    providerReference:
      input.paymentMethod === "cod"
        ? null
        : `${input.paymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`,
    amount: total,
    status: input.paymentMethod === "cod" ? "pending" : "paid",
    createdAt: ts,
    updatedAt: ts,
  });

  db.shipments.push({
    id: uid(),
    orderId,
    courier: "Bosta Express",
    trackingNumber: null,
    status: "preparing",
    createdAt: ts,
    updatedAt: ts,
  });

  // Loyalty points for logged-in customer
  if (input.userId) {
    const user = db.users.find((u) => u.id === input.userId);
    if (user) {
      user.loyaltyPoints +=
        Math.floor(total / 10000) * BRAND.loyaltyPointsPer100Egp;
      user.updatedAt = ts;
    }
  }

  // Clear cart
  if (cart) {
    db.cartItems = db.cartItems.filter((ci) => ci.cartId !== cart.id);
  }

  appendAudit(db, input.userId, "ORDER_CREATED", "order", orderId, {
    orderNumber,
    total,
  });
  saveDb(db);
  return hydrateOrder(db, orderId)!;
}

export async function listUserOrders(userId: string): Promise<OrderWithDetails[]> {
  const db = await getDb();
  return db.orders
    .filter((o) => o.userId === userId)
    .map((o) => hydrateOrder(db, o.id)!)
    .filter(Boolean);
}

export async function trackOrder(
  orderNumber: string,
  email: string
): Promise<OrderWithDetails | null> {
  const db = await getDb();
  const order = db.orders.find(
    (o) =>
      o.orderNumber.toUpperCase() === orderNumber.trim().toUpperCase() &&
      o.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!order) return null;
  return hydrateOrder(db, order.id);
}

// ---------- REVIEWS, NEWSLETTER, STOCK ALERTS, RETURNS ----------

export async function listProductReviews(productId: string, includeUnapproved = false) {
  const db = await getDb();
  return db.reviews.filter(
    (r) => r.productId === productId && (includeUnapproved || r.approved)
  );
}

export async function createReview(input: {
  userId: string;
  userName: string;
  productId: string;
  rating: number;
  comment: string;
}) {
  const db = await getDb();
  const ts = nowIso();
  const review = {
    id: uid(),
    userId: input.userId,
    userName: input.userName,
    productId: input.productId,
    rating: Math.max(1, Math.min(5, Math.round(input.rating))),
    comment: input.comment.trim(),
    photoUrl: null,
    approved: false,
    createdAt: ts,
    updatedAt: ts,
  };
  db.reviews.unshift(review);
  saveDb(db);
  return review;
}

export async function subscribeNewsletter(email: string) {
  const db = await getDb();
  const clean = email.toLowerCase().trim();
  const existing = db.newsletterSubscribers.find((s) => s.email === clean);
  if (existing) return existing;
  const ts = nowIso();
  const sub = { id: uid(), email: clean, consentAt: ts, createdAt: ts, updatedAt: ts };
  db.newsletterSubscribers.unshift(sub);
  saveDb(db);
  return sub;
}

export async function createStockAlert(variantId: string, email: string) {
  const db = await getDb();
  const ts = nowIso();
  const alert = {
    id: uid(),
    variantId,
    email: email.toLowerCase().trim(),
    notifiedAt: null,
    createdAt: ts,
    updatedAt: ts,
  };
  db.stockAlerts.push(alert);
  saveDb(db);
  return alert;
}

export async function createReturnRequest(input: {
  orderItemId: string;
  orderNumber: string;
  userId: string;
  reason: string;
}) {
  const db = await getDb();
  const item = db.orderItems.find((oi) => oi.id === input.orderItemId);
  if (!item) throw new Error("Order item not found.");
  const ts = nowIso();
  const ret = {
    id: uid(),
    orderItemId: input.orderItemId,
    orderNumber: input.orderNumber,
    userId: input.userId,
    reason: input.reason.trim(),
    status: "requested" as const,
    refundAmount: item.unitPrice * item.quantity,
    createdAt: ts,
    updatedAt: ts,
  };
  db.returns.unshift(ret);
  saveDb(db);
  return ret;
}

// ---------- ADMIN DASHBOARD & CRUD ----------

export async function getAdminOverview() {
  const db = await getDb();
  const validOrders = db.orders.filter((o) => o.status !== "cancelled");
  const totalSales = validOrders.reduce((s, o) => s + o.total, 0);
  const orderCount = validOrders.length;
  const aov = orderCount > 0 ? Math.round(totalSales / orderCount) : 0;
  const lowStock = db.variants
    .filter((v) => v.stock <= 3)
    .map((v) => {
      const p = db.products.find((pr) => pr.id === v.productId);
      return {
        variantId: v.id,
        productName: p?.nameEn ?? v.sku,
        sku: v.sku,
        size: v.size,
        color: v.color,
        stock: v.stock,
      };
    });

  const salesByProduct = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const oi of db.orderItems) {
    const cur = salesByProduct.get(oi.productId) ?? {
      name: oi.nameSnapshot,
      qty: 0,
      revenue: 0,
    };
    cur.qty += oi.quantity;
    cur.revenue += oi.unitPrice * oi.quantity;
    salesByProduct.set(oi.productId, cur);
  }
  const topProducts = [...salesByProduct.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    totalSales,
    orderCount,
    aov,
    conversionRate: 3.4, // placeholder metric until analytics stream connected
    customerCount: db.users.filter((u) => u.role === "customer").length,
    newsletterCount: db.newsletterSubscribers.length,
    lowStock,
    topProducts,
    recentOrders: db.orders.slice(0, 6).map((o) => hydrateOrder(db, o.id)!),
  };
}

export async function adminListAllOrders() {
  const db = await getDb();
  return db.orders.map((o) => hydrateOrder(db, o.id)!).filter(Boolean);
}

export async function adminUpdateOrder(
  actorId: string,
  orderId: string,
  patch: { status?: OrderStatus; trackingNumber?: string; courier?: string }
) {
  const db = await getDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return null;
  const ts = nowIso();
  if (patch.status) {
    order.status = patch.status;
    order.updatedAt = ts;
  }
  if (patch.trackingNumber !== undefined || patch.courier !== undefined) {
    let shipment = db.shipments.find((s) => s.orderId === orderId);
    if (!shipment) {
      shipment = {
        id: uid(),
        orderId,
        courier: patch.courier ?? "Bosta Express",
        trackingNumber: patch.trackingNumber ?? null,
        status: "in_transit",
        createdAt: ts,
        updatedAt: ts,
      };
      db.shipments.push(shipment);
    } else {
      if (patch.courier) shipment.courier = patch.courier;
      if (patch.trackingNumber !== undefined)
        shipment.trackingNumber = patch.trackingNumber;
      shipment.status = patch.status === "delivered" ? "delivered" : "in_transit";
      shipment.updatedAt = ts;
    }
  }
  appendAudit(db, actorId, "ORDER_UPDATED", "order", orderId, patch);
  saveDb(db);
  return hydrateOrder(db, orderId);
}

export async function adminCreateProduct(
  actorId: string,
  input: {
    nameEn: string;
    nameAr: string;
    categoryId: string;
    descriptionEn: string;
    descriptionAr: string;
    basePrice: number; // piasters
    imageUrl: string;
    sizes: string[];
    color: string;
    stock: number;
    dropTag?: string;
    featured?: boolean;
  }
) {
  const db = await getDb();
  const ts = nowIso();
  const id = uid();
  let slug = slugify(input.nameEn);
  if (db.products.some((p) => p.slug === slug)) slug = `${slug}-${Date.now()}`;

  db.products.unshift({
    id,
    categoryId: input.categoryId,
    nameEn: input.nameEn,
    nameAr: input.nameAr,
    slug,
    descriptionEn: input.descriptionEn,
    descriptionAr: input.descriptionAr,
    basePrice: input.basePrice,
    status: "active",
    featured: input.featured ?? false,
    bestseller: false,
    dropTag: input.dropTag ?? "DROP 04",
    createdAt: ts,
    updatedAt: ts,
  });

  db.images.push({
    id: uid(),
    productId: id,
    color: input.color,
    url: input.imageUrl,
    altText: input.nameEn,
    position: 0,
    createdAt: ts,
    updatedAt: ts,
  });

  for (const size of input.sizes) {
    db.variants.push({
      id: uid(),
      productId: id,
      size,
      color: input.color,
      colorHex: input.color.toLowerCase().includes("ivory")
        ? "#F4F1EA"
        : input.color.toLowerCase().includes("orange")
          ? "#E4571E"
          : input.color.toLowerCase().includes("stone")
            ? "#A8A29A"
            : "#0E0E0E",
      sku: `${slug.slice(0, 6).toUpperCase()}-${input.color.slice(0, 3).toUpperCase()}-${size}-${Math.floor(Math.random() * 99)}`,
      price: input.basePrice,
      stock: input.stock,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  appendAudit(db, actorId, "PRODUCT_CREATED", "product", id, {
    nameEn: input.nameEn,
  });
  saveDb(db);
  return hydrateProduct(db, id);
}

export async function adminUpdateProduct(
  actorId: string,
  productId: string,
  patch: {
    status?: ProductStatus;
    basePrice?: number;
    nameEn?: string;
    nameAr?: string;
    featured?: boolean;
  }
) {
  const db = await getDb();
  const product = db.products.find((p) => p.id === productId);
  if (!product) return null;
  if (patch.status) product.status = patch.status;
  if (typeof patch.basePrice === "number") {
    product.basePrice = patch.basePrice;
    db.variants
      .filter((v) => v.productId === productId)
      .forEach((v) => (v.price = patch.basePrice!));
  }
  if (patch.nameEn) product.nameEn = patch.nameEn;
  if (patch.nameAr) product.nameAr = patch.nameAr;
  if (typeof patch.featured === "boolean") product.featured = patch.featured;
  product.updatedAt = nowIso();
  appendAudit(db, actorId, "PRODUCT_UPDATED", "product", productId, patch);
  saveDb(db);
  return hydrateProduct(db, productId);
}

export async function adminDeleteProduct(
  actorId: string,
  productId: string
): Promise<boolean> {
  const db = await getDb();
  const idx = db.products.findIndex((p) => p.id === productId);
  if (idx === -1) return false;
  const removed = db.products[idx];
  const variantIds = new Set(
    db.variants.filter((v) => v.productId === productId).map((v) => v.id)
  );
  db.products.splice(idx, 1);
  db.variants = db.variants.filter((v) => v.productId !== productId);
  db.images = db.images.filter((i) => i.productId !== productId);
  db.wishlistItems = db.wishlistItems.filter((w) => w.productId !== productId);
  db.cartItems = db.cartItems.filter((ci) => !variantIds.has(ci.variantId));
  db.reviews = db.reviews.filter((r) => r.productId !== productId);
  appendAudit(db, actorId, "PRODUCT_DELETED", "product", productId, {
    nameEn: removed.nameEn,
  });
  saveDb(db);
  return true;
}

export async function adminUpdateVariantStock(
  actorId: string,
  variantId: string,
  stock: number
) {
  const db = await getDb();
  const variant = db.variants.find((v) => v.id === variantId);
  if (!variant) return null;
  variant.stock = Math.max(0, stock);
  variant.updatedAt = nowIso();
  appendAudit(db, actorId, "STOCK_UPDATED", "product_variant", variantId, {
    stock: variant.stock,
  });
  saveDb(db);
  return variant;
}

export async function adminListCoupons() {
  const db = await getDb();
  return db.coupons;
}

export async function adminCreateCoupon(
  actorId: string,
  input: Omit<CouponRecord, "id" | "usedCount" | "createdAt" | "updatedAt">
) {
  const db = await getDb();
  const ts = nowIso();
  const coupon: CouponRecord = {
    ...input,
    code: input.code.toUpperCase().trim(),
    id: uid(),
    usedCount: 0,
    createdAt: ts,
    updatedAt: ts,
  };
  db.coupons.unshift(coupon);
  appendAudit(db, actorId, "COUPON_CREATED", "coupon", coupon.id, {
    code: coupon.code,
  });
  saveDb(db);
  return coupon;
}

export async function adminToggleCoupon(actorId: string, couponId: string) {
  const db = await getDb();
  const c = db.coupons.find((cp) => cp.id === couponId);
  if (!c) return null;
  c.active = !c.active;
  c.updatedAt = nowIso();
  appendAudit(db, actorId, "COUPON_TOGGLED", "coupon", couponId, {
    active: c.active,
  });
  saveDb(db);
  return c;
}

export async function adminGetManagementData() {
  const db = await getDb();
  return {
    customers: db.users.map(toSafeUser),
    reviews: db.reviews,
    shippingZones: db.shippingZones,
    newsletterSubscribers: db.newsletterSubscribers,
    stockAlerts: db.stockAlerts,
    banners: db.banners,
    drops: db.drops,
    auditLogs: db.auditLogs.slice(0, 60),
    returns: db.returns,
  };
}

export async function adminModerateReview(
  actorId: string,
  reviewId: string,
  approved: boolean
) {
  const db = await getDb();
  const rev = db.reviews.find((r) => r.id === reviewId);
  if (!rev) return null;
  rev.approved = approved;
  rev.updatedAt = nowIso();
  appendAudit(db, actorId, "REVIEW_MODERATED", "review", reviewId, {
    approved,
  });
  saveDb(db);
  return rev;
}

export async function adminUpdateShippingZone(
  actorId: string,
  zoneId: string,
  fee: number,
  estimatedDays: string
) {
  const db = await getDb();
  const zone = db.shippingZones.find((z) => z.id === zoneId);
  if (!zone) return null;
  zone.fee = fee;
  zone.estimatedDays = estimatedDays;
  zone.updatedAt = nowIso();
  appendAudit(db, actorId, "SHIPPING_ZONE_UPDATED", "shipping_zone", zoneId, {
    fee,
    estimatedDays,
  });
  saveDb(db);
  return zone;
}

export async function adminAddBanner(
  actorId: string,
  textEn: string,
  textAr: string,
  href?: string
) {
  const db = await getDb();
  const ts = nowIso();
  const banner: BannerRecord = {
    id: uid(),
    textEn,
    textAr,
    href: href || "/shop",
    active: true,
    position: db.banners.length,
    createdAt: ts,
    updatedAt: ts,
  };
  db.banners.push(banner);
  appendAudit(db, actorId, "BANNER_CREATED", "banner", banner.id);
  saveDb(db);
  return banner;
}

export async function adminToggleBanner(actorId: string, bannerId: string) {
  const db = await getDb();
  const b = db.banners.find((x) => x.id === bannerId);
  if (!b) return null;
  b.active = !b.active;
  b.updatedAt = nowIso();
  appendAudit(db, actorId, "BANNER_TOGGLED", "banner", bannerId, {
    active: b.active,
  });
  saveDb(db);
  return b;
}
