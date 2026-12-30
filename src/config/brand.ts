export const BRAND = {
  name: "KAIRO",
  nameAr: "كايرو",
  legalName: "KAIRO Streetwear Atelier LLC",
  taglineEn: "CAIRO-BORN. GLOBALLY CUT.",
  taglineAr: "مُولِد في القاهرة. قَصّة عالمية.",
  domain: "kairo.eg",
  email: "support@kairo.eg",
  phone: "+20 100 000 0000",
  whatsapp: "201000000000",
  instagram: "@kairo.atelier",
  addressEn: "24 Zamalek Street, Cairo, Egypt",
  addressAr: "٢٤ شارع الزمالك، القاهرة، مصر",
  currency: "EGP",
  currencySymbolEn: "EGP",
  currencySymbolAr: "ج.م",
  // Free shipping threshold in piasters (3,500 EGP)
  freeShippingThresholdPiasters: 350000,
  // Loyalty points earned per 100 EGP spent
  loyaltyPointsPer100Egp: 10,
} as const;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
